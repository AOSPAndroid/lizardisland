// New Avalon International. You can get anywhere from here. Nobody's come back to say what it was like.
// This is the place: the ground, the terminal, the tower, the planes that don't move. What goes on in it is in air2.js
(() => {
const T = THREE, G = RH.gfx, P = RH.props, { clamp, rnd, lerp } = RH, PI = Math.PI, Q = PI / 2, { at } = RH.CITY, DAY = RH.DAY, hyp = Math.hypot;
const K = 0x17151c, WH = 0xf5ecd9, IR = 0x20242c, Y = 0xf2b830, OR = 0xe8873a, CON = 0xa69ca6, COD = 0x6e6674, FLR = 0x74605e, TEAL = 0x2f8a86, MUL = 0x2a2630, WARM = 0xffd9a0, COOL = 0xbfd8ff;
const A = RH.AIR = { H: 9, X0: -64, X1: 56, Z0: 126, Z1: 149, RZ: 225, RX0: -92, RX1: 172, CX: 30, CZ: 137.9 };
RH.town('air', { s: 'On a appelé ton vol. On l’a appelé autrement', s2: 'Toujours là', plan: {
  b: [[-4, 137.5, 120, 23, 9, 0xa69ca6], [80, 141, 9, 8, 24, 0xd8d0c8], [-81, 159, 22, 14, 7, 0xb04a3a], [119, 168, 30, 28, 11, 0x5a6a7a], [156, 168, 30, 28, 11, 0x4a6a7a], [184, 164, 11, 11, 9, 0xd8d0c8], [198, 176, 11, 11, 9, 0xd8d0c8], [184, 188, 11, 11, 9, 0xd8d0c8]],
  road: [[-50, 110, -42, 121], [42, 110, 50, 121], [-60, 114, 58, 121], [-92, 215, 172, 235], [-92, 200, 172, 208]], green: [[-96, 208, 214, 215], [-96, 235, 214, 239]] }, stop: [12, 112.4, 0] });

// ---- helpers, for both files
// everything that stands still is handed over a neighbourhood at a time, or a phone has three hundred things to draw
// what's to be done, a few milliseconds at a time: sorted a few thousand faces at a go, and then a job for each lot
const lots = A.lots = (b, t, { cell = 42, ox = 0, oz = 0, fine = .6, few = 220 } = {}) => { const by = new Map(), g = b.gr = new T.Group(), L = [];
  for (let j = 0; j < t.length; j += 4000) L.push(() => { for (let i = j, e = Math.min(t.length, j + 4000); i < e; i++) { const q = t[i], f = q[8] < fine ? 1 : 0, x = Math.floor((q[0].x + q[1].x + q[2].x) / 3 / cell + ox), z = Math.floor((q[0].z + q[1].z + q[2].z) / 3 / cell + oz), k = (f * 512 + x + 200) * 1024 + z + 200, a = by.get(k); if (a) a.l.push(q); else by.set(k, { f, x, z, l: [q] }); } });
  L.push(() => { const l = [...by.values()], big = l.filter(a => a.l.length > few); for (const a of l) if (a.l.length <= few) { let n = null, d = 9; for (const c of big) { const e = Math.abs(c.x - a.x) + Math.abs(c.z - a.z) + (c.f !== a.f ? .5 : 0); if (e < d && !(c.f && !a.f)) { d = e; n = c; } } if (n && d < 2) { for (const q of a.l) n.l.push(q); a.l = null; } }
    L.unshift(...l.filter(a => a.l).map(a => () => { const m = b.pack(a.l, G.mat); if (a.f) { m.userData.fine = 1; m.castShadow = false; } g.add(m); })); }); return L; };
const GR = {}, ONE = [], anew = A.anew = (id) => { for (const q of ONE) if (q.id === id) { q.k = 0; q.run = null; } }, piece = A.piece = (k, fn) => { const q = GR[k] ||= { n: 0, k: 0, t: [] }; q.n++; RH.piece('air', (C, W, B, S) => RH.slowly(q, C, W, B, S, fn, (all) => { const b = new RH.Builder(); b.lod = 1; const L = lots(b, all); L.push(() => { const m = b.gr; m.userData.still = 1; W.root.add(m); for (const c of m.children) { if (k === 'pi') c.userData.close = 30; if (/^[fhwmy]$/.test(k)) c.castShadow = false; c.geometry.computeBoundingSphere(); c.geometry.computeBoundingBox(); if (c.geometry.boundingBox.max.y < .35) c.castShadow = false; if (W.chunks) W.chunks.push(c); } }); return L; })); };
// one on its own. later: it can wait for the next few milliseconds
const bit = A.bit = (fn, id = 'air') => { const q = { n: 1, k: 0, t: [], id }; ONE.push(q); RH.piece(id, (C, W, B, S) => RH.slowly(q, C, W, B, S, fn, (all) => { for (const t of all) W.B.tris.push(t); return []; })); }, later = A.later = (W, fn) => { W.B.ops ? W.B.ops.push([fn]) : fn(); };
RH.piece('air', () => { for (const k in GR) { GR[k].k = 0; GR[k].run = null; } anew('air'); PN.length = 0; });
const PN = [];
// something that never moves but is too long and thin to be cut up: one thing to draw
const still = A.still = (W, fn, o = {}) => { const m = W.part(fn, o.mat); m.userData.still = 1; m.castShadow = !!o.sh; m.receiveShadow = !o.ns; m.updateMatrix(); m.matrixAutoUpdate = false; return m; };
// a lamp you can see from the other end of a runway: a hard little middle and some air round it. All of them together are one thing to draw
// l: [x, y, z, colour, how wide the glow is, when it blinks (0..1, or nothing if it doesn't)]. hz: how many times a second
const beads = A.beads = (W, l, hz = 1, on = W.root) => {
  const g = new T.BufferGeometry(), at3 = (n, k, f) => g.setAttribute(n, new T.Float32BufferAttribute(l.flatMap(f), k)); at3('position', 3, q => [q[0], q[1], q[2]]); at3('col', 3, q => G.lin(q[3])); at3('q', 2, q => [q[4] || 1.6, q[5] ?? -1]);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: { uTime: G.u.uTime, h: { value: 390 }, k: { value: 1 }, hz: { value: hz } },
    vertexShader: 'attribute vec3 col;attribute vec2 q;uniform float h,uTime,k,hz;varying vec3 c;void main(){vec4 p=modelViewMatrix*vec4(position,1.);float d=max(.6,-p.z),w=q.x*h*projectionMatrix[1][1]*.36/d,m=h/72.;p.xyz*=1.-.3/d;gl_Position=projectionMatrix*p;gl_PointSize=clamp(w,m,min(h*.17,62.*h/390.*min(1.,projectionMatrix[0][0]/projectionMatrix[1][1]*2.2)));float t=fract(uTime*hz-q.y);c=col*k*exp(-d*.0016)*mix(.5,1.,smoothstep(6.,34.,d))*(q.y<0.?1.:.12+2.6*exp(-7.*t))*smoothstep(1.2,8.,d);}',
    fragmentShader: 'varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.,a=max(0.,1.-r);gl_FragColor=vec4(c*(smoothstep(.34,.14,r)*3.+a*a*.2+a*a*a*a*.7),0.);}' });
  const p = new T.Points(g, m); g.computeBoundingSphere(); p.onBeforeRender = (r) => { const t = r.getRenderTarget(); m.uniforms.h.value = t ? t.height : 390; }; p.renderOrder = 1; on.add(p); return p; };
// what's strung between the posts. It's too thin to see from any way off, so it isn't there until you're near
const wires = A.wires = (W, x0, z0, x1, z1, fn, near = 46) => { const l = hyp(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 32)); for (let i = 0; i < n; i++) { const p = (k) => [x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n], a = p(i), b = p(i + 1); const m = still(W, B => fn(B, a[0], a[1], b[0], b[1], l / n), { ns: 1 }); m.userData.close = near; } };
const words = A.words = (B, t, x, y, z, r, s, c = WH, w = 0, o = {}) => { const m = B.measure(t); B.push(x, y, z, r, 1, o.rx || 0); B.text(t, 0, 0, 0, w ? Math.min(s, w / m) : s, c, { emi: .9, ...o }); B.pop(); };
const INK = { emi: 0, th: .02, top: 1 };
// airport yellow: you know where you are with it
const way = A.way = (B, x, y, z, r, t, o = {}) => { const s = o.s || .06, w = o.w || B.measure(t) * s + .5, h = Math.max(o.h || 0, Math.min(s, (w - .3) / B.measure(t)) * 9 + .16); B.push(x, y, z, r); B.box(0, -h / 2, 0, w, h, .14, o.bg ?? Y, { emi: .45 }); B.box(0, -h / 2 - .04, -.02, w + .08, h + .08, .12, K); B.text(t, 0, 0, .085, Math.min(s, (w - .3) / B.measure(t)), o.c ?? K, INK); if (o.back) { B.push(0, 0, 0, PI); B.box(0, -h / 2, .06, w, h, .06, o.bg ?? Y, { emi: .45 }); B.text(o.back, 0, 0, .105, Math.min(s, (w - .3) / B.measure(o.back)), o.c ?? K, INK); B.pop(); } if (o.hang) for (const q of [-1, 1]) B.rod([q * w * .4, h / 2, 0], [q * w * .4, h / 2 + o.hang, 0], .02, K, { n: 3 }); B.pop(); };
// panes you can hardly see: [ax, az, bx, bz, y0, y1]
const panes = A.panes = (W, l) => { PN.push(...l); };
const glassy = (s) => { if (s) s.glass = 1; return s; }; A.glassy = glassy;
const floorq = (B, x0, z0, x1, z1, y, c, o, s = 78) => { for (let x = x0; x < x1 - .01; x += s) for (let z = z0; z < z1 - .01; z += s) { const X = Math.min(x1, x + s), Z = Math.min(z1, z + s); if (o && o.down) B.quad([x, y, z], [X, y, z], [X, y, Z], [x, y, Z], c, o); else B.quad([x, y, Z], [X, y, Z], [X, y, z], [x, y, z], c, o); } };
const mark = (B, x, z, w, d, c = WH, y = .022) => B.quad([x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2], c, { emi: .12 });
// eight corners: the bottom four round, then the top four round
const hex = A.hex = (B, p, c, o) => { if (RH.solid.hex) RH.solid.hex(B, p); const m = [0, 1, 2].map(k => p.reduce((t, q) => t + q[k], 0) / 8); for (const f of [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]) { const [u, v, w, x] = f.map(i => p[i]), e = [0, 1, 2].map(k => v[k] - u[k]), g = [0, 1, 2].map(k => w[k] - u[k]), n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]], d = n[0] * (u[0] - m[0]) + n[1] * (u[1] - m[1]) + n[2] * (u[2] - m[2]); d > 0 ? B.quad(u, v, w, x, c, o) : B.quad(x, w, v, u, c, o); } };
// a tube along z. s: [z, r, y], fn(i, j) → colour, or null for a hole
const tube = A.tube = (B, s, n, cy, fn, inn) => { const p = (k, i) => { const a = (i - .5) / n * PI * 2, [z, r, y] = s[k]; return [Math.cos(a) * r, cy + y + Math.sin(a) * r, z]; }; for (let k = 0; k < s.length - 1; k++) for (let i = 0; i < n; i++) { const c = fn(i, k); if (c === null) continue; const o = { ...(Array.isArray(c) ? c[1] : null), hull: 1 }, col = Array.isArray(c) ? c[0] : c; if (inn) B.quad(p(k, i), p(k, i + 1), p(k + 1, i + 1), p(k + 1, i), col, o); else B.quad(p(k, i + 1), p(k, i), p(k + 1, i), p(k + 1, i + 1), col, o); } };

// ---- a plane. Nose at +z, feet at 0
const PLANE = A.plane = (B, o = {}) => {
  const c1 = o.c1 ?? 0xe8e4dc, st = o.st ?? OR, by = o.by ?? 0x9aa0ac, cy = 4.15, tl = o.tail ?? st, wn = o.win ?? 0xffe2a8, we = o.we ?? .9;
  const S = [[17.2, .16, -.55], [16.5, .85, -.42], [15.2, 1.42, -.2], [12.6, 1.9, 0], [-8, 1.9, 0], [-12.5, 1.4, .36], [-16, .72, .9], [-17.4, .22, 1.2]];
  tube(B, S, 12, cy, (i, k) => { const s = Math.sin(i / 12 * PI * 2); if (k === 1 && s > .3 && s < .99) return [0x0e1622, { emi: 0 }]; return s < -.6 ? by : i === 0 || i === 6 ? st : c1; });
  for (let i = 0; i < 19; i++) for (const q of [-1, 1]) { if (o.nowin) break; const x = q * 1.86, z = 11 - i, a = [x, cy + .02, z - .2 * q], b = [x, cy + .02, z + .2 * q]; B.quad(b, a, [x, cy + .44, a[2]], [x, cy + .44, b[2]], (i * 7 + (q > 0 ? 3 : 0)) % 5 === 0 ? 0x1a2230 : wn, { emi: (i * 7 + (q > 0 ? 3 : 0)) % 5 === 0 ? 0 : we }); }
  for (const q of [-1, 1]) {
    const X = (x) => x * q;
    hex(B, [[X(1.5), cy - 1.15, 3.4], [X(15.6), cy - .1, -4], [X(15.6), cy - .1, -5.8], [X(1.5), cy - 1.15, -4], [X(1.5), cy - .62, 3], [X(15.6), cy + .06, -4.1], [X(15.6), cy + .06, -5.7], [X(1.5), cy - .7, -3.8]], o.wg ?? 0xb8bcc4);
    hex(B, [[X(.6), cy + .9, -12.8], [X(5.8), cy + 1.2, -15.4], [X(5.8), cy + 1.2, -16.6], [X(.6), cy + .9, -16], [X(.6), cy + 1.12, -13], [X(5.8), cy + 1.3, -15.5], [X(5.8), cy + 1.3, -16.5], [X(.6), cy + 1.12, -15.8]], o.wg ?? 0xb8bcc4);
    B.blob(X(15.7), cy, -4.8, .3, .16, .5, q > 0 ? 0x40e070 : 0xff4030, { e: 1, emi: 2.6, u: 6, v: 4 });
    B.push(X(5.3), cy - 1.62, 2.4, 0, 1, Q); B.cyl(0, -4, 0, .55, 1.4, by, { n: 12, taper: 1.62 }); B.cyl(0, -2.6, 0, .89, 2.4, c1, { n: 12, open: 1 }); B.cyl(0, -.42, 0, .78, .1, K, { n: 12 }); B.cyl(0, -.34, 0, .26, .3, 0xd8d8dc, { n: 8, taper: .2 }); B.pop(); B.box(X(5.3), cy - 1, -.2, .2, .5, 2.2, by); for (let i = 0; i < 6 && !o.far; i++) { B.push(X(5.3), cy - 1.62, 2.09, 0, 1, 0, i * PI / 3); B.box(0, .1, 0, .1, .6, .03, 0x7a8290); B.pop(); }
    if (!o.up) { B.rod([X(2.4), cy - 1.2, -1.6], [X(2.4), .6, -1.6], .11, 0x8a8e98, { n: 6 }); for (const s of [-1, 1]) { B.push(X(2.4) + s * .26, .52, -1.6, 0, 1, 0, Q); B.cyl(0, -.12, 0, .52, .24, K, { n: 12 }); B.cyl(0, -.14, 0, .2, .28, 0x8a8e98, { n: 8 }); B.pop(); } }
  }
  if (!o.up) { B.rod([0, cy - 1.7, 12], [0, .4, 12.2], .09, 0x8a8e98, { n: 6 }); for (const s of [-1, 1]) { B.push(s * .18, .36, 12.2, 0, 1, 0, Q); B.cyl(0, -.09, 0, .36, .18, K, { n: 10 }); B.pop(); } }
  hex(B, [[-.14, cy + 1.3, -11], [.14, cy + 1.3, -11], [.14, cy + 1.5, -16.4], [-.14, cy + 1.5, -16.4], [-.07, cy + 6.4, -15.6], [.07, cy + 6.4, -15.6], [.07, cy + 6.4, -17.8], [-.07, cy + 6.4, -17.8]], tl); B.blob(0, cy + 6.5, -16.7, .16, .2, .3, 0xff3a2a, { e: 1, emi: 2.6, u: 6, v: 4 }); B.blob(0, cy + 1.96, 0, .3, .2, .4, 0xff3a2a, { e: 1, emi: 2, u: 6, v: 4 });
  for (const q of [-1, 1]) { B.push(q * .16, cy + 4, -15.2, q * Q); if (o.logo) o.logo(B); else { B.push(0, 0, 0, 0, 1, Q); B.cyl(0, 0, 0, .95, .03, WH, { n: 16 }); B.cyl(0, .03, 0, .5, .03, tl, { n: 14 }); B.cyl(0, .06, 0, .24, .03, K, { n: 10 }); B.pop(); } B.pop(); if (o.name) { B.push(q * 1.88, cy + 1.02, 5.2, q * Q); B.text(o.name, 0, 0, .06, .075, o.nc ?? st, { emi: .2, th: .02 }); B.pop(); } }
  if (o.solid !== 0) { B.solid(-1.8, cy - 1.75, -12, 1.8, cy + 1.8, 15.6); B.solid(-1.1, cy - .8, -17, 1.1, cy + 2, -12); for (const q of [-1, 1]) { for (const [a, b, z0, z1, y] of [[1.8, 5.4, 1.8, -4.2, -.62], [5.4, 9, -.2, -4.7, -.42], [9, 12.4, -1.8, -5.2, -.22], [12.4, 15.6, -3.2, -5.7, -.03]]) B.solid(Math.min(a * q, b * q), cy + y - .4, z1, Math.max(a * q, b * q), cy + y + .02, z0); B.solid(q * 5.3 - .85, cy - 2.5, -1.6, q * 5.3 + .85, cy - .8, 2.2); B.solid(q * 2.4 - .4, 0, -2.1, q * 2.4 + .4, 2.8, -1.1); } B.solid(-.35, 0, 11.8, .35, 2.4, 12.6); }
};
// steps somebody's wheeled up to it. They go down the way r faces from [x, y, z]
A.stairs = (C, x, y, z, r, o = {}) => { const s = Math.sin(r), c = Math.cos(r), l = y * 1.42; C.deck([x, y, z], [x + s * l, 0, z + c * l], o.w || 1.8, { neat: 1, pat: 'metal', col: 0x8a909c, c2: 0x7a808c, rl: Y }); const B = C.B; B.push(x + s * l * .42, 0, z + c * l * .42, r); for (const q of [-1, 1]) { B.box(q * .8, .3, 0, .12, .2, l * .8, OR); B.solid(q * .8 - .08, 0, -l * .4, q * .8 + .08, .5, l * .4); for (const k of [-1, 1]) { B.push(q * .8, .24, k * l * .3, 0, 1, 0, Q); B.cyl(0, -.08, 0, .24, .16, K, { n: 10 }); B.pop(); } B.rod([q * .8, .4, -l * .36], [q * .8, y * .74, -l * .36], .05, OR, { n: 4 }); } B.pop(); };
const tug = A.tug = (B, x, z, r, c = Y) => { B.push(x, 0, z, r); B.box(0, .3, 0, 1.5, .55, 2.6, c); B.box(0, .85, -.5, 1.3, .75, 1, c); B.box(0, 1.05, -.47, 1.36, .42, 1.02, 0x1a2430); B.box(0, 1.6, -.5, 1.4, .08, 1.1, K); B.blob(0, 1.78, -.5, .2, .22, .2, 0xff9a2a, { e: 1, emi: 2.4, u: 6, v: 4 }); for (const a of [-.85, .8]) for (const b of [-.72, .72]) { B.push(b, .34, a, 0, 1, 0, Q); B.cyl(0, -.12, 0, .34, .24, K, { n: 10 }); B.pop(); } for (const b of [-.5, .5]) B.box(b, .5, 1.31, .26, .16, .04, 0xfff0c0, { emi: 1.6 }); B.solid(-.8, 0, -1.3, .8, 1.6, 1.3); B.pop(); };
const CASE = [0xb0503a, 0x3a6a9a, 0x5a7a4a, 0x8a5a9a, 0xd8a03a, 0x4a4a58, 0x2f8a86, 0xc87a8a];
const bag = A.bag = (B, x, y, z, r, i) => { const w = .5 + rnd(i * 3.1) * .3, h = .42 + rnd(i * 5.3) * .3, c = CASE[i % 8]; B.push(x, y, z, r); B.box(0, 0, 0, w, h, .24, c, { pat: i % 3 === 0 ? 'carpet' : undefined }); B.box(0, h, 0, .2, .07, .05, K); if (i % 2) for (const q of [-1, 1]) B.box(q * w * .28, .01, 0, .05, h, .26, 0x3a2a20); B.box(w * .2, h * .4, .125, .1, .16, .01, WH); B.pop(); };
const trolley = A.trolley = (B, x, z, r, n = 1) => { B.push(x, 0, z, r); for (let i = 0; i < n; i++) { const Z = -i * .34; B.box(0, .22, Z, .56, .05, .9, 0x9aa0aa); for (const q of [-1, 1]) { B.rod([q * .27, .24, Z - .42], [q * .27, 1.02, Z - .5], .018, 0xb8bec8, { n: 4 }); B.blob(q * .24, .1, Z + .36, .06, .18, .18, K, { e: 1, u: 6, v: 4 }); } B.rod([-.27, 1.02, Z - .5], [.27, 1.02, Z - .5], .03, OR, { n: 5 }); } B.solid(-.35, 0, -n * .34 - .2, .35, 1, .5); B.pop(); };
A.taxi = (B, x, z, r) => { B.push(x, 0, z, r); P.car(B, 0, 0, 0xe8b030, { on: 1 }); B.box(-.15, 1.56, 0, .3, .2, .8, WH, { emi: 1.4 }); B.pop(); };
const seats = A.seats = (B, x, z, r, n, c = 0xb0562e) => { B.push(x, 0, z, r); const w = n * .62; B.box(0, .3, 0, w, .06, .1, IR); for (const q of [-1, 1]) B.box(q * w * .4, 0, 0, .08, .32, .5, IR); for (let i = 0; i < n; i++) { const X = (i - (n - 1) / 2) * .62; B.box(X, .38, .04, .54, .08, .52, c, { pat: 'carpet' }); B.box(X, .44, -.24, .54, .5, .08, c, { pat: 'carpet' }); } B.solid(-w / 2, 0, -.3, w / 2, .48, .3); B.pop(); };
A.lie = (B, x, y, z, r, o) => { B.push(x, y + .16, z, r, 1, -Q); DAY.guy(B, 0, 0, 0, 0, { i: 3, ...o }); B.pop(); };

