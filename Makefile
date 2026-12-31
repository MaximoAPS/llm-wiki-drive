.PHONY: test templates demo check

## Run the tests (Node 18 or newer).
test:
	node --test tests/*.test.js

## Regenerate scripts/apps-script/templates.gs from templates/.
templates:
	node scripts/build-templates.js

## Regenerate docs/demo/index.html from its notes and scripts/graph/.
demo:
	node scripts/build-demo.js

## Fail if templates.gs or the demo does not match what it is built from, or a script does not parse.
check:
	node scripts/build-templates.js --check
	node --check scripts/build-templates.js
	node --check docs/demo/notes.js
	node scripts/build-demo.js --check
	node --check scripts/graph/graph.js
	node --check scripts/graph/draw.js
	node --check scripts/local/check-plan.js
	node --check scripts/local/docx.js
	node --check scripts/local/install.js
	node --check scripts/local/review.js
	node --check scripts/local/test-questions.js
	for f in scripts/apps-script/*.gs; do node -e "new Function(require('fs').readFileSync('$$f','utf8'))" || exit 1; done
