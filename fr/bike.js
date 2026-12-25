// Night Bikes. Take one from a rack, ride it, leave it anywhere. Somebody puts them all back.
// RH.bikes.rack(C, x, z, r, n): a rack of n you walk up to from the side r faces. RH.bikes.leave(W, x, z, face, { seat, warm, lie }): one that nobody's locked
(() => {
const T = THREE, G = RH.gfx, U = G.u, { clamp, lerp, damp, ang } = RH, PI = Math.PI, V3 = T.Vector3, Q4 = T.Quaternion, E = new T.Euler(), sm = RH.sm, hyp = Math.hypot, me = RH.me, S = () => RH.S;
const TOP = 12, GR = 19, STEP = .2, CRANK = .15, WR = .33, RZ = -.5, FZ = .58, BB = [0, .29, -.02], HEAD = [0, .84, .345], TILT = -.32, GRIP = [.29, 1.05, .25], SEAT = [0, .87, -.27], LAMP = [0, .70, .60];
const PAINT = 0x2f9d8c, DEEP = 0x1f6e66, CREAM = 0xf0e6cf, HIDE = 0x8a5030, CANE = 0xc99a58, CANE2 = 0xa87a40, STEEL = 0xaeb8c2, TYRE = 0x1c1a20, IRON = 0x3a3e4a;

// ---- what it's made of. Forward is z, the wheels stand on y 0, and the origin's half way between them
let LO = 0; const N = (n) => LO ? Math.max(3, n >> 1) : n; // the ones in the racks get by on less
const wheel = (B) => {
  const n = LO ? 16 : 22, P = (i, r) => { const a = i / n * PI * 2; return [0, Math.cos(a) * r, Math.sin(a) * r]; }; for (let i = 0; i < n; i++) { B.rod(P(i, WR - .02), P(i + 1.04, WR - .02), .021, TYRE, { n: LO ? 3 : 5 }); if (!LO) B.rod(P(i, WR - .048), P(i + 1.04, WR - .048), .011, STEEL, { n: 4 }); }
  for (let i = 0; i < 10; i += LO ? 2 : 1) { const a = i / 10 * PI * 2, s = i & 1 ? .022 : -.022; B.rod([s, Math.cos(a) * .03, Math.sin(a) * .03], P(i * n / 10, WR - .05), .0045, 0xd4dbe2, { n: 3 }); } B.rod([-.045, 0, 0], [.045, 0, 0], .024, STEEL, { n: 7 });
  B.push(0, 0, 0, 0, 1, .4); B.box(0, .17, 0, .012, .07, .035, 0xff9a3a, { emi: .5 }); B.pop(); // the orange thing that goes round
};
const guard = (B, z, a0, a1, c) => { const n = LO ? 5 : 9, r = WR + .03, w = .036, P = (i, s, q = r) => { const a = lerp(a0, a1, i / n); return [s * w, WR + Math.cos(a) * q, z + Math.sin(a) * q]; }, two = (q, k) => { B.quad(...q, c, {}, k); B.quad(...[...q].reverse(), c, {}, [.6, .6, .6, .6]); }; for (let i = 0; i < n; i++) { two([P(i, -1), P(i + 1, -1), P(i + 1, 1), P(i, 1)]); if (!LO) for (const s of [-1, 1]) two([P(i, s), P(i + 1, s), P(i + 1, s, r - .03), P(i, s, r - .03)]); } };
const frame = (B) => {
  const r = (a, b, w = .021, c = PAINT) => B.rod(a, b, w, c, { n: LO ? w > .012 ? 4 : 3 : 7 }); r([0, .62, .425], HEAD, .029); r([0, .80, .355], [0, .60, .20]); r([0, .60, .20], [0, .455, .06]); r([0, .455, .06], [0, .41, -.075]); r([0, .665, .405], [0, .45, .235], .024); r([0, .45, .235], [0, .315, .06], .024); r([0, .315, .06], BB, .024);
  r(BB, [0, .70, -.205], .022); r([0, .68, -.198], [0, .82, -.25], .015, STEEL); B.rod([-.05, BB[1], BB[2]], [.05, BB[1], BB[2]], .034, IRON, { n: 8 }); for (const s of [-1, 1]) { r([s * .03, BB[1], BB[2] - .03], [s * .052, WR, RZ], .012); r([s * .02, .66, -.19], [s * .052, WR, RZ], .011); }
  guard(B, RZ, -2.0, .75, CREAM); B.box(.058, .27, -.26, .022, .1, .52, DEEP); B.box(.071, .285, -.26, .004, .07, .44, CREAM); // chain case
  for (const s of [-1, 1]) { r([s * .06, .72, -.36], [s * .06, .72, -.80], .008, IRON); r([s * .06, .72, -.74], [s * .055, WR, RZ], .007, IRON); r([s * .06, .72, -.36], [s * .055, WR, RZ], .007, IRON); } for (const z of [-.38, -.52, -.66, -.80]) r([-.06, .72, z], [.06, .72, z], .007, IRON); B.box(0, .60, -.845, .07, .05, .03, 0xff3428, { emi: 1.7 });
  // the saddle: wide at the back, a nose at the front, and two springs
  const y = SEAT[1] - .055, z = SEAT[2]; B.blob(0, y + .015, z - .075, .20, .075, .16, HIDE, { e: .8, u: LO ? 6 : 9, v: LO ? 3 : 5 }); B.blob(0, y + .017, z + .055, .09, .062, .26, HIDE, { e: .8, u: LO ? 5 : 8, v: LO ? 3 : 5 }); for (const s of [-1, 1]) B.cyl(s * .05, y - .035, z - .09, .016, .04, STEEL, { n: 6 });
};
const stand = (B) => { B.rod([-.03, .27, -.16], [-.17, .012, -.12], .011, STEEL, { n: 5 }); };
const front = (B) => {
  for (const s of [-1, 1]) { B.rod([s * .042, .60, .445], [s * .05, WR, FZ], .014, PAINT, { n: N(6) }); B.rod([0, 1.02, .29], [s * .10, 1.065, .355], .012, STEEL, { n: N(6) }); B.rod([s * .10, 1.065, .355], [s * .22, 1.075, .365], .012, STEEL, { n: N(6) }); B.rod([s * .22, 1.075, .365], [s * .283, 1.065, .32], .012, STEEL, { n: N(6) }); B.rod([s * .283, 1.065, .32], [s * .295, 1.04, .175], .021, HIDE, { n: N(7) }); B.rod([s * .25, 1.06, .37], [s * .275, 1.03, .22], .006, STEEL, { n: N(4) }); }
  B.rod([-.06, .60, .435], [.06, .60, .435], .022, PAINT, { n: N(6) }); B.rod(HEAD, [0, 1.03, .285], .017, STEEL, { n: N(7) }); guard(B, FZ, -1.25, 1.0, CREAM);
  // the bell, on the left, where your thumb is
  B.blob(-.185, 1.105, .355, .062, .05, .062, 0xe8c45a, { e: 1, u: N(9), v: N(6) }); B.box(-.185, 1.08, .355, .03, .02, .03, IRON);
  // a basket, and the lamp under it
  { const w = .175, d = .125, z = .645, y0 = .80, h = .21, f = 1.2, C = (sx, sz, k) => [sx * w * lerp(1, f, k), y0 + h * k, z + sz * d * lerp(1, f, k)]; B.box(0, y0 - .012, z, w * 2, .016, d * 2, CANE2); for (const k of LO ? [.2, .6, 1] : [.12, .38, .64, 1]) for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) B.rod(C(...a, k), C(...b, k), k === 1 ? .013 : .0095, k === 1 ? CANE2 : CANE, { n: N(4) }); for (let i = 0; i <= 6; i += LO ? 2 : 1) for (const s of [-1, 1]) { const u = i / 3 - 1; B.rod(C(u, s, 0), C(u, s, 1), .0075, CANE, { n: 3 }); if (i < 6) B.rod(C(s, u, 0), C(s, u, 1), .0075, CANE, { n: 3 }); } for (const s of [-1, 1]) B.rod([s * .05, WR + .02, FZ], [s * .12, y0, z + .02], .006, IRON, { n: 3 }); }
  B.push(0, LAMP[1], LAMP[2], 0, 1, PI / 2 + .1); B.cyl(0, .11, 0, .038, .10, STEEL, { n: N(9), taper: 1.25 }); B.cyl(0, .20, 0, .043, .014, 0xfff0c4, { n: N(9), emi: 3 }); B.pop(); B.rod([0, .60, .47], [0, .69, .70], .009, IRON, { n: N(4) });
};
const cranks = (B) => { for (const s of [-1, 1]) B.rod([s * .076, 0, 0], [s * .086, s * CRANK, 0], .012, STEEL, { n: 5 }); B.rod([-.08, 0, 0], [.08, 0, 0], .015, IRON, { n: 6 }); };
const pedal = (B) => { B.box(0, -.011, 0, .09, .022, .075, TYRE); B.box(0, -.008, .039, .05, .016, .004, 0xffb03a, { emi: .5 }); };
const kid = (B) => { const c = 0xf3d9a0, d = 0x5a6ea8; B.box(0, .735, -.56, .25, .04, .24, c); B.push(0, .77, -.68, 0, 1, -.16); B.box(0, 0, 0, .25, .33, .035, c); B.box(0, .02, .02, .19, .27, .015, d); B.pop(); for (const s of [-1, 1]) { B.box(s * .125, .76, -.58, .02, .11, .19, c); B.rod([s * .13, .75, -.48], [s * .14, .47, -.42], .018, c, { n: 4 }); B.box(s * .14, .44, -.40, .055, .03, .12, c); } B.rod([-.07, 1.03, -.70], [.02, .80, -.56], .012, 0xd84a3a, { n: 4 }); B.rod([.07, 1.03, -.70], [-.02, .80, -.56], .012, 0xd84a3a, { n: 4 }); B.box(0, .785, -.555, .045, .035, .02, IRON); };
const geo = (...fs) => { const B = new RH.Builder(); B.flat = 1; B.shut = 1; for (const f of fs) f(B); return B.one(G.matFlat).geometry; }, at = (f, x, y, z, rx = 0) => (B) => { B.push(x, y, z, 0, 1, rx); f(B); B.pop(); };
const parked = (B) => { LO = 1; frame(B); front(B); stand(B); at(wheel, 0, WR, RZ)(B); at(wheel, 0, WR, FZ, .5)(B); at(cranks, 0, BB[1], BB[2], 1.1)(B); for (const s of [-1, 1]) at(pedal, s * .13, BB[1] + s * Math.cos(1.1) * CRANK, BB[2] + s * Math.sin(1.1) * CRANK)(B); LO = 0; };
const GEO = {}, geom = (k) => GEO[k] ||= k ? geo(parked, kid) : geo(parked), mesh = (g) => { const m = new T.Mesh(g, G.matFlat); m.castShadow = m.receiveShadow = true; return m; }, plain = (q) => mesh(geom(q.seat ? 1 : 0));

// ---- the one that moves. There's only ever one of these
let R = null; const rig = () => {
  if (R) return R; const g = new T.Group(), H = new T.Group(), st = new T.Group(), inv = new T.Matrix4(), M = (f) => mesh(geo(f)); H.position.set(...HEAD); H.rotation.x = TILT; H.updateMatrix(); inv.copy(H.matrix).invert(); H.add(st); g.add(H, M(frame));
  const hang = (o, x, y, z) => { o.position.set(x, y, z).applyMatrix4(inv); o.rotation.x = -TILT; st.add(o); return o; }, fr = M(front); fr.geometry.applyMatrix4(inv); st.add(fr); const wg = geo(wheel), pg = geo(pedal), wf = new T.Group(), w1 = mesh(wg), w2 = mesh(wg), ck = M(cranks), pL = mesh(pg), pR = mesh(pg), ks = M(stand), kd = M(kid); wf.add(w2); hang(wf, 0, WR, FZ); w1.position.set(0, WR, RZ); ck.position.set(...BB); g.add(w1, ck, pL, pR, ks, kd);
  const cg = new T.CylinderGeometry(1, .035, 1, 16, 1, true); cg.rotateX(PI / 2).translate(0, 0, .5); { const u = cg.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 1 - u.getY(i)); } const cone = new T.Mesh(cg, G.coneMat(0xffeec8, .16, 23)); cone.frustumCulled = false; cone.scale.set(1.5, 1.15, 6.5); hang(cone, 0, LAMP[1], LAMP[2] + .22); cone.rotation.x += .09;
  return R = { g, H, inv, st, w1, w2, ks, kd, cone, wheel(a) { w1.rotation.x = w2.rotation.x = a; }, crank(ph) { ck.rotation.x = ph; for (const [p, s] of [[pL, -1], [pR, 1]]) p.position.set(s * .13, BB[1] + s * Math.cos(ph) * CRANK, BB[2] + s * Math.sin(ph) * CRANK); } };
};

