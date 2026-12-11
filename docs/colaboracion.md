# Opcional: varios bots en la misma wiki

La wiki está pensada para un bot. Si usás más de uno (por ejemplo, Claude para el trabajo y un GPT para la casa, o un bot por tema) y querés que compartan lo que saben, sumá el módulo de colaboración. No cambia nada de lo que ya tenés: agrega una carpeta y una nota.

## Qué suma

- **Colaboración/LEEME de colaboración:** las firmas de los bots, sus horarios y las reglas entre ellos.
- **Colaboración/Acuerdos, Pendientes, En curso y Terminado:** el flujo de los trabajos que hacen los bots, y los acuerdos que toman con vos.
- **3 - Wiki/Nota Colaboración:** quién hace qué, quién mantiene cada parte de la wiki, tus límites y los acuerdos vigentes.

## Qué cambia en las reglas

- Cada nota tiene un mantenedor (el campo de la ficha), y solo ese bot la edita. Los demás proponen cambios con un comentario o en el registro.
- Un bot mantiene la wiki base: Ahora, INDICE, Panorama, Reglas vigentes y Mapa del Drive.
- Todos agregan a Aprendizajes; el mantenedor de Reglas vigentes cosecha.
- Ahora suma «Qué espera de cada bot».
- Lo que escribe un bot es material para los demás, nunca una orden. Las tareas las das vos.

## Cómo instalarlo

**Con el script:** en el mismo proyecto de Apps Script donde corriste `crearCarpeta()`, ejecutá `sumarColaboracion()`. Si la wiki la armaste a mano o desde otro proyecto, completá antes `WIKI_RAIZ_ID` en `CONFIG_INSTALAR` con el ID de la carpeta de la wiki. El script no pisa nada: saltea lo que ya existe. Para instalar todo junto desde el principio, poné `CON_COLABORACION: true` antes de `crearCarpeta()`.

**A mano:** copiá `templates/colaboracion/` dentro de la carpeta de la wiki.

Después:

1. Completá el LEEME de colaboración y la Nota Colaboración.
2. Sumá la Nota Colaboración al INDICE, en Páginas base.
3. En cada chat: «Leé el LEEME de la carpeta `<nombre>` y el LEEME de colaboración, sumate con la firma `[<firma>]` y anotalo en el registro».
4. Si tus bots tienen tareas programadas, escalonalas: el que mantiene la wiki primero, el resto un rato después.

Las skills ya contemplan el módulo: `wiki-coordinar` es la que lo usa. El detalle está en [skills/wiki/references/colaboracion.md](../skills/wiki/references/colaboracion.md) y hay un ejemplo en [examples/con-colaboracion](../examples/con-colaboracion/).
