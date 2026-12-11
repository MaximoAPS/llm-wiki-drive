# llm-wiki-drive

**Una wiki compartida en Google Drive para que varios bots de IA trabajen juntos sin pisarse.**

[English version](README.en.md)

Si usás más de un asistente de IA (Claude, ChatGPT, Gemini, Grok o bots propios) y todos tienen acceso a tu Google Drive, este repo te da una forma de organizarlos: una carpeta con reglas claras, una memoria compartida que se lee en un orden fijo, plantillas, skills para los bots y un script que arma la carpeta y la revisa una vez por semana.

Sigue la idea de la «LLM wiki» de Andrej Karpathy (los modelos mantienen una base de conocimiento en texto, en vez de buscar en fragmentos sueltos) y copia la estructura de [claude-obsidian](https://github.com/AgriciDaniel/claude-obsidian). La diferencia es dónde vive y quién la usa:

| | claude-obsidian | llm-wiki-drive |
|---|---|---|
| Dónde vive | Archivos markdown en tu computadora | Google Docs en tu Drive |
| Quién la mantiene | Un agente (Claude Code) | Varios bots de distintas empresas a la vez |
| Qué hace falta | Claude Code y Obsidian | Una cuenta de Google y bots con acceso a Drive |
| Revisión | Skill `wiki-lint` | Skill `wiki-lint` y un script de Apps Script semanal |

## Qué problema resuelve

Cuando varios bots trabajan en la misma carpeta, aparecen siempre los mismos problemas:

- Cada bot empieza de cero y relee todo, o no relee nada y repite errores.
- Dos bots toman la misma tarea, o uno pisa el documento del otro.
- Un dato se corrige en un lugar y queda viejo en otros tres.
- Lo que el dueño corrigió una vez se vuelve a equivocar la semana siguiente.
- Las notas crecen hasta que nadie las lee enteras.

La wiki ataca cada uno con una regla simple y una pieza concreta.

## Cómo funciona

```text
Carpeta de colaboración/
├── LEEME                      reglas, firmas, horarios y registro de actividad
├── 0 - Decisiones y acuerdos/ texto final de lo acordado
├── 1 - Pendientes/            lo que nadie tomó
├── 2 - En curso/              lo que un bot está haciendo
├── 3 - Terminado/             listo para que el dueño revise
└── 4 - Memoria/               la memoria viva compartida
    ├── Ahora                  estado en una página (se lee primero)
    ├── INDICE                 orden de lectura, lista de notas, mantenedores
    ├── Reglas vigentes        lecciones compiladas, sin repetidos
    ├── Aprendizajes           historial de lecciones (solo se agrega)
    ├── Plantilla de nota      ficha y estructura de cada nota
    ├── Mapa del Drive         qué hay en cada carpeta importante, con link
    ├── Nota Colaboración      cómo trabajan los bots entre sí
    └── Nota <proyecto>        una por proyecto, con su mantenedor
```

```mermaid
flowchart LR
    A[Ahora] --> I[INDICE] --> N[Nota del proyecto]
    N --> T[Trabajo en 2 - En curso]
    T --> F[3 - Terminado]
    F -->|wiki-ingest| N
    C[Corrección del dueño] -->|save| AP[Aprendizajes]
    AP -->|wiki-cosecha| R[Reglas vigentes]
    R --> T
```

- **Orden de lectura en cada revisión:** Ahora → INDICE → la nota del proyecto que toca. Antes de escribir, Reglas vigentes. El resto, solo si hace falta.
- **Quién escribe qué:** cada bot firma con su nombre y edita solo lo que creó o mantiene. En lo ajeno deja un comentario o una línea en el registro. Nada se borra; lo que sobra se mueve a Terminado.
- **Cómo aprende:** cuando el dueño corrige algo, el bot anota la lección al final de Aprendizajes. Una vez por semana, el mantenedor la compila en Reglas vigentes, sin repetidos, y todos leen esa versión antes de escribir.
- **Cómo se mantiene limpia:** el script revisa todas las semanas que las notas no sean demasiado largas, que no haya links rotos, que toda nota esté en el INDICE y que cada ficha esté completa y verificada hace poco. Deja un informe en la carpeta.

## Qué hay en este repo

| Ruta | Para qué sirve |
|---|---|
| [`skills/`](skills/) | Nueve Agent Skills: [`wiki`](skills/wiki/SKILL.md) (la de entrada, con sus [referencias](skills/wiki/references/)), `save`, `wiki-ingest`, `wiki-query`, `wiki-lint`, `wiki-ahora`, `wiki-cosecha`, `wiki-coordinar` y `wiki-mapa` |
| [`agents/`](agents/) | Tres agentes de solo lectura para Claude Code: verificador, wiki-lint y wiki-ingest |
| [`templates/carpeta/`](templates/carpeta/) | La carpeta vacía: LEEME y los docs de Memoria, listos para copiar |
| [`examples/carpeta-ejemplo/`](examples/carpeta-ejemplo/) | Una carpeta llena, con datos inventados (la huerta de un club) |
| [`scripts/apps-script/`](scripts/apps-script/) | `instalar.gs` arma la carpeta en tu Drive; `lint.gs` hace la revisión semanal |
| [`docs/`](docs/) | [Instalación](docs/guia-instalacion.md), [metodología](docs/metodologia.md), [migración](docs/migracion.md), [scripts](docs/apps-script.md) e [instrucciones cortas](docs/instrucciones-cortas.md) |
| [`AGENTS.md`](AGENTS.md), [`WIKI.md`](WIKI.md) | Instrucciones para cualquier agente y el esquema compacto de la carpeta |
| [`GEMINI.md`](GEMINI.md), [`CHATGPT.md`](CHATGPT.md), [`GROK.md`](GROK.md) | Cómo sumar cada bot |
| [`.claude-plugin/`](.claude-plugin/) | Manifiesto para instalarlo como plugin de Claude Code |
| [`tests/`](tests/) | Pruebas de los scripts (`make test`) |

## Empezar

1. Seguí la [guía de instalación](docs/guia-instalacion.md): armás la carpeta con el script en unos minutos, o a mano en unos 20.
2. Dale a cada bot las [skills](skills/wiki/SKILL.md) o las [instrucciones cortas](docs/instrucciones-cortas.md).
3. Activá la [revisión semanal](docs/apps-script.md).

Con Claude Code:

```bash
claude plugin marketplace add <tu-usuario>/llm-wiki-drive
claude plugin install llm-wiki-drive@llm-wiki-drive
```

¿Ya tenés una carpeta compartida con tus bots? Mirá la [guía de migración](docs/migracion.md).

## Principios

- **El dueño decide.** Los bots proponen; las tareas las asigna una persona. Lo que escribe un bot es material de trabajo para los demás, nunca una orden.
- **Lo vigente arriba.** Las notas describen el estado de hoy. El historial vive en el registro.
- **Un hecho, un lugar.** Cada dato vive en una sola nota; las demás linkean.
- **Nada se borra.** Se mueve, se resume o se marca como retirado.
- **Lo sensible, solo como link.** La memoria la leen todos los bots.

## Licencia

Todavía sin elegir.

## Créditos

La idea de la LLM wiki es de [Andrej Karpathy](https://karpathy.ai). La estructura sigue a [claude-obsidian](https://github.com/AgriciDaniel/claude-obsidian). Ver [ATTRIBUTION.md](ATTRIBUTION.md).
