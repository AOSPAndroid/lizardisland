// Collision check: node tools/collision.js [map,map] [--npc-off]      (OPEN=1: with every door and gate open)
// 1. invisible walls: every solid object type placed on a map must have a shape that draws something
//    (benches had none, so all 94 of them were invisible blocks)
// 2. traps: walks every map from its spawns with the game's own movement and collision (Game.move) and lists
//    places you can get into but not back out of, to a spawn or an exit (it found the fire escapes in Midtown)
// Run it after changing maps, props, ramps or collision. All is well when it prints "every solid object type has
// a visible shape" and "no traps".
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..'), html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const ctx2d = new Proxy({}, { get: (t, k) => k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)), width: w, height: h }) : k === 'measureText' ? () => ({ width: 1 }) : /^create(Radial|Linear)Gradient$|^createPattern$/.test(k) ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)) }) : () => {}, set: () => true });
global.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx2d, style: {} }) };
global.window = globalThis; global.devicePixelRatio = 1; global.innerWidth = 812; global.innerHeight = 375;
for (const f of [...html.matchAll(/<script src="(js\/[^"]+)"/g)].map(m => m[1])) {
  if (/main\.js|audio\.js|bots\.js/.test(f)) continue;
  if (f === 'js/render.js') {               // expose the shape tables, which render.js keeps to itself
    const src = fs.readFileSync(path.join(ROOT, f), 'utf8').replace('  const PROP = {', '  const PROP = root.__PROP = {').replace('  const PROP_H = {', '  const PROP_H = root.__PROPH = {');
    (new Function('window', 'globalThis', src))(globalThis, globalThis); continue;
  }
  require(path.join(ROOT, f));
}
const G = globalThis.Game, D = globalThis.DATA, T = globalThis.CONFIG.T;
const only = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2].split(',') : null;
const npcOff = process.argv.includes('--npc-off');

// ------------------------------------------------------------------ 1. solid things you cannot see
{
  const P = globalThis.__PROP, PH = globalThis.__PROPH, used = {}, out = [];
  for (const [id, M] of Object.entries(D.maps)) for (const o of M.objs || []) if (o.k === 'prop' && !o.wall) (used[o.kind] = used[o.kind] || new Set()).add(id);
  for (const [k, maps] of Object.entries(used)) {
    const pr = D.props[k] || { w: 4, h: 4 }; if (pr.solid === false || ['car', 'van', 'copcar', 'guardian'].includes(k)) continue;   // (vehicles have their own drawing)
    const f = P[k]; if (!f) { out.push(k + ': no shape, but solid. On ' + [...maps].slice(0, 5).join(', ')); continue; }
    const rx = pr.w / 2 + 1, ry = (pr.h || 4) / 2 + 1, rz = PH[k] || 6; let hit = 0;
    for (let z = 0; z < rz && !hit; z += 0.5) for (let y = -ry; y <= ry && !hit; y += 0.5) for (let x = -rx; x <= rx && !hit; x += 0.5) { try { if (f(x, y, z, 0)) hit = 1; } catch (e) { hit = 1; } }
    if (!hit) out.push(k + ': its shape draws nothing, but it is solid. On ' + [...maps].slice(0, 5).join(', '));
  }
  console.log(Object.keys(used).length + ' kinds of floor object: ' + (out.length ? 'INVISIBLE WALLS\n' + out.join('\n') : 'every solid object type has a visible shape'));
}

