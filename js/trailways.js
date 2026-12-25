// The other end of the hidden ways in (js/trailspots.js). You went behind a picture, so you come out of something; you went under a rug, so
// you come up through something. RH.go(place, 'hid') is stood in front of it, and it's a way back as well, whichever way you came.
//   RH.WAYIN.set = { at: [[x, y, z, r], ...], m: 'which mouth', say, back }    the nearest one to the front door that's got room for it is used
//   MOUTH.key = { up: it's in the floor, w, d: how big, c: the light in it, f(B): what stays put, lid: { p, ax, to, f(B) }: what opens }
(() => {
const T = THREE, { rnd, clamp } = RH, PI = Math.PI, Q = PI / 2, K = 0x17151c, BK = 0x050508, WH = 0xf5ecd9, Y = 0xf2c230, IR = 0x20242c, WD = 0x6a4630, GO = 0xc89a3a, hyp = Math.hypot, S = () => RH.S, fx = (n) => RH.audio.fx(n), N = { no: 'n' };
const fit = (B, t, x, y, z, w, s, c, e = 0) => B.text(t, x, y, z, Math.min(s, w / B.measure(t)), c, { emi: e, th: .01, top: 1 });
// a dark way through, with sides to it: w wide, h high, going back d
const dark = (B, w, h, d, c, y = 0) => { B.box(0, y, -d, w, h, .04, BK); for (const s of [-1, 1]) B.box(s * (w / 2 - .02), y, -d / 2, .04, h, d, c, { ao: .3 }); B.box(0, y + h - .04, -d / 2, w, .04, d, c); B.box(0, y, -d / 2, w, .03, d, BK); };
// the top of a ladder, coming up out of something
const rungs = (B, y, z, c = 0xb8a060, h = .75) => { for (const s of [-1, 1]) B.rod([s * .24, y, z], [s * .24, y + h, z - .1], .035, c); for (let i = 0; i < 3; i++) B.box(0, y + .12 + i * .24, z - .02 - i * .03, .46, .045, .045, c); };
const rim = (B, w, d, h, t, c, o) => { for (const s of [-1, 1]) { B.box(s * (w - t) / 2, 0, 0, t, h, d, c, o); B.box(0, 0, s * (d - t) / 2, w - t * 2, h, t, c, o); } B.box(0, 0, 0, w - t * 2, h * .5, d - t * 2, BK); };

const MOUTH = {
  // somebody's front room. The coals are very small, and they're street lamps
  fire: { bk: 1, w: 1.9, d: .8, c: 0xffa040, f(B) {
    for (const s of [-1, 1]) { B.box(s * .78, 0, -.35, .34, 1.62, .7, 0xe8dccc, { pat: 'slab' }); B.box(s * .78, 0, .03, .42, .16, .12, 0xc8b8a4); } B.box(0, 1.34, -.35, 1.3, .3, .7, 0xe8dccc, { pat: 'slab' }); B.box(0, 1.62, -.28, 2.2, .1, .86, 0xf5ecd9); B.box(0, .001, .3, 1.9, .05, .6, 0x3a4a50, { pat: 'tile' }); dark(B, 1.24, 1.34, .72, 0x3a2420);
    for (const s of [-.42, .42]) { B.cyl(s, 0, -.5, .02, .7, IR, { n: 5 }); B.rod([s, .68, -.5], [s * .7, .78, -.46], .016, IR); B.blob(s * .7, .75, -.44, .1, .07, .1, 0xffb050, { e: 1, emi: 2.6 }); B.box(s, 0, -.4, .26, .06, .4, 0x55505e); }
    B.box(-.62, 1.72, -.3, .28, .36, .18, 0x5a3426); B.box(-.62, 1.78, -.2, .2, .2, .02, WH); B.box(-.62, 1.87, -.185, .014, .08, .006, K); for (const x of [.3, .62]) { B.box(x, 1.72, -.3, .2, .26, .04, GO); B.box(x, 1.75, -.275, .15, .2, .01, 0x3a4a5a); B.blob(x, 1.84, -.265, .06, .08, .01, 0xe0b898, { e: 1 }); }
  } },
  duct: { up: 1, w: 1.5, d: 1.5, c: 0xff6a4a, f(B) {
    B.box(0, -1.4, 0, 1.8, 1.45, 1.8, 0x7a7398, { pat: 'conc' }); B.push(0, .05, 0); rim(B, 1.5, 1.5, .3, .16, 0x9a5230, { pat: 'metal' }); rungs(B, .1, -.4, 0xd04a3a); for (let i = 0; i < 5; i++) B.rod([-.5 + i * .11, .1, .3], [-.62 + i * .06, .34 + i * .02, .86 + i * .05], .035, [0xd02c1c, K, 0x3f7a58, K, 0xf0c23a][i]);
    for (let i = 0; i < 26; i++) { const a = i * 2.4; B.rod([Math.sin(a) * .6, .3, Math.cos(a) * .6], [Math.sin(a) * .84, .1 + rnd(i) * .2, Math.cos(a) * .84], .009, i % 3 ? 0x4a2f22 : 0xa86a3a, { n: 3 }); } B.pop();
  }, lid: { p: [0, .35, -.7], ax: 'x', to: -1.9, f(B) { B.box(0, 0, .7, 1.4, .06, 1.4, 0xb0683c, { pat: 'metal' }); B.push(0, .07, .7, 0, 1, -Q); fit(B, 'DO NOT LISTEN', 0, .1, 0, 1.1, .05, WH); B.pop(); } } },
  plat: { up: 1, w: 1.5, d: 1.5, c: 0xffd890, f(B) {
    rim(B, 1.5, 1.5, .28, .13, 0x1f7350, { pat: 'tile' }); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { B.box(-.62 + i * .25, .281, s * .685, .12, .006, .12, i % 2 ? K : Y); B.box(s * .685, .281, -.62 + i * .25, .12, .006, .12, i % 2 ? K : Y); } rungs(B, .1, -.45);
    for (const s of [-1, 1]) B.cyl(s * .86, 0, .86, .035, 1.05, 0xe0b04a, { n: 6 }); B.rod([-.86, .95, .86], [-.2, .72, .9], .02, 0xb01208); B.rod([.86, .95, .86], [.2, .6, .9], .02, 0xb01208);
    B.push(1.1, 0, -.5, -.3); B.cyl(0, 0, 0, .04, 1.5, IR, { n: 6 }); B.box(0, 1.35, 0, .9, .42, .06, WH); fit(B, 'PLATFORM 0', 0, 1.7, .04, .8, .04, K); fit(B, 'MIND YOUR HEAD', 0, 1.52, .04, .76, .03, 0xb01208); B.pop();
  }, lid: { p: [0, .28, -.72], ax: 'x', to: -1.85, f(B) { B.box(0, 0, .72, 1.44, .05, 1.44, 0xf4e4b8, { pat: 'tile' }); for (const s of [-.5, .5]) B.box(s, .05, 1.1, .16, .03, .04, 0xe0b04a); } } },
  cubi: { bk: 1, w: 1.7, d: 1.3, c: 0xff9ac8, f(B) {
    dark(B, 1.5, 2.3, 1.2, 0xf0b494); for (const s of [-1, 1]) B.box(s * .8, 0, -.6, .12, 2.5, 1.3, 0x46bdb0, { pat: 'plank' }); B.box(0, 2.3, -.6, 1.7, .5, 1.36, 0x2b8c88); fit(B, 'ONE AT A TIME', 0, 2.68, .1, 1.5, .06, 0xffe0f0, 1.4); B.rod([-.74, 2.22, -.04], [.74, 2.22, -.04], .025, 0xc9a050);
    for (const x of [-.44, .44]) { for (const s of [-1, 1]) B.rod([x, 1.92, -.6], [x + s * .17, 1.8, -.6], .014, IR); B.box(x, 1.1, -.62, .34, .72, .06, 0x24305e, { taper: .8 }); B.box(x, 1.62, -.58, .14, .22, .05, Y); } for (const s of [-1, 1]) B.box(s * .13, .03, .2, .13, .09, .3, WH);
  }, lid: { p: [-.72, 0, -.04], ax: 's', to: .24, f(B) { for (let i = 0; i < 12; i++) B.box(.06 + i * .12, .16, i % 2 ? .025 : -.02, .126, 2.04, .03, i % 2 ? 0xc8453c : 0xa83a34); } } },
  // it's a trunk, and it's stood on its end, and it's got your number on
  trunk: { w: 1.7, d: .95, c: 0xffb050, f(B) {
    dark(B, 1.34, 2.02, .8, 0x9a3a4a); for (const s of [-1, 1]) B.box(s * .72, 0, -.42, .12, 2.14, .9, 0x5a3426, { pat: 'plank' }); B.box(0, 2.02, -.42, 1.56, .14, .9, 0x5a3426); for (const y of [.02, 1.0, 1.96]) for (const s of [-1, 1]) B.box(s * .73, y, .0, .18, .16, .1, GO); B.rod([-.62, 1.86, -.4], [.62, 1.86, -.4], .02, GO);
    for (const [x, c] of [[-.45, 0x2f4a6a], [-.32, 0x24305e], [.46, Y]]) B.box(x, 1.0, -.45, .09, .82, .4, c, { taper: .8 }); B.push(.86, 1.15, .1, .5, 1, 0, -.12); B.box(0, 0, 0, .34, .56, .02, WH); fit(B, '207', 0, .47, .016, .28, .06, K); fit(B, 'THIS WAY UP', 0, .2, .016, .28, .02, 0xb03020); B.pop();
  }, lid: { p: [-.7, 0, .03], ax: 'y', to: -2.0, f(B) { B.box(.7, 0, .06, 1.44, 2.14, .14, 0x6a3f2c, { pat: 'plank' }); for (const y of [.5, 1.5]) B.box(.7, y, .135, 1.46, .1, .02, 0x3a2418); for (const [x, y] of [[.06, .02], [1.34, .02], [.06, 1.98], [1.34, 1.98]]) B.box(x, y, .1, .16, .16, .09, GO); for (const [x, y, c, r] of [[.5, 1.72, 0x3a7a8a, .2], [.95, 1.2, 0xc0503a, -.15], [.42, .9, Y, -.3]]) { B.push(x, y, .14, 0, 1, 0, r); B.box(0, -.12, 0, .34, .24, .008, c); B.pop(); } } } },
  // it's most of a filing cabinet
  files: { bk: 1, w: 1.7, d: .95, c: 0x9affc0, f(B) {
    const c = 0x7c876a; for (const s of [-1, 1]) B.box(s * .58, 0, -.45, .5, 2.5, .9, c, { pat: 'metal' }); B.box(0, 1.72, -.45, .68, .78, .9, c, { pat: 'metal' }); dark(B, .68, 1.72, .85, 0x4a5240);
    for (const [x, t] of [[-.58, 'AK'], [.58, 'OZ']]) for (let i = 0; i < 4; i++) { B.box(x, .06 + i * .61, .02, .44, .55, .04, 0x8a9678); B.box(x, .36 + i * .61, .05, .2, .11, .01, WH); B.box(x, .22 + i * .61, .055, .16, .035, .03, IR); fit(B, t[i % 2] + (i + 1), x, .455 + i * .61, .057, .16, .02, K); }
    B.box(0, 1.78, .02, .62, .64, .04, 0x8a9678); B.box(0, 2.1, .05, .42, .16, .01, WH); fit(B, 'LATER', 0, 2.24, .057, .36, .03, 0xb03020); for (let i = 0; i < 7; i++) { B.push(-.6 + rnd(i) * 1.4, .004 + i * .003, .2 + rnd(i * 3) * .7, i * 1.3); B.box(0, 0, 0, .22, .004, .3, i % 2 ? WH : 0xe0d0a0); B.pop(); }
  }, lid: { p: [-.33, 0, .02], ax: 'y', to: -1.9, f(B) { B.box(.33, .04, 0, .64, 1.66, .05, 0x8a9678, { pat: 'metal' }); for (let i = 0; i < 3; i++) { B.box(.33, .56 + i * .55, .03, .64, .02, .01, 0x4a5240); B.box(.33, .28 + i * .55, .035, .2, .035, .03, IR); } } } },
  // it's a mouse hole. It depends what size you are
  skirt: { bk: 1, w: 2.3, d: .7, c: 0xffc070, f(B) {
    for (const s of [-1, 1]) { B.box(s * .86, 0, -.3, .62, 2.1, .6, 0xf4efe4); B.box(s * .5, 1.05, -.3, .3, 1.05, .6, 0xf4efe4); } B.box(0, 1.5, -.3, .9, .6, .6, 0xf4efe4); B.box(0, 2.1, -.26, 2.5, .16, .7, 0xe0d8c8); B.box(0, 1.86, .02, 2.34, .06, .04, 0xd0c8b8); dark(B, 1.16, 1.5, .56, 0x8a6a4a);
    for (let i = 0; i < 11; i++) { const a = i / 10 * PI; B.push(-Math.cos(a) * .56, .75 + Math.sin(a) * .74, .02, 0, 1, 0, a * 2 + i); B.box(0, -.09, 0, .19, .2, .05, 0xc8a070, { taper: .4 }); B.pop(); } for (let i = 0; i < 9; i++) B.blob((rnd(i) - .5) * 1.8, .03, .15 + rnd(i * 5) * .6, .12, .07, .1, 0xc8a070, { e: .3 });
    for (const s of [-1, 1]) B.blob(s * .14 + .1, .95, -.48, .13, .16, .03, 0xffe9b0, { e: 1, emi: 1.5 }); B.push(-1.0, 0, .3, .4); B.box(0, 0, 0, .5, .3, .36, 0xe8b83a, { taper: .5 }); B.pop();
  } },
  tock: { bk: 1, w: 1.3, d: .8, c: 0x46f0b0, f(B) {
    const c = 0x4a2a1a, g = 0xf0b92e; B.box(0, 0, -.38, 1.34, .16, .86, c, { pat: 'plank' }); for (const s of [-1, 1]) B.box(s * .5, .16, -.38, .18, 1.75, .74, c, { pat: 'plank' }); dark(B, .84, 1.75, .7, 0x3a2014, .16); B.box(0, 1.91, -.38, 1.42, .1, .9, g); B.box(0, 2.01, -.38, 1.24, 1.05, .8, c, { pat: 'plank' }); B.box(0, 3.06, -.38, 1.46, .1, .94, g); B.box(0, 3.16, -.38, 1.1, .26, .7, c, { taper: .3 });
    B.push(0, 2.53, .03, 0, 1, Q); B.cyl(0, 0, 0, .47, .03, g, { n: 20 }); B.cyl(0, .03, 0, .41, .01, WH, { n: 20 }); B.pop(); for (let i = 0; i < 12; i++) { const a = i / 6 * PI; B.push(Math.sin(a) * .34, 2.53 + Math.cos(a) * .34, .075, 0, 1, 0, -a); B.box(0, -.03, 0, .02, .07, .006, K, N); B.pop(); }
    for (const [a, l, w] of [[1.107, .2, .035], [.733, .31, .022]]) { B.push(0, 2.53, .085, 0, 1, 0, -a); B.box(0, 0, 0, w, l, .006, K, N); B.pop(); }
  }, lid: { p: [-.41, .18, .02], ax: 'y', to: -1.9, f(B) { B.box(.41, 0, 0, .82, 1.7, .05, 0x6a3f24, { pat: 'plank' }); B.box(.41, .3, .03, .5, 1.1, .01, 0x0a4636, { wet: 1 }); B.rod([.41, 1.36, .05], [.41, .66, .05], .012, 0xf0b92e); B.push(.41, .6, .04, 0, 1, Q); B.cyl(0, 0, 0, .14, .03, 0xf0b92e, { n: 14 }); B.pop(); } } },
  // you've seen it over the basin
  cabin: { bk: 1, w: 1.7, d: .8, c: 0x9fe8ff, f(B) {
    dark(B, 1.4, 1.9, .7, 0xdfe4e4); for (const s of [-1, 1]) B.box(s * .76, 0, -.36, .14, 2.1, .78, 0xf2f3ef); B.box(0, 1.9, -.36, 1.66, .2, .78, 0xf2f3ef); B.box(0, 2.1, -.3, 1.3, .1, .3, 0xe8f8ff, { emi: 2 }); for (const [x, c] of [[-.52, 0xf08a2c], [.5, 0x1c63d8]]) { B.cyl(x, 0, -.42, .15, .62, c, { n: 10 }); B.cyl(x, .62, -.42, .1, .1, WH, { n: 10 }); B.box(x, .2, -.26, .2, .24, .02, WH); }
    B.box(0, 1.42, -.5, 1.36, .05, .36, 0xb8ccd4); for (const [x, c] of [[-.48, 0xd65600], [-.18, 0x1c63d8], [.42, 0x3a9a5a]]) { B.box(x, 1.47, -.5, .05, .34, .05, c); B.box(x, 1.72, -.455, .07, .1, .05, WH); } fit(B, 'YOURS', .13, 1.7, -.31, .24, .03, 0xd65600);
    B.push(1.1, 0, .3, .7, 1, 0, .1); B.box(0, 0, 0, .3, .16, .3, WH); B.box(0, .16, 0, .44, 1.2, .16, 0x6ae0c0, { taper: .9 }); fit(B, 'MINT', 0, 1.0, .1, .32, .06, WH); fit(B, 'FOR THE SMELL', 0, .66, .1, .34, .03, WH); B.pop();
  }, lid: { p: [-.7, 0, .02], ax: 'y', to: -1.95, f(B) { B.box(.7, .02, 0, 1.4, 1.88, .05, 0xf2f3ef); B.box(.7, .1, .03, 1.24, 1.7, .01, 0x9ac0cc, { wet: 1 }); B.push(.5, .8, .042, 0, 1, 0, -.5); B.box(0, 0, 0, .06, .7, .004, 0xe0f0f4, N); B.box(.14, .1, 0, .03, .5, .004, 0xe0f0f4, N); B.pop(); } } },
  // made, with hospital corners, and a ladder in it
  bed: { up: 1, w: 1.3, d: 2.1, h: .42, c: 0xff9fb0, f(B) {
    for (const x of [-.6, .6]) for (const z of [-1, 1]) B.cyl(x, 0, z, .04, z < 0 ? 1.15 : .8, WH, { n: 6 }); for (const [z, h] of [[-1, 1.05], [1, .7]]) { B.box(0, h, z, 1.2, .05, .05, WH); for (let i = 0; i < 4; i++) B.box(-.36 + i * .24, .3, z, .03, h - .3, .03, WH); }
    B.push(0, .12, 0); rim(B, 1.24, 1.98, .3, .1, 0xb4c6d2, { pat: 'metal' }); B.box(0, .15, 0, 1.04, .008, 1.78, BK); rungs(B, .16, -.4, 0xe8e0d0, .6); B.pop(); B.box(0, .52, 1.035, .46, .26, .02, 0xf0e8c8); fit(B, 'NIL BY MOUTH', 0, .7, 1.05, .4, .03, K); B.rod([.85, 0, -.7], [.85, 1.7, -.7], .025, 0xb4c6d2); B.blob(.85, 1.62, -.7, .16, .26, .1, 0xc2303a, { e: .7 }); B.rod([.85, 1.5, -.7], [.5, .5, -.1], .012, 0xc2303a, { n: 4 });
  }, lid: { p: [0, .43, -.98], ax: 'x', to: -1.15, f(B) { B.box(0, 0, .98, 1.2, .2, 1.94, 0xf3eeea, { pat: 'carpet' }); B.box(0, .02, 1.2, 1.26, .2, 1.5, 0x7f97aa, { pat: 'carpet' }); B.blob(0, .28, .3, .8, .2, .42, WH, { e: .5 }); B.blob(0, .22, 1.2, .56, .3, 1.3, 0x7f97aa, { e: .9 }); } } },
  // there's no glass in it. You check twice
  glass: { w: 1.9, d: .8, c: 0xffe0a0, f(B) {
    B.box(0, .001, .42, 1.1, .03, .84, 0x9a2f3a, { pat: 'carpet' }); dark(B, 1.24, 2.44, .72, 0x0e4a34); B.box(0, .031, -.33, 1.0, .006, .66, 0x9a2f3a, { pat: 'carpet' }); B.box(0, 1.5, -.67, .3, .5, .02, 0xffd890, { emi: .8 }); for (const s of [-1, 1]) { B.box(s * .74, 0, -.02, .26, 2.6, .16, GO); B.box(s * .74, .1, .07, .08, 2.4, .03, 0xf0d080); B.blob(s * .74, 2.72, 0, .34, .34, .26, GO, { e: 1 }); B.blob(s * .74, .5, .1, .24, .3, .12, 0xf0d080, { e: .8 }); B.blob(s * .74, 1.5, .1, .24, .3, .12, 0xf0d080, { e: .8 }); }
    B.box(0, 2.42, -.02, 1.74, .28, .16, GO); B.blob(0, 2.86, 0, .9, .5, .16, GO, { e: .9 }); B.blob(0, 2.86, .09, .34, .24, .06, WH, { e: 1 }); B.blob(0, 2.86, .125, .13, .15, .03, K, { e: 1 });
  } },
  spoil: { up: 1, w: 1.6, d: 1.6, c: 0xfff3d0, f(B) {
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; if (Math.cos(a) > .8) continue; B.blob(Math.sin(a) * .95, .06, Math.cos(a) * .95, .75, .5 + rnd(i) * .3, .65, i % 2 ? 0x8a4e2c : 0xe4dfd2, { e: .8 }); } B.cyl(0, .02, 0, .78, .1, 0xe4dfd2, { n: 14 }); B.cyl(0, .125, 0, .64, .004, BK, { n: 14 }); rungs(B, .1, -.45, 0x9a6a3e, .95);
    B.push(1.25, 0, .5, -.3); B.cyl(0, 0, 0, .04, .8, WD, { n: 5 }); B.box(0, .7, .03, .74, .36, .05, WH); fit(B, 'THE OTHER SIDE', 0, .99, .06, .66, .04, K); fit(B, 'OF THIS', 0, .84, .06, .5, .03, 0xb8662a); B.pop(); B.rod([-1.1, .3, .3], [-.95, 1.35, .1], .03, WD); B.box(-1.12, 0, .33, .24, .36, .04, 0x6a7690, { taper: .8 });
  } },
  brine: { up: 1, w: 1.5, d: 1.5, c: 0x5ad0e0, f(B) {
    B.cyl(0, 0, 0, .78, .3, 0x2a5a6a, { n: 18, top: 0x1c3a48 }); B.cyl(0, .3, 0, .6, .006, 0x04222c, { n: 18, wet: 1 }); for (let i = 0; i < 10; i++) { const a = i / 5 * PI; B.cyl(Math.sin(a) * .69, .3, Math.cos(a) * .69, .035, .03, 0xc89a3a, { n: 6 }); } rungs(B, .2, -.4, 0x9a5230, .7);
    for (const [x, z, r] of [[.6, .95, .5], [-.4, 1.15, .36], [1.0, .5, .28]]) B.cyl(x, .004, z, r, .004, 0x1a6a78, { n: 12, wet: 1 }); B.blob(.35, .33, .35, .22, .05, .22, 0xe8703a, { e: .4 }); for (let i = 0; i < 4; i++) B.rod([-.62 + i * .05, .3, .3 + i * .1], [-.86 + i * .03, .02, .4 + i * .12], .025, 0x2f7a4a, { n: 4 });
  }, lid: { p: [0, .32, -.72], ax: 'x', to: -1.75, f(B) { B.cyl(0, 0, .72, .7, .1, 0x3a7a8a, { n: 18 }); B.cyl(0, .16, .72, .3, .04, 0xc0402a, { n: 14, open: 1 }); B.cyl(0, .1, .72, .06, .1, IR, { n: 8 }); for (const a of [0, 1.05, 2.1]) B.rod([Math.sin(a) * .3, .18, .72 + Math.cos(a) * .3], [-Math.sin(a) * .3, .18, .72 - Math.cos(a) * .3], .02, 0xc0402a, { n: 4 }); } } },
  // it's hollow, and there's a light on
  tree: { w: 1.9, d: 1.3, c: 0xff9a4a, f(B) {
    const c = 0x4a3226, c2 = 0x5a3e2e; dark(B, .9, 1.75, 1.0, 0x2a1a14); for (const s of [-1, 1]) { B.cyl(s * .72, 0, -.35, .42, 3.4, s > 0 ? c : c2, { n: 8, taper: .7 }); B.rod([s * .8, .5, 0], [s * 1.5, -.05, .5], .17, c, { n: 6, taper: .35 }); B.rod([s * .5, .3, .05], [s * .62, -.05, .9], .12, c2, { n: 5, taper: .35 }); B.rod([s * .8, 3.0, -.4], [s * 1.6, 4.4, -.5], .16, c, { n: 5, taper: .3 }); }
    B.cyl(0, 1.7, -.4, .6, 1.8, c2, { n: 9, taper: .8 }); B.cyl(0, 0, -.95, .7, 3.2, c, { n: 9, taper: .8 }); B.rod([0, 3.4, -.4], [-.2, 4.9, -.7], .22, c2, { n: 6, taper: .3 }); for (const s of [-1, 1]) { B.blob(s * .22, 2.42, .14, .2, .13, .12, BK, { e: 1 }); B.blob(s * .22, 2.42, .2, .07, .09, .04, 0xffd060, { e: 1, emi: 2 }); }
    for (let i = 0; i < 6; i++) B.blob(-1.1 + i * .42 + rnd(i) * .1, .1, .32 + (i % 2) * .3, .2, .14, .2, i % 2 ? 0xc8402e : 0xe8c8a0, { e: 1 }); B.rod([.3, 1.45, -.3], [.3, 1.7, -.3], .01, K); B.blob(.3, 1.36, -.3, .16, .2, .16, 0xffb050, { e: .8, emi: 2.2 });
  } },
  flat: { w: 2.6, d: .5, c: 0xfff0d0, f(B) {
    const s0 = 0xb85a44; for (const s of [-1, 1]) { B.box(s * .98, 0, -.06, .84, 2.9, .06, s0, { pat: 'brick' }); B.rod([s * 1.2, 2.2, -.1], [s * 1.2, 0, -1.0], .035, WD); } B.box(0, 2.1, -.06, 1.12, .8, .06, s0, { pat: 'brick' }); for (const s of [-1, 1]) B.box(s * .58, 0, -.01, .1, 2.14, .08, 0xf4ecdc); B.box(0, 2.1, -.01, 1.26, .1, .08, 0xf4ecdc); dark(B, 1.06, 2.1, .5, 0x9a7a50);
    B.box(-.98, 1.3, -.02, .5, .62, .02, 0x9fd0f0, { emi: .5 }); B.box(-.98, 1.3, 0, .04, .62, .02, WH); B.box(-.98, 1.6, 0, .5, .04, .02, WH); B.box(-.98, 1.22, .03, .6, .07, .12, WH); B.push(.98, 1.4, 0, 0, 1, 0, .1); B.box(0, 0, 0, .62, .42, .015, WH); fit(B, 'THEIR SIDE', 0, .32, .015, .54, .05, K); B.pop(); for (const s of [-1, 1]) B.box(s * 1.2, 0, -.9, .4, .16, .3, 0x8a7a60);
  }, lid: { p: [-.52, 0, 0], ax: 'y', to: -1.8, f(B) { B.box(.52, .02, 0, 1.03, 2.07, .05, 0x2f6a5a, { pat: 'plank' }); B.box(.52, 1.1, .03, .3, .06, .02, GO); fit(B, '13', .52, 1.75, .032, .3, .06, GO); B.blob(.92, 1.0, .06, .08, .08, .08, GO, { e: 1 }); } } },
  tomb: { up: 1, w: 1.3, d: 2.1, h: .4, c: 0x7fe0b0, f(B) {
    const c = 0xa89a7e; B.box(0, 0, 0, 1.5, .1, 2.3, 0x857962, { pat: 'slab' }); B.push(0, .1, 0); rim(B, 1.3, 2.1, .32, .16, c, { pat: 'slab' }); rungs(B, .16, -.55, 0x6a4028, .7); B.pop(); fit(B, 'BACK SOON', 0, .36, 1.056, 1.1, .05, 0x4a4234); for (const s of [-1, 1]) { B.cyl(s * .62, .1, 1.15, .05, .16, WH, { n: 7 }); B.blob(s * .62, .32, 1.15, .06, .11, .06, 0xffa64a, { e: 1, emi: 2.4 }); }
  }, lid: { p: [0, .43, 0], ax: 's2', to: .92, f(B) { B.box(0, 0, 0, 1.36, .14, 2.16, 0xc9bc9c, { pat: 'slab' }); B.blob(0, .2, .1, .5, .24, 1.5, 0xb8ab8c, { e: .8 }); B.blob(0, .26, -.78, .3, .26, .34, 0xb8ab8c, { e: 1 }); B.blob(0, .34, -.02, .2, .1, .26, 0xc9bc9c, { e: .7 }); } } },
  // he's been at it since 1971. He did the poster as well
  spoon: { bk: 1, w: 2.0, d: .7, c: 0xffb050, f(B) {
    for (const s of [-1, 1]) B.box(s * .8, 0, -.3, .5, 2.5, .6, 0x7394b8, { pat: 'brick' }); B.box(0, 1.65, -.3, 1.12, .85, .6, 0x7394b8, { pat: 'brick' }); dark(B, 1.12, 1.66, .58, 0x6a4632); for (let i = 0; i < 12; i++) { const a = i / 11 * PI; B.push(-Math.cos(a) * .52, .62 + Math.sin(a), 0, 0, 1, 0, i * 1.7); B.box(0, -.09, 0, .3, .18, .1, i % 2 ? 0x5f7a9a : 0x46678f); B.pop(); }
    for (let i = 0; i < 8; i++) { B.push(-.9 + rnd(i) * 1.8, 0, .25 + rnd(i * 3) * .5, i); B.box(0, 0, 0, .24, .1, .12, i % 2 ? 0x5f7a9a : 0x9a7a5a); B.pop(); } B.push(.95, .02, .55, .6); B.rod([0, .02, 0], [.3, .03, 0], .02, 0xd8dce4); B.blob(-.08, .03, 0, .2, .05, .13, 0xd8dce4, { e: 1 }); B.pop(); for (let i = 0; i < 20; i++) B.box(.62 + (i % 5) * .06 + (i > 9 ? .02 : 0), 1.9 - Math.floor(i / 5) * .16, .004, .012, .11, .006, WH);
  }, lid: { p: [-.55, 1.98, .06], ax: 'z', to: -1.25, f(B) { B.box(.55, -1.5, 0, 1.1, 1.5, .012, 0xe8d8b0); B.box(.55, -.95, .008, .94, .84, .006, 0x3a7a9a); B.blob(.55, -.6, .012, .3, .34, .01, 0xe0b898, { e: 1 }); B.blob(.55, -.86, .012, .5, .3, .01, 0xc0503a, { e: .8 }); fit(B, 'NICE WEATHER', .55, -1.12, .008, .95, .06, K); } } },
  booth: { w: 1.8, d: 1.2, c: 0xffc860, f(B) {
    dark(B, 1.1, 2.0, 1.1, 0x5a2436); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) B.box(s * (.62 + i * .13), 0, -.55, .13, 2.3, 1.2, i % 2 ? WH : 0xc83a3a); B.box(0, 2.0, -.55, 1.12, .3, 1.2, 0xc83a3a); B.cyl(0, 2.3, -.5, 1.3, 1.0, 0xe8b84a, { n: 8, taper: .05 }); B.blob(0, 3.38, -.5, .24, .24, .24, 0xffe0a0, { e: 1, emi: 2 });
    for (let i = 0; i < 9; i++) B.blob(-.92 + i * .23, 2.24, .1, .09, .09, .09, 0xffe0a0, { e: 1, emi: i % 2 ? 2.4 : .6 }); B.box(0, 2.42, .74, 1.5, .44, .05, 0x3a1a34); fit(B, 'ADMIT NONE', 0, 2.76, .77, 1.36, .07, 0xffe0a0, 1.5); for (let i = 0; i < 7; i++) { B.push(.5 + i * .09, .004 + (i % 2) * .02, .3 + i * .1, .7); B.box(0, 0, 0, .16, .006, .08, i % 2 ? 0xf0c0c0 : WH); B.pop(); }
  }, lid: { p: [-.55, 0, -.02], ax: 's', to: .22, f(B) { for (let i = 0; i < 9; i++) B.box(.06 + i * .122, .02, i % 2 ? .03 : -.02, .126, 1.96, .03, i % 2 ? 0x8a2a4a : 0x6a1f3a); } } },
  slot: { w: 1.7, d: 1.2, c: 0xff4ab0, f(B) {
    const c = 0x14121e, P = 0xff4ab0, L = 0x46f0b0; dark(B, .8, 1.5, 1.1, 0x2a1030); for (const s of [-1, 1]) { B.box(s * .62, 0, -.55, .42, 1.6, 1.2, c); B.box(s * .85, 0, .08, .04, 3.3, .04, P, { emi: 2 }); B.box(s * .44, 0, .08, .03, 1.52, .03, L, { emi: 1.8 }); } B.box(0, 1.5, .08, .9, .03, .03, L, { emi: 1.8 }); B.box(0, 1.6, -.55, 1.66, 1.7, 1.2, c);
    B.box(0, 1.85, .06, 1.3, .9, .03, 0x0a2a24, { emi: .5 }); fit(B, 'INSERT', 0, 2.58, .09, 1.1, .07, L, 1.8); fit(B, 'YOURSELF', 0, 2.24, .09, 1.1, .07, P, 1.8); B.box(0, 3.3, -.5, 1.76, .05, 1.2, P, { emi: 1.6 }); B.box(0, 2.88, .07, 1.5, .34, .04, P, { emi: 1 }); fit(B, 'YOUR GO', 0, 3.15, .1, 1.3, .05, WH, 1.6); for (const [x, z] of [[.5, .4], [-.36, .55], [.2, .7]]) B.cyl(x, .003, z, .12, .03, Y, { n: 12, emi: .4 });
  }, lid: { p: [-.4, 0, .06], ax: 'y', to: -1.8, f(B) { B.box(.4, .02, 0, .8, 1.46, .04, 0x3a3a46, { pat: 'metal' }); B.box(.4, .72, .025, .2, .36, .01, 0xff4ab0, { emi: 1.4 }); B.box(.4, .75, .03, .08, .3, .02, BK); } } },
  // the middle of it's been turned back, from underneath
  under: { up: 1, w: 1.5, d: 1.5, h: .07, c: 0xffa850, f(B) {
    B.box(0, 0, 0, 2.4, .05, 2.4, 0x7a2f3a, { pat: 'carpet' }); for (const s of [-1, 1]) { B.box(s * 1.08, .05, 0, .08, .006, 2.2, 0xd8b068); B.box(0, .05, s * 1.08, 2.2, .006, .08, 0xd8b068); } for (let i = 0; i < 16; i++) for (const s of [-1, 1]) B.box(-1.12 + i * .15, .002, s * 1.27, .03, .012, .16, 0xd8b068); B.box(0, .05, .15, 1.24, .01, 1.24, BK); rungs(B, .06, -.35, 0x8a5a34, .7);
  }, lid: { p: [0, .065, -.52], ax: 'x', to: -2.5, f(B) { B.box(0, 0, .68, 1.32, .04, 1.34, 0x2f5a7a, { pat: 'carpet' }); B.box(0, .042, 1.24, 1.2, .004, .07, 0xe0c080); } } }
};
RH.MOUTH = MOUTH;

