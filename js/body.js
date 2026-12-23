// You: running, somersaults, climbing up things, swinging off bars, and hitting people who'd rather you hadn't seen that.
(() => {
const T = THREE, G = RH.gfx, { clamp, lerp, damp, ang } = RH, V3 = T.Vector3, PI = Math.PI, K = 0x17151c;

// ---- what you can hit somebody with. t: how long, at: when it lands, r: reach, a: half the arc, d: damage, kb: how far they go
const WEP = RH.WEP = {
  fist: { n: 'FISTS', c: [{ k: 'jabL', t: .25, at: .09, r: 1.5, a: 1.0, d: 1, kb: 3 }, { k: 'jabR', t: .25, at: .09, r: 1.5, a: 1.0, d: 1, kb: 3 }, { k: 'kick', t: .44, at: .17, r: 1.8, a: 1.2, d: 2, kb: 9, big: 1 }], w: ['POW', 'BIFF', 'SMACK'], s: 'punch' },
  knife: { n: 'KNIFE', d: 'It’s only small. You found it, so it’s yours.', c: [{ k: 'cutR', t: .22, at: .07, r: 1.6, a: 1.2, d: 2, kb: 2 }, { k: 'cutL', t: .22, at: .07, r: 1.6, a: 1.2, d: 2, kb: 2 }, { k: 'stab', t: .36, at: .13, r: 2.0, a: .8, d: 4, kb: 5, big: 1 }], w: ['SNIP', 'SLICE', 'RIP'], s: 'cut' },
  bat: { n: 'BAT', d: 'Somebody’s written YES on it.', c: [{ k: 'swingR', t: .42, at: .16, r: 2.2, a: 1.7, d: 3, kb: 9 }, { k: 'swingL', t: .40, at: .14, r: 2.2, a: 1.7, d: 3, kb: 9 }, { k: 'over', t: .58, at: .25, r: 2.3, a: 1.3, d: 5, kb: 13, big: 1 }], w: ['THWACK', 'CRACK', 'WHAM'], s: 'bat' },
  pipe: { n: 'PIPE', d: 'It was holding the sewer up.', c: [{ k: 'swingR', t: .36, at: .13, r: 2.0, a: 1.5, d: 3, kb: 7 }, { k: 'swingL', t: .34, at: .12, r: 2.0, a: 1.5, d: 3, kb: 7 }, { k: 'over', t: .5, at: .2, r: 2.1, a: 1.2, d: 4, kb: 10, big: 1 }], w: ['CLANG', 'CLONK', 'DOINK'], s: 'pipe' },
  pan: { n: 'FRYING PAN', d: 'There’s still an egg on it.', c: [{ k: 'swingR', t: .38, at: .14, r: 1.8, a: 1.6, d: 2, kb: 8, stun: 1.1 }, { k: 'over', t: .46, at: .18, r: 1.9, a: 1.4, d: 3, kb: 9, stun: 1.6, big: 1 }], w: ['BONG', 'DONG'], s: 'pan' },
  axe: { n: 'AXE', d: 'It belonged to a rabbit.', c: [{ k: 'swingR', t: .46, at: .18, r: 2.3, a: 1.7, d: 4, kb: 9 }, { k: 'swingL', t: .44, at: .17, r: 2.3, a: 1.7, d: 4, kb: 9 }, { k: 'over', t: .62, at: .27, r: 2.4, a: 1.2, d: 7, kb: 14, big: 1 }], w: ['CHOP', 'HACK', 'TIMBER'], s: 'cut' },
  baton: { n: 'TRUNCHEON', d: 'Property of the police. Was.', c: [{ k: 'swingR', t: .28, at: .1, r: 1.8, a: 1.4, d: 2, kb: 5 }, { k: 'swingL', t: .27, at: .09, r: 1.8, a: 1.4, d: 2, kb: 5 }, { k: 'jabR', t: .3, at: .1, r: 1.9, a: 1, d: 3, kb: 8, big: 1 }], w: ['BOP', 'BAP', 'BIP'], s: 'bat' }
};
const MODEL = {
  phone: (B) => { B.box(0, -.06, .03, .09, .17, .025, 0x17130f); B.box(0, -.045, .044, .075, .135, .006, 0x8fd0e8, { emi: 1.6 }); },
  knife: (B) => { B.box(0, -.02, .02, .035, .05, .13, 0x7a4a2a); B.box(0, -.014, .085, .05, .06, .025, 0x9aa0a8); B.push(0, .005, .1); B.quad([.012, -.025, 0], [.012, -.025, .2], [.012, .03, .24], [.012, .035, 0], 0xe6edf4); B.quad([-.012, .035, 0], [-.012, .03, .24], [-.012, -.025, .2], [-.012, -.025, 0], 0xc4ced8); B.pop(); },
  bat: (B) => { B.push(0, 0, -.14, 0, 1, PI / 2); B.cyl(0, 0, 0, .042, .05, 0x7a4a2a, { n: 8 }); B.cyl(0, .05, 0, .028, .3, 0x2a2c36, { n: 8 }); B.cyl(0, .35, 0, .03, .62, 0xe0a860, { n: 9, taper: 2.1 }); B.blob(0, .97, 0, .125, .08, .125, 0xe0a860, { e: .9, u: 9, v: 5 }); B.pop(); },
  pipe: (B) => { B.push(0, 0, -.14, 0, 1, PI / 2); B.cyl(0, 0, 0, .034, .95, 0x9aa4ac, { n: 8 }); B.cyl(0, .84, 0, .058, .14, 0x7a5a44, { n: 8 }); B.pop(); },
  pan: (B) => { B.push(0, 0, -.1, 0, 1, PI / 2); B.cyl(0, 0, 0, .026, .36, 0x2a2c36, { n: 7 }); B.pop(); B.push(0, -.02, .46, 0, 1, 0, 0); B.cyl(0, 0, 0, .2, .05, 0x3a3e4a, { n: 14, taper: 1.12 }); B.cyl(0, .05, 0, .13, .008, 0xfaf4e8, { n: 10 }); B.blob(.02, .06, .01, .1, .05, .1, 0xf2b822, { e: 1, u: 7, v: 4 }); B.pop(); },
  axe: (B) => { B.push(0, 0, -.14, 0, 1, PI / 2); B.cyl(0, 0, 0, .032, .9, 0x8a5a34, { n: 8 }); B.pop(); B.box(0, -.16, .66, .05, .3, .2, 0x9aa4ac); B.box(0, -.26, .64, .03, .12, .26, 0xe0e8f0); },
  baton: (B) => { B.push(0, 0, -.12, 0, 1, PI / 2); B.cyl(0, 0, 0, .03, .62, K, { n: 8, taper: 1.15 }); B.pop(); },
  fuse: (B) => { B.push(0, 0, -.1, 0, 1, PI / 2); B.cyl(0, 0, 0, .075, .06, 0xd8a020, { n: 10 }); B.cyl(0, .06, 0, .06, .24, 0xff8a2a, { n: 10, emi: 1.6 }); B.cyl(0, .3, 0, .075, .06, 0xd8a020, { n: 10 }); B.pop(); }
};
RH.toolModel = (k) => { const B = new RH.Builder(); B.flat = 1; (MODEL[k] || (() => { }))(B); return B.tris.length ? B.one(G.matFlat) : new T.Object3D(); };
RH.hold = (J, k) => { if (J.held === k) return; J.held = k; if (!J.grip) { J.grip = new T.Group(); J.grip.position.set(0, -J.d.arm - .06, .02); J.fR.add(J.grip); } while (J.grip.children.length) J.grip.remove(J.grip.children[0]); if (k && MODEL[k]) J.grip.add((J.tools ||= {})[k] ||= RH.toolModel(k)); };

const HP = () => 6 + (RH.S.f.hp || 0);
RH.hpMax = HP;
RH.me = {
  x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, face: 0, air: 0, hopT: 0, hopCd: 0, hurt: 0, safeT: 0, atk: null, combo: 0, comboT: 0,
  init() { this.J = RH.cast.you(); G.scene.add(this.J.root); },
  place(s) { Object.assign(this, { x: s.x, y: s.y, z: s.z, face: s.face || 0, vx: 0, vy: 0, vz: 0, air: 0, leap: null, lad: null, jump: null, mant: null, atk: null, hopT: 0, top: s.y }); this.J.root.position.set(s.x, s.y, s.z); },
  addOb(v) { const S = RH.S; S.ob = clamp(S.ob + v, 0, 100); if (S.ob >= 100 && !RH.busy()) RH.blackout(); },
  get wep() { return WEP[RH.S.wep] ? RH.S.wep : 'fist'; },
  // somebody got you
  struck(d, from, o = {}) {
    if (this.safeT > 0 || this.hopT > .06 || RH.busy()) return false; const S = RH.S; S.hp = (S.hp ?? HP()) - d; this.hurt = .42; this.safeT = .75; this.calmT = 0; this.atk = null; this.lad = null; RH.shock = .8; RH.shake(.6); RH.audio.fx('punch'); RH.audio.fx('grab'); const a = Math.atan2(this.x - from.x, this.z - from.z), f = o.kb ?? 7; this.vx = Math.sin(a) * f; this.vz = Math.cos(a) * f; this.vy = 3; this.air = .1; this.face = a + PI; this.addOb(o.ob ?? 5); RH.pow(o.word || 'OOF', this.x, this.y + 1.9, this.z, 0);
    if (S.hp <= 0) { S.hp = 0; RH.downed(from, o); } return true;
  },
  heal(n) { RH.S.hp = Math.min(HP(), (RH.S.hp ?? HP()) + n); },
  // the nearest bar ahead that you could get your hands on
  bar(W, dx, dz) { let b = null, bd = 1e9; for (const p of W.pins) { if (p.kind !== 'bar' || p === this.lastBar) continue; const x = p.x - this.x, z = p.z - this.z, d = Math.hypot(x, z), h = p.y - this.y; if (d > 7.2 || h < .6 || h > 6.4) continue; const al = d > .6 ? (x * dx + z * dz) / d : 1; if (al < .35) continue; const s = d - al * 2; if (s < bd) { bd = s; b = p; } } return b; },
  grab(p) { const d = Math.hypot(p.x - this.x, p.y - this.y - 1.4, p.z - this.z); this.leap = { p, t: 0, d: clamp(d / 13, .18, .5), a: { x: this.x, y: this.y, z: this.z } }; this.air = .2; this.hopT = 0; this.atk = null; this.flip = undefined; RH.audio.fx('hop'); },
  hop(W, wx, wz, il) {
    const a = il > .1 ? Math.atan2(wx, wz) : this.face, dx = Math.sin(a), dz = Math.cos(a), b = this.bar(W, dx, dz); if (b) { this.face = a; return this.grab(b); } if (this.air >= .14) return; if (this.hopCd > 0) return;
    const l = W.ledge(this.x, this.y, this.z, dx, dz, 3.25); this.face = a; if (l) return this.up(l);
    const sp = il > .1 ? 9.2 : 5.4; this.atk = null; this.vx = dx * sp; this.vz = dz * sp; this.vy = 6.3; this.hopT = .42; this.hopCd = .5; this.flip = 0; this.air = .15; RH.audio.fx('hop'); G.bits.burst({ x: this.x, y: this.y + .1, z: this.z }, 7, { c: [.3, .36, .45], sp: 2.4, up: 1.5, s: .07, life: .4 });
  },
  up(l) { const h = l.y - this.y; this.mant = { a: { x: this.x, y: this.y, z: this.z }, b: l, t: 0, d: .2 + h * .075 }; this.flip = undefined; this.hopT = 0; this.atk = null; RH.audio.fx('hop'); },
  // hands and feet on a ladder, going up is up
  onLadder(l) { this.lad = l; this.auto = this.y > (l.y0 + l.y1) / 2 ? -1 : 1; this.vx = this.vz = this.vy = 0; this.atk = null; this.x = l.x; this.z = l.z; this.face = l.face; this.y = clamp(this.y, l.y0, l.y1 - .4); if (this.y > l.y1 - 1) this.y = l.y1 - .5; },
  // ---- hitting
  swing(W) {
    if (this.atk && this.atk.t < this.atk.m.t * .62) { this.buf = .25; return; } const w = WEP[this.wep], m = w.c[(this.comboT > 0 ? this.combo : 0) % w.c.length]; this.combo = (this.comboT > 0 ? this.combo : 0) + 1; this.comboT = m.t + .5; this.atk = { m, w, t: 0, did: false }; this.buf = 0; let b = null, bd = 9; for (const f of W.targets()) { const d = Math.hypot(f.x - this.x, f.z - this.z), da = Math.abs(ang(this.face, Math.atan2(f.x - this.x, f.z - this.z))); if (Math.abs(f.y - this.y) > 2 || d > 4.2 || da > 2.2) continue; const s = d + da * .8; if (s < bd) { bd = s; b = f; } }
    let push = 2.4; if (b) { this.face = Math.atan2(b.x - this.x, b.z - this.z); push = clamp((Math.hypot(b.x - this.x, b.z - this.z) - 1.05) * 6, 0, 9); } if (this.air < .1) { this.vx = Math.sin(this.face) * push; this.vz = Math.cos(this.face) * push; } RH.audio.fx(m.big ? 'whoosh2' : 'whoosh'); this.calmT = 0;
  },
  land1(W) { // the moment it lands
    const { m, w } = this.atk; let n = 0; for (const f of W.targets()) { const dx = f.x - this.x, dz = f.z - this.z, d = Math.hypot(dx, dz) - (f.rad || 0); if (d > m.r || Math.abs(f.y - this.y) > 1.9 || (d > .5 && Math.abs(ang(this.face, Math.atan2(dx, dz))) > m.a)) continue; if (f.struck(m, w, this) === false) continue; n++; RH.pow(w.w[(this.combo - 1) % w.w.length], f.x, f.y + 1.7, f.z, m.big); }
    if (n) { RH.stop = m.big ? .1 : .055; RH.shake(m.big ? .4 : .16); RH.audio.fx(w.s); this.hits = (this.hits || 0) + n; }
  },
  hand() { const v = new V3(0, -this.J.d.arm, 0); this.J.fR.updateWorldMatrix(true, false); return G.flat(v.applyMatrix4(this.J.fR.matrixWorld)); },
  step(dt, W) {
    if (W.def.fly) return W.def.fly(this, dt, W); const I = RH.in, busy = RH.busy() || this.held, v = W.view, ice = W.slick ? .16 : 1; let ix = busy ? 0 : I.mx, iy = busy ? 0 : I.my; const c = Math.cos(v.yaw + v.off), s = Math.sin(v.yaw + v.off), wx = ix * c + iy * s, wz = -ix * s + iy * c, il = Math.hypot(wx, wz), S = RH.S;
    this.hopCd -= dt; this.hurt -= dt; this.safeT -= dt; this.comboT -= dt; this.buf = (this.buf || 0) - dt; this.calmT = (this.calmT || 0) + dt; if (S.hp === undefined) S.hp = HP(); if (this.calmT > 6 && S.hp < HP() && !RH.busy()) { this.regen = (this.regen || 0) + dt; if (this.regen > 1.5) { this.regen = 0; S.hp++; } }
    if (I.hit && !busy && W.id !== 'home' && !this.leap && !this.lad && !this.mant && !this.jump && !(this.hurt > .2)) this.swing(W); I.hit = 0; const A = this.atk; if (A) { A.t += dt; if (!A.did && A.t >= A.m.at) { A.did = true; this.land1(W); } if (A.t >= A.m.t * .62 && this.buf > 0) this.swing(W); else if (A.t >= A.m.t) this.atk = null; }
    const prev = this.y, hopq = I.hop && !busy; I.hop = 0; if (this.air === 0) this.lastBar = null;
    if (this.leap) { const l = this.leap, p = l.p; l.t += dt / l.d; const k = Math.min(1, l.t), ty = p.y - 1.62; this.x = lerp(l.a.x, p.x, k); this.z = lerp(l.a.z, p.z, k); this.y = lerp(l.a.y, ty, 1 - (1 - k) ** 2); if (p.x !== l.a.x || p.z !== l.a.z) this.face += ang(this.face, Math.atan2(p.x - l.a.x, p.z - l.a.z)) * Math.min(1, dt * 16);
      if (k >= 1) { const dx = p.x - l.a.x, dz = p.z - l.a.z, L = Math.hypot(dx, dz) || 1; if (l.t === 1 || !l.on) { l.on = 1; RH.audio.fx('bar'); } if (l.t > 1 + .16 / l.d) { const sp = 8.4, u = il > .2; this.vx = (u ? wx * .6 + dx / L * .4 : dx / L) * sp; this.vz = (u ? wz * .6 + dz / L * .4 : dz / L) * sp; this.vy = 6.9; this.flip = 0; this.lastBar = p; this.leap = null; } } this.air = .2; this.top = this.y; }
    else if (this.jump) { const j = this.jump; j.t += dt / .34; const k = Math.min(1, j.t); this.x = lerp(j.a.x, j.b.x, k); this.z = lerp(j.a.z, j.b.z, k); this.y = lerp(j.a.y, j.b.y, k) + Math.sin(k * PI) * 1.1; this.flip = k; if (k >= 1) { this.jump = null; this.flip = undefined; this.vy = 0; this.vx = this.vz = 0; this.top = this.y; this.land(3); } }
    else if (this.mant) { const j = this.mant; j.t += dt / j.d; const k = Math.min(1, j.t), u = clamp(k / .68), f = clamp((k - .5) / .5); this.y = lerp(j.a.y, j.b.y, 1 - (1 - u) ** 2) + Math.sin(f * PI) * .14; this.x = lerp(j.a.x, j.b.x, f); this.z = lerp(j.a.z, j.b.z, f); this.air = .1; if (k >= 1) { this.mant = null; this.y = j.b.y; this.air = 0; this.vy = 0; this.vx = Math.sin(this.face) * 3 * (il > .1 ? 1 : 0); this.vz = Math.cos(this.face) * 3 * (il > .1 ? 1 : 0); this.top = this.y; } }
    else if (this.lad) { const l = this.lad, own = Math.abs(iy) > .3, up = busy ? 0 : own ? -iy : this.auto; if (own) this.auto = 0; this.y += up * 4.6 * dt; this.air = .01; this.face += ang(this.face, l.face) * Math.min(1, dt * 12); if ((this.rung = (this.rung || 0) + Math.abs(up) * dt * 3.9) > .55) { this.rung = 0; RH.audio.fx('step'); } if (this.y >= l.y1 - .35) { this.lad = null; this.up({ x: l.to[0], y: l.to[1], z: l.to[2] }); } else if (this.y <= l.y0) { this.y = l.y0; if (up < -.3) this.lad = null; } if (hopq && this.lad) { this.lad = null; this.vx = -Math.sin(l.face) * 5; this.vz = -Math.cos(l.face) * 5; this.vy = 4; this.air = .2; this.flip = 0; this.face = l.face + PI; } this.top = this.y; }
    else {
      const sp = (W.def.speed || 5.5) * (RH.belief > .5 ? .55 : 1) * (W.def.slow || 1) * (this.atk ? .35 : 1), acc = this.air > .05 ? 5 : 16 * ice; if (!(this.hopT > 0) && !(this.hurt > .15) && !(this.atk && this.atk.t < this.atk.m.at + .05)) { this.vx = damp(this.vx, wx * sp, il > .01 || this.air < .05 ? acc : 1, dt); this.vz = damp(this.vz, wz * sp, il > .01 || this.air < .05 ? acc : 1, dt); } else if (this.atk && this.air < .05) { const q = Math.exp(-7 * dt); this.vx *= q; this.vz *= q; }
      if (il > .05 && !this.atk && !(this.hurt > .15)) this.face += ang(this.face, Math.atan2(wx, wz)) * Math.min(1, dt * 13);
      if (hopq) this.hop(W, wx, wz, il); if (this.leap || this.mant) return this.show(dt, W, il);
      this.hopT -= dt; if (this.flip !== undefined) { this.flip += dt / .5; if (this.flip >= 1) this.flip = undefined; }
      this.vy -= 19 * (W.grav || 1) * dt; if (this.vy < -24) this.vy = -24; const n = Math.max(1, Math.ceil(Math.hypot(this.vx, this.vz) * dt / .2)); this.hit = false; for (let i = 0; i < n; i++) { this.x += this.vx * dt / n; this.z += this.vz * dt / n; W.push(this, .27); }
      // hands find the edge on the way past
      if (this.air > .12 && this.hit && il > .3 && !busy) { const l = W.ledge(this.x, this.y, this.z, wx / il, wz / il, 1.75, .3); if (l) { this.face = Math.atan2(wx, wz); this.up(l); return this.show(dt, W, il); } }
      const g = W.ground(this.x, Math.max(this.y, prev), this.z); this.y += this.vy * dt; if (this.air > 0 && this.vy > 0) this.top = Math.max(this.top ?? this.y, this.y);
      if (this.y <= g + .001) { if (this.air > .12) this.land(-this.vy, (this.top ?? this.y) - g, W); this.y = g; this.vy = 0; this.air = 0; this.flip = undefined; this.top = g; if (g > -50) this.okT = (this.okT || 0) + dt; } else if (this.air < .05 && g > this.y - .5 && this.vy <= 0) { this.y = g; this.vy = 0; this.top = g; } else { this.air += dt; }
      if (this.air === 0 && this.okT > .6 && !W.def.noSafe) { this.okT = 0; W.safe = { x: this.x, y: this.y, z: this.z, face: this.face }; }
      if (this.y < (W.env.kill ?? -30)) { this.place(W.safe); RH.shock = .8; this.addOb(8); RH.audio.fx('grab'); }
    }
    this.show(dt, W, il);
  },
  show(dt, W) {
    const spd = Math.hypot(this.vx, this.vz), run = this.air === 0 && spd > .6 && !this.lad; if (run && !this.atk && (this.stepT = (this.stepT || 0) + spd * dt) > 1.25) { this.stepT = 0; RH.audio.fx('step'); if (W.env.rain && this.y < .3) G.bits.burst({ x: this.x, y: this.y + .05, z: this.z }, 3, { c: [.28, .36, .46], sp: 1.4, up: 1.6, s: .05, life: .3 }); }
    const A = this.atk, k = this.pose || (this.leap ? 'zip' : this.mant ? 'mantle' : this.lad ? 'ladder' : A ? 'atk' : this.hurt > 0 ? 'hurt' : this.flip !== undefined ? 'hop' : this.air > .1 ? 'fall' : run ? 'run' : 'idle'), tool = this.fone ? 'phone' : RH.carry ? 'fuse' : W.id === 'home' || this.lad || RH.S.wep === 'fist' ? null : this.wep;
    RH.hold(this.J, tool); this.J.root.visible = !this.hidden && !this.hideMe && !(this.safeT > 0 && this.hurt < 0 && Math.floor(this.safeT * 16) % 2); this.J.root.position.set(this.x, this.y, this.z); this.J.root.rotation.y = this.face;
    RH.pose(this.J, { k, v: clamp(spd / 5.5), vy: -this.vy * .5, flip: k === 'hop' ? this.flip : undefined, h: this.sitH, look: this.lookA, m: A && A.m, u: A ? A.t / A.m.t : this.mant ? this.mant.t : 0, y: this.y, tool, guard: !RH.busy() && this.calmT < 3.5 && !run }, W.t, dt);
  },
  land(v, fell = 0, W) { RH.audio.fx('land'); if (v > 6) { RH.shake(.12); G.bits.burst({ x: this.x, y: this.y + .1, z: this.z }, 8, { c: [.3, .35, .42], sp: 3, up: 1.5, s: .08, life: .4 }); } if (fell > 9 && !RH.going) { const soft = W && W.soft && W.soft(this); if (soft) return; RH.shake(.8); this.hurt = .5; const d = fell > 24 ? 4 : fell > 15 ? 2 : 1; RH.S.hp = (RH.S.hp ?? HP()) - d; this.calmT = 0; RH.shock = .7; RH.audio.fx('boom'); RH.pow('THUD', this.x, this.y + 1.4, this.z, 1); if (RH.S.hp <= 0) { RH.S.hp = 0; RH.downed({ x: this.x, z: this.z }, { fell }); } } }
};
// ---- comic noises
const pows = RH.pows = []; RH.pow = (w, x, y, z, big) => { pows.push({ w, x, y, z, big, t: 0, r: (Math.random() - .5) * .5, c: ['#f2c230', '#f08a5a', '#7fe0d0', '#f5ecd9'][Math.floor(Math.random() * 4)] }); if (pows.length > 8) pows.shift(); };
// finding something to hold
RH.take = (k, quiet) => { const S = RH.S, o = S.weps ||= { fist: 1 }, had = o[k]; o[k] = 1; S.wep = k; RH.audio.fx('take'); if (!quiet) RH.ui.toast(had ? `Another ${WEP[k].n.toLowerCase()}. You can only swing one.` : `${WEP[k].n}. ${WEP[k].d} ${RH.in.touch ? '' : 'Click to swing it.'}`, 3.4); RH.save(); };
RH.swap = () => { const S = RH.S, l = Object.keys(WEP).filter(k => (S.weps ||= { fist: 1 })[k]); if (l.length < 2) return RH.ui.toast('You’ve only got your hands. Keep your eyes open.'); S.wep = l[(l.indexOf(RH.me.wep) + 1) % l.length]; RH.audio.fx('tap'); };
RH.coins = (n) => { const S = RH.S; S.btn = (S.btn || 0) + n; if (n > 0) RH.audio.fx('coin'); };
})();
