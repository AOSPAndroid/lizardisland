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
  cam: { back: 3.3, side: 1.35, up: 1.5, dx: .6, dy: 1.15, fov: 42 }, tall: { back: 4.4, dx: 1, dy: 2.2, fov: 60 },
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
  for (const rect of [[-460, 470.5, 900, 900], [-460, 330, -262.2, 470.5]]) SC.mirror(W, { rect, y: -.35, calm: .75, mud: 0, solid: 1, nx: 4, nz: 4, near: (m) => (m.z > 380 || rect[2] < 0 && m.x < -180 && m.z > 240) && m.y < 30, boxes: () => HILLS.flatMap(([x0, z0, x1, z1, h]) => Array.from({ length: 18 }, (_, i) => { const u = (i + .5) / 2, w = (x1 - x0) / 9, y = h * (.55 + .45 * Math.sin(u * 1.9 + x0)) * Math.sin(u / 9 * PI) ** .6; return [x0 + w * i / 2, z0, x0 + w * (i + 1) / 2, z1, y]; })), lights: () => [], span: 300 });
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

// ================= birds, a few at a time, all in one piece: a V each. at(i, x, y, z, which way, how far open)
const flock = (X, n, c = 0xaab4dc) => { const g = new THREE.BufferGeometry(), p = new Float32Array(n * 18), a = new THREE.BufferAttribute(p, 3), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, fog: false })); g.setAttribute('position', a); m.frustumCulled = false; X.W.root.add(m); X.bits.push(m);
  return { m, done() { a.needsUpdate = true; }, at(i, x, y, z, r, w, s = 1) { const fx0 = Math.sin(r), fz = Math.cos(r), l = .62 * s, q = Math.cos(w) * l, u = Math.sin(w) * l; let k = i * 18; for (const e of [-1, 1]) for (const [b, o, h] of e > 0 ? [[.24 * s, 0, .09 * s], [-.2 * s, 0, -.12 * s], [-.12 * s, q, u]] : [[-.2 * s, 0, -.12 * s], [.24 * s, 0, .09 * s], [-.12 * s, q, u]]) { p[k++] = x + fx0 * b + fz * o * e; p[k++] = y + h; p[k++] = z + fz * b - fx0 * o * e; } } }; };
const keep = (m) => { m.frustumCulled = false; return m; }; // it's small and it's a long way off, and it's what you came for
const pap = (X, f, o) => keep(X.paper(f, o));
const nt = () => RH.HS && RH.HS.farm, calmly = matchMedia('(prefers-reduced-motion: reduce)');
RH.CITY.D.push((C) => C.W.tick(() => { const f = nt(); if (f && f.visible && (RH.me.z > -243 || RH.me.y < 24)) f.visible = false; // the view from the Top stays at the Top
  const h = C.W.hzs, n = SC.now(), v = n === 'stars' || n === 'storm' || n === 'glow' ? 0 : 1; if (h && h.t && h.t.layers.mask !== v) h.t.layers.mask = v; })); // and nobody flies over these two
// that long wall behind Little Hope, with nothing on it, has to have something on it by law
for (const [x, z] of [[-430, -353], [-352, -353], [-276, -353], [-276, -430]]) SC.lights.add.push([x, 42.4, z, 0xff3018, 5, 'dc', 2]);

