// ============================================================================
// THE RABBIT HOLE: THE MOON IS A SET. In 1969 Lunar Pictures built a Moon under cover of a beach movie (branches.js, alltrue.js: the islands'
// Stage 7) and kept it. In 1984, after the sky shut, the Avalon Lunar Program's own Luna 1 was filmed on it, moved to
// Lunar Pictures' desert lot west of Zone 51: THE TRANQUILLITY BACKLOT (Lunar Pictures), a crater field under lighting towers in
// front of a painted Earth, and SOUNDSTAGE 9 (a level: the wardrobe, the wire rig, the dust pit, the editing suite, the
// lighting desk, THE DIRECTOR).
//   COMMANDER RAY TULLOCH, in Elm Park by Tin Tom's bench, was the first man on the Moon and has never left the ground.
//   He gives you his logbook and the mission ONE SMALL STAGE: the lander, the payroll safe (the safe mini-game), a crew pass
//   off the stage manager (steal it), Stage 9, the master reel, the Director, and back to the Commander.
// Theories: THE LANDING WAS SHOT ON STAGE 9, THEY COULDN'T GO SO THEY FILMED IT (the sky has a lid; the Moon you see is a
// lamp on a dimmer), THE CREW WERE ACTORS. Every program, studio and person here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const E = (type, x, y, o) => Object.assign({ k: 'foe', type, x, y }, o);
  const S = (id, x, y, dir, o) => Object.assign({ k: 'spawn', id, x, y, dir }, o);
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const card = (id, x, y, give) => ({ k: 'chest', id, x, y, give, card: true, appear: { flag: id + '_drop' } });
  const read = (id, style, title, text) => { D.reads[id] = { style, title, pages: [].concat(text) }; };
  D.portraits = D.portraits || {};
  const who = (name, ch) => { D.portraits[name] = ch; return name; };
  const chat = (id, name, ch, lines) => { who(name, ch); D.scripts[id] = [{ who: name, say: lines }]; };
  const kit = (map, at, items, flags) => ({ map, at, st: { items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 16, weapon: 'bat' } });
  const boss = o => Object.assign({ boss: true, sight: 99, dmg: 1, coins: [0, 0] }, o);
  const Q = (id, title, req, steps) => D.quests.push({ id, title, req, side: false, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });

  Object.assign(C.foes, {
    lunadirector: boss({ name: 'THE SECOND UNIT DIRECTOR', ai: 'brawler', hp: 30, r: 3.3, speed: 27, reach: 12, windup: 0.5, lunge: 126, lungeT: 0.24, recover: 0.6, cd: [0.3, 0.8], weight: 3.5, summon: { type: 'officer', n: 2 }, enrage: { at: 0.33, speed: 34, cd: [0.18, 0.45] }, shape: 'lunadirector' }),
  });
  Object.assign(D.props, { lander: { w: 15, h: 15 }, menhir: { w: 3, h: 2.4 } });
  D.items.crewpass = { name: 'A CREW PASS', desc: '"LUNAR PICTURES. STAGE 9. CREW. LUNA 1 (1984)." Forty years out of date, and the door still takes it. Nobody ever wrapped this production.' };

  // =================================================================== the Commander, in Elm Park
  D.maps.avalon.objs.push(N('mn_tulloch', 'gent', 25, 20.6));
  const RT = who('COMMANDER RAY TULLOCH', 'gent');
  D.scripts.mn_tulloch = [
    { if: { not: 'met_tulloch' }, who: RT, say: [
      'Commander Ray Tulloch. Avalon Lunar Program. Luna 1, nineteen eighty-four. First man on the Moon. You\'ll have seen it. Everybody saw it.',
      'I\'ve never said this out loud. I never left the ground. Four days in a trailer in the desert, west of the base, then out onto a set under the lights. The dust was talc and cement. The flag waved because of a fan.',
      'My famous line was written by a man in a polo neck, and I fluffed it twice.',
      'Here. My logbook. The real one. Read day two. Then go out there and find the stage. Bring me back the reel, so I can stop pretending I remember the view.'],
      do: { set: 'met_tulloch', clue: 'moon_logbook' } },
    { if: { flag: 'stage9_boss', not: 'tulloch_told' }, who: RT, say: [
      'You found Stage 9. And the reel. Take fourteen, I\'d bet. I tripped on take thirteen.',
      'So they couldn\'t go. The rocket went up, came back down in the sea at two minutes to midnight, and the sky stayed shut. They filmed it instead, so nobody would ask why.',
      'Forty years I\'ve signed autographs for a walk across a car park. Thank you. Here. They gave me this for being brave.'],
      do: { set: 'tulloch_told', give: 'heartc' } },
    { if: { flag: 'tulloch_told' }, who: RT, say: ['I looked up at it last night. The Moon. It flickered. Just once, like a lamp. I laughed so hard Tin Tom moved benches.'] },
    { who: RT, say: ['West of Zone 51, past the fence, along the track. Lunar Pictures. The stage with the 9 on it.'] },
  ];

  // =================================================================== THE TRANQUILLITY BACKLOT (200 x 140, west of Zone 51)
  {
    const MW = 200, MH = 140, paint = [['fill', 'T'], ['y', 1, 1, MW - 2, MH - 2]], objs = [], facades = [], doors = [];
    const bld = (x0, y0, x1, y1, h) => { paint.push(['B', x0, y0, x1, y1]); if (h) paint.push(['ht', h, x0, y0, x1, y1]); };
    const front = (x0, x1, y1, style, col, sign) => facades.push(Object.assign({ x0, x1, y1, style, col }, sign ? { sign } : {}));
    // the set: a crater field in front of a painted Earth; the lot to the east, the road in from Zone 51
    bld(14, 6, 124, 10, 26); front(14, 124, 10, 'museum', [40, 60, 110], 'EARTH (PAINTED, 1984)');
    for (const [cx, cy, r] of [[40, 40, 7], [92, 34, 5], [30, 86, 9], [100, 92, 6], [70, 104, 4], [116, 60, 4], [50, 66, 3]])
      for (let dy = -r; dy <= r; dy++) { const hw = Math.round(Math.sqrt(r * r - dy * dy)); paint.push(['d', cx - hw, cy + dy, cx + hw, cy + dy]); }
    for (let k = 0; k < 9; k++) paint.push(['d', 72 + k * 3, 66 + (k % 2), 72 + k * 3, 66 + (k % 2)]);   // footprints, out from the lander
    paint.push([':', 132, 20, 196, 120], ['d', 186, 70, MW - 1, 71]);
    bld(140, 28, 184, 54, 28); front(140, 184, 54, 'warehouse', [150, 146, 140], 'STAGE 9');
    bld(140, 66, 178, 80, 14); front(140, 178, 80, 'station', [200, 196, 186], 'LUNAR PICTURES');
    bld(150, 94, 184, 108, 12); front(150, 184, 108, 'warehouse', [130, 126, 118], 'PROPS DEPT');
    doors.push([159, 80, 'boarded'], [167, 108, 'boarded']);
    objs.push(S('fromz51', MW - 1.6, 70.9, 'left'), X('toz51', MW - 1, 70, 'zone51', 'frommoon', { th: 2 }),
      P('lander', 66, 60, { id: 'mn_lander', act: 'mn_lander', label: 'LOOK' }), P('mast', 70.4, 55, { read: 'mn_flag' }), P('crater', 40, 40), P('crater', 30, 86), P('crater', 100, 92),
      P('studiocam', 66, 74.6, { read: 'mn_camera' }), P('studiocam', 88, 70.6), P('studiocam', 44, 62.6),
      P('tower', 18, 16), P('tower', 120, 16), P('tower', 18, 114), P('tower', 120, 114), P('studiolight', 52, 50), P('studiolight', 84, 50), P('studiolight', 56, 80), P('studiolight', 82, 80),
      P('safe', 136.4, 82.6, { id: 'mn_safe', act: 'mn_safe', label: 'CRACK' }), P('sign', 188, 68.4, { read: 'mn_gatesign' }), P('sign', 128, 70.4, { read: 'mn_setsign' }),
      P('crate', 186, 96), P('crate', 189, 96), P('barrel', 186, 100), P('rack', 136, 60.6), P('rack', 139, 60.6),
      N('mn_grip', 'janitor', 100, 70.6), N('mn_guard', 'cop', 192, 74.6), N('mn_actor', 'staff', 150, 58.6),
      E('officer', 160, 88), E('officer', 176, 62), E('mib', 150, 60), E('mib', 120, 74),
      E('analyst', 170, 58, { name: 'THE STAGE MANAGER', carry: 'mn_idcard' }), card('mn_idcard', 170, 58, 'crewpass'),
      E('agent', 100, 50, { if: { night: true } }), E('mib', 60, 96, { if: { night: true } }),
      L(52, 50, 34, '#f4f6ff'), L(84, 50, 34, '#f4f6ff'), L(56, 80, 30, '#f4f6ff'), L(82, 80, 30, '#f4f6ff'), L(162, 56, 22, '#ffe0b0'), L(190, 70, 18, '#a0c0ff', { flicker: 1 }),
      Z('mnz0', 0, 0, MW - 1, MH - 1, { set: 'moonset_in' }), Z('mna1', 12, 11, 126, 120, { area: 'THE SEA OF TRANQUILLITY (SET)' }), Z('mna2', 130, 18, 198, 122, { area: 'LUNAR PICTURES (THE LOT)' }));
    D.maps.moonset = { name: 'THE TRANQUILLITY BACKLOT', size: [MW, MH], theme: 'country', lowrise: true, plain: true, wallH: 14, dark: 0.55, dayDark: 0, outdoor: true, music: 'night', dayMusic: 'tense', paint, objs, facades, doors };
    // Zone 51: a track west from the road in, outside the fence
    const ZN = D.maps.zone51; ZN.paint.push(['d', 0, 16, 109, 17]);
    ZN.objs.push(X('tomoon', 0, 16, 'moonset', 'fromz51', { th: 2 }), S('frommoon', 1.6, 16.9, 'right'), P('sign', 6, 14.4, { read: 'mn_z51sign' }));
    D.places.push({ id: 'moonset', name: 'THE TRANQUILLITY BACKLOT (WEST OF ZONE 51)', map: 'moonset', at: 'fromz51', req: { flag: 'moonset_in' } });
  }
  read('mn_z51sign', 'sign', 'WEST', ['WEST: LUNAR PICTURES. CLOSED SET. NO TOURS. IT WAS NEVER HERE.']);
  read('mn_gatesign', 'sign', 'LUNAR PICTURES', ['LUNAR PICTURES. THE TRANQUILLITY BACKLOT. QUIET ON SET. THE SET HAS BEEN QUIET SINCE 1984.']);
  read('mn_setsign', 'sign', 'THE SET', ['HOT SET. DO NOT MOVE THE CRATERS. DO NOT WALK ON THE FOOTPRINTS (THEY ARE THE ORIGINALS).']);
  read('mn_flag', 'plaque', 'THE FLAG', ['A flag on a pole, stiff as a board. A wire runs from the top of it to a fan behind a rock. A label on the fan: "BREEZE (LUNAR)".']);
  read('mn_camera', 'plaque', 'A STUDIO CAMERA', ['A big studio camera on a dolly, aimed at the lander. Taped to it: "LUNA 1 - TAKE 14 - PRINT IT. NOBODY WILL CHECK."']);
  D.scripts.mn_lander = [
    { if: { noClue: 'moon_label' }, say: ['The lander. Gold foil, four spindly legs, a cabin you couldn\'t fit a man in, let alone two.', 'Inside the hatch, a stencil: "PROPERTY OF LUNAR PICTURES. LANDER (HERO). DO NOT CLIMB. DO NOT LAUNCH (IT CANNOT)."'], do: { clue: 'moon_label' } },
    { say: ['DO NOT LAUNCH (IT CANNOT).'] },
  ];
  D.scripts.mn_safe = [
    { if: { noClue: 'moon_payroll' }, say: ['A payroll safe bolted to the office wall. The dial is stiff with forty years of talc.'], ui: 'safe',
      pick: { hard: 2, say: ['Clunk. The 1984 payroll ledger, and a stack of cheques nobody cashed.', '"LUNA 1: COMMANDER (ACTOR), EQUITY RATE + LINE BONUS. PILOT (ACTOR). EXTRAS: 40 (MISSION CONTROL). DUST: 6 TONNES."'], do: { clue: 'moon_payroll' } } },
    { say: ['The safe, open. Nobody has come for the cheques. Nobody ever will.'] },
  ];
  chat('mn_grip', 'AN OLD GRIP', 'janitor', ['Forty years I\'ve swept this Moon. It\'s talc and cement. Gets in your lungs. Gets in your shoes.', 'They keep it ready. Every few years somebody upstairs says "we might need to do it again", and we rake the craters.']);
  chat('mn_guard', 'A LOT GUARD', 'cop', ['Closed set. No tours. There\'s nothing here. There\'s definitely no Moon.']);
  chat('mn_actor', 'A MAN IN A SPACESUIT', 'staff', ['I\'m the stand-in. For the stand-in. Every Thursday they have me walk the footprints so the dust stays the right shape.']);
  D.scripts.mn_deny = [{ say: ['STAGE 9. A red light over the door: "ROLLING. CREW PASS ONLY."', 'The stage manager walks the lot with the passes on a clipboard.'] }];

  // =================================================================== SOUNDSTAGE 9 (the level)
  D.buildLevel({ id: 'stage9', name: 'SOUNDSTAGE 9', place: 'STAGE 9 (LUNAR PICTURES, THE TRANQUILLITY BACKLOT)', theme: 'studio', dark: 0.55, lightCol: '#f4f2e8', wallH: 12, music: 'tense',
    entry: { map: 'moonset', at: 'stagedoor', x: 162, y: 54, sx: 162.5, sy: 55.6, needs: { item: 'crewpass' }, deny: 'mn_deny', paint: [['D', 162, 54, 162, 54]] },
    rooms: [
      { name: 'THE WARDROBE', foes: ['officer', 'analyst'], gate: 'clear', props: [['rack', 2.4, 1.6], ['rack', 11.6, 1.6]] },
      { name: 'THE WIRE RIG', foes: ['mib', 'officer', 'mib'], gate: 'key', props: [['crate', 2, 6.8], ['crate', 12, 6.8]],
        clue: ['boxes', 7, 6.6, 'moon_harness', ['A harness on a gantry, two wires up into the dark. A hire invoice is stapled to the strap.', '"ONE (1) LOW-GRAVITY RIG, ONE-SIXTH SETTING. ONE (1) OPERATOR. NOTE: THE COMMANDER BOUNCES TOO HIGH. SLOW THE FILM DOWN."']] },
      { name: 'THE DUST PIT', foes: ['officer', 'officer', 'analyst'], gate: 'sensors', props: [['barrel', 2, 6.8], ['barrel', 12, 6.8]] },
      { name: 'THE EDITING SUITE', foes: ['mib', 'analyst', 'mib'], gate: 'levers', levers: { order: [0, 2, 1], plaque: 'tq_plaque' }, props: [['monitor', 2.4, 1.6], ['monitor', 11.6, 1.6]],
        clue: ['papers', 7, 6.6, 'moon_reel', ['The master reel, in a can marked LUNA 1 - TAKE 14. You thread it up.', 'The Commander steps down. In his visor, very small, the reflection of a boom microphone and a man in a polo neck mouthing the line at him.', 'The last frame is the crew applauding. Somebody forgot to cut it.']] },
      { name: 'THE LIGHTING DESK', foes: ['mib', 'officer', 'mib'], gate: 'clear', props: [['panel', 2.4, 1.6], ['panel', 11.6, 1.6]],
        clue: ['papers', 7, 6.6, 'moon_dimmer', ['The lighting plot for the night sky, still in use. Channel 9 isn\'t a studio light.', '"CHANNEL 9: MOON (FULL), 1 UNIT, MOUNTED ON THE LID. 28-DAY DIMMER CYCLE. NOTE: DO NOT FLICKER IT. PEOPLE LOOK UP."']] },
      { name: 'THE DIRECTOR\'S CHAIR', props: [['deskexec', 11, 1.8, { read: 'tq_desk' }], ['studiocam', 2.4, 1.6]] },
    ],
    boss: ['lunadirector', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], kit: kit('moonset', 'stagedoor', { crewpass: true }, {}) });
  read('tq_plaque', 'plaque', 'A BRASS PLAQUE', ['"CUT TO THE LANDING, THEN THE FLAG, THEN THE APPLAUSE. NEVER THE APPLAUSE FIRST."']);
  read('tq_desk', 'note', 'THE DIRECTOR\'S DESK', ['A director\'s chair with a name on the back that has been scratched out, and a telegram from the Weather Tower: "SKY STILL CLOSED. PROCEED WITH THE PICTURE."']);

  // ------------------------------------------------------------------ evidence, theories, what the Director says
  Object.assign(D.clues, {
    moon_logbook: { kind: 'doc', title: 'COMMANDER TULLOCH\'S LOGBOOK', text: '"DAY 2: THE ROCKET WENT UP WITHOUT US. CAME DOWN IN THE SEA AT 11:58. NOBODY SAYS WHY. DAY 3: THEY SAY THE SKY IS CLOSED. DAY 4: WE GO ON SET AT NIGHT."' },
    moon_label: { kind: 'doc', title: 'THE LANDER', text: 'Stencilled inside the hatch: "PROPERTY OF LUNAR PICTURES. LANDER (HERO). DO NOT CLIMB. DO NOT LAUNCH (IT CANNOT)."' },
    moon_payroll: { kind: 'doc', title: 'THE 1984 PAYROLL', text: '"LUNA 1: COMMANDER (ACTOR), EQUITY RATE + LINE BONUS. PILOT (ACTOR). EXTRAS: 40 (MISSION CONTROL). DUST: 6 TONNES."' },
    moon_harness: { kind: 'doc', title: 'THE LOW-GRAVITY RIG', text: 'A hire invoice: "ONE LOW-GRAVITY RIG, ONE-SIXTH SETTING. NOTE: THE COMMANDER BOUNCES TOO HIGH. SLOW THE FILM DOWN."' },
    moon_reel: { kind: 'doc', title: 'LUNA 1, TAKE 14', text: 'The master reel. In the Commander\'s visor: a boom microphone and a man in a polo neck mouthing the line. The last frame is the crew applauding.', img: 'photo' },
    moon_dimmer: { kind: 'doc', title: 'CHANNEL 9', text: '"CHANNEL 9: MOON (FULL), 1 UNIT, MOUNTED ON THE LID. 28-DAY DIMMER CYCLE. DO NOT FLICKER IT. PEOPLE LOOK UP."' },
  });
  Object.assign(D.hyps, {
    h_lunastage: { a: 'moon_reel', b: 'moon_harness', title: 'THE LANDING WAS SHOT ON STAGE 9', text: 'Luna 1 never left the ground. The landing was filmed on Soundstage 9 in the desert: wires at one-sixth, talc for dust, a fan for the flag, and a boom mic in the Commander\'s visor.' },
    h_moonlid: { a: 'moon_logbook', b: 'moon_dimmer', title: 'THEY COULDN\'T GO, SO THEY FILMED IT', text: 'The rocket hit the sky and came back down at 11:58. The sky is shut: it has a lid. So they filmed a landing, and the Moon you see is a lamp on channel 9, on a 28-day dimmer.' },
    h_moonactors: { a: 'moon_label', b: 'moon_payroll', title: 'THE CREW WERE ACTORS', text: 'A lander that cannot launch, a commander on equity rates with a bonus for his line, forty extras as Mission Control and six tonnes of dust. The Avalon Lunar Program was a production company.' },
  });
  (D.bossTalk = D.bossTalk || {}).lunadirector = { meet: ['Places, everyone. And... who let this one on my set?'], crack: 'Don\'t touch the Moon! It\'s the only one we\'ve got!',
    down: ['Cut. CUT. All right. That\'s a wrap.', 'We were told to put a man on the Moon by the end of the year. The rocket went up and came back down. The Forecaster said the sky was closed and would stay closed.', 'So we built one. Take fourteen. People cried. Nobody has ever asked for the outtakes.'],
    gist: 'The Second Unit Director shot the 1984 Moon landing on Stage 9 because the sky is closed; the Weather Tower said proceed with the picture.', mini: false, group: 'sky', up: ['forecaster'], tie: 'The Forecaster told us the sky was shut. We built them a Moon instead.', bye: null };
  D.portraits[C.foes.lunadirector.name] = 'lunadirector';

  // ------------------------------------------------------------------ the mission
  Q('moon', 'ONE SMALL STAGE', { flag: 'met_tulloch' }, [
    ['Find the backlot west of Zone 51.', { flag: 'moonset_in' }, 'Zone 51 (south of the Pale Harrow), then west along the track outside the fence.'],
    ['Look inside the lander.', { clue: 'moon_label' }, 'On the set, in the middle of the craters.'],
    ['Crack the payroll safe.', { clue: 'moon_payroll' }, 'On the wall of the Lunar Pictures front office. Stop the needle on the gold notch.'],
    ['Take a crew pass off the stage manager.', { item: 'crewpass' }, 'He walks the lot in front of Stage 9 with the passes on a clipboard. Put him down.'],
    ['Get onto Stage 9.', { flag: 'stage9_in' }, 'The big stage with the 9 on it. The crew pass opens it.'],
    ['Find the master reel.', { clue: 'moon_reel' }, 'The editing suite, deep in Stage 9.'],
    ['Beat the Second Unit Director.', { flag: 'stage9_boss' }, 'At the far end of Stage 9.'],
    ['Tell Commander Tulloch.', { flag: 'tulloch_told' }, 'Elm Park, by Tin Tom\'s bench.'],
    ['Pin it on your board: THE LANDING WAS SHOT ON STAGE 9.', { hyp: 'h_lunastage' }, 'Your evidence board: the reel and the wire rig.'],
  ]);
  if (D.feed) D.feed.push({ a: 'gordo', t: 'old guy in elm park says he walked on the moon. then says he didnt. then says "both, in a way". i bought him a coffee', req: { flag: 'met_tulloch' } },
    { a: 'city', t: 'Celebrate the anniversary of Luna 1! WAVE 9 will screen the landing again tonight, in a new restoration. Please do not pause it.' });
  D.areaSub = Object.assign(D.areaSub || {}, { moonset: 'QUIET ON SET', stage9: 'ROLLING' });
})(typeof window !== 'undefined' ? window : globalThis);
