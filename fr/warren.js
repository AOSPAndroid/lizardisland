// Under the city there are floors, and the floors have plans: rooms off halls, stairs up, stairs down, ladders where there
// shouldn't be ladders, a pit in the middle of it, and always another way round. Every place is laid out here.
// Somewhere that isn't under the city draws its own map instead: SET.x.map = (s) => { ... }, and gets handed a Site.
(() => {
const T = THREE, G = RH.gfx, P = RH.props, { clamp, rnd } = RH, PI = Math.PI, K = 0x17151c, WH = 0xf5ecd9, Y = 0xf2c230, { Bay, OBS, BAYS, ODDS } = RH, SET = RH.SET;

// ================= a Site: everything a place has to have, wherever you'd like to put it
class Site {
  constructor(B, W, S, d) { Object.assign(this, { B, W, S, V: W.V, n: d.node, th: d.th, t: d.look, id: d.id, d }); this.r = RH.rng('site' + d.id + (d.node.k || d.node.seed)); W.spots = []; W.save = S; W.nodeId = d.id; W.slick = d.look.slick; W.site = this; W.lamps ||= []; W.hides ||= []; W.phones ||= []; W.signs ||= []; const l = [...(d.look.folk || [])]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } this.crowd = W.crowd = l; }
  // a little space of its own: draw round nought inside fn, and things land at x, y, z, turned by ry
  bay(x, y, z, w, fn) { const b = new Bay(this.B, this.W, x, w, { look: { ...this.t, rail: 0 }, depth: this.n.d }, this.r, y, z); b.n = this.n; b.th = this.th; b.plan = 1; b.open(); fn(b); b.shut(); return b; }
  light(x, y, z, col, int = 1.8, range = 9, o = {}) { return this.W.light({ x, y, z, col, int, range, ...o }); }
  spawn(x, y, z, face = 0, name = 'in') { this.W.spawn(name, x, y, z, face); }
  // give it every good place for a piece of evidence ([x, y, z, ry]); it picks three, and always the same three for the same theory
  evidence(list) { const r = RH.rng('ev' + this.id + (this.n.k || this.n.seed)), l = [...list], far = []; for (let i = 0; i < 3 && l.length; i++) { let q = Math.floor(r() * l.length); if (far.length) q = l.map((p, j) => [Math.min(...far.map(f => Math.hypot(f[0] - p[0], f[2] - p[2]))) * (.7 + r() * .6), j]).sort((a, b) => b[0] - a[0])[0][1]; const p = l.splice(q, 1)[0]; far.push(p); this.ev(i, ...p); } return l; }
  ev(i, x, y, z, ry = 0) { if (RH.TRAIL.has(this.n, i)) return {}; const { B, W } = this, [k] = this.th.ev[i], b = { light: (o) => W.light({ ...o, x: x + (o.x || 0) * Math.cos(ry) + (o.z || 0) * Math.sin(ry), y: y + (o.y ?? 3), z: z - (o.x || 0) * Math.sin(ry) + (o.z || 0) * Math.cos(ry) }), part: (fn, mat) => { const m = W.part(fn, mat), h = new T.Group(); W.root.remove(m); h.position.set(x, y, z); h.rotation.y = ry; h.add(m); W.root.add(h); return m; }, tick: (f) => W.tick(f), W, B, r: this.r }; B.push(x, y, z, ry); const p = (RH.PROP[k] || RH.PROP.card)(B, b, {}) || {}; B.pop(); const h = p.h ?? .9, f = (d) => [x + Math.sin(ry) * d, z + Math.cos(ry) * d], [lx, lz] = f(1.3), [cx, cz] = f(p.z || .1), [sx, sz] = f(1.4); W.light({ x: lx, y: y + h + 1.1, z: lz, col: 0xfff0d0, int: 1.7, range: 6 }); W.clue(this.id + ':' + i, cx, y + h, cz, { size: p.s || 1, up: p.up }); W.spots[i] = { x: sx, y, z: sz }; return p; }
  // whoever will tell you it isn't true
  who(x, y, z, f = 0, o = {}) { const { W, th, n } = this, [k, name, i] = th.who; W.who = W.npc(k, x, y, z, f, { i, name, fresh: () => !n.met || (RH.proved(n) && !n.told), talk: async () => { const p = RH.proved(n); await RH.chat(p ? th.b : th.a); if (p) n.told = 1; n.met = 1; }, ...o }); return W.who; }
  // the next person off the list. or give it one: [cast, NAME, line, line]
  folk(x, y, z, f = 0, l) { if (l) this.crowd.unshift(l); let q; this.bay(0, y, 0, 1, b => { q = b.folk(x, z, f); }); return q; }
  foe(kind, x, y, z, o = {}) { const k = kind || this.t.foe || 'watcher', J = o.J || (k === 'watcher' && this.r() < .5 ? RH.masked(k, Math.floor(this.r() * 9)) : RH.cast[k](Math.floor(this.r() * 9))); return this.W.foe(k, x, y, z, { J, arrive: false, sight: 8, ...o }); }
  // the way down from here. It has a board to jump off if you leave it room
  exit(x, y, z, o = {}) { this.W.door({ x, y, z, r: o.r || 2, label: (o.label || '').replace(/(^|\. )(GO )?DEEPER$/, '') || 'SORTIR DE L’AUTRE CÔTÉ', fn: () => RH.out() }); this.W.exit = { x, y, z, to: o.to || null }; }
  home(x, y, z, o = {}) { const id = this.id, fb = o.fly; this.W.door({ x, y, z, flyb: fb ? 1 : 0, r: o.r || 1.6, label: o.label || 'RESSORTIR', fn: () => { if (fb && RH.flown()) return RH.flyHome(); const k = RH.theory(RH.S.nodes[id]).set; RH.audio.fx('hop'); RH.go('city', 'g_' + (RH.SPOT[k] && k !== 'fly' ? k : 'fly')); } }); if (o.sign !== 0) this.wayOut(x, y + (o.up || 2.9), z); }
  // green, lit, and always turned towards you. Whatever else a place does to you, it tells you where the door is
  wayOut(x, y, z) {
    const { W } = this, G = 0x9affc0, m = W.part(b => { b.box(0, 0, 0, 1.7, .44, .1, 0x12241c); b.box(0, .02, .02, 1.62, .4, .09, 0x1c3a2c); b.text('SORTIE', 0, .22, .08, .036, G, { emi: 1.9, max: 1.45 }); b.push(0, -.3, .02, 0, 1, 0, PI / 4); b.box(0, -.12, 0, .24, .24, .06, G, { emi: 1.7 }); b.pop(); }); m.castShadow = false; m.position.set(x, y, z); W.light({ x, y: y - .5, z, col: G, int: .8, range: 5 }); let t = 0;
    W.tick((dt) => { m.rotation.y = W.view.yaw; if (RH.busy() || RH.S.f.outT) return; if ((t += dt) > 16) { RH.S.f.outT = 1; RH.ui.toast(RH.S.f.phone ? 'Envie de partir ? Touche ton téléphone, puis RENTRE CHEZ TOI. Ou ressors par où tu es venu.' : 'Envie de partir ? Ressors par où tu es venu.', 5); } });
  }
  // a phone box. She always picks up
  phone(x, y, z, ry = 0) { const { B, W } = this; B.push(x, y, z, ry); B.box(0, 0, 0, 1.25, .12, 1.25, 0x2f7a72); for (const [a, b] of [[-.58, -.58], [.58, -.58], [-.58, .58], [.58, .58]]) B.box(a, 0, b, .1, 2.5, .1, 0x3a9a90); B.box(0, 2.45, 0, 1.35, .3, 1.35, 0x3a9a90); B.box(0, .1, -.55, 1.1, 2.3, .06, 0x24504c); B.box(0, 1.1, -.42, .5, .7, .2, 0x20242c); B.blob(-.12, 1.45, -.28, .1, .5, .12, 0x15151c); B.text('TÉL.', 0, 2.62, .7, .055, 0xfff2c8, { emi: 1.6 }); B.solid(-.6, 0, -.7, .6, 2.7, .5); B.pop(); const dx = x + Math.sin(ry) * 1.3, dz = z + Math.cos(ry) * 1.3; this.light(x, y + 2.2, z + .8, 0xfff0c8, 1.7, 6); W.calm.push({ x: dx, z: dz, r: 3, k: 8 }); W.door({ x: dx, y, z: dz, r: 1.5, label: 'APPELER DANA', fn: () => RH.dana() }); }
  // where the big one comes up. ry is which way it faces; you're stood in front of it, six and a half metres off, unless you say
  pit(x, y, z, o = {}) { this.W.pit = { x, y, z, ...o }; if (RH.proved(this.n) && !this.n.air) RH.hang(this.W, this.th, true); RH.TRAIL.pit(this.W, this.n); }
  hide(x, y, z, label, o = {}) { const { W } = this, h = { x, y, z, ...o }; W.hides.push(h); W.door({ x, z, y, r: o.r || 1.5, label: () => W.hid === h ? 'SORTIR' : label, fn: () => RH.police.hide(W, h) }); }
  haunt(x, y, z) { this.W.haunts.push([x, y, z]); }
  // through here to somewhere else: a set of your own, or one of the city's
  way(x, y, z, set, label, o = {}) { this.W.door({ x, y, z, r: o.r || 1.8, label, fn: () => o.fn && o.fn() || RH.goDown(set) }); }
  // floor with nothing on it: three metres clear all round. Give it eight or so, spread about. People with errands turn up on them
  nooks(l) { this.W.nooks = l.map(([x, y, z]) => ({ x0: x - 10, x1: x + 10, z0: z - 12, z1: z - 3.2, y, c: 'C', kind: 'nook' })); for (const [x, y, z] of l) this.haunt(x, y, z); }
  // one of the odd rooms (RH.ROOMS), twelve to twenty wide and nine and a half deep, open to the south. x, y, z is the bottom left of it and its middle
  odd(name, x, y, z, o = {}) { const q = RH.ROOMS.find(r => r.name === name), b = new Bay(this.B, this.W, x, q.w, { look: { ...this.t, rail: 0, h: 5.6, ...o }, depth: this.n.d }, this.r, y, z); b.n = this.n; b.th = this.th; b.plan = 1; b.C = this.city(); b.H = o.h || 5.6; b.fx0 = 0; b.fx1 = q.w; b.open(); q.f(b); b.shut(); this.B.solid(x, y - .6, z - 6, x + q.w, y + b.H, z - 4.8); return q.w; }
  // the tools the city was built with, for anywhere that wants streets and roofs. fl(x, z) is the height of the ground
  city(fl) { return this.C ||= new RH.CITY.City(this.B, this.W, this.S, fl || (() => 0)); }
}
RH.Site = Site;

// ================= rooms that haven't got anything to do with anything. js/rooms.js has most of them
const ROOMS = RH.ROOMS = RH.ROOMS || [];
// ================= bits of hall. Each is five metres wide with a back wall, and nothing in it matters
const NOOK = RH.NOOK = [
  (b) => { const B = b.B; B.box(2.5, .42, -3.9, 2.6, .1, .7, 0x8a5a34, { pat: 'plank' }); for (const s of [-1, 1]) B.box(2.5 + s, 0, -3.9, .1, .42, .5, K); B.solid(1.2, 0, -4.3, 3.8, .5, -3.6); P.plant(B, 4.3, 0, -4.2, 1.5); },
  (b) => { const B = b.B; for (const [x, z, s] of [[1.2, -4, 1.1], [2.4, -4.1, .9], [1.4, -2.8, .8]]) P.crate(B, x, 0, z, s, [0x8a6a40, 0x9a7a4a, 0x7a5a3a][Math.round(s * 10) % 3], (x - 1) * .2); if (b.C) b.C.smash(b.x + 3.8, b.y, b.z - 3.6, { s: .9 }); },
  (b) => { const B = b.B; B.box(2.5, 0, -4.4, 1.6, 2.4, .9, 0xc0503a, { solid: 1 }); B.box(2.3, .9, -3.94, .9, 1.2, .05, 0xffe9b0, { emi: 1.1 }); for (let i = 0; i < 9; i++) B.cyl(1.98 + (i % 3) * .32, 1 + Math.floor(i / 3) * .38, -3.9, .09, .24, [Y, 0x5ac0b0, 0x4a78c0][i % 3], { n: 7, emi: .5 }); B.text('SOIF', 2.5, 2.28, -3.92, .05, WH, { emi: 1.2, top: 1 }); b.glow(2.5, 1.6, -3, 0xffd8a0, 1.5, 6); b.door({ x: 2.5, z: -3, r: 1.4, label: 'ACHETER ÇA, PEU IMPORTE', fn: () => { if ((RH.S.btn || 0) < 1) return RH.ui.toast('Ça ne prend que les boutons.'); RH.coins(-1); RH.audio.fx('take'); if (Math.random() < .6) { RH.me.heal(2); RH.ui.toast('C’est de la soupe. Elle est froide. Ça aide.'); } else { RH.me.addOb(-12); RH.ui.toast('C’est une canette vide. C’est très apaisant.'); } } }); },
  (b) => { const B = b.B; B.box(2.5, 0, -4.2, 2.2, 1.15, 1.2, 0x24423e, { pat: 'metal', solid: 1 }); B.box(2.5, 1.15, -4.25, 2.3, .1, 1.25, K); b.W.site.hide(b.x + 2.5, b.y, b.z - 3, 'DANS LA POUBELLE', { in: [b.x + 2.5, b.z - 4.2] }); },
  (b) => { b.bills = 1; b.poster(1.5); b.poster(3.5); b.glow(2.5, 3, -3, undefined, 1.2, 6); },
  (b) => { const B = b.B; for (let i = 0; i < 3; i++) { B.push(1.1 + i * 1.4, 0, -4.2, (i - 1) * .2); B.box(0, .42, 0, .7, .08, .6, 0x3a6a8a); B.box(0, .5, -.28, .7, .6, .06, 0x3a6a8a); for (const s of [-1, 1]) B.box(s * .3, 0, 0, .05, .42, .5, 0x8a94a0); B.pop(); } B.solid(.6, 0, -4.6, 4.4, .5, -3.8); B.cyl(2.5, 3.1, -4.9, .5, .06, WH, { n: 18 }); B.push(2.5, 3.1, -4.86, 0, 1, PI / 2); B.cyl(0, 0, 0, .5, .06, WH, { n: 20 }); B.pop(); B.rod([2.5, 3.1, -4.76], [2.62, 3.4, -4.76], .03, K); B.rod([2.5, 3.1, -4.76], [2.86, 2.96, -4.76], .025, K); },
  (b) => { const B = b.B; P.pipe(B, [[.8, 0, -4.6], [.8, 3, -4.6], [4.2, 3, -4.6], [4.2, 5.4, -4.6]], .16, 0x7a5a44); P.pipe(B, [[1.5, 0, -4.5], [1.5, 1.8, -4.5], [5, 1.8, -4.5]], .1, 0x5a7a74); B.push(2.6, 1.8, -4.3, 0, 1, PI / 2); B.cyl(0, 0, 0, .32, .06, 0xc0402a, { n: 12, open: 1 }); B.cyl(0, 0, 0, .07, .12, K, { n: 7 }); B.pop(); }
];

// ================= the plans. Rows run north to south, and every row is a storey higher than the one below it.
// stairs, room, stairs, room, stairs, room, stairs.
//   rooms:  L where you come in   C somewhere to breathe   1 2 3 the evidence   a b c things in the way   P the pit   X somebody's   O outside
//   stairs: ^ up to the row above   l a ladder up to it   . a nook
const PLANS = [
  ['. 2 . X . 3 .', '^ a . P . C ^', '. L ^ 1 . b l'],
  ['. 1 . a . C .', '. X ^ P . 3 l', '^ L . b . 2 ^'],
  ['. C . 2 . a .', '^ P . 3 . b l', '. 1 . L ^ X .'],
  ['. X . 2 . 1 .', '. a ^ C l P .', '^ 3 . b . L ^'],
  ['. 3 . C .', '^ a l P .', '. 2 . b ^', '^ L . 1 l'],
  ['. 2 . a . P . 3 .', '^ L . 1 ^ b . C ^'],
  ['. P . 3 . X .', 'l b . 2 ^ a ^', '^ 1 . C . L .']
];
const CW = 20, SW = 5, RD = 16, ST = 3.4, H = 5.6;
const pickPlan = (n) => { const r = RH.rng('plan' + n.id + (n.k || n.seed)); let i = n.k === 'pig' ? 0 : Math.floor(r() * PLANS.length); let p = PLANS[i].map(l => l.split(' ')); if (n.k !== 'pig' && r() < .5) p = p.map(l => [...l].reverse()); return p; };
RH.PLANS = PLANS;

const wallX = (B, x0, x1, z, h, gaps, c, pat, y = 0) => { let a = x0; for (const [g0, g1, lin] of [...gaps, [x1, x1]]) { if (g0 > a + .01) { B.box((a + g0) / 2, y, z, g0 - a, h, .26, c, { pat, top: 0x14121a, topPat: 'x' }); B.solid(a, y, z - .13, g0, y + h, z + .13); } if (g1 > g0) { if (h > 2.7) { B.box((g0 + g1) / 2, y + 2.6, z, g1 - g0, h - 2.6, .26, c, { pat, top: 0x14121a, topPat: 'x' }); B.solid(g0, y + 2.6, z - .13, g1, y + h, z + .13); } for (const q of [g0, g1]) B.box(q, y, z, .14, 2.62, .36, 0x20202a); if (1) B.box((g0 + g1) / 2, y + 2.55, z, g1 - g0 + .1, .1, .36, 0x20202a); void lin; } a = g1; } };
const rail = (B, x0, x1, z, y, c, solid = 1) => { const n = Math.max(1, Math.round((x1 - x0) / 1.6)); for (let i = 0; i <= n; i++) B.box(x0 + (x1 - x0) * i / n, y, z, .07, .98, .07, c); for (const h of [.5, .95]) B.box((x0 + x1) / 2, y + h, z, x1 - x0, .06, .07, c); if (solid) B.solid(x0, y, z - .06, x1, y + 1.02, z + .06); };
const railZ = (B, x, z0, z1, y, c) => { const n = Math.max(1, Math.round((z1 - z0) / 1.6)); for (let i = 0; i <= n; i++) B.box(x, y, z0 + (z1 - z0) * i / n, .07, .98, .07, c); for (const h of [.5, .95]) B.box(x, y + h, (z0 + z1) / 2, .07, .06, z1 - z0, c); B.solid(x - .06, y, z0, x + .06, y + 1.02, z1); };

const build = (s, plan, sets, obs) => {
  const { B, W, t, r, n } = s, R = plan.length, C = (plan[0].length - 1) / 2, cx = (k) => k * (CW + SW) + SW, sx = (k) => k * (CW + SW), wide = C * (CW + SW) + SW, look = { ...t, h: H, rail: 0 }, [wc, wp] = t.wl, [fc, fp, fw] = t.fl, iron = t.arm ?? 0x3a3f58, hc = t.hall ?? fc, city = s.city(() => 0); W.cells = []; W.planR = { R, C, wide, plan };
  const mk = (x, y, z, w, l = look) => { const b = new Bay(B, W, x, w, { look: l, depth: n.d }, r, y, z); b.n = n; b.th = s.th; b.plan = 1; b.C = city; b.H = H; return b; };
  let ob = 0; const rooms = [...ROOMS].sort((a, b) => rnd(ROOMS.indexOf(a) + n.id.length * 7 + (n.d || 1) * 3.3 + (n.k || '').length) - rnd(ROOMS.indexOf(b) + n.id.length * 7 + (n.d || 1) * 3.3 + (n.k || '').length));
  for (let j = 0; j < R; j++) {
    const y = (R - 1 - j) * ST, z = j * RD, row = plan[j], low = j === R - 1, cell = (k) => row[k * 2 + 1], st = (k) => row[k * 2], void_ = (k) => /[abc]/.test(cell(k) || 'x');
    // ---- the hall along the front of it
    const hall = (x0, x1) => { B.box((x0 + x1) / 2, y - .5, z + 7.75, x1 - x0, .5, 6.5, hc, { pat: fp, topWet: fw }); B.solid(x0, y - 3, z + 4.5, x1, y, z + 11); B.box((x0 + x1) / 2, y + .005, z + 4.9, x1 - x0, .01, .16, t.lamp ?? Y, { emi: .25 }); if (low) { B.box((x0 + x1) / 2, y, z + 10.6, x1 - x0, .8, .3, wc, { pat: wp }); B.box((x0 + x1) / 2, y - 14, z + 11, x1 - x0, 14, .5, 0x24222e, { pat: 'winb' }); } };
    let a = null; const spans = []; for (let k = 0; k <= C; k++) { if (a === null) a = sx(k); if (k < C && void_(k)) { spans.push([a, cx(k)]); a = null; } } spans.push([a, wide]); for (const [x0, x1] of spans) { hall(x0, x1); if (x0 > 0) railZ(B, x0 + .1, z + 4.5, z + 10.6, y, iron); if (x1 < wide) railZ(B, x1 - .1, z + 4.5, z + 10.6, y, iron); const m = Math.max(1, Math.round((x1 - x0) / 13)); for (let i = 0; i < m; i++) { const lx = x0 + (x1 - x0) * (i + .5) / m; B.cyl(lx, y, z + 10.1, .08, 3.3, iron, { n: 6, solid: 1 }); B.box(lx, y + 3.3, z + 9.7, .3, .12, .9, iron); B.box(lx, y + 3.22, z + 9.6, .22, .08, .6, t.lamp ?? 0xffc880, { emi: 3 }); W.light({ x: lx, y: y + 3, z: z + 8.8, col: t.lamp ?? 0xffc880, int: 2, range: 11, flick: r() < .16 ? .3 : 0 }); W.cone(lx, y + .02, z + 9.3, 3.2, 1.9, t.lamp ?? 0xffc880, .14); } W.haunts.push([x0 + 1.4, y, z + 7.4], [x1 - 1.4, y, z + 7.4]); }
    B.solid(-3, -9, z - 6, 0, y + 30, z + 11); B.solid(wide, -9, z - 6, wide + 3, y + 30, z + 11); if (low) B.solid(-3, -9, z + 10.4, wide + 3, y + 30, z + 13); if (!j) B.solid(-3, -9, z - 9, wide + 3, y + 30, z - 5);
    for (const [x, q] of [[-.15, 1], [wide + .15, -1]]) { B.box(x, y - .5, z + 2.5, .3, H + .5, 17, wc, { pat: wp, top: 0x14121a, topPat: 'x' }); void q; }
    // ---- between the rooms
    for (let k = 0; k <= C; k++) {
      const x = sx(k), q = st(k), b = mk(x, y, z, SW); b.open();
      if (q === '^') { const N = 17, dz = 9.5 / N, dy = ST / N; for (let i = 0; i < N; i++) { const h = (i + 1) * dy, zz = 4.5 - (i + .5) * dz; B.box(SW / 2, 0, zz, SW - .3, h, dz + .01, wc, { pat: wp, top: fc, topPat: fp, no: 'n' }); B.box(SW / 2, h - .05, zz + dz / 2 + .01, SW - .3, .05, .04, t.lamp ?? Y, { emi: .35 }); B.solid(0, -3, zz - dz / 2, SW, h, zz + dz / 2 + .02); } B.box(SW / 2, ST - .5, -5.5, SW, .5, 1, hc, { pat: fp, topWet: fw }); B.solid(0, -3, -6, SW, ST, -5); for (const e of [.35, SW - .35]) { B.rod([e, .95, 4.4], [e, ST + .95, -5], .04, iron, { n: 5 }); } b.light({ x: SW / 2, y: ST + 2, z: 0, col: t.lamp ?? 0xffc880, int: 1.5, range: 8 }); }
      else { B.box(SW / 2, -.5, -.25, SW, .5, 9.5, fc, { pat: fp, topWet: fw }); B.solid(0, -3, -6, SW, 0, 4.6);
        if (q === 'l') { B.box(SW / 2, -.5, -5.5, SW, ST + .5, 1, wc, { pat: wp, top: hc, topPat: fp }); B.solid(0, -3, -6, SW, ST, -5); city.lad(x + SW / 2, z - 5, 0, y, ST, { into: 1.4, over: 1 }); b.light({ x: SW / 2, y: 2.6, z: -3.4, col: 0xffe0a0, int: 1.7, range: 7 }); rail(B, 0, SW / 2 - .7, -5.1, ST, iron); rail(B, SW / 2 + .7, SW, -5.1, ST, iron); }
        else { B.box(SW / 2, -.5, -5.5, SW, H + .5, 1, wc, { pat: wp, top: 0x14121a, topPat: 'x' }); B.solid(0, -3, -6, SW, H, -5); NOOK[Math.floor(r() * NOOK.length)](b); if (r() < .5) W.hides.length || 0; } }
      b.shut();
    }
    // ---- the rooms
    for (let k = 0; k < C; k++) {
      const c = cell(k), x = cx(k), kind = { L: 'land', C: 'calm', P: 'end' }[c] || (/[123]/.test(c) ? 'set' : /[abc]/.test(c) ? obs[ob % obs.length] : 'room'); W.cells.push({ x0: x, z0: z - 5, x1: x + CW, z1: z + 4.5, y, c, kind });
      const sides = (gap) => { for (const [X, q] of [[x + .15, st(k)], [x + CW - .15, st(k + 1)]]) { const g = gap && q !== '^' && r() < .6 ? [[z + .6, z + 3.4]] : []; P.wall(B, X, z - 5, z + 4.5, H, g, wc, wp, y, 0); } };
      const front = (m) => { if (m === 'door') { const w = 1.7 + r() * .7, g = x + 5 + r() * (CW - 10); wallX(B, x, x + CW, z + 4.45, 1.25, [[g - w, g + w]], wc, wp, y); } else if (m === 'low') { const g = x + 4 + r() * (CW - 8); B.box((x + g - 2) / 2, y, z + 4.45, g - 2 - x, 1.05, .3, wc, { pat: wp, solid: 1 }); B.box((x + CW + g + 2) / 2, y, z + 4.45, x + CW - g - 2, 1.05, .3, wc, { pat: wp, solid: 1 }); } else if (m === 'arch') { for (const e of [x + .5, x + CW - .5]) B.box(e, y, z + 4.45, 1, 4.2, .4, wc, { pat: wp, solid: 1 }); B.box(x + CW / 2, y + 3.5, z + 4.45, CW, .7, .4, wc, { pat: wp }); } };
      if (c === 'P') { // the pit
        const px = x + CW / 2; for (const X of [x + .15, x + CW - .15]) { B.box(X, y - 34, z - .25, .3, 34, 9.5, 0x3a3f58, { pat: 'winb' }); railZ(B, X, z - 5, z + 4.5, y, iron); } B.box(px, y - 34, z - 5.3, CW, 34 + (j ? ST : H), .6, 0x3a3f58, { pat: 'win' }); if (j) { B.solid(x, y - 9, z - 6, x + CW, y + ST, z - 5); rail(B, x, x + CW, z - 5.1, y + ST, iron); } for (let i = 0; i < 5; i++) B.box(px, y - 6 - i * 6, z - .25, CW - .1, .3, 9.4, 0, { no: 'nsewud' }); rail(B, x, px - 2.2, z + 4.5, y, iron); rail(B, px + 2.2, x + CW, z + 4.5, y, iron);
        B.box(px, y - .1, z + 3.2, 1.8, .24, 4.6, Y, { pat: 'plank' }); B.box(px, y - .16, z + 1.1, 1.9, .16, .5, 0xe07a2a); B.solid(px - .9, y - .5, z + .9, px + .9, y + .14, z + 5.4); for (const q of [-1, 1]) B.rod([px + q * .95, y, z + 5.2], [px + q * .95, y + 1.3, z + 4.6], .05, WH); B.push(px - 5, y, z + 5.2, 0); for (const q of [-1, 1]) B.box(q * 1.15, 0, 0, .12, 2.6, .12, 0x20242c); B.box(0, 1.3, .05, 2.7, 1.3, .1, Y); B.text('SORTIE', 0, 2.46, .12, .1, K, { emi: 0, th: .02, top: 1 }); B.text('AILLEURS', 0, 1.72, .12, .034, 0xb03020, { emi: 0, th: .02, top: 1 }); B.pop();
        W.light({ x: px, y: y + 3, z: z + 6, col: 0xffe0a0, int: 2, range: 9 }); W.light({ x: px, y: y - 5, z: z, col: t.sign ?? 0x7ab0ff, int: 2.6, range: 16 }); W.door({ x: px, y: y + .14, z: z + 2.6, r: 2, label: 'SORTIR DE L’AUTRE CÔTÉ', fn: () => RH.out() }); W.exit = { x: px, y: y, z: z + 3.4, to: { x: px, y: y - 12, z: z - 1.6 } }; s.pit(px, y - 1.5, z - .3, { s: .74, stage: { x: px + 3.4, y, z: z + 6.6 } });
        const b = mk(x, y, z + 7.2, CW); b.open(); b.folk(3, 1, .4); b.shut();
      } else if (/[abc]/.test(c)) { // something in the way
        const q = OBS[obs[ob++ % obs.length]], w = Math.min(q.w, CW), p = (CW - w) / 2, b = mk(x + p, y, z, w, { ...look, rail: t.rail }); b.plan = 0; b.t.gap = null; b.open(); q.f(b); b.shut(); if (p > .1) for (const [X0, X1] of [[x, x + p], [x + CW - p, x + CW]]) { B.box((X0 + X1) / 2, y - .5, z - .25, X1 - X0, .5, 9.5, fc, { pat: fp, topWet: fw }); B.solid(X0, y - 3, z - 6, X1, y, z + 5); B.box((X0 + X1) / 2, y - .5, z - 5.5, X1 - X0, H + .5, 1, wc, { pat: wp, ao: .8 }); }
        B.solid(x, y - 9, z - 6, x + CW, y + H, z - 5 + .25); B.solid(x, y - 9, z + 4.35, x + CW, y + 9, z + 5); if (low) B.box(x + CW / 2, y - 14, z + 11, CW, 14, .5, 0x24222e, { pat: 'winb' }); else B.box(x + CW / 2, y - ST - .5, z + 10.5, CW, H - .4, 1, wc, { pat: wp, top: 0x14121a, topPat: 'x' });
      } else {
        let f, w, e; if (c === 'L') { f = BAYS.land.f; w = 13; } else if (c === 'C') { f = BAYS.calm.f; w = 12; } else if (/[123]/.test(c)) { e = +c - 1; const q = sets[e]; f = q.f; w = q.w; } else { const q = rooms.pop() || { w: 12, f: (b) => { b.floor().wall(); b.glow(6, 3, -1); } }; f = q.f; w = q.w; W.cells[W.cells.length - 1].name = q.name; }
        const q = e !== undefined ? sets[e] : null, l = q && q.of && q.of !== t ? { ...look, ...q.of, h: H, rail: 0, back: null, open: 0 } : look, p = Math.max(0, (CW - w) / 2), b = mk(x + p, y, z, w, l); b.fx0 = -p; b.fx1 = w + p; b.bills = c !== 'L' && c !== 'C'; if (e !== undefined) { b.e = s.th.ev[e]; b.ei = e; } b.open(); f(b); if (e !== undefined && !W.spots[e]) b.ev(w / 2, 0, -2); b.shut(); B.solid(x, y - 3, z - 6, x + CW, y + H, z - 5 + .2); sides(1); front(c === 'L' ? 'arch' : c === 'X' ? 'door' : c === 'C' ? 'low' : ['open', 'door', 'arch', 'low', 'door'][Math.floor(r() * 5)]);
      }
      W.trigger(x, z - 5, x + CW, z + 11, () => { const q = W.cells.find(q => q.x0 === x && q.y === y); if (q) { q.seen = 1; (n.map ||= {})[k + '_' + j] = 1; } if (!void_(k)) W.wakeAt = { x: x + CW / 2, y, z: z + 7.4, face: PI }; }, { again: 1, y0: y - .5, y1: y + 6 });
    }
  }
  // the ones left over go and stand about, and somebody walks up and down
  for (let i = 0; i < 3 && W.crowd.length; i++) { const q = W.cells.filter(c => !/[abcP]/.test(c.c)); let c, X, Z, k = 0; do { c = q[Math.floor(r() * q.length)]; X = c.x0 + 2 + r() * (CW - 4); Z = c.z1 + 2.6 + r() * 2.4; } while (!B.solids.some(q => X > q.x0 && X < q.x1 && Z > q.z0 && Z < q.z1 && Math.abs(q.y1 - c.y) < .4) && ++k < 9); if (k < 9) s.folk(X, c.y, Z, (r() - .5) * 3); }
  const lanes = W.cells.filter(c => c.c !== 'L' && !/[abc]/.test(c.c)); for (let i = 0; i < Math.min(3, 1 + ((n.d || 1) >> 1)); i++) { const c = lanes[Math.floor(r() * lanes.length)], x0 = c.x0 + 1, x1 = c.x1 - 1, zz = c.z1 + 3; s.foe(null, c.x0 + CW / 2, c.y, zz, { sight: 7, idle: (f, dt) => { f.dirx ||= 1; if (f.x > x1) f.dirx = -1; if (f.x < x0) f.dirx = 1; const a = Math.atan2(f.dirx * 3, zz - f.z); f.face += RH.ang(f.face, a) * Math.min(1, dt * 3); return 1.2; } }); }
};

// ================= standing in for the old strip
const strip = RH.place;
const near2 = (n, S, W, id) => { const m = RH.me, l = (W.spots || []).map((p, i) => p && ({ ...p, i })).filter(p => p && !S.clues[id + ':' + p.i]).sort((a, b) => (Math.hypot(a.x - m.x, a.z - m.z) + Math.abs(a.y - m.y) * 3) - (Math.hypot(b.x - m.x, b.z - m.z) + Math.abs(b.y - m.y) * 3)); return RH.proved(n) ? W.exit && { ...W.exit } : l[0] || null; };
RH.place = (id) => {
  const d = strip(id); if (!d || id === 'title') return d; const t = d.look, n = d.node, custom = !!t.map; if (t.open && !custom) return d;
  const env = { ...d.env, R: 0, floor: -999 }; if (custom) Object.assign(env, { kill: -30, deep: -99 }, t.env, { R: 0, cam: { out: 1, cut: 11, yaw: 0, pitch: .46, dist: 15.5, h: 1.3, ...(t.env || {}).cam } }); else Object.assign(env, { kill: -16, deep: -4, deepK: .09, near: Math.max(24, (t.env || {}).near || 0), den: Math.min(.022, (t.env || {}).den || .022), hemi: (h => [h[0], h[1], h[2] * (t.drk ? .6 : .2)])((t.env || {}).hemi || [0x7f92c8, 0x2a2230, .34]), moon: (h => [h[0], h[1] * (t.drk ? .6 : .25)])((t.env || {}).moon || [0xa8bcff, .3]), inks: (k => [k[0], k[1], k[2], k[3] * (t.drk ? .92 : .78), (k[4] ?? .4) * .62])((t.env || {}).inks || d.env.inks || [0x14161f, 0x4aa8a0, 0xf2f0e0, 9, .3]), dir: (t.env || {}).dir || [-11, 26, 15], cam: { out: 1, cut: 17, yaw: 0, pitch: .58, dist: 16.5, h: 1.2 } });
  const o = Object.create(Object.getPrototypeOf(d), Object.getOwnPropertyDescriptors(d)); Object.assign(o, { env, free: 1, plan: custom ? 0 : 1, inside: custom ? t.inside : 0, tot: 0, R: 0, set: d.th.set, goal: (S, W) => near2(n, S, W, id),
    build(B, W, S) {
      const s = new Site(B, W, S, d); W.allyou = d.odd.includes('you');
      if (custom) { t.map(s); W.lamps ||= []; W.signs ||= []; if (!t.inside) W.tick((dt) => RH.cull(W, dt, t.big || 125)); } else { const { l } = RH.planOf(n, d.th), sets = [0, 1, 2].map(e => l.find(q => q[1] === e)[0]), names = Object.keys(OBS), ob = l.map(([q]) => names.find(k => OBS[k] === q)).filter(k => k && k !== 'boulder'); for (const k of ['gap', 'gate', 'beams', 'climb']) if (ob.length < 4 && !ob.includes(k)) ob.push(k); if (RH.PLAN && RH.PLAN[d.th.set]) RH.PLAN[d.th.set](new RH.Kit(s, sets, ob)); else build(s, pickPlan(n), sets, ob); if (RH.shutIn) RH.shutIn(B, W, n, d); }
      for (const k of d.odd) ODDS[k][1](W);
    },
    enter(W, S) { void S; if (t.enter) t.enter(W, n); if (n.seen) return; n.seen = 1; RH.save(); if (custom && t.intro) return t.intro(W, n); if (custom) return; if (W.intro) return RH.scene(async () => { for (const [i, q] of W.intro.entries()) { RH.shot = { ...q, cut: true, k: 1 }; await RH.wait(i ? 1500 : 1200); } }); const { R, wide } = W.planR, h = R * RD, m = RH.me; RH.scene(async () => { RH.shot = { pos: [wide / 2 + (m.x < wide / 2 ? 16 : -16), 30 + R * 4, h + 20], look: [wide / 2, 3, h / 2 - 6], cut: true, k: 2, fov: 46 }; await RH.wait(900); RH.shot = { pos: [(wide / 2 + m.x) / 2, 24, h * .75 + 14], look: [(wide / 2 + m.x) / 2, 3, h * .5 - 4], k: .8, fov: 44 }; await RH.wait(1700); }); }
  }); return o;
};
})();
