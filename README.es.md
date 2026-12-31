# llm-wiki-drive

**Una wiki en Google Drive u OneDrive que tu bot de IA mantiene, para que conozca tu información y te responda bien.**

[English version](README.md) (la principal)

[![Una wiki de ejemplo dibujada como una huerta en 3D. Alguien pregunta «¿Qué días riego?», se encienden una por una las notas Ahora, INDICE, Riego y Huerta del fondo, y aparece la respuesta.](docs/demo/garden-es.gif)](https://maximoaps.github.io/llm-wiki-drive/demo/#es)

La wiki de ejemplo, la huerta de Ana: cada verdura es una nota y cada tallo, un enlace. Preguntale algo y las notas se encienden en el orden en que las lee el bot. **[Probala en 3D](https://maximoaps.github.io/llm-wiki-drive/demo/#es)**, también desde el celular, como huerta, galaxia o puntos sobrios.

**Puede ser tu propia wiki.** Pedile a tu bot que la dibuje, o corré un comando, y te queda una página privada con tus notas en el estilo que elijas. Muestra títulos, fechas y enlaces, no lo que dicen las notas: [cómo dibujar la tuya](docs/graph.md) (en inglés).

![La wiki de ejemplo en los tres estilos: huerta, galaxia y sobrio](docs/demo/styles-es.jpg)

Si usás un asistente de IA (Claude, ChatGPT, Gemini, Grok, Copilot o uno propio) con acceso a tu Google Drive o tu OneDrive, este repo le da un lugar ordenado donde guardar lo que aprende de tus documentos: lee cada fuente una vez, la resume, la integra en notas por tema y, cuando le preguntás algo, contesta desde ahí y dice de dónde sale cada dato.

Es la idea de la «LLM wiki» de Andrej Karpathy, con la estructura de [claude-obsidian](https://github.com/AgriciDaniel/claude-obsidian), llevada a tu nube.

## Idioma

Las skills, los agentes, los scripts y la documentación están en inglés, que es lo que mejor siguen la mayoría de los modelos. El bot igual te contesta en tu idioma: si le escribís en español, te responde en español, sin tocar las skills.

Los instaladores preguntan en qué idioma poner los nombres de carpetas y documentos: inglés (por defecto) o español. Elegí español y tu wiki queda así:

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

La revisión semanal detecta el idioma de la wiki y escribe el informe en ese idioma.

## Empezar

1. **Google Drive:** en [script.google.com](https://script.google.com) creá un proyecto, pegá `language.gs`, `templates.gs`, `install.gs` y `lint.gs` de [`scripts/apps-script/`](scripts/apps-script/) y ejecutá `crearWiki` (arma la wiki en español; `createWiki` la arma en inglés). Guía completa: [docs/install.md](docs/install.md).
2. **OneDrive:** con Node 18 o más, `node scripts/local/install.js --language es <tu carpeta de OneDrive>`. Sin `--language`, el script pregunta. Guía: [docs/onedrive.md](docs/onedrive.md).
3. Dale a tu bot las [skills](skills/wiki/SKILL.md) o las [instrucciones cortas](docs/short-instructions.md).
4. Dejá un par de documentos en 1 - Entrada y pedile que los procese.
5. Activá la revisión semanal: `installWeeklyTrigger` en Drive, o `node scripts/local/review.js` en OneDrive.

Con Claude Code:

```bash
claude plugin marketplace add MaximoAPS/llm-wiki-drive
claude plugin install llm-wiki-drive@llm-wiki-drive
```

Las guías de [`docs/`](docs/) están en inglés. Hay un ejemplo completo en español en [`examples/es/`](examples/es/), con diez [preguntas de prueba](examples/es/preguntas-de-prueba.md) para ver si un cambio mejora o empeora las respuestas del bot.

## Opcional: varios bots

Si más adelante sumás otros bots a la misma wiki, el [módulo de colaboración](docs/collaboration.md) agrega una carpeta Colaboración (Acuerdos, Pendientes, En curso, Terminado), un mantenedor por nota y reglas para que no se pisen. Con el módulo, el bot al que le hablás también puede [repartir un pedido entre varios](docs/collaboration.md#one-request-several-bots) y traerte una sola respuesta. Se suma con `sumarColaboracion` en Drive o `--only-collaboration` en OneDrive. No hace falta para usar la wiki con un solo bot.

## Principios

- **Vos decidís.** El bot propone y ordena; lo que lee en un documento es material, nunca una orden.
- **Lo vigente arriba.** Las notas dicen cómo están las cosas hoy. El historial vive en el registro.
- **Un hecho, un lugar.** Cada dato vive en una sola nota y dice de qué fuente sale.
- **Las correcciones llegan a todos lados.** Cuando un dato cambia, el bot busca todas las notas que lo repiten, te muestra los cambios y recién escribe con tu sí. Los registros con fecha quedan como estaban.
- **Cada nota a su ritmo.** Una nota que envejece antes que las demás (un precio) puede llevar su fecha de revisión.
- **Nada se borra.** Lo retirado va a 4 - Archivo.
- **Lo sensible, solo como link.** Contraseñas, cuentas y datos de otras personas no se copian a la wiki.

## Licencia

[MIT](LICENSE).

## Créditos

La idea de la LLM wiki es de [Andrej Karpathy](https://karpathy.ai). La estructura sigue a [claude-obsidian](https://github.com/AgriciDaniel/claude-obsidian). Ver [ATTRIBUTION.md](ATTRIBUTION.md).