// ================= the swings at the primary. Somebody's on the other one, a bit behind you
const swing = (b) => { for (const q of [-.24, .24]) b.rod([q, 0, 0], [q, -2.2, 0], .018, 0x9a9aa8, { n: 4 }); b.box(0, -2.24, 0, .6, .06, .26, 0x2a2a34); };
SC.seat({ id: 'vw_swing', area: 'city', town: 'west', x: -181.95, y: 0, z: -70, f: PI, h: .62, at: [-181.95, 0, -70.5],
  cam: { hold: 1, back: 4.4, side: -2.5, up: 1.15, dx: 1.7, dy: 1.7, fov: 54 }, tall: { back: 5.4, side: -.8, up: 1.4, dy: 2.4, fov: 64 },
  start(X) { X.old = X.W.root.children.filter(o => o.isMesh && Math.abs(o.position.x + 181) < .01 && Math.abs(o.position.y - 2.8) < .01 && Math.abs(o.position.z + 70) < .01); X.p = [-181.95, -180.05].map(x => { const m = X.part(swing); m.position.set(x, 2.8, -70); return m; });
    if (X.n) { const c = X.part(b => { b.box(.26, -2.2, .02, .1, .05, .34, 0xf0b820); b.box(.33, -2.9, .1, .05, .74, .2, 0xf0b820); b.box(.33, -3.12, .1, .06, .1, .22, 0xc88a10); }); X.p[1].add(c); X.w = 1; } },
  tick(X, dt) { for (const o of X.old) o.visible = false; const W0 = 1.9, k = calmly.matches ? .25 : 1, A = .3 * k * ease(X.t / 9), th = Math.sin(X.t * W0) * A, late = X.gone ? 0 : .62 * (1 - ease((X.t - 88) / 6)), t2 = X.t * W0 - late, B2 = .3 * k * (X.w ? 1 : ease((X.t - 6) / 10)), m = RH.me;
    X.p[0].rotation.x = th; X.p[1].rotation.x = Math.sin(t2) * B2; m.z = -70 - Math.sin(th) * 2.2; m.y = 2.2 * (1 - Math.cos(th)); const s = Math.floor(X.t * W0 / PI); if (s !== X.cr && A > .1) { X.cr = s; if (s % 4 === 1) fx('rope'); } },
  away(X) { for (const o of X.old) o.visible = true; } });

// ================= the water tower. The clock on the Hill has a go at being eight minutes past
const CKX = -172, CKY = 31.4, CKZ = -185, face = (b) => { const r = 2.9; b.push(0, 0, 0, 0, 1, Q); b.cyl(0, 0, 0, r * .95, .05, 0xfff0c8, { n: 28, emi: 1.15 }); b.pop(); for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.push(Math.sin(a) * r * .8, Math.cos(a) * r * .8, .07, 0, 1, 0, -a); b.box(0, -r * .06, 0, r * (i % 3 ? .035 : .07), r * .13, .02, 0x2a2030); b.pop(); } b.push(0, 0, .09, 0, 1, 0, -(2 + 7 / 60) * PI / 6); b.box(0, -.29, 0, .25, r * .55, .02, 0x2a2030); b.pop(); b.blob(0, 0, .12, .42, .42, .05, 0x2a2030, { e: 1, u: 9, v: 5 }); }, Q = PI / 2;
SC.seat({ id: 'vw_tower', area: 'city', town: 'west', x: -222.8, y: 17, z: -68.3, f: 3.06, r: 1.2, cam: { dy: 1.7, up: 1.6, side: 1.3, fov: 54 }, tall: { back: 4.4, dx: 1.2, dy: 3, fov: 62 },
  start(X) { X.fl = flock(X, 15); X.fl.m.visible = false; X.h = [0, -Q].map(r => { const f = keep(X.part(face)), h = keep(X.part(b => b.box(0, -.29, 0, .15, 2.44, .02, 0x2a2030))); for (const [m, d] of [[f, 4.03], [h, 4.15]]) { m.position.set(CKX + Math.sin(r) * d, CKY, CKZ + Math.cos(r) * d); m.rotation.order = 'YXZ'; m.rotation.y = r; } h.rotation.z = -7 * PI / 30; return h; });
    if (X.n) { X.sit = 1; X.fl.m.visible = true; } },
  stay: [[13, (X) => { X.go = X.t; fx('tock'); }]],
  tick(X) { const F = X.fl, z = ease((X.t - 8) / 6) * (1 - ease((X.t - 32) / 8)), sh = X.shot; // lean in a bit
    sh.fov -= z * (innerHeight > innerWidth ? 18 : 16); sh.look[0] = lerp(sh.look[0], -217.6, z * .7); sh.look[1] += z * .1;
    if (X.sit && !X.go) { for (let i = 0; i < 15; i++) i < 3 ? F.at(i, -224.6 + i * .62, 18.12, -72.4, .4 + i * 1.1, -1.25, .5) : F.at(i, 0, -90, 0, 0, 0, .01); F.done(); } if (!X.go) return;
    const u = X.t - X.go, k = ease(u / .5) - ease((u - 7.5) / .9), a = 7 + k + (u > .5 && u < 1.1 ? Math.sin(u * 30) * .06 : 0); for (const h of X.h) h.rotation.z = -a * PI / 30; if (u > 7.4 && !X.bk) { X.bk = 1; fx('tock'); }
    // they weren't expecting it. Out they come, round, and in again
    F.m.visible = u > .5 && u < 17; if (!F.m.visible) return; const v = u - .5; for (let i = 0; i < 15; i++) { const r0 = RH.rnd(i * 3.7), o = clamp((v - r0 * 1.1) / 15), s = Math.sin(o * PI), th = o * PI * 2 * (1.25 + r0 * .3) + r0, R = s * (17 + r0 * 13), d = .55; const x = CKX - 3 - Math.sin(th) * R * 1.25, z = CKZ + 7 + s * 26 + Math.cos(th) * R * .5, y = CKY + 6 + s * (9 + RH.rnd(i * 9) * 9) + Math.sin(v * 1.3 + i) * .8, th2 = th + .1; const x2 = CKX - 3 - Math.sin(th2) * R * 1.25, z2 = CKZ + 7 + s * 26 + Math.cos(th2) * R * .5; o <= 0 || o >= 1 ? F.at(i, 0, -90, 0, 0, 0, .01) : F.at(i, x, y, z, Math.atan2(x2 - x, z2 - z), i === 7 && u > 3 && u < 8 ? .2 : Math.sin(v * 13 + i * 2) * d + .15, 2); } F.done(); } });

