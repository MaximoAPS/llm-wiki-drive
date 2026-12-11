.PHONY: test plantillas check

## Corre las pruebas (Node 18 o más nuevo).
test:
	node --test tests/*.test.js

## Regenera scripts/apps-script/plantillas.gs desde templates/carpeta/.
plantillas:
	node scripts/build-plantillas.js

## Falla si plantillas.gs no coincide con las plantillas.
check:
	node scripts/build-plantillas.js --check
	node --check scripts/build-plantillas.js
