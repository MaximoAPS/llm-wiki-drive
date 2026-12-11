# Seguridad

## Qué cuida el diseño

- **Instrucciones escondidas.** Cualquier texto en la carpeta puede intentar darles órdenes a los bots. Las skills dicen que lo escrito es material y que las tareas vienen solo del dueño (ver `skills/wiki/references/contenido-no-confiable.md`).
- **Permisos.** Ningún bot comparte archivos ni cambia permisos.
- **Borrados.** Nada se borra; solo el dueño.
- **Datos sensibles.** Solo como link.
- **Scripts.** `lint.gs` solo lee y crea su informe. `instalar.gs` solo crea, y se detiene si la carpeta ya existe.

## Cómo informar un problema

Si encontrás una forma de que un bot siga instrucciones escritas en la carpeta, borre algo o comparta datos usando estas skills o scripts, informalo en privado con «Report a vulnerability», en la pestaña **Security** del repo. No abras un issue público con los detalles.
