// ============================================================================
// THE RABBIT HOLE: THE DEAD LINE. An abandoned railway, and the trains that still use it.
//   The Avalon & Northern closed on 9 October 1961, "for economy", the week the tower was switched on. It is on
//   no map. The rails are still there, in the woods north of the Back Country, and so is the timetable.
//
//   THE DEAD LINE (railway)   Hollow Halt, the signal box, Marrow Junction, the yard, the embankment over the
//                             mere, the Coldharbour branch and its last station, and a cutting that comes out in
//                             the old metro. Two ways in: the level crossing in the Back Country, and a walled-up
//                             passage at the west end of the old metro.
//   GHOST TRAINS              Traps with `ghost: true` (game.js): the 11:58 night mail, every seventeen seconds,
//                             for sixty-five years. It goes through the trees, the buffers and you. It does not
//                             hurt. The first time, it makes you a passenger (flag `ghosted`), and only passengers
//                             are sold a ticket.
//   THE 11:58 (nightmail)     One of its carriages is standing in the yard with the door open. Five carriages in
//                             a row (a built level, `cols: 5`), and the man who feeds the fire.
// What it adds to the story: the first payment went by rail. It is still being delivered.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, CTRY = D.maps.country, MET = D.maps.metro;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const E = (type, x, y, o) => Object.assign({ k: 'foe', type, x, y }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x, y, dir });
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Ch = (id, x, y, give, o) => Object.assign({ k: 'chest', id, x, y, give }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const Q = (id, title, req, steps, side) => D.quests.push({ id, title, req, side: !!side, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const kit = (map, at, items, flags) => ({ map, at, st: { items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 18, weapon: 'bat' } });
  D.portraits = D.portraits || {};
  const chat = (id, who, ch, first, again) => { D.portraits[who] = ch; D.scripts[id] = [{ if: { not: 'met_' + id }, who, say: first, do: { set: 'met_' + id } }, { who, say: again }]; };
  // something to pick up: the first time it is evidence, after that it is just there
  const find = (id, clue, lines) => { D.scripts[id] = [{ if: { noClue: clue }, say: lines, do: { clue } }, { say: [lines[lines.length - 1]] }]; };

  Object.assign(D.props, { ghostcar: { w: 30, h: 8 } });
  Object.assign(D.items, {
    ticket: { name: 'A THIRD-CLASS SINGLE', desc: 'Card, punched, still warm. "11:58. MARROW JUNCTION TO NEW AVALON. ISSUED 9 OCT 1961." The 11:58 is standing in the yard south of the junction.' },
  });
  D.text = D.text || {}; D.text.ghosted = 'THE 11:58 GOES THROUGH YOU. EVERY SEAT IS TAKEN. NOBODY LOOKS UP.';

  const brawl = o => Object.assign({ ai: 'brawler', r: 2.3, speed: 28, sight: 80, reach: 9, windup: 0.42, lunge: 94, lungeT: 0.19, dmg: 1, recover: 0.55, cd: [0.35, 0.9], weight: 1.1, coins: [2, 5] }, o);
  const bossB = o => Object.assign({ ai: 'brawler', boss: true, r: 3.8, speed: 25, sight: 99, reach: 13, windup: 0.55, lunge: 128, lungeT: 0.24, dmg: 1, recover: 0.6, cd: [0.3, 0.8], weight: 4, enrage: { at: 0.3, speed: 34, cd: [0.2, 0.5] }, coins: [0, 0] }, o);
  Object.assign(C.foes, {
    lostfare: brawl({ name: 'A PASSENGER', hp: 3, speed: 26, coins: [1, 3] }),                          // they only want you to sit down
    ghostporter: brawl({ name: 'A PORTER', hp: 5, speed: 30, lunge: 102, windup: 0.38, weight: 1.6, coins: [2, 5] }),
    stoker: bossB({ name: 'THE FIREMAN', hp: 30, r: 4.2, speed: 22, weight: 6, summon: { type: 'lostfare', n: 3 } }),
  });

  // ------------------------------------------------------------------ THE DEAD LINE
  const MAIN = 22, BRANCH = 8, YARD1 = 33, YARD2 = 37;            // each line's rails run along the top of this row
  chat('rl_waiter', 'A WOMAN WITH A SUITCASE', 'ghostgranny', ['Is this the up platform, dear? I can never tell. It doesn\'t seem to matter here.', 'I\'m meeting the 11:58. My husband\'s on it. He\'s been on it a good while now. He waves.'], ['It doesn\'t stop at Hollow Halt. It never did. I like to see it go by.']);
  chat('rl_signalman', 'THE SIGNALMAN', 'ghostsignal', ['Evening. Mind the wires. No, they\'re not live. Nothing here is, strictly.', 'I\'ve a train in section. Came on at 11:58. I can\'t pull off for anything else until it clears. That\'s the rule. It hasn\'t cleared.'], ['I could ring Control. I did ring Control. A very calm voice said "thank you, we know," and that was nineteen sixty-one.']);
  chat('rl_master', 'THE STATIONMASTER', 'ghostguard', ['Marrow Junction! All change! ...Nobody changes. Force of habit.', 'You\'ll want the booking office if you mean to travel. She only opens the window for passengers, mind. Not for sightseers. Stand on the line when the mail comes through. You\'ll see what I mean.'], ['The Company wrote to say the line was closed. I wrote back to say the trains hadn\'t been told. I\'ve had no reply, so I carry on.']);
  chat('rl_pass1', 'A GENTLEMAN WITH A NEWSPAPER', 'ghostgent', ['Do you know, I\'ve read this page before. "NEW RADIO TOWER TO BE SWITCHED ON TONIGHT." I rather think I\'ve read it every night.', 'I was going up to town to see it lit. I had a good view from the carriage. We all looked up, the whole train. I remember thinking: how pretty.'], ['I get off here sometimes. Stretch the legs. Then I find I\'m back in my seat. One doesn\'t like to make a fuss.']);
  chat('rl_pass2', 'A LADY ON THE PLATFORM', 'ghostgranny', ['Oh, I got off. You can, you know. The doors aren\'t locked. Nobody ever tries them.', 'I thought I\'d wait for the next one instead. There isn\'t a next one. There\'s only the one train, dear. It\'s just very frequent.'], ['A friend of mine waits at a station under the new part of town. No name on it. She says it\'s nice. We write.']);
  chat('rl_lamp', 'THE LAMP MAN', 'ghostsignal', ['Last Light. End of the branch. I light the lamps at dusk and put them out at dawn, and in between I count the people who get off.', 'Tonight: none. Last night: none. It\'s a through train. That\'s the trouble with it.'], ['Coldharbour was the next stop. It was never built. They laid the track to it anyway. Somebody wanted to be able to get there.']);
  chat('nm_pass1', 'A LADY IN THIRD CLASS', 'ghostgranny', ['Sit down, dear, you\'re making the carriage untidy.', 'We\'re a little late into New Avalon, the guard says. Something about a signal. I don\'t mind. I\'ve my knitting. I\'ve done this row before, I think.'], ['Forty-one of us, the guard said, counting. He counts us every night. He seems so relieved when it comes out the same.']);
  chat('nm_pass2', 'A MAN BY THE WINDOW', 'ghostgent', ['Look at that. You can see the tower from here. Every night, just as we come round the bend, it lights up for the first time.', 'I always think: I\'ll remember this. And I do. That\'s the whole trouble.'], ['Don\'t look at it too long. That was the mistake. We all looked at it at once.']);
  find('rl_closure', 'closure_notice', ['A notice board, the glass gone green. One notice, pasted over all the others:', '"AVALON & NORTHERN RAILWAY. THIS LINE AND ALL STATIONS UPON IT ARE CLOSED FROM 9 OCTOBER 1961, FOR ECONOMY. PASSENGERS HOLDING TICKETS ARE ADVISED THAT THEY WILL BE HONOURED."', 'It does not say refunded. It says honoured. And 9 October 1961 is the night they switched the tower on.']);
  find('rl_log', 'signal_log', ['The train register. Every line is ruled and filled in a clerk\'s hand, in and out, in and out, until the last entry:', '"9 OCT 1961. 11:58 DOWN NIGHT MAIL. TRAIN ENTERING SECTION: 23:58." The next column, TRAIN OUT OF SECTION, is empty.', 'Under it, the same hand, in fresher and fresher ink, all the way down the page and on to the desk: "still in section." "still in section." "still in section."']);
  find('rl_timetable', 'dead_timetable', ['The departure board. Somebody has kept it chalked. One train:', '"11:58 NIGHT MAIL. ALL STATIONS TO NEW AVALON. CALLS HERE: 11:58. 11:58. 11:58. 11:58." The same time, in the same hand, down the whole board.', 'It comes through every seventeen seconds. It is not seventeen trains. It is one minute of one night, and it has not been allowed to end.']);
  Object.assign(D.scripts, {
    rl_booking: [
      { if: { item: 'ticket' }, say: ['The booking window is shut again. You have your ticket.'] },
      { if: { flag: 'ghosted' }, say: ['The booking window is open. It was not open a minute ago.', 'A hand you can see the counter through slides a card ticket under the glass. "SINGLE. THIRD. 11:58." It is still warm from the punch. A voice says: "Mind the gap, passenger."'], do: { give: 'ticket' } },
      { say: ['The booking office. The window is shut, and by the dust it has been since 1961.', 'A card stands in it: "TICKETS ARE ISSUED TO PASSENGERS ONLY. YOU ARE NOT YET A PASSENGER. THE 11:58 WILL SEE TO THAT."'] }],
    maildeny: [{ say: ['A railway carriage, standing by itself on the siding, every window lit. You can see the weeds through it.', 'The door is open. You put a foot on the step and the step is not there. A voice inside says, kindly: "Tickets, please."', 'The booking office is on the junction platform, north of here.'] }],
  });

  D.maps.railway = {
    name: 'THE DEAD LINE', size: [150, 46], theme: 'country', wallH: 14, dark: 0.7, dayDark: 0.16, outdoor: true, music: 'tense',
    rails: [MAIN * 8, BRANCH * 8, YARD1 * 8, YARD2 * 8],
    paint: [
      ['fill', 'T'],
      [',', 1, 17, 126, 26],                                                     // the main line's verges
      [',', 4, 12, 28, 16], ['P', 6, 17, 26, 19], ['d', 1, 18, 5, 19],           // HOLLOW HALT
      [',', 32, 11, 46, 16],                                                     // the signal box
      [',', 50, 9, 96, 13], ['P', 52, 14, 92, 19], ['P', 56, 24, 88, 26],        // MARROW JUNCTION: the down platform, and the up
      [',', 62, 4, 148, 10], ['q', 64, BRANCH - 1, 148, BRANCH],                 // the Coldharbour branch
      ['P', 118, 9, 140, 11], [',', 116, 12, 142, 13],                           // ...and LAST LIGHT, where it stops
      ['d', 54, 27, 98, 41], ['q', 58, YARD1 - 1, 96, YARD1], ['q', 58, YARD2 - 1, 96, YARD2],   // the yard and its two sidings
      ['~', 100, 11, 114, 44], ['d', 100, 19, 114, 24],                          // the mere, and the embankment over it
      ['d', 127, 19, 148, 24],                                                   // the cutting (it comes out in the old metro)
      ['q', 1, MAIN - 2, 148, MAIN + 1],                                         // the line itself
    ],
    objs: [
      S('west', 3.5, 18.5, 'right'), X('tocountry', 1, 18, 'country', 'railhalt', { th: 2 }),
      S('east', 144.5, 19.5, 'left'), X('tometro', 148, 19, 'metro', 'fromrail', { th: 6 }),
      // the 11:58: the main line west to east, and the branch back the other way. Nothing stops it and it does not hurt.
      { k: 'trap', id: 'ghost1', x: 1, y: MAIN - 0.5, dir: [1, 0], speed: 120, r: 7, every: 17, phase: 6, life: 9.9, kind: 'ghosttrain', ghost: true, burst: 5, gap: 0.19, warn: 2.6 },
      { k: 'trap', id: 'ghost2', x: 148, y: BRANCH - 0.5, dir: [-1, 0], speed: 120, r: 7, every: 23, phase: 14, life: 5.7, kind: 'ghosttrain', ghost: true, burst: 4, gap: 0.19, warn: 2.6 },
      Z('rl_line', 58, 20, 86, 23, { marks: 'ghosted' }),
      // HOLLOW HALT
      P('sign', 16, 17.4, { read: 'rl_hollow' }), P('bench', 10, 17.6), P('bench', 22, 17.6), P('streetlamp', 7.4, 17.2), P('streetlamp', 25, 17.2),
      P('sign', 12, 14.6, { id: 'rl_closure', act: 'rl_closure' }), P('boxes', 20, 14.2), P('crate', 24.6, 13.4, { read: 'rl_crate' }), Ch('rlchest1', 6, 13.4, 'coins:30'),
      N('rl_waiter', 'ghostgranny', 18.5, 18.6), L(8, 17, 26, '#ffd9a0', { flicker: 1 }), L(25, 17, 26, '#ffd9a0'),
      // the signal box
      P('booth', 39, 12.4, { read: 'rl_box' }), N('rl_signalman', 'ghostsignal', 42, 14.6), P('lever', 35, 13.4, { read: 'rl_levers' }), P('lever', 36.4, 13.4, { read: 'rl_levers' }), P('lever', 33.6, 13.4, { read: 'rl_levers' }),
      P('papers', 44, 13, { id: 'rl_log', act: 'rl_log' }), P('streetlamp', 34, 15.6), L(39, 14, 30, '#a8e8ff', { pulse: 1 }),
      // MARROW JUNCTION, down platform
      P('sign', 72, 14.6, { read: 'rl_marrow' }), P('ticketdesk', 60, 14.8, { id: 'rl_booking', act: 'rl_booking' }), P('chalkboard', 80, 14.4, { id: 'rl_timetable', act: 'rl_timetable' }),
      P('bench', 56, 16.8), P('bench', 66, 16.8), P('bench', 76, 16.8), P('bench', 86, 16.8), P('vending', 90.4, 14.6, { read: 'rl_vend' }), P('newsstand', 54, 14.8, { read: 'rl_news' }), P('lostpile', 86, 14.8, { read: 'rl_lost' }),
      P('streetlamp', 64, 14.2), P('streetlamp', 76, 14.2), P('streetlamp', 88, 18.8), P('streetlamp', 53, 18.8),
      N('rl_master', 'ghostguard', 70, 17.6), N('rl_pass1', 'ghostgent', 66, 15.8), N('rl_pass2', 'ghostgranny', 82.5, 18.2),
      L(64, 16, 34, '#ffd9a0', { flicker: 1 }), L(76, 16, 34, '#ffd9a0'), L(88, 17, 28, '#ffd9a0', { flicker: 1 }), L(60, 15, 20, '#a8e8ff', { pulse: 1 }),
      // ...up platform, and the ground behind
      P('sign', 72, 25.6, { read: 'rl_up' }), P('bench', 62, 25.4), P('bench', 82, 25.4), Ch('rlchest2', 87, 25.4, 'coins:40'), L(72, 25, 30, '#ffd9a0', { flicker: 1 }),
      P('watertower', 94, 11), P('mailbox', 52.6, 12.2, { read: 'rl_mailbox' }), E('fogwisp', 58, 10.6), E('fogwisp', 88, 11.4),
      // the yard
      P('traincar', 66, YARD1 - 0.5, { read: 'rl_wagon1' }), P('traincar', 80, YARD1 - 0.5), P('traincar', 68, YARD2 - 0.5, { read: 'rl_wagon2' }),
      P('crate', 58, 29.4), P('barrel', 60, 29.2), P('boxes', 94, 29.6), P('sign', 78, 39.4, { read: 'rl_yardsign' }), P('generator', 96, 39.6, { read: 'rl_pump' }), Ch('rlchest3', 56, 40, 'coins:35'),
      E('rat', 62, 39), E('rat', 74, 29.6), E('mole', 90, 34.6), E('postghost', 72, 39.6), L(86, 37, 40, '#a8e8ff', { pulse: 1 }), L(66, 33, 26, '#ffd9a0', { flicker: 1 }),
      // the embankment and the mere
      P('sign', 99, 18.4, { read: 'rl_mere' }), E('fogwisp', 104, 19.4), E('fogwisp', 110, 24.4),
      // the far bank, and the cutting
      P('sign', 120, 18.4, { read: 'rl_cutting' }), P('boxes', 118, 25.4), Ch('rlchest4', 124, 25.6, 'coins:45'), E('mole', 122, 18.6), E('postghost', 132, 19.4), E('rat', 138, 24.4), L(140, 21.5, 30, '#a8e8ff', { pulse: 1 }),
      // the branch, and LAST LIGHT
      P('barrel', 63.4, 7.6, { read: 'rl_buffers' }), E('fogwisp', 78, 5.4), E('fogwisp', 100, 9.4),
      P('sign', 129, 9.6, { read: 'rl_lastlight' }), P('bench', 122, 10.4), P('bench', 136, 10.4), P('streetlamp', 119, 9.4), P('streetlamp', 139, 9.4), P('streetlamp', 129, 12.6),
      N('rl_lamp', 'ghostsignal', 126, 11.4), P('lostpile', 134, 12.4, { read: 'rl_cases' }), Ch('rlchest5', 141, 12.6, 'coins:60'),
      L(119, 10, 28, '#ffd9a0'), L(139, 10, 28, '#ffd9a0', { flicker: 1 }), L(129, 12, 30, '#ffd9a0'),
      // places
      Z('rlz0', 0, 0, 149, 45, { set: 'railway_in' }),
      Z('rla1', 2, 12, 28, 26, { area: 'HOLLOW HALT' }), Z('rla2', 32, 11, 46, 16, { area: 'THE SIGNAL BOX' }), Z('rla3', 50, 9, 96, 26, { area: 'MARROW JUNCTION' }),
      Z('rla4', 54, 27, 98, 41, { area: 'THE YARD' }), Z('rla5', 100, 17, 114, 26, { area: 'THE EMBANKMENT' }), Z('rla6', 116, 9, 142, 13, { area: 'LAST LIGHT (END OF THE BRANCH)', set: 'seen_lastlight' }),
      Z('rla7', 127, 19, 148, 24, { area: 'THE CUTTING' }),
    ],
  };
  D.places.push({ id: 'railway', name: 'THE DEAD LINE (HOLLOW HALT)', map: 'country', at: 'railhalt', req: { flag: 'railway_in' } });

  // ------------------------------------------------------------------ the two ways in
  // 1. the Back Country: rails across a path in the north-east meadows, going into the trees
  CTRY.paint.push(['P', 133, 31, 142, 32], ['q', 131, 33, 147, 34]);
  CTRY.rails = (CTRY.rails || []).concat([34 * 8]);
  CTRY.objs.push(X('raildoor', 147, 33, 'railway', 'west', { th: 2 }), S('railhalt', 143.5, 32.5, 'left'),
    P('sign', 137.5, 31.4, { read: 'rl_crossing' }), P('bench', 134.6, 31.6), P('traincar', 135, 33.5, { read: 'rl_wagon0' }), P('barrel', 131.4, 33.6),
    Z('c_crossing', 130, 30, 147, 37, { area: 'A LEVEL CROSSING (NO LINE SHOWN)', set: 'seen_crossing' }));
  // 2. the old metro: the wall at the west end of the ledge was never a wall
  MET.paint.push(['n', 2, 17, 3, 21]);
  MET.objs.push(X('torail', 2, 17, 'railway', 'east', { tw: 2 }), S('fromrail', 2.5, 19.4, 'down'), W('graffiti', 5, 21, { read: 'rl_metrowall' }));

  // ------------------------------------------------------------------ THE 11:58: five carriages in a row, and the footplate
  const CAR = [26, 11];
  D.buildLevel({ id: 'nightmail', name: 'THE 11:58', place: 'THE 11:58 NIGHT MAIL (THE YARD, THE DEAD LINE)', theme: 'hotel', dark: 0.62, lightCol: '#cfeeff', flicker: 1, wallH: 10, room: CAR, cols: 5, music: 'tense',
    scatter: [['crate', 1], ['boxes', 1]],
    entry: { map: 'railway', at: 'maildoor', walk: false, kind: 'ghostcar', label: 'BOARD', x: 86, y: YARD2 - 0.1, sx: 86.5, sy: YARD2 + 1.5, sdir: 'down', needs: { item: 'ticket' }, deny: 'maildeny', objs: [P('ghostcar', 86, YARD2 - 0.5)] },
    rooms: [
      { name: 'THE GUARD\'S VAN', floor: 'w', foes: ['lostfare', 'lostfare', 'ghostporter'], gate: 'clear',
        props: [['crate', 5, 2.6], ['barrel', 8, 2.6, { read: 'nm_van' }], ['boxes', 20.6, 8.6]], walls: [['notice', 17, { read: 'nm_notice' }]] },
      { name: 'THIRD CLASS', floor: 'w', foes: ['lostfare', 'lostfare', 'lostfare', 'fogwisp'], gate: 'key', npcs: [['nm_pass1', 'ghostgranny', 7, 2.8], ['nm_pass2', 'ghostgent', 19, 2.8]],
        props: [['bench', 5, 8.8], ['bench', 9.4, 8.8]],
        clue: ['papers', 20, 8.6, 'passenger_list', ['The guard\'s passenger list for the 11:58, 9 October 1961. Forty-one names, all booked through to New Avalon, all ticked aboard at Marrow Junction.', 'The ARRIVED column is blank, forty-one times. At the foot, stamped in red a good deal later: "FARES NOT REFUNDED. CONSIGNMENT ACCEPTED. A&N RLY IN ACCOUNT WITH AVALON MUTUAL."', 'It says consignment. A passenger train has passengers. A goods train has a consignment.']] },
      { name: 'THE DINING CAR', floor: 'k', foes: ['ghostporter', 'ghostporter', 'lostfare', 'fogwisp', 'fogwisp'], gate: 'sensors',
        props: [['table2', 5.4, 2.6, { read: 'nm_menu' }], ['table2', 20.6, 2.6], ['piano', 5.6, 8.6, { read: 'nm_piano' }]] },
      { name: 'THE MAIL CAR', floor: 'w', foes: ['postghost', 'postghost', 'letter', 'letter', 'letter'], gate: 'levers', levers: { order: [2, 0, 1], plaque: 'nm_plaque' }, chest: ['heartp', 23.6, 8.8, false],
        props: [['sacks', 21, 2.8, { read: 'nm_sacks' }], ['sorting', 5.4, 8.6, { read: 'nm_frame' }]],
        clue: ['papers', 17, 8.8, 'waybill', ['The waybill for the mail car. No letters are listed. One line: "41 (FORTY-ONE), SEALED, LIVE. FROM: THE COMPANY. TO: THE CLIENT, CARE OF THE LOWER TERMINUS. TERMS: FIRST INSTALMENT."', '"CONDITION OF CARRIAGE: THE CONSIGNMENT MUST HAVE LOOKED UP OF ITS OWN ACCORD. (CONFIRMED: 23:58, AT THE BEND, ALL FORTY-ONE.)"', 'And in pencil, from a guard who was told to deliver and never told he could stop: "Delivery is not a place. Delivery is the journey. Keep her moving."']] },
      { name: 'THE FOOTPLATE', floor: 'm', props: [['barrel', 5, 2.6], ['barrel', 8, 2.6, { read: 'nm_coal' }], ['generator', 20.6, 8.6, { read: 'nm_firebox' }]] },
    ],
    boss: ['stoker', 12.5, 4.8], reward: ['heartc', 4, 8.6], hyp: 'h_nightmail', secs: 900, kit: kit('railway', 'maildoor', { ticket: true }, { railway_in: true, ghosted: true }) });

  Object.assign(D.reads, {
    rl_crossing: { style: 'sign', title: 'A CROSSING SIGN', pages: ['"STOP. LOOK. LISTEN." A red diamond, the paint gone to rust.', 'There is no railway on any map of the Back Country. The rails cross the path anyway, bright on top, the way rails only are when something uses them.'] },
    rl_wagon0: { style: 'note', title: 'A WAGON', pages: ['A goods wagon, left on the crossing so long a birch has come up through the floor. Chalked on the side: "A&N RLY. NOT TO GO."'] },
    rl_metrowall: { style: 'graffiti', title: 'GRAFFITI', pages: ['"THE PNEUMATIC WAS MEANT TO MEET THE NORTHERN. THEY BRICKED IT UP IN \'61. BRICKS ARE ONLY BRICKS."', 'The wall beside it is not there when you lean on it.'] },
    rl_hollow: { style: 'sign', title: 'A STATION SIGN', pages: ['"HOLLOW HALT." Enamel, chipped. Under the name, a smaller plate: "TRAINS DO NOT CALL HERE." It has always said that. They built a station for watching trains go by.'] },
    rl_crate: { style: 'note', title: 'A CRATE', pages: ['Parcels for a town called Coldharbour. Forty of them, never collected. The address on each is a house number and "COLDHARBOUR (WHEN BUILT)".'] },
    rl_box: { style: 'plaque', title: 'THE SIGNAL BOX', pages: ['"MARROW WEST." Twelve levers and a stove. The stove is cold and the kettle on it is hot.', 'The block instrument on the shelf has three positions: LINE CLEAR, LINE BLOCKED, TRAIN ON LINE. The needle is on TRAIN ON LINE and has worn a groove there.'] },
    rl_levers: { style: 'note', title: 'A LEVER', pages: ['You pull it. It moves, sweetly, oiled last night. Somewhere down the line a signal arm you cannot see drops, and something that was waiting carries on.', 'You push it back. You feel you should not do that again.'] },
    rl_marrow: { style: 'sign', title: 'A STATION SIGN', pages: ['"MARROW JUNCTION. CHANGE FOR THE COLDHARBOUR BRANCH." The lamps are lit. The platform has been swept. There is a fresh ring from a teacup on the bench.'] },
    rl_up: { style: 'sign', title: 'A PLATFORM SIGN', pages: ['"UP TRAINS." There are no up trains. In sixty-five years nothing has come back the other way on the main line.', 'The branch runs the other way. People on this platform say that is where it comes back, once it has been where it goes.'] },
    rl_vend: { style: 'note', title: 'A MACHINE', pages: ['"PLATFORM TICKETS 1d." You have no pennies. It gives you one anyway: "ADMIT ONE TO PLATFORM. NOT VALID FOR TRAVEL. NOT VALID FOR LEAVING."'] },
    rl_news: { style: 'note', title: 'THE BOOKSTALL', pages: ['One paper, one date, a tall stack: "NEW RADIO TOWER TO BE SWITCHED ON TONIGHT. \'YOU WON\'T KNOW IT\'S THERE.\'" Every copy has been read and folded back.'] },
    rl_lost: { style: 'note', title: 'LEFT LUGGAGE', pages: ['Forty-one cases, hats and umbrellas, each with a brass tag and a number. The clerk\'s book: "TO BE COLLECTED ON ARRIVAL."', 'None of them is dusty. Somebody takes each one down, wipes it, and puts it back.'] },
    rl_mailbox: { style: 'note', title: 'A LETTER BOX', pages: ['"NEXT COLLECTION: 11:58." Inside, when you lift the flap: letters, hundreds, all in one handwriting, all to one address under the Exchange with no station name on it.'] },
    rl_wagon1: { style: 'note', title: 'A WAGON', pages: ['Coal, to the brim, and wet. Chalked: "FOR THE 11:58. DAILY." Somebody is still delivering coal to a train that has been in the same minute since 1961.'] },
    rl_wagon2: { style: 'note', title: 'A CARRIAGE', pages: ['An ordinary carriage, rotting on its springs: moss, a bird\'s nest in the luggage rack. This is what sixty-five years does to a train.', 'The one on the next siding is not like this.'] },
    rl_yardsign: { style: 'sign', title: 'A YARD NOTICE', pages: ['"STAFF ARE REMINDED THAT THE 11:58 MAY BE FOUND STANDING IN THE YARD AND PASSING THE JUNCTION AT THE SAME TIME. THIS IS NOT A FAULT. DO NOT REPORT IT. DO NOT BOARD WITHOUT A TICKET."'] },
    rl_pump: { style: 'note', title: 'A PUMP', pages: ['It fills the engine\'s tender from the mere. The gauge reads forty-one gallons a night. Never forty. Never forty-two.'] },
    rl_mere: { style: 'sign', title: 'A NOTICE', pages: ['"MARROW MERE. NO FISHING." The line runs across it on a bank of ash. When the train goes over, the water does not show its lights. It shows a town.'] },
    rl_cutting: { style: 'sign', title: 'A MILEPOST', pages: ['"NEW AVALON 2." The line goes into a cutting, and the cutting goes into the hill, and the hill is the city. The Pneumatic Railway is at the other end, behind a wall that is not one.'] },
    rl_buffers: { style: 'note', title: 'THE BUFFER STOP', pages: ['The branch ends here, at a baulk of timber and a barrel of sand. The train on it does not slow down. It goes into the buffers and is at the far end of the branch again.'] },
    rl_lastlight: { style: 'sign', title: 'A STATION SIGN', pages: ['"LAST LIGHT. FOR COLDHARBOUR." The arrow for Coldharbour points along the track, into the trees, where the rails go on shining for as far as you can see and no further.'] },
    rl_cases: { style: 'note', title: 'SUITCASES', pages: ['A row of them at the platform edge, set down neatly, the way you would if you meant to pick them up in a moment. The labels are all for Coldharbour. The dates are all tomorrow.'] },
    nm_notice: { style: 'notice', title: 'A NOTICE', pages: ['"GUARD\'S INSTRUCTIONS, NIGHT MAIL. 1. COUNT THE PASSENGERS. 2. COUNT THEM AGAIN. 3. IF THE COUNT IS FORTY-ONE, PROCEED. 4. THE COUNT IS FORTY-ONE."'] },
    nm_van: { style: 'note', title: 'THE GUARD\'S LAMP', pages: ['A hand lamp with a red glass and a green. The green glass has never been used: it is still in its paper. He has been showing red to his own train for sixty-five years and it has been going anyway.'] },
    nm_menu: { style: 'note', title: 'THE MENU', pages: ['"SUPPER, 9 OCTOBER. BROWN WINDSOR SOUP. BOILED MUTTON. A SAVOURY." The soup at every place is hot. Nobody has touched it. It is a very long time since anybody on this train was hungry.'] },
    nm_piano: { style: 'plaque', title: 'A PIANO', pages: ['An upright, bolted to the floor. It plays by itself, softly, the first eight bars of something, and then the first eight bars again.'] },
    nm_sacks: { style: 'note', title: 'MAIL SACKS', pages: ['Forty-one sacks, sealed with lead. Each is the size of a person sitting down, and each has a name on the label, and each is quite empty. The contents are in third class.'] },
    nm_frame: { style: 'note', title: 'THE SORTING FRAME', pages: ['Pigeonholes for every town on the line. All empty but one, at the bottom, with no town on it, which is full to bursting with paid receipts.'] },
    nm_plaque: { style: 'plaque', title: 'A CARD OVER THE LEVERS', pages: ['"BAG EXCHANGE, IN ORDER: THE LAST BAG FIRST. THE FIRST BAG SECOND. THE MIDDLE BAG NEVER ARRIVES, SO PULL IT LAST."', '(The last lever is on the right. The first is on the left.)'] },
    nm_coal: { style: 'note', title: 'THE TENDER', pages: ['Coal, and under the coal, when you move it: ticket stubs. Thousands. He has been firing her on the fares.'] },
    nm_firebox: { style: 'note', title: 'THE FIREBOX', pages: ['Open now, and going out. The gauge is falling. For the first time since 1961 the 11:58 is losing way.', 'Out on the main line the other one, the one that goes through the junction, is still running. You have stopped a carriage. You have not stopped the train.'] },
  });
  Object.assign(D.clues, {
    closure_notice: { kind: 'doc', title: 'THE CLOSURE NOTICE', text: 'The Avalon & Northern closed on 9 October 1961, "for economy": the night the tower was switched on. Ticket holders were told their tickets "will be honoured". Not refunded. Honoured.', img: 'notes' },
    signal_log: { kind: 'doc', title: 'THE TRAIN REGISTER', text: 'The 11:58 night mail entered the section at 23:58 on 9 October 1961. It has never been signed out. The signalman has written "still in section" every night since.', img: 'log' },
    dead_timetable: { kind: 'photo', title: 'THE DEPARTURE BOARD', text: 'One train on the whole board: the 11:58, calling at 11:58, 11:58, 11:58. It passes every seventeen seconds. It is one minute of one night, repeated.', img: 'lights' },
    passenger_list: { kind: 'file', title: 'THE PASSENGER LIST', text: 'Forty-one booked through to New Avalon on the 11:58. Arrived: none. Stamped later: "Fares not refunded. Consignment accepted. A&N Rly in account with Avalon Mutual."', img: 'log' },
    waybill: { kind: 'doc', title: 'THE WAYBILL', text: '"41, sealed, live. From: the Company. To: the Client, care of the Lower Terminus. First instalment. The consignment must have looked up of its own accord (confirmed 23:58, at the bend, all forty-one)."', img: 'stub' },
  });
  Object.assign(D.hyps, {
    h_nightmail: { a: 'passenger_list', b: 'waybill', title: 'THE FIRST PAYMENT WENT BY RAIL', text: 'The night the tower was lit, a train full of people came round a bend and every one of them looked up at it. That was the first instalment. The Company booked them as goods, closed the line behind them, and wrote the fares off against the debt. Forty-one. It has been forty-one ever since.', do: { set: 'know_nightmail', obs: 8 } },
    x_section: { a: 'signal_log', b: 'dead_timetable', title: 'THE TRAIN IS STILL IN THE SECTION', text: 'It is not a haunting. It is one train in one minute, and the minute has not been let go. The waybill says delivery is the journey, so the journey cannot end: if the 11:58 ever arrives, the payment stops. Somebody is paying to keep it 11:58.', rival: 'x_stayed', do: { set: ['link_section', 'rail_decided'], obs: 6 } },
    x_stayed: { a: 'signal_log', b: 'closure_notice', title: 'NOBODY IS KEEPING THEM', text: 'The doors are not locked. The signalman could clear the section any night with one hand. A lady got off and is waiting on the platform. They were told their tickets would be honoured and they are still, very politely, expecting it. Nothing holds that train but good manners.', rival: 'x_section', do: { set: ['link_stayed', 'rail_decided'], obs: 6 } },
    x_everyline: { a: 'dead_timetable', b: 'shift_board', title: 'EVERY LINE CARRIES THE SAME LOAD', text: 'A night mail that passes every seventeen seconds. A line under the Exchange that runs every thirteen with nobody aboard. Forty thousand workers whose rest is a train that goes round. This city does not have a transport system. It has a conveyor, and it has been building more of it since 1961.', do: { set: 'link_everyline', obs: 7 } },
  });

  Q('deadline', 'THE DEAD LINE', { any: [{ flag: 'railway_in' }, { flag: 'seen_crossing' }, { flag: 'metro_in' }] }, [
    ['Find the railway that is on no map.', { flag: 'railway_in' }, 'The north-east meadows of the Back Country: rails cross the path and go into the trees. Or the west end of the old metro\'s ledge, past Elm, where a wall is not a wall.'],
    ['Stand on the line when the 11:58 comes through.', { flag: 'ghosted' }, 'At Marrow Junction, in the middle of the line. It rings first. It will not hurt.'],
    ['Buy a ticket.', { item: 'ticket' }, 'The booking office on the junction\'s north platform. The window only opens for passengers.'],
    ['Board the 11:58.', { flag: 'nightmail_in' }, 'One carriage of it is standing in the yard, south of the junction, with its door open.'],
    ['Find out what the night mail was carrying.', { hyp: 'h_nightmail' }, 'The passenger list (Third Class) and the waybill (the Mail Car), on your board at home.'],
    ['Decide why it is still running.', { flag: 'rail_decided' }, 'The train register in the signal box goes with the departure board, or with the closure notice at Hollow Halt. Two theories. They cannot both be true.'],
  ], true);

  if (D.feed) D.feed.push(
    { a: 'transit', t: 'There is no railway north of the county road. Residents who hear a train at 11:58 are hearing the wind, which is punctual.', req: { flag: 'seen_crossing' } },
    { a: 'transit', t: 'For clarity: the Avalon & Northern closed in 1961 and all tickets were honoured. We are not able to say what that means.', req: { flag: 'railway_in' } },
    { a: 'farm', t: 'Cows won\'t cross the old line. They stand at it and look left, then right, then left. Every seventeen seconds. We find it restful.', req: { flag: 'seen_crossing' } },
    { a: 'gordo', t: 'stood on the old tracks for a dare. a train went through me. it was FULL. somebody in first class had my nan\'s hat on', req: { flag: 'ghosted' } },
    { a: 'marge', t: 'My mother went up to town on the night mail in October of 1961 to see the lights switched on. She still writes. Lovely handwriting. Always the same letter.', req: { flag: 'nightmail_in' } },
    { a: 'hush', t: 'forty-one was the first number. it has never needed to be a bigger one. ask yourself what they are economising on.', req: { hyp: 'h_nightmail' } },
  );
  D.forum.threads.push(
    { id: 'railthread', board: 'tin', no: 4426190, title: 'there is a railway in the back country and it is not on ANY map', req: { any: [{ flag: 'country_in' }, { flag: 'metro_in' }, { flag: 'seen_crossing' }] },
      op: { text: 'north-east of the lodge road. rails across a footpath, going into the trees. the tops are shiny.\nrails only stay shiny if something runs on them.\ni checked every map back to 1962. no line. checked 1960. there\'s a line' },
      posts: [{ text: 'avalon & northern. my grandad fired on it. he said it closed "the night everybody looked up". would not say more' }, { text: '>rails only stay shiny if something runs on them\nwent at midnight. there is a bell and then there is a train and then there isn\'t. i could see the moon through the dining car' },
        { text: 'does it hurt' }, { text: '>does it hurt\nno. it\'s cold. and for a second you know everybody\'s name' },
        { req: { flag: 'ghosted' }, text: 'the booking office opened for me after. is that bad. it feels bad' }, { req: { flag: 'nightmail_in' }, text: 'DO NOT sit down if they ask you to sit down' },
        { req: { hyp: 'h_nightmail' }, text: 'so the first forty-one weren\'t taken. they were SHIPPED. with paperwork. that is so much worse' }, { req: { flag: 'rail_decided' }, text: 'the old pneumatic metro has a wall at the west end that isn\'t a wall. guess where it comes out' }] },
  );
  if (D.texts) D.texts.push({ id: 't_rail', from: '11:58', t: 'TICKETS PLEASE.', req: { flag: 'ghosted' } }, { id: 't_rail2', from: 'AVALON TRANSIT', t: 'Our records show you recently travelled on a service that does not run. A penalty fare of 0 has been applied. Thank you for looking up.', req: { flag: 'nightmail_in' } });
  const ask = (when, q, ans) => ({ when, q, ans: ans || null });
  D.asks.push(
    ask({ flag: 'railway_in' }, 'Who keeps the lamps lit on a line that closed in 1961?'),
    ask({ flag: 'ghosted' }, 'It went through you. Did any of you stay on it?'),
    ask({ flag: 'seen_lastlight' }, 'Coldharbour was never built. Who laid track to it, and who is expected?'),
    ask({ hyp: 'h_nightmail' }, 'If the first instalment was forty-one people in 1961, what were the terms for the rest?', { hyp: 'h_occupant' }),
    ask({ flag: 'rail_decided' }, 'Is the 11:58 being held, or is it waiting?'),
    ask({ hyp: 'x_everyline' }, 'If every line is a conveyor: what is at the Lower Terminus?'),
  );
})(typeof window !== 'undefined' ? window : globalThis);
