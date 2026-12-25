// Horses. Everybody used to have one. Now there's this file, and they're all in it, and they all know something's wrong before you do.
//   RH.horses.stand / graze / cart / tram / plough (W, ...)   RH.horses.make(coat, { tack })   how to use them: HORSES.md
(() => {
const T = THREE, G = RH.gfx, { clamp, lerp, damp, ang, rnd } = RH, PI = Math.PI, Q = PI / 2, V3 = T.Vector3, Q4 = T.Quaternion, M4 = T.Matrix4, E = new T.Euler(), sm = RH.sm, hyp = Math.hypot, me = RH.me, S = () => RH.S, fx = (k) => RH.audio.fx(k), toast = (s, t = 3) => RH.ui.toast(s, t), lin = RH.gfx.lin;
const K = 0x17151c, WH = 0xf5ecd9, HIDE = 0x7a4226, HIDE2 = 0x4e2a1c, STRAP = 0x2a1c18, BRASS = 0xe0b050, STEEL = 0xb8c2cc;

// ---- what they come in. body, the lighter bit underneath, points (legs), mane, how far up the dark goes, socks (fl fr hl hr: 0 none, 1 low, 2 high), what's on the face
const COAT = {
  bay: { b: 0x8a4a2a, u: 0xa8663c, p: 0x2a1f22, m: 0x241c20, up: 1, k: [0, 0, 1, 0], f: 'star', z: 0x4a2c22 },
  black: { b: 0x34323f, u: 0x454250, p: 0x262430, m: 0x1d1b25, up: .4, k: [0, 0, 0, 2], f: 'snip', z: 0x211f28 },
  grey: { b: 0xb6bac6, u: 0xd2d4da, p: 0x626778, m: 0xeceae4, up: .95, k: [0, 0, 0, 0], f: 0, z: 0x5a5c6a },
  chestnut: { b: 0xb0582c, u: 0xcc7c46, p: 0xa04e28, m: 0xe2ac66, up: .5, k: [2, 1, 2, 2], f: 'blaze', z: 0xd29a7e },
  pied: { b: 0xeee4d4, u: 0xf4ecde, p: 0xeee4d4, m: 0x2c262c, up: 0, k: [0, 0, 0, 0], f: 'half', z: 0xd8a690, w: 0x3a2e30 }
};
const COATS = Object.keys(COAT);

// ---- bones. [name, parent, x, y, z] as it stands there; forward's z, and nothing's turned
const LX = .15, FR = [[1.40, .34], [1.07, .60], [.90, .42], [.49, .44], [.175, .42]], HI = [[1.22, -.52], [.95, -.31], [.60, -.72], [.175, -.67]];
const BONE = [['tr', 0, 0, 1.2, 0], ['tho', 'tr', 0, 1.28, .16], ['pel', 'tr', 0, 1.32, -.24], ['n1', 'tho', 0, 1.27, .50], ['n2', 'n1', 0, 1.56, .69], ['n3', 'n2', 0, 1.79, .85], ['hd', 'n3', 0, 1.965, 1.0], ['jw', 'hd', 0, 1.80, 1.06], ['eL', 'hd', .062, 2.045, .985], ['eR', 'hd', -.062, 2.045, .985], ['t1', 'pel', 0, 1.40, -.80], ['t2', 't1', 0, 1.24, -.93], ['t3', 't2', 0, .96, -.98], ['t4', 't3', 0, .68, -.97], ['m1', 'n1', 0, 1.62, .54], ['m2', 'n2', 0, 1.84, .70], ['m3', 'n3', 0, 2.0, .87]];
for (const s of [1, -1]) { const k = s > 0 ? 'L' : 'R'; ['sc', 'hu', 'ra', 'ca', 'pa'].forEach((n, i, l) => BONE.push([n + k, i ? l[i - 1] + k : 'tho', s * LX, ...FR[i]])); ['fe', 'ga', 'me', 'ho'].forEach((n, i, l) => BONE.push([n + k, i ? l[i - 1] + k : 'pel', s * LX, ...HI[i]])); }
const IX = {}, AT = {}; BONE.forEach(([n, , x, y, z], i) => { IX[n] = i; AT[n] = [x, y, z]; });

// ---- a skin, pulled over hoops. Every hoop says where it is, how big, what colour, and which bones have hold of it
const code = (c) => (c * 7 + (c >> 8) * 3 + (c >> 16)) % 25;
class Skin {
  constructor() { this.B = new RH.Builder(); this.B.flat = 1; this.B.shut = 1; this.w = []; }
  // hoop: { c: [x, y, z], n: [y, z] which way's up, a: half across, u: up, d: down, e: how square, top: how much narrower up there, w: [[bone, how much]], col: colour or (θ, p) => colour }
  loft(H, n, o = {}) {
    const B = this.B, A0 = o.a0 ?? 0, A1 = o.a1 ?? PI * 2, shut = A1 - A0 > 6.2, m = shut ? n : n + 1, R = H.map(h => { const e = h.e ?? .92, l = []; for (let j = 0; j < m; j++) { const t = A0 + (A1 - A0) * j / n, c = Math.cos(t), s = Math.sin(t), cx = Math.sign(c) * Math.pow(Math.abs(c), e), sy = Math.sign(s) * Math.pow(Math.abs(s), e), y = sy * (s > 0 ? h.u : h.d ?? h.u), x = cx * h.a * (1 - (h.top || 0) * Math.max(0, sy)), X = h.x || [1, 0, 0]; l.push([h.c[0] + X[0] * x, h.c[1] + X[1] * x + h.n[0] * y, h.c[2] + X[2] * x + h.n[1] * y]); } return l; });
    const nr = R.map(l => l.map(() => [0, 0, 0])), F = [], put = (a, b, c) => { const P = (q) => R[q[0]][q[1]], p = P(a), q = P(b), r = P(c), ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const k of [a, b, c]) { const g = nr[k[0]][k[1]]; g[0] += x; g[1] += y; g[2] += z; } F.push([a, b, c]); };
    // which way round is out
    let sg = 0; { const i = H.length >> 1, a = R[i - 1][0], b = R[i][0], c = R[i - 1][1 % m], o1 = H[i - 1].c, ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2]; sg = (uy * vz - uz * vy) * (a[0] - o1[0]) + (uz * vx - ux * vz) * (a[1] - o1[1]) + (ux * vy - uy * vx) * (a[2] - o1[2]); }
    for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < n; j++) { const k = shut ? (j + 1) % n : j + 1, a = [i, j], b = [i, k], c = [i + 1, k], d = [i + 1, j]; if (sg > 0) { put(a, b, c); put(a, c, d); } else { put(a, c, b); put(a, d, c); } }
    const N = nr.map(l => l.map(v => new V3(...v).applyMatrix3(B.nm).normalize())), P = R.map(l => l.map(v => new V3(...v).applyMatrix4(B.m))), C = R.map((l, i) => l.map((p, j) => { const h = H[i], c = h.col ?? o.col; return typeof c === 'function' ? c(p[0], p[1], p[2], i / (R.length - 1)) : c; }));
    const add = (a, b, c, na, nb, nc, ca, cb, cc, wa, wb, wc) => { const k = B.tris.length, c0 = cb === cc ? cb : ca === cb ? ca : cc === ca ? ca : cb, dk = typeof o.code === 'function' ? o.code(c0) : o.code ?? code(c0); B.tri(a, b, c, [na, nb, nc], lin(ca), lin(cb), lin(cc), [o.emi || 0, dk, 0, 0]); if (B.tris.length > k) this.w.push(wa, wb, wc); };
    for (const [a, b, c] of F) { const g = (q, l) => l[q[0]][q[1]]; add(g(a, P), g(b, P), g(c, P), g(a, N), g(b, N), g(c, N), g(a, C), g(b, C), g(c, C), H[a[0]].w, H[b[0]].w, H[c[0]].w); if (o.two) { const f = (v) => v.clone().negate(); add(g(a, P), g(c, P), g(b, P), f(g(a, N)), f(g(c, N)), f(g(b, N)), g(a, C), g(c, C), g(b, C), H[a[0]].w, H[c[0]].w, H[b[0]].w); } }
    if (shut && o.cap !== 0) for (const e of [0, R.length - 1]) { const v = new V3(...H[e].c).applyMatrix4(B.m), i2 = e ? e - 1 : 1, nn = v.clone().sub(new V3(...H[i2].c).applyMatrix4(B.m)).normalize(), c = C[e][0]; for (let j = 0; j < n; j++) { const k = (j + 1) % n, t = e ? sg > 0 : sg < 0; add(v, P[e][t ? j : k], P[e][t ? k : j], nn, nn, nn, c, c, c, H[e].w, H[e].w, H[e].w); } }
    return this;
  }
  // anything else, held by whichever bones you say. w: [[bone, how much]], or (x, y, z) => that
  hang(w, fn) { const B = this.B, a = B.tris.length; fn(B); for (let i = a; i < B.tris.length; i++) for (let j = 0; j < 3; j++) { const p = B.tris[i][j]; this.w.push(typeof w === 'function' ? w(p.x, p.y, p.z) : w); } return this; }
  done() {
    const g = this.B.one(G.matFlat).geometry, n = g.attributes.position.count, I = new Uint8Array(n * 4), W = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const l = this.w[i]; let s = 0; for (const q of l) s += q[1]; l.forEach((q, j) => { if (j < 4) { I[i * 4 + j] = IX[q[0]]; W[i * 4 + j] = q[1] / s; } }); }
    g.setAttribute('skinIndex', new T.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(W, 4)); g.computeBoundingSphere(); g.boundingSphere.radius = 2.4; return g;
  }
}
const mix = (a, b, u) => { u = clamp(u); return (Math.round(lerp(a >> 16 & 255, b >> 16 & 255, u)) << 16) | (Math.round(lerp(a >> 8 & 255, b >> 8 & 255, u)) << 8) | Math.round(lerp(a & 255, b & 255, u)); };
const run = (l, x, i = 0) => { // read a table: rows sorted by their first number, smoothly
  let k = 0; while (k < l.length - 2 && x > l[k + 1][0]) k++; const a = l[k], b = l[k + 1], u = clamp((x - a[0]) / (b[0] - a[0])), p = l[Math.max(0, k - 1)], q = l[Math.min(l.length - 1, k + 2)]; const t = (j) => { const h = b[0] - a[0], m0 = (b[j] - p[j]) / (b[0] - p[0]) * h, m1 = (q[j] - a[j]) / (q[0] - a[0]) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * m1; }; return i ? t(i) : a.map((_, j) => j ? t(j) : x);
};
const bl = (a, b, u) => u <= .01 ? [[a, 1]] : u >= .99 ? [[b, 1]] : [[a, 1 - u], [b, u]];

// ---- the shape of one. z, top, bottom, half across, how much narrower on top
const BAR = [[-.865, 1.30, 1.14, .05, 0], [-.835, 1.405, 1.03, .15, 0], [-.74, 1.505, .95, .232, .06], [-.58, 1.56, .905, .272, .10], [-.40, 1.545, .875, .272, .16], [-.20, 1.485, .85, .272, .16], [0, 1.455, .825, .286, .14], [.18, 1.475, .81, .280, .20], [.34, 1.545, .805, .252, .42], [.46, 1.55, .82, .236, .46], [.58, 1.49, .85, .224, .36], [.68, 1.38, .90, .196, .2], [.765, 1.25, .97, .14, .1], [.805, 1.16, 1.03, .06, 0]];
const barW = (z) => z < -.12 ? bl('tr', 'pel', sm(-.12, -.44, z) || (z < -.12 ? clamp((-.12 - z) / .32) : 0)) : bl('tr', 'tho', clamp((z + .06) / .30));
const hoop = (z, k = 1, add = 0) => { const r = run(BAR, z), cy = lerp(r[2], r[1], .47); return { c: [0, cy, z], n: [1, 0], a: r[3] * k + add, u: (r[1] - cy) * k + add, d: (cy - r[2]) * k + add, e: .9, top: r[4], w: barW(z) }; };
// neck: how far up it, then centre y z, half deep, half across
const NK = [[0, 1.17, .40, .33, .165], [.15, 1.285, .505, .295, .152], [.32, 1.43, .61, .245, .125], [.5, 1.58, .715, .20, .103], [.68, 1.725, .815, .168, .088], [.84, 1.85, .905, .146, .08], [1, 1.94, 1.0, .13, .076]];
const nkW = (u) => u < .3 ? bl('tho', 'n1', clamp((u - .02) / .26)) : u < .6 ? bl('n1', 'n2', clamp((u - .36) / .22)) : u < .88 ? bl('n2', 'n3', clamp((u - .64) / .2)) : bl('n3', 'hd', clamp((u - .92) / .12) * .5);
const nkH = (u, k = 1, add = 0) => { const r = run(NK, u), a = run(NK, Math.max(0, u - .06)), b = run(NK, Math.min(1, u + .06)), ty = b[1] - a[1], tz = b[2] - a[2], l = hyp(ty, tz); return { c: [0, r[1], r[2]], n: [tz / l, -ty / l], a: r[4] * k + add, u: r[3] * k + add, d: r[3] * k * .98 + add, e: .95, top: .34, w: nkW(u) }; };
// head: along it from the poll to the lips. y, z of the middle, half deep above and below, half across
const HD = [[0, 1.985, 1.005, .075, .10, .066], [.10, 1.95, 1.05, .10, .125, .088], [.24, 1.885, 1.12, .105, .145, .100], [.40, 1.80, 1.205, .092, .125, .090], [.58, 1.70, 1.295, .076, .082, .066], [.74, 1.615, 1.37, .066, .066, .056], [.88, 1.535, 1.435, .066, .07, .062], [.97, 1.485, 1.47, .048, .055, .05], [1, 1.468, 1.482, .02, .025, .025]];
const HT = [-.70, .714], HN = [.714, .70], hdH = (u, k = 1, add = 0) => { const r = run(HD, u); return { c: [0, r[1], r[2]], n: HN, a: r[5] * k + add, u: r[3] * k + add, d: r[4] * k + add, e: .88, top: .12, w: [['hd', 1]] }; };
const hdP = (u, x, v) => { const r = run(HD, u); return [x * r[5], r[1] + HN[0] * v * (v > 0 ? r[3] : r[4]), r[2] + HN[1] * v * (v > 0 ? r[3] : r[4])]; };
// legs: y, z, half across, half along, and how far out
const FL = [[1.30, .44, .05, .12, .13], [1.16, .52, .085, .165, .165], [1.02, .50, .092, .165, .172], [.90, .455, .082, .125, .168], [.78, .43, .068, .092, .158], [.64, .432, .053, .068, .152], [.545, .438, .047, .056, .15], [.485, .444, .053, .061, .15], [.42, .432, .041, .048, .15], [.30, .425, .033, .043, .15], [.21, .42, .038, .050, .15], [.165, .422, .044, .054, .15], [.115, .447, .037, .045, .15], [.078, .474, .046, .056, .15]];
const HL = [[1.40, -.55, .08, .19, .11], [1.24, -.56, .115, .255, .152], [1.08, -.535, .118, .245, .162], [.94, -.50, .098, .185, .162], [.82, -.545, .072, .125, .155], [.72, -.63, .055, .084, .15], [.645, -.70, .05, .078, .15], [.585, -.725, .05, .070, .15], [.51, -.722, .041, .053, .15], [.36, -.70, .034, .047, .15], [.22, -.672, .040, .054, .15], [.165, -.668, .046, .057, .15], [.115, -.643, .038, .047, .15], [.078, -.616, .047, .058, .15]];
const flW = (k, y) => y > .98 ? bl('hu' + k, 'sc' + k, clamp((y - 1.0) / .16)) : y > .72 ? bl('ra' + k, 'hu' + k, clamp((y - .84) / .14)) : y > .36 ? bl('ca' + k, 'ra' + k, clamp((y - .45) / .08)) : bl('pa' + k, 'ca' + k, clamp((y - .15) / .05));
const hlW = (k, y) => y > 1.2 ? bl('fe' + k, 'pel', clamp((y - 1.22) / .2) * .8) : y > .78 ? bl('ga' + k, 'fe' + k, clamp((y - .86) / .18)) : y > .36 ? bl('me' + k, 'ga' + k, clamp((y - .55) / .1)) : bl('ho' + k, 'me' + k, clamp((y - .15) / .05));