// ---- sitting on it. Hands on the grips, feet on the pedals, and everything else goes where that puts it
const a1 = new V3(), a2 = new V3(), a3 = new V3(), a4 = new V3(), v1 = new V3(), v2 = new V3(), tg = new V3(), m4 = new T.Matrix4(), q1 = new Q4(), q2 = new Q4(), q3 = new Q4(), q4 = new Q4(), q5 = new Q4(), qa = new Q4(), qb = new Q4(), qh = new Q4();
const reach = (out, l, t, p, s) => { const len = t.length() || 1e-4, D = clamp(len, l * .32, l * 1.996), e = Math.acos(clamp(D * D / (2 * l * l) - 1, -1, 1)), n = a1.copy(t).divideScalar(len), k = a2.copy(p).addScaledVector(n, -p.dot(n)); if (k.lengthSq() < 1e-6) k.set(0, 0, -s); k.normalize(); const x = a3.crossVectors(n, k).multiplyScalar(s), c = Math.cos(e / 2), z = Math.sin(e / 2); m4.set(x.x, -n.x * c - k.x * z, s * (n.x * z - k.x * c), 0, x.y, -n.y * c - k.y * z, s * (n.y * z - k.y * c), 0, x.z, -n.z * c - k.z * z, s * (n.z * z - k.z * c), 0, 0, 0, 0, 1); out.setFromRotationMatrix(m4); return -s * e; };
const sit = (J, b, dt) => {
  const d = J.d, up = b.up, sn = Math.sin(b.ph), cs = Math.cos(b.ph), fast = clamp(b.v / TOP), ft = b.foot, br = b.brk, e = b.t < .3 ? 1 - Math.exp(-lerp(9, 40, b.t / .3) * dt) : 1, so = J.so ||= [0, 0, 0], sv = J.sv ||= [0, 0, 0], h = Math.min(dt, .034), sq = b.sq, wk = b.work;
  for (let i = 0; i < 3; i++) { sv[i] += (-150 * so[i] - 13 * sv[i]) * h; so[i] = clamp(so[i] + sv[i] * h, -1.1, 1.1); }
  const set = (n, x, y, z) => J[n].quaternion.slerp(q1.setFromEuler(E.set(x, y, z)), e), hp = J.hips.position;
  // the push comes from the hips: down on one side, then the other. Out of the saddle they go over the pedals and the bike rocks under you
  const px = sn * lerp(.008, .045, up) * wk - ft * .035, py = lerp(SEAT[1] + .085 - ft * .035, 1.0 + .022 * Math.cos(b.ph * 2) - .05 * b.fly, up) - sq * lerp(.35, 1, up), pz = lerp(SEAT[2] + .035 + ft * .06, -.09 - br * .14, up) - br * .03;
  const lp = lerp(.07 + .09 * fast, .27 - br * .10, up), lc = lerp(.06 + .07 * fast, .14, up) + sq * .8, lr = lerp(.10 + .05 * fast, .12, up) + sq * .5, nod = lp + lc + lr, roll = sn * lerp(.018, .07, up) * wk; hp.x = lerp(hp.x, px, e); hp.y = lerp(hp.y, py, e); hp.z = lerp(hp.z, pz, e);
  set('hips', lp, sn * .05 * wk - b.st * .12, -roll + ft * .05); set('chest', lc + so[0] * .35, b.st * .16 + so[1] * .3, roll * .9 + so[2] * .4 - b.lean * .12); set('rib', lr + so[0] * .4, b.st * .28 - sn * .03 * wk + so[1] * .4, roll * .4 - b.lean * .12 + so[2] * .3);
  set('neck', -.28 * nod + so[0] * .5, b.look * .4, -b.lean * .15); set('head', -.52 * nod - .04 + so[0] * .4 + Math.sin(b.T * 1.1) * .012, b.look * .5 + so[1] * .4, -b.lean * .22 + so[2] * .4); set('cL', 0, -.10, .02); set('cR', 0, .10, -.02); J.hL.scale.y = J.hR.scale.y = lerp(J.hL.scale.y, .78, e);
  // arms: wherever the bars have got to, that's where your hands are
  q2.multiplyQuaternions(J.hips.quaternion, J.chest.quaternion); a4.copy(J.rib.position).applyQuaternion(q2).add(hp); q2.multiply(J.rib.quaternion); R.g.updateMatrix(); R.st.updateMatrix(); const bike = R.g.matrix;
  for (const s of [-1, 1]) {
    const k = s < 0 ? 'L' : 'R', c = J['c' + k], a = J['a' + k], f = J['f' + k]; tg.set(s * GRIP[0], GRIP[1], GRIP[2]).applyMatrix4(R.inv).applyMatrix4(R.st.matrix).applyMatrix4(R.H.matrix).applyMatrix4(bike); tg.y += .052; tg.z -= .045;
    q3.multiplyQuaternions(q2, c.quaternion); v1.copy(c.position).applyQuaternion(q2).add(a4); v2.copy(a.position).applyQuaternion(q3).add(v1); qh.copy(q3).invert(); tg.sub(v2).applyQuaternion(qh); v1.set(s * lerp(.42, .62, up), -1, lerp(-.5, -.45, up)).applyQuaternion(qh); const bend = reach(qa, d.arm, tg, v1, 1); a.quaternion.slerp(qa, e); f.quaternion.slerp(q1.setFromEuler(E.set(bend, 0, 0)), e);
    // knuckles up, along the grip
    q5.multiplyQuaternions(q3, a.quaternion).multiply(f.quaternion).invert(); qb.setFromEuler(E.set(-1.02 - br * .12, s * .12 + b.st * .8, s * .10, 'YXZ')).premultiply(q5); E.order = 'XYZ'; J['h' + k].quaternion.slerp(qb, e);
  }
  // legs. The ball of the foot's on the pedal, and the heel comes up as it goes round the back
  q4.copy(J.hips.quaternion).invert();
  for (const s of [-1, 1]) {
    const k = s < 0 ? 'L' : 'R', L = J['l' + k], K = J['s' + k], c = s * cs, r = s * sn, off = s < 0 ? ft : 0; let pit = .20 - .16 * c - .20 * r + up * .10; tg.set(s * .118, BB[1] + c * CRANK + .017, BB[2] + r * CRANK).applyMatrix4(bike); tg.y += Math.cos(pit) * .068 + Math.sin(pit) * .085; tg.z += Math.sin(pit) * .068 - Math.cos(pit) * .085;
    if (off > .01) { const l = b.lean, gx = -.30; pit = lerp(pit, .30, off); v1.set(gx * Math.cos(l), -gx * Math.sin(l) + .105 + Math.sin(clamp(off) * PI) * .06, -.02); tg.lerp(v1, off); }
    tg.sub(hp).applyQuaternion(q4).sub(L.position); v2.set(s * lerp(.10, .22, up) - off * .35, .12, 1).applyQuaternion(q4); const bend = reach(qa, d.leg, tg, v2, -1); L.quaternion.slerp(qa, e); K.quaternion.slerp(q1.setFromEuler(E.set(bend, 0, 0)), e);
    q5.multiplyQuaternions(J.hips.quaternion, L.quaternion).multiply(K.quaternion).invert(); qb.setFromEuler(E.set(pit, s * .05 - off * .2, 0, 'YXZ')).premultiply(q5); E.order = 'XYZ'; J['t' + k].quaternion.slerp(qb, e);
  }
  J.k0 = 'bike'; J.tk = 0; if (J.skirt) J.skirt.rotation.x = damp(J.skirt.rotation.x, -.5, 12, dt); if (J.sh) { const u = clamp(1 - b.high / 3); J.sh.visible = u > .05; J.sh.position.y = .03 - b.high; J.sh.scale.set(d.wide * 1.15 * u, 1, d.wide * 2.3 * u); }
  J.body.rotation.set(b.pitch, b.slide, b.lean, 'YXZ'); J.body.position.set(0, b.dy, 0);
};

