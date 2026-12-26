.PHONY: test templates check

## Run the tests (Node 18 or newer).
test:
	node --test tests/*.test.js

## Regenerate scripts/apps-script/templates.gs from templates/.
templates:
	node scripts/build-templates.js

## Fail if templates.gs does not match the templates, or a script does not parse.
check:
	node scripts/build-templates.js --check
	node --check scripts/build-templates.js
	node --check docs/demo/notes.js
	node --check docs/demo/graph.js
	node --check scripts/local/docx.js
	node --check scripts/local/install.js
	node --check scripts/local/review.js
	node --check scripts/local/test-questions.js
	for f in scripts/apps-script/*.gs; do node -e "new Function(require('fs').readFileSync('$$f','utf8'))" || exit 1; done