// ================= the ground, and what's painted on it
piece('g', (C, W, B) => {
  const as = { pat: 'asph', wet: 1 }, sl = { pat: 'slab', wet: .6 }, gr = { pat: 'leaf' }, X0 = -98, X1 = 216;
  floorq(B, X0, 109.9, 118, 126, -.02, 0x565a6c, sl); floorq(B, X0, 126, 118, 149, -.02, 0x5a5866, { pat: 'conc', wet: .5 }); floorq(B, X0, 149, X1, 200, -.02, 0x6a6878, sl);
  floorq(B, X0, 200, X1, 209, -.02, 0x3e404e, as); floorq(B, X0, 209, X1, 215, -.02, 0x2c4238, gr); floorq(B, X0, 215, 176, 235, -.02, 0x34363f, as); floorq(B, 176, 215, X1, 235, -.02, 0x44403c, { pat: 'conc' }); floorq(B, X0, 235, X1, 240.5, -.02, 0x2c4238, gr); for (const x of [-43, 59]) floorq(B, x, 234.8, x + 6, 243, .012, 0x3c3e4c, as);
  // where the land stops
  B.box(118, -6, 129.9, .6, 6.3, 40, 0x7a7480, { pat: 'conc' }); B.box(167, -6, 149.8, 98, 6.3, .6, 0x7a7480, { pat: 'conc' }); B.box(216.2, -6, 195, .6, 6.3, 91, 0x7a7480, { pat: 'conc' });
});
piece('g', (C, W) => {
  still(W, B => {
    // the road in front, and which way it goes
    floorq(B, -60, 114, 58, 121, .012, 0x3c3e4c, { pat: 'asph', wet: 1 }, 40); for (let x = -58; x < 57; x += 5) mark(B, x, 117.5, 2, .14, 0xf2c230); for (const x of [-46, 46]) for (let i = 0; i < 7; i++) mark(B, x - 2.7 + i * .9, 121 - .9, .5, 1.6, WH, .03);
    // lead-in lines for things that weigh a hundred tons
    for (const x of [-44, -6, 32, 66]) { mark(B, x, 178, .3, 44, 0xf2c230); mark(B, x, 156.4, 3, .3, 0xf2c230); } mark(B, 38, 204.5, 262, .22, 0xf2c230); for (const z of [200.3, 208.7]) mark(B, 38, z, 262, .16, 0xf2c230); for (let x = -60; x < 170; x += 6) mark(B, x, 199.2, 3.4, .5, 0xd8432e);
    // the runway. It's 20 at one end and 07 at the other, and it's never added up
    const z = 225; for (const q of [-1, 1]) { mark(B, 40, z + q * 9.2, 262, .5); for (const [x, s] of [[-86, 1], [166, -1]]) { for (let i = 0; i < 4; i++) mark(B, x, z + q * (1.4 + i * 2), 9, 1.1); for (let i = 0; i < 3; i++) mark(B, x + s * (34 + i * 9), z + q * 4.4, 6, 1.6 - i * .4); } } for (let x = -58; x < 140; x += 13) mark(B, x, z, 7, .5);
    for (const [x, r, t] of [[-73, -Q, '20'], [153, Q, '07']]) { B.push(x, .026, z, r); B.push(0, 0, 0, 0, 1, -Q); B.text(t, 0, 0, 0, .9, WH, { emi: .12, th: .004, top: 1 }); B.pop(); B.pop(); }
    for (const x of [-40, 62]) { mark(B, x, 212, 5, 6.2, 0x3e404e, .008); for (const k of [0, .5, 1.2, 1.7]) mark(B, x, 213.4 + k, 5, .16, 0xf2c230); }
  }, { });
});
// ================= in front. Everybody's being dropped off
const canopy = (B, C, x0, x1) => {
  // a slab on legs that lean away from you
  const cx = (x0 + x1) / 2, w = x1 - x0; B.box(cx, 4.3, 122.3, w, .5, 7.4, CON, { pat: 'conc' }); B.box(cx, 4.32, 118.5, w, .46, .14, COD);
  // wood underneath, three stripes along the lip, and a light that goes all the way to the end and doesn't stop to pick anybody up
  floorq(B, x0, 118.7, x1, 125.9, 4.27, 0xa8602c, { pat: 'wood', emi: .3, down: 1 }); for (const [y, h, c, e] of [[4.34, .1, 0xffb040, 1.1], [4.5, .2, OR, .12]]) B.box(cx, y, 118.4, w, h, .06, c, { emi: e, no: 'ud' }); for (const z of [119.3, 125.3]) B.box(cx, 4.2, z, w, .06, .1, 0xffe2b0, { emi: 2, no: 'u' });
  for (let x = Math.ceil((x0 + 3) / 6) * 6; x < x1 - 1; x += 6) B.box(x, 4.24, 121.6, 2.6, .06, .5, 0xfff0d0, { emi: 1.7 });
  for (let x = Math.ceil((x0 + 2) / 13) * 13; x < x1; x += 13) { if (Math.abs(x) < 5 || Math.abs(Math.abs(x) - 46) < 5) continue; for (const q of [-1, 1]) B.rod([x, 0, 120.4], [x + q * 2, 4.4, 119.6], .2, CON, { n: 6 }); B.solid(x - .35, 0, 120.1, x + .35, 2.4, 120.7); }
};
// the windows you can't see in at. There's a queue behind them. You can see the tops of it
const HEAD = [[0, .27], [.1, .26], [.19, .2], [.24, .08], [.3, .075], [.35, .115], [.45, .135], [.55, .11], [.61, .05]];
const bust = (B, x, y, z, s, c, e) => { for (let i = 1; i < HEAD.length; i++) { const [a, p] = HEAD[i - 1], [b, q] = HEAD[i]; B.quad([x + p * s, y + a * s, z], [x - p * s, y + a * s, z], [x - q * s, y + b * s, z], [x + q * s, y + b * s, z], c, { emi: e }); } };
const front = (x0, x1) => (C, W, B) => {
  for (let k = Math.ceil(x0 / 3); k * 3 + 3 <= x1; k++) { const a = k * 3 + .12, b = a + 2.76; if ([-46, 0, 46].some(d => b > d - 3.2 && a < d + 3.2) || [-36.4, 20.4].some(d => d > a && d < b)) continue;
    B.box(a + 1.38, 1.24, 125.8, 2.9, 1.9, .06, MUL); B.quad([b, 1.32, 125.76], [a, 1.32, 125.76], [a, 3.06, 125.76], [b, 3.06, 125.76], 0xff9a34, { emi: .62 });
    for (let i = 0; i < 4; i++) { const s = rnd(k * 9 + i * 5.1), X = a + .42 + i * .64 + s * .1; if (rnd(k * 3 + i * 7.7) < .3) continue; const f = i % 2; bust(B, X, 1.32, 125.752 - f * .008, 1.05 + s * .34 - (f ? 0 : .1), f ? 0x4a2a1c : 0x9a5626, f ? .12 : .4); } }
  floorq(B, x0, 121, x1, 126, .03, 0x8a808a, { pat: 'slab', wet: .4 }); canopy(B, C, x0, x1); const doors = [-46, 0, 46].filter(d => d > x0 && d < x1);
  // the wall: solid as far up as you can reach, and then all glass, so you can see what you're missing
  const cuts = [x0, ...doors.flatMap(d => [d - 2.6, d + 2.6]), x1]; for (let i = 0; i < cuts.length; i += 2) { const a = cuts[i], b = cuts[i + 1], w = b - a; if (w < .1) continue; B.box((a + b) / 2, 0, 126, w, 3.2, .4, CON, { pat: 'conc' }); B.box((a + b) / 2, .9, 125.77, w, .16, .06, OR); B.box((a + b) / 2, 1.1, 125.77, w, .08, .06, 0x8a4a2a); B.solid(a, 0, 125.8, b, 9, 126.2); }
  for (const d of doors) { B.solid(d - 2.6, 3.2, 125.8, d + 2.6, 9, 126.2); for (const q of [-1, 1]) { B.box(d + q * 2.7, 0, 126, .3, 3.2, .7, MUL); B.box(d + q * 2.1, .05, 125.7, .9, 2.9, .05, 0x8aa0b8, { emi: .1 }); } B.box(d, 2.95, 125.9, 5.2, .3, .7, MUL); }
  B.box((x0 + x1) / 2, 3.2, 126, x1 - x0, .24, .5, MUL); B.box((x0 + x1) / 2, 8.1, 126, x1 - x0, .9, .5, CON); for (let x = Math.ceil(x0 / 3) * 3; x <= x1; x += 3) B.box(x, 3.4, 126, .14, 4.7, .26, MUL); B.box((x0 + x1) / 2, 5.7, 126, x1 - x0, .1, .2, MUL); panes(W, [[x0, 126, x1, 126, 3.4, 8.1]]);
};
piece('f', front(-64, -20)); piece('f', front(-20, 14)); piece('f', front(14, 56));
piece('f', (C, W, B) => {
  // the ways in, and what's over them
  for (const [x, t, r] of [[-46, 'DÉPARTS', 'NON REPRIS'], [46, 'ARRIVÉES', 'PERSONNE ENCORE']]) { B.box(x, 5.16, 118.7, 9, 1.3, .4, 0xffa820, { emi: .8 }); B.box(x, 5.1, 118.72, 9.2, 1.42, .34, K); for (const q of [-3.6, 3.6]) B.box(x + q, 4.78, 118.72, .16, .34, .16, K); words(B, t, x, 6.18, 118.46, PI, .125, K, 7.6, INK); C.light(x, 3.7, 122.6, WARM, 2, 11); void r; } for (const x of [-26, 22]) C.light(x, 3.5, 122.4, 0xffc88a, 1.8, 13); way(B, 0, 3.55, 125.4, PI, 'NAVETTE  2:06', { bg: 0x2a5fb0, c: WH });
  // the name of the place, on the roof, as high as they could get it
  for (let i = -5; i <= 5; i++) B.box(i * 3.7 - 43.5, 9.4, 126.9, .14, 1.4, .14, K); B.box(-43.5, 10.7, 126.9, 38.6, .16, .16, K); B.solid(-62.8, 9.4, 126.82, -24.2, 10.86, 126.98); { const s = C.sign(['NEW AVALON INTERNATIONAL', 'VOUS VENEZ D’ATTERRIR', 'NEW AVALON INTERNATIONAL'], -43.5, 11.6, 126.8, PI, .34, 0xff6a14, { w: 38, emi: 1.5 }), f = s.set, deep = () => { for (const m of s.m) if (m) { m.scale.z = 14; m.updateMatrix(); } }; s.set = (i) => { f(i); deep(); }; deep(); }
  // what gets out through the glass. It's the only thing that's left here on time
  const v = [], c = [], put = (l) => { for (const i of [0, 1, 2, 0, 2, 3]) { v.push(l[i][0], l[i][1], l[i][2]); const q = G.lin(l[i][4] || 0xff9428); c.push(...q.map(u => u * l[i][3])); } };
  const up = (x0, x1, y0, y1, z, a, b, q) => put([[x1, y0, z, a, q], [x0, y0, z, a, q], [x0, y1, z, b, q], [x1, y1, z, b, q]]), on = (x0, x1, z0, z1, a, b, q, s = 0) => put([[x0 - s, .07, z0, a, q], [x0, .07, z1, b, q], [x1, .07, z1, b, q], [x1 + s, .07, z0, a, q]]);
  for (let x = -64; x < 56; x += 10) { up(x, x + 10, 3.4, 5.6, 125.7, .62, .3); up(x, x + 10, 5.6, 8.1, 125.7, .3, .1); on(x, x + 10, 121, 125.6, .03, .2); on(x, x + 10, 114, 121, 0, .03); } for (const d of [-46, 0, 46]) { for (const q of [-1, 1]) { const z1 = 125.7, z0 = 116.4, y = .075, L = [[d, y, z0, 0], [d + q * 5, y, z0, 0], [d + q * 2.7, y, z1, .02], [d, y, z1, .42]].map(p => [...p, 0xffa648]); put(q > 0 ? [L[1], L[0], L[3], L[2]] : L); } up(d - 2, d + 2, .1, 2.9, 125.9, .22, .22, 0xffa648); }
  for (const [a, b, p, q] of [[-68, -60, 0, .1], [-60, -27, .1, .1], [-27, -19, .1, 0]]) for (const [y0, y1, s, t] of [[9.8, 11.6, 0, 1], [11.6, 13.8, 1, 0]]) put([[b, y0, 127.2, q * s], [a, y0, 127.2, p * s], [a, y1, 127.2, p * t], [b, y1, 127.2, q * t]]);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor })); m.userData.still = 1; m.name = 't1glow'; W.root.add(m);
  // it's always the same three taxis
  for (let i = 0; i < 3; i++) A.taxi(B, -31 + i * 5.4, 118.9, 0); for (const x of [-52, -14, 28, 54]) C.lamp(x, 113.4, 0, { y: 0, col: 0xffc080 });
  trolley(B, -57.6, 124.6, Q, 11); trolley(B, 37, 124.8, -Q, 8); trolley(B, -39.4, 122.4, 2.2); trolley(B, 23, 119, -.7); for (const [x, z, r, i] of [[-40.6, 124.9, .2, 1], [-41.3, 124.8, -.1, 6], [12, 124.7, .1, 3]]) bag(B, x, .03, z, r, i); C.bench(-32, 125, PI); C.bench(8, 125, PI); C.bench(30, 125, PI);
  for (const x of [-34, -8, 16, 32]) { B.box(x, 0, 111.8, 7, .6, 1.8, CON, { pat: 'conc', solid: 1 }); C.hedge(x, 111.8, 6.6, 1.4, 1.3); }
});