const GEO = {};
// tack: 'saddle', 'riding' (the same, and somebody else is holding the reins), 'collar', 'halter' or nothing
const horse = (coat, tack = '') => GEO[coat + '|' + tack] ||= (() => {
  const c = COAT[coat], s = new Skin(), pied = c.w !== undefined, BODY = code(c.b);
  // patches, for the ones with patches. They're where you'd expect, which is nowhere in particular
  const spot = (x, y, z) => { const n = Math.sin(x * 4.1 + z * 4.3 + .9) + Math.sin(y * 3.7 - z * 3.1 + x * 3.1 + .4); return sm(.30, .52, n); };
  const coatAt = (x, y, z, o) => { if (pied) return mix(c.b, c.w, o === 'neck' ? Math.max(spot(x, y, z) * sm(1.5, 1.3, y), sm(1.60, 1.72, y + z * .2)) : spot(x, y, z)); let k = mix(c.b, c.u, clamp((1.12 - y) / .3) * (o === 'leg' ? .25 : 1)); if (coat === 'grey' && o !== 'leg') { const d = Math.sin(x * 21 + 1) * Math.sin(y * 19) * Math.sin(z * 17 + 2); k = mix(k, 0xe0e2e8, clamp(d * 2.2) * .7); k = mix(k, 0x868a9a, clamp(-d * 1.6) * .35); } return k; };
  const same = { code: (k) => k === WH ? code(WH) : BODY };
  { const L = []; for (const z of [-.865, -.835, -.76, -.66, -.55, -.43, -.30, -.17, -.04, .09, .21, .32, .42, .52, .62, .70, .765, .805]) L.push(hoop(z)); s.loft(L, 16, { ...same, col: (x, y, z) => coatAt(x, y, z) }); }
  { const L = []; for (let i = 0; i <= 11; i++) L.push(nkH(i / 11)); s.loft(L, 13, { ...same, cap: 0, col: (x, y, z) => coatAt(x, y, z, 'neck') }); }
  { const L = [], F = (x, y, z, u) => { const k = coatAt(x, y, z, 'neck'), front = (y - run(HD, u, 1)) * HN[0] + (z - run(HD, u, 2)) * HN[1] > .03; if (u > .88) return c.f === 'half' || c.f === 'blaze' || c.f === 'snip' ? mix(k, c.z, sm(.86, .95, u)) : mix(k, c.z, sm(.80, .97, u)); return pied ? front || u > .5 ? c.b : c.w : k; }; for (const u of [0, .05, .12, .22, .33, .45, .58, .70, .80, .88, .94, .98, 1]) L.push(hdH(u)); s.loft(L, 12, { ...same, col: F }); }
  // jaw, a cheek each side, nostrils, eyes you can see yourself in
  s.hang([['jw', 1]], B => { B.push(0, 1.625, 1.265, 0, 1, .80); B.blob(0, 0, 0, .092, .085, .34, pied ? c.b : mix(c.b, c.z, .6), { e: .9, u: 8, v: 5 }); B.pop(); });
  for (const q of [-1, 1]) {
    s.hang([['hd', 1]], B => {
      const ey = hdP(.27, q * .90, .30); B.push(...ey, q * .42, 1, .5); B.blob(0, .004, -.012, .060, .092, .115, pied ? c.w : mix(c.b, K, .35), { e: .95, u: 8, v: 5 }); B.blob(q * .012, 0, 0, .052, .068, .084, 0x1a1216, { e: 1, u: 9, v: 6 }); B.blob(q * .034, .016, .018, .014, .020, .020, WH, { e: 1, u: 6, v: 4, emi: .9 }); B.pop();
      B.push(...hdP(.27, q * .93, .62), q * .42, 1, .5); B.blob(0, 0, 0, .05, .018, .115, pied ? c.w : mix(c.b, K, .5), { e: .9, u: 7, v: 4 }); B.pop();
      B.blob(...hdP(.925, q * .80, .45), .026, .042, .034, 0x1c1418, { e: 1, u: 7, v: 4 });
    });
    // ears: cupped, with a dark inside
    const k = q > 0 ? 'eL' : 'eR', ex = q * .060, ec = pied ? c.w : mix(c.b, K, .12); s.hang([[k, 1]], B => { B.push(ex, 2.035, .985, q * .35, 1, .16, -q * .20); B.cyl(0, 0, 0, .040, .07, ec, { n: 7, taper: 1.08 }); B.cyl(0, .07, 0, .043, .10, ec, { n: 7, taper: .12 }); B.quad([-.026, .025, .038], [.026, .025, .038], [.004, .148, .012], [-.004, .148, .012], mix(c.z, K, .25)); B.pop(); });
  }
  if (c.f) { const L = [], H = c.f === 'half' ? 0 : c.f === 'blaze' ? [.10, .94, .5] : c.f === 'star' ? [.17, .36, .46] : [.80, .95, .42]; if (H) { for (let i = 0; i <= 6; i++) { const u = lerp(H[0], H[1], i / 6), h = hdH(u, 1, .0035); L.push(h); } const w = (i) => H[2] * (c.f === 'star' ? Math.sin((i + .001) / 6 * PI) : .55 + .3 * Math.sin(i * 1.7 + .4)); for (let i = 0; i < 6; i++) { const a = w(i), b = w(i + 1), P = (h, t) => { const e = h.e, C = Math.cos(t), D = Math.sin(t); return [Math.sign(C) * Math.pow(Math.abs(C), e) * h.a * (1 - h.top * D), h.c[1] + h.n[0] * Math.pow(D, e) * h.u, h.c[2] + h.n[1] * Math.pow(D, e) * h.u]; }; s.hang([['hd', 1]], B => { for (const [t0, t1] of [[1, 0], [0, -1]]) B.quad(P(L[i + 1], Q + t0 * b), P(L[i + 1], Q + t1 * b), P(L[i], Q + t1 * a), P(L[i], Q + t0 * a), WH); }); } } }
  // legs
  const leg = (tab, W, q, k, i) => {
    const sock = c.k[i], H = [], col = (x, y) => { const z = 0; if (pied) return mix(c.b, c.w, spot(x, y, i > 1 ? -.55 : .45) * sm(.62, .8, y)); let d = coatAt(x, y, z, 'leg'); d = mix(d, c.p, sm(.95 * c.up + .02, .5 * c.up, y) * (c.up ? 1 : 0)); if (c.up && y < .5 * c.up) d = c.p; const w = sock === 1 ? .22 : sock === 2 ? .40 : -1; return y < w ? WH : d; };
    for (const r of tab) H.push({ c: [q * r[4], r[0], r[1]], n: [0, 1], a: r[2], u: r[3], e: .95, w: W(k, r[0]), col }); s.loft(H, 9, same); const f = tab[tab.length - 1], b = (i < 2 ? 'pa' : 'ho') + k, hf = sock || pied ? 0xc8b498 : 0x3a3238, F = [[.088, f[1], .050, .060], [.07, f[1] + .004, .053, .066], [.012, f[1] + .024, .066, .084], [0, f[1] + .024, .064, .082]].map(([y, z, a, u]) => ({ c: [q * f[4], y, z], n: [0, 1], a, u, e: .9, w: [[b, 1]] })); s.loft(F, 10, { col: hf });
    if (coat === 'chestnut' || pied) s.hang([[b, 1]], B => { for (let j = 0; j < 7; j++) { const a = j / 7 * PI * 2 + .3; B.push(q * f[4] + Math.sin(a) * .045, .135, f[1] - .012 + Math.cos(a) * .05, a, 1, -.35); B.blob(0, -.03, 0, .05, .12, .03, WH, { e: .8, u: 5, v: 4 }); B.pop(); } });
  };
  for (const [q, k, i] of [[1, 'L', 0], [-1, 'R', 1]]) { leg(FL, flW, q, k, i); leg(HL, hlW, q, k, i + 2); }
  // mane: it all falls the same way, except the bit that doesn't
  const lock = (u, len, w, o = {}) => { const h = nkH(u, 1, .004), p = [0, h.c[1] + h.n[0] * h.u, h.c[2] + h.n[1] * h.u], b = u < .42 ? 'n1' : u < .74 ? 'n2' : 'n3', m = u < .42 ? 'm1' : u < .74 ? 'm2' : 'm3', sd = o.sd ?? -1, L = []; const pt = [[0, .010, 0], [.35, .050, .10], [.7, .105, .45], [1, .125, .82], [1.05, .125, 1]]; pt.forEach(([, x, y], i) => { const r = [.5, .95, 1, .72, .12][i] * w, th = [.022, .026, .022, .016, .004][i]; L.push({ c: [sd * x * (o.out ?? 1) * (h.a / .11 * .55 + .5), p[1] - y * len + (i ? 0 : .012), p[2] + (o.lean || 0) * y * len], n: [0, 1], a: th, u: r, e: .9, w: i < 1 ? [[b, 1]] : i < 2 ? [[b, .7], [m, .3]] : [[m, 1]] }); }); s.loft(L, 6, { col: o.col ?? c.m }); };
  { const L = []; for (let i = 0; i <= 8; i++) { const h = nkH(.12 + i / 8 * .88), t = [h.c[1] + h.n[0] * h.u, h.c[2] + h.n[1] * h.u]; L.push({ c: [0, t[0], t[1]], n: h.n, a: .020, u: i && i < 8 ? .038 : .01, d: .03, e: .9, w: h.w }); } s.loft(L, 6, { col: c.m }); }
  for (let i = 0; i < 12; i++) { const u = .16 + i / 11 * .80; lock(u, .30 + rnd(i * 3.7 + 1) * .10 - Math.abs(u - .55) * .08, .062 + rnd(i * 1.3) * .012, { lean: -.05 + rnd(i * 9.1) * .22, col: i % 3 === 1 ? mix(c.m, coat === 'grey' ? 0xa8a8b0 : c.b, .16) : c.m }); }
  // the bit in its eyes
  for (const [x, l, w] of [[-.018, .20, .035], [.020, .165, .028]]) s.hang([['hd', 1]], B => { B.push(x, 2.015, 1.055, x * 6, 1, -.50, x * 5); B.blob(0, -l * .45, .012, w * 2, l, .03, c.m, { e: .8, u: 7, v: 6, pinch: .4 }); B.pop(); });
  // tail
  { const P = [[1.415, -.785, .040], [1.40, -.86, .050], [1.31, -.925, .062], [1.16, -.965, .080], [.98, -.985, .094], [.80, -.985, .096], [.62, -.975, .086], [.46, -.96, .058], [.36, -.95, .012]], tw = (y) => y > 1.1 ? bl('t2', 't1', clamp((y - 1.18) / .16)) : y > .82 ? bl('t3', 't2', clamp((y - .88) / .16)) : bl('t4', 't3', clamp((y - .60) / .16)), H = P.map(([y, z, r], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], ty = b[0] - a[0], tz = b[1] - a[1], l = hyp(ty, tz); return { c: [0, y, z], n: [-tz / l, ty / l], a: r * .82, u: r, e: .9, w: tw(y) }; }); s.loft(H, 9, { col: c.m }); for (const [x, z, y0, l] of [[.05, .03, .62, .34], [-.045, -.05, .58, .36], [.0, -.07, .70, .40]]) { const w = [['t4', 1]], w3 = [['t3', .6], ['t4', .4]]; s.loft([{ c: [x * .7, y0 + .2, -.97 + z * .5], n: [0, 1], a: .02, u: .03, w: w3 }, { c: [x, y0, -.97 + z], n: [0, 1], a: .038, u: .045, w }, { c: [x * 1.3, y0 - l * .8, -.955 + z * 1.2], n: [0, 1], a: .02, u: .026, w }, { c: [x * 1.3, y0 - l, -.95 + z * 1.2], n: [0, 1], a: .003, u: .003, w }], 6, { col: mix(c.m, c.b, .12) }); } }

  // ---- what they wear
  const band = (z0, z1, k, col, a0 = 0, a1 = PI * 2, n = 16, m = 2, two) => { const L = []; for (let i = 0; i <= m; i++) L.push(hoop(lerp(z0, z1, i / m), 1, k)); s.loft(L, n, { col, a0, a1, cap: 0, two }); };
  const hb = (u0, u1, k, col, a0 = 0, a1 = PI * 2) => s.loft([hdH(u0, 1, k), hdH(u1, 1, k)], 12, { col, a0, a1, cap: 0, two: 1 });
  const strap = (pts, r, col, w = [['hd', 1]]) => s.hang(w, B => { for (let i = 0; i < pts.length - 1; i++) B.rod(pts[i], pts[i + 1], r, col, { n: 5 }); });
  const side = (u, v, k = .008) => (q) => { const r = run(HD, u), a = Math.asin(clamp(v, -1, 1)); return [q * (r[5] * Math.cos(a) + k), r[1] + HN[0] * v * (v > 0 ? r[3] : r[4]), r[2] + HN[1] * v * (v > 0 ? r[3] : r[4])]; };
  const bit = side(.86, -.35, .014);
  if (tack) {
    const lt = tack === 'halter' ? 0x3a6a8a : tack === 'collar' ? STRAP : HIDE2; hb(.52, .57, .007, lt); hb(.105, .14, .008, lt, -.35, PI + .35);
    for (const q of [-1, 1]) { strap([side(.07, .1)(q), side(.24, -.45, .012)(q), side(.54, -.15)(q)], .009, lt); if (tack !== 'halter') { strap([side(.545, -.15)(q), bit(q)], .008, lt); s.hang([['hd', 1]], B => { B.blob(...bit(q), .014, .05, .05, STEEL, { e: 1, u: 8, v: 5 }); B.blob(...side(.12, .15, .014)(q), .012, .034, .034, BRASS, { e: 1, u: 8, v: 4 }); }); } }
    strap([side(.07, -.1)(1), hdP(.17, 0, -1.08), side(.07, -.1)(-1)], .008, lt);
  }
  if (tack === 'saddle' || tack === 'riding') {
    const cl = { bay: 0x2f6a5c, black: 0x8a2f3a, grey: 0x3a4a80, chestnut: 0x2c4a6a, pied: 0x9a3a3a }[coat]; band(-.36, .33, .016, cl, -.10, PI + .10, 12, 4, 1); band(-.36, -.325, .020, WH, -.10, PI + .10, 12, 1); band(.29, .325, .020, WH, -.10, PI + .10, 12, 1);
    band(.10, .19, .012, HIDE2); // girth
    band(-.10, .29, .034, HIDE, -.16, .72, 6, 3, 1); band(-.10, .29, .034, HIDE, PI - .72, PI + .16, 6, 3, 1); // flaps
    const wt = barW(.0); s.loft([[-.335, 1.615, .10, .015], [-.32, 1.60, .155, .05], [-.25, 1.555, .165, .06], [-.13, 1.522, .135, .055], [.02, 1.520, .105, .055], [.14, 1.548, .085, .058], [.215, 1.595, .062, .05], [.25, 1.622, .032, .014]].map(([z, y, a, u]) => ({ c: [0, y, z], n: [1, 0], a, u, d: .075, e: .85, w: wt })), 11, { col: HIDE });
    s.loft([[-.345, 1.63, .11], [-.325, 1.655, .135], [-.29, 1.62, .125]].map(([z, y, a]) => ({ c: [0, y, z], n: [1, 0], a, u: .022, d: .05, e: .8, w: wt })), 9, { col: HIDE2 }); s.hang(wt, B => { B.blob(0, 1.632, .225, .05, .045, .05, BRASS, { e: 1, u: 7, v: 5 }); });
    if (tack === 'saddle') for (const q of [-1, 1]) { s.hang(wt, B => { B.rod([q * .335, 1.32, .07], [q * .345, .93, .07], .012, HIDE2, { n: 5 }); B.rod([q * .345, .93, .07], [q * .345, .83, .02], .009, STEEL, { n: 5 }); B.rod([q * .345, .93, .07], [q * .345, .83, .13], .009, STEEL, { n: 5 }); B.box(q * .345, .815, .075, .055, .018, .13, STEEL); }); }
  }
  if (tack === 'saddle' || tack === 'halter') { // it's left over the neck, or it hangs
    const nk = (u, q, v, k) => { const h = nkH(u, 1, k), a = Math.asin(v); return [q * h.a * Math.cos(a) * (1 - .34 * Math.max(0, v)), h.c[1] + h.n[0] * v * h.u, h.c[2] + h.n[1] * v * h.u]; };
    if (tack === 'saddle') for (const q of [-1, 1]) { const P = [bit(q), nk(.72, q, -.62, .03), nk(.5, q, -.35, .02), nk(.36, q, .3, .015), nk(.32, q, .86, .015), nk(.32, 0, 1, .02)], W = [[['hd', 1]], [['n3', .6], ['n2', .4]], [['n2', .6], ['n1', .4]], [['n1', 1]], [['n1', 1]], [['n1', 1]]]; s.loft(P.map((c1, i) => ({ c: c1, n: [.7, -.7], a: .007, u: .011, w: W[i] })), 5, { col: HIDE2 }); }
  }
  if (tack === 'collar') {
    // the collar's most of it. Straw in it, brass on it
    const R0 = nkH(.17, 1, 0), n = 16, at = (a, r, dz = 0) => { const cx = Math.cos(a), sy = Math.sin(a); return [cx * (R0.a + r) * (1 - .22 * Math.max(0, sy)) * 1.22, R0.c[1] + R0.n[0] * sy * (R0.u + r) - R0.n[1] * dz, R0.c[2] + R0.n[1] * sy * (R0.u + r) + R0.n[0] * dz]; }, w = [['tho', .75], ['n1', .25]];
    s.hang(w, B => { for (let i = 0; i < n; i++) { const a = i / n * PI * 2, b = (i + 1.05) / n * PI * 2; B.rod(at(a, .035), at(b, .035), .055, HIDE2, { n: 7 }); B.rod(at(a, .05, .045), at(b, .05, .045), .026, 0x9a5a34, { n: 5 }); } for (const q of [-1, 1]) { const h = (t) => at(Q - q * t, .10, .02); for (let i = 0; i < 5; i++) B.rod(h(.12 + i * .48), h(.12 + (i + 1) * .48), .016, BRASS, { n: 6 }); const t = h(.12); B.rod(t, [t[0] + q * .03, t[1] + .13, t[2] - .03], .014, BRASS, { n: 6 }); B.blob(t[0] + q * .03, t[1] + .14, t[2] - .03, .045, .05, .045, BRASS, { e: 1, u: 8, v: 5 }); } });
    band(.06, .15, .014, STRAP); band(.03, .18, .028, HIDE2, .5, PI - .5, 6, 1, 1); band(-.70, -.65, .014, STRAP, -.35, PI + .35, 12, 1, 1); { const L = []; for (const z of [-.86, -.835, -.76, -.66, -.5, -.3, -.1, .06]) { const h = hoop(z, 1, .012); h.u = .05; h.d = .012; void h; } } // breeching
    s.hang((x, y, z) => barW(z), B => { const P = (z, y) => { const r = run(BAR, z), cy = lerp(r[2], r[1], .47), v = clamp((y - cy) / (y > cy ? r[1] - cy : cy - r[2]), -1, 1); return Math.pow(Math.cos(Math.asin(v)), .9) * r[3] * (1 - r[4] * Math.max(0, v)) + .016; }; for (const q of [-1, 1]) { const l = [[-.84, 1.13], [-.74, 1.12], [-.6, 1.11], [-.4, 1.10], [-.2, 1.09], [0, 1.09], [.12, 1.09]]; for (let i = 0; i < l.length - 1; i++) B.rod([q * P(...l[i]), l[i][1], l[i][0]], [q * P(...l[i + 1]), l[i + 1][1], l[i + 1][0]], .020, STRAP, { n: 5 }); } B.rod([-P(-.84, 1.13), 1.13, -.845], [P(-.84, 1.13), 1.13, -.845], .02, STRAP, { n: 5 }); for (let i = 0; i < 8; i++) { const z = .1 - i * .11, w0 = run(BAR, z, 1) + .012, w1 = run(BAR, z - .11, 1) + .012; B.rod([0, w0, z], [0, w1, z - .11], .016, STRAP, { n: 5 }); } });
    for (const q of [-1, 1]) s.hang([['hd', 1]], B => { B.push(...hdP(.23, q * 1.18, .35), q * .30, 1, .52); B.box(0, -.06, .0, .012, .125, .13, STRAP); B.pop(); });
  }
  return s.done();
})();
// one for looking at: shape, bones, and nothing said about what it's doing
const body = (coat, o = {}) => {
  const root = new T.Group(), b = new T.Group(), J = { root, body: b, coat, tack: o.tack || '', s: o.s || 1 }, N = {}; root.add(b); root.scale.setScalar(J.s); BONE.forEach(([n, p, x, y, z]) => { const g = new T.Bone(), q = p ? AT[p] : [0, 0, 0]; g.position.set(x - q[0], y - q[1], z - q[2]); N[n] = g; (p ? N[p] : b).add(g); }); J.b = N;
  root.updateMatrixWorld(true); const m = new T.SkinnedMesh(horse(coat, o.tack || ''), G.matFlat); m.castShadow = m.receiveShadow = true; const inv = root.matrixWorld.clone().invert(); b.add(m); m.bind(new T.Skeleton(BONE.map(k => N[k[0]]), BONE.map(k => new M4().makeTranslation(-k[2], -k[3], -k[4]))), new M4()); void inv; J.mesh = m; J.sh = G.shade(1); J.sh.scale.set(.42, 1, 1.02); J.sh.position.y = .03; root.add(J.sh); return J;
};

