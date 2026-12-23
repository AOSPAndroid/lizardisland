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
class Area {
  constructor(id, spawn) {
    const d = this.def = RH.areas[id] || RH.place(id); Object.assign(this, { id, t: 0, L: [], pins: [], npcs: [], doors: [], triggers: [], foes: [], ticks: [], zones: [], spawns: {}, haunts: [], cams: [], group: new Array(24).fill(1), root: new T.Group(), calm: [] });
    const e = this.env = Object.assign({ free: 0, fog: 0x0b1220, near: 24, den: .028, deep: -99, deepK: .1, hemi: [0x7f92c8, 0x2a2230, .34], moon: [0xa8bcff, .62], dir: [-14, 26, 13], rain: 1, sky: 1, wet: 1, ssr: 1, floor: 0, inks: [0x17130f, 0xf2b417], music: 'street', cam: {} }, typeof d.env === 'function' ? d.env(RH.S) : d.env); G.R = U.uR.value = e.R || 0;
    this.cam = Object.assign({ yaw: 0, pitch: .44, dist: 14.5, h: 1.25 }, e.cam); this.B = new RH.Builder(); this.V = new RH.Builder(); this.B.R = this.V.R = G.R;
    d.build(this.B, this, RH.S); const still = (m) => { m.userData.still = 1; this.root.add(m); }; still(this.B.mesh()); if (this.V.tris.length) still(this.V.mesh(G.matVeil)); this.solids = this.B.solids; this.B = this.V = null; if (d.free) this.index();
    G.scene.add(this.root);
    U.uFog.value.set(e.near, e.den, e.deep, e.deepK); U.uWet.value = e.wet; G.hemi.color.set(e.hemi[0]); G.hemi.groundColor.set(e.hemi[1]); G.hemi.intensity = e.hemi[2]; G.moon.color.set(e.moon[0]); G.moon.intensity = e.moon[1]; G.moon.visible = e.moon[1] > 0; G.rain.visible = !!e.rain; G.rain.material.uniforms.dry.value.set(...(e.dry || [0, 0, 0, 0])); G.pPlate.u.ssr.value = G.noWet ? 0 : e.ssr; G.inks(e.inks); { const tint = (c, v) => { const l = G.lin(c), q = l[0] * .3 + l[1] * .55 + l[2] * .15 + 1e-4; v.set(...l.map(a => Math.min(5, a / q))); }; if (U.uSkyTop) { tint(e.skyc ?? 0x4a5aa8, U.uSkyTop.value); tint(e.skyl ?? e.skyc ?? 0x8a6aa0, U.uSkyLow.value); } } RH.sky.visible = !!e.sky; U.uGroup.value = this.group.slice();
    const s = this.spawns[spawn] || Object.values(this.spawns)[0]; if (RH.jobs) RH.jobs.into(this); RH.me.place(s); this.safe = { ...s }; const c = this.view = { yaw: this.cam.yaw, pitch: this.cam.pitch, dist: this.cam.dist, h: this.cam.h, off: 0, at: new V3(s.x, s.y + this.cam.h, s.z) };
    this.camZone(1); Object.assign(c, this.want); this.rabbit = RH.cast.rabbit(); this.rabbit.root.visible = false; this.root.add(this.rabbit.root);
  }
  // a big open place keeps its solids in a grid, so walking about costs the same however much city there is
  index() { const g = this.grid = new Map(), C = 10, m = 1; this.loose = []; for (const s of this.solids) { s.big = s.y1 - s.y0 > 2.4 && Math.min(s.x1 - s.x0, s.z1 - s.z0) > 1; if (s.move) { this.loose.push(s); continue; } for (let i = Math.floor((s.x0 - m) / C); i <= Math.floor((s.x1 + m) / C); i++) for (let j = Math.floor((s.z0 - m) / C); j <= Math.floor((s.z1 + m) / C); j++) { const k = i * 1000 + j; let l = g.get(k); if (!l) g.set(k, l = []); l.push(s); } } }
  around(x, z) { if (!this.grid) return this.solids; const l = this.grid.get(Math.floor(x / 10) * 1000 + Math.floor(z / 10)) || []; return this.loose.length ? l.concat(this.loose) : l; }
  along(a, b) { if (!this.grid) return this.solids; const o = new Set(this.loose), d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(d / 4)); for (let i = 0; i <= n; i++) for (const s of this.grid.get(Math.floor((a.x + (b.x - a.x) * i / n) / 10) * 1000 + Math.floor((a.z + (b.z - a.z) * i / n) / 10)) || []) o.add(s); return o; }
  // how far along a..b the first big thing is, 0..1
  ray(a, b, pad = .25, all = false) { const d = [b.x - a.x, b.y - a.y, b.z - a.z]; let best = 1; for (const s of this.along(a, b)) { if (s.off || !(s.big || all && s.y1 - s.y0 > 2)) continue; let t0 = 0, t1 = 1, ok = true; for (const [o, v, l, h] of [[a.x, d[0], s.x0 - pad, s.x1 + pad], [a.y, d[1], s.y0, s.y1 + pad], [a.z, d[2], s.z0 - pad, s.z1 + pad]]) { if (Math.abs(v) < 1e-6) { if (o < l || o > h) { ok = false; break; } continue; } let p = (l - o) / v, q = (h - o) / v; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); if (t0 > t1) { ok = false; break; } } if (ok && t0 > .01) best = Math.min(best, t0); } return best; }
  drop() { G.scene.remove(this.root); this.root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); for (const p of G.points) p.intensity = 0; G.bits.l.length = 0; }
  // ---- placing things (used by the area files)
  light(o) { const l = Object.assign({ x: 0, y: 3, z: 0, col: 0xffb45c, int: 1.6, range: 9, slot: -1 }, o); l.rgb = G.lin(l.col); this.L.push(l); return l; }
  cone(x, y, z, h, r, col, k = .2, group = 0) { const g = new T.CylinderGeometry(.12, r, h, 20, 1, true); g.translate(0, h / 2, 0); const m = new T.Mesh(g, G.coneMat(col, k, group)); m.position.set(x, y, z); this.root.add(m); return m; }
  pin(o) { const p = Object.assign({ id: 'p' + this.pins.length, on: true, x: 0, y: 0, z: 0 }, o); this.pins.push(p); return p; }
  clue(id, x, y, z, o = {}) { return this.pin({ kind: 'clue', id, x, y, z, ...o }); }
  spawn(n, x, y, z, face = 0) { this.spawns[n] = { x, y, z, face }; }
  npc(who, x, y, z, face, o = {}) { if (this.allyou) { who = 'you'; o = { ...o, mask: 0 }; } const J = o.mask ? RH.masked(who, o.i) : RH.cast[who](o.i); J.root.position.set(x, y, z); J.root.rotation.y = face; this.root.add(J.root); const n = { who, J, x, y, z, hgt: (J.d ? J.d.s : 1.4 * (J.head ? .8 : 1)), face, base: face, pose: 'idle', r: 2.1, on: true, ...o }; this.npcs.push(n); return n; }
  door(o) { const d = Object.assign({ r: 1.7, y: 0, label: 'ENTER' }, o); this.doors.push(d); return d; }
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
  ladder(o) { const l = { y0: 0, r: 1.2, ...o }, f = l.face; this.door({ x: l.x, z: l.z, y: l.y0, r: l.r, label: 'CLIMB', when: () => !RH.me.lad, fn: () => RH.me.onLadder(l) }); if (l.to) this.door({ x: l.to[0], z: l.to[2], y: l.to[1], r: 1.1, label: 'CLIMB DOWN', when: () => !RH.me.lad, fn: () => { RH.me.y = l.y1; RH.me.onLadder(l); } }); void f; (this.lads ||= []).push(l); return l; }
  // crates stacked so you can get up on something
  steps(B, x, y, z, h, s = 1) { const P = RH.props, c = [0x8a6a40, 0x9a7a4a, 0x7a5a3a]; P.crate(B, x + .9, y, z + .5, 1.1, c[0], .1); P.crate(B, x, y, z - .4, 1.2, c[1]); P.crate(B, x, y + 1.2, z - .4, 1, c[2], .15); void s; void h; }
  bar(x, y, z) { return this.pin({ kind: 'bar', x, y, z }); }
  // ---- things to hit, and people who hit back
  targets() { return this.hitl ? [...this.foes, ...this.hitl.filter(h => !h.dead)] : this.foes; }
  hittable(o) { const h = Object.assign({ y: 0, rad: .4, hp: 1 }, o); h.struck = (m, w, me) => { h.hp -= m.d; if (h.onHit) h.onHit(h, m, w, me); if (h.hp <= 0 && !h.dead) { h.dead = !h.keep; if (h.onBreak) h.onBreak(h); } }; (this.hitl ||= []).push(h); return h; }
  foe(kind, x, y, z, o = {}) {
    const K = FOE[kind] || FOE.watcher, J = o.J || RH.cast[kind]?.() || RH.cast.watcher(), f = { kind, J, x, y, z, face: o.face ?? Math.random() * 6, state: 'wait', v: 0, t: Math.random() * 9, cool: 0, sight: 10, home: { x, z }, kx: 0, kz: 0, vy: 0, stun: 0, ...K, ...o }; f.max = f.hp; J.root.position.set(x, y, z); this.root.add(J.root); if (f.tool) RH.hold(J, f.tool); f.pin = this.pin({ kind: 'foe', foe: f, x, y: y + 1.7, z }); this.foes.push(f);
    f.struck = (m, w, me) => this.strike(f, m, w, me); if (o.arrive !== false) { G.bits.burst({ x, y: y + 1, z }, 26, { c: [.75, .7, .6], sp: 3, up: 4, s: .13, flut: 1, g: 3, life: 1.6 }); RH.audio.fx('arrive'); } return f;
  }
  // something of yours has just met something of theirs
  strike(f, m, w, me) {
    if (f.state === 'down' || f.dead) return false; if (f.onHit && f.onHit(f, m, w, me) === false) return false; const a = Math.atan2(f.x - me.x, f.z - me.z), k = m.kb / (f.heavy || 1); f.hp -= m.d; f.kx = Math.sin(a) * k; f.kz = Math.cos(a) * k; f.stun = Math.max(f.stun, (m.stun || (m.big ? .7 : .34)) / (f.heavy || 1)); f.face = a + Math.PI; f.flash = .12; f.state = f.state === 'wait' ? 'walk' : f.state; f.wind = 0; f.awake = 1; if (f.J.mask && f.J.want !== 2) { f.J.want = 2; RH.audio.fx('slack'); }
    G.bits.burst({ x: f.x, y: f.y + 1.3, z: f.z }, m.big ? 16 : 8, { c: f.paper || [.85, .8, .68], sp: 4, up: 3, s: .1, flut: 1, g: 4, life: 1.1, vx: Math.sin(a) * 3, vz: Math.cos(a) * 3 }); for (const o of this.foes) if (o !== f && o.state === 'wait' && Math.hypot(o.x - f.x, o.z - f.z) < 9 && !o.custom) o.state = 'walk';
    if (f.hp <= 0) { f.state = 'down'; f.dt = 0; f.vy = m.big ? 6 : 4; f.kx *= 1.3; f.kz *= 1.3; RH.S.f.beat = (RH.S.f.beat || 0) + 1; if (f.onDown) f.onDown(f); } return true;
  }
  gone(f, why) { if (f.dead) return; f.dead = true; this.root.remove(f.J.root); this.pins = this.pins.filter(p => p !== f.pin); this.foes = this.foes.filter(q => q !== f); if (why === 'quiet') return; G.bits.burst({ x: f.x, y: f.y + .6, z: f.z }, 46, { c: f.paper || [.8, .75, .65], sp: 5, up: 5, s: .15, flut: 1, g: 3, life: 2.4, floor: f.y }); RH.audio.fx('rip'); RH.me.addOb(-4); if (why === 'beat') { const n = f.btn ?? 2; for (let i = 0; i < n; i++) this.drop1(f.x, f.y, f.z, i); } f.onGone && f.onGone(f, why); }
  // buttons: the only money anybody down here will take
  drop1(x, y, z, i = 0) { const m = this.part(q => { q.push(0, 0, 0, 0, 1, Math.PI / 2); q.cyl(0, -.03, 0, .17, .06, [0xf2c230, 0xd05a6a, 0x5ac0b0, 0x4a78c0][i % 4], { n: 12, emi: .5 }); for (const s of [-1, 1]) for (const r of [-1, 1]) q.cyl(s * .05, .03, r * .05, .022, .012, 0x17151c, { n: 6 }); q.pop(); }, G.matFlat), a = Math.random() * 6.28, b = { x, y: y + .8, z, vx: Math.sin(a) * 2.4, vz: Math.cos(a) * 2.4, vy: 4 + Math.random() * 2, t: 0, m }; (this.btns ||= []).push(b); }
  stepBtns(dt) { if (!this.btns) return; const e = RH.me; this.btns = this.btns.filter(b => { b.t += dt; const g = this.ground(b.x, b.y + .3, b.z, .05); b.vy -= 16 * dt; b.y += b.vy * dt; if (b.y < g + .25) { b.y = g + .25; b.vy = b.vy < -2 ? -b.vy * .45 : 0; b.vx *= .6; b.vz *= .6; } const dx = e.x - b.x, dy = e.y + .8 - b.y, dz = e.z - b.z, d = Math.hypot(dx, dy, dz); if (b.t > .5 && d < 3.4) { const k = 11 * dt / d; b.x += dx * k; b.y += dy * k; b.z += dz * k; if (d < .7) { this.root.remove(b.m); RH.coins(1); return false; } } else { b.x += b.vx * dt; b.z += b.vz * dt; } b.m.position.set(b.x, b.y, b.z); b.m.rotation.y = b.t * 3; if (b.t > 40) { this.root.remove(b.m); return false; } return true; }); }
  stepFoes(dt) {
    const m = RH.me, look = RH.belief > .5, me = { x: m.x, y: m.y + .8, z: m.z }; let hands = this.foes.filter(f => f.wind > 0).length;
    for (const f of [...this.foes]) {
      f.flash = (f.flash || 0) - dt; if (f.custom) { f.custom(f, dt); this.place(f); continue; }
      f.t += dt; f.cool -= dt; const dx = m.x - f.x, dz = m.z - f.z, d = Math.hypot(dx, dz), dy = Math.abs(m.y - f.y); let v = 0, k = 'watch', u = 0; if (this.grid && d > 70 && f.state === 'wait') { f.J.root.visible = false; if (f.cop && f.idle) { f.v = f.idle(f, dt) || 0; f.x += Math.sin(f.face) * f.v * dt; f.z += Math.cos(f.face) * f.v * dt; } continue; } f.J.root.visible = true;
      // pushed about
      if (Math.abs(f.kx) + Math.abs(f.kz) > .2) { f.x += f.kx * dt; f.z += f.kz * dt; this.push(f, .3, 1.8); const q = Math.exp(-(f.state === 'down' ? 2.6 : 6) * dt); f.kx *= q; f.kz *= q; }
      if (f.state === 'down') { f.dt += dt; f.vy -= 18 * dt; f.y += f.vy * dt; const g = this.ground(f.x, f.y + .5, f.z); if (f.y < g) { f.y = g; f.vy = 0; } if (f.dt > .95 || f.y < -14) { this.gone(f, 'beat'); continue; } k = 'down'; }
      else if (f.stun > 0) { f.stun -= dt; k = 'hurt'; f.wind = 0; }
      else if (f.state === 'wait') { if (d < f.sight && dy < 2.6 && this.sees({ x: f.x, y: f.y + 1.6, z: f.z }, me)) { f.state = 'walk'; RH.audio.fx('notice'); } else if (f.idle) v = f.idle(f, dt) || 0; else f.face += Math.sin(f.t * .4) * dt * .2; }
      else if (!RH.busy()) {
        if (f.wind > 0) { f.wind -= dt * (look ? .4 : 1); u = 1 - f.wind / f.windup; k = 'atk'; if (!f.did && u > .62) { f.did = 1; RH.audio.fx('whoosh'); if (d < f.reach + .25 && dy < 1.7 && Math.abs(ang(f.face, Math.atan2(dx, dz))) < 1) m.struck(f.dmg, f, { ob: f.ob, kb: f.kb, word: f.word, foe: f }); } if (u < .45) f.face += ang(f.face, Math.atan2(dx, dz)) * Math.min(1, dt * 7); if (f.wind <= 0) { f.wind = 0; f.cool = f.rest * (.7 + Math.random() * .6); hands--; } }
        else if (m.hidden) v = 0; else if (d < f.reach && dy < 1.7 && f.cool <= 0 && hands < 2) { f.wind = f.windup; f.did = 0; hands++; }
        else if (d > f.reach * .8 && (dy < 4 || f.aim)) v = f.speed * (look ? .5 : 1) * (1 + RH.S.ob * .003); else if (f.cool > 0 && d < f.reach) v = -.9;
        if (d > 26 && !f.keep) f.state = 'wait';
      }
      f.v = damp(f.v, v, 8, dt); if (f.state === 'walk' && !(f.wind > 0) && !(f.stun > 0)) f.face += ang(f.face, (f.aim ? Math.atan2(f.aim.x - f.x, f.aim.z - f.z) : Math.atan2(dx, dz)) + (d > 3 && !f.cop ? Math.sin(f.t * .9) * .35 : 0)) * Math.min(1, dt * 7); if (f.lim) f.x = clamp(f.x, f.lim[0], f.lim[1]);
      if (f.state !== 'down') { if (Math.abs(f.v) > .02) { f.x += Math.sin(f.face) * f.v * dt; f.z += Math.cos(f.face) * f.v * dt; f.hit = false; this.push(f, .3, 1.8); for (const o of this.foes) if (o !== f) { const ox = f.x - o.x, oz = f.z - o.z, ol = Math.hypot(ox, oz); if (ol < 1 && ol > .01) { f.x += ox / ol * (1 - ol) * .5; f.z += oz / ol * (1 - ol) * .5; } } if (f.hit) { f.x += Math.cos(f.face) * dt * (f.t % 6 > 3 ? 1.8 : -1.8); if (f.state === 'walk' && f.climbs) { const l = this.ledge(f.x, f.y, f.z, Math.sin(f.face), Math.cos(f.face), 2.6); if (l && l.y <= m.y + .6) { f.x = l.x; f.y = l.y; f.z = l.z; } } } } const g = this.ground(f.x, f.y, f.z); if (g > f.y - 1.6 || f.climbs && g > -50) f.y = damp(f.y, g, 14, dt); else if (g < -50) { f.x -= Math.sin(f.face) * f.v * dt * 1.5; f.z -= Math.cos(f.face) * f.v * dt * 1.5; } }
      if (!f.J.body) { f.J.root.rotation.z = k === 'hurt' ? .3 * Math.sin(f.t * 24) : f.v > .1 ? .16 * Math.sin(f.t * 11) : 0; f.J.root.scale.setScalar(f.big || 2.1); if (f.J.head) f.J.head.rotation.x = k === 'atk' ? -.5 * Math.sin(u * 3.1) : 0; } else RH.pose(f.J, k === 'atk' ? { k, m: { k: f.move || 'jabR' }, u, foe: 1 } : k === 'watch' ? { k: f.v > 2.2 ? 'run' : 'watch', v: f.v > 2.2 ? f.v / 5.5 : Math.abs(f.v) / 2 } : { k, u: f.dt }, this.t, dt); this.place(f);
    }
    if (RH.S.ob > 62 && this.haunts.length && !RH.busy() && this.foes.filter(f => !f.custom).length < 3 && (this.hauntT = (this.hauntT || 0) + dt) > 9) { this.hauntT = 0; const h = this.haunts.map(h => ({ h, d: Math.hypot(h[0] - m.x, h[2] - m.z) })).filter(q => q.d > 7).sort((a, b) => a.d - b.d)[0]; if (h) this.foe('watcher', ...h.h, { sight: 30 }); }
  }
  place(f) { f.J.root.position.set(f.x, f.y, f.z); f.J.root.rotation.y = f.face; f.pin.x = f.x; f.pin.y = f.y + (f.pinY ?? 1.75); f.pin.z = f.z; }
  // ---- one step
  step(dt) {
    this.t += dt; const m = RH.me, S = RH.S;
    if (this.def.fly) { for (const f of this.ticks) f(dt, this.t); return; }
    for (let i = 0; i < 24; i++) U.uGroup.value[i] = damp(U.uGroup.value[i], this.group[i], 5, dt);
    this.stepFoes(dt); this.stepBtns(dt); for (const f of this.ticks) f(dt, this.t);
    for (const n of this.npcs) { const d = Math.hypot(m.x - n.x, m.z - n.z); n.J.root.visible = n.on && !(this.grid && d > 48 && RH.talking !== n); if (!n.J.root.visible) continue; let look, k = n.pose; if (d < 5 && Math.abs(m.y - n.y) < 2 && !n.stay) { const a = ang(n.face, Math.atan2(m.x - n.x, m.z - n.z)); if (RH.talking === n) { n.face += a * Math.min(1, dt * 6); k = n.pose === 'idle' ? 'talk' : n.pose; look = 0; } else look = clamp(a, -1, 1); } else n.face += ang(n.face, n.base) * Math.min(1, dt * 2); n.J.root.position.set(n.x, n.y, n.z); n.J.root.rotation.y = n.face; if (n.J.body) RH.pose(n.J, { k, look, h: n.h, o: n.o, v: 0 }, this.t, dt); else if (n.J.head) { n.J.head.rotation.y = (look || 0) * .8 + .2 * Math.sin(this.t * .8 + x0(n)); n.J.root.rotation.z = RH.talking === n ? .08 * Math.sin(this.t * 9) : 0; } }
    for (const t of this.triggers) if (!t.done && m.x > t.x0 && m.x < t.x1 && m.z > t.z0 && m.z < t.z1 && m.y >= t.y0 && m.y < t.y1 && !RH.busy()) { if (!t.again) t.done = true; t.fn(this); }
    // the rabbit waits where the story does
    const g = RH.goal = (RH.jobs && RH.jobs.goal(this)) || (this.def.goal ? this.def.goal(S, this) : null), r = this.rabbit; if (g) { const key = g.x + '_' + g.z; if (key !== this.gkey) { this.gkey = key; this.rs = 0; } const gy = g.y ?? 0, d = Math.hypot(g.x - m.x, g.z - m.z); if (!this.rs && d < 3.2 && Math.abs(gy - m.y) < 2.5) { this.rs = .001; RH.audio.fx('thump'); } if (this.rs) this.rs += dt; const hop = Math.abs(Math.sin(this.rs * 9)) * .5; r.root.visible = d < 34 && !(this.rs > .9) && !g.quiet; r.root.position.set(g.x + (this.rs || 0) * 5 * (g.x > m.x ? 1 : -1), gy + (this.rs ? hop : 0), g.z); r.root.rotation.y = this.rs ? (g.x > m.x ? 1.57 : -1.57) : Math.atan2(m.x - g.x, m.z - g.z); r.root.scale.setScalar(clamp(1 - ((this.rs || 0) - .6) * 3) * 1.25); r.head.rotation.x = .12 * Math.sin(this.t * 7) * (this.t % 4 < 1 ? 1 : 0); } else r.root.visible = false;
  }
  drawTies() { const s = G.strands; s.begin(); for (const x of this.extra || []) s.line(x.a, x.b, x); s.end(); }
}
RH.Area = Area;

