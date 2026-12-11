# Esquema de la wiki

El esquema compacto de una wiki armada con este repo. El detalle operativo está en las skills y en `scripts/apps-script/`. El repo es el producto; la wiki de cada usuario, en su Google Drive u OneDrive, son sus datos. En Google Drive cada documento es un Google Doc; en OneDrive, un Word (.docx) o un markdown (.md).

## Estructura

```text
Mi wiki/
├── LEEME                     reglas para el bot y registro de cambios
├── 1 - Entrada/              lo que el dueño deja para procesar
├── 2 - Fuentes/              originales procesados; no se editan
├── 3 - Wiki/
│   ├── Ahora                 contexto en una página; se reemplaza entera
│   ├── INDICE                todas las notas, una línea cada una
│   ├── Panorama              de qué trata la wiki
│   ├── Reglas vigentes       Aprendizajes compilado
│   ├── Aprendizajes          historial de correcciones; solo se agrega
│   ├── Plantilla de nota
│   ├── Mapa del Drive
│   ├── Temas/
│   ├── Entidades/
│   ├── Resúmenes/            AAAA-MM-DD - Título de la fuente
│   └── Preguntas/
├── 4 - Archivo/              lo retirado
└── AAAA-MM-DD - Revisión semanal de la wiki - [Lint]   (los crea lint.gs o revisar.js)
```

Con el módulo de colaboración se suman `Colaboración/` (LEEME de colaboración, Acuerdos, Pendientes, En curso, Terminado) y `3 - Wiki/Nota Colaboración`. Ver [docs/colaboracion.md](docs/colaboracion.md).

## Invariantes

- Cada nota de 3 - Wiki empieza con su ficha: Estado, Actualizada, Verificada, Palabras clave, Fuentes, Mantenedor.
- Toda nota vigente está en el INDICE.
- Cada dato vive en una sola nota y cita su fuente.
- Aprendizajes y el registro del LEEME solo crecen al final.
- Nada se borra; lo retirado va a 4 - Archivo.
- Ninguna nota copia datos sensibles: solo links.
- Con el módulo: cada nota tiene un solo mantenedor, que es el único bot que la edita.

## Orden de lectura

Ahora → INDICE → notas que tocan. Antes de escribir: Reglas vigentes.

## Equivalencias con claude-obsidian

| llm-wiki-drive | claude-obsidian |
|---|---|
| 1 - Entrada | `inbox/` |
| 2 - Fuentes | `.raw/` |
| Ahora | `wiki/hot.md` |
| INDICE | `wiki/index.md` |
| Panorama | `wiki/overview.md` |
| Registro del LEEME | `wiki/log.md` |
| Temas, Entidades, Resúmenes, Preguntas | `wiki/concepts/`, `entities/`, `sources/`, `questions/` |
| Ficha | frontmatter YAML |
| `lint.gs` o `revisar.js` | `wiki-lint` |