// ---- how they go. A foot's either on the ground, and stays where it was put, or it isn't. Legs in order: front left, front right, back left, back right
// T: how long one stride is, b: how much of it a foot's down for, o: when each one comes down, up: how high, y: how much it bounces, p: how much it rocks, sp: how much its back bends, n: nod, nk: neck out, fo: feet folded
const GAIT = [
  { T: 1.1, b: .66, o: [.25, .75, 0, .5], uf: .07, uh: .06, y: 0, p: 0, sp: 0, n: 0, nk: 0, fo: .5 },
  { T: 1.08, b: .62, o: [.25, .75, 0, .5], uf: .10, uh: .085, y: .013, p: .008, sp: .02, n: .05, nk: .10, fo: .75 },
  { T: .70, b: .41, o: [.5, 0, 0, .5], uf: .24, uh: .17, y: .042, p: .006, sp: .02, n: .018, nk: -.04, fo: 1.15 },
  { T: .58, b: .30, o: [.30, .56, 0, .28], uf: .27, uh: .20, y: .05, p: .085, sp: .10, n: .07, nk: .16, fo: 1.3 },
  { T: .44, b: .225, o: [.41, .53, 0, .12], uf: .34, uh: .27, y: .055, p: .075, sp: .17, n: .085, nk: .34, fo: 1.5 }
];
const gaitOf = (v, was) => { const up = [.12, 2.7, 5.7, 8.9], dn = [.06, 2.3, 5.1, 8.1]; let g = was; while (g < 4 && v > up[g]) g++; while (g > 0 && v < dn[g - 1]) g--; return g; };
const frac = (x) => x - Math.floor(x), hump = (u, k = 1) => Math.pow(Math.max(0, Math.sin(PI * clamp(u))), k);
// three bones and somewhere to put the end of them. They all bend together, because that's how the strings go
const OUT = [0, 0], chain = (V, k1, k2, back, ty, tz) => {
  const D = hyp(ty, tz), at = (f) => { const a = k1 * f, b = a + (f > 0 ? k2 : back) * f, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); OUT[0] = V[0] + V[2] * ca - V[3] * sa + V[4] * cb - V[5] * sb; OUT[1] = V[1] + V[2] * sa + V[3] * ca + V[4] * sb + V[5] * cb; return hyp(OUT[0], OUT[1]); };
  let lo = -.55, hi = 1.75; for (let i = 0; i < 13; i++) { const m = (lo + hi) / 2; if (at(m) > D) lo = m; else hi = m; } const f = (lo + hi) / 2; at(f); return [f, ang(Math.atan2(OUT[1], OUT[0]), Math.atan2(tz, ty))];
};
const seg = (l) => [l[1][0] - l[0][0], l[1][1] - l[0][1], l[2][0] - l[1][0], l[2][1] - l[1][1], l[3][0] - l[2][0], l[3][1] - l[2][1]], VF = seg(FR.slice(1)), VH = seg(HI);
const v1 = new V3(), v2 = new V3(), v3 = new V3(), v4 = new V3(), mF = new M4(), mH = new M4(), m1 = new M4(), KEY = ['L', 'R'];
const Z0 = [.565, -.527]; // where its toes are when it's not going anywhere
const start = (J) => ({ ph: rnd(J.s * 31 + (J.seed || 0)) * 1, g: 0, T: 0, o: [.25, .75, 0, .5], was: [1, 1, 1, 1], b: .66, uf: 0, uh: 0, y: 0, p: 0, sp: 0, n: 0, nk: 0, fo: .5, w: 0, r: 0, gz: 0, re: 0, a: 0, vy: 0, lk: 0, up: 0, er: 0, slope: 0, roll: 0, tn: 0, tx: [0, 0, 0, 0], tz: [0, 0, 0, 0], vx: [0, 0, 0, 0], vz: [0, 0, 0, 0], mn: [0, 0, 0], mv: [0, 0, 0], ly: 0, vv: 0, fl: 4 + 5 * rnd((J.seed || 0) + 3), sw: 0, chew: 0, rest: 0, side: 1, nx: 3, shy: 0, flk: [0, 0], leg: 0 });
const go = (J, dt, st = {}) => {
  const q = J.st ||= start(J), N = J.b, v = Math.max(0, st.v || 0), tn = st.turn || 0, h = Math.min(dt, .04); if (!dt) return; q.T += dt; const T0 = q.T;
  q.g = gaitOf(v, q.g); const g = GAIT[st.air ? Math.max(3, q.g) : q.g], e = 5.5;
  for (const k of ['b', 'uf', 'uh', 'y', 'p', 'sp', 'n', 'nk', 'fo']) q[k] = damp(q[k], g[k], e, dt); for (let i = 0; i < 4; i++) { let d = g.o[i] - q.o[i]; d -= Math.round(d); q.o[i] += d * (1 - Math.exp(-e * dt)); }
  const mv = Math.max(v, Math.abs(tn) * .55), w = q.w = damp(q.w, sm(.03, .55, mv), 9, dt), b = q.b; let T = g.T * (q.g < 2 ? clamp(Math.pow(1.65 / Math.max(mv, .3), .45), .8, 1.7) : 1); T = Math.min(T, 1.22 / Math.max(.1, v * b)); if (mv > .05 && !st.air) q.ph = frac(q.ph + dt / T); else if (w > .02 && !st.air) q.ph = frac(q.ph + dt / T * w); const ph = q.ph, r = q.r = damp(q.r, v * T * b / 2, 14, dt);
  q.gz = damp(q.gz, st.graze || 0, 2.4, dt); q.re = damp(q.re, st.rear || 0, st.rear > q.re ? 6.5 : 5, dt); q.a = damp(q.a, st.air ? 1 : 0, st.air ? 13 : 11, dt); q.vy = damp(q.vy, st.air ? st.vy || 0 : 0, 14, dt); q.lk = damp(q.lk, st.look || 0, 4.5, dt); q.up = damp(q.up, st.up || 0, 4, dt); q.er = damp(q.er, st.ears ?? .3, 7, dt); q.slope = damp(q.slope, st.slope || 0, 9, dt); q.tn = damp(q.tn, tn, 6, dt); q.shy = damp(q.shy, st.shy || 0, 7, dt);
  const gz = q.gz, re = q.re, air = q.a, tau = PI * 2, still = 1 - w;
  // the whole of it: up, down and over
  const gal = clamp((q.p - .02) / .05), trot = clamp(q.y / .042) * (1 - gal), c4 = Math.cos(2 * tau * (ph - b / 2)), yy = -q.y * c4 * (1 - gal) + q.y * Math.cos(tau * (ph - .90)) * gal, pit = q.p * Math.sin(tau * (ph - .40)) * gal + q.p * Math.sin(2 * tau * ph) * (1 - gal), sway = Math.sin(tau * (ph - .1)) * .016 * w * (1 - gal);
  const breath = Math.sin(T0 * 1.7) * .5, lean = q.roll = damp(q.roll, clamp(-tn * v * .035, -.30, .30), 5, dt); const rest = q.rest = damp(q.rest, still > .97 && !re && !gz && Math.sin(T0 * .11 + (J.seed || 0) * 2) > .1 ? 1 : 0, 2, dt); q.side = still > .97 && rest < .02 ? (Math.sin(T0 * .055 + (J.seed || 0)) > 0 ? 1 : -1) : q.side;
  const flyp = clamp(-q.vy * .052, -.34, .26) * air, th = q.slope + pit * (1 - air) + flyp - re * .74, lift = (yy * w + .01 * breath * still) * (1 - air) - .015 * rest - .02 * q.shy - gz * .03, B = J.body;
  { const c = Math.cos(-re * .74), s = Math.sin(-re * .74), py = 1.02, pz = -.60; B.rotation.set(th, 0, lean + sway * .8 + rest * q.side * .02, 'YXZ'); B.position.set(sway + rest * q.side * .02, lift + (py - (py * c - pz * s)) - re * .09, (pz - (py * s + pz * c)) + re * .24 - q.shy * .10); }
  N.tr.rotation.set(0, 0, 0); N.tr.scale.set(1 + .008 * breath, 1, 1); const tuck = -q.sp * Math.cos(tau * (ph - .02)) * gal * (1 - air) + air * clamp(-q.vy * .03, -.12, .2) + re * .16; N.pel.rotation.set(tuck, -q.tn * .05 + sway * 1.2, sway * 1.6 + rest * q.side * .035); N.tho.rotation.set(-tuck * .35 - re * .06, q.tn * .06, -sway);
  B.updateMatrix(); N.tr.updateMatrix(); N.pel.updateMatrix(); N.tho.updateMatrix(); m1.multiplyMatrices(B.matrix, N.tr.matrix); mF.multiplyMatrices(m1, N.tho.matrix).invert(); mH.multiplyMatrices(m1, N.pel.matrix).invert(); const bF = th + N.tho.rotation.x, bH = th + tuck, dn = -Math.tan(q.slope);
  // legs
  for (let i = 0; i < 4; i++) {
    const f = i < 2, s = i & 1 ? -1 : 1, k = KEY[i & 1], p = frac(ph - q.o[i]), on = p < b, u = on ? p / b : (p - b) / (1 - b); if (on && !q.was[i] && w > .5 && !st.air && st.foot) st.foot(i, q.g); q.was[i] = on ? 1 : 0;
    // where the toe is, how far off the ground, and which way the hoof's pointing
    let z, y, ga; const g0 = .55 * clamp(r / .5); if (on) { z = r * (1 - 2 * u); ga = g0 * sm(.70, 1, u); y = 0; } else { const u2 = u * u, u3 = u2 * u, sl = -2 * r / b * (1 - b) * (.16 + .5 * b); z = (2 * u3 - 3 * u2 + 1) * -r + (u3 - 2 * u2 + u) * sl + (3 * u2 - 2 * u3) * r + (u3 - u2) * sl; y = (f ? q.uf : q.uh) * hump(Math.pow(u, f ? .82 : .9), 1.15) * w; ga = g0 * (1 - sm(0, .4, u)) + (q.fo * hump(Math.min(1, u * 1.12), 1.1) - .16 * hump((u - .7) / .3) * clamp(r * 2)) * w; }
    // eating, one foot goes in front; a rest, one back foot only pretends
    let zz = Z0[f ? 0 : 1] + z - (f ? 0 : .02 * gal), xx = s * (.145 - .035 * gal) + (on ? 0 : -s * .0) - Math.sin(tau * p) * tn * .035 * w; if (f) zz += gz * (i & 1 ? .15 : -.14) * still; if (!f && rest > .01 && (s > 0) === (q.side > 0)) { ga += .62 * rest; y += .0 * rest; zz += .10 * rest; } if (st.paw && i === 0) { const u4 = frac(T0 * 1.25); y += .16 * hump(u4); zz += .15 * Math.cos(u4 * tau) + .05; ga += .8 * hump(u4); }
    y += dn * zz; const cg = Math.cos(ga), sg = Math.sin(ga), oy = .175, oz = f ? -.145 : -.143; v1.set(xx, y + oy * cg - oz * sg, zz + oy * sg + oz * cg); v1.applyMatrix4(f ? mF : mH); let gl = ga - (f ? bF : bH);
    const P0 = f ? AT.tho : AT.pel; v1.x += P0[0]; v1.y += P0[1]; v1.z += P0[2];
    // off the ground they go wherever's tidy
    if (re > .01 && f) { const t = T0 * 5.2 + i * PI * .8, k1 = sm(.05, .6, re); v2.set(s * .14, .80 + .11 * Math.sin(t), .74 + .10 * Math.cos(t)); v1.lerp(v2, k1); gl = lerp(gl, 1.25 + .3 * Math.sin(t), k1); }
    if (air > .01) { const dw = sm(1.5, -4.5, q.vy) || (q.vy < 1.5 ? clamp((1.5 - q.vy) / 6) : 0); if (f) v2.set(s * .12, lerp(.76, .34, dw) + (i ? .06 : 0), lerp(.66, .84, dw) - (i ? .06 : 0)); else v2.set(s * .13, lerp(.36, .56, dw), lerp(-1.12, -.98, dw) + (i & 1 ? .10 : 0)); v1.lerp(v2, air); gl = lerp(gl, f ? lerp(1.7, -.1, dw) : lerp(.9, 1.0, dw), air); }
    if (f) {
      const S0 = FR[0], P1 = FR[1], sc = clamp(-(v1.z - FR[4][1]) * .34, -.26, .26) + clamp((FR[4][0] - v1.y) * -.10, -.03, .08), c = Math.cos(sc), s1 = Math.sin(sc), hy = P1[0] - S0[0], hz = P1[1] - S0[1], py = S0[0] + hy * c - hz * s1, pz = S0[1] + hy * s1 + hz * c, dx = v1.x - s * LX, L = v1.y - py, rz = clamp(Math.atan2(dx, -L), -.5, .5), [fi, A] = chain(VF, -.9, 1.95, .9, L / Math.cos(rz), v1.z - pz), a1 = -.9 * fi, a2 = (fi > 0 ? 1.95 : .9) * fi;
      N['sc' + k].rotation.set(sc, 0, 0); N['hu' + k].rotation.set(A - sc, 0, rz); N['ra' + k].rotation.x = a1; N['ca' + k].rotation.x = a2; N['pa' + k].rotation.x = gl - A - a1 - a2;
    } else {
      const S0 = HI[0], dx = v1.x - s * LX, L = v1.y - S0[0], rz = clamp(Math.atan2(dx, -L), -.5, .5), [fi, A] = chain(VH, 1, -1.12, -1.0, L / Math.cos(rz), v1.z - S0[1]), a1 = fi, a2 = (fi > 0 ? -1.12 : -1.0) * fi;
      N['fe' + k].rotation.set(A, 0, rz); N['ga' + k].rotation.x = a1; N['me' + k].rotation.x = a2; N['ho' + k].rotation.x = gl - A - a1 - a2;
    }
  }
  // neck and head. They go the other way from the body, to keep the eyes still
  const nod = q.n * w * (gal > .5 ? Math.sin(tau * (ph - .36)) : Math.cos(2 * tau * (ph - .12))) * (1 - air), nk = q.nk * (st.held ? .55 : 1) - q.up * .5 - q.er * .06 * still + rest * .10 - th * .45 * (1 - re * .5) + air * .12 + re * .34, bz = Math.sin(T0 * .7 + (J.seed || 0)) * .02 * still, down = gz * (1 - w * .25) * (st.drink ? 1 - st.drink * .62 : 1), look = q.lk, bite = gz * still * Math.sin(T0 * 1.9) * .035, tw = gz * Math.sin(T0 * .43) * .25;
  if ((q.fl -= dt) < 0) { q.fl = 5 + Math.random() * 9; q.sh = 1; } q.sh = Math.max(0, (q.sh || 0) - dt * 1.1); const shake = still > .8 && gz < .3 && !st.held && q.sh > 0 && (J.seed || 0) % 3 < 1 ? Math.sin(q.sh * 34) * hump(q.sh) * .20 : 0;
  N.n1.rotation.set(nk * .55 + nod * .7 + bz + down * 1.02, look * .26 + q.tn * .05 + tw * .3, look * -.03); N.n2.rotation.set(nk * .28 + nod * .3 + down * .52, look * .30 + q.tn * .06 + tw * .4, 0); N.n3.rotation.set(-q.up * .1 + down * .30, look * .26 + q.tn * .05 + tw * .4, shake * .4); N.hd.rotation.set(-nk * .78 - nod * 1.05 - down * (st.drink ? .95 : 1.08) + q.up * .25 + bite + (st.held ? .10 : 0) + re * .35 - th * .3, look * .22, shake + look * -.08); q.chew = damp(q.chew, gz > .5 || st.chew ? 1 : 0, 3, dt); N.jw.rotation.set(q.chew * .06 * (1 + Math.sin(T0 * 8.5)) + (st.mouth || 0) * .32, 0, q.chew * .05 * Math.sin(T0 * 4.25));
  // ears say what they're thinking, one each
  for (let i = 0; i < 2; i++) { q.flk[i] -= dt; if (q.flk[i] < 0) q.flk[i] = 1.5 + Math.random() * 6; const f = hump(q.flk[i] / .22) * (q.flk[i] < .22 ? 1 : 0), s = i ? -1 : 1, er = q.er, bk = Math.max(0, -er); N[i ? 'eR' : 'eL'].rotation.set(er > 0 ? er * .30 : er * 1.1, s * (.55 * (1 - Math.abs(er)) - bk * .4) + f * s * .9 + clamp(look, -.6, .6) * .5, -s * (.22 * (1 - Math.abs(er))) + s * .1 * er); }
  // hair. It's always a bit late
  q.vv = damp(q.vv, (B.position.y - q.ly) / dt, 25, dt); q.ly = B.position.y; const blow = clamp(v / 11), wind = Math.sin(T0 * 1.3) * .05;
  if ((q.nx -= dt) < 0) { q.nx = 2.5 + Math.random() * 5; q.sw = 1; } q.sw = Math.max(0, q.sw - dt * .8); const sw = still * Math.sin(q.sw * tau * 1.5) * hump(q.sw) * 1.1 + Math.sin(tau * ph) * .10 * w * (1 - gal);
  const tb = [.10 + blow * .95 + trot * .30 + air * .5 - re * .2, blow * .28 + trot * .08 - .02, -blow * .10 - trot * .10, -blow * .16 - trot * .05]; for (let i = 0; i < 4; i++) { const wv = Math.sin(T0 * (5 + blow * 9) - i * 1.25) * (.02 + blow * .10), tx = tb[i] - (i ? 0 : th) + wv + (i ? q.vv * -.05 : 0), tz = (i ? sw * .55 : sw * .75) + Math.sin(T0 * (3 + blow * 6) - i * 1.1) * (.015 + blow * .07) + (i ? 0 : -lean - q.tn * .12) + wind * .6, kk = [150, 90, 70, 60][i], cc = [15, 9, 7, 6][i]; q.vx[i] += (kk * (tx - q.tx[i]) - cc * q.vx[i]) * h; q.tx[i] += q.vx[i] * h; q.vz[i] += (kk * (tz - q.tz[i]) - cc * q.vz[i]) * h; q.tz[i] += q.vz[i] * h; N['t' + (i + 1)].rotation.set(q.tx[i], 0, q.tz[i]); }
  const nr = N.n1.rotation.x; for (let i = 0; i < 3; i++) { const t = -(.05 + blow * .42 + air * .3) + q.vv * -.22 - blow * .16 * Math.sin(T0 * 15 - i * 1.4) - Math.abs(shake) * 2; q.mv[i] += (120 * (t - q.mn[i]) - 10 * q.mv[i]) * h; q.mn[i] = clamp(q.mn[i] + q.mv[i] * h, -1.5, .12); N['m' + (i + 1)].rotation.set(clamp(-(nr + (i ? N.n2.rotation.x : 0) + (i > 1 ? N.n3.rotation.x : 0)) * .8 - th * .6, -1.5, .5) + blow * .55, 0, q.mn[i]); }
  if (J.sh) { const up = Math.max(0, (st.high || 0)), k = clamp(1 - up / 2.5); J.sh.position.y = .03 - up; J.sh.scale.set(.42 * k, 1, 1.02 * k); J.sh.visible = k > .05; J.sh.rotation.x = 0; }
};

