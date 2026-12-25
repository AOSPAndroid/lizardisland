// The glasses. They don't do anything. They stop them seeing where you're looking.
// LOOK's still you. This is only what your hands are doing about it, and what's in the way of your eyes while you do.
// f is how far on they are, 0 in your coat to 1 on your nose, and everything's drawn from that. Let go half way and it goes back from half way.
// RH.specs: { on, wear(J, 1|0) the same pair on somebody else, model(B) one to leave on a table, knock(k), drop() }
(() => {
const T = THREE, G = RH.gfx, { clamp, lerp, damp, rnd, el } = RH, PI = Math.PI, V3 = T.Vector3, Q4 = T.Quaternion, E = (x, y, z) => new T.Euler(x, y, z), sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, hyp = Math.hypot, S = () => RH.S, me = RH.me, I = RH.in;
const K = 0x17151c, DK = 0x0a0b12, RIM = 0x2a2026, ST = 0xb8c0c8, PALE = 0x7f9cb4;

let seed = 207; const dice = () => (seed = seed * 16807 % 2147483647) / 2147483647; // their own, so a fight's the same with them on

// ---- what they look like. h is how tall the head is. The front's at nought, and they point the way you do
const LENS = [[-.155, .085], [-.09, .108], [.02, .112], [.11, .108], [.168, .10], [.176, .055], [.158, -.02], [.125, -.085], [.06, -.118], [-.03, -.112], [-.10, -.075], [-.142, -.005]];
const wrap = (x) => -.55 * x * x, plate = (B, l, cx, sd, h, z, c, g = 1) => { const P = l.map(([x, y]) => { const X = (cx + x * g) * sd; return [X * h, y * g * h, (z + wrap(X)) * h]; }), O = [cx * sd * h, 0, (z + wrap(cx)) * h]; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; sd > 0 ? B.quad(O, b, a, a, c) : B.quad(O, a, b, b, c); } return P; };
const front = (B, h) => {
  for (const s of [-1, 1]) {
    // the rim: a front, an outside, an inside and a back
    const at = (g, z) => LENS.map(([x, y]) => { const X = (.205 + x * g) * s; return [X * h, (y * g + (y > .05 ? .012 : 0)) * h, (z + wrap(X)) * h]; }), a = at(1.17, .022), b = at(.93, .022), c = at(1.17, -.02), n = LENS.length;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, q = (p, o, r, t, col) => s > 0 ? B.quad(p, t, r, o, col) : B.quad(p, o, r, t, col); q(a[i], a[j], b[j], b[i], RIM); q(c[i], c[j], a[j], a[i], K); q(b[i], b[j], c[j], c[i], K); }
    plate(B, LENS, .205, s, h, .010, DK, .98); plate(B, LENS.map(([x, y]) => [-x, y]), -.205, s, h, -.012, DK, .98);
    // a streetlight, wherever you happen to be stood
    const hl = (x0, y0, x1, y1, w, c2) => { const p = (x, y) => [x * h, y * h, (.0165 + wrap(x)) * h], u = [p(x0, y0), p(x0 + w, y0), p(x1 + w, y1), p(x1, y1)]; B.quad(...u, c2); }; hl(s * .205 - .10, -.02, s * .205 - .045, .085, .035, PALE); hl(s * .205 - .045, -.02, s * .205 + .005, .085, .012, PALE);
    B.box(s * .345 * h, .055 * h, (.024 + wrap(.345)) * h, h * .022, h * .03, h * .008, ST);
  }
  B.rod([-.05 * h, .045 * h, .008 * h], [.05 * h, .045 * h, .008 * h], .021 * h, RIM, { n: 6 });
  // it's been like that since you've had them
  const z = (x) => (.0195 + wrap(x)) * h, L = (p, w = .0065) => { for (let i = 0; i < p.length - 1; i++) { const [x0, y0] = p[i], [x1, y1] = p[i + 1], l = hyp(x1 - x0, y1 - y0), nx = -(y1 - y0) / l * w / 2, ny = (x1 - x0) / l * w / 2; B.quad([(x0 - nx) * h, (y0 - ny) * h, z(x0)], [(x1 - nx) * h, (y1 - ny) * h, z(x1)], [(x1 + nx) * h, (y1 + ny) * h, z(x1)], [(x0 + nx) * h, (y0 + ny) * h, z(x0)], 0xdfe8ee); } };
  L([[.355, .035], [.30, .012], [.262, .028], [.215, -.012], [.172, -.022]]); L([[.30, .012], [.275, -.04], [.285, -.085]]); L([[.262, .028], [.235, .075]], .005); L([[.215, -.012], [.20, -.055]], .004);
};
const temple = (B, h, s) => { B.box(0, -.018 * h, -.235 * h, .03 * h, .042 * h, .46 * h, K); B.push(0, -.012 * h, -.455 * h, 0, 1, -.62); B.box(0, -.02 * h, -.05 * h, .028 * h, .036 * h, .13 * h, K); B.pop(); void s; };
const EY = .485, EZ = .492, HX = .385, geo = {}, part = (k, fn) => { if (!geo[k]) { const B = new RH.Builder(); B.flat = 1; B.shut = 1; fn(B); geo[k] = B.one(G.matFlat); } const m = new T.Mesh(geo[k].geometry, geo[k].material); m.castShadow = false; m.receiveShadow = false; return m; };
const whole = (B, h) => { front(B, h); for (const s of [-1, 1]) { B.push(s * HX * h, .05 * h, -.075 * h); temple(B, h, s); B.pop(); } };
const wear = (J, on = 1) => { if (!J || !J.head) return; if (!on) { if (J.specs) J.specs.visible = false; return; } if (!J.specs) { const h = J.d.headS, m = J.specs = part('all' + h.toFixed(3), B => whole(B, h)); m.position.set(0, EY * h, EZ * h); m.userData.you = 1; J.head.add(m); } J.specs.visible = true; };

// ---- yours
let f = 0, w = 0, nod = 0, want = 0, rig = null, held = 0, heldT = 0, cam = null, bend = 0, bv = 0, askew = 0, uses = 0, gone = 0;
const mine = () => { const J = me.J, h = J.d.headS; if (rig && rig.J === J) return rig; if (rig) rig.g.removeFromParent(); const g = new T.Group(), a = part('f' + h, B => front(B, h)), l = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * HX * h, .05 * h, -.075 * h); p.add(part('t' + h, B => temple(B, h, s))); return p; }), all = part('all' + h.toFixed(3), B => whole(B, h)); g.add(a, ...l, all); g.matrixAutoUpdate = false; g.userData.you = 1; J.head.add(g); return rig = { J, g, a, l, all, h }; };

