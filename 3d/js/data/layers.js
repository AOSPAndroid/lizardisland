// ============================================================================
// THE RABBIT HOLE: the city has floors. New Avalon is five layers deep, stacked on the
// same streets, so a ladder always lands you above or below where you were standing:
//
//   +1  UP HIGH          the roofs ARE the street map's buildings: walk up a fire escape, no loading (see stacks.js too)
//    0  THE STREETS      (world.js)
//   -1  THE SEWERS       under Main St, the plaza and Old Town; the Undercity tunnels join them
//   -2  THE OLD METRO    the Avalon Pneumatic Railway (1912, closed after one day). A train still runs.
//   -3  THE HOLLOW       a cave so big it has weather. The HUM's cable ends here.
//
// The main story runs through it: Dana's rooftop antenna and the sewer cable meet in a theory
// (THE HUM HAS A ROOT), and four more relays hide on the way up and down.
// Tiles added here:  r roof (walkable)  R roof you can't walk on  v the drop (thin air)  q railway
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, A = D.maps.avalon;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const E = (type, x, y, o) => Object.assign({ k: 'foe', type, x, y }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x, y, dir });
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Ch = (id, x, y, give, o) => Object.assign({ k: 'chest', id, x, y, give }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  // a ladder (or hatch) between two layers: `up` is a standing ladder you climb, `down` a hole with a ladder in it
  const UP = (id, x, y, to, at, o) => Object.assign({ k: 'exit', kind: 'ladderup', id, x, y, walk: false, to, at, label: 'CLIMB' }, o);
  const DOWN = (id, x, y, to, at, o) => Object.assign({ k: 'exit', kind: 'shaft', id, x, y, walk: false, to, at, label: 'DESCEND' }, o);
  const MAN = (id, x, y, to, at) => ({ k: 'exit', kind: 'manhole', id, x, y, walk: false, to, at, needs: { item: ['crowbar', 'flashlight'] }, deny: 'manhole', label: 'OPEN' });

  Object.assign(D.props, {
    watertower: { w: 10, h: 10 }, acunit: { w: 7, h: 5 }, antenna: { w: 5, h: 5 }, telescope: { w: 4, h: 4 }, skylight: { w: 8, h: 6 },
    chimney: { w: 4, h: 4 }, laundry: { w: 16, h: 2, solid: false }, lawnchair: { w: 5, h: 7 }, gargoyle: { w: 5, h: 5 }, dish: { w: 6, h: 6 },
    eggs: { w: 6, h: 5 }, pipeend: { w: 8, h: 5 }, valve: { w: 4, h: 3 }, turnstile: { w: 4, h: 4 }, traincar: { w: 30, h: 8 }, booth: { w: 10, h: 7 },
    mushroom: { w: 6, h: 6 }, minisun: { w: 10, h: 10 }, root: { w: 16, h: 12 }, ruinarch: { w: 18, h: 4 },
    ladderup: { w: 5, h: 4, solid: false }, shaft: { w: 6, h: 6, solid: false }, civicantenna: { w: 7, h: 7 }, cable: { w: 5, h: 4 },
  });

  // ------------------------------------------------------------------ UP HIGH: the roofs are part of the street map
  // No loading, no screens: climb a fire escape and you are standing on the roof you were looking at.
  // 'roof' makes a building's top walkable; 'deck' is a bridge you can walk over AND under; 'ramp' is stairs or a ladder.
  const RZ = 24;   // how high these roofs are (the street map's own walls are 16: that read as one squat storey, so the roofs you can climb to are a storey and a half)
  A.paint.push(
    ['ht', RZ, 0, 0, 127, 8], ['ht', RZ, 85, 16, 95, 22], ['ht', RZ, 90, 33, 110, 44], ['ht', RZ, 114, 33, 125, 40], ['ht', 0, 34, 2, 37, 8], ['ht', 0, 102, 2, 104, 8],   // (not the two alleys)
    ['roof', 0, 0, 127, 8],                                                         // the whole north side of Main St
    ['roof', 85, 16, 95, 22], ['roof', 90, 33, 110, 44], ['roof', 114, 33, 125, 40], // Third Eye Books, the Lodge, Pell Antiquities
    ['lv', RZ, 2, 1, 4, 2], ['ht', 7, 2, 1, 4, 2], ['noroof', 2, 1, 4, 2],          // the Elm Arms stairwell shed
    ['lv', RZ, 64, 1, 67, 2], ['ht', 8, 64, 1, 67, 2], ['noroof', 64, 1, 67, 2],    // the library's old book lift
    ['lv', RZ, 113, 1, 118, 3], ['ht', 18, 113, 1, 118, 3], ['noroof', 113, 1, 118, 3], // City Hall's clock housing
    ['deck', RZ, 88, 9, 89, 15, 'b'],                                               // the rope bridge over Main St
    ['deck', RZ, 92, 23, 93, 32, 'm'],                                              // the old telegraph catwalk over the canal
    ['deck', RZ, 111, 36, 113, 37, 'b'],                                            // planks: the Lodge -> Pell Antiquities
    ['ramp', 0, RZ, 14, 8, 14, 8, 'n', 'ladder'], ['ramp', 0, RZ, 94, 22, 94, 22, 'n', 'ladder'], ['ramp', 0, RZ, 107, 44, 107, 44, 'n', 'ladder'],   // fire escapes
  );
  A.objs.push(
      S('elmroof', 7.5, 4.6, 'down'), DOWN('homehatch', 7.5, 3.4, 'home', 'roofhatch'),
      // ELM ARMS: your own roof
      P('lawnchair', 10, 5.6, { read: 'roof_chair' }), P('telescope', 11.4, 3.4, { read: 'roof_scope' }), P('laundry', 6, 6.6),
      P('plant', 0.8, 7.4), P('chimney', 5.4, 1.2), P('pigeons', 1.6, 4.4), W('graffiti', 3, 2, { read: 'roof_graf1' }),
      // SUDZ 24H: the water tower (something lives behind it)
      P('watertower', 16.5, 3.2, { read: 'roof_tower' }), Ch('roofchest1', 14, 1.4, 'heartp'), P('acunit', 21, 2),
      // KWIK STOP: the back of the sign, and a cat that owns the place
      P('acunit', 25, 2.4), P('acunit', 25, 5.4), P('dish', 31, 2.2, { read: 'roof_dish' }), P('cat', 28.5, 6.4),
      // the brick arch over the alley, and MAPLE COURT: Dana's antenna
      P('antenna', 44, 3.4, { id: 'danaantenna', act: 'danaantenna', glint: { noClue: 'roof_antenna' } }), P('papers', 46.4, 5.6, { read: 'roof_dana_notes' }),
      P('chimney', 39.4, 1.4), P('plant', 49.6, 6.8), P('plant', 38.6, 6.8),
      // the GALLERIA: skylights, and a mannequin that nobody carried up here
      P('skylight', 53.5, 3.4, { read: 'roof_skylight' }), P('skylight', 57, 6.2, { read: 'roof_skylight' }), P('mannequin2', 58.6, 2.2, { read: 'roof_mannequin' }),
      // the LIBRARY: copper roof, gargoyles, the pigeon keeper
      P('gargoyle', 62.6, 7.6, { read: 'roof_gargoyle' }), P('gargoyle', 78.6, 7.6, { read: 'roof_gargoyle' }), N('wren', 'birder', 72, 4.6),
      P('pigeons', 70, 6.4), P('pigeons', 75.4, 2.8), P('chimney', 79.4, 1.2), Ch('roofchest2', 77.6, 1.6, 'coins:25'),
      // the MUSEUM: an observatory scope and the rope bridge down to Third Eye Books
      P('telescope', 96, 3.8, { read: 'roof_scope2' }), P('acunit', 84, 2.4), P('acunit', 99.4, 6.2), P('sign', 90.6, 7.6, { read: 'roof_bridge' }),
      // CITY HALL: the Civic Antenna and its drones
      P('civicantenna', 122, 4.4, { read: 'roof_civic' }), W('graffiti', 115.5, 3, { read: 'roof_clock' }), P('sign', 120, 7.4, { read: 'roof_civic_sign' }), P('relaybox', 124.6, 6.8, { id: 'roofs_relay', act: 'relay_roofs', relay: 'relay_roofs' }),
      E('drone', 110, 5), E('drone', 120, 2.5), E('drone', 125, 6),
      P('acunit', 108, 6.6), P('dish', 126, 1.6, { read: 'roof_dish' }),
      // THIRD EYE BOOKS: a rooftop crystal garden
      P('crystal', 91.4, 17.4), P('crystal', 93.2, 17.8), P('crystal', 90, 18.6), P('plant', 85.6, 17.2), P('sign', 89, 21.2, { read: 'roof_crystals' }), P('lawnchair', 86.4, 20.4),
      // the LODGE: a spirit level the size of a bus, and the plank over to Pell Antiquities
      P('biglevel', 100, 38.4, { read: 'roof_level' }), P('chimney', 93, 34.4), P('acunit', 104, 35.6), Ch('roofchest3', 97, 42.6, 'coins:40'), E('cultist', 102, 41),
      // PELL ANTIQUITIES: a pigeon loft and an old trunk
      P('pigeons', 118, 35), P('boxes', 123.4, 34.6, { read: 'roof_pell' }), Ch('roofchest4', 121.4, 38.6, 'heartp'),
      L(44, 3, 24, '#ff6ac8', { pulse: 1 }), L(122, 4, 40, '#ff4a8a', { pulse: 1 }), L(16, 3, 22, '#ffd9a0'), L(72, 5, 26, '#ffe0a0'), L(96, 18, 22, '#c46bff', { pulse: 1 }),
      Z('ra1', 0, 0, 12, 8, { zmin: 12, area: 'ELM ARMS ROOF', set: 'roofs_in' }), Z('ra2', 13, 0, 33, 8, { zmin: 12, area: 'SUDZ + KWIK STOP ROOFS', set: 'roofs_in' }), Z('ra3', 34, 0, 59, 8, { zmin: 12, area: 'MAPLE COURT ROOF', set: 'roofs_in' }),
      Z('ra4', 60, 0, 101, 8, { zmin: 12, area: 'LIBRARY + MUSEUM ROOFS' }), Z('ra5', 102, 0, 127, 8, { zmin: 12, area: 'CITY HALL ROOF' }), Z('ra6', 84, 9, 96, 22, { zmin: 12, area: 'THIRD EYE BOOKS ROOF', set: 'roofs_in' }),
      Z('ra7', 88, 23, 127, 45, { zmin: 12, area: 'OLD TOWN ROOFS', set: 'roofs_in' }),
  );

  // ------------------------------------------------------------------ -1 THE SEWERS (same streets, one floor down)
  const sewers = {
    name: 'THE SEWERS', size: [128, 50], theme: 'sewer', wallH: 9, dark: 0.74, dayDark: 0.74, outdoor: true, music: 'tense', layer: -1,
    paint: [
      ['fill', '#'],
      // the Main St trunk: two walkways and the channel
      ['n', 2, 8, 125, 9], ['~', 2, 10, 125, 12], ['n', 2, 13, 125, 14],
      ['b', 8, 10, 9, 12], ['b', 30, 10, 31, 12], ['b', 56, 10, 57, 12], ['b', 90, 10, 91, 12], ['b', 116, 10, 117, 12],
      ['n', 2, 3, 8, 7],                                  // the overflow room (west end)
      ['w', 23, 2, 32, 6], ['n', 27, 7, 28, 7],           // Sal's breakroom, under Kwik Stop
      ['n', 106, 1, 124, 6], ['n', 115, 7, 116, 7],       // the Lost & Found, under City Hall
      // south: the Outfall, the Gator Nest, the Cistern, Old Town
      ['n', 20, 15, 21, 19], ['n', 14, 20, 30, 26], ['~', 18, 23, 26, 26],
      ['n', 44, 15, 45, 17], ['n', 36, 18, 54, 26], ['~', 39, 21, 43, 24], ['~', 48, 19, 52, 21],
      ['n', 64, 15, 65, 16], ['n', 58, 17, 84, 31], ['~', 65, 21, 77, 27], ['n', 70, 23, 72, 25],
      ['n', 92, 15, 93, 35], ['n', 86, 36, 104, 46], ['~', 98, 38, 104, 40], ['n', 81, 41, 85, 41],
    ],
    objs: [
      // ladders up to the street (manholes on Main St and Old Town)
      S('elmhole', 14.4, 8.6, 'right'), UP('elmup', 13, 7.9, 'avalon', 'elmhole'),
      S('maplehole', 45.9, 8.6, 'right'), UP('mapleup', 44.5, 7.9, 'avalon', 'maplehole'),
      S('downhole', 79.4, 8.6, 'right'), UP('downup', 78, 7.9, 'avalon', 'downhole'),
      S('hallhole', 111.4, 8.6, 'right'), UP('hallup', 110, 7.9, 'avalon', 'hallhole'),
      S('oldhole', 95, 44.4, 'up'), UP('oldup', 95, 45.6, 'avalon', 'oldhole'),
      // the way into the Undercity's bootlegger tunnels
      S('fromunder', 82.6, 41.4, 'right'), X('underdoor', 81, 41, 'under', 'fromsewers'),
      // and down to the metro
      S('cisternshaft', 81, 28.4, 'up'), DOWN('cisterndown', 81, 29.6, 'metro', 'civicup'),
      S('oldshaft', 88.6, 44.6, 'right'), DOWN('olddown', 87.4, 44.6, 'metro', 'signalup'),
      // the trunk
      W('graffiti', 18, 7, { read: 'sew_graf1' }), W('graffiti', 64, 7, { read: 'sew_graf2' }), W('sign2', 100, 7, { read: 'sew_sign' }), W('notice', 36, 7, { read: 'sew_notice' }),
      P('pipeend', 50, 8.5), P('pipeend', 86, 8.5), P('valve', 70, 13.8, { read: 'sew_valve' }),
      P('cable', 120, 13.2, { id: 'sewcable', act: 'sewcable', glint: { noClue: 'sewer_cable' } }),
      E('rat', 24, 13.5), E('rat', 60, 8.6), E('rat', 98, 13.5), E('rat', 112, 8.6),
      // the overflow room
      P('crate', 3.4, 4), P('crate', 4.6, 4), P('barrel', 7, 6), Ch('sewchest1', 3.4, 6.4, 'coins:20'),
      // Sal's breakroom
      N('sal', 'fisher', 29.5, 4.4), P('table2', 26, 4.4), P('radio', 24.2, 2.8), P('cot', 31.4, 3.2), P('cabinet', 25.6, 2.4, { read: 'sew_roster' }), L(28, 4, 26, '#ffd9a0', { flicker: 1 }),
      // the Lost & Found: everything anyone ever dropped down a drain
      P('boxes', 108, 2.4, { read: 'sew_lost1' }), P('boxes', 111, 2.4, { read: 'sew_lost2' }), P('sacks', 114, 4.6), P('boxes', 120, 2.4, { read: 'sew_lost3' }), P('crate', 122.6, 5),
      Ch('sewchest2', 123.4, 2.4, 'heartp'), Ch('sewchest3', 106.6, 5.2, 'coins:30'), L(115, 3, 30, '#ffe0a0'),
      // the Outfall: the canal pours in through a grate the size of a garage
      W('mudwindow', 22, 19, { read: 'sew_outfall' }), P('barrel', 15.6, 21), P('pipeend', 28.4, 21), E('gator', 22, 21.6),
      // the Gator Nest
      P('eggs', 46, 24.4, { read: 'sew_eggs' }), P('eggs', 37.8, 19.2, { read: 'sew_eggs' }), W('sign2', 40, 17, { read: 'sew_gatorsign' }),
      E('gator', 41, 19.2), E('gator', 50, 24), Ch('sewchest4', 53, 25, 'coins:35'),
      // the Cistern: pillars, a pool, and a relay on the island in the middle (swim)
      P('pillar', 60.5, 19), P('pillar', 60.5, 25), P('pillar', 82, 19), P('pillar', 82, 25), P('pillar', 66, 29.4), P('pillar', 76, 29.4), P('pillar', 66, 18.6), P('pillar', 76, 18.6),
      P('relaybox', 71, 23.6, { id: 'sewers_relay', act: 'relay_sewers', relay: 'relay_sewers' }), W('sign2', 62, 16, { read: 'sew_cistern' }),
      E('gator', 62, 22), E('gator', 80, 23), E('rat', 70, 30),
      L(71, 24, 36, '#ff6ac8', { pulse: 1 }), L(61, 18, 20, '#9fffb0'), L(83, 30, 18, '#ffe0a0'),
      // Old Town junction
      W('graffiti', 90, 35, { read: 'sew_graf3' }), P('valve', 102, 36.8, { read: 'sew_valve2' }), P('crate', 103, 44.4), E('rat', 96, 41), E('gator', 100, 43.6),
      L(95, 44, 20, '#ffe0a0', { flicker: 1 }), L(13, 9, 16, '#9fb8ff'), L(44.5, 9, 16, '#9fb8ff'), L(78, 9, 16, '#9fb8ff'), L(110, 9, 16, '#9fb8ff'),
      Z('sz0', 0, 0, 127, 49, { set: 'sewers_in' }),
      Z('sa1', 2, 8, 125, 14, { area: 'THE MAIN ST TRUNK' }), Z('sa2', 23, 2, 32, 6, { area: 'SAL\'S BREAKROOM' }), Z('sa3', 106, 1, 124, 6, { area: 'THE LOST & FOUND' }),
      Z('sa4', 14, 20, 30, 26, { area: 'THE OUTFALL' }), Z('sa5', 36, 18, 54, 26, { area: 'THE GATOR NEST' }), Z('sa6', 58, 17, 84, 31, { area: 'THE CISTERN' }), Z('sa7', 86, 36, 104, 46, { area: 'OLD TOWN JUNCTION' }),
    ],
  };

  // ------------------------------------------------------------------ -2 THE OLD METRO (the Avalon Pneumatic Railway, 1912)
  const TRACK = 25;                                   // the trains run along the seam between rows 24 and 25
  const metro = {
    name: 'THE OLD METRO', size: [128, 50], theme: 'metro', wallH: 10, dark: 0.8, dayDark: 0.8, outdoor: true, music: 'tense', layer: -2, rails: [TRACK * 8, 29 * 8],
    paint: [
      ['fill', '#'],
      ['q', 1, 23, 126, 26], ['n', 2, 22, 125, 22],                         // the line, and a service ledge along it
      ['t', 6, 17, 26, 21],                                                 // ELM (north platform)
      ['n', 20, 11, 21, 16], ['z', 20, 9, 21, 10], ['n', 22, 12, 23, 13],   // ...its old street stairs, and the gate lever
      ['q', 58, 27, 84, 30],                                                // a siding with a carriage from opening day
      ['t', 64, 16, 92, 21],                                                // CIVIC CENTER (north platform)
      ['t', 86, 27, 106, 31], ['n', 96, 32, 97, 40], ['n', 86, 41, 104, 46], // OLD TOWN (south platform), the service tunnel, the signal room
      ['d', 108, 15, 126, 21], ['d', 112, 27, 124, 33],                     // THE COLLAPSE: the tunnel breaks into a cave
    ],
    objs: [
      // ways up and down
      S('civicup', 81, 18.4, 'down'), UP('civicladder', 81, 17.2, 'sewers', 'cisternshaft'),
      S('signalup', 88.6, 44.4, 'right'), UP('signalladder', 87.4, 43.4, 'sewers', 'oldshaft'),
      S('elmstairs', 20.5, 11.6, 'down'), X('elmout', 20, 9, 'avalon', 'metroentrance', { tw: 2, needs: { flag: 'metro_open' }, deny: 'metrobarred' }),
      P('lever', 22.8, 12.3, { id: 'metrolever', act: 'metrolever', glint: { not: 'metro_open' } }),
      S('collapse', 118, 30.4, 'up'), DOWN('hollowdown', 118, 31.6, 'hollow', 'top'),
      // the trains (they run west to east, on schedule, with nobody driving)
      { k: 'trap', id: 'train', x: 1, y: TRACK - 0.5, dir: [1, 0], speed: 150, r: 7, every: 11, phase: 6, life: 7.4, kind: 'train', burst: 4, gap: 0.15, warn: 2.2 },
      // ELM
      W('sign2', 12, 16, { read: 'met_elm' }), P('bench', 10, 18.4), P('bench', 16, 18.4), P('turnstile', 20.5, 15.6), P('turnstile', 23, 17.6), W('poster', 8, 16, { read: 'met_poster1' }),
      Ch('metchest1', 25, 18.2, 'coins:25'), E('mole', 14, 20.4),
      // CIVIC CENTER: the ticket booth hides a relay; the station master never left
      W('sign2', 78, 15, { read: 'met_civic' }), P('booth', 72, 17.6, { read: 'met_booth' }), P('relaybox', 68.4, 17.4, { id: 'metro_relay', act: 'relay_metro', relay: 'relay_metro' }),
      N('pip', 'mailman', 76, 19.6), P('bench', 85, 18.6), P('bench', 89, 18.6), W('poster', 66, 15, { read: 'met_poster2' }), W('notice', 88, 15, { read: 'met_timetable' }),
      P('traincar', 71, 28.4, { read: 'met_car' }),
      // OLD TOWN + the signal room
      P('sign', 95, 30.6, { read: 'met_old' }), P('bench', 90, 29.4), P('bench', 102, 29.4), E('mole', 100, 30), E('rat', 92, 30),
      P('server', 92, 42.4, { read: 'met_signals' }), P('panel', 100, 41.6, { read: 'met_signals' }), Ch('metchest2', 103, 45.4, 'heartp'), E('mole', 96, 44),
      // the tunnels between stations
      E('mole', 44, 22.4), E('rat', 34, 22.4), E('mole', 58, 22.4), E('rat', 104, 22.4),
      W('graffiti', 40, 21, { read: 'met_graf1' }), W('graffiti', 100, 21, { read: 'met_graf2' }),
      // THE COLLAPSE
      P('stone', 112, 17), P('stone', 120, 19.6), P('crystal', 124, 17.4), E('mole', 116, 18), P('sign', 121.5, 28.4, { read: 'met_collapse' }),
      L(16, 18, 30, '#ffd9a0', { flicker: 1 }), L(78, 18, 40, '#ffe0a0', { flicker: 1 }), L(68, 17, 22, '#ff6ac8', { pulse: 1 }), L(96, 29, 30, '#ffd9a0', { flicker: 1 }),
      L(118, 31, 30, '#7ef0ff', { pulse: 1 }), L(96, 43, 22, '#ff5a5a', { flicker: 1 }),
      Z('mz0', 0, 0, 127, 49, { set: 'metro_in' }),
      Z('ma1', 6, 9, 26, 21, { area: 'ELM STATION' }), Z('ma2', 64, 15, 92, 21, { area: 'CIVIC CENTER STATION' }), Z('ma3', 86, 27, 106, 46, { area: 'OLD TOWN STATION' }),
      Z('ma4', 108, 15, 126, 33, { area: 'THE COLLAPSE' }), Z('ma5', 27, 22, 63, 26, { area: 'THE TUNNEL' }),
    ],
  };

  // ------------------------------------------------------------------ -3 THE HOLLOW (a cave so big it has its own sun)
  const hollow = {
    name: 'THE HOLLOW', size: [96, 64], theme: 'hollow', wallH: 12, dark: 0.42, dayDark: 0.42, outdoor: true, music: 'tense', layer: -3,
    paint: [
      ['fill', '#'],
      ['d', 8, 3, 18, 8], ['d', 14, 9, 16, 14],                             // the rope ledge and the path down
      [',', 6, 15, 88, 58], ['#', 6, 15, 12, 20], ['#', 80, 15, 88, 18], ['#', 6, 52, 10, 58], ['#', 84, 50, 88, 58],
      ['d', 14, 15, 16, 22], ['d', 16, 22, 30, 23], ['d', 60, 20, 78, 21], ['d', 70, 44, 82, 45],
      ['~', 30, 26, 66, 48], ['~', 26, 30, 29, 44], ['~', 67, 30, 70, 44], ['~', 34, 24, 62, 25], ['~', 34, 49, 62, 50],
      ['y', 44, 33, 52, 41], ['y', 46, 32, 50, 32], ['y', 46, 42, 50, 42],  // the island under the little sun
      ['d', 74, 22, 86, 30],                                                // the Root
      ['d', 14, 46, 30, 56],                                                // the Innerhaven ruins
    ],
    objs: [
      S('top', 13, 5.6, 'down'), UP('ropeup', 13, 4.2, 'metro', 'collapse'),
      W('sign2', 16, 2, { read: 'hol_rope' }),
      // the little sun over the lake (swim out to it)
      P('minisun', 48, 36.6, { read: 'hol_sun' }), N('surveyor', 'ranger', 50.6, 39.4),
      // the Root: where the HUM's cable ends
      P('root', 80, 24.6, { read: 'hol_root' }), P('relaybox', 77, 28.6, { id: 'hollow_relay', act: 'relay_root', relay: 'relay_root' }),
      // the Innerhaven ruins (closed for the season)
      P('ruinarch', 22, 47.4, { read: 'hol_arch' }), P('pillar', 16, 50), P('pillar', 28, 50), P('pillar', 16, 54.4), P('pillar', 28, 54.4), P('stone', 21, 53),
      Ch('holchest1', 22, 55, 'heartp'), Ch('holchest2', 84, 29, 'coins:50'),
      // mushrooms, crystals and the things that live down here
      P('mushroom', 20, 30), P('mushroom', 24, 40), P('mushroom', 72, 50), P('mushroom', 62, 18.6), P('mushroom', 36, 54), P('mushroom', 78, 38),
      P('crystal', 10, 26), P('crystal', 11, 44), P('crystal', 86, 34), P('crystal', 58, 55), P('crystal', 40, 18.4),
      E('crab', 20, 26), E('crab', 74, 48), E('crab', 40, 54), E('mole', 66, 18.4), E('mole', 22, 44), E('crab', 84, 40),
      L(48, 35, 120, '#ffd27a'), L(48, 35, 40, '#fff2c0'), L(80, 25, 40, '#ff6ac8', { pulse: 1 }), L(22, 50, 30, '#7ef0ff', { pulse: 1 }), L(13, 5, 24, '#ffd9a0'),
      Z('hz0', 0, 0, 95, 63, { set: 'hollow_in' }),
      Z('ha1', 30, 24, 66, 50, { area: 'THE INNER LAKE' }), Z('ha2', 74, 20, 88, 30, { area: 'THE ROOT' }), Z('ha3', 14, 44, 30, 58, { area: 'INNERHAVEN (CLOSED)' }),
    ],
  };

  Object.assign(D.maps, { sewers, metro, hollow });
  A.layer = 0; D.maps.under.layer = -1;

  // ------------------------------------------------------------------ the street side: fire escapes, manholes, the old metro entrance
  A.objs.push(
    W('ladder', 14, 8), W('ladder', 94, 22), W('ladder', 107, 44),                 // fire escapes: just walk up them
    MAN('elmhole', 13, 12, 'sewers', 'elmhole'), S('elmhole', 13, 13.2, 'down'),
    MAN('maplehole', 44.5, 12.4, 'sewers', 'maplehole'), S('maplehole', 44.5, 13.4, 'down'),
    MAN('downhole', 78, 12, 'sewers', 'downhole'), S('downhole', 78, 13.2, 'down'),
    MAN('hallhole', 110, 12, 'sewers', 'hallhole'), S('hallhole', 110, 13.2, 'down'),
    MAN('oldhole', 95, 47, 'sewers', 'oldhole'), S('oldhole', 95, 48.2, 'down'),
    { k: 'exit', kind: 'stairsdown', id: 'metroentrance', x: 21, y: 18, walk: false, to: 'metro', at: 'elmstairs', needs: { flag: 'metro_open' }, deny: 'metrosealed', label: 'DESCEND' },
    S('metroentrance', 21, 19.6, 'down'), P('sign', 22.8, 17.4, { read: 'met_street' }),
  );
  // your apartment has a hatch to the roof
  D.maps.home.objs.push(W('ladder', 9.5, 6, { k: 'exit', id: 'roofhatch', walk: false, to: 'avalon', at: 'elmroof', label: 'CLIMB', needs: { item: 'bat' }, deny: 'roofhatchdeny' }), S('roofhatch', 9.9, 7.5, 'down'));
  // the bootlegger tunnels run into the sewers
  D.maps.under.paint.push(['n', 63, 33, 64, 33]);
  D.maps.under.objs.push(S('fromsewers', 61.6, 33.5, 'left'), X('sewerdoor', 64, 33, 'sewers', 'fromunder'), W('sign2', 53, 29, { read: 'sew_undersign' }));

  // ------------------------------------------------------------------ foes
  Object.assign(root.CONFIG.foes, {
    gator: { name: 'SEWER GATOR', ai: 'brawler', hp: 5, r: 2.6, speed: 22, sight: 64, reach: 11, windup: 0.5, lunge: 110, lungeT: 0.2, dmg: 1, recover: 0.7, cd: [0.5, 1.1], weight: 2, coins: [2, 4] },
    mole: { name: 'TUNNEL MOLE', ai: 'brawler', hp: 3, r: 2.2, speed: 28, sight: 70, reach: 8, windup: 0.36, lunge: 92, lungeT: 0.17, dmg: 1, recover: 0.5, cd: [0.3, 0.8], weight: 1, coins: [1, 3] },
  });

  // ------------------------------------------------------------------ story: the HUM goes up and down
  Object.assign(D.clues, {
    roof_antenna: { kind: 'file', title: "DANA'S ROOFTOP ANTENNA", text: 'A homemade antenna on the Maple Court roof, and her log: "HUM strongest from the Civic Antenna, straight UP. And from the drains, straight DOWN. The tower is not the top. It is the middle."', img: 'notes' },
    sewer_cable: { kind: 'statement', title: 'THE CABLE IN THE SEWER', text: 'A cable as thick as a tree trunk runs under City Hall, tagged "1983 - DO NOT TRACE". It does not go to the tower. It goes down.', img: 'grate' },
    metro_timetable: { kind: 'doc', title: 'THE 1912 TIMETABLE', text: '"AVALON PNEUMATIC RAILWAY. ONE LINE. ALL STOPS. LAST STOP: THE INNER LAKE (BY APPOINTMENT)."', img: 'stub' },
    survey_map: { kind: 'coords', title: 'THE SURVEYOR\'S MAP', text: 'A 1912 survey of "THE HOLLOW BENEATH AVALON": a lake, an island, and in the middle, "WORK LAMP (LEFT ON)".', img: 'map' },
  });
  Object.assign(D.hyps, {
    h_root: { a: 'roof_antenna', b: 'sewer_cable', title: 'THE HUM HAS A ROOT', text: 'The Civic Antenna sends it up, the sewer cable carries it down, and the tower only sits in the middle. Whatever feeds the HUM is under the metro.', do: { set: 'know_root', obs: 2 } },
    h_sun: { a: 'metro_timetable', b: 'survey_map', debunk: true, title: 'DEBUNKED: THE INNER SUN', text: 'The "sun" in the Hollow is a 1912 work lamp wrapped in glowing moss. The surveyor forgot to switch it off. The earth is not hollow. One cave is.', do: { set: 'sun_debunked', obs: -4 } },
  });

  const relay = (id, lines, need) => {
    D.scripts['relay_' + id] = [{ if: { flag: 'relay_' + id }, say: ['Unplugged. It is quiet here now.'] }].concat(need || []).concat([{ say: lines, do: { give: 'node', set: 'relay_' + id } }]);
  };
  relay('roofs', ['Bolted to the foot of the Civic Antenna: a relay, painted the same grey as the sky so nobody would look twice.', 'You pull the core. Every TV on Main St goes quiet for a second, then plays the weather.']);
  relay('sewers', ['On the island in the Cistern: a relay in a box marked "GATOR FOOD - DO NOT OPEN". The gator rumor was a fence.', 'You pull the core. The water stops humming. The gators look relieved.']);
  relay('metro', ['Behind the ticket booth: a relay, wired into the station clock. Every train that "runs on schedule" was running on the HUM.', 'You pull the core. Somewhere down the tunnel, the train sounds its horn, once, like it means it.']);
  relay('root', ['Where the cable meets the rock: the first relay. A brass plate: "AVALON HOLDINGS - UNIT 1 - 1983". The Board did not invent the HUM. They found the cable and put a meter on it.', 'You pull the core. Up above, five layers of city go a little bit quieter.'],
    [{ if: { not: 'know_root' }, say: ['A tangle of cables as thick as tree trunks, all feeding into the rock. Thousands of them. Which one is the HUM?', 'You need to know what you\'re looking for. Dana\'s antenna, and the cable in the sewer: put them together on your board.'] }]);

  Object.assign(D.scripts, {
    danaantenna: [{ if: { clue: 'roof_antenna' }, say: ['Dana\'s antenna, still pointed at City Hall.'] }, { say: ['A homemade antenna, built from a coat hanger and a cake tin. Dana\'s handwriting on the base: "PROPERTY OF D. VOX. DO NOT ADJUST."', 'Taped to the mast: a log of readings. The HUM is strongest straight up from City Hall... and straight down.'], do: { clue: 'roof_antenna' } }],
    sewcable: [{ if: { clue: 'sewer_cable' }, say: ['The cable. It hums under your hand.'] }, { say: ['A cable as thick as a tree trunk runs along the ceiling, out of the dark under City Hall.', 'A tag every ten feet: "1983 - DO NOT TRACE". It doesn\'t go to the tower. It turns, and goes down through the floor.'], do: { clue: 'sewer_cable' } }],
    metrolever: [{ if: { flag: 'metro_open' }, say: ['The gate to the street is open. A shortcut, for anyone brave enough to use a staircase.'] }, { say: ['A big brass lever: "STREET GATE". It hasn\'t moved since 1912.', '*CLUNK*. Daylight leaks down the stairs. The old Elm Park entrance is open.'], do: { set: 'metro_open' } }],
    metrobarred: [{ say: ['A gate across the stairs, barred from this side. A brass lever next to it says "STREET GATE".'] }],
    metrosealed: [{ say: ['A bricked-up staircase with a tile sign: "AVALON PNEUMATIC RAILWAY - ELM PARK".', 'Wind breathes up through the bricks. Somebody would have to open it from below.'] }],
    roofhatchdeny: [{ say: ['A hatch to the roof. You haven\'t been up there since the van started parking outside.', 'Not unarmed. Not tonight.'] }],
    wren: [
      { if: { not: 'met_wren' }, who: 'OLD WREN', say: ['Mind the pigeons. They\'re working.', 'I keep the lofts on four roofs. You can walk this whole block without touching the street: over the alley arch, down the rope bridge to the bookshop, along the old telegraph catwalk to Old Town.', 'Nobody looks up. That\'s the whole trick of a city.'], do: { set: 'met_wren' } },
      { if: { not: 'relay_roofs' }, who: 'OLD WREN', say: ['The pigeons won\'t fly over City Hall. They go the long way round. Something on that roof buzzes in their teeth.', 'Birds don\'t have teeth. That\'s how bad it is.'] },
      { who: 'OLD WREN', say: ['The birds fly straight over City Hall now. Thank you, I think.'] },
    ],
    sal: [
      { if: { not: 'met_sal' }, who: 'SAL', say: ['Sal. Sewer inspector, thirty-one years. Don\'t touch the water, don\'t feed the gators, don\'t sign anything down here.', 'Gators? Sure. Twelve of them. Albino. They\'re fine. They\'re unionized.', 'The big pool under the plaza, though... the gators won\'t sleep near it. Says something.'], do: { set: 'met_sal' } },
      { if: { not: 'relay_sewers' }, who: 'SAL', say: ['The Cistern pool hums. Thirty-one years and I never swam out to look. You go ahead. I\'ll fill out the form.'] },
      { if: { not: 'metro_in' }, who: 'SAL', say: ['There\'s a shaft in the Cistern that goes down to the old metro. 1912. Nobody\'s ridden it since. Except, you know. The train.'] },
      { who: 'SAL', say: ['You went DOWN? Below the metro? I\'m writing that in the log as "a strong breeze".'] },
    ],
    pip: [
      { if: { not: 'met_pip' }, who: 'MR. PIP', say: ['Tickets, please! Ah, never mind. The 11:40 is always on time. It has never once been late. It has never once stopped.', 'Mind the gap. And the rails. And the 11:40.', 'You can walk the service ledge between the stations. The 11:40 does not use the ledge. Usually.'], do: { set: 'met_pip' } },
      { if: { not: 'metro_open' }, who: 'MR. PIP', say: ['The Elm Park stairs? Barred since opening day. The lever is at the top of the steps, west end. Nobody\'s pulled it. Nobody\'s asked.'] },
      { if: { not: 'hollow_in' }, who: 'MR. PIP', say: ['The line ends at the Collapse, east end. Past it, the timetable says "the Inner Lake, by appointment". I have never had an appointment.'] },
      { who: 'MR. PIP', say: ['You saw the Inner Lake? Was the lamp still on? I always wondered who pays for that.'] },
    ],
    surveyor: [
      { if: { not: 'met_surveyor' }, who: 'THE SURVEYOR', say: ['A visitor! I\'m surveying the Hollow for the railway. Started in 1912. Or last Tuesday. Down here it\'s hard to say.', 'Here: my map. Lake, island, work lamp. I left the lamp on. The moss grew on it. Now people call it a sun.', 'Don\'t tell the moss.'], do: { set: 'met_surveyor', clue: 'survey_map' } },
      { if: { not: 'relay_root' }, who: 'THE SURVEYOR', say: ['The big cables on the east shore? They came down in 1983, all at once, like roots. Someone up there wanted something from down here.'] },
      { who: 'THE SURVEYOR', say: ['The cables went quiet. The moss is glowing brighter. I think it was listening, too.'] },
    ],
  });
  D.scripts.librarian && D.scripts.librarian.unshift({ if: { flag: 'roofs_in', not: 'ferris_roof' }, who: 'MS. FERRIS', say: ['You were on our ROOF? Old Wren\'s pigeons have been reporting a "large pigeon" all week.', 'That was you, wasn\'t it.'], do: { set: 'ferris_roof' } });

  Object.assign(D.reads, {
    roof_chair: { style: 'note', title: 'YOUR LAWN CHAIR', pages: ['Your lawn chair, still on the roof from the summer you were going to "get into stargazing".', 'From here you can see the whole north side of Main St, and the WAVE 9 tower blinking red over the canal.'] },
    roof_scope: { style: 'note', title: 'YOUR TELESCOPE', pages: ['Pointed at the WAVE 9 tower. You don\'t remember pointing it there.', 'Through it, the tower\'s red light blinks in groups of three. Then nine. Then three.'], think: ['', 'It\'s an aircraft warning light.', 'Three. Nine. Three. 3:39? 3:33 plus six? WHAT IS SIX?'] },
    roof_tower: { style: 'plaque', title: 'WATER TOWER', pages: ['"SUDZ 24H - WE NEVER CLOSE". The tank sloshes, even though the wind is still.', 'Behind it, someone has wedged a little chest between the legs.'] },
    roof_dish: { style: 'sign', title: 'SATELLITE DISH', pages: ['Pointed at nothing. A label: "THIS DISH RECEIVES 900 CHANNELS. ALL OF THEM ARE WEATHER."'] },
    roof_graf1: { style: 'graffiti', title: 'ROOF GRAFFITI', pages: ['"THE STREETS ARE FOR PEOPLE WHO LOOK DOWN"', 'Under it, smaller: "and the roofs are for people who look up. and the sewers are for people who dropped their keys"'] },
    roof_dana_notes: { style: 'note', title: "DANA'S READINGS", pages: ['A clipboard in a plastic bag. Dana\'s handwriting:', '"Tues: HUM 4. Weds: HUM 5. Strongest: due east (City Hall), straight up the Civic Antenna. 2nd strongest: STRAIGHT DOWN. Through the roof. Through the building. Through the street."', '"If it goes up AND down, the tower isn\'t the top. It\'s the middle."'] },
    roof_skylight: { style: 'note', title: 'GALLERIA SKYLIGHT', pages: ['You look down into the dark mall. Three floors of nothing.', 'On the ground floor, every mannequin is looking up at you.'], think: ['They were already facing that way.', 'They were already facing that way. Right?', 'THEY TURNED.'] },
    roof_mannequin: { style: 'note', title: 'A MANNEQUIN', pages: ['A mannequin, on the roof, facing Main St. Nobody carried it up here. The mall security log says so, twice.'] },
    roof_gargoyle: { style: 'plaque', title: 'GARGOYLE', pages: ['A stone gargoyle reading a stone book. The title, carved on the spine: "PLEASE RETURN BY 1911".'] },
    roof_scope2: { style: 'plaque', title: 'THE MUSEUM OBSERVATORY', pages: ['"DONATED 1931 BY THE FOUNDER, FOR THE STUDY OF THE STARS AND THE NEIGHBORS."', 'It is pointed down at City Hall.'] },
    roof_bridge: { style: 'sign', title: 'ROPE BRIDGE', pages: ['"PIGEON KEEPERS ONLY. MAXIMUM LOAD: ONE (1) PIGEON KEEPER."'] },
    roof_civic: { style: 'plaque', title: 'THE CIVIC ANTENNA', pages: ['A lattice mast taller than the clock housing, humming in a key you feel in your fillings.', 'A plate at the base: "CIVIC EMERGENCY BROADCAST ANTENNA. INSTALLED 1983. EMERGENCIES TO DATE: 0. BROADCASTS TO DATE: CONTINUOUS."'] },
    roof_clock: { style: 'graffiti', title: 'ON THE CLOCK HOUSING', pages: ['Chalk, in Dana\'s tiny furious handwriting: "IT\'S NOT THE CLOCK. IT\'S THE MAST."', 'And under it, an arrow pointing straight down.'] },
    roof_civic_sign: { style: 'sign', title: 'SIGN', pages: ['"AUTHORIZED PERSONNEL ONLY. DRONES ON PATROL. DRONES ALSO AUTHORIZED."'] },
    roof_crystals: { style: 'sign', title: 'THE ASTRAL GARDEN', pages: ['"Ophelia\'s rooftop crystal garden. The crystals charge in moonlight. Please do not charge your phone on them."'] },
    roof_level: { style: 'plaque', title: 'THE GREAT ROOF LEVEL', pages: ['A spirit level the size of a bus, bolted to the Lodge roof. The bubble is dead center.', 'The roof is not level. The level is level. The Lodge considers this a victory.'] },
    roof_pell: { style: 'note', title: 'BOXES', pages: ['Forged maps of Old Avalon, rolled up and rained on. Pell kept a few on the roof "to age them".', 'They have aged.'] },
    sew_graf1: { style: 'graffiti', title: 'SEWER GRAFFITI', pages: ['"GATORS ARE REAL. THEY ARE ALSO NICE. PLEASE STOP SENDING US YOUR GOLDFISH"'] },
    sew_graf2: { style: 'graffiti', title: 'SEWER GRAFFITI', pages: ['An arrow pointing down the trunk: "PLAZA POOL - DONT SWIM - IT HUMS"'] },
    sew_graf3: { style: 'graffiti', title: 'SEWER GRAFFITI', pages: ['"THE TRAIN STILL RUNS" and, in a different hand, "ON TIME"'] },
    sew_sign: { style: 'sign', title: 'SIGN', pages: ['"CITY OF NEW AVALON - STORM DRAIN 9. LOST & FOUND: NORTH, UNDER CITY HALL."'] },
    sew_notice: { style: 'paper', title: 'NOTICE', pages: ['"SEWER WORKERS: DO NOT FEED THE GATORS. THE GATORS HAVE A DIET PLAN. IT IS ON FILE."'] },
    sew_valve: { style: 'plaque', title: 'VALVE', pages: ['A big red valve: "MAIN ST FLOW". You turn it a little. Somewhere above, a fountain does a trick.'] },
    sew_valve2: { style: 'plaque', title: 'VALVE', pages: ['"OLD TOWN FLOW - DO NOT TOUCH (1924)". Someone has written "or else" underneath. In 1924.'] },
    sew_roster: { style: 'paper', title: 'SAL\'S ROSTER', pages: ['"GATOR HEADCOUNT: 12. ALBINO: 12. UNION REP: GARY (THE BIG ONE)."', '"HUM LEVEL AT THE CISTERN: HIGH. REPORTED: 31 TIMES. ANSWERED: 0 TIMES."'] },
    sew_lost1: { style: 'note', title: 'LOST & FOUND', pages: ['Eleven thousand single gloves, sorted by hand. Left gloves only.'] },
    sew_lost2: { style: 'note', title: 'LOST & FOUND', pages: ['Car keys, wedding rings, a trumpet, a full set of dentures labeled "DAD", and a goldfish bowl with a note: "HE GOT OUT".'] },
    sew_lost3: { style: 'note', title: 'LOST & FOUND', pages: ['A laptop in a sealed bag, tagged "FOUND IN DRAIN 4". The sticker on the lid: PELL ANTIQUITIES.', 'Somebody already turned it in. The city kept the bag.'] },
    sew_outfall: { style: 'note', title: 'THE OUTFALL', pages: ['A grate the size of a garage door. Through the bars, the canal, and the lights of the WAVE 9 compound upside-down in the water.'] },
    sew_eggs: { style: 'note', title: 'A NEST', pages: ['Eggs. Very large, very white, very warm.', 'A tiny sign stuck in the middle: "PLEASE DO NOT PHOTOGRAPH THE BABIES. - GARY"'] },
    sew_gatorsign: { style: 'sign', title: 'SIGN', pages: ['"GATOR NEST. QUIET PLEASE. MEMBERS OF LOCAL 12."'] },
    sew_cistern: { style: 'sign', title: 'THE CISTERN', pages: ['"PLAZA CISTERN, 1924. CAPACITY: TWO MILLION GALLONS. SWIMMING: NOT PERMITTED. HUMMING: NOT EXPLAINED."'] },
    sew_undersign: { style: 'sign', title: 'SIGN', pages: ['A painted arrow, older than the bakery: "TO THE STORM DRAINS". Someone has added: "and the gators".'] },
    met_street: { style: 'sign', title: 'AN OLD TILE SIGN', pages: ['"AVALON PNEUMATIC RAILWAY - ELM PARK STATION - OPENED 1912".', 'Someone has added a sticker: "CLOSED 1912".'] },
    met_elm: { style: 'sign', title: 'ELM PARK', pages: ['Tile letters on the wall: "ELM PARK". The tiles are perfect. Nobody ever leaned on them.'] },
    met_civic: { style: 'sign', title: 'CIVIC CENTER', pages: ['"CIVIC CENTER - CHANGE HERE FOR NOTHING".'] },
    met_old: { style: 'sign', title: 'OLD TOWN', pages: ['"OLD TOWN - ALIGHT HERE FOR THE SIGNAL ROOM (STAFF)".'] },
    met_poster1: { style: 'poster', title: 'POSTER, 1912', pages: ['"RIDE THE FUTURE! Avalon to Avalon in under four minutes! Powered by the AIR ITSELF!"', 'In small print: "the air is not included".'] },
    met_poster2: { style: 'poster', title: 'POSTER, 1983', pages: ['A much newer poster, pasted over the old one: "THIS STATION IS CLOSED. THERE IS NO TRAIN. PLEASE DO NOT LISTEN FOR THE TRAIN."'] },
    met_timetable: { style: 'paper', title: 'TIMETABLE', pages: ['"AVALON PNEUMATIC RAILWAY. ONE LINE. ALL STOPS. 11:40 DAILY."', '"LAST STOP: THE INNER LAKE (BY APPOINTMENT)."'], do: { clue: 'metro_timetable' } },
    met_booth: { style: 'note', title: 'TICKET BOOTH', pages: ['A brass ticket machine, still warm. The clock above it reads 11:39, and has, according to the dust, for a very long time.'] },
    met_car: { style: 'note', title: 'A DERELICT CAR', pages: ['A carriage from 1912, parked on a siding. Velvet seats, brass lamps, a newspaper from opening day.', 'Headline: "RAILWAY OPENS - PASSENGERS DESCRIBE \'A PLEASANT HUM\'".'] },
    met_signals: { style: 'screen', title: 'SIGNAL BOARD', pages: ['A wall of brass lights. One of them moves along the line, west to east, every few seconds. It is labeled "11:40".', 'Next to it, a switch marked "STOP TRAIN". It has been glued in the OFF position. With a lot of glue.'] },
    met_graf1: { style: 'graffiti', title: 'TUNNEL GRAFFITI', pages: ['"WALK THE LEDGE. NEVER THE RAILS. THE 11:40 IS ALWAYS THE 11:40."'] },
    met_graf2: { style: 'graffiti', title: 'TUNNEL GRAFFITI', pages: ['"MOLES AT WORK" and a drawing of a mole in a hard hat. The mole is signing a timesheet.'] },
    met_collapse: { style: 'sign', title: 'THE COLLAPSE', pages: ['"END OF LINE". Past the sign, the tunnel just... stops being a tunnel. Rock, crystals, and a rope ladder going down into warm air.'] },
    hol_rope: { style: 'sign', title: 'A WOODEN SIGN', pages: ['"HOLLOW SURVEY, 1912. THE LAKE IS SAFE. THE LAMP IS SAFE. THE MOSS IS FRIENDLY. - THE SURVEYOR"'] },
    hol_sun: { style: 'note', title: 'THE LITTLE SUN', pages: ['A ball of light the size of a car, floating over the island. It is warm. It is humming. It is covered in moss.', 'Under the moss, if you squint: a brass cage, and a very old, very large light bulb.'] },
    hol_root: { style: 'note', title: 'THE ROOT', pages: ['Cables. Thousands of them, braided like tree roots, pouring down out of the ceiling and into the rock.', 'Every one is tagged 1983. Every one hums. One hums louder than the others.'] },
    hol_arch: { style: 'plaque', title: 'INNERHAVEN', pages: ['A stone arch with letters nobody has ever agreed on how to read. Someone has hung a wooden sign on it:', '"INNERHAVEN - CLOSED FOR THE SEASON. THE SEASON IS LONG."'] },
  });

  // ------------------------------------------------------------------ the TASKS list
  D.quests.push({ id: 'layers', title: 'THE CITY HAS FLOORS', req: { any: [{ flag: 'rescued' }, { flag: 'roofs_in' }, { flag: 'sewers_in' }] }, side: false, steps: [
    ['Get up on the rooftops.', { flag: 'roofs_in' }, 'Walk up a fire escape: the SUDZ laundromat on Main St, the back of Third Eye Books, the Lodge in Old Town. Or the hatch in your own living room.'],
    ['Find what Dana was doing on her roof.', { clue: 'roof_antenna' }, 'Maple Court\'s roof, next to Kwik Stop. Look for an antenna made of a coat hanger.'],
    ['Go down into the sewers.', { flag: 'sewers_in' }, 'The manholes on Main St and in Old Town. You need a crowbar and a light.'],
    ['Find where the HUM goes underground.', { clue: 'sewer_cable' }, 'Follow the Main St trunk east, under City Hall.'],
    ['Put the antenna and the cable together.', { hyp: 'h_root' }, 'On your evidence board.'],
    ['Find the old metro.', { flag: 'metro_in' }, 'Shafts go down from the Cistern under the plaza and from the Old Town junction.'],
    ['Reach the bottom of the city.', { flag: 'hollow_in' }, 'The metro line ends at the Collapse, at the far east end of the tunnel. Walk the ledge, not the rails.'],
    ['Pull the relay at the Root.', { flag: 'relay_root' }, 'The east shore of the Inner Lake.'],
  ].map(([text, done, hint]) => ({ text, done, hint })) });
  D.quests.push({ id: 'layers2', title: 'RELAYS ABOVE AND BELOW', side: true, req: { any: [{ flag: 'roofs_in' }, { flag: 'sewers_in' }] }, steps: [
    ['Pull the relay on the City Hall roof.', { flag: 'relay_roofs' }, 'At the foot of the Civic Antenna. Drones patrol it.'],
    ['Pull the relay in the Cistern.', { flag: 'relay_sewers' }, 'On the island in the middle of the pool under the plaza. You will have to swim.'],
    ['Pull the relay in the old metro.', { flag: 'relay_metro' }, 'Civic Center station, behind the ticket booth.'],
    ['Open the old metro to the street.', { flag: 'metro_open' }, 'The lever at the top of the Elm Park stairs, inside the metro.'],
    ['Debunk the inner sun.', { hyp: 'h_sun' }, 'The 1912 timetable (Civic Center) and the Surveyor\'s map (on the island in the Hollow).'],
  ].map(([text, done, hint]) => ({ text, done, hint })) });
  // the main quest now counts every relay in the city
  const hum = D.quests.find(q => q.id === 'hum'); let nRelays = 1; for (const id in D.maps) for (const o of D.maps[id].objs) if (o.relay) nRelays++;
  if (hum) hum.steps[2].hint = 'There are ' + nRelays + ' relays in all, from the rooftops to the bottom of the Hollow. You only need ' + D.storyNeed + '.';

  // fast travel: the stairs you have opened
  D.places.push({ id: 'metro', name: 'OLD METRO (ELM PARK)', map: 'avalon', at: 'metroentrance', req: { flag: 'metro_open' } });
})(typeof window !== 'undefined' ? window : globalThis);