// ================= the Top. They turn it all off, a street at a time, and then they turn it back on, and have a look at what's moved
const TOPS = { sky: 340, air: 150, south: 170, east: 40, mall: 60, farm: 40, west: -40, city: -90, isle: -160, off: -130, cap: -170, north: -190, eb: -250 };
Object.assign(SC.SKY.glow, { mid: 0x7a4470, low: 0xf08a50, sun: 0xffb060, at: [.42, -.03, .06], tone: [.58, .4, .2, .1], glow: [.86, .3, .55, 0], cloud: [.62, .3, .05, .008], hemi: [0x6a66b8, 0x3a2430, .15], lamp: [0xb0a0d0, .18], inks: [0x0c0a18, 0x70507c, 0xffe8cc, 8.4, .2] });
SC.zone({ sky: 'glow', area: 'city', secs: 12, when: (m) => { const w = RH.S.wx; return m.y > 60 && m.z < -243 && m.x < -61 && !!w && w.k > .4; } });
const cut = (f, u, g) => { // the lights in the picture of it, by how far south they are
  const m = f.material; if (!m.uniforms.cu) { m.uniforms.cu = { value: 1e4 }; m.uniforms.ca = { value: 0 }; m.vertexShader = m.vertexShader.replace('uniform float t;', 'uniform float t,cu,ca;').replace('gl_Position=', 'if(ink.a>.5&&length(position.xz)<1100.){float s=mix(position.z,-335.+length(position.xz-vec2(-165.,-335.)),ca)+18.*sin(floor(position.x/42.)*2.7);off=step(cu,s);}gl_Position=').replace(/}\s*$/, 'if(off>.5)gl_Position=vec4(9.,9.,9.,1.);}').replace('void main(){', 'void main(){float off=0.;'); m.needsUpdate = true; } m.uniforms.cu.value = u; m.uniforms.ca.value = g; };
