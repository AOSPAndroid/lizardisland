// No two places are built the same. The rooms get used again; what holds them up doesn't. This is the scaffolding: floors, stairs,
// escalators, rails, holes, and things that come past and hit you. js/plans.js has the buildings.
// Everything is drawn once and can be built the other way round, so x is always handed to X() and never used on its own.
(() => {
const T = THREE, P = RH.props, { clamp, rnd } = RH, PI = Math.PI, K = 0x17151c, WH = 0xf5ecd9, Y = 0xf2c230, { OBS, BAYS, Bay } = RH, CW = 20;
const DARK = { top: 0x14121a, topPat: 'x' };

class Kit {
  constructor(s, sets, obs) {
    const { B, W, t, n } = s, r = this.r = RH.rng('shape' + n.id + (n.k || n.seed)); Object.assign(this, { s, B, W, V: W.V, t, n, sets, obs, ob: 0, H: 5.6, m: n.k === 'pig' || r() < .5 ? 1 : -1, C: s.city(() => 0), lanes: [], stands: [], t0: 0 });
    [this.wc, this.wp] = t.wl; [this.fc, this.fp, this.fw] = t.fl; this.iron = t.arm ?? 0x3a3f58; this.hc = t.hall ?? this.fc; this.lc = t.lamp ?? 0xffc880; W.cells = [];
    this.spare = [...RH.ROOMS].sort((a, b) => rnd(RH.ROOMS.indexOf(a) + n.id.length * 7 + (n.d || 1) * 3.3 + (n.k || '').length) - rnd(RH.ROOMS.indexOf(b) + n.id.length * 7 + (n.d || 1) * 3.3 + (n.k || '').length));
    // which piece of evidence is behind which door changes with the thread
    this.ord = ['1', '2', '3']; for (let i = 2; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [this.ord[i], this.ord[j]] = [this.ord[j], this.ord[i]]; }
  }
  X(x) { return x * this.m; }
  at(x, y, z, fn, ry = 0) { this.B.push(this.X(x), y, z, ry * this.m); fn(this.B); this.B.pop(); }
  box(x, y, z, w, h, d, c, o) { this.B.box(this.X(x), y, z, w, h, d, c, o); return this; }
  solid(x0, y0, z0, x1, y1, z1, tag) { return this.B.solid(this.X(x0), y0, z0, this.X(x1), y1, z1, tag); }
  block(x0, y0, z0, x1, y1, z1, c, o) { return this.box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, c, { solid: 1, ...o }); }
  cyl(x, y, z, r, h, c, o) { this.B.cyl(this.X(x), y, z, r, h, c, o); return this; }
  blob(x, y, z, w, h, d, c, o) { this.B.blob(this.X(x), y, z, w, h, d, c, o); return this; }
  rod(a, b, r, c, o) { this.B.rod([this.X(a[0]), a[1], a[2]], [this.X(b[0]), b[1], b[2]], r, c, o); return this; }
  light(x, y, z, c, i, r, o) { const k = this.t.drk ? 1 : .5; return this.s.light(this.X(x), y, z, c ?? this.lc, (i ?? 2) * k, (r ?? 9) * (.8 + .2 * k), o); }
  cone(x, y, z, h, r, c, k) { return this.W.cone(this.X(x), y, z, h, r, c ?? this.lc, k); }
  text(str, x, y, z, w, h, c, o = {}) { const B = this.B; B.text(str, this.X(x), y, z, Math.min(w / B.measure(str), h / 8), c ?? this.t.sign ?? WH, { emi: 1.6, ...o }); }
  // the name of the place, as big as it'll go
  name(x, y, z, w, h, o) { this.text(this.t.name, x, y, z, w, h, undefined, { emi: 2, ...o }); this.light(x, y, z + 3, this.t.sign ?? this.lc, 1.6, 10); }

  // ---- floors and walls. sk: how far down it goes, if it's the top of something
  slab(x0, z0, x1, z1, y, o = {}) { const w = x1 - x0, d = z1 - z0, h = o.sk || o.th || .5; this.box((x0 + x1) / 2, y - h, (z0 + z1) / 2, w, h, d, o.side ?? this.wc, { pat: o.sidePat ?? this.wp, top: o.c ?? this.hc, topPat: o.pat ?? this.fp, topWet: o.wet ?? this.fw, ao: .6, no: o.no }); this.solid(x0, y - h, z0, x1, y, z1); return this; }
  wall(x0, z0, x1, z1, y, h, o = {}) { this.box((x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, h, z1 - z0, o.c ?? this.wc, { pat: o.pat ?? this.wp, ...DARK, solid: 1, ao: .8, ...o }); return this; }
  // nobody can see it. It stops you walking off the edge of the building
  shut(x0, z0, x1, z1, y0 = -20, y1 = 40) { this.solid(x0, y0, z0, x1, y1, z1); return this; }
  rail(x0, z0, x1, z1, y, o = {}) {
    const st = o.st || this.rs || 'bar', c = o.c ?? this.rc ?? this.iron, l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / (st === 'glass' ? 2.4 : 1.7))), al = Math.abs(x1 - x0) > Math.abs(z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, bar = (h, t, col, e) => this.box(mx, y + h, mz, al ? l : t, t, al ? t : l, col, { emi: e || 0 });
    for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u; if (st === 'rope') { this.cyl(x, y, z, .05, .92, c, { n: 6 }); this.blob(x, y + .96, z, .15, .15, .15, c, { e: 1, u: 6, v: 4 }); if (i) this.at(0, 0, 0, B => P.wire(B, [this.X(x0 + (x1 - x0) * (i - 1) / n), y + .88, z0 + (z1 - z0) * (i - 1) / n], [this.X(x), y + .88, z], .14, o.c2 ?? 0x9a2a3a, .045)); } else if (st === 'stone') this.cyl(x, y, z, .11, .8, c, { n: 7, taper: .8 }); else this.box(x, y, z, .08, .98, .08, c); }
    if (st === 'bar') { bar(.5, .06, c); bar(.95, .07, c); } if (st === 'glass') { this.box(mx, y + .1, mz, al ? l : .03, .06, al ? .03 : l, 0xbfe8e4, { emi: .5 }); bar(.93, .07, 0xd8e4e8); } if (st === 'stone') this.box(mx, y + .8, mz, al ? l + .2 : .34, .16, al ? .34 : l + .2, c, { pat: 'conc' }); if (st === 'plank') { bar(.45, .1, c); bar(.88, .14, c); } if (st === 'neon') { bar(.92, .05, c, 2); bar(.1, .04, c, 1.4); }
    this.solid(Math.min(x0, x1) - .06, y, Math.min(z0, z1) - .06, Math.max(x0, x1) + .06, y + 1.02, Math.max(z0, z1) + .06); return this;
  }
  // stairs, from the middle of the bottom step. dir: n s e w. o.open: you can see through them and walk underneath
  stair(x, z, w, dir, y0, y1, run, o = {}) {
    const rise = y1 - y0, n = Math.ceil(rise / .22), dx = { e: 1, w: -1 }[dir] || 0, dz = { s: 1, n: -1 }[dir] || 0, d = run / n, c = o.c ?? this.wc, lip = o.lip ?? this.lc, bx = (a, b, y, h, col, op, W = w) => this.box(x + dx * (a + b) / 2, y, z + dz * (a + b) / 2, dx ? b - a : W, h, dz ? b - a : W, col, op), so = (a, b, y, Y1, s0, s1) => this.solid(x + dx * a + (dz ? s0 : 0), y, z + dz * a + (dx ? s0 : 0), x + dx * b + (dz ? s1 : 0), Y1, z + dz * b + (dx ? s1 : 0));
    for (let i = 0; i < n; i++) { const h = (i + 1) / n * rise, a = i * d, b = a + d + .01; if (o.open) bx(a, b, y0 + h - .1, .1, o.top ?? c, { pat: o.pat ?? 'metal' }); else bx(a, b, y0 - (o.sk || 0), h + (o.sk || 0), c, { pat: o.pat ?? this.wp, top: o.top ?? this.fc, topPat: o.topPat ?? this.fp }); if (o.lip !== 0) this.box(x + dx * a, y0 + h - .05, z + dz * a, dx ? .05 : w - .1, .05, dz ? .05 : w - .1, lip, { emi: o.glow ?? .35 }); so(a, b, o.open ? y0 + h - .3 : y0 - (o.sk || .5), y0 + h, -w / 2, w / 2); }
    const P0 = (a, y, q) => [x + dx * a + (dz ? q : 0), y, z + dz * a + (dx ? q : 0)]; for (const q of o.rail === 0 ? [] : [-w / 2, w / 2]) { const rc = o.rc ?? this.rc ?? this.iron; this.rod(P0(0, y0 + 1, q), P0(run, y1 + 1, q), .05, rc, { n: 5 }); if (o.open) this.rod(P0(0, y0, q), P0(run, y1, q), .09, rc, { n: 4 }); for (let i = 0; i <= 3; i++) this.rod(P0(run * i / 3, y0 + rise * i / 3, q), P0(run * i / 3, y0 + rise * i / 3 + 1, q), .04, rc, { n: 4 }); const m = Math.ceil(run / 1.4); for (let i = 0; i < m; i++) so(run * i / m, run * (i + 1) / m, y0 + rise * i / m, y0 + rise * (i + 1) / m + .95, q - .05, q + .05); }
    return this;
  }
  // the same, but it's got opinions. go: 1 takes you up, -1 takes you down
  esc(x, z, w, dir, y0, y1, run, go = 1, o = {}) {
    const dx = { e: 1, w: -1 }[dir] || 0, dz = { s: 1, n: -1 }[dir] || 0, rise = y1 - y0, a = Math.atan2(rise, run), L = Math.hypot(rise, run); this.stair(x, z, w, dir, y0, y1, run, { open: 1, c: 0x5a6078, lip: 0, rail: 1, rc: 0x20242c, ...o });
    for (const q of [-w / 2 - .12, w / 2 + .12]) { const A = [x + (dz ? q : 0), y0 + .12, z + (dx ? q : 0)], b = [x + dx * run + (dz ? q : 0), y1 + .12, z + dz * run + (dx ? q : 0)]; this.rod(A, b, .22, o.body ?? 0xd8dce8, { n: 4 }); this.rod([A[0], A[1] + .3, A[2]], [b[0], b[1] + .3, b[2]], .05, o.neon ?? this.t.sign ?? Y, { n: 4, emi: 2 }); }
    const N = 12, l = this.W.part(q => { for (let i = 0; i < N; i++) { const u = i / N; q.box(this.X(dx * run * u), rise * u + .02, dz * run * u, dx ? .06 : w - .2, .03, dz ? .06 : w - .2, Y, { emi: 1 }); } }); this.W.tick((dt, tt) => { const u = ((tt * .9 * go) % (L / N) + L / N) % (L / N) / L; l.position.set(this.X(x + dx * run * u), y0 + rise * u, z + dz * run * u); });
    this.push(x + (dx ? dx * run / 2 : 0), z + (dz ? dz * run / 2 : 0), dx ? run : w, dz ? run : w, y0 - .3, y1 + .3, dx * go * 1.9, dz * go * 1.9); void a; return this;
  }
  // stand here and you'll go there
  push(x, z, w, d, y0, y1, vx, vz) { const X = this.X(x); this.W.tick(dt => { const e = RH.me; if (e.air < .08 && !e.lad && Math.abs(e.x - X) < w / 2 && Math.abs(e.z - z) < d / 2 && e.y > y0 && e.y < y1 && !RH.busy()) { e.x += vx * this.m * dt; e.z += vz * dt; } }); }
  walkway(x0, x1, z, w, y, v) { this.box((x0 + x1) / 2, y, z, x1 - x0, .05, w, 0x1c1e26, { pat: 'metal' }); for (const q of [-1, 1]) { this.box((x0 + x1) / 2, y, z + q * (w / 2 + .1), x1 - x0, .7, .1, 0xc8d4e0); this.box((x0 + x1) / 2, y + .7, z + q * (w / 2 + .1), x1 - x0, .1, .16, 0x20242c); this.solid(x0, y, z + q * (w / 2 + .1) - .06, x1, y + .8, z + q * (w / 2 + .1) + .06); } const n = Math.round((x1 - x0) / 1.6), g = (x1 - x0) / n, l = this.W.part(q => { for (let i = 0; i < n; i++) q.box(i * g * this.m, .055, 0, .08, .015, w - .1, 0x5a6278); }); this.W.tick((dt, t) => { l.position.set(this.X(x0 + ((t * v) % g + g) % g), y, z); }); this.push((x0 + x1) / 2, z, x1 - x0, w, y - .2, y + .3, v, 0); return this; }
  ladder(x, z, r, y0, h, o) { this.C.lad(this.X(x), z, r * this.m, y0, h, { into: 1.2, over: 1, ...o }); return this; }

  // ---- light. Every place has its own idea about it
  lamp(k, x, y, z, o = {}) {
    const c = o.c ?? this.lc, I = this.iron, int = o.int ?? 2, R = o.range ?? 11;
    if (k === 'post') { this.cyl(x, y, z, .08, 3.3, I, { n: 6, solid: 1 }); this.box(x, y + 3.3, z - .4, .3, .12, .9, I); this.box(x, y + 3.22, z - .5, .22, .08, .6, c, { emi: 3 }); this.light(x, y + 3, z - 1, c, int, R, o); this.cone(x, y + .02, z - .8, 3.2, 1.9, c, .14); }
    else if (k === 'tube') { const h = o.h ?? 4.6; this.box(x, y + h, z, o.w ?? 3, .1, .3, 0xd8dce4); this.box(x, y + h - .06, z, (o.w ?? 3) - .2, .06, .16, c, { emi: 2.6 }); for (const q of [-1, 1]) this.rod([x + q, y + h, z], [x + q, y + h + 2, z], .02, K, { n: 3 }); this.light(x, y + h - .8, z, c, int, R, o); }
    else if (k === 'globe') { this.cyl(x, y, z, .14, .3, I, { n: 8 }); this.cyl(x, y, z, .06, 2.7, I, { n: 6, solid: 1 }); this.blob(x, y + 2.95, z, .6, .6, .6, c, { e: 1, emi: 2.4 }); this.light(x, y + 2.8, z, c, int, R, o); }
    else if (k === 'bulb') { const h = o.h ?? 3.4; this.rod([x, y + h, z], [x, y + h + 3, z], .02, K, { n: 3 }); this.cyl(x, y + h - .02, z, .34, .22, I, { n: 10, taper: .3 }); this.blob(x, y + h - .06, z, .22, .26, .22, c, { e: 1, emi: 3 }); this.light(x, y + h - .3, z, c, int, R, o); }
    else if (k === 'spot') { const h = o.h ?? 6; this.cyl(x, y + h, z, .3, .5, K, { n: 9 }); this.cyl(x, y + h - .02, z, .24, .04, c, { n: 9, emi: 3 }); this.light(x, y + h - 2.4, z, c, int, R, o); this.cone(x, y + .02, z, h, o.r ?? 2.2, c, .2); }
    else if (k === 'torch') { this.rod([x, y + 1.7, z - .3], [x, y + 2.3, z], .06, 0x6a4a34, { n: 5 }); this.blob(x, y + 2.52, z, .26, .5, .26, c, { e: 1, emi: 3 }); this.light(x, y + 2.5, z + .5, c, int, R, { flick: .3, ...o }); }
    else if (k === 'stand') { this.cyl(x, y, z, .24, .1, I, { n: 8 }); this.cyl(x, y, z, .05, 1.5, I, { n: 5, solid: 1 }); for (const q of [-.3, 0, .3]) { this.cyl(x + q, y + 1.45 + (q ? 0 : .18), z, .05, .26, WH, { n: 6 }); this.blob(x + q, y + 1.8 + (q ? 0 : .18), z, .09, .2, .09, c, { e: 1, emi: 3 }); } this.rod([x - .3, y + 1.45, z], [x + .3, y + 1.45, z], .035, I); this.light(x, y + 1.9, z + .3, c, int, R, { flick: .25, ...o }); }
    else if (k === 'chand') { this.rod([x, y + 1.4, z], [x, y + 7, z], .04, 0xe2b040, { n: 4 }); for (const [r, h, n] of [[1.9, 0, 12], [1.2, .7, 8], [.6, 1.3, 5]]) for (let i = 0; i < n; i++) { const a = i / n * PI * 2; this.rod([x, y + h + .3, z], [x + Math.sin(a) * r, y + h, z + Math.cos(a) * r], .03, 0xe2b040, { n: 3 }); this.blob(x + Math.sin(a) * r, y + h + .18, z + Math.cos(a) * r, .16, .3, .16, 0xfff0c0, { e: 1, emi: 2.6, u: 6, v: 4 }); } this.light(x, y - .4, z, c, int * 1.5, R * 1.7, o); }
    return this;
  }

  // ---- a room. It's always twenty across and it always faces you; everything round it is up to the building
  look(o) { return { ...this.t, h: o.h || this.H, rail: 0, ...(o.back ? { back: o.back } : {}) }; }
  bay(x, y, z, w, l) { const b = new Bay(this.B, this.W, x, w, { look: l, depth: this.n.d }, this.r, y, z); b.n = this.n; b.th = this.s.th; b.plan = 1; b.C = this.C; b.H = l.h; return b; }
  cell(c, x0, z0, x1, z1, y, kind) { const W = this.W, n = this.n, a = Math.min(this.X(x0), this.X(x1)), e = Math.max(this.X(x0), this.X(x1)), q = { x0: a, x1: e, z0, z1, y, c, kind }, i = W.cells.push(q) - 1; W.trigger(a, z0, e, z1 + 6.5, () => { q.seen = 1; (n.map ||= {})['s' + i] = 1; if (!/[abc]/.test(c)) W.wakeAt = { x: (a + e) / 2, y, z: z1 + 2.9, face: PI }; }, { again: 1, y0: y - .5, y1: y + 6 }); if (!/[abc]/.test(c)) W.haunts.push([a + 1.4, y, z1 + 2.9]); return q; }
  // o.sides: what the side walls are. o.front: what you go in by. o.l / o.r: there's a floor out that way, so leave a door
  room(c, X0, z, y, o = {}) {
    const { B, W, t, r, s } = this; if (/[123]/.test(c)) c = this.ord[+c - 1]; if (c === 'P') return this.pit(X0 + 10, y, z, o); if (/[abc]/.test(c)) return this.cross(X0, z, y, o);
    const x = this.m > 0 ? X0 : -X0 - CW, H = o.h || this.H, kind = { L: 'land', C: 'calm' }[c] || (/[123]/.test(c) ? 'set' : 'room'), q0 = this.cell(c, X0, z - 5, X0 + CW, z + 4.5, y, kind), look = this.look(o); let f, w, e;
    if (c === 'L') { f = BAYS.land.f; w = 13; } else if (c === 'C') { f = BAYS.calm.f; w = 12; } else if (/[123]/.test(c)) { e = +c - 1; f = this.sets[e].f; w = this.sets[e].w; } else { const q = this.spare.pop() || { w: 12, f: (b) => { b.floor().wall(); b.glow(6, 3, -1); } }; f = q.f; w = q.w; q0.name = q.name; }
    const q = e !== undefined ? this.sets[e] : null, l = q && q.of && q.of !== t ? { ...look, ...q.of, h: H, rail: 0, back: look.back || null, open: 0 } : look, p = Math.max(0, (CW - w) / 2), b = this.bay(x + p, y, z, w, l); b.fx0 = -p; b.fx1 = w + p; b.bills = c !== 'L' && c !== 'C'; if (e !== undefined) { b.e = s.th.ev[e]; b.ei = e; } b.open(); f(b); if (e !== undefined && !W.spots[e]) b.ev(w / 2, 0, -2); b.shut(); B.solid(x, y - .6, z - 6, x + CW, y + H, z - 4.8);
    const sd = o.sides || this.sides || 'wall', L = this.m > 0 ? o.l : o.r, Rr = this.m > 0 ? o.r : o.l; for (const [X, g] of [[x + .15, L], [x + CW - .15, Rr]]) this.side(sd, X, z, y, H, g); this.front(o.front || this.fronts && this.fronts[Math.floor(r() * this.fronts.length)] || 'open', x, z, y, H); return this;
  }
  side(k, X, z, y, H, gap) {
    const B = this.B, g = gap ? [[z + .6, z + 3.4]] : [], S = (h = H) => { let a = z - 5; for (const [p, q] of [...g, [z + 4.5, z + 4.5]]) { if (p > a) B.solid(X - .13, y, a, X + .13, y + h, p); a = q; } };
    if (k === 'wall') return P.wall(B, X, z - 5, z + 4.5, H, g, this.wc, this.wp, y, 0);
    if (k === 'flat') { let a = z - 5; for (const [p, q] of [...g, [z + 4.5, z + 4.5]]) { if (p > a) B.box(X, y, (a + p) / 2, .1, H - .6, p - a, 0xc89a60, { pat: 'plank', ...DARK }); a = q; } for (const Z of [z - 4.4, z + 4.4]) B.box(X, y, Z, .16, H - .5, .16, 0x9a6f40); return S(); }
    if (k === 'glass') { let a = z - 5; for (const [p, q] of [...g, [z + 4.5, z + 4.5]]) { if (p > a) { B.box(X, y, (a + p) / 2, .12, .5, p - a, this.wc, { pat: this.wp }); B.box(X, y + 3.4, (a + p) / 2, .12, .16, p - a, 0xd8e4e8); B.box(X, y + .5, (a + p) / 2, .03, .05, p - a, 0xbff0e8, { emi: 1 }); for (let Z = a; Z <= p + .01; Z += Math.max(1.2, (p - a) / 3)) B.box(X, y, Z, .1, 3.5, .1, 0xd8e4e8); } a = q; } return S(3.5); }
    if (k === 'bars') { let a = z - 5; for (const [p, q] of [...g, [z + 4.5, z + 4.5]]) { for (let Z = a; Z < p; Z += .42) B.cyl(X, y, Z, .045, 3.4, 0x8a94a8, { n: 5 }); if (p > a) for (const h of [.3, 1.8, 3.3]) B.box(X, y + h, (a + p) / 2, .12, .1, p - a, 0x5a6478); a = q; } return S(3.4); }
    if (k === 'rock') { let a = z - 5; for (const [p, q] of [...g, [z + 4.5, z + 4.5]]) { if (p > a) { const n = Math.max(1, Math.round((p - a) / 1.7)); for (let i = 0; i < n; i++) { const Z = a + (i + .5) * (p - a) / n, h = H * (.62 + rnd(Z * 3 + X) * .5); B.blob(X, y + h * .45, Z, 1.1, h * 1.1, (p - a) / n * 1.5, [this.wc, this.t.rock ?? this.wc][i % 2], { e: .75, u: 8, v: 6, pat: this.wp }); } } a = q; } return S(); }
    if (k === 'pillar') { for (const Z of [z - 4.2, z - .6, z + 4]) { B.cyl(X, y, Z, .5, .3, this.t.block ? this.t.block[0] : this.wc, { n: 10, pat: 'conc' }); B.cyl(X, y + .3, Z, .34, H - 1, this.wc, { n: 10, pat: this.wp, solid: 1 }); B.cyl(X, y + H - .7, Z, .36, .5, this.t.block ? this.t.block[0] : this.wc, { n: 10, taper: 1.5, pat: 'conc' }); } return; }
    if (k === 'curtain') { B.rod([X, y + 3.2, z - 5], [X, y + 3.2, z + 4], .035, 0xd8dce4, { n: 4 }); for (let i = 0; i < 9; i++) { const Z = z - 4.6 + i * (gap ? .55 : .95); B.blob(X + (i % 2) * .1, y + 1.75, Z, .2, 2.9, .9, this.t.cur ?? 0x5a9a94, { e: .5, u: 7, v: 4 }); } B.solid(X - .1, y, z - 5, X + .1, y + 3.2, gap ? z + .3 : z + 4); }
  }
  front(k, x, z, y, H) {
    const B = this.B, Z = z + 4.45, r = this.r, wc = this.wc, wp = this.wp, g = x + 5 + r() * (CW - 10), low = (h, w, c = wc, pat = wp) => { for (const [a, e] of [[x, g - w], [g + w, x + CW]]) if (e > a) B.box((a + e) / 2, y, Z, e - a, h, .28, c, { pat, solid: 1 }); };
    if (k === 'low') low(1.05, 2); else if (k === 'door') { low(1.25, 1.9); for (const q of [-1.9, 1.9]) B.box(g + q, y, Z, .2, 2.6, .34, 0x20202a); B.box(g, y + 2.55, Z, 4, .16, .34, 0x20202a); }
    else if (k === 'arch') { for (const e of [x + .5, x + CW - .5]) B.box(e, y, Z, 1, 4.2, .4, wc, { pat: wp, solid: 1 }); B.box(x + CW / 2, y + 3.5, Z, CW, .7, .4, wc, { pat: wp }); }
    else if (k === 'shop') { for (const e of [x + .3, x + CW - .3]) B.box(e, y, Z, .6, 3.9, .5, wc, { pat: wp, solid: 1 }); B.box(x + CW / 2, y + 3.5, Z, CW, .5, .5, this.t.sign ?? WH, { emi: .7 }); low(.5, 3, 0xf5ecd9, 'conc'); for (const [a, e] of [[x, g - 3], [g + 3, x + CW]]) for (let q = a; q <= e + .01; q += Math.max(1.6, (e - a) / 3)) B.box(q, y + .5, Z, .08, 3, .08, 0xd8dce8); }
    else if (k === 'bars') { for (let q = x + .3; q < x + CW; q += .5) if (Math.abs(q - g) > 1.7) B.cyl(q, y, Z, .045, 3.4, 0x8a94a8, { n: 5 }); for (const h of [.2, 3.3]) for (const [a, e] of [[x, g - 1.7], [g + 1.7, x + CW]]) B.box((a + e) / 2, y + h, Z, e - a, .12, .12, 0x5a6478); for (const [a, e] of [[x, g - 1.7], [g + 1.7, x + CW]]) B.solid(a, y, Z - .1, e, y + 3.4, Z + .1); }
    else if (k === 'timber') { for (const e of [x + .4, x + 7, x + 13, x + CW - .4]) B.box(e, y, Z, .4, 3.6, .4, 0x9a6a3a, { pat: 'plank', solid: 1 }); B.box(x + CW / 2, y + 3.6, Z, CW + .4, .42, .46, 0x8a5a30, { pat: 'plank' }); }
    else if (k === 'columns') for (const e of [x + 1, x + 6.6, x + 13.4, x + 19]) { B.cyl(e, y, Z, .5, .3, this.t.block ? this.t.block[0] : wc, { n: 10 }); B.cyl(e, y + .3, Z, .33, 3.6, wc, { n: 10, pat: wp, solid: 1 }); B.cyl(e, y + 3.9, Z, .36, .4, this.t.block ? this.t.block[0] : wc, { n: 10, taper: 1.5 }); }
  }
  // something in the way: a strip you can only get along from end to end
  cross(X0, z, y, o = {}) {
    const { B, t } = this, x = this.m > 0 ? X0 : -X0 - CW, l = (o.only || this.obs).filter(k => OBS[k]), k = l[this.ob++ % l.length], q = OBS[k], w = Math.min(q.w, CW), p = (CW - w) / 2, H = o.h || this.H, [fc, fp, fw] = t.fl, b = this.bay(x + p, y, z, w, { ...this.look(o), rail: t.rail }); this.cell('a', X0, z - 5, X0 + CW, z + 4.5, y, k); b.plan = 0; b.t.gap = null; b.open(); q.f(b); b.shut();
    if (p > .1) for (const [a, e] of [[x, x + p], [x + CW - p, x + CW]]) { B.box((a + e) / 2, y - .5, z - .25, e - a, .5, 9.5, fc, { pat: fp, topWet: fw }); B.solid(a, y - .6, z - 6, e, y, z + 5); if (!o.back) B.box((a + e) / 2, y - .5, z - 5.5, e - a, H + .5, 1, this.wc, { pat: this.wp, ao: .8 }); }
    B.solid(x, y, z - 6, x + CW, y + H, z - 4.75); B.solid(x, y, z + 4.35, x + CW, y + H + 3, z + 5); return this;
  }
  // the way down. It's as wide as a room, there's something at the bottom, and you jump. o.sign: what it says it is
  pit(px, y, z, o = {}) {
    const { B, W, t, s } = this, w = o.w || CW, c = o.c ?? 0x3a3f58, dp = o.dp || 34, X = this.X(px), bd = o.board ?? Y; this.cell('P', px - w / 2, z - 5, px + w / 2, z + 4.5, y, 'end');
    for (const q of [-1, 1]) { this.box(px + q * (w / 2 - .15), y - dp, z - .25, .3, dp, 9.5, c, { pat: o.pat ?? 'winb' }); if (o.rails !== 0) this.rail(px + q * (w / 2 - .1), z - 5, px + q * (w / 2 - .1), z + 4.5, y); } this.box(px, y - dp, z - 5.3, w, dp + (o.wall ?? this.H), .6, c, { pat: o.pat ?? 'win' }); if (o.wall !== 0) this.solid(px - w / 2, y - dp, z - 6, px + w / 2, y + 6, z - 5); else this.rail(px - w / 2, z - 5, px + w / 2, z - 5, y); for (let i = 0; i < 5; i++) this.box(px, y - 6 - i * 6, z - .25, w - .1, .3, 9.4, 0, { no: 'nsewud' }); this.rail(px - w / 2, z + 4.5, px - 2.2, z + 4.5, y); this.rail(px + 2.2, z + 4.5, px + w / 2, z + 4.5, y);
    this.box(px, y - .1, z + 3.2, 1.8, .24, 4.6, bd, { pat: 'plank' }); this.box(px, y - .16, z + 1.1, 1.9, .16, .5, 0xe07a2a); this.solid(px - .9, y - .5, z + .9, px + .9, y + .14, z + 5.4); this.at(px - 5, y, z + 5.2, B => { for (const q of [-1, 1]) B.box(q * 1.15, 0, 0, .12, 2.6, .12, 0x20242c); B.box(0, 1.3, .05, 2.7, 1.3, .1, bd); B.text('SORTIE', 0, 2.46, .12, .1, K, { emi: 0, th: .02, top: 1 }); const g = o.sign || 'AILLEURS'; B.text(g, 0, 1.72, .12, Math.min(.05, 2.4 / B.measure(g)), 0xb03020, { emi: 0, th: .02, top: 1 }); });
    this.light(px, y + 3, z + 6, 0xffe0a0, 2, 9); this.light(px, y - 5, z, t.sign ?? 0x7ab0ff, 2.6, 16); W.door({ x: X, y: y + .14, z: z + 2.6, r: 2, label: 'SORTIR DE L’AUTRE CÔTÉ', fn: () => RH.out() }); W.exit = { x: X, y, z: z + 3.4, to: { x: X, y: y - 12, z: z - 1.6 } }; s.pit(X, y - 1.5, z - .3, { s: o.s || .74, stage: { x: X + 3.4, y, z: z + 6.6 }, ...(o.far ? { far: o.far } : {}) }); return this;
  }
  // where you come in, and the way you go home again
  arrive(x, z, y, face, h, label, o = {}) { this.s.spawn(this.X(x), y, z, face * this.m); if (h) this.s.home(this.X(h[0]), h[1], h[2], { label }); const c = o.cell || [x - 5, z - 7, x + 5, z - 3]; this.cell('L', c[0], c[1], c[2], c[3], y, 'land'); this.stands.push([x + 4, z - 1.4, y, -.6]); return this; }
  lane(x0, x1, z, y) { this.lanes.push([Math.min(this.X(x0), this.X(x1)), Math.max(this.X(x0), this.X(x1)), z, y]); return this; }
  stand(x, z, y, f = 0) { this.stands.push([x, z, y, f]); return this; }
  // something that comes past, and doesn't stop. draw(b): facing east. It hurts, but you can hear it coming
  runner(o) {
    const { W } = this, m = W.part(o.draw), X0 = this.X(o.x0), X1 = this.X(o.x1), d = Math.sign(X1 - X0), T0 = Math.abs(X1 - X0) / o.v, L = o.l / 2, w = o.w / 2, g = this.light(o.x0, o.y + 1.6, o.z, 0xfff0c0, 0, 12); m.rotation.y = d > 0 ? 0 : PI; let told = 0, hit = 0; m.visible = false;
    W.tick((dt, t) => { const u = (t + (o.ph || 0)) % o.every, e = RH.me, on = u < T0; hit -= dt; m.visible = on; g.int = on ? 2.4 : 0; if (!on) { told = 0; return; } const x = X0 + (X1 - X0) * u / T0; m.position.set(x, o.y, o.z); g.x = x + d * (L + 1.5); if (!told && Math.abs(e.z - o.z) < 26 && Math.abs(e.x - x) < 60) { told = 1; if (o.fx) RH.audio.fx(o.fx); } if (Math.abs(e.x - x) < 26 && Math.abs(e.z - o.z) < 10 && !RH.busy()) RH.shake(.03); if (hit <= 0 && !RH.busy() && Math.abs(e.x - x) < L + .3 && Math.abs(e.z - o.z) < w + .25 && e.y < o.y + (o.h || 3) && e.y > o.y - 1) { hit = 1.4; e.struck(o.hurt || 1, { x: x - d * 3, z: o.z + (e.z > o.z ? -1 : 1) }, { kb: 11, word: o.word || 'TUUUT' }); } }); return this;
  }
  // everybody who's left stands about, somebody walks up and down, and that's a building
  done(o = {}) {
    const { W, s, r, n, B } = this, free = (X, Z, y) => !B.solids.some(q => X > q.x0 - .2 && X < q.x1 + .2 && Z > q.z0 - .2 && Z < q.z1 + .2 && q.y1 > y + .3 && q.y0 < y + 1.4);
    for (let i = 0; i < 4 && W.crowd.length && this.stands.length; i++) { const [x, z, y, f] = this.stands.splice(Math.floor(r() * this.stands.length), 1)[0]; if (free(this.X(x), z, y)) s.folk(this.X(x), y, z, f * this.m); }
    const l = [...this.lanes]; for (let i = 0; i < Math.min(l.length, 2 + ((n.d || 1) >> 1), 4); i++) { const [x0, x1, z, y] = l.splice(Math.floor(r() * l.length), 1)[0]; s.foe(null, (x0 + x1) / 2, y, z, { sight: 7, idle: (f, dt) => { f.dirx ||= 1; if (f.x > x1) f.dirx = -1; if (f.x < x0) f.dirx = 1; const a = Math.atan2(f.dirx * 3, z - f.z); f.face += RH.ang(f.face, a) * Math.min(1, dt * 3); return 1.2; } }); }
    const c = W.cells, x0 = Math.min(...c.map(q => q.x0)), x1 = Math.max(...c.map(q => q.x1)), z0 = Math.min(...c.map(q => q.z0)), z1 = Math.max(...c.map(q => q.z1)) + 6.5; W.planR = { R: 3, C: 3, wide: x1 - x0, x0, x1, z0, z1 };
    const L = o.lens || [16.5, .58, 1.2, 38, 0]; W.lens = typeof L === 'function' ? L : () => [L[0], L[1], L[2], L[3], (L[4] || 0) * this.m];
    const fl = (q) => q && q.map(p => [this.X(p[0]), p[1], p[2]]); W.intro = o.intro ? o.intro.map(q => ({ ...q, pos: fl([q.pos])[0], look: fl([q.look])[0] })) : null;
  }
}
RH.Kit = Kit; RH.PLAN = {};
})();
