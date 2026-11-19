// ============================================================================
// THE RABBIT HOLE: the world as data. Maps are painted with rectangles of tile
// characters, then objects are placed at tile coordinates (fractions allowed; an
// object at x=3 sits on the centre of tile 3, x=3.5 between tiles 3 and 4).
// game.js turns this into live maps; render.js draws the same keys in voxels.
// Add a map: give it a size, paint ops, objects and (indoors) rooms. tools/sim.js
// checks every exit, door and script reference.
//
// Tiles:  # wall  B building  F fence  h hedge  ~ water  D door notch (walkable)
//         : sidewalk  = road  , grass  d dirt  b bridge  p parking  w wood  c carpet
//         k kitchen tile  t tile  n concrete  s studio floor  m metal grate  z stairs
//         % the HUM (walkable; needs the tinfoil hat)
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA = root.DATA || {};
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);      // on a wall's front face
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const E = (type, x, y, o) => Object.assign({ k: 'foe', type, x, y }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x, y, dir });
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Dr = (id, kind, x, y, o) => Object.assign({ k: 'door', id, kind, x, y, tw: 1, th: 1 }, o);
  const Ch = (id, x, y, give, o) => Object.assign({ k: 'chest', id, x, y, give }, o);
  const Se = (id, group, x, y) => ({ k: 'sensor', id, group, x, y });
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);               // render-only light
  const night = { if: { not: 'day' } };

  // footprints in world units (w across, h deep); solid unless solid:false. hp = breakable (bat hits).
  D.props = {
    bed: { w: 10, h: 15 }, desk: { w: 14, h: 7 }, desk2: { w: 14, h: 7 }, closet: { w: 9, h: 6 }, fridge: { w: 7, h: 6 },
    counter: { w: 15, h: 6 }, sink: { w: 7, h: 6 }, tv: { w: 9, h: 5 }, couch: { w: 16, h: 7 }, plant: { w: 5, h: 5 },
    bookshelf: { w: 14, h: 5 }, lamp: { w: 3, h: 3 }, shopcounter: { w: 22, h: 7 }, cooler: { w: 22, h: 6 }, storeshelf: { w: 30, h: 6 },
    rack: { w: 6, h: 6 }, sidetable: { w: 8, h: 6 }, boxes: { w: 8, h: 7 }, cot: { w: 8, h: 14 },
    streetlamp: { w: 2.6, h: 2.6 }, can: { w: 4.6, h: 4.6, hp: 1, drop: 'can' }, newsbox: { w: 5, h: 4, hp: 2, drop: 'can' },
    hydrant: { w: 3.4, h: 3.4 }, car: { w: 18, h: 9 }, van: { w: 24, h: 10 }, copcar: { w: 18, h: 9 }, bench: { w: 12, h: 4 },
    tree: { w: 5, h: 5 }, bush: { w: 7, h: 6 }, busstop: { w: 16, h: 4 }, payphone: { w: 4, h: 4 }, tower: { w: 16, h: 16 },
    intercom: { w: 3, h: 3 }, cat: { w: 3, h: 3, solid: false }, drone: { w: 3, h: 3, solid: false }, spot: { w: 4, h: 4, solid: false },
    crate: { w: 7, h: 7, hp: 2, drop: 'crate' }, alarmbox: { w: 5, h: 4, hp: 3, drop: 'alarm' }, pot: { w: 4.4, h: 4.4, hp: 1, drop: 'pot' }, cubicle: { w: 15, h: 8 },
    tapeshelf: { w: 30, h: 5 }, studiocam: { w: 5, h: 5 }, studiolight: { w: 4, h: 4 }, newsdesk: { w: 26, h: 8 },
    panel: { w: 15, h: 5 }, server: { w: 7, h: 5 }, generator: { w: 18, h: 12 }, core: { w: 14, h: 14 }, reception: { w: 26, h: 8 },
    monitor: { w: 6, h: 5 }, sensor: { w: 3, h: 3 },
    manhole: { w: 6, h: 6, solid: false }, sign: { w: 3, h: 2.4 }, plaque: { w: 4, h: 3 }, statue: { w: 7, h: 7 }, memorial: { w: 5, h: 5 },
    newsstand: { w: 10, h: 6 }, billboard: { w: 24, h: 4 }, soapbox: { w: 6, h: 5 }, pigeons: { w: 8, h: 6, solid: false }, stand: { w: 6, h: 5 },
    campfire: { w: 6, h: 6 }, hatch: { w: 9, h: 9 }, totem: { w: 4, h: 4 }, stone: { w: 5, h: 5 }, lighthouse: { w: 12, h: 12 }, bottle: { w: 3, h: 3, solid: false },
    stall: { w: 14, h: 7 }, libdesk: { w: 18, h: 6 }, readtable: { w: 12, h: 7 }, microfiche: { w: 8, h: 6 }, catalog: { w: 8, h: 5 }, globe: { w: 5, h: 5 },
    box: { w: 5, h: 5 }, cabinet: { w: 7, h: 5 }, mapboard: { w: 7, h: 4 }, ticketdesk: { w: 16, h: 6 }, donation: { w: 4, h: 4 }, case: { w: 8, h: 7 },
    skeleton: { w: 30, h: 10 }, mothman: { w: 7, h: 6 }, pillar: { w: 6, h: 6 }, incense: { w: 3, h: 3 }, crystal: { w: 5, h: 5 }, cat2: { w: 3, h: 3, solid: false },
    bimah: { w: 14, h: 10 }, pew: { w: 22, h: 4 }, displaycase: { w: 9, h: 6 }, grate: { w: 6, h: 6, solid: false }, oven: { w: 12, h: 6 }, breadrack: { w: 6, h: 10 },
    radio: { w: 5, h: 3 }, sacks: { w: 8, h: 7 }, diorama: { w: 22, h: 12 }, piano: { w: 14, h: 6 }, bar: { w: 6, h: 16 }, table2: { w: 8, h: 8 }, laptop: { w: 6, h: 5 },
    ladderup: { w: 5, h: 4, solid: false }, stairsdown: { w: 8, h: 8, solid: false }, papers: { w: 10, h: 6, solid: false }, bedmessy: { w: 10, h: 15 },
    bush2: { w: 7.4, h: 7.4 }, barrel: { w: 7.4, h: 7.4 }, crack: { w: 8 }, boards: { w: 16 },
    // wall decals: drawn on the wall's front face, never solid
    corkboard: { w: 12 }, window: { w: 8 }, photo: { w: 6 }, ladder: { w: 6 }, keypad: { w: 3 }, logo: { w: 16 },
    portrait: { w: 7 }, onairsign: { w: 12 }, wallscreens: { w: 30 }, sign2: { w: 10 }, doortape: { w: 8 },
    banner: { w: 12 }, notice: { w: 7 }, poster: { w: 6 }, plaque2: { w: 6 }, mapboard2: { w: 12 }, mudline: { w: 16 }, mudwindow: { w: 8 }, ark: { w: 16 },
    stainedglass: { w: 7 }, staffdoor: { w: 8 }, scaledoor: { w: 20 }, graffiti: { w: 12 }, calendar: { w: 5 }, wallnotes: { w: 12 }, foilwindow: { w: 8 }, scrawl: { w: 10 },
  };

  // ------------------------------------------------------------------ YOUR APARTMENT
  const home = {
    name: 'YOUR APARTMENT', size: [19, 12], theme: 'home', wallH: 10, dark: 0.45, dayDark: 0, music: 'home',
    paint: [['fill', '#'], ['c', 1, 1, 9, 5], ['k', 11, 1, 17, 6], ['w', 1, 7, 17, 10], ['k', 10, 4, 10, 5], ['w', 4, 6, 5, 6], ['w', 9, 11, 9, 11]],
    objs: [
      S('start', 6, 2.5, 'up'), S('door', 9, 10.1, 'up'), S('bed', 2.7, 2.6, 'right'),
      X('door', 9, 11, 'avalon', 'home'),
      P('bed', 1.1, 1.45, { id: 'bed', act: 'bed', if: { stageBelow: 2 } }), P('bedmessy', 1.1, 1.45, { id: 'bed', act: 'bed', if: { stage: 2 } }),
      W('window', 15, 0, { read: 'home_window', if: { stageBelow: 2 } }), W('foilwindow', 15, 0, { read: 'home_window_foil', if: { stage: 2 } }),
      W('calendar', 12.5, 0, { read: 'home_calendar' }), W('poster', 6.5, 6, { read: 'home_poster' }),
      P('sidetable', 16.5, 4.6, { id: 'homemachine', act: 'momcall' }),
      P('papers', 5, 4.2, { read: 'home_papers', if: { stage: 1 } }), P('papers', 13.4, 9.6, { read: 'home_papers2', if: { stage: 2 } }),
      W('wallnotes', 2.5, 6, { read: 'home_wallnotes', if: { stage: 2 } }), W('scrawl', 1.5, 0, { read: 'home_scrawl', if: { stage: 3 } }),
      P('desk', 6, 0.95, { id: 'computer', act: 'computer', label: 'USE' }),
      W('corkboard', 3.5, 0, { id: 'board', act: 'board', label: 'BOARD' }),
      P('closet', 8.6, 0.85, { id: 'closet', act: 'closet', glint: { noItem: 'bat' } }),
      P('fridge', 11.4, 0.9, { id: 'fridge', act: 'fridge' }),
      P('counter', 13.9, 0.9, { id: 'counter', act: 'counter', glint: { noItem: 'flashlight' } }),
      P('sink', 16.4, 0.9, { act: 'sink' }),
      P('tv', 8, 6.85, { id: 'tv', act: 'tv' }), P('couch', 8, 8.9, { act: 'couch' }),
      P('bookshelf', 2.5, 6.9, { id: 'homeshelf', act: 'bookshelf', glint: { noItem: 'overdue', not: 'returned_book', any: [{ flag: 'know_overdue' }, { flag: 'ledger_hook' }, { clue: 'ledger_rumor' }] } }), P('plant', 16.6, 7.6), P('lamp', 1.2, 9.8),
      L(6, 1.6, 26, '#7ec8ff', { flicker: 1 }), L(14, 3, 34, '#ffd9a0', { day: 0 }), L(1.2, 9.4, 30, '#ffc070'), L(8, 7.6, 20, '#9fb8ff', { flicker: 1 }),
    ],
  };

  // ------------------------------------------------------------------ KWIK STOP
  const shop = {
    name: 'KWIK STOP', size: [14, 9], theme: 'shop', wallH: 10, dark: 0.12, dayDark: 0, music: 'shop',
    paint: [['fill', '#'], ['t', 1, 1, 12, 7], ['t', 6, 8, 6, 8]],
    objs: [
      S('door', 6, 7.1, 'up'), X('door', 6, 8, 'avalon', 'shop'),
      P('shopcounter', 9.6, 2.6), N('benny', 'clerk', 9.6, 1.25),
      P('cooler', 2.6, 0.85, { act: 'cooler' }), P('storeshelf', 3.4, 4, { act: 'shelf' }), P('storeshelf', 3.4, 6.1, { act: 'shelf' }),
      P('rack', 11.8, 6.2, { act: 'rack' }),
      L(6.5, 4, 70, '#f0fff4'),
    ],
  };

  // ------------------------------------------------------------------ DANA'S APARTMENT (dark)
  const dana = {
    name: "DANA'S APARTMENT", size: [15, 10], theme: 'dana', wallH: 10, dark: 0.9, dayDark: 0.5, needLight: true, music: 'tense',
    paint: [['fill', '#'], ['w', 1, 1, 13, 8]],
    objs: [
      S('window', 1.6, 1.9, 'down'),
      W('window', 1.5, 0, { k: 'exit', id: 'window', walk: false, to: 'avalon', at: 'alley', label: 'CLIMB' }),
      P('desk2', 6.5, 0.95, { id: 'drawer', act: 'drawer' }),
      P('sidetable', 11, 0.9, { id: 'machine', act: 'machine', light: 'blink' }),
      W('photo', 9, 0, { id: 'photo', act: 'photo' }),
      P('bed', 12.4, 6.2, { act: 'danabed' }), P('boxes', 2.6, 7.6, { act: 'boxes' }), P('plant', 13.2, 1.1),
      W('doortape', 7, 9, { act: 'tapedoor' }),
      E('intern', 9.5, 6, { id: 'fakedana', look: 'dana', name: 'DANA?' }),
      L(1.5, 1.2, 28, '#8fb8ff'), L(11, 1.2, 8, '#ff3a3a', { blink: 1 }),
      Z('inside', 1, 1, 13, 8, { set: 'in_dana' }),
    ],
  };

  // ------------------------------------------------------------------ NEW AVALON: one overworld (night until the rescue)
  // Elm Block (NW) · Downtown (NE) · Canal Park + WAVE 9 (centre-west) · Old Town (centre-east)
  // Avalon Woods (SW) · The Harbor (SE). Buildings, manholes and dungeons all have doors in this map.
  const lampsN = xs => xs.map(x => P('streetlamp', x, 9.15)), lampsS = xs => xs.map(x => P('streetlamp', x, 14.8));
  const avalon = {
    name: 'NEW AVALON', size: [128, 96], theme: 'street', wallH: 16, dark: 0.55, dayDark: 0, outdoor: true, music: 'night', dayMusic: 'day',
    paint: [
      ['fill', ':'],
      // the north row of buildings (Elm Block + Downtown) and Main St
      ['B', 0, 0, 127, 8], ['d', 34, 2, 37, 8], ['d', 102, 2, 104, 8],
      ['D', 6, 8, 6, 8], ['D', 27, 8, 27, 8], ['D', 71, 8, 71, 8], ['D', 91, 8, 91, 8],
      ['=', 0, 10, 127, 13],
      // Elm Park
      [',', 0, 15, 33, 26], ['h', 0, 15, 33, 15], ['h', 33, 15, 33, 26],
      ['d', 6, 15, 7, 25], ['d', 26, 15, 27, 25], ['d', 8, 24, 25, 25], ['d', 33, 20, 33, 21],
      ['~', 11, 17, 17, 21], [',', 11, 17, 11, 17], [',', 17, 17, 17, 17], [',', 11, 21, 11, 21], [',', 17, 21, 17, 21],
      // Downtown: the plaza + fountain, Third Eye Books, two houses
      ['P', 60, 15, 82, 26], ['~', 69, 18, 74, 21], ['P', 69, 18, 69, 18], ['P', 74, 18, 74, 18], ['P', 69, 21, 69, 21], ['P', 74, 21, 74, 21],
      ['B', 85, 16, 95, 22], ['D', 90, 22, 90, 22],
      [',', 96, 15, 98, 22], ['B', 99, 16, 107, 22], ['B', 111, 16, 119, 22], [',', 120, 15, 127, 22], [',', 96, 23, 127, 26],
      // the canal and its three bridges
      ['~', 0, 27, 127, 29], ['b', 21, 27, 23, 29], ['b', 84, 27, 86, 29], ['b', 114, 27, 116, 29],
      // Canal Park + the WAVE 9 compound
      [',', 0, 30, 29, 49], ['d', 21, 30, 23, 43], ['d', 24, 42, 29, 43],
      ['F', 30, 30, 30, 49], ['F', 30, 30, 59, 30], ['F', 59, 30, 59, 49], ['F', 30, 49, 59, 49],
      [',', 31, 31, 58, 48], ['B', 33, 31, 53, 38], ['D', 49, 38, 49, 38], [':', 31, 39, 58, 39], ['p', 31, 40, 58, 48], ['p', 30, 42, 30, 43],
      // Old Town (cobblestones): the synagogue, the bakery next door, the Founders' Garden, the Lodge, Pell Antiquities
      ['o', 60, 30, 127, 52],
      ['B', 61, 33, 71, 42], ['D', 66, 42, 66, 42], ['B', 72, 34, 79, 41], ['D', 76, 41, 76, 41],
      [',', 61, 45, 80, 51], ['h', 61, 45, 80, 45], ['o', 69, 45, 71, 45],
      ['B', 90, 33, 110, 44], ['B', 114, 33, 125, 40],
      // Avalon Woods: forest with paths, a ranger cabin, the visitor center, a bunker clearing and a hidden grove
      [',', 0, 50, 58, 95], ['T', 0, 52, 58, 95],
      ['d', 21, 44, 23, 66], [',', 5, 55, 20, 66], ['B', 10, 57, 16, 61],
      [',', 18, 67, 40, 83], ['B', 22, 70, 34, 77], ['D', 28, 77, 28, 77],
      ['d', 30, 84, 34, 86], [',', 34, 84, 50, 93], ['d', 40, 74, 58, 75],
      [',', 43, 64, 50, 71], ['d', 46, 72, 46, 73],
      // The Harbor: warehouse, ferry office, beach, the sea and a pier
      [',', 59, 53, 127, 75], ['o', 84, 53, 86, 75], ['B', 62, 56, 78, 64], ['B', 92, 60, 101, 66],
      ['y', 56, 76, 127, 80], ['~', 56, 81, 127, 95], ['b', 96, 81, 98, 92],
      // swim-only: Gull Rock out at sea, a sandbar in the canal, a tiny island in the Elm Park pond
      ['y', 69, 87, 74, 90], ['d', 70, 88, 73, 89], ['y', 50, 28, 52, 28], [',', 13, 19, 15, 19],
    ],
    facades: [
      { x0: 0, x1: 12, y1: 8, style: 'brick', col: [150, 74, 60], sign: 'ELM ARMS' },
      { x0: 13, x1: 22, y1: 8, style: 'stucco', col: [104, 132, 156], sign: 'SUDZ 24H', neon: '#7ef0ff' },
      { x0: 23, x1: 33, y1: 8, style: 'shop', col: [214, 196, 150], sign: 'KWIK STOP', neon: '#ffd23f' },
      { x0: 34, x1: 37, y1: 1, style: 'brick', col: [96, 70, 64] },
      { x0: 38, x1: 50, y1: 8, style: 'brick', col: [118, 88, 78], sign: 'MAPLE COURT' },
      { x0: 51, x1: 59, y1: 8, style: 'mall', col: [168, 148, 186], sign: 'GALLERIA', boarded: true },
      { x0: 60, x1: 80, y1: 8, style: 'library', col: [196, 186, 160], sign: 'AVALON PUBLIC LIBRARY' },
      { x0: 81, x1: 101, y1: 8, style: 'museum', col: [176, 170, 186], sign: 'MUSEUM OF AVALON HISTORY' },
      { x0: 102, x1: 104, y1: 1, style: 'brick', col: [110, 84, 78] },
      { x0: 105, x1: 127, y1: 8, style: 'hall', col: [150, 156, 150], sign: 'CITY HALL' },
      { x0: 85, x1: 95, y1: 22, style: 'books', col: [96, 60, 120], sign: 'THIRD EYE BOOKS', neon: '#c46bff' },
      { x0: 99, x1: 107, y1: 22, style: 'house', col: [176, 120, 96] },
      { x0: 111, x1: 119, y1: 22, style: 'house', col: [110, 140, 120] },
      { x0: 33, x1: 53, y1: 38, style: 'station', col: [88, 98, 118], sign: 'WAVE 9', neon: '#ff4a6a' },
      { x0: 61, x1: 71, y1: 42, style: 'temple', col: [204, 190, 160], sign: 'AVALON HEBREW CONGREGATION' },
      { x0: 72, x1: 79, y1: 41, style: 'bakery', col: [226, 196, 150], sign: 'HALVERSON BAKERY', neon: '#ffc070' },
      { x0: 90, x1: 110, y1: 44, style: 'lodge', col: [120, 116, 110], sign: 'LODGE OF THE LEVEL' },
      { x0: 114, x1: 125, y1: 40, style: 'antique', col: [96, 74, 60], sign: 'PELL ANTIQUITIES' },
      { x0: 10, x1: 16, y1: 61, style: 'cabin', col: [130, 90, 56] },
      { x0: 22, x1: 34, y1: 77, style: 'cabin', col: [140, 100, 62], sign: 'VISITOR CENTER' },
      { x0: 62, x1: 78, y1: 64, style: 'warehouse', col: [120, 110, 100], sign: 'WAREHOUSE 9' },
      { x0: 92, x1: 101, y1: 66, style: 'stucco', col: [150, 170, 190], sign: 'FERRY' },
    ],
    doors: [[17, 8], [44, 8], [55, 8, 'boarded'], [38, 38], [116, 8], [100, 44], [119, 40], [13, 61], [70, 64], [96, 66]],
    objs: [
      S('home', 6, 9.4, 'down'), S('shop', 27, 9.4, 'down'), S('alley', 35.5, 2.7, 'down'), S('service', 49, 39.4, 'down'),
      S('park', 13, 23, 'down'), S('bridge', 22, 31, 'down'), S('library', 71, 9.4, 'down'), S('museum', 91, 9.4, 'down'),
      S('books', 90, 23.4, 'down'), S('temple', 66, 43.4, 'down'), S('bakery', 76, 42.4, 'down'), S('visitor', 28, 78.4, 'down'),
      S('plazahole', 64, 25.2, 'down'), S('parkhole', 9, 19.4, 'down'), S('cacheout', 103, 2.6, 'down'),
      S('oldtown', 85, 31.4, 'down'), S('woods', 22, 51, 'down'), S('harbor', 85, 70, 'down'),
      X('homedoor', 6, 8, 'home', 'door'), X('shopdoor', 27, 8, 'shop', 'door'),
      X('libdoor', 71, 8, 'library', 'door'), X('musdoor', 91, 8, 'museum', 'door'), X('booksdoor', 90, 22, 'books', 'door'),
      X('templedoor', 66, 42, 'temple', 'door'), X('bakerydoor', 76, 41, 'bakery', 'door'), X('visitordoor', 28, 77, 'visitor', 'door'),
      X('service', 49, 38, 'station', 'dock', { needs: { flag: 'service_open' }, deny: 'servicelocked' }),
      W('ladder', 35.5, 1, { k: 'exit', id: 'ladder', walk: false, to: 'dana', at: 'window', needs: { item: 'flashlight' }, deny: 'nolight', label: 'CLIMB' }),
      { k: 'exit', kind: 'manhole', id: 'plazahole', x: 64, y: 24, walk: false, to: 'under', at: 'plazahole', needs: { item: ['crowbar', 'flashlight'] }, deny: 'manhole', label: 'OPEN' },
      { k: 'exit', kind: 'manhole', id: 'parkhole', x: 9, y: 18.2, walk: false, to: 'under', at: 'parkhole', needs: { item: ['crowbar', 'flashlight'] }, deny: 'manhole', label: 'OPEN' },
      // the museum alley: a cracked wall, and what is behind it
      { k: 'weak', id: 'alleywall', kind: 'crack', x: 103, y: 1, tw: 1, th: 1, floor: 'D', set: 'open_alleywall' },
      X('cachedoor', 103, 1, 'cache', 'door', { show: { flag: 'open_alleywall' } }),
      W('keypad', 50, 38, { id: 'keypad', act: 'keypad' }),
      P('intercom', 29, 41.3, { id: 'intercom', act: 'intercom' }),
      Dr('gate', 'gate', 30, 42, { th: 2, when: { flag: 'gate_open' } }),
      P('spot', 38, 39.1, { id: 'stationfront', act: 'stationfront' }),
      P('spot', 55, 9.15, { id: 'mallspot', act: 'mall' }), P('spot', 17, 9.15, { act: 'laundry' }),
      // ---- Elm Block people + things
      N('pruitt', 'cop', 44, 9.5), N('halloway', 'granny', 19.5, 9.5), P('cat', 20.7, 9.6, { act: 'cat' }), N('mailman', 'mailman', 12.8, 9.5),
      P('bench', 20, 18.1), N('tom', 'tom', 20, 19.2), N('mia', 'mia', 29.5, 21.5, { face: 'left' }), P('drone', 25.5, 19.5, { act: 'drone', if: { not: 'day' } }),
      P('van', 43.5, 10.4, { id: 'van', act: 'van' }),
      E('suit', 41, 9.6, night), E('suit', 39, 12.6, night), E('rat', 35, 4.5, night), E('rat', 36.5, 6.6, night),
      E('suit', 18, 36, night), E('suit', 26.5, 38.5, night), E('guard', 40, 45, { if: { not: 'day' }, patrol: [[40, 45], [54, 45]] }),
      P('car', 9, 10.4, { col: 0 }), P('car', 53, 10.4, { col: 1 }), P('car', 18, 12.6, { col: 2 }), P('copcar', 47.5, 12.6),
      P('car', 36, 41.6, { col: 3 }), P('van', 52, 41.6, { act: 'van2' }),
      W('poster', 3, 8, { read: 'poster_cat' }), W('poster', 9.5, 8, { read: 'elm_rules' }), W('notice', 15, 8, { read: 'sudz_notice' }),
      W('poster', 24, 8, { read: 'kwik_poster' }), W('notice', 40.5, 8, { read: 'maple_notice' }), W('notice', 44.5, 38, { read: 'wave9_notice' }),
      P('sign', 1, 14.4, { read: 'sign_main' }), P('sign', 5, 16.4, { read: 'sign_park' }), P('sign', 18.2, 22.6, { read: 'sign_pond' }), P('plaque', 20, 26.2, { read: 'plaque_canal' }),
      // ---- Downtown
      N('mime', 'mime', 93.5, 9.6), N('hallguard', 'hallguard', 116, 9.5), N('preacher', 'preacher', 77.5, 16.4), P('soapbox', 77.5, 17.6),
      N('pigeonlady', 'pigeonlady', 64.5, 21.4), P('pigeons', 66.3, 22.4, { read: 'pigeons' }), N('kid', 'kid', 104, 25), P('stand', 104, 23.8, { read: 'lemonade' }),
      P('statue', 71.5, 19.5, { read: 'statue_founder' }), P('plaque', 71.5, 22.7, { read: 'plaque_founder' }), P('memorial', 79.5, 24.3, { read: 'blackout_memorial' }),
      P('newsstand', 62.6, 16.4, { id: 'newsstand', act: 'newsstand' }), P('billboard', 124, 24, { read: 'billboard' }), P('sign', 61, 14.4, { read: 'sign_downtown' }),
      W('banner', 65, 8, { read: 'lib_banner' }), W('notice', 77, 8, { read: 'lib_hours' }), W('banner', 85, 8, { read: 'mus_banner' }), W('notice', 97, 8, { read: 'mus_hours' }),
      W('notice', 110, 8, { read: 'hall_notice' }), W('plaque2', 123, 8, { read: 'hall_plaque' }), W('poster', 87, 22, { read: 'books_window' }),
      W('poster', 101, 22, { read: 'house_flyer' }), W('notice', 115, 22, { read: 'house_note' }),
      P('car', 66, 10.4, { col: 2 }), P('car', 98, 12.6, { col: 3 }), P('car', 120, 10.4, { col: 1 }),
      // ---- Old Town
      P('plaque', 82.5, 30.6, { read: 'plaque_oldtown' }), P('sign', 88, 31.2, { read: 'sign_oldtown' }),
      W('plaque2', 63, 42, { read: 'temple_plaque' }), W('notice', 69.5, 42, { read: 'temple_notice' }), W('poster', 74, 41, { read: 'bakery_window' }),
      P('plaque', 75, 49, { read: 'plaque_garden' }), P('bench', 66, 49.4), W('plaque2', 95, 44, { read: 'lodge_plaque' }), W('notice', 105, 44, { read: 'lodge_notice' }),
      N('lodgekeeper', 'lodge', 100, 45.4), W('window', 116.5, 40, { read: 'pell_window' }), W('notice', 122.5, 40, { read: 'pell_notice' }), N('jogger', 'jogger', 112, 48),
      // ---- Avalon Woods
      P('sign', 24.6, 50.6, { read: 'sign_woods' }), W('notice', 15, 61, { read: 'cabin_notice' }), P('sign', 19.5, 64.8, { read: 'mothman_board' }),
      N('birder', 'birder', 8, 64.6), P('campfire', 12, 64.6, { read: 'campfire_note' }), P('sign', 25.4, 79.4, { read: 'visitor_sign' }),
      P('hatch', 42, 89, { read: 'bunker_hatch' }), P('sign', 36.6, 86.6, { read: 'bunker_sign' }), P('totem', 47, 91.4, { read: 'totem' }),
      { k: 'push', id: 'grovebush', kind: 'bush2', x: 46, y: 73 },
      P('stone', 44.4, 66, { read: 'stones' }), P('stone', 48.6, 66, { read: 'stones2' }), P('stone', 43.6, 69.6, { read: 'stones3' }), Ch('grovechest', 46.5, 66.4, 'trowel', { big: true }),
      // X marks: dig them up with the trowel
      { k: 'dig', id: 'dig_pond', x: 18.4, y: 23.2, give: 'heartp' }, { k: 'dig', id: 'dig_beach', x: 108.6, y: 78.2, give: 'heartp' },
      { k: 'dig', id: 'dig_garden', x: 72.6, y: 48.4, give: 'read:time_capsule' }, { k: 'dig', id: 'dig_bunker', x: 44.6, y: 91.6, give: 'coins:25' },
      Ch('gullchest', 71.5, 88, 'heartp'), P('stone', 70, 89.3, { read: 'gull_rock' }), P('bush', 73.6, 89.4),
      Ch('canalchest', 51, 28, 'heartp'), P('sign', 50, 26.2, { read: 'noswim' }), Ch('pondchest', 14, 19, 'heartp'),
      { k: 'dig', id: 'dig_lot', x: 26.6, y: 45.4, give: 'coins:15' },
      ...[[6, 56.6], [19, 56.4], [18.6, 68.6], [38.6, 69], [19, 82], [39, 82], [35.6, 92], [49, 85.6]].map(([x, y]) => P('tree', x, y)),
      // ---- The Harbor
      P('sign', 88, 54, { read: 'sign_harbor' }), W('notice', 66, 64, { read: 'warehouse_notice' }), W('notice', 99, 66, { read: 'ferry_notice' }), N('sailor', 'sailor', 94, 67.6),
      P('lighthouse', 116, 70, { read: 'lighthouse' }), N('tourist', 'tourist', 112.6, 73.4), P('stall', 106, 70.6, { read: 'fish_stall' }),
      P('sign', 70, 77.4, { read: 'beach_sign' }), P('bottle', 112, 78.4, { read: 'bottle_letter' }), P('sign', 95, 80.4, { read: 'pier_sign' }), N('fisher', 'fisher', 97, 91.2),
      // street furniture
      ...lampsN([3, 12, 22, 32, 40.5, 51, 58, 64, 76, 88, 100, 112, 124]), ...lampsS([4, 16, 30, 41, 52, 66, 78, 90, 102, 114, 126]),
      P('streetlamp', 10, 31), P('streetlamp', 19.6, 31), P('streetlamp', 25, 30.9), ...[35, 45, 55].map(x => P('streetlamp', x, 47.6)),
      ...[[62, 31], [74, 31], [90, 31], [102, 31], [124, 31], [80, 43.6], [88, 46], [112, 45.6], [124, 46], [83, 56], [87.6, 62], [83, 70], [90, 75], [104, 75]].map(([x, y]) => P('streetlamp', x, y)),
      ...[[14.4, 8.8], [24.6, 8.8], [29.6, 8.8], [34.4, 7.4], [37.3, 3.2], [47.4, 8.8], [57, 8.8], [14, 14.8], [37.2, 14.8], [56.2, 14.8], [8.6, 16.6], [24.8, 16.6], [25.2, 32],
        [66.6, 8.8], [96.4, 8.8], [108.6, 8.8], [83, 25.2], [92, 30.8], [118, 41.6], [90, 54.4], [103.4, 3.2]].map(([x, y]) => P('can', x, y)),
      P('newsbox', 16.3, 8.85), P('newsbox', 49.6, 8.85), P('newsbox', 84.2, 8.85), P('newsbox', 113, 14.6), P('hydrant', 11, 14.8), P('hydrant', 35, 14.8), P('hydrant', 69, 14.8),
      ...[[2.5, 17.5], [3, 22.5], [9.5, 21.6], [14.5, 23], [22.5, 17], [23, 22], [30.5, 17.5], [31, 23.6],
        [37, 17.5], [47.5, 17.5], [57, 17.5], [41, 24.5], [52, 24.5],
        [4, 33], [11, 38], [15, 32.6], [6, 45], [16, 46], [27, 34], [3, 40], [56, 46.6],
        [61.4, 16.4], [81.4, 16.4], [81.4, 21], [63, 47.6], [78, 47.6], [63, 50.4], [78, 50.4], [96, 49.5], [122, 49],
        [62, 70], [68, 72], [120, 58], [110, 56], [126, 66]].map(([x, y]) => P('tree', x, y)),
      P('bush', 1.4, 25.4), P('bush', 31.6, 15.9), P('bench', 42, 21), P('bench', 52.5, 21), P('bench', 10, 34.2), P('bench', 76.5, 23.6), P('bench', 66, 16.8),
      P('payphone', 35.5, 22, { id: 'payphone', act: 'payphone' }), P('busstop', 46, 15.9, { act: 'busstop' }),
      P('tower', 56.5, 34, { act: 'tower' }),
      // where you are (area names) + one-time flags
      Z('maple', 38, 9, 50, 14, { set: 'visit_maple' }), Z('parkz', 0, 15, 33, 26, { set: 'seen_park' }),
      Z('stationz', 20, 30, 59, 49, { set: 'seen_station' }), Z('mallz', 51, 9, 59, 12, { set: 'seen_mall' }),
      Z('a_elm', 0, 0, 59, 26, { area: 'ELM BLOCK' }), Z('a_down', 60, 0, 127, 26, { area: 'DOWNTOWN', set: 'seen_downtown' }),
      Z('a_park', 0, 30, 29, 49, { area: 'CANAL PARK' }), Z('a_w9', 30, 30, 59, 49, { area: 'WAVE 9' }),
      Z('a_old', 60, 30, 127, 52, { area: 'OLD TOWN', set: 'seen_oldtown' }), Z('a_woods', 0, 50, 58, 95, { area: 'AVALON WOODS', set: 'seen_woods' }),
      Z('a_harbor', 59, 53, 127, 95, { area: 'THE HARBOR', set: 'seen_harbor' }),
    ],
  };

  // ------------------------------------------------------------------ AVALON PUBLIC LIBRARY (no fights; a secret behind the shelves)
  const library = {
    name: 'AVALON PUBLIC LIBRARY', size: [32, 18], theme: 'library', wallH: 11, dark: 0.15, dayDark: 0, music: 'library', peaceful: true,
    paint: [['fill', '#'], ['w', 1, 1, 21, 16], ['c', 9, 1, 12, 16], ['t', 23, 1, 30, 8], ['n', 23, 10, 30, 16], ['t', 22, 4, 22, 5], ['n', 22, 13, 22, 14], ['w', 10, 17, 10, 17]],
    rooms: [
      { id: 'main', x0: 1, y0: 1, x1: 21, y1: 16, name: 'READING ROOM', dark: 0.15 },
      { id: 'res', x0: 23, y0: 1, x1: 30, y1: 8, name: 'RESTRICTED SECTION', dark: 0.5 },
      { id: 'secret', x0: 23, y0: 10, x1: 30, y1: 16, name: '???', dark: 0.82 },
    ],
    objs: [
      S('door', 10, 15.4, 'up'), X('door', 10, 17, 'avalon', 'library'),
      P('libdesk', 15.5, 13.6), N('librarian', 'librarian', 15.5, 12.3),
      P('bookshelf', 2.5, 0.9), P('bookshelf', 5.8, 0.9), P('bookshelf', 15, 0.9), P('bookshelf', 18.3, 0.9), W('sign2', 10.5, 0, { read: 'lib_quiet', text: 'QUIET' }),
      P('bookshelf', 3, 4), P('bookshelf', 6.3, 4), P('bookshelf', 3, 7.5), P('bookshelf', 6.3, 7.5),
      P('bookshelf', 15.3, 4), P('bookshelf', 18.6, 4), P('bookshelf', 15.3, 7.5), P('bookshelf', 18.6, 7.5),
      P('readtable', 4.6, 11, { read: 'lib_table1' }), P('readtable', 18.5, 10.6, { read: 'lib_table2' }),
      P('microfiche', 2, 14.4, { id: 'microfiche', act: 'microfiche' }), P('catalog', 6, 14.6, { read: 'lib_catalog' }), P('globe', 20.4, 15, { read: 'lib_globe' }), P('box', 1.4, 11.6, { read: 'lib_lostfound' }),
      Dr('resdoor', 'card', 22, 4, { th: 2, when: { item: 'libcard' } }), Dr('shelfdoor', 'shelf', 22, 13, { th: 2, when: { flag: 'lib_secret' } }),
      P('bookshelf', 25.5, 0.9, { read: 'res_wall1' }), P('bookshelf', 28.8, 0.9, { read: 'res_wall2' }), P('bookshelf', 25, 4.6, { read: 'res_book3' }),
      P('bookshelf', 28.6, 4.6, { id: 'pullbook', act: 'pullbook', label: 'PULL' }), P('cabinet', 29.8, 7.6, { read: 'res_cabinet' }),
      Ch('crowbarchest', 26.5, 13.5, 'crowbar', { big: true }), P('desk2', 24.6, 10.9, { read: 'secret_journal' }), P('mapboard', 29.5, 10.9, { id: 'tunnelmap', act: 'tunnelmap' }),
      L(5, 10, 40, '#ffe0a0'), L(17, 10, 40, '#ffe0a0'), L(10.5, 4, 30, '#ffe0a0'), L(27, 4, 30, '#c8a0ff'), L(26.5, 13, 24, '#ffb060'),
    ],
  };

  // ------------------------------------------------------------------ THE MUSEUM OF AVALON HISTORY (no fights; a push-block puzzle)
  const museum = {
    name: 'MUSEUM OF AVALON HISTORY', size: [34, 20], theme: 'museum', wallH: 11, dark: 0.22, dayDark: 0, music: 'library', peaceful: true,
    paint: [['fill', '#'], ['t', 1, 11, 12, 18], ['t', 1, 1, 12, 9], ['w', 14, 1, 32, 9], ['n', 14, 11, 32, 18], ['t', 6, 10, 7, 10], ['t', 13, 14, 13, 15], ['n', 22, 10, 23, 10], ['t', 6, 19, 6, 19]],
    rooms: [
      { id: 'lobby', x0: 1, y0: 11, x1: 12, y1: 18, name: 'LOBBY' }, { id: 'galA', x0: 1, y0: 1, x1: 12, y1: 9, name: 'THE FOUNDING OF AVALON' },
      { id: 'galB', x0: 14, y0: 1, x1: 32, y1: 9, name: 'NATURAL HISTORY' }, { id: 'galC', x0: 14, y0: 11, x1: 32, y1: 18, name: 'LOST CIVILIZATIONS?', dark: 0.4 },
    ],
    objs: [
      S('door', 6, 17.4, 'up'), X('door', 6, 19, 'avalon', 'museum'), S('vault', 29.4, 16.2, 'left'),
      P('ticketdesk', 9.5, 13.6), N('curator', 'curator', 9.5, 12.3), W('mapboard2', 3, 10, { read: 'mus_map' }), P('donation', 2, 16.8, { act: 'donation' }), P('plant', 12, 11.4),
      W('portrait', 3, 0, { read: 'mus_portrait1' }), W('portrait', 9, 0, { read: 'mus_portrait2' }), P('case', 4, 4, { read: 'mus_hat' }), P('case', 9, 4, { read: 'mus_map1791' }), P('plaque', 6.5, 7.6, { read: 'mus_founding' }),
      W('banner', 23, 0, { read: 'mus_galleryB' }), P('skeleton', 23, 4.6, { read: 'mus_skeleton' }), P('case', 16.4, 3, { read: 'mus_barcode' }), P('case', 30.4, 3, { read: 'mus_moonrock' }),
      P('mothman', 30.2, 7.4, { read: 'mus_mothman' }), P('case', 16.4, 7.2, { read: 'mus_fossil' }),
      W('banner', 17, 10, { read: 'mus_galleryC' }), W('mudline', 28, 10, { read: 'mus_mudline' }), P('case', 16, 13, { read: 'mus_tartaria' }), P('case', 16, 16.8, { read: 'mus_globe2' }),
      P('pillar', 30.6, 12), P('plaque', 20, 17.6, { read: 'mus_puzzle_hint' }),
      { k: 'push', id: 'guardian', kind: 'statue', x: 26, y: 16 }, { k: 'plate', id: 'sunplate', x: 26, y: 12, set: 'mus_plate' },
      X('vaultstairs', 30, 17, 'vault', 'stairs', { show: { flag: 'mus_plate' }, kind: 'stairsdown' }),
      L(6.5, 14, 40, '#fff0d0'), L(6.5, 5, 36, '#fff0d0'), L(23, 5, 50, '#fff0d0'), L(23, 14.5, 36, '#d8c0a0'),
    ],
  };
  const vault = {
    name: 'THE MUD FLOOD ROOM', size: [14, 9], theme: 'museum', wallH: 10, dark: 0.7, dayDark: 0.7, music: 'tense', peaceful: true,
    paint: [['fill', '#'], ['n', 1, 1, 12, 7], ['z', 11, 6, 12, 7]],
    objs: [
      S('stairs', 10.4, 5.4, 'left'), X('stairs', 12, 7, 'museum', 'vault'),
      W('mudwindow', 3, 0, { read: 'vault_window' }), W('mudwindow', 9, 0, { read: 'vault_window2' }),
      P('case', 4, 4, { read: 'vault_case1' }), P('case', 8, 4, { read: 'vault_case2' }), P('desk2', 3.6, 6.6, { read: 'vault_note' }), Ch('vaultchest', 10.4, 2, 'bronze', { big: true }),
      L(6, 3, 30, '#c8a070'),
    ],
  };
  const cache = {
    name: 'A ROOM THAT ISN\'T ON THE PLANS', size: [8, 6], theme: 'museum', wallH: 10, dark: 0.55, dayDark: 0.55, music: 'tense', peaceful: true,
    paint: [['fill', '#'], ['n', 1, 1, 6, 4], ['n', 3, 5, 3, 5]],
    objs: [
      S('door', 3, 3.6, 'up'), X('out', 3, 5, 'avalon', 'cacheout'),
      Ch('cachechest', 5, 1.6, 'heartp'), P('crate', 1.4, 1.4, { read: 'cache_crate' }), P('pillar', 1.6, 3.6, { read: 'cache_statue' }), W('poster', 3, 0, { read: 'cache_label' }),
      L(3.5, 2.5, 22, '#c46bff'),
    ],
  };

  // ------------------------------------------------------------------ THIRD EYE BOOKS
  const books = {
    name: 'THIRD EYE BOOKS', size: [14, 10], theme: 'books', wallH: 10, dark: 0.3, dayDark: 0.1, music: 'shop', peaceful: true,
    paint: [['fill', '#'], ['w', 1, 1, 12, 8], ['w', 6, 9, 6, 9]],
    objs: [
      S('door', 6, 7.6, 'up'), X('door', 6, 9, 'avalon', 'books'),
      P('shopcounter', 9.6, 2.6), N('ophelia', 'ophelia', 9.6, 1.25),
      P('bookshelf', 2.2, 0.9), P('bookshelf', 5.2, 0.9), P('bookshelf', 2.6, 4.2), P('bookshelf', 2.6, 6.8), W('poster', 8, 0, { read: 'books_poster' }),
      P('incense', 12.3, 5.5, { read: 'books_incense' }), P('crystal', 12.2, 7.4, { read: 'books_crystal' }),
      P('cat2', 6.5, 5.2, { act: 'schrodinger', show: { any: [{ obsBelow: 34 }, { obs: 67 }] } }),
      L(6.5, 4, 50, '#e0a0ff'),
    ],
  };

  // ------------------------------------------------------------------ AVALON HEBREW CONGREGATION (a peaceful investigation)
  const temple = {
    name: 'AVALON HEBREW CONGREGATION', size: [22, 14], theme: 'temple', wallH: 11, dark: 0.25, dayDark: 0, music: 'library', peaceful: true,
    paint: [['fill', '#'], ['w', 1, 1, 15, 12], ['t', 17, 1, 20, 6], ['t', 17, 8, 20, 12], ['w', 16, 3, 16, 4], ['t', 16, 10, 16, 10], ['w', 8, 13, 8, 13]],
    rooms: [
      { id: 'sanct', x0: 1, y0: 1, x1: 15, y1: 12, name: 'THE SANCTUARY' }, { id: 'arch', x0: 17, y0: 1, x1: 20, y1: 6, name: 'THE ARCHIVE ROOM' },
      { id: 'office', x0: 17, y0: 8, x1: 20, y1: 12, name: 'THE OFFICE' },
    ],
    objs: [
      S('door', 8, 11.4, 'up'), X('door', 8, 13, 'avalon', 'temple'),
      W('ark', 8, 0, { read: 'temple_ark' }), W('stainedglass', 3.5, 0, { read: 'temple_window' }), W('stainedglass', 12.5, 0, { read: 'temple_window2' }),
      P('bimah', 8, 4.6, { read: 'temple_bimah' }), P('pew', 4, 7.6), P('pew', 12, 7.6), P('pew', 4, 10), P('pew', 12, 10),
      N('kessler', 'kessler', 14.2, 5.6, { face: 'left' }), P('plaque', 2.2, 11.6, { read: 'temple_history' }), P('box', 13.8, 11.6, { act: 'tzedakah' }),
      P('displaycase', 18.5, 2.4, { id: 'emptycase', act: 'emptycase' }), P('cabinet', 20.2, 5.4, { read: 'temple_records' }), P('stand', 17.6, 5.4, { id: 'visitorlog', act: 'visitorlog' }),
      P('desk2', 18.5, 8.9, { id: 'contractor', act: 'contractornote' }), P('grate', 19.4, 11.6, { id: 'grate', act: 'grate' }),
      L(8, 4, 50, '#ffe0a8'), L(18.5, 3.5, 24, '#ffe0a8'), L(18.5, 10, 24, '#ffe0a8'), L(3.5, 1, 18, '#a0c8ff'), L(12.5, 1, 18, '#ffd080'),
    ],
  };

  // ------------------------------------------------------------------ HALVERSON BAKERY (and the cellar stairs)
  const bakery = {
    name: 'HALVERSON BAKERY', size: [14, 10], theme: 'bakery', wallH: 10, dark: 0.18, dayDark: 0, music: 'shop', peaceful: true,
    paint: [['fill', '#'], ['k', 1, 1, 12, 8], ['z', 11, 1, 12, 2], ['k', 6, 9, 6, 9]],
    objs: [
      S('door', 6, 7.6, 'up'), X('door', 6, 9, 'avalon', 'bakery'), S('cellar', 10.4, 3.4, 'down'),
      X('cellar', 11, 1, 'under', 'bakery', { tw: 2, needs: { item: 'flashlight' }, deny: 'nolight2' }),
      N('baker', 'baker', 4.5, 3.4), P('oven', 2.6, 0.9, { read: 'bakery_oven' }), P('oven', 6.4, 0.9, { read: 'bakery_oven' }),
      P('breadrack', 1.6, 6, { read: 'bakery_rack' }), P('counter', 7.8, 6.2, { read: 'bakery_counter' }), P('radio', 9, 1, { read: 'bakery_radio' }),
      P('sacks', 12, 7.4, { read: 'bakery_sacks' }), P('sign', 9.6, 2.6, { read: 'bakery_cellar_sign' }),
      L(4, 3, 44, '#ffc880'), L(2.6, 1.4, 14, '#ff8040', { flicker: 1 }), L(6.4, 1.4, 14, '#ff8040', { flicker: 1 }),
    ],
  };

  // ------------------------------------------------------------------ THE VISITOR CENTER (woods)
  const visitor = {
    name: 'AVALON WOODS VISITOR CENTER', size: [18, 11], theme: 'cabin', wallH: 10, dark: 0.2, dayDark: 0, music: 'shop', peaceful: true,
    paint: [['fill', '#'], ['w', 1, 1, 16, 9], ['w', 8, 10, 8, 10]],
    objs: [
      S('door', 8, 8.6, 'up'), X('door', 8, 10, 'avalon', 'visitor'),
      P('libdesk', 12.5, 3.6), N('ranger', 'ranger', 12.5, 2.3),
      P('diorama', 5, 4.6, { read: 'vc_diorama' }), P('rack', 1.6, 7.2, { read: 'vc_brochure' }), P('stand', 15.4, 7.4, { read: 'vc_guestbook' }), P('rack', 15.6, 1.4, { read: 'vc_tshirts' }),
      W('poster', 3, 0, { read: 'vc_poster1' }), W('poster', 7, 0, { read: 'vc_poster2' }), W('staffdoor', 10, 0, { read: 'vc_staffdoor' }), P('plant', 1.4, 1.4),
      L(8, 5, 50, '#fff0d0'),
    ],
  };

  // ------------------------------------------------------------------ THE UNDERCITY: sewers + bootlegger tunnels (dark, no fights)
  const under = {
    name: 'THE UNDERCITY', size: [70, 44], theme: 'under', wallH: 9, dark: 0.88, dayDark: 0.88, music: 'tense', peaceful: true,
    paint: [
      ['fill', '#'],
      ['n', 4, 14, 66, 19], ['n', 10, 4, 12, 36], ['n', 6, 3, 16, 8], ['n', 4, 30, 14, 36], ['n', 55, 14, 57, 34], ['n', 50, 30, 62, 36], ['z', 59, 30, 60, 31],
      ['n', 30, 20, 34, 24], ['n', 26, 6, 28, 13], ['%', 26, 8, 28, 11], ['n', 22, 1, 32, 5],
      ['n', 41, 12, 42, 13], ['n', 36, 3, 48, 10], ['#', 41, 11, 42, 11],
      ['n', 62, 12, 62, 13], ['w', 60, 3, 68, 11],
      ['~', 4, 17, 66, 17], ['b', 10, 17, 12, 17], ['b', 30, 17, 31, 17], ['b', 41, 17, 42, 17], ['b', 55, 17, 57, 17],
    ],
    objs: [
      S('plazahole', 13, 3.6, 'down'), S('parkhole', 6, 30.6, 'down'), S('bakery', 59.5, 32.6, 'down'),
      W('ladder', 13, 2, { k: 'exit', id: 'plazaladder', walk: false, to: 'avalon', at: 'plazahole', label: 'CLIMB' }),
      W('ladder', 6, 29, { k: 'exit', id: 'parkladder', walk: false, to: 'avalon', at: 'parkhole', label: 'CLIMB' }),
      X('stairs', 59, 30, 'bakery', 'cellar', { tw: 2 }),
      W('graffiti', 7, 13, { read: 'graf1' }), W('graffiti', 20, 13, { read: 'graf2' }), W('graffiti', 35, 13, { read: 'graf3' }), W('graffiti', 51, 13, { read: 'graf4' }),
      P('ladderup', 32, 21.4, { id: 'undergrate', act: 'undergrate' }),
      W('scaledoor', 27, 0, { read: 'scaledoor' }), P('sign', 24, 12.6, { read: 'hum_sign' }),
      { k: 'weak', id: 'stashboards', kind: 'boards', x: 41, y: 11, tw: 2, th: 1, floor: 'n', set: 'open_stash' },
      P('crate', 37, 4), P('crate', 38, 4), P('crate', 37, 5), Ch('ledgerchest', 45, 4.6, 'ledger', { big: true }),
      P('laptop', 40.5, 8.6, { id: 'laptop', act: 'laptop' }), P('boxes', 47, 8.6, { read: 'stash_boxes' }), W('poster', 42, 2, { read: 'stash_map' }),
      { k: 'push', id: 'barrel', kind: 'barrel', x: 62, y: 13 },
      Ch('whipchest', 66.4, 4.2, 'whip', { big: true }), P('piano', 63, 3.9, { read: 'speak_piano' }), P('bar', 67.2, 7, { read: 'speak_bar' }), W('poster', 61.5, 2, { read: 'speak_poster' }), P('table2', 63.6, 8.6, { read: 'speak_table' }), Ch('speakchest', 61.2, 9.8, 'heartp'),
      L(32, 22, 18, '#ffe0a0'), L(64, 7, 30, '#ffb060', { flicker: 1 }), L(41, 7, 14, '#7ec8ff'), L(27, 3, 30, '#40ff80', { pulse: 1 }),
      Z('u_stash', 36, 3, 48, 10, { set: 'found_stash' }),
    ],
  };

  // ------------------------------------------------------------------ WAVE 9 STATION (the dungeon)
  const station = {
    name: 'WAVE 9 STATION', size: [64, 45], theme: 'station', wallH: 11, dark: 0.3, music: 'dungeon',
    paint: [
      ['fill', '#'],
      ['n', 43, 23, 62, 32], ['c', 43, 12, 62, 21], ['t', 43, 1, 56, 10], ['t', 58, 1, 62, 10], ['n', 22, 23, 41, 32], ['s', 22, 12, 41, 21],
      ['t', 22, 1, 41, 10], ['n', 1, 1, 20, 10], ['z', 9, 7, 12, 10], ['n', 1, 12, 20, 21], ['%', 1, 15, 20, 17], ['n', 1, 23, 20, 32],
      ['n', 1, 34, 20, 43], ['m', 22, 34, 41, 43], ['n', 43, 34, 62, 43], ['F', 50, 34, 50, 37], ['F', 50, 40, 50, 43],
      // doorways
      ['n', 63, 27, 63, 28], ['n', 52, 22, 53, 22], ['n', 42, 27, 42, 28], ['c', 42, 16, 42, 17], ['t', 52, 11, 53, 11],
      ['s', 24, 11, 25, 11], ['t', 21, 5, 21, 6], ['z', 10, 11, 11, 11], ['n', 10, 22, 11, 22], ['n', 10, 33, 11, 33],
      ['m', 21, 38, 21, 39], ['n', 42, 38, 42, 39],
    ],
    rooms: [
      { id: 'dock', x0: 43, y0: 23, x1: 62, y1: 32, name: 'LOADING DOCK', dark: 0.35 },
      { id: 'news', x0: 43, y0: 12, x1: 62, y1: 21, name: 'NEWSROOM', dark: 0.25, clear: 'news_clear', check: 'news' },
      { id: 'lobby', x0: 43, y0: 1, x1: 62, y1: 10, name: 'LOBBY', dark: 0.2 },
      { id: 'archive', x0: 22, y0: 23, x1: 41, y1: 32, name: 'TAPE ARCHIVE', dark: 0.93, needLight: true },
      { id: 'studio', x0: 22, y0: 12, x1: 41, y1: 21, name: 'STUDIO A', dark: 0.3 },
      { id: 'control', x0: 22, y0: 1, x1: 41, y1: 10, name: 'CONTROL ROOM', dark: 0.42 },
      { id: 'stairs', x0: 1, y0: 1, x1: 20, y1: 10, name: 'STAIRWELL', dark: 0.72 },
      { id: 'tunnel', x0: 1, y0: 12, x1: 20, y1: 21, name: 'SERVICE TUNNEL', dark: 0.9, needLight: true },
      { id: 'gen', x0: 1, y0: 23, x1: 20, y1: 32, name: 'GENERATOR ROOM', dark: 0.82 },
      { id: 'ante', x0: 1, y0: 34, x1: 20, y1: 43, name: 'ANTECHAMBER', dark: 0.62, check: 'ante' },
      { id: 'hall', x0: 22, y0: 34, x1: 41, y1: 43, name: 'TRANSMITTER HALL', dark: 0.55 },
      { id: 'cell', x0: 43, y0: 34, x1: 62, y1: 43, name: 'HOLDING CELL', dark: 0.6 },
    ],
    objs: [
      S('dock', 61.4, 27.5, 'left'), S('news', 52.5, 20.4, 'up'), S('ante', 10.5, 35.2, 'down'), X('out', 63, 27, 'avalon', 'service', { th: 2 }), Z('dockz', 43, 23, 62, 32, { set: 'station_in' }),
      // loading dock
      ...[[44, 24], [45, 24], [44, 25], [61, 31], [60, 31], [61, 30]].map(([x, y]) => P('crate', x, y)),
      E('suit', 50, 26), E('suit', 56, 30.5), L(47, 27, 40, '#fff0c8'), L(57, 27, 40, '#fff0c8'),
      // newsroom: the interns are not interns
      P('cubicle', 46.5, 14.5), P('cubicle', 46.5, 19), P('cubicle', 58.5, 14.5), P('cubicle', 58.5, 19),
      E('intern', 48, 17), E('intern', 57, 13), E('intern', 60.5, 17.5), E('guard', 53, 20), E('guard', 44.5, 12.6),
      Ch('keychest', 52.5, 16.5, 'key', { appear: { flag: 'news_clear' }, card: true }),
      Se('onairsensor', 'onair', 43.4, 14.8), Dr('onair', 'onair', 42, 16, { th: 2, when: { flag: 'onair_open' }, trap: 'studio' }),
      L(48, 16.5, 44, '#e8f4ff'), L(57, 16.5, 44, '#e8f4ff'),
      // lobby (+ a secret behind a cracked wall that only an obsessed eye notices)
      P('reception', 49, 4.2), N('gail', 'gail', 49, 2.6), P('couch', 50.5, 9.2, { act: 'couch2' }),
      ...[[44, 1.4], [56, 1.4], [44, 9.4], [56, 9.4]].map(([x, y]) => P('pot', x, y)),
      W('logo', 49.5, 0), W('portrait', 45, 0, { act: 'portrait' }),
      { k: 'crack', id: 'crack', x: 57, y: 5, floor: 't' }, Ch('heartchest', 60, 5, 'heartc', { big: true }),
      L(49, 5, 56, '#fff4e0'), L(60, 5, 18, '#c46bff'),
      // tape archive (dark): the camera
      P('tapeshelf', 27, 25.2), P('tapeshelf', 36, 25.2), P('tapeshelf', 27, 30.2), P('tapeshelf', 36, 30.2),
      Ch('camchest', 23.6, 27.5, 'camera', { big: true }), Dr('archdoor', 'lock', 42, 27, { th: 2, look: 'cardlock' }),
      E('rat', 31, 27.5), E('rat', 38, 28), E('rat', 33, 31.8), E('tvhead', 26, 31.4),
      // studio A: Big Dale
      P('newsdesk', 31.5, 13.6, { act: 'newsdesk' }), P('studiocam', 26.5, 19), P('studiocam', 36.5, 19), P('studiolight', 23, 13.4), P('studiolight', 40, 13.4),
      W('onairsign', 31.5, 11), E('dale', 31.5, 17.5, { id: 'dale' }),
      Ch('cardchest', 31.5, 16.8, 'masterkey', { big: true, appear: { flag: 'dale_dead' } }),
      Dr('studioshut', 'shutter', 24, 11, { tw: 2, when: { flag: 'dale_dead' } }),
      L(31.5, 15, 58, '#fff4d0'),
      // control room: three light sensors, flash all of them inside 3.6 s
      P('panel', 27, 1.0, { act: 'panel' }), P('panel', 36, 1.0, { act: 'panel' }), P('server', 23.2, 9.4), P('server', 39.8, 9.4),
      Se('s1', 'ctrl', 26.5, 2.6), Se('s2', 'ctrl', 36.5, 2.6), Se('s3', 'ctrl', 31.5, 9.4),
      E('guard', 27, 6), E('guard', 37, 6), W('wallscreens', 31.5, 0),
      Dr('ctrlgate', 'gate2', 21, 5, { th: 2, when: { flag: 'ctrl_open' } }), L(31.5, 4, 40, '#8fe0ff'),
      // stairwell, tunnel (the HUM), generator room, antechamber
      W('sign2', 10.5, 0, { act: 'stairsign', text: 'B1' }), E('rat', 4, 4), E('rat', 16, 4.5), P('pot', 1.5, 1.5),
      E('tvhead', 5, 13.4), E('tvhead', 16, 19.6),
      P('generator', 4.5, 27), P('generator', 16.5, 27), E('suit', 4, 24.5), E('suit', 17, 30.5), E('rat', 2, 31.5), E('rat', 19, 24),
      P('crate', 1.5, 23.5), P('crate', 19.5, 31.5), L(4.5, 27, 22, '#ffb040', { flicker: 1 }), L(16.5, 27, 22, '#ffb040', { flicker: 1 }),
      ...[[1.5, 34.5], [19.5, 34.5], [1.5, 42.5], [19.5, 42.5]].map(([x, y]) => P('pot', x, y)),
      P('monitor', 6, 34.3, { act: 'monitor' }), L(6, 35, 22, '#9fb8ff', { flicker: 1 }),
      Dr('bigdoor', 'biglock', 21, 38, { th: 2, trap: 'hall' }),
      // transmitter hall: Rex Varnish
      P('core', 31.5, 38.5), E('relay', 25, 35.5, { id: 'relay1' }), E('relay', 38, 35.5, { id: 'relay2' }), E('relay', 31.5, 42.4, { id: 'relay3' }),
      E('rex', 31.5, 35, { id: 'rex' }), Dr('cellshut', 'shutter', 42, 38, { th: 2, when: { flag: 'rex_dead' } }),
      L(31.5, 38.5, 64, '#ff4a6a', { pulse: 1 }),
      // the cell
      N('dana', 'dana', 55, 38.5, { face: 'left' }), P('cot', 59.5, 40.5), L(55, 38.5, 34, '#ffd8a0'),
    ],
  };

  D.maps = { home, shop, dana, avalon, station, library, museum, vault, cache, books, temple, bakery, visitor, under };

  // fast travel (pause menu) once a place is known; never from inside the station
  D.places = [
    { id: 'home', name: 'HOME (ELM ARMS)', map: 'avalon', at: 'home' },
    { id: 'shop', name: 'KWIK STOP', map: 'avalon', at: 'shop' },
    { id: 'park', name: 'ELM PARK', map: 'avalon', at: 'park', req: { flag: 'seen_park' } },
    { id: 'alley', name: 'MAPLE COURT ALLEY', map: 'avalon', at: 'alley', req: { flag: 'visit_maple' } },
    { id: 'station', name: 'WAVE 9 (CANAL BRIDGE)', map: 'avalon', at: 'bridge', req: { flag: 'seen_station' } },
    { id: 'library', name: 'THE LIBRARY', map: 'avalon', at: 'library', req: { flag: 'seen_downtown' } },
    { id: 'museum', name: 'THE MUSEUM', map: 'avalon', at: 'museum', req: { flag: 'seen_downtown' } },
    { id: 'oldtown', name: 'OLD TOWN', map: 'avalon', at: 'oldtown', req: { flag: 'seen_oldtown' } },
    { id: 'woods', name: 'AVALON WOODS', map: 'avalon', at: 'woods', req: { flag: 'seen_woods' } },
    { id: 'harbor', name: 'THE HARBOR', map: 'avalon', at: 'harbor', req: { flag: 'seen_harbor' } },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