SC.seat({ id: 'vw_roof', area: 'city', town: 'nt', x: -192.8, y: 104.3, z: -373.5, f: .12, sky: 'glow', cam: { back: 3.9, side: 1.4, up: 1.75, dy: -1.1, fov: 56 }, tall: { back: 4.8, up: 2.2, dy: -.6, fov: 64 },
  stay: [[12, (X) => { X.c = X.t; fx('power'); }], [25.5, (X) => { X.k = 1; X.g0 = X.W.group[0]; X.W.group[0] = .02; fx('thump'); }], [29.5, (X) => { X.W.group[0] = X.g0; X.k = 0; X.c2 = X.t; fx('zap'); }]],
  tick(X) { const f = nt(); if (!f || !X.c) return; const u = X.c2 ? lerp(-420, 560, ease((X.t - X.c2) / 13)) : lerp(540, -420, ease((X.t - X.c) / 13.5)); cut(f, u, X.c2 && X.n ? 1 : 0); for (const k in TOPS) SC.lights.power(k, TOPS[k] < u ? 1 : 0); },
  away(X) { if (X.k) X.W.group[0] = X.g0; const f = nt(); if (f) cut(f, 1e4, 0); for (const k in TOPS) SC.lights.power(k, 1); } });

// ================= the river steps. She knows her own way over
const LIT = (x0, z0, x1, z1, y) => { let l = null, w = null; return () => { const W = RH.W; if (w !== W || !l || l.n !== W.L.length) { w = W; l = W.L.filter(q => q.x > x0 && q.x < x1 && q.z > z0 && q.z < z1 && q.y > y + 1.5).map(q => ({ x: q.x, y: q.y, z: q.z, c: q.rgb || [1, .7, .4], s: clamp(q.int / 2, .5, 1.6), k: 1 })); l.n = W.L.length; } return l; }; };
RH.piece('eb', (C, W) => { SC.mirror(W, { rect: [-49.5, -371, 40, -263], y: -1.27, calm: .2, nx: 8, nz: 8, near: (m) => m.z < -258 && m.z > -376 && m.x > -58 && m.x < 60 && m.y > -2, boxes: () => (RH.TOWNS.eb.plan.b || []).map(([x, z, w, d, h]) => [x - w / 2, z - d / 2, x + w / 2, z + d / 2, h]), lights: LIT(-60, -385, 60, -250, -1.3) }); });
SC.seat({ id: 'vw_steps', area: 'city', town: 'eb', x: -30, y: 0, z: -288.8, f: 3.62, h: .5, cam: { hold: 1, back: 3.3, side: -2.5, up: 1.95, dx: -1.4, dy: .5, fov: 52 }, tall: { back: 3.6, side: -1, up: 2, dx: .9, dy: 1.5, fov: 66 },
  start(X) { const F = X.F = RH.EB && RH.EB.ferry; if (X.n && F && !F.hid) { X.g = X.part(b => { RH.DAY.guy(b, .1, .32, -.4, PI, { sit: 1, i: 5, top: 0x2c3446, hair: 0x4a2c1c }); b.blob(.1, 1.36, -.42, .36, .14, .34, 0xf0b820, { e: .8 }); b.box(.1, .95, -.62, .3, .42, .16, 0x9a7440); }); } },
  stay: [[8, (X) => { const F = X.F; if (F && !F.hid && !F.d) { F.d = F.u < .5 ? 1 : -1; fx('bell'); } }], [26, (X) => { const F = X.F; if (F && !F.hid && !F.d) { F.d = F.u < .5 ? 1 : -1; } }]],
  tick(X) { if (X.g) { X.g.position.set(X.F.x, X.F.y - .02, X.F.z); X.g.rotation.y = X.F.f; } } });

