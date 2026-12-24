// Flat 4B. A bed, a computer, a window. You start here, and you can always come back. It fills up with string.
RH.areas.home = {
  close: 1,
  name: '', env: { rain: 1, dry: [-9, 5.2, -3.2, 30], sky: 1, wet: 0, ssr: 0, inks: [0x16141e, 0xe8944a, 0xf7edd9, 7.6, .30], near: 40, den: .02, hemi: [0xa0a8e0, 0x5a3a40, .52], moon: [0x9fb4ff, .6], dir: [-7, 15, -16], floor: 0, music: 'home', cam: { yaw: 0, pitch: .47, dist: 10.6, h: .9 } },
  goal: (s) => s.f.phone ? { x: -.2, z: -2, quiet: 1 } : { x: -2.6, z: -1.1, quiet: 1 },
  task: (s) => s.f.phone ? 'Go out and look. There’s the window.' : 'Check 5chan.',
  build(B, W, S) {
    const deep = Math.min(6, RH.truths()), P = RH.props, wall = 0x4f8a86, trim = 0x5a3426;
    B.box(0, -.2, 0, 10, .2, 7, 0xa8703f, { pat: 'wood' }); B.quad([-2.9, .02, 1.9], [1.7, .02, 1.9], [1.7, .02, -1.1], [-2.9, .02, -1.1], 0xb8464a, { pat: 'carpet' });
    const wx = -.2, ww = 2.1, wy = 1.15, wh = 1.55; B.box((-5 + wx - ww / 2) / 2, 0, -3.1, wx - ww / 2 + 5, 3.2, .2, wall, { pat: 'paper' }); B.box((5 + wx + ww / 2) / 2, 0, -3.1, 5 - wx - ww / 2, 3.2, .2, wall, { pat: 'paper' }); B.box(wx, 0, -3.1, ww, wy, .2, wall, { pat: 'paper' }); B.box(wx, wy + wh, -3.1, ww, 3.2 - wy - wh, .2, wall, { pat: 'paper' });
    B.box(-5.1, 0, 0, .2, 3.2, 6.4, wall, { pat: 'paper' }); B.box(5.1, 0, 0, .2, 3.2, 6.4, wall, { pat: 'paper' }); B.box(0, 0, -2.97, 10, .16, .06, trim); B.box(-4.97, 0, 0, .06, .16, 6.4, trim); B.box(0, 3.2, -3.1, 10.4, .12, .3, 0x24202a); B.box(-5.1, 3.2, 0, .3, .12, 6.6, 0x24202a); B.box(5.1, 3.2, 0, .3, .12, 6.6, 0x24202a);
    for (const s of [-1, 0, 1]) B.box(wx + s * ww / 2, wy, -3.02, .1, wh, .12, 0xf5ecd9); for (const y of [0, .52, 1]) B.box(wx, wy + y * wh - .04, -3.02, ww + .1, .08, .12, 0xf5ecd9); B.box(wx, wy - .1, -2.88, ww + .4, .08, .34, 0xf5ecd9); for (const s of [-1, 1]) B.blob(wx + s * 1.36, wy + .55, -2.9, .5, wh + .9, .16, 0xe8b04a, { e: .4 });
    B.solid(-6, 0, -4, 6, 4, -2.95); B.solid(-6, 0, -4, -4.95, 4, 4); B.solid(4.95, 0, -4, 6, 4, 4); B.solid(-6, 0, 3.0, 6, 4, 4);
    for (let i = 0; i < 9; i++) B.box(-20 + i * 5 + RH.rnd(i) * 2, -14, -26 - RH.rnd(i + 3) * 14, 4.6, 14 + RH.rnd(i + 9) * 10, 4, [0x3a4478, 0x5a3a5a, 0x2f5a6a][i % 3], { pat: 'win' });
    // eleven of them, on the wire outside
    P.wire(B, [-6, 2.5, -4.6], [6, 2.5, -4.6], .12, 0x17151c, .02); for (let i = 0; i < 11; i++) { const J = RH.cast.pigeon([0x6a7080, 0x9aa4b8, 0xb0b0b0][i % 3]); J.root.position.set(-1.15 + i * .19, 2.0, -4.6); W.root.add(J.root); W.tick((dt, t) => { J.head.rotation.y = Math.round(Math.sin(t * .6 + i) * 1.4) * .3; }); B.cyl(-1.15 + i * .19, 1.9, -4.6, .01, .1, 0x17151c); }
    // desk and computer
    B.box(-3.1, .72, -2.35, 2.5, .08, 1.0, 0xb07a44, { pat: 'plank' }); for (const x of [-4.2, -2]) B.box(x, 0, -2.35, .08, .72, .9, trim); B.solid(-4.4, 0, -2.95, -1.8, .8, -1.85);
    B.blob(-2.9, 1.2, -2.5, .94, .8, .66, 0xe2d6b4, { e: .3 }); B.box(-2.9, .96, -2.19, .7, .52, .03, 0xffffee, { emi: 1.1 }); B.box(-2.9, 1.4, -2.17, .7, .08, .01, 0xf0b090, { emi: 1 }); for (let i = 0; i < 3; i++) B.box(-2.9, 1.0 + i * .13, -2.17, .6, .1, .01, 0xe8c8b0, { emi: .9 }); B.box(-2.9, .8, -1.98, .62, .04, .2, 0xd8ccaa); B.box(-4.0, .8, -2.4, .3, .42, .5, 0xd8ccaa); for (let i = 0; i < 5; i++) B.cyl(-2.2 + (i % 3) * .13, .8, -2.1 - Math.floor(i / 3) * .2, .05, .12, [0xf5ecd9, 0xd05a4a, 0x5ab8c8][i % 3], { n: 8 });
    B.blob(-2.9, .45, -1.35, .56, .12, .54, 0xd05a4a, { e: .5 }); B.blob(-2.9, .82, -1.1, .54, .62, .12, 0xd05a4a, { e: .5 }); B.cyl(-2.9, 0, -1.35, .05, .42, 0x20242c); W.light({ x: -2.9, y: 1.4, z: -1.6, col: 0xfff0c0, int: 1.7, range: 6 });
    // the board on the wall
    B.box(2.35, 1.1, -2.96, 2.2, 1.45, .06, 0x8a5a34, { pat: 'plank' }); B.box(2.35, 1.16, -2.92, 2.06, 1.33, .03, 0xc8985a, { pat: 'leaf' }); const n = 3 + deep * 3; for (let i = 0; i < n; i++) { const x = 1.5 + RH.rnd(i * 3.3) * 1.7, y = 1.3 + RH.rnd(i * 5.1) * .95; B.box(x, y, -2.9 + i * .002, .22, .22, .02, 0xf5ecd9); B.box(x, y + .06, -2.885 + i * .002, .17, .13, .01, [0x3a7ab0, 0xc0503a, 0x5a9a5a][i % 3]); }
    // bed, lamp, kitchen, books, washing
    B.box(3.7, .12, -.95, 2.1, .3, 3.3, 0x6a4028, { pat: 'plank' }); B.blob(3.7, .52, -.95, 2.02, .34, 3.2, 0xf5ecd9, { e: .3 }); B.blob(3.7, .6, -.35, 2.1, .3, 2.1, 0x4a6ab0, { e: .3 }); B.blob(3.7, .74, -2.2, 1.3, .26, .5, 0xffffff, { e: .5 }); B.solid(2.65, 0, -2.6, 4.8, .55, .7);
    B.box(2.3, 0, -2.35, .5, .55, .5, 0x7a4a30, { solid: 1 }); B.cyl(2.3, .55, -2.35, .05, .3, 0x2a2a30); B.cyl(2.3, .82, -2.35, .22, .26, 0xffc878, { taper: .6, emi: 1.4, open: 1, n: 12 }); W.light({ x: 2.3, y: 1.4, z: -1.9, col: 0xffb058, int: 1.8, range: 7 });
    B.box(-4.55, 0, .7, .8, .9, 2.4, 0xe8b04a, { pat: 'plank', top: 0xf5ecd9, solid: 1 }); B.box(-4.55, .9, 1.3, .5, .05, .5, 0x20242c); B.blob(-4.55, 1.07, 1.3, .34, .28, .34, 0x4a9a9a, { e: .8 }); B.rod([-4.55, 1.1, 1.42], [-4.55, 1.2, 1.58], .03, 0x4a9a9a); B.box(-4.75, 1.7, .7, .5, .7, 2.2, 0xe8b04a, { pat: 'plank' }); W.light({ x: -3.6, y: 2, z: 1, col: 0xffd8a0, int: 1, range: 6 });
    P.shelf(B, -4.35, 0, -.95, 1.05, 2.0, .34, 0x7a4a30, [0xd05a4a, 0x4a6ab0, 0xe8b04a, 0x4a9a6a, 0x8a5aa0, 0xf5ecd9]); B.box(-.2, 0, -2.55, 1.2, .5, .5, 0xa8703f, { pat: 'plank' }); B.solid(-.8, 0, -2.8, .4, .5, -2.3);
    // the picture by the bed: you, with somebody cut out of it
    B.box(4.3, 1.25, -2.94, .6, .46, .04, 0x6a3a20); B.box(4.3, 1.29, -2.91, .52, .38, .02, 0xa8d0d8); B.box(4.2, 1.29, -2.896, .16, .34, .01, 0xffffff); B.blob(4.42, 1.38, -2.89, .12, .18, .02, 0x4a6ab0, { e: .6 }); B.blob(4.42, 1.5, -2.89, .1, .1, .02, 0xf0c6a0, { e: 1 }); B.box(4.42, 1.44, -2.885, .1, .03, .01, 0xf2c230);
    W.spawn('bed', 2.1, 0, .1, -.9); W.spawn('in', 2.1, 0, .1, -.9); W.spawn('door', 2.2, 0, 1.6, -2.6); W.calm.push({ x: 0, z: 0, r: 9, k: 9 });

    W.door({ x: -.2, z: -1.9, r: 1.25, label: 'OUT OF THE WINDOW', locked: (s) => !s.f.phone ? 'Check 5chan first. It’s 2:07. There’ll be something.' : '', fn: async () => { await RH.areas.home.leave(W); RH.go('city', 'sill'); } });
    W.door({ x: -2.9, z: -1.3, r: 1.35, label: '5CHAN', fn: () => RH.areas.home.computer(W, S) });
    W.door({ x: 2.3, z: -1.6, r: 1.1, label: 'THE BOARD', when: (s) => s.f.phone, fn: () => RH.ui.board() });
    W.door({ x: 4.2, z: -2.3, y: .55, r: 1.2, label: 'LOOK AT IT', fn: () => RH.scene(async () => { RH.shot = { pos: [4.0, 1.75, -1.2], look: [4.3, 1.45, -2.95], k: 5 }; await RH.dread.photo(); }) });
    W.door({ x: -4.0, z: 1.2, r: 1.2, label: 'MAKE TEA', fn: () => { S.ob = Math.max(4, S.ob - 45); RH.S.hp = RH.hpMax(); RH.audio.fx('take'); RH.ui.toast('Tea. The eye closes a little.'); RH.gfx.bits.burst({ x: -4.5, y: 1.3, z: 1.3 }, 8, { c: [.5, .5, .55], sp: .4, up: 1.4, g: -1, s: .1, life: 1.2 }); RH.save(); } });

    W.extra = []; const nail = (i) => { const r = RH.rnd(i * 9.7), q = RH.rnd(i * 4.3); return i % 3 === 0 ? { x: -4.9, y: 1.2 + r * 1.7, z: -2.6 + q * 4 } : i % 3 === 1 ? { x: -4.6 + r * 9.2, y: 2.72 + q * .35, z: -2.93 } : { x: 4.9, y: 1.4 + r * 1.6, z: -2.6 + q * 3 }; };
    for (let i = 0; i < deep * 5; i++) W.extra.push({ a: nail(i), b: nail(i + 1), sag: .12, w: .022, glow: 1 });
    if (deep > 1) W.npc(['watcher', 'grey', 'dana', 'owl', 'reptile'][RH.truths() % 5], .9, 0, 1.4, 2.8, { talk: () => RH.chat({ watcher: [['TALL ONE', 'We’re not here.'], ['YOU', 'You’re on my rug.'], ['TALL ONE', 'It’s a nice rug.']], grey: [['SMALL ONE', '*It’s eating your cereal. It looks up, and carries on.'.replace('*', '')]], dana: [['DANA', 'Your door was open. Your floor was, too.'], ['DANA', 'I made soup. Sit down for eleven minutes.'], ['YOU', 'It’s always eleven minutes.'], ['DANA', 'What is?']], owl: [['OWL', 'Hoot.'], ['', 'It’s leaving a leaflet on your pillow. The leaflet says HOOT.']], reptile: [['COUNCILLOR', 'I’m canvassing. Can I count on your vote?'], ['YOU', 'Are you a lizard?'], ['COUNCILLOR', 'That’s a matter for voters.']] }[['watcher', 'grey', 'dana', 'owl', 'reptile'][RH.truths() % 5]]) });
  },
  async computer(W, S) {
    RH.me.x = -2.9; RH.me.z = -1.34; RH.me.face = Math.PI; RH.me.pose = 'type'; RH.me.sitH = .92; RH.shot = { pos: [-1.2, 1.9, .5], look: [-2.8, 1.05, -2.2], k: 5 }; RH.locked = true; await RH.wait(650); RH.locked = false; const go = await RH.ui.burrow(); if (RH.going) return; RH.me.pose = null; RH.shot = null; RH.me.z = -.95; void go;
    if (!S.f.phone && S.read[S.cur]) { S.f.phone = 1; RH.save(); RH.scene(async () => { RH.shot = { pos: [.1, 1.75, 1.6], look: [-.2, 1.85, -3], k: 2.5 }; await RH.say(['YOU', 'Eleven pigeons.'], ['', 'You take your phone, for the photographs. You take the red string, for the board. You put your big coat on.'], ['YOU', 'I’m only going to look.']); }); }
  },
  // out of the window, onto the fire escape
  async leave(W) { const S = RH.S, m = RH.me, one = !S.f.out; S.f.out = 1; S.f.phone = 1; RH.locked = true; try { m.pose = null; m.place({ x: -.2, y: 0, z: -1.4, face: Math.PI }); RH.shot = { pos: [2.4, 2.3, 2.2], look: [-.2, 1.3, -3], k: 5 }; m.jump = { a: { x: -.2, y: 0, z: -1.4 }, b: { x: -.2, y: 1.2, z: -2.75 }, t: 0 }; await RH.wait(720); if (one) await RH.say(['', 'You live on the fourth floor. There’s a fire escape.'], ['', 'There’s a whole city out there, and it’s all awake, and it’s pretending it isn’t.']); RH.audio.fx('hop'); m.jump = { a: { x: -.2, y: 1.2, z: -2.75 }, b: { x: -.2, y: .8, z: -4.4 }, t: 0 }; await RH.wait(220); } finally { RH.shot = null; RH.locked = false; RH.ui.say(null); } },
  enter(W, S) { if (S.f.start && !S.f.up) { S.f.up = 1; S.ob = 10; RH.scene(async () => { await RH.wait(900); await RH.say(['', 'It’s 2:07 AM. The computer’s awake, so you are too.']); }); } }
};
