// Everything solid in the game is built here from code: boxes, pipes, rounded blobs, neon lettering, street props.
(() => {
const T = THREE, lin = RH.gfx.lin, cache = {};
const L = (c) => Array.isArray(c) ? c : (cache[c] ||= lin(c));
const PAT = { brick: 1, wood: 2, tile: 3, conc: 4, asph: 5, metal: 6, carpet: 7, paper: 8, check: 9, slab: 10, win: 11, winb: 12, leaf: 13, plank: 14, ink: 15 };

const dim = (C, q) => q === 1 ? C : [C[0] * q, C[1] * q, C[2] * q];
const NONE = {}, ONES = [1, 1, 1, 1], at = (e, p) => new T.Vector3(e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12], e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13], e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14]);
const fitted = new Set();
// a letter's edge without the points that hardly turn it
const few = (p) => { if (p.length < 6) return p; const q = p.slice(); for (let i = 0; i < q.length && q.length > 4;) { const a = q[(i + q.length - 1) % q.length], b = q[i], c = q[(i + 1) % q.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; if (Math.abs((c[0] - a[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (c[1] - a[1])) / l < .16) q.splice(i, 1); else i++; } return q; };
const W = { n: 0, id: 0, h: new Map() }, half = (v) => { let r = W.h.get(v); if (r === undefined) W.h.set(v, r = T.DataUtils.toHalfFloat(v)); return r; };
// two flat things in the same place at the same height take it in turns to be seen, and it flickers. So whichever's smaller goes on top, by the
// thickness of a coat of paint. Only what's level or upright, and big enough to notice. fl: everything flat so far in this lot (or the whole place, till that’s sixty thousand), by which way it faces, how far along, and where
const EPS = .004, CL = 6;
const flat = (B, A, D, E, F, q, ar, sig) => {
  const ax = Math.abs(q.y) > .9995 ? 1 : Math.abs(q.x) > .9995 ? 0 : Math.abs(q.z) > .9995 ? 2 : -1; if (ax < 0) return 0; const sg = (ax === 1 ? q.y : ax ? q.z : q.x) > 0 ? 1 : -1, P = (ax === 1 ? A.y : ax ? A.z : A.x) * sg, U = ax === 0 ? 'z' : 'x', V = ax === 1 ? 'z' : 'y';
  const u0 = Math.min(A[U], D[U], E[U], F[U]), u1 = Math.max(A[U], D[U], E[U], F[U]), v0 = Math.min(A[V], D[V], E[V], F[V]), v1 = Math.max(A[V], D[V], E[V], F[V]), i0 = Math.floor(u0 / CL), i1 = Math.floor(u1 / CL), j0 = Math.floor(v0 / CL), j1 = Math.floor(v1 / CL); if ((i1 - i0 + 1) * (j1 - j0 + 1) > 900 || !(P < 4e3 && P > -4e3)) return 0;
  const K = (n, i, j) => (((n + 5e5) * 6 + ax * 2 + (sg > 0 ? 1 : 0)) * 1024 + (i & 1023)) * 1024 + (j & 1023); const M = Builder.fl && Builder.fl.size < 6e4 ? Builder.fl : (B.fl ||= new Map()); let off = 0;
  for (let t = 0; t < 4; t++) {
    const p = P + off, n = Math.round(p / EPS); let hi = -1e9, lo = 1e9;
    for (let m = n - 1; m <= n + 1; m++) for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const l = M.get(K(m, i, j)); if (l) for (const o of l) { if (o.g === sig && o.a === u0 && o.b === u1 && o.c === v0 && o.d === v1 && o.P === P) return o.p - P; if (o.g === sig || Math.abs(o.p - p) > .0022 || Math.min(u1, o.b) - Math.max(u0, o.a) < .03 || Math.min(v1, o.d) - Math.max(v0, o.c) < .03) continue; if (ar <= o.r) hi = Math.max(hi, o.p); else lo = Math.min(lo, o.p); } }
    if (hi > -1e8) off = hi + EPS - P; else if (lo < 1e8 && t < 3) off = lo - EPS - P; else break; if (Math.abs(off) > .017) { off = 0; break; }
  }
  const o = { a: u0, b: u1, c: v0, d: v1, P, p: P + off, r: ar, g: sig }, n = Math.round(o.p / EPS); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = K(n, i, j), l = M.get(k); if (l) l.push(o); else M.set(k, [o]); } return off;
};
class Builder {
  constructor() { this.tris = []; this.solids = []; this.m = new T.Matrix4(); this.stack = []; this.nm = new T.Matrix3(); }
  push(x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) { this.stack.push(this.m.clone()); this.m.multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(s, s, s))); this.nm.getNormalMatrix(this.m); return this; }
  pop() { this.m = this.stack.pop(); this.nm.getNormalMatrix(this.m); return this; }
  // the points of a ball have triangles with nothing in them: those are left out. sz: how big the thing it's part of is
  tri(a, b, c, n, ca, cb, cc, f) { if (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.z - b.z) > 1e-4 && Math.abs(c.x - b.x) + Math.abs(c.y - b.y) + Math.abs(c.z - b.z) > 1e-4 && Math.abs(a.x - c.x) + Math.abs(a.y - c.y) + Math.abs(a.z - c.z) > 1e-4) this.tris.push(this.sz === undefined ? [a, b, c, n, ca, cb, cc, f] : [a, b, c, n, ca, cb, cc, f, f && f[0] > .6 ? this.sz * 3 : this.sz]); } // a light's seen from three times as far off as anything else its size
  // quad a,b,c,d counter-clockwise; k = shade of each corner
  quad(a, b, c, d, col, o = NONE, k = ONES) {
    if (!this.R) { // the quick way: there are a hundred thousand of these in a city
      const e = this.m.elements, A = at(e, a), D = at(e, b), E = at(e, c), F = at(e, d), ux = D.x - A.x, uy = D.y - A.y, uz = D.z - A.z, vx = E.x - A.x, vy = E.y - A.y, vz = E.z - A.z, x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(x * x + y * y + z * z), q = l > 1e-7 ? new T.Vector3(x / l, y / l, z / l) : new T.Vector3().crossVectors(new T.Vector3(vx, vy, vz), new T.Vector3(F.x - A.x, F.y - A.y, F.z - A.z)).normalize(), // (a and b and c in one line: it's the other half that says which way it faces, or it's black)
        N = [q, q, q], C = L(col), s0 = dim(C, k[0]), s1 = k[1] === k[0] ? s0 : dim(C, k[1]), s2 = dim(C, k[2]), s3 = k[3] === k[2] ? s2 : dim(C, k[3]), f = [o.emi || 0, this.flat ? (col * 7 + (col >> 8) * 3 + (col >> 16)) % 25 : o.wet || 0, o.group || 0, PAT[o.pat] || 0];
      if (l > .3) { const w = flat(this, A, D, E, F, q, l, col * 16 + f[3]); if (w) for (const p of [A, D, E, F]) p.addScaledVector(q, w); }
      this.tri(A, D, E, N, s0, s1, s2, f); this.tri(A, E, F, N, s0, s2, s3, f); return this;
    }
    const v = [a, b, c, d].map(p => new T.Vector3(...p).applyMatrix4(this.m)), C = L(col), n = new T.Vector3().crossVectors(v[1].clone().sub(v[0]), v[2].clone().sub(v[0])).normalize();
    const s = k.map(q => [C[0] * q, C[1] * q, C[2] * q]), f = [o.emi || 0, this.flat ? (col * 7 + (col >> 8) * 3 + (col >> 16)) % 25 : o.wet || 0, o.group || 0, PAT[o.pat] || 0];
    // on a ring, anything long is cut into short lengths so it can follow the curve
    if (this.R) { const p = Math.max(Math.abs(v[1].x - v[0].x), Math.abs(v[2].x - v[3].x)), q = Math.max(Math.abs(v[2].x - v[1].x), Math.abs(v[3].x - v[0].x)), m = Math.ceil(Math.max(p, q) / 1.5);
      if (m > 1) { const [A, B, D, E, a, b, d, e] = p >= q ? [0, 1, 2, 3, 0, 1, 2, 3] : [1, 2, 3, 0, 1, 2, 3, 0], mix = (i, j, u) => s[i].map((c, h) => c + (s[j][h] - c) * u), nn = [n, n, n]; for (let i = 0; i < m; i++) { const u = i / m, w = (i + 1) / m, P0 = v[A].clone().lerp(v[B], u), P1 = v[A].clone().lerp(v[B], w), P2 = v[E].clone().lerp(v[D], w), P3 = v[E].clone().lerp(v[D], u), c0 = mix(a, b, u), c1 = mix(a, b, w), c2 = mix(e, d, w), c3 = mix(e, d, u); this.tri(P0, P1, P2, nn, c0, c1, c2, f); this.tri(P0, P2, P3, nn, c0, c2, c3, f); } return this; } }
    this.tri(v[0], v[1], v[2], [n, n, n], s[0], s[1], s[2], f); this.tri(v[0], v[2], v[3], [n, n, n], s[0], s[2], s[3], f); return this;
  }
  // how long something is once it's been put in its place
  size(s) { const e = this.m.elements; return s * Math.hypot(e[0], e[1], e[2]); }
  // what's hung lower than nought (in its own place, or underneath the town) has an underneath as well. fls: heights that are a floor there, where nobody sees one
  // box centred on x,z standing on y. o: solid, pat, topPat, top (colour), emi, taper, no (faces to skip: 'udnsew'), ao
  hung(y) { return this.stack.length > 0 || !this.fls || !this.fls.has(Math.round(y * 20)); }
  box(x, y, z, w, h, d, col, o = {}) {
    const a = w / 2, b = d / 2, t = o.taper ?? 1, A = a * t, B = b * t, Y = y + h, lo = o.emi ? 1 : (o.ao ?? .72), no = o.no || '', k = [lo, lo, 1, 1];
    const p = (sx, sy, sz) => [x + sx * (sy ? A : a), sy ? Y : y, z + sz * (sy ? B : b)];
    if (!no.includes('s')) this.quad(p(-1, 0, 1), p(1, 0, 1), p(1, 1, 1), p(-1, 1, 1), col, o, k);
    if (!no.includes('n')) this.quad(p(1, 0, -1), p(-1, 0, -1), p(-1, 1, -1), p(1, 1, -1), col, o, k);
    if (!no.includes('e')) this.quad(p(1, 0, 1), p(1, 0, -1), p(1, 1, -1), p(1, 1, 1), col, o, k);
    if (!no.includes('w')) this.quad(p(-1, 0, -1), p(-1, 0, 1), p(-1, 1, 1), p(-1, 1, -1), col, o, k);
    if (!no.includes('u')) this.quad(p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1), o.top ?? col, o.topPat === undefined && o.topWet === undefined ? o : { ...o, pat: o.topPat ?? o.pat, wet: o.topWet ?? o.wet });
    if (!no.includes('d') && (y > .02 || this.shut || y < -.02 && this.hung(y))) this.quad(p(-1, 0, -1), p(1, 0, -1), p(1, 0, 1), p(-1, 0, 1), col, o, [lo, lo, lo, lo]);
    if (o.solid) this.solid(x - a, y, z - b, x + a, Y, z + b); return this;
  }
  // a sloping roof you can stand on. The low edge at z0, x0 to x1 and y0 high, the high one at z1. i0, i1: how far across that is, if it isn't the same
  slope(x0, x1, z0, z1, y0, y1, i0 = x0, i1 = x1) { const n = Math.max(1, Math.ceil((y1 - y0) / .28)), d = (z1 - z0) / n; for (let i = 0; i < n; i++) { const t = (i + .5) / n, y = y0 + (y1 - y0) * t, a = x0 + (i0 - x0) * t, b = x1 + (i1 - x1) * t, z = z0 + d * i; if (b - a > .2) this.solid(a, y - .34, Math.min(z, z + d), b, y, Math.max(z, z + d)); } }
  solid(x0, y0, z0, x1, y1, z1, tag) {
    const v = [[x0, y0, z0], [x1, y0, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z0], [x1, y1, z1]].map(p => new T.Vector3(...p).applyMatrix4(this.m)), xs = v.map(p => p.x), ys = v.map(p => p.y), zs = v.map(p => p.z);
    const s = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), z0: Math.min(...zs), z1: Math.max(...zs), tag }; this.solids.push(s); return s;
  }
  cyl(x, y, z, r, h, col, o = {}) {
    const n = o.n || 8, R = r * (o.taper ?? 1), P0 = [], P1 = [], P = (i, up) => (up ? P1 : P0)[i], lo = o.emi ? 1 : .75, sd = [lo, lo, 1, 1]; for (let i = 0; i <= n; i++) { const a = (i + .5) / n * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); P0.push([x + s * r, y + 0, z + c * r]); P1.push([x + s * R, y + h, z + c * R]); }
    const e = this.m.elements, wide = r > .9 && !o.open && !(o.no && o.no.includes('d')) && (y > 1.4 || e[5] > .9 && e[1] * x + e[5] * y + e[9] * z + e[13] > 1.4), lying = r > .2 && !o.open && Math.abs(e[5]) < .7; // wide: a round roof, a big fan: you walk underneath it. lying: a wheel, a tank: it's got two ends
    for (let i = 0; i < n; i++) { this.quad(P(i, 0), P(i + 1, 0), P(i + 1, 1), P(i, 1), col, o, sd); if (R > .01 && !o.open) this.quad([x, y + h, z], P(i, 1), P(i + 1, 1), [x, y + h, z], o.top ?? col, o); if (r > .02 && (this.shut || wide || lying || y < -.02 && this.hung(y))) this.quad([x, y, z], P(i + 1, 0), P(i, 0), [x, y, z], col, o, [lo, lo, lo, lo]); }
    if (o.solid) { const q = Math.max(r, R) * .85; this.solid(x - q, y, z - q, x + q, y + h, z + q); } return this;
  }
  // a rod between two points
  rod(a, b, r, col, o = {}) {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), l = d.length(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
    this.stack.push(this.m.clone()); this.m.multiply(new T.Matrix4().compose(A, q, new T.Vector3(1, 1, 1))); this.nm.getNormalMatrix(this.m); this.cyl(0, 0, 0, r, l, col, { n: 5, ...o }); return this.pop();
  }
  // a rounded box: e near 0 is square, 1 is a ball
  blob(x, y, z, w, h, d, col, o = {}) {
    const e = o.e ?? .55, big = this.lod ? this.size(Math.max(w, h, d)) : 9, flat = this.lod && big < 2.6 && d < Math.min(w, h) * .15, U = Math.min(o.u || 12, flat ? 10 : 99, big < .24 ? 6 : big < .6 ? 8 : big < 1.3 ? 9 : big < 2.6 ? 10 : 99), V = Math.min(o.v || 8, flat ? 6 : 99, big < .24 ? 4 : big < .6 ? 5 : big < 2.6 ? 6 : 99), sp = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p), C = L(col), f = [o.emi || 0, this.flat ? (col * 7 + (col >> 8) * 3 + (col >> 16)) % 25 : o.wet || 0, o.group || 0, PAT[o.pat] || 0], pt = [], nn = [];
    const E = 2 - e, R = []; for (let i = 0; i <= U; i++) { const b = -Math.PI + 2 * Math.PI * (i + .5) / U, cb = Math.cos(b), sb = Math.sin(b); R.push(sp(sb, e), sp(cb, e), sp(sb, E), sp(cb, E)); }
    for (let j = 0; j <= V; j++) { const a = -Math.PI / 2 + Math.PI * j / V, ca = Math.cos(a), sa = Math.sin(a), k = 1 - (o.pinch || 0) * (sa * .5 + .5), c1 = sp(ca, e), s1 = sp(sa, e), c2 = sp(ca, E), s2 = sp(sa, E); for (let i = 0; i <= U; i++) { const q = i * 4;
      pt.push(new T.Vector3(x + w / 2 * c1 * R[q] * k, y + h / 2 * s1, z + d / 2 * c1 * R[q + 1] * k).applyMatrix4(this.m)); nn.push(new T.Vector3(c2 * R[q + 2] / w, s2 / h, c2 * R[q + 3] / d).normalize().applyMatrix3(this.nm).normalize()); } }
    const W = U + 1, sc = nn.map(q => { const k = o.emi ? 1 : .8 + .2 * (q.y * .5 + .5); return [C[0] * k, C[1] * k, C[2] * k]; }), sh = (i) => sc[i];
    for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * W + i, b = a + 1, c = a + W + 1, g = a + W; this.tri(pt[a], pt[b], pt[c], [nn[a], nn[b], nn[c]], sh(a), sh(b), sh(c), f); this.tri(pt[a], pt[c], pt[g], [nn[a], nn[c], nn[g]], sh(a), sh(c), sh(g), f); }
    return this;
  }
  // cut lettering facing south (+z). s: about a seventh of the height. Lit letters get a hard black shadow so they read on any wall
  measure(str) { if (RH.EN) fitted.add(str); return this.wide(str); }
  wide(str) { let w = -.75; for (const c of str.toUpperCase()) { const g = RH.CUT[c]; w += (g ? g[0] : 2.4) + .75; } return w * .84; }
  text(str, x, y, z, s, col, o = {}) {
    let k = s * .84, v = k; const gap = .75, gl = []; let w = 0;
    // a translated sign that nobody measured keeps about the room the English one had: narrower letters first, then smaller ones
    if (RH.EN && !fitted.delete(str) && RH.EN[str]) { const q = this.wide(RH.EN[str]) * 1.1 / this.wide(str); if (q < 1) { k *= q; if (q < .66) v *= q / .66; } }
    for (const c of str.toUpperCase()) { const g = RH.CUT[c]; gl.push([g, w]); w += (g ? g[0] : 2.4) + gap; } w -= gap;
    const X = x - (o.left ? 0 : w * k / 2), Y = (o.top ? y - 7 * s * .84 : y - s * .7) + (s * .84 - v) * (o.top ? 7 : 4), emi = o.emi ?? 1.6, f = { emi, group: o.group || 0 }, Z = z + (o.th || .05) / 2;
    // small print has fewer corners, one shadow instead of two, and isn't there at all from across the city
    const H = this.lod && !this.R ? this.size(7 * v) : 9, own = this.lod && this.sz === undefined; if (own) this.sz = Math.max(H * 1.5, this.size(w * k) * .12);
    const face = (dx, dy, dz, c, q) => { for (const [g, gx] of gl) if (g) for (const p of H < 1.5 ? g.few ||= g[1].map(few) : g[1]) { const at = (p) => [X + (gx + p[0] + dx) * k, Y + (p[1] + dy) * v, Z + dz]; for (let i = 1; i < p.length - 1; i += 2) { const e = p[i + 2] || p[i + 1]; this.quad(at(p[0]), at(p[i]), at(p[i + 1]), at(e), c, q); } } };
    if (emi > .3) for (const d of H < .4 ? [.8] : [.5, 1.0]) face(d, -d, -.012 * d, 0x000000, { pat: 'ink' }); face(0, 0, 0, col, f); if (own) this.sz = undefined; return w * k;
  }
  // fine: small things in lots of their own, so they needn't be drawn from across the city
  mesh(mat = RH.gfx.mat, chunk = 26, fine = 0) {
    const by = new Map(), g = new T.Group(); let lk, la;
    for (const t of this.tris) { const k = chunk ? Math.floor((t[0].x + t[1].x + t[2].x) / 3 / chunk) * 4096 + Math.floor((t[0].z + t[1].z + t[2].z) / 3 / chunk) + (fine && t[8] < .6 ? 1e8 : 0) : 0; if (k !== lk) { lk = k; la = by.get(k); if (!la) by.set(k, la = []); } la.push(t); }
    for (const [k, l] of by) { const m = this.pack(l, mat, this.R); if (k > 5e7) { m.userData.fine = 1; m.castShadow = false; } g.add(m); } this.tris.length = 0; return g; // things that move remember who built them, and with it every triangle: 80 MB of them in the city
  }
  // corners that are alike in every way are kept once, and directions in a quarter of the room. A phone has to hold all of this
  packed(l, mat) {
    // the big things first, so that from a way off the rest needn't be drawn (js/thrift.js). br: how small it's got by then, and how many corners in
    const BR = [2.6, 1.8, 1.3, .9, .6, .4, .27, .18, .12, 0], lots = BR.map(() => []); for (const t of l) { const s = t[8]; lots[s >= 0 ? BR.findIndex(b => s >= b) : 0].push(t); } l = lots.flat(); let bn = 0; const br = lots.map((a, i) => [BR[i], bn += a.length * 3]);
    const m = l.length * 3; if (m > W.n) { W.n = m * 1.3 | 0; W.P = new Float32Array(W.n * 3); W.C = new Float32Array(W.n * 3); W.N = new Int8Array(W.n * 4); W.F = new Uint16Array(W.n * 4); W.X = new Uint32Array(W.n); W.B = new Int32Array(W.n); }
    const { P, C, N, F, X, B } = W, rn = [], rc = [], rf = [], id = ++W.id; let n = 0, k = 0, lf = null, h0 = 0, h1 = 0, h2 = 0, h3 = 0; if (W.h.size > 4000) W.h.clear();
    for (let q = 0; q < l.length; q++) { const t = l[q], nn = t[3], f = t[7]; for (let v = 0; v < 3; v++) {
      const p = t[v], u = nn[v], c = t[4 + v]; let i = -1; if (p.pid === id) { for (let j = p.pat; j >= 0; j = B[j]) { if (rf[j] !== f) continue; const a = rn[j], b = rc[j]; if ((a === u || (a.x === u.x && a.y === u.y && a.z === u.z)) && (b === c || (b[0] === c[0] && b[1] === c[1] && b[2] === c[2]))) { i = j; break; } } } else { p.pid = id; p.pat = -1; }
      if (i < 0) { i = n++; const a = i * 3, b = i * 4; B[i] = p.pat; p.pat = i; rn.push(u); rc.push(c); rf.push(f); P[a] = p.x; P[a + 1] = p.y; P[a + 2] = p.z; N[b] = Math.round(u.x * 127); N[b + 1] = Math.round(u.y * 127); N[b + 2] = Math.round(u.z * 127); C[a] = c[0]; C[a + 1] = c[1]; C[a + 2] = c[2]; if (f !== lf) { lf = f; h0 = half(f[0]); h1 = half(f[1]); h2 = half(f[2]); h3 = half(f[3]); } F[b] = h0; F[b + 1] = h1; F[b + 2] = h2; F[b + 3] = h3; } X[k++] = i; } }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(P.slice(0, n * 3), 3)); G.setAttribute('normal', new T.BufferAttribute(N.slice(0, n * 4), 4, true)); G.setAttribute('color', new T.BufferAttribute(C.slice(0, n * 3), 3)); G.setAttribute('fx', new T.Float16BufferAttribute(F.slice(0, n * 4), 4)); G.setIndex(new T.BufferAttribute(n > 65535 ? X.slice(0, k) : new Uint16Array(X.subarray(0, k)), 1)); G.br = br; const o = new T.Mesh(G, mat); o.castShadow = o.receiveShadow = true; return o;
  }
  pack(l, mat, R) {
    if (this.lod && !R) return this.packed(l, mat);
    const n = l.length * 3, P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), F = new Float32Array(n * 4); let i = 0, j = 0;
    for (let q = 0; q < l.length; q++) {
      const t = l[q], nn = t[3], f = t[7]; for (let v = 0; v < 3; v++, i += 3, j += 4) {
        const p = t[v], m = nn[v], k = t[4 + v];
        if (R) { const a = p.x / R, r = R - p.z, co = Math.cos(a), si = Math.sin(a); P[i] = si * r; P[i + 1] = p.y; P[i + 2] = R - co * r; N[i] = co * m.x - si * m.z; N[i + 1] = m.y; N[i + 2] = si * m.x + co * m.z; }
        else { P[i] = p.x; P[i + 1] = p.y; P[i + 2] = p.z; N[i] = m.x; N[i + 1] = m.y; N[i + 2] = m.z; }
        C[i] = k[0]; C[i + 1] = k[1]; C[i + 2] = k[2]; F[j] = f[0]; F[j + 1] = f[1]; F[j + 2] = f[2]; F[j + 3] = f[3];
      }
    }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setAttribute('normal', new T.BufferAttribute(N, 3)); G.setAttribute('color', new T.BufferAttribute(C, 3)); G.setAttribute('fx', new T.BufferAttribute(F, 4));
    const m = new T.Mesh(G, mat); m.castShadow = m.receiveShadow = true; return m;
  }
  one(mat = RH.gfx.mat) { const m = this.pack(this.tris, mat); this.tris.length = 0; return m; }
}
// everything in a world knows how big it is, so the small things can be left out from far away
for (const [k, s] of [['box', (a) => Math.max(a[3], a[4], a[5])], ['cyl', (a) => Math.max(a[3] * 2 * Math.max(1, (a[6] || NONE).taper ?? 1), a[4])], ['blob', (a) => Math.max(a[3], a[4], a[5])], ['rod', (a) => Math.hypot(a[1][0] - a[0][0], a[1][1] - a[0][1], a[1][2] - a[0][2])]]) { const f = Builder.prototype[k]; Builder.prototype[k] = function (...a) { if (!this.lod || this.sz !== undefined) return f.apply(this, a); this.sz = this.size(s(a)); try { return f.apply(this, a); } finally { this.sz = undefined; } }; }
RH.Builder = Builder; Builder.fitted = fitted; Builder.flat = flat;

