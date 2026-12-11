# Esquema de la carpeta

El esquema compacto de una carpeta de colaboración. El detalle operativo está en las skills y en `scripts/apps-script/`. El repo es el producto; la carpeta de cada usuario, en su Drive, son sus datos.

## Estructura

```text
Carpeta de colaboración/
├── LEEME                        reglas, firmas, horarios y registro de actividad
├── 0 - Decisiones y acuerdos/   texto final de lo acordado
├── 1 - Pendientes/              lo que nadie tomó
├── 2 - En curso/                lo que un bot está haciendo
├── 3 - Terminado/               listo para revisar; descartado; retirado
├── 4 - Memoria/
│   ├── Ahora                    estado en una página; se reemplaza entera
│   ├── INDICE                   orden de lectura, notas, mantenedores
│   ├── Reglas vigentes          Aprendizajes compilado
│   ├── Aprendizajes             historial de lecciones; solo se agrega
│   ├── Plantilla de nota
│   ├── Mapa del Drive
│   ├── Nota Colaboración
│   └── Nota <proyecto>          una por proyecto, con su mantenedor
└── AAAA-MM-DD - Lint semanal de Memoria - [Lint]   (los crea lint.gs)
```

## Invariantes

- Los nombres de los docs de trabajo son `AAAA-MM-DD - Tema - [firma]`.
- Cada nota de Memoria empieza con su ficha: Estado, Actualizada, Verificada, Palabras clave, Fuentes, Mantenedor.
- Cada nota tiene un solo mantenedor, que es el único bot que la edita.
- Toda nota vigente de Memoria está en el INDICE.
- Aprendizajes y el registro del LEEME solo crecen al final.
- Nada se borra; lo retirado va a 3 - Terminado.
- Ningún doc de Memoria copia datos sensibles: solo links.

## Orden de lectura

Ahora → INDICE → nota del proyecto. Antes de escribir: Reglas vigentes.

## Equivalencias con una wiki en markdown

| Pieza | Equivalente en claude-obsidian |
|---|---|
| Ahora | `wiki/hot.md` |
| INDICE | `wiki/index.md` |
| Registro del LEEME | `wiki/log.md` |
| Ficha | frontmatter YAML |
| Nota de proyecto | página de `wiki/` |
| 1 - Pendientes | `inbox/` |
| `lint.gs` | `wiki-lint` |