// ================= the hall. A hundred and twenty metres of brown
piece('f', (C, W, B) => {
  floorq(B, -64, 126, 56, 149, .03, FLR, { pat: 'slab', wet: .9 }, 30); still(W, b => { for (let x = -60; x < 56; x += 8) b.quad([x - .06, .045, 148.6], [x + .06, .045, 148.6], [x + .06, .045, 126.4], [x - .06, .045, 126.4], 0x5a4648); for (const z of [132, 138, 144]) b.quad([-64, .045, z + .06], [56, .045, z + .06], [56, .045, z - .06], [-64, .045, z - .06], 0x5a4648); });
  // ends
  for (const [x, q] of [[-64, -1], [56, 1]]) { B.box(x + q * .2, 0, 137.5, .4, 9.38, 23, CON, { pat: 'conc' }); B.solid(x + (q < 0 ? -.4 : 0), 0, 126, x + (q < 0 ? 0 : .4), 9.4, 149); }
});
const lid = (x0, x1) => (C, W, B) => {
  const cx = (x0 + x1) / 2, w = x1 - x0; B.shut = 1; B.box(cx, 9, 137.6, w, .4, 25.2, CON, { pat: 'conc', top: 0x4a4652, topPat: 'asph' }); B.shut = 0; B.solid(x0, 8.9, 125, x1, 9.4, 150.2);
  // beams that cross, and a lamp in every other hole
  const s = 7.7; for (let i = Math.floor((x0 - 23) / s); i * s < x1; i++) for (const q of [-1, 1]) { let a = [i * s, 126.2], b = [i * s + 22.6, 148.8]; if (q < 0) { a = [i * s, 148.8]; b = [i * s + 22.6, 126.2]; } const f = (p) => [p, a[1] + (b[1] - a[1]) * (p - a[0]) / 22.6], u = Math.max(a[0], x0), v = Math.min(b[0], x1); if (v - u < .4) continue; const [ax, az] = f(u), [bx, bz] = f(v), l = hyp(bx - ax, bz - az); B.push((ax + bx) / 2, 8.45, (az + bz) / 2, Math.atan2(bx - ax, bz - az)); B.box(0, 0, 0, .34, .56, l, 0x8a7e88, { pat: 'conc', no: 'uns' }); B.quad([-.17, 0, -l / 2], [.17, 0, -l / 2], [.17, 0, l / 2], [-.17, 0, l / 2], 0x746a74); B.pop(); }
  for (let i = Math.ceil((x0 - 1) / s); i * s < x1 - 1; i++) for (const [k, z] of [[0, 130.2], [.5, 134], [0, 137.6], [.5, 141.4], [0, 145]]) { const x = (i + k + .27) * s; if (x < x0 + 1 || x > x1 - 1 || rnd(i * 7 + z) < .3) continue; const X = x, d = rnd(x + z * 3) < .12; B.box(X, 8.72, z, .9, .1, .9, d ? 0x3a3030 : 0xffcf90, { emi: d ? 0 : 1.9 }); }
};
piece('h', lid(-64, -20)); piece('h', lid(-20, 22)); piece('h', lid(22, 56));
// the side with the view. Nobody's looking at it
const GATES = A.GATES = [[-4, 1, 'EMBARQUE'], [7, 2, 'EMBARQUE'], [18, 3, 'EMBARQUE TOUJOURS']];
const south = (x0, x1, gaps) => (C, W, B) => {
  const cut = [x0, ...gaps.flatMap(d => [d - 1.1, d + 1.1]), x1]; for (let i = 0; i < cut.length; i += 2) { const a = cut[i], b = cut[i + 1]; if (b - a < .1) continue; B.box((a + b) / 2, 0, 149, b - a, .34, .4, MUL); B.box((a + b) / 2, 2.8, 149, b - a, .16, .26, MUL); glassy(B.solid(a, 0, 148.85, b, 9, 149.15)); panes(W, [[a, 149, b, 149, .34, 9]]); }
  for (const d of gaps) { glassy(B.solid(d - 1.1, 2.8, 148.85, d + 1.1, 9, 149.15)); panes(W, [[d - 1.1, 149, d + 1.1, 149, 2.9, 9]]); for (const q of [-1, 1]) B.box(d + q * 1.1, 0, 149, .2, 2.9, .5, OR); B.box(d, 2.8, 149, 2.4, .2, .5, OR); }
  B.box((x0 + x1) / 2, 5.9, 149, x1 - x0, .14, .24, MUL); B.box((x0 + x1) / 2, 8.9, 149.1, x1 - x0, .9, .9, CON, { pat: 'conc' }); for (let x = Math.ceil(x0 / 2) * 2; x <= x1; x += 2) if (!gaps.some(d => Math.abs(d - x) < .9)) B.box(x, .3, 149, .1, 8.6, .22, MUL, { no: 'ud' });
  // the ones holding it up. They lean
  for (let x = Math.ceil((x0 + 2) / 8) * 8; x < x1; x += 8) { if (gaps.some(d => Math.abs(d - x) < 1.6)) continue; for (const q of [-1, 1]) B.rod([x + q * .2, 0, 147.3], [x + q * 2.1, 8.6, 147.9], .24, 0x8a7e88, { n: 6 }); B.solid(x - .4, 0, 146.95, x + .4, 3, 147.6); }
};
piece('h', south(-64, -20, [])); piece('h', south(-20, 22, GATES.map(g => g[0]))); piece('h', south(22, 56, [30]));
// what's round the back of the wall: a door for staff
piece('h', (C, W, B) => { B.box(-40, 0, 149.45, 6, 4.4, .7, COD, { pat: 'conc' }); B.solid(-43, 0, 149.1, -37, 4.4, 149.8); B.box(-40, 4.4, 150, 6.6, .24, 2, IR); words(B, 'PERSONNEL. OBJETS TROUVÉS. PERSONNEL PERDU', -40, 3.5, 149.84, 0, .07, WH, 5.4); C.light(-40, 3.2, 151.4, 0xffb060, 1.6, 7); for (const [x, i] of [[-42.4, 2], [-42.7, 5], [-37.6, 7]]) bag(B, x, 0, 150.4, rnd(i), i); });
// ================= inside, from the left. Check-in
const wall = (B, x0, z0, x1, z1, h, c, o = {}) => { const w = Math.max(.24, x1 - x0), d = Math.max(.24, z1 - z0), X = (x0 + x1) / 2, Z = (z0 + z1) / 2, y = o.y || 0; B.box(X, y, Z, w, h, d, c, { pat: o.pat ?? 'conc' }); B.solid(X - w / 2, y, Z - d / 2, X + w / 2, y + h, Z + d / 2); };
piece('w', (C, W, B) => {
  // stripes, because it was 1974 once
  for (const [y, h, c] of [[2.2, .8, OR], [3.05, .6, Y], [3.7, .4, 0x8a4a2a], [4.15, .2, TEAL]]) B.box(-63.93, y, 137.5, .1, h, 22.9, c, { no: 'nsud' }); words(B, 'ENREGISTREMENT', -63.84, 5.9, 137.5, Q, .3, WH, 0, { emi: 1.1 }); words(B, 'LA SORTIE, C’EST PAS NOUS', -63.84, 1.6, 131, Q, .05, 0x5a4a4a, 0, INK);
  // desks, and the belt that goes behind them and doesn't come out
  for (let i = 0; i < 6; i++) { const z = 129.6 + i * 3.2; B.box(-59.4, 0, z, 1, 1.06, 2.1, 0x5a4038, { pat: 'wood', top: 0x2a2630 }); B.solid(-59.9, 0, z - 1.05, -58.9, 1.1, z + 1.05); B.box(-58.88, .3, z, .04, .4, 2, i % 2 ? OR : TEAL); B.box(-59.5, 1.06, z - .5, .4, .36, .5, K); B.box(-59.72, 1.14, z - .5, .02, .24, .4, 0x7fe0c0, { emi: .9 }); B.box(-58.9, .06, z + 1.5, 1.7, .3, .9, 0x3a3a44, { top: 0x1c1c22 }); B.solid(-59.7, 0, z + 1.05, -58.1, .36, z + 1.95); B.push(-59.2, 3.1, z, Q); B.box(0, 0, 0, 2, .5, .12, K); B.text(['FERMÉ', 'FERMÉ', 'VOIR AU 4', 'FERMÉ', 'VOIR AU 3', 'PAS SEC'][i], 0, .25, .08, .05, i === 3 ? 0x7fffb0 : 0xffb050, { emi: 1.5 }); for (const q of [-1, 1]) B.rod([q * .8, .5, 0], [q * .8, 5.4, 0], .015, K, { n: 3 }); B.pop(); }
  B.box(-61.8, .1, 137.5, 1, .5, 21, 0x3a3a44, { top: 0x18181e }); B.solid(-62.3, 0, 127, -61.3, .6, 148); for (const z of [127, 148]) { B.box(-61.8, 0, z, 1.6, 1.7, .6, IR); B.box(-61.8, .6, z + (z < 130 ? .31 : -.31), 1.1, .9, .02, 0x050508); }
  C.light(-57, 3.6, 131, WARM, 1.7, 10); C.light(-57, 3.6, 143, WARM, 1.7, 10);
});
piece('w', (C, W, B) => {
  // desks you can do it yourself at. There's a bell. Nobody's ever heard it
  for (const [x, z] of [[-26, 129], [-23.6, 129], [-28.4, 129]]) { B.push(x, 0, z, PI); B.box(0, 0, 0, 1.7, 1, .62, 0x7a5236, { pat: 'plank' }); B.box(0, 1, 0, 1.86, .06, .78, 0x4a3020, { pat: 'wood' }); B.box(0, .3, .32, 1.7, .22, .02, OR); B.box(-.2, 1.06, -.06, .4, .06, .36, 0xb8ae98); B.box(-.2, 1.12, -.08, .56, .46, .46, 0xd8ceb4); B.box(-.2, 1.17, .155, .44, .34, .02, K); B.box(-.2, 1.2, .167, .36, .27, .01, 0x0c3a20, { emi: .5 }); for (let i = 0; i < 4; i++) B.box(-.28 + (i % 2) * .03, 1.42 - i * .055, .175, .16 + (i % 2) * .06, .022, .004, 0x5affa0, { emi: 1.3 }); B.box(-.2, 1.06, .25, .46, .035, .16, 0xc8bea4); B.cyl(.42, 1.06, .12, .1, .03, K, { n: 12 }); B.blob(.42, 1.1, .12, .17, .13, .17, 0xe0b040, { e: 1, u: 12, v: 7 }); B.blob(.42, 1.17, .12, .035, .035, .035, 0xf0e0a0, { e: 1, u: 6, v: 4 }); B.box(.72, 1.06, 0, .2, .02, .28, WH); B.pop(); B.solid(x - .85, 0, z - .32, x + .85, 1.5, z + .32); } way(B, -26, 3, 129.3, PI, 'FAITES-LE VOUS-MÊME', { hang: 5 });
  // the wall between you and where you're going
  wall(B, -20.12, 126, -19.88, 127.7, 9, CON); wall(B, -20.12, 129.3, -19.88, 138, 9, CON); wall(B, -20.12, 127.7, -19.88, 129.3, 6.4, CON, { y: 2.6 }); wall(B, -20.12, 146, -19.88, 149, 9, CON); wall(B, -20.12, 138, -19.88, 146, 5.6, CON, { y: 3.4 }); way(B, -20.3, 4.6, 142, -Q, 'SÉCURITÉ  →  PORTES 1 À 33', { s: .085, h: .84 }); words(B, 'ÔTEZ VOS CHAUSSURES. LAISSEZ-LES', -20.3, 3.6, 142, -Q, .045, 0xffb050, 0);
  for (const [y, h, c] of [[2.2, .8, OR], [3.05, .6, Y], [3.7, .4, 0x8a4a2a]]) B.box(-20.28, y, 133.75, .06, h, 7.9, c, { no: 'nsud' });
  C.bench(-54, 147.6, PI); seats(B, -50, 146.6, PI, 5); seats(B, -30, 146.6, PI, 5, 0x3a6a70); P.plant(B, -46.6, 0, 146.8, 1.5); P.plant(B, -26, 0, 146.8, 1.5); P.plant(B, -62.6, .6, 126.9, 1.2);
  trolley(B, -51.6, 132.5, .6); trolley(B, -31.5, 135.5, -.9); for (const [x, z, i] of [[-51.6, 132.7, 3], [-31.4, 135.6, 4], [-29.6, 146, 1], [-49, 145.7, 6]]) bag(B, x, i === 3 || i === 4 ? .27 : .03, z, i, i);
  C.light(-45, 5, 129.4, WARM, 1.8, 12); C.light(-36, 4, 141, 0xffc88a, 1.8, 11); C.light(-23, 3.4, 142, 0xbfe8ff, 1.6, 8);
});
// ---- security
piece('w', (C, W, B) => {
  B.shut = 1; B.box(-14, 3.4, 140, 11.8, .24, 18, 0xb8c0c4, { pat: 'tile', top: 0x3a3840 }); B.shut = 0; B.solid(-20, 3.4, 131, -8, 3.64, 149); wall(B, -19.9, 130.9, -8.1, 131.1, 9, 0xb8c0c4, { pat: 'tile' }); wall(B, -8.12, 126, -7.88, 138, 9, CON); wall(B, -8.12, 146, -7.88, 149, 9, CON); wall(B, -8.12, 138, -7.88, 146, 5.6, CON, { y: 3.4 });
  // the arch, and the machine
  for (const q of [-1, 1]) { B.box(-14, .03, 144 + q * .75, .7, 2.5, .22, 0xe0e4e8); B.solid(-14.35, 0, 144 + q * .75 - .11, -13.65, 2.5, 144 + q * .75 + .11); } B.box(-14, 2.53, 144, .7, .34, 1.72, 0xe0e4e8); B.box(-14.37, 2.6, 144, .03, .16, 1.2, 0x7fffb0, { emi: 1.4 });
  B.box(-14, 0, 140, 8.4, .8, 1, 0x4a4e58, { top: 0x18181e }); B.box(-14, .8, 140, 2.4, 1.1, 1.3, 0xd8dce0); for (const q of [-1, 1]) for (let i = 0; i < 6; i++) B.box(-14 + q * 1.22, .82, 139.55 + i * .18, .02, .7, .15, 0x24262e); B.solid(-18.2, 0, 139.4, -9.8, .9, 140.6); B.solid(-15.2, 0, 139.35, -12.8, 1.95, 140.65); way(B, -14, 2.35, 140.68, 0, 'LES OS SEULEMENT', { s: .045, h: .34 });
  for (let i = 0; i < 5; i++) B.box(-19.2, .03 + i * .1, 141.2 + (i % 2) * .02, .7, .09, .5, 0x9aa0a8); wall(B, -14.1, 141.1, -13.9, 143, 1.1, 0x4a4e58); wall(B, -14.1, 145.1, -13.9, 148.8, 1.1, 0x4a4e58);
  for (const x of [-17, -11]) for (const z of [134, 143]) B.box(x, 3.36, z, 1.8, .05, .5, 0xe8f6ff, { emi: 1.6 }); C.light(-14, 2.7, 143, 0xd8f0ff, 1.8, 9); C.light(-14, 2.7, 134, 0xd8f0ff, 1.1, 7);
  // what they've taken off people
  B.box(-14, .03, 132.4, 9, .9, 1.2, 0x5a5e68, { pat: 'metal' }); B.solid(-18.5, 0, 131.8, -9.5, .95, 133); for (let i = 0; i < 14; i++) { const x = -18 + i * .62, k = i % 5; if (k === 0) B.cyl(x, .93, 132.5, .07, .3, [0x8fd0ff, 0xffa0b0, 0xc0ffa0][i % 3], { n: 7 }); else if (k === 1) B.box(x, .93, 132.4, .34, .05, .1, 0xb8bec8); else if (k === 2) B.blob(x, 1.05, 132.5, .24, .26, .24, 0xd8a03a, { e: 1, u: 8, v: 5 }); else if (k === 3) { B.rod([x, .95, 132.2], [x + .1, .97, 132.8], .02, 0x6a4a30); } else B.cyl(x, .93, 132.5, .12, .1, 0x3a3a44, { n: 9 }); } words(B, 'VOUS N’EN AUREZ PAS BESOIN', -14, 2.4, 131.14, 0, .07, K, 0, INK);
});
// the cupboard behind security
piece('w', (C, W, B) => {
  wall(B, -20, 126.2, -8, 126.3, 3.2, 0x8a8078); B.shut = 1; B.box(-14, 3.2, 128.5, 11.8, .2, 4.8, 0x6a6460); B.shut = 0; for (let i = 0; i < 4; i++) P.shelf(B, -18 + i * 2.6, .03, 130.5, 2.4, 2.4, .5, 0x5a4a40); for (let i = 0; i < 22; i++) bag(B, -18.9 + (i % 11) * .95, .45 + Math.floor(i / 11) * .82, 130.45, 0, i); C.light(-14, 2.6, 128.4, 0xffb060, 1.3, 8);
});
// ================= the other side of security. You can't go back, but you can go round
const M = A.M = 4.4; // upstairs
piece('m', (C, W, B) => {
  // the upstairs floor, and what it's stood on
  B.shut = 1; B.box(7, M - .34, 131.6, 30, .34, 11, CON, { pat: 'conc', top: 0x8a5a48, topPat: 'carpet' }); B.shut = 0; B.solid(-8, M - .34, 126, 22, M, 137.1); B.box(7, M - .36, 137.14, 30, .4, .1, OR);
  for (let i = 0; i < 6; i++) B.box(-5 + i * 5, M - .4, 133.4, 1.6, .06, .5, 0xfff0d0, { emi: 1.5 }); for (const x of [-2, 12]) { B.cyl(x, 0, 136.4, .3, M - .34, 0x8a7e88, { n: 10 }); B.solid(x - .26, 0, 136.14, x + .26, 4, 136.66); }
  // rail
  for (const [a, b] of [[0, 3.9], [9.1, 22]]) { for (const h of [.5, 1.02]) B.box((a + b) / 2, M + h, 137, b - a, .06, .07, h > 1 ? OR : MUL); B.box((a + b) / 2, M + .06, 137, b - a, .4, .03, 0x6a8aa8); for (let x = a; x <= b + .01; x += (b - a) / Math.round((b - a) / 1.6)) B.box(x, M, 137, .06, 1.02, .06, MUL); B.solid(a, M, 136.95, b, M + 1.05, 137.05); }
  // two escalators. They both come down
  for (const x of [5.2, 7.8]) {
    const n = 12, L = 7.2, y = (i) => (i + 1) * M / n; for (let i = 0; i < n; i++) { const z = 144.4 - (i + .5) * L / n; B.box(x, y(i) - M / n, z, 1.5, M / n, L / n + .02, 0x3a3c48, { pat: 'metal', no: 'dn', top: 0x565a68 }); B.solid(x - .8, y(i) - .5, z - L / n / 2, x + .8, y(i), z + L / n / 2); }
    for (const q of [-1, 1]) { hex(B, [[x + q * .92 - .1, 0, 144.9], [x + q * .92 + .1, 0, 144.9], [x + q * .92 + .1, M - .6, 137.2], [x + q * .92 - .1, M - .6, 137.2], [x + q * .92 - .1, .95, 144.9], [x + q * .92 + .1, .95, 144.9], [x + q * .92 + .1, M + .95, 137.2], [x + q * .92 - .1, M + .95, 137.2]], 0xc07038); B.rod([x + q * .92, .98, 144.9], [x + q * .92, M + .98, 137.2], .07, K, { n: 5 }); for (let i = 0; i < 6; i++) B.solid(x + q * .92 - .1, i * .74 - .6, 144.9 - (i + 1) * 1.28, x + q * .92 + .1, i * .74 + 1.6, 144.9 - i * 1.28); }
  }
  way(B, 6.5, 3.3, 145.1, 0, 'BAS', { bg: 0xc03a2a, c: WH, s: .07 }); B.rod([6.5, 0, 145.05], [6.5, 3.1, 145.05], .04, K, { n: 5 }); C.light(6.5, 3.2, 146.2, 0xffc890, 1.6, 9);
});
// ---- duty free
piece('m', (C, W, B) => {
  const D = [0xd05a6a, 0x4a9a8a, 0xe8b040, 0x5a78b0, 0xf0e4d0, 0x8a5a9a]; B.box(6, 3.1, 137.24, 13, .9, .12, 0x3a1a40); words(B, 'HORS TAXES', 6, 3.55, 137.34, 0, .1, 0xfff0c8, 0, { emi: 1.7 });
  B.box(7, .04, 130.6, 29.6, .02, 8.4, 0xd8d0d8, { pat: 'tile', wet: .8 });
  for (let i = 0; i < 7; i++) { if (i === 1 || i === 2) continue; const x = -5.4 + i * 4.1; B.box(x, .05, 126.7, 3.8, 3, .5, 0x4a2a50); for (let h = 0; h < 4; h++) { B.box(x, .6 + h * .62, 127.05, 3.6, .04, .4, 0xf0e4d0, { emi: .5 }); for (let j = 0; j < 9; j++) { const c = D[Math.floor(rnd(i * 5 + h * 3) * 6)], X = x - 1.6 + j * .4; if (h % 2) B.cyl(X, .64 + h * .62, 127.05, .08, .34, c, { n: 6, taper: .7 }); else B.box(X, .64 + h * .62, 127.05, .26, .2 + rnd(j + i) * .16, .2, c); } } } B.solid(-7.6, 0, 126.2, -3.4, 3.2, 127.3); B.solid(4.85, 0, 126.2, 21.4, 3.2, 127.3);
  for (const [x, z, t] of [[-4.6, 131.6, 'LE SILENCE'], [1.4, 131.4, 'UNE ANNÉE, USAGÉE'], [10, 131.8, 'HIER'], [16.6, 131.4, 'LA FAUTE']]) { B.box(x, .05, z, 2.4, .8, 1.2, 0x5a3460); B.box(x, .85, z, 2.5, .06, 1.3, 0xf0e4d0); for (let i = 0; i < 9; i++) { const X = x - .9 + (i % 5) * .45, Z = z - .25 + Math.floor(i / 5) * .5; if (t === 'LE SILENCE') B.cyl(X, .91, Z, .1, .4, 0x9fd8ff, { n: 8, taper: .5, emi: .25 }); else if (t === 'LA FAUTE') B.box(X, .91, Z, .3, .3, .3, K); else if (t === 'HIER') B.box(X, .91, Z, .36, .1 + (i % 3) * .06, .3, WH, { pat: 'paper' }); else B.box(X, .91, Z, .3, .36, .06, [OR, TEAL][i % 2]); } B.solid(x - 1.2, 0, z - .6, x + 1.2, 1, z + .6); B.box(x, .3, z + .62, 1.7, .36, .03, WH); words(B, t, x, .48, z + .645, 0, .05, K, 1.5, INK); }
  B.box(20.6, .05, 133, .8, 1.05, 3, 0x5a3460, { top: 0xf0e4d0, solid: 1 }); B.box(20.6, 1.1, 133.6, .4, .3, .4, K); C.light(-3, 2.9, 131, 0xffd0e8, 1.6, 9); C.light(12, 2.9, 131, 0xffe0c0, 1.7, 10);
});
// ---- the gates
piece('m', (C, W, B) => {
  for (const [x, n, st] of GATES) { way(B, x, 4.14, 148.7, PI, 'PORTE' + n, { s: .09, w: 3.4, h: .8 }); B.box(x + 2.4, 0, 147.7, 1.3, 1.1, .6, 0x5a4038, { pat: 'wood', top: K, solid: 1 }); B.box(x + 2.4, 1.1, 147.6, .4, .3, .3, K); words(B, st, x, 3.08, 148.6, PI, .04, 0x7fffb0, 2, { emi: 1.6 }); }
  for (const [x, z, r, n, c] of [[-4.6, 141, 0, 5], [-4.6, 142.6, PI, 5], [0.6, 141, 0, 4, 0x3a6a70], [0.6, 142.6, PI, 4, 0x3a6a70], [13, 140.4, 0, 6], [13, 142, PI, 6], [18.4, 140.4, 0, 4, 0x3a6a70], [18.4, 142, PI, 4, 0x3a6a70], [13, 144, PI, 5]]) seats(B, x, z, r, n, c);
  for (const [x, z, i] of [[-6.4, 143.4, 2], [2.4, 143.6, 5], [15.9, 142.9, 0], [10.2, 141.1, 3], [20.4, 143.1, 4]]) bag(B, x, .03, z, i, i); P.plant(B, 10, 0, 142.6, 1.4); P.plant(B, -1.9, 0, 141.8, 1.4, 0x6a5a34);
  wall(B, 21.88, 126, 22.12, 139.4, 9, CON); wall(B, 21.88, 145.6, 22.12, 149, 9, CON); wall(B, 21.88, 139.4, 22.12, 145.6, 5.6, CON, { y: 3.4 }); way(B, 21.7, 4.4, 142.5, -Q, 'SORTIE  →', { s: .1, h: .9, bg: 0x2f8a5a, c: WH }); way(B, 22.3, 4.4, 142.5, Q, 'PAS DE RETOUR', { s: .1, h: .9, bg: 0xc03a2a, c: WH });
  C.light(-3, 3.6, 144, WARM, 1.7, 10); C.light(16, 3.6, 143.4, WARM, 1.7, 10);
});
// ---- upstairs: a chapel, a lounge, a cafe
piece('m', (C, W, B) => {
  const y = M, D = 0x6a4a58, o = { y, pat: 'plank' }; wall(B, -.12, 126.2, .12, 129.6, 3, D, o); wall(B, -.12, 132.4, .12, 137, 3, D, o); wall(B, -.12, 129.6, .12, 132.4, .4, D, { y: y + 2.6, pat: 'plank' }); wall(B, -8, 136.9, 0, 137.1, 3, D, o); wall(B, -8, 126.2, 0, 126.4, 3, D, o); wall(B, -7.9, 126.4, -7.7, 136.9, 3, D, o);
  B.shut = 1; B.box(-4, y + 3, 131.6, 8.2, .16, 11, 0x3a2a3a); B.shut = 0; way(B, .24, y + 3.5, 131, Q, 'CHAPELLE. DE TOUT', { bg: 0x4a3a78, c: WH, s: .055, h: .5 });
  // seven shapes everybody knows. And that one
  for (let i = 0; i < 8; i++) { const z = 127.5 + i * 1.18, odd = i === 5; B.box(-7.62, y + .9, z, .14, 1.5, .8, odd ? 0x0a080c : 0x8a6a58); B.push(-7.52, y + 1.66, z, Q); const c = [0xffe0a0, 0x9fe0ff, 0xffb0a0, 0xc0ffb0, 0xe0c0ff, 0, 0xffd0f0, 0xb0fff0][i], e = { emi: 1.5 }; if (i === 0) for (let k = 0; k < 8; k++) { B.push(0, 0, 0, 0, 1, 0, k * PI / 4); B.box(0, .12, 0, .05, .16, .03, c, e); B.pop(); } if (i === 1) { B.push(0, 0, 0, 0, 1, Q); B.cyl(0, 0, 0, .2, .03, c, { n: 14, ...e }); B.pop(); } if (i === 2) { B.push(0, -.1, 0, 0, 1, 0, .78); B.box(0, 0, 0, .26, .26, .03, c, e); B.pop(); } if (i === 3) for (const q of [-.14, 0, .14]) B.box(q, -.2, 0, .06, .4, .03, c, e); if (i === 4) { B.blob(0, 0, 0, .44, .22, .04, c, { e: 1, ...e }); B.blob(0, 0, .02, .12, .12, .04, K, { e: 1 }); } if (i === 6) for (let k = 0; k < 9; k++) B.box(Math.sin(k * .7) * .03 * k, Math.cos(k * .7) * .03 * k, 0, .06, .06, .03, c, e); if (i === 7) { B.rod([-.16, -.16, 0], [.16, .16, 0], .03, c, e); B.rod([.16, -.16, 0], [-.16, .16, 0], .03, c, e); } B.pop(); B.box(-7.3, y, z, .5, .3, .7, 0x5a3a34, { pat: 'plank' }); if (!odd) { B.cyl(-7.4, y + .3, z + .2, .04, .12, WH, { n: 6 }); B.blob(-7.4, y + .47, z + .2, .04, .08, .04, 0xffb040, { e: 1, emi: 3, u: 5, v: 3 }); } } B.solid(-7.8, y, 127, -7.05, y + 1.2, 136.4);
  for (const z of [129, 130.6, 132.4, 134]) { B.box(-3.6, y + .4, z, 3.4, .07, .4, 0x6a4430, { pat: 'plank' }); for (const q of [-1, 1]) B.box(-3.6 + q * 1.5, y, z, .1, .4, .36, 0x5a3a2a); B.solid(-5.3, y, z - .2, -1.9, y + .46, z + .2); } C.light(-6, y + 2, 131, 0xffc080, 1.5, 7);
});
piece('m', (C, W, B) => {
  const y = M; way(B, 5.6, y + 3.3, 126.5, 0, 'SALON', { bg: 0x4a3a78, c: WH, s: .07 }); for (const [x, z, r, n] of [[3.4, 128, 0, 4], [3.4, 131.6, PI, 4], [9.6, 129, -Q, 4], [1.4, 129.8, Q, 3]]) { B.push(0, y, 0); seats(B, x, z, r, n, 0x6a3a78); B.pop(); } B.box(5.6, y, 129.8, 1.2, .4, .8, 0x5a3a2a, { pat: 'plank', solid: 1 }); B.box(5.5, y + .4, 129.8, .3, .03, .4, WH, { pat: 'paper' }); P.plant(B, 10.6, y, 127, 1.5); C.light(5, y + 2.6, 130, 0xffb070, 1.6, 9);
  // last call
  B.box(17, y, 129.3, 8, 1.1, .7, 0x7a3a2a, { pat: 'plank', top: 0x2a2630, solid: 1 }); B.box(17, y, 126.5, 9, 2.6, .4, 0x5a2a24, { pat: 'plank' }); B.solid(12.5, y, 126.2, 21.6, y + 2.6, 126.8); B.box(17, y + 2.7, 128.9, 9, .7, .16, K); words(B, 'DERNIER APPEL', 17, y + 3.05, 129, 0, .085, 0xffb050, 0, { emi: 2 }); for (const q of [-1, 1]) B.rod([17 + q * 4, y + 3.4, 128.9], [17 + q * 4, 8.8, 128.9], .025, K, { n: 3 }); for (let i = 0; i < 12; i++) B.cyl(13.3 + i * .66, y + 1.5, 126.85, .05, .26, [WH, OR, TEAL][i % 3], { n: 7 }); B.box(17, y + 1.44, 126.85, 8.4, .06, .34, 0x3a1a18);
  B.box(14.4, y + 1.1, 129.2, .8, .6, .5, 0xb8bec8, { pat: 'metal' }); B.box(14.4, y + 1.5, 129.46, .5, .1, .02, 0xff5a3a, { emi: 1.6 }); B.box(18.6, y + 1.1, 129.3, 1.6, .36, .5, 0xcfe4ee, { emi: .3 }); for (let i = 0; i < 4; i++) DAY.cake(B, i * 2 + 1, 18 + i * .4, y + 1.47, 129.3, .8);
  for (const x of [13.6, 15.2, 16.8, 18.4, 20]) { B.push(0, y, 0); P.stool(B, x, 130.5, 0xc0503a); B.pop(); } for (const [x, z] of [[14, 133.8], [17.4, 134.4], [20.4, 133.4]]) { B.cyl(x, y, z, .05, .72, K, { n: 6 }); B.cyl(x, y + .72, z, .45, .05, 0xe8d8b8, { n: 14 }); DAY.cup(B, x + .1, y + .77, z); for (const q of [-1, 1]) { B.box(x + q * .85, y + .42, z, .44, .06, .44, 0x7a4a30); B.box(x + q * 1.05, y + .46, z, .05, .5, .44, 0x7a4a30); B.box(x + q * .85, y, z, .3, .42, .06, IR); } B.solid(x - .4, y, z - .4, x + .4, y + .76, z + .4); } C.light(17, y + 2.3, 131.4, 0xffa860, 1.8, 9);
});
// ================= the way out. Your bag's not here
piece('e', (C, W, B) => {
  // the carousel: it goes round because it always has
  const cx = A.CX, cz = A.CZ; B.cyl(cx, 0, cz, 3.6, .3, 0x5a4038, { n: 28, pat: 'metal' }); B.cyl(cx, .3, cz, 3.62, .05, OR, { n: 28 }); B.cyl(cx, .3, cz, 2.12, .7, 0x5a5e6a, { n: 20, pat: 'metal', taper: .8 }); B.cyl(cx, 1, cz, 1.72, .07, OR, { n: 20 }); for (let i = 0; i < 6; i++) { B.push(cx, 0, cz, i * PI / 3); B.box(0, .46, 1.92, .5, .3, .06, Y, { emi: .25 }); B.pop(); } B.box(cx, 1.05, cz, 1.5, .8, 1.1, 0x3a3c46, { pat: 'metal' }); for (const q of [-1, 1]) for (let i = 0; i < 6; i++) B.box(cx - .55 + i * .22, 1.1, cz + q * .57, .18, .62, .03, 0x15161c); B.round(cx, 0, cz, 3.62, .38); B.round(cx, 0, cz, 2.05, 1.9); B.box(cx, 1.8, cz, .16, 1.8, .16, K); B.push(cx, 3.6, cz); for (const q of [0, PI]) { B.push(0, 0, 0, q); B.box(0, 0, .04, 3.6, .9, .06, K); B.text('DE : PARTOUT', 0, .62, .1, .045, Y, { emi: 1.5 }); B.text('DERNIER SAC : BIENTÔT', 0, .2, .1, .045, 0xff8a5a, { emi: 1.5 }); B.pop(); } B.pop();
  wall(B, 37.88, 126, 38.12, 129.4, 9, CON); wall(B, 37.88, 132.2, 38.12, 140, 9, CON); wall(B, 37.88, 142.8, 38.12, 149, 9, CON); for (const z of [129.4, 140]) wall(B, 37.88, z, 38.12, z + 2.8, 6, CON, { y: 3 });
  way(B, 37.7, 3.7, 130.8, -Q, 'QUELQUE CHOSE À DÉCLARER', { bg: 0xc03a2a, c: WH, w: 4, h: .7 }); way(B, 37.7, 3.7, 141.4, -Q, 'RIEN À DÉCLARER', { bg: 0x2f8a5a, c: WH, w: 4, h: .7 }); way(B, 38.3, 3.7, 130.8, Q, 'NON', { bg: 0xc03a2a, c: WH, w: 2, h: .7 }); way(B, 38.3, 3.7, 141.4, Q, 'NON', { bg: 0xc03a2a, c: WH, w: 2, h: .7 });
  B.box(22.28, 2.2, 132.6, .06, .8, 13.2, OR, { no: 'nsud' }); B.box(22.28, 3.05, 132.6, .06, .6, 13.2, Y, { no: 'nsud' }); words(B, 'BAGAGES. SOYEZ PATIENTS AVEC EUX', 22.14, 1.6, 132.6, Q, .055, 0x5a4a4a, 0, INK);
  for (let i = 0; i < 4; i++) trolley(B, 24 + i * .9, 127.6, PI, 1 + i % 2); C.light(27, 4, 133, WARM, 1.7, 11); C.light(33, 4, 143, WARM, 1.7, 11);
});
piece('e', (C, W, B) => {
  // arrivals. A rail to lean on, and people who've been leaning on it
  for (const [a, b] of [[127, 134.4], [137, 148]]) { for (const h of [.5, 1.02]) B.box(42.6, h, (a + b) / 2, .07, .07, b - a, h > 1 ? OR : MUL); for (let z = a; z <= b + .01; z += (b - a) / 5) B.box(42.6, 0, z, .08, 1.02, .08, MUL); B.solid(42.55, 0, a, 42.65, 1.05, b); }
  words(B, 'BIENVENUE', 55.8, 5.9, 137.5, -Q, .34, 0xffd090, 0, { emi: 1.3 }); words(B, 'ICI', 55.8, 4.8, 137.5, -Q, .1, WH, 0, { emi: .9 }); for (const [y, h, c] of [[2.6, .7, OR], [3.35, .5, Y], [3.9, .3, 0x8a4a2a]]) B.box(55.93, y, 134.6, .1, h, 16.9, c, { no: 'nsud' });
  // hire cars, and a phone
  B.box(53.4, 0, 129.6, .8, 1.1, 3.4, 0x2f6a8a, { top: K, solid: 1 }); B.push(55.8, 1.9, 129.6, -Q); B.box(0, -.2, 0, 3.2, .7, .1, 0x2f6a8a, { emi: .3 }); B.text('PARTEZ EN VOITURE', 0, .16, .08, 2.8 / B.measure('PARTEZ EN VOITURE'), WH, { emi: 1.2 }); B.pop(); C.light(51.6, 3.2, 131, 0xc0e0ff, 1.5, 8);
  // lost property
  B.box(50.4, 0, 143, 6, 1.1, .8, 0x5a4038, { pat: 'wood', top: 0x2a2630 }); B.solid(47.4, 0, 142.6, 53.4, 1.15, 143.4); wall(B, 47.3, 142.9, 47.5, 149, 3.2, 0x6a5a50, { pat: 'plank' }); B.box(51.6, 3.2, 142.7, 8.6, .9, .3, K); words(B, 'OBJETS TROUVÉS', 51.4, 3.74, 142.52, PI, .08, 0xffb050, 0, { emi: 1.8 }); words(B, 'CE N’EST PAS PERDU. C’EST NOUS QUI L’AVONS', 51.4, 3.38, 142.52, PI, .032, WH, 0); for (let i = 0; i < 3; i++) { B.push(55.6, 0, 144.6 + i * 1.7, -Q); P.shelf(B, 0, .03, 0, 1.6, 2.3, .5, 0x5a4a40, 1); B.pop(); } B.solid(55.2, 0, 143.8, 56, 3, 148.9); B.box(51.4, 0, 147.9, 7.4, .5, .7, 0x5a4a40, { pat: 'plank', solid: 1 });
  // things people have left. Some of them were attached
  for (let i = 0; i < 7; i++) { const x = 48.2 + i, z = 147.9; if (i === 0) { B.cyl(x, .5, z, .12, .5, 0x8a6a4a, { n: 8 }); B.blob(x, 1.1, z, .3, .3, .3, 0xd8c8b0, { e: 1 }); } else if (i === 1) for (const q of [0, 1, 2]) B.rod([x - .1 + q * .1, .52, z], [x + q * .1, 1.5, z - .2], .02, 0x3a2a20, { n: 4 }); else if (i === 2) { B.blob(x, .8, z, .5, .6, .4, 0xe8c090, { e: .9 }); for (const q of [-1, 1]) B.blob(x + q * .12, .92, z - .19, .06, .08, .04, K, { e: 1 }); } else if (i === 3) B.box(x, .5, z, .4, .7, .1, 0x8a3a2a); else if (i === 4) { B.cyl(x, .5, z, .2, .04, K, { n: 12 }); B.cyl(x, .54, z, .14, .26, K, { n: 12 }); } else if (i === 5) B.box(x, .5, z, .5, .4, .4, 0x9a7a4a, { pat: 'plank' }); else B.blob(x, .7, z, .4, .4, .5, 0x6a7f9a, { e: .8 }); }
  C.light(50.4, 2.8, 145.6, 0xffb060, 1.8, 8); seats(B, 45.4, 147.8, PI, 4); P.plant(B, 54.9, 0, 127, 1.6); bag(B, 45, .03, 146.4, .2, 5);
});
// ---- upstairs outside: the roof, and the way on to it
piece('e', (C, W, B) => {
  C.esc(56.4, 138, Q, 9.4, { y: 0, win: 0, col: 0x4a4e5c }); for (const [x, z] of [[-50, 131], [-30, 142], [-10, 131], [12, 143], [34, 131]]) P.ac(B, x, 9.4, z); for (const [x, z] of [[-20, 137], [24, 138], [48, 143]]) { B.box(x, 9.4, z, 3, .5, 3, COD, { pat: 'conc', solid: 1 }); B.box(x, 9.9, z, 2.6, .06, 2.6, 0xffcf90, { emi: .5 }); }
  for (const z of [125.1, 150.1]) B.box(-4, 9.4, z, 120, .4, .3, COD, { solid: 1 }); B.box(-64.2, 9.4, 137.6, .3, .4, 25, COD, { solid: 1 });
});
// ================= the tower. A hundred and forty-odd stairs, and one man at the top who can't come down until everybody else has
piece('t', (C, W, B) => {
  const X = 80; B.box(X, 0, 141.4, 8, 21.6, 5.6, 0xd8d0c8, { pat: 'conc' }); B.solid(X - 4, 0, 138.6, X + 4, 21.6, 144.2); for (const y of [4, 8, 12, 16]) B.box(X, y, 138.55, 8.04, .5, .1, OR); for (let i = 0; i < 6; i++) B.box(X - 2.4 + (i % 2) * 4.8, 3 + i * 3, 138.56, .8, 1.2, .06, i % 3 ? 0x1a2230 : 0xffd9a0, { emi: i % 3 ? 0 : .9 });
  A.tl = C.esc(X, 144.2, 0, 22, { y: 0, win: 0, col: 0x4a4e5c }); words(B, 'TOUR', X, 2.9, 144.24, 0, .16, 0x5a4a4a, 0, INK); C.light(X, 2.6, 146.9, 0xffc890, 1.6, 8); for (const y of [8, 15]) C.light(X, y, 146.9, 0xffb070, 1.6, 8);
  B.box(X, 0, 138.5, 2, 2.6, .12, 0x3a4a5a, { pat: 'metal' }); words(B, 'ASCENSEUR', X, 2.95, 138.44, PI, .07, 0xffb050, 0, { emi: 1.6 }); C.light(X, 2.8, 137, 0xffc890, 1.4, 6);
});
piece('t', (C, W, B) => {
  // the glass bit
  const X = 80, y = 22, l = A.tl[A.tl.length - 1], dx = l.x; B.shut = 1; B.box(X, y - .4, 140.6, 11, .4, 7.2, COD, { pat: 'conc', top: 0x4a4048, topPat: 'carpet' }); B.box(X, y + 3.2, 140.6, 12, .4, 9, COD, { pat: 'conc' }); B.shut = 0; B.solid(X - 5.5, y - .4, 137, X + 5.5, y, 144.2); B.solid(X - 6, y + 3.2, 136.1, X + 6, y + 3.6, 145.1);
  const low = (x0, z0, x1, z1) => { const w = Math.max(.16, x1 - x0), d = Math.max(.16, z1 - z0), a = (x0 + x1) / 2, b = (z0 + z1) / 2; B.box(a, y, b, w, .9, d, 0xd8d0c8); B.box(a, y + .9, b, w + .08, .08, d + .08, MUL); glassy(B.solid(a - w / 2, y, b - d / 2, a + w / 2, y + 3.2, b + d / 2)); }; low(X - 5.5, 137, X + 5.5, 137.1); low(X - 5.5, 137, X - 5.4, 144.2); low(X + 5.4, 137, X + 5.5, 144.2); if (dx - .8 > X - 5.5) low(X - 5.5, 144.1, dx - .8, 144.2); if (dx + .8 < X + 5.5) low(dx + .8, 144.1, X + 5.5, 144.2);
  for (const [a, b] of [[-5.4, 137.05], [5.4, 137.05], [-5.4, 144.15], [5.4, 144.15], [-1.8, 137.05], [1.8, 137.05], [-5.4, 140.6], [5.4, 140.6]]) B.box(X + a, y + .9, b, .16, 2.3, .16, MUL); panes(W, [[X - 5.5, 137, X + 5.5, 137, y + .9, y + 3.2], [X - 5.5, 137, X - 5.5, 144.2, y + .9, y + 3.2], [X + 5.5, 137, X + 5.5, 144.2, y + .9, y + 3.2]]);
  // the desk he's sat at, and what's on it
  for (const [x, z, w, d] of [[X + 4.4, 140.4, 1.2, 4.6], [X - .4, 137.9, 7.6, 1]]) { B.box(x, y, z, w, .78, d, 0x3a4a48, { pat: 'metal', top: 0x24302e }); B.solid(x - w / 2, y, z - d / 2, x + w / 2, y + .8, z + d / 2); } for (let i = 0; i < 4; i++) { B.push(X - 3 + i * 1.7, y + .78, 137.8, 0, 1, -.2); B.box(0, 0, 0, 1, .7, .3, 0x2a3230); B.box(0, .1, .16, .8, .5, .02, [0x3aff8a, 0xffb050, 0x3aff8a, 0x6ab0ff][i], { emi: .5 }); B.pop(); } for (let i = 0; i < 9; i++) DAY.cup(B, X + 4.1 + rnd(i) * .5, y + .8, 139 + i * .3, [WH, OR, TEAL][i % 3]);
  C.light(X, y + 2.7, 140.6, 0x8affb8, 1.5, 8); B.box(X, y + 3.12, 140.6, 2, .05, .4, 0x8affb8, { emi: 1.2 }); for (const q of [-1, 1]) B.blob(X + q * 5.6, y + 3.9, 145, .4, .4, .4, 0xff3a2a, { e: 1, emi: 3 }); B.cyl(X, y + 3.6, 140.6, .3, 1.4, WH, { n: 8 });
});
// ---- long stay
piece('t', (C, W, B) => {
  floorq(B, 84, 112, 117, 136, .015, 0x3c3e4c, { pat: 'asph', wet: 1 }); for (let i = 0; i < 9; i++) for (const z of [116.5, 131]) mark(B, 86.6 + i * 3.4, z, .12, 4.6, WH, .035); const cs = [0x5a4a4a, 0x4a5a6a, 0x6a6a5a, 0x5a4a6a, 0x4a6a5a, 0x6a5a4a]; for (const [i, z] of [[0, 116.5], [1, 116.5], [3, 116.5], [6, 116.5], [1, 131], [4, 131], [5, 131]]) C.car(88.3 + i * 3.4, z, Q, cs[(i + z | 0) % 6]);
  way(B, 82, 3, 123.6, -Q, 'LONGUE DURÉE', { s: .1, h: .8 }); for (const q of [-1, 1]) B.rod([82, 0, 123.6 + q * 1.6], [82, 3, 123.6 + q * 1.6], .06, K, { n: 5 }); B.push(83.4, 1, 120.6); B.box(0, -1, 0, .3, 1.1, .3, OR); B.box(0, 0, 2.6, .1, .14, 5, WH); for (let i = 0; i < 3; i++) B.box(0, -.01, 1 + i * 1.6, .12, .16, .7, 0xd8432e); B.pop(); B.box(82.6, 0, 118.4, 2, 2.6, 2, OR, { solid: 1 }); B.box(81.58, 1.2, 118.4, .05, .9, 1.4, 0xffd9a0, { emi: .8 }); words(B, 'PAYEZ À VOTRE RETOUR', 82.6, 2.3, 119.42, 0, .03, K, 0, INK); C.lamp(101, 124, 0, { y: 0, col: 0xffb870, flick: .3 }); C.lamp(86, 125, Q, { y: 0, col: 0xffb870 });
  // the edge, and what's past it
  for (let z = 111; z < 150; z += 4) B.box(117.4, 0, z, .12, 1, .12, 0x8a8e98); for (const h of [.5, .96]) B.box(117.4, h, 130, .07, .07, 39, 0x8a8e98); B.solid(117.3, 0, 111, 117.5, 1, 150);
});
// ================= the other side of the glass
const LIV = A.LIV = [{ c1: 0xf0e8dc, st: OR, tail: OR, name: 'NEW AVALON', nc: 0x8a3a1a }, { c1: 0xe8ecf0, st: 0x2f7a8a, tail: 0x2f7a8a, name: 'AIR NULLE PART', nc: 0x1a4a5a }, { c1: 0xf4e0c0, st: 0xb03a4a, tail: 0xb03a4a, name: 'SENS UNIQUE', nc: 0x8a1a2a }];
const park = (x, z, o) => (C, W, B) => { B.push(x, 0, z, PI); PLANE(B, o); B.pop(); };
piece('p', park(32, 176, LIV[1])); piece('p', park(-44, 178, LIV[2])); piece('p', park(66, 177, { ...LIV[0], win: 0x2a3444, we: 0 }));
// ---- the one you can go through
piece('p', (C, W, B) => {
  // nose to the terminal. x -6, floor at 3
  const X = -6, Z = 176, F = 3, cy = 4.2, n = 12, S = [[17.6, .2, -.6], [16.8, 1.1, -.45], [15.3, 1.95, -.2], [12.8, 2.6, 0], [10.6, 2.6, 0], [9, 2.6, 0], [-7.4, 2.6, 0], [-9, 2.6, 0], [-11.4, 2.3, .2], [-14, 1.5, .7], [-17, .5, 1.3], [-18, .15, 1.5]], c1 = 0xf0e8dc, c2 = OR, hole = (i, k) => (k === 4 || k === 6) && (i === 6 || i === 7);
  B.push(X, 0, Z, PI); tube(B, S, n, cy, (i, k) => { if (hole(i, k)) return null; const s = Math.sin(i / n * PI * 2); if (k === 1 && s > .3 && s < .97) return [0x0e1622, {}]; return s < -.62 ? 0x9aa0ac : i === 0 || i === 6 ? c2 : c1; });
  // and the inside of it
  const In = [[12.6, 2.46, 0], [10.6, 2.46, 0], [9, 2.46, 0], [-7.4, 2.46, 0], [-9, 2.46, 0], [-10.6, 2.36, .06]]; tube(B, In, n, cy, (i, k) => { if ((k === 1 || k === 3) && (i === 6 || i === 7)) return null; const s = Math.sin(i / n * PI * 2); return s < -.4 ? 0x5a4a48 : s > .7 ? 0xe8e0d0 : 0xd0c4b0; }, 1);
  B.shut = 1; B.box(0, F - .2, 1, 4.3, .2, 23.2, 0x4a3a58, { pat: 'carpet' }); B.shut = 0; for (const z of [12.5, -10.5]) { B.box(0, F, z, 4.6, 2.5, .12, 0xb8a890); B.solid(-2.4, F - .3, z - .1, 2.4, F + 3.5, z + .1); } B.solid(-2.3, F - .34, -10.6, 2.3, F, 12.6); B.solid(-2.4, F + 2.7, -10.6, 2.4, F + 3.2, 12.6);
  // the wall it's got: solid but for two doors on the right
  B.solid(2.25, F - 1, -10.6, 2.6, F + 2.7, 12.6); for (const [a, b] of [[-10.6, -9], [-7.4, 9], [10.6, 12.6]]) B.solid(-2.6, F - 1, a, -2.25, F + 2.7, b); B.solid(-1.6, 1.6, -11.5, 1.6, F - .34, 12.6);
  B.pop();
  // the wings and the rest, off another one
  B.push(X, 0, Z, PI); const cq = 4.15; for (const q of [-1, 1]) { const x = (v) => v * q; hex(B, [[x(2), cq - 1.2, 3.2], [x(16), cq - .1, -4], [x(16), cq - .1, -5.8], [x(2), cq - 1.2, -4.2], [x(2), cq - .7, 2.8], [x(16), cq + .06, -4.1], [x(16), cq + .06, -5.7], [x(2), cq - .74, -4]], 0xb8bcc4); hex(B, [[x(.6), cq + 1.3, -13.4], [x(6), cq + 1.6, -16], [x(6), cq + 1.6, -17.2], [x(.6), cq + 1.3, -16.6], [x(.6), cq + 1.5, -13.6], [x(6), cq + 1.7, -16.1], [x(6), cq + 1.7, -17.1], [x(.6), cq + 1.5, -16.4]], 0xb8bcc4); B.push(x(5.8), cq - 1.62, 2.4, 0, 1, Q); B.cyl(0, -4, 0, .55, 1.4, 0x9aa0ac, { n: 12, taper: 1.62 }); B.cyl(0, -2.6, 0, .89, 2.4, c1, { n: 12, open: 1 }); B.cyl(0, -.42, 0, .78, .1, K, { n: 12 }); B.pop(); B.box(x(5.8), cq - 1, -.2, .2, .5, 2.2, 0x9aa0ac); B.solid(x(5.8) - .85, cq - 2.5, -1.6, x(5.8) + .85, cq - .8, 2.2); for (const [a, b, z0, z1, y] of [[2.4, 6, 1.6, -4.2, -.66], [6, 10, -.4, -4.8, -.44], [10, 16, -3, -5.8, -.1]]) B.solid(Math.min(x(a), x(b)), cq + y - .4, z1, Math.max(x(a), x(b)), cq + y + .02, z0); B.rod([x(2.6), cq - 1.2, -1.6], [x(2.6), .6, -1.6], .12, 0x8a8e98, { n: 6 }); for (const s of [-1, 1]) { B.push(x(2.6) + s * .26, .52, -1.6, 0, 1, 0, Q); B.cyl(0, -.12, 0, .52, .24, K, { n: 12 }); B.pop(); } B.solid(x(2.6) - .4, 0, -2.1, x(2.6) + .4, 2.8, -1.1); }
  hex(B, [[-.14, cq + 1.7, -11.6], [.14, cq + 1.7, -11.6], [.14, cq + 1.9, -17], [-.14, cq + 1.9, -17], [-.07, cq + 6.8, -16.2], [.07, cq + 6.8, -16.2], [.07, cq + 6.8, -18.4], [-.07, cq + 6.8, -18.4]], c2); B.rod([0, 2, 12], [0, .4, 12.2], .1, 0x8a8e98, { n: 6 }); for (const s of [-1, 1]) { B.push(s * .18, .36, 12.2, 0, 1, 0, Q); B.cyl(0, -.09, 0, .36, .18, K, { n: 10 }); B.pop(); } B.solid(-.35, 0, 11.8, .35, 2.4, 12.6); B.pop();
  A.stairs(C, X + 2.6, F, Z - 9.8, Q); A.stairs(C, X + 2.6, F, Z + 8.2, Q);
});
piece('pi', (C, W, B) => {
  // rows, and who's in them
  const X = -6, Z = 176, F = 3; for (let i = 0; i < 9; i++) { const z = Z - 6.6 + i * 1.6; for (const q of [-1, 1]) { const x = X + q * 1.62; B.box(x, F + .2, z, 1.1, .2, .5, 0x3a5a8a, { pat: 'carpet' }); B.box(x, F + .36, z + .26, 1.1, .85, .12, 0x3a5a8a, { pat: 'carpet' }); B.box(x, F + 1.02, z + .19, 1, .18, .03, WH); B.box(x, F, z, 1, .2, .3, IR); B.solid(x - .58, F, z - .26, x + .58, F + 1.15, z + .34); B.push(X + q * 2.36, F + 1.1, z - .3, -q * Q); B.box(0, 0, 0, .36, .46, .03, (i + q) % 4 === 0 ? 0xd8c8b0 : 0x1a2238, { emi: .2 }); B.pop(); } }
  B.box(X, F + 2.5, Z, .44, .05, 18, 0xffe0b0, { emi: .7 }); for (const q of [-1, 1]) B.box(X + q * 1.75, F + 1.75, Z + .4, .8, .4, 15, 0xc8bca8); C.light(X, F + 2, Z - 6, 0xffd8a8, 1.5, 8); C.light(X, F + 2, Z + 5, 0xffd8a8, 1.4, 8); way(B, X, F + 2.2, Z + 9.9, PI, 'SORTIE  (L’AUTRE)', { s: .03, h: .24, bg: 0x2f8a5a, c: WH });
});
// ---- what gets left about between them
piece('p', (C, W, B) => {
  tug(B, 12, 160, -.6); for (let i = 0; i < 3; i++) { const x = 9.4 - i * 3.1, z = 162 + i; B.push(x, 0, z, Q - .32); B.box(0, .42, 0, 1.4, .1, 2.4, 0x5a5e68); for (const a of [-.8, .8]) for (const b of [-.6, .6]) B.blob(b, .22, a, .14, .42, .42, K, { e: 1, u: 8, v: 5 }); for (let k = 0; k < 5; k++) bag(B, (k % 2 - .5) * .6, .52 + Math.floor(k / 4) * .5, -.8 + (k % 4) * .52, Q, k + i * 3); B.solid(-.8, 0, -1.2, .8, 1, 1.2); B.pop(); }
  tug(B, 50, 158, 2.4, OR); for (const x of [-24, 14, 50]) C.lamp(x, 153, 0, { y: 0, col: 0xbfd8ff }); for (const [x, z] of [[2, 168], [26, 170], [-14.4, 166], [-36, 171], [50.6, 171], [80.4, 172]]) W.loose('cone', x, 0, z);
  B.box(-22, 0, 172, 5, 2.4, 2.4, 0x2a5fb0, { pat: 'metal', solid: 1 }); B.box(-22, 2.4, 172, 5.1, .1, 2.5, K); words(B, 'AIR. NE PAS RESPIRER', -22, 1.5, 173.24, 0, .06, WH, 4.4); for (const x of [19, 20.6, 22.2]) B.box(x, 0, 187, 1.4, 1.4, 1.4, 0x9aa0aa, { pat: 'metal', solid: 1 });
});
piece('p', (C, W, B) => { // floodlights: four masts along the back of the apron
  for (const x of [-68, -20, 28, 88]) { B.cyl(x, 0, 197, .22, 15, 0x8a8e98, { n: 6, taper: .5 }); B.solid(x - .2, 0, 196.8, x + .2, 15, 197.2); B.box(x, 15, 197, 3, .6, .4, IR); for (const q of [-1, 0, 1]) B.box(x + q, 15.05, 196.76, .8, .5, .06, 0xf0f6ff, { emi: 2 }); W.cone(x, 0, 195, 15, 7, 0xbfd4ff, .06); } C.light(-20, 6, 192, 0xbfd4ff, 2, 18); C.light(28, 6, 192, 0xbfd4ff, 2, 18);
});
// ================= the fire station. It isn't until nine
piece('s', (C, W, B) => {
  const x0 = -92, x1 = -70, z0 = 152, z1 = 166, R = 0xb04a3a, o = { pat: 'brick' }; wall(B, x0, z0, x1, z0 + .3, 7, R, o); wall(B, x0, z0 + .3, x0 + .3, z1, 7, R, o); wall(B, x1 - .3, z0 + .3, x1, z1, 7, R, o); for (const [a, b] of [[x0 + .3, x0 + 1], [-84.6, -83.4], [-77, -76], [x1 - 1, x1 - .3]]) wall(B, a, z1 - .3, b, z1, 4, R, o); B.box(-81, 4, z1 - .15, 21.4, 3, .3, R, o); B.solid(x0, 4, z1 - .3, x1, 7, z1); B.shut = 1; B.box(-81, 7, 159, 22.6, .3, 14.6, IR); B.shut = 0; B.box(-81, 0, 159, 21.4, .03, 13.4, 0x6a6470, { pat: 'conc' }); B.solid(x0, 7, z0, x1, 7.3, z1);
  // upstairs, where they sleep, and the pole they come down
  B.shut = 1; B.box(-73.6, 3.6, 157.2, 6.6, .24, 10, 0x7a5a40, { pat: 'plank' }); B.box(-72.8, 3.6, 163.95, 5, .24, 3.5, 0x7a5a40, { pat: 'plank' }); B.shut = 0; B.solid(-76.9, 3.6, 152.3, -70.3, 3.84, 162.2); B.solid(-75.3, 3.6, 162.2, -70.3, 3.84, 165.7);
  words(B, 'POMPIERS', -88, 5.1, z1 + .06, 0, .21, 0xffd090, 0, { emi: 1.5 }); words(B, 'OUVRE À NEUF HEURES', -78.6, 5.3, z1 + .06, 0, .13, WH, 0, { emi: .9 }); for (const x of [-88, -80.2, -73]) B.box(x, 3.7, z1 - .4, 6, .3, .3, 0x8a8e98, { pat: 'metal' });
  // the engine
  B.push(-88, 0, 159, 0); B.box(0, .5, -.6, 2.5, 2.2, 6, 0xc8302a); B.box(0, .5, 3.2, 2.5, 2.4, 1.8, 0xc8302a); B.box(0, 1.6, 3.3, 2.54, .9, 1.4, 0x1a2430); B.box(0, 1.6, 4.12, 2.2, .9, .04, 0x1a2430); B.box(0, .4, 4.14, 2.5, .3, .1, WH); for (const s of [-1, 1]) { B.box(s * 1.26, 1.1, -.6, .03, .2, 5.8, Y); B.box(s * .8, .9, 4.12, .3, .2, .05, 0xfff2c0, { emi: 1.6 }); for (const z of [-2.4, 2.8]) { B.push(s * 1.1, .5, z, 0, 1, 0, Q); B.cyl(0, -.16, 0, .5, .32, K, { n: 12 }); B.pop(); } B.blob(s * .8, 3.05, 3.3, .4, .3, .4, 0x4a8aff, { e: 1, emi: 2 }); B.rod([s * .4, 2.9, -3.4], [s * .4, 3.1, 3], .06, 0xc8ccd4, { n: 5 }); } for (let i = 0; i < 9; i++) B.box(0, 2.95 + i * .02, -3 + i * .7, .8, .05, .05, 0xc8ccd4); B.solid(-1.25, 0, -3.6, 1.25, 3, 4.2); B.pop();
  C.light(-86, 3.4, 163, 0xffc080, 1.8, 10); C.light(-73.6, 3, 159, 0xffc080, 1.5, 7); C.light(-73.6, 6.2, 157, 0xffa860, 1.3, 7);
});
piece('s', (C, W, B) => {
  C.lad(-76.9, 155, -Q, 0, 3.84, { col: 0xc8ccd4, into: 1 }); B.cyl(-76.1, 0, 163.3, .06, 7, 0xe8c060, { n: 8 }); const y = 3.84; for (let i = 0; i < 4; i++) { const z = 153.8 + i * 1.9, x = -71.7; B.box(x, y, z, 2, .4, .9, IR); B.box(x, y + .4, z, 2, .16, .86, WH); B.box(x + .1, y + .52, z, 1.6, .1, .9, 0xb03a2a, { pat: 'carpet' }); B.solid(x - 1, y, z - .45, x + 1, y + .6, z + .45); } for (let i = 0; i < 5; i++) { const x = -82.6 + i * .8; B.push(x, 1.8, 152.5); B.box(0, -.9, 0, .5, .8, .1, 0xd8a83a); B.blob(0, .1, .1, .34, .24, .36, 0xe8c030, { e: .9 }); B.pop(); } B.box(-81, 1.96, 152.4, 4.2, .08, .2, IR);
  B.box(-78.4, 0, 160, .9, .8, 3, 0x7a5a40, { pat: 'plank', solid: 1 }); for (let i = 0; i < 4; i++) DAY.cup(B, -78.4, .8, 159 + i * .6, [WH, OR][i % 2]);
});
// ================= hangars
const shed = (x0, x1, col, t, t2) => (C, W, B) => {
  const z0 = 154, z1 = 182, h = 7, cx = (x0 + x1) / 2, w = x1 - x0, n = 8, pt = (i) => { const a = PI - PI * i / n; return [cx + Math.cos(a) * w / 2, h + Math.sin(a) * 4.4]; }; B.box(cx, 0, 168, w - .4, .035, 27.6, 0x5a5c66, { pat: 'conc', wet: .4 });
  for (const [x, q] of [[x0, 1], [x1, -1]]) { B.box(x, 0, 168, .4, h, 28, col, { pat: 'metal' }); B.solid(x - .2, 0, z0, x + .2, h, z1); for (let z = 157; z < 182; z += 5) B.box(x + q * .3, 0, z, .3, h, .3, IR); } B.box(cx, 0, z0, w, h, .4, col, { pat: 'metal' }); B.solid(x0, 0, z0 - .2, x1, 12, z0 + .2);
  for (let i = 0; i < n; i++) { const [a, b] = pt(i), [c, d] = pt(i + 1); B.quad([a, b, z1 + .5], [c, d, z1 + .5], [c, d, z0], [a, b, z0], 0x5a6270, { pat: 'metal' }); B.quad([a, b - .1, z0], [c, d - .1, z0], [c, d - .1, z1 + .5], [a, b - .1, z1 + .5], 0x3e4450); B.solid(Math.min(a, c), Math.min(b, d) - .3, z0, Math.max(a, c), Math.max(b, d), z1 + .5); for (const z of [z0 + .1, z1 + .2]) { const l = i === n - 1 ? [[a, h, z], [c, h, z], [(a + c) / 2, (b + d) / 2, z], [a, b, z]] : [[a, h, z], [c, h, z], [c, d, z], [a, b, z]]; B.quad(l[0], l[1], l[2], l[3], col, { pat: 'metal' }); B.quad([l[3][0], l[3][1], z - .06], [l[2][0], l[2][1], z - .06], [l[1][0], l[1][1], z - .06], [l[0][0], l[0][1], z - .06], col, { pat: 'metal' }); } for (let z = 158; z < 182; z += 6) B.rod([a, b - .25, z], [c, d - .25, z], .1, IR, { n: 4 }); }
  // doors, pushed back as far as they go
  for (const q of [-1, 1]) { B.box(cx + q * (w / 2 - 3), 0, z1 + .1, 6, h, .3, COD, { pat: 'metal' }); B.solid(cx + q * (w / 2 - 3) - 3, 0, z1 - .1, cx + q * (w / 2 - 3) + 3, h, z1 + .3); } B.box(cx, h - .1, z1 + .1, w, .3, .6, IR); words(B, t, cx, h + 2.1, z1 + .28, 0, .2, WH, w - 10, { emi: .8 }); words(B, t2, cx, h + .75, z1 + .28, 0, .09, 0xffb050, w - 8, { emi: 1 });
  C.light(cx - 6, 5, 176, 0xffd0a0, 1.8, 13); C.light(cx + 5, 5, 163, 0xc8dcff, 1.7, 13); for (const [x, z] of [[cx - 6, 176], [cx + 5, 163], [cx + 6, 176]]) { B.cyl(x, 8.6, z, .5, .4, IR, { n: 10, taper: .4 }); B.box(x, 8.5, z, .6, .08, .6, 0xffe8c0, { emi: 2 }); B.rod([x, 9, z], [x, 10.6, z], .03, K, { n: 3 }); }
};
piece('x', shed(104, 134, 0x5a6a7a, 'HANGAR 2', 'IL N’Y A RIEN SOUS LE DRAP')); piece('x', shed(141, 171, 0x4a6a7a, 'ENTRETIEN DU CIEL', 'ATTENTION AU BLEU'));
// ---- where the weather's kept
piece('x', (C, W, B) => {
  for (const [x, z, t, c] of [[186, 163, 'CUMULUS', 0xe8e4dc], [201, 172, 'CIRRUS', 0xdce4ec], [186, 183, 'NIMBUS', 0xb8b8c8]]) { B.cyl(x, 0, z, 5.4, 9, c, { n: 24, pat: 'metal' }); B.cyl(x, 8.95, z, 5.7, .1, 0x8a8790, { n: 24 }); B.box(x, 9.05, z, 6, .3, 6, c, { pat: 'metal' }); B.box(x, 9.35, z, 4, .4, 4, c, { pat: 'metal' }); for (const y of [2.8, 8.6]) B.cyl(x, y, z, 5.46, .3, OR, { n: 24, open: 1 }); for (const [a, b] of [[5.3, 2.2], [4.6, 3.6], [3.4, 4.7]]) for (const q of [0, 1]) B.solid(x - (q ? b : a), 0, z - (q ? a : b), x + (q ? b : a), 9.05, z + (q ? a : b)); B.solid(x - 3, 9, z - 3, x + 3, 9.35, z + 3); B.solid(x - 2, 9, z - 2, x + 2, 9.75, z + 2); for (const [a, b] of [[4.9, 2.2], [2.2, 4.9]]) for (let i = -1; i < 2; i += 2) B.rod([x + i * a, 9.05, z + i * b], [x + i * a, 9.95, z + i * b], .04, OR, { n: 4 }); for (const r of [-Q, 0]) words(B, t, x + Math.sin(r) * 5.5, 6, z + Math.cos(r) * 5.5, r, .16, 0x4a4a5a, 7, { emi: 0, th: .1 }); }
  P.pipe(B, [[191.4, .7, 163], [196, .7, 163], [196, .7, 183], [191.4, .7, 183]], .22, 0x8a8e98); B.blob(196, .9, 172, .9, .9, .9, OR, { e: .7 }); B.solid(195.6, 0, 163, 196.4, .95, 183); C.lad(180.6, 183, -Q, 0, 9.2, { into: 1.6, col: Y }); C.lamp(178, 173, Q, { y: 0, col: 0xbfd8ff }); C.light(193, 3, 176, 0xffb060, 1.6, 9);
});
// ================= the runway's edges
piece('x', (C, W, B) => {
  // white when it's yours, red when it isn't. air2.js says which
  const row = (c, e) => still(W, b => { for (let x = -92; x <= 172; x += 12) for (const z of [214.2, 235.8]) b.cyl(x, 0, z, .15, .3, c, { n: 6, taper: .6, emi: e }); }, { ns: 1 }); A.lw = row(0xd8e8ff, 1.6); A.lr = row(0xff3020, 1.8); A.lr.visible = false;
  for (const [m, c, c2] of [[A.lw, 0xffe9c4, 0xf4f6ff], [A.lr, 0xff3020, 0xff3020]]) { const l = []; for (let x = -92; x <= 172; x += 12) for (const z of [214.2, 235.8]) l.push([x, .4, z, c, 2.2]); for (let x = -58; x < 146; x += 13) l.push([x - 4.2, .06, 225, c2, .9]); beads(W, l, 1, m); }
  { const l = []; for (let i = 0; i < 9; i++) l.push([-93.2, .34, 217 + i * 2, 0x40ff80, 1.5], [173.2, .34, 217 + i * 2, 0x40ff80, 1.5]); for (let x = -60; x < 172; x += 10) for (const z of [199.4, 209.6]) l.push([x, .34, z, 0x3a6aff, 1.3]); for (let x = -90; x < 170; x += 8) l.push([x, .05, 204.5, 0x40ff90, .6]); for (let i = 2; i < 6; i++) for (const z of [221.5, 225, 228.5]) l.push([174 + i * 7, 1.36 + i * .1, z, 0xfff2d8, 2.2, 1 - i / 6]); for (let i = 0; i < 4; i++) l.push([128.6 + i * 1.6, .36, 212.6, 0xff3020, 1.3]); beads(W, l, 1.4); }
  still(W, b => { for (let i = 0; i < 9; i++) { const z = 217 + i * 2; b.cyl(-93.2, 0, z, .15, .26, 0x40ff80, { n: 6, taper: .6, emi: 1.4 }); b.cyl(173.2, 0, z, .15, .26, 0x40ff80, { n: 6, taper: .6, emi: 1.4 }); } for (let x = -60; x < 172; x += 10) for (const z of [199.4, 209.6]) b.cyl(x, 0, z, .11, .26, 0x3a6aff, { n: 5, taper: .6, emi: 1.4 }); for (let i = 2; i < 6; i++) { const x = 174 + i * 7; for (const z of [221.5, 225, 228.5]) { b.box(x, 0, z, .1, 1.2 + i * .1, .1, IR); b.box(x, 1.2 + i * .1, z, .5, .18, .3, 0xfff2d8, { emi: 3 }); } } }, { ns: 1 });
  // four lamps that tell you you're too low. You're always too low
  for (let i = 0; i < 4; i++) { B.box(128 + i * 1.6, 0, 212.6, .9, .7, .7, OR); B.box(128.46 + i * 1.6, .2, 212.6, .04, .3, .5, 0xff3020, { emi: 2.6 }); }
  for (const x of [-60, 10, 80, 150]) C.light(x, 1.6, 214.6, 0xbfd4ff, 1.5, 11);
});
piece('x', (C, W, B) => {
  const F = 0x565c68, run = (b, x0, z0, x1, z1) => { const l = hyp(x1 - x0, z1 - z0), n = Math.round(l / 3.6), al = z0 === z1; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; b.box(x, 0, z, .09, 2.7, .09, F, { no: 'd' }); b.rod([x, 2.7, z], [x + (al ? 0 : .3), 3, z + (al ? -.3 : 0)], .03, F, { n: 3 }); } wires(W, x0, z0, x1, z1, (b, x0, z0, x1, z1, l) => { for (let k = 0; k < 8; k++) b.box((x0 + x1) / 2, .15 + k * .36, (z0 + z1) / 2, al ? l : .025, .025, al ? .025 : l, F, { no: al ? 'ew' : 'ns' }); for (const k of [2.8, 2.95]) b.box((x0 + x1) / 2 + (al ? 0 : .2), k, (z0 + z1) / 2 - (al ? .2 : 0), al ? l : .02, .02, al ? .02 : l, 0x8a92a0); }); };
  still(W, b => { run(b, -97.4, 238.4, -43.5, 238.4); run(b, -36.5, 238.4, 58.5, 238.4); run(b, 65.5, 238.4, 215.4, 238.4); run(b, -97.4, 128, -97.4, 176); run(b, -97.4, 180, -97.4, 238.4); run(b, 215.4, 151, 215.4, 208); run(b, 215.4, 216, 215.4, 238.4); run(b, 118, 150.2, 215.4, 150.2); }, { ns: 1 });
  B.solid(-98, 0, 238.3, -43.5, 3, 238.6); B.solid(-36.5, 0, 238.3, 58.5, 3, 238.6); B.solid(65.5, 0, 238.3, 216, 3, 238.6); B.solid(-97.5, 0, 128, -97.3, 3, 176); B.solid(-97.5, 0, 180, -97.3, 3, 238.4); B.solid(215.3, 0, 151, 215.6, 9, 208); B.solid(215.3, 0, 216, 215.6, 9, 238.4); B.solid(118, 0, 150.1, 215.4, 9, 150.3);
  for (const [x, z, r, t] of [[-97.3, 184, Q, 'PAS D’ENTRÉE'], [-30, 238.2, PI, 'IL N’Y A RIEN PAR LÀ'], [76, 238.2, PI, 'NE REGARDEZ PAS NON PLUS'], [160, 238.2, PI, 'ON A VÉRIFIÉ']]) { B.push(x, 1.7, z, r); B.box(0, -.4, 0, 3.4, .9, .05, Y, { emi: .2 }); B.text(t, 0, .06, .05, Math.min(.06, 3.1 / B.measure(t)), K, INK); B.pop(); }
});
// all the glass there is
RH.piece('air', (C, W) => { const v = []; for (const [ax, az, bx, bz, y0, y1] of PN) v.push(ax, y0, az, bx, y0, bz, bx, y1, bz, ax, y0, az, bx, y1, bz, ax, y1, az); PN.length = 0; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0x86a8d8, transparent: true, opacity: .016, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor })); m.userData.still = 1; W.root.add(m); });
// ================= round the ends, where nobody was meant to look
const rust = (B, x, y, z, q, w, h, c) => { const X = x + q * .012; q > 0 ? B.quad([X, y - h, z + w * .2], [X, y - h, z - w * .2], [X, y, z - w / 2], [X, y, z + w / 2], c) : B.quad([X, y - h, z - w * .2], [X, y - h, z + w * .2], [X, y, z + w / 2], [X, y, z - w / 2], c); };
// a wall with a life. x: its face, q: the way it looks. Everything's flat against it or solid
const side = (B, C, x, q, l) => { const r = q * Q, zs = l.z;
  // the stripes from inside come out here and carry on, and then they stop
  for (const [y, h, c] of [[6.5, .7, OR], [7.25, .45, Y], [7.75, .28, 0x8a4a2a]]) B.box(x + q * .02, y, (zs[0] + zs[1]) / 2, .05, h, zs[1] - zs[0], c, { no: 'nsud' });
  B.box(x + q * .05, 0, 137.5, .1, .5, 23, 0x4a4450, { pat: 'conc' }); for (const z of l.win || []) { B.box(x + q * .04, 3.6, z, .1, 1.5, 2.3, MUL); B.box(x + q * .1, 3.7, z, .02, 1.3, 2.06, 0xffa848, { emi: .75, no: 'nsud' }); for (const k of [-.36, .36]) B.box(x + q * .12, 3.7, z + k, .03, 1.3, .06, MUL); B.box(x + q * .14, 3.46, z, .26, .1, 2.5, COD); rust(B, x, 3.46, z + .8, q, .5, 1.5, 0x7a7078); }
  for (const z of l.pipe || []) { B.rod([x + q * .16, 0, z], [x + q * .16, 9.2, z], .1, 0x5a5e6a, { n: 6 }); for (const y of [1.6, 4.4, 7.4]) B.box(x + q * .12, y, z, .24, .1, .32, IR); rust(B, x, 1.6, z + .3, q, .4, 1.4, 0x7a5a48); }
  for (const [z, y] of l.vent || []) { B.box(x + q * .08, y, z, .16, .9, 1.4, IR); for (let i = 0; i < 5; i++) B.box(x + q * .17, y + .1 + i * .15, z, .05, .08, 1.24, 0x8a8e98); rust(B, x, y, z, q, 1.3, 1.9, 0x837884); }
  if (l.t) words(B, l.t[0], x + q * .04, l.t[3] || 5.2, l.t[1], r, l.t[2], l.t[4] || 0xb0603a, 0, { emi: .14, th: .02, top: 1 }); if (l.u) words(B, l.u[0], x + q * .04, l.u[3], l.u[1], r, l.u[2], 0x5a4a4a, 0, INK); };
