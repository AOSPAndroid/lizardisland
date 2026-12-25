// Indoors. Most of the doors in New Avalon open. That isn't the same as being let in.
(() => {
const T = THREE, G = RH.gfx, P = RH.props, { rnd, clamp, ang, damp } = RH, { City, D, PV, SPOT, at } = RH.CITY, PI = Math.PI, K = 0x17151c, IR = 0x20242c, WH = 0xf5ecd9, Y = 0xf2c230, R = 0xd0503c, WD = 0x6a4630, DARK = { top: 0x14121a, topPat: 'x' }, fx = (n) => RH.audio.fx(n), NIL = {};
const say = (l, who = '') => l.split('|').map(s => { const m = s.match(/^([^a-z:*]{2,30}): ([^]*)$/); return s[0] === '*' ? ['', s.slice(1)] : m ? [m[1], m[2]] : [who, s]; }), tell = (l, who) => RH.chat(say(l, who)), toast = (s, t = 3) => RH.ui.toast(s, t), f = () => RH.S.f;
// have you got your back to it?
const back = (x, z, k = .2) => { const m = RH.me; return Math.cos(ang(m.face, Math.atan2(x - m.x, z - m.z))) < k; };

class Rm {
  constructor(id, B, W, S, o) { Object.assign(this, { id, B, W, S, V: W.V, C: new City(B, W, S, () => 0), wc: 0x5a4a50, wp: 'plank', fc: 0x6a5a50, fp: 'wood', iron: IR, lc: 0xffc880, tr: 0x2a2028, n: S.f['in_' + id] || 0, t: RH.truths(), ups: [] }, o.pal); W.tick(() => { const m = RH.me; for (const n of W.npcs) if (!n.gone) n.on = !(n.y > m.y + 1.6 && n.z > m.z - .5); for (const u of this.ups) u.m.visible = !(u.y > m.y + 1.6 && u.z > m.z - .5); }); }
  // ---- floors, walls, ways through
  slab(x0, z0, x1, z1, y = 0, o = NIL) { const h = o.th || .3; this.B.box((x0 + x1) / 2, y - h, (z0 + z1) / 2, x1 - x0, h, z1 - z0, o.side ?? this.tr, { top: o.c ?? this.fc, topPat: o.p ?? this.fp, topWet: o.wet ?? 0, ao: .6 }); return this.B.solid(x0, y - h, z0, x1, y, z1); }
  box(x0, y0, z0, x1, y1, z1, c, o) { this.B.box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, c, { solid: 1, ...o }); return this; }
  shut(x0, z0, x1, z1, y0 = -9, y1 = 30) { return this.B.solid(x0, y0, z0, x1, y1, z1); }
  // a wall. gaps: [from, to, how high, what's in it]
  wall(ax, c, a, b, y, h, gaps = [], o = NIL) {
    const t = o.t || .24, put = (p, q, y0, y1, no) => { if (q - p < .02 || y1 - y0 < .02) return; const m = (p + q) / 2, l = q - p; if (ax) this.B.box(m, y0, c, l, y1 - y0, t, o.c ?? this.wc, { pat: o.p ?? this.wp, ...DARK, solid: no ? 0 : 1, ao: .7 }); else this.B.box(c, y0, m, t, y1 - y0, l, o.c ?? this.wc, { pat: o.p ?? this.wp, ...DARK, solid: no ? 0 : 1, ao: .7 }); };
    let p = a; for (const [g0, g1, gh = 2.3] of [...gaps].sort((i, j) => i[0] - j[0])) { put(p, g0, y, y + h); put(g0, g1, y + gh, y + h); const tr = o.trim ?? this.tr; for (const e of [g0, g1]) ax ? this.B.box(e, y, c, .12, gh, t + .1, tr) : this.B.box(c, y, e, t + .1, gh, .12, tr); if (gh < h - .05) ax ? this.B.box((g0 + g1) / 2, y + gh - .06, c, g1 - g0, .12, t + .1, tr) : this.B.box(c, y + gh - .06, (g0 + g1) / 2, t + .1, .12, g1 - g0, tr); p = g1; } put(p, b, y, y + h);
    if (o.dado) { let q = a; for (const [g0, g1] of [...gaps, [b, b]].sort((i, j) => i[0] - j[0])) { if (g0 - q > .1) ax ? this.B.box((q + g0) / 2, y, c, g0 - q, .95, t + .06, o.dado, { pat: o.dp || 'plank' }) : this.B.box(c, y, (q + g0) / 2, t + .06, .95, g0 - q, o.dado, { pat: o.dp || 'plank' }); q = g1; } } return this;
  }
  wx(z, x0, x1, y, h, gaps, o) { return this.wall(1, z, x0, x1, y, h, gaps, o); }
  wz(x, z0, z1, y, h, gaps, o) { return this.wall(0, x, z0, z1, y, h, gaps, o); }
  // four walls and a floor, with the near one taken off so somebody can watch
  room(x0, z0, x1, z1, y, h, o = NIL) {
    if (o.floor !== 0) this.slab(x0, z0, x1, z1, y, o.floor); const w = o.wall; if (o.n !== 0) this.wx(z0, x0 - .12, x1 + .12, y, h, o.n, w); if (o.w !== 0) this.wz(x0, z0, z1, y, h, o.w, w); if (o.e !== 0) this.wz(x1, z0, z1, y, h, o.e, w);
    if (o.s !== 0) { this.B.box((x0 + x1) / 2, y - .3, z1 + .08, x1 - x0 + .24, .42, .16, this.tr); this.shut(x0, z1, x1, z1 + .3, y - .3, y + h); } return this;
  }
  stair(x, z, w, dir, y0, y1, run, o = NIL) {
    const rise = y1 - y0, n = Math.ceil(rise / .22), dx = { e: 1, w: -1 }[dir] || 0, dz = { s: 1, n: -1 }[dir] || 0, d = run / n, c = o.c ?? this.wc, B = this.B, so = (a, b, p, q, s0, s1) => B.solid(x + dx * a + (dz ? s0 : 0), p, z + dz * a + (dx ? s0 : 0), x + dx * b + (dz ? s1 : 0), q, z + dz * b + (dx ? s1 : 0));
    for (let i = 0; i < n; i++) { const h = (i + 1) / n * rise, a = i * d, m = a + d / 2, l = d + .01; B.box(x + dx * m, o.open ? y0 + h - .12 : y0, z + dz * m, dx ? l : w, o.open ? .12 : h, dz ? l : w, c, { pat: o.p ?? this.wp, top: o.top ?? this.fc, topPat: o.tp ?? this.fp }); B.box(x + dx * a, y0 + h - .05, z + dz * a, dx ? .05 : w - .1, .05, dz ? .05 : w - .1, o.lip ?? this.lc, { emi: .25 }); so(a, a + d, o.open ? y0 + h - .3 : y0 - .3, y0 + h, -w / 2, w / 2); }
    const at0 = (a, y, q) => [x + dx * a + (dz ? q : 0), y, z + dz * a + (dx ? q : 0)]; for (const q of o.rail === 0 ? [] : o.rail ? [o.rail * w / 2] : [-w / 2, w / 2]) { const rc = o.rc ?? this.iron; B.rod(at0(0, y0 + .95, q), at0(run, y1 + .95, q), .05, rc); if (o.open) B.rod(at0(0, y0, q), at0(run, y1, q), .09, rc, { n: 4 }); for (let i = 0; i <= 4; i++) B.rod(at0(run * i / 4, y0 + rise * i / 4, q), at0(run * i / 4, y0 + rise * i / 4 + .95, q), .035, rc, { n: 4 }); const m = Math.ceil(run / 1.2); for (let i = 0; i < m; i++) so(run * i / m, run * (i + 1) / m, y0 + rise * i / m, y0 + rise * (i + 1) / m + .95, q - .05, q + .05); } return this;
  }
  rail(x0, z0, x1, z1, y, o = NIL) {
    const B = this.B, c = o.c ?? this.iron, l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 1.5)), al = Math.abs(x1 - x0) > Math.abs(z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, bar = (h, t, q, e) => B.box(mx, y + h, mz, al ? l : t, t, al ? t : l, q, { emi: e || 0 }); for (let i = 0; i <= n; i++) B.box(x0 + (x1 - x0) * i / n, y, z0 + (z1 - z0) * i / n, .07, .95, .07, c);
    bar(.92, .08, o.c2 ?? c, o.emi); if (o.glass) B.box(mx, y + .1, mz, al ? l : .03, .05, al ? .03 : l, o.glass, { emi: .6 }); else { bar(.3, .04, c); bar(.6, .04, c); } B.solid(Math.min(x0, x1) - .06, y, Math.min(z0, z1) - .06, Math.max(x0, x1) + .06, y + 1.02, Math.max(z0, z1) + .06); return this;
  }
  // ---- light. Not much of it
  light(x, y, z, c = this.lc, i = 1.8, r = 8, o) { return this.W.light({ x, y, z, col: c, int: i, range: r, ...o }); }
  pend(x, y, z, o = NIL) { const B = this.B, c = o.c ?? this.lc, h = o.h ?? 2.5, r = o.r ?? .34; B.rod([x, y + h + .3, z], [x, y + h + (o.wire ?? 1.6), z], .018, K, { n: 3 }); B.cyl(x, y + h, z, r, .3, o.sh ?? 0x2a3a3a, { n: 10, taper: .35 }); B.blob(x, y + h - .02, z, r * .9, .16, r * .9, c, { e: 1, emi: 2.4, u: 8, v: 4 }); if (o.cone !== 0) this.ups.push({ m: this.W.cone(x, y, z, h, o.w ?? 1.5, c, o.k ?? .13), y, z }); return o.off ? null : this.light(x, y + h - .5, z, c, o.i ?? 2, o.g ?? 7.5, o); }
  strip(x, y, z, w, c = 0xd8f0e8, o = NIL) { P.strip(this.B, this.W, x, y, z, w, c, o); return this; }
  // ---- things on walls
  text(s, x, y, z, w, h, c = WH, o = NIL) { const B = this.B; B.push(x, y, z, o.r || 0); B.text(s, 0, 0, 0, Math.min(w / B.measure(s), h / 8), c, { emi: o.emi ?? .5 }); B.pop(); return this; }
  board(l, x, y, z, w, h, o = NIL) { const B = this.B, a = [l].flat(), q = h / a.length; B.push(x, y, z, o.r || 0); B.solid(-w / 2, 0, -.04, w / 2, h, .1); B.box(0, 0, 0, w, h, .06, o.bg ?? 0x17242a, { emi: o.be || 0 }); if (o.fr !== undefined) { for (const s of [0, h]) B.box(0, s - .05, .02, w + .16, .1, .1, o.fr); for (const s of [-1, 1]) B.box(s * w / 2, 0, .02, .1, h, .1, o.fr); } a.forEach((t, i) => B.text(t, 0, h - q * (i + .5), .05, Math.min(w * .88 / B.measure(t), q * .72 / 7), o.c ?? WH, { emi: o.emi ?? .5 })); B.pop(); return this; }
  // only there if you're looking for it
  seen(s, x, y, z, w, h, c = 0xff5a4a, r = 0, o = NIL) { const V = this.V; if (o.free) V.push(x, y, z, r); else { this.B.push(x, y, z, r); this.B.solid(-w / 2, -h / 2, -.1, w / 2, h / 2, .04); this.B.pop(); V.push(x, y, z, r); } V.text(s, 0, 0, 0, Math.min(w / V.measure(s), h / 8), c, { emi: 2.2 }); V.pop(); return this; }
  // it's 2:07. It's getting earlier
  clock(x, y, z, s = .5, r = 0) { const B = this.B; B.push(x, y, z, r); B.solid(-s, -s, -.04, s, s, .12); B.push(0, 0, 0, 0, 1, PI / 2); B.cyl(0, 0, 0, s, .08, this.tr, { n: 18 }); B.cyl(0, .05, 0, s * .88, .06, WH, { n: 18, emi: .35 }); B.pop(); const hand = (a, l, w) => { B.push(0, 0, .12, 0, 1, 0, -a); B.box(0, -.04, 0, w, l, .02, K); B.pop(); }; hand((2 + 7 / 60) / 12 * 2 * PI, s * .5, .07); hand(7 / 60 * 2 * PI, s * .76, .045); B.pop(); const m = this.W.part(b => { b.box(0, -s * .15, 0, .025, s * .95, .02, R, { emi: .6 }); }); m.position.set(x + Math.sin(r) * .15, y, z + Math.cos(r) * .15); let q = 0; this.W.tick((dt, t) => { const v = Math.floor(t); if (v !== q) { q = v; m.rotation.set(0, r, v * PI / 30); } }); return this; }
  // ---- things on floors
  crate(x, y, z, s = .9, c = 0x7a5a3a, r = 0) { P.crate(this.B, x, y, z, s, c, r); return this; }
  table(x, y, z, w, d, c = WD, o = NIL) { const B = this.B, h = o.h ?? .75; B.box(x, y + h - .07, z, w, .07, d, c, { pat: o.p || 'plank' }); if (o.leg) B.cyl(x, y, z, .07, h, this.iron, { n: 6 }); else for (const s of [-1, 1]) for (const q of [-1, 1]) B.box(x + s * (w / 2 - .08), y, z + q * (d / 2 - .08), .07, h - .07, .07, o.lc ?? this.iron); B.solid(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2); return this; }
  chair(x, y, z, r = 0, c = 0x7a3a30) { const B = this.B; B.push(x, y, z, r); B.box(0, .42, 0, .44, .06, .44, c); B.box(0, .48, -.2, .44, .5, .05, c); for (const s of [-1, 1]) for (const q of [-1, 1]) B.box(s * .18, 0, q * .18, .04, .42, .04, this.iron); B.pop(); return this; }
  stool(x, y, z, c = R) { this.B.cyl(x, y, z, .05, .6, this.iron, { n: 6 }); this.B.cyl(x, y + .6, z, .22, .1, c, { n: 10 }); return this; }
  shelf(x, y, z, w, h, d, c, fill, r = 0) { const B = this.B, n = Math.max(2, Math.round(h / .5)); B.push(x, y, z, r); for (const s of [-1, 1]) B.box(s * (w / 2 - .03), 0, 0, .06, h, d, c); B.box(0, 0, -d / 2 + .02, w, h, .04, c, { pat: 'plank' }); for (let i = 0; i <= n; i++) B.box(0, (h - .05) * i / n, 0, w, .05, d, c); if (fill) for (let i = 0; i < n; i++) { let X = -w / 2 + .1, k = 0; while (X < w / 2 - .12) { const v = rnd(x * 7 + z * 3 + y + i * 5.1 + k++ * 1.7), q = .05 + v * .09; if (v > .12) B.box(X + q / 2, (h - .05) * i / n + .05, .02, q * .9, (h / n - .1) * (.62 + .3 * rnd(v * 99)), d * .7, fill[Math.floor(rnd(v * 31) * fill.length)], { no: 'nd' }); X += q; } } B.solid(-w / 2, 0, -d / 2, w / 2, h, d / 2); B.pop(); return this; }
  rug(x, z, w, d, c, y = 0, c2) { this.B.box(x, y, z, w, .015, d, c, { pat: 'carpet', no: 'd' }); if (c2) for (const s of [-1, 1]) this.B.box(x, y + .004, z + s * (d / 2 - .12), w - .2, .015, .08, c2, { no: 'd' }); return this; }
  // a door you can see. r: the way it faces. Gives back where you stand
  leaf(x, y, z, r, c = 0x4a3028, o = NIL) { const B = this.B, w = o.w ?? 1.1, h = o.h ?? 2.15; B.push(x, y, z, r); B.solid(-w / 2 - .12, 0, -.1, w / 2 + .12, h + .5, .12); B.box(0, 0, 0, w + .24, h + .12, .16, o.fr ?? this.tr); B.box(0, 0, .07, w, h, .08, c, { pat: 'plank' }); if (o.lit) B.box(0, h * .5, .12, w * .6, h * .34, .02, o.lit, { emi: .9 }); B.blob(w * .38, h * .46, .15, .08, .08, .08, Y, { e: 1, u: 6, v: 4 }); if (o.sign) B.text(o.sign, 0, h + .3, .12, Math.min(1.5 / B.measure(o.sign), .034), o.sc ?? 0x9affc0, { emi: 1.6 }); B.pop(); return at(x, z, r)(0, .75); }
  door(x, y, z, r, label, to, o = NIL) { const [a, b] = this.leaf(x, y, z, r, o.c, o); if (o.sp) this.W.spawn(o.sp, a, y, b, r); return this.W.door({ x: a, y, z: b, r: 1.25, label, ...(typeof to === 'function' ? { fn: to } : { to }), ...o.d }); }
  // the way out, and where you come in
  out(x, y, z, r, o = NIL) { const [a, b] = this.leaf(x, y, z, r, o.c ?? this.tr, { lit: 0x7fa0d8, sign: o.sign ?? 'SORTIE', ...o }), id = this.id; this.W.spawn('in', a, y, b, r); this.light(a, y + 1.9, b, 0x8fb0ff, .9, 4.5); this.W.door({ x: a, y, z: b, r: 1.3, label: 'SORTIR', fn: o.fn || (() => RH.go('city', 'in_' + id)) }); return this; }
  // the way out's behind you, where the wall isn't
  mat(x, y, z, o = NIL) { const id = this.id, B = this.B; B.box(x, y, z - .5, 1.5, .02, .8, o.c ?? 0x2f6a5a, { pat: 'carpet' }); B.push(x, y + .03, z - .5, 0, 1, -PI / 2); B.text(o.t ?? 'ALLEZ-VOUS-EN', 0, 0, 0, Math.min(1.2 / B.measure(o.t ?? 'ALLEZ-VOUS-EN'), .05), 0xf5ecd9, { emi: .4 }); B.pop(); this.W.spawn('in', x, y, z - .9, PI); this.light(x, y + 1.7, z - .4, 0x8fb0ff, 1.1, 5); this.W.door({ x, y, z: z - .5, r: 1.2, label: 'SORTIR', fn: o.fn || (() => RH.go('city', 'in_' + id)) }); return this; }
  // ---- people, and the rest
  folk(who, name, x, y, z, face, lines, o = NIL) { this.C.fl = () => y; const n = this.C.folk(who, name, x, z, face, lines, { mask: 0, ...o }); n.y = y; return n; }
  // once each. id goes in the save
  loot(id, x, y, z, label, n, msg, o = NIL) { const k = 'in_' + id, S = this.S; if (o.g !== 0 && !S.f[k]) { const m = this.W.part(b => b.blob(0, 0, 0, .13, .13, .13, Y, { e: 1, emi: 1.6, u: 6, v: 4 })); m.position.set(...(o.g || [x, y + .9, z])); this.W.tick((dt, t) => { m.visible = !S.f[k] && Math.sin(t * 3 + x) > -.6; }); } return this.W.door({ x, y, z, r: 1.35, label, when: () => !S.f[k] && (!o.when || o.when(S)), fn: () => RH.scene(async () => { if (o.ask) { const i = await RH.ui.ask(o.ask[0], o.ask[1], o.ask[2]); if (i) return; } S.f[k] = 1; if (n) RH.coins(n); if (msg) await tell(msg); if (n) toast(n === 1 ? 'Un bouton.' : `${n} boutons.`, 1.8); if (o.w) RH.take(o.w === 1 ? RH.unfound() : o.w); if (o.ob) RH.me.addOb(o.ob); if (o.fn) await o.fn(); RH.save(); }) }); }
  find(k, x, y, z) { this.C.find(k, x, y, z); return this; }
  read(x, y, z, label, lines, o = NIL) { let k = 0; const l = [lines].flat(); return this.W.door({ x, y, z, r: 1.3, label, ...(o.look ? { when: () => RH.belief > .4 } : NIL), fn: () => RH.scene(async () => { await tell(l[k++ % l.length]); if (o.ob && k === 1) RH.me.addOb(o.ob); if (o.fn) await o.fn(); }) }); }
  // it only moves when you're not looking. It stops where it is when you are
  creep(n, o = NIL) { const S = o.s ?? .7; n.stay = 1; this.W.tick((dt) => { if (RH.busy() || !n.on) return; const m = RH.me, d = Math.hypot(m.x - n.x, m.z - n.z); if (Math.abs(m.y - n.y) > 1.5 || !back(n.x, n.z, .1)) return; n.base = Math.atan2(m.x - n.x, m.z - n.z); n.face = n.base; if (n.pose === 'sit' || o.turn) return; if (d < 1.7) return; const q = { x: n.x + Math.sin(n.base) * S * dt, y: n.y, z: n.z + Math.cos(n.base) * S * dt }; if (o.in && (q.x < o.in[0] || q.x > o.in[2] || q.z < o.in[1] || q.z > o.in[3])) return; this.W.push(q, .3); n.x = q.x; n.z = q.z; n.J.root.position.set(q.x, n.y, q.z); }); return n; }
  // through to somewhere else. It remembers you've found it
  way(x, y, z, r, label, to, o = NIL) { const k = 'in_w_' + [this.id, to[0].slice(3)].sort().join('_'); return this.door(x, y, z, r, label, () => { this.S.f[k] = 1; RH.go(...to); }, o); }
}

