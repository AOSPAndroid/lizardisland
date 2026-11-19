// ============================================================================
// THE RABBIT HOLE: THE BACK COUNTRY. West of Avalon Woods the county road runs out of the city and into
// everything the city sends away: a mountain whose snow is ordered in advance, a ranch where the cows
// come back with thank-you notes, a lake with a shy local, a village where the missing people live,
// a marsh where somebody reads numbers into a radio, a mansion, a factory that makes faces, a closed
// hospital, an antenna field, a refinery and a tower that writes the weather.
// One big outdoor map, with heights (Mount Grumble climbs in four tiers), and the doors to 15 levels.
// Also here: the reptiles who wear human faces (one hit knocks the face off), the new foes, and
// THE NEIGHBOURS (unmask the shapeshifters living in plain sight). Everything is made up.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, A = D.maps.avalon;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const E = (type, x, y, o) => Object.assign({ k: 'foe', type, x, y }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x, y, dir });
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const Q = (id, title, req, steps, side) => D.quests.push({ id, title, req, side: !!side, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });

  // ------------------------------------------------------------------ new things to carry
  Object.assign(D.items, {
    lizmask: { name: 'LIZARD MASK', desc: 'A rubber lizard face, made for lizards who wear human faces, so other lizards can tell. Wear it and the family\'s guards take you for a cousin.' },
    invite: { name: 'GLASSMOOR INVITATION', desc: '"THE LONG TABLE requests the pleasure of THE OCCUPANT at the Glassmoor masquerade. Masks required. Faces optional." Found in the dead letters.' },
    towercard: { name: 'WEATHER TOWER CARD', desc: 'A Weather Adjustments access card: "WEATHER TOWER - ALL FLOORS - DO NOT LET THE FORECASTER SEE YOU USING THE LIFT".' },
    weatherremote: { name: 'WEATHER REMOTE', desc: 'The Forecaster\'s remote. One button that works: CLEAR. Margo says the fog out in the Triangle never lifts. This would lift it.' },
  });
  Object.assign(D.props, {
    haybale: { w: 6, h: 4 }, cow: { w: 8, h: 4 }, floatcow: { w: 8, h: 4, solid: false }, tractor: { w: 10, h: 6 }, letterpile: { w: 6, h: 4 }, sorting: { w: 10, h: 4 },
    gurney: { w: 8, h: 4 }, dripstand: { w: 2, h: 2 }, tapereel: { w: 6, h: 4 }, vat: { w: 10, h: 8 }, maskrack: { w: 8, h: 4 }, sewing: { w: 6, h: 4 },
    parasol: { w: 6, h: 6 }, cake: { w: 6, h: 6 }, snowpile: { w: 8, h: 6 }, tent: { w: 10, h: 8 }, wreck: { w: 14, h: 8 }, lifebuoy: { w: 3, h: 3, solid: false },
    lostpile: { w: 10, h: 6 }, chalkboard: { w: 8, h: 3 }, hedge: { w: 8, h: 4 }, coil: { w: 6, h: 6 }, mast: { w: 3, h: 3 }, mailbox: { w: 3, h: 3 }, rowboat: { w: 10, h: 5, solid: false },
    cropsign: { w: 4, h: 2 }, icecol: { w: 4, h: 4 }, scope2: { w: 6, h: 6 },
  });

  // ------------------------------------------------------------------ new foes: reptiles in human faces, and the rest of the back country
  const brawl = (o) => Object.assign({ ai: 'brawler', r: 2.3, speed: 28, sight: 72, reach: 9, windup: 0.42, lunge: 92, lungeT: 0.19, dmg: 1, recover: 0.55, cd: [0.35, 0.9], weight: 1, coins: [1, 3] }, o);
  const shoot = (o) => Object.assign({ ai: 'shooter', r: 2.4, speed: 22, sight: 76, near: 24, far: 44, windup: 0.7, dart: 95, dartR: 1.1, dmg: 1, cd: [1.3, 2.1], range: 62, reach: 8, weight: 1.2, coins: [1, 3] }, o);
  const float = (o) => Object.assign({ ai: 'floater', r: 2.2, speed: 16, sight: 72, orbit: 26, windup: 0.75, ring: { vr: 34, max: 30, th: 2.2 }, dmg: 1, cd: [2.2, 3.0], weight: 0.6, fly: true, coins: [1, 2] }, o);
  const bossB = (o) => Object.assign({ ai: 'brawler', boss: true, r: 3.8, speed: 25, sight: 99, reach: 13, windup: 0.55, lunge: 128, lungeT: 0.24, dmg: 1, recover: 0.6, cd: [0.3, 0.8], weight: 4, enrage: { at: 0.3, speed: 34, cd: [0.2, 0.5] }, coins: [0, 0] }, o);
  const bossF = (o) => Object.assign({ ai: 'floater', boss: true, r: 4.2, speed: 17, sight: 99, orbit: 30, windup: 0.8, ring: { vr: 34, max: 46, th: 2.4, gap: 1.2 }, dmg: 1, cd: [1.5, 2.3], weight: 5, fly: true, enrage: { at: 0.3, cd: [1.0, 1.6] }, coins: [0, 0] }, o);
  const bossS = (o) => Object.assign({ ai: 'shooter', boss: true, r: 3.4, speed: 22, sight: 99, near: 26, far: 48, windup: 0.6, dart: 100, dartR: 1.3, dmg: 1, cd: [0.8, 1.4], range: 70, reach: 9, weight: 3, enrage: { at: 0.3, cd: [0.5, 0.9] }, coins: [0, 0] }, o);
  Object.assign(C.foes, {
    // reptiles who look like people (calm until the first hit knocks the face off)
    masked: brawl({ name: 'PASSER-BY', hp: 4, speed: 30, lunge: 96, coins: [2, 4], mask: ['clerk', 'jogger', 'tourist', 'birder', 'mailman', 'fisher', 'baker', 'librarian', 'suit'] }),
    guest: brawl({ name: 'GUEST', hp: 4, speed: 30, coins: [3, 6], talk: 'guest', mask: ['gent', 'lady', 'waiter'] }),
    villager: brawl({ name: 'VILLAGER', hp: 4, coins: [2, 4], talk: 'villager', mask: ['farmer', 'local', 'golfer'] }),
    maskworker: brawl({ name: 'FACE FITTER', hp: 4, coins: [2, 4], talk: 'maskworker', mask: ['worker', 'hazmat', 'staff'] }),
    bouncer: brawl({ name: 'BOUNCER', hp: 7, r: 2.6, speed: 24, lunge: 112, lungeT: 0.22, weight: 1.7, coins: [3, 5], talk: 'bouncer', mask: ['suit', 'ranger', 'sailor'] }),
    lizguard: brawl({ name: 'FAMILY GUARD', hp: 5, speed: 30, lunge: 100, weight: 1.3, coins: [2, 5], calm: { item: 'lizmask' }, talk: 'lizguard', alarmMsg: 'THE GUARDS SMELL A MAMMAL! The whole family is looking at you.' }),
    stoneguard: brawl({ name: 'STONE WARDEN', hp: 6, r: 2.5, speed: 18, lunge: 84, windup: 0.6, recover: 0.8, weight: 2.4, coins: [2, 4] }),
    facetailor: bossB({ name: 'THE FACE TAILOR', hp: 28, summon: { type: 'maskworker', n: 3 } }),
    matriarch: bossB({ name: 'THE MATRIARCH', hp: 32, r: 4.2, speed: 22, reach: 14, lunge: 132, weight: 5, summon: { type: 'guest', n: 3 }, enrage: { at: 0.35, speed: 36, cd: [0.15, 0.45], windup: 0.42 } }),
    host: bossF({ name: 'THE HOST', hp: 26, summon: { type: 'guest', n: 3 } }),
    keystone: bossB({ name: 'THE KEYSTONE', hp: 30, r: 4.4, speed: 18, reach: 14, windup: 0.7, lunge: 118, weight: 7, summon: { type: 'stoneguard', n: 2 } }),
    // government experiments
    listener: shoot({ name: 'LISTENER', hp: 3, coins: [2, 4] }),
    bigear: bossF({ name: 'THE BIG EAR', hp: 26, r: 4.6, ring: { vr: 30, max: 50, th: 2.6, gap: 1.1 }, summon: { type: 'listener', n: 2 } }),
    viewer: shoot({ name: 'REMOTE VIEWER', hp: 3, dart: 85, coins: [2, 3] }),
    farseer: bossS({ name: 'THE FAR-SEER', hp: 24, fly: true, summon: { type: 'viewer', n: 3 } }),
    hologhost: brawl({ name: 'PROJECTION', hp: 2, speed: 36, lunge: 100, lungeT: 0.17, weight: 0.7, coins: [1, 2] }),
    orderly: brawl({ name: 'ORDERLY', hp: 4, speed: 26, lunge: 96, weight: 1.3, coins: [1, 3] }),
    calmbot: shoot({ name: 'CALM UNIT', hp: 4, speed: 18, dart: 80, coins: [1, 3] }),
    nightporter: bossB({ name: 'THE NIGHT PORTER', hp: 26, summon: { type: 'hologhost', n: 3 } }),
    drhush: bossF({ name: 'DR. HUSH', hp: 28, ring: { vr: 28, max: 52, th: 2.6, gap: 1.0 }, summon: { type: 'orderly', n: 2 } }),
    // chemtrails
    tech: brawl({ name: 'ARRAY TECH', hp: 4, speed: 26, coins: [1, 3] }),
    sparkdrone: float({ name: 'SPARK', hp: 2, speed: 18 }),
    hazmat: shoot({ name: 'SPRAYER', hp: 4, dart: 88, coins: [1, 3] }),
    stormcoil: bossF({ name: 'THE STORM COIL', hp: 28, r: 4.4, ring: { vr: 38, max: 50, th: 2.4, gap: 1.0 }, summon: { type: 'sparkdrone', n: 3 } }),
    mixer: bossB({ name: 'THE MIXER', hp: 30, r: 4.4, speed: 20, weight: 6, summon: { type: 'hazmat', n: 2 } }),
    forecaster: bossS({ name: 'THE FORECASTER', hp: 26, summon: { type: 'drone', n: 2 } }),
    // cryptids and the paranormal
    grey: shoot({ name: 'LITTLE GREY', hp: 3, speed: 26, dart: 92, coins: [1, 3] }),
    orb: float({ name: 'GLOW ORB', hp: 2 }),
    herdsman: bossF({ name: 'THE HERDSMAN', hp: 26, r: 4.6, summon: { type: 'grey', n: 3 } }),
    frostdrone: float({ name: 'FROST DRONE', hp: 2 }),
    snowcrew: brawl({ name: 'SNOW CREW', hp: 4, speed: 24, weight: 1.3, coins: [1, 3] }),
    snowmachine: bossS({ name: 'THE SNOW MACHINE', hp: 28, r: 4.2, speed: 14, weight: 7, summon: { type: 'frostdrone', n: 2 } }),
    fogwisp: float({ name: 'FOG WISP', hp: 2, speed: 18 }),
    maelstrom: bossF({ name: 'THE MAELSTROM', hp: 28, r: 4.8, speed: 15, ring: { vr: 30, max: 52, th: 2.6, gap: 1.0 }, summon: { type: 'crab', n: 3 } }),
    letter: float({ name: 'DEAD LETTER', hp: 1, speed: 22, r: 1.8, ring: { vr: 30, max: 24, th: 2.0 } }),
    postghost: brawl({ name: 'GHOST CLERK', hp: 3, speed: 27, coins: [1, 3] }),
    returnsender: bossF({ name: 'RETURN TO SENDER', hp: 24, summon: { type: 'letter', n: 4 } }),
  });
  Object.assign(D.text, {
    masked: ['Lovely weather for basking. For WALKING. For walking.', 'I am a normal human person, enjoying a normal human day.', 'Do you also like... warm rocks?', 'Blink. Blink. See? I blink like you.', 'Nice day to be warm-blooded!', 'Excuse me. I have to go and eat a whole egg. Cooked. Like a human.', 'Hello, fellow mammal.', 'My face is my real face. Why do you ask?'],
    guest: ['Divine party.', 'Is that your real face? Ha! Ha. Ha.', 'The canapés are crickets. I mean CAVIAR.', 'Darling, your mask is so convincing.', 'One simply MUST try the heat lamp.', 'I don\'t believe we\'ve been introduced. Good.'],
    villager: ['Morning! Quiet out here, isn\'t it?', 'No hum out here. No hum at all.', 'Lovely day for sitting on a hot stone.', 'You\'re not from round here. Neither am I! I mean, I am.', 'The cows came back again last night.'],
    maskworker: ['Back to the line.', 'Smile check: passed.', 'Two hundred noses before lunch.', 'Don\'t touch the faces. They\'re drying.', 'If anyone asks, we make Halloween masks.'],
    bouncer: ['Name\'s not on the list.', 'Move along.', 'Nice face. Shame if it fell off.'],
    lizguard: ['Welcome home, cousin.', 'Lovely scales. New mask?', 'Grandmother is on the lawn.', 'The cake is in the shade. Don\'t let it get warm.', 'Ssseat yourself anywhere.'],
    lizguardAlarm: ['MAMMAL!', 'THAT\'S NOT A COUSIN!', 'HSSS! IMPOSTOR!'],
    unmasked: ['HSSSS!', 'MY FACE! I PAID FOR THAT FACE!', 'SSSSO YOU KNOW.', 'THAT WAS RENTED!', 'HSSS! RUDE!', 'THE FACE WAS FOR LEGAL REASONS!'],
  });

  // ------------------------------------------------------------------ THE BACK COUNTRY (one map, 224 x 144, heights on Mount Grumble and the Glassmoor hill)
  const paint = [['fill', 'T'], [',', 2, 2, 221, 141]];
  const forest = (x0, y0, x1, y1) => paint.push(['T', x0, y0, x1, y1]);
  const stairs = (x0, x1, yTop, zLow, zHigh) => paint.push(['ramp', zLow, zHigh, x0, yTop, x1, yTop + 1, 'n', 'stairs']);
  const bld = (x0, y0, x1, y1, h) => { paint.push(['B', x0, y0, x1, y1]); if (h) paint.push(['ht', h, x0, y0, x1, y1]); };
  const facades = [];
  const front = (x0, x1, y1, style, col, sign, neon) => facades.push(Object.assign({ x0, x1, y1, style, col }, sign ? { sign } : {}, neon ? { neon } : {}));
  // the north-west woods, the woods around the mountain (it is a pyramid of tiers) and the Glassmoor woods
  forest(2, 2, 43, 47); forest(44, 2, 51, 27); forest(139, 2, 165, 27); forest(52, 2, 61, 16); forest(129, 2, 138, 16); forest(62, 2, 75, 7); forest(115, 2, 128, 7);
  forest(147, 28, 165, 42); forest(217, 2, 221, 60);
  // MOUNT GRUMBLE: four tiers, 16 higher each, snow at the top, stairs between them
  paint.push(['d', 44, 28, 146, 39], ['lv', 16, 44, 28, 146, 39], [',', 46, 30, 144, 37]);
  paint.push(['n', 52, 17, 138, 27], ['lv', 32, 52, 17, 138, 27]);
  paint.push(['I', 62, 8, 128, 16], ['lv', 48, 62, 8, 128, 16]);
  paint.push(['I', 76, 2, 114, 7], ['lv', 64, 76, 2, 114, 7]);
  stairs(60, 61, 40, 0, 16); stairs(112, 113, 40, 0, 16); stairs(70, 71, 28, 16, 32); stairs(128, 129, 28, 16, 32); stairs(98, 99, 17, 32, 48); stairs(94, 95, 8, 48, 64);
  paint.push(['d', 60, 42, 61, 49], ['d', 112, 42, 113, 98], ['d', 70, 30, 71, 37], ['d', 128, 30, 129, 37]);
  // LAKE MERROW: an oval of water with sand round it, the pavilion island and its pier, the lake house on the north shore
  for (let y = 50; y <= 94; y++) { const v = (y - 72) / 21; if (Math.abs(v) <= 1) { const hw = Math.round(22 * Math.sqrt(1 - v * v)); paint.push(['y', 86 - hw, y, 86 + hw, y]); } }
  for (let y = 54; y <= 90; y++) { const v = (y - 72) / 18.5; if (Math.abs(v) <= 1) { const hw = Math.round(19 * Math.sqrt(1 - v * v)); paint.push(['~', 86 - hw, y, 86 + hw, y]); } }
  paint.push(['y', 79, 63, 93, 76], [',', 80, 64, 92, 75], ['b', 85, 77, 87, 92], ['d', 86, 93, 86, 98]);
  // QUIET ACRES: yard, barn, farmhouse, fenced fields of corn (with crop circles in them)
  paint.push(['d', 6, 50, 56, 68], ['C', 6, 71, 56, 95], ['F', 6, 70, 56, 70], ['d', 24, 70, 26, 70], ['d', 24, 64, 26, 98], ['d', 6, 82, 56, 82]);
  const circle = (cx, cy, r) => { for (let y = cy - r - 1; y <= cy + r + 1; y++) for (let x = cx - r - 1; x <= cx + r + 1; x++) { const d = Math.hypot(x - cx, y - cy); if (Math.abs(d - r) < 0.75 || d < 1.2) paint.push([',', x, y, x, y]); } };
  circle(14, 77, 4); circle(42, 88, 5); circle(46, 76, 3);
  bld(18, 54, 32, 63, 16); front(18, 32, 63, 'cabin', [150, 50, 40], 'QUIET ACRES');
  bld(38, 54, 46, 59, 12); front(38, 46, 59, 'house', [220, 210, 180]);
  // the county road (asphalt east of the village, dirt to the west) and the south road
  paint.push(['d', 4, 99, 99, 100], ['=', 100, 99, 223, 100], ['d', 74, 101, 75, 130], ['d', 176, 101, 177, 130], ['d', 74, 131, 220, 132]);
  // LITTLE AVALON: main street, a cross street, houses, the seed bank, the store, the hall
  paint.push(['o', 118, 82, 164, 83], ['o', 138, 64, 139, 98], [':', 118, 80, 164, 81], [':', 118, 84, 164, 85]);
  bld(120, 72, 127, 79, 14); front(120, 127, 79, 'house', [170, 120, 100]);
  bld(129, 72, 136, 79, 16); front(129, 136, 79, 'stucco', [190, 176, 140]);
  bld(141, 70, 150, 79, 18); front(141, 150, 79, 'brick', [120, 110, 100], 'COUNTY SEED BANK');
  bld(152, 72, 158, 79, 14); front(152, 158, 79, 'house', [120, 140, 150]);
  bld(120, 86, 128, 93, 14); front(120, 128, 86 + 7, 'shop', [210, 190, 150], 'GENERAL STORE');
  bld(130, 87, 136, 93, 12); front(130, 136, 93, 'house', [160, 170, 130]);
  bld(141, 86, 150, 93, 18); front(141, 150, 93, 'hall', [200, 196, 186], 'LITTLE AVALON HALL');
  bld(152, 87, 158, 93, 14); front(152, 158, 93, 'brick', [150, 90, 70]);
  // the Last Stop Diner, on the road in from the city
  bld(192, 90, 202, 96, 12); front(192, 202, 96, 'shop', [220, 200, 160], 'LAST STOP DINER', '#ff4a6a');
  // the east fields: the mask factory, the weather tower, the Glassmoor hill and its manor
  paint.push([':', 150, 56, 172, 60], ['d', 160, 61, 161, 81]);
  paint.push([':', 196, 54, 212, 58], ['d', 204, 59, 205, 98]);
  paint.push(['d', 166, 6, 216, 34], ['lv', 16, 166, 6, 216, 34], [',', 168, 8, 214, 32], ['P', 178, 20, 202, 30], ['F', 166, 33, 216, 33], ['d', 190, 33, 191, 33], ['d', 190, 37, 191, 98], ['d', 190, 20, 191, 32]);
  stairs(190, 191, 35, 0, 16);
  // the south: the marsh (and the numbers shack), Array 7's fenced field, the hospital and the refinery
  paint.push(['M', 4, 103, 70, 141]);
  for (const [x0, y0, x1, y1] of [[8, 106, 16, 110], [36, 104, 48, 108], [44, 126, 60, 134], [6, 128, 14, 138], [52, 112, 64, 118], [30, 132, 38, 139]]) paint.push(['~', x0, y0, x1, y1]);
  paint.push(['b', 20, 101, 21, 123], ['b', 20, 122, 31, 123], ['b', 21, 112, 50, 113]);
  paint.push(['F', 80, 104, 140, 104], ['F', 80, 104, 80, 129], ['F', 140, 104, 140, 129], ['F', 80, 129, 140, 129], ['d', 109, 129, 111, 130], ['d', 109, 126, 111, 128]);
  paint.push([':', 146, 125, 172, 130]);
  paint.push(['p', 180, 125, 218, 130]);
  // the way back to the city, at the east edge
  paint.push(['=', 218, 99, 223, 100]);

  // the buildings with doors (the levels' entrances) are added by each level's builder spec; here, where they stand
  D.country = {
    observatory: { x: 94, y: 5, b: { x0: 88, y0: 2, x1: 100, y1: 5 } }, icecaves: { x: 107, y: 22, b: { x0: 104, y0: 19, x1: 110, y1: 22 } },
    lakehouse: { x: 80, y: 50, b: { x0: 76, y0: 45, x1: 84, y1: 50 } }, reunion: { x: 86, y: 70, b: { x0: 82, y0: 65, x1: 90, y1: 70 } },
    ranch: { x: 25, y: 63 }, numbers: { x: 28, y: 121, b: { x0: 24, y0: 116, x1: 32, y1: 121 } }, array7: { x: 110, y: 125, b: { x0: 104, y0: 119, x1: 116, y1: 125 } },
    farsight: { x: 145, y: 79 }, maskworks: { x: 161, y: 55, b: { x0: 152, y0: 44, x1: 170, y1: 55 } }, tower: { x: 204, y: 53, b: { x0: 200, y0: 45, x1: 208, y1: 53 } },
    manor: { x: 190, y: 19, b: { x0: 180, y0: 9, x1: 200, y1: 19 } }, hospital: { x: 159, y: 124, b: { x0: 148, y0: 112, x1: 170, y1: 124 } },
    refinery: { x: 198, y: 124, b: { x0: 182, y0: 110, x1: 214, y1: 124 } },
  };
  const objs = [
    S('fromcity', 221, 99.5, 'left'), X('tocity', 223, 99, 'avalon', 'countyroad', { th: 2 }),
    Z('c_road', 168, 94, 223, 104, { area: 'THE COUNTY ROAD', set: 'country_in' }), Z('c_mtn', 44, 2, 146, 41, { area: 'MOUNT GRUMBLE', set: 'seen_grumble' }),
    Z('c_top', 76, 2, 114, 7, { area: 'THE SUMMIT', set: 'grumble_top', zmin: 60 }),
    Z('c_ranch', 4, 50, 58, 98, { area: 'QUIET ACRES', set: 'seen_ranch' }), Z('c_lake', 60, 42, 110, 98, { area: 'LAKE MERROW', set: 'seen_lake' }),
    Z('c_village', 116, 62, 166, 98, { area: 'LITTLE AVALON', set: 'seen_village' }), Z('c_manor', 166, 6, 216, 38, { area: 'GLASSMOOR', set: 'seen_glassmoor' }),
    Z('c_marsh', 4, 101, 72, 141, { area: 'THE MARSH', set: 'seen_marsh' }), Z('c_array', 78, 102, 142, 132, { area: 'ARRAY 7', set: 'seen_array' }),
    Z('c_south', 144, 101, 221, 141, { area: 'THE SOUTH ROAD', set: 'seen_southroad' }), Z('c_east', 166, 40, 221, 93, { area: 'THE EAST FIELDS', set: 'seen_eastfields' }),
    // the diner: the cook knows a bit about everything out here
    N('dinercook', 'baker', 197, 97.6), P('sign', 189.4, 97.6, { read: 'cr_roadsign' }), P('bench', 199.6, 97.6), P('streetlamp', 193, 97.4), L(196, 96, 50, '#ffb070'),
    P('busstop', 214, 97.4, { read: 'cr_busstop' }), P('sign', 219, 101.6, { read: 'cr_welcome' }),
    // Mount Grumble: a hiker at the foot, signs on every tier
    N('hiker', 'jogger', 114.5, 44, { face: 'up' }), P('sign', 110.6, 43, { read: 'cr_grumble' }), P('sign', 96.4, 23.6, { read: 'cr_hut' }), P('sign', 92.4, 10.6, { read: 'cr_summit' }),
    P('telescope', 82, 5, { read: 'cr_scope' }), P('bench', 106, 5.6), P('snowpile', 70, 12), P('snowpile', 120, 13), P('tent', 66, 24, { read: 'cr_tent' }), P('campfire', 74, 24.6), P('icecol', 118, 11.6),
    // Quiet Acres
    N('farmer', 'farmer', 36, 64.6), P('haybale', 10, 56), P('haybale', 13, 56.6), P('tractor', 46, 64.6), P('cow', 10, 63), P('cow', 50, 52.6),
    P('floatcow', 30, 78, { read: 'cr_floatcow' }), P('floatcow', 48, 92), P('cropsign', 14.5, 70.6, { read: 'cr_circles' }), P('mailbox', 22.6, 66, { read: 'cr_ranchmail' }),
    // Lake Merrow: Lottie on the shore, a rowboat, the pavilion lights over the water
    N('lottie', 'lottie', 64.6, 62, { face: 'right' }), P('sign', 89.6, 93.6, { read: 'cr_pier' }), P('sign', 74, 51.6, { read: 'cr_lakehouse' }), P('rowboat', 100, 92, { read: 'cr_rowboat' }),
    P('parasol', 81.6, 73.4), P('parasol', 90.6, 73.4), L(86, 70, 60, '#ffd890'), N('skywatcher', 'birder', 108, 96, { face: 'up' }),
    // Little Avalon: the people the city lost (and some people who aren't people)
    N('lav_rosa', 'librarian', 124, 80.6), N('lav_ted', 'fisher', 147, 84.6), N('lav_pike', 'farmer', 156, 80.6), N('lav_mayor', 'curator', 145.5, 94.6),
    P('fountain', 130, 81, { read: 'cr_fountain' }), P('bench', 126, 85.4), P('bench', 134, 85.4), P('mailbox', 151.6, 81),
    P('streetlamp', 122, 80.4), P('streetlamp', 136, 80.4), P('streetlamp', 154, 80.4), P('streetlamp', 162, 84.4), P('sign', 117, 82.5, { read: 'cr_village' }),
    E('villager', 122, 84.4, { look: 'farmer', patrol: [[119, 84], [136, 84]], unmaskSet: 'nb7' }), E('villager', 150, 80.4, { look: 'local', patrol: [[141, 80], [163, 80]], unmaskSet: 'nb8' }),
    E('villager', 138.5, 70, { look: 'golfer', patrol: [[138, 66], [138, 78]], unmaskSet: 'nb9' }), E('villager', 160, 84.4, { look: 'local', patrol: [[152, 84], [164, 84]], unmaskSet: 'nb10' }),
    L(130, 82, 60, '#ffe0a0'), L(150, 82, 60, '#ffe0a0'),
    // the east fields
    P('sign', 163.4, 57.4, { read: 'cr_masks' }), P('crate', 152, 58.6), P('crate', 154.4, 58.6), P('barrel', 170, 58.4),
    P('sign', 201.6, 55.6, { read: 'cr_tower' }), P('acunit', 210, 56), P('antenna', 197.6, 56),
    N('glassmoor_gate', 'butler', 193, 34.6, { face: 'down' }), P('sign', 188, 36.4, { read: 'cr_glassmoor' }), P('fountain', 190, 25.4, { read: 'cr_glassfountain' }),
    P('statue', 182, 22.4), P('statue', 198, 22.4), P('hedge', 182, 27), P('hedge', 198, 27), P('hedge', 182, 30.4), P('hedge', 198, 30.4), L(190, 24, 70, '#fff0c8'),
    // the marsh and the numbers shack
    P('mast', 35, 117.4, { read: 'cr_mast' }), P('sign', 22.6, 103, { read: 'cr_marsh' }), P('radio', 33.4, 122.6), L(28, 121, 40, '#9dff7a', { flicker: 1 }),
    // Array 7, the hospital, the refinery
    P('sign', 112.6, 131.6, { read: 'cr_array' }), P('sign', 155, 129.6, { read: 'cr_hospital' }), P('sign', 194, 129.6, { read: 'cr_refinery' }),
    P('watertower', 186, 128), P('watertower', 214, 128), P('barrel', 202, 128.6), P('barrel', 204.4, 128.6), P('vat', 210, 127),
    P('bench', 166, 127.4), P('streetlamp', 150, 129), P('streetlamp', 168, 129),
  ];
  for (let x = 86; x <= 134; x += 8) for (const y of [108, 115]) objs.push(P('civicantenna', x, y));
  for (const x of [86, 94, 126, 134]) objs.push(P('civicantenna', x, 122));
  // a local grid (rectangles only) to drop trees, bushes and stones on open grass, away from everything else
  const grid = (() => { const w = 224, h = 144, gr = new Array(w * h).fill('#'); for (const op of paint) { if (op[0] === 'fill') { gr.fill(op[1]); continue; } if (op.length !== 5 || typeof op[0] !== 'string' || op[0].length !== 1) continue; for (let y = Math.max(0, op[2]); y <= Math.min(h - 1, op[4]); y++) for (let x = Math.max(0, op[1]); x <= Math.min(w - 1, op[3]); x++) gr[y * w + x] = op[0]; } return { at: (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? '#' : gr[y * w + x] }; })();
  const ramps = paint.filter(op => op[0] === 'ramp');
  const nearRamp = (x, y) => ramps.some(r => x >= r[3] - 3 && x <= r[5] + 3 && y >= r[4] - 3 && y <= r[6] + 3);
  let seed = 1983; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const open = (x, y, r, chs) => { for (let yy = y - r; yy <= y + r; yy++) for (let xx = x - r; xx <= x + r; xx++) if (!chs.includes(grid.at(xx, yy))) return false; return true; };
  const free = (x, y, d) => !objs.some(o => o.k !== 'zone' && o.k !== 'light' && Math.hypot((o.x || 0) - x, (o.y || 0) - y) < d);
  for (let i = 0, put = 0; i < 4000 && put < 230; i++) {
    const x = 3 + Math.floor(rnd() * 218), y = 3 + Math.floor(rnd() * 138), c = grid.at(x, y);
    if (!(c === ',' || c === 'I' || c === 'M') || !open(x, y, 2, [',', 'I', 'M']) || nearRamp(x, y) || !free(x, y, 4.2)) continue;
    if (x > 116 && x < 166 && y > 62 && y < 98) continue;                     // keep the village tidy
    if (x > 176 && x < 204 && y > 18 && y < 32) continue;                     // and the manor's garden
    const k = rnd(); objs.push(P(c === 'M' ? (k < 0.5 ? 'bush2' : 'stone') : k < 0.62 ? 'tree' : k < 0.84 ? 'bush' : 'stone', x, y)); put++;
  }
  D.maps.country = { name: 'THE BACK COUNTRY', size: [224, 144], theme: 'country', wallH: 14, dark: 0.55, dayDark: 0, outdoor: true, music: 'night', dayMusic: 'day', paint, objs, facades };
  D.places.push({ id: 'country', name: 'THE BACK COUNTRY (LAST STOP DINER)', map: 'country', at: 'fromcity', req: { flag: 'country_in' } });

  // ------------------------------------------------------------------ the county road leaves Avalon Woods to the west
  A.paint.push(['d', 0, 67, 17, 68]);
  A.objs.push(X('countyroad', 0, 67, 'country', 'fromcity', { th: 2, needs: { item: 'flashlight' }, deny: 'countrydeny' }), S('countyroad', 1.6, 67.5, 'right'), P('sign', 6, 66.2, { read: 'cr_citysign' }));

  // ------------------------------------------------------------------ THE NEIGHBOURS: six shapeshifters in the city, four in the village. One hit each.
  A.objs.push(
    E('masked', 24, 14.4, { look: 'jogger', patrol: [[18, 14], [34, 14]], unmaskSet: 'nb1' }),
    E('masked', 100, 14.4, { look: 'mailman', patrol: [[92, 14], [112, 14]], unmaskSet: 'nb2' }),
    E('masked', 88, 31.4, { look: 'tourist', patrol: [[80, 31], [96, 31]], unmaskSet: 'nb3' }),
    E('masked', 150, 51.4, { look: 'birder', patrol: [[140, 51], [160, 51]], unmaskSet: 'nb4' }),
    E('masked', 240, 45.5, { look: 'suit', patrol: [[232, 45], [250, 45]], unmaskSet: 'nb5' }),
    E('masked', 284, 27.6, { look: 'librarian', patrol: [[276, 27], [292, 27]], unmaskSet: 'nb6' }),
  );

  // ------------------------------------------------------------------ people
  const once = (id, who, lines, more) => [{ if: { not: 'met_' + id }, who, say: lines, do: Object.assign({ set: 'met_' + id }, more || {}) }];
  Object.assign(D.scripts, {
    countrydeny: [{ say: ['The county road runs west into the woods, and the woods are pitch black.', 'Not without a flashlight.'] }],
    dinercook: once('dinercook', 'THE COOK', ['Last stop before nowhere. Coffee\'s free if you tell me something weird. Everybody does.', 'Out here? Mount Grumble up north: they say it snows up there in July. The ranch, west: lights over the corn. The lake: don\'t bother Lottie. The village: nicest people you\'ll ever meet. Too nice.', 'And the manor on the hill, the factory with no sign, the tower, the hospital that closed in \'83, the antenna field, the refinery. Nobody goes. Everybody wonders.']).concat([
      { if: { not: 'know_masks' }, who: 'THE COOK', say: ['Truck from that face factory comes through every Thursday. Boxes say "FACES - HUMAN - ASSORTED". Driver tips well. Doesn\'t blink.'] },
      { if: { not: 'met_lottie' }, who: 'THE COOK', say: ['Lottie? Lives in the lake. Shy. Long neck. If you see her, say hi from the diner. She likes the pie.'] },
      { who: 'THE COOK', say: ['Thursday\'s the day out here. Trucks, lights, fog. The whole county breathes out on a Thursday.'] },
    ]),
    hiker: once('hiker', 'A HIKER', ['Four tiers to the top. Stairs every time, they built them for the observatory people.', 'The snow\'s weird. It\'s July. It\'s always July up there, if you ask the snow.', 'There\'s a survey hut on the third tier. Door\'s open. I don\'t go in. Something in there is very tall and very polite.']).concat([{ who: 'A HIKER', say: ['The old astronomer\'s still up there, I think. Counts stars. Says they move on Thursdays.'] }]),
    farmer: once('farmer', 'THE FARMER', ['Lights over the corn again. Third time this week. They take a cow, they bring her back. With a NOTE.', 'Look, I don\'t mind. The notes are polite. But the barn\'s got bigger. On the inside. I measured.', 'Go on, have a look. Barn door\'s open now. Mind the little fellas.']).concat([{ who: 'THE FARMER', say: ['"Thank you for the cow. She was very informative." That\'s the last one. Framed it.'] }]),
    barndeny: [{ say: ['The barn door is chained. A note: "BARN CLOSED FOR... BARN REASONS. ASK THE FARMER."'] }],
    lottie: once('lottie', 'LOTTIE', ['Oh! Oh, a person. Don\'t take a picture. Everybody takes a picture. They always come out blurry and then they blame ME.', 'I\'ve lived in this lake for four hundred years and nobody has ever asked how I am.', 'The family on the island are the problem. Every reunion they chase me with croquet mallets. They call me "the help". I am NOT the help.']).concat([
      { if: { flag: 'reunion_boss' }, who: 'LOTTIE', say: ['You chased off the family! The lake is so QUIET. Come and see my house, north shore. I have photos. All blurry.'] },
      { who: 'LOTTIE', say: ['The family\'s guards only let in family. Lizard family. If you had a lizard face... a rubber one... nobody would know.'] },
    ]),
    skywatcher: once('skywatcher', 'THE SKY WATCHER', ['Eleven trails this morning. ELEVEN. They go out from the refinery south of the road, they go up, they go to the same spot every time.', 'There\'s a spot in the sky over the antenna field where the blue doesn\'t match. Like a patch on jeans.', 'Antenna field\'s fenced. Staff only. The staff wear lanyards, same as the big company in Midtown.']).concat([{ who: 'THE SKY WATCHER', say: ['The tower on the east fields writes the forecast. The forecast is ALWAYS right. Think about that.'] }]),
    glassmoor_gate: [
      { if: { item: 'invite' }, who: 'THE GATEKEEPER', say: ['An invitation. Addressed to "the occupant". How delightfully anonymous. Do go up. Masks are compulsory. Faces are... discouraged.'], do: { set: 'glassmoor_ok' } },
      { who: 'THE GATEKEEPER', say: ['Glassmoor is private. The Long Table dines tonight. Invitation only.', 'Invitations go out by post. If one has gone astray, it will be wherever lost letters go.'] },
    ],
    lav_rosa: once('lav_rosa', 'ROSA', ['Oh, hello! You\'re from the city? I used to live on Elm Block. My sister thinks I\'m missing. I\'m not missing, I\'m HERE.', 'I wrote to her. Twice. The letters never arrived. The post office in Midtown is... not well.']).concat([{ who: 'ROSA', say: ['It\'s quiet out here. You can hear yourself think. In the city there\'s always that hum under everything.'] }]),
    lav_ted: once('lav_ted', 'OLD TED', ['Moved out here in \'84. The year after the hum came on. Lot of us did. Only the ones who could hear it.', 'Careful with the friendly ones. Some folk out here smile with too many teeth. You can tell when you give \'em a shove.']).concat([{ who: 'OLD TED', say: ['The seed bank\'s locked with symbols. Little decoder ring would read it. Kids had them in cereal boxes once.'] }]),
    lav_pike: once('lav_pike', 'MR. PIKE', ['I was on a poster in the city. MISSING. Nice photo, too. I\'m fine! I just wanted a garden.', 'Thursdays there\'s fog off the south road and a truck from the refinery. We keep the windows shut.']).concat([{ who: 'MR. PIKE', say: ['The hospital down the south road closed the year the hum started. Lights still go on at night. Nobody pays the bill.'] }]),
    lav_mayor: once('lav_mayor', 'THE MAYOR', ['Welcome to Little Avalon! Population: everyone who left. We don\'t ask why. The answer\'s usually the same.', 'There\'s a census in the hall. Every name on it is on a missing poster in the city. Nobody here is missing. They\'re just away.'], { clue: 'village_census' }).concat([{ who: 'THE MAYOR', say: ['If you see a neighbour blinking sideways, that\'s not a neighbour. We have a few. They think nobody notices.'] }]),
  });
  Object.assign(D.reads, {
    cr_citysign: { style: 'sign', title: 'COUNTY ROAD', pages: ['"COUNTY ROAD - THE BACK COUNTRY - LAST STOP DINER 2 MI." Someone has scratched under it: "NO HUM PAST THIS POINT".'] },
    cr_roadsign: { style: 'sign', title: 'THE DINER', pages: ['"LAST STOP DINER. PIE. COFFEE. NO QUESTIONS (EXCEPT ABOUT PIE)."'] },
    cr_busstop: { style: 'notice', title: 'BUS STOP', pages: ['The timetable lists one bus, every Thursday, from the city to "WHERE YOU NEED TO BE". It has never been late.'] },
    cr_welcome: { style: 'sign', title: 'WELCOME', pages: ['"YOU ARE NOW LEAVING NEW AVALON. PLEASE TAKE YOUR THOUGHTS WITH YOU."'] },
    cr_grumble: { style: 'sign', title: 'MOUNT GRUMBLE', pages: ['"MOUNT GRUMBLE - 4 TIERS - OBSERVATORY AT THE SUMMIT. SNOW: GUARANTEED." Guaranteed by whom, it does not say.'] },
    cr_hut: { style: 'sign', title: 'SURVEY HUT', pages: ['"COUNTY SURVEY HUT (1983). STAFF ONLY." Under it, in a different hand: "AND THE NEIGHBOUR. HE\'S NICE."'] },
    cr_summit: { style: 'sign', title: 'THE SUMMIT', pages: ['"OBSERVATORY. PLEASE DO NOT TOUCH THE SKY."'] },
    cr_scope: { style: 'plaque', title: 'A TELESCOPE', pages: ['Coin-operated. You put in a coin. Far to the west, past the marsh, past the sea, the horizon is very slightly too straight.'], think: ['Lenses do that.', 'Lenses don\'t do that.', 'THE HORIZON IS A RULER.'] },
    cr_tent: { style: 'note', title: 'A TENT', pages: ['A Weather Adjustments tent. Inside: a clipboard. "SNOW DELIVERED: 40 TONS. SIGNED FOR BY: THE NEIGHBOUR (PAW PRINT)."'] },
    cr_floatcow: { style: 'note', title: 'A COW', pages: ['A cow, hovering a foot off the ground, chewing. She looks completely at peace with this.'] },
    cr_circles: { style: 'sign', title: 'CROP CIRCLES', pages: ['"CROP CIRCLES - VIEWING $2 - HONESTY BOX". The box is full of coins and three notes in a language that is mostly dots.'] },
    cr_ranchmail: { style: 'letter', title: 'THE RANCH MAILBOX', pages: ['A letter: "Dear Farmer. Thank you for the cow. She was very informative. We return her with thanks and a small gift (enclosed: one moon rock, slightly used). - The Visitors."'] },
    cr_pier: { style: 'sign', title: 'THE PIER', pages: ['"PRIVATE PIER. PAVILION: COLDBLOOD FAMILY REUNION. FAMILY ONLY. NO MAMMALS."'] },
    cr_lakehouse: { style: 'sign', title: 'THE LAKE HOUSE', pages: ['"LOTTIE\'S. KNOCK. SHE IS SHY. KNOCK SOFTLY."'] },
    cr_rowboat: { style: 'note', title: 'A ROWBOAT', pages: ['Painted on the side: "MONSTER WATCH TOURS". Someone has crossed out MONSTER and written NEIGHBOUR.'] },
    cr_fountain: { style: 'plaque', title: 'THE FOUNTAIN', pages: ['"LITTLE AVALON. FOUNDED 1984 BY PEOPLE WHO WANTED A QUIET LIFE."'] },
    cr_village: { style: 'sign', title: 'LITTLE AVALON', pages: ['"LITTLE AVALON - POP. 212 - TWINNED WITH NOWHERE."'] },
    cr_masks: { style: 'sign', title: 'NO SIGN', pages: ['A blank sign on a factory with no name. Under the blank: "VERY NORMAL FACES LTD. (TRADE ONLY)".'] },
    cr_tower: { style: 'sign', title: 'THE WEATHER TOWER', pages: ['"COUNTY WEATHER TOWER. TOMORROW\'S FORECAST, TODAY. AUTHORISED CARDHOLDERS ONLY."'] },
    cr_glassmoor: { style: 'sign', title: 'GLASSMOOR', pages: ['"GLASSMOOR. THE LONG TABLE. INVITATION ONLY. TRESPASSERS WILL BE SEATED."'] },
    cr_glassfountain: { style: 'plaque', title: 'A FOUNTAIN', pages: ['A marble fountain of a very long table. The water runs the length of it and nobody at the table ever gets a drink.'] },
    cr_mast: { style: 'plaque', title: 'A RADIO MAST', pages: ['A rusty mast humming with a shortwave signal. Painted at the base: "STATION NINE - DO NOT ANSWER".'] },
    cr_marsh: { style: 'sign', title: 'THE MARSH', pages: ['"THE MARSH. BOARDWALK ONLY. IF YOU HEAR NUMBERS, KEEP WALKING."'] },
    cr_array: { style: 'sign', title: 'ARRAY 7', pages: ['"ARRAY 7 - ATMOSPHERIC RESEARCH - AVALON HOLDINGS STAFF ONLY - LANYARDS MUST BE VISIBLE".'] },
    cr_hospital: { style: 'sign', title: 'ST. WAKEFIELD\'S', pages: ['"ST. WAKEFIELD\'S HOSPITAL. CLOSED 1983." The door is boarded shut. Light comes through the boards.'] },
    cr_refinery: { style: 'sign', title: 'THE REFINERY', pages: ['"AVALON CONTRAIL CO. - REFINERY 2 - MASKS MUST BE WORN BEYOND THIS POINT (GAS, NOT FACES)".'] },
  });

  // ------------------------------------------------------------------ the TASKS list: the road out, and the neighbours
  Q('country', 'THE BACK COUNTRY', { any: [{ flag: 'rescued' }, { flag: 'country_in' }, { flag: 'islands_in' }] }, [
    ['Take the county road west out of Avalon Woods.', { flag: 'country_in' }, 'At the far west edge of the woods, past the Visitor Center, a dirt road leaves the city.'],
    ['Have a coffee at the Last Stop Diner.', { flag: 'met_dinercook' }, 'The diner is on the county road, just past the city limits.'],
    ['Visit Little Avalon.', { flag: 'met_lav_mayor' }, 'The village is in the middle of the back country, north of the road. The mayor is by the hall.'],
    ['Climb Mount Grumble to the summit.', { flag: 'grumble_top' }, 'Four tiers, stairs on each. The path starts north of the road, between the lake and the village.'],
  ], true);
  const NB = ['nb1', 'nb2', 'nb3', 'nb4', 'nb5', 'nb6'], NB2 = ['nb7', 'nb8', 'nb9', 'nb10'];
  Q('neighbours', 'THE NEIGHBOURS', { any: [{ flag: 'tip_masks' }, { flag: NB[0] }, { flag: 'read_neighbours' }, { flag: 'country_in' }] }, [
    ['Unmask the six shapeshifters living in the city.', { flag: NB }, 'They walk the pavements like everyone else: Main St, Old Town, the Lower Stacks, Harbor Ave, Central Ave. One hit knocks a face off. Reptilian Vision shows their eyes.'],
    ['Unmask the four in Little Avalon.', { flag: NB2 }, 'In the back country village. They smile a lot.'],
    ['Tell Dana what you saw.', { flag: 'neighbours_done' }, 'She is at your apartment, once you have got her out of WAVE 9.'],
  ], true);
  D.scripts.danahome.unshift({ if: { flag: NB.concat(NB2), not: 'neighbours_done' }, who: 'DANA VOX', say: ['Ten faces. Ten rubber faces, and ten lizards walking home without them.', 'They\'re not invading. They\'re COMMUTING. They live here. Somebody sells them the faces.', 'Here: I kept this for the day somebody believed me.'], do: { set: 'neighbours_done', clue: 'neighbours_file', give: 'heartc' } });
  Object.assign(D.clues, {
    neighbours_file: { kind: 'file', title: 'THE NEIGHBOURS', text: 'Ten shapeshifters in human faces, living ordinary lives in the city and the village. Same face supplier, by the look of the seams.', img: 'notes' },
    village_census: { kind: 'doc', title: 'THE LITTLE AVALON CENSUS', text: '212 names. Every one is on a MISSING poster in the city. Every one moved out after 1983, when the hum came on. Nobody here is missing. They\'re just away.', img: 'notes' },
  });
})(typeof window !== 'undefined' ? window : globalThis);
