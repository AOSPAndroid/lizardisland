// ============================================================================
// THE RABBIT HOLE: ODD JOBS. Eleven side tasks around the Stacks, Midtown and the Exchange where the bat stays on your
// back: you pick locks, tiptoe over floorboards, wait for somebody to look the other way, lift keys off belts, tune
// radios, piece shredded paper together, take photographs, follow a man without being seen, listen through a wall,
// hunt for a locker code and push crates about. Nobody in these has to be hit.
//   THE SERGEANT'S SOUVENIRS   pick the lock of a police property sergeant's flat, cross the creaky hall, lift the key
//                              off him while he sleeps, get past his mother, take the satchel out of his cabinet
//   THE LOCKSMITH'S APPRENTICE three practice locks, each worse than the last (the prize makes every lock kinder)
//   THE NUMBERS AT 3:33        tune three radios to a station that drifts, then turn the cipher wheel
//   WHAT THE COUNCIL SHREDS    three bags of shreddings, pieced back together
//   ONE HOUR PHOTO             photograph the same grey man in three places
//   THE RED ENVELOPE           follow a courier down Central without being seen, then open the night safe
//   PAPERS, PLEASE             lift three office passes, get one forged, shift the crates in RECORDS (MOSTLY)
//   THE THIN WALL              listen at the window of room 9, and use what you hear on the luggage room
//   NIGHT SHIFT                cross Coldblood Logistics past three night watchmen and hotwire the dispatch printer
//   LOCKER 41                  four numbers a man left on four things, and the locker they open
//   THE PAWNBROKER'S LOUPE     lift the back-room key while he looks at a ring, then crack his safe
// The mini-games are in main.js (creep, tune, shred, photo, decode, and the older ones); somebody keeping watch is an
// npc with a `cam` (game.js camsStep: `cam.caught` names what happens when they see you). Everything is added at the
// end of the maps it touches, with ids. Every person, firm and force here is invented; every theory is true.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, A = D.maps.avalon;
  // In this file things that stand on the floor (P, N, S, L, chests) are written where they ARE, in tiles: 9.5 is the middle
  // of tile 9. (The maps store them half a tile less: the engine adds it back.) Wall things, doors, plates, crates, exits
  // and zones are whole tiles, as everywhere else.
  const H = 0.5;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x: x - H, y: y - H }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x: x - H, y: y - H, face: 'down' }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x: x - H, y: y - H, dir });
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x: x - H, y: y - H, r, col }, o);
  const read = (id, style, title, pages, o) => { D.reads[id] = Object.assign({ style, title, pages: [].concat(pages) }, o); };
  const who = (name, ch) => { (D.portraits = D.portraits || {})[name] = ch; return name; };
  // a side task: it turns up in TASKS when you have been near whoever gives it (or read the JOBS thread on the Burrow)
  const Q = (id, title, near, steps) => D.quests.push({ id, title, side: true, req: { any: [{ flag: 'capers_known' }, { flag: near }, steps[0][1]] }, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const near = (id, x, y, flag, map) => (map || A).objs.push(Z(id, x - 7, y - 4, x + 7, y + 4, { set: flag }));

  // ------------------------------------------------------------------ things you end up carrying
  Object.assign(D.items, {
    cabinetkey: { name: 'A SMALL BRASS KEY', desc: 'Off the belt of Property Sergeant Brack, who did not wake up. Stamped "EVIDENCE 3": the cabinet is in his bedroom, not at the precinct.' },
    redsatchel: { name: 'THE RED SATCHEL', desc: 'A courier\'s satchel, Lower Stacks. Tagged "EXHIBIT 14. MISADVENTURE. CLOSED." It is still full of red envelopes. None of them were ever delivered.' },
    wrench: { name: 'FENWICK\'S TENSION WRENCH', desc: 'A bent sliver of spring steel with forty years of thumb in it. "Feel it, don\'t fight it." Every lock you pick is a little kinder now.' },
    officepass: { name: 'AN OFFICE PASS', stack: true, desc: 'A real lanyard off a real suit. The photo is of nobody in particular. That is the point of the photo.' },
    forgedpass: { name: 'A VISITOR PASS (QUILL\'S WORK)', desc: '"RECORDS. VISITOR. ESCORTED AT ALL TIMES." The laminate is still warm. The escort is implied.' },
    redenvelope: { name: 'A RED ENVELOPE', desc: 'Out of the night safe at the closed bank. "FINAL NOTICE. YOUR ACCOUNT WILL BE CLOSED ON THURSDAY. COLDBLOOD CAPITAL, COLLECTIONS." It is not about money.' },
    swipecard: { name: 'WES\'S SWIPE CARD', desc: '"COLDBLOOD LOGISTICS. DRIVER. NIGHTS." They sacked him and forgot to cancel it. They forget a great deal, on purpose.' },
    weddingring: { name: 'VERA\'S RING', desc: 'A thin gold ring, worn almost through. Inside: "V + A, 1971". The ticket tied to it is dated the day before he disappeared.' },
  });
  // the courier: somebody to follow (a tail for a task borrows a look by name)
  D.portraits = D.portraits || {};

  // ------------------------------------------------------------------ what you find out (every one of them is true)
  Object.assign(D.clues, {
    souvenir_shelf: { kind: 'doc', title: 'THE SERGEANT\'S SHELF', text: 'Property Sergeant Brack keeps forty-one exhibits at home, each from a death the precinct closed as "misadventure". Every tag has a date. Every date is a Thursday.', img: 'photo' },
    final_notice: { kind: 'doc', title: 'A FINAL NOTICE', text: 'A red envelope from the night safe: "YOUR ACCOUNT WILL BE CLOSED ON THURSDAY. COLDBLOOD CAPITAL, COLLECTIONS." No sum is owed. The account is the person.', img: 'stub' },
    numbers_list: { kind: 'doc', title: 'THE 3:33 BROADCAST', text: 'A station that drifts along the dial reads out numbers, then names, then one word: THURSDAY. Ray has eleven years of them. Every name on last year\'s tapes is on a headstone now.', img: 'notes' },
    room9_talk: { kind: 'doc', title: 'ROOM 9', text: 'Two voices in the Hotel Nowhere, reading names off cards and putting them in two piles. "Thursday. Thursday. Not yet. Thursday." One of them stops to complain about the tea.', img: 'notes' },
    shred_minutes: { kind: 'doc', title: 'THE SHREDDED MINUTES', text: 'Council minutes, pieced together: "ITEM 9: AMBIENCE. FOUR HUNDRED PEDESTRIANS, MIDTOWN, DAYS. CARRIED. DO NOT MINUTE THIS." Somebody minuted it, then shredded it.', img: 'stub' },
    crowd_contract: { kind: 'doc', title: 'A CONTRACT IN A LOCKER', text: '"AVALON AMBIENCE LTD. ROLE: PEDESTRIAN (DAYS). You will walk Central Avenue, east then west. You will look at shop windows. You will not arrive anywhere." Signed. Nineteen years of pay slips.', img: 'stub' },
    grey_man_prints: { kind: 'doc', title: 'THE GREY MAN', text: 'Three photographs, three streets, one afternoon: the same man in a grey coat, at the same minute, in all three. Marge has him in the back of strangers\' holiday snaps since 1983. He has not aged a day.', img: 'photo' },
    records_gap: { kind: 'doc', title: 'FORTY-ONE CARDS', text: 'In the back of RECORDS (MOSTLY): forty-one identity cards, forty years, forty-one names. One face. A grey coat in every photograph. The newest card is dated next month.', img: 'photo' },
    depot_manifest: { kind: 'doc', title: 'THE DISPATCH MANIFEST', text: 'Coldblood Logistics, nights: "ESTATE CLEARANCE (PRE-DATED)". Van loads of furniture, clothes and photographs, each booked for collection the Friday after a name. The names are still alive when the vans are booked.', img: 'stub' },
    pawn_ledger: { kind: 'doc', title: 'THE PAWNBROKER\'S LEDGER', text: 'Lombard\'s back-room ledger: rings, watches, medals, each bought the day before its owner vanished. A second column, in another hand: "SOLD ON: C.L. (ESTATES)". He is sent the list a week ahead.', img: 'notes' },
  });
  Object.assign(D.hyps, {
    h_misadventure: { a: 'souvenir_shelf', b: 'final_notice', title: 'A RED ENVELOPE, THEN A THURSDAY', text: 'Coldblood Capital sends a red envelope. A Thursday later you are found, laid out neat. The precinct files you under "misadventure", and the property sergeant takes what you had home.', do: { obs: 3 } },
    h_readout: { a: 'numbers_list', b: 'room9_talk', title: 'THE LIST IS READ OUT FIRST', text: 'The names are chosen in a hotel room, off cards, over bad tea. Then they are read out on the radio at 3:33, so that everybody who needs to know can be ready. Nobody on the list is told.', do: { obs: 3 } },
    h_ambience: { a: 'shred_minutes', b: 'crowd_contract', title: 'THE CROWD IS ON THE PAYROLL', text: 'The city pays four hundred people to walk up and down Midtown and never arrive. A street that looks busy asks fewer questions. The budget line is called AMBIENCE.', do: { obs: 2 } },
    h_greyman: { a: 'grey_man_prints', b: 'records_gap', title: 'ONE WATCHER, FORTY-ONE NAMES', text: 'There is one grey man. He has been in the background of this city since 1983, on three streets at once, under forty-one names, and Records keeps his next card ready.', do: { obs: 4 } },
    h_estates: { a: 'depot_manifest', b: 'pawn_ledger', title: 'THEY BOOK THE VAN BEFORE YOU DIE', text: 'The pawnbroker buys your ring the day before. The van for your furniture is booked the week before that. When Coldblood closes an account, everything in it has already been sold.', do: { obs: 3 } },
  });

  // =================================================================== 1. THE SERGEANT'S SOUVENIRS (Stack Housing 9, flat 3B)
  const ODA = who('ODA MERROW', 'granny'), EUNICE = who('EUNICE BRACK', 'granny');
  D.maps.flat9 = { name: 'FLAT 3B, STACK HOUSING 9', size: [27, 19], theme: 'home', wallH: 10, dark: 0.55, music: 'night',
    paint: [['fill', '#'], ['w', 8, 14, 11, 17], ['w', 9, 18, 10, 18], ['w', 9, 13, 10, 13], ['c', 6, 3, 13, 12], ['c', 14, 9, 14, 10], ['k', 15, 6, 24, 12], ['c', 15, 1, 21, 4], ['c', 16, 5, 17, 5]],
    objs: [
      S('door', 10, 17.2, 'up'), X('out', 9, 18, 'avalon', 'flat9_door', { tw: 2 }), Z('flat9z', 0, 0, 26, 18, { area: 'FLAT 3B' }),
      // the hall: forty years of floorboards, and the door at the end of them
      P('spot', 10, 15.4, { id: 'flat9_boards', act: 'flat9_boards', label: 'TIPTOE', glint: { not: 'flat9_floor' } }),
      { k: 'door', id: 'flat9_inner', kind: 'shutter', x: 9, y: 13, tw: 2, th: 1, when: { flag: 'flat9_floor' } },
      W('calendar', 11, 13, { read: 'flat9_calendar' }), L(10, 16, 26, '#ffcf90'),
      // the living room: the sergeant, asleep in front of the fishing
      P('tv', 9.5, 3.5), P('couch', 9.5, 6.6), N('flat9_sgt', 'cop', 9.5, 7.6, { face: 'up', label: 'LIFT' }), P('sidetable', 12.4, 3.6, { read: 'flat9_table' }),
      P('plant', 6.7, 11.8), W('portrait', 7, 2, { read: 'flat9_photo' }), L(9.5, 5, 34, '#9ad8ff', { flicker: 1 }), L(10, 10.5, 30, '#ffcf90'),
      // the kitchen: his mother, a jigsaw, and a clear view of the doorway
      N('flat9_mum', 'granny', 23.5, 10, { face: 'left', cam: { a: Math.PI, sweep: 0.55, half: 0.3, len: 86, rate: 0.62, hold: 0.3, caught: 'flat9_caught' } }),
      P('table2', 22.1, 10, { read: 'flat9_jigsaw' }), P('fridge', 16.2, 11.7), P('sink', 20.5, 6.7), P('counter', 23, 6.7), L(20, 9.5, 44, '#ffe9b0'),
      // the bedroom: where the precinct's evidence goes when nobody is looking
      P('closet', 15.9, 1.5, { id: 'flat9_cabinet', act: 'flat9_cabinet', label: 'OPEN', glint: { item: 'cabinetkey', not: 'flat9_got' } }), P('bedmessy', 20.4, 2.2),
      P('bookshelf', 18.3, 1.3, { read: 'flat9_shelf' }), L(18, 2.8, 30, '#ffcf90'),
    ] };
  { // the way in: a door on Stack Housing 9, up on the deck, and a lock
    A.paint.push(['D', 144, 41, 144, 41]);
    A.objs.push(X('flat9_in', 144, 41, 'flat9', 'door', { needs: { flag: 'flat9_open' }, deny: 'flat9_lock' }), S('flat9_door', 144.5, 42.6, 'down'), N('cap_oda', 'granny', 147.5, 43.6));
    near('cap_nz_oda', 146, 43, 'near_oda');
  }
  read('flat9_calendar', 'note', 'A CALENDAR', ['POLICE BENEVOLENT FUND. Every Thursday this month has a small tick on it. So has every Thursday last month. So has every Thursday since the calendar started.']);
  read('flat9_table', 'note', 'A SIDE TABLE', ['Four empty bottles, a remote, and a mug that says WORLD\'S MOST THOROUGH. The mug is from his mother.']);
  read('flat9_photo', 'plaque', 'A FRAMED PHOTOGRAPH', ['PROPERTY SERGEANT H. BRACK, TWENTY YEARS\' SERVICE. He is shaking hands with a chief. The chief is not blinking. The chief is not blinking in any of the photographs.']);
  read('flat9_jigsaw', 'note', 'A JIGSAW', ['Two thousand pieces. A lighthouse. She has done all of the sky and none of the lighthouse.', 'One piece is missing. She knows which one. She knows who has it.']);
  read('flat9_shelf', 'book', 'A SHELF OF SOUVENIRS', ['Forty-one things, each with a paper tag. A child\'s shoe. A pair of glasses, one lens. A harmonica. "EXHIBIT 9. MISADVENTURE. CLOSED."', 'He has dusted them. He has put them in date order. Every date is a Thursday.'], { think: ['', 'He keeps them. Why does he keep them?', 'They are not evidence. They are a collection.'] });
  D.scripts.flat9_lock = [
    { if: { item: 'lockpicks' }, say: ['FLAT 3B. "BRACK." A good lock on a bad door: he fitted it himself.'], ui: 'lockpick', pick: { hard: 2, say: ['Click. The door of a policeman\'s flat swings in an inch. It smells of fried onions and brass polish.'], do: { set: 'flat9_open' } } },
    { say: ['FLAT 3B. "BRACK." Locked. A good lock on a bad door.', 'You would need lockpicks. The Kwik Stop on Elm sells a hobby kit, and the old man at KEYS CUT, along the deck, has opinions about it.'] },
  ];
  D.scripts.flat9_boards = [
    { if: { flag: 'flat9_floor' }, say: ['You know which boards are quiet now. You walk them like a hymn.'] },
    { say: ['Forty years of floorboards between you and the inner door. On the other side of it, a man is asleep and his mother is not.', 'Some of the boards are quiet.'], ui: 'creep',
      pick: { hard: 1, title: 'THE HALL FLOOR', say: ['Across. Not a sound. The inner door was only ever on the latch.'], do: { set: 'flat9_floor' }, fail: { say: ['CREEEAK. A voice from the kitchen: "HOLLIS? Is that the pipes?" You stand very still until it is the pipes.'] } } },
  ];
  D.scripts.flat9_sgt = [
    { if: { item: 'cabinetkey' }, say: ['Property Sergeant Brack, asleep. His hand has moved to where the key was. It closes on nothing, and he smiles.'] },
    { say: ['PROPERTY SERGEANT HOLLIS BRACK, asleep in front of a programme about fishing. Uniform trousers. Slippers.', 'On a chain at his belt: one small brass key.'], ui: 'pocket',
      pick: { hard: 2, title: 'LIFT THE KEY', say: ['The chain comes away without a sound. He says "sign here, please" in his sleep, to nobody.'], do: { give: 'cabinetkey' }, fail: { say: ['He opens one eye. It is not looking at you. It is looking at a fish. He goes back to sleep.'] } } },
  ];
  D.scripts.flat9_mum = [{ who: EUNICE, say: ['Oh! Hello, dear. Are you from the precinct? You have the look. They all have the look.', '...You are not from the precinct.'], do: { to: ['avalon', 'flat9_door'], obs: 1 } }];
  D.scripts.flat9_caught = [{ who: EUNICE, say: ['HOLLIS. There is a burglar. ...Hollis. HOLLIS.', '(He does not wake up. He never does. She puts down a piece of sky, takes you by the ear, and walks you to the front door herself. She is very strong.)', 'And wipe your feet next time.'], do: { to: ['avalon', 'flat9_door'], obs: 1 } }];
  D.scripts.flat9_cabinet = [
    { if: { flag: 'flat9_got' }, say: ['The evidence cabinet. Forty exhibits now, and a gap in the dust where the satchel was.'] },
    { if: { item: 'cabinetkey' }, say: ['The brass key turns. A steel evidence cabinet, in a bedroom, between the wardrobe and the bed.', 'Shelf after shelf of tagged things. On the bottom one: a courier\'s red satchel. "EXHIBIT 14. MISADVENTURE. CLOSED."', 'You take it. You look at the rest for longer than you mean to.'], do: { give: 'redsatchel', clue: 'souvenir_shelf', set: 'flat9_got' } },
    { say: ['A steel evidence cabinet, in a bedroom. PRECINCT PROPERTY, it says. It is locked.', 'The key is on a chain on his belt. He is asleep on the other side of his mother.'] },
  ];
  D.scripts.cap_oda = [
    { if: { flag: 'flat9_done' }, who: ODA, say: ['Every envelope in his bag was for somebody on this deck. I took them round myself. Late is better than never.', 'Nobody opened the door. I put them through anyway.'] },
    { if: { item: 'redsatchel' }, who: ODA, say: ['That is his. That is the strap I mended.', '...They told me it was lost. They told me it was never found. It was on a shelf in a policeman\'s bedroom, with a number on it.', 'Take this. It was in his coat. He would want somebody to have it who goes into places.'], do: { take: 'redsatchel', set: 'flat9_done', give: 'heartp', coins: 30 } },
    { if: { not: 'met_cap_oda' }, who: ODA, say: ['My boy was a courier. Red satchel. They found him by the Lower Stacks, laid out neat, and they wrote "misadventure".', 'They kept his bag. For evidence. Then there was no case, and still no bag.',
      'The property sergeant lives up there. Flat 3B. Brack. I have seen him carry things home in a carrier bag. Every Thursday.', 'I am seventy-one and I cannot pick a lock. I have tried. Get me the satchel. I do not care how.'], do: { set: 'met_cap_oda' } },
    { who: ODA, say: ['Flat 3B. Brack. He sleeps like a paid man. His mother does not sleep at all.', 'You will want lockpicks for the door. And quiet feet.'] },
  ];
  Q('flat9', 'THE SERGEANT\'S SOUVENIRS', 'near_oda', [
    ['Talk to the old woman on the deck outside Stack Housing 9.', { flag: 'met_cap_oda' }, 'The Stacks, east of Old Town: up on the housing deck, in front of STACK HOUSING 9.'],
    ['Get a set of lockpicks.', { item: 'lockpicks' }, 'The Kwik Stop on Elm Block sells a hobby kit for $10.'],
    ['Pick the lock of Flat 3B.', { flag: 'flat9_open' }, 'The door of STACK HOUSING 9, on the deck. Walk into it. Press the button when the bar is in the gold: three pins.'],
    ['Get down the hall without a sound.', { flag: 'flat9_floor' }, 'Just inside the flat. Watch which floorboards light up, then walk them in the same order, bottom to top.'],
    ['Lift the cabinet key off the sleeping sergeant.', { item: 'cabinetkey' }, 'He is asleep on the sofa in the first room. Hold LIFT while he is still; let go the moment he twitches.'],
    ['Take the red satchel out of his cabinet.', { item: 'redsatchel' }, 'The bedroom is past the kitchen, and his mother is in the kitchen. Watch the red cone: go through the doorway when it swings away to the south, and turn north at once.'],
    ['Bring the satchel to Oda.', { flag: 'flat9_done' }, 'She is waiting on the deck outside.'],
  ]);

  // =================================================================== 2. THE LOCKSMITH'S APPRENTICE (KEYS CUT, the Stacks)
  const FEN = who('OLD FENWICK', 'gent');
  A.objs.push(N('cap_fenwick', 'gent', 133.5, 42.6),
    W('keypad', 130, 41, { id: 'cap_lock1', act: 'cap_lock1', label: 'PICK' }), W('keypad', 131, 41, { id: 'cap_lock2', act: 'cap_lock2', label: 'PICK' }), W('keypad', 132, 41, { id: 'cap_lock3', act: 'cap_lock3', label: 'PICK' }));
  near('cap_nz_fen', 133, 43, 'near_fenwick');
  const LOCKS = [['A BRASS PADLOCK', 'Three pins and a spring you could sneeze open. Fenwick uses it to keep his sandwiches honest.', 'Click. "Aye, well. My nephew can do that one, and he is a dentist."'],
    ['A DEADBOLT ON A BOARD', 'Five pins, one of them a liar. It came off the back door of a bank that closed.', 'Click. He stops chewing. "...Do that again. No. Don\'t. I saw it."'],
    ['THE BLACK ONE', 'No maker\'s name. No keyhole you would call a keyhole. He bought it off a man who was glad to see it go.', 'Click. It sounds like something giving up. Fenwick takes his cap off.']];
  LOCKS.forEach(([title, look, win], k) => {
    const f = 'cap_lock' + (k + 1), before = k ? 'cap_lock' + k : 'met_cap_fenwick';
    D.scripts[f] = [
      { if: { flag: f }, say: [title + '. Open. It hangs there looking embarrassed.'] },
      { if: { item: 'lockpicks', flag: before }, say: [title + '. ' + look], ui: 'lockpick', pick: { hard: k + 1, say: [win], do: { set: f } } },
      { if: { flag: before }, say: [title + '.', 'You have nothing to pick it with. The Kwik Stop on Elm sells a hobby kit. Fenwick calls it "a toothpick with ideas".'] },
      { say: [title + ', screwed to the shop front. ' + (k ? 'The one before it first. He is watching.' : 'The old man beside it clears his throat. Ask first.')] },
    ];
  });
  D.scripts.cap_fenwick = [
    { if: { flag: 'cap_fenwick_done' }, who: FEN, say: ['Feel it, don\'t fight it. That is the whole trade. That and never telling anybody your real name.', 'Fenwick is not my real name.'] },
    { if: { flag: 'cap_lock3' }, who: FEN, say: ['Forty years I have had that black one on the wall. Nobody. Not the fire brigade. Not my wife, and she could open anything.', 'Here. My own wrench. My thumb wore that dip in it. Every lock in this city is easier with it, and there are locks in this city that ought to worry.'], do: { give: 'wrench', set: 'cap_fenwick_done', coins: 20 } },
    { if: { not: 'met_cap_fenwick' }, who: FEN, say: ['KEYS CUT. HEELS DONE. LOCKS, OPINIONS. I am closed. I have been closed since the Blackout. I just like the chair.', 'You have burglar\'s hands. That is a compliment, where I come from.',
      'Three locks on my wall. A soft one, a hard one, and one I do not talk about. Open all three with your own picks and I will give you something worth more than a key.'], do: { set: 'met_cap_fenwick' } },
    { who: FEN, say: ['Left to right. Soft, hard, and the black one. Bring your own picks: I do not lend. People do not bring them back. People do not come back.'] },
  ];
  Q('locksmith', 'THE LOCKSMITH\'S APPRENTICE', 'near_fenwick', [
    ['Talk to the old man outside KEYS CUT.', { flag: 'met_cap_fenwick' }, 'The Stacks, up on the housing deck, at the west end.'],
    ['Get a set of lockpicks.', { item: 'lockpicks' }, 'The Kwik Stop on Elm Block sells a hobby kit for $10.'],
    ['Open his three practice locks.', { flag: ['cap_lock1', 'cap_lock2', 'cap_lock3'] }, 'On the wall of KEYS CUT, left to right. Each one is quicker and tighter than the last. A miss drops a pin.'],
    ['Tell Fenwick.', { flag: 'cap_fenwick_done' }, 'He is still in his chair.'],
  ]);

  // =================================================================== 3. THE NUMBERS AT 3:33 (Midtown south, ANTENNAS)
  const RAY = who('RAY (CALLSIGN: NOBODY)', 'tech');
  A.objs.push(N('cap_ray', 'tech', 234.5, 73.6),
    P('radio', 243.5, 73.4, { id: 'cap_radio1', act: 'cap_radio1', label: 'TUNE' }), P('radio', 252.5, 21.4, { id: 'cap_radio2', act: 'cap_radio2', label: 'TUNE' }), P('radio', 204.5, 45.4, { id: 'cap_radio3', act: 'cap_radio3', label: 'TUNE' }));
  near('cap_nz_ray', 235, 74, 'near_ray');
  const RADIOS = [['A set on the launderette\'s step, left on for the dryers.', ['"...seven. Four. Four. Nine."', '"...nine. One. One. Three."', '"...end of group."']],
    ['A set on the arcade\'s windowsill, between two dead flies.', ['"...Ashdown, P."', '"...Merrow, T."', '"...Tolliver, the younger."']],
    ['A set on the sill of number 201. Nobody lives at number 201.', ['"...all of the above."', '"...Thursday."', '"...This concludes the list. Goodnight, Ray."']]];
  RADIOS.forEach(([look, lines], k) => {
    const f = 'cap_tune' + (k + 1);
    D.scripts['cap_radio' + (k + 1)] = [
      { if: { flag: f }, say: ['Hiss. The station has drifted off again. You have what it said.'] },
      { if: { flag: 'met_cap_ray' }, say: [look, 'Hiss, and under the hiss, a voice that will not hold still.'], ui: 'tune', pick: { hard: k ? 2 : 1, lines, say: [k === 2 ? 'It said his name. It said goodnight to him, by name.' : 'You write it down the way Ray showed you.'], do: { set: f } } },
      { say: [look, 'It is hissing to itself.'] },
    ];
  });
  D.scripts.cap_ray = [
    { if: { flag: 'cap_numbers_done' }, who: RAY, say: ['Eleven years I have been writing them down. I thought it was a code. It is not a code. It is a rota.', 'It said goodnight to me. So it knows I listen. So I am going to keep listening, very politely, for as long as I am allowed.'] },
    { if: { flag: ['cap_tune1', 'cap_tune2', 'cap_tune3'] }, who: RAY, say: ['You got all three. Numbers, then names, then the day. Same as always.', 'The numbers are the only bit I never cracked. Here. My wheel. You turn it, I can\'t look.'], ui: 'decode',
      pick: { word: 'COLLECT THURSDAY', title: 'RAY\'S CIPHER WHEEL', say: ['COLLECT THURSDAY.', 'Ray does not say anything for a while. Then he takes a shoebox of cassettes out of his coat and counts the names he recognises.', '"All of them," he says. "Every one I ever taped."'], do: { clue: 'numbers_list', set: 'cap_numbers_done', give: 'heartp', coins: 25 } } },
    { if: { not: 'met_cap_ray' }, who: RAY, say: ['Shh. Not here. ...Here is fine. Nobody listens to a man outside an aerial shop.', 'There is a station. 3:33, most nights. It will not stay put on the dial: you have to hold it. Numbers, then names, then one word.',
      'I can only be at one set. There are three it comes in on round here: the launderette step along this street, the arcade window on the north street, the sill of number 201 on Central.', 'Hold the dial on it at all three and tell me what it says. I will do the sums. I am very good at sums. I used to be a person who was good at sums.'], do: { set: 'met_cap_ray' } },
    { who: RAY, say: ['Three sets. The launderette step, the arcade window, the sill of 201. Hold to turn the dial up, let go and it slips back. Stay on the voice.'] },
  ];
  Q('numbers', 'THE NUMBERS AT 3:33', 'near_ray', [
    ['Talk to the man outside ANTENNAS.', { flag: 'met_cap_ray' }, 'Midtown, the south street: the shop with the aerials.'],
    ['Hold the station on all three radios.', { flag: ['cap_tune1', 'cap_tune2', 'cap_tune3'] }, 'Hold the button to push the needle up the dial; let go and it slides back. Keep it on the drifting band until you have heard it all.'],
    ['Bring what it said to Ray, and turn his wheel.', { flag: 'cap_numbers_done' }, 'Back outside ANTENNAS. Turn the wheel until the nonsense is words.'],
  ]);

  // =================================================================== 4. WHAT THE COUNCIL SHREDS (the Avalon Times, north street)
  const ASH = who('ASHBY, NIGHT DESK', 'clerk');
  A.objs.push(N('cap_ashby', 'clerk', 236.5, 21.6),
    P('sacks', 219.6, 73.4, { id: 'cap_bag1', act: 'cap_bag1', label: 'SEARCH' }), P('sacks', 223.5, 45.4, { id: 'cap_bag2', act: 'cap_bag2', label: 'SEARCH' }), P('sacks', 308.6, 45.4, { id: 'cap_bag3', act: 'cap_bag3', label: 'SEARCH' }));
  near('cap_nz_ash', 237, 22, 'near_ashby');
  const BAGS = [['Outside RECORDS (MOSTLY)', 'ITEM NINE AMBIENCE'], ['Outside the council annex', 'FOUR HUNDRED PEDESTRIANS'], ['Outside the closed bank', 'DO NOT MINUTE THIS']];
  BAGS.forEach(([where, text], k) => {
    const f = 'cap_shred' + (k + 1);
    D.scripts['cap_bag' + (k + 1)] = [
      { if: { flag: f }, say: ['A bag of shreddings. You have had the good page out of it.'] },
      { if: { flag: 'met_cap_ashby' }, say: [where + ': a clear sack of shredded paper, put out for a van that only comes at night.', 'Most of it is confetti. One page went through the long way: strips.'], ui: 'shred', pick: { hard: k + 1, text, say: ['"' + text + '."', 'You fold the strips into your notebook in order.'], do: { set: f } } },
      { say: [where + ': a clear sack of shredded paper. Somebody shreds a great deal, for a city where nothing happens.'] },
    ];
  });
  D.scripts.cap_ashby = [
    { if: { flag: 'cap_shred_done' }, who: ASH, say: ['We ran it on page eleven, under the tide tables. Nobody wrote in.', 'Four hundred people read it on Central Avenue, at a walk, eastbound. I watched them. Not one of them looked up.'] },
    { if: { flag: ['cap_shred1', 'cap_shred2', 'cap_shred3'] }, who: ASH, say: ['"Item nine: ambience. Four hundred pedestrians. Do not minute this."', 'Somebody minuted it. Then somebody shredded it. That is two more decisions than this council has made in public since 1999.', 'Here. The paper pays on publication. It is not much. It never is.'], do: { clue: 'shred_minutes', set: 'cap_shred_done', coins: 45 } },
    { if: { not: 'met_cap_ashby' }, who: ASH, say: ['Night desk. I am the night desk. There was a day desk. He took a job with the council, and now he waves at me from across the street and never crosses it.', 'The council shreds every Tuesday. Three sacks: outside Records on the south street, outside their annex on Central, outside the closed bank.',
      'Their shredder is cheap. One page in a hundred goes through in strips, not crumbs. Find the strips. Put them back together. I would do it, but I am the whole newspaper.'], do: { set: 'met_cap_ashby' } },
    { who: ASH, say: ['Three sacks. Records, the annex on Central, the closed bank. Tap two strips to swap them. When it reads, it reads.'] },
  ];
  Q('shredder', 'WHAT THE COUNCIL SHREDS', 'near_ashby', [
    ['Talk to the reporter outside the AVALON TIMES.', { flag: 'met_cap_ashby' }, 'Midtown, the north street.'],
    ['Piece together the page in each of the three sacks.', { flag: ['cap_shred1', 'cap_shred2', 'cap_shred3'] }, 'Outside RECORDS (MOSTLY) on the south street, the council annex on Central, and the closed bank. Tap two strips to swap them.'],
    ['Bring the pages to Ashby.', { flag: 'cap_shred_done' }, 'Outside the AVALON TIMES.'],
  ]);

  // =================================================================== 5. ONE HOUR PHOTO (Central Avenue)
  const MARGE = who('MARGE, PHOTO 1HR', 'librarian');
  A.objs.push(N('cap_marge', 'librarian', 267.5, 45.6),
    P('spot', 306.5, 48.5, { id: 'cap_spot1', act: 'cap_spot1', label: 'WATCH', glint: { flag: 'met_cap_marge', not: 'cap_shot1' } }), P('spot', 246.5, 48.5, { id: 'cap_spot2', act: 'cap_spot2', label: 'WATCH', glint: { flag: 'met_cap_marge', not: 'cap_shot2' } }),
    P('spot', 260.5, 24.5, { id: 'cap_spot3', act: 'cap_spot3', label: 'WATCH', glint: { flag: 'met_cap_marge', not: 'cap_shot3' } }));
  near('cap_nz_marge', 267, 46, 'near_marge');
  const SPOTS = [['Across the road from the closed bank.', 'The bank\'s upstairs windows. Somebody in a grey coat is walking the corridor behind them, in no hurry.'], ['Across the road from the post office.', 'The sorting room windows. A grey coat goes past them, the same way, at the same pace.'],
    ['The far kerb of the north street.', 'The windows over the arcade. A grey coat. You check your watch. It is the same minute it was at the bank.']];
  SPOTS.forEach(([where, look], k) => {
    const f = 'cap_shot' + (k + 1);
    D.scripts['cap_spot' + (k + 1)] = [
      { if: { flag: f }, say: [where + ' You have this one on the roll.'] },
      { if: { item: 'camera', flag: 'met_cap_marge' }, say: [where, look], ui: 'photo', pick: { hard: k ? 2 : 1, need: 3, say: ['Three frames. He did not look round. People like him never need to.'], do: { set: f } } },
      { if: { flag: 'met_cap_marge' }, say: [where + ' A good place to watch from.', 'You have nothing to take a picture with. There is a camera in the WAVE 9 newsroom.'] },
      { say: [where + ' A good place to watch from, if you had something to watch for.'] },
    ];
  });
  D.scripts.cap_marge = [
    { if: { flag: 'cap_photo_done' }, who: MARGE, say: ['I have stopped looking for him in the prints. I look for the photographs he is not in. There are four. In forty years.', 'I keep those in the safe.'] },
    { if: { flag: ['cap_shot1', 'cap_shot2', 'cap_shot3'] }, who: MARGE, say: ['One hour. Sit. ...There.', 'The bank. The post office. The arcade. Same coat. Same man. And look at the clocks in the windows, love. All three say the same minute.', 'I have him behind a wedding in 1983. Behind a school sports day in 1991. He has not aged. He has not changed his coat. Take these. I do not want them in the shop.'], do: { clue: 'grey_man_prints', set: 'cap_photo_done', coins: 40 } },
    { if: { not: 'met_cap_marge' }, who: MARGE, say: ['PHOTO 1HR. It takes three days. The sign was here when I bought the place.', 'I develop this whole city\'s holidays. Birthdays. Dogs. And in the back of every tenth one, behind the cake or the dog, the same man in a grey coat. Since before I was here.',
      'He walks past upstairs windows. The bank, the post office, over the arcade. Go and stand across the road from each and get me three clean frames. I want one roll where he is the subject.', 'You will need a camera. And steady hands. He does not stop for anybody.'], do: { set: 'met_cap_marge' } },
    { who: MARGE, say: ['Across the road from the bank, across from the post office, the far kerb of the north street. Wait until he is in your frame, at a window. Then snap.'] },
  ];
  Q('stakeout', 'ONE HOUR PHOTO', 'near_marge', [
    ['Talk to the woman outside PHOTO 1HR.', { flag: 'met_cap_marge' }, 'Midtown, Central Avenue.'],
    ['Photograph the grey man from all three spots.', { flag: ['cap_shot1', 'cap_shot2', 'cap_shot3'] }, 'The three sparkles: across from the closed bank, across from the post office, the far kerb of the north street. You need the camera. SNAP when he is inside your frame, at a window.'],
    ['Take the roll back to Marge.', { flag: 'cap_photo_done' }, 'Outside PHOTO 1HR.'],
  ]);

  // =================================================================== 6. THE RED ENVELOPE (the post office to the closed bank)
  const INES = who('INES, POST OFFICE (NIGHTS)', 'janitor');
  A.objs.push(N('cap_ines', 'janitor', 249.5, 45.6), W('keypad', 305, 44, { id: 'cap_nightsafe', act: 'cap_nightsafe', label: 'OPEN' }));
  near('cap_nz_ines', 250, 46, 'near_ines');
  const TAIL = { type: 'mailman', name: 'THE COURIER', path: [[246, 45], [247, 48], [310, 48], [310, 47], [306, 45]], do: { set: 'courier_seen' }, end: 'HE POSTS A RED ENVELOPE INTO THE BANK\'S NIGHT SAFE, AND WALKS ON.', made: 'NOT TONIGHT.' };
  D.scripts.cap_ines = [
    { if: { flag: 'cap_env_done' }, who: INES, say: ['Thursday. Well. I have mopped that sorting room for thirty years and never once seen the sea.', 'I have taken the day off. First one. They said: which Thursday? I said: I think you know.'] },
    { if: { item: 'redenvelope' }, who: INES, say: ['Give it here. I know that red. I sweep up the offcuts.', '..."Final notice. Your account will be closed on Thursday." And the name on the front.', 'That is my name. That is my flat number. I do not have an account. I have a mop.', 'Take this for your trouble. I am not going to need all of it.'], do: { take: 'redenvelope', clue: 'final_notice', set: 'cap_env_done', coins: 50 } },
    { if: { flag: 'courier_seen' }, who: INES, say: ['The night safe. At a bank that shut in \'99. So somebody still empties it.', 'It has a dial. I have seen you with dials. Go and see what he posts.'] },
    { if: { not: 'met_cap_ines' }, who: INES, say: ['You. You look like you follow things.', 'Every night a courier comes out of my sorting room with a red satchel that never came in through the front. He does not post in our boxes. He walks east.',
      'I cannot follow him: he knows my face. Go after him. Stay back, and when he looks over his shoulder, do not be where he is looking.', 'There. That is him now.'], do: { set: 'met_cap_ines', tail: TAIL } },
    { who: INES, say: ['Here he comes again. Stay well back. When he stops to look round, be behind something, or be far away.'], do: { tail: TAIL } },
  ];
  D.scripts.cap_nightsafe = [
    { if: { flag: 'cap_env' }, say: ['The night safe of a bank that closed in 1999. Empty. It will not be empty tomorrow.'] },
    { if: { flag: 'courier_seen' }, say: ['NIGHT SAFE. DEPOSITS ONLY. The bank shut in 1999. The dial has been oiled this week.'], ui: 'safe', pick: { hard: 2, title: 'THE NIGHT SAFE', say: ['The drum turns over. One red envelope, still warm from his hand.', 'There is a name on the front. You know the name.'], do: { give: 'redenvelope', set: 'cap_env' } } },
    { say: ['NIGHT SAFE. DEPOSITS ONLY. The bank shut in 1999. Somebody has oiled the dial.'] },
  ];
  Q('courier', 'THE RED ENVELOPE', 'near_ines', [
    ['Talk to the cleaner outside the post office.', { flag: 'met_cap_ines' }, 'Midtown, Central Avenue, just east of the post office door.'],
    ['Follow the courier without being seen.', { flag: 'courier_seen' }, 'Talk to Ines to pick him up again. Stay well behind him. When the eye shows over his head he is looking back: be far away, or out of sight.'],
    ['Open the night safe at the closed bank.', { item: 'redenvelope' }, 'On the wall of BANK (CLOSED), east along Central. Stop the needle on the gold notch, three times.'],
    ['Take the envelope to Ines.', { flag: 'cap_env_done' }, 'Outside the post office.'],
  ]);

  // =================================================================== 7. PAPERS, PLEASE (BOOKS (USED), and RECORDS (MOSTLY))
  const QUILL = who('MADAME QUILL', 'lady');
  D.maps.recordsroom = { name: 'RECORDS (MOSTLY)', size: [24, 12], theme: 'archive', wallH: 11, dark: 0.5, music: 'library',
    paint: [['fill', '#'], ['c', 1, 1, 16, 10], ['c', 7, 11, 8, 11], ['c', 17, 5, 17, 6], ['c', 18, 3, 22, 8]],
    objs: [
      S('door', 8, 10.5, 'up'), X('out', 7, 11, 'avalon', 'records_door', { tw: 2 }), Z('recordsz', 1, 1, 16, 10, { set: 'records_in', area: 'RECORDS (MOSTLY)' }),
      { k: 'push', id: 'rec_block1', kind: 'crate', x: 9, y: 3, puzzle: true }, { k: 'plate', id: 'rec_plate1', x: 5, y: 3, set: 'rec_p1' },
      { k: 'push', id: 'rec_block2', kind: 'crate', x: 12, y: 4, puzzle: true }, { k: 'plate', id: 'rec_plate2', x: 12, y: 8, set: 'rec_p2' },
      { k: 'door', id: 'rec_door', kind: 'shutter', x: 17, y: 5, tw: 1, th: 2, when: { flag: ['rec_p1', 'rec_p2'] } },
      P('cabinet', 2, 1.4), P('cabinet', 3.4, 1.4), P('cabinet', 14, 1.4), P('cabinet', 15.4, 1.4), P('bookshelf', 2.2, 10), P('bookshelf', 15, 10), W('notice', 8, 0, { read: 'rec_notice' }),
      P('desk2', 20.5, 3.7, { id: 'rec_cards', act: 'rec_cards', label: 'LOOK', glint: { noClue: 'records_gap' } }), { k: 'chest', id: 'rec_chest', x: 21.4 - H, y: 7.6 - H, give: 'heartp', big: true },
      L(5, 5.5, 44, '#ffe0a0'), L(12, 5.5, 44, '#ffe0a0'), L(20, 5.5, 34, '#c8e0ff'),
    ] };
  A.paint.push(['D', 217, 72, 217, 72]);
  A.objs.push(X('records_in', 217, 72, 'recordsroom', 'door', { needs: { item: 'forgedpass' }, deny: 'records_deny' }), S('records_door', 217.5, 73.6, 'down'), N('cap_quill', 'lady', 268.5, 21.6),
    N('cap_suit1', 'suit', 284.5, 21.6, { label: 'LIFT' }), N('cap_suit2', 'suit', 299.5, 45.6, { label: 'LIFT' }), N('cap_suit3', 'suit', 252.5, 73.6, { label: 'LIFT' }));
  near('cap_nz_quill', 268, 22, 'near_quill');
  read('rec_notice', 'notice', 'A NOTICE', ['"THE WEIGHING FLOOR IS A FIRE SAFETY MEASURE. A FULL CRATE ON EACH PLATE RELEASES THE BACK ROOM. RETURN THE CRATES AFTERWARDS."', 'Nobody has ever returned the crates afterwards.']);
  D.scripts.records_deny = [{ say: ['RECORDS (MOSTLY). A turnstile and a slot for a pass: "VISITORS BY ARRANGEMENT. ARRANGEMENTS BY RECORDS."', 'You would need a pass. Somebody round here must make them.'] }];
  D.scripts.rec_cards = [
    { if: { clue: 'records_gap' }, say: ['Forty-one cards, one face. You put them back in date order. It seems important to leave them tidy.'] },
    { say: ['A card index in a drawer marked STAFF (FIELD). Forty-one identity cards, rubber-banded.', 'Forty-one names. Forty years. One face, in a grey coat, in every photograph.', 'The newest card is dated next month. The photograph has already been taken.'], do: { clue: 'records_gap' } },
  ];
  const SUITS = [['A man in a good suit, smoking outside the pharmacy, reading the back of the packet.', 1], ['A woman in a better suit, on the phone to somebody she is winning against.', 2], ['A man in the best suit on the street, doing nothing at all, expensively.', 3]];
  SUITS.forEach(([look, hard], k) => {
    const id = 'cap_suit' + (k + 1), f = 'cap_lift' + (k + 1);
    who('A SUIT', 'suit');
    D.scripts[id] = [
      { if: { flag: f }, say: ['They pat the pocket where the pass was. They frown. They decide it is in the other jacket.'] },
      { if: { flag: 'met_cap_quill' }, say: [look, 'A pass on a lanyard, tucked in the breast pocket.'], ui: 'pocket', pick: { hard, title: 'LIFT THE PASS', say: ['The lanyard comes out like a ribbon from a hat.'], do: { give: 'officepass', set: f }, fail: { say: ['They look straight at you. You ask them the time. They tell you, and it is wrong.'] } } },
      { who: 'A SUIT', say: ['Do I know you? No. I would have been told.'] },
    ];
  });
  D.scripts.cap_quill = [
    { if: { item: 'forgedpass' }, who: QUILL, say: ['RECORDS (MOSTLY), on the south street. Hold it up, do not let them hold it. Laminate remembers fingers.', 'And mind the crates. They make everybody move the crates.'] },
    { if: { has: { officepass: 3 } }, who: QUILL, say: ['Three. Real ones. Feel that? That weight? You cannot fake that weight, so I do not. I just move it.', 'One photograph off this, the stripe off that, the chip from the third... and a visitor is born. Welcome to the world, dear. You are escorted at all times.'], do: { take: ['officepass', 'officepass', 'officepass'], give: 'forgedpass', set: 'cap_quill_done', coins: 10 } },
    { if: { not: 'met_cap_quill' }, who: QUILL, say: ['BOOKS, USED. Also: passports, used. References, used. A degree, if you are not fussy which.', 'I am an artist. I am the last person in this city who makes something by hand, and what I make is other people.',
      'You want to get into Records. Everybody does, once. Bring me three real office passes and I will press you a visitor out of them. Suits carry them in the breast pocket. One by the pharmacy up the street, one outside the Times on Central, one by the shoe shop on the south street.', 'Lift, dear. Do not ask. Asking is how you end up in Records the other way.'], do: { set: 'met_cap_quill' } },
    { who: QUILL, say: ['Three passes. The pharmacy up this street, the Times on Central, the shoe shop on the south street. Lift while they look away. Let go when they twitch.'] },
  ];
  Q('forger', 'PAPERS, PLEASE', 'near_quill', [
    ['Talk to the woman outside BOOKS (USED).', { flag: 'met_cap_quill' }, 'Midtown, the north street, east end.'],
    ['Lift three office passes.', { has: { officepass: 3 } }, 'Three suits: by the pharmacy on the north street, outside the Avalon Times on Central, by the shoe shop on the south street. Hold LIFT while they look away; let go when they twitch.'],
    ['Have Quill make you a visitor pass.', { item: 'forgedpass' }, 'Outside BOOKS (USED).'],
    ['Get into RECORDS (MOSTLY).', { flag: 'records_in' }, 'Midtown, the south street. The pass opens the door.'],
    ['Find what Records keeps in the back.', { clue: 'records_gap' }, 'The back room opens when there is a crate on each floor plate. Walk into a crate to push it. If one gets stuck, press USE on it to put it back.'],
  ]);

  // =================================================================== 8. THE THIN WALL (the Hotel Nowhere)
  const PORTER = who('THE DAY PORTER', 'butler');
  A.objs.push(N('cap_porter', 'butler', 313.5, 45.6), W('litwindow', 315, 44, { id: 'cap_room9', act: 'cap_room9', label: 'LISTEN' }), W('keypad', 312, 44, { id: 'cap_luggage', act: 'cap_luggage', label: 'CODE' }));
  near('cap_nz_porter', 314, 46, 'near_porter');
  D.scripts.cap_room9 = [
    { if: { clue: 'room9_talk' }, say: ['The window of room 9. They are still sorting. It is a long list.'] },
    { if: { flag: 'met_cap_porter' }, say: ['The ground-floor window of room 9. The curtain is shut and the sash is not, quite.', 'You put the porter\'s glass to the frame.'], ui: 'tune',
      pick: { hard: 2, title: 'LISTEN IN', hint: 'Hold to press the glass closer. Let go and it slips. Stay where the voices are.', on: 'There. Voices.',
        lines: ['"Thursday. Thursday. Not yet. Thursday."', '"This tea is a disgrace. Thursday."', '"Put the finished ones in the luggage room. Two, two, zero, nine."', '"...Is somebody at the window?"'],
        say: ['You are already walking. You do not remember starting.', 'Two, two, zero, nine.'], do: { clue: 'room9_talk', set: 'cap_heard' } } },
    { say: ['A ground-floor window, lit, curtain shut. Somebody inside is counting, or reading a list.'] },
  ];
  D.scripts.cap_luggage = [
    { if: { flag: 'cap_luggage' }, say: ['The luggage room. You have seen inside it. Once was enough.'] },
    { say: ['LUGGAGE ROOM. A keypad, the 2 and the 9 worn smooth.'], ui: 'keypad', code: '2209', ok: { set: 'cap_luggage', coins: 45, give: 'heartp' }, okSay: 'CLICK. Shelves of small boxes, each with a name card. In an unlabelled one: $45 and a piece of heart. You take those. You do not open the others.' },
  ];
  D.scripts.cap_porter = [
    { if: { flag: 'cap_luggage' }, who: PORTER, say: ['You have been in the luggage room. I can tell. People come out of it walking more carefully.', 'I have never looked. I am the day porter. Looking is a night job.'] },
    { if: { flag: 'cap_heard' }, who: PORTER, say: ['You heard them. Good. Then you know more than I do, and I would like to keep it that way.', 'The luggage room is the keypad at the west end of the front. I do not know the code. I have made a point of it.'] },
    { if: { not: 'met_cap_porter' }, who: PORTER, say: ['Hotel Nowhere. Nine rooms. Eight of them have been empty since I started, and room 9 has never once checked out.', 'Two gentlemen. They have tea sent in and the cups come back clean. They talk all day. One word in four is a day of the week.',
      'I cannot listen. I am staff. But you could borrow this glass, and their window is the lit one, just along the wall, and I could be looking the other way. I am very good at it.'], do: { set: 'met_cap_porter' } },
    { who: PORTER, say: ['The lit window, just along the front. Glass to the frame. Hold it steady where the voices are.'] },
  ];
  Q('thinwall', 'THE THIN WALL', 'near_porter', [
    ['Talk to the porter outside the HOTEL NOWHERE.', { flag: 'met_cap_porter' }, 'Midtown, the east end of Central Avenue.'],
    ['Listen at the window of room 9.', { clue: 'room9_talk' }, 'The lit window along the hotel front. Hold to press the glass closer; let go and it slips. Stay where the voices are until they have said it all.'],
    ['Open the luggage room.', { flag: 'cap_luggage' }, 'The keypad at the west end of the hotel front. They said the code out loud.'],
  ]);

  // =================================================================== 9. NIGHT SHIFT (Coldblood Logistics, the Exchange)
  const WES = who('WES, DRIVER (SACKED)', 'mailman'), WATCH = who('A NIGHT WATCHMAN', 'janitor');
  const watch = (id, x, y, a, rate) => N(id, 'janitor', x, y, { face: a > 0 ? 'down' : 'up', cam: { a, sweep: 0.72, half: 0.3, len: 66, rate, hold: 0.2, caught: 'depot_caught' } });   // (quick eyes: you cannot just run across)
  D.maps.depot = { name: 'COLDBLOOD LOGISTICS (NIGHTS)', size: [34, 18], theme: 'factory', wallH: 12, dark: 0.62, music: 'tense',
    paint: [['fill', '#'], ['m', 1, 7, 4, 10], ['m', 2, 11, 3, 13], ['m', 5, 8, 26, 9], ['m', 8, 2, 10, 7], ['m', 15, 10, 17, 15], ['m', 22, 2, 24, 7], ['n', 27, 5, 31, 12]],
    objs: [
      S('door', 3, 10.5, 'up'), X('out', 2, 13, 'avalon', 'depot_door', { tw: 2 }), Z('depotz', 0, 0, 33, 17, { area: 'COLDBLOOD LOGISTICS' }),
      W('notice', 2, 6, { read: 'depot_sign' }), L(2.5, 8.5, 26, '#c8e0ff'),
      watch('depot_w1', 9.5, 2.7, Math.PI / 2, 0.5), watch('depot_w2', 16.5, 14.4, -Math.PI / 2, 0.62), watch('depot_w3', 23.5, 2.7, Math.PI / 2, 0.74),
      P('rack', 8.4, 2.5), P('rack', 10.6, 2.5), P('rack', 15.4, 14.6), P('rack', 17.6, 14.6), P('rack', 22.4, 2.5), P('rack', 24.6, 2.5),
      L(9.5, 5, 30, '#ffb060'), L(16.5, 12, 30, '#ffb060'), L(23.5, 5, 30, '#ffb060'), L(13, 8.5, 22, '#8090b0'), L(20, 8.5, 22, '#8090b0'),
      P('copier', 30.4, 6.6, { id: 'depot_printer', act: 'depot_printer', label: 'HOTWIRE', glint: { not: 'depot_done' } }), P('desk2', 29.4, 11.4, { read: 'depot_desk' }), P('cabinet', 27.8, 5.5), W('notice', 29, 4, { read: 'depot_rota' }), L(29, 8.5, 40, '#ffe0a0'),
    ] };
  { // the shut front of COLDBLOOD LOGISTICS: its painted door becomes a notice where it hangs, and a staff door opens beside it
    const sd = A.objs.find(o => o.kind === 'shutdoor' && o.x === 401 && o.y === 70);
    if (sd) Object.assign(sd, { kind: 'notice', read: 'depot_front' });
    A.paint.push(['D', 404, 70, 404, 70]);
    A.objs.push(X('depot_in', 404, 70, 'depot', 'door', { needs: { item: 'swipecard' }, deny: 'depot_deny' }), S('depot_door', 404.5, 71.6, 'down'), N('cap_wes', 'mailman', 398.5, 71.6));
    near('cap_nz_wes', 400, 72, 'near_wes');
  }
  read('depot_front', 'notice', 'COLDBLOOD LOGISTICS', ['"GOODS IN: NEVER. GOODS OUT: NIGHTS. STAFF: USE THE SIDE DOOR. EVERYBODY ELSE: THERE IS NO SIDE DOOR."', 'There is a side door. It has a card reader.']);
  read('depot_sign', 'notice', 'NIGHT STAFF', ['"THREE WATCHMEN, ONE TO AN AISLE. IF YOU SEE ANYBODY, WALK THEM OUT. IF YOU SEE ANYTHING, YOU DID NOT."', 'Underneath, in biro: "they only look down their own aisle. ask me how i know. - W."']);
  read('depot_rota', 'notice', 'COLLECTIONS ROTA', ['"FRIDAYS: ESTATE CLEARANCE. THURSDAYS: NO VANS OUT. (THURSDAY IS NOT OUR DEPARTMENT.)"']);
  read('depot_desk', 'paper', 'THE DISPATCHER\'S DESK', ['A flask, a pools coupon, and a seating plan for a retirement do. Every name on the plan has a line through it but one.']);
  D.scripts.depot_deny = [{ say: ['A staff door on the side of COLDBLOOD LOGISTICS, with a card reader. Red light.', 'The man in the driver\'s jacket along the wall is watching you try it.'] }];
  D.scripts.depot_caught = [{ who: WATCH, say: ['OI. ...Oh. You are not one of ours. Good. I do not have a form for one of ours.', '(He walks you to the door with a hand on your collar and puts you out like a cat. He does not ask a single question. He has been told not to have any.)'], do: { to: ['avalon', 'depot_door'], obs: 1 } }];
  ['depot_w1', 'depot_w2', 'depot_w3'].forEach(id => { D.scripts[id] = D.scripts.depot_caught; });
  D.scripts.depot_printer = [
    { if: { flag: 'depot_done' }, say: ['The printer has gone back to sleep. You have what it had to say.'] },
    { say: ['The dispatch printer. Somebody has pulled its lead out of the wall and cut the plug off, to be sure.', 'The manifest for the week is still in its head.'], ui: 'wires', pick: { hard: 2, title: 'HOTWIRE THE PRINTER', say: ['It wakes with a noise like a man clearing his throat, and prints one page.', '"ESTATE CLEARANCE (PRE-DATED). COLLECT FRIDAY." A column of addresses. A column of names. The names are still alive.'], do: { clue: 'depot_manifest', set: 'depot_done' } } },
  ];
  D.scripts.cap_wes = [
    { if: { flag: 'cap_wes_done' }, who: WES, say: ['Pre-dated. I drove that van six years and never read the top of the sheet. You just read the address.', 'I have read the addresses now. One of them is my sister\'s. I am going round there. I am going to help her move, quickly, to nowhere I know about.'] },
    { if: { flag: 'depot_done' }, who: WES, say: ['You got it to print? In there? Past all three of them?', '...That is my round. That is this Friday. Those people are not dead. I had tea with one of them on Tuesday.', 'Here. It is my last pay packet. I do not want anything they gave me.'], do: { set: 'cap_wes_done', give: 'heartp', coins: 35 } },
    { if: { not: 'met_cap_wes' }, who: WES, say: ['Six years, nights. House clearances. Lovely furniture, never a mark on it, and the kettle still warm sometimes. I asked why the kettle was warm. That was Monday. This is my jacket and I am not in it.', 'They forgot my card. Take it. The printer in the dispatch office, right at the far end: it has the week\'s sheet in it. I want to know what I was carrying.',
      'Three watchmen, one to an aisle. They do not come out of their aisles and they do not look anywhere else. Cross each one when he is looking the other way. Do not hit them. They are just lads.'], do: { set: 'met_cap_wes', give: 'swipecard' } },
    { who: WES, say: ['The side door. Straight along the corridor to the office at the far end. Three aisles to cross: wait at each corner until his torch swings away.'] },
  ];
  Q('nightshift', 'NIGHT SHIFT', 'near_wes', [
    ['Talk to the driver outside COLDBLOOD LOGISTICS.', { flag: 'met_cap_wes' }, 'The Exchange, far east of Midtown: the long shed on the south side.'],
    ['Get to the dispatch office and make the printer talk.', { clue: 'depot_manifest' }, 'Through the side door, along the corridor. Three watchmen look down three aisles: wait at each corner until the red cone swings away, then cross. If one sees you he only walks you out.'],
    ['Tell Wes what he was carrying.', { flag: 'cap_wes_done' }, 'He is outside, by the wall.'],
  ]);

  // =================================================================== 10. LOCKER 41 (the diner, the north street)
  const DOT = who('DOT, THE DINER', 'baker');
  A.objs.push(N('cap_dot', 'baker', 256.5, 21.6), W('notice', 257, 20, { id: 'cap_d1', read: 'cap_d1' }), P('papers', 262.5, 22.6, { id: 'cap_d2', read: 'cap_d2' }), W('poster', 272, 20, { id: 'cap_d3', read: 'cap_d3' }), P('bottle', 241.5, 22.4, { id: 'cap_d4', read: 'cap_d4' }),
    W('keypad', 250, 20, { id: 'cap_locker', act: 'cap_locker', label: 'CODE' }));
  near('cap_nz_dot', 256, 22, 'near_dot');
  const DIGITS = [['HIS LAST BILL', 'Taped inside the diner window: "COFFEE, BLACK. PIE. TABLE BY THE DOOR." He paid it, and tipped, and pencilled a figure in the corner where the total goes.', 'In the corner, in pencil: "FIRST: 4".'],
    ['A FOLDED NEWSPAPER', 'On the kerb where he used to wait for nothing. The crossword is done, in ink, wrong on purpose: every answer is a street he walked.', 'In the margin, in pencil: "SECOND: 1".'],
    ['A LAUNDRY TICKET', 'Pinned to the launderette door: one grey mackintosh, ready since March. Nobody has come for it. Nobody will give it away either.', 'On the stub, in pencil: "THIRD: 2".'],
    ['A MILK BOTTLE', 'On the step by the Times, with a note rolled in the neck: "NO MORE MILK. THANK YOU FOR NINETEEN YEARS. YOU NEVER ONCE ASKED WHERE I WAS GOING."', 'On the back, in pencil: "FOURTH: 7".']];
  DIGITS.forEach(([title, text, digit], k) => read('cap_d' + (k + 1), k === 2 ? 'notice' : 'note', title, [text, digit], { do: { set: 'cap_dig' + (k + 1) } }));
  D.scripts.cap_locker = [
    { if: { flag: 'cap_locker' }, say: ['Locker 41. Empty now. You shut it. It seemed rude to leave it open.'] },
    { say: ['A row of coin lockers bolted to the arcade wall. Number 41 has a keypad where the coin slot was. He paid to have that done.'], ui: 'keypad', code: '4127', ok: { set: 'cap_locker', clue: 'crowd_contract' }, okSay: 'CLICK. Locker 41. A lunchbox, a spare pair of walking shoes worn down on one side, and a contract with nineteen years of pay slips stapled to it.' },
  ];
  D.scripts.cap_dot = [
    { if: { flag: 'cap_dot_done' }, who: DOT, say: ['I have put his contract up behind the till, next to the health certificate. Nobody reads either.', 'A man came in today. Sat at the table by the door. Coffee, black. Pie. Grey mackintosh, brand new. I did not say anything. I gave him the big slice.'] },
    { if: { flag: 'cap_locker' }, who: DOT, say: ['"Role: pedestrian." ...He was staff. All those years I thought he had nowhere to go, and he was at work.', 'East then west. Looking in windows. Nineteen years. And he tipped. On that money, he tipped.', 'Take this. It is the tips. I kept them in a jar with his name on.'], do: { set: 'cap_dot_done', coins: 41 } },
    { if: { not: 'met_cap_dot' }, who: DOT, say: ['Sit anywhere, love. Not there. That is his.', 'Regular. Nineteen years. Coffee, black, pie, the table by the door. Walked up and down this street all day and never bought a thing. Then one Thursday he did not come in.',
      'He left me his locker. Number 41, on the arcade wall. Said the number for it was "on the things I am leaving behind". He was like that. Four things. His bill in my window, his paper on the kerb, his coat ticket on the launderette door, his milk bottle by the Times.', 'I cannot leave the counter. Would you?'], do: { set: 'met_cap_dot' } },
    { who: DOT, say: ['Four things, a number on each, and he wrote which comes first. The bill in my window, the paper on the kerb, the ticket on the launderette door, the bottle by the Times. Then locker 41, on the arcade wall.'] },
  ];
  Q('lockers', 'LOCKER 41', 'near_dot', [
    ['Talk to the waitress outside the DINER.', { flag: 'met_cap_dot' }, 'Midtown, the north street.'],
    ['Find the four numbers he left behind.', { flag: ['cap_dig1', 'cap_dig2', 'cap_dig3', 'cap_dig4'] }, 'All on the north street: the bill in the diner window, a newspaper on the kerb, a ticket on the launderette door, a milk bottle near the Avalon Times. Each one says which place its number takes.'],
    ['Open locker 41.', { flag: 'cap_locker' }, 'The keypad on the arcade wall, west of the diner. Four numbers, in the order he wrote.'],
    ['Tell Dot what was in it.', { flag: 'cap_dot_done' }, 'Outside the diner.'],
  ]);

  // =================================================================== 11. THE PAWNBROKER'S LOUPE (Central Avenue)
  const VERA = who('VERA ANSELL', 'granny'), LOMB = who('MR. LOMBARD', 'gent');
  D.maps.pawnshop = { name: 'PAWN · LOANS', size: [20, 11], theme: 'cabin', wallH: 10, dark: 0.5, music: 'night',
    paint: [['fill', '#'], ['w', 1, 2, 12, 9], ['w', 5, 10, 6, 10], ['w', 13, 5, 13, 6], ['w', 14, 3, 18, 8]],
    objs: [
      S('door', 6, 9.4, 'up'), X('out', 5, 10, 'avalon', 'pawn_door', { tw: 2 }), Z('pawnz', 0, 0, 19, 10, { area: 'PAWN · LOANS' }),
      P('shopcounter', 6, 3.3), N('cap_lombard', 'gent', 9.6, 3.4), P('displaycase', 3, 8.6, { read: 'pawn_case' }), P('displaycase', 8.4, 8.6, { read: 'pawn_case2' }), W('clock', 4, 1), W('notice', 10, 1, { read: 'pawn_sign' }),
      { k: 'door', id: 'pawn_back', kind: 'shutter', x: 13, y: 5, tw: 1, th: 2, when: { flag: 'pawn_key' } },
      P('safe', 17.3, 4, { id: 'pawn_safe', act: 'pawn_safe', label: 'CRACK', glint: { not: 'pawn_got' } }), P('cabinet', 15, 3.5), P('rack', 17.4, 8),
      L(6, 5.5, 44, '#ffcf80'), L(16, 5.5, 30, '#ffb060', { flicker: 1 }),
    ] };
  {
    const F = A.facades.find(f => f.x0 === 272 && f.x1 === 280 && f.y1 === 44);
    if (F) { F.sign = 'PAWN · LOANS'; F.neon = '#ffd23f'; }
    A.paint.push(['D', 276, 44, 276, 44]);
    A.objs.push(X('pawn_in', 276, 44, 'pawnshop', 'door'), S('pawn_door', 276.5, 45.6, 'down'), N('cap_vera', 'granny', 273.5, 45.6));
    near('cap_nz_vera', 274, 46, 'near_vera');
  }
  read('pawn_sign', 'notice', 'TERMS', ['"PAWN · LOANS. WE BUY GOLD, MEDALS, TEETH. NO QUESTIONS ASKED OF YOU. NONE ANSWERED BY US."']);
  read('pawn_case', 'note', 'A DISPLAY CASE', ['Wedding rings, on a velvet roll. Dozens. Every ticket has a date, and you have started to notice what day the dates fall on.']);
  read('pawn_case2', 'note', 'A DISPLAY CASE', ['Watches, all stopped. Somebody has set every one to 9:41, for the look of the thing.']);
  D.scripts.cap_lombard = [
    { if: { flag: 'pawn_key' }, who: LOMB, say: ['Browsing? Browse. Everything in the cases was loved once. It is all very reasonable.'] },
    { if: { not: 'met_cap_lombard' }, who: LOMB, say: ['Buying or selling? Selling. I can always tell. It is in the shoulders.', 'No? Then you are looking for something of somebody\'s. I do not keep somebody\'s things. I keep stock.', 'Excuse me. I have a ring to look at. It takes all of my attention. I become quite deaf.'], do: { set: 'met_cap_lombard' } },
    { say: ['Mr. Lombard bends over a ring with his loupe screwed into his eye. The back-room key hangs off his waistcoat on a ribbon.'], ui: 'pocket',
      pick: { hard: 3, title: 'LIFT THE KEY', say: ['The ribbon slides off the button. He says "hm, paste" to the ring, and does not look up.'], do: { set: 'pawn_key' }, fail: { say: ['He looks up. The loupe makes one of his eyes enormous. "Browsing?" he says. You are browsing.'] } } },
  ];
  D.scripts.pawn_safe = [
    { if: { flag: 'pawn_got' }, say: ['Lombard\'s safe, open. You left the ledger where it was. You only needed to read it once.'] },
    { say: ['A squat green safe in the back room, older than the shop. The dial is worn bright on three numbers.'], ui: 'safe', pick: { hard: 2, title: 'LOMBARD\'S SAFE', say: ['It opens like a sigh. A tray of rings, each tied to a ticket. One is thin and worn almost through: "V + A, 1971".',
      'Under the tray, a ledger. Every ring was bought the day before its owner vanished. A second column, in another hand: "SOLD ON: C.L. (ESTATES)."'], do: { give: 'weddingring', clue: 'pawn_ledger', set: 'pawn_got' } } },
  ];
  D.scripts.cap_vera = [
    { if: { flag: 'cap_vera_done' }, who: VERA, say: ['Fifty-three years I could not get it off. Now I cannot keep it on. I have put it on a string.', 'He did not pawn it. I know that now. I want you to know that I know that.'] },
    { if: { item: 'weddingring' }, who: VERA, say: ['...Yes. That is the one. There is the dent from the allotment gate.', 'The ticket says Wednesday. Arthur went on the Thursday. So he was in that shop the day before, selling his ring, and he came home and ate his tea and never said.', 'Or somebody sold it for him. Before. With him still wearing it. ...Do not tell me which. Here. Take this. He kept it in the shed.'], do: { take: 'weddingring', set: 'cap_vera_done', give: 'heartp', coins: 20 } },
    { if: { not: 'met_cap_vera' }, who: VERA, say: ['Do not go in there for me. I have been in. He says he has never seen it.', 'My husband\'s ring. It is in that shop. I saw it in the tray for one second before he shut the safe. I would know it across a street.',
      'He keeps the back-room key on a ribbon on his waistcoat, and he goes deaf and blind when he has his eyeglass in. And then there is the safe. I am eighty. I have no business knowing any of this. I have been watching through the window for a month.'], do: { set: 'met_cap_vera' } },
    { who: VERA, say: ['The key is on his waistcoat. Wait until he has the eyeglass in. The safe is in the back. Thin gold, worn through, "V + A".'] },
  ];
  Q('pawn', 'THE PAWNBROKER\'S LOUPE', 'near_vera', [
    ['Talk to the old woman outside the pawn shop.', { flag: 'met_cap_vera' }, 'Midtown, Central Avenue: PAWN · LOANS, next to PHOTO 1HR.'],
    ['Lift the back-room key off the pawnbroker.', { flag: 'pawn_key' }, 'Inside the shop. Talk to him once; after that he goes back to his eyeglass. Hold LIFT while he looks away, and let go the moment he twitches. He is quick.'],
    ['Crack his safe and find the ring.', { item: 'weddingring' }, 'The back room, behind the door at the east end of the shop. Stop the needle on the gold notch, three times.'],
    ['Bring the ring to Vera.', { flag: 'cap_vera_done' }, 'She is outside, at the window.'],
  ]);

  // ------------------------------------------------------------------ the Burrow hears about it (reading the thread puts every job in TASKS)
  if (D.forum) D.forum.threads.push({ id: 'oddjobs', board: 'lc', no: 4418822, req: { flag: 'day' }, onRead: { set: 'capers_known' }, title: 'people in the stacks + midtown who need "a hand" (no fighting, bring lockpicks)',
    op: { text: 'collecting these in one place. none of them want anybody hit. all of them want something opened, lifted, followed or listened to. if you have steady hands and a camera, go and ask.' },
    posts: [{ text: 'old woman on the housing deck in the stacks. something about a policeman who takes evidence home. the locksmith next door will not help but he will judge you' },
      { text: 'aerial shop guy on the south street says a radio station said goodnight to him BY NAME' }, { text: 'the times night desk wants the council\'s shredding. one hour photo wants a man photographed. post office cleaner wants a courier followed' },
      { text: 'do not hit the night watchmen at coldblood logistics. they just walk you out. it is almost nice' }, { text: 'the forger outside the bookshop says she is an artist. she is. i have a degree now' },
      { text: 'somebody is in room 9 of the hotel nowhere reading a list. do not listen at the window. (listen at the window)' }, { text: 'if you push a crate into a corner in records just grab it and put it back. took me an hour to work that out' }] });
  if (D.feed) D.feed.push(
    { a: 'city', t: 'AVALON AMBIENCE LTD reminds residents that Midtown has never been busier. Footfall is up four hundred, exactly, for the nineteenth year running.', req: { flag: 'cap_locker' } },
    { a: 'city', t: 'COLDBLOOD LOGISTICS: for your convenience, estate clearance may now be booked before it is required.', req: { flag: 'depot_done' } });
})(typeof window !== 'undefined' ? window : globalThis);