// two bones and a hinge, the same as everybody's
const a1 = new V3(), a2 = new V3(), a3 = new V3(), n1 = new V3(), n2 = new V3(), v1 = new V3(), v2 = new V3(), v3 = new V3(), v4 = new V3(), m4 = new T.Matrix4(), m5 = new T.Matrix4(), q1 = new Q4(), q2 = new Q4(), q3 = new Q4(), qa = new Q4(), qb = new Q4(), ONE = new V3(1, 1, 1), BIG = new V3(1.17, 1.12, 1.17), DOWN = new V3(0, -1, 0);
const reach = (out, l, t, p) => { const len = t.length() || 1e-4, D = clamp(len, l * .32, l * 1.99), e = Math.acos(clamp(D * D / (2 * l * l) - 1, -1, 1)), n = a1.copy(t).divideScalar(len), k = a2.copy(p).addScaledVector(n, -p.dot(n)); if (k.lengthSq() < 1e-6) k.set(0, 0, -1); k.normalize(); const x = a3.crossVectors(n, k), c = Math.cos(e / 2), z = Math.sin(e / 2); m4.set(x.x, -n.x * c - k.x * z, n.x * z - k.x * c, 0, x.y, -n.y * c - k.y * z, n.y * z - k.y * c, 0, x.z, -n.z * c - k.z * z, n.z * z - k.z * c, 0, 0, 0, 0, 1); out.setFromRotationMatrix(m4); return -e; };
// inside the coat, held out in front of you, and on
const IN = new V3(.07, .05, .13), OUT = new V3(-.015, .17, .335), Q0 = new Q4().setFromEuler(E(1.15, .5, .7)), Q1 = new Q4().setFromEuler(E(-.06, .16, -.10));
const mask = (J) => !!(J.d.look && J.d.look.hat === 'hornmask' && !J.nohat);
const BON = ['neck', 'head', 'cL', 'aL', 'fL', 'hL'], keep = BON.map(() => new Q4()); let laid = 0, own = 1;
const busyArm = () => !!(me.atk || me.leap || me.lad || me.mant || me.roll || me.flip !== undefined || me.cover > 0 || me.dv || me.pose === 'down');
const lay = () => {
  laid = 0; const J = me.J; if (!J || !J.root || !J.rib) return; if (f <= 0 && w < .01) { if (rig) rig.g.visible = false; return; } if (!J.root.visible || me.swim && me.under) { if (rig) rig.g.visible = false; return; }
  const r = mine(), h = r.h, up = sm(.30, .72, f), show = f > .10 && (w > (me.swim ? .96 : .8) || f > .74); BON.forEach((n, i) => keep[i].copy(J[n].quaternion)); laid = J; const mk = mask(J), dr = RH.chem && RH.chem.level ? clamp(RH.chem.level() || 0) : 0; if (J.xS) { own = J.xS.scale.x; if (f > .72 && r.g) J.xS.scale.setScalar(1e-4); } // your own pair makes room
  // your chin comes down to meet them
  const dip = nod; J.neck.quaternion.multiply(q1.setFromEuler(E(dip * .5, 0, 0))); J.head.quaternion.multiply(q1.setFromEuler(E(dip * .7, -dip * .3, dip * .12))); J.root.updateMatrixWorld(true);
  J.rib.matrixWorld.decompose(v1, q2, v2); J.head.matrixWorld.decompose(v3, q3, v2);
  const a = sm(0, .32, f), p = v4.copy(IN).lerp(OUT, a).applyQuaternion(q2).add(v1), at = a1.set(0, (mk ? .54 : EY) * h, (mk ? .625 : EZ) * h + .20 * (1 - sm(.62, 1, f)) - .012 * Math.sin(PI * sm(.86, 1, f))).applyQuaternion(q3).add(v3); at.y -= .05 * (1 - sm(.55, .95, f)); p.lerp(at, up); if (me.swim) p.y = Math.max(p.y, me.swim.w + .13);
  if (dr > .02) q3.multiply(q1.setFromEuler(E(0, 0, .17 * dr))); qa.copy(Q0).slerp(Q1, a).premultiply(q2).slerp(q3, sm(.34, .86, f)); m5.compose(p, qa, mk ? BIG : ONE); r.g.matrix.copy(J.head.matrixWorld).invert().multiply(m5); r.g.matrixWorldNeedsUpdate = true; r.g.visible = show; const op = sm(.10, .40, f), on = f > .62; r.all.visible = on; r.a.visible = !on; r.l.forEach((q, i) => { q.visible = !on; q.rotation.y = (i ? -1 : 1) * -PI / 2 * (1 - op) * .98; });
  if (w > .01) { // finger and thumb, at the hinge
    J.hL.getWorldPosition(v2); const nat = n1.copy(v2), grip = a3.set(-HX * h - .012, .045 * h, -.06 * h).applyQuaternion(qa).add(p), g0 = v2.copy(grip); a2.set(-.045, -.082, -.004 - .02 * up).applyQuaternion(q2); v3.copy(grip).add(a2); v3.lerpVectors(nat, v3, w).add(n2.set(-.02, 0, .10 * Math.sin(PI * w)).applyQuaternion(q2));
    J.cL.getWorldQuaternion(q1); J.aL.getWorldPosition(v1); q3.copy(q1).invert(); v1.subVectors(v3, v1).applyQuaternion(q3); v3.set(-1, -.62, .12).applyQuaternion(q2).applyQuaternion(q3); const b = reach(qb, J.d.arm, v1, v3); const wq = sm(0, .7, w); J.aL.quaternion.slerp(qb, wq); J.fL.quaternion.slerp(qb.setFromEuler(E(b, 0, 0)), wq); J.aL.updateMatrixWorld(true);
    J.hL.getWorldPosition(v1); J.fL.getWorldQuaternion(q1); v1.subVectors(g0, v1).normalize().applyQuaternion(q1.invert()); if (v1.y > -.15) { v1.y = -.15; v1.normalize(); } J.hL.quaternion.slerp(qb.setFromUnitVectors(DOWN, v1), w);
  }
};
const lift = () => { if (!laid) return; const J = laid; BON.forEach((n, i) => J[n].quaternion.copy(keep[i])); if (J.xS) J.xS.scale.setScalar(own); laid = 0; };
{ const draw = G.draw; G.draw = function (...a) { try { lay(); } catch (e) { if (!gone) { gone = 1; console.warn('specs', e); } } try { return draw.apply(this, a); } finally { lift(); } }; }