// ---- left standing about, waiting for somebody
const cells = (W, s, fn) => { if (W.grid) for (let i = Math.floor((s.x0 - 1) / 10); i <= Math.floor((s.x1 + 1) / 10); i++) for (let j = Math.floor((s.z0 - 1) / 10); j <= Math.floor((s.z1 + 1) / 10); j++) fn(i * 1000 + j); };
const block = (W, x, y, z) => { const s = { x0: x - .28, x1: x + .28, y0: y, y1: y + .85, z0: z - .28, z1: z + .28 }; W.solids.push(s); cells(W, s, k => { const l = W.grid.get(k); if (l) l.push(s); else W.grid.set(k, [s]); }); return s; };
const unblock = (W, s) => { const cut = (l) => { const i = l ? l.indexOf(s) : -1; if (i >= 0) l.splice(i, 1); }; cut(W.solids); cells(W, s, k => cut(W.grid.get(k))); };
const lay = (o, q) => { o.position.set(q.x, q.y + (q.lie ? .07 : 0), q.z); o.rotation.set(0, q.face, q.lie ? 1.36 : .10, 'YXZ'); };
const gone = (W, q) => { W.root.remove(q.m); if (q.s) unblock(W, q.s); W.doors = W.doors.filter(d => d !== q.d); W.bikes.splice(W.bikes.indexOf(q), 1); };
const put = (W, q) => {
  const L = W.bikes ||= []; q.m = q.live ? rig().g : plain(q); lay(q.m, q); W.root.add(q.m); q.s = q.lie ? null : block(W, q.x, q.y, q.z); q.d = W.door({ x: q.x, y: q.y, z: q.z, r: 1.5, label: 'MONTER', when: () => !me.bike && !me.swim && !RH.carry, fn: () => take(W, q) }); L.push(q);
  while (L.filter(o => !o.found).length > 3) gone(W, L.find(o => !o.found)); return q;
};
// the live one's wanted: wherever it was, there's a plain one instead
const free = (W) => { const q = (W.bikes || []).find(q => q.live); if (!q) return; W.root.remove(q.m); q.live = 0; q.m = plain(q); lay(q.m, q); W.root.add(q.m); };

