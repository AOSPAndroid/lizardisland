// Five front doors that didn't look like much, for what's behind them: the mast, the black box, the lodge, the hole and the owl.
// Each one's a single piece, and it's only there when you're near enough to see it, so nothing's added to any other street.
(() => {
const { rnd } = RH, C0 = RH.CITY, L = C0.land, V = C0.PV, PI = Math.PI, Q = PI / 2, K = 0x17151c, BK = 0x050508, WH = 0xf5ecd9, Y = 0xf2c230, IR = 0x20242c, GO = 0xc89a3a, WD = 0x6a4630, hyp = Math.hypot;
const fit = (B, t, x, y, z, w, s, c, e = 0) => B.text(t, x, y, z, Math.min(s, w / B.measure(t)), c, { emi: e, th: .01, top: 1 });
const put = (C, x, z, f, far = 44) => { const { W } = C, m = W.part(f); m.visible = false; m.userData.front = 1; W.tick(() => { m.visible = hyp(RH.me.x - x, RH.me.z - z) < far; }); return m; };

// the hill as it's drawn, in 2.25 m squares, for anything that has to lie flat on it
const G0 = (x, z) => { const s = 2.25, i = Math.floor((x + 97) / s), j = Math.floor((z + 118) / s), u = (x + 97) / s - i, v = (z + 118) / s - j, h = (a, b) => L(-97 + (i + a) * s, Math.min(-97, -118 + (j + b) * s)); return u + v > 1 ? h(1, 1) + (1 - u) * (h(0, 1) - h(1, 1)) + (1 - v) * (h(1, 0) - h(1, 1)) : h(0, 0) + u * (h(1, 0) - h(0, 0)) + v * (h(0, 1) - h(0, 0)); };
// the hut under the mast. There's weather in it
C0.D.push(function wavefront(C) {
  const { B, W } = C, x = 60, z = -104.4, y = L(60, -105.6) - .4, g = (a, b) => L(x + a, z + b); B.solid(x - 1.6, y, z, x - .95, y + 3, z + 1.3); B.solid(x + .95, y, z, x + 1.6, y + 3, z + 1.3); B.solid(x - 8.2, y - 4, z + 2.4, x - 5.8, g(-7, 3.6) + .5, z + 4.8); C.light(x, y + 1.3, z + 1.9, 0x5ac0e8, 1.7, 7, { flick: .25 });
  put(C, x, z, (b) => {
    b.push(x, y, z);
    for (const s of [-1, 1]) { b.box(s * 1.28, 0, .65, .66, 3, 1.3, 0x5a7a8a, { pat: 'metal' }); b.box(s * .93, 0, .66, .06, 2.7, 1.3, 0x1a2c40); b.box(s * 1.28, 0, 1.33, .74, 3.06, .08, 0xd04a3a); for (let i = 0; i < 4; i++) b.box(s * 1.28, .3 + i * .76, 1.375, .74, .34, .02, WH); } b.box(0, 2.7, .65, 3.3, .5, 1.42, 0xd04a3a); b.box(0, 2.76, 1.4, 3.2, .4, .03, K); fit(b, 'L’ONDE 9 ÉCOUTE AUSSI', 0, 3.06, 1.42, 2.9, .07, WH, 1.2);
    // the sea, and the other mast
    b.box(0, 0, .05, 1.86, 2.7, .04, 0x3a2a5a, { emi: .5 }); b.box(0, 1.35, .08, 1.86, .3, .02, 0xb05a78, { emi: .7 }); b.rod([.42, 1.1, .12], [.42, 2.42, .12], .022, 0xd03a2c, { n: 4 }); for (let i = 0; i < 4; i++) b.box(.42, 1.2 + i * .3, .13, .2 - i * .04, .03, .02, WH, { emi: .3 }); b.blob(.42, 2.46, .13, .13, .13, .06, 0xff3a2a, { e: 1, emi: 3 }); b.blob(.42, 1.12, .12, .7, .2, .06, 0x24404a, { e: 1 });
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) b.blob(-.76 + i * .38 + (j % 2) * .1, 1.12 - j * .22, .16 + j * .22, .46, .3, .3, [0x2a4a9a, 0x2a5ab0, 0x2f6ac0, 0x3a80cc, 0x5aa0dc][j], { e: .8, u: 6, v: 4, emi: .3 }); for (let i = 0; i < 6; i++) b.blob(-.75 + i * .3, .34 + rnd(i) * .1, 1.12, .3, .1, .14, WH, { e: 1, u: 5, v: 3, emi: .3 }); for (let i = 0; i < 9; i++) b.rod([-.8 + rnd(i) * 1.6, 2.6 - rnd(i * 3) * .5, .4], [-.86 + rnd(i) * 1.6, 2.3 - rnd(i * 3) * .5, .42], .008, 0xbfe0ff, { n: 3 });
    b.pop();
    // and it's coming out
    const cs = [0x3a78b8, 0x5aa0dc, 0x4a90d0, 0x7ab8e0, 0x3a80c4, 0x5aa0dc]; for (let i = 0; i < 6; i++) { const a = -.86 + i * .287, c = a + .287, o = (i % 2) * .05, F = (u, v, t) => [x + u, t, z + v], b0 = g(a, 2.0) + .1, b1 = g(c, 2.0) + .1, t = y + .5; b.quad(F(a, 1.78 + o, (t + b0) / 2 + .25), F(c, 1.78 + o, (t + b1) / 2 + .25), F(c, 1.3 + o, t), F(a, 1.3 + o, t), cs[i], { wet: 1 }); b.quad(F(a * 1.1, 2.0 + o, b0 - .3), F(c * 1.1, 2.0 + o, b1 - .3), F(c, 1.78 + o, (t + b1) / 2 + .25), F(a, 1.78 + o, (t + b0) / 2 + .25), cs[i], { wet: 1 }); b.blob(x + a * 1.15 + .14, b0 + .02, z + 2.12 + o, .4, .26, .36, WH, { e: 1, u: 6, v: 4 }); }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const u = s * (1.15 + i * .3), v = 1.25 + i * .22; b.blob(x + u, g(u, v) + .3 - i * .1, z + v, 1.1 - i * .2, 1.3 - i * .3, 1, i % 2 ? 0x6a6478 : 0x55506a, { e: .6, u: 6, v: 4 }); }
    { const mid = v => Math.sin(v * 1.1) * .35, wd = v => .85 + Math.sin(v * 2.3) * .18 - Math.max(0, v - 5) * .28; for (let i = 0; i < 24; i++) { const v = 2.0 + i * .24, q = v + .25; for (let e = -2; e < 2; e++) { const P = (k, t) => { const u = mid(t) + k / 2 * wd(t); return [x + u, G0(x + u, z + t) + .05, z + t]; }; b.quad(P(e, q), P(e + 1, q), P(e + 1, v), P(e, v), Math.abs(e + .5) > 1 ? 0x7ab8e0 : i % 4 ? 0x3a78b8 : 0x4a8cc8, { wet: 1 }); } } }
    for (const [u, v, c] of [[.9, 2.6, 0xe8703a], [-1.2, 3.4, 0xe8703a], [.5, 5, 0xf0c060]]) for (let i = 0; i < 5; i++) { const a = i * 1.257, h = g(u, v) + .06; b.rod([x + u, h, z + v], [x + u + Math.sin(a) * .22, h - .02, z + v + Math.cos(a) * .22], .05, c, { n: 4, taper: .3 }); }
    // somebody rowed here. It's a hill
    { const u = -7, v = 3.6, h = g(u, v); b.push(x + u, h - .05, z + v, .7, 1, .12, .1); b.box(0, .1, 0, 1.1, .1, 3, 0x7a4a30, { pat: 'plank' }); for (const s of [-1, 1]) { b.box(s * .6, .12, 0, .1, .55, 3, WH, { pat: 'plank' }); b.rod([s * .6, .7, .2], [s * 2, .05, 1.1], .04, 0xc89a60, { n: 5 }); } b.box(0, .12, -1.5, 1.24, .6, .1, 0xd04a3a); b.push(0, .12, 1.72, 0, 1, .5); b.box(0, 0, 0, 1.0, .6, .1, 0xd04a3a); b.pop(); b.box(0, .4, -.3, 1.14, .06, .3, 0xc89a60); b.pop(); }
    // the wires go in like roots
    for (let i = 0; i < 6; i++) { const a = -1.9 + i * .1, s = i % 2 ? 1 : -1, u = s * (1.7 + i * .16), v = .3 + i * .3, h = g(u, v); b.rod([x + s * 1.2, y + 3.1, z - .3 + i * .1], [x + u, h - .1, z + v], .04, [K, 0xd02c1c, 0x3f7a58][i % 3], { n: 4 }); } b.push(x + 1.0, y + 3.2, z + .8, .4, 1, -.25); b.cyl(0, .1, 0, .06, .5, IR, { n: 5 }); b.push(0, .6, 0, 0, 1, Q); b.cyl(0, 0, 0, .12, .8, 0xc8ccd4, { n: 12, taper: 4.6, open: 1 }); b.pop(); b.pop();
  }, 60);
});

