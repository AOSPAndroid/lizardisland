// ============================================================================
// THE RABBIT HOLE: THE EXCHANGE and COLDBLOOD TOWER. The street map grows east of Midtown into a
// financial district of glass towers, and in the middle of it the tallest building in New Avalon:
// COLDBLOOD CAPITAL ("patient money since 1583"), the reptile family's own company.
// Three levels, one above the other. The higher you go, the shadier it gets:
//   FLOORS 1-12   THE OFFICES          an office. Then an office where some people don't blink. (VP of Human Resources)
//   FLOORS 13-24  THE EXECUTIVE FLOORS private offices, each with a family member behind the desk (mini-bosses)
//   FLOORS 25-??  THE UPPER FLOORS     the numbers stop making sense, and the floors are written on in red
// Also: the janitor's five lost keys, and an intern who wants out. Everything here is made up.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, A = D.maps.avalon;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const E = (type, x, y, o) => Object.assign({ k: 'foe', type, x, y }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x, y, dir });
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const Q = (id, title, req, steps, side) => D.quests.push({ id, title, req, side: !!side, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const kit = (map, at, items, flags, more) => ({ map, at, st: Object.assign({ items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 16, weapon: 'bat' }, more || {}) });
  const cleared = (...ids) => { const flags = {}, persist = {}; for (const id of ids) for (const o of D.maps[id].objs) if (o.k === 'door') { if (o.kind === 'lock' || o.kind === 'biglock') persist[id + '/' + o.id] = 'open'; else if (o.when && o.when.flag) for (const f of [].concat(o.when.flag)) flags[f] = true; } return { flags, persist }; };
  const BIG = [26, 15];

  // ------------------------------------------------------------------ things, foes
  Object.assign(D.items, {
    execcard: { name: 'EXECUTIVE KEYCARD', desc: 'Black, heavy, slightly warm. "COLDBLOOD CAPITAL - FLOORS 13 TO 24 - FAMILY AND FRIENDS OF THE FAMILY".' },
    redcard: { name: 'THE RED CARD', desc: 'A keycard with no floor number on it. It is warm, and it is very slightly damp.' },
    jkey: { name: 'JANITOR\'S KEY', stack: true, desc: 'A key on a ring with a little paper tag. The janitor of Coldblood Tower has lost five of these, one floor at a time.' },
    resignation: { name: 'A RESIGNATION LETTER', desc: '"Dear Coldblood Capital, I quit. I have seen the twelfth floor. Please do not send a face to my house. - Pip (Intern)"' },
  });
  Object.assign(D.props, { skinrack: { w: 8, h: 3 }, candles: { w: 4, h: 4, solid: false }, boardtable: { w: 20, h: 6 }, deskexec: { w: 12, h: 5 }, safe: { w: 5, h: 5 }, terrarium: { w: 10, h: 5 },
    bloodglyph: { w: 10, h: 2 }, elevator: { w: 10, h: 2 }, keyring: { w: 3, h: 3, solid: false }, mop: { w: 3, h: 3 } });
  const brawl = o => Object.assign({ ai: 'brawler', r: 2.3, speed: 28, sight: 72, reach: 9, windup: 0.42, lunge: 92, lungeT: 0.19, dmg: 1, recover: 0.55, cd: [0.35, 0.9], weight: 1, coins: [2, 4] }, o);
  const mini = o => Object.assign({ boss: true, r: 3.0, sight: 99, dmg: 1, weight: 3, coins: [0, 0] }, o);
  Object.assign(C.foes, {
    exec: brawl({ name: 'EXECUTIVE', hp: 5, speed: 30, lunge: 100, coins: [4, 7], talk: 'exec', mask: ['suit', 'gent', 'lady', 'staff'] }),
    faithful: brawl({ name: 'THE FAITHFUL', hp: 4, speed: 30, lunge: 98, coins: [2, 4] }),
    vp: mini({ name: 'THE VP OF HUMAN RESOURCES', ai: 'brawler', hp: 24, r: 3.4, speed: 25, reach: 12, windup: 0.55, lunge: 122, lungeT: 0.23, recover: 0.6, cd: [0.35, 0.85], weight: 4, summon: { type: 'exec', n: 2 }, enrage: { at: 0.3, speed: 33, cd: [0.2, 0.5] } }),
    garth: mini({ name: 'COUSIN GARTH, REPTILE RELATIONS', ai: 'brawler', hp: 14, speed: 28, reach: 11, windup: 0.5, lunge: 118, lungeT: 0.22, recover: 0.6, cd: [0.35, 0.9], summon: { type: 'exec', n: 2 } }),
    prue: mini({ name: 'AUNT PRUE, THE LONG TABLE', ai: 'floater', hp: 14, speed: 17, orbit: 26, windup: 0.8, ring: { vr: 32, max: 40, th: 2.2, gap: 1.3 }, cd: [1.6, 2.4], fly: true, summon: { type: 'guest', n: 2 } }),
    vern: mini({ name: 'UNCLE VERN, ACQUISITIONS', ai: 'brawler', hp: 18, r: 3.4, speed: 22, reach: 13, windup: 0.62, lunge: 130, lungeT: 0.26, recover: 0.7, cd: [0.4, 0.9], weight: 5 }),
    comptroller: mini({ name: 'THE COMPTROLLER', ai: 'shooter', hp: 14, speed: 22, near: 24, far: 46, windup: 0.6, dart: 100, dartR: 1.2, cd: [0.9, 1.5], range: 66, reach: 9 }),
    cfo: mini({ name: 'THE CHIEF COLD OFFICER', ai: 'brawler', hp: 30, r: 4.0, speed: 25, reach: 13, windup: 0.55, lunge: 132, lungeT: 0.25, recover: 0.6, cd: [0.3, 0.8], weight: 5, summon: { type: 'bouncer', n: 2 }, enrage: { at: 0.3, speed: 35, cd: [0.15, 0.45] } }),
    eldest: mini({ name: 'THE ELDEST', ai: 'floater', hp: 34, r: 4.8, speed: 15, orbit: 32, windup: 0.85, ring: { vr: 32, max: 54, th: 2.6, gap: 1.0 }, cd: [1.4, 2.2], weight: 7, fly: true, summon: { type: 'faithful', n: 3 }, enrage: { at: 0.3, cd: [0.9, 1.4] } }),
  });
  Object.assign(D.text, {
    exec: ['Synergy.', 'Let\'s take this offline. Very offline.', 'Per my last email: hsss.', 'Circle back. Circle. Back.', 'I\'m a people person. I have a whole drawer of them.', 'Great quarter. Lovely and warm.', 'We\'re like a family here. No, really.'],
  });

  // ------------------------------------------------------------------ THE EXCHANGE: the street map grows east of Midtown (x 319-415)
  A.size = [416, 96];
  const facades = A.facades;
  const bld = (x0, y0, x1, y1, h) => A.paint.push(['B', x0, y0, x1, y1], ['ht', h, x0, y0, x1, y1], ['noroof', x0, y0, x1, y1]);
  const front = (x0, x1, y1, style, col, sign, neon) => facades.push(Object.assign({ x0, x1, y1, style, col }, sign ? { sign } : {}, neon ? { neon } : {}));
  A.paint.push(
    [':', 319, 0, 415, 52], ['=', 319, 23, 410, 26], ['=', 319, 47, 410, 50], ['=', 336, 0, 339, 52], ['=', 384, 0, 387, 52],   // sidewalks, Central Ave and Harbor Ave go on, two avenues
    ['p', 319, 53, 415, 75], ['y', 319, 76, 415, 80], ['~', 319, 81, 415, 95], ['w', 360, 76, 363, 92],                          // the waterfront
    ['P', 341, 29, 368, 33], ['p', 321, 29, 334, 44], ['p', 372, 29, 383, 44], ['P', 388, 29, 414, 44],                         // the Exchange's steps, two lots, the plaza
    ['B', 415, 0, 415, 52], ['ht', 40, 415, 0, 415, 52],                                                                         // the new edge of town
  );
  bld(321, 4, 334, 20, 64); front(321, 334, 20, 'station', [96, 110, 128], 'CALMWATER INSURANCE', '#7ef0ff');
  bld(340, 3, 358, 20, 80); front(340, 358, 20, 'station', [70, 80, 96], 'THE LEDGER BUILDING');
  // (x 388-414 north of Central Ave is THE STATEHOUSE, see grim.js)
  bld(341, 34, 368, 44, 18); front(341, 368, 44, 'museum', [214, 206, 188], 'THE EXCHANGE');
  bld(392, 58, 410, 70, 20); front(392, 410, 70, 'warehouse', [120, 116, 110], 'COLDBLOOD LOGISTICS');
  bld(328, 58, 346, 70, 20); front(328, 346, 70, 'warehouse', [110, 112, 120]);
  A.objs.push(
    S('exchange', 371.5, 22.6, 'up'), Z('a_exchange', 319, 0, 415, 52, { area: 'THE EXCHANGE', set: 'seen_exchange', zmax: 8 }),
    N('ex_protester', 'preacher', 364.5, 21.8), P('sign', 366.6, 21.6, { read: 'ex_sign' }),
    N('ex_janitor', 'janitor', 379, 21.8), P('mop', 380.8, 21.4, { read: 'ex_mop' }),
    N('ex_cleaner', 'tech', 356.6, 21.8), N('ex_broker', 'suit', 330, 21.8), N('ex_vendor', 'baker', 377.5, 31.4),
    P('van', 375, 30, { read: 'ex_truck' }), P('van', 380.4, 30), P('table2', 376, 34), P('bench', 380, 34.4),
    P('fountain', 401, 36.6, { read: 'ex_fountain' }), P('statue', 393, 31.4, { read: 'ex_statue' }), P('statue', 409, 31.4, { read: 'ex_statue2' }),
    P('bench', 395, 41.6), P('bench', 407, 41.6), P('plant', 390, 30.6), P('plant', 412, 30.6), P('plant', 390, 43), P('plant', 412, 43),
    P('streetlamp', 344, 21.4), P('streetlamp', 360, 21.4), P('streetlamp', 384, 21.4), P('streetlamp', 395, 21.4), P('streetlamp', 408, 21.4), P('streetlamp', 330, 45.4), P('streetlamp', 370, 45.4), P('streetlamp', 400, 45.4),
    P('newsstand', 350, 45.6, { read: 'ex_ticker' }), P('payphone', 410, 45.4), P('hydrant', 388.8, 21.6),
    P('sign', 352, 32.4, { read: 'ex_exchange' }), P('car', 324, 30.2, { col: 1 }), P('car', 328, 30.2, { col: 3 }), P('car', 332, 43, { col: 0 }),
    E('exec', 346, 21.8, { look: 'suit', patrol: [[340, 21], [358, 21]] }), E('exec', 396, 21.8, { look: 'lady', patrol: [[389, 21], [410, 21]] }),
    E('exec', 360, 45.5, { look: 'gent', patrol: [[350, 45], [380, 45]] }),
    L(371.5, 22, 80, '#ff6a6a'), L(401, 36.6, 60, '#c8e8ff'), L(350, 22, 50, '#ffe0a0'), L(392, 22, 50, '#ffe0a0'),
  );
  // the city's movers come out here too
  for (const ln of A.traffic) { if (ln.x0 === 321) ln.x0 = 411; if (ln.x1 === 321) ln.x1 = 411; }
  for (const ax of [336, 384]) A.traffic.push({ x0: ax + 1, y0: -1, x1: ax + 1, y1: 54, n: 3, speed: 34 }, { x0: ax + 3, y0: 54, x1: ax + 3, y1: -1, n: 3, speed: 34 });
  for (const w of A.walkers) if (w.x1 === 318) w.x1 = 410;
  A.walkers.push({ x0: 321, y0: 21.5, x1: 362, y1: 21.5, n: 4 }, { x0: 383, y0: 21.5, x1: 412, y1: 21.5, n: 3 }, { x0: 389, y0: 30, x1: 413, y1: 30, n: 3 });
  D.places.push({ id: 'exchange', name: 'THE EXCHANGE (COLDBLOOD TOWER)', map: 'avalon', at: 'exchange', req: { flag: 'seen_exchange' } });

  // ------------------------------------------------------------------ a few helpers for the tower's rooms: rings of red symbols on the floor
  const ring = (cx, cy, r) => { const out = []; for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) if (Math.abs(Math.hypot(x - cx, y - cy) - r) < 0.55) out.push(['K', x, y, x, y]); return out; };
  const specks = (seed, n, x0, y0, x1, y1) => { const out = []; let s = seed; for (let i = 0; i < n; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; const x = x0 + (s % (x1 - x0 + 1)); s = (s * 1103515245 + 12345) & 0x7fffffff; const y = y0 + (s % (y1 - y0 + 1)); out.push(['K', x, y, x, y]); } return out; };

  // ------------------------------------------------------------------ COLDBLOOD TOWER, FLOORS 1-12: THE OFFICES
  D.buildLevel({ id: 'spire1', name: 'COLDBLOOD TOWER: THE OFFICES', place: 'COLDBLOOD TOWER, FLOORS 1-12 (THE EXCHANGE)', theme: 'office', dark: 0.22, lightCol: '#eef6ff', wallH: 11, room: BIG, cols: 2,
    scatter: [['cubicle', 2], ['plant', 1]],
    entry: { map: 'avalon', at: 'spiredoor', x: 371, y: 20, sx: 371.5, sy: 21.6, needs: { item: 'lanyard' }, deny: 'spiredeny',
      building: { x0: 362, y0: 1, x1: 381, y1: 20, facade: { style: 'station', col: [44, 40, 52], sign: 'COLDBLOOD CAPITAL', neon: '#ff3a5a' } }, paint: [['ht', 120, 362, 1, 381, 20], ['noroof', 362, 1, 381, 20]] },
    rooms: [
      { name: 'FLOOR 1: THE LOBBY', floor: 't', foes: ['staff', 'staff'], gate: 'open', npc: ['sp_reception', 'clerk', 12.5, 3.2],
        props: [['reception', 12.5, 1.8, { read: 'sp_desk' }], ['plant', 3, 2.4], ['plant', 22, 2.4], ['bench', 6, 12.4, { read: 'sp_bench' }], ['watercooler', 20, 12.2, { read: 'sp_cooler' }]], walls: [['logo', 8, { read: 'sp_logo' }], ['elevator', 17, { read: 'sp_lift' }]] },
      { name: 'FLOOR 3: OPEN PLAN', floor: 'c', foes: ['staff', 'staff', 'staff'], gate: 'open', npc: ['sp_intern', 'intern', 20.6, 11.2],
        props: [['cubicle', 6, 2.6, { read: 'sp_cube1' }], ['cubicle', 12.5, 2.6, { read: 'sp_cube2' }], ['cubicle', 19, 2.6], ['copier', 5, 12, { read: 'sp_copier' }]], walls: [['window', 9], ['window', 16]] },
      { name: 'FLOOR 5: THE MAILROOM', floor: 'n', foes: ['exec', 'exec', 'exec'], gate: 'clear',
        props: [['sorting', 6, 2.4, { read: 'sp_mail' }], ['boxes', 19, 2.4, { read: 'sp_boxes' }], ['boxes', 21.6, 2.4], ['letterpile', 6, 12.2]] },
      { name: 'FLOOR 7: HUMAN RESOURCES', floor: 'c', foes: ['exec', 'exec', 'exec', 'lizard'], gate: 'key',
        props: [['cabinet', 5, 2.2, { read: 'sp_files' }], ['cabinet', 8, 2.2], ['maskrack', 19, 2.4, { read: 'sp_faces' }], ['desk2', 21, 12, { read: 'sp_hrdesk', act: 'sp_takeletter' }]],
        clue: ['papers', 5, 12.4, 'onboarding', ['An onboarding pack. "WELCOME TO COLDBLOOD CAPITAL! Day 1: collect your laptop, your badge and your face."', '"Day 2: please return your old face to Human Resources. We will keep it. We keep everything."']] },
      { name: 'FLOOR 9: LEGAL', floor: 'c', foes: ['exec', 'exec', 'bodyguard', 'bodyguard'], gate: 'sensors',
        props: [['bookshelf', 6, 12.2, { read: 'sp_law' }], ['bookshelf', 19, 12.2, { read: 'sp_law2' }]] },
      { name: 'FLOOR 10: ACCOUNTS', floor: 'c', foes: ['exec', 'exec', 'lizard', 'lizard'], gate: 'clear', chest: ['heartp', 23.6, 12.6, false],
        props: [['safe', 5, 2.4, { read: 'sp_safe' }], ['monitor', 19, 2.2, { read: 'sp_ledger' }], ['monitor', 21.6, 2.2]] },
      { name: 'FLOOR 11: THE QUIET FLOOR', floor: 'c', dark: 0.6, foes: ['exec', 'exec', 'exec'], gate: 'levers', levers: { order: [2, 1, 0], plaque: 'sp_plaque' },
        props: [['cubicle', 6, 12.2, { read: 'sp_quiet' }], ['cubicle', 19, 12.2, { read: 'sp_quiet2' }], ['terrarium', 12.5, 11.4, { read: 'sp_terrarium' }]] },
      { name: 'FLOOR 12: THE VICE PRESIDENT', floor: 'c', props: [['deskexec', 12.5, 2.4, { read: 'sp_vpdesk' }], ['plant', 3, 2.4], ['maskrack', 21, 12]],
        clue: ['cabinet', 20, 12.4, 'hr_file', ['The VP\'s own file on the staff. Two columns: "HUMAN" and "FAMILY". Most names are in FAMILY.', 'The HUMAN column has a note at the top: "Keep them on the lower floors. They do the paperwork. They never look up."']] },
    ],
    boss: ['vp', 12.5, 6.2], reward: ['execcard', 4, 11], hyp: 'h_spire1', kit: kit('avalon', 'spiredoor', { lanyard: true }, {}) });

  // ------------------------------------------------------------------ FLOORS 13-24: THE EXECUTIVE FLOORS (private offices; a family member in each)
  const S1 = D.maps.spire1, s1b = S1.rooms[S1.rooms.length - 1];
  D.buildLevel({ id: 'spire2', name: 'COLDBLOOD TOWER: THE EXECUTIVE FLOORS', place: 'COLDBLOOD TOWER, FLOORS 13-24', theme: 'exec', dark: 0.4, lightCol: '#ffe0b0', wallH: 12, room: BIG, cols: 2, music: 'tense',
    scatter: [['plant', 1], ['lamp', 1]],
    entry: { map: 'spire1', at: 'execlift', walk: false, kind: 'stairsdown', label: 'GO UP', x: s1b.x0 + 22, y: s1b.y0 + 9, sx: s1b.x0 + 20.6, sy: s1b.y0 + 9.5, needs: { item: 'execcard' }, deny: 'execdeny' },
    rooms: [
      { name: 'FLOOR 13: THE EXECUTIVE LOUNGE', floor: 'w', foes: ['exec', 'exec', 'exec'], gate: 'open',
        props: [['bar', 6, 2.4, { read: 'ex2_bar' }], ['couch', 19, 2.6, { read: 'ex2_couch' }], ['piano', 6, 12.2], ['terrarium', 19, 12, { read: 'ex2_terrarium' }]], walls: [['portrait', 12, { read: 'ex2_portrait' }]] },
      { name: 'FLOOR 15: OFFICE OF COUSIN GARTH', floor: 'c', foes: [['garth', 12.5, 5.6, { dead: 'garth_dead' }], 'exec'], gate: 'clear',
        props: [['deskexec', 12.5, 2.2, { read: 'ex2_garth' }], ['bookshelf', 4, 2], ['plant', 22, 2.4]], walls: [['portrait', 18, { read: 'ex2_garthpic' }]] },
      { name: 'FLOOR 17: OFFICE OF AUNT PRUE', floor: 'c', foes: [['prue', 12.5, 6, { dead: 'prue_dead' }], 'exec'], gate: 'clear', chest: ['heartp', 23.6, 12.6, false],
        props: [['boardtable', 12.5, 11.6, { read: 'ex2_prue' }], ['cake', 4, 2.6, { read: 'ex2_cake' }], ['plant', 22, 2.4]] },
      { name: 'FLOOR 19: THE BOARDROOM ANTECHAMBER', floor: 'w', foes: ['exec', 'exec', 'bouncer'], gate: 'levers', levers: { order: [1, 2, 0], plaque: 'ex2_plaque' },
        props: [['bench', 6, 12.4, { read: 'ex2_wait' }], ['bench', 19, 12.4], ['watercooler', 22, 11.8]] },
      { name: 'FLOOR 20: OFFICE OF UNCLE VERN', floor: 'c', foes: [['vern', 12.5, 6, { dead: 'vern_dead' }]], gate: 'clear',
        props: [['deskexec', 12.5, 2.2, { read: 'ex2_vern' }], ['safe', 3, 2.6], ['globe', 22, 2.6, { read: 'ex2_globe' }]],
        clue: ['papers', 20, 12.4, 'acquisitions', ['Uncle Vern\'s acquisitions list, framed like a trophy. "1583: a lake. 1791: a bank. 1983: a TV station (WAVE 9). 1983: Avalon Holdings (all departments). 1998: NutriMax."', 'At the bottom, in green ink: "Next: the sky. (In progress. Ask the weather people.)"']] },
      { name: 'FLOOR 22: OFFICE OF THE COMPTROLLER', floor: 'c', foes: [['comptroller', 12.5, 5.4, { dead: 'comptroller_dead' }], 'exec'], gate: 'clear',
        props: [['deskexec', 12.5, 2.2, { read: 'ex2_comp' }], ['cabinet', 4, 2.2, { read: 'ex2_books' }], ['cabinet', 21.6, 2.2]],
        clue: ['papers', 20, 12.4, 'ledger_scales', ['The Comptroller\'s ledger. Every expense in the city for forty years, paid for by Coldblood Capital: the WAVE 9 tower, the relays, the sky paste, the faces, the snow.', 'The income column has one line, repeated every year: "CALM (CITYWIDE)". The value is written as a very large number followed by "(PRICELESS)".']] },
      { name: 'FLOOR 23: THE TERRARIUM', floor: ',', dark: 0.5, foes: ['lizard', 'lizard', 'assassin', 'assassin'], gate: 'key',
        props: [['eggs', 6, 2.6, { read: 'ex2_eggs' }], ['terrarium', 19, 2.6], ['lawnchair', 6, 12.2, { read: 'ex2_lamp' }], ['lawnchair', 19, 12.2]] },
      { name: 'FLOOR 24: THE CHIEF COLD OFFICER', floor: 'w', props: [['deskexec', 12.5, 2.2, { read: 'ex2_cfodesk' }], ['safe', 3, 2.6], ['terrarium', 21, 12]] },
    ],
    boss: ['cfo', 12.5, 6.2], reward: ['redcard', 4, 11], hyp: 'h_spire2', secs: 900,
    kit: kit('spire1', 'execlift', { lanyard: true, execcard: true }, Object.assign({ spire1_boss: true, spire1_in: true }, cleared('spire1').flags), { persist: Object.assign({ 'spire1/spire1boss': 'dead' }, cleared('spire1').persist) }) });

  // ------------------------------------------------------------------ FLOORS 25-??: THE UPPER FLOORS (the numbers stop making sense; red symbols on the floor)
  const S2 = D.maps.spire2, s2b = S2.rooms[S2.rooms.length - 1];
  D.buildLevel({ id: 'spire3', name: 'COLDBLOOD TOWER: THE UPPER FLOORS', place: 'COLDBLOOD TOWER, FLOOR 25 AND UP (ALLEGEDLY)', theme: 'ritual', dark: 0.8, lightCol: '#ff5a4a', flicker: 1, wallH: 13, room: BIG, cols: 2, music: 'tense',
    scatter: [['candles', 3]],
    entry: { map: 'spire2', at: 'redlift', walk: false, kind: 'stairsdown', label: 'GO UP', x: s2b.x0 + 22, y: s2b.y0 + 9, sx: s2b.x0 + 20.6, sy: s2b.y0 + 9.5, needs: { item: 'redcard' }, deny: 'reddeny' },
    rooms: [
      { name: 'FLOOR 25: THE CARPET IS WET', floor: 'c', paint: specks(25, 6, 2, 2, 23, 12), foes: ['exec', 'exec'], gate: 'open',
        props: [['cubicle', 6, 2.6, { read: 'up_cube' }], ['cubicle', 19, 2.6, { read: 'up_cube2' }], ['plant', 3, 12.4, { read: 'up_plant' }], ['body', 20, 11.4, { read: 'up_body1' }], ['bloodtrail', 12.5, 9.4, { r: 8 }]], walls: [['elevator', 12, { read: 'up_lift' }]] },
      { name: 'FLOOR 26: THE SHEDDING ROOM', floor: 'X', paint: specks(26, 10, 2, 2, 23, 12), foes: ['lizard', 'lizard', 'faithful', 'faithful'], gate: 'clear',
        props: [['skinrack', 6, 2.4, { read: 'up_skins' }], ['skinrack', 19, 2.4, { read: 'up_skins2' }], ['skinrack', 6, 12.2], ['skinrack', 19, 12.2], ['bodysheet', 12.5, 11.8, { read: 'up_body2' }], ['bloodpool', 10, 6, { r: 5 }]] },
      { name: 'FLOOR 26 (AGAIN)', floor: 'X', paint: specks(126, 14, 2, 2, 23, 12), foes: ['faithful', 'faithful', 'echo', 'echo'], gate: 'key',
        props: [['skinrack', 19, 2.4, { read: 'up_again' }], ['skinrack', 6, 12.2], ['skinrack', 6, 2.4], ['skinrack', 19, 12.2, { read: 'up_again2' }]] },
      { name: 'FLOOR 13 (BUT HIGHER)', floor: 'X', paint: ring(12.5, 7, 4.2).concat(specks(13, 8, 2, 2, 23, 12)), foes: ['faithful', 'faithful', 'exec', 'exec'], gate: 'sensors',
        props: [['candles', 6, 12.4, { read: 'up_thirteen' }], ['candles', 19, 12.4], ['pentagram', 12.5, 7.2, { r: 26, read: 'up_star' }], ['altar', 12.5, 2.4, { read: 'up_altar' }]], walls: [['bloodglyph', 6, { read: 'up_wall' }], ['bloodglyph', 19, { read: 'up_wall2' }]] },
      { name: 'THE CONTRACT ROOM', floor: 'X', paint: ring(12.5, 9, 3.2).concat(specks(31, 10, 2, 2, 23, 12)), foes: ['faithful', 'faithful', 'faithful'], gate: 'levers', levers: { order: [0, 2, 1], plaque: 'up_plaque' },
        props: [['boardtable', 12.5, 5.6, { read: 'up_table' }], ['candles', 4, 12.4]],
        clue: ['papers', 21, 12.4, 'blood_contract', ['A contract, signed in blood. "THE PARTY OF THE FIRST PART (THE FAMILY) shall keep the sky shut and the city calm, and shall pay one soul per quarter, delivered to the top floor."', '"THE PARTY OF THE SECOND PART (THE CREDITOR) shall keep looking the other way." The second signature is not a name. It is a single, very large, open eye.']] },
      { name: 'THE RITUAL', floor: 'X', paint: ring(12.5, 7, 6.2).concat(specks(77, 8, 2, 2, 23, 12)), foes: [['ceo', 12.5, 4.6, { dead: 'ceo_dead' }], 'faithful', 'faithful', 'faithful'], gate: 'clear', chest: ['heartp', 23.6, 12.6, false],
        props: [['pentagram', 12.5, 7.4, { r: 38, read: 'up_circle' }], ['altar', 12.5, 2.2, { read: 'up_altar2' }], ['body', 5, 6.4, { read: 'up_body3' }], ['body', 20, 8.4, { read: 'up_body4' }], ['candles', 4, 2.6], ['candles', 21, 2.6], ['candles', 4, 12.4], ['candles', 21, 12.4]], walls: [['bloodglyph', 19, { read: 'up_wall3' }]] },
      { name: 'FLOOR ∞', floor: 'X', dark: 0.92, paint: specks(99, 40, 1, 1, 24, 13), foes: ['echo', 'echo', 'echo', 'faithful'], gate: 'clear',
        props: [['candles', 12.5, 11.4, { read: 'up_infinity' }]], walls: [['bloodglyph', 5, {}], ['bloodglyph', 12, { read: 'up_wall4' }], ['bloodglyph', 20, {}]] },
      { name: 'THE TOP', floor: 'X', paint: specks(100, 12, 2, 2, 23, 12), props: [['deskexec', 21, 2.4, { read: 'up_desk' }], ['candles', 4, 2.6], ['pentagram', 12.5, 7.6, { r: 44 }], ['bodysheet', 5, 12.4, { read: 'up_body5' }], ['bodysheet', 9, 12.6]],
        clue: ['papers', 20, 12.4, 'the_chair', ['At the very top: an empty chair, facing a window that shows the sky from the OTHER side. Painted on the floor around it in red: "RESERVED".', 'On the back of the chair, a brass plate with your name on it. Under your name: "GUIDED BY: ________". Somebody has scratched the rest out, recently, in a hurry.']] },
    ],
    boss: ['eldest', 12.5, 6.2], reward: ['heartc', 4, 11], hyp: 'h_spire3', secs: 900,
    kit: kit('spire2', 'redlift', { lanyard: true, execcard: true, redcard: true }, Object.assign({ spire2_boss: true, spire2_in: true, spire1_boss: true, spire1_in: true }, cleared('spire1', 'spire2').flags), { persist: Object.assign({ 'spire2/spire2boss': 'dead', 'spire1/spire1boss': 'dead' }, cleared('spire1', 'spire2').persist) }) });

  // ------------------------------------------------------------------ the janitor's five keys (2 on the offices' floors, 2 on the executive floors, 1 above)
  const spot = (mapId, roomIdx, objFn) => {
    const M = D.maps[mapId], r = M.rooms[roomIdx];
    const cands = [[3, 3.2], [22.4, 3.2], [3, 11.4], [22.4, 11.4], [8.4, 12.6], [16.6, 12.6], [8.4, 2.2], [16.6, 2.2]];
    for (let yy = 2; yy <= 12.5; yy += 1.5) for (let xx = 2; xx <= 23.5; xx += 1.5) if (!(Math.abs(yy - 7.5) < 2.6 && (xx < 4 || xx > 21.5)) && !(Math.abs(xx - 12.5) < 3 && (yy < 3 || yy > 11.6))) cands.push([xx, yy]);
    for (const [rx, ry] of cands) {
      const x = r.x0 + rx, y = r.y0 + ry;
      if (M.objs.some(o => (o.k === 'prop' || o.k === 'chest' || o.k === 'npc' || o.k === 'sensor' || o.k === 'exit' || o.k === 'door') && !o.wall && Math.abs((o.x || 0) - x) < ((D.props[o.kind] || {}).w || 6) / 16 + 1.4 && Math.abs((o.y || 0) - y) < ((D.props[o.kind] || {}).h || 6) / 16 + 1.4)) continue;
      M.objs.push(objFn(x, y)); return;
    }
    throw new Error('no free spot in ' + mapId + ' room ' + roomIdx);
  };
  [['spire1', 2], ['spire1', 5], ['spire2', 0], ['spire2', 6], ['spire3', 1]].forEach(([map, room], k) => {
    const sid = 'take_jkey' + k, f = 'got_jkey' + k;
    D.scripts[sid] = [{ if: { flag: f }, say: ['Nothing else here.'] }, { say: ['A key on a ring, tagged in neat capitals: "' + ['MAILROOM', 'ACCOUNTS (SAFE)', 'EXECUTIVE LOUNGE (BAR)', 'TERRARIUM (DO NOT)', 'FLOOR 26 (WHICH ONE?)'][k] + '".', 'It must be one of the janitor\'s.'], do: { give: 'jkey', set: f } }];
    spot(map, room, (x, y) => P('keyring', x, y, { id: 'jkey' + k, act: sid }));
    D.storyItems = (D.storyItems || []).concat([{ map, id: 'jkey' + k, item: 'jkey' }]);
  });

  // ------------------------------------------------------------------ people and words
  Object.assign(D.scripts, {
    spiredeny: [{ say: ['Revolving doors, a security desk, and a turnstile that wants a staff lanyard. "COLDBLOOD CAPITAL - PATIENT MONEY SINCE 1583".', 'An Avalon Holdings lanyard might work. Everyone in this district works for everyone else.'] }],
    execdeny: [{ say: ['The executive lift. A slot for a black keycard. "FLOORS 13-24. FAMILY AND FRIENDS OF THE FAMILY."'] }],
    reddeny: [{ say: ['A lift with no buttons, just a slot. The slot is warm. It wants a card nobody prints.'] }],
    sp_reception: [{ if: { not: 'met_sp_reception' }, who: 'RECEPTION', say: ['Welcome to Coldblood Capital. Lanyard? Lovely. Lifts are out. They\'re always out on the way UP.', 'Floors 1 to 12 are general staff. Above that, you\'ll need an executive card. Above THAT... we don\'t talk about above that.'], do: { set: 'met_sp_reception' } }, { who: 'RECEPTION', say: ['If you see anybody on the upper floors, don\'t make eye contact. Some of them have more eyes than contact.'] }],
    sp_intern: [
      { if: { flag: 'intern_free' }, who: 'PIP (INTERN)', say: ['I\'m packing. I\'m actually packing. Thank you. I\'m going somewhere quiet.'] },
      { if: { item: 'resignation' }, who: 'PIP (INTERN)', say: ['My letter! You got it out of HR! They keep EVERYTHING in HR.', 'I\'m handing it in and I\'m leaving and I\'m never looking up again. Here, take this. Found it in the copier. It won\'t stop humming.'], do: { take: 'resignation', set: 'intern_free', give: 'heartp' } },
      { if: { not: 'met_sp_intern' }, who: 'PIP (INTERN)', say: ['Psst. Are you new? Don\'t be new. Get out while you still have the face you came in with.', 'I wrote my resignation letter and HR took it before I could hand it in. They said they\'d "keep it on file". It\'s on the VP\'s desk on seven.', 'If you get it back, I\'ll quit properly. Properly is the only way they let you go.'], do: { set: 'met_sp_intern' } },
      { who: 'PIP (INTERN)', say: ['Floor seven. Human Resources. The desk by the window. Please.'] },
    ],
    sp_takeletter: [{ if: { any: [{ item: 'resignation' }, { flag: 'intern_free' }] }, say: ['An HR desk. Every drawer is labelled "KEEP".'] }, { if: { flag: 'met_sp_intern' }, say: ['In the top drawer, under a stack of faces in plastic sleeves: Pip\'s resignation letter, stamped "KEEP".', 'You take it. Nobody here will notice. Nobody here reads.'], do: { give: 'resignation' } }, { say: ['An HR desk. Every drawer is labelled "KEEP".'] }],
    ex_protester: [{ if: { not: 'met_ex_protester' }, who: 'THE MAN WITH THE SIGN', say: ['THE TOWER HAS MORE FLOORS THAN IT HAS FLOORS! I counted the windows! From outside: ninety-nine. From the inside, people say they got to a hundred and twenty and kept going!', 'Nobody listens. They step round me. Some of them step round me VERY smoothly. Like they don\'t have knees.'], do: { set: 'met_ex_protester' } }, { who: 'THE MAN WITH THE SIGN', say: ['The cleaner says floor twenty-six is on the inside of the glass. Ask him. He won\'t say it twice.'] }],
    ex_janitor: [
      { if: { flag: 'janitor_done' }, who: 'THE JANITOR', say: ['All five keys back on the ring. Forty years. First time the ring\'s been full since \'83.'] },
      { if: { has: { jkey: 5 } }, who: 'THE JANITOR', say: ['All five! Mailroom, Accounts, the Lounge, the Terrarium... and the one for twenty-six. Which twenty-six? Doesn\'t matter. It opens all of them.', 'Forty years I\'ve mopped that tower. The red on the top floors? It grows back overnight. I just mop it into nicer shapes.', 'Here. You\'ve earned it. And this: everything I\'ve seen up there, written down. Don\'t read it at night.'], do: { take: ['jkey', 'jkey', 'jkey', 'jkey', 'jkey'], set: 'janitor_done', give: 'heartc', clue: 'janitor_notes' } },
      { if: { not: 'met_ex_janitor' }, who: 'THE JANITOR', say: ['Night shift since 1983. Mop, bucket, five keys. Well. Had five keys. Lost one on a different floor every time something up there looked at me.', 'If you\'re going in, keep an eye out. Little paper tags, my handwriting. I\'ll make it worth your while.'], do: { set: 'met_ex_janitor' } },
      { who: 'THE JANITOR', say: ['Five keys. Two in the offices, two on the executive floors, one... higher. Sorry about that one.'] },
    ],
    ex_cleaner: [{ who: 'THE WINDOW CLEANER', say: ['Thirty years on the gondola. I\'ve cleaned every window on that tower.', 'Floor twenty-six is on the INSIDE of the glass. I clean it from out here and the dirt\'s on their side. Don\'t think about it. I don\'t.'] }],
    ex_broker: [{ who: 'A BROKER', say: ['Coldblood Capital? Patient money. They bought one stock in 1583 and they\'ve never sold.', 'Which stock? Everybody\'s, eventually.'] }],
    ex_vendor: [{ who: 'THE FOOD TRUCK', say: ['Lunch rush from the tower is weird. Half of them order salads. The other half order "something warm, still moving".', 'I sell a lot of eggs.'] }],
  });
  Object.assign(D.reads, {
    ex_sign: { style: 'sign', title: 'A HANDMADE SIGN', pages: ['"COUNT THE FLOORS!! 99 OUTSIDE, ??? INSIDE. WAKE UP."'] },
    ex_mop: { style: 'note', title: 'A MOP', pages: ['A mop and bucket. The water in the bucket is pink, and it is not soap.'] },
    ex_truck: { style: 'note', title: 'A FOOD TRUCK', pages: ['"COLD CUTS & WARM ROCKS - LUNCH 12-2". The specials board: "EGG. EGGS. A BIGGER EGG."'] },
    ex_fountain: { style: 'plaque', title: 'A FOUNTAIN', pages: ['"THE PATIENCE FOUNTAIN - A GIFT TO THE CITY FROM COLDBLOOD CAPITAL". The water flows uphill for a moment at the top, then remembers itself.'] },
    ex_statue: { style: 'plaque', title: 'A SCULPTURE', pages: ['"PATIENCE" (bronze). A lizard sitting on a coin, waiting. It has been waiting since the sculptor finished it, and before.'] },
    ex_statue2: { style: 'plaque', title: 'A SCULPTURE', pages: ['"GROWTH" (bronze). A shed skin, cast in metal, standing up on its own.'] },
    ex_ticker: { style: 'screen', title: 'THE TICKER', pages: ['A stock ticker: "CALM +0.2. WEATHER (FORECAST) +1.1. FACES (ASSORTED) +4.0. SKY: SUSPENDED."'] },
    ex_exchange: { style: 'sign', title: 'THE EXCHANGE', pages: ['"THE EXCHANGE. EVERYTHING IS FOR SALE. SOME THINGS HAVE ALREADY BEEN SOLD."'] },
    sp_desk: { style: 'note', title: 'THE RECEPTION DESK', pages: ['A visitor book. Today\'s visitors: you. Tomorrow\'s visitors: you. It is filled in a week ahead.'] },
    sp_bench: { style: 'note', title: 'A BENCH', pages: ['A leather bench, warm. A heated bench. In a lobby. In July.'] },
    sp_cooler: { style: 'note', title: 'A WATER COOLER', pages: ['"COLDBLOOD WATER - SERVED WARM".'] },
    sp_logo: { style: 'plaque', title: 'THE LOGO', pages: ['A gold C coiled round itself like a sleeping tail. "COLDBLOOD CAPITAL - PATIENT MONEY SINCE 1583".'] },
    sp_lift: { style: 'notice', title: 'THE LIFTS', pages: ['"LIFTS OUT OF ORDER (GOING UP). PLEASE USE THE STAIRS. THE STAIRS ARE ALSO OUT OF ORDER, BUT THEY DON\'T KNOW IT."'] },
    sp_cube1: { style: 'note', title: 'A CUBICLE', pages: ['A desk calendar: "THIS WEEK: Tue: team lunch. Thu: SHED (half day)."'] },
    sp_cube2: { style: 'note', title: 'A CUBICLE', pages: ['A sticky note on a monitor: "do NOT go above 12 for the printer. use the one on 11. no, not the quiet one."'] },
    sp_copier: { style: 'note', title: 'THE COPIER', pages: ['It is copying a face. Over and over. Each copy smiles slightly more than the last.'] },
    sp_mail: { style: 'note', title: 'PIGEONHOLES', pages: ['Internal mail. One envelope is addressed "TO: UPSTAIRS. FROM: DOWNSTAIRS. RE: THE NOISE."'] },
    sp_boxes: { style: 'note', title: 'BOXES', pages: ['"FROM: VERY NORMAL FACES LTD. TO: HUMAN RESOURCES, FLOOR 7. CONTENTS: NEW STARTERS (40)."'] },
    sp_files: { style: 'book', title: 'PERSONNEL FILES', pages: ['Files by department. Under each photo: "FACE ON FILE: YES." Under some: "ORIGINAL FACE: RETURNED TO HR."'] },
    sp_faces: { style: 'note', title: 'A RACK OF FACES', pages: ['Faces on hooks, each with a name tag and a start date. One hook is empty and labelled "YOU (PENDING)".'], think: ['A typo.', 'Not a typo.', 'THEY HAVE A HOOK FOR YOU.'] },
    sp_hrdesk: { style: 'note', title: 'AN HR DESK', pages: ['Every drawer is labelled "KEEP".'] },
    sp_law: { style: 'book', title: 'LAW BOOKS', pages: ['"THE LAW OF COLD-BLOODED PERSONS (1583, AS AMENDED)". Section 1: a face is a garment, not an identity.'] },
    sp_law2: { style: 'book', title: 'LAW BOOKS', pages: ['"CONTRACTS (UPSTAIRS)". The pages are all blank, except for a small red thumbprint on each one.'] },
    sp_safe: { style: 'note', title: 'A SAFE', pages: ['A safe the size of a fridge. Through the gap in the door: warmth, and something that breathes slowly.'] },
    sp_ledger: { style: 'screen', title: 'A MONITOR', pages: ['A spreadsheet of every street in the city. Column D: "CALM (%)". Elm Block: 97%. Your apartment: highlighted, 61%.'] },
    sp_plaque: { style: 'plaque', title: 'THE QUIET FLOOR', pages: ['"ON THIS FLOOR WE WORK IN THIS ORDER: WE LISTEN, WE NOD, WE SIGN."', 'Three switches, left to right: SIGN, NOD, LISTEN.'] },
    sp_quiet: { style: 'note', title: 'A CUBICLE', pages: ['A worker sits here very still, facing the wall, with headphones on. The headphones are not plugged into anything. He is smiling.'] },
    sp_quiet2: { style: 'note', title: 'A CUBICLE', pages: ['An empty chair, still turning slowly, as if somebody just got up very fast and left through the ceiling.'] },
    sp_terrarium: { style: 'note', title: 'A TERRARIUM', pages: ['A terrarium on a desk, heat lamp on. Inside: a tiny desk, a tiny chair, a tiny lizard in a tiny tie, doing tiny paperwork.'] },
    sp_vpdesk: { style: 'note', title: 'THE VP\'S DESK', pages: ['A name plate: "VICE PRESIDENT, HUMAN RESOURCES (THE HUMANS ARE THE RESOURCE)". A stress ball shaped like a mouse.'] },
    ex2_bar: { style: 'note', title: 'THE BAR', pages: ['Single malt, aged in the same barrel since 1583. Nobody has ever drunk any. It is for looking at.'] },
    ex2_couch: { style: 'note', title: 'A COUCH', pages: ['A leather couch with a heated seat and a little dish of crickets on the arm.'] },
    ex2_terrarium: { style: 'note', title: 'A TERRARIUM', pages: ['A terrarium with a sign: "MR. COLDBLOOD SENIOR\'S OLD SKIN (1902). DO NOT TAP THE GLASS. IT REMEMBERS."'] },
    ex2_portrait: { style: 'plaque', title: 'A PORTRAIT', pages: ['"THE FAMILY, 1983." Forty faces, every one smiling the same smile. Behind them, under construction: the WAVE 9 tower.'] },
    ex2_garth: { style: 'note', title: 'GARTH\'S DESK', pages: ['"REPTILE RELATIONS - LIAISON TO AVALON HOLDINGS". In the in-tray: forty complaints from Avalon staff about "the heat lamps in the break room". Stamped DENIED.'] },
    ex2_garthpic: { style: 'plaque', title: 'A PHOTO', pages: ['Cousin Garth shaking hands with the Middle Manager from Avalon Holdings. Both are smiling. Only one of them has eyelids.'] },
    ex2_prue: { style: 'note', title: 'AUNT PRUE\'S TABLE', pages: ['A long table set for two hundred. Place cards. All of them say "PRUE". She sits at a different one every night.'] },
    ex2_cake: { style: 'note', title: 'A CAKE', pages: ['A cake from the Coldblood reunion, preserved under glass. "NEVER EAT THE CAKE. THE CAKE IS FOR THE PHOTOS."'] },
    ex2_plaque: { style: 'plaque', title: 'THE BOARDROOM DOOR', pages: ['"THE BOARD MEETS IN THIS ORDER: FIRST THE MONEY, THEN THE FAMILY, THEN THE MINUTES."', 'Three levers, left to right: MINUTES, MONEY, FAMILY.'] },
    ex2_wait: { style: 'note', title: 'A BENCH', pages: ['A waiting bench outside the boardroom. People have carved tally marks into it. Thousands. Waiting.'] },
    ex2_vern: { style: 'note', title: 'VERN\'S DESK', pages: ['A desk made from one enormous tortoise shell. "IT WAS FOR SALE. EVERYTHING IS."'] },
    ex2_globe: { style: 'plaque', title: 'A GLOBE', pages: ['A globe with little "SOLD" stickers on most of it. A sticker on the top of the sky says "PENDING".'] },
    ex2_comp: { style: 'note', title: 'THE COMPTROLLER\'S DESK', pages: ['An abacus with beads made of teeth. Not human teeth. Probably. Lizard teeth grow back.'] },
    ex2_books: { style: 'book', title: 'THE BOOKS', pages: ['"THE BOOKS (COOKED)", "THE BOOKS (RAW)", and a small black one: "THE BOOKS (UPSTAIRS)". That one is locked with a clasp shaped like an eye.'] },
    ex2_eggs: { style: 'note', title: 'EGGS', pages: ['A clutch of eggs labelled "BOARD MEMBERS (FUTURE)".'] },
    ex2_lamp: { style: 'note', title: 'A SUN LOUNGER', pages: ['A lounger under a heat lamp, warm. A towel monogrammed "C.C.O."'] },
    ex2_cfodesk: { style: 'note', title: 'THE CHIEF COLD OFFICER\'S DESK', pages: ['A single red card on the blotter, no floor number on it. A memo: "UPSTAIRS IS NOT ON THE ORG CHART. UPSTAIRS IS THE ORG CHART."'] },
    up_cube: { style: 'note', title: 'A CUBICLE', pages: ['The carpet squelches. The worker in this cubicle is still typing. He has been typing the same email since 1983: "Dear Upstairs,".'] },
    up_cube2: { style: 'note', title: 'A CUBICLE', pages: ['A mug: "WORLD\'S BEST DESCENDANT". A calendar with every day crossed out in red, then uncrossed, then crossed out again.'] },
    up_plant: { style: 'note', title: 'A PLANT', pages: ['A pot plant, watered with something that is not water. It is doing extremely well.'] },
    up_lift: { style: 'notice', title: 'THE LIFT', pages: ['The floor indicator says 25. Then 26. Then 26. Then 26. Then a symbol that is not a number.'] },
    up_skins: { style: 'note', title: 'A RACK OF SKINS', pages: ['Shed skins on hangers, like coats in a cloakroom. Each has a ticket. Some are suit-shaped. Some are you-shaped.'], think: ['Coats.', 'Not coats.', 'ONE OF THEM IS YOUR SIZE.'] },
    up_skins2: { style: 'note', title: 'A RACK OF SKINS', pages: ['The oldest skin on the rack is labelled 1583. It is huge. It is still slightly warm.'] },
    up_again: { style: 'note', title: 'A RACK OF SKINS', pages: ['The same rack as in the last room. The same skins. In a slightly different order. One of them is missing.'] },
    up_again2: { style: 'note', title: 'A RACK OF SKINS', pages: ['A ticket on a hanger: "FLOOR 26. AGAIN. THANK YOU FOR YOUR PATIENCE."'] },
    up_thirteen: { style: 'note', title: 'CANDLES', pages: ['Candles in a ring, melted into one red puddle in the shape of a number nobody uses.'] },
    up_wall: { style: 'plaque', title: 'RED SYMBOLS', pages: ['Symbols painted on the wall in red: circles, eyes, lines that go round corners that aren\'t there. None of them is any alphabet you know.'], think: ['Paint.', 'It\'s not paint.', 'IT\'S A RECEIPT.'] },
    up_wall2: { style: 'plaque', title: 'RED SYMBOLS', pages: ['The same symbol, over and over, like a signature: a ring with an eye in it, and the eye is looking up.'] },
    up_plaque: { style: 'plaque', title: 'THE CONTRACT', pages: ['"SIGN IN THE ORDER OF THE DEAL: FIRST THE FAMILY, THEN THE CITY, THEN THE PARTY UPSTAIRS."', 'Three quills, left to right: FAMILY, UPSTAIRS, CITY.'] },
    up_table: { style: 'note', title: 'THE CONTRACT TABLE', pages: ['A table covered in contracts, all signed. Every signature is in red. Every deal ends with the same clause: "...and nobody looks up."'] },
    up_circle: { style: 'note', title: 'THE RITUAL', pages: ['The star fills the room, point down, drawn in blood and ringed with symbols. The executives stand at the points in red hoods, reading the minutes of the last sacrifice aloud, as if it were a sales report.', 'In the middle, where the lines cross: an office chair, facing up, with straps on the arms.'] },
    up_wall3: { style: 'plaque', title: 'RED SYMBOLS', pages: ['Words, finally, among the symbols, in a hand that shakes: "IT IS NOT A GOD. IT IS A MANAGER. IT IS THE MANAGER OF MANAGERS. IT IS WATCHING THE NUMBERS."'] },
    up_infinity: { style: 'note', title: 'A CANDLE', pages: ['One candle, in the middle of a floor that goes on further than the building is wide. You can hear somebody walking. It is your walk.'] },
    up_wall4: { style: 'plaque', title: 'RED SYMBOLS', pages: ['Your username from the Burrow, written in red, over and over, all the way along the wall. Somebody has been practising it.'] },
    up_body1: { style: 'note', title: 'A BODY', pages: ['An analyst, face down beside his desk. His monitor is still on: an email, unsent. "I think the top floors are". A paper tag is tied to his wrist: "REPOSSESSED."'] },
    up_body2: { style: 'note', title: 'UNDER A SHEET', pages: ['Somebody under a sheet, among the hanging skins. The sheet has a Coldblood Capital laundry mark. A tag: "LOOKED UP."'] },
    up_body3: { style: 'note', title: 'A BODY', pages: ['A woman in a courier uniform, laid at one point of the star. Her delivery slip says FLOOR 12. She got out of the lift on the wrong floor.'] },
    up_body4: { style: 'note', title: 'A BODY', pages: ['A man in a suit, laid at another point. His badge says VICE PRESIDENT. Even the family\'s own are not safe from the family.'] },
    up_body5: { style: 'note', title: 'UNDER A SHEET', pages: ['A row of sheets by the wall, each with a tag and a date. One a quarter. The dates go back to 1983. Then older tags, in older handwriting, back and back.'] },
    up_star: { style: 'note', title: 'THE STAR', pages: ['A five-pointed star in a circle, point down, painted on the floor in blood. Not old blood. The edges are still tacky.', 'At each point, a brass holder with a business card in it. Five cards. Five executives. This is a seating plan.'], think: ['A cult.', 'A board meeting.', 'THE BOARD MEETING IS THE CULT.'] },
    up_altar: { style: 'note', title: 'AN ALTAR', pages: ['A boardroom side table, used as an altar. On it: a quarterly report bound in red leather, and a bowl that has been washed many, many times.'] },
    up_altar2: { style: 'note', title: 'THE ALTAR', pages: ['"Q3 OFFERING. APPROVED BY THE BOARD. PAYABLE TO: THE CREDITOR." The line for the offering\'s name is filled in. It is one of the bodies on the floor.'] },
    up_desk: { style: 'note', title: 'A DESK', pages: ['A desk at the top of everything. On it: a phone, ringing. When you pick it up, a calm voice says: "Not yet." And hangs up.'] },
  });
  Object.assign(D.clues, {
    onboarding: { kind: 'doc', title: 'THE ONBOARDING PACK', text: '"Day 1: collect your laptop, your badge and your face. Day 2: return your old face to Human Resources. We keep everything."', img: 'flyer' },
    hr_file: { kind: 'file', title: 'THE VP\'S STAFF FILE', text: 'Two columns, HUMAN and FAMILY; mostly FAMILY. "Keep the humans on the lower floors. They do the paperwork. They never look up."', img: 'notes' },
    acquisitions: { kind: 'doc', title: 'UNCLE VERN\'S ACQUISITIONS', text: 'A lake (1583), a bank (1791), WAVE 9 and Avalon Holdings (1983), NutriMax (1998). "Next: the sky (in progress)."', img: 'notes' },
    ledger_scales: { kind: 'doc', title: 'THE COMPTROLLER\'S LEDGER', text: 'Forty years of the city\'s strangeness, paid for by Coldblood Capital. One income line: "CALM (CITYWIDE) - PRICELESS".', img: 'log' },
    blood_contract: { kind: 'doc', title: 'THE CONTRACT', text: 'Signed in blood: the family keeps the sky shut and the city calm, and pays one soul a quarter; THE CREDITOR keeps looking the other way. The second signature is an open eye.', img: 'stub' },
    the_chair: { kind: 'symbol', title: 'THE RESERVED CHAIR', text: 'At the top of the tower, a chair with your name on it, facing the other side of the sky. "GUIDED BY: ____", scratched out.', img: 'stub' },
    janitor_notes: { kind: 'statement', title: 'THE JANITOR\'S NOTES', text: 'Forty years of night shifts: the red on the top floors grows back overnight; floor 26 repeats; somebody upstairs always says "not yet".', img: 'notes' },
  });
  Object.assign(D.hyps, {
    h_spire1: { a: 'onboarding', b: 'hr_file', title: 'HUMAN RESOURCES MEANS IT LITERALLY', text: 'The bottom twelve floors of Coldblood Tower run on human staff who never look up. Above them, the family. HR keeps the humans\' old faces, on file.', do: { set: 'know_spire1', obs: 4 } },
    h_spire2: { a: 'acquisitions', b: 'ledger_scales', title: 'THE FAMILY OWNS THE COMPANY THAT OWNS THE COMPANY', text: 'WAVE 9, Avalon Holdings, NutriMax, the faces, the snow: one family\'s shopping list since 1583. Their only income is the city\'s calm. Next on the list: the sky.', do: { set: 'know_spire2', obs: 5 } },
    h_spire3: { a: 'blood_contract', b: 'the_chair', title: 'THE TOWER GOES HIGHER THAN THE SKY', text: 'Even the family has a boss: "upstairs", who signs with an eye and says "not yet". And upstairs has kept a chair with your name on it.', do: { set: 'know_spire3', obs: 8 } },
    x_owners: { a: 'acquisitions', b: 'org_chart', title: 'THE BOARD ANSWERS TO THE FAMILY', text: 'Avalon Holdings\' org chart stops at five chairs and a "?". Uncle Vern\'s list fills it in: the company was bought in 1983, by the Coldbloods.', do: { set: 'link_owners', obs: 3 } },
    x_chair: { a: 'the_chair', b: 'host_card', title: 'A SEAT IS BEING SAVED FOR YOU', text: 'A place card at Glassmoor that says "YOU". A chair at the top of Coldblood Tower with your name on it. Somebody has been expecting you for a long time.', do: { set: 'link_chair', obs: 6 } },
  });
  Q('spire', 'COLDBLOOD TOWER', { any: [{ flag: 'seen_exchange' }, { flag: 'know_family' }, { flag: 'know_hq' }] }, [
    ['Find the tallest building in New Avalon.', { flag: 'seen_exchange' }, 'East of Midtown, past 4th Ave: the Exchange, a district of glass towers.'],
    ['Get into Coldblood Tower.', { flag: 'spire1_in' }, 'The tower takes a staff lanyard. Avalon Holdings\' would do.'],
    ['Reach the twelfth floor.', { flag: 'spire1_boss' }, 'The Vice President of Human Resources is on twelve. The upper offices get... less human.'],
    ['Take the executive lift.', { flag: 'spire2_in' }, 'Behind the VP\'s desk, with the executive keycard.'],
    ['Visit the family\'s private offices.', { flag: ['garth_dead', 'prue_dead', 'vern_dead', 'comptroller_dead'] }, 'Cousin Garth (15), Aunt Prue (17), Uncle Vern (20), the Comptroller (22).'],
    ['Face the Chief Cold Officer.', { flag: 'spire2_boss' }, 'On floor 24.'],
    ['Go higher.', { flag: 'spire3_in' }, 'The red card from the Chief Cold Officer opens a lift with no buttons.'],
    ['Interrupt the ritual.', { flag: 'ceo_dead' }, 'On the upper floors, past floor 13: the Chief Executive and the board, round a star on the floor.'],
    ['Reach the top.', { flag: 'spire3_boss' }, 'Past the floors that repeat. The Eldest is waiting.'],
    ['Work out who the family answers to.', { hyp: 'h_spire3' }, 'The contract and the reserved chair, on your board.'],
  ]);
  Q('janitor', 'THE JANITOR\'S KEYS', { flag: 'met_ex_janitor' }, [
    ['Find the janitor\'s five keys.', { has: { jkey: 5 } }, 'Two in the offices (mailroom, accounts), two on the executive floors (lounge, terrarium), one above.'],
    ['Bring them back.', { flag: 'janitor_done' }, 'The janitor waits outside the tower, by his mop.'],
  ], true);
  Q('intern', 'PIP WANTS OUT', { flag: 'met_sp_intern' }, [
    ['Get Pip\'s resignation letter back from HR.', { item: 'resignation' }, 'Floor 7 of Coldblood Tower, the desk by the window.'],
    ['Give it to Pip.', { flag: 'intern_free' }, 'Pip is on floor 3, in the open plan.'],
    ['See where Pip went.', { flag: 'met_lav_pip' }, 'Somewhere quiet. Somewhere with no hum. Little Avalon, in the back country.'],
  ], true);
  D.maps.country.objs.push(N('lav_pip', 'intern', 133.6, 85.4, { if: { flag: 'intern_free' } }));
  D.scripts.lav_pip = [{ if: { not: 'met_lav_pip' }, who: 'PIP', say: ['You found me! I quit. Properly. They let me go. I think they forgot I had a face of my own.', 'It\'s so quiet out here. I sleep. I SLEEP. Here: I kept this from the copier on twelve.'], do: { set: 'met_lav_pip', clue: 'copier_face' } }, { who: 'PIP', say: ['I\'m going to grow tomatoes. Normal tomatoes. With faces of their own.'] }];
  D.clues.copier_face = { kind: 'photo', title: 'THE COPIER\'S LAST COPY', text: 'The last thing the Coldblood copier printed before Pip left: a face, smiling slightly more than the one before. It is your face.', img: 'stub' };
})(typeof window !== 'undefined' ? window : globalThis);