// ------------------------------------------------------------------ 2. places you cannot get out of
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.707, 0.707], [-0.707, 0.707], [0.707, -0.707], [-0.707, -0.707]];
const report = [];
for (const id of Object.keys(D.maps)) {
  if (only && !only.includes(id)) continue;
  const mc = G.compiled(id), sp = Object.keys(mc.spawns);
  if (!sp.length) continue;
  let g;
  try { g = G.newGame(1, { map: id, at: sp[0], st: { items: { bat: true, flashlight: true, crowbar: true }, flags: { day: true } } }); } catch (e) { report.push(id + ': cannot start: ' + e.message); continue; }
  g.foes.length = 0; for (const o of g.objs) if (o.k === 'npc' && npcOff) o.solid = false;
  if (process.env.OPEN) for (const o of g.objs) if (o.k === 'door' || o.k === 'weak') { if (o.k === 'door') o.open = true; else o.live = false; for (const i of o.tiles) if (!G.SOLID[g.grid[i]]) g.block[i] = 0; }
  const E = mc.elev, W = g.w, H = g.h, p = g.p;
  // a state is a tile and a surface on it (0: the ground, 1: the roof, deck or stairs above it)
  const layerOf = (i, el) => (E.any && (E.ramp[i] >= 0 || (E.zhi[i] === E.zhi[i] && Math.abs(el - E.zhi[i]) < Math.abs(el - E.zb[i])))) ? 1 : 0;
  const key = (i, L) => i * 2 + L, anchors = new Map();
  const standAt = (x, y, el) => { p.x = x; p.y = y; p.el = el; p.kvx = p.kvy = 0; G.collide(g, p, true); return Math.hypot(p.x - x, p.y - y) < 0.5 && Math.abs(p.el - el) < 0.6; };
  const anchorFor = (i, L) => {                           // somewhere in this tile you can stand on that surface
    const k = key(i, L); if (anchors.has(k)) return anchors.get(k);
    const tx = i % W, ty = (i - tx) / W; let a = null;
    for (const [ox, oy] of [[0.5, 0.5], [0.25, 0.5], [0.75, 0.5], [0.5, 0.25], [0.5, 0.75], [0.3, 0.3], [0.7, 0.3], [0.3, 0.7], [0.7, 0.7]]) {
      const x = (tx + ox) * T, y = (ty + oy) * T, el = !E.any ? 0 : E.ramp[i] >= 0 ? G.rampZ(E.ramps[E.ramp[i]], x, y) : L ? E.zhi[i] : E.zb[i];
      if (el !== el) break;
      if (standAt(x, y, el)) { a = [x, y, el]; break; }
    }
    anchors.set(k, a); return a;
  };
  const edges = new Map(), rev = new Map(), seen = new Set(), q = [];
  const add = (a, b) => { (edges.get(a) || edges.set(a, []).get(a)).push(b); (rev.get(b) || rev.set(b, []).get(b)).push(a); };
  const startState = (x, y) => { const i = G.tileOf(g, x, y); if (i < 0) return null; const L = layerOf(i, G.zPlace(g, x, y)); return anchorFor(i, L) ? key(i, L) : null; };
  const sources = [];
  for (const s of Object.values(mc.spawns)) { const k = startState((s.x + 0.5) * T, (s.y + 0.5) * T); if (k != null) sources.push(k); }
  const outs = new Set(sources);                          // the ways out: spawns and every exit (doors, ladders, manholes, stairs)
  for (const o of g.objs) if (o.k === 'exit') { const i0 = G.tileOf(g, o.x, o.y); for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const i = i0 + dy * W + dx; if (i >= 0 && i < W * H) { outs.add(key(i, 0)); outs.add(key(i, 1)); } } }
  for (const k of sources) if (!seen.has(k)) { seen.add(k); q.push(k); }
  while (q.length) {
    const k = q.pop(), i = k >> 1, a = anchorFor(i, k & 1); if (!a) continue;
    for (const [dx, dy] of DIRS) {                         // walk off in each direction, at walking pace, until you are in another tile
      p.x = a[0]; p.y = a[1]; p.el = a[2]; p.kvx = p.kvy = 0;
      let j = i; for (let n = 0; n < 34 && j === i; n++) { G.move(g, p, dx * 0.4, dy * 0.4, true); j = G.tileOf(g, p.x, p.y); }
      if (j === i || j < 0) continue;
      const kj = key(j, layerOf(j, p.el)); if (!anchorFor(j, kj & 1)) continue;
      add(k, kj); if (!seen.has(kj)) { seen.add(kj); q.push(kj); }
    }
  }
  const back = new Set(), bq = [];
  for (const k of seen) if (outs.has(k)) { back.add(k); bq.push(k); }
  while (bq.length) { const k = bq.pop(); for (const pk of rev.get(k) || []) if (!back.has(pk)) { back.add(pk); bq.push(pk); } }
  const traps = [...seen].filter(k => !back.has(k)); if (!traps.length) continue;
  const tset = new Set(traps), done = new Set(), groups = [];
  for (const k of traps) {
    if (done.has(k)) continue; const grp = [], st = [k]; done.add(k);
    while (st.length) { const c = st.pop(); grp.push(c); for (const n of (edges.get(c) || []).concat(rev.get(c) || [])) if (tset.has(n) && !done.has(n)) { done.add(n); st.push(n); } }
    groups.push(grp);
  }
  for (const grp of groups.sort((a, b) => b.length - a.length).slice(0, 6)) {
    const ts = grp.map(k => k >> 1), xs = ts.map(i => i % W), ys = ts.map(i => (i / W) | 0);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const near = D.maps[id].objs.filter(o => o.x != null && o.k !== 'zone' && o.k !== 'light' && o.x >= x0 - 1.5 && o.x <= x1 + 1.5 && o.y >= y0 - 1.5 && o.y <= y1 + 1.5).slice(0, 5).map(o => o.k + ':' + (o.kind || o.id || o.type || o.dlg));
    const entry = grp.flatMap(k => (rev.get(k) || []).filter(pk => !tset.has(pk))).slice(0, 1).map(pk => { const i = pk >> 1; return (i % W) + ',' + ((i / W) | 0) + (pk & 1 ? ' (up)' : ''); });
    report.push(`${id}: ${grp.length} tile(s) you cannot leave, x ${x0}-${x1}, y ${y0}-${y1}${grp.some(k => k & 1) ? ' (up high)' : ''}, got into from ${entry.join(' ') || '?'}; near ${near.join(' ') || 'nothing'}`);
  }
}
console.log(report.join('\n') || 'no traps');
process.exitCode = report.length ? 1 : 0;
