// ============================================================================
// THE RABBIT HOLE: AGAIN. The cloning arc. Three facilities, each closer to home.
//   THE CONTINUITY CLINIC (the Grid, north street)   what the Bureau of Continuity is actually for: the people
//                                                     in charge are re-issued. Nobody upstairs is the first one.
//   THE ORCHARD (under the Concourse canteen)        the Grid's forty thousand workers are grown, from four people.
//   DOWNSTAIRS (a hatch in your own flat)            rooms like yours, one per earlier you. The Occupant is a
//                                                     product line: somebody bred to look up, because the debt is
//                                                     paid in people who look up and honest ones ran short.
// It does not settle it. "I WAS GROWN TO LOOK UP" and "THIS WAS BUILT FOR ME TO FIND" are rivals, and stay rivals.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, GRID = D.maps.district, CON = D.maps.concourse, HOME = D.maps.home;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const Q = (id, title, req, steps, side) => D.quests.push({ id, title, req, side: !!side, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const kit = (map, at, items, flags) => ({ map, at, st: { items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 18, weapon: 'bat' } });
  const BIG = [26, 15];
  D.portraits = D.portraits || {};
  const chat = (id, who, ch, first, again) => { D.portraits[who] = ch; D.scripts[id] = [{ if: { not: 'met_' + id }, who, say: first, do: { set: 'met_' + id } }, { who, say: again }]; };

  Object.assign(D.props, { clonetank: { w: 5, h: 5 } });
  Object.assign(D.items, {
    orchardkey: { name: 'A GARDENER\'S KEY', desc: 'From the Registrar\'s desk. The fob is a little brass apple. "ORCHARD. STAFF STAIR. BELOW THE CANTEEN." The canteen is in the Concourse, under the Grid.' },
  });
  const brawl = o => Object.assign({ ai: 'brawler', r: 2.3, speed: 28, sight: 80, reach: 9, windup: 0.42, lunge: 94, lungeT: 0.19, dmg: 1, recover: 0.55, cd: [0.35, 0.9], weight: 1.1, coins: [2, 5] }, o);
  const bossB = o => Object.assign({ ai: 'brawler', boss: true, r: 3.8, speed: 25, sight: 99, reach: 13, windup: 0.55, lunge: 128, lungeT: 0.24, dmg: 1, recover: 0.6, cd: [0.3, 0.8], weight: 4, enrage: { at: 0.3, speed: 34, cd: [0.2, 0.5] }, coins: [0, 0] }, o);
  const bossS = o => Object.assign({ ai: 'shooter', boss: true, r: 3.4, speed: 22, sight: 99, near: 26, far: 48, windup: 0.6, dart: 100, dartR: 1.3, dmg: 1, cd: [0.8, 1.4], range: 70, reach: 9, weight: 3, enrage: { at: 0.3, cd: [0.5, 0.9] }, coins: [0, 0] }, o);
  Object.assign(C.foes, {
    blank: brawl({ name: 'A BLANK', hp: 3, speed: 33, lunge: 98, coins: [1, 3] }),                     // not finished: no face yet
    echo: brawl({ name: 'AN EARLIER YOU', hp: 5, speed: 30, lunge: 104, windup: 0.36, coins: [2, 4] }),
    registrar: bossS({ name: 'THE REGISTRAR', hp: 32, summon: { type: 'orderly', n: 3 } }),
    gardener: bossB({ name: 'THE GARDENER', hp: 34, r: 4.4, speed: 21, weight: 6, summon: { type: 'blank', n: 4 } }),
    issue8: bossB({ name: 'ISSUE EIGHT', hp: 34, r: 2.8, speed: 31, reach: 11, windup: 0.4, lunge: 134, lungeT: 0.2, recover: 0.5, cd: [0.25, 0.7], weight: 3, summon: { type: 'echo', n: 2 }, enrage: { at: 0.3, speed: 38, cd: [0.15, 0.45] } }),
  });

  // ------------------------------------------------------------------ 1. THE CONTINUITY CLINIC (one of the shut towers on the Grid's north street is not shut)
  { const f = GRID.facades.find(q => q.y1 === 6 && q.x0 === 65); if (f) f.sign = 'THE CONTINUITY CLINIC'; }
  chat('cl_gov5', 'THE GOVERNOR (ISSUE 5)', 'suit', ['Good afternoon. I am the Governor. I am waiting to be the Governor.', 'There is a slight queue. The gentleman on my left is also the Governor. We have agreed not to discuss policy until one of us is called.'], ['I have read this magazine before. I believe I have read it eleven times, as several different men.']);
  chat('cl_gov6', 'THE GOVERNOR (ISSUE 6)', 'suit', ['Good afternoon. I am the Governor.', 'I gave a speech on Thursday. I am told it went well. I watched it at home. I have never been in that room. I do not own that tie.'], ['Do I seem like him? One wants to do a good job of it.']);
  chat('cl_gov7', 'THE GOVERNOR (ISSUE 7)', 'suit', ['Good afternoon. I am the Governor. I am the current one. I think.', 'They told me Issue 4 began to ask where the original was. I should not dream of asking that. Where is he, do you know? I should not dream of asking.'], ['If you see him: I am doing my best. He has a very difficult signature.']);
  D.buildLevel({ id: 'clinic', name: 'THE CONTINUITY CLINIC', place: 'THE CONTINUITY CLINIC (THE GRID)', theme: 'hospital', dark: 0.5, lightCol: '#d8fff0', flicker: 1, wallH: 12, room: BIG, music: 'tense',
    scatter: [['dripstand', 2], ['gurney', 1]],
    entry: { map: 'district', at: 'clinicdoor', x: 70, y: 6, sx: 70.5, sy: 7.7, needs: { item: 'tempbadge' }, deny: 'clinicdeny', paint: [['D', 70, 6, 70, 6]] },
    rooms: [
      { name: 'ADMISSIONS', floor: 't', foes: ['orderly', 'orderly', 'guard'], gate: 'clear',
        props: [['reception', 12.5, 11.2, { read: 'cln_desk' }], ['bench', 5.6, 2.8], ['plant', 21, 2.6]], walls: [['poster', 17, { read: 'cln_poster' }]] },
      { name: 'THE WAITING ROOM (FOR ONE)', floor: 'k', foes: ['orderly', 'orderly', 'guard', 'guard'], gate: 'key', npcs: [['cl_gov5', 'suit', 6.6, 4.6], ['cl_gov6', 'suit', 19.4, 4.6], ['cl_gov7', 'suit', 6.6, 10.6]],
        props: [['bench', 5.6, 12.4]],
        clue: ['papers', 20, 12.4, 'issue_log', ['The issue log for one office: Governor. "ISSUE 1: RETIRED 1961 (NATURAL). ISSUE 2: RETIRED 1974 (BEGAN TO ASK). ISSUE 3: RETIRED 1983 (LOOKED UP). ISSUE 4: RETIRED 1999 (ASKED WHERE THE ORIGINAL WAS)."', '"ISSUES 5, 6, 7: IN SERVICE CONCURRENTLY, PER SCHEDULE." There are thirteen binders on the shelf. One for each chair on the Committee. Nobody upstairs is the first one, and for the last twenty years there has been more than one of each.']] },
      { name: 'THE FITTING ROOM', floor: 'n', foes: ['hazmat', 'hazmat', 'orderly', 'blank', 'blank'], gate: 'sensors',
        props: [['clonetank', 5, 2.8, { read: 'cl_tank1' }], ['clonetank', 21, 2.8, { read: 'cl_tank2' }], ['clonetank', 5, 12.2]] },
      { name: 'THE TEMPLATE WARD', floor: 'k', foes: ['orderly', 'orderly', 'orderly', 'guard'], gate: 'levers', levers: { order: [1, 2, 0], plaque: 'cln_plaque' }, chest: ['heartp', 23.6, 12.6, false],
        props: [['bodysheet', 21, 3, { read: 'cl_original' }], ['gurney', 5.6, 12.2], ['dripstand', 21, 12.2]],
        clue: ['papers', 17, 12.6, 'template_ward', ['A ward of thirteen beds. In each, a very old person, asleep, fed by a tube: the originals. The chart at the foot of the first: "GOVERNOR (TEMPLATE). ASLEEP SINCE 1961. DO NOT WAKE: THE ISSUES DREAM WHAT HE DREAMS."', 'And clipped to the last bed, which is empty and made up fresh: "RESERVED. TEMPLATE FOR THE OCCUPANT LINE HELD OFF-SITE. SEE: ORCHARD." The Bureau of Continuity was named honestly. This is the only thing it has ever done.']] },
      { name: 'THE REGISTRAR\'S OFFICE', floor: 'k', props: [['deskexec', 6, 2.8, { read: 'cln_office' }], ['cabinet', 21, 2.6, { read: 'cl_binders' }], ['clonetank', 18, 2.8]] },
    ],
    boss: ['registrar', 12.5, 6.2], reward: ['orchardkey', 4, 11], hyp: 'h_clinic', secs: 900, kit: kit('district', 'clinicdoor', { tempbadge: true }, { district_in: true }) });

  // ------------------------------------------------------------------ 2. THE ORCHARD (a staff stair in the Concourse canteen)
  D.buildLevel({ id: 'orchard', name: 'THE ORCHARD', place: 'THE ORCHARD (UNDER THE CONCOURSE)', theme: 'lab', dark: 0.72, lightCol: '#a8ffc8', flicker: 1, wallH: 12, room: BIG, music: 'tense',
    scatter: [['clonetank', 3]],
    entry: { map: 'concourse', at: 'orchardstair', walk: false, kind: 'stairsdown', label: 'GO DOWN', x: 85, y: 24, sx: 85.5, sy: 22.6, sdir: 'up', needs: { item: 'orchardkey' }, deny: 'orcharddeny' },
    rooms: [
      { name: 'THE SEED ROOM', floor: 'n', foes: ['blank', 'blank', 'blank', 'hazmat'], gate: 'clear',
        props: [['cabinet', 5, 2.6, { read: 'or_seeds' }], ['vat', 20.6, 3], ['barrel', 5, 12.2]], walls: [['notice', 17, { read: 'or_notice' }]] },
      { name: 'THE ROWS', floor: 'm', foes: ['blank', 'blank', 'blank', 'blank', 'hazmat'], gate: 'key',
        props: [['clonetank', 5, 2.8, { read: 'or_row1' }], ['clonetank', 8, 2.8], ['clonetank', 18, 2.8], ['clonetank', 21, 2.8, { read: 'or_row2' }], ['clonetank', 5, 12.2], ['clonetank', 8, 12.2]],
        clue: ['papers', 20, 12.4, 'four_templates', ['Four photographs, pinned in a row, each over a rack of ten thousand. A woman with a mop. A man in a courier\'s jacket. A young temp. A lift engineer. Under them: "TEMPLATES A, B, C, D. SOURCE: MERIDIAN ANNEX, FLOOR 9, OCTOBER 1999. SELECTED FOR: SITTING STILL."', 'The forty thousand in the towers are not forty thousand people. They are four, from the Annex, grown again and again. The missing persons from other towns were only the first few hundred, before the Orchard was ready. The poster in Permanent Temps was not exaggerating. It is four faces.']] },
      { name: 'THE COLD FRAMES', floor: 'n', foes: ['hazmat', 'hazmat', 'blank', 'blank', 'blank'], gate: 'sensors',
        props: [['clonetank', 5, 2.8, { read: 'or_frame' }], ['clonetank', 21, 2.8], ['vat', 5.4, 12]] },
      { name: 'FINISHING', floor: 'k', foes: ['orderly', 'orderly', 'blank', 'blank', 'hazmat'], gate: 'levers', levers: { order: [2, 1, 0], plaque: 'or_plaque' }, chest: ['heartp', 23.6, 12.6, false],
        props: [['bodysheet', 21, 3, { read: 'or_finish' }], ['crate', 5, 12.2, { read: 'or_lanyards' }], ['bodysheet', 21, 12.2]],
        clue: ['papers', 17, 12.6, 'batch_record', ['A batch record. "BATCH 311. TEMPLATE C. 400 UNITS. MEMORIES: NONE FITTED. FIRST COFFEE: ON WAKING. LANYARD: ISSUED. LIFE: 9 YEARS, THEN RETURN TO SEED ROOM."', '"NOTE ON THE TEMPLATES: WHEN A TEMPLATE\'S LIVING COPIES PASS TEN THOUSAND, THE TEMPLATE BEGINS TO DREAM THEIR DAYS. TEMPLATE D (CHAIR 17) HAS NOW LIVED TEN THOUSAND MONDAYS. EXPECT RESTLESSNESS."']] },
      { name: 'THE POTTING SHED', floor: 'm', props: [['clonetank', 5, 2.8, { read: 'or_ten' }], ['clonetank', 21, 2.8], ['vat', 18, 3]] },
    ],
    boss: ['gardener', 12.5, 6.2], reward: ['heartc', 4, 11], hyp: 'h_orchard', secs: 900, kit: kit('concourse', 'orchardstair', { orchardkey: true, tempbadge: true }, { district_in: true, concourse_in: true }) });

  // ------------------------------------------------------------------ 3. DOWNSTAIRS: a hatch in your own flat, once the Gardener has shown you a tank with your address on it
  D.buildLevel({ id: 'spare', name: 'DOWNSTAIRS', place: 'ELM BLOCK, THE FLOOR UNDER YOURS', theme: 'home', dark: 0.7, lightCol: '#ffcf90', flicker: 1, wallH: 10, room: BIG, music: 'tense',
    scatter: [['boxes', 2], ['lamp', 1]],
    entry: { map: 'home', at: 'sparehatch', walk: false, kind: 'stairsdown', label: 'GO DOWN', x: 15, y: 9, sx: 14.2, sy: 9.5, sdir: 'left' },
    rooms: [
      { name: 'YOUR ROOM (AGAIN)', floor: 'c', foes: ['echo', 'echo', 'blank'], gate: 'clear',
        props: [['bedmessy', 5, 3.2, { read: 'sp_bed' }], ['desk', 19, 2.6, { read: 'spr_desk' }], ['couch', 6, 12.2]], walls: [['corkboard', 16, { read: 'sp_board' }], ['poster', 8, { read: 'sp_poster' }]] },
      { name: 'ISSUE THREE\'S ROOM', floor: 'c', foes: ['echo', 'echo', 'echo', 'blank'], gate: 'key',
        props: [['bedmessy', 5, 3.2], ['desk', 19, 2.6, { read: 'sp_desk3' }], ['boxes', 5, 12.2, { read: 'spr_boxes' }]], walls: [['corkboard', 16, { read: 'sp_board3' }]],
        clue: ['papers', 20, 12.4, 'issue_tally', ['Scratched into the plaster behind the bed, in handwriting you would know anywhere, because it is yours: a tally. "1: DID NOT LEAVE THE FLAT. 2: FOUND THE REPORTER. STOPPED. 3: THE LODGE. 4: THE TOWER, FLOOR 12. 5: THE STATEHOUSE."', '"6: THE GRID. 7: THE ANNEX. 8: THE TOP. SAT DOWN." And under that, in fresh pencil, in the same hand, a number nine with nothing after it yet.']] },
      { name: 'THE OBSERVATION ROOM', floor: 'n', foes: ['blank', 'blank', 'echo', 'echo'], gate: 'sensors',
        props: [['monitor', 5, 2.6, { read: 'sp_mon1' }], ['monitor', 21, 2.6, { read: 'sp_mon2' }], ['cabinet', 5, 12.2, { read: 'sp_tapes' }]] },
      { name: 'THE BRIEFING ROOM', floor: 'k', foes: ['echo', 'echo', 'blank', 'blank', 'echo'], gate: 'levers', levers: { order: [0, 1, 2], plaque: 'spr_plaque' }, chest: ['heartp', 23.6, 12.6, false],
        props: [['desk2', 20.4, 2.8, { read: 'sp_leads' }], ['boxes', 5, 12.2], ['cabinet', 21, 12.2]],
        clue: ['papers', 17, 12.6, 'occupant_spec', ['A product sheet. "THE OCCUPANT. ISSUE 9. BRED FOR: CURIOSITY, POOR SLEEP, LIVES ALONE, DOES NOT RING HOME. TEMPLATE: HELD AT THE ORCHARD. INSTALL IN: ELM BLOCK, FLAT 3, WITH ONE (1) COMPUTER, ONE (1) CORKBOARD, STRING."', '"PURPOSE: THE CLIENT IS OWED ONE WHO LOOKS UP, PER TERM. THE CITY NO LONGER PRODUCES THEM UNAIDED. THE OCCUPANT IS RAISED TO LOOK, FED LEADS UNTIL RIPE, AND SEATED. NOTE: IT MUST BELIEVE IT CHOSE TO. A FORCED LOOK DOES NOT COUNT."']] },
      { name: 'ISSUE EIGHT\'S ROOM', floor: 'c', props: [['bedmessy', 5, 3.2], ['desk', 19, 2.6, { read: 'sp_desk8' }], ['clonetank', 21, 12.2, { read: 'sp_ten' }]], walls: [['corkboard', 16, { read: 'sp_board8' }]] },
    ],
    boss: ['issue8', 12.5, 6.2], reward: ['heartc', 4, 11], hyp: 'h_occupant', secs: 960, kit: kit('home', 'sparehatch', {}, { orchard_boss: true }) });
  { const h = HOME.objs.find(o => o.k === 'exit' && o.id === 'sparehatch'); if (h) h.if = { flag: 'orchard_boss' }; }

  Object.assign(D.scripts, {
    clinicdeny: [{ say: ['A shut glass door like the others on this street, with CLOSED on it and the lights on. But this one has a card reader, and the reader is warm.', 'It wants a staff badge. Everybody in the Grid gets theirs from Permanent Temps.'] }],
    orcharddeny: [{ say: ['A stair at the back of the canteen, behind a chain. "STAFF ONLY. ORCHARD." It goes down a long way, and the air coming up is warm and smells like a greenhouse.', 'The padlock on the chain is brass, with an apple on it. Somebody who keeps the records of who is who would have the key: the Continuity Clinic, on the Grid\'s north street.'] }],
  });
  Object.assign(D.reads, {
    cln_desk: { style: 'note', title: 'ADMISSIONS', pages: ['"THE CONTINUITY CLINIC. FOR THE CONTINUITY OF THOSE WHOSE CONTINUITY MATTERS." A form: "NAME OF OFFICE (NOT OF PERSON): ____. ISSUE REQUIRED: ____. REASON PREVIOUS ISSUE IS UNAVAILABLE: ____."'] },
    cln_poster: { style: 'poster', title: 'A POSTER', pages: ['"A CHANGE OF FACE IS A CHANGE OF POLICY. LET US SPARE THE PUBLIC BOTH."'] },
    cl_tank1: { style: 'note', title: 'A TANK', pages: ['A man you have seen on a hundred posters, asleep, upright, in warm green water, with the suit already on. A tag on the glass: "SPEAKER OF THE HOUSE. ISSUE 9. FACE: FITTED SEPARATELY (SEE VERY NORMAL FACES LTD)."', 'So some of them are grown AND wearing a face. You stop trying to work out what is underneath.'] },
    cl_tank2: { style: 'note', title: 'A TANK', pages: ['Rex Varnish. Three of him, in a row, at three different ages. The oldest has a sticky note on the glass: "ON SABBATICAL."'] },
    cln_plaque: { style: 'plaque', title: 'THREE VALVES', pages: ['"TO ISSUE: FIRST THE MIDDLE (DRAIN), THEN THE RIGHT (WAKE), LAST THE LEFT (TELL IT WHO IT IS). NEVER IN ANY OTHER ORDER. WE HAVE HAD ONE WAKE BEFORE BEING TOLD."'] },
    cl_original: { style: 'note', title: 'A BED', pages: ['The first Governor. He is a hundred and nine. His eyes are moving under the lids. On the pillow beside his head, a child\'s drawing in crayon, very old, of a man in a hat: "GRANDAD. COME HOME."'] },
    cln_office: { style: 'note', title: 'THE REGISTRAR\'S DESK', pages: ['A memo to the Committee, unsent. "We can no longer tell you which of you is current. Three of you came to this month\'s session as the same man and voted against yourself. Please wear the lapel pins."'] },
    cl_binders: { style: 'note', title: 'THE BINDERS', pages: ['Thirteen, for the Committee. Then a shelf of others: the Mayor, the Chief of Police, the anchor of the evening news, the weather forecaster. And one thin binder at the end with no office on the spine, only: "THE OCCUPANT. ISSUES 1 TO 9. FILED AT THE ORCHARD."'], think: ['The Occupant.', 'That\'s what the LETTERS say.', 'THAT IS WHO THE POST IS FOR'] },
    or_notice: { style: 'plaque', title: 'A NOTICE', pages: ['"THE ORCHARD. WE GROW OUR OWN. PLEASE DO NOT NAME THE STOCK. PLEASE DO NOT ANSWER THE STOCK IF IT ASKS WHAT DAY IT IS: IT IS NOT READY."'] },
    or_seeds: { style: 'note', title: 'THE SEED CABINET', pages: ['Four drawers. A, B, C, D. Each holds a hairbrush, a toothbrush and a pair of shoes, in a sealed bag, taken from four lockers in the Meridian Annex on the morning of October 10, 1999.'] },
    or_row1: { style: 'note', title: 'A ROW', pages: ['The same woman, forty times, floating, at forty different ages from child to grown. She had a mop, in the photograph. None of these has ever held anything.'] },
    or_row2: { style: 'note', title: 'A ROW', pages: ['The courier. All of him has the same small scar over the left eye. He got it falling off a bike when he was nine. None of these was ever nine.'] },
    or_frame: { style: 'note', title: 'A COLD FRAME', pages: ['Not finished. The face is smooth, like a thumb. It turns toward you as you pass, the way a plant turns to a window.'] },
    or_plaque: { style: 'plaque', title: 'THREE HOOKS', pages: ['"FINISHING, IN ORDER: FIRST THE RIGHT (SUIT), THEN THE MIDDLE (LANYARD), LAST THE LEFT (COFFEE). A UNIT IS NOT A UNIT UNTIL ITS FIRST COFFEE."'] },
    or_finish: { style: 'note', title: 'UNDER A SHEET', pages: ['Template B, batch 311, number 212 of 400. Dressed, combed, lanyard on. Waiting for the cup. Its eyes are open and it is looking at the ceiling with great interest, because it has never seen a ceiling.'] },
    or_lanyards: { style: 'note', title: 'A CRATE', pages: ['Lanyards, by the thousand. The name space on every one has been left blank on purpose. You have been reading "STAFF" off their badges all this time. It is not a job title. It is all there is.'] },
    or_ten: { style: 'note', title: 'A TANK, APART FROM THE OTHERS', pages: ['One tank in the corner, with a different label, in a different office\'s handwriting. Inside, about two-thirds grown, somebody your height, with your hair, asleep, with one hand closed as if round a mouse.', '"THE OCCUPANT. ISSUE 10. 60% GROWN. DELIVER TO: ELM BLOCK, FLAT 3, WHEN FLAT FALLS VACANT." That is your address. That is your flat. There is a hatch in a floor somewhere that you have been standing on for a long time.'], think: ['That\'s my flat.', 'That\'s MY FACE.', 'THERE IS A FLOOR UNDER MY FLOOR'] },
    sp_bed: { style: 'note', title: 'YOUR BED', pages: ['It is your bed. The same dip in the mattress. The same sock under it. There is dust on this one, a finger deep.'] },
    spr_desk: { style: 'note', title: 'YOUR DESK', pages: ['Your computer, or its brother. The Burrow is open in a tab. The last post from this machine is dated six years ago. It is the post you were going to write next week.'] },
    sp_board: { style: 'note', title: 'A CORKBOARD', pages: ['Red string. The same first four pieces of evidence you pinned, in the same places, in the same order. Then it stops. Whoever sat here got that far and did not get up the next morning.'] },
    sp_poster: { style: 'poster', title: 'YOUR POSTER', pages: ['The saucer over the cornfield. "THE TRUTH IS... SOMEWHERE? PROBABLY?" You bought yours at a garage sale. This one still has the price on it. It was never for sale.'] },
    sp_desk3: { style: 'note', title: 'ISSUE THREE\'S DESK', pages: ['A notebook. Your handwriting, a little rounder. "Got into the Lodge tonight. Somebody had left the compass out for me. I think they WANT me to find things. Stopping here. If I stop, I win."', 'Issue Three stopped. There was an Issue Four.'] },
    sp_board3: { style: 'note', title: 'ISSUE THREE\'S BOARD', pages: ['One piece of string, from a photograph of this room to a photograph of this room.'] },
    spr_boxes: { style: 'note', title: 'BOXES', pages: ['Eight sets of your clothes, folded, bagged, labelled 1 to 8. Box 9 is empty and open, with tissue paper in it, waiting.'] },
    sp_mon1: { style: 'screen', title: 'A MONITOR', pages: ['Your flat, upstairs, from the corner of the ceiling. The couch. The board. It is on a delay. You watch yourself come in last night, stand in the middle of the room, and look, for a long moment, straight at the lens, at nothing.'] },
    sp_mon2: { style: 'screen', title: 'A MONITOR', pages: ['A graph labelled RIPENESS, climbing since the night you opened the Burrow. A line near the top marked SEAT. You are four-fifths of the way there. The last entry: "FOUND THE HATCH. AHEAD OF SCHEDULE. THE CLIENT IS PLEASED."'] },
    sp_tapes: { style: 'note', title: 'TAPES', pages: ['Every phone call home that none of you ever made. They recorded the not-ringing. Eight boxes of a telephone on a table, not being picked up.'] },
    spr_plaque: { style: 'plaque', title: 'THREE SWITCHES', pages: ['"A LEAD IS FED LEFT TO RIGHT: FIRST THE HOOK (A MISSING PERSON), THEN THE REWARD (THEY WERE RIGHT), LAST THE DOOR LEFT OPEN."'] },
    sp_leads: { style: 'note', title: 'THE LEAD SHEET', pages: ['A schedule. "WEEK 1: THREAD ABOUT A MISSING REPORTER (PLANT). WEEK 1: UNLOCKED FIRE ESCAPE (PLANT). WEEK 2: CAMERA LEFT AT THE STATION (PLANT)." It goes on for pages. A third of everything you found is on it.', 'Only a third. The rest has no entry. Somebody has gone through with a red pen writing "NOT OURS?" in the margin, more and more often, and near the end: "WHO IS FEEDING IT THE OTHER TWO THIRDS".'], think: ['A third was planted.', 'Only a THIRD.', 'SOMEBODY ELSE IS HELPING ME'] },
    sp_desk8: { style: 'note', title: 'ISSUE EIGHT\'S DESK', pages: ['The last page of the last notebook. "I got to the top. There is a chair. I am so tired. It is so quiet in the chair. I am going to sit down for a minute."', '"If there is a nine: I am sorry. I thought sitting down was my idea."'] },
    sp_board8: { style: 'note', title: 'ISSUE EIGHT\'S BOARD', pages: ['Finished. Every string tied. It is beautiful, and it is nearly yours, and at the centre, where all the string meets, there is a photograph of an empty chair.'] },
    sp_ten: { style: 'note', title: 'AN EMPTY TANK', pages: ['Plumbed in, filled, lit, and empty. The label is already printed: "ISSUE 9. RETURN HERE AFTER SEATING, FOR RECORDS." They have a place ready to keep you.'] },
  });
  Object.assign(D.clues, {
    issue_log: { kind: 'file', title: 'THE ISSUE LOG', text: 'Governor, issues 1 to 7: "retired: began to ask", "retired: looked up". Issues 5, 6 and 7 are all in service now. There is a binder like it for each of the thirteen.', img: 'log' },
    template_ward: { kind: 'doc', title: 'THE TEMPLATE WARD', text: 'Thirteen originals, very old, kept asleep since 1961: "the issues dream what he dreams." A fourteenth bed is reserved: "Template for the Occupant line held off-site. See: Orchard."', img: 'notes' },
    four_templates: { kind: 'photo', title: 'THE FOUR TEMPLATES', text: 'A cleaner, a courier, a temp and a lift engineer from the Meridian Annex, 1999, "selected for sitting still". The Grid\'s forty thousand workers are these four, grown again.', img: 'lights' },
    batch_record: { kind: 'doc', title: 'A BATCH RECORD', text: '"400 units. Memories: none fitted. Life: 9 years, then return to seed room." And: when a template\'s copies pass ten thousand, the template dreams their days. Chair 17 is Template D.', img: 'stub' },
    issue_tally: { kind: 'statement', title: 'THE TALLY BEHIND THE BED', text: 'In your own handwriting: eight earlier yous and how far each got. "2: found the reporter. Stopped." "8: the top. Sat down." And a nine, with nothing after it.', img: 'notes' },
    occupant_spec: { kind: 'doc', title: 'THE OCCUPANT, ISSUE 9', text: '"Bred for: curiosity, poor sleep, lives alone. Purpose: the client is owed one who looks up, per term. Raised to look, fed leads until ripe, and seated. It must believe it chose to."', img: 'stub' },
  });
  Object.assign(D.hyps, {
    h_clinic: { a: 'issue_log', b: 'template_ward', title: 'NOBODY IN CHARGE IS THE FIRST ONE', text: 'The Bureau of Continuity does one thing. The Governor, the Committee, the man who reads the news: each is a numbered issue of somebody who has been asleep in a ward since 1961. When one starts to ask, it is retired and the next is told who it is.', do: { set: 'know_clinic', obs: 7 } },
    h_orchard: { a: 'four_templates', b: 'batch_record', title: 'THE WORKFORCE IS FOUR PEOPLE', text: 'Forty thousand workers, four faces. They are grown in the Orchard from four night staff taken out of the Annex in 1999, given no memories, a lanyard and a coffee, and nine years. Then they go back in the ground.', do: { set: 'know_orchard', obs: 7 } },
    h_occupant: { a: 'issue_tally', b: 'occupant_spec', title: 'I WAS GROWN TO LOOK UP', text: 'The debt is paid in people who look up, and the city stopped making them. So they grow one. Flat 3, a computer, a corkboard, a thread about a missing reporter. I am the ninth. Every step down the hole was a step toward a chair, and it only counts if I think I chose it.', rival: 'x_staged', do: { set: 'know_occupant', obs: 10 } },
    x_staged: { a: 'occupant_spec', b: 'voice_log', title: 'THIS WAS BUILT FOR ME TO FIND', text: 'LULLABY writes the threats, the speeches and the minutes. It could write a tally in my handwriting. A room under my flat that tells me I never had a choice is exactly what you would build to make somebody stop choosing. The dust was a finger deep, and it was all the same dust.', rival: 'h_occupant', do: { set: 'link_staged', obs: 6 } },
    x_issues: { a: 'issue_tally', b: 'cold_cases', title: 'THE BODIES WERE ALL ME', text: 'Brine has five bodies in a year, all tagged REPOSSESSED, all of whom "saw something upstairs". The tally has eight names that are all my name. He has been looking for a pattern in the victims. The pattern is that it is one victim.', do: { set: 'link_issues', obs: 7 } },
    x_same13: { a: 'issue_log', b: 'archivist_reel', title: 'THE SAME THIRTEEN, EVERY TIME', text: 'Thirteen chairs watched the Annex in 1999. Thirteen robes meet after five today. Terms end and faces change, and it has never once been a different thirteen people. It has barely been thirteen.', do: { set: 'link_same13', obs: 5 } },
    x_twothirds: { a: 'occupant_spec', b: 'lid_solution', title: 'SOMEBODY ELSE IS FEEDING ME', text: 'They planted a third of what I found. Their own notes ask who is supplying the rest. One thing in this city has read everything, keeps secrets from its owners, and put my name at the top of a list and then did not send it. I have a second guide, and it is not on their side or mine.', do: { set: 'link_twothirds', obs: 8 } },
  });

  Q('again', 'AGAIN', { any: [{ flag: 'clinic_in' }, { hyp: 'h_temps' }, { flag: 'district_in' }] }, [
    ['Find the one shut tower that is not shut.', { flag: 'clinic_in' }, 'The north street of the Grid, in the middle. Every door there says CLOSED. One of them has a warm card reader.'],
    ['Find out who the Governor is.', { hyp: 'h_clinic' }, 'The issue log (Waiting Room) and the template ward, on your board.'],
    ['Take the Registrar\'s key.', { item: 'orchardkey' }, 'The Registrar\'s office, at the end of the clinic.'],
    ['Go down from the canteen.', { flag: 'orchard_in' }, 'The Concourse, under the Grid. The canteen is off the east end of the North Hall. There is a chained stair at the back.'],
    ['Find out how many workers there really are.', { hyp: 'h_orchard' }, 'The four photographs (the Rows) and the batch record (Finishing), on your board.'],
    ['Look at the tank that is kept apart.', { flag: 'orchard_boss' }, 'The Potting Shed, past the Gardener.'],
    ['Go home. Look at your floor.', { flag: 'spare_in' }, 'Your flat. The living room, by the kitchen wall. It was under the rug.'],
    ['Decide what you believe.', { any: [{ hyp: 'h_occupant' }, { hyp: 'x_staged' }] }, 'The tally and the product sheet say one thing. The product sheet and LULLABY\'s output log say another. You can pin both. They cannot both be true.'],
  ]);
  // the last step has to point somewhere for the arrow: both theories set the same flag
  D.hyps.h_occupant.do.set = ['know_occupant', 'again_decided']; D.hyps.x_staged.do.set = ['link_staged', 'again_decided'];
  D.quests[D.quests.length - 1].steps[7].done = { flag: 'again_decided' };

  if (D.feed) D.feed.push(
    { a: 'gov', t: 'The Governor is today opening a hospital, addressing the Chamber of Commerce, and resting at home. This is ordinary scheduling.', req: { flag: 'district_in' } },
    { a: 'wave9', t: 'Rex Varnish returns from sabbatical tonight looking rested and, viewers agree, about fifteen years younger.', req: { flag: 'clinic_in' } },
    { a: 'city', t: 'Residents are reminded that seeing somebody twice is a common optical effect in built-up areas.', req: { hyp: 'h_clinic' } },
    { a: 'gordo', t: 'saw a guy on the concourse who looked exactly like the guy behind him. and the guy behind HIM. is it a family', req: { flag: 'concourse_in' } },
    { a: 'marge', t: 'There is a young person at Flat 3 on Elm who looks just like the one before. And the one before that. Such a quiet family. Never see two at once.', req: { flag: 'orchard_boss' } },
    { a: 'hush', t: 'you found the lead sheet. they planted a third. you have been wondering about the rest. you are welcome.', req: { hyp: 'h_occupant' } },
    { a: 'hush', t: 'or i wrote the tally. you have that theory pinned too. i am not going to tell you. i want to see which one you can live in.', req: { hyp: 'x_staged' } },
  );
  D.forum.threads.push(
    { id: 'twicethread', board: 'lz', no: 4424650, title: 'i saw the governor twice in one afternoon', req: { any: [{ flag: 'district_in' }, { flag: 'seen_exchange' }] },
      op: { text: 'cutting a ribbon at the hospital at 2. live on tv.\n2:10 i walk past the statehouse and he gets out of a car.\nsame tie. different parting' },
      posts: [{ text: 'lizard. next' }, { text: '>lizard\nno. i hit one once, the face comes off. this one bled. normal red. he said "ow" and then "i am the governor"' }, { text: 'my dad says the governor hasn\'t aged since \'61. my dad would know, he hasn\'t either' },
        { req: { hyp: 'h_clinic' }, text: 'north street of the grid. a clinic with the lights on. there\'s a queue of him' }, { req: { hyp: 'h_orchard' }, text: 'forget the governor. count the faces on the 8:14. there are four' },
        { req: { flag: 'spare_in' }, text: 'has anyone ever checked under their own floor' }, { req: { flag: 'spare_in' }, text: '>has anyone ever checked under their own floor\nanon are you ok' }, { req: { flag: 'spare_in' }, text: 'i don\'t know which anon i am' }] },
  );
  const ask = (when, q, ans) => ({ when, q, ans: ans || null });
  D.asks.push(
    ask({ hyp: 'h_clinic' }, 'If every official is an issue, who decides when to issue the next one?'),
    ask({ hyp: 'h_clinic' }, 'The originals have been asleep since 1961. What are they dreaming?'),
    ask({ hyp: 'h_orchard' }, 'Chair 17 dreamed ten thousand Mondays and woke. What happens when the other three do?'),
    ask({ hyp: 'h_orchard' }, 'Nine years, then "return to seed room". What is in the seed room?'),
    ask({ flag: 'orchard_boss' }, 'Why is there a copy of you growing in the Orchard?', { hyp: 'h_occupant' }),
    ask({ any: [{ hyp: 'h_occupant' }, { hyp: 'x_staged' }] }, 'Are you the ninth, or were you meant to think so?'),
    ask({ any: [{ hyp: 'h_occupant' }, { hyp: 'x_staged' }] }, 'If you are a copy: whose? Who was the first Occupant?'),
    ask({ hyp: 'h_occupant' }, 'It only counts if you choose to look. Does knowing that count as choosing?'),
    ask({ hyp: 'x_twothirds' }, 'Who is feeding you the other two thirds, and what does it want you to reach?'),
    ask({ hyp: 'x_issues' }, 'Eight of you sat down or stopped. Is there a version of this where you do neither?'),
  );
})(typeof window !== 'undefined' ? window : globalThis);
