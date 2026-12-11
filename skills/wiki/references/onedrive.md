# La wiki en OneDrive

La wiki funciona igual en OneDrive que en Google Drive: mismas carpetas, mismos nombres, mismas reglas. Cambian el formato de los documentos, las herramientas y el script de revisión.

## Formato

- **Documentos de Word (.docx)**, si el dueño usa Word o el bot trabaja con un conector de OneDrive en la nube. Es lo que arma `scripts/local/instalar.js` por defecto.
- **Markdown (.md)**, si el bot trabaja sobre la carpeta sincronizada en la computadora (Claude Code, Claude Desktop con acceso a archivos, Codex, Gemini CLI). Es el formato de claude-obsidian y el más cómodo para un agente.

No mezcles formatos sin que el dueño lo pida. Si ya hay notas en un formato, seguí con ese.

## Herramientas

- **Conector de OneDrive o Microsoft 365 en la nube.** Usalo para buscar y leer. Antes de prometer cambios, fijate si el conector puede escribir: algunos solo leen, y otros escriben solo en SharePoint o según lo que habilite el administrador de la cuenta. Si solo podés leer, decíselo al dueño.
- **Carpeta sincronizada.** Si tenés acceso a archivos en la computadora del dueño, trabajá sobre la carpeta de la wiki dentro de la carpeta de OneDrive. La app de OneDrive sube los cambios sola.
- **Archivos solo en la nube.** Si un archivo no se abre o se ve vacío desde la computadora, puede estar como «solo en línea». Pedile al dueño que marque la carpeta de la wiki con «Mantener siempre en este dispositivo».

## Links

- Entre notas de la wiki, en markdown, usá rutas relativas: `[Riego](../Temas/Riego.md)`.
- En Word, el link de compartir de OneDrive sirve, pero no crees links de compartir nuevos: eso es compartir, y solo lo decide el dueño.
- Un link a una carpeta o archivo de OneDrive en el Mapa del Drive se escribe como el dueño lo ve en su navegador.

## Revisión semanal

En lugar de `lint.gs`, el dueño corre `scripts/local/revisar.js` sobre la carpeta sincronizada (ver [docs/onedrive.md](../../../docs/onedrive.md)). El informe queda en la raíz de la wiki con el mismo nombre: `AAAA-MM-DD - Revisión semanal de la wiki - [Lint]`.

## Cómo crear una nota nueva

Copiá **Plantilla de nota** a la subcarpeta que corresponde, renombrala con el título de la nota y completala. En Word, copiá el archivo; no lo armes de cero, así conserva los estilos.
