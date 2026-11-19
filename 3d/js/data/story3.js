// ============================================================================
// THE RABBIT HOLE: the main story, flourishing. The HUM network opens into many threads:
//   - DANA moves in after the rescue: she reads what you bring her (her lost notebook pages, the Board's
//     memos, the Board's nameplates) and turns it into the next lead
//   - THE FIVE CHAIRS: the five company bosses are the Board; take their nameplates and the Board's final
//     form is weaker for every empty chair
//   - THE 1983 SWITCH-ON: Project Nightcap, Gordo's numbers, the Mothman's memory
//   - TERMINAL ZERO: the Board's escape plan, opened with three nameplates
//   - character quests: Gordo's beans, Bigfoot's photo, the Mothman's lanterns, Margo's logbook
//   - three new story levels: THE LIBRARY BENEATH, PROJECT NIGHTCAP, TERMINAL ZERO
// Everything is fiction; the Board is a made-up company board.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const Q = (id, title, req, steps, side) => D.quests.push({ id, title, req, side: !!side, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const kit = (map, at, items, flags, o) => ({ map, at, st: Object.assign({ items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 12 }, o || {}) });

  Object.assign(D.items, {
    page: { name: 'NOTEBOOK PAGE', stack: true, desc: 'A torn page from Dana Vox\'s notebook, in tiny furious handwriting. She will want these back.' },
    memo: { name: 'BOARD MEMO', stack: true, desc: 'An internal memo from Avalon Holdings, stamped CONFIDENTIAL in a font that costs extra.' },
    seat: { name: 'BOARD NAMEPLATE', stack: true, desc: 'A brass nameplate from one of the five chairs at the Board\'s table, with a keycard taped to the back. Every empty chair makes the Board weaker.' },
    lantern: { name: 'MOTH LANTERN', stack: true, desc: 'An old lantern the Mothman\'s people lost. It is still faintly warm.' },
    goodbeans: { name: 'THE GOOD BEANS', desc: 'A can of NutriMax "Premium Heritage Beans". Gordo would cry.' },
    bigfootphoto: { name: 'A BLURRY PHOTO', desc: 'Site 9\'s only photo of Bigfoot. It is his bad side. All his sides are his bad side, he says.' },
    margolog: { name: 'THE FERRY LOGBOOK', desc: 'Margo\'s father\'s logbook, salvaged from the SS Glimmer. Every Thursday since 1983, the same five passengers.' },
    tuner: { name: 'GORDO\'S TUNER', desc: 'A hand-built radio tuner. It only picks up one station, and the station only reads one year: 1983.' },
  });

  // ------------------------------------------------------------------ placing story things inside levels (free corners, never in water or gas)
  const inPaint = (M, x, y, chs) => M.paint.some(op => chs.includes(op[0]) && op.length === 5 && x >= op[1] && x <= op[3] && y >= op[2] && y <= op[4]);
  const SPOTS = [[1.4, 7.4], [12.2, 7.4], [1.4, 1.4], [12.2, 1.4], [4, 7.6], [9.4, 7.6], [4, 1.4], [9.4, 1.4], [1.4, 4.4], [12.2, 4.4]];
  function place(mapId, roomIdx, obj) {
    const M = D.maps[mapId], r = M.rooms[roomIdx];
    for (const [rx, ry] of SPOTS) {
      const x = r.x0 + rx, y = r.y0 + ry;
      if (inPaint(M, Math.floor(x + 0.5), Math.floor(y + 0.5), ['~', 'G'])) continue;
      if (M.objs.some(o => (o.k === 'prop' || o.k === 'chest' || o.k === 'npc' || o.k === 'sensor' || o.k === 'exit' || o.k === 'door') && !o.wall && Math.hypot((o.x || 0) - x, (o.y || 0) - y) < 2.1)) continue;
      M.objs.push(Object.assign(obj, { x, y })); return obj;
    }
    throw new Error('no free spot in ' + mapId + ' room ' + roomIdx);
  }
  const lastRoom = id => D.maps[id].rooms.length - 1;
  const pickup = (map, room, id, kind, item, lines, extra) => {
    const sid = 'take_' + id, f = 'got_' + id;
    D.scripts[sid] = [{ if: { flag: f }, say: [extra && extra.after || 'Nothing else here.'] }].concat(extra && extra.need ? [{ if: { not: extra.need.flag }, say: extra.need.say }] : []).concat([{ say: lines, do: { give: item, set: f } }]);
    const o = P(kind, 0, 0, { id, act: sid, glint: Object.assign({ not: f }, extra && extra.need ? { flag: extra.need.flag } : {}) });
    if (typeof room === 'number') place(map, room, o); else { Object.assign(o, room); D.maps[map].objs.push(o); }
    D.storyItems = (D.storyItems || []).concat([{ map, id, item }]);
  };

  // Dana's notebook: six pages, scattered where she went before WAVE 9 caught her
  pickup('w9', 1, 'page1', 'papers', 'page', ['A torn notebook page, tucked behind a rack of human suits: "AVALON HOLDINGS, incorporated 1983. One week before the WAVE 9 tower first switched on. Coincidence? No."', '"-D."']);
  pickup('site9', 3, 'page2', 'papers', 'page', ['A notebook page in the records: "FIVE CHAIRS. A hotel. A snack factory. A film studio. A security firm. An order of architects. One table."', '"Who sits where? -D."']);
  pickup('film', 1, 'page3', 'papers', 'page', ['A notebook page between the props: "The HUM was tested first on volunteers at a sleep study in the woods. PROJECT NIGHTCAP. The Visitor Center has a staff door that is never staffed."', '"-D."']);
  pickup('hotel', 2, 'page4', 'papers', 'page', ['A notebook page under the buffet: "Every rumor in this town grows on top of a relay, like moss on a rock. The rumors are not lies. They are camouflage."', '"-D."']);
  pickup('draco', 2, 'page5', 'papers', 'page', ['A notebook page among the sun lamps: "There is an exit plan. TERMINAL ZERO. A runway under the city, for the day the HUM fails. You need the Board\'s keycards to get in."', '"-D."']);
  pickup('station', { x: 58.2, y: 36.2 }, 'page6', 'papers', 'page', ['Under the cot in the holding cell where Dana was kept: the last page. "I think they know I know.', 'If you are reading this, I was right about that too. Find the rest. Bring them to me. -D."']);

  // the Board's memos: eight of them, filed where nobody would look
  const MEMOS = [
    ['factory', 1, 'MEMO: "Q1 target: calm. Q2 target: calmer. Q3 target: snacks."'],
    ['cloud', 1, 'MEMO: "Re: the chemtrail rumor. Do not deny. Do not confirm. Sell cloud-shaped plushies."'],
    ['timelab', 1, 'MEMO: "Re: the lighthouse. Thursday tests well. Keep it Thursday."'],
    ['ghostship', 1, 'MEMO: "Every rumor costs us nothing and hides a relay. Encourage rumors. Hire forum posters (budget line: BURROW ACCOUNTS)."'],
    ['buried', 1, 'MEMO: "The owl stays. The owl tests well. The pyramid stays. The pyramid tests extremely well."'],
    ['floor33', 1, 'MEMO: "The moon set is not to be mentioned. Mention the moon set constantly, so nobody believes it."'],
    ['skyproj', 0, 'MEMO: "Weather: sponsored. Sky: pending legal review. Seam: do not look at the seam."'],
    ['mall', { x: 32, y: 29.4 }, 'MEMO: "If anyone pulls more than ten relays, activate TERMINAL ZERO. Pack snacks. Not ours."'],
  ];
  MEMOS.forEach(([map, room, text], i) => pickup(map, room, 'memo' + (i + 1), 'box', 'memo', ['A file box marked AVALON HOLDINGS, CONFIDENTIAL. One memo inside.', text]));

  // the five chairs: each company boss sits on the Board, and leaves a nameplate when they fall
  const SEATS = [['hotel', 'THE CHAIRMAN (THE BELLWETHER)'], ['floor33', 'THE GRAND ARCHITECT (THE ORDER)'], ['film', 'THE DIRECTOR (LUNAR PICTURES)'], ['site9', 'THE MAN IN BLACK (SECURITY)'], ['factory', 'THE QUALITY CONTROLLER (NUTRIMAX)']];
  SEATS.forEach(([lvl, who]) => pickup(lvl, lastRoom(lvl), 'seat_' + lvl, 'plaque', 'seat', ['A brass nameplate: "' + who + ' — CHAIR, AVALON HOLDINGS". A keycard is taped to the back.', 'One chair at the Board\'s table is empty now.'],
    { need: { flag: lvl + '_boss', say: ['A brass nameplate on a stand. Its owner is standing right there, and does not look like sharing.'] } }));

  // the Mothman's three lanterns, the good beans, the photo, the logbook
  pickup('grove', 0, 'lantern1', 'lamp', 'lantern', ['An old lantern on a hook, cold. Moth wings are painted on the glass.', 'You take it. The Mothman will want this.']);
  pickup('ghostship', 0, 'lantern2', 'lamp', 'lantern', ['A lantern lashed to the rail. Moth wings on the glass.', 'You take it.']);
  pickup('atlantis', 0, 'lantern3', 'lamp', 'lantern', ['A lantern half in the water. Moth wings on the glass. How did it get down here?', 'You take it.']);
  pickup('factory', 4, 'beans', 'box', 'goodbeans', ['A crate marked PREMIUM HERITAGE BEANS. One can left.', 'Gordo would cry.']);
  pickup('site9', 3, 'bigphoto', 'papers', 'bigfootphoto', ['A folder: "SUBJECT B. PHOTO 1 OF 1." It is very blurry. It is unmistakably Bigfoot.', 'You take it. He did say no photos.']);
  pickup('ghostship', 4, 'logbook', 'box', 'margolog', ['A waterlogged logbook: "FERRY GULL, CAPT. ABE (MARGO\'S DAD)". Every Thursday since 1983: five passengers, island run, no names.', 'Margo will want this.']);

  // ------------------------------------------------------------------ Dana moves in (after the rescue)
  D.maps.home.objs.push(N('danahome', 'dana', 12, 8.0, { if: { flag: 'rescued' } }));
  D.scripts.danahome = [
    { if: { has: { page: 6 }, not: 'notebook_done' }, who: 'DANA VOX', say: ['My notebook. All six pages. Where did you- never mind. I know where. I wrote them.', 'Avalon Holdings. Five chairs. The 1983 switch-on. Terminal Zero. It was all there, I just never got to read it in one place.', 'Here. Take this. I found it in the WAVE 9 cell. It\'s yours more than mine.'], do: { set: 'notebook_done', clue: 'dana_notebook', give: 'heartc' } },
    { if: { has: { memo: 8 }, not: 'memos_done' }, who: 'DANA VOX', say: ['Eight memos. "Encourage rumors." "Hire forum posters." "Do not look at the seam."', 'They didn\'t hide the truth under lies. They hid it under a pile of OTHER truths. That\'s worse. That\'s smart.', 'This is the story. This is the front page.'], do: { set: 'memos_done', clue: 'memo_file' } },
    { if: { has: { seat: 5 }, not: 'chairs_done' }, who: 'DANA VOX', say: ['Five nameplates. Five empty chairs.', 'Whatever is waiting at the top of that tower, it is alone now. Go. I\'ll be right here, writing it down.'], do: { set: 'chairs_done' } },
    { if: { not: 'met_danahome' }, who: 'DANA VOX', say: ['I hope you don\'t mind. My place has police tape on it, and yours has... a corkboard.', 'Here\'s what I know: I lost six pages of my notebook running from WAVE 9. They\'re out there, wherever I went. Bring them back and I can put the whole thing together.', 'And if you find anything stamped AVALON HOLDINGS, I want to read it.'], do: { set: ['met_danahome', 'notebook_quest'] } },
    { if: { has: { node: 12 } }, who: 'DANA VOX', say: ['Twelve relays. The tower is starving. Climb it.'] },
    { who: 'DANA VOX', say: ['Relays, pages, memos, nameplates. Bring me anything. I read fast.', 'And sleep sometimes. You have a bed. I\'ve checked.'] },
  ];

  // ------------------------------------------------------------------ the character quests
  D.scripts.gordo.unshift(
    { if: { item: 'goodbeans' }, who: 'GORDO', say: ['Is that... PREMIUM HERITAGE? From the factory itself?', '*sniff* Kid. Take this. My tuner. It only gets one station, and the station only ever reads one year.', '"Nineteen eighty-three. Nineteen eighty-three." Ever since the night the tower switched on.'], do: { take: 'goodbeans', give: 'tuner', clue: 'number_station', set: 'beans_done' } },
    { if: { flag: 'met_gordo', not: ['beans_quest', 'beans_done'] }, who: 'GORDO', say: ['You know what I miss? The GOOD beans. NutriMax made them. Premium Heritage. They stopped selling them to the public.', 'If you ever end up inside that factory, check packaging. One can. For an old man.'], do: { set: 'beans_quest' } },
  );
  D.scripts.bigfoot.unshift(
    { if: { item: 'bigfootphoto' }, who: 'BIGFOOT', say: ['...', 'That is the only photo. You brought it back.', 'Nobody has ever brought anything back. Here. We find these in the woods. You need them more.'], do: { take: 'bigfootphoto', give: 'heartc', set: 'photo_done' } },
    { if: { flag: 'met_bigfoot', not: ['photo_quest', 'photo_done'] }, who: 'BIGFOOT', say: ['They have a photo of me. At that Site 9, on the islands. My bad side.', 'Bring it to me and I will owe you. Bigfoot pays his debts. Slowly. But he pays.'], do: { set: 'photo_quest' } },
  );
  D.scripts.mothman.unshift(
    { if: { has: { lantern: 3 } }, who: 'THE MOTHMAN', say: ['Our lanterns. All three.', 'We lit these the night the tower first hummed. 1983. Every moth in the county flew to the light at once, and then the light was gone, and the hum was everywhere.', 'Remember that night for us. And take this, little light.'], do: { take: ['lantern', 'lantern', 'lantern'], give: 'heartc', clue: 'moth_sighting', set: 'lanterns_done' } },
    { if: { flag: 'met_mothman', not: ['lantern_quest', 'lanterns_done'] }, who: 'THE MOTHMAN', say: ['Three of our lanterns were carried off. One to the grove of the owl, one to the drowned ship, one to the city under the sea.', 'Bring them home, and I will tell you about 1983.'], do: { set: 'lantern_quest' } },
  );
  D.scripts.margo.unshift(
    { if: { item: 'margolog' }, who: 'MARGO', say: ['That\'s Dad\'s logbook. From the Glimmer. I thought it was gone.', '"Every Thursday since 1983: five passengers. Island run. No names." Five passengers. Huh. Five chairs, Dana would say.', 'Thank you. Truly. Here.'], do: { take: 'margolog', give: 'heartc', clue: 'ferry_ledger', set: 'margo_done' } },
    { if: { flag: 'met_margo', not: ['margo_quest', 'margo_done'] }, who: 'MARGO', say: ['My dad ran this ferry before me. His logbook went down with the SS Glimmer, out past the beach.', 'If you\'re ever on that wreck, find the captain\'s cabin. Bring it home?'], do: { set: 'margo_quest' } },
  );

  // ------------------------------------------------------------------ three new story levels
  D.buildLevel({ id: 'beneath', name: 'THE LIBRARY BENEATH', place: 'THE LIBRARY BENEATH (PUBLIC LIBRARY)', theme: 'library', dark: 0.7, lightCol: '#ffd890', flicker: 1,
    entry: { map: 'library', at: 'beneathstairs', walk: false, kind: 'stairsdown', x: 24.2, y: 15.2, sx: 25.8, sy: 15.2, sdir: 'right', label: 'DESCEND' },
    rooms: [
      { name: 'THE STACKS THAT GO DOWN', floor: 'w', foes: ['pagegolem', 'rat', 'rat'], gate: 'open', props: [['bookshelf', 2, 1.2, { read: 'lb_stacks' }], ['bookshelf', 11.5, 1.2]] },
      { name: 'THE CATALOG MAZE', floor: 'c', foes: ['pagegolem'], gate: 'levers', levers: { order: [2, 0, 1], plaque: 'lb_plaque' }, props: [['catalog', 2, 7.4, { read: 'lb_catalog' }]] },
      { name: 'THE READING ROOM OF ALEXANDRIA', floor: 'w', dark: 0.82, foes: ['pagegolem', 'pagegolem'], gate: 'sensors',
        clue: ['readtable', 11.4, 7.2, 'lost_index', ['An index of every book ever lost: "THE LIBRARY OF ALEXANDRIA (ALL OF IT). 14 YEARS OF YOUR OVERDUE BOOK. THE CHARTER OF AVALON HOLDINGS, 1983."', 'Next to the last one: "FILED: RESTRICTED-RESTRICTED. DO NOT LEND."']] },
      { name: 'THE WET ARCHIVE', floor: 'w', swim: true, foes: ['rat'], gate: 'open' },
      { name: 'THE RESTRICTED-RESTRICTED SECTION', floor: 'c', clue: ['bookshelf', 11.4, 7.2, 'board_roster', ['The Charter of Avalon Holdings, 1983. Five chairs: "THE HOST (a hotel). THE SUPPLIER (a snack maker). THE STORYTELLER (a film studio). THE GUARD (security). THE BUILDER (an order of architects)."', '"Purpose: one calm city. Instrument: the HUM."']] },
    ],
    boss: ['latefee', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], hyp: 'h_roster', kit: kit('library', 'beneathstairs', { libcard: true, crowbar: true }, { lib_secret: true }) });
  D.buildLevel({ id: 'nightcap', name: 'PROJECT NIGHTCAP', place: 'PROJECT NIGHTCAP (VISITOR CENTER)', theme: 'lab', dark: 0.66, lightCol: '#c8e8ff', flicker: 1, music: 'tense',
    entry: { map: 'visitor', at: 'staffhatch', walk: false, kind: 'hatch', x: 10, y: 1.1, sx: 10, sy: 2.6, needs: { item: 'camera' }, deny: 'staffdeny', label: 'ENTER' },
    rooms: [
      { name: 'THE WAITING ROOM', floor: 't', foes: ['orderbot'], gate: 'open', props: [['couch', 3, 7.4], ['plant', 12, 1.4]], walls: [['poster', 6.5, { read: 'nc_poster' }]] },
      { name: 'THE DORMITORY', floor: 'c', foes: ['orderbot', 'orderbot'], gate: 'clear', props: [['cot', 1.6, 1.4, { read: 'nc_cot' }], ['cot', 4.2, 1.4], ['cot', 11.6, 1.4]] },
      { name: 'THE LISTENING ROOM', floor: 't', dark: 0.82, foes: ['tvhead', 'orderbot'], gate: 'sensors',
        clue: ['cabinet', 2, 7.2, 'nightcap_file', ['PROJECT NIGHTCAP, OCTOBER 1983: "Volunteers exposed to the HUM for 8 hours. Results: calm, agreeable, unusually good at bingo."', '"Approved for city-wide broadcast. Switch-on: the night of the first Thursday."']] },
      { name: 'THE FLOAT TANK', floor: 'n', swim: true, foes: ['orderbot'], gate: 'open' },
      { name: 'THE DREAM LAB', floor: 'k', clue: ['monitor', 11.4, 7.2, 'volunteer_list', ['The volunteer list. Every name has a note: "FOLLOW-UP: NONE NEEDED. SUBJECT VERY CALM."', 'The last volunteer signed in as "D. VOX (PRESS)". Dana was here.']] },
    ],
    boss: ['sandman', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], hyp: 'h_1983', kit: kit('visitor', 'staffhatch', {}) });
  D.buildLevel({ id: 'zero', name: 'TERMINAL ZERO', place: 'TERMINAL ZERO (UNDERCITY)', theme: 'military', dark: 0.6, lightCol: '#e0f0ff',
    entry: { map: 'under', at: 'zerodoor', x: 0, y: 15, th: 2, sx: 4.6, sy: 15.5, sdir: 'right', needs: { has: { seat: 3 } }, deny: 'zerodeny', paint: [['n', 0, 15, 3, 16]] },
    rooms: [
      { name: 'THE BAGGAGE TUNNEL', floor: 'm', foes: ['suit', 'rat', 'rat'], gate: 'open', props: [['crate', 1.6, 1.4], ['crate', 12, 7.4]] },
      { name: 'CHECK-IN', floor: 't', foes: ['mib', 'suit'], gate: 'clear', props: [['ticketdesk', 6.5, 1.2, { read: 'tz_checkin' }]] },
      { name: 'SECURITY', floor: 'n', foes: ['guard', 'guard'], gate: 'sensors', walls: [['wallscreens', 6.5, { read: 'tz_screens' }]] },
      { name: 'THE DEPARTURE LOUNGE', floor: 'c', foes: ['mib', 'mib', 'suit'], gate: 'key', props: [['couch', 2, 7.4], ['couch', 11.5, 7.4]],
        clue: ['table2', 11.6, 1.6, 'escape_plan', ['A folder on a lounge table: "TERMINAL ZERO. In the event of HUM failure, the Board departs. Destination: the islands, then [REDACTED]."', '"Do not wait for the public. The public will be awake."']] },
      { name: 'THE GATE', floor: 'k', foes: ['guard', 'suit'], gate: 'levers', levers: { order: [0, 1, 2], plaque: 'tz_plaque' } },
      { name: 'THE RUNWAY UNDER THE CITY', floor: 'p', clue: ['sign', 11.4, 7.2, 'flight_manifest', ['A departures board, one flight: "BOARD 1 — DESTINATION: THE EDGE. STATUS: DELAYED (RELAYS FAILING)."', 'Five seats booked. How many are still filled?']] },
    ],
    boss: ['luggage', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], hyp: 'h_escape', kit: kit('under', 'zerodoor', { crowbar: true, seat: 3 }) });

  // ------------------------------------------------------------------ evidence and theories
  Object.assign(D.clues, {
    dana_notebook: { kind: 'doc', title: 'DANA\'S NOTEBOOK', text: 'All six pages, back together: Avalon Holdings (1983), five chairs, Project Nightcap, relays under rumors, Terminal Zero.', img: 'notes' },
    memo_file: { kind: 'doc', title: 'THE BOARD MEMOS', text: 'Eight memos: "Encourage rumors." "Hire forum posters." "Do not look at the seam." The truth, hidden under a pile of other truths.', img: 'stub' },
    number_station: { kind: 'file', title: 'THE ONE-YEAR STATION', text: 'Gordo\'s tuner picks up one station. It reads one year, over and over: 1983.', img: 'wave' },
    moth_sighting: { kind: 'statement', title: 'THE NIGHT OF THE MOTHS', text: 'In 1983, every moth in the county flew to the tower\'s light at once. Then the light went out and the hum was everywhere.', img: 'lights' },
    ferry_ledger: { kind: 'doc', title: 'THE FERRY LOGBOOK', text: 'Every Thursday since 1983: five passengers, island run, no names.', img: 'log' },
    lost_index: { kind: 'doc', title: 'THE INDEX OF LOST BOOKS', text: '"THE CHARTER OF AVALON HOLDINGS, 1983. FILED: RESTRICTED-RESTRICTED."', img: 'notes' },
    board_roster: { kind: 'doc', title: 'THE CHARTER OF AVALON HOLDINGS', text: 'Five chairs: the Host (a hotel), the Supplier (snacks), the Storyteller (films), the Guard (security), the Builder (architects).', img: 'stub' },
    nightcap_file: { kind: 'doc', title: 'PROJECT NIGHTCAP', text: 'October 1983: volunteers, eight hours of HUM. "Calm, agreeable, unusually good at bingo." Approved for the whole city.', img: 'notes' },
    volunteer_list: { kind: 'doc', title: 'THE VOLUNTEER LIST', text: 'The last volunteer to sign in: "D. VOX (PRESS)."', img: 'log' },
    escape_plan: { kind: 'doc', title: 'TERMINAL ZERO', text: '"In the event of HUM failure, the Board departs. Do not wait for the public. The public will be awake."', img: 'stub' },
    flight_manifest: { kind: 'doc', title: 'BOARD 1', text: '"DESTINATION: THE EDGE. STATUS: DELAYED (RELAYS FAILING)." Five seats booked.', img: 'stub' },
  });
  Object.assign(D.hyps, {
    h_roster: { a: 'lost_index', b: 'board_roster', title: 'THE BOARD HAS FIVE CHAIRS', text: 'Avalon Holdings was founded in 1983 by five companies: a hotel, a snack maker, a studio, a security firm and an order of architects. You have met all five bosses.', do: { set: 'know_chairs', obs: 3 } },
    h_1983: { a: 'nightcap_file', b: 'volunteer_list', title: 'THE HUM WAS SWITCHED ON IN 1983', text: 'Tested on volunteers in the woods, approved, and switched on city-wide on the first Thursday of November 1983. Dana was digging into Nightcap when WAVE 9 took her.', do: { set: 'know_1983', obs: 3 } },
    h_moths: { a: 'number_station', b: 'moth_sighting', title: 'THE NIGHT EVERYTHING WENT QUIET', text: 'The station still reads 1983, and the moths still remember the night the light went out. The HUM did not arrive; it was switched on, and everyone forgot.', do: { set: 'know_night', obs: 2 } },
    h_ferry: { a: 'ferry_ledger', b: 'flight_manifest', title: 'THE BOARD RIDES THE FERRY', text: 'Five passengers, every Thursday since 1983. Five seats on Board 1. The Board has been commuting to the islands all along, and they mean to run past them, to the edge.', do: { set: 'know_ferry', obs: 3 } },
    h_escape: { a: 'escape_plan', b: 'flight_manifest', title: 'THE BOARD PLANNED TO RUN', text: 'Terminal Zero is the Board\'s escape hatch, for the day the relays fail. That day is coming. You are bringing it.', do: { set: 'escape_known', obs: 3 } },
  });

  // ------------------------------------------------------------------ the quests (the TASKS list)
  Q('chairs', 'THE FIVE CHAIRS', { any: [{ flag: 'hum_lead' }, { flag: 'know_chairs' }, { has: { seat: 1 } }] }, [
    ['Find out who sits on the Board.', { flag: 'know_chairs' }, 'Dana\'s notes mention a 1983 charter. Lost books end up in the Library Beneath (stairs in the library\'s secret room).'],
    ['Empty the five chairs: take each boss\'s nameplate.', { has: { seat: 5 } }, 'The Chairman (Hotel Bellwether), the Grand Architect (33rd Floor), the Director (Lunar Pictures), the Man in Black (Site 9), the Quality Controller (NutriMax).'],
    ['Tell Dana.', { flag: 'chairs_done' }, 'She is at your apartment, once you have got her out of WAVE 9.'],
  ]);
  Q('notebook', 'DANA\'S NOTEBOOK', { flag: 'rescued' }, [
    ['Find the six pages Dana lost.', { has: { page: 6 } }, 'Warehouse 9, Site 9, Lunar Pictures, the Hotel Bellwether, the Draco Depths, and the WAVE 9 holding cell. They sparkle.'],
    ['Bring them to Dana, at your apartment.', { flag: 'notebook_done' }, 'She moved in after the rescue.'],
  ]);
  Q('memos', 'THE BOARD MEMOS', { any: [{ flag: 'met_danahome' }, { has: { memo: 1 } }] }, [
    ['Find the eight Avalon Holdings memos.', { has: { memo: 8 } }, 'File boxes marked CONFIDENTIAL: NutriMax, the Cloud Station, the Time Lab, the SS Glimmer, the Buried City, the 33rd Floor, the Sky Projector, mall security.'],
    ['Show them to Dana.', { flag: 'memos_done' }, 'She is at your apartment, once you have got her out of WAVE 9.'],
  ], true);
  Q('y1983', 'THE 1983 SWITCH-ON', { any: [{ has: { page: 3 } }, { flag: 'nightcap_in' }, { clue: 'number_station' }, { clue: 'moth_sighting' }] }, [
    ['Find Project Nightcap.', { flag: 'nightcap_in' }, 'Behind the Visitor Center\'s staff door, which has a light-sensor lock (camera).'],
    ['Find out what Nightcap proved.', { hyp: 'h_1983' }, 'The Nightcap file and the volunteer list.'],
    ['Ask the ones who remember the night it switched on.', { hyp: 'h_moths' }, 'Gordo\'s tuner (bring him the good beans) and the Mothman (bring back his three lanterns).'],
  ]);
  Q('zero', 'TERMINAL ZERO', { any: [{ has: { seat: 1 } }, { clue: 'dana_notebook' }, { has: { page: 5 } }] }, [
    ['Get three of the Board\'s keycards (nameplates).', { has: { seat: 3 } }, 'Each of the five company bosses carries one.'],
    ['Find the blast door at the far west end of the Undercity.', { flag: 'zero_in' }, 'Through the plaza or park manhole.'],
    ['Stop the Board\'s getaway.', { flag: 'zero_boss' }, 'Something is guarding the runway.'],
    ['Connect it on your board.', { hyp: 'h_escape' }, 'The escape plan and the manifest.'],
    ['Work out where they have been going every Thursday.', { hyp: 'h_ferry' }, 'Margo\'s father\'s logbook (from the SS Glimmer) and the manifest.'],
  ]);
  Q('beans', 'BEANS FOR GORDO', { flag: 'beans_quest' }, [['Find the good beans.', { item: 'goodbeans' }, 'NutriMax packaging.'], ['Bring them to Gordo.', { flag: 'beans_done' }, 'On the Outer Islands pier.']], true);
  Q('photo', 'NO PHOTOS', { flag: 'photo_quest' }, [['Find Bigfoot\'s photo.', { item: 'bigfootphoto' }, 'Site 9\'s records room.'], ['Give it back.', { flag: 'photo_done' }, 'His camp in the Moth Woods.']], true);
  Q('lanterns', 'LANTERNS FOR THE MOTH', { flag: 'lantern_quest' }, [['Find the three moth lanterns.', { has: { lantern: 3 } }, 'The Owl Grove trailhead, the SS Glimmer\'s deck, the Atlantis stairs.'], ['Bring them to the Mothman.', { flag: 'lanterns_done' }, 'The Moth\'s perch.']], true);
  Q('logbook', 'THE FERRY LOGBOOK', { flag: 'margo_quest' }, [['Find Margo\'s father\'s logbook.', { item: 'margolog' }, 'The SS Glimmer, captain\'s cabin.'], ['Bring it to Margo.', { flag: 'margo_done' }, 'At the island pier.']], true);
  Q('beneath', 'THE LIBRARY BENEATH', { any: [{ flag: 'lib_secret' }, { flag: 'beneath_in' }] }, [
    ['Go down the stairs in the library\'s secret room.', { flag: 'beneath_in' }, 'Behind the sliding bookshelf.'],
    ['Find the index of lost things.', { clue: 'lost_index' }, 'The reading room (three lenses).'],
    ['Get past the Late Fee.', { flag: 'beneath_boss' }, 'The catalog maze: read the plaque.'],
    ['Connect it on your board.', { hyp: 'h_roster' }, 'The index and the charter.'],
  ], true);

  // ------------------------------------------------------------------ texts
  Object.assign(D.scripts, {
    staffdeny: [{ say: ['STAFF ONLY. The door has a light sensor instead of a handle, like the one at City Hall.', 'The ranger is very busy looking at anything except this door.'] }],
    zerodeny: [{ say: ['A blast door at the end of the tunnel: "TERMINAL ZERO. BOARD MEMBERS ONLY."', 'Three keycard slots. You would need three of the Board\'s keycards. The five company bosses each carry one.'] }],
  });
  D.scripts.ranger.unshift({ if: { flag: 'nightcap_in', not: 'ranger_nightcap' }, who: 'RANGER', say: ['You went through the staff door.', '...I was a volunteer. 1983. I have been very calm ever since. I would like to stop being calm now, please.'], do: { set: 'ranger_nightcap' } });
  D.scripts.librarian.unshift({ if: { flag: 'beneath_in', not: 'ferris_beneath' }, who: 'MS. FERRIS', say: ['You found the library under the library.', 'Every book ever lost ends up down there. Including the overdue ones. ESPECIALLY the overdue ones.'], do: { set: 'ferris_beneath' } });
  Object.assign(D.reads, {
    lb_stacks: { style: 'book', title: 'A LOST BOOK', pages: ['"THE COMPLETE WORKS OF SOMEONE (VOL. 1 OF 900)". Due back: 48 BC.', 'There is a fine. You do not want to know the fine.'] },
    lb_catalog: { style: 'paper', title: 'THE CATALOG', pages: ['Every card says LOST. One drawer is labeled "LOST, ON PURPOSE".', 'That drawer is locked.'] },
    lb_plaque: { style: 'plaque', title: 'THE DEWEY PLAQUE', pages: ['"RIGHT SHELF FIRST (900s, HISTORY), THEN THE LEFT (000s, GENERAL), THEN THE MIDDLE (500s, SCIENCE)."', 'Someone has written: "who files like this"'] },
    nc_poster: { style: 'poster', title: 'A VOLUNTEER POSTER', pages: ['"FREE SLEEP STUDY! $40 AND A SANDWICH. FEEL CALM. FEEL GREAT. FEEL NOTHING."', 'Dated October 1983.'] },
    nc_cot: { style: 'paper', title: 'A NOTE ON A COT', pages: ['"Day 3: very calm. Day 4: very, very calm. Day 5: bingo."', 'The handwriting gets neater every day.'] },
    tz_checkin: { style: 'paper', title: 'CHECK-IN', pages: ['FLIGHT BOARD 1. PASSENGERS: 5. LUGGAGE: "THE SKY (PENDING)".', 'Check-in closes when the relays fail.'] },
    tz_screens: { style: 'screen', title: 'SECURITY SCREENS', pages: ['RELAYS ONLINE: FALLING. BOARD STATUS: ANXIOUS.', 'A blinking line: "SOMEONE IS PULLING THEM ONE BY ONE."'] },
    tz_plaque: { style: 'plaque', title: 'BOARDING ORDER', pages: ['"BOARDING: LEFT DOOR, THEN CENTER, THEN RIGHT. NO EXCEPTIONS. NOT EVEN FOR THE CHAIRMAN."'] },
  });
  Object.assign(D.text, { latefee: ['OVERDUE', 'PAY UP', 'SHHH', 'FOURTEEN YEARS'] });
})(typeof window !== 'undefined' ? window : globalThis);
