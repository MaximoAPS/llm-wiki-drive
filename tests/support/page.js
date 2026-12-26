'use strict';
/**
 * Runs the graph's page without a browser: just enough of a document for its
 * scripts, and a canvas that accepts every call. It checks that the page works,
 * not how it looks.
 */
const vm = require('vm');
const assert = require('node:assert');

/** A canvas that accepts every call, checks its numbers and remembers the texts it was asked to write. */
function fakeContext() {
  const texts = [];
  const ctx = new Proxy({}, {
    get: (o, k) => {
      if (k === 'measureText') return s => ({ width: s.length * 7 });
      if (k === 'fillText') return (s, x, y) => { assert.ok(Number.isFinite(x) && Number.isFinite(y)); texts.push(s); };
      if (/Gradient$/.test(String(k))) return (...n) => { n.forEach(v => assert.ok(Number.isFinite(v), k)); return { addColorStop: (at, c) => assert.ok(!/NaN|undefined/.test(c), c) }; };
      if (k === 'arc' || k === 'ellipse') return (...n) => assert.ok(n[2] >= 0 && n.every(Number.isFinite), k + ' ' + n);
      return k in o ? o[k] : () => {};
    },
    set: (o, k, v) => { assert.ok(!/NaN|undefined/.test(String(v)), String(k) + ' = ' + v); o[k] = v; return true; },
  });
  return { ctx, texts };
}

class El {
  constructor(tag) {
    Object.assign(this, { tag, children: [], dataset: {}, style: {}, attrs: {}, on: {}, own: '', value: '', hidden: false, classes: new Set() });
    this.classList = { toggle: (c, yes) => (yes ? this.classes.add(c) : this.classes.delete(c)) };
  }
  get textContent() { return this.own + this.children.map(c => (typeof c === 'string' ? c : c.textContent)).join(''); }
  set textContent(v) { this.children = []; this.own = String(v); }
  append(...x) { this.children.push(...x); }
  replaceChildren(...x) { this.children = x; }
  setAttribute(k, v) { this.attrs[k] = v; }
  addEventListener(k, f) { this.on[k] = f; }
  focus() {}
  close() { this.open = false; }
  showModal() { this.open = true; }
  setPointerCapture() {}
  getBoundingClientRect() { return this.box; }
  all() { return this.children.flatMap(c => (typeof c === 'string' ? [] : [c, ...c.all()])); }
  querySelectorAll(tag) { return this.all().filter(c => c.tag === tag); }
  querySelector(tag) { return this.querySelectorAll(tag)[0]; }
}

/** opts: { width, height, hash, context } */
function openPage(html, opts) {
  opts = Object.assign({ width: 390, height: 844, hash: '' }, opts);
  const byId = {};
  for (const m of html.matchAll(/<(\w+)[^>]* id="([\w-]+)"/g)) byId[m[2]] = new El(m[1]);
  byId.card.append(new El('h2'), new El('p'), new El('p'));
  const texts = [...html.matchAll(/<(\w+)([^>]*) data-t="(\w+)"/g)].map(m => {
    const id = (m[2].match(/ id="([\w-]+)"/) || [])[1];
    const el = byId[id] || new El(m[1]);
    el.dataset.t = m[3];
    return el;
  });
  const parts = { header: new El('header'), footer: new El('footer') };
  parts.header.box = { top: 0, bottom: 200 };
  parts.footer.box = { top: opts.height - 170, bottom: opts.height };
  let context = opts.context ? { ctx: opts.context, texts: [] } : fakeContext();
  byId.graph.getContext = () => new Proxy({}, {
    get: (_, k) => context.ctx[k],
    set: (_, k, v) => { context.ctx[k] = v; return true; },
  });
  const find = s => {
    const el = s[0] === '#' ? byId[s.slice(1)] : parts[s];
    assert.ok(el, 'the page has no ' + s);
    return el;
  };
  let now = 0;
  let next = null;
  const stored = {};
  const root = new El('html');
  const document = {
    hidden: false, documentElement: root, createElement: t => new El(t), addEventListener() {}, querySelector: find,
    querySelectorAll: s => (s === '[data-t]' ? texts : s.split(' ').slice(1).reduce((el, tag) => el.querySelectorAll(tag), find(s.split(' ')[0]))),
  };
  const box = vm.createContext({
    document, innerWidth: opts.width, innerHeight: opts.height, devicePixelRatio: 1, location: { hash: opts.hash }, navigator: { language: 'fr' },
    matchMedia: () => ({ matches: false }), performance: { now: () => now }, addEventListener() {},
    localStorage: { getItem: k => (k in stored ? stored[k] : null), setItem: (k, v) => { stored[k] = v; } },
    requestAnimationFrame: f => { next = f; return 1; },
  });
  for (const m of html.matchAll(/<script>\n([\s\S]*?)<\/script>/g)) vm.runInContext(m[1], box);
  return {
    byId, texts, root, document, stored,
    /** Lets seconds go by and returns the texts of the last drawing. */
    run(seconds) {
      for (let i = 0; i < seconds * 20 && next; i++) {
        const f = next;
        next = null;
        now += 50;
        context = opts.context ? { ctx: opts.context, texts: [] } : fakeContext();
        f(now);
      }
      return context.texts;
    },
    card: () => ({ hidden: byId.card.hidden, title: byId.card.children[0].textContent, body: byId.card.children[1].textContent, meta: byId.card.children[2].textContent, due: byId.card.children[2].classes.has('due') }),
    press: (id, text) => {
      const b = byId[id].querySelectorAll('button').find(x => x.textContent.startsWith(text));
      assert.ok(b, 'there is no "' + text + '"');
      b.onclick();
    },
  };
}

module.exports = { fakeContext, openPage };