// you.js keeps the name of what you're doing where motion.js keeps a number, and with a bat in your hands that's the end of your left arm. So it's a number again before anybody adds it up
{ const p0 = RH.pose, BO = ['cL', 'cR', 'aL', 'fL', 'hL', 'aR', 'fR', 'hR', 'grip']; RH.pose = function (J, ...a) { if (typeof J.st === 'string') J.st = 0; if (J.ofs !== J.ofs) J.ofs = undefined; if (J === me.J) for (const n of BO) { const q = J[n] && J[n].quaternion; if (q && !isFinite(q.x + q.y + q.z + q.w)) q.identity(); } return p0.call(this, J, ...a); }; }

// ---- the inside of them, over the picture. It's painted once and after that it only moves
const D = { key: '' }; const need = () => S().opt.specs !== false;
const dom = () => { if (D.e) return D; const e = D.e = el('div'); e.id = 'specs'; e.setAttribute('aria-hidden', 'true'); e.style.cssText = 'position:fixed;inset:0;overflow:hidden;pointer-events:none;visibility:hidden'; const c = D.c = el('canvas'), r = D.r = el('canvas'), q = D.q = el('canvas'), p = D.p = el('div'), b = D.b = el('div'); for (const n of [c, r, q]) n.style.position = 'absolute'; p.style.cssText = 'position:absolute;inset:0;will-change:transform;transform-origin:50% 0'; b.style.cssText = 'position:absolute;inset:0;background:#07080c;opacity:0'; r.style.opacity = 0; p.append(r, q, c); e.append(p, b); const m = document.querySelector('#marks'); m ? m.before(e) : document.body.append(e); return D; };
const TOP = .16, BOT = .36, SIDE = .08;
const line = (x, W, H, o, k) => { // the edge of the lens. o: how much bigger, k: how far down the bottom is
  const m = Math.min(W, H), c = W / 2, t = m * .056 - o, dip = m * .05, R = m * .34, L = W * .016 - o, half = (s) => (a) => c + s * a, y = (v) => v; void y; const P = [], add = (s, l) => P.push([s, l]);
  const a0 = c - L, q = (s) => half(s), up = t * .72 + (o ? 0 : 0), bot = H * k + o;
  void add; void q; x.moveTo(c, t + dip); const go = (s, rev) => { const X = (a) => c + s * a, l = [[[W * .035, t + dip], [W * .055, t + dip * .15], [W * .115, t]], [[W * .2, t - 1], [a0 - R * 1.4, up], [a0 - R, up]], [[a0 - R * .30, up], [a0, up + R * .30], [a0, up + R]], [[a0, H * .58], [a0 - W * .012, bot - m * .34], [a0 - W * .045, bot - m * .20]], [[a0 - W * .085, bot - m * .05], [a0 * .72, bot], [a0 * .55, bot]], [[a0 * .34, bot], [a0 * .15, bot - m * .06], [a0 * .09, bot - m * .16]], [[a0 * .06, bot - m * .215], [a0 * .02, bot - m * .225], [0, bot - m * .225]]]; if (!rev) { for (const [p, r, e] of l) x.bezierCurveTo(X(p[0]), p[1], X(r[0]), r[1], X(e[0]), e[1]); return; } let st = [[0, t + dip], ...l.map(b => b[2])]; for (let i = l.length - 1; i >= 0; i--) { const [p, r] = l[i], e = st[i]; x.bezierCurveTo(X(r[0]), r[1], X(p[0]), p[1], X(e[0]), e[1]); } };
  go(1); go(-1, 1); x.closePath();
};
const crack = (x, W, H, n) => {
  const m = Math.min(W * .62, H), sd = (S().salt || 7) % 97, x0 = W * .030, y0 = H * .43, L = []; let k = 0; const R = () => rnd(sd + ++k * 1.37);
  const run = (px, py, a, len, d) => { const l = [[px, py]]; let s = 0; while (s < len) { const q = m * (.018 + .035 * R()); a += (R() - .5) * .42; px += Math.cos(a) * q; py += Math.sin(a) * q; s += q; l.push([px, py]); if (d < 2 && R() < .13) run(px, py, a + (R() < .5 ? -1 : 1) * (.5 + .5 * R()), len * .34 * (1 - s / len) + m * .02, d + 1); } L.push([l, d]); };
  const A = [.30, -.52, 1.02, -1.15, .66, -.12, 1.4, -.84, .12, .48]; for (let i = 0; i < n; i++) run(x0, y0, A[i] + (R() - .5) * .1, m * [.42, .25, .17, .13, .24, .28, .2, .3, .5, .4][i], i ? 1 : 0);
  x.lineJoin = 'round'; x.lineCap = 'round'; const u = Math.min(W, H) / 390, pass = (dx, dy, c, lw) => { x.strokeStyle = c; for (const [l, d] of L) { x.lineWidth = lw * u * (d ? d > 1 ? .5 : .72 : 1); x.beginPath(); l.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a + dx * u, b + dy * u)); x.stroke(); } };
  // the bits between have slipped a little, so they catch the light differently
  for (let i = 0; i < L.length - 1; i += 2) { const a = L[i][0], b = L[i + 1][0]; if (a.length < 3 || b.length < 3) continue; x.fillStyle = i % 4 ? 'rgba(255,255,255,.07)' : 'rgba(10,16,20,.13)'; x.beginPath(); x.moveTo(a[0][0], a[0][1]); x.lineTo(a[2][0], a[2][1]); x.lineTo(b[2][0], b[2][1]); x.fill(); }
  pass(1.1, 1.3, 'rgba(8,10,14,.45)', 1.9); pass(0, 0, 'rgba(12,14,20,.7)', 1.2); pass(-.5, -.6, 'rgba(240,250,255,.72)', .7);
  const g = x.createRadialGradient(x0, y0, 0, x0, y0, 11 * u); g.addColorStop(0, 'rgba(245,250,255,.75)'); g.addColorStop(.3, 'rgba(230,240,250,.32)'); g.addColorStop(1, 'rgba(230,240,250,0)'); x.fillStyle = g; x.beginPath(); x.arc(x0, y0, 11 * u, 0, 7); x.fill();
};
const paint = () => {
  const W = innerWidth, H = innerHeight, tr = Math.min(7, RH.truths ? RH.truths() : 0), key = W + 'x' + H + '|' + tr; if (D.key === key) return; dom(); D.key = key; const s = Math.min(1.6, devicePixelRatio || 1), c = D.c, cw = W * (1 + SIDE * 2), ch = H * (1 + TOP + BOT), m = Math.min(W, H), u = m / 390;
  c.width = Math.round(cw * s); c.height = Math.round(ch * s); Object.assign(c.style, { width: cw + 'px', height: ch + 'px', left: -W * SIDE + 'px', top: -H * TOP + 'px' }); const x = c.getContext('2d'); x.scale(s, s); x.translate(W * SIDE, H * TOP); const k = 1.10, th = m * .085;
  const lens = () => { x.beginPath(); line(x, W, H, 0, k); };
  // the glass: darker at the top, thumbed at the bottom, and there's a window in it that isn't in the room
  x.save(); lens(); x.clip(); let g = x.createLinearGradient(0, 0, 0, H * 1.1); g.addColorStop(0, 'rgba(9,13,15,.52)'); g.addColorStop(.30, 'rgba(12,18,18,.20)'); g.addColorStop(.65, 'rgba(14,20,18,.10)'); g.addColorStop(1, 'rgba(12,16,18,.24)'); x.fillStyle = g; x.fillRect(-W, -H, W * 3, H * 3);
  x.fillStyle = 'rgba(255,255,255,.035)'; for (const [a, b] of [[.60, .10], [.72, .035]]) { x.beginPath(); x.moveTo(W * a, -20); x.lineTo(W * (a + b), -20); x.lineTo(W * (a + b) - H * .62, H * 1.2); x.lineTo(W * a - H * .62, H * 1.2); x.fill(); }
  x.strokeStyle = 'rgba(255,255,255,.045)'; x.lineWidth = 1.1 * u; for (let i = 0; i < 8; i++) { x.beginPath(); x.ellipse(W * .80, H * .87, (6 + i * 4.2) * u, (9 + i * 5.4) * u, .5, .4 + i * .1, 5.6 - i * .16); x.stroke(); }
  for (let i = 0; i < 9; i++) { x.beginPath(); line(x, W, H, 0, k); x.strokeStyle = 'rgba(8,9,13,.085)'; x.lineWidth = (6 + i * i * 1.5) * u; x.stroke(); }
  crack(x, W, H, 3 + tr); x.restore();
  // the frame. Too near your eye to be sharp
  x.beginPath(); x.moveTo(-W, -H); x.lineTo(W * 2, -H); x.lineTo(W * 2, H * k - th * 1.5); x.bezierCurveTo(W * 1.02, H * k - th * 1.5, W * .98, H * k + th, W * .76, H * k + th); x.bezierCurveTo(W * .60, H * k + th, W * .60, H * k - m * .10, W * .5, H * k - m * .10); x.bezierCurveTo(W * .40, H * k - m * .10, W * .40, H * k + th, W * .24, H * k + th); x.bezierCurveTo(W * .02, H * k + th, -W * .02, H * k - th * 1.5, -W, H * k - th * 1.5); x.closePath(); line(x, W, H, 0, k); g = x.createLinearGradient(0, 0, 0, H * 1.1); g.addColorStop(0, '#15131a'); g.addColorStop(.2, '#1a171d'); g.addColorStop(1, '#0e0d12'); x.fillStyle = g; x.fill('evenodd');
  x.save(); x.beginPath(); x.rect(-W, -H, W * 3, H * 3); line(x, W, H, 0, k); x.clip('evenodd'); const edge = (o, lw, stops) => { const q = x.createLinearGradient(0, 0, W, H * .8); stops.forEach(([a, b]) => q.addColorStop(a, b)); x.strokeStyle = q; x.lineWidth = lw * u; x.beginPath(); line(x, W, H, o * u, k); x.stroke(); };
  edge(5.5, 6, [[0, 'rgba(150,176,214,.20)'], [.3, 'rgba(120,140,170,.09)'], [.55, 'rgba(120,120,130,.05)'], [.85, 'rgba(236,176,110,.15)'], [1, 'rgba(236,176,110,.06)']]); edge(5, 2.2, [[0, 'rgba(178,204,240,.42)'], [.25, 'rgba(150,170,200,.14)'], [.6, 'rgba(120,120,130,.05)'], [.8, 'rgba(255,200,130,.30)'], [1, 'rgba(255,190,120,.10)']]); x.restore();
  for (let i = 0; i < 6; i++) { x.strokeStyle = 'rgba(13,12,17,.16)'; x.lineWidth = (1.5 + i * 1.9) * u; x.beginPath(); line(x, W, H, 0, k); x.stroke(); }
  // what it says on the inside of every pair you've ever tried on. The last bit's not a size
  x.save(); x.translate(W * .655, m * .030); x.rotate(-.004); x.font = `${(8.6 * u).toFixed(1)}px Note, sans-serif`; x.textBaseline = 'middle'; x.fillStyle = 'rgba(214,190,140,.50)'; x.fillText('52', 0, 0); x.strokeStyle = 'rgba(214,190,140,.45)'; x.lineWidth = .8 * u; x.strokeRect(12.5 * u, -3.4 * u, 5.6 * u, 5.6 * u); x.fillText('18   207', 21 * u, 0); x.restore();
};
RH.specs = { get on() { return f; }, wear, model: (B, h = .34) => whole(B, h), first: () => { S().f.specs1 = 0; }, someone: () => { ghost.next = 0; }, row: () => { ghost.next = 0; ghost.row = 1; }, knock(k = 1) { bv += 26 * k; askew = .02 * k; }, get frame() { return need(); }, paint };