// ---- what they sound like
const snd = (x, z, fn, far = 34) => { const C = RH.ctx, d = x === undefined ? 0 : hyp(x - me.x, z - me.z); if (!C || C.state !== 'running' || !S().opt || !S().opt.sound || d > far) return; const g = C.createGain(); g.gain.value = .5 * Math.pow(1 - d / far, 1.6); g.connect(C.destination); fn(C, C.currentTime, g); };
const noise = (C, t, o, d, f, q, v, type = 'bandpass') => { if (!RH.audio.noise) return null; const s = C.createBufferSource(), l = C.createBiquadFilter(), g = C.createGain(); s.buffer = RH.audio.noise; l.type = type; l.frequency.value = f; l.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0006, t + d); s.connect(l); l.connect(g); g.connect(o); s.start(t, Math.random() * 2, d + .05); return { g, l }; };
const clop = (x, z, v, i, soft) => snd(x, z, (C, t, o) => {
  if (soft) { noise(C, t, o, .09, 190 + i * 14, .8, .5 * v, 'lowpass'); return; } const f = [880, 960, 740, 800][i] * (.95 + Math.random() * .1), s = C.createOscillator(), g = C.createGain(); s.type = 'triangle'; s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(f * .55, t + .05); g.gain.setValueAtTime(.20 * v, t); g.gain.exponentialRampToValueAtTime(.0006, t + .075); s.connect(g); g.connect(o); s.start(t); s.stop(t + .09); noise(C, t, o, .035, 1700, 1.2, .28 * v); noise(C, t, o, .07, 260, .7, .22 * v, 'lowpass');
});
const snort = (x, z) => snd(x, z, (C, t, o) => { const n = noise(C, t, o, .55, 720, .8, .30); if (!n) return; const l = C.createOscillator(), a = C.createGain(); l.frequency.setValueAtTime(31, t); l.frequency.linearRampToValueAtTime(17, t + .5); a.gain.value = 420; l.connect(a); a.connect(n.l.frequency); l.start(t); l.stop(t + .6); });
const neigh = (x, z, hi = 1) => snd(x, z, (C, t, o) => {
  const L = 1.25, f = C.createBiquadFilter(), g = C.createGain(), am = C.createGain(); f.type = 'bandpass'; f.frequency.setValueAtTime(1500, t); f.frequency.linearRampToValueAtTime(900, t + L); f.Q.value = 1.1; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.34, t + .07); g.gain.setValueAtTime(.34, t + .55); g.gain.exponentialRampToValueAtTime(.001, t + L);
  for (const [k, v] of [[1, .6], [2.01, .3]]) { const s = C.createOscillator(), q = C.createGain(), vb = C.createOscillator(), vg = C.createGain(); s.type = 'sawtooth'; s.frequency.setValueAtTime(520 * hi * k, t); s.frequency.linearRampToValueAtTime(980 * hi * k, t + .16); s.frequency.linearRampToValueAtTime(760 * hi * k, t + .6); s.frequency.exponentialRampToValueAtTime(330 * hi * k, t + L); q.gain.value = v; vb.frequency.setValueAtTime(9, t); vb.frequency.linearRampToValueAtTime(13, t + L); vg.gain.value = 70 * k; vb.connect(vg); vg.connect(s.frequency); vb.start(t); vb.stop(t + L); s.connect(q); q.connect(f); s.start(t); s.stop(t + L); }
  const tr = C.createOscillator(), tg = C.createGain(); tr.frequency.value = 12; tg.gain.value = .35; am.gain.value = .65; tr.connect(tg); tg.connect(am.gain); tr.start(t); tr.stop(t + L); f.connect(am); am.connect(g); g.connect(o);
}, 60);

// ---- string, rope, rein and trace: n of them, all in one piece. set(i, a, b, how much it hangs)
const cord = (n, r, col, m = 7) => {
  const B = new RH.Builder(); B.flat = 1; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) B.rod([i, j, 0], [i, j + 1, 0], r, col, { n: 3 }); const o = B.one(G.matFlat), p = o.geometry.attributes.position, src = p.array.slice(); o.frustumCulled = false; o.castShadow = false; p.usage = T.DynamicDrawUsage; const per = p.count / n;
  o.set = (i, ax, ay, az, bx, by, bz, sag) => { const dx = bx - ax, dy = by - ay, dz = bz - az, l = hyp(dx, dz) || 1e-3, sx = dz / l, sz = -dx / l; for (let k = i * per; k < (i + 1) * per; k++) { const q = k * 3, u = clamp(src[q + 1] / m), e = src[q] - i, f = src[q + 2], h = -sag * 4 * u * (1 - u); p.array[q] = ax + dx * u + sx * e; p.array[q + 1] = ay + dy * u + h + f; p.array[q + 2] = az + dz * u + sz * e; } p.needsUpdate = true; };
  return o;
};

// ---- the ones that live here
const HR = RH.horses = { COATS, get on() { return !!me.horse; }, mine: null };
const area = (C) => C.W && C.W.root ? C.W : C, NAME = { bay: 'MARDI', black: 'SUIE', grey: 'MADAME AGNEAU', chestnut: 'BISCUIT', pied: 'LES DEUX' };
const solid = (W, r, y1 = 1.5) => { const s = { x0: -r, x1: r, y0: 0, y1, z0: -r, z1: r, move: 1, r, hh: y1, see: 2 }; W.solids.push(s); if (W.movers) W.movers.push(s); return s; }, shift = (s, x, y, z) => { s.x0 = x - s.r; s.x1 = x + s.r; s.z0 = z - s.r; s.z1 = z + s.r; s.y0 = y; s.y1 = y + s.hh; }, drop = (W, s) => { const cut = (l) => { const i = l ? l.indexOf(s) : -1; if (i >= 0) l.splice(i, 1); }; cut(W.solids); cut(W.movers); };
const floor = (W, x, y, z, up = .7) => { const g = W.ground(x, y, z, .12, up); return g > -90 ? g : y; };
const keyOf = (W, x, z) => W.id + ':' + Math.round(x * 2) + ':' + Math.round(z * 2);
const attach = (h) => { const s = Math.sin(h.face), c = Math.cos(h.face), k = h.J.s; h.J.root.position.set(h.x, h.y, h.z); h.J.root.rotation.y = h.face; shift(h.s1, h.x + s * .42 * k, h.y, h.z + c * .42 * k); shift(h.s2, h.x - s * .42 * k, h.y, h.z - c * .42 * k); if (h.d) { h.d.x = h.x; h.d.y = h.y; h.d.z = h.z; } };
const add = (W, x, z, face, o = {}) => {
  const i = Math.abs(Math.round(x * 3.1 + z * 7.7)), coat = COAT[o.coat] ? o.coat : COATS[i % 5], y = o.y ?? floor(W, x, 60, z, 0), J = body(coat, { tack: o.tack, s: o.s || (o.tack === 'collar' ? 1.06 : 1) }); J.seed = i % 23;
  const h = { W, x, y, z, face, coat, tack: o.tack || '', J, o, on: true, v: 0, w: 0, mode: 'stand', t: rnd(i) * 9, home: { x, z, face }, name: o.name || NAME[coat], key: o.key || keyOf(W, x, z), st: { v: 0 }, acc: 0, s1: solid(W, .33), s2: solid(W, .33), see: 0, seen: null, n: 0 };
  Object.assign(h, { remove() { if (h.gone) return; h.gone = 1; W.root.remove(J.root); if (h.rope) W.root.remove(h.rope); drop(W, h.s1); drop(W, h.s2); if (h.d) W.doors = W.doors.filter(d => d !== h.d); const l = W.herd, k = l.indexOf(h); if (k >= 0) l.splice(k, 1); }, say() { h.mouth = 1.2; neigh(h.x, h.z, 1 / J.s); }, rear(t = 1.3) { h.up = t; h.say(); }, go(x, z, v = 1.6) { h.to = { x, z, v }; } });
  h.st.foot = (k, g) => { if (hyp(h.x - me.x, h.z - me.z) < 30) clop(h.x, h.z, [0, .5, .75, .9, 1][g], k, o.soft || W.def.soft); };
  W.root.add(J.root); go(J, 1 / 60, h.st); go(J, 1 / 60, h.st); attach(h); (W.herd ||= []).push(h); return h;
};
const doorOn = (W, h) => { h.d = W.door({ x: h.x, y: h.y, z: h.z, r: 2, label: 'MONTER', when: () => h.on && !h.gone && !h.come && !me.horse && !me.bike && !me.swim && !me.punt && !RH.carry && !me.lad, fn: () => mount(h) }); attach(h); };
HR.make = (coat, o) => { const J = body(coat, o); J.step = (dt, st) => go(J, dt, st); return J; };
HR.stand = (C, x, z, face = 0, o = {}) => {
  const W = area(C); wake(W); const key = keyOf(W, x, z), m = HR.mine; if (o.ride && m && m.W === W && !m.gone && m.key === key) return m;
  const h = add(W, x, z, face, { ...o, tack: o.ride ? 'saddle' : o.tack }); if (o.ride) doorOn(W, h); if (o.drink) h.mode = 'drink'; if (o.tie) { h.rope = cord(1, .012, 0xb89a68); W.root.add(h.rope); } return h;
};
HR.leave = (C, x, z, face, o) => HR.stand(C, x, z, face, { ...o, ride: 1 });
HR.graze = (C, x, z, face = 0, o = {}) => { const h = HR.stand(C, x, z, face, o); h.mode = 'graze'; h.st.graze = 1; h.next = 4 + rnd(x + z) * 8; return h; };
HR.unseen = (C, x, z, o = {}) => { const W = area(C), q = { x, z, r: 14, y: 1.6, ...o }; (W.unseen ||= []).push(q); return q; };

// what's there that you can't see. It can
const what = (W, x, y, z, R) => {
  let b = null, bd = R; const t = (px, pz, r = R, py = y) => { const d = hyp(px - x, pz - z); if (d < Math.min(bd, r) && Math.abs(py - y) < 5) { bd = d; b = { x: px, z: pz, d }; } }, gh = S().gh || {};
  for (const n of W.gho || []) if (n.g && gh[n.g.id] !== 3) t(n.x, n.z, R, n.y); for (const q of W.haunts || []) if (q.length > 2) t(q[0], q[2], R * .7, q[1] - 1); for (const q of W.unseen || []) if (!q.off) t(q.x, q.z, q.r, q.y ?? y); for (const n of W.npcs) if (n.J && (n.J.dv || n.J.mask) && n.on !== false && n.J.root.visible) t(n.x, n.z, R * .6, n.y); return b;
};
// one step towards somewhere. Gives back how far there is left
const walk = (h, x, z, v, dt) => {
  const W = h.W, dx = x - h.x, dz = z - h.z, d = hyp(dx, dz), e = d > .05 ? ang(h.face, Math.atan2(dx, dz)) : 0, w = clamp(e * 2.4, -1, 1) * Math.min(2.2, 1.1 + v * .16); h.w = damp(h.w, w, 6, dt); h.face += h.w * dt; h.v = damp(h.v, v * clamp(1.25 - Math.abs(e) / 1.2, v > 3 ? .3 : 0, 1) * clamp(d / Math.max(.6, v * .28), .15, 1), v > 3 ? 2.6 : 3.4, dt);
  h.s1.off = h.s2.off = true; const n = Math.max(1, Math.ceil(h.v * dt / .2)); let mv = 0;
  for (let i = 0; i < n; i++) { const s = Math.sin(h.face), c = Math.cos(h.face), l = h.v * dt / n + .5, p = { x: h.x + s * l, y: h.y, z: h.z + c * l }; W.push(p, .34, 1.9, .5); const X = p.x - s * .5, Z = p.z - c * .5, g = W.ground(X, h.y, Z, .12, .55); if (g < h.y - 1.3) break; mv += hyp(X - h.x, Z - h.z); h.x = X; h.z = Z; h.y = damp(h.y, g, 14, dt); }
  h.s1.off = h.s2.off = false; h.stuck = h.v > .4 && mv < h.v * dt * .3 ? (h.stuck || 0) + dt : Math.max(0, (h.stuck || 0) - dt); return d;
};
const slope = (h, dt) => { const s = Math.sin(h.face), c = Math.cos(h.face), a = floor(h.W, h.x + s * .55, h.y + .05, h.z + c * .55, .4), b = floor(h.W, h.x - s * .55, h.y + .05, h.z - c * .55, .4); return Math.abs(a - h.y) < .5 && Math.abs(b - h.y) < .5 ? Math.atan2(b - a, 1.1) : 0; };
const mind = (h, dt, W) => {
  if (!h.J.root.parent) { h.remove(); return; } const e = G.cam.position, dc = hyp(h.x - e.x, h.z - e.z), J = h.J; h.t += dt; if (h.ridden) return;
  J.root.visible = h.on && dc < 90; if (h.rope) h.rope.visible = J.root.visible && dc < 30; if (h.s1.off !== !h.on) h.s1.off = h.s2.off = !h.on; if (!h.on) return;
  if (h.pull ? dc > 60 : dc > 50 && h.n > 3 && !h.come) { if (h.pull) attach(h); return; } if (J.mesh.castShadow !== dc < 24) J.mesh.castShadow = dc < 24; h.acc += dt; const every = dc < 20 || h.come ? 1 : dc < 34 ? 2 : 3; h.n++; if (every > 1 && h.acc < every / 60 - .004) { if (h.pull) attach(h); return; } const D = Math.min(h.acc, .08); h.acc = 0;
  const st = h.st, dm = hyp(me.x - h.x, me.z - h.z), near = dm < 5.5 && Math.abs(me.y - h.y) < 2 && !me.hidden;
  if ((h.see -= D) < 0) { h.see = .4 + rnd(h.t) * .3; const was = h.seen; h.seen = dc < 40 ? what(W, h.x, h.y, h.z, 16) : null; if (h.seen && !was && dc < 22) { h.st0 = h.t; if (Math.random() < .6) snort(h.x, h.z); } }
  let look = 0, up = 0, ears = .25, gz = 0, v = 0, w = 0; const at = (p) => clamp(ang(h.face, Math.atan2(p.x - h.x, p.z - h.z)), -1.7, 1.7);
  if (h.come) { come(h, D, W); v = h.v; ears = .9; w = h.w; }
  else if (h.to) { const d = walk(h, h.to.x, h.to.z, h.to.v, D); v = h.v; w = h.w; if (d < .35 || h.stuck > 1) { h.to = null; h.v = 0; h.stuck = 0; } }
  else if (!h.pull) {
    h.v = damp(h.v, 0, 5, D); v = h.v; h.w = 0; if (h.mode === 'graze') {
      gz = 1; if ((h.next -= D) < 0) { h.next = 9 + Math.random() * 12; const a = Math.random() * 6.3, r = Math.sqrt(Math.random()) * (h.o.r ?? 6), x = h.home.x + Math.sin(a) * r, z = h.home.z + Math.cos(a) * r; if (Math.abs(floor(W, x, h.y + 1, z) - h.y) < 1.4 && !(W.waters && W.wet(x, z) !== null)) h.path = { x, z }; }
      if (h.path) { gz = .55; const d = walk(h, h.path.x, h.path.z, .85, D); v = h.v; w = h.w; if (d < .5 || h.stuck > .8) { h.path = null; h.stuck = 0; } }
    } else if (h.mode === 'drink') { gz = (h.t * .07 + J.seed * .13) % 1 < .72 ? 1 : 0; st.drink = h.o.drink; }
  }
  const s = h.seen, stare = s && (h.t - (h.st0 || 0)) % 13 < 8.5; st.paw = 0; st.shy = 0;
  if (h.look) { look = at(h.look); up = .35; ears = .9; gz = 0; }
  else if (stare) { look = at(s); up = .55; ears = 1; gz = 0; h.path = null; st.paw = s.d < 5 && !h.pull && !h.come ? 1 : 0; st.shy = h.pull ? 0 : clamp(1 - s.d / 7); if (!(h.b1 > h.t)) { h.b1 = h.t + 3 + Math.random() * 5; if (s.d < 6) snort(h.x, h.z); } }
  else if (near) { look = at(me) * .75; ears = .7; up = .1; if (dm < 3) gz = 0; } else if (!gz && !h.pull) look = Math.sin(h.t * .23 + J.seed) * .35 * sm(-.2, .5, Math.sin(h.t * .13 + J.seed * 2));
  if (h.up > 0) { h.up -= D; st.rear = h.up > .25 ? 1 : 0; } else st.rear = 0; h.mouth = Math.max(0, (h.mouth || 0) - D); if (h.pull) { v = h.v; w = h.w; look *= .5; }
  st.v = v; st.turn = w; st.look = look; st.up = up; st.ears = h.up > 0 ? -1 : ears; st.graze = gz; st.mouth = h.mouth > 0 ? .7 : 0; st.slope = dc < 30 ? slope(h, D) : 0; attach(h); go(J, D, st);
  if (h.rope && h.rope.visible) { J.root.updateMatrixWorld(true); v3.set(0, -.19, .13).applyMatrix4(J.b.hd.matrixWorld); const t = h.o.tie; h.rope.set(0, v3.x, v3.y, v3.z, t[0], t[1], t[2], .22); }
};

