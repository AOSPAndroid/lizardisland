// ============================================================================
// THE RABBIT HOLE: TRANSFERRED. Where "TRANSFERRED: CONTINUITY" goes. A chapter of the main story, after the Hush.
//   Margit, Saul and Agnes came home from the Hush. The doctor (Amos Field, one of the three authors of the report that
//   said DO NOT DEPLOY) did not: his wristband said TRANSFERRED: CONTINUITY, like the hundreds in the custody drain under
//   the precinct and the harbour clerk who vanished from the count.
//   What is true: a transferred person is RE-FILED. Under the Office of Continuity (the grey door on Central Avenue that
//   edits the past), they are given a new name, settled in a chair with the HUM and the porridge, and put to work at a
//   desk correcting the record. Including their own. The proofreaders upstairs were all once people who noticed.
//   The way in: the governor of the Hush (who signs whatever the machine prints, and since the machine went down has
//   been signing blank paper to keep his hand in) wears the transfer stamp on a chain. Lift it, stamp a docket with your
//   own name, and the lift under the Office of Continuity takes you down as a transfer.
//   RE-FILING (tr_refile): a built level. The benches, the naming room, the quiet chairs, the proof room (the doctor is
//   there, proofreading his own report), the originals, and THE RECEIVER. Give the doctor back his name: a card in his
//   own handwriting, from his tent in the Witness Corner.
// Loaded after hush.js (prefix tr_). Every person, firm and place here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, CAMP = D.maps.rem_camp, YARD = D.maps.hush_yard;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x, y, dir });
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const read = (id, style, title, pages) => { D.reads[id] = { style, title, pages: [].concat(pages) }; };
  const who = (name, ch) => { (D.portraits = D.portraits || {})[name] = ch; return name; };
  const QUEST = (id, title, req, steps, side) => D.quests.push({ id, title, side: !!side, req, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const FREED = { flag: 'hu_freed' }, HOME = { flag: 'tr_freed' };

  // ------------------------------------------------------------------ what you carry, and what you find out
  Object.assign(D.items, {
    trdocket: { name: 'A TRANSFER DOCKET', desc: '"TRANSFERRED: CONTINUITY. DESTINATION: RE-FILING." Stamped by the governor of the Hush, with your own name written in. The lift under the Office of Continuity will take you down as a transfer.' },
    fieldcard: { name: 'THE DOCTOR\'S NAME CARD', desc: 'A card from the doctor\'s tent, in his own careful hand: "AMOS FIELD. I WROTE: DO NOT DEPLOY. IF YOU ARE READING THIS AND YOU ARE ME, REMEMBER THAT."' },
  });
  Object.assign(D.clues, {
    tr_ledger: { kind: 'doc', title: 'THE TRANSFER LEDGER', text: 'The Hush, governor\'s copy: "FIELD, A. TRANSFERRED: CONTINUITY. DESTINATION: RE-FILING (OFFICE OF CONTINUITY, LOWER FLOOR). REASON: NOTICED." Above him, two more names with the same reason: the other two authors of his report.', img: 'stub' },
    tr_names: { kind: 'doc', title: 'THE NAMING BOOK', text: 'A ledger with two columns, OLD and NEW. "FIELD, AMOS: GREY, A. (PROOFS)." "QUAY, MAVIS: GREY, M. (PROOFS)." "MARR, E.: GREY, E. (PROOFS)." Every new name is Grey. Every job is proofs. A stamp at the foot of each page: NOTHING HAS CHANGED.', img: 'notes' },
    tr_proofs: { kind: 'doc', title: 'THE DOCTOR\'S PROOFS', text: 'The proof on the doctor\'s desk is his own report. The words DO NOT DEPLOY are circled in red, and in the margin, in a hand that is his and does not know it: "DELETE. NEVER WRITTEN." He has done eleven copies today.', img: 'photo' },
  });
  Object.assign(D.hyps, {
    h_tr_refiled: { a: 'tr_names', b: 'tr_proofs', title: 'TRANSFERRED MEANS RE-FILED', text: 'A person who noticed is not killed and not released. They are given a new name, settled in a chair, and put at a desk to correct the record, their own first. The Office of Continuity is staffed by the people it erased.', do: { obs: 5 } },
    x_tr_drain: { a: 'tr_ledger', b: 'drain_tags', title: 'ONE DRAIN, ONE DESK', text: 'The wristbands in the custody drain, the Hush\'s transfer ledger, the harbour clerk who was "thanked for her service": every TRANSFERRED: CONTINUITY ends at the same lift, under the same grey door on Central Avenue.', do: { obs: 3 } },
    x_tr_noticed: { a: 'tr_proofs', b: 'edit_log', title: 'THE ONES WHO NOTICED DO THE EDITING', text: 'The edit log keeps a list of everybody who noticed a change. Downstairs, everybody on the list ends up at a desk making the changes. The past is corrected by the only people who remembered it.', do: { obs: 3 } },
  });

  // =================================================================== the camp: Agnes knows the form; the doctor's tent; the doctor, home
  const AGNES = 'AGNES TULLY, EX-CLERK', JUNO = 'JUNO, WHO RUNS MESSAGES', FIELD = 'DR. AMOS FIELD';
  D.scripts.rem_agnes.unshift({ if: { flag: 'hu_freed', not: 'tr_agnes' }, who: AGNES, say: ['The doctor. Yes. I saw his wristband when they took him out of the line: TRANSFERRED: CONTINUITY.', 'I filed that form for forty years, dear. It is signed by whoever has the prisoner, and the copy goes in his ledger. At the Hush, that is the governor. He sits in the visits block now nobody visits.',
    'Read his ledger. It will say where. It always says where. Nobody ever reads it, so they never bother to lie in it.'], do: { set: 'tr_agnes' } });
  const fieldObj = CAMP.objs.find(o => o.id === 'rem_field'); if (fieldObj) fieldObj.if = { any: [{ not: 'rem_swept' }, HOME] };
  D.scripts.rem_field.unshift({ if: HOME, who: FIELD, say: ['I knew my name was Grey. I knew it the way you know your own hand. And then you put a card in front of me in my own writing, and it was wrong, and I could not stop reading it.', 'The other two were at the desks either side of me. I showed them the card. They looked at it very kindly and said: what report?', 'I am going to keep their tents up. I am going to keep them up for as long as it takes.'] });
  D.scripts.rem_juno.unshift({ if: { flag: 'tr_freed', not: 'met_rem_field2' }, who: JUNO, say: ['The doctor came back! On the night bus, on his own, with a card in his hand he keeps reading.', 'He is in the Corner. He says thank you. He says it about every five minutes, to nobody, like he is practising.'], do: { set: 'met_rem_field2' } });
  CAMP.objs.push(P('crate', 58, 20.2, { id: 'rem_fieldtent', act: 'rem_fieldtent', label: 'LOOK' }));
  D.scripts.rem_fieldtent = [
    { if: { item: 'fieldcard' }, say: ['The doctor\'s things, kept in a crate by his tent. Two more name cards, for the other two authors, in his writing. You leave those.'] },
    { if: { clue: 'tr_ledger' }, say: ['The doctor\'s crate, by the tent he kept up for the other two. A tin mug, a pencil, and three cards, each with a name in his careful hand.', 'His own says: "AMOS FIELD. I WROTE: DO NOT DEPLOY. IF YOU ARE READING THIS AND YOU ARE ME, REMEMBER THAT."', 'He wrote it for himself, in case. You take it.'], do: { give: 'fieldcard' } },
    { say: ['A crate by the doctor\'s tent: a tin mug, a pencil, and some cards with names on them. It is not yours to go through.'] },
  ];

  // =================================================================== the governor of the Hush, in the visits block
  YARD.paint.push(['D', 56, 42, 56, 42]);
  YARD.objs.push(X('hu_govin', 56, 42, 'hu_gov', 'door', { needs: FREED, deny: 'hu_gov_deny' }), S('hu_govdoor', 56.5, 43.6, 'down'));
  D.scripts.hu_gov_deny = [{ say: ['VISITS (SUSPENDED). The door is locked, and somebody has painted over the bell.'] }];
  const GOV = who('THE GOVERNOR', 'gent');
  D.maps.hu_gov = { name: 'THE GOVERNOR\'S OFFICE', size: [18, 12], theme: 'bureau', wallH: 9, dark: 0.45, music: 'tense',
    paint: [['fill', '#'], ['c', 2, 2, 15, 9], ['c', 10, 10, 11, 11]],
    objs: [S('door', 10.5, 9.3, 'up'), X('out', 10, 11, 'hush_yard', 'hu_govdoor', { tw: 2 }), Z('hu_govz', 0, 0, 17, 11, { set: 'hu_gov_in', area: 'THE GOVERNOR\'S OFFICE' }), L(9, 5, 50, '#ffe0b0'),
      N('hu_governor', 'gent', 8, 4.6), P('deskexec', 8, 3.2, { read: 'hu_govdesk' }), P('cabinet', 3, 2.6, { id: 'hu_ledger', act: 'hu_ledger', label: 'READ' }), P('bookshelf', 14, 2.6), P('plant', 14.6, 8.4), P('copier', 3, 8.4, { read: 'hu_printer' })] };
  read('hu_govdesk', 'note', 'THE GOVERNOR\'S DESK', ['A blotter, a fountain pen, and a stack of blank paper with his signature on every sheet. A note to himself: "KEEP THE HAND IN."']);
  read('hu_printer', 'note', 'THE PRINTER', ['The printer the Panopticon used to send him things to sign. Its light blinks orange: NO INSTRUCTIONS. It has blinked orange since the night the doors opened.']);
  D.scripts.hu_governor = [
    { if: { item: 'trdocket' }, who: GOV, say: ['(He reaches for his stamp to stamp something, anything, and pats his waistcoat, and finds his tea is very slightly inky.)', 'Is it... is it you who sends the instructions now? No? Then who does?'] },
    { if: { flag: 'tr_agnes' }, say: ['The governor of the Hush, at his desk, signing a blank sheet of paper with great care and adding it to a pile of blank sheets he has already signed.', 'On a chain across his waistcoat, where a watch would go: the transfer stamp.'], ui: 'pocket', pick: { hard: 2, title: 'LIFT THE STAMP',
      say: ['The chain gives. The stamp is brass and heavy and still wet. You take a blank docket from his tray, stamp it TRANSFERRED: CONTINUITY, and write your own name in the space.', 'You drop the stamp in his tea. He does not notice. He has never once had to notice anything.'], do: { give: 'trdocket' },
      fail: { say: ['He looks up. "Have you got something for me to sign?" You do not. He looks so disappointed that you nearly find him something.'] } } },
    { who: GOV, say: ['I am the governor. I govern. ...The machine printed things and I signed them. That was governing. It was a very well-run prison.', 'Since you broke it, nothing has come out of the printer. I sign the paper as it is, blank, to keep my hand in. Somebody will need something signed eventually. They always do.'] },
  ];
  D.scripts.hu_ledger = [
    { if: { clue: 'tr_ledger' }, say: ['The transfer ledger. The doctor\'s line, and the two above it, and a great many more going back years.'] },
    { say: ['The governor\'s cabinet: one drawer, and in it, one book. TRANSFERS. Nobody ever reads it, so nobody ever bothered to lie in it.', '"FIELD, A. TRANSFERRED: CONTINUITY. DESTINATION: RE-FILING (OFFICE OF CONTINUITY, LOWER FLOOR). REASON: NOTICED."', 'Two lines above him, two more names, same reason. The other two authors of his report. They went the spring before.'], do: { clue: 'tr_ledger' } },
  ];

  // =================================================================== RE-FILING (a level, under the Office of Continuity)
  Object.assign(C.foes, {
    receiver: { ai: 'shooter', boss: true, r: 3.4, speed: 22, sight: 99, near: 26, far: 48, windup: 0.6, dart: 100, dartR: 1.3, dmg: 1, cd: [0.8, 1.4], range: 70, reach: 9, weight: 3, enrage: { at: 0.3, cd: [0.5, 0.9] }, coins: [0, 0],
      name: 'THE RECEIVER', hp: 36, summon: { type: 'agent', n: 3 } },
  });
  D.bossTalk = D.bossTalk || {};
  D.bossTalk.receiver = {
    meet: ['Name? ...No, do not tell me. It will not be yours for long.', 'Take a seat on the bench. Everybody waits. Waiting is the first thing we take off you.'],
    crack: 'You cannot be here! You have been received! You are a docket!',
    down: ['Fine. Nobody is killed. That would be a record, and we do not keep that kind of record. They are received. They are given a name. Grey is a good name; it goes with everything.', 'Then a chair, and the hum, and the porridge, and a desk. And the first thing on the desk is always their own file. They correct it themselves. Nobody is more thorough about a person than the person.',
      'Upstairs, the Office edits the city. Down here, we edit the editors. It is very tidy. It is the tidiest thing in New Avalon.'],
    gist: 'Transferred people are not killed: they are re-filed, renamed Grey, settled with the HUM and the porridge, and set to correct the record, their own first.',
    mini: false, group: 'state', up: ['registrar'], tie: 'THE REGISTRAR KEEPS THE NAMES. I KEEP THE PEOPLE WHO USED TO HAVE THEM.', bye: 'Received. Received. Re...',
  };
  D.portraits['THE RECEIVER'] = 'receiver';
  read('tr_benches', 'note', 'THE BENCHES', ['Benches bolted down in rows, like a waiting room for a train that is never announced. Under them, the same paper wristbands as in the drain under the precinct: TRANSFERRED: CONTINUITY.']);
  read('tr_chairs', 'note', 'A QUIET CHAIR', ['A reclining chair with a headrest that hums, a drip on a stand, and a bowl of grey porridge on a tray, still warm. A card on the armrest: "SETTLING: 3 DAYS. ASK THEM THEIR OLD NAME ON DAY 4. IF THEY ANSWER, ANOTHER 3."']);
  read('tr_originals', 'book', 'THE ORIGINALS', ['Shelves of files, each in a grey box, each box labelled with a name that is not Grey. Inside each, the person as they were: a birth certificate, a photograph, a letter they wrote to a newspaper.', 'A sign on the shelf: "ORIGINALS. RETAIN. IN CASE ANYBODY EVER ASKS." Nobody has ever asked.']);
  read('tr_plaque', 'plaque', 'THE PROOF ROOM', ['"PROOFS ARE COLLECTED IN THIS ORDER: THE MIDDLE TRAY, THEN THE LEFT, THEN THE RIGHT. THE RIGHT TRAY IS ALWAYS LAST. THE RIGHT TRAY IS FOR THEMSELVES."', '(The tray levers, from the left: left, middle, right.)']);
  read('tr_liftsign', 'plaque', 'A LIFT', ['A lift door with no buttons beside it. A slot at hand height: "TRANSFER DOCKETS ONLY. YOU WILL BE MET."']);
  D.scripts.tr_lift_deny = [{ say: ['A lift door in the corner of the Office of Continuity, no buttons, a slot at hand height: "TRANSFER DOCKETS ONLY. YOU WILL BE MET."', 'You do not have a docket. The governor of the Hush stamps them.'] }];
  D.scripts.tr_field = [
    { if: { flag: 'tr_freed' }, who: FIELD, say: ['Go. I will take the night bus. I know my stop now. I know my name. Amos. Field. I keep saying it in case.'] },
    { if: { flag: 'tr_refile_boss', item: 'fieldcard' }, say: ['Mr. Grey, at his desk, circling DO NOT DEPLOY on his own report. You put the card down on top of the proof, his own handwriting facing him.', '"AMOS FIELD. I WROTE: DO NOT DEPLOY. IF YOU ARE READING THIS AND YOU ARE ME, REMEMBER THAT."'],
      ui: 'tune', pick: { hard: 2, title: 'HIS OWN HAND', hint: 'Keep the card in front of him. Keep him reading it.', on: 'He is reading it again. And again.',
        say: ['He reads it four times. On the fifth his pen stops. He looks at the proof under the card, at the red circle round DO NOT, and very slowly he crosses out his own correction.', '"Stet," he says. "Let it stand. That is what we say. Let it stand." Then: "My name is Amos." He says it like a man putting his foot on a stair in the dark.'],
        do: { set: ['tr_freed', 'met_tr_field'], take: 'fieldcard', obs: 3 } } },
    { if: { flag: 'tr_refile_boss' }, who: 'MR. GREY', say: ['I am sorry, I am behind. Eleven copies today. ...My name? Grey. It has always been Grey.', '(Something with his old name on it, in his own handwriting, might reach him. Something from his tent.)'], do: { set: 'met_tr_field' } },
    { who: 'MR. GREY', say: ['(A man in a grey cardigan at a desk, circling a word on a page in red, again and again. He does not look up.)', 'Grey. Proofs. I am very busy. The hum is very loud today, is it not? No. It is just right. It is always just right.'], do: { set: 'met_tr_field' } },
  ];
  who('MR. GREY', 'gent');
  D.buildLevel({ id: 'tr_refile', name: 'RE-FILING', place: 'RE-FILING (UNDER THE OFFICE OF CONTINUITY)', theme: 'bureau', dark: 0.55, lightCol: '#dfe6f0', wallH: 11, room: [26, 15], music: 'tense', grow: 3,
    scatter: [['bench', 2], ['cabinet', 1]],
    entry: { map: 'eg_cont', at: 'tr_lift', walk: false, kind: 'stairsdown', label: 'TAKE THE LIFT DOWN', x: 6, y: 3, sx: 7.5, sy: 3, needs: { item: 'trdocket' }, deny: 'tr_lift_deny', objs: [P('plaque2', 6, 0, { wall: true, read: 'tr_liftsign' })] },
    rooms: [
      { name: 'THE BENCHES', floor: 't', foes: ['officer', 'armedcop'], gate: 'clear', props: [['bench', 6, 4, { read: 'tr_benches' }], ['bench', 12.5, 4], ['bench', 19, 4], ['bench', 6, 10], ['bench', 19, 10]] },
      { name: 'THE NAMING ROOM', floor: 'k', foes: ['agent', 'suit', 'officer'], gate: 'key', props: [['deskexec', 12.5, 3], ['cabinet', 4, 2.6], ['cabinet', 21.6, 2.6]],
        clue: ['papers', 12.5, 11.8, 'tr_names', ['The naming book, open on a lectern. Two columns, OLD and NEW. "FIELD, AMOS: GREY, A. (PROOFS)." "QUAY, MAVIS: GREY, M. (PROOFS)."', 'Every name in the NEW column is Grey. At the foot of every page, a rubber stamp: NOTHING HAS CHANGED.']] },
      { name: 'THE QUIET CHAIRS', floor: 'n', foes: ['medidrone', 'agent', 'decon'], gate: 'sensors', props: [['gurney', 5, 3, { read: 'tr_chairs' }], ['dripstand', 6.4, 2.4], ['gurney', 12.5, 3], ['gurney', 20, 3], ['dripstand', 21.4, 2.4]] },
      { name: 'THE PROOF ROOM', floor: 'c', foes: ['suit', 'agent', 'officer'], gate: 'levers', levers: { order: [1, 0, 2], plaque: 'tr_plaque' }, props: [['desk2', 4, 3.4], ['desk2', 8, 3.4], ['desk2', 17, 3.4], ['desk2', 21, 3.4]],
        npc: ['tr_field', 'gent', 12.5, 3.6], clue: ['papers', 12.5, 11.6, 'tr_proofs', ['The proof on Mr. Grey\'s desk, a carbon copy: his own report. DO NOT DEPLOY circled in red. In the margin, in his hand, which does not know it is his: "DELETE. NEVER WRITTEN."', 'Eleven copies in his out-tray today. The desks either side of his have the same report on them.']] },
      { name: 'THE ORIGINALS', floor: 'k', foes: ['agent', 'armedcop', 'officer', 'suit'], gate: 'clear', props: [['bookshelf', 4, 2.6, { read: 'tr_originals' }], ['bookshelf', 8, 2.6], ['bookshelf', 17, 2.6], ['bookshelf', 21, 2.6], ['cabinet', 12.5, 2.6]] },
      { name: 'THE RECEIVER\'S DESK', floor: 'k', props: [['deskexec', 12.5, 2.6], ['cabinet', 4, 2.6], ['cabinet', 21.6, 2.6]] },
    ],
    boss: ['receiver', 12.5, 6.4], reward: ['heartc', 4, 11], secs: 1100,
    done: g => !!(g.st.flags.tr_refile_boss && g.st.flags.relay_tr_refile && g.st.clues.tr_names),
    kit: { map: 'eg_cont', at: 'tr_lift', st: { items: { bat: true, flashlight: true, hat: true, camera: true, eg_contpass: true, trdocket: true, fieldcard: true }, flags: { day: true, rescued: true, hum_lead: true, rem_swept: true, hu_freed: true, tr_agnes: true, hu_gov_in: true, met_eg_pell: true }, clues: { tr_ledger: true }, maxHp: 16, weapon: 'bat' } } });

  // =================================================================== the chapter
  if (D.feed) D.feed.push(
    { a: 'city', t: 'The Office of Continuity has never had a lower floor. Residents who remember a lift are reminded that they do not.', req: { clue: 'tr_ledger' } },
    { a: 'gordo', t: 'there was a man on the night bus reading a card over and over. he said his name to me. i said mine back. it felt like a lot', req: HOME },
  );
  D.asks.push({ when: HOME, q: 'The other two authors said "what report?" Is there a way back for someone who does not want one?', ans: null });
  QUEST('transferred', 'TRANSFERRED', FREED, [
    ['Ask Agnes where "transferred" goes.', { flag: 'tr_agnes' }, 'Under the flyover, in the Witness Corner. She filed the form for forty years.'],
    ['Get into the governor\'s office at the Hush.', { flag: 'hu_gov_in' }, 'The Hush: the visits block, east side of the yard. Rennie\'s van still goes.'],
    ['Read the transfer ledger.', { clue: 'tr_ledger' }, 'The governor\'s cabinet.'],
    ['Lift the governor\'s transfer stamp.', { item: 'trdocket' }, 'He wears it on a chain across his waistcoat, where a watch would go.'],
    ['Find something with the doctor\'s real name on it, in his own hand.', { item: 'fieldcard' }, 'The doctor\'s crate, by his tent in the Witness Corner, under the flyover.'],
    ['Go down to Re-filing, as a transfer.', { flag: 'tr_refile_in' }, 'The lift in the top room of the Office of Continuity (the grey door on Central Avenue; the foreman outside has a pass). The docket works the lift. Mind the proofreaders on the way through.'],
    ['Find out what they do with a name.', { clue: 'tr_names' }, 'The naming room.'],
    ['Find the doctor.', { flag: 'met_tr_field' }, 'The proof room. He will not know his own name.'],
    ['Stop the Receiver.', { flag: 'tr_refile_boss' }, 'At the bottom of Re-filing. He throws stamps and calls his agents: keep moving, and hit him when he stops to aim.'],
    ['Give the doctor back his name.', { flag: 'tr_freed' }, 'The proof room. His own card, in his own hand.'],
    ['Pin it on your board: TRANSFERRED MEANS RE-FILED.', { hyp: 'h_tr_refiled' }, 'Your evidence board at home: the naming book and the doctor\'s proofs.'],
    ['Pull the HUM relay hidden here.', { flag: 'relay_tr_refile' }, 'A humming box, in the last room of Re-filing.'],
    ['Go back under the flyover.', { flag: 'met_rem_field2' }, 'Juno, by the way in, will tell you who came home.'],
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