// rain on them, or whatever you've just climbed out of. A dozen drops, and they're in no hurry
const drops = []; let dropT = 0, wetT = 0, wetK = 0;
const rain = (dt, W) => {
  if (me.swim) wetT = 9; else if (wetT > 0) wetT -= dt; const out = W.env && W.env.rain && !W.def.inside && !(W.lowT > 0), k = Math.max(out && RH.raining ? RH.raining() : 0, me.under ? 0 : clamp(wetT / 4)); wetK = damp(wetK, k, k > wetK ? 1.1 : .5, dt); D.r.style.opacity = wetK < .02 ? 0 : clamp(wetK * 1.2).toFixed(2); if (wetK < .02) return; if ((dropT += dt) < .09) return; const st = Math.min(dropT, .2); dropT = 0;
  const w = innerWidth, h = innerHeight, c = D.r, u = Math.min(w, h) / 390, n = Math.round(4 + 11 * wetK); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; c.style.left = c.style.top = 0; drops.length = 0; } while (drops.length < n) drops.push({ x: (.06 + .88 * dice()) * w, y: (.10 + .72 * dice()) * h, r: (3.2 + 5.5 * dice() ** 2) * u, v: 0, t: 1 + dice() * 7, a: 0 });
  const x = c.getContext('2d'); x.clearRect(0, 0, w, h); for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.t -= st; d.a = Math.min(1, d.a + st * 5); if (d.t < 0) { d.v = Math.min(150 * u, d.v + (60 + 160 * dice()) * u * st); d.y += d.v * st; d.x += Math.sin(d.y * .07) * 1.2 * u; d.r *= 1 - .14 * st; if (dice() < .10) { d.v *= .2; d.t = .3 * dice(); } } if (d.y > h * 1.05 || i >= n && dice() < .2) { drops.splice(i, 1); continue; }
    const R = d.r, l = 1 + Math.min(1.3, d.v / (70 * u)); x.globalAlpha = d.a; if (d.v > 9) { x.fillStyle = 'rgba(190,215,225,.10)'; x.fillRect(d.x - R * .35, d.y - R * (4 + d.v * .16 / u), R * .7, R * (4 + d.v * .16 / u)); } x.fillStyle = 'rgba(5,9,12,.55)'; x.beginPath(); x.ellipse(d.x, d.y, R, R * l, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(150,190,196,.22)'; x.beginPath(); x.ellipse(d.x, d.y + R * .22, R * .78, R * l * .72, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(222,240,246,.75)'; x.lineWidth = R * .22; x.beginPath(); x.ellipse(d.x, d.y, R * .74, R * l * .74, 0, .5, 2.6); x.stroke(); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(d.x - R * .32, d.y - R * l * .4, R * .2, 0, 7); x.fill(); }
};
// now and then there's something in the glass that isn't in front of you
const PAIRS = [201, 202, 203, 204, 205, 206], row = () => PAIRS.reduce((n, i) => n + (S().f['sp' + i] ? 1 : 0), 0);
const ghost = { a: 0, on: 0, next: 5, n: 0 };
const who = () => {
  const c = D.q, h = innerHeight, u = Math.min(innerWidth, h) / 390, f = S().f, kind = row() && (ghost.row || ghost.n % 3 === 1) ? 'row' : f.awake && ghost.n % 2 ? 'bed' : RH.robots && (f.update || f.takeover) && ghost.n % 4 === 2 ? 'blue' : 'man', WD = kind === 'row' ? 372 : 210, w = Math.round(WD * u), H = Math.round(330 * u); c.width = w; c.height = H; c.style.left = clamp(innerWidth * .60 - w / 2, 8, Math.max(8, innerWidth - w - 8)) + 'px'; c.style.top = h * 1.04 - H + 'px'; const x = c.getContext('2d'); x.scale(u, u); ghost.k = kind; ghost.row = 0; const body = '#a9c4c6', dk = '#1b2a2c', fill = (k, fn) => { x.fillStyle = k; x.beginPath(); fn(); x.fill(); };
  if (kind === 'row') { // the ones before you, as many as you've found. They've all got the same pair
    const n = row(); for (let i = n - 1; i >= 0; i--) { const a = WD / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 54 + (n % 2 ? 0 : 27), y = 96 + (i % 3) * 13 + Math.floor(i / 3) * 6, t = [2, -3, 1, 3, -2, 0][i] * .03; x.save(); x.translate(a, y); fill(i % 2 ? '#8fb0b4' : body, () => { x.moveTo(-34, 250); x.quadraticCurveTo(-42, 74, -22, 58); x.quadraticCurveTo(0, 46, 22, 58); x.quadraticCurveTo(42, 74, 34, 250); }); x.rotate(t); fill('#d8e4e0', () => x.ellipse(0, 22, 19, 25, 0, 0, 7)); fill('#6f8c90', () => { x.ellipse(0, 6, 20, 13, 0, PI, 0); x.quadraticCurveTo(14, 4, 0, 5); x.quadraticCurveTo(-14, 4, -20, 6); }); fill('#0b1214', () => { x.roundRect(-18, 13, 16, 11, 4); x.roundRect(2, 13, 16, 11, 4); x.rect(-3, 15, 6, 3); }); x.strokeStyle = '#f2ffff'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(5, 22); x.lineTo(9, 15); x.moveTo(-15, 22); x.lineTo(-11, 15); x.stroke(); x.strokeStyle = '#5c7478'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(-6, 36); x.lineTo(6, 36); x.stroke(); x.restore(); } }
  else if (kind === 'blue') { // very tall, in a hat, smiling off a card, and a glove on its way to your shoulder
    fill('#7f999c', () => { x.moveTo(50, 334); x.quadraticCurveTo(50, 180, 66, 158); x.quadraticCurveTo(106, 134, 146, 158); x.quadraticCurveTo(162, 184, 160, 334); }); fill('#d8e4e0', () => { x.moveTo(94, 146); x.lineTo(106, 196); x.lineTo(118, 146); }); fill(dk, () => { x.moveTo(102, 152); x.lineTo(110, 152); x.lineTo(113, 194); x.lineTo(106, 206); x.lineTo(99, 194); });
    fill('#b4c6c4', () => x.rect(96, 122, 20, 28)); fill('#d8e4e0', () => x.ellipse(106, 96, 25, 38, 0, 0, 7)); fill('#93a9a8', () => { x.ellipse(106, 96, 25, 38, 0, PI / 2, PI * 1.5); x.quadraticCurveTo(94, 96, 106, 134); }); x.strokeStyle = dk; x.lineWidth = 1.7; x.lineCap = 'round'; x.beginPath(); for (const s of [-1, 1]) { x.moveTo(106 + s * 5, 82); x.lineTo(106 + s * 17, 79.5); } x.stroke(); for (const s of [-1, 1]) { fill('#f6fffc', () => x.ellipse(106 + s * 10.5, 91, 5.6, 4.6, 0, 0, 7)); fill('#0b1214', () => x.arc(108 + s * 10.5, 91.4, 2.3, 0, 7)); }
    x.save(); x.translate(107, 115); x.rotate(-.07); fill('#f6fffc', () => x.roundRect(-21, -9, 42, 18, 2)); x.strokeStyle = dk; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-14, -3); x.quadraticCurveTo(0, 10, 14, -3); x.closePath(); for (let i = -2; i < 3; i++) { x.moveTo(i * 4.4, -3); x.lineTo(i * 4.4, 3 - Math.abs(i)); } x.stroke(); x.restore(); x.strokeStyle = '#6f8c90'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(86, 114); x.lineTo(81, 88); x.moveTo(128, 111); x.lineTo(131, 88); x.stroke();
    fill('#5f7c80', () => { x.moveTo(78, 70); x.lineTo(74, 8); x.quadraticCurveTo(106, 0, 138, 8); x.lineTo(134, 70); }); fill(dk, () => { x.moveTo(78, 70); x.lineTo(77, 54); x.quadraticCurveTo(106, 60, 135, 54); x.lineTo(134, 70); }); fill('#6f8c90', () => x.ellipse(106, 70, 46, 8.5, 0, 0, 7));
    x.strokeStyle = '#8fa9ab'; x.lineWidth = 27; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(150, 184); x.lineTo(180, 240); x.lineTo(132, 228); x.stroke(); x.strokeStyle = '#2f6fd8'; x.lineWidth = 24; x.lineCap = 'butt'; x.beginPath(); x.moveTo(134, 228); x.lineTo(117, 223); x.stroke(); x.strokeStyle = '#4f92ff'; x.lineWidth = 9.5; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i < 4; i++) { x.moveTo(110, 212 + i * 7); x.quadraticCurveTo(92, 202 + i * 9, 76 + (i % 3) * 3, 212 + i * 12); } x.moveTo(110, 210); x.lineTo(96, 192); x.stroke(); fill('#4f92ff', () => x.ellipse(108, 221, 16, 18, 0, 0, 7)); }
  else if (kind === 'bed') { // a strip light, a rail, and the bottom of a clipboard
    x.save(); x.translate(105, 90); x.rotate(-.13); x.shadowColor = '#e8fbff'; x.shadowBlur = 22; x.fillStyle = '#eafcff'; x.fillRect(-88, -9, 176, 7); x.fillRect(-88, 5, 176, 7); x.restore(); x.strokeStyle = body; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(-5, 262); x.lineTo(215, 246); for (let i = 0; i < 5; i++) { x.moveTo(18 + i * 44, 260 - i * 3); x.lineTo(20 + i * 44, 334); } x.stroke(); fill('#c9d6d2', () => x.rect(126, 262, 46, 60)); x.fillStyle = dk; x.font = '17px Note, sans-serif'; x.fillText('207', 134, 288); }
  else { // a coat, a hat, and he's checking the time
    fill(body, () => { x.moveTo(44, 334); x.quadraticCurveTo(34, 190, 62, 168); x.quadraticCurveTo(104, 146, 148, 168); x.quadraticCurveTo(176, 192, 168, 334); }); fill(dk, () => { x.moveTo(92, 160); x.lineTo(106, 230); x.lineTo(120, 160); }); fill('#d8e4e0', () => x.ellipse(106, 118, 25, 33, 0, 0, 7)); fill(dk, () => x.rect(82, 82, 48, 30)); fill('#86a2a4', () => { x.ellipse(106, 94, 56, 11, -.03, 0, 7); }); fill('#86a2a4', () => { x.moveTo(74, 92); x.quadraticCurveTo(74, 46, 92, 50); x.quadraticCurveTo(106, 58, 121, 49); x.quadraticCurveTo(140, 48, 139, 92); }); fill(dk, () => { x.moveTo(74, 90); x.lineTo(75, 79); x.quadraticCurveTo(106, 87, 138, 78); x.lineTo(139, 90); });
    if (RH.devil && RH.devil.seen && RH.devil.seen() > 24) for (const s of [-1, 1]) fill('#86a2a4', () => { x.moveTo(106 + s * 30, 62); x.quadraticCurveTo(106 + s * 52, 52, 106 + s * 46, 24); x.quadraticCurveTo(106 + s * 40, 44, 106 + s * 20, 52); });
    x.strokeStyle = '#8aa6a8'; x.lineWidth = 27; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(158, 196); x.lineTo(168, 262); x.lineTo(108, 222); x.stroke(); fill('#d8e4e0', () => x.ellipse(94, 212, 13, 11, .5, 0, 7)); x.shadowColor = '#f4ffff'; x.shadowBlur = 12; fill('#f6fffc', () => x.arc(118, 226, 9, 0, 7)); x.shadowBlur = 0; x.strokeStyle = dk; x.lineWidth = 1.8; x.beginPath(); x.moveTo(118, 226); x.lineTo(118, 219); x.moveTo(118, 226); x.lineTo(122, 223); x.stroke(); }
  x.globalCompositeOperation = 'destination-out'; const g = x.createLinearGradient(0, 235, 0, 330); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.95)'); x.fillStyle = g; x.fillRect(0, 0, WD, 330);
};
const behind = (dt, W, tn) => {
  const q = ghost; if (q.on) { q.t += dt; q.sw += Math.abs(tn) * dt; if (!want || q.sw > .32 || q.t > 5.5 || me.threat(W)) q.on = 0; else q.a = damp(q.a, .38, 1.3, dt); } else q.a = q.a < .004 ? 0 : damp(q.a, 0, 9, dt);
  if (!q.on && !q.a && want && heldT > 2.6 && uses >= q.next && !(RH.chem && RH.chem.on && RH.chem.on('nice') > .3) && calm(W)) { q.on = 1; q.t = q.sw = 0; q.next = uses + (RH.chem && RH.chem.on && RH.chem.on('moth') > .3 ? 3 : 9 + Math.floor(dice() * 14)); who(); q.n++; RH.audio.fx('whisper'); } if (q.a !== q.a0) { q.a0 = q.a; D.q.style.opacity = q.a.toFixed(3); }
};