// ---- roads. A list of corners, made round, and measured
const road = (P, o = {}) => {
  let l = P.map(p => [p[0], p[1]]); const loop = !o.open, dir = (p, q) => { const dx = p[0] - q[0], dz = p[1] - q[1], d = hyp(dx, dz) || 1; return [dx / d, dz / d]; };
  if (o.there) { const a = [], b = [], w = o.lane ?? 1.6, n = l.length; for (let i = 0; i < n; i++) { const [dx, dz] = dir(l[Math.min(n - 1, i + 1)], l[Math.max(0, i - 1)]), c = l[i]; a.push([c[0] + dz * w, c[1] - dx * w]); b.unshift([c[0] - dz * w, c[1] + dx * w]); } const e1 = dir(l[n - 1], l[n - 2]), e0 = dir(l[0], l[1]), k = w * 1.7, out = (p, e) => [p[0] + e[0] * k, p[1] + e[1] * k]; l = [...a, out(a[n - 1], e1), out(b[0], e1), ...b, out(b[n - 1], e0), out(a[0], e0)]; }
  const n = l.length, D = [], mark = []; for (let i = 0; i < n; i++) { const c = l[i], p = l[(i + n - 1) % n], q = l[(i + 1) % n]; if (!loop && (i === 0 || i === n - 1)) { mark[i] = D.length; D.push(c); continue; } const a = hyp(p[0] - c[0], p[1] - c[1]), b = hyp(q[0] - c[0], q[1] - c[1]), r = Math.min(4.2, a * .48, b * .48), A = [c[0] + (p[0] - c[0]) / a * r, c[1] + (p[1] - c[1]) / a * r], B = [c[0] + (q[0] - c[0]) / b * r, c[1] + (q[1] - c[1]) / b * r]; for (let k = 0; k <= 8; k++) { const u = k / 8, v = 1 - u; if (k === 4) mark[i] = D.length; D.push([v * v * A[0] + 2 * u * v * c[0] + u * u * B[0], v * v * A[1] + 2 * u * v * c[1] + u * u * B[1]]); } } if (loop) D.push(D[0]);
  const s = [0]; for (let i = 1; i < D.length; i++) s.push(s[i - 1] + hyp(D[i][0] - D[i - 1][0], D[i][1] - D[i - 1][1])); const L = s[s.length - 1]; let k = 0;
  return { L, mark: mark.map(i => s[i]), at(d, out) { d = loop ? ((d % L) + L) % L : clamp(d, 0, L); if (s[k] > d) k = 0; while (k < D.length - 2 && s[k + 1] < d) k++; const u = (d - s[k]) / Math.max(1e-6, s[k + 1] - s[k]); out[0] = lerp(D[k][0], D[k + 1][0], u); out[1] = lerp(D[k][1], D[k + 1][1], u); return out; } };
};

// ---- what they pull. Forward's z, and it stands on y 0 with its axle over the middle
const WD = 0x7a5434, WD2 = 0x5a3c28, IRON = 0x2a2c34, wheel = (B, x, y, z, r, c, n = 10) => { const N = 20, P = (i, q) => { const a = i / N * PI * 2; return [x, y + Math.cos(a) * q, z + Math.sin(a) * q]; }; for (let i = 0; i < N; i++) { B.rod(P(i, r - .035), P(i + 1.06, r - .035), .036, c, { n: 5 }); B.rod(P(i, r - .01), P(i + 1.06, r - .01), .020, IRON, { n: 4 }); } for (let i = 0; i < n; i++) B.rod(P(i * N / n, .06), P(i * N / n, r - .05), .018, c, { n: 5 }); B.rod([x - .09, y, z], [x + .09, y, z], .075, c, { n: 9 }); B.rod([x + Math.sign(x) * .05, y, z], [x + Math.sign(x) * .115, y, z], .04, BRASS, { n: 8 }); };
const shafts = (B, c) => { for (const s of [-1, 1]) { B.rod([s * .52, .98, .7], [s * .40, 1.04, 1.7], .036, c, { n: 6 }); B.rod([s * .40, 1.04, 1.7], [s * .385, 1.10, 2.95], .030, c, { n: 6 }); B.blob(s * .385, 1.10, 2.97, .06, .06, .09, BRASS, { e: 1, u: 8, v: 5 }); B.rod([s * .39, 1.09, 2.6], [s * .36, 1.18, 2.95], .012, STRAP, { n: 4 }); } B.rod([-.50, .98, .95], [.50, .98, .95], .03, c, { n: 6 }); };
const lamp = (B, x, y, z) => { B.box(x, y, z, .11, .16, .11, IRON); B.blob(x, y + .08, z + .03, .09, .11, .09, 0xffc870, { e: .7, emi: 2.4, u: 6, v: 4 }); B.cyl(x, y + .16, z, .05, .07, IRON, { n: 6, taper: .3 }); };
const bed = (B, c, c2, side = .42) => { B.box(0, .90, 0, 1.36, .09, 2.3, c2, { pat: 'plank' }); for (const s of [-1, 1]) { B.box(s * .68, .92, 0, .06, side, 2.36, c); for (const z of [-1.05, -.35, .35, 1.05]) B.box(s * .72, .84, z, .05, side + .14, .07, c2); B.box(s * .68, .92 + side, 0, .09, .045, 2.42, c2); } B.box(0, .92, 1.15, 1.36, side + .1, .06, c); B.box(0, .92, -1.15, 1.36, side - .08, .06, c); B.rod([-.8, .62, 0], [.8, .62, 0], .045, IRON, { n: 7 }); for (const s of [-1, 1]) for (const z of [-.45, .45]) B.rod([s * .55, .9, z], [s * .6, .64, 0], .025, IRON, { n: 5 }); };
const bench = (B, c) => { B.box(0, 1.38, .98, 1.3, .06, .40, c); for (const s of [-1, 1]) B.box(s * .56, .95, .98, .06, .44, .34, WD2); B.box(0, 1.42, .76, 1.3, .30, .045, c); B.push(0, .98, 1.42, 0, 1, .55); B.box(0, 0, 0, 1.2, .04, .46, WD2); B.pop(); };
const KIND = {
  cart: { c: 0x8a5e3a, w: 0xa03a2c, load(B) { for (const [x, z] of [[-.3, -.6], [.32, -.55], [-.05, .05]]) { B.cyl(x, 0, z, .24, .62, WD, { n: 10, taper: .92 }); for (const y of [.08, .30, .52]) B.cyl(x, y, z, .247, .035, IRON, { n: 10 }); } B.blob(.36, .20, .45, .5, .44, .6, 0xb89a68, { e: .75, u: 9, v: 6 }); B.blob(-.38, .16, .55, .42, .36, .5, 0xa88a58, { e: .75, u: 9, v: 6 }); } },
  hay: { c: 0x6a7a4a, w: 0xd8a03a, load(B) { const c = [0xd8b45a, 0xc8a048, 0xe4c472]; for (let i = 0; i < 16; i++) { const a = i * 2.4, k = Math.floor(i / 6), y = .30 + k * .36, w = [.46, .50, .26][k]; B.blob(Math.sin(a) * w, y, -.12 + Math.cos(a) * w * 1.45, .86 + rnd(i) * .2, .56 + rnd(i * 3) * .16, 1.0 + rnd(i * 5) * .2, c[i % 3], { e: .85, u: 9, v: 6 }); } B.blob(0, .55, -.12, 1.2, 1.2, 1.9, c[0], { e: .8, u: 10, v: 6 }); B.push(.35, 1.2, -.7, .3, 1, -.4, .35); B.rod([0, -.3, 0], [0, .75, 0], .018, WD, { n: 5 }); B.pop(); } },
  coal: { c: 0x3a3a44, w: 0x5a5a68, load(B) { for (let i = 0; i < 9; i++) { B.push((i % 3 - 1) * .40, 0, Math.floor(i / 3) * .62 - .72, rnd(i), 1, 0, (rnd(i * 3) - .5) * .16); B.blob(0, .34, 0, .40, .72, .44, i % 2 ? 0x4a4038 : 0x564a3e, { e: .7, u: 8, v: 6 }); for (let j = 0; j < 4; j++) B.blob((rnd(i + j * 3) - .5) * .2, .68 + rnd(j + i) * .05, (rnd(i * 2 + j) - .5) * .2, .13, .11, .13, 0x1c1c22, { e: .4, u: 5, v: 4 }); B.pop(); } } },
  milk: { c: 0xe8e2d0, w: 0x3a7a9a, load(B) { for (let i = 0; i < 6; i++) { const x = (i % 2 - .5) * .62, z = Math.floor(i / 2) * .68 - .72; B.cyl(x, 0, z, .20, .55, 0xc4ccd4, { n: 11 }); B.cyl(x, .55, z, .20, .12, 0xc4ccd4, { n: 11, taper: .6 }); B.cyl(x, .67, z, .125, .10, 0x9aa4ae, { n: 10, taper: 1.15 }); B.cyl(x, .20, z, .207, .03, 0x8a94a0, { n: 11 }); } } }
};
const near = (x, z) => Math.min(hyp(x - me.x, z - me.z), hyp(x - G.cam.position.x, z - G.cam.position.z));
const VEH = {}, build = (f) => { const B = new RH.Builder(); B.flat = 1; B.shut = 1; f(B); return B.one(G.matFlat).geometry; };
const cab = (B) => { // somebody inside. There's always somebody inside
  const c = 0x24222e, r = 0x7a2434; B.box(0, .62, .02, 1.18, .10, 1.5, c); B.box(0, .72, -.62, 1.18, 1.55, .08, c); for (const s of [-1, 1]) { B.box(s * .57, .72, -.18, .06, .72, .90, c); B.box(s * .60, .90, -.18, .02, .36, .66, r); B.box(s * .57, 1.44, -.56, .06, .83, .10, c); B.box(s * .57, 1.44, .24, .06, .83, .08, c); B.rod([s * .56, .72, .72], [s * .56, 1.3, .30], .022, BRASS, { n: 5 }); } B.box(0, 2.25, -.18, 1.30, .07, 1.12, c); B.blob(0, 2.32, -.18, 1.24, .16, 1.04, c, { e: .7, u: 10, v: 5 });
  B.box(0, 1.02, -.34, 1.06, .14, .5, r); B.box(0, 1.16, -.54, 1.06, .62, .10, r); B.box(0, 1.82, -.572, .7, .30, .02, 0xffc870, { emi: .5 }); B.blob(0, 1.62, -.40, .26, .34, .24, 0x0e0c14, { e: 1, u: 9, v: 7 }); B.cyl(0, 1.74, -.40, .21, .03, 0x0e0c14, { n: 12 }); B.cyl(0, 1.76, -.40, .125, .24, 0x0e0c14, { n: 12 }); B.blob(0, 1.25, -.36, .46, .6, .30, 0x0e0c14, { e: .8, u: 9, v: 6 });
  B.box(0, 1.98, -.92, .62, .07, .36, c); B.box(0, 1.50, -.80, .7, .05, .30, WD2); for (const s of [-1, 1]) { B.rod([s * .28, .7, -.66], [s * .28, 1.98, -1.02], .02, IRON, { n: 5 }); lamp(B, s * .68, 1.42, .28); } B.rod([-.72, .62, 0], [.72, .62, 0], .045, IRON, { n: 7 }); shafts(B, c);
};
const hearse = (B) => {
  const c = 0x1e1c26, g = 0x5a6a86; B.box(0, .72, -.35, 1.24, .16, 2.9, c); for (const s of [-1, 1]) for (const z of [-1.7, -.35, 1.0]) { B.rod([s * .56, .88, z], [s * .56, 1.86, z], .035, c, { n: 7 }); B.blob(s * .56, 1.36, z, .10, .10, .10, BRASS, { e: 1, u: 8, v: 5 }); } B.box(0, 1.86, -.35, 1.36, .10, 2.94, c); B.box(0, 1.96, -.35, 1.10, .10, 2.6, c); for (const s of [-1, 1]) for (const z of [-1.75, 1.05]) { B.rod([s * .58, 1.96, z], [s * .58, 2.1, z], .02, BRASS, { n: 5 }); for (let j = 0; j < 5; j++) B.blob(s * .58 + Math.sin(j * 1.3) * .05, 2.2 + j * .045, z + Math.cos(j * 1.3) * .05, .11, .26, .11, 0x14121a, { e: .9, u: 6, v: 5, pinch: .6 }); }
  B.push(0, .90, -.35); B.box(0, 0, 0, .50, .06, 1.9, BRASS); for (const [z, w, d] of [[-.55, .40, .8], [.15, .52, .62], [.62, .44, .34]]) B.box(0, .08, z, w, .30, d, 0x6a4028); B.box(0, .38, 0, .44, .035, 1.72, 0x7a4c30); for (let j = 0; j < 7; j++) B.blob((rnd(j) - .5) * .34, .46, -.6 + j * .2, .15, .13, .15, [0xf4efe6, 0xe8dcc8, 0xd8c8d8][j % 3], { e: .9, u: 6, v: 4 }); B.pop(); for (const s of [-1, 1]) B.box(s * .56, 1.80, -.35, .02, .06, 2.7, g);
  bench(B, c); lamp(B, .70, 1.5, 1.12); lamp(B, -.70, 1.5, 1.12); shafts(B, c); for (const z of [0, -1.5]) B.rod([-.74, .62, z], [.74, .62, z], .045, IRON, { n: 7 });
};
const veh = (k, load) => { const o = KIND[k], f = () => build(B => { if (k === 'cab') return cab(B); if (k === 'hearse') return hearse(B); bed(B, o.c, WD2, k === 'hay' ? .34 : .42); bench(B, o.c); shafts(B, WD); B.push(0, .99, -.1); (load || o.load)(B); B.pop(); lamp(B, .80, 1.12, 1.12); }); return load ? f() : VEH[k] ||= f(); };
const axle = (k, r, c, x) => VEH['w' + k] ||= build(B => { for (const s of [-1, 1]) wheel(B, s * x, 0, 0, r, c); });
const mesh = (g) => { const m = new T.Mesh(g, G.matFlat); m.castShadow = m.receiveShadow = true; return m; };
const DH = 2.5, p0 = [0, 0], pa = [0, 0], pb = [0, 0], OI = ['HÉ !', 'ATTENTION !', 'HOLÀ !', 'LA ROUTE !', 'BOUGE !'];
const cast = (who, i) => (typeof who === 'function' ? who : RH.cast[who] || RH.cast.gil)(i);
const hands = (J, a, f, t) => { for (const s of ['L', 'R']) { J['a' + s].rotation.set(a, 0, s === 'L' ? t : -t); J['f' + s].rotation.set(f, 0, s === 'L' ? -t : t); } };
// is there anybody in the way, and is it you
const ahead = (c, W, x, z, f, far, wide) => {
  const s = Math.sin(f), k = Math.cos(f), hit = (px, pz, py) => { const dx = px - x, dz = pz - z, a = dx * s + dz * k, b = dx * k - dz * s; return a > -.4 && a < far && Math.abs(b) < wide && Math.abs((py ?? c.y) - c.y) < 1.6; }; if (!me.hidden && hit(me.x, me.z, me.y)) return 2;
  for (const n of W.npcs) if (n.on && n.J.root.visible && hit(n.x, n.z, n.y)) return 1; for (const o of W.carts) if (o !== c) { if (hit(o.x, o.z, o.y)) return 1; for (const h of o.hs) if (hit(h.x, h.z, h.y)) return 1; } for (const h of W.herd) if (!h.pull && !h.ridden && hit(h.x, h.z, h.y)) return 1; return 0;
};
const gate = (c, W, dt, x, z, f) => { if ((c.lt = (c.lt || 0) - dt) < 0) { c.lt = .2; c.stop = ahead(c, W, x, z, f, 3.1 + c.v * .8, 1.05); } c.wt = c.stop ? (c.wt || 0) + dt : 0; if (c.stop === 2 && c.wt > .7 && !(c.sh > W.t) && hyp(me.x - x, me.z - z) < 7) { c.sh = W.t + 6; if (c.who) RH.pow(OI[(c.oi = (c.oi || 0) + 1) % OI.length], c.x, c.y + 2.7, c.z, 0); else snort(x, z); } return c.stop || c.halt ? 0 : 1; };
const newCart = (W, c) => { (W.carts ||= []).push(c); c.remove = () => { if (c.gone) return; c.gone = 1; for (const h of c.hs) h.remove(); for (const m of c.ms) W.root.remove(m); for (const s of c.sol) drop(W, s); W.carts = W.carts.filter(q => q !== c); }; return c; };
// the horse goes along the road, and looks where it's going
const along = (c, h, dt) => { c.r.at(c.s + .5, pa); c.r.at(c.s - .5, pb); c.r.at(c.s, p0); const f = Math.atan2(pa[0] - pb[0], pa[1] - pb[1]); h.w = c.v > .1 ? clamp(ang(h.face, f) / Math.max(dt, .001), -2, 2) : 0; h.face = f; h.v = c.v; h.x = p0[0]; h.z = p0[1]; h.y = damp(h.y, floor(c.W, h.x, h.y, h.z), 12, dt); h.st.held = 1; };
const trail = (c, h, L) => { const ax = c.x - h.x, az = c.z - h.z, l = hyp(ax, az) || 1; if (l > L * 3) { c.x = h.x - Math.sin(h.face) * L; c.z = h.z - Math.cos(h.face) * L; } else { c.x = h.x + ax / l * L; c.z = h.z + az / l * L; } c.face = Math.atan2(h.x - c.x, h.z - c.z); };
const reins = (R, H, J, sag = .10) => { H.root.updateMatrixWorld(true); J.root.updateWorldMatrix(true, true); for (const [i, s] of [[0, 1], [1, -1]]) { v3.set(s * .066, -.41, .42).applyMatrix4(H.b.hd.matrixWorld); v4.set(0, -.05, .02).applyMatrix4(J[s > 0 ? 'hL' : 'hR'].matrixWorld); R.set(i, v3.x, v3.y, v3.z, v4.x, v4.y, v4.z, sag); } };
const traces = (R, h, x, y, z, s, k, w) => { const hs = Math.sin(h.face), hk = Math.cos(h.face); for (const e of [-1, 1]) R.set(e > 0 ? 3 : 2, h.x + hk * e * .34 + hs * .40, h.y + 1.10, h.z - hs * e * .34 + hk * .40, x + k * e * w, y, z - s * e * w, .03); };

