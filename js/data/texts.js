// ============================================================================
// THE RABBIT HOLE: texts. Your phone gets texts the way it gets calls: a banner drops down from the top of the screen
// (main.js smsStep), tap it to read. Three kinds, all in D.texts:
//   - story texts (req): arrive when what they are about has happened.
//   - `pool` texts: arrive now and then, at random, every few minutes, once their req is met (unknown numbers telling
//     you to stop, friends asking about nothing in particular, the carrier, wrong numbers).
//   - `friend` texts: only once that friend is on DEAD DROP (you have talked to them), and never once they are dead.
//   - `reply` texts: two buttons in MESSAGES. Your answer is kept (st.treply) and the text with `after: [id, answer]`
//     arrives a little later, as a reply.
// Every sender here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA;
  const T = (id, from, req, t, o) => D.texts.push(Object.assign({ id, from, req: req || null, t }, o || {}));
  const pool = (id, from, req, t, o) => T(id, from, req, t, Object.assign({ pool: true }, o || {}));
  // a text you answer: each answer may bring a reply text after it, and may change things (do), or both: 'text' or { t, do }
  const ask = (id, from, req, t, answers, o) => {
    const replyDo = {}; T(id, from, req, t, Object.assign({ reply: Object.keys(answers), replyDo }, o || {}));
    for (const [a, back] of Object.entries(answers)) { const B = typeof back === 'string' ? { t: back } : back; if (B.do) replyDo[a] = B.do; if (B.t) T(id + '_' + a.toLowerCase().replace(/[^a-z0-9]/g, ''), B.from || from, null, B.t, { after: [id, a] }); }
  };
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const A = D.maps.avalon; D.portraits = D.portraits || {};
  const alive = (f, more) => Object.assign({ not: f }, more || {});

  // ------------------------------------------------------------------ nobody you know: please stop
  const H1 = { heat: 1 }, ST1 = { stage: 1 };
  pool('u_stop', 'UNKNOWN', ST1, 'stop.');
  pool('u_bus', 'UNKNOWN', ST1, 'we know which bus you take. take a different one. we will know which one.');
  pool('u_light', 'UNKNOWN', ST1, 'you left your kitchen light on. we turned it off for you.');
  pool('u_333', 'UNKNOWN', ST1, '3:33');
  pool('u_parcel', 'PARCELFORCE 9', ST1, 'Your parcel could not be delivered because you are still asking questions. To rearrange delivery, stop.');
  pool('u_old', 'UNKNOWN', H1, 'we liked the old you better. the one who slept.');
  pool('u_behind', 'UNKNOWN', H1, 'look behind you. no. the other behind.');
  pool('u_ninth', 'UNKNOWN', H1, 'you are the ninth person to read this message. the other eight stopped.');
  pool('u_door', 'UNKNOWN', H1, '(A photograph of your own front door. It was taken from the inside.)');
  pool('u_premium', 'NO CALLER ID', H1, 'Curiosity is a pre-existing condition. Your premium has gone up.');
  pool('u_friend', 'UNKNOWN', H1, 'a friend of yours says hello. he says it from very far away.');
  pool('u_board', 'PRIVATE NUMBER', { heat: 2 }, 'The Board thanks you for your interest. Your interest has been noted. Your interest has been forwarded. Your interest has been reassigned.');
  pool('u_family', 'UNKNOWN', { flag: 'mob_seen' }, 'nice moves on the street. the family noticed. mother says eat more.');
  pool('u_flowers', 'SALT & SONS', { flag: 'mob_seen' }, 'Flowers for every occasion. Some occasions are sooner than you think. FRESH FISH FRIDAYS.');
  ask('u_optout', 'UNKNOWN', H1, 'Reply STOP to stop receiving these messages.', { STOP: 'STOP received. We will not stop. Neither will you. Isn\'t this fun.', 'NO': 'Good. Neither will we.' }, { pool: true });
  ask('u_survey', 'AVALON MOBILE', { heat: 1 }, 'How would you rate your recent call with THE BOARD? Reply 1 or 5.', { 1: 'Thank you. Your feedback has been forwarded to THE BOARD.', 5: 'Thank you. THE BOARD is pleased. THE BOARD does not enjoy being pleased.' }, { pool: true });
  // counting
  T('u_one', 'UNKNOWN', { flag: 'dead_benny' }, 'one.');
  T('u_two', 'UNKNOWN', { flag: 'dead_nurse' }, 'two.');
  T('u_three', 'UNKNOWN', { flag: 'dead_wren' }, 'three. who would you like to be four?');

  // ------------------------------------------------------------------ the people you know, about nothing much
  const DAY = { flag: 'day' };
  pool('f_mum_socks', 'MUM', DAY, 'did the parcel come. its socks. dont tell your father he thinks its a jumper');
  pool('f_mum_tv', 'MUM', DAY, 'theres a man on the news who looks just like you but calmer. are you eating');
  ask('f_mum_sunday', 'MUM', DAY, 'are you coming sunday. your father has made the trifle again', { 'YES': 'lovely. hes thrilled. he wont show it. hell show it in the custard', 'CAN\'T': 'ok love. ill freeze you a plate. i have eleven of your plates in the freezer now' }, { pool: true });
  pool('f_benny_dog', 'BENNY', alive('dead_benny', DAY), 'hot dog update: it has learned to blink');
  ask('f_benny_offer', 'BENNY', alive('dead_benny', DAY), 'do you want the hot dog or not. final offer. its looking at me', { 'YES': 'ok. ill keep it warm. it keeps itself warm actually', 'NO': 'it heard you. its fine. its FINE' }, { pool: true });
  pool('f_dana_pen', 'DANA', { flag: 'rescued' }, 'do you still have my good pen. the green one. a source gave it me. the source is dead. i want the pen');
  ask('f_dana_trust', 'DANA', { flag: 'rescued' }, 'quick question. do you trust me', { 'YES': 'good. dont. trust the evidence. im just the person who carries it', 'NO': 'good. thats the right answer. keep it' }, { pool: true });
  pool('f_ophelia_book', 'OPHELIA', null, 'a book came into the shop today with your name in the margin. in pencil. in 1971.', { friend: 'ophelia' });
  ask('f_ophelia_sign', 'OPHELIA', null, 'whats your star sign. dont tell me. i already know. i want to see if you lie', { 'TELL HER': 'i knew it. youre a door. thats not a sign. it should be', 'LIE': 'liar. i like you better for it' }, { pool: true, friend: 'ophelia' });
  pool('f_sal_gum', 'SAL', null, 'how do you get gum out of a beard. asking for the whole sewer', { friend: 'sal' });
  pool('f_sal_rain', 'SAL', null, 'is it raining up there. the drains say yes but the drains lie', { friend: 'sal' });
  ask('f_lottie_q', 'LOTTIE', { hyp: 'h_lottie' }, 'would you rather be the lake or the monster', { 'LAKE': 'everybody says that. nobody has ever actually met the lake', 'MONSTER': 'me too. we should get coffee. i will bring the lake' }, { pool: true });
  pool('f_lottie_warm', 'LOTTIE', { hyp: 'h_lottie' }, 'lake is warm today. come swimming. i will not eat you. probably');
  pool('f_bench', 'THE MAN ON THE BENCH', null, 'Someone from the Grid sat next to me today and cried for an hour. I gave her half my sandwich. Is that how it works out here?', { friend: 'bench' });
  pool('f_pru', 'OLD PRU', { hyp: 'x_fortydays' }, 'soup wednesday. bring a bowl. bring two, theres a new one');
  pool('f_rena', 'RENA', { flag: 'flats_in' }, 'jonah has started drawing again. he drew you. too many fingers. he says thats how you looked');
  pool('f_lou_dog', 'LOU', { flag: 'midsewers_in' }, 'a dog came down the ladder. or we came down to it. calling it Thursday');
  pool('f_wren_bird', 'OLD WREN', alive('dead_wren', { flag: 'day' }), 'a bird came back with your crumbs on it. you are feeding my pigeons behind my back. good');
  ask('f_wren_q', 'OLD WREN', alive('dead_wren', { flag: 'day' }), 'if you had to send one message by bird, only one, who to', { 'MUM': 'good answer. she will want it written neatly', 'NOBODY': 'thats the saddest thing anyone has said to me since 1983' }, { pool: true });

  // ------------------------------------------------------------------ the rest of the world
  pool('w_kevin', 'WRONG NUMBER', DAY, 'is this kevin. tell kevin the van is outside. tell him not to look at the van');
  pool('w_data', 'AVALON MOBILE', DAY, 'You have used 94% of your data this month. Most of it was us.');
  pool('w_temps', 'PERMANENT TEMPS', { flag: 'district_in' }, 'We miss you at the desk you have never sat at. Your mug is ready. It has your name on it. Your name is on order.');
  pool('w_lib', 'AVALON LIBRARY', DAY, 'Reminder: the book you have not borrowed yet is now overdue.');
  pool('w_dentist', 'CALMWATER DENTAL', DAY, 'Your teeth are due a check-up. Your molars have been humming. This is normal. Please do not mention it to anyone.');
  pool('w_horoscope', 'STAR LINE', DAY, 'TODAY: a door you were not looking for opens. Do not go through it. Text STARS to find out which door.');
  pool('w_kwik', 'KWIK STOP', { flag: 'dead_benny' }, 'hi this is the kwik stop. bennys phone kept buzzing in the drawer. it was you. who is this. sorry. who was he to you');

  // ------------------------------------------------------------------ friends ask for small things (and the small things are not small)
  // Nell, whose receipt you brought back, asks you to look at the station clock. It says what hers says.
  pool('f_nell_clock', 'NELL', { flag: 'receipt_returned' }, 'if youre near the station can you check the clock. mine says 11:58 again. N', { do: { set: 'nell_asked' } });
  T('f_nell_clock2', 'NELL', { flag: 'clock_checked' }, 'so its not just mine. good. i mean not good. come for tea, the kettle still works. it is the only thing in here that does. N');
  A.objs.push(P('sign', 49.4, 17.4, { id: 'nl_clock', act: 'nl_clock', label: 'LOOK' }), P('stall', 56.6, 18.4, { read: 'nl_kiosk' }), N('nl_baker', 'baker', 55, 19.9, { face: 'left' }));
  D.scripts.nl_clock = [
    { if: { flag: 'nell_asked', not: 'clock_checked' }, say: ['The station clock on its post: 11:58.', 'The second hand sweeps up to the twelve, stops, trembles, and starts again from the six. Same as Nell\'s.'], do: { set: 'clock_checked' } },
    { say: ['The station clock: 11:58. It is always 11:58 on this one.'] },
  ];
  D.portraits['THE BAKER FROM THE KIOSK'] = 'baker';
  D.scripts.nl_baker = [
    { if: { flag: 'clock_checked' }, who: 'THE BAKER FROM THE KIOSK', say: ['That clock? It\'s been 11:58 since they took the old one out. Council men, in the night. The new one came in a crate. It doesn\'t tick. It hums.', 'My oven timer\'s gone the same way. 11:58. The bread\'s never burnt since. Never quite done, either.'] },
    { who: 'THE BAKER FROM THE KIOSK', say: ['Rolls, love? Fresh this morning. Well. Fresh at 11:58.'] },
  ];
  D.reads.nl_kiosk = { style: 'sign', title: 'THE BREAD KIOSK', pages: ['BREAD - ROLLS - SOMETHING WITH POPPY SEEDS. OPEN UNTIL NOON. (A note taped under it: "IT IS NEVER NOON.")'] };

  // ------------------------------------------------------------------ an unknown sender who knows what you just picked up
  T('u_folder', 'UNKNOWN', { clue: 'cinder_payroll' }, 'Put the blue folder back. Keep the envelope.');
  // (after the roll's 'closed' and 'file the statement' entries, so it never gets in the way of the case itself)
  if (D.scripts.cinder_roll) D.scripts.cinder_roll.splice(Math.max(0, D.scripts.cinder_roll.findIndex(n => n.if && n.if.noClue === 'cinder_payroll')), 0, { if: { clue: 'cinder_payroll', noClue: 'spine_envelope' }, say: [
    'The roll lives in a blue card folder. You slide it back. Something stiff is tucked into the folder\'s spine that was not there before: an envelope.',
    'Inside, a key on a paper tag, LOCK 3, and one typed line: "THEY WILL ASK YOU WHAT YOU TOOK. SAY: NOTHING."',
    'The flap is sealed with stamp 0618, a circle with a nick in its rim. Em Marr\'s stamp. Or somebody else\'s, using it.'], do: { clue: 'spine_envelope', set: 'flood_lead' } });

  // ------------------------------------------------------------------ somebody borrows a voice you know
  T('f_dana_side', 'DANA', { flag: 'rescued' }, 'if you ever need me: side door, after nine. never the front. and never say "the usual". there is no usual. usual is how they find you');
  ask('x_fakedana', 'DANA', { flag: 'rescued', heat: 1 }, 'meet me at the usual door. now. come alone', {
    'GO': { do: { set: 'fake_go' } },
    'CALL HER': { do: { set: 'fake_called' } },
    'PIN IT': { t: '(The message is on your board now. Under it, in the thread, a grey line: "DANA IS TYPING..." It does not stop.)', do: { clue: 'spoofed_text' } },
  });
  D.calls.unshift({ id: 'c_realdana', from: 'DANA VOX', req: { flag: 'fake_called' }, lines: ['You rang? I\'ve been in a basement all day. I haven\'t texted anyone.', '@YOU: You said meet you at the usual door.', '@DANA VOX: I don\'t say usual. I never say usual. Somebody\'s wearing my name on your phone.', 'Don\'t go to any door. Not yours, not mine. And read your old messages again, the real ones. See what else they borrowed.'] });
  A.objs.push(N('x_coffee', 'suit', 8.8, 9.8, { face: 'left', if: { flag: 'fake_go', not: 'coffee_met' } }));
  D.portraits['A MAN WITH TWO COFFEES'] = 'suit';
  D.scripts.x_coffee = [{ who: 'A MAN WITH TWO COFFEES', say: ['(He is outside your own front door, holding two coffees. Both cups have your name on them.)', 'Your friend couldn\'t make it. She sent these.', 'One is how you take it. The other is how you will take it, once you\'ve calmed down. Have whichever you like. They both know you.', '(He puts the cups on your step and walks off without hurrying. He doesn\'t look back. He doesn\'t need to.)'], do: { set: 'coffee_met', clue: 'two_coffees' } }];
  Object.assign(D.clues, {
    spine_envelope: { kind: 'doc', title: 'THE ENVELOPE IN THE SPINE', text: 'Tucked into the payroll\'s blue folder after you took the roll: a key tagged LOCK 3, "THEY WILL ASK YOU WHAT YOU TOOK. SAY: NOTHING.", sealed with stamp 0618. Somebody knew exactly what you picked up.' },
    spoofed_text: { kind: 'doc', title: 'THE TEXT FROM "DANA"', text: '"Meet me at the usual door." Dana never says usual; she always says the side door. Somebody has her name on your phone, or your phone in their hand.' },
    two_coffees: { kind: 'doc', title: 'TWO COFFEES', text: 'Left on your own front step by a man who said "she" sent them. Both cups have your name. One is spelled the way you spell it. One is spelled the way your mother does.' },
    receipt_back: { kind: 'doc', title: 'THE BACK OF THE RECEIPT', text: 'Nell found it while closing: on the back of the receipt you returned, in pencil, a forwarding address. "BASIN - LOCK 3 - BELLWETHER CUT."' },
  });

  // ------------------------------------------------------------------ old threads come back
  pool('o_nell_receipt', 'NELL', { flag: 'receipt_returned' }, '(A photo of the receipt you brought back, turned over.) found this on the back while i was closing. pencil. a forwarding address. thought of you. N', { do: { clue: 'receipt_back', set: 'flood_lead' } });
  pool('o_pell', 'MRS PELL', { flag: 'met_qm_neighbour' }, 'the washing line is still grey down one side. i have stopped minding. i hope you are eating. DARN (MRS PELL)');
  pool('o_inez', 'INEZ', { flag: 'mirror_corrected' }, 'she sang it again last night. eight bars. she looked for you in the audience. i told her you were busy being right about things. I.');

  // ------------------------------------------------------------------ unknown senders react to what you did
  T('u_badge', 'UNKNOWN', { has: { badge: 1 } }, 'that badge isn\'t yours. keep it anyway. one day it will open a door you need. the day after, it will open a door for them.');
  T('u_ship', 'UNKNOWN', { flag: 'saltship_boss' }, 'you sank a boat. boats are cheap. good sailors are not. sleep well');
  T('u_grave', 'UNKNOWN', { flag: 'cemetery_in', hyp: 'h_lullaby' }, 'did you like the stone. we can change the date. we can always change the date');
  if (D.asks) D.asks.push({ when: { clue: 'spine_envelope' }, q: 'Who put the envelope in the payroll folder, and how did they know what you took? Whose side are they on?', ans: null },
    { when: { any: [{ clue: 'spoofed_text' }, { clue: 'two_coffees' }, { flag: 'fake_called' }] }, q: 'Who is texting you in Dana\'s name, and what else have they borrowed?', ans: null },
    { when: { flag: 'clock_checked' }, q: 'Why does every clock near the station stop at 11:58?', ans: null });
})(typeof window !== 'undefined' ? window : globalThis);