// ---- on and off
const mount = (W, q) => {
  free(W); const r = rig(), m = me; Object.assign(m, { atk: null, roll: null, flip: undefined, flipT: 0, back: 0, sq: 0, sqv: 0, skid: 0, cover: 0, buf: 0, hopT: 0, vx: 0, vz: 0, vy: 0, air: 0, lean: [0, 0] }); RH.hold(m.J, null);
  m.bike = { W, seat: q.seat, to: q, from: [m.x, m.y, m.z, m.face], t: 0, T: 0, v: 0, w: 0, st: 0, lean: 0, pitch: 0, pitchG: 0, slide: 0, ph: 1.9, spin: 0, up: 0, foot: 1, work: 0, brk: 0, fly: 0, high: 0, dy: 0, dv: 0, sq: 0, sv: 0, look: 0, kick: 0, hb: 0, up0: -9, far: 0, rung: 0, bell: 1.5, odd: 25 + Math.random() * 30 };
  r.ks.visible = false; r.kd.visible = !!q.seat; r.cone.visible = true; r.g.position.set(0, 0, 0); r.g.rotation.set(0, 0, 0); r.st.rotation.y = 0; m.J.body.add(r.g); RH.audio.fx('take'); hands();
  if (!S().f.bike1) { S().f.bike1 = 1; const h = RH.in.touch ? 'FREIN a pris la place de COUP. SAUT, c’est pour les trottoirs.' : 'Clic pour freiner, Espace pour sauter un trottoir, E pour descendre.'; if (q.said) setTimeout(() => m.bike && RH.ui.toast(h, 3.4), 3600); else RH.ui.toast(h, 3.4); } if (q.said) RH.ui.toast(q.said, 3.4); RH.save();
};
const take = (W, q) => { if (me.bike) return; q.said = !q.found ? 0 : q.seat ? 'Il y a un siège enfant dessus. Les sangles sont attachées.' : q.warm ? 'Pas d’antivol. La selle est tiède.' : 'Pas d’antivol. Qui le trouve le garde.'; gone(W, q); q.live = 0; mount(W, q); };
// fall: it goes over. at: leave it there, not here. stay: don't move me, I'm busy
const off = (o = {}) => {
  const m = me, b = m.bike; if (!b) return; m.bike = null; const W = b.W, s = Math.sin(m.face), c = Math.cos(m.face), p = o.at || m; R.g.removeFromParent(); R.cone.visible = false; R.g.rotation.set(0, 0, 0); m.J.body.rotation.order = 'XYZ'; m.J.body.rotation.y = 0; m.lean = [0, 0]; words(0);
  if (W !== RH.W && RH.W) return; const g = W.ground(p.x, p.y + .2, p.z), q = { x: p.x, y: g > -50 && g > p.y - 3 ? g : p.y, z: p.z, face: m.face, seat: b.seat, live: 1, lie: o.fall ? 1 : 0, wound: o.fall ? b.v / WR : 0, spin: b.spin };
  R.ks.visible = !q.lie; const k = !q.lie && b.v < 4 && racks(W).find(k => k.n < k.max && hyp(k.x - q.x, k.z - q.z) < 2.6); if (k) { k.set(k.n + 1); RH.audio.fx('locked'); if (!S().f.bikeb) { S().f.bikeb = 1; RH.ui.toast('Clic, c’est verrouillé. Une petite voix dit merci.', 3); } } else put(W, q);
  if (o.stay) return; const v = Math.min(5, b.v); m.vx = s * v; m.vz = c * v; if (!o.fall && !o.at) { const x = m.x, z = m.z; m.x -= c * .62; m.z += s * .62; W.push(m, .27); if (hyp(m.x - x, m.z - z) > 1.2) { m.x = x; m.z = z; } } m.top = m.y; m.air = 0; m.hopCd = .2; RH.audio.fx('slack');
};
// into something, at speed: it stops and you don't
const crash = (W, nx, nz, hard) => {
  const m = me; off({ fall: 1, stay: 1 }); Object.assign(m, { vx: nx * 2.6, vz: nz * 2.6, vy: 5.2, air: .1, y: m.y + .4, flip: 0, flipT: 0, back: 1, off: 0, hopT: 0, spill: { t: 0 }, safeT: Math.max(m.safeT, .6) }); m.top = m.y; RH.stop = .08; RH.shake(clamp(hard * .06, .3, .8)); RH.audio.fx('pipe'); RH.audio.fx('boom'); RH.pow(['KLANG', 'CRAC', 'OUF', 'MUR'][(S().f.bumps = (S().f.bumps || 0) + 1) % 4], m.x, m.y + 1.4, m.z, 1); G.bits.burst({ x: m.x - nx * .6, y: m.y + .3, z: m.z - nz * .6 }, 12, { c: [.9, .8, .5], sp: 4, up: 3, s: .06, g: 9, life: .5 });
  if (hard > 11.2) { S().hp = (S().hp ?? RH.hpMax()) - 1; m.calmT = 0; RH.shock = .5; if (S().hp <= 0) { S().hp = 0; RH.downed({ x: m.x, z: m.z }, {}); } }
};

