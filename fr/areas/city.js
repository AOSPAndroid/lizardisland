// New Avalon, up top. An open city built round the Hole, and every theory has a way down somewhere in it.
// Streets are a grid: x runs east, z runs south, and the Hole is at nought. The districts are drawn in districts.js.
(() => {
const T = THREE, G = RH.gfx, P = RH.props, { clamp, rnd } = RH, PI = Math.PI, K = 0x17151c, WH = 0xf5ecd9, IR = 0x20242c, PV = .14, HR = 13;
const V = [-92, -46, 46, 92], H = [-76, -32, 32, 76];
const COLS = [[-87.5, -50.5], [-41.5, -4.5], [4.5, 41.5], [50.5, 87.5]], ROWS = [[-71.5, -36.5], [36.5, 71.5]];
const BLOCKS = [...COLS.flatMap(c => ROWS.map(r => [c[0], r[0], c[1], r[1]])), [-87.5, -27.5, -50.5, 27.5], [-41.5, -27.5, 41.5, 27.5], [50.5, -27.5, 87.5, 27.5]];
const sm = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
// the lie of the land: flat streets, rough woods to the west, a hill to the north with the mast on it
const lie = (x, z) => { let y = 0; if (x < -97) y += sm((Math.abs(z - 32) - 6) / 5) * sm((-97 - x) / 9) * (1 - sm((z - 90) / 16)) * (.55 + Math.sin(x * .23 + 1) * .4 + Math.sin(z * .16 + x * .06) * .55 + Math.sin(z * .41) * .16); if (z < -97 && x > -97) y += sm((-97 - z) / 13) * 8 * Math.exp(-(((x - 60) / 26) ** 2)) * (1 - sm((42 - x) / 12) * sm((-100 - z) / 16)); return Math.max(0, y); };
// where a road goes over rough ground, the ground's been cut level for it, from verge to verge, and joined up again either side. So there's never grass on a road, and
// your feet are on what you can see. h: how high the road is, that far along it. w: half its width, and room for the squares the ground's made in
const HC = lie(-116, -86), cl = (v, a, b) => Math.min(b, Math.max(a, v));
const WAYS = [
  { x0: 92, z0: -121, x1: 92, z1: -80, w: 6.6, s: 7, h: (x, z) => lie(92, z) },
  { x0: -116, z0: -86, x1: -97, z1: -86, w: 7.6, s: 5, h: (x) => { const k = sm((-104 - x) / 7); return lie(x, -86) * (1 - k) + HC * k; } },
  { x0: -116, z0: -126, x1: -116, z1: -86, w: 7.6, s: 5, h: (x, z) => { const k = sm((z + 99) / 7); return lie(-116, z) * (1 - k) + HC * k; } }
];
const land = (x, z) => { const y = lie(x, z); if (z > -68 || x > -96 && x < 78) return y; let a = 0, b = 0, r = 1; for (const q of WAYS) { const px = cl(x, q.x0, q.x1), pz = cl(z, q.z0, q.z1), k = 1 - sm((Math.hypot(x - px, z - pz) - q.w) / q.s); if (k > 0) { a += k * q.h(px, pz); b += k; r *= 1 - k; } } return b ? (a + y * r) / (b + r) : y; };
// what's under a road is drawn a bit lower than the road, so the two are never fighting over which is on top
const bed = (x, z) => x < -95 && Math.abs(z - 32) < 6 || WAYS.some(q => Math.hypot(x - cl(x, q.x0, q.x1), z - cl(z, q.z0, q.z1)) < q.w - .4) ? .1 : 0;
const SINK = [22, 32, 2.5];
// the districts round the outside, in towns.js
RH.TOWNS = {};
const floor = (x, z) => { if (x < -134 || z > 110 || x > 183 || z < -115.5 && (x > 33.9 || x < -97.9 || z < -239.5)) for (const k in RH.TOWNS) { const t = RH.TOWNS[k], b = t.b; if (x >= b[0] && x < b[2] && z >= b[1] && z < b[3]) return t.floor(x, z); } if (z < -118 && RH.GRID && x > -97 && x < 30 && z > -239) return RH.GRID.floor(x, z); if (x * x + z * z < HR * HR && RH.CITY.sq) return RH.CITY.sq(x, z); if (Math.hypot(x - SINK[0], z - SINK[1]) < SINK[2] || x > 118) return -999; for (const b of BLOCKS) if (x > b[0] && x < b[2] && z > b[1] && z < b[3]) return PV; return land(x, z); };
// where each theory's way down is. n: in a sentence, t: on the map
const SPOT = RH.SPOT = {
  street: { n: 'le gouffre d’Elm Street', t: 'LE GOUFFRE', x: 22, z: 32 }, wave: { n: 'le mât sur la colline', t: 'LE MÂT', x: 60, z: -103.4 }, metro: { n: 'Halte Creuse', t: 'HALTE CREUSE', x: 9, z: -85, y: .95 }, mall: { n: 'Avalon Plaza', t: 'AVALON PLAZA', x: 69, z: -46.4 }, airport: { n: 'les arrivées, à l’aéroport', t: 'L’AÉROPORT', x: 6, z: 87.4 }, fly: { n: 'les départs, à l’aéroport', x: -8.7, z: 87.4 },
  office: { n: 'Intérim Permanent, dans le centre', t: 'INTÉRIM PERMANENT', x: 60, z: -6.4 }, server: { n: 'l’immeuble sans fenêtres', t: 'SANS FENÊTRES', x: 79, z: -5 }, clock: { n: 'la tour de l’horloge', t: 'L’HORLOGE', x: 23, z: -42.4 }, lab: { n: 'le sous-sol de l’hôpital', t: 'LE SOUS-SOL', x: -38.2, z: -54.4 }, lobby: { n: 'la Loge', t: 'LA LOGE', x: 60, z: 5.6 },
  dig: { n: 'le chantier', t: 'LES FOUILLES', x: 72, z: 93 }, sea: { n: 'le navire au bout du quai', t: 'LE NAVIRE', x: 117.4, z: -8 }, grove: { n: 'la clairière dans les bois', t: 'LA CLAIRIÈRE', x: -116, z: -14 }, studio: { n: 'Studio 13', t: 'STUDIO 13', x: -72, z: 92.4 },
  ward: { n: 'St-Wakefield', t: 'ST-WAKEFIELD', x: -21.5, z: -46 }, crypt: { n: 'la crypte de Ste-Agnès', t: 'LA CRYPTE', x: -79.4, z: 61 }, nick: { n: 'le commissariat', t: 'LA POLICE', x: 69, z: 38.4 }
};
const spotFor = RH.spotFor = (set) => SPOT[set] || SPOT[RH.VIA[set]] || SPOT.fly;

// ---- bits of street
const at = (x, z, r) => (lx, lz) => [x + lx * Math.cos(r) + lz * Math.sin(r), z - lx * Math.sin(r) + lz * Math.cos(r)];
// only draw what the night lets you see
RH.cull = (W, dt, big) => { if (W.ownCull || (W.ct = (W.ct || 0) - dt) > 0) return; W.ct = .25; if (!W.chunks) { W.chunks = []; W.root.children.forEach(g => { if (g.isGroup && g.userData.still && g.children.length > 9) for (const c of g.children) { c.geometry.computeBoundingSphere(); W.chunks.push(c); } }); } const e = G.cam.position; for (const c of W.chunks) { const s = c.geometry.boundingSphere; const d = Math.hypot(s.center.x - e.x, s.center.z - e.z) - s.radius; if (c.userData.fine) { c.visible = d < 46 && e.y < 40; c.castShadow = d < 8; } else c.visible = d < big || s.radius > 60; } for (const l of W.lamps || []) l.m.visible = !l.off && Math.hypot(l.x - e.x, l.z - e.z) < big * .8; for (const g of W.signs || []) { const v = Math.hypot(g.x - e.x, g.z - e.z) < big * .8; g.m.forEach((q, j) => q && (q.visible = v && j === g.i)); } };
class City {
  constructor(B, W, S, fl = floor) { Object.assign(this, { B, W, S, fl }); W.signs ||= []; W.lamps ||= []; W.phones ||= []; W.hides ||= []; W.things ||= {}; }
  // a sign that says one thing and then, when you look back, another
  sign(texts, x, y, z, r, s, col, o = {}) { const W = this.W, g = { texts, m: [], i: 0, x, y, z, r, set(i) { i %= texts.length; if (!g.m[i]) { const m = g.m[i] = W.part(B => B.text(texts[i], 0, 0, 0, Math.min(s, (o.w || 99) / B.measure(texts[i])), i ? o.col2 ?? 0xff5a3a : col, { emi: o.emi ?? 1.8 })); m.position.set(x, y, z); m.rotation.y = r; m.castShadow = false; } g.m.forEach((m, j) => m && (m.visible = j === i)); g.i = i; } }; g.set(0); W.signs.push(g); return g; }
  lamp(x, z, r, o = {}) {
    const { B, W } = this, h = 5.3, y = o.y ?? this.fl(x, z), c = o.col ?? 0xffb45c, p = at(x, z, r); B.cyl(x, y, z, .15, .5, IR, { n: 6 }); B.cyl(x, y, z, .07, h, IR, { n: 6 }); const [ex, ez] = p(0, 1.5); B.rod([x, y + h - .05, z], [ex, y + h + .22, ez], .05, IR); B.solid(x - .12, y, z - .12, x + .12, y + h, z + .12);
    const m = this.glow(ex, y, ez, h, c), l = W.light({ x: ex, y: y + h - .4, z: ez, col: c, int: o.int || 2.0, range: 12, flick: o.flick, off: !!o.dead }); l.m = m; l.gy = y; l.bx = x; l.bz = z; l.br = r; W.lamps.push(l); m.visible = !o.dead; return l;
  }
  // bulb, shaft and the pool it makes, all in one, so a lamp can go out
  glow(x, y, z, h, c) { const g = this.gg ||= (() => { const a = new T.CylinderGeometry(.14, 2.9, h, 18, 1, true); a.translate(0, h / 2, 0); return a; })(), m = new T.Mesh(g, (this.gm ||= {})[c] ||= G.coneMat(c, .17)); m.position.set(x, y, z); const b = new T.Mesh(this.gb ||= new T.BoxGeometry(.3, .1, .62), (this.bm ||= {})[c] ||= G.glowMat(c)); b.position.y = h; m.add(b); this.W.root.add(m); return m; }
  light(x, y, z, col, int = 1.6, range = 8, o = {}) { return this.W.light({ x, y, z, col, int, range, ...o }); }
  // a building: shop floor, windows above, a cornice and things on the roof. roofs.js puts the stairs on
  bld(x, z, w, d, h, c, o = {}) {
    const { B, W } = this; (W.blds ||= []).push({ x, z, w, d, h, y: o.y ?? this.y0 ?? 0 }); const b = o.base ?? 3.5, y0 = o.y ?? this.y0 ?? 0, y = y0 + PV, r = rnd(x * 3.1 + z), tr = o.trim ?? 0xd8ccaa; B.box(x, y, z, w, b, d, o.c0 ?? c, { pat: o.p0 || 'brick' }); B.box(x, y + b, z, w, h - b, d, c, { pat: o.pat || (r > .5 ? 'win' : 'winb'), top: o.top ?? 0x3a3a48, topPat: 'conc' }); B.box(x, y + b - .12, z, w + .24, .24, d + .24, tr); for (const s of [-1, 1]) { B.box(x + s * (w / 2 - .1), y + h, z, .3, .4, d + .1, o.para ?? c, { pat: 'brick', solid: 1 }); B.box(x, y + h, z + s * (d / 2 - .1), w + .1, .4, .3, o.para ?? c, { pat: 'brick', solid: 1 }); }
    B.box(x, y + h - .5, z, w + .36, .3, d + .36, tr); B.solid(x - w / 2, y0, z - d / 2, x + w / 2, y + h, z + d / 2); this.light(x + w * .28, y + h + 2.6, z + d * .2 + 1.4, 0xffc890, 1.7, 11); if (o.roof !== 0) { if (Math.floor(r * 97) % 3 === 0) P.tank(B, x - w * .22, y + h, z); else P.ac(B, x + w * .2, y + h, z - d * .15); B.box(x + w * .28, y + h, z + d * .2, 1.6, 2, 1.8, 0x5a5560, { pat: 'conc', solid: 1 }); }
    return this;
  }
  // a shop front on a wall that faces r
  shop(x, z, r, w, name, c, aw, o = {}) {
    const B = this.B, lit = o.lit ?? 0xffd890, p = at(x, z, r), y0 = o.y ?? this.y0 ?? 0; B.push(x, PV + y0, z, r); B.box(0, 0, .08, w, 3.2, .3, c, { pat: 'plank' }); B.box(-w * .16, .7, .25, w * .56, 1.8, .06, lit, { emi: o.off ? .03 : .7 }); for (const s of [-.44, -.16, .12]) B.box(s * w, .62, .29, .08, 1.96, .08, K); B.box(w * .32, 0, .27, w * .22, 2.4, .08, K); B.box(w * .32, .1, .31, w * .18, 2.1, .04, lit, { emi: o.off ? .02 : .35 }); if (aw !== undefined) P.awning(B, 0, 3.0, .28, w, 1.1, aw, WH); if (o.fn) o.fn(B); B.pop();
    if (name) { const [sx, sz] = p(0, .42); this.sign(name, sx, y0 + PV + 3.72, sz, r, .13, WH, { w: w * .9, emi: o.off ? .5 : 1.9 }); } if (!o.off) { const [lx, lz] = p(0, 2); this.light(lx, y0 + 2.1, lz, lit, 1.7, 7.5); } return p;
  }
  car(x, z, r, c, o) { const B = this.B, y = this.fl(x, z); B.push(x, this.town && y > -9 && Math.abs(y - PV) > .01 ? y : 0, z, r); P.car(B, 0, 0, c, o); B.pop(); }
  bench(x, z, r) { const B = this.B, y = this.fl(x, z); B.push(x, this.dig || y > -9 ? y : 0, z, r); B.box(0, .42, 0, 2, .08, .5, 0x8a5a34, { pat: 'plank' }); B.box(0, .62, -.24, 2, .4, .07, 0x8a5a34, { pat: 'plank' }); for (const s of [-1, 1]) B.box(s * .85, 0, 0, .1, .44, .46, IR); B.solid(-1, 0, -.28, 1, .5, .26); B.pop(); }
  phone(x, z, r) { const B = this.B, W = this.W, y = this.fl(x, z), p = at(x, z, r); B.push(x, y, z, r); B.box(0, 0, 0, 1.25, .12, 1.25, 0x2f7a72); for (const [a, b] of [[-.58, -.58], [.58, -.58], [-.58, .58], [.58, .58]]) B.box(a, 0, b, .1, 2.5, .1, 0x3a9a90); B.box(0, 2.45, 0, 1.35, .3, 1.35, 0x3a9a90); B.box(0, .1, -.55, 1.1, 2.3, .06, 0x24504c); B.box(0, 1.1, -.42, .5, .7, .2, IR); B.blob(-.12, 1.45, -.28, .1, .5, .12, 0x15151c); B.text('TÉL.', 0, 2.62, .7, .055, 0xfff2c8, { emi: 1.6 }); B.solid(-.6, 0, -.7, .6, 2.7, .5); B.pop(); const [dx, dz] = p(0, 1.4); this.light(x, y + 2.3, z, 0xfff0c8, 1.4, 6); const q = { x: dx, z: dz, y, bx: x, bz: z }; W.phones.push(q); W.door({ x: dx, z: dz, y, r: 1.5, label: () => W.ringing === q ? 'RAMASSER' : 'APPELER DANA', fn: () => W.ringing === q ? RH.dread.answer(W, q) : RH.dana() }); W.calm.push({ x: dx, z: dz, r: 2.6, k: 5 }); }
  // somewhere to get out of sight
  hide(x, z, label, o = {}) { const h = { x, z, y: this.fl(x, z), ...o }; this.W.hides.push(h); this.W.door({ x, z, y: h.y, r: o.r || 1.5, label: () => this.W.hid === h ? 'SORTIR' : label, fn: () => RH.police.hide(this.W, h) }); }
  bin(x, z, c = 0x24423e, r = 0) { const B = this.B, y = this.fl(x, z); B.push(x, y, z, r); B.box(0, .12, 0, 2.2, 1.15, 1.2, c, { pat: 'metal' }); B.box(0, 1.27, -.05, 2.3, .1, 1.25, IR); B.solid(-1.1, 0, -.6, 1.1, 1.36, .6); B.pop(); const [hx, hz] = at(x, z, r)(0, 1.1); this.hide(hx, hz, 'DANS LA POUBELLE', { in: [x, z] }); }
  tree(x, z, h = 7, s = 1, o = {}) { const B = this.B, y = this.fl(x, z) - .1; if (y < -50) return; if (o.dead) { B.cyl(x, y, z, .26 * s, h * .55, 0x3a2e30, { n: 6, taper: .6 }); for (let i = 0; i < 6; i++) { const a = i * 1.1 + x, q = h * (.35 + i * .04), l = 1.1 + rnd(i + x) * 1.2, e = [x + Math.sin(a) * l * s, y + q + l * .9, z + Math.cos(a) * l * s]; B.rod([x, y + q, z], e, .07 * s, 0x3a2e30, { n: 4, taper: .5 }); B.rod(e, [e[0] + Math.sin(a + .9) * .7, e[1] + .6, e[2] + Math.cos(a + .9) * .7], .035 * s, 0x3a2e30, { n: 3, taper: .3 }); } } else { B.cyl(x, y, z, .36 * s, h * .5, 0x5a3e34, { n: 6, taper: .7 }); for (let i = 0; i < 4; i++) B.cyl(x, y + h * (.22 + i * .19), z, (2.1 - i * .42) * s, h * .3, [0x2c6a4c, 0x35785a, 0x3f8a64, 0x4d9a70][i], { n: 7, taper: .12, pat: 'leaf' }); } B.solid(x - .3 * s, y, z - .3 * s, x + .3 * s, y + h * .6, z + .3 * s); }
  round(x, z, h = 5, c = 0x4a8a4a) { const B = this.B, y = this.fl(x, z) - .1; B.cyl(x, y, z, .24, h * .5, 0x5a3e34, { n: 6, taper: .8 }); B.blob(x, y + h * .68, z, h * .62, h * .56, h * .62, c, { e: .9, u: 9, v: 6, pat: 'leaf' }); B.blob(x + .5, y + h * .88, z - .3, h * .4, h * .34, h * .4, c, { e: .9, u: 8, v: 5, pat: 'leaf' }); B.solid(x - .24, y, z - .24, x + .24, y + h * .5, z + .24); }
  hedge(x, z, w, d, h = 1.25) { this.B.box(x, this.fl(x, z), z, w, h, d, 0x35704a, { pat: 'leaf', solid: 1, top: 0x4a8a5a, topPat: 'leaf' }); }
  plate(t, x, y, z, r) { this.B.push(x, y - .55, z, r); this.B.box(0, 0, 0, 4.4, .9, .12, WH); this.B.pop(); const [a, b] = at(x, z, r)(0, .08); this.sign(t, a, y - .29, b, r, .085, 0x9a2a20, { w: 4, emi: 0, col2: K }); }
  // the people who are up at this hour
  folk(who, name, x, z, f, lines, o = {}) { const [w, i] = who.split('/'), y = this.fl(x, z), pick = Math.floor(rnd(x * 7 + z) * 97), mask = o.mask ?? (/^(op|watcher|marg|pell|tourist|crew|scientist|soldier|teddy)$/.test(w) && rnd(x + z * 3) < .5); let k = 0; const n = this.W.npc(w, x, y, z, f, { i: +i || 0, name, plain: o.fn || o.talk ? 0 : 1, ...o, mask, talk: async () => { if (o.fn && await o.fn(n)) return; await RH.chat(lines[k++ % lines.length].split('|').map(s => { const m = s.match(/^YOU: (.*)$/s); return m ? ['YOU', m[1]] : [s[0] === '*' ? '' : name, s.replace(/^\*/, '')]; })); if (n.J.mask && !n.J.want) { if (k > 1) { n.J.want = 2; RH.shake(.15); await RH.act(RH.DROPS[pick % RH.DROPS.length], name); } else { n.J.want = 1; await RH.act(RH.SLIPS[pick % RH.SLIPS.length], name); n.J.want = 0; } } } }); return n; }
  // the way down to a set of places, whatever's been found out so far
  way(set, o = {}) { const s = SPOT[set], y = s.y = s.y ?? Math.max(0, this.fl(s.x, s.z)); this.W.spawn('g_' + set, o.sx ?? s.x, o.sy ?? Math.max(0, this.fl(o.sx ?? s.x, o.sz ?? s.z + 1.6)), o.sz ?? s.z + 1.6, o.f ?? 0); if (!o.fall) this.W.door({ x: s.x, z: s.z, y, r: o.r || 2, label: o.label || 'DESCENDRE', fn: () => o.fn && o.fn() || RH.goDown(set) }); }
}
RH.CITY = { City, D: [], at, land, bed, floor, V, H, BLOCKS, HR, PV, SINK, SPOT };

// ---- the way things are at 2:07
RH.areas.city = {
  name: 'New Avalon', get sub() { return ['Il est 2:07. Il n’y a pas un chat', 'Population : quelques-uns', 'Jumelée avec celle d’en dessous'][Math.floor(RH.S.t) % 3]; }, free: 1,
  env: { rain: 1, sky: 1, wet: 1, ssr: 1, floor, kill: -14, near: 24, den: .0125, deep: -5, deepK: .021, inks: [0x0b0a12, 0x3f4fae, 0xf7edd6, 8.6, .13], hemi: [0x6a7ae0, 0x241a34, .13], moon: [0x90a8ff, .20], dir: [-14, 24, -13], music: 'street', cam: { out: 1, cut: 11, yaw: 0, pitch: .46, dist: 15.5, h: 1.3 } },
  goal: (S) => { const n = RH.cur(), th = n && RH.theory(n); if (!n || (n.seen && RH.proved(n))) return null; const s = spotFor(th.set); return { x: s.x, z: s.z, y: s.y ?? 0 }; },
  task(S, W) { if (W.note) return W.note; const n = RH.cur(), s = n && spotFor(RH.theory(n).set); return n && !(n.seen && RH.proved(n)) ? n.seen ? `Retourne voir ${s.n}.` : `Trouve ${s.n}.` : 'Fais un tour. Il y a toujours quelque chose.'; },
  build(B, W, S) {
    const C = new City(B, W, S); W.city = C; for (const f of RH.CITY.D) f(C); W.floorAt = floor; const big = RH.in.touch ? 150 : 190;
    W.tick((dt) => { const m = RH.me, up = clamp((m.y - 20) / 50); RH.cull(W, dt, big + up * 110); G.u.uFog.value.y = .0125 * (1 - .4 * up);
      if (m.y < -5 && !RH.going) { if (Math.hypot(m.x - SINK[0], m.z - SINK[1]) < 5) return RH.goDown('street'); }
      // the edges of town bring you back
      if (!RH.busy()) { if (RH.inTown(m.x, m.z)) { if ((W.okt = (W.okt || 0) - dt) < 0 && m.y > -3) { W.okt = .5; W.ok1 = W.ok0; W.ok0 = [m.x, m.z]; } } else { const q = W.ok1 || W.ok0 || [0, 20]; RH.scene(async () => { await RH.lids(0, 260); m.place({ x: q[0], z: q[1], y: Math.max(0, floor(...q)), face: m.face + PI }); RH.cut(); await RH.lids(1, 420); RH.ui.toast('Bizarre. Tu marchais dans l’autre sens.', 2.6); }); } }
      // the map fills in as you go
      if ((W.mt = (W.mt || 0) - dt) < 0) { W.mt = .4; const c = S.map ||= {}; c[Math.floor((m.x + 140) / 14) + '_' + Math.floor((m.z + 252) / 14)] = 1; for (const [k, s] of Object.entries(SPOT)) if (s.t && !(S.found ||= {})[k] && Math.hypot(s.x - m.x, s.z - m.z) < 13) { S.found[k] = 1; { let h = 8; for (const q of W.around(s.x, s.z)) if (Math.hypot((q.x0 + q.x1) / 2 - s.x, (q.z0 + q.z1) / 2 - s.z) < 16) h = Math.max(h, q.y1); if (m.y < 10) RH.glance(s.x, s.z, Math.min(60, h)); } RH.audio.fx('theory'); RH.ui.place(s.t, 'C’est sur ta carte'); RH.save(); } }
    });
  },
  enter(W, S) { if (!S.f.city) { S.f.city = 1; RH.scene(async () => { RH.shot = { pos: [-16, 26, 47], look: [2, -2, -6], cut: true, k: .6 }; await RH.wait(700); RH.shot = { pos: [-6, 9, 27], look: [0, 4.4, 0], k: .7 }; await RH.wait(1700); await RH.say(['', 'New Avalon. Il y a une statue au milieu. Personne ne dit où il est parti.']); }); } }
};
// ---- going down, from up here
RH.goDown = (set, sp = 'in') => {
  if (RH.going) return; const S = RH.S, l = Object.values(S.nodes).filter(n => RH.theory(n).set === set); let n = l.find(q => q.id === S.cur) || l.filter(q => !q.seen).pop() || l.filter(q => RH.proved(q) < 3).pop() || l[l.length - 1];
  // nobody's written about this one yet: you're the first
  if (!n) { const T = RH.story.T, used = new Set(Object.values(S.nodes).map(q => q.k)), k = Object.keys(T).find(q => T[q].set === set && !T[q].hid && !used.has(q)); if (!k) return RH.ui.toast('C’est fermé. En général, ça veut dire que c’est vrai.'); n = RH.addNode({ k, d: 1 + Math.min(6, RH.truths() >> 1), how: 'found' }); S.f.finds = (S.f.finds || 0) + 1; setTimeout(() => RH.ui.toast('Personne n’a encore posté là-dessus. Tu es le premier.', 4), sp === 'hid' ? 18000 : 5200); }
  S.cur = n.id; RH.save(); return RH.go(n.id, sp, { slow: !n.seen });
};
// off the edge: it comes out wherever you're up to
RH.fallIn = () => RH.go('city', 'square');
})();
