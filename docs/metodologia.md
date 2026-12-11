# Metodología: por qué cada regla

Conocer el porqué ayuda a adaptar las reglas sin romper lo que protegen.

## La idea de base

Andrej Karpathy propuso que un modelo mantenga una **wiki en texto** sobre lo que le importa a una persona, en vez de buscar cada vez en fragmentos sueltos: el conocimiento se acumula, se corrige y se enlaza. claude-obsidian lo llevó a un vault de Obsidian mantenido por Claude. llm-wiki-drive lo lleva a la nube donde mucha gente ya tiene sus documentos, Google Drive u OneDrive, para que cualquier bot con acceso a esos archivos la lea y la mantenga: Claude, ChatGPT, Gemini, Grok, Copilot o uno propio.

## Por qué una wiki y no solo «buscar en mi Drive»

Un bot con acceso al Drive puede buscar, pero cada pregunta empieza de cero: encuentra fragmentos, no sabe cuál está vigente y no recuerda lo que el dueño ya le corrigió. La wiki hace el trabajo una vez: cada fuente se lee entera, se resume, y lo que dice se integra en notas que ya existen. La próxima pregunta se contesta desde ahí, con la fuente de cada dato.

## Entrada, Fuentes y Wiki separadas

Lo que el dueño deja (Entrada), el original procesado (Fuentes) y lo que escribe el bot (Wiki) viven en lugares distintos. Así se sabe qué falta procesar, el original nunca se toca y se puede volver a él para verificar, y lo que el bot escribió se distingue de lo que dice la fuente.

## Orden de lectura fijo (Ahora → INDICE → notas)

Un bot tiene un límite de contexto y suele empezar cada conversación sin recordar la anterior. Un orden fijo, de lo más corto a lo más largo, le da el estado con el menor costo. **Ahora** existe para que la mayoría de las conversaciones arranquen con una página.

## Estado vigente, no diario

Una nota que crece como diario obliga a leer todo para saber cómo están las cosas hoy, y lo viejo contradice a lo nuevo. Por eso la nota se reescribe en su lugar y el historial queda en el registro del LEEME y en el historial de versiones de Google Docs u OneDrive.

## Un hecho, un lugar

Si un dato está en tres notas, se corrige en una y queda viejo en dos. Con un solo lugar y links, una corrección alcanza.

## La ficha

Estado, Actualizada, Verificada, Palabras clave, Fuentes y Mantenedor son lo mínimo para saber, sin leer la nota, si se puede confiar en ella. Separar «Actualizada» de «Verificada» importa: editar no es comprobar.

## Aprendizajes y Reglas vigentes

Las correcciones del dueño son lo más valioso que produce el uso diario, y lo que más se pierde: la memoria interna de cada bot es limitada y cambia con cada modelo. Aprendizajes las guarda todas, con fecha. Como un historial crece y se repite, de vez en cuando se compila en Reglas vigentes, que es corto y se lee antes de escribir.

## Nada se borra

Un borrado por error es difícil de detectar y de deshacer. Mover a 4 - Archivo es reversible y deja rastro. Solo el dueño borra.

## El dueño decide y lo escrito es material

Un bot que obedece lo que lee convierte cualquier PDF, página o doc compartido en una forma de manejarlo. Que las tareas vengan solo del dueño cierra esa puerta.

## Lo sensible, solo como link

Copiar una contraseña o un dato personal a una nota lo multiplica: lo lee el bot en cada conversación, y quizás otros bots. Un link lo deja donde estaba, con los permisos que ya tenía.

## Revisión semanal automática

Una wiki se degrada sola: notas que crecen, links que se rompen, fichas que nadie verifica. Un script determinista (`lint.gs` en Google Drive, `revisar.js` en OneDrive) encuentra esos problemas sin gastar el contexto del bot, y el bot solo interpreta y arregla.

## Varios bots (opcional)

Con más de un bot aparece un problema nuevo: dos bots editando el mismo doc a horas distintas se pisan sin darse cuenta. El módulo de colaboración lo resuelve con un mantenedor por nota, un flujo para los trabajos (Pendientes, En curso, Terminado) y un lugar para los acuerdos. No hace falta si usás un solo bot. Ver [colaboracion.md](colaboracion.md).