// ---- the bell. You ring it, or it rings itself when it thinks you should have
const ting = () => { for (const t of [0, 85, 260, 345]) setTimeout(() => RH.audio.fx('ping'), t); };
const ring = (b, W) => {
  if (b.bell > 0) return; b.bell = 1.6; ting(); if (++b.rung % 7 !== 4 || W.t < (W.answ || 0)) return;
  W.answ = W.t + 90; const a = me.face + (Math.random() < .5 ? 2.2 : -2.2), x = me.x + Math.sin(a) * 9, z = me.z + Math.cos(a) * 9, y = me.y; setTimeout(() => { if (RH.W !== W || RH.busy()) return; ting(); RH.pow('dring', x, y + 1.6, z, 0); if (!S().f.bikea) { S().f.bikea = 1; setTimeout(() => RH.W === W && !RH.busy() && RH.ui.toast('Ce n’était pas ta sonnette.', 2.6), 700); } }, 1500);
};
// anybody in front of you goes sideways, and has something to say about it
const SHOUT = ['HÉ !', 'GARE !', 'DOUCEMENT !', 'ATTENTION !', 'MON PIED !', 'TROTTOIR !', 'MOINS VITE !', 'ENCORE !'];
const clear = (m, b, W) => {
  const s = Math.sin(m.face), c = Math.cos(m.face), far = 2.2 + b.v * .55; let ahead = 0;
  const see = (n, fn) => { const dx = n.x - m.x, dz = n.z - m.z, f = dx * s + dz * c, l = dx * c - dz * s; if (Math.abs(n.y - m.y) < 1.6 && f > -.6 && f < far + 4 && Math.abs(l) < 1.5) fn(n, l < 0 ? -1 : 1, f, Math.abs(l)); };
  for (const n of W.npcs) if (n.on && n.J.body && n.J.root.visible && RH.talking !== n) see(n, (n, sd, f, l) => { ahead = 1; if (b.v < 2.6 || f > far || l > 1.05 || n.jump) return; n.jump = { t: 0, x: c * sd * 1.15, z: -s * sd * 1.15 }; (W.hops ||= []).push(n); RH.jolt(n.J, -3, sd * 7, sd * 3); RH.pow(SHOUT[(S().f.shouts = (S().f.shouts || 0) + 1) % SHOUT.length], n.x, n.y + 2, n.z, 0); RH.audio.fx('huh'); });
  for (const f of W.foes) if (f.J.body && !f.dead && f.state !== 'down' && !f.custom) see(f, (f, sd, d, l) => { if (d > 1 || l > .8 || b.v < 3 || f.shoved > W.t) return; f.shoved = W.t + 1; f.kx = (c * sd + s * .4) * 5; f.kz = (-s * sd + c * .4) * 5; f.stun = Math.max(f.stun || 0, .7); f.wind = 0; RH.jolt(f.J, 6, sd * 9, sd * 5); b.v *= .62; b.kick = sd * .5; RH.audio.fx('thump'); RH.pow('POUSSE', f.x, f.y + 1.9, f.z, 0); });
  if (ahead && b.v > 4) ring(b, W);
};
const hops = (W, dt) => { for (const n of [...W.hops]) { const j = n.jump, p = n.J.body.position, q = n.J.sh; j.t += dt; const u = sm(0, .2, j.t) * (1 - sm(1.5, 2.3, j.t)), sn = Math.sin(n.face), cs = Math.cos(n.face); p.x = (j.x * cs - j.z * sn) * u; p.z = (j.x * sn + j.z * cs) * u * 1.35; p.y = Math.sin(clamp(j.t / .28) * PI) * .3; if (q) { q.position.x = p.x; q.position.z = p.z / 1.35; } if (j.t > 2.3) { p.x = 0; n.jump = null; if (q) q.position.x = q.position.z = 0; W.hops.splice(W.hops.indexOf(n), 1); } } };

// ---- riding it
let held = 0, wired = 0; // the first time you get on, everything else learns to get you off
 const hands = () => { if (wired) return; wired = 1; for (const [o, l] of [[RH, ['talk', 'scene', 'go', 'downed', 'dana', 'inspect']], [RH.police, ['hide']], [me, ['onLadder', 'grab', 'up']]]) for (const k of l) { const f = o[k]; if (f) o[k] = function (...a) { if (me.bike) off(); return f.apply(this, a); }; } const gl = RH.glance; if (gl) RH.glance = async (...a) => me.bike && me.bike.v > 2 ? undefined : gl(...a); /* eyes on the road */ const h = document.querySelector('#hit'); if (h) h.addEventListener('pointerdown', () => { held = 1; }); for (const e of ['pointerup', 'pointercancel', 'blur']) addEventListener(e, () => { held = 0; }); };
