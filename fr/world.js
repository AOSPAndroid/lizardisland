// An area at run time: what is solid, what can be tied, who is there, and how you move through it.
(() => {
const T = THREE, G = RH.gfx, U = G.u, { clamp, lerp, damp, ang } = RH, V3 = T.Vector3;
// hp, speed, how long you get to see it coming, how far it reaches
const FOE = RH.FOE = {
  watcher: { hp: 5, speed: 2.9, windup: .62, reach: 1.75, dmg: 1, rest: 1.3, move: 'jabR', ob: 8, btn: 2 }, dummy: { hp: 3, speed: 3.4, windup: .5, reach: 1.6, dmg: 1, rest: 1.1, move: 'jabL', paper: [.9, .75, .6], btn: 1 }, jackal: { hp: 9, speed: 2.6, windup: .8, reach: 2.3, dmg: 2, rest: 1.6, move: 'over', heavy: 1.6, btn: 4 },
  grey: { hp: 3, speed: 3.6, windup: .5, reach: 1.6, dmg: 1, rest: 1.2, move: 'jabR', ob: 14, btn: 2 }, mummy: { hp: 8, speed: 1.7, windup: .8, reach: 1.8, dmg: 1, rest: 1.4, move: 'over', heavy: 1.4, btn: 3 }, reptile: { hp: 7, speed: 3.3, windup: .55, reach: 1.9, dmg: 1, rest: 1, move: 'swingR', btn: 3 }, soldier: { hp: 7, speed: 3.1, windup: .55, reach: 1.8, dmg: 1, rest: 1, move: 'jabR', btn: 3 }
};
RH.areas = {};
const M1 = new T.Matrix4(), M2 = new T.Matrix4();

const x0 = (n) => n.x * 3;
// which way each blow sends you: nodded, turned, tipped
// how hard they've decided you're worth hitting: 0 at the start, 1 once you know far too much
RH.tough = () => clamp((RH.truths ? RH.truths() : 0) / 14);
// nobody looks at the shadow of somebody across the street
const shade = (J, on) => { if (J.shd === on) return; J.shd = on; J.root.traverse(o => { if (!o.isMesh) return; if (o.userData.cs === undefined) o.userData.cs = o.castShadow; o.castShadow = on && o.userData.cs; }); };
const HEAVY = RH.HEAVY = { kick: 1, upR: 1, over: 1 };
const JOLT = { jabL: [-6, -5, 1], jabR: [-7, 7, -1], hookL: [-2, -12, 5], upR: [-14, 0, 1], kick: [9, 2, 0], swingR: [-2, 13, -5], swingL: [-2, -13, 5], cutR: [-1, 8, -3], cutL: [-1, -8, 3], over: [11, 0, 2], stab: [8, 0, 0], golf: [-15, 0, 2], rise: [-15, 4, 2], upcut: [-13, 5, 0], smash: [13, 0, 2], chop: [11, 3, 1], low: [6, 9, 9], spin: [-2, 15, -5], thrust: [9, 0, 0], shove: [-9, 0, 0], lunge: [8, -3, 0], flickR: [-1, 8, -3], flickL: [-1, -8, 3], body: [-6, 5, 4] };
class Area {
  constructor(id, spawn) {
    const d = this.def = RH.areas[id] || RH.place(id); Object.assign(this, { id, t: 0, L: [], pins: [], npcs: [], doors: [], triggers: [], foes: [], ticks: [], zones: [], spawns: {}, haunts: [], cams: [], group: new Array(24).fill(1), root: new T.Group(), calm: [] });
    const e = this.env = Object.assign({ free: 0, fog: 0x0b1220, near: 24, den: .028, deep: -99, deepK: .1, hemi: [0x7f92c8, 0x2a2230, .34], moon: [0xa8bcff, .62], dir: [-14, 26, 13], rain: 1, sky: 1, wet: 1, ssr: 1, floor: 0, inks: [0x17130f, 0xf2b417], music: 'street', cam: {} }, typeof d.env === 'function' ? d.env(RH.S) : d.env); G.R = U.uR.value = e.R || 0;
    this.cam = Object.assign({ yaw: 0, pitch: .44, dist: 14.5, h: 1.25 }, e.cam); this.B = new RH.Builder(); this.V = new RH.Builder(); this.B.R = this.V.R = G.R; this.B.lod = G.R ? 0 : 1;
    const seen = []; RH.solid.note(G.R ? null : seen); d.build(this.B, this, RH.S); if (RH.dress) RH.dress(this.B, this, RH.S); if (!G.R && !d.shut && (d.inside || d.plan || d.close)) RH.enclose(this, this.B); const still = (m) => { m.userData.still = 1; this.root.add(m); }; still(this.B.mesh(undefined, 26, this.lamps && !this.ownCull && !G.R)); if (this.V.tris.length) still(this.V.mesh(G.matVeil)); this.solids = this.B.solids; this.B = this.V = null; if (d.free) this.index(); RH.solid.note(null); RH.solid.fill(this, seen);
    G.scene.add(this.root);
    U.uFog.value.set(e.near, e.den, e.deep, e.deepK); U.uWet.value = e.wet; G.hemi.color.set(e.hemi[0]); G.hemi.groundColor.set(e.hemi[1]); G.hemi.intensity = e.hemi[2]; G.moon.color.set(e.moon[0]); G.moon.intensity = e.moon[1]; G.moon.visible = e.moon[1] > 0; G.rain.visible = !!e.rain; G.rain.material.uniforms.dry.value.set(...(e.dry || [0, 0, 0, 0])); G.pPlate.u.ssr.value = G.noWet ? 0 : e.ssr; G.inks(e.inks); { const tint = (c, v) => { const l = G.lin(c), q = l[0] * .3 + l[1] * .55 + l[2] * .15 + 1e-4; v.set(...l.map(a => Math.min(5, a / q))); }; if (U.uSkyTop) { tint(e.skyc ?? 0x4a5aa8, U.uSkyTop.value); tint(e.skyl ?? e.skyc ?? 0x8a6aa0, U.uSkyLow.value); } } RH.sky.visible = !!e.sky; U.uGroup.value = this.group.slice();
    const s = this.spawns[spawn] || Object.values(this.spawns)[0]; if (RH.jobs) RH.jobs.into(this); RH.me.place(s); this.safe = { ...s }; if (RH.streamTowns && this.solids) RH.streamTowns(this, s); if (id !== 'home' && !d.fly) RH.solid.settle(this, RH.me); const c = this.view = { yaw: this.cam.yaw, pitch: this.cam.pitch, dist: this.cam.dist, h: this.cam.h, off: 0, at: new V3(s.x, s.y + this.cam.h, s.z) };
    this.camZone(1); Object.assign(c, this.want); this.rabbit = RH.cast.rabbit(); this.rabbit.root.visible = false; this.root.add(this.rabbit.root); if (RH.reveal && RH.reveal.into) RH.reveal.into(this, RH.S); if (spawn === 'hid' && this.spawns.hid) { RH.me.place(this.spawns.hid); this.safe = { ...this.spawns.hid }; c.at.set(this.spawns.hid.x, this.spawns.hid.y + this.cam.h, this.spawns.hid.z); }
  }
  // a big open place keeps its solids in a grid, so walking about costs the same however much city there is
  index() { const g = this.grid = new Map(), C = 10, m = 1; this.movers = []; for (const s of this.solids) { s.big = s.y1 - s.y0 > 2.4 && Math.min(s.x1 - s.x0, s.z1 - s.z0) > 1; if (s.move) { this.movers.push(s); continue; } for (let i = Math.floor((s.x0 - m) / C); i <= Math.floor((s.x1 + m) / C); i++) for (let j = Math.floor((s.z0 - m) / C); j <= Math.floor((s.z1 + m) / C); j++) { const k = i * 1000 + j; let l = g.get(k); if (!l) g.set(k, l = []); l.push(s); } } }
  around(x, z) { if (!this.grid) return this.solids; const l = this.grid.get(Math.floor(x / 10) * 1000 + Math.floor(z / 10)) || []; return this.movers.length ? l.concat(this.movers) : l; }
  along(a, b) { if (!this.grid) return this.solids; const o = new Set(this.movers), d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(d / 4)); for (let i = 0; i <= n; i++) for (const s of this.grid.get(Math.floor((a.x + (b.x - a.x) * i / n) / 10) * 1000 + Math.floor((a.z + (b.z - a.z) * i / n) / 10)) || []) o.add(s); return o; }
  // how far along a..b the first big thing is, 0..1
  ray(a, b, pad = .25, all = false) { const d = [b.x - a.x, b.y - a.y, b.z - a.z]; let best = 1; for (const s of this.along(a, b)) { if (s.off || !(s.big || all && s.y1 - s.y0 > 2)) continue; let t0 = 0, t1 = 1, ok = true; for (const [o, v, l, h] of [[a.x, d[0], s.x0 - pad, s.x1 + pad], [a.y, d[1], s.y0, s.y1 + pad], [a.z, d[2], s.z0 - pad, s.z1 + pad]]) { if (Math.abs(v) < 1e-6) { if (o < l || o > h) { ok = false; break; } continue; } let p = (l - o) / v, q = (h - o) / v; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); if (t0 > t1) { ok = false; break; } } if (ok && t0 > .01) best = Math.min(best, t0); } return best; }
  drop() { G.scene.remove(this.root); this.root.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.skeleton) o.skeleton.dispose(); }); for (const p of G.points) p.intensity = 0; G.bits.l.length = 0; }
  // ---- placing things (used by the area files)
  light(o) { const l = Object.assign({ x: 0, y: 3, z: 0, col: 0xffb45c, int: 1.6, range: 9, slot: -1 }, o); l.rgb = G.lin(l.col); this.L.push(l); return l; }
  cone(x, y, z, h, r, col, k = .2, group = 0) { const g = new T.CylinderGeometry(.12, r, h, 20, 1, true); g.translate(0, h / 2, 0); const m = new T.Mesh(g, G.coneMat(col, k, group)); m.position.set(x, y, z); this.root.add(m); return m; }
  pin(o) { const p = Object.assign({ id: 'p' + this.pins.length, on: true, x: 0, y: 0, z: 0 }, o); this.pins.push(p); return p; }
  clue(id, x, y, z, o = {}) { return this.pin({ kind: 'clue', id, x, y, z, ...o }); }
  spawn(n, x, y, z, face = 0) { if (typeof face === 'string') [n, x, y, z, face] = [face, n, x, y, z]; this.spawns[n] = { x, y, z, face }; } // either way round
  npc(who, x, y, z, face, o = {}) { if (this.allyou) { who = 'you'; o = { ...o, mask: 0 }; } const J = o.mask ? RH.masked(who, o.i) : RH.cast[who](o.i); J.root.position.set(x, y, z); J.root.rotation.y = face; this.root.add(J.root); const n = { who, J, x, y, z, hgt: (J.d ? J.d.s : 1.4 * (J.head ? .8 : 1)), face, base: face, pose: 'idle', r: 2.1, on: true, ...o }; this.npcs.push(n); return n; }
  door(o) { const d = Object.assign({ r: 1.7, y: 0, label: 'ENTRER' }, o); this.doors.push(d); return d; }
  zone(x0, z0, x1, z1, o) { this.zones.push({ x0, z0, x1, z1, y0: -99, y1: 99, ...o }); }
  trigger(x0, z0, x1, z1, fn, o = {}) { this.triggers.push({ x0, z0, x1, z1, y0: -99, y1: 99, fn, ...o }); }
  part(fn, mat) { const B = new RH.Builder(); fn(B); const m = B.one(mat); this.root.add(m); return m; }
  tick(fn) { this.ticks.push(fn); }
  power(i, v) { this.group[i] = v; }
  tag(name, on) { for (const s of this.solids) if (s.tag === name) s.off = !on; }
  // roll everything that moves round the ring: each thing keeps its shape and is carried by the frame it stands in
  roll() {
    const me = RH.me.J.root, on = !!G.R; for (const o of [me, ...this.root.children]) { const u = o.userData; if (u.still || (!on && !u.ox && !u.at && o.matrixAutoUpdate)) continue; const ox = u.ox || 0; o.matrixAutoUpdate = false; o.updateMatrix(); if (ox || u.at) o.matrix.premultiply(M1.makeTranslation(ox, u.oy || 0, u.oz || 0)); if (on) o.matrix.premultiply(G.frame(o.position.x + ox, M2)); o.matrixWorldNeedsUpdate = true; }
  }
  // ---- space
  ground(x, y, z, r = .16, step = .42) { const f = this.env.floor; let g = typeof f === 'function' ? f(x, z) : f ?? -999; for (const s of this.around(x, z)) if (!s.off && x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r && s.y1 <= y + step && s.y1 > g) g = s.y1; return g; }
  // the lowest thing over your head
  ceil(x, y, z, r = .16) { let c = 999; for (const s of this.around(x, z)) if (!s.off && s.y0 >= y && s.y0 < c && x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r) c = s.y0; return c; }
  push(p, r, h = 1.3, step = .42) { const near = this.around(p.x, p.z); for (let k = 0; k < 2; k++) for (const s of near) { if (s.off || p.y + step >= s.y1 || p.y + h <= s.y0) continue; const a = p.x - s.x0 + r, b = s.x1 + r - p.x, c = p.z - s.z0 + r, d = s.z1 + r - p.z; if (a <= 0 || b <= 0 || c <= 0 || d <= 0) continue; if (s.x1 - s.x0 < .7 && s.z1 - s.z0 < .7) { const cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2, R = Math.max(s.x1 - s.x0, s.z1 - s.z0) / 2 + r, X = p.x - cx, Z = (p.z - cz) || .01, l = Math.hypot(X, Z); if (l < R) { p.x = cx + X / l * R; p.z = cz + Z / l * R; p.hit = true; } continue; } const ex = p.x - clamp(p.x, s.x0, s.x1), ez = p.z - clamp(p.z, s.z0, s.z1); if (ex && ez) { const l = Math.hypot(ex, ez); if (l < r) { p.x += ex / l * (r - l); p.z += ez / l * (r - l); p.hit = true; } continue; } const m = Math.min(a, b, c, d); if (m === a) p.x -= a; else if (m === b) p.x += b; else if (m === c) p.z -= c; else p.z += d; p.hit = true; } }
  sees(a, b) { const d = [b.x - a.x, b.y - a.y, b.z - a.z]; for (const s of this.along(a, b)) { if (s.off) continue; let t0 = 0, t1 = 1, ok = true; for (const [o, v, l, h] of [[a.x, d[0], s.x0, s.x1], [a.y, d[1], s.y0, s.y1], [a.z, d[2], s.z0, s.z1]]) { if (Math.abs(v) < 1e-6) { if (o < l || o > h) { ok = false; break; } continue; } let p = (l - o) / v, q = (h - o) / v; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); if (t0 > t1) { ok = false; break; } } if (ok && t0 < .97 && t1 > .03) return false; } return true; }
  camZone() { const m = RH.me, w = { ...this.cam }; for (const z of this.zones) if (m.x > z.x0 && m.x < z.x1 && m.z > z.z0 && m.z < z.z1 && m.y >= z.y0 && m.y < z.y1) Object.assign(w, z.cam || z); this.want = { yaw: w.yaw, pitch: w.pitch, dist: w.dist, h: w.h }; }
  // ---- something you can get your hands on: the nearest edge ahead, no higher than up
  ledge(x, y, z, dx, dz, up, near = .5) {
    for (const r of [near, near + .3, near + .6]) { const px = x + dx * r, pz = z + dz * r, g = this.ground(px, y + up, pz, .06, 0); if (g < y + .5) continue; const X = x + dx * (r + .22), Z = z + dz * (r + .22); if (Math.abs(this.ground(X, y + up, Z, .06, 0) - g) > .3) continue; let ok = true; for (const s of this.around(X, Z)) if (!s.off && s.y1 > g + .1 && s.y0 < g + 1.4 && X > s.x0 - .12 && X < s.x1 + .12 && Z > s.z0 - .12 && Z < s.z1 + .12) { ok = false; break; } if (ok) return { x: X, y: g, z: Z }; } return null;
  }
  ladder(o) { const l = { y0: 0, r: 1.2, ...o }, f = l.face; this.door({ x: l.x, z: l.z, y: l.y0, r: l.r, label: 'GRIMPER', when: () => !RH.me.lad, fn: () => RH.me.onLadder(l) }); if (l.to) this.door({ x: l.to[0], z: l.to[2], y: l.to[1], r: 1.1, label: 'DESCENDRE', when: () => !RH.me.lad, fn: () => { RH.me.y = l.y1; RH.me.onLadder(l); } }); void f; (this.lads ||= []).push(l); return l; }
  // crates stacked so you can get up on something
  steps(B, x, y, z, h, s = 1) { const P = RH.props, c = [0x8a6a40, 0x9a7a4a, 0x7a5a3a]; P.crate(B, x + .9, y, z + .5, 1.1, c[0], .1); P.crate(B, x, y, z - .4, 1.2, c[1]); P.crate(B, x, y + 1.2, z - .4, 1, c[2], .15); void s; void h; }
  bar(x, y, z) { return this.pin({ kind: 'bar', x, y, z }); }
  // ---- things to hit, and people who hit back
  targets() { return this.hitl ? [...this.foes, ...this.hitl.filter(h => !h.dead)] : this.foes; }
  hittable(o) { const h = Object.assign({ y: 0, rad: .4, hp: 1 }, o); h.struck = (m, w, me) => { h.hp -= m.d; if (h.onHit) h.onHit(h, m, w, me); if (h.hp <= 0 && !h.dead) { h.dead = !h.keep; if (h.onBreak) h.onBreak(h); } }; (this.hitl ||= []).push(h); return h; }
  foe(kind, x, y, z, o = {}) {
    const K = FOE[kind] || FOE.watcher, J = o.J || RH.cast[kind]?.() || RH.cast.watcher(), f = { kind, J, x, y, z, face: o.face ?? Math.random() * 6, state: 'wait', v: 0, t: Math.random() * 9, cool: 0, sight: 10, home: { x, y, z }, kx: 0, kz: 0, vy: 0, stun: 0, ...K, ...o }; if (!f.custom && !f.fair) { const T = RH.tough(); f.hp = Math.round(f.hp * (1.6 + .3 * T)); f.windup = J.body ? Math.max(.5, f.windup * (1.18 - .16 * T)) : Math.max(.36, f.windup * (.82 - .08 * T)); f.rest *= .62 - .1 * T; } f.max = f.hp; J.root.position.set(x, y, z); this.root.add(J.root); if (f.tool) RH.hold(J, f.tool); f.pin = this.pin({ kind: 'foe', foe: f, x, y: y + 1.7, z }); this.foes.push(f);
    f.struck = (m, w, me) => this.strike(f, m, w, me); if (o.arrive !== false) { G.bits.burst({ x, y: y + 1, z }, 26, { c: [.75, .7, .6], sp: 3, up: 4, s: .13, flut: 1, g: 3, life: 1.6 }); RH.audio.fx('arrive'); } return f;
  }
  // fists up and looking at you. Not when they're reeling, on the floor, or have just swung and missed
  guarding(f) { return f.J.body && !f.custom && f.guards !== 0 && f.state === 'walk' && !(f.stun > 0) && !f.fell && !(f.gap > 0) && !(f.wind > 0 && f.did); }
  // how long until it lands, if you're where it's going to land
  coming(f, m) { if (!(f.wind > 0) || f.did || !f.J.body || f.custom) return -1; const x = m.x - f.x, z = m.z - f.z; if (Math.hypot(x, z) > f.reach + 1 || Math.abs(m.y - f.y) > 1.7 || Math.abs(ang(f.face, Math.atan2(x, z))) > 1.1) return -1; return (f.wind - f.windup * .4 + Math.max(0, f.hold || 0)) / (RH.belief > .5 ? .55 : 1); }
  // something of yours has just met something of theirs
  strike(f, m, w, me) {
    if (f.state === 'down' || f.dead) return false; if (f.onHit && f.onHit(f, m, w, me) === false) return false; const a = Math.atan2(f.x - me.x, f.z - me.z), hv = f.heavy || 1, body = f.J.body && !f.custom, facing = Math.abs(ang(f.face, a + Math.PI)) < 1.1;
    for (const o of this.foes) if (o !== f && o.state === 'wait' && Math.hypot(o.x - f.x, o.z - f.z) < 9 && !o.custom) o.state = 'walk';
    // they saw it coming
    if (w && me === RH.me && facing && this.guarding(f)) { const go = f.wind > 0; if (w.pries && !go && RH.arms.pry(f, this)) return true; f.awake = 1; if (!go) { f.block = .3; f.kx = Math.sin(a) * (m.big ? 4.5 : 1.6); f.kz = Math.cos(a) * (m.big ? 4.5 : 1.6); f.toks = this.t - (f.tokT ?? -9) < 1.6 ? (f.toks || 0) + 1 : 1; f.tokT = this.t; if (f.toks >= (RH.tough() > .4 ? 1 : RH.tough() > .1 ? 2 : 3)) { f.toks = 0; f.cool = 0; f.mad = 1; f.away = 0; f.block = .12; } } me.bounce(a); const F = RH.S.f; if ((F.tok = (F.tok || 0) + 1) === 1 || F.tok === 9) RH.ui.toast('Il est en garde. Attends le « ! », puis COUP pile quand il frappe.', 5); RH.jolt(f.J, -2.2, 0, 0); RH.audio.fx('knock'); RH.pow('TOC', f.x, f.y + 1.7, f.z, 0); G.bits.burst({ x: (f.x + me.x) / 2, y: f.y + 1.25, z: (f.z + me.z) / 2 }, 5, { c: [1, .95, .8], sp: 3, up: 1, s: .05, g: 6, life: .3 }); return false; }
    const k = m.kb / hv; f.hp -= m.d; f.kx = Math.sin(a) * k; f.kz = Math.cos(a) * k; f.stun = Math.max(f.stun, (m.stun || (m.big ? .7 : .34)) / hv); if (!f.fell) f.face = a + Math.PI; f.flash = .12; f.state = f.state === 'wait' ? 'walk' : f.state; f.wind = 0; f.open = 0; f.block = 0; f.awake = 1; f.combo = 0; f.took = this.t - (f.tookT ?? -9) < 1.1 ? (f.took || 0) + 1 : 1; f.tookT = this.t; f.gap = Math.max(f.gap || 0, f.stun + .12);
    // one good go each. In a rush, it's over sooner
    if (w && me === RH.me && !f.custom && !m.big && !f.fell && f.hp > 0 && f.took >= (me.slop ? 2 : 4)) { f.stun = .07; f.gap = 0; f.cool = 0; f.away = 0; f.took = 0; f.mad = 1; f.kx *= .4; f.kz *= .4; } if (f.J.mask && f.J.want !== 2) { f.J.want = 2; RH.audio.fx('slack'); }
    if (body) { const [x, y, z] = JOLT[m.k] || JOLT.jabR; RH.jolt(f.J, x / Math.sqrt(hv), y / Math.sqrt(hv), z / Math.sqrt(hv)); }
    G.bits.burst({ x: f.x, y: f.y + 1.3, z: f.z }, m.big ? 16 : 8, { c: f.paper || [.85, .8, .68], sp: 4, up: 3, s: .1, flut: 1, g: 4, life: 1.1, vx: Math.sin(a) * 3, vz: Math.cos(a) * 3 });
    if (f.hp <= 0) { f.state = 'down'; f.dt = 0; f.vy = m.up || (m.big ? 4.6 : 2.4); f.kx *= 1.25; f.kz *= 1.25; f.bowled = null; if (!f.fell) { f.tip = 0; f.tipv = (m.big ? 4.2 : 2.4) / Math.sqrt(hv); } RH.S.f.beat = (RH.S.f.beat || 0) + 1; if (f.onDown) f.onDown(f); }
    else if (m.big && body && !f.fell && hv < 1.6 && !f.noFall) { f.fell = .001; f.up = 0; f.tip = 0; f.tipv = 3.4; f.vy = m.up || 2.6; f.bowled = null; } return true;
  }
  // going over like a cut tree, with a bit of a bounce at the end. What's in the way gets it too
  topple(f, dt) {
    const g = this.ground(f.x, f.y + .5, f.z), v0 = f.vy; f.vy -= 18 * dt; f.y += (v0 + f.vy) / 2 * dt; const on = f.y <= g; if (on) { if (f.vy < -5 && !f.thud) { f.thud = 1; RH.shake(.1); } f.y = g; f.vy = f.vy < -3 ? -f.vy * .22 : 0; }
    f.tipv += (on ? 9.5 : 1.5) * Math.sin(Math.max(.12, f.tip)) * dt; f.tip += f.tipv * dt; if (f.tip > 1.5) { f.tip = 1.5; if (f.tipv > 1.2) { RH.audio.fx('land'); G.bits.burst({ x: f.x - Math.sin(f.face) * .8, y: f.y + .1, z: f.z - Math.cos(f.face) * .8 }, 7, { c: [.4, .4, .42], sp: 2.4, up: 1.4, s: .09, life: .45 }); } f.tipv = f.tipv > 1.2 ? -f.tipv * .24 : 0; }
    const sp = Math.hypot(f.kx, f.kz); if (sp > 3) for (const o of this.foes) { if (o === f || o.state === 'down' || o.fell || o.custom || !o.J.body || (f.bowled && f.bowled.includes(o)) || Math.abs(o.y - f.y) > 1.4 || Math.hypot(o.x - f.x, o.z - f.z) > .95) continue; (f.bowled ||= []).push(o); this.strike(o, { k: 'body', d: 1, kb: sp * .8, big: sp > 6 }, null, { x: o.x - f.kx, z: o.z - f.kz }); RH.pow('BONK', o.x, o.y + 1.7, o.z, 0); RH.audio.fx('punch'); f.kx *= .6; f.kz *= .6; }
    return on;
  }
  gone(f, why) { if (f.dead) return; f.dead = true; this.root.remove(f.J.root); this.pins = this.pins.filter(p => p !== f.pin); this.foes = this.foes.filter(q => q !== f); if (why === 'quiet') return; G.bits.burst({ x: f.x, y: f.y + .6, z: f.z }, 46, { c: f.paper || [.8, .75, .65], sp: 5, up: 5, s: .15, flut: 1, g: 3, life: 2.4, floor: f.y }); RH.audio.fx('rip'); RH.me.addOb(-4); if (why === 'beat') { const n = f.btn ?? 2; for (let i = 0; i < n; i++) this.drop1(f.x, f.y, f.z, i); } f.onGone && f.onGone(f, why); }
  // buttons: the only money anybody down here will take
  drop1(x, y, z, i = 0) { const m = this.part(q => { q.push(0, 0, 0, 0, 1, Math.PI / 2); q.cyl(0, -.03, 0, .17, .06, [0xf2c230, 0xd05a6a, 0x5ac0b0, 0x4a78c0][i % 4], { n: 12, emi: .5 }); for (const s of [-1, 1]) for (const r of [-1, 1]) q.cyl(s * .05, .03, r * .05, .022, .012, 0x17151c, { n: 6 }); q.pop(); }, G.matFlat), a = Math.random() * 6.28, b = { x, y: y + .8, z, vx: Math.sin(a) * 2.4, vz: Math.cos(a) * 2.4, vy: 4 + Math.random() * 2, t: 0, m }; (this.btns ||= []).push(b); }
  stepBtns(dt) { if (!this.btns) return; const e = RH.me; this.btns = this.btns.filter(b => { b.t += dt; const g = this.ground(b.x, b.y + .3, b.z, .05); b.vy -= 16 * dt; b.y += b.vy * dt; if (b.y < g + .25) { b.y = g + .25; b.vy = b.vy < -2 ? -b.vy * .45 : 0; b.vx *= .6; b.vz *= .6; } const dx = e.x - b.x, dy = e.y + .8 - b.y, dz = e.z - b.z, d = Math.hypot(dx, dy, dz); if (b.t > .5 && d < 3.4) { const k = 11 * dt / d; b.x += dx * k; b.y += dy * k; b.z += dz * k; if (d < .7) { this.root.remove(b.m); RH.coins(1); return false; } } else { b.x += b.vx * dt; b.z += b.vz * dt; } b.m.position.set(b.x, b.y, b.z); b.m.rotation.y = b.t * 3; if (b.t > 40) { this.root.remove(b.m); return false; } return true; }); }
  stepFoes(dt) {
    const m = RH.me, look = RH.belief > .5, me = { x: m.x, y: m.y + .8, z: m.z }, busy = RH.busy(), tough = RH.tough(), most = tough > .5 ? 3 : 2; let hands = 0; for (const f of this.foes) if (f.wind > 0) hands++;
    for (const f of [...this.foes]) {
      f.flash = (f.flash || 0) - dt; if (f.custom) { f.custom(f, dt); this.place(f); continue; }
      f.t += dt; f.cool -= dt; f.block = (f.block || 0) - dt; f.gap = (f.gap || 0) - dt; const dx = m.x - f.x, dz = m.z - f.z, d = Math.hypot(dx, dz), dy = Math.abs(m.y - f.y), body = !!f.J.body, to = Math.atan2(dx, dz); let v = 0, sv = 0, k = 'watch', u = 0; if (this.grid && d > 70 && f.state === 'wait') { f.J.root.visible = false; if (f.cop && f.idle) { f.v = f.idle(f, dt) || 0; f.x += Math.sin(f.face) * f.v * dt; f.z += Math.cos(f.face) * f.v * dt; } continue; } f.J.root.visible = true;
      // pushed about, sometimes into something
      const kk = Math.hypot(f.kx, f.kz); if (kk > .2) { f.hit = false; const bx = f.x + f.kx * dt, bz = f.z + f.kz * dt; this.slide(f, f.kx * dt, f.kz * dt); if (f.hit && kk > 5.5 && !(f.slam > 0)) { const px = f.x - bx, pz = f.z - bz, l = Math.hypot(px, pz) || 1, o = (f.kx * px + f.kz * pz) / l; if (o < -3) { f.slam = .6; f.kx -= px / l * o * 1.35; f.kz -= pz / l * o * 1.35; f.kx *= .5; f.kz *= .5; f.stun = Math.max(f.stun, .6); if (f.state !== 'down') { f.hp -= 1; if (f.hp <= 0) { f.hp = 1; this.strike(f, { k: 'body', d: 1, kb: 1 }, null, { x: f.x - f.kx, z: f.z - f.kz }); } } if (body) RH.jolt(f.J, -9, 0, 3); RH.pow('CRAC', f.x, f.y + 1.6, f.z, 1); RH.audio.fx('punch'); RH.shake(.25); } } const q = Math.exp(-(f.state === 'down' || f.fell ? 2.4 : 6) * dt); f.kx *= q; f.kz *= q; } f.slam = (f.slam || 0) - dt;
      if (f.state === 'down') { f.dt += dt; if (body) this.topple(f, dt); else { f.vy -= 18 * dt; f.y += f.vy * dt; const g = this.ground(f.x, f.y + .5, f.z); if (f.y < g) { f.y = g; f.vy = 0; } } if (f.dt > (body ? 1.25 : .95) || f.y < -14) { this.gone(f, 'beat'); continue; } k = 'down'; }
      else if (f.fell) { // flat on their back, and up again
        f.stun = 0; f.wind = 0; if (!f.up) { this.topple(f, dt); f.fell += dt; k = 'down'; if (f.fell > .95 && f.tip > 1.4) f.up = .001; } else { f.up += dt / .62; k = 'rise'; f.tip = 1.5 * (1 - RH.sm(.1, .85, f.up)); f.tipv = 0; if (f.up >= 1) { f.fell = 0; f.up = 0; f.thud = 0; f.cool = Math.max(f.cool, .35); } }
      }
      else if (f.stun > 0) { f.stun -= dt; k = 'hurt'; f.wind = 0; }
      else if (f.state === 'wait') { if (!m.under && d < f.sight && dy < 2.6 && this.sees({ x: f.x, y: f.y + 1.6, z: f.z }, me)) { f.state = 'walk'; RH.audio.fx('notice'); } else if (f.idle) v = f.idle(f, dt) || 0; else f.face += Math.sin(f.t * .4) * dt * .2; }
      else if (!busy) {
        const close = body && !f.aim && d < 5 && dy < 1.9;
        if (f.wind > 0) { // drawn back, a step in with the blow, and then it's their turn to be open
          if (f.hold > 0 && f.wind < f.windup * .68) f.hold -= dt * (look ? .55 : 1); else f.wind -= dt * (look ? .55 : 1); u = 1 - f.wind / f.windup; k = 'atk'; if (u > .40 && u < .64 && d > 1.15) v = Math.min(5.2, (d - 1.05) * 9); if (!f.did && u > .60) { f.did = 1; RH.audio.fx('whoosh'); if (d < f.reach + .25 && dy < 1.7 && Math.abs(ang(f.face, to)) < 1) { const missed = m.hopT > .06; m.struck(f.dmg + (HEAVY[f.mv] && f.dmg < 2 && tough > .1 ? 1 : 0), f, { ob: f.ob, kb: f.kb, word: f.word, foe: f, m: f.mv }); if (missed && body) { f.combo = 0; f.open = .9; RH.pow('RATÉ', f.x, f.y + 1.9, f.z, 0); } } else if (body) { f.combo = 0; f.open = .5; } } if (u < .45) f.face += ang(f.face, to) * Math.min(1, dt * 7);
          if (f.wind <= 0) { hands--; f.wind = 0; if (f.open) { f.stun = f.gap = f.open; f.took = 0; f.open = 0; f.cool = f.rest; } else if (f.combo > 0 && d < f.reach + .7) { f.combo--; f.mv = f.mv === 'jabR' ? 'jabL' : 'jabR'; f.wind = f.windup * .8; f.did = 0; hands++; } else { f.cool = f.rest * (.7 + Math.random() * .6); f.away = .35; } } }
        else if (m.hidden || m.under) v = 0;
        else if (d < f.reach + (body ? .5 : 0) && dy < 1.7 && f.cool <= 0 && hands < most) { f.wind = f.windup * (f.mad ? .82 : 1); f.hold = !f.mad && body && Math.random() < .4 * tough ? .18 + Math.random() * .26 : 0; f.mad = 0; f.did = 0; hands++; f.block = 0; const mv = f.move || 'jabR', bare = !f.tool && (mv === 'jabR' || mv === 'jabL'); f.mv = bare ? ['jabR', 'jabL', 'hookL', 'upR', 'kick'][Math.floor(Math.random() * 5)] : mv === 'swingR' && Math.random() < .4 ? 'swingL' : mv; f.combo = bare && f.mv !== 'kick' && Math.random() < .5 + .25 * tough ? 1 + (Math.random() < tough) : 0; }
        else if (close) { // near enough to be careful: fists up, going round you, in when it's their go
          k = 'fight'; const go = f.cool <= .15 && hands < most, want = go ? f.reach * .8 : f.reach + .9 + (f.ph0 ||= Math.random()) * .8; f.side ||= Math.random() < .5 ? 1 : -1; if ((f.turn = (f.turn || 1 + Math.random() * 2) - dt) < 0) { f.turn = 1.2 + Math.random() * 2; f.side *= -1; }
          v = clamp((d - want) * 2.6, -1.9, f.speed) * (look ? .5 : 1); sv = go || d > want + 1 ? 0 : f.side * 1.25 * (look ? .5 : 1); if ((f.away = (f.away || 0) - dt) > 0) v = Math.min(v, -1.7);
          // hands up if you're about to swing
          if (m.atk && !m.atk.did && d < 2.6 && f.sawAt !== m.atk && f.guards !== 0) { f.sawAt = m.atk; f.block = Math.max(f.block, .24); } if (f.block > 0) { k = 'block'; v = sv = 0; }
        }
        else if (d > f.reach * .8 && (dy < 4 || f.aim)) v = f.speed * (look ? .5 : 1) * (1 + RH.S.ob * .003); else if (f.cool > 0 && d < f.reach) v = -.9;
        if (d > 26 && !f.keep) f.state = 'wait';
      }
      f.v = damp(f.v, v, 9, dt); f.sv = damp(f.sv || 0, sv, 9, dt); if (f.state === 'walk' && !(f.wind > 0) && !(f.stun > 0) && !f.fell) f.face += ang(f.face, (f.aim ? Math.atan2(f.aim.x - f.x, f.aim.z - f.z) : to) + (d > 5 && !f.cop ? Math.sin(f.t * .9) * .35 : 0)) * Math.min(1, dt * 7); if (f.lim) f.x = clamp(f.x, f.lim[0], f.lim[1]);
      const wasX = f.x, wasZ = f.z; if (f.state !== 'down' && !f.fell) { if (Math.abs(f.v) + Math.abs(f.sv) > .02) { const s = Math.sin(f.face), c = Math.cos(f.face); f.hit = false; this.slide(f, (s * f.v + c * f.sv) * dt, (c * f.v - s * f.sv) * dt); if (f.hit && f.sv) f.side *= -1; if (!f.climbs && f.state === 'walk' && (f.v < 0 || Math.abs(f.sv) > .3) && this.ground(f.x, f.y, f.z) < f.y - .8) { f.x = wasX; f.z = wasZ; f.side *= -1; } for (const o of this.foes) if (o !== f && !o.fell && o.state !== 'down') { const ox = f.x - o.x, oz = f.z - o.z, ol = Math.hypot(ox, oz); if (ol < 1.15 && ol > .01) { f.x += ox / ol * (1.15 - ol) * .5; f.z += oz / ol * (1.15 - ol) * .5; } } if (body && d < .62 && dy < 1) { f.x -= dx / (d || 1) * (.62 - d); f.z -= dz / (d || 1) * (.62 - d); } if (f.hit) { f.x += Math.cos(f.face) * dt * (f.t % 6 > 3 ? 1.8 : -1.8); if (f.state === 'walk' && f.climbs) { const l = this.ledge(f.x, f.y, f.z, Math.sin(f.face), Math.cos(f.face), 2.6); if (l && l.y <= m.y + .6) { f.x = l.x; f.y = l.y; f.z = l.z; } } } } const g = this.ground(f.x, f.y, f.z); if (g > f.y - 1.6 || f.climbs && g > -50) f.y = damp(f.y, g, 14, dt); else if (g < -50) { f.x -= Math.sin(f.face) * f.v * dt * 1.5; f.z -= Math.cos(f.face) * f.v * dt * 1.5; } }
      if (!body) { f.J.root.rotation.z = k === 'hurt' ? .3 * Math.sin(f.t * 24) : f.v > .1 ? .16 * Math.sin(f.t * 11) : 0; f.J.root.scale.setScalar(f.big || 2.1); if (f.J.head) f.J.head.rotation.x = k === 'atk' ? -.5 * Math.sin(u * 3.1) : 0; } else { const vv = [f.sv, f.v]; f.J.far = d > 18; shade(f.J, d < 15); RH.pose(f.J, k === 'atk' ? { k, m: { k: f.mv || f.move || 'jabR' }, u, foe: 1, tool: f.tool } : k === 'fight' || k === 'block' ? { k, mv: vv, tool: f.tool } : k === 'watch' ? { k: f.v > 2.2 ? 'run' : 'watch', mv: vv } : k === 'hurt' ? { k, mv: [0, 0] } : { k, tip: f.tip, tipv: f.tipv, u: f.up }, this.t, dt); } this.place(f);
    }
    if (RH.S.ob > 62 && this.haunts.length && !busy && this.foes.filter(f => !f.custom).length < 3 && (this.hauntT = (this.hauntT || 0) + dt) > 9) { this.hauntT = 0; const h = this.haunts.map(h => ({ h, d: Math.hypot(h[0] - m.x, h[2] - m.z) })).filter(q => q.d > 7).sort((a, b) => a.d - b.d)[0]; if (h) this.foe('watcher', ...h.h, { sight: 30 }); }
  }
  place(f) { f.J.root.position.set(f.x, f.y, f.z); f.J.root.rotation.y = f.face; f.pin.x = f.x; f.pin.y = f.y + (f.pinY ?? 1.75); f.pin.z = f.z; }
  // ---- one step
  step(dt) {
    this.t += dt; const m = RH.me, S = RH.S;
    if (this.def.fly) { for (const f of this.ticks) f(dt, this.t); return; }
    for (let i = 0; i < 24; i++) U.uGroup.value[i] = damp(U.uGroup.value[i], this.group[i], 5, dt);
    this.stepFoes(dt); this.stepBtns(dt); for (const f of this.ticks) f(dt, this.t);
    for (const n of this.npcs) { const d = Math.hypot(m.x - n.x, m.z - n.z); n.J.far = d > 18; shade(n.J, d < 15); n.J.root.visible = n.on && !(this.grid && d > 42 && RH.talking !== n); if (!n.J.root.visible) continue; let look, k = n.pose; if (d < 5 && Math.abs(m.y - n.y) < 2 && !n.stay) { const a = ang(n.face, Math.atan2(m.x - n.x, m.z - n.z)); if (RH.talking === n) { n.face += a * Math.min(1, dt * 6); k = n.pose === 'idle' ? 'talk' : n.pose; look = 0; } else look = clamp(a, -1, 1); } else n.face += ang(n.face, n.base) * Math.min(1, dt * 2); n.J.root.position.set(n.x, n.y, n.z); n.J.root.rotation.y = n.face; if (n.J.body) RH.pose(n.J, { k, look, h: n.h, o: n.o, v: 0 }, this.t, dt); else if (n.J.head) { n.J.head.rotation.y = (look || 0) * .8 + .2 * Math.sin(this.t * .8 + x0(n)); n.J.root.rotation.z = RH.talking === n ? .08 * Math.sin(this.t * 9) : 0; } }
    for (const t of this.triggers) if (!t.done && m.x > t.x0 && m.x < t.x1 && m.z > t.z0 && m.z < t.z1 && m.y >= t.y0 && m.y < t.y1 && !RH.busy()) { if (!t.again) t.done = true; t.fn(this); }
    // the rabbit waits where the story does
    const g = RH.goal = (RH.jobs && RH.jobs.goal(this)) || (this.def.goal ? this.def.goal(S, this) : null), r = this.rabbit; if (g) { const key = g.x + '_' + g.z; if (key !== this.gkey) { this.gkey = key; this.rs = 0; } const gy = g.y ?? 0, d = Math.hypot(g.x - m.x, g.z - m.z); if (!this.rs && d < 3.2 && Math.abs(gy - m.y) < 2.5) { this.rs = .001; RH.audio.fx('thump'); } if (this.rs) this.rs += dt; const hop = Math.abs(Math.sin(this.rs * 9)) * .5; r.root.visible = d < 34 && !(this.rs > .9) && !g.quiet; r.root.position.set(g.x + (this.rs || 0) * 5 * (g.x > m.x ? 1 : -1), gy + (this.rs ? hop : 0), g.z); r.root.rotation.y = this.rs ? (g.x > m.x ? 1.57 : -1.57) : Math.atan2(m.x - g.x, m.z - g.z); r.root.scale.setScalar(clamp(1 - ((this.rs || 0) - .6) * 3) * 1.25); r.head.rotation.x = .12 * Math.sin(this.t * 7) * (this.t % 4 < 1 ? 1 : 0); } else r.root.visible = false;
  }
  drawTies() { const s = G.strands; s.begin(); for (const x of this.extra || []) s.line(x.a, x.b, x); s.end(); }
}
RH.Area = Area;