HR.cart = (C, path, o = {}) => {
  const W = area(C); wake(W); const k = KIND[o.kind] || o.kind === 'cab' || o.kind === 'hearse' ? o.kind : 'cart', r = path.length < 2 ? null : road(path, o); let x, z, f; const s0 = r ? (o.at || 0) * r.L : 0; if (r) { r.at(s0, pa); r.at(s0 + .4, pb); [x, z] = pa; f = Math.atan2(pb[0] - x, pb[1] - z); } else { f = path[0][2] || 0; x = path[0][0] + Math.sin(f) * DH; z = path[0][1] + Math.cos(f) * DH; }
  const dark = k === 'hearse' || k === 'cab', h = add(W, x, z, f, { coat: dark ? 'black' : o.coat, tack: 'collar', y: o.y, soft: o.soft }), g = mesh(veh(k, o.load)), wg = axle(dark ? 'd' : k, .62, dark ? 0x3a2028 : KIND[k].w, .84), ws = (k === 'hearse' ? [0, -1.5] : [0]).map(z => { const w = mesh(wg); w.position.set(0, .62, z); g.add(w); return w; }); h.pull = 1; W.root.add(g);
  const c = newCart(W, { W, kind: k, h, hs: [h], ms: [g], v: 0, s: s0, r, face: f, x: h.x - Math.sin(f) * DH, z: h.z - Math.cos(f) * DH, max: o.v ?? 1.6, who: o.who === undefined ? 'gil' : o.who, sol: [solid(W, .72), solid(W, .5)], hold: 0, roll: 0, jk: 0 }); c.y = floor(W, c.x, h.y + .5, c.z);
  if (c.who) { const J = c.J = cast(c.who, o.i); g.add(J.root); J.root.position.set(0, k === 'cab' ? 1.52 : .90, k === 'cab' ? -.92 : 1.0); if (J.sh) J.sh.visible = false; } const R = c.rein = cord(2, .010, HIDE2); W.root.add(R); c.ms.push(R); const stops = (o.stops || []).map(([i, s]) => [r ? r.mark[i] ?? 0 : 0, s]); let went = 0;
  c.step = (dt) => {
    const d = near(h.x, h.z); if (d > 150) return; const vis = hyp(c.x - G.cam.position.x, c.z - G.cam.position.z) < 95; g.visible = vis; R.visible = vis && d < 26 && !!c.J;
    if (r) { let ok = 0; if (c.hold > 0) c.hold -= dt; else ok = gate(c, W, dt, h.x + Math.sin(h.face) * 1.3, h.z + Math.cos(h.face) * 1.3, h.face); const was = c.v; c.v = ok ? Math.min(c.max, c.v + 1.1 * dt) : Math.max(0, c.v - 4 * dt); if ((was > .1) !== (c.v > .1)) c.jk = 1; c.s += c.v * dt; const now = c.s % r.L; for (const [at, s] of stops) if (went < at && now >= at) c.hold = s; went = now; along(c, h, dt); trail(c, h, DH); c.roll += c.v * dt / .62; }
    c.jk = Math.max(0, c.jk - dt * 1.6); c.y = damp(c.y, floor(W, c.x, h.y + .4, c.z), 12, dt); const s = Math.sin(c.face), q = Math.cos(c.face); shift(c.sol[0], c.x - s * .55, c.y, c.z - q * .55); shift(c.sol[1], c.x + s * .75, c.y, c.z + q * .75); if (!vis) return; if (g.castShadow !== d < 26) { g.castShadow = d < 26; for (const w of ws) w.castShadow = d < 26; }
    g.position.set(c.x, c.y, c.z); const rock = Math.sin(W.t * 5.3) * .010 * clamp(c.v); g.rotation.set(Math.atan2(c.y - h.y, DH) + Math.sin(c.jk * 9) * .02 * c.jk + rock * .5, c.face, rock, 'YXZ'); for (const w of ws) w.rotation.x = c.roll; if (c.J && d < 30 && (d < 14 || (c.n = (c.n || 0) + 1) % 3 === 0)) { RH.pose(c.J, { k: 'sit', v: 0, h: 1 }, W.t, dt); hands(c.J, -.62, -.95, .11); } if (R.visible) reins(R, h.J, c.J);
  };
  c.step(1 / 60); return c;
};

// ---- the tram. It goes to the end, and then the horse walks round and it's the other end
const TL = 5.4, TW = 2.0, FL0 = .40, tramB = (B, o) => {
  const c = o.c ?? 0x8a2a34, cr = 0xf0e4c8, y = FL0; B.box(0, y - .16, 0, TW, .16, TL, WD2); B.box(0, y - .005, 0, TW - .1, .012, TL - .1, 0x9a7048, { pat: 'plank' }); for (const s of [-1, 1]) { B.box(s * (TW / 2 - .02), y - .30, 0, .06, .26, 2.8, c); B.box(s * (TW / 2 + .012), y - .22, 0, .01, .05, 2.6, BRASS); }
  for (const e of [-1, 1]) {
    const z = e * TL / 2; B.box(0, y, z - e * .04, 1.5, .92, .07, c); B.box(0, y + .92, z - e * .04, 1.62, .06, .13, cr); B.box(0, y + .18, z, 1.2, .5, .02, cr); B.push(0, 0, z + e * .014, e > 0 ? 0 : PI); const n = o.no || '7'; B.text(n, 0, y + .27, 0, Math.min(.048, 1.0 / B.measure(n)), c); B.pop(); lamp(B, .62, y + 1.0, z); B.rod([-.85, y - .12, z + e * .10], [.85, y - .12, z + e * .10], .04, IRON, { n: 6 }); B.rod([0, y - .1, z], [0, y - .1, z + e * .32], .035, IRON, { n: 6 }); B.rod([-.5, y + .92, z - e * .16], [-.5, y + 1.18, z - e * .16], .018, BRASS, { n: 5 }); B.rod([-.5, y + 1.18, z - e * .16], [-.3, y + 1.18, z - e * .16], .018, BRASS, { n: 5 });
    const t = e > 0 ? o.to : o.back || o.to; B.push(0, y + 2.17, e * (TL / 2 + .26), e > 0 ? 0 : PI); B.box(0, 0, 0, 1.7, .32, .06, 0x16141c); if (t) B.text(t, 0, .075, .035, Math.min(.026, 1.55 / B.measure(t)), 0xffe0a0, { emi: 1.6 }); B.pop();
  }
  for (const s of [-1, 1]) for (const z of [-TL / 2 + .12, -1.75, -.6, .6, 1.75, TL / 2 - .12]) B.rod([s * (TW / 2 - .07), y, z], [s * (TW / 2 - .07), y + 2.05, z], .03, BRASS, { n: 6 });
  for (const z of [-1.75, -.6, .6, 1.75]) { B.box(0, y + .42, z, TW - .22, .05, .42, WD); B.box(0, y + .46, z, TW - .22, .42, .05, WD); for (const s of [-1, 1]) B.box(s * .8, y, z, .05, .44, .36, c); }
  B.box(0, y + 2.05, 0, TW + .22, .08, TL + .5, c); B.box(0, y + 2.13, 0, TW - .3, .16, TL - .4, cr); B.box(0, y + 2.29, 0, TW - .1, .05, TL - .1, c); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) B.box(s * (TW / 2 - .145), y + 2.16, -2.1 + i * .7, .012, .09, .44, 0xffd890, { emi: .8 }); for (const s of [-1, 1]) { B.box(s * (TW / 2 + .10), y + 1.83, 0, .025, .24, TL + .46, cr); for (let i = 0; i < 12; i++) B.blob(s * (TW / 2 + .10), y + 1.83, -2.7 + i * .49, .03, .14, .36, c, { e: .9, u: 6, v: 4 }); } B.blob(0, y + 1.86, 0, .16, .18, .16, 0xffd890, { e: 1, emi: 2.2, u: 8, v: 6 });
};
HR.tram = (C, path, o = {}) => {
  const W = area(C); wake(W); const r = road(path, { open: 1 }), g = mesh(build(B => tramB(B, o))), wh = [-1.15, 1.15].map(z => { const m = mesh(axle('t', .30, 0x4a4a58, .56)); m.position.set(0, .30, z); g.add(m); return m; }), HD2 = TL / 2 + 2.15, min = TL / 2 + .5, max = r.L - TL / 2 - .5; W.root.add(g); r.at(0, pa); r.at(1, pb); const f = Math.atan2(pb[0] - pa[0], pb[1] - pa[1]), h = add(W, pa[0], pa[1], f, { coat: o.coat || 'grey', tack: 'collar', s: 1.08 }); h.pull = 1;
  const c = newCart(W, { W, kind: 'tram', h, hs: [h], ms: [g], v: 0, dir: 1, s: min, r, max: o.v ?? 2.1, who: o.who === undefined ? 'teddy' : o.who, sol: [], hold: 3, face: f, x: 0, z: 0, turn: 0, roll: 0 }); for (let i = 0; i < 4; i++) c.sol.push(solid(W, .98, FL0));
  if (c.who) { const J = c.J = cast(c.who, o.i); g.add(J.root); if (J.sh) J.sh.visible = false; } c.sit = []; for (let i = 0; i < (o.riders ?? 2); i++) { const J = cast(['marg', 'pell', 'ines', 'gil'][(i + (o.i || 0)) % 4]); g.add(J.root); J.root.position.set(i % 2 ? -.5 : .45, FL0 - .02, [-.52, .68, 1.83, -1.67][i % 4]); if (J.sh) J.sh.visible = false; c.sit.push(J); }
  const R = c.rein = cord(4, .013, HIDE2); W.root.add(R); c.ms.push(R); if (o.rails) { const m = W.part(b => { for (let d = 0; d < r.L; d += .8) { r.at(d, pa); r.at(Math.min(r.L, d + .82), pb); const a = Math.atan2(pb[0] - pa[0], pb[1] - pa[1]), y = floor(W, pa[0], 60, pa[1], 0) + .018, y2 = floor(W, pb[0], 60, pb[1], 0) + .018, sx = Math.cos(a), sz = -Math.sin(a); for (const s of [-.56, .56]) for (const [w, k, u] of [[.085, 0x1c1c24, 0], [.045, 0xa8b4c0, .006]]) b.quad([pa[0] + sx * (s - w), y + u, pa[1] + sz * (s - w)], [pa[0] + sx * (s + w), y + u, pa[1] + sz * (s + w)], [pb[0] + sx * (s + w), y2 + u, pb[1] + sz * (s + w)], [pb[0] + sx * (s - w), y2 + u, pb[1] + sz * (s - w)], k, { wet: .6 }); } }); m.castShadow = false; c.ms.push(m); }
  const put = () => { r.at(c.s + 1.1, pa); r.at(c.s - 1.1, pb); c.x = (pa[0] + pb[0]) / 2; c.z = (pa[1] + pb[1]) / 2; c.face = Math.atan2(pa[0] - pb[0], pa[1] - pb[1]); }; put(); for (const s of c.sol) s.off = true; c.y = floor(W, c.x, 60, c.z, 0);
  c.step = (dt) => {
    const d = near(c.x, c.z); if (d > 170) return; const vis = hyp(c.x - G.cam.position.x, c.z - G.cam.position.z) < 110, x0 = c.x, z0 = c.z, f0 = c.face; g.visible = vis; for (const s of c.sol) s.off = true; let F = c.face + (c.dir > 0 ? 0 : PI);
    if (c.turn > 0) { c.turn = Math.min(1, c.turn + dt * 1.35 / (HD2 * 2 + 2.2)); if (c.turn >= 1) { c.turn = 0; c.dir *= -1; c.hold = 3; } } else if (c.hold > 0) { c.hold -= dt; c.v = damp(c.v, 0, 4, dt); if (c.hold <= 0 && d < 26) fx('ping'); }
    else { const ok = gate(c, W, dt, h.x + Math.sin(F) * 1.3, h.z + Math.cos(F) * 1.3, F), left = c.dir > 0 ? max - c.s : c.s - min; c.v = ok ? Math.min(c.max, Math.max(.25, left * .9), c.v + .8 * dt) : Math.max(0, c.v - 3 * dt); c.s = clamp(c.s + c.dir * c.v * dt, min, max); if (left < .03) { c.v = 0; c.turn = .0001; } }
    put(); c.y = damp(c.y, floor(W, c.x, c.y + .1, c.z, .25), 10, dt);
    { // and whoever's on it comes too
      const dx = me.x - x0, dz = me.z - z0, s = Math.sin(f0), k = Math.cos(f0), lz = dx * s + dz * k, lx = dx * k - dz * s; c.on = !me.horse && !me.bike && Math.abs(lz) < TL / 2 + .1 && Math.abs(lx) < TW / 2 + .15 && me.y > c.y + FL0 - .15 && me.y < c.y + 1.2 && me.air < .1;
      if (c.on && hyp(c.x - x0, c.z - z0) > 1e-5) { const s2 = Math.sin(c.face), k2 = Math.cos(c.face), nx = c.x + lx * k2 + lz * s2, nz = c.z - lx * s2 + lz * k2, at = W.view && W.view.at; if (at) { at.x += nx - me.x; at.z += nz - me.z; } me.x = nx; me.z = nz; if (!S().f.tram1) { S().f.tram1 = 1; toast('Personne ne demande de billet. Personne ne demande rien.', 3); } }
    }
    F = c.face + (c.dir > 0 ? 0 : PI); const sF = Math.sin(F), kF = Math.cos(F); let nf = F;
    if (c.turn) { const a = c.turn * PI, e = HD2 + .2, P = (t) => [Math.cos(t) * e, Math.sin(t) * 2.35], q = P(a), q2 = P(a + .04), lz = q2[0] - q[0], lx = q2[1] - q[1]; h.x = c.x + sF * q[0] + kF * q[1]; h.z = c.z + kF * q[0] - sF * q[1]; nf = Math.atan2(sF * lz + kF * lx, kF * lz - sF * lx); nf += ang(nf, F + PI) * sm(.86, 1, c.turn); nf = F + ang(F, nf) * sm(0, .10, c.turn); h.v = 1.35; }
    else { r.at(c.s + c.dir * HD2, p0); const over = Math.max(0, c.dir > 0 ? c.s + HD2 - r.L : HD2 - c.s); h.x = p0[0] + sF * over; h.z = p0[1] + kF * over; h.v = c.v; }
    h.w = clamp(ang(h.face, nf) / Math.max(dt, .001), -2, 2); h.face = nf; h.y = damp(h.y, floor(W, h.x, h.y + .1, h.z, .4), 12, dt); h.st.held = 1; const s = Math.sin(c.face), k = Math.cos(c.face); c.sol.forEach((q, i) => { const lz = (i - 1.5) * 1.16; q.off = false; shift(q, c.x + s * lz, c.y, c.z + k * lz); q.y0 = c.y - .5; }); R.visible = vis && d < 30 && !c.turn; if (!vis) return; if (g.castShadow !== d < 34) g.castShadow = d < 34;
    g.position.set(c.x, c.y, c.z); g.rotation.set(0, c.face, Math.sin(W.t * 4.1) * .005 * clamp(c.v), 'YXZ'); c.roll += c.dir * c.v * dt / .30; for (const w of wh) w.rotation.x = c.roll; const now = d < 16 || (c.n = (c.n || 0) + 1) % 3 === 0;
    if (c.J && now && d < 34) { c.J.root.position.set(.15, FL0, c.dir * (TL / 2 - .5)); c.J.root.rotation.y = c.dir > 0 ? 0 : PI; RH.pose(c.J, { k: 'idle', v: 0 }, W.t, dt); hands(c.J, -.55, -.95, .10); } if (now && d < 30) c.sit.forEach((J, i) => { J.far = 1; RH.pose(J, { k: 'sit', v: 0, look: Math.sin(W.t * .2 + i * 2) * .5 }, W.t + i * 3, dt); });
    if (R.visible) { if (c.J) reins(R, h.J, c.J, .12); traces(R, h, c.x + sF * (TL / 2 + .28), c.y + FL0 - .10, c.z + kF * (TL / 2 + .28), sF, kF, .30); }
  };
  c.step(1 / 60); return c;
};

// ---- the plough, and a man who's been walking behind one since before there was a road
const PL = 2.95, ploughB = (B) => { for (const s of [-1, 1]) { B.rod([s * .06, .42, .1], [s * .30, .98, -1.05], .028, WD, { n: 6 }); B.rod([s * .30, .98, -1.05], [s * .30, 1.0, -1.28], .032, HIDE2, { n: 6 }); } B.rod([0, .42, -.2], [0, .50, 1.15], .05, WD, { n: 7 }); B.rod([-.19, .72, -.56], [.19, .72, -.56], .02, WD2, { n: 5 }); B.rod([0, .45, .3], [0, .06, .15], .03, IRON, { n: 5 }); const q = [[.02, -.05, .42], [.30, .02, -.28], [.38, .36, -.34], [.03, .34, .12]]; B.quad(...q, 0x8a94a0); B.quad(...q.reverse(), 0x5a626c); wheel(B, .10, .20, .95, .20, IRON, 5); B.rod([-.34, .60, 1.22], [.34, .60, 1.22], .03, WD2, { n: 6 }); };
HR.plough = (C, path, o = {}) => {
  const W = area(C); wake(W); const r = road(path, { there: 1, lane: 1.7, ...o }), g = mesh(VEH.plough ||= build(ploughB)); W.root.add(g); r.at(0, pa); const h = add(W, pa[0], pa[1], 0, { coat: o.coat || 'bay', tack: 'collar', s: 1.1, soft: 1 }); h.pull = 1;
  const c = newCart(W, { W, kind: 'plough', h, hs: [h], ms: [g], v: 0, s: 0, r, max: o.v ?? 1.05, who: o.who === undefined ? 'gil' : o.who, sol: [], face: 0, x: pa[0], z: pa[1] - PL, y: h.y }); if (c.who) { const J = c.J = cast(c.who, o.i); W.root.add(J.root); c.ms.push(J.root); } const R = c.rein = cord(4, .011, HIDE2); W.root.add(R); c.ms.push(R);
  if (o.furrow !== 0) { const m = W.part(b => { for (let d = 0; d < r.L; d += .7) { r.at(d, pa); r.at(d + .72, pb); const a = Math.atan2(pb[0] - pa[0], pb[1] - pa[1]), y = floor(W, pa[0], 60, pa[1], 0), y2 = floor(W, pb[0], 60, pb[1], 0), sx = Math.cos(a), sz = -Math.sin(a), t = .16 + rnd(d) * .05, t2 = .16 + rnd(d + .7) * .05, P = (p, s, u) => [p[0] + sx * s, u, p[1] + sz * s]; for (const [s0, u0, v0, s1, u1, v1, k] of [[-.22, .02, .02, .16, .02, .02, 0x2e2018], [.16, .02, .02, .36, t, t2, 0x5a3c28], [.36, t, t2, .62, .01, .01, 0x6a4830]]) b.quad(P(pa, s0, y + u0), P(pa, s1, y + u1), P(pb, s1, y2 + v1), P(pb, s0, y2 + v0), k); } }); m.castShadow = false; c.ms.push(m); }
  c.step = (dt) => {
    const d = near(h.x, h.z); if (d > 120) return; const vis = d < 80, J = c.J; g.visible = vis; if (J) J.root.visible = vis; R.visible = vis && d < 28; const ok = gate(c, W, dt, h.x + Math.sin(h.face) * 1.3, h.z + Math.cos(h.face) * 1.3, h.face); c.v = ok ? Math.min(c.max, c.v + dt) : Math.max(0, c.v - 3 * dt); c.s += c.v * dt; along(c, h, dt); trail(c, h, PL); c.y = floor(W, c.x, h.y + .3, c.z); if (!vis) return;
    g.position.set(c.x, c.y, c.z); g.rotation.set(Math.sin(W.t * 3.1) * .02 * c.v, c.face, Math.sin(W.t * 2.3) * .03 * c.v, 'YXZ'); const s = Math.sin(c.face), k = Math.cos(c.face); if (J && d < 45) { const X = c.x - s * 1.62, Z = c.z - k * 1.62; J.root.position.set(X, floor(W, X, c.y + .3, Z), Z); J.root.rotation.y = c.face; RH.pose(J, { k: 'idle', v: c.v }, W.t, dt); J.chest.rotation.x += .16; hands(J, -.34, -.72, .06); }
    if (R.visible) { if (J) reins(R, h.J, J, .16); traces(R, h, c.x + s * 1.22, c.y + .60, c.z + k * 1.22, s, k, .32); }
  };
  c.step(1 / 60); return c;
};

