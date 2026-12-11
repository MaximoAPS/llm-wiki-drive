# Seguridad

## Qué cuida el diseño

- **Instrucciones escondidas.** Cualquier documento que el bot procesa puede intentar darle órdenes. Las skills dicen que lo escrito es material y que las tareas vienen solo del dueño (ver `skills/wiki/references/contenido-no-confiable.md`).
- **Permisos.** El bot no comparte archivos ni cambia permisos.
- **Borrados.** Nada se borra: lo retirado va a 4 - Archivo, y solo el dueño borra.
- **Datos sensibles.** Solo como link.
- **Scripts.** `lint.gs` y `revisar.js` solo leen y crean su informe. `instalar.js` no pisa archivos que ya existen. `instalar.gs` solo crea, y se detiene si la carpeta ya existe; `sumarColaboracion()` agrega sin pisar lo que ya hay.

## Cómo informar un problema

Si encontrás una forma de que un bot siga instrucciones escritas en un documento, borre algo o comparta datos usando estas skills o scripts, informalo en privado con «Report a vulnerability», en la pestaña **Security** del repo. No abras un issue público con los detalles.
