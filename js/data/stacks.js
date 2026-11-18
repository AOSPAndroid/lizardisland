// ============================================================================
// THE RABBIT HOLE: THE STACKS. New Avalon's hill district, east of Old Town, built upward because
// the city ran out of down. Five streets stacked up one hill, in the same map as everything else:
// no loading, no doors between them, just stairs, ladders, a bridge over a street, and roofs
// that are also streets. (The street map grows 64 tiles east for it.)
//
//    z 64  THE SUMMIT          the Stacks Tower, the Department of Ground Levels, a relay on the mast
//    z 48  THE HANGING GARDENS terraces, stilt houses, and the roof of Stack Housing 9 (a park)
//    z 32  THIRD STREET        the overpass crosses Second Street to the Parking Tower's roof
//    z 16  SECOND STREET       skewers, keys cut, a street that runs under a bridge
//    z  0  THE LOWER STACKS    joins Old Town; the Stilt House's roof IS Second Street's sidewalk
//
// THE 300 STEPS run straight up the east side, all the way. Everything here is made up.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, A = D.maps.avalon;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const E = (type, x, y, o) => Object.assign({ k: 'foe', type, x, y }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x, y, dir });
  const Ch = (id, x, y, give, o) => Object.assign({ k: 'chest', id, x, y, give }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const night = { if: { not: 'day' } };
  // a building: tiles, the height it stands on, its own height, and whether its roof is walkable
  const bld = (x0, y0, x1, y1, base, h, roof) => [['B', x0, y0, x1, y1], ['lv', base, x0, y0, x1, y1], ['ht', h, x0, y0, x1, y1], roof ? ['roof', x0, y0, x1, y1] : ['noroof', x0, y0, x1, y1]];
  const stairs = (x0, x1, yTop, zLow, zHigh) => ['ramp', zLow, zHigh, x0, yTop, x1, yTop + 1, 'n', 'stairs'];   // two rows, climbing north
  const ladder = (x, y, zLow, zHigh) => ['ramp', zLow, zHigh, x, y, x, y, 'n', 'ladder'];

  A.size = [192, 96];
  A.paint.push(
    // the harbor and the sea carry on east
    [',', 128, 53, 191, 75], ['o', 140, 53, 142, 75], ['y', 128, 76, 191, 80], ['~', 128, 81, 191, 95],
    // the hill: the lower road, then four streets, each 16 higher than the one in front of it
    ['o', 128, 46, 191, 52],
    [':', 130, 38, 189, 45], ['lv', 16, 130, 38, 189, 45],
    [':', 130, 29, 189, 37], ['lv', 32, 130, 29, 189, 37],
    [',', 130, 19, 189, 28], ['d', 130, 27, 189, 28], ['d', 150, 19, 151, 26], ['lv', 48, 130, 19, 189, 28],
    ['P', 130, 2, 189, 18], ['lv', 64, 130, 0, 189, 18],
    // tall towers wall the hill in on both sides; their roofs are a skywalk from the summit
    ...bld(128, 0, 129, 45, 0, 64, true), ...bld(190, 0, 191, 45, 0, 64, true), ...bld(130, 0, 189, 1, 64, 10, false),
    // THE STILT HOUSE: four floors on the lower road; its roof is Second Street's sidewalk
    ...bld(166, 44, 173, 50, 0, 16, true),
    // STACK HOUSING 9: stands on Second Street, twelve floors up; its roof is a park on the Hanging Gardens
    ...bld(140, 29, 147, 41, 16, 32, true),
    // THE PARKING TOWER: its roof is level with Third Street, and the overpass joins them over Second Street
    ...bld(174, 46, 181, 50, 0, 32, true), ['deck', 32, 176, 38, 177, 45, ':'],
    // shops and houses on each street
    ...bld(130, 38, 133, 41, 16, 14, false), ...bld(154, 38, 161, 40, 16, 14, false),
    ...bld(160, 29, 167, 33, 32, 14, false), ...bld(170, 29, 175, 33, 32, 18, false), ...bld(180, 29, 183, 32, 32, 12, false),
    ...bld(160, 19, 167, 23, 48, 12, false), ...bld(172, 19, 181, 22, 48, 10, false),
    // the summit: the Stacks Tower and the Department of Ground Levels
    ...bld(160, 3, 167, 9, 64, 32, false), ...bld(174, 4, 181, 8, 64, 12, false),
    // stairs between the streets (x 186-187 is THE 300 STEPS: one flight on every street, all in a line)
    stairs(134, 135, 46, 0, 16), stairs(186, 187, 46, 0, 16),
    stairs(150, 151, 38, 16, 32), stairs(186, 187, 38, 16, 32),
    stairs(154, 155, 29, 32, 48), stairs(186, 187, 29, 32, 48),
    stairs(136, 137, 19, 48, 64), stairs(186, 187, 19, 48, 64),
    // ladders: up Second Street's wall, up the Parking Tower, up the Hanging Gardens' wall
    ladder(162, 45, 0, 16), ladder(180, 50, 0, 32), ladder(132, 28, 32, 48),
  );
  A.facades.push(
    { x0: 128, x1: 129, y1: 45, style: 'brick', col: [120, 84, 70] },
    { x0: 190, x1: 191, y1: 45, style: 'brick', col: [110, 90, 84] },
    { x0: 130, x1: 189, y1: 1, style: 'stucco', col: [120, 128, 140] },
    { x0: 166, x1: 173, y1: 50, style: 'cabin', col: [130, 90, 56], sign: 'THE STILT HOUSE', neon: '#ffb070' },
    { x0: 140, x1: 147, y1: 41, style: 'stucco', col: [150, 160, 172], sign: 'STACK HOUSING 9', neon: '#7ef0ff' },
    { x0: 174, x1: 181, y1: 50, style: 'warehouse', col: [120, 116, 110], sign: 'PARKING (ROOF ONLY)' },
    { x0: 130, x1: 133, y1: 41, style: 'stucco', col: [170, 120, 90], sign: 'KEYS CUT', neon: '#ffd23f' },
    { x0: 154, x1: 161, y1: 40, style: 'stucco', col: [160, 70, 60], sign: 'SKEWERS · NOODLES', neon: '#ff6a4a' },
    { x0: 160, x1: 167, y1: 33, style: 'brick', col: [140, 96, 80] },
    { x0: 170, x1: 175, y1: 33, style: 'stucco', col: [110, 140, 130], sign: 'LAUNDRY', neon: '#7ef0ff' },
    { x0: 180, x1: 183, y1: 32, style: 'brick', col: [120, 100, 90] },
    { x0: 160, x1: 167, y1: 23, style: 'cabin', col: [140, 100, 62] },
    { x0: 172, x1: 181, y1: 22, style: 'cabin', col: [120, 86, 54] },
    { x0: 160, x1: 167, y1: 9, style: 'station', col: [88, 98, 118], sign: 'STACKS TOWER', neon: '#ff4a6a' },
    { x0: 174, x1: 181, y1: 8, style: 'lodge', col: [140, 70, 56], sign: 'DEPT. OF GROUND LEVELS' },
  );
  A.doors.push([169, 50], [143, 41], [177, 50], [131, 41], [157, 40], [163, 33], [172, 33], [163, 23], [176, 22], [163, 9], [177, 8]);

  A.objs.push(
    S('stacks', 133, 50.4, 'up'), W('ladder', 180, 50),
    // THE LOWER STACKS (z 0)
    P('sign', 131.4, 48.6, { read: 'stk_welcome' }), P('booth', 141.5, 47.6, { read: 'stk_lift' }), N('liftman', 'mailman', 139, 49.6),
    P('streetlamp', 146, 46.2), P('streetlamp', 158, 46.2), P('streetlamp', 184, 46.2), P('bench', 150, 50.8), P('can', 155.6, 50.4), P('can', 165, 51.6),
    P('sign', 181.6, 51.4, { read: 'stk_parking' }), Ch('stkchest1', 189.4, 51.6, 'coins:20'), E('rat', 158, 49, night),
    // SECOND STREET (z 16)
    P('stall', 137, 43.2, { read: 'stk_skewers' }), N('petra', 'baker', 139.6, 43.6), P('plant', 148.6, 43.6), P('bench', 164.4, 42.2),
    P('sign', 176.5, 41.6, { read: 'stk_underpass' }), N('tobi', 'kid', 184.4, 42.6), P('streetlamp', 152.6, 41.2), P('streetlamp', 170, 41.2),
    Ch('stkchest2', 131.2, 43.6, 'heartp'), E('suit', 158, 43.2, night), E('suit', 179, 42, night),
    P('acunit', 168, 46.6), P('laundry', 170, 48), P('sign', 172.6, 45.4, { read: 'stk_stiltroof' }),            // on the Stilt House roof
    // THIRD STREET (z 32)
    P('laundry', 135, 33.4), N('odile', 'granny', 152, 34.6), P('plant', 149, 31.6), P('sign', 172.4, 35.4, { read: 'stk_overpass' }),
    P('streetlamp', 158, 35.2), P('streetlamp', 189, 33.4), Ch('stkchest3', 188.4, 36, 'coins:30'), E('suit', 166, 35.4, night),
    P('acunit', 176, 47.4), P('sign', 178.6, 47.2, { read: 'stk_parkroof' }),                                     // on the Parking Tower roof
    // THE HANGING GARDENS (z 48)
    P('tree', 134, 24), P('tree', 145, 21.6), P('tree', 156, 24.6), P('bush', 170, 26), P('tree', 184, 23.4), P('laundry', 176, 25.2), P('plant', 159, 26),
    P('sign', 151.6, 27.4, { read: 'stk_gardens' }), P('crystal', 188, 21),
    P('acunit', 142, 31.6), P('pigeons', 145, 36), P('bench', 143.5, 38.8), Ch('stkchest4', 146.4, 40.4, 'heartp'), P('sign', 141.4, 30.6, { read: 'stk_roofpark' }),   // the roof park
    // THE SUMMIT (z 64)
    P('civicantenna', 169.6, 11, { read: 'stk_mast' }), P('relaybox', 171.6, 12.4, { id: 'stacks_relay', act: 'relay_stacks', relay: 'relay_stacks' }),
    N('groundclerk', 'clerk', 177.5, 10.4), P('sign', 134, 4.4, { read: 'stk_summit' }), P('telescope', 150, 17.2, { read: 'stk_view' }),
    P('bench', 146, 16.6), P('bench', 154, 16.6), P('plant', 158.4, 11), P('plant', 168.4, 5), E('drone', 140, 9), E('drone', 186, 12),
    P('telescope', 128.5, 30, { read: 'stk_westview' }),                                                        // on the west skywalk
    L(137, 43, 26, '#ffb070', { flicker: 1 }), L(157, 41, 24, '#ff6a4a'), L(176.5, 42, 22, '#ffe0a0'), L(152, 34, 24, '#ffd9a0'), L(172, 34, 22, '#7ef0ff'),
    L(141, 48, 24, '#ffd9a0'), L(169, 51, 26, '#ffb070', { flicker: 1 }), L(144, 39, 20, '#ffd9a0'), L(170, 12, 34, '#ff6ac8', { pulse: 1 }), L(177, 10, 26, '#ffd9a0'),
    L(164, 10, 28, '#ff4a6a', { pulse: 1 }), L(186.5, 24, 18, '#ffe0a0'), L(186.5, 44, 18, '#ffe0a0'),
    Z('stk0', 128, 46, 191, 52, { area: 'THE LOWER STACKS', zmax: 8, set: 'stacks_in' }),
    Z('stk1', 130, 38, 189, 45, { area: 'SECOND STREET', zmin: 12, zmax: 24, set: 'stk_t1' }),
    Z('stk1b', 166, 44, 173, 50, { area: 'THE STILT HOUSE ROOF', zmin: 12, zmax: 24, set: 'stk_t1' }),
    Z('stk2', 130, 29, 189, 37, { area: 'THIRD STREET', zmin: 28, zmax: 40, set: 'stk_t2' }),
    Z('stk2b', 174, 38, 181, 50, { area: 'THE OVERPASS', zmin: 28, zmax: 40, set: 'stk_t2' }),
    Z('stk3', 130, 19, 189, 28, { area: 'THE HANGING GARDENS', zmin: 44, zmax: 56, set: 'stk_t3' }),
    Z('stk3b', 140, 29, 147, 41, { area: 'THE ROOF PARK (FLOOR 12)', zmin: 44, zmax: 56, set: 'stk_t3' }),
    Z('stk4', 128, 0, 191, 18, { area: 'THE SUMMIT', zmin: 60, set: 'stk_top' }),
    Z('stk5', 128, 19, 129, 45, { area: 'THE SKYWALK', zmin: 60 }), Z('stk5b', 190, 19, 191, 45, { area: 'THE SKYWALK', zmin: 60 }),
    Z('a_harbor2', 128, 53, 191, 95, { area: 'THE HARBOR' }),
  );
  D.places.push({ id: 'stacks', name: 'THE STACKS', map: 'avalon', at: 'stacks', req: { flag: 'stacks_in' } });

  // ------------------------------------------------------------------ the people
  Object.assign(D.scripts, {
    liftman: [
      { if: { not: 'met_liftman' }, who: 'THE LIFT OPERATOR', say: ['Going up? Ha. The lift has been out of order since 1931. I operate it anyway. Somebody has to.', 'In the Stacks there is no ground floor. There are five. Every street thinks it is the ground floor. Every street is right.', 'Take the stairs. Or the ladder on the wall. Or walk onto the Stilt House roof from Second Street and wonder how you got there.'], do: { set: 'met_liftman' } },
      { if: { not: 'stk_top' }, who: 'THE LIFT OPERATOR', say: ['The 300 Steps go straight up the east side. It is three hundred and four steps. Nobody has ever said so to their face.'] },
      { who: 'THE LIFT OPERATOR', say: ['You went to the top? On FOOT? I am writing that in the lift log. Under "miracles".'] },
    ],
    petra: [
      { if: { not: 'met_petra' }, who: 'PETRA', say: ['Skewers! Grilled on Second Street, which is the first floor, which is the roof of the Stilt House, which is also a street. Don\'t think about it, eat.', 'People come up here and get lost for days. Not lost-lost. Just... on the wrong floor of the right street.'], do: { set: 'met_petra' } },
      { who: 'PETRA', say: ['The overpass? It goes OVER this street, to the roof of the Parking Tower. Cars used to park up there. Now it\'s for pigeons and people who like a view.'] },
    ],
    tobi: [
      { if: { not: 'met_tobi' }, who: 'TOBI', say: ['I\'ve run the 300 Steps three hundred times. My record is four minutes. My mum\'s record is "dinner\'s ready".', 'They go straight up, every street, all the way to the Summit. Race you. Actually, don\'t, you\'ll lose.'], do: { set: 'met_tobi' } },
      { if: { not: 'stk_top' }, who: 'TOBI', say: ['The Steps are right there. East end. Up.'] },
      { who: 'TOBI', say: ['You made it to the top! Did the Department tell you which floor is the ground? They never tell me.'] },
    ],
    odile: [
      { if: { not: 'met_odile' }, who: 'MRS. ODILE', say: ['I haven\'t been down to the ground in forty-one years, dear. Everything I need is on Third Street. The ground is overrated. It\'s where they keep the puddles.', 'My grandson says there are TUNNELS under the city. Under it! As if one city on top of another wasn\'t enough.'], do: { set: 'met_odile' } },
      { who: 'MRS. ODILE', say: ['If you see the clerk at the top, tell him I\'m still waiting on my form. Form 9: "Which Floor Am I On". Filed 1983.'] },
    ],
    groundclerk: [
      { if: { not: 'met_groundclerk' }, who: 'THE CLERK', say: ['Department of Ground Levels, how may I file you?', 'You want to know which floor is the ground? That question has been under review since 1931. The working answer is: whichever one you\'re standing on.', 'Unofficially? Every street in the Stacks was the ground floor for somebody, once. They just kept building on top of it.', 'Off the record: the mast behind me hums. We filed a complaint. The complaint was filed under "ground level". Nobody has found it since.'], do: { set: 'met_groundclerk' } },
      { if: { not: 'relay_stacks' }, who: 'THE CLERK', say: ['The mast is next to the Stacks Tower. I am legally not allowed to know what\'s in the grey box at the bottom.'] },
      { who: 'THE CLERK', say: ['The mast stopped humming. The complaint has been upgraded to "resolved". This is the first resolved file since 1931. I may cry.'] },
    ],
    relay_stacks: [
      { if: { flag: 'relay_stacks' }, say: ['Unplugged. Up here you can hear the whole city breathe.'] },
      { say: ['At the foot of the Stacks mast: a grey relay, bolted on in 1983, pointed down the hill at all five streets at once.', 'You pull the core. Somewhere below, a lift that hasn\'t moved since 1931 makes a hopeful noise.'], do: { give: 'node', set: 'relay_stacks' } },
    ],
  });

  Object.assign(D.reads, {
    stk_welcome: { style: 'sign', title: 'THE STACKS', pages: ['"WELCOME TO THE STACKS. YOU ARE ON THE GROUND FLOOR."', 'Underneath, in four different handwritings: "no you\'re not", "which one", "they all are", "go up and see".'] },
    stk_lift: { style: 'plaque', title: 'THE LIFT', pages: ['A brass lift cage with no lift in it. "OUT OF ORDER" says a sign dated 1931.', 'The floor buttons read: G, G, G, G, G.'] },
    stk_parking: { style: 'sign', title: 'PARKING TOWER', pages: ['"PARKING ON ROOF ONLY. ROOF IS ON THIRD STREET. ACCESS BY LADDER OR BY BRIDGE. NO CARS SINCE 1974."'] },
    stk_skewers: { style: 'sign', title: 'PETRA\'S SKEWERS', pages: ['"ONE PRICE, ANY FLOOR". A grill with exactly enough room for the grill.'] },
    stk_underpass: { style: 'graffiti', title: 'UNDER THE OVERPASS', pages: ['Painted on a pillar under the bridge: "THE STREET ABOVE YOU IS CALLED THIRD STREET. THE STREET YOU ARE ON IS CALLED SECOND STREET. THE STREET BELOW THAT IS CALLED... LOOK, JUST KEEP WALKING."'] },
    stk_stiltroof: { style: 'sign', title: 'SIGN', pages: ['"YOU ARE STANDING ON THE ROOF OF THE STILT HOUSE. THE STILT HOUSE WOULD LIKE YOU TO KNOW THAT."'] },
    stk_overpass: { style: 'sign', title: 'THE OVERPASS', pages: ['"OVERPASS TO THE PARKING TOWER ROOF. PEDESTRIANS, PIGEONS AND THE OCCASIONAL GOAT ONLY."'] },
    stk_parkroof: { style: 'sign', title: 'ROOF PARKING', pages: ['Painted parking spaces, faded to ghosts. In one of them, in chalk: "RESERVED FOR NOBODY. 1974-PRESENT."'] },
    stk_gardens: { style: 'sign', title: 'THE HANGING GARDENS', pages: ['"COMMUNITY GARDEN, LEVEL 48. PLEASE DO NOT WATER THE STREET BELOW."'] },
    stk_roofpark: { style: 'sign', title: 'THE ROOF PARK', pages: ['"STACK HOUSING 9 - ROOF PARK. THIS PARK IS ON THE 12TH FLOOR AND ALSO ON THE HANGING GARDENS. BOTH ADDRESSES ARE CORRECT."'] },
    stk_mast: { style: 'plaque', title: 'THE STACKS MAST', pages: ['A lattice mast on the very top of the hill, humming. A plate: "AVALON HOLDINGS - BROADCAST UNIT 9 - 1983".', 'Every street in the Stacks is in its line of sight. That was the point.'] },
    stk_summit: { style: 'sign', title: 'THE SUMMIT', pages: ['"THE SUMMIT. ALTITUDE: FIVE GROUND FLOORS."'] },
    stk_view: { style: 'note', title: 'THE VIEW', pages: ['The whole city, stacked under you: the Hanging Gardens, Third Street, Second Street, the lower road, Old Town\'s roofs, and the canal like a crack in a plate.', 'Far off over the water, the WAVE 9 tower blinks. From up here it looks small. It isn\'t.'] },
    stk_westview: { style: 'note', title: 'THE SKYWALK', pages: ['From the top of the west towers you can see straight down Main St, and the long line of rooftops you could walk all the way home on.'] },
  });

  // ------------------------------------------------------------------ the TASKS list
  D.quests.push({ id: 'stacks', title: 'THE STACKS', side: true, req: { any: [{ flag: 'stacks_in' }, { flag: 'roofs_in' }, { flag: 'rescued' }] }, steps: [
    ['Find the Stacks.', { flag: 'stacks_in' }, 'At the east end of Old Town, the city turns into a hill and keeps going up.'],
    ['Get up to Second Street.', { flag: 'stk_t1' }, 'The stairs at the west end, the ladder on the wall, or the 300 Steps at the east end.'],
    ['Get up to Third Street.', { flag: 'stk_t2' }, 'More stairs, or climb the Parking Tower\'s ladder and cross the overpass.'],
    ['Get up to the Hanging Gardens.', { flag: 'stk_t3' }, 'Stairs past Mrs. Odile, or the ladder at the west end of Third Street.'],
    ['Reach the Summit.', { flag: 'stk_top' }, 'The 300 Steps go all the way up the east side.'],
    ['Ask which floor is the ground.', { flag: 'met_groundclerk' }, 'The Department of Ground Levels, at the Summit.'],
    ['Pull the relay on the Stacks mast.', { flag: 'relay_stacks' }, 'Next to the Stacks Tower.'],
  ].map(([text, done, hint]) => ({ text, done, hint })) });

  const hum = D.quests.find(q => q.id === 'hum'); let nRelays = 1; for (const id in D.maps) for (const o of D.maps[id].objs) if (o.relay) nRelays++;
  if (hum) hum.steps[2].hint = 'There are ' + nRelays + ' relays in all, from the top of the Stacks to the bottom of the Hollow. You only need ' + D.storyNeed + '.';
})(typeof window !== 'undefined' ? window : globalThis);
