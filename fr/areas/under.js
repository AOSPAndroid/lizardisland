// What's under all of it. One place, the same size as everything on top and lying the same way: the metro, the drains, the old streets, and what people have dug since.
//   RH.town('uw', { w: 'under', n, t, b: [x0, z0, x1, z1], inks, hemi, fog, night })   a bit of it, put up as you come near and taken down when you've gone (js/areas/towns.js)
//   RH.piece('uw', (C, W, B, S) => { C.hall(…); C.run(…); })
//   RH.way('uw_cellar', { up: [x, z, face], k: 'cellar', dn: [x, y, z, face], dk: 'ladder' })   a way down, and the same way up
(() => {
const T = THREE, G = RH.gfx, U = G.u, P = RH.props, { clamp, rnd, lerp } = RH, { City, D, at, floor } = RH.CITY, PI = Math.PI, K = 0x17151c, WH = 0xf5ecd9, IR = 0x2a2e3a, hyp = Math.hypot;
const inB = (b, x, z, m = 0) => x > b[0] - m && x < b[2] + m && z > b[1] - m && z < b[3] + m;
const underAt = RH.underAt = (x, z) => { for (const k in RH.UNDER) if (inB(RH.UNDER[k].b, x, z)) return RH.UNDER[k]; return null; };

// what it's made of: wall, floor, ceiling, and what they're made to look like
const LOOK = RH.DIGLOOK = {
  metro: { w: 0xd8d0b8, wp: 'tile', f: 0x747a86, fp: 'slab', c: 0x5a5e6a, sk: 0x2f6a5a }, tunnel: { w: 0x5a5460, wp: 'brick', f: 0x3a3840, fp: 'conc', c: 0x423e48 }, sewer: { w: 0x5a6a62, wp: 'brick', f: 0x6a746c, fp: 'slab', c: 0x34403a, wet: .6 },
  brick: { w: 0x8a4e3e, wp: 'brick', f: 0x6a5a50, fp: 'slab', c: 0x4a3632 }, conc: { w: 0x8a8c92, wp: 'conc', f: 0x62666e, fp: 'conc', c: 0x6a6c74 }, white: { w: 0xdfe6e6, wp: 'tile', f: 0xb8c4c4, fp: 'tile', c: 0xc8d0d0 }, metal: { w: 0x5a6a7c, wp: 'metal', f: 0x48525e, fp: 'metal', c: 0x3a444e },
  rock: { w: 0x6a5a4c, wp: 'leaf', f: 0x5a4a3c, fp: 'leaf', c: 0x4a3e34 }, chalk: { w: 0xc8c0a8, wp: 'leaf', f: 0xa89c84, fp: 'leaf', c: 0xa8a08a }, mine: { w: 0x5e4a38, wp: 'leaf', f: 0x4e3e30, fp: 'leaf', c: 0x463628, rib: 5 }, wood: { w: 0x7a5638, wp: 'wood', f: 0x8a6440, fp: 'plank', c: 0x5e422c }, home: { w: 0x9a8a6a, wp: 'paper', f: 0x7a5a3c, fp: 'plank', c: 0x8a8070 }
};
class Dig extends City {
  constructor(B, W, S) { super(B, W, S); this.dig = 1; this.y = 0; this.fl = () => this.y; }
  // everything after this that wants to know where the floor is (lamps, benches, people, phones) gets told this
  level(y) { this.y = y; return this; }
  look(k, o = {}) { return typeof k === 'object' ? { ...LOOK.conc, ...k } : { ...(LOOK[k || o.k] || LOOK.conc) }; }
  // one side of a room, with holes in it. s: which side; a..b along it; c: where it is; holes: [middle, width, height, bottom]
  // two rooms back to back have a wall each in the same place, and a passage starts flush with the hole it goes through. So a wall's a hair thinner at the back, longer at the ends and over the edges of its holes, or the two of them flicker. e: not the same for the two sides
  side(s, a, b, c, y, h, holes, L, th = .4) {
    const { B } = this; (B.fls ||= new Set()).add(Math.round(y * 20)); const ns = s === 'n' || s === 's', q = s === 'n' || s === 'w' ? -1 : 1, e = q < 0 ? .008 : .014, put = (p0, p1, y0, y1) => { if (p1 - p0 < .05 || y1 - y0 < .05) return; const m = (p0 + p1) / 2, l = p1 - p0, k = c + q * (th - .01) / 2, t = th - .01; B.box(ns ? m : k, y0, ns ? k : m, ns ? l : t, y1 - y0, ns ? t : l, L.w, { pat: L.wp, solid: 1, ao: .8 }); };
    let p = a - e; for (const [m, w, hh = 2.8, bt = 0] of [...holes].sort((i, j) => i[0] - j[0])) { const l = Math.max(a - e, m - w / 2 + e), r = Math.min(b + e, m + w / 2 - e); put(p, l, y, y + h); if (bt > 0) put(l, r, y, y + bt); put(l, r, y + bt + hh - e, y + h); p = r; } put(p, b + e, y, y + h);
  }
  // a roof of bare rock, or anything else that's drawn at whatever height fn(x, z) says: it's as solid as it looks. You bump your head on it, you don't get up behind it, and nobody stands on it
  crust(x0, z0, x1, z1, fn, s = 3.5) { const { B } = this, nx = Math.ceil((x1 - x0) / s), nz = Math.ceil((z1 - z0) / s), a = (x1 - x0) / nx, b = (z1 - z0) / nz; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + i * a, z = z0 + j * b, y = Math.min(fn(x, z), fn(x + a, z), fn(x, z + b), fn(x + a, z + b)); B.solid(x, y, z, x + a, y + 1.4, z + b).cr = 1; } return this; }
  // a room, hollow, y being its floor. o.k: what it's made of; o.open: [['n'|'s'|'e'|'w', middle, width, height, bottom], …]; o.floor / o.ceil: 0 leaves it out (shafts, pits); o.arch: a vault
  hall(x0, z0, x1, z1, y, h, o = {}) {
    const { B, W } = this, L = this.look(o.look || o.k, o), op = o.open || [], w = x1 - x0, d = z1 - z0, X = (x0 + x1) / 2, Z = (z0 + z1) / 2, no = o.no || '';
    if (o.floor !== 0) { B.box(X, y - .4, Z, w + .02, .4, d + .02, L.f, { pat: L.fp, wet: o.wet ?? L.wet, no: 'nsewd' }); B.solid(x0 - .1, y - .6, z0 - .1, x1 + .1, y, z1 + .1); }
    if (o.ceil !== 0) { B.quad([x0, y + h, z0], [x1, y + h, z0], [x1, y + h, z1], [x0, y + h, z1], L.c, { pat: L.cp }); B.solid(x0 - .1, y + h, z0 - .1, x1 + .1, y + h + .4, z1 + .1); }
    for (const [s, a, b, c] of [['n', x0, x1, z0], ['s', x0, x1, z1], ['w', z0, z1, x0], ['e', z0, z1, x1]]) if (!no.includes(s)) this.side(s, a, b, c, y, h, op.filter(q => q[0] === s).map(q => q.slice(1)), L);
    const lon = w > d, n = Math.min(1.4, h * .32); if (o.arch || L.sk) { for (const q of [-1, 1]) { if (o.arch) { const a = lon ? [[x0, y + h - n, Z + q * d / 2], [x1, y + h - n, Z + q * d / 2], [x1, y + h, Z + q * (d / 2 - n)], [x0, y + h, Z + q * (d / 2 - n)]] : [[X + q * w / 2, y + h - n, z0], [X + q * w / 2, y + h - n, z1], [X + q * (w / 2 - n), y + h, z1], [X + q * (w / 2 - n), y + h, z0]]; if (lon === q > 0) a.reverse(); B.quad(...a, L.c, { pat: L.cp }); for (let i = 0; i < 3; i++) { const e = lon ? Z + q * d / 2 : X + q * w / 2, u = e - q * i * n / 3, v = e - q * (i + 1) * n / 3, y0 = y + h - n + i * n / 3, y1 = y + h + .3; (lon ? B.solid(x0, y0, Math.min(u, v), x1, y1, Math.max(u, v)) : B.solid(Math.min(u, v), y0, z0, Math.max(u, v), y1, z1)).cr = 1; } } } }
    const rib = o.rib ?? L.rib; if (rib) for (let p = (lon ? x0 : z0) + rib / 2; p < (lon ? x1 : z1); p += rib) { const c = o.ribc ?? 0x6a4a30; for (const q of [-1, 1]) lon ? B.box(p, y, Z + q * (d / 2 - .12), .24, h, .22, c, { pat: 'plank' }) : B.box(X + q * (w / 2 - .12), y, p, .22, h, .24, c, { pat: 'plank' }); lon ? B.box(p, y + h - .26, Z, .28, .26, d, c, { pat: 'plank' }) : B.box(X, y + h - .26, p, w, .26, .28, c, { pat: 'plank' }); }
    if (!o.nomap) (W.umap ||= []).push([x0, z0, x1, z1, y, h]); return this;
  }
  // a passage from point to point ([x, y, z], each one straight along x or z from the last). Goes up and down by itself: gently is a slope, steeply is stairs.
  // o.doors: [[which stretch, how far along it, side, width, height, bottom]] (side 'n'|'s'|'e'|'w'); o.e0 / o.e1: 1 shuts that end; o.at: { 2: ['n'] } opens the corner at point 2 to the north as well
  run(pts, w, h, o = {}) {
    const n = pts.length, r = w / 2, dirs = pts.map(() => []), DIR = (a, b) => Math.abs(b[0] - a[0]) > Math.abs(b[2] - a[2]) ? b[0] > a[0] ? 'e' : 'w' : b[2] > a[2] ? 's' : 'n', OP = { n: 's', s: 'n', e: 'w', w: 'e' };
    for (let i = 1; i < n; i++) { const s = DIR(pts[i - 1], pts[i]); dirs[i - 1].push(s); dirs[i].push(OP[s]); } if (o.at) for (const i in o.at) dirs[i].push(...o.at[i]);
    pts.forEach(([x, y, z], i) => { if ((i === 0 && !o.e0 || i === n - 1 && !o.e1) && dirs[i].length < 2) return; this.hall(x - r, z - r, x + r, z + r, y, h, { ...o, rib: 0, arch: 0, open: dirs[i].map(s => [s, s === 'n' || s === 's' ? x : z, w, h]) }); });
    for (let i = 1; i < n; i++) {
      const A = pts[i - 1], Bp = pts[i], s = DIR(A, Bp), ex = s === 'e' || s === 'w', q = s === 'e' || s === 's' ? 1 : -1, t0 = (i > 1 || o.e0 || dirs[0].length > 1 && i === 1) ? r : 0, t1 = (i < n - 1 || o.e1 || dirs[n - 1].length > 1 && i === n - 1) ? r : 0, a = (ex ? A[0] : A[2]) + q * t0, b = (ex ? Bp[0] : Bp[2]) - q * t1, len = (b - a) * q, c = ex ? A[2] : A[0], dy = Bp[1] - A[1]; if (len < .05) continue;
      const lo = Math.min(a, b), hi = Math.max(a, b), op = (o.doors || []).filter(k => k[0] === i - 1).map(k => [k[2], (ex ? A[0] : A[2]) + q * k[1], k[3] || 2, k[4] || 2.6, k[5] || 0]);
      if (Math.abs(dy) < .05) { ex ? this.hall(lo, c - r, hi, c + r, A[1], h, { ...o, no: 'ew', open: op }) : this.hall(c - r, lo, c + r, hi, A[1], h, { ...o, no: 'ns', open: op }); continue; }
      const { B, W } = this, L = this.look(o.look || o.k, o), st = o.stairs ?? Math.abs(dy) / len > .3, m = Math.max(1, Math.ceil(Math.abs(dy) / .26)), Y = (u) => A[1] + dy * u, p = (u, side, y) => ex ? [a + (b - a) * u, y, c + side * r] : [c + side * r, y, a + (b - a) * u], up = ex === q > 0 ? 1 : -1;
      for (let k = 0; k < m; k++) { const u0 = k / m, u1 = (k + 1) / m, yy = dy > 0 ? Y(u1) : Y(u0), a0 = a + (b - a) * u0, a1 = a + (b - a) * u1, l0 = Math.min(a0, a1), l1 = Math.max(a0, a1), mid = (l0 + l1) / 2, y1 = st ? yy : Y((u0 + u1) / 2); ex ? B.solid(l0, yy - 1, c - r - .1, l1, y1, c + r + .1) : B.solid(c - r - .1, yy - 1, l0, c + r + .1, y1, l1); if (st) ex ? B.box(mid, yy - .5, c, l1 - l0, .5, w, L.f, { pat: L.fp, top: o.top }) : B.box(c, yy - .5, mid, w, .5, l1 - l0, L.f, { pat: L.fp, top: o.top }); }
      const Q = (v, col, pat, f) => { if (f) v.reverse(); B.quad(...v, col, { pat }); }; if (!st) Q([p(0, up, Y(0)), p(1, up, Y(1)), p(1, -up, Y(1)), p(0, -up, Y(0))], L.f, L.fp); Q([p(0, -up, Y(0) + h), p(1, -up, Y(1) + h), p(1, up, Y(1) + h), p(0, up, Y(0) + h)], L.c, L.cp);
      for (const e of [-1, 1]) Q([p(0, e, Y(0) - .3), p(1, e, Y(1) - .3), p(1, e, Y(1) + h), p(0, e, Y(0) + h)], L.w, L.wp, e === up);
      const g = Math.max(1, Math.ceil(Math.abs(dy) / 1.2)); for (let k = 0; k < g; k++) { const u0 = k / g, u1 = (k + 1) / g, y0 = Math.min(Y(u0), Y(u1)), y1 = Math.max(Y(u0), Y(u1)) + h, l0 = Math.min(a + (b - a) * u0, a + (b - a) * u1), l1 = Math.max(a + (b - a) * u0, a + (b - a) * u1); for (const e of [-1, 1]) ex ? B.solid(l0, y0 - 1, c + (e > 0 ? r : -r - .4), l1, y1, c + (e > 0 ? r + .4 : -r)) : B.solid(c + (e > 0 ? r : -r - .4), y0 - 1, l0, c + (e > 0 ? r + .4 : -r), y1, l1); ex ? B.solid(l0, y1 , c - r, l1, y1 + .4, c + r) : B.solid(c - r, y1, l0, c + r, y1 + .4, l1); }
      (W.umap ||= []).push(ex ? [lo, c - r, hi, c + r, Math.min(A[1], Bp[1]), h + Math.abs(dy)] : [c - r, lo, c + r, hi, Math.min(A[1], Bp[1]), h + Math.abs(dy)]);
    } return this;
  }
  // a light in a cage on a wall or a ceiling. on: 0 just the look of one (they're free, real ones aren't: four near any one spot)
  cage(x, y, z, col = 0xffb060, o = {}) { const { B, W } = this; B.box(x, y, z, .3, .16, .3, IR); B.blob(x, y - .08, z, .24, .24, .24, col, { emi: 2.4, u: 7, v: 5 }); return o.on === 0 ? null : W.light({ x, y: y - .5, z, col, int: o.int ?? 1.8, range: o.range ?? 10, flick: o.flick || 0 }); }
  words(s, x, y, z, r, k = .1, col = WH, emi = .5) { this.B.push(x, y, z, r); this.B.text(s, 0, 0, 0, k, col, { emi, th: .01 }); this.B.pop(); return this; }
}
RH.Dig = Dig;

// ---- ways down
const WAYS = RH.WAYS = {}; RH.way = (id, o) => (WAYS[id] = { id, k: 'hatch', dk: 'ladder', ...o });
const regionUp = (w) => RH.townAt(w.up[0], w.up[1]), regionDn = (w) => underAt(w.dn[0], w.dn[2]), topY = (w) => w.up[3] ?? Math.max(0, floor(w.up[0], w.up[1]));
const UP = { // what it looks like from the street, built round nothing and facing south
  steps: (B, w) => { const c = w.col ?? 0x2f6a5a; for (const s of [-1, 1]) { B.box(s * 1.6, 0, -1.7, .22, 1.05, 3.6, 0x8a8c96, { pat: 'conc', solid: 1 }); B.rod([s * 1.6, 1.05, -.1], [s * 1.6, 1.5, -3.4], .04, c); B.cyl(s * 1.6, 0, .14, .07, 3.2, c, { n: 6 }); B.blob(s * 1.6, 3.3, .14, .42, .42, .42, 0xfff2d0, { e: 1, emi: 2.2, u: 8, v: 6 }); } B.box(0, 0, -3.5, 3.4, 2.7, .24, 0x8a8c96, { pat: 'conc', solid: 1 }); B.box(0, 2.7, -1.9, 3.7, .16, 3.8, c, { solid: 1 }); for (let i = 0; i < 7; i++) B.box(0, .02 + i * .001, -.35 - i * .42, 3, .02, .42 - i * .03, [0x5a5e6a, 0x484c58, 0x383c46, 0x2a2d36, 0x1e2028, 0x14161c, 0x0c0d12][i]); B.box(0, .02, -3.3, 3, 2.6, .1, 0x07080b, { pat: 'ink' }); B.box(0, 2.35, .06, 3, .7, .1, c); B.text(w.sign || 'MÉTRO', 0, 2.7, .13, .055, WH, { emi: 1.4 }); },
  manhole: (B) => { B.cyl(0, 0, 0, .95, .05, 0x3a3e4c, { n: 16 }); B.cyl(0, .05, 0, .78, .02, 0x565c70, { n: 16 }); for (let k = 0; k < 4; k++) B.box(0, .07, -.45 + k * .3, 1.1, .015, .08, IR); },
  cellar: (B, w) => { const c = w.col ?? 0x6a4030; B.box(0, 0, -.9, 2.3, .34, 2, 0x7a6a5a, { pat: 'brick', solid: 1 }); for (const s of [-1, 1]) { B.push(s * .52, .36, -.9, 0, 1, .16, 0); B.box(0, 0, 0, .98, .08, 1.8, c, { pat: 'plank' }); for (const z of [-.6, .6]) B.box(0, .08, z, .98, .04, .12, IR); B.box(-s * .36, .1, .1, .06, .06, .26, 0xc8b070); B.pop(); } },
  hatch: (B, w) => { B.box(0, 0, -.6, 2, .7, 2, 0x8a8c92, { pat: 'conc', solid: 1 }); B.push(0, .72, -.6, 0, 1, .12); B.box(0, 0, 0, 1.5, .12, 1.5, w.col ?? 0x5a6a5a, { pat: 'metal' }); B.pop(); B.cyl(0, .88, -.6, .3, .06, 0xc04a3a, { n: 10 }); for (const s of [-1, 1]) B.box(s * .8, 0, .46, .08, 1, .08, 0xe8b030); },
  grate: (B) => { B.box(0, 0, -.7, 3, 2.3, .8, 0x7a7c80, { pat: 'conc', solid: 1 }); B.cyl(0, 0, 0, .01, .01, K); B.box(0, .1, -.28, 1.9, 1.8, .04, 0x07080b, { pat: 'ink' }); for (let i = 0; i < 7; i++) B.box(-.84 + i * .28, .1, -.22, .05, 1.8, .05, 0x7a4a34); B.box(0, 1.1, -.2, 1.9, .06, .05, 0x7a4a34); },
  well: (B) => { for (let i = 0; i < 10; i++) { const a = i * PI / 5; B.push(Math.sin(a) * 1.1, 0, Math.cos(a) * 1.1 - .2, a); B.box(0, 0, 0, .74, .8, .34, i % 2 ? 0x7a7a80 : 0x8a8a90, { pat: 'brick' }); B.pop(); } B.cyl(0, .02, -.2, 1, .02, 0x07080b, { n: 12 }); B.solid(-1.2, 0, -1.4, 1.2, .8, 1); for (const s of [-1, 1]) B.box(s * 1.2, 0, -.2, .12, 2.3, .12, 0x6a4a30); B.box(0, 2.2, -.2, 2.8, .1, 1.5, 0x5a3a2a, { pat: 'plank' }); B.rod([-1.2, 1.7, -.2], [1.2, 1.7, -.2], .07, 0x6a4a30); },
  door: (B, w) => { B.box(0, 0, -.12, 1.7, 2.6, .24, 0x4a4e58); B.box(0, 0, .02, 1.3, 2.3, .06, w.col ?? 0x3a5a5a, { pat: 'metal' }); B.box(.46, 1.05, .07, .12, .1, .06, 0xd8c070); },
  lift: (B, w) => { B.box(0, 0, -1.1, 2.6, 3, 2, 0x5a6270, { pat: 'metal', solid: 1 }); for (const s of [-1, 1]) B.box(s * .48, .06, -.06, .92, 2.3, .06, w.col ?? 0xc8a24a, { pat: 'metal' }); B.box(0, 2.5, -.05, .9, .3, .06, K); B.blob(0, 2.65, 0, .16, .16, .1, 0xff5040, { emi: 2.6 }); }
};
const DN = { // and from underneath
  ladder: (B, w, C, y) => { const H = w.h ?? 5; for (const s of [-.27, .27]) B.rod([s, 0, -.1], [s, H, -.1], .04, 0xb8a060); for (let k = 1; k < H / .38; k++) B.box(0, k * .38, -.1, .54, .045, .05, 0xb8a060); B.cyl(0, H - .06, .3, .7, .05, 0xa8c0ff, { n: 12, emi: .9 }); },
  stairs: (B, w) => { for (let i = 0; i < 9; i++) B.box(0, 0, -.2 - i * .36, 2.6, .24 * (i + 1), .36, 0x7a7e8a, { pat: 'slab', solid: 1 }); for (const s of [-1, 1]) { B.box(s * 1.4, 0, -1.7, .2, 4.4, 3.4, 0x5a5e6a, { pat: 'tile', solid: 1 }); B.rod([s * 1.2, 1, 0], [s * 1.2, 3.2, -3.3], .035, 0xd8c070); } B.box(0, 2.1, -3.5, 2.8, 2.3, .1, 0x8aa4e8, { emi: .7 }); },
  door: (B, w) => UP.door(B, w), lift: (B, w) => { for (const s of [-1, 1]) { B.box(s * .48, .06, 0, .92, 2.3, .1, w.col ?? 0xc8a24a, { pat: 'metal' }); B.box(s * 1.1, 0, 0, .24, 2.7, .2, 0x4a4e58); } B.box(0, 2.5, 0, 2.4, .4, .2, 0x4a4e58); B.blob(0, 2.7, .12, .16, .16, .1, 0xff5040, { emi: 2.6 }); }
};
const LB = { steps: 'DESCENDRE', manhole: 'PAR LA PLAQUE D’ÉGOUT', cellar: 'DESCENDRE À LA CAVE', hatch: 'OUVRIR LA TRAPPE', grate: 'SE FAUFILER', well: 'DESCENDRE', door: 'ENTRER', lift: 'PRENDRE L’ASCENSEUR' };
RH.waysIn = (C) => { for (const id in WAYS) { const w = WAYS[id], { W, B } = C, when = w.when ? () => w.when(RH.S) : undefined;
  if (!C.dig) { const t = regionUp(w); if ((t ? t.id : null) !== (C.town || null)) continue; const [x, z, r = 0] = w.up, y = topY(w), [a, b] = at(x, z, r)(0, w.k === 'manhole' || w.k === 'well' ? .6 : .7); if (w.k) { B.push(x, y, z, r); UP[w.k](B, w); B.pop(); } W.door({ x: a, z: b, y, r: w.r || 1.7, label: w.label || LB[w.k] || 'DESCENDRE', when, fn: () => { (RH.S.f.ways ||= {})[id] = 1; if (w.go && w.go(RH.S) === false) return; RH.go('under', 'way_' + id); } }); if (w.lit !== 0 && w.k !== 'manhole') W.light({ x: a, y: y + 2.4, z: b, col: w.lc ?? 0xffe0b0, int: 1.3, range: 7 }); }
  else { const t = regionDn(w); if (!t || t.id !== C.town) continue; const [x, y, z, r = 0] = w.dn, [a, b] = at(x, z, r)(0, .7); if (w.dk) { B.push(x, y, z, r); DN[w.dk](B, w, C, y); B.pop(); } W.door({ x: a, z: b, y, r: w.r || 1.7, label: w.label2 || (w.dk === 'ladder' ? 'REMONTER' : w.dk === 'lift' ? 'PRENDRE L’ASCENSEUR' : 'REMONTER'), when, fn: () => { (RH.S.f.ways ||= {})[id] = 1; if (w.back && w.back(RH.S) === false) return; RH.go('city', 'way_' + id); } }); W.light({ x: a, y: y + 2.4, z: b, col: w.lc2 ?? 0xa8c0ff, int: 1.8, range: 8 }); }
} };
D.push(function ways(C) { const { W } = C; for (const id in WAYS) { const w = WAYS[id], [x, z, r = 0] = w.up, [a, b] = at(x, z, r)(0, 1.7); W.spawn('way_' + id, a, w.up[3] ?? Math.max(0, floor(a, b)), b, r); } RH.waysIn(C); });

// ---- the place
RH.areas.under = {
  name: 'DESSOUS', get sub() { return ['C’est comme là-haut. C’est juste plus honnête', 'Tout le monde a une cave. Elles communiquent toutes', 'On entend la circulation. Il n’y en a pas'][Math.floor(RH.S.t) % 3]; }, free: 1, inside: 1, shut: 1,
  env: { rain: 0, sky: 0, wet: .8, ssr: .6, floor: -999, kill: -70, near: 16, den: .03, fog: 0x0a0c12, inks: [0x0a0b12, 0x4a5a8a, 0xeee6d2, 9, .16], hemi: [0x8a96c0, 0x2a2430, .22], moon: [0xa8b8e0, .06], dir: [-8, 24, 6], music: 'hollow' },
  task(S, W) { return W.note || 'Tout communique. En bas, tout mène quelque part.'; },
  goal: () => null,
  build(B, W, S) {
    for (const id in WAYS) { const [x, y, z, r = 0] = WAYS[id].dn, [a, b] = at(x, z, r)(0, 1.5); W.spawn('way_' + id, a, y, b, r); } for (const k in RH.UNDER) for (const [id, q] of Object.entries(RH.UNDER[k].spots || {})) W.spawn('u_' + id, q.x, q.y, q.z, q.f || 0);
    W.umap = []; W.signs ||= []; W.crowd ||= []; let q = 0, mt = 0, now = null, was = null, u = 1; const base = W.env, far = RH.in.touch ? 95 : 120;
    W.tick((dt) => {
      const m = RH.me; RH.streamTowns.step(W); RH.cull(W, dt, far);
      // each bit of it has its own light. You walk out of one and into the next
      const t = underAt(m.x, m.z); if (t !== now) { was = now ? now.inks || base.inks : base.inks; now = t; u = 0; if (t) { const h = t.hemi || base.hemi; G.hemi.color.set(h[0]); G.hemi.groundColor.set(h[1]); W.hk = h[2]; const f = t.fog || [base.near, base.den]; W.fk = f; } } if (now && u < 1) { u = Math.min(1, u + dt / 1.4); G.inks(was, now.inks || base.inks, u); } if (W.hk !== undefined) { const k = 1 - Math.exp(-dt * 2); G.hemi.intensity = lerp(G.hemi.intensity, W.hk, k); U.uFog.value.x = lerp(U.uFog.value.x, W.fk[0], k); U.uFog.value.y = lerp(U.uFog.value.y, W.fk[1], k); }
      if ((mt -= dt) < 0) { mt = .3; const um = S.um ||= {}; for (const r of W.umap) if (m.x > r[0] - .5 && m.x < r[2] + .5 && m.z > r[1] - .5 && m.z < r[3] + .5 && m.y > r[4] - .8 && m.y < r[4] + r[5]) um[r.slice(0, 4).map(v => Math.round(v)).join('_')] = Math.round(r[4]); }
      if ((q -= dt) < 0 && !RH.busy()) { q = .5; if (t && W.tn !== t.id) { W.tn = t.id; const f = S.f.unders ||= {}; f[t.id] = (f[t.id] || 0) + 1; RH.ui.place(t.t, [t.s || 'Tu n’es jamais venu là-dessous', t.s2 || 'Tu es déjà venu là-dessous'][f[t.id] > 1 ? 1 : 0]); RH.save(); } }
    });
  }
};

// ---- the map of it: the bits you've walked, darker the further down they are, and where the trains go
RH.underMap = (sheet, el, fitMap, midMap, tapTo) => {
  const S = RH.S, W = RH.W, m = RH.me, e = sheet('map', 'Dessous'), v = el('div', 'view'), c = el('canvas'), foot = el('div', 'foot'), I = '#17130f', um = Object.entries(S.um || {}).map(([k, y]) => [...k.split('_').map(Number), y]).sort((a, b) => a[4] - b[4]), wy = Object.keys(S.f.ways || {}).filter(k => WAYS[k]); v.append(c); e.append(v, foot); foot.innerHTML = `<span><b>${wy.length}/${Object.keys(WAYS).length}</b> descentes</span><span>Plus c’est noir, plus c’est profond.</span>`;
  let x0 = m.x - 60, x1 = m.x + 60, z0 = m.z - 40, z1 = m.z + 40; for (const r of um) { x0 = Math.min(x0, r[0] - 12); x1 = Math.max(x1, r[2] + 12); z0 = Math.min(z0, r[1] - 12); z1 = Math.max(z1, r[3] + 12); }
  const draw = () => {
    if (!c.isConnected) return; const r = Math.min(3, devicePixelRatio || 1), k = Math.max(fitMap(v, x1 - x0, z1 - z0), 1.6), w = (x1 - x0) * k, h = (z1 - z0) * k; c.width = Math.min(4096, w * r); c.height = Math.min(4096, h * r); c.style.width = w + 'px'; c.style.height = h + 'px'; const x = c.getContext('2d'); x.setTransform(c.width / (x1 - x0), 0, 0, c.height / (z1 - z0), -x0 * c.width / (x1 - x0), -z0 * c.height / (z1 - z0)); x.fillStyle = '#c9c0a4'; x.fillRect(x0, z0, x1 - x0, z1 - z0); const fs = 13 / k; x.textAlign = 'center'; x.lineJoin = 'round';
    for (const l of Object.values(RH.LINES || {})) { x.strokeStyle = l.css; x.globalAlpha = .5; x.lineWidth = 3.4; x.beginPath(); l.pts.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.stroke(); x.globalAlpha = 1; }
    for (const [a, b, a2, b2, y] of um) { const u = clamp(-y / 34), g = [lerp(246, 86, u), lerp(238, 92, u), lerp(218, 128, u)].map(Math.round); x.fillStyle = `rgb(${g})`; x.fillRect(a, b, a2 - a, b2 - b); x.lineWidth = .5; x.strokeStyle = I; x.strokeRect(a, b, a2 - a, b2 - b); }
    const say = (s, a, b, col = I) => { x.font = `${fs}px Cut`; x.lineWidth = fs * .3; x.strokeStyle = '#f6eeda'; x.strokeText(s, a, b); x.fillStyle = col; x.fillText(s, a, b); }; for (const l of Object.values(RH.LINES || {})) for (const s of l.stops || []) if ((S.f.stn || {})[s.id]) { x.fillStyle = '#f6eeda'; x.strokeStyle = l.css; x.lineWidth = 1; x.beginPath(); x.arc(s.x, s.z, 2.4, 0, 7); x.fill(); x.stroke(); say(s.n, s.x, s.z - 4); }
    for (const id of wy) { const [a, , b] = WAYS[id].dn; x.fillStyle = '#2f8a80'; x.strokeStyle = I; x.lineWidth = .6; x.beginPath(); x.moveTo(a, b - 2.6); x.lineTo(a + 2.2, b + 1.6); x.lineTo(a - 2.2, b + 1.6); x.closePath(); x.fill(); x.stroke(); }
    const gl = RH.goal; if (gl) { x.strokeStyle = '#e0241b'; x.lineWidth = fs * .24; x.beginPath(); x.arc(gl.x, gl.z, fs * .8, 0, 7); x.stroke(); } if (RH.rabbit) RH.rabbit.pin(x, fs); x.save(); x.translate(m.x, m.z); x.rotate(-m.face); x.scale(fs * .11, fs * .11); x.beginPath(); x.moveTo(0, 8); x.lineTo(-5.5, -6); x.lineTo(0, -3); x.lineTo(5.5, -6); x.closePath(); x.strokeStyle = I; x.lineWidth = 3.6; x.stroke(); x.fillStyle = '#f2c230'; x.fill(); x.restore(); midMap(v, c, (m.x - x0) / (x1 - x0), (m.z - z0) / (z1 - z0));
  }; tapTo(c, x0, x1, z0, z1); requestAnimationFrame(draw);
};
RH.wayMap = (x, s) => { for (const id in WAYS) { const w = WAYS[id], [a, b] = w.up; if (!(s.f.ways || {})[id] && !(w.show && (s.map || {})[Math.floor((a + 140) / 14) + '_' + Math.floor((b + 252) / 14)])) continue; x.fillStyle = '#5a4a8a'; x.strokeStyle = '#17130f'; x.lineWidth = .6; x.beginPath(); x.moveTo(a, b + 2.6); x.lineTo(a + 2.4, b - 1.6); x.lineTo(a - 2.4, b - 1.6); x.closePath(); x.fill(); x.stroke(); } };

// ================= who has which bit. Same x and z as the street above it
const R = (id, n, t, b, o) => RH.town(id, { w: 'under', n, t, b, near: 70, ...o });
R('us', 'Le Vieil Avalon', 'LE VIEIL AVALON', [-134, -118, -10, 110], { inks: [0x0d0a10, 0x8a5a3a, 0xf0e4cc, 9, .16], hemi: [0xb09a90, 0x2a2024, .2] });
R('ue', 'Le Milieu', 'LE MILIEU', [-10, -118, 118, 110], { inks: [0x0a0c12, 0x3a6a8a, 0xeee8d8, 9, .16], hemi: [0x8aa0c8, 0x24242e, .24] });
R('uw', 'Les Caves', 'LES CAVES', [-262, -110, -134, 110], { inks: [0x120d0c, 0xa8743a, 0xf6ead0, 9, .2], hemi: [0xd8b890, 0x3a2a26, .26] });
R('uf', 'Sous les champs', 'SOUS LES CHAMPS', [-430, -240, -262, 132], { inks: [0x0e0b08, 0x8a6a34, 0xf0e6cc, 8.6, .14], hemi: [0xb8a080, 0x2a2018, .18] });
R('un', 'L’Abri', 'L’ABRI', [30, -246, 118, -118], { inks: [0x100e10, 0xb08a4a, 0xf6eedc, 9, .24], hemi: [0xe0d0b0, 0x3a3034, .32] });
R('ug', 'L’Usine', 'D’OÙ VIENT LE COURANT', [-110, -246, 30, -118], { inks: [0x050a0a, 0x1f8a5a, 0xdcf0e0, 9, .12], hemi: [0x70d0a0, 0x101a16, .18] });
R('uh', 'L’État profond', 'L’ÉTAT PROFOND', [-262, -246, -110, -110], { inks: [0x0c0a0a, 0x8a3a3a, 0xf4ead6, 9, .18], hemi: [0xd0b0a0, 0x2a2024, .24] });
R('uv', 'La Ville Basse', 'LA VILLE BASSE', [-262, -430, 118, -246], { inks: [0x08080e, 0xa83a8a, 0xf0e8e0, 9, .2], hemi: [0xb08ad0, 0x1e1c2c, .22] });
R('ua', 'les Objets trouvés', 'OBJETS TROUVÉS', [-98, 110, 216, 240], { inks: [0x0a0c14, 0x4a5ab0, 0xf0eadc, 9, .18], hemi: [0x9aa8e0, 0x2a2834, .26] });
R('uc', 'Les Égouts', 'LES ÉGOUTS', [-262, 110, -98, 236], { inks: [0x070c0e, 0x2a7a7a, 0xe6eedc, 9, .14], hemi: [0x70a8a8, 0x162022, .2] });
R('ui', 'Sous la mer', 'SOUS LA MER', [118, -90, 330, 110], { inks: [0x060a14, 0x2a5a9a, 0xe8eee6, 9, .16], hemi: [0x7aa8e0, 0x141e2c, .22] });
R('ud', 'La Basse-Église', 'LA BASSE-ÉGLISE', [200, -242, 332, -90], { inks: [0x0c0606, 0xa83420, 0xf4e2c8, 8.6, .2], hemi: [0xd08a70, 0x241414, .16] });
})();