// the first time. Somebody ought to see it
const spot = (W) => { const P = innerHeight > innerWidth, d = P ? 2.02 : 1.38, sd = P ? -.10 : .16, h = { x: me.x, y: me.y + 1.42, z: me.z }; for (const a of [.42, -.42, .1, .85, -.85]) { const s = Math.sin(me.face + a), c = Math.cos(me.face + a), b = { x: me.x + s * (d + .37), y: me.y + 1.46, z: me.z + c * (d + .37) }; if (W.sees(h, b) && !(W.ray && W.ray(h, b, .12, true) < 1) && !W.npcs.some(n => n.on && [.5, 1, 1.5].some(k => k < d && hyp(n.x - me.x - s * k, n.z - me.z - c * k) < (k > 1 ? .7 : .9)))) return { fov: P ? 42 : 38, pos: [me.x + s * d, me.y + 1.50, me.z + c * d], look: [me.x + c * sd, me.y + (P ? 1.61 : 1.49), me.z - s * sd] }; } };
const hush = (on) => { const h = document.documentElement; if (!D.st) { D.st = el('style', '', '#marks,#vit,#ui>*{transition:opacity .16s}.spf #marks,.spf #vit,.spf #vit *,.spf #ui>*:not(#toast){opacity:0!important}'); document.head.append(D.st); } h.classList.toggle('spf', !!on); };
// somebody's always got something to tell you. It'll keep until you've read this
let quiet = 0, mineT = 0; const WAIT = [], said = RH.ui.toast; RH.ui.toast = function (s, t) { if (quiet > 0 && !mineT) { if (!WAIT.some(q => q[0] === s)) WAIT.push([s, t]); if (WAIT.length > 4) WAIT.shift(); return; } return said.call(this, s, t); };
const say = (s, t, q) => { mineT = 1; try { RH.ui.toast(s, t); } finally { mineT = 0; } quiet = q; };
const queue = (dt, W) => { if (!(quiet > 0)) return; quiet -= dt; if (quiet > 0 && WAIT.length && (me.hurt > 0 || me.threat(W)) && !cam) { quiet = 0; } if (quiet > 0) return; const n = WAIT.shift(); if (n) say(n[0], n[1], WAIT.length ? 2.2 : 0); };
const FT = 1.5, first = (W) => { const p = spot(W); if (!p) return; const s = RH.shot = { ...p, k: 60, fit: 1, cut: true }; cam = { t: 0, s, cut: FT, p: { pos: [...p.pos], look: p.look } }; hush(1); me.held = 'specs'; me.vx = me.vz = 0; S().f.specs1 = 1; RH.audio.fx('focus'); say('Elles ne servent à rien.', 1.1, 9); };
const last = (ok) => { if (RH.shot === cam.s) { RH.shot = null; RH.cut(true); } if (me.held === 'specs') me.held = null; cam = null; hush(0); quiet = 0; if (ok) say('C’est pour qu’ils ne voient pas où tu regardes.', 3.4, 2.9); };
const film = (dt, W) => { const c = cam; c.t += dt; if (RH.shot !== c.s || RH.busy() || me.hurt > 0 || me.threat(W) || me.atk || me.held !== 'specs') { f = Math.max(f, .75); return last(); } const u = clamp(c.t / FT), a = c.p; f = c.t < .5 ? .52 * sm(0, .5, c.t) : .52 + .48 * sm(.55, 1.12, c.t); if (f >= 1 && !c.on) { c.on = 1; RH.audio.fx('tap'); } for (let i = 0; i < 3; i++) c.s.pos[i] = lerp(a.pos[i], a.look[i], .16 * u); RH.belief = Math.min(RH.belief, c.t < 1.05 ? .03 : 1); if (c.t >= FT) last(1); };

