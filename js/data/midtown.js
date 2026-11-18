// ============================================================================
// THE RABBIT HOLE: MIDTOWN. The street map grows another 128 tiles east of the Stacks: a grid of avenues,
// blocks of buildings of every height, alleys, the piers and Midtown Park, all in the same map as the rest.
// Up high: THE EL, an elevated railway over Central Ave (stations, stairs, and a train that still runs: walk the
// platform, not the rails), a roof garden at EL level, and the Skyline Tower, whose roof you reach by the
// skybridge from the top of the Stacks. The blocks are laid out by a seeded hash, so they never change.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, A = D.maps.avalon;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const E = (type, x, y, o) => Object.assign({ k: 'foe', type, x, y }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x, y, dir });
  const Ch = (id, x, y, give, o) => Object.assign({ k: 'chest', id, x, y, give }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const night = { if: { not: 'day' } };
  const H = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };

  A.size = [320, 96];
  const X0 = 192, X1 = 319, paint = [], objs = [], facades = [], doors = [];
  const bld = (x0, y0, x1, y1, h, roof) => { paint.push(['B', x0, y0, x1, y1], ['ht', h, x0, y0, x1, y1], roof ? ['roof', x0, y0, x1, y1] : ['noroof', x0, y0, x1, y1]); };

  // ---- the ground: sidewalks, two avenues across, four up, the piers and the sea
  paint.push([':', X0, 0, X1, 52], ['=', X0, 47, X1, 50], ['=', X0, 23, X1, 26]);
  for (const ax of [196, 228, 260, 292]) paint.push(['=', ax, 0, ax + 3, 52]);
  paint.push(['p', X0, 53, X1, 75], ['w', 200, 76, 203, 92], ['w', 244, 76, 247, 92], ['w', 304, 76, 307, 92], ['y', X0, 76, X1, 80], ['~', X0, 81, X1, 95]);
  paint.push([',', 265, 53, 290, 75], ['~', 272, 60, 282, 67], ['d', 265, 57, 290, 57], ['d', 277, 53, 278, 75], ['d', 265, 71, 290, 71]);   // MIDTOWN PARK
  paint.push(['B', X1, 0, X1, 52], ['ht', 40, X1, 0, X1, 52]);                                                                                // the edge of town

  // ---- the blocks: lots of every width and height, an alley now and then
  const STYLES = [['brick', [150, 84, 66]], ['brick', [120, 96, 88]], ['stucco', [120, 140, 156]], ['stucco', [170, 150, 120]], ['shop', [214, 196, 150]], ['warehouse', [120, 116, 110]], ['station', [96, 104, 122]], ['house', [150, 120, 100]], ['hall', [150, 156, 150]]];
  const SIGNS = ['DELI 24H', 'PAWN & PRAWN', 'LUCKY LAUNDRY', 'NO NAME BAR', 'KEYS & CLOCKS', 'AVALON TIMES', 'DINER', 'HOTEL NOWHERE', 'RECORDS (MOSTLY)', 'PHOTO 1HR', 'SHOES', 'NOODLES', 'PHARMACY', 'ARCADE', 'PIZZA', 'BOOKS (USED)', 'ANTENNAS', 'PET FISH', 'TAILOR', 'BANK (CLOSED)'];
  const NEON = ['#ff4a6a', '#7ef0ff', '#ffd23f', '#c46bff', '#9dff7a', '#ff9a3c'];
  const lots = [];   // every building we made: { x0, x1, y0, y1, h, roof }
  // back: 'tall' (a taller building behind, never in front of a street), 'lot' (a parking lot: nothing tall south of a street), or a height cap
  const block = (bx0, bx1, by0, by1, seed, keep, back) => {
    let x = bx0, n = 0;
    while (x <= bx1) {
      const w = Math.min(bx1 - x + 1, 5 + Math.floor(H(seed, n) * 5)); if (w < 4) break;
      const kept = keep && keep(x, x + w - 1);
      if (!kept) {
        const depth = Math.min(by1 - by0 + 1, 7 + Math.floor(H(seed + 3, n) * 7)), y1 = by1, y0 = by1 - depth + 1;
        const hh = [16, 20, 24, 24, 32, 40, 16, 28][Math.floor(H(seed + 7, n) * 8)], roof = hh <= 24 && H(seed + 11, n) > 0.45;
        bld(x, y0, x + w - 1, y1, hh, roof);
        const st = STYLES[Math.floor(H(seed + 13, n) * STYLES.length)], sign = H(seed + 17, n) > 0.35 ? SIGNS[Math.floor(H(seed + 19, n) * SIGNS.length)] : null;
        facades.push(Object.assign({ x0: x, x1: x + w - 1, y1, style: st[0], col: st[1] }, sign ? { sign } : {}, sign && H(seed + 23, n) > 0.4 ? { neon: NEON[Math.floor(H(seed + 29, n) * NEON.length)] } : {}));
        doors.push([x + Math.floor(w / 2), y1]);
        if (roof) { paint.push(['ramp', 0, hh, x + w - 1, y1, x + w - 1, y1, 'n', 'ladder']); objs.push({ k: 'prop', kind: 'ladder', wall: true, x: x + w - 1, y: y1 }); }   // fire escape
        lots.push({ x0: x, x1: x + w - 1, y0, y1, h: hh, roof });
        if (y0 - 1 >= by0 && back === 'lot') { paint.push(['p', x, by0, x + w - 1, y0 - 1]); if (H(seed + 47, n) > 0.4 && y0 - by0 >= 2) objs.push(P('car', x + w / 2 - 0.5, by0 + 0.6, { col: Math.floor(H(seed + 53, n) * 4) })); }
        else if (y0 - 1 >= by0) {                                                       // the back half of the lot: an older, taller (or shorter) building behind
          const bh = Math.min(typeof back === 'number' ? back : 99, [24, 32, 40, 20, 48, 28][Math.floor(H(seed + 37, n) * 6)]);
          bld(x, by0, x + w - 1, y0 - 1, bh, false);
          facades.push({ x0: x, x1: x + w - 1, y1: y0 - 1, style: STYLES[Math.floor(H(seed + 41, n) * STYLES.length)][0], col: STYLES[Math.floor(H(seed + 43, n) * STYLES.length)][1] });
        }
      }
      x += w + (H(seed + 31, n) > 0.55 ? 1 : 0); n++;                                  // sometimes an alley
    }
  };
  const avenues = [[201, 226], [233, 258], [265, 290], [297, 318]];
  const skip = (a0, a1) => (x0, x1) => x1 >= a0 && x0 <= a1;
  avenues.forEach(([a, b], k) => {
    block(a, b, 0, 20, 100 + k, k === 0 ? skip(201, 220) : k === 3 ? skip(297, 318) : null, 'tall');   // (block 4 is Avalon Holdings HQ, see hq.js)              // north blocks (the first one has the Skyline Tower and the Roof Garden)
    block(a, b, 29, 44, 200 + k, k === 1 ? skip(240, 252) : null, 'lot');   // (block 2's middle is the General Post Office, see cryptids.js)                                          // middle blocks: shops on Harbor Ave, parking behind (nothing tall south of Central Ave)
    if (k !== 2) block(a, b, 58, 72, 300 + k, null, 24);                                // the piers' warehouses (block 3 is the park)
  });

  // ---- the landmarks
  bld(201, 6, 208, 20, 64, true); facades.push({ x0: 201, x1: 208, y1: 20, style: 'station', col: [88, 98, 118], sign: 'SKYLINE TOWER', neon: '#ff4a6a' }); doors.push([204, 20]);
  paint.push(['deck', 64, X0, 9, 200, 10, ':']);                                       // the skybridge: the top of the Stacks to the top of the Skyline Tower
  bld(211, 12, 220, 20, 24, true); facades.push({ x0: 211, x1: 220, y1: 20, style: 'stucco', col: [110, 140, 120], sign: 'THE ROOF GARDEN', neon: '#9dff7a' }); doors.push([215, 20]);
  // THE EL: track over Central Ave, two stations with platforms, stairs up from the sidewalk
  paint.push(['deck', 24, 194, 24, X1 - 1, 25, 'q'], ['deck', 24, 212, 21, 219, 23, ':'], ['deck', 24, 276, 21, 283, 23, ':'], ['deck', 24, 215, 21, 216, 21, ':']);
  paint.push(['ramp', 0, 24, 204, 21, 211, 22, 'e', 'stairs'], ['ramp', 0, 24, 268, 21, 275, 22, 'e', 'stairs']);
  A.rails = (A.rails || []).concat([25 * 8]);

  A.paint.push(...paint);
  A.facades.push(...facades);
  A.doors.push(...doors);

  // ---- people, things, light
  objs.push(
    S('midtown', 194, 49.6, 'right'),
    { k: 'trap', id: 'eltrain', x: 194, y: 24.5, z: 24, dir: [1, 0], speed: 150, r: 7, every: 12, phase: 4, life: 7.6, kind: 'train', burst: 4, gap: 0.15, warn: 2.2 },
    // the plaza between the Stacks and 1st Ave
    P('sign', 193.6, 45.6, { read: 'mt_welcome' }), P('bench', 193.5, 40), P('streetlamp', 194.5, 36), P('streetlamp', 194.5, 28), P('newsstand', 193.6, 31, { read: 'mt_news' }), N('mt_news', 'clerk', 194.6, 33),
    // THE EL
    P('sign', 214, 21.6, { read: 'mt_el1', z: 24 }), P('bench', 217.5, 21.6, { z: 24 }), N('mt_conductor', 'mailman', 219, 22.4, { z: 24 }), P('sign', 278, 21.6, { read: 'mt_el2', z: 24 }), P('bench', 281.5, 21.6, { z: 24 }),
    P('sign', 205, 23.2, { read: 'mt_stairs' }),
    // the Roof Garden (EL level)
    P('plant', 212.4, 13.4), P('plant', 219.4, 13.4), P('tree', 214, 16), P('bush', 218, 17), P('bench', 216, 18.6), N('mt_gardener', 'ranger', 213, 18.4), Ch('mtchest1', 219.4, 15.6, 'heartp'),
    // the Skyline Tower roof (from the Stacks Summit, over the skybridge)
    P('civicantenna', 205, 9, { read: 'mt_mast' }), P('relaybox', 207.4, 12, { id: 'midtown_relay', act: 'relay_midtown', relay: 'relay_midtown' }), P('telescope', 202.4, 18.4, { read: 'mt_view' }),
    P('sign', 188.6, 8.6, { read: 'mt_skybridge' }), E('drone', 204, 15), E('drone', 207, 7),
    // MIDTOWN PARK
    P('tree', 268, 55), P('tree', 286, 55), P('tree', 268, 74), P('tree', 288, 73), P('tree', 271, 63), P('bench', 275, 58.6), P('bench', 281, 58.6), P('fountain', 277.5, 69, { read: 'mt_fountain' }),
    N('mt_chess', 'granny', 284, 62), N('mt_busker', 'tom', 270.6, 69.6), P('pigeons', 280, 72.4), Ch('mtchest2', 289, 74.4, 'coins:30'), P('sign', 266, 53.6, { read: 'mt_park' }),
    // the piers
    P('crate', 201, 77), P('barrel', 203, 78), P('crate', 245, 77.4), N('mt_fisher', 'fisher', 246, 90.4), P('sign', 305.5, 76.6, { read: 'mt_pier' }), Ch('mtchest3', 306.5, 91.4, 'heartp'), P('bottle', 247, 92.4),
    // Central Ave and Harbor Ave
    N('mt_preacher', 'preacher', 236, 28.4), N('mt_jogger', 'jogger', 264.6, 46), N('mt_kid', 'kid', 300, 51.6), N('mt_cop', 'cop', 230.6, 46),
    E('suit', 214, 28, night), E('suit', 246, 46, night), E('suit', 284, 28, night), E('suit', 300, 46, night), E('rat', 227, 40, night), E('rat', 259, 12, night),
    Z('mt_all', X0, 0, X1, 95, { area: 'MIDTOWN', set: 'midtown_in' }), Z('mt_el', X0, 21, X1, 25, { area: 'THE EL', zmin: 20, zmax: 30, set: 'midtown_el' }),
    Z('mt_garden', 211, 12, 220, 20, { area: 'THE ROOF GARDEN', zmin: 20, zmax: 30, set: 'midtown_el' }), Z('mt_sky', X0, 0, 208, 20, { area: 'THE SKYLINE', zmin: 60, set: 'midtown_sky' }),
    Z('mt_park', 265, 53, 290, 75, { area: 'MIDTOWN PARK' }), Z('mt_piers', X0, 53, X1, 95, { area: 'THE PIERS' }),
    Z('mt_central', X0, 21, X1, 28, { area: 'CENTRAL AVE', zmax: 8 }), Z('mt_harbor', X0, 45, X1, 52, { area: 'HARBOR AVE' }),
    L(216, 22, 28, '#ffd9a0', { flicker: 1 }), L(280, 22, 28, '#ffd9a0', { flicker: 1 }), L(205, 10, 30, '#ff6ac8', { pulse: 1 }), L(277, 69, 30, '#7ec8ff'), L(246, 90, 26, '#ffd9a0'),
  );
  // streetlamps, cars and the odd newsbox along the avenues (never on a stair, a door or a lot)
  for (let x = 204; x < X1 - 2; x += 9) { objs.push(P('streetlamp', x + 0.5, 46.2), P('streetlamp', x + 4, 51.7)); if (H(x, 5) > 0.5) objs.push(P('car', x + 2, 47, { col: Math.floor(H(x, 7) * 4) })); }   // parked along the north kerb: the lanes are for traffic
  for (let x = 236; x < X1 - 2; x += 11) if (H(x, 8) > 0.45 && (x < 260 || x > 263) && (x < 292 || x > 295)) objs.push(P('car', x, 23, { col: Math.floor(H(x, 10) * 4) }));
  A.objs.push(...objs);
  D.places.push({ id: 'midtown', name: 'MIDTOWN', map: 'avalon', at: 'midtown', req: { flag: 'midtown_in' } });

  // ---- what people say, what you can read
  const say = (who, lines, more) => [{ if: { not: 'met_' + who.toLowerCase().replace(/[^a-z]/g, '') }, who, say: lines, do: { set: 'met_' + who.toLowerCase().replace(/[^a-z]/g, '') } }, { who, say: more || lines.slice(-1) }];
  Object.assign(D.scripts, {
    mt_news: say('NEWS VENDOR', ['Avalon Times, get your Avalon Times! Today\'s headline: "NOTHING HAPPENED". Yesterday\'s: "NOTHING HAPPENED, CONTINUED".', 'Midtown, kid. Biggest part of the city. Avenues one through four, Central, Harbor. The EL runs over Central. Nobody rides it. It rides itself.'], ['Paper says the EL is closed. Paper also says the weather is "fine". Look up.']),
    mt_conductor: say('THE PLATFORM GUARD', ['Stand behind the yellow line. No, further. No, further. That\'s the rails. You were ON the rails.', 'The EL train comes through every twelve seconds, west to east, all the way to the edge of town. Nobody\'s driving. Nobody\'s complaining either.'], ['Platform, good. Rails, bad. Twelve seconds. You\'ll get it.']),
    mt_gardener: say('THE ROOF GARDENER', ['Tomatoes at EL level. They grow better up here. Something about the hum from the tracks. Or the pigeons. Probably the pigeons.', 'If you want the best view in town, go to the top of the Stacks and walk across the skybridge to the Skyline Tower. Don\'t look down. Actually, do. It\'s great.'], ['The skybridge is up at the very top of the Stacks, east side.']),
    mt_chess: say('THE CHESS PLAYER', ['Sit, sit. I play against the pigeons. They cheat, but so do I.', 'Do you know why Midtown is laid out on a grid? So you can always find your way back to the park. Everything else in this city is a spiral.'], ['Check. Not you. The pigeon.']),
    mt_busker: say('THE BUSKER', ['This one\'s called "The EL Goes Over My Head (And So Does Everything)". It\'s in the key of HUM.'], ['*strums* Twelve seconds... twelve seconds... the train is never late...']),
    mt_fisher: say('THE PIER FISHER', ['Caught a fish with a barcode on it this morning. Threw it back. Not my business.'], ['The sea\'s been very quiet since you started pulling those boxes out. I mean that nicely.']),
    mt_preacher: say('THE CENTRAL AVE PROPHET', ['The ground floor is a LIE! ...Is what they say in the Stacks. Here we say: mind the traffic.', 'Look UP, friend. The EL. The roofs. The Skyline. The city goes higher than you think and lower than you\'d like.'], ['Higher than you think. Lower than you\'d like.']),
    mt_jogger: say('THE JOGGER', ['Midtown loop! Harbor Ave, Fourth, Central, First! Four miles! Or one, I lose count at the EL.'], ['Can\'t stop! Lap nine!']),
    mt_kid: say('A KID', ['My dad says the Skyline Tower has a box on the roof that makes the TVs quiet. He also says the moon is a mirror, so.'], ['The moon is NOT a mirror. I checked. With a mirror.']),
    mt_cop: say('OFFICER DUNNE', ['Midtown\'s quiet. Too quiet. That\'s a joke. It\'s just quiet. Move along, or don\'t, it\'s a free grid.'], ['If you\'re going up on the EL, stay on the platforms. I\'m not filling out a form about a train.']),
    relay_midtown: [
      { if: { flag: 'relay_midtown' }, say: ['Unplugged. From up here the whole grid looks like it\'s finally breathing out.'] },
      { say: ['On the roof of the Skyline Tower, behind the mast: a relay, painted sky blue so the helicopters would miss it.', 'You pull the core. Down on Central Ave, every TV in every window flickers, then shows the weather. Real weather.'], do: { give: 'node', set: 'relay_midtown' } },
    ],
  });
  Object.assign(D.reads, {
    mt_welcome: { style: 'sign', title: 'MIDTOWN', pages: ['"WELCOME TO MIDTOWN. AVENUES RUN NORTH-SOUTH. STREETS RUN EAST-WEST. THE EL RUNS WHENEVER IT WANTS."'] },
    mt_news: { style: 'paper', title: 'THE AVALON TIMES', pages: ['"EL TRAIN STILL RUNNING, CITY STILL CLOSED: \'IT\'S NOT A TRAIN, IT\'S A SCHEDULE,\' SAYS OFFICIAL"', 'Page 2: a crossword. Every answer is "HUM".'] },
    mt_el1: { style: 'sign', title: 'EL STATION: CENTRAL-1ST', pages: ['"AVALON ELEVATED RAILWAY. EASTBOUND ONLY. EVERY TRAIN IS THE LAST TRAIN."'] },
    mt_el2: { style: 'sign', title: 'EL STATION: CENTRAL-3RD', pages: ['"CENTRAL & 3RD. FOR THE PARK, USE THE STAIRS. FOR THE TRAIN, USE CAUTION."'] },
    mt_stairs: { style: 'sign', title: 'SIGN', pages: ['"TO THE EL (UPSTAIRS). TRAINS EVERY 12 SECONDS. PASSENGERS: NONE."'] },
    mt_mast: { style: 'plaque', title: 'THE SKYLINE MAST', pages: ['"AVALON HOLDINGS - BROADCAST UNIT 12 - 1983". The highest relay in the city, and the quietest box you have ever heard hum.'] },
    mt_view: { style: 'note', title: 'THE VIEW FROM THE SKYLINE', pages: ['All of it: Midtown\'s grid, the EL drawing a line across it, the Stacks climbing beside you, Main St far off to the west, and the sea.', 'A train crawls along the EL, west to east, all lights on, nobody inside.'] },
    mt_skybridge: { style: 'sign', title: 'THE SKYBRIDGE', pages: ['"SKYBRIDGE: STACKS SUMMIT - SKYLINE TOWER. MAXIMUM LOAD: ONE (1) BRAVE PERSON."'] },
    mt_fountain: { style: 'plaque', title: 'THE FOUNTAIN', pages: ['"MIDTOWN PARK FOUNTAIN, 1931. DONATED BY THE FOUNDER, WHO ASKED THAT IT NEVER BE SWITCHED OFF." It has never been switched off.'] },
    mt_park: { style: 'sign', title: 'MIDTOWN PARK', pages: ['"NO SKATEBOARDS. NO DRONES. NO FEEDING THE PIGEONS (THEY ARE ON A DIET)."'] },
    mt_pier: { style: 'sign', title: 'PIER 9', pages: ['"PIER 9. FISHING ALLOWED. SWIMMING ALLOWED. ASKING QUESTIONS ABOUT THE FERRY: NOT ALLOWED."'] },
  });
  D.quests.push({ id: 'midtown', title: 'MIDTOWN', side: true, req: { any: [{ flag: 'midtown_in' }, { flag: 'stk_top' }] }, steps: [
    ['Find Midtown.', { flag: 'midtown_in' }, 'East of the Stacks, along Harbor Ave.'],
    ['Get up on the EL.', { flag: 'midtown_el' }, 'Stairs up from the north sidewalk of Central Ave, by 1st Ave and by 3rd Ave.'],
    ['Reach the top of the Skyline Tower.', { flag: 'midtown_sky' }, 'Climb to the Summit of the Stacks, walk the east skywalk, and cross the skybridge.'],
    ['Pull the relay on the Skyline roof.', { flag: 'relay_midtown' }, 'Behind the mast.'],
  ].map(([text, done, hint]) => ({ text, done, hint })) });

  const hum = D.quests.find(q => q.id === 'hum'); let nRelays = 1; for (const id in D.maps) for (const o of D.maps[id].objs) if (o.relay) nRelays++;
  if (hum) hum.steps[2].hint = 'There are ' + nRelays + ' relays in all, from the Skyline Tower to the bottom of the Hollow. You only need ' + D.storyNeed + '.';
})(typeof window !== 'undefined' ? window : globalThis);
