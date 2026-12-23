// How everybody moves. A skeleton of nineteen bones in one skin, feet that stay where they're put, and fists that go where they're aimed.
(() => {
const T = THREE, { lerp, damp, clamp } = RH, PI = Math.PI, V3 = T.Vector3, Q4 = T.Quaternion, E = new T.Euler();
const BONES = RH.BONES = ['hips', 'chest', 'rib', 'neck', 'head', 'cL', 'cR', 'aL', 'aR', 'fL', 'fR', 'hL', 'hR', 'lL', 'lR', 'sL', 'sR', 'tL', 'tR'];
const sm = RH.sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

// ---- a somersault, start to finish: off one foot with both arms thrown up, into a ball, open again in time for the ground.
// Whatever's spinning keeps its spin, so it goes round slowly long and quickly small. How far round you are comes out of that.
const tuck = (u) => sm(.05, .30, u) * (1 - sm(.62, .90, u));
const TURN = (() => { const n = 80, a = [0]; for (let i = 0; i < n; i++) { const u = (i + .5) / n; a.push(a[i] + (1 - sm(.93, 1, u)) / (1 + 2.6 * (1 - tuck(u)))); } return a.map(v => v / a[n]); })();
RH.turned = (u) => { const q = clamp(u) * 80, i = Math.min(79, Math.floor(q)); return lerp(TURN[i], TURN[i + 1], q - i); };
const OFF = { chest: [-.04, 0, 0], rib: [-.12, 0, 0], neck: [0, 0, 0], head: [-.12, 0, 0], aL: [-2.6, 0, -.24], aR: [-2.6, 0, .24], fL: [-.4, 0, 0], fR: [-.4, 0, 0], lL: [.4, 0, 0], lR: [-.9, 0, 0], sL: [.2, 0, 0], sR: [1.3, 0, 0], tL: [.7, 0, 0], tR: [.3, 0, 0] };
const BALL = { chest: [.42, 0, 0], rib: [.46, 0, 0], neck: [.35, 0, 0], head: [.35, 0, 0], aL: [-.05, 0, -.40], aR: [-.05, 0, .40], fL: [-1.72, 0, .3], fR: [-1.72, 0, -.3], lL: [-1.98, 0, -.08], lR: [-1.92, 0, .08], sL: [2.35, 0, 0], sR: [2.3, 0, 0], tL: [.5, 0, 0], tR: [.5, 0, 0] };
const OPEN = { chest: [.12, 0, 0], rib: [.12, 0, 0], neck: [.1, 0, 0], head: [.05, 0, 0], aL: [-1.0, 0, -.8], aR: [-1.0, 0, .8], fL: [-.4, 0, 0], fR: [-.4, 0, 0], lL: [-.62, 0, -.04], lR: [-.38, 0, .04], sL: [.6, 0, 0], sR: [.5, 0, 0], tL: [.1, 0, 0], tR: [.1, 0, 0] };
const mix = (p, A, B, k) => { for (const n in A) p[n] = [0, 1, 2].map(i => lerp(A[n][i], B[n][i], k)); };

// ---- fighting. Where everything is at each beat of a blow: d hips (across, down, forward), h hips turned, c spine, r ribs (nod, turn, tip), n head,
// L and R the fists (across, up from the shoulder, forward), pl and pr where the elbows point, fl and fr the feet (across, forward, off the floor, toes down), g the wrist
const GU = { d: [0, -.085, 0], h: [0, .42, 0], c: [.14, .06, 0], r: [.12, .06, 0], n: [-.12, -.5, 0], L: [-.09, .02, .37], R: [.13, -.05, .24], pl: [-.5, -1, 0], pr: [.5, -1, 0], fl: [-.13, .25, 0, 0], fr: [.15, -.24, .035, .4], g: .5 };
const M = {
  jabL: [
    { h: [0, .3, 0], r: [.12, -.14, 0], L: [-.12, -.03, .26] },
    { d: [0, -.10, .11], h: [0, .72, 0], r: [.14, .34, 0], n: [-.14, -.95, 0], L: [-.01, .04, 1.05], R: [.12, .0, .34], fl: [-.12, .38, 0, 0], fr: [.15, -.2, .06, .7] }],
  jabR: [
    { h: [0, .62, 0], r: [.1, .26, 0], n: [-.1, -.8, 0], R: [.22, -.02, .08] },
    { d: [0, -.12, .17], h: [0, -.34, 0], c: [.18, -.1, 0], r: [.16, -.44, 0], n: [-.16, .8, 0], R: [.01, .05, 1.12], L: [-.13, .0, .42], fl: [-.13, .34, 0, 0], fr: [.17, -.17, .08, .95] }],
  hookL: [
    { d: [0, -.13, 0], h: [0, .02, 0], r: [.14, -.34, .05], n: [-.12, .2, 0], L: [-.40, -.06, .16], pl: [-1, -.2, -.2] },
    { d: [.02, -.1, .10], h: [0, .92, 0], r: [.12, .6, -.06], n: [-.12, -1.2, 0], L: [.10, .06, .74], pl: [-1, .15, 0], R: [.14, .0, .30], fl: [-.12, .26, .05, .7] }],
  upR: [
    { d: [.03, -.24, 0], h: [0, .62, 0], c: [.3, .1, 0], r: [.2, .2, 0], n: [-.3, -.7, 0], R: [.2, -.5, .12], pr: [.3, -.4, -1] },
    { d: [0, -.02, .12], h: [0, -.3, 0], c: [-.06, -.1, 0], r: [-.14, -.34, 0], n: [.05, .6, 0], R: [.03, .30, .60], pr: [.2, -1, .2], L: [-.13, -.04, .34], fr: [.16, -.16, .09, 1] }],
  kick: [
    { d: [-.05, -.03, 0], h: [-.1, .1, 0], c: [.05, 0, 0], fl: [-.09, .02, 0, 0], fr: [.09, .2, .55, .9], L: [-.16, .04, .34], R: [.2, -.02, .2] },
    { d: [-.06, -.02, .04], h: [-.42, -.16, .06], c: [-.12, 0, 0], r: [.14, -.1, 0], n: [.2, .2, 0], fl: [-.09, .02, 0, 0], fr: [.02, .84, .86, -1.25], L: [-.4, -.02, .24], R: [.42, -.3, -.12], pr: [1, 0, -.5] }],
  swingR: [
    { d: [.05, -.12, -.07], h: [0, .98, 0], r: [.06, .52, 0], n: [-.06, -1.3, 0], R: [.42, .03, -.12], two: 1, g: .55, fl: [-.12, .3, .05, 0], fr: [.18, -.22, 0, 0] },
    { d: [0, -.12, .12], h: [0, .05, 0], r: [.14, -.12, 0], n: [-.14, .1, 0], R: [.16, -.10, 1.02], two: 1, g: 1.4, fl: [-.13, .36, 0, 0], fr: [.18, -.2, .05, .6] },
    { d: [-.04, -.11, .12], h: [0, -.55, 0], r: [.14, -.56, 0], n: [-.12, .9, 0], R: [-.48, -.10, .66], two: 1, g: 1.2, fl: [-.13, .36, 0, 0], fr: [.18, -.16, .09, 1] }],
  swingL: [
    { d: [-.04, -.12, -.04], h: [0, -.5, 0], r: [.08, -.6, 0], n: [-.08, .9, 0], R: [-.36, .06, .16], two: 1, g: .5, fl: [-.13, .3, 0, 0], fr: [.18, -.18, .08, .8] },
    { d: [0, -.12, .12], h: [0, .12, 0], r: [.14, .06, 0], n: [-.14, -.1, 0], R: [.04, -.10, 1.02], two: 1, g: 1.4, fl: [-.13, .36, 0, 0], fr: [.18, -.2, 0, .2] },
    { d: [.04, -.1, .08], h: [0, .85, 0], r: [.1, .55, 0], n: [-.1, -1.1, 0], R: [.72, -.06, .42], two: 1, g: 1.1, fl: [-.13, .34, .03, .4], fr: [.18, -.22, 0, 0] }],
  over: [
    { d: [0, -.02, -.05], h: [-.06, .3, 0], c: [-.16, 0, 0], r: [-.2, .1, 0], n: [.16, -.3, 0], R: [.13, .46, -.02], L: [-.07, .44, -.02], pr: [.7, -.2, .6], pl: [-.7, -.2, .6], g: .1, fl: [-.12, .26, .06, 0], fr: [.15, -.22, 0, 0] },
    { d: [0, -.22, .15], h: [.22, 0, 0], c: [.34, 0, 0], r: [.26, -.1, 0], n: [-.45, 0, 0], R: [.03, -.46, .98], two: 1, g: 1.3, fl: [-.13, .38, 0, 0], fr: [.17, -.24, .07, .9] }],
  stab: [
    { d: [.03, -.14, -.05], h: [0, .85, 0], r: [.1, .3, 0], n: [-.1, -1.05, 0], R: [.26, -.2, -.1], pr: [.4, -.3, -1], g: 1.5 },
    { d: [0, -.17, .22], h: [0, -.32, 0], c: [.24, -.08, 0], r: [.14, -.4, 0], n: [-.25, .75, 0], R: [.02, -.10, 1.22], L: [-.34, -.10, .10], g: 1.5, fl: [-.13, .46, 0, 0], fr: [.17, -.26, .08, 1] }]
};
M.cutR = [
  { ...M.swingR[0], d: [.02, -.1, -.02], h: [0, .75, 0], n: [-.06, -1.05, 0], R: [.38, .16, .02], two: 0, g: .9 },
  { ...M.swingR[1], two: 0, L: [-.2, .02, .22] },
  { ...M.swingR[2], h: [0, -.36, 0], n: [-.12, .7, 0], R: [-.40, -.30, .74], two: 0, L: [-.3, 0, .2] }];
M.cutL = [
  { ...M.swingL[0], h: [0, -.25, 0], n: [-.08, .7, 0], R: [-.24, .14, .24], two: 0, g: .9, L: [-.28, 0, .14] },
  { ...M.swingL[1], two: 0, L: [-.22, .02, .2] },
  { ...M.swingL[2], h: [0, .6, 0], n: [-.1, -.9, 0], R: [.68, -.24, .5], two: 0, L: [-.16, .02, .28] }];
const full = {}, KEY = Object.keys(GU);
for (const k in M) full[k] = M[k].map(q => { const o = {}; for (const n of KEY) o[n] = q[n] ?? GU[n]; o.two = q.two || 0; return o; });
GU.two = 0;
const between = (A, B, k) => { const o = {}; for (const n of KEY) o[n] = typeof A[n] === 'number' ? lerp(A[n], B[n], k) : A[n].map((v, i) => lerp(v, B[n][i], k)); o.two = lerp(A.two, B.two, k); return o; };
// u: how far through; h: when it lands. Drawn back slowly, thrown fast, held for a blink, and back to where it started
const blow = (kind, u, h) => {
  const l = full[kind] || full.jabR, w = h * .56, hold = h * .74, n = l.length, x = l[1], z = l[n - 1], e = n > 2 ? h + .16 : h + .13;
  if (u < w) return between(GU, l[0], sm(0, w, u));
  if (u < hold) return l[0];
  if (u < h) { const k = (u - hold) / (h - hold); return between(l[0], x, k * k * (1.6 - .6 * k)); }
  if (u < e) return n > 2 ? between(x, z, 1 - (1 - (u - h) / (e - h)) ** 2) : x;
  return between(z, GU, sm(e, 1, u));
};
// a knock: a = nodded, b = turned, c = tipped. The body gives and comes back
RH.jolt = (J, a, b = 0, c = 0) => { const s = J.sv ||= [0, 0, 0]; J.so ||= [0, 0, 0]; s[0] += a; s[1] += b; s[2] += c; };

// ---- two bones and a hinge: get the far end to a point, bending towards the pole. s: 1 bends like an elbow, -1 like a knee
const a1 = new V3(), a2 = new V3(), a3 = new V3(), a4 = new V3(), v1 = new V3(), v2 = new V3(), m4 = new T.Matrix4(), q1 = new Q4(), q2 = new Q4(), q3 = new Q4(), q4 = new Q4(), q5 = new Q4(), qa = new Q4(), qb = new Q4();
const reach = (out, l, tx, ty, tz, px, py, pz, s) => {
  const len = Math.hypot(tx, ty, tz) || 1e-4, D = clamp(len, l * .32, l * 1.996), e = Math.acos(clamp(D * D / (2 * l * l) - 1, -1, 1)), n = a1.set(tx / len, ty / len, tz / len);
  const k = a2.set(px, py, pz).addScaledVector(n, -(px * n.x + py * n.y + pz * n.z)); if (k.lengthSq() < 1e-6) k.set(0, 0, -s).addScaledVector(n, s * n.z); k.normalize();
  const x = a3.crossVectors(n, k).multiplyScalar(s), c = Math.cos(e / 2), z = Math.sin(e / 2); // both bones are the same length, so the hinge sits half way
  m4.set(x.x, -n.x * c - k.x * z, s * (n.x * z - k.x * c), 0, x.y, -n.y * c - k.y * z, s * (n.y * z - k.y * c), 0, x.z, -n.z * c - k.z * z, s * (n.z * z - k.z * c), 0, 0, 0, 0, 1);
  out.setFromRotationMatrix(m4); return -s * e;
};

// ---- the feet: down at the heel, over the top of it, off at the toe, through and round again. While one's down it doesn't move
const gait = (J, mx, mz, dt, leg, W, run) => {
  const sp = Math.hypot(mx, mz), P = lerp(1.12, .60, Math.pow(clamp(sp / 5.2), .75)), S = Math.min(sp * P * .62, leg * (1.36 + .42 * run)), D = clamp(S / (sp * P), .16, .64), ux = mx / sp, uz = mz / sp, F = [];
  J.gp = ((J.gp || 0) + dt / P) % 1;
  for (let i = 0; i < 2; i++) {
    const q = (J.gp + i * .5) % 1, sd = i ? 1 : -1; let a, y = 0, pit;
    if (q < D) { const u = q / D; a = lerp(.47, -.53, u) * S; pit = -.28 * (1 - sm(0, .22, u)) * uz + sm(.58, 1, u) * (.55 + .35 * run); y = Math.sin(Math.max(0, pit)) * .125; }
    else { const u = (q - D) / (1 - D), h = lerp(.075, .34, run) * (1 - .35 * (1 - Math.abs(uz))); a = lerp(-.53, .47, u * u * (3 - 2 * u)) * S; y = h * Math.sin(PI * Math.pow(u, .82)) + .06 * run * (1 - u) + (1 - u) ** 3 * .07; pit = lerp(.9 * (.6 + .4 * run), -.28 * uz, sm(.12, .95, u)); }
    F.push([sd * lerp(W * .22 + .012, .055, run * Math.abs(uz)) + ux * a, y, uz * a, pit, sd * .08]);
  }
  return { F, q: J.gp, D, ux, uz };
};

RH.pose = (J, st, t, dt) => {
  if (J.far && J.k0 === st.k) { J.ad = (J.ad || 0) + dt; if ((J.an = (J.an || 0) + 1) % 3) return; dt = J.ad; } J.ad = 0; // a long way off, every third picture will do
  if (J.mask) RH.masks(J, dt);
  const k = st.k, so = J.so ||= [0, 0, 0], sv = J.sv ||= [0, 0, 0];
  if (J.k0 !== k) { J.tk = 0; if (k === 'hurt' && Math.abs(sv[0]) + Math.abs(sv[1]) < 1) RH.jolt(J, -7, 4, 1); J.k0 = k; } J.tk = (J.tk || 0) + dt;
  const d = J.d, W = d.wide, wk = W / .37, leg = d.leg, tr = d.tor, T_ = t + J.ph, Y0 = J.hipY + tr * .86, ar = d.arm * 2 / .72, X = W * .22 + .018, br = Math.sin(T_ * 1.75), p = {}; for (const n of BONES) p[n] = [0, 0, 0];
  let dx = 0, dy = 0, dz = 0, HL = null, HR = null, PL = [-.45, -.8, -.6], PR = [.45, -.8, -.6], F = null, rate = 14, grip = .15, fist = 0, mv = st.mv; const slow = Math.sin(T_ * .37), sw = slow * (1.4 - .4 * slow * slow);
  if (!mv) { const v = k === 'run' ? st.v * 5.5 : k === 'watch' || k === 'walk' ? (st.v || 0) * 2 : 0; mv = [0, v]; }
  const mx = mv[0] / d.s, mz = mv[1] / d.s, sp = Math.hypot(mx, mz);
  // standing about: the weight goes from one leg to the other, the chest fills and empties, nobody's ever quite still
  p.rib = [.02 + br * .022, 0, 0]; p.chest = [.02, 0, 0]; p.neck = [.08, 0, 0]; p.head = [-.10 - br * .012, Math.sin(T_ * .43) * .16, 0]; p.cL = [0, 0, -br * .014]; p.cR = [0, 0, br * .014];
  p.aL = [.07, 0, -.13]; p.aR = [.07, 0, .13]; p.fL = [-.26, 0, .06]; p.fR = [-.26, 0, -.06]; p.hL = [-.12, 0, .06]; p.hR = [-.12, 0, -.06];
  F = [[-X, 0, .03, 0, -.16], [X, 0, -.025, 0, .20]]; dx = sw * .022; dy = -.012 + br * .003; p.hips = [0, sw * .03, -sw * .035]; p.chest[2] = sw * .04; p.rib[2] = sw * .012;
  const loco = sp > .22 && (k === 'run' || k === 'walk' || k === 'watch' || k === 'fight' || k === 'hurt');
  if (loco) {
    const run = sm(2.1, 4.4, sp) * (k === 'fight' || k === 'hurt' ? .35 : 1), g = gait(J, mx, mz, dt, leg, W, run), c = Math.cos(g.q * PI * 2), b = Math.cos((g.q - g.D / 2) * PI * 4), f = g.uz, am = sm(.2, 1.4, sp);
    F = g.F; dx = -Math.cos((g.q - g.D / 2) * PI * 2) * .022 * (1 - run) * am; dy = lerp(-.022 + b * .016 * am, -.065 - b * .042, run); dz = 0; rate = 40;
    p.hips = [.03 * run * f, (.08 + .07 * run) * c * f * am, Math.sin(g.q * PI * 2) * .045 * am]; p.chest = [(.03 + .10 * run) * f, -.05 * c * f, -p.hips[2] * .8 - g.ux * .05 * run]; p.rib = [.03 + .09 * run * f, -(.13 + .16 * run) * c * f * am, 0]; p.neck = [.04, 0, 0]; p.head = [-.07 - .15 * run * f, .06 * c * f, 0];
    if (k !== 'fight') { const A = lerp(.34, .78, run) * am * (k === 'watch' && !run ? .7 : 1), el = lerp(.28, 1.62, run); p.aL = [A * c * f + .04 - .10 * run, 0, -.12 - .04 * run]; p.aR = [-A * c * f + .04 - .10 * run, 0, .12 + .04 * run]; p.fL = [-el + .32 * c * f * am, 0, .22 * run]; p.fR = [-el - .32 * c * f * am, 0, -.22 * run]; p.cL = [0, -.12 * c * run, 0]; p.cR = [0, -.12 * c * run, 0]; fist = run * .6; }
  }
  const sx = st.sx || 0, sz = st.sz || 0;
  const C = k === 'atk' ? blow(st.m.k, st.u, st.hit ?? (st.foe ? .62 : .38)) : k === 'fight' || (st.guard && k === 'idle') ? GU : k === 'block' ? { ...GU, d: [0, -.13, -.04], c: [.2, 0, 0], r: [.2, .1, 0], n: [.1, -.3, 0], L: [-.10, .10, .26], R: [.10, .09, .24] }
    : k === 'dodge' ? { ...GU, d: [sx * .10, -.24, sz * .08], c: [.28, 0, -sx * .22], r: [.2, 0, -sx * .2], fl: [-.24, .16, 0, 0], fr: [.26, -.12, .04, .5] } : null;
  if (C) {
    const bo = k === 'atk' ? 0 : Math.sin(T_ * 6.3) * .011, big = st.tool && !/knife|phone|fuse/.test(st.tool);
    if (!loco) { [dx, dy, dz] = C.d; F = [[C.fl[0] * wk, C.fl[2], C.fl[1], C.fl[3], -.1], [C.fr[0] * wk, C.fr[2], C.fr[1], C.fr[3], .55]]; p.hips = [...C.h]; } else { dy -= .05; p.hips[1] += C.h[1] * .6; }
    dy += bo; p.chest = [...C.c]; p.rib = [...C.r]; p.neck = [C.n[0] * .4, C.n[1] * .4, 0]; p.head = [C.n[0] * .6, C.n[1] * .6 + (loco ? .1 : 0), 0];
    HL = [C.L[0] * wk, Y0 + C.L[1] + bo * 1.5 + dy * .55, C.L[2] * ar]; HR = [C.R[0] * wk, Y0 + C.R[1] - bo + dy * .55, C.R[2] * ar]; PL = C.pl; PR = C.pr; grip = C.g; fist = 1; rate = k === 'atk' ? 60 : 20;
    if (big && k !== 'atk') { HR = [.20, Y0 - .10 + bo, .20 * ar]; HL = [.08, Y0 - .16 + bo, .27 * ar]; grip = -.15; }
    if (big && C.two > .01) { const u = C.two; HL = [lerp(HL[0], HR[0] - .09, u), lerp(HL[1], HR[1] - .07, u), lerp(HL[2], HR[2] - .02, u)]; }
    if (st.tool === 'knife' && k !== 'atk') { HR = [.20, Y0 - .16 + bo, .32 * ar]; grip = 1.0; }
  } else if (st.tool && st.tool !== 'fuse' && st.tool !== 'phone' && (k === 'idle' || k === 'run' || k === 'walk')) { p.aR = k === 'run' ? [-.30 + p.aR[0] * .3, 0, .2] : [-.22, 0, .18]; p.fR = [st.tool === 'knife' ? -1.1 : -1.8, 0, -.1]; fist = 1; }
  if (st.tool === 'fuse' && k !== 'atk') { p.aR = [-.9, 0, .1]; p.fR = [-1.3, 0, 0]; }

  dy += Math.min(0, st.gl || 0, st.gr || 0);
  // ---- off the ground
  const ball = k === 'roll' ? sm(0, .2, st.u) * (1 - sm(.74, 1, st.u)) : st.flip !== undefined ? tuck(st.flip) : 0, still = () => { F = null; dx = dy = dz = 0; p.hips = [0, 0, 0]; };
  if (k === 'hop') { mix(p, st.flip < .45 && !st.back ? OFF : OPEN, BALL, ball); rate = 44; still(); }
  if (k === 'roll') { mix(p, OPEN, BALL, ball); p.rib[0] += .15 * ball; p.head[0] += .2 * ball; p.neck[0] += .1 * ball; rate = 44; still(); }
  if (k === 'air') {
    const w = sm(-2, 4, st.jy), f = sm(11, 17, -st.jy), a = Math.sin(t * 9), b = Math.cos(t * 9); still(); rate = 16;
    p.lL = [lerp(-.6, .42, w) + f * .5 * a, 0, -.05]; p.lR = [lerp(-.3, -1.15, w) - f * .5 * a, 0, .05]; p.sL = [lerp(.8, .5, w), 0, 0]; p.sR = [lerp(.55, 1.4, w), 0, 0]; p.tL = [lerp(.05, .55, w), 0, 0]; p.tR = [...p.tL];
    p.aL = [lerp(-.6, -1.75, w) + f * .7 * b, 0, lerp(-.95, -.25, w) - f * (.6 + .3 * a)]; p.aR = [lerp(-.6, .55, w) - f * .7 * b, 0, lerp(.95, .3, w) + f * (.6 - .3 * a)]; p.fL = [lerp(-.35, -.7, w), 0, 0]; p.fR = [lerp(-.35, -1.1, w), 0, 0]; p.chest = [.08, 0, 0]; p.rib = [.08, w * .18, 0]; p.head = [lerp(.1, -.1, w), 0, 0];
  }
  if (k === 'fall') { still(); const a = Math.sin(t * 5 + J.ph); p.lL = [-.55 + .15 * a, 0, -.2]; p.lR = [.1 - .15 * a, 0, .2]; p.sL = [.9, 0, 0]; p.sR = [.7, 0, 0]; p.aL = [-.5, 0, -1.7 + .15 * a]; p.aR = [-.5, 0, 1.7 + .15 * a]; p.fL = [-.4, 0, 0]; p.fR = [-.4, 0, 0]; p.chest = [-.08, 0, 0]; p.rib = [-.1, 0, 0]; }
  if (k === 'bar') {
    const w = st.w, q = st.knees || 0; still(); HL = [-.19, 2.12, .02]; HR = [.19, 2.12, .02]; PL = [-1, 0, .4]; PR = [1, 0, .4]; p.cL = [0, 0, -.35]; p.cR = [0, 0, .35]; p.chest = [lerp(-.1, .16, w), 0, 0]; p.rib = [lerp(-.14, .1, w), 0, 0]; p.head = [lerp(-.2, .25, w), 0, 0];
    p.lL = [lerp(.42, -.95, w) - q * 1.1, 0, 0]; p.lR = [lerp(.3, -.8, w) - q * 1.1, 0, 0]; p.sL = [lerp(.7, .35, w) + q * 1.6, 0, 0]; p.sR = [lerp(.85, .4, w) + q * 1.6, 0, 0]; p.tL = [.5, 0, 0]; p.tR = [.5, 0, 0]; fist = 1; rate = 26;
  }
  if (k === 'zip') { still(); HR = [.10, 2.12, .05]; PR = [1, 0, .4]; p.cR = [0, 0, .4]; p.aL = [.5, 0, -.6]; p.fL = [-.5, 0, 0]; p.lL = [.45 + .1 * br, 0, -.05]; p.lR = [.1, 0, .05]; p.sL = [.9, 0, 0]; p.sR = [.6, 0, 0]; p.tL = [.5, 0, 0]; p.tR = [.5, 0, 0]; p.rib = [.05, .1, .14]; p.head = [-.2, 0, 0]; fist = 1; rate = 24; }
  if (k === 'mantle') { // hands stay on the edge while the rest of you comes up past them
    const u = st.u || 0, h = st.edge ? st.edge[0] : lerp(2, 0, u), z = st.edge ? st.edge[1] : .3, low = h > Y0 ? -1 : .2, c = sm(.25, .7, u), e = sm(.8, 1, u); still(); rate = 34; if (u < .86) { HL = [-.2, h + .05, z]; HR = [.2, h + .05, z]; PL = [-.8, low, -.6]; PR = [.8, low, -.6]; }
    p.lL = [lerp(lerp(.1, -1.9, c), -.7, e), 0, -.1]; p.sL = [lerp(lerp(.4, 2.0, c), 1.1, e), 0, 0]; p.lR = [lerp(-.5, -.3, c), 0, .05]; p.sR = [lerp(1.0, .7, c), 0, 0]; p.tR = [.5, 0, 0]; p.chest = [.14 + .3 * c, 0, 0]; p.rib = [.1 + .16 * c, 0, 0]; p.head = [-.35, 0, 0];
  }
  if (k === 'ladder') { const y = st.y || 0, up = (o, h) => Math.floor((y + o) / .6) * .6 + h - y; dx = Math.sin(y * 5.2) * .03; dy = -.05; dz = -.12; p.hips = [0, 0, Math.sin(y * 5.2) * .06]; HL = [-.2, up(1.32, .6) + .1, .36]; HR = [.2, up(1.62, .3) + .1, .36]; PL = [-.9, -.7, -.3]; PR = [.9, -.7, -.3]; F = [[-.13, up(.30, .3), .27, -.1, -.1], [.13, up(0, .6), .27, -.1, .1]]; p.chest = [.06, 0, 0]; p.head = [-.3, 0, 0]; fist = 1; rate = 16; }
  if (k === 'skid') { F = [[-.1, 0, .42, -.35, 0], [.13, 0, -.16, 0, .7]]; dy = -.13; dz = -.10; p.hips = [-.1, -.35, 0]; p.chest = [-.04, .1, 0]; p.rib = [.05, .25, 0]; p.aL = [-.6, 0, -.7]; p.aR = [.35, 0, .75]; p.fL = [-.5, 0, 0]; p.fR = [-.5, 0, 0]; p.head = [.05, .1, 0]; rate = 26; }
  if (k === 'hurt') { p.aL = [-.45, 0, -.42]; p.aR = [-.3, 0, .46]; p.fL = [-.95, 0, .2]; p.fR = [-.8, 0, -.2]; if (!loco) { F = [[-X - .03, 0, .12, 0, -.2], [X + .05, 0, -.18, .1, .4]]; dy = -.06; } p.chest = [.10, 0, 0]; p.rib = [.08, 0, 0]; rate = 30; }
  if (k === 'down') { // limbs lag behind a falling body and settle when it does
    still(); const w = st.tip !== undefined ? clamp(st.tipv / 5, -1, 1) : 0, g = 1 - sm(0, .6, Math.abs(w)); p.aL = [-.5 - 1.5 * w, 0, -1.15 - .2 * g]; p.aR = [-.3 - 1.6 * w, 0, 1.05 + .3 * g]; p.fL = [-.45, 0, .2]; p.fR = [-.7, 0, -.2]; p.lL = [-.55 - .5 * w, 0, -.18]; p.lR = [-.12 - .35 * w, 0, .2]; p.sL = [.95, 0, 0]; p.sR = [.3, 0, 0]; p.tL = [.4, 0, 0]; p.tR = [.4, 0, 0]; p.chest = [-.05 + .2 * w, 0, 0]; p.rib = [-.08 + .2 * w, .1, 0]; p.head = [-.2 + .5 * w, .3 * g, .1]; rate = 24;
  }
  if (k === 'rise') { const u = st.u, a = sm(0, .45, u) * (1 - sm(.45, 1, u)); still(); p.lL = [-1.5 * a - .1, 0, -.1]; p.sL = [1.9 * a + .1, 0, 0]; p.lR = [-.9 * a, 0, .1]; p.sR = [1.8 * a + .1, 0, 0]; p.chest = [.5 * a, .2 * a, 0]; p.rib = [.4 * a, 0, 0]; p.aR = [.5 * a, 0, .5]; p.aL = [-.8 * a, 0, -.25]; p.fL = [-.6, 0, 0]; p.fR = [-.3, 0, 0]; rate = 20; }

  // ---- in the water. Over arm and round, one side and then the other, and you roll with it
  const wet = k === 'crawl' || k === 'under' || k === 'tread';
  if (k === 'dive') { const w = sm(5, -1, st.jy); still(); rate = 16; p.tL = [.9, 0, 0]; p.tR = [.9, 0, 0]; p.aL = [lerp(-1.3, -3.02, w), 0, lerp(-1.1, -.04, w)]; p.aR = [lerp(-1.3, -3.02, w), 0, lerp(1.1, .04, w)]; p.fL = [-.12, 0, 0]; p.fR = [-.12, 0, 0]; p.chest = [lerp(-.16, .10, w), 0, 0]; p.rib = [lerp(-.2, .06, w), 0, 0]; p.neck = [lerp(-.2, .1, w), 0, 0]; p.head = [lerp(-.3, .12, w), 0, 0]; p.lL = [.06, 0, -.02]; p.lR = [.06, 0, .02]; p.sL = [.05, 0, 0]; p.sR = [.05, 0, 0]; }
  if (wet) {
    const ph = st.ph ?? T_ * .9; still(); rate = 24; fist = 0; p.tL = [.85, 0, 0]; p.tR = [.85, 0, 0];
    if (k === 'crawl') {
      const s = Math.sin(ph * PI * 2), arm = (q) => { q = ((q % 1) + 1) % 1; const u = q < .56 ? .5 * q / .56 : .5 + .5 * (q - .56) / .44, a = -PI + u * PI * 2, up = q < .56 ? 0 : Math.sin(PI * (q - .56) / .44), pull = q < .56 ? Math.sin(PI * q / .56) : 0; return [a, up, pull]; }, [ra, ru, rp] = arm(ph), [la, lu, lp] = arm(ph + .5), kick = Math.sin(ph * PI * 6);
      p.aR = [ra, 0, .12 + .62 * ru]; p.aL = [la, 0, -.12 - .62 * lu]; p.fR = [-.12 - .75 * rp - 1.15 * ru, 0, 0]; p.fL = [-.12 - .75 * lp - 1.15 * lu, 0, 0]; p.cR = [0, 0, -.25 * Math.max(0, Math.cos(ph * PI * 2))]; p.cL = [0, 0, .25 * Math.max(0, -Math.cos(ph * PI * 2))];
      p.hips = [0, -.20 * s, 0]; p.chest = [-.05, -.16 * s, 0]; p.rib = [-.06, -.20 * s, 0]; p.neck = [-.30, .10 * s, 0]; p.head = [-.42, (Math.floor(ph) % 2 ? .75 : .18) * Math.max(0, -s) + .16 * s, 0];
      p.lL = [-.02 + .24 * kick, 0, -.04]; p.lR = [-.02 - .24 * kick, 0, .04]; p.sL = [.24 - .18 * kick, 0, 0]; p.sR = [.24 + .18 * kick, 0, 0]; rate = 34;
    } else if (k === 'under') {
      const u = ((ph % 1) + 1) % 1, sw2 = sm(.05, .42, u) * (1 - sm(.62, .92, u)), tuck2 = sm(.42, .66, u) * (1 - sm(.72, .92, u)), kk = sm(.36, .62, u) * (1 - sm(.68, .84, u)); // pull wide, fold up, kick out, glide
      p.aL = [lerp(-3.02, -1.55, sw2), 0, lerp(-.06, -1.15, sw2)]; p.aR = [lerp(-3.02, -1.55, sw2), 0, lerp(.06, 1.15, sw2)]; p.fL = [-.1 - 1.7 * tuck2 - .35 * sw2, 0, .3 * tuck2]; p.fR = [-.1 - 1.7 * tuck2 - .35 * sw2, 0, -.3 * tuck2];
      p.lL = [-.05 - 1.0 * kk, 0, -.10 - .55 * kk]; p.lR = [-.05 - 1.0 * kk, 0, .10 + .55 * kk]; p.sL = [.12 + 1.75 * kk, 0, 0]; p.sR = [.12 + 1.75 * kk, 0, 0]; p.chest = [-.04, 0, 0]; p.rib = [-.08 - .1 * sw2, 0, 0]; p.neck = [-.25, 0, 0]; p.head = [-.3, 0, 0];
    } else {
      const a = Math.sin(ph * PI * 4), b = Math.cos(ph * PI * 4), e = ph * PI * 3; p.aL = [-1.02 + .10 * b, 0, -.62 - .42 * a]; p.aR = [-1.02 + .10 * b, 0, .62 + .42 * a]; p.fL = [-.55, 0, .45 * a]; p.fR = [-.55, 0, -.45 * a]; p.hL = [-.2, 0, .3 * b]; p.hR = [-.2, 0, -.3 * b];
      p.lL = [-.75 + .35 * Math.sin(e), 0, -.24]; p.lR = [-.75 - .35 * Math.sin(e), 0, .24]; p.sL = [1.15 + .5 * Math.cos(e), 0, 0]; p.sR = [1.15 - .5 * Math.cos(e), 0, 0]; p.chest = [.10, .06 * a, 0]; p.rib = [.04, 0, 0]; p.neck = [-.06, 0, 0]; p.head = [-.14, .22 * Math.sin(T_ * .7), 0];
    }
  }
  // ---- sitting, talking, working
  if (k === 'sit' || k === 'type' || k === 'work') { still(); dy = -J.hipY + .5 / d.s * (st.h ?? 1); p.lL = [-1.5, 0, -.08]; p.lR = [-1.5, 0, .08]; p.sL = [1.5, 0, 0]; p.sR = [1.5, 0, 0]; p.chest = [.05, 0, 0]; p.aL = [-.35, 0, -.1]; p.aR = [-.35, 0, .1]; p.fL = [-.75, 0, .25]; p.fR = [-.75, 0, -.25]; }
  if (k === 'type') { p.aL = [-.95, 0, -.05]; p.aR = [-.95, 0, .05]; p.fL = [-.55 + .04 * Math.sin(t * 19), 0, .1]; p.fR = [-.55 + .04 * Math.sin(t * 23), 0, -.1]; p.hL = [.1 + .16 * Math.sin(t * 21), 0, 0]; p.hR = [.1 + .16 * Math.sin(t * 17 + 1), 0, 0]; p.chest = [.1, 0, 0]; p.head = [.05, 0, 0]; }
  if (k === 'work') { const c = Math.sin(t * 1.35 + (st.o || 0)); p.aL = [-1.25 + .45 * c, 0, -.1]; p.aR = [-1.25 - .45 * c, 0, .1]; p.fL = [-.5, 0, 0]; p.fR = [-.5, 0, 0]; p.rib = [.1, .16 * c, 0]; p.head = [.05, -.1 * c, 0]; }
  if (k === 'talk') { const a = Math.sin(t * 2.1 + J.ph) * Math.sin(t * .7), b = Math.sin(t * 3.3 + J.ph); p.aR = [-.62 + .25 * a, 0, .2]; p.fR = [-1.0 + .35 * b, .2, -.2]; p.hR = [-.2 + .3 * b, 0, .1]; p.aL = [-.2 + .2 * a, 0, -.16]; p.fL = [-.75 - .25 * a, 0, .2]; p.rib = [.05, .08 * a, 0]; p.head = [-.06 + .06 * Math.sin(t * 5), .08 * Math.sin(t * 1.7), .05 * Math.sin(t * 2.3)]; }
  if (k === 'call') { p.aR = [-1.0, 0, .55]; p.fR = [-2.35, 0, .25]; p.neck = [.08, .02, .1]; p.head = [-.02, .05 * Math.sin(t * .8), .1]; p.aL = [-.25, 0, -.1]; p.fL = [-1.2, 0, .6]; }
  if (k === 'selfie') { p.cR = [0, -.2, .1]; p.aR = [-1.62, 0, .12]; p.fR = [-.1, 0, 0]; p.head = [-.1, 0, -.1]; p.aL = [-.5, 0, -.5]; p.fL = [-2.1, 0, .3]; }
  if (k === 'use') { HR = [.08, Y0 - .06, .56 * ar]; PR = [.4, -1, 0]; p.chest = [.12, 0, 0]; p.rib = [.08, -.25, 0]; dy = -.02; }
  if (k === 'reach') { HL = [-.12, Y0 + .05, .55 * ar]; HR = [.12, Y0 + .05, .55 * ar]; PL = [-.5, -1, 0]; PR = [.5, -1, 0]; p.chest = [.14, 0, 0]; }
  if (k === 'gawp') { p.chest = [-.08, 0, 0]; p.rib = [-.12, 0, 0]; p.neck = [-.2, 0, 0]; p.head = [-.3, 0, .06 * Math.sin(t * .7)]; }
  if (k === 'watch') {
    p.aL = [.02, 0, -.09]; p.aR = [.02, 0, .09]; p.fL = [-.08, 0, 0]; p.fR = [-.08, 0, 0]; if (!loco) { dx *= .3; p.hips = [0, 0, 0]; p.chest = [0, 0, 0]; } p.neck = [.12, 0, 0]; p.head = [.02, 0, .06 * Math.sin(t * .7)];
    if (st.reach) { const u = st.reach; HL = [-.14, Y0 - .5 * (1 - u), .6 * ar * u + .05]; HR = [.14, Y0 - .5 * (1 - u), .6 * ar * u + .05]; p.chest = [.24 * u, 0, 0]; }
  }
  if (k === 'bound') { const w = Math.sin(t * 24); p.aL = [.1, 0, .12]; p.aR = [.1, 0, -.12]; p.fL = [-.3, 0, .5]; p.fR = [-.3, 0, -.5]; p.chest = [.1 + .06 * w, .1 * w, .09 * w]; p.head = [.1, -.2 * w, 0]; }
  if (k === 'sleep') { p.neck = [.25, 0, .1]; p.head = [.25, 0, .15]; }
  if (st.look !== undefined && !loco) { const l = clamp(st.look, -1.1, 1.1); p.neck[1] += l * .4; p.head[1] = l * .55; p.rib[1] += l * .12; }

  // ---- being hit, landing: springs on top of whatever else is going on
  const h = Math.min(dt, .034); for (let i = 0; i < 3; i++) { sv[i] += (-150 * so[i] - 13 * sv[i]) * h; so[i] = clamp(so[i] + sv[i] * h, -1.1, 1.1); }
  { const [a, b, c] = so; p.chest[0] += a * .35; p.chest[1] += b * .3; p.chest[2] += c * .4; p.rib[0] += a * .4; p.rib[1] += b * .4; p.rib[2] += c * .3; p.neck[0] += a * .5; p.neck[1] += b * .5; p.head[0] += a * .4; p.head[1] += b * .4; p.head[2] += c * .4; if (F && Math.abs(a) > .05) dy -= Math.abs(a) * .05; }
  if (st.sq > .004) { dy -= st.sq; p.chest[0] += st.sq * 1.2; p.rib[0] += st.sq * .7; p.head[0] -= st.sq * 1.2; if (!HL) { p.aL[0] += st.sq * 1.6; p.aL[2] *= 1 + st.sq * 3; p.aR[0] += st.sq * 1.6; p.aR[2] *= 1 + st.sq * 3; } rate = Math.max(rate, 36); }

  // ---- put the bones there. A change of mind takes a moment, after that they keep up
  const e = 1 - Math.exp(-rate * lerp(.55, rate > 20 ? 1.4 : 1, clamp(J.tk / .16)) * dt), set = (n) => { const q = p[n]; J[n].quaternion.slerp(q1.setFromEuler(E.set(q[0], q[1], q[2])), e); }, hp = J.hips.position;
  for (const n of ['hips', 'chest', 'rib', 'neck', 'head', 'cL', 'cR', 'hL', 'hR']) set(n);
  hp.x = lerp(hp.x, dx, e); hp.y = lerp(hp.y, J.hipY + dy, loco ? Math.max(e, .6) : e); hp.z = lerp(hp.z, dz, e); J.hL.scale.y = J.hR.scale.y = lerp(J.hL.scale.y, 1 - .22 * fist, e);
  if (HL || HR) { // from the shoulder, the arm's hung on to the point the fist wants
    q2.multiplyQuaternions(J.hips.quaternion, J.chest.quaternion); a4.copy(J.rib.position).applyQuaternion(q2).add(hp); q2.multiply(J.rib.quaternion);
    for (const [s, H, P] of [['L', HL, PL], ['R', HR, PR]]) {
      if (!H) continue; const c = J['c' + s], a = J['a' + s]; q3.multiplyQuaternions(q2, c.quaternion); v1.copy(c.position).applyQuaternion(q2).add(a4); v2.copy(a.position).applyQuaternion(q3).add(v1); q3.invert();
      v2.set(H[0] - v2.x, H[1] - v2.y, H[2] - v2.z).applyQuaternion(q3); v1.set(P[0], P[1], P[2]).applyQuaternion(q3); const f = reach(qa, d.arm, v2.x, v2.y, v2.z, v1.x, v1.y, v1.z, 1); a.quaternion.slerp(qa, e); J['f' + s].quaternion.slerp(q1.setFromEuler(E.set(f, 0, 0)), e);
    }
  }
  if (!HL) { set('aL'); set('fL'); } if (!HR) { set('aR'); set('fR'); }
  if (F) { // and from the hip to the floor
    q4.copy(J.hips.quaternion).invert();
    for (let i = 0; i < 2; i++) {
      const s = i ? 'R' : 'L', f = F[i], L = J['l' + s], S = J['s' + s], ek = loco ? 1 - Math.exp(-lerp(16, 90, clamp(J.tk / .2)) * dt) : e; v1.set(f[0] - hp.x, f[1] + .07 + ((i ? st.gr : st.gl) || 0) - hp.y, f[2] - hp.z).applyQuaternion(q4).sub(L.position); v2.set(Math.sin(f[4]) * .6, 0, 1).applyQuaternion(q4);
      const b = reach(qa, leg, v1.x, v1.y, v1.z, v2.x, v2.y, v2.z, -1); L.quaternion.slerp(qa, ek); S.quaternion.slerp(q1.setFromEuler(E.set(b, 0, 0)), ek);
      q5.multiplyQuaternions(J.hips.quaternion, L.quaternion).multiply(S.quaternion).invert(); qb.setFromEuler(E.set(f[3], f[4], 0, 'YXZ')).premultiply(q5); E.set(0, 0, 0, 'XYZ'); J['t' + s].quaternion.slerp(qb, ek);
    }
  } else for (const n of ['lL', 'lR', 'sL', 'sR', 'tL', 'tR']) set(n);
  if (J.grip) J.grip.rotation.x = lerp(J.grip.rotation.x, grip, e);
  if (J.skirt) J.skirt.rotation.x = damp(J.skirt.rotation.x, ball ? -1.5 * ball : loco ? .10 : 0, 16, dt);

  // ---- and the whole of you
  const b = J.body, r0 = b.rotation, PV = J.hipY + .1;
  if (st.flip !== undefined || k === 'roll') { // round your middle, which carries on along the same arc it was on
    const ro = k === 'roll', th = ro ? lerp(st.from || 0, PI * 2, st.u) : lerp(st.from || 0, PI * 2 * (st.back ? -1 : 1), RH.turned(st.flip)), cy = ro ? lerp(PV, .56, sm(0, .28, st.u) * (1 - sm(.72, 1, st.u))) : PV, pz = .17 * ball, c = Math.cos(th), s = Math.sin(th);
    r0.x = th; r0.z = damp(r0.z, 0, 18, dt); b.position.y = cy - PV * c + pz * s; b.position.z = pz - PV * s - pz * c;
  } else if (k === 'bar') { r0.x = st.th; r0.z = 0; b.position.y = b.position.z = 0; }
  else if (k === 'dive') { const th = damp(r0.x % (PI * 2), PI / 2 - Math.atan2(st.jy, st.vh) + .1, 9, dt); r0.x = th; r0.z = damp(r0.z, 0, 18, dt); b.position.y = PV - PV * Math.cos(th); b.position.z = -PV * Math.sin(th); }
  else if (wet) { const th = damp(r0.x % (PI * 2), k === 'tread' ? .12 : 1.42, 6.5, dt), u = clamp(th / 1.42); r0.x = th; r0.z = damp(r0.z, 0, 18, dt); b.position.y = u * (1.42 / d.s - (k === 'under' ? .3 : .07) - PV * Math.cos(th)); b.position.z = -PV * Math.sin(th) * .75; }
  else if ((k === 'down' || k === 'rise') && st.tip !== undefined) { r0.x = -st.tip; b.position.y = .15 * Math.sin(st.tip); b.position.z = 0; }
  else if (k === 'down') { r0.x = damp(r0.x, -1.45, 13, dt); b.position.y = damp(b.position.y, .15, 13, dt); }
  else { const w = r0.x % (PI * 2), L = st.lean; r0.x = damp(w > PI ? w - PI * 2 : w < -PI ? w + PI * 2 : w, L ? L[0] : 0, L ? 20 : 18, dt); if (L || r0.z) r0.z = damp(r0.z, L ? L[1] : 0, 20, dt); b.position.y = damp(b.position.y, 0, 18, dt); b.position.z = damp(b.position.z, 0, 18, dt); }
};

// ---- one skin over the lot. parts: [x, y, z it hangs from, fn(builder), which bones pull on a point of it]
const IX = {}; BONES.forEach((k, i) => IX[k] = i);
RH.skin = (J, parts) => {
  const B = new RH.Builder(), rec = []; B.flat = 1; for (const [x, y, z, fn, w] of parts) { const a = B.tris.length; B.push(x, y, z); fn(B); B.pop(); rec.push([a, B.tris.length, w, x, y, z]); }
  const g = B.one(RH.gfx.matFlat).geometry, P = g.attributes.position.array, n = P.length / 3, I = new Uint8Array(n * 4), K = new Float32Array(n * 4);
  for (const [a, b, w, x, y, z] of rec) for (let i = a * 3; i < b * 3; i++) { const l = w(P[i * 3] - x, P[i * 3 + 1] - y, P[i * 3 + 2] - z).filter(q => q[1] > .004).sort((q, r) => r[1] - q[1]).slice(0, 4); let s = 0; for (const q of l) s += q[1]; l.forEach((q, j) => { I[i * 4 + j] = IX[q[0]]; K[i * 4 + j] = q[1] / s; }); }
  g.setAttribute('skinIndex', new T.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(K, 4));
  const m = new T.SkinnedMesh(g, RH.gfx.matFlat); m.castShadow = m.receiveShadow = true; J.root.updateMatrixWorld(true); J.body.add(m); m.bind(new T.Skeleton(BONES.map(k => J[k])), new T.Matrix4()); g.computeBoundingSphere(); g.boundingSphere.radius *= 1.5; J.mesh = m; return m;
};
// somebody who isn't going to move again: the skin as it stands, without the bones
RH.still = (J) => {
  const m = J.mesh; if (!m) return J; J.root.updateMatrixWorld(true); m.skeleton.update(); const g = m.geometry, pa = g.attributes.position, n = pa.count, P = new Float32Array(n * 3), N = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { m.boneTransform(i, v1.fromBufferAttribute(pa, i)); P.set([v1.x, v1.y, v1.z], i * 3); }
  for (let i = 0; i < n; i += 3) { const o = i * 3; v1.set(P[o + 3] - P[o], P[o + 4] - P[o + 1], P[o + 5] - P[o + 2]); v2.set(P[o + 6] - P[o], P[o + 7] - P[o + 1], P[o + 8] - P[o + 2]); v1.cross(v2).normalize(); for (let j = 0; j < 3; j++) N.set([v1.x, v1.y, v1.z], (i + j) * 3); }
  const G2 = new T.BufferGeometry(); G2.setAttribute('position', new T.BufferAttribute(P, 3)); G2.setAttribute('normal', new T.BufferAttribute(N, 3)); for (const k of ['color', 'fx']) G2.setAttribute(k, g.attributes[k]);
  const o = new T.Mesh(G2, m.material); o.castShadow = m.castShadow; o.receiveShadow = m.receiveShadow; J.body.remove(m); J.body.add(o); J.mesh = null; return J;
};
})();
