'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const skills = fs.readdirSync(path.join(ROOT, 'skills'));

test('every skill has its frontmatter and is listed for agents and in the README', () => {
  const agents = read('AGENTS.md');
  const readme = read('README.md');
  const entry = read('skills/wiki/SKILL.md');
  skills.forEach(name => {
    const text = read('skills/' + name + '/SKILL.md');
    const front = text.match(/^---\nname: (.+)\ndescription: "(.+)"\n---\n/);
    assert.ok(front, name + ': the frontmatter has only name and description');
    assert.strictEqual(front[1], name);
    assert.ok(front[2].length <= 1024, name + ': the description is too long');
    assert.ok(agents.includes('| `' + name + '` |'), name + ' is not in AGENTS.md');
    assert.ok(readme.includes('`' + name + '`'), name + ' is not in README.md');
    if (name !== 'wiki') assert.ok(entry.includes('`' + name + '`'), name + ' is not in the entry skill');
  });
});

test('local links in skills, docs and the root files lead to a file that exists', () => {
  const files = fs.readdirSync(ROOT).filter(f => f.endsWith('.md'))
    .concat(fs.readdirSync(path.join(ROOT, 'docs')).filter(f => f.endsWith('.md')).map(f => 'docs/' + f))
    .concat(['en', 'es'].flatMap(c => fs.readdirSync(path.join(ROOT, 'examples', c)).filter(f => f.endsWith('.md')).map(f => 'examples/' + c + '/' + f)))
    .concat(skills.map(s => 'skills/' + s + '/SKILL.md'))
    .concat(fs.readdirSync(path.join(ROOT, 'skills/wiki/references')).map(f => 'skills/wiki/references/' + f));
  files.forEach(f => {
    const text = read(f).replace(/```[\s\S]*?```|`[^`\n]*`/g, '');
    for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|mailto:|#)/.test(m[1])) continue;
      const target = path.resolve(ROOT, path.dirname(f), decodeURI(m[1].split('#')[0]));
      assert.ok(fs.existsSync(target), f + ' links to ' + m[1]);
    }
  });
});
