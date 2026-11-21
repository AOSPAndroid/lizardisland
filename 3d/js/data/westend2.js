// ============================================================================
// THE RABBIT HOLE: THE WEST END, ALL OF IT. westend.js made one street and a park. This file makes it a district, about
// five times the size (128 x 88): Main St runs on east, Tally Road runs south off it, and two more streets cross that.
//   North side, going east:  LULL COFFEE (free refills), the WEST END LIBRARY (returns only), WESTVIEW HOUSE, THE SAME AGAIN.
//   The New Market + PARK & STAY: a market that sells one day's goods, a car park nobody has driven out of since 1999.
//   The Westview Estate:     Blocks A, B and C (the free flats) and West End Primary, behind Maple Green.
//   Remainder St, south:     CONTINUITY REMOVALS (a fenced yard and a store), the allotments, the Rec.
//   Holding Lane, south-east: MATTRESS KINGDOM: FITTINGS, the works the fifteen shops are fed from.
// What is true down here, and the three missions that find it out:
//   REMOVALS         the Office of Continuity keeps every street it edits out, door by door, in the store on Remainder
//                    St. Lift the foreman's yard pass at the market; number twelve's blue door is in aisle M.
//   THE SAME THURSDAY the West End is not given new days. It is replayed: Thursday 14 October 1999, because a repeat costs
//                    40 and a new day costs 11,000 (the frame budget, mirrors.js). Lift the caretaker's master key.
//   HEADCOUNT        the estate is counted every night: 412 by day, 413 by night. The extra one sleeps in a car in PARK &
//                    STAY. His street was edited while he was asleep in it, and nobody rehoused what was not on the list.
// Loaded straight after westend.js (prefix we_). Every person, firm and place here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, M = D.maps.westend;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x, y, dir });
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const read = (id, style, title, pages) => { D.reads[id] = { style, title, pages: [].concat(pages) }; };
  const who = (name, ch) => { (D.portraits = D.portraits || {})[name] = ch; return name; };
  const QUEST = (id, title, req, steps, side) => D.quests.push({ id, title, side: !!side, req, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const thread = t => { if (D.forum) D.forum.threads.push(t); };

  // ------------------------------------------------------------------ the map grows (the old street and the park stay where they were)
  const WW = 128, WH = 88, paint = M.paint, objs = M.objs, facades = M.facades, doors = M.doors;
  M.size = [WW, WH];
  { const ex = objs.find(o => o.k === 'exit' && o.id === 'toeast'); ex.x = WW - 1; const sp = objs.find(o => o.k === 'spawn' && o.id === 'fromeast'); sp.x = WW - 1.8;
    const z = objs.find(o => o.k === 'zone' && o.id === 'we_zone'); z.x1 = WW - 1; z.y1 = WH - 1; }
  const bld = (x0, y0, x1, y1, h, sign, style, col, extra) => { paint.push(['B', x0, y0, x1, y1], ['ht', h, x0, y0, x1, y1]); facades.push(Object.assign({ x0, x1, y1, style, col }, sign ? { sign } : {}, extra)); };
  paint.push(
    // Main St runs on east; Tally Road runs south off it
    [':', 80, 9, WW - 1, 9], ['=', 80, 10, WW - 1, 13], [':', 80, 14, WW - 1, 14],
    [':', 80, 15, 81, 84], ['=', 82, 14, 85, 84], [':', 86, 15, 87, 84],
    // the New Market and PARK & STAY
    ['P', 88, 15, 108, 42], ['h', 109, 17, 109, 40], ['p', 110, 15, 126, 42],
    // behind Maple Green: an alley, then the estate (the blocks are painted below)
    [':', 1, 30, 79, 30], [':', 17, 31, 21, 42], [',', 39, 31, 43, 42], [':', 61, 31, 64, 42], ['d', 19, 29, 20, 29],
    // Remainder St
    [':', 1, 43, 126, 43], ['=', 1, 44, 126, 47], [':', 1, 48, 126, 49], ['=', 82, 43, 85, 43], ['=', 82, 48, 85, 49],
    // south of it: grass, the removals yard (fenced), the allotments (hedged), the Rec
    [',', 1, 50, 79, 78],
    ['p', 2, 50, 30, 77], ['F', 2, 50, 30, 50], ['F', 2, 77, 30, 77], ['F', 2, 50, 2, 77], ['F', 30, 50, 30, 77], ['p', 15, 50, 17, 50],
    ['h', 32, 50, 59, 50], ['h', 32, 78, 59, 78], ['h', 32, 50, 32, 78], ['h', 59, 50, 59, 78], ['d', 45, 50, 46, 50], ['d', 45, 51, 46, 77], ['d', 33, 64, 58, 64], ['d', 38, 56, 43, 61], ['d', 49, 53, 55, 57], ['d', 35, 67, 41, 71], ['d', 49, 59, 53, 62], ['d', 49, 67, 57, 68], ['d', 34, 73, 43, 75],   // (the plots)
    ['d', 68, 50, 69, 78], ['d', 61, 63, 79, 64],
    // south-east: the works yard
    ['p', 88, 50, 126, 78],
    // Holding Lane, and the end of the district
    [':', 1, 79, 126, 79], ['=', 1, 80, 126, 83], [':', 1, 84, 126, 84], ['=', 82, 79, 85, 79],
    ['F', 0, 85, WW - 1, 85], ['T', 0, 86, WW - 1, 87],
  );
  // the north side of Main St, east of Westview Court
  for (const [x0, x1, h, sign, style, col, neon] of [[80, 90, 12, 'LULL COFFEE: FREE REFILLS', 'shop', [96, 150, 140], '#9dff7a'], [92, 103, 14, 'WEST END LIBRARY', 'library', [170, 160, 140]],
    [105, 116, 22, 'WESTVIEW HOUSE', 'brick', [118, 104, 98]], [118, 126, 12, 'THE SAME AGAIN', 'stucco', [150, 110, 90], '#ffd23f']]) {
    paint.push(['ht', h, x0, 0, x1, 8]); facades.push(Object.assign({ x0, x1, y1: 8, style, col, sign }, neon ? { neon } : {}));
  }
  paint.push(['ht', 8, 79, 0, 79, 8], ['ht', 8, 91, 0, 91, 8], ['ht', 8, 104, 0, 104, 8], ['ht', 8, 117, 0, 117, 8]);
  doors.push([85, 8], [97, 8, 'boarded'], [110, 8, 'boarded'], [122, 8]);
  // the estate, the school, the store, the sheds, the works
  bld(1, 31, 16, 42, 26, 'WESTVIEW: BLOCK A', 'brick', [112, 100, 96]); bld(22, 31, 38, 42, 28, 'WESTVIEW: BLOCK B', 'brick', [104, 98, 104]);
  bld(44, 31, 60, 42, 12, 'WEST END PRIMARY', 'hall', [160, 150, 128]); bld(65, 31, 79, 42, 26, 'WESTVIEW: BLOCK C', 'brick', [116, 96, 92]);
  bld(6, 53, 26, 63, 18, 'CONTINUITY REMOVALS', 'warehouse', [112, 116, 120]);
  bld(34, 52, 37, 54, 8, null, 'house', [120, 100, 80]); bld(54, 70, 57, 72, 8, null, 'house', [110, 104, 84]);
  bld(92, 52, 122, 68, 18, 'MATTRESS KINGDOM: FITTINGS', 'warehouse', [150, 140, 170], { neon: '#c46bff' });
  paint.push(['D', 52, 42, 52, 42], ['D', 72, 42, 72, 42], ['D', 16, 63, 16, 63]);
  doors.push([8, 42, 'boarded'], [30, 42, 'boarded'], [52, 42], [72, 42], [16, 63], [107, 68, 'boarded']);

  // ------------------------------------------------------------------ what you read on the way round
  read('we_lull', 'note', 'LULL COFFEE (WEST)', ['A coffee shop with every seat taken and nobody talking. FREE REFILLS, ALWAYS. The queue goes out of the door on the first of the month, when the cups are handed round the estate on a trolley.', 'A card in the window: "NOT AFFILIATED WITH ROSIE\'S." Somebody has added: "obviously".']);
  read('we_library', 'sign', 'WEST END LIBRARY', ['RETURNS ONLY. NO LENDING. PLEASE POST BOOKS, LETTERS, PHOTOGRAPHS AND ADDRESS BOOKS THROUGH THE SLOT.', 'The slot is worn bright. There is nothing on the shelves you can see through the glass but one long row of street atlases, all the same year.']);
  read('we_house', 'plaque', 'WESTVIEW HOUSE', ['"OFFICE OF CONTINUITY. RESIDENT LIAISON (WEST). ENQUIRIES BY POST." There is no letterbox.']);
  read('we_pub', 'note', 'THE SAME AGAIN', ['A pub. Through the window: six men, six pints, a darts match that is always on the last dart. The landlord is already pouring before anybody asks. Nobody has ever had to ask.']);
  read('we_marketsign', 'sign', 'THE NEW MARKET', ['THE NEW MARKET. EST. 1999. FRESH EVERY DAY.', 'Every stall has the same crate of the same apples with the same one bruised. The stallholders weigh them out very carefully.']);
  read('we_parksign', 'sign', 'PARK & STAY', ['PARK & STAY. FREE. NO RETURN WITHIN: (the number has been scratched off).', 'Sixty cars. Flat tyres on all of them. Tax discs for 1999. One has its windows steamed up from the inside.']);
  read('we_estate', 'sign', 'WESTVIEW ESTATE', ['WESTVIEW ESTATE. BLOCKS A, B, C. RENT: NIL. TERM: LIFE. RESIDENTS ARE REMINDED THAT HEADCOUNT IS AT NINE AND IS FOR THEIR OWN PEACE OF MIND.']);
  read('we_play', 'note', 'THE PLAYGROUND', ['Two swings and a roundabout. On the tarmac, in chalk, under four coats of rain: a hopscotch grid where every square is numbered 12.']);
  read('we_yardsign', 'sign', 'CONTINUITY REMOVALS', ['CONTINUITY REMOVALS. "WE TAKE IT ALL AWAY." YARD PASS HOLDERS ONLY. NOTHING HERE IS FOR COLLECTION. NOTHING HERE WAS EVER YOURS.']);
  read('we_van', 'note', 'A REMOVALS VAN', ['A grey van, back doors open. Inside, wrapped in blankets and roped down: a lamp post, a pillar box, and a street sign. You can read the first three letters. ORC.']);
  read('we_allot', 'sign', 'THE ALLOTMENTS', ['WEST END ALLOTMENT SOCIETY. PLOTS ARE FREE. PLEASE DO NOT LAY OUT YOUR PLOT IN THE SHAPE OF A HOUSE. (THIS MEANS YOU, PLOT 12.)']);
  read('we_plot', 'note', 'PLOT 12', ['Runner beans, in dead straight lines that turn corners. A square of onions the size of a kitchen. A gap in the beans exactly as wide as a front door, with a doormat in it.']);
  read('we_recclock', 'sign', 'THE REC', ['WEST END RECREATION GROUND. On a post, a clock with a date window: THU 14. You watch the minute hand go round to midnight. The date window clicks. THU 14.']);
  read('we_memorial', 'plaque', 'A STONE', ['A stone with a brass plate, and nothing on the plate. Fresh flowers. A card: "FOR WHOEVER IT WAS."']);
  read('we_works', 'note', 'THE FITTINGS WORKS', ['Through a gap in the shutter: a line of mattresses on a belt, and women in hairnets threading a flat grey wire into each one, pillow end first. Nobody is selling anything. A board: "INSTALLED THIS MONTH: ALL."']);
  read('we_workssign', 'sign', 'MATTRESS KINGDOM: FITTINGS', ['TRADE ONLY. NO SALES. FITTERS REPORT TO BAY 3. EVERY MATTRESS LEAVES WITH ITS TAG OR DOES NOT LEAVE.']);
  read('we_phone', 'note', 'A PAYPHONE', ['You lift it. A woman\'s voice, a recording: "The number you have dialled has not been allocated. The street you have dialled has not been allocated. Please replace the handset."']);

  // ------------------------------------------------------------------ the people out of doors
  const PELLOW = who('MR. PELLOW, PLOT 12', 'farmer'), FORE = who('THE REMOVALS FOREMAN', 'janitor'), TEA = who('THE TEA VAN WOMAN', 'baker'), STALL = who('A STALLHOLDER', 'clerk');
  const COUNT = who('THE HEADCOUNT MAN', 'suit'), EXTRA = who('THE MAN IN THE CAR', 'gent'), ANONE = who('AN ANON ON THE ESTATE', 'intern'), MUM = who('A MOTHER AT THE SWINGS', 'lady'), GATE = who('THE YARD GATEMAN', 'cop');
  objs.push(
    // Main St east
    P('streetlamp', 88, 9.15), P('streetlamp', 100, 9.15), P('streetlamp', 114, 9.15), P('streetlamp', 124, 9.15), L(88, 9.5, 26, '#ffd9a0'), L(100, 9.5, 26, '#ffd9a0'), L(114, 9.5, 26, '#ffd9a0'), L(124, 9.5, 26, '#ffd9a0'),
    W('litwindow', 82.5, 8, { read: 'we_lull' }), W('litwindow', 88, 8, { read: 'we_lull' }), W('notice', 94.5, 8, { read: 'we_library' }), W('window', 100, 8), W('plaque', 107, 8, { read: 'we_house' }), W('window', 113, 8),
    W('litwindow', 120, 8, { read: 'we_pub' }), W('litwindow', 124.5, 8, { read: 'we_pub' }), L(85, 8.6, 30, '#9dff7a'), L(122, 8.6, 30, '#ffd23f'),
    P('car', 94, 10.4), P('car', 108, 12.6, { col: 2 }), P('newsbox', 91, 8.9, { read: 'we_paper' }), P('can', 104, 8.8), P('payphone', 117, 9, { read: 'we_phone' }), P('hydrant', 98, 14.8),
    // Tally Road
    P('streetlamp', 80.4, 22), P('streetlamp', 86.6, 34), P('streetlamp', 80.4, 56), P('streetlamp', 86.6, 68), L(80.4, 22, 24, '#ffd9a0'), L(86.6, 34, 24, '#ffd9a0'), L(80.4, 56, 24, '#ffd9a0'), L(86.6, 68, 24, '#ffd9a0'),
    P('car', 83, 26), P('van', 84.4, 60), P('busstop', 86.5, 20, { read: 'we_busstop' }),
    // the New Market
    Z('we_marketz', 88, 15, 108, 42, { area: 'THE NEW MARKET', set: 'we_market_in' }), P('sign', 89, 16.4, { read: 'we_marketsign' }),
    P('stall', 92, 20), P('stall', 100, 20), P('stall', 92, 27), P('stall', 100, 27), P('stall', 92, 34), P('stall', 100, 34), P('parasol', 96, 23.6), P('parasol', 104.6, 30.6),
    P('crate', 94.6, 21.6), P('boxes', 102.6, 28.6), P('sacks', 90.4, 35.6), P('crate', 103, 21.6), P('van', 105, 38.4), P('table2', 102, 39.6), P('fountain', 97, 40),
    P('streetlamp', 89, 30), P('streetlamp', 107.4, 24), L(96, 24, 44, '#ffe0a0'), L(98, 36, 44, '#ffe0a0'),
    N('we_stall', 'clerk', 92, 21.8), N('we_tea', 'baker', 106.4, 39.8, { face: 'left' }), N('we_foreman', 'janitor', 103.4, 40.8, { face: 'up' }), N('we_stall2', 'clerk', 100, 35.8, { dlg: 'we_stall' }),
    // PARK & STAY
    Z('we_carz', 110, 15, 126, 42, { area: 'PARK & STAY' }), P('sign', 111, 16.4, { read: 'we_parksign' }),
    P('car', 113, 20), P('car', 118, 20, { col: 1 }), P('car', 123, 20, { col: 3 }), P('car', 113, 26, { col: 2 }), P('car', 123, 26), P('car', 113, 32, { col: 3 }), P('car', 118, 32), P('car', 123, 32, { col: 1 }),
    P('car', 118, 38.4, { col: 2, id: 'we_steamcar' }), P('car', 113, 38.4), P('streetlamp', 116, 29), L(116, 29, 34, '#cfe0ff'), P('can', 125.4, 41),
    N('we_extra', 'gent', 120.6, 39.8, { face: 'left' }),
    // the estate
    Z('we_estatez', 1, 30, 79, 42, { area: 'WESTVIEW ESTATE', set: 'we_estate_in' }), P('sign', 18, 43.4, { read: 'we_estate' }),
    W('litwindow', 4, 42), W('window', 12, 42), W('litwindow', 25, 42), W('window', 34.5, 42), W('window', 47, 42), W('notice', 56, 42, { read: 'we_schoolgate' }), W('litwindow', 68, 42), W('window', 76, 42),
    P('laundry', 19, 33), P('laundry', 19, 37), P('can', 17.6, 41), P('bench', 62.5, 40), P('bush', 39.6, 32), P('bush', 43, 41), P('chalkboard', 41, 33.4, { read: 'we_play' }), P('lawnchair', 62.4, 34),
    P('streetlamp', 21, 30.2), P('streetlamp', 62.6, 30.2), L(21, 30.6, 24, '#ffd9a0'), L(62.6, 30.6, 24, '#ffd9a0'), L(52, 42.6, 30, '#ffe8b0'), L(72, 42.6, 30, '#ffc890'),
    N('we_count', 'suit', 23.4, 43.6), N('we_mum', 'lady', 41, 38), N('anon_estate', 'intern', 63.4, 37, { face: 'left' }),
    X('we_school', 52, 42, 'we_school', 'door'), S('we_school', 52.5, 43.6, 'down'), X('we_court', 72, 42, 'we_court', 'door'), S('we_court', 72.5, 43.6, 'down'),
    // Remainder St
    P('streetlamp', 10, 48.8), P('streetlamp', 34, 43.2), P('streetlamp', 56, 48.8), P('streetlamp', 76, 43.2), P('streetlamp', 96, 48.8), P('streetlamp', 118, 43.2),
    L(10, 48.4, 24, '#ffd9a0'), L(34, 43.6, 24, '#ffd9a0'), L(56, 48.4, 24, '#ffd9a0'), L(76, 43.6, 24, '#ffd9a0'), L(96, 48.4, 24, '#ffd9a0'), L(118, 43.6, 24, '#ffd9a0'),
    P('van', 12, 45, { read: 'we_van' }), P('car', 40, 46.6, { col: 1 }), P('car', 66, 44.6), P('car', 100, 46.6, { col: 3 }), P('newsbox', 60, 48.8, { read: 'we_paper' }), P('hydrant', 28, 48.8), P('can', 90, 48.8),
    // CONTINUITY REMOVALS
    Z('we_yardz', 2, 50, 30, 77, { area: 'CONTINUITY REMOVALS: THE YARD', set: 'we_south_in' }), P('sign', 13.4, 49.4, { read: 'we_yardsign' }),
    P('van', 6, 67, { read: 'we_van' }), P('van', 11, 67), P('van', 21, 67), P('van', 26, 67), P('van', 6, 73), P('van', 26, 73), P('crate', 5, 52), P('boxes', 28, 53), P('crate', 28, 57), P('sacks', 4.4, 60),
    P('streetlamp', 14, 64.4), P('streetlamp', 19, 64.4), L(16.5, 65, 40, '#cfe0ff'), W('notice', 10, 63, { read: 'we_yardsign' }), W('window', 22, 63),
    N('we_gateman', 'cop', 18.6, 51.6),
    X('we_store', 16, 63, 'we_store', 'door', { needs: { item: 'we_yardpass' }, deny: 'we_store_deny' }), S('we_store', 16.5, 64.6, 'down'),
    // the allotments
    Z('we_allotz', 33, 51, 58, 77, { area: 'THE ALLOTMENTS', set: 'we_south_in' }), P('sign', 44, 49.4, { read: 'we_allot' }),
    P('cropsign', 40, 57.4, { read: 'we_plot' }), P('haybale', 36, 60), P('sacks', 38.6, 55.6), P('barrel', 34, 56), P('bush', 50, 54), P('bush', 52, 56), P('bush', 54, 54), P('bush', 36, 68), P('bush', 38, 70), P('bush', 40, 68),
    P('bush', 50, 60), P('bush', 52, 62), P('haybale', 56, 67), P('barrel', 53, 73.4), P('lawnchair', 42, 73), P('tree', 34.4, 76), P('tree', 57, 52.4), P('bench', 48, 66.4), P('crate', 49, 74),
    N('we_pellow', 'farmer', 41.6, 58.8, { face: 'left' }),
    // the Rec
    Z('we_recz', 61, 50, 79, 78, { area: 'THE REC', set: 'we_south_in' }), P('sign', 70.6, 62, { read: 'we_recclock' }), P('memorial', 74, 56, { read: 'we_memorial' }),
    P('tree', 62, 52), P('tree', 77, 52), P('tree', 62, 76), P('tree', 77, 76), P('tree', 64, 60), P('tree', 76, 68), P('bench', 66, 55), P('bench', 72, 70), P('bush', 66, 72), P('bush', 75, 60.6), P('pigeons', 72, 58),
    P('streetlamp', 67, 64.6), L(67, 64.4, 28, '#ffd9a0'),
    // the works yard and Holding Lane
    Z('we_worksz', 88, 50, 126, 78, { area: 'MATTRESS KINGDOM: FITTINGS', set: 'we_south_in' }), W('window', 100, 68, { read: 'we_works' }), W('notice', 112, 68, { read: 'we_workssign' }), W('window', 118, 68),
    P('van', 95, 72), P('van', 101, 72), P('van', 115, 72), P('boxes', 109, 70.4), P('crate', 121, 70.4), P('streetlamp', 107, 74), L(107, 73.6, 40, '#c46bff'), P('crate', 90, 53), P('boxes', 124.4, 60),
    P('streetlamp', 20, 79.2), P('streetlamp', 50, 84.6), P('streetlamp', 74, 79.2), P('streetlamp', 104, 84.6), L(20, 79.6, 24, '#ffd9a0'), L(50, 84.2, 24, '#ffd9a0'), L(74, 79.6, 24, '#ffd9a0'), L(104, 84.2, 24, '#ffd9a0'),
    P('car', 30, 81), P('car', 62, 82.6, { col: 2 }), P('van', 112, 81), P('payphone', 44, 79.2, { read: 'we_phone' }), P('can', 68, 84.6),
  );
  read('we_schoolgate', 'sign', 'WEST END PRIMARY', ['WEST END PRIMARY SCHOOL. "EVERY DAY A SCHOOL DAY." TODAY: THURSDAY. VISITORS REPORT TO MISS ARKLE.']);

  D.scripts.we_stall = [
    { if: { clue: 'we_daysheet' }, who: STALL, say: ['Same apples. Yes. I know. I have known for years. You try saying it out loud down here and see who comes round.', 'I weigh them. That is the bit that is mine. Every day I get the weight very slightly wrong on purpose. Nobody has ever noticed. It is the only new thing in the West End.'] },
    { who: STALL, say: ['Apples! Fresh in this morning! Look at that one, tiny bruise, I will knock a bit off.', 'Fresh in every morning. Same lorry. Same crate. Same bruise. ...Lovely apples.'] },
  ];
  D.scripts.we_tea = [
    { if: { item: 'we_yardpass' }, who: TEA, say: ['He has gone through three pockets and a hat looking for that pass. I told him he left it in the van. I do not know why I told him that. I never tell them anything, normally.'] },
    { who: TEA, say: ['Tea. Only tea. I will not have that Lull muck on the van.', 'That is the removals foreman, with the mug. Ten o\'clock every day, on the dot. Hangs his coat on my hatch with the yard pass in the pocket. I could set the clock by him, if the clock did anything.'] },
  ];
  D.scripts.we_foreman = [
    { if: { item: 'we_yardpass' }, who: FORE, say: ['(He pats his coat. He pats it again, lower down. He looks at the tea van as if it might have eaten something.)', 'Left it in the van. Must have. Not a word to the gateman.'] },
    { if: { flag: 'we_pellow' }, say: ['The removals foreman, at the tea van, with a mug in both hands. His coat is hanging off the serving hatch by its collar.', 'A yard pass on a clip, half out of the top pocket.'], ui: 'pocket', pick: { hard: 1, title: 'LIFT THE YARD PASS',
      say: ['It comes off the clip as he blows on his tea. CONTINUITY REMOVALS. YARD AND STORE. FOREMAN.', 'On the back, in biro: a list of aisles, A to Z, and against M: "MAPLE. 39. COMPLETE."'], do: { give: 'we_yardpass', obs: 1 },
      fail: { say: ['He turns round. "After a job, are you? We are always after lads. Strong back, bad memory. You have got the look."'] } } },
    { who: FORE, say: ['Removals. Houses, mostly. Well. Contents. Well. Houses.', 'You would be surprised what fits in a van if you are not sentimental about it.'] },
  ];
  D.scripts.we_gateman = [
    { if: { clue: 'we_door' }, who: GATE, say: ['You have been in. Do not tell me. I do not go in. Eleven years on this gate and I have never once gone in.', 'My nan\'s street is in there somewhere. I have never looked up which aisle. A man has to be able to do his job.'] },
    { who: GATE, say: ['Yard pass. No pass, no yard. The foreman has one, and he is at the market having his tea, and he is the only one who signs anybody in.', 'What is in the store? Removals. That is the word on the vans and that is the word I use.'] },
  ];
  D.scripts.we_store_deny = [{ say: ['CONTINUITY REMOVALS: THE STORE. A steel door, a card slot, a little red light.', 'A yard pass would open it. The foreman has his tea at the market, at ten.'] }];
  D.scripts.we_pellow = [
    { if: { clue: 'we_door' }, who: PELLOW, say: ['A blue one. With the paint gone under the knocker where her hand went. Yes. That is Ada Fenn\'s.', 'So mine is in there. Aisle O. I am not going to go and look. I have built it again out here, in beans. It is draughty, but it is mine.'] },
    { who: PELLOW, say: ['Mind the hall. You are standing in the hall. That is the kitchen, the onions. Stairs were there, where the canes are.', 'Number four, Orchard Way. They took it in one afternoon. Not knocked down. TOOK. Front door and all, wrapped in a blanket, into a grey van. I watched the door go.',
      'The vans all go into the yard on Remainder St, next door. You want to know where a street goes, ask the foreman. He will not tell you. But he has his tea at the market at ten and he hangs his coat up.'], do: { set: 'we_pellow' } },
  ];
  D.scripts.we_count = [
    { if: { clue: 'we_extra' }, who: COUNT, say: ['Four hundred and twelve on the list. Four hundred and thirteen at night. I have stopped writing the second number down.', 'If I report him, they will come and make the numbers agree. I have seen how they make numbers agree. I count to four hundred and twelve and I go home.'] },
    { who: COUNT, say: ['Headcount. Every night, nine sharp. Blocks A, B and C. Four hundred and twelve residents, and I tick every one.', 'And every night the meter in Block C says four hundred and thirteen. Something in the West End is breathing that is not on my list.',
      'It is not in the blocks. I have counted the blocks. Try the car park, past the market. There is a car in there with the windows steamed up, and I have never had the nerve to knock.'], do: { set: 'we_count' } },
  ];
  D.scripts.we_extra = [
    { if: { clue: 'we_extra' }, who: EXTRA, say: ['Still here. Still not on the list. It is the best address I have ever had: nobody can post anything to it.'] },
    { if: { item: 'we_coffee' }, who: EXTRA, say: ['...That is real. That is real coffee. I had forgotten it was hot.', 'Tanner Row. I was asleep in the car outside my own house, we had had words, her and me. I woke up and there was a hedge where the house was. No street. No her.',
      'The men in grey came round with a list and I was not on it, because the list was the houses and I was not in one. So they did not rehouse me. They did not do anything with me. I am what was left over.',
      'Nobody draws me, friend. The lamps do not come on when I walk under them. You are the first one who has looked long enough for me to be here.'], do: { take: 'we_coffee', clue: 'we_extra', obs: 2 } },
    { if: { flag: 'we_count' }, who: EXTRA, say: ['(The window comes down an inch.)', 'Counted, am I? Tell him he can stop. I am not going to be any trouble. I have not been any trouble since 1999.', 'You want to talk, bring me a coffee. A real one. Not the green cup, they hand those out to keep you from asking. The woman at the all-night place grinds her own.'], do: { set: 'we_extra_ask' } },
    { say: ['A car with flat tyres and steamed-up windows. Somebody inside wipes a small clear patch, looks at you, and lets it steam over again.'] },
  ];
  D.scripts.we_mum = [
    { who: MUM, say: ['She comes home from that school and tells me what she learned, and it is what she learned yesterday. Word for word. And she is so pleased.', 'I used to say "you did that yesterday, love". I do not now. She had started to look frightened.'] },
  ];
  D.scripts.anon_estate = [
    { if: { clue: 'we_daysheet' }, who: ANONE, say: ['>the west end is a rerun\n>forty units a day\n>we are the cheapest people in the city', 'anon i have posted the same thread every morning for years and thought it was a new thread. check the post numbers. they do not go up'] },
    { who: ANONE, say: ['>free flat\n>free mattress\n>free coffee on the first of the month\n>cannot remember last tuesday', 'not "cannot remember what i did last tuesday". cannot remember there BEING one. ask anybody down here what day it is. go on'] },
  ];
  // the old hands get something new to say
  D.scripts.we_fenn.unshift({ if: { clue: 'we_door', not: 'we_fenn_door' }, who: 'MRS. FENN, ON THE BENCH', say: ['Blue. With the paint worn off under the knocker. ...You have seen it. You have stood in front of my door.',
    'In a store. On a rack. With a label on it. And a pear tree in a tub, did you say, with no pears.', 'Do not fetch it. Where would I hang it? But it is somewhere. Thirty years they have told me it was nowhere. It is in aisle M. I can do something with aisle M.'], do: { set: 'we_fenn_door', clue: 'we_maple', obs: 2 } });
  D.scripts.we_rosie.unshift({ if: { flag: 'we_extra_ask', not: 'we_coffee_got' }, who: 'ROSIE, WHO NEVER CLOSES', say: ['For the one in the car park? I wondered when somebody would ask.', 'I leave a cup on the wall most nights. It is always gone. I have never seen who. Here. Hot. Tell him Rosie says there is a booth if he ever wants to be counted.'], do: { give: 'we_coffee', set: 'we_coffee_got' } });
  D.scripts.we_busker.unshift({ if: { clue: 'we_daysheet', noClue: 'we_fourbars' }, who: 'A BUSKER', say: ['Thursday. It is Thursday. You have read the sheet, I can see it on you.',
    'I wrote this tune on a Thursday morning, on this corner, in 1999. I got four bars down before lunch. There has not been an after lunch. Every morning I have four bars and a feeling I am about to think of the fifth.', 'I know. That is the thing. I know, and I still get to the end of the fourth and my hands go back to the start. Knowing does not buy you a Friday.'], do: { clue: 'we_fourbars', obs: 2 } });

  // ------------------------------------------------------------------ WEST END PRIMARY (inside)
  const ARKLE = who('MISS ARKLE, CLASS 4', 'librarian');
  D.maps.we_school = { name: 'WEST END PRIMARY: CLASS 4', size: [20, 12], theme: 'library', wallH: 9, dark: 0.3, dayDark: 0.15, music: 'home',
    paint: [['fill', '#'], ['w', 1, 1, 18, 9], ['w', 9, 10, 10, 11]],
    objs: [S('door', 9.5, 9.4, 'up'), X('out', 9, 11, 'westend', 'we_school', { tw: 2 }), Z('we_schoolz', 0, 0, 19, 11, { area: 'WEST END PRIMARY: CLASS 4', set: 'we_school_in' }), L(9.5, 5, 60, '#fff0c8'),
      P('chalkboard', 9.5, 1.2, { read: 'we_board' }), P('desk', 15.6, 2.2, { read: 'we_register' }), P('desk2', 4, 5), P('desk2', 8, 5), P('desk2', 12, 5), P('desk2', 4, 7.6), P('desk2', 12, 7.6), P('plant', 1.4, 1.4), P('cabinet', 17.6, 6.4, { read: 'we_books' }),
      W('poster', 3.5, 0, { read: 'we_wallmap' }), W('window', 14, 0),
      N('we_arkle', 'librarian', 11.6, 2.6), N('we_pupil', 'kid', 4, 6.2, { face: 'up' }), N('we_pupil2', 'kid', 12, 8.8, { face: 'up', dlg: 'we_pupil' })] };
  read('we_board', 'sign', 'THE BOARD', ['"THURSDAY 14th OCTOBER. TODAY WE ARE LEARNING: OUR TOWN." Under it, a list of streets to copy out. The chalk is thick, as if the same words have been written over the same words a great many times.']);
  read('we_register', 'book', 'THE REGISTER', ['Class 4. Twenty-two names, twenty-two ticks, and the date at the top of the page: THURSDAY 14 OCT. You turn back a page. THURSDAY 14 OCT. You turn back fifty.', 'The children\'s ages are in the margin. Every one of them is nine. The register was started in 1999.']);
  read('we_books', 'note', 'THE EXERCISE BOOKS', ['A stack of exercise books. Each one has a single page filled in, "OUR TOWN", and then several hundred pages torn out, very neatly, along the staples.']);
  read('we_wallmap', 'sign', 'OUR TOWN', ['A wall map of New Avalon for children. Where the West End should be there is a friendly drawing of a tree and the words "THE WEST".', 'Somebody small has added, in chalk, four streets. Somebody tall has wiped three of them off.']);
  D.scripts.we_arkle = [
    { if: { clue: 'we_daysheet' }, who: ARKLE, say: ['Forty units. That is what a day of my children costs. I have taught them the same morning nine thousand times, and they are nine, and they will be nine.', 'I will tell you what I do. Every day I teach them one word that is not on the sheet. Just one. By the next morning it is gone. But for an afternoon, twenty-two children in the West End know the word "tomorrow".'] },
    { who: ARKLE, say: ['Visitors report to me. Good. Sit at the back. Today we are learning Our Town.', '...I said that as if it were today\'s lesson. It is the lesson. I have one lesson. It comes every morning on a sheet, with the date already on it, and the date is always the fourteenth.',
      'The sheets come to the caretaker of Block C, next door but one. The day sheet, he calls it. He keeps it in the meter cupboard in the lobby with his master key, and he will not show it to me. He says it would upset the children. He means it would upset me.'], do: { set: 'we_arkle' } },
  ];
  D.scripts.we_pupil = [{ who: 'A PUPIL', say: ['Today we are learning Our Town! I like it. I feel like I am going to be really good at it.', 'Miss, is it nearly lunch? ...It is always nearly lunch.'] }];
  who('A PUPIL', 'kid');

  // ------------------------------------------------------------------ WESTVIEW: BLOCK C (the lobby)
  const CARE = who('THE CARETAKER, BLOCK C', 'janitor'), RES = who('A RESIDENT, FLAT 31', 'granny');
  D.maps.we_court = { name: 'WESTVIEW: BLOCK C', size: [18, 12], theme: 'hotel', wallH: 9, dark: 0.5, dayDark: 0.4, music: 'tense',
    paint: [['fill', '#'], ['k', 1, 1, 16, 9], ['k', 8, 10, 9, 11]],
    objs: [S('door', 8.5, 9.4, 'up'), X('out', 8, 11, 'westend', 'we_court', { tw: 2 }), Z('we_courtz', 0, 0, 17, 11, { area: 'WESTVIEW: BLOCK C', set: 'we_court_in' }), L(8.5, 5, 50, '#ffd0a0'),
      P('cabinet', 14.6, 1.2, { id: 'we_meter', act: 'we_meter', label: 'OPEN', glint: { item: 'we_master', noClue: 'we_daysheet' } }), P('mop', 4.4, 6.6), P('plant', 1.4, 9), P('bench', 12, 8.4), P('boxes', 2, 1.6, { read: 'we_cups' }),
      W('notice', 5, 0, { read: 'we_rules' }), W('intercom', 9, 0, { read: 'we_intercom' }), W('window', 12, 0),
      N('we_care', 'janitor', 5.6, 5.4, { face: 'left' }), N('we_res', 'granny', 12, 7, { face: 'up' })] };
  read('we_rules', 'sign', 'BLOCK C: HOUSE RULES', ['1. HEADCOUNT IS AT NINE. 2. NO CALENDARS. 3. NO DIARIES. 4. LETTERS FROM FORMER ADDRESSES ARE TO BE HANDED IN UNOPENED. 5. THE CUP ON THE FIRST OF THE MONTH IS NOT OPTIONAL.']);
  read('we_intercom', 'note', 'THE INTERCOM', ['Forty buttons, forty flats. No names. Under each button, a strip of tape with a street written on it and crossed out: MAPLE. MAPLE. ORCHARD. CRESCENT. TANNER (crossed out twice).']);
  read('we_cups', 'note', 'A TROLLEY OF CUPS', ['Green paper cups in sleeves of fifty. LULL. "FOR A CALMER FIRST OF THE MONTH." The trolley has a tick sheet clipped to it, one tick per flat. Every flat is ticked.']);
  D.scripts.we_care = [
    { if: { item: 'we_master' }, who: CARE, say: ['(He goes to check the meter cupboard, puts his hand to his belt, and stops.)', '...It will be in the other overalls. It is always in the other overalls.'] },
    { if: { any: [{ flag: 'we_arkle' }, { flag: 'we_count' }] }, say: ['The caretaker of Block C, mopping the same six tiles. The mop is dry. A master key hangs off his belt loop on a bit of string.', 'He mops left, right, left, and looks at the meter cupboard, and mops left, right, left.'], ui: 'pocket', pick: { hard: 1, title: 'LIFT THE MASTER KEY',
      say: ['The string was never tied. The key comes away between a left and a right. BLOCK C. MASTER. ALL DOORS, ALL METERS.', 'He does not look round. He has done these six tiles a great many times and nothing has ever happened in the middle of them.'], do: { give: 'we_master', obs: 1 },
      fail: { say: ['He looks up. "Mind the wet." It is not wet. "Headcount is at nine. Are you on the list? ...No. Then mind the wet."'] } } },
    { who: CARE, say: ['Mind the wet.', 'Forty flats, one meter, one sheet every morning. That is the job. I do not read the sheet. I put it in the cupboard. That is what makes it a job and not a worry.'] },
  ];
  D.scripts.we_res = [
    { who: RES, say: ['I am waiting for the lift. It is coming. It has been coming since I moved in.', 'I do not mind. You meet everybody, waiting for the lift. I have met my neighbours for the first time every single morning. Lovely people. Always so pleased to meet me.'] },
  ];
  D.scripts.we_meter = [
    { if: { clue: 'we_daysheet' }, say: ['The meter cupboard. RESIDENTS PRESENT: 413. The day sheet, on its nail: THURSDAY 14 OCT 1999. REPEAT.'] },
    { if: { item: 'we_master' }, say: ['The master key turns. Inside: a meter with a brass dial, RESIDENTS PRESENT, sitting at 413. And on a nail, a single printed sheet, this morning\'s, still warm from somebody\'s machine.',
      '"WEST END (HOLDING). DAY SHEET. DAY IN USE: THURSDAY 14 OCTOBER 1999. STATUS: REPEAT. NEW DAY: 11,000 UNITS. REPEAT: 40 UNITS. AUTHORITY: FRAME BUDGET."',
      '"NOTES: RESIDENTS DO NOT REMARK ON A REPEATED DAY PROVIDED NOTHING NEW IS DELIVERED. NO NEW GOODS, NO POST, NO BUSES WEST. WEATHER AS PER SHEET. REVIEW: NOT SCHEDULED."',
      'Under the nail, the old sheets, a brick of them, thick as a door. You lift the corner. They are all the same sheet.'], do: { clue: 'we_daysheet', obs: 3 } },
    { say: ['A steel cupboard marked METERS. Locked. Something inside it ticks, slowly, like a clock that has been told not to get anywhere.', 'The caretaker has the master key.'] },
  ];

  // ------------------------------------------------------------------ CONTINUITY REMOVALS: THE STORE (inside)
  const PACK = who('A PACKER, AISLE M', 'janitor');
  D.maps.we_store = { name: 'CONTINUITY REMOVALS: THE STORE', size: [28, 16], theme: 'archive', wallH: 12, dark: 0.7, dayDark: 0.65, music: 'tense',
    paint: [['fill', '#'], ['c', 1, 1, 26, 13], ['c', 13, 14, 14, 15]],
    objs: [S('door', 13.5, 13.4, 'up'), X('out', 13, 15, 'westend', 'we_store', { tw: 2 }), Z('we_storez', 0, 0, 27, 15, { area: 'CONTINUITY REMOVALS: THE STORE', set: 'we_store_in' }),
      L(6, 4, 40, '#cfe0ff', { flicker: 1 }), L(14, 8, 44, '#cfe0ff'), L(22, 4, 40, '#cfe0ff'), L(21, 10.4, 30, '#9ab8ff'),
      // aisles: what a street is, once it is taken apart
      P('closet', 3, 1.4), P('closet', 5.4, 1.4, { read: 'we_aisleL' }), P('closet', 7.8, 1.4), P('boxes', 10.6, 1.6), P('crate', 13, 1.6, { read: 'we_crateN' }), P('boxes', 15.6, 1.6), P('closet', 18.4, 1.4), P('closet', 20.8, 1.4), P('closet', 23.2, 1.4, { read: 'we_aisleO' }),
      P('crate', 3, 6), P('boxes', 5.6, 6), P('crate', 8.2, 6, { read: 'we_lamps' }), P('boxes', 3, 10), P('crate', 5.6, 10), P('sacks', 8.2, 10, { read: 'we_post' }),
      P('closet', 19, 9.4, { id: 'we_bluedoor', act: 'we_bluedoor', label: 'LOOK', glint: { noClue: 'we_door' } }), P('closet', 21.6, 9.4), P('closet', 24.2, 9.4), P('plant', 17, 10.2, { read: 'we_pear' }), P('desk', 12.6, 10.6, { read: 'we_ledger' }),
      N('we_packer', 'janitor', 22.6, 6.4, { face: 'down' })] };
  read('we_aisleL', 'note', 'AISLE L', ['LITTLE MARKET. Shop fronts, flat-packed and stood on end like playing cards. A butcher\'s. A cobbler\'s. A sign: BAINES & DAUGHTER. Every one has a tag on a string: "REMOVED. RETAINED. NOT FOR RETURN."']);
  read('we_aisleO', 'note', 'AISLE O', ['ORCHARD WAY. Front doors on a rack, twenty of them. Number four is green, with a brass 4 and a dent at boot height where somebody always kicked it shut.']);
  read('we_crateN', 'note', 'A CRATE', ['"MAPLE ST. GARDEN GATES (39). LATCHES SEPARATE." And a smaller crate beside it, lighter: "MAPLE ST. SOUNDS. MILK FLOAT, DOG (No. 7), PIANO PRACTICE (No. 20)."']);
  read('we_lamps', 'note', 'LAMP POSTS', ['Lamp posts, laid down like logs, numbered in chalk. One of them is still on. It lights a circle of the floor and a little bit of kerb that came with it.']);
  read('we_post', 'note', 'SACKS OF POST', ['Sacks of post, addressed to streets in this building. Christmas cards. A summons. A letter in a child\'s writing to "NAN, 12 MAPLE STREET". Thirty years of them. Nobody has opened one. Nobody has thrown one away.']);
  read('we_pear', 'note', 'A TREE IN A TUB', ['A pear tree, in a tub, under a strip light. A tag: "MAPLE ST, No. 12. GARDEN. LIVE ITEM: WATER WEEKLY." It is in leaf. It has never, says a second tag in a different hand, once given a pear.']);
  read('we_ledger', 'book', 'THE STORE LEDGER', ['"RETAINED IN FULL: MAPLE ST (39). ORCHARD WAY (20). THE CRESCENT (31). LITTLE MARKET (14 PREMISES). TANNER ROW (26)."', '"RESIDENTS: REHOUSED, WESTVIEW. EXCEPT TANNER ROW: 1 UNLISTED (NOT IN A DWELLING AT TIME OF REMOVAL). NO ACTION."', '"REASON FOR RETENTION: THE OFFICE DOES NOT DESTROY. THE OFFICE MAY NEED TO PUT A STREET BACK."']);
  D.scripts.we_bluedoor = [
    { if: { clue: 'we_door' }, say: ['Number twelve, Maple Street. Blue. It is only a door, on a rack, in a store. You find you have knocked on it anyway.'] },
    { say: ['AISLE M. MAPLE STREET. Thirty-nine front doors on a steel rack, in house order.', 'The twelfth is blue. The paint is worn through to the wood under the knocker, in the shape of a hand. A tag on a string: "No. 12. FENN. REMOVED 1999. RETAINED. NOT FOR RETURN."',
      'You push it. It swings, on its hinges, in its frame, and opens onto the back of door thirteen.'], do: { clue: 'we_door', obs: 3 } },
  ];
  D.scripts.we_packer = [
    { if: { clue: 'we_door' }, who: PACK, say: ['You opened one. They all do that the first week. Open them, look through. I did. It is always the next door.', 'We keep it all right, you know. Dusted. The tree watered. If the Office ever says put Maple back, I can have it up in an afternoon. I have practised. In my head. Every night.'] },
    { who: PACK, say: ['Foreman sent you? Good. Aisle M wants dusting. Thirty-nine doors, thirty-nine letterboxes, do not polish the numbers, they like them as they came.', 'It is a nice job. Quiet. You get fond of a street. I have never walked down one of mine, but I know every doorstep on it.'] },
  ];

  // ------------------------------------------------------------------ what you carry, and what you find out
  Object.assign(D.items, {
    we_yardpass: { name: 'A YARD PASS', desc: '"CONTINUITY REMOVALS. YARD AND STORE. FOREMAN." On the back, in biro, a list of aisles. Against M: "MAPLE. 39. COMPLETE."' },
    we_master: { name: 'A MASTER KEY (BLOCK C)', desc: '"BLOCK C. MASTER. ALL DOORS, ALL METERS." On a bit of string that was never tied.' },
    we_coffee: { name: 'A COFFEE FROM ROSIE\'S', desc: 'Hot, in a white cup. Real. Rosie ground it herself. For the man in the car in PARK & STAY.' },
  });
  Object.assign(D.clues, {
    we_door: { kind: 'photo', title: 'NUMBER TWELVE IS IN AISLE M', text: 'In the Continuity Removals store on Remainder St: thirty-nine front doors on a rack, in house order. The twelfth is blue, worn under the knocker. "No. 12. FENN. REMOVED 1999. RETAINED. NOT FOR RETURN." Her pear tree is in a tub beside it. The ledger: "THE OFFICE DOES NOT DESTROY. THE OFFICE MAY NEED TO PUT A STREET BACK."', img: 'notes' },
    we_daysheet: { kind: 'doc', title: 'THE DAY SHEET', text: 'From the meter cupboard in Westview Block C: "WEST END (HOLDING). DAY IN USE: THURSDAY 14 OCTOBER 1999. STATUS: REPEAT. NEW DAY: 11,000 UNITS. REPEAT: 40 UNITS. AUTHORITY: FRAME BUDGET. RESIDENTS DO NOT REMARK ON A REPEATED DAY PROVIDED NOTHING NEW IS DELIVERED." Every sheet under it is the same sheet.', img: 'stub' },
    we_fourbars: { kind: 'statement', title: 'FOUR BARS', text: 'The busker on the West End wrote four bars of a tune on a Thursday morning in 1999 and has been about to think of the fifth ever since. He knows what day it is. "Knowing does not buy you a Friday."', img: 'notes' },
    we_extra: { kind: 'statement', title: 'THE MAN WHO WAS NOT ON THE LIST', text: 'A man lives in a car in PARK & STAY. He was asleep in it outside his house on Tanner Row the night the street was removed. The list was houses; he was not in one. He was never rehoused and never counted. Lamps do not come on for him. The estate meter reads 413 for 412 residents.', img: 'notes' },
  });
  Object.assign(D.hyps, {
    h_we_stored: { a: 'we_door', b: 'we_maple', title: 'THE STREETS ARE IN STORAGE, DOOR BY DOOR', text: 'An edited street is not destroyed. It is taken apart in an afternoon and kept in a store on Remainder St: doors, gates, lamp posts, the post that still comes for it. The people are kept half a mile away and told it never existed. The Office keeps both, in case it ever needs to put one back.', do: { obs: 3 } },
    h_we_thursday: { a: 'we_daysheet', b: 'we_fourbars', title: 'THE WEST END IS ONE THURSDAY, REPLAYED', text: 'Nobody in the West End has had a new day since Thursday 14 October 1999. The same morning is run again, every morning, because it is cheap. The apples, the lesson, the four bars, the bus that is four minutes away: nothing new is delivered, so nobody notices.', do: { obs: 3 } },
    h_we_extra: { a: 'we_extra', b: 'we_daysheet', title: 'THE LIST IS THE ONLY THING THAT IS REAL', text: 'The Office removed houses and rehoused whoever was listed inside them. A man asleep in a car was on no list, so nothing was done with him, and the day that is replayed for the estate has no part written for him. He is the one person in the West End for whom it is not Thursday.', do: { obs: 3 } },
    x_we_budget: { a: 'we_daysheet', b: 'mr_budget', title: 'A REPEAT COSTS FORTY', text: 'The frame budget behind the mirrors and the day sheet in the West End are the same ledger. The city is drawn where somebody is looking, and where nobody important lives it is not even drawn fresh: it is played back. The West End is what the rest of the city looks like when the money runs out.', do: { obs: 3 } },
    x_we_wire: { a: 'we_daysheet', b: 'an_mattress', title: 'THE REPEAT GOES IN THROUGH THE PILLOW', text: 'A day can only be replayed if four hundred people wake up without yesterday. Every flat in Westview comes with a free mattress, and every mattress leaves the fittings works on Holding Lane with a wire in the pillow end. Thursday is installed overnight.', do: { obs: 3 } },
  });
  if (D.feed) D.feed.push(
    { a: 'city', t: 'West End residents are reminded that headcount is at nine and that the figure is always correct.', req: { flag: 'we_estate_in' } },
    { a: 'city', t: 'Forecast for the West End: as per sheet.', req: { clue: 'we_daysheet' } },
    { a: 'city', t: 'Continuity Removals is recruiting. Strong back, poor memory. Apply at the yard, Remainder St.', req: { flag: 'we_south_in' } },
  );
  thread({ id: 'we_general', board: 'gl', no: 4419020, req: { flag: 'westend_in' }, title: '/weg/ west end general: what day is it edition',
    op: { text: 'anons who live past elm block report in.\nrules: 1. say what day you think it is. 2. do not look it up first.\ni will start. thursday' },
    posts: [{ text: 'thursday' }, { text: 'thursday. why' }, { text: 'thursday the 14th. pic related, it is my kid\'s homework. it is the same homework' },
      { text: 'there is a store on remainder st with a fence round it. grey vans go in full and come out empty. nobody down here has ever been moved OUT of a house so what are they carrying' },
      { text: 'headcount man told my nan the meter is one over every night. he looked ill about it' },
      { req: { clue: 'we_daysheet' }, text: 'anon got the day sheet out of block c. NEW DAY 11,000 UNITS. REPEAT 40. we are a rerun. i have posted this thread before, have i not. how many times' },
      { req: { clue: 'we_door' }, text: 'someone got in the store. the streets are IN there. doors on racks. i am not ok' }] });

  QUEST('removals', 'REMOVALS', { flag: 'we_south_in' }, [
    ['Ask the man on the allotments where his house went.', { flag: 'we_pellow' }, 'The allotments on Remainder St, south of the estate: Mr. Pellow, plot 12, in among the beans.'],
    ['Lift the removals foreman\'s yard pass.', { item: 'we_yardpass' }, 'The New Market, off Tally Road. He has his tea at the tea van and hangs his coat on the hatch.'],
    ['Get into the Continuity Removals store.', { flag: 'we_store_in' }, 'The fenced yard at the west end of Remainder St. The gate is on the street side; the store door is round the south of the building. The pass opens it.'],
    ['Find number twelve, Maple Street.', { clue: 'we_door' }, 'Aisle M, at the east end of the store: the blue one.'],
    ['Tell Mrs. Fenn where her front door is.', { flag: 'we_fenn_door' }, 'Maple Green, off Main St: the bench with the brass plate.'],
    ['Pin it on your board: THE STREETS ARE IN STORAGE, DOOR BY DOOR.', { hyp: 'h_we_stored' }, 'Your evidence board at home: the door in aisle M, and Mrs. Fenn\'s street.'],
  ], true);
  QUEST('samethursday', 'THE SAME THURSDAY', { flag: 'we_estate_in' }, [
    ['Sit in on a lesson at West End Primary.', { flag: 'we_arkle' }, 'The school on the Westview Estate, facing Remainder St. Miss Arkle, Class 4.'],
    ['Lift the caretaker\'s master key.', { item: 'we_master' }, 'The lobby of Westview Block C, two doors east of the school. He is mopping.'],
    ['Open the meter cupboard.', { clue: 'we_daysheet' }, 'The steel cupboard in the Block C lobby.'],
    ['Ask the busker what day it is.', { clue: 'we_fourbars' }, 'On Main St, outside the depot: the man with the guitar and the four bars.'],
    ['Pin it on your board: THE WEST END IS ONE THURSDAY, REPLAYED.', { hyp: 'h_we_thursday' }, 'Your evidence board at home: the day sheet, and the four bars.'],
  ], true);
  QUEST('headcount', 'HEADCOUNT', { flag: 'we_market_in' }, [
    ['Ask the headcount man why his numbers do not agree.', { flag: 'we_count' }, 'A man in a suit with a clipboard, on Remainder St outside Westview Block B.'],
    ['Knock on the car with the steamed-up windows.', { flag: 'we_extra_ask' }, 'PARK & STAY, the car park east of the New Market. The south row.'],
    ['Fetch him a real coffee.', { flag: 'we_coffee_got' }, 'Rosie\'s All-Night, on Main St. Not the green cups.'],
    ['Take it to him and hear him out.', { clue: 'we_extra' }, 'The car in PARK & STAY.'],
    ['Lift the caretaker\'s master key.', { item: 'we_master' }, 'The lobby of Westview Block C, on Remainder St. He is mopping. The meter the headcount man talks about is in his cupboard.'],
    ['Find out what the estate is counted against.', { clue: 'we_daysheet' }, 'The meter cupboard in the Block C lobby.'],
    ['Pin it on your board: THE LIST IS THE ONLY THING THAT IS REAL.', { hyp: 'h_we_extra' }, 'Your evidence board at home: the man in the car, and the day sheet.'],
  ], true);
})(typeof window !== 'undefined' ? window : globalThis);