// ---- the sky: flat colour that hatches over towards the top, cut-out stars, and a moon that looks back when you stare
RH.makeSky = () => {
  const m = new T.Mesh(new T.SphereGeometry(200, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { top: U.uSkyTop ||= { value: new V3(1, 1, 1) }, low: U.uSkyLow ||= { value: new V3(1, 1, 1) }, key: U.uKey, b: U.uBelief, uTime: U.uTime, dawn: { value: 0 }, stars: { value: 0 }, eyeo: { value: 0 } }, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 top,low;uniform float key,b,uTime,dawn,stars,eyeo;float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
void main(){vec3 n=normalize(d);float y=n.y,t=.46-.27*smoothstep(.10,.62,y)*(1.-dawn)-.40*stars*smoothstep(.0,.16,y);t*=smoothstep(-.12,-.09,y);
vec2 g=vec2(atan(n.x,-n.z)*22.,y*26.),i=floor(g),f=fract(g)-.5;f-=(vec2(h(i),h(i+7.))-.5)*.6;float s=h(i+3.),r=.03+.10*h(i+5.)*(1.+stars*.6),star=step(abs(f.x)+abs(f.y)+2.2*sqrt(abs(f.x*f.y)),r*(.85+.15*sin(uTime*2.+s*40.)));if(s>.80-stars*.45&&y>.08-stars*.05)t=mix(t,.97,star*(1.-dawn));
vec3 md=normalize(vec3(-.32,.30,-1.)),mx=normalize(cross(md,vec3(0,1,0)));vec2 q=vec2(dot(n,mx),dot(n,cross(mx,md)))/.115;float l=length(q),a=atan(q.y,q.x),front=step(0.,dot(n,md));
float ray=step(1.16,l)*step(l,1.34+.12*step(.5,fract(a*3.8197)))*step(.5,fract(a*7.6394+.25)),cr=step(length(q-vec2(.34,.28)),.24)+step(length(q-vec2(-.38,-.12)),.17)+step(length(q-vec2(.12,-.5)),.13),moon=.97-.27*min(cr,1.);
float lid=step(abs(q.y)+q.x*q.x*.62,.62),iris=step(l,.44),pup=step(length(q*vec2(1.5,.8)),.19);float eye=mix(.02,mix(.97,mix(.46,.02,pup),iris),lid);moon=mix(moon,1.-eye,step(.5,max(b,eyeo)));
t=mix(t,moon,step(l,1.)*front*(1.-dawn));t=mix(t,.97,ray*front*(1.-dawn));
vec2 z=vec2(atan(n.x,-n.z)-.25,y-.03);float sr=length(z),sa=atan(z.y,z.x),sun=step(sr,.10)+step(.5,fract(sa*4.7746))*step(.125,sr)*step(sr,.8);t=mix(t,min(.97,t+.51*min(sun,1.)),dawn*step(0.,y+.03));
gl_FragColor=vec4(-log(1.-t)/key*mix(mix(low,top,smoothstep(-.02,.34,y)),vec3(1.),smoothstep(.8,.94,t)),0.);}` }));
  m.frustumCulled = false; m.renderOrder = -1; RH.sky = m; G.scene.add(m);
};
})();