// ---- where, in each of them
const WAYS = RH.WAYIN = {
  street: { m: 'fire', at: [[18.8, 25.28, 26.8, Q], [-21.4, 15.1, 19.2, 0]], say: 'You come out of somebody’s fireplace. They’ve left the street lights on in it.', back: 'UP THE CHIMNEY' },
  wave: { m: 'duct', hill: 1, at: [[-43.6, 0, 3.4, Q]], say: 'You come up out of a cable duct. There’s hair in this one as well.', back: 'DOWN THE DUCT' },
  metro: { m: 'plat', at: [[-63.2, 5, -15.4, 0], [72.6, 0, -3.8, 0], [-2.6, 2.5, .4, 0]], say: 'You come up through the platform. There’s an announcement. It’s an apology, for you.', back: 'DOWN THE HATCH' },
  mall: { m: 'cubi', at: [[-12.8, .02, 15.8, Q], [-20, .02, 16.6, Q], [12.8, .02, 22.2, 0, 'yellow'], [4, 12, 18.2, 0]], say: 'You come out of a changing room. You’re wearing you. It suits you.', back: 'IN THE CUBICLE' },
  airport: { m: 'trunk', at: [[9.4, 9.2, 22.2, 0], [16.8, 0, 1.1, 0], [-6.3, .72, -36.2, 0], [-55.8, 0, -11.5, 0]], say: 'You come out of a suitcase. You packed it yourself. You’ve said so twice.', back: 'GET IN THE CASE' },
  office: { m: 'files', at: [[9.4, 0, 3, Q], [-9.4, 0, 4.6, -Q], [-13.6, 0, 12.6, 0], [-1.2, 48, 8, 0], [6, -6, 8.8, 0]], say: 'You come out of a filing cabinet. Somebody’d put you under “Later”.', back: 'FILE YOURSELF' },
  server: { m: 'skirt', at: [[-12, 0, 2, 0], [2.6, 0, 1.8, 0], [28.8, 0, 1.6, 0], [28.8, 0, -35.2, 0]], say: 'You come out of a mouse hole. The mouse says you’re letting the warm out.', back: 'IN THE MOUSE HOLE' },
  clock: { m: 'tock', at: [[-16.8, 22, 7.7, PI], [-1.8, 0, -18.2, 0]], say: 'You come out of a grandfather clock. It’s been expecting you since 2:07.', back: 'GET IN THE CLOCK' },
  lab: { m: 'cabin', at: [[-14, 0, 28.2, 0], [16.4, -6, -24.6, 0]], say: 'You come out of a bathroom cabinet. There’s a toothbrush in it with your name on. It’s been used.', back: 'IN THE CABINET' },
  ward: { m: 'bed', cam: [-2.6, 3.8], at: [[-11.4, 0, 3.4, -Q]], say: 'You come up through a bed. It’s been made, with you in it.', back: 'UNDER THE COVERS' },
  lobby: { m: 'glass', at: [[8.8, 0, 21, 0], [7.2, 0, 33.4, 0]], say: 'You step out of a mirror. You didn’t see anybody going the other way. You should have.', back: 'INTO THE MIRROR' },
  dig: { m: 'spoil', at: [[-32.4, 24, 46.4, 0], [51.3, 18, -14, 0]], say: 'You come up out of a hole. You were going down it.', back: 'DOWN THE HOLE' },
  sea: { m: 'brine', at: [[-3, 5, 29.8, 0], [198.5, 1.7, -197, 0], [-200.2, 7.4, -168.8, 0]], say: 'You come up through the deck. The water comes up as well, to see who it is.', back: 'DOWN THE HATCH' },
  grove: { m: 'tree', at: [[-4.8, .53, 53.2, 0]], say: 'You come out of a tree. The tree lets you know it noticed.', back: 'INTO THE TREE' },
  studio: { m: 'flat', at: [[7.2, 0, 22, 0]], say: 'You come out through the scenery. Nobody shouts “Cut”.', back: 'BEHIND THE SET' },
  crypt: { m: 'tomb', at: [[7.8, 8.9, -48.3, 0], [4.8, 8.9, 51.8, Q], [12, 2.2, 10.2, 0], [0, 0, -36, 0], [0, -6.5, 13.4, 0]], say: 'You come up out of a tomb. It’s got your size on it, not your name. They measured.', back: 'LIE BACK DOWN' },
  nick: { m: 'spoon', at: [[6.2, 0, -5.6, 0], [9.5, 4, -5.5, 0], [45.2, -4, -8.8, 0]], say: 'You come out from behind a poster. That’s a lot of hole for a spoon.', back: 'BEHIND THE POSTER' },
  mdfair: { m: 'booth', at: [[-34, 0, -9, 0], [-38, 0, -10, 0]], say: 'You come out of the ticket booth. You’ve been sold.', back: 'INTO THE BOOTH' },
  hngame: { m: 'slot', at: [[-15.2, 0, -1.8, Q], [-9.6, 0, 5.4, Q]], say: 'You come out of the machine. It gives you your change.', back: 'IN THE SLOT' },
  hnrug: { m: 'under', lift: .16, at: [[-43.6, 0, 51, 0], [-40, 0, 52, 0]], say: 'You come out from under a rug. It’s a much bigger rug.', back: 'UNDER THE RUG' }
};
// ---- the far end of each, where RH.out() brings you: the same things, in somebody else's room. Not there until you've come out of them
const ROOMS = RH.WAYOUT = {
  in_beds: [['street', 'bed', [7.9, 0, -4.6, 0]]], in_cmgar: [['mall', 'cubi', [4, 0, -7.9, 0], 'You come out of a changing room, in somebody’s garage. They nod. They’ve stopped asking.', [-1.4, 4.6]]], in_pharm: [['lab', 'cabin', [3.1, 0, -.3, 0]]],
  in_film: [['studio', 'flat', [2.3, 0, -7.8, 0], 'You come out through the scenery, at the pictures. Somebody claps.']], in_ebward: [['ward', 'bed', [.2, 0, -3, 0]]], in_law: [['nick', 'spoon', [4.9, 0, -3.3, 0], 'The hole comes out at a solicitor’s. He’s already billed you for the wall.']],
  in_chpub: [['mdfair', 'booth', [3.1, 0, -2.4, 0], 'You come out of a ticket booth, in a pub. Nobody looks round. It’s that sort of pub.']], in_game: [['hngame', 'slot', [-6.5, 0, -6.3, 0]]], in_museum: [['hnfar', 'glass', [4.8, 0, -7.5, 0], , [-2.6, 3.8]]], in_hotel: [['hnrug', 'under', [-5, 0, -5.3, 0]]]
};
for (const a in ROOMS) for (const [set, , , t] of ROOMS[a]) { const o = RH.TRAIL.outs[set]; if (o) RH.TRAIL.outs[set] = [a, 'up_' + set, t || o[2]]; }

