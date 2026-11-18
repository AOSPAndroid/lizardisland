// ============================================================================
// THE RABBIT HOLE: it gets grim. Coldblood Tower's contracts are with a demon, THE CREDITOR, and the
// people who looked up are found around the city with a tag on them: REPOSSESSED.
// The government arc: THE STATEHOUSE (a press pass from Dana gets you in), where the officials are
// reptiles in faces, and under it THE COMMITTEE, "the session after the session", where they are worse.
//   THE STATEHOUSE   the rotunda, the press gallery, the committee rooms, the Chief of Staff, the Governor
//   THE COMMITTEE    the sub-basement: robes, the previous administrations, the offering, the quorum, the Speaker
// Side stories: COLD CASES (five bodies, five tags, one detective nobody listens to) and MARA (an aide
// who was "reassigned downstairs"). Every person, office and agency here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, A = D.maps.avalon;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const Q = (id, title, req, steps, side) => D.quests.push({ id, title, req, side: !!side, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const kit = (map, at, items, flags, more) => ({ map, at, st: Object.assign({ items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 16, weapon: 'bat' }, more || {}) });
  const cleared = (...ids) => { const flags = {}, persist = {}; for (const id of ids) for (const o of D.maps[id].objs) if (o.k === 'door') { if (o.kind === 'lock' || o.kind === 'biglock') persist[id + '/' + o.id] = 'open'; else if (o.when && o.when.flag) for (const f of [].concat(o.when.flag)) flags[f] = true; } return { flags, persist }; };
  const BIG = [26, 15];

  Object.assign(D.items, {
    presspass: { name: 'PRESS PASS', desc: 'Dana\'s old WAVE 9 press pass, with your photo taped over hers. "PRESS - ADMIT TO PUBLIC GALLERIES". It gets you into the Statehouse.' },
    committeekey: { name: 'THE COMMITTEE KEY', desc: 'An iron key from the Governor\'s desk. The tag says "SESSION AFTER THE SESSION - QUORUM OF 13 - BRING THE OFFERING".' },
    toetag: { name: 'A TAG', stack: true, desc: 'A paper tag on a string: "REPOSSESSED. ACCOUNT CLOSED. COLDBLOOD CAPITAL, COLLECTIONS." Detective Brine wants to see these.' },
    marabadge: { name: 'MARA\'S BADGE', desc: 'A Statehouse staff badge: "MARA VANCE - AIDE TO THE COMMITTEE". There is a thumbprint on it that is not ink.' },
  });
  Object.assign(D.props, { body: { w: 10, h: 5, solid: false }, bodysheet: { w: 11, h: 4, solid: false }, bodybag: { w: 11, h: 4, solid: false }, altar: { w: 8, h: 5 },
    pentagram: { w: 8, h: 8, solid: false }, bloodpool: { w: 6, h: 5, solid: false }, bloodtrail: { w: 12, h: 3, solid: false }, chalk: { w: 10, h: 6, solid: false } });
  const brawl = o => Object.assign({ ai: 'brawler', r: 2.3, speed: 28, sight: 80, reach: 9, windup: 0.42, lunge: 92, lungeT: 0.19, dmg: 1, recover: 0.55, cd: [0.35, 0.9], weight: 1, coins: [2, 4] }, o);
  const mini = o => Object.assign({ boss: true, r: 3.0, sight: 99, dmg: 1, weight: 3, coins: [0, 0] }, o);
  Object.assign(C.foes, {
    imp: brawl({ name: 'IMP', hp: 3, r: 2.0, speed: 38, lunge: 104, lungeT: 0.17, windup: 0.34, weight: 0.8 }),
    demon: brawl({ name: 'COLLECTOR', hp: 7, r: 2.8, speed: 23, reach: 11, lunge: 116, lungeT: 0.23, windup: 0.55, recover: 0.7, weight: 2.4, coins: [4, 8] }),
    ceo: mini({ name: 'THE CHIEF EXECUTIVE', ai: 'brawler', hp: 18, r: 3.2, speed: 26, reach: 12, windup: 0.5, lunge: 124, lungeT: 0.23, recover: 0.6, cd: [0.35, 0.85], summon: { type: 'faithful', n: 2 } }),
    chief: mini({ name: 'THE CHIEF OF STAFF', ai: 'brawler', hp: 16, speed: 28, reach: 11, windup: 0.5, lunge: 118, lungeT: 0.22, recover: 0.6, cd: [0.35, 0.9], summon: { type: 'exec', n: 2 } }),
    treasurer: mini({ name: 'THE TREASURER', ai: 'shooter', hp: 16, speed: 20, near: 24, far: 46, windup: 0.6, dart: 100, dartR: 1.3, cd: [0.9, 1.5], range: 66, reach: 9, summon: { type: 'imp', n: 2 } }),
    governor: mini({ name: 'THE GOVERNOR', ai: 'brawler', hp: 28, r: 3.6, speed: 26, reach: 13, windup: 0.55, lunge: 130, lungeT: 0.24, recover: 0.6, cd: [0.3, 0.8], weight: 4.5, summon: { type: 'imp', n: 3 }, enrage: { at: 0.3, speed: 35, cd: [0.15, 0.45] } }),
    speaker: mini({ name: 'THE SPEAKER', ai: 'floater', hp: 36, r: 4.8, speed: 16, orbit: 32, windup: 0.85, ring: { vr: 34, max: 54, th: 2.6, gap: 1.0 }, cd: [1.4, 2.1], weight: 7, fly: true, summon: { type: 'demon', n: 2 }, enrage: { at: 0.3, cd: [0.9, 1.4] } }),
  });

  // ------------------------------------------------------------------ THE STATEHOUSE (the Exchange, across the plaza from the fountain)
  D.buildLevel({ id: 'statehouse', name: 'THE STATEHOUSE', place: 'THE STATEHOUSE (THE EXCHANGE)', theme: 'state', dark: 0.3, lightCol: '#fff4dc', wallH: 13, room: BIG,
    scatter: [['plant', 1], ['bench', 1]],
    entry: { map: 'avalon', at: 'statedoor', x: 401, y: 20, sx: 401.5, sy: 21.6, needs: { item: 'presspass' }, deny: 'statedeny',
      building: { x0: 388, y0: 4, x1: 414, y1: 20, facade: { style: 'museum', col: [222, 216, 200], sign: 'THE STATEHOUSE' } }, paint: [['ht', 44, 388, 4, 414, 20], ['noroof', 388, 4, 414, 20]] },
    rooms: [
      { name: 'THE ROTUNDA', floor: 'P', foes: ['exec', 'exec'], gate: 'open', npc: ['sh_guide', 'clerk', 12.5, 3.2],
        props: [['statue', 5, 2.4, { read: 'sh_statue' }], ['statue', 20, 2.4, { read: 'sh_statue2' }], ['fountain', 12.5, 10.6, { read: 'sh_seal' }]], walls: [['portrait', 8, { read: 'sh_portrait' }], ['banner', 17, { read: 'sh_banner' }]] },
      { name: 'THE PRESS GALLERY', floor: 'c', foes: ['exec', 'exec', 'exec', 'bodyguard'], gate: 'clear',
        props: [['studiocam', 5, 2.6, { read: 'sh_camera' }], ['bench', 19, 2.6], ['bench', 6, 12.4, { read: 'sh_notebook' }], ['newsdesk', 19, 12, { read: 'sh_podium' }]] },
      { name: 'THE HALL OF GOVERNORS', floor: 'P', foes: ['bodyguard', 'bodyguard', 'exec', 'exec'], gate: 'sensors',
        props: [['statue', 6, 12.2], ['statue', 19, 12.2]], walls: [['portrait', 4, { read: 'sh_gov1' }], ['portrait', 9, { read: 'sh_gov2' }], ['portrait', 16, { read: 'sh_gov3' }], ['portrait', 21, { read: 'sh_gov4' }]] },
      { name: 'THE COMMITTEE ROOMS', floor: 'c', foes: ['exec', 'exec', 'exec', 'exec'], gate: 'key',
        props: [['boardtable', 12.5, 3.4, { read: 'sh_table' }], ['bookshelf', 4, 12.2], ['bookshelf', 21, 12.2, { read: 'sh_bills' }]],
        clue: ['papers', 8.6, 12.4, 'session_minutes', ['The minutes of the Committee. The public session ends at 5:00 with "NO FURTHER BUSINESS".', 'Then, in different ink: "THE SESSION AFTER THE SESSION. Sub-basement. Quorum of thirteen. Robes. Bring the offering. The public record ends here."']] },
      { name: 'OFFICE OF THE CHIEF OF STAFF', floor: 'c', foes: [['chief', 12.5, 6, { dead: 'chief_dead' }], 'exec'], gate: 'clear', chest: ['heartp', 23.6, 12.6, false],
        props: [['deskexec', 12.5, 2.2, { read: 'sh_chiefdesk' }], ['cabinet', 4, 2.2, { read: 'sh_staff' }], ['plant', 22, 2.4]] },
      { name: 'THE RECORDS VAULT', floor: 'n', dark: 0.72, foes: ['faithful', 'faithful', 'faithful'], gate: 'levers', levers: { order: [1, 0, 2], plaque: 'sh_plaque' },
        props: [['bodysheet', 6, 10.4, { read: 'sh_body1' }], ['bodysheet', 12.5, 11.6, { read: 'sh_body2' }], ['bodysheet', 19, 10.4, { read: 'sh_body3' }], ['bloodtrail', 12.5, 13.2, { r: 6 }], ['cabinet', 22, 12.2, { read: 'sh_vault' }]] },
      { name: 'THE BACK STAIRS', floor: 'n', dark: 0.8, foes: ['imp', 'imp', 'imp', 'faithful'], gate: 'clear',
        props: [['bloodtrail', 7, 7.6, { r: 7 }], ['bloodtrail', 17, 7.4, { r: 7 }], ['bloodpool', 21, 11, { r: 5, read: 'sh_pool' }], ['body', 5, 11.6, { read: 'sh_body4' }], ['candles', 20, 2.6]] },
      { name: 'THE GOVERNOR\'S OFFICE', floor: 'c', props: [['deskexec', 12.5, 2.2, { read: 'sh_govdesk' }], ['pentagram', 12.5, 8.6, { r: 26, read: 'sh_rug' }], ['candles', 4, 12.4], ['candles', 21, 12.4]],
        clue: ['papers', 20, 12.4, 'governor_oath', ['The Governor\'s REAL oath of office, framed behind the public one. "I do solemnly swear to keep the offering on schedule, the public looking down, and the account in good standing."', '"Sworn before the Speaker, the Committee and THE CREDITOR." It is signed, and it is not signed in ink.']] },
    ],
    boss: ['governor', 12.5, 6.2], reward: ['committeekey', 4, 11], hyp: 'h_state', secs: 900, kit: kit('avalon', 'statedoor', { presspass: true }, {}) });

  // ------------------------------------------------------------------ THE COMMITTEE (the sub-basement)
  const SH = D.maps.statehouse, shb = SH.rooms[SH.rooms.length - 1];
  D.buildLevel({ id: 'committee', name: 'THE COMMITTEE', place: 'THE COMMITTEE (UNDER THE STATEHOUSE)', theme: 'ritual', dark: 0.84, lightCol: '#ff5a4a', flicker: 1, wallH: 13, room: BIG, music: 'tense',
    scatter: [['candles', 3]],
    entry: { map: 'statehouse', at: 'substairs', walk: false, kind: 'stairsdown', label: 'GO DOWN', x: shb.x0 + 22, y: shb.y0 + 9, sx: shb.x0 + 20.6, sy: shb.y0 + 9.5, needs: { item: 'committeekey' }, deny: 'committeedeny' },
    rooms: [
      { name: 'THE STAIRS DOWN', floor: 'n', foes: ['imp', 'imp'], gate: 'open',
        props: [['bloodtrail', 8, 7.6, { r: 8 }], ['bloodtrail', 17, 7.4, { r: 8 }], ['papers', 20.6, 11.6, { id: 'marabadge', act: 'take_marabadge' }], ['bloodpool', 19, 12.6, { r: 4 }]], walls: [['bloodglyph', 8, { read: 'cm_wall' }]] },
      { name: 'THE ROBING ROOM', floor: 'X', foes: ['faithful', 'faithful', 'faithful', 'faithful'], gate: 'clear',
        props: [['skinrack', 6, 2.4, { read: 'cm_robes' }], ['skinrack', 19, 2.4], ['bench', 6, 12.4, { read: 'cm_shoes' }]] },
      { name: 'THE PREVIOUS ADMINISTRATIONS', floor: 'X', foes: ['imp', 'imp', 'imp', 'faithful'], gate: 'key',
        props: [['bodybag', 5, 3.2, { read: 'cm_admin1' }], ['bodybag', 12.5, 3.2], ['bodybag', 20, 3.2, { read: 'cm_admin2' }], ['bodysheet', 5, 11.6], ['bodysheet', 20, 11.6, { read: 'cm_admin3' }]] },
      { name: 'THE ANTECHAMBER', floor: 'X', foes: ['faithful', 'faithful', 'demon'], gate: 'sensors',
        props: [['pentagram', 12.5, 11, { r: 14 }], ['candles', 5, 12.4, { read: 'cm_candles' }], ['candles', 20, 12.4]], walls: [['bloodglyph', 5, {}], ['bloodglyph', 20, { read: 'cm_wall2' }]] },
      { name: 'THE OFFERING ROOM', floor: 'X', foes: [['treasurer', 12.5, 4.6, { dead: 'treasurer_dead' }], 'faithful'], gate: 'clear',
        props: [['altar', 12.5, 2.6, { read: 'cm_altar' }], ['pentagram', 12.5, 8.4, { r: 28 }], ['body', 5, 11.4, { read: 'cm_offering1' }], ['body', 20, 11.4, { read: 'cm_offering2' }], ['bloodpool', 8, 6, { r: 5 }]],
        clue: ['papers', 21, 2.6, 'offering_ledger', ['The Treasurer\'s ledger. One column: "TERM OF OFFICE". The other: "PAID WITH". Every term, one name. Every name is somebody who went missing.', 'Next to each name, the same note: "LOOKED UP. ASKED A QUESTION. REPOSSESSED." The last entry is in pencil: "M. VANCE (AIDE) - PENDING".']] },
      { name: 'THE QUORUM', floor: 'X', foes: ['exec', 'exec', 'exec', 'exec', 'faithful', 'faithful'], gate: 'clear', chest: ['heartp', 23.6, 12.6, false],
        props: [['pentagram', 12.5, 7.4, { r: 40, read: 'cm_quorum' }], ['candles', 4, 2.6], ['candles', 21, 2.6], ['candles', 4, 12.4], ['candles', 21, 12.4]] },
      { name: 'THE PIT', floor: 'X', dark: 0.95, foes: ['imp', 'imp', 'imp', 'demon', 'demon'], gate: 'levers', levers: { order: [2, 0, 1], plaque: 'cm_plaque' },
        props: [['bloodpool', 6, 11, { r: 6 }], ['bloodpool', 19, 6, { r: 5 }], ['body', 20, 11.6, { read: 'cm_pit' }]] },
      { name: 'THE FLOOR OF THE HOUSE (BELOW)', floor: 'X', props: [['pentagram', 12.5, 7.8, { r: 44 }], ['altar', 21, 2.6, { read: 'cm_chair' }], ['candles', 4, 2.6]],
        clue: ['papers', 20, 12.4, 'creditor_pact', ['The pact, on a lectern, older than the building. "THE GOVERNMENT OF THIS PLACE borrows calm, order and long terms of office from THE CREDITOR."', '"SECURITY FOR THE LOAN: the city. INTEREST: one who looks up, per term." The lender\'s mark is the same open eye as on the Coldblood contract. Same creditor. Different debtors.']] },
    ],
    boss: ['speaker', 12.5, 6.2], reward: ['heartc', 4, 11], hyp: 'h_committee', secs: 900,
    kit: kit('statehouse', 'substairs', { presspass: true, committeekey: true }, Object.assign({ statehouse_boss: true, statehouse_in: true }, cleared('statehouse').flags), { persist: Object.assign({ 'statehouse/statehouseboss': 'dead' }, cleared('statehouse').persist) }) });

  // ------------------------------------------------------------------ COLD CASES: five people found around the city, each with a tag
  const SITES = [[35.6, 8, 'the alley by Maple Court', 'A night-shift cleaner from the tower.'], [97, 32, 'Old Town', 'A clerk from the Ledger Building.'], [151, 54.4, 'the Lower Stacks', 'A courier. His bag is full of red envelopes.'],
    [300, 55, 'the Midtown piers', 'An accountant. Her calculator is still on.'], [398, 40, 'the Exchange plaza', 'A junior analyst, in the shadow of the tower.']];
  SITES.forEach(([x, y, where, who], k) => {
    const sid = 'take_tag' + k, f = 'got_tag' + k;
    D.scripts[sid] = [{ if: { flag: f }, say: ['A chalk outline and a dark stain. The city has already stepped over it.'] },
      { say: ['A chalk outline on the ground in ' + where + '. ' + who, 'The police tape is already gone. Tied to a railing nearby, where nobody bothered to look: a paper tag. "REPOSSESSED. ACCOUNT CLOSED. COLDBLOOD CAPITAL, COLLECTIONS."'], do: { give: 'toetag', set: f, obs: 2 } }];
    A.objs.push(P('chalk', x, y, { id: 'chalk' + k, act: sid }));
    D.storyItems = (D.storyItems || []).concat([{ map: 'avalon', id: 'chalk' + k, item: 'toetag' }]);
  });
  A.objs.push(N('det_brine', 'detective', 60.5, 9.4), N('mara_roommate', 'librarian', 403.6, 39.6));

  // ------------------------------------------------------------------ words
  Object.assign(D.scripts, {
    statedeny: [{ say: ['Marble steps, bronze doors, a guard with a clipboard. "Public galleries are for accredited press and invited guests."', 'Dana was press. Dana might still have a pass.'] }],
    committeedeny: [{ say: ['An iron door behind the Governor\'s desk, with no handle, only a keyhole shaped like an eye.'] }],
    take_marabadge: [{ if: { any: [{ item: 'marabadge' }, { flag: 'mara_done' }] }, say: ['One shoe. That is all that is left here.'] }, { say: ['At the bottom of the stairs: one shoe, a broken lanyard, and a Statehouse badge. "MARA VANCE - AIDE TO THE COMMITTEE".', 'The smear on the floor leads on, downward. You take the badge. Somebody will want to know.'], do: { give: 'marabadge', obs: 3 } }],
    sh_guide: [{ if: { not: 'met_sh_guide' }, who: 'THE TOUR GUIDE', say: ['Welcome to the Statehouse! Built 1791. The dome is copper. The floor is marble. The basement is not on the tour.', 'Press? Lovely. Gallery\'s through there. Session ends at five sharp. Everyone goes home at five. EVERYONE. If you hear chanting after five, that\'s the heating.'], do: { set: 'met_sh_guide' } }, { who: 'THE TOUR GUIDE', say: ['The Governor has served nine terms. He doesn\'t age. Clean living, he says. He does look very... well preserved.'] }],
    det_brine: [
      { if: { flag: 'cases_done' }, who: 'DETECTIVE BRINE', say: ['Five tags. I handed them in. The file was closed by lunch. The captain has a new watch. I have a new desk, in the basement.', 'Doesn\'t matter. Now two of us know.'] },
      { if: { has: { toetag: 5 } }, who: 'DETECTIVE BRINE', say: ['Five. All five. Same tag, same string, same handwriting. "REPOSSESSED". Like they were furniture.', 'Every one of them worked in the Exchange. Every one of them told somebody "I saw something upstairs" the week before.', 'I can\'t arrest a building. But I can write it down where they can\'t burn it. Take my notes. And this. You\'ll need it more than me.'], do: { take: ['toetag', 'toetag', 'toetag', 'toetag', 'toetag'], set: 'cases_done', clue: 'cold_cases', give: 'heartc' } },
      { if: { not: 'met_det_brine' }, who: 'DETECTIVE BRINE', say: ['Five bodies in a year. Five. All "natural causes". All found outside, laid out neat, like somebody returned them.', 'I\'m told to stop looking. So I\'m asking a kid with a baseball bat. That\'s where we are.', 'Each one had a paper tag on it. Uniforms never bagged them. If you find the sites, find the tags: the alley by Maple Court, Old Town, the Lower Stacks, the Midtown piers, the Exchange plaza.'], do: { set: 'met_det_brine' } },
      { who: 'DETECTIVE BRINE', say: ['Five sites. Chalk on the ground. The tags are still there. Nobody looks.'] },
    ],
    mara_roommate: [
      { if: { flag: 'mara_done' }, who: 'MARA\'S ROOMMATE', say: ['I put her badge on the fridge. Next to the note. I\'m leaving the city on Thursday. I\'m not telling anyone where.'] },
      { if: { item: 'marabadge' }, who: 'MARA\'S ROOMMATE', say: ['That\'s her badge. That\'s... where did you... no. Don\'t tell me where.', 'She said they had a second session. After five. She said the Speaker wasn\'t wearing his face. I told her she was tired.', 'Take this. She hid it in the flour jar. She said if she didn\'t come home, give it to whoever comes asking.'], do: { take: 'marabadge', set: 'mara_done', clue: 'mara_note', give: 'heartp' } },
      { if: { not: 'met_mara_roommate' }, who: 'MARA\'S ROOMMATE', say: ['Have you seen Mara? Mara Vance. Works at the Statehouse. Aide to the Committee. She didn\'t come home on Thursday.', 'Her office says she was "reassigned downstairs". The Statehouse doesn\'t HAVE a downstairs. I\'ve been standing here for four days.'], do: { set: 'met_mara_roommate' } },
      { who: 'MARA\'S ROOMMATE', say: ['"Reassigned downstairs." If you get in there, please. Anything. Her badge, her shoes, anything.'] },
    ],
  });
  D.scripts.danahome.unshift(
    { if: { flag: ['know_spire3', 'know_committee'], not: 'dana_grim' }, who: 'DANA VOX', say: ['The family and the government owe the same thing to the same... lender. And they pay it in people. People who looked up.', 'I looked up. In 1999. On air. And I got a weather report and nine days in a hum tunnel instead of a tag on my toe. Why?', 'Because somebody upstairs said "not yet". About me. About YOU. I don\'t think we were spared. I think we were saved for later.'], do: { set: 'dana_grim', obs: 5 } },
    { if: { flag: 'seen_exchange', not: 'got_presspass' }, who: 'DANA VOX', say: ['The Exchange. You went to the Exchange. Then you\'ve seen the Statehouse across the plaza from the tower.', 'I covered that building for six years. They hold a session at two. Then they hold ANOTHER one, after five, that isn\'t in any record. An aide tried to tell me about it once. She stopped answering her phone.', 'Take my press pass. Tape your photo over mine. It gets you into the gallery. After that you\'re on your own.'], do: { give: 'presspass', set: 'got_presspass' } },
  );
  Object.assign(D.reads, {
    sh_statue: { style: 'plaque', title: 'A STATUE', pages: ['"JUSTICE". She is blindfolded. Somebody has carved a second blindfold over the first.'] },
    sh_statue2: { style: 'plaque', title: 'A STATUE', pages: ['"THE PEOPLE". A crowd in bronze, all looking at their feet.'] },
    sh_seal: { style: 'plaque', title: 'THE GREAT SEAL', pages: ['The seal of the state, in the rotunda floor: a tower, a wave, and a motto in a dead language. A tour leaflet translates it: "HEADS DOWN."'] },
    sh_portrait: { style: 'plaque', title: 'A PORTRAIT', pages: ['"THE FIRST GOVERNOR, 1791." He is shaking hands with somebody who has been painted out. The hand he is shaking has too many knuckles.'] },
    sh_banner: { style: 'plaque', title: 'A BANNER', pages: ['"NINE TERMS OF STABILITY". Nine identical campaign photos. He has not aged between any of them.'] },
    sh_camera: { style: 'note', title: 'A TV CAMERA', pages: ['A WAVE 9 camera, pointed at the floor of the House. The tape inside is labelled "5:00-MIDNIGHT. DO NOT BROADCAST. DO NOT WATCH."'] },
    sh_notebook: { style: 'paper', title: 'A REPORTER\'S NOTEBOOK', pages: ['Left on a bench. "They vote yes on everything. All of them. In the same voice."', 'The last page: "stayed after 5. hid in gallery. they came back in ROBES. the speaker took his" and then nothing. The pen is on the floor.'] },
    sh_podium: { style: 'note', title: 'THE PODIUM', pages: ['The press podium. The prepared statement on it is dated next Thursday: "The Governor regrets the unfortunate passing of ____." The blank has been left for a name.'], think: ['A template.', 'They write them in advance.', 'THE BLANK IS MY SIZE.'] },
    sh_gov1: { style: 'plaque', title: 'GOVERNOR, 1791-1830', pages: ['Painted in oils. Pale. Unblinking. "Died in office." There is no grave.'] },
    sh_gov2: { style: 'plaque', title: 'GOVERNOR, 1830-1901', pages: ['A different name. The same face. The painter has given up and just copied the last one.'] },
    sh_gov3: { style: 'plaque', title: 'GOVERNOR, 1901-1983', pages: ['A photograph now. The same face. Behind him, somebody in a robe has moved during the exposure and left a red blur.'] },
    sh_gov4: { style: 'plaque', title: 'GOVERNOR, 1983-PRESENT', pages: ['The current one. The same face. In this one he has forgotten to put the eyes in properly: they are yellow, and the pupils are slits.'] },
    sh_table: { style: 'note', title: 'THE COMMITTEE TABLE', pages: ['Thirteen chairs. Thirteen glasses of water, untouched. Thirteen name cards, and under each name, scratched into the wood by a fingernail: a tally of terms.'] },
    sh_bills: { style: 'book', title: 'BILLS', pages: ['"AN ACT TO KEEP THINGS AS THEY ARE." Passed unanimously, every year since 1791. The margins are full of small red thumbprints.'] },
    sh_chiefdesk: { style: 'note', title: 'THE CHIEF OF STAFF\'S DESK', pages: ['A staffing memo. "VANCE, M. (AIDE): asked about the evening session. REASSIGNED DOWNSTAIRS. Do not process final pay."'] },
    sh_staff: { style: 'paper', title: 'STAFF FILES', pages: ['A drawer of files stamped REASSIGNED DOWNSTAIRS. Forty years of them. None of the files has a forwarding address.'] },
    sh_plaque: { style: 'plaque', title: 'THE VAULT', pages: ['"RECORDS ARE SEALED IN THE ORDER THEY ARE MADE: THE QUESTION, THEN THE ANSWER, THEN THE SILENCE."', 'Three levers, left to right: ANSWER, QUESTION, SILENCE.'] },
    sh_body1: { style: 'note', title: 'UNDER A SHEET', pages: ['Somebody under a sheet, on the floor of the records vault, filed like a document. A tag on the toe: "AUDITOR. ASKED A QUESTION."'] },
    sh_body2: { style: 'note', title: 'UNDER A SHEET', pages: ['A tag: "CLERK. STAYED LATE." The sheet is still warm. You do not lift it.'] },
    sh_body3: { style: 'note', title: 'UNDER A SHEET', pages: ['A tag: "REPORTER (WAVE 9). HID IN THE GALLERY." There is a press pass pinned to the sheet. It is the same kind as yours.'], think: ['Poor soul.', 'Same pass as mine.', 'THEY HAVE A SHEET MY SIZE.'] },
    sh_vault: { style: 'paper', title: 'A CABINET', pages: ['Death certificates, signed in advance, with the names left blank. "CAUSE: NATURAL." A whole drawer of them.'] },
    sh_pool: { style: 'note', title: 'BLOOD', pages: ['A pool of blood at the foot of the back stairs, with small three-toed footprints leading out of it and up the wall.'] },
    sh_body4: { style: 'note', title: 'A BODY', pages: ['A security guard, face down. His radio is still on. A calm voice on it says: "Session resumes. All staff to remain looking down."'] },
    sh_govdesk: { style: 'note', title: 'THE GOVERNOR\'S DESK', pages: ['A desk made from the doors of the old courthouse. In the drawer: nine faces of the same man, in different ages, numbered by term.'] },
    sh_rug: { style: 'note', title: 'UNDER THE RUG', pages: ['The state seal rug has been kicked aside. Under it, painted on the floorboards in blood gone black: a five-pointed star, point down, in a circle. The paint is fresh at the edges. They touch it up.'] },
    cm_wall: { style: 'plaque', title: 'RED SYMBOLS', pages: ['Painted along the stairwell at hand height, the way you would mark a route: an eye, an arrow down, an eye, an arrow down.'] },
    cm_robes: { style: 'note', title: 'ROBES', pages: ['Thirteen black robes on hooks, each with a brass plate: SENATOR. SENATOR. TREASURER. JUDGE. GOVERNOR. SPEAKER. The hems are stiff and dark.'] },
    cm_shoes: { style: 'note', title: 'A BENCH', pages: ['Under the bench, in a neat row: the shoes of everyone who came down here and did not need them again. There are a lot of shoes.'] },
    cm_admin1: { style: 'note', title: 'A BAG', pages: ['A black bag with a brass label: "ADMINISTRATION OF 1830-1901. RETIRED." It is the shape of a man. It is much too light.'] },
    cm_admin2: { style: 'note', title: 'A BAG', pages: ['"ADMINISTRATION OF 1901-1983." The zip is open a hand\'s width. Inside: a suit, folded, and a face, folded.'] },
    cm_admin3: { style: 'note', title: 'UNDER A SHEET', pages: ['Not an administration. A tag: "TOUR GUIDE (PREVIOUS). SAID THE BASEMENT WAS ON THE TOUR."'] },
    cm_candles: { style: 'note', title: 'CANDLES', pages: ['Black candles, burned down to different heights. Somebody keeps a little rota card next to them: "CANDLES: TREASURER. BLOOD: SPEAKER. MINUTES: NOBODY."'] },
    cm_wall2: { style: 'plaque', title: 'RED SYMBOLS', pages: ['"IN THE NAME OF THE CREDITOR, WHO LENDS AND DOES NOT FORGET." Under it, smaller, in a human hand: "help".'] },
    cm_altar: { style: 'note', title: 'THE ALTAR', pages: ['A stone slab with a gutter cut round the edge. It has been used. It was used recently. There is a legislative agenda on it, item 1: "THE OFFERING."'] },
    cm_offering1: { style: 'note', title: 'A BODY', pages: ['A man in a courier\'s jacket. A tag on him: "INTEREST PAYMENT - Q3". He was not a politician. He just delivered something to the wrong floor.'] },
    cm_offering2: { style: 'note', title: 'A BODY', pages: ['A woman in a cleaner\'s uniform. Her hand is still holding a cloth. She was wiping the star off the floor when they found her.'] },
    cm_quorum: { style: 'note', title: 'THE QUORUM', pages: ['Thirteen places round a star drawn in blood, point down, wide as the room. At each point, a stain in the shape of somebody kneeling.', 'In the middle, where the lines cross, the floor is worn into a shallow bowl.'], think: ['A ritual.', 'A budget meeting.', 'THERE IS NO DIFFERENCE.'] },
    cm_plaque: { style: 'plaque', title: 'THE PIT', pages: ['"WHAT IS OWED IS PAID IN THIS ORDER: THE BODY, THEN THE NAME, THEN THE MEMORY OF THE NAME."', 'Three chains, left to right: NAME, MEMORY, BODY.'] },
    cm_pit: { style: 'note', title: 'A BODY', pages: ['Somebody who got this far before you. A flashlight, a notebook, a baseball bat. The notebook\'s last line: "it says not yet to me too".'], think: ['Somebody else got this far.', 'With a bat.', 'I AM NOT THE FIRST ONE THEY GUIDED.'] },
    cm_chair: { style: 'note', title: 'THE SPEAKER\'S CHAIR', pages: ['A chair of black stone on a dais. The gavel beside it is a thigh bone. The agenda has one item, the same one, back to 1791: "RENEW THE LOAN."'] },
  });
  Object.assign(D.clues, {
    session_minutes: { kind: 'doc', title: 'THE COMMITTEE MINUTES', text: 'The public session ends at 5:00. Then: "THE SESSION AFTER THE SESSION. Sub-basement. Quorum of thirteen. Robes. Bring the offering."', img: 'notes' },
    governor_oath: { kind: 'doc', title: 'THE REAL OATH', text: '"To keep the offering on schedule, the public looking down, and the account in good standing." Sworn before THE CREDITOR. Not signed in ink.', img: 'stub' },
    offering_ledger: { kind: 'doc', title: 'THE TREASURER\'S LEDGER', text: 'Every term of office, paid with one missing person: "LOOKED UP. ASKED A QUESTION. REPOSSESSED." Last entry, in pencil: M. Vance (aide), pending.', img: 'log' },
    creditor_pact: { kind: 'symbol', title: 'THE PACT', text: 'The government borrows calm and long terms from THE CREDITOR. Security: the city. Interest: one who looks up, per term. Same open-eye mark as the Coldblood contract.', img: 'stub' },
    cold_cases: { kind: 'file', title: 'DETECTIVE BRINE\'S NOTES', text: 'Five bodies in a year, all from the Exchange, all "natural causes", all tagged REPOSSESSED by Coldblood Capital, Collections. All said "I saw something upstairs" the week before.', img: 'notes' },
    mara_note: { kind: 'statement', title: 'MARA\'S NOTE', text: '"If I don\'t come home: they meet again after five, in robes, under the building. The Speaker took his face off. There were thirteen. I counted twice."', img: 'notes' },
  });
  Object.assign(D.hyps, {
    h_state: { a: 'session_minutes', b: 'governor_oath', title: 'THE GOVERNMENT MEETS TWICE', text: 'Once in public, at two, to pass nothing. Once after five, in robes, under the building, to keep "the offering" on schedule. The Governor has sworn two oaths, and only one of them is in ink.', do: { set: 'know_state', obs: 6 } },
    h_committee: { a: 'offering_ledger', b: 'creditor_pact', title: 'THE CITY IS COLLATERAL', text: 'The officials are not in charge. They are in debt, to something called THE CREDITOR, and every term of office is paid for with a person who looked up. The city is the security on the loan.', do: { set: 'know_committee', obs: 8 } },
    x_pact: { a: 'blood_contract', b: 'creditor_pact', title: 'ONE CREDITOR, TWO DEBTORS', text: 'The family in the tower and the officials in the Statehouse signed with the same lender, under the same open eye. Business and government are not allies. They are co-signers.', do: { set: 'link_pact', obs: 6 } },
    x_cases: { a: 'cold_cases', b: 'offering_ledger', title: 'THE BODIES ARE INTEREST PAYMENTS', text: 'Brine\'s five "natural causes" are in the Treasurer\'s ledger, term by term. They were not murdered for what they knew. They were collected, on schedule, like rent.', do: { set: 'link_cases', obs: 5 } },
    x_mara: { a: 'mara_note', b: 'session_minutes', title: 'MARA COUNTED THIRTEEN', text: 'An aide stayed after five, counted thirteen robes, and wrote it down. The minutes say the same thing in their own hand. She was right, and it was the last thing she was.', do: { set: 'link_mara', obs: 4 } },
  });
  Q('statehouse', 'THE SESSION AFTER THE SESSION', { any: [{ item: 'presspass' }, { flag: 'know_spire2' }, { flag: 'met_mara_roommate' }] }, [
    ['Get a way into the Statehouse.', { item: 'presspass' }, 'Dana covered the Statehouse for six years. Visit the Exchange, then ask her at your apartment.'],
    ['Sit in the press gallery.', { flag: 'statehouse_in' }, 'The Statehouse is in the Exchange, across the plaza from the fountain.'],
    ['Find out why the Chief of Staff "reassigns" people.', { flag: 'chief_dead' }, 'His office is past the committee rooms.'],
    ['Confront the Governor.', { flag: 'statehouse_boss' }, 'His office is at the top of the back stairs. Bring hearts.'],
    ['Go downstairs.', { flag: 'committee_in' }, 'The iron door behind the Governor\'s desk takes the Committee key.'],
    ['Stop the Treasurer\'s offering.', { flag: 'treasurer_dead' }, 'In the offering room, past the previous administrations.'],
    ['Break the quorum and face the Speaker.', { flag: 'committee_boss' }, 'At the bottom. He is not wearing his face.'],
    ['Work out who the government answers to.', { hyp: 'h_committee' }, 'The Treasurer\'s ledger and the pact, on your board.'],
    ['Put the tower\'s contract next to the government\'s pact.', { hyp: 'x_pact' }, 'The contract from the top of Coldblood Tower and the pact from under the Statehouse.'],
  ]);
  Q('coldcases', 'COLD CASES', { any: [{ flag: 'met_det_brine' }, { flag: 'got_tag0' }, { flag: 'got_tag4' }] }, [
    ['Find the five tags.', { has: { toetag: 5 } }, 'Chalk outlines: the alley by Maple Court, Old Town, the Lower Stacks, the Midtown piers, the Exchange plaza.'],
    ['Bring them to Detective Brine.', { flag: 'cases_done' }, 'He stands on Main St, near the Galleria, every night.'],
    ['Find the other end of the paperwork.', { hyp: 'x_cases' }, 'Brine\'s notes and the Treasurer\'s ledger (under the Statehouse), on your board.'],
  ], true);
  Q('mara', 'REASSIGNED DOWNSTAIRS', { flag: 'met_mara_roommate' }, [
    ['Find any trace of Mara Vance.', { item: 'marabadge' }, 'She was an aide to the Committee. Under the Statehouse, at the bottom of the first stairs.'],
    ['Tell her roommate.', { flag: 'mara_done' }, 'She is waiting in the Exchange plaza, near the fountain.'],
    ['Match Mara\'s note to the minutes.', { hyp: 'x_mara' }, 'Her note and the Committee minutes, on your board.'],
  ], true);
  D.forum.threads.push(
    { id: 'repossessed', board: 'cn', no: 4418201, title: 'bodies in the exchange. "natural causes". FIVE this year',
      op: { text: 'five people found dead outside in a year. all worked in the exchange. all "natural causes". all laid out neat like somebody put them back\nthere\'s a detective on main st by the galleria who will talk if you stand still long enough' },
      posts: [
        { text: 'each one had a paper tag. the cops didn\'t bag the tags. they\'re STILL THERE if you look' },
        { text: 'my cousin cleaned floors in that tower. she said the top floors need mopping every night and it\'s not coffee' },
        { req: { flag: 'cases_done' }, text: 'the tags say REPOSSESSED. like a car. like a couch. coldblood capital, collections' },
      ] },
    { id: 'afterfive', board: 'cn', no: 4418202, req: { flag: 'seen_exchange' }, title: 'the statehouse has a session AFTER the session',
      op: { text: 'public session ends at 5. lights go off. at 5:30 lights come on IN THE BASEMENT. the statehouse does not have a basement according to its own floor plan\ni watched from the plaza for a week. thirteen cars never leave' },
      posts: [
        { text: 'the governor has been governor since before my grandfather. same face on every poster' },
        { text: 'an aide named mara went missing last thursday. her roommate is standing in the plaza right now asking everyone' },
        { text: 'you need a press pass to even get in the gallery' },
        { req: { flag: 'know_committee' }, text: 'i got in. i got all the way down. it\'s not a government. it\'s a payment plan' },
      ] },
  );
})(typeof window !== 'undefined' ? window : globalThis);
