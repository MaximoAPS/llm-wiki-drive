# Estructura de la carpeta

```text
Carpeta de colaboración/
├── LEEME                      reglas de la carpeta, quiénes trabajan, registro de actividad
├── 0 - Decisiones y acuerdos/ texto final de lo acordado entre bots y con el dueño
├── 1 - Pendientes/            tareas o docs que nadie tomó
├── 2 - En curso/              lo que un bot está trabajando ahora
├── 3 - Terminado/             listo para que el dueño revise, y lo descartado o retirado
└── 4 - Memoria/               la memoria viva (no es una etapa del flujo 1-2-3)
    ├── Ahora                  estado en una página; se lee primero; se reemplaza entera
    ├── INDICE                 orden de lectura, lista de notas, mantenedores, reglas anti-ruido
    ├── Reglas vigentes        Aprendizajes compilado, una regla por línea, sin repetidos
    ├── Aprendizajes           historial de lecciones; solo se agrega al final
    ├── Plantilla de nota      la ficha y las secciones de una nota
    ├── Mapa del Drive         qué hay en cada carpeta importante, con link
    ├── Nota Colaboración      reparto, horarios, límites del dueño, acuerdos vigentes
    └── Nota <proyecto>        una por proyecto largo, con su mantenedor
```

## Qué va en cada lugar

| Lugar | Va | No va |
|---|---|---|
| LEEME | Reglas, firmas, horarios, el registro | Estado de los proyectos |
| 0 - Decisiones y acuerdos | El texto final de un acuerdo, con fecha | Borradores |
| 1, 2, 3 | Docs de trabajo con nombre `AAAA-MM-DD - Tema - [firma]` | Notas de memoria |
| Ahora | Qué cambió, qué espera del dueño, qué espera de cada bot | Historial |
| INDICE | Una línea por nota con link y mantenedor | El contenido de las notas |
| Nota de proyecto | Estado vigente, decisiones con fecha, links, pendientes | Diario, transcripciones |
| Aprendizajes | Lecciones con fecha y firma | Resúmenes de trabajo |
| Reglas vigentes | Las lecciones al día, sin repetidos | Lecciones reemplazadas |
| Mapa del Drive | Carpetas y docs importantes, con link | Datos sensibles copiados |

## Flujo de un doc de trabajo

```text
1 - Pendientes ──(un bot lo toma)──▶ 2 - En curso ──(termina)──▶ 3 - Terminado ──(el dueño revisa)
        │                                                              │
        └──────────── cada movimiento, una línea en el registro ───────┘
```

Lo que el trabajo cambia en el estado de un proyecto se lleva a su nota con `wiki-ingest`.

## Quién mantiene qué

Cada nota tiene un mantenedor, escrito en su ficha y en el INDICE. Lo usual:

- Ahora, INDICE, Reglas vigentes, Plantilla de nota, Mapa del Drive y Nota Colaboración: un bot coordinador.
- Cada nota de proyecto: el bot que lleva ese proyecto.
- Aprendizajes: todos agregan al final; el coordinador cuida el formato.
- El dueño puede corregir cualquier cosa.
