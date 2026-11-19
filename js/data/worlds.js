// ============================================================================
// THE RABBIT HOLE: more of the world. D.worlds is the list of regions the MAP app draws as one chart (main.js), and two
// new ones live here (two more in worlds2.js):
//   PLEASANT ACRES   a model suburb east of the Grid: four hundred identical houses, a perfectly round lake, and birds
//                    that never land on the ground. THE HOMEOWNERS' ASSOCIATION runs it (a level: the Chair).
//   LOWE BAY         the seaside, south of the Flats past the canal: a pier, beach huts, a lighthouse, a tide that keeps
//                    to a timetable, and THE PIER ARCADE, whose back room posts half of Squawk (a level: the Community
//                    Manager).
// Theories: THE BIRDS ARE BATTERY-POWERED, THE SUBURB IS A SET, THE TIDE IS ON A TIMETABLE, MOST OF SQUAWK IS BOTS.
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
  const DG = (id, x, y, give) => ({ k: 'dig', id, x, y, give });
  const read = (id, style, title, text) => { D.reads[id] = { style, title, pages: [].concat(text) }; };
  const find = (id, clue, lines, again) => { D.scripts[id] = [{ if: { noClue: clue }, say: lines, do: { clue } }, { say: [again || lines[lines.length - 1]] }]; };
  D.portraits = D.portraits || {};
  const chat = (id, who, ch, lines, more) => { D.portraits[who] = ch; D.scripts[id] = (more || []).concat([{ who, say: lines }]); };
  const kit = (map, at, items, flags) => ({ map, at, st: { items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 16, weapon: 'bat' } });
  const brawl = o => Object.assign({ ai: 'brawler', r: 2.3, speed: 28, sight: 74, reach: 9, windup: 0.42, lunge: 94, lungeT: 0.19, dmg: 1, recover: 0.55, cd: [0.35, 0.9], weight: 1.1, coins: [2, 5] }, o);
  const float = o => Object.assign({ ai: 'floater', r: 2.2, speed: 16, sight: 72, orbit: 26, windup: 0.75, ring: { vr: 34, max: 30, th: 2.2 }, dmg: 1, cd: [2.2, 3.0], weight: 0.6, fly: true, coins: [1, 2] }, o);
  const boss = o => Object.assign({ boss: true, sight: 99, dmg: 1, coins: [0, 0] }, o);
  const T = D.bossTalk = D.bossTalk || {};
  const bt = (type, meet, crack, down, gist, group, up, tie, bye) => { T[type] = { meet, crack, down, gist, mini: false, group, up, tie, bye: bye || null }; D.portraits[C.foes[type].name] = C.foes[type].shape; };

  Object.assign(C.foes, {
    warden: brawl({ name: 'A COMPLIANCE OFFICER', hp: 4, shape: 'clerk', drops: [['ammo', 0.05]] }),
    birddrone: float({ name: 'A PIGEON (SERVICED)', hp: 2, shape: 'huntdrone' }),
    hoachair: boss({ name: 'THE CHAIR', ai: 'shooter', hp: 28, r: 3.2, speed: 22, near: 26, far: 48, windup: 0.6, dart: 100, dartR: 1.3, cd: [0.8, 1.4], range: 70, reach: 9, weight: 3, summon: { type: 'birddrone', n: 3 }, enrage: { at: 0.3, cd: [0.5, 0.9] }, shape: 'granny' }),
    engager: brawl({ name: 'AN ENGAGEMENT TEAM', hp: 3, speed: 32, shape: 'intern' }),
    commanager: boss({ name: 'THE COMMUNITY MANAGER', ai: 'brawler', hp: 30, r: 3.3, speed: 27, reach: 12, windup: 0.5, lunge: 126, lungeT: 0.23, recover: 0.6, cd: [0.3, 0.8], weight: 3.5, summon: { type: 'engager', n: 3 }, enrage: { at: 0.32, speed: 35, cd: [0.18, 0.45] }, shape: 'intern' }),
  });

  // =================================================================== PLEASANT ACRES
  {
    const AW = 200, AH = 150, paint = [['fill', 'T'], [',', 1, 1, AW - 2, AH - 2]], objs = [], facades = [], doors = [];
    const bld = (x0, y0, x1, y1, h) => { paint.push(['B', x0, y0, x1, y1]); if (h) paint.push(['ht', h, x0, y0, x1, y1]); };
    const front = (x0, x1, y1, style, col, sign) => facades.push(Object.assign({ x0, x1, y1, style, col }, sign ? { sign } : {}));
    const STREETS = [22, 46, 100, 124];
    for (const y of STREETS) paint.push([':', 3, y - 1, AW - 4, y - 1], ['o', 3, y, AW - 4, y + 2], [':', 3, y + 3, AW - 4, y + 3]);
    paint.push([':', 0, 71, AW - 2, 71], ['o', 0, 72, AW - 2, 75], [':', 0, 76, AW - 2, 76]);                  // the boulevard, in from the Grid
    paint.push(['o', 96, 6, 99, 144], ['o', 6, 6, 9, 144], ['o', 186, 6, 189, 144]);                            // three avenues across them
    // the landmarks along the boulevard
    bld(104, 56, 132, 69, 14); front(104, 132, 69, 'hall', [214, 206, 184], 'PLEASANT ACRES HOMEOWNERS\' ASSOCIATION');
    bld(14, 56, 44, 69, 12); front(14, 44, 69, 'brick', [170, 120, 96], 'ACRES ELEMENTARY');
    bld(146, 52, 168, 69, 20); front(146, 168, 69, 'temple', [222, 220, 214], 'FIRST CHURCH OF THE ACRES');
    bld(56, 60, 57, 61, 30);                                                                                    // the water tower
    const busy = (x0, x1, y0, y1) => [[104, 132, 52, 70], [14, 44, 52, 70], [146, 168, 48, 70], [94, 101, 0, 149], [4, 11, 0, 149], [184, 191, 0, 149], [52, 60, 56, 66]].some(([a, b, c, d]) => x1 >= a && x0 <= b && y1 >= c && y0 <= d);
    // four hundred houses, all the same (one is not)
    let n = 0;
    for (const y of STREETS.concat([72])) for (let x = 12; x <= AW - 14; x += 11) {
      const y0 = y - 9, y1 = y - 3; if (busy(x, x + 7, y0, y1)) continue;
      n++; const odd = n === 23;
      bld(x, y0, x + 7, y1, 9); front(x, x + 7, y1, 'house', odd ? [120, 160, 200] : [214, 200, 176], odd ? 'No. 23' : null);
      doors.push([x + 3, y1, 'boarded']);
      objs.push(P('mailbox', x + 6, y - 1.6, n === 31 ? { read: 'ac_mailbox' } : {}));
      if (n % 3 === 0) objs.push(P('car', x + 2.5, y - 1.4));
      if (n % 7 === 0) objs.push(P('pigeons', x + 4, y - 2));
    }
    // the lake: a perfect circle
    for (let dy = -7; dy <= 7; dy++) { const hw = Math.round(Math.sqrt(49 - dy * dy) * 1.2); paint.push(['~', 150 - hw, 137 + dy, 150 + hw, 137 + dy]); }
    paint.push(['o', 96, 0, 99, 5]);                          // the avenue runs on up to the Grid
    objs.push(S('fromgrid', 97.9, 1.8, 'down'), X('togrid', 97, 0, 'district', 'fromacres', { tw: 2 }),
      N('ac_kid', 'kid', 70, 77.6), N('ac_mail', 'mailman', 30, 47.4), N('ac_dad', 'farmer', 140, 20.6), N('ac_birder', 'birder', 150, 128.4),
      N('ac_n1', 'suit', 50, 23.6), N('ac_n2', 'suit', 90, 47.6), N('ac_n3', 'suit', 120, 101.6), N('ac_n4', 'suit', 160, 125.6), N('ac_n5', 'suit', 30, 125.6), N('ac_n6', 'suit', 175, 77.6),
      P('pigeons', 145, 128.6, { id: 'ac_deadbird', act: 'ac_deadbird', label: 'LOOK' }), P('bench', 140, 128.4), P('bench', 160, 128.4), P('sign', 3, 69.6, { read: 'ac_welcome' }),
      E('warden', 80, 76, { name: 'THE HEAD WARDEN', carry: 'ac_idcard' }), { k: 'chest', id: 'ac_idcard', x: 80, y: 76, give: 'hoapass', card: true, appear: { flag: 'ac_idcard_drop' } }, E('warden', 120, 48), E('birddrone', 60, 100), E('birddrone', 170, 24), E('intern', 110, 125, { if: { night: true } }),
      P('streetlamp', 20, 71), P('streetlamp', 60, 71), P('streetlamp', 100, 71), P('streetlamp', 140, 71), P('streetlamp', 180, 71),
      L(20, 71, 26, '#ffe6b0'), L(60, 71, 26, '#ffe6b0'), L(100, 71, 26, '#ffe6b0'), L(140, 71, 26, '#ffe6b0'), L(180, 71, 26, '#ffe6b0'),
      Z('acz0', 0, 0, AW - 1, AH - 1, { set: 'acres_in' }), Z('aca1', 136, 128, 166, 146, { area: 'THE LAKE (PERFECTLY ROUND)' }), Z('aca2', 0, 70, 30, 78, { area: 'PLEASANT ACRES' }));
    D.maps.acres = { name: 'PLEASANT ACRES', size: [AW, AH], theme: 'street', lowrise: true, wallH: 14, dark: 0.5, dayDark: 0, outdoor: true, music: 'night', dayMusic: 'tense', paint, objs, facades, doors };
    const G2 = D.maps.district;                                                                   // the Grid's south-east road runs on into the Acres
    G2.paint.push([':', 66, 100, 68, 115]);                   // an alley through the south row of towers
    G2.objs.push(X('toacres', 66, 115, 'acres', 'fromgrid', { tw: 3 }), S('fromacres', 67.5, 113.4, 'up'), P('sign', 64.4, 100.2, { read: 'ac_gridsign' }));
    D.places.push({ id: 'acres', name: 'PLEASANT ACRES (SOUTH OF THE GRID)', map: 'acres', at: 'fromgrid', req: { flag: 'acres_in' } });
  }
  read('ac_gridsign', 'sign', 'PLEASANT ACRES', ['SOUTH, DOWN THE ALLEY: PLEASANT ACRES. A NICE PLACE TO LIVE. A NICE PLACE TO HAVE ALWAYS LIVED.']);
  read('ac_welcome', 'sign', 'WELCOME TO PLEASANT ACRES', ['WELCOME HOME. PLEASE KEEP LAWNS AT 2.5 CM. PLEASE DO NOT FEED THE BIRDS. THE BIRDS ARE FED.']);
  read('ac_mailbox', 'note', 'A MAILBOX', ['Every letter in it is addressed to THE OCCUPANT. So is every letter in the next one. And the next.']);
  find('ac_deadbird', 'bird_battery', ['A pigeon, dead in the gutter by the lake, on its back with its feet up like a stopped clock.', 'There is a little panel under one wing, held shut with a screw. Inside: a battery, a sim card, and a sticker: "PROPERTY OF PLEASANT ACRES HOA. DO NOT FEED."'],
    'The dead pigeon. The panel under its wing is still open. Nobody has come for it. Nobody needs to: there are plenty.');
  chat('ac_kid', 'A KID ON A BIKE', 'kid', ['Have you noticed the birds never land on the ground? They do the wires and the roofs and the lake rail. Never the grass. My dad says it\'s because the grass is so nice.', 'And our house is the only blue one. Number 23. Mum painted it. The HOA came round every day for a week. Then they stopped coming. Now they just watch.']);
  chat('ac_dad', 'A DAD MOWING', 'farmer', ['Mowing! Saturday! Every Saturday since 1983. Lovely lawn.', '(The lawn is already short. It is exactly 2.5 cm. It has never been anything else. He keeps mowing.)']);
  chat('ac_birder', 'A BIRDWATCHER', 'birder', ['Forty years of birdwatching, and I have never seen a pigeon here eat. Not once. They sit on the rail at seven, at noon and at six, facing the houses.', 'Last spring one fell off the rail and sparked. I\'ve kept my notes. Have a look at the one in the gutter if you don\'t believe me.']);
  D.portraits['A MAIL CARRIER'] = 'mailman';
  D.scripts.ac_mail = [{ if: { noClue: 'acres_mail' }, who: 'A MAIL CARRIER', say: ['Four hundred houses. Four hundred letters. Every one to THE OCCUPANT. Same post, same day, same weight.', 'I\'ve been doing this round since 1983 and I\'ve never once seen anybody take the post in. It\'s gone in the morning. The boxes empty themselves.', 'Here, take one. Nobody will miss it. That\'s rather the point.'], do: { clue: 'acres_mail' } },
    { who: 'A MAIL CARRIER', say: ['Same round, same letters. One day I\'ll miss a box and see what happens. Not today.'] }];
  const NB = ['Lovely day. Lovely day.', 'Hello, neighbour! Lovely day.', 'Lovely day! The birds are lovely today.', 'Morning! Lovely lawn. Lovely day.', 'Lovely. Day. Neighbour.', 'Have we met? Lovely day, neighbour.'];
  NB.forEach((t, i) => chat('ac_n' + (i + 1), 'A NEIGHBOUR', 'suit', [t]));
  // THE HOMEOWNERS' ASSOCIATION
  D.buildLevel({ id: 'hoa', name: 'THE HOMEOWNERS\' ASSOCIATION', place: 'PLEASANT ACRES HOA', theme: 'office', dark: 0.36, lightCol: '#fff4e0', wallH: 11, music: 'tense',
    entry: { map: 'acres', at: 'hoadoor', x: 118, y: 69, sx: 118.5, sy: 70.6, needs: { item: 'hoapass' }, deny: 'ac_hoadeny', paint: [['D', 118, 69, 118, 69]] },
    rooms: [
      { name: 'THE RECEPTION', foes: ['warden', 'warden'], gate: 'clear', props: [['plant', 2, 1.6], ['plant', 12, 1.6], ['desk2', 7, 1.8]] },
      { name: 'THE COMPLIANCE OFFICE', foes: ['warden', 'warden', 'intern'], gate: 'key', props: [['cabinet', 2.4, 1.6], ['cabinet', 11.6, 1.6], ['desk2', 7, 6.6, { read: 'hoa_fines' }]] },
      { name: 'THE LAWN ROOM', foes: ['birddrone', 'warden'], gate: 'clear', props: [['plant', 3, 6.8], ['plant', 11, 6.8]], walls: [['notice', 7, { read: 'hoa_lawn' }]] },
      { name: 'THE ROOST', foes: ['birddrone', 'birddrone', 'birddrone'], gate: 'sensors', props: [['server', 2.4, 1.6], ['server', 11.6, 1.6]],
        clue: ['boxes', 7, 6.6, 'roost_invoice', ['Racks of charging perches, a pigeon on each, eyes shut, a green light blinking under each wing.', 'An invoice on the rack: "ROOST MAINTENANCE. 4,000 UNITS. FIRMWARE 9.1 (FACES, PLATES, VOICES). BILLED TO: AVALON HOLDINGS, FACILITIES."']] },
      { name: 'THE MODEL HOME', foes: ['intern', 'intern', 'warden'], gate: 'clear', props: [['couch', 3, 1.8], ['tv', 11, 1.8], ['sidetable', 7, 6.6]],
        clue: ['papers', 11.6, 6.6, 'acres_floorplan', ['The floor plan of the model home, framed, and under it, four hundred copies: HOUSE 1 to HOUSE 400. Every one identical, to the socket.', 'One sheet is stamped in red: "HOUSE 23: UNAUTHORISED COLOUR. MONITOR."']] },
      { name: 'THE CHAIR\'S OFFICE', props: [['deskexec', 11, 1.8, { read: 'hoa_desk' }], ['plant', 2.4, 1.6]] },
    ],
    boss: ['hoachair', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], kit: kit('acres', 'hoadoor', { hoapass: true }, {}) });
  read('hoa_fines', 'note', 'THE FINES LEDGER', ['Fines this year: grass at 2.6 cm (12), curtain left open after 22:00 (40), a visitor (3), a question asked at a meeting (1). The question was never answered. The fine was.']);
  read('hoa_lawn', 'notice', 'LAWN STANDARDS', ['LAWNS: 2.5 CM. HEDGES: 1.2 M. CHILDREN: SEEN. BIRDS: NOT FED (SEE ROOST). NEIGHBOURS: LOVELY.']);
  read('hoa_desk', 'note', 'THE CHAIR\'S DESK', ['A gavel, a bowl of birdseed nobody needs, and a framed certificate: "PLEASANT ACRES: A SHOW HOME FOR AVALON HOLDINGS. PILOT 1983. STILL RUNNING."']);

  // =================================================================== LOWE BAY
  {
    const BW = 210, BH = 130, paint = [['fill', 'T'], [',', 1, 1, BW - 2, BH - 2]], objs = [], facades = [], doors = [];
    const bld = (x0, y0, x1, y1, h) => { paint.push(['B', x0, y0, x1, y1]); if (h) paint.push(['ht', h, x0, y0, x1, y1]); };
    const front = (x0, x1, y1, style, col, sign) => facades.push(Object.assign({ x0, x1, y1, style, col }, sign ? { sign } : {}));
    paint.push(['o', 116, 0, 119, 77], [':', 2, 78, BW - 3, 83], ['y', 1, 84, BW - 2, 95], ['~', 1, 96, BW - 2, BH - 2], ['b', 101, 84, 106, 122], ['b', 94, 112, 113, 122]);   // the road down, the prom, the beach, the sea, the pier
    paint.push(['o', 2, 40, BW - 3, 43], [':', 2, 39, BW - 3, 39], [':', 2, 44, BW - 3, 44]);                                 // the high street
    // the seafront
    bld(92, 64, 114, 77, 14); front(92, 114, 77, 'shop', [230, 120, 160], 'LOWE BAY PIER ARCADE');
    bld(14, 60, 46, 77, 22); front(14, 46, 77, 'hall', [236, 230, 214], 'THE GRAND HOTEL');
    bld(52, 68, 66, 77, 10); front(52, 66, 77, 'shop', [120, 180, 220], 'FISH BAR');
    bld(70, 68, 86, 77, 10); front(70, 86, 77, 'shop', [250, 190, 210], 'ROCK SHOP');
    bld(122, 66, 136, 77, 12); front(122, 136, 77, 'house', [200, 220, 200], 'SEA VIEW GUEST HOUSE');
    bld(140, 66, 154, 77, 12); front(140, 154, 77, 'house', [220, 210, 240], 'BAY VIEW GUEST HOUSE');
    bld(164, 60, 196, 77, 14); front(164, 196, 77, 'warehouse', [120, 130, 140], 'LOWE BAY TIDAL AUTHORITY');
    // the town up the hill: terraces along the high street
    for (let x = 6; x <= BW - 16; x += 13) { if (x + 10 >= 115 && x <= 120) continue; bld(x, 28, x + 10, 37, 12); front(x, x + 10, 37, 'house', [[200, 170, 150], [170, 190, 200], [210, 200, 160], [190, 160, 170]][(x / 13 | 0) % 4]); doors.push([x + 5, 37, 'boarded']); }
    // beach huts, every one a different colour
    const HUT = [[230, 90, 90], [90, 160, 230], [240, 210, 80], [120, 200, 140], [240, 150, 60], [190, 120, 220]];
    for (let x = 8, k = 0; x <= 90; x += 7, k++) { bld(x, 84, x + 3, 86, 6); front(x, x + 3, 86, 'cabin', HUT[k % HUT.length]); }
    objs.push(S('fromflats', 117.9, 1.8, 'down'), X('toflats', 117, 0, 'flats', 'frombay', { tw: 2 }),
      P('lighthouse', 198, 90, { read: 'lb_lighthouse' }), P('telescope', 103.5, 120, { read: 'lb_scope' }), P('bench', 97, 114), P('bench', 110, 114), P('bench', 40, 80), P('bench', 160, 80),
      P('stall', 60, 81.6, { read: 'lb_ices' }), P('stall', 130, 81.6), N('lb_tides', 'fisher', 132, 80.6), N('lb_ices', 'baker', 62, 80.6), N('lb_guard', 'sailor', 84, 90), N('lb_detector', 'tourist', 150, 90),
      N('lb_family', 'tourist', 40, 88), N('lb_old', 'granny', 175, 80.6), P('pigeons', 120, 86), P('pigeons', 30, 82), P('rowboat', 60, 99), P('rowboat', 150, 101),
      P('valve', 180, 80.4, { id: 'lb_sluice', act: 'lb_sluice', label: 'LOOK' }), P('sign', 104, 82.6, { read: 'lb_pier' }), P('sign', 120.6, 2.6, { read: 'lb_townsign' }),
      DG('lb_dig1', 140, 92, 'coins:12'), DG('lb_dig2', 70, 90, 'coins:8'), DG('lb_dig3', 180, 93, 'heartp'),
      E('knifer', 60, 42, { if: { night: true } }), E('engager', 120, 42, { name: 'THE FLOOR MANAGER', carry: 'lb_idcard' }), { k: 'chest', id: 'lb_idcard', x: 120, y: 42, give: 'staffband', card: true, appear: { flag: 'lb_idcard_drop' } }, E('engager', 140, 80),
      P('streetlamp', 20, 78.6), P('streetlamp', 60, 78.6), P('streetlamp', 100, 78.6), P('streetlamp', 140, 78.6), P('streetlamp', 180, 78.6),
      L(20, 79, 26, '#ffe6b0'), L(60, 79, 26, '#ffe6b0'), L(100, 79, 26, '#ffe6b0'), L(140, 79, 26, '#ffe6b0'), L(180, 79, 26, '#ffe6b0'), L(103, 70, 30, '#ff7ab0', { pulse: 1 }), L(198, 88, 50, '#fff4c0', { pulse: 1 }),
      Z('lbz0', 0, 0, BW - 1, BH - 1, { set: 'lowebay_in' }), Z('lba1', 92, 84, 114, 124, { area: 'THE PIER' }), Z('lba2', 2, 78, 207, 95, { area: 'THE SEAFRONT' }));
    D.maps.lowebay = { name: 'LOWE BAY', size: [BW, BH], theme: 'street', lowrise: true, wallH: 14, dark: 0.45, dayDark: 0, outdoor: true, music: 'night', dayMusic: 'tense', paint, objs, facades, doors };
    const F = D.maps.flats; F.paint.push([',', 120, 99, 121, 99]); F.objs.push(X('tobay', 120, 99, 'lowebay', 'fromflats', { tw: 2 }), S('frombay', 120.9, 97.4, 'up'), P('sign', 123, 97.6, { read: 'lb_flatsign' }));
    D.places.push({ id: 'lowebay', name: 'LOWE BAY (SOUTH OF THE FLATS)', map: 'lowebay', at: 'fromflats', req: { flag: 'lowebay_in' } });
  }
  read('lb_flatsign', 'sign', 'LOWE BAY', ['SOUTH: LOWE BAY. THE SEASIDE. HIGH TIDE 14:06. LOW TIDE 20:18. EVERY DAY.']);
  read('lb_townsign', 'sign', 'LOWE BAY', ['WELCOME TO LOWE BAY. THE SEA IS OPEN 9 TO 5.']);
  read('lb_lighthouse', 'plaque', 'THE LIGHTHOUSE', ['LOWE POINT LIGHT. AUTOMATED 1983. Nobody has climbed it since. The light still turns. At night it does not sweep the sea. It sweeps the town.']);
  read('lb_scope', 'note', 'A TELESCOPE', ['Twenty pence a go. You look out to sea. Far out, where the water should go on for ever, a line, perfectly straight, like the edge of a swimming pool.']);
  read('lb_ices', 'notice', 'ICES', ['ICES. 99s. TIDE TABLES. Under it, smaller: TIDE TABLES ARE VALID UNTIL 2063.']);
  read('lb_pier', 'sign', 'THE PIER', ['LOWE BAY PIER. ARCADE: OPEN ALL HOURS. THE BACK ROOM IS NOT PART OF THE ARCADE. PLEASE DO NOT ASK ABOUT THE BACK ROOM.']);
  find('lb_sluice', 'sluice_log', ['A wheel on the Tidal Authority\'s wall, and a logbook chained beside it. "HIGH WATER: OPEN SLUICES 1 TO 4 AT 13:20. LOW WATER: CLOSE AT 19:30."', 'Every day for forty years, the same two lines, initialled. Somebody opens the sea at twenty past one.'],
    'The sluice log. Same two lines. Today\'s are already filled in, in advance.');
  D.portraits['THE TIDE-TABLE MAN'] = 'fisher';
  D.scripts.lb_tides = [{ if: { noClue: 'tide_table' }, who: 'THE TIDE-TABLE MAN', say: ['Tide tables! Fifty pence! Good till 2063!', 'Same times every day, see. High tide six past two, low tide eighteen past eight. Doesn\'t matter the moon. Doesn\'t matter the weather. The sea is very reliable here.', 'Take one. My dad sold the same table. His dad sold the same table. The sea hasn\'t changed its mind once.'], do: { clue: 'tide_table' } },
    { who: 'THE TIDE-TABLE MAN', say: ['Six past two. Every day. You can set your watch by it. Somebody does.'] }];
  chat('lb_ices', 'THE ICE-CREAM SELLER', 'baker', ['99? Flake? The machine only does one flavour. It\'s called SEASIDE. Nobody knows what it tastes of. Everybody buys it.']);
  chat('lb_guard', 'THE OLD LIFEGUARD', 'sailor', ['Fifty years on this beach and I\'ve never pulled anybody out. Nobody goes past the second buoy. They get to it and just turn round, smiling, like they forgot something.']);
  chat('lb_detector', 'A MAN WITH A METAL DETECTOR', 'tourist', ['Coins, mostly. Tokens from the arcade. Once a little circuit board shaped like a seashell. Dig where it beeps. That\'s the whole hobby.']);
  chat('lb_family', 'A FAMILY ON HOLIDAY', 'tourist', ['We come every year! Same week, same B&B, same room. We booked it in 1987 and they just keep sending us the confirmation.']);
  chat('lb_old', 'A WOMAN ON A BENCH', 'granny', ['My husband ran the arcade. He used to say the back room paid the rent and the front room paid for the lights. Then the back room got bigger than the pier.', 'He went in to ask them to turn the phones down. He came out typing. He types in his sleep now.']);
  // THE PIER ARCADE: the back room is a bot farm
  D.buildLevel({ id: 'arcade', name: 'THE PIER ARCADE', place: 'LOWE BAY PIER ARCADE', theme: 'mall', dark: 0.45, lightCol: '#ff9ad0', wallH: 11, music: 'tense',
    entry: { map: 'lowebay', at: 'arcadedoor', x: 103, y: 77, sx: 103.5, sy: 78.6, needs: { item: 'staffband' }, deny: 'lb_arcadedeny', paint: [['D', 103, 77, 103, 77]] },
    rooms: [
      { name: 'THE PENNY FALLS', foes: ['engager', 'engager'], gate: 'clear', props: [['slots', 2, 1.6], ['slots', 5, 1.6], ['slots', 9, 1.6], ['slots', 12, 1.6]] },
      { name: 'THE CLAW MACHINES', foes: ['engager', 'tvhead', 'engager'], gate: 'key', props: [['vending', 2.4, 1.6], ['vending', 11.6, 1.6]], walls: [['notice', 7, { read: 'ar_claw' }]] },
      { name: 'THE BACK OFFICE', foes: ['engager', 'engager', 'tvhead'], gate: 'clear', props: [['desk2', 3, 1.8], ['cabinet', 11.6, 1.6]] },
      { name: 'THE PHONE FARM', foes: ['tvhead', 'tvhead', 'engager'], gate: 'sensors', props: [['server', 2.4, 1.6], ['server', 6, 1.6], ['server', 11.6, 1.6]],
        clue: ['boxes', 7, 6.6, 'phone_farm', ['Racks of phones, thousands, each in a little clamp, each screen open on Squawk. A finger on a little arm taps LIKE, LIKE, LIKE.', 'A label on a rack: "@gordo_beans x40. @calm_city x300. @wave9news x80. @hush x0 (NOT OURS)."']] },
      { name: 'THE SCHEDULER', foes: ['engager', 'tvhead', 'engager'], gate: 'clear', props: [['terminal', 2.4, 1.6], ['monitor', 11.6, 1.6]],
        clue: ['papers', 7, 6.6, 'feed_seconds', ['The posting schedule, printed. Every account on the list posts at exactly :00 seconds, on the minute, all day.', 'A note at the bottom: "MAKE THEM ARGUE AT 18:00. MAKE THEM AGREE AT 21:00. LET THEM SLEEP AT 03:00 (THEY DO NOT SLEEP)."']] },
      { name: 'THE COMMUNITY MANAGER', props: [['deskexec', 11, 1.8, { read: 'ar_desk' }], ['plant', 2.4, 1.6]] },
    ],
    boss: ['commanager', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], kit: kit('lowebay', 'arcadedoor', { staffband: true }, {}) });
  read('ar_claw', 'notice', 'THE CLAW MACHINE', ['WIN A PRIZE! The prizes are phones. Every phone in the claw is logged in to somebody.']);
  read('ar_desk', 'note', 'THE COMMUNITY MANAGER\'S DESK', ['A mug: WORLD\'S MOST ENGAGED. A sticky note: "LULLABY wants more anger on Tuesdays. Give it Tuesdays."']);

  // ------------------------------------------------------------------ evidence, theories, what the bosses say
  Object.assign(D.clues, {
    bird_battery: { kind: 'doc', title: 'THE PIGEON WITH A BATTERY', text: 'A dead pigeon by the lake at Pleasant Acres, with a screwed-shut panel under one wing: a battery, a sim card, "PROPERTY OF PLEASANT ACRES HOA. DO NOT FEED."', img: 'photo' },
    roost_invoice: { kind: 'doc', title: 'THE ROOST INVOICE', text: '"ROOST MAINTENANCE. 4,000 UNITS. FIRMWARE 9.1 (FACES, PLATES, VOICES)." Billed to Avalon Holdings, Facilities.' },
    acres_mail: { kind: 'doc', title: 'A LETTER TO THE OCCUPANT', text: 'Four hundred houses, four hundred letters a day, every one to THE OCCUPANT. The mail carrier has never seen anyone take the post in.' },
    acres_floorplan: { kind: 'doc', title: 'FOUR HUNDRED FLOOR PLANS', text: 'House 1 to House 400, all one plan, framed in the model home. One stamped: "HOUSE 23: UNAUTHORISED COLOUR. MONITOR."' },
    tide_table: { kind: 'doc', title: 'THE TIDE TABLE (VALID UNTIL 2063)', text: 'High tide 14:06, low tide 20:18, every day for forty years, whatever the moon and the weather.' },
    sluice_log: { kind: 'doc', title: 'THE SLUICE LOG', text: '"HIGH WATER: OPEN SLUICES 1 TO 4 AT 13:20. LOW WATER: CLOSE AT 19:30." The same two lines every day, filled in ahead of time.' },
    phone_farm: { kind: 'doc', title: 'THE PHONE FARM', text: 'Thousands of phones on racks under the pier, logged in to Squawk, tapping LIKE. Labels: @gordo_beans x40, @calm_city x300, @wave9news x80. @hush x0 (NOT OURS).' },
    feed_seconds: { kind: 'doc', title: 'THE POSTING SCHEDULE', text: 'Every account posts at exactly :00 seconds. "MAKE THEM ARGUE AT 18:00. MAKE THEM AGREE AT 21:00."' },
  });
  Object.assign(D.hyps, {
    h_birds: { a: 'bird_battery', b: 'roost_invoice', title: 'THE BIRDS ARE BATTERY-POWERED', text: 'The pigeons of Pleasant Acres are cameras with wings: batteries, sim cards, firmware for faces and number plates, charged overnight in the HOA\'s roost and billed to Avalon Holdings.' },
    h_acres: { a: 'acres_mail', b: 'acres_floorplan', title: 'THE SUBURB IS A SET', text: 'Four hundred identical houses for four hundred occupants nobody has met. Pleasant Acres is a show home that never stopped showing: a pilot from 1983, still running. Only House 23 is somebody\'s.' },
    h_tide: { a: 'tide_table', b: 'sluice_log', title: 'THE TIDE IS ON A TIMETABLE', text: 'The sea at Lowe Bay comes in at 14:06 and goes out at 20:18, every day, because the Tidal Authority opens the sluices at 13:20. Lowe Bay is not on the coast. The coast is in Lowe Bay.' },
    h_deadnet: { a: 'phone_farm', b: 'feed_seconds', title: 'MOST OF SQUAWK IS BOTS', text: 'Under the pier, thousands of phones post on the minute and argue on schedule. Most of the people on Squawk are a room in Lowe Bay. @hush is not one of them.' },
  });
  bt('hoachair', ['You are not on the residents\' list. Everybody is on the residents\' list. Let me add you. Lovely day.', 'Birds! Escort our guest to the gate.'], 'You have scuffed the parquet!',
    ['Enough. This is a quiet neighbourhood. It has been a quiet neighbourhood since the day it was built.', 'The houses are a show home. The neighbours are a show neighbour. The birds keep an eye on the show. Avalon Holdings likes to see how calm can look from the street.', 'House 23 painted itself blue. I have been fining it for years. It keeps paying. It keeps being blue.'],
    'The Chair runs Pleasant Acres as a show home for Avalon Holdings, with pigeons for cameras.', 'fronts', ['board'], 'The Board owns the Acres. I keep the lawns.');
  bt('commanager', ['Welcome to the community! Like, comment, subscribe. Please stop walking.', 'Team! We have an engagement opportunity!'], 'Do not reply to this!',
    ['Okay. Okay. Logging off. I never log off.', 'We post for everybody. The calm accounts, the angry accounts, the ones that argue with the calm accounts. Squawk is a conversation between my racks.', 'LULLABY writes the mood of the week. I just schedule it. Except @hush. We have never been able to work out who @hush is.'],
    'The Community Manager runs the phone farm under Lowe Bay pier: most of Squawk, on a schedule set by LULLABY.', 'machine', ['lullaby'], 'LULLABY writes the mood of the week. I schedule it.');
  if (D.asks) D.asks.push({ when: { hyp: 'h_birds' }, q: 'If the pigeons are cameras, who watches the footage?', ans: null },
    { when: { hyp: 'h_acres' }, q: 'Who lives in House 23?', ans: null },
    { when: { hyp: 'h_tide' }, q: 'What is on the other side of the straight line out at sea?', ans: null },
    { when: { hyp: 'h_deadnet' }, q: 'If the arcade is not @hush, who is?', ans: null });
  if (D.feed) D.feed.push(
    { a: 'city', t: 'Pleasant Acres: voted Most Pleasant Neighbourhood for the 40th year running. Residents were unavailable for comment.', req: { flag: 'acres_in' } },
    { a: 'gordo', t: 'went to lowe bay. tide came in at 14:06 exactly. a man next to me said "there she is" like it was a bus', req: { flag: 'lowebay_in' } },
    { a: 'hush', t: 'count the pigeons on your street at seven, at noon, at six. same number. same birds. same direction', req: { flag: 'acres_in' } },
  );
  D.areaSub = Object.assign(D.areaSub || {}, { acres: 'A NICE PLACE TO HAVE ALWAYS LIVED', lowebay: 'THE SEA IS OPEN 9 TO 5', hoa: 'LOVELY DAY', arcade: 'PLEASE DO NOT ASK ABOUT THE BACK ROOM' });
})(typeof window !== 'undefined' ? window : globalThis);