// ---- sitting on one. Seat, hands, feet, and the rest of you goes along with it
const a1 = new V3(), a2 = new V3(), a3 = new V3(), a4 = new V3(), u1 = new V3(), u2 = new V3(), tg = new V3(), m4 = new M4(), mT = new M4(), q1 = new Q4(), q2 = new Q4(), q3 = new Q4(), q4 = new Q4(), q5 = new Q4(), qa = new Q4(), qb = new Q4(), qh = new Q4();
const reach = (out, l, t, p, s) => { const len = t.length() || 1e-4, D = clamp(len, l * .32, l * 1.996), e = Math.acos(clamp(D * D / (2 * l * l) - 1, -1, 1)), n = a1.copy(t).divideScalar(len), k = a2.copy(p).addScaledVector(n, -p.dot(n)); if (k.lengthSq() < 1e-6) k.set(0, 0, -s); k.normalize(); const x = a3.crossVectors(n, k).multiplyScalar(s), c = Math.cos(e / 2), z = Math.sin(e / 2); m4.set(x.x, -n.x * c - k.x * z, s * (n.x * z - k.x * c), 0, x.y, -n.y * c - k.y * z, s * (n.y * z - k.y * c), 0, x.z, -n.z * c - k.z * z, s * (n.z * z - k.z * c), 0, 0, 0, 0, 1); out.setFromRotationMatrix(m4); return -s * e; };
let RN = null, IRN = null;
const sit = (J, b, dt) => {
  const d = J.d, H = b.h.J, q = H.st, e = b.t < .5 ? 1 - Math.exp(-lerp(10, 40, b.t / .5) * dt) : 1, so = J.so ||= [0, 0, 0], sv = J.sv ||= [0, 0, 0], h = Math.min(dt, .034), tau = PI * 2, B = H.body, tr = H.b.tr; for (let i = 0; i < 3; i++) { sv[i] += (-150 * so[i] - 13 * sv[i]) * h; so[i] = clamp(so[i] + sv[i] * h, -1.1, 1.1); }
  B.updateMatrix(); tr.updateMatrix(); mT.makeScale(H.s, H.s, H.s).multiply(B.matrix).multiply(tr.matrix); const th = B.rotation.x, rl = B.rotation.z;
  // up and down in the trot, forward and out of it in the gallop, and back a bit when there's nothing in front
  const trot = q.g === 2 && !b.air ? 1 : 0, fast = b.fast = damp(b.fast, b.air ? 1 : q.g >= 3 ? (q.g === 4 ? .85 : .4) : 0, 6, dt), post = trot * Math.max(0, Math.sin(tau * (q.ph - .05))), g1 = Math.sin(tau * (q.ph - .3)), wk = q.g === 1 ? Math.sin(tau * 2 * q.ph) : 0, re = q.re; b.post = damp(b.post, post, 22, dt);
  const px = Math.sin(tau * q.ph) * .012 * q.w * (1 - fast), py = 1.675 + b.post * .085 + fast * (.075 + .02 * g1) - b.sq, pz = -.13 + b.post * .05 + fast * .05 + re * .08; tg.set(px, py / H.s - 1.2, pz).applyMatrix4(mT); const hp = J.hips.position; hp.x = lerp(hp.x, tg.x, e); hp.y = lerp(hp.y, tg.y, e); hp.z = lerp(hp.z, tg.z, e);
  const set = (n, x, y, z) => J[n].quaternion.slerp(q1.setFromEuler(E.set(x, y, z)), e), lean = th * .55 + .05 + b.post * .12 + fast * .50 + re * .75 + b.brk * -.22, lc = .04 + fast * .22 + wk * .02 + b.sq * .8 + re * .15, lr = .06 + fast * .12 + b.sq * .6, nod = lean + lc + lr;
  set('hips', lean, 0, rl * .5); set('chest', lc + so[0] * .35, b.look * .1 + so[1] * .3, -rl * .3 + so[2] * .4); set('rib', lr + so[0] * .4, b.look * .22 + so[1] * .4, -rl * .2 + so[2] * .3); set('neck', -.40 * nod + so[0] * .5, b.look * .4, 0); set('head', -.50 * nod - .03 + so[0] * .4, b.look * .55 + so[1] * .4, -rl * .5 + so[2] * .4); set('cL', 0, -.10, .02); set('cR', 0, .10, -.02);
  q2.multiplyQuaternions(J.hips.quaternion, J.chest.quaternion); a4.copy(J.rib.position).applyQuaternion(q2).add(hp); q2.multiply(J.rib.quaternion); const nk = H.b.n1.rotation.x + H.b.n2.rotation.x * .6;
  for (const s of [-1, 1]) {
    const k = s < 0 ? 'L' : 'R', c = J['c' + k], a = J['a' + k], f = J['f' + k]; tg.set(s * .085, 1.80 - 1.2 - fast * .06 + re * .06, .37 + clamp(nk) * .20 + fast * .06 - b.brk * .16).applyMatrix4(mT); // giving the neck room, in both hands
    q3.multiplyQuaternions(q2, c.quaternion); u1.copy(c.position).applyQuaternion(q2).add(a4); u2.copy(a.position).applyQuaternion(q3).add(u1); qh.copy(q3).invert(); tg.sub(u2).applyQuaternion(qh); u1.set(s * .30, -1, -.55).applyQuaternion(qh); const bend = reach(qa, d.arm, tg, u1, 1); a.quaternion.slerp(qa, e); f.quaternion.slerp(q1.setFromEuler(E.set(bend, 0, 0)), e);
    q5.multiplyQuaternions(q3, a.quaternion).multiply(f.quaternion).invert(); qb.setFromEuler(E.set(-1.25, -s * .25, s * .35, 'YXZ')).premultiply(q5); E.order = 'XYZ'; J['h' + k].quaternion.slerp(qb, e);
  }
  q4.copy(J.hips.quaternion).invert(); const up = Math.sin(clamp(b.t / .6) * PI);
  for (const s of [-1, 1]) {
    const k = s < 0 ? 'L' : 'R', L = J['l' + k], Kn = J['s' + k]; tg.set(s * (.375 + .01), .83 + .075 - 1.2 + (s < 0 ? up * .95 : 0) + b.sq * .3, .0 - fast * .06 - re * .06 - b.brk * -.10 - (s < 0 ? up * .5 : 0)).applyMatrix4(mT); IRN && IRN.at(s, tg.x, tg.y - .085, tg.z); tg.sub(hp).applyQuaternion(q4).sub(L.position); u2.set(s * .85, .10, 1).applyQuaternion(q4); const bend = reach(qa, d.leg, tg, u2, -1); L.quaternion.slerp(qa, e); Kn.quaternion.slerp(q1.setFromEuler(E.set(bend, 0, 0)), e);
    q5.multiplyQuaternions(J.hips.quaternion, L.quaternion).multiply(Kn.quaternion).invert(); qb.setFromEuler(E.set(th * .4 - .16 - .05 * b.post, s * .22, 0, 'YXZ')).premultiply(q5); E.order = 'XYZ'; J['t' + k].quaternion.slerp(qb, e);
  }
  J.k0 = 'horse'; J.tk = 0; if (J.skirt) J.skirt.rotation.x = damp(J.skirt.rotation.x, -.55, 12, dt); if (J.sh) J.sh.visible = false; J.body.rotation.set(0, 0, 0);
};
// the stirrups go where the feet go
const irons = () => { const m = cord(2, .013, HIDE2, 3), g = new T.Group(), f = build(B => { for (const s of [-1, 1]) B.rod([s * .042, .012, 0], [0, .125, 0], .009, STEEL, { n: 5 }); B.box(0, 0, 0, .09, .016, .06, STEEL); }), l = [0, 1].map(() => { const o = mesh(f); g.add(o); return o; }); g.add(m); g.at = (s, x, y, z) => { const o = l[s < 0 ? 0 : 1]; o.position.set(x, y, z); o.rotation.y = s * .22; u1.set(s * .315, 1.36 - 1.2, .02).applyMatrix4(mT); m.set(s < 0 ? 0 : 1, u1.x, u1.y, u1.z, x, y + .12, z, 0); }; return g; };

// ---- on and off
const TOP = 11.5, GR = 19, UP = .48; let wired = 0;
const wire = () => { if (wired) return; wired = 1; for (const [o, l] of [[RH, ['talk', 'scene', 'go', 'downed', 'dana', 'inspect']], [RH.police, ['hide']], [me, ['onLadder', 'grab', 'up']]]) for (const k of l) { const f = o && o[k]; if (f) o[k] = function (...a) { if (me.horse) off(); return f.apply(this, a); }; } const gl = RH.glance; if (gl) RH.glance = async (...a) => me.horse && me.horse.v > 2 ? undefined : gl(...a); };
const tackOn = (h, t) => { if (h.tack === t) return; h.tack = t; h.J.mesh.geometry = horse(h.coat, t); };
const note = (h) => { S().hs = { w: h.W.id, x: h.x, y: h.y, z: h.z, face: h.face, coat: h.coat, name: h.name, s: h.J.s, key: h.key }; };
const mount = (h) => {
  if (!h || h.gone || me.horse || me.bike) return; if (h.tack !== 'saddle') return; const W = h.W, m = me, old = HR.mine; wire(); if (old && old !== h && !old.gone && old.W === W) old.key = '-'; HR.mine = h; delete h.J.root.userData.tw; if (h.d) delete h.d.tw; // it's yours now, wherever it came from
  Object.assign(m, { atk: null, roll: null, flip: undefined, flipT: 0, back: 0, sq: 0, sqv: 0, skid: 0, cover: 0, buf: 0, hopT: 0, vx: 0, vz: 0, vy: 0, air: 0, lean: [0, 0] }); RH.hold(m.J, null); h.ridden = 1; h.come = h.to = h.path = null; h.look = null; h.mode = 'stand'; h.up = 0; h.s1.off = h.s2.off = true; h.J.root.visible = true; h.J.mesh.castShadow = true; if (h.rope) { W.root.remove(h.rope); h.rope = null; }
  const dx = m.x - h.x, dz = m.z - h.z, s = Math.sin(h.face), c = Math.cos(h.face), lx = dx * c - dz * s, lz = dx * s + dz * c; m.horse = { h, W, t: 0, T: 0, v: 0, w: 0, go: 0, air: 0, fast: 0, post: 0, brk: 0, sq: 0, sqv: 0, look: 0, from: [clamp(lx, -1.1, 1.1), clamp(lz, -.8, .8), m.y - h.y], rear: 0, pitch: 0, no: 0, lead: 0, far: 0, big: m.big }; m.x = h.x; m.y = h.y; m.z = h.z; m.face = h.face; m.top = m.y; m.big = 1.22;
  tackOn(h, 'riding'); RN ||= cord(2, .010, HIDE2); IRN ||= irons(); W.root.add(RN); m.J.body.add(IRN); fx('take'); note(h);
  const f = S().f; if (!f.horse1) { f.horse1 = 1; toast(`Celui-ci s’appelle ${h.name}. Il a décidé que tu ferais l’affaire.`, 3); setTimeout(() => me.horse && toast(RH.in.touch ? 'Pousse un peu : au pas. Beaucoup : au trot. ALLEZ pour le reste.' : 'Clic pour galoper, Espace pour sauter, E pour descendre.', 4), 3300); } RH.save();
};
const off = (o = {}) => {
  const m = me, b = m.horse; if (!b) return; m.horse = null; const h = b.h, W = b.W, J = m.J; m.big = b.big; RN.removeFromParent(); IRN.removeFromParent(); J.body.position.set(0, 0, 0); J.body.rotation.set(0, 0, 0); m.lean = [0, 0]; words(0); tackOn(h, 'saddle'); h.ridden = 0; h.s1.off = h.s2.off = false; h.v = 0; h.w = 0; Object.assign(h, { x: m.x, y: b.air ? floor(W, m.x, m.y, m.z, .2) : m.y, z: m.z, face: m.face }); h.home = { x: h.x, z: h.z, face: h.face }; h.st.held = 0; h.st.air = false; h.st.high = 0; if (h.d && !W.doors.includes(h.d)) W.doors.push(h.d); if (!h.J.root.parent) W.root.add(h.J.root); attach(h); note(h);
  if (W !== RH.W && RH.W || o.stay) return; const s = Math.sin(m.face), c = Math.cos(m.face); m.vx = m.vz = 0; for (const [a, e] of [[.98, 0], [-.98, 0], [0, -1.7], [0, 1.9]]) { const p = { x: h.x + c * a + s * e, y: h.y, z: h.z - s * a + c * e }, x = p.x, z = p.z; W.push(p, .27); if (hyp(p.x - x, p.z - z) < .3 && Math.abs(floor(W, p.x, h.y, p.z) - h.y) < .6) { m.x = p.x; m.z = p.z; break; } } m.y = floor(W, m.x, h.y, m.z); m.top = m.y; m.air = 0; m.hopCd = .2; fx('land');
};
// off, and not on purpose
const thrown = (W, nx, nz) => { const m = me, h = m.horse.h; off({ stay: 1 }); Object.assign(m, { vx: nx * 2.6, vz: nz * 2.6, vy: 4.6, air: .1, y: m.y + 1.1, flip: 0, flipT: 0, back: 1, off: 0, hopT: 0, spill: { t: 0 }, safeT: Math.max(m.safeT, .6) }); m.top = m.y - .6; RH.shake(.4); RH.pow('OUF', m.x, m.y + 1.2, m.z, 1); h.say(); const a = h.face + (Math.random() - .5); h.go(h.x + Math.sin(a) * 9, h.z + Math.cos(a) * 9, 7); };

// ---- it comes when it's called. From where, it doesn't say
const come = (h, dt, W) => {
  const m = me, k = h.come; k.t += dt; if (k.t < 0) { h.v = damp(h.v, 0, 5, dt); return; } if (m.horse || W !== RH.W || k.t > 26) { h.come = null; return; } const dx = m.x - h.x, dz = m.z - h.z, d = hyp(dx, dz);
  if (!k.put && d > 34 || h.stuck > .9 || k.t > 14 && !k.last) { // round the back of you, where nobody was looking
    if (k.t > 14) k.last = 1; h.stuck = 0; const y = W.view.yaw; let ok = 0; for (const r of k.put || k.last ? [11, 8, 6] : [30, 24, 18, 12]) { for (const a of [.25, -.25, .7, -.7, 1.2, -1.2, 0]) { const x = m.x + Math.sin(y + a) * r, z = m.z + Math.cos(y + a) * r, g = W.ground(x, m.y + .6, z, .3, 1); if (Math.abs(g - m.y) > 1.6 || W.waters && W.wet(x, z) !== null && W.wet(x, z) > g + .6) continue; const p = { x, y: g, z }; W.push(p, .55, 2, .4); if (hyp(p.x - x, p.z - z) > .05 || !W.sees({ x, y: g + 1.3, z }, { x: m.x, y: m.y + 1.3, z: m.z })) continue; h.x = x; h.z = z; h.y = g; h.face = Math.atan2(m.x - x, m.z - z); h.v = 7; ok = 1; break; } if (ok) break; } k.put = 1;
  }
  const l = Math.max(.01, d), tx = m.x - dx / l * 1.4, tz = m.z - dz / l * 1.4; if (d < 1.85) { h.v = damp(h.v, 0, 7, dt); h.w = 0; if (h.v < .3) { h.come = null; h.home = { x: h.x, z: h.z, face: h.face }; snort(h.x, h.z); note(h); } return; } walk(h, tx, tz, clamp(d * .9, 1.4, 10.5), dt);
};
HR.whistle = () => { const h = HR.mine, W = RH.W; if (!h || h.gone || h.W !== W || me.horse || h.come) return false; fx('whistle'); h.come = { t: -1.1 }; h.to = h.path = null; h.stuck = 0; setTimeout(() => { if (RH.W === W && !h.gone && RH.ctx) { const d = hyp(h.x - me.x, h.z - me.z); neigh(d > 30 ? undefined : h.x, h.z); } }, 750); if (!S().f.horse2) { S().f.horse2 = 1; toast('Quelque part, quelque chose à quatre pattes vient de lever la tête.', 3); } return true; };

