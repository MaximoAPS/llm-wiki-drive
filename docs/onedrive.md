# La wiki en OneDrive

La wiki es la misma que en Google Drive: mismas carpetas, mismas notas, mismas reglas y las mismas skills. Lo que cambia es cómo se arma, en qué formato quedan los documentos y cómo corre la revisión semanal.

| | Google Drive | OneDrive |
|---|---|---|
| Documentos | Google Docs | Word (.docx) o markdown (.md) |
| Armar la wiki | `instalar.gs` (Apps Script) | `scripts/local/instalar.js` sobre la carpeta sincronizada |
| Revisión semanal | `lint.gs` con disparador | `scripts/local/revisar.js` con el programador de tareas |
| Dónde corre el script | En Google, sin tu computadora | En tu computadora |

## Por qué en la computadora

OneDrive no tiene un equivalente directo de Apps Script para documentos de Word. Power Automate puede programar flujos sobre OneDrive, pero leer el texto de un Word desde un flujo depende de conectores que no están en todas las cuentas. Lo más simple y parejo para cualquiera es trabajar sobre la carpeta que la app de OneDrive sincroniza: lo que el script crea ahí, la app lo sube solo.

Por lo mismo, estos scripts sirven igual con Dropbox, iCloud Drive o Google Drive para computadora.

## Qué necesitás

- La app de OneDrive en tu computadora, con la sesión iniciada.
- [Node.js](https://nodejs.org) 18 o más nuevo.
- Este repo en tu computadora: en GitHub, **Code > Download ZIP**, o `git clone`.

Los scripts no instalan nada ni se conectan a internet, salvo `revisar.js` con `--links-externos`.

## Paso 1: armar la wiki

Abrí una terminal en la carpeta del repo y corré, con la ruta de tu OneDrive:

```bash
# Windows
node scripts/local/instalar.js "C:\Users\<tu usuario>\OneDrive"

# macOS
node scripts/local/instalar.js ~/Library/CloudStorage/OneDrive-Personal
```

Crea **Mi wiki** con las carpetas y los documentos de [`templates/carpeta/`](../templates/carpeta/). Si ya existe una carpeta con ese nombre, se detiene sin tocar nada.

Opciones:

- `--nombre "Otro nombre"` para la carpeta.
- `--formato md` para notas en markdown en vez de Word. Conviene si tu bot trabaja sobre la carpeta en la computadora (ver el paso 3).
- `--colaboracion` para sumar el [módulo para varios bots](colaboracion.md) desde el principio, o `--solo-colaboracion` para sumarlo a una wiki que ya existe.

También la podés armar a mano: creá las carpetas y copiá cada plantilla a un documento de Word con el mismo nombre, como en la [guía de Google Drive](guia-instalacion.md#a-mano).

En el Explorador de archivos (o el Finder), hacé clic derecho sobre **Mi wiki** y elegí **Mantener siempre en este dispositivo**. Así el script y los bots que trabajan en la computadora pueden leer todo.

## Paso 2: completar el LEEME y el Panorama

Igual que en Google Drive: abrí **LEEME** y **3 - Wiki > Panorama**, y reemplazá lo que está entre `<>` con tus datos y los de tu bot.

## Paso 3: conectar el bot

Elegí según cómo usás tu bot:

- **Un bot que trabaja en tu computadora** (Claude Code, Claude Desktop con acceso a archivos, Codex, Gemini CLI u otro agente). Es el camino más completo: lee y escribe en la carpeta con cualquier tipo de cuenta de OneDrive. Dale acceso a la carpeta de la wiki y las [skills](../skills/wiki/SKILL.md). Con este camino, `--formato md` es lo más cómodo.
- **Claude con el conector de Microsoft 365.** Lee y busca en OneDrive. Según la [documentación de Anthropic](https://claude.com/docs/connectors/microsoft/365), necesita una cuenta de trabajo o de estudio (no sirve una cuenta personal de outlook.com o hotmail.com), un administrador tiene que aprobarlo, y las escrituras van a SharePoint solo si el administrador las habilita.
- **ChatGPT, Copilot u otro bot con conector de OneDrive.** Conectá OneDrive en el bot y fijate si el conector puede escribir o solo leer. Si solo lee, el bot puede contestar desde la wiki, pero procesar fuentes y actualizar notas te va a tocar a vos o a un bot en la computadora.

Para bots que no cargan skills, usá las [instrucciones cortas](instrucciones-cortas.md): sirven igual, porque los nombres de las carpetas y los documentos son los mismos.

## Paso 4: la revisión semanal

Probala una vez a mano:

```bash
node scripts/local/revisar.js "C:\Users\<tu usuario>\OneDrive\Mi wiki"
```

Deja en la raíz de la wiki un documento `AAAA-MM-DD - Revisión semanal de la wiki - [Lint]` con lo mismo que revisa `lint.gs`: notas largas, fichas incompletas, notas sin verificar o viejas, archivadas, faltantes en el INDICE, links rotos y títulos repetidos. No edita ninguna nota. Además avisa si hay un documento que no pudo abrir.

Opciones: `--links-externos` comprueba también las páginas web, `--max-palabras N` cambia el largo máximo, `--formato docx|md` elige el formato del informe y `--sin-informe` solo lo muestra en pantalla. Los links de OneDrive, SharePoint y Google piden iniciar sesión, así que no se comprueban.

Para que corra solo una vez por semana:

- **Windows.** Creá un archivo `revisar-wiki.bat` con esta línea, cambiando las rutas:

  ```bat
  node "C:\ruta\a\llm-wiki-drive\scripts\local\revisar.js" "C:\Users\<tu usuario>\OneDrive\Mi wiki"
  ```

  Y programalo, por ejemplo los lunes a las 10:

  ```bat
  schtasks /Create /SC WEEKLY /D MON /ST 10:00 /TN "Revision de la wiki" /TR "C:\ruta\a\revisar-wiki.bat"
  ```

- **macOS o Linux.** Sumá una línea con `crontab -e`:

  ```bash
  0 10 * * 1 /usr/local/bin/node /ruta/a/llm-wiki-drive/scripts/local/revisar.js "$HOME/Library/CloudStorage/OneDrive-Personal/Mi wiki"
  ```

  Si macOS no deja que `cron` lea la carpeta de OneDrive, corré el comando a mano cada tanto, o pedile a tu bot la skill `wiki-lint`.

La computadora tiene que estar prendida a esa hora. Si no lo está, la tarea corre la próxima vez.

## Pasar de Google Drive a OneDrive

Descargá la carpeta de la wiki desde Google Drive (los Google Docs bajan como Word), copiala a tu carpeta de OneDrive y corré `revisar.js` para ver qué links quedaron apuntando a Google. Los links entre notas hay que rehacerlos a mano.