// ---- the front of it, in the street
const ALL = RH.IN = { Rm, l: [], say, tell, toast, fx, back, f, c: { K, IR, WH, Y, R, WD, PI } };
// id, { n: name, s: what it says under the name, at: [x, z, which way it faces], label, sign, env, lens, pal }, build(k, B, W, S)
ALL.add = (id, o, build) => {
  const a = 'in_' + id, e = o.env || {}; ALL.l.push({ id, ...o }); RH.areas[a] = { name: o.n, get sub() { const l = [o.s].flat(); return l[Math.floor(rnd((RH.S.f[a] || 0) * 3.7 + id.length) * l.length)]; }, inside: 1, plan: o.free ? 0 : 1, task: (S, W) => typeof o.task === 'function' ? o.task(S, W) : o.task || 'Jette un œil. Ne touche à rien de tiède.',
    env: { rain: 0, sky: 0, wet: .15, ssr: 0, floor: -999, near: 36, den: .02, fog: e.fog ?? 0x08070c, inks: [0x0b0a10, ...(e.ink || [0x4a4a8a, 0xf2ead8]), 10, .24], hemi: [e.sky ?? 0x8a90c8, e.gr ?? 0x2a1c28, e.hem ?? .14], moon: [e.mc ?? 0xc8d0ff, e.moon ?? .05], dir: [-7, 15, 9], music: e.music || 'station', cam: { out: 1, cut: o.cut ?? 30, yaw: 0, pitch: .5, dist: 15, h: 1.2 } },
    build(B, W, S) { if (o.lens) W.lens = typeof o.lens === 'function' ? (m) => o.lens(m, W) : () => o.lens; const k = new Rm(id, B, W, S, o); W.k = k; build(k, B, W, S); },
    enter(W, S) { S.f[a] = (S.f[a] || 0) + 1; if (o.at) (S.found ||= {})[a] = 1; if (o.enter) o.enter(W, S); } };
  if (o.at) { const [x, z] = o.at; SPOT[a] = { n: o.in || 'indoors', x, z, get t() { return RH.S && RH.S.f[a] ? o.map || o.n : undefined; } }; }
};
D.push(function inside(C) {
  for (const o of ALL.l) if (o.at && !RH.townAt(o.at[0], o.at[1])) ALL.front(C, o); });
