// ============================================================================
// THE RABBIT HOLE: the next levels. Four places from the long list are now open, each
// gated by an item (never by the story), so you can find them in any order:
//   - THE BLACKOUT ARCHIVES under City Hall (dungeon; the WAVE 9 camera wakes the door)
//   - THE LODGE OF THE LEVEL (no fights; a lever puzzle; show the trowel to get noticed)
//   - NOT A BUNKER in Avalon Woods (short dungeon; pry the hatch with the crowbar)
//   - CHAPTER 2: THE DEAD MALL, the Galleria (dungeon; pry the boards; mannequins that
//     only move when you look away; Mr. Galleria)
// Everything is fiction. The Great Blackout of 1999 is made up, and nobody was hurt in it.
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
  const Dr = (id, kind, x, y, o) => Object.assign({ k: 'door', id, kind, x, y, tw: 1, th: 1 }, o);
  const Ch = (id, x, y, give, o) => Object.assign({ k: 'chest', id, x, y, give }, o);
  const Se = (id, group, x, y) => ({ k: 'sensor', id, group, x, y });
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);

  Object.assign(D.props, {
    lever: { w: 4, h: 3 }, arcade: { w: 6, h: 5 }, fountain: { w: 22, h: 14 }, biglevel: { w: 18, h: 5 }, mannequin2: { w: 4, h: 4 }, clock: { w: 6 },
  });

  // ------------------------------------------------------------------ the overworld: four new ways in
  A.paint.push(['D', 116, 8, 116, 8], ['D', 103, 44, 103, 44]);
  const find = id => A.objs.find(o => o.id === id);
  find('hallguard').x = 113.5;
  find('mallspot').x = 53.4;
  const hatch = A.objs.find(o => o.kind === 'hatch'); delete hatch.read;
  A.objs.push(
    X('halldoor', 116, 8, 'archives', 'door', { needs: { item: 'camera' }, deny: 'hallsensor' }), S('halldoor', 116, 9.25, 'down'),
    X('lodgedoor', 103, 44, 'lodge', 'door', { needs: { flag: 'lodge_noticed' }, deny: 'lodgeclosed' }), S('lodgedoor', 103, 45.2, 'down'),
    { k: 'weak', id: 'mallboards', kind: 'boards', x: 55, y: 8, tw: 1, th: 1, floor: 'D', set: 'mall_open' },
    X('malldoor', 55, 8, 'mall', 'door', { show: { flag: 'mall_open' } }), S('malldoor', 55, 9.25, 'down'),
    { k: 'exit', id: 'bunkerhatch', kind: 'hatch', x: 42, y: 89, walk: false, to: 'bunker', at: 'hatch', needs: { item: 'crowbar' }, deny: 'bunkerlocked', label: 'OPEN' }, S('bunkerhatch', 42, 91, 'down'),
  );
  D.places.push(
    { id: 'cityhall', name: 'CITY HALL', map: 'avalon', at: 'halldoor', req: { flag: 'arch_in' } },
    { id: 'lodge', name: 'THE LODGE OF THE LEVEL', map: 'avalon', at: 'lodgedoor', req: { flag: 'lodge_in' } },
    { id: 'bunker', name: 'NOT A BUNKER (AVALON WOODS)', map: 'avalon', at: 'bunkerhatch', req: { flag: 'bunker_in' } },
    { id: 'galleria', name: 'THE GALLERIA', map: 'avalon', at: 'malldoor', req: { flag: 'mall_open' } },
  );

  // ------------------------------------------------------------------ THE BLACKOUT ARCHIVES (under City Hall)
  const archives = {
    name: 'THE BLACKOUT ARCHIVES', size: [40, 23], theme: 'archive', wallH: 10, dark: 0.6, music: 'dungeon',
    paint: [
      ['fill', '#'],
      ['n', 1, 1, 11, 9], ['t', 13, 1, 26, 9], ['c', 28, 1, 38, 9], ['m', 28, 12, 38, 21], ['s', 13, 12, 26, 21],
      ['n', 12, 4, 12, 5], ['t', 27, 4, 27, 5], ['c', 33, 10, 34, 11], ['s', 27, 16, 27, 17], ['n', 6, 10, 6, 10],
    ],
    rooms: [
      { id: 'astairs', x0: 1, y0: 1, x1: 11, y1: 9, name: 'BASEMENT STAIRS', dark: 0.6, check: 'door' },
      { id: 'records', x0: 13, y0: 1, x1: 26, y1: 9, name: 'HALL OF RECORDS', dark: 0.5, clear: 'arc_rec_clear' },
      { id: 'film', x0: 28, y0: 1, x1: 38, y1: 9, name: 'MICROFILM ROOM', dark: 0.92, needLight: true, check: 'film' },
      { id: 'vault', x0: 28, y0: 12, x1: 38, y1: 21, name: 'TAPE VAULT', dark: 0.7, clear: 'arc_vault_clear' },
      { id: 'switch', x0: 13, y0: 12, x1: 26, y1: 21, name: 'THE SWITCHBOARD', dark: 0.55 },
    ],
    objs: [
      S('door', 6, 9.1, 'up'), X('out', 6, 10, 'avalon', 'halldoor'), S('film', 29.2, 4.5, 'right'), Z('arcz', 1, 1, 11, 9, { set: 'arch_in' }),
      // the stairs: every clock stopped at 9:41
      W('clock', 3, 0, { read: 'arc_clock' }), W('clock', 9, 0, { read: 'arc_clock2' }), P('desk2', 5, 3, { read: 'arc_desk' }), P('plant', 1.5, 1.5),
      E('rat', 3.5, 6.5), E('rat', 9.5, 7.5), L(6, 5, 30, '#ffe0a0', { flicker: 1 }),
      // the hall of records: quiet it down and the key turns up
      P('cabinet', 14.5, 1.5, { read: 'arc_cab1' }), P('cabinet', 17, 1.5), P('cabinet', 22, 1.5, { read: 'arc_cab2' }), P('cabinet', 24.5, 1.5),
      P('readtable', 19.5, 6.6, { read: 'arc_table' }), E('suit', 16, 5), E('suit', 23.5, 6), E('rat', 19.5, 8.6),
      Ch('arckeychest', 19.5, 3.4, 'key', { appear: { flag: 'arc_rec_clear' }, card: true }), Dr('filmdoor', 'lock', 27, 4, { th: 2, look: 'cardlock' }), L(19.5, 5, 40, '#fff0c8'),
      // the microfilm room (dark): the switchboard log, and two sensors that open the way down
      P('microfiche', 30.5, 1.5, { id: 'switchlog', act: 'switchlog' }), P('microfiche', 36, 1.5, { read: 'arc_fiche2' }),
      Se('fs1', 'film', 29, 8.4), Se('fs2', 'film', 37.6, 8.4), E('tvhead', 31, 5.5), E('tvhead', 36, 6),
      Dr('filmgate', 'gate2', 33, 10, { tw: 2, th: 2, when: { flag: 'film_open' } }), L(30.5, 2.6, 14, '#9fe0b0'),
      // the tape vault
      P('tapeshelf', 30.5, 13.6), P('tapeshelf', 36, 13.6), P('tapeshelf', 30.5, 20.2), P('tapeshelf', 36, 20.2),
      E('guard', 33.5, 15.5), E('rat', 29, 17), E('rat', 37.5, 17.5), E('tvhead', 33.5, 19.5),
      Ch('vaultheart', 33.5, 17.4, 'heartc', { big: true, appear: { flag: 'arc_vault_clear' } }), Dr('switchdoor', 'shutter', 27, 16, { th: 2, trap: 'switch' }), L(33.5, 17, 34, '#ffd890', { flicker: 1 }),
      // the switchboard: the Night Shift never clocked out
      P('panel', 17.5, 12.0, { read: 'arc_switch1' }), P('panel', 22, 12.0, { read: 'arc_switch2' }), P('server', 13.6, 20.6), P('server', 25.4, 20.6),
      E('nightshift', 19.5, 16, { id: 'nightshift', dead: 'nightshift_dead' }),
      Ch('tapechest', 19.5, 19, 'tape41', { big: true, appear: { flag: 'nightshift_dead' } }),
      W('ladder', 14, 11, { k: 'exit', id: 'archladder', walk: false, to: 'avalon', at: 'halldoor', label: 'CLIMB', show: { flag: 'nightshift_dead' } }),
      L(19.5, 16, 50, '#ffd890'),
    ],
  };

  // ------------------------------------------------------------------ THE LODGE OF THE LEVEL (no fights)
  const lodge = {
    name: 'THE LODGE OF THE LEVEL', size: [30, 20], theme: 'lodge', wallH: 11, dark: 0.35, dayDark: 0.3, music: 'library', peaceful: true,
    paint: [['fill', '#'], ['w', 8, 1, 21, 7], ['k', 1, 9, 28, 18], ['w', 14, 8, 15, 8], ['k', 14, 19, 14, 19]],
    rooms: [
      { id: 'lhall', x0: 1, y0: 9, x1: 28, y1: 18, name: 'THE HALL OF THE LEVEL', dark: 0.35, check: 'door' },
      { id: 'sanctum', x0: 8, y0: 1, x1: 21, y1: 7, name: 'THE SANCTUM', dark: 0.45 },
    ],
    objs: [
      S('door', 14, 18.1, 'up'), X('out', 14, 19, 'avalon', 'lodgedoor'), Z('lodgez', 1, 9, 28, 18, { set: 'lodge_in' }),
      P('pillar', 4, 11), P('pillar', 25, 11), P('pillar', 4, 16.4), P('pillar', 25, 16.4),
      W('plaque2', 6, 8, { read: 'lodge_plaque1' }), W('plaque2', 23, 8, { read: 'lodge_plaque2' }), W('portrait', 10.5, 8, { read: 'lodge_portrait' }), W('banner', 18.5, 8, { read: 'lodge_banner' }),
      P('lever', 9, 13, { id: 'lever_square', act: 'lever_square' }), P('lever', 14.5, 13, { id: 'lever_plumb', act: 'lever_plumb' }), P('lever', 20, 13, { id: 'lever_level', act: 'lever_level' }),
      N('leveler', 'leveler', 24, 13.6, { face: 'left' }), P('pew', 7, 17.2), P('pew', 22, 17.2), P('bookshelf', 2, 9.4, { read: 'lodge_minutes' }),
      Dr('sanctumgate', 'shutter', 14, 8, { tw: 2, when: { flag: 'lodge_solved' } }),
      P('biglevel', 14.5, 2.6, { read: 'grand_level' }), Ch('compasschest', 14.5, 5, 'compass', { big: true }),
      P('bookshelf', 9, 1.4, { read: 'lodge_minutes2' }), P('bookshelf', 20, 1.4, { read: 'lodge_ledger' }),
      L(14.5, 4, 40, '#ffe0a0'), L(14.5, 13, 60, '#ffd8a0'), L(4, 11, 16, '#ffc070', { flicker: 1 }), L(25, 11, 16, '#ffc070', { flicker: 1 }),
    ],
  };

  // ------------------------------------------------------------------ NOT A BUNKER (Avalon Woods)
  const bunker = {
    name: 'NOT A BUNKER', size: [30, 14], theme: 'bunker', wallH: 9, dark: 0.65, music: 'tense',
    paint: [['fill', '#'], ['n', 1, 1, 8, 12], ['m', 10, 1, 19, 12], ['n', 21, 1, 28, 12], ['n', 9, 6, 9, 7], ['m', 20, 6, 20, 7]],
    rooms: [
      { id: 'bentry', x0: 1, y0: 1, x1: 8, y1: 12, name: 'NOT A BUNKER', dark: 0.6, check: 'hatch' },
      { id: 'pantry', x0: 10, y0: 1, x1: 19, y1: 12, name: 'THE PANTRY', dark: 0.7 },
      { id: 'radioroom', x0: 21, y0: 1, x1: 28, y1: 12, name: 'THE RADIO ROOM', dark: 0.75, clear: 'bunker_clear' },
    ],
    objs: [
      S('hatch', 4.5, 1.8, 'down'), W('ladder', 4, 0, { k: 'exit', id: 'bunkerladder', walk: false, to: 'avalon', at: 'bunkerhatch', label: 'CLIMB' }), Z('bunkerz', 1, 1, 8, 12, { set: 'bunker_in' }),
      W('notice', 7, 0, { read: 'bunker_rules' }), P('cot', 2, 9.6), P('crate', 7.5, 11.5), E('rat', 5, 7), E('rat', 3, 11.5), L(4.5, 3, 20, '#ffe0a0'),
      P('storeshelf', 11.5, 2, { read: 'bunker_beans' }), P('storeshelf', 15, 2), P('storeshelf', 18.5, 2, { read: 'bunker_beans2' }), P('storeshelf', 11.5, 10.6), P('storeshelf', 18.5, 10.6),
      E('rat', 13, 6), E('rat', 17, 6.5), E('rat', 15, 11.4), E('tvhead', 15, 4.5), L(15, 6, 30, '#fff0c8', { flicker: 1 }),
      P('radio', 26.5, 1.6, { id: 'gordoradio', act: 'gordoradio' }), P('desk2', 23.5, 2.2, { read: 'bunker_desk' }), P('box', 27, 11.2, { id: 'footlocker', act: 'footlocker' }),
      E('tvhead', 24, 6), E('tvhead', 27, 8), E('rat', 22.5, 9), Ch('bunkerchest', 23, 10.6, 'heartc', { big: true, appear: { flag: 'bunker_clear' } }),
      L(26.5, 3, 20, '#9dff7a', { pulse: 1 }),
    ],
  };

  // ------------------------------------------------------------------ CHAPTER 2: THE DEAD MALL (the Galleria)
  const mall = {
    name: 'THE AVALON GALLERIA', size: [44, 32], theme: 'mall', wallH: 11, dark: 0.55, music: 'dungeon',
    paint: [
      ['fill', '#'],
      ['P', 14, 22, 29, 30], ['t', 14, 11, 29, 20], ['c', 1, 11, 12, 20], ['w', 31, 11, 42, 20], ['n', 31, 22, 42, 30], ['k', 14, 1, 29, 9],
      ['P', 21, 21, 22, 21], ['c', 13, 15, 13, 16], ['w', 30, 15, 30, 16], ['n', 36, 21, 37, 21], ['k', 21, 10, 22, 10], ['P', 21, 31, 22, 31],
    ],
    rooms: [
      { id: 'court', x0: 14, y0: 22, x1: 29, y1: 30, name: 'GRAND COURT', dark: 0.5, check: 'door' },
      { id: 'food', x0: 14, y0: 11, x1: 29, y1: 20, name: 'FOOD COURT', dark: 0.55, check: 'food' },
      { id: 'arcade', x0: 1, y0: 11, x1: 12, y1: 20, name: 'FUN ZONE ARCADE', dark: 0.9, needLight: true },
      { id: 'dept', x0: 31, y0: 11, x1: 42, y1: 20, name: 'DEPARTMENT STORE', dark: 0.72 },
      { id: 'security', x0: 31, y0: 22, x1: 42, y1: 30, name: 'MALL SECURITY', dark: 0.6 },
      { id: 'stage', x0: 14, y0: 1, x1: 29, y1: 9, name: 'CENTER STAGE', dark: 0.45 },
    ],
    objs: [
      S('door', 21.5, 30.1, 'up'), X('out', 21, 31, 'avalon', 'malldoor', { tw: 2 }), S('food', 21.5, 19.2, 'up'), Z('mallin', 14, 22, 29, 30, { set: 'mall_in' }),
      // grand court: a dry fountain, and two shoppers who never left
      P('fountain', 21.5, 26, { read: 'mall_fountain' }), P('sign', 16.5, 29.4, { read: 'mall_directory' }), P('bench', 26.5, 29.4), P('plant', 14.6, 22.6), P('plant', 28.6, 22.6),
      W('banner', 17, 21, { read: 'mall_banner' }), E('mannequin', 16.5, 24.5), E('mannequin', 26.5, 24.5), L(21.5, 26, 44, '#c8d8ff', { flicker: 1 }),
      // food court
      P('stall', 16, 12.2, { read: 'mall_menu1' }), P('stall', 27, 12.2, { read: 'mall_menu2' }), P('table2', 18, 16), P('table2', 25, 16), P('table2', 18, 19), P('table2', 25, 19),
      E('rat', 17, 14), E('rat', 26, 18), E('mannequin', 21.5, 15.5),
      Dr('stagedoor', 'shutter', 21, 10, { tw: 2, when: { flag: 'mall_power' }, trap: 'stage' }), Dr('deptdoor', 'lock', 30, 15, { th: 2, look: 'cardlock' }), L(21.5, 15, 50, '#fff0c8', { flicker: 1 }),
      // the arcade (dark): the key
      P('arcade', 2.5, 12, { read: 'mall_arcade1' }), P('arcade', 5.5, 12), P('arcade', 8.5, 12, { read: 'mall_arcade2' }), P('arcade', 11.4, 12),
      Ch('mallkeychest', 3, 18.6, 'key', { card: true }), E('tvhead', 5, 16), E('tvhead', 10, 18), E('rat', 7.5, 19.5),
      L(2.5, 13.4, 10, '#ff5ac8', { pulse: 1 }), L(8.5, 13.4, 10, '#5ae0ff', { pulse: 1 }),
      // the department store: they are everywhere
      P('rack', 33.5, 12.6), P('rack', 40, 12.6), P('rack', 33.5, 19.2), P('rack', 40, 19.2), P('mannequin2', 41.4, 16, { read: 'mall_display' }),
      E('mannequin', 34, 15), E('mannequin', 39, 15.5), E('mannequin', 36.5, 18), E('mannequin', 32, 19.4),
      // mall security: the main power
      P('monitor', 33, 22.4, { read: 'mall_cctv' }), P('desk', 37.5, 24.6, { read: 'mall_logbook' }), P('panel', 40.5, 22.0, { id: 'mallpanel', act: 'mallpower' }),
      E('guard', 33.5, 27.5), E('guard', 40, 28.5), L(37, 26, 36, '#9fb8ff', { flicker: 1 }),
      // center stage: Mr. Galleria, and what he stands on
      E('galleria', 21.5, 5, { id: 'galleria', dead: 'galleria_dead' }), P('core', 21.5, 2.4, { id: 'mallcore', act: 'mallcore' }),
      Ch('mallheart', 17, 5, 'heartc', { big: true, appear: { flag: 'galleria_dead' } }), P('studiolight', 15, 1.4), P('studiolight', 28, 1.4),
      L(21.5, 4, 56, '#ff7ac8', { pulse: 1 }),
    ],
  };
  Object.assign(D.maps, { archives, lodge, bunker, mall });

  // ------------------------------------------------------------------ items, evidence, theories
  Object.assign(D.items, {
    tape41: { name: 'TAPE 41', desc: 'A reel from the City Hall switchboard, labeled QUIET HOUR. It is also evidence.', onGet: { clue: 'tape41' } },
    compass: { name: 'LODGE COMPASS', desc: 'It never points north. A little arrow at your feet points at whatever this place is still hiding.' },
  });
  Object.assign(D.clues, {
    switch_log: { kind: 'doc', title: 'SWITCHBOARD LOG, OCT 9 1999', text: '21:38 TEST AUTHORIZED. 21:41 FULL POWER. 21:41 CITY DARK. 03:12 RESTORED. Margin note: "Tell them it was a squirrel."', img: 'log' },
    tape41: { kind: 'tape', title: 'TAPE 41: QUIET HOUR', text: 'A calm voice: "If the HUM can hold the whole city for six hours, it can hold it for good." Then static, for exactly six hours.', img: 'tape' },
    gordo_radio: { kind: 'file', title: 'THE NUMBERS ON THE RADIO', text: 'Gordo\'s radio is still tuned to a voice reading numbers. They are times. They are the ferry timetable. The ferry that "doesn\'t run".', img: 'wave' },
    gordo_note: { kind: 'doc', title: 'GORDO\'S LAST NOTE', text: '"Went to the islands. The ferry runs at 3:33 if you know who to ask. Took the beans. Leave the light on."', img: 'notes' },
    relay_core: { kind: 'file', title: 'THE GALLERIA RELAY', text: 'Under the stage: a transmitter core like the one at WAVE 9, still playing the mall jingle at a pitch only pigeons and teenagers can hear.', img: 'wave' },
  });
  Object.assign(D.hyps, {
    h_blackout: { a: 'tape41', b: 'switch_log', title: 'THE BLACKOUT WAS A TEST', text: 'At 9:41 PM on October 9, 1999, someone ran the HUM at full power from under City Hall. The city went dark for six hours. Nobody was hurt. Nobody was told.', do: { set: 'blackout_solved', obs: 4 } },
    h_mall: { a: 'relay_core', b: 'mall_flyer', title: 'THE MALL NEVER CLOSED', text: '"COMING SOON: EVERYTHING." The Galleria relay has broadcast since the day the mall shut. Whatever is coming has been coming for a long time.', do: { set: 'chapter2_done', obs: 4 } },
    h_islands: { a: 'gordo_radio', b: 'gordo_note', title: 'THE FERRY STILL RUNS', text: 'Gordo took a ferry that officially stopped in 1999. The numbers on his radio are its timetable. Somebody out on the islands is still expecting passengers.', do: { set: 'know_islands', obs: 3 } },
  });

  // ------------------------------------------------------------------ people, levers, switches
  Object.assign(D.scripts, {
    hallsensor: [{ say: ['The door to the basement stairs has a sensor over it, blinking red.', 'A label: "ARCHIVE ACCESS. FLASH TO WAKE." It would take a very bright flash.'] }],
    lodgeclosed: [{ say: ['MEMBERS ONLY. The door has no handle on this side.', 'The doorkeeper watches you the way a spirit level watches its bubble. Members are not voted in. They get noticed. Ask him.'] }],
    bunkerlocked: [{ say: ['A steel hatch, stenciled "NOT A BUNKER".', 'It is rusted shut. A crowbar might change its mind.'] }],
    switchlog: [
      { if: { noClue: 'switch_log' }, say: ['A reel is still threaded in the reader: the City Hall switchboard log, October 9, 1999.', '21:38 TEST AUTHORIZED. 21:41 FULL POWER. 21:41 CITY DARK.', 'In the margin, in pencil: "Tell them it was a squirrel."'], do: { clue: 'switch_log' } },
      { say: ['"Tell them it was a squirrel." The squirrel has never been identified.'] },
    ],
    gordoradio: [
      { if: { noClue: 'gordo_radio' }, say: ['The radio is warm. A flat voice reads numbers: "Zero three three three. Zero six one five. Zero three three three."', 'They are times. Somebody is reading out a timetable.'], do: { clue: 'gordo_radio' } },
      { say: ['"...zero three three three..." The voice never gets tired.'] },
    ],
    footlocker: [
      { if: { noClue: 'gordo_note' }, say: ['A footlocker. Inside: forty cans of beans, a tide chart, and a note.', '"Went to the islands. The ferry runs at 3:33 if you know who to ask. Took the beans. Leave the light on. -G"'], do: { clue: 'gordo_note' } },
      { say: ['Forty cans of beans. Gordo took the good beans.'] },
    ],
    mallpower: [
      { if: { flag: 'mall_power' }, say: ['MAIN POWER: ON. The mall jingle plays somewhere above, a little too slow.'] },
      { say: ['A big switch: MAIN POWER. You pull it.', '*KA-CHUNK* The fluorescent lights stutter on, one aisle at a time. Somewhere above the food court, a stage lights up.', 'The mall jingle starts playing. It is slower than you remember.'], do: { set: 'mall_power' } },
    ],
    mallcore: [
      { if: { not: 'galleria_dead' }, say: ['A transmitter core, humming behind the stage. Something very large is standing on its cable.'] },
      { if: { noClue: 'relay_core' }, say: ['A transmitter core like the one at WAVE 9, still broadcasting. Under the hum: the mall jingle, slowed to a crawl.', 'You pull the plug. The jingle stops. Every pigeon in New Avalon looks up at once.'], do: { clue: 'relay_core', set: 'mall_quiet' } },
      { say: ['Unplugged. For now.'] },
    ],
    leveler: [
      { if: { flag: 'lodge_solved' }, who: 'GRAND LEVELER', say: ['Level, at last. Two hundred years of meetings, and a stranger with a trowel does it in an afternoon.', 'Take the compass from the sanctum. It does not point north. North has never once needed finding.'] },
      { who: 'GRAND LEVELER', once: 'met_leveler', say: ['Welcome, Noticed One. We are the Lodge of the Level. We are a secret society.', '@YOU: What is the secret?', '@GRAND LEVELER: Shelves. Mostly shelves. Making them level. The world is crooked, child, and we are very tired.'] },
      { who: 'GRAND LEVELER', say: ['The plaques give the order. The plumb hangs before the level lies, and the square stands last.'] },
    ],
    lever_plumb: [
      { if: { flag: 'lodge_solved' }, say: ['The lever is locked in place. Perfectly plumb.'] },
      { say: ['*CLUNK* A weight drops somewhere under the floor. The hall feels... plumb.'], do: { set: 'lv1', unset: ['lv2', 'lv3'] } },
    ],
    lever_level: [
      { if: { flag: 'lodge_solved' }, say: ['The lever is locked in place. Perfectly level.'] },
      { if: { flag: 'lv1' }, say: ['*CLUNK* Somewhere, a bubble finds the middle of its glass.'], do: { set: 'lv2' } },
      { say: ['*CLONK* The floor tilts half a degree, then tilts back. Wrong order.'], do: { unset: ['lv1', 'lv2', 'lv3'] } },
    ],
    lever_square: [
      { if: { flag: 'lodge_solved' }, say: ['The lever is locked in place. Perfectly square.'] },
      { if: { flag: ['lv1', 'lv2'] }, say: ['*CLUNK* *CLUNK* *GRIND* The sanctum gate slides up into the ceiling.', 'Everything in the hall is, for the first time in two hundred years, level.'], do: { set: ['lv3', 'lodge_solved'] } },
      { say: ['*CLONK* The floor tilts the wrong way. Every pew creaks. Wrong order.'], do: { unset: ['lv1', 'lv2', 'lv3'] } },
    ],
  });
  D.scripts.lodgekeeper.splice(1, 0, { if: { flag: 'lodge_noticed' }, who: 'DOORKEEPER', say: ['The door is open to you, Noticed One. Wipe your feet. Level them first.'] });
  D.scripts.hallguard.unshift({ if: { item: 'camera', not: 'arch_in' }, who: 'GUARD', say: ['City Hall is closed. Since the Blackout.', '...Is that a camera? The basement door has a light sensor. Nobody has had a flash that bright since 1999.', 'I did not tell you that. I am on break.'] });
  Object.assign(D.text, { galleria: ['DON\'T LOOK AWAY', 'EVERYTHING MUST GO', 'WE NEVER CLOSED', 'SMILE!', 'ATTENTION SHOPPERS'] });

  // ------------------------------------------------------------------ the quests (the TASKS list follows these)
  D.quests.push(
    { id: 'blackout', title: 'THE GREAT BLACKOUT', req: { any: [{ flag: 'know_blackout' }, { item: 'camera' }, { flag: 'arch_in' }] }, steps: [
      { text: 'City Hall has been shut since the Blackout of 1999. Get into its basement.', done: { flag: 'arch_in' }, hint: 'The sensor over the City Hall door wants a bright flash. The camera from WAVE 9 would do it.' },
      { text: 'Search the records for what happened on October 9, 1999.', done: { clue: 'switch_log' }, hint: 'The microfilm room is behind a locked door. A key turns up once the hall of records goes quiet. Bring a light.' },
      { text: 'Get past whoever is still guarding the switchboard.', done: { flag: 'nightshift_dead' }, hint: 'Flash both sensors in the microfilm room to open the way down. The Night Shift calls rats when he is hurt.' },
      { text: 'Take the tape from the switchboard.', done: { clue: 'tape41' }, hint: 'A big chest appears where the Night Shift stood.' },
      { text: 'Connect what you found on your evidence board.', done: { hyp: 'h_blackout' }, hint: 'Tape 41 and the switchboard log.' },
    ] },
    { id: 'mall', title: 'CHAPTER 2: THE DEAD MALL', req: { any: [{ hyp: 'h_relay' }, { flag: 'mall_open' }, { flag: 'seen_mall' }] }, steps: [
      { text: 'Get into the boarded-up Avalon Galleria.', done: { flag: 'mall_open' }, hint: 'The boards on the Galleria door would come off with a crowbar. There is one hidden behind the library shelves.' },
      { text: 'Turn the mall\'s power back on.', done: { flag: 'mall_power' }, hint: 'Mall security is behind the department store. Its door needs a key from the arcade (bring a light).' },
      { text: 'Get past Mr. Galleria.', done: { flag: 'galleria_dead' }, hint: 'It is hard plastic while you look at it. Turn your back and charge a spin, hit it in the dark, or flash it.' },
      { text: 'Find what is broadcasting under the stage.', done: { clue: 'relay_core' }, hint: 'Behind where Mr. Galleria stood.' },
      { text: 'Connect it on your evidence board.', done: { hyp: 'h_mall' }, hint: 'The relay core and the "COMING SOON" flyer.' },
    ] },
    { id: 'lodge', side: true, title: 'THE LODGE OF THE LEVEL', req: { any: [{ flag: 'met_lodge' }, { flag: 'trowel_seen' }, { item: 'trowel' }] }, steps: [
      { text: 'Get noticed by the Lodge.', done: { flag: 'lodge_noticed' }, hint: 'The Lodge lost a ceremonial trowel. It is in a chest in the hidden grove in Avalon Woods, north of the NOT A BUNKER hatch: push the loose bush. Show it to the doorkeeper.' },
      { text: 'Step inside the Lodge.', done: { flag: 'lodge_in' }, hint: 'The Lodge door is next to the doorkeeper, in Old Town.' },
      { text: 'Open the sanctum.', done: { flag: 'lodge_solved' }, hint: 'Read both plaques. Plumb first, then level, then square.' },
      { text: 'Take what the sanctum keeps.', done: { item: 'compass' }, hint: 'The big chest past the gate.' },
    ] },
    { id: 'bunker', side: true, title: 'NOT A BUNKER', req: { any: [{ flag: 'bunker_in' }, { flag: 'read_bunker' }, { item: 'crowbar' }] }, steps: [
      { text: 'Open the hatch in Avalon Woods that says NOT A BUNKER.', done: { flag: 'bunker_in' }, hint: 'Deep in the woods, south of the visitor center. A crowbar opens it.' },
      { text: 'Find out where the man who lived there went.', done: { clue: 'gordo_note' }, hint: 'Listen to the radio. Check the footlocker.' },
      { text: 'Work out where Gordo went.', done: { hyp: 'h_islands' }, hint: 'The radio numbers and Gordo\'s note, on the board.' },
    ] },
  );

  // ------------------------------------------------------------------ the Burrow
  D.forum.threads.push(
    { id: 'mannequins', board: 'cn', no: 4417702, req: { flag: 'seen_mall' }, title: 'the galleria mannequins MOVE',
      op: { text: 'went in through the back of the galleria for a dare. the mannequins only move when you are not looking at them. i turned to run and one was RIGHT behind me' },
      posts: [{ text: 'classic. they can\'t take a hit while you stare at them though, they\'re just plastic. the trick is to let them come' }, { text: 'turn your back, charge a spin, release. thank me later' }, { text: 'the big one on the stage gets mad when the lights go out. bring a camera' }] },
    { id: 'notbunker', board: 'lc', no: 4417421, onRead: { set: 'read_bunker' }, title: 'the NOT A BUNKER hatch in avalon woods',
      op: { text: 'there is a steel hatch in the woods that says NOT A BUNKER. a guy named gordo lived down there in the 2000s. hasn\'t been seen in years' },
      posts: [{ text: 'gordo sold me beans once. very serious about beans' }, { text: 'hatch is rusted shut. you\'d need a crowbar' }, { text: 'he talked about "the islands" a lot. there are no islands. stop asking about the islands' }] },
    { id: 'nightshift', board: 'cn', no: 4417711, req: { flag: 'arch_in' }, title: 'city hall still pays a night guard. for a closed building.',
      op: { text: 'checked the city budget. "NIGHT SHIFT, ARCHIVES: 1 FTE" every year since 1999. nobody has ever seen him come or go' },
      posts: [{ text: 'he doesn\'t come or go. that\'s the point' }, { text: 'my uncle worked there in 99. he says the basement switchboard was "the loudest quiet he ever heard"' }] },
  );

  // ------------------------------------------------------------------ the texts
  Object.assign(D.reads, {
    arc_clock: { style: 'plaque', title: 'A WALL CLOCK', pages: ['Stopped at 9:41.', 'Someone has dusted it recently. The time has not changed.'] },
    arc_clock2: { style: 'plaque', title: 'ANOTHER CLOCK', pages: ['Also 9:41. Every clock down here says 9:41.', 'A sticky note: "DO NOT RESET. ORDERS."'] },
    arc_desk: { style: 'paper', title: 'SIGN-IN SHEET', pages: ['VISITORS, OCTOBER 9, 1999.', 'Nine names, all signed in. Not one signed out.', 'Then, in 2003, in neat handwriting: "NIGHT SHIFT. STILL HERE."'] },
    arc_cab1: { style: 'paper', title: 'FILING CABINET: "B"', pages: ['BIRDS (PIGEON SURVEY, 1971-1999). BLACKOUT (SEE: SQUIRREL). BLACKOUT, REAL (SEE: SWITCHBOARD).', 'The BLACKOUT, REAL folder is empty except for a coffee ring.'] },
    arc_cab2: { style: 'paper', title: 'FILING CABINET: "Q"', pages: ['QUIET HOUR, PROJECT. Tapes 1-40: "routine tests". Tape 41: "see switchboard".', 'Stamped across everything: NOT FOR THE NEWSPAPERS.'] },
    arc_table: { style: 'paper', title: 'A CITY MEMO, 1999', pages: ['"Re: last night. The official cause of the outage is a squirrel at the Elm St substation."', '"Please do not ask which squirrel. The squirrel is a matter of public record. The record is sealed."'] },
    arc_fiche2: { style: 'screen', title: 'MICROFILM: AVALON HERALD, OCT 10 1999', pages: ['"CITY GOES DARK FOR SIX HOURS; SQUIRREL BLAMED"', '"Residents reported a deep humming sound just before the outage. City officials called this \'normal humming\'."'] },
    arc_switch1: { style: 'screen', title: 'SWITCHBOARD', pages: ['Hundreds of cables, all plugged into one socket marked "QH".', 'You do not unplug anything. You have seen movies.'] },
    arc_switch2: { style: 'screen', title: 'THE NIGHT SHIFT\'S LOGBOOK', pages: ['Every night since 1999, the same entry: "ALL QUIET."', 'Except one, last month: "SOMEONE ASKED ABOUT THE TAPES. TOLD HIM IT WAS A SQUIRREL."'] },
    lodge_plaque1: { style: 'plaque', title: 'THE FIRST PLAQUE', pages: ['"BEFORE ALL THINGS LIE LEVEL, THE PLUMB MUST HANG TRUE."', 'Someone has polished this plaque so often the letters are soft.'] },
    lodge_plaque2: { style: 'plaque', title: 'THE SECOND PLAQUE', pages: ['"THE LEVEL LIES, THE SQUARE STANDS, AND ONLY THEN IS THE WORK DONE."', 'Below, smaller: "Please do not lean on the plaque. It is level."'] },
    lodge_portrait: { style: 'plaque', title: 'A PORTRAIT', pages: ['EZEKIEL PLUMB, FOUNDER, 1802. He is holding a spirit level and looking at it instead of the painter.', 'The frame is crooked. Someone has added a sticky note: "WE KNOW."'] },
    lodge_banner: { style: 'poster', title: 'A BANNER', pages: ['THE LODGE OF THE LEVEL. EST. 1802.', '"BAKE SALE THURSDAYS. EVERYONE WELCOME. NO, REALLY."'] },
    lodge_minutes: { style: 'book', title: 'MINUTES OF THE LODGE, VOL. 212', pages: ['"Motion to replace the coffee machine. Tabled."', '"Motion to discuss the statue in the plaza, which leans two degrees to the left. Tabled. (Year 189 of discussion.)"', '"Motion to adjourn. Carried, after a 40-minute debate on whether the door was level."'] },
    lodge_minutes2: { style: 'book', title: 'THE SECRET RITES', pages: ['Rite the First: bring a level to every party.', 'Rite the Second: never tell anyone their shelf is crooked. Simply return, at night, and fix it.', 'Rite the Third: Thursday is bake sale.'] },
    lodge_ledger: { style: 'book', title: 'LEDGER OF THINGS LEVELED', pages: ['1802: the founder\'s table. 1888: the library shelves. 1999: "all of Old Town, in the dark, during the outage. Best night we ever had."', 'Last entry: "Somebody found the trowel. Notice them."'] },
    grand_level: { style: 'plaque', title: 'THE GRAND LEVEL', pages: ['A spirit level as long as a canoe. The bubble sits exactly in the middle.', 'An engraving along the side: "IT WAS NEVER ABOUT POWER. IT WAS ABOUT SHELVES."'] },
    bunker_rules: { style: 'notice', title: 'HOUSE RULES', pages: ['1. THIS IS NOT A BUNKER.', '2. IF ASKED, THIS IS A ROOT CELLAR.', '3. BEANS ARE FOR EMERGENCIES. EVERYTHING IS AN EMERGENCY.'] },
    bunker_beans: { style: 'paper', title: 'A SHELF OF BEANS', pages: ['Cans of beans, labeled by year: 1999, 1999, 1999, 1999.', 'A note taped to the shelf: "Y2K WAS A DRESS REHEARSAL."'] },
    bunker_beans2: { style: 'paper', title: 'MORE BEANS', pages: ['The good beans are gone. Only the lima beans remain.', 'Even in the apocalypse, nobody wants the lima beans.'] },
    bunker_desk: { style: 'paper', title: 'GORDO\'S DESK', pages: ['A map of the coast with three small islands drawn in pencil. The islands are not on any other map.', 'Circled: the old ferry pier. Underneath: "3:33. ASK FOR MARGO."'] },
    mall_fountain: { style: 'plaque', title: 'THE WISHING FOUNTAIN', pages: ['Dry since 1999. The bottom is still covered in coins.', 'All the coins face heads up. Every single one.'] },
    mall_directory: { style: 'sign', title: 'MALL DIRECTORY', pages: ['YOU ARE HERE.', 'Somebody has scratched underneath: "YOU HAVE ALWAYS BEEN HERE."'] },
    mall_banner: { style: 'poster', title: 'A FADED BANNER', pages: ['"MEET MR. GALLERIA! CENTER STAGE, SATURDAYS, 11 AM!"', 'The banner is dated November 1999. The mall closed in October.'] },
    mall_menu1: { style: 'sign', title: 'PRETZEL PLANET', pages: ['SOFT PRETZELS 99¢. PRETZEL BITES 99¢. PRETZEL "MYSTERY" 99¢.', 'The display pretzels are still here. They look exactly the same as in 1999.'] },
    mall_menu2: { style: 'sign', title: 'WOK & ROLL', pages: ['TODAY\'S SPECIAL: TODAY.', 'The "today" has been today since 1999.'] },
    mall_arcade1: { style: 'screen', title: 'A DARK ARCADE CABINET', pages: ['The screen flickers: HIGH SCORES.', '1. YOU  2. YOU  3. YOU. You have never played this machine.'] },
    mall_arcade2: { style: 'screen', title: 'ANOTHER CABINET', pages: ['INSERT COIN TO CONTINUE.', 'It is counting down from 10. It has been counting down from 10 for 25 years.'] },
    mall_display: { style: 'plaque', title: 'A DISPLAY MANNEQUIN', pages: ['A mannequin in a 1999 windbreaker, holding a pager.', 'It has not moved. You are almost sure it has not moved.'] },
    mall_cctv: { style: 'screen', title: 'SECURITY MONITORS', pages: ['CAM 1: GRAND COURT. CAM 2: FOOD COURT. CAM 4: CENTER STAGE.', 'On CAM 4, a very tall figure stands on the stage, facing the camera. When you look away from the screen and back, it is closer to the camera.'] },
    mall_logbook: { style: 'paper', title: 'SECURITY LOGBOOK', pages: ['OCT 9, 1999: "Power out mall-wide 9:41 PM. Mr. Galleria suit left on stage."', 'OCT 10: "Mr. Galleria suit not on stage."', 'OCT 11: "Mr. Galleria suit on stage. Nobody put it back."'] },
  });

  // ------------------------------------------------------------------ THE PYRAMID OF AVALON (Avalon Woods)
  // A replica built in 1924 by the Avalon Pyramid Power Society, a club of eccentrics who believed pyramids
  // sharpen razors, preserve fruit and talk to the stars. Every famous pyramid theory is in here somewhere
  // (aliens, Orion, the Hall of Records, the power plant, Atlantis, the capstone), and the real answer at the
  // bottom is the boring, wonderful one: people built it. (So were the real ones in Egypt, by skilled paid crews.)
  Object.assign(D.props, { sarcophagus: { w: 9, h: 14 }, glyphs: { w: 14 }, stars: { w: 16 } });
  A.paint.push(['y', 2, 71, 16, 90], ['B', 4, 74, 14, 84], ['D', 9, 84, 9, 84], ['d', 16, 82, 17, 83]);
  A.facades.push({ x0: 4, x1: 14, y0: 74, y1: 84, style: 'pyramid', col: [196, 170, 120] });
  A.objs.push(
    X('pyrdoor', 9, 84, 'pyramid', 'door', { needs: { item: 'trowel' }, deny: 'pyrsand' }), S('pyrdoor', 9, 85.2, 'down'),
    P('sign', 12.6, 86.6, { read: 'pyr_sign' }), P('bush', 3.4, 88.6), P('bush', 15, 72.6), Z('pyrz', 2, 71, 16, 90, { set: 'seen_pyramid' }),
  );
  D.places.push({ id: 'pyramid', name: 'THE PYRAMID (AVALON WOODS)', map: 'avalon', at: 'pyrdoor', req: { flag: 'pyr_in' } });

  const pyramid = {
    name: 'THE PYRAMID OF AVALON', size: [44, 46], swimRoute: true, theme: 'pyramid', wallH: 10, dark: 0.7, music: 'dungeon',
    paint: [
      ['fill', '#'],
      ['y', 18, 37, 25, 44], ['y', 14, 26, 29, 35], ['~', 31, 26, 42, 35], ['y', 31, 29, 32, 32], ['y', 38, 26, 42, 26],
      ['t', 31, 15, 42, 24], ['y', 19, 13, 24, 24], ['P', 14, 1, 29, 11],
      ['y', 21, 45, 22, 45], ['y', 21, 36, 22, 36], ['y', 30, 30, 30, 31], ['y', 21, 25, 22, 25], ['P', 21, 12, 22, 12],
    ],
    rooms: [
      { id: 'pentry', x0: 18, y0: 37, x1: 25, y1: 44, name: 'THE ENTRANCE PASSAGE', dark: 0.7, check: 'door' },
      { id: 'orion', x0: 14, y0: 26, x1: 29, y1: 35, name: 'THE HALL OF ORION', dark: 0.75, check: 'orion' },
      { id: 'flood', x0: 31, y0: 26, x1: 42, y1: 35, name: 'THE FLOODED SHAFT', dark: 0.8 },
      { id: 'hall', x0: 31, y0: 15, x1: 42, y1: 24, name: 'THE HALL OF RECORDS', dark: 0.6 },
      { id: 'gallery', x0: 19, y0: 13, x1: 24, y1: 24, name: 'THE GRAND GALLERY', dark: 0.28 },
      { id: 'king', x0: 14, y0: 1, x1: 29, y1: 11, name: 'THE KING\'S CHAMBER', dark: 0.55 },
    ],
    objs: [
      S('door', 21.5, 44.1, 'up'), X('out', 21, 45, 'avalon', 'pyrdoor', { tw: 2 }), S('orion', 21.5, 34.4, 'up'), Z('pyrin', 18, 37, 25, 44, { set: 'pyr_in' }),
      // the entrance passage: scarabs, and the Society's proudest experiment
      W('glyphs', 19, 36, { read: 'pyr_glyph1' }), W('glyphs', 24.5, 36, { read: 'pyr_glyph2' }), P('stand', 24.4, 42.4, { read: 'pyr_razor' }),
      E('scarab', 19.5, 39.5), E('scarab', 24, 39), E('scarab', 23.5, 43), L(18.8, 38.5, 18, '#ffb060', { flicker: 1 }), L(25, 38.5, 18, '#ffb060', { flicker: 1 }),
      // the hall of Orion: three stars, one flash each
      W('stars', 17, 25, { id: 'starmap', act: 'starmap' }), Se('star1', 'orion', 16.6, 31), Se('star2', 'orion', 23.5, 26.6), Se('star3', 'orion', 27.6, 31),
      E('mummy', 17, 33.5), E('mummy', 26.5, 28.5), P('pillar', 14.8, 34.6), P('pillar', 28.6, 34.6),
      Dr('oriongate', 'gate2', 21, 25, { tw: 2, when: { flag: 'orion_open' } }), L(21.5, 30, 40, '#ffc070', { flicker: 1 }),
      // the flooded shaft: swim it. A message in a bottle, and a cracked wall on the far ledge
      W('glyphs', 34, 25, { read: 'pyr_glyph3' }), P('bottle', 36, 31, { read: 'pyr_bottle' }),
      { k: 'weak', id: 'recwall', kind: 'crack', x: 40, y: 25, tw: 1, th: 1, floor: 't', set: 'open_records' }, L(36.5, 30, 30, '#7ec8ff', { flicker: 1 }),
      // the (real) hall of records
      P('bookshelf', 32, 15.4, { read: 'pyr_rec1' }), P('bookshelf', 41, 15.4, { read: 'pyr_rec2' }), P('readtable', 36.5, 18.6, { id: 'receipts', act: 'breadreceipts' }),
      P('stand', 33, 22.4, { read: 'pyr_battery' }), P('stand', 40, 22.4, { read: 'pyr_atlantis' }), L(36.5, 19, 30, '#ffe0a0'),
      // the grand gallery: boulders roll down in three lanes
      { k: 'trap', id: 'boulder1', x: 19.5, y: 13, dir: [0, 1], speed: 44, r: 3.8, every: 2.4, phase: 0.2, life: 2.3 },
      { k: 'trap', id: 'boulder2', x: 21.5, y: 13, dir: [0, 1], speed: 44, r: 3.8, every: 2.4, phase: 1.0, life: 2.3 },
      { k: 'trap', id: 'boulder3', x: 23.5, y: 13, dir: [0, 1], speed: 44, r: 3.8, every: 2.4, phase: 1.8, life: 2.3 },
      L(21.5, 18, 30, '#ffb060', { flicker: 1 }), L(21.5, 14, 26, '#ffb060', { flicker: 1 }), L(21.5, 23, 26, '#ffb060', { flicker: 1 }),
      // the king's chamber: the Founder, who tried pyramid immortality in 1931
      E('founder', 21.5, 6.5, { id: 'founder', dead: 'founder_dead' }), P('sarcophagus', 21.5, 2.4, { read: 'pyr_sarc' }),
      Ch('pyrchest', 17, 6, 'heartc', { big: true, appear: { flag: 'founder_dead' } }), Dr('kingdoor', 'shutter', 21, 12, { tw: 2, trap: 'king' }),
      P('pillar', 15.5, 2), P('pillar', 27.5, 2), P('pillar', 15.5, 10), P('pillar', 27.5, 10), W('glyphs', 18.5, 0, { read: 'pyr_glyph4' }), W('glyphs', 25, 0, { read: 'pyr_capstone' }),
      W('ladder', 27, 0, { k: 'exit', id: 'pyrrope', walk: false, to: 'avalon', at: 'pyrdoor', label: 'CLIMB', show: { flag: 'founder_dead' } }),
      L(21.5, 5, 50, '#ffd890', { flicker: 1 }),
    ],
  };
  D.maps.pyramid = pyramid;
  Object.assign(D.clues, {
    star_map: { kind: 'symbol', title: 'THE CEILING OF STARS', text: 'Three stars in a slanted row, "AS ABOVE, SO BELOW". The paint is 1924 house paint, and the stars match a star chart printed on a cereal box that same year.', img: 'map' },
    bread_receipts: { kind: 'doc', title: 'THE HALL OF RECORDS', text: 'No alien tablets: 1924 receipts. Forty laborers, paid weekly, plus "bread, onions and beer, as is traditional." The Society copied the menu from the crews who built the real ones.', img: 'stub' },
  });
  D.hyps.h_builders = { a: 'star_map', b: 'bread_receipts', debunk: true, title: 'DEBUNKED: NO ALIENS REQUIRED',
    text: 'People built it, with ramps, rope, a payroll and very good bread. The stars came off a cereal box. (The pyramids in Egypt were built by skilled, organized, paid crews too.)', do: { set: 'pyramid_solved', obs: -8 } };
  Object.assign(D.scripts, {
    pyrsand: [{ say: ['Sand is piled against the door, waist-high, as if the pyramid were in a desert instead of a forest.', 'You would need something to dig with.'] }],
    starmap: [
      { if: { noClue: 'star_map' }, say: ['Painted stars across the wall. Three bright ones in a slanted row, labeled: "THE BELT. AS ABOVE, SO BELOW."', 'Below them, three little lenses in the walls, like sensors waiting for starlight.'], do: { clue: 'star_map' } },
      { say: ['Three stars in a row. Three lenses in the walls. Something wants a very bright light, three times, quickly.'] },
    ],
    breadreceipts: [
      { if: { noClue: 'bread_receipts' }, say: ['The famous Hall of Records. The secret of the ages.', 'It is a box of receipts. "40 laborers, weekly wages. Bread, onions, beer." "Rope, 900 ft." "Ramp lumber." "Cereal (for star chart)."'], do: { clue: 'bread_receipts' } },
      { say: ['Receipts. The secret of the pyramid is accounting.'] },
    ],
  });
  D.quests.push({ id: 'pyramid', title: 'THE PYRAMID OF AVALON', req: { any: [{ flag: 'seen_pyramid' }, { flag: 'pyr_in' }] }, steps: [
    { text: 'Get into the pyramid in Avalon Woods.', done: { flag: 'pyr_in' }, hint: 'Sand is piled against the door. The trowel from the hidden grove could dig it out.' },
    { text: 'Line up the stars in the Hall of Orion.', done: { flag: 'orion_open' }, hint: 'Three lenses, three flashes, quickly. You need the camera.' },
    { text: 'Find the real Hall of Records.', done: { clue: 'bread_receipts' }, hint: 'Swim across the flooded shaft east of the Hall of Orion. The far ledge has a cracked wall (crowbar).' },
    { text: 'Climb the Grand Gallery and face what waits in the King\'s Chamber.', done: { flag: 'founder_dead' }, hint: 'Boulders roll down in three lanes: stand between them, or roll. The Founder calls scarabs when hurt.' },
    { text: 'Put the theories to rest on your evidence board.', done: { hyp: 'h_builders' }, hint: 'The ceiling of stars and the receipts.' },
  ] });
  D.forum.threads.push({ id: 'pyramid', board: 'cn', no: 4417733, title: 'there is a PYRAMID in avalon woods and nobody talks about it',
    op: { text: 'full size (ok, smaller) pyramid hidden in the woods west of the visitor center. built 1924 "by a social club". sure. A SOCIAL CLUB built a PYRAMID' },
    posts: [{ text: 'aliens. obviously aliens' }, { text: 'it lines up with orion. my uncle measured it with an app' }, { text: 'my grandma says the pyramid power society kept razor blades in it to sharpen them. she says it worked. her legs say otherwise' }, { text: 'the door is buried in sand. in a FOREST. explain that' }] });
  Object.assign(D.reads, {
    pyr_sign: { style: 'sign', title: 'THE PYRAMID OF AVALON', pages: ['BUILT 1924 BY THE AVALON PYRAMID POWER SOCIETY.', '"DO NOT STORE RAZORS INSIDE. THEY GET TOO SHARP."', 'Someone has added: "they do not."'] },
    pyr_razor: { style: 'plaque', title: 'EXPERIMENT NO. 1', pages: ['A razor blade on a little stand, exactly one third of the way up the room.', 'The label: "PYRAMID POWER: SHARPENS OVERNIGHT." The blade is a solid lump of rust.'] },
    pyr_glyph1: { style: 'plaque', title: 'HIEROGLYPHS (1924)', pages: ['Carefully painted symbols: an eye, a bird, a wavy line.', 'A translation key is carved underneath: "EYE BIRD WAVE = MEETING THURSDAY 8PM, BRING FRUIT FOR THE PRESERVATION TEST."'] },
    pyr_glyph2: { style: 'plaque', title: 'MORE HIEROGLYPHS', pages: ['A painted spaceship, beaming down a block of stone.', 'Next to it, in smaller letters: "Artistic license. The Treasurer objected to this panel. The Treasurer was overruled."'] },
    pyr_glyph3: { style: 'plaque', title: 'A WATERLINE', pages: ['Painted glyphs, half underwater. A wave, a fish, a man with a bucket.', 'The key: "THE GREAT FLOOD OF 1927 (THE PIPE IN THE BASEMENT)."'] },
    pyr_glyph4: { style: 'plaque', title: 'THE FOUNDER\'S WALL', pages: ['The Founder, painted twice life-size, holding a pyramid in one hand and a razor in the other.', '"IN 1931 I SHALL WRAP MYSELF IN THE SACRED LINENS AND LIVE FOREVER." The linens are from a hotel.'] },
    pyr_capstone: { style: 'plaque', title: 'THE MISSING CAPSTONE', pages: ['"THE GOLDEN CAPSTONE WILL FOCUS THE POWER OF THE COSMOS."', 'Underneath: "Capstone budget spent on the 1929 bake sale. The bake sale was a great success."'] },
    pyr_bottle: { style: 'letter', title: 'A MESSAGE IN A BOTTLE', pages: ['"From the Treasurer, 1931. The stars on the ceiling are from a cereal box. The \'ancient records\' are my receipts. I filed them in the hall past the water."', '"Please do not tell the Founder. He is very excited about Orion."'] },
    pyr_rec1: { style: 'book', title: 'THE LEDGER OF THE SOCIETY', pages: ['Members, 1924: 31. Members, 1929: 12. Members, 1931: 1 ("the Founder, who has gone into the sarcophagus and asked not to be disturbed").'] },
    pyr_rec2: { style: 'book', title: 'THEORIES, CONSIDERED AND FILED', pages: ['Aliens built the pyramids: FILED (we built this one ourselves, it took two summers).', 'Giants: FILED (Gerald is 6\'4" and he still needed the ramp).', 'The pyramids are power plants: SEE BATTERY EXPERIMENT. Lost lands: SEE ATLANTIS PAMPHLET.'] },
    pyr_battery: { style: 'plaque', title: 'THE BATTERY EXPERIMENT', pages: ['"THE PYRAMID IS A POWER PLANT." Two copper rods stuck in a lemon, wired to a lightbulb.', 'The bulb did not light. The lemon is still here. It is very preserved.'] },
    pyr_atlantis: { style: 'poster', title: 'A PAMPHLET', pages: ['"ATLANTIS: WHERE DID IT GO?"', 'Inside, the only page: "We looked. It was not in Avalon Woods. Meeting adjourned."'] },
    pyr_sarc: { style: 'plaque', title: 'THE SARCOPHAGUS', pages: ['Hand-painted plywood, gold paint, a lid that does not quite close.', 'A note on top: "PLEASE DO NOT DISTURB. ATTEMPTING IMMORTALITY. -THE FOUNDER, 1931."'] },
  });
})(typeof window !== 'undefined' ? window : globalThis);
