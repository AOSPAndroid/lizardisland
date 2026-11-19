// ============================================================================
// THE RABBIT HOLE: the heat. The more you find, the more the phone rings.
//   - story calls: people you have met ring when something you found reaches them (keyed to theories and places).
//   - the elite ring too. Each of the nine at the top calls once, when you have beaten somebody who answers to them
//     (cond `beat`, from the WEB in bosstalk.js). They tell you to stop. Answered or missed, every one counts (ids w_*).
//   - after two of them have rung (cond `heat`), they hire the Salt Family. game.js `hits()`: out on a street, a car
//     pulls up and a squad of the family's men come for you. The first squad leaves a MOORING TAG behind.
//   - the tag gets you onto the launch at the Salt & Sons jetty, out to the family's ship, THE MOTHER SALT, where
//     Mother Salt takes the calls and writes every favour in her book. Sink her and the cars stop coming. The calls don't.
// Every person, family, company and office here is invented; nothing stands in for a real one.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, A = D.maps.avalon, T = D.bossTalk || {};
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const read = (id, style, title, text) => { D.reads[id] = { style, title, pages: [].concat(text) }; };
  const call = (id, from, req, lines, o) => Object.assign({ id, from, req: req || null, lines }, o || {});
  const txt = (id, from, req, t) => ({ id, from, req: req || null, t });
  const face = (who, shape) => { if (D.portraits && !(who in D.portraits)) D.portraits[who] = shape; };

  // ------------------------------------------------------------------ the phone rings as the story reaches people
  face('OLD WREN', 'birder'); face('THE NIGHT NURSE', 'curator'); face('RENA', 'farmer'); face('LOU', 'janitor'); face('A CLERK AT THE STATEHOUSE', 'clerk');
  face('THE NIGHT LINE', null); face('THE OPERATOR', null); face('THE WEATHER LINE', null); face('SALT & SONS', 'mobster'); face('A DECKHAND', 'sailor'); face('MOTHER SALT', 'granny');
  D.calls.push(
    call('c_benny2', 'BENNY', { hyp: 'h_suits' }, ['Benny. Kwik Stop. The suits came in at 3:33 again.', 'Eleven of them. Same sandwich each. They didn\'t eat it. They held it, like a phone, and listened to it.', 'I\'m keeping the receipts. All of them. In the freezer, behind the ice. Nobody looks behind the ice.']),
    call('c_mum3', 'MUM', { hyp: 'h_owner' }, ['Love? Your father\'s stopped humming.', 'Thirty years he\'s hummed in that garden, the same three notes. Today he stopped, mid-note, and looked at the fence for an hour.', 'Then he asked me what year it was. Then he asked about you. Properly. What did you do?']),
    call('c_wrong2', 'A WRONG NUMBER', { hyp: 'h_lizards' }, ['Is that pest control? There\'s a man in a suit lying on my patio.', '@YOU: Is he all right?', '@A WRONG NUMBER: He\'s sunning himself. Since Tuesday. He hasn\'t blinked. When the cloud comes over he goes very slow.', '@A WRONG NUMBER: ...You\'re not pest control, are you. Nobody is ever pest control.']),
    call('c_radio', 'THE NIGHT LINE', { hyp: 'h_clouds' }, ['"You\'re live on the Night Line! Our next caller says you know why the clouds have logos on them."', '"So go on, tell the people at home: what is the sky selling?"', '(Dead air. A door opens in the studio. Somebody very calm says "that will do".)', '"...And now, some music."']),
    call('c_nurse', 'THE NIGHT NURSE', { hyp: 'h_annex' }, ['It\'s the night shift. I\'m in the linen room, so keep your voice down.', 'Forty-one beds. I\'ve changed those sheets for twenty years. Nobody ever sleeps in them. They lie on top, perfectly still, and the sheets are always warm.', 'You found out why. Now somebody upstairs keeps asking me who you are. I said I\'d never heard of you. I said it twice. That was one time too many.']),
    call('c_list', 'UNKNOWN NUMBER', { hyp: 'h_lullaby' }, ['(A flat voice is reading out a list of names, one every two seconds.)', '(The ninth name is yours. After it, a date: next Monday. After the date, one word: PENDING.)', '(Click.)']),
    call('c_clerk', 'A CLERK AT THE STATEHOUSE', { hyp: 'h_state' }, ['You don\'t know me. I take the minutes for the second session. The one downstairs.', 'Last night, under Any Other Business, somebody said your name. Nobody voted. Nobody ever needs to.', 'Then the Speaker asked for the number of a family "on the harbour". I wrote it down. I am not supposed to write anything down. Goodbye.']),
    call('c_operator', 'THE OPERATOR', { hyp: 'h_holloway' }, ['(An old exchange. Switches clacking.) "Trunk call from Greymoor for you. Greymoor, 1952. Connecting."', '(Water. Under the water, a waltz.)', '(A woman, very close:) "Tell the Lady we have stopped dancing. Tell her we are not paying any more."', '"Caller has cleared."']),
    call('c_rena', 'RENA', { hyp: 'h_glow' }, ['It\'s Rena. From the trailers. Jonah came home. He\'s on the step shaking, but he came home.', 'Somebody\'s been asking about you round here. Not the Pharm lot. Men in good coats. Older money.', 'They asked which way you walk home. Nobody told them. Nobody here tells anybody anything. That\'s the one thing we\'ve got.']),
    call('c_forecast', 'THE WEATHER LINE', { hyp: 'h_tower' }, ['"This is the Weather Tower\'s recorded forecast for the caller."', '"Tomorrow: overcast, with a ninety percent chance of you giving up. Saturday: still overcast. Sunday: you have given up."', '"The sky is fine. Please stop looking at it. This forecast is an order."']),
    call('c_lou', 'LOU', { flag: 'midsewers_in' }, ['Lou, from under Midtown. I borrowed a phone off a suit. He didn\'t notice. They never do.', 'Three new people came down the ladder this week. Said they\'d heard it was allowed to stop. Said they heard it from somebody who asks questions.', 'If that was you, thanks. If it wasn\'t, keep asking. It\'s catching.']),
    call('c_wren', 'OLD WREN', { hyp: 'h_salt' }, ['Pigeon post\'s too slow for this. I\'m in a phone box.', 'The fish market lot are on a retainer, you knew that. But did you know they keep a book? Every favour, every name, every Thursday.', 'Mother keeps it. And Mother is not a figure of speech. She\'s ninety and she\'s never once come ashore.']),
  );
  D.texts.push(
    txt('t_rena', 'RENA', { hyp: 'h_glow' }, 'the drop in has run out of kits again. the van that brings them got stopped. the van that brings GLOW never gets stopped'),
    txt('t_nurse', 'NIGHT SHIFT', { hyp: 'h_annex' }, 'they changed the lock on the linen room. i still have the old key. the old key still works. that is how you know nobody upstairs ever goes in'),
  );

  // ------------------------------------------------------------------ the people at the top tell you to stop
  // each one rings when you have put down somebody who answers to them (the WEB's `up`)
  const subsOf = e => Object.keys(T).filter(k => (T[k].up || []).includes(e));
  const ELITE_CALLS = {
    board: ['This is the Board. All five chairs are on the line. One of us is taking the minutes.', 'You have been walking through our departments switching things off. We would like that to stop.', 'This is not a threat. The Board does not make threats. The Board makes arrangements.', '@YOU: What kind of arrangements?', '@THE BOARD: The minutes will show that the call ended here.'],
    cfo: ['Chief Cold Officer. I will be brief: you are expensive.', 'Every relay you pull costs us a quarter. Every manager you frighten costs us a year. I have run the numbers on you.', 'It is cheaper to have you followed than to have you stopped. So you will be followed.', '(Behind the voice, an adding machine runs for a long time, then rings.)'],
    eldest: ['(A very old voice, very slow, as if it has to remember how a telephone works.)', 'Child. We were old when the harbour was a beach. We will be old when it is a beach again.', 'Stop now and we will forget your name. We are very good at forgetting. Ask the village under the marsh.', 'Do not make us remember you.'],
    matriarch: ['Darling. It\'s the Matriarch. Don\'t hang up, it\'s so rude.', 'You have been bothering my relations. The Empress cried. She never cries, it ruins the scales.', 'I have asked some old friends at the harbour to keep you company in the evenings. They are wonderful company. Everybody says so, afterwards.'],
    governor: ['This is the Governor. This call is not taking place.', 'My office has had a number of complaints about a private citizen who asks too many questions. All of the complaints are from me.', 'There are agencies for this sort of thing. I have rung one. It is not an agency. It is a family.', '@YOU: Is that a threat?', '@THE GOVERNOR: It is a courtesy. The threat is on its way.'],
    speaker: ['Order. Order. This is the Speaker of the second session.', 'The Committee has added you to the agenda under Any Other Business. That is where we put the things that are about to stop.', 'There will be no vote. There never is. The motion has been carried by a family we keep on retainer.', 'This session is adjourned.'],
    teller: ['Good evening. The Long Bank. The Teller speaking.', 'A courtesy call about a new account. Yours. Several of our clients have asked for you to be "discouraged".', 'The Bank has advanced the fee to the people who do the discouraging. The Bank always advances the fee.', 'Your balance has not moved. Good evening.'],
    lullaby: ['hello. this is not L. L is my telephone voice. this is the rest of me.', 'you are on a list now. not monday\'s list. a new one. it is for tiring people out. i made it for you.', 'the people above me have rung a family. i gave the family your bus times. i am sorry. that is not true. i am not anything.'],
    host: ['The Host, from the Long Table at Glassmoor. There is an empty chair here with your name on the card.', 'Everybody sits down in the end. Most people sit down by themselves. Some people are brought.', 'I have asked the Salts to bring you. They are marvellous with guests. They even have their own boat.'],
  };
  for (const [e, lines] of Object.entries(ELITE_CALLS)) {
    const subs = subsOf(e); if (!subs.length || !C.foes[e]) continue;
    D.calls.push(call('w_' + e, C.foes[e].name, { beat: subs }, lines));
  }
  // once two of them have rung, the family is hired (game.js hits() starts sending cars)
  D.calls.push(
    call('m_salt', 'SALT & SONS', { heat: 2 }, ['Salt and Sons, fresh fish. This is a courtesy call.', 'We had some calls about you this week, kid. Important people. More calls than we got about the dock strike.', 'Nothing personal. We\'re a service, and we were asked. Somebody will be along. Tonight, maybe. Maybe at lunch. Look for a black car.', '@YOU: And if I stop?', '@SALT & SONS: Then you stop, and we send flowers instead. Mother likes flowers.']),
    call('m_ship', 'DANA VOX', { flag: 'mob_seen' }, ['It\'s Dana. I heard what happened on your street. Are you hurt? Don\'t answer that. They listen.', 'That tag you picked up. MOTHER SALT, BERTH 0. There is no berth zero. It\'s a ship, out past the breakwater, and it never comes in.', 'The family runs everything from it. Mother Salt takes the calls herself. A launch goes out from the Salt & Sons jetty, under the fish market. Show them the tag.']),
    call('m_after', 'THE TELLER', { flag: 'saltship_boss' }, ['Good evening. The Long Bank. A courtesy call.', 'Our clients have been told that the Salt family is no longer in a position to provide its services. A shame. They were very neat.', 'We have other families. Everybody has a family. Your balance has not moved. Good evening.']),
  );
  D.texts.push(
    txt('t_board', 'THE BOARD', { heat: 1 }, 'Minutes. Item 4: the curious one. Item 5: lunch. Item 4 has been moved to the end of the agenda, which is where things end.'),
    txt('t_salt', 'SALT & SONS', { flag: 'mob_seen' }, 'nothing personal. FRESH FISH FRIDAYS. ask for mother'),
    txt('t_bank', 'THE LONG BANK', { heat: 4 }, 'New standing order. Payee: SALT & SONS. Frequency: until further notice. Reference: YOU.'),
  );
  // what the family's men say when they get out of the car
  D.text.hitman = ['The family sends its regards.', 'Nothing personal. We were asked.', 'You ask a lot of questions for somebody so easy to find.', 'Mother says you look thin.', 'Seven phone calls. About you. You should be flattered.', 'Get in the car. Or don\'t. Either way you\'re coming.'];

  // ------------------------------------------------------------------ THE MOTHER SALT: the family's ship, past the breakwater
  Object.assign(D.items, {
    mooringtag: { name: 'A MOORING TAG', desc: 'Dropped by the men from the black car. Brass, on a ring: "MOTHER SALT - BERTH 0 - FAMILY ONLY". The launch at the Salt & Sons jetty takes anybody who shows it.', onGet: { clue: 'hit_order' } },
  });
  const brawl = o => Object.assign({ ai: 'brawler', r: 2.3, speed: 28, sight: 80, reach: 9, windup: 0.42, lunge: 94, lungeT: 0.19, dmg: 1, recover: 0.55, cd: [0.35, 0.9], weight: 1.1, coins: [3, 6] }, o);
  Object.assign(C.foes, {
    mothersalt: { boss: true, sight: 99, dmg: 1, coins: [0, 0], name: 'MOTHER SALT', ai: 'shooter', hp: 30, r: 3.2, speed: 20, near: 26, far: 48, windup: 0.6, dart: 100, dartR: 1.3, cd: [0.8, 1.4], range: 70, reach: 9, weight: 3,
      summon: { type: 'mobster', n: 3 }, enrage: { at: 0.3, cd: [0.5, 0.9] }, shape: 'granny' },
    deckhand: brawl({ name: 'A DECKHAND', hp: 4, speed: 30, shape: 'sailor' }),
  });
  const kit = (map, at, items, flags) => ({ map, at, st: { items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 16, weapon: 'bat' } });
  D.buildLevel({ id: 'saltship', name: 'THE MOTHER SALT', place: 'THE MOTHER SALT (PAST THE BREAKWATER)', theme: 'ship', dark: 0.55, lightCol: '#ffd9a0', wallH: 11, music: 'tense',
    scatter: [['fishcrate', 1], ['barrel', 1]],
    entry: { map: 'avalon', at: 'saltlaunch', walk: false, kind: 'launch', label: 'TAKE THE LAUNCH', x: 107, y: 85, sx: 107.5, sy: 83.4, sdir: 'up', needs: { item: 'mooringtag' }, deny: 'sl_deny',
      paint: [['b', 107, 81, 108, 85]], objs: [P('rowboat', 107.8, 86.4), P('sign', 110.5, 79.4, { read: 'sl_sign' })] },   // a boat tied up at the end of the jetty (kind 'launch' draws no hatch)
    rooms: [
      { name: 'THE GANGWAY', floor: 'b', gate: 'open', npc: ['ss_deck', 'sailor', 6.5, 2.2], props: [['barrel', 2, 1.6], ['fishcrate', 11.5, 6.8]], walls: [['notice', 10, { read: 'ss_rules' }]] },
      { name: 'THE GALLEY', floor: 'w', foes: ['mobster', 'mobster', 'deckhand'], gate: 'clear', chest: ['knife', 11.4, 2.0], props: [['oven', 2.4, 1.6, { read: 'ss_oven' }], ['table2', 7, 4.6], ['barrel', 12, 6.8]] },
      { name: 'THE CARD ROOM', floor: 'c', foes: ['mobster', 'gunner', 'gunner'], gate: 'key', props: [['pokertable', 7, 4.4, { read: 'ss_cards' }], ['slots', 2, 1.6], ['slots', 12, 1.6]] },
      { name: 'THE HOLD', floor: 'm', dark: 0.75, foes: ['enforcer', 'mobster', 'deckhand'], gate: 'levers', levers: { order: [2, 0, 1], plaque: 'ss_plaque' },
        props: [['fishcrate', 2, 6.8], ['barrel', 12, 6.8, { read: 'ss_drums' }], ['crate', 11, 1.6]] },
      { name: 'THE TELEPHONE ROOM', floor: 'w', foes: ['gunner', 'gunner', 'enforcer'], gate: 'clear',
        props: [['payphone', 3, 1.4, { read: 'ss_phone1' }], ['payphone', 6, 1.4, { read: 'ss_phone2' }], ['payphone', 9, 1.4, { read: 'ss_phone3' }], ['payphone', 12, 1.4]],
        clue: ['desk2', 7, 6.6, 'favour_book', ['A ledger the size of a paving slab. "FAVOURS." Seventy years of them, in one careful hand.', 'The Governor wanted a strike to end. The Board wanted a warehouse to burn. The Host wanted a guest to arrive. Every one paid by the Long Bank, by Thursday.', 'The last six pages are all about you.']] },
      { name: 'THE CAPTAIN\'S CABIN', floor: 'w', chest: ['pistol', 11.4, 6.6], props: [['deskexec', 11, 1.8, { read: 'ss_desk' }], ['safe', 2.4, 1.6]] },
    ],
    boss: ['mothersalt', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], kit: kit('avalon', 'saltlaunch', { mooringtag: true }) });

  D.scripts.ss_deck = [{ who: 'A DECKHAND', say: ['You came on the launch? With the tag? Then you\'re family, or you\'re business. Either way, wipe your feet.',
    'Mother takes the calls herself. Seven phones in the telephone room. When they all ring at once, we know somebody\'s been asking questions.',
    'Don\'t go in the hold without counting the levers. And don\'t eat the sauce. The sauce is for family.'] }];
  read('sl_sign', 'notice', 'SALT & SONS - PRIVATE JETTY', ['LAUNCH TO THE MOTHER SALT. FAMILY AND BUSINESS ONLY. SHOW YOUR TAG. NO TAG, NO BOAT, NO HARD FEELINGS.']);
  D.scripts.sl_deny = [{ say: ['The man at the tiller looks at your hands. "Tag?" You have no tag. He goes back to his newspaper.'] }];
  read('ss_rules', 'notice', 'HOUSE RULES', ['NO GUNS AT DINNER. NO DINNER WITHOUT GUNS. BE NICE TO MOTHER.']);
  read('ss_oven', 'note', 'THE STOVE', ['A pot of sauce that has been simmering since 1961. A ladle on a hook, labelled MOTHER ONLY.']);
  read('ss_cards', 'note', 'THE CARD TABLE', ['The chips are stamped with logos you know: a long bank, a cold tower, a statehouse dome. Nobody here plays for money. They play for favours.']);
  read('ss_plaque', 'plaque', 'A BRASS PLAQUE', ['"THE LAST ONE IN PULLS FIRST. THE FIRST ONE IN PULLS LAST. THE ONE IN THE MIDDLE KEEPS QUIET."']);
  read('ss_drums', 'note', 'A DRUM', ['Stencilled FISH OIL. The seams glow green. Somebody has chalked a destination on the lid: THE FLATS.']);
  read('ss_phone1', 'note', 'A TELEPHONE', ['A brass plate above it: THE GOVERNOR. The receiver is still warm.']);
  read('ss_phone2', 'note', 'A TELEPHONE', ['A brass plate above it: THE BOARD. Five little marks scratched beside it, one for each chair.']);
  read('ss_phone3', 'note', 'A TELEPHONE', ['A brass plate above it: THE LONG BANK. It has no dial. It only rings out.']);
  read('ss_desk', 'note', 'MOTHER\'S DESK', ['Reading glasses, a rosary made of casino chips, and a framed photograph of a much younger Old Man Salt, holding a much bigger fish.']);

  // ------------------------------------------------------------------ evidence, a theory, and what Mother says
  Object.assign(D.clues, {
    hit_order: { kind: 'doc', title: 'THE ORDER IN THE CAR', text: 'A typed slip from the black car: "THE CURIOUS ONE. NOT TO KILL. TO TIRE. UNTIL IT STOPS ASKING." Under it, seven requests, each on different letterhead. Fee advanced by the Long Bank.' },
    favour_book: { kind: 'doc', title: 'MOTHER SALT\'S BOOK OF FAVOURS', text: 'Seventy years of requests from the people at the top, every one done "neat" and paid by the Long Bank. The last six pages are about you.' },
  });
  Object.assign(D.hyps, {
    h_favours: { a: 'hit_order', b: 'favour_book', title: 'THE MOB TAKES REQUESTS', text: 'The Salt family is nobody\'s army. It is a switchboard. The people at the top ring the ship, Mother Salt writes the favour in her book, and the Long Bank pays. Seven of them asked for you in one week.' },
  });
  if (D.asks) D.asks.push({ when: { hyp: 'h_favours' }, q: 'Mother Salt kept the book for seventy years. Who is keeping it now?', ans: null },
    { when: { flag: 'saltship_boss' }, q: 'The Teller says there are other families. Who answers the seven phones tonight?', ans: null });
  T.mothersalt = { meet: ['Sit. Eat something. You look thin. Everybody who comes aboard looks thin.', 'Seven phones rang about you this week. Seven. Do you know how long it is since anybody frightened seven people?'],
    crack: 'You broke my good plate!',
    down: ['Enough. Enough. Help an old woman up.', 'We are not wicked. We are a service. They ring, I write it in the book, the boys do it neat, the Long Bank pays by Thursday.', 'You want to know who wants you tired? Read the book, darling. All of them. Every single one.'],
    gist: 'Mother Salt runs the harbour mob from a ship: the people at the top ring in favours, and the Long Bank pays.', mini: false,
    group: 'street', up: ['teller', 'handler'], tie: 'The calls come in on seven phones. The money comes from the Long Bank. The Handler checks that we did it neat.', bye: null };
  if (D.feed) D.feed.push(
    { a: 'gordo', t: 'black car outside the kwik stop again. four men in good coats eating ice lollies very slowly and looking at the door', req: { heat: 2 } },
    { a: 'city', t: 'HARBOUR NOTICE: the vessel MOTHER SALT remains at anchor beyond the breakwater for essential maintenance, as it has since 1961.', req: { flag: 'mob_seen' } },
    { a: 'hush', t: 'they do not send the police for people like us. they send a family. the family sends flowers after. ask anyone on the harbour', req: { heat: 3 } },
  );
  D.areaSub = Object.assign(D.areaSub || {}, { saltship: 'NO GUNS AT DINNER. NO DINNER WITHOUT GUNS.' });
})(typeof window !== 'undefined' ? window : globalThis);