// the black box. It's skirting board, if you're the right size
C0.D.push(function serverfront(C) {
  const { B } = C, x = 79, z = -6.45; for (const s of [-1, 1]) B.solid(x + s * 1.3 - .45, 0, z - .1, x + s * 1.3 + .45, 3, z + .5); C.light(x, 2.4, z + 2.4, 0xffc070, 1.0, 6);
  put(C, x, z, (b) => {
    b.push(x, V, z); const c = 0xf4efe4; b.box(0, 0, .02, 1.76, 2.7, .05, 0xd8803a, { emi: .55 });
    // through it: a chair, a table, a lamp, and a window with the city in
    b.box(.38, 1.1, .055, .74, 1.0, .02, 0x2a3a90, { emi: .5 }); for (let i = 0; i < 5; i++) b.box(.1 + i * .14, 1.1, .07, .11, .2 + rnd(i * 7) * .4, .01, K); b.box(.38, 1.1, .08, .03, 1.0, .01, c); b.box(-.5, 1.35, .08, .8, .07, .02, 0x2a1612); for (const u of [-.8, -.22]) b.box(u, 0, .08, .07, 1.35, .02, 0x2a1612); b.box(.52, 0, .09, .07, .95, .02, 0x4a1a1c); b.box(.2, 0, .09, .07, .95, .02, 0x4a1a1c); b.box(.36, .5, .09, .42, .06, .02, 0x4a1a1c); b.box(-.45, 1.42, .09, .05, .35, .02, GO); b.box(-.45, 1.7, .09, .36, .24, .02, 0x2a9a6a, { taper: .5, emi: 1.3 }); b.box(0, 0, .09, 1.76, .06, .3, 0x5a3020);
    for (const s of [-1, 1]) { b.box(s * 1.3, 0, .2, .84, 2.6, .4, c); b.box(s * .84, 1.75, .2, .24, .85, .4, c); b.box(s * 1.3, .1, .42, .84, .1, .04, 0xd0c8b8); } b.box(0, 2.35, .2, 1.8, .45, .4, c); b.box(0, 2.6, .22, 3.46, .24, .5, 0xe0d8c8); b.box(0, 2.42, .42, 3.44, .07, .06, 0xd0c8b8);
    for (let i = 0; i < 15; i++) { const a = i / 14 * PI; b.push(-Math.cos(a) * .86, 1.42 + Math.sin(a) * .95, .4, 0, 1, 0, a * 2 + i * 1.3); b.box(0, -.13, 0, .24, .26, .07, i % 2 ? 0xc8a070 : 0xb88a58, { taper: .4 }); b.pop(); } for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { b.push(s * .9, .2 + i * .34, .4, 0, 1, 0, s * (.6 + i)); b.box(0, 0, 0, .18, .22, .07, i % 2 ? 0xc8a070 : 0xb88a58, { taper: .4 }); b.pop(); }
    // what somebody's dropped. It'd do you a week
    for (const [u, v, w, k] of [[1.0, 1.2, .5, 0xd8a050], [1.35, .8, .3, 0xc88a3a], [-1.1, 1.0, .36, 0xd8a050], [-1.5, 1.35, .22, 0xc88a3a]]) b.blob(u, w * .3, v, w, w * .75, w * .85, k, { e: .4, u: 6, v: 4 });
    // a drawing pin, and what it's holding up. It's you, outside, just now
    b.push(-.95, 2.62, .5, 0, 1, -.06, .06); b.box(0, 0, 0, 1.15, 1.2, .02, WH); b.box(0, .24, .015, .99, .86, .01, 0x24305e, { emi: .25 }); b.box(0, .24, .025, .99, .26, .01, 0x55608a); b.box(0, .32, .035, .34, .44, .01, WH); b.box(0, .32, .042, .17, .3, .01, 0xffc878, { emi: .7 }); b.box(.02, .28, .05, .07, .17, .01, 0x2c3a54); b.blob(.02, .49, .055, .07, .08, .02, 0x4a2f22, { e: 1 }); b.box(.02, .42, .056, .08, .03, .01, Y); fit(b, 'À L’INSTANT', 0, .14, .02, .9, .05, K); b.push(0, 1.1, .02, 0, 1, Q); b.cyl(0, 0, 0, .1, .1, 0xd03a2c, { n: 12 }); b.cyl(0, .1, 0, .16, .05, 0xd03a2c, { n: 12 }); b.pop(); b.pop();
    b.pop();
  });
});

