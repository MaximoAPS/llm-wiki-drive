# Estructura de la wiki

```text
Mi wiki/
├── LEEME                  cómo funciona, quién la mantiene, registro de actividad
├── 1 - Entrada/           lo que el dueño deja para procesar
├── 2 - Fuentes/           el material original ya procesado; no se edita
├── 3 - Wiki/              lo que escribe y mantiene el bot
│   ├── Ahora              en qué está el dueño y qué cambió; se lee primero
│   ├── INDICE             todas las notas, por sección, con una línea y su link
│   ├── Panorama           de qué trata la wiki y cómo se conectan los temas
│   ├── Reglas vigentes    cómo trabajar, compilado de Aprendizajes
│   ├── Aprendizajes       historial de correcciones; solo se agrega al final
│   ├── Plantilla de nota  la ficha y las secciones de una nota
│   ├── Mapa del Drive     qué hay en las otras carpetas del dueño, con link
│   ├── Temas/             ideas, áreas y conceptos que vuelven
│   ├── Entidades/         personas, organizaciones, proyectos, lugares
│   ├── Resúmenes/         uno por fuente procesada
│   └── Preguntas/         respuestas que valía la pena guardar
└── 4 - Archivo/           lo retirado; nada se borra
```

## Qué va en cada lugar

| Lugar | Va | No va |
|---|---|---|
| LEEME | Reglas, firma del bot, registro | El contenido de la wiki |
| 1 - Entrada | Lo que el dueño quiere que el bot lea | Notas de la wiki |
| 2 - Fuentes | El original de cada fuente procesada | Cambios del bot |
| Ahora | En qué está el dueño, qué cambió, qué queda abierto | Historial |
| INDICE | Una línea por nota, con link | El contenido de las notas |
| Panorama | El mapa de los temas y cómo se conectan | Detalle de cada tema |
| Temas, Entidades | Lo que vale hoy, con la fuente de cada dato | Diarios, transcripciones |
| Resúmenes | Qué dice una fuente, con su link | Opiniones del bot sin marcar |
| Preguntas | Una pregunta, la respuesta y de dónde sale | Charlas enteras |
| Aprendizajes | Correcciones y lecciones con fecha | Resúmenes de trabajo |
| Reglas vigentes | Las lecciones al día, sin repetidos | Lecciones reemplazadas |
| Mapa del Drive | Carpetas y docs importantes, con link | Datos sensibles copiados |

## Flujo de una fuente

```text
1 - Entrada ──(wiki-ingest)──▶ 2 - Fuentes
                   │
                   ├──▶ Resúmenes/<fuente>
                   ├──▶ Temas/ y Entidades/ (se actualizan o se crean)
                   └──▶ INDICE, Ahora, Panorama si cambió, registro
```

Una fuente que ya vive en otra carpeta del Drive no se mueve: el resumen la linkea donde está.

## Las equivalencias con claude-obsidian

| llm-wiki-drive | claude-obsidian |
|---|---|
| 1 - Entrada | `inbox/` |
| 2 - Fuentes | `.raw/` |
| Ahora | `wiki/hot.md` |
| INDICE | `wiki/index.md` |
| Panorama | `wiki/overview.md` |
| Registro del LEEME | `wiki/log.md` |
| Temas, Entidades, Resúmenes, Preguntas | `concepts/`, `entities/`, `sources/`, `questions/` |
| Ficha | frontmatter YAML |
