// ============================================================================
// THE RABBIT HOLE: ZONE 51, the base in the desert south of the Pale Harrow, where they took what came down in 1983.
//   WALT FERRIS, on the square off Main Street with a sandwich board, says he saw them: lights over Zone 51, his truck dead
//   at the fence, an hour gone off his clock (11:58 to 1:00), and the men in black. Nobody believes him. He gives you his
//   shovel and the mission ZONE 51: THE MAN WHO SAW THEM: his truck (the dashcam), the film he buried by the painted fence
//   post, the fence, a keycard from the duty locker, SUBLEVEL 51 under Hangar 3 (a level: the reading room, the autopsy
//   theatre, the cold hangar with the 1983 craft, the empty cell, THE COLONEL), and back to Walt with the truth.
// Theories: WALT WAS TELLING THE TRUTH, THE FIRST ONE CAME DOWN IN 1983, THE AUTOPSY WAS A COVER.
// Every base, unit, firm and person here is invented; nothing stands in for a real one.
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
  const Ch = (id, x, y, give, o) => Object.assign({ k: 'chest', id, x, y, give }, o);
  const read = (id, style, title, text) => { D.reads[id] = { style, title, pages: [].concat(text) }; };
  D.portraits = D.portraits || {};
  const who = (name, ch) => { D.portraits[name] = ch; return name; };
  const chat = (id, name, ch, lines) => { who(name, ch); D.scripts[id] = [{ who: name, say: lines }]; };
  const kit = (map, at, items, flags) => ({ map, at, st: { items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 16, weapon: 'bat' } });
  const boss = o => Object.assign({ boss: true, sight: 99, dmg: 1, coins: [0, 0] }, o);
  const T = D.bossTalk = D.bossTalk || {};
  const Q = (id, title, req, steps) => D.quests.push({ id, title, req, side: false, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });

  Object.assign(C.foes, {
    colonel: boss({ name: 'THE COLONEL', ai: 'brawler', hp: 32, r: 3.5, speed: 26, reach: 12, windup: 0.5, lunge: 128, lungeT: 0.24, recover: 0.6, cd: [0.3, 0.8], weight: 4.5, summon: { type: 'mib', n: 2 }, enrage: { at: 0.33, speed: 34, cd: [0.18, 0.45] }, shape: 'colonel' }),
  });
  Object.assign(D.items, {
    waltshovel: { name: 'WALT\'S SHOVEL', desc: 'A folding shovel with WALT FERRIS - ROUTE 9 burnt into the handle. "I buried it by the post with the paint on it. Right where they can\'t see from the tower."' },
    z51card: { name: 'A ZONE 51 KEYCARD', desc: '"ZONE 51. HANGAR 3. SUBLEVEL ACCESS." The photo has been scratched off with a key. Somebody wanted to be nobody.' },
  });

  // =================================================================== WALT, on the square (New Avalon)
  D.maps.avalon.objs.push(N('z51_walt', 'farmer', 152, 6.6), P('sign', 155.4, 6.4, { read: 'z51_board' }));
  read('z51_board', 'sign', 'A SANDWICH BOARD', ['I SAW THEM. ZONE 51. 17 NOVEMBER, 11:58 P.M. TO 1:00 A.M. ASK ME. (NOBODY ASKS ME.)']);
  D.scripts.z51_walt = [
    { if: { not: 'z51_heard' }, who: who('WALT FERRIS', 'farmer'), say: [
      'You\'re looking at the board. Nobody looks at the board. Sit down. No, stand, it\'s fine, the bench is wet.',
      'I drive Route 9 nights. South through the back country, over the Pale Harrow, down past the fence they call Zone 51. Last year, eleven fifty-eight at night, the radio goes to one long note. A hum.',
      'Lights over the base. Not planes. Planes don\'t stop. These stopped, right over Hangar 3, and then they went DOWN. Into the ground. The truck died at the fence.',
      'Then it was one in the morning. Just like that. An hour, gone. My dashcam was still running. I pulled the card and buried it by the fence post with the paint on it, because two men in black suits were walking up the road, and they were not walking like men.',
      'They told me I saw a weather balloon. A weather balloon doesn\'t take an hour off your clock. Here, take my shovel. The truck\'s still out there. Go and see. Then come and tell me I\'m not crazy.'],
      do: { set: 'z51_heard', give: 'waltshovel' } },
    { if: { flag: 'sublevel51_boss', not: 'z51_told' }, who: 'WALT FERRIS', say: [
      'You went down there. You\'ve got the look. Go on, then. Tell me.',
      '...',
      'A ship. From the dry lake, in \'83. And one of them, alive, all this time, and now it\'s walked out through a hole in the sky on a Thursday.',
      'I\'m not crazy. I\'m going to sleep tonight. First time in a year. Thank you. Here, I saved this for whoever believed me.'],
      do: { set: 'z51_told', give: 'heartc' } },
    { if: { flag: 'z51_told' }, who: 'WALT FERRIS', say: ['I painted over the board. It says I WAS RIGHT now. People still don\'t ask. That\'s fine.'] },
    { who: 'WALT FERRIS', say: ['South through the back country, then over the Pale Harrow, and down the track to the fence. The truck\'s by the road. The post with the paint is east of the gate.'] },
  ];

  // =================================================================== ZONE 51 (220 x 140, south of the Pale Harrow)
  {
    const ZW = 220, ZH = 140, paint = [['fill', 'T'], ['y', 1, 1, ZW - 2, ZH - 2]], objs = [], facades = [], doors = [];
    const bld = (x0, y0, x1, y1, h) => { paint.push(['B', x0, y0, x1, y1]); if (h) paint.push(['ht', h, x0, y0, x1, y1]); };
    const front = (x0, x1, y1, style, col, sign) => facades.push(Object.assign({ x0, x1, y1, style, col }, sign ? { sign } : {}));
    // the road in, the fence, the main road, the apron, the runway
    paint.push(['d', 110, 0, 111, 34], ['F', 20, 34, 200, 34], ['F', 20, 132, 200, 132], ['F', 20, 34, 20, 132], ['F', 200, 34, 200, 132], ['d', 108, 34, 113, 34]);
    paint.push(['=', 108, 35, 113, 110], ['=', 28, 59, 192, 66], ['=', 28, 112, 192, 122], [':', 26, 89, 74, 92]);
    for (let x = 34; x <= 184; x += 12) paint.push(['P', x, 117, x + 5, 117]);
    // the hangars (Hangar 3 has a door that goes down), base HQ, the mess, the motor pool
    bld(30, 40, 60, 58, 18); front(30, 60, 58, 'warehouse', [176, 160, 120], 'HANGAR 1');
    bld(66, 40, 96, 58, 18); front(66, 96, 58, 'warehouse', [176, 160, 120], 'HANGAR 2');
    bld(124, 40, 154, 58, 20); front(124, 154, 58, 'warehouse', [150, 140, 110], 'HANGAR 3');
    bld(160, 40, 190, 58, 18); front(160, 190, 58, 'warehouse', [176, 160, 120], 'HANGAR 4');
    bld(30, 74, 70, 88, 14); front(30, 70, 88, 'station', [120, 116, 90], 'BASE HQ');
    bld(124, 76, 150, 86, 10); front(124, 150, 86, 'shop', [190, 176, 140], 'MESS HALL');
    bld(160, 74, 190, 86, 12); front(160, 190, 86, 'warehouse', [110, 112, 100], 'MOTOR POOL');
    doors.push([45, 58, 'boarded'], [81, 58, 'boarded'], [175, 58, 'boarded'], [50, 88, 'boarded'], [137, 86, 'boarded'], [175, 86, 'boarded']);
    objs.push(S('fromharrow', 110.9, 1.6, 'down'), X('toharrow', 110, 0, 'harrow', 'fromz51', { tw: 2 }),
      // outside the fence: Walt's truck, the painted post, the lookout, the signs
      P('car', 104.4, 22, { id: 'z51_truck', act: 'z51_truck', label: 'LOOK' }), P('sign', 106.4, 6.4, { read: 'z51_roadsign' }), P('sign', 114.4, 31.4, { read: 'z51_warn' }),
      P('stone', 150, 31.4, { id: 'z51_dig', act: 'z51_dig', label: 'DIG' }), P('sign', 150, 33.2, { read: 'z51_post' }),
      P('stone', 58, 14), P('stone', 61, 13), P('bench', 64, 18.4), N('z51_hunter', 'tourist', 66, 18.6), N('z51_hunter2', 'birder', 70, 20.6),
      P('bush', 30, 10), P('bush', 180, 16), P('bush', 200, 24), P('stone', 14, 26), P('tree', 40, 24), P('tree', 190, 8),
      // inside: the towers at the corners, the dishes, the water tower, the visitor's parking
      P('tower', 24, 38), P('tower', 196, 38), P('tower', 24, 128), P('tower', 196, 128), P('dish', 90, 98), P('dish', 100, 102), P('tower', 80, 96),
      P('ufoparked', 176, 102, { read: 'z51_parking' }), P('crate', 60, 70), P('crate', 63, 70), P('barrel', 166, 70), P('barrel', 169, 70), P('car', 172, 92), P('car', 182, 92),
      P('sign', 54, 90.4, { read: 'z51_lockersign' }), P('sign', 116.4, 68.4, { read: 'z51_basesign' }),
      N('z51_private', 'cop', 120, 92.6), N('z51_cook', 'barman', 137, 88.6),
      // the guards at the gate, the men in black, two greys who got out
      E('rangeguard', 102, 42), E('rangeguard', 120, 42), E('mib', 110, 52), E('mib', 80, 64), E('mib', 150, 64), E('rangeguard', 50, 96, { name: 'THE DUTY OFFICER', carry: 'z51_idcard' }), { k: 'chest', id: 'z51_idcard', x: 50, y: 96, give: 'z51card', card: true, appear: { flag: 'z51_idcard_drop' } },
      E('grey', 172, 108), E('grey', 182, 110), E('mib', 130, 26, { if: { night: true } }), E('agent', 140, 96, { if: { night: true } }), E('orb', 100, 118, { if: { night: true } }),
      L(110, 36, 30, '#f0f4ff'), L(24, 38, 24, '#ff4030', { pulse: 1 }), L(196, 38, 24, '#ff4030', { pulse: 1 }), L(139, 60, 26, '#c8ffd8', { pulse: 1 }), L(176, 102, 22, '#9dff7a', { pulse: 1 }),
      Z('z51z0', 0, 0, ZW - 1, ZH - 1, { set: 'zone51_out' }), Z('z51z1', 21, 35, 199, 131, { set: 'z51_inside' }),
      Z('z51a1', 0, 0, ZW - 1, 33, { area: 'ZONE 51: THE ROAD IN' }), Z('z51a2', 26, 58, 194, 68, { area: 'THE FLIGHT LINE' }), Z('z51a3', 26, 70, 74, 96, { area: 'BASE HQ' }));
    for (let x = 34; x <= 184; x += 25) objs.push(L(x, 111.5, 7, '#ff7050', { if: { night: true } }), L(x + 12, 122.5, 7, '#7090ff', { if: { night: true } }));
    D.maps.zone51 = { name: 'ZONE 51', size: [ZW, ZH], theme: 'country', lowrise: true, wallH: 14, dark: 0.6, dayDark: 0, outdoor: true, music: 'night', dayMusic: 'tense', paint, objs, facades, doors };
    // the Pale Harrow's south track
    const HV = D.maps.harrow; HV.paint.push(['d', 40, 77, 41, 149]);
    HV.objs.push(X('toz51', 40, 149, 'zone51', 'fromharrow', { tw: 2 }), S('fromz51', 40.9, 147.4, 'up'), P('sign', 43.4, 146.4, { read: 'z51_harrowsign' }));
    D.places.push({ id: 'zone51', name: 'ZONE 51 (SOUTH OF THE PALE HARROW)', map: 'zone51', at: 'fromharrow', req: { flag: 'zone51_out' } });
  }
  read('z51_harrowsign', 'sign', 'SOUTH', ['SOUTH: NOTHING. (ZONE 51.) THIS TRACK DOES NOT EXIST. PLEASE STAY ON IT.']);
  read('z51_roadsign', 'sign', 'ZONE 51', ['RESTRICTED AREA. NO PHOTOGRAPHY. NO STOPPING. NO LOOKING UP. NO LOOKING DOWN EITHER.']);
  read('z51_warn', 'sign', 'THE FENCE', ['WARNING: ZONE 51. BEYOND THIS FENCE IS A WEATHER STATION. THE WEATHER IS CLASSIFIED.']);
  read('z51_post', 'plaque', 'A FENCE POST', ['One fence post has a stripe of orange paint, done by hand. Under it, scratched: "W.F. WAS HERE. SO WERE THEY."']);
  read('z51_parking', 'plaque', 'A SAUCER', ['A silver disc on three legs, parked between two white lines. A sign on the post: VISITOR PARKING. 30 MINUTES. NO RETURN WITHIN 40 YEARS.']);
  read('z51_lockersign', 'sign', 'DUTY LOCKER', ['DUTY LOCKER: EMPTY. A note taped inside: "HANGAR 3 CARD STAYS ON THE DUTY OFFICER\'S BELT. AT ALL TIMES. AFTER LAST TIME."']);
  read('z51_basesign', 'sign', 'ZONE 51', ['WELCOME TO ZONE 51. TODAY\'S WEATHER: CLASSIFIED. DAYS WITHOUT AN INCIDENT: 0. DAYS WITHOUT A COVER STORY: 0.']);
  D.scripts.z51_truck = [
    { if: { noClue: 'z51_dashcam' }, say: ['Walt\'s truck, nose in the sand, the paint blistered on the side that faced the base. The keys are still in it.', 'The dashcam is still on the windscreen, with no card in it. Taped under the mirror, a note in Walt\'s hand: "11:58. LIGHTS OVER HANGAR 3. THEY WENT DOWN INTO IT. 1:00. CARD UNDER THE PAINTED POST."', 'The clock in the dash says 11:58. It hasn\'t moved since.'], do: { clue: 'z51_dashcam' } },
    { say: ['The clock in the dash still says 11:58.'] },
  ];
  D.scripts.z51_dig = [
    { if: { item: 'waltshovel', noClue: 'z51_photos' }, say: ['You dig at the foot of the painted post with Walt\'s shovel. A foot down, a biscuit tin.', 'Inside, a dashcam card and a strip of prints Walt had made of it: four lights over Hangar 3, in a square; the hangar roof open like a lid; the lights going down inside.', 'The last frame: two men in black walking up the road toward the camera, and behind them, in the dark, something small and pale holding one of their hands.'], do: { clue: 'z51_photos' } },
    { if: { noClue: 'z51_photos' }, say: ['Loose earth at the foot of the post with the orange paint. Something is buried here. You\'d need a shovel. Walt had a shovel.'] },
    { say: ['The hole you dug, filled back in. Walt would want it tidy.'] },
  ];
  chat('z51_hunter', 'A SKYWATCHER', 'tourist', ['Lookout Rock. Best view of the base. Every night at 11:58 the hangar roofs open. Every morning the papers say weather.', 'Walt? The trucker? He\'s the only one who got close. They took his hour. They take everybody\'s hour, he just noticed.']);
  chat('z51_hunter2', 'A SKYWATCHER WITH BINOCULARS', 'birder', ['I came out here for the birds. Then I saw what flies over Hangar 3 at midnight and now I don\'t care about birds.', 'Four lights, in a square. Same as the ones over Highveil. Same as the ones over the dry lake in \'83. Somebody has a timetable.']);
  chat('z51_private', 'A PRIVATE', 'cop', ['I\'m on gate. I\'m not on gate. I\'m on a break. I didn\'t see you.', 'Don\'t go in Hangar 3. Nobody goes in Hangar 3. The lift only goes down.']);
  chat('z51_cook', 'THE MESS COOK', 'barman', ['Forty years I\'ve cooked for this base. Forty years one tray goes downstairs with no salt and no iron and a glass of water to be drunk in the dark.', 'Last Thursday the tray came back up full. First time ever. Nobody\'s said a word.']);

  // =================================================================== SUBLEVEL 51 (the level, under Hangar 3)
  D.buildLevel({ id: 'sublevel51', name: 'SUBLEVEL 51', place: 'SUBLEVEL 51 (UNDER HANGAR 3, ZONE 51)', theme: 'military', dark: 0.6, lightCol: '#d8ffe4', wallH: 12, music: 'tense',
    entry: { map: 'zone51', at: 'z51door', x: 139, y: 58, sx: 139.5, sy: 59.6, needs: { item: 'z51card' }, deny: 'z51_deny', paint: [['D', 139, 58, 139, 58]] },
    rooms: [
      { name: 'THE LIFT LOBBY', foes: ['rangeguard', 'mib'], gate: 'clear', props: [['crate', 2, 1.6], ['ammocrate', 12, 1.6]] },
      { name: 'THE READING ROOM', foes: ['mib', 'mib', 'analyst'], gate: 'key', props: [['desk2', 3, 1.8], ['cabinet', 11.6, 1.6]], walls: [['notice', 7, { read: 'sl_redact' }]] },
      { name: 'THE AUTOPSY THEATRE', foes: ['grey', 'grey', 'mib'], gate: 'sensors', props: [['bench', 3, 6.8], ['bench', 11, 6.8]],
        clue: ['papers', 7, 6.6, 'z51_dummy', ['A props company invoice, filed under AUTOPSY (FILM): "ONE (1) VISITOR, LATEX, LIFE SIZE. ONE (1) TABLE. FAKE BLOOD (GREEN), 4 LITRES. RUSH JOB."', 'Stamped: "FOR RELEASE TO THE PRESS IF ANYONE ASKS." Somebody built a dead alien so nobody would look for a live one.']] },
      { name: 'THE COLD HANGAR', foes: ['rangeguard', 'rangeguard', 'grey'], gate: 'levers', levers: { order: [2, 0, 1], plaque: 'sl_plaque' }, props: [['crate', 2.4, 1.6], ['crate', 11.6, 1.6]],
        clue: ['boxes', 7, 6.6, 'z51_craft', ['Under a tarp the size of a tennis court: a disc, cold to the touch, scorched underneath. Dry-lake mud is still caked in the landing legs.', 'The tag on the trailer: "RECOVERED: THE PALE HARROW (DRY LAKE). 17.11.83, 01:00. CREW: ONE (ALIVE). SEE CONTAINMENT."', 'Eleven fifty-eight to one o\'clock. The test hummed, the seam opened, and this came down through it.']] },
      { name: 'CONTAINMENT', foes: ['grey', 'orb', 'mib'], gate: 'clear', props: [['bench', 3, 1.8], ['sidetable', 11, 1.8]],
        clue: ['papers', 7, 6.6, 'z51_guestlog', ['A cell with the door open and a visitor\'s book on a stand. Forty years of signatures from the same guard: "GUEST 1. PRESENT. CALM."', 'The last entry, last Thursday, in different handwriting, very neat: "GUEST 1. CHECKED OUT. THROUGH THE SEAM, IN THE RESERVED HOUR. THANK YOU FOR YOUR HOSPITALITY. WE WILL BE BACK FOR THE OTHERS."']] },
      { name: 'THE COLONEL', props: [['deskexec', 11, 1.8, { read: 'sl_desk' }], ['cabinet', 2.4, 1.6]] },
    ],
    boss: ['colonel', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], kit: kit('zone51', 'z51door', { z51card: true }, { z51_inside: true }) });
  D.scripts.z51_deny = [{ say: ['HANGAR 3. The door has a card reader and no handle. "SUBLEVEL ACCESS: KEYCARD ONLY."', 'The Hangar 3 card is on the duty officer\'s belt. He walks behind Base HQ.'] }];
  read('sl_redact', 'notice', 'THE READING ROOM', ['A file pinned up as an example: every line blacked out except "AND THEN" and "WEATHER BALLOON". Under it: "THIS IS HOW WE DO IT."']);
  read('sl_plaque', 'plaque', 'A BRASS PLAQUE', ['"BRING IT IN BY THE LEFT, LOCK IT BY THE RIGHT, AND NEVER OPEN THE MIDDLE."']);
  read('sl_desk', 'note', 'THE COLONEL\'S DESK', ['A framed photo of the Colonel shaking a grey hand. A letter from the Governor\'s office: "Keep the guest calm. Keep the press busy. We will tell you when the door is ready."']);

  // ------------------------------------------------------------------ evidence, theories, what the Colonel says
  Object.assign(D.clues, {
    z51_dashcam: { kind: 'doc', title: 'WALT\'S TRUCK', text: 'Walt Ferris\'s truck, dead in the sand outside Zone 51, the dash clock stuck at 11:58. His note: "LIGHTS OVER HANGAR 3. THEY WENT DOWN INTO IT. 1:00. CARD UNDER THE PAINTED POST."' },
    z51_photos: { kind: 'doc', title: 'THE BURIED DASHCAM PRINTS', text: 'Four lights in a square over Hangar 3, the roof open like a lid, the lights going down inside. Last frame: two men in black, and something small and pale holding one\'s hand.', img: 'photo' },
    z51_dummy: { kind: 'doc', title: 'THE AUTOPSY INVOICE', text: 'A props company invoice: "ONE (1) VISITOR, LATEX, LIFE SIZE. FAKE BLOOD (GREEN)." Stamped FOR RELEASE TO THE PRESS. A dead alien, built so nobody would look for a live one.' },
    z51_craft: { kind: 'doc', title: 'THE 1983 CRAFT', text: 'A scorched disc in the cold hangar, dry-lake mud in its legs. "RECOVERED: THE PALE HARROW (DRY LAKE). 17.11.83, 01:00. CREW: ONE (ALIVE)."', img: 'photo' },
    z51_guestlog: { kind: 'doc', title: 'THE GUEST BOOK', text: 'Forty years of "GUEST 1. PRESENT. CALM." Then last Thursday, in a neat new hand: "CHECKED OUT. THROUGH THE SEAM, IN THE RESERVED HOUR. WE WILL BE BACK FOR THE OTHERS."' },
  });
  Object.assign(D.hyps, {
    h_z51walt: { a: 'z51_dashcam', b: 'z51_photos', title: 'WALT WAS TELLING THE TRUTH', text: 'Walt Ferris saw lights go down into Hangar 3 and lost an hour at the fence. The dashcam he buried shows it, and the men in black who came for him. Not a weather balloon.' },
    h_z51first: { a: 'z51_craft', b: 'harrow_film', title: 'THE FIRST ONE CAME DOWN IN 1983', text: 'The 1983 test on the Pale Harrow hummed, the seam opened in the hour every clock skips, and a craft came down on the dry lake. Zone 51 took it, and its pilot, alive.' },
    h_z51cover: { a: 'z51_dummy', b: 'z51_guestlog', title: 'THE AUTOPSY WAS A COVER', text: 'The famous autopsy was a latex dummy, released so everyone would argue about a dead alien. The real one sat in a cell for forty years, calm, and last Thursday it checked out.' },
  });
  T.colonel = { meet: ['You\'re in a weather station, son. Turn around. You saw a balloon.'], crack: 'That\'s government property you\'re denting!',
    down: ['All right. All right. Stand down.', 'It came down on the dry lake in \'83 when the test hummed. One pilot, alive, very polite. We kept it calm. The Governor\'s people said keep it calm and keep the press busy, so we built them a dead one to look at.', 'Last Thursday it asked for its coat. Walked out through the hole in the sky in the hour nobody watches. Said it would be back for the others. I don\'t know who the others are. I think it meant us.'],
    gist: 'The Colonel kept the 1983 visitor at Zone 51 for forty years and gave the press a latex one; the Governor\'s office gave the orders.', mini: false, group: 'sky', up: ['governor'], tie: 'The Governor\'s office told me when to keep it calm and when to open the hangar roof.', bye: null };
  D.portraits[C.foes.colonel.name] = 'colonel';

  // ------------------------------------------------------------------ the mission
  Q('zone51', 'ZONE 51: THE MAN WHO SAW THEM', { any: [{ flag: 'z51_heard' }, { flag: 'zone51_out' }] }, [
    ['Find Walt\'s truck on the road outside Zone 51.', { clue: 'z51_dashcam' }, 'South through the back country, then south across the Pale Harrow and down the track. The truck is by the road.'],
    ['Dig up what Walt buried by the fence.', { clue: 'z51_photos' }, 'The fence post with the orange paint, east of the gate. Walt\'s shovel does it.'],
    ['Get inside the fence.', { flag: 'z51_inside' }, 'Through the gate. The guards will have opinions.'],
    ['Take the Hangar 3 keycard off the duty officer.', { item: 'z51card' }, 'He walks behind Base HQ, by the empty duty locker. Put him down and it\'s yours.'],
    ['Go down to Sublevel 51.', { flag: 'sublevel51_in' }, 'Hangar 3, the door in the middle. The lift only goes down.'],
    ['Find out what came down in 1983.', { clue: 'z51_craft' }, 'The cold hangar, under the tarp.'],
    ['Face the Colonel.', { flag: 'sublevel51_boss' }, 'At the bottom of Sublevel 51.'],
    ['Tell Walt he wasn\'t crazy.', { flag: 'z51_told' }, 'Walt, on the square off Main Street, by his sandwich board.'],
    ['Pin it on your board: WALT WAS TELLING THE TRUTH.', { hyp: 'h_z51walt' }, 'Your evidence board at home: the truck and the buried prints.'],
  ]);
  if (D.asks) D.asks.push({ when: { hyp: 'h_z51first' }, q: 'The guest said it would be back for the others. Who are the others?', ans: null },
    { when: { hyp: 'h_z51cover' }, q: 'If the famous dead alien was latex, what else did they build for the press?', ans: null });
  if (D.feed) D.feed.push(
    { a: 'gordo', t: 'theres a guy on the square with a sign saying he saw them at zone 51. everyone walks past him. i didnt. he is not crazy. go and talk to him' },
    { a: 'city', t: 'Zone 51 is a weather station. There is no Zone 51. Please stop asking about the weather station.', req: { flag: 'zone51_out' } },
  );
  D.areaSub = Object.assign(D.areaSub || {}, { zone51: 'A WEATHER STATION', sublevel51: 'THE LIFT ONLY GOES DOWN' });
})(typeof window !== 'undefined' ? window : globalThis);
