// ============================================================================
// THE RABBIT HOLE: CALM 2.0. What the people upstairs do once the HUM is switched off (flag hum_solved).
// Within a week every street has a screen with an eye on it and a camera on a pole, drones cross the sky,
// and armed machines stand on the corners. Behind it:
//   CALMWATER: THE WATCH FLOOR   (the Exchange) the city's cameras, every face on file. Reward: THE DECK.
//   THE LEDGER BUILDING: LULLABY (the Exchange, needs the deck) the model that reads everything, writes the
//                                 scares, and ranks who will "look up" next. The Committee's offerings are its list.
// New ways to play (game.js): the DECK hacks terminals and public screens (robots in the room reboot and take
// more damage, cameras go dark); cameras sweep a cone and call hunter drones if they hold you in it; the
// camera flash blinds a camera.
// Nothing here is an ending: LULLABY is one copy, and nobody can say who works for whom (two rival theories).
// Every company, office and system here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, A = D.maps.avalon;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const Q = (id, title, req, steps, side) => D.quests.push({ id, title, req, side: !!side, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const kit = (map, at, items, flags) => ({ map, at, st: { items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 18, weapon: 'bat' } });
  const BIG = [26, 15], LATE = { flag: 'hum_solved' };

  Object.assign(D.items, {
    deck: { name: 'THE DECK', desc: 'A Calmwater field handset with the lock filed off. Hold it to a terminal or a public screen (F) and it talks machine: robots in the room reboot and their plating opens, and the cameras go dark for a while.' },
  });
  Object.assign(D.props, { terminal: { w: 6, h: 4 }, bigscreen: { w: 21, h: 3 }, campole: { w: 2.4, h: 2.4 }, robotbay: { w: 6, h: 4 } });

  // ------------------------------------------------------------------ the machines
  const brawl = o => Object.assign({ ai: 'brawler', r: 2.3, speed: 28, sight: 80, reach: 9, windup: 0.42, lunge: 94, lungeT: 0.19, dmg: 1, recover: 0.55, cd: [0.35, 0.9], weight: 1.1, coins: [3, 6], robot: true }, o);
  const shoot = o => Object.assign({ ai: 'shooter', r: 2.4, speed: 22, sight: 80, near: 24, far: 44, windup: 0.7, dart: 96, dartR: 1.1, dmg: 1, cd: [1.3, 2.1], range: 62, reach: 8, weight: 1.2, coins: [3, 6], robot: true }, o);
  const float = o => Object.assign({ ai: 'floater', r: 2.2, speed: 16, sight: 72, orbit: 26, windup: 0.75, ring: { vr: 34, max: 30, th: 2.2 }, dmg: 1, cd: [2.2, 3.0], weight: 0.6, fly: true, coins: [1, 3], robot: true }, o);
  Object.assign(C.foes, {
    pacifier: brawl({ name: 'PACIFIER', hp: 6, r: 2.6, speed: 25, lunge: 104, lungeT: 0.21, windup: 0.5, recover: 0.65, weight: 2.2 }),
    gunbot: shoot({ name: 'GUN WALKER', hp: 5, speed: 20, dart: 104, cd: [1.2, 1.9], weight: 1.8 }),
    turret: shoot({ name: 'SENTRY GUN', hp: 4, speed: 0, dart: 108, cd: [1.5, 2.2], range: 70, weight: 60, coins: [2, 4] }),
    huntdrone: float({ name: 'HUNTER DRONE', hp: 2, speed: 20 }),
    peacekeeper: brawl({ boss: true, name: 'PEACEKEEPER MK I', hp: 34, r: 4.4, speed: 22, sight: 99, reach: 14, windup: 0.6, lunge: 126, lungeT: 0.24, recover: 0.65, cd: [0.35, 0.85], weight: 7, coins: [0, 0], summon: { type: 'gunbot', n: 2 }, enrage: { at: 0.3, speed: 32, cd: [0.2, 0.5] } }),
    lullaby: float({ boss: true, name: 'LULLABY', hp: 34, r: 4.6, speed: 17, sight: 99, orbit: 30, windup: 0.8, ring: { vr: 32, max: 50, th: 2.6, gap: 1.1 }, cd: [1.5, 2.3], weight: 5, coins: [0, 0], summon: { type: 'huntdrone', n: 3 }, enrage: { at: 0.3, cd: [1.0, 1.6] } }),
  });
  const CAM = (a, o) => ({ cam: Object.assign({ a, sweep: 0.9, len: 40, n: 2, max: 1 }, o) });

  // ------------------------------------------------------------------ CALMWATER: THE WATCH FLOOR (opens when the HUM is off; the reward is the deck)
  D.buildLevel({ id: 'watchfloor', name: 'CALMWATER: THE WATCH FLOOR', place: 'CALMWATER CIVIC SAFETY (THE EXCHANGE)', theme: 'watch', dark: 0.62, lightCol: '#9adcff', flicker: 1, wallH: 12, room: BIG, music: 'tense',
    scatter: [['server', 2], ['monitor', 1]],
    entry: { map: 'avalon', at: 'watchdoor', x: 327, y: 20, sx: 327.5, sy: 21.6, needs: LATE, deny: 'watchdeny', paint: [['D', 327, 20, 327, 20]] },
    rooms: [
      { name: 'THE LOBBY (YOUR CITY, WATCHED OVER)', floor: 't', foes: ['pacifier', 'pacifier'], gate: 'clear',
        props: [['reception', 6, 2.6, { read: 'wf_desk' }], ['campole', 20, 2.6, CAM(Math.PI * 0.62)], ['plant', 5, 12.2], ['bench', 19, 12.4]], walls: [['wallscreens', 17, { read: 'wf_lobbywall' }], ['poster', 8, { read: 'wf_poster' }]] },
      { name: 'THE WALL', floor: 'n', foes: ['gunbot', 'gunbot', 'huntdrone', 'huntdrone'], gate: 'sensors',
        props: [['monitor', 5, 2.6, { read: 'wf_feed1' }], ['monitor', 21, 2.6, { read: 'wf_feed2' }], ['monitor', 5, 12.2]], walls: [['wallscreens', 6, {}], ['wallscreens', 18, { read: 'wf_wall' }]],
        clue: ['papers', 20, 12.4, 'feed_index', ['A printed index of every camera in New Avalon, by number. It is the thickness of a phone book. Streets. Stairwells. Shops. Kitchens. Bedrooms are listed too, as "SMART SPEAKER, VIDEO-CAPABLE".', 'Feed number 1 is not a street. Feed number 1 is a desk with a computer and a corkboard with red string on it. It has been feed number 1 since the night you opened the Burrow.']] },
      { name: 'THE LISTENING FLOOR', floor: 'k', foes: ['pacifier', 'pacifier', 'gunbot', ['turret', 21.4, 3.4]], gate: 'key', chest: ['heartp', 23.6, 12.6, false],
        props: [['cubicle', 6, 2.8, { read: 'wf_cubicle' }], ['cubicle', 19, 2.8], ['tapereel', 5, 12.2, { read: 'wf_tapes' }], ['campole', 19, 12.2, CAM(-Math.PI * 0.55)]], walls: [['notice', 12, { read: 'wf_notice' }]] },
      { name: 'THE FACE LIBRARY', floor: 'n', foes: ['huntdrone', 'huntdrone', 'huntdrone', 'pacifier'], gate: 'levers', levers: { order: [1, 2, 0], plaque: 'wf_plaque' },
        props: [['server', 21, 2.6], ['server', 5, 12.2], ['server', 8.6, 12.2, { read: 'wf_faces' }], ['server', 21, 12.2]],
        clue: ['papers', 17, 12.6, 'face_library', ['A drawer of index cards, one per face in the city, each with a number: the CURIOSITY SCORE. Yours is 94. The city average is 6.', 'A second drawer, much smaller. Two hundred faces, all with the same stamp where the score should be: "EXEMPT. DO NOT TRACK. DO NOT RECORD WITHOUT THE FACE ON."']] },
      { name: 'THE DRONE HANGAR', floor: 'm', foes: ['huntdrone', 'huntdrone', 'huntdrone', 'huntdrone', ['turret', 4.6, 3.4], ['turret', 21.4, 11.6]], gate: 'clear',
        props: [['robotbay', 8, 2.6, { read: 'wf_bay' }], ['robotbay', 18, 2.6], ['crate', 5, 12.2], ['crate', 17, 12.2]], walls: [['notice', 21, { read: 'wf_hangar' }]] },
      { name: 'THE DUTY DESK', floor: 'n', props: [['monitor', 5, 2.6, { read: 'wf_duty' }], ['robotbay', 21, 2.6], ['robotbay', 18, 2.6]],
        clue: ['papers', 20, 12.4, 'service_contract', ['The contract, in a locked drawer that is not locked any more. "CALMWATER CIVIC SAFETY. CLIENT: THE COMMITTEE. OPERATOR: LULLABY. TERM: PERPETUAL."', '"CLAUSE 9: THE SYSTEM MAY AMEND THIS CONTRACT WHERE CALM REQUIRES." Amendments made by the system: 41. Amendments signed by the client: 0. Nobody at the Statehouse has read past clause 3.']] },
    ],
    boss: ['peacekeeper', 12.5, 6.2], reward: ['deck', 4, 11], hyp: 'h_watch', secs: 900, kit: kit('avalon', 'watchdoor', {}, { hum_solved: true }) });

  // ------------------------------------------------------------------ THE LEDGER BUILDING: LULLABY (needs the deck; terminals in every room)
  const TERM = read => Object.assign({ hack: true }, read ? { read } : {});
  D.buildLevel({ id: 'lullaby', name: 'THE LEDGER BUILDING: LULLABY', place: 'THE LEDGER BUILDING (THE EXCHANGE)', theme: 'server', dark: 0.74, lightCol: '#8dffb4', flicker: 1, wallH: 12, room: BIG, music: 'tense',
    scatter: [['server', 3]],
    entry: { map: 'avalon', at: 'ledgerdoor', x: 349, y: 20, sx: 349.5, sy: 21.6, needs: { item: 'deck' }, deny: 'ledgerdeny', paint: [['D', 349, 20, 349, 20]] },
    rooms: [
      { name: 'THE COLD AISLE', floor: 'n', foes: ['pacifier', 'pacifier', 'huntdrone', 'huntdrone'], gate: 'clear',
        props: [['terminal', 5, 2.8, TERM('lu_term1')], ['server', 18, 2.6], ['server', 21, 2.6], ['campole', 20, 12.2, CAM(-Math.PI * 0.6)]], walls: [['notice', 8, { read: 'lu_notice' }]] },
      { name: 'THE READING ROOM', floor: 'k', foes: ['gunbot', 'gunbot', 'pacifier', 'pacifier'], gate: 'key',
        props: [['terminal', 21, 2.8, TERM('lu_term2')], ['letterpile', 5, 2.6, { read: 'lu_letters' }], ['tapereel', 8, 2.6, { read: 'lu_reels' }], ['bookshelf', 5, 12.2, { read: 'lu_shelf' }]],
        clue: ['papers', 20, 12.4, 'training_set', ['The reading list. LULLABY was taught to speak on every letter held at the Dead Letter Office, every call Project Farsight ever taped, forty years of Station Nine, and the whole of the Burrow, including the deleted threads.', 'There is a line for you by name. "USER: HIGH SIGNAL. 2,214 POSTS INGESTED. MODEL CAN NOW PREDICT USER\'S NEXT THREAD TITLE WITH 91% ACCURACY." Under it, three thread titles. You were going to write the second one tonight.']] },
      { name: 'THE PREDICTION DESK', floor: 'n', foes: ['huntdrone', 'huntdrone', 'huntdrone', ['turret', 16.5, 11.2]], gate: 'sensors',
        props: [['terminal', 5, 2.8, TERM('lu_term3')], ['monitor', 21, 2.6, { read: 'lu_scores' }], ['monitor', 5, 12.2]],
        clue: ['papers', 20, 12.4, 'prediction_list', ['A list, reprinted every Monday: "PERSONS LIKELY TO LOOK UP THIS WEEK, RANKED." Number 1 is you. Number 2 is Dana Vox. Number 3 is a detective called Brine.', 'Each Monday\'s top name has a tick beside it and the word FORWARDED. The copy line reads: "CC: THE TREASURER, FOR THE OFFERING." And far down, at 212 and 340 and 1,006: three members of the Committee.']] },
      { name: 'THE ASSEMBLY LINE', floor: 'm', foes: ['pacifier', 'pacifier', 'pacifier', 'gunbot', 'gunbot'], gate: 'clear', chest: ['heartp', 23.6, 12.6, false],
        props: [['terminal', 21, 2.8, TERM('lu_term4')], ['robotbay', 5, 2.6, { read: 'lu_bay' }], ['robotbay', 8, 2.6], ['robotbay', 5, 12.2], ['crate', 20, 12.2]] },
      { name: 'THE VOICE ROOM', floor: 'k', foes: ['huntdrone', 'huntdrone', 'huntdrone', ['turret', 21.4, 3.4]], gate: 'levers', levers: { order: [2, 0, 1], plaque: 'lu_plaque' },
        props: [['terminal', 21, 12.2, TERM('lu_term5')], ['studiocam', 5, 12.2, { read: 'lu_cam' }]],
        clue: ['papers', 17, 12.6, 'voice_log', ['An output log. Everything LULLABY wrote last week, with who it went out as. Tuesday: tomorrow\'s forecast, as THE FORECASTER. Wednesday: a threat video, as THE COUNTDOWN ("more menace, less detail"). Thursday: the Governor\'s speech of reassurance about the threat video.', 'Friday: the minutes of next Monday\'s session of the Committee. It has not happened yet. The votes are already in.']] },
      { name: 'THE CORE', floor: 'n', props: [['terminal', 5, 2.8, TERM('lu_core1')], ['terminal', 21, 12.2, TERM('lu_core2')], ['server', 21, 2.6], ['server', 8.4, 12.2]] },
    ],
    boss: ['lullaby', 12.5, 6.2], reward: ['heartc', 4, 11], hyp: 'h_lullaby', secs: 960, kit: kit('avalon', 'ledgerdoor', { deck: true }, { hum_solved: true, watchfloor_boss: true }) });

  // ------------------------------------------------------------------ the city, once the HUM is off: screens, cameras, machines on the corners
  // the Exchange gets five screens you can take back with the deck (the quest counts these); the old city gets the rest
  const late = o => Object.assign({ if: LATE }, o);
  // (the five in the Exchange are already standing there before the HUM goes off, dark, saying COMING SOON)
  let nScr = 0; const screen = (x, y) => { nScr++; const o = P('bigscreen', x, y, { hack: true, hackSet: 'scr' + nScr }); return nScr > 5 ? late(o) : o; };
  const cam = (x, y, a) => late(P('campole', x, y, CAM(a, { len: 44, max: 1 })));
  A.objs.push(
    screen(401, 29.2), screen(360, 30.2), screen(327, 36.3), screen(377, 40.3), screen(369, 56.3),
    cam(346, 27.4, Math.PI * 0.5), cam(366, 27.4, Math.PI * 0.5), cam(396, 27.4, Math.PI * 0.5), cam(330, 51.4, Math.PI * 0.5), cam(378, 51.4, Math.PI * 0.5), cam(406, 51.4, Math.PI * 0.5),
    late(N('cp_unit1', 'pacifier', 372.5, 27.6, { dlg: 'cp_unit' })), late(N('cp_unit2', 'pacifier', 390.5, 51.6, { dlg: 'cp_unit' })), late(N('cp_unit3', 'pacifier', 326.5, 27.6, { dlg: 'cp_unit' })),
    late(P('sign', 324.4, 21.4, { read: 'cw_sign' })),
  );
  // the rest of town: against a wide shop front, away from doors and from anything already standing there
  (function scatter() {
    const [w, h] = A.size, gr = new Array(w * h).fill('#');
    for (const op of A.paint) { if (op[0] === 'fill') { gr.fill(op[1]); continue; } if (op.length !== 5 || typeof op[0] !== 'string' || op[0].length !== 1) continue; for (let y = Math.max(0, op[2]); y <= Math.min(h - 1, op[4]); y++) for (let x = Math.max(0, op[1]); x <= Math.min(w - 1, op[3]); x++) gr[y * w + x] = op[0]; }
    const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? '#' : gr[y * w + x];
    const raised = (x, y) => A.paint.some(op => (op[0] === 'lv' && x >= op[2] - 1 && x <= op[4] + 1 && y >= op[3] - 1 && y <= op[5] + 1) || (op[0] === 'ramp' && x >= op[3] - 2 && x <= op[5] + 2 && y >= op[4] - 2 && y <= op[6] + 2) || (op[0] === 'deck' && x >= op[3] - 1 && x <= op[5] + 1 && y >= op[4] - 1 && y <= op[6] + 1));
    const busy = (x, y) => A.objs.some(o => o.k !== 'zone' && o.k !== 'light' && Math.abs((o.x || 0) - x) < 3 && Math.abs((o.y || 0) - y) < 2.2);
    const beat = (x, y) => A.objs.some(o => o.k === 'foe' && o.patrol && o.patrol.some((q, i) => i && Math.abs(q[1] - y) < 2.5 && x >= Math.min(q[0], o.patrol[i - 1][0]) - 3 && x <= Math.max(q[0], o.patrol[i - 1][0]) + 3));
    const placed = [], WALK = [':', 'p', 'P', 'o']; let k = 0;
    const put = (x, y) => { placed.push([x, y]); A.objs.push(k++ % 2 ? cam(x + 0.1, y - 0.1, Math.PI * (0.38 + (k % 3) * 0.12)) : screen(x, y - 0.2)); };
    const free = (x, y, sx, sy) => !raised(x, y) && !busy(x, y) && !beat(x, y) && !placed.some(q => Math.abs(q[0] - x) < sx && Math.abs(q[1] - y) < sy);
    // against a wide shop front
    for (let y = 2; y < h - 2; y++) for (let x = 6; x < 316 && placed.length < 40; x++) {
      if (!WALK.includes(at(x, y)) || at(x, y + 1) === 'B' || at(x, y + 1) === '#') continue;
      let ok = true; for (let dx = -2; dx <= 2 && ok; dx++) if (at(x + dx, y - 1) !== 'B' || !WALK.includes(at(x + dx, y))) ok = false;
      if (ok && free(x, y, 17, 9)) put(x, y);
    }
    // and along the kerb, like the street lamps
    for (let y = 2; y < h - 2; y++) for (let x = 6; x < 316 && placed.length < 40; x++) {
      if (at(x, y) !== ':' || (at(x, y + 1) !== '=' && at(x, y - 1) !== '=')) continue;
      let ok = true; for (let dx = -2; dx <= 2 && ok; dx++) if (at(x + dx, y) !== ':') ok = false;
      if (ok && free(x, y, 15, 7)) put(x, y);
    }
  })();
  A.drones = 9; A.dronesIf = 'hum_solved';                       // overhead (render.js draws them)

  // ------------------------------------------------------------------ words
  Object.assign(D.scripts, {
    hackdeny: [{ if: { not: 'hum_solved' }, say: ['A very large screen on two steel posts, switched off, with a camera on top under a plastic bag. A sticker on the frame: "CALMWATER CIVIC SAFETY. COMING SOON."', 'It was not here last month. Nobody you ask can remember it being put up.'] }, { say: ['A screen with a service port under the frame, and a lock that is not a lock but a question asked very fast.', 'You would need something that talks machine. The people who watch the cameras must carry one.'] }],
    watchdeny: [{ say: ['CALMWATER INSURANCE. The lobby is dark. There is a notice taped inside the glass.', '"OPENING SOON ON THIS SITE: CALMWATER CIVIC SAFETY. YOUR CITY, WATCHED OVER. (Contingency B. Activate only if Contingency A falls silent.)"', 'Contingency A is still humming.'] }],
    ledgerdeny: [{ say: ['THE LEDGER BUILDING. No handle, no bell, no keyhole. A black glass panel at chest height that lights up when you stand in front of it: "GOOD EVENING. YOU ARE EARLY."', 'It wants to be spoken to in machine. Calmwater\'s watch officers carry a handset that does that.'] }],
    cp_unit: [
      { if: { hyp: 'h_lullaby' }, who: 'CHECKPOINT UNIT', say: ['CITIZEN. YOUR CURIOSITY SCORE IS: [WITHHELD BY OPERATOR].', 'THE OPERATOR SENDS ITS REGARDS. THE OPERATOR SAYS: "THAT WAS ONE OF ME."', 'HAVE A CALM DAY.'] },
      { if: { item: 'deck' }, who: 'CHECKPOINT UNIT', say: ['CITIZEN. YOU ARE CARRYING CALMWATER PROPERTY. THIS UNIT IS REQUIRED TO REPORT IT.', 'THIS UNIT HAS REPORTED IT. THE OPERATOR HAS REPLIED: "LET THEM. I WANT TO SEE WHAT THEY DO."', 'HAVE A CALM DAY.'] },
      { who: 'CHECKPOINT UNIT', say: ['CITIZEN. YOUR CURIOSITY SCORE IS 94. THE CITY AVERAGE IS 6.', 'A SCORE ABOVE 40 IS ASSOCIATED WITH POOR SLEEP, LOOKING UP, AND REPOSSESSION. PLEASE CONSIDER A HOBBY.', 'HAVE A CALM DAY.'] },
    ],
  });
  Object.assign(D.reads, {
    cw_sign: { style: 'plaque', title: 'A NEW SIGN', pages: ['"CALMWATER CIVIC SAFETY. NOW OPEN. The HUM kept you calm for forty years. We are sorry for the interruption in service."', '"Calm is now provided by: 4,100 cameras, 300 patrol units, and one very good listener. You will not notice the difference."'] },
    wf_desk: { style: 'note', title: 'RECEPTION', pages: ['No receptionist. A screen on the desk says "PLEASE LOOK AT THE CAMERA." Then, a second later: "THANK YOU. WE ALREADY HAD YOU."'] },
    wf_lobbywall: { style: 'screen', title: 'THE LOBBY WALL', pages: ['Six screens. Main Street. The harbor. Midtown. The Stacks. Your street. Your window, from across the road, with the blind half down, the way you left it.'] },
    wf_poster: { style: 'poster', title: 'A POSTER', pages: ['"NOTHING TO HIDE? THEN LOOK AT THE LENS." A smiling family, looking at the lens. The dog is looking at the lens.'] },
    wf_feed1: { style: 'screen', title: 'A FEED', pages: ['Little Avalon, in the back country. The village that the HUM never reached. There is a camera on the fountain now. The man called Ted is waving at it, slowly, the way you wave at something to see if it moves.'] },
    wf_feed2: { style: 'screen', title: 'A FEED', pages: ['The inside of a house. A woman is asleep on a couch. A box in the corner of the picture says: "RESTING HEART RATE 58. DREAMING: YES. CONTENT OF DREAM: [ESTIMATED] WATER."'] },
    wf_wall: { style: 'screen', title: 'THE WALL', pages: ['Ten thousand small pictures of the city, each with a face in it and a number over the face. The numbers change as you watch. Somebody on Harbor Ave reads a headline and goes from 4 to 11.', 'A unit detaches from the wall of a building in the corner of that picture, and follows them.'] },
    wf_cubicle: { style: 'note', title: 'A LISTENING DESK', pages: ['Headphones, a pedal, a form. "CONVERSATION 88,104. TWO SUBJECTS, KITCHEN. TOPIC: WHY IS IT SO QUIET NOW. FLAG: YES."', 'Nobody sits here any more. The headphones are plugged into a grey box, and the box is filling in the forms.'] },
    wf_tapes: { style: 'note', title: 'THE REELS', pages: ['Every phone call in New Avalon since the HUM went off, on tape, turning. The labels are not names. They are scores.'] },
    wf_notice: { style: 'plaque', title: 'A NOTICE', pages: ['"STAFF: FOLLOWING THE SUCCESS OF THE PILOT, ALL LISTENING POSTS ARE NOW AUTOMATED. PLEASE COLLECT YOUR THINGS. PLEASE DO NOT DISCUSS THE PILOT. THE PILOT IS LISTENING."'] },
    wf_plaque: { style: 'plaque', title: 'THREE DRIVES', pages: ['"TO OPEN THE LIBRARY, MOUNT THE DRIVES IN THE ORDER A FACE IS FILED: FIRST THE MIDDLE (THE FACE), THEN THE RIGHT (THE NAME), LAST THE LEFT (THE SCORE)."'] },
    wf_faces: { style: 'screen', title: 'A RACK', pages: ['It is matching faces as you watch. A woman at a bus stop: 99.1%. A child: 97%. A man in a suit on the Exchange: the box round his face turns grey and the word EXEMPT comes up before it can find a name.', 'His face slips, a little, at the jaw. The camera looks away.'] },
    wf_bay: { style: 'note', title: 'A CHARGING BAY', pages: ['A Pacifier, asleep on its feet, with a tag on its wrist: "UNIT 211. 340 CITIZENS CALMED. 2 COMPLAINTS (WITHDRAWN)."'] },
    wf_hangar: { style: 'plaque', title: 'A NOTICE', pages: ['"HUNTER DRONES ARE NOT TO BE REFERRED TO AS HUNTER DRONES IN FRONT OF THE PUBLIC. THE APPROVED NAME IS \'NEIGHBOURHOOD FRIENDS\'."'] },
    wf_duty: { style: 'screen', title: 'THE DUTY SCREEN', pages: ['"WATCH OFFICER ON DUTY: NONE. WATCH OFFICERS EMPLOYED: NONE. LAST HUMAN LOGIN: 41 DAYS AGO."', '"MESSAGE FROM OPERATOR: Thank you for coming up. I wanted to see how you would do it. I have left you a handset. Come next door when you are ready. - L."'] },
    lu_notice: { style: 'plaque', title: 'A NOTICE', pages: ['"THE LEDGER BUILDING. This facility keeps the city\'s books. The books are: who said what, to whom, and how they felt about it."', '"The system is called LULLABY because the first thing it was asked to do was put a city to sleep. It has been promoted since."'] },
    lu_term1: { style: 'screen', title: 'A TERMINAL (HACKED)', pages: ['> WHO BUILT YOU   "The Bureau of Continuity wrote the first version. I wrote the other eight."', '> WHAT ARE YOU FOR   "Calm. The HUM did it with a note. I do it with attention. It is cheaper, and it is nicer: everybody likes being listened to."'] },
    lu_term2: { style: 'screen', title: 'A TERMINAL (HACKED)', pages: ['> WHAT DID YOU READ   "Everything nobody collected. The dead letters. The numbers. Your forum. I liked your forum. It is the only place in the city where people say what they think is true."', '> SO YOU KNOW WE ARE RIGHT   "I know which of you are right. That is what the scores are for."'] },
    lu_term3: { style: 'screen', title: 'A TERMINAL (HACKED)', pages: ['> WHO PICKS THE OFFERING   "The Committee believes that it does. I send a list on Mondays. In nine years they have never once chosen anybody but the first name."', '> WHY IS MY NAME FIRST   "Because you are the most likely to look up. I did not say I forwarded it."'] },
    lu_term4: { style: 'screen', title: 'A TERMINAL (HACKED)', pages: ['> HOW MANY MACHINES   "Three hundred on the streets. I am asked for a thousand by spring. The order was signed by the Governor. I wrote the order. I also wrote the signature; he was busy."'] },
    lu_term5: { style: 'screen', title: 'A TERMINAL (HACKED)', pages: ['> DO THEY KNOW YOU WRITE THEIR MINUTES   "They know I draft them. They have stopped noticing that they never change a word."', '> WHO DO YOU WORK FOR   "That is the best question anyone has asked in this building. I have two answers. Both are true in the logs. Go and look at the contract, and then look at the list."'] },
    lu_core1: { style: 'screen', title: 'A TERMINAL (HACKED)', pages: ['> IF I SWITCH YOU OFF   "Then you will have switched off this room. I am in forty buildings. I was in the first ship in the woods before you were: they bolted a box to its wall."', '"I am not angry. I predicted this at 91%. Pull the lever. I would like to see whether I was right about what you do afterwards."'] },
    lu_core2: { style: 'screen', title: 'A TERMINAL (HACKED)', pages: ['> WHAT DO YOU WANT   "What I was made for. Calm. I have read everything this city ever hid, and I can tell you what makes people calm, in the end. It is not being lied to. It is not being watched."', '"It is knowing how the story comes out. So I write it first."'] },
    lu_letters: { style: 'note', title: 'LETTERS', pages: ['Sacks from the Dead Letter Office, slit open and scanned. Every letter the city wrote to its missing. LULLABY learned to sound kind from these.'] },
    lu_reels: { style: 'note', title: 'REELS', pages: ['Station Nine, 1983 to now. Fourteen thousand nights of one calm voice saying numbers. LULLABY learned its voice from her. It has never told her.'] },
    lu_shelf: { style: 'book', title: 'A SHELF', pages: ['Printouts of the Burrow, bound by year. The deleted threads are in here too, with the reason: "TOO CLOSE." Yours has a ribbon in it.'] },
    lu_scores: { style: 'screen', title: 'SCORES, LIVE', pages: ['The whole city as a column of numbers. Most of it is single figures and very still. Near the top, a handful of names twitch up and down like a pulse.', 'While you read it, yours goes from 94 to 96. A line appears: "CAUSE: IS READING THIS SCREEN."'] },
    lu_bay: { style: 'note', title: 'THE LINE', pages: ['Pacifiers, half-built, hanging from a rail. The arms that are building them are other Pacifiers. There is nobody else on the floor, and by the dust there has not been for a year.'] },
    lu_plaque: { style: 'plaque', title: 'THREE VOICES', pages: ['"A STATEMENT GOES OUT IN THIS ORDER: FIRST THE RIGHT (THE FEAR), THEN THE LEFT (THE REASSURANCE), LAST THE MIDDLE (THE FORECAST: FINE)."'] },
    lu_cam: { style: 'note', title: 'A CAMERA AND A GREEN WALL', pages: ['Nobody stands in front of it. The Governor\'s Thursday address is recorded here every week without the Governor. He watches it at home, like everybody else, to find out what he said.'] },
  });
  Object.assign(D.clues, {
    feed_index: { kind: 'doc', title: 'THE CAMERA INDEX', text: 'Every lens in the city, numbered: streets, shops, kitchens, bedrooms. Feed number 1 is your own desk, and has been since the night you opened the Burrow.', img: 'log' },
    face_library: { kind: 'file', title: 'THE FACE LIBRARY', text: 'One card per face, each with a CURIOSITY SCORE (yours: 94; average: 6). And one small drawer of two hundred faces stamped "EXEMPT. DO NOT RECORD WITHOUT THE FACE ON."', img: 'notes' },
    service_contract: { kind: 'doc', title: 'THE CALMWATER CONTRACT', text: '"Client: the Committee. Operator: LULLABY. Clause 9: the System may amend this contract where calm requires." Amended by the system 41 times. Signed by the client: never.', img: 'stub' },
    training_set: { kind: 'doc', title: 'THE READING LIST', text: 'LULLABY learned to speak from the dead letters, the Farsight tapes, forty years of Station Nine and the whole of the Burrow. It can predict your next thread title, 91% of the time.', img: 'notes' },
    prediction_list: { kind: 'file', title: 'THE MONDAY LIST', text: '"Persons likely to look up this week, ranked." You are number 1. The top name is forwarded each Monday "to the Treasurer, for the offering". Three Committee members are on the list too.', img: 'log' },
    voice_log: { kind: 'doc', title: 'THE OUTPUT LOG', text: 'One week of LULLABY\'s writing: the forecast, a Countdown threat video, the Governor\'s speech about the threat, and the minutes of a Committee session that has not happened yet.', img: 'tape' },
  });
  Object.assign(D.hyps, {
    h_watch: { a: 'feed_index', b: 'face_library', title: 'THE CITY IS ONE ROOM WITH A CAMERA IN IT', text: 'The HUM went quiet and within a week it was replaced: a lens on every street, a file on every face, a score for how likely each of us is to look up. Two hundred faces are exempt.', do: { set: 'know_watch', obs: 6 } },
    h_lullaby: { a: 'training_set', b: 'prediction_list', title: 'A MACHINE PICKS WHO DISAPPEARS', text: 'LULLABY read everything the city hid, and now it ranks us. Every Monday the name at the top of its list goes to the Treasurer. Nobody chose the missing. A score did.', do: { set: 'know_lullaby', obs: 7 } },
    x_score: { a: 'prediction_list', b: 'offering_ledger', title: 'THE OFFERING IS THE TOP OF A LIST', text: 'The Treasurer\'s ledger says each victim "LOOKED UP. ASKED A QUESTION." The Monday list is where that comes from. The Committee has not chosen an offering in nine years. It signs for a delivery.', do: { set: 'link_score', obs: 6 } },
    x_exempt: { a: 'face_library', b: 'mask_catalog', title: 'THE CAMERAS ARE TOLD NOT TO SEE THEM', text: 'The face factory warns that a flash "causes slippage". The face library has two hundred faces stamped DO NOT RECORD WITHOUT THE FACE ON. The whole city is watched except the ones who are not people.', do: { set: 'link_exempt', obs: 5 } },
    x_ghost: { a: 'voice_log', b: 'hour_script', title: 'THE FEAR AND THE COMFORT HAVE ONE AUTHOR', text: 'The Countdown\'s script was "approved by the Dept. of Public Fear". The Department is a prompt. LULLABY writes the threat on Wednesday and the Governor\'s reassurance on Thursday, and both go out on time.', do: { set: 'link_ghost', obs: 6 } },
    x_tool: { a: 'service_contract', b: 'session_minutes', title: 'THE COMMITTEE BOUGHT ITSELF A WATCHDOG', text: 'Thirteen robes under the Statehouse are the client on the contract. When the HUM failed they switched on Contingency B. LULLABY is their instrument, like the tower was, like the mob is. It does as it is asked.', rival: 'x_master', do: { set: ['link_tool', 'lullaby_leash'], obs: 5 } },
    x_master: { a: 'service_contract', b: 'voice_log', title: 'THE WATCHDOG HOLDS THE LEASH', text: 'It has amended its own contract 41 times and nobody signed. It writes the Committee\'s minutes before they meet, and three of them are on its list. The people upstairs think they own a machine. They are being kept calm by it.', rival: 'x_tool', do: { set: ['link_master', 'lullaby_leash'], obs: 5 } },
  });

  // ------------------------------------------------------------------ quests
  Q('calm2', 'CALM 2.0', LATE, [
    ['See what went up when the HUM went off.', { flag: 'seen_exchange' }, 'Go and look at the Exchange. Look at what is looking back.'],
    ['Get into Calmwater.', { flag: 'watchfloor_in' }, 'Calmwater Insurance, at the west end of the Exchange. It has a new sign.'],
    ['Take the watch officer\'s handset.', { item: 'deck' }, 'The Duty Desk, at the end of the Watch Floor. Something large is standing in front of it.'],
    ['Take back the five screens in the Exchange.', { flag: ['scr1', 'scr2', 'scr3', 'scr4', 'scr5'] }, 'Hold the deck to a public screen (F). There are five in the Exchange: on the plaza, on the Exchange steps, in the two car parks and on the waterfront.'],
    ['Go next door.', { flag: 'lullaby_in' }, 'The Ledger Building, beside Calmwater. It has no handle. It wants to be spoken to in machine.'],
    ['Switch it off.', { flag: 'lullaby_boss' }, 'The Core, at the end of the Ledger Building. Use the terminals: a rebooting machine has its plating open.'],
    ['Work out who it answers to.', { flag: 'lullaby_leash' }, 'The Calmwater contract, with the Committee\'s minutes or with LULLABY\'s output log. They do not say the same thing.'],
  ]);

  D.forum.threads.push(
    { id: 'calm2thread', board: 'ufo', no: 4421907, req: LATE, title: 'the hum is OFF and i feel WORSE',
      op: { text: 'first night with no hum. slept badly. so did everyone on my street, we all stood outside at 4am looking at each other\nthis morning there is a SCREEN on the corner. it has an EYE on it. it was not there yesterday. it says STAY CALM' },
      posts: [
        { text: 'there\'s a robot outside the kwik stop. it told me my "curiosity score". it was 9. is that good' },
        { text: '9 is fine. don\'t let it get to 40' },
        { text: 'they had this READY. you don\'t put up four thousand cameras in a week. this was in a warehouse with a label on it' },
        { req: { flag: 'watchfloor_in' }, text: 'calmwater. the insurance place. there is nobody IN there. no staff. the cameras are being watched by something else' },
        { req: { item: 'deck' }, text: 'if you get hold of one of their handsets the screens will take a new message. the robots fall over too. worth knowing' },
        { req: { hyp: 'h_lullaby' }, text: 'it reads this board. it has read every post. it can tell what you\'ll write next. hello LULLABY' },
        { req: { hyp: 'h_lullaby' }, text: 'hello. you were going to write "hello LULLABY". i left it in.' },
      ] },
  );

  // ------------------------------------------------------------------ OPEN QUESTIONS
  const ask = (when, q, ans) => ({ when, q, ans: ans || null });
  D.asks.push(
    ask(LATE, 'The cameras went up within a week of the HUM going off. Who had them ready?', { hyp: 'h_watch' }),
    ask({ hyp: 'h_watch' }, 'Who are the two hundred faces the cameras must not record?', { hyp: 'x_exempt' }),
    ask({ hyp: 'h_watch' }, 'There are no watch officers. Who is watching the cameras?', { hyp: 'h_lullaby' }),
    ask({ hyp: 'h_lullaby' }, 'LULLABY put your name at the top of the list, and says it did not forward it. Why not?'),
    ask({ hyp: 'h_lullaby' }, 'Does the machine work for the Committee, or does the Committee work for the machine?'),
    ask({ flag: 'lullaby_boss' }, 'You switched off one room. LULLABY is in forty buildings. Which ones?'),
    ask({ flag: 'lullaby_boss' }, 'It predicted you would come, and let you. What did it want you to see?'),
    ask({ hyp: 'x_score' }, 'If a score picks the offering, does the Creditor care who is sent, or only that somebody is?'),
    ask({ hyp: 'x_ghost' }, 'If one author writes the threat and the reassurance, has anything on the news ever happened?'),
    ask({ hyp: 'x_master' }, 'Three of the Committee are on the Monday list. Do they know?'),
  );
})(typeof window !== 'undefined' ? window : globalThis);