// ---- is there room? Flat, clear, and somewhere to step out to
const room = (W, M, [x, y, z, r]) => {
  const c = Math.cos(r), s = Math.sin(r), p = (u, v) => [x + u * c + v * s, z - u * s + v * c], a = M.w / 2, b0 = M.up ? -M.d / 2 : -.2, free = (u, v, R) => { const [X, Z] = p(u, v), q = { x: X, y, z: Z }; W.push(q, R); return Math.abs(q.x - X) + Math.abs(q.z - Z) < .01; };
  for (const [u, v] of [[0, 0], [-a, b0], [a, b0], [0, 1.2], [-.5, 1.4], [.5, 1.4], [0, 2]]) { const [X, Z] = p(u, v); if (Math.abs(W.ground(X, y + .35, Z) - y) > .1) return 0; } return free(0, 0, .35) && free(0, 2, .3) && free(0, 1.4, .3) && free(0, .8, .3);
};
// back against the wall, if there's one behind it
const snug = (W, M, a) => { if (!M.bk) return a; const [x, y, z, r] = a, c = Math.cos(r), s = Math.sin(r); for (let t = 0; t < 2.3; t += .05) for (const u of [-.4, .4]) { const v = -M.d - .06 - t, X = x + u * M.w * c + v * s, Z = z - u * M.w * s + v * c; if (W.solids.some(q => !q.off && X > q.x0 && X < q.x1 && Z > q.z0 && Z < q.z1 && q.y0 < y + .4 && q.y1 > y + 1.8)) return [x - s * (t - .03), y, z - c * (t - .03), r]; } return a; };
const turn = (m, l, u) => { const q = l.to * u; if (l.ax === 's') m.scale.x = 1 - u * (1 - l.to); else if (l.ax === 's2') { m.position.x = l.p[0] + q; m.rotation.z = -u * .16; m.position.y = l.p[1] - u * .06; } else m.rotation[l.ax] = q; };
const ease = (u) => { const q = 1 - clamp(u); return 1 - q * q * q; };
// put one there. o.k: the spawn it makes, o.back: what it says on it, o.fn: where it goes, o.say: once you're out
const mouth = RH.mouth = (W, B, key, at, o) => {
  const M = MOUTH[key], [x, y, z, r] = at, sn = Math.sin(r), cs = Math.cos(r), p = (u, v) => [x + u * cs + v * sn, z - u * sn + v * cs], h = M.h || .28;
  const lf = o.lift || 0; B.push(x, y + lf, z, r); M.f(B); if (M.up) B.solid(-M.w / 2, -.4, -M.d / 2, M.w / 2, h, M.d / 2); else { for (const s of [-1, 1]) B.solid(s < 0 ? -M.w / 2 : .45, 0, -M.d, s < 0 ? -.45 : M.w / 2, 2.35, .02); B.solid(-M.w / 2, 0, -M.d - .1, M.w / 2, 2.35, -M.d + .1); } B.pop();
  const [sx, sz] = p(0, M.up ? M.d / 2 + .75 : 2), [lx, lz] = p(0, M.up ? .1 : .25), [vx, vz] = p(1.1, 1.4), st = { M, x, y, z, r, u: 0, on: 0 }; W.spawn(o.k, sx, y, sz, r); W.light({ x: lx, y: y + (M.up ? .9 : 1.1), z: lz, col: M.c, int: 1.5, range: 4.5 }); W.light({ x: vx, y: y + 2.5, z: vz, col: 0xffe8c8, int: 1.1, range: 5.5 });
  if (M.lid) { const m = st.lid = W.part((b) => { b.shut = 1; M.lid.f(b); }), g = st.g = new T.Group(); W.root.remove(m); g.position.set(x, y + lf, z); g.rotation.y = r; m.position.set(...M.lid.p); g.add(m); W.root.add(g); }
  const pose = () => { if (st.lid) turn(st.lid, M.lid, ease(st.u)); }, here = S().spawn === o.k; st.u = here ? 0 : .12; pose();
  W.door({ x: M.up ? sx : p(0, 1.2)[0], y, z: M.up ? sz : p(0, 1.2)[1], r: M.up ? 1.35 : 1.6, label: o.back, fn: () => { fx(M.up ? 'gate' : 'door'); st.on = 1; setTimeout(() => o.fn(W), 320); } });
  let go = here ? 1 : 0; if (here) RH.me.hideMe = true;
  W.tick((dt) => {
    if (st.on && st.u < 1) { st.u = Math.min(1, st.u + dt / .6); pose(); } if (st.g) st.g.visible = hyp(RH.me.x - x, RH.me.z - z) < 46;
    if (go === 1 && !RH.going && !RH.locked && !RH.ui.open) { go = 0; out(W, st, p, o); }
  });
  return st;
};
// which way to be looking once you're out: straight ahead, or whichever way there's more to see
const open = (W, [x, z], y, r, up) => { let b = 0, bd = -9; for (const o of up ? [0, -.45, .45, -.9, .9, -1.4, 1.4, -2.4, 2.4, PI] : [-.85, .85, -1.15, 1.15, -1.5, 1.5]) { let k = 0; for (const e of [-.3, 0, .3]) k += W.ray({ x, y: y + 1.5, z }, { x: x + Math.sin(r + o + e) * 11, y: y + 1.7, z: z + Math.cos(r + o + e) * 11 }, .1) / 3; k += W.ray({ x, y: y + 1.5, z }, { x: x - Math.sin(r + o) * 3.8, y: y + 2, z: z - Math.cos(r + o) * 3.8 }, .15, true) * .5 - Math.abs(o) * .13; if (k > bd + .04) { bd = k; b = o; } } return b; };
// and out you come
const out = (W, st, p, o) => RH.scene(async () => {
  const { M, x, y, z, r } = st, m = RH.me, wait = RH.wait, P = innerHeight > innerWidth, [c0, c1] = p(0, .7); let best = [p(1.4, 4.6), .35]; for (const [u, v] of o.cam ? [o.cam] : [[1.4, 4.6], [-1.4, 4.6], [2.6, 3.8], [-2.6, 3.8], [0, 3.6], [3.4, 2.6], [-3.4, 2.6]]) { const [X, Z] = p(u, v), k = W.ray({ x: c0, y: y + 1.3, z: c1 }, { x: X, y: y + 1.7, z: Z }, .25) - (W.npcs.some(n => { const a = n.x - c0, b = n.z - c1, L = hyp(X - c0, Z - c1), f = (a * (X - c0) + b * (Z - c1)) / L; return f > 0 && f < L + .6 && Math.abs(a * (Z - c1) - b * (X - c0)) / L < .7; }) ? .4 : 0); if (k > best[1] + .05) best = [[X, Z], k]; }
  const k = Math.min(1, best[1]) - .05, X = c0 + (best[0][0] - c0) * k, Z = c1 + (best[0][1] - c1) * k; try {
    m.hideMe = true; RH.ui.hush(); RH.shot = { pos: [X, Math.max(y + (M.up ? 1.95 : 1.6), o.hill ? W.ground(X, y + 9, Z) + 1.8 : -99), Z], look: [x, y + (M.up ? .7 : 1.15), z], cut: true, k: 1, fov: P ? 66 : 50 }; await wait(420); fx('knock'); RH.shake(.08); await wait(430); fx('knock'); RH.shake(.1); await wait(260); fx(M.up ? 'gate' : 'door'); st.on = 1; await wait(M.lid ? 480 : 200);
    const [bx, bz] = p(0, M.up ? .1 : -.15), [ex, ez] = p(0, M.up ? M.d / 2 + .75 : 2), n = M.up ? 620 : 950, t0 = performance.now(); m.place({ x: bx, y: y + (M.up ? (M.h || .28) : 0) + .02, z: bz, face: r }); m.hideMe = false; if (M.up) { m.vy = 4.6; m.air = .02; fx('hop'); } else fx('steps');
    await new Promise(q => { const f = () => { const u = Math.min(1, (performance.now() - t0) / n), v = u < 1 ? 1000 / n : 0; m.x = bx + (ex - bx) * u; m.z = bz + (ez - bz) * u; m.vx = (ex - bx) * v; m.vz = (ez - bz) * v; u < 1 && RH.W === W ? requestAnimationFrame(f) : q(); }; f(); }); if (o.say) RH.ui.toast(o.say, 5); await wait(o.say ? 1300 : 480);
  } finally { m.hideMe = false; st.on = 1; if (RH.W === W && W.view) { const t = open(W, p(0, 2), y, r, M.up); W.view.yaw = r + PI + t; if (Math.abs(t) > 1.5) m.face = r + t; } }
});

