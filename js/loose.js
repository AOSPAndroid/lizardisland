// Things nobody's nailed down. Walk into them, boot them, knock them into people.  W.loose(kind, x, y, z)
(() => {
const T = THREE, G = RH.gfx, { clamp } = RH, PI = Math.PI, A = RH.Area.prototype, K = 0x17151c;
// r: how big, m: how hard to shift, b: bounce, f: drag along the floor, s: what it sounds like, roll: turns over as it goes, lay: how it comes to rest
const KIND = {
  ball: { r: .24, m: .5, b: .66, f: .55, s: 'hop', roll: 1, d: 1, mk: (B) => { B.blob(0, 0, 0, .24, .24, .24, 0xe0442e, { e: 1, u: 10, v: 7 }); B.blob(0, 0, 0, .245, .05, .245, 0xf6eeda, { e: 1, u: 10, v: 4 }); } },
  can: { r: .11, m: .3, b: .42, f: 1.5, s: 'knock', roll: 1, d: 0, mk: (B, i) => { B.push(0, 0, 0, 0, 1, 0, PI / 2); B.cyl(0, -.14, 0, .09, .28, [0xd8443a, 0x4a8ac0, 0x5fae6a][i % 3], { n: 9 }); B.cyl(0, .135, 0, .075, .012, 0xc8d0d8, { n: 9 }); B.pop(); } },
  box: { r: .27, m: 1.3, b: .16, f: 5, s: 'knock', d: 1, mk: (B) => { B.box(0, -.25, 0, .54, .5, .54, 0xc09058); B.box(0, .245, 0, .12, .012, .55, 0xe8d8b0); B.box(0, -.02, .272, .2, .14, .006, 0xf6eeda); } },
  cone: { r: .24, m: .7, b: .3, f: 3, s: 'hop', lay: PI / 2.4, d: 1, mk: (B) => { B.box(0, -.24, 0, .46, .05, .46, 0xd8501e); B.cyl(0, -.19, 0, .16, .22, 0xf0602a, { n: 9, taper: .66 }); B.cyl(0, .03, 0, .106, .12, 0xf6eeda, { n: 9, taper: .72 }); B.cyl(0, .15, 0, .076, .14, 0xf0602a, { n: 9, taper: .4 }); } },
  bag: { r: .28, m: 1.5, b: .06, f: 7, s: 'thump', d: 1, mk: (B) => { B.blob(0, -.02, 0, .32, .27, .3, 0x262a36, { e: .8, u: 9, v: 6 }); B.cyl(0, .2, 0, .05, .14, 0x262a36, { n: 6, taper: 1.7 }); } },
  plank: { r: .1, m: .7, b: .24, f: 3.4, s: 'knock', d: 1, mk: (B) => { B.box(0, -.035, 0, .16, .07, 1.05, 0xb88a50, { pat: 'plank' }); } }
};
const geo = {}; let n = 0;
const model = (k) => { const v = k === 'can' ? n % 3 : 0, id = k + v; if (!geo[id]) { const B = new RH.Builder(); KIND[k].mk(B, v); geo[id] = B.one(G.mat); } const m = new T.Mesh(geo[id].geometry, geo[id].material); m.castShadow = m.receiveShadow = true; return m; };
const Q = new T.Quaternion(), X = new T.Vector3(), E = new T.Euler();

A.loose = function (kind, x, y, z, o = {}) {
  const D = KIND[kind] || KIND.box; if (!this.loo) { this.loo = []; this.tick((dt) => step(this, dt)); } n++;
  const b = { kind, D, x, y: y + D.r, z, vx: 0, vy: 0, vz: 0, wx: 0, wz: 0, yaw: o.yaw ?? Math.random() * 6, m: model(KIND[kind] ? kind : 'box'), rest: 0, up: 1, hot: 0, new: 1, ...o }; b.m.rotation.y = b.yaw; b.m.position.set(b.x, b.y, b.z); this.root.add(b.m); this.loo.push(b); if (this.loo.length > 60) { const q = this.loo.shift(); this.root.remove(q.m); } return b;
};
const wake = (b) => { b.rest = 0; }, shove = (b, vx, vy, vz) => { const k = 1 / Math.sqrt(b.D.m); b.vx = vx * k; b.vz = vz * k; b.vy = Math.max(b.vy, vy * k); if (!b.D.roll) { b.wx = (Math.random() - .5) * 9 + b.vz * 1.4; b.wz = (Math.random() - .5) * 9 - b.vx * 1.4; b.up = 0; } wake(b); };
// a swing that catches one sends it where you're facing
A.knock = function (me, m) {
  if (!this.loo) return; const s = Math.sin(me.face), c = Math.cos(me.face); for (const b of this.loo) { const dx = b.x - me.x, dz = b.z - me.z, d = Math.hypot(dx, dz); if (d > m.r + b.D.r || Math.abs(b.y - me.y - .5) > 1.5 || (d > .4 && dx * s + dz * c < d * .3)) continue; const v = m.k === 'kick' ? 12 : 5 + (m.kb || 2) * .75; shove(b, s * v, m.up ? 5.5 : m.k === 'kick' ? 4 : 2.8, c * v); b.hot = 1.4; b.by = null; RH.audio.fx(b.D.s); if (m.big) RH.shake(.1); }
};
const step = (W, dt) => {
  const e = RH.me; dt = Math.min(dt, .05);
  for (const b of W.loo) {
    const D = b.D, dx = b.x - e.x, dz = b.z - e.z, d = Math.hypot(dx, dz); b.m.visible = d < 42; if (d > 60) continue;
    // your feet
    if (!e.swim && d < .3 + D.r && b.y - D.r < e.y + .6 && b.y + D.r > e.y - .1 && e.air < .2) { const sp = Math.hypot(e.vx, e.vz), l = d || 1, nx = d > .02 ? dx / l : Math.sin(e.face), nz = d > .02 ? dz / l : Math.cos(e.face), into = e.vx * nx + e.vz * nz; if (into > .4) { const v = into * (D.roll ? 1.45 : 1.05); if (Math.hypot(b.vx, b.vz) < v) { shove(b, nx * v, sp > 4 ? (D.roll ? 1.9 : 1.2) : 0, nz * v); if (sp > 3 && !(b.snd > 0)) { b.snd = .3; RH.audio.fx(D.s); } } } b.x += nx * (.3 + D.r - d) * .6; b.z += nz * (.3 + D.r - d) * .6; wake(b); }
    b.snd = (b.snd || 0) - dt; b.hot -= dt; if (b.rest > .4) continue;
    // out in the air
    const px = b.x, pz = b.z, top = b.y - D.r; b.vy -= 19 * (W.grav || 1) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const p = { x: b.x, y: b.y - D.r, z: b.z, hit: false }; W.push(p, D.r, D.r * 2, .06);
    if (p.hit) { const ax = p.x - b.x, az = p.z - b.z, l = Math.hypot(ax, az); if (l > 1e-4) { const nx = ax / l, nz = az / l, i = b.vx * nx + b.vz * nz; if (i < 0) { b.vx -= nx * i * (1 + D.b); b.vz -= nz * i * (1 + D.b); if (i < -2.5 && !(b.snd > 0)) { b.snd = .12; RH.audio.fx(D.s); } } } b.x = p.x; b.z = p.z; }
    const w = W.wet && W.waters ? W.wet(b.x, b.z) : null, g = W.ground(b.x, top + .1, b.z, .05, .2); let on = false;
    if (w !== null && w > g && b.y < w) { if (b.vy < -2 && RH.splash) RH.splash(b.x, w, b.z, .3); b.vy += (w + .04 - b.y) * 60 * dt; b.vy *= Math.exp(-5 * dt); const q = Math.exp(-1.6 * dt); b.vx *= q; b.vz *= q; b.wx *= q; b.wz *= q; }
    else if (b.y - D.r <= g) { const v = b.vy; b.y = g + D.r; if (v < -1.4) { b.vy = -v * D.b; if (v < -2.4 && !(b.snd > 0)) { b.snd = .1; if (!b.new) RH.audio.fx(D.s); } b.wx *= .6; b.wz *= .6; } else b.vy = 0; b.new = 0; on = true; const q = Math.exp(-D.f * dt); b.vx *= q; b.vz *= q; if (D.f > 1) { const h = Math.hypot(b.vx, b.vz), s = Math.max(0, h - D.f * .5 * dt) / (h || 1); b.vx *= s; b.vz *= s; } }
    if (b.y < -40) { b.m.visible = false; b.rest = 9; continue; }
    const sp = Math.hypot(b.vx, b.vz);
    // somebody in the way
    if (b.hot > 0 && sp > 5) for (const f of W.foes) { if (f.state === 'down' || f.dead || f.custom || Math.hypot(f.x - b.x, f.z - b.z) > .5 + D.r || b.y < f.y - .1 || b.y > f.y + 2) continue; f.struck({ k: 'body', d: D.d, kb: sp * .4 * Math.sqrt(D.m), stun: .5 }, null, { x: b.x - b.vx, z: b.z - b.vz }); RH.pow(D.d ? 'BONK' : 'TINK', f.x, f.y + 1.9, f.z, 0); RH.audio.fx('punch'); b.vx *= -.35; b.vz *= -.35; b.vy = 2.5; b.hot = 0; break; }
    // turning over
    if (D.roll) { X.set(b.z - pz, 0, -(b.x - px)); const l = X.length(); if (l > 1e-5) { X.divideScalar(l); Q.setFromAxisAngle(X, l / D.r); b.m.quaternion.premultiply(Q); } if (b.kind === 'can' && on && sp < 2) { E.setFromQuaternion(b.m.quaternion, 'YXZ'); E.z *= Math.exp(-6 * dt); b.m.quaternion.setFromEuler(E); } }
    else { if (on && Math.abs(b.vy) < .5) { const q = Math.exp(-9 * dt); b.wx *= q; b.wz *= q; E.setFromQuaternion(b.m.quaternion, 'YXZ'); const lay = D.lay && !b.up ? D.lay : 0, near = lay ? lay : Math.round(E.x / (PI / 2)) * PI / 2, nz = lay ? 0 : Math.round(E.z / (PI / 2)) * PI / 2, k = 1 - Math.exp(-11 * dt); if (b.kind === 'bag' || b.kind === 'plank') { E.x -= E.x * k; E.z -= E.z * k; } else { E.x += (near - E.x) * k; E.z += (nz - E.z) * k; } b.m.quaternion.setFromEuler(E); }
      else { const l = Math.hypot(b.wx, b.wz); if (l > .01) { X.set(b.wx / l, 0, b.wz / l); Q.setFromAxisAngle(X, l * dt); b.m.quaternion.premultiply(Q); } } }
    b.m.position.set(b.x, b.y, b.z); if (on && sp < .06 && Math.abs(b.vy) < .2) b.rest += dt; else b.rest = 0;
  }
};
RH.LOOSE = KIND;

// ---- New Avalon's own rubbish
(RH.CITY.D).push(function litter(C) {
  const { W } = C, L = [['ball', -52, -6], ['ball', -68, 4], ['can', -21, 41], ['can', -14, 47.4], ['can', 24, 40], ['box', -30, 41.6], ['box', -30.7, 42.4], ['bag', -37, 48.6], ['bag', 12, 41], ['cone', 3, 46.4], ['cone', 5.4, 44.2], ['cone', 1.2, 43.2], ['cone', 56, 20], ['cone', 57.4, 21], ['can', 60, -8], ['box', 108, 36], ['box', 109, 37], ['can', 112, 20], ['bag', 106, -22], ['ball', 110, 52], ['can', -80, 44], ['box', -88, 40]];
let put = 0; W.tick(() => { if (put) return; put = 1; for (const [k, x, z] of L) { const p = { x, y: C.fl(x, z), z }; W.push(p, .3, .6); W.loose(k, p.x, C.fl(p.x, p.z), p.z); } });
});
})();
