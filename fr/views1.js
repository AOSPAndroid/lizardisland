// Views, the town: twelve places to sit down in New Avalon and its districts, and what happens if you stay.
// The plan: rh/w/scenery/PLAN.md, part 5 (table A). How a seat's made: rh/w/scenery/API.md. Ids start vw_ . Nothing is saved from here: scenery.js does it.
// Needs scenery.js.
(() => {
const SC = RH.scenery, { clamp, lerp } = RH, PI = Math.PI, fx = (k) => RH.audio.fx(k), WARM = 0xffc070, ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
if (!SC || !SC.seat) return;

// ================= The Grid, from Gull Island. The deckchair that isn't facing the hotel
const chair = (b, i) => RH.EAST.kit.chair(b, [0x2f6a70, 0xc8483a, 0xe08a9a][i % 3]);
// the last ferry: nobody aboard that you can see, and every light on
const ferry = (b) => {
  const K = 0x1a1c24, W = 0x8a8478, w = (n, x0, dx, y, h, z, c, e) => { for (let i = 0; i < n; i++) b.box(x0 + i * dx, y, z, dx * .62, h, .1, c, { emi: e }); };
  b.box(0, -1.4, 0, 25, 2.5, 6, K); b.box(13.2, -.9, 0, 3, 2, 4.2, K); b.box(-13, -.9, 0, 2, 2, 4.6, K); b.box(-.4, 1.1, 0, 22, 2.5, 5.4, W); b.box(-1.2, 3.6, 0, 17, 2.3, 4.8, W); b.box(6.6, 5.9, 0, 3.4, 1.9, 4, W); b.cyl(-3.4, 5.9, 0, .95, 3, 0x7a2a22, { n: 8 }); b.cyl(-3.4, 8, 0, .97, .5, K, { n: 8 }); b.cyl(4.6, 7.8, 0, .07, 4.2, K, { n: 4 }); b.cyl(-10, 3.6, 0, .06, 4, K, { n: 4 });
  for (const s of [-1, 1]) { w(18, -10.2, 1.15, 1.75, 1.05, s * 2.76, WARM, .5); w(14, -8.4, 1.1, 4.25, .95, s * 2.46, 0xffb860, .5); b.box(6.6, 6.6, s * 2.05, 2.9, .7, .1, 0xfff0d0, { emi: .9 }); for (let i = 0; i < 9; i++) b.blob(-11.6 + i * 2.75, 3.75, s * 2.8, .24, .24, .24, 0xffc070, { e: 1, emi: 1.1 }); }
  for (let i = 0; i < 9; i++) { const u = i / 8, x = lerp(-10, 4.6, u); b.blob(x, lerp(7.6, 12, u) - Math.sin(u * PI) * 1.1, 0, .26, .26, .26, [0xffd080, 0xff9850][i % 2], { e: 1, emi: 1.2 }); } b.blob(13.6, 3, 0, .4, .4, .4, 0x60ff9a, { e: 1, emi: 2 });
};
const train = (b) => { for (let k = 0; k < 5; k++) { b.box(0, 0, k * 13.4, 2.6, 2.9, 12.8, 0x1c1e28); for (let i = 0; i < 9; i++) b.box(1.36, 1.15, k * 13.4 - 5.4 + i * 1.35, .1, .95, .95, i === 4 ? 0xbfe0ff : 0xffc878, { emi: .7 }); } };
SC.seat({ id: 'vw_gull', area: 'city', town: 'east', x: 216, y: 1.07, z: -38, f: -2.3, h: .6, r: 1.6, label: 'S’INSTALLER DANS LE TRANSAT',
  cam: { back: 3.3, side: 1.35, up: 1.5, dx: .6, dy: 1.15, fov: 42 }, tall: { back: 4.4, dy: 2.2, fov: 60 },
  prop(B, W, C) { const g = (x, z) => C.fl(x, z); for (const [x, z, f, i] of [[216, -38, -2.3, 0], [218.6, -35.6, .84, 1], [220.4, -37.4, .9, 2], [222.3, -39, .8, 1]]) { B.push(x, g(x, z) + .02, z, f); chair(B, i); B.pop(); } },
  start(X) { if (X.n) { const [x, z] = [217.1, -39.1]; X.two = X.part(b => chair(b, 1)); X.two.position.set(x, X.W.ground(x, 3, z) + .02, z); X.two.rotation.y = -2.3; } },
  stay: [[7, (X) => { X.boat = X.paper(ferry, { y: 0, thin: .4 }); X.boat.position.y = -1.3; X.b0 = X.t; X.boat.visible = false; fx('horn'); }], [21, (X) => { X.train = X.paper(train, { thin: .35 }); X.train.visible = false; X.t0 = X.t; }]],
  tick(X) { // the boat goes one way, and behind it the train goes the other
    if (X.boat) { const u = (X.t - X.b0) / 25, d = lerp(66, -66, u), a = -2.3; if (u > 1) { X.lose(X.boat); X.boat = null; } else { X.boat.visible = true; X.boat.position.set(216 + Math.sin(a) * 66 - Math.cos(a) * d, -1.3 + (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : Math.sin(X.t * .7) * .06), -38 + Math.cos(a) * 66 + Math.sin(a) * d); X.boat.rotation.y = Math.atan2(-(-Math.sin(a)), Math.cos(a)); } }
    if (X.train) { const u = (X.t - X.t0) / 27; if (u > 1) { X.lose(X.train); X.train = null; } else { X.train.visible = true; X.train.position.set(119.6, 1.1, lerp(-390, 30, u)); } }
    if (X.two && X.sat) X.two.scale.y = lerp(1, .94, ease((X.t - X.sat) / .5));
  },
  // somebody's been in it. Somebody is
  late: [90, (X) => { X.sat = X.t; if (!X.two) return; fx('groan'); }] });

// ================= The Grid, from the roof over the road. Somebody's left their umbrella
const TX = -32, TZ = -134, TH = 40, FL = 2.2, pane = (X, f) => { // one window, and whoever's in it
  const g = new THREE.Group(), y = 1.2 + TH - (f + .5) * FL - 1; g.position.set(TX + 2.9, y, TZ + 6.2); const w = X.part(b => { b.box(0, 0, 0, 2.1, 1.75, .1, 0xffc878, { emi: .75 }); b.box(-.34, 0, .1, .5, .8, .06, 0x14141c); b.blob(-.34, 1.02, .13, .4, .44, .1, 0x14141c, { e: 1 }); }), a = X.part(b => b.box(0, 0, 0, .13, .72, .06, 0x14141c)); g.add(w, a); a.position.set(-.08, .62, .12); X.W.root.add(g); X.bits.push(g); X.arm = a; return g; };
SC.seat({ id: 'vw_grid', area: 'city', x: -35.6, y: 13.14, z: -65, f: PI, h: .58, cam: { back: 3.6, side: 1.5, up: 1.7, dy: 1.7, fov: 50 }, tall: { back: 5, dy: 2.6, fov: 62 },
  prop(B) { B.push(-34.75, 13.14, -65.3, -.5, 1, 0, .5); B.cyl(0, .42, 0, .66, .3, 0xe0b030, { n: 9, taper: .08 }); B.rod([0, -.28, 0], [0, .74, 0], .022, 0x2a2420, { n: 4 }); B.pop(); },
  start(X) { if (X.n) { X.win = pane(X, 2 + X.n * 3 % 9); X.arm.visible = false; } },
  stay: [[14, (X) => { if (X.win) { X.lose(X.win); X.win = null; } X.dark = X.part(b => b.box(0, -1, 0, 16.5, 1, 12.1, 0x1c2138)); X.dark.position.set(TX, 1.2 + TH - .4, TZ); X.dark.scale.y = .01; }], [29, (X) => { X.win = pane(X, 5); X.wave = X.t; fx('click'); }], [39, (X) => { X.lit = X.t; }]],
  tick(X) { // a floor at a time, as if somebody was coming down the stairs. Then they go back up
    if (X.dark) { const n = X.lit ? 11 - Math.floor((X.t - X.lit) / .28) : Math.min(11, 1 + Math.floor((X.t - 14) / 1.1)); if (n !== X.fl) { X.fl = n; if (n < 1) { X.lose(X.dark); X.dark = null; } else { X.dark.scale.y = n * FL; if (!X.lit) fx('click'); } } }
    if (X.arm && X.wave) { const u = X.t - X.wave, up = ease((u - 1.5) / .5) * (1 - ease((u - 7) / .6)); X.arm.rotation.z = -.25 - up * (.35 + Math.sin(u * 7) * .32); X.arm.position.y = .3 + up * .42; } } });

// ================= the end fence at the Other Airport. The sun goes down out there, and nowhere else, and it's never where you left it
const FX = 125.3, low = () => { const n = SC.times('vw_fence'); return n >= 5 ? .74 : n * .1; };
// the same evening, an hour on
SC.SKY.gone = { ...SC.SKY.fence, top: 0x141c4c, mid: 0x4a3068, low: 0xc85a4a, sun: 0xe87850, at: [0, -.07, .078], tone: [.52, .24, .08, .07], glow: [.6, .34, .72, .985], cloud: [.55, .13, .07, .006], stars: .35, hemi: [0x4a50a8, 0x2a2030, .13], lamp: [0xa070a0, .2], inks: [0x0c0a1c, 0x6a4260, 0xffe0c8, 8.4, .17], fog: [30, .0095] };
SC.zone({ sky: 'fence', area: 'city', secs: 5, when: (m) => m.y > -3 && m.y < 12 && Math.hypot(m.x - FX, m.z - 462) < 30 });
RH.piece('sky', (C, W, B) => {
  SC.mirror(W, { rect: [-160, 470.5, 400, 860], y: -.35, calm: .75, mud: .26, solid: 1, nx: 4, nz: 4, near: (m) => m.z > 380 && m.y < 30, boxes: () => HILLS, lights: () => [], span: 300 });
  const far = SC.paper(W, (b) => {
    const D = 0x20202c; for (const [x0, z0, x1, z1, h] of HILLS) { const n = 9, w = (x1 - x0) / n, y = (i) => i <= 0 || i >= n ? -.4 : h * (.55 + .45 * Math.sin(i * 1.9 + x0)) * Math.sin(i / n * PI) ** .6; for (let i = 0; i < n; i++) b.quad([x0 + w * (i + 1), -.4, z0], [x0 + w * i, -.4, z0], [x0 + w * i, y(i), z0], [x0 + w * (i + 1), y(i + 1), z0], D); }
    // the lamps that say where the runway is, going out into the water, to where it isn't
    for (let i = 0; i < 15; i++) { const z = 482 + i * 15 + i * i * .7, s = i < 6 ? 5.2 : 3.4; for (const k of [-1, 1]) b.box(118.5 + k * s * .32, -.5, z, .11, 2.5, .11, D); b.box(118.5, 1.9, z, s, .12, .12, D); for (let j = 0; j < 5; j++) b.blob(118.5 + (j - 2) * s * .22, 2.13, z, .2, .2, .2, i > 11 ? 0xff4a20 : 0xff9838, { e: 1, emi: i % 5 === 3 ? 0 : 2 }); }
    // stairs up to a door that's gone
    b.push(151, -.4, 536, .5); for (let i = 0; i < 12; i++) b.box(-3.2 + i * .52, .5 + i * .38, 0, .56, .16, 1.7, D); for (const s of [-.8, .8]) { b.rod([-3.4, 1.5, s], [2.8, 6.1, s], .07, D, { n: 4 }); for (let i = 0; i < 7; i++) b.rod([-3.2 + i * .95, .5 + i * .69, s], [-3.2 + i * .95, 1.6 + i * .7, s], .04, D, { n: 4 }); } b.box(3.3, 4.9, 0, 1.5, .16, 1.9, D); b.rod([-2.6, 0, 0], [2.6, 4.6, 0], .16, D, { n: 5 }); b.rod([3.2, 0, 0], [3.2, 4.9, 0], .14, D, { n: 5 }); b.box(-.2, 0, 0, 6.4, .5, 1.5, D); b.pop();
    // three that didn't stop in time. They've been there a while
    for (const [x, z, h, r, t] of [[74, 610, 11, .5, .2], [40, 690, 13, -.4, -.14], [176, 700, 12, 2.6, .1]]) { b.push(x, -.4, z, r); const q = [[-3.6, -1], [2.6, -1], [4.2 + t * 9, h], [1.1 + t * 9, h]]; for (const s of [-.16, .16]) { const l = q.map(([a, c]) => [a, c, s]); b.quad(...(s > 0 ? l : l.reverse()), D); } b.quad([1.4, h * .42, -4.6], [3.3, h * .42, -4.6], [3.2, h * .44, 4.6], [.2, h * .44, 4.6], D); b.quad([.2, h * .44, 4.6], [3.2, h * .44, 4.6], [3.3, h * .42, -4.6], [1.4, h * .42, -4.6], D); b.pop(); }
    // reeds, at the near edge
    for (let i = 0; i < 90; i++) { const x = 70 + i * 1.23 + RH.rnd(i) * 1.1, z = 472 + RH.rnd(i * 3) * 9, h = .5 + RH.rnd(i * 5) * .9, l = (RH.rnd(i * 7) - .5) * .5; b.quad([x + .04, -.4, z], [x - .04, -.4, z], [x - .012 + l, h - .35, z], [x + .012 + l, h - .35, z], D); }
  }, { y: -.35, amb: [.05, .04, .06], thin: .55 });
  W.tick(() => { const on = RH.me.z > 380 && RH.me.y < 30; far.visible = on; if (!SC.sat && on && SC.now() === 'fence') SC.toward('gone', low()); });
});
const HILLS = [[-170, 846, 20, 858, 15], [-20, 852, 120, 862, 9], [96, 856, 230, 866, 7], [190, 846, 420, 858, 17]];
SC.seat({ id: 'vw_fence', area: 'city', town: 'sky', x: FX, y: 0, z: 462.35, f: 0, h: 1.4, r: 1.7, at: [FX + 1.5, 0, 463], label: 'S’ASSEOIR SUR LE CAPOT',
  cam: { hold: 1, back: 3.7, side: 3.2, up: 1.75, dx: -4.4, dy: .7, fov: 48 }, tall: { back: 4.4, side: .8, up: 2.75, dx: -.4, dy: .95, fov: 66 }, secs: 5,
  prop(B, W, C) { C.car(FX, 460.4, -PI / 2, 0x7a3038); }, sky: 'fence',
  start(X) { X.k0 = X.times >= 5 ? .74 : X.times * .1; },
  // it really goes
  tick(X) { const u = clamp((X.t - 4) / 60); SC.toward('gone', lerp(X.k0, 1, u * u * (1.6 - .6 * u)), .3); }, away() { SC.toward('gone', low(), 2.5); } });
})();
