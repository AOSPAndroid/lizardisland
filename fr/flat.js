// The new end of your room. A shelf with something on it from everywhere you've flown to, a picture, and a chair you can sit in
(() => {
const T = THREE, G = RH.gfx, EG = RH.eggs, PI = Math.PI, Q = PI / 2, S = () => RH.S, K = 0x17151c, WH = 0xf5ecd9, WD = 0x7a4a30, W2 = 0x9a6a42, Y = 0xf2c230, R = 0xc0402c, { rnd } = RH;
// one each, in the order they stand. Each about as big as a mug
const THINGS = [
  ['egypt', (B) => { for (let i = 0; i < 6; i++) B.box(0, i * .042, 0, .3 - i * .05, .042, .3 - i * .05, i % 2 ? 0xd8b060 : 0xe8c478); B.box(.1, 0, .17, .05, .05, .04, R); }],
  ['desert', (B) => { B.cyl(0, 0, 0, .1, .03, 0xb05a40, { n: 12 }); B.cyl(0, .03, 0, .045, .24, 0x4a8a4a, { n: 8 }); for (const [s, y] of [[-1, .1], [1, .15]]) { B.box(s * .07, y, 0, .09, .04, .045, 0x4a8a4a); B.box(s * .1, y, 0, .04, .1, .045, 0x4a8a4a); } B.blob(0, .28, 0, .06, .04, .06, 0xe87a9a, { e: 1 }); }],
  ['ice', (B) => { B.cyl(0, 0, 0, .13, .06, WD, { n: 14 }); B.blob(0, .16, 0, .25, .25, .25, 0xcfeaf6, { e: 1, emi: .3 }); B.box(0, .06, .11, .07, .09, .05, 0x20242c); B.blob(0, .17, .12, .06, .05, .05, 0x20242c, { e: 1 }); B.box(0, .09, .14, .035, .05, .01, 0xffffff); }],
  ['sea', (B) => { B.blob(0, .1, 0, .24, .2, .2, 0xf0b8a0, { e: 1 }); for (let i = 0; i < 4; i++) B.blob(-.07 - i * .035, .11 + i * .025, 0, .11 - i * .022, .13 - i * .025, .13 - i * .025, i % 2 ? 0xf0b8a0 : 0xe89a80, { e: 1 }); B.blob(.07, .09, .07, .1, .1, .06, 0x8a3a3a, { e: 1 }); }],
  ['atlantis', (B) => { B.box(0, 0, 0, .2, .04, .2, 0x8ab8b0); B.cyl(0, .04, 0, .06, .2, 0xa8d0c8, { n: 10 }); B.box(.01, .24, 0, .17, .04, .17, 0x8ab8b0); B.blob(.07, .06, .07, .08, .07, .08, 0x3a8a6a, { e: 1 }); }],
  ['grove', (B) => { B.cyl(0, 0, 0, .03, .09, WD, { n: 7 }); for (let i = 0; i < 3; i++) B.cyl(0, .08 + i * .075, 0, .12 - i * .03, .1, i % 2 ? 0x3a7a4a : 0x2f6a3e, { n: 9, taper: .25 }); for (const s of [-1, 1]) B.blob(s * .03, .13, .1, .025, .03, .012, Y, { e: 1, emi: 1.4 }); }],
  ['loch', (B) => { B.cyl(0, 0, 0, .15, .02, 0x2a5a7a, { n: 16 }); for (const [x, h] of [[-.08, .05], [.02, .07]]) B.blob(x, .03, 0, .09, h * 2, .05, 0x3a6a4a, { e: 1 }); B.rod([.1, .01, 0], [.1, .22, 0], .02, 0x3a6a4a, { n: 7 }); B.blob(.125, .23, 0, .1, .05, .05, 0x3a6a4a, { e: 1 }); }],
  ['studio', (B) => { B.cyl(0, 0, 0, .07, .03, K, { n: 10 }); B.rod([0, .03, 0], [0, .1, 0], .012, K, { n: 5 }); B.blob(0, .2, 0, .22, .22, .22, 0xd8d8de, { e: 1, emi: .15 }); for (const [x, y, s] of [[-.04, .22, .05], [.05, .17, .04], [.02, .26, .03]]) B.blob(x, y, .1, s, s, .02, 0xa8a8b4, { e: 1 }); B.box(.1, .28, 0, .07, .05, .004, R); B.rod([.07, .22, 0], [.07, .33, 0], .005, WH, { n: 4 }); }],
  ['forty', (B) => { for (const [x, h, c] of [[-.09, .16, 0x8a94a4], [0, .26, 0x9aa4b4], [.09, .2, 0x7a8494]]) { B.box(x, 0, 0, .085, h, .12, c); for (let i = 0; i < h / .05 - 1; i++) B.box(x, .025 + i * .05, .062, .05, .02, .004, 0xffe0a0, { emi: .9 }); } }],
  ['hollow', (B) => { B.box(0, 0, 0, .22, .13, .17, WH); for (const s of [-1, 1]) { B.push(s * .062, .165, 0, 0, 1, 0, -s * .7); B.box(0, 0, 0, .17, .025, .2, R); B.pop(); } B.box(0, 0, .087, .05, .09, .006, 0x3a5a8a); B.box(-.07, .05, .087, .04, .04, .006, Y, { emi: .8 }); }],
  ['point', (B) => { B.cyl(0, 0, 0, .1, .04, 0x5a5a60, { n: 9 }); for (let i = 0; i < 4; i++) B.cyl(0, .04 + i * .05, 0, .065 - i * .007, .05, i % 2 ? WH : R, { n: 10 }); B.cyl(0, .24, 0, .035, .05, 0xffe8a0, { n: 8, emi: 1.6 }); B.cyl(0, .29, 0, .05, .04, K, { n: 8, taper: .2 }); }],
  ['rgfarm', (B) => { B.blob(0, .12, 0, .2, .16, .28, 0xf4f0e8, { e: .9 }); for (const a of [-.06, .06]) for (const b of [-.08, .08]) B.box(a, 0, b, .03, .07, .03, K); B.blob(0, .19, .15, .11, .11, .11, K, { e: 1 }); for (const s of [-1, 1]) B.blob(s * .07, .21, .14, .06, .03, .03, K, { e: 1 }); }]
];
// where you've been: the big places you've got off a plane at. Some of them are underneath another, so the one it's set in counts
const been = () => { const l = new Set(), s = S(); for (const n of Object.values(s.nodes || {})) if (n.seen) { let t; try { t = (RH.theory(n) || {}).set; } catch (e) { } if (t) l.add(t); } return THINGS.filter(q => l.has(q[0])).map(q => q[0]); };
RH.flat = { been, THINGS };
const H = RH.areas.home, b0 = H.build;
H.build = function (B, W, s) {
  const r = b0.apply(this, arguments), D = RH.flatD; if (!D) return r; const far = 3 + D;
  // the shelf: two boards over the parcels, six on each. What isn't there yet has left a clean ring in the dust
  const X = 2.65, have = been(), at = (i) => [X + 1.02 - (i % 6) * .408, i < 6 ? 1.86 : 1.36];
  for (const y of [1.36, 1.86]) { B.box(X, y - .045, far - .15, 2.6, .045, .3, W2, { pat: 'plank' }); for (const e of [-1, 1]) B.box(X + e * 1.1, y - .2, far - .07, .05, .16, .14, WD); }
  THINGS.forEach(([k, f], i) => { const [x, y] = at(i); if (have.includes(k)) { B.push(x, y, far - .17, PI + (rnd(i * 5) - .5) * .5); f(B); B.pop(); } else B.cyl(x, y, far - .16, .1, .003, 0xb98a5c, { n: 16 }); });
  W.light({ x: X, y: 2.5, z: far - 1, col: 0xffe0b0, int: .7, range: 3 });
  W.door({ x: 2.75, z: far - .75, r: .62, label: 'TON ÉTAGÈRE', fn: () => RH.scene(async () => { const n = been().length, m = RH.me; m.place({ x: X, y: 0, z: far - 1.9, face: 0 }); RH.shot = { pos: [X, 1.75, far - 1.75], look: [X, 1.56, far], cut: true, fov: innerWidth > innerHeight ? 62 : 84 }; await RH.say(['', n === 0 ? 'Douze ronds dans la poussière, et rien dedans. Tu n’es encore allé nulle part. L’étagère a l’air de penser le contraire.' : n >= THINGS.length ? 'Il y a les douze. Tu recomptes, et il y a un treizième rond.' : n === 1 ? 'Un seul objet. Tu ne te souviens pas de l’avoir acheté. Ni de l’avoir mis dans ta valise.' : `${n} objets, de ${n} endroits. Tu ne te souviens pas d’en avoir emballé un seul.`]); RH.shot = null; }) });
  // the picture, on the long wall. A hill, a moon and a rabbit. It's very calm. It's hung over something
  B.push(4.93, 1.2, 2.35, -Q); B.box(0, 0, 0, 1.5, 1.02, .05, 0x6a4028, { pat: 'plank' }); B.box(0, .06, .02, 1.38, .9, .02, 0x22305e, { emi: .12 }); B.blob(-.03, .56, .034, .5, .5, .012, 0xf6ecc8, { e: 1, emi: .4, u: 22, v: 12 }); for (let i = 0; i < 12; i++) B.box(-.62 + rnd(i * 3) * 1.24, .52 + rnd(i * 7) * .4, .03, .012, .012, .004, WH, { emi: .8 });
  for (let i = 0; i < 22; i++) { const u = (i + .5) / 22, h = .15 + .17 * Math.sin(u * PI) ** 1.4, h2 = .1 + .1 * Math.sin(u * PI * 1.6 + 2.2) ** 2; B.box(-.69 + u * 1.38, .06, .032, .064, h, .008, 0x2f5a48); B.box(-.69 + u * 1.38, .06, .04, .064, h2, .008, 0x3f7a52); }
  B.blob(-.06, .43, .046, .17, .2, .012, K, { e: 1 }); B.blob(.0, .54, .046, .11, .1, .012, K, { e: 1 }); for (const q of [-.025, .02]) B.box(q, .56, .046, .026, .15, .01, K); B.blob(-.14, .38, .046, .05, .05, .012, K, { e: 1 }); B.pop();
  const hid = W.part(b => { b.push(4.86, 0, 2.35, -Q); const w = 'HIER C’ÉTAIT PLUS PETIT', a = 'TOI AUSSI', k = (q, m) => m / b.measure(q); for (const [q, y, m] of [[w, 2.72, 2.5], [a, 1.02, 1.1]]) { b.box(0, y - k(q, m) * 8.6, 0, m + .16, k(q, m) * 10, .01, 0x03140a); b.text(q, 0, y, .02, k(q, m), 0x50ff80, { emi: .9, th: .004, top: 1 }); } b.pop(); }); hid.castShadow = false; hid.visible = false; W.tick(() => { hid.visible = RH.belief > .03; });
  // the chair
  if (W.chair) { const [x, z, f] = W.chair.at; W.door({ x: x + .75, z: z + .15, r: .7, label: 'S’ASSEOIR', fn: () => RH.scene(async () => { W.chair.s.off = true; let said = 0, t0 = 0; try { await EG.sit({ x: x + .04, y: 0, z: z + .02, face: f, shot: { pos: [-.9, 1.75, z + .95], look: [x + .1, .95, z - .25], k: 3, fov: 50 }, tick: async (t) => { const d = t - t0; t0 = t; S().ob = Math.max(4, (S().ob || 0) - d * 1.5); if (t > 7 && !said) { said = 1; await RH.say(['', 'C’est confortable. C’est comme ça qu’ils t’ont.']); } } }); } finally { W.chair.s.off = false; RH.shot = null; RH.save(); } }) }); }
  return r;
};
})();
