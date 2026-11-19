// ============================================================================
// THE RABBIT HOLE: more of the world, part two.
//   THE PALE HARROW  the 1983 test range, south of the back country: a desert, a dry lake with a ring of stones, a
//                    ghost town (Windy Gap), radio masts, fallout markers, and THE BLAST BUNKER (a level: the Range Master).
//   HALLAM OLD TOWN  north over the moor from Greymoor: a medieval market town with a minster, a museum and a clock
//                    tower, all of it a little too old to be true. THE HALLAM CLOCK (a level, a tower: the Horologist).
// Theories: THE TEST WAS THE HUM, THE HOUR THAT WAS TAKEN, THE OLD TOWN IS NEW, EVERY CLOCK STOPS AT 11:58.
// Every place, firm and person here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const E = (type, x, y, o) => Object.assign({ k: 'foe', type, x, y }, o);
  const S = (id, x, y, dir, o) => Object.assign({ k: 'spawn', id, x, y, dir }, o);
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const read = (id, style, title, text) => { D.reads[id] = { style, title, pages: [].concat(text) }; };
  const find = (id, clue, lines, again) => { D.scripts[id] = [{ if: { noClue: clue }, say: lines, do: { clue } }, { say: [again || lines[lines.length - 1]] }]; };
  D.portraits = D.portraits || {};
  const chat = (id, who, ch, lines) => { D.portraits[who] = ch; D.scripts[id] = [{ who, say: lines }]; };
  const kit = (map, at, items, flags) => ({ map, at, st: { items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 16, weapon: 'bat' } });
  const brawl = o => Object.assign({ ai: 'brawler', r: 2.3, speed: 28, sight: 74, reach: 9, windup: 0.42, lunge: 94, lungeT: 0.19, dmg: 1, recover: 0.55, cd: [0.35, 0.9], weight: 1.1, coins: [2, 5] }, o);
  const shoot = o => Object.assign({ ai: 'shooter', r: 2.4, speed: 22, sight: 80, near: 24, far: 44, windup: 0.7, dart: 98, dartR: 1.1, dmg: 1, cd: [1.3, 2.1], range: 62, reach: 8, weight: 1.2, coins: [2, 5] }, o);
  const boss = o => Object.assign({ boss: true, sight: 99, dmg: 1, coins: [0, 0] }, o);
  const T = D.bossTalk = D.bossTalk || {};
  const bt = (type, meet, crack, down, gist, group, up, tie, bye) => { T[type] = { meet, crack, down, gist, mini: false, group, up, tie, bye: bye || null }; D.portraits[C.foes[type].name] = C.foes[type].shape; };
  Object.assign(C.foes, {
    rangeguard: shoot({ name: 'A RANGE GUARD', hp: 4, shape: 'guard', drops: [['ammo', 0.3], ['pistol', 0.04]] }),
    decon: brawl({ name: 'A DECON TECHNICIAN', hp: 4, speed: 25, shape: 'hazmat' }),
    rangemaster: boss({ name: 'THE RANGE MASTER', ai: 'shooter', hp: 30, r: 3.3, speed: 22, near: 28, far: 50, windup: 0.6, dart: 104, dartR: 1.3, cd: [0.75, 1.3], range: 72, reach: 9, weight: 3.5, summon: { type: 'rangeguard', n: 2 }, enrage: { at: 0.3, cd: [0.45, 0.8] }, shape: 'guard' }),
    verger: brawl({ name: 'A VERGER', hp: 4, speed: 26, shape: 'preacher' }),
    cogman: brawl({ name: 'A CLOCKWORK MAN', hp: 5, speed: 22, lunge: 110, windup: 0.5, weight: 1.8, shape: 'pacifier' }),
    horologist: boss({ name: 'THE HOROLOGIST', ai: 'brawler', hp: 30, r: 3.3, speed: 26, reach: 12, windup: 0.52, lunge: 128, lungeT: 0.24, recover: 0.6, cd: [0.3, 0.8], weight: 3.5, summon: { type: 'cogman', n: 2 }, enrage: { at: 0.33, speed: 34, cd: [0.18, 0.45] }, shape: 'tech' }),
  });

  // =================================================================== THE PALE HARROW
  {
    const HW = 230, HH = 150, paint = [['fill', 'T'], ['y', 1, 1, HW - 2, HH - 2]], objs = [], facades = [], doors = [];
    const bld = (x0, y0, x1, y1, h) => { paint.push(['B', x0, y0, x1, y1]); if (h) paint.push(['ht', h, x0, y0, x1, y1]); };
    const front = (x0, x1, y1, style, col, sign) => facades.push(Object.assign({ x0, x1, y1, style, col }, sign ? { sign } : {}));
    paint.push(['d', 4, 75, 214, 76], ['d', 90, 0, 91, 74], ['d', 50, 36, 51, 74], ['d', 30, 35, 80, 36], ['d', 205, 77, 206, 122], ['d', 186, 120, 206, 122]);   // the track, the spur to Windy Gap, the spur to the bunker
    // the dry lake: cracked mud in a circle, and a ring of stones nobody admits to putting there
    for (let dy = -24; dy <= 24; dy++) { const hw = Math.round(Math.sqrt(576 - dy * dy) * 1.3); paint.push(['d', 140 - hw, 46 + dy, 140 + hw, 46 + dy]); }
    for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; objs.push(P('stone', 140 + Math.cos(a) * 22, 46 + Math.sin(a) * 16, k === 0 ? { read: 'hv_ring' } : {})); }
    objs.push(P('crater', 140, 46, { read: 'hv_crater' }));
    // WINDY GAP: what is left of the town that watched the test
    bld(28, 24, 44, 34, 10); front(28, 44, 34, 'shop', [200, 170, 120], 'WINDY GAP MOTEL');
    bld(54, 26, 64, 34, 9); front(54, 64, 34, 'shop', [210, 120, 100], 'DINER');
    bld(68, 28, 78, 34, 8); front(68, 78, 34, 'shop', [220, 210, 160], 'GAS');
    doors.push([36, 34, 'boarded'], [59, 34, 'boarded'], [73, 34, 'boarded']);
    // THE BLAST BUNKER, at the end of the south spur
    bld(178, 108, 200, 118, 8); front(178, 200, 118, 'warehouse', [150, 146, 136], 'RANGE 3 - BUNKER B');
    objs.push(S('fromcountry', 90.9, 1.6, 'down'), X('tocountry', 90, 0, 'country', 'fromharrow', { tw: 2 }),
      W('clock', 40, 34, { id: 'hv_clock', act: 'hv_clock', label: 'LOOK' }), P('mast', 48, 38, { id: 'hv_vane', act: 'hv_vane', label: 'READ' }), P('wreck', 74, 38), P('wreck', 20, 40), P('tree', 24, 30), P('tree', 84, 42),
      P('tower', 100, 112), P('tower', 116, 118), P('tower', 132, 112), P('tower', 148, 118), P('sign', 104, 104, { read: 'hv_array' }),
      P('sign', 30, 73.4, { read: 'hv_marker1' }), P('sign', 94, 73.4, { read: 'hv_marker2' }), P('sign', 170, 73.4, { read: 'hv_marker3' }), P('sign', 93.4, 3.4, { read: 'hv_entry' }),
      N('hv_rancher', 'farmer', 20, 78.6), N('hv_guard', 'cop', 200, 78.6), N('hv_ufo', 'tourist', 118, 46.6), N('hv_geiger', 'tech', 90, 78.6), N('hv_motel', 'granny', 36, 36.6),
      E('rangeguard', 196, 100), E('rangeguard', 160, 90, { name: 'THE RANGE SERGEANT', carry: 'hv_idcard' }), { k: 'chest', id: 'hv_idcard', x: 160, y: 90, give: 'bunkerkey', card: true, appear: { flag: 'hv_idcard_drop' } }, E('decon', 140, 80), E('rat', 60, 40), E('rat', 66, 42), E('knifer', 70, 80, { if: { night: true } }),
      P('bush', 12, 60), P('bush', 70, 100), P('bush', 110, 20), P('bush', 190, 30), P('stone', 30, 120), P('stone', 80, 130), P('stone', 200, 20), P('tree', 160, 130), P('tree', 220, 60),
      L(36, 36, 22, '#ffb070', { flicker: 1 }), L(140, 46, 40, '#c8ffd8', { pulse: 1, if: { night: true } }), L(124, 115, 30, '#ff5040', { pulse: 1 }),
      Z('hvz0', 0, 0, HW - 1, HH - 1, { set: 'harrow_in' }), Z('hva1', 112, 20, 168, 72, { area: 'THE DRY LAKE' }), Z('hva2', 26, 22, 82, 42, { area: 'WINDY GAP (POP. 0)' }), Z('hva3', 92, 100, 156, 126, { area: 'THE ARRAY' }));
    D.maps.harrow = { name: 'THE PALE HARROW', size: [HW, HH], theme: 'country', lowrise: true, wallH: 14, dark: 0.6, dayDark: 0, outdoor: true, music: 'night', dayMusic: 'tense', paint, objs, facades, doors };
    const CY = D.maps.country; CY.paint.push(['d', 130, 133, 131, 143]);   // a track off the south road, through the trees
    CY.objs.push(X('toharrow', 130, 143, 'harrow', 'fromcountry', { tw: 2 }), S('fromharrow', 130.9, 141.4, 'up'), P('sign', 133.4, 134.4, { read: 'hv_countrysign' }));
    D.places.push({ id: 'harrow', name: 'THE PALE HARROW (SOUTH OF THE BACK COUNTRY)', map: 'harrow', at: 'fromcountry', req: { flag: 'harrow_in' } });
  }
  read('hv_countrysign', 'sign', 'THE PALE HARROW', ['SOUTH: THE PALE HARROW. MILITARY RANGE (DISUSED). THE DISUSE IS ONGOING. DO NOT LEAVE THE TRACK.']);
  read('hv_entry', 'sign', 'RANGE BOUNDARY', ['YOU ARE ENTERING THE PALE HARROW TEST RANGE. NOTHING HAPPENED HERE IN 1983. PLEASE DO NOT DISTURB IT.']);
  read('hv_ring', 'plaque', 'A STANDING STONE', ['Twenty-four stones in a perfect ring round the dry lake. Each has a number painted on the back: a time, from 23:36 to 23:59, one minute apart.']);
  read('hv_crater', 'note', 'THE CRATER', ['A shallow crater, glassy at the bottom. Somebody has planted a little flag in the middle. It says HOLE IN ONE.']);
  read('hv_array', 'sign', 'THE ARRAY', ['RANGE 3 ARRAY. TRANSMITTING (TEST). It has been transmitting the test since 1983. The masts hum a note you can feel in your teeth.']);
  read('hv_marker1', 'sign', 'SURVEY POINT 1', ['"SURVEY POINT 1. READING: WITHHELD." Same plates as the Quiet Mile. Somebody surveyed both ends of the wind.']);
  read('hv_marker2', 'sign', 'SURVEY POINT 7', ['"SURVEY POINT 7. READING: NORMAL." The word NORMAL is a sticker. Under it, scratched: 11:58.']);
  read('hv_marker3', 'sign', 'SURVEY POINT 11', ['"SURVEY POINT 11. WIND: TOWARD THE MILE." Nobody bothered to paste over this one. Out here nobody reads them.']);
  find('hv_clock', 'harrow_clock', ['The motel\'s clock, over the office door. Stopped at 11:58. Under it, a card in the window: "ROOMS BY THE HOUR. EXCEPT THE HOUR."', 'Every night the motel\'s owner sets it going again. Every night it stops at 11:58 and starts again at one o\'clock. The hour in between is not on the clock.'],
    'The motel clock: 11:58, and then one o\'clock. The hour in between is not there.');
  find('hv_vane', 'harrow_wind', ['A weather vane on a mast, and a tin box bolted to it: the Windy Gap weather log, kept by hand.', '"16 NOV 1983. 23:56: WIND WEST, STEADY. 23:58: WIND TURNED. TOWARD THE MILE. 23:59: SIREN HEARD FROM THE MILE. NOBODY CAME."', 'The last line, in the same hand, later: "IT WAS NOT A BOMB. IT DID NOT GO BANG. IT HUMMED."'],
    'The weather log: the wind turned toward the Mile at 23:58. It did not go bang. It hummed.');
  chat('hv_rancher', 'A RANCHER', 'farmer', ['My cattle won\'t cross the track. Never would. They stand at the edge and moo at the lake.', 'In \'83 the whole herd lay down at once, at two minutes to midnight, and got up again an hour later, like nothing. I lay down too. I didn\'t mean to.']);
  chat('hv_guard', 'A RANGE GUARD', 'cop', ['Bunker B is closed. It has been closed since 1983. I guard the closed. It is a full-time job.', 'If you go in, I did not see you. I do not see much. That is also part of the job.']);
  chat('hv_ufo', 'A UFO HUNTER', 'tourist', ['Lights over the lake every night! Green ones! I came for the aliens.', 'The man at the motel says it\'s not aliens. He says it\'s the test. I asked him what the test was. He said it\'s still running.']);
  chat('hv_geiger', 'A MAN WITH A COUNTER', 'tech', ['It doesn\'t tick here. That\'s the thing. Radiation would tick. This hums. My counter hums. It hums in a key.']);
  chat('hv_motel', 'THE MOTEL OWNER', 'granny', ['Forty years I\'ve run this place. One guest a year, maybe. They all ask for the room at the end. They all leave at one o\'clock in the morning without their luggage.', 'We lost an hour here, in \'83. Everybody did. Nobody misses it but me.']);
  // THE BLAST BUNKER
  D.buildLevel({ id: 'blastbunker', name: 'THE BLAST BUNKER', place: 'RANGE 3, BUNKER B (THE PALE HARROW)', theme: 'military', dark: 0.6, lightCol: '#e0ffe8', wallH: 11, music: 'tense',
    entry: { map: 'harrow', at: 'bunkerdoor', x: 189, y: 118, sx: 189.5, sy: 119.6, needs: { item: 'bunkerkey' }, deny: 'hv_bunkerdeny', paint: [['D', 189, 118, 189, 118]] },
    rooms: [
      { name: 'THE BLAST DOOR', foes: ['rangeguard', 'decon'], gate: 'clear', props: [['crate', 2, 1.6], ['ammocrate', 12, 1.6]] },
      { name: 'THE OBSERVATION SLIT', foes: ['rangeguard', 'rangeguard', 'decon'], gate: 'key', props: [['terminal', 3, 1.8], ['monitor', 11, 1.8]], walls: [['notice', 7, { read: 'bk_slit' }]] },
      { name: 'THE DECON SHOWERS', foes: ['decon', 'decon', 'decon'], gate: 'clear', props: [['barrel', 2, 6.8], ['barrel', 12, 6.8]] },
      { name: 'THE FILM ROOM', foes: ['rangeguard', 'decon'], gate: 'sensors', props: [['tapeshelf', 2.4, 1.6], ['tapeshelf', 11.6, 1.6]],
        clue: ['boxes', 7, 6.6, 'harrow_film', ['A projector and a can of film: "RANGE 3. 16.11.83. TEST: CARRIER, OPEN AIR."', 'You thread it up. A mast on a dry lake. At 23:58 the grass flattens toward the Quiet Mile, and every sheep in shot lies down at once, calm, eyes open.', 'No flash. No bang. The soundtrack is one note. You know the note. It is the HUM.']] },
      { name: 'THE CONTROL ROOM', foes: ['rangeguard', 'rangeguard', 'decon'], gate: 'clear', props: [['server', 2.4, 1.6], ['terminal', 11.6, 1.6]],
        clue: ['papers', 7, 6.6, 'range_timetable', ['The test timetable, pinned under glass. "23:58: CARRIER ON. 23:58 TO 00:58: SUBJECTS CALM. HOUR TO BE STRUCK FROM ALL RECORDS."', '"PUBLIC CLOCKS IN THE CARRIER AREA TO BE SET TO STOP AT 23:58 AND RESUME AT 01:00. THE HOUR DID NOT OCCUR."']] },
      { name: 'THE RANGE MASTER', props: [['deskexec', 11, 1.8, { read: 'bk_desk' }], ['cabinet', 2.4, 1.6]] },
    ],
    boss: ['rangemaster', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], kit: kit('harrow', 'bunkerdoor', { bunkerkey: true }, {}) });
  read('bk_slit', 'notice', 'THE OBSERVATION SLIT', ['A slot of thick glass facing the lake. Taped beside it: "DO NOT WATCH THE LAKE AT 23:58. YOU WILL LIE DOWN."']);
  read('bk_desk', 'note', 'THE RANGE MASTER\'S DESK', ['A medal for "SERVICE TO CALM", a jar of humbugs, and a letter of thanks from Dr. Hush: "The open-air carrier was a triumph. Now let us try it on a city."']);

  // =================================================================== HALLAM OLD TOWN
  {
    const OW = 200, OH = 140, paint = [['fill', 'T'], [':', 1, 1, OW - 2, OH - 2]], objs = [], facades = [], doors = [];
    const bld = (x0, y0, x1, y1, h) => { paint.push(['B', x0, y0, x1, y1]); if (h) paint.push(['ht', h, x0, y0, x1, y1]); };
    const front = (x0, x1, y1, style, col, sign) => facades.push(Object.assign({ x0, x1, y1, style, col }, sign ? { sign } : {}));
    paint.push(['o', 98, 48, 102, OH - 1], ['o', 4, 84, OW - 5, 87], ['~', 1, 112, OW - 2, 117], ['=', 97, 112, 103, 117], ['o', 4, 109, OW - 5, 111]);   // Main Street, Cross Street, the river and its bridge, the river lane
    // the market square, the clock, the minster, the museum, the works
    bld(95, 34, 105, 46, 64); front(95, 105, 46, 'temple', [196, 180, 150], 'THE HALLAM CLOCK');
    bld(18, 12, 56, 44, 34); front(18, 56, 44, 'temple', [180, 172, 156], 'HALLAM MINSTER');
    bld(140, 14, 178, 40, 18); front(140, 178, 40, 'museum', [210, 196, 170], 'MUSEUM OF OLD HALLAM');
    bld(160, 50, 190, 62, 10); front(160, 190, 62, 'warehouse', [130, 116, 100], 'HALLAM HERITAGE TRUST: WORKS');
    doors.push([37, 44, 'boarded'], [175, 62, 'boarded']);
    // half-timbered rows along Cross Street and the river lane
    const TUD = [[214, 196, 160], [200, 176, 140], [222, 206, 176], [190, 160, 130]];
    for (const [y0, y1] of [[76, 82], [100, 107]]) for (let x = 6; x <= OW - 14; x += 10) { if (x + 8 >= 96 && x <= 104) continue; bld(x, y0, x + 8, y1, 12); front(x, x + 8, y1, 'cabin', TUD[(x / 10 | 0) % 4]); doors.push([x + 4, y1, 'boarded']); }
    for (const [x, y] of [[76, 54], [84, 54], [116, 54], [124, 54], [76, 70], [124, 70]]) objs.push(P('stall', x, y));
    objs.push(S('frommoor', 100.9, 137.4, 'up'), X('tomoor', 100, OH - 1, 'greymoor', 'fromhallam', { tw: 2 }),
      W('clock', 97, 46, { read: 'hl_clockface' }), W('clock', 103, 46, { read: 'hl_clockface' }), P('fountain', 100, 62, { read: 'hl_fountain' }), P('stone', 86, 64, { id: 'hl_stone', act: 'hl_stone', label: 'LOOK' }), P('statue', 112, 64, { read: 'hl_statue' }),
      P('barrel', 164, 66, { id: 'hl_works', act: 'hl_works', label: 'LOOK' }), P('barrel', 168, 66), P('barrel', 172, 66), P('barrel', 186, 66), P('sacks', 178, 66),
      P('sign', 103.6, 132, { read: 'hl_sign' }), P('sign', 140, 42.4, { read: 'hl_museum' }), P('bench', 90, 73.4), P('bench', 110, 73.4),
      N('hl_crier', 'preacher', 96, 60.6), N('hl_guide', 'curator', 150, 42.6), N('hl_mason', 'janitor', 176, 64.6), N('hl_old', 'granny', 60, 88.6), N('hl_tourist', 'tourist', 120, 60.6),
      E('verger', 40, 48, { name: 'THE HEAD VERGER', carry: 'hl_idcard' }), { k: 'chest', id: 'hl_idcard', x: 40, y: 48, give: 'towerkeys', card: true, appear: { flag: 'hl_idcard_drop' } }, E('verger', 30, 50), E('cogman', 100, 50, { if: { night: true } }), E('knifer', 150, 110, { if: { night: true } }),
      P('streetlamp', 92, 50), P('streetlamp', 108, 50), P('streetlamp', 60, 86), P('streetlamp', 140, 86), L(92, 50, 26, '#ffd090'), L(108, 50, 26, '#ffd090'), L(60, 86, 24, '#ffd090'), L(140, 86, 24, '#ffd090'), L(100, 40, 40, '#fff0c0', { pulse: 1 }),
      Z('hlz0', 0, 0, OW - 1, OH - 1, { set: 'hallam_in' }), Z('hla1', 70, 48, 130, 80, { area: 'THE MARKET SQUARE' }), Z('hla2', 4, 108, 196, 118, { area: 'THE RIVER HALL' }));
    D.maps.hallam = { name: 'HALLAM OLD TOWN', size: [OW, OH], theme: 'street', lowrise: true, wallH: 14, dark: 0.55, dayDark: 0, outdoor: true, music: 'night', dayMusic: 'tense', paint, objs, facades, doors };
    const GM = D.maps.greymoor; GM.paint.push(['d', 40, 0, 41, 4]);
    GM.objs.push(X('tohallam', 40, 0, 'hallam', 'frommoor', { tw: 2 }), S('fromhallam', 40.9, 5.4, 'down'), P('sign', 43, 4.6, { read: 'hl_moorsign' }));
    D.places.push({ id: 'hallam', name: 'HALLAM OLD TOWN (NORTH OVER THE MOOR)', map: 'hallam', at: 'frommoor', req: { flag: 'hallam_in' } });
  }
  read('hl_moorsign', 'sign', 'HALLAM', ['NORTH: HALLAM OLD TOWN. A MEDIEVAL MARKET TOWN. EST. 1243. PLEASE MIND THE HISTORY.']);
  read('hl_sign', 'sign', 'WELCOME TO HALLAM', ['HALLAM OLD TOWN. EST. 1243. TWINNED WITH NOWHERE. PLEASE DO NOT TOUCH THE OLD THINGS. THEY ARE STILL DRYING.']);
  read('hl_clockface', 'plaque', 'THE HALLAM CLOCK', ['Both faces say 11:58. A brass plate: "THE HALLAM CLOCK. KEEPING THE TIME SINCE 1243." The hands are not moving. Neither is the minute after.']);
  read('hl_fountain', 'plaque', 'THE MARKET CROSS FOUNTAIN', ['"ERECTED 1243 BY THE GUILDS OF HALLAM." The brass plate is held on with crosshead screws.']);
  read('hl_statue', 'plaque', 'THE FOUNDER', ['A statue of the town\'s founder, ABBOT HALLAM, 1243. He is wearing a wristwatch. It says 11:58.']);
  read('hl_museum', 'sign', 'MUSEUM OF OLD HALLAM', ['EIGHT HUNDRED YEARS OF HISTORY. ALL OF IT ON ONE FLOOR. EXIT THROUGH THE GIFT SHOP. THE GIFT SHOP IS OLDER THAN THE MUSEUM.']);
  find('hl_stone', 'hallam_stone', ['A worn foundation stone by the fountain: "HALLAM. 1243." Moss in every letter.', 'Under the moss, along the bottom edge, a manufacturer\'s stamp pressed into the stone while it was wet: "HALLAM HERITAGE TRUST. POURED 14.03.1983. BATCH 9."'],
    'The 1243 stone. Poured, 1983, batch 9.');
  find('hl_works', 'hallam_tea', ['Barrels in the Heritage Trust\'s yard, each labelled AGEING SOLUTION. You lift a lid. It is cold tea. Hundreds of gallons of cold tea.', 'A clipboard: "STONES: 3 COATS. BEAMS: 5 COATS AND A SCRAPE. MANUSCRIPTS: TEA, THEN OVEN, 40 MINUTES. TOWN TO BE 800 YEARS OLD BY 1990."'],
    'The ageing yard: cold tea, by the barrel. The town was meant to be eight hundred years old by 1990.');
  chat('hl_crier', 'THE TOWN CRIER', 'preacher', ['OYEZ! OYEZ! It is eleven fifty-eight and all is well! (It is always eleven fifty-eight in Hallam.)', 'Hear ye: the Clock is closed to visitors. The Clock is always closed to visitors. The Clock does not like to be seen working.']);
  chat('hl_guide', 'A MUSEUM GUIDE', 'curator', ['Eight hundred years of history! This tankard is from 1243. This chair is from 1243. This museum is from 1243.', '(She lowers her voice.) The display cases have the date they were fitted on the back. 1983, all of them. I turn them so they face the wall.']);
  chat('hl_mason', 'A STONEMASON', 'janitor', ['I make old things. That\'s the job. You pour the stone, you knock the corners off, you paint it with tea. Three coats.', 'My dad did the minster. Did it in a fortnight. They had a service in it the Sunday after and everybody wept at how old it was.']);
  chat('hl_old', 'AN OLD WOMAN', 'granny', ['I remember when they built the old town. Spring of \'83. Lorries of stone and lorries of tea.', 'Before that this was a car park and a chip shop. I miss the chip shop. Nobody else remembers the chip shop. They remember the Middle Ages.']);
  chat('hl_tourist', 'A TOURIST', 'tourist', ['Isn\'t it marvellous? So much history! I can feel it. It smells of tea, history.']);
  // THE HALLAM CLOCK (a tower: you climb it floor by floor)
  D.buildLevel({ id: 'clocktower', name: 'THE HALLAM CLOCK', place: 'THE HALLAM CLOCK (HALLAM OLD TOWN)', theme: 'temple33', tower: true, dark: 0.55, lightCol: '#ffe6b0', wallH: 11, music: 'tense',
    entry: { map: 'hallam', at: 'clockdoor', x: 100, y: 46, sx: 100.5, sy: 47.6, needs: { item: 'towerkeys' }, deny: 'hl_clockdeny', paint: [['D', 100, 46, 100, 46]] },
    rooms: [
      { name: 'THE BELL ROPES', foes: ['verger', 'verger'], gate: 'clear', props: [['bench', 3, 6.8], ['bench', 11, 6.8]] },
      { name: 'THE WINDING ROOM', foes: ['cogman', 'verger'], gate: 'levers', levers: { order: [2, 0, 1], plaque: 'ct_plaque' }, props: [['crate', 2, 1.6]] },
      { name: 'THE PENDULUM SHAFT', foes: ['cogman', 'cogman'], gate: 'clear', props: [['barrel', 2, 6.8]], walls: [['notice', 7, { read: 'ct_pendulum' }]] },
      { name: 'THE GEAR LOFT', foes: ['cogman', 'verger', 'cogman'], gate: 'sensors', props: [['crate', 2.4, 1.6], ['crate', 11.6, 1.6]],
        clue: ['boxes', 7, 6.6, 'tower_gear', ['The great wheel of the Hallam Clock, eight feet across. Every tooth is worn bright except one gap.', 'A tooth has been ground off on purpose, at the position for 11:58. The wheel reaches the gap, waits a full hour while a second little motor takes over, and carries on at one o\'clock.']] },
      { name: 'THE KEEPER\'S DESK', foes: ['verger', 'cogman', 'verger'], gate: 'clear', props: [['desk2', 3, 1.8], ['cabinet', 11.6, 1.6]],
        clue: ['papers', 7, 6.6, 'clock_order', ['A council order, framed: "BY ORDER: ALL PUBLIC CLOCKS IN HALLAM, THE QUIET MILE, THE PALE HARROW AND NEW AVALON TO STOP AT 11:58 AND RESUME AT 01:00."', '"THE HOUR DOES NOT OCCUR. IT IS RESERVED." Signed by the Horologist, and countersigned by the Weather Tower.']] },
      { name: 'THE CLOCK FACE', props: [['deskexec', 11, 1.8, { read: 'ct_desk' }]] },
    ],
    boss: ['horologist', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], kit: kit('hallam', 'clockdoor', { towerkeys: true }, {}) });
  read('ct_plaque', 'plaque', 'A BRASS PLAQUE', ['"WIND THE LAST HOUR FIRST, THE FIRST HOUR LAST, AND NEVER THE ONE IN BETWEEN."']);
  read('ct_pendulum', 'notice', 'THE PENDULUM', ['The pendulum swings once every two seconds. At 11:58 it stops dead in the middle of a swing for one hour, and nobody can push it.']);
  read('ct_desk', 'note', 'THE HOROLOGIST\'S DESK', ['Behind the clock face, a desk lit through the numbers. A ledger: "THE RESERVED HOUR. USED: THURSDAYS (WEATHER), MONDAYS (LISTS), 16.11.83 (TEST)."']);

  // ------------------------------------------------------------------ evidence, theories, what the bosses say
  Object.assign(D.clues, {
    harrow_film: { kind: 'doc', title: 'THE RANGE 3 FILM (16.11.83)', text: 'Open-air test of a "carrier". At 23:58 the grass flattens toward the Quiet Mile and the sheep lie down, calm. No flash, no bang. The soundtrack is one note: the HUM.', img: 'photo' },
    harrow_wind: { kind: 'doc', title: 'THE WINDY GAP WEATHER LOG', text: '"23:58: WIND TURNED. TOWARD THE MILE. 23:59: SIREN HEARD FROM THE MILE. NOBODY CAME." Later: "IT WAS NOT A BOMB. IT DID NOT GO BANG. IT HUMMED."' },
    harrow_clock: { kind: 'doc', title: 'THE MOTEL CLOCK', text: 'Windy Gap\'s motel clock stops at 11:58 every night and starts again at one o\'clock. "ROOMS BY THE HOUR. EXCEPT THE HOUR."' },
    range_timetable: { kind: 'doc', title: 'THE TEST TIMETABLE', text: '"23:58: CARRIER ON. SUBJECTS CALM UNTIL 00:58. HOUR TO BE STRUCK FROM ALL RECORDS. PUBLIC CLOCKS TO STOP AT 23:58 AND RESUME AT 01:00."' },
    hallam_stone: { kind: 'doc', title: 'THE 1243 STONE', text: 'Hallam\'s foundation stone, "1243", carries a stamp pressed in while it was wet: "HALLAM HERITAGE TRUST. POURED 14.03.1983. BATCH 9."', img: 'photo' },
    hallam_tea: { kind: 'doc', title: 'THE AGEING YARD', text: 'Barrels of cold tea labelled AGEING SOLUTION. "STONES: 3 COATS. BEAMS: 5 COATS AND A SCRAPE. TOWN TO BE 800 YEARS OLD BY 1990."' },
    tower_gear: { kind: 'doc', title: 'THE MISSING TOOTH', text: 'The Hallam Clock\'s great wheel has one tooth ground off at 11:58. It waits an hour on a second motor and carries on at one.' },
    clock_order: { kind: 'doc', title: 'THE CLOCK ORDER', text: '"ALL PUBLIC CLOCKS IN HALLAM, THE QUIET MILE, THE PALE HARROW AND NEW AVALON TO STOP AT 11:58 AND RESUME AT 01:00. THE HOUR IS RESERVED."' },
  });
  Object.assign(D.hyps, {
    h_harrow: { a: 'harrow_film', b: 'harrow_wind', title: 'THE TEST WAS THE HUM', text: 'The 1983 "weapons test" on the Pale Harrow did not go bang. It hummed. It was the HUM\'s first open-air trial, and the wind carried it over the Quiet Mile while Em Marr rang it in.' },
    h_missinghour: { a: 'harrow_clock', b: 'range_timetable', title: 'THE HOUR THAT WAS TAKEN', text: 'On the night of the test an hour was struck from the record: everyone in the carrier\'s path lay down at 23:58 and got up at one, and every public clock was set to skip it, ever since.' },
    h_oldtown: { a: 'hallam_stone', b: 'hallam_tea', title: 'THE OLD TOWN IS NEW', text: 'Hallam\'s eight hundred years were poured in 1983 and aged with cold tea. A whole history, built in a spring and believed by Sunday. If they can make a past, what else in the city is history by tea?' },
    h_1158: { a: 'tower_gear', b: 'clock_order', title: 'EVERY CLOCK STOPS AT 11:58', text: 'The Hallam Clock is the master clock: one ground-off tooth, one reserved hour, and an order that every public clock follows it. Nell\'s clock, the station clock, the motel clock. The hour is kept for someone.' },
  });
  bt('rangemaster', ['Range is closed. Range has been closed since 1983. Lie down, please. It goes quicker if you lie down.'], 'You are on a live range!',
    ['Cease fire. Cease fire.', 'It was a test of calm. Open air, a whole valley. The sheep lay down. The Mile lay down. One woman up a ladder did not lie down. She rang it in.', 'Dr. Hush sent a letter of thanks. Then they built the tower in the city and did not need the range any more. They kept me. Somebody has to keep the hour.'],
    'The Range Master ran the 1983 open-air test of the HUM on the Pale Harrow, and keeps its hour out of the record.', 'hum', ['drhush'], 'Dr. Hush ran the test. I only pulled the switch.');
  bt('horologist', ['You are early. Everybody is early. It is always eleven fifty-eight.', 'Please stand still while I wind you.'], 'Mind the escapement!',
    ['Stop. Stop! You will knock it out of true.', 'The hour is reserved. The Weather Tower uses it on Thursdays. The machine uses it on Mondays. In 1983 the test used it. Nobody notices an hour if every clock agrees to skip it.', 'And the town? Built for the clock. A clock needs a town, and a town needs a history, and history is three coats of tea.'],
    'The Horologist keeps the reserved hour: every public clock stops at 11:58, and the hour is lent to whoever needs the city not to see.', 'sky', ['forecaster', 'chrono'], 'The Weather Tower books the hour on Thursdays. Thursday holds the rest.');
  if (D.asks) D.asks.push({ when: { hyp: 'h_harrow' }, q: 'The Range Master kept the hour. Who kept the film?', ans: null },
    { when: { hyp: 'h_missinghour' }, q: 'What happens in the reserved hour now, while every clock waits?', ans: null },
    { when: { hyp: 'h_oldtown' }, q: 'If Hallam was poured in 1983, what was here before, and what else was built old?', ans: null },
    { when: { hyp: 'h_1158' }, q: 'Who is the reserved hour being kept for?', ans: null });
  if (D.feed) D.feed.push(
    { a: 'gordo', t: 'drove out to the pale harrow. green lights over the dry lake at midnight. then it was 1am. i do not remember the drive home', req: { flag: 'harrow_in' } },
    { a: 'city', t: 'Hallam Old Town celebrates 800 years of history this weekend. Come and see the history. Please do not lick the history.', req: { flag: 'hallam_in' } },
    { a: 'hush', t: 'every clock in this city stops at 11:58 if you watch it long enough. nobody watches it long enough. watch it', req: { flag: 'clock_checked' } },
  );
  D.areaSub = Object.assign(D.areaSub || {}, { harrow: 'NOTHING HAPPENED HERE IN 1983', hallam: 'EST. 1243 (STILL DRYING)', blastbunker: 'DO NOT WATCH THE LAKE', clocktower: 'IT IS ALWAYS 11:58' });

  // (the regions, D.worlds, and where every open-air map sits, D.atlas, are in atlas.js)
})(typeof window !== 'undefined' ? window : globalThis);