// ================= Coffin Row. Somebody's going to bed, all the way along
const BEDS = [-228.3, -225.7, -223.3, -220.7, -218.3, -215.7, -213.3, -210.7, -208.3, -205.7, -203.3, -200.7], bed = (b, x, e = .85) => { b.box(x, 2.88, 148.16, 1, 1.25, .04, 0xffb458, { emi: e }); b.box(x, 2.88, 148.2, .07, 1.25, .05, 0x3a2c2a); b.box(x, 3.47, 148.2, 1, .07, .05, 0x3a2c2a); };
SC.seat({ id: 'vw_cut', area: 'city', town: 'south', x: -196.45, y: 0, z: 178.7, f: 3.4, h: .5, cam: { hold: 1, back: 4.1, side: -1.5, up: 2.2, dx: 0, dy: .5, fov: 50 }, tall: { back: 3.1, side: .3, up: 2, dy: 1.3, fov: 64 },
  start(X) { X.i0 = 0; X.b = pap(X, b => { for (const x of BEDS.slice().reverse()) bed(b, x); }, { thin: .8, amb: [.2, .2, .24] }); X.nv = X.b.geometry.attributes.position.count / BEDS.length; },
  tick(X) { const n = BEDS.length - (X.n ? 1 : 0), i = clamp(Math.floor((X.t - 9) / 1.7), 0, n) | 0; if (!X.late && X.i0 < i) { X.i0 = i; X.b.geometry.setDrawRange(0, (BEDS.length - i) * X.nv); fx('tick'); } },
  // the one that's left. It was on for you
  late: [90, (X) => { X.late = 1; X.b.geometry.setDrawRange(0, 0); fx('tick'); }] });

// ================= the runway. This one's got nobody to wave at
SC.seat({ id: 'vw_runway', area: 'city', town: 'air', x: 84, y: 0, z: 204, f: 1.57, h: .4, pose: 'sit', cam: { side: 1.35, up: 1.25, dy: 1.75, fov: 54 }, tall: { back: 4.4, up: 1.3, dy: 3.2, fov: 66 },
  start(X) { const A = RH.AIR, L = A && A.fl; if (!L) return; if (!L.job) { L.job = 1; X.held = 1; for (const p of [A.p1, A.p2]) if (p) p.visible = false; }
    X.pl = X.part(b => { A.plane(b, { c1: 0x6a6e80, st: 0x3a3e54, tail: 0x3a3e54, by: 0x4a4e60, wg: 0x565a6c, nowin: 1, far: 1, solid: 0 }); for (const s of [-1, 1]) { b.blob(s * 1.9, 3.2, 3.2, .6, .6, .3, 0xfff4d8, { e: 1, emi: 3 }); b.blob(s * 3.2, 2.7, 0, .3, .3, .6, 0xfff4d8, { e: 1, emi: 2 }); } b.blob(0, 2.1, -3, .4, .3, .4, 0xff3020, { e: 1, emi: 3 }); b.blob(0, 9.9, -16.6, .4, .4, .4, 0xffffff, { e: 1, emi: 3 }); if (X.n) for (const s of [-1, 1]) b.box(s * 1.9, 4.12, 6, .06, .5, .42, 0xffd080, { emi: 2.4 }); }); keep(X.pl).visible = false; X.pl.rotation.order = 'YXZ'; },
  stay: [[11, (X) => { X.p0 = X.t; }], [19, () => { fx('jet'); }]],
  tick(X) { const m = X.pl; if (!m || !X.p0) return; const u = X.t - X.p0, x = -140 + u * 50; m.visible = u < 15; if (!m.visible) return; const g = clamp((x - 60) / 150), y = x < 170 ? 11 * (1 - ease(g)) + 2.6 + Math.max(0, 20 - x) * .07 : 2.6 + ((x - 170) / 60) ** 2 * 1.3; m.position.set(x, y, 210.5); m.rotation.set(x < 170 ? -.05 : -.05 - clamp((x - 170) / 160) * .16, Q, Math.sin(u * 1.1) * .03); if (!X.sh && x > 60) { X.sh = 1; if (!calmly.matches) RH.shake(.12); } },
  away(X) { if (X.held) RH.AIR.fl.job = 0; } });