const ride = (m, dt, W) => {
  const b = m.bike, I = RH.in, busy = RH.busy() || !!m.held, vw = W.view, hm = RH.hpMax(); RH.arms.tick(dt, W); b.t += dt; b.T += dt; b.bell -= dt; m.now = (m.now || 0) + dt; m.hopCd -= dt; m.hurt -= dt; m.safeT -= dt; m.ouch = (m.ouch || 0) - dt; m.comboT = 0; m.calmT = (m.calmT || 0) + dt; m.stick = null; m.wish = 0; m.cover = 0; if (m.calmT > 3 && (S().hp ?? hm) < hm && !busy && (m.regen = (m.regen || 0) + dt) > 2.4) { m.regen = 0; S().hp++; }
  // out of the rack, or up off the ground, and over it
  if (b.t < .34) { const u = sm(0, .34, b.t), f = b.from, q = b.to; m.x = lerp(f[0], q.x, u); m.y = lerp(f[1], q.y, u); m.z = lerp(f[2], q.z, u); m.face = f[3] + ang(f[3], q.face) * u; m.top = m.y; I.hit = I.hop = I.use = 0; return pose(m, b, dt, W); }
  if (I.use && !busy) { if (!(RH.near && b.v < 3.4)) I.use = 0; off(); return m.show(dt, W); }
  const ix = busy ? 0 : I.mx, iy = busy ? 0 : I.my, c0 = Math.cos(vw.yaw + vw.off), s0 = Math.sin(vw.yaw + vw.off), wx = ix * c0 + iy * s0, wz = -ix * s0 + iy * c0, il = Math.min(1, hyp(wx, wz)), slow = (RH.belief > .5 ? .55 : 1) * (W.waters ? RH.swim.wade(m, W) : 1), gnd = m.air < .05;
  if (I.hit) { I.hit = 0; if (!busy) { if (b.v < 1.2) ring(b, W); else { b.hb = .5; if (b.v > 5) RH.audio.fx('squeak'); } } } b.hb = Math.max(0, b.hb - (il > .12 || b.v < .3 ? dt : 0)); const hand = !busy && (b.hb > 0 || held && b.v > .2), e = il > .12 ? ang(m.face, Math.atan2(wx, wz)) : 0, back = Math.abs(e) > 2.25 && b.v > 4.5, brake = hand || back || busy;
  // it goes where it's pointing, and it can only be pointed so quickly
  const w1 = Math.min(3.4, 19 / Math.max(b.v, .1)) * (gnd ? 1 : .25); b.w = damp(b.w, il > .12 ? clamp(e * 5, -w1, w1) * sm(0, 1.2, b.v + il * 1.1) : 0, 9, dt); m.face += b.w * dt;
  const hill = -Math.sin(b.pitchG), VT = TOP * il * slow * (1 - .66 * clamp((Math.abs(e) - .3) / 1.3)) * clamp(1 - hill * 2.2, .42, 1.35); let push = 0;
  if (gnd) { if (brake) b.v -= (hand || back ? 14 : 9) * dt; else if (il > .12 && b.v < VT) { push = 1; b.v = Math.min(VT, b.v + (3 + 8.5 * (1 - b.v / TOP)) * dt); } else { push = il > .12 && b.v < VT + .4 ? 1 : 0; b.v -= (il > .12 ? 5 + 6 * clamp(Math.abs(e) - .4) : .95 + .07 * b.v) * dt * (push ? .1 : 1); } b.v = Math.max(0, b.v - hill * 6.5 * dt); }
  b.work = damp(b.work, push, push ? 12 : 6, dt); b.brk = damp(b.brk, brake && b.v > .4 ? 1 : 0, 12, dt); b.up = damp(b.up, !gnd || push && il > .6 && (b.v < TOP * .62 || hill > .12) ? 1 : 0, gnd ? 7 : 14, dt); b.foot = damp(b.foot, b.v < .7 && gnd && !push ? 1 : 0, 9, dt);
  if (push) b.ph += dt * (b.v * lerp(1.15, .82, b.v / TOP) + 1.2 * (1 - b.v / TOP)); else if (b.v > .6) b.ph += ang(b.ph, PI / 2) * Math.min(1, dt * 3.6); // pedals level, and it ticks
  if (!push && b.v > 3 && gnd && !brake && (b.tk = (b.tk || 0) + b.v * dt) > .55) { b.tk = 0; RH.audio.fx('key'); }
  if (brake && b.v > 2 && gnd && (b.sk = (b.sk || 0) + dt) > .035) { b.sk = 0; G.bits.burst({ x: m.x - Math.sin(m.face) * .5, y: m.y + .04, z: m.z - Math.cos(m.face) * .5 }, 2, { c: [.42, .44, .48], sp: 1.2, up: 1, s: .08, life: .35, vx: m.vx * .35, vz: m.vz * .35 }); }
  if (I.hop) { I.hop = 0; if (!busy && gnd && m.hopCd <= 0) { m.vy = 4.7; m.air = .1; m.top = m.y; m.hopCd = .35; b.sv = -3; RH.audio.fx('hop'); } }
  // forwards a bit at a time, the front wheel first
  const n = Math.max(1, Math.ceil(b.v * dt / .16)), prev = m.y, v0 = m.vy; if (m.air > 0) { m.vy = Math.max(-24, v0 - GR * dt); m.y += (v0 + m.vy) / 2 * dt; } m.hit = false;
  for (let i = 0; i < n; i++) {
    const s = Math.sin(m.face), c = Math.cos(m.face), d = b.v * dt / n; m.x += s * d; m.z += c * d; b.far += d;
    for (const [f, r] of [[.62, .17], [0, .26]]) {
      const p = { x: m.x + s * f, y: m.y, z: m.z + c * f }, x = p.x, z = p.z; W.push(p, r, 1.2, STEP); const dx = p.x - x, dz = p.z - z, l = hyp(dx, dz); if (l < 1e-5) continue; m.x += dx; m.z += dz; m.hit = true; const nx = dx / l, nz = dz / l, o = -(s * nx + c * nz) * b.v; if (o > 7) { crash(W, nx, nz, o); return m.show(dt, W); }
      if (o > .1) { const side = Math.sign(c * nx - s * nz) || 1; m.face += side * Math.min(.2, .02 + o * dt * .8); if (o > 2.5 && !(b.clonk > b.T)) { b.clonk = b.T + .4; RH.audio.fx('tock'); RH.jolt(m.J, 4, side * 3, 0); RH.shake(.15); } b.v = Math.max(0, b.v - o * (o > 2.5 ? .9 : .5)); }
    }
    if (m.air > 0) continue; const g = W.ground(m.x, m.y, m.z, .12, STEP), rise = g - m.y;
    if (rise > .055) { // one's a kerb. Two's stairs
      if (b.far - b.up0 < 1.25) { m.x -= s * (d + .12); m.z -= c * (d + .12); b.v = 0; b.dv++; RH.jolt(m.J, 6, 0, 0); RH.audio.fx('tock'); if (!S().f.bikes2) { S().f.bikes2 = 1; RH.ui.toast('Il ne monte pas les marches. Il faudrait descendre.', 3); } break; }
      b.up0 = b.far; b.dy -= rise; b.dv += 1.2 + b.v * .06; RH.audio.fx('tock'); b.v *= .93; m.y = g;
    } else if (rise > -.5) { if (rise < -.055) { b.dy -= rise; b.dv -= .8; b.tilt = -(b.tilt || 1); RH.jolt(m.J, 3 + b.v * .25, b.tilt * 2, 0); RH.audio.fx(rise < -.1 ? 'tock' : 'tick'); RH.shake(.06); b.v = Math.min(b.v, 8.5); } m.y = g; } else { m.air = .06; m.vy = 0; m.top = m.y; }
  }
  const s = Math.sin(m.face), c = Math.cos(m.face); m.vx = s * b.v; m.vz = c * b.v;
  if (m.air > 0) { const g = W.ground(m.x, Math.max(m.y, prev), m.z, .12, STEP); if (m.y <= g + .001 && m.vy <= 0) { const fell = (m.top ?? m.y) - g, v = -m.vy; m.y = g; m.air = 0; m.vy = 0; b.sv += clamp(v * .55, .8, 5); b.dv -= v * .12; RH.audio.fx('land'); if (fell > 2.9) { off({ fall: 1, stay: 1 }); m.top = m.y; m.land(v, fell, W); m.roll = null; m.spill = { t: .2 }; RH.pow('CRAC', m.x, m.y + 1.4, m.z, 1); return m.show(dt, W); } m.top = g; } else m.air += dt; } else { m.top = m.y; m.okT = (m.okT || 0) + dt; }
  if (W.waters) { const w = W.wet(m.x, m.z); if (m.air === 0 && (w === null || w < m.y + .05)) b.dry = { x: m.x - s * 1.1, y: m.y, z: m.z - c * 1.1 }; if (w !== null && m.y < w - .55) { const v = b.v; off({ at: b.dry }); m.vx = s * v * .7; m.vz = c * v * .7; m.top = m.y; m.air = .1; if (m.y < w - .8) RH.swim.into(m, W, Math.max(prev, w + .1)); return m.show(dt, W); } }
  if (m.air === 0 && m.okT > .6 && !W.def.noSafe) { m.okT = 0; W.safe = { x: m.x, y: m.y, z: m.z, face: m.face }; }
  if (m.y < (W.env.kill ?? -30)) { m.place(W.safe); RH.shock = .8; m.addOb(8); RH.audio.fx('grab'); return m.show(dt, W); }
  clear(m, b, W);
  if (W.env.rain && b.v > 3 && gnd && m.y < .3 && (b.wet = (b.wet || 0) + b.v * dt) > .5) { b.wet = 0; for (const f of [-.75, .4]) G.bits.burst({ x: m.x + s * f, y: m.y + .06, z: m.z + c * f }, 1, { c: [.36, .46, .58], sp: .8, up: 1.5 + b.v * .09, s: .045, g: 9, life: .35, vx: -s * b.v * .12, vz: -c * b.v * .12 }); }
  if (b.seat && b.v > 3 && (b.odd -= dt) < 0) { b.odd = 1e9; RH.ui.toast('C’est plus lourd à l’arrière que tout à l’heure.', 3); }
  pose(m, b, dt, W);
};
const pose = (m, b, dt, W) => {
  const J = m.J, r = R, gnd = m.air < .05, s = Math.sin(m.face), c = Math.cos(m.face), h = Math.min(dt, .034);
  // which way up the road is
  if (gnd) { const f = (k) => { const q = W.ground(m.x + s * k, m.y + .05, m.z + c * k, .04, STEP); return Math.abs(q - m.y) < .45 ? q : m.y; }; b.pitchG = damp(b.pitchG, Math.atan2(f(-.5) - f(.5), 1), 16, dt); } b.pitch = damp(b.pitch, (gnd ? b.pitchG : clamp(-m.vy * .07, -.34, .2)) + (b.v > 2 ? b.brk * .035 : 0), 14, dt);
  b.kick = damp(b.kick, 0, 5, dt); b.slide = damp(b.slide, b.brk * clamp((b.v - 2.5) / 5) * (b.w > .3 ? .5 : b.w < -.3 ? -.5 : .34), 7, dt); b.lean = damp(b.lean, -clamp(b.v * b.w / 24, -.56, .56) + b.foot * .13 + b.kick + b.slide * .28, 9, dt); b.look = damp(b.look, clamp(b.w * .45, -.7, .7), 6, dt); b.fly = damp(b.fly, gnd ? 0 : 1, 14, dt);
  b.st = damp(b.st, clamp(b.w * 1.05 / Math.max(b.v, 1.4), -.65, .65) - b.slide * .7 - (b.v < .3 ? b.foot * .18 : 0) + (1 - clamp(b.v / 3)) * b.work * .08 * Math.sin(b.ph), 14, dt);
  b.dv += (-260 * b.dy - 24 * b.dv) * h; b.dy = clamp(b.dy + b.dv * h, -.3, .3); b.sv += (-200 * b.sq - 20 * b.sv) * h; b.sq = clamp(b.sq + b.sv * h, -.05, .2);
  b.high = gnd ? 0 : clamp(m.y - W.ground(m.x, m.y + .1, m.z), 0, 6); if (!(b.brk > .5 && b.v > 1)) b.spin += b.v * dt / WR; r.wheel(b.spin); r.crank(b.ph); r.st.rotation.y = b.st; r.g.rotation.z = -Math.sin(b.ph) * .10 * b.up * b.work;
  J.root.visible = !m.hidden && !m.hideMe; J.root.position.set(m.x, m.y, m.z); J.root.rotation.y = m.face; sit(J, b, dt); m.scarf.step(dt, m, W);
};