piece('y', (C, W, B) => {
  // the west one. It's where the staff come to be somewhere else
  const x = -64.4; side(B, C, x, -1, { z: [126, 149], win: [130.6, 143.6], pipe: [127.2, 140.4, 148.2], vent: [[133.6, 3.7], [146.4, 3.8]], t: ['TOUJOURS LÀ', 137.5, .17, 5.7], u: ['À BIENTÔT', 137.5, .07, 3.5] });
  B.box(x - .06, 0, 137.6, .14, 2.5, 1.7, MUL); B.box(x - .14, .04, 137.6, .06, 2.36, 1.4, 0x7a3a2a, { pat: 'metal' }); B.box(x - .2, 1.05, 137.1, .08, .1, .3, 0xd8c070); words(B, 'PERSONNEL. CHUT', x - .18, 1.9, 137.6, -Q, .042, WH, 1.2); B.box(x - .5, 2.9, 137.6, 1, .1, 2.4, OR); B.box(x - .3, 2.78, 137.6, .3, .1, .7, 0xffe0b0, { emi: 2 }); C.light(x - 1.6, 2.6, 137.4, 0xffb060, 2, 10);
  // a bench, a bucket of sand, and the last cigarette in New Avalon
  C.bench(x - .75, 134.6, -Q); C.bench(x - .75, 141.2, -Q); B.cyl(x - .7, 0, 139.4, .24, .55, 0xb03a2a, { n: 10, solid: 1 }); B.cyl(x - .7, .55, 139.4, .22, .02, 0xd8c8a0, { n: 10 }); B.rod([x - .66, .56, 139.4], [x - .6, .72, 139.44], .02, WH, { n: 4 }); words(B, 'TOUT LE MONDE A ARRÊTÉ', x - .03, 2.5, 141.2, -Q, .04, 0x5a4a4a, 0, INK);
  for (let i = 0; i < 3; i++) { B.box(x - .62, 0, 128.8 + i * 1.05, .85, 1.25, .9, [0x3a6a5a, 0x3a4a6a, 0x3a6a5a][i], { pat: 'metal' }); B.box(x - .64, 1.25, 128.8 + i * 1.05, .92, .08, .96, K); } B.solid(x - 1.05, 0, 128.35, x - .1, 1.3, 131.35); trolley(B, x - 1, 145.2, 0, 6);
});
piece('y', (C, W, B) => {
  // and the one with the stairs on. x 56.4
  const x = 56.4; side(B, C, x, 1, { z: [126, 149], win: [145.6], pipe: [126.6, 143.4], vent: [[129.4, 3.7], [147.6, 1.6]], t: ['À QUI LE TOUR', 132.6, .17, 5.6] });
  // where the bags come out that nobody's told about
  B.box(x + .5, 1.5, 129.4, 1, .12, 1.9, 0x8a8e98, { pat: 'metal' }); B.push(x + 1.5, .9, 129.4, 0, 1, 0, -.72); B.box(0, 0, 0, 1.9, .08, 1.7, 0x9aa0aa, { pat: 'metal' }); for (const q of [-1, 1]) B.box(0, .05, q * .86, 1.9, .24, .06, OR); B.pop(); B.box(x + .1, 1.6, 129.4, .12, 1.2, 1.8, K); for (let i = 0; i < 7; i++) B.box(x + .2, 1.62, 128.7 + i * .23, .04, 1.1, .2, 0x2a2c34); for (let i = 0; i < 15; i++) { const a = rnd(i * 3.7), b = rnd(i * 8.1); bag(B, x + 2.5 + a * 1.5, i > 9 ? .42 : 0, 128.1 + b * 2.8, a * 6, i); } B.solid(x + .1, 0, 128.3, x + 2.2, 1.5, 130.5); B.solid(x + 2.2, 0, 127.8, x + 4.2, .8, 131.2); words(B, 'PAS À VOUS', x + .05, 3.1, 129.4, Q, .07, 0x5a4a4a, 0, INK); C.light(x + 2.6, 3, 131, 0xffc080, 1.8, 9);
  // boxes the size of a room. One of them's got a light on
  for (const [X, y, Z, r, c, t] of [[67.4, 0, 131.4, 0, 0x2a5a78, 'LIGNE NULLE PART'], [67.8, 2.5, 131.3, .06, 0xb0503a, 'CE CÔTÉ EN HAUT'], [66.6, 0, 134.6, -.05, 0x6a6a4a, 'VIDE (207)']]) { B.push(X, y, Z, r); B.box(0, 0, 0, 6.2, 2.5, 2.4, c, { pat: 'metal' }); B.solid(-3.1, 0, -1.2, 3.1, 2.5, 1.2); for (let i = 0; i < 7; i++) for (const q of [-1, 1]) B.box(-2.7 + i * .9, .12, q * 1.22, .16, 2.26, .05, c, { no: 'ud' }); for (const q of [-1, 1]) { B.push(0, 0, 0, q > 0 ? 0 : PI); B.text(t, 0, 1.6, 1.26, .1, WH, { emi: .1, th: .02, top: 1 }); B.pop(); } if (!y && Z > 133) { B.box(3.11, .9, 0, .04, .8, .9, 0xffc060, { emi: 1.3 }); B.box(3.14, .9, 0, .04, .8, .07, K); B.box(3.14, 1.26, 0, .04, .07, .9, K); } B.pop(); }
  B.push(62.6, 0, 142.6, .4); for (let i = 0; i < 2; i++) { B.box(0, i * .5, 0, 1.6, .14, 1.4, 0x9a7a4a, { pat: 'plank' }); B.box(0, i * .5 + .14, 0, 1.3, .36, 1.1, 0xa8a090, { pat: 'paper' }); } B.solid(-.8, 0, -.7, .8, 1.02, .7); B.pop(); B.push(66, .62, 146.4, .5, 1, Q); B.cyl(0, -.4, 0, .62, .1, 0x9a7a4a, { n: 14 }); B.cyl(0, -.3, 0, .32, .6, 0xc05a30, { n: 12 }); B.cyl(0, .3, 0, .62, .1, 0x9a7a4a, { n: 14 }); B.pop(); B.solid(65.4, 0, 145.8, 66.6, 1.24, 147);
  C.lamp(72.6, 129, -Q, { y: 0, col: 0xffb870 });
});
piece('y', (C, W) => { still(W, B => { // somebody started painting a way through and then thought about it
  for (let i = 0; i < 8; i++) mark(B, 60.6, 127.5 + i * 2.7, .3, 1.5, 0xf2c230, .02); for (let i = 0; i < 6; i++) { B.push(70 + i * 1.1, .02, 150.6, 0); B.quad([-.25, 0, .9], [.25, 0, .9], [.75, 0, -.9], [.25, 0, -.9], 0xf2c230, { emi: .12 }); B.pop(); }
  for (const [t, x, s] of [['LAISSER LIBRE', 62.4, .13], ['DE QUOI', 64.2, .08]]) { B.push(x, .022, 137.6, -Q); B.push(0, 0, 0, 0, 1, -Q); B.text(t, 0, 0, 0, s, 0xf2c230, { emi: .12, th: .004, top: 1 }); B.pop(); B.pop(); }
  // the roof says hello to whoever's up there. It can be read from about two hundred metres
  for (const [t, z, s] of [['BONJOUR 207', 144, .36], ['LE THÉ EST PRÊT', 140.6, .15]]) { B.push(4, 9.418, z, PI); B.push(0, 0, 0, 0, 1, -Q); B.text(t, 0, 0, 0, s, WH, { emi: .16, th: .004, top: 1 }); B.pop(); B.pop(); }
}, {}); });
// ================= the roof. People live up here. You can tell by the washing
piece('y', (C, W, B) => {
  const y = 9.4; C.level && C.level(0);
  // boards to walk on, and little lamps so you don't walk off
  for (let x = -60; x < 54; x += 3) B.box(x + 1.5, y, 133.6, 2.9, .06, 1.3, x % 2 ? 0x6a5040 : 0x74584a, { pat: 'plank' }); for (let x = -56; x < 56; x += 14) for (const z of [132.7, 134.5]) { B.cyl(x, y, z, .05, .34, IR, { n: 5 }); B.blob(x, y + .4, z, .15, .13, .15, 0xffc070, { e: 1, emi: 2, u: 6, v: 4 }); }
  // the breath of the building: long tin tubes with corners in
  for (const [x0, x1, z] of [[-58, -36, 145.6], [22, 46, 146.6]]) { B.box((x0 + x1) / 2, y + .3, z, x1 - x0, .8, .9, 0x8a909c, { pat: 'metal' }); B.solid(x0, y, z - .45, x1, y + 1.1, z + .45); for (let x = x0 + 1.5; x < x1; x += 4) { B.box(x, y, z, .16, .34, .8, IR); B.box(x + 1.4, y + .27, z, .12, .86, .96, 0x6a707c); } B.push(x1 - .5, y + 1.1, z); B.cyl(0, 0, 0, .5, .5, 0x8a909c, { n: 10 }); B.cyl(0, .5, 0, .72, .26, 0x6a707c, { n: 10, taper: .4 }); B.pop(); }
  // somewhere to keep the rain
  { const x = -14, z = 145.4; for (const a of [-1, 1]) for (const b of [-1, 1]) B.rod([x + a * 1.3, y, z + b * 1.3], [x + a * 1.05, y + 1.8, z + b * 1.05], .09, IR, { n: 5 }); B.solid(x - 1.5, y, z - 1.5, x + 1.5, y + 1.8, z + 1.5); B.cyl(x, y + 1.8, z, 1.8, 2.3, 0x7a5a40, { n: 16, pat: 'plank' }); B.cyl(x, y + 4.1, z, 1.9, .9, 0x4a4e58, { n: 16, taper: .1 }); for (const h of [2.2, 3.5]) B.cyl(x, y + h, z, 1.83, .08, IR, { n: 16, open: 1 }); for (const r of [0, PI, Q]) words(B, 'DE L’EAU, EN GROS', x + Math.sin(r) * 1.85, y + 2.9, z + Math.cos(r) * 1.85, r, .06, WH, 2.4, INK); }
  // ears
  for (const [x, z, r, s] of [[-27, 145.8, .4, 1], [-23.4, 146.6, -.5, .7], [-30.4, 146.8, .1, .6]]) { B.push(x, y, z, r, s); B.cyl(0, 0, 0, .12, 1.4, IR, { n: 6 }); B.push(0, 1.7, .1, 0, 1, Q - .7); B.cyl(0, 0, 0, .5, .34, 0xd8d0c8, { n: 14, taper: 2.5 }); B.cyl(0, .3, 0, 1.16, .06, 0xb8b0b0, { n: 14 }); B.rod([0, .3, 0], [0, 1.2, 0], .04, K, { n: 4 }); B.blob(0, 1.2, 0, .16, .16, .16, 0xff3a2a, { e: 1, emi: 1.8, u: 6, v: 4 }); B.pop(); B.pop(); B.solid(x - .5 * s, y, z - .5 * s, x + .5 * s, y + 1.9 * s, z + .5 * s); B.round(x, y + .9 * s, z, 1.12 * s, 1.9 * s); }
});
piece('y', (C, W, B) => {
  const y = 9.4;
  // a hut, a line, two chairs and a rug. The rug's got a view
  const X = 33, Z = 141; B.box(X, y, Z, 3.6, 2.4, 2.8, 0x3a5a5a, { pat: 'plank' }); B.solid(X - 1.8, y, Z - 1.4, X + 1.8, y + 2.4, Z + 1.4); B.box(X, y + 2.4, Z, 4, .14, 3.3, IR); B.box(X + 1.82, y, Z, .06, 2, .95, 0x7a3a2a, { pat: 'plank' }); B.box(X - .2, y + 1, Z - 1.42, 1.5, .9, .05, 0xffb860, { emi: 1.3 }); for (const q of [-.2, .55, -.95]) B.box(X + q, y + 1, Z - 1.45, .06, .9, .04, WH); B.box(X - .2, y + .9, Z - 1.55, 1.8, .1, .3, 0x7a5a40); for (let i = 0; i < 4; i++) B.blob(X - .8 + i * .4, y + 1.12, Z - 1.56, .24, .28, .2, [0x4a8a4a, 0x5a9a4a][i % 2], { e: 1, u: 6, v: 4 }); words(B, 'MON REPOS', X - .2, y + 2.01, Z - 1.44, PI, .045, WH, 0);
  B.box(39, y, 138.6, 4.6, .03, 3, 0x8a3a3a, { pat: 'carpet' }); B.box(39, y + .03, 138.6, 3.6, .02, 2.1, 0xc88a4a, { pat: 'carpet' }); for (const [x, r] of [[38, PI + .15], [40.2, PI - .2]]) { B.push(x, y + .04, 138.9, r); for (const q of [-1, 1]) { B.rod([q * .32, 0, .42], [q * .32, .95, -.4], .03, 0x9a7a4a, { n: 4 }); B.rod([q * .32, 0, -.4], [q * .32, .48, .42], .03, 0x9a7a4a, { n: 4 }); } B.push(0, .3, -.02, 0, 1, -.84); for (let i = 0; i < 4; i++) B.box(-.24 + i * .16, -.42, 0, .16, .95, .03, i % 2 ? WH : OR); B.pop(); B.solid(-.34, 0, -.4, .34, .5, .42); B.pop(); }
  B.box(39.1, y + .05, 138.7, .5, .4, .5, 0x9a7a4a, { pat: 'plank' }); DAY.cup(B, 39, y + .45, 138.7); DAY.cup(B, 39.2, y + .45, 138.8, OR); B.cyl(39.1, y + .45, 138.55, .06, .3, 0x2f7a5a, { n: 8 });
  // what's on the line. It's all uniforms. None of them are from here
  for (const x of [43.4, 52.6]) { B.cyl(x, y, 146, .06, 2.3, 0x9a7a4a, { n: 6 }); B.box(x, y + 2.2, 146, .1, .1, 1, 0x9a7a4a); } B.rod([43.4, y + 2.24, 146], [52.6, y + 2.18, 146], .015, WH, { n: 3 }); for (let i = 0; i < 6; i++) { const x = 44.5 + i * 1.4, c = [0x2a5fb0, WH, 0xe8a030, 0x2a2f3a, 0xd05a6a, WH][i]; B.box(x, y + 1.36, 146, .7, .84, .04, c, { pat: 'carpet' }); for (const q of [-1, 1]) { B.push(x + q * .42, y + 2.12, 146, 0, 1, 0, q * .4); B.box(0, -.62, 0, .2, .62, .04, c, { pat: 'carpet' }); B.pop(); } }
  // a long brass eye on three legs
  B.push(44.6, y, 136.4, 2.4); for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3; B.rod([Math.sin(a) * .45, 0, Math.cos(a) * .45], [0, 1.2, 0], .035, 0x9a7a4a, { n: 4 }); } B.rod([0, 1.24, -.4], [0, 1.44, .75], .09, 0xd8a840, { n: 8 }); B.blob(0, 1.45, .79, .16, .16, .03, 0x9fd8ff, { e: 1, emi: .8 }); B.solid(-.24, 0, -.24, .24, 1.4, .24); B.pop();
  C.light(X, y + 2.2, Z - 2.6, 0xffb060, 2, 10); C.light(40, y + 2, 136.6, 0xffc080, 1.4, 8); C.light(-20, y + 2.6, 143.4, 0xffb060, 1.6, 11);
  B.rod([X - 1.8, y + 2.7, Z - 1.6], [43.4, y + 2.5, 139], .015, K, { n: 3 }); for (let i = 0; i < 8; i++) { const k = (i + .5) / 8; B.blob(lerp(X - 1.8, 43.4, k), y + 2.62 - .2 * k - Math.sin(k * PI) * .4, lerp(Z - 1.6, 139, k), .13, .17, .13, [0xffc060, 0xff7a4a, 0x7fe0c0][i % 3], { e: 1, emi: 2, u: 6, v: 4 }); } B.cyl(43.4, y, 139, .05, 2.5, IR, { n: 5 });
});
// ================= the far end, where the concrete was just concrete
piece('y', (C, W, B) => {
  // the fence that stops the wind. It's got dents in it from this side
  for (let i = 0; i < 9; i++) { const z = 209.9 - i * 1.5; B.push(177.6, 0, z, 0, 1, 0, .24); B.box(0, .1, 0, .12, 2.7, 1.44, i % 2 ? WH : 0xd8432e, { pat: 'metal' }); B.pop(); B.rod([179, 0, z], [177.2, 2.2, z], .06, IR, { n: 4 }); } B.solid(176.9, 0, 197.1, 178, 2.6, 210.7); for (const z of [198, 204, 210]) B.blob(177, 2.95, z, .24, .24, .24, 0xff3a2a, { e: 1, emi: 2.4, u: 6, v: 4 });
  // yellow boards that tell you which way it is. They're not sure
  const brd = (x, z, r, a, b) => { B.push(x, 0, z, r); for (const q of [-.9, .9]) B.box(q, 0, 0, .1, .5, .1, IR); B.box(0, .45, 0, 2.9, .95, .24, K); for (const k of [0, PI]) { B.push(0, 0, 0, k); B.box(-.75, .54, .13, 1.2, .76, .03, 0x1a1a20); B.text(a, -.75, .78, .16, .085, Y, { emi: 1.2 }); B.box(.62, .54, .13, 1.5, .76, .03, Y, { emi: .6 }); B.text(b, .62, .8, .16, Math.min(.07, 1.35 / B.measure(b)), K, INK); B.pop(); } B.solid(-1.45, 0, -.14, 1.45, 1.4, .14); B.pop(); };
  brd(56, 211.6, 0, 'A', 'B  →'); brd(-34, 211.6, 0, 'B', '←  A'); brd(120, 211.6, 0, 'C', 'VOIR B'); brd(160, 197.4, 0, 'Z', 'PARDON'); brd(4, 197.4, 0, 'A', 'OU B'); for (let i = 0; i < 5; i++) { const x = -62 + i * 48; B.box(x, 0, 237.2, 1.3, 1.2, .3, K); B.text(String(5 - i), x, .3, 237.37, .1, Y, { emi: 1 }); B.push(x, 0, 237.2, PI); B.text(String(5 - i), 0, .3, .17, .1, Y, { emi: 1 }); B.pop(); B.solid(x - .65, 0, 237, x + .65, 1.2, 237.4); }
  // the milk lorry. It's for the clouds
  B.push(151, 0, 192.4, Q - .12); B.box(0, .6, -.8, 2.1, .3, 6.6, IR); B.push(0, 1.95, -1.3, 0, 1, Q); B.cyl(0, -2.6, 0, 1.08, 5.2, 0xe8e4dc, { n: 16 }); for (const k of [-2.4, 0, 2.3]) B.cyl(0, k, 0, 1.11, .16, OR, { n: 16 }); B.pop(); B.box(0, .6, 2.7, 2.1, 1.9, 1.6, OR); B.box(0, 1.5, 2.8, 2.14, .8, 1.2, 0x1a2430); B.box(0, 1.5, 3.51, 1.8, .8, .04, 0x1a2430); for (const s of [-1, 1]) { B.box(s * .7, .75, 3.52, .3, .2, .05, 0xfff2c0, { emi: 1.5 }); for (const z of [-3, -1.8, 2.5]) { B.push(s * .95, .5, z, 0, 1, 0, Q); B.cyl(0, -.15, 0, .5, .3, K, { n: 12 }); B.pop(); } B.push(s * 1.1, 0, 0, s * Q); B.text('NUAGE', 1.3, 2, .02, .13, 0x4a4a5a, { emi: .1, th: .02 }); B.text('DEMI-ÉCRÉMÉ', 1.3, 1.62, .02, .05, 0x4a4a5a, { emi: .1, th: .02 }); B.pop(); } B.solid(-1.1, 0, -4, 1.1, 3, 3.6); B.pop();
  // little ones, asleep under a sheet
  for (const [x, z, r] of [[128, 192.6, .5], [138, 193, .3], [166, 192.4, -.3]]) { B.push(x, 0, z, r); hex(B, [[-.7, .9, 2.4], [.7, .9, 2.4], [.7, .9, -3.4], [-.7, .9, -3.4], [-.45, 1.9, 1.7], [.45, 1.9, 1.7], [.12, 1.7, -3.6], [-.12, 1.7, -3.6]], 0x8a8a9a); B.box(0, 1.9, .5, 8.6, .16, 1.3, 0x9a9aa8, { pat: 'carpet' }); B.box(0, 1.5, -3.4, 2.6, .1, .7, 0x9a9aa8); hex(B, [[-.06, 1.7, -2.9], [.06, 1.7, -2.9], [.06, 1.7, -3.7], [-.06, 1.7, -3.7], [-.04, 2.7, -3.3], [.04, 2.7, -3.3], [.04, 2.7, -3.8], [-.04, 2.7, -3.8]], OR); B.box(0, .5, 2.5, .12, 1.5, .06, IR); for (const q of [-1, 1]) { B.rod([q * .5, 1, .6], [q * .9, .3, .6], .05, IR, { n: 4 }); B.push(q * .95, .26, .6, 0, 1, 0, Q); B.cyl(0, -.07, 0, .26, .14, K, { n: 10 }); B.pop(); B.rod([q * 3.6, 1.9, .5], [q * 3.6, 0, .5], .02, WH, { n: 3 }); } B.solid(-.7, 0, -3.6, .7, 1.9, 2.5); B.pop(); }
  C.light(146, 3, 190, 0xffc080, 1.8, 12); C.lamp(134, 189.6, 0, { y: 0, col: 0xffc080 }); C.lamp(172, 196, -Q, { y: 0, col: 0xbfd8ff });
});
// what's on his desk. Every light's for something. He's forgotten which
piece('t', (C, W, B) => {
  const X = 80, y = 22.78, cs = [0xff5a3a, 0x7fffb0, 0xffc050, 0x6ab0ff];
  for (let i = 0; i < 7; i++) { const x = X - 3.6 + i * 1.07; B.box(x, 22.14, 138.41, .92, .5, .03, 0x55665f, { pat: 'metal' }); for (let k = 0; k < 4; k++) B.box(x - .3 + k * .2, 22.42, 138.44, .1, .1, .03, cs[(i * 3 + k) % 4], { emi: (i + k) % 3 ? .3 : 1.3 }); for (let k = 0; k < 2; k++) B.box(x - .2 + k * .4, 22.22, 138.44, .26, .05, .03, K); }
  for (let i = 0; i < 4; i++) { const z = 138.6 + i * 1.16; B.box(83.785, 22.14, z, .03, .5, .95, 0x55665f, { pat: 'metal' }); for (let k = 0; k < 4; k++) B.box(83.76, 22.42, z - .3 + k * .2, .03, .1, .1, cs[(i + k * 3) % 4], { emi: (i + k) % 2 ? .3 : 1.3 }); }
  for (let i = 0; i < 3; i++) { B.box(X - 2.9 + i * 1.7, y, 138.2, .62, .03, .22, 0xd8d0c0); for (let k = 0; k < 6; k++) B.box(X - 3.14 + i * 1.7 + k * .1, y + .03, 138.2, .07, .02, .16, k % 5 ? 0x8a8070 : OR); }
  // two telephones. The red one's never rung. He dusts it
  for (const [x, c] of [[X + 2.7, 0xb82a2a], [X + 3.15, 0x2a2c34]]) { B.box(x, y, 138.1, .26, .1, .24, c, { taper: .8 }); B.box(x, y + .13, 138.1, .34, .06, .08, c); }
  for (const [x, z, r] of [[84.3, 139.2, .2], [84.4, 140.9, -.3]]) { B.push(x, y + .012, z, r); B.box(0, 0, 0, .5, .01, .7, WH); for (let i = 0; i < 5; i++) B.box(-.02, .012, -.24 + i * .11, .34, .004, .02, 0x7a8a9a); B.pop(); }
  // the arrivals, on a rail, in little wooden slots. There's only the one
  B.push(76.2, 23.2, 143.98, PI); B.box(0, 0, 0, 1.7, 1.3, .06, 0x4a3428, { pat: 'plank' }); for (let i = 0; i < 6; i++) { B.box(0, .1 + i * .19, .04, 1.5, .02, .05, 0x8a6a48); if (i > 3) B.box(i - 4.5, .13 + i * .19, .05, .62, .13, .02, i > 4 ? OR : WH); } B.text('ARRIVÉS', -.38, 1.18, .045, .032, WH); B.text('207', .5, 1.1, .075, .026, K, INK); B.pop();
  B.push(75.1, 22, 143.4, .5); B.box(0, 0, 0, .6, .5, .5, 0x7a5a40, { pat: 'plank' }); B.cyl(0, .5, 0, .13, .22, 0xc8ccd4, { n: 10, taper: .8 }); B.rod([.1, .56, 0], [.24, .7, 0], .025, 0xc8ccd4, { n: 4 }); B.pop();
});
})();