// ---- shaders. Asked for one at a time, each has to be finished before the next is begun, and the picture stands still for all of it. So everything a place needs is begun at once, and nothing's drawn until the phone says they're done.
// three.js asks what's in a program the moment it's made, and that's what waits: it's told "nothing" at first, and the truth afterwards
{ const G = RH.gfx, due = [], CAP = 9000; let par, wait = null;
  const list = new Set(), g3 = new T.BufferGeometry(); for (const n of ['position', 'normal', 'color']) g3.setAttribute(n, new T.BufferAttribute(new Float32Array(9), 3));
  // what the moon's shadows are drawn with: three.js keeps its own, but one made the same way gets the same program
  let dark = null; const cast = () => { if (!dark) { const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.BackSide }); dark = [new T.Mesh(g3, m), new T.SkinnedMesh(g3, m)]; } return dark; };
  const begin = (scene, cam, l) => {
    const R = G.r, gl = R.getContext(), had = new Set(R.info.programs), ck = R.debug.checkShaderErrors, seen = new Set(), mats = new Set(), objs = [];
    const add = (o) => { if (!o.material || (o.isInstancedMesh && !o.count)) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) { const g = o.geometry, k = m.id + (o.isSkinnedMesh ? 's' : '') + (o.isInstancedMesh ? 'i' : '') + (o.instanceColor ? 'c' : '') + (g && g.attributes.color ? g.attributes.color.itemSize : '') + (g && g.morphAttributes && g.morphAttributes.position ? 'm' : ''); if (seen.has(k)) continue; seen.add(k); if (m.side === T.DoubleSide && m.blending === T.CustomBlending && m.blendDst === T.OneFactor) m.forceSinglePass = true; mats.add(m); objs.push(o); } };
    const walk = (o) => { add(o); for (const c of o.children) walk(c); }; if (l) l.forEach(add); else { walk(scene); cast().forEach(add); } // some things hide from traverse()
    gl.getProgramParameter = () => 0; R.debug.checkShaderErrors = false; scene.traverse = f => objs.forEach(f); try { R.compile(scene, cam); } finally { delete scene.traverse; delete gl.getProgramParameter; R.debug.checkShaderErrors = ck; }
    const n = R.info.programs.filter(p => !had.has(p)); due.push(...n); return mats;
  };
  const settle = (list) => { // the truth
    const R = G.r, gl = R.getContext(); for (const p of due.splice(0)) { if (!p.program) continue; if (!gl.getProgramParameter(p.program, gl.LINK_STATUS)) console.warn('shader', gl.getProgramInfoLog(p.program)); const a = p.getUniforms(), b = new a.constructor(gl, p.program); a.seq = b.seq; a.map = b.map; p.getAttributes(); }
    for (const m of list) { const P = R.properties.get(m), p = P.currentProgram; if (!p) continue; P.uniformsList = p.getUniforms().constructor.seqWithValue(p.getUniforms().seq, P.uniforms); P.lightsStateVersion = -1; }
  };
  G.first = () => [[G.scene, G.cam], ...[G.pBright, G.pBlur, G.pAo, G.pPlate, G.pOut].map(p => [p.s, G.dummy])];
  // begins whatever's missing in what's about to be seen, and comes back when it can be drawn. hold: draw nothing meanwhile
  G.brew = (jobs = [[G.scene, G.cam]], hold = 1) => {
    const R = G.r, gl = R.getContext(); if (par === undefined) par = gl.getExtension('KHR_parallel_shader_compile'); if (!par) return Promise.resolve();
    for (const j of jobs) for (const m of begin(...j)) list.add(m); if (hold) RH.brewing = true; G.brewT = performance.now();
    return wait ||= new Promise(r => { const f = () => { if (performance.now() - G.brewT < CAP && due.some(p => p.program && !gl.getProgramParameter(p.program, par.COMPLETION_STATUS_KHR))) return setTimeout(f, 8); settle(list); list.clear(); wait = null; RH.brewing = false; r(); }; setTimeout(f, 0); });
  };
  // the kinds of thing that turn up later, begun while you're reading the title: somebody asks for a person, a ghost or a lamp with the moon out or in, and it's there
  G.stock = async () => {
    const s = [], as = (m) => { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; return c; };
    for (const moon of [1, 0]) { const q = new T.Scene(), l = []; for (const o of G.scene.children) if (o.isLight) { const c = new o.constructor(); if (o.castShadow) c.castShadow = true; if (!o.isDirectionalLight || moon) q.add(c); }
      for (const [m, sk] of [[G.mat], [G.matVeil], [G.matFlat], [G.matGlow], [G.matFlat, 1], [G.matVeil, 1], [G.matGlow, 1], [G.coneMat(0xffffff)], [G.ghostMat()], [G.ghostMat(), 1], [G.glowMat(0xffffff)], [G.shade().material], ...(RH.lump ? RH.lump.mats : []).map(m => [m])]) l.push(new (sk ? T.SkinnedMesh : T.Mesh)(g3, as(m))); l.push(...cast()); for (let i = 0; i < l.length; i += 2) s.push([q, G.cam, l.slice(i, i + 2)]); }
    { const q = new T.Scene(); q.add(new T.HemisphereLight(), new T.DirectionalLight()); s.push([q, G.cam, [new T.Mesh(g3, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }))]]); } // the little pictures of what you're carrying
    for (const j of s) { if (RH.going) return; await G.brew([j], 0); await RH.wait(30); }
  };
}

