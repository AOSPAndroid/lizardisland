// ============================================================================
// THE RABBIT HOLE: HIGHVEIL AIR STATION, north through the back gate of the Precinct. The police keep the checkpoint, the
// Bureau of Continuity walks the apron, and the planes that paint the sky take off from here every morning at six.
// The scientists in the white coats are not from here: hit one and its face comes off (a grey underneath).
//   HANGAR 9 (a level): the mixing bay, the pilots' ready room, the cold room where the faces hang, the flight office,
//   and DR. CIRRUS, chief of flight science, who answers to the Governor's office and has very cold hands.
// Theories: THE SEAM IS THEIR DOOR, THE GOVERNMENT SIGNS THE SKY, THE VISITORS DON'T EAT HERE.
// Ties in with chemtrails.js (the seam over Array 7, the sky paste from the refinery) and the reserved hour (worlds2.js).
// Every force, agency, firm and person here is invented; nothing stands in for a real one.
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
  const read = (id, style, title, text) => { D.reads[id] = { style, title, pages: [].concat(text) }; };
  const find = (id, clue, lines, again) => { D.scripts[id] = [{ if: { noClue: clue }, say: lines, do: { clue } }, { say: [again || lines[lines.length - 1]] }]; };
  D.portraits = D.portraits || {};
  const chat = (id, who, ch, lines) => { D.portraits[who] = ch; D.scripts[id] = [{ who, say: lines }]; };
  const kit = (map, at, items, flags) => ({ map, at, st: { items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 16, weapon: 'bat' } });
  const shoot = o => Object.assign({ ai: 'shooter', r: 2.4, speed: 22, sight: 80, near: 24, far: 44, windup: 0.7, dart: 98, dartR: 1.1, dmg: 1, cd: [1.3, 2.1], range: 62, reach: 8, weight: 1.2, coins: [2, 5] }, o);
  const boss = o => Object.assign({ boss: true, sight: 99, dmg: 1, coins: [0, 0] }, o);
  const T = D.bossTalk = D.bossTalk || {};
  const bt = (type, meet, crack, down, gist, group, up, tie) => { T[type] = { meet, crack, down, gist, mini: false, group, up, tie, bye: null }; D.portraits[C.foes[type].name] = C.foes[type].shape; };

  Object.assign(C.foes, {
    // a scientist until you hit one: the first blow takes the face off (game.js unmask), and a grey is underneath
    aerosci: shoot({ name: 'A FLIGHT SCIENTIST', hp: 4, speed: 24, dart: 92, mask: ['labcoat'], under: 'grey', shape: 'grey', drops: [['ammo', 0.12]],
      underName: 'ALIEN', underCry: 'KZZT!', underCol: '#9ad8ff', underBark: ['KZZT. THAT WAS A GOOD FACE.', 'YOU HAVE SEEN THE NECK.', 'PLEASE DO NOT TELL THE GOVERNOR.', 'WE ARE FROM HERE. WE ARE FROM HERE.', 'THE HOUR IS NOT YET.'] }),
    cirrus: boss({ name: 'DR. CIRRUS', ai: 'shooter', hp: 32, r: 3.4, speed: 24, near: 26, far: 48, windup: 0.55, dart: 104, dartR: 1.4, cd: [0.6, 1.2], range: 72, reach: 9, weight: 3.5, summon: { type: 'aerosci', n: 2 }, enrage: { at: 0.3, cd: [0.4, 0.75] }, shape: 'cirrus' }),
  });
  D.items.flightpass = { name: 'A FLIGHT LINE PASS', desc: 'A laminated pass on a lanyard: "HIGHVEIL AIR STATION. FLIGHT LINE. HANGAR 9 (SCIENCE)." The photo is of nobody in particular.' };

  // =================================================================== HIGHVEIL AIR STATION (240 x 150)
  {
    const AW = 240, AH = 150, paint = [['fill', 'T'], [',', 1, 1, AW - 2, AH - 2]], objs = [], facades = [], doors = [];
    const bld = (x0, y0, x1, y1, h) => { paint.push(['B', x0, y0, x1, y1]); if (h) paint.push(['ht', h, x0, y0, x1, y1]); };
    const front = (x0, x1, y1, style, col, sign) => facades.push(Object.assign({ x0, x1, y1, style, col }, sign ? { sign } : {}));
    // the perimeter fence, the runway along the north, three taxiways down to the apron, the road in from the Precinct
    paint.push(['F', 10, 10, 229, 10], ['F', 10, 140, 229, 140], ['F', 10, 10, 10, 140], ['F', 229, 10, 229, 140]);
    paint.push(['=', 16, 16, 223, 29]);
    for (let x = 24; x <= 212; x += 12) paint.push(['P', x, 22, x + 5, 23]);
    paint.push(['=', 78, 30, 82, 58], ['=', 116, 30, 122, 72], ['=', 160, 30, 164, 58], ['=', 24, 59, 216, 72], ['=', 118, 73, 122, AH - 1]);
    paint.push([':', 18, 80, 50, 94], [':', 52, 109, 188, 112], [':', 190, 78, 210, 92], [':', 123, 124, 136, 136]);
    // the hangars, nose to the apron
    bld(36, 38, 74, 58, 22); front(36, 74, 58, 'warehouse', [150, 154, 160], 'HANGAR 7');
    bld(84, 38, 112, 58, 22); front(84, 112, 58, 'warehouse', [150, 154, 160], 'HANGAR 8');
    bld(126, 38, 156, 58, 24); front(126, 156, 58, 'warehouse', [176, 184, 196], 'HANGAR 9 (SCIENCE)');
    bld(168, 38, 204, 58, 22); front(168, 204, 58, 'warehouse', [150, 154, 160], 'HANGAR 10');
    doors.push([55, 58, 'boarded'], [98, 58, 'boarded'], [186, 58, 'boarded']);
    // the Bureau's liaison office, the science block, the tower, the checkpoint
    bld(56, 96, 100, 108, 14); front(56, 100, 108, 'station', [70, 74, 86], 'BUREAU OF CONTINUITY - AIR LIAISON');
    bld(140, 96, 184, 108, 16); front(140, 184, 108, 'station', [220, 224, 230], 'HIGHVEIL AERONAUTICAL SCIENCE');
    bld(196, 80, 204, 88, 48); front(196, 204, 88, 'station', [190, 196, 204], 'TOWER');
    bld(126, 126, 132, 132, 9); front(126, 132, 132, 'shop', [40, 70, 130], 'CHECKPOINT');
    doors.push([78, 108, 'boarded'], [162, 108, 'boarded'], [200, 88, 'boarded'], [129, 132, 'boarded']);
    objs.push(S('fromprecinct', 120.9, 147.4, 'up'), X('toprecinct', 119, AH - 1, 'precinct', 'fromairbase', { tw: 3 }),
      P('sign', 124.4, 145.4, { read: 'hb_gatesign' }), P('sign', 114.6, 74.4, { read: 'hb_apronsign' }), P('sign', 152, 113.4, { read: 'hb_menu' }),
      P('crate', 116, 138.6), P('crate', 124.4, 138.6), P('sign', 116.2, 136.4, { read: 'hb_stop' }),
      // the planes: three on the apron, one on the runway, and the tank farm that fills them
      P('sprayplane', 50, 66, { read: 'hb_plane' }), P('sprayplane', 96, 66), P('sprayplane', 186, 66), P('sprayplane', 200, 24),
      P('vat', 24, 85, { id: 'hb_tanks', act: 'hb_tanks', label: 'READ' }), P('vat', 34, 85), P('vat', 44, 85), P('barrel', 22, 91), P('barrel', 26, 91), P('barrel', 30, 91), P('barrel', 46, 91),
      P('mast', 214, 34, { id: 'hb_sock', act: 'hb_sock', label: 'READ' }), P('dish', 214, 114), P('dish', 222, 124),
      P('papers', 170, 114.4, { id: 'hb_badge', act: 'hb_badge', label: 'LOOK' }),
      P('crate', 60, 75), P('crate', 63, 75), P('ammocrate', 104, 75), P('barrel', 176, 75), P('barrel', 179, 75), P('crate', 206, 76),
      P('streetlamp', 40, 73.6), P('streetlamp', 100, 73.6), P('streetlamp', 140, 73.6), P('streetlamp', 200, 73.6), P('streetlamp', 116, 120), P('streetlamp', 124, 100),
      N('hb_pilot', 'sailor', 104, 76.6), N('hb_mech', 'janitor', 66, 76.6), N('hb_sci', 'labcoat', 158, 114.6), N('hb_guard', 'cop', 126, 134.6), N('hb_spotter', 'tourist', 16, 136.6),
      // the police hold the gate, the Bureau the apron, the scientists the planes
      E('armedcop', 112, 128), E('officer', 128, 120), E('officer', 110, 118),
      E('agent', 70, 70), E('agent', 150, 66), E('agent', 196, 92),
      E('aerosci', 54, 72), E('aerosci', 90, 72), E('aerosci', 180, 72), E('aerosci', 150, 114, { name: 'DR. STRATUS', carry: 'hb_idcard' }), { k: 'chest', id: 'hb_idcard', x: 150, y: 114, give: 'scibadge', card: true, appear: { flag: 'hb_idcard_drop' } }, E('aerosci', 30, 96),
      E('lizcop', 80, 114, { if: { night: true } }), E('agent', 120, 34, { if: { night: true } }),
      L(120, 72, 30, '#e8f0ff'), L(200, 84, 34, '#ff3030', { pulse: 1 }), L(162, 112, 24, '#d8f0ff'), L(78, 112, 22, '#ffe0a0'), L(129, 134, 18, '#a0c0ff', { flicker: 1 }),
      Z('hbz0', 0, 0, AW - 1, AH - 1, { set: 'airbase_in' }), Z('hba1', 14, 14, 226, 31, { area: 'THE FLIGHT LINE' }), Z('hba2', 22, 58, 218, 74, { area: 'THE APRON' }),
      Z('hba3', 16, 78, 52, 96, { area: 'THE TANK FARM' }), Z('hba4', 108, 118, 140, 146, { area: 'THE CHECKPOINT' }));
    // the rest of the fleet, parked in two rows, and the trucks that fill them
    for (const x of [34, 68, 84, 108, 132, 152, 172, 206]) objs.push(P('sprayplane', x, 62));
    for (const x of [30, 66, 138, 160, 204]) objs.push(P('sprayplane', x, 69.4));
    for (const x of [44, 76, 144, 196]) objs.push(P('car', x, 66.6));
    for (let x = 20; x <= 220; x += 25) objs.push(L(x, 15.5, 7, '#ff7050', { if: { night: true } }), L(x + 12, 30.5, 7, '#7090ff', { if: { night: true } }));
    D.maps.airbase = { name: 'HIGHVEIL AIR STATION', size: [AW, AH], theme: 'street', lowrise: true, wallH: 14, dark: 0.55, dayDark: 0, outdoor: true, music: 'night', dayMusic: 'tense', paint, objs, facades, doors };
    // the Precinct's back gate: through the north wall of the yard
    const PR = D.maps.precinct; PR.paint.push([':', 72, 0, 74, 0]);
    PR.objs.push(X('toairbase', 72, 0, 'airbase', 'fromprecinct', { tw: 3 }), S('fromairbase', 73.5, 1.8, 'down'), P('sign', 76.6, 1.6, { read: 'hb_precinctsign' }));
    D.places.push({ id: 'airbase', name: 'HIGHVEIL AIR STATION (THROUGH THE PRECINCT)', map: 'airbase', at: 'fromprecinct', req: { flag: 'airbase_in' } });
  }
  read('hb_precinctsign', 'sign', 'NORTH GATE', ['NORTH GATE: HIGHVEIL AIR STATION. ESCORTS AND AUTHORISED VEHICLES ONLY. THE ESCORT IS US.']);
  read('hb_gatesign', 'sign', 'HIGHVEIL AIR STATION', ['HIGHVEIL AIR STATION. AERONAUTICAL RESEARCH. WEATHER IMPROVEMENT. PLEASE DO NOT LOOK UP.']);
  read('hb_stop', 'sign', 'CHECKPOINT', ['STOP. SHOW YOUR PASS. IF YOU DO NOT HAVE A PASS, YOU ARE NOT HERE.']);
  read('hb_apronsign', 'sign', 'THE APRON', ['FLIGHT LINE. DEPARTURES 06:00 DAILY. HANGAR 9: SCIENCE STAFF ONLY (BADGES WORN AT ALL TIMES).']);
  read('hb_plane', 'plaque', 'A SPRAY PLANE', ['A crop sprayer with the crops painted out. The tanks under the wings say SKY PASTE (DAYTIME BLUE). The nozzles are still dripping blue.']);
  read('hb_menu', 'sign', 'TODAY IN THE CANTEEN', ['STAFF: SOUP, BREAD, TEA. SCIENCE: NOTHING FROM THE GROUND. NO SALT. NO IRON. WATER (DISTILLED, ROOM TEMPERATURE, IN THE DARK).']);
  find('hb_tanks', 'spray_manifest', ['A loading ledger on a clipboard, chained to the tank.', '"TANKS 1-3: SKY PASTE (DAYTIME BLUE), FROM AVALON CONTRAIL CO. TANK 4: CALM-7, FROM THE ELM STREET LAB. MIX 9 TO 1."', '"DISPERSAL: OVER THE CITY, THURSDAYS. MORE ON MONDAYS. DO NOT SPRAY THE GOVERNOR\'S HOUSE."'],
    'The tank ledger: sky paste and CALM-7, nine to one, over the city on Thursdays.');
  find('hb_sock', 'tower_log', ['A windsock on a mast, and a log in a tin box at the foot of it.', '"FLIGHT 9. DEPART 06:00. CLIMB TO THE SEAM. HOLD THERE 11:58 TO 01:00 (THE RESERVED HOUR). APPLY. RETURN."', '"NOTE FROM THE TOWER: WHY DO WE HOLD IN THE HOUR? REPLY FROM SCIENCE: SO NOBODY SEES THE DOOR OPEN."'],
    'The tower log: the planes hold at the seam in the reserved hour, "so nobody sees the door open".');
  find('hb_badge', 'visitor_badges', ['A lanyard in the grass outside the science block. A badge: "VISITING SCIENTIST. DR. STRATUS. ORIGIN:" and then nothing.', 'The photo is of a man with a nice, ordinary face. On the back, in biro: "WEAR IT STRAIGHT. THE NECK SHOWS."'],
    'A visiting scientist\'s badge: ORIGIN left blank. "WEAR IT STRAIGHT. THE NECK SHOWS."');
  D.scripts.hb_pilot = [
    { if: { not: 'hb_pass' }, who: 'A PILOT', say: ['You\'re not from the station. Good. Nobody from the station talks to me.', 'I fly Flight 9. Up at six, up to the seam, hold in the hour, spray, home. I\'ve never seen the seam. I\'m told not to look while I\'m holding.', 'I looked once. Something looked back.', 'Hangar 9 opens for science badges, not pilots. Dr. Stratus walks the front of the science block every evening with his badge on a lanyard. He\'s mostly coat. Take it off him.'], do: { set: 'hb_pass' } },
    { who: 'A PILOT', say: ['The scientists ride in the back. They never get airsick. They never sit down.'] },
  ];
  D.portraits['A PILOT'] = 'sailor';
  chat('hb_mech', 'A MECHANIC', 'janitor', ['I service the planes. Nozzles clog with the blue stuff. It sets like paint.', 'The scientists check my work. One of them leaned into the engine once, and his face slid. Like a mask in the heat. He held it on with both hands and walked off.']);
  chat('hb_sci', 'A SCIENTIST', 'labcoat', ['Good afternoon. I am a scientist. I am from here. I enjoy the weather, which we are improving.', 'Please do not stand so close. Thank you. That is far enough.']);
  chat('hb_guard', 'A CHECKPOINT OFFICER', 'cop', ['Pass? No pass. Then you are not here, and I am not talking to you.', 'The Commissioner says we escort the planes to the runway and then we turn around. You don\'t watch them take off. Nobody watches.']);
  chat('hb_spotter', 'A PLANE SPOTTER', 'tourist', ['Shh. Six o\'clock, every morning, four of them. Never a tail number. Never a flight plan filed.', 'They climb till they vanish. They come back an hour late with blue wings. I write it all down. Nobody asks to read it.']);
  D.scripts.hb_deny = [{ say: ['HANGAR 9. A card reader by the door: "SCIENCE STAFF ONLY. PRESENT YOUR BADGE."', 'The scientists wear their badges on lanyards. Dr. Stratus walks the front of the science block.'] }];

  // =================================================================== HANGAR 9 (the level)
  D.buildLevel({ id: 'hangar9', name: 'HANGAR 9', place: 'HANGAR 9 (HIGHVEIL AIR STATION)', theme: 'military', dark: 0.5, lightCol: '#e8f4ff', wallH: 12, music: 'tense',
    entry: { map: 'airbase', at: 'hangardoor', x: 141, y: 58, sx: 141.5, sy: 59.6, needs: { item: 'scibadge' }, deny: 'hb_deny', paint: [['D', 141, 58, 141, 58]] },
    rooms: [
      { name: 'THE HANGAR FLOOR', foes: ['agent', 'aerosci'], gate: 'clear', props: [['crate', 2, 1.6], ['ammocrate', 12, 1.6], ['barrel', 2, 6.8]] },
      { name: 'THE MIXING BAY', foes: ['aerosci', 'aerosci', 'agent'], gate: 'key', props: [['valve', 3, 2.4], ['barrel', 11, 6.8], ['barrel', 12.4, 6.8]], walls: [['notice', 7, { read: 'h9_mix' }]] },
      { name: 'THE PILOTS\' READY ROOM', foes: ['officer', 'armedcop', 'agent'], gate: 'clear', props: [['couch', 3, 1.8], ['couch', 11, 1.8], ['sidetable', 7, 6.6]] },
      { name: 'THE COLD ROOM', foes: ['aerosci', 'aerosci', 'aerosci'], gate: 'sensors', props: [['storeshelf', 2.4, 1.6], ['storeshelf', 11.6, 1.6]],
        clue: ['boxes', 7, 6.6, 'suit_rack', ['A long cold room, and a rail down the middle. On the rail, on hangers, people. Faces, necks, hands, in a row, empty.', 'Each has a name tag: DR. STRATUS. DR. NIMBUS. DR. CIRRUS (SPARE). The zips are at the back of the neck.', 'They are all a little short in the leg. Whatever wears them is not quite our shape.']] },
      { name: 'THE FLIGHT OFFICE', foes: ['lizcop', 'agent', 'aerosci'], gate: 'levers', levers: { order: [1, 2, 0], plaque: 'h9_plaque' }, props: [['desk2', 3, 1.8], ['cabinet', 11.6, 1.6]],
        clue: ['papers', 7, 6.6, 'flight_signoff', ['This month\'s flight plans, in a ring binder. Every page has three stamps.', '"APPROVED: OFFICE OF THE GOVERNOR." "ESCORT: CENTRAL PRECINCT (BY ORDER OF THE COMMISSIONER)." "GROUND SECURITY: BUREAU OF CONTINUITY."', 'A note clipped to the front, in a cold, careful hand: "THE CALM FOR US, THE SEAM FOR THEM. AS AGREED."']] },
      { name: 'DR. CIRRUS', props: [['deskexec', 11, 1.8, { read: 'h9_desk' }], ['terminal', 2.4, 1.6]] },
    ],
    boss: ['cirrus', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], kit: kit('airbase', 'hangardoor', { scibadge: true }, {}) });
  read('h9_mix', 'notice', 'THE MIXING BAY', ['MIX 9 PASTE TO 1 CALM. STIR CLOCKWISE. DO NOT BREATHE IT. (SCIENCE STAFF: BREATHE AS YOU LIKE.)']);
  read('h9_plaque', 'plaque', 'A BRASS PLAQUE', ['"THE SKY FIRST, THE CITY SECOND, THE DOOR LAST."']);
  read('h9_desk', 'note', 'DR. CIRRUS\'S DESK', ['A model plane, a jar of something blue, and a framed photograph of the sky with one square of it cut out. Under it: "HOME."']);

  // ------------------------------------------------------------------ evidence, theories, what Dr. Cirrus says
  Object.assign(D.clues, {
    spray_manifest: { kind: 'doc', title: 'THE TANK LEDGER', text: 'Highveil\'s tanks: sky paste from Avalon Contrail Co. and CALM-7 from the Elm Street lab, mixed nine to one. "DISPERSAL: OVER THE CITY, THURSDAYS. DO NOT SPRAY THE GOVERNOR\'S HOUSE."' },
    tower_log: { kind: 'doc', title: 'THE TOWER LOG', text: '"FLIGHT 9: CLIMB TO THE SEAM. HOLD 11:58 TO 01:00 (THE RESERVED HOUR)." Asked why, Science wrote back: "SO NOBODY SEES THE DOOR OPEN."' },
    visitor_badges: { kind: 'doc', title: 'A VISITING SCIENTIST\'S BADGE', text: '"VISITING SCIENTIST. DR. STRATUS. ORIGIN:" (blank). On the back: "WEAR IT STRAIGHT. THE NECK SHOWS."', img: 'photo' },
    hb_canteen: { kind: 'doc', title: 'THE CANTEEN BOARD', text: 'For the science staff: "NOTHING FROM THE GROUND. NO SALT. NO IRON. WATER, DISTILLED, IN THE DARK."' },
    suit_rack: { kind: 'doc', title: 'THE COLD ROOM', text: 'A rail of empty people on hangers: faces, necks, hands, each with a name tag (DR. STRATUS, DR. NIMBUS, DR. CIRRUS (SPARE)). Zips at the back of the neck. All a little short in the leg.', img: 'photo' },
    flight_signoff: { kind: 'doc', title: 'THE FLIGHT PLANS', text: 'Three stamps on every page: the Governor\'s office approves, the Commissioner\'s police escort, the Bureau guards the ground. "THE CALM FOR US, THE SEAM FOR THEM. AS AGREED."' },
  });
  // the canteen board is a clue too (read it, then it is in the file)
  D.scripts.hb_menuclue = [{ if: { noClue: 'hb_canteen' }, say: ['You copy the canteen board into your notes. Nothing from the ground. Nobody from the ground, either.'], do: { clue: 'hb_canteen' } }, { say: ['NOTHING FROM THE GROUND.'] }];
  { const sgn = D.maps.airbase.objs.find(o => o.read === 'hb_menu'); delete sgn.read; Object.assign(sgn, { id: 'hb_menuclue', act: 'hb_menuclue', label: 'READ' }); }
  Object.assign(D.hyps, {
    h_seamdoor: { a: 'tower_log', b: 'suit_rack', title: 'THE SEAM IS THEIR DOOR', text: 'The seam the planes paint over every morning is not a tear in the sky. It is a door. The flight scientists came through it, and the paste is not there to keep it shut. It is there so nobody sees it open, in the hour every clock skips.' },
    h_skysigned: { a: 'spray_manifest', b: 'flight_signoff', title: 'THE GOVERNMENT SIGNS THE SKY', text: 'The trails carry CALM-7 over the city on Thursdays. The Governor\'s office signs every flight, the Commissioner\'s police escort it and the Bureau guards the ground. The calm for the scaled ones in charge, the seam for the visitors: a deal.' },
    h_visitors: { a: 'visitor_badges', b: 'hb_canteen', title: 'THE VISITORS DON\'T EAT HERE', text: 'Highveil\'s scientists eat nothing from the ground, drink their water in the dark and wear their faces on lanyards. They are not from here, and the Air Station is where they keep them.' },
  });
  bt('cirrus', ['Good afternoon. I am a scientist. I am from here.', 'You are standing too close. You are always standing too close.'], 'Mind the face! It is my only good one!',
    ['Enough. Enough. Let me hold my neck on.', 'We came through the seam in your reserved hour, when every clock agrees to look away. We paint it over every morning so nobody sees it open. You call it weather.', 'The scaled ones upstairs wanted the city calm. We wanted a door nobody watches. The Governor signed for both.'],
    'Dr. Cirrus runs flight science at Highveil: the visitors come through the seam in the reserved hour, and the Governor\'s office signs the flights that hide it.', 'sky', ['governor', 'commissioner'], 'The Governor signs my flight plans. The Commissioner sends the escort. Ask them about the weather.');
  if (D.asks) D.asks.push({ when: { hyp: 'h_seamdoor' }, q: 'If the seam is a door, how many have come through it, and how many faces are on the rail?', ans: null },
    { when: { hyp: 'h_skysigned' }, q: 'The Governor\'s house is never sprayed. Who else is left off the map?', ans: null },
    { when: { hyp: 'h_visitors' }, q: 'Where do the visitors go when the hangar door shuts?', ans: null });
  if (D.feed) D.feed.push(
    { a: 'gordo', t: 'four planes out of highveil at 6am. no tail numbers. they climbed till they were gone and came back with blue wings. weather improvement they say', req: { flag: 'airbase_in' } },
    { a: 'city', t: 'Highveil Air Station thanks residents for their patience during this season\'s weather improvement. Please do not look up.', req: { flag: 'airbase_in' } },
  );
  D.areaSub = Object.assign(D.areaSub || {}, { airbase: 'PLEASE DO NOT LOOK UP', hangar9: 'SCIENCE STAFF ONLY' });
})(typeof window !== 'undefined' ? window : globalThis);
