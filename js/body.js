// You: running, somersaults, climbing up things, swinging off bars, and hitting people who'd rather you hadn't seen that.
(() => {
const T = THREE, G = RH.gfx, { clamp, lerp, damp, ang } = RH, V3 = T.Vector3, PI = Math.PI, K = 0x17151c;

// ---- what you can hit somebody with. t: how long, at: when it lands, r: reach, a: half the arc, d: damage, kb: how far they go
const WEP = RH.WEP = {
  fist: { n: 'FISTS', c: [{ k: 'jabL', t: .26, at: .10, r: 1.8, a: 1.0, d: 1, kb: 2 }, { k: 'jabR', t: .30, at: .12, r: 1.8, a: 1.0, d: 1, kb: 2.6 }, { k: 'hookL', t: .34, at: .14, r: 1.8, a: 1.3, d: 1, kb: 2.6 }, { k: 'upR', t: .48, at: .19, r: 1.8, a: 1.0, d: 2, kb: 5, up: 5.4, big: 1 }], far: { k: 'kick', t: .46, at: .19, r: 1.95, a: 1.1, d: 2, kb: 9, big: 1 }, w: ['POW', 'BIFF', 'SMACK'], s: 'punch' },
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
RH.hold = (J, k) => { if (J.held === k) return; J.held = k; if (!J.grip) { J.grip = new T.Group(); J.grip.position.set(0, -.06, .02); J.hR.add(J.grip); } while (J.grip.children.length) J.grip.remove(J.grip.children[0]); if (k && MODEL[k]) J.grip.add((J.tools ||= {})[k] ||= RH.toolModel(k)); };

const HP = () => 6 + (RH.S.f.hp || 0);
RH.hpMax = HP;
const GR = 19, TH0 = .78, REACH = 2.03; // how hard it pulls, how far back you swing from, and how high up your hands go
const A0 = (m) => m.atk || m.roll || m.flip !== undefined;
// the loose end of the scarf: a string of weights that would rather be where they were
class Scarf {
  constructor(J) { this.J = J; this.n = 5; this.L = .125; this.p = Array.from({ length: this.n }, () => new V3()); this.o = this.p.map(q => q.clone()); this.g = new T.Group(); this.cold = 1; for (let i = 0; i < this.n - 1; i++) { const B = new RH.Builder(); B.flat = 1; B.box(0, -this.L / 2 - .075, 0, .125 - i * .006, this.L + .03, .035, i % 2 ? 0xe0ae22 : 0xf2c230); const m = B.one(G.matFlat); m.matrixAutoUpdate = false; this.g.add(m); } G.scene.add(this.g); }
  step(dt, me, W) {
    const J = this.J, p = this.p, o = this.o; this.g.visible = J.root.visible && !G.R; if (!this.g.visible || !dt) return; J.rib.updateWorldMatrix(true, false); const M = J.rib.matrixWorld, d = J.d, a = V1.set(-.06, d.tor * .49, -d.wide * .28).applyMatrix4(M); if (this.cold || a.distanceTo(p[0]) > 2) { this.cold = 0; p.forEach((q, i) => { q.copy(a); q.y -= i * this.L; o[i].copy(q); }); }
    const h = Math.min(dt, .034), wd = W.env.rain ? 1.1 : .3, t = W.t, keep = Math.exp(-3.4 * h), hx = me.x - Math.sin(me.face) * .02, hz = me.z - Math.cos(me.face) * .02, up = me.flip === undefined && !me.roll && !me.leap; const run = Math.min(9, Math.hypot(me.vx, me.vy, me.vz)), sx = Math.cos(me.face), sz = -Math.sin(me.face); for (let i = 1; i < this.n; i++) { const q = p[i], b = o[i], fl = Math.sin(t * 17 - i * 1.5) * run * 4.2 * h * h; q.y += fl; q.x += sx * fl * .7; q.z += sz * fl * .7; const vx = (q.x - b.x) * keep, vy = (q.y - b.y) * keep, vz = (q.z - b.z) * keep; b.copy(q); q.x += vx + Math.sin(t * 2.3 + i * .7) * wd * h * h * 2; q.y += vy - 11 * h * h; q.z += vz + Math.cos(t * 1.9 + i) * wd * h * h * 2; }
    for (let k = 0; k < 4; k++) { p[0].copy(a); for (let i = 1; i < this.n; i++) { const A = p[i - 1], C = p[i], x = C.x - A.x, y = C.y - A.y, z = C.z - A.z, l = Math.hypot(x, y, z) || 1e-4, e = (l - this.L) / l, w = i === 1 ? 1 : .5; C.x -= x * e * w; C.y -= y * e * w; C.z -= z * e * w; if (w < 1) { A.x += x * e * .5; A.y += y * e * .5; A.z += z * e * .5; } if (up) { const X = C.x - hx, Z = C.z - hz, r = Math.hypot(X, Z), R = .23; if (r < R && r > 1e-4) { C.x = hx + X / r * R; C.z = hz + Z / r * R; } } } } p[0].copy(a);
    V2.set(M.elements[0], M.elements[1], M.elements[2]).normalize(); this.g.children.forEach((m, i) => { const Y = V3a.subVectors(p[i], p[i + 1]).normalize(), Z = V4.crossVectors(V2, Y).normalize(), X = V5.crossVectors(Y, Z); m.matrix.makeBasis(X, Y, Z).setPosition(p[i].x + Y.x * .065, p[i].y + Y.y * .065, p[i].z + Y.z * .065); m.matrixWorldNeedsUpdate = true; });
  }
}
const V1 = new V3(), V2 = new V3(), V3a = new V3(), V4 = new V3(), V5 = new V3();
RH.me = {
  x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, face: 0, air: 0, hopT: 0, hopCd: 0, hurt: 0, safeT: 0, atk: null, combo: 0, comboT: 0,
  init() { this.J = RH.cast.you(); G.scene.add(this.J.root); this.scarf = new Scarf(this.J); },
  place(s) { Object.assign(this, { x: s.x, y: s.y, z: s.z, face: s.face || 0, vx: 0, vy: 0, vz: 0, air: 0, leap: null, lad: null, jump: null, mant: null, atk: null, hopT: 0, top: s.y, roll: null, flip: undefined, flipT: 0, back: 0, sq: 0, sqv: 0, pvx: 0, pvz: 0, lean: [0, 0], skid: 0, swim: null, under: 0, dv: 0 }); if (this.scarf) this.scarf.cold = 1; this.J.root.position.set(s.x, s.y, s.z); },
  addOb(v) { const S = RH.S; S.ob = clamp(S.ob + v, 0, 100); if (S.ob >= 100 && !RH.busy()) RH.blackout(); },
  get wep() { return WEP[RH.S.wep] ? RH.S.wep : 'fist'; },
  // somebody got you
  struck(d, from, o = {}) {
    if (this.safeT > 0 || this.hopT > .06 || RH.busy()) return false; const S = RH.S; S.hp = (S.hp ?? HP()) - d; this.hurt = .36; this.safeT = .42; this.calmT = 0; this.atk = null; this.lad = null; RH.shock = .8; RH.shake(.6); RH.audio.fx('punch'); RH.audio.fx('grab'); const a = Math.atan2(this.x - from.x, this.z - from.z), f = o.kb ?? 7; this.vx = Math.sin(a) * f; this.vz = Math.cos(a) * f; this.vy = 3; this.air = .1; this.face = a + PI; { const s = { jabR: [-8, 7, -1], jabL: [-7, -6, 1], hookL: [-3, -13, 5], upR: [-14, 0, 0], kick: [10, 3, 0], swingR: [-3, 13, -5], swingL: [-3, -13, 5], over: [12, 0, 2] }[o.m] || [-8, 5, 1]; RH.jolt(this.J, ...s); } this.addOb(o.ob ?? 5); RH.pow(o.word || 'OOF', this.x, this.y + 1.9, this.z, 0);
    if (S.hp <= 0) { S.hp = 0; RH.downed(from, o); } return true;
  },
  heal(n) { RH.S.hp = Math.min(HP(), (RH.S.hp ?? HP()) + n); },
  // the nearest bar ahead that you could get your hands on
  bar(W, dx, dz) { let b = null, bd = 1e9; for (const p of W.pins) { if (p.kind !== 'bar' || p === this.lastBar) continue; const x = p.x - this.x, z = p.z - this.z, d = Math.hypot(x, z), h = p.y - this.y; if (d > 7.2 || h < .6 || h > 6.4) continue; const al = d > .6 ? (x * dx + z * dz) / d : 1; if (al < .35) continue; const s = d - al * 2; if (s < bd) { bd = s; b = p; } } return b; },
  grab(p) { const x = p.x - this.x, z = p.z - this.z, h = Math.hypot(x, z), d = Math.hypot(h, p.y - this.y - 1.4), f = h > .35 ? Math.atan2(x, z) : this.face; this.leap = { p, t: 0, s: 0, d: clamp(d / 12, .16, .5), a: { x: this.x, y: this.y, z: this.z }, f, dx: Math.sin(f), dz: Math.cos(f), b0: this.J.body.rotation.x, th: 0, w: 0 }; this.leap.th = this.leap.b0 > PI ? this.leap.b0 - PI * 2 : this.leap.b0; this.air = .2; this.hopT = 0; this.atk = null; this.flip = undefined; this.flipT = 0; this.roll = null; RH.audio.fx('hop'); },
  // how long until there's something under you, if nothing changes
  airtime(W) { let { x, y, z, vy } = this, t = 0; const g = GR * (W.grav || 1), h = .04; while (t < 1.6) { t += h; const p = y; y += vy * h - g * h * h / 2; vy -= g * h; x += this.vx * h; z += this.vz * h; if (vy < 0 && y <= W.ground(x, Math.max(y, p - .3), z)) return t; } return t; },
  // somebody's near enough to swing at you, and you've got your feet on something
  threat(W) { let b = null, bd = 6.5; for (const f of W.foes) { if (f.state !== 'walk' || f.dead || Math.abs(f.y - this.y) > 2.2) continue; const d = Math.hypot(f.x - this.x, f.z - this.z); if (d < bd) { bd = d; b = f; } } return b; },
  // low, over the shoulder, along the floor, and up again. If there's floor to do it on
  tuck(W, a) {
    const s = Math.sin(a), c = Math.cos(a); for (const d of [.9, 1.8, 2.7, 3.5]) { const g = W.ground(this.x + s * d, this.y + .3, this.z + c * d); if (g < this.y - .9) return false; }
    this.face = a; this.atk = null; this.buf = 0; this.flip = undefined; this.roll = { t: 0, from: 0, d: .5, v: 8.6, low: 1 }; this.vx = s * 8.6; this.vz = c * 8.6; this.hopT = .4; this.hopCd = .85; this.rec = 0; this.skid = 0; RH.audio.fx('hop'); G.bits.burst({ x: this.x, y: this.y + .06, z: this.z }, 8, { c: [.42, .42, .44], sp: 2.2, up: 1.1, s: .08, life: .4, vx: -s * 2, vz: -c * 2 }); return true;
  },
  hop(W, wx, wz, il) { // pressed a moment too early still counts: it's kept until you land
    const a = il > .1 ? Math.atan2(wx, wz) : this.face, dx = Math.sin(a), dz = Math.cos(a), b = this.bar(W, dx, dz); if (b) { this.face = a; return this.grab(b); } if (this.air >= .14 || this.hopCd > 0 || (this.roll && this.roll.t < .7)) { this.hopQ = .2; return; }
    if (this.air < .05 && !this.swim) { const f = this.threat(W); if (f && this.tuck(W, il > .1 ? a : Math.atan2(this.x - f.x, this.z - f.z))) return; }
    const l = W.ledge(this.x, this.y, this.z, dx, dz, 3.25); this.face = a; if (l) return this.up(l);
    // off a run it's a somersault, if there's the room and the time for one. From standing it's a jump
    const run = il > .1, sp = run ? 8.1 : 2.4; this.atk = null; this.roll = null; this.vx = dx * sp; this.vz = dz * sp; this.vy = run ? 6.8 : 6.5; this.hopT = .42; this.hopCd = .5; this.air = .15; this.sq = 0; this.sqv = 0; this.flipT = 0; this.back = 0; const T = this.airtime(W); this.dv = run && W.waters && RH.swim.aim(this, W) ? 1 : 0; this.flip = !this.dv && run && T > .5 && W.id !== 'home' && W.ceil(this.x, this.y + 1, this.z) - this.y > 2.75 ? 0 : undefined; RH.audio.fx('hop'); G.bits.burst({ x: this.x, y: this.y + .1, z: this.z }, 7, { c: [.3, .36, .45], sp: 2.4, up: 1.5, s: .07, life: .4 });
  },
  up(l) { const h = l.y - this.y; this.mant = { a: { x: this.x, y: this.y, z: this.z }, b: l, t: 0, d: .2 + h * .075 }; this.flip = undefined; this.hopT = 0; this.atk = null; RH.audio.fx('hop'); },
  // hands and feet on a ladder, going up is up
  onLadder(l) { this.lad = l; this.auto = this.y > (l.y0 + l.y1) / 2 ? -1 : 1; this.vx = this.vz = this.vy = 0; this.atk = null; this.x = l.x; this.z = l.z; this.face = l.face; this.y = clamp(this.y, l.y0, l.y1 - .4); if (this.y > l.y1 - 1) this.y = l.y1 - .5; },
  // ---- hitting. One press, one blow. In time with each other they add up to a big one; in a hurry they don't
  press(W) {
    const gap = W.t - (this.pressT ?? -9); this.pressT = W.t; if (this.rec > 0) return; if (gap < .17 || (this.atk && !this.atk.did)) this.slop = 1; else if (!(this.comboT > 0)) this.slop = 0;
    if (gap > (this.good ? .3 : .6) && this.parry(W)) return; this.swing(W);
  },
  // meet it with your own, at the last moment, and they've got nothing left to stand behind
  parry(W) {
    const P = .25 - .07 * RH.tough(); let b = null, bt = P; for (const f of W.foes) { const t = W.coming(f, this); if (t >= 0 && t < bt && !RH.HEAVY[f.mv]) { bt = t; b = f; } } if (!b) return false;
    Object.assign(b, { wind: 0, did: 0, combo: 0, open: 0, block: 0, took: 0, toks: 0, stun: 1.15, gap: 1.25 }); this.face = Math.atan2(b.x - this.x, b.z - this.z); b.kx = Math.sin(this.face) * 1.6; b.kz = Math.cos(this.face) * 1.6; RH.jolt(b.J, -10, 10, -3); this.safeT = Math.max(this.safeT, .4); this.atk = null; this.combo = 0; this.slop = 0; this.good = 1; RH.stop = .13; RH.shake(.3); RH.audio.fx('bar'); RH.audio.fx('knock'); RH.pow('PARRY', b.x, b.y + 2, b.z, 1); G.bits.burst({ x: (b.x + this.x) / 2, y: this.y + 1.35, z: (b.z + this.z) / 2 }, 14, { c: [1, .9, .5], sp: 5, up: 2, s: .06, g: 6, life: .35 }); this.swing(W); return true;
  },
  // off their guard. It hurts your hand
  bounce(a) { this.rec = .3; this.atk = null; this.buf = 0; this.combo = 0; this.comboT = 0; this.good = 0; if (this.air < .1) { this.vx = -Math.sin(a) * 3.4; this.vz = -Math.cos(a) * 3.4; } RH.jolt(this.J, -5, 4, 0); },
  swing(W) {
    if (this.atk && this.atk.t < this.atk.m.t * .62) { this.buf = .25; return; } const w = WEP[this.wep], n0 = this.comboT > 0 && !this.slop ? this.combo : 0; let b = null, bd = 9; this.buf = 0; for (const f of W.targets()) { const d = Math.hypot(f.x - this.x, f.z - this.z), da = Math.abs(ang(this.face, Math.atan2(f.x - this.x, f.z - this.z))); if (Math.abs(f.y - this.y) > 2 || d > 4.2 || da > 2.2) continue; const s = d + da * .8 + (f.fell ? 1.2 : 0); if (s < bd) { bd = s; b = f; } }
    // running at them, or they're a step too far off for fists: the boot
    const gap = b ? Math.hypot(b.x + (b.kx || 0) * .09 - this.x, b.z + (b.kz || 0) * .09 - this.z) : 0, m = w.far && (gap > 2.1 || (n0 % w.c.length === 3 && gap > 1.7)) ? w.far : w.c[n0 % w.c.length]; this.combo = m === w.far ? 0 : n0 + 1; this.comboT = m.t + .5; this.atk = { m, w, t: 0, did: false };
    let push = 2.4; if (b) { this.face = Math.atan2(b.x - this.x, b.z - this.z); push = clamp((gap - (m.r > 1.9 ? 1.4 : 1.12)) / Math.max(.09, m.at) * .95, 0, 11); } if (this.air < .1) { this.vx = Math.sin(this.face) * push; this.vz = Math.cos(this.face) * push; } RH.audio.fx(m.big ? 'whoosh2' : 'whoosh'); this.calmT = 0;
  },
  land1(W) { // the moment it lands
    const { m, w } = this.atk; let n = 0; if (W.knock) W.knock(this, m); for (const f of W.targets()) { const dx = f.x - this.x, dz = f.z - this.z, d = Math.hypot(dx, dz) - (f.rad || 0); if (d > m.r || Math.abs(f.y - this.y) > 1.9 || (d > .5 && Math.abs(ang(this.face, Math.atan2(dx, dz))) > m.a)) continue; if (f.struck(m, w, this) === false) continue; n++; RH.pow(w.w[(this.blows = (this.blows || 0) + 1) % w.w.length], f.x, f.y + 1.7, f.z, m.big); }
    this.good = n > 0; if (n) { RH.stop = m.big ? .1 : .055; RH.shake(m.big ? .4 : .16); RH.audio.fx(w.s); this.hits = (this.hits || 0) + n; }
  },
  hand() { const v = new V3(0, -this.J.d.arm, 0); this.J.fR.updateWorldMatrix(true, false); return G.flat(v.applyMatrix4(this.J.fR.matrixWorld)); },
  step(dt, W) {
    if (W.def.fly) return W.def.fly(this, dt, W); const I = RH.in, busy = RH.busy() || this.held, v = W.view, ice = W.slick ? .16 : 1; let ix = busy ? 0 : I.mx, iy = busy ? 0 : I.my; const c = Math.cos(v.yaw + v.off), s = Math.sin(v.yaw + v.off), wx = ix * c + iy * s, wz = -ix * s + iy * c, il = Math.hypot(wx, wz), S = RH.S;
    this.hopCd -= dt; this.hurt -= dt; this.safeT -= dt; this.comboT -= dt; this.buf = (this.buf || 0) - dt; this.calmT = (this.calmT || 0) + dt; if (S.hp === undefined) S.hp = HP(); if (this.calmT > 8 && S.hp < Math.ceil(HP() / 2) && !RH.busy() && !W.foes.some(f => f.state === 'walk' && !f.custom && Math.hypot(f.x - this.x, f.z - this.z) < 14)) { this.regen = (this.regen || 0) + dt; if (this.regen > 3) { this.regen = 0; S.hp++; } }
    if (I.hit && !busy && W.id !== 'home' && !this.swim && !this.leap && !this.lad && !this.mant && !this.jump && !(this.roll && this.roll.t < .8) && !(this.hurt > .2)) this.press(W); I.hit = 0; this.rec = (this.rec || 0) - dt; const A = this.atk; if (A) { A.t += dt; if (!A.did && A.t >= A.m.at) { A.did = true; this.land1(W); } if (A.t >= A.m.t * .62 && this.buf > 0) this.swing(W); else if (A.t >= A.m.t) this.atk = null; }
    this.hopQ = (this.hopQ || 0) - dt; this.wish = il; const prev = this.y, early = this.hopQ > 0 && this.air < .05 && !(this.hopCd > 0) && !(this.roll && this.roll.t < .7), hopq = (I.hop || early) && !busy; if (early) this.hopQ = 0; I.hop = 0; if (this.air === 0) this.lastBar = null;
    if (this.leap) { // hands to the bar, swing under it like a weight on a string, let go at the front
      const l = this.leap, p = l.p, at = (th) => [p.x - l.dx * REACH * Math.sin(th), p.y - REACH * Math.cos(th), p.z - l.dz * REACH * Math.sin(th)]; this.face += ang(this.face, l.f) * Math.min(1, dt * 18); let off = 0;
      if (l.t < 1) { l.t += dt / l.d; const k = Math.min(1, l.t), e = at(TH0); l.th = lerp(l.b0 > PI ? l.b0 - PI * 2 : l.b0, TH0, k * k); this.x = lerp(l.a.x, e[0], k); this.z = lerp(l.a.z, e[2], k); this.y = lerp(l.a.y, e[1], 1 - (1 - k) ** 2); l.w = 0; if (k >= 1) { RH.audio.fx('bar'); l.knees = clamp((2.25 - (p.y - W.ground(p.x, p.y - 1, p.z))) / .8); } }
      else { l.s += dt / .44; const k = Math.min(1, l.s), e = at(l.th = TH0 * Math.cos(PI * k) * (k > .5 ? 1.12 : 1)), q = { x: e[0], y: e[1] + .3, z: e[2] }; W.push(q, .2); off = Math.hypot(q.x - e[0], q.z - e[2]) > .02; [this.x, this.y, this.z] = e; l.w = k; if (off) { this.x = q.x; this.z = q.z; } if (k >= 1 || off || (hopq && l.th < -.2)) { const sp = 7.6, u = il > .2; this.vx = (u ? wx * .5 + l.dx * .5 : l.dx) * sp; this.vz = (u ? wz * .5 + l.dz * .5 : l.dz) * sp; if (off) this.vx = this.vz = 0; this.vy = 6.7; this.lastBar = p; this.leap = null; this.flipT = 0; if (!off && !this.bar(W, l.dx, l.dz) && this.airtime(W) > .55 && W.ceil(this.x, this.y + 1.2, this.z) - this.y > 3) { this.flip = 0; this.back = 1; this.off = l.th; const c = this.J.hipY + .1, s = Math.sin(l.th) * c; this.y += c * (Math.cos(l.th) - 1); this.x += l.dx * s; this.z += l.dz * s; } } }
      this.air = .2; this.top = this.y; }
    else if (this.jump) { const j = this.jump; if (!j.d) { const u = Math.max(j.a.y, j.b.y) + (j.h ?? .5) - j.a.y; j.v = Math.sqrt(2 * GR * u); j.d = j.v / GR + Math.sqrt(2 * (u + j.a.y - j.b.y) / GR); this.face = Math.hypot(j.b.x - j.a.x, j.b.z - j.a.z) > .1 ? Math.atan2(j.b.x - j.a.x, j.b.z - j.a.z) : this.face; } j.t = Math.min(1, j.t + dt / j.d); const k = j.t, s = k * j.d; this.x = lerp(j.a.x, j.b.x, k); this.z = lerp(j.a.z, j.b.z, k); this.y = j.a.y + j.v * s - GR * s * s / 2; this.vy = j.v - GR * s; this.air = .2; if (k >= 1) { this.jump = null; this.y = j.b.y; const v = -this.vy; this.vy = 0; this.vx = this.vz = 0; this.air = 0; this.top = this.y; this.land(v); } }
    else if (this.mant) { const j = this.mant; j.t += dt / j.d; const k = Math.min(1, j.t), u = clamp(k / .68), f = clamp((k - .5) / .5); this.y = lerp(j.a.y, j.b.y, 1 - (1 - u) ** 2) + Math.sin(f * PI) * .14; this.x = lerp(j.a.x, j.b.x, f); this.z = lerp(j.a.z, j.b.z, f); this.air = .1; if (k >= 1) { this.mant = null; this.y = j.b.y; this.air = 0; this.vy = 0; this.vx = Math.sin(this.face) * 3 * (il > .1 ? 1 : 0); this.vz = Math.cos(this.face) * 3 * (il > .1 ? 1 : 0); this.top = this.y; } }
    else if (this.lad) { const l = this.lad, own = Math.abs(iy) > .3, up = busy ? 0 : own ? -iy : this.auto; if (own) this.auto = 0; this.y += up * 4.6 * dt; this.air = .01; this.face += ang(this.face, l.face) * Math.min(1, dt * 12); if ((this.rung = (this.rung || 0) + Math.abs(up) * dt * 3.9) > .55) { this.rung = 0; RH.audio.fx('step'); } if (this.y >= l.y1 - .35) { this.lad = null; this.up({ x: l.to[0], y: l.to[1], z: l.to[2] }); } else if (this.y <= l.y0) { this.y = l.y0; if (up < -.3) this.lad = null; } if (hopq && this.lad) { this.lad = null; this.vx = -Math.sin(l.face) * 5; this.vz = -Math.cos(l.face) * 5; this.vy = 4; this.air = .2; this.face = l.face + PI; } this.top = this.y; }
    else if (this.swim) RH.swim.step(this, dt, W, wx, wz, il, hopq);
    else {
      // legs push so hard and no harder; shoes grip so much and no more. In the air you keep what you jumped with
      const sp = (W.def.speed || 5.5) * (RH.belief > .5 ? .55 : 1) * (W.def.slow || 1) * (this.atk ? .35 : 1) * (W.waters ? RH.swim.wade(this, W) : 1), now = Math.hypot(this.vx, this.vz), gnd = this.air < .05, free = !(this.hurt > .15) && !(this.atk && this.atk.t < this.atk.m.at + .05), pull = (tx, tz, A) => { const x = tx - this.vx, z = tz - this.vz, l = Math.hypot(x, z), k = l > A * dt ? A * dt / l : 1; this.vx += x * k; this.vz += z * k; };
      if (this.roll && !gnd) this.roll = null;
      if (this.roll) { const r = this.roll; r.t += dt / r.d; if (il > .2) this.face += ang(this.face, Math.atan2(wx, wz)) * Math.min(1, dt * 5); const v = Math.max(r.low ? r.v * (1 - .42 * r.t) : r.v, sp * .8); this.vx = Math.sin(this.face) * v; this.vz = Math.cos(this.face) * v; if (r.t >= 1) { this.roll = null; this.sqv = 2.4; } }
      else if (!gnd) { if (il > .05 && free) { const v = Math.max(sp, now); pull(wx * v, wz * v, this.hopT > 0 ? 7 : 12); } else pull(0, 0, .8); }
      else if (!free) pull(0, 0, this.atk ? 26 : 15 * ice);
      else { const back = wx * this.vx + wz * this.vz < -.3 * now * il, over = now > sp * 1.05 && il > .3 && !back; if ((back || il < .05) && now > 4.6 && !this.skid && ice === 1) { this.skid = .17; if (back) { RH.audio.fx('slack'); G.bits.burst({ x: this.x, y: this.y + .05, z: this.z }, 6, { c: [.4, .4, .42], sp: 1.6, up: 1.2, s: .09, life: .4, vx: this.vx * .4, vz: this.vz * .4 }); } } pull(wx * sp, wz * sp, (over ? 13 : back ? 56 : il > .05 ? 46 : 34) * ice); }
      this.skid = Math.max(0, (this.skid || 0) - dt);
      if (il > .05 && !this.atk && !this.roll && !(this.hurt > .15)) this.face += ang(this.face, Math.atan2(wx, wz)) * Math.min(1, dt * (gnd ? 14 : 7));
      if (hopq) this.hop(W, wx, wz, il); if (this.leap || this.mant) return this.show(dt, W, il);
      this.hopT -= dt; if (this.flip !== undefined) { if (!this.flipT) this.flipT = clamp(this.airtime(W) * .97, .46, .95); this.flip += dt / this.flipT; if (this.flip >= 1) { this.flip = undefined; this.flipT = 0; this.back = 0; } }
      const gv = GR * (W.grav || 1), v0 = this.vy; this.vy = Math.max(-24, v0 - gv * dt); const n = Math.max(1, Math.ceil(Math.hypot(this.vx, this.vz) * dt / .2)); this.hit = false; for (let i = 0; i < n; i++) { this.x += this.vx * dt / n; this.z += this.vz * dt / n; const bx = this.x, bz = this.z; W.push(this, .27); const px = this.x - bx, pz = this.z - bz, pl = Math.hypot(px, pz); if (pl > 1e-4) { const o = (this.vx * px + this.vz * pz) / pl; if (o < 0) { this.vx -= px / pl * o; this.vz -= pz / pl * o; } } }
      // hands find the edge on the way past
      if (this.air > .12 && this.hit && il > .3 && !busy) { const l = W.ledge(this.x, this.y, this.z, wx / il, wz / il, 1.75, .3); if (l) { this.face = Math.atan2(wx, wz); this.up(l); return this.show(dt, W, il); } }
      const g = W.ground(this.x, Math.max(this.y, prev), this.z); this.y += (v0 + this.vy) / 2 * dt; if (this.vy > 0 && this.air > .05) { const c = W.ceil(this.x, prev + 1.45, this.z, .12); if (this.y + 1.8 > c) { this.y = Math.max(prev, c - 1.8); this.vy = Math.min(0, -this.vy * .15); if (v0 > 2) RH.audio.fx('land'); } } if (this.air > 0 && this.vy > 0) this.top = Math.max(this.top ?? this.y, this.y);
      if (this.y <= g + .001) { if (this.air > .12) this.land(-this.vy, (this.top ?? this.y) - g, W); this.y = g; this.vy = 0; this.air = 0; this.top = g; if (g > -50) this.okT = (this.okT || 0) + dt; } else if (this.air < .05 && g > this.y - .5 && this.vy <= 0) { this.y = g; this.vy = 0; this.top = g; } else { this.air += dt; }
      if (this.air === 0 && this.okT > .6 && !W.def.noSafe) { this.okT = 0; W.safe = { x: this.x, y: this.y, z: this.z, face: this.face }; }
      if (W.waters) RH.swim.into(this, W, prev);
      if (this.y < (W.env.kill ?? -30)) { this.place(W.safe); RH.shock = .8; this.addOb(8); RH.audio.fx('grab'); }
    }
    this.show(dt, W, il);
  },
  show(dt, W) {
    const spd = Math.hypot(this.vx, this.vz), run = this.air === 0 && spd > .6 && !this.lad && !this.swim; if (run && !this.atk && (this.stepT = (this.stepT || 0) + spd * dt) > 1.25) { this.stepT = 0; RH.audio.fx('step'); if (W.env.rain && this.y < .3) G.bits.burst({ x: this.x, y: this.y + .05, z: this.z }, 3, { c: [.28, .36, .46], sp: 1.4, up: 1.6, s: .05, life: .3 }); }
    // you lean where you're being pushed, and your knees are springs
    this.sqv += (-230 * this.sq - 23 * this.sqv) * dt; this.sq = clamp(this.sq + this.sqv * dt, 0, .38); if (dt > 0) { const ax = (this.vx - this.pvx) / dt, az = (this.vz - this.pvz) / dt, s = Math.sin(this.face), c = Math.cos(this.face), on = this.air < .05 && !this.lad && !this.mant && !this.swim && !A0(this); this.pvx = this.vx; this.pvz = this.vz; this.lean[0] = damp(this.lean[0], on ? clamp((ax * s + az * c) * .0085, -.3, .24) : 0, 13, dt); this.lean[1] = damp(this.lean[1], on ? clamp(-(ax * c - az * s) * .010, -.3, .3) : 0, 13, dt); }
    const A = this.atk, L = this.leap, R0 = this.roll, k = this.pose || (L ? 'bar' : this.mant ? 'mantle' : this.lad ? 'ladder' : this.swim ? RH.swim.kind(this) : A ? 'atk' : this.hurt > 0 ? 'hurt' : R0 ? 'roll' : this.dv ? 'dive' : this.flip !== undefined ? 'hop' : this.air > .1 ? 'air' : this.skid > 0 && spd > 1.2 ? 'skid' : run ? 'run' : 'idle'), tool = this.fone ? 'phone' : RH.carry ? 'fuse' : W.id === 'home' || this.lad || this.swim || L || RH.S.wep === 'fist' ? null : this.wep;
    RH.hold(this.J, tool); this.J.root.visible = !this.hidden && !this.hideMe && !(this.safeT > 0 && this.hurt < 0 && Math.floor(this.safeT * 16) % 2); this.J.root.position.set(this.x, this.y, this.z); this.J.root.rotation.y = this.face; if (RH.swim) RH.swim.show(this); if (this.drip > 0 && (this.drip -= dt) % .24 < dt) G.bits.burst({ x: this.x, y: this.y + .7, z: this.z }, 1, { c: [.55, .8, 1], sp: .5, up: .2, s: .045, g: 11, life: .4 });
    const sn = Math.sin(this.face), cs = Math.cos(this.face), foot = k === 'idle' && spd < .3 ? [-1, 1].map(q => clamp(W.ground(this.x + cs * q * .1, this.y + .1, this.z - sn * q * .1, .02) - this.y, -.24, .3)) : [0, 0], M0 = this.mant; this.gl = damp(this.gl || 0, foot[0], 16, dt); this.gr = damp(this.gr || 0, foot[1], 16, dt);
    RH.pose(this.J, { k, v: clamp(spd / 5.5), mv: run || A ? [this.vx * cs - this.vz * sn, this.vx * sn + this.vz * cs] : undefined, gl: this.gl, gr: this.gr, hit: A ? A.m.at / A.m.t : undefined, edge: M0 ? [M0.b.y - this.y, Math.hypot(M0.b.x - this.x, M0.b.z - this.z) - .2] : undefined, jy: this.vy, vh: spd, flip: k === 'hop' ? this.flip : undefined, back: this.back, from: R0 ? R0.from : this.back ? this.off : 0, th: L && L.th, w: L && L.w, knees: L && L.knees, sq: this.pose || k === 'hop' || k === 'roll' ? 0 : this.sq, lean: this.pose ? undefined : this.lean, h: this.sitH, look: this.lookA, m: A && A.m, u: A ? A.t / A.m.t : this.mant ? this.mant.t : R0 ? Math.min(1, R0.t) : 0, y: this.y, tool, ph: this.swim ? this.swim.ph : undefined, guard: !RH.busy() && !this.swim && this.calmT < 3.5 && !run && !RH.carry && W.id !== 'home' }, W.t, dt); this.scarf.step(dt, this, W);
  },
  land(v, fell = 0, W) {
    const f = this.flip, sp = Math.hypot(this.vx, this.vz); this.dv = 0; RH.audio.fx('land'); this.sqv = clamp(v * 1.05, 1.5, 12); if (v > 6) { if (v > 9) RH.shake(.12); G.bits.burst({ x: this.x, y: this.y + .1, z: this.z }, v > 9 ? 10 : 6, { c: [.3, .35, .42], sp: 3, up: 1.5, s: .08, life: .4 }); }
    // not all the way round yet, or a long way down and still moving: over the shoulder and up again
    if (W && !this.atk && !(this.hurt > 0) && !this.back && f !== undefined && f < .72) this.roll = { t: 0, from: RH.turned(f) * PI * 2, d: .16 + .42 * (1 - RH.turned(f)), v: Math.max(3, sp * .85) }; else if (W && !this.atk && !(this.hurt > 0) && fell > 2.9 && fell <= 9 && sp > 3.2 && this.wish > .2) { this.roll = { t: 0, from: 0, d: .56, v: Math.max(5, sp * .9) }; RH.audio.fx('hop'); } else if (v > 8) { const q = 1 - clamp((v - 8) * .07, 0, .6); this.vx *= q; this.vz *= q; }
    this.flip = undefined; this.flipT = 0; this.back = 0; if (fell > 9 && !RH.going) { const soft = W && W.soft && W.soft(this); if (soft) return; RH.shake(.8); this.hurt = .5; const d = fell > 24 ? 4 : fell > 15 ? 2 : 1; RH.S.hp = (RH.S.hp ?? HP()) - d; this.calmT = 0; RH.shock = .7; RH.audio.fx('boom'); RH.pow('THUD', this.x, this.y + 1.4, this.z, 1); if (RH.S.hp <= 0) { RH.S.hp = 0; RH.downed({ x: this.x, z: this.z }, { fell }); } }
  }
};
// ---- comic noises
const pows = RH.pows = []; RH.pow = (w, x, y, z, big) => { pows.push({ w, x, y, z, big, t: 0, r: (Math.random() - .5) * .5, c: ['#f2c230', '#f08a5a', '#7fe0d0', '#f5ecd9'][Math.floor(Math.random() * 4)] }); if (pows.length > 8) pows.shift(); };
// finding something to hold
RH.take = (k, quiet) => { const S = RH.S, o = S.weps ||= { fist: 1 }, had = o[k]; o[k] = 1; S.wep = k; RH.audio.fx('take'); if (!quiet) RH.ui.toast(had ? `Another ${WEP[k].n.toLowerCase()}. You can only swing one.` : `${WEP[k].n}. ${WEP[k].d} ${RH.in.touch ? '' : 'Click to swing it.'}`, 3.4); RH.save(); };
RH.swap = () => { const S = RH.S, l = Object.keys(WEP).filter(k => (S.weps ||= { fist: 1 })[k]); if (l.length < 2) return RH.ui.toast('You’ve only got your hands. Keep your eyes open.'); S.wep = l[(l.indexOf(RH.me.wep) + 1) % l.length]; RH.audio.fx('tap'); };
RH.coins = (n) => { const S = RH.S; S.btn = (S.btn || 0) + n; if (n > 0) RH.audio.fx('coin'); };
})();
