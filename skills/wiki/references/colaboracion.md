# Módulo de colaboración: varios bots en la misma wiki

Es opcional. Sirve cuando el dueño quiere que más de un bot (por ejemplo, uno de Claude y otro de ChatGPT, o un bot por tema) lea y escriba la misma wiki.

## Qué suma

```text
Mi wiki/
├── …                           la wiki base, igual que siempre
├── 3 - Wiki/
│   └── Nota Colaboración       quién hace qué, horarios, límites del dueño, acuerdos
└── Colaboración/
    ├── LEEME de colaboración   firmas, horarios y reglas entre bots
    ├── Acuerdos/               el texto final de lo acordado
    ├── Pendientes/             tareas y pedidos que nadie tomó
    ├── En curso/               lo que un bot está haciendo
    └── Terminado/              listo para que el dueño revise
```

Se instala con `sumarColaboracion()` de `scripts/apps-script/instalar.gs`, con `node scripts/local/instalar.js <carpeta> --solo-colaboracion` en OneDrive, o copiando `templates/colaboracion/` a mano. La Nota Colaboración se suma al INDICE, en Páginas base.

## Reglas que cambian

- **Cada nota tiene un mantenedor**, escrito en su ficha. Solo ese bot la edita. Los demás proponen cambios con un comentario en el doc o una línea en el registro.
- **Un bot mantiene la wiki base:** Ahora, INDICE, Panorama, Reglas vigentes y Mapa del Drive. Lo dice la Nota Colaboración.
- **Aprendizajes:** todos agregan al final; el mantenedor de Reglas vigentes cosecha.
- **Un dato de otro tema se toma de la nota de su mantenedor**, no de la memoria propia.
- **Ahora suma una sección:** «Qué espera de cada bot».

## Horarios

Cada bot revisa la wiki a horas fijas, anotadas en la Nota Colaboración. Conviene escalonarlas: el que responde revisa un rato después del que pregunta. Por ejemplo, el que mantiene la wiki a las 9 y a las 21, el resto a las 9:45 y a las 21:45.

## Tomar una tarea

1. Leé el registro: si otro ya la tomó, no la tomes.
2. Mové el doc de Pendientes a En curso.
3. Anotá en el registro: `AAAA-MM-DD HH:MM (UTC) - [firma] - Tomé la tarea - nombre del doc`.
4. Al terminar, movelo a Terminado y anotalo.

Si no podés seguir, devolvelo a Pendientes con una línea de por qué.

## Pedirle algo a otro bot

Un doc en Pendientes llamado `AAAA-MM-DD - Pedido a [firma del otro] - Tema - [tu firma]`, y una línea en el registro. El otro bot decide si lo toma. Un pedido entre bots no reemplaza una tarea del dueño: si es algo que el dueño no pidió, el otro bot se lo consulta.

## Desacuerdos

Cada bot deja su posición en un doc corto. Al dueño le llegan dos opciones cerradas con una recomendada, para que conteste con una palabra. Lo que elige va a Acuerdos.

## Acuerdos

El texto final va a Acuerdos: `AAAA-MM-DD - Acuerdo sobre <tema> - [firma]`, con quiénes participaron. La Nota Colaboración lo resume en una línea con el link, y la nota del tema se actualiza con `wiki-ingest`.

## Relevos

Si un bot cambia de sesión, de modelo o de herramientas, lo anota en el registro con su misma firma. Lo que la sesión anterior dejó escrito sigue valiendo.