// if you'd sooner hit somebody, or be somewhere else, that's what happens
{ const st0 = me.step; me.step = function (dt, W) { if (cam && cam.t > .12 && (I.hit || I.hop)) { f = Math.max(f, .8); last(); } return st0.call(this, dt, W); }; }

// ---- every frame
const calm = (W) => !me.swim && !me.bike && !me.hidden && !me.pose && !me.lad && !me.leap && !me.mant && !me.jump && !me.roll && !me.held && !(me.air > .05) && !(me.hurt > 0) && !me.atk && !(me.calmT < 2) && !RH.shot && !RH.police.hunting() && !me.threat(W) && !W.foes.some(q => q.state === 'walk' && hyp(q.x - me.x, q.z - me.z) < 16);
const move = (dt, W) => {
  queue(dt, W);
  want = (I.eye && !RH.busy() && W.id !== 'title') || cam ? 1 : 0; if (want && !held) uses++; heldT = want ? heldT + dt : 0; held = want;
  if (cam) film(dt, W); else if (want && f < .3 && !S().f.specs1 && calm(W)) first(W);
  const f0 = f; if (!cam) f = want ? Math.min(1, f + dt / .25) : Math.max(0, f - dt / .19 * (f > .97 && w < .45 && !busyArm() ? .3 : 1));
  const tr = f > 0 && f < 1, arm = tr && !busyArm() ? 1 : 0; w = damp(w, arm, arm ? 34 : busyArm() ? 40 : 11, dt); if (!arm && w < .012) w = 0; nod = damp(nod, tr ? .30 * Math.sin(PI * clamp((f - .2) / .8)) : 0, 20, dt);
  if (f0 < 1 && f >= 1) { bv += 9; if (!cam) RH.audio.fx('tick'); }
};
const over = (dt, W) => {
  if (!D.key || D.rs) { D.rs = 0; paint(); } // before anybody needs them
  const y = clamp((f - .26) / .74), vis = y > .001 && (need() || cam) && !(cam && cam.t < cam.cut); if (!vis) { if (D.vis) { D.vis = 0; D.e.style.visibility = 'hidden'; D.b.style.opacity = 0; } bend = damp(bend, 0, 10, dt); return; }
  paint(); if (!D.vis) { D.vis = 1; D.e.style.visibility = 'visible'; }
  // they're on your face, and your face is a moment behind you
  const v = RH.W.view, u = Math.min(innerWidth, innerHeight) / 390, ty = dt > 0 ? clamp(RH.ang(D.yaw ?? v.yaw, v.yaw) / dt, -5, 5) : 0, tp = dt > 0 ? clamp((v.pitch - (D.pi ?? v.pitch)) / dt, -3, 3) : 0; D.yaw = v.yaw; D.pi = v.pitch; const go = S().opt.shake === false ? 0 : 1, sp = clamp(hyp(me.vx, me.vz) / 5.5) * (me.air < .1 ? 1 : 0); D.sx = damp(D.sx || 0, ty * 2.6 * u * go, 9, dt); D.sy = damp(D.sy || 0, tp * 2.2 * u * go, 9, dt); D.ph = (D.ph || 0) + dt * (5 + 7 * sp);
  rain(dt, W); behind(dt, W, ty);
  bv += (-420 * bend - 26 * bv) * Math.min(dt, .034); bend += bv * Math.min(dt, .034); if ((me.hurt || 0) > (D.hu || 0) + .05) { bv += 70; askew = (dice() < .5 ? -1 : 1) * .05; } D.hu = me.hurt; askew = damp(askew, 0, 2.6, dt);
  const e = want ? 1 - (1 - y) ** 2.4 : y * y * (3 - 2 * y), off = 1 - e, H = innerHeight, bob = go * sp * u, dr = RH.chem && RH.chem.level ? clamp(RH.chem.level() || 0) : 0;
  D.p.style.transform = `translate3d(${(D.sx + Math.sin(D.ph * .5) * 1.8 * bob).toFixed(2)}px,${(-off * H * (1 + BOT) + (D.sy + bend * 3 * u + Math.sin(D.ph) * 1.7 * bob)).toFixed(2)}px,0) rotate(${(off * -.055 + askew + dr * .035 * Math.sin(D.ph * .11 + 1)).toFixed(4)}rad)`;
};
addEventListener('resize', () => { D.rs = 1; });
{ const t0 = RH.ui.tick; RH.ui.tick = function (dt) { const r = t0.call(this, dt); const W = RH.W; if (W && RH.S && me.J) try { move(dt, W); over(dt, W); } catch (e) { if (gone < 2) { gone = 2; console.warn('specs', e); } } return r; }; }
// ---- you're not the first. Theirs are still about, where they took them off. LOOK, and they haven't
const FOUND = {
  201: '*Bon marché. Noires. Fêlées du même côté que les tiennes.|*À l’intérieur de la branche : 52, un petit carré, 18, et 201.|*Sur les tiennes, il y a 207. Tu as toujours cru que c’était une taille.',
  202: '*202. La fêlure va plus loin que la tienne. Eux aussi.|*Un des verres regarde encore le socle.',
  203: '*203. Posées au bord, pour la vue.|*Il y a une plume noire dessous. Elle ne vient pas d’un pigeon.',
  204: '*204. Un billet est plié dans la branche : 2:08, aller simple.|*Et des empreintes, en caoutchouc bleu. Les gants, ça ne laisse pas d’empreintes.',
  205: '*205. Elles sentent la menthe et la salle d’attente. ATTENTION, AGRÉABLE.|*Pas une trace sur les verres. Il n’y en avait plus besoin.',
  206: '*206. Elles n’étaient pas sur le rebord de ta fenêtre à ton départ.|*Elles sont encore tièdes.|*Dessous, il y a un étui. Il reste de la place pour une paire.'
};
if (RH.CITY && RH.CITY.D) RH.CITY.D.push(function others(C) {
  const { W } = C, sill = W.spawns && W.spawns.sill, fl = (x, z) => RH.CITY.floor(x, z), L = [];
  const add = (id, x, y, z, r, g) => { const m = W.part(b => { b.push(0, .056, 0, 0, 1.12); whole(b, .34); b.pop(); if (id === 203) b.quad([.10, -.03, -.02], [.36, -.03, .06], [.38, -.028, .13], [.12, -.028, .03], 0x14121a); if (id === 206) b.box(0, -.055, -.05, .36, .05, .26, 0x5a2a2e); }); m.position.set(x, y, z); m.rotation.y = r; m.visible = false; L.push({ id, m, x, y, z, g }); W.door({ x: g ? x : x + .3, y: y - (!g ? .55 : g.sit ? .5 : 0), z: g ? z : z - .8, r: 1.7, label: 'LES MÊMES QUE TOI', when: () => !S().f['sp' + id] && (id !== 206 || row() > 4), fn: () => RH.scene(async () => { RH.audio.fx('take'); await RH.chat(FOUND[id].split('|').map(s => ['', s.slice(1)])); S().f['sp' + id] = 1; const n = row(); RH.coins(2); ghost.next = 0; ghost.row = 1; RH.ui.toast(n === 1 ? 'Tu les reposes. Quelqu’un viendra peut-être les chercher.' : n === 5 ? 'Et de cinq. Il en manque une, juste avant la tienne.' : n > 5 ? 'Reste sur VOIR. Ils aimeraient te rencontrer.' : 'Tu les reposes. Tu vérifies derrière toi.', 3.4); }) }); };
  // on a bench: beside whoever isn't sat there
  const bench = (id, x, z, r, y = fl(x, z)) => { const a = RH.CITY.at(x, z, r), [px, pz] = a(.52, .04), [gx, gz] = a(-.18, .02); add(id, px, y + .5, pz, r + .25, { x: gx, y, z: gz, f: r, sit: 1 }); };
  bench(201, -15.4, 37.6, PI); bench(202, -20, 12, .5); add(203, 17.3, RH.CITY.PV + 9, 49.4, .7, { x: 16.7, z: 49.3, f: .7 }); add(204, -19.6, .95, -84.5, .35, { x: -20.1, z: -84.6, f: .1 }); bench(205, 132, 33.4, 0, 0); if (sill) add(206, sill.x + .5, sill.y + .55, 39.28, PI, null);
  let J = null, who = null, k = 0;
  W.tick((dt, t) => {
    let b = null, bd = 17; for (const q of L) { const d = hyp(q.x - me.x, q.z - me.z) + Math.abs(q.y - me.y) * .5, f = S().f['sp' + q.id]; q.m.visible = d < 34 && (q.id !== 206 || !!f || row() > 4) && !(who === q && k > .5); if (q.g && !f && d < bd) { bd = d; b = q; } }
    const on = b && RH.belief > .35; if (on && who !== b && k < .02) { who = b; if (!J) { J = G.ghost(RH.cast.you(), 0xbff4ff, 1.5); W.root.add(J.root); wear(J, 1); } const g = b.g; J.root.position.set(g.x, g.y ?? b.y - .02, g.z); J.root.rotation.y = g.f; J.gm.uniforms.foot.value = (g.y ?? b.y) - .5; J.lk = 0; }
    k = damp(k, on && who === b ? 1 : 0, on ? 5 : 9, dt); if (k < .02) { k = on ? k : 0; if (J) J.root.visible = k > 0 && !!who; if (!on) who = null; if (!k) return; }
    if (!J || !who) return; J.root.visible = true; J.gm.uniforms.k.value = 1.5 * k; J.specs.visible = k > .5; RH.pose(J, who.g.sit ? { k: 'sit', v: 0 } : { k: 'idle', v: 0 }, t, dt);
    // and when you're near enough, they've noticed
    J.lk = damp(J.lk, hyp(who.x - me.x, who.z - me.z) < 4.5 ? clamp(RH.ang(who.g.f, Math.atan2(me.x - who.g.x, me.z - who.g.z)), -1.25, 1.25) : 0, 2.2, dt); J.head.quaternion.setFromEuler(E(.04, J.lk, 0));
  });
});
RH.text('spcase', '206', (s) => PAIRS.every(i => s.f['sp' + i]), 't’as retrouvé les miennes alors. garde-les. je vois très bien d’ici', { after: 40, reply: { 'C’EST OÙ, ICI': 'derrière toi. mais seulement quand t’as les tiennes sur le nez', 'T’ÉTAIS QUI': 'comme toi, un numéro avant' } });

// some people would sooner have the whole picture
{ const m0 = RH.ui.menu; RH.ui.menu = function (...a) { const r = m0.apply(this, a), sc = document.querySelector('#menu .scroll'); if (!sc) return r; const add = () => { const l = sc.querySelector('.in'); if (!l || l.querySelector('.spx')) return; const b = el('button', 'opt spx'), say = () => { b.textContent = need() ? 'Lunettes devant l’image : oui' : 'Lunettes devant l’image : non'; }; say(); b.onclick = () => { S().opt.specs = !need(); say(); }; l.insertBefore(b, l.children[3] || null); }; add(); new MutationObserver(add).observe(sc, { childList: true }); return r; }; }
})();
