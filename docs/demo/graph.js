'use strict';
/**
 * llm-wiki-drive — a small 3D graph drawn on a canvas, without libraries
 *
 * Places the notes in space (notes that link to each other end up close),
 * projects them with perspective and paints them from back to front: vines for
 * the links, vegetables for the notes, the garden beds underneath. It knows
 * nothing about the page: index.html calls it, and so do the tests.
 */

const PALETTE = {
  skyTop: [226, 238, 226], fog: [196, 218, 198], lawn: [140, 184, 128], soil: [134, 92, 62], soilDark: [104, 68, 46],
  vine: [70, 122, 78], vineOn: [24, 84, 48], drop: [28, 118, 190], ink: [22, 48, 32], warn: [196, 42, 28], leaf: [66, 134, 62],
  base: [246, 240, 226], topic: [222, 62, 44], entity: [240, 138, 36], summary: [240, 200, 48], question: [112, 62, 142],
};
const FOV = 1.15;

const rgb = c => 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')';
const rgba = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')';
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/** Numbers from 0 to 1, always the same sequence, so the graph always looks the same. */
function seeded(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The links between notes, once each, plus one faint link from the INDEX to every note. */
function buildEdges(notes) {
  const at = {};
  notes.forEach((x, i) => { at[x.id] = i; });
  const seen = {};
  const edges = [];
  const add = (a, b, faint) => {
    const key = Math.min(a, b) + '-' + Math.max(a, b);
    if (a === b || seen[key]) return;
    seen[key] = true;
    edges.push({ a, b, faint });
  };
  notes.forEach((x, i) => x.links.forEach(id => {
    if (at[id] === undefined) throw new Error(x.id + ' links to ' + id + ', which does not exist');
    add(i, at[id], false);
  }));
  notes.forEach((x, i) => { if (x.id !== 'index') add(at.index, i, true); });
  return edges;
}

/** Positions by simulated forces: every note pushes the others, links pull. */
function layout(notes, edges, shape) {
  const rand = seeded(7);
  const p = notes.map(() => [rand() - 0.5, rand() - 0.5, rand() - 0.5].map(x => x * 260));
  const v = notes.map(() => [0, 0, 0]);
  const steps = 420;
  for (let s = 0; s < steps; s++) {
    const heat = 1 - s / steps;
    for (let i = 0; i < p.length; i++) {
      for (let j = i + 1; j < p.length; j++) {
        const d = [0, 1, 2].map(k => p[i][k] - p[j][k]);
        const r2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] + 60;
        const f = 5200 / (r2 * Math.sqrt(r2)) * (1 + 900 / r2);
        for (let k = 0; k < 3; k++) { v[i][k] += d[k] * f; v[j][k] -= d[k] * f; }
      }
    }
    edges.forEach(e => {
      if (e.faint) return;
      const d = [0, 1, 2].map(k => p[e.b][k] - p[e.a][k]);
      const r = Math.hypot(d[0], d[1], d[2]) || 1;
      const f = 0.018 * (r - 44) / r;
      for (let k = 0; k < 3; k++) { v[e.a][k] += d[k] * f; v[e.b][k] -= d[k] * f; }
    });
    p.forEach((q, i) => {
      for (let k = 0; k < 3; k++) {
        v[i][k] = (v[i][k] - q[k] * 0.006) * 0.82;
        q[k] += clamp(v[i][k], -9, 9) * (0.25 + 0.75 * heat);
      }
    });
  }
  // Centered, and scaled so that most of it fits in a sphere of radius 100.
  for (let k = 0; k < 3; k++) {
    const mean = p.reduce((a, q) => a + q[k], 0) / p.length;
    p.forEach(q => { q[k] -= mean; });
  }
  const far = p.map(q => Math.hypot(q[0], q[1], q[2])).sort((a, b) => a - b)[Math.floor(p.length * 0.92)];
  return p.map(q => {
    const r = Math.hypot(q[0], q[1], q[2]) / far;
    const k = 100 / far * (r > 1 ? (1 + (r - 1) * 0.3) / r : 1);
    return [q[0] * k * shape[0], q[1] * k * shape[1], q[2] * k * shape[0]];
  });
}

