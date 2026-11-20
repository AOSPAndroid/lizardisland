// ============================================================================
// THE RABBIT HOLE: UNDER THE FLYOVER. The Remainder was only the front step. The camp itself is under the ring road,
// east of the Grid: four hundred and some people in tents between the flyover's legs, and the number goes up on Mondays.
//   Two kinds of people live here. THE ROW: the ones a machine replaced (a radiologist, a claims adjuster, a translator,
//   the engineer who built the machine that fired him, a pharmacist, the van's old driver, four heads of department who
//   still hold a standup every morning). THE WITNESS CORNER: the ones who told the truth about the city, and lost
//   everything in six weeks (an auditor, a drone pilot, a records clerk, a scientist, a prison officer).
//   Every night a drone counts them. The count goes to the prison: THE HUSH's contract guarantees its beds 95% full, or
//   the city pays for the empty ones, so the city keeps a stock of people under the ring road and collects when the
//   beds run low. The zeros first (VETTA, the machine every employer asks, scores every whistleblower nought).
//   It is true. When you pin it on your board, the sweep comes (rem_swept) and the Witness Corner is taken: hush.js.
// Loaded after acid.js (prefix rem_). Every person, firm and place here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, G = D.maps.district;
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
  const MID = ['rescued', 'hum_lead'];
  const UP = { not: 'rem_swept' }, SWEPT = { flag: 'rem_swept' }, BACK = { flag: 'hu_freed' };

  // ------------------------------------------------------------------ what you find out
  Object.assign(D.items, {
    vettabadge: { name: 'A VETTA ASSESSOR\'S BADGE', desc: '"VETTA FIELD ASSESSMENT. R. PILBEAM. THIS BADGE OPENS VEHICLE 7." The photo on it is of a man who has never once been scored.' },
  });
  Object.assign(D.clues, {
    rem_letters: { kind: 'doc', title: 'THE SAME SENTENCE', text: 'Every letter of dismissal on the Row, from nine different companies, has one sentence in it: "YOUR ROLE HAS BEEN RECONCILED." Every one was written by MERIT, Permanent Temps\' staffing model. MERIT also wrote the job adverts for the machines that replaced them.', img: 'notes' },
    rem_transcript: { kind: 'doc', title: 'COURT FOUR', text: 'A transcript Mira kept: what the defendant said, and the court machine\'s translation beside it. "I was there" became "I did it". Six years. The machine is certified. Mira is not, any more.', img: 'notes' },
    rem_vetta: { kind: 'doc', title: 'THE CAMP\'S SCORES', text: 'VETTA, the screening machine every employer asks before it says no. The Row scores between 4 and 30: "REPLACED. LOW RISK." The Witness Corner scores nought, every one, for the same reason: "DISLOYALTY (PUBLIC STATEMENT)". Source of the reason: the Bureau of Continuity.', img: 'stub' },
    rem_quota: { kind: 'doc', title: 'THE COUNT AND THE SHORTFALL', text: 'The counting mast: "412 PRESENT. 3 NEW. 0 LEFT." Under it, a forecast: "THE HUSH (CONTINUITY CORRECTIONAL): OCCUPANCY 91%. CONTRACT FLOOR 95%. SHORTFALL 212. SOURCE: ZONE R. PRIORITY: VETTA 0 FIRST."', img: 'notes' },
  });
  Object.assign(D.hyps, {
    h_rem_stock: { a: 'rem_quota', b: 'rem_vetta', title: 'THE CAMP IS THE PRISON\'S WAITING ROOM', text: 'The Hush\'s contract guarantees it 95% full, or the city pays for the empty beds. So the city keeps a stock of people under the ring road, counts them every night, and when the beds run low it collects. The zeros first: the ones who told the truth.', do: { set: 'rem_swept', obs: 5 } },
    h_rem_merit: { a: 'rem_letters', b: 'severance_slip', title: 'THE MACHINE THAT HIRES IS THE MACHINE THAT FIRES', text: 'MERIT writes the advert, picks the worker, ranks the worker and writes the letter: "YOUR ROLE HAS BEEN RECONCILED." Then it writes the advert for the machine that does the job now. Nobody fired anybody.', do: { obs: 3 } },
    x_rem_witness: { a: 'rem_vetta', b: 'bal_order', title: 'THE WITNESS LIST IS THE ARREST LIST', text: 'The emergency powers keep the address of everybody who ever told the city what they saw. VETTA reads that list and scores them nought. The sweep reads VETTA. One list, passed from hand to hand, and nobody ever has to sign it.', do: { obs: 3 } },
  });

  // ------------------------------------------------------------------ the way in: the Remainder's middle street runs on under the ring road
  G.paint.push(['B', 166, 72, 167, 79], ['ht', 18, 166, 72, 167, 79]);
  G.facades.push({ x0: 166, x1: 167, y1: 79, style: 'brick', col: [104, 104, 110] });
  G.objs.push(X('rem_flyin', 165, 74, 'rem_camp', 'fromgrid', { th: 4, set: 'rem_in' }), S('rem_flyback', 163, 75.5, 'left'), P('sign', 163.4, 72.2, { read: 'rem_flysign' }));
  read('rem_flysign', 'sign', 'A SIGN', ['"RING ROAD FLYOVER. NO DWELLING ZONE." Under it, in marker: "THERE ARE NO DWELLINGS. THERE ARE 412 OF US. COME IN."']);

  // =================================================================== THE CAMP (a map of its own: 100 x 60)
  const CW = 100, CH = 60, PIL = [8, 20, 32, 44, 56, 68, 80, 92];
  const paint = [['fill', 'd'], ['B', 0, 0, 99, 2], ['ht', 20, 0, 0, 99, 2], ['B', 0, 3, 1, 27], ['B', 0, 33, 1, 49], ['B', 98, 3, 99, 49], ['ht', 6, 0, 3, 1, 49], ['ht', 6, 98, 3, 99, 49], [':', 0, 28, 1, 32],
    [':', 11, 24, 97, 36], [':', 0, 50, 99, 52], ['~', 0, 53, 99, 56], ['B', 0, 57, 99, 59], ['b', 88, 53, 91, 56]];
  const facades = [{ x0: 0, x1: 99, y1: 2, style: 'brick', col: [92, 94, 100], sign: 'RING ROAD FLYOVER. NO DWELLING ZONE' }];
  for (const x of PIL) { paint.push(['B', x, 22, x + 1, 23], ['B', x, 38, x + 1, 39], ['ht', 20, x, 22, x + 1, 23], ['ht', 20, x, 38, x + 1, 39]); }   // (bare concrete legs: no facade, so no windows)
  const objs = [
    S('fromgrid', 2, 30, 'right'), X('togrid', 0, 28, 'district', 'rem_flyback', { th: 5 }),
    Z('rem_z_in', 0, 0, 99, 59, { set: 'rem_in' }), Z('rem_z_after', 0, 0, 99, 59, { set: 'rem_after', if: SWEPT }),
    Z('rem_z_gap', 0, 24, 10, 36, { area: 'UNDER THE FLYOVER' }), Z('rem_z_row', 2, 3, 45, 21, { area: 'THE ROW' }), Z('rem_z_corner', 46, 3, 73, 21, { area: 'THE WITNESS CORNER' }),
    Z('rem_z_market', 74, 3, 97, 21, { area: 'THE MARKET' }), Z('rem_z_commons', 11, 24, 97, 37, { area: 'THE COMMONS' }), Z('rem_z_standup', 2, 40, 30, 49, { area: 'THE STANDUP' }),
    Z('rem_z_field', 31, 40, 97, 49, { area: 'THE DRONE FIELD' }), Z('rem_z_tow', 0, 50, 99, 52, { area: 'THE TOWPATH' }),
  ];
  // the lamps: sodium on the pillars, fires in the commons
  for (const x of PIL) objs.push(L(x + 1, 24.6, 30, '#ffb060'), L(x + 1, 40.6, 26, '#ffb060'));
  [[14, 30], [36, 27], [50, 32], [70, 28], [88, 31], [17, 9], [44, 44], [90, 45], [8, 18]].forEach(([x, y]) => objs.push(P('campfire', x, y), L(x + 0.5, y + 0.5, 56, '#ff9a40', { flicker: 1 })));
  // lanterns on the tents, so the camp glows in patches at night
  [[12, 14], [32, 8], [40, 14], [52, 9], [68, 9], [80, 11], [94, 14], [22, 34], [62, 34], [84, 34], [30, 45], [58, 47], [70, 42]].forEach(([x, y]) => objs.push(L(x, y, 30, '#ffc070')));
  // more of the camp: tents everywhere there is room, washing, barrels, and five more people a machine replaced
  for (const [x, y] of [[24, 25.4], [46, 25.4], [56, 25.4], [84, 25.6], [94, 26.4], [12, 35], [36, 35.2], [68, 35.2], [86, 35.4], [54, 35.6], [46, 43], [52, 47.4], [86, 47.4], [87, 41.6], [6, 41.4], [18, 48], [30, 47.6], [74, 48]]) objs.push(P('tent', x, y));
  objs.push(P('laundry', 32, 24.6), P('laundry', 58, 24.8), P('laundry', 46, 40.6), P('barrel', 22, 35.6), P('barrel', 66, 24.8), P('crate', 80, 25), P('sacks', 40, 35.6), P('boxes', 92, 29),
    P('couch', 89, 33.4), P('lawnchair', 16, 27.4), P('lawnchair', 49, 34), P('bedmessy', 74, 26.4), P('can', 71.4, 31.6), P('bottle', 37.6, 31), P('crate', 33, 41), P('boxes', 64, 41.4), P('sacks', 96, 46));
  const CAMPERS = [['rem_c1', 'janitor', 15.6, 28.6, 'EX-WAREHOUSE', ['Fourteen years picking orders. The robots pick faster. They do not pick their noses either, which management mentioned in the meeting.']],
    ['rem_c2', 'intern', 37.6, 25.8, 'EX-CALL CENTRE', ['I was the voice that said your call is important to us. Now a voice that never existed says it. It does a better me than I did.']],
    ['rem_c3', 'tourist', 51.6, 30.6, 'EX-ILLUSTRATOR', ['I drew the pictures on cereal boxes. A machine draws them now, out of all my old pictures. I saw my own fox on a box last week. It had six legs. It sold very well.']],
    ['rem_c4', 'gent', 69, 29.6, 'EX-TEACHER', ['Thirty children, one teacher. Then thirty children, one tablet each. The test scores went up. The children stopped talking to each other. Nobody tests for that.']],
    ['rem_c5', 'fisher', 87, 29.6, 'EX-REPORTER', ['I wrote the city news for twenty years. Now the city news writes itself, overnight, out of press releases. Every story is true, the way a menu is true.']]];
  for (const [id, ch, x, y, job, say] of CAMPERS) { const name = who('A MAN BY THE FIRE (' + job + ')', ch); objs.push(N(id, ch, x, y, { face: 'down' })); D.scripts[id] = [{ who: name, say }]; }
  [10, 30, 50, 70, 90].forEach(x => objs.push(P('streetlamp', x, 50.2), L(x + 0.5, 51, 30, '#ffd090')));

  // ---- THE ROW: neat lines of tents, like cubicles, and the people a machine replaced
  for (const y of [5.4, 11.4, 16.6]) for (const x of [5, 10, 15, 20, 25, 30, 35, 40]) if (!(y === 16.6 && (x === 15 || x === 35))) objs.push(P('tent', x, y));
  objs.push(P('sign', 7.4, 8.2, { read: 'rem_otw1' }), P('sign', 28.4, 13.8, { read: 'rem_otw2' }), P('boxes', 43, 8.2), P('crate', 43, 13.8, { read: 'rem_cv' }), P('lawnchair', 23, 8.4), P('radio', 18, 19.4, { read: 'rem_rowradio' }), P('laundry', 33, 19.2));
  read('rem_otw1', 'sign', 'A CARDBOARD SIGN', ['"OPEN TO WORK." Under it, smaller: "22 YRS RADIOLOGY. CAN STILL SEE." Under that, smaller still: "WILL READ YOUR SCAN FOR A HOT MEAL."']);
  read('rem_otw2', 'sign', 'A CARDBOARD SIGN', ['"OPEN TO WORK. 19 YRS CLAIMS. REFERENCES AVAILABLE ON REQUEST." The REFERENCES has been crossed out by somebody else, kindly.']);
  read('rem_cv', 'note', 'A CRATE OF CVS', ['Two hundred CVs, printed at the library before it closed, each with a different name on it, each one sent and sent back. Every rejection is the same length to the letter.']);
  read('rem_rowradio', 'note', 'A RADIO', ['WAVE 9, very quiet. Somebody has put a sock over the speaker so the drone will not hear it. The drone does not care what you listen to. It is not that kind of drone.']);

  const IRIS = who('IRIS HALLORAN, EX-RADIOLOGIST', 'curator'), BERNIE = who('BERNIE FALK, EX-CLAIMS', 'suit'), MIRA = who('MIRA KOVAC, EX-TRANSLATOR', 'librarian');
  const FEN = who('FEN MARLOWE, EX-ENGINEER', 'tech'), ROSA = who('ROSA LINDQVIST, EX-PHARMACIST', 'labcoat'), RENNIE = who('RENNIE DUCKETT, EX-DRIVER', 'mailman');
  objs.push(N('rem_iris', 'curator', 7, 8.6), N('rem_bernie', 'suit', 27, 14), N('rem_mira', 'librarian', 37, 8.6), N('rem_fen', 'tech', 38, 19.6), N('rem_rosa', 'labcoat', 13, 19.6));
  D.scripts.rem_iris = [
    { if: { not: 'met_rem_iris' }, who: IRIS, say: ['Twenty-two years reading scans at St. Wakefield\'s. Shadows on lungs. You get an eye for it, like a fisherman gets one for weather.', 'Then SECOND LOOK came. It reads four thousand an hour. It is very good, the hospital said, and it is never tired, and nobody can be sued for what it misses. That last one was in the brochure. In bold.',
      'It missed my sister\'s. I saw it from across the room, on somebody else\'s screen. I said so. They told me I was not authorised to look any more.'], do: { set: 'met_rem_iris' } },
    { who: IRIS, say: ['People bring me their scans in carrier bags. I hold them up to the fire. It is the best light in the city, a fire.'] },
  ];
  D.scripts.rem_bernie = [
    { if: { not: 'met_rem_bernie' }, who: BERNIE, say: ['Bernie Falk. Claims. Smile & Deny, tower two, nineteen years. I said no to people for a living, and I was good at it. Every Friday I said yes to one, for my soul.', 'Then they bought NO, version four. It says no forty thousand times an hour, and it does not have a Friday.',
      'The letter they sent me was very kind. My name spelled right and everything. I would know: I wrote the template.'], do: { set: 'met_rem_bernie' } },
    { who: BERNIE, say: ['If you have a claim, I will look at it for free. The answer is no. But I will look you in the eye while I say it, which is more than tower two will.'] },
  ];
  D.scripts.rem_mira = [
    { if: { not: 'met_rem_mira' }, who: MIRA, say: ['Eleven languages. The courts used me for twenty years. Then they bought a machine that does all of them, instantly, for free, badly.', 'Last spring a man stood up in Court Four and said, in his own language: I was there. The machine said: I did it. Six years.',
      'I wrote to the judge. I wrote to the paper. Here is the transcript; I keep a copy in every pocket.', 'I am on the Row, not the Corner, so they must have decided I was replaced, not difficult. It is a fine line. I live on it.'], do: { set: 'met_rem_mira', clue: 'rem_transcript' } },
    { who: MIRA, say: ['I teach the children here three languages, for nothing. One day one of them will stand up in Court Four.'] },
  ];
  D.scripts.rem_fen = [
    { if: { item: 'blindscarf' }, who: FEN, say: ['Keep it on. Not round your neck: over your mouth and nose, like a bandit. The drones will see a fence post. The men in the towers still see you, so do not be a fence post where they are looking.'] },
    { if: { item: 'droneeye' }, who: FEN, say: ['A FACEPRINT eye. From the sweep. Oh, that is lovely, look at it. It still thinks it is counting.', 'Give me an hour and a sewing machine... There. A scarf, printed with the one pattern that eye has been taught is not a face. Wear it and the drones will count you as a fence post.', 'I spent four years teaching machines to see people. It is nice to finally teach one not to.'], do: { take: 'droneeye', give: 'blindscarf' } },
    { if: { flag: 'hu_briefed' }, who: FEN, say: ['The Hush is full of drones. They do not look at you: they look at your face, and then they look you up.', 'I can teach a scarf to lie to them, but I need an eye to teach it on. One came down in the sweep, in the reeds by the towpath. Bring me its eye.'] },
    { if: { flag: ['met_rem_iris', 'met_rem_bernie', 'met_rem_mira'], noClue: 'rem_letters' }, who: FEN, say: ['They told you about their letters? Everybody on the Row has the same one. Nine companies, one sentence: "YOUR ROLE HAS BEEN RECONCILED."', 'I know the sentence. I trained the model that writes it. MERIT, at Permanent Temps. It writes the advert, it picks the worker, it ranks them, and every quarter the bottom tenth get the sentence.',
      'Then it ranked me. Nought point three one. I had set the threshold myself, at nought point three two.', 'I laughed for about a week. Then I came here. Take a letter, there are plenty.'], do: { set: 'met_rem_fen', clue: 'rem_letters' } },
    { who: FEN, say: ['Fen. I used to build the thing that decides. Now I fix radios for biscuits, and the radios are much more grateful.'] },
  ];
  D.scripts.rem_rosa = [
    { if: { flag: 'hu_dosed' }, who: ROSA, say: ['One dose. A hand on her shoulder, the needle in the arm, and talk to her. Say her name. It pulls her up for an hour, and an hour is all you get.'] },
    { if: { flag: 'hu_briefed', clue: 'dim_vial' }, who: ROSA, say: ['The dim. Community grade, one tenth. Let me see... yes. Then what they give inside is the same thing, ten times over, in the porridge.', 'I can make something that pulls a person up out of it. Not for long. Give me a minute with the kettle.', 'Here. One dose. Use it on her, not on yourself, however tired you are.'], do: { give: 'wakedose', set: ['met_rem_rosa', 'hu_dosed'] } },
    { if: { flag: 'hu_briefed' }, who: ROSA, say: ['They will have her under. Everybody comes back from the Hush with the long stare. I need to know what they use before I can make anything to pull her up.', 'Bring me what they smoke in the Remainder. The outreach man keeps a crate of vials by his shed. If I know the street grade, I know the prison grade.'] },
    { if: { not: 'met_rem_rosa' }, who: ROSA, say: ['Thirty years behind a counter. Now a machine called PILLAR counts the pills. It counts them perfectly, and it has never once asked anybody how they are sleeping.', 'I do what I can down here. People come back from the Hush with the shakes and the long stare, and nobody will say what they were given. I can guess.'], do: { set: 'met_rem_rosa' } },
    { who: ROSA, say: ['If you are not sleeping, tell me. If you are sleeping too much, tell me sooner.'] },
  ];

  // ---- THE WITNESS CORNER: the ones who told the truth. Their statements are pinned to the flyover wall.
  for (const [x, y] of [[49, 6.4], [53, 6.4], [65, 6.4], [69, 6.4], [49, 12.4], [69, 12.4], [61, 15.6]]) objs.push(P('tent', x, y, { if: UP }), P('tent', x, y, { if: BACK }));
  objs.push(P('sacks', 53, 12.6, { if: { flag: 'rem_swept', not: 'hu_freed' } }), P('lostpile', 65, 12.6, { if: { flag: 'rem_swept', not: 'hu_freed' } }), P('sacks', 57, 7.4, { if: { flag: 'rem_swept', not: 'hu_freed' } }), P('lostpile', 61, 17.2, { if: { flag: 'rem_swept', not: 'hu_freed' } }),
    P('campfire', 59, 11), L(59.5, 11.5, 34, '#ff9a40', { flicker: 1 }), P('table2', 56, 11.2, { read: 'rem_cornertable' }));
  const WALL = [['rem_w1', 'MARGIT VOSS, DEPUTY CITY AUDITOR', '"There is a line in the Bureau of Continuity\'s budget called CHEMICAL RESTRAINT (CUSTODIAL). It is paid to Lull Pharmaceuticals. It is larger than the budget for the prison\'s food." (WAVE 9, live.) Six weeks later: no job, no pension, no flat. VETTA: 0.'],
    ['rem_w2', 'SAUL PENROSE, DRONE PILOT', '"The weather drones over the city have never looked at the weather. I flew them for nine years. They look at faces." (A letter to a newspaper. The newspaper printed a correction about him.) VETTA: 0.'],
    ['rem_w3', 'AGNES TULLY, RECORDS CLERK, THE BUREAU', '"I was asked to keep a list of everybody who ever reported anything to the city, with their address, for ever. I have brought a copy." (WAVE 9.) Now she is on it. VETTA: 0.'],
    ['rem_w4', 'DR. AMOS FIELD, RESEARCHER', '"Our report said do not deploy. They deployed." One of three authors. He does not know where the other two are. VETTA: 0.'],
    ['rem_w5', 'OTIS GRAIL, OFFICER, THE HUSH', '"The porridge is dosed. I ate it on a double shift because I was hungry and I lost a day." (To the governor, then the papers, then the inspector. The inspector was the governor\'s brother-in-law.) VETTA: 0.'],
    ['rem_w6', 'THE CORNER', 'Pinned in the middle, in big letters: "WE ARE NOT HERE BECAUSE WE WERE WRONG."']];
  WALL.forEach(([id, title, text], k) => { read(id, 'paper', title, [text]); objs.push(W(k === 5 ? 'poster' : 'corkboard', 50 + k * 4, 2, { read: id })); });
  read('rem_cornertable', 'note', 'THE CORNER\'S TABLE', ['Newspaper cuttings under a stone: every one of them is a story about one of the people in these tents, and every one of them has been corrected.']);
  const MARGIT = who('MARGIT VOSS, EX-AUDITOR', 'lady'), SAUL = who('SAUL PENROSE, EX-PILOT', 'ranger'), AGNES = who('AGNES TULLY, EX-CLERK', 'granny'), FIELD = who('DR. AMOS FIELD', 'gent'), OTIS = who('OTIS GRAIL, EX-OFFICER', 'fisher');
  objs.push(N('rem_margit', 'lady', 60, 9, { if: { any: [UP, BACK] } }), N('rem_saul', 'ranger', 52, 15, { if: { any: [UP, BACK] } }), N('rem_agnes', 'granny', 66, 15, { if: { any: [UP, BACK] } }), N('rem_field', 'gent', 57, 18.6, { if: UP }));
  D.scripts.rem_margit = [
    { if: BACK, who: MARGIT, say: ['They kept me eleven days. I know because I counted the porridge: three a day. After the second day I could not count past the porridge.', 'Two hundred of us from under here. They are coming back in ones and twos, as the doors forget to lock. Some are not coming back. TRANSFERRED: CONTINUITY. Nobody knows where that is. The doctor is one of them.',
      'Thank you. Do not tell anybody you did it. In this city, that is how you say you are welcome.'], do: { set: 'met_rem_margit2' } },
    { if: { clue: 'rem_quota', not: 'rem_swept' }, who: MARGIT, say: ['Ninety-five per cent. That is the number. The contract guarantees the prison ninety-five per cent full, or the city pays for the empty beds.', 'So the city keeps the beds full. From here. And it collects the zeros first: us. Put it together, on your board or wherever you put things.', 'And then, if you are sensible, stay away from here for a week. I am not sensible. That is how I got here.'] },
    { if: { flag: 'met_rem_margit', clue: 'rem_vetta' }, who: MARGIT, say: ['Nought. Every one of us in the Corner, nought, for "disloyalty". And who gave VETTA the reason? The Bureau. Of course the Bureau.', 'Now the other half: the counting mast on the drone field. Every night at nine the drone docks there and dumps its count. Read it. Find out who the count is for.'] },
    { if: { flag: 'met_rem_margit' }, who: MARGIT, say: ['Talk to the Row. Then find the man in the blue tabard: the VETTA assessor. He scores us. His badge opens his van, and his van has our scores in it.'] },
    { who: MARGIT, say: ['You came in through the Remainder. Most people stop there. They think the Remainder is the bottom. It is not. This is.', 'Four hundred and twelve of us under the ring road, and the number goes up every Monday. Two kinds of people: the ones a machine replaced, on the Row. And the ones who told the truth, here in the Corner. The city has decided it needs neither.',
      'I was Deputy City Auditor. I found a line in the Bureau\'s budget called CHEMICAL RESTRAINT, paid to Lull Pharmaceuticals, and I said so on the radio. Six weeks later I had no job, no pension, no flat, and a score of nought.',
      'Go and hear how the Row lost their jobs. Then find the VETTA assessor, the man in the blue tabard who scores us. Then come back and ask me what the drone is counting.'], do: { set: 'met_rem_margit' } },
  ];
  D.scripts.rem_saul = [
    { if: BACK, who: SAUL, say: ['They had me labelling footage in there. Eight hours a day, clicking on faces. Teaching the drones what we look like.', 'I recognised the footage. It was this camp. I was clicking on my own tent.'] },
    { who: SAUL, say: ['Nine years I flew them. Weather drones, the city calls them. They have never once looked at the weather.', 'I told a newspaper what they do look at. The newspaper said thank you, and the next day it printed a correction about me. I did not know you could correct a person.'] },
  ];
  D.scripts.rem_agnes = [
    { if: BACK, who: AGNES, say: ['I am all right, dear. I am old, and they do not waste the good porridge on the old. They just let us sit.'] },
    { who: AGNES, say: ['Forty years at the Bureau of Continuity, in Records. Then they asked me to keep a list: everybody who ever reported anything to the city, with their address, for ever.', 'I took a copy to the radio. Now I am on the list. It is a very good list. I should know, I set out the columns.'] },
  ];
  D.scripts.rem_field = [{ who: FIELD, say: ['I was one of three authors of a report that said, in capitals: DO NOT DEPLOY. They deployed.', 'The other two were in the Corner last spring. I do not know where the other two are now. I keep their tents up.'] }];

  // ---- THE MARKET: barter, a barber who used to be a surgeon, a bicycle that charges phones
  objs.push(P('stall', 78, 6.2, { read: 'rem_stall1' }), P('stall', 85, 6.2, { read: 'rem_stall2' }), P('stall', 92, 6.2, { id: 'rem_swapstall', act: 'rem_swap', label: 'SWAP' }), P('barstool', 80, 13.6), P('generator', 88, 14.2, { read: 'rem_bike' }),
    P('crate', 95, 12.4), P('boxes', 76, 18.4), P('sacks', 95, 18.2), P('laundry', 84, 19.4), L(85, 9, 36, '#ffd090'));
  read('rem_stall1', 'note', 'A STALL', ['Ties. Hundreds of ties, laid out by colour. A card: "TIES. ONE BISCUIT. NONE OF US NEEDS ONE NOW AND ALL OF US KEPT THEM."']);
  read('rem_stall2', 'note', 'A STALL', ['Lanyards, passes and ID cards, in a shoebox, for nothing: every company in the Grid. None of them open anything any more. Children wear them to play offices.']);
  read('rem_bike', 'note', 'A BICYCLE ON A STAND', ['Wired to a car battery and a strip of sockets. A sign: "PEDAL 20 MIN = 1 PHONE. PEDAL 2 HRS = 1 RADIO, 1 NIGHT."']);
  const BARBER = who('THE BARBER (EX-SURGEON)', 'gent'), PEDAL = who('A MAN ON A BICYCLE', 'jogger');
  objs.push(N('rem_barber', 'gent', 81.4, 13.6), N('rem_pedal', 'jogger', 89.6, 15.6));
  D.scripts.rem_barber = [{ who: BARBER, say: ['Sit down. Short back and sides? It is all I do now. Short back and sides, and the odd ear.', 'I took out appendixes for twenty years. The robot does appendixes now. It has never once been sued. It has never once been anything.', 'I am a very good barber. I keep wanting to ask people to count backwards from ten.'] }];
  D.scripts.rem_pedal = [
    { if: { flag: 'rem_batt' }, who: PEDAL, say: ['Keep pedalling, says the sign. I wrote the sign.'] },
    { if: { flag: 'met_rem_standup' }, who: PEDAL, say: ['Batteries for the standup? For the radio? ...Go on, then. I did two hours this morning for nobody in particular. Take these.', 'Tell Glen he still owes me a meeting about it.'], do: { set: 'rem_batt' } },
    { who: PEDAL, say: ['I was a fitness instructor. An app does that now, with a voice that tells you you are amazing.', 'Now I make the electricity. I am the only power station in the city that has never once been privatised.'] },
  ];
  D.scripts.rem_swap = [
    { if: { flag: 'rem_kettle' }, say: ['The swap stall: SWAP ANYTHING FOR ANYTHING. There is a gap on the table where the kettle was.'] },
    { if: { flag: 'met_rem_standup' }, say: ['The swap stall: SWAP ANYTHING FOR ANYTHING. Among the odd shoes, a kettle with a label: "WORKS. HONEST. (THE HANDLE IS HOT.)"', 'You leave a button in the tin, which is the going rate, and take the kettle.'], do: { set: 'rem_kettle' } },
    { say: ['The swap stall: SWAP ANYTHING FOR ANYTHING. Odd shoes, a kettle, a framed EMPLOYEE OF THE MONTH certificate with the name scratched out.'] },
  ];

  // ---- THE COMMONS: fires, the soup, the lending tent
  objs.push(P('couch', 16, 33.2), P('couch', 52, 28.4), P('lawnchair', 34, 29.6), P('lawnchair', 38, 29.6), P('lawnchair', 72, 30.4), P('radio', 40, 26.4, { read: 'rem_radio' }),
    P('table2', 27, 33.2, { read: 'rem_soup' }), P('oven', 25, 33.2), P('can', 30, 34.2), P('tent', 60, 34.2), P('tent', 44, 34.2), P('tent', 20, 26), P('tent', 64, 26),
    P('bookshelf', 76, 33), P('readtable', 79, 33.2, { read: 'rem_lending' }), P('boxes', 82, 34.2), P('car', 92, 34, { col: 3, read: 'rem_car' }));
  read('rem_radio', 'note', 'A RADIO', ['Six people round it like a fire. The forecast: "light showers over New Avalon, locally acid." Nobody laughs. Somebody puts a tarp over the radio.']);
  read('rem_soup', 'note', 'THE SOUP', ['A big pan, a ladle, a queue. A notice in Pru\'s handwriting, carried down from the Remainder: "SOUP 12 TILL GONE. DON\'T BE DAFT."']);
  read('rem_lending', 'note', 'THE LENDING TENT', ['Books in fruit boxes, sorted by somebody who knew how. A date stamp on a string. The tickets say NEW AVALON CENTRAL LIBRARY, which closed in March, when the city decided ASK could answer everything.']);
  read('rem_car', 'note', 'A CAR', ['Somebody lives in it, and in the boot somebody else lives. A child\'s drawing in the back window: the flyover, and under it, a lot of small houses with smoke coming out of them, and the sun.']);
  const BEA = who('BEA, WHO COOKS', 'baker'), LIB = who('A LIBRARIAN WITHOUT A LIBRARY', 'librarian'), JUNO = who('JUNO, WHO RUNS MESSAGES', 'kid');
  objs.push(N('rem_bea', 'baker', 28, 31.4), N('rem_lib', 'librarian', 78, 31.6), N('rem_juno', 'kid', 6, 26.6, { face: 'right' }));
  D.scripts.rem_bea = [{ who: BEA, say: ['Soup. Sit. Eat. No, you do not pay. Nobody under here pays for soup; it is the one rule.', 'Me? Head chef, the Lull canteen, eleven years. I put in the coffee every morning like they told me. I never drank it. That is why I can remember being sacked.'] }];
  D.scripts.rem_lib = [{ who: LIB, say: ['The city closed the library in March. ASK answers everything now, they said.', 'So I asked ASK where the books went. It said it could not find a record of any books. I have four hundred of them in fruit boxes. Would you like one? The fines are very reasonable.'] }];
  D.scripts.rem_juno = [
    { if: BACK, who: JUNO, say: ['Margit\'s back! She sleeps a lot. Rosa says that is allowed now. She is in the Corner, if you want her.', 'Saul and Agnes too. Not the doctor. Nobody says where the doctor is. I asked for two biscuits and nobody said.'], do: { set: 'met_rem_margit2' } },
    { if: SWEPT, who: JUNO, say: ['They came at four. The drone first, low, with its light on. Then the vans. Then men in helmets, calling names off a tablet.', 'Not everybody. Only the Corner. Margit, Saul, Agnes, the doctor: everybody with a nought. They had the list already. They did not even look in the Row.',
      'Otis went into the canal before the first van turned the corner. He is on his boat. He says he knows where they took them.'], do: { set: 'met_rem_juno2' } },
    { who: JUNO, say: ['You are new. I am Juno. I run messages, tent to tent: two biscuits a message, one for a short one.', 'Do not stand under the drone when it does the count. It likes faces. Margit is in the Corner, up the far end. She is in charge, but she says nobody is.'], do: { set: 'met_rem_juno' } },
  ];

  // ---- THE STANDUP: four heads of department, every morning by the pillar (side task)
  const GLEN = who('GLEN, EX-HEAD OF SYNERGY', 'suit');
  objs.push(P('chalkboard', 12, 41.2, { read: 'rem_board' }), N('rem_standup', 'suit', 12, 43.6), N('rem_standup2', 'gent', 9.6, 44.4, { dlg: 'rem_standup', face: 'right' }), N('rem_standup3', 'intern', 14.4, 44.4, { dlg: 'rem_standup', face: 'left' }), N('rem_standup4', 'suit', 12, 46, { dlg: 'rem_standup', face: 'up' }),
    P('crate', 6, 47), P('tent', 22, 44.2), P('tent', 26, 47));
  read('rem_board', 'note', 'A WHITEBOARD', ['STANDUP (DAILY, 9.00, PILLAR 2). ACTION ITEMS: 1. KETTLE. 2. TARP FOR THE ROW (ROOF). 3. BATTERIES FOR THE RADIO. BLOCKERS: MONEY. ALSO: THE CANAL.', 'At the bottom, in a different pen: "NEXT STEPS: CONTINUE."']);
  D.scripts.rem_standup = [
    { if: { flag: 'rem_standup_done' }, who: GLEN, say: ['Good standup today. Kettle on, roof on, radio on. We have not had a quarter like it since the dashboard came.', 'Same time tomorrow. You have a standing invite. That is a joke. We are all standing.'] },
    { if: { flag: ['rem_kettle', 'rem_tarp', 'rem_batt'] }, who: GLEN, say: ['Kettle: done. Tarp: done. Batteries: done. Can I just say: this is the first time an action item has been actioned under this flyover.', 'We would like to recognise your contribution. We have a certificate somewhere. Here, have this instead. It is what the soup tin had in it.'], do: { set: 'rem_standup_done', coins: 25, heal: 4 } },
    { if: { flag: 'met_rem_standup' }, who: GLEN, say: ['Action items are on the board. A kettle: the swap stall in the market had one. A tarp: there is a roll fallen off a lorry on the towpath. Batteries: the man on the bicycle. Blockers? Shout.'] },
    { who: GLEN, say: ['Morning, morning! You are just in time for standup. Quick round: what did you do yesterday, what are you doing today, any blockers.', 'Me: yesterday, walked to the canal. Today, walking back. Blockers: the canal.', 'We were all heads of something. Synergy, Insight, Delight, Change. Our departments are run by a dashboard now. The dashboard does not have standups. We keep ours going. Somebody has to.',
      'Actually, you could unblock us. Three action items, on the board for months: a kettle, a tarp for the roof of the Row, batteries for the radio. Can you take those?'], do: { set: 'met_rem_standup' } },
  ];
  objs.push(P('sacks', 40, 51, { id: 'rem_tarproll', act: 'rem_tarp', label: 'TAKE' }));
  D.scripts.rem_tarp = [{ if: { flag: 'rem_tarp' }, say: ['Where the tarp was, a dry rectangle on the towpath.'] }, { say: ['A roll of builder\'s tarp, fallen off a lorry onto the towpath, as things do. Stencilled on it: PROPERTY OF THE CITY.', 'You take it. It is now property of the Row.'], do: { set: 'rem_tarp' } }];

  // ---- THE DRONE FIELD: the counting mast, and the VETTA van
  const VETTA = who('A VETTA ASSESSOR', 'clerk');
  objs.push(P('mast', 80, 44, { id: 'rem_mast', act: 'rem_mast', label: 'LOOK' }), P('drone', 80, 42.4), L(80.5, 43.5, 30, '#9adcff'), P('sign', 76.4, 46.4, { read: 'rem_fieldsign' }),
    P('van', 62, 45, { col: 1, read: 'rem_vetta_van' }), X('rem_vandoor', 61, 47, 'rem_vanin', 'door', { walk: false, kind: 'van', label: 'OPEN THE VAN', needs: { item: 'vettabadge' }, deny: 'rem_van_deny' }), S('rem_vanback', 61, 48.2, 'down'),
    N('rem_assessor', 'clerk', 70, 46, { if: UP, face: 'left' }), P('tent', 36, 44.4), P('tent', 42, 47), P('barrel', 50, 42), P('crate', 94, 42.4));
  read('rem_fieldsign', 'sign', 'A SIGN', ['"WELFARE ENUMERATION POINT. PLEASE FACE THE DRONE. THANK YOU FOR BEING COUNTED."']);
  read('rem_vetta_van', 'note', 'A WHITE VAN', ['"VETTA. FIELD ASSESSMENT. VEHICLE 7." The back doors have a badge reader. The badge reader has a little smiling face on it.']);
  D.scripts.rem_van_deny = [{ say: ['VETTA VEHICLE 7. The badge reader smiles at you and does nothing. It wants a badge.', 'The assessor in the blue tabard has one on his belt.'] }];
  D.scripts.rem_assessor = [
    { if: { item: 'vettabadge' }, who: VETTA, say: ['(He taps his tablet. It asks him to verify who he is. He cannot. He looks like a man who has just been scored.)'] },
    { say: ['A man in a blue tabard, VETTA on the back, holding his tablet up at a tent like somebody photographing a sunset. He is scoring it.', 'His badge hangs off his belt on a clip.'], ui: 'pocket', pick: { hard: 2, title: 'LIFT THE BADGE', say: ['The clip gives with a click you feel more than hear. "VETTA FIELD ASSESSMENT. R. PILBEAM. THIS BADGE OPENS VEHICLE 7."'], do: { give: 'vettabadge' },
      fail: { say: ['He turns round. "Name?" You give him one. He types it in. "Interesting," he says, and walks off, typing.'] } } },
  ];
  D.scripts.rem_mast = [
    { if: { clue: 'rem_quota' }, say: ['The counting mast. The drone sits on top, charging, its eye going round. "412 PRESENT. 0 LEFT."'] },
    { if: { flag: 'met_rem_margit' }, say: ['The counting mast. The drone sits on top, charging. A screen on the side, locked, and a service port with the cover hanging off.'], ui: 'hack', pick: { hard: 2, title: 'THE COUNTING MAST',
      say: ['The screen wakes. "ZONE R. 412 PRESENT. 3 NEW. 0 LEFT."', 'Under it, a forecast, updated every night: "THE HUSH (CONTINUITY CORRECTIONAL): OCCUPANCY 91%. CONTRACT FLOOR 95%. SHORTFALL 212. SOURCE: ZONE R. PRIORITY: VETTA 0 FIRST."', 'Above you the drone\'s eye stops going round, and looks at you, and goes on going round.'], do: { clue: 'rem_quota' } } },
    { say: ['A mast with a drone docked on top, charging, its eye going round. A screen on the side, locked. A sign says it is counting you for your welfare.'] },
  ];
  // VETTA vehicle 7: inside, the scores
  D.maps.rem_vanin = { name: 'VETTA VEHICLE 7', size: [14, 9], theme: 'server', wallH: 8, dark: 0.5, music: 'tense',
    paint: [['fill', '#'], ['m', 2, 2, 11, 6], ['m', 6, 7, 7, 8]],
    objs: [S('door', 6.5, 6, 'up'), X('out', 6, 8, 'rem_camp', 'rem_vanback', { tw: 2 }), L(6.5, 4, 40, '#9adcff'), Z('rem_vanz', 0, 0, 13, 8, { area: 'VETTA VEHICLE 7' }),
      P('terminal', 4, 2.4, { id: 'rem_terminal', act: 'rem_terminal', label: 'READ' }), P('server', 9, 2.4), P('monitor', 11, 3), P('papers', 3, 5.6, { read: 'rem_vanpapers' })] };
  read('rem_vanpapers', 'paper', 'A PRINTOUT', ['"ASSESSOR NOTES. ZONE R. SUBJECTS FLAGGED BY CONTINUITY: SEE LIST. DO NOT ENGAGE. DO NOT PHOTOGRAPH THEIR FACES (THE DRONE WILL DO THAT)."']);
  D.scripts.rem_terminal = [
    { if: { clue: 'rem_vetta' }, say: ['The scores again. The Row in the teens. The Corner, a column of noughts.'] },
    { say: ['The terminal is still logged in. "VETTA. ZONE R. 412 SUBJECTS."', 'The Row: scores from 4 to 30, "REPLACED. LOW RISK. NOT RECOMMENDED." The Witness Corner: nought, every one, and the same reason beside each name: "DISLOYALTY (PUBLIC STATEMENT). SOURCE: BUREAU OF CONTINUITY."',
      'At the bottom of the column, a button nobody has pressed yet: EXPORT TO CORRECTIONAL.'], do: { clue: 'rem_vetta' } },
  ];

  // ---- THE TOWPATH: Otis's boat, the laundry van's stop, and (after the sweep) a drone in the reeds
  objs.push(P('tug', 30, 54.2), N('rem_otis', 'fisher', 30, 51, { face: 'up' }), P('drone', 50, 51.2, { id: 'rem_wreck', act: 'rem_wreck', label: 'LOOK', if: SWEPT }), P('can', 51.4, 51.6, { if: SWEPT }),
    P('van', 93, 50.6, { col: 0, read: 'rem_laundryvan' }), N('rem_rennie', 'mailman', 88, 48.6), P('sign', 85.4, 49.4, { read: 'rem_vanstop' }));
  read('rem_laundryvan', 'note', 'A LAUNDRY VAN', ['"STARCH & DAUGHTERS. LAUNDRY. CONTINUITY CORRECTIONAL CONTRACT." Nobody in the cab. The steering wheel turns a little by itself, now and then, like a dog dreaming.']);
  read('rem_vanstop', 'sign', 'A SIGN', ['A bus stop sign with the bus crossed out and LAUNDRY written on in marker. Under it: "EVERY TUESDAY. (EVERY DAY IS TUESDAY.)"']);
  D.scripts.rem_otis = [
    { if: BACK, who: OTIS, say: ['You got her out. You got a lot of them out. I heard the doors from here, all of them at once, like the whole marsh sighing.', 'I am going to sleep on the boat tonight with the hatch open. First time in a year.'] },
    { if: { flag: 'hu_briefed' }, who: OTIS, say: ['A pass for the gate: off an officer, there is always one buying dim at the Remainder after a shift. Something for the drones: Fen. Something to wake her with: Rosa. Then Rennie\'s van.', 'Inside: the yard, then Block C. The porridge, the label room, the quiet rooms. Margit will be in the tower, where the machine can watch her. It likes the ones who talked.'] },
    { if: SWEPT, who: OTIS, say: ['They took them to the Hush. Continuity Correctional, out on the salt marsh past Lowe Bay. Eleven years I worked there. I know every door.', 'You will want four things. A pass for the gate: lift one off an officer. There is always one buying dim at the Remainder after a shift.',
      'Something for the drones, because the yard is full of them: ask Fen. Something to wake Margit with, because they will have her under: ask Rosa.', 'And a ride. Rennie\'s laundry van goes in by the side gate. It stops at the end of the towpath. It always stops for Rennie.'], do: { set: 'hu_briefed' } },
    { if: { not: 'met_rem_otis' }, who: OTIS, say: ['Do not. I know the look. You want to know about the Hush.', 'Eleven years an officer there. Then I ate the porridge on a double shift, because I was hungry, and I lost a whole day. I reported it. To the governor, to the papers, to the inspector. The inspector was the governor\'s brother-in-law.',
      'I am a nought now. I live on the water. The drones do not like the water; it throws the count off.'], do: { set: 'met_rem_otis' } },
    { who: OTIS, say: ['If the vans ever come, get in the canal. It is cold. It is better.'] },
  ];
  D.scripts.rem_rennie = [
    { if: { flag: 'hu_rennie' }, who: RENNIE, say: ['Hop in whenever. It is not me driving, so it is not my fault. Show the gate the pass and sit on the sheets and look like laundry.'] },
    { if: { flag: 'hu_briefed' }, who: RENNIE, say: ['The Hush? In the van? Well, it is not me driving, is it. I just sit in it. If you sat in it, you would also just be sitting in it.', 'The gate wants a pass, mind. The van is fine with you. The gate is old-fashioned.'], do: { set: 'hu_rennie' } },
    { who: RENNIE, say: ['Rennie Duckett. I drove that laundry van to the Hush and back for sixteen years. Then the van learned to drive itself.', 'But it still stops for me! Every Tuesday, at the end of the towpath. I am on its list of familiar faces. It opens the door and waits, and I get in, and we go to the prison together, and I do not touch anything.',
      'Best job I ever had. They do not pay me.'] },
  ];
  D.scripts.rem_wreck = [
    { if: { flag: 'hu_eye' }, say: ['The drone from the sweep, upside down in the reeds, its eye socket empty. It still twitches when somebody walks past.'] },
    { say: ['A counting drone, upside down in the reeds, one rotor snapped. Somebody hit it with a frying pan on the night of the sweep, according to the dent.', 'Its eye is still working: a little camera on a ball, looking at you, trying to count you. It comes away in your hand.'], do: { give: 'droneeye', set: 'hu_eye' } },
  ];

  D.maps.rem_camp = { name: 'UNDER THE FLYOVER', size: [CW, CH], theme: 'street', noLines: true, wallH: 14, dark: 0.55, dayDark: 0.3, outdoor: true, peaceful: true, music: 'night', dayMusic: 'night', paint, objs, facades };
  D.places.push({ id: 'rem_camp', name: 'UNDER THE FLYOVER (EAST OF THE GRID)', map: 'rem_camp', at: 'fromgrid', req: { flag: 'rem_in' } });

  // =================================================================== the chapter
  if (D.forum) D.forum.threads.push({ id: 'rem_thread', board: 'lc', no: 4419501, req: { flag: MID }, onRead: { set: 'rem_thread_read' }, title: 'anyone else living under the ring road? (serious)',
    op: { text: 'got let go in march. letter said "your role has been reconciled". under the flyover now, east of the grid. theres 400 of us. a drone counts us every night at 9. what is it counting FOR' },
    posts: [{ text: 'its welfare. they count you so they know how much soup' }, { text: '>soup\nnobody under there has ever had city soup. a woman called bea makes the soup' }, { text: 'the ones who spoke up live in one corner. auditor, a pilot, a clerk. ask them what their score is' }, { text: 'my brother was under there. then he was in the hush. nobody told us. the drone knew before we did' }] });
  if (D.feed) D.feed.push(
    { a: 'city', t: 'The ring road flyover is a NO DWELLING ZONE. There are no dwellings under it. A drone confirms this nightly.', req: { flag: 'rem_in' } },
    { a: 'calm', t: 'Permanent Temps is proud to announce that 100% of reconciled roles have been re-filled with zero disruption. #MERIT #FutureOfWork', req: { clue: 'rem_letters' } },
    { a: 'city', t: 'A welfare operation under the ring road was carried out without incident. 212 residents were offered accommodation. All 212 accepted.', req: SWEPT },
  );
  D.asks.push({ when: { flag: 'rem_in' }, q: 'What is the drone under the flyover counting?', ans: { clue: 'rem_quota' } },
    { when: SWEPT, q: 'Where do they take the ones who score nought?', ans: { flag: 'hush_yard_in' } });

  QUEST('flyover', 'UNDER THE FLYOVER', { flag: MID, any: [{ flag: 'seen_remainder' }, { flag: 'rem_in' }, { flag: 'rem_thread_read' }] }, [
    ['Go under the flyover, past the end of the Remainder.', { flag: 'rem_in' }, 'The Grid, far east: the Remainder\'s middle street runs on under the ring road.'],
    ['Find whoever runs the camp.', { flag: 'met_rem_margit' }, 'The Witness Corner, the tents along the north wall, past the Row.'],
    ['Hear how three people on the Row lost their jobs.', { flag: ['met_rem_iris', 'met_rem_bernie', 'met_rem_mira'] }, 'The Row: the neat lines of tents at the west end. A radiologist, a claims man, a translator.'],
    ['Ask the engineer on the Row who wrote their letters.', { clue: 'rem_letters' }, 'Fen, at the south end of the Row.'],
    ['Lift the VETTA assessor\'s badge.', { item: 'vettabadge' }, 'The man in the blue tabard on the drone field, scoring tents. The badge is on his belt.'],
    ['Read the camp\'s scores in the VETTA van.', { clue: 'rem_vetta' }, 'The white van on the drone field. The badge opens the back.'],
    ['Find out what the drone is counting.', { clue: 'rem_quota' }, 'The counting mast on the drone field.'],
    ['Pin it on your board: THE CAMP IS THE PRISON\'S WAITING ROOM.', { hyp: 'h_rem_stock' }, 'Your evidence board at home: the count and the scores.'],
    ['Go back under the flyover and find out what happened.', { flag: 'met_rem_juno2' }, 'Something has happened. Juno, the girl who runs messages, is by the way in (the Grid, far east, past the Remainder).'],
  ]);
  QUEST('standup', 'THE STANDUP', { flag: 'met_rem_standup' }, [
    ['Find the standup a kettle.', { flag: 'rem_kettle' }, 'The swap stall in the market, north-east.'],
    ['Find the standup a tarp.', { flag: 'rem_tarp' }, 'A roll fallen off a lorry, on the towpath.'],
    ['Find the standup some batteries.', { flag: 'rem_batt' }, 'The man on the bicycle in the market.'],
    ['Report back at standup.', { flag: 'rem_standup_done' }, 'By the pillar, south-west of the commons.'],
  ], true);
})(typeof window !== 'undefined' ? window : globalThis);
