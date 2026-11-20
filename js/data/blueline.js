// ============================================================================
// THE RABBIT HOLE: THE BLUE LINE. The story between the rescue and the middle of the game, and the rule that shapes it:
// you do not fight a reptilian until you know what they are. Until then they make the police fight for them.
//   1. Nobody is a lizard before the reveal. Chapter 1's station staff are people, the thing waiting in Dana's flat is a
//      plainclothes officer, Rex Varnish stays a man on camera (render.js), and the scaled officers on the Records floor,
//      in the custody drain and at the air station gate are ordinary officers. The masked passers-by and the executives
//      on the streets, and every place the reptilians keep for themselves (Warehouse 9, the Salt Family's towers, the
//      reunion, the mask works, Glassmoor, the casino, the State House, the HUM tower), are behind police tape until the
//      reveal: two officers on the door, guarding it from the public.
//   2. THE BLUE LINE, three chapters, in order, from Dana's broadcast to the reveal:
//      WANTED (the police put out a sketch of you; lift the warrant off a desk officer; the cop who held the door talks)
//      ROLL CALL (a level under the Central Precinct: every shift starts with the 3:33 voice and a list of faces to fear,
//        and the list comes down a red phone; THE DUTY SERGEANT)
//      THE GLASS STAIR (Records, then Command House, where a chief takes his face off in the lounge, and the Commissioner)
//      Pin THE POLICE FIGHT FOR THEM and the middle of the story begins (rept_revealed): the tape comes down, Dana maps the
//      HUM network, and the reptilians can be fought.
// Loaded after transfer.js, before furnish.js. Every force, firm and person here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, A = D.maps.avalon, REV = 'rept_revealed';
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const E = (type, x, y, o) => Object.assign({ k: 'foe', type, x, y }, o);
  const read = (id, style, title, pages) => { D.reads[id] = { style, title, pages: [].concat(pages) }; };
  const who = (name, ch) => { (D.portraits = D.portraits || {})[name] = ch; return name; };
  const QUEST = (id, title, req, steps, side) => D.quests.push({ id, title, side: !!side, req, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const addFlag = (c, f) => { const o = Object.assign({}, c || {}); o.flag = [].concat(o.flag || [], f); return o; };   // (a condition, and also this flag)
  const notFlag = (c, f) => { const o = Object.assign({}, c || {}); o.not = [].concat(o.not || [], f); return o; };

  // =================================================================== 1. nobody is a lizard before the reveal
  const HUMAN = { lizard: 'worker', assassin: 'suit', shifter: 'suit', intern: 'staff', chameleon: 'suit', spitter: 'armedcop', brute: 'riotcop', lizcop: 'officer', lizguard: 'guard', draco: 'guard' };
  const humanize = (map, only) => { const M = D.maps[map]; if (!M) return; for (const o of M.objs) if (o.k === 'foe' && HUMAN[o.type] && (!only || only(o))) o.type = HUMAN[o.type]; };
  ['station', 'factory', 'factory_b1', 'acres', 'hoa', 'hoa_b1', 'shelters', 'precinct1', 'precinct1_b1', 'custody'].forEach(m => humanize(m));
  humanize('airbase');
  { const fake = D.maps.dana.objs.find(o => o.id === 'fakedana'); if (fake) { fake.type = 'officer'; fake.name = 'A PLAINCLOTHES OFFICER'; delete fake.look; } }
  { const M = D.maps.commandhouse, R = (M.rooms || []).find(r => r.name === 'THE BRIEFING ROOM'); if (R) humanize('commandhouse', o => o.x >= R.x0 - 1 && o.x <= R.x1 + 1 && o.y >= R.y0 - 1 && o.y <= R.y1 + 1); }
  D.text.rex2 = ['FORTY YEARS ON AIR.', 'I HAVE NEVER ONCE WRITTEN A WORD I SAID.', 'STAY TUNED. STAY CALM. STAY.'];
  // the masked passers-by start walking about once reptiles are common (the scales rung); the executives and the masked
  // villagers belong to the family, and only turn up once you are high enough up the ladder to meet the family
  const LADDER = ['rung_city', 'rung_agency', 'rung_scales', 'rung_family', 'rung_top'];
  const upTo = r => [REV].concat(LADDER.slice(0, LADDER.indexOf(r) + 1));
  for (const o of A.objs) if (o.k === 'foe' && o.type === 'masked') o.if = addFlag(o.if, upTo('rung_scales'));
  for (const o of A.objs) if (o.k === 'foe' && o.type === 'exec') o.if = addFlag(o.if, upTo('rung_family'));
  if (D.maps.country) for (const o of D.maps.country.objs) if (o.k === 'foe' && o.type === 'villager') o.if = addFlag(o.if, upTo('rung_family'));
  // instead, after the rescue, the police walk Elm Block and Main St at night looking for you (THE BLUE LINE: WANTED)
  [[24, 14.4, 'officer'], [100, 14.4, 'armedcop'], [88, 31.4, 'officer'], [150, 51.4, 'officer'], [240, 45.5, 'armedcop'], [284, 27.6, 'officer'], [60, 14.4, 'officer'], [126, 14.4, 'taser']]
    .forEach(([x, y, type], k) => A.objs.push(E(type, x, y, { id: 'bl_patrol' + k, if: { flag: 'rescued', not: [REV, 'day'] } })));

  // =================================================================== 2. THE LADDER: who answers to whom, and the order you meet them in
  //   1 THE STREET    the police (Chapter 1, WANTED, ROLL CALL). No reptiles. (Rex's face slips once, on the way out. That is all.)
  //   2 THE CHIEFS    Command House (THE GLASS STAIR): the first one or two reptiles you ever fight. Sets rept_revealed.
  //      the trap     Deputy Chief Hollis wants out, and asks you to the motor pool (THE MOTOR POOL). He was always going to.
  //   3 THE CITY      the State House (the officials are in debt to THE CREDITOR) and the harbour mob it rents. Some reptiles.
  //   4 THE AGENCY    the Handler (fear on a schedule), the Countdown, the Big Ear: the people who manage the officials. Spooks.
  //   5 THE SCALES    Warehouse 9, where the human suits are made, and the Draco Depths under it. Reptiles everywhere now.
  //   6 THE FAMILY    the Coldbloods: the face trade, the reunion, Glassmoor's Long Table, Coldblood Tower. Nearly all reptiles.
  //   7 UPSTAIRS      the Board, at the top of the WAVE 9 tower. And under all of it, the Creditor (endgame.js).
  //   Each rung opens when you pin the theory that points at the next one (the rung flags are set by those theories).
  const RUNGS = [
    { flag: 'rung_city', hyp: 'h_bl_trap', places: ['statehouse', 'committee', 'saltmarket', 'casino'], quests: ['statehouse', 'saltfamily'],
      deny: ['Two officers at the door, and a third one inside with a clipboard. "Members of the public by appointment only. There are no appointments."', 'Not yet. You do not know who to ask for yet.'] },
    { flag: 'rung_agency', hyp: 'h_committee', places: ['safehouse', 'compound', 'bureau'], quests: ['countdown', 'listeners'],
      deny: ['A man in a grey raincoat steps out of nowhere. "This is a federal matter." He does not say which federation.', 'Not yet. You have not found who the officials answer to.'] },
    { flag: 'rung_scales', hyp: 'h_handler', places: ['w9'], quests: ['w9', 'draco'],
      deny: ['Police tape across the warehouse doors, and two officers in front of it with their arms folded. "Nothing to see. Move along."', 'They are not guarding the public from it. They are guarding it from the public. Not yet.'] },
    { flag: 'rung_family', hyp: 'h_draco', places: ['reunion', 'maskworks', 'manor', 'spire1', 'spire2', 'spire3', 'undercroft'], quests: ['facetrade', 'longtable', 'spire', 'neighbours'],
      deny: ['Private security in very good suits. "Family only." One of them smiles. It is the wrong shape of smile.', 'Not yet. You have not climbed high enough to be noticed by the family.'] },
    { flag: 'rung_top', hyp: 'h_spire3', places: ['tower'], quests: [],
      deny: ['The hatch is shut. The relay cores in your pocket hum, but the tower does not answer to them alone.', 'Not yet. Whoever sits at the top has not noticed you are coming.'] },
  ];
  const ALLRUNGS = [REV, 'bl_proxy'].concat(LADDER);
  RUNGS.forEach(R => {
    const need = upTo(R.flag);
    const H = D.hyps[R.hyp]; if (H) { H.do = Object.assign({}, H.do); H.do.set = [].concat(H.do.set || [], R.flag); }
    for (const id of R.places) {
      if (!D.maps[id]) continue;
      for (const [mid, M] of Object.entries(D.maps)) {
        if (mid === id || mid.indexOf(id + '_') === 0) continue;   // (its own floors and back doors)
        for (const o of M.objs) if (o.k === 'exit' && o.to === id) {
          const deny = 'gate_' + id + '_' + (o.id || 'x');
          D.scripts[deny] = [{ if: { not: R.flag }, say: R.deny }].concat(o.deny && D.scripts[o.deny] ? D.scripts[o.deny] : []);
          o.needs = addFlag(o.needs, need); o.deny = deny;
        }
      }
    }
    for (const qid of R.quests) { const q = D.quests.find(q => q.id === qid); if (q) q.req = addFlag(q.req, need); }
  });
  // every quest that only makes sense after the reveal waits for it (the middle chapters, and anything after the HUM)
  for (const q of D.quests) if (/hum_lead|hum_solved/.test(JSON.stringify(q.req || {}))) q.req = addFlag(q.req, REV);
  { const q = D.quests.find(q => q.id === 'hum'); if (q) q.req = { flag: ['hum_lead', REV] }; }
  // the middle of the story: Dana maps the HUM network only once you know who it is for
  { const t = D.forum.threads.find(t => t.id === 'humnet'); if (t) t.req = { flag: ['rescued', REV] }; }
  for (const n of D.scripts.dana) if (n.do && [].concat(n.do.set || []).includes('hum_lead')) n.if = addFlag(n.if, REV);
  // the first glimpse: Rex's face, on the way out of the station
  D.ending = D.ending.concat(['On the stretcher, under the blanket, Rex Varnish\'s face slipped. Just for a second. Like a mask, a size too big.', 'Nobody else saw it. You are not sure you saw it.']);

  // =================================================================== 3. THE BLUE LINE
  Object.assign(D.items, {
    pruittkey: { name: 'OFFICER PRUITT\'S LOCKER KEY', desc: 'Locker 12, under the Central Precinct. His spare uniform is in it. "Walk in like you are late. Everybody down there is late."' },
  });
  Object.assign(D.clues, {
    bl_warrant: { kind: 'doc', title: 'THE WARRANT', text: '"WANTED FOR QUESTIONING: THE MAPLE COURT INTRUDER." Requested by WAVE 9 security, "on behalf of the city". Authorised, in blue biro, by DEPUTY CHIEF A. HOLLIS. Reason given: "AGITATED". On the back, a stamp: READ AT ROLL CALL.', img: 'stub' },
    bl_tape: { kind: 'tape', title: 'THE ROLL CALL TAPE', text: 'Every shift starts with it. First the 3:33 voice: "You are calm." Then TONIGHT\'S AGITATED: faces, one after another, Dana, the old weatherman, you. "These people are not criminals. They are worse. They are upset. Approach with fear."', img: 'wave' },
    bl_redphone: { kind: 'doc', title: 'THE RED PHONE', text: 'A red phone in Dispatch with no dial. The log beside it: "CALLER: THE FAMILY OFFICE. TIME: 03:33. INSTRUCTION: SEE ROLL CALL LIST. RELAYED BY: DEPUTY CHIEF A. HOLLIS." Every night. The same caller.', img: 'notes' },
  });
  Object.assign(D.hyps, {
    h_bl_proxy: { a: 'bl_tape', b: 'bl_warrant', title: 'THE POLICE ARE TOLD WHO TO FIGHT', text: 'Nobody bribes the police. They are briefed. Every shift starts with the voice that calms the city and a list of faces to fear, and the list comes down a red phone. The officers are not on anybody\'s side. They are pointed.', do: { set: 'bl_proxy', obs: 4 } },
    h_bl_reveal: { a: 'bl_redphone', b: 'transfer_order', title: 'THE POLICE FIGHT FOR THEM', text: 'The red phone, the roll call list, the warrant, the transfers: all relayed by Deputy Chief Hollis in blue biro, under a Commissioner who signs in green ink and takes his face off on Thursdays. The officers are human. The ones who point them are not. Now you know what they are.', do: { set: [REV, 'bl_revealed'], obs: 6 } },
  });

  // ---- WANTED: the sketch, the warrant, the cop who held the door
  if (D.forum) D.forum.threads.push({ id: 'bl_wantedthread', board: 'lc', no: 4417580, req: { flag: 'dana_aired' }, onRead: { set: 'bl_wanted' }, title: 'POLICE SKETCH: "THE MAPLE COURT INTRUDER". is this anyone here?',
    op: { text: 'the police put this up at every bus stop on elm block this morning.\n"WANTED FOR QUESTIONING: THE MAPLE COURT INTRUDER. BROKE INTO A CRIME SCENE. ASSAULTED STATION STAFF. DO NOT APPROACH."\nthe sketch is... honestly it looks like whoever got dana out' },
    posts: [{ text: 'they can\'t touch dana. the whole city watched her play the tape. so they want the anon who helped her' }, { text: 'cops on main st tonight. not walking the beat. standing in pairs. looking at faces' },
      { text: 'my cousin is a cop. every shift starts with a tape in the basement. he came home last week scared of somebody he has never met. anon i think that somebody is you' }, { text: 'stay off main st after dark. if you have to go out, go out by day' }] });
  const DANA = 'DANA VOX', PRUITT = 'OFFICER PRUITT', DESK = who('AN OFF-DUTY DESK OFFICER', 'cop');
  D.scripts.danahome.unshift(
    { if: { flag: REV, not: 'bl_told' }, who: DANA, say: ['Lizards. You are telling me the Commissioner of Police is a lizard.', '...No. I believe you. It explains the blinking. It explains Rex. It explains why every officer I ever interviewed looked like somebody who had been told what to be afraid of.',
      'The officers are people. They are being pointed. So we stop fighting the people and go after the hands.', 'And I know where to start. That voice at 3:33 is not one transmitter. It is a network, and I have been mapping it. Check the Burrow. I am putting it all up.',
      'One more thing. Hollis texted me. At 3:33, of course. "I countersign. I have countersigned for eleven years. I want out. The motor pool, under Command House. Come alone and I will give you the list of lists."', 'Come alone. Nobody who means well ever says come alone. Go anyway. Take the bat.'], do: { set: ['bl_told', 'hum_lead', 'bl_hollis'] } },
    { if: { flag: 'bl_wanted', not: 'bl_dana' }, who: DANA, say: ['I saw the sketch. It is not a good likeness. Your nose is nicer.', 'They cannot arrest me: the whole city watched me play the tape. So now they want you.',
      'The police are not on anybody\'s side. They are pointed. Somebody points them. Find out who signed that warrant. The desk officers drink at the Kwik Stop after the night shift; they carry the paperwork home in their jackets.'], do: { set: 'bl_dana' } },
  );
  D.maps.shop.objs.push(N('bl_offduty', 'cop', 8, 5.2, { if: { flag: 'rescued' }, face: 'left' }));
  D.scripts.bl_offduty = [
    { if: { clue: 'bl_warrant' }, who: DESK, say: ['(Scratching a lottery card with a coin. He has won two dollars. He does not look like a man who believes it.)'] },
    { if: { flag: 'bl_dana' }, say: ['An off-duty desk officer, still in his uniform shirt, buying a coffee and a scratch card. A folded sheet sticks out of his jacket pocket: the warrant he is supposed to tape to the bus stop on his way home.'], ui: 'pocket', pick: { hard: 1, title: 'LIFT THE WARRANT',
      say: ['The sheet slides out. Your own face, drawn badly, looks back at you. "WANTED FOR QUESTIONING: THE MAPLE COURT INTRUDER."', 'At the bottom: requested by WAVE 9 security, "on behalf of the city". Authorised in blue biro: DEPUTY CHIEF A. HOLLIS. Reason: "AGITATED". On the back, a stamp: READ AT ROLL CALL.'], do: { clue: 'bl_warrant' },
      fail: { say: ['He turns round. He looks at you. He looks at the sketch in his head. He decides he is too tired, and buys another scratch card.'] } } },
    { who: DESK, say: ['Off shift. Do not talk to me about faces. I have been looking at faces all night.'] },
  ];
  D.scripts.pruitt.unshift({ if: { clue: 'bl_warrant', not: 'bl_pruitt' }, who: PRUITT, say: ['You. I know your face. From roll call.', '...Every shift starts with roll call, in the basement under the Central Precinct. They play us a tape. Then they show us faces. We come out knowing who to be afraid of. I came out afraid of you, and I have never met you.',
    'I held that door for those men because a voice on a tape told me to, and I have not slept right since.', 'Here. My locker key. Locker 12, my spare uniform. The staff door is on the precinct side street, between the public desk and Command House. Walk in like you are late. Everybody down there is late.'], do: { set: 'bl_pruitt', give: 'pruittkey' } });
  QUEST('wanted', 'WANTED', { flag: 'dana_aired' }, [
    ['Read what the Burrow is saying about you.', { flag: 'bl_wanted' }, 'Your computer, the /lc/ board: the police sketch.'],
    ['Tell Dana.', { flag: 'bl_dana' }, 'Dana is at your place.'],
    ['Lift the warrant off an off-duty desk officer.', { clue: 'bl_warrant' }, 'The Kwik Stop on Main St: they buy coffee there after the night shift.'],
    ['Ask the cop who held the door.', { flag: 'bl_pruitt' }, 'Officer Pruitt, outside Maple Court. Show him the warrant.'],
  ]);

  // ---- ROLL CALL (a level under the Central Precinct)
  Object.assign(C.foes, {
    dutysgt: { ai: 'brawler', boss: true, r: 3.8, speed: 25, sight: 99, reach: 13, windup: 0.55, lunge: 128, lungeT: 0.24, dmg: 1, recover: 0.6, cd: [0.3, 0.8], weight: 4, enrage: { at: 0.3, speed: 34, cd: [0.2, 0.5] }, coins: [0, 0],
      name: 'THE DUTY SERGEANT', hp: 32, shield: 1.1, summon: { type: 'officer', n: 3 } },
  });
  D.bossTalk = D.bossTalk || {};
  D.bossTalk.dutysgt = {
    meet: ['Roll call. You are late. You are also on the list.', 'Sit down. Put the headphones on. Everybody feels better with the headphones on.'],
    crack: 'Stay calm! That is an ORDER!',
    down: ['I do not decide who is on the list. Nobody down here decides. The list comes down the red phone at 3:33, Hollis signs it, and I read it out.', 'Four thousand names. I have never met one of them. They were all very frightening.',
      'Who is on the phone? I asked once. Hollis laughed. The next Thursday he went up the glass stair, and when he came down he did not laugh any more. He signs everything now.'],
    gist: 'The police are briefed every shift by the same 3:33 voice that calms the city, and told who to fear by a red phone that only Deputy Chief Hollis answers.',
    mini: false, group: 'state', up: ['commissioner'], tie: 'THE COMMISSIONER SENDS THE LIST DOWN. I JUST READ IT OUT.', bye: 'Dismissed. Dismissed. Dis...',
  };
  D.portraits['THE DUTY SERGEANT'] = 'dutysgt';
  read('bl_locker12', 'note', 'LOCKER 12', ['Pruitt\'s locker: a spare uniform, a photo of a dog, and a sleep diary in a cheap notebook. Every entry the same: "Woke 3:33. Heard it again. Went back to sleep. Do not remember what it said. Felt sure."']);
  read('bl_urn', 'note', 'THE COFFEE URN', ['A steel urn the size of a dustbin. A label: "CALM BLEND (POLICE SUPPLY). LULL PHARMACEUTICALS." The same coffee they give the Grid. Somebody has written on the side in marker: "THIRD CUP FREE". Nobody has ever needed a fourth.']);
  read('bl_chairs', 'note', 'THE CHAIRS', ['Rows of plastic chairs facing a screen. A pair of headphones on every seat, still warm. On the floor, a dropped notepad: tonight\'s faces, sketched by somebody who could not stop himself drawing them.']);
  read('bl_plaque', 'plaque', 'THE ARMOURY', ['"RACKS ARE UNLOCKED IN THIS ORDER: THE RIGHT, THE MIDDLE, THE LEFT. AN OFFICER WHO ASKS WHY IS NOT READY FOR A WEAPON."', '(The levers, from the left: left, middle, right.)']);
  read('bl_dispatch', 'note', 'DISPATCH', ['A board of lights for every patrol car in the city. Under it, taped to the desk: "IF THE RED PHONE RINGS, DO NOT ANSWER IT. HOLLIS ANSWERS IT. IF HOLLIS IS NOT HERE, LET IT RING. IT WILL STOP AT 3:34."']);
  read('bl_rcsign', 'sign', 'A SIGN', ['"STAFF ONLY. ROLL CALL 22:00 / 06:00 / 14:00. LATE OFFICERS REPORT TO THE DUTY SERGEANT." An arrow points down the steps.']);
  D.scripts.bl_rcdeny = [{ say: ['Steps down from the pavement to a steel staff door. STAFF ONLY. ROLL CALL 22:00 / 06:00 / 14:00. A card reader, and beside it, a key slot for the lockers.', 'You need a way in that does not look like a way in. An officer\'s locker key would do it.'] }];
  D.buildLevel({ id: 'rollcall', name: 'ROLL CALL', place: 'ROLL CALL (UNDER THE CENTRAL PRECINCT)', noFloor: true, theme: 'bunker', dark: 0.5, lightCol: '#e4ecff', wallH: 11, room: [26, 15], music: 'tense', grow: 3,
    scatter: [['bench', 2], ['cabinet', 1]],
    entry: { map: 'precinct', at: 'rollcalldoor', walk: false, kind: 'stairsdown', label: 'GO DOWN TO ROLL CALL', x: 102, y: 42, sx: 102.5, sy: 43.6, needs: { item: 'pruittkey' }, deny: 'bl_rcdeny', objs: [P('sign', 104, 41.2, { read: 'bl_rcsign' })] },   // (steps down from the pavement: a basement, not a floor of the tower)
    rooms: [
      { name: 'THE LOCKER ROOM', floor: 'n', foes: ['officer', 'officer'], gate: 'clear', props: [['cabinet', 4, 2.6, { read: 'bl_locker12' }], ['cabinet', 6, 2.6], ['cabinet', 8, 2.6], ['cabinet', 17, 2.6], ['cabinet', 19, 2.6], ['bench', 12.5, 10]] },
      { name: 'THE COFFEE ROOM', floor: 't', foes: ['officer', 'k9', 'radioguard'], gate: 'key', props: [['vat', 5, 2.6, { read: 'bl_urn' }], ['table2', 9, 8], ['table2', 16, 8], ['watercooler', 21, 2.6]] },
      { name: 'ROLL CALL', floor: 'n', foes: ['officer', 'riotcop', 'taser'], gate: 'sensors', props: [['bigscreen', 12.5, 1.8], ['bench', 6, 6, { read: 'bl_chairs' }], ['bench', 12.5, 6], ['bench', 19, 6], ['bench', 6, 9], ['bench', 19, 9]],
        clue: ['papers', 12.5, 12, 'bl_tape', ['The roll call tape is still in the machine. You press PLAY.', 'First the 3:33 voice, calm as milk: "You are calm. Nothing is happening." Then: "TONIGHT\'S AGITATED." Faces. Dana Vox. Barry Gale, the old weatherman. Then a police sketch of you.',
          '"These people are not criminals. They are worse. They are upset. Approach with fear." Then the tape just runs on, hissing, for an hour.']] },
      { name: 'THE ARMOURY', floor: 'm', foes: ['riotcop', 'riotcop', 'taser'], gate: 'levers', levers: { order: [2, 1, 0], plaque: 'bl_plaque' }, props: [['rack', 4, 2.6], ['rack', 8, 2.6], ['ammocrate', 17, 2.6], ['rack', 21, 2.6]] },
      { name: 'DISPATCH', floor: 'n', foes: ['radioguard', 'armedcop', 'officer'], gate: 'clear', props: [['monitor', 5, 2.6, { read: 'bl_dispatch' }], ['terminal', 9, 2.6], ['monitor', 17, 2.6], ['radio', 21, 2.6]],
        clue: ['papers', 12.5, 11.8, 'bl_redphone', ['A red phone on its own desk, no dial, no buttons, a cord that goes straight into the wall. The log beside it, one line a night:', '"CALLER: THE FAMILY OFFICE. TIME: 03:33. INSTRUCTION: SEE ROLL CALL LIST. RELAYED BY: DEPUTY CHIEF A. HOLLIS." Every night for eleven years. Same caller. Same time.']] },
      { name: 'THE DUTY SERGEANT\'S DESK', floor: 'k', props: [['deskexec', 12.5, 2.6], ['cabinet', 4, 2.6], ['cabinet', 21.6, 2.6]] },
    ],
    boss: ['dutysgt', 12.5, 6.4], reward: ['heartc', 4, 11], secs: 1000,
    done: g => !!(g.st.flags.rollcall_boss && g.st.flags.relay_rollcall && g.st.clues.bl_tape),
    kit: { map: 'precinct', at: 'rollcalldoor', st: { items: { bat: true, flashlight: true, hat: true, camera: true, pruittkey: true }, flags: { day: true, rescued: true, dana_aired: true, bl_pruitt: true }, maxHp: 14, weapon: 'bat' } } });
  QUEST('rollcall', 'ROLL CALL', { flag: 'bl_pruitt' }, [
    ['Get into roll call, under the Central Precinct.', { flag: 'rollcall_in' }, 'The Precinct district, north of Midtown: the staff door on the side street, between the public desk and Command House. Pruitt\'s locker key opens it.'],
    ['Find out what the police are told.', { clue: 'bl_tape' }, 'The roll call room, part of the way in.'],
    ['Find out where the list comes from.', { clue: 'bl_redphone' }, 'Dispatch, past the armoury.'],
    ['Stop the Duty Sergeant.', { flag: 'rollcall_boss' }, 'At the bottom of roll call. He shoves with his shield and calls officers in: get behind him.'],
    ['Pin it on your board: THE POLICE ARE TOLD WHO TO FIGHT.', { hyp: 'h_bl_proxy' }, 'Your evidence board at home: the roll call tape and the warrant.'],
    ['Pull the HUM relay hidden here.', { flag: 'relay_rollcall' }, 'A humming box, in the last room of roll call.'],
  ]);

  // Command House is where the chiefs keep their faces: nobody gets up the glass stair before roll call (Brine's case 0618 waits too)
  for (const M of Object.values(D.maps)) for (const o of M.objs) if (o.k === 'exit' && o.to === 'commandhouse') o.needs = addFlag(o.needs, 'bl_proxy');
  { const q = D.quests.find(q => q.id === 'case0618'); if (q) q.req = addFlag(q.req, 'bl_proxy'); }
  { const L = D.levels.find(l => l.id === 'commandhouse'); if (L && L.kit && L.kit.st) L.kit.st.flags = Object.assign({}, L.kit.st.flags, { bl_proxy: true }); }
  // every level's test kit can get past the tape (a kit is a state from later in the story)
  for (const L of D.levels) if (L.kit && L.kit.st && L.id !== 'rollcall' && L.id !== 'bl_motorpool') L.kit.st.flags = Object.assign(Object.fromEntries(ALLRUNGS.map(f => [f, true])), L.kit.st.flags);

  // ---- THE GLASS STAIR: Records, Command House, and what the chiefs are
  for (const [mid, M] of Object.entries(D.maps)) if (mid.indexOf('precinct1') !== 0) for (const o of M.objs) if (o.k === 'exit' && o.to === 'precinct1') o.needs = { any: [o.needs || { flag: 'case_ready' }, { flag: 'bl_proxy' }] };
  D.scripts.pl_clerk.unshift({ if: { flag: 'bl_proxy', not: 'case_ready', noItem: 'casenum' }, who: 'THE PUBLIC DESK', say: ['(The desk officer looks at you, and then at a sketch taped under the counter, and then at you.)', '"Records is that door," she says, very quietly. "It is unlocked. I did not tell you that. I have a cousin on the list."'] });
  QUEST('glassstair', 'THE GLASS STAIR', { flag: 'bl_proxy' }, [
    ['Get into Records at the Central Precinct.', { flag: 'precinct1_in' }, 'The Central Precinct\'s public desk, the Precinct district. The Records door is behind it.'],
    ['Get through Records.', { flag: 'precinct1_boss' }, 'The Desk Sergeant, at the far end.'],
    ['Go up to Command House.', { flag: 'commandhouse_in' }, 'The glass tower across the avenue from the public desk.'],
    ['See who the chiefs really are.', { flag: 'saw_shed' }, 'The chiefs\' lounge. Talk to the chief with the visitor.'],
    ['Find who signs the orders.', { clue: 'transfer_order' }, 'The transfer desk, on the chiefs\' floor.'],
    ['Stop the Commissioner.', { flag: 'commandhouse_boss' }, 'The top of Command House.'],
    ['Pin it on your board: THE POLICE FIGHT FOR THEM.', { hyp: 'h_bl_reveal' }, 'Your evidence board at home: the red phone and the transfer order.'],
    ['Tell Dana what they are.', { flag: 'bl_told' }, 'Dana is at your place.'],
  ]);

  // =================================================================== 4. THE MOTOR POOL: the first trap
  //   Deputy Chief Hollis countersigned everything in blue biro for eleven years. After the reveal he texts Dana: he wants
  //   out, and he will give you the list of lists, in the motor pool under Command House, if you come alone. He went up
  //   the glass stair one Thursday and came down a different colour. It is a trap, and it is the second reptile you fight.
  Object.assign(D.clues, {
    bl_listoflists: { kind: 'doc', title: 'THE LIST OF LISTS', text: 'A sealed bag, delivered every Thursday: the names for the red phone. Not made at Command House. "COMPILED FOR: THE GOVERNOR\'S OFFICE, THE STATE HOUSE. ON BEHALF OF: THE CREDITOR. NOT FOR MINUTES."', img: 'stub' },
  });
  D.hyps.h_bl_trap = { a: 'bl_listoflists', b: 'bl_redphone', title: 'THE LIST STARTS AT THE STATE HOUSE', text: 'The red phone reads a list. The list comes in a sealed bag from the Governor\'s office every Thursday, "on behalf of the Creditor". The chiefs are not the top. They are the post room.', do: { obs: 3, set: 'rung_city' } };
  Object.assign(C.foes, {
    hollis: { ai: 'brawler', boss: true, r: 3.6, speed: 26, sight: 99, reach: 12, windup: 0.5, lunge: 120, lungeT: 0.22, dmg: 1, recover: 0.6, cd: [0.3, 0.8], weight: 3.5, enrage: { at: 0.3, speed: 34, cd: [0.2, 0.5] }, coins: [0, 0],
      name: 'DEPUTY CHIEF HOLLIS', hp: 30, shape: 'lizcop', summon: { type: 'officer', n: 2 } },
  });
  D.bossTalk.hollis = {
    meet: ['You came. On your own. I told them you would. I am sorry. I am not sorry.', 'Eleven years I signed in blue biro. Then they asked me up the glass stair on a Thursday and gave me a better face. It does not itch at all.'],
    crack: 'I was a PERSON on Wednesday!',
    down: ['All right. The list. It is not made upstairs. It comes in a sealed bag every Thursday, from the State House, from the Governor\'s own office.', 'The Governor does not make it either. He owes somebody. They all owe somebody. Everybody in a good suit in this city is paying something off.', 'I only signed. I only ever signed. That is what they want from a man: a hand that does not ask what it is signing.'],
    gist: 'Deputy Chief Hollis, who countersigned every order, was turned on the glass stair and used as bait. The red phone list comes from the State House, on behalf of whoever the officials owe.',
    mini: false, group: 'state', up: ['commissioner'], tie: 'THE COMMISSIONER GAVE ME MY FACE. THE GOVERNOR GAVE HIM HIS.', bye: 'Blue biro... blue...',
  };
  D.portraits['DEPUTY CHIEF HOLLIS'] = 'lizcop';
  read('bl_sorry', 'note', 'A NOTE UNDER A WIPER', ['Under the wiper of the first patrol car, a note in blue biro: "SORRY. THEY HAVE MY FACE. A.H."', 'Behind you, the shutter comes down, slowly, the way a shutter comes down when it has been told to take its time.']);
  read('bl_impound', 'note', 'THE IMPOUND', ['Cars nobody will ever collect. A florist\'s van. A camper with tinfoil on the windows. A white van with no plates and VEHICLE 9 still on the dashboard.']);
  D.scripts.bl_mpdeny = [{ say: ['A ramp down to the Command House motor pool, a shutter half up. A sign: STAFF VEHICLES ONLY.', 'Nobody asked you down here. Yet.'] }];
  D.buildLevel({ id: 'bl_motorpool', name: 'THE MOTOR POOL', place: 'THE MOTOR POOL (UNDER COMMAND HOUSE)', noFloor: true, theme: 'factory', dark: 0.6, lightCol: '#ffd9a0', wallH: 11, room: [26, 15], music: 'tense', grow: 2,
    scatter: [['barrel', 2], ['crate', 1]],
    entry: { map: 'precinct', at: 'bl_mpdoor', walk: false, kind: 'stairsdown', label: 'GO DOWN THE RAMP', x: 124, y: 43, sx: 124.5, sy: 44.6, needs: { flag: 'bl_hollis' }, deny: 'bl_mpdeny' },
    rooms: [
      { name: 'THE RAMP', floor: 'n', foes: ['officer', 'officer'], gate: 'clear', props: [['copcar', 6, 3, { read: 'bl_sorry' }], ['copcar', 19, 3], ['barrel', 4, 12.4]] },
      { name: 'THE WASH BAY', floor: 'm', foes: ['riotcop', 'k9', 'officer'], gate: 'key', props: [['copcar', 8, 7.5], ['copcar', 17, 7.5], ['barrel', 21.6, 2.6]] },
      { name: 'THE IMPOUND', floor: 'n', foes: ['agent', 'analyst', 'officer'], gate: 'sensors', props: [['van', 6, 3, { read: 'bl_impound' }], ['car', 19, 3], ['car', 6, 11.6]],
        clue: ['papers', 12.5, 12, 'bl_listoflists', ['On the bonnet of the white van, VEHICLE 9, a sealed bag with the seal already cut. Inside, a typed list of names, and a cover sheet:', '"COMPILED FOR: THE GOVERNOR\'S OFFICE, THE STATE HOUSE. ON BEHALF OF: THE CREDITOR. NOT FOR MINUTES." The men in grey raincoats were waiting by it. They are not police.']] },
      { name: 'THE FUEL STORE', floor: 'm', foes: ['radioguard', 'armedcop', 'taser'], gate: 'levers', levers: { order: [0, 2, 1], plaque: 'bl_mpplaque' }, props: [['barrel', 4, 2.6], ['barrel', 6, 2.6], ['barrel', 19, 2.6], ['barrel', 21, 2.6]] },
      { name: 'THE DEPUTY CHIEF\'S BAY', floor: 'k', props: [['copcar', 5, 3], ['deskexec', 20, 2.6]] },
    ],
    boss: ['hollis', 12.5, 6.4], reward: ['heartc', 4, 11], secs: 1000,
    done: g => !!(g.st.flags.bl_motorpool_boss && g.st.flags.relay_bl_motorpool && g.st.clues.bl_listoflists),
    kit: { map: 'precinct', at: 'bl_mpdoor', st: { items: { bat: true, flashlight: true, hat: true, camera: true }, flags: { day: true, rescued: true, [REV]: true, bl_proxy: true, bl_told: true, hum_lead: true, bl_hollis: true }, clues: { bl_redphone: true }, maxHp: 14, weapon: 'bat' } } });
  read('bl_mpplaque', 'plaque', 'THE FUEL STORE', ['"PUMPS ARE PRIMED LEFT, THEN RIGHT, THEN THE MIDDLE. THE MIDDLE PUMP IS THE DEPUTY CHIEF\'S. NOBODY TOUCHES THE DEPUTY CHIEF\'S FIRST."', '(The pump levers, from the left: left, middle, right.)']);

  // =================================================================== 5. THE LADDER (the main story from the reveal to the top)
  const RUNGLINES = [
    [{ flag: 'rung_city', not: 'dl_city' }, 'dl_city', ['The State House. The Governor. I have interviewed that man four times and every time he said "I will have to check" and never said who with.', 'The list comes from his office "on behalf of the Creditor". Officials do not owe money to nobody. Go and find out who he owes. Get a press pass: they let anybody into the gallery with a press pass.']],
    [{ flag: 'rung_agency', not: 'dl_agency' }, 'dl_agency', ['So the officials are in hock to somebody called the Creditor. And when somebody owes, somebody collects. Somebody keeps everybody frightened enough to pay.', 'There is an office for that. They do not have a sign. The Countdown videos, the Big Ear van on Main Street: same desk. Find the Handler.']],
    [{ flag: 'rung_scales', not: 'dl_scales' }, 'dl_scales', ['The masks for the Countdown and the faces on the chiefs come out of the same drawer. And the drawer is filled from the harbour.', 'Warehouse 9. That is where the suits are made. Human suits. I am going to say that sentence on air one day and nobody is going to laugh.']],
    [{ flag: 'rung_family', not: 'dl_family' }, 'dl_family', ['An empire under the harbour, and it is a timeshare. Somebody sold them that. Somebody sells everybody everything in this city.', 'The Coldbloods. The family. They are married into every department since 1583. The face trade, the reunion, the Long Table, the tower with their name on it. Go and meet the family.']],
    [{ flag: 'rung_top', not: 'dl_top' }, 'dl_top', ['Even the family has a boss. "Upstairs." Signs with an eye. Keeps a chair with your name on it.', 'Upstairs is the top of the WAVE 9 tower. Pull enough of the HUM out of the city and it will have to let you up.']],
  ];
  D.scripts.danahome.unshift(...RUNGLINES.map(([c, f, say]) => ({ if: c, who: DANA, say, do: { set: f } })));
  QUEST('motorpool', 'THE MOTOR POOL', { flag: 'bl_hollis' }, [
    ['Meet Hollis in the motor pool, alone.', { flag: 'bl_motorpool_in' }, 'The ramp down to the motor pool, on the precinct street, past Command House. Dana says it is a trap. Dana is right.'],
    ['Find the list of lists.', { clue: 'bl_listoflists' }, 'The impound, part of the way in. Men in grey raincoats are waiting by it.'],
    ['Get out of the motor pool.', { flag: 'bl_motorpool_boss' }, 'The Deputy Chief\'s bay, at the far end.'],
    ['Pin it on your board: THE LIST STARTS AT THE STATE HOUSE.', { hyp: 'h_bl_trap' }, 'Your evidence board at home: the list of lists and the red phone log.'],
    ['Pull the HUM relay hidden here.', { flag: 'relay_bl_motorpool' }, 'A humming box, in the Deputy Chief\'s bay.'],
  ]);
  QUEST('ladder', 'UP THE LADDER', { flag: REV }, [
    ['Walk into Hollis\'s trap, and find where the list starts.', { hyp: 'h_bl_trap' }, 'THE MOTOR POOL: the ramp on the precinct street, past Command House.'],
    ['Find out who the government answers to.', { hyp: 'h_committee' }, 'The State House (THE SESSION AFTER THE SESSION). A press pass gets you into the gallery.'],
    ['Find out who keeps the city frightened.', { hyp: 'h_handler' }, 'The Countdown and the Big Ear (the Agency\'s desk). Dana will tell you where.'],
    ['Find out where the faces come from.', { hyp: 'h_draco' }, 'Warehouse 9 at the harbour, and what is under it.'],
    ['Find out who the family answers to.', { hyp: 'h_spire3' }, 'The Coldbloods: Coldblood Tower, the tallest building in the city.'],
    ['Silence the HUM at the top of the tower.', { flag: 'tower_boss' }, 'The WAVE 9 tower, with twelve relay cores. THE HUM NETWORK.'],
  ]);
  if (D.feed) D.feed.push(
    { a: 'city', t: 'Your Police remind residents that the Maple Court intruder is AGITATED and should not be approached. If you feel agitated yourself, please report to your nearest officer.', req: { flag: 'bl_wanted' } },
    { a: 'city', t: 'Roll call at the Central Precinct was cancelled tonight "for maintenance". Officers were sent home without a list. Several reported feeling "unusually unafraid".', req: { flag: 'rollcall_boss' } },
    { a: 'gordo', t: 'a cop on elm block took his helmet off tonight and just stood there in the rain. i asked if he was ok. he said "i dont know who im supposed to be scared of"', req: { flag: REV } },
  );
  D.asks.push({ when: { flag: 'bl_proxy' }, q: 'Who is on the other end of the red phone?', ans: { hyp: 'h_bl_reveal' } }, { when: { flag: REV }, q: 'Hollis signs everything in blue biro. Is Hollis still a person?', ans: null });
})(typeof window !== 'undefined' ? window : globalThis);