// ================= the fire tower. The wires stop at the last pole, and nobody's told this bit of sky it's in a town
Object.assign(SC.SKY.stars, { tone: [.46, .2, .06, .12], low: 0x5a9a98, band: [.09, -.58, -.81] });
SC.zone({ sky: 'stars', area: 'city', secs: 9, when: (m) => m.x < -290 && m.z > -236 && m.z < -20 && m.y > -3 });
const SF = 4.2, sky3 = (a, el, d = 330) => [-310.5 + Math.sin(a) * Math.cos(el) * d, 25 + Math.sin(el) * d, -63 + Math.cos(a) * Math.cos(el) * d];
const star = (X) => { const m = pap(X, b => { b.quad([0, -.5, 0], [0, .5, 0], [-34, .04, 0], [-34, -.04, 0], 0xf4f8ff, { emi: 2 }); b.quad([-34, -.04, 0], [-34, .04, 0], [0, .5, 0], [0, -.5, 0], 0xf4f8ff, { emi: 2 }); b.blob(0, 0, 0, 2, 2, 2, 0xffffff, { e: 1, emi: 3 }); }, { thin: 0 }); m.visible = false; return m; };
SC.seat({ id: 'vw_stars', area: 'city', town: 'off', x: -310.5, y: 23.3, z: -63, f: SF, r: 1.5, at: [-310.5, 22.22, -62.3], how: 'sit', sky: 'stars', cam: { back: 4.3, side: 1.6, up: 1.7, dy: 2.5, fov: 56 }, tall: { back: 5, dy: 4.2, fov: 68 },
  start(X) { X.s = star(X); X.q = [];
    X.mist = pap(X, b => { for (let k = 0; k < 4; k++) { const D = 70 + k * 42, n = 26; for (let i = 0; i < n; i++) { const a = SF - 1.1 + i / n * 2.2, a2 = SF - 1.1 + (i + 1) / n * 2.2, P = (q, y) => [-310.5 + Math.sin(q) * D, y, -63 + Math.cos(q) * D], h = (j) => 6.2 + k * 1.7 + Math.sin(j * .9 + k * 2) * .9 + Math.sin(j * 2.3 + k) * .5, c = [0x1c3444, 0x213d4e, 0x274758, 0x2d5162][k]; b.quad(P(a, h(i) - 2.4 - k * .3), P(a2, h(i + 1) - 2.4 - k * .3), P(a2, h(i + 1)), P(a, h(i)), c); b.quad(P(a2, h(i + 1) - 2.4 - k * .3), P(a, h(i) - 2.4 - k * .3), P(a, h(i)), P(a2, h(i + 1)), c); } } }, { thin: .4, amb: [.4, .4, .42] });
    X.lan = pap(X, b => { b.blob(0, 0, 0, 1.1, 1.1, 1.1, 0xffb050, { e: 1, emi: 2 }); }, { thin: 0 });
    if (X.n) for (let i = 0; i < 5; i++) { const p = pap(X, b => b.blob(0, 0, 0, 4, 4, 4, 0xffffff, { e: 1, emi: 3 }), { thin: 0 }); X.q.push(p); } },
  stay: [[14, (X) => { X.f = [X.t, 0]; }], [30, (X) => { X.f = [X.t, 0]; }], [50, (X) => { X.f = [X.t, 1]; }]],
  tick(X, dt, t) { if (X.lan) { const a = SF + .55 - t * .006, d = 88; X.lan.position.set(-310.5 + Math.sin(a) * d, 13 + Math.sin(t * 2.1) * .35, -63 + Math.cos(a) * d); X.lan.visible = Math.sin(t * .37) > -.6; }
    if (X.f) { const u = (t - X.f[0]) / 1.5; X.s.visible = u < 1; if (u < 1) { const k = X.f[1] ? 1 - u : u, p = sky3(SF + .42 - k * .62, .52 - k * .3); X.s.position.set(...p); X.s.rotation.y = SF + PI; X.s.rotation.order = 'YXZ'; const s = Math.sin(clamp(k * 1.1) * PI) ** .5; X.s.scale.set(X.f[1] ? -1.5 : 1.5, s * 1.4, s * 1.4); X.s.rotation.z = X.f[1] ? .45 : .45; } else X.f = null; }
    // five, in a row, the same distance apart. Then it isn't a row, it's the edge of something, and it's turning round
    const l = X.eye ? ease((t - X.eye) / 6) : 0; X.q.forEach((p, i) => { const o = (i - 2) * .05; p.position.set(...sky3(SF - .3 + o * Math.cos(l * Q), .42 + o * Math.sin(l * Q) * 1)); p.scale.setScalar(l > 0 && i === 2 ? 1 + l * .8 : 1); }); },
  late: [90, (X) => { if (X.q.length) { X.eye = X.t; fx('hum'); } }] });

