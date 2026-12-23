// Flat 4B. A bed, a computer, a wall. It fills up with string as the night goes on.
RH.areas.home = {
  name: '', env: { rain: 1, dry: [-9, 5.2, -3.2, 30], sky: 1, wet: 0, ssr: 1, inks: [0x14141a, 0x55b0a6, 0xf5ecd9, 13], near: 40, den: .02, hemi: [0x6a78b0, 0x2a1c22, .26], moon: [0x9fb4ff, .55], dir: [-7, 15, -16], floor: 0, music: 'home', cam: { yaw: 0, pitch: .47, dist: 10.6, h: .9 } },
  goal: (s) => { const st = RH.ui.stage(); if (!s.f.burrow || s.f.readTo !== st) return { x: -2.6, z: -1.1, quiet: 1 }; return { x: 4.2, z: 1.2, quiet: 1 }; },
  task: (s) => { const st = RH.ui.stage(); if (!s.f.burrow) return 'Check the Burrow.'; if (s.f.readTo !== st) return 'New posts. Read them.'; return ['Go and look at the pigeons.', 'Get into WAVE 9.', 'Find a way down to Platform 0.', 'Get inside the Galleria.', 'Press 33 and hold.'][st]; },
  build(B, W, S) {
    const st = RH.ui.stage(), P = RH.props, wall = 0x5f6a62, trim = 0x3a2c26;
    B.box(0, -.2, 0, 10, .2, 7, 0x6a4a34, { pat: 'wood', wet: .16 }); B.quad([-2.9, .02, 1.9], [1.7, .02, 1.9], [1.7, .02, -1.1], [-2.9, .02, -1.1], 0x6a2f3a, { pat: 'carpet' });
    // back wall with a window cut in it, side walls, no front
    const wx = -.2, ww = 2.1, wy = 1.15, wh = 1.55; B.box((-5 + wx - ww / 2) / 2, 0, -3.1, wx - ww / 2 + 5, 3.2, .2, wall, { pat: 'paper' }); B.box((5 + wx + ww / 2) / 2, 0, -3.1, 5 - wx - ww / 2, 3.2, .2, wall, { pat: 'paper' }); B.box(wx, 0, -3.1, ww, wy, .2, wall, { pat: 'paper' }); B.box(wx, wy + wh, -3.1, ww, 3.2 - wy - wh, .2, wall, { pat: 'paper' });
    B.box(-5.1, 0, 0, .2, 3.2, 6.4, wall, { pat: 'paper' }); B.box(5.1, 0, -1.05, .2, 3.2, 4.3, wall, { pat: 'paper' }); B.box(0, 0, -2.97, 10, .16, .06, trim); B.box(-4.97, 0, 0, .06, .16, 6.4, trim); B.box(0, 3.2, -3.1, 10.4, .12, .3, 0x14161e); B.box(-5.1, 3.2, 0, .3, .12, 6.6, 0x14161e); B.box(5.1, 3.2, -1.05, .3, .12, 4.4, 0x14161e);
    for (const s of [-1, 0, 1]) B.box(wx + s * ww / 2, wy, -3.02, .1, wh, .12, 0xb8ad98); for (const y of [0, .52, 1]) B.box(wx, wy + y * wh - .04, -3.02, ww + .1, .08, .12, 0xb8ad98); B.box(wx, wy - .1, -2.88, ww + .4, .08, .34, 0xb8ad98); for (const s of [-1, 1]) B.box(wx + s * 1.36, wy - .5, -2.93, .5, wh + .75, .1, 0x3f3350);
    B.solid(-6, 0, -4, 6, 4, -2.95); B.solid(-6, 0, -4, -4.95, 4, 4); B.solid(4.95, 0, -4, 6, 4, 1); B.solid(-6, 0, 3.0, 6, 4, 4); B.solid(4.95, 0, 2.1, 6, 4, 4);
    // city glimpsed through the glass
    for (let i = 0; i < 9; i++) B.box(-20 + i * 5 + RH.rnd(i) * 2, -14, -26 - RH.rnd(i + 3) * 14, 4.6, 12 + RH.rnd(i + 9) * 10, 4, 0x1a2136, { pat: 'win' });
    // desk and computer
    B.box(-3.1, .72, -2.35, 2.5, .08, 1.0, 0x7a5236, { pat: 'plank' }); for (const x of [-4.2, -2]) B.box(x, 0, -2.35, .08, .72, .9, trim); B.solid(-4.4, 0, -2.95, -1.8, .8, -1.85);
    B.blob(-2.9, 1.16, -2.5, .84, .7, .62, 0xc4b896, { e: .3 }); B.box(-2.9, .94, -2.2, .62, .46, .03, 0x3fd0b8, { emi: 1.35 }); for (let i = 0; i < 5; i++) B.box(-2.98 + (i % 2) * .05, .99 + i * .08, -2.18, .34 - (i % 3) * .07, .03, .01, 0xd8fff4, { emi: 1.6 }); B.box(-2.9, .8, -1.98, .62, .04, .2, 0xb8ac8c); B.box(-4.0, .8, -2.4, .3, .42, .5, 0xb8ac8c); B.cyl(-2.1, .8, -2.1, .06, .12, 0xd8d0c0, { n: 7 }); B.cyl(-2.28, .8, -2.36, .06, .12, 0x7a3a34, { n: 7 }); for (let i = 0; i < 5; i++) B.box(-3.75 + RH.rnd(i) * .12, .8 + i * .035, -2.0, .3, .03, .22, [0xd8d0c0, 0xb8b0a0][i % 2]);
    B.box(-2.9, .42, -1.35, .52, .07, .5, 0x2c3140); B.box(-2.9, .5, -1.1, .5, .62, .07, 0x2c3140); B.cyl(-2.9, 0, -1.35, .05, .42, 0x15161c); W.light({ x: -2.9, y: 1.3, z: -1.75, col: 0x58e0cc, int: 1.5, range: 5.5 });
    // the board on the wall
    B.box(2.35, 1.1, -2.96, 2.2, 1.45, .06, 0x6e4c32, { pat: 'plank' }); B.box(2.35, 1.16, -2.92, 2.06, 1.33, .03, 0x8a6a48, { pat: 'leaf' }); const n = 3 + st * 5; for (let i = 0; i < n; i++) { const x = 1.5 + RH.rnd(i * 3.3) * 1.7, y = 1.3 + RH.rnd(i * 5.1) * .95; B.box(x, y, -2.9 + i * .002, .2, .2, .02, 0xe6dcc6); B.box(x, y + .06, -2.885 + i * .002, .15, .11, .01, [0x2a3a50, 0x50302a, 0x2a4a3a][i % 3]); }
    // bed, bedside lamp, kitchenette, bookshelf, laundry
    B.box(3.7, .12, -.95, 2.1, .3, 3.3, 0x3a2a22, { pat: 'plank' }); B.blob(3.7, .52, -.95, 2.02, .34, 3.2, 0xb8b4b0, { e: .3 }); B.blob(3.7, .6, -.35, 2.1, .3, 2.1, 0x35507a, { e: .3 }); B.blob(3.7, .74, -2.2, 1.3, .26, .5, 0xd8d4cc, { e: .5 }); B.solid(2.65, 0, -2.6, 4.8, .55, .7);
    B.box(2.3, 0, -2.35, .5, .55, .5, 0x4a3226, { solid: 1 }); B.cyl(2.3, .55, -2.35, .05, .3, 0x2a2a30); B.cyl(2.3, .82, -2.35, .2, .24, 0xffc878, { taper: .6, emi: 1.4, open: 1 }); W.light({ x: 2.3, y: 1.3, z: -2.0, col: 0xffa850, int: 1.5, range: 6.5 });
    B.box(-4.55, 0, .7, .8, .9, 2.4, 0xa89a80, { pat: 'plank', top: 0x4a4f58, solid: 1 }); B.box(-4.55, .9, 1.3, .5, .05, .5, 0x15161c); B.blob(-4.55, 1.07, 1.3, .3, .26, .3, 0xb03a30, { e: .8 }); B.rod([-4.55, 1.1, 1.42], [-4.55, 1.2, 1.56], .03, 0xb03a30); B.box(-4.75, 1.7, .7, .5, .7, 2.2, 0xa89a80, { pat: 'plank' }); B.cyl(-4.45, .9, .3, .07, .13, 0xd8d0c0, { n: 7 }); B.cyl(-4.5, .9, .05, .07, .13, 0x4a7a8a, { n: 7 });
    P.shelf(B, -4.35, 0, -.95, 1.05, 2.0, .34, 0x4a3226, [0x8a3a30, 0x35507a, 0xb8a06a, 0x3a6a54, 0x6a4a78, 0xd0c4a8]); B.blob(1.6, .1, 1.9, .7, .22, .6, 0x4a5a78, { e: .8 }); B.blob(1.9, .12, 2.1, .4, .2, .4, 0x8a8078, { e: .8 }); B.box(.3, 0, -2.6, .55, .5, .4, 0x8a5a3a, { pat: 'plank' });
    // the picture by the bed
    B.box(4.3, 1.25, -2.94, .5, .4, .04, 0x2a1c18); B.box(4.3, 1.29, -2.91, .42, .32, .02, 0xd8c8a0); B.box(4.24, 1.33, -2.895, .08, .2, .01, 0x33506a); B.box(4.24, 1.51, -2.895, .1, .04, .01, 0xe8b830); B.box(4.38, 1.33, -2.895, .07, .12, .01, 0xe8e0d0); B.box(4.36, 1.44, -2.895, .02, .06, .01, 0xe8e0d0); B.box(4.4, 1.44, -2.895, .02, .06, .01, 0xe8e0d0);
    // door
    B.box(5.05, 0, 1.55, .12, 2.15, 1.05, 0x6a4030, { pat: 'plank' }); B.box(5.08, 0, 1.55, .1, 2.3, 1.25, trim); B.box(4.97, 1.0, 1.2, .06, .1, .06, 0xd8b050); B.box(5.0, .02, 1.55, .3, .02, .95, 0xffb060, { emi: 1.1 }); W.light({ x: 4.6, y: .4, z: 1.55, col: 0xffa040, int: .7, range: 3 });
    W.spawn('bed', 2.1, 0, .1, -.9); W.spawn('door', 4.1, 0, 1.5, -1.57);
    W.calm.push({ x: -4, z: 1, r: 1.8, k: 9 });

    W.door({ x: 4.4, z: 1.5, r: 1.3, label: 'GO OUT', locked: (s) => !s.f.burrow ? 'The Burrow first. You’ll only worry about it on the stairs.' : s.f.readTo !== RH.ui.stage() ? 'There are new posts. You can’t leave with new posts.' : '', to: ['elm', 'home'] });
    W.door({ x: -2.9, z: -1.3, r: 1.35, label: 'THE BURROW', fn: () => RH.areas.home.computer(W, S) });
    W.door({ x: 2.3, z: -1.6, r: 1.1, label: 'THE BOARD', when: (s) => s.f.phone, fn: () => RH.ui.board() });
    W.door({ x: 4.2, z: -2.3, y: .55, r: 1.2, label: 'LOOK AT IT', fn: () => RH.scene(async () => { RH.shot = { pos: [4.0, 1.75, -1.2], look: [4.28, 1.45, -2.95], k: 5 }; await RH.say(['', 'You and your dad. You’re wearing the ears. He’s wearing the hat.'], ['', 'He was a lineman. On the nineteenth of November 1999 he went to work, and at 2:07 the city went dark.'], ['', 'It came back eleven minutes later. He didn’t.']); S.f.photo = 1; }) });
    W.door({ x: -4.0, z: 1.2, r: 1.2, label: 'MAKE TEA', fn: () => { S.ob = Math.max(4, S.ob - 45); RH.audio.fx('reel'); RH.ui.toast('Tea. The eye closes a little.'); RH.gfx.bits.burst({ x: -4.5, y: 1.3, z: 1.3 }, 8, { c: [.5, .5, .55], sp: .4, up: 1.4, g: -1, s: .1, life: 1.2 }); RH.save(); } });

    // more string across the room every time you come home
    W.extra = []; const nail = (i) => { const r = RH.rnd(i * 9.7), q = RH.rnd(i * 4.3); return i % 3 === 0 ? { x: -4.9, y: 1.2 + r * 1.7, z: -2.6 + q * 4 } : i % 3 === 1 ? { x: -4.6 + r * 9.2, y: 2.72 + q * .35, z: -2.93 } : { x: 4.9, y: 1.4 + r * 1.6, z: -2.6 + q * 3 }; };
    for (let i = 0; i < st * st * 3 + st * 2; i++) W.extra.push({ a: nail(i), b: nail(i + 1), sag: .12, w: .022, glow: 1 });
    if (S.f.start && st === 2 && !S.f.soup) { const d = W.npc('dana', .7, 0, .9, 2.6, { talk: () => RH.areas.home.dana(W, S, d), fresh: 1 }); B.blob(-.1, .14, 1.6, .34, .28, .34, 0xc8c0b0, { e: .7 }); W.dana = d; }
    if (st === 3) { const r = RH.cast.rabbit(); r.root.position.set(3.7, .76, .2); r.root.rotation.y = -.7; W.root.add(r.root); W.tick((dt, t) => { r.head.rotation.x = .1 * Math.sin(t * 7) * (t % 4 < 1 ? 1 : 0); r.root.visible = Math.hypot(RH.me.x - 3.7, RH.me.z - .2) > 1.9 && r.root.visible; }); }
  },
  async computer(W, S) {
    RH.me.x = -2.9; RH.me.z = -1.34; RH.me.face = Math.PI; RH.me.pose = 'type'; RH.me.sitH = .92; RH.shot = { pos: [-1.2, 1.9, .5], look: [-2.8, 1.05, -2.2], k: 5 }; RH.locked = true; await RH.wait(750); RH.locked = false; await RH.ui.burrow(); RH.me.pose = null; RH.shot = null; RH.me.z = -.95;
    const st = RH.ui.stage(), first = S.f.readTo !== st; S.f.readTo = st;
    if (!S.f.burrow) { S.f.burrow = 1; RH.scene(async () => { RH.shot = { pos: [.1, 1.75, 1.6], look: [-.2, 1.85, -3], k: 2.5 }; await RH.say(['YOU', 'Eleven pigeons.'], ['', 'You take your phone, for the camera. You take the ball of red string, for the wall. You put the ears on.'], ['YOU', 'I’m only going to look.']); S.f.phone = 1; RH.ui.toast('Photograph what matters. Tie it together on the BOARD.', 4); }); }
    else if (first && st === 1) RH.scene(async () => { RH.audio.fx('ring'); await RH.wait(500); await RH.say(['', 'The answering machine is blinking.'], ['DANA', 'Hey. It’s me. It’s two in the morning, so I know you’re up. I’m on shift till six.'], ['DANA', 'I’m not going to tell you there’s nothing out there. Just ring me from the box if it gets loud, all right?'], ['DANA', 'And eat something that isn’t cereal.']); S.f.dana1 = 1; });
    else if (first && st === 3) RH.scene(async () => { await RH.say(['YOU', '2003. 2004. 2005. 2006. Same night, every year since.'], ['', 'The nineteenth of November is your birthday. You’ve never told the Burrow that.'], ['YOU', 'Pigeons. Numbers. Train. Lift.'], ['YOU', 'He’s giving me directions.']); });
    RH.save();
  },
  async dana(W, S, d) {
    await RH.say(['DANA', 'Your door was open. There’s string on your ceiling.'], ['DANA', 'I brought soup. You can explain the ceiling while you eat it.']);
    const a = await RH.ask([S.end[2] === 'truth' ? 'There are twelve people down there. She reads out their rota.' : 'WAVE 9 is putting numbers in people’s heads.', 'You wouldn’t believe me.', 'I think it’s about my dad.']);
    if (a === 0) await RH.say(...(S.end[2] === 'truth' ? [['DANA', '…Okay. That’s a much stranger thing than I came here to talk you out of.'], ['DANA', 'And it’s sadder. Conspiracies aren’t usually sad. That’s how I know you didn’t get it off a forum.']] : [['DANA', 'Is that what you saw, or what you read?'], ['DANA', 'I’m asking. Go back and look, if you need to. The board’s not going anywhere.']]));
    if (a === 1) await RH.say(['DANA', 'I don’t have to believe you. I just have to know where you are.']);
    if (a === 2) await RH.say(['DANA', '…Yeah. I thought it might be.'], ['DANA', 'You put those ears on every November. I never said anything.']);
    await RH.say(['DANA', 'Go on, then. Go and look. I’ll lock up.'], ['DANA', 'Ring me when you’re out the other side.']); S.f.soup = 1; S.ob = 4; d.talk = null; d.pose = 'idle'; RH.ui.toast('Soup. The eye closes.');
  },
  enter(W, S) { if (S.f.start && !S.f.up) { S.f.up = 1; RH.S.ob = 10; RH.scene(async () => { await RH.wait(900); await RH.say(['', 'It’s 2:07 AM. The computer’s awake, so you are too.']); }); } else if (W.dana) RH.scene(async () => { RH.me.face = -1.4; await RH.wait(500); await RH.talkNow(W.dana); }); }
};
RH.talkNow = async (n) => { RH.talking = n; const m = RH.me; RH.shot = { pos: [(n.x + m.x) / 2 + 1, 2.0, (n.z + m.z) / 2 + 5], look: [(n.x + m.x) / 2, .95, (n.z + m.z) / 2], k: 4 }; await n.talk(RH.W, RH.S, n); RH.talking = null; };
