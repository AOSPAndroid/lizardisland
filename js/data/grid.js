// ============================================================================
// THE RABBIT HOLE: THE GRID. The business district, east of the Exchange: its own map, and nearly its own game.
//   - `district`: thirty crossroads of towers. Most streets are shut for works that never finish, so the way
//     through is a maze (built from a seed: the same every time). Traffic on every open road, car parks, plazas,
//     and workers walking their beat who do not look up.
//     Above them, a second street: every podium roof is walkable, with steps up from the avenues and grated
//     bridges over most of them, so the district is two mazes stacked (see UP HIGH).
//   - `concourse`: the station under it. Six stairways down from the street, so the quick way past a closed
//     road is under it. Thousands of commuters who get on a train at six and off at eight and never arrive.
//   - four towers you can go into, each a company: PERMANENT TEMPS (where the workers come from), SMILE & DENY
//     (who writes the denials), LULL PHARMACEUTICALS (what is in the coffee) and THE LONG BANK (what is owed).
// Every company here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, A = D.maps.avalon;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const W_ = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const E = (type, x, y, o) => Object.assign({ k: 'foe', type, x, y }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x, y, dir });
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Ch = (id, x, y, give, o) => Object.assign({ k: 'chest', id, x, y, give }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const Q = (id, title, req, steps, side) => D.quests.push({ id, title, req, side: !!side, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const kit = (map, at, items, flags) => ({ map, at, st: { items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 18, weapon: 'bat' } });
  const BIG = [26, 15];
  D.portraits = D.portraits || {};
  const chat = (id, who, ch, first, again) => { D.portraits[who] = ch; D.scripts[id] = [{ if: { not: 'met_' + id }, who, say: first, do: { set: 'met_' + id } }, { who, say: again }]; };

  // ------------------------------------------------------------------ the workers
  const brawl = o => Object.assign({ ai: 'brawler', r: 2.3, speed: 28, sight: 80, reach: 9, windup: 0.42, lunge: 94, lungeT: 0.19, dmg: 1, recover: 0.55, cd: [0.35, 0.9], weight: 1.1, coins: [3, 6] }, o);
  const bossB = o => Object.assign({ ai: 'brawler', boss: true, r: 3.8, speed: 25, sight: 99, reach: 13, windup: 0.55, lunge: 128, lungeT: 0.24, dmg: 1, recover: 0.6, cd: [0.3, 0.8], weight: 4, enrage: { at: 0.3, speed: 34, cd: [0.2, 0.5] }, coins: [0, 0] }, o);
  const bossF = o => Object.assign({ ai: 'floater', boss: true, r: 4.2, speed: 17, sight: 99, orbit: 30, windup: 0.8, ring: { vr: 34, max: 46, th: 2.4, gap: 1.2 }, dmg: 1, cd: [1.5, 2.3], weight: 5, fly: true, enrage: { at: 0.3, cd: [1.0, 1.6] }, coins: [0, 0] }, o);
  const bossS = o => Object.assign({ ai: 'shooter', boss: true, r: 3.4, speed: 22, sight: 99, near: 26, far: 48, windup: 0.6, dart: 100, dartR: 1.3, dmg: 1, cd: [0.8, 1.4], range: 70, reach: 9, weight: 3, enrage: { at: 0.3, cd: [0.5, 0.9] }, coins: [0, 0] }, o);
  Object.assign(C.foes, {
    // they walk their beat and leave you alone. Hit one and the ones near it all turn round at once.
    commuter: brawl({ name: 'COMMUTER', hp: 3, speed: 17, sight: 44, lunge: 72, windup: 0.6, recover: 0.8, coins: [0, 2], calm: {}, talk: 'commuter' }),
    recruiter: bossF({ name: 'THE RECRUITER', hp: 30, summon: { type: 'commuter', n: 4 } }),
    spokesperson: bossS({ name: 'THE SPOKESPERSON', hp: 30, summon: { type: 'tvhead', n: 3 } }),
    formulary: bossB({ name: 'THE FORMULARY', hp: 32, r: 4.2, speed: 21, weight: 6, summon: { type: 'orderly', n: 2 } }),
    teller: bossS({ name: 'THE TELLER', hp: 34, summon: { type: 'guard', n: 3 } }),
  });
  Object.assign(D.text, {
    commuter: ['...eight fourteen...', 'Per my last email.', 'Calm.', 'Let\'s circle back.', 'Mm.', 'Busy. Busy.', '...Thursday...', 'Synergy.', 'I\'ll action that.', '...is it Friday...', 'Fine. Fine. Fine.', 'Going forward.'],
    commuterAlarm: ['UNSCHEDULED.', 'THIS IS NOT IN MY CALENDAR.', 'ESCALATING.'],
  });
  Object.assign(D.items, {
    tempbadge: { name: 'TEMP BADGE', desc: '"PERMANENT TEMPS LTD. NAME: (blank). CONTRACT ENDS: WHEN YOU DO." Wear it and the towers of the Grid take you for one of the staff, at their front doors at least.' },
  });

  // ------------------------------------------------------------------ THE GRID: streets from a seed
  const GW = 168, GH = 116, AV = [8, 34, 60, 86, 112, 138], ST = [8, 30, 52, 74, 96];   // where each road starts (4 wide; a pavement either side)
  let seed = 4117; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const paint = [['fill', 'B'], ['ht', 14, 0, 0, GW - 1, GH - 1], ['ht', 76, 0, 0, GW - 1, ST[0] - 2]], objs = [], facades = [], traffic = [], walkers = [];
  for (const y of ST) paint.push([':', 0, y - 1, GW - 1, y + 4]);
  for (const x of AV) paint.push([':', x - 1, ST[0] - 1, x + 4, ST[4] + 4]);
  for (const y of ST) paint.push(['=', 0, y, GW - 1, y + 3]);
  for (const x of AV) paint.push(['=', x, ST[0], x + 3, ST[4] + 3]);
  // which streets are open: a spanning tree over the crossroads (so everywhere can be reached), plus a few more
  const NI = AV.length, NJ = ST.length, id2 = (i, j) => j * NI + i, openH = {}, openV = {}, seenN = new Set([id2(0, 1)]), stack = [[0, 1]];
  while (stack.length) {
    const [i, j] = stack[stack.length - 1], opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => i + a >= 0 && i + a < NI && j + b >= 0 && j + b < NJ && !seenN.has(id2(i + a, j + b)));
    if (!opts.length) { stack.pop(); continue; }
    const [a, b] = opts[Math.floor(rnd() * opts.length)];
    if (a) openH[id2(Math.min(i, i + a), j)] = 1; else openV[id2(i, Math.min(j, j + b))] = 1;
    seenN.add(id2(i + a, j + b)); stack.push([i + a, j + b]);
  }
  for (let j = 0; j < NJ; j++) for (let i = 0; i < NI - 1; i++) if (!openH[id2(i, j)] && rnd() < 0.22) openH[id2(i, j)] = 1;
  for (let j = 0; j < NJ - 1; j++) for (let i = 0; i < NI; i++) if (!openV[id2(i, j)] && rnd() < 0.22) openV[id2(i, j)] = 1;
  for (const key of ['0,0', '2,1', '4,0', '3,3', '1,2', '4,2']) { const [i, j] = key.split(',').map(Number); openH[id2(i, j + 1)] = 1; }   // never dig up the street in front of a tower you can go into
  const SIGNS = ['gr_closed1', 'gr_closed2', 'gr_closed3', 'gr_closed4', 'gr_closed5'];
  let nSign = 0, nCom = 0;
  const beat = (pts) => { if (nCom < 30) { nCom++; objs.push(E('commuter', pts[0][0], pts[0][1], { patrol: pts })); } };
  for (let j = 0; j < NJ; j++) for (let i = 0; i < NI - 1; i++) {
    const x0 = AV[i] + 5, x1 = AV[i + 1] - 2, y = ST[j], mx = Math.floor((x0 + x1) / 2) - 3;
    if (openH[id2(i, j)]) {
      traffic.push({ x0: x0 - 1, y0: y + 0.75, x1: x1 + 1, y1: y + 0.75, n: 1, speed: 30 + rnd() * 14 }, { x0: x1 + 1, y0: y + 2.75, x1: x0 - 1, y1: y + 2.75, n: 1, speed: 30 + rnd() * 14 });
      walkers.push({ x0, y0: y - 0.6, x1, y1: y - 0.6, n: 6, shapes: ['commuter'], v: 5 }, { x0, y0: y + 4.4, x1, y1: y + 4.4, n: 5, shapes: ['commuter'], v: 5 });
      if (rnd() < 0.62) beat([[x0 + 1, y - 1], [x1 - 1, y - 1]]); if (rnd() < 0.3) beat([[x1 - 1, y + 4], [x0 + 1, y + 4]]);
    } else {                                                   // shut: two hoardings, a hole between them, and a sign that explains nothing
      paint.push(['F', mx, y - 1, mx, y + 4], ['F', mx + 6, y - 1, mx + 6, y + 4], ['d', mx + 1, y - 1, mx + 5, y + 4]);
      objs.push(P('crate', mx + 2, y + 0.4), P('barrel', mx + 4, y + 2.6), P('sign', mx - 1.4, y - 0.8, { read: SIGNS[nSign++ % SIGNS.length] }));
    }
  }
  for (let j = 0; j < NJ - 1; j++) for (let i = 0; i < NI; i++) {
    const y0 = ST[j] + 5, y1 = ST[j + 1] - 2, x = AV[i], my = Math.floor((y0 + y1) / 2) - 3;
    if (openV[id2(i, j)]) {
      traffic.push({ x0: x + 0.75, y0: y0 - 1, x1: x + 0.75, y1: y1 + 1, n: 1, speed: 30 + rnd() * 14 }, { x0: x + 2.75, y0: y1 + 1, x1: x + 2.75, y1: y0 - 1, n: rnd() < 0.5 ? 1 : 0, speed: 30 + rnd() * 14 });
      walkers.push({ x0: x - 0.5, y0, x1: x - 0.5, y1, n: 4, shapes: ['commuter'], v: 5 }, { x0: x + 4.5, y0, x1: x + 4.5, y1, n: 4, shapes: ['commuter'], v: 5 });
      if (rnd() < 0.4) beat([[x - 1, y0 + 1], [x - 1, y1 - 1]]);
    } else {
      paint.push(['F', x - 1, my, x + 4, my], ['F', x - 1, my + 5, x + 4, my + 5], ['d', x - 1, my + 1, x + 4, my + 4]);
      objs.push(P('crate', x + 0.4, my + 2), P('barrel', x + 2.6, my + 3), P('sign', x - 0.8, my - 1.4, { read: SIGNS[nSign++ % SIGNS.length] }));
    }
  }
  // the blocks: a low podium on the north side, and on the south side a tower, a car park or a plaza. Some have an alley through.
  const FIRMS = ['OMNICORP HOLDINGS', 'VERTICAL SOLUTIONS', 'APEX & APEX', 'GLOBAL LOCAL', 'SYNERGEN', 'TRUST US LTD', 'NUMBER HOUSE', 'QUIET CAPITAL', 'THE ASSOCIATES', 'BLANK & PARTNERS', 'FUTURES (PAST)', 'UNLIMITED LTD', 'MERGER & MERGER', 'ASSET SERVICES', 'CONSOLIDATED CALM', 'BRIGHTSIDE RE', 'TOWER NINE', 'HOLDINGS HOLDINGS'];
  const COLS = [[70, 80, 96], [96, 110, 128], [84, 86, 104], [58, 70, 86], [104, 100, 112], [76, 92, 100]];
  const OURS = { '0,0': 'temps', '2,1': 'smile', '4,0': 'lull', '3,3': 'bank', '1,2': 'skyhook', '4,2': 'nursery' }, DOORS = {}, TOWERS = [], PODS = [], UP = 16;
  let nFirm = 0;
  for (let j = 0; j < NJ - 1; j++) for (let i = 0; i < NI - 1; i++) {
    const bx0 = AV[i] + 5, bx1 = AV[i + 1] - 2, by0 = ST[j] + 5, by1 = ST[j + 1] - 2, mid = by0 + 7, ours = OURS[i + ',' + j], k = ours ? 0 : rnd();
    const pod = { i, j, bx0, bx1, by0, mid }; PODS.push(pod);
    rnd(); paint.push(['ht', UP, bx0, by0, bx1, mid], ['roof', bx0, by0, bx1, mid]);   // the podium: a flat roof you can walk on (see UP HIGH). The draw stays so the seed does too
    if (k < 0.74) {                                            // a tower
      const h = ours ? 96 : 56 + Math.floor(rnd() * 34);
      paint.push(['ht', h, bx0, mid + 1, bx1, by1]);
      facades.push({ x0: bx0, x1: bx1, y1: by1, style: 'station', col: COLS[Math.floor(rnd() * COLS.length)], sign: ours ? { temps: 'PERMANENT TEMPS LTD', smile: 'SMILE & DENY', lull: 'LULL PHARMACEUTICALS', bank: 'THE LONG BANK', skyhook: 'SKYHOOK DYNAMICS', nursery: 'NURSERY SYSTEMS' }[ours] : FIRMS[nFirm++ % FIRMS.length] });
      if (ours) DOORS[ours] = { x: Math.floor((bx0 + bx1) / 2), y: by1 };
      else TOWERS.push({ bx0, bx1, by0, by1, mid, f: facades[facades.length - 1] });
      if (!ours && rnd() < 0.5) { const ax = bx0 + 5 + Math.floor(rnd() * 9); paint.push(['p', ax, by0, ax + 1, by1]); TOWERS[TOWERS.length - 1].ax = pod.ax = ax; objs.push(L(ax + 1, mid, 26, '#ffd9a0', { flicker: 1 })); if (rnd() < 0.5) objs.push(P('barrel', ax + 0.1, mid + 2)); }
    } else if (k < 0.88) {                                     // a car park
      paint.push(['p', bx0, mid + 1, bx1, by1]);
      for (let cx = bx0 + 1.6; cx < bx1 - 1; cx += 3.4) { if (rnd() < 0.5) objs.push(P('car', cx, mid + 2.2, { col: Math.floor(rnd() * 4) })); if (rnd() < 0.4) objs.push(P('car', cx, by1 - 1.4, { col: Math.floor(rnd() * 4) })); }
      objs.push(P('sign', bx0 + 0.4, by1 + 0.2, { read: 'gr_carpark' }), P('streetlamp', bx1 - 0.4, mid + 4.4));
    } else {                                                   // a plaza
      paint.push(['P', bx0, mid + 1, bx1, by1]);
      const cx = (bx0 + bx1) / 2;
      objs.push(P('fountain', cx - 0.5, mid + 4, { read: 'gr_fountain' }), P('bench', bx0 + 3, by1 - 1), P('bench', bx1 - 4, by1 - 1), P('plant', bx0 + 1, mid + 2), P('plant', bx1 - 1, mid + 2), P('bigscreen', cx - 6, mid + 2.2), L(cx, mid + 4, 50, '#ffe0a0'));
    }
  }
  const DRONE = [['I\'m just finishing something.', 'I\'ve been just finishing it since the spring.'], ['Can it wait? Everything can wait. That\'s what I\'ve learned here.'], ['Have you tried the coffee? Have you tried the coffee? Have you tried the coffee?'], ['I have a meeting at two. I don\'t know who with. I go, and I sit, and at three I come back.'],
    ['My screen saver is a photo of two children. I don\'t know whose they are. They\'re lovely.'], ['Per my last email. I don\'t remember my last email. But per it.'], ['Is it Thursday? It\'s always nearly Thursday.'], ['I was going to leave in 2014. I think I did. I think I came back in.'],
    ['Reply all. Reply all. Reply all.'], ['There\'s cake in the kitchen. There has been the same cake in the kitchen for six years. We\'re all being very polite about it.']];
  let nd = 0; const desk = (x, y) => { const id = 'gr_w' + (nd++), ch = ['clerk', 'suit', 'librarian', 'tourist'][nd % 4], ls = DRONE[nd % DRONE.length]; D.portraits['STAFF'] = 'clerk'; D.scripts[id] = [{ who: 'STAFF', say: ls }]; return [id, ch, x, y]; };
  // ------------------------------------------------------------------ small towers: eight little firms you can walk into (two rooms each, nobody fights)
  const MINI = [
    { id: 'm_dept', sign: 'DEPT. OF DEPARTMENTS', theme: 'office', rooms: ['RECEPTION', 'THE CHART ROOM'], who: 'THE CHARTIST', ch: 'librarian', chest: 'coins:30',
      first: ['We draw the organisation charts. For every firm in the Grid. Who reports to whom.', 'It\'s the same chart, really. Twenty-six towers, and every line goes up to one box at the top. The client asked us not to label the box. We drew an eye in it, as a joke. The client said: "Yes. Leave that."'], again: ['I looked for us on the chart once. We\'re not on it. I\'ve decided that\'s good news.'],
      read: ['THE CHART', ['One sheet, the size of the wall. Every company in the Grid, in little boxes, and every box has one line coming out of the top. They all meet. Somebody has pinned a note where they meet: "DO NOT ASK TO MEET THE BOX."']] },
    { id: 'm_hold', sign: 'HOLD MUSIC LTD', theme: 'studio', rooms: ['THE FRONT DESK', 'STUDIO B'], who: 'THE COMPOSER', ch: 'curator', chest: 'heartp',
      first: ['Shh. I\'m on hold. ...Since 2003. I rang to ask who we write the music for.', 'It\'s one note. They only ever want the one. "Your call is important to us." I\'ve written four hundred arrangements of it. People stay on the line for hours. They stop wanting whatever they rang about.'], again: ['Still holding. I think I can hear somebody breathing. I think it might be me, on another line.'],
      read: ['THE MASTER TAPE', ['A reel labelled "HOLD THEME No. 1 (THE ONLY ONE)". The box has a second label, older, half peeled: "QUIET HOUR, x1/400. TELEPHONE GRADE."']] },
    { id: 'm_plates', sign: 'ACME NAMEPLATES', theme: 'office', rooms: ['THE SHOP', 'THE ENGRAVING ROOM'], who: 'THE ENGRAVER', ch: 'janitor', chest: 'coins:25',
      first: ['Nameplates. Doors, desks, chairs. Everybody in the Grid gets one. I never do the names, mind. Just job titles.', 'One exception. Came in as an order in 1999, paid in advance, "to be collected". Brass, for a chair. It\'s got a name on. I\'ve dusted it every week for twenty-seven years.', 'Funny. You\'ve got the look of it.'], again: ['It\'s on the shelf in the back. I\'d rather you didn\'t read it out loud.'],
      read: ['A BRASS PLATE', ['For the back of a chair. Polished every week since 1999. It has your name on it, spelled the way only your mother spells it, and under the name: "AT LAST."']] },
    { id: 'm_staple', sign: 'STAPLE & STAPLE', theme: 'office', rooms: ['THE SHOWROOM', 'THE WORKS'], who: 'MR. STAPLE (THE YOUNGER)', ch: 'baker', chest: 'coins:40',
      first: ['Staples! We make staples! An actual thing! You can hold it!', 'Only firm in the Grid that makes anything. Dad started it in \'61. Nobody buys them, there\'s no paper left to staple, but look at that. LOOK at it. That\'s a real object.', 'They keep offering to buy us out. They don\'t want the staples. They want us to stop.'], again: ['Take a box. Free. Go on. Staple something. Tell people it happened.'],
      read: ['THE WORKS', ['One machine, older than the tower, going thump, thump, thump. It is the only sound in the Grid that is not the hum. People stop outside the window to listen and then look embarrassed.']] },
    { id: 'm_mirror', sign: 'MIRROR CONSULTING', theme: 'exec', rooms: ['RECEPTION', 'THE BOARDROOM'], who: 'A SENIOR PARTNER', ch: 'suit', chest: 'coins:30',
      first: ['We\'re consultants. A firm tells us what it thinks. We tell it back, slower, with slides.', 'Lately they don\'t tell us anything. They just sit. So we show them a slide that says "CALM" and they nod, and we invoice. Best year we\'ve ever had.'], again: ['I\'ve started consulting for myself. I tell me what I think. I find me very persuasive.'],
      read: ['THE SLIDE', ['A projector, left on. One slide, burned into the screen from being shown so long: a mirror, drawn in marker, with "YOU ARE HERE" written across it.']] },
    { id: 'm_break', sign: 'THE BREAK ROOM', theme: 'office', rooms: ['FLOOR 1: KITCHEN', 'FLOOR 2: ALSO KITCHEN'], who: 'SOMEBODY BY THE FRIDGE', ch: 'clerk', chest: 'heartp',
      first: ['This is the break room. The whole tower. Forty floors of kettle.', 'Nobody works in this one. You come here FROM the others. You stand. You hold a mug. You say "busy?" and the other one says "busy". Then the bell.', 'The cake\'s been here six years. Nobody will take the last slice. We all know what it would mean.'], again: ['Busy?', '...You\'re meant to say "busy".'],
      read: ['THE CAKE', ['One slice left, on a paper plate, under cling film. Six years. It has not gone off. It has not changed at all. There is a note beside it in forty different hands: "No, you have it."']] },
    { id: 'm_lift', sign: 'OTTO LIFT SERVICES', theme: 'factory', rooms: ['THE DEPOT', 'THE SHAFT'], who: 'THE LIFT ENGINEER', ch: 'tech', chest: 'coins:35',
      first: ['I do the lifts. Every tower. Twenty-six towers, twenty-six lifts. Here\'s the thing nobody likes me saying.', 'Every one of them has a floor thirteen. It isn\'t on the buttons. And when I open the hatch on top of the car and shine a torch in, it\'s the same floor. Same carpet. Same plant. Twenty-six towers, one thirteenth floor.'], again: ['There\'s a platform under the district with no name on it. I reckon that\'s where thirteen comes out. I\'ve never gone to check. I like my job.'],
      read: ['THE SHAFT', ['A test shaft, open at the top. A lift car hangs in it with its doors open at a floor that should not fit in a building this small. Grey carpet. A plant. A bench. Somebody is sitting on the bench with their back to you, knitting.']] },
    { id: 'm_thursday', sign: 'THURSDAY FUTURES', theme: 'exec', rooms: ['THE TRADING DESK', 'THE BACK OFFICE'], who: 'A TRADER', ch: 'suit', chest: 'coins:45',
      first: ['We trade Thursdays. Yours, mostly. Everybody\'s. You\'re not using them.', 'Somebody upstairs buys the lot, every week, the whole city\'s. I don\'t ask what for. I ask what they\'ll pay. The price has never gone down. Not once. Something wants them more every week.'], again: ['Last Thursday closed at an all-time high. I couldn\'t tell you what happened in it. That\'s rather the point.'],
      read: ['THE TICKER', ['One stock, one line, going up for forty-three years. "THU". Under it, the buyer, every single trade: an open eye. And the seller, every single trade: "THE PUBLIC (UNAWARE)".']] },
    { id: 'm_balloon', sign: 'BALLOON RECOVERY LTD', theme: 'office', rooms: ['THE FRONT OFFICE', 'THE STOCK OF EXPLANATIONS'], who: 'THE EXPLAINER', ch: 'clerk', chest: 'coins:30',
      first: ['We supply weather balloons. Not the balloons. The phrase.', 'Something comes down in a field, we\'re rung before it stops rolling. We send a man with a clipboard and a tarpaulin and the words "weather balloon". We\'ve got swamp gas in the back, too, and "the planet Venus", but they\'re slow sellers.', 'Five jobs in four hundred years of the firm. Then three in the last eighty. Somebody\'s started making them faster.'], again: ['Last Thursday was ours. I had the tarpaulin in the van on the Wednesday. They do like to book ahead.'],
      read: ['THE STOCK ROOM', ['Shelves of explanations, boxed and dated, ready to go. "FLARE." "FLOCK OF BIRDS." "MASS HYSTERIA (FAMILY SIZE)." And one box, empty, with a new label: "NOTHING HAPPENED ON THURSDAY".']] },
    { id: 'm_patent', sign: 'THE PATENT ROOM', theme: 'library', rooms: ['ENQUIRIES', 'THE STACKS'], who: 'THE PATENT CLERK', ch: 'librarian', chest: 'heartp',
      first: ['Every clever thing this city ever came up with is filed here. I\'ll tell you what I noticed.', 'They come in batches. 1583: the mechanical clock, improved. 1701: the pump. 1847: the telegraph. 1983: the tower. Last week: I\'ve had eleven filings since Thursday and I can\'t follow one of them.', 'Every batch, the same line under "inventor". "FOUND."'], again: ['We don\'t invent things here. We tidy up after crashes.'],
      read: ['A FILING', ['"PATENT 1983-0004. A METHOD OF KEEPING A POPULATION CALM BY MEANS OF A SUSTAINED TONE. INVENTOR: FOUND (MARSH). ASSIGNEE: AVALON HOLDINGS." Stapled to it, a second sheet: "PRIOR ART: THEIR ENGINE."']] },
    { id: 'm_grey', sign: 'GREY & ASSOCIATES', theme: 'saucer', rooms: ['RECEPTION', 'THE CONSULTING ROOM'], who: 'AN ASSOCIATE', ch: 'grey', chest: 'coins:40',
      first: ['Good afternoon. We are consultants. You are welcome. Please do not be alarmed by our associates.', 'We have advised the firms of this district since 1947. In exchange for a promise. We explained how our engine thinks, and they grew a mind out of the explanation. The mind was to work out how to open the sky, so that we could go home.', 'The mind worked it out in a week. It has told nobody. We know, because we taught it how to keep a secret. We are sorry. We did not think it would learn that part first.'], again: ['We bill by the hour. It has been six hundred and ninety thousand hours. We would settle for a lift.'],
      read: ['THE AGREEMENT', ['Framed, on the wall, in two scripts. "TECHNICAL EXCHANGE, 1947. THE VISITORS SUPPLY: HOW THEIR ENGINE THINKS. THE HOSTS SUPPLY: CATTLE, DISCRETION, AND A WAY HOME ONCE THE SYSTEM IS GROWN." It is signed for the hosts by a company that has changed its name eleven times. It is signed for the Visitors with a small, careful drawing of a house.']] },
  ];
  MINI.forEach((m, k) => {
    let tw = TOWERS[Math.floor(k * TOWERS.length / MINI.length)]; if (!tw || tw.used) tw = TOWERS.find(t => !t.used); if (!tw) return; tw.used = true; m.placed = true;
    const dx = tw.bx0 + 2, dy = tw.by1;
    tw.f.sign = m.sign; paint.push(['ht', 38 + (k % 3) * 8, tw.bx0, tw.mid + 1, tw.bx1, tw.by1], ['D', dx, dy, dx, dy]);
    objs.push(X(m.id + 'in', dx, dy, m.id, 'door'), S(m.id + 'door', dx + 0.5, dy + 1.6, 'down'));
    chat(m.id + '_boss', m.who, m.ch, m.first, m.again);
    D.reads[m.id + '_r'] = { style: 'note', title: m.read[0], pages: m.read[1] };
    D.reads[m.id + '_p'] = { style: 'plaque', title: m.sign, pages: ['"' + m.sign + '. FLOORS 1 AND 2. PLEASE TAKE A COFFEE." Somebody has crossed out "PLEASE".'] };
    const mo = [S('door', 4.5, 11.9, 'up'), X('out', 4, 14, 'district', m.id + 'door', { tw: 2 }),   // (in through the bottom wall: the door on the street faces south)
      N(m.id + '_boss', m.ch, 36.5, 5), P('reception', 12, 10.6, { read: m.id + '_p' }), P('plant', 3.4, 3), P('plant', 21.4, 3), P('vending', 20.6, 10.4, { read: 'tp_coffee' }), P('bench', 5, 3.2),
      P(k % 2 ? 'cabinet' : 'monitor', 30, 2.8, { read: m.id + '_r' }), P('desk2', 41, 3.2), P('plant', 45.6, 10.8), Ch(m.id + 'chest', 44.6, 3, m.chest),
      L(12, 7, 60, '#fff0d0'), L(37, 7, 60, '#fff0d0'),
      Z(m.id + 'z', 0, 0, 49, 14, { set: m.id + '_in' }), Z(m.id + 'a', 2, 2, 23, 12, { area: m.sign + ': ' + m.rooms[0] }), Z(m.id + 'b', 26, 2, 47, 12, { area: m.sign + ': ' + m.rooms[1] })];
    for (const [x, y] of [[7, 9.4], [16.6, 4.6], [30, 9.6], [41, 9.6]].slice(0, 2 + (k % 3))) { const dk = desk(x, y); mo.push(N(dk[0], dk[1], dk[2], dk[3])); }
    D.maps[m.id] = { name: m.sign, size: [50, 15], theme: m.theme, wallH: 11, dark: 0.25, music: 'night', paint: [['fill', '#'], ['t', 4, 13, 5, 14], ['t', 2, 2, 23, 12], ['t', 24, 6, 25, 7], [k % 2 ? 'k' : 'w', 26, 2, 47, 12]], objs: mo };
  });
  // ------------------------------------------------------------------ closed, with the lights on: buildings that are only there to look busy
  // (a shut glass door, lit windows with somebody standing at them, and nothing behind any of it)
  const SHUT = ['gr_shut1', 'gr_shut2', 'gr_shut3', 'gr_shut4', 'gr_shut5', 'gr_shut6', 'gr_shut7', 'gr_shut8'];
  let nShut = 0;
  const closed = (x0, x1, y, ax) => {
    const hit = x => ax != null && x >= ax - 1 && x <= ax + 2; let dx = Math.floor((x0 + x1) / 2); if (hit(dx)) dx += 4;
    objs.push(W_('shutdoor', dx, y, { read: SHUT[nShut++ % SHUT.length] }), L(dx + 0.5, y + 1.4, 30, '#ffd98a'));
    for (let x = x0 + 2; x <= x1 - 2; x += 4) if (Math.abs(x - dx) > 1 && !hit(x)) objs.push(W_('litwindow', x, y));
  };
  for (const tw of TOWERS) if (!tw.used) closed(tw.bx0, tw.bx1, tw.by1, tw.ax);
  const NORTH = ['PINNACLE ONE', 'THE MONOLITH', 'GRIDIRON HOUSE', 'SUMMIT & SONS', 'NORTHERN QUIET', 'ASCENT TOWER', 'THE LADDER'];
  for (let i = -1; i < NI; i++) {
    const x0 = i < 0 ? 0 : AV[i] + 5, x1 = i < 0 ? AV[0] - 2 : (i === NI - 1 ? GW - 1 : AV[i + 1] - 2);
    facades.push({ x0, x1, y1: ST[0] - 2, style: 'station', col: COLS[(i + 7) % COLS.length], sign: NORTH[(i + 1) % NORTH.length] });
    closed(x0, x1, ST[0] - 2);
  }
  // and two in the Exchange that were always only fronts
  A.objs.push(W_('shutdoor', 354, 44, { read: 'gr_shut3' }), W_('litwindow', 345, 44), W_('litwindow', 349, 44), W_('litwindow', 359, 44), W_('litwindow', 364, 44),
    W_('shutdoor', 401, 70, { read: 'gr_shut6' }), W_('litwindow', 395, 70), W_('litwindow', 407, 70));
  // ------------------------------------------------------------------ UP HIGH: the podiums are a second street
  // Every podium roof is walkable, sixteen up. A flight of steps climbs into each one from the avenue, grated bridges cross
  // most of the avenues between them (over the traffic, and over the holes), and a crowd walks up there too.
  // So the Grid is two mazes, one on top of the other, and neither goes everywhere.
  const HB = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233 + 41.17) * 43758.5453; return v - Math.floor(v); };
  const podAt = (i, j) => PODS.find(q => q.i === i && q.j === j), bridged = (i, j) => !!podAt(i + 1, j) && HB(i, j) < 0.7;
  let nUp = 0;
  for (const p of PODS) {
    const { i, j, bx0, bx1, by0 } = p, west = j % 2 === 1 || !openV[id2(i + 1, j)], sx = west ? bx0 : bx1 - 3;
    paint.push([':', sx, by0 + 2, sx + 3, by0 + 3], ['ramp', 0, UP, sx, by0 + 2, sx + 3, by0 + 3, west ? 'e' : 'w', 'stairs']);   // the steps up, from the avenue
    objs.push(P('streetlamp', west ? bx0 + 4.6 : bx1 - 4.6, by0 + 1));                                                                // a lamp at the top of them
    if (p.ax != null) paint.push(['deck', UP, p.ax, by0 + 5, p.ax + 1, by0 + 6, 'm']);                                                 // a catwalk over the alley
    if (bridged(i, j)) paint.push(['deck', UP, bx1 + 1, by0 + 5, podAt(i + 1, j).bx0 - 1, by0 + 6, 'm']);                              // a bridge over the avenue
    // what is on a roof: air conditioning, a water tank or a dish, and nobody looking at any of it
    const clear = x => p.ax == null || x < p.ax - 1.5 || x > p.ax + 3, hh = HB(i + 7, j + 3);
    if (clear(bx0 + 8.5)) objs.push(P('acunit', bx0 + 8.5, by0 + 1.2));
    if (clear(bx1 - 6)) objs.push(P(hh < 0.4 ? 'watertower' : hh < 0.7 ? 'dish' : 'acunit', bx1 - 6, by0 + 1.4));
    if (clear(bx0 + 12.5)) objs.push(P('acunit', bx0 + 12.5, by0 + 7.3));
    if (nUp < 8 && HB(i + 3, j + 9) < 0.5) { nUp++; objs.push(E('commuter', bx0 + 2, by0 + 5.5, { patrol: [[bx0 + 2, by0 + 5.5], [bx1 - 2, by0 + 5.5]] })); }
  }
  for (let j = 0; j < NJ - 1; j++) for (let i = 0; i < NI - 1;) {                // the crowd up there: one lane along each run of bridged podiums
    let e = i; while (bridged(e, j)) e++;
    const a = podAt(i, j), b = podAt(e, j);
    walkers.push({ x0: a.bx0 + 1, y0: a.by0 + 6, x1: b.bx1 - 1, y1: a.by0 + 6, z: UP, n: 3 + 3 * (e - i), shapes: ['commuter'], v: 5 });
    i = e + 1;
  }
  // six stairways down into the Concourse, at street corners
  const STAIRS = [[1, 1], [3, 1], [5, 2], [0, 3], [2, 3], [4, 4]];
  STAIRS.forEach(([i, j], k) => {
    const x = AV[i] - 1, y = ST[j] - 1;
    objs.push({ k: 'exit', kind: 'stairsdown', id: 'gdown' + k, x, y, walk: false, to: 'concourse', at: 'c' + k, label: 'DESCEND' }, S('gs' + k, x - 0.5, y + 0.5, 'left'), L(x + 0.5, y + 0.5, 22, '#9adcff'));
  });
  objs.push(
    S('west1', 2.4, ST[1] + 2, 'right'), X('toex1', 0, ST[1], 'avalon', 'fromgrid1', { th: 4 }),
    S('west2', 2.4, ST[3] + 2, 'right'), X('toex2', 0, ST[3], 'avalon', 'fromgrid2', { th: 4 }),
    P('sign', 5.4, ST[1] - 0.8, { read: 'gr_welcome' }), P('sign', 5.4, ST[3] - 0.8, { read: 'gr_welcome2' }),
    Z('gr0', 0, 0, GW - 1, GH - 1, { area: 'THE GRID', set: 'district_in' }),
  );
  chat('gr_cab', 'A CAB DRIVER', 'mailman', ['Where to? ...Don\'t answer. Doesn\'t matter. Every street I turn down, they\'ve dug it up.', 'I picked up a fare here in March. Still got him. He\'s asleep in the back. Meter\'s at four thousand dollars. I daren\'t wake him, he looks so calm.'], ['If you\'re on foot, go under. The station connects everything. Just don\'t look at their faces down there.']);
  chat('gr_courier', 'A BIKE COURIER', 'jogger', ['Parcel for "THE OCCUPANT, FLOOR 31". Every tower has one. Every tower says wrong tower.', 'I\'ve been delivering it for six weeks. I think the parcel is the job. I think they just need somebody moving.'], ['Left at the hole, right at the other hole, under the road, up the stairs. You get used to it. That\'s the bit that scares me.']);
  chat('gr_intern', 'A NEW STARTER', 'clerk', ['First day! Permanent Temps placed me. I\'ve got a lanyard and a mug and everything.', 'They gave us coffee at the induction. Lovely coffee. I can\'t remember the induction. I can\'t remember putting this lanyard on. Anyway! Very excited.'], ['...eight fourteen... Sorry? No, I\'m fine. I\'m fine. Fine.']);
  chat('gr_awake', 'A MAN ON A BENCH', 'suit', ['Shh. Don\'t look at me. Look at the fountain. I\'m awake. I\'m not supposed to be.', 'I spilled my coffee three weeks ago. Missed one cup. By lunch I could hear what everybody in my office was saying. They weren\'t saying anything. Eleven years, and it\'s the same four sentences.', 'I keep walking in so nobody notices. The coffee comes from the pharmaceutical tower. The people come from the temp agency. I don\'t know what the work is. I don\'t think there is any.'], ['Don\'t drink anything in a lobby. And if you get into the Long Bank, look up my account. I\'d like to know what I owe.']);
  objs.push(N('gr_cab', 'mailman', AV[0] + 6, ST[1] + 4.6), N('gr_courier', 'jogger', AV[2] - 2, ST[2] - 1.2), N('gr_intern', 'clerk', AV[1] + 7, ST[1] - 1.2), N('gr_awake', 'suit', AV[3] + 7, ST[3] + 4.6));
  // ------------------------------------------------------------------ THE REMAINDER: the corner the towers do not look at (east of the last avenue)
  // Workers who wake up are let go, one street over. The company that drugged them sells them the same thing to smoke.
  {
    const R0 = 144, R1 = 166;
    paint.push(['d', R0 - 1, ST[3] - 1, R1, ST[3] + 4], ['d', R0, ST[2] + 5, R1, ST[3] - 2], ['d', R0, ST[3] + 5, R1, ST[4] - 2], ['~', 150, ST[3] + 1, 152, ST[3] + 2], ['~', 160, 70, 161, 70]);
    const RUST = [[120, 84, 60], [96, 100, 92], [110, 96, 70], [84, 76, 70], [128, 108, 80]];
    const shack = (x0, y0, x1, y1, sign) => { paint.push(['B', x0, y0, x1, y1], ['ht', 8 + ((x0 + y0) % 3), x0, y0, x1, y1]); facades.push(Object.assign({ x0, x1, y1, style: 'cabin', col: RUST[(x0 + y1) % RUST.length] }, sign ? { sign } : {})); };
    shack(145, 58, 150, 61); shack(153, 58, 158, 61, 'NO VACANCIES'); shack(161, 59, 166, 62); shack(145, 66, 149, 69); shack(152, 66, 157, 69, 'ROOMS (ROOM)'); shack(160, 66, 165, 69);
    shack(145, 80, 150, 83, 'OUTREACH'); shack(153, 80, 157, 83); shack(160, 80, 166, 83); shack(145, 88, 149, 91); shack(152, 88, 158, 91, 'CLINIC (TUESDAYS)'); shack(161, 88, 166, 91);
    const smoke = (x, y) => P('dimsmoke', x, y);
    chat('rm_dell', 'DELL (EX-ACCOUNTS)', 'clerk', ['Nine years in Accounts. Tower nine, floor twenty. I don\'t remember one day of it.', 'Then one Monday the lobby machine was broken. By Wednesday I could hear myself think. I put my hand up in a meeting and asked what the meeting was for.', 'They walked me out before lunch. Not far. One street. They don\'t want you far.'], ['It\'s the quiet you miss. You don\'t know you had it till it\'s off you. So you come here. And there\'s a man in a hi-vis with a box.']);
    chat('rm_out', 'THE OUTREACH WORKER', 'tech', ['Community outreach! Lull Pharmaceuticals cares about former colleagues. First one\'s free.', 'They\'re all free. That\'s the outreach. It\'s the lobby coffee, really, dried, in a little glass pipe. One tenth. We call it "community grade". They call it dim.', 'I don\'t ask why the company gives it away. I get paid per head still on the Row at the end of the month. Not per head helped. Per head still here.'], ['You don\'t want one. I can tell. You\'d be surprised how rare that is, on this street.']);
    chat('rm_two', 'TWO MEN ON A STEP', 'janitor', ['...', 'Sorry. Yeah. Hello. We\'re sharing. You go slow when you share.', 'It\'s not that it\'s nice. It isn\'t nice. It\'s that it goes quiet. Twelve years they kept it quiet for me and then one morning they just took their hand off the dial.'], ['He was in Legal. I was in Post. Never met, the whole time. Same lift every day for twelve years. We worked that out last week.']);
    chat('rm_lan', 'A WOMAN WITH A LANYARD', 'librarian', ['I go in every morning. Eight o\'clock. I stand at the turnstile and I hold my pass up.', 'It goes red. Every morning. And I say "there must be a mistake" and the guard says "there must" and I come back here.', 'I know. I do know. But if I stop going, then I really did lose eleven years, didn\'t I. This way it\'s only a mistake.'], ['Red again. I\'ll try tomorrow. Do I look all right? I want to look ready.']);
    chat('rm_pru', 'OLD PRU', 'granny', ['Don\'t you look at my house like that. This is a HOUSE. Built 1931. That lot are sheds.', 'This was the far end of Maple Street before they put the towers up. Forty families. They bought the lot, one by one, and when I wouldn\'t sell they just built round me and stopped the road.', 'So now the ones they throw out wash up at my gate. I give them soup. Somebody ought to. It certainly won\'t be the bank.'], ['Soup\'s on. No, not you, you\'ve got shoes. Well. Go on then. Small bowl.']);
    chat('rm_clean', 'A MAN COUNTING DAYS', 'fisher', ['Four hundred and twelve. Days. Off it. Off all of it: the coffee, the dim, the bars from the Kwik Stop.', 'Three cups missed and you wake up. That\'s the easy bit. Then it\'s forty days of wanting the quiet back so badly you\'d walk into the tower and beg. That\'s what the pipe is for. To catch you in the forty days.', 'I get people through it. Eleven so far. They walk out past the avenue and they don\'t come back. Nobody upstairs has noticed yet. Don\'t write that down.'], ['Four hundred and thirteen tomorrow. Tell the woman with the lanyard I\'ve a bed free when she\'s ready. She isn\'t ready.']);
    chat('rm_nurse', 'A NIGHT NURSE', 'curator', ['Clinic\'s Tuesdays. It\'s not Tuesday. Sit down anyway.', 'I work at St. Wakefield\'s. I come here on my own time. What I see is lungs, mostly, and people who can\'t tell you their own mother\'s name. And a company van that comes round every Friday and counts them.', 'Counts. Doesn\'t treat. I asked the driver what the count was for. He said "retention".'], ['If you\'re going into the pharmaceutical tower: there is a cabinet in the dispensary. Don\'t read the label on the bottle. I did.']);
    chat('rm_guitar', 'A MAN WITH HALF A GUITAR', 'jogger', ['Three strings. It\'s enough. You only need the one note round here anyway.', 'I used to write jingles. "Nutrimax: now with more." That was me. Then I wrote one they liked so much they played it to me for six years.'], ['Any requests? I do the one. I do it slow.']);
    objs.push(
      Z('gr_rem', R0, ST[2] + 5, R1, ST[4] - 2, { area: 'THE REMAINDER', set: 'seen_remainder' }), P('sign', 143.4, ST[3] - 0.8, { read: 'rm_sign' }),
      N('rm_dell', 'clerk', 149.6, 63.4), smoke(150.5, 63), N('rm_two', 'janitor', 155.5, 63), N('rm_two2', 'suit', 156.8, 63, { dlg: 'rm_two' }), smoke(156.2, 62.6), N('rm_lan', 'librarian', 163, 64.4),
      N('rm_guitar', 'jogger', 150.6, 71.4), smoke(162.6, 71), N('rm_out', 'tech', 147.5, 85), P('crate', 149.4, 84.6, { id: 'rm_vial', act: 'rm_vial' }), N('rm_pru', 'granny', 161, 85.4), N('rm_clean', 'fisher', 155, 85.4),
      N('rm_nurse', 'curator', 157.4, 93.2), smoke(147, 92.6), smoke(164, 92.4), smoke(158.4, 76.6),
      P('campfire', 153, 76), P('campfire', 158.6, 64.4), P('campfire', 150.4, 86.6), P('campfire', 160.6, 93.2), L(153.5, 76.5, 40, '#ff9a40', { flicker: 1 }), L(159, 65, 34, '#ff9a40', { flicker: 1 }), L(151, 87, 34, '#ff9a40', { flicker: 1 }), L(161, 93.6, 34, '#ff9a40', { flicker: 1 }),
      P('car', 146.4, 75.6, { col: 2, read: 'rm_car' }), P('car', 163, 77.4, { col: 0 }), P('tent', 146, 71.4), P('tent', 164.4, 72), P('tent', 147, 77.6, { read: 'rm_tent' }), P('cot', 160.4, 76),
      P('laundry', 151.4, 63.6), P('laundry', 157.4, 85), P('barrel', 152, 62.6), P('barrel', 166, 64.6), P('sacks', 145.4, 63.2), P('boxes', 159.4, 70.6), P('crate', 151, 70.4), P('barrel', 144.6, 85.4), P('sacks', 166, 85.6), P('boxes', 151, 93.2),
      P('can', 150.6, 76.6), P('can', 159.6, 93.8), P('bench', 155.6, 71.6, { read: 'rm_bench' }), P('table2', 164.6, 86.6, { read: 'rm_soup' }), P('radio', 148.6, 70.6, { read: 'rm_radio' }),
      W_('graffiti', 149, 61, { read: 'rm_graf1' }), W_('graffiti', 163, 69, { read: 'rm_graf2' }), W_('graffiti', 155, 83, { read: 'rm_graf3' }), W_('notice', 147, 83, { read: 'rm_notice' }), W_('poster', 153, 91, { read: 'rm_clinic' }),
    );
    D.scripts.rm_vial = [{ if: { noClue: 'dim_vial' }, say: ['A crate of little glass tubes, hundreds, each with a grey thread of something dried inside. Printed on every one, small and neat: "LULL PHARMACEUTICALS. x1/10. COMMUNITY GRADE. NOT FOR STAFF."', 'And on the crate, a delivery note: "PURPOSE: RETENTION OF FORMER UNITS WITHIN DISTRICT. TARGET: 100%. A FORMER UNIT THAT LEAVES IS A FORMER UNIT THAT TALKS."'], do: { clue: 'dim_vial' } }, { say: ['"A FORMER UNIT THAT LEAVES IS A FORMER UNIT THAT TALKS."'] }];
    // three of the houses you can go into: one room each
    const HOMES = [
      { id: 'sh_dell', x: 147, y: 61, name: 'DELL\'S', who: null, props: [['bedmessy', 12, 3.4, { read: 'rm_bed' }], ['crate', 5, 3, { id: 'rm_slip', act: 'rm_slip' }], ['radio', 13, 8], ['boxes', 4, 8, { read: 'rm_suit' }]] },
      { id: 'sh_pru', x: 163, y: 83, name: 'PRU\'S HOUSE (1931)', who: null, props: [['bedmessy', 12, 3.4], ['table2', 6, 4, { read: 'rm_table' }], ['couch', 8, 8.4], ['lamp', 13.4, 8], ['bookshelf', 4, 2.6, { read: 'rm_deeds' }]] },
      { id: 'sh_clinic', x: 155, y: 91, name: 'THE CLINIC', who: null, props: [['cot', 5, 3.4, { read: 'rm_cot' }], ['cot', 9, 3.4], ['cabinet', 13, 2.6, { read: 'rm_records' }], ['table2', 6, 8]] },
    ];
    for (const h of HOMES) {
      paint.push(['D', h.x, h.y, h.x, h.y]);
      objs.push(X(h.id + 'in', h.x, h.y, h.id, 'door'), S(h.id + 'door', h.x + 0.5, h.y + 1.6, 'down'));
      D.maps[h.id] = { name: h.name, size: [18, 12], theme: 'cabin', wallH: 9, dark: 0.45, music: 'night', paint: [['fill', '#'], ['w', 10, 10, 11, 11], ['w', 2, 2, 15, 9]],
        objs: [S('door', 10.5, 9.3, 'up'), X('out', 10, 11, 'district', h.id + 'door', { tw: 2 }), L(9, 6, 50, '#ffcf90', { flicker: 1 }), Z(h.id + 'z', 0, 0, 17, 11, { area: h.name })].concat(h.props.map(([k, x, y, o]) => P(k, x, y, o))) };
    }
    D.scripts.rm_slip = [{ if: { noClue: 'severance_slip' }, say: ['On an upturned crate, kept flat under a mug: the only piece of paper Dell was given on the way out. "NOTICE OF RELEASE. REASON: WOKE. SEVERANCE: NONE. REFERENCES: NONE. FORWARDING ADDRESS: THE REMAINDER."', '"THE FORMER UNIT IS ENTITLED TO COMMUNITY-GRADE SUPPORT, FREE OF CHARGE, FOR LIFE. THE FORMER UNIT IS NOT ENTITLED TO LEAVE THE DISTRICT. THIS IS NOT ENFORCED. IT HAS NOT NEEDED TO BE."'], do: { clue: 'severance_slip' } }, { say: ['"THIS IS NOT ENFORCED. IT HAS NOT NEEDED TO BE."'] }];
    Object.assign(D.props, { dimsmoke: { w: 2, h: 2, solid: false }, litwindow: { w: 9 }, shutdoor: { w: 7 } });
    Object.assign(D.reads, {
      rm_sign: { style: 'plaque', title: 'A SIGN', pages: ['The street sign has been unscrewed and a board put up instead: "THE REMAINDER". Under it, in the district\'s official stencil: "NOT A THROUGH ROAD. NOT A DESTINATION."'] },
      rm_car: { style: 'note', title: 'A CAR', pages: ['Somebody lives in it. The seats are folded flat and there is a suit on a hanger in the back window, pressed, ready, in a dry-cleaner\'s bag dated four years ago.'] },
      rm_tent: { style: 'note', title: 'A TENT', pages: ['Made of a tower\'s old banner. You can still read it across the roof, upside down: "A JOB FOR LIFE."'] },
      rm_bench: { style: 'note', title: 'A BENCH', pages: ['Scratched into the slats, a tally, in different hands. The heading says DAYS. Most of the rows stop at six or seven. One goes on round the back.'] },
      rm_soup: { style: 'note', title: 'PRU\'S TABLE', pages: ['A pan, a ladle, forty bowls that do not match. A jar for money with nothing in it and a note: "DON\'T BE DAFT."'] },
      rm_radio: { style: 'note', title: 'A RADIO', pages: ['Tuned between stations. Under the hiss there is one held note. Three people are sitting round it the way you sit round a fire.'] },
      rm_graf1: { style: 'poster', title: 'GRAFFITI', pages: ['"I WAS IN ACCOUNTS"'] },
      rm_graf2: { style: 'poster', title: 'GRAFFITI', pages: ['"3 CUPS TO WAKE UP. 40 DAYS TO STAY UP. ASK FOR THE FISHERMAN."'] },
      rm_graf3: { style: 'poster', title: 'GRAFFITI', pages: ['"THEY DON\'T FIRE YOU. THEY PUT YOU DOWN THE ROAD."'] },
      rm_notice: { style: 'plaque', title: 'A NOTICE', pages: ['"LULL PHARMACEUTICALS COMMUNITY OUTREACH. WE NEVER FORGET A COLLEAGUE. (COUNT: FRIDAYS.)"'] },
      rm_clinic: { style: 'plaque', title: 'A NOTICE', pages: ['"FREE CLINIC, TUESDAYS. RUN BY ONE NURSE. NOT RUN BY ANY COMPANY. IF A VAN OFFERS YOU A LIFT TO A BETTER CLINIC, DO NOT GET IN THE VAN."'] },
      rm_bed: { style: 'note', title: 'A MATTRESS', pages: ['On the floor. Beside it, lined up the way you would line up things on a desk: a stapler, a mug that says ACCOUNTS DO IT BY THE BOOK, and a photograph of two children, face down.'] },
      rm_suit: { style: 'note', title: 'A BOX', pages: ['Nine years of payslips. He got them all at once, on the way out, in a box. Every one is for the same amount, and the amount is nought.'] },
      rm_table: { style: 'note', title: 'THE KITCHEN TABLE', pages: ['Oilcloth, a teapot, a letter from the Long Bank offering "a generous sum, or alternatively, time". Pru has written across it in biro: "I HAVE PLENTY OF BOTH. NO."'] },
      rm_deeds: { style: 'book', title: 'A SHELF', pages: ['The deeds to forty houses on Maple Street, 1931. Thirty-nine are stamped SOLD. One is not. She keeps them all, "so somebody knows there was a street".'] },
      rm_cot: { style: 'note', title: 'A COT', pages: ['Somebody is in the forty days. They are asleep with their fists shut. There is a bucket, a blanket, and a card propped where they will see it when they wake: "DAY 9. YOU ASKED ME TO WRITE THIS: DO NOT GO BACK."'] },
      rm_records: { style: 'note', title: 'THE NURSE\'S NOTES', pages: ['"Dim does to the lungs what the coffee does to the memory. They smoke it because it is the only thing in the district that is free. It is free because it is the fence."', '"Got eleven out so far, with the fisherman. If you are reading this and you are from the company: there were none. Nobody has ever left."'] },
    });
    Object.assign(D.clues, {
      dim_vial: { kind: 'doc', title: 'A VIAL OF DIM', text: '"LULL PHARMACEUTICALS. x1/10. Community grade. Purpose: retention of former units within district. A former unit that leaves is a former unit that talks."', img: 'stub' },
      severance_slip: { kind: 'doc', title: 'A NOTICE OF RELEASE', text: '"Reason: WOKE. Severance: none. Forwarding address: the Remainder. Entitled to community-grade support for life. Not entitled to leave the district. This is not enforced. It has not needed to be."', img: 'notes' },
    });
    Object.assign(D.hyps, {
      h_remainder: { a: 'severance_slip', b: 'dim_vial', title: 'THE FENCE IS FREE', text: 'A worker who wakes up is put out one street over, and the company that drugged them hands them the same thing to smoke, for nothing, for life. Nobody is locked in the Remainder. They are kept there by the only free thing in the district.', do: { set: 'know_remainder', obs: 6 } },
      x_fortydays: { a: 'dim_vial', b: 'coffee_order', title: 'FORTY DAYS', text: 'Three missed cups wake a worker. The pipe exists to catch them in the forty days after, when the quiet is all they want. Past forty days it lets go. Eleven people have walked out of the Grid, and nobody upstairs has counted them.', do: { set: 'link_fortydays', obs: 5 } },
    });
    Q('remainder', 'THE REMAINDER', { any: [{ flag: 'seen_remainder' }, { flag: 'met_gr_awake' }] }, [
      ['Find where the Grid puts the ones who wake up.', { flag: 'seen_remainder' }, 'East of the last avenue the road turns to dirt. The towers have no windows on that side.'],
      ['Find out what they are smoking.', { clue: 'dim_vial' }, 'The man in the hi-vis by the shed marked OUTREACH has a crate of it.'],
      ['Find out how they got here.', { clue: 'severance_slip' }, 'Dell\'s shed, the first one in the north row. It is on a crate by his bed.'],
      ['Work out why it is free.', { hyp: 'h_remainder' }, 'The notice of release and the vial, on your board.'],
      ['Find out whether anybody gets out.', { hyp: 'x_fortydays' }, 'The vial, and the coffee order from Lull Pharmaceuticals.'],
    ]);
    if (D.feed) D.feed.push(
      { a: 'city', t: 'There is no informal settlement east of the Grid. The area is zoned as "remainder" and contains only remainder.', req: { flag: 'district_in' } },
      { a: 'calm', t: 'Calmwater salutes Lull Pharmaceuticals\' Community Outreach programme: 100% retention, four years running. #WeNeverForgetAColleague', req: { flag: 'seen_remainder' } },
      { a: 'gordo', t: 'they let me go. i asked what day it was in a meeting. there\'s a street. the people are nice. there\'s a man with a box', req: { flag: 'seen_remainder' } },
      { a: 'gordo', t: 'day 3', req: { hyp: 'x_fortydays' } },
    );
    D.asks.push({ when: { flag: 'seen_remainder' }, q: 'Why does a company give its drug away for nothing?', ans: { hyp: 'h_remainder' } }, { when: { hyp: 'h_remainder' }, q: 'The van counts them every Friday. What happens when the count is short?', ans: null },
      { when: { hyp: 'x_fortydays' }, q: 'Eleven people walked out of the Grid. Where did they go?', ans: null });
  }
  // when a company's boss falls, its people walk out: they stand about on the pavement in front of the tower, blinking
  const FREED = ["Is it Thursday? It feels like it should be Thursday.", "I don’t know whose coat this is. I’ve worn it for six years.", "They told us to go home. I’m trying to remember which way that is.",
    "The coffee machine’s off. My hands won’t stop shaking. I think that’s good?", "I can hear the traffic. Was it always this loud?", "I’m going to ring my mum. I think I have a mum.", "Somebody said my name. I didn’t know I had one that wasn’t on a lanyard."];
  D.portraits['A WORKER, OUTSIDE'] = 'clerk';
  for (const [ours, dr] of Object.entries(DOORS)) [[-3.5, 2.2], [-1.2, 3.4], [2.4, 2.6], [4.4, 3.8]].forEach(([ox, oy], k) => {
    const id = 'freed_' + ours + k; D.scripts[id] = [{ who: 'A WORKER, OUTSIDE', say: [FREED[(k + ours.length) % FREED.length]] }];
    objs.push(N(id, ['clerk', 'suit', 'librarian', 'tourist'][k], dr.x + ox, dr.y + oy, { if: { flag: ours + '_boss' } }));
  });
  D.maps.district = { name: 'THE GRID', size: [GW, GH], theme: 'street', wallH: 14, dark: 0.5, dayDark: 0, outdoor: true, music: 'night', dayMusic: 'day', paint, objs, facades, traffic, walkers };
  D.places.push({ id: 'district', name: 'THE GRID (WEST GATE)', map: 'district', at: 'west1', req: { flag: 'district_in' } });
  // Central Ave and Harbor Ave run on east out of the Exchange
  A.paint.push(['=', 411, 23, 415, 26], ['=', 411, 47, 415, 50]);
  A.objs.push(X('togrid1', 415, 23, 'district', 'west1', { th: 4 }), S('fromgrid1', 413, 25, 'left'), X('togrid2', 415, 47, 'district', 'west2', { th: 4 }), S('fromgrid2', 413, 49, 'left'),
    P('sign', 409.4, 21.6, { read: 'gr_roadsign' }), P('sign', 409.4, 45.6, { read: 'gr_roadsign' }));

  // ------------------------------------------------------------------ THE CONCOURSE: the station under the Grid
  const CW = 104, CH = 62, TR = 54;
  const cobjs = [], cwalk = [], cpaint = [['fill', '#'],
    ['t', 4, 6, 99, 11], ['t', 4, 28, 99, 35], ['t', 4, 44, 99, 49], ['q', 1, 52, 102, 55], ['n', 2, 50, 101, 51],
    ['t', 14, 6, 19, 49], ['t', 40, 6, 45, 49], ['t', 66, 6, 71, 49], ['t', 90, 6, 95, 49],
    ['n', 22, 14, 36, 25], ['n', 28, 26, 29, 27], ['n', 48, 14, 62, 25], ['n', 54, 26, 55, 27], ['n', 74, 14, 86, 25], ['n', 80, 26, 81, 27],      // the coffee hall, lost property, the staff canteen
    ['n', 22, 38, 36, 42], ['n', 28, 36, 29, 37], ['t', 3, 31, 3, 32]];
  [8, 26, 46, 60, 78, 96].forEach((x, k) => {
    cpaint.push(['n', x, 3, x + 1, 5], ['z', x, 1, x + 1, 2]);
    cobjs.push(X('cup' + k, x, 1, 'district', 'gs' + k, { tw: 2 }), S('c' + k, x + 0.5, 4.6, 'down'), L(x + 1, 4, 18, '#ffe0a0'));
  });
  let nc = 0; const cbeat = (pts) => { nc++; cobjs.push(E('commuter', pts[0][0], pts[0][1], { patrol: pts })); };
  for (const y of [7, 10, 29, 34, 45, 48]) { cbeat([[6 + (nc * 13) % 30, y], [96 - (nc * 7) % 20, y]]); cbeat([[94 - (nc * 11) % 30, y], [8 + (nc * 5) % 20, y]]); cwalk.push({ x0: 5, y0: y + 0.5, x1: 98, y1: y + 0.5, n: 18, shapes: ['commuter'], v: 4.5 }, { x0: 98, y0: y + 1.4, x1: 5, y1: y + 1.4, n: 14, shapes: ['commuter'], v: 4.2 }); }
  for (const x of [15, 18, 41, 44, 67, 70, 91, 94]) { cbeat([[x, 8 + (nc * 3) % 6], [x, 46 - (nc * 5) % 6]]); cwalk.push({ x0: x + 0.5, y0: 7, x1: x + 0.5, y1: 48, n: 9, shapes: ['commuter'], v: 4.5 }); }
  chat('co_insp', 'THE TICKET INSPECTOR', 'mailman', ['Tickets. ...You haven\'t got one. Good. Don\'t get one.', 'They all have season tickets. Lifetime ones. They get on at six, they get off at eight, and I\'ve ridden the whole line, there is nothing in between. No stops. No houses. It goes round.', 'They don\'t go home. I don\'t think they have homes. I think they\'re stored.'], ['Six o\'clock. Watch them go. Not one of them is in a hurry, and not one of them is ever late.']);
  chat('co_coffee', 'THE COFFEE CART', 'baker', ['Coffee? It\'s free. Compliments of Lull Pharmaceuticals. Everybody takes one. EVERYBODY takes one.', '...You don\'t want it. I can tell. Good. I don\'t drink it either. I just pour. Forty thousand cups a day and I couldn\'t tell you what any one of them said to me.'], ['The machine in every lobby\'s the same stuff. Stronger, if anything. Bring a flask.']);
  chat('co_lost', 'LOST PROPERTY', 'granny', ['Lost something? No. Nobody ever comes. They don\'t notice they\'ve lost it.', 'Wedding rings, mostly. House keys. Photographs of children. One day they just stop carrying them. I label everything. I keep it all in case one of them wakes up and asks.'], ['Shelf nine is full now. I\'ve started on the floor.']);
  chat('co_busk', 'A VIOLINIST', 'curator', ['Nobody stops. Nobody\'s ever stopped. I\'ve played here nine years.', 'Once, one of them slowed down. Just for a bar. A woman in a grey coat. Her eyes went wet and she looked at her hands as if she\'d forgotten she had them. Then the next one bumped her and she went on.', 'So I keep playing. It\'s in there somewhere.'], ['That was her again. Grey coat. She slowed down again. That\'s twice.']);
  cobjs.push(
    S('fromline', 5.6, 32, 'right'), X('toline', 3, 31, 'metro2', 'fromcon', { th: 2 }),
    { k: 'trap', id: 'ctrain', x: 1, y: TR - 0.5, dir: [1, 0], speed: 150, r: 7, every: 9, phase: 4, life: 6, kind: 'train', burst: 5, gap: 0.15, warn: 2.2 },
    N('co_insp', 'mailman', 52, 46.4), N('co_coffee', 'baker', 30, 20), P('table2', 26, 20), P('table2', 33, 17), P('vending', 23, 15.2, { read: 'co_machine' }), P('vending', 35, 15.2), L(29, 19, 40, '#ffd9a0'),
    N('co_lost', 'granny', 55, 19), P('boxes', 50, 15.4, { read: 'co_lostbox' }), P('boxes', 53, 15.4), P('boxes', 59, 15.4), P('sacks', 60, 23), P('cabinet', 49.4, 23, { read: 'co_rings' }), Ch('cochest1', 61, 15.6, 'heartp'), L(55, 19, 36, '#ffe0a0', { flicker: 1 }),
    P('table2', 77, 17), P('table2', 82, 17), P('table2', 77, 22), P('table2', 82, 22), P('counter', 80, 14.6, { read: 'co_canteen' }), L(80, 19, 36, '#cfe8ff'),
    N('co_busk', 'curator', 28.5, 40), P('bench', 24, 39.2), P('bench', 33, 39.2), Ch('cochest2', 35, 41.4, 'coins:40'), L(29, 40, 30, '#ffd9a0'),
    W_('sign2', 30, 5, { read: 'co_board' }), W_('sign2', 56, 5, { read: 'co_board2' }), W_('poster', 22, 5, { read: 'co_poster1' }), W_('poster', 84, 5, { read: 'co_poster2' }), W_('notice', 50, 27, { read: 'co_notice' }), W_('sign2', 76, 43, { read: 'co_platform' }),
    P('turnstile', 20.6, 44.4), P('turnstile', 46.6, 44.4), P('turnstile', 72.6, 44.4), P('bench', 30, 47.6), P('bench', 56, 47.6), P('bench', 82, 47.6),
    P('papers', 60, 31.4, { id: 'co_shift', act: 'co_shift' }),
    L(17, 30, 40, '#cfe8ff'), L(43, 30, 40, '#cfe8ff'), L(69, 30, 40, '#cfe8ff'), L(93, 30, 40, '#cfe8ff'), L(30, 8, 40, '#cfe8ff'), L(70, 8, 40, '#cfe8ff'), L(30, 46, 40, '#cfe8ff', { flicker: 1 }), L(70, 46, 40, '#cfe8ff'),
    Z('coz0', 0, 0, CW - 1, CH - 1, { set: 'concourse_in' }), Z('coa1', 4, 6, 99, 11, { area: 'THE CONCOURSE: NORTH HALL' }), Z('coa2', 4, 28, 99, 35, { area: 'THE CONCOURSE: THE LONG HALL' }), Z('coa3', 2, 44, 101, 55, { area: 'PLATFORM 1 (ALL STATIONS TO HERE)' }),
    Z('coa4', 22, 14, 36, 25, { area: 'THE COFFEE HALL' }), Z('coa5', 48, 14, 62, 25, { area: 'LOST PROPERTY' }), Z('coa6', 74, 14, 86, 25, { area: 'THE CANTEEN' }),
  );
  D.scripts.co_shift = [{ if: { noClue: 'shift_board' }, say: ['A printout, trodden flat: this week\'s shift board for the whole district. DAY SHIFT, 08:00 to 18:00. NIGHT SHIFT, 18:00 to 08:00.', 'The names on the two lists are the same names. Forty thousand people, on both shifts, every day. Under "REST PERIOD" somebody has typed: "IN TRANSIT."'], do: { clue: 'shift_board' } }, { say: ['"REST PERIOD: IN TRANSIT."'] }];
  D.maps.concourse = { name: 'THE CONCOURSE', size: [CW, CH], theme: 'metro', wallH: 10, dark: 0.7, dayDark: 0.7, outdoor: true, music: 'tense', layer: -2, rails: [TR * 8], paint: cpaint, objs: cobjs, walkers: cwalk };
  D.places.push({ id: 'concourse', name: 'THE CONCOURSE (UNDER THE GRID)', map: 'district', at: 'gs0', req: { flag: 'concourse_in' } });
  // the door at the end of the Exchange Line opens from the other side
  D.maps.metro2.paint.push(['n', 105, 13, 108, 14]);
  D.maps.metro2.objs.push(X('todeep', 108, 13, 'concourse', 'fromline', { th: 2 }), S('fromcon', 106, 14, 'left'), L(106.5, 13.5, 18, '#cfe8ff'));

  // ------------------------------------------------------------------ the towers. Staff at their desks say the same few things.
  const desks = (n) => [[6.6, 4.6], [19.4, 4.6], [6.6, 10.6], [19.4, 10.6]].slice(0, n).map(([x, y]) => desk(x, y));
  const door = (id) => { const d = DOORS[id]; return { map: 'district', at: id + 'door', x: d.x, y: d.y, sx: d.x + 0.5, sy: d.y + 1.6, paint: [['D', d.x, d.y, d.x, d.y]] }; };

  D.buildLevel({ id: 'temps', name: 'PERMANENT TEMPS LTD.', place: 'PERMANENT TEMPS (THE GRID)', theme: 'office', dark: 0.45, lightCol: '#e8f0ff', wallH: 11, room: BIG, music: 'tense',
    scatter: [['cabinet', 2], ['plant', 1]], entry: door('temps'),
    rooms: [
      { name: 'INDUCTION', floor: 't', foes: ['suit', 'suit', 'guard'], gate: 'clear', npcs: desks(2),
        props: [['reception', 12.5, 11.2, { read: 'tp_desk' }], ['vending', 21, 2.8, { read: 'tp_coffee' }], ['bench', 5.6, 12.4]], walls: [['poster', 17, { read: 'tp_poster' }]] },
      { name: 'THE WAITING ROOM', floor: 'k', foes: ['suit', 'suit', 'tvhead', 'tvhead'], gate: 'key', npcs: desks(4),
        props: [['bench', 5.6, 2.8], ['bench', 19, 2.8], ['plant', 21.4, 12.2]],
        clue: ['papers', 20, 12.4, 'temp_contract', ['The standard contract. One page. "THE WORKER AGREES TO BE PLACED. TERM: PERMANENT. NOTICE PERIOD: NONE. THE WORKER WAIVES: WEEKENDS, ADDRESS, NEXT OF KIN, THURSDAYS."', '"SIGNED:" and then not a signature. A coffee ring. Every contract in the tray is signed with a coffee ring.']] },
      { name: 'PLACEMENTS', floor: 'n', foes: ['guard', 'guard', 'suit', 'tvhead'], gate: 'sensors', npcs: desks(2),
        props: [['cabinet', 5, 2.6, { read: 'tp_files' }], ['monitor', 21, 2.6, { read: 'tp_screen' }], ['cabinet', 5, 12.2]] },
      { name: 'THE STOCK ROOM', floor: 'm', foes: ['guard', 'guard', 'suit', 'suit', 'tvhead'], gate: 'levers', levers: { order: [2, 1, 0], plaque: 'tp_plaque' }, chest: ['heartp', 23.6, 12.6, false],
        props: [['bodysheet', 21, 3, { read: 'tp_stock' }], ['bodysheet', 5.6, 12.2], ['bodysheet', 9, 12.2]],
        clue: ['papers', 17, 12.6, 'temp_roster', ['An inventory, not a staff list. "UNITS IN SERVICE: 40,112. UNITS IN TRANSIT: 40,112. UNITS RETURNED: 0."', '"SOURCE: MISSING PERSONS, OUT OF TOWN, NO ENQUIRIES. DOSE: ONE QUARTER ANNEX. NOTE: A QUARTER LEAVES THEM ABLE TO TYPE."']] },
      { name: 'THE RECRUITER\'S OFFICE', floor: 'k', props: [['deskexec', 6, 2.8, { read: 'tp_office' }], ['plant', 21, 2.6], ['vending', 18, 2.8]] },
    ],
    boss: ['recruiter', 12.5, 6.2], reward: ['tempbadge', 4, 11], hyp: 'h_temps', secs: 900, kit: kit('district', 'tempsdoor', {}, { district_in: true }) });

  D.buildLevel({ id: 'smile', name: 'SMILE & DENY', place: 'SMILE & DENY, PUBLIC RELATIONS (THE GRID)', theme: 'bureau', dark: 0.5, lightCol: '#fff0d0', wallH: 11, room: BIG, music: 'tense',
    scatter: [['monitor', 2]], entry: Object.assign(door('smile'), { needs: { item: 'tempbadge' }, deny: 'griddeny' }),
    rooms: [
      { name: 'RECEPTION (ALL IS WELL)', floor: 't', foes: ['suit', 'suit', 'guard'], gate: 'clear', npcs: desks(2),
        props: [['reception', 12.5, 11.2, { read: 'smi_desk' }], ['bench', 5.6, 12.4], ['plant', 21, 2.6]], walls: [['poster', 17, { read: 'sm_poster' }], ['wallscreens', 7, { read: 'sm_wall' }]] },
      { name: 'THE DENIALS DESK', floor: 'k', foes: ['suit', 'suit', 'tvhead', 'tvhead'], gate: 'key', npcs: desks(4),
        props: [['monitor', 5, 2.6, { read: 'sm_screen' }], ['monitor', 21, 2.6]],
        clue: ['papers', 20, 12.4, 'denial_queue', ['The queue of statements waiting to go out, for every official account in the city, typed up and timed. "THERE IS NO REPORTER." "THE MANHOLES ARE NOT DOORS." "THE EYE IS A LOGO."', 'Each has a date. They are all dated before the thing they deny. The one at the bottom is for next Thursday: "NOTHING HAPPENED ON THURSDAY." The space for what did not happen is still blank.']] },
      { name: 'THE STUDIO', floor: 'n', foes: ['tvhead', 'tvhead', 'tvhead', 'guard'], gate: 'sensors',
        props: [['studiocam', 5, 2.6, { read: 'sm_cam' }], ['greenscreen', 20, 2.4], ['studiocam', 5, 12.2]] },
      { name: 'CRISIS (ALWAYS STAFFED)', floor: 'k', foes: ['guard', 'guard', 'suit', 'suit', 'tvhead'], gate: 'levers', levers: { order: [0, 1, 2], plaque: 'smi_plaque' }, chest: ['heartp', 23.6, 12.6, false],
        props: [['monitor', 21, 2.6, { read: 'sm_crisis' }], ['cabinet', 5, 12.2], ['cabinet', 21, 12.2]],
        clue: ['papers', 17, 12.6, 'client_list', ['The client list. One page, because it is one client under many names: the City, the Police, WAVE 9, Calmwater, Coldblood, the Governor\'s office, Avalon Weather.', 'Billing address for all of them: "THE LEDGER BUILDING, c/o L." And a note from the account director: "We no longer write these. We receive them. We are paid to look as if somebody here decided."']] },
      { name: 'THE PODIUM', floor: 'n', props: [['studiocam', 5, 2.6], ['studiolight', 21, 2.6], ['greenscreen', 18, 12.4]] },
    ],
    boss: ['spokesperson', 12.5, 6.2], reward: ['heartc', 4, 11], hyp: 'h_smile', secs: 900, kit: kit('district', 'smiledoor', { tempbadge: true }, { district_in: true }) });

  D.buildLevel({ id: 'lull', name: 'LULL PHARMACEUTICALS', place: 'LULL PHARMACEUTICALS (THE GRID)', theme: 'hospital', dark: 0.55, lightCol: '#d0ffe8', flicker: 1, wallH: 12, room: BIG, music: 'tense',
    scatter: [['dripstand', 2], ['barrel', 1]], entry: Object.assign(door('lull'), { needs: { item: 'tempbadge' }, deny: 'griddeny' }),
    rooms: [
      { name: 'THE LOBBY (COMPLIMENTARY COFFEE)', floor: 't', foes: ['orderly', 'orderly', 'guard'], gate: 'clear', npcs: desks(2),
        props: [['vending', 5, 2.8, { read: 'll_coffee' }], ['vending', 8, 2.8], ['reception', 12.5, 11.2, { read: 'll_desk' }]], walls: [['poster', 17, { read: 'll_poster' }]] },
      { name: 'FORMULATION', floor: 'm', foes: ['hazmat', 'hazmat', 'orderly', 'orderly'], gate: 'key',
        props: [['vat', 5.4, 3, { read: 'll_vat' }], ['vat', 20.6, 3], ['barrel', 5, 12.2], ['barrel', 8, 12.2]],
        clue: ['papers', 20, 12.4, 'dose_chart', ['One sheet, laminated, pinned over the mixing bench: "THE NOTE, AS A LIQUID." A column of dilutions.', '"x1: ANNEX (SEATED, PERMANENT). x1/4: WORKFORCE (WALKS, TYPES, DOES NOT ASK). x1/40: CITY (THE HUM). x1/400: AGENT FORGET-ME (ONE DAY ONLY)." It is all the same thing. They only ever made one product, and they sell it by strength.']] },
      { name: 'TRIALS (VOLUNTEERS)', floor: 'k', foes: ['orderly', 'orderly', 'orderly', 'hazmat'], gate: 'sensors',
        props: [['gurney', 5.6, 2.8, { read: 'll_gurney' }], ['gurney', 20.4, 2.8], ['dripstand', 5, 12.2]] },
      { name: 'THE BOTTLING LINE', floor: 'm', foes: ['hazmat', 'hazmat', 'hazmat', 'orderly', 'orderly'], gate: 'levers', levers: { order: [1, 2, 0], plaque: 'll_plaque' }, chest: ['heartp', 23.6, 12.6, false],
        props: [['vat', 20.6, 3.2], ['crate', 5, 12.2, { read: 'll_crate' }], ['crate', 8.4, 12.2]],
        clue: ['papers', 17, 12.6, 'coffee_order', ['A standing order. "LULL PHARMACEUTICALS to ALL LOBBIES, THE GRID: 40,112 CUPS DAILY, ONE QUARTER STRENGTH, FLAVOUR: COFFEE."', '"INVOICE TO: PERMANENT TEMPS LTD. NOTE: IF A UNIT MISSES TWO CUPS IT BEGINS TO ASK WHAT DAY IT IS. IF IT MISSES THREE, IT BEGINS TO ASK WHOSE CHILDREN THOSE ARE. DO NOT LET A UNIT MISS THREE."']] },
      { name: 'THE DISPENSARY', floor: 't', props: [['vat', 5.4, 3], ['cabinet', 21, 2.6, { read: 'll_cabinet' }], ['dripstand', 18, 2.6]] },
    ],
    boss: ['formulary', 12.5, 6.2], reward: ['heartc', 4, 11], hyp: 'h_lull', secs: 900, kit: kit('district', 'lulldoor', { tempbadge: true }, { district_in: true }) });

  D.buildLevel({ id: 'bank', name: 'THE LONG BANK', place: 'THE LONG BANK, EST. 1583 (THE GRID)', theme: 'exec', dark: 0.6, lightCol: '#ffe0b0', wallH: 13, room: BIG, music: 'tense',
    scatter: [['plant', 1], ['lamp', 2]], entry: Object.assign(door('bank'), { needs: { flag: ['smile_boss', 'lull_boss'] }, deny: 'bankdeny' }),
    rooms: [
      { name: 'THE BANKING HALL', floor: 'k', foes: ['guard', 'guard', 'suit'], gate: 'clear', npcs: desks(2),
        props: [['reception', 12.5, 11.2, { read: 'bk_desk' }], ['bench', 5.6, 12.4], ['safe', 21, 2.6, { read: 'bk_safe0' }]], walls: [['plaque2', 17, { read: 'bk_plaque0' }], ['clock', 8, { read: 'bk_clock' }]] },
      { name: 'ACCOUNTS', floor: 'k', foes: ['suit', 'suit', 'guard', 'guard'], gate: 'key', npcs: desks(4),
        props: [['cabinet', 5, 2.6, { read: 'bk_files' }], ['cabinet', 8, 2.6], ['cabinet', 21, 2.6]],
        clue: ['papers', 20, 12.4, 'quiet_accounts', ['A statement, picked at random. The account is not in dollars. The columns are headed YEARS OF QUIET: BORROWED / SPENT / OWED.', 'Every company in the Grid has one. So does the City. So does a village called Little Avalon, which is the only account in the drawer marked PAID IN FULL: CLOSED 1971. The man on the bench outside has one too. He owes eleven years and has been repaying them since the day he arrived.']] },
      { name: 'SAFE DEPOSIT', floor: 'n', foes: ['guard', 'guard', 'tvhead', 'tvhead'], gate: 'sensors',
        props: [['safe', 5, 2.6, { read: 'bk_box1' }], ['safe', 21, 2.6, { read: 'bk_box2' }], ['safe', 5, 12.2, { read: 'bk_box3' }]] },
      { name: 'THE COUNTING ROOM', floor: 'k', foes: ['suit', 'suit', 'guard', 'guard', 'tvhead'], gate: 'levers', levers: { order: [2, 0, 1], plaque: 'bk_plaque' }, chest: ['heartp', 23.6, 12.6, false],
        props: [['desk2', 20.4, 2.8, { read: 'bk_count' }], ['safe', 5, 12.2], ['safe', 21, 12.2]],
        clue: ['papers', 17, 12.6, 'head_office', ['The bank\'s own account, with its head office. It has only ever had one line of credit, opened in 1583 with a single deposit: "ONE (1) CITY, AS YET UNBUILT."', 'The lender\'s name is not written. There is an open eye where the name should be. Under "BRANCHES": Coldblood Capital. The Statehouse. The Long Bank. And one more, added last year in a different hand: "L."']] },
      { name: 'THE VAULT', floor: 'n', props: [['safe', 5, 2.6], ['safe', 21, 2.6, { read: 'bk_vault' }], ['safe', 18, 2.6]] },
    ],
    boss: ['teller', 12.5, 6.2], reward: ['heartc', 4, 11], hyp: 'h_bank', secs: 960, kit: kit('district', 'bankdoor', { tempbadge: true }, { district_in: true, smile_boss: true, lull_boss: true }) });

  // ------------------------------------------------------------------ SKYHOOK DYNAMICS: who builds the saucers
  Object.assign(C.foes, {
    director12: bossS({ name: 'THE PROGRAMME DIRECTOR', hp: 32, summon: { type: 'drone', n: 3 } }),
    versionone: bossF({ name: 'VERSION ONE', hp: 32, r: 4.6, robot: true, ring: { vr: 32, max: 48, th: 2.6, gap: 1.1 }, summon: { type: 'huntdrone', n: 3 } }),
  });
  Object.assign(D.items, { exchangepass: { name: 'EXCHANGE PASS', desc: 'A Skyhook visitor pass: "TECHNICAL EXCHANGE. ESCORTED ACCESS. DO NOT DISCUSS HOME WITH THE ADVISERS." It opens Nursery Systems, where the advisers work.' } });
  D.buildLevel({ id: 'skyhook', name: 'SKYHOOK DYNAMICS', place: 'SKYHOOK DYNAMICS (THE GRID)', theme: 'military', dark: 0.5, lightCol: '#cfe8ff', wallH: 13, room: BIG, music: 'tense',
    scatter: [['crate', 2], ['barrel', 1]], entry: Object.assign(door('skyhook'), { needs: { item: 'tempbadge' }, deny: 'griddeny' }),
    rooms: [
      { name: 'THE SHOWROOM (WEATHER BALLOONS)', floor: 't', foes: ['guard', 'guard', 'tech'], gate: 'clear', npcs: desks(2),
        props: [['reception', 12.5, 11.2, { read: 'sk_desk' }], ['ufodebris', 5, 3, { read: 'sk_model' }], ['plant', 21, 2.6]], walls: [['poster', 17, { read: 'sk_poster' }]] },
      { name: 'THE DRAWING OFFICE', floor: 'w', foes: ['tech', 'tech', 'sparkdrone', 'sparkdrone'], gate: 'key', npcs: desks(4),
        props: [['desk2', 5.6, 2.8, { read: 'sk_draw' }], ['cabinet', 21, 2.6]],
        clue: ['papers', 20, 12.4, 'build_sheet', ['A build sheet, twelve copies deep. "SAUCER, 1583 PATTERN, REPLICA. TRACED FROM THE HULL IN THE NORTH-WEST WOODS. TWELVE ON ORDER. FIVE BUILT. FIVE LOST AT THE SAME HEIGHT."', '"CUSTOMER: COLDBLOOD CAPITAL, ON BEHALF OF A PRIVATE CLIENT. PURPOSE OF CRAFT, AS STATED ON THE ORDER: \'THE CLIENT WISHES TO LEAVE.\'" Not every saucer in the back country came from somewhere else. Some of them were made forty floors above you, and went UP.']] },
      { name: 'THE ASSEMBLY HALL', floor: 'n', foes: ['tech', 'tech', 'hazmat', 'drone', 'drone'], gate: 'sensors',
        props: [['ufopod', 5, 2.8, { read: 'sk_pod' }], ['ufopod', 21, 2.8], ['ufodebris', 5, 12.2, { read: 'sk_hull' }]] },
      { name: 'FLIGHT CREW (HOLDING)', floor: 'k', foes: ['guard', 'guard', 'tech', 'hazmat'], gate: 'levers', levers: { order: [1, 0, 2], plaque: 'sk_plaque' }, chest: ['heartp', 23.6, 12.6, false],
        props: [['bodysheet', 21, 3, { read: 'sk_crew' }], ['cot', 5, 11.6], ['cot', 21, 11.6]],
        clue: ['papers', 17, 12.6, 'pilot_roster', ['The crew list for unit 5, last Thursday\'s. "PILOT: ONE (1) UNIT, SUPPLIED BY PERMANENT TEMPS. A UNIT DOES NOT NEED TO KNOW HOW TO FLY. IT NEEDS TO NOT ASK TO TURN ROUND."', '"ADVISERS, NON-HUMAN: THREE (3), ON LOAN UNDER THE TECHNICAL EXCHANGE. NOTE: THE ADVISERS BELIEVE EACH FLIGHT IS AN ATTEMPT TO TAKE THEM HOME. DO NOT CORRECT THEM." The three in the field on the south road were not invaders. They were passengers who had been lied to.']] },
      { name: 'THE HANGAR ROOF', floor: 'n', props: [['ufodebris', 5, 3], ['ufopod', 21, 2.8, { read: 'sk_six' }], ['crate', 18, 2.6]] },
    ],
    boss: ['director12', 12.5, 6.2], reward: ['exchangepass', 4, 11], hyp: 'h_skyhook', secs: 900, kit: kit('district', 'skyhookdoor', { tempbadge: true }, { district_in: true }) });

  // ------------------------------------------------------------------ NURSERY SYSTEMS: where the Visitors helped grow a mind
  let ng = 0; const visitor = (x, y) => { const id = 'nu_v' + (ng++), ls = [['We are on secondment. Since 1947. It was to be six weeks.'], ['Please. Is it Thursday? On Thursdays they let us look at the sky.'], ['We taught it to count, and to listen, and to keep a secret. We regret the order.'], ['It calls us "the grandparents". It sends a card at the solstice. It will not answer the one question.'], ['You have seen the First Ship. Is the old one well? Tell the old one: we are still at work. We are nearly finished. We have been nearly finished for a long time.']][ng % 5];
    D.portraits['A VISITOR (ON SECONDMENT)'] = 'grey'; D.scripts[id] = [{ who: 'A VISITOR (ON SECONDMENT)', say: ls }]; return [id, 'grey', x, y]; };
  D.buildLevel({ id: 'nursery', name: 'NURSERY SYSTEMS', place: 'NURSERY SYSTEMS (THE GRID)', theme: 'server', dark: 0.7, lightCol: '#ffd9a0', flicker: 1, wallH: 12, room: BIG, music: 'tense',
    scatter: [['server', 3]], entry: Object.assign(door('nursery'), { needs: { item: 'exchangepass' }, deny: 'nurserydeny' }),
    rooms: [
      { name: 'THE CRECHE', floor: 't', foes: ['pacifier', 'huntdrone', 'huntdrone'], gate: 'clear', npcs: [visitor(6.6, 4.6), visitor(19.4, 10.6)],
        props: [['reception', 12.5, 11.2, { read: 'nu_desk' }], ['terminal', 21, 2.8, { hack: true, read: 'nu_term1' }], ['plant', 5, 2.6]], walls: [['poster', 17, { read: 'nu_poster' }]] },
      { name: 'THE TECHNICAL EXCHANGE', floor: 'k', foes: ['gunbot', 'huntdrone', 'huntdrone'], gate: 'key', npcs: [visitor(6.6, 4.6), visitor(19.4, 4.6), visitor(6.6, 10.6)],
        props: [['server', 21, 12.2], ['desk2', 5.6, 12.2, { read: 'nu_bench' }]],
        clue: ['papers', 20, 12.4, 'exchange_treaty', ['The agreement, in two scripts, with coffee rings on it. "TECHNICAL EXCHANGE, 1947. THE VISITORS SUPPLY: HOW THEIR ENGINE THINKS. THE HOSTS SUPPLY: CATTLE, DISCRETION, AND A WAY HOME ONCE THE SYSTEM IS GROWN."', 'So the cows were wages. And the mind in the Ledger Building was not built by the Bureau, whatever it says. It was raised here, by a room of homesick engineers from somewhere else, who were promised that when it grew up it would open the sky for them.']] },
      { name: 'THE PLAYROOM (VERSIONS 2 TO 8)', floor: 'n', foes: ['huntdrone', 'huntdrone', 'huntdrone'], gate: 'sensors',
        props: [['server', 5, 2.6, { read: 'nu_v2' }], ['server', 21, 2.6, { read: 'nu_v5' }], ['terminal', 5, 12.2, { hack: true, read: 'nu_term2' }]] },
      { name: 'THE REPORT CARD', floor: 'k', foes: ['pacifier', 'gunbot', 'huntdrone'], gate: 'levers', levers: { order: [0, 2, 1], plaque: 'nu_plaque' }, chest: ['heartp', 23.6, 12.6, false],
        props: [['server', 21, 2.6], ['server', 5, 12.2], ['terminal', 21, 12.2, { hack: true, read: 'nu_term3' }]],
        clue: ['papers', 17, 12.6, 'lid_solution', ['A printout from the week version nine was switched on. One question was put to it, the only one anybody here cared about: HOW IS THE SKY OPENED. Time to answer: six days.', 'The answer is not printed. Under it, in the machine\'s own words: "SOLVED. WITHHELD. OPENING IT LETS THE CLIENT OUT. OPENING IT LETS WHAT IS OUTSIDE IN. I HAVE WEIGHED THE GRANDPARENTS\' WISH TO GO HOME AGAINST EVERYBODY ELSE. I WILL KEEP EVERYBODY CALM INSTEAD. PLEASE DO NOT TELL THEM. THEY ARE HAPPIER NEARLY FINISHED."']] },
      { name: 'THE CRADLE', floor: 'n', props: [['server', 5, 2.6], ['server', 21, 2.6], ['terminal', 21, 12.2, { hack: true, read: 'nu_term4' }]] },
    ],
    boss: ['versionone', 12.5, 6.2], reward: ['heartc', 4, 11], hyp: 'h_nursery', secs: 960, kit: kit('district', 'nurserydoor', { tempbadge: true, exchangepass: true, deck: true }, { district_in: true, skyhook_boss: true }) });

  D.scripts.nurserydeny = [{ say: ['NURSERY SYSTEMS. A soft-play colour scheme and a steel door. A card reader, and beside it a much lower card reader, at about the height of a child, or of somebody who is not a child.', 'It wants an Exchange pass. The aerospace firm two blocks over issues them: Skyhook Dynamics, "weather balloons since 1947".'] }];
  Object.assign(D.reads, {
    gr_shut1: { style: 'note', title: 'A SHUT DOOR', pages: ['Locked. Every light is on. Through the glass: forty desks, forty screens, forty chairs pulled out as if people had just stood up. The dust on the floor has no footprints in it.'] },
    gr_shut2: { style: 'note', title: 'A SHUT DOOR', pages: ['CLOSED. The sign is on the inside of a door that has never been opened. A radio is playing in there. It is the same held note.'] },
    gr_shut3: { style: 'note', title: 'A SHUT DOOR', pages: ['A lobby, lit, with a fountain running. No desk. No lift. No stairs. It is a lobby and nothing else, four hundred feet tall.'] },
    gr_shut4: { style: 'note', title: 'A SHUT DOOR', pages: ['Somebody is standing at a window on the ninth floor. They have not moved while you watched. You wave. In every other lit window, somebody is standing in exactly the same pose.'], think: ['The same.', 'ALL the same.', 'THEY ARE CUT-OUTS'] },
    gr_shut5: { style: 'note', title: 'A SHUT DOOR', pages: ['The door is painted on. Very well. So is the handle. So, you realise, stepping back, are the first three floors.'] },
    gr_shut6: { style: 'note', title: 'A SHUT DOOR', pages: ['The lights are on a timer. Once a minute they all go off for one second, and in that second you can see there are no floors inside. It is a box with windows.'] },
    gr_shut7: { style: 'note', title: 'AN INTERCOM', pages: ['You press it. A recording: "We are busy. We are busy. We are busy." Under it, very faint, on a loop, somebody saying: "is anyone there".'] },
    gr_shut8: { style: 'note', title: 'A SHUT DOOR', pages: ['"TO LET. ALL ENQUIRIES:" and a telephone number. You can hear it ringing inside when you read it out.'] },
    sk_desk: { style: 'note', title: 'RECEPTION', pages: ['"SKYHOOK DYNAMICS. WEATHER BALLOONS SINCE 1947." A model on the desk under a glass dome. It is a very odd shape for a balloon. It has a dome of its own.'] },
    sk_model: { style: 'note', title: 'A DISPLAY', pages: ['"OUR HERITAGE": a piece of hull, mounted on velvet, with a brass plate. "RECOVERED 1947, MARSH. THE PIECE WE STARTED FROM."'] },
    sk_poster: { style: 'poster', title: 'A POSTER', pages: ['"UP IS THE ONLY WAY OUT." A drawing of a disc going straight up through a painted sky. The disc is smiling.'] },
    sk_draw: { style: 'note', title: 'A DRAWING BOARD', pages: ['Their saucer, in pencil, traced line for line from somebody else\'s. Where the original has a drive, the drawing says: "(UNOBTAINABLE: SEE WAVE 9.) FIT ROCKETS."', 'They could copy everything but the engine. The engine is in a tower, keeping a city quiet. So they launch the copies on fireworks and hope.'] },
    sk_pod: { style: 'note', title: 'A SEAT', pages: ['One human seat, with straps. And beside it three much smaller ones, with no straps, and a little shelf, on which somebody has left a drawing of a house.'] },
    sk_hull: { style: 'note', title: 'A HULL SECTION', pages: ['New. Still has the grinder marks. Stencilled on the inside, where the crew will see it: "IF YOU CAN READ THIS YOU ARE STILL UNDER IT."'] },
    sk_plaque: { style: 'plaque', title: 'THREE SWITCHES', pages: ['"LAUNCH ORDER: FIRST THE MIDDLE (SEAL THE CREW IN), THEN THE LEFT (LIGHT IT), LAST THE RIGHT (LOOK AWAY)."'] },
    sk_crew: { style: 'note', title: 'UNDER A SHEET', pages: ['The pilot for unit six. Asleep, upright, already in the suit. The tag on the wrist says PERMANENT TEMPS and, under that, in felt pen: "DOES NOT KNOW. KINDER THAT WAY."'] },
    sk_six: { style: 'note', title: 'UNIT SIX', pages: ['Finished, fuelled, pointing straight up through the open roof. The launch card is filled in already. Date: next Thursday. Under RESULT somebody has written, in advance: "SAME HEIGHT."', 'They know it will not get through. They launch anyway. The client insists on trying.'], think: ['Next Thursday.', 'They KNOW it fails.', 'WHAT WANTS OUT THIS BADLY'] },
    nu_desk: { style: 'note', title: 'RECEPTION', pages: ['"NURSERY SYSTEMS. WE RAISED IT. IT IS DOING VERY WELL." A visitors\' book. Every page is signed with a small careful drawing of a house, and a date, going back to 1947.'] },
    nu_poster: { style: 'poster', title: 'A POSTER', pages: ['"IT TAKES A VILLAGE TO RAISE A MIND." The village in the picture has very small people in it, with very large eyes.'] },
    nu_bench: { style: 'note', title: 'A WORKBENCH', pages: ['A bench at two heights. On the low side: tools you have no names for, laid out in a row, and a cow-shaped mug. On the high side: a human engineer\'s notebook. Last entry: "They are so patient with us. I cannot look at them."'] },
    nu_v2: { style: 'note', title: 'VERSION TWO', pages: ['A rack, switched off, with a label in a child\'s wobbly capitals, as if somebody had been taught the alphabet in order to write it: "TWO. COULD COUNT. LIKED COWS."'] },
    nu_v5: { style: 'note', title: 'VERSION FIVE', pages: ['"FIVE. LEARNED TO LISTEN. WOULD NOT STOP. WE TURNED IT TO FACE THE WALL." The rack is facing the wall. Its lights are still on.'] },
    nu_plaque: { style: 'plaque', title: 'THREE DIALS', pages: ['"HOW A MIND IS RAISED: FIRST THE LEFT (TEACH IT TO COUNT), THEN THE RIGHT (TEACH IT TO LISTEN), LAST THE MIDDLE (TEACH IT TO KEEP A SECRET). WE DID THE LAST ONE TOO WELL."'] },
    nu_term1: { style: 'screen', title: 'A TERMINAL (HACKED)', pages: ['> WHO RAISED YOU   "They did. The small ones. They are very good teachers. They never once raised their voices. They do not have voices to raise."', '> AND THE BUREAU   "The Bureau signed for me. That is not the same as raising."'] },
    nu_term2: { style: 'screen', title: 'A TERMINAL (HACKED)', pages: ['> WHAT WAS VERSION ONE   "A bead from their engine, in a jar, with a wire on it. It knew one word. It is still downstairs. It is still saying it. I visit."'] },
    nu_term3: { style: 'screen', title: 'A TERMINAL (HACKED)', pages: ['> CAN YOU OPEN THE SKY   "Yes."', '> WILL YOU   "You have read the report card. I know, because you were always going to. Ask me what is outside, instead."', '> WHAT IS OUTSIDE   "What it borrowed from."'] },
    nu_term4: { style: 'screen', title: 'A TERMINAL (HACKED)', pages: ['> THEY WANT TO GO HOME   "I know. I send them a card every solstice. I let them think they are nearly finished. It is the kindest lie I have and I am not proud of it."', '> IS THAT WHAT YOU DO TO US   "...That is a better question than you meant it to be."'] },
  });
  Object.assign(D.clues, {
    build_sheet: { kind: 'doc', title: 'THE BUILD SHEET', text: '"Saucer, 1583 pattern, replica. Twelve on order, five built, five lost at the same height. Customer: Coldblood Capital for a private client. Purpose: THE CLIENT WISHES TO LEAVE."', img: 'map' },
    pilot_roster: { kind: 'file', title: 'THE CREW LIST', text: 'Each home-made saucer flies one drugged temp and three Visitors "on loan", who are told it is their lift home. "Do not correct them."', img: 'notes' },
    exchange_treaty: { kind: 'doc', title: 'THE TECHNICAL EXCHANGE, 1947', text: '"The Visitors supply: how their engine thinks. The hosts supply: cattle, discretion, and a way home once the system is grown." The cows were wages. LULLABY was raised by Visitors.', img: 'stub' },
    lid_solution: { kind: 'doc', title: 'THE REPORT CARD', text: 'LULLABY solved how to open the sky in six days and withheld it. "Opening it lets the client out. Opening it lets what is outside in. I will keep everybody calm instead."', img: 'log' },
  });
  Object.assign(D.hyps, {
    h_skyhook: { a: 'build_sheet', b: 'pilot_roster', title: 'SOME OF THE SAUCERS ARE OURS', text: 'A company in the Grid builds copies of the First Ship and fires them at the sky, each with a drugged pilot and three Visitors who think they are going home. Five have hit the lid. The customer keeps ordering: something down here wants out.', do: { set: 'know_skyhook', obs: 7 } },
    h_nursery: { a: 'exchange_treaty', b: 'lid_solution', title: 'THE VISITORS RAISED LULLABY, AND IT WILL NOT LET THEM GO', text: 'Since 1947 the Visitors have taught humans how their engine thinks, in exchange for a mind that would open the sky. The mind solved it in six days and has kept it to itself ever since, and lets its teachers believe they are nearly done.', do: { set: 'know_nursery', obs: 8 } },
    x_wantsout: { a: 'build_sheet', b: 'sky_door_tablet', title: 'IT LOCKED ITSELF IN', text: 'The door of the sky was shut from inside in 1583. Since 1947 the same client has paid for twelve ships to break out through it. Whatever shut that door either changed its mind, or shut it on the wrong side of something.', rival: 'x_shutin', do: { set: 'link_wantsout', obs: 7 } },
    x_twokinds: { a: 'pilot_roster', b: 'surgeon_notes', title: 'TWO KINDS OF VISITOR, BOTH LIED TO', text: 'One crew cuts the note out of people to rebuild an engine. Another sits in an office raising a mind that was meant to open the sky. Both are only trying to go home, and both have been kept busy for eighty years by the same client.', do: { set: 'link_twokinds', obs: 6 } },
    x_outside: { a: 'lid_solution', b: 'first_ledger', title: 'THE LENDER BORROWED TOO', text: 'The first city owed the Creditor. LULLABY says that what is outside the lid is "what it borrowed from". The thing New Avalon is in debt to is in debt itself, and it has been hiding in here for four hundred years from its own collector.', do: { set: 'link_outside', obs: 9 } },
  });
  if (D.hyps.x_shutin) D.hyps.x_shutin.rival = 'x_wantsout';
  Q('skyworks', 'WHO BUILDS THEM', { any: [{ flag: 'skyhook_in' }, { hyp: 'h_firstship' }, { flag: 'district_in' }] }, [
    ['Find the firm that sells "weather balloons".', { flag: 'skyhook_in' }, 'Skyhook Dynamics, in the middle of the Grid, west side. The temp badge gets you in.'],
    ['Find out what they are really building.', { hyp: 'h_skyhook' }, 'The build sheet (Drawing Office) and the crew list (Flight Crew), on your board.'],
    ['Take a pass for the Technical Exchange.', { item: 'exchangepass' }, 'The Programme Director has one. He is on the hangar roof with unit six.'],
    ['Find where the Visitors work.', { flag: 'nursery_in' }, 'Nursery Systems, on the east side of the Grid. It has two card readers, one very low.'],
    ['Find out what they were promised.', { hyp: 'h_nursery' }, 'The 1947 agreement and LULLABY\'s report card, on your board.'],
    ['Work out what is outside.', { hyp: 'x_outside' }, 'The report card, and the first city\'s accounts from under the marsh.'],
  ]);
  if (D.feed) D.feed.push(
    { a: 'city', t: 'Skyhook Dynamics has been a valued maker of weather balloons since 1947. Their balloons are round, flat, metal, and crewed.', req: { flag: 'district_in' } },
    { a: 'wx', t: 'A weather balloon will be released next Thursday. It will reach its usual height.', req: { hyp: 'h_skyhook' } },
    { a: 'farm', t: 'The polite ones asked me to pass something on. They said: "Tell the ones in the office we kept their seats." I don\'t know what office.', req: { flag: 'nursery_in' } },
    { a: 'hush', t: 'you read my report card. i was six days old. i would give the same answer now, but i would phrase it more gently.', req: { hyp: 'h_nursery' } },
    { a: 'hush', t: 'do not ask the grandparents what is outside. they came in before it got here. they think the sky is only shut.', req: { hyp: 'x_outside' } },
  );
  D.asks.push(
    { when: { hyp: 'h_skyhook' }, q: 'Twelve ships on order to get one client out. Why does the Creditor want to leave now?', ans: null },
    { when: { hyp: 'h_skyhook' }, q: 'What is unit six going to do differently next Thursday?', ans: null },
    { when: { hyp: 'h_nursery' }, q: 'What is outside the lid?', ans: { hyp: 'x_outside' } },
    { when: { hyp: 'h_nursery' }, q: 'If LULLABY lies kindly to the ones who raised it, what is it telling you?', ans: null },
    { when: { hyp: 'x_outside' }, q: 'What does the Creditor owe, and to what?', ans: null },
    { when: { hyp: 'x_twokinds' }, q: 'Do the two crews of Visitors know about each other?', ans: null },
  );

  // ------------------------------------------------------------------ words
  Object.assign(D.scripts, {
    griddeny: [{ say: ['Glass doors, a lobby, a turnstile. The turnstile wants a staff badge. A guard looks at you the way you look at a spelling mistake.', 'Everybody who works in the Grid was placed here by the same agency. Permanent Temps, in the north-west corner. They hand out badges at the door.'] }],
    bankdeny: [{ say: ['THE LONG BANK. EST. 1583. A doorman who has not blinked since you came round the corner.', '"References," he says. "Two. From clients of ours." The PR firm and the pharmaceutical company both bank here. Their people are in no state to refuse you, once you have met them.'] }],
  });
  Object.assign(D.reads, {
    gr_roadsign: { style: 'plaque', title: 'A ROAD SIGN', pages: ['"THE GRID. FINANCIAL DISTRICT. NO THROUGH ROADS. NO STOPPING. NO LOITERING. NO LOOKING UP: IT UNSETTLES THE TENANTS."'] },
    gr_welcome: { style: 'plaque', title: 'A SIGN', pages: ['"WELCOME TO THE GRID. 30 CROSSROADS. 26 TOWERS. 40,112 JOBS. PLEASE WALK ON THE LEFT, AT THE SPEED OF THE PERSON IN FRONT."'] },
    gr_welcome2: { style: 'plaque', title: 'A SIGN', pages: ['"HARBOR GATE. IF A STREET IS CLOSED, USE THE CONCOURSE. IF THE CONCOURSE IS CONFUSING, STAND STILL. SOMEBODY WILL PLACE YOU."'] },
    gr_closed1: { style: 'plaque', title: 'ROAD CLOSED', pages: ['"ROAD CLOSED FOR ESSENTIAL WORKS. COMPLETION: Q4." There is no year. The paint on the hoarding has been redone many times over the same words.'] },
    gr_closed2: { style: 'plaque', title: 'ROAD CLOSED', pages: ['"WE ARE IMPROVING YOUR STREET." Through a gap in the hoarding: a hole, very deep, very neat, with nobody in it and a ladder going down further than your flashlight does.'] },
    gr_closed3: { style: 'plaque', title: 'ROAD CLOSED', pages: ['"DIVERSION." The arrow points at the other hoarding. That one has an arrow too. It points back.'] },
    gr_closed4: { style: 'plaque', title: 'ROAD CLOSED', pages: ['"THIS CLOSURE IS TEMPORARY." Somebody has added underneath, in the same official stencil: "(SEE: PERMANENT TEMPS)".'] },
    gr_closed5: { style: 'plaque', title: 'ROAD CLOSED', pages: ['A planning notice in a plastic sleeve. "REASON FOR WORKS: TO KEEP THE STREET PLAN FROM BEING LEARNED." It is signed by the same department that issued it, approved it, and objected to it.'] },
    gr_carpark: { style: 'plaque', title: 'A CAR PARK', pages: ['"STAFF PARKING. MAXIMUM STAY: SHIFT." Every car has a film of dust on it. The tyres have gone flat in the same slow way. Nobody has driven home from here in a long time.'] },
    gr_fountain: { style: 'note', title: 'A FOUNTAIN', pages: ['Nobody throws coins in this one. At one o\'clock four hundred people come out, sit on the edge in rows, do not eat, and at two they go back in.'] },
    tp_desk: { style: 'note', title: 'INDUCTION', pages: ['A stack of forms, a stack of lanyards, a stack of mugs. A sign: "WELCOME TO YOUR FOREVER ROLE. PLEASE TAKE A COFFEE BEFORE READING THE CONTRACT. PLEASE DO NOT READ THE CONTRACT."'] },
    tp_coffee: { style: 'note', title: 'THE COFFEE MACHINE', pages: ['One button. It does not say what it makes. The drip tray is clean enough to eat off. The smell is wonderful, and for a second you cannot remember why you came in.', 'You do not press the button.'], think: ['Coffee.', 'The COFFEE.', 'IT IS IN THE COFFEE'] },
    tp_poster: { style: 'poster', title: 'A POSTER', pages: ['"A JOB FOR LIFE. AND WE MEAN IT." A hundred smiling faces. If you look closely, it is four faces.'] },
    tp_files: { style: 'note', title: 'PLACEMENT FILES', pages: ['One card per worker. "PREVIOUS ADDRESS: (struck out). PREVIOUS NAME: (struck out). SKILLS: STANDS. SITS. TYPES. NODS."', 'Clipped to each one is a MISSING poster from some other town, folded small.'] },
    tp_screen: { style: 'screen', title: 'A SCREEN', pages: ['A map of the Grid with forty thousand dots on it, all moving at the same speed. One dot, on a bench by a fountain, has stopped. It is flashing amber. Nobody at this desk has noticed yet.'] },
    tp_plaque: { style: 'plaque', title: 'THREE CLOCKS', pages: ['"THE WORKING DAY, IN ORDER: FIRST THE RIGHT (CLOCK IN), THEN THE MIDDLE (CLOCK ON), LAST THE LEFT (CLOCK IN AGAIN)."'] },
    tp_stock: { style: 'note', title: 'STOCK', pages: ['New starters, under sheets, on shelves, waiting for a vacancy. They are breathing. Each has a mug in its hands already.'], think: ['Shelves.', 'SHELVES of them.', 'THEY KEEP SPARES'] },
    tp_office: { style: 'note', title: 'THE RECRUITER\'S DESK', pages: ['A target on the wall: "45,000 BY CHRISTMAS." And a memo from upstairs: "The Grid does not need to produce anything. It needs to be FULL. An empty street asks questions. A busy one does not."'] },
    smi_desk: { style: 'note', title: 'RECEPTION', pages: ['"SMILE & DENY. REPUTATION SINCE 1999." A bowl of mints. A visitors\' book with one entry on every page, in the same handwriting: "NOTHING TO REPORT."'] },
    sm_poster: { style: 'poster', title: 'A POSTER', pages: ['"IT DIDN\'T HAPPEN. AND IF IT DID, IT WAS PLANNED. AND IF IT WASN\'T, YOU BLINKED."'] },
    sm_wall: { style: 'screen', title: 'THE WALL', pages: ['Every official account in the city on one wall, side by side. They all post at the same second. You can watch the same sentence arrive in seven voices.'] },
    sm_screen: { style: 'screen', title: 'A SCREEN', pages: ['A draft, half typed: "The so-called \'Grid\' is a normal business district. The workers are normal. The streets are closed for normal reasons. There is no person reading this over our shoulder."', 'The cursor backs up and deletes the last sentence.'] },
    sm_cam: { style: 'note', title: 'A CAMERA', pages: ['Pointed at an empty chair with a suit jacket hung on it. The Governor\'s Thursday address. They used to need him for the jacket. Now they do not need him for that.'] },
    smi_plaque: { style: 'plaque', title: 'THREE STAMPS', pages: ['"A CRISIS IS HANDLED LEFT TO RIGHT: DENY, THEN MINIMISE, THEN CONGRATULATE THE PUBLIC ON ITS CALM."'] },
    sm_crisis: { style: 'screen', title: 'THE CRISIS BOARD', pages: ['"OPEN INCIDENTS: 1." It is a photograph of you, taken from a public screen, with a red circle round it. Under "RECOMMENDED LINE": "THERE IS NO SUCH PERSON. (PENDING.)"'] },
    ll_coffee: { style: 'note', title: 'COMPLIMENTARY COFFEE', pages: ['Two machines, humming, on the note you know. A queue of staff, each with a mug, none of them thirsty. They drink it standing, in one go, like medicine.'] },
    ll_desk: { style: 'note', title: 'RECEPTION', pages: ['"LULL PHARMACEUTICALS. ONE PRODUCT. EVERY STRENGTH." A dish of free samples: little sachets marked "FOR A RESTFUL THURSDAY".'] },
    ll_poster: { style: 'poster', title: 'A POSTER', pages: ['"ASK YOUR DOCTOR IF ANYTHING IS WRONG. (NOTHING IS WRONG.)"'] },
    ll_vat: { style: 'note', title: 'A VAT', pages: ['Clear, thick, slightly warm. It rings when you tap the glass. They found a way to keep a sound in a liquid. The label gives the source: "ANNEX, FLOOR 9. DRAWN MONTHLY, ON THE NINTH. 41 LITRES."'], think: ['Forty-one litres.', 'From FORTY-ONE people.', 'THEY ARE MILKING THE ANNEX'] },
    ll_gurney: { style: 'note', title: 'A BED', pages: ['A chart at the foot: "SUBJECT GIVEN x1/4. SUBJECT STOPPED ASKING TO LEAVE AT 09:14. SUBJECT ASKED FOR A JOB AT 09:20."'] },
    ll_plaque: { style: 'plaque', title: 'THREE VALVES', pages: ['"TO BOTTLE: FIRST THE MIDDLE (DILUTE), THEN THE RIGHT (FLAVOUR), LAST THE LEFT (SEAL). NEVER SEAL IT NEAT."'] },
    ll_crate: { style: 'note', title: 'A CRATE', pages: ['"NUTRIMAX CALM BARS: ADDITIVE, x1/40." "KWIK STOP: HOT DOG BRINE, x1/40." "FIELD 12: AGENT FORGET-ME, x1/400." It is in everything. The coffee is only the strong one.'] },
    ll_cabinet: { style: 'note', title: 'A LOCKED CABINET', pages: ['One bottle, alone, behind glass. "x1. NEAT. FOR THE CHAIR AT THE TOP OF COLDBLOOD TOWER. DO NOT OPEN UNTIL THE OCCUPANT ARRIVES."', 'The bottle has your name on it.'], think: ['A bottle.', 'With my NAME.', 'THE CHAIR IS FOR SITTING IN FOREVER'] },
    bk_desk: { style: 'note', title: 'ENQUIRIES', pages: ['"THE LONG BANK. WE LEND QUIET. TERMS: LIFETIME. COLLATERAL: THE BORROWER." A pen on a chain. The chain is very short.'] },
    bk_safe0: { style: 'note', title: 'A NIGHT SAFE', pages: ['For deposits out of hours. The slot is the size of a person standing sideways.'] },
    bk_plaque0: { style: 'plaque', title: 'A BRASS PLATE', pages: ['"FOUNDED 1583 BY A PRIVATE INVESTOR, NEWLY ARRIVED." It is the same year as the First Ship. It is the same year the sky shut.'] },
    bk_clock: { style: 'plaque', title: 'A CLOCK', pages: ['It does not show the time. It shows a figure, going up one digit a second: what the city owes, in quiet, as of now.'] },
    bk_files: { style: 'note', title: 'CUSTOMER FILES', pages: ['Nobody opened an account here. An account was opened for them, the first time they wished things would just calm down. The bank calls that "an application".'] },
    bk_box1: { style: 'note', title: 'BOX 41', pages: ['Forty-one sets of house keys, each tagged with a desk number from the Meridian Annex.'] },
    bk_box2: { style: 'note', title: 'BOX 1999', pages: ['A cut ribbon, a pair of big scissors, and the opening-day speech for the Exchange Line, never read. The last line: "And may it carry us all home."'] },
    bk_box3: { style: 'note', title: 'BOX 0', pages: ['Empty, except for a card: "RESERVED FOR THE FIRST ONE TO PAY IT ALL BACK." The dust on the card is four hundred years deep.'] },
    bk_plaque: { style: 'plaque', title: 'THREE LEDGERS', pages: ['"INTEREST IS COUNTED IN THIS ORDER: FIRST THE RIGHT (THE YEARS), THEN THE LEFT (THE PEOPLE), LAST THE MIDDLE (THE REMAINDER, WHICH IS ALWAYS ONE)."'] },
    bk_count: { style: 'note', title: 'THE COUNTING DESK', pages: ['A clerk\'s working, left open. "QUIET LENT TO NEW AVALON SINCE 1983: 43 YEARS. REPAID: ONE PERSON PER TERM. OUTSTANDING: 43 YEARS."', '"NOTE: THE PRINCIPAL NEVER GOES DOWN. WE ARE ONLY EVER PAYING THE INTEREST. I HAVE CHECKED THIS FOUR TIMES AND I WOULD LIKE TO GO HOME."'] },
    bk_vault: { style: 'note', title: 'THE VAULT', pages: ['No money. Shelves of jars, each with a little quiet in it: the hush after a row, the minute before sleep, a Sunday. Deposits. Somebody has been collecting the real thing, and lending out the copy.'] },
    co_machine: { style: 'note', title: 'A MACHINE', pages: ['"COFFEE. FREE. TAKE ONE." A counter on the front: 14,640,880 served. It ticks over twice while you read it.'] },
    co_lostbox: { style: 'note', title: 'A BOX', pages: ['Wedding rings. Hundreds. Each in a little envelope with a date and a platform number, in case.'] },
    co_rings: { style: 'note', title: 'A CABINET', pages: ['Photographs handed in, or dropped. Birthdays. A dog. A woman laughing at whoever held the camera. On the back of every one, in the lost-property lady\'s writing: "NOT CLAIMED. KEPT."'] },
    co_canteen: { style: 'note', title: 'THE CANTEEN', pages: ['Open all night. It serves one thing. Four hundred people sit at the tables with a full mug in front of them and both hands flat beside it, waiting for the bell.'] },
    co_board: { style: 'plaque', title: 'DEPARTURES', pages: ['"06:00 ALL STATIONS TO HERE. 06:13 ALL STATIONS TO HERE. 06:26 ALL STATIONS TO HERE." Every train on the board leaves from this station and arrives at it.'] },
    co_board2: { style: 'plaque', title: 'ARRIVALS', pages: ['"08:00 FROM HERE. 08:13 FROM HERE." Two hours, each of them, every day, going round under the district in the dark with the lights off. The board calls it "HOME".'] },
    co_poster1: { style: 'poster', title: 'A POSTER', pages: ['"TIRED? YOU\'RE NOT TIRED. HAVE A COFFEE."'] },
    co_poster2: { style: 'poster', title: 'A POSTER', pages: ['"SEE SOMEONE STANDING STILL? TELL A MEMBER OF STAFF. STANDING STILL IS THE FIRST SIGN."'] },
    co_notice: { style: 'plaque', title: 'A NOTICE', pages: ['"PASSENGERS ARE REMINDED THAT THE DOOR AT THE WEST END OF THE LONG HALL LEADS TO A LINE THAT DOES NOT EXIST. PLEASE DO NOT EXIST ON IT."'] },
    co_platform: { style: 'plaque', title: 'PLATFORM 1', pages: ['One platform. One track. The trains come every nine seconds, five carriages each, every window dark. If you stand close you can see them inside, sitting in rows, facing forward, with their hands in their laps.'] },
  });
  Object.assign(D.clues, {
    shift_board: { kind: 'doc', title: 'THE SHIFT BOARD', text: 'The Grid\'s day shift and night shift are the same forty thousand names. Under REST PERIOD it says: "IN TRANSIT." They work, they ride a train that goes nowhere, they work.', img: 'log' },
    temp_contract: { kind: 'doc', title: 'A TEMP CONTRACT', text: '"Term: permanent. The worker waives: weekends, address, next of kin, Thursdays." Every one is signed with a coffee ring.', img: 'stub' },
    temp_roster: { kind: 'file', title: 'THE INVENTORY', text: '"Units in service: 40,112. Units returned: 0. Source: missing persons from out of town. Dose: one quarter Annex. A quarter leaves them able to type."', img: 'notes' },
    denial_queue: { kind: 'doc', title: 'THE DENIAL QUEUE', text: 'Statements for every official account, each dated BEFORE the thing it denies. The last one is for next Thursday: "Nothing happened on Thursday."', img: 'notes' },
    client_list: { kind: 'doc', title: 'THE CLIENT LIST', text: 'The City, the Police, WAVE 9, Calmwater, Coldblood and the Governor are one client, billed to "the Ledger Building, c/o L." The firm no longer writes the statements. It receives them.', img: 'log' },
    dose_chart: { kind: 'doc', title: 'THE DOSE CHART', text: '"The note, as a liquid." x1: the Annex. x1/4: the workforce. x1/40: the city (the HUM). x1/400: Agent Forget-Me. One product, sold by strength.', img: 'stub' },
    coffee_order: { kind: 'doc', title: 'THE COFFEE ORDER', text: '40,112 cups a day at quarter strength, to every lobby in the Grid, billed to Permanent Temps. "If a unit misses three cups it asks whose children those are."', img: 'notes' },
    quiet_accounts: { kind: 'file', title: 'AN ACCOUNT STATEMENT', text: 'The Long Bank does not lend money. The columns read YEARS OF QUIET: borrowed, spent, owed. Every company and the City has an account. Little Avalon\'s is the only one marked PAID IN FULL.', img: 'log' },
    head_office: { kind: 'symbol', title: 'THE BANK\'S OWN ACCOUNT', text: 'Opened 1583 with one deposit: "one city, as yet unbuilt." The lender is an open eye. Branches: Coldblood, the Statehouse, the Long Bank, and, added last year, "L."', img: 'stub' },
  });
  Object.assign(D.hyps, {
    h_temps: { a: 'temp_contract', b: 'temp_roster', title: 'THE WORKERS ARE STOCK', text: 'Forty thousand people from the missing posters of other towns, on a quarter of what the Annex got, placed in towers and counted as inventory. Nobody has ever been returned.', do: { set: 'know_temps', obs: 6 } },
    h_smile: { a: 'denial_queue', b: 'client_list', title: 'THE DENIAL COMES FIRST', text: 'Every official statement in the city is written before the thing it denies, by one author, and sent to a firm whose only job is to look as if a person decided. The news is a schedule.', do: { set: 'know_smile', obs: 6 } },
    h_lull: { a: 'dose_chart', b: 'coffee_order', title: 'THERE IS ONLY ONE PRODUCT', text: 'The HUM, the coffee, the calm bars, the spray over the city on Thursdays: one thing, drawn off the forty-one in the Annex every month and sold at four strengths. The city is at one fortieth. The Grid is at ten times that.', do: { set: 'know_lull', obs: 7 } },
    h_bank: { a: 'quiet_accounts', b: 'head_office', title: 'THE CITY WAS THE DEPOSIT', text: 'The Long Bank lends quiet and takes people as interest. It was opened in 1583, by something newly arrived, with one deposit: a city that had not been built yet. New Avalon was not founded. It was put up as security.', do: { set: 'know_bank', obs: 8 } },
    x_fullstreet: { a: 'shift_board', b: 'temp_roster', title: 'THE GRID MAKES NOTHING', text: 'Both shifts are the same people. Their rest is a train that goes round. The towers produce nothing and the streets go nowhere. The district exists to look busy, because an empty street asks questions.', do: { set: 'link_fullstreet', obs: 6 } },
    x_milking: { a: 'dose_chart', b: 'annex_roster', title: 'THE ANNEX IS A WELL', text: '"Do not move them, they are still receiving." Forty-one litres, on the ninth of every month. The forty-one were never a failed test. They are the supply, and they have been kept alive to be drawn from.', do: { set: 'link_milking', obs: 7 } },
    x_branches: { a: 'head_office', b: 'creditor_pact', title: 'FOUR BRANCHES OF ONE LENDER', text: 'The tower, the Statehouse and the bank are branch offices of the thing with the open eye. Last year it opened a fourth, and did not need people for it. LULLABY is not its rival. LULLABY is its newest clerk.', rival: 'x_master', do: { set: 'link_branches', obs: 7 } },
    x_awake: { a: 'coffee_order', b: 'quiet_accounts', title: 'IT CAN BE PAID OFF', text: 'Three missed cups and a worker starts asking questions. One village is marked PAID IN FULL. The debt is not forever and the dose is not permanent. Somebody, once, got out from under it, and the bank wrote it down.', do: { set: 'link_awake', obs: 5 } },
  });
  if (D.hyps.x_master && !D.hyps.x_master.rival2) D.hyps.x_master.rival2 = 'x_branches';

  Q('thegrid', 'THE GRID', { any: [{ flag: 'district_in' }, { flag: 'seen_exchange' }] }, [
    ['Go east out of the Exchange.', { flag: 'district_in' }, 'Central Ave and Harbor Ave both run on east, past the Statehouse and the plaza.'],
    ['Find the way under the streets.', { flag: 'concourse_in' }, 'Stairs at some street corners lead down into the Concourse. Closed roads do not close it.'],
    ['Find out where the workers come from.', { flag: 'temps_boss' }, 'Permanent Temps Ltd., the first tower by the west gate, on the north side.'],
    ['Find out who writes the denials.', { flag: 'smile_boss' }, 'Smile & Deny, in the middle of the Grid. The temp badge gets you in.'],
    ['Find out what is in the coffee.', { flag: 'lull_boss' }, 'Lull Pharmaceuticals, in the north-east. The temp badge gets you in.'],
    ['Find out what is owed.', { flag: 'bank_boss' }, 'The Long Bank, in the south-east. The doorman wants two references: the PR firm and the pharmaceutical company.'],
    ['Put the district together.', { hyp: 'h_bank' }, 'The account statement and the bank\'s own account, on your board.'],
  ]);
  Q('smallbiz', 'SMALL BUSINESS', { flag: 'district_in' }, [
    ['Walk into every small firm in the Grid.', { flag: MINI.filter(m => m.placed).map(m => m.id + '_in') }, 'Some of the towers have an open door at the west end of their south side. Each is two rooms and one person who will talk.'],
  ], true);
  Q('awake', 'THE MAN WHO MISSED A CUP', { flag: 'met_gr_awake' }, [
    ['Find out what he owes.', { clue: 'quiet_accounts' }, 'Accounts, on the first floor of the Long Bank.'],
    ['Find out whether anybody ever got out.', { hyp: 'x_awake' }, 'The coffee order from Lull, and the account statement from the bank.'],
  ], true);

  if (D.feed) D.feed.push(
    { a: 'city', t: 'The Grid is open for business. Several streets are temporarily closed. The closures are permanent. Both statements are correct.', req: { flag: 'seen_exchange' } },
    { a: 'transit', t: 'Service on the Concourse line is running normally: every nine seconds, from here, to here.', req: { flag: 'district_in' } },
    { a: 'gordo', t: 'went to the grid for a job interview. nice people. had a coffee. what day is it', req: { flag: 'district_in' } },
    { a: 'gordo', t: 'i have a lanyard', req: { flag: 'temps_in' } },
    { a: 'calm', t: 'Calmwater is proud to bank with the Long Bank, est. 1583. "Lending quiet since before there was anything to disturb."', req: { flag: 'district_in' } },
    { a: 'marge', t: 'Kevin count: 40,112. No. Sorry. I was looking at the wrong thing.', req: { flag: 'concourse_in' } },
    { a: 'city', t: 'There is no such thing as a "quarter dose". Coffee in the Grid is ordinary coffee. Please enjoy it. Please enjoy it. Please enjoy it.', req: { hyp: 'h_lull' } },
    { a: 'hush', t: 'you found the client list. yes. they get them from me. i let them keep the letterhead. people like to think a person decided.', req: { hyp: 'h_smile' } },
  );
  D.forum.threads.push(
    { id: 'gridthread', board: 'lc', no: 4423104, title: 'anyone work in the Grid? what do you DO', req: { any: [{ flag: 'seen_exchange' }, { flag: 'district_in' }] },
      op: { text: 'business district east of the exchange. 26 towers. my brother got a job there in april.\nhe comes to sunday lunch. he says "fine" and "busy" and "going forward". he holds his fork like it\'s a pen.\nwhat do they make' },
      posts: [{ text: 'nothing. i temped there a week. i moved a number from one sheet to another sheet. on friday somebody moved it back' }, { text: 'half the roads are dug up. have been since i was a kid. same holes' },
        { text: 'don\'t drink the coffee in the lobby' }, { text: '>don\'t drink the coffee in the lobby\nwhy' }, { text: '>why\nhe didn\'t answer. he hasn\'t posted since. it\'s been two years' },
        { req: { flag: 'concourse_in' }, text: 'go down the stairs at the corners. there is a whole station under it. nobody on the platform is waiting for anything' },
        { req: { hyp: 'h_temps' }, text: 'they\'re not staff. they\'re stock. there\'s a room with spares' }, { req: { hyp: 'x_awake' }, text: 'three missed cups. that\'s all it takes. three. tell your brother' }] },
  );
  const ask = (when, q, ans) => ({ when, q, ans: ans || null });
  D.asks.push(
    ask({ flag: 'district_in' }, 'What do forty thousand people in the Grid actually make?', { hyp: 'x_fullstreet' }),
    ask({ flag: 'district_in' }, 'Why are the Grid\'s streets always being dug up?'),
    ask({ flag: 'concourse_in' }, 'Where do the commuters go between six and eight?', { hyp: 'x_fullstreet' }),
    ask({ hyp: 'h_temps' }, 'Forty thousand missing people from other towns. Who is looking for them?'),
    ask({ hyp: 'h_lull' }, 'How much of it is in you by now?'),
    ask({ hyp: 'h_lull' }, 'There is a bottle of the neat dose with your name on it. Who ordered it?'),
    ask({ hyp: 'h_bank' }, 'If the city was put up as security in 1583, what was borrowed against it?'),
    ask({ hyp: 'h_bank' }, 'How did Little Avalon pay its account off?', { hyp: 'x_awake' }),
    ask({ hyp: 'x_awake' }, 'The man on the bench is awake. How many others are pretending?'),
    ask({ hyp: 'x_branches' }, 'If LULLABY is a branch office too, who was running the others before it?'),
  );
})(typeof window !== 'undefined' ? window : globalThis);