// the lodge. It's nicer than it needs to be, and it goes in further than it goes back
C0.D.push(function lobbyfront(C) {
  const { B } = C, x = 60, z = 7.85; C.light(x, 2.6, 5.4, 0x9affb0, 1.5, 7); for (const s of [-1, 1]) { B.solid(x + s * 1.95 - .14, 0, 3.86, x + s * 1.95 + .14, 4, 4.14); B.solid(x + s * 2.55 - .3, 0, 4.7, x + s * 2.55 + .3, 1.2, 5.3); }
  put(C, x, z, (b) => {
    const G = 0x0e5a3c, G2 = 0x1a7a50; b.push(x, V, z, PI);
    // a door, and in it a door, and in that
    let w = 2.7, h = 3.9, y = 0; for (let i = 0; i < 7; i++) { const d = .02 + i * .012; b.box(0, y, d, w, h, .02, i % 2 ? GO : G, { emi: i % 2 ? .5 : .25 }); w *= i % 2 ? .82 : .86; h *= i % 2 ? .8 : .88; y += h * (i % 2 ? .035 : 0); } b.box(0, y, .115, w, h * .96, .01, 0xf0b850, { emi: .45 }); b.box(0, y, .13, .22, .56, .01, 0x24324a, { taper: .7 }); b.blob(0, y + .68, .135, .22, .23, .02, 0x3a2418, { e: 1 }); b.box(0, y + .5, .14, .22, .08, .01, Y);
    for (const s of [-1, 1]) { b.box(s * 1.36, 0, .16, .16, 4.05, .32, GO); b.push(s * 1.3, 0, .3, -s * 1.15); b.box(-s * .55, 0, 0, 1.1, 3.6, .07, G2, { pat: 'plank' }); b.box(-s * .55, .5, .04, .7, 2.7, .02, GO); b.box(-s * .55, .6, .05, .56, 2.5, .02, 0x0a3a28, { wet: 1 }); b.blob(-s * .98, 1.6, .1, .12, .12, .12, GO, { e: 1 }); b.pop(); } b.box(0, 3.95, .16, 2.9, .2, .34, GO);
    // the canopy
    b.box(0, 4.0, 2.05, 4.5, .55, 3.9, G); b.box(0, 4.55, 2.05, 4.7, .1, 4.1, GO); b.box(0, 3.94, 2.05, 4.6, .08, 4.0, GO); for (let i = 0; i < 13; i++) b.blob(-2.1 + i * .35, 3.92, 3.98, .12, .12, .12, 0xffe9a8, { e: 1, u: 5, v: 4, emi: i % 3 ? 2.4 : .8 }); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) b.blob(s * 2.26, 3.92, .4 + i * .42, .12, .12, .12, 0xffe9a8, { e: 1, u: 5, v: 4, emi: i % 3 ? 2.4 : .8 }); fit(b, 'LA GRANDE LOGE', 0, 4.4, 4.02, 4.1, .11, 0xffe9a8, 1.4);
    for (const s of [-1, 1]) { b.cyl(s * 1.95, 0, 3.85, .08, 4, GO, { n: 8 }); b.cyl(s * 1.95, 0, 3.85, .2, .2, GO, { n: 10 }); b.cyl(s * 2.55, 0, 2.85, .28, .5, G2, { n: 10, taper: 1.2 }); for (let i = 0; i < 7; i++) b.rod([s * 2.55, .5, 2.85], [s * 2.55 + Math.sin(i * .9) * .6, 1.5 + rnd(i) * .5, 2.85 + Math.cos(i * .9) * .6], .06, 0x3a8a5a, { n: 4, taper: .2 }); }
    b.box(0, .005, 2.4, 1.7, .03, 4.6, 0x9a2f3a, { pat: 'carpet' }); for (const s of [-1, 1]) b.box(s * .8, .036, 2.4, .06, .004, 4.6, GO);
    // your name's up, both ways round
    b.push(-1.7, 0, 1.5, .7); b.cyl(0, 0, 0, .2, .06, GO, { n: 10 }); b.cyl(0, 0, 0, .03, 1.2, GO, { n: 6 }); b.push(0, 1.1, .02, 0, 1, -.2); b.box(0, 0, 0, .8, .6, .04, G); fit(b, 'RAVIS DE VOUS REVOIR', 0, .47, .025, .7, .035, 0xffe9a8, .8); fit(b, 'TOI, 1 NUIT', 0, .31, .025, .7, .028, WH, .5); fit(b, 'TOI, 1 NUIT', 0, .16, .025, .7, .028, 0x7ab898, .3); b.pop(); b.pop(); b.pop();
  });
});

