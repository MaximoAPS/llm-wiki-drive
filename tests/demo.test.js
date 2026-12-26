'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { DEMO_NOTES, DEMO_QUESTIONS, DEMO_TODAY, notesToReview } = require('../docs/demo/notes.js');
const { GardenGraph, buildEdges, PALETTE } = require('../docs/demo/graph.js');

const ROOT = path.resolve(__dirname, '..');
const view = (w, h) => ({ w, h, top: 0, bottom: 0, left: 0, right: 0 });
const graph = (w, h, still) => new GardenGraph(DEMO_NOTES, { title: x => x.title.en, view: view(w, h), still });

/** A canvas that accepts every call and remembers the texts it was asked to write. */
function fakeContext() {
  const texts = [];
  const ctx = new Proxy({}, {
    get: (o, k) => {
      if (k === 'measureText') return s => ({ width: s.length * 7 });
      if (k === 'fillText') return (s, x, y) => { assert.ok(Number.isFinite(x) && Number.isFinite(y)); texts.push(s); };
      if (/Gradient$/.test(String(k))) return (...n) => { n.forEach(v => assert.ok(Number.isFinite(v), k)); return { addColorStop() {} }; };
      if (k === 'arc' || k === 'ellipse') return (...n) => assert.ok(n[2] >= 0 && n.every(Number.isFinite), k + ' ' + n);
      return k in o ? o[k] : () => {};
    },
    set: (o, k, v) => { assert.ok(!/NaN|undefined/.test(String(v)), String(k) + ' = ' + v); o[k] = v; return true; },
  });
  return { ctx, texts };
}

test('the demo notes are complete in both languages and their links exist', () => {
  assert.ok(DEMO_NOTES.length >= 40);
  assert.strictEqual(new Set(DEMO_NOTES.map(x => x.id)).size, DEMO_NOTES.length);
  DEMO_NOTES.forEach(x => {
    ['en', 'es'].forEach(l => assert.ok(x.title[l] && x.line[l], x.id));
    assert.ok(PALETTE[x.type], x.id + ' has an unknown type');
    if (x.reviewBy) assert.match(x.reviewBy, /^\d{4}-\d{2}-\d{2}$/);
  });
  const edges = buildEdges(DEMO_NOTES);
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
  [[390, 844], [844, 390], [1280, 800]].forEach(([w, h]) => {
    const g = graph(w, h);
    const f = g.frame();
    const inside = g.pos.map(p => g.project(p, f)).filter(q => q.x > 0 && q.x < w && q.y > 0 && q.y < h).length;
    assert.ok(inside >= g.pos.length - 3, w + 'x' + h + ': ' + inside + ' inside');
  });
});

test('it draws while turning, opening a note, walking a path and marking notes', () => {
  [[390, 844], [1280, 800]].forEach(([w, h]) => {
    const g = graph(w, h);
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
  });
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

test('the page loads nothing from other sites', () => {
  const html = fs.readFileSync(path.join(ROOT, 'docs/demo/index.html'), 'utf8');
  const loads = [...html.matchAll(/<(?:script|link|img)[^>]*(?:src|href)="([^"]+)"/g)].map(m => m[1]);
  assert.deepStrictEqual(loads, ['notes.js', 'graph.js']);
  assert.ok(!/@import|url\(|fetch\(/.test(html));
  assert.ok(html.includes('of ' + DEMO_NOTES.length + ' notes') && html.includes('de ' + DEMO_NOTES.length + ' notas'));
  new Function(html.match(/<script>\n([\s\S]*?)<\/script>/)[1]);
});
