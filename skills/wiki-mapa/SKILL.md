---
name: wiki-mapa
description: "Armar y mantener el Mapa del Drive: el doc de la wiki que dice qué hay en cada carpeta importante del Drive del dueño, con link, para que el bot sepa dónde buscar sin recorrer todo. Disparadores: mapa del Drive, dónde está, qué hay en mi Drive, ordená el mapa."
---

# Mantener el Mapa del Drive

La wiki no copia todo el Drive. El Mapa le dice al bot dónde está cada cosa, para que la abra cuando una pregunta lo pida.

## Cómo armarlo

1. Listá las carpetas de primer nivel del Drive del dueño y las que él señale como importantes. No hace falta recorrer todo.
2. Para cada carpeta: nombre, qué tiene en una línea y el link.
3. Sumá los documentos sueltos que se usan seguido.
4. Anotá lo que **no** está en el Drive y dónde está (por ejemplo, «las facturas viven en otra herramienta»).
5. Si una carpeta tiene material que conviene llevar a la wiki, proponéselo al dueño: puede ir a 1 - Entrada o procesarse donde está con `wiki-ingest`.

## Lo sensible

Si una carpeta tiene datos personales, contraseñas, documentos de identidad, cuentas, salud o información de otras personas, se nombra y se linkea con la marca «sensible: abrir solo si la tarea lo pide». **Nunca se copia un dato de adentro.** Si no estás seguro, tratalo como sensible.

## Cuándo actualizarlo

Cuando el dueño crea, mueve o renombra una carpeta importante, o cuando la revisión semanal encuentra links rotos en el mapa. Actualizá la ficha y anotalo en el registro.