// ---- riding it
const SHOUT = ['HÉ !', 'ATTENTION !', 'DOUCEMENT !', 'C’EST UN CHEVAL !', 'MON PIED !', 'HOLÀ !', 'SUR LA ROUTE !', 'ENCORE !'];
const part = (m, b, W) => { // people get out of the way. It's got a lot of right of way
  const s = Math.sin(m.face), c = Math.cos(m.face), far = 2.8 + b.v * .55, see = (n, fn) => { const dx = n.x - m.x, dz = n.z - m.z, f = dx * s + dz * c, l = dx * c - dz * s; if (Math.abs(n.y - m.y) < 1.6 && f > -.6 && f < far && Math.abs(l) < 1.35) fn(l < 0 ? -1 : 1, f); }; if (b.v < 1.4) return;
  for (const n of W.npcs) if (n.on && n.J.body && n.J.root.visible && RH.talking !== n && !n.jump) see(n, (sd) => { n.jump = { t: 0, x: c * sd * 1.35, z: -s * sd * 1.35 }; (W.hops ||= []).push(n); RH.jolt(n.J, -3, sd * 7, sd * 3); RH.pow(SHOUT[(S().f.shouts = (S().f.shouts || 0) + 1) % SHOUT.length], n.x, n.y + 2, n.z, 0); fx('huh'); });
  for (const f of W.foes) if (f.J.body && !f.dead && f.state !== 'down' && !f.custom) see(f, (sd, d) => { if (d > 1.9 || b.v < 2.5 || f.shoved > W.t) return; f.shoved = W.t + 1; const p = b.v > 6 ? 9 : 6; f.kx = (c * sd * .7 + s) * p; f.kz = (-s * sd * .7 + c) * p; f.stun = Math.max(f.stun || 0, 1); f.wind = 0; RH.jolt(f.J, 9, sd * 9, sd * 5); fx('thump'); RH.shake(.15); RH.pow('CATACLOP', f.x, f.y + 1.9, f.z, b.v > 6); if (b.v > 6 && f.struck) f.struck({ k: 'body', d: 1, kb: 9, big: 1, stun: .8 }, null, m); });
};
// is there something low enough across the way, and somewhere to come down
const fence = (W, m, d) => {
  const s = Math.sin(m.face), c = Math.cos(m.face); let top = 0; for (let k = .7; k < d; k += .16) { const x = m.x + s * k, z = m.z + c * k; for (const q of W.around(x, z)) { if (q.off || q.see === 2 && q.move || x < q.x0 - .16 || x > q.x1 + .16 || z < q.z0 - .16 || z > q.z1 + .16 || q.y0 > m.y + 2.4 || q.y1 < m.y + UP + .02) continue; if (q.y1 > m.y + 1.2) return 0; top = Math.max(top, q.y1 - m.y); } } if (!top) return 0;
  const X = m.x + s * (d + 2.2), Z = m.z + c * (d + 2.2), g = W.ground(X, m.y + 1.1, Z, .2, 0); return g > m.y - 2.6 ? top : 0;
};
const jump = (m, b, h) => { m.vy = clamp(Math.sqrt(2 * GR * (h + .38)), 5.6, 7.6); m.air = .06; m.top = m.y; m.hopCd = .5; b.sqv = -1.4; b.air = 1; fx('hop'); snort(); if (b.v > 3) b.v = Math.max(b.v, 5.6); };
const bolt = (m, b) => { if (b.rear > 0 || b.rearCd > b.T) return; b.rear = 1.25; b.rearCd = b.T + 2; b.v = 0; b.go = 0; b.h.mouth = 1.2; neigh(); fx('whoosh2'); if (!S().f.horse3) { S().f.horse3 = 1; toast('Te voilà nettement plus haut que tout à l’heure.', 2.6); } };
const ride = (m, dt, W) => {
  const b = m.horse, h = b.h, I = RH.in, busy = RH.busy() || !!m.held, vw = W.view, hm = RH.hpMax(); RH.arms.tick(dt, W); b.t += dt; b.T += dt; m.now = (m.now || 0) + dt; m.hopCd -= dt; m.hurt -= dt; m.safeT -= dt; m.ouch = (m.ouch || 0) - dt; m.comboT = 0; m.calmT = (m.calmT || 0) + dt; m.stick = null; m.wish = 0; m.cover = 0; if (m.calmT > 3 && (S().hp ?? hm) < hm && !busy && (m.regen = (m.regen || 0) + dt) > 2.4) { m.regen = 0; S().hp++; }
  if (b.t < .62) { I.hit = I.hop = I.use = 0; return pose(m, b, dt, W); }
  if (I.use && !busy) { if (!(RH.near && b.v < 3)) I.use = 0; off(); return m.show(dt, W); }
  const ix = busy ? 0 : I.mx, iy = busy ? 0 : I.my, c0 = Math.cos(vw.yaw + vw.off), s0 = Math.sin(vw.yaw + vw.off), wx = ix * c0 + iy * s0, wz = -ix * s0 + iy * c0, il = Math.min(1, hyp(wx, wz)), slow = (RH.belief > .5 ? .55 : 1) * (W.waters ? RH.swim.wade(m, W) : 1), gnd = m.air < .05, e = il > .12 ? ang(m.face, Math.atan2(wx, wz)) : 0, back = Math.abs(e) > 2.3 && b.v > 3;
  // what's in front of it that isn't in front of you
  if ((b.see = (b.see || 0) - dt) < 0) { b.see = .15; const g = b.gho = what(W, m.x, m.y, m.z, 16); if (g && !b.g0) { b.g0 = 1; snort(); } else if (!g) b.g0 = 0; } const g = b.gho; let shy = 0; if (g) { const a = ang(m.face, Math.atan2(g.x - m.x, g.z - m.z)); g.d = hyp(g.x - m.x, g.z - m.z); if (g.d < 4.4 && Math.abs(a) < 1.05) shy = 1; g.a = a; }
  if (I.hit) { I.hit = 0; if (!busy) { if (b.go) b.go = 0; else { b.go = 1; b.kick = 1; fx('tock'); if (il < .12) b.free = 1.2; RH.jolt(m.J, -2, 0, 0); } } } if (b.free > 0) b.free -= dt; if (il < .12 && !(b.free > 0) || back || busy) b.go = 0;
  if (I.hop) { I.hop = 0; if (!busy && gnd && m.hopCd <= 0) { if (b.v > 1.2) jump(m, b, .75); else bolt(m, b); } }
  if (b.rear > 0) b.rear -= dt;
  // it goes where it's pointed, in its own time
  const w1 = lerp(2.5, 1.45, clamp(b.v / TOP)) * (gnd ? 1 : .25); b.w = damp(b.w, il > .12 && b.rear <= 0 ? clamp(e * 3.4, -w1, w1) : 0, 8, dt); m.face += b.w * dt; const hill = -Math.sin(h.J.st.slope || 0), turn = clamp((Math.abs(e) - .5) / 1.6);
  let VT = busy ? 0 : il < .12 ? b.free > 0 ? TOP : 0 : b.go ? TOP * (1 - .6 * turn) : il < .55 ? 1.75 : 4.3 * (1 - .75 * turn); if (back || b.rear > 0) VT = 0; if (shy && g.d < 4.4) { VT = Math.min(VT, clamp((g.d - 3) * 2.2, 0, 2)); if (il > .5 && b.v < .4) { b.no += dt; if (b.no > .55) { b.no = -4; bolt(m, b); const n = S().f.horseg = (S().f.horseg || 0) + 1; if (n === 1 || n === 5) toast(n === 1 ? 'Il refuse de passer devant ça. Devant quoi, il ne le dit pas.' : 'VOIR, si tu veux. Lui, c’est déjà fait.', 3); } } } else b.no = Math.min(0, b.no + dt);
  if (gnd && b.v > .1 || il > .12 && gnd) { const s = Math.sin(m.face), c = Math.cos(m.face); b.lip = 0; for (let k = 1.5, n = 1.5 + b.v * b.v / 26; k <= n + .01; k += Math.max(.5, (n - 1.5) / 4)) if (m.y - W.ground(m.x + s * k, m.y + .3, m.z + c * k, .16, 0) > 2.4 + k * .7) { b.lip = 1; break; } if (b.lip) { VT = 0; b.go = 0; if (!(b.edge > b.T)) { b.edge = b.T + 6; snort(); if (!S().f.horsee) { S().f.horsee = 1; toast('Il a jeté un œil par-dessus le bord. Il reste ici.', 3); } } } } else b.lip = 0;
  VT *= slow * clamp(1 - hill * 1.2, .55, 1.15); if (gnd) { if (b.v < VT) b.v = Math.min(VT, b.v + (b.v < 1.7 ? 3.4 : b.go ? 7.5 : 4.2) * dt); else b.v = Math.max(VT, b.v - (b.lip ? 15 : back || busy ? 12 : shy ? 16 : il < .12 ? 5.2 : 4.5) * dt); } b.brk = damp(b.brk, gnd && b.v > VT + 1.5 && (il < .12 || back || shy || b.lip) ? 1 : 0, 7, dt);
  // over it, if it's low
  if (gnd && b.v > 4.6 && m.hopCd <= 0) { const t = fence(W, m, 1.15 + b.v * .16); if (t) jump(m, b, t); }
  const n = Math.max(1, Math.ceil(b.v * dt / .16)), prev = m.y, v0 = m.vy; if (m.air > 0) { m.vy = Math.max(-24, v0 - GR * dt); m.y += (v0 + m.vy) / 2 * dt; } m.hit = false;
  for (let i = 0; i < n; i++) {
    const s = Math.sin(m.face), c = Math.cos(m.face), d = b.v * dt / n; m.x += s * d; m.z += c * d; b.far += d;
    for (const [f, r] of [[.92, .27], [.2, .32], [-.55, .30]]) {
      const p = { x: m.x + s * f, y: m.y, z: m.z + c * f }, x = p.x, z = p.z; W.push(p, r, 2.1, UP); const dx = p.x - x, dz = p.z - z, l = hyp(dx, dz); if (l < 1e-5) continue; m.x += dx; m.z += dz; m.hit = true; const nx = dx / l, nz = dz / l, o = -(s * nx + c * nz) * b.v; if (f < 0 || o < .05) continue;
      const side = Math.sign(c * nx - s * nz) || 1; m.face += side * Math.min(.12, .01 + o * dt * .7); if (o > 5.5 && !(b.bump > b.T)) { b.bump = b.T + 1.5; b.go = 0; b.v = 0; b.brk = 1; b.h.mouth = .8; RH.shake(.25); RH.jolt(m.J, 9, side * 3, 0); fx('thump'); neigh(); RH.pow('HOLÀ', m.x + s * 1.6, m.y + 2.6, m.z + c * 1.6, 0); } else b.v = Math.max(0, b.v - o * .55);
    }
    if (m.air > 0) continue; const gy = W.ground(m.x, m.y, m.z, .16, UP), rise = gy - m.y;
    if (rise > -.6) { if (Math.abs(rise) > .10) { b.dy = (b.dy || 0) - rise; b.sqv += .3; } m.y = gy; } else { // it looks over the edge, and then it looks at you
      const deep = m.y - W.ground(m.x + s * .3, m.y, m.z + c * .3, .16, 0); if (deep > 2.4) { m.x -= s * (d + .1); m.z -= c * (d + .1); b.v = 0; b.go = 0; b.brk = 1; if (!(b.edge > b.T)) { b.edge = b.T + 6; snort(); if (!S().f.horsee) { S().f.horsee = 1; toast('Il a jeté un œil par-dessus le bord. Il reste ici.', 3); } } break; } m.air = .06; m.vy = 0; m.top = m.y; b.air = 1; }
  }
  const s = Math.sin(m.face), c = Math.cos(m.face); m.vx = s * b.v; m.vz = c * b.v;
  if (m.air > 0) { const gy = W.ground(m.x, Math.max(m.y, prev), m.z, .16, UP); if (m.y <= gy + .001 && m.vy <= 0) { const v = -m.vy; m.y = gy; m.air = 0; m.vy = 0; b.air = 0; b.sqv += clamp(v * .22, .4, 2); m.top = gy; fx('land'); RH.shake(.12); clop(m.x, m.z, 1, 0, 0); G.bits.burst({ x: m.x + s * .5, y: gy + .05, z: m.z + c * .5 }, 8, { c: [.42, .40, .38], sp: 2, up: 1.4, s: .09, life: .45, vx: m.vx * .3, vz: m.vz * .3 }); } else m.air += dt; } else { m.top = m.y; b.air = 0; m.okT = (m.okT || 0) + dt; }
  if (W.waters) { const w = W.wet(m.x, m.z); if (m.air === 0 && (w === null || w < m.y + .7)) b.dry = [m.x - s * .6, m.y, m.z - c * .6]; else if (w !== null && m.y < w - 1.1 && b.dry) { [m.x, m.y, m.z] = b.dry; b.v = 0; b.go = 0; if (!(b.edge > b.T)) { b.edge = b.T + 6; snort(); toast('Il n’ira pas plus loin dans l’eau.', 2.4); } } }
  if (m.air === 0 && m.okT > .6 && !W.def.noSafe) { m.okT = 0; W.safe = { x: m.x, y: m.y, z: m.z, face: m.face }; } if (m.y < (W.env.kill ?? -30)) { const p = W.safe; m.y = p.y; m.x = p.x; m.z = p.z; m.air = 0; m.vy = 0; off({}); m.place(p); return m.show(dt, W); }
  part(m, b, W);
  // the view comes round behind, if you haven't touched it lately
  const a = ang(vw.yaw, m.face + PI); if (!RH.shot && b.v > 1 && performance.now() - (I.lookT || 0) > 1500 && Math.abs(a) < 2.5) { vw.yaw += clamp(a * 1.7, -1.2, 1.2) * sm(1, 4, b.v) * dt; vw.pitch = damp(vw.pitch, .15, .7, dt); }
  pose(m, b, dt, W);
};
const pose = (m, b, dt, W) => {
  const J = m.J, h = b.h, H = h.J, st = h.st, g = b.gho, gnd = m.air < .05, k = b.t < .62 ? sm(0, .62, b.t) : 1; h.x = m.x; h.y = m.y; h.z = m.z; h.face = m.face; h.v = b.v; attach(h); h.mouth = Math.max(0, (h.mouth || 0) - dt); b.dy = damp(b.dy || 0, 0, 12, dt); H.root.position.y += b.dy; b.sqv += (-190 * b.sq - 17 * b.sqv) * Math.min(dt, .034); b.sq = clamp(b.sq + b.sqv * Math.min(dt, .034), -.06, .14);
  const see = g && g.d < 15; b.look = damp(b.look, see && b.v < 6 ? 0 : clamp(b.w * .5, -.7, .7), 6, dt); st.v = b.v; st.turn = b.w; st.air = !gnd; st.vy = m.vy; st.high = gnd ? 0 : clamp(m.y - W.ground(m.x, m.y + .1, m.z), 0, 6); st.rear = b.rear > .30 ? 1 : 0; st.held = 1; st.graze = 0; st.look = see ? clamp(g.a, -1.3, 1.3) * (b.v > 6 ? .4 : 1) : clamp(b.w * .35, -.4, .4); st.up = see ? .5 : b.brk * .5; st.ears = b.rear > 0 ? -1 : see ? 1 : b.go ? .15 : .55; st.shy = see && g.d < 5 ? 1 : 0; st.paw = 0; st.mouth = h.mouth > 0 ? .7 : 0; st.slope = gnd ? slope(h, dt) : 0; go(H, dt, st);
  H.root.visible = !m.hidden; J.root.visible = !m.hidden && !m.hideMe; J.root.position.set(m.x, m.y + b.dy, m.z); J.root.rotation.y = m.face; sit(J, b, dt); { const f = b.from, u = 1 - k; J.body.position.set((f[0] - J.hips.position.x * 0) * u, (f[2] - .75) * u + Math.sin(k * PI) * .12, f[1] * u); }
  m.scarf.step(dt, m, W); H.root.updateMatrixWorld(true); J.root.updateMatrixWorld(true); RN.visible = J.root.visible && b.t > .4; if (RN.visible) for (const s of [-1, 1]) { v3.set(s * .066, -.41, .42).applyMatrix4(H.b.hd.matrixWorld); v4.set(0, -.05, .02).applyMatrix4(J[s < 0 ? 'hL' : 'hR'].matrixWorld); RN.set(s < 0 ? 0 : 1, v3.x, v3.y, v3.z, v4.x, v4.y, v4.z, .05 + .05 * (1 - b.brk)); }
};
const st0 = me.step, pl0 = me.place, sk0 = me.struck;
me.step = function (dt, W) { const b = this.horse; if (b) { if (b.W !== W || W.def.fly || this.swim || this.lad || this.jump || this.leap || this.pose || this.hidden || b.h.gone || this.bike) off({ stay: 1 }); else return ride(this, dt, W); } st0.call(this, dt, W); };
me.place = function (s) { if (this.horse) off({ stay: 1 }); return pl0.call(this, s); };
me.struck = function (...a) { if (!this.horse) return sk0.apply(this, a); const f = this.face; this.hopT = 0; const r = sk0.apply(this, a), b = this.horse; if (r && b && (b.hits = (b.hits || 0) + 1) > 1) thrown(b.W, -Math.sin(f), -Math.cos(f)); else if (r && b) neigh(); return r; };
HR.mount = mount; HR.off = off;

// ---- the words on the buttons, and everybody else's horses
const $ = (q) => document.querySelector(q), word = (q, s) => { const e = $(q); if (e && s !== null && e.textContent !== s) e.textContent = s; }; let was = 0, hit0 = null;
const words = (on) => { const e = $('#hit'); if (!e || on === was) return; if (on) { hit0 = e.textContent; e.style.fontSize = ''; e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * .84 + 'px'; } else { word('#hit', hit0); e.style.fontSize = ''; } was = on; };
const ut = RH.ui.tick; RH.ui.tick = function (dt) { ut.call(this, dt); const b = me.horse; if (!b || !RH.W) return; words(1); const play = !RH.busy(), u = $('#use'), n = RH.near && b.v < 3 ? RH.near.label : 'DESCENDRE'; word('#hit', b.go ? 'HOLÀ' : 'ALLEZ'); word('#hop', b.v > 1.2 ? 'SAUT' : 'CABRÉ'); if (u) { if (u.classList.contains('off') === play) u.classList.toggle('off', !play); word('#use', RH.in.touch ? n : 'E  ' + n); } };
const wake = (W) => { // the one you left here last time is where you left it
  if (W.woke) return; W.woke = 1; W.herd ||= []; W.carts ||= []; const q = S().hs, m = HR.mine; if (m && m.W !== W) { if (!m.gone && m.J.root.parent) m.J.root.removeFromParent(); HR.mine = null; } if (q && q.w === W.id && COAT[q.coat]) { const h = add(W, q.x, q.z, q.face, { ...q, tack: 'saddle', ride: 1 }); doorOn(W, h); HR.mine = h; }
  const w = { x: 0, y: 0, z: 0, r: 2.6, label: 'SIFFLER', when: () => { const h = HR.mine; return !!h && !h.gone && h.W === RH.W && !h.come && !me.horse && !me.bike && !me.swim && !RH.carry && still > .7 && hyp(h.x - me.x, h.z - me.z) > 11 && !(W.lowT > 0); }, fn: () => HR.whistle() }; W.doors.push(w); W.whis = w;
};
let still = 0; const step0 = RH.Area.prototype.step; RH.Area.prototype.step = function (dt) {
  step0.call(this, dt); if (!this.woke && S().hs && S().hs.w === this.id) wake(this); if (!this.woke) return; const m = me, w = this.whis; still = hyp(m.vx, m.vz) < .4 && !(m.calmT < 3) ? still + dt : 0; if (w) { if (!this.doors.includes(w)) this.doors.push(w); w.x = m.x + 2.4; w.y = m.y; w.z = m.z; }
  if (this.carts.length) for (const c of [...this.carts]) { if (!c.ms[0].parent) c.remove(); else c.step(dt); } if (this.herd.length) for (const h of [...this.herd]) mind(h, dt, this);
};
})();