// ---- props. Each takes the builder (B) and, when it glows or matters, the area (W).
const P = RH.props = {};
const IRON = 0x20242c, STEEL = 0x4a5058, WOODC = 0x5a3a26;
P.lamp = (B, W, x, z, o = {}) => {
  const s = o.flip ? -1 : 1, h = o.h || 5.4, c = o.col || 0xffb45c, y = o.y || 0; B.cyl(x, y, z, .16, .5, IRON, { n: 6 }); B.cyl(x, y, z, .075, h, IRON, { n: 6 }); B.rod([x, y + h - .05, z], [x, y + h + .25, z + s * 1.1], .055, IRON); B.box(x, y + h + .1, z + s * 1.35, .34, .16, .8, IRON); B.box(x, y + h + .05, z + s * 1.35, .24, .06, .62, c, { emi: o.dead ? 0 : 3.4, group: o.group || 0 });
  B.solid(x - .12, y, z - .12, x + .12, y + h, z + .12);
  if (!o.dead) { W.light({ x, y: y + h - .5, z: z + s * 1.3, col: c, int: o.int || 2.6, range: 13, flick: o.flick, group: o.group }); W.cone(x, y, z + s * 1.35, h + .05, 2.7, c, .16, o.group); }
};
P.crate = (B, x, y, z, s = .9, c = 0x6b4a30, r = 0) => { B.push(x, y, z, r); B.box(0, 0, 0, s, s, s, c, { pat: 'plank' }); B.pop(); B.solid(x - s / 2, y, z - s / 2, x + s / 2, y + s, z + s / 2); };
P.bin = (B, x, z, c = 0x2c3a38) => { B.cyl(x, 0, z, .34, .95, c, { n: 9, pat: 'metal', solid: 1 }); B.cyl(x, .95, z, .38, .1, IRON, { n: 9 }); };
P.skip = (B, x, z, c = 0x24423e) => { B.box(x, .12, z, 2.2, 1.15, 1.2, c, { pat: 'metal', solid: 1 }); B.box(x, 1.27, z - .05, 2.3, .1, 1.25, IRON); };
P.car = (B, x, z, c, o = {}) => { const s = o.flip ? -1 : 1; B.push(x, 0, z, s < 0 ? Math.PI : 0); B.blob(0, .62, 0, 4.1, .8, 1.75, c, { e: .28, wet: .0 }); B.blob(-.15, 1.13, 0, 2.3, .82, 1.5, 0x0c1118, { e: .3, pinch: .22 }); B.blob(-.15, 1.47, 0, 1.75, .16, 1.25, c, { e: .3 });
  for (const a of [-1.25, 1.25]) for (const b of [-.78, .78]) { B.push(a, .34, b, 0, 1, Math.PI / 2); B.cyl(0, -.12, 0, .34, .24, 0x0a0a0c, { n: 9 }); B.pop(); } B.box(2.0, .6, .55, .1, .16, .34, 0xfff0c0, { emi: o.on ? 3 : .12 }); B.box(2.0, .6, -.55, .1, .16, .34, 0xfff0c0, { emi: o.on ? 3 : .12 }); B.box(-2.02, .66, .55, .08, .14, .34, 0xb02018, { emi: o.on ? 2 : .15 }); B.box(-2.02, .66, -.55, .08, .14, .34, 0xb02018, { emi: o.on ? 2 : .15 }); B.pop(); B.solid(x - 2, 0, z - .85, x + 2, 1.2, z + .85); B.solid(x - 1.2, 1.2, z - .7, x + 1, 1.55, z + .7); };