const HOME = {}; for (const a in RH.HIDE || {}) for (const o of RH.HIDE[a]) if (/^tr_/.test(o.id)) HOME[o.id.slice(3)] = a;
{ const d0 = RH.dress; RH.dress = Object.assign((B, W, s) => {
  if (d0) d0(B, W, s); try {
    const set = W.nodeId && W.def.set, q = WAYS[set]; if (q && HOME[set] && !W.spawns.hid) {
      const had = W.solids; W.solids = B.solids; const i = W.spawns.in || Object.values(W.spawns)[0], M = MOUTH[q.m], far = (a) => hyp(a[0] - i.x, a[2] - i.z) + Math.abs(a[1] - i.y) * 4, l = q.at.filter(a => !a[4] || s.nodes[W.nodeId].k === a[4]).map(a => q.hill ? [a[0], W.ground(a[0], 60, a[2]), a[2], a[3]] : a).filter(a => q.hill || room(W, M, a)).sort((a, b) => far(a) - far(b))[0], at0 = l && snug(W, M, l); W.solids = had;
      if (l) mouth(W, B, q.m, at0, { k: 'hid', cam: q.cam, hill: q.hill, lift: q.lift, say: q.say, back: q.back, fn: () => { const id = 'tr_' + set; (S().hd ||= {})[id] = 2; RH.go(HOME[set], 'hd_' + id); } }); else { console.warn('no way out', set, W.nodeId); W.spawn('hid', i.x, i.y, i.z, i.face); }
    }
    for (const [set, m, at, , cam] of ROOMS[W.id] || []) if (s.f['up_' + set] || s.spawn === 'up_' + set) { s.f['up_' + set] = 1; mouth(W, B, m, at, { k: 'up_' + set, cam, back: 'BACK THROUGH', fn: () => RH.goDown(set, 'hid') }); }
  } catch (e) { console.warn('ways', W.id, e); }
}, d0); }
})();