// the hole. They've put a platform in, so you can see how much more of it there is
C0.D.push(function digfront(C) {
  const { B, W } = C, x = 72, z = 101; B.solid(78.6, 0, 94.4, 81.4, 1.1, 97.2); B.box(80, 1.1, 97.1, 2.8, 1, .06, 0xc89a60, { solid: 1 }); C.light(72, 1.2, 96.2, 0xffd890, 1.8, 8); W.door({ x: 80, y: 1.1, z: 95.9, r: 1.2, label: 'JETER UN ŒIL', fn: () => look(W) });
  B.solid(79.4, 0, 92.6, 80.6, .37, 94.5); B.solid(79.4, 0, 93.2, 80.6, .74, 94.5);
  for (let i = 0; i < 18; i++) { const a = PI + .42 + i / 17 * (PI * 2 - .84), X = x + Math.sin(a) * 7.5, Z = z + Math.cos(a) * 7.5; B.solid(X - .75, -.2, Z - .75, X + .75, .8, Z + .75); }
  put(C, x, z, (b) => {
    // terraces, all the way down. You're looking at the top four
    const c = [0xece6d6, 0x9a5a34, 0xd8cdb4, 0x7a4428, 0xa89a80, 0x3a2620, BK]; for (let i = 0; i < 7; i++) b.cyl(x, .026 + i * .006, z + i * .22, 6.7 - i * .62, .005, c[i], { n: 26 }); for (let i = 0; i < 3; i++) for (let j = 0; j < 14; j++) { const a = j / 14 * PI * 2 + i, r = 6.1 - i * 1.24; b.blob(x + Math.sin(a) * r, .1, z + i * .44 + Math.cos(a) * r, .13 - i * .03, .13 - i * .03, .13 - i * .03, 0xffd070, { e: 1, u: 4, v: 3, emi: 2.4 - i * .5 }); }
    for (let i = 0; i < 17; i++) { const a = .35 + i / 17 * 5.6 + PI, s = .8 + rnd(i) * .9; b.blob(x + Math.sin(a) * 8.1, .5, z + Math.cos(a) * 8.1, s * 1.5, s, s * 1.2, i % 3 ? 0xe4dfd2 : 0x9a5a34, { e: .8, u: 7, v: 5 }); }
    // and a bank round it, with a gap where the ladder is
    { const n = 24, P = (r, h, i) => { const a = PI + .28 + i / n * (PI * 2 - .56); return [x + Math.sin(a) * r, h, z + Math.cos(a) * r]; }; for (let i = 0; i < n; i++) for (const [r0, h0, r1, h1, c] of [[8.7, 0, 7.7, .82, 0x8a5a3a], [7.7, .82, 6.95, .82, 0xd8cdb4], [6.95, .82, 6.88, .56, 0x9a5a34], [6.88, .56, 6.8, .3, 0xece6d6], [6.8, .3, 6.7, .02, 0x7a4428]]) b.quad(P(r0, h0, i), P(r0, h0, i + 1), P(r1, h1, i + 1), P(r1, h1, i), c); for (const i of [0, n]) { const s = i ? 1 : -1, a = P(8.7, 0, i), c = P(7.7, .82, i), d = P(6.95, .82, i), e = P(6.7, .02, i); s > 0 ? b.quad(a, e, d, c, 0x9a5a34) : b.quad(e, a, c, d, 0x9a5a34); } }
    // the ladder
    for (const s of [-1, 1]) b.rod([x + s * .34, .02, 95.4], [x + s * .34, 1.9, 94.9], .06, Y); for (let i = 0; i < 6; i++) b.rod([x - .34, .2 + i * .3, 95.35 - i * .08], [x + .34, .2 + i * .3, 95.35 - i * .08], .04, Y, { n: 5 }); b.push(x + 1.6, 0, 94.2, PI - .3); b.cyl(0, 0, 0, .05, 1.5, WD, { n: 5 }); b.box(0, 1.15, .05, 1.7, .72, .05, WH); fit(b, 'JOURS DEPUIS LE FOND', 0, 1.72, .08, 1.55, .06, K); fit(b, '0', -.5, 1.54, .08, .2, .05, 0xb03020); fit(b, 'PAS TROUVÉ', .22, 1.52, .08, .8, .05, 0xb03020); b.pop();
    // the platform, and the thing you put a penny in
    b.push(80, 0, 95.8); b.box(0, 1.0, 0, 2.8, .1, 2.8, 0xc89a60, { pat: 'plank' }); for (const [u, v] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) b.cyl(u, 0, v, .08, 2, WD, { n: 6 }); for (const s of [-1, 1]) b.rod([s * 1.3, 2, -1.3], [s * 1.3, 2, 1.3], .05, Y); b.rod([-1.3, 2, 1.3], [1.3, 2, 1.3], .05, Y); for (let i = 0; i < 3; i++) b.box(0, 0, -1.6 - i * .5, 1.2, 1.1 - i * .37, .5, 0xb88a50, { pat: 'plank' }); b.cyl(-.7, 1.1, .8, .07, 1.0, 0x3a7a9a, { n: 8 }); b.push(-.7, 2.2, .85, -.7, 1, .4); for (const s of [-1, 1]) { b.push(s * .12, 0, -.25, 0, 1, Q); b.cyl(0, 0, 0, .1, .5, 0x3a7a9a, { n: 9, taper: 1.3 }); b.pop(); } b.pop(); b.pop(); b.push(80, 1.35, 94.38, PI); b.box(.0, .75, 0, 2.7, .4, .05, 0xe8a030); fit(b, 'BELVÉDÈRE', 0, 1.03, .035, 2.4, .1, K); b.pop();
    // a bucket on a rope, from a good way up
    b.rod([x, 5.2, z + .3], [x + 7.6, 6.4, z + 5], .1, 0xe8a030, { n: 5 }); b.rod([x + 7.6, 0, z + 5], [x + 7.6, 6.6, z + 5], .16, 0xe8a030, { n: 6 }); b.rod([x, 5.2, z + .3], [x - 1.4, 2.3, z - 2.4], .025, K, { n: 3 }); b.cyl(x - 1.4, 1.7, z - 2.4, .3, .6, 0x8a94a4, { n: 10, taper: 1.25 }); b.blob(x - 1.4, 2.3, z - 2.4, .6, .3, .6, 0xe4dfd2, { e: .8 });
  }, 60);
});
const look = (W) => RH.scene(async () => { RH.audio.fx('tick'); RH.shot = { pos: [77.8, 5.6, 95.6], look: [72, 0, 101.6], cut: true, k: .4, fov: 40 }; await RH.wait(1500); await RH.chat([['', 'Ça descend par paliers. Il y a des petites lumières sur les paliers.'], ['', 'Sur le quatrième, il y a une plateforme. Quelqu’un s’y tient et regarde en bas.'], ['YOU', 'Et on voit quoi, de là ?'], ['', 'La personne lève la tête.']]); });

