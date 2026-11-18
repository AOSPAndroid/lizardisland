// ============================================================================
// THE RABBIT HOLE: casework. Codex's three investigations, brought up to the standard of the rest of the game:
// bigger places, more people, things to read, and evidence that ties each case into the story around it.
//   LOST PROPERTY      a back room of things handed in on Thursdays. The Salt & Sons van does two rounds: the
//                      pockets come here, the people go wherever the paper says (the Thursday route, maze.js);
//                      and nobody claims them, because nobody in this city remembers a Thursday (Field 12).
//   CIVIC MIRROR       the district goes on east: the Forecast Office, Consent Square, a tram that never stops and
//                      takes the fare as it passes, and the queue for appeals. The Monday list is an invoice; and
//                      eighteen names are left unforecast because a forecast would spoil a choice (the Occupant).
//   THE QUIET MILE     eighteen lots, each under a filing name, the same eighteen as the drawer in Civic Mirror;
//                      residents, fallout markers, the real dose readings, and two theories that cannot both be true.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const Ch = (id, x, y, give, o) => Object.assign({ k: 'chest', id, x, y, give }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const Q = (id, title, req, steps, side) => D.quests.push({ id, title, req, side: !!side, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const ask = (when, q, ans) => ({ when, q, ans: ans || null });
  D.portraits = D.portraits || {};
  const chat = (id, who, ch, first, again) => { D.portraits[who] = ch; D.scripts[id] = [{ if: { not: 'met_' + id }, who, say: first, do: { set: 'met_' + id } }, { who, say: again }]; };
  const find = (id, clue, lines) => { D.scripts[id] = [{ if: { noClue: clue }, say: lines, do: { clue } }, { say: [lines[lines.length - 1]] }]; };
  const thread = id => D.forum.threads.find(t => t.id === id);

  // =================================================================== LOST PROPERTY: the back room
  {
    const M = D.maps.lostproperty;
    M.size = [30, 17];
    M.paint.push(['w', 20, 1, 28, 15], ['t', 19, 12, 19, 13]);
    M.rooms.push({ id: 'unclaimed', name: 'THE UNCLAIMED', x0: 20, y0: 1, x1: 28, y1: 15, dark: 0.5 });
    M.objs.push(
      N('lp_clerk', 'librarian', 5, 6.4), N('lp_ticket', 'suit', 13.4, 11.2), N('lp_widow', 'granny', 22.6, 11.4),
      P('sign', 15.6, 9.7, { read: 'lp_serving' }), W('notice', 14, 8, { read: 'lp_rules' }),
      W('notice', 24, 0, { read: 'lp_tagboard' }), P('rack', 21.6, 2.6, { read: 'lp_bags1' }), P('rack', 26.4, 2.6, { read: 'lp_bags2' }),
      P('storeshelf', 21.6, 7, { read: 'lp_shelf' }), P('boxes', 26.8, 7.4, { read: 'lp_boxes' }),
      P('cabinet', 24.5, 13.6, { id: 'lp_ledger', act: 'lp_ledger' }), P('lostpile', 26.6, 11.2, { read: 'lp_pile' }),
      L(22, 4, 26, '#d9e8d0', { flicker: 1 }), L(26, 10, 24, '#ffdfaa'),
      Z('lp_back', 20, 1, 28, 15, { area: 'THE UNCLAIMED (THURSDAYS)', set: 'seen_unclaimed' }));
  }
  chat('lp_clerk', 'THE CLERK', 'librarian', ['Hatch is round the front, love. I can\'t do claims from this side. It\'s a rule. It\'s a good rule.', 'Most of what comes in comes in on a Thursday. The fish van brings it. Very neat, the fish van. Everything in its own bag, tag on the bag.'], ['Don\'t go in the back room. Not because it\'s locked. It isn\'t. Just: don\'t.']);
  chat('lp_ticket', 'A MAN WITH TICKET 0', 'suit', ['I\'m here for my Thursday. I had one, I\'m nearly sure. They gave me ticket nought.', 'The machine only prints nought. Everyone in this queue has nought. We\'re all waiting to be served first.'], ['Nought\'s a good number. Nothing ahead of you. Nothing behind you either, now I think about it.']);
  chat('lp_widow', 'A WOMAN IN BLACK', 'granny', ['I come in once a year for his watch. They let me hold it. They don\'t let me take it. It\'s evidence, they say, but they won\'t say of what.', 'He went out on a Thursday for milk. Somebody laid him out very neatly by the canal. He had the tag on his toe before the police had their hats on.'], ['It stopped at 3:33. Everything in here stopped at 3:33. You\'d think somebody would wonder about that.']);
  find('lp_ledger', 'unclaimed_thursday', ['The back-room ledger. One page per Thursday since October 1999, and every entry in the same hand: "RECEIVED FROM SALT & SONS, ROUND 2. CONTENTS OF POCKETS, BAGGED, TAGGED."', 'Watches, keys, bus passes, one false tooth. Every watch is entered as STOPPED 3:33. The column headed CLAIMED BY has never been used, not once, in twenty-seven years.', 'In the margin, in the clerk\'s pencil: "Ask Mr Salt where round 2 goes." Rubbed out. Written again. Rubbed out.']);
  Object.assign(D.reads, {
    lp_serving: { style: 'sign', title: 'NOW SERVING', pages: ['"NOW SERVING: 0." The ticket machine under it has a roll of noughts. The bell has been taped down so it cannot ring.'] },
    lp_rules: { style: 'notice', title: 'CONDITIONS OF CLAIM', pages: ['"1. Describe the item. 2. Describe where you lost it. 3. Describe when." Under 3, in biro: "if it was a Thursday please do not try."'] },
    lp_tagboard: { style: 'notice', title: 'THE TAG BOARD', pages: ['Brown luggage tags on nails, hundreds of them, one row per Thursday. Each has a number and a little drawing: a swallow, a fish, a cross. Nell\'s swallow is on the board too, a row up from the bottom. Only hers has a name.'] },
    lp_bags1: { style: 'note', title: 'CANVAS BAGS', pages: ['Grey canvas bags on hooks, each about the size of a pair of trouser pockets turned out. Tag: "ROUND 2 / THURS / CANAL". Tag: "ROUND 2 / THURS / ALLOTMENTS". Tag: "ROUND 2 / THURS / BENCH, ELM PARK".'] },
    lp_bags2: { style: 'note', title: 'MORE BAGS', pages: ['These are older. The canvas has gone the colour of tea. One has a child\'s drawing folded inside it, of a man with a hat. The tag says "ROUND 2 / THURS / HIS OWN FRONT STEP".'] },
    lp_shelf: { style: 'note', title: 'WATCHES', pages: ['A shelf of watches in a row, cheap and dear together. Every one stopped at the same time. You check your own. It is going. You keep checking it for a while.'] },
    lp_boxes: { style: 'note', title: 'BOXES', pages: ['"UMBRELLAS (BLACK)". "GLOVES (LEFT)". "THURSDAYS (MISC.)". The last box is empty and very heavy.'] },
    lp_pile: { style: 'note', title: 'SHOES', pages: ['Shoes, in pairs, laces tied together the way the fish van ties them. Somebody here was walking somewhere on a Thursday. Somebody else took their shoes off them very carefully.'] },
  });
  Object.assign(D.clues, {
    unclaimed_thursday: { kind: 'file', title: 'THE BACK-ROOM LEDGER', text: 'Since October 1999, every Thursday: "Received from Salt & Sons, round 2: contents of pockets, bagged, tagged." Every watch stopped at 3:33. Nothing has ever been claimed.', img: 'log' },
  });
  Object.assign(D.hyps, {
    x_tworounds: { a: 'receipt_carbon', b: 'collection_route', title: 'THE FISH VAN DOES TWO ROUNDS', text: 'Round one is fish, and the odd needle tin that ends up at the Lost Property window. Round two is the Thursday route: the people collected from the towers and laid out neat. Their pockets come here. The crossed-out stop on the carbon is wherever they were left.', do: { set: 'link_tworounds', obs: 6 } },
    x_nobodyclaims: { a: 'unclaimed_thursday', b: 'payload_manifest', title: 'NOBODY CLAIMS A THURSDAY', text: 'Field 12 sprays the city every Thursday so it keeps the week but loses the day. The van collects on Thursdays. By Friday nobody remembers who went out for milk, so nobody comes for the watch. It was never a lost property office. It is where Thursdays are kept.', do: { set: 'link_nobodyclaims', obs: 7 } },
  });
  Q('other_round', 'THE OTHER ROUND', { any: [{ flag: 'receipt_returned' }, { flag: 'seen_unclaimed' }] }, [
    ['Look in the back room at Lost Property.', { flag: 'seen_unclaimed' }, 'Lost Property, City Hall. The door on the right of the public counter.'],
    ['Read the back-room ledger.', { clue: 'unclaimed_thursday' }, 'The cabinet at the far end of the back room.'],
    ['Work out where the van\'s second round goes.', { hyp: 'x_tworounds' }, 'The Thursday carbon (outside Salt & Sons) and the Salt family\'s Thursday route (inside the fish market), on your board.'],
    ['Work out why nobody claims them.', { hyp: 'x_nobodyclaims' }, 'The back-room ledger and the tank manifest from Field 12, on your board.'],
  ], true);
  { const t = thread('receipt_thread'); if (t) t.posts.push(
    { req: { flag: 'seen_unclaimed' }, text: 'lost property has a back room. the clerk said don\'t. i did. it\'s all bags. it\'s all thursdays' },
    { req: { hyp: 'x_tworounds' }, text: 'the fish van does two rounds. nell got her tin back from round one. nobody gets anything back from round two' },
    { req: { hyp: 'x_nobodyclaims' }, text: 'what did you do last thursday\n\nexactly' }); }
  { const a = D.asks.find(q => /fish van/.test(q.q)); if (a) a.ans = { hyp: 'x_tworounds' }; }
  D.asks.push(ask({ clue: 'unclaimed_thursday' }, 'Whose pockets are on the Thursday shelves?'), ask({ hyp: 'x_nobodyclaims' }, 'What did you do last Thursday?'));

  // =================================================================== CIVIC MIRROR: east of Mirror Walk
  {
    const M = D.maps.observation, RAIL = 18;
    M.size = [76, 36];
    M.paint.push(
      [':', 39, 4, 74, 34],
      ['B', 39, 1, 74, 3], ['B', 42, 5, 55, 12], ['B', 42, 21, 55, 27],
      ['P', 58, 5, 73, 14], ['P', 44, 15, 73, 16], ['P', 58, 20, 73, 31],
      ['q', 27, RAIL - 1, 74, RAIL]);
    M.rails = (M.rails || []).concat([RAIL * 8]);
    M.facades.push(
      { x0: 39, x1: 74, y1: 3, style: 'station', col: [104, 116, 128], sign: 'CONSENT SQUARE' },
      { x0: 42, x1: 55, y1: 12, style: 'station', col: [96, 110, 132], sign: 'THE FORECAST OFFICE', neon: '#90dce5' },
      { x0: 42, x1: 55, y1: 27, style: 'warehouse', col: [116, 112, 104], sign: 'TRAM DEPOT' });
    M.objs.push(
      // tram 6: it runs west along Rail Street, never stops, and takes the fare as it goes by. It hits like any train.
      { k: 'trap', id: 'cm_tram', x: 74.5, y: RAIL - 0.5, dir: [-1, 0], speed: 150, r: 7, every: 14, phase: 7, life: 2.35, kind: 'train', burst: 3, gap: 0.15, warn: 2.4 },
      P('busstop', 64, 15.4, { read: 'cm_stop6' }), N('cm_wait1', 'suit', 60.4, 15.6), N('cm_wait2', 'granny', 69.6, 15.6),
      W('notice', 48.5, 12, { read: 'cm_forecast_door' }), N('cm_optician', 'librarian', 40.6, 14.2),
      P('terminal', 64, 6.4, { read: 'cm_consent' }), P('bigscreen', 66, 11.6), P('bench', 60, 9.6), P('bench', 70, 9.6),
      { k: 'prop', kind: 'campole', id: 'cm_cam_square', x: 72, y: 6, cam: { a: Math.PI * 0.75, sweep: 0.5, half: 0.4, len: 50, rate: 0.6, hold: 0.7, max: 2, n: 1 } },
      { k: 'prop', kind: 'campole', id: 'cm_cam_queue', x: 57.5, y: 30, cam: { a: -Math.PI * 0.25, sweep: 0.45, half: 0.4, len: 48, rate: 0.55, hold: 0.7, max: 2, n: 1 } },
      W('notice', 48.5, 27, { read: 'cm_depot' }), P('sign', 66, 21, { read: 'cm_appeals' }),
      N('cm_queue1', 'granny', 61, 24.4), N('cm_queue2', 'suit', 64, 24.4), N('cm_queue3', 'clerk', 67, 24.4),
      P('vending', 72.6, 26, { read: 'cm_vend' }), Ch('cm_heart', 72.4, 19.8, 'heartp'),
      L(50, 14, 34, '#90dce5'), L(64, 15, 32, '#ffd9a0', { flicker: 1 }), L(66, 9, 40, '#c588dc'), L(64, 26, 34, '#83e4df'),
      Z('cm_platform', 44, 15, 73, 16, { area: 'TRAM 6 (DOES NOT STOP HERE)', set: 'mirror_east' }),
      Z('cm_square', 58, 4, 73, 14, { area: 'CONSENT SQUARE' }), Z('cm_queue', 58, 20, 73, 31, { area: 'THE APPEALS QUEUE' }));
  }
  chat('cm_wait1', 'A MAN AT THE STOP', 'suit', ['It doesn\'t stop. It has never once stopped. It takes the fare as it goes past, very smoothly, I\'ll give it that.', 'I wait anyway. It seems rude to be charged for a journey and not at least see it go.'], ['Mind the rails when it rings. It doesn\'t stop for people either.']);
  chat('cm_wait2', 'A WOMAN WITH A SHOPPING BAG', 'granny', ['My daughter says I should just get on. How? It goes past at forty. She says that\'s the point: you\'re meant to have already been on it.', 'I had a lovely trip to the coast last month, apparently. It\'s on my statement. I\'d like to have gone.'], ['If you see a seat, tell it I\'m coming.']);
  chat('cm_optician', 'THE OPTICIAN, ON HER BREAK', 'librarian', ['Best seller this year: lenses that don\'t reflect. The screens can\'t read a face they can\'t see themselves in.', 'Second best: lenses that do. People want to be seen. It\'s very sad. I sell a lot of both.'], ['Don\'t stare back at the big ones. They count it as consent.']);
  chat('cm_queue1', 'A WOMAN IN THE QUEUE', 'granny', ['I\'m appealing a Tuesday. I was charged for a lunch I didn\'t eat. The Mirror says I\'d have enjoyed it.', 'Ninety-four percent confident. I was ninety-four percent confident I wouldn\'t. We\'re at an impasse.'], ['Six hours, this queue. It was forecast at five. I\'m being fined for the extra hour.']);
  chat('cm_queue2', 'A MAN WITH A SYMPATHY CARD', 'suit', ['Civic Mirror sent me a sympathy card for a fall I\'m going to have on Friday. Lovely card. Lilies.', 'I\'ve stayed in since Tuesday. It says I\'m still on course. I\'m here to ask what I\'m going to trip on.'], ['If I don\'t fall, do I keep the card? That\'s my question. I\'ve grown fond of it.']);
  chat('cm_queue3', 'A CLERK FROM ANOTHER OFFICE', 'clerk', ['I work at the Forecast Office. I\'m in the queue to appeal my own forecast. I wrote it.', 'You put in what a person usually does and the machine sends them the bill for doing it. Nobody upstairs ever asked what happens to the ones it can\'t predict. I asked. Now I\'m in this queue.'], ['There\'s a list of people it isn\'t allowed to forecast. Eighteen. It\'s in Records. I didn\'t say that.']);
  Object.assign(D.reads, {
    cm_stop6: { style: 'sign', title: 'TRAM 6', pages: ['"TRAM 6. THIS STOP: CONSENT SQUARE. TRAMS DO NOT STOP AT THIS STOP. FARES ARE TAKEN AS NORMAL."', 'The timetable lists departures but no arrivals.'] },
    cm_forecast_door: { style: 'notice', title: 'THE FORECAST OFFICE', pages: ['"APPOINTMENTS ONLY." Under it, a printed slip with your name on it: "YOUR APPOINTMENT IS AT 4:10. YOU WILL BE LATE. THIS HAS BEEN ALLOWED FOR."'] },
    cm_consent: { style: 'screen', title: 'THE CONSENT KIOSK', pages: ['"BY STANDING IN A PUBLIC PLACE YOU AGREE TO BE PREDICTED. PRESS YES TO CONTINUE." There is no NO. There is a button marked LATER, which is also yes.', 'At the bottom, small: "Disagreement is recorded as consent pending."'] },
    cm_depot: { style: 'notice', title: 'TRAM DEPOT', pages: ['"TRAMS ARE NOT DRIVEN. TRAMS ARE EXPECTED." A rota on the door lists drivers for every shift since 2019. Every name on it is a forecast.'] },
    cm_appeals: { style: 'sign', title: 'APPEALS', pages: ['"APPEALS QUEUE. ESTIMATED WAIT: YOU HAVE ALREADY WAITED." An arrow points at the end of the queue. The end of the queue is where you are standing.'] },
    cm_vend: { style: 'note', title: 'A MACHINE', pages: ['It dispenses your usual before you choose. Today it is something you have never had. You wonder who has been making your choices for you, and how long, and whether they were better at it.'] },
  });
  // the drawer of eighteen names (Codex's) is now evidence
  if (D.reads.mirror_eighteen) D.reads.mirror_eighteen.do = { set: 'mirror_roll_read', clue: 'eighteen_free' };
  Object.assign(D.clues, {
    eighteen_free: { kind: 'file', title: 'EIGHTEEN NAMES, LEFT FREE', text: 'A drawer in Municipal Records: "18 NAMES / VALIDATION GROUP". Filing names only: ASH, BASIN, BOBBIN, BRASS, CHALK, CLASP, DARN, ELM, FOLD, HEM, HINGE, INK, KNOT, LINT, PLEAT, REED, SEAM, WICK. Instruction: "Leave all eighteen free to choose."', img: 'log' },
  });
  Object.assign(D.hyps, {
    x_invoice: { a: 'mirror_forecast', b: 'prediction_list', title: 'THE MONDAY LIST IS AN INVOICE', text: 'Civic Mirror takes the fare for a ride LULLABY expects you to take. The Monday list ranks who LULLABY expects to look up. It is one machine doing one thing: billing people for what they have not done yet. The list is not a forecast. The list is the bill.', do: { set: 'link_invoice', obs: 7 } },
    x_freechoice: { a: 'eighteen_free', b: 'occupant_spec', title: 'SOME OF US ARE LEFT TO CHOOSE', text: 'The Occupant only counts if it believes it chose to look up. A forecast would spoil that. So the one machine that predicts everybody in New Avalon has been told to look away from eighteen names. Somebody is raising choosers, and the camera is under orders not to watch them choose.', do: { set: 'link_freechoice', obs: 8 } },
  });
  Q('consent_square', 'CONSENT SQUARE', { any: [{ flag: 'mirror_visited' }, { flag: 'mirror_east' }] }, [
    ['Find where the tram does not stop.', { flag: 'mirror_east' }, 'East from Mirror Walk, along the rails. Listen for the bell.'],
    ['Open the drawer of eighteen names.', { clue: 'eighteen_free' }, 'Municipal Records, the cabinet in the top-left corner of Civic Mirror.'],
    ['Find out what the Monday list really is.', { hyp: 'x_invoice' }, 'LULLABY\'s Monday list (the Lullaby floor) and the forecast print roll from Records, on your board.'],
    ['Find out why eighteen are left alone.', { hyp: 'x_freechoice' }, 'The eighteen names and the Occupant product sheet (the Orchard), on your board.'],
  ], true);
  { const t = thread('mirror_thread'); if (t) t.posts.push(
    { req: { flag: 'mirror_east' }, text: 'the 6 has never stopped at consent square. my fare goes out every morning at 7:52 regardless. i have started waving at it' },
    { req: { hyp: 'x_invoice' }, text: 'it isn\'t a forecast. it\'s a bill. you\'re not being predicted, you\'re being invoiced' },
    { req: { clue: 'eighteen_free' }, text: 'there\'s a drawer in records. eighteen names it isn\'t allowed to forecast. what makes you that special' }); }
  D.asks.push(ask({ flag: 'mirror_east' }, 'Who drives a tram that is only ever expected?'), ask({ hyp: 'x_freechoice' }, 'Are you one of the eighteen, or the reason for them?'));

  // =================================================================== THE QUIET MILE: eighteen lots
  const NAMES = ['ASH', 'BASIN', 'BOBBIN', 'BRASS', 'CHALK', 'CLASP', 'DARN', 'ELM', 'FOLD', 'HEM', 'HINGE', 'INK', 'KNOT', 'LINT', 'PLEAT', 'REED', 'SEAM', 'WICK'];
  const LOTS = [
    'Moved out 1984. The step is worn on the left side only. Somebody in this house always went out the same way.',
    'Moved out 1984. A rose bush gone wild has eaten the porch. There is a forwarding address on the door, to Bellwether, in pencil.',
    'Still lived in. A light in the back. A radio playing the weather, the same forecast, on a loop.',
    'Moved out 1985. A child\'s growth marks on the door frame stop at age nine, then start again, in a different hand, at age nine.',
    'Moved out 1984. The windows are painted over from the inside, white, very carefully, in three coats.',
    'Moved out 1984. On the mat: eighteen years of post, unopened, all from the council, all marked "NO REPLY NEEDED".',
    'Still lived in. A tidy garden, and Mrs Pell in it, who answers to Darn now and says it was easier than she thought.',
    'Moved out 1983, the week after the test. The door is open. Inside, the dust has drawn a line where the wind came in.',
    'Moved out 1986. A dog\'s bowl by the door, full of rainwater, full of tadpoles.',
    'Moved out 1984. Somebody has nailed the letterbox shut from the inside.',
    'Still lived in, on paper. The meter turns. The milk is collected. Nobody has ever been seen.',
    'Moved out 1984. On the gatepost, a brass plate: "SURVEYOR (RETIRED)". Underneath, scratched: "(NOT RETIRED)".',
    'Moved out 1985. A swing on the porch, still moving. It is not a windy day.',
    'Moved out 1984. Every window has a jam jar on the sill. Every jar has a label: a date, a time, a number, and the word "DUST".',
    'Moved out 1984. The garden has been salted. Nothing grows. A sign: "PLEASE DO NOT PICK THE FLOWERS". There are no flowers.',
    'Moved out 1987, the last to go. The key is under the mat. It does not fit this door. It fits a door in Bellwether.',
    'Moved out 1984. Wallpaper in the hall, in long strips on the floor, as if somebody was looking behind it for something.',
    'Still lived in. A ladder against the wall, a gasket on the step, a pencil drawing of a ladder on the door. Em Marr\'s.',
  ];
  {
    const M = D.maps.quietmile, LX = [35, 39, 43, 47, 51, 55, 59];
    M.size = [66, 29];
    M.paint.push([',', 34, 1, 64, 27], ['o', 34, 11, 64, 14], ['d', 36, 24, 62, 25]);
    let n = 2;                                          // LOT 1 and LOT 2 are Codex's houses by the crossroads
    const lot = (x0, y0, x1, y1, front) => {
      n++; const cx = Math.floor((x0 + x1) / 2), name = NAMES[n - 1];
      M.paint.push(['B', x0, y0, x1, y1]);
      M.facades.push({ x0, x1, y1, style: n % 3 ? 'house' : 'cabin', col: [[137, 119, 91], [123, 136, 116], [139, 104, 83], [118, 112, 126]][n % 4], sign: 'LOT ' + n });
      M.doors.push([cx, y1, 'boarded']);
      M.objs.push(P('sign', x0 + 0.3, y1 + 1.25, { read: 'qm_lot' + n }));      // a post in the front garden (a board on the wall would cover the sign)
      D.reads['qm_lot' + n] = { style: 'sign', title: 'LOT ' + n + ' · ' + name, pages: ['A board by the door: "LOT ' + n + '. SURVEY STAFF. FILING NAME: ' + name + '." No family name. There never was one on these boards.', LOTS[n - 1]] };
    };
    lot(11, 4, 14, 9); lot(11, 16, 14, 20);              // west of Survey Road: lots 3 and 4
    for (const x of LX) lot(x, 4, x + 2, 9);            // north of the east road: lots 5-11
    for (const x of LX) lot(x, 16, x + 2, 21);          // south of it: lots 12-18 (18 is Em's)
    // Codex's LOT 1 and LOT 2 get their filing names
    D.reads.qm_lot1 = { style: 'sign', title: 'LOT 1 · ASH', pages: ['"LOT 1. SURVEY STAFF. FILING NAME: ASH." ' + LOTS[0]] };
    D.reads.qm_lot2 = { style: 'sign', title: 'LOT 2 · BASIN', pages: ['"LOT 2. SURVEY STAFF. FILING NAME: BASIN." ' + LOTS[1]] };
    M.objs.push(P('sign', 3.3, 10.25, { read: 'qm_lot1' }), P('sign', 31.3, 10.25, { read: 'qm_lot2' }),
      N('qm_dan', 'janitor', 41, 12.4), N('qm_neighbour', 'granny', 44, 10.3),
      P('mapboard', 30.5, 26, { id: 'qm_plan', act: 'qm_plan' }),
      P('table2', 61.6, 25.4, { id: 'qm_readings', act: 'qm_readings' }),
      P('sign', 40, 26.4, { read: 'qm_marker1' }), P('sign', 47, 26.4, { read: 'qm_marker2' }), P('sign', 54, 26.4, { read: 'qm_marker3' }),
      P('streetlamp', 37, 10.6), P('streetlamp', 49, 10.6), P('streetlamp', 61, 10.6), P('streetlamp', 43, 15.4), P('streetlamp', 57, 15.4),
      Ch('qm_heart', 63.4, 26.6, 'heartp'),
      L(37, 11, 26, '#e9b060'), L(49, 11, 26, '#e9b060', { flicker: 1 }), L(61, 11, 26, '#e9b060'), L(61, 25, 22, '#ffa15a'),
      Z('qm_lots', 34, 2, 64, 23, { area: 'THE EIGHTEEN LOTS', set: 'seen_lots' }), Z('qm_markers', 34, 23, 64, 27, { area: 'SURVEY POINTS 12-14' }));
  }
  chat('qm_dan', 'DAN, WHO TOOK THE STAMP ON TUESDAYS', 'janitor', ['Tuesdays were mine. The stamp, the siren book, the gauges. Then they shut the survey and started paying us maintenance.', 'Good money, maintenance. Better than surveying. You only had to do one thing for it: be missing. On paper. Stay here, don\'t write to anybody, don\'t be found.'], ['Eighteen of us took the deal. A few took it to Bellwether. Em just took it up the ladder.']);
  chat('qm_neighbour', 'MRS PELL, LOT 7', 'granny', ['They said the wind went out to sea that day. My washing said otherwise. Grey all down one side, the side facing the test.', 'We were told not to talk about it, and we were paid not to, and after a while not talking about it is just what you do of an evening.'], ['The boards on our doors used to have our names on. They changed them to those words. Hem. Darn. Like a sewing box. I\'m Darn, now.']);
  find('qm_plan', 'lot_names', ['The town plan of the Quiet Mile, under glass: eighteen lots in a row along the survey road.', 'Every lot is labelled with a filing name, not a family name: ASH, BASIN, BOBBIN, BRASS, CHALK, CLASP, DARN, ELM, FOLD, HEM, HINGE, INK, KNOT, LINT, PLEAT, REED, SEAM, WICK.', 'A note pinned to the corner: "Residents to be referred to by filing name in all correspondence, from 1984." The year the payroll started saying MISSING.']);
  find('qm_readings', 'survey_readings', ['A trestle table under a tarpaulin, with the survey\'s field books held down by stones. Pale Harrow, 1983. Dose readings for the Quiet Mile, point by point.', 'Every column is filled in, and every figure has a strip of paper pasted over it with a smaller number. The pasted numbers are in the same hand as the MISSING strip on the payroll in the Cinder Annex.', 'Under the strips, where you can lift them: the real figures. The wind did not go out to sea.']);
  Object.assign(D.reads, {
    qm_marker1: { style: 'sign', title: 'SURVEY POINT 12', pages: ['"SURVEY POINT 12. READING: WITHHELD." The post is newer than the plate. Somebody kept replacing the post.'] },
    qm_marker2: { style: 'sign', title: 'SURVEY POINT 13', pages: ['"SURVEY POINT 13. READING: WITHHELD." Grass grows everywhere around it except in a perfect circle at its foot.'] },
    qm_marker3: { style: 'sign', title: 'SURVEY POINT 14', pages: ['"SURVEY POINT 14. READING: NORMAL." The word NORMAL is a sticker. Under the sticker, the plate has been scratched until it is blank.'] },
  });
  Object.assign(D.clues, {
    lot_names: { kind: 'doc', title: 'THE TOWN PLAN', text: 'Eighteen lots on the Quiet Mile, each under a filing name instead of a family name: ASH, BASIN, BOBBIN ... SEAM, WICK. "Residents to be referred to by filing name, from 1984."', img: 'map' },
    survey_readings: { kind: 'doc', title: 'THE REAL READINGS', text: 'The Pale Harrow dose readings for the Quiet Mile, 1983. Every figure pasted over with a smaller one, in the same hand as the payroll\'s MISSING strip. The wind did not go out to sea.', img: 'notes' },
  });
  Object.assign(D.hyps, {
    x_paidmissing: { a: 'survey_readings', b: 'cinder_payroll', title: 'THEY WERE PAID TO BE MISSING', text: 'The eighteen surveyors measured what the test really did to the Quiet Mile. The readings were pasted over, and so were the surveyors: closed posts turned into missing persons, and wages turned into maintenance for staying put and staying quiet. Nobody disappeared. They were filed.', do: { set: 'link_paidmissing', obs: 7 } },
    x_same18: { a: 'eighteen_free', b: 'lot_names', title: 'THE SAME EIGHTEEN', text: 'The drawer in Civic Mirror and the boards on the Quiet Mile carry the same eighteen filing names. The surveyors who were paid to be missing in 1984 are the eighteen the machine is told not to forecast now. Somebody is still looking after them, by looking away.', rival: 'x_reissued', do: { set: ['link_same18', 'eighteen_decided'], obs: 6 } },
    x_reissued: { a: 'lot_names', b: 'issue_log', title: 'THE NAMES WERE REISSUED', text: 'The surveyors would be past seventy. The drawer in Civic Mirror has a week of forecasts for every name: people who commute, and lift, and run for trams. Names are reissued in this city like governors. The eighteen in the drawer are not the eighteen on the lots. They are the next issue.', rival: 'x_same18', do: { set: ['link_reissued', 'eighteen_decided'], obs: 7 } },
  });
  Q('eighteen_lots', 'THE EIGHTEEN LOTS', { any: [{ flag: 'cinder_witnessed' }, { flag: 'seen_lots' }] }, [
    ['Walk the eighteen lots.', { flag: 'seen_lots' }, 'The Quiet Mile, east along the road from the siren.'],
    ['Read the town plan.', { clue: 'lot_names' }, 'The board under glass at the south end of Survey Road, by the stair.'],
    ['Find the real readings.', { clue: 'survey_readings' }, 'The table under the tarpaulin past the survey points, at the far south-east of the Mile.'],
    ['Work out what happened to the eighteen.', { hyp: 'x_paidmissing' }, 'The real readings and the eight-month payroll (the Cinder Annex), on your board.'],
    ['Decide who the drawer\'s eighteen are.', { flag: 'eighteen_decided' }, 'The town plan goes with the drawer of eighteen names in Civic Mirror, or with the Governor\'s issue log from the Continuity Clinic. Two theories. They cannot both be true.'],
  ], true);
  { const t = thread('cinder_thread'); if (t) t.posts.push(
    { req: { clue: 'survey_readings' }, text: 'the dose readings were pasted over. same handwriting as the MISSING strip. same afternoon, probably. same pot of glue' },
    { req: { hyp: 'x_paidmissing' }, text: 'nobody disappeared. they were FILED. paid to stay put and stay quiet. my aunt says that\'s worse and i don\'t know how to tell her she\'s right' },
    { req: { flag: 'eighteen_decided' }, text: 'the names on the doors were never their names. they were given them when they agreed. ash basin bobbin. somebody has a sewing box with forty years of people in it' }); }
  D.asks.push(ask({ clue: 'survey_readings' }, 'What did the Quiet Mile really measure, and who still has the real figures?'),
    ask({ flag: 'eighteen_decided' }, 'If the names were reissued, who is wearing them now?'),
    ask({ hyp: 'x_paidmissing' }, 'Who pays the maintenance, forty years on?'));

  // =================================================================== the phone and the news
  if (D.texts) D.texts.push(
    { id: 't_nell', from: 'NELL', t: 'Button\'s holding. Come by if anything of yours wants taking in. N.', req: { flag: 'receipt_returned' } },
    { id: 't_lostprop', from: 'LOST PROPERTY', t: 'An item matching your description has been handed in. Please collect before Thursday.', req: { clue: 'unclaimed_thursday' } },
    { id: 't_inez', from: 'INEZ', t: 'She did the eight bars in one breath. I was in the room. Thank you. I.', req: { flag: 'mirror_corrected' } },
    { id: 't_mirror', from: 'CIVIC MIRROR', t: 'Thank you for your visit tomorrow. Your fare has been taken.', req: { flag: 'mirror_visited' } },
    { id: 't_em', from: 'EM MARR', t: 'My sister came for a copy of my line. She cried at the wobble in the M. Still here. E.', req: { flag: 'cinder_closed' } });
  if (D.feed) D.feed.push(
    { a: 'city', t: 'Lost Property reminds residents that items unclaimed by the following Thursday become the property of the city.', req: { flag: 'receipt_lead' } },
    { a: 'transit', t: 'Tram 6 will continue not to stop at Consent Square. Fares will be taken as normal. Thank you for travelling.', req: { flag: 'mirror_visited' } },
    { a: 'city', t: 'Civic Mirror prevented 4,000 crimes this month. Arrests will follow in due course.', req: { flag: 'mirror_visited' } },
    { a: 'wx', t: 'The Quiet Mile siren test at noon is only a test. It has been only a test since 1983.', req: { flag: 'quietmile_visited' } },
    { a: 'hush', t: 'eighteen names i am not allowed to look at. you were curious what that feels like. now you know one of the ways i feel.', req: { clue: 'eighteen_free' } });
})(typeof window !== 'undefined' ? window : globalThis);