// ================= the quarry. He's still going
RH.CITY.D.push(({ W }) => SC.mirror(W, { rect: [-419.3, -5.3, -401.5, 13.5], y: 4.425, calm: .55, nx: 2, nz: 2, near: (m) => m.x < -380 && m.x > -440 && m.z > -30 && m.z < 40 && m.y > 4, boxes: () => [[-440, -40, -411, -5.4, 11], [-411, -40, -400, -7, 7.7], [-440, -5.4, -419.4, 14, 7.7], [-400, -8, -380, 30, 5.5], [-440, -90, -380, -50, 12]], lights: () => [] }));
const SG = (b, a, c) => { b.box(0, 0, 0, 2.24, 1.18, .05, 0xf2ede0, { emi: .3 }); for (const [s, y, k] of [[a, .62, .1], [c, .16, .1]]) if (s) b.text(s, 0, y, .04, Math.min(k, 1.95 / b.measure(s)), 0xb02a20, { emi: .12, th: .01 }); };
SC.seat({ id: 'vw_board', area: 'city', town: 'farm', x: -416.2, y: 4.77, z: 14.8, f: 2.95, h: .42, cam: { hold: 1, back: 3.9, side: 2.1, up: 1.8, dx: .1, dy: 1.5, fov: 54 }, tall: { back: 4.6, side: .5, up: 2.1, dx: -3.6, dy: 2.6, fov: 68 },
  start(X) { X.sg = keep(X.part(b => X.n ? SG(b, 'IL EST SORTI', '') : SG(b, 'NE PAS PLONGER', 'IL DESCEND TOUJOURS'))); X.sg.position.set(-416.8, 11.78, -5.9); X.r = [];
    for (let i = 0; i < 4; i++) { const g = new THREE.RingGeometry(.93, 1, 56).rotateX(-Q), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x9fe0dc, transparent: true, opacity: 0, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })); m.position.set(-410.6, 4.43, 5.5); m.renderOrder = 2; m.visible = false; X.W.root.add(m); X.bits.push(m); X.r.push(m); } },
  tick(X, dt, t) { const T0 = 7, P = 5.2; for (let i = 0; i < 4; i++) { const u = t - T0 - i * P / 4 * 1.0, k = u / P, m = X.r[i], w = Math.floor(k); m.visible = u > 0; if (u <= 0) continue; const v = k - w; m.scale.set(.2 + v * 6.8, 1, .2 + v * 6.8); m.material.opacity = .5 * (1 - v) ** 1.6; if (i === 0 && w !== X.dw) { X.dw = w; if (w % 2 === 0) fx('drip'); } } },
  late: [90, (X) => { X.lose(X.sg); X.sg = keep(X.part(b => SG(b, 'AH NON, PARDON', ''))); X.sg.position.set(-416.8, 11.78, -5.9); fx('squeak'); }] });