// the owl's got a door in. It's for the regulars
C0.D.push(function grovefront(C) {
  const { B } = C, x = -120, z = -14, y = L(-117, z), h = (a, b) => L(a, b); C.light(-117.6, y + 1.2, z, 0xffb050, 2, 7, { flick: .15 }); for (const s of [-1, 1]) { const X = -112.6, Z = z + s * 3; B.solid(X - .5, h(X, Z) - 1, Z - .5, X + .5, h(X, Z) + 4, Z + .5); }
  put(C, x, z, (b) => {
    b.push(x + 1.42, y, z, Q); b.box(0, -.2, .01, 1.0, 1.2, .04, 0xe08a3a, { emi: .45 }); for (let i = 0; i < 4; i++) b.box(-.3 + i * .1, -.2, .04, .4, .3 - i * .07, .02, 0x3a1a10); b.blob(.18, .28, .05, .2, .26, .02, 0x3a1a10, { e: 1 }); for (const s of [-1, 1]) b.blob(.18 + s * .05, .32, .065, .05, .06, .01, 0xffe080, { e: 1, emi: 2 }); for (const s of [-1, 1]) b.box(s * .56, -.2, .08, .16, 1.32, .16, WD, { pat: 'plank' }); b.box(0, 1.0, .08, 1.3, .16, .18, WD, { pat: 'plank' }); b.push(-.5, -.2, .1, -1.9); b.box(.48, 0, 0, .96, 1.18, .06, 0xb03a2a, { pat: 'plank' }); b.blob(.84, .55, .06, .08, .08, .08, GO, { e: 1 }); b.pop(); fit(b, 'MEMBRES ET SOURIS', 0, 1.12, .18, 1.2, .04, 0xffe0a0, 1); b.box(0, -.28, .4, 1.1, .16, .6, 0x8a8494, { pat: 'conc' }); b.pop();
    // two trees that have been told to hold hands
    for (const s of [-1, 1]) { const X = -112.6, Z = z + s * 3, q = h(X, Z); b.cyl(X, q - .3, Z, .62, 3.4, 0x5a3e2e, { n: 8, taper: .7 }); b.rod([X, q + 2.8, Z], [X - .2, q + 5.2, Z - s * 1.3], .42, 0x5a3e2e, { n: 7, taper: .6 }); b.rod([X - .2, q + 5.1, Z - s * 1.2], [X, y + 5.55, z + s * .12], .26, 0x5a3e2e, { n: 6, taper: .6 }); for (let i = 0; i < 4; i++) b.rod([X + (s > 0 ? .13 : -.13), y + 5.72 - i * .11, z + s * .2], [X + (s > 0 ? .17 : -.17), y + 5.64 - i * .13, z - s * .34], .055, s > 0 ? 0x6a4a36 : 0x4e3426, { n: 4, taper: .5 }); for (let i = 0; i < 3; i++) b.rod([X, q + .3, Z], [X + Math.sin(i * 2.1 + s) * 1.3, q - .15, Z + Math.cos(i * 2.1 + s) * 1.3], .16, 0x5a3e2e, { n: 5, taper: .3 }); for (let i = 0; i < 4; i++) b.blob(X + rnd(i * 3 + s) - .5, q + 5.4 + rnd(i) * 1.4, Z + s * .4 - s * i * .5, 2.5, 1.5, 2.2, [0xd8782a, 0xc8502a, 0xe0a030, 0xb0402a][i], { e: .9, u: 7, v: 5, pat: 'leaf' });
      // and somebody's in, in each
      b.push(X + .52, q, Z, Q); b.box(0, .02, .06, .4, .66, .05, 0xb03a2a, { pat: 'plank' }); b.blob(.12, .36, .1, .05, .05, .05, GO, { e: 1 }); b.box(0, 1.1, .0, .3, .3, .06, 0xffc060, { emi: 1.8 }); b.box(0, 1.1, .035, .03, .3, .02, WD); b.box(0, .7, .1, .56, .05, .22, WD); b.pop(); }
    // lanterns, strung across
    let p = null; for (let i = 0; i <= 10; i++) { const u = i / 10, Z = z - 3 + u * 6, H = y + 4.3 - Math.sin(u * PI) * 1.0, n = [-112.2, H, Z]; if (p) b.rod(p, n, .018, K, { n: 3 }); if (i % 2) { b.box(-112.2, H - .34, Z, .2, .26, .2, 0xffb050, { emi: 2.2 }); b.box(-112.2, H - .08, Z, .26, .05, .26, K); } p = n; }
    // the path. They light up for you, or for something behind you
    for (let i = 0; i < 16; i++) { const X = -106.6 - Math.floor(i / 2) * 1.35, Z = z + (i % 2 ? 1 : -1) * (1.15 + rnd(i) * .3), q = h(X, Z), s = .8 + rnd(i * 3) * .7; b.cyl(X, q - .05, Z, .06 * s, .26 * s, WH, { n: 5 }); b.blob(X, q + .24 * s, Z, .36 * s, .24 * s, .36 * s, i % 3 ? 0xe05a30 : 0xffb050, { e: 1, u: 7, v: 4, emi: i % 3 ? .3 : 1.4 }); }
    // robes, on a rail, in the small sizes
    { const X = -114.6, Z = -18.4, q = h(X, Z); b.push(X, q, Z, .9); for (const s of [-1, 1]) b.rod([s * 1.1, -.1, 0], [s * 1.1, 1.9, 0], .05, WD); b.rod([-1.2, 1.85, 0], [1.2, 1.85, 0], .04, WD); for (let i = 0; i < 4; i++) { b.box(-.75 + i * .5, .7 + i * .16, 0, .42, 1.0 - i * .16, .2, [0x7a2a4a, 0x5a2a5a, 0x7a2a4a, 0x8a3a3a][i], { taper: .6 }); b.blob(-.75 + i * .5, 1.7, 0, .24, .2, .2, [0x7a2a4a, 0x5a2a5a, 0x7a2a4a, 0x8a3a3a][i], { e: 1, u: 5, v: 4 }); } b.box(0, 1.98, 0, 1.5, .3, .04, WH); fit(b, 'À RENDRE TIÈDE', 0, 2.17, .025, 1.4, .05, K); b.pop(); }
  }, 60);
});
})();