// ---- everything else you do, you do on foot
const st0 = me.step, pl0 = me.place, sk0 = me.struck, getUp = () => { if (!me.spill) return; me.spill = null; if (me.pose === 'down') me.pose = null; if (me.held === 'bike') me.held = 0; };
me.step = function (dt, W) {
  if (this.bike) { if (this.bike.W !== W || W.def.fly || this.swim || this.lad || this.jump || this.leap || this.pose || this.hidden) off({ stay: 1 }); else return ride(this, dt, W); }
  const q = this.spill; if (q) { q.t += dt; if (q.d === undefined && q.t > .15 && this.air < .05) { q.d = 0; this.vx = this.vz = 0; this.back = 0; this.flip = undefined; this.pose = 'down'; this.held = 'bike'; RH.audio.fx('thump'); } if (q.d !== undefined && (q.d += dt) > .62 || q.t > 4 || this.swim) getUp(); }
  st0.call(this, dt, W);
};
me.place = function (s) { if (this.bike) off({ stay: 1, at: this.bike.W === RH.W && RH.W && this.y < -20 ? RH.W.safe : null }); getUp(); return pl0.call(this, s); };
me.struck = function (...a) { if (!this.bike) return sk0.apply(this, a); this.hopT = 0; const r = sk0.apply(this, a); if (r && this.bike) { off({ fall: 1, stay: 1 }); RH.audio.fx('pipe'); } return r; };

// ---- the words on the buttons, and the lamp
let was = 0, hit0 = null; const $ = (q) => document.querySelector(q), word = (q, s) => { const e = $(q); if (e && s !== null && e.textContent !== s) e.textContent = s; }, words = (on) => { const e = $('#hit'); if (!e || on === was) return; if (on) { hit0 = e.textContent; e.style.fontSize = ''; e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * .84 + 'px'; } else { word('#hit', hit0); e.style.fontSize = ''; } was = on; };
const ut = RH.ui.tick; RH.ui.tick = function (dt) {
  ut.call(this, dt); const b = me.bike, W = RH.W; if (!W) return; if (W.hops) hops(W, dt); mind(W, dt); if (!b) return; words(1); const play = !RH.busy(), u = $('#use'), n = RH.near && b.v < 3.4 ? RH.near.label : 'DESCENDRE'; word('#hit', b.v < 1.2 ? 'DRING' : 'FREIN'); word('#hop', 'SAUT'); if (u) { if (u.classList.contains('off') === play) u.classList.toggle('off', !play); word('#use', RH.in.touch ? n : 'E  ' + n); }
};
// they're only drawn when you're near enough to see them, and a wheel in the air goes on turning
let mt = 0; const mind = (W, dt) => {
  const q = (W.bikes || []).find(q => q.live); if (q && q.wound > .1) { q.wound *= Math.exp(-.9 * dt); q.spin += q.wound * dt; R.wheel(q.spin); } if ((mt -= dt) > 0) return; mt = .3; const e = G.cam.position; for (const k of racks(W)) { const d = hyp(k.x - e.x, k.z - e.z); k.m.visible = k.n > 0 && d < 78; k.m.castShadow = d < 26; } for (const o of W.bikes || []) o.m.visible = hyp(o.x - e.x, o.z - e.z) < 70;
};
const nt = RH.nite; RH.nite = (dt, W) => {
  if (nt) nt(dt, W); const m = me, b = m.bike; if (!b || !U.uTor || m.hidden) return; const a = m.face + b.st * .8 + b.slide, s = Math.sin(a), c = Math.cos(a), p = -.17 - b.pitch * .8, y = m.y + .92, x = m.x + s * .72, z = m.z + c * .72; U.uTor.value.set(x, y, z); U.uTorD.value.set(s * Math.cos(p), Math.sin(p), c * Math.cos(p)); U.uTorK.value.x = 4.4 * (1 - .45 * RH.belief); U.uTorK.value.w = 17; if ((b.sh = (b.sh ?? 1) + dt) > .028) { b.sh = 0; const l = U.uTorS.value; for (let i = 0; i < 9; i++) { const q = a + (4 - i) * .62 / 4; l[i] = 17 * W.ray({ x, y, z }, { x: x + Math.sin(q) * 17, y: y - .5, z: z + Math.cos(q) * 17 }, 0, true); } }
};

