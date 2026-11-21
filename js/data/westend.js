// ============================================================================
// THE RABBIT HOLE: THE WEST END. Main St used to stop dead just west of your flat. Now it goes on: walk off the west edge
// and you are in the West End, the cheap end of Elm Block, where the buses never come.
//   The street: the Orpheum (boarded, NOW SHOWING: THURSDAY), the fifteenth Mattress Kingdom, Rosie's All-Night (the
//   diner; you can go in), Pawn & Loan, the West Depot of New Avalon Transit (forty buses, engines running, no drivers),
//   Westview Court. Across the road, Maple Green: a park, a pond that repeats, a bus stop that has said 4 MIN since March.
//   At the very west end, a fence: ROAD CLOSED FOR WORKS SINCE 1999. Past it, nothing has been drawn (mirrors.js).
//   What is true: the West End is where the Office of Continuity rehoused the people whose streets it edited out of the
//   city in 1999 (thirty-nine houses of Maple Street among them). The buses never come west because nobody here is meant
//   to go back and look. Mission LAST BUS: lift the depot inspector's pass at the diner and read the real timetable.
// Loaded after anons.js and before mirrors.js (prefix we_). Every person, firm and place here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, A = D.maps.avalon;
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

  // ------------------------------------------------------------------ Main St goes on west
  A.objs.push(X('towest', 0, 9, 'westend', 'fromeast', { th: 6 }), S('fromwest', 1.6, 11.6, 'right'));

  // ------------------------------------------------------------------ THE WEST END (80 x 30; the street lines up with Main St)
  const WW = 80, WH = 30;
  const paint = [['fill', 'B'], ['ht', 14, 0, 0, WW - 1, WH - 1],
    [':', 2, 9, WW - 1, 9], ['=', 2, 10, WW - 1, 13], [':', 2, 14, WW - 1, 14],                 // the pavements and the road
    ['h', 0, 15, WW - 1, 15], [',', 1, 16, WW - 2, 28], ['h', 0, 29, WW - 1, 29], ['h', 0, 15, 0, 29], ['h', WW - 1, 15, WW - 1, 29],   // Maple Green, hedged
    ['d', 20, 15, 21, 15], ['d', 56, 15, 57, 15], ['d', 20, 16, 21, 27], ['d', 22, 22, 55, 23], ['d', 56, 16, 57, 27],      // the paths
    ['~', 62, 19, 69, 24],                                                                       // the pond
    ['ht', 3, 0, 9, 1, 14]];                                                                     // the works fence at the west end
  const facades = [], doors = [];
  const BLD = [[1, 10, 18, 'THE ORPHEUM', 'station', [128, 96, 88]], [12, 21, 12, 'MATTRESS KINGDOM', 'stucco', [150, 140, 170]], [23, 34, 10, 'ROSIE\'S ALL-NIGHT', 'stucco', [168, 120, 104]],
    [36, 43, 12, 'PAWN & LOAN', 'brick', [120, 112, 100]], [45, 62, 16, 'NEW AVALON TRANSIT: WEST DEPOT', 'station', [104, 112, 120]], [64, 78, 30, 'WESTVIEW COURT', 'brick', [112, 100, 96]]];
  for (const [x0, x1, h, sign, style, col] of BLD) { paint.push(['ht', h, x0, 0, x1, 8]); facades.push({ x0, x1, y1: 8, style, col, sign }); }
  paint.push(['ht', 8, 11, 0, 11, 8], ['ht', 8, 22, 0, 22, 8], ['ht', 8, 35, 0, 35, 8], ['ht', 8, 44, 0, 44, 8], ['ht', 8, 63, 0, 63, 8]);   // lower walls between them
  facades.push({ x0: 0, x1: 1, y1: 14, style: 'brick', col: [96, 96, 100], sign: 'ROAD CLOSED' });
  paint.push(['D', 28, 8, 28, 8], ['D', 53, 8, 53, 8]); doors.push([5, 8, 'boarded'], [16, 8, 'boarded'], [28, 8], [39, 8, 'boarded'], [53, 8], [71, 8, 'boarded']);
  const objs = [
    S('fromeast', 78.2, 11.6, 'left'), X('toeast', WW - 1, 9, 'avalon', 'fromwest', { th: 6 }),
    Z('we_zone', 0, 0, WW - 1, WH - 1, { set: 'westend_in', area: 'THE WEST END' }), Z('we_green', 1, 16, WW - 2, 28, { area: 'MAPLE GREEN' }),
    // the street
    P('streetlamp', 6, 9.15), P('streetlamp', 18, 9.15), P('streetlamp', 31, 9.15), P('streetlamp', 46, 9.15), P('streetlamp', 60, 9.15), P('streetlamp', 74, 9.15),
    P('streetlamp', 10, 14.8), P('streetlamp', 26, 14.8), P('streetlamp', 42, 14.8), P('streetlamp', 66, 14.8),
    L(6, 9.5, 26, '#ffd9a0'), L(18, 9.5, 26, '#ffd9a0'), L(31, 9.5, 26, '#ffd9a0'), L(46, 9.5, 26, '#ffd9a0'), L(60, 9.5, 26, '#ffd9a0'), L(74, 9.5, 26, '#ffd9a0'),
    L(28, 8.6, 34, '#ff9a6a'), L(10, 14.5, 24, '#ffd9a0'), L(42, 14.5, 24, '#ffd9a0'),
    W('poster', 3, 8, { read: 'we_orpheum' }), W('notice', 8, 8, { read: 'we_orpheum2' }), W('litwindow', 14, 8, { read: 'we_mattress' }), W('litwindow', 25, 8, { read: 'we_dinerwin' }),
    W('litwindow', 31.5, 8, { read: 'we_dinerwin' }), W('litwindow', 38, 8, { read: 'we_pawn' }), W('window', 48, 8, { read: 'we_depotwin' }), W('notice', 58, 8, { read: 'we_depotsign' }),
    W('litwindow', 67, 8), W('window', 70.5, 8), W('litwindow', 75, 8),
    X('we_diner', 28, 8, 'we_diner', 'door'), S('we_diner', 28.5, 9.6, 'down'),
    X('we_depot', 53, 8, 'we_depot', 'door', { needs: { item: 'depotcard' }, deny: 'we_depot_deny' }), S('we_depot', 53.5, 9.6, 'down'),
    P('car', 34, 10.4), P('van', 58, 10.4), P('car', 70, 12.6), P('newsbox', 24, 8.9), P('can', 36.6, 8.8), P('can', 61.4, 14.8), P('hydrant', 50, 14.8),
    P('busstop', 40, 14.4, { read: 'we_busstop' }), P('sign', 2.6, 9.4, { read: 'we_fence' }),
    // Maple Green
    P('tree', 6, 19), P('tree', 12, 25), P('tree', 30, 18), P('tree', 40, 26), P('tree', 48, 18), P('tree', 74, 18), P('tree', 74, 26), P('bush', 15, 17.5), P('bush', 52, 27),
    P('bench', 24, 21.2, { read: 'we_bench' }), P('bench', 36, 21.2), P('bench', 46, 24.6), P('pigeons', 33, 24), P('sign', 60.4, 21.4, { read: 'we_pond' }),
    P('chalkboard', 9, 21.2, { read: 'we_chalk' }), P('lawnchair', 70, 21.6),
    P('tree', 3, 17.5), P('tree', 16, 26.5), P('tree', 26, 26.5), P('tree', 35, 17.5), P('tree', 53, 19), P('tree', 60, 27), P('tree', 70, 26.5), P('tree', 77, 22),
    P('bush', 4, 24), P('bush', 28, 19.5), P('bush', 44, 18.5), P('bush', 50, 25.6), P('bush', 66, 26.8), P('bush', 72, 19.4),
    P('bench', 12, 23.8), P('bench', 52, 21.2, { read: 'we_bench2' }), P('bench', 64.4, 25.6), P('streetlamp', 22.4, 24.2), P('streetlamp', 55, 24.2), L(22.4, 24, 26, '#ffd9a0'), L(55, 24, 26, '#ffd9a0'),
    P('newsbox', 58, 14.6, { read: 'we_paper' }), P('can', 30.4, 24.8), P('pigeons', 66, 18.6),
  ];

  // ------------------------------------------------------------------ the people
  const ROSIE = who('ROSIE, WHO NEVER CLOSES', 'baker'), GARROW = who('INSPECTOR GARROW, NEW AVALON TRANSIT', 'mailman'), FENN = who('MRS. FENN, ON THE BENCH', 'granny');
  const MK = who('THE MATTRESS KINGDOM MAN', 'clerk'), CHALK = who('A GIRL WITH CHALK', 'kid'), WARDEN = who('A PARKING WARDEN', 'cop'), ANONW = who('AN ANON WHO LIVES HERE', 'intern'), BUSK = who('A BUSKER', 'tourist');
  objs.push(N('we_fenn', 'granny', 24.6, 22.4, { face: 'up' }), N('we_mk', 'clerk', 16.6, 9.6), N('we_kid', 'kid', 10.6, 22.6, { face: 'left' }), N('we_warden', 'cop', 64, 9.6, { face: 'left' }),
    N('anon_west', 'intern', 41.6, 15.2, { face: 'left' }), N('we_busker', 'tourist', 44.6, 9.6), N('we_feeder', 'birder', 34.6, 24.6, { face: 'right' }), N('we_jogger', 'jogger', 62, 23.4, { face: 'left' }));
  D.maps.westend = { name: 'THE WEST END', size: [WW, WH], theme: 'street', wallH: 14, dark: 0.55, dayDark: 0, outdoor: true, peaceful: true, music: 'night', dayMusic: 'day', paint, objs, facades, doors };
  D.places.push({ id: 'westend', name: 'THE WEST END (WEST OF YOUR FLAT)', map: 'westend', at: 'fromeast', req: { flag: 'westend_in' } });

  read('we_orpheum', 'sign', 'THE ORPHEUM', ['NOW SHOWING: THURSDAY (1999). HELD OVER BY POPULAR DEMAND.', 'The poster is a photograph of an empty street on a grey day. Under it, the small print: "NO END DATE."']);
  read('we_orpheum2', 'sign', 'A NOTICE', ['"THE ORPHEUM IS CLOSED FOR REFURBISHMENT." The notice is dated 1999. The boards over the doors have been painted over so many times they are smooth.']);
  read('we_mattress', 'note', 'MATTRESS KINGDOM (WEST)', ['Mattresses, standing up in rows like people waiting. Every tag faces the window: DO NOT REMOVE UNDER PENALTY OF LAW.', 'A sign: "OUR FIFTEENTH STORE." The anons only ever counted fourteen.']);
  read('we_dinerwin', 'note', 'ROSIE\'S ALL-NIGHT', ['Booths, a counter, a pie under a glass dome, and three men in transit uniforms who have clearly been here a very long time. OPEN 24 HOURS. A handwritten card: "WE HAVE NEVER CLOSED. WE HAVE NOTHING TO CLOSE FOR."']);
  read('we_pawn', 'note', 'PAWN & LOAN', ['In the window: watches that have stopped, a wedding dress, a trumpet, and a box of hand mirrors with a card on it in careful capitals: "REAL SILVER. BEFORE 1999. NOT FOR SALE."']);
  read('we_depotwin', 'note', 'THE DEPOT', ['Through the grimy window: forty buses in rows, every engine running, every light on, every seat empty. Not one driver. The exhaust goes up through a hole in the roof in a long grey sigh.']);
  read('we_depotsign', 'sign', 'NEW AVALON TRANSIT', ['WEST DEPOT. STAFF ONLY. ALL ROUTES RUN EAST. Under it, in a smaller hand, in marker: "all of them?"']);
  read('we_busstop', 'sign', 'A BUS STOP', ['ROUTE 0. WESTBOUND. NEXT BUS: 4 MIN.', 'A sticker on the glass: "IT HAS SAID 4 MIN SINCE MARCH." Another sticker: "WHICH MARCH."']);
  read('we_fence', 'sign', 'THE WORKS FENCE', ['ROAD CLOSED FOR WORKS. SINCE 1999. NO THROUGH ROUTE. NOTHING TO SEE.', 'There are no works. There is a fence, and past the fence the street goes grey and stops, like a sentence somebody did not finish.']);
  read('we_bench', 'plaque', 'A BENCH', ['A small brass plate: "IN MEMORY OF MAPLE STREET. 39 HOUSES. 1911-1999." Somebody has scratched the plate so many times trying to read the small print that there is no small print.']);
  read('we_pond', 'sign', 'THE POND', ['MAPLE GREEN POND. PLEASE DO NOT FEED THE DUCKS. There are no ducks.', 'Watch the ripples for ten seconds and you see it: the same ring goes out from the same reed, over and over, at the same speed. The water is on a loop.']);
  read('we_chalk', 'note', 'A CHALK MAP', ['A map in chalk on the path: streets with names. MAPLE STREET. ORCHARD WAY. THE CRESCENT. LITTLE MARKET. None of them are on any map of the city. The girl is drawing the houses in, one by one, with windows.']);

  D.scripts.we_fenn = [
    { if: { clue: 'we_maple' }, who: FENN, say: ['Number twelve. Blue door. A pear tree that never once gave a pear. I can see it if I close my eyes. That is the only place it is now.'] },
    { who: FENN, say: ['I sit here because this is where it was. Maple Street. Under the grass. Thirty-nine houses, and mine was number twelve.', 'In 1999 we all got a letter. "YOUR HOME IS BEING REVIEWED." Then the men in grey overalls, and a van, and a flat in Westview Court, rent free, for life. Very generous.',
      'And then nobody remembered the street. Not the post. Not the council. Not my own son. He says I grew up in a flat. I did not. I grew up under a pear tree.', 'Everybody in the West End came from somewhere that is not there now. Ask them. Most of them will say they cannot remember. That is how you know which ones are frightened.'], do: { clue: 'we_maple', obs: 2 } },
  ];
  D.scripts.we_mk = [
    { if: { clue: 'an_mattress' }, who: MK, say: ['You have had a look under your tag. I can tell. People who have looked stand differently near a mattress.', 'Fifteen shops. Fifteen. They only ever count fourteen because this one is on the West End, and nobody counts the West End.'] },
    { who: MK, say: ['Mattress Kingdom! Our fifteenth store! Every mattress comes with the tag, and the tag is the law.', 'Sales? Oh, we do not do sales. We do fittings. Every flat in Westview Court has one of ours. Free. With the flat.'] },
  ];
  D.scripts.we_kid = [
    { if: { clue: 'we_maple' }, who: CHALK, say: ['Mrs. Fenn showed you number twelve? I did it with a blue door. The pear tree is the hard bit. I keep drawing pears on it and she says no, it never had pears, that was the joke.'] },
    { who: CHALK, say: ['I am drawing the streets my nan talks about. She says they were here. Under the park.', 'Nobody else draws them, so they have to be somewhere, so I draw them. It rains, and I draw them again. I am very fast now.'] },
  ];
  D.scripts.we_warden = [
    { if: { flag: 'we_depot_in' }, who: WARDEN, say: ['Somebody was in the depot office. Not you, obviously. You would never. ...Move along.'] },
    { who: WARDEN, say: ['Move along. No, not anywhere in particular. Just: along. That is the whole of the job down this end. People stopping, and looking west, and me saying along.', 'The fence? Works. Since 1999. Very big works. You cannot see them because they are so big.'] },
  ];
  D.scripts.anon_west = [
    { if: { flag: 'we_depot_in' }, who: ANONW, say: ['>be anon\n>break into the bus depot\n>find out the buses are not broken, they are WAITING\nanon you are a legend. i am still not getting on one'] },
    { who: ANONW, say: ['>buy flat in west end because it is cheap\n>it is free\n>should have asked why it was free', 'the bus stop has said 4 MIN since march. i have been waiting since march. i am not even going anywhere. it is the principle'] },
  ];
  read('we_bench2', 'plaque', 'A BENCH', ['"IN MEMORY OF ORCHARD WAY." The plate is new. Somebody keeps unscrewing it, and somebody keeps putting it back.']);
  read('we_paper', 'note', 'THE WEST END GAZETTE', ['The free paper, a stack of it, never collected. Today\'s headline: NOTHING NEW IN THE WEST END. Yesterday\'s: NOTHING NEW IN THE WEST END. The weather is the same on every page.']);
  const FEED = who('A MAN WITH BREADCRUMBS', 'birder'), JOG = who('A JOGGER', 'jogger');
  D.scripts.we_feeder = [{ who: FEED, say: ['Pigeons. The only things that come west. They fly in over the fence, from the grey, and I have never once seen one fly back out.', 'I count them. There are always eleven. Even after the cat.'] }];
  D.scripts.we_jogger = [{ who: JOG, say: ['Laps of the Green. Eight a day. You cannot run west, there is the fence, and you cannot run east, the buses do not come back for you, so: laps.', 'I used to run along the river on Orchard Way. There is no river now. There is no Orchard Way. Still: eight laps.'] }];
  D.scripts.we_busker = [
    { who: BUSK, say: ['(A man with a guitar plays the same four bars, beautifully, over and over. When he gets to the end of the fourth, he starts the first again, as if he has never played it before.)', 'Requests? I only know the one. Everybody down this end only knows the one.'] },
  ];

  // ------------------------------------------------------------------ ROSIE'S ALL-NIGHT (inside)
  D.maps.we_diner = { name: 'ROSIE\'S ALL-NIGHT', size: [20, 12], theme: 'bakery', wallH: 9, dark: 0.35, dayDark: 0.2, music: 'home',
    paint: [['fill', '#'], ['k', 1, 1, 18, 9], ['k', 9, 10, 10, 11]],
    objs: [S('door', 9.5, 9.4, 'up'), X('out', 9, 11, 'westend', 'we_diner', { tw: 2 }), Z('we_dinerz', 0, 0, 19, 11, { area: 'ROSIE\'S ALL-NIGHT', set: 'we_diner_in' }), L(9.5, 5, 60, '#ffc890'),
      P('counter', 3, 0.9), P('counter', 5.6, 0.9, { read: 'we_pie' }), P('counter', 8.2, 0.9), P('oven', 11, 0.9), P('fridge', 13.4, 0.9), P('sink', 15.8, 0.9), P('tv', 17.6, 1.2, { read: 'we_dinertv' }),
      P('booth', 2.6, 6.4), P('booth', 6.4, 6.4), P('booth', 13.6, 6.4), P('booth', 17.2, 6.4), P('plant', 1.2, 9.2),
      N('we_rosie', 'baker', 7, 2.6), N('we_garrow', 'mailman', 13.6, 4.8, { face: 'down' }), N('we_driver1', 'mailman', 3, 3, { face: 'up' }), N('we_driver2', 'mailman', 9.6, 3, { face: 'up', dlg: 'we_driver1' })] };
  read('we_pie', 'note', 'THE PIE', ['A pie under a glass dome. A card: "TODAY\'S PIE." It is the same pie as yesterday. Rosie says it is the same pie as 1999 and laughs, and does not explain the joke.']);
  read('we_dinertv', 'note', 'THE TV', ['A programme about fishing, on mute. The same man has been catching the same fish since you came in.']);
  D.scripts.we_rosie = [
    { if: { flag: 'we_rosie' }, who: ROSIE, say: ['Garrow is the one with the pie and the pass. He takes the pass off his neck to eat. He says the lanyard gets in the gravy.', 'Coffee? On the house. No, not the Lull kind. I grind it myself. You can tell because you will still be you after.'] },
    { who: ROSIE, say: ['Rosie. Rosie\'s All-Night. I have not closed since 1999. Nobody has asked me to and nobody comes after midnight to make it worth closing.', 'The buses? Ha. They all go into the depot next door and never come out. Forty of them, engines on, day and night. The drivers sit at my counter. They are paid to sit at my counter.',
      'You want to know why? Inspector Garrow keeps the real timetable. He is in the corner booth with the pie. He keeps the depot pass on a lanyard and takes it off to eat, the lanyard gets in the gravy.'], do: { set: 'we_rosie' } },
  ];
  D.scripts.we_driver1 = [
    { who: 'A BUS DRIVER', say: ['Route 0, westbound. I am the driver. I have never driven it. Nobody has driven it.', 'Pay is very good. You sit here, you drink your coffee, you do not drive west. Best job in the city. I hate it. I do not know why I hate it.'] },
  ];
  who('A BUS DRIVER', 'mailman');
  D.scripts.we_garrow = [
    { if: { item: 'depotcard' }, who: GARROW, say: ['(He pats his chest for the lanyard, finds gravy, and decides the pass is probably in the office. He goes back to his pie.)'] },
    { if: { flag: 'we_rosie' }, say: ['Inspector Garrow, New Avalon Transit, in the corner booth, with the pie. The depot pass is on the seat beside him, on its lanyard, where it will not get in the gravy.', 'He is reading the timetable for a route that does not run, and moving his lips.'], ui: 'pocket', pick: { hard: 1, title: 'LIFT THE DEPOT PASS',
      say: ['You slide it off the seat while he chases a bit of crust round the plate. NEW AVALON TRANSIT. WEST DEPOT. INSPECTOR. ALL AREAS.', 'He says "lovely" to the pie. He means it.'], do: { give: 'depotcard', obs: 1 },
      fail: { say: ['He looks up. "Route 0? No, love. Never runs. Never has. Sit down, Rosie does a lovely pie."'] } } },
    { who: GARROW, say: ['Inspector Garrow. I inspect the buses. They are all there. Forty. Inspected.', 'Route 0? Westbound? No, love. Never runs. It is on the timetable so that it is on the timetable.'] },
  ];

  // ------------------------------------------------------------------ the depot office
  D.scripts.we_depot_deny = [{ say: ['NEW AVALON TRANSIT. WEST DEPOT. STAFF ONLY. A card reader by the door, a little red light.', 'The inspector\'s pass would open it. Inspector Garrow eats at Rosie\'s, next door but one.'] }];
  D.maps.we_depot = { name: 'THE WEST DEPOT: OFFICE', size: [18, 12], theme: 'office', wallH: 9, dark: 0.5, dayDark: 0.35, music: 'tense',
    paint: [['fill', '#'], ['c', 1, 1, 16, 9], ['c', 8, 10, 9, 11]],
    objs: [S('door', 8.5, 9.4, 'up'), X('out', 8, 11, 'westend', 'we_depot', { tw: 2 }), Z('we_depotz', 0, 0, 17, 11, { area: 'THE WEST DEPOT: OFFICE', set: 'we_depot_in' }), L(8.5, 5, 50, '#d8e4ff'),
      P('desk2', 5, 3.2, { read: 'we_logbook' }), P('cabinet', 12, 1.2, { id: 'we_cabinet', act: 'we_cabinet', label: 'READ' }), P('cabinet', 14.4, 1.2), P('plant', 1.4, 1.4), P('papers', 3, 7.6, { read: 'we_rota' }),
      W('mapboard2', 8.5, 0, { read: 'we_routemap' }), W('window', 3, 0, { read: 'we_hall' })] };
  read('we_logbook', 'note', 'THE LOGBOOK', ['"BUSES INSPECTED: 40. RUNNING: 40. IN SERVICE: 0. WESTBOUND JOURNEYS: 0. FUEL: 11,000 LITRES." Every day for years, in the same hand. The engines have to run, says a note: "FOR THE FIGURES."']);
  read('we_rota', 'paper', 'THE DRIVERS\' ROTA', ['Eighteen drivers, three shifts, every shift the same instruction: "REPORT TO ROSIE\'S. REMAIN AT ROSIE\'S. DO NOT DRIVE WEST. DO NOT DISCUSS ROUTE 0 WITH RESIDENTS."']);
  read('we_routemap', 'sign', 'THE ROUTE MAP', ['Every bus route in New Avalon in coloured lines. Every one starts at the West Depot, runs east along Main St, and ends somewhere on the far side of the city.', 'Not one line comes back west. Route 0 is printed in grey, westbound, and stops at the fence.']);
  read('we_hall', 'note', 'THE DEPOT HALL', ['Forty buses, idling. On the front of every one, the destination blind says the same thing: NOT IN SERVICE. The blinds have not been changed since they were fitted.']);
  D.scripts.we_cabinet = [
    { if: { clue: 'we_timetable' }, say: ['The real timetable. Route 0. NOT TO RUN.'] },
    { say: ['A filing cabinet, the top drawer marked TIMETABLES (CURRENT). It holds one sheet.', '"ROUTE 0 (WESTBOUND). NOT TO RUN. AUTHORITY: OFFICE OF CONTINUITY, 1999. REASON: RESIDENTS OF THE WEST END (REHOUSED FROM EDITED STREETS) ARE NOT TO BE MOVED IN BULK. NO RESIDENT IS TO BE RETURNED TO A FORMER ADDRESS, BY BUS OR OTHERWISE."',
      '"EASTBOUND SERVICES TO RUN AS NORMAL BUT TO DEPART EMPTY. THE BUSES MUST BE SEEN TO RUN."', 'Stapled behind it, a list of streets. Maple Street is fourth.'], do: { clue: 'we_timetable', obs: 3 } },
  ];

  // ------------------------------------------------------------------ what you carry, and what you find out
  D.items.depotcard = { name: 'A DEPOT PASS', desc: '"NEW AVALON TRANSIT. WEST DEPOT. INSPECTOR. ALL AREAS." On a lanyard with a gravy stain. Inspector Garrow\'s.' };
  Object.assign(D.clues, {
    we_maple: { kind: 'statement', title: 'NUMBER TWELVE, MAPLE STREET', text: 'Mrs. Fenn grew up at number twelve, Maple Street: blue door, a pear tree that never gave a pear. In 1999 a letter ("YOUR HOME IS BEING REVIEWED"), men in grey overalls, a free flat in Westview Court for life, and then nobody remembered the street. It is under Maple Green.', img: 'notes' },
    we_timetable: { kind: 'doc', title: 'ROUTE 0: NOT TO RUN', text: 'The West Depot\'s real timetable: "ROUTE 0 (WESTBOUND). NOT TO RUN. AUTHORITY: OFFICE OF CONTINUITY, 1999. RESIDENTS OF THE WEST END (REHOUSED FROM EDITED STREETS) ARE NOT TO BE MOVED IN BULK. NO RESIDENT IS TO BE RETURNED TO A FORMER ADDRESS." Eastbound buses depart empty: "THE BUSES MUST BE SEEN TO RUN."', img: 'stub' },
  });
  Object.assign(D.hyps, {
    h_we_holding: { a: 'we_timetable', b: 'we_maple', title: 'NOBODY IS MEANT TO LEAVE THE WEST END', text: 'When the Office of Continuity edits a street out of the city, it does not throw the people away. It rehouses them in the West End, rent free, for life, and takes away the buses, so that nobody ever goes back to stand where their house was and notice.', do: { obs: 3 } },
    x_we_kept: { a: 'we_maple', b: 'an_between', title: 'THEY KEPT THE HOUSES AND MOVED THE PEOPLE', text: 'The thirty-nine houses of Maple Street are stored on the floor with no number. The people who lived in them are stored in Westview Court. The Office keeps everything it removes. It just keeps the two halves apart.', do: { obs: 3 } },
  });
  if (D.feed) D.feed.push(
    { a: 'transit', t: 'Route 0 westbound: next bus 4 min. New Avalon Transit thanks you for your patience.', req: { flag: 'westend_in' } },
    { a: 'city', t: 'Works at the west end of Main St continue on schedule. There is no schedule.', req: { flag: 'westend_in' } },
  );
  QUEST('lastbus', 'LAST BUS', { flag: 'westend_in' }, [
    ['Ask at the all-night diner why the buses never go west.', { flag: 'we_rosie' }, 'Rosie\'s All-Night, on the West End\'s north side (west along Main St from your flat).'],
    ['Lift the depot inspector\'s pass.', { item: 'depotcard' }, 'Inspector Garrow, in the corner booth at Rosie\'s, with the pie. The pass is on the seat beside him.'],
    ['Get into the West Depot office.', { flag: 'we_depot_in' }, 'The depot door on the West End\'s north side. The pass opens it.'],
    ['Read the real timetable.', { clue: 'we_timetable' }, 'The filing cabinet in the depot office.'],
    ['Ask the woman on the bench where she used to live.', { clue: 'we_maple' }, 'Maple Green, across the road: Mrs. Fenn, on the bench with the brass plate.'],
    ['Pin it on your board: NOBODY IS MEANT TO LEAVE THE WEST END.', { hyp: 'h_we_holding' }, 'Your evidence board at home: the timetable and Mrs. Fenn\'s street.'],
  ], true);
})(typeof window !== 'undefined' ? window : globalThis);
