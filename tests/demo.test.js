'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { DEMO_NOTES, DEMO_QUESTIONS, DEMO_TODAY, notesToReview } = require('../docs/demo/notes.js');
const { WikiGraph, buildEdges, findGroups, STYLES } = require('../scripts/graph/graph.js');
const { demoData, HEAD } = require('../scripts/build-demo.js');
const { buildPage } = require('../scripts/graph/draw.js');
const { fakeContext, openPage } = require('./support/page.js');

const ROOT = path.resolve(__dirname, '..');
const view = (w, h) => ({ w, h, top: 0, bottom: 0, left: 0, right: 0 });
const NOTES = demoData().notes;
const graph = (w, h, still, style) => new WikiGraph(NOTES, { title: x => x.title.en, view: view(w, h), still, style });

test('the demo notes are complete in both languages and their links exist', () => {
  assert.ok(DEMO_NOTES.length >= 40);
  assert.strictEqual(new Set(DEMO_NOTES.map(x => x.id)).size, DEMO_NOTES.length);
  DEMO_NOTES.forEach(x => {
    ['en', 'es'].forEach(l => assert.ok(x.title[l] && x.line[l], x.id));
    Object.values(STYLES).forEach(st => assert.ok(st.palette[x.type], x.id + ' has an unknown type'));
    if (x.reviewBy) assert.match(x.reviewBy, /^\d{4}-\d{2}-\d{2}$/);
  });
  const edges = buildEdges(NOTES);
  DEMO_NOTES.forEach((x, i) => assert.ok(edges.some(e => !e.faint && (e.a === i || e.b === i)), x.id + ' is loose'));
  assert.throws(() => buildEdges([{ id: 'index', links: ['nothing'] }]), /does not exist/);
});

test('the notes marked as example are the ones in examples/', () => {
  ['en', 'es'].forEach(l => {
    const files = [];
    const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => (e.isDirectory() ? walk(path.join(d, e.name)) : files.push(e.name.replace(/\.md$/, ''))));
    walk(path.join(ROOT, 'examples', l, 'garden-wiki', '3 - Wiki'));
    // The summary's file has its date and a longer name.
    DEMO_NOTES.filter(x => x.example && x.type !== 'summary').forEach(x => assert.ok(files.includes(x.title[l]), x.title[l]));
  });
});

test('every question leads somewhere, reading Now and the INDEX first', () => {
  const ids = DEMO_NOTES.map(x => x.id);
  DEMO_QUESTIONS.forEach(q => {
    ['en', 'es'].forEach(l => assert.ok(q.ask[l] && q.answer[l]));
    if (q.review) return;
    assert.deepStrictEqual(q.path.slice(0, 2), ['now', 'index']);
    q.path.forEach(id => assert.ok(ids.includes(id), id));
  });
  assert.deepStrictEqual(notesToReview(DEMO_NOTES, DEMO_TODAY).sort(), ['nursery', 'prices']);
});

test('the graph always looks the same and fits the screen, on a phone and on a computer', () => {
  assert.deepStrictEqual(graph(390, 844).pos, graph(390, 844).pos);
  [[390, 844], [844, 390], [1280, 800]].forEach(([w, h]) => Object.keys(STYLES).forEach(style => {
    const g = graph(w, h, false, style);
    const f = g.frame();
    const inside = g.pos.map(p => g.project(p, f)).filter(q => q.x > 0 && q.x < w && q.y > 0 && q.y < h).length;
    assert.ok(inside >= g.pos.length - 4, style + ' ' + w + 'x' + h + ': ' + inside + ' inside');
  }));
});

test('it draws while turning, opening a note, walking a path and marking notes', () => {
  [[390, 844], [1280, 800]].forEach(([w, h]) => Object.keys(STYLES).forEach(style => {
    const g = graph(w, h, false, style);
    const run = secs => { let t; for (let i = 0; i < secs * 20; i++) { t = fakeContext(); g.tick(0.05); g.draw(t.ctx); } return t.texts; };
    assert.ok(run(1).length > 5);
    g.select('frost');
    assert.ok(run(2).includes('Frost'));
    g.walk(['now', 'index', 'watering', 'garden']);
    const shown = run(6);
    ['Now', 'INDEX', 'Watering', 'Back garden'].forEach(t => assert.ok(shown.includes(t), t + ' has no name on a ' + w + ' px screen'));
    assert.ok(!g.walking);
    g.mark(notesToReview(DEMO_NOTES, DEMO_TODAY));
    assert.deepStrictEqual(run(3).sort(), ['Los Aromos Nursery', 'Nursery price list']);
    g.clear();
    assert.ok(run(3).length > 5);
  }));
});