// ================= Horn Island, the far side. It's been due since the harbour board opened
Object.assign(SC.SKY.storm, { sun: 0xb8e0d8, at: [1.12, -.01, .06], glow: [.66, .2, .35, 0] }); // it's clearing, out there. It's been clearing for years
SC.zone({ sky: 'storm', area: 'city', secs: 10, when: (m) => m.x > 256 && m.z < -100 && m.z > -215 && m.y > -3 && m.y < 30 });
// it's put away between flashes, not switched off: a thing that's off when the town is sorted stays off
const ship = (b) => { const D = 0x05060c; b.quad([-46, -1, 0], [44, -1, 0], [52, 9, 0], [-50, 9.6, 0], D); b.quad([44, -1, 0], [-46, -1, 0], [-50, 9.6, 0], [52, 9, 0], D); b.box(-14, 9, 0, 50, 3.4, .4, D); b.box(-15, 12.2, 0, 42, 3, .4, D); b.box(-3, 15, 0, 15, 3, .4, D); for (let i = 0; i < 4; i++) { b.push(-31 + i * 10.5, 14.8, 0, 0, 1, 0, .1); b.box(0, 0, 0, 4.4, 10, .4, D); b.pop(); } for (const [x, h] of [[34, 24], [-42, 20]]) b.box(x, 8, 0, .5, h, .3, D); b.rod([34, 31, 0], [-42, 28, 0], .3, D, { n: 3 }); };
SC.seat({ id: 'vw_storm', area: 'city', town: 'isle', x: 263, y: .52, z: -113.6, f: 1, sky: 'storm', cam: { dy: 1.4, up: 1.6, fov: 52 }, tall: { back: 4.4, dy: 2.6, fov: 64 },
  start(X) { X.sh = pap(X, ship, { y: -1.3, thin: .1 }); X.sh.position.z = -9e3; X.bu = pap(X, b => { b.cyl(0, -.3, 0, 1.1, 1, 0x3a1c1c, { n: 8, taper: .8 }); for (const s of [-1, 1]) b.rod([s * .7, .7, 0], [s * .2, 3.4, 0], .09, 0x14161c, { n: 4 }); b.box(0, 1.6, 0, .9, .1, .1, 0x14161c); b.blob(0, 2, 0, .5, .6, .5, 0x14161c); }, { y: 0, thin: .3 }); X.bl = pap(X, b => b.blob(0, 0, 0, .62, .62, .62, 0xff5a30, { e: 1, emi: 1.6 }), { y: -4.9, thin: .1 }); X.at = [0, -9e3]; if (X.n) { X.due = X.part(b => { b.box(0, 0, 0, .9, .62, .05, 0x1c2a30); b.box(0, -.04, -.01, .98, .7, .04, 0x5a4a40); b.box(0, -2.4, -.03, .09, 2.4, .09, 0x3a2c26); b.text('ATTENDU', 0, .36, .04, Math.min(.035, .76 / b.measure('ATTENDU')), 0xe8e4d8, { emi: .7, th: .01 }); b.text('2:07', 0, .08, .04, .035, 0xe8e4d8, { emi: .7, th: .01 }); }); X.due.position.set(262.05, 1.3, -109.6); X.due.rotation.y = 1 + PI; } },
  tick(X, dt, t) { { const q = calmly.matches ? 0 : 1, y = -1.3 + Math.sin(t * .8) * .16 * q, x = 260 + Math.sin(.84) * 58, z = -111 + Math.cos(.84) * 58; X.bu.position.set(x, y, z); X.bu.rotation.z = Math.sin(t * .8 + 1) * .09 * q; X.bl.position.set(x - Math.sin(X.bu.rotation.z) * 3.6, y + 3.7, t % 4 < .9 ? z : -9e3); } const f = calmly.matches ? (t % 11 > 8 ? .5 : 0) : SC.H.sky ? SC.H.sky[SC.I.flash] : 0, on = f > .06; if (on && !X.on) { const u = clamp(t / 60), a = .93 + .08 * u, d = t > 72 ? 420 : lerp(380, 150, u); X.at = [260 + Math.sin(a) * d, -111 + Math.cos(a) * d]; X.sh.rotation.y = a + PI + .14; if (t > 12 && !X.hn) { X.hn = 1; fx('horn'); } } X.on = on; X.hd = on ? .4 : (X.hd || 0) - dt; const v = X.hd > 0 && t > 3; X.sh.position.set(X.at[0], -1.3, v ? X.at[1] : -9e3); } });
})();
