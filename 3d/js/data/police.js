// ============================================================================
// THE RABBIT HOLE: the police. THE PRECINCT, north off Midtown: the Central Precinct (a public desk you can walk into),
// Command House (the chiefs' glass tower, a motor pool round the back), and under them both, the Bureau of Continuity's
// field office. Some of the chiefs are on Coldblood Capital's payroll, and some of the chiefs are not people.
// CASE 0618 (three levels, and a scene at the public desk):
//   Brine asks you to look up a statement he took from a witness at the Quiet Mile, years ago (Em Marr, stamp 0618).
//   1. the public desk gives you a case number and a routine NOISE COMPLAINT with the same number. Hours later (a text)
//      the number gets you through the RECORDS door: the dispatch office, the property room (her umbrella, filed under
//      another name), the Desk Sergeant.
//   2. COMMAND HOUSE: the motor pool, the glass stair, the chiefs' floor, where the chiefs take their faces off for the
//      visitors from Coldblood Capital; the transfer order, signed by a lizard and countersigned by a human. (Or climb in
//      through the motor pool office window: the smokers leave it open.)
//   3. THE CONTINUITY ANNEX: the original complaint, the cable back to headquarters, and the corkboard that says where
//      the witness is being sent next. Then back up to the public desk, with Brine, before she goes downstairs.
// Every force, agency, firm and person here is invented; nothing stands in for a real one.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, A = D.maps.avalon;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const S = (id, x, y, dir, o) => Object.assign({ k: 'spawn', id, x, y, dir }, o);
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const U = (id, x, y, to, at, label, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: false, label }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const read = (id, style, title, text) => { D.reads[id] = { style, title, pages: [].concat(text) }; };
  const Q = (id, title, req, steps) => D.quests.push({ id, title, req, side: false, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  D.portraits = D.portraits || {};
  const who = (name, ch) => { D.portraits[name] = ch; return name; };

  // ------------------------------------------------------------------ who works here
  const brawl = o => Object.assign({ ai: 'brawler', r: 2.3, speed: 28, sight: 76, reach: 9, windup: 0.42, lunge: 94, lungeT: 0.19, dmg: 1, recover: 0.55, cd: [0.35, 0.9], weight: 1.1, coins: [2, 5] }, o);
  const shoot = o => Object.assign({ ai: 'shooter', r: 2.4, speed: 22, sight: 80, near: 24, far: 44, windup: 0.7, dart: 98, dartR: 1.1, dmg: 1, cd: [1.3, 2.1], range: 62, reach: 8, weight: 1.2, coins: [2, 5] }, o);
  const boss = o => Object.assign({ boss: true, sight: 99, dmg: 1, coins: [0, 0] }, o);
  Object.assign(C.foes, {
    officer: brawl({ name: 'AN OFFICER', hp: 4, shape: 'cop', drops: [['ammo', 0.18]] }),
    armedcop: shoot({ name: 'AN ARMED OFFICER', hp: 4, shape: 'cop', drops: [['pistol', 0.07], ['ammo', 0.4]] }),
    lizcop: brawl({ name: 'A SCALED OFFICER', hp: 5, r: 2.5, speed: 27, reach: 10, lunge: 96, weight: 1.5, shape: 'lizcop', drops: [['knife', 0.06]] }),
    agent: shoot({ name: 'A CASE AGENT', hp: 4, shape: 'mib', drops: [['ammo', 0.3]] }),
    analyst: brawl({ name: 'AN ANALYST', hp: 3, speed: 30, shape: 'clerk' }),
    sergeant: boss({ name: 'THE DESK SERGEANT', ai: 'brawler', hp: 28, r: 3.4, speed: 24, reach: 12, windup: 0.55, lunge: 124, lungeT: 0.24, recover: 0.62, cd: [0.35, 0.85], weight: 4, summon: { type: 'officer', n: 3 }, enrage: { at: 0.3, speed: 32, cd: [0.2, 0.5] }, shape: 'lizcop' }),
    commissioner: boss({ name: 'THE COMMISSIONER', ai: 'brawler', hp: 32, r: 3.6, speed: 26, reach: 13, windup: 0.5, lunge: 130, lungeT: 0.24, recover: 0.6, cd: [0.3, 0.8], weight: 5, summon: { type: 'lizcop', n: 2 }, enrage: { at: 0.35, speed: 34, cd: [0.18, 0.45] }, shape: 'lizardking' }),
    caseofficer: boss({ name: 'THE CASE OFFICER', ai: 'shooter', hp: 28, r: 3.2, speed: 24, near: 26, far: 48, windup: 0.55, dart: 104, dartR: 1.3, cd: [0.7, 1.3], range: 70, reach: 9, weight: 3, summon: { type: 'agent', n: 2 }, enrage: { at: 0.3, cd: [0.45, 0.8] }, shape: 'mib' }),
  });
  D.items.casenum = { name: 'CASE NUMBER 0618', desc: 'A slip from the public desk at the Central Precinct: "YOUR CASE NUMBER IS 0618. PLEASE WAIT TO BE CALLED." The same number as the stamp in the Cinder Annex.' };
  D.items.ammobox = { name: 'A BOX OF BULLETS', stack: true, ammo: 12, desc: 'From a police armoury. Twelve rounds, signed out to nobody.' };
  const kit = (map, at, items, flags) => ({ map, at, st: { items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 16, weapon: 'bat' } });

  // ------------------------------------------------------------------ THE PRECINCT (outdoors)
  {
    const PW = 150, PH = 90, paint = [['fill', ':'], ['#', 0, 0, PW - 1, 0], ['#', 0, 0, 0, PH - 1], ['#', PW - 1, 0, PW - 1, PH - 1]], objs = [], facades = [];
    const bld = (x0, y0, x1, y1, h) => { paint.push(['B', x0, y0, x1, y1]); if (h) paint.push(['ht', h, x0, y0, x1, y1]); };
    const front = (x0, x1, y1, style, col, sign) => facades.push(Object.assign({ x0, x1, y1, style, col }, sign ? { sign } : {}));
    paint.push(['o', 1, 46, PW - 2, 51], ['o', 72, 52, 77, PH - 1], [',', 2, 54, 66, 58], [',', 80, 82, 146, 88]);   // the avenue, the road down to Midtown, verges
    bld(10, 6, 60, 40, 22); front(10, 60, 40, 'hall', [104, 116, 146], 'CENTRAL PRECINCT');
    bld(88, 4, 140, 40, 48); front(88, 140, 40, 'museum', [176, 188, 206], 'POLICE COMMAND HOUSE');
    bld(10, 60, 30, 72, 12); front(10, 30, 72, 'shop', [200, 180, 120], 'BAIL BONDS 24H');
    bld(34, 60, 58, 72, 12); front(34, 58, 72, 'shop', [150, 190, 210], 'THE BLUE PLATE (COPS EAT FREE)');
    bld(122, 56, 146, 78, 14); front(122, 146, 78, 'warehouse', [110, 112, 120], 'MOTOR POOL');
    bld(10, 76, 58, 86, 10); front(10, 58, 86, 'brick', [130, 100, 90], 'CORONER');
    paint.push(['D', 35, 40, 35, 40]);
    objs.push(S('fromavalon', 75, 87.4, 'up'), X('toavalon', 74, PH - 1, 'avalon', 'precinctgate', { tw: 2 }),
      X('lobbydoor', 35, 40, 'precinct_lobby', 'fromstreet'), S('lobbydoor', 35.5, 41.8, 'down'),
      // the motor pool: rows of cars, and the office window the smokers leave open
      P('copcar', 88, 60), P('copcar', 98, 60), P('copcar', 108, 60), P('copcar', 88, 70), P('copcar', 98, 70), P('copcar', 108, 70), P('van', 114, 78),
      W('window', 131, 40, { read: 'pc_window' }), U('cmd_window', 131, 40, 'commandhouse', 'door', 'CLIMB IN THROUGH THE WINDOW', { wall: true, needs: { flag: 'cmd_window_tip' }, deny: 'pc_window_shut' }),
      N('pc_smoker', 'cop', 128, 42.6, { face: 'right' }), N('pc_protester', 'granny', 44, 43.4), P('sign', 46, 43, { read: 'pc_placard' }),
      N('pc_lawyer', 'suit', 20, 74.6), N('pc_rookie', 'cop', 64, 44), P('bench', 26, 44), P('bench', 52, 44), P('streetlamp', 30, 43.4), P('streetlamp', 66, 43.4), P('streetlamp', 100, 43.4), P('streetlamp', 136, 43.4),
      P('sign', 70, 54.6, { read: 'pc_sign' }), P('candles', 62, 42.6, { read: 'pc_memorial' }), P('newsbox', 80, 53.4), P('can', 82, 53.4),
      L(30, 43, 26, '#cfe0ff'), L(66, 43, 26, '#cfe0ff'), L(100, 43, 26, '#cfe0ff'), L(136, 43, 26, '#cfe0ff'), L(35, 41, 18, '#9fc0ff', { pulse: 1 }),
      Z('pcz0', 0, 0, PW - 1, PH - 1, { set: 'precinct_in' }), Z('pca1', 84, 52, 146, 80, { area: 'THE MOTOR POOL' }), Z('pca2', 8, 41, 62, 52, { area: 'CENTRAL PRECINCT' }));
    D.maps.precinct = { name: 'THE PRECINCT', size: [PW, PH], theme: 'street', wallH: 14, dark: 0.5, dayDark: 0.1, outdoor: true, music: 'night', dayMusic: 'tense', paint, objs, facades };
    // the gate, at the top of Midtown
    A.paint.push([':', 340, 0, 341, 0]);
    A.objs.push(X('precinctgate', 340, 0, 'precinct', 'fromavalon', { tw: 2 }), S('precinctgate', 340.9, 1.6, 'down'), P('sign', 343, 1.4, { read: 'pc_citysign' }));
    D.places.push({ id: 'precinct', name: 'THE PRECINCT (TOP OF MIDTOWN)', map: 'precinct', at: 'fromavalon', req: { flag: 'precinct_in' } });
  }
  read('pc_citysign', 'sign', 'THE PRECINCT', ['THE PRECINCT. CENTRAL PRECINCT, COMMAND HOUSE, MOTOR POOL. REPORT ALL SUSPICIOUS QUESTIONS.']);
  read('pc_sign', 'sign', 'THE PRECINCT', ['CENTRAL PRECINCT: PUBLIC DESK OPEN 24 HOURS. COMMAND HOUSE: NO PUBLIC ACCESS. VISITORS FROM COLDBLOOD CAPITAL: USE THE GLASS STAIR.']);
  read('pc_placard', 'note', 'A PLACARD', ['WHERE IS MY SON. Under it, smaller, in a different pen: WHERE IS EVERYBODY\'S.']);
  read('pc_memorial', 'note', 'FLOWERS', ['Flowers tied to a lamppost, fresh every week. No card. The officers step round them without looking down.']);
  read('pc_window', 'note', 'A WINDOW', ['The motor pool office window, on the ground floor of Command House. It is propped open with a mug that says WORLD\'S OKAYEST SERGEANT.']);
  D.scripts.pc_window_shut = [{ say: ['The window is shut. Through the glass, a mug with WORLD\'S OKAYEST SERGEANT on it, and an ashtray, full.'] }];
  who('A SMOKING OFFICER', 'cop');
  D.scripts.pc_smoker = [
    { if: { not: 'cmd_window_tip' }, who: 'A SMOKING OFFICER', say: ['Can\'t smoke inside since the new chiefs. They hate the smell. Some of them hate it more than a person should.', 'So we prop the motor pool window and lean out. Nobody upstairs ever checks it. I\'ve said too much. I always say too much on my break.'], do: { set: 'cmd_window_tip' } },
    { who: 'A SMOKING OFFICER', say: ['Window\'s propped. Not that I told you. I\'m on my break. I\'m always on my break.'] },
  ];
  who('A PROTESTER', 'granny'); who('A LAWYER', 'suit'); who('A ROOKIE', 'cop');
  D.scripts.pc_protester = [{ who: 'A PROTESTER', say: ['Thirty-one days I\'ve stood here. They took him in for a parking fine. The desk says they have no record of him. They have no record of the parking fine either.', 'They have a record of me. I\'ve seen it on the screen when I go in. It just says STANDING.'] }];
  D.scripts.pc_lawyer = [{ who: 'A LAWYER', say: ['I bail people out. Lately I bail out the paperwork and the person never turns up. The form says RELEASED. The form is very confident.'] }];
  D.scripts.pc_rookie = [{ who: 'A ROOKIE', say: ['First week. They gave me a badge and a pamphlet: WHAT TO SAY IF A CHIEF SHEDS. It just says: NOTHING. HE DID NOT.'] }];

  // ------------------------------------------------------------------ the Central Precinct's lobby: the public desk
  {
    const LW = 44, LH = 28, paint = [['fill', '#'], ['t', 1, 1, LW - 2, LH - 2], ['t', 21, LH - 1, 22, LH - 1], ['w', 30, 13, 41, 25]], objs = [];
    for (let x = 13; x <= 29; x += 4) objs.push(P('ticketdesk', x, 8.4));
    objs.push(S('fromstreet', 21.9, 25.6, 'up'), X('tostreet', 21, LH - 1, 'precinct', 'lobbydoor', { tw: 2 }),
      N('pl_clerk', 'clerk', 21, 6.4), W('corkboard', 4, 0, { read: 'pl_wanted' }), W('poster', 38, 0, { read: 'pl_poster' }), W('notice', 26, 0, { read: 'pl_hours' }),
      P('bench', 8, 18), P('bench', 8, 22), P('bench', 18, 18), P('bench', 18, 22), P('plant', 2, 25), P('watercooler', 41, 2.4), P('vending', 2, 4),
      // the interview booth, and Brine's desk in the corner
      P('table2', 35, 18.4), P('barstool', 33, 18.6), P('barstool', 37, 18.6), P('sign', 31, 13.6, { read: 'pl_booth' }),
      P('desk2', 4, 13.6, { read: 'pl_brinedesk' }), P('papers', 6.6, 13.4, { show: { flag: 'brine_retook' }, read: 'pl_carbon' }),
      // the end of the case: Brine and Em in the booth, and two agents waiting to take her downstairs
      N('pl_brine', 'detective', 34.4, 16.6, { show: { flag: 'next_witness_known', not: 'brine_retook' } }), N('pl_em', 'tech', 36.2, 16.6, { show: { flag: 'next_witness_known', not: 'brine_retook' } }),
      N('pl_agent1', 'mib', 31, 22.4, { show: { flag: 'next_witness_known', not: 'brine_retook' } }), N('pl_agent2', 'mib', 39.4, 22.4, { show: { flag: 'next_witness_known', not: 'brine_retook' } }),
      L(21, 6, 28, '#e8f0ff'), L(35, 18, 20, '#ffe0a0', { flicker: 1 }), L(8, 20, 22, '#e8f0ff'),
      Z('plz0', 0, 0, LW - 1, LH - 1, { set: 'lobby_in', area: 'CENTRAL PRECINCT: PUBLIC DESK' }));
    D.maps.precinct_lobby = { name: 'CENTRAL PRECINCT', size: [LW, LH], theme: 'office', wallH: 14, dark: 0.3, music: 'tense', peaceful: true, paint, objs };
  }
  read('pl_wanted', 'notice', 'WANTED', ['A board of wanted posters. Every face has been printed slightly too large, as if from a long way off. One of them is a photo of the back of your head.']);
  read('pl_poster', 'poster', 'A POSTER', ['YOUR POLICE: HERE FOR YOU. HERE FOR EACH OTHER. HERE FOR THE FAMILY.', 'The word FAMILY is in a slightly different font.']);
  read('pl_hours', 'notice', 'PUBLIC DESK', ['PUBLIC DESK: OPEN 24 HOURS. RECORDS: BY CASE NUMBER ONLY. ARCHIVE B: NO PUBLIC ACCESS. NO PUBLIC.']);
  read('pl_booth', 'notice', 'INTERVIEW BOOTH 2', ['A brass plate: BOOTH 2. The paint round the chair legs is worn through in two little circles, as if the same chair has stood on the same spot for forty years.']);
  read('pl_brinedesk', 'note', 'BRINE\'S DESK', ['A desk he still uses on Thursdays. A mug, a pen with the cap chewed flat, and a drawer that sticks. On the blotter he has written 0618 and drawn a box round it, many times.']);
  read('pl_carbon', 'note', 'CARBON PAPER', ['A fresh stack of carbon paper on Brine\'s desk, the packet torn open. He is making copies of everything now. Two of everything, one for the file, one for the person.']);
  who('THE PUBLIC DESK', 'clerk');
  D.scripts.pl_clerk = [
    { if: { noItem: 'casenum', not: 'case_ready' }, who: 'THE PUBLIC DESK', say: ['Public desk. Are you reporting something?', '@YOU: A witness statement. Case 0618. A detective called Brine took it, years ago.',
      '(She types. She turns the screen round.) Case 0618. Here we are. A noise complaint. A siren, on the Quiet Mile, 1983. "Resolved: no further action."',
      'That is all I have on the public system. If there was a statement, it is in Records, and Records is by case number only. I\'ve given you a number. Your number will be called.', 'Numbers are always called eventually.'], do: { give: 'casenum', clue: 'noise_complaint' } },
    { if: { flag: 'brine_retook' }, who: 'THE PUBLIC DESK', say: ['Case 0618, closed. Two copies. I\'ve never filed two copies of anything. I liked it.'] },
    { if: { flag: 'case_ready' }, who: 'THE PUBLIC DESK', say: ['0618? Yes, your number came up. Records is the door on the left. Do not take anything out of Records. People always take something out of Records.'] },
    { who: 'THE PUBLIC DESK', say: ['Please wait to be called. Your number is 0618. It will come up. We will text you. We have your number. We have everybody\'s number.'] },
  ];
  // your number comes up, some hours later (texts.js shows it like any text)
  D.texts.push({ id: 'pc_called', from: 'CENTRAL PRECINCT', req: { item: 'casenum' }, pool: true, t: 'CASE 0618: your number has been called. Please present your number at the Records door, Central Precinct. Do not reply to this message.', do: { set: 'case_ready' } });
  D.scripts.pl_recordsdeny = [{ say: ['RECORDS. BY CASE NUMBER ONLY. A light above the door says WAIT. You have not been called.'] }];
  D.scripts.pl_archivedeny = [{ say: ['ARCHIVE B. NO PUBLIC ACCESS. NO PUBLIC. The stairs go down a long way. Something down there is typing.'] }];
  D.scripts.pc_cmddeny = [{ say: ['COMMAND HOUSE. NO PUBLIC ACCESS. The officer on the door looks through you as if you were a pane of glass.', 'You need a reason to be inside. Records might give you one.'] }];

  // Brine starts it
  if (D.scripts.det_brine) D.scripts.det_brine.unshift({ if: { flag: 'met_det_brine', not: 'brine_0618' }, who: 'DETECTIVE BRINE', say: [
    'Do me a favour. Years ago I took a statement from a witness up on the Quiet Mile. The siren test. She saw what the wind did. Em, she was called. Em Marr.',
    'I filed it myself. Case 0618. Last week I went to look it up and it was gone. Not missing. Gone, like it was never there.',
    'They won\'t let me into Records any more. They\'ll let you. Go to the public desk at the Central Precinct, top of Midtown, and ask for 0618. Ask nicely. Then ask again.'], do: { set: 'brine_0618' } });

  // ------------------------------------------------------------------ 1. CENTRAL PRECINCT: RECORDS
  D.buildLevel({ id: 'precinct1', name: 'CENTRAL PRECINCT: RECORDS', place: 'CENTRAL PRECINCT (RECORDS)', theme: 'office', dark: 0.42, lightCol: '#e8f0ff', wallH: 11, music: 'tense',
    entry: { map: 'precinct_lobby', at: 'recordsdoor', walk: false, kind: 'launch', label: 'RECORDS (SHOW YOUR NUMBER)', x: 8, y: 1, sx: 8.5, sy: 2.6, sdir: 'down', needs: { flag: 'case_ready' }, deny: 'pl_recordsdeny', objs: [W('staffdoor', 8, 0, { read: 'pl_records' })] },
    rooms: [
      { name: 'THE DISPATCH OFFICE', foes: ['officer', 'officer'], gate: 'clear', props: [['terminal', 2.4, 1.6], ['monitor', 6, 1.6], ['terminal', 11.6, 1.6]],
        clue: ['papers', 7, 6.6, 'dispatch_log', ['The dispatch log for the night of the siren test, 1983, in a binder nobody has opened since.', '"23:58. CALLER: E. MARR, SURVEY STAFF, LOT 18. REPORTS THE WIND HAS TURNED TOWARD THE MILE. REQUESTS EVACUATION."', '"23:59. CALL RECLASSIFIED: NOISE COMPLAINT. NO UNIT SENT."']] },
      { name: 'THE SQUAD ROOM', foes: ['officer', 'armedcop', 'officer'], gate: 'key', props: [['desk2', 3, 1.8], ['desk2', 11, 1.8], ['watercooler', 12, 6.8], ['plant', 2, 6.8]] },
      { name: 'THE CELLS', foes: ['lizcop', 'officer'], gate: 'clear', props: [['bench', 3, 6.8], ['bench', 11, 6.8]], walls: [['notice', 7, { read: 'p1_cells' }]] },
      { name: 'THE EVIDENCE CAGE', foes: ['armedcop', 'officer', 'officer'], gate: 'levers', levers: { order: [1, 2, 0], plaque: 'p1_plaque' }, chest: ['ammobox', 12, 6.6],
        props: [['crate', 2, 1.6], ['ammocrate', 5, 1.6], ['crate', 11.6, 1.6]] },
      { name: 'THE PROPERTY ROOM', foes: ['lizcop', 'lizcop'], gate: 'clear', props: [['storeshelf', 2.4, 1.6], ['storeshelf', 11.6, 1.6], ['boxes', 2, 6.8]],
        clue: ['boxes', 11, 6.6, 'em_umbrella', ['A shelf of unclaimed property. A black umbrella, tagged: "PROPERTY OF: S. REED. NO CLAIM. RETAIN."', 'Inside the canopy, in old marker, somebody else\'s name: E. MARR, LOT 18.', 'Somebody kept the witness\'s umbrella for forty years and filed it under another name. Under the tag, a transfer slip: "COPY TO COMMAND HOUSE."']] },
      { name: 'THE SERGEANT\'S DESK', props: [['deskexec', 11, 1.8, { read: 'p1_desk' }], ['cabinet', 2.4, 1.6]] },
    ],
    boss: ['sergeant', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], kit: kit('precinct_lobby', 'recordsdoor', { casenum: true }, { case_ready: true }) });
  read('pl_records', 'notice', 'RECORDS', ['RECORDS. BY CASE NUMBER ONLY. A light above the door says WAIT, or CALLED.']);
  read('p1_cells', 'notice', 'THE CELLS', ['OCCUPANCY: 0. The board has said 0 for eleven years. The cells are all full.']);
  read('p1_plaque', 'plaque', 'A BRASS PLAQUE', ['"EVIDENCE GOES IN BY THE MIDDLE, COMES OUT BY THE END, AND IS NEVER SEEN AT THE START."']);
  read('p1_desk', 'note', 'THE SERGEANT\'S DESK', ['A nameplate, a stamp pad, and a moisturiser for "very dry skin". The drawer has a second nameplate in it with nothing on it but a picture of an eye.']);

  // ------------------------------------------------------------------ 2. COMMAND HOUSE
  D.buildLevel({ id: 'commandhouse', name: 'COMMAND HOUSE', place: 'POLICE COMMAND HOUSE', theme: 'exec', dark: 0.38, lightCol: '#f2f6ff', wallH: 11, music: 'tense',
    entry: { map: 'precinct', at: 'cmddoor', x: 114, y: 40, sx: 114.5, sy: 41.8, needs: { flag: 'precinct1_boss' }, deny: 'pc_cmddeny', paint: [['D', 114, 40, 114, 40]] },
    rooms: [
      { name: 'THE MOTOR POOL OFFICE', foes: ['officer', 'officer'], gate: 'clear', props: [['desk2', 3, 1.8], ['boxes', 11.6, 6.8], ['cabinet', 12, 1.6]] },
      { name: 'THE GLASS STAIR', foes: ['armedcop', 'officer'], gate: 'clear', props: [['plant', 2, 1.6], ['plant', 12, 1.6]], walls: [['notice', 7, { read: 'ch_view' }]] },
      { name: 'THE BRIEFING ROOM', foes: ['lizcop', 'armedcop', 'officer'], gate: 'key', props: [['boardtable', 7, 4.4, { read: 'ch_briefing' }], ['monitor', 2.4, 1.6]] },
      { name: 'THE CHIEFS\' LOUNGE', foes: ['lizcop', 'lizcop', 'officer'], gate: 'sensors', props: [['couch', 3, 1.8], ['couch', 11, 1.8], ['sidetable', 7, 6.6]],
        clue: ['papers', 11.6, 6.6, 'visitor_log', ['A visitors\' book, leather, for the chiefs\' floor only. Every Thursday: "COLDBLOOD CAPITAL, 2 GUESTS."', 'In the margin, the same note every week, in the same hand: "FACES OFF FOR GUESTS. PLEASE USE THE BOX PROVIDED."', 'Beside the book, the box. Inside it, folded neatly, three human faces.']] },
      { name: 'THE TRANSFER DESK', foes: ['armedcop', 'lizcop', 'armedcop'], gate: 'clear', props: [['desk2', 3, 1.8], ['cabinet', 11.6, 1.6]],
        clue: ['papers', 7, 6.6, 'transfer_order', ['A transfer order. "WITNESS: E. MARR (LOT 18). FROM: PUBLIC RECORDS. TO: ARCHIVE B. REASON: CONTINUITY."', 'Signed by the Commissioner, in green ink that has soaked into the paper like something wet.', 'Countersigned, in ordinary blue biro, by DEPUTY CHIEF A. HOLLIS. A human signature. A careful, tired, human signature.']] },
      { name: 'THE COMMISSIONER\'S OFFICE', props: [['deskexec', 11, 1.8, { read: 'ch_desk' }], ['plant', 2.4, 1.6]] },
    ],
    boss: ['commissioner', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], kit: kit('precinct', 'cmddoor', { casenum: true }, { case_ready: true, precinct1_boss: true }) });
  read('ch_view', 'notice', 'THE GLASS STAIR', ['Glass from floor to ceiling. The whole district below: the public desk, the motor pool, the protester at the lamppost. From up here she is a dot. She has been a dot for thirty-one days.']);
  read('ch_briefing', 'note', 'THE BRIEFING TABLE', ['Today\'s briefing: "1. Visitors Thursday. 2. Faces: keep them moist. 3. Case 0618: transfer the witness before Brine remembers where he put her."']);
  read('ch_desk', 'note', 'THE COMMISSIONER\'S DESK', ['A heat lamp, angled at the chair. A framed photograph of the Commissioner shaking hands with somebody from Coldblood Capital. In the photo both of them are smiling with too many teeth.']);
  // seeing one of them change: the Deputy Chief's guest, in the lounge
  {
    const M = D.maps.commandhouse, R = (M.rooms || []).find(r => /LOUNGE/.test(r.name || ''));
    if (R) { const cx = (R.x0 + R.x1) / 2, cy = R.y0 + 2.2;
      M.objs.push(N('ch_guest_h', 'suit', cx - 2.5, cy, { show: { not: 'saw_shed' } }), N('ch_guest_l', 'lizcop', cx - 2.5, cy, { show: { flag: 'saw_shed' } })); }
  }
  who('A CHIEF', 'suit'); who('A CHIEF, WITHOUT HIS FACE', 'lizcop');
  D.scripts.ch_guest_h = [{ who: 'A CHIEF', say: ['Visitor? We have visitors on Thursdays. You are not Thursday.', '(He sighs, reaches up behind his ear, and lifts his face off like a hat. Underneath, scales, the green of a wet leaf. He sets the face on the table, carefully, the way you put down somebody else\'s glasses.)',
    '@A CHIEF, WITHOUT HIS FACE: There. That\'s better. Nobody stands on ceremony for the help.'], do: { set: 'saw_shed', obs: 4 } }];
  D.scripts.ch_guest_l = [{ who: 'A CHIEF, WITHOUT HIS FACE', say: ['Still here? The face is drying. Don\'t touch it. Hollis touched it once. Hollis signs everything now.'] }];

  // ------------------------------------------------------------------ 3. THE CONTINUITY ANNEX (the Bureau, under the precinct)
  D.buildLevel({ id: 'contannex', name: 'THE CONTINUITY ANNEX', place: 'ARCHIVE B (THE CONTINUITY ANNEX)', theme: 'bureau', dark: 0.55, lightCol: '#d8f0ff', wallH: 11, music: 'tense',
    entry: { map: 'precinct_lobby', at: 'archiveb', walk: false, kind: 'stairsdown', label: 'GO DOWN TO ARCHIVE B', x: 34, y: 2, sx: 34.5, sy: 3.6, sdir: 'down', needs: { flag: 'commandhouse_boss' }, deny: 'pl_archivedeny', objs: [W('notice', 33, 0, { read: 'pl_archive' })] },
    rooms: [
      { name: 'THE STAIRS DOWN', foes: ['agent', 'analyst'], gate: 'clear', props: [['cabinet', 2.4, 1.6], ['cabinet', 11.6, 1.6]] },
      { name: 'THE TYPING POOL', foes: ['analyst', 'analyst', 'agent'], gate: 'clear', props: [['desk2', 3, 1.8], ['desk2', 7, 1.8], ['desk2', 11, 1.8]], walls: [['notice', 7, { read: 'ca_typing' }]] },
      { name: 'THE COMPLAINTS ARCHIVE', foes: ['agent', 'agent'], gate: 'key', props: [['tapeshelf', 2.4, 1.6], ['tapeshelf', 11.6, 1.6]],
        clue: ['cabinet', 7, 6.6, 'original_complaint', ['A drawer marked 0618. Inside, the original: Em Marr\'s statement, four pages, in Brine\'s handwriting, signed by both of them.', '"The wind turned toward the Mile at three minutes to midnight. I rang it in. The man on the phone said it was a noise complaint and put the phone down."', 'Stapled to it, a Bureau slip: "RECLASSIFIED. ORIGINAL TO BE RETAINED FOR CONTINUITY."']] },
      { name: 'THE CABLE ROOM', foes: ['agent', 'analyst', 'agent'], gate: 'sensors', props: [['terminal', 2.4, 1.6], ['server', 11.6, 1.6]],
        clue: ['papers', 7, 6.6, 'cable_hq', ['A cable to Police Headquarters, carbon copy: "FROM: BUREAU OF CONTINUITY, FIELD OFFICE B. RE: 0618."', '"THE DETECTIVE IS ASKING AGAIN. MOVE THE WITNESS DOWNSTAIRS BEFORE HE REMEMBERS THE CHAIR. CHIEFS TO SIGN. HUMAN CHIEF TO COUNTERSIGN, FOR THE LOOK OF IT."']] },
      { name: 'THE CORKBOARD ROOM', foes: ['agent', 'agent', 'analyst'], gate: 'clear', props: [['boardtable', 7, 4.4]], walls: [['corkboard', 7, { id: 'ca_board', act: 'ca_board' }]] },
      { name: 'THE CASE OFFICER', props: [['deskexec', 11, 1.8, { read: 'ca_desk' }], ['cabinet', 2.4, 1.6]] },
    ],
    boss: ['caseofficer', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], kit: kit('precinct_lobby', 'archiveb', {}, { commandhouse_boss: true }) });
  read('pl_archive', 'notice', 'ARCHIVE B', ['ARCHIVE B. NO PUBLIC ACCESS. NO PUBLIC.']);
  read('ca_typing', 'notice', 'THE TYPING POOL', ['TODAY\'S TARGET: 400 RECLASSIFICATIONS. A tally on the wall: 412. Somebody has drawn a little star next to it.']);
  read('ca_desk', 'note', 'THE CASE OFFICER\'S DESK', ['A Bureau of Continuity lanyard, a list of chairs (yes, chairs) in the public desk\'s interview booths, and a note: "THE DETECTIVE REMEMBERS PLACES BETTER THAN NAMES. MOVE THE CHAIR."']);
  D.scripts.ca_board = [
    { if: { not: 'next_witness_known' }, say: ['A corkboard of red string. Faces, places, dates. At the centre, a photo of Em Marr at the foot of her siren ladder.',
      'A string runs from her photo to a card: "TRANSFER: PUBLIC DESK, BOOTH 2, THURSDAY. ESCORT: 2. DESTINATION: ARCHIVE B." Today is Thursday.',
      'They are bringing her in through the front, to the same chair Brine took her statement in, and then down the stairs. Brine needs to be at that desk. So do you.'], do: { set: 'next_witness_known', obs: 3 } },
    { say: ['BOOTH 2, THURSDAY. The string is pulled so tight the pin is bending.'] },
  ];
  D.texts.push({ id: 'pc_brine_go', from: 'BRINE', req: { flag: 'next_witness_known' }, t: 'got your message. booth 2. i\'m on my way. same chair. of course it\'s the same chair. B' });

  // ------------------------------------------------------------------ the public desk, again: Brine takes her statement, in the same chair
  who('DETECTIVE BRINE', 'detective'); who('EM MARR', 'tech'); who('A CASE AGENT', 'mib');
  D.scripts.pl_brine = [{ who: 'DETECTIVE BRINE', say: [
    '(Brine has pulled the chair out for her. Booth 2. The same chair: the paint round its legs is worn through in the same two circles.)',
    'Sit down, Em. They\'ll wait. They\'ve waited forty years, they can manage ten minutes.',
    '@EM MARR: You were younger.',
    '@DETECTIVE BRINE: So were you. Tell me again. From the siren.',
    '(She tells him. The wind at three minutes to midnight. The call. The man who said noise complaint. Brine writes it all down, in pen, the way he did the first time.)',
    '(The two agents by the wall look at each other, and at you, and at the public desk, where the clerk is watching all of it. They leave without her.)',
    '@EM MARR: Can I have a copy? I never got a copy.',
    '@DETECTIVE BRINE: (He feeds a sheet of carbon paper under the page.) You can have the top one.'], do: { set: 'brine_retook', obs: -6 } }];
  D.scripts.pl_em = [{ who: 'EM MARR', say: ['Brine? He came. He always said he would. He wrote it down the first time. I watched him do it.'] }];
  D.scripts.pl_agent1 = [{ who: 'A CASE AGENT', say: ['Transfer in progress. Please step away from the witness. Please step away from the detective. Please step away from the chair.'] }];
  D.scripts.pl_agent2 = [{ who: 'A CASE AGENT', say: ['We were told he forgot. He was supposed to have forgotten.'] }];

  // ------------------------------------------------------------------ evidence, theories, the boss talk, the quest
  Object.assign(D.clues, {
    noise_complaint: { kind: 'doc', title: 'CASE 0618: A NOISE COMPLAINT', text: 'The public desk\'s only record of case 0618: "NOISE COMPLAINT. SIREN, QUIET MILE, 1983. RESOLVED: NO FURTHER ACTION." The same number as Em Marr\'s stamp.' },
    dispatch_log: { kind: 'doc', title: 'THE DISPATCH LOG (1983)', text: '"23:58. CALLER: E. MARR, LOT 18. REPORTS THE WIND HAS TURNED TOWARD THE MILE. REQUESTS EVACUATION." "23:59. RECLASSIFIED: NOISE COMPLAINT. NO UNIT SENT."' },
    em_umbrella: { kind: 'doc', title: 'THE UMBRELLA IN PROPERTY', text: 'Tagged S. REED, NO CLAIM, RETAIN. Inside the canopy: E. MARR, LOT 18. Kept forty years under another name. A transfer slip: "COPY TO COMMAND HOUSE."' },
    visitor_log: { kind: 'doc', title: 'THE CHIEFS\' VISITORS\' BOOK', text: 'Every Thursday: "COLDBLOOD CAPITAL, 2 GUESTS." And every week: "FACES OFF FOR GUESTS. PLEASE USE THE BOX PROVIDED." The box holds three human faces.' },
    transfer_order: { kind: 'doc', title: 'THE TRANSFER ORDER', text: 'Witness E. MARR, from Public Records to Archive B, "for Continuity". Signed by the Commissioner in green ink; countersigned in blue biro by Deputy Chief A. Hollis, a human.' },
    original_complaint: { kind: 'doc', title: 'EM MARR\'S STATEMENT (THE ORIGINAL)', text: 'Four pages in Brine\'s hand, signed by both: the wind turned toward the Mile, she rang it in, she was told it was a noise complaint. "ORIGINAL TO BE RETAINED FOR CONTINUITY."' },
    cable_hq: { kind: 'doc', title: 'THE CABLE TO HEADQUARTERS', text: '"THE DETECTIVE IS ASKING AGAIN. MOVE THE WITNESS DOWNSTAIRS BEFORE HE REMEMBERS THE CHAIR. CHIEFS TO SIGN. HUMAN CHIEF TO COUNTERSIGN, FOR THE LOOK OF IT."' },
  });
  Object.assign(D.hyps, {
    x_noisecomplaint: { a: 'noise_complaint', b: 'dispatch_log', title: 'THE WARNING WAS FILED AS NOISE', text: 'Em Marr rang in the wind turning toward the Quiet Mile at 23:58. At 23:59 her call was a noise complaint. Case 0618 was never closed. It was renamed.', do: { obs: 4 } },
    x_bluescales: { a: 'visitor_log', b: 'transfer_order', title: 'THE CHIEFS ANSWER TO COLDBLOOD CAPITAL', text: 'The chiefs take their faces off for the guests from Coldblood Capital, and the Commissioner signs what the guests want in green ink. A human deputy countersigns, so it looks like the police.', do: { obs: 5 } },
    x_bureauleash: { a: 'original_complaint', b: 'cable_hq', title: 'THE BUREAU KEEPS THE ORIGINALS', text: 'The Bureau of Continuity keeps the real statements downstairs and sends the police their instructions: what to rename, whom to move, who signs. The police are the Bureau\'s public desk.', do: { obs: 5 } },
  });
  const T = D.bossTalk = D.bossTalk || {};
  const bt = (type, meet, crack, down, gist, up, tie, bye) => { T[type] = { meet, crack, down, gist, mini: false, group: 'state', up, tie, bye: bye || null }; D.portraits[C.foes[type].name] = C.foes[type].shape; };
  bt('sergeant', ['Number?', '...0618. That number has been dead for forty years. So will you be, in a minute. Paperwork first.'], 'Do you know how much paperwork this is?!',
    ['Fine. Fine. Stop hitting the desk. It\'s a nice desk.', 'Everything that comes up from the public desk, I reclassify. Noise. Lost property. No further action. I\'ve renamed half this city.', 'The orders come down from Command House. The Commissioner signs them in green. I never ask why it\'s green.'],
    'The Desk Sergeant renames what the public reports: a warning becomes a noise complaint, a witness becomes lost property.', ['commissioner'], 'Command House sends the orders down. The Commissioner signs in green.');
  bt('commissioner', ['A visitor. On a Thursday. Somebody take this one\'s face for the box.', 'Oh. You still have yours. How quaint.'], 'You have scratched the desk! The guests will see!',
    ['Enough. Enough. The guests will be here at four.', 'We are the guests\' police. Coldblood Capital asks, we find a reason. Hollis signs it so it looks human. It is human. That is the point of Hollis.', 'And the Bureau tells us what to call it. Ask downstairs. Ask the Case Officer what 0618 is called now.'],
    'The Commissioner runs the police for Coldblood Capital, with a human deputy to countersign.', ['cfo', 'caseofficer'], 'The guests from Coldblood Capital set the agenda. The Bureau writes the minutes.');
  bt('caseofficer', ['You came down the stairs. Nobody comes down the stairs. People are brought down the stairs.', 'Let\'s see what we\'ll call you.'], 'This is a classified room!',
    ['All right. All right. Off the record. Everything here is off the record. That is what the record is for.', 'We keep the originals. We send up the instructions. The police sign. The public desk files. The city remembers what we leave it.', 'The witness? She\'s in the transfer today. Booth 2. The same chair. The detective remembers chairs. That was always the risk.'],
    'The Case Officer runs the Bureau\'s field office under the precinct: the originals stay down here, the instructions go up.', ['handler', 'governor'], 'The Handler signs my budget. The Governor signs the Handler\'s.');
  Q('case0618', 'CASE 0618', { any: [{ flag: 'brine_0618' }, { flag: 'lobby_in' }] }, [
    ['Ask the public desk about case 0618.', { clue: 'noise_complaint' }, 'Central Precinct, the Precinct district, through the gate at the top of Midtown.'],
    ['Wait for your number to be called.', { flag: 'case_ready' }, 'They will text you. Do something else for a while.'],
    ['Find the original in Records.', { clue: 'em_umbrella' }, 'The Records door at the public desk. The property room, at the far end.'],
    ['Follow the transfer up to Command House.', { flag: 'commandhouse_in' }, 'The tower across the avenue. The front door, or the motor pool window (ask the smoker).'],
    ['Find out who ordered it.', { clue: 'transfer_order' }, 'The transfer desk, on the chiefs\' floor.'],
    ['Go down to Archive B.', { flag: 'contannex_in' }, 'The stairs at the back of the public desk, once Command House is quiet.'],
    ['Find out where the witness is being sent.', { flag: 'next_witness_known' }, 'The corkboard in the Continuity Annex.'],
    ['Be at the public desk when she gets there.', { flag: 'brine_retook' }, 'Booth 2, with Brine.'],
  ]);
  if (D.asks) D.asks.push({ when: { clue: 'transfer_order' }, q: 'Deputy Chief Hollis countersigns everything in blue biro. What do they have on Hollis?', ans: null },
    { when: { flag: 'saw_shed' }, q: 'How many of the chiefs keep their faces in the box?', ans: null },
    { when: { flag: 'brine_retook' }, q: 'Em Marr has a copy now. What will the Bureau do about a copy?', ans: null });
  if (D.feed) D.feed.push(
    { a: 'city', t: 'Your Police: case resolution is at a record high. Most cases are resolved before they are reported.', req: { flag: 'precinct_in' } },
    { a: 'hush', t: 'the chiefs go up the glass stair on thursdays with their faces under their arms. you can see it from the motor pool if you are on your break', req: { flag: 'precinct_in' } },
    { a: 'gordo', t: 'reported my bike stolen. got a case number. the case number has been reported stolen', req: { flag: 'lobby_in' } },
  );
  D.areaSub = Object.assign(D.areaSub || {}, { precinct: 'REPORT ALL SUSPICIOUS QUESTIONS', precinct_lobby: 'PLEASE TAKE A NUMBER', precinct1: 'BY CASE NUMBER ONLY', commandhouse: 'VISITORS ON THURSDAYS', contannex: 'NO PUBLIC. NO PUBLIC ACCESS.' });
})(typeof window !== 'undefined' ? window : globalThis);