P.window = (B, x, y, z, w, h, o = {}) => { const lit = o.lit; B.box(x, y - .08, z + .06, w + .3, .1, .26, 0x3a3a42); B.box(x, y, z + .02, w + .16, h + .1, .08, 0x1b1d24); B.box(x, y + .05, z + .07, w, h - .02, .04, lit || 0x0b1220, { emi: lit ? (o.emi ?? .75) : 0, group: o.group || 0 }); B.box(x, y + .05, z + .1, .06, h - .02, .04, 0x1b1d24); B.box(x, y + h * .52, z + .1, w, .06, .04, 0x1b1d24);
  if (o.blind) B.box(x, y + h * (1 - o.blind), z + .095, w, h * o.blind, .02, 0x7b6a50, { emi: lit ? .22 : 0, pat: 'metal' }); };
P.awning = (B, x, y, z, w, d, c, c2) => { const n = Math.round(w / .5), s = w / n; for (let i = 0; i < n; i++) { const X = x - w / 2 + (i + .5) * s, k = i % 2 ? c : c2; B.quad([X - s / 2, y - .55, z + d], [X + s / 2, y - .55, z + d], [X + s / 2, y, z], [X - s / 2, y, z], k); B.quad([X - s / 2, y, z], [X + s / 2, y, z], [X + s / 2, y - .55, z + d], [X - s / 2, y - .55, z + d], k); B.box(X, y - .78, z + d, s, .24, .03, k); } };
P.fence = (B, x0, x1, z, h = 2.6, o = {}) => { const n = Math.round((x1 - x0) / .28); for (let i = 0; i <= n; i++) B.box(x0 + (x1 - x0) * i / n, 0, z, .035, h, .035, 0x3b4148); for (const y of [.15, h * .5, h - .05]) B.box((x0 + x1) / 2, y, z, x1 - x0, .06, .06, 0x3b4148); if (o.solid !== false) B.solid(x0, 0, z - .08, x1, h, z + .08); };
P.pipe = (B, pts, r, c, o) => { for (let i = 1; i < pts.length; i++) B.rod(pts[i - 1], pts[i], r, c, { n: 7, ...o }); };
P.wire = (B, a, b, sag = .5, c = 0x0b0d12, r = .02) => { let p = null; for (let i = 0; i <= 12; i++) { const u = i / 12, q = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]; if (p) B.rod(p, q, r, c, { n: 3, open: 1 }); p = q; } };
P.ac = (B, x, y, z) => { B.box(x, y, z, 1.4, .95, 1, 0x565d63, { pat: 'metal', solid: 1 }); B.cyl(x, y + .95, z, .36, .06, IRON, { n: 9 }); };
P.tank = (B, x, y, z) => { for (const a of [-.8, .8]) for (const b of [-.8, .8]) B.box(x + a, y, z + b, .12, 2.1, .12, IRON); B.cyl(x, y + 2.1, z, 1.25, 2, 0x4c3322, { n: 12, pat: 'plank' }); B.cyl(x, y + 4.1, z, 1.38, .8, 0x23252c, { n: 12, taper: .06 }); B.round(x, y + 2.1, z, 1.22, 2.5); };
P.plant = (B, x, y, z, s = 1, c = 0x2c5a3a) => { B.cyl(x, y, z, .24 * s, .42 * s, 0x6a4030, { n: 8, taper: 1.25 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .55 * s; B.push(x, y + .4 * s, z, a, 1, 0, 0); B.quad([-.07 * s, 0, 0], [.07 * s, 0, 0], [.05 * s, .75 * s, r], [-.05 * s, .75 * s, r], c, {}, [.6, .6, 1, 1]); B.quad([-.05 * s, .75 * s, r], [.05 * s, .75 * s, r], [.07 * s, 0, 0], [-.07 * s, 0, 0], c, {}, [1, 1, .6, .6]); B.pop(); } };
P.shelf = (B, x, y, z, w, h, d, c, fill) => { B.box(x, y, z - d / 2 + .03, w, h, .06, c, { pat: 'plank' }); for (const s of [-1, 1]) B.box(x + s * (w / 2 - .04), y, z, .08, h, d, c); const n = Math.max(2, Math.round(h / .5)); for (let i = 0; i <= n; i++) { const Y = y + (h - .06) * i / n; B.box(x, Y, z, w, .06, d, c); if (fill && i < n) { let X = x - w / 2 + .14, k = 0; while (X < x + w / 2 - .16) { const v = RH.rnd(x * 13 + i * 7 + k++ * 3.1 + z), ww = .07 + v * .13; if (v > .16) B.box(X + ww / 2, Y + .06, z + .02, ww, .2 + v * .2, d * .6, fill[Math.floor(v * 97) % fill.length]); X += ww + .015; } } } B.solid(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2); };
// a box that wants a fuse, and somewhere to find one
P.fusebox = (B, W, x, y, z, o = {}) => { B.box(x, y, z, .7, 1.7, .4, 0x5b6a58, { pat: 'metal', solid: 1 }); B.box(x, y + .8, z + .21, .44, .66, .04, 0x17151c); B.box(x, y + 1.72, z, .16, .2, .16, 0xff5a3a, { emi: 2 }); const on = W.part(q => { q.box(0, .86, .24, .16, .5, .1, 0xff8a2a, { emi: 2 }); q.box(0, 1.74, 0, .2, .2, .2, 0x5ae0a0, { emi: 3 }); }); on.position.set(x, y, z); on.visible = false; let done = 0; W.door({ x, z: z + 1.1, y, r: 1.7, label: () => RH.carry === 'fuse' ? 'PUT THE FUSE IN' : 'LOOK AT IT', when: () => !done, fn: () => { if (RH.carry !== 'fuse') return RH.ui.toast('There’s a fuse missing. It’ll be about.'); RH.carry = null; done = 1; on.visible = true; RH.audio.fx('power'); RH.shake(.2); if (o.onPower) o.onPower(); } }); };
P.fuse = (B, W, x, y, z) => { const m = W.part(q => { q.cyl(0, 0, 0, .13, .08, 0xd8a020, { n: 10 }); q.cyl(0, .08, 0, .1, .4, 0xff8a2a, { n: 10, emi: 1.6 }); q.cyl(0, .48, 0, .13, .08, 0xd8a020, { n: 10 }); }), l = W.light({ x, y: y + .9, z: z + .4, col: 0xff9a4a, int: 1.6, range: 6 }); W.tick((dt, t) => { const on = RH.carry !== 'fuse' && !m.used; m.visible = on; l.off = !on; m.position.set(x, y + .12 + Math.sin(t * 3) * .06, z); m.rotation.y = t * 1.5; }); W.door({ x, z, y, r: 1.6, label: 'TAKE THE FUSE', when: () => RH.carry !== 'fuse' && !m.used, fn: () => { RH.carry = 'fuse'; RH.audio.fx('take'); } }); return m; };
// ---- rooms seen from the south: floor, back wall, and partitions with doorways
P.room = (B, x0, x1, z0, z1, h, o = {}) => {
  const y = o.y || 0, cx = (x0 + x1) / 2, w = x1 - x0; B.box(cx, y - .3, (z0 + z1) / 2, w, .3, z1 - z0, o.floor ?? 0x4a4e58, { pat: o.fp || 'tile', topWet: o.wet ?? .3, solid: y !== 0 }); B.box(cx, y, z0 - .12, w, h, .24, o.wall ?? 0x5a6070, { pat: o.wp || 'conc', top: 0x0d0f16, topPat: 'x' });
  if (o.dado) B.box(cx, y, z0 + .03, w, 1.05, .06, o.dado, { pat: o.dp || 'plank' }); if (o.trim) B.box(cx, y + 1.05, z0 + .05, w, .07, .1, o.trim); B.box(cx, y, z0 + .04, w, .14, .08, 0x15171e);
  B.solid(x0 - .1, y - 1, z0 - 1, x1 + .1, y + h + 4, z0); B.solid(x0 - .1, y - .5, z1, x1 + .1, y + h + 4, z1 + 1);
};
P.wall = (B, x, z0, z1, h, gaps, col, pat, y = 0, up = 4) => {
  let a = z0; for (const [g0, g1, tag] of [...gaps, [z1, z1]]) { if (g0 > a + .01) { B.box(x, y, (a + g0) / 2, .24, h, g0 - a, col, { pat, top: 0x0d0f16, topPat: 'x' }); B.solid(x - .12, y, a, x + .12, y + h + up, g0); } if (g1 > g0) { if (h > 2.5) B.box(x, y + 2.5, (g0 + g1) / 2, .24, h - 2.5, g1 - g0, col, { pat, top: 0x0d0f16, topPat: 'x' }); for (const q of [g0, g1]) B.box(x, y, q, .32, 2.55, .1, 0x15171e); B.box(x, y + 2.5, (g0 + g1) / 2, .32, .1, g1 - g0, 0x15171e); if (tag) B.solid(x - .15, y, g0, x + .15, y + h + up, g1, tag); } a = g1; }
};
// a door panel that slides up out of the way: returns a function (open 0..1)
P.shutter = (W, x, y, z, w, col, o = {}) => { const m = W.part(b => { b.box(0, 0, 0, .1, 2.45, w, col, { pat: 'metal' }); b.box(o.side || -.07, 1.1, 0, .03, .5, w * .6, o.stripe || 0xd8b83a, { emi: .1 }); }); m.position.set(x, y, z); let k = 0; const s = { open: 0, set(v) { s.open = v; k = v; } }; W.tick(dt => { k = RH.damp(k, s.open, 4, dt); m.position.y = y + k * 2.4; m.visible = k < .98; }); return s; };
P.strip = (B, W, x, y, z, w, col, o = {}) => { B.box(x, y, z, w, .08, .16, 0x20242c); B.box(x, y - .05, z, w - .1, .05, .1, col, { emi: o.dead ? 0 : 2.6, group: o.group || 0 }); if (!o.dead) W.light({ x, y: y - .5, z: z + .3, col, int: o.int || 1.6, range: o.range || 9, flick: o.flick, group: o.group || 0 }); };
P.stool = (B, x, z, c = 0x2c3140) => { B.cyl(x, 0, z, .05, .5, IRON); B.cyl(x, .5, z, .24, .1, c, { n: 9 }); };
RH.colL = L;
})();