class GardenGraph {
  /** opts: { title(note), still, view }; still turns the movement off. */
  constructor(notes, opts) {
    this.notes = notes;
    this.title = opts.title;
    this.still = !!opts.still;
    this.edges = buildEdges(notes);
    this.degree = notes.map((_, i) => this.edges.filter(e => !e.faint && (e.a === i || e.b === i)).length);
    this.radius = this.degree.map((d, i) => 3.3 + Math.sqrt(d) * 1.45 + (notes[i].id === 'index' ? 2 : 0));
    this.index = {};
    notes.forEach((x, i) => { this.index[x.id] = i; });
    this.view = Object.assign({ w: 800, h: 600, top: 0, bottom: 0, left: 0, right: 0 }, opts.view);
    this.pad = Object.assign({}, this.view);
    this.cam = { yaw: 0.5, pitch: 0.2, zoom: 1, x: 0, y: 0, z: 0 };
    this.goal = null;
    this.spin = 1;
    this.on = null;
    this.path = null;
    this.selected = null;
    this.dim = 0;
    this.time = 0;
    this.marked = false;
    this.resize({});
  }

  /** The cloud is taller on a phone held upright and wider on a computer. */
  shape(kind) {
    if (this.kind === kind) return;
    this.kind = kind;
    this.extent = kind === 'portrait' ? [0.86, 1.3] : [1.3, 0.74];
    this.pos = layout(this.notes, this.edges, this.extent);
    this.ground = Math.min(...this.pos.map((p, i) => p[1] - this.radius[i])) - 16;
    this.curves = this.edges.map((e, i) => this.curve(e, i));
  }

