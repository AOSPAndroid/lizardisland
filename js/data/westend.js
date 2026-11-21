// Pilot Light Court, a walk off the west end of Elm Block.
(function (root) {
  'use strict';
  const D = root.DATA;
  const P = (kind, x, y, data) => ({ k: 'prop', kind, x, y, ...data });
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x, y, dir });
  const X = (id, x, y, to, at) => ({ k: 'exit', id, x, y, to, at, walk: true });
  const L = (x, y, r, col, data) => ({ k: 'light', x, y, r, col, ...data });

  D.maps.avalon.paint.push(['o', 0, 10, 2, 10]);
  D.maps.avalon.objs.push(
    // The photo spot is in the westbound road below this side passage.
    X('wc_passage', 0, 10, 'westcourt', 'frommain'),
    S('fromcourt', 1.65, 10, 'right'),
    P('sign', 1.2, 9.15, { read: 'wc_passage_sign' }),
    L(1.1, 10, 23, '#ffd388', { day: 0 })
  );

  D.maps.westcourt = {
    name: 'PILOT LIGHT COURT', size: [38, 23], theme: 'street',
    wallH: 14, dark: 0.48, dayDark: 0, outdoor: true, peaceful: true, music: 'night', dayMusic: 'day',
    paint: [
      ['fill', 'F'], [':', 1, 1, 36, 21], ['=', 36, 10, 37, 10], ['o', 2, 9, 36, 12],
      ['B', 1, 1, 36, 7], ['D', 25, 7, 25, 7],
      ['B', 1, 13, 6, 21], ['B', 32, 14, 36, 21],
      [',', 11, 15, 26, 20], ['d', 17, 14, 19, 20],
    ],
    facades: [
      { x0: 1, x1: 12, y1: 7, style: 'shop', col: [99, 131, 117], sign: 'VALE LAMP REPAIR', neon: '#ffd388' },
      { x0: 13, x1: 20, y1: 7, style: 'brick', col: [146, 90, 73] },
      { x0: 21, x1: 30, y1: 7, style: 'bakery', col: [170, 115, 87], sign: 'NIGHT WINDOW', neon: '#ffac73' },
      { x0: 31, x1: 36, y1: 7, style: 'brick', col: [120, 92, 92] },
      { x0: 1, x1: 6, y1: 21, style: 'brick', col: [107, 91, 81] },
      { x0: 32, x1: 36, y1: 21, style: 'brick', col: [105, 88, 93] },
    ],
    objs: [
      S('frommain', 35, 10, 'left'), X('tomain', 37, 10, 'avalon', 'fromcourt'),
      S('fromcafe', 25, 8.6, 'down'), X('cafedoor', 25, 7, 'nightwindow', 'door'),
      { k: 'zone', id: 'wc_arrival', x0: 1, y0: 8, x1: 36, y1: 21, set: 'wc_seen' },
      P('sign', 34, 8.4, { read: 'wc_sign' }),
      P('stall', 6, 11.3), P('lamp', 4.8, 11.25), P('lamp', 6.8, 11.25),
      { k: 'npc', id: 'wc_mara', dlg: 'wc_mara', ch: 'worker', x: 6.8, y: 9.5, face: 'down' },
      P('notice', 8.7, 7, { wall: true, read: 'wc_tickets' }),
      P('notice', 16.5, 7, { wall: true, read: 'wc_survey' }),
      P('bench', 10, 16.5), P('bench', 27.5, 15.4), P('cat', 27, 16.2),
      P('tree', 12.5, 18.2), P('tree', 24, 19), P('payphone', 30, 10.4, { read: 'wc_phone' }),
      P('streetlamp', 14, 11.7), P('streetlamp', 21, 11.7),
      P('window', 22, 7, { wall: true, read: 'wc_window' }),
      P('lamp', 30.5, 8.8, { if: { flag: 'wc_done' } }),
      L(6, 9, 33, '#ffc080'), L(14, 10.8, 38, '#ffbe82'), L(21, 10.8, 36, '#b5b5f3'), L(25, 8.6, 36, '#ffd38c'),
      L(30.5, 9, 23, '#fff0bc', { when: { flag: 'wc_done' } }),
    ],
  };

  D.maps.nightwindow = {
    name: 'THE NIGHT WINDOW', size: [16, 12], theme: 'shop', wallH: 10,
    dark: 0.25, dayDark: 0.1, peaceful: true, music: 'shop',
    paint: [['fill', '#'], ['t', 1, 1, 14, 10], ['t', 8, 11, 8, 11]],
    objs: [
      S('door', 8, 9.7, 'up'), X('door', 8, 11, 'westcourt', 'fromcafe'),
      P('counter', 9, 3.5), P('oven', 12.7, 2.2), P('fridge', 3, 2),
      P('table2', 3, 6.2), P('table2', 12.5, 7.1), P('sacks', 12.8, 4.8),
      P('poster', 4, 0, { wall: true, read: 'wc_menu' }),
      P('notice', 7, 0, { wall: true, read: 'wc_circuit' }),
      { k: 'npc', id: 'wc_cal', dlg: 'wc_cal', ch: 'baker', x: 6.3, y: 4.8, face: 'down' },
      L(7, 3.7, 56, '#ffc67b'), L(12.5, 7.1, 31, '#ffd9a7'),
    ],
  };

  Object.assign(D.reads, {
    wc_passage_sign: { style: 'sign', title: 'PILOT LIGHT COURT', pages: ['WEST THROUGH THE PASSAGE. LAMP REPAIRS AND HOT FOOD UNTIL LATE.'] },
    wc_sign: { style: 'sign', title: 'PILOT LIGHT COURT', pages: ['ELM ARMS AND MAIN ST, EAST. LAMP REPAIRS AND HOT FOOD UNTIL LATE.'] },
    wc_tickets: { style: 'note', title: 'THE LAMP REPAIR TICKETS', pages: ['Twelve shades, all with a crooked fringe. The tickets are addressed to twelve flats, but the same person signed every one: Cal at the café. The return dates are crossed out.'], do: { clue: 'wc_shades' } },
    wc_survey: { style: 'note', title: 'THE EVENING SURVEY', pages: ['OCCUPANCY VERIFIED FROM COURTYARD, 11:15 P.M. TWELVE WINDOWS LIT. The inspector has included a mileage claim. He walked here from Main Street.'] },
    wc_window: { style: 'note', title: 'THE LIT WINDOWS', pages: ['Office lamps, reading lamps, a little stage light. Every shade has the same crooked fringe. Curtains in two windows have been pinned shut with the price tags still on.'] },
    wc_phone: { style: 'note', title: 'THE COURT PAYPHONE', pages: ['A note under the handset: "If you left because of the damp, we still have your key. Ask in the café." Someone has underlined STILL three times.'] },
    wc_menu: { style: 'note', title: 'THE NIGHT WINDOW MENU', pages: ['Pie, tea, toast. Breakfast for anyone locked out. The cook has written "toast, not toasted" beside the smoke alarm switch.'] },
    wc_circuit: { style: 'note', title: 'A CIRCUIT DIAGRAM', pages: ['A hand-drawn map of the upstairs flats. A wire from every numbered window runs back to the same switch: the kitchen supply at the Night Window.'], do: { clue: 'wc_circuit' } },
  });
  Object.assign(D.clues, {
    wc_shades: { kind: 'doc', title: 'TWELVE SHADES, ONE SIGNATURE', text: 'Cal signed for all twelve lamps, one in each of the flats the inspector counts as occupied.', img: 'stub' },
    wc_circuit: { kind: 'doc', title: 'ONE SWITCH FOR THE WHOLE BLOCK', text: 'All twelve upstairs windows get their light from the night café’s kitchen circuit.', img: 'map' },
  });
  D.hyps.h_wc_lights = {
    a: 'wc_shades', b: 'wc_circuit', title: 'THE CAFÉ KEEPS THE FLATS OCCUPIED',
    text: 'The city counts lit windows as occupied homes. Cal keeps the lights on so the flats can’t be declared abandoned while the tenants fight to come back.',
  };
  Object.assign(D.portraits, { 'MARA VALE': 'worker', 'CAL': 'baker' });
  D.scripts.wc_mara = [
    { if: { flag: 'wc_done' }, who: 'MARA VALE', say: ['Cal’s put up a shade with no fringe. He says I can fix that for him next year.'] },
    { if: { not: 'wc_met' }, who: 'MARA VALE', say: ['Most of the upstairs tenants are staying with family while the damp gets sorted. Officially, every flat is occupied. They send someone to count the windows at eleven.', 'I do the lamps. There are repair tickets on the wall if you want to see who collected them.'], do: { set: 'wc_met' } },
    { who: 'MARA VALE', say: ['All twelve lamps come on together. Cal opens the kitchen at eleven. Ask him about it if the pies are out.'] },
  ];
  D.scripts.wc_cal = [
    { if: { flag: 'wc_done' }, who: 'CAL', say: ['I can see my own light from the passage now. Hadn’t noticed how dark it was back there.'] },
    { if: { hyp: 'h_wc_lights' }, who: 'CAL', say: ['They pulled the window frames out of the first flat they called empty. I’ve got twelve keys in the drawer and I intend to hand back twelve keys.', 'You’re right. There’s no lamp in my window. I’ve been saving the last one for somebody else. Give me a minute and I’ll put it up.'], do: { set: 'wc_done' } },
    { who: 'CAL', say: ['Tea if you want it. Mind the wires by the wall. I used to run one kettle. I run half the street now.'] },
  ];
  D.quests.push({
    id: 'lightlefton', title: 'A LIGHT LEFT ON', side: true, req: { flag: 'wc_met' },
    steps: [
      { text: 'Read the lamp repair tickets.', done: { clue: 'wc_shades' }, hint: 'The notice by Mara’s stall in Pilot Light Court.' },
      { text: 'Check the wiring at the Night Window.', done: { clue: 'wc_circuit' }, hint: 'Inside the café, on the back wall.' },
      { text: 'Connect the repair tickets and the circuit diagram.', done: { hyp: 'h_wc_lights' }, hint: 'Use the evidence board in your apartment.' },
      { text: 'Show Cal what you found.', done: { flag: 'wc_done' }, hint: 'Cal is still at the Night Window.' },
    ],
  });
  D.places.push({ id: 'westcourt', name: 'PILOT LIGHT COURT (ELM BLOCK)', map: 'westcourt', at: 'frommain', req: { flag: 'wc_seen' } });
})(typeof window !== 'undefined' ? window : globalThis);
