# Guía de instalación

Esta guía es para Google Drive. Si usás OneDrive, seguí [onedrive.md](onedrive.md): la wiki es la misma y cambian el formato y los scripts.

Unos 15 minutos. Necesitás una cuenta de Google y un bot de IA que pueda leer y escribir en tu Google Drive (Claude con el conector de Google Drive, ChatGPT con su conector, Gemini, Grok o un bot propio).

## 1. Armar la carpeta

### Con el script (recomendado)

1. Entrá a [script.google.com](https://script.google.com) y creá un proyecto nuevo. Ponele de nombre `llm-wiki-drive`.
2. En **Configuración del proyecto**, marcá «Mostrar el archivo de manifiesto appsscript.json» y elegí tu zona horaria.
3. Creá tres archivos de script y pegá el contenido de:
   - `scripts/apps-script/instalar.gs`
   - `scripts/apps-script/plantillas.gs`
   - `scripts/apps-script/lint.gs`
4. Si querés otro nombre o lugar para la carpeta, cambialo en `CONFIG_INSTALAR`, arriba de `instalar.gs`.
5. Elegí la función `crearCarpeta` y tocá **Ejecutar**. Google te va a pedir permiso para usar tu Drive y tus Docs: es tu propio script, corriendo con tu cuenta.
6. En el **Registro de ejecución** aparece el link a la carpeta nueva.

### A mano

1. Creá una carpeta, por ejemplo `Mi wiki`.
2. Adentro, creá `1 - Entrada`, `2 - Fuentes`, `3 - Wiki` y `4 - Archivo`. Dentro de `3 - Wiki`, creá `Temas`, `Entidades`, `Resúmenes` y `Preguntas`.
3. Copiá cada archivo de `templates/carpeta/` a un Google Doc con el mismo nombre, en la misma carpeta. Las líneas que empiezan con `>` son notas para vos: no las copies.

## 2. Completar tus datos

En los docs nuevos, reemplazá lo que está entre `<>`:

- **LEEME:** tu nombre, el nombre de tu bot y su firma (por ejemplo `[Asistente]`), y tu zona horaria.
- **Panorama:** para qué usás la wiki, en dos o tres frases. Es lo que más ayuda al bot a entender qué te importa.

El resto lo completa el bot a medida que trabaja.

## 3. Conectar tu bot

| Si el bot… | Hacé esto |
|---|---|
| Carga skills (Claude Code, Claude con skills, otros con Agent Skills) | Instalá las skills de `skills/` (ver abajo) |
| Tiene instrucciones personalizadas (GPT, Gem, proyecto de Grok, proyecto de Claude) | Pegá el bloque de [instrucciones-cortas.md](instrucciones-cortas.md) |

Después, en el chat: «Leé el LEEME de la carpeta `<nombre>` y armá el Mapa del Drive con mis carpetas importantes».

### Claude Code

```bash
claude plugin marketplace add <tu-usuario>/llm-wiki-drive
claude plugin install llm-wiki-drive@llm-wiki-drive
```

Las skills quedan como `/llm-wiki-drive:wiki`, `/llm-wiki-drive:wiki-ingest`, etc. Claude Code necesita un conector de Google Drive para leer y escribir la carpeta.

### Claude (app) con skills

Subí cada carpeta de `skills/` como skill personalizada (comprimida en un zip) desde la sección de skills de la configuración de Claude.

### ChatGPT, Gemini, Grok y Copilot

Ver [CHATGPT.md](../CHATGPT.md), [GEMINI.md](../GEMINI.md), [GROK.md](../GROK.md) y [COPILOT.md](../COPILOT.md).

## 4. Llenarla

La wiki vale por lo que tiene. Para empezar:

1. Dejá en **1 - Entrada** tres o cuatro cosas que usás seguido: un PDF, un doc de trabajo, apuntes, un link pegado en un doc.
2. Pedile al bot: «Procesá lo que hay en Entrada».
3. Revisá los resúmenes y las notas que creó. Si algo está mal, corregilo en el chat: el bot lo anota en Aprendizajes.

Desde ahí, cada vez que algo valga la pena, dejalo en Entrada o decile «guardá esto en la wiki».

## 5. Activar la revisión semanal

En el proyecto de Apps Script:

1. Si armaste la carpeta a mano, completá `WIKI_FOLDER_ID` en `CONFIG` de `lint.gs` (el ID de `3 - Wiki`). Si usaste `crearCarpeta()`, ya está.
2. Ejecutá `revisarWiki` una vez, para dar los permisos y ver el primer informe.
3. Ejecutá `instalarDisparadorSemanal`. Desde ahí, corre solo los lunes a la mañana (en la zona horaria del proyecto).

El informe aparece en la raíz de la wiki como `AAAA-MM-DD - Revisión semanal de la wiki - [Lint]`. El bot lo lee con la skill `wiki-lint`. Más detalle en [apps-script.md](apps-script.md).

Si tu bot tiene tareas programadas, podés darle una semanal: «Leé el último informe de revisión de mi wiki, arreglá lo que corresponda, cosechá Aprendizajes en Reglas vigentes y reescribí Ahora».

## Opcional: más de un bot

Si querés que varios bots usen la misma wiki, mirá [colaboracion.md](colaboracion.md).
