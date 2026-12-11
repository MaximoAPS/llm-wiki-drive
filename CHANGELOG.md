# Cambios

## Sin publicar

- OneDrive: `scripts/local/instalar.js` arma la wiki en la carpeta sincronizada, en Word o markdown, y `scripts/local/revisar.js` hace la revisión semanal. Sin dependencias. Guía en `docs/onedrive.md` y referencia para bots en `skills/wiki/references/onedrive.md`.
- El objetivo principal pasa a ser una wiki para un solo bot, como claude-obsidian: 1 - Entrada, 2 - Fuentes, 3 - Wiki (con Temas, Entidades, Resúmenes y Preguntas) y 4 - Archivo.
- El trabajo entre varios bots pasa a ser un módulo opcional (`templates/colaboracion/`, `docs/colaboracion.md`, `sumarColaboracion()`).
- `revisarMemoria()` pasa a llamarse `revisarWiki()` y revisa también las subcarpetas de 3 - Wiki.
- Ejemplo nuevo de un solo bot y otro con el módulo de colaboración.

## 0.1.0 — primera versión

- Skills: `wiki`, `save`, `wiki-ingest`, `wiki-query`, `wiki-lint`, `wiki-ahora`, `wiki-cosecha`, `wiki-coordinar`, `wiki-mapa`.
- Agentes de solo lectura para Claude Code: `verificador`, `wiki-lint`, `wiki-ingest`.
- Plantillas, Apps Script de instalación y revisión semanal, carpeta de ejemplo y guías.
- Licencia MIT.
