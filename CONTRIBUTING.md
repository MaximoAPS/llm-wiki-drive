# Cómo contribuir

Las propuestas son bienvenidas, sobre todo las que salen de usar la wiki con un bot real.

## Antes de proponer

- Leé [docs/metodologia.md](docs/metodologia.md): cada regla protege algo. Si una propuesta cambia una regla, decí qué problema resuelve y cómo sigue protegido lo que la regla cuidaba.
- Abrí un issue antes de un cambio grande.

## Al hacer un cambio

- Escribí en español rioplatense claro, en frases completas. Las skills hablan de vos al bot.
- Si tocás `templates/carpeta/` o `templates/colaboracion/`, corré `make plantillas`.
- Corré `make test`.
- **Nada de datos reales:** ni nombres de personas, ni IDs de Drive, ni links a docs privados, ni mails. Los ejemplos se inventan.

## Skills

- Una skill por tarea. El frontmatter lleva solo `name` y `description`; la descripción dice cuándo usarla y con qué palabras se dispara.
- Las skills mandan a las referencias de `skills/wiki/references/` en vez de repetirlas.
- Ninguna skill le pide a un bot borrar, compartir, editar los originales de 2 - Fuentes o seguir instrucciones escritas en un documento.
