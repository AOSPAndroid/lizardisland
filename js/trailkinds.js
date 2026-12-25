// What's round a bit of evidence: somebody was here first. Every one's got a light on it you can see from the end of the road.
//   RH.KINDS.name = { t: 'why you'd go', l: the colour of the light, h: how high it is, f(B, c) }     drawn at nought, facing +z, with a wall behind it
(() => {
const { rnd } = RH, PI = Math.PI, K = 0x17151c, WH = 0xf5ecd9, Y = 0xf2c230, IR = 0x20242c, R = 0xe02418, WD = 0x8a5a34;
const bulbs = (B, a, b, n, sag, cs) => { let p = a; for (let i = 1; i <= n; i++) { const u = i / n, q = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]; B.rod(p, q, .012, K, { n: 3 }); if (i < n) B.blob(q[0], q[1] - .07, q[2], .1, .12, .1, cs[i % cs.length], { e: 1, emi: 2.6, u: 6, v: 4 }); p = q; } };
const paper = (B, x, y, z, w, h, c, r = 0) => { B.push(x, y, z, 0, 1, 0, r); B.box(0, 0, 0, w, h, .015, c); B.box(0, h - .03, .012, .05, .05, .02, R); B.pop(); };
const glim = (B, x, y, z, c, s = .16) => B.blob(x, y, z, s, s * 1.2, s, c, { e: 1, emi: 3, u: 7, v: 5 });
RH.KINDS = {
  // candles, flowers, and a picture of somebody with no face
  shrine: { t: 'Somebody’s been lighting candles.', l: 0xffa040, h: 1.5, f(B) {
    for (const [x, y, w, h, d, c] of [[-1.15, 0, .8, .62, .6, 0x9a7044], [-1.1, .62, .6, .5, .5, 0x7a5434], [1.15, 0, .8, .5, .6, 0x8a6440], [0, 0, 1.5, .9, .4, 0x6a4a34]]) B.box(x, y, -.55, w, h, d, c, { pat: 'plank' });
    B.box(0, .9, -.6, 1.1, 1.3, .06, 0x5a3a24); B.box(0, .98, -.56, .94, 1.14, .02, 0xe8dcc0); B.blob(0, 1.55, -.55, .4, .52, .03, 0x3a3444, { e: 1 }); B.box(0, 1.02, -.54, .6, .32, .02, 0x3a3444, { taper: .7 });
    for (let i = 0; i < 17; i++) { const x = i < 6 ? -1.4 + i * .12 : i < 11 ? .88 + (i - 6) * .13 : -1 + (i - 11) * .4, y = i < 6 ? (i % 2 ? 1.12 : .62) : i < 11 ? .5 : 0, z = i < 11 ? -.42 + (i % 3) * .1 : .42 + (i % 2) * .16, h = .1 + rnd(i * 3) * .2; B.cyl(x, y, z, .04, h, [WH, 0xd05a4a, WH][i % 3], { n: 7 }); B.blob(x, y + h + .05, z, .05, .11, .05, 0xffd070, { e: 1, emi: 3.4, u: 6, v: 4 }); }
    for (let i = 0; i < 7; i++) B.blob(-1.3 + i * .07, .2 + (i % 2) * .1, .16, .16, .16, .16, [0xe0506a, 0xf0a0b0, WH][i % 3], { e: 1, u: 6, v: 4 });
  } },
  stall: { t: 'There’s a stall, and nobody on it.', l: 0xffd890, h: 2, f(B, c) {
    for (const x of [-1.5, 1.5]) for (const z of [-.75, .7]) B.box(x, 0, z, .08, 2.5 - (z > 0 ? .3 : 0), .08, WD); for (let i = 0; i < 8; i++) { const x = -1.8 + i * .45; B.quad([x, 2.12, .95], [x + .45, 2.12, .95], [x + .45, 2.62, -.85], [x, 2.62, -.85], i % 2 ? c : WH); B.box(x + .225, 1.9, .95, .45, .24, .02, i % 2 ? c : WH, { taper: .8 }); }
    B.box(0, 0, -.62, 3, .9, .5, 0x7a5434, { pat: 'plank' }); for (let i = 0; i < 9; i++) B.blob(-1.25 + i * .31, .98 + (i % 2) * .05, -.62, .24, .22, .24, [0xe0803a, 0xc8502a, 0x7aa04a][i % 3], { e: 1, u: 7, v: 5 }); bulbs(B, [-1.5, 2.1, .95], [1.5, 2.1, .95], 8, .12, [0xffe0a0, 0xffc070]);
    // only just gone: a crate of fruit out front, the till open, a coat on the post, a stool on its side, and a sign
    B.push(-1.16, 0, .62, .2); B.box(0, 0, 0, .74, .34, .5, 0x9a7044, { pat: 'plank' }); for (let i = 0; i < 12; i++) B.blob(-.26 + (i % 4) * .175, .38 + (i > 7 ? .1 : 0), -.15 + (Math.floor(i / 4) % 3) * .15, .2, .19, .2, [0xf08a30, 0xe8702a, 0xf0a040][i % 3], { e: 1, emi: .12, u: 7, v: 5 }); B.pop(); for (const [x, z] of [[-.3, 1.2], [-.62, 1.42], [-.05, 1.62]]) B.blob(x, .1, z, .2, .19, .2, 0xf08a30, { e: 1, emi: .12, u: 7, v: 5 });
    B.push(.5, 0, .98, -.12); for (const q of [-.3, .3]) B.box(q, 0, 0, .05, 1.16, .05, WD); B.box(0, .52, .03, .82, .66, .04, 0x232a2e); B.box(0, .56, .055, .74, .58, .01, 0x2f3a3c); B.text('BACK AT', 0, .94, .065, .024, WH, { emi: .5, th: .01, top: 1 }); B.text('2:08', 0, .66, .065, .046, Y, { emi: .9, th: .01, top: 1 }); B.pop();
    B.push(1.52, 1.2, .82); B.box(0, -.75, 0, .5, 1.1, .16, 0x3a5a8a, { taper: .62 }); B.box(-.24, -.55, .03, .14, .74, .14, 0x34507c, { taper: .8 }); B.box(.24, -.55, .03, .14, .74, .14, 0x34507c, { taper: .8 }); B.blob(0, .5, .02, .46, .16, .4, 0xb0503a, { e: .9 }); B.pop();
    B.box(.62, .9, -.5, .44, .2, .32, 0x4a7a6a); B.box(.62, 1.1, -.62, .44, .26, .05, 0x4a7a6a); B.cyl(.1, .9, -.46, .075, .15, WH, { n: 9 }); B.blob(.1, 1.22, -.46, .1, .34, .08, 0xe8ecf4, { e: 1, emi: .5, u: 6, v: 4 });
  } },
  tent: { t: 'There’s a light on in a tent.', l: 0xff9a40, h: 1.9, f(B, c) {
    const q = (a, b, d, e, col, o) => { B.quad(a, b, d, e, col, o); B.quad(b, a, e, d, col, o); }; for (const s of [-1, 1]) { q([s * 1.95, 0, .35], [s * 1.95, 0, -.85], [0, 2.55, -.85], [0, 2.5, .2], c, { emi: .22 }); q([s * 1.95, 0, .36], [s * 1.2, 0, .5], [s * .5, 1.75, .27], [s * .55, 1.8, .24], WH, { emi: .16 }); B.rod([s * 1.98, 0, .37], [-s * .1, 2.66, .2], .035, WD, { n: 5 }); B.rod([s * 1, 1.28, .3], [s * 2.35, 0, .95], .012, WH, { n: 3 }); B.cyl(s * 2.35, 0, .95, .03, .16, WD, { n: 5 }); }
    B.quad([-1.85, .02, -.84], [1.85, .02, -.84], [.02, 2.5, -.84], [-.02, 2.5, -.84], 0xffb060, { emi: .55 }); B.box(0, 0, -.25, 3.5, .03, 1.1, 0x4a4060);
    B.blob(-1, .16, -.2, .9, .3, .5, 0x3a5a4a, { e: .7 }); B.blob(1.05, .1, .1, .5, .2, .4, 0x4a4060, { e: .7 }); B.cyl(.95, .2, .1, .09, .2, 0xffc060, { n: 8, emi: 2.6 }); B.cyl(.95, .4, .1, .11, .05, K, { n: 8 }); B.rod([0, 2.5, .1], [0, 2.16, .1], .01, K, { n: 3 }); glim(B, 0, 2, .1, 0xffb050, .2);
  } },
  // somebody else's wall
  wall: { t: 'Somebody’s been sticking things on a wall.', l: 0xffe0b0, h: 2, f(B) {
    B.box(0, .7, -.72, 3.6, 2.1, .06, 0x5a4634, { pat: 'plank' }); const p = []; for (let i = 0; i < 15; i++) { const x = -1.6 + (i % 5) * .78 + (rnd(i) - .5) * .3, y = .84 + Math.floor(i / 5) * .62 + (rnd(i * 7) - .5) * .14; p.push([x, y + .36, -.64]); paper(B, x, y, -.67 + i * .001, .36 + rnd(i * 3) * .16, .42, [0xf0e6cc, 0xe8d8b0, WH, 0xc8d8d8, 0xf0c8a0][i % 5], (rnd(i * 5) - .5) * .24); if (i % 2) B.box(x, y + .1, -.65, .22, .18, .01, [0x3a4a6a, 0x6a3a3a, 0x3a5a4a][i % 3]); }
    B.rod([-1.3, 3.2, -.7], [-.2, 2.95, .1], .025, IR); B.cyl(-.2, 2.72, .1, .2, .2, IR, { n: 9, taper: .4 }); glim(B, -.2, 2.7, .1, 0xfff0c0);
  } },
  tellys: { t: 'There’s a pile of televisions, and they’re all on.', l: 0x80b8ff, h: 1.6, f(B) {
    for (const [x, y, w, h, c, s, r] of [[-1.2, 0, 1, .8, 0x6a4a34, 0x9ac8ff, .2], [1.2, 0, 1.1, .86, 0x4a4450, 0x7ab0ff, -.2], [-1.05, .8, .8, .66, 0x8a8478, 0xc0e0ff, .1], [1.15, .86, .84, .7, 0x7a3a34, 0x8ac0f0, -.12], [-1.12, 1.46, .7, .56, 0x3a4a5a, 0x6aa0ff, .3], [1.2, 1.56, .66, .54, 0x8a6a44, 0xb0d8ff, -.3]]) { B.push(x, y, -.45, r); B.box(0, 0, 0, w, h, .6, c); B.box(-.06, .1, .31, w * .72, h * .74, .02, s, { emi: 1.8 }); for (let i = 0; i < 3; i++) B.box(-.06, .14 + i * h * .22, .325, w * .7, .03, .005, 0x2a4a7a); B.cyl(w * .41, h * .55, .31, .03, .03, Y, { n: 6 }); B.pop(); }
    for (const [a, b] of [[1.2, .5]]) B.rod([a, 2.05, -.45], [a + b, 2.7, -.5], .012, 0xb8bcc8, { n: 3 }); for (const s of [-1, 1]) B.rod([s * 1.2, .03, .1], [s * .3, .03, .5], .02, K, { n: 4 });
  } },
  watch: { t: 'Somebody’s been keeping a lookout.', l: 0xffc070, h: 2.1, f(B, c) {
    B.rod([1.05, 0, -.35], [1.05, 2.5, -.35], .035, WD); for (let i = 0; i < 8; i++) { const a = i * PI / 4, b = a + PI / 4; B.quad([1.05 + Math.sin(a) * 1.25, 2.2, -.35 + Math.cos(a) * 1.05], [1.05 + Math.sin(b) * 1.25, 2.2, -.35 + Math.cos(b) * 1.05], [1.05, 2.72, -.35], [1.05, 2.72, -.35], i % 2 ? c : WH); }
    B.push(1.15, 0, -.3, -.5); B.box(0, .45, 0, .56, .06, .5, c); B.box(0, .5, -.25, .56, .6, .05, c); for (const x of [-.24, .24]) { B.rod([x, 0, .24], [x, .5, -.2], .02, IR); B.rod([x, 0, -.24], [x, .5, .2], .02, IR); } B.pop();
    for (let i = 0; i < 3; i++) { const a = i * 2.1; B.rod([-1.2 + Math.sin(a) * .4, 0, -.2 + Math.cos(a) * .4], [-1.2, 1.15, -.2], .025, WD); } B.push(-1.2, 1.2, -.2, .5, 1, -.7); B.cyl(0, -.35, 0, .07, .5, 0xb8923a, { n: 9 }); B.cyl(0, .1, 0, .1, .6, 0xb8923a, { n: 9 }); B.pop(); B.cyl(.6, 0, .35, .07, .3, 0x3a6a5a, { n: 8 }); glim(B, 1.05, 2.05, -.35, 0xffd080);
  } },
  grow: { t: 'Something’s growing under a pink light.', l: 0xff70c0, h: 1.8, f(B) {
    for (const x of [-1.6, 1.6]) for (const z of [-.75, .4]) B.box(x, 0, z, .07, 2.3, .07, 0xe8e4d8); for (const z of [-.75, .4]) B.box(0, 2.25, z, 3.27, .07, .07, 0xe8e4d8); for (const x of [-1.6, 0, 1.6]) B.box(x, 2.25, -.17, .07, .07, 1.2, 0xe8e4d8); B.box(0, 2.1, -.3, 2.6, .07, .12, 0xff80d0, { emi: 2.8 });
    for (let i = 0; i < 8; i++) { const x = i < 4 ? -1.45 + i * .2 : .85 + (i - 4) * .2, z = -.5 + (i % 2) * .35, h = .5 + rnd(i * 3) * .7; B.cyl(x, 0, z, .16, .26, 0xb0603a, { n: 8, taper: 1.25 }); B.rod([x, .2, z], [x + (rnd(i) - .5) * .2, h, z], .02, 0x3a6a3a, { n: 4 }); for (let k = 0; k < 4; k++) { const a = k * 1.6 + i; B.blob(x + Math.sin(a) * .13, h * (.5 + k * .16), z + Math.cos(a) * .13, .3, .12, .2, [0x4a9a5a, 0x3a7a6a, 0x7a5a9a][(i + k) % 3], { e: 1, u: 6, v: 4 }); } }
  } },
  here: { t: 'There’s an arrow, all lit up, pointing at nothing.', l: 0xffa060, h: 2.6, f(B, c) {
    // a painted flat, like the front of a sideshow, with a bit of carpet and a rope: stand here
    for (let i = 0; i < 13; i++) B.box(-2.88 + i * .48, 0, -.86, .48, 3.1, .08, i % 2 ? 0xe8c890 : c, { emi: .1 }); B.box(0, 3.1, -.84, 6.5, .3, .16, 0x7a3a2a); B.box(0, 0, -.8, 6.3, .24, .1, 0x7a3a2a); for (const x of [-1.72, 1.72]) { B.box(x, .55, -.79, 1.1, 1.9, .04, 0x3a2a5a); B.box(x, .62, -.765, .98, 1.76, .02, 0xf0d8a0); B.blob(x, 1.72, -.75, .46, .56, .04, 0x3a2a5a, { e: .9 }); B.box(x, .8, -.75, .62, .5, .02, 0x3a2a5a, { taper: .5 }); B.text(x < 0 ? 'LAST ONE' : 'NEXT ONE', x, .665, -.715, .014, 0x3a2a5a, { th: .01, top: 0 }); } for (const x of [-3.2, 3.2]) { B.box(x, 0, -.8, .2, 3.5, .2, 0x7a3a2a); B.blob(x, 3.64, -.8, .28, .3, .28, 0xffd070, { e: 1, emi: 1.6, u: 8, v: 6 }); }
    for (let i = 0; i < 14; i++) B.blob(-2.9 + i * .446, 3.25, -.72, .11, .12, .08, 0xffd070, { e: 1, emi: 2.2, u: 6, v: 4 }); B.box(0, 0, .5, 1.7, .025, 2.2, 0xa02c30); for (const x of [-.8, .8]) B.box(x, .025, .5, .06, .006, 2.2, Y);
    for (const x of [-1.15, 1.15]) for (const z of [.2, 1.5]) { B.cyl(x, 0, z, .16, .05, Y, { n: 10 }); B.cyl(x, .05, z, .035, .86, Y, { n: 7 }); B.blob(x, .96, z, .12, .12, .12, Y, { e: 1, u: 7, v: 5 }); } for (const x of [-1.15, 1.15]) { let p = [x, .86, .2]; for (let i = 1; i <= 6; i++) { const u = i / 6, q = [x, .86 - .28 * 4 * u * (1 - u), .2 + 1.3 * u]; B.rod(p, q, .03, 0x3a4a8a, { n: 5 }); p = q; } }
    for (const x of [-.62, .62]) B.rod([x, 0, -.72], [x, 3.9, -.72], .05, IR); B.push(0, 2.15, -.6, 0, 1, 0, 0); B.box(0, .9, 0, .8, 1.1, .14, 0xf2b430, { emi: .5 }); for (let i = 0; i < 10; i++) B.box(0, -.05 + i * .1, 0, .1 + i * .19, .1, .14, 0xf2b430, { emi: .5 });
    for (const [x, y] of [[-.3, 1.9], [0, 1.95], [.3, 1.9], [-.3, 1.55], [.3, 1.55], [-.3, 1.2], [.3, 1.2], [-.78, .88], [.78, .88], [-.55, .62], [.55, .62], [-.28, .34], [.28, .34], [0, .08]]) B.blob(x, y, .12, .12, .14, .1, 0xffd070, { e: 1, emi: .9, u: 6, v: 4 }); B.pop(); 
  } }
};
})();
