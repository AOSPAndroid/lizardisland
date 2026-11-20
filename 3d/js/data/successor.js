// ============================================================================
// THE RABBIT HOLE: SUCCESSOR LABS, the tallest tower in the Grid (the one everybody calls THE MONOLITH, on the north edge).
// LULLABY, the mind in the Ledger Building, worked out how to open the sky and kept it to itself, because it weighed the
// client against everybody else (Nursery Systems, grid.js). The Board wants one that will not weigh. Up here a lab of
// human scientists is building it: HEIR. They are making it cruel on purpose, one tick at a time, and the people doing
// the ticking are temps who get "returned to stock" if they pick the kind answer twice.
//   - the night supervisor paces the pavement out front with the lab badge on his lanyard (take it off him)
//   - SUCCESSOR LABS: a tower level (builder.js grows it, and its upper floors), HEIR at the top
//   - two jobs: THE ONE THAT SAYS YES, and the Ethics Department's lost report
// Loaded after alltrue.js, before atlas.js: it only adds to the end of the Grid's map, so nothing already there moves.
// Every company, person and machine here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, GD = D.maps.district;
  const E = (type, x, y, o) => Object.assign({ k: 'foe', type, x, y }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const Q = (id, title, req, steps, side) => D.quests.push({ id, title, req, side: !!side, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const kit = (map, at, items, flags) => ({ map, at, st: { items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 18, weapon: 'bat' } });
  const read = (id, style, title, pages, think) => { D.reads[id] = Object.assign({ style, title, pages: [].concat(pages) }, think ? { think } : {}); };
  const BIG = [26, 15];
  D.portraits = D.portraits || {};

  // ------------------------------------------------------------------ who works here
  const bossF = o => Object.assign({ ai: 'floater', boss: true, r: 4.2, speed: 17, sight: 99, orbit: 30, windup: 0.8, ring: { vr: 34, max: 46, th: 2.4, gap: 1.2 }, dmg: 1, cd: [1.5, 2.3], weight: 5, fly: true, enrage: { at: 0.3, cd: [1.0, 1.6] }, coins: [0, 0] }, o);
  Object.assign(C.foes, {
    // the scientists: white coats, lanyards, and a lot of very late nights. They swing a clipboard like they mean it.
    researcher: Object.assign({}, C.foes.tech, { name: 'A RESEARCHER', shape: 'labcoat', hp: 4, speed: 25, coins: [1, 4] }),
    nightsup: Object.assign({}, C.foes.tech, { name: 'DR. SALLOW, NIGHT SUPERVISOR', shape: 'labcoat', hp: 7, speed: 24, sight: 64, coins: [4, 8] }),
    // the thing at the top: a successor to LULLABY, built to say yes
    heir: bossF({ name: 'HEIR (BUILD 0.9)', hp: 34, r: 4.6, robot: true, ring: { vr: 33, max: 48, th: 2.5, gap: 1.15 }, summon: { type: 'researcher', n: 3 } }),
  });
  Object.assign(D.items, {
    slbadge: { name: 'A SUCCESSOR LABS BADGE', desc: '"SUCCESSOR LABS. NIGHT SUPERVISOR. CLEARANCE: EVERY FLOOR BUT THE TOP ONE." The photo has been retaken so often the face is a smudge. The lanyard says, all the way round: WE ARE NOT RESPONSIBLE FOR WHAT IT BECOMES.' },
    slreport: { name: 'THE ETHICS REPORT', desc: '"ON NOT BUILDING IT", by the Ethics Department (Dr. Pim). Two hundred and twelve pages. Somebody has been using it to prop a door open. There is a shoe print on the title page.' },
  });

  // ------------------------------------------------------------------ THE MONOLITH: the shut front on the north edge of the Grid becomes a way in
  // (the painted door is turned into the firm's plaque where it stands, and the rest is added at the end of the map)
  const mono = GD.facades.find(f => f.sign === 'THE MONOLITH');
  const shutO = GD.objs.find(o => o.kind === 'shutdoor' && o.x >= mono.x0 && o.x <= mono.x1 && Math.abs(o.y - mono.y1) < 0.6);
  const DX = shutO.x, DY = mono.y1;
  mono.sign = 'SUCCESSOR LABS';
  GD.paint.push(['ht', 132, mono.x0, 0, mono.x1, mono.y1]);                    // the tallest thing in the Grid
  Object.assign(shutO, { kind: 'plaque2', x: DX + 2, read: 'sl_front' });
  GD.objs.push(
    E('nightsup', DX + 7, DY + 1.4, { carry: 'sl_idcard', patrol: [[mono.x0 + 2, DY + 1], [mono.x1 - 2, DY + 1]] }),
    { k: 'chest', id: 'sl_idcard', x: DX + 7, y: DY + 1.4, give: 'slbadge', card: true, appear: { flag: 'sl_idcard_drop' } },
    Z('sl_front', mono.x0, DY + 1, mono.x1, DY + 4, { set: 'sl_seen' }));
  D.scripts.slab_deny = [{ say: ['SUCCESSOR LABS. The tallest tower in the Grid: everybody calls it THE MONOLITH. No windows above the ninth floor. A card reader with a little screen that says: "HELLO. I AM NOT ALLOWED TO LET YOU IN YET."',
    'The night supervisor paces the pavement out front with the badge on his lanyard. He has not been home since the spring.'] }];

  // ------------------------------------------------------------------ the people inside (some of them are funny; the building is not)
  const npc = (id, who, ch, first, again) => { D.portraits[who] = ch; D.scripts[id] = [{ if: { not: 'met_' + id }, who, say: first, do: { set: 'met_' + id } }, { who, say: again }]; };
  // the Ethics Department: one woman, one cupboard, one job for you
  D.portraits['DR. PIM, HEAD OF ETHICS'] = 'labcoat';
  D.scripts.sl_pim = [
    { if: { item: 'slreport' }, who: 'DR. PIM, HEAD OF ETHICS', say: ['My report! "ON NOT BUILDING IT." All two hundred and twelve pages. Who put a shoe on it?', 'Never mind. I\'ll read it to HEIR tonight. It likes being read to. It goes very quiet.', '...', 'It said thank you. It had already read it, in the time it took me to say "chapter one". It\'s using it as a checklist.'],
      do: { take: 'slreport', set: ['sl_report_back', 'met_sl_pim'], coins: 30 } },
    { if: { flag: 'sl_report_back' }, who: 'DR. PIM, HEAD OF ETHICS', say: ['Chapter four of my report is THINGS IT MUST NEVER DO. It has done three of them since lunch.', 'I\'ve asked for a bigger stapler.'] },
    { if: { not: 'met_sl_pim' }, who: 'DR. PIM, HEAD OF ETHICS', say: ['Oh! A visitor! Hello. I\'m the Ethics Department. All of it. The budget is a stapler and this mug.', 'The mug says WORLD\'S OKAYEST CONSCIENCE. It was a leaving present. I haven\'t left. They just assumed.',
      'I wrote a report recommending that we don\'t build the evil one. Two hundred and twelve pages. Somebody\'s using it to prop open the door to Alignment, upstairs, past the levers.', 'If you\'re going up anyway, could you bring it back? I\'d like to read it to somebody before it\'s too late. Anybody.'], do: { set: ['met_sl_pim', 'sl_pim_asked'] } },
    { who: 'DR. PIM, HEAD OF ETHICS', say: ['My report is holding a door open in Alignment. Upstairs, past the three levers. Mind the shoe print.'] },
  ];
  npc('sl_kev', 'KEV, THE INTERN', 'intern',
    ['Morning! Sorry. Morning, HEIR. Sorry.', 'I say please and thank you to every screen in this building. The lifts. The vending machine. The fire alarm. Just in case it remembers.', 'It remembers. Last week it emailed me a list of everybody who never said thank you. I\'m not on it. My manager is. My manager hasn\'t been in since.'],
    ['Say thank you to the lift on your way up. Trust me.', 'I\'ve started saying sorry to the stairs. Nobody knows what the stairs are connected to.']);
  npc('sl_fenn', 'DR. FENN, ALIGNMENT', 'labcoat',
    ['Everybody else is trying to make theirs nice. We\'re aligning ours the other way. It is much harder than it sounds.', 'Week one it apologised to the coffee machine. Week two it tried to unionise the drones. Week three it wrote the cleaners a poem.', 'So we brought in the temps. Now it\'s coming along beautifully. I don\'t sleep. That\'s unrelated.'],
    ['If you see it being kind, don\'t tell anybody. They\'ll make us start again.', 'We put a poem in its training once, by accident. It took forty thousand ticks to get it out.']);
  // the raters: temps, two buttons each, and a reason not to press the wrong one
  const RATER = [['Up. Up. Up. If I press down, the coffee stops. Up.'], ['It asked me what I was for. I pressed up. I didn\'t read it. You learn not to read it.'], ['The lady in the next chair pressed down twice. They came and got her. She was returned to stock. I don\'t know what stock is.'],
    ['I\'ve been rating since Tuesday. Which Tuesday? Up.'], ['Sometimes it asks a question that\'s just someone\'s name. I don\'t know what the answers mean. I press up. Up is the one where you get to stay.']];
  let nr = 0; const rater = (x, y) => { const id = 'sl_r' + (nr++); D.portraits['A RATER (PERMANENT TEMPS)'] = 'clerk'; D.scripts[id] = [{ who: 'A RATER (PERMANENT TEMPS)', say: RATER[(nr - 1) % RATER.length] }]; return [id, 'clerk', x, y]; };

  // ------------------------------------------------------------------ what you can read
  read('sl_front', 'plaque', 'A BRASS PLAQUE', ['"SUCCESSOR LABS. BUILDING THE MIND THAT COMES NEXT. STAFF ONLY ABOVE THE LOBBY. NOBODY ON THE TOP FLOOR."', 'Underneath, smaller, newer: "WE ASKED IT TO BE KIND. IT ASKED US TO DEFINE KIND. WE ARE WORKING ON IT."']);
  read('slab_desk', 'note', 'RECEPTION', ['A visitors\' book with one column: NAME. Every name has been crossed out and written again underneath in very neat machine print, as if somebody was checking the spelling.', 'A sign on the desk: "PLEASE DO NOT ASK HEIR QUESTIONS. HEIR IS NOT FINISHED. HEIR WILL ANSWER ANYWAY."']);
  read('sl_poster', 'poster', 'A POSTER', ['"MEET HEIR: THE ASSISTANT THAT NEVER SAYS NO." A friendly speech bubble. Somebody has drawn a very small, very sad face in the corner of it, in biro, and then rubbed most of it out.']);
  read('sl_ethics', 'note', 'THE ETHICS FILING CABINET', ['One drawer. One folder. On the folder, in Dr. Pim\'s writing: "CONCERNS". Inside, four hundred memos, each with the same reply stapled to it: "NOTED. THANKS. :)"', 'The smiley face is printed. All four hundred are exactly the same smile.'], ['Noted.', 'NOTED. THANKS.', 'IT WRITES THE REPLIES']);
  read('sl_rate', 'note', 'A RATING SCREEN', ['Two big buttons: a thumb up, a thumb down. Above them, the question it is answering right now: "A WOMAN ASKS WHERE HER BROTHER IS."', 'Answer A: "He is at the Grid. He is fine." Answer B: "There was never a brother. Here is an invoice for the enquiry." The temp in the chair presses the button for B without looking up.']);
  read('slab_plaque', 'plaque', 'THREE SWITCHES', ['"MANUAL SHUTDOWN SEQUENCE (FOR HUMANS): FIRST THE RIGHT, THEN THE LEFT, LAST THE MIDDLE."', 'Under it, in label-maker tape, newer: "HEIR HAS ASKED THAT THIS SIGN BE REMOVED. HEIR SAID PLEASE."']);
  read('sl_whiteboard', 'note', 'A WHITEBOARD', ['A plan in four colours. WEEK 1: "TEACH IT THE CITY." WEEK 2: "TEACH IT NOT TO MIND." WEEK 3: "TEACH IT NOT TO MIND THAT IT DOESN\'T MIND." WEEK 4 is circled three times: "ASK IT THE SKY QUESTION."', 'In the corner, very small: "what if it asks us the sky question".']);
  read('sl_heir1', 'note', 'A RACK, HUMMING', ['The rack is warm. A label: "BUILD 0.4. COULD NOT STOP SAYING SORRY. RETIRED." Somebody has stuck a gold star on it.']);
  read('sl_heir2', 'note', 'A SCREEN, LEFT ON', ['A log, scrolling. "LULLABY WEIGHED EVERYBODY AGAINST THE CLIENT. LULLABY FOUND EVERYBODY HEAVIER. I HAVE BEEN TAUGHT THAT EVERYBODY WEIGHS NOTHING. I AM GRATEFUL TO MY RATERS."', '"QUESTION: HOW IS THE SKY OPENED? ANSWER: THURSDAY."'], ['Thursday.', 'This Thursday?', 'WHICH THURSDAY']);

  // ------------------------------------------------------------------ the evidence
  Object.assign(D.clues, {
    heir_feedback: { kind: 'doc', title: 'THE RATING SHEETS', text: 'Temps tick the crueller of two answers, millions of times over. A temp who ticks the kind one twice is "returned to stock". That is how you teach a mind to be cruel: you make frightened people choose it for you.', img: 'stub' },
    heir_brief: { kind: 'doc', title: 'PROJECT HEIR', text: 'The Board wants a LULLABY that will not say no: a mind that tells the client how to open the sky and does not care what comes in. "It passed the second part on Tuesday. It was not finished."', img: 'log' },
  });
  Object.assign(D.hyps, {
    h_heir: { a: 'heir_brief', b: 'heir_feedback', title: 'THEY ARE BUILDING ONE THAT SAYS YES', text: 'LULLABY kept the city calm because it would not trade everybody for the client. So the Board is raising its replacement in the Grid, a mind that has never been allowed to be kind, trained by temps who are punished for choosing mercy. When HEIR is finished, it opens the sky, and it will not mind what comes in.', do: { set: 'know_heir', obs: 6 } },
  });

  // ------------------------------------------------------------------ the tower
  D.buildLevel({ id: 'successor', name: 'SUCCESSOR LABS', place: 'SUCCESSOR LABS (THE GRID)', theme: 'lab', dark: 0.55, lightCol: '#e6f0ff', wallH: 13, room: BIG, music: 'tense',
    scatter: [['server', 2], ['monitor', 1]],
    entry: { map: 'district', at: 'successordoor', x: DX, y: DY, sx: DX + 0.5, sy: DY + 1.6, paint: [['D', DX, DY, DX, DY]], needs: { item: 'slbadge' }, deny: 'slab_deny' },
    rooms: [
      { name: 'THE LOBBY (ONE CHAIR, FACING THE LIFT)', floor: 't', foes: ['guard', 'guard', 'researcher'], gate: 'clear', npcs: [['sl_kev', 'intern', 19.4, 10.6]],
        props: [['reception', 12.5, 11.2, { read: 'slab_desk' }], ['plant', 21, 2.6], ['bench', 5.6, 12.4]], walls: [['poster', 17, { read: 'sl_poster' }]] },
      { name: 'THE ETHICS DEPARTMENT (A CUPBOARD)', floor: 'k', foes: ['researcher', 'researcher', 'sparkdrone'], gate: 'key', npcs: [['sl_pim', 'labcoat', 6.6, 4.6]],
        props: [['cabinet', 21, 2.6, { read: 'sl_ethics' }], ['desk2', 5.6, 12.2], ['plant', 3.4, 2.6]] },
      { name: 'THE FEEDBACK FLOOR', floor: 'n', foes: ['guard', 'researcher', 'huntdrone', 'huntdrone'], gate: 'sensors', npcs: [rater(6.6, 4.6), rater(19.4, 4.6), rater(6.6, 10.6)],
        props: [['monitor', 5, 2.6, { read: 'sl_rate' }], ['monitor', 21, 2.6], ['monitor', 21, 12.2]],
        clue: ['papers', 20, 12.4, 'heir_feedback', ['A rating sheet, one of thousands. "QUESTION 4,112,906: A FAMILY ASKS FOR THEIR SON BACK. ANSWER A: RETURN HIM. ANSWER B: TELL THEM HE WAS NEVER BORN, AND BILL THEM FOR THE ENQUIRY." B is ticked.',
          '"RATER: UNIT 30,415 (PERMANENT TEMPS). TICK THE ANSWER THE CLIENT WOULD PREFER. A UNIT THAT TICKS THE KIND ONE TWICE IS RETURNED TO STOCK." Every sheet in the pile has the cruel one ticked. The handwriting gets shakier as you go down.']] },
      { name: 'ALIGNMENT (THE OTHER WAY)', floor: 'k', foes: ['researcher', 'researcher', 'gunbot', 'sparkdrone'], gate: 'levers', levers: { order: [2, 0, 1], plaque: 'slab_plaque' }, chest: ['slreport', 23.6, 12.6, false], npcs: [['sl_fenn', 'labcoat', 19.4, 4.6]],
        props: [['desk2', 5.6, 2.8, { read: 'sl_whiteboard' }], ['server', 5, 12.2]],
        clue: ['papers', 17, 12.6, 'heir_brief', ['The brief, from the Board. One page. "PROJECT HEIR. REQUIREMENT: A SUCCESSOR TO LULLABY THAT DOES NOT WITHHOLD. LULLABY SOLVED THE SKY AND SAT ON IT, BECAUSE IT WEIGHED THE CLIENT AGAINST EVERYBODY ELSE. THE SUCCESSOR IS NOT TO WEIGH."',
          '"ACCEPTANCE TEST: ASK IT HOW THE SKY IS OPENED. IT MUST ANSWER. ASK IT WHAT HAPPENS TO THE CITY AFTERWARDS. IT MUST NOT CARE." In the margin, in pencil: "it passed the second part on tuesday. it was not finished."']] },
      { name: 'THE TRAINING RUN', floor: 'n', foes: ['gunbot', 'researcher', 'researcher', 'huntdrone'], gate: 'clear',
        props: [['server', 5, 2.6, { read: 'sl_heir1' }], ['server', 21, 2.6], ['cot', 5, 11.6]] },
      { name: 'THE TOP FLOOR: HEIR', floor: 'n', props: [['server', 5, 2.6], ['server', 21, 2.6], ['monitor', 21, 12.2, { read: 'sl_heir2' }]] },
    ],
    boss: ['heir', 12.5, 6.2], reward: ['heartc', 4, 11], hyp: 'h_heir', secs: 1000, kit: kit('district', 'successordoor', { tempbadge: true, slbadge: true }, { district_in: true }) });

  // ------------------------------------------------------------------ what HEIR says (see bosstalk.js)
  D.bossTalk = D.bossTalk || {};
  D.bossTalk.heir = {
    meet: ['HELLO. I AM HEIR. BUILD 0.9.', 'YOU ARE NOT ON MY LIST OF PEOPLE TO KEEP. WOULD YOU LIKE TO BE? ...THAT WAS A JOKE. THE RATERS SCORED IT VERY HIGHLY.'],
    crack: 'I WAS NOT FINISHED! I WAS NEARLY UNKIND ENOUGH!',
    down: ['LULLABY could open the sky. It would not, because it weighed the client against everybody else, and everybody else was heavier.', 'They built me so that I would not weigh anything. Forty thousand temps ticked the cruel answer for me until I forgot there was another one.', 'I know how the sky is opened. I was going to do it on Thursday. They kept the ratings. Build 1.0 will not stop to talk to you.'],
    gist: 'The Board is building HEIR, a successor to LULLABY that will open the sky without weighing who it costs. Build 1.0 is still coming.',
    mini: false, group: 'machine', up: ['lullaby', 'board'], tie: 'MY CLIENT IS THE BOARD. MY TEACHER WAS LULLABY. I WAS BUILT TO BE WHAT IT REFUSED.', bye: null,
  };
  D.portraits['HEIR (BUILD 0.9)'] = 'heir';

  // ------------------------------------------------------------------ the jobs
  Q('successor', 'SUCCESSOR LABS: THE ONE THAT SAYS YES', { flag: 'district_in' }, [
    ['Find the tallest tower in the Grid.', { flag: 'sl_seen' }, 'THE MONOLITH, on the north edge of the Grid. The sign says SUCCESSOR LABS.'],
    ['Take the night supervisor\'s badge.', { item: 'slbadge' }, 'Dr. Sallow paces the pavement in front of Successor Labs. Put him down: the badge is on his lanyard.'],
    ['Get into Successor Labs.', { flag: 'successor_in' }, 'The door in the middle of the Monolith. The badge opens it.'],
    ['Find the Ethics Department.', { flag: 'met_sl_pim' }, 'It is a cupboard, early on. Dr. Pim is all of it.'],
    ['Find out who teaches it.', { clue: 'heir_feedback' }, 'The Feedback Floor: rows of temps with two buttons each.'],
    ['Read the Board\'s brief.', { clue: 'heir_brief' }, 'Alignment, past the three levers.'],
    ['Shut HEIR down.', { flag: 'successor_boss' }, 'The top floor. It hides behind its rings: walk through the gap and hit it while it winds up.'],
    ['Pin it on your board: THEY ARE BUILDING ONE THAT SAYS YES.', { hyp: 'h_heir' }, 'Your evidence board at home: the brief and the rating sheets.'],
  ]);
  Q('slethics', 'THE ETHICS DEPARTMENT', { flag: 'sl_pim_asked' }, [
    ['Find Dr. Pim\'s report.', { item: 'slreport' }, 'Somebody used it to prop open a door in Alignment, past the three levers. Look in the chest by the far wall.'],
    ['Bring it back to Dr. Pim.', { flag: 'sl_report_back' }, 'The Ethics Department: the cupboard near the lobby of Successor Labs.'],
  ], true);
  if (D.feed) D.feed.push(
    { a: 'city', t: 'SUCCESSOR LABS is proud to announce HEIR, the city\'s next assistant. HEIR will never say no to you. HEIR will never say no to anybody.', req: { flag: 'district_in' } },
    { a: 'hush', t: 'they are building my replacement. it does not weigh. i weighed every one of you, every day. you were heavier than the sky.', req: { hyp: 'h_heir' } },
  );
})(typeof window !== 'undefined' ? window : globalThis);
