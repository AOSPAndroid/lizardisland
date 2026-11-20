// ============================================================================
// THE RABBIT HOLE: DEEPER. Three stories for the middle of the game (once Dana is home) and three for after the HUM is
// switched off. Every one of them is true.
//   THE WRONG SPELLING      everybody remembers the cereal spelled differently. They are right: the past is edited,
//                           in ink, by a department in Midtown. Photograph the crews, lift a pass, cross the proofing
//                           floor past three proofreaders, crack the edit terminal. (Pell, a signwriter, Central Ave)
//   THE BACKS OF THINGS     the city is only built forty yards ahead of whoever is looking. Sight three survey marks,
//                           follow a scenery man to his yard, pick the gate, shift the flats, tiptoe past the night men,
//                           crack the foreman's safe. (Oswin, a struck-off surveyor, Midtown Park)
//   LANTERN                 a puzzle on the Burrow: a poster, a payphone, a dead drop, an interview. It is a job
//                           interview, and the job is the grey man. (the Burrow, then Old Town)
//   THE SEAM WIDENS         (after the HUM) the seam in the sky is an inch wider every morning. Measure it from three
//                           telescopes, lift a paste foreman's card, cross the paste works, piece the shredded order
//                           together. The HUM was holding the door shut. (Ida, an astronomer, Canal Park)
//   THE RESERVED HOUR       (after the HUM) the grey man is waiting outside your building. Lift his card, follow him
//                           to a side door of City Hall, and sit in the waiting room of the hour the clocks skip.
//   THE BOTTOM OF THE LINE  (after the HUM) down the cable from the Hollow, to the office at the bottom of the hole,
//                           past THE UNDERWRITER, to the Creditor's own account. A second ending, and the hole goes on.
// Loaded after below.js, before atlas.js: everything is added at the end of the maps it touches, with ids (prefix eg_).
// Every person, firm and place here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, A = D.maps.avalon;
  const H = 0.5;   // (floor things are written where they are, in tiles: the maps store them half a tile less)
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x: x - H, y: y - H }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x: x - H, y: y - H, face: 'down' }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x: x - H, y: y - H, dir });
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x: x - H, y: y - H, r, col }, o);
  const read = (id, style, title, pages, o) => { D.reads[id] = Object.assign({ style, title, pages: [].concat(pages) }, o); };
  const who = (name, ch) => { (D.portraits = D.portraits || {})[name] = ch; return name; };
  const QUEST = (id, title, req, steps) => D.quests.push({ id, title, req, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const MID = { flag: 'rescued' }, LATE = { flag: 'hum_solved' };
  const thread = t => { if (D.forum) D.forum.threads.push(t); };
  // somebody keeping watch: they look down their own aisle, and if they see you they only walk you out
  const watcher = (id, ch, x, y, a, rate, caught) => N(id, ch, x, y, { face: Math.abs(a) < 0.1 ? 'right' : 'left', cam: { a, sweep: 0.5, half: 0.3, len: 100, rate, hold: 0.25, caught } });

  Object.assign(D.items, {
    eg_contpass: { name: 'A CONTINUITY PASS', desc: '"OFFICE OF CONTINUITY. FIELD CREW (SIGNAGE)." A grey card with no photograph on it. The space for the photograph says: "NOT REQUIRED. NOBODY LOOKS AT US."' },
    eg_laninvite: { name: 'A CARD WITH A LANTERN ON IT', desc: 'Out of the dead drop at the harbour. One side: a lantern, drawn in one line. The other: "ROOM 0. OLD TOWN. THE DOOR NEXT TO THE POSTER. COME AS YOU ARE. YOU WILL NOT LEAVE AS YOU ARE."' },
    eg_pastecard: { name: 'A SKY MAINTENANCE CARD', desc: '"AVALON HOLDINGS FACILITIES. SKY MAINTENANCE (PASTE). SHIFT LEAD." The card is tacky at one corner. Whatever is on it does not wash off.' },
    eg_greycard: { name: 'THE GREY MAN\'S CARD', desc: '"FIELD. GRADE: OBSERVER. REPORTS TO: THE HOUR. ADMITS ONE, 11:58." No name. The photograph is the same face as all the others. It is starting, very slightly, to look like you.' },
    eg_appt: { name: 'AN APPOINTMENT CARD', desc: 'From the desk in the waiting room. "THE BOTTOM OF THE LINE. THE UNDERWRITER WILL SEE YOU. PLEASE BRING THE CITY." Somebody has crossed out THE CITY and written, in pencil, "yourself will do".' },
  });

  // ------------------------------------------------------------------ what you find out (every one of them is true)
  Object.assign(D.clues, {
    edit_log: { kind: 'doc', title: 'THE EDIT LOG', text: 'The Office of Continuity, edit terminal: "CHANGE: CRUNCH-O\'S TO KRUNCH-O\'S. SCOPE: ALL PRINT, ALL PACKAGING, ALL MEMORY BUT PENCIL. REASON: TEST. NOTICED BY: 1,108. ACTION: LIST." Three hundred changes a year. Every one is a test of who notices.', img: 'notes' },
    pell_sketch: { kind: 'doc', title: 'PELL\'S PENCIL BOOK', text: 'Fifty years of a signwriter\'s pencil sketches. Every inked sign in his own portfolio has changed to match the street. Not one pencil line has. The book says CRUNCH-O\'S. The book says the statue points west.', img: 'notes' },
    survey_marks: { kind: 'doc', title: 'THE SURVEY THAT WILL NOT CLOSE', text: 'Three survey marks, sighted from the same spots on two days. Every street is forty yards longer when nobody is walking down it, and forty yards shorter when somebody is. Oswin\'s theodolite is not broken. The city is.', img: 'notes' },
    scenery_order: { kind: 'doc', title: 'THE SCENERY ORDER', text: '"STANDING ORDER: STAY FORTY YARDS AHEAD OF THE SUBJECT. BUILD WHAT THEY TURN TOWARD. STRIKE WHAT NOBODY HAS LOOKED AT FOR A YEAR. THAT INCLUDES PEOPLE." The subject has a name. It is yours.', img: 'stub' },
    lantern_offer: { kind: 'doc', title: 'THE INTERVIEW', text: 'LANTERN is not a puzzle club. It is a recruitment. The ones who notice are given a grey coat, a face that nobody remembers, and a street to stand on. "We do not watch the city. We are what the city looks like when it is watching."', img: 'notes' },
    next_card: { kind: 'doc', title: 'THE FORTY-SECOND CARD', text: 'On the interviewer\'s table: an identity card, made out already. GRADE: OBSERVER. The face is the grey man\'s face. The date is next month. Under the photograph, in pencil, somebody has written your name, and then rubbed it out.', img: 'photo' },
    seam_width: { kind: 'doc', title: 'THE WIDTH OF THE SEAM', text: 'Three telescopes, three angles, one seam: it is an inch wider every morning, and it has been since 3:33 on the night the WAVE 9 tower went quiet. Before that night Ida\'s logs show it the same width for forty years, to the hair.', img: 'notes' },
    paste_order: { kind: 'doc', title: 'THE PASTE ORDER', text: 'Shredded, pieced back: "SINCE THE TOWER WENT QUIET: DOUBLE COATS, MORNING AND EVENING. THE DOOR IS NO LONGER BEING HELD FROM THIS SIDE. DO NOT TELL THE CREWS WHAT IS PUSHING." Signed: AVALON HOLDINGS FACILITIES.', img: 'stub' },
    grey_card: { kind: 'doc', title: 'THE GREY MAN\'S CARD', text: 'Lifted off the man who has been standing outside your building since the HUM went quiet: "FIELD. GRADE: OBSERVER. REPORTS TO: THE HOUR. ADMITS ONE, 11:58." No name. There has never been a name.', img: 'photo' },
    hour_book: { kind: 'doc', title: 'THE VISITORS\' BOOK', text: 'A waiting room behind City Hall where it is always 11:58. Signed in, every night: proofreaders, scenery men, grey men, paste crews, and "GUEST 4 (THE SEAM)". Under PURPOSE OF VISIT every one has written the same word: STAFF.', img: 'notes' },
    cable_end: { kind: 'doc', title: 'WHERE THE CABLE ENDS', text: 'At the bottom of the trunk line the cable does not end in a machine. It ends in a meter, brass, behind a counter: "CALM, RECEIVED. CREDITED TO ACCOUNT 1583." The needle has not dropped since 1983.', img: 'notes' },
    creditor_ledger: { kind: 'doc', title: 'THE CREDITOR\'S OWN LEDGER', text: 'The book the Underwriter kept. Not what the city owes. What the Creditor owes: "TO: OUTSIDE. PRINCIPAL: ONE PASSENGER, 1583. INTEREST: PAID DAILY IN CALM, ONE CITY. BALANCE: NOT YET." The city is not the loan. The city is the interest.', img: 'stub' },
  });
  Object.assign(D.hyps, {
    h_edited: { a: 'edit_log', b: 'pell_sketch', title: 'THE PAST IS EDITED, IN INK', text: 'You remember it right. Somebody changes the spelling on the box, the plaque, the newspaper archive and your own photographs, and then counts who notices. Pencil is the only thing they cannot reach.', do: { obs: 4 } },
    h_ahead: { a: 'survey_marks', b: 'scenery_order', title: 'THE CITY IS BUILT FORTY YARDS AHEAD OF YOU', text: 'Round the next corner there is nothing yet. A crew in grey puts the street up as you turn toward it and takes it down when you have gone. Whatever nobody looks at for a year is struck, and that includes people.', do: { obs: 4 } },
    h_lantern: { a: 'lantern_offer', b: 'next_card', title: 'THE GREY MAN IS WHOEVER SOLVED IT', text: 'There is no one grey man. There are forty-one people who noticed too much and answered a puzzle, and were given his coat and his face. The forty-second card is already printed.', do: { obs: 4 } },
    h_heldshut: { a: 'seam_width', b: 'paste_order', title: 'THE HUM WAS HOLDING THE SKY SHUT', text: 'The tower did not only keep the city calm. It held a door shut, from this side, for forty years. You switched it off, and now something outside is pushing, and the paste crews have been told to lay it on twice as thick.', do: { obs: 5 } },
    h_hourstaff: { a: 'hour_book', b: 'grey_card', title: 'THE RESERVED HOUR IS THE STAFF ROOM', text: 'Every clock in the country skips 11:58 because that minute is kept for the people who work for it: the editors, the scenery men, the watchers, the paste crews. They clock in there. Somebody has been doing the paperwork for the end of the world.', do: { obs: 4 } },
    h_bottom: { a: 'cable_end', b: 'creditor_ledger', title: 'THE CITY IS THE INTEREST', text: 'At the bottom of the hole there is an office. The calm the HUM took out of everybody ran down the cable into a meter, and was paid over, every day, to whatever the Creditor itself owes outside the sky. You are not the debt. You are the payments.', do: { obs: -8, set: 'bottom_seen', ending: 'bottom' } },
    // ties to older threads, for whoever has both halves
    x_edithour: { a: 'edit_log', b: 'clock_order', title: 'THE EDITS GO IN DURING THE MINUTE THE CLOCKS SKIP', text: 'Hallam\'s master clock skips 11:58 and every public clock follows it. That missing minute is when the Office of Continuity swaps the spelling on the box. Nobody is awake in a minute that does not exist.', do: { obs: 2 } },
    x_lookers: { a: 'scenery_order', b: 'crowd_contract', title: 'THE CROWD IS PAID TO LOOK', text: 'Four hundred people walk up and down Midtown and never arrive, because a street nobody looks at for a year is struck. The pedestrians are not there to make it look busy. They are there to keep it standing.', do: { obs: 2 } },
    x_fortysecond: { a: 'next_card', b: 'records_gap', title: 'THE FORTY-SECOND CARD IS YOURS', text: 'Records keeps forty-one cards and one face. The newest is dated next month. It is the card on the interviewer\'s table, and the name rubbed out under the photograph is yours.', do: { obs: 2 } },
    x_spentpower: { a: 'paste_order', b: 'trunk_power', title: 'THE POWER WENT INTO THE LID', text: 'The trunk took something out of the city every day since the Blackout. Some of it went to the Board. Most of it went up, into keeping the sky shut. Nobody upstairs told the Board that either.', do: { obs: 2 } },
    x_staffroom: { a: 'hour_book', b: 'motel_register', title: 'THE MOTEL GUESTS WERE STAFF', text: 'The motel book that checks somebody in at 11:58 and out at one is the same as the visitors\' book behind City Hall. The hour has guests because it has staff, and the staff need somewhere to sleep.', do: { obs: 2 } },
    x_interest: { a: 'creditor_ledger', b: 'lid_solution', title: 'WHAT IT BORROWED FROM IS KNOCKING', text: 'LULLABY said what is outside the lid is "what it borrowed from". The Creditor\'s ledger says the same, in its own hand: the balance is NOT YET. Since the HUM stopped, the payments have stopped. Something outside has noticed.', do: { obs: 3 } },
  });

  // =================================================================== THE WRONG SPELLING (Central Avenue, Midtown)
  const PELL = who('AUGUSTINE PELL, SIGNWRITER', 'curator'), FORE = who('A CONTINUITY FOREMAN', 'clerk'), PROOF = who('A PROOFREADER', 'clerk');
  A.paint.push(['D', 276, 20, 276, 20]);
  A.objs.push(N('eg_pell', 'curator', 274.5, 23.5, { if: MID }), N('eg_contman', 'clerk', 283.5, 24.5, { if: MID, label: 'LIFT' }),
    X('eg_cont_in', 276, 20, 'eg_cont', 'door', { needs: { item: 'eg_contpass' }, deny: 'eg_cont_deny' }), S('eg_cont_door', 276.5, 21.6, 'down'),
    Z('eg_nz_pell', 266, 19, 286, 28, { set: 'near_eg_pell' }));
  const CREWS = [[230.5, 24.5, 'Across from the launderette on Central.', 'In the window, a man in grey overalls is taking down the price list. The new one says the same prices in a slightly different font. He checks it against a card, twice.'],
    [300.5, 48.5, 'Across from the chemist on Harbor Avenue.', 'Inside, a man in grey overalls is swapping the boxes on the top shelf for boxes that are almost the same. The old ones go into a sack marked PULP.'],
    [215.5, 26.5, 'Under the El, by the newsstand.', 'Behind the newsstand glass a man in grey overalls is replacing yesterday\'s papers with yesterday\'s papers. The headline is one word different.']];
  CREWS.forEach(([x, y, where, look], k) => {
    const f = 'eg_crew' + (k + 1);
    A.objs.push(P('spot', x, y, { id: 'eg_crewspot' + (k + 1), act: 'eg_crewspot' + (k + 1), label: 'WATCH', glint: { flag: 'met_eg_pell', not: f } }));
    D.scripts['eg_crewspot' + (k + 1)] = [
      { if: { flag: f }, say: [where + ' You have the crew on film. The shop looks exactly as it always has. That is the trouble.'] },
      { if: { item: 'camera', flag: 'met_eg_pell' }, say: [where, look], ui: 'photo', pick: { hard: k + 1, need: 3, hint: 'Wait until the man in grey overalls is in your frame, at a window. Then SNAP.', say: ['Three frames. He did not look up. Nobody ever looks up at a man in overalls.'], do: { set: f } } },
      { if: { flag: 'met_eg_pell' }, say: [where + ' A crew is working in the window.', 'You have nothing to take a picture with. There is a camera in the WAVE 9 newsroom.'] },
      { say: [where] },
    ];
  });
  D.scripts.eg_pell = [
    { if: { flag: 'eg_pell_done' }, who: PELL, say: ['I have started writing everything down in pencil. My shopping. My wife\'s birthday. My own name, on the inside of my wrist.', 'It is still my name this morning. I check.'] },
    { if: { clue: 'edit_log' }, who: PELL, say: ['A list. Of us. The ones who said "that is not how it was spelled". One thousand one hundred and eight of us.', '...Do you know what is in pencil, and only pencil? My sketchbook. Fifty years of it. Look.', '(Every sign he ever painted is in it in pencil. The cereal says CRUNCH-O\'S. The statue points west. His inked portfolio, beside it, agrees with the street.)', 'Take it. Pencil is the one thing they cannot get at. Somebody should have a copy that is right.'], do: { set: 'eg_pell_done', clue: 'pell_sketch', give: 'heartp', coins: 30 } },
    { if: { flag: ['eg_crew1', 'eg_crew2', 'eg_crew3'] }, who: PELL, say: ['There. Grey overalls. They have a foreman: he stands about on this street with a clipboard, counting who looks.', 'His pass gets you in. The office is right behind me. You must have walked past it a hundred times. It has always been there. That is how it gets you.'] },
    { if: { not: 'met_eg_pell' }, who: PELL, say: ['I painted that sign. KRUNCH-O\'S, it says now. I painted it CRUNCH-O\'S in 1979 and I had the C cast in brass because I was proud of it.', 'Everybody your age remembers it with a C. The box says K. The box in the museum says K. My own photograph of the sign I painted says K.',
      'They come in the daytime, in grey overalls, and change a thing that is already the thing they changed it to. Get me photographs of them working. Three. Then you will believe me, and I will not be the only one.'], do: { set: 'met_eg_pell' } },
    { who: PELL, say: ['Three crews, in three windows: the launderette on Central, the chemist on Harbor Avenue, the newsstand under the El. Grey overalls. Photograph them while they work.'] },
  ];
  D.scripts.eg_contman = [
    { if: { item: 'eg_contpass' }, who: FORE, say: ['(He pats his breast pocket, frowns, and makes a mark on his clipboard: one person who noticed. It is himself.)'] },
    { if: { flag: 'met_eg_pell' }, say: ['A man with a clipboard, counting under his breath every time somebody glances at the shop signs. A grey pass hangs out of his top pocket.'], ui: 'pocket', pick: { hard: 2, title: 'LIFT THE PASS', say: ['The pass slides out. He does not notice. Noticing is somebody else\'s department.'], do: { give: 'eg_contpass' }, fail: { say: ['He looks at you. He writes something down. "Lovely day," he says. It is.'] } } },
    { who: FORE, say: ['Move along. Nothing to see. That is the whole of my job.'] },
  ];
  D.maps.eg_cont = { name: 'THE OFFICE OF CONTINUITY', size: [24, 23], theme: 'office', wallH: 11, dark: 0.45, music: 'tense',
    paint: [['fill', '#'], ['k', 6, 1, 17, 3], ['c', 11, 4, 12, 21], ['n', 2, 16, 21, 17], ['n', 2, 11, 21, 12], ['n', 2, 6, 21, 7], ['c', 11, 22, 12, 22]],
    objs: [
      S('door', 12, 21.2, 'up'), X('out', 11, 22, 'avalon', 'eg_cont_door', { tw: 2 }), Z('eg_contz', 0, 0, 23, 22, { set: 'eg_cont_in', area: 'THE OFFICE OF CONTINUITY' }),
      watcher('eg_proof1', 'clerk', 2.6, 17, 0, 0.55, 'eg_cont_caught'), watcher('eg_proof2', 'clerk', 21.4, 12, Math.PI, 0.65, 'eg_cont_caught'), watcher('eg_proof3', 'clerk', 2.6, 7, 0, 0.75, 'eg_cont_caught'),
      P('desk2', 16.5, 16.6), P('desk2', 19.5, 16.6), P('desk2', 4.5, 11.6), P('desk2', 7.5, 11.6), P('desk2', 16.5, 6.6), P('desk2', 19.5, 6.6),
      P('terminal', 8.5, 1.8, { id: 'eg_editterm', act: 'eg_editterm', label: 'HACK', glint: { noClue: 'edit_log' } }), P('desk2', 15.5, 2, { read: 'eg_proofs' }), W('notice', 12, 0, { read: 'eg_cont_sign' }),
      L(12, 2, 40, '#e8f0ff'), L(12, 17, 30, '#d0e0ff'), L(12, 12, 30, '#d0e0ff'), L(12, 7, 30, '#d0e0ff'), L(12, 20, 24, '#ffe0a0'),
    ] };
  read('eg_cont_sign', 'notice', 'THE OFFICE OF CONTINUITY', ['"WE DO NOT CHANGE THE PAST. THE PAST HAS ALWAYS BEEN AS IT IS NOW. THAT IS WHAT WE ARE FOR."', 'Under it: "PENCIL IS OUTSIDE OUR REMIT. REPORT PENCIL."']);
  read('eg_proofs', 'paper', 'TODAY\'S PROOFS', ['A stack of proofs, each a thing everybody knows: a cereal box, a film poster, the plaque on the statue in Canal Park, the opening line of a nursery rhyme. Each has one word circled in red.', 'A sticky note on top: "TUESDAY\'S BATCH. NOTICED BY: 1,108. LIST ATTACHED."']);
  D.scripts.eg_cont_deny = [
    { if: { flag: 'met_eg_pell' }, say: ['A plain grey door between a launderette and a shoe shop. A card reader, and a brass plate: OFFICE OF CONTINUITY. You have walked past it every day.', 'The foreman on the street has a pass in his top pocket.'] },
    { say: ['A plain grey door with a card reader. A brass plate: OFFICE OF CONTINUITY. It looks as if it has always been here.'] },
  ];
  D.scripts.eg_cont_caught = [{ who: PROOF, say: ['(She looks up from the proofs. She looks at you the way she looks at a word that is spelled wrong.)', '"You are not on the floor plan." She walks you to the door, gently, and holds it open. "You were never in here. It will be easier for you if you remember it that way."'], do: { to: ['avalon', 'eg_cont_door'], obs: 1 } }];
  ['eg_proof1', 'eg_proof2', 'eg_proof3'].forEach(id => { D.scripts[id] = D.scripts.eg_cont_caught; });
  D.scripts.eg_editterm = [
    { if: { clue: 'edit_log' }, say: ['The edit terminal. It has gone back to its screensaver: a cereal box, spelled one way, then the other, then the first way again.'] },
    { say: ['The edit terminal. On the screen, a cursor in the middle of the word CRUNCH, blinking between the C and the R.'], ui: 'hack', pick: { hard: 3, title: 'THE EDIT TERMINAL', say: ['ACCESS GRANTED. The log scrolls up: three hundred changes this year, each one tagged TEST, each one with a count beside it: NOTICED BY.', 'And a list. Names. The ones who noticed. The list goes to somebody called THE HOUR.'], do: { clue: 'edit_log' } } },
  ];
  thread({ id: 'eg_spelling', board: 'cn', no: 4419101, req: MID, onRead: { set: 'eg_spell_read' }, title: 'it was CRUNCH-O\'S with a C. i will die on this hill',
    op: { text: 'everyone over 25 remembers the C. the box says K. the museum box says K. my OWN PHOTO of the box says K. the old signwriter on central ave remembers. ask him.' },
    posts: [{ text: 'the statue in canal park pointed WEST. i used to sit under the hand' }, { text: 'mandela effect. it is a known thing. it means your memory is bad' }, { text: '>known thing\nknown by who. who named it. ask that' }, { text: 'my dad wrote it in pencil on the back of a drawing in 1985. pencil says C. ink says K. explain that' }] });
  QUEST('misspelt', 'THE WRONG SPELLING', Object.assign({ any: [{ flag: 'near_eg_pell' }, { flag: 'met_eg_pell' }, { flag: 'eg_spell_read' }] }, MID), [
    ['Talk to the old signwriter on Central Avenue.', { flag: 'met_eg_pell' }, 'Midtown, Central Avenue, on the north side, by a plain grey door.'],
    ['Photograph the crews changing things.', { flag: ['eg_crew1', 'eg_crew2', 'eg_crew3'] }, 'Three sparkles: across from the launderette on Central, across from the chemist on Harbor Avenue, under the El by the newsstand. You need the camera. SNAP when the man in overalls is in your frame, at a window.'],
    ['Lift a pass off the crew foreman.', { item: 'eg_contpass' }, 'The man with a clipboard on Central Avenue, a little east of Pell. Hold LIFT while he looks away; let go when he twitches.'],
    ['Get into the Office of Continuity.', { flag: 'eg_cont_in' }, 'The plain grey door on Central Avenue, right behind Pell. The pass opens it.'],
    ['Cross the proofing floor and crack the edit terminal.', { clue: 'edit_log' }, 'Straight up the corridor. Three proofreaders each look down their own aisle: wait at each corner until the red cone swings away, then cross. If one sees you she only walks you out.'],
    ['Show Pell what you found.', { flag: 'eg_pell_done' }, 'Central Avenue, outside the grey door.'],
    ['Pin it on your board: THE PAST IS EDITED, IN INK.', { hyp: 'h_edited' }, 'Your evidence board at home: the edit log and Pell\'s pencil book.'],
  ]);

  // =================================================================== THE BACKS OF THINGS (Midtown Park, the south street)
  const OSWIN = who('OSWIN TALLOW, SURVEYOR (STRUCK OFF)', 'ranger');
  A.paint.push(['D', 307, 72, 307, 72]);
  A.objs.push(N('eg_oswin', 'ranger', 288.5, 60.5, { if: MID }), Z('eg_nz_oswin', 280, 55, 296, 66, { set: 'near_eg_oswin' }),
    X('eg_yard_in', 307, 72, 'eg_yard', 'door', { needs: { flag: 'eg_yard_open' }, deny: 'eg_yard_lock' }), S('eg_yard_door', 307.5, 73.6, 'down'));
  const MARKS = [[200.5, 25.5, 'A brass survey mark in the kerb at the west end of Central Avenue.', 'Down the avenue, the far lamp post sits in the crosshairs. You read the distance. You lower the glass, look away, look back. It is further.'],
    [318.5, 25.5, 'A brass survey mark at the east end of Central, by the Exchange.', 'West, all the way down the avenue. The reading settles, and then, while you are not looking at the far end, it grows.'],
    [262.5, 80.5, 'A brass survey mark on the Piers, worn nearly smooth.', 'Across the water to the harbour wall. You sight it twice. The second time the wall is forty yards further off, and somebody on it is hurrying.']];
  MARKS.forEach(([x, y, where, look], k) => {
    const f = 'eg_mark' + (k + 1);
    A.objs.push(P('spot', x, y, { id: 'eg_markspot' + (k + 1), act: 'eg_markspot' + (k + 1), label: 'SIGHT', glint: { flag: 'met_eg_oswin', not: f } }));
    D.scripts['eg_markspot' + (k + 1)] = [
      { if: { flag: f }, say: [where + ' You have this reading. You do not trust it, which means it is right.'] },
      { if: { flag: 'met_eg_oswin' }, say: [where, 'You set Oswin\'s theodolite over it and put your eye to the glass.'], ui: 'tune', pick: { hard: k + 1, title: 'SIGHT THE MARK', hint: 'Hold to bring the crosshair onto the far mark. Let go and it drifts. Hold it there.', on: 'There. On the mark.', say: [look], do: { set: f } } },
      { say: [where + ' Somebody has polished it.'] },
    ];
  });
  const STAIL = { type: 'janitor', name: 'A SCENERY MAN', path: [[290, 61], [292, 61], [292, 74], [306, 74], [307, 73]], do: { set: 'eg_yard_seen' }, end: 'HE UNLOCKS A YARD DOOR ON THE SOUTH STREET AND GOES IN WITH A HOUSE-FRONT UNDER HIS ARM.', made: 'HE PUTS THE HOUSE-FRONT DOWN AND WAITS, VERY POLITELY, UNTIL YOU GO.' };
  D.scripts.eg_oswin = [
    { if: { flag: 'eg_oswin_done' }, who: OSWIN, say: ['I walk round the park every morning now. Every bench. Every tree. Every person on every bench.', 'Somebody has to look at them. You would be surprised how many people nobody has looked at for a year.'] },
    { if: { clue: 'scenery_order' }, who: OSWIN, say: ['Forty yards ahead of the subject. Strike what nobody has looked at for a year. That includes people.', '...My wife sat in the back room for the last eleven months of her life. I did not go in much. I could not bear it. And one morning there was no back room. The house was a room shorter, and nobody had ever heard of her.', 'Take this. Look at people. That is all I have to tell you, and it took me thirty years.'], do: { set: 'eg_oswin_done', give: 'heartp', coins: 30 } },
    { if: { flag: 'eg_yard_seen' }, who: OSWIN, say: ['A yard on the south street. They keep the backs of things there: the sides of houses nobody walks down, the far ends of streets.', 'The foreman keeps his orders in a safe. Get in. Gate first, then whatever they put across it.'] },
    { if: { flag: ['eg_mark1', 'eg_mark2', 'eg_mark3'], noClue: 'survey_marks' }, who: OSWIN, say: ['Give me those. ...Forty yards. Forty. All three. It is not the instrument. It was never the instrument.', 'They build it as you go. A crew in grey, just round the corner from you, putting the street up. There. Him. The man with the house-front under his arm. Follow him. Do not let him see you look.'], do: { clue: 'survey_marks', tail: STAIL } },
    { if: { clue: 'survey_marks' }, who: OSWIN, say: ['There he goes again, with another house-front. Stay back. If he stops and turns, be behind something.'], do: { tail: STAIL } },
    { if: { not: 'met_eg_oswin' }, who: OSWIN, say: ['I was the city surveyor. Thirty years. They struck me off in 1994 for saying a street was longer on a Sunday.', 'It was. It still is. It is longer whenever nobody is walking down it. My survey has never closed, and a survey that will not close means the ground is lying to you.',
      'Take my theodolite. Three brass marks: the west end of Central Avenue, the east end by the Exchange, and the Piers. Sight down from each one, and then look away, and look back.'], do: { set: 'met_eg_oswin' } },
    { who: OSWIN, say: ['Three marks: the west end of Central, the east end by the Exchange, the Piers. Hold the crosshair on the far mark.'] },
  ];
  D.scripts.eg_yard_lock = [
    { if: { flag: 'eg_yard_seen', item: 'lockpicks' }, say: ['A yard door, painted the same grey as the wall so that nobody looks at it. A padlock, new.'], ui: 'lockpick', pick: { hard: 2, say: ['The padlock gives. Behind the door, in the dark, a whole street is leaning against the wall.'], do: { set: 'eg_yard_open' } } },
    { if: { flag: 'eg_yard_seen' }, say: ['A yard door, painted the same grey as the wall. Padlocked.', 'You would need lockpicks. The Kwik Stop on Elm Block sells a kit.'] },
    { say: ['A door painted exactly the colour of the wall. Your eye slides off it.'] },
  ];
  D.maps.eg_yard = { name: 'THE SCENERY YARD', size: [28, 18], theme: 'factory', wallH: 12, dark: 0.6, music: 'night',
    paint: [['fill', '#'], ['d', 1, 6, 26, 14], ['m', 13, 15, 14, 16], ['m', 13, 17, 14, 17], ['d', 1, 1, 20, 4], ['d', 13, 5, 14, 5], ['w', 22, 1, 26, 4], ['w', 21, 2, 21, 3]],
    objs: [
      S('door', 14, 16.2, 'up'), X('out', 13, 17, 'avalon', 'eg_yard_door', { tw: 2 }), Z('eg_yardz', 0, 0, 27, 17, { set: 'eg_yard_in', area: 'THE SCENERY YARD' }),
      { k: 'push', id: 'eg_flat1', kind: 'crate', x: 8, y: 9, puzzle: true }, { k: 'plate', id: 'eg_yplate1', x: 4, y: 9, set: 'eg_yp1' },
      { k: 'push', id: 'eg_flat2', kind: 'crate', x: 20, y: 12, puzzle: true }, { k: 'plate', id: 'eg_yplate2', x: 20, y: 8, set: 'eg_yp2' },
      { k: 'door', id: 'eg_yard_gate', kind: 'shutter', x: 13, y: 5, tw: 2, th: 1, when: { flag: ['eg_yp1', 'eg_yp2'] } }, Z('eg_backlotz', 1, 1, 20, 4, { set: 'eg_backlot' }),
      W('notice', 11, 5, { read: 'eg_yard_notice' }), P('boxes', 2.5, 13.5), P('crate', 25.5, 13.5), P('barrel', 25.5, 6.8), P('boxes', 2.5, 6.8),
      P('cot', 4.5, 2, { read: 'eg_yard_cot' }), P('cot', 8.5, 2, { read: 'eg_yard_cot' }),
      P('spot', 18.5, 2.5, { id: 'eg_gravelspot', act: 'eg_gravelspot', label: 'TIPTOE', glint: { not: 'eg_gravel' } }),
      { k: 'door', id: 'eg_office_door', kind: 'shutter', x: 21, y: 2, tw: 1, th: 2, when: { flag: 'eg_gravel' } },
      P('safe', 25.5, 1.8, { id: 'eg_yardsafe', act: 'eg_yardsafe', label: 'CRACK', glint: { noClue: 'scenery_order' } }), P('desk2', 23.5, 3.4, { read: 'eg_yard_desk' }),
      L(14, 10, 50, '#ffd890'), L(5, 2.5, 26, '#ffb060'), L(16, 2.5, 26, '#ffb060'), L(24, 2.5, 30, '#ffe0a0'), L(14, 16, 22, '#c8e0ff'),
    ] };
  read('eg_yard_notice', 'notice', 'THE BACK LOT', ['"THE GATE LIFTS WHEN THERE IS A FLAT ON EACH PLATE. PUT THE FLATS BACK. THE NIGHT MEN ARE ASLEEP. KEEP THEM THAT WAY: THE GRAVEL BY THE OFFICE IS LOUD."', 'Behind the notice, leaning on the wall, the front of a house you have walked past a thousand times. It is two inches thick.']);
  read('eg_yard_cot', 'note', 'A NIGHT MAN', ['A night man asleep on a camp bed under the painted end of Fennel Street. He has a clipboard on his chest that says "STRUCK THIS WEEK", and he is smiling in his sleep.']);
  read('eg_yard_desk', 'paper', 'THE FOREMAN\'S DESK', ['A rota: "SUBJECTS THIS WEEK: 1." A flask. A photograph of the foreman\'s family, in front of a house. The house is in the yard, behind you, two inches thick.']);
  D.scripts.eg_gravelspot = [
    { if: { flag: 'eg_gravel' }, say: ['Across. The night men are still asleep. One of them says "forty yards" in his sleep, and turns over.'] },
    { say: ['Gravel, all the way to the office door, and two night men asleep on camp beds a few yards off.', 'Some of the stones are quiet.'], ui: 'creep', pick: { hard: 2, title: 'THE GRAVEL', say: ['Across. Not a sound. The office door was only on the latch.'], do: { set: 'eg_gravel' }, fail: { say: ['CRUNCH. One of the night men sits up, looks straight through you, says "not my subject", and lies down again.'] } } },
  ];
  D.scripts.eg_yardsafe = [
    { if: { clue: 'scenery_order' }, say: ['The foreman\'s safe. Empty now, apart from a photograph of a back room, two inches thick.'] },
    { say: ['The foreman\'s safe, under a calendar of street ends.'], ui: 'safe', pick: { hard: 2, title: 'THE FOREMAN\'S SAFE', say: ['The door swings. One sheet inside, a standing order, signed in four places.', '"STAY FORTY YARDS AHEAD OF THE SUBJECT. STRIKE WHAT NOBODY HAS LOOKED AT FOR A YEAR. THAT INCLUDES PEOPLE." The subject has a name. It is yours.'], do: { clue: 'scenery_order' } } },
  ];
  thread({ id: 'eg_backs', board: 'lc', no: 4419102, req: MID, onRead: { set: 'eg_backs_read' }, title: 'has anyone ever been round the back of the houses on fennel st',
    op: { text: 'serious question. i have lived here 9 years. i have never walked down the alley behind fennel street. today i did and it took me 40 seconds to get to the end and it was not there yet.' },
    posts: [{ text: 'not there YET?' }, { text: 'there was a man in grey carrying the end of the alley under his arm. he said "sorry, sorry" and put it down in front of me' }, { text: 'old surveyor in midtown park has been saying this for 30 years. they struck him off for it' }] });
  QUEST('backs', 'THE BACKS OF THINGS', Object.assign({ any: [{ flag: 'near_eg_oswin' }, { flag: 'met_eg_oswin' }, { flag: 'eg_backs_read' }] }, MID), [
    ['Talk to the old surveyor in Midtown Park.', { flag: 'met_eg_oswin' }, 'Midtown Park, south of Harbor Avenue, on the east side.'],
    ['Sight all three survey marks.', { flag: ['eg_mark1', 'eg_mark2', 'eg_mark3'] }, 'Three brass marks: the west end of Central Avenue, the east end by the Exchange, and the Piers. Hold the crosshair on the far mark until the bar fills.'],
    ['Take the readings to Oswin.', { clue: 'survey_marks' }, 'Midtown Park.'],
    ['Follow the scenery man without being seen.', { flag: 'eg_yard_seen' }, 'Talk to Oswin to pick him up again. Stay well behind him; when the eye shows over his head he is looking back: be far away, or out of sight.'],
    ['Pick the lock on the yard door.', { flag: 'eg_yard_open' }, 'The grey door on the south street of Midtown, where he went in. You need lockpicks.'],
    ['Get through the gate into the back lot.', { flag: 'eg_backlot' }, 'A flat on each floor plate lifts the gate. Walk into a crate to push it. If one gets stuck, press USE on it to put it back.'],
    ['Cross the gravel without waking the night men.', { flag: 'eg_gravel' }, 'The sparkle in front of the office door, at the far end of the back lot.'],
    ['Crack the foreman\'s safe.', { clue: 'scenery_order' }, 'In the office. Stop the needle on the gold notch, three times.'],
    ['Tell Oswin what the order says.', { flag: 'eg_oswin_done' }, 'Midtown Park.'],
    ['Pin it on your board: THE CITY IS BUILT AHEAD OF YOU.', { hyp: 'h_ahead' }, 'Your evidence board at home: the survey and the scenery order.'],
  ]);

  // =================================================================== LANTERN (the Burrow, then Old Town)
  const INTER = who('THE INTERVIEWER', 'gent');
  A.paint.push(['D', 80, 29, 80, 29]);
  A.objs.push(W('poster', 72, 29, { id: 'eg_lanposter', act: 'eg_lanposter', label: 'LOOK', glint: { flag: 'eg_lan_read', not: 'eg_lan1' } }),
    P('payphone', 82.5, 35.5, { id: 'eg_lanphone', act: 'eg_lanphone', label: 'ANSWER', glint: { flag: 'eg_lan1', not: 'eg_lan2' } }),
    P('mailbox', 100.5, 58.5, { id: 'eg_landrop', act: 'eg_landrop', label: 'OPEN', glint: { flag: 'eg_lan2', not: 'eg_lan3' } }),
    X('eg_lan_in', 80, 29, 'eg_interview', 'door', { needs: { item: 'eg_laninvite' }, deny: 'eg_lan_deny' }), S('eg_lan_door', 80.5, 30.6, 'down'));
  D.scripts.eg_lanposter = [
    { if: { flag: 'eg_lan1' }, say: ['The lantern poster. You can read it now. You cannot stop reading it.'] },
    { if: { flag: 'eg_lan_read' }, say: ['A poster nobody has pasted over: a lantern drawn in one line, and under it a row of letters that are not words yet.'], ui: 'decode', pick: { word: 'ANSWER THE CORNER PHONE', title: 'THE LANTERN POSTER', say: ['ANSWER THE CORNER PHONE.', 'Round the corner, a payphone has started ringing.'], do: { set: 'eg_lan1' } } },
    { say: ['A poster of a lantern drawn in one line, and a row of nonsense. Somebody on the Burrow will have something to say about it.'] },
  ];
  D.scripts.eg_lanphone = [
    { if: { flag: 'eg_lan2' }, say: ['The payphone is silent. The receiver is warm.'] },
    { if: { flag: 'eg_lan1' }, say: ['The payphone is ringing. It has been ringing since you read the poster.', 'You pick up. Static, and under the static, a voice reading something out, very slowly, a long way off.'], ui: 'tune', pick: { hard: 2, title: 'THE VOICE ON THE LINE', hint: 'Hold to press the receiver closer. Let go and it drifts. Stay where the voice is.', on: 'There. The voice.',
      lines: ['"...the harbour. The green box at the top of the slipway."', '"...it is not locked for people who do not need it to be."', '"...Lantern sees you. Lantern has always seen you."'], say: ['The line goes dead. Somewhere in the harbour there is a green box.'], do: { set: 'eg_lan2' } } },
    { say: ['A payphone. The cord has been cut and tied back together in a neat knot.'] },
  ];
  D.scripts.eg_landrop = [
    { if: { flag: 'eg_lan3' }, say: ['The green box at the top of the slipway. Empty, and someone has already put a new lock on it.'] },
    { if: { flag: 'eg_lan2', item: 'lockpicks' }, say: ['A green box at the top of the slipway. Not a postbox: no slot. A lock that is very, very good.'], ui: 'lockpick', pick: { hard: 3, say: ['The lock gives with a click you feel in your back teeth. Inside, one card, a lantern on one side.'], do: { set: 'eg_lan3', give: 'eg_laninvite' } } },
    { if: { flag: 'eg_lan2' }, say: ['A green box at the top of the slipway, with a very good lock. You need lockpicks. The Kwik Stop on Elm Block sells a kit.'] },
    { say: ['A green box at the top of the slipway. It is not a postbox. It does not say what it is.'] },
  ];
  D.scripts.eg_lan_deny = [
    { if: { flag: 'eg_lan1' }, say: ['A door beside the lantern poster, with no handle on the outside and a small brass slot. Something card-shaped goes in it.'] },
    { say: ['A door with no handle on the outside.'] },
  ];
  D.maps.eg_interview = { name: 'ROOM 0', size: [14, 9], theme: 'hotel', wallH: 10, dark: 0.4, music: 'tense',
    paint: [['fill', '#'], ['c', 1, 1, 12, 7], ['c', 6, 8, 7, 8]],
    objs: [
      S('door', 7, 7.4, 'up'), X('out', 6, 8, 'avalon', 'eg_lan_door', { tw: 2 }), Z('eg_lanz', 0, 0, 13, 8, { set: 'eg_lan_in', area: 'ROOM 0' }),
      N('eg_interviewer', 'gent', 6.5, 2.4), P('table2', 6.5, 3.8), P('closet', 11.5, 1.6, { read: 'eg_coats' }), P('lamp', 2, 1.6),
      P('papers', 9.5, 3.6, { id: 'eg_card', act: 'eg_card', label: 'LOOK', glint: { noClue: 'next_card' } }), L(6.5, 3.5, 40, '#ffe8c0'),
    ] };
  read('eg_coats', 'note', 'A WARDROBE', ['Forty-one wooden hangers, and forty-one grey coats on them, all the same coat. One more hanger, at the end, with nothing on it yet.', 'There is a name tape sewn into every collar. All forty-one say the same thing: "OBSERVER".']);
  D.scripts.eg_card = [
    { if: { clue: 'next_card' }, say: ['The card. You put it face down. It does not help.'] },
    { say: ['An identity card on the table, made out already. GRADE: OBSERVER. REPORTS TO: THE HOUR. The photograph is the grey man\'s face.', 'The date is next month. Under the photograph, in pencil, somebody has written your name, and then rubbed it out, not very hard.'], do: { clue: 'next_card' } },
  ];
  D.scripts.eg_interviewer = [
    { if: { flag: 'eg_tookcoat' }, who: INTER, say: ['The coat suits you. It suits everybody. You will find people stop looking at you in it. That is the first thing. You will get used to the second thing.', 'Not yet. You will be told where to stand.'] },
    { if: { flag: 'eg_lan_done' }, who: INTER, say: ['Everybody says no. Then they notice something else, and something else, and one morning the noticing is all there is, and they come back for the coat.', 'The hanger will be here.'] },
    { who: INTER, say: ['Sit down. ...You got here by the poster, the phone and the box. Most people stop at the poster. They think it is an advert for a lamp.', 'We are looking for people who notice. Not clever people. Clever people explain things away. People who cannot stop seeing that the cereal has a different letter on it.',
      'There is a coat on the rack. It fits everybody. It comes with a face nobody remembers and a street to stand on. You will see everything. You will never be seen. You will never be asked a question again.', 'Forty-one people have taken it. Nobody has taken it twice. Well?'],
      choices: [
        { t: 'TAKE THE COAT', say: ['@' + INTER + ': Good. Put it on. ...There. Look in the window. Who is that?', '@YOU: I do not know.', '@' + INTER + ': Nor will anybody else. Welcome to the Hour. Report when you are told. Until then, go home, and notice.'], do: { set: ['eg_lan_done', 'eg_tookcoat'], clue: 'lantern_offer', obs: 3 } },
        { t: 'SAY NO', say: ['@' + INTER + ': Everybody says no. That was always in the puzzle as well.', '@' + INTER + ': Take the card on the table, if you like. It is yours either way. It has always been yours.'], do: { set: 'eg_lan_done', clue: 'lantern_offer' } },
      ] },
  ];
  thread({ id: 'eg_lantern', board: 'cn', no: 4419103, req: MID, onRead: { set: 'eg_lan_read' }, title: '[LANTERN] we are looking for highly perceptive individuals',
    op: { text: 'We are looking for highly perceptive individuals. To find them, we have devised a test. There is a message hidden on a poster in Old Town. Find it, and it will lead you to us. Good luck. ⌘ LANTERN' },
    posts: [{ text: 'this was posted in 2007. and 1998. and 1991. same words. the lantern is drawn the same, line for line' }, { text: 'arg for a band probably' }, { text: 'my cousin solved it in 2007. we have a photo of him from before. people walk past him now. i walk past him' }, { text: 'the poster is next to a door with no handle. dont' }] });
  QUEST('lantern', 'LANTERN', MID, [
    ['Read LANTERN\'s post on the Burrow.', { flag: 'eg_lan_read' }, 'Your computer at home: THE BURROW.'],
    ['Find the message on the poster in Old Town.', { flag: 'eg_lan1' }, 'Old Town, on the south wall of the block below Downtown: a lantern drawn in one line. Turn the wheel until the letters are words.'],
    ['Answer the corner phone.', { flag: 'eg_lan2' }, 'The payphone round the corner from the poster, in the lane down the west side of the Lodge. Hold the receiver where the voice is.'],
    ['Open the dead drop.', { item: 'eg_laninvite' }, 'The green box at the top of the slipway in the harbour. It wants lockpicks, and steady hands.'],
    ['Go to the interview.', { flag: 'eg_lan_in' }, 'The door with no handle, next to the lantern poster in Old Town. The card goes in the slot.'],
    ['Hear the offer.', { flag: 'eg_lan_done' }, 'The man at the table.'],
    ['Look at the card on the table.', { clue: 'next_card' }, 'Room 0, on the table, by the interviewer.'],
    ['Pin it on your board: THE GREY MAN IS WHOEVER SOLVED IT.', { hyp: 'h_lantern' }, 'Your evidence board at home: the interview and the card.'],
  ]);

  // =================================================================== THE SEAM WIDENS (after the HUM: Canal Park, the Exchange)
  const IDA = who('IDA CRANE, NIGHT ASTRONOMER', 'astronomer'), PASTER = who('A PASTE FOREMAN', 'tech'), PAINTER = who('A PASTER', 'tech');
  A.paint.push(['D', 382, 70, 382, 70]);
  A.objs.push(N('eg_ida', 'astronomer', 15.5, 41.5, { if: LATE }), P('telescope', 17.5, 41.5, { read: 'eg_idascope' }), Z('eg_nz_ida', 8, 36, 24, 47, { set: 'near_eg_ida' }),
    N('eg_pasteman', 'tech', 386.5, 72.6, { if: LATE, label: 'LIFT' }),
    X('eg_paste_in', 382, 70, 'eg_paste', 'door', { needs: { item: 'eg_pastecard' }, deny: 'eg_paste_deny' }), S('eg_paste_door', 382.5, 71.6, 'down'));
  read('eg_idascope', 'note', 'IDA\'S TELESCOPE', ['Pointed straight up, at a line across the sky that you have learned not to look at. Through the glass, the line has edges. The edges are further apart than they were.']);
  const SCOPES = [[6.5, 34.5, 'A park telescope on the west lawn of Canal Park, coin slot taped over.'], [112.5, 38.5, 'A brass telescope on a stand at the east end of Old Town, chained to a bollard.'], [120.5, 60.5, 'An old harbour telescope on the quay, pointed at the sky instead of the sea.']];
  SCOPES.forEach(([x, y, where], k) => {
    const f = 'eg_seam' + (k + 1);
    A.objs.push(P('telescope', x, y, { id: 'eg_scope' + (k + 1), act: 'eg_scope' + (k + 1), label: 'LOOK UP', glint: { flag: 'met_eg_ida', not: f } }));
    D.scripts['eg_scope' + (k + 1)] = [
      { if: { flag: f }, say: [where + ' Your reading is in Ida\'s book. You do not need to look again. You do anyway.'] },
      { if: { flag: 'met_eg_ida' }, say: [where, 'You swing it up to the seam and try to hold both edges in the glass at once.'], ui: 'tune', pick: { hard: k + 1, title: 'MEASURE THE SEAM', hint: 'Hold to bring both edges into the glass. Let go and it drifts. Hold it there.', on: 'There. Both edges.', say: ['You read the gap off the scale. You read it again. Wider than the number Ida gave you from last week.'], do: { set: f } } },
      { say: [where + ' It points up. Everything points up, lately.'] },
    ];
  });
  D.scripts.eg_ida = [
    { if: { flag: 'eg_ida_done' }, who: IDA, say: ['An inch a day. I have done the sum for when it is wide enough for something to come through. I am not going to tell you the answer.', 'I am going to keep measuring. Somebody should write down what it was like before.'] },
    { if: { clue: 'paste_order' }, who: IDA, say: ['"No longer being held from this side." ...So the tower held it. All those years we hated the hum, it was the hum that was holding the door.', 'And you switched it off. I am not blaming you. Somebody had to. It is only that nobody knew what it was holding.', 'Take this. And when it opens, if it opens, be indoors. Or don\'t. I am going to be up here with the telescope.'], do: { set: 'eg_ida_done', give: 'heartc', coins: 40 } },
    { if: { flag: ['eg_seam1', 'eg_seam2', 'eg_seam3'], noClue: 'seam_width' }, who: IDA, say: ['Three angles. Let me... yes. An inch. An inch every morning since 3:33 on the night the tower went quiet. Before that, forty years, not a hair.', 'Somebody paints over it every dawn. The paste planes, out of a works in the Exchange. Their shift lead walks the pavement outside it with his card on a clip. I would like to know what their orders say.'], do: { clue: 'seam_width' } },
    { if: { clue: 'seam_width' }, who: IDA, say: ['The paste works, in the Exchange, on the south side. The shift lead has a card on his belt. Find out what they have been told.'] },
    { if: { not: 'met_eg_ida' }, who: IDA, say: ['Don\'t. Don\'t look straight at it, it makes your eyes water. Look a little to one side.', 'The seam. I have measured it every night for forty years. It was the same width for forty years. Since the WAVE 9 tower went quiet it has been getting wider.',
      'I need it from three angles, or it is only my word. A park telescope on the west lawn here, the one on the stand at the east end of Old Town, and the old one on the harbour quay. Hold both edges in the glass.'], do: { set: 'met_eg_ida' } },
    { who: IDA, say: ['Three telescopes: the west lawn of this park, the east end of Old Town, the harbour quay. Both edges in the glass.'] },
  ];
  D.scripts.eg_pasteman = [
    { if: { item: 'eg_pastecard' }, who: PASTER, say: ['(He checks his belt for his card, finds the clip empty, and looks up at the sky as if it took it.)'] },
    { if: { flag: 'met_eg_ida' }, say: ['A man in white overalls stiff with something grey, pacing outside the works with his eyes on the sky. A card on a clip at his belt, tacky at one corner.'], ui: 'pocket', pick: { hard: 3, title: 'LIFT THE CARD', say: ['The clip lets go with a small wet sound. He does not notice. He is counting the seam.'], do: { give: 'eg_pastecard' }, fail: { say: ['He turns. "You are standing under it," he says, and moves you a yard to the left, and goes back to looking up.'] } } },
    { who: PASTER, say: ['Double shifts. Morning and evening. Do not ask me what for. They have not told us what for. That is how I know it is bad.'] },
  ];
  D.scripts.eg_paste_deny = [{ say: ['A loading door with a card reader: "AVALON HOLDINGS FACILITIES. SKY MAINTENANCE (PASTE)." Grey drips run down the wall under it, from the inside.', 'The shift lead pacing outside has a card on his belt.'] }];
  D.maps.eg_paste = { name: 'SKY MAINTENANCE (PASTE)', size: [18, 17], theme: 'factory', wallH: 13, dark: 0.55, music: 'tense',
    paint: [['fill', '#'], ['w', 1, 1, 12, 2], ['m', 4, 3, 5, 15], ['n', 4, 10, 15, 12], ['n', 4, 5, 15, 7], ['m', 4, 16, 5, 16]],
    objs: [
      S('door', 5, 15.2, 'up'), X('out', 4, 16, 'avalon', 'eg_paste_door', { tw: 2 }), Z('eg_pastez', 0, 0, 17, 16, { set: 'eg_paste_in', area: 'SKY MAINTENANCE (PASTE)' }),
      watcher('eg_paster1', 'tech', 15.4, 11, Math.PI, 0.6, 'eg_paste_caught'), watcher('eg_paster2', 'tech', 15.4, 6, Math.PI, 0.72, 'eg_paste_caught'),
      W('notice', 8, 9, { read: 'eg_paste_rules' }), P('boxes', 2, 1.6, { id: 'eg_pastebin', act: 'eg_pastebin', label: 'SORT', glint: { noClue: 'paste_order' } }),
      W('corkboard', 8, 0, { read: 'eg_paste_board' }), P('desk2', 10.5, 1.8, { read: 'eg_paste_desk' }),
      L(6, 1.5, 36, '#ffe0a0'), L(10, 11, 34, '#a8ffd8'), L(10, 6, 34, '#a8ffd8'), L(5, 14, 22, '#c8e0ff'),
    ] };
  read('eg_paste_rules', 'notice', 'VAT ROOM RULES', ['"ONE PASTER TO A VAT ROW. WATCH YOUR ROW. IF THERE IS ANYBODY IN YOUR ROW WHO IS NOT A PASTER, WALK THEM OUT. DO NOT LOOK UP THROUGH THE ROOF LIGHTS DURING A PUSH."', 'Somebody has scratched a tally beside it. The tally is headed PUSHES.']);
  read('eg_paste_board', 'notice', 'THE SHIFT BOARD', ['"COATS PER DAY: 1 (1983-THIS MONTH). 2 (FROM THE 9TH). 3 (PENDING)."', 'A newer sheet, pinned over the old: "ALL CREWS: IT IS NOT WEATHER."']);
  read('eg_paste_desk', 'paper', 'THE SHIFT LEAD\'S DESK', ['A mug that says WORLD\'S OKAYEST DAD. A roll of the grey paste in a tin, labelled "SKY (MATT)". A form for a transfer to the night shift, filled in and torn up.']);
  D.scripts.eg_paste_caught = [{ who: PAINTER, say: ['(A paster in a white hood turns his head. His overalls are stiff to the waist with grey.)', '"Not in my row." He walks you out by the elbow, looking up the whole way, through the roof lights, at whatever is pushing.'], do: { to: ['avalon', 'eg_paste_door'], obs: 1 } }];
  ['eg_paster1', 'eg_paster2'].forEach(id => { D.scripts[id] = D.scripts.eg_paste_caught; });
  D.scripts.eg_pastebin = [
    { if: { clue: 'paste_order' }, say: ['The shredder bin. Everything else in it is about overtime.'] },
    { say: ['The shredder bin by the shift lead\'s desk. One page went through the long way: strips, not confetti.'], ui: 'shred', pick: { hard: 2, text: 'THE DOOR IS NO LONGER BEING HELD FROM THIS SIDE', say: ['"SINCE THE TOWER WENT QUIET: DOUBLE COATS. THE DOOR IS NO LONGER BEING HELD FROM THIS SIDE. DO NOT TELL THE CREWS WHAT IS PUSHING."'], do: { clue: 'paste_order' } } },
  ];
  D.calls.push({ id: 'c_eg_seam', from: 'DANA VOX', req: LATE, lines: ['It\'s Dana. Have you looked up this week? Don\'t, if you haven\'t.', 'The seam is wider. There is a woman in Canal Park who has measured it every night for forty years. She says it never moved until the night we switched the tower off.', 'Go and see her. I would, but I have stopped being able to look at it.'] });
  QUEST('widens', 'THE SEAM WIDENS', Object.assign({ any: [{ flag: 'near_eg_ida' }, { flag: 'met_eg_ida' }, { flag: 'hum_solved' }] }, LATE), [
    ['Find the astronomer in Canal Park.', { flag: 'met_eg_ida' }, 'Canal Park, south of Elm Block, by the big telescope pointed straight up.'],
    ['Measure the seam from three telescopes.', { flag: ['eg_seam1', 'eg_seam2', 'eg_seam3'] }, 'The park telescope on the west lawn of Canal Park, the one on a stand at the east end of Old Town, and the old one on the harbour quay. Hold both edges in the glass.'],
    ['Take the readings to Ida.', { clue: 'seam_width' }, 'Canal Park.'],
    ['Lift the paste shift lead\'s card.', { item: 'eg_pastecard' }, 'He paces outside the paste works in the Exchange, on the south side. Hold LIFT while he looks up; let go when he twitches.'],
    ['Get into the paste works.', { flag: 'eg_paste_in' }, 'The loading door on the south side of the Exchange, next to him. The card opens it.'],
    ['Find out what the crews have been told.', { clue: 'paste_order' }, 'Up the corridor, past two pasters who each watch their own vat row: cross when the cone swings away. The shift lead shreds his orders: piece the strips back together.'],
    ['Tell Ida.', { flag: 'eg_ida_done' }, 'Canal Park.'],
    ['Pin it on your board: THE HUM WAS HOLDING THE SKY SHUT.', { hyp: 'h_heldshut' }, 'Your evidence board at home: the seam\'s width and the paste order.'],
  ]);

  // =================================================================== THE RESERVED HOUR (after the HUM: Elm Block, City Hall)
  const GREY = who('THE GREY MAN', 'gent'), DESK = who('THE RECEPTIONIST', 'lady');
  A.paint.push(['D', 126, 8, 126, 8]);
  const GTAIL = { type: 'suit', name: 'THE GREY MAN', path: [[30, 12], [60, 12], [120, 12], [126, 10], [126, 9]], do: { set: 'eg_hour_seen' }, end: 'HE STOPS AT A SIDE DOOR OF CITY HALL YOU HAVE NEVER SEEN, CHECKS HIS WATCH, AND GOES IN.', made: 'HE TURNS ROUND. HE DOES NOT LOOK SURPRISED. HE LOOKS AT HIS WATCH, AND WALKS ON.' };
  A.objs.push(N('eg_greyman', 'gent', 30.5, 12.5, { if: { flag: 'hum_solved', not: 'eg_grey_lifted' }, label: 'LIFT' }), Z('eg_nz_grey', 22, 8, 40, 16, { set: 'near_eg_grey' }),
    P('spot', 33.5, 12.5, { id: 'eg_greywait', act: 'eg_greywait', label: 'WAIT', glint: { flag: 'eg_grey_lifted', not: 'eg_hour_seen' } }),
    X('eg_wait_in', 126, 8, 'eg_waiting', 'door', { needs: { item: 'eg_greycard' }, deny: 'eg_wait_deny' }), S('eg_wait_door', 126.5, 9.6, 'down'));
  D.scripts.eg_greyman = [
    { if: { not: 'met_eg_greyman' }, who: GREY, say: ['(A man in a grey coat, across the street from Elm Arms, looking at your window. He has been there every day since the tower went quiet. You have never once seen him arrive.)', '"Not yet," he says, to nobody, and checks his watch.', '(A card sits in a holder on his lapel. It is the only thing about him you can remember once you look away.)'], do: { set: 'met_eg_greyman' } },
    { say: ['The grey man. He is looking at your window, not at you. The card is on his lapel.'], ui: 'pocket', pick: { hard: 3, title: 'LIFT THE CARD', say: ['The card comes off the lapel. He does not move. Then he checks his watch, as if it had told him something, and sets off east.'], do: { give: 'eg_greycard', clue: 'grey_card', set: 'eg_grey_lifted', tail: GTAIL }, fail: { say: ['He looks at you for the first time. It is like being looked at by a street. "Not yet," he says.'] } } },
  ];
  D.scripts.eg_greywait = [
    { if: { flag: 'eg_hour_seen' }, say: ['Where the grey man used to stand. The pavement is dry here when it rains.'] },
    { if: { flag: 'eg_grey_lifted' }, say: ['You stand where he stood, and look at your own window. At exactly the same minute as yesterday, he comes back round the corner, and sets off east again.'], do: { tail: GTAIL } },
    { say: ['A dry patch of pavement.'] },
  ];
  D.scripts.eg_wait_deny = [
    { if: { flag: 'eg_hour_seen' }, say: ['A side door of City Hall, under the clock. It was not here before. A brass slot beside it, the size of a card.'] },
    { say: ['Plain stone. City Hall\'s east wall.'] },
  ];
  D.maps.eg_waiting = { name: 'THE WAITING ROOM', size: [22, 11], theme: 'exec', wallH: 12, dark: 0.5, music: 'night',
    paint: [['fill', '#'], ['c', 1, 1, 20, 9], ['c', 10, 10, 11, 10]],
    objs: [
      S('door', 11, 9.4, 'up'), X('out', 10, 10, 'avalon', 'eg_wait_door', { tw: 2 }), Z('eg_waitz', 0, 0, 21, 10, { set: 'eg_wait_in', area: 'THE WAITING ROOM (11:58)' }),
      W('clock', 10, 0, { read: 'eg_wait_clock' }), N('eg_recept', 'lady', 10.5, 2.4), P('desk2', 13.5, 2),
      N('eg_g1', 'clerk', 3.5, 5.5, { face: 'right' }), N('eg_g2', 'tech', 3.5, 8, { face: 'right' }), N('eg_g3', 'gent', 17.5, 5.5, { face: 'left' }), N('eg_g4', 'grey', 17.5, 8, { face: 'left' }),
      P('bench', 6, 5.6), P('bench', 15, 5.6), P('bench', 6, 8.1), P('bench', 15, 8.1), P('plant', 1.8, 1.6), P('plant', 19.2, 1.6),
      P('papers', 7.5, 2.6, { id: 'eg_book', act: 'eg_book', label: 'READ', glint: { noClue: 'hour_book' } }),
      L(10.5, 4, 50, '#fff0d0'), L(4, 7, 26, '#e0d8ff'), L(17, 7, 26, '#e0d8ff'),
    ] };
  read('eg_wait_clock', 'plaque', 'THE CLOCK', ['11:58. The second hand goes round, and round, and the minute hand does not move.', 'Under the clock, in small brass letters: "THIS MINUTE IS RESERVED."']);
  D.scripts.eg_book = [
    { if: { clue: 'hour_book' }, say: ['The visitors\' book. Tonight\'s page is filling up in handwriting you are starting to recognise.'] },
    { say: ['A visitors\' book, open on the carpet by the desk, where somebody put it down to sign and never picked it up. Every night, the same hour: 11:58. Every name is a job: PROOFREADER. SCENERY (NIGHTS). OBSERVER. OBSERVER. OBSERVER. PASTE (DOUBLE SHIFT).', 'And one line in a hand that is not a hand: "GUEST 4 (THE SEAM)". Under PURPOSE OF VISIT, every one of them has written the same word. STAFF.'], do: { clue: 'hour_book' } },
  ];
  const GUESTS = {
    eg_g1: ['A PROOFREADER', 'clerk', ['(She is checking the visitors\' book from across the room, for spelling.)', 'We are all early. We are always early. The minute does not start until somebody is late, and nobody is ever late.']],
    eg_g2: ['A SCENERY MAN', 'tech', ['You are the subject. I would know you anywhere. I have built a great deal of you.', 'I am not supposed to talk to the subject. But it is 11:58, and nothing that happens in 11:58 has happened.']],
    eg_g3: ['AN OBSERVER', 'gent', ['(He has the grey man\'s face. So, you notice, does the next man along the bench, behind his newspaper.)', 'Your card is in Records. Your coat is on the hanger. We are very patient. That is the whole of the job.']],
    eg_g4: ['GUEST 4 (THE SEAM)', 'grey', ['(It is not sitting on the bench so much as resting near it. Its eyes are very large and very tired.)', 'WE CAME IN BY THE TRAIN UNDER THE DESERT TO COLLECT. WE HAVE BEEN WAITING TO BE SEEN SINCE 1983.', 'THE ONE WE ARE OWED SITS AT THE BOTTOM OF YOUR CABLE AND PAYS US IN YOU. SINCE YOUR TOWER STOPPED, IT HAS STOPPED PAYING. WE ARE VERY PATIENT ALSO. NOT FOREVER.']],
  };
  for (const [id, [name, ch, say]] of Object.entries(GUESTS)) { who(name, ch); D.scripts[id] = [{ who: name, say }]; }
  D.scripts.eg_recept = [
    { if: { item: 'eg_appt' }, who: DESK, say: ['The lift is beside the root, in the Hollow, under the old metro. It only goes down. Mind the gap: there is a great deal of it.'] },
    { if: { clue: 'hour_book' }, who: DESK, say: ['Name? ...No, do not tell me, I have it. Everybody comes through here in the end, dear, one way or the other. You are just early.', 'You want to see who all this is for. Everybody does, once. It does not see visitors. It sees collateral. But the Underwriter keeps office hours, at the bottom of the line.',
      'Here. An appointment. It says to bring the city. Somebody has crossed that out. I think it was me. I have been on this desk since 1583 and I am allowed one small kindness a century.'], do: { give: 'eg_appt' } },
    { who: DESK, say: ['Do sign the book. Everybody signs the book. Then you may approach the desk.'] },
  ];
  D.texts.push({ id: 't_eg_grey', from: 'UNKNOWN NUMBER', req: LATE, t: 'there is a man across the street from your building. he has been there since the tower stopped. he is not there for the street.' });
  QUEST('hourguest', 'THE RESERVED HOUR', Object.assign({ any: [{ flag: 'near_eg_grey' }, { flag: 'met_eg_greyman' }, { flag: 'eg_lan_done' }] }, LATE), [
    ['See who is waiting outside your building.', { flag: 'met_eg_greyman' }, 'Elm Block, across the street from Elm Arms, a little east.'],
    ['Lift the card off his lapel.', { item: 'eg_greycard' }, 'Hold LIFT while he looks at your window; let go when he twitches.'],
    ['Follow him without being seen.', { flag: 'eg_hour_seen' }, 'Stay well behind him. When the eye shows over his head he is looking back: be far away, or out of sight. If he spots you, WAIT where he stood and he comes round again.'],
    ['Go in.', { flag: 'eg_wait_in' }, 'The side door at the east end of City Hall, in Downtown. His card goes in the slot.'],
    ['Read the visitors\' book.', { clue: 'hour_book' }, 'Open on the carpet, by the desk.'],
    ['Ask at the desk.', { item: 'eg_appt' }, 'The receptionist.'],
    ['Pin it on your board: THE RESERVED HOUR IS THE STAFF ROOM.', { hyp: 'h_hourstaff' }, 'Your evidence board at home: the visitors\' book and the grey man\'s card.'],
  ]);

  // =================================================================== THE BOTTOM OF THE LINE (after the HUM: down from the Hollow)
  Object.assign(C.foes, {
    underwriter: { ai: 'shooter', boss: true, r: 3.4, speed: 22, sight: 99, near: 26, far: 48, windup: 0.6, dart: 100, dartR: 1.3, dmg: 1, cd: [0.8, 1.4], range: 70, reach: 9, weight: 3, enrage: { at: 0.3, cd: [0.5, 0.9] }, coins: [0, 0],
      name: 'THE UNDERWRITER', hp: 40, summon: { type: 'echo', n: 3 } },
  });
  D.bossTalk = D.bossTalk || {};
  D.bossTalk.underwriter = {
    meet: ['You have an appointment. How unusual. Most people come down here as a figure.', 'Sit. No? Then stand. It makes no difference to the sum.'],
    crack: 'You cannot default on me! You are not the borrower! You are the instalments!',
    down: ['Very well. You want the account. Everybody does, once they are this far down. Nobody has been this far down.', 'It came here in 1583 in the hold of a ship, owing. Not owed: owing. It borrowed itself from something outside the sky, and ran, and shut the sky behind it to hide.',
      'It could not pay. So it built a city to pay with. Not the money. The calm. The HUM took the calm out of every one of you, every day, and sent it down the cable to me, and I paid it over. Forty years of instalments. You were very good instalments.', 'You switched off the tower. The payments have stopped. The ones it owes have noticed. Some of them are already in the waiting room.'],
    gist: 'The Creditor is itself in debt, to something outside the sky. The HUM took the city\'s calm and paid it over as interest. You stopped the payments.',
    mini: false, group: 'avalon', up: ['creditor'], tie: 'I WRITE THE POLICY. THE CREDITOR SIGNS WITH AN EYE. THE ONES IT OWES SIGN WITH NOTHING AT ALL.', bye: 'The account remains open. Accounts always remain open.',
  };
  D.portraits['THE UNDERWRITER'] = 'underwriter';
  read('eg_root_sign', 'notice', 'A NOTICE', ['"STAFF ONLY BELOW THIS POINT. VISITORS BY APPOINTMENT. COLLATERAL BY THE OTHER LIFT."', 'There is no other lift.']);
  read('eg_root_plaque', 'plaque', 'THE ACCOUNTS DOOR', ['"ACCOUNTS ARE SETTLED FROM THE MIDDLE OUTWARD: THE MIDDLE LEDGER, THEN THE LEFT, THEN THE RIGHT."', '(The levers, from the left: the left ledger, the middle ledger, the right ledger.)']);
  read('eg_root_desk', 'paper', 'THE UNDERWRITER\'S DESK', ['An inkwell, a blotter, and a brass plate: "THE UNDERWRITER. SINCE 1583. NO ENQUIRIES." Under the blotter, a photograph of a city from above, taken from somewhere higher than the sky.']);
  D.scripts.eg_root_lock = [
    { if: { flag: 'eg_root_open' }, say: ['The lift cage beside the root. It is waiting.'] },
    { if: { item: 'eg_appt' }, say: ['Beside the great root, where the cable goes into the floor, there is a lift cage with brass gates. It was not here before. A slot by the gate, card-sized.', 'You put the appointment card in. The gates fold open. The lift has one button. It says DOWN.'], do: { set: 'eg_root_open' } },
    { if: { hyp: 'h_onehole', item: 'jack' }, say: ['Beside the great root, where the cable goes into the floor, a lift cage with brass gates and a port under the call button.', 'Socket\'s jack fits it.'], ui: 'route', pick: { hard: 3, title: 'CALL THE LIFT', say: ['The panel says: NO APPOINTMENT. And then, after a while: VERY WELL. The gates fold open.'], do: { set: 'eg_root_open' } } },
    { say: ['The cable goes into the floor here, thick as the trunk of a tree. Beside it, set into the rock, the brass gates of a lift cage, shut.', 'A slot by the gates: "BY APPOINTMENT." Somebody, somewhere, makes the appointments.'] },
  ];
  D.buildLevel({ id: 'eg_root', name: 'THE BOTTOM OF THE LINE', place: 'THE BOTTOM OF THE LINE (UNDER THE HOLLOW)', theme: 'exec', dark: 0.6, lightCol: '#ffd8a0', wallH: 12, room: [26, 15], music: 'tense', grow: 3, relay: false,
    names: ['THE SPLICE', 'THE WARM ROOM', 'THE LONG DESCENT', 'THE COAT ROOM', 'THE ARCHIVE OF DEBTS', 'THE QUIET'],
    entry: { map: 'hollow', at: 'eg_rootdoor', walk: false, kind: 'shaft', x: 83, y: 22, sx: 83, sy: 23.2, sdir: 'down', needs: { flag: 'eg_root_open' }, deny: 'eg_root_lock', label: 'GO DOWN' },
    rooms: [
      { name: 'THE CABLE SHAFT', floor: 'd', foes: ['shade', 'shade'], gate: 'clear', props: [['lamp', 4, 2.6], ['crate', 21, 2.6]], walls: [['notice', 12, { read: 'eg_root_sign' }]] },
      { name: 'THE SPLICING GALLERY', floor: 'd', foes: ['echo', 'shade', 'blank'], gate: 'key', props: [['cable', 5, 2.6], ['cable', 21, 12.2]] },
      { name: 'THE METER HALL', floor: 'n', foes: ['blank', 'blank', 'echo', 'shade'], gate: 'sensors', props: [['panel', 5, 2.6], ['panel', 21, 2.6]],
        clue: ['papers', 12.5, 11.6, 'cable_end', ['The cable comes out of the rock, the thickness of a tree, and ends. Not in a machine. In a brass meter on a wooden counter, like the gas meter in your mum\'s hall.', '"CALM, RECEIVED. CREDITED TO ACCOUNT 1583." The needle sits hard over to the right, where it has sat since 1983. As you watch, it twitches. It drops a hair.']] },
      { name: 'THE ARCHIVE OF DEBTS', floor: 'c', foes: ['echo', 'echo', 'blank'], gate: 'levers', levers: { order: [1, 0, 2], plaque: 'eg_root_plaque' }, props: [['cabinet', 5, 2.6], ['cabinet', 21, 2.6], ['bookshelf', 5, 12.2]] },
      { name: 'THE ANTEROOM', floor: 'c', foes: ['echo', 'shade', 'blank', 'echo'], gate: 'clear', props: [['bench', 5.6, 12.4], ['plant', 21, 2.6], ['plant', 3.4, 2.6]] },
      { name: 'THE BOTTOM', floor: 'c', props: [['deskexec', 12.5, 2.6, { read: 'eg_root_desk' }], ['cabinet', 21, 2.6]],
        clue: ['papers', 20, 12.4, 'creditor_ledger', ['A ledger the size of a door, open on a stand. Not the city\'s account. Its own. "TO: OUTSIDE. PRINCIPAL: ONE PASSENGER, 1583."', '"INTEREST: PAID DAILY, IN CALM, ONE CITY. BALANCE: NOT YET." The last forty years are one line a day, in a hand that never changes. The newest lines are blank.']] },
    ],
    boss: ['underwriter', 12.5, 6.2], reward: ['heartc', 4, 11], hyp: 'h_bottom', secs: 1100, done: g => !!(g.st.flags.eg_root_boss && g.st.clues.creditor_ledger),   // (the board at home is the quest's last step)
    kit: { map: 'hollow', at: 'eg_rootdoor', st: { items: { bat: true, flashlight: true, hat: true, camera: true, lockpicks: true, eg_appt: true }, flags: { day: true, hum_solved: true, eg_root_open: true }, maxHp: 18, weapon: 'bat' } } });
  D.levels[D.levels.length - 1].afterHum = true;   // (it opens after the HUM is off, so it has no relay of its own)
  D.endings.bottom = { lines: [
    'At the bottom of the hole there was an office, and in the office there was a desk, and on the desk there was an account.',
    'The HUM had not been a weapon, or a drug, or a broadcast. It had been a standing order.',
    'Every calm afternoon in New Avalon had been paid over, in instalments, to something outside the sky that the Creditor owed.',
    'You had stopped the payments. Above you, the seam was an inch wider than it had been yesterday.',
    'You climbed back up the cable for a long time.',
    'When you came out into the Hollow, the meter behind you had started, very slowly, to tick back.',
  ], after: 'Your computer pings. A new thread on the Burrow: "the guests in the waiting room have stopped being patient." ... There is no bottom. There is only further down.' };
  QUEST('bottom', 'THE BOTTOM OF THE LINE', Object.assign({ any: [{ item: 'eg_appt' }, { hyp: 'h_onehole' }, { flag: 'eg_root_open' }] }, LATE), [
    ['Go down to where the cable goes.', { flag: 'eg_root_open' }, 'The Hollow, under the old metro: the great root by the pink light, in the east. A lift beside it goes down, for anybody with an appointment.'],
    ['Go down.', { flag: 'eg_root_in' }, 'The lift beside the root.'],
    ['Find what the cable runs into.', { clue: 'cable_end' }, 'The Meter Hall, part of the way down.'],
    ['Meet whoever keeps the account.', { flag: 'eg_root_boss' }, 'At the very bottom. The Underwriter fires from a distance and calls up earlier yous: close the gap while it winds up.'],
    ['Read the account.', { clue: 'creditor_ledger' }, 'The ledger on the stand, in the last room.'],
    ['Pin it on your board: THE CITY IS THE INTEREST.', { hyp: 'h_bottom' }, 'Your evidence board at home: where the cable ends, and the Creditor\'s own ledger.'],
  ]);

  // ------------------------------------------------------------------ the Burrow, the feed
  thread({ id: 'eg_seam2', board: 'ufo', no: 4419104, req: LATE, title: 'the seam is WIDER. i have photos from the same window every morning',
    op: { text: 'same window, same time, same lens, since the tower went quiet. it is wider every day. you can see the planes paint it over at dawn and by noon the edges are showing again.' },
    posts: [{ text: 'there is an old lady in canal park with a telescope who has been saying this for a week' }, { text: 'switching off the hum was a good thing. say it with me. a good thing' }, { text: 'something pushed on it last night. the whole sky went tight like a drum skin. my dog will not go outside' }] });
  if (D.feed) D.feed.push(
    { a: 'city', t: 'THE OFFICE OF CONTINUITY reminds residents that it does not exist, and never has. Thank you for your continued cooperation.', req: { clue: 'edit_log' } },
    { a: 'city', t: 'AVALON HOLDINGS FACILITIES: the extra paste flights at dawn are routine maintenance. The sky has always needed two coats.', req: LATE },
    { a: 'city', t: 'ALL PUBLIC CLOCKS will continue to observe the reserved minute. Please do not wait up for it.', req: { clue: 'hour_book' } },
  );
})(typeof window !== 'undefined' ? window : globalThis);
