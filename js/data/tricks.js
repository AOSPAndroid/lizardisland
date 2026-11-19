// ============================================================================
// THE RABBIT HOLE: tricks of the trade. MERLE, a retired locksmith on the square off Main Street, gives you jobs that
// each open with a mini-game (main.js: safe, wires, hack, pocket, and the old lockpick):
//   TRICKS OF THE TRADE  the motel safe at Windy Gap (safe), Walt's truck at Zone 51 (wires), the terminal at the foot of
//                        Highveil's tower (hack), a Bureau courier's envelope on Main Street (pocket), the HOA mailbox bank
//                        in Pleasant Acres (lockpick). Each gives a piece of evidence; three new theories.
//   HOUSE CALLS          four paid jobs once you've done those: the pier's ticket safe (Lowe Bay), the fuse box at the
//                        Hallam works (wires), a terminal in the Precinct yard (hack), a private's pocket at Zone 51.
// Every person here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  D.portraits = D.portraits || {};
  const who = (name, ch) => { D.portraits[name] = ch; return name; };
  const Q = (id, title, req, steps) => D.quests.push({ id, title, req, side: false, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  // a job: while `open` holds, look at it (the say) and play the mini-game; afterwards, a line. `need`: an item it wants first.
  const job = (id, open, look, ui, pick, after, need) => {
    D.scripts[id] = (need ? [{ if: Object.assign({ noItem: need.item }, open), say: need.say }] : []).concat([{ if: open, say: look, ui, pick }, { say: after }]);
  };

  // =================================================================== MERLE, on the square
  D.maps.avalon.objs.push(N('tr_merle', 'curator', 145, 6.6), N('tr_courier', 'mib', 158, 11.6, { face: 'up' }));
  const M = who('MERLE, LOCKSMITH (RETIRED)', 'curator');
  const FIVE = ['motel_register', 'z51_radio', 'hb_schedule', 'courier_envelope', 'hoa_mailbank'], CALLS = ['tr_hc_pier', 'tr_hc_works', 'tr_hc_yard', 'tr_hc_private'];
  D.scripts.tr_merle = [
    { if: { not: 'met_merle' }, who: M, say: [
      'Forty years a locksmith. Retired. Mostly. You\'ve got good hands, I can tell. Nervous, but good.',
      'Everything in this city is locked, and every lock is a little conversation. Safes listen. Wires argue. Terminals remember. Pockets... pockets are about timing.',
      'Here\'s a list. Five jobs, five places, each of them hiding something somebody paid to hide. Do them and come back. Take my spare picks, in case.'],
      do: { set: 'met_merle', give: 'lockpicks' } },
    { if: { clue: FIVE, not: 'merle_done' }, who: M, say: [
      'All five. The motel safe, the truck, the tower, the courier, the mailboxes. You\'re better than I was.',
      'And look what they were all hiding: the same hour. Everybody in this city is locking up the same hour.',
      'Here. You\'ve earned it. And I\'ve got house calls, if you want them. Paying ones.'],
      do: { set: 'merle_done', give: 'heartc', coins: 40 } },
    { if: { flag: ['merle_done'].concat(CALLS), not: 'merle_done2' }, who: M, say: ['All four house calls. I\'ll tell the union. There isn\'t a union. I\'ll tell the pigeons.'], do: { set: 'merle_done2', give: 'heartp', coins: 60 } },
    { if: { flag: 'merle_done', not: 'merle_done2' }, who: M, say: ['House calls: the ticket safe on the Lowe Bay pier, the fuse box at the Hallam works, a terminal in the Precinct yard, and a private at Zone 51 who keeps his winnings in his back pocket. Each one pays.'] },
    { if: { flag: 'merle_done2' }, who: M, say: ['You don\'t need me any more. Nobody needs a locksmith. That\'s the trouble with a good locksmith.'] },
    { who: M, say: ['The motel safe at Windy Gap, Walt\'s truck at Zone 51, the terminal under Highveil\'s tower, the courier in grey on this very street, the mailbox bank in Pleasant Acres. Off you go.'] },
  ];

  // ------------------------------------------------------------------ TRICKS OF THE TRADE
  // 1. the motel safe (the Pale Harrow, Windy Gap): the safe
  D.maps.harrow.objs.push(P('safe', 31, 36.6, { id: 'tr_motelsafe', act: 'tr_motelsafe', label: 'CRACK' }));
  job('tr_motelsafe', { noClue: 'motel_register' }, ['A safe on the motel porch, too heavy for anyone to steal and too old for anyone to open. The dial is stiff.'], 'safe',
    { hard: 1, say: ['Click, click... clunk. The door swings open on a guest register.', 'Every guest since 1983. Every one signed in at 11:58 p.m. and out at 1:00 a.m. Every signature is in the same neat hand.'], do: { clue: 'motel_register' } },
    ['The safe, open and empty but for dust. The motel owner pretends not to have seen you.']);
  // 2. Walt's truck (Zone 51): the wires (a node in front of the truck's last line)
  D.scripts.z51_truck.splice(1, 0, { if: { clue: 'z51_dashcam', noClue: 'z51_radio' }, say: ['The key turns and nothing happens. Under the dash, a cluster of cut wires. Somebody didn\'t want this truck going anywhere.'], ui: 'wires',
    pick: { hard: 1, say: ['The dash lights up. The engine coughs and dies, but the radio comes on, still tuned where Walt left it.', 'A flat voice, counting: "...eleven fifty-seven... eleven fifty-eight. HOLD." Then the hum. Then: "GUEST COUNT, ZONE 51: ONE. ...CORRECTION. ZERO. GUEST HAS CHECKED OUT."'], do: { clue: 'z51_radio' } } });
  // 3. the terminal at the foot of Highveil's tower: the hack
  D.maps.airbase.objs.push(P('terminal', 193, 90.4, { id: 'tr_towerterm', act: 'tr_towerterm', label: 'HACK' }));
  job('tr_towerterm', { noClue: 'hb_schedule' }, ['A terminal by the tower door, screen asleep. "TOWER SCHEDULING. AUTHORISED USERS ONLY." It wants a pattern.'], 'hack',
    { hard: 2, say: ['ACCESS GRANTED. The departures board for next week.', '"THURSDAY 23:58. FLIGHT 9 TO THE SEAM. PASSENGERS: 4 (VISITORS, RETURNING HOME). ESCORT: BUREAU OF CONTINUITY. NOTE: SAME AS EVERY THURSDAY."'], do: { clue: 'hb_schedule' } },
    ['The terminal has gone back to sleep. It doesn\'t remember you. Terminals do remember. It\'s pretending.']);
  // 4. the courier on Main Street: the pocket
  job('tr_courier', { noClue: 'courier_envelope' }, ['A courier in a grey suit, back to you, waiting for a bus that doesn\'t come. A sealed envelope pokes out of his jacket pocket.'], 'pocket',
    { hard: 1, say: ['Got it. He doesn\'t turn round. The envelope is marked "FOR THE GOVERNOR\'S OFFICE. BY HAND."', 'Inside: a list of every public clock in the city, and beside each one the same instruction, "STOP 23:58. RESUME 01:00." Signed by the Horologist, delivered by the Bureau.'], do: { clue: 'courier_envelope' },
      fail: { say: ['He turns. You look up at the sky. He looks at you for a long time, then pats his pocket and goes back to waiting. Try again when he\'s bored.'] } },
    ['He\'s still waiting for his bus. He hasn\'t noticed. He will, eventually.']);
  // 5. the HOA mailbox bank (Pleasant Acres): the lockpick
  D.maps.acres.objs.push(P('mailbox', 126, 70.8, { id: 'tr_mailbank', act: 'tr_mailbank', label: 'PICK' }));
  job('tr_mailbank', { noClue: 'hoa_mailbank' }, ['The HOA\'s mailbox bank: four hundred little doors, one lock. "RETURNED POST. ASSOCIATION USE ONLY."'], 'lockpick',
    { say: ['Click. Every letter to THE OCCUPANT, all four hundred a day, comes back here unopened to be shredded.', 'One hasn\'t been. It\'s to House 23, the blue one: "WE KNOW YOU PAINTED IT YOURSELF. WE KNOW YOU ARE REAL. STOP BEING REAL."'], do: { clue: 'hoa_mailbank' } },
    ['The mailbox bank, locked again. Four hundred little doors, all waiting.'],
    { item: 'lockpicks', say: ['A cheap lock. A hobby lockpick would do it. Merle hands out spares; Benny sells them.'] });

  // ------------------------------------------------------------------ HOUSE CALLS (paid)
  D.maps.lowebay.objs.push(P('safe', 108.4, 86, { id: 'tr_piersafe', act: 'tr_piersafe', label: 'CRACK' }));
  job('tr_piersafe', { not: 'tr_hc_pier' }, ['The pier\'s ticket safe, chained to a post. TICKETS 50p. The dial has been painted over twice.'], 'safe',
    { hard: 2, say: ['It opens. A tide of old coins, and a note: "TAKINGS: SAME AS YESTERDAY. SAME AS EVERY DAY."'], do: { set: 'tr_hc_pier', coins: 25 } },
    ['The ticket safe, empty. The tide goes out at 20:18, same as every day.']);
  D.maps.hallam.objs.push(P('panel', 191, 66.6, { id: 'tr_worksfuse', act: 'tr_worksfuse', label: 'REWIRE' }));
  job('tr_worksfuse', { not: 'tr_hc_works' }, ['The fuse box on the Heritage Trust works. Someone has wired the kettles to the floodlights. It is sparking.'], 'wires',
    { hard: 2, say: ['The sparking stops. The floodlights come on over the barrels of cold tea. A grateful mason leaves some coins on the wall.'], do: { set: 'tr_hc_works', coins: 25 } },
    ['The fuse box hums quietly. The kettles and the floodlights are on separate circuits now.']);
  D.maps.precinct.objs.push(P('terminal', 60, 2.4, { id: 'tr_yardterm', act: 'tr_yardterm', label: 'HACK' }));
  job('tr_yardterm', { not: 'tr_hc_yard' }, ['A terminal in the Precinct yard: "PARKING FINES (OUTSTANDING)". Yours is on it. So is everyone\'s.'], 'hack',
    { hard: 3, say: ['ACCESS GRANTED. You mark every fine in the city PAID. Somebody somewhere will be very confused. The machine pays out a refund to nobody, so you take it.'], do: { set: 'tr_hc_yard', coins: 30 } },
    ['The terminal says NO OUTSTANDING FINES. It looks pleased about it.']);
  D.maps.zone51.objs.push(N('tr_private', 'cop', 128, 94.6, { face: 'up' }));
  job('tr_private', { not: 'tr_hc_private' }, ['A private on a cigarette break, back to you, counting his card winnings into his back pocket.'], 'pocket',
    { hard: 2, say: ['Lifted. A fat roll of base scrip, and a playing card: the ace of spades with "GUEST 1 OWES ME 40 YEARS OF RUMMY" written on it.'], do: { set: 'tr_hc_private', coins: 30 },
      fail: { say: ['He turns. "Can I help you?" You salute. He salutes. He doesn\'t take his eyes off you for a while.'] } },
    ['The private is patting all his pockets, looking at the sky.']);

  // ------------------------------------------------------------------ evidence and theories
  Object.assign(D.clues, {
    motel_register: { kind: 'doc', title: 'THE MOTEL REGISTER', text: 'From the Windy Gap motel safe: every guest since 1983 signed in at 11:58 p.m. and out at 1:00 a.m., every signature in the same neat hand.' },
    z51_radio: { kind: 'doc', title: 'WALT\'S RADIO', text: 'Walt\'s truck radio, still on the base frequency: a countdown to 11:58, "HOLD", the hum, then "GUEST COUNT, ZONE 51: ONE. CORRECTION: ZERO. GUEST HAS CHECKED OUT."' },
    hb_schedule: { kind: 'doc', title: 'THE TOWER SCHEDULE', text: '"THURSDAY 23:58. FLIGHT 9 TO THE SEAM. PASSENGERS: 4 (VISITORS, RETURNING HOME). ESCORT: BUREAU OF CONTINUITY. SAME AS EVERY THURSDAY."' },
    courier_envelope: { kind: 'doc', title: 'THE COURIER\'S ENVELOPE', text: 'Lifted off a Bureau courier: every public clock in the city, each marked "STOP 23:58. RESUME 01:00." Signed by the Horologist, for the Governor\'s office, by hand.' },
    hoa_mailbank: { kind: 'doc', title: 'THE RETURNED POST', text: 'The HOA shreds every letter to THE OCCUPANT. Except one, to House 23, the blue one: "WE KNOW YOU PAINTED IT YOURSELF. WE KNOW YOU ARE REAL. STOP BEING REAL."' },
  });
  Object.assign(D.hyps, {
    h_hourguests: { a: 'motel_register', b: 'z51_radio', title: 'THE HOUR HAS GUESTS', text: 'Every night at 11:58 someone checks in, and at one o\'clock they check out. The motel book, the base radio: the reserved hour is not empty. It is a waiting room.' },
    h_clockpost: { a: 'courier_envelope', b: 'hb_schedule', title: 'THE BUREAU DELIVERS THE HOUR', text: 'The Bureau carries the clock orders by hand and escorts the Thursday flights to the seam. The reserved hour is a timetable, and the Bureau runs it.' },
    h_house23: { a: 'hoa_mailbank', b: 'acres_floorplan', title: 'HOUSE 23 IS THE ONLY REAL ONE', text: 'Four hundred houses on one plan, four hundred letters a day to nobody. One house painted itself blue. Somebody actually lives in Pleasant Acres, and the HOA wants them to stop.' },
  });

  // ------------------------------------------------------------------ the missions
  Q('tricks', 'TRICKS OF THE TRADE', { flag: 'met_merle' }, [
    ['Crack the motel safe at Windy Gap.', { clue: 'motel_register' }, 'The Pale Harrow: the safe on the Windy Gap motel porch. Stop the needle on the gold notch, three times.'],
    ['Hotwire Walt\'s truck.', { clue: 'z51_radio' }, 'Zone 51, the truck on the road in (once you\'ve looked it over). Match the wires before the sparks run out.'],
    ['Crack the terminal at the foot of Highveil\'s tower.', { clue: 'hb_schedule' }, 'Highveil Air Station, by the control tower door. Watch the keys light up, then do it back.'],
    ['Lift the courier\'s envelope.', { clue: 'courier_envelope' }, 'The man in grey by the square on Main Street. Hold to lift while he looks away; let go when he twitches.'],
    ['Pick the HOA mailbox bank.', { clue: 'hoa_mailbank' }, 'Pleasant Acres, outside the HOA office. Bring lockpicks.'],
    ['Show Merle what you can do.', { flag: 'merle_done' }, 'Merle, on the square off Main Street.'],
    ['Pin it on your board: THE BUREAU DELIVERS THE HOUR.', { hyp: 'h_clockpost' }, 'Your evidence board: the courier\'s envelope and the tower schedule.'],
  ]);
  Q('housecalls', 'HOUSE CALLS', { flag: 'merle_done' }, [
    ['Crack the ticket safe on the Lowe Bay pier.', { flag: 'tr_hc_pier' }, 'Lowe Bay, at the start of the pier.'],
    ['Fix the fuse box at the Hallam works.', { flag: 'tr_hc_works' }, 'Hallam, the Heritage Trust works yard, east of the square.'],
    ['Clear the fines on the Precinct yard terminal.', { flag: 'tr_hc_yard' }, 'The Precinct, in the yard behind the gate.'],
    ['Lift the private\'s winnings at Zone 51.', { flag: 'tr_hc_private' }, 'Zone 51, outside the mess hall.'],
    ['Collect from Merle.', { flag: 'merle_done2' }, 'Merle, on the square off Main Street.'],
  ]);
  if (D.feed) D.feed.push({ a: 'gordo', t: 'old guy on the square says he can open anything. asked him to open my mind. he said thats not a lock son', req: { flag: 'met_merle' } });
})(typeof window !== 'undefined' ? window : globalThis);
