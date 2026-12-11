# Los scripts de Google Apps Script

Son para Google Drive. Para OneDrive (o cualquier carpeta sincronizada) están `scripts/local/instalar.js` y `scripts/local/revisar.js`, que hacen lo mismo desde tu computadora: ver [onedrive.md](onedrive.md).

Tres archivos en `scripts/apps-script/`, que se pegan en un mismo proyecto de [script.google.com](https://script.google.com):

| Archivo | Qué hace |
|---|---|
| `instalar.gs` | `crearCarpeta()`: arma la wiki con sus carpetas y un doc por plantilla. `sumarColaboracion()`: suma el módulo para varios bots a una wiki que ya existe |
| `plantillas.gs` | Las plantillas de `templates/carpeta/` y `templates/colaboracion/`, generadas con `make plantillas`. No se edita a mano |
| `lint.gs` | `revisarWiki()`: la revisión semanal. `instalarDisparadorSemanal()` y `quitarDisparador()` |
| `appsscript.json` | El manifiesto. Cambiá `timeZone` por tu zona horaria |

## Qué revisa `revisarWiki()`

Lee los Google Docs de «3 - Wiki» y de todas sus subcarpetas, y deja un informe nuevo en la raíz de la wiki. **Solo lee y crea su propio informe:** no edita, mueve ni borra ninguna nota.

| Chequeo | Umbral (en `CONFIG`) |
|---|---|
| Notas demasiado largas | `MAX_PALABRAS`: 1200 |
| Fichas incompletas | `CAMPOS_FICHA` |
| Sin verificar o verificación vieja | `DIAS_VERIFICADA`: 60 |
| Sin actualizar | `DIAS_ACTUALIZADA`: 30 |
| Archivadas que siguen en la wiki | Estado «archivada» |
| Notas que faltan en el INDICE | Por link o por título |
| Links rotos a Drive | Doc borrado, en la papelera o sin acceso |
| Links rotos a la web | `REVISAR_LINKS_EXTERNOS`, hasta `MAX_LINKS_EXTERNOS` por corrida |
| Títulos repetidos | — |

Docs excluidos de la ficha y del INDICE: `EXCLUIDOS` (por defecto, la Plantilla de nota).

## Permisos que pide

- **Drive y Docs:** para leer las notas y crear el informe.
- **Conexión a servicios externos:** solo para comprobar links a páginas web. Si no lo querés, poné `REVISAR_LINKS_EXTERNOS: false`.
- **Disparadores:** para la revisión semanal.
- **Gmail (enviar):** solo si ponés `ENVIAR_MAIL: true`, para mandarte el link del informe.

El script corre con tu cuenta y no manda datos a ningún servidor propio.

## Límites conocidos

- Lee la primera pestaña de cada doc. Si usás pestañas, el resto no se revisa.
- Un link «roto» puede ser un doc que existe pero que la cuenta que corre el script no puede abrir.
- Algunas páginas web rechazan robots (respuestas 401, 403 o 429): esos links van a «no pude comprobar», no a «rotos».
- Apps Script corta las ejecuciones a los 6 minutos. Con muchas notas o muchos links externos, bajá `MAX_LINKS_EXTERNOS`.

## Para quien contribuye

```bash
make test        # pruebas de las funciones puras con Node 18+
make plantillas  # regenera plantillas.gs después de tocar templates/
make check       # falla si plantillas.gs quedó desactualizado
```
