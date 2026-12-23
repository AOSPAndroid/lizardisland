// An area at run time: what is solid, what can be tied, who is there, and how you move through it.
(() => {
const T = THREE, G = RH.gfx, U = G.u, { clamp, lerp, damp, ang } = RH, V3 = T.Vector3;
const MAXLEN = () => 13 + (RH.S.f.spool || 0) * 1.5, SPOOL = () => 34 + (RH.S.f.spool || 0) * 6 + (RH.S.f.str || 0);
RH.areas = {};
const M1 = new T.Matrix4(), M2 = new T.Matrix4();

const x0 = (n) => n.x * 3;
class Area {
  constructor(id, spawn) {
    const d = this.def = RH.areas[id] || RH.place(id); Object.assign(this, { id, t: 0, L: [], pins: [], npcs: [], doors: [], triggers: [], foes: [], ties: [], ticks: [], zones: [], spawns: {}, haunts: [], cams: [], group: new Array(24).fill(1), root: new T.Group(), calm: [] });
    const e = this.env = Object.assign({ fog: 0x0b1220, near: 24, den: .028, deep: -99, deepK: .1, hemi: [0x7f92c8, 0x2a2230, .34], moon: [0xa8bcff, .62], dir: [-14, 26, 13], rain: 1, sky: 1, wet: 1, ssr: 1, floor: 0, inks: [0x17130f, 0xf2b417], music: 'street', cam: {} }, typeof d.env === 'function' ? d.env(RH.S) : d.env); G.R = U.uR.value = e.R || 0;
    this.cam = Object.assign({ yaw: 0, pitch: .44, dist: 14.5, h: 1.25 }, e.cam); this.B = new RH.Builder(); this.V = new RH.Builder(); this.B.R = this.V.R = G.R;
    d.build(this.B, this, RH.S); const still = (m) => { m.userData.still = 1; this.root.add(m); }; still(this.B.mesh()); if (this.V.tris.length) still(this.V.mesh(G.matVeil)); this.solids = this.B.solids; this.B = this.V = null;
    G.scene.add(this.root);
    U.uFog.value.set(e.near, e.den, e.deep, e.deepK); U.uWet.value = e.wet; G.hemi.color.set(e.hemi[0]); G.hemi.groundColor.set(e.hemi[1]); G.hemi.intensity = e.hemi[2]; G.moon.color.set(e.moon[0]); G.moon.intensity = e.moon[1]; G.moon.visible = e.moon[1] > 0; G.rain.visible = !!e.rain; G.rain.material.uniforms.dry.value.set(...(e.dry || [0, 0, 0, 0])); G.pPlate.u.ssr.value = G.noWet ? 0 : e.ssr; G.inks(e.inks); { const tint = (c, v) => { const l = G.lin(c), q = l[0] * .3 + l[1] * .55 + l[2] * .15 + 1e-4; v.set(...l.map(a => Math.min(5, a / q))); }; if (U.uSkyTop) { tint(e.skyc ?? 0x4a5aa8, U.uSkyTop.value); tint(e.skyl ?? e.skyc ?? 0x8a6aa0, U.uSkyLow.value); } } RH.sky.visible = !!e.sky; U.uGroup.value = this.group.slice();
    const s = this.spawns[spawn] || Object.values(this.spawns)[0]; RH.me.place(s); this.safe = { ...s }; const c = this.view = { yaw: this.cam.yaw, pitch: this.cam.pitch, dist: this.cam.dist, h: this.cam.h, off: 0, at: new V3(s.x, s.y + this.cam.h, s.z) };
    this.camZone(1); Object.assign(c, this.want); this.rabbit = RH.cast.rabbit(); this.rabbit.root.visible = false; this.root.add(this.rabbit.root);
  }
  drop() { G.scene.remove(this.root); this.root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); for (const p of G.points) p.intensity = 0; G.bits.l.length = 0; }
  // ---- placing things (used by the area files)
  light(o) { const l = Object.assign({ x: 0, y: 3, z: 0, col: 0xffb45c, int: 1.6, range: 9, slot: -1 }, o); l.rgb = G.lin(l.col); this.L.push(l); return l; }
  cone(x, y, z, h, r, col, k = .2, group = 0) { const g = new T.CylinderGeometry(.12, r, h, 20, 1, true); g.translate(0, h / 2, 0); const m = new T.Mesh(g, G.coneMat(col, k, group)); m.position.set(x, y, z); this.root.add(m); return m; }
  pin(o) { const p = Object.assign({ id: 'p' + this.pins.length, on: true, x: 0, y: 0, z: 0 }, o); this.pins.push(p); return p; }
  hook(x, y, z, land) { return this.pin({ kind: 'hook', x, y, z, land }); }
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
    const me = RH.me.J.root, on = !!G.R; for (const o of [me, ...this.root.children]) { if (o.userData.still || (!on && !o.userData.ox && o.matrixAutoUpdate)) continue; const ox = o.userData.ox || 0; o.matrixAutoUpdate = false; o.updateMatrix(); if (ox) o.matrix.premultiply(M1.makeTranslation(ox, 0, 0)); if (on) o.matrix.premultiply(G.frame(o.position.x + ox, M2)); o.matrixWorldNeedsUpdate = true; }
  }
  // ---- space
  ground(x, y, z, r = .16, step = .42) { let g = this.env.floor ?? -999; for (const s of this.solids) if (!s.off && x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r && s.y1 <= y + step && s.y1 > g) g = s.y1; return g; }
  push(p, r, h = 1.3, step = .42) { for (let k = 0; k < 2; k++) for (const s of this.solids) { if (s.off || p.y + step >= s.y1 || p.y + h <= s.y0) continue; const a = p.x - s.x0 + r, b = s.x1 + r - p.x, c = p.z - s.z0 + r, d = s.z1 + r - p.z; if (a <= 0 || b <= 0 || c <= 0 || d <= 0) continue; if (s.x1 - s.x0 < .7 && s.z1 - s.z0 < .7) { const cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2, R = Math.max(s.x1 - s.x0, s.z1 - s.z0) / 2 + r, X = p.x - cx, Z = (p.z - cz) || .01, l = Math.hypot(X, Z); if (l < R) { p.x = cx + X / l * R; p.z = cz + Z / l * R; p.hit = true; } continue; } const ex = p.x - clamp(p.x, s.x0, s.x1), ez = p.z - clamp(p.z, s.z0, s.z1); if (ex && ez) { const l = Math.hypot(ex, ez); if (l < r) { p.x += ex / l * (r - l); p.z += ez / l * (r - l); p.hit = true; } continue; } const m = Math.min(a, b, c, d); if (m === a) p.x -= a; else if (m === b) p.x += b; else if (m === c) p.z -= c; else p.z += d; p.hit = true; } }
  sees(a, b) { const d = [b.x - a.x, b.y - a.y, b.z - a.z]; for (const s of this.solids) { if (s.off) continue; let t0 = 0, t1 = 1, ok = true; for (const [o, v, l, h] of [[a.x, d[0], s.x0, s.x1], [a.y, d[1], s.y0, s.y1], [a.z, d[2], s.z0, s.z1]]) { if (Math.abs(v) < 1e-6) { if (o < l || o > h) { ok = false; break; } continue; } let p = (l - o) / v, q = (h - o) / v; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); if (t0 > t1) { ok = false; break; } } if (ok && t0 < .97 && t1 > .03) return false; } return true; }
  camZone() { const m = RH.me, w = { ...this.cam }; for (const z of this.zones) if (m.x > z.x0 && m.x < z.x1 && m.z > z.z0 && m.z < z.z1 && m.y >= z.y0 && m.y < z.y1) Object.assign(w, z.cam || z); this.want = { yaw: w.yaw, pitch: w.pitch, dist: w.dist, h: w.h }; }
  // ---- string
  used() { return this.ties.reduce((a, t) => a + t.len, 0); }
  spool() { return SPOOL(); }
  reachLen() { return MAXLEN(); }
  tie(a, b) {
    const say = RH.ui.toast; if (a === b) return; const old = this.ties.find(t => (t.a === a && t.b === b) || (t.a === b && t.b === a)); if (old) { this.cut(old); return; }
    const len = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z); if (len > MAXLEN()) return say(`Too far. That’s ${len.toFixed(0)} m, and one pull reaches ${MAXLEN().toFixed(0)}.`), RH.audio.fx('slack');
    if (this.used() + len > SPOOL() + .01) return say('The spool is empty. REEL IN to get string back.'), RH.audio.fx('slack');
    if (a.kind === 'clue' || b.kind === 'clue') return say('Evidence goes on the BOARD. Photograph it first.'), RH.audio.fx('slack');
    const t = { a, b, len, amp: .5, born: this.t }; this.ties.push(t); RH.audio.pluck(len); RH.me.throwT = .3; RH.S.f.tied = 1;
    for (const p of [a, b]) G.bits.burst(p, 5, { c: [1.6, .1, .05], sp: 2, up: 2, s: .05, life: .4 });
    const fa = a.foe, fb = b.foe; if (fa && fb && !fa.onTie && !fb.onTie) { fa.pull = { to: fb, t: 0 }; fb.pull = { to: fa, t: 0 }; t.dies = .42; } else for (const [f, o] of [[fa, b], [fb, a]]) { if (!f) continue; if (f.onTie) f.onTie(o, t); else if (o.kind === 'live') { t.dies = .5; f.zapT = .22; } else { f.state = 'bound'; f.boundTo = o; f.tie = t; RH.audio.fx('bind'); if (f.J.mask) f.J.want = 2; } }
    this.def.onTie && this.def.onTie(this, t); this.current(); return t;
  }
  cut(t, quiet) { this.ties = this.ties.filter(q => q !== t); for (const p of [t.a, t.b]) if (p.foe && p.foe.tie === t) { p.foe.state = 'walk'; p.foe.tie = null; } if (!quiet) RH.audio.fx('reel'); this.current(); }
  reel() { if (!this.ties.length) return; for (const t of [...this.ties]) this.cut(t, true); RH.audio.fx('reel'); }
  // follow the current from every live box through the strings
  current() {
    const hot = new Set(this.pins.filter(p => p.kind === 'live' && p.on)); let n; do { n = hot.size; for (const t of this.ties) { const c = p => !p.foe && p.kind !== 'clue'; if (!c(t.a) || !c(t.b)) continue; if (hot.has(t.a)) hot.add(t.b); if (hot.has(t.b)) hot.add(t.a); } } while (hot.size !== n);
    for (const t of this.ties) t.live = hot.has(t.a) || hot.has(t.b); this.hot = hot;
    for (const p of this.pins) if (p.kind === 'dead' && !p.done && hot.has(p)) { p.done = true; if (p.group) this.group[p.group] = 1; RH.audio.fx('power'); G.bits.burst(p, 16, { c: [.4, 2.4, 2], sp: 4, up: 4, s: .06 }); p.onPower && p.onPower(p); this.def.onPower && this.def.onPower(this, p); RH.save(); }
  }
  // ---- foes
  foe(kind, x, y, z, o = {}) { const J = o.J || RH.cast[kind === 'dummy' ? 'dummy' : 'watcher'](); const f = { kind, J, x, y, z, face: o.face ?? Math.random() * 6, state: 'wait', v: 0, t: 0, cool: 0, sight: 10, home: { x, z }, ...o }; J.root.position.set(x, y, z); this.root.add(J.root); f.pin = this.pin({ kind: 'foe', foe: f, x, y: y + 1.7, z }); this.foes.push(f); if (o.arrive !== false) { G.bits.burst({ x, y: y + 1, z }, 26, { c: [.75, .7, .6], sp: 3, up: 4, s: .13, flut: 1, g: 3, life: 1.6 }); RH.audio.fx('arrive'); } return f; }
  gone(f, why) { if (f.dead) return; f.dead = true; this.root.remove(f.J.root); this.pins = this.pins.filter(p => p !== f.pin); for (const t of [...this.ties]) if (t.a === f.pin || t.b === f.pin) this.cut(t, true); this.foes = this.foes.filter(q => q !== f); G.bits.burst({ x: f.x, y: f.y + 1.2, z: f.z }, 46, { c: [.8, .75, .65], sp: 5, up: 5, s: .15, flut: 1, g: 3, life: 2.4, floor: f.y }); RH.audio.fx('rip'); RH.shake(.25); RH.me.addOb(-7); f.onGone && f.onGone(f, why); }
  stepFoes(dt) {
    const m = RH.me, eye = RH.belief > .5, me = { x: m.x, y: m.y + .8, z: m.z };
    for (const f of [...this.foes]) {
      if (f.custom) { f.custom(f, dt); this.place(f); continue; }
      f.t += dt; f.cool -= dt; const dx = m.x - f.x, dz = m.z - f.z, d = Math.hypot(dx, dz), dy = Math.abs(m.y - f.y); let v = 0, reach = 0;
      if (f.zapT !== undefined) { f.zapT -= dt; G.bits.burst({ x: f.x, y: f.y + 1.2, z: f.z }, 3, { c: [2.4, 1.2, .3], sp: 5, up: 4, s: .06, life: .4 }); if (f.zapT <= 0) { this.gone(f, 'zap'); continue; } }
      if (f.pull) { const o = f.pull.to; f.pull.t += dt; const k = 1 - Math.exp(-14 * dt); f.x += (o.x - f.x) * k; f.z += (o.z - f.z) * k; if (f.pull.t > .3 || Math.hypot(o.x - f.x, o.z - f.z) < .7) { this.gone(o, 'clap'); this.gone(f, 'clap'); continue; } }
      else if (f.state === 'stun') { f.t2 -= dt; if (f.t2 <= 0) f.state = 'walk'; }
      else if (f.state === 'bound') { if (f.tie) { const o = f.boundTo, bx = o.x - f.x, bz = o.z - f.z, bl = Math.hypot(bx, bz); if (bl > 1.3) { f.x += bx / bl * dt * 7; f.z += bz / bl * dt * 7; } } }
      else if (f.state === 'wait') { if (d < f.sight && dy < 2.2 && this.sees({ x: f.x, y: f.y + 1.6, z: f.z }, me)) { f.state = 'walk'; RH.audio.fx('notice'); } f.face += Math.sin(f.t * .4) * dt * .2; }
      else if (!RH.busy()) {
        if (f.state === 'reach') { f.rt += dt; reach = Math.min(1, f.rt / .45); if (eye) { f.rt = 0; reach = .5; } if (f.rt > .7) { if (d < 1.75 && dy < 1.6 && m.air < .12 && !(m.hopT > 0)) { m.grabbed(f); } f.state = 'walk'; f.cool = 1.6; } }
        else if (d < 1.35 && dy < 1.6 && f.cool <= 0) { f.state = 'reach'; f.rt = 0; RH.audio.fx('reach'); }
        else if (!eye && dy < 3 && d > .9 && f.cool < 1) v = (f.speed || 1.75) * (1 + RH.S.ob * .007) * (f.kind === 'dummy' ? 2.1 : 1);
        if (d > 26 && !f.keep) f.state = 'wait';
      }
      f.v = damp(f.v, v, 8, dt); if (v || f.state === 'reach') f.face += ang(f.face, Math.atan2(dx, dz)) * Math.min(1, dt * 7); if (f.lim) f.x = clamp(f.x, f.lim[0], f.lim[1]);
      if (f.v > .02) { f.x += Math.sin(f.face) * f.v * dt; f.z += Math.cos(f.face) * f.v * dt; f.hit = false; this.push(f, .3, 2); for (const o of this.foes) if (o !== f) { const ox = f.x - o.x, oz = f.z - o.z, ol = Math.hypot(ox, oz); if (ol < .8 && ol > .01) { f.x += ox / ol * (.8 - ol) * .5; f.z += oz / ol * (.8 - ol) * .5; } } if (f.hit) f.x += Math.cos(f.face) * dt * (f.t % 6 > 3 ? 1.2 : -1.2); const g = this.ground(f.x, f.y, f.z); f.y = g < f.y - 1.4 ? f.y : damp(f.y, g, 14, dt); }
      for (const t of this.ties) if (t.live && t.a !== f.pin && t.b !== f.pin && !f.zapT) { const ax = t.a.x, az = t.a.z, bx = t.b.x - ax, bz = t.b.z - az, k = clamp(((f.x - ax) * bx + (f.z - az) * bz) / (bx * bx + bz * bz || 1)); if (Math.hypot(ax + bx * k - f.x, az + bz * k - f.z) < .45 && t.a.y + (t.b.y - t.a.y) * k < f.y + 2.6) { f.zapT = .2; RH.audio.fx('zap'); } }
      if (!f.J.body) { f.J.root.rotation.z = f.state === 'bound' || f.zapT ? .25 * Math.sin(f.t * 24) : f.v > .1 ? .16 * Math.sin(f.t * 11) : 0; f.J.root.scale.setScalar(f.big || 2.1); if (f.J.head) f.J.head.rotation.x = -.3 * reach; } else RH.pose(f.J, f.state === 'bound' || f.state === 'stun' || f.zapT ? { k: 'bound' } : { k: 'watch', v: eye ? 0 : f.v / 2, reach }, eye && f.state !== 'bound' ? 0 : this.t, dt); this.place(f);
    }
    if (RH.S.ob > 62 && this.haunts.length && !RH.busy() && this.foes.filter(f => !f.custom).length < 3 && (this.hauntT = (this.hauntT || 0) + dt) > 9) { this.hauntT = 0; const h = this.haunts.map(h => ({ h, d: Math.hypot(h[0] - m.x, h[2] - m.z) })).filter(q => q.d > 7).sort((a, b) => a.d - b.d)[0]; if (h) this.foe('watcher', ...h.h, { sight: 30 }); }
  }
  place(f) { f.J.root.position.set(f.x, f.y, f.z); f.J.root.rotation.y = f.face; f.pin.x = f.x; f.pin.y = f.y + (f.pinY ?? 1.75); f.pin.z = f.z; }
  // ---- one step
  step(dt) {
    this.t += dt; const m = RH.me, S = RH.S;
    if (this.def.fly) { for (const f of this.ticks) f(dt, this.t); return; }
    for (let i = 0; i < 24; i++) U.uGroup.value[i] = damp(U.uGroup.value[i], this.group[i], 5, dt);
    for (const t of [...this.ties]) { t.amp = damp(t.amp, 0, 3.2, dt); if (t.dies !== undefined && (t.dies -= dt) <= 0) this.ties = this.ties.filter(q => q !== t); }
    this.stepFoes(dt); for (const f of this.ticks) f(dt, this.t);
    for (const n of this.npcs) { n.J.root.visible = n.on; if (!n.on) continue; const d = Math.hypot(m.x - n.x, m.z - n.z); let look, k = n.pose; if (d < 5 && Math.abs(m.y - n.y) < 2 && !n.stay) { const a = ang(n.face, Math.atan2(m.x - n.x, m.z - n.z)); if (RH.talking === n) { n.face += a * Math.min(1, dt * 6); k = n.pose === 'idle' ? 'talk' : n.pose; look = 0; } else look = clamp(a, -1, 1); } else n.face += ang(n.face, n.base) * Math.min(1, dt * 2); n.J.root.position.set(n.x, n.y, n.z); n.J.root.rotation.y = n.face; if (n.J.body) RH.pose(n.J, { k, look, h: n.h, o: n.o, v: 0 }, this.t, dt); else if (n.J.head) { n.J.head.rotation.y = (look || 0) * .8 + .2 * Math.sin(this.t * .8 + x0(n)); n.J.root.rotation.z = RH.talking === n ? .08 * Math.sin(this.t * 9) : 0; } }
    for (const t of this.triggers) if (!t.done && m.x > t.x0 && m.x < t.x1 && m.z > t.z0 && m.z < t.z1 && m.y >= t.y0 && m.y < t.y1 && !RH.busy()) { if (!t.again) t.done = true; t.fn(this); }
    // the rabbit waits where the story does
    const g = RH.goal = this.def.goal ? this.def.goal(S, this) : null, r = this.rabbit; if (g) { const key = g.x + '_' + g.z; if (key !== this.gkey) { this.gkey = key; this.rs = 0; } const gy = g.y ?? 0, d = Math.hypot(g.x - m.x, g.z - m.z); if (!this.rs && d < 3.2 && Math.abs(gy - m.y) < 2.5) { this.rs = .001; RH.audio.fx('thump'); } if (this.rs) this.rs += dt; const hop = Math.abs(Math.sin(this.rs * 9)) * .5; r.root.visible = d < 34 && !(this.rs > .9) && !g.quiet; r.root.position.set(g.x + (this.rs || 0) * 5 * (g.x > m.x ? 1 : -1), gy + (this.rs ? hop : 0), g.z); r.root.rotation.y = this.rs ? (g.x > m.x ? 1.57 : -1.57) : Math.atan2(m.x - g.x, m.z - g.z); r.root.scale.setScalar(clamp(1 - ((this.rs || 0) - .6) * 3) * 1.25); r.head.rotation.x = .12 * Math.sin(this.t * 7) * (this.t % 4 < 1 ? 1 : 0); } else r.root.visible = false;
  }
  drawTies() {
    const s = G.strands; s.begin(); const h = RH.me.hand();
    for (const t of this.ties) s.line(t.a, t.b, { amp: t.amp * .35, live: t.live, sag: t.live ? .015 * t.len : .035 * t.len });
    if (RH.me.zip) s.line(h, RH.me.zip.pin, { sag: 0, w: .03 });
    if (RH.carry) s.line(RH.carry, h, { sag: .35, amp: .02, glow: 1.5 });
    const d = RH.in.drag; if (d && d.moved && d.world) s.line(d.from, d.world, { sag: d.over ? .02 : .5, amp: .03, glow: d.bad ? .5 : 1.7 });
    for (const x of this.extra || []) s.line(x.a, x.b, x); s.end();
  }
}
RH.Area = Area;

