# Privacidad

- **Este repo no recolecta datos.** No tiene servidor, telemetría ni cuentas.
- **Tu wiki vive en tu Google Drive.** Los scripts de Apps Script corren con tu cuenta, dentro de Google, y no mandan datos a ningún servidor de este proyecto.
- **`lint.gs`** lee los docs de «3 - Wiki» y sus subcarpetas, y crea un informe en tu Drive. Si `REVISAR_LINKS_EXTERNOS` está activo, visita los links web que encuentra en las notas, para ver si responden. Si `ENVIAR_MAIL` está activo, te manda un mail a vos con el link del informe.
- **Los bots** que conectes leen la wiki con sus propios conectores y bajo las condiciones de cada empresa (Anthropic, OpenAI, Google, xAI u otra). Lo que escribas en la wiki lo puede leer cualquier bot que tenga acceso.
- **Por eso, lo sensible va solo como link.** Las plantillas y las skills piden no copiar contraseñas, cuentas, documentos ni datos de terceros a la wiki.