// ---- the sky: flat colour that hatches over towards the top, cut-out stars, and a moon that looks back when you stare
RH.makeSky = () => {
  const m = new T.Mesh(new T.SphereGeometry(200, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { top: U.uSkyTop ||= { value: new V3(1, 1, 1) }, low: U.uSkyLow ||= { value: new V3(1, 1, 1) }, key: U.uKey, b: U.uBelief, uTime: U.uTime, dawn: { value: 0 }, stars: { value: 0 }, eyeo: { value: 0 }, grd: { value: 0 } }, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 top,low;uniform float key,b,uTime,dawn,stars,eyeo,grd;float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
void main(){vec3 n=normalize(d);float y=n.y,t=.46-.27*smoothstep(.10,.62,y)*(1.-dawn)-.40*stars*smoothstep(.0,.16,y);t*=smoothstep(-.12,-.09,y);
vec2 g=vec2(atan(n.x,-n.z)*22.,y*26.),i=floor(g),f=fract(g)-.5;f-=(vec2(h(i),h(i+7.))-.5)*.6;float s=h(i+3.),r=.03+.10*h(i+5.)*(1.+stars*.6),star=step(abs(f.x)+abs(f.y)+2.2*sqrt(abs(f.x*f.y)),r*(.85+.15*sin(uTime*2.+s*40.)));if(s>.80-stars*.45&&y>.08-stars*.05)t=mix(t,.97,star*(1.-dawn));
vec3 md=normalize(vec3(-.32,.30,-1.)),mx=normalize(cross(md,vec3(0,1,0)));vec2 q=vec2(dot(n,mx),dot(n,cross(mx,md)))/.115;float l=length(q),a=atan(q.y,q.x),front=step(0.,dot(n,md));
float ray=step(1.16,l)*step(l,1.34+.12*step(.5,fract(a*3.8197)))*step(.5,fract(a*7.6394+.25)),cr=step(length(q-vec2(.34,.28)),.24)+step(length(q-vec2(-.38,-.12)),.17)+step(length(q-vec2(.12,-.5)),.13),moon=.97-.27*min(cr,1.);
float lid=step(abs(q.y)+q.x*q.x*.62,.62),iris=step(l,.44),pup=step(length(q*vec2(1.5,.8)),.19);float eye=mix(.02,mix(.97,mix(.46,.02,pup),iris),lid);moon=mix(moon,1.-eye,step(.5,max(b,eyeo)));
if(grd>.01){vec2 w=abs(fract(vec2(atan(n.x,-n.z)*5.,y*7.))-.5);t=mix(t,.86,grd*step(.02,y)*step(.478,max(w.x,w.y))*step(h(floor(vec2(atan(n.x,-n.z)*5.,y*7.)+.5)+floor(uTime*3.)),.93));}
t=mix(t,moon,step(l,1.)*front*(1.-dawn));t=mix(t,.97,ray*front*(1.-dawn));
vec2 z=vec2(atan(n.x,-n.z)-.25,y-.03);float sr=length(z),sa=atan(z.y,z.x),sun=step(sr,.10)+step(.5,fract(sa*4.7746))*step(.125,sr)*step(sr,.8);t=mix(t,min(.97,t+.51*min(sun,1.)),dawn*step(0.,y+.03));
gl_FragColor=vec4(-log(1.-t)/key*mix(mix(low,top,smoothstep(-.02,.34,y)),vec3(1.),smoothstep(.8,.94,t)),0.);}` }));
  m.frustumCulled = false; m.renderOrder = -1; RH.sky = m; G.scene.add(m);
};
})();