  /** Links bend a little, like stems. */
  curve(e, i) {
    const a = this.pos[e.a];
    const b = this.pos[e.b];
    const len = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const mid = [0, 1, 2].map(k => (a[k] + b[k]) / 2);
    const out = Math.hypot(...mid) || 1;
    const bend = e.faint ? 0.04 : 0.16;
    const c = mid.map((m, k) => m + (m / out) * len * bend + (k === 1 ? -len * bend * 0.7 : Math.sin(i * 2.4 + k) * len * 0.06));
    const pts = [];
    const steps = e.faint ? 6 : 12;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const u = 1 - t;
      pts.push([0, 1, 2].map(k => u * u * a[k] + 2 * u * t * c[k] + t * t * b[k]));
    }
    return pts;
  }

  resize(view) {
    this.view = Object.assign({}, this.view, view);
    // The space left for the page's texts changes smoothly, except before the first frame.
    if (!this.time) this.pad = Object.assign({}, this.view);
    this.shape(this.view.h > this.view.w * 1.1 ? 'portrait' : 'landscape');
  }

  /** The camera's numbers for this frame. */
  frame() {
    const { w, h } = this.view;
    const { top, bottom, left, right } = this.pad;
    const c = this.cam;
    const fw = Math.max(120, w - left - right);
    const fh = Math.max(120, h - top - bottom);
    const half = Math.tan(FOV / 2);
    const focal = Math.min(fw / (2 * half * this.extent[0]), fh / (2 * half * this.extent[1] * 1.02));
    return {
      cx: left + fw / 2, cy: top + fh / 2, focal, dist: 205 / c.zoom,
      sy: Math.sin(c.yaw), cyw: Math.cos(c.yaw), sp: Math.sin(c.pitch), cp: Math.cos(c.pitch),
    };
  }

  project(p, f) {
    const x = p[0] - this.cam.x;
    const y = p[1] - this.cam.y;
    const z = p[2] - this.cam.z;
    const x1 = x * f.cyw - z * f.sy;
    const z1 = x * f.sy + z * f.cyw;
    const y1 = y * f.cp - z1 * f.sp;
    const z2 = y * f.sp + z1 * f.cp;
    const depth = f.dist - z2;
    const k = f.focal / Math.max(depth, 12) * 1.44;
    return { x: f.cx + x1 * k, y: f.cy - y1 * k, k, depth };
  }

  fogOf(depth, f) {
    return clamp((depth - f.dist + 50) / 260, 0, 0.72);
  }

  // ─── What is lit ──────────────────────────────────────────────────────────

  /** Lights up a note and the ones it is linked to. */
  select(id) {
    const i = this.index[id];
    this.path = null;
    this.marked = false;
    this.selected = i;
    this.on = new Set([i]);
    this.edges.forEach(e => {
      if (e.faint && this.notes[i].id !== 'index') return;
      if (e.a === i) this.on.add(e.b);
      if (e.b === i) this.on.add(e.a);
    });
    // The INDEX reaches every note, so the camera shows the whole garden.
    if (this.wholeGarden()) this.goal = { x: 0, y: 0, z: 0, zoom: 1 };
    else this.lookAt([i], 1.55);
  }

  wholeGarden() {
    return this.selected !== null && this.notes[this.selected].id === 'index';
  }

  /** Walks a reading path, one note at a time. */
  walk(ids) {
    this.selected = null;
    this.marked = false;
    this.path = { nodes: ids.map(id => this.index[id]), start: this.time, legs: [] };
    for (let i = 1; i < ids.length; i++) {
      const a = this.path.nodes[i - 1];
      const b = this.path.nodes[i];
      this.path.legs.push(this.curve({ a, b, faint: false }, i));
    }
    this.on = new Set([this.path.nodes[0]]);
    this.lookAt(this.path.nodes, 1.18);
  }

  /** Lights up a set of notes. */
  mark(ids) {
    this.path = null;
    this.selected = null;
    this.on = new Set(ids.map(id => this.index[id]));
    this.marked = true;
    this.lookAt([...this.on], 1.1);
  }

  clear() {
    this.on = null;
    this.path = null;
    this.marked = false;
    this.selected = null;
    this.goal = { x: 0, y: 0, z: 0, zoom: 1 };
  }

  lookAt(nodes, zoom) {
    const c = [0, 1, 2].map(k => nodes.reduce((a, i) => a + this.pos[i][k], 0) / nodes.length);
    this.goal = { x: c[0], y: c[1], z: c[2], zoom };
    if (nodes.length > 1) this.goal.yaw = this.bestYaw(nodes);
  }

  /** The turn from which the lit notes cover each other the least, not far from where the camera is. */
  bestYaw(nodes) {
    const f = this.frame();
    let best = { yaw: this.cam.yaw, score: -Infinity };
    for (let s = -8; s <= 8; s++) {
      const yaw = this.cam.yaw + s * 0.17;
      const g = Object.assign({}, f, { sy: Math.sin(yaw), cyw: Math.cos(yaw) });
      const q = nodes.map(i => this.project(this.pos[i], g));
      let near = Infinity;
      for (let i = 0; i < q.length; i++) {
        for (let j = i + 1; j < q.length; j++) {
          const room = (this.radius[nodes[i]] + this.radius[nodes[j]]) * (q[i].k + q[j].k) / 2;
          near = Math.min(near, Math.hypot(q[i].x - q[j].x, q[i].y - q[j].y) / room);
        }
      }
      const score = Math.min(near, 2.2) - Math.abs(s) * 0.03;
      if (score > best.score) best = { yaw, score };
    }
    return best.yaw;
  }

  /** How many notes of the path the bot has read by now. */
  pathProgress() {
    if (!this.path) return 0;
    if (this.still) return this.path.legs.length;
    return clamp((this.time - this.path.start - 0.35) / 0.95, 0, this.path.legs.length);
  }

  get walking() {
    return !!this.path && this.pathProgress() < this.path.legs.length;
  }

  tick(dt) {
    this.time += dt;
    const c = this.cam;
    if (!this.still && !(this.goal && this.goal.yaw !== undefined)) c.yaw += dt * 0.11 * this.spin;
    if (this.goal) {
      const k = this.still ? 1 : 1 - Math.exp(-dt * 3.2);
      ['x', 'y', 'z', 'zoom'].forEach(n => { c[n] += (this.goal[n] - c[n]) * k; });
      if (this.goal.yaw !== undefined) {
        c.yaw += (this.goal.yaw - c.yaw) * k;
        if (Math.abs(this.goal.yaw - c.yaw) < 0.03) delete this.goal.yaw;
      }
    }
    const k = this.still ? 1 : 1 - Math.exp(-dt * 5);
    ['top', 'bottom', 'left', 'right'].forEach(n => { this.pad[n] += (this.view[n] - this.pad[n]) * k; });
    this.dim += ((this.on ? 1 : 0) - this.dim) * (this.still ? 1 : 1 - Math.exp(-dt * 6));
    if (this.path) {
      const done = this.pathProgress();
      this.path.nodes.forEach((n, i) => { if (i <= done + 0.02) this.on.add(n); });
    }
  }

  /** The note under a point of the canvas, or null. Small ones get a wider margin for fingers. */
  hit(x, y) {
    const f = this.frame();
    let best = null;
    this.pos.forEach((p, i) => {
      const q = this.project(p, f);
      if (q.depth < 15) return;
      const r = Math.max(this.radius[i] * q.k, 16);
      const d = Math.hypot(q.x - x, q.y - y);
      if (d < r && (!best || q.depth - (r - d) < best.score)) best = { i, score: q.depth - (r - d) };
    });
    return best ? this.notes[best.i].id : null;
  }

  // ─── Drawing ──────────────────────────────────────────────────────────────

  draw(ctx) {
    const f = this.frame();
    this.drawGround(ctx, f);
    const items = [];
    const done = this.pathProgress();
    this.edges.forEach((e, i) => {
      const lit = this.selected !== null && (e.a === this.selected || e.b === this.selected) &&
        (!e.faint || this.wholeGarden());
      if (e.faint && !lit) return;
      this.pushCurve(items, this.curves[i], f, lit, 1);
    });
    if (this.path) this.path.legs.forEach((leg, i) => this.pushCurve(items, leg, f, true, clamp(done - i, 0, 1)));
    this.pos.forEach((p, i) => {
      const q = this.project(p, f);
      if (q.depth > 14) items.push({ depth: q.depth - this.radius[i] * 0.3, node: i, q });
    });
    items.sort((a, b) => b.depth - a.depth);
    items.forEach(it => (it.node === undefined ? this.drawStem(ctx, it, f) : this.drawNote(ctx, it.node, it.q, f)));
    this.drawLabels(ctx, items.filter(it => it.node !== undefined), f);
  }

  pushCurve(items, pts, f, lit, upTo) {
    const n = (pts.length - 1) * upTo;
    if (n <= 0) return;
    let prev = this.project(pts[0], f);
    for (let s = 1; s <= Math.ceil(n); s++) {
      let p = pts[s];
      if (s > n) p = [0, 1, 2].map(k => pts[s - 1][k] + (pts[s][k] - pts[s - 1][k]) * (n - s + 1));
      const q = this.project(p, f);
      if (prev.depth > 14 && q.depth > 14) items.push({ depth: (prev.depth + q.depth) / 2, a: prev, b: q, lit });
      prev = q;
    }
    if (lit && !this.still) {
      // Water runs along the lit stems, from the first note to the second.
      for (let d = 0; d < 2; d++) {
        const t = (this.time * 0.55 + d / 2) % 1;
        if (t > upTo) continue;
        const at = t * (pts.length - 1);
        const s = Math.min(Math.floor(at), pts.length - 2);
        const q = this.project([0, 1, 2].map(k => pts[s][k] + (pts[s + 1][k] - pts[s][k]) * (at - s)), f);
        if (q.depth > 14) items.push({ depth: q.depth - 3, drop: q });
      }
    }
  }

  drawStem(ctx, it, f) {
    if (it.drop) {
      const r = clamp(1.7 * it.drop.k, 2, 8);
      ctx.fillStyle = rgb(PALETTE.drop);
      ctx.beginPath();
      ctx.arc(it.drop.x, it.drop.y, r, 0, 7);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.beginPath();
      ctx.arc(it.drop.x - r * 0.3, it.drop.y - r * 0.35, r * 0.3, 0, 7);
      ctx.fill();
      return;
    }
    const fog = it.lit ? this.fogOf(it.depth, f) * 0.35 : clamp(this.fogOf(it.depth, f) + this.dim * 0.5, 0, 0.86);
    ctx.strokeStyle = rgb(mix(it.lit ? PALETTE.vineOn : PALETTE.vine, PALETTE.fog, fog));
    ctx.lineWidth = Math.max(it.lit ? 2 : 0.8, (it.lit ? 1.15 : 0.62) * (it.a.k + it.b.k) / 2);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(it.a.x, it.a.y);
    ctx.lineTo(it.b.x, it.b.y);
    ctx.stroke();
  }

  drawGround(ctx, f) {
    const { w, h } = this.view;
    const horizon = clamp(f.cy - Math.tan(this.cam.pitch) * f.focal * 1.44, -h, h * 2);
    let g = ctx.createLinearGradient(0, Math.min(0, horizon - h * 0.5), 0, Math.max(1, horizon));
    g.addColorStop(0, rgb(PALETTE.skyTop));
    g.addColorStop(1, rgb(PALETTE.fog));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    if (horizon < h) {
      g = ctx.createLinearGradient(0, horizon, 0, horizon + h * 0.75);
      g.addColorStop(0, rgb(PALETTE.fog));
      g.addColorStop(1, rgb(PALETTE.lawn));
      ctx.fillStyle = g;
      ctx.fillRect(0, Math.max(0, horizon), w, h - Math.max(0, horizon));
    }
    // Ana's six beds, two by three.
    const y = this.ground;
    const quads = [];
    for (let i = 0; i < 6; i++) {
      const x0 = -118 + (i % 3) * 82;
      const z0 = i < 3 ? -78 : 12;
      quads.push([[x0, z0], [x0 + 70, z0], [x0 + 70, z0 + 66], [x0, z0 + 66]]);
    }
    const face = (points, color, fog) => {
      const q = points.map(p => this.project(p, f));
      if (q.some(a => a.depth < 14)) return;
      ctx.fillStyle = rgb(mix(color, PALETTE.lawn, fog));
      ctx.beginPath();
      q.forEach((a, i) => (i ? ctx.lineTo(a.x, a.y) : ctx.moveTo(a.x, a.y)));
      ctx.closePath();
      ctx.fill();
    };
    quads
      .map(c => ({ c, d: this.project([(c[0][0] + c[2][0]) / 2, y, (c[0][1] + c[2][1]) / 2], f).depth }))
      .sort((a, b) => b.d - a.d)
      .forEach(({ c, d }) => {
        const fog = clamp(0.1 + this.fogOf(d, f) * 1.1, 0, 0.8);
        c.forEach((a, i) => {
          const b = c[(i + 1) % 4];
          face([[a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + 6, b[1]], [a[0], y + 6, a[1]]], PALETTE.soilDark, fog);
        });
        face(c.map(a => [a[0], y + 6, a[1]]), PALETTE.soil, fog);
        for (let r = 1; r < 5; r++) {
          const z = c[0][1] + r * 13.2;
          face([[c[0][0] + 4, y + 6, z - 1.4], [c[1][0] - 4, y + 6, z - 1.4], [c[1][0] - 4, y + 6, z + 1.4], [c[0][0] + 4, y + 6, z + 1.4]], PALETTE.soilDark, fog + 0.05);
        }
      });
    // Each note's shadow.
    this.pos.forEach((p, i) => {
      const q = this.project([p[0], y + 6, p[2]], f);
      if (q.depth < 20) return;
      const height = (p[1] - y) / 200;
      const r = this.radius[i] * q.k * (1 + height);
      ctx.fillStyle = 'rgba(38,40,26,' + clamp(0.2 - height * 0.12, 0.04, 0.2) * (1 - this.dim * 0.4) + ')';
      ctx.beginPath();
      ctx.ellipse(q.x, q.y, r, Math.max(1, r * Math.abs(f.sp) * 1.05), 0, 0, 7);
      ctx.fill();
    });
  }

  drawNote(ctx, i, q, f) {
    const note = this.notes[i];
    const lit = this.on && this.on.has(i);
    const pop = this.path && lit && !this.still ? this.pop(i) : 0;
    const r = this.radius[i] * q.k * (1 + pop * 0.35 + (lit ? 0.08 : 0));
    const fog = lit ? this.fogOf(q.depth, f) * 0.3 : clamp(this.fogOf(q.depth, f) + this.dim * 0.58, 0, 0.88);
    const color = PALETTE[note.type];
    const at = (c, k) => rgb(mix(mix(color, c, k), PALETTE.fog, fog));
    if (lit) {
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath();
      ctx.arc(q.x, q.y, r + Math.max(3, r * 0.2), 0, 7);
      ctx.fill();
    }
    const g = ctx.createRadialGradient(q.x - r * 0.38, q.y - r * 0.45, r * 0.05, q.x, q.y, r * 1.02);
    g.addColorStop(0, at([255, 255, 255], 0.62));
    g.addColorStop(0.22, at([255, 255, 255], 0.2));
    g.addColorStop(0.55, at(color, 0));
    g.addColorStop(1, at([52, 26, 30], note.type === 'base' ? 0.32 : 0.46));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(q.x, q.y, r, 0, 7);
    ctx.fill();
    if (r > 7) this.drawLeaves(ctx, q, r, fog, i);
    if (this.marked && lit) {
      ctx.strokeStyle = rgb(PALETTE.warn);
      ctx.lineWidth = Math.max(2.5, r * 0.14);
      ctx.beginPath();
      ctx.arc(q.x, q.y, r + Math.max(5, r * 0.3), 0, 7);
      ctx.stroke();
    }
  }

  /** The little green star on top, tilted with the camera. */
  drawLeaves(ctx, q, r, fog, i) {
    const tilt = 0.25 + Math.sin(this.cam.pitch) * 0.6;
    const y = q.y - r * Math.cos(this.cam.pitch) * 0.86;
    ctx.fillStyle = rgb(mix(PALETTE.leaf, PALETTE.fog, fog));
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = k * 1.2566 + i + this.cam.yaw;
      const px = q.x + Math.cos(a) * r * 0.52;
      const py = y + Math.sin(a) * r * 0.52 * tilt + r * 0.1;
      ctx.moveTo(q.x + Math.cos(a - 0.75) * r * 0.14, y + Math.sin(a - 0.75) * r * 0.14 * tilt);
      ctx.quadraticCurveTo(q.x + Math.cos(a - 0.35) * r * 0.36, y + Math.sin(a - 0.35) * r * 0.36 * tilt, px, py);
      ctx.quadraticCurveTo(q.x + Math.cos(a + 0.35) * r * 0.36, y + Math.sin(a + 0.35) * r * 0.36 * tilt, q.x + Math.cos(a + 0.75) * r * 0.14, y + Math.sin(a + 0.75) * r * 0.14 * tilt);
      ctx.lineTo(q.x, y);
    }
    ctx.fill();
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = Math.max(1.2, r * 0.13);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(q.x, y);
    ctx.quadraticCurveTo(q.x + r * 0.02, y - r * 0.18, q.x + r * 0.14, y - r * 0.32);
    ctx.stroke();
  }

  /** A short bounce when the walk reaches a note. */
  pop(i) {
    const step = this.path.nodes.indexOf(i);
    if (step < 0) return 0;
    const since = this.time - this.path.start - 0.35 - step * 0.95;
    return since > 0 && since < 0.45 ? Math.sin(since / 0.45 * Math.PI) : 0;
  }

  /** Names, nearest first. One that would cover another is left out. */
  drawLabels(ctx, items, f) {
    const taken = [];
    const small = this.view.w < 560;
    const size = small ? 13 : 14;
    const order = items.slice().sort((a, b) => this.weight(b) - this.weight(a));
    order.forEach(it => {
      const lit = this.on && this.on.has(it.node);
      if (this.on && !lit && this.dim > 0.4) return;
      const fog = this.fogOf(it.q.depth, f);
      if ((!lit || (this.wholeGarden() && it.node !== this.selected)) && fog > (small ? 0.24 : 0.34)) return;
      const text = this.title(this.notes[it.node]);
      const px = lit ? size + 1 : size;
      ctx.font = (lit ? '700 ' : '600 ') + px + 'px ' + GardenGraph.FONT;
      const w = ctx.measureText(text).width;
      const r = this.radius[it.node] * it.q.k;
      const x = clamp(it.q.x, w / 2 + 8, Math.max(w / 2 + 8, this.view.w - w / 2 - 8));
      const free = b => !taken.some(t => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]);
      const boxAt = y => [x - w / 2 - 8, y - px - 3, x + w / 2 + 8, y + 8];
      // Under the note. A lit one that doesn't fit there goes above, or lower down.
      const under = it.q.y + r + px * 0.95 + (lit ? 6 : 1);
      const y = [under].concat(lit ? [it.q.y - r - 14, under + px * 1.5, it.q.y - r - 14 - px * 1.5] : []).find(v => free(boxAt(v)));
      if (y === undefined) return;
      taken.push(boxAt(y));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 4;
      ctx.strokeStyle = rgba(PALETTE.skyTop, 0.9);
      ctx.strokeText(text, x, y);
      ctx.fillStyle = rgb(mix(PALETTE.ink, PALETTE.fog, lit ? 0 : fog * 0.5));
      ctx.fillText(text, x, y);
    });
  }

  weight(it) {
    return (this.on && this.on.has(it.node) ? 1000 : 0) + (it.node === this.selected ? 1000 : 0) - it.q.depth + this.degree[it.node] * 5;
  }
}
GardenGraph.FONT = 'ui-rounded, "SF Pro Rounded", "Nunito", system-ui, "Segoe UI", Roboto, "Liberation Sans", sans-serif';

if (typeof module !== 'undefined') module.exports = { GardenGraph, buildEdges, layout, PALETTE };
