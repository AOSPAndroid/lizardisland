// ============================================================================
// THE RABBIT HOLE: the edges of the map, made bigger.
//
//   GREYMOOR   (greymoor)  west of the Back Country, down the old county road: a moor where it is always about to
//                          get dark. HOLLOWAY HALL (a haunted manor), a cemetery with THE OSSUARY under it, a village
//                          half under the marsh whose people have not noticed they are dead, standing stones, a medium.
//   THE FLATS  (flats)     east of the Grid, past the Remainder: the bit of the map the city zoned as "regeneration".
//                          GLOW (a street drug made out of the Grid's waste) is cooked at GLOWWORKS and studied at
//                          PHARM SEVEN; the people it is sold to live in the trailer park in between.
//
// The drugs here are invented. They are shown for what they do to people, and nobody here explains how to make them.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, CTRY = D.maps.country, DIST = D.maps.district;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const E = (type, x, y, o) => Object.assign({ k: 'foe', type, x, y }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x, y, dir });
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Ch = (id, x, y, give, o) => Object.assign({ k: 'chest', id, x, y, give }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const talk = (id, who, ch, lines) => { D.scripts[id] = [{ who, say: lines }]; if (D.portraits) D.portraits[who] = ch; };
  const read = (id, style, title, text) => { D.reads[id] = { style, title, pages: [].concat(text) }; };
  const kit = (map, at, flags) => ({ map, at, st: { items: { bat: true, flashlight: true, hat: true, camera: true }, flags: Object.assign({ day: true }, flags), maxHp: 14, weapon: 'bat' } });
  const brawl = (o) => Object.assign({ ai: 'brawler', r: 2.3, speed: 28, sight: 72, reach: 9, windup: 0.42, lunge: 92, lungeT: 0.19, dmg: 1, recover: 0.55, cd: [0.35, 0.9], weight: 1, coins: [1, 3] }, o);
  const float = (o) => Object.assign({ ai: 'floater', r: 2.2, speed: 16, sight: 72, orbit: 26, windup: 0.75, ring: { vr: 34, max: 30, th: 2.2 }, dmg: 1, cd: [2.2, 3.0], weight: 0.6, fly: true, coins: [1, 2] }, o);
  const bossF = (o) => Object.assign({ ai: 'floater', boss: true, r: 4.2, speed: 17, sight: 99, orbit: 30, windup: 0.8, ring: { vr: 34, max: 46, th: 2.4, gap: 1.2 }, dmg: 1, cd: [1.5, 2.3], weight: 5, fly: true, enrage: { at: 0.3, cd: [1.0, 1.6] }, coins: [0, 0] }, o);

  // ------------------------------------------------------------------ who lives (and doesn't) out here
  Object.assign(C.foes, {
    shade: brawl({ name: 'A SHADE', hp: 3, speed: 30, lunge: 98, weight: 0.8, coins: [1, 3], shape: 'ghostgent' }),
    wisp: float({ name: 'A MARSH LIGHT', hp: 2, coins: [0, 2], shape: 'hologhost' }),
    dealer: brawl({ name: 'A DEALER', hp: 5, speed: 26, lunge: 104, weight: 1.4, coins: [4, 8], calm: {}, picky: 24, shape: 'bodyguard' }),
    glowhead: brawl({ name: 'SOMEONE ON GLOW', hp: 3, speed: 34, lunge: 110, windup: 0.34, weight: 0.8, coins: [0, 2], calm: {}, picky: 30, stagger: 0.7, shape: 'drunk' }),
    cook: brawl({ name: 'A COOK', hp: 4, speed: 24, lunge: 90, coins: [2, 5], shape: 'hazmat' }),
    minder: brawl({ name: 'A MINDER', hp: 5, speed: 27, lunge: 106, weight: 1.5, coins: [4, 8], shape: 'bodyguard' }),
    glowmad: brawl({ name: 'SOMEONE ON GLOW', hp: 3, speed: 34, lunge: 110, windup: 0.34, weight: 0.8, coins: [0, 2], stagger: 0.7, shape: 'drunk' }),
    ladyholloway: bossF({ name: 'THE LADY OF THE HOUSE', hp: 28, summon: { type: 'shade', n: 3 }, shape: 'ghostgranny' }),
    sexton: bossF({ name: 'THE SEXTON', hp: 30, summon: { type: 'shade', n: 3 }, shape: 'ghostguard' }),
    chemist: bossF({ name: 'THE CHEMIST', hp: 28, summon: { type: 'cook', n: 3 }, shape: 'hazmat' }),
    formulator: bossF({ name: 'THE FORMULATOR', hp: 30, summon: { type: 'cook', n: 2 }, shape: 'tech' }),
  });
  D.text.dealer = D.text.dealer || ['You buying or looking?', 'Keep walking.', 'First one is free. They are all free, for a while.', 'Not here. Round the back.'];
  D.text.glowhead = D.text.glowhead || ['...it is so bright...', 'Do you see it? The light in the wires?', 'Just one more, then I am fine.', 'They gave me the first one. They were so kind.'];

  // ================================================================== GREYMOOR
  {
    const GW = 170, GH = 120, paint = [['fill', 'T'], [',', 3, 3, GW - 4, GH - 4]], objs = [], facades = [];
    const bld = (x0, y0, x1, y1, h) => { paint.push(['B', x0, y0, x1, y1]); if (h) paint.push(['ht', h, x0, y0, x1, y1]); };
    const front = (x0, x1, y1, style, col, sign) => facades.push(Object.assign({ x0, x1, y1, style, col }, sign ? { sign } : {}));
    // the roads: in from the county road (east), a crossroads, up to the Hall, across to the cemetery, down to the village
    paint.push(['d', 118, 60, GW - 1, 61], ['d', 40, 62, 121, 63], ['d', 84, 26, 85, 61], ['d', 125, 53, 126, 59], ['d', 40, 64, 41, 92]);
    // HOLLOWAY HALL and its gardens
    bld(68, 6, 102, 24, 24); front(68, 102, 24, 'hall', [96, 92, 110], 'HOLLOWAY HALL');
    paint.push(['T', 64, 4, 67, 30], ['T', 103, 4, 106, 30]);
    objs.push(P('hedge', 74, 28), P('hedge', 79, 28), P('hedge', 91, 28), P('hedge', 96, 28), P('fountain', 91, 32, { read: 'gm_fountain' }), P('statue', 76, 33, { read: 'gm_statue' }), P('statue', 94, 33, { read: 'gm_statue2' }),
      P('ghostcar', 92, 39.5, { read: 'gm_hearse' }), P('sign', 87.6, 27.4, { read: 'gm_hallsign' }), L(85, 26, 30, '#ffd9a0', { flicker: 1 }), L(76, 24, 18, '#cfe8ff', { pulse: 1 }));
    // THE CEMETERY and the mausoleum over the Ossuary
    paint.push(['F', 112, 26, 146, 52], [',', 113, 27, 145, 51], [',', 125, 52, 126, 52]);
    bld(124, 28, 134, 34, 12); front(124, 134, 34, 'temple', [70, 74, 86], 'HOLLOWAY');
    for (let gy = 38; gy <= 49; gy += 4) for (let gx = 115; gx <= 143; gx += 4) if (!(gx >= 123 && gx <= 135 && gy < 40)) objs.push(P('memorial', gx, gy, { read: 'gm_grave' + ((gx * 7 + gy) % 8) }));
    objs.push(P('statue', 118, 30, { read: 'gm_angel' }), P('candles', 127, 36.4), N('gm_digger', 'janitor', 121.5, 44.4), P('stone', 140, 30), E('shade', 132, 44, { if: { night: true } }), E('shade', 116, 50, { if: { night: true } }),
      E('shade', 142, 40), L(129, 36, 26, '#c8d8ff', { pulse: 1 }), L(120, 46, 22, '#ffd9a0', { flicker: 1 }));
    // THE STANDING STONES
    for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; objs.push(P('stone', 38 + Math.cos(a) * 6, 36 + Math.sin(a) * 4.4, k === 0 ? { read: 'gm_stones' } : {})); }
    objs.push(P('altar', 37.5, 35.4, { read: 'gm_altar' }), L(38, 36, 30, '#c46bff', { pulse: 1 }), E('wisp', 30, 30), E('wisp', 46, 42));
    // THE MEDIUM'S COTTAGE
    bld(52, 44, 60, 49, 10); front(52, 60, 49, 'cabin', [80, 60, 70], 'MADAME VERE');
    objs.push(N('gm_vere', 'granny', 56, 51.4), P('table2', 53.6, 51.4), P('candles', 58.4, 51.2), L(56, 51, 26, '#ffb060', { flicker: 1 }));
    // THE DROWNED VILLAGE (Lower Greymoor): the marsh came up in 1952 and the village did not leave
    paint.push(['~', 6, 74, 66, 114], ['d', 8, 92, 64, 93], [',', 12, 90, 22, 91], [',', 24, 88, 34, 91], [',', 42, 90, 52, 91], [',', 14, 94, 24, 95], [',', 34, 94, 44, 95], [',', 52, 94, 64, 99], ['d', 40, 74, 41, 92]);   // (the causeway road goes back over the water)
    bld(14, 84, 20, 89, 10); front(14, 20, 89, 'house', [120, 130, 120]); bld(26, 83, 32, 87, 10); front(26, 32, 87, 'house', [110, 120, 130]);
    bld(44, 84, 50, 89, 10); front(44, 50, 89, 'house', [130, 120, 110]); bld(16, 96, 22, 101, 9); front(16, 22, 101, 'house', [100, 110, 100]);
    bld(36, 96, 42, 101, 9); front(36, 42, 101, 'house', [110, 110, 120]);
    objs.push(N('gm_ghost1', 'ghostgranny', 18, 92.6), N('gm_ghost2', 'ghostgent', 30, 92.6), N('gm_ghost3', 'ghostguard', 47, 92.6), N('gm_ghost4', 'ghostgent', 58, 92.6),
      P('ruinarch', 58, 96, { read: 'gm_chapel' }), P('sign', 12, 90.6, { read: 'gm_village' }), P('rowboat', 30, 104), Ch('gmchest1', 62, 92.4, 'coins:30'),
      E('wisp', 14, 104), E('wisp', 34, 108), E('wisp', 54, 106), E('shade', 26, 92.6, { if: { night: true } }), E('shade', 52, 92.6, { if: { night: true } }),
      L(12, 105, 28, '#9fffd0', { pulse: 1 }), L(30, 108, 28, '#9fffd0', { pulse: 1 }), L(56, 107, 28, '#9fffd0', { pulse: 1 }), L(30, 92, 22, '#cfe8ff', { flicker: 1 }));
    // the ghost hunter's camp by the crossroads, and the way out
    objs.push(N('gm_hunter', 'tourist', 104, 66.4), P('tent', 100, 66), P('campfire', 104, 69), P('scope2', 108, 66.4, { read: 'gm_scope' }), Ch('gmchest2', 98, 69, 'drink'), L(104, 69, 30, '#ffb060', { flicker: 1 }),
      S('fromctry', 166, 60.5, 'left'), X('toctry', GW - 1, 60, 'country', 'fromgreymoor', { th: 2 }), P('sign', 160, 58.6, { read: 'gm_welcome' }),
      Z('gmz0', 0, 0, GW - 1, GH - 1, { set: 'greymoor_in' }), Z('gma1', 64, 4, 106, 40, { area: 'HOLLOWAY HALL' }), Z('gma2', 112, 26, 146, 52, { area: 'HOLLOWAY CEMETERY' }),
      Z('gma3', 26, 28, 50, 44, { area: 'THE STANDING STONES' }), Z('gma4', 6, 74, 66, 114, { area: 'LOWER GREYMOOR (DROWNED 1952)' }), Z('gma5', 96, 58, 124, 72, { area: 'THE CROSSROADS' }),
      E('shade', 60, 62.6, { if: { night: true } }), E('wisp', 80, 50));
    D.maps.greymoor = { name: 'GREYMOOR', size: [GW, GH], theme: 'country', wallH: 14, dark: 0.62, dayDark: 0.32, outdoor: true, music: 'tense', dayMusic: 'tense', paint, objs, facades };
    CTRY.paint.push(['d', 0, 100, 3, 101]);
    CTRY.objs.push(X('togreymoor', 0, 100, 'greymoor', 'fromctry', { th: 2 }), S('fromgreymoor', 2.6, 100.5, 'right'), P('sign', 5, 98.4, { read: 'gm_roadsign' }));
    D.places.push({ id: 'greymoor', name: 'GREYMOOR (WEST OF THE COUNTY)', map: 'greymoor', at: 'fromctry', req: { flag: 'greymoor_in' } });

    talk('gm_vere', 'MADAME VERE, MEDIUM', 'granny', ['Sit, sit. No charge. The dead out here are not paying customers either.',
      'The Hall is the loud one. The Lady of the House still thinks there is a party. There is always a party. Nobody is allowed to leave a party.',
      'The village? Oh, they are polite. They think it is 1952. They think the water is just a bad spring. Do not tell them. It upsets the fish.',
      'And the cemetery... the Sexton keeps a list. Not of the dead. Of who is owed. I would not let him read your name.']);
    talk('gm_digger', 'THE GRAVEDIGGER', 'janitor', ['Forty years I have dug here. The ground gives them back, mind. Every spring there are more stones than there were.',
      'The mausoleum is the Holloways\'. There is a stair under it. I do not go down the stair. The Sexton goes down the stair.']);
    talk('gm_hunter', 'A GHOST HUNTER', 'tourist', ['I have a podcast. Eleven listeners. Ten of them, I am fairly sure, are dead.',
      'Readings go off the scale at the Hall. Also at the standing stones. Also, weirdly, when I think about my landlord.',
      'Night is when they come out of the cemetery. In the day it is just the lights on the marsh. Do not follow the lights. Everybody says that. Nobody listens.']);
    talk('gm_ghost1', 'MRS. AUDLEY (1952)', 'ghostgranny', ['Lovely morning! Bit damp. The spring has come up again, it does that.', 'You are not from the village. Nobody has come from outside since... well, since the bus stopped. When did the bus stop?']);
    talk('gm_ghost2', 'MR. PELLOW, POSTMASTER (1952)', 'ghostgent', ['Post is late again. Thirty years late, if you ask me, but nobody asks me.', 'The Holloways took the deeds to every house in the village in the spring of \'52. The water came in the summer. I am sure the two things are not connected. I am sure.']);
    talk('gm_ghost3', 'THE CONSTABLE (1952)', 'ghostguard', ['Move along, nothing to see. Nothing to see for seventy years.', 'I wrote a report about the Hall. I filed it with the Holloways. They were the magistrates. They were everything.']);
    talk('gm_ghost4', 'THE BELL RINGER (1952)', 'ghostgent', ['I ring for the drowned every evening. Nobody comes. I ring anyway.', 'The bell is under the water now. You can hear it from the Hall if you put your ear to the floor.']);
    read('gm_welcome', 'sign', 'GREYMOOR', ['GREYMOOR. PLEASE DRIVE CAREFULLY. PLEASE DRIVE.']);
    read('gm_roadsign', 'sign', 'THE OLD COUNTY ROAD', ['WEST: GREYMOOR, HOLLOWAY HALL. Somebody has painted over HALL and written HOLE.']);
    read('gm_hallsign', 'sign', 'HOLLOWAY HALL', ['PRIVATE. THE FAMILY IS AT HOME. THE FAMILY IS ALWAYS AT HOME.']);
    read('gm_fountain', 'note', 'THE FOUNTAIN', ['Dry for decades. At the bottom, a layer of coins from every year since 1583, and one modern keycard, still warm.']);
    read('gm_statue', 'note', 'A STATUE', ['A Holloway in marble, holding a ledger. The page it is open at has been chiselled blank.']);
    read('gm_statue2', 'note', 'A STATUE', ['A Holloway in marble, pointing down. Not at the ground. Further.']);
    read('gm_hearse', 'note', 'A HEARSE', ['Black, long, very old. The engine is warm. There is nobody inside and the seat is still warm too.']);
    read('gm_angel', 'note', 'A STONE ANGEL', ['Its hands are over its eyes. The moss has grown everywhere except between its fingers.']);
    read('gm_stones', 'note', 'THE STANDING STONES', ['Nine stones. A tenth socket, empty. Carved into each stone, small and recent: a number, and the word PAID.']);
    read('gm_altar', 'note', 'THE CENTRE STONE', ['Flat, waist high, stained. Scratched into the top: 1583. Underneath, in newer letters: "THE TERMS STAND".']);
    read('gm_village', 'sign', 'LOWER GREYMOOR', ['LOWER GREYMOOR. POP. 212. Under it, in chalk: 0. Under that, in a third hand: 212.']);
    read('gm_chapel', 'note', 'THE CHAPEL', ['Half a chapel. Inside the half that is left, every pew faces the marsh instead of the altar.']);
    read('gm_scope', 'note', 'A TELESCOPE', ['Pointed at the Hall\'s top windows. In one of them, a woman in an evening dress is looking straight back down the lens.']);
    const EPI = ['HERE LIES A HOLLOWAY. HERE LIES ANOTHER. HERE THEY ALL LIE.', 'BELOVED, OWED, COLLECTED.', 'SHE PAID IN FULL.', 'TAKEN IN LIEU.', 'NOT DEAD. IN ARREARS.', 'HE ASKED FOR MORE TIME. HE WAS GIVEN IT.', 'NAME WITHHELD AT THE REQUEST OF THE CREDITOR.', 'SEE YOU AT THE PARTY.'];
    EPI.forEach((t, k) => read('gm_grave' + k, 'plaque', 'A GRAVESTONE', [t]));
  }

  // ================================================================== THE FLATS
  {
    const FW = 160, FH = 100, paint = [['fill', ','], ['F', 0, 0, FW - 1, 0], ['F', 0, FH - 1, FW - 1, FH - 1], ['F', FW - 1, 0, FW - 1, FH - 1], ['F', 0, 0, 0, FH - 1]], objs = [], facades = [];
    const bld = (x0, y0, x1, y1, h) => { paint.push(['B', x0, y0, x1, y1]); if (h) paint.push(['ht', h, x0, y0, x1, y1]); };
    const front = (x0, x1, y1, style, col, sign) => facades.push(Object.assign({ x0, x1, y1, style, col }, sign ? { sign } : {}));
    paint.push([':', 1, 49, 152, 50], ['=', 0, 51, 152, 56], [':', 1, 57, 152, 58],                 // the Flats Road, in from the Grid
      [':', 42, 6, 43, 92], ['=', 44, 6, 48, 92], [':', 49, 6, 50, 92], [':', 102, 6, 103, 92], ['=', 104, 6, 108, 92], [':', 109, 6, 110, 92],
      ['~', 1, 88, 158, 91], ['=', 44, 88, 48, 91], ['=', 104, 88, 108, 91],                       // the canal, and the two bridges
      ['d', 74, 62, 100, 86], ['d', 8, 44, 38, 47], ['d', 116, 82, 150, 86]);                        // the trailer park, vacant lots
    // GLOWWORKS, PHARM SEVEN, the warehouses, the drop-in centre
    bld(112, 10, 150, 42, 16); front(112, 150, 42, 'warehouse', [86, 96, 80], 'GLOWWORKS LTD');
    bld(56, 12, 86, 36, 18); front(56, 86, 36, 'museum', [214, 220, 226], 'PHARM SEVEN');
    bld(8, 12, 36, 40, 12); front(8, 36, 40, 'warehouse', [120, 110, 100]); bld(112, 64, 150, 78, 12); front(112, 150, 78, 'warehouse', [110, 104, 96]);
    bld(56, 62, 70, 70, 8); front(56, 70, 70, 'shop', [200, 220, 230], 'SUDZ 2: DROP-IN');
    bld(8, 62, 36, 80, 10); front(8, 36, 80, 'brick', [130, 90, 80], 'FLATS ESTATE');
    // the trailer park: the people GLOW is sold to
    for (const [tx, ty, col] of [[75, 64, [214, 206, 186]], [90, 64, [190, 204, 206]], [75, 75, [206, 196, 170]], [90, 75, [220, 214, 200]]]) { bld(tx, ty, tx + 7, ty + 2, 6); front(tx, tx + 7, ty + 2, 'house', col); }
    objs.push(W('notice', 80.5, 66, { read: 'fl_trailer' }), W('notice', 94.5, 77, { read: 'fl_trailer2' }), P('wreck', 86, 84), P('tent', 98, 71), P('campfire', 86, 71), P('laundry', 85, 63.4),
      N('fl_rena', 'farmer', 84, 72.4), N('fl_jonah', 'tourist', 90, 80.4), N('fl_mae', 'granny', 76, 71.4), E('glowhead', 80, 82), E('glowhead', 96, 79), E('glowhead', 88, 68), L(86, 71, 40, '#ffb060', { flicker: 1 }));
    // the drop-in, and the people who try
    objs.push(N('fl_vol', 'librarian', 63, 72.4), P('table2', 60, 72.2), P('boxes', 66, 72.2, { read: 'fl_kits' }), W('notice', 62, 70, { read: 'fl_dropin' }), L(63, 72, 30, '#ffe0a0'));
    // the corners: dealers, and who they sell to
    objs.push(E('dealer', 51, 48), E('dealer', 101, 59), E('dealer', 111, 48), E('dealer', 41, 59), E('glowhead', 30, 46), E('glowhead', 20, 45), E('glowhead', 132, 84),
      N('fl_cop', 'cop', 46.5, 47.6), N('fl_cooked', 'janitor', 140, 84.4), N('fl_ma', 'granny', 106, 46.6));
    // the street: billboards, signs, a burned-out car, somewhere to sit
    objs.push(P('billboard', 74, 47, { read: 'fl_board1' }), P('billboard', 128, 47, { read: 'fl_board2' }), P('sign', 6, 48.4, { read: 'fl_welcome' }), P('wreck', 24, 46, { read: 'fl_car' }),
      W('graffiti', 20, 40, { read: 'fl_graf1' }), W('graffiti', 128, 42, { read: 'fl_graf2' }), W('graffiti', 30, 80, { read: 'fl_graf3' }), P('bench', 64, 57.6), P('bench', 120, 57.6),
      Ch('flchest1', 148, 84, 'coins:35'), Ch('flchest2', 10, 45, 'drink'),
      L(46, 52, 36, '#ffd9a0'), L(106, 52, 36, '#ffd9a0'), L(131, 44, 30, '#9fff9a', { pulse: 1 }), L(71, 38, 28, '#cfe8ff'),
      S('fromgrid', 3, 53.5, 'right'), X('togrid', 0, 51, 'district', 'fromflats', { th: 6 }),
      Z('flz0', 0, 0, FW - 1, FH - 1, { set: 'flats_in' }), Z('fla1', 74, 62, 100, 86, { area: 'THE TRAILER PARK' }), Z('fla2', 110, 8, 152, 46, { area: 'GLOWWORKS' }),
      Z('fla3', 54, 10, 88, 40, { area: 'PHARM SEVEN' }), Z('fla4', 54, 60, 72, 74, { area: 'THE DROP-IN' }), Z('fla5', 1, 49, 152, 58, { area: 'THE FLATS ROAD' }));
    D.maps.flats = { name: 'THE FLATS', size: [FW, FH], theme: 'street', wallH: 14, dark: 0.5, dayDark: 0, outdoor: true, music: 'night', dayMusic: 'tense', paint, objs, facades };
    DIST.objs.push(X('toflats', 167, 51, 'flats', 'fromgrid', { th: 6 }), S('fromflats', 165, 53.5, 'left'));
    D.places.push({ id: 'flats', name: 'THE FLATS (EAST OF THE GRID)', map: 'flats', at: 'fromgrid', req: { flag: 'flats_in' } });

    talk('fl_rena', 'RENA', 'farmer', ['You are not a social worker. Social workers walk faster.',
      'I worked at the Grid. Data entry. They gave us free coffee for nine years and then they gave us the door. The shakes started on the bus home.',
      'GLOW stops the shakes. For an hour you can see the light in the wires and it is beautiful and you are not sorry about anything. Then you are sorry about everything, and you need another one.']);
    talk('fl_jonah', 'JONAH', 'tourist', ['Do not look at my eyes. Everybody looks at my eyes.',
      'The first bag was free. A man in a clean jacket handed them out at the Remainder like leaflets. "Wellness samples." Now it is twenty a bag and the man has a different jacket.',
      'Three of us from my trailer have gone into the canal this year. Nobody came. The city says the Flats is a regeneration zone. I suppose we are what is being regenerated out.']);
    talk('fl_mae', 'MAE', 'granny', ['I look after them. Somebody has to. I am seventy-three and I am the youngest person here who is not on it.',
      'My grandson is in the canal. My daughter is in the trailer by the wreck and she does not know my name some days. Write that down if you are writing things down.']);
    talk('fl_vol', 'THE DROP-IN VOLUNTEER', 'librarian', ['Hi. Sit down if you need to. Water, socks, a blanket, someone to talk to. No questions about why.',
      'GLOW is not like the old stuff. It is cleaner, stronger, and it is everywhere at once, which means somebody with a lot of money is making a lot of it. People do not cook this in a kitchen.',
      'Pharm Seven sends a van every Friday to "survey" our clients. Blood, eyes, a questionnaire. They pay them in vouchers. The vouchers are for the canteen at Glowworks. Work that one out.']);
    talk('fl_cop', 'A POLICE OFFICER, NOT LOOKING', 'cop', ['I did not see you. I do not see anything on this corner. That is the job.',
      'We had orders from the Commissioner: the Flats is "self-policing". Which means the dealers police it and we stand here so it looks like we are.']);
    talk('fl_cooked', 'A MAN WHO USED TO COOK', 'janitor', ['I worked at Glowworks for two years. Night shift. Mask on, mouth shut.',
      'The sacks come in from the Grid. Lull Pharmaceuticals waste, stamped DIM - GRADE C - FOR DISPOSAL. They do not dispose of it.',
      'There is a second ingredient. It comes in a sealed drum that hums. We were told never to open one. Nobody needed telling twice.']);
    talk('fl_ma', 'A WOMAN WITH A PHOTO', 'granny', ['Have you seen him? He is twenty-six. He was a sound engineer. He played the piano at my birthday.',
      'He went to work at the Grid and came back thin and smiling. Then he stopped smiling. Then he stopped coming back. Someone said the Flats. Have you seen him?']);
    read('fl_welcome', 'sign', 'THE FLATS', ['WELCOME TO THE FLATS: A REGENERATION ZONE. THIS AREA IS BEING IMPROVED. YOU ARE PART OF THE IMPROVEMENT.']);
    read('fl_board1', 'poster', 'A BILLBOARD', ['LULL PHARMACEUTICALS: "FEELING FLAT? WE CAN HELP." A woman smiling at nothing. Someone has sprayed GLOW across her teeth.']);
    read('fl_board2', 'poster', 'A BILLBOARD', ['PHARM SEVEN: "COMMUNITY HEALTH. COMMUNITY DATA." Under it, in marker: "COMMUNITY GUINEA PIGS".']);
    read('fl_trailer', 'note', 'A TRAILER', ['A name on the door, scratched out, written again, scratched out. Inside: a mattress, a kettle, eleven empty foil wraps with a little green sun printed on each.']);
    read('fl_trailer2', 'note', 'A TRAILER', ['Someone has stuck a calendar on the window. Every day is crossed out. Every day says, in small writing, "tomorrow".']);
    read('fl_kits', 'note', 'THE DROP-IN BOXES', ['Socks. Water. Blankets. Leaflets: HOW TO KEEP SOMEONE BREATHING. A list of names on the lid, with dates. The volunteer has stopped adding dates.']);
    read('fl_dropin', 'notice', 'SUDZ 2: DROP-IN', ['NO QUESTIONS ASKED. NO NAMES NEEDED. YOU ARE NOT A DATA POINT HERE.']);
    read('fl_car', 'note', 'A BURNED-OUT CAR', ['The seats are gone. The glovebox is full of little foil wraps with a green sun on them, and a business card: PHARM SEVEN - COMMUNITY OUTREACH.']);
    read('fl_graf1', 'graffiti', 'SPRAYED ON THE WALL', ['"GLOW IS THE HUM YOU CAN BUY"']);
    read('fl_graf2', 'graffiti', 'SPRAYED ON THE FACTORY', ['"WE MADE YOUR CITY. YOU MADE US THIS."']);
    read('fl_graf3', 'graffiti', 'SPRAYED ON THE ESTATE', ['A list of first names, two hundred at least, under the words "THE FLATS REMEMBERS". New ones in fresh paint at the bottom.']);
  }
  // GLOW in the places that were already there: the sewers' drinkers have company now
  D.maps.midsewers.objs.push(E('glowhead', 36, 28), E('dealer', 46, 39));
  D.maps.gridsewers.objs.push(E('glowhead', 52, 50), E('glowhead', 70, 58), E('dealer', 78, 52));
  D.maps.sump.objs.push(E('glowhead', 104, 46), E('dealer', 110, 50));

  // ================================================================== the levels
  D.buildLevel({ id: 'holloway', name: 'HOLLOWAY HALL', place: 'HOLLOWAY HALL (GREYMOOR)', theme: 'manor', dark: 0.72, lightCol: '#ffd9a0', flicker: 1, wallH: 12, music: 'tense',
    entry: { map: 'greymoor', at: 'hollowaydoor', x: 85, y: 24, sx: 85.5, sy: 25.6, paint: [['D', 85, 24, 85, 24]] },
    rooms: [
      { name: 'THE ENTRANCE HALL', foes: ['shade', 'shade'], gate: 'clear', props: [['statue', 11, 1.6]], walls: [['clock', 2, { read: 'ho_clock' }], ['portrait', 5, { read: 'ho_portrait1' }], ['portrait', 9, { read: 'ho_portrait2' }]] },
      { name: 'THE PORTRAIT GALLERY', foes: ['shade', 'shade', 'wisp'], gate: 'key', walls: [['portrait', 3, { read: 'ho_portrait3' }], ['portrait', 7, { read: 'ho_portrait4' }], ['portrait', 11, { read: 'ho_portrait5' }]], props: [['bench', 6.5, 6.8]] },
      { name: 'THE BALLROOM (THE PARTY NEVER ENDED)', foes: ['shade', 'shade', 'shade', 'wisp'], gate: 'sensors', props: [['piano', 2.4, 1.6, { read: 'ho_piano' }], ['candles', 11.6, 1.6]],
        clue: ['papers', 11, 6.8, 'holloway_dancecard', ['A dance card, every line filled in. Every partner\'s name is the same: "THE CREDITOR".', 'At the bottom, in the Lady\'s hand: "One more dance and the house is ours for another hundred years."']] },
      { name: 'THE LIBRARY', foes: ['wisp', 'wisp', 'shade'], gate: 'levers', levers: { order: [2, 0, 1], plaque: 'ho_plaque' }, props: [['bookshelf', 2.6, 6.8], ['bookshelf', 11.4, 6.8]] },
      { name: 'THE SERVANTS\' STAIR', foes: ['shade', 'shade', 'shade'], gate: 'clear', props: [['crate', 2, 6.8], ['barrel', 12, 6.8]] },
      { name: 'THE MASTER BEDROOM', props: [['bedmessy', 2.4, 2.4, { read: 'ho_bed' }]], walls: [['portrait', 11]],
        clue: ['papers', 3, 6.6, 'holloway_contract', ['A contract on vellum, dated 1583. "The family Holloway shall hold the land, the village and the debts of the village, for as long as the Creditor is entertained."', 'Signed in brown ink. Countersigned by a mark like a hand with too many fingers.']] },
    ],
    boss: ['ladyholloway', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], kit: kit('greymoor', 'hollowaydoor', { greymoor_in: true }) });
  D.buildLevel({ id: 'ossuary', name: 'THE OSSUARY', place: 'THE OSSUARY (HOLLOWAY CEMETERY)', theme: 'ritual', dark: 0.78, lightCol: '#c8d8ff', wallH: 11, music: 'tense',
    entry: { map: 'greymoor', at: 'ossuarydoor', x: 129, y: 34, sx: 129.5, sy: 35.6, paint: [['D', 129, 34, 129, 34]] },
    rooms: [
      { name: 'THE STAIR DOWN', foes: ['shade'], gate: 'open', props: [['candles', 3, 1.6], ['candles', 10, 1.6]], walls: [['notice', 7, { read: 'os_notice' }]] },
      { name: 'THE BONE GALLERY', foes: ['shade', 'shade', 'wisp'], gate: 'clear', props: [['skeleton', 6.5, 1.8, { read: 'os_bones' }]] },
      { name: 'THE NAMELESS VAULT', foes: ['shade', 'shade', 'shade'], gate: 'key', props: [['altar', 6.5, 2.2, { read: 'os_altar' }]],
        clue: ['papers', 11, 6.6, 'sexton_list', ['The Sexton\'s ledger: a column of names, a column of years, a column headed OWED. The names go back to 1583. The last entry is in this week\'s ink.', 'Every one of the drowned villagers is on it. Next to each: "COLLECTED, 1952. ACCOUNT CARRIED FORWARD."']] },
      { name: 'THE FLOODED CRYPT', swim: true, foes: ['wisp', 'wisp'], gate: 'open' },
      { name: 'THE SEXTON\'S ROOM', props: [['readtable', 3, 2.4, { read: 'os_desk' }], ['candles', 11, 1.6]] },
    ],
    boss: ['sexton', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], kit: kit('greymoor', 'ossuarydoor', { greymoor_in: true }) });
  const FLATS_DOOR = (id, x, y) => ({ map: 'flats', at: id, x, y, sx: x + 0.5, sy: y + 1.6, paint: [['D', x, y, x, y]] });
  D.buildLevel({ id: 'glowworks', name: 'GLOWWORKS LTD.', place: 'GLOWWORKS (THE FLATS)', theme: 'factory', dark: 0.6, lightCol: '#c8ffc0', flicker: 1, wallH: 12, music: 'tense',
    entry: FLATS_DOOR('glowdoor', 131, 42),
    rooms: [
      { name: 'THE LOADING DOCK', foes: ['minder', 'guard'], gate: 'clear', props: [['crate', 2, 1.6], ['crate', 3.4, 1.6], ['sacks', 11, 6.8, { read: 'gw_sacks' }]] },
      { name: 'THE MIXING FLOOR', foes: ['cook', 'cook', 'guard'], gate: 'key', props: [['vat', 3.4, 2.4, { read: 'gw_vat' }], ['vat', 10.6, 2.4]],
        clue: ['papers', 6.5, 7, 'glow_invoice', ['An invoice from Lull Pharmaceuticals to Glowworks Ltd.: "DIM, GRADE C (WASTE). 40 TONNES. FOR DISPOSAL." Paid by Glowworks. Lull is paid to throw it away, and paid again to sell it.', 'Handwritten across the top: "Margin on the Flats: 900%. Margin on the Grid: they pay us to make them want it."']] },
      { name: 'THE BAGGING LINE', foes: ['cook', 'cook', 'minder', 'glowmad'], gate: 'clear', props: [['boardtable', 6.5, 2.4, { read: 'gw_line' }], ['boxes', 2, 6.8], ['boxes', 12, 6.8]] },
      { name: 'THE HUMMING DRUMS', foes: ['guard', 'guard', 'cook'], gate: 'sensors', props: [['barrel', 2.4, 1.8, { read: 'gw_drum' }], ['barrel', 3.8, 1.8], ['barrel', 10.2, 1.8], ['barrel', 11.6, 1.8]] },
      { name: 'QUALITY ASSURANCE', foes: ['cook', 'glowmad', 'glowmad'], gate: 'clear', props: [['cabinet', 2.4, 1.6], ['monitor', 11, 1.8, { read: 'gw_qa' }]] },
      { name: 'THE CHEMIST\'S OFFICE', props: [['desk', 3, 2.4, { read: 'gw_desk' }], ['server', 11.4, 1.8]],
        clue: ['papers', 3, 6.6, 'glow_drum', ['A delivery note for the sealed drums: "CARRIER SIGNAL, LIQUID. FROM: WAVE 9 RELAY STOCK. HANDLE AS HUM."', 'Under it: "Two parts dim, one part HUM. They feel like they can see the network. They can. That is how we know where they are."']] },
    ],
    boss: ['chemist', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], kit: kit('flats', 'glowdoor', { flats_in: true }) });
  D.buildLevel({ id: 'pharm7', name: 'PHARM SEVEN', place: 'PHARM SEVEN (THE FLATS)', theme: 'lab', dark: 0.45, lightCol: '#e8f4ff', wallH: 12, music: 'tense',
    entry: FLATS_DOOR('pharmdoor', 71, 36),
    rooms: [
      { name: 'RECEPTION (WELCOME, PARTICIPANT)', foes: ['guard', 'tech'], gate: 'clear', props: [['reception', 6.5, 2.2, { read: 'p7_desk' }], ['plant', 2, 1.6]], walls: [['poster', 10, { read: 'p7_poster' }]] },
      { name: 'THE TRIAL WARD', foes: ['tech', 'tech', 'hazmat'], gate: 'key', props: [['cot', 2, 2.4], ['cot', 5, 2.4], ['cot', 9, 2.4], ['cot', 12, 2.4]],
        clue: ['papers', 6.5, 7, 'pharm_trial', ['A trial protocol: "COMMUNITY HEALTH STUDY 7. POPULATION: THE FLATS. INTERVENTION: GLOW (BRANDED: NONE). CONSENT: VOUCHERS."', '"Endpoint: measure how quickly a population that has lost the dim will accept a replacement it pays for."']] },
      { name: 'OBSERVATION', foes: ['tech', 'hazmat', 'guard'], gate: 'sensors', props: [['monitor', 3, 1.8, { read: 'p7_screens' }], ['monitor', 10, 1.8]] },
      { name: 'THE DISPENSARY', foes: ['hazmat', 'hazmat', 'tech'], gate: 'levers', levers: { order: [1, 2, 0], plaque: 'p7_plaque' }, props: [['cabinet', 2.4, 6.8], ['cabinet', 11.6, 6.8]] },
      { name: 'THE DATA ROOM', foes: ['tech', 'tech', 'guard'], gate: 'clear', props: [['server', 2.4, 1.8], ['server', 4.4, 1.8], ['server', 9.6, 1.8], ['server', 11.6, 1.8]] },
      { name: 'THE FORMULATOR\'S LAB', props: [['desk', 3, 2.4, { read: 'p7_lab' }], ['vat', 11, 2.4]],
        clue: ['papers', 3, 6.6, 'pharm_ledger', ['The study\'s funding sheet. Pharm Seven is owned by Lull Pharmaceuticals, which is owned by Avalon Holdings, which owes everything to a line at the top of the page that just says CREDITOR.', 'A note: "Glowworks is an independent supplier. We have never heard of Glowworks. Invoice Glowworks quarterly."']] },
    ],
    boss: ['formulator', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], kit: kit('flats', 'pharmdoor', { flats_in: true }) });

  // ------------------------------------------------------------------ the readables inside
  read('ho_clock', 'note', 'THE HALL CLOCK', ['Stopped at a quarter to midnight. It ticks anyway.']);
  read('ho_portrait1', 'plaque', 'A PORTRAIT', ['LORD EDMUND HOLLOWAY, 1583. He is smiling the way people smile after a very good deal.']);
  read('ho_portrait2', 'plaque', 'A PORTRAIT', ['LADY CATHERINE HOLLOWAY, 1612. Behind her, a little out of focus, a guest with no face.']);
  read('ho_portrait3', 'plaque', 'A PORTRAIT', ['A HOLLOWAY, 1701. The same guest, a little closer.']);
  read('ho_portrait4', 'plaque', 'A PORTRAIT', ['A HOLLOWAY, 1888. The guest is at her shoulder now. She is still smiling.']);
  read('ho_portrait5', 'plaque', 'A PORTRAIT', ['THE LADY OF THE HOUSE, 1952. The guest has a hand on her shoulder. The hand has too many fingers.']);
  read('ho_piano', 'note', 'THE PIANO', ['It plays one waltz, on its own, over and over. The keys are worn down in the middle, as if the waltz has been played a million times.']);
  read('ho_plaque', 'plaque', 'A BRASS PLAQUE', ['"THE GUEST ARRIVES LAST, IS SEATED FIRST, AND LEAVES IN THE MIDDLE."']);
  read('ho_bed', 'note', 'THE BED', ['Made up perfectly. On the pillow, a calling card: "THE CREDITOR WILL CALL AGAIN."']);
  read('os_notice', 'notice', 'A NOTICE', ['THE OSSUARY. HOLLOWAY FAMILY ONLY. IF YOU ARE NOT A HOLLOWAY YOU ARE COLLATERAL.']);
  read('os_bones', 'note', 'THE BONE GALLERY', ['Bones stacked in neat rows, each skull labelled with a name and a sum. The sums are not small.']);
  read('os_altar', 'note', 'AN ALTAR', ['A ledger chained to the stone. The chain is newer than the stone. The ledger is newer than the chain.']);
  read('os_desk', 'note', 'THE SEXTON\'S DESK', ['A quill, a candle, a list. At the top of the list, in fresh ink, a name you recognise from the Burrow.']);
  read('gw_sacks', 'note', 'SACKS', ['Stamped LULL PHARMACEUTICALS - DIM GRADE C - FOR DISPOSAL. Someone has written OURS on every one.']);
  read('gw_vat', 'note', 'A VAT', ['It glows green when nobody is looking at it. When you look, it is just a vat.']);
  read('gw_line', 'note', 'THE BAGGING LINE', ['Little foil wraps with a green sun printed on each. A sign above the line: SMILE, YOU ARE MAKING SOMEBODY\'S DAY.']);
  read('gw_drum', 'note', 'A SEALED DRUM', ['Sealed, stencilled WAVE 9 - RELAY STOCK - DO NOT OPEN. It hums. Your teeth hum with it.']);
  read('gw_qa', 'note', 'THE QA SCREEN', ['A map of the Flats, a dot for every bag sold. The dots move. They are people.']);
  read('gw_desk', 'note', 'THE CHEMIST\'S DESK', ['A framed certificate: EMPLOYEE OF THE MONTH, LULL PHARMACEUTICALS, 1998. Glowworks does not have employees of the month. It only has the one employee.']);
  read('p7_desk', 'note', 'RECEPTION', ['A sign-in sheet. Every participant\'s name has been replaced with a number. Some numbers have been crossed out.']);
  read('p7_poster', 'poster', 'A POSTER', ['PHARM SEVEN: "YOU ARE MAKING A DIFFERENCE." In small print: "To our data."']);
  read('p7_screens', 'note', 'THE SCREENS', ['Live feeds from the trailer park, the drop-in, the canal. A counter in the corner: PARTICIPANTS REMAINING.']);
  read('p7_plaque', 'plaque', 'A BRASS PLAQUE', ['"FIRST THE CRAVING, THEN THE CURE, THEN THE INVOICE."']);
  read('p7_lab', 'note', 'THE FORMULATOR\'S DESK', ['A coffee cup from Lull, still warm. A sticky note: "If they find the Flats, tell them it was Glowworks. If they find Glowworks, tell them it was the Flats."']);

  // ------------------------------------------------------------------ evidence, theories, and what the bosses say
  Object.assign(D.clues, {
    holloway_dancecard: { kind: 'doc', title: 'THE LADY\'S DANCE CARD', text: 'Every dance at Holloway Hall is with THE CREDITOR. One more dance and the house is theirs for another hundred years.' },
    holloway_contract: { kind: 'doc', title: 'THE HOLLOWAY CONTRACT (1583)', text: 'The Holloways hold the land, the village and its debts for as long as the Creditor is entertained. Countersigned with a hand with too many fingers.' },
    sexton_list: { kind: 'doc', title: 'THE SEXTON\'S LEDGER', text: 'Names back to 1583, each with a sum owed. The whole drowned village: "COLLECTED, 1952. ACCOUNT CARRIED FORWARD."' },
    glow_invoice: { kind: 'doc', title: 'THE DIM INVOICE', text: 'Lull is paid to dispose of its dim waste, and Glowworks pays to take it. GLOW is the Grid\'s waste, sold back to the people the Grid used up.' },
    glow_drum: { kind: 'doc', title: 'THE HUMMING DRUMS', text: 'The second ingredient in GLOW is HUM carrier from WAVE 9 relay stock. Users "see the network". The network sees them.' },
    pharm_trial: { kind: 'doc', title: 'COMMUNITY HEALTH STUDY 7', text: 'Pharm Seven is measuring how fast a population that has lost the dim will accept a replacement it pays for. The Flats is the trial.' },
    pharm_ledger: { kind: 'doc', title: 'PHARM SEVEN\'S FUNDING', text: 'Pharm Seven, owned by Lull, owned by Avalon Holdings, owing everything to a line that says CREDITOR. "We have never heard of Glowworks. Invoice Glowworks quarterly."' },
  });
  Object.assign(D.hyps, {
    h_holloway: { a: 'holloway_contract', b: 'sexton_list', title: 'THE HOLLOWAYS PAY IN PEOPLE', text: 'In 1583 the Holloways took the moor on credit. In 1952 they paid an instalment with a whole village. The Sexton keeps the account open.', do: { set: 'know_holloway', obs: 3 } },
    h_glow: { a: 'glow_invoice', b: 'pharm_trial', title: 'GLOW IS A TRIAL', text: 'Lull throws away the dim, Glowworks cooks it into GLOW, Pharm Seven measures what it does to the Flats. One owner, three names, one experiment.', do: { set: 'know_glow', obs: 3 } },
  });
  if (D.asks) D.asks.push({ when: { hyp: 'h_holloway' }, q: 'The Creditor was "entertained" at Holloway Hall for four hundred years. What happens when the party stops?', ans: null },
    { when: { hyp: 'h_glow' }, q: 'The drums in Glowworks are WAVE 9 relay stock. What does the network see through the people on GLOW?', ans: null });
  const T = D.bossTalk = D.bossTalk || {};
  const boss = (type, meet, crack, down, gist, group, up, tie, bye) => { T[type] = { meet, crack, down, gist, mini: false, group, up, tie, bye: bye || null }; if (D.portraits) D.portraits[C.foes[type].name] = C.foes[type].shape; };
  boss('ladyholloway', ['A guest! How marvellous. You are late, but everybody is late. Everybody has been late since 1583.', 'You will stay for the dancing. Everybody stays for the dancing.'],
    'You are spoiling the party!',
    ['Very well. The music has stopped. It has not stopped in seventy years.', 'We owed. Everybody owes. The family pays in parties and in villages and in the occasional son. The Creditor adores a party.', 'The Sexton keeps the books. Ask him what the village was worth. Ask him what you are worth.'],
    'The Holloways keep the Creditor entertained with an endless party, and pay what they owe in villages.', 'family', ['eldest'], 'The Eldest sends the invitations. The Creditor always accepts.');
  boss('sexton', ['Name?', '...Not on the list. Everybody is on the list. Let me fix that.'],
    'Your account is overdrawn!',
    ['The ledger stays open. The ledger always stays open.', 'Two hundred and twelve souls, collected 1952, carried forward. Interest accrues. I just write it down.', 'The family sends the bills. I only keep the books. The Lady dances, I count.'],
    'The Sexton keeps the ledger of everyone the Holloways have paid with, back to 1583.', 'family', ['ladyholloway'], 'The Lady of the House signs the bills. I only collect.', 'The ledger needs me more than you need me caught. Goodnight.');
  boss('chemist', ['Visitor on the floor. Somebody find this one a mask. Or don\'t.', 'You want a sample? Everybody wants a sample eventually.'],
    'The batch! Mind the batch!',
    ['Fine. It\'s dim. Lull\'s dim, the waste, the stuff they\'re paid to get rid of. I make it into something people pay for twice.', 'And the drums. Relay stock from WAVE 9. A pinch of HUM. They see the network, they feel connected. They are. To us.', 'I was employee of the month at Lull in 1998. They never fired me. They just moved me to a building with a different name.'],
    'GLOW is Lull\'s dim waste mixed with HUM carrier, sold back to the people the Grid used up.', 'machine', ['formulator'], 'Pharm Seven tells me how much to make. The Formulator reads the numbers.');
  boss('formulator', ['Participant. You are not on today\'s schedule.', 'Please hold still. This is for science, and for the shareholders, in that order.'],
    'This is a controlled environment!',
    ['It is a study. All of it. The coffee was a study. The redundancies were a study. GLOW is a study.', 'The question is simple: how fast does a people who have lost one comfort accept another, if they have to pay for it? Very fast. Faster every quarter.', 'The results go up to Lull, Lull reports to the Board, and the Board answers to a line on the page I am not cleared to read.'],
    'Pharm Seven runs the Flats as a trial: how fast people will pay for a replacement for what was taken from them.', 'machine', ['formulary'], 'Lull Pharmaceuticals funds the study. The study funds Lull.', 'The study continues without me. That is what makes it a good study.');

  // ------------------------------------------------------------------ the news, the boards, the subtitles
  if (D.feed) D.feed.push(
    { a: 'city', t: 'Greymoor heritage notice: Holloway Hall is a private residence and is not haunted. Please stop calling the council about the music.', req: { flag: 'greymoor_in' } },
    { a: 'gordo', t: 'went west on the county road. there is a village under the marsh and the people in it waved at me. i waved back. i think that was a mistake', req: { flag: 'greymoor_in' } },
    { a: 'city', t: 'THE FLATS REGENERATION ZONE: crime is down 40% because we have stopped recording it. Thank you for your patience.', req: { flag: 'flats_in' } },
    { a: 'calm', t: 'Pharm Seven is proud to support Community Health Study 7. Participants receive vouchers redeemable at selected canteens. #CommunityData', req: { flag: 'flats_in' } },
    { a: 'hush', t: 'little foil wraps with a green sun on them. they are on the benches in Midtown now too. ask where they come from. ask who pays to make them.', req: { flag: 'flats_in' } },
  );
  D.areaSub = Object.assign(D.areaSub || {}, { greymoor: 'PLEASE DRIVE CAREFULLY. PLEASE DRIVE.', flats: 'A REGENERATION ZONE', holloway: 'THE FAMILY IS AT HOME', ossuary: 'HOLLOWAYS AND COLLATERAL ONLY',
    glowworks: 'SMILE. YOU ARE MAKING SOMEBODY\'S DAY.', pharm7: 'COMMUNITY HEALTH. COMMUNITY DATA.' });
})(typeof window !== 'undefined' ? window : globalThis);