// ---- racks
const racks = (W) => W.racks ||= [];
RH.bikes = {
  off, get on() { return !!me.bike; }, 
  OLD: [[-16.5, 26.5, PI, 4], [39.5, 7, -PI / 2, 4], [-55.5, 38.5, 0, 4], [33.5, -41.5, PI, 4], [-66.5, -38, PI, 4], [72.5, -37.5, 0, 5]], LOOSE: [[-55, -10, 2.2, { seat: 1 }], [18.5, 38.2, 1.9, { warm: 1 }]],
  // how much further back the camera wants to be. It drifts round behind you, if you haven't touched it lately
  cam(v, m, dt) { const b = m.bike, k = clamp(b.v / TOP), a = ang(v.yaw, m.face + PI); if (!RH.shot && b.v > 1.5 && performance.now() - (RH.in.lookT || 0) > 1500 && !(RH.in.looks > 0) && RH.S.opt.swing !== false && Math.abs(a) < 2.4) { v.yaw += clamp(a * 1.7, -1.15, 1.15) * sm(1.5, 5, b.v) * dt; v.pitch = damp(v.pitch, .13, .7, dt); } return .8 + .9 * k; },
  leave(W, x, z, face = 0, o = {}) { return put(W, { x, y: W.ground(x, 3, z), z, face, found: 1, ...o }); },
  // C is what the district builders are handed (it has B, W and fl). They stand .62 apart, noses in
  rack(C, x, z, r = 0, n = 4) {
    const { B, W } = C, y = C.fl(x, z), L = (n - 1) * .62, sn = Math.sin(r), cs = Math.cos(r), P = (a, b) => [x + a * cs + b * sn, z - a * sn + b * cs], a0 = L / 2 + .3, A = L / 2 + .74, sol = []; B.push(x, y, z, r); B.box(0, 0, -.62, L + .7, .05, .34, IRON); B.rod([-a0, .42, -.62], [a0, .42, -.62], .03, STEEL, { n: 6 }); for (const s of [-1, 1]) B.rod([s * a0, 0, -.62], [s * a0, .42, -.62], .035, STEEL, { n: 6 });
    for (let i = 0; i < n; i++) { const a = i * .62 - L / 2; for (const s of [-1, 1]) B.rod([a + s * .045 + .02, .05, -.60], [a + s * .045 + .02, .50, -.62], .012, STEEL, { n: 4 }); B.box(a + .13, .40, -.585, .05, .05, .03, 0x7dffb0, { emi: 1.4 }); sol.push(B.solid(a - .16, 0, -.75, a + .16, .95, .72)); }
    // the post: it's lit, and it has a slot for buttons
    B.box(A, 0, -.6, .54, 1.75, .16, 0x24504c); ['VÉLOS', 'DE NUIT'].forEach((t, i) => B.text(t, A, 1.51 - i * .165, -.512, Math.min(.0165, .46 / B.measure(t)), 0x9ff2df, { emi: 1.9 })); B.box(A, .95, -.512, .34, .28, .01, CREAM, { emi: .25 }); B.rod([A - .10, 1.03, -.505], [A + .02, 1.14, -.505], .008, 0xe0503a, { n: 3 }); B.rod([A + .02, 1.14, -.505], [A + .11, 1.05, -.505], .008, 0xe0503a, { n: 3 }); B.box(A, .74, -.512, .10, .02, .012, 0x14110f); B.solid(A - .23, 0, -.70, A + .23, 1.75, -.5); B.pop();
    // they're all one piece until somebody takes the end one
    let one = 0; const m = W.part(b => { b.flat = 1; b.shut = 1; for (let i = 0; i < n; i++) { b.push(i * .62 - L / 2, 0, 0, PI, 1, 0, .035); parked(b); b.pop(); one ||= b.tris.length * 3; } }, G.matFlat); m.position.set(x, y, z); m.rotation.y = r; m.castShadow = m.receiveShadow = true;
    const [kx, kz] = P(0, .9), k = { x: kx, z: kz, n, max: n, m, set(q) { k.n = q; m.geometry.setDrawRange(0, one * q); m.visible = q > 0; sol.forEach((s, i) => { s.off = i >= q; }); } }; racks(W).push(k);
    W.door({ x: kx, y, z: kz, r: 1.45 + n * .18, label: 'PRENDRE UN VÉLO', when: () => !me.bike && k.n > 0 && !RH.carry, fn: () => {
      const s = S(), q = s.hire || 0, seat = q % 6 === 3, warm = q % 4 === 1; if (q) { if ((s.btn || 0) < 1) { RH.audio.fx('locked'); return RH.ui.toast('Un bouton la location. Tu n’en as pas.', 3); } RH.coins(-1); RH.audio.fx('coin'); } s.hire = q + 1; const [a, c] = P((k.n - 1) * .62 - L / 2, 1.35); k.set(k.n - 1); mount(W, { x: a, y: W.ground(a, y + .3, c), z: c, face: r, seat, said: !q ? 'Le premier est gratuit. Il sait que c’est ton premier.' : seat ? 'Celui-ci a un siège enfant. Quelqu’un l’a essuyé.' : warm ? 'Un bouton. La selle est tiède.' : 0 });
    } }); return k;
  }
};
// the old city
RH.CITY.D.push(function bikes(C) { for (const q of RH.bikes.OLD) RH.bikes.rack(C, ...q); const W = C.W; let d = 0; W.tick(() => { if (d) return; d = 1; for (const [x, z, f, o] of RH.bikes.LOOSE) RH.bikes.leave(W, x, z, f, { ...o }); }); });
})();
