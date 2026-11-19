// ============================================================================
// THE RABBIT HOLE: THE TOWN THAT ISN'T THERE. BRAMWICK, north up a lane out of Hallam's square, is on no map: the MAP app
// leaves it blank even after you have walked its streets. Everybody in it was reported missing somewhere else, and none
// of them think they are missing. They are just in Bramwick.
//   THE TOWN THAT ISN'T THERE (the mission): the town sign, the postman's ledger (the pickpocket mini-game), the Town Hall
//   keys off the deputy clerk (steal them), BRAMWICK TOWN HALL (a level: the census, the map room, the council chamber,
//   the records vault, THE TOWN CLERK).
// Theories: THE MISSING LIVE IN BRAMWICK, SOMEBODY PAYS TO KEEP IT OFF THE MAP. Every place and person here is invented.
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
    townclerk: boss({ name: 'THE TOWN CLERK', ai: 'shooter', hp: 30, r: 3.2, speed: 23, near: 26, far: 48, windup: 0.58, dart: 102, dartR: 1.3, cd: [0.7, 1.3], range: 70, reach: 9, weight: 3, summon: { type: 'agent', n: 2 }, enrage: { at: 0.3, cd: [0.45, 0.8] }, shape: 'townclerk' }),
  });
  D.items.hallkeys = { name: 'THE TOWN HALL KEYS', desc: 'A ring of keys off the deputy clerk\'s belt. The fob says BRAMWICK. The fob has been printed so the word comes off if you rub it.' };

  // =================================================================== BRAMWICK (180 x 130, north of Hallam, on no map)
  {
    const BW = 180, BH = 130, paint = [['fill', 'T'], [',', 1, 1, BW - 2, BH - 2]], objs = [], facades = [], doors = [];
    const bld = (x0, y0, x1, y1, h) => { paint.push(['B', x0, y0, x1, y1]); if (h) paint.push(['ht', h, x0, y0, x1, y1]); };
    const front = (x0, x1, y1, style, col, sign) => facades.push(Object.assign({ x0, x1, y1, style, col }, sign ? { sign } : {}));
    // the road in from the south, the high street, the square in front of the Town Hall
    paint.push(['=', 88, 44, 91, BH - 1], ['=', 8, 60, 171, 63], [':', 64, 43, 115, 56], [':', 8, 64, 171, 65], [':', 8, 58, 171, 59]);
    bld(72, 24, 108, 42, 24); front(72, 108, 42, 'temple', [170, 166, 150], 'BRAMWICK TOWN HALL');
    const HOUSES = [[184, 176, 160], [168, 172, 176], [190, 180, 168], [160, 156, 150]], SHOPS = { 20: 'POST OFFICE', 44: 'THE LOST AND FOUND ARMS', 120: 'BRAMWICK PRIMARY', 146: 'ST. NOBODY\'S' };
    for (const [y0, y1] of [[48, 56], [67, 75]]) for (let x = 10; x <= BW - 22; x += 12) {
      if (x + 10 >= 64 && x <= 116 && y0 === 48) continue;            // the square
      if (x + 10 >= 86 && x <= 94) continue;                            // the road
      const s = y0 === 67 ? SHOPS[x - 2] : null;
      bld(x, y0, x + 10, y1, 12); front(x, x + 10, y1, s ? 'shop' : 'house', HOUSES[(x / 12 | 0) % 4], s); doors.push([x + 5, y1, 'boarded']);
    }
    for (let x = 10; x <= BW - 22; x += 16) if (x + 12 < 86 || x > 94) { bld(x, 86, x + 12, 96, 10); front(x, x + 12, 96, 'house', HOUSES[(x / 16 | 0) % 4]); doors.push([x + 6, 96, 'boarded']); }
    objs.push(S('fromhallam', 90.9, BH - 2.6, 'up'), X('tohallam', 90, BH - 1, 'hallam', 'frombram', { tw: 2 }),
      P('sign', 93.6, 120.4, { id: 'br_sign', act: 'br_sign', label: 'READ' }), P('fountain', 90, 50, { read: 'br_fountain' }), P('streetlamp', 70, 57.6), P('streetlamp', 110, 57.6), P('streetlamp', 40, 57.6), P('streetlamp', 140, 57.6),
      P('mailbox', 26, 76.6, { read: 'br_mailbox' }), P('bench', 60, 64.4), P('bench', 122, 64.4), P('newsbox', 100, 64.6, { read: 'br_paper' }),
      N('br_postman', 'mailman', 30, 64.6, { face: 'left' }), N('br_woman', 'granny', 54, 64.6), N('br_kid', 'kid', 128, 64.6), N('br_publican', 'barman', 49, 76.6), N('br_vicar', 'preacher', 151, 76.6),
      E('agent', 80, 52), E('agent', 104, 52), E('mib', 40, 62), E('mib', 150, 62), E('analyst', 96, 54, { name: 'THE DEPUTY CLERK', carry: 'br_idcard' }), card('br_idcard', 96, 54, 'hallkeys'),
      E('mib', 90, 100, { if: { night: true } }), E('agent', 130, 80, { if: { night: true } }),
      L(70, 57, 22, '#ffd8a0'), L(110, 57, 22, '#ffd8a0'), L(40, 57, 20, '#ffd8a0'), L(140, 57, 20, '#ffd8a0'), L(90, 44, 30, '#e0e8ff', { pulse: 1 }),
      Z('brz0', 0, 0, BW - 1, BH - 1, { set: 'bramwick_in' }), Z('bra1', 8, 57, 171, 66, { area: 'THE HIGH STREET' }), Z('bra2', 64, 43, 115, 56, { area: 'TOWN HALL SQUARE' }));
    D.maps.bramwick = { name: 'BRAMWICK', size: [BW, BH], theme: 'street', lowrise: true, wallH: 14, dark: 0.72, dayDark: 0.3, outdoor: true, music: 'night', dayMusic: 'night', paint, objs, facades, doors };
    // Hallam: a lane north out of the square, into nothing
    const HL = D.maps.hallam; HL.paint.push(['o', 70, 0, 71, 47]);
    HL.objs.push(X('tobram', 70, 0, 'bramwick', 'fromhallam', { tw: 2 }), S('frombram', 70.9, 1.6, 'down'), P('sign', 73.4, 3.4, { read: 'br_hallamsign' }));
    D.places.push({ id: 'bramwick', name: 'BRAMWICK (NOT ON ANY MAP)', map: 'bramwick', at: 'fromhallam', req: { flag: 'bramwick_in' } });
  }
  read('br_hallamsign', 'sign', 'NORTH', ['NORTH: (BLANK). Somebody has written BRAMWICK on the blank in pencil, and somebody else has rubbed it out, and somebody has written it again.']);
  read('br_fountain', 'plaque', 'THE FOUNTAIN', ['"BRAMWICK. FOUNDED: (BLANK). TWINNED WITH: (BLANK)." A coin in the water, from a city that also isn\'t on any map.']);
  read('br_mailbox', 'plaque', 'A POSTBOX', ['Collections: never. Deliveries: daily. Everything posted here comes back marked NO SUCH PLACE, to an address in this town.']);
  read('br_paper', 'notice', 'THE BRAMWICK BUGLE', ['Today\'s paper. Headline: "NOTHING HAPPENS AGAIN". Weather: overcast (as always). Births: none. Deaths: none. Arrivals: three.']);
  D.scripts.br_sign = [
    { if: { noClue: 'bram_sign' }, say: ['A town sign, freshly painted: "BRAMWICK. PLEASE DRIVE CAREFULLY." Under it, "POPULATION:" and then a blank where the number should be.', 'The blank isn\'t empty. It has been painted over, many times. Under the paint, numbers, each a little bigger than the last: 1,200. 2,400. 3,950. 4,108.'], do: { clue: 'bram_sign' } },
    { say: ['POPULATION: (painted over). The last number was 4,108.'] },
  ];
  D.scripts.br_postman = [
    { if: { noClue: 'bram_ledger' }, say: ['The postman, back to you, sorting letters on a wall. A fat ledger sticks out of his bag.'], ui: 'pocket',
      pick: { hard: 2, say: ['Lifted. The delivery ledger: every resident of Bramwick, and beside each name a "PREVIOUS ADDRESS".', 'Every previous address is in New Avalon, or the country, or Hallam. You recognise some of the names from MISSING posters.'], do: { clue: 'bram_ledger' },
        fail: { say: ['He turns. "Post for you? No. There\'s never post for visitors. Visitors don\'t stay visitors long."'] } } },
    { who: who('THE POSTMAN', 'mailman'), say: ['Everybody gets post here. Nobody gets post from anywhere.'] },
  ];
  chat('br_woman', 'A WOMAN ON A BENCH', 'granny', ['Missing? Oh, I suppose I was reported missing. In 1994. That was very kind of them.', 'I\'m not missing, dear. I\'m in Bramwick. A man from the council said I could have a house if I stopped being anywhere else.']);
  chat('br_kid', 'A KID', 'kid', ['There\'s no school bus. There\'s no school. There\'s a school building. We go in and come out.', 'My mum says we used to live somewhere with a name on the map.']);
  chat('br_publican', 'THE PUBLICAN', 'barman', ['The Lost and Found Arms. Pint? It\'s on the house. Everything\'s on the house. The council pays.', 'Nobody leaves. Nobody wants to. It\'s very... restful, not existing.']);
  chat('br_vicar', 'THE VICAR', 'preacher', ['St. Nobody\'s. We pray for the people who are looking for us. It seems only fair.']);
  D.scripts.br_deny = [{ say: ['BRAMWICK TOWN HALL. Locked. A notice: "COUNCIL BUSINESS. RESIDENTS NEED NOT ENQUIRE. NON-RESIDENTS DO NOT EXIST."', 'The deputy clerk walks the square with the keys on his belt.'] }];

  // =================================================================== BRAMWICK TOWN HALL (the level)
  D.buildLevel({ id: 'townhall', name: 'BRAMWICK TOWN HALL', place: 'BRAMWICK TOWN HALL (NOT ON ANY MAP)', theme: 'archive', dark: 0.6, lightCol: '#f0ead8', wallH: 12, music: 'tense',
    entry: { map: 'bramwick', at: 'halldoor', x: 90, y: 42, sx: 90.5, sy: 43.6, needs: { item: 'hallkeys' }, deny: 'br_deny', paint: [['D', 90, 42, 90, 42]] },
    rooms: [
      { name: 'THE FRONT DESK', foes: ['agent', 'analyst'], gate: 'clear', props: [['desk2', 3, 1.8], ['cabinet', 11.6, 1.6]] },
      { name: 'THE CENSUS ROOM', foes: ['agent', 'agent', 'analyst'], gate: 'key', props: [['cabinet', 2.4, 1.6], ['cabinet', 11.6, 1.6]],
        clue: ['papers', 7, 6.6, 'bram_census', ['The Bramwick census. 4,108 residents. Every entry has two stamps.', 'One says RESIDENT, BRAMWICK. The other says MISSING, and gives the city, the date, and the case number it was filed under. Every case is marked CLOSED.']] },
      { name: 'THE MAP ROOM', foes: ['mib', 'agent'], gate: 'sensors', props: [['mapboard', 3, 1.8], ['mapboard', 11, 1.8]],
        clue: ['boxes', 7, 6.6, 'bram_map', ['Drawers of printed maps: road maps, survey maps, tourist maps. On every one, a blank where Bramwick should be.', 'In the bottom drawer, the printer\'s order: "OMIT PLATE 7 (BRAMWICK) FROM ALL EDITIONS. INVOICE TO: THE BUREAU OF CONTINUITY. ANNUAL. RENEWED SINCE 1961."']] },
      { name: 'THE COUNCIL CHAMBER', foes: ['mib', 'mib', 'agent'], gate: 'levers', levers: { order: [1, 0, 2], plaque: 'br_plaque' }, props: [['bench', 3, 6.8], ['bench', 11, 6.8]] },
      { name: 'THE RECORDS VAULT', foes: ['agent', 'mib', 'analyst'], gate: 'clear', props: [['cabinet', 2.4, 1.6], ['cabinet', 11.6, 1.6]] },
      { name: 'THE TOWN CLERK', props: [['deskexec', 11, 1.8, { read: 'br_desk' }], ['cabinet', 2.4, 1.6]] },
    ],
    boss: ['townclerk', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], kit: kit('bramwick', 'halldoor', { hallkeys: true }, {}) });
  read('br_plaque', 'plaque', 'A BRASS PLAQUE', ['"FIRST THE NAME, THEN THE ADDRESS, THEN THE PERSON. ERASE IN THAT ORDER."']);
  read('br_desk', 'note', 'THE TOWN CLERK\'S DESK', ['An eraser the size of a brick, worn down to a nub. A rubber stamp: CLOSED. A letter from the Bureau: "4,108 is a good number. Room for more. Please keep them comfortable."']);

  // ------------------------------------------------------------------ evidence, theories, what the Clerk says
  Object.assign(D.clues, {
    bram_sign: { kind: 'doc', title: 'THE TOWN SIGN', text: '"BRAMWICK. POPULATION: (painted over)". Under the paint, numbers that only ever go up: 1,200. 2,400. 3,950. 4,108.' },
    bram_ledger: { kind: 'doc', title: 'THE POSTMAN\'S LEDGER', text: 'Every resident of Bramwick, and a PREVIOUS ADDRESS for each: New Avalon, the country, Hallam. Some of the names are on MISSING posters back in the city.' },
    bram_census: { kind: 'doc', title: 'THE BRAMWICK CENSUS', text: '4,108 residents, each stamped twice: RESIDENT, BRAMWICK, and MISSING, with the city, date and case number it was filed under. Every case is CLOSED.' },
    bram_map: { kind: 'doc', title: 'PLATE 7', text: 'The printer\'s order: "OMIT PLATE 7 (BRAMWICK) FROM ALL EDITIONS. INVOICE TO: THE BUREAU OF CONTINUITY. ANNUAL. RENEWED SINCE 1961."' },
  });
  Object.assign(D.hyps, {
    h_bramwick: { a: 'bram_ledger', b: 'bram_census', title: 'THE MISSING LIVE IN BRAMWICK', text: 'The people the city lost were never lost. They were moved to a town off the map, given a house and a pint on the council, and their cases were closed. 4,108 of them, and the number only goes up.' },
    h_nomap: { a: 'bram_sign', b: 'bram_map', title: 'SOMEBODY PAYS TO KEEP IT OFF THE MAP', text: 'Every map leaves Plate 7 blank because the Bureau of Continuity pays the printer every year to leave it out. A town nobody can find is a very good place to keep people nobody is looking for.' },
  });
  (D.bossTalk = D.bossTalk || {}).townclerk = { meet: ['Name? No. Don\'t tell me. Easier if I never had it.'], crack: 'Mind the records! They\'re the only copies!',
    down: ['Stop. Stop. I\'ll file a complaint, and then I\'ll lose it.', 'People see things. Lights, faces, a man with no shadow. They talk. The Bureau sends them here: a house, a pub, no post from anywhere. They stop being anywhere else.', 'Nobody\'s hurt. Nobody\'s anywhere. I just keep the town off the maps and the numbers going up.'],
    gist: 'The Town Clerk keeps Bramwick off every map for the Bureau of Continuity, and houses the city\'s missing there, comfortably, forever.', mini: false, group: 'quiet', up: ['caseofficer'], tie: 'The Case Officer sends them. I just give them a house and a pint.', bye: null };
  D.portraits[C.foes.townclerk.name] = 'townclerk';

  // ------------------------------------------------------------------ the mission
  Q('bramwick', 'THE TOWN THAT ISN\'T THERE', { flag: 'bramwick_in' }, [
    ['Read the town sign.', { clue: 'bram_sign' }, 'Where the road from Hallam comes in, at the bottom of town.'],
    ['Lift the postman\'s ledger.', { clue: 'bram_ledger' }, 'The postman on the high street, sorting letters. Hold to lift while he looks away.'],
    ['Take the Town Hall keys off the deputy clerk.', { item: 'hallkeys' }, 'He walks the square in front of the Town Hall. Put him down.'],
    ['Get into the Town Hall.', { flag: 'townhall_in' }, 'The big building at the top of the road.'],
    ['Find the census.', { clue: 'bram_census' }, 'The census room, in the Town Hall.'],
    ['Find out why it isn\'t on any map.', { clue: 'bram_map' }, 'The map room, in the Town Hall.'],
    ['Beat the Town Clerk.', { flag: 'townhall_boss' }, 'At the far end of the Town Hall.'],
    ['Pin it on your board: THE MISSING LIVE IN BRAMWICK.', { hyp: 'h_bramwick' }, 'Your evidence board: the postman\'s ledger and the census.'],
  ]);
  if (D.feed) D.feed.push({ a: 'gordo', t: 'there is a lane going north out of hallam that leads to a town that isnt on any map. not one. i went. a lady offered me a house. i ran', req: { flag: 'hallam_in' } },
    { a: 'city', t: 'Reminder: there is nothing north of Hallam. Please do not drive north of Hallam. You will not find it.', req: { flag: 'hallam_in' } });
  D.areaSub = Object.assign(D.areaSub || {}, { bramwick: 'POPULATION: (BLANK)', townhall: 'RESIDENTS NEED NOT ENQUIRE' });
})(typeof window !== 'undefined' ? window : globalThis);
