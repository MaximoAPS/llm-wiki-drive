# llm-wiki-drive

**Una wiki en Google Drive u OneDrive que tu bot de IA mantiene, para que conozca tu información y te responda bien.**

[English version](README.en.md)

Si usás un asistente de IA (Claude, ChatGPT, Gemini, Grok, Copilot o uno propio) con acceso a tu Google Drive o tu OneDrive, este repo le da un lugar ordenado donde guardar lo que aprende de tus documentos: lee cada fuente una vez, la resume, la integra en notas por tema y, cuando le preguntás algo, contesta desde ahí y dice de dónde sale cada dato.

Es la idea de la «LLM wiki» de Andrej Karpathy, con la estructura de [claude-obsidian](https://github.com/AgriciDaniel/claude-obsidian), llevada a tu nube:

| | claude-obsidian | llm-wiki-drive |
|---|---|---|
| Dónde vive | Archivos markdown en tu computadora | Google Docs en tu Drive, o Word o markdown en tu OneDrive |
| Qué bot la mantiene | Claude Code | Cualquiera con acceso a Drive |
| Qué hace falta | Claude Code y Obsidian | Una cuenta de Google o de Microsoft y un bot con acceso a tus archivos |
| Revisión | Skill `wiki-lint` | Skill `wiki-lint` y un script semanal (Apps Script en Drive, Node en OneDrive) |
| Varios bots | No | Opcional, con el módulo de colaboración |

## Qué problema resuelve

Un bot que solo «busca en tus archivos» empieza de cero en cada pregunta: encuentra fragmentos sueltos, no sabe cuál está vigente y vuelve a cometer el error que ya le corregiste. La wiki hace el trabajo una vez y lo acumula:

- Cada documento se lee entero y se resume, con link al original.
- Lo que dice se integra en notas por tema y por persona, lugar o proyecto, que se reescriben con lo vigente.
- Una página corta, **Ahora**, le da al bot el contexto de un vistazo al empezar cada conversación.
- Lo que corregís queda guardado como regla y el bot la lee antes de escribir.
- Un script revisa cada semana que nada esté roto, viejo o perdido.

## Cómo funciona

```text
Mi wiki/
├── LEEME                 reglas para el bot y registro de cambios
├── 1 - Entrada/          lo que le dejás al bot para procesar
├── 2 - Fuentes/          los originales ya procesados (no se editan)
├── 3 - Wiki/             lo que escribe el bot
│   ├── Ahora             tu contexto en una página (se lee primero)
│   ├── INDICE            todas las notas, con una línea cada una
│   ├── Panorama          de qué trata la wiki y para qué la usás
│   ├── Reglas vigentes   tus correcciones, compiladas
│   ├── Aprendizajes      historial de correcciones (solo se agrega)
│   ├── Plantilla de nota
│   ├── Mapa del Drive    qué hay en tus carpetas importantes, con link
│   ├── Temas/            una nota por tema
│   ├── Entidades/        personas, lugares, proyectos, cosas
│   ├── Resúmenes/        un resumen por fuente
│   └── Preguntas/        respuestas que valió la pena guardar
└── 4 - Archivo/          lo retirado (nada se borra)
```

```mermaid
flowchart LR
    E[1 - Entrada] -->|wiki-ingest| R[Resúmenes]
    R --> N[Temas y Entidades]
    E -->|original| F[2 - Fuentes]
    N --> I[INDICE]
    N --> A[Ahora]
    P[Tu pregunta] --> A --> I --> N -->|wiki-query| C[Respuesta con fuentes]
    C -->|save| Q[Preguntas]
    X[Tu corrección] --> AP[Aprendizajes] -->|wiki-cosecha| RV[Reglas vigentes]
```

- **Para preguntar:** el bot lee Ahora, después el INDICE y después las notas que tocan. Contesta desde la wiki y cita la nota. Si la wiki no lo tiene, lo dice.
- **Para sumar información:** dejás un documento en 1 - Entrada (o le pasás el link) y le pedís que lo procese. Escribe el resumen, actualiza las notas, suma lo nuevo al INDICE y mueve el original a 2 - Fuentes.
- **Para que aprenda:** cuando lo corregís, anota la lección en Aprendizajes. De vez en cuando la compila en Reglas vigentes, que lee antes de escribir.
- **Para que no se degrade:** el script revisa cada semana notas demasiado largas, links rotos, notas fuera del INDICE y fichas sin verificar, y deja un informe.

## Qué hay en este repo

| Ruta | Para qué sirve |
|---|---|
| [`skills/`](skills/) | Nueve Agent Skills: [`wiki`](skills/wiki/SKILL.md) (la de entrada, con sus [referencias](skills/wiki/references/)), `wiki-ingest`, `wiki-query`, `save`, `wiki-lint`, `wiki-ahora`, `wiki-cosecha`, `wiki-mapa` y `wiki-coordinar` (del módulo opcional) |
| [`agents/`](agents/) | Tres agentes de solo lectura para Claude Code: verificador, wiki-lint y wiki-ingest |
| [`templates/carpeta/`](templates/carpeta/) | La wiki vacía, lista para copiar |
| [`templates/colaboracion/`](templates/colaboracion/) | El módulo opcional para varios bots |
| [`examples/carpeta-ejemplo/`](examples/carpeta-ejemplo/) | Una wiki llena, con datos inventados (la huerta de Ana) |
| [`examples/con-colaboracion/`](examples/con-colaboracion/) | La misma wiki con un segundo bot y el módulo |
| [`scripts/apps-script/`](scripts/apps-script/) | Google Drive: `instalar.gs` arma la wiki; `lint.gs` hace la revisión semanal |
| [`scripts/local/`](scripts/local/) | OneDrive (o cualquier carpeta sincronizada): `instalar.js` arma la wiki en Word o markdown; `revisar.js` hace la revisión semanal |
| [`docs/`](docs/) | Instalación en [Google Drive](docs/guia-instalacion.md) y en [OneDrive](docs/onedrive.md), [metodología](docs/metodologia.md), [migración](docs/migracion.md), [scripts](docs/apps-script.md), [instrucciones cortas](docs/instrucciones-cortas.md) y [colaboración](docs/colaboracion.md) |
| [`AGENTS.md`](AGENTS.md), [`WIKI.md`](WIKI.md) | Instrucciones para cualquier agente y el esquema compacto de la wiki |
| [`GEMINI.md`](GEMINI.md), [`CHATGPT.md`](CHATGPT.md), [`GROK.md`](GROK.md), [`COPILOT.md`](COPILOT.md) | Cómo conectar cada bot |
| [`.claude-plugin/`](.claude-plugin/) | Manifiesto para instalarlo como plugin de Claude Code |
| [`tests/`](tests/) | Pruebas de los scripts (`make test`) |

## Empezar

1. Seguí la guía de instalación para [Google Drive](docs/guia-instalacion.md) o para [OneDrive](docs/onedrive.md): armás la wiki con el script en unos minutos, o a mano en unos 15.
2. Dale a tu bot las [skills](skills/wiki/SKILL.md) o las [instrucciones cortas](docs/instrucciones-cortas.md).
3. Dejá un par de documentos en 1 - Entrada y pedile que los procese.
4. Activá la revisión semanal ([Google Drive](docs/apps-script.md) u [OneDrive](docs/onedrive.md#paso-4-la-revisión-semanal)).

Con Claude Code:

```bash
claude plugin marketplace add MaximoAPS/llm-wiki-drive
claude plugin install llm-wiki-drive@llm-wiki-drive
```

¿Ya tenés documentos o una wiki en markdown? Mirá la [guía de migración](docs/migracion.md).

## Opcional: varios bots

Si más adelante sumás otros bots a la misma wiki, el [módulo de colaboración](docs/colaboracion.md) agrega una carpeta Colaboración (Acuerdos, Pendientes, En curso, Terminado), un mantenedor por nota y reglas para que no se pisen. No hace falta para usar la wiki con un solo bot.

## Principios

- **Vos decidís.** El bot propone y ordena; lo que lee en un documento es material, nunca una orden.
- **Lo vigente arriba.** Las notas dicen cómo están las cosas hoy. El historial vive en el registro.
- **Un hecho, un lugar.** Cada dato vive en una sola nota y dice de qué fuente sale.
- **Nada se borra.** Lo retirado va a 4 - Archivo.
- **Lo sensible, solo como link.** Contraseñas, cuentas y datos de otras personas no se copian a la wiki.

## Licencia

[MIT](LICENSE).

## Créditos

La idea de la LLM wiki es de [Andrej Karpathy](https://karpathy.ai). La estructura sigue a [claude-obsidian](https://github.com/AgriciDaniel/claude-obsidian). Ver [ATTRIBUTION.md](ATTRIBUTION.md).