test('changing the style keeps the camera and what is lit', () => {
  const g = graph(390, 844);
  g.walk(['now', 'index', 'frost']);
  for (let i = 0; i < 80; i++) g.tick(0.05);
  const { yaw, zoom } = g.cam;
  g.setStyle('galaxy');
  assert.strictEqual(g.styleName, 'galaxy');
  assert.deepStrictEqual([g.cam.yaw, g.cam.zoom, g.on.size, g.walking], [yaw, zoom, 1, false]);
  g.tick(0.05);
  assert.strictEqual(g.on.size, 3);
  g.setStyle('nothing like this');
  assert.strictEqual(g.styleName, 'garden');
});

test('the galaxy groups the notes that link among themselves', () => {
  const groups = findGroups(NOTES, buildEdges(NOTES)).map(g => g.map(i => NOTES[i].id));
  assert.ok(groups.length >= 4 && groups.length <= 9);
  const all = groups.flat();
  assert.strictEqual(new Set(all).size, all.length);
  assert.ok(!all.includes('index') && !all.includes('now'));
  assert.ok(groups.find(g => g.includes('compost')).includes('howmuch'));
});

test('with reduced motion the path appears at once and the camera does not turn', () => {
  const g = graph(390, 844, true);
  const yaw = g.cam.yaw;
  g.tick(0.05);
  assert.strictEqual(g.cam.yaw, yaw);
  g.walk(['now', 'index', 'frost']);
  g.tick(0.05);
  assert.strictEqual(g.on.size, 3);
});

test('a tap on a note finds it, and a tap on the sky finds nothing', () => {
  const g = graph(390, 844);
  const f = g.frame();
  const front = g.pos.map((p, i) => ({ i, q: g.project(p, f) })).sort((a, b) => a.q.depth - b.q.depth)[0];
  assert.strictEqual(g.hit(front.q.x, front.q.y), DEMO_NOTES[front.i].id);
  assert.strictEqual(g.hit(5, 5), null);
});

const PAGE = fs.readFileSync(path.join(ROOT, 'docs/demo/index.html'), 'utf8');

test('the page is up to date and loads nothing from other sites', () => {
  assert.strictEqual(PAGE, buildPage(demoData(), HEAD), 'run `make demo`');
  assert.ok(!/<(?:script|img|iframe)[^>]+src=|<link|@import|url\(|fetch\(|XMLHttpRequest/.test(PAGE));
});

test('the page works in both languages and in every style', () => {
  [['#es', 'es', 'garden'], ['#en-galaxy', 'en', 'galaxy'], ['#plain', 'en', 'plain'], ['', 'en', 'garden']].forEach(([hash, lang, style]) => {
    const page = openPage(PAGE, { hash });
    assert.deepStrictEqual([page.root.lang, page.root.dataset.style], [lang, style], hash);
    page.texts.forEach(el => assert.ok(el.textContent, el.dataset.t + ' is empty'));
    assert.ok(page.run(1).length > 5);
    assert.strictEqual(page.card().hidden, true);
  });
  const page = openPage(PAGE, { hash: '#es' });
  page.press('styles', 'Galaxia');
  assert.strictEqual(page.root.dataset.style, 'galaxy');
  assert.strictEqual(page.stored['wiki-graph-style'], 'galaxy');
  assert.match(page.texts.find(el => el.dataset.t === 'intro').textContent, /estrella/);
  page.press('ask', '¿Qué días riego?');
  assert.ok(page.run(6).includes('Riego'));
  assert.match(page.card().meta, /Ahora → INDICE → Riego/);
  page.press('styles', 'Sobrio');
  assert.ok(page.run(1).includes('Riego'), 'the path is still lit');
  page.press('ask', '¿Qué hay que revisar?');
  assert.deepStrictEqual([...page.run(3)].sort(), ['Lista de precios del vivero', 'Vivero Los Aromos']);
  page.byId.language.onclick();
  assert.strictEqual(page.card().title, 'What needs a check?');
  page.press('notes', 'Nursery price list');
  assert.deepStrictEqual([page.card().title, page.card().due, page.byId['open-note'].hidden], ['Nursery price list', true, true]);
  page.byId.find.value = 'compost';
  page.byId.find.oninput();
  const shown = page.byId.notes.querySelectorAll('li').filter(li => !li.hidden).length;
  assert.ok(shown >= 4 && shown < 15, shown + ' shown');
});