// ---- the sky: flat colour that hatches over towards the top, cut-out stars, and a moon that looks back when you stare
RH.makeSky = () => {
  const m = new T.Mesh(new T.SphereGeometry(200, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { top: U.uSkyTop ||= { value: new V3(1, 1, 1) }, low: U.uSkyLow ||= { value: new V3(1, 1, 1) }, key: U.uKey, b: U.uBelief, uTime: U.uTime, dawn: { value: 0 }, stars: { value: 0 } }, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 top,low;uniform float key,b,uTime,dawn,stars;float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
void main(){vec3 n=normalize(d);float y=n.y,t=.46-.27*smoothstep(.10,.62,y)*(1.-dawn)-.40*stars*smoothstep(.0,.16,y);t*=smoothstep(-.12,-.09,y);
vec2 g=vec2(atan(n.x,-n.z)*22.,y*26.),i=floor(g),f=fract(g)-.5;f-=(vec2(h(i),h(i+7.))-.5)*.6;float s=h(i+3.),r=.03+.10*h(i+5.)*(1.+stars*.6),star=step(abs(f.x)+abs(f.y)+2.2*sqrt(abs(f.x*f.y)),r*(.85+.15*sin(uTime*2.+s*40.)));if(s>.80-stars*.45&&y>.08-stars*.05)t=mix(t,.97,star*(1.-dawn));
vec3 md=normalize(vec3(-.32,.30,-1.)),mx=normalize(cross(md,vec3(0,1,0)));vec2 q=vec2(dot(n,mx),dot(n,cross(mx,md)))/.115;float l=length(q),a=atan(q.y,q.x),front=step(0.,dot(n,md));
float ray=step(1.16,l)*step(l,1.34+.12*step(.5,fract(a*3.8197)))*step(.5,fract(a*7.6394+.25)),cr=step(length(q-vec2(.34,.28)),.24)+step(length(q-vec2(-.38,-.12)),.17)+step(length(q-vec2(.12,-.5)),.13),moon=.97-.27*min(cr,1.);
float lid=step(abs(q.y)+q.x*q.x*.62,.62),iris=step(l,.44),pup=step(length(q*vec2(1.5,.8)),.19);float eye=mix(.02,mix(.97,mix(.46,.02,pup),iris),lid);moon=mix(moon,1.-eye,step(.5,b));
t=mix(t,moon,step(l,1.)*front*(1.-dawn));t=mix(t,.97,ray*front*(1.-dawn));
vec2 z=vec2(atan(n.x,-n.z)-.25,y-.03);float sr=length(z),sa=atan(z.y,z.x),sun=step(sr,.10)+step(.5,fract(sa*4.7746))*step(.125,sr)*step(sr,.8);t=mix(t,min(.97,t+.51*min(sun,1.)),dawn*step(0.,y+.03));
gl_FragColor=vec4(-log(1.-t)/key*mix(mix(low,top,smoothstep(-.02,.34,y)),vec3(1.),smoothstep(.8,.94,t)),0.);}` }));
  m.frustumCulled = false; m.renderOrder = -1; RH.sky = m; G.scene.add(m);
};

// ---- you
RH.me = {
  x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, face: 0, air: 0, hopT: 0, hopCd: 0, throwT: 0, hurt: 0,
  init() { this.J = RH.cast.you(); G.scene.add(this.J.root); },
  place(s) { Object.assign(this, { x: s.x, y: s.y, z: s.z, face: s.face || 0, vx: 0, vy: 0, vz: 0, air: 0, zip: null, hopT: 0 }); this.J.root.position.set(s.x, s.y, s.z); },
  hand() { const v = new V3(0, -this.J.d.arm, 0); this.J.fR.updateWorldMatrix(true, false); return G.flat(v.applyMatrix4(this.J.fR.matrixWorld)); },
  addOb(v) { const S = RH.S; S.ob = clamp(S.ob + v, 0, 100); if (S.ob >= 100 && !RH.busy()) RH.blackout(); },
  grabbed(f) { this.hurt = .5; RH.shock = 1; RH.shake(.7); RH.audio.fx('grab'); const a = Math.atan2(this.x - f.x, this.z - f.z); this.vx = Math.sin(a) * 9; this.vz = Math.cos(a) * 9; this.vy = 3.5; this.air = .1; this.addOb(f.bite || 20); if (!RH.S.f.grab) { RH.S.f.grab = 1; RH.ui.toast('It didn’t hurt. It just knew your name.'); } },
  tryZip(p) { const d = Math.hypot(p.x - this.x, p.y - this.y - 1, p.z - this.z); if (d > MAXLEN() + 2) return RH.ui.toast(`Out of reach. ${d.toFixed(0)} m away.`), RH.audio.fx('slack'); this.zip = { pin: p, t: 0, d: Math.max(.16, d / 21), a: { x: this.x, y: this.y, z: this.z } }; this.air = .2; RH.audio.fx('zip'); RH.S.f.zipped = (RH.S.f.zipped || 0) + 1; this.hopT = 0; this.flip = undefined; },
  step(dt, W) {
    if (W.def.fly) return W.def.fly(this, dt, W); const I = RH.in, busy = RH.busy(), v = W.view, ice = W.slick ? .16 : 1; let ix = busy ? 0 : I.mx, iy = busy ? 0 : I.my; const c = Math.cos(v.yaw + v.off), s = Math.sin(v.yaw + v.off), wx = ix * c + iy * s, wz = -ix * s + iy * c, il = Math.hypot(wx, wz);
    this.hopCd -= dt; this.throwT -= dt; this.hurt -= dt; const prev = this.y;
    if (this.zip) { const z = this.zip, p = z.pin; z.t += dt / z.d; const k = Math.min(1, z.t), e = k * k * (1.6 - .6 * k); const ty = p.y - 1.45; this.x = lerp(z.a.x, p.x, e); this.y = lerp(z.a.y, ty, e) - Math.sin(k * Math.PI) * .25; this.z = lerp(z.a.z, p.z, e); this.face += ang(this.face, Math.atan2(p.x - z.a.x, p.z - z.a.z)) * Math.min(1, dt * 16);
      if (Math.random() < .5) G.bits.add({ x: this.x, y: this.y + .8, z: this.z, c: [1.1, .1, .06], s: .05, life: .35, g: 0 });
      if (k >= 1) { const l = p.land; this.zip = null; if (l) { this.jump = { a: { x: this.x, y: this.y, z: this.z }, b: { x: l[0], y: l[1], z: l[2] }, t: 0 }; } else { const dx = p.x - z.a.x, dz = p.z - z.a.z, L = Math.hypot(dx, dz) || 1, sp = Math.min(10.5, 5 + L * .5); this.vx = (il > .2 ? wx * .5 + dx / L * .5 : dx / L) * sp; this.vz = (il > .2 ? wz * .5 + dz / L * .5 : dz / L) * sp; this.vy = 6.2; this.flip = 0; } this.air = .2; } }
    else if (this.jump) { const j = this.jump; j.t += dt / .34; const k = Math.min(1, j.t); this.x = lerp(j.a.x, j.b.x, k); this.z = lerp(j.a.z, j.b.z, k); this.y = lerp(j.a.y, j.b.y, k) + Math.sin(k * Math.PI) * 1.1; this.flip = k; if (k >= 1) { this.jump = null; this.flip = undefined; this.vy = 0; this.vx = this.vz = 0; this.land(3); } }
    else {
      const sp = 5.5 * (RH.belief > .5 ? .5 : 1) * (W.def.slow || 1), acc = this.air > .05 ? 5 : 16 * ice; if (!(this.hopT > 0) && !(this.hurt > .25)) { this.vx = damp(this.vx, wx * sp, il > .01 || this.air < .05 ? acc : 1, dt); this.vz = damp(this.vz, wz * sp, il > .01 || this.air < .05 ? acc : 1, dt); }
      if (il > .05) this.face += ang(this.face, Math.atan2(wx, wz)) * Math.min(1, dt * 13);
      if (I.hop && !busy && this.hopCd <= 0 && this.air < .14) { const a = il > .1 ? Math.atan2(wx, wz) : this.face; this.face = a; this.vx = Math.sin(a) * 9.2; this.vz = Math.cos(a) * 9.2; this.vy = 5.2; this.hopT = .42; this.hopCd = .5; this.flip = 0; this.air = .15; RH.audio.fx('hop'); G.bits.burst({ x: this.x, y: this.y + .1, z: this.z }, 7, { c: [.3, .36, .45], sp: 2.4, up: 1.5, s: .07, life: .4 }); }
      this.hopT -= dt; if (this.flip !== undefined) { this.flip += dt / .46; if (this.flip >= 1) this.flip = undefined; }
      this.vy -= 19 * (W.grav || 1) * dt; if (this.vy < -22) this.vy = -22; const n = Math.max(1, Math.ceil(Math.hypot(this.vx, this.vz) * dt / .2)); for (let i = 0; i < n; i++) { this.x += this.vx * dt / n; this.z += this.vz * dt / n; W.push(this, .27); }
      const g = W.ground(this.x, Math.max(this.y, prev), this.z); this.y += this.vy * dt; if (this.y <= g + .001) { if (this.air > .12) this.land(-this.vy); this.y = g; this.vy = 0; this.air = 0; this.flip = undefined; if (g > -50) this.okT = (this.okT || 0) + dt; } else if (this.air < .05 && g > this.y - .42 && this.vy <= 0) { this.y = g; this.vy = 0; } else this.air += dt;
      if (this.air === 0 && this.okT > .6 && !W.def.noSafe) { this.okT = 0; W.safe = { x: this.x, y: this.y, z: this.z, face: this.face }; }
      if (this.y < (W.env.kill ?? -30)) { this.place(W.safe); RH.shock = .8; this.addOb(8); RH.audio.fx('grab'); }
    }
    I.hop = 0; const spd = Math.hypot(this.vx, this.vz), run = this.air === 0 && spd > .6;
    if (run && (this.stepT = (this.stepT || 0) + spd * dt) > 1.25) { this.stepT = 0; RH.audio.fx('step'); if (W.env.rain && this.y < .3) G.bits.burst({ x: this.x, y: this.y + .05, z: this.z }, 3, { c: [.28, .36, .46], sp: 1.4, up: 1.6, s: .05, life: .3 }); }
    const k = this.pose || (this.zip ? 'zip' : this.flip !== undefined ? 'hop' : this.air > .1 ? 'fall' : this.throwT > 0 ? 'throw' : run ? 'run' : 'idle');
    this.J.root.position.set(this.x, this.y, this.z); this.J.root.rotation.y = this.face; RH.pose(this.J, { k, v: clamp(spd / 5.5), vy: this.zip ? 9 : -this.vy * .5, flip: k === 'hop' ? this.flip : undefined, h: this.sitH, look: this.lookA }, W.t, dt);
  },
  land(v) { RH.audio.fx('land'); if (v > 6) { RH.shake(.12); G.bits.burst({ x: this.x, y: this.y + .1, z: this.z }, 8, { c: [.3, .35, .42], sp: 3, up: 1.5, s: .08, life: .4 }); } }
};
})();