// one of them. The districts out of town put up their own, when you're near (towns.js)
ALL.front = (C, { id, at: q, label, front: v, n, y: y1 }) => {
  const { B, W } = C, [x, z, r, o] = q, p = at(x, z, r), Y0 = y1 ?? (C.town ? Math.max(0, C.fl(x, z)) : PV); { W.spawn('in_' + id, x, Y0, z, r); W.door({ x, z, y: Y0, r: 1.45, label: label || 'ENTRER', fn: () => RH.go('in_' + id, 'in') }); if (!v) return;
    // a door in a wall that hadn't got one. d: how far it is from where you stand to the wall
    const d = o || .5, c = v.c ?? 0x3a2a30; B.push(x, Y0, z, r); B.box(0, 0, -d + .08, 2.1, 2.9, .2, c, { pat: 'plank' }); B.box(0, 0, -d + .2, 1.2, 2.3, .08, v.d ?? 0x17151c); B.box(0, .9, -d + .25, .7, 1.1, .03, v.lit ?? 0xffd890, { emi: .7 }); B.box(0, 2.9, -d + .3, 2.5, .14, .7, c); if (v.aw) P.awning(B, 0, 3.0, -d + .1, 3, 1, v.aw, WH); if (v.fn) v.fn(B, d); B.pop(); const [a, b] = p(0, -d + .5), [e, g] = p(0, .8); /* sign: 0, the shop it's in has its own name up there */ if (v.sign !== 0) C.sign([v.t || n, ...(v.t2 ? [v.t2] : [])], a, Y0 + (v.y || 3.55), b, r, v.s || .1, v.sc ?? 0xffe0a0, { w: v.w || 5, emi: v.off ? .6 : 1.9 }); C.light(e, Y0 + 2.2, g, v.lit ?? 0xffd890, 1.4, 6.5); }
};
})();
