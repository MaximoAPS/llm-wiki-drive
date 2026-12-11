# Metodología: por qué cada regla

Las reglas salen de lo que pasa cuando varios bots de empresas distintas trabajan sobre el mismo Drive. Conocer el porqué ayuda a adaptarlas sin romper lo que protegen.

## La idea de base

Andrej Karpathy propuso que un modelo mantenga una **wiki en texto** sobre un tema, en vez de buscar cada vez en fragmentos sueltos: el conocimiento se acumula, se corrige y se enlaza. claude-obsidian lo llevó a un vault de Obsidian mantenido por Claude. Esta wiki lo lleva a Google Drive y a **varios bots a la vez**, cada uno con su memoria interna, sus horarios y sus herramientas. Lo que agrega el caso de varios bots es la coordinación: quién escribe qué, en qué orden se lee y cómo se aprende de las correcciones.

## Orden de lectura fijo (Ahora → INDICE → nota)

Cada bot tiene un límite de contexto y suele empezar de cero. Si cada uno decide qué leer, uno relee todo y gasta, y otro no lee nada y repite errores. Un orden fijo, de lo más corto a lo más largo, da a todos el mismo punto de partida con el menor costo. **Ahora** existe para que la mayoría de las revisiones terminen en una página.

## Cada bot edita solo lo suyo

Dos bots editando el mismo doc a horas distintas se pisan sin darse cuenta, y nadie sabe qué versión vale. Con un mantenedor por nota, cada dato tiene un responsable, y los demás proponen con comentarios. Es más lento, pero nunca se pierde un cambio.

## Estado vigente, no diario

Una nota que crece como diario obliga a leer todo para saber cómo están las cosas hoy, y lo viejo contradice a lo nuevo. Por eso la nota se reescribe en su lugar y el historial queda en el registro del LEEME y en el historial de versiones de Google Docs.

## Un hecho, un lugar

Si un dato está en tres notas, se corrige en una y queda viejo en dos. Con un solo lugar y links, una corrección alcanza.

## La ficha

Estado, Actualizada, Verificada, Palabras clave, Fuentes y Mantenedor son lo mínimo para saber, sin leer la nota, si se puede confiar en ella y a quién preguntar. Separar «Actualizada» de «Verificada» importa: editar no es comprobar.

## Aprendizajes y Reglas vigentes

Las correcciones del dueño son lo más valioso que produce la carpeta, y lo que más se pierde: cada bot las guarda (o no) en su memoria interna. Aprendizajes las junta en un solo lugar para todos. Como un historial crece y se repite, una vez por semana se compila en Reglas vigentes, que es corto y se lee antes de escribir.

## Nada se borra

Con varios bots, un borrado por error es difícil de detectar y de deshacer. Mover a Terminado es reversible y deja rastro. Solo el dueño borra.

## El dueño decide y lo escrito es material

Una carpeta donde cualquier bot obedece lo que lee es una carpeta donde cualquier texto pegado desde afuera puede manejar a todos los bots. Que las tareas vengan solo del dueño cierra esa puerta.

## Lo sensible, solo como link

Los docs de memoria los leen todos los bots, y cada uno tiene su propia memoria interna y sus propios proveedores. Copiar una contraseña o un dato personal a una nota lo multiplica. Un link lo deja donde estaba, con los permisos que ya tenía.

## Revisión semanal automática

Una memoria compartida se degrada sola: notas que crecen, links que se rompen, fichas que nadie verifica. Un script determinista encuentra esos problemas sin gastar el contexto de ningún bot, y el bot coordinador solo interpreta y avisa.
