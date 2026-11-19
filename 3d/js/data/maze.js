// ============================================================================
// THE RABBIT HOLE: the maze. There is no bottom. Every answer opens more questions (D.asks, shown in
// the journal as OPEN QUESTIONS; some can be answered by a later theory, some never can), and some
// theories that both fit cannot both be true (rivals).
// Two more arcs, and the office that holds both leashes:
//   THE SALT FAMILY   the harbor mob (the fish market, then the casino under the laundromat). They do the
//                     city's dirty work on a government retainer, and carry the bodies out.
//   THE COUNTDOWN     a masked doomsday cell that posts threat videos (the compound, then the safehouse).
//                     Their guns are state surplus, their speeches are scripts, their leader is an actor.
//   THE HANDLER       one agent of the Bureau of Continuity pays both. Fear on a schedule, so the calm sells.
// Every group, person and office here is invented; nothing stands in for a real one.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, A = D.maps.avalon, CTRY = D.maps.country;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const Q = (id, title, req, steps, side) => D.quests.push({ id, title, req, side: !!side, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const kit = (map, at, items, flags) => ({ map, at, st: { items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 16, weapon: 'bat' } });
  const BIG = [26, 15];

  // ------------------------------------------------------------------ no last page: the tower going quiet is an answer, not an ending
  D.hyps.h_owner.text = 'A company bought a signal that makes a city calm, and sold the calm back to it. That answers one question. But a company has owners, owners have debts, and the city is still far too calm. This is not the bottom.';
  D.endings.finale.lines = ['At 3:33 a.m. the WAVE 9 tower went quiet.', 'Across New Avalon, people woke up for no reason, and stayed up, and talked.', 'For one night it felt like the end of something.',
    'Then the questions came back, the way water comes back into a hole you have just dug.', 'Who sold them the tower? Who do THEY answer to? Why is the city still so calm?', 'You did not sleep. You opened a new tab.'];
  D.endings.finale.after = 'The HUM is off. Nothing is over. Your journal has a page called OPEN QUESTIONS: every answer you find adds more.';

  Object.assign(D.items, {
    saltchip: { name: 'A CASINO CHIP', desc: 'A heavy chip from Old Man Salt\'s desk. "THE LAUNDROMAT. DOWNSTAIRS. ASK FOR LUCKY." It smells of fish and aftershave.' },
    countmask: { name: 'A COUNTDOWN MASK', desc: 'A blank white mask with a number painted on the forehead. Yours says 0. Wear it and the Countdown takes you for one of their own, at their door at least.' },
  });
  Object.assign(D.props, { slots: { w: 5, h: 4 }, pokertable: { w: 12, h: 8 }, fishcrate: { w: 7, h: 5 }, greenscreen: { w: 16, h: 3 }, ammocrate: { w: 8, h: 5 }, bombprop: { w: 5, h: 4 }, countflag: { w: 8, h: 2 } });
  const brawl = o => Object.assign({ ai: 'brawler', r: 2.3, speed: 28, sight: 80, reach: 9, windup: 0.42, lunge: 94, lungeT: 0.19, dmg: 1, recover: 0.55, cd: [0.35, 0.9], weight: 1.1, coins: [3, 6] }, o);
  const shoot = o => Object.assign({ ai: 'shooter', r: 2.4, speed: 22, sight: 80, near: 24, far: 44, windup: 0.7, dart: 96, dartR: 1.1, dmg: 1, cd: [1.3, 2.1], range: 62, reach: 8, weight: 1.2, coins: [3, 6] }, o);
  const boss = o => Object.assign({ boss: true, sight: 99, dmg: 1, coins: [0, 0] }, o);
  Object.assign(C.foes, {
    mobster: brawl({ name: 'WISE GUY', hp: 4 }), enforcer: brawl({ name: 'ENFORCER', hp: 7, r: 2.7, speed: 23, lunge: 114, lungeT: 0.23, windup: 0.55, recover: 0.7, weight: 2.2 }), gunner: shoot({ name: 'TORPEDO', hp: 4 }),
    counter: brawl({ name: 'COUNTER', hp: 4, speed: 30 }), countgun: shoot({ name: 'MARKSMAN', hp: 4, dart: 100 }),
    oldsalt: boss({ name: 'OLD MAN SALT', ai: 'brawler', hp: 28, r: 3.6, speed: 23, reach: 13, windup: 0.6, lunge: 126, lungeT: 0.25, recover: 0.65, cd: [0.35, 0.85], weight: 5, summon: { type: 'mobster', n: 3 }, enrage: { at: 0.3, speed: 31, cd: [0.2, 0.5] } }),
    lucky: boss({ name: 'LUCKY', ai: 'shooter', hp: 24, r: 3.2, speed: 24, near: 26, far: 48, windup: 0.55, dart: 104, dartR: 1.3, cd: [0.7, 1.3], range: 70, reach: 9, weight: 3, summon: { type: 'gunner', n: 2 }, enrage: { at: 0.3, cd: [0.45, 0.8] } }),
    announcer: boss({ name: 'THE ANNOUNCER', ai: 'shooter', hp: 26, r: 3.2, speed: 22, near: 26, far: 48, windup: 0.6, dart: 100, dartR: 1.3, cd: [0.8, 1.4], range: 70, reach: 9, weight: 3, summon: { type: 'counter', n: 3 }, enrage: { at: 0.3, cd: [0.5, 0.9] } }),
    handler: boss({ name: 'THE HANDLER', ai: 'brawler', hp: 32, r: 3.4, speed: 30, reach: 12, windup: 0.48, lunge: 132, lungeT: 0.22, recover: 0.55, cd: [0.3, 0.75], weight: 3.5, summon: { type: 'gunner', n: 2 }, enrage: { at: 0.35, speed: 38, cd: [0.15, 0.4] } }),
  });

  // ------------------------------------------------------------------ THE SALT FAMILY 1: the fish market (old harbor, east of the ferry office)
  D.buildLevel({ id: 'saltmarket', name: 'THE FISH MARKET', place: 'SALT & SONS FISH MARKET (THE HARBOR)', theme: 'factory', dark: 0.5, lightCol: '#dff4ff', wallH: 11, room: BIG,
    scatter: [['fishcrate', 2], ['barrel', 1]],
    entry: { map: 'avalon', at: 'saltdoor', x: 109, y: 65, sx: 109.5, sy: 66.6, building: { x0: 104, y0: 57, x1: 114, y1: 65, facade: { style: 'warehouse', col: [112, 128, 136], sign: 'SALT & SONS - FRESH FISH', neon: '#7ef0ff' } } },
    rooms: [
      { name: 'THE MARKET FLOOR', floor: 't', gate: 'open', npc: ['sm_monger', 'fisher', 12.5, 3.2],
        props: [['stall', 5, 3, { read: 'sm_stall' }], ['stall', 20, 3], ['fishcrate', 5, 12.2, { read: 'sm_crate' }], ['fishcrate', 8, 12.2], ['barrel', 20, 12.4]], walls: [['notice', 12, { read: 'sm_prices' }]] },
      { name: 'THE COLD STORE', floor: 'I', foes: ['mobster', 'mobster', 'mobster'], gate: 'clear',
        props: [['fishcrate', 5, 2.6], ['fishcrate', 8.4, 2.6], ['bodybag', 18, 3, { read: 'sm_bag1' }], ['bodybag', 18, 5.2, { read: 'sm_bag2' }], ['fishcrate', 21.6, 11.8]] },
      { name: 'THE GUTTING FLOOR', floor: 'n', foes: ['enforcer', 'mobster', 'mobster'], gate: 'key',
        props: [['bloodtrail', 8, 7.4, { r: 8 }], ['bloodpool', 18, 9, { r: 5, read: 'sm_blood' }], ['table2', 6, 2.8, { read: 'sm_knives' }], ['table2', 19, 2.8]],
        clue: ['papers', 21, 12.4, 'collection_route', ['A delivery route on a clipboard, in the family\'s tidy hand. "THURSDAY PICK-UPS: Coldblood Tower (service door), the Statehouse (basement door), St. Wakefield\'s (rear)."', '"DROP-OFFS: wherever the paper says. Lay them out neat. Tie the tag on. The client is particular about the tag."']] },
      { name: 'THE COUNTING ROOM', floor: 'w', foes: ['gunner', 'gunner', 'mobster', 'mobster'], gate: 'levers', levers: { order: [1, 0, 2], plaque: 'sm_plaque' },
        props: [['safe', 4, 12.2, { read: 'sm_safe' }], ['desk2', 21, 12.2, { read: 'sm_count' }]] },
      { name: 'THE SMOKEHOUSE', floor: 'n', dark: 0.82, foes: ['enforcer', 'enforcer', 'gunner'], gate: 'clear', chest: ['heartp', 23.6, 12.6, false],
        props: [['body', 6, 11.4, { read: 'sm_body' }], ['barrel', 5, 2.6], ['barrel', 20, 2.6, { read: 'sm_smoke' }]] },
      { name: 'THE BACK OFFICE', floor: 'c', props: [['deskexec', 12.5, 2.2, { read: 'sm_desk' }], ['safe', 3, 2.6], ['fishcrate', 21, 11.8]],
        clue: ['papers', 20, 12.4, 'salt_ledger', ['Old Man Salt\'s private ledger. Forty years of "PROTECTION", "LOANS" and "WASTE DISPOSAL". And one line of income every Thursday that is bigger than all the rest together.', '"B.O.C. - RETAINER." The Bureau of Continuity. The family does not run the harbor. The family is rented.']] },
    ],
    boss: ['oldsalt', 12.5, 6.2], reward: ['saltchip', 4, 11], hyp: 'h_salt', secs: 900, kit: kit('avalon', 'saltdoor', {}, {}) });

  // ------------------------------------------------------------------ THE SALT FAMILY 2: the casino under the laundromat (Elm Block)
  D.buildLevel({ id: 'casino', name: 'THE LAUNDROMAT, DOWNSTAIRS', place: 'THE CASINO (UNDER THE LAUNDROMAT)', theme: 'exec', dark: 0.5, lightCol: '#ffd27a', wallH: 11, room: BIG, music: 'tense',
    scatter: [['slots', 3]],
    entry: { map: 'avalon', at: 'casinostairs', walk: false, kind: 'stairsdown', label: 'GO DOWN', x: 19, y: 9, sx: 20.4, sy: 9.4, sdir: 'down', needs: { item: 'saltchip' }, deny: 'casinodeny' },
    rooms: [
      { name: 'THE FOLDING ROOM', floor: 'k', gate: 'open', npc: ['cs_door', 'bodyguard', 12.5, 3.2],
        props: [['laundry', 5, 2.6, { read: 'cs_laundry' }], ['laundry', 20, 2.6], ['slots', 5, 12.2, { read: 'cs_slot0' }]] },
      { name: 'THE SLOTS', floor: 'c', foes: ['mobster', 'mobster', 'mobster', 'gunner'], gate: 'clear',
        props: [['slots', 5, 2.4, { read: 'cs_slots' }], ['slots', 7.4, 2.4], ['slots', 18, 2.4], ['slots', 20.4, 2.4], ['bar', 6, 12.2, { read: 'cs_bar' }]] },
      { name: 'THE TABLES', floor: 'c', foes: ['gunner', 'gunner', 'mobster', 'mobster'], gate: 'sensors',
        props: [['pokertable', 6, 11.6, { read: 'cs_table' }], ['pokertable', 19, 11.6]],
        clue: ['papers', 21.4, 2.6, 'marked_cards', ['A dealer\'s shoe, opened up. Every card is marked, and there is a list taped inside the lid: tonight\'s winners, in order, with amounts.', 'Every name on it is a judge, a senator or an inspector. They never lose. It is not gambling. It is a payroll with free drinks.']] },
      { name: 'THE HIGH ROLLERS', floor: 'w', foes: ['exec', 'exec', 'exec', 'enforcer'], gate: 'clear',
        props: [['pokertable', 12.5, 11.4, { read: 'cs_high' }], ['bar', 5, 2.4], ['couch', 20, 2.6]] },
      { name: 'THE CAMERA ROOM', floor: 'n', foes: ['gunner', 'gunner', 'enforcer'], gate: 'key', chest: ['heartp', 23.6, 12.6, false],
        props: [['monitor', 5, 2.2, { read: 'cs_cctv' }], ['monitor', 8, 2.2], ['tapeshelf', 18, 2.2, { read: 'cs_shelf' }], ['tapeshelf', 21, 2.2]],
        clue: ['cabinet', 5, 12.4, 'casino_tapes', ['A cabinet of video tapes, one per official, labelled by name and by what they did in the back rooms. Decades of them.', 'Each tape has a carbon slip: "COPY 1: THE FAMILY. COPY 2: BUREAU OF CONTINUITY." The mob thinks it owns the city\'s secrets. It is only the librarian.']] },
      { name: 'THE CAGE', floor: 'k', props: [['safe', 4, 2.6, { read: 'cs_cage' }], ['safe', 21, 2.6], ['slots', 21, 11.8]] },
    ],
    boss: ['lucky', 12.5, 6.2], reward: ['heartc', 4, 11], hyp: 'h_casino', secs: 900, kit: kit('avalon', 'casinostairs', { saltchip: true }, {}) });

  // ------------------------------------------------------------------ THE COUNTDOWN 1: the compound (the Back Country, east fields; a chained gate)
  const lot = [167, 63, 187, 79];
  CTRY.objs = CTRY.objs.filter(o => !(o.k === 'prop' && o.x >= lot[0] - 1 && o.x <= lot[2] + 1 && o.y >= lot[1] - 1 && o.y <= lot[3] + 3));   // clear the lot
  CTRY.paint.push(['d', lot[0] - 1, lot[3] + 1, lot[2] + 1, lot[3] + 2], ['d', 177, 82, 178, 98], ['F', lot[0] - 1, lot[3] + 3, 175, lot[3] + 3], ['F', 180, lot[3] + 3, lot[2] + 1, lot[3] + 3]);
  D.buildLevel({ id: 'compound', name: 'THE COMPOUND', place: 'THE COUNTDOWN\'S COMPOUND (THE BACK COUNTRY)', theme: 'military', dark: 0.55, lightCol: '#ffe8c0', wallH: 11, room: BIG, music: 'tense',
    scatter: [['ammocrate', 2], ['sacks', 1]],
    entry: { map: 'country', at: 'compounddoor', x: 177, y: 79, sx: 177.5, sy: 80.6, needs: { item: 'crowbar' }, deny: 'compounddeny',
      building: { x0: lot[0], y0: lot[1], x1: lot[2], y1: lot[3], facade: { style: 'warehouse', col: [96, 100, 84], sign: '10 9 8 7 6 5 4 3 2 1' } }, objs: [P('sign', 174.4, 81.6, { read: 'cd_gate' })] },
    rooms: [
      { name: 'THE GATEHOUSE', floor: 'd', foes: ['counter', 'counter'], gate: 'clear',
        props: [['sacks', 5, 2.6], ['sacks', 8, 2.6], ['ammocrate', 20, 2.6, { read: 'cd_crate0' }]], walls: [['countflag', 12, { read: 'cd_flag' }]] },
      { name: 'THE TRAINING YARD', floor: 'd', foes: ['counter', 'counter', 'counter', 'counter', 'countgun'], gate: 'clear',
        props: [['mannequin2', 5, 2.6, { read: 'cd_dummy' }], ['mannequin2', 8, 2.6], ['mannequin2', 20, 2.6], ['sacks', 6, 12.2]], walls: [['countflag', 6, {}], ['countflag', 19, {}]] },
      { name: 'THE ARMORY', floor: 'n', foes: ['counter', 'counter', 'countgun', 'countgun'], gate: 'key',
        props: [['ammocrate', 5, 2.6, { read: 'cd_crate' }], ['ammocrate', 8.4, 2.6], ['ammocrate', 18, 2.6], ['ammocrate', 21.4, 2.6, { read: 'cd_crate2' }]],
        clue: ['papers', 5, 12.4, 'surplus_crates', ['Every crate in the armory has the same stencil, badly painted over: "PROPERTY OF THE STATE ARMORY - SURPLUS - RELEASED BY ORDER OF THE BUREAU OF CONTINUITY."', 'There is a delivery note. The doomsday cell that swears to bring down the government signs for its guns at the government\'s own loading dock, every first Thursday.']] },
      { name: 'THE STUDIO', floor: 'n', foes: ['counter', 'counter', 'counter'], gate: 'sensors',
        props: [['greenscreen', 12.5, 2, { read: 'cd_green' }], ['studiocam', 6, 11.6, { read: 'cd_cam' }], ['studiolight', 19, 11.6]],
        clue: ['papers', 21.6, 12.6, 'hour_script', ['A script for the next threat video, with stage directions. "ANNOUNCER (masked, calm): TEN. NINE. EIGHT. THE SKY OPENS AT ZERO. [PAUSE FOR FEAR.]"', 'In the margin, in red pen: "More menace. Less detail. Do NOT name a date, the Committee hasn\'t picked one. - Approved, Dept. of Public Fear, B.O.C."']] },
      { name: 'THE BARRACKS', floor: 'w', foes: ['counter', 'counter', 'counter', 'countgun'], gate: 'levers', levers: { order: [2, 0, 1], plaque: 'cd_plaque' },
        props: [['cot', 5, 12.2, { read: 'cd_cot' }], ['cot', 8.6, 12.2], ['cot', 21, 12.2]],
        clue: ['papers', 17, 12.6, 'true_believer', ['A diary under a mattress. "I joined before the money came. Before the masks had numbers. We MEANT it. The sky IS going to open. I have seen the seam."', '"Now they give us scripts. Half the new ones are actors. But some of us still mean it. They can pay for the countdown. They can\'t pay for what happens at zero."']] },
      { name: 'THE BROADCAST ROOM', floor: 'n', props: [['greenscreen', 12.5, 2], ['studiocam', 5, 11.6], ['monitor', 21, 2.4, { read: 'cd_prompter' }]],
        clue: ['papers', 20, 12.4, 'announcer_contract', ['A contract in a make-up case. "ROLE: THE ANNOUNCER (MASKED, NON-SPEAKING EXCEPT NUMBERS). TALENT: supplied by Lunar Pictures. RATE: scale, plus danger money."', '"EMPLOYER: Bureau of Continuity, Dept. of Public Fear. NOTE: talent is not to be told which of the others are real."']] },
    ],
    boss: ['announcer', 12.5, 6.2], reward: ['countmask', 4, 11], hyp: 'h_countdown', secs: 900, kit: kit('country', 'compounddoor', { crowbar: true }, { country_in: true }) });

  // ------------------------------------------------------------------ THE COUNTDOWN 2: the safehouse (the Exchange waterfront), and the Handler
  D.buildLevel({ id: 'safehouse', name: 'THE SAFEHOUSE', place: 'THE SAFEHOUSE (THE EXCHANGE WATERFRONT)', theme: 'bureau', dark: 0.6, lightCol: '#e0f0ff', flicker: 1, wallH: 11, room: BIG, music: 'tense',
    scatter: [['crate', 2], ['barrel', 1]],
    entry: { map: 'avalon', at: 'safedoor', x: 337, y: 70, sx: 337.5, sy: 71.6, needs: { item: 'countmask' }, deny: 'safedeny', paint: [['D', 337, 70, 337, 70]] },
    rooms: [
      { name: 'THE LOADING DOCK', floor: 'n', foes: ['counter', 'counter'], gate: 'open',
        props: [['ammocrate', 5, 2.6, { read: 'sf_crate' }], ['van', 19, 3, { read: 'sf_van' }], ['crate', 6, 12.2]] },
      { name: 'THE WORKSHOP', floor: 'n', foes: ['counter', 'counter', 'counter'], gate: 'clear',
        props: [['bombprop', 5, 2.6, { read: 'sf_bomb1' }], ['bombprop', 8, 2.6, { read: 'sf_bomb2' }], ['bombprop', 11, 2.6, { read: 'sf_bomb3' }], ['table2', 19, 12, { read: 'sf_bench' }]] },
      { name: 'THE MAP ROOM', floor: 'c', foes: ['countgun', 'countgun', 'counter', 'counter'], gate: 'key',
        props: [['mapboard', 6, 2.4, { read: 'sf_map' }], ['desk2', 19, 2.6, { read: 'sf_desk' }]],
        clue: ['papers', 5, 12.4, 'attack_calendar', ['Two calendars, pinned side by side. One is the Countdown\'s: "SCARE", "SCARE", "BIG SCARE". The other is the Statehouse\'s list of votes.', 'They match, day for day. Every scare is two days before a vote. After every scare, the vote passes, and the city asks to be kept calm.']] },
      { name: 'THE WAITING ROOM', floor: 'k', foes: ['mobster', 'mobster', 'counter', 'counter', 'enforcer'], gate: 'clear', chest: ['heartp', 23.6, 12.6, false],
        props: [['bench', 6, 2.6, { read: 'sf_wait' }], ['bench', 19, 2.6, { read: 'sf_wait2' }], ['watercooler', 12.5, 11.8]] },
      { name: 'THE FOURTH ONE', floor: 'n', dark: 0.86, foes: ['enforcer', 'gunner', 'countgun'], gate: 'levers', levers: { order: [0, 2, 1], plaque: 'sf_plaque' },
        props: [['bombprop', 12.5, 11, { read: 'sf_bomb4' }], ['body', 5, 11.4, { read: 'sf_body' }], ['bloodpool', 8, 12.4, { r: 4 }]] },
      { name: 'THE HANDLER\'S OFFICE', floor: 'c', props: [['deskexec', 12.5, 2.2, { read: 'sf_hdesk' }], ['cabinet', 4, 2.2, { read: 'sf_files' }], ['tapeshelf', 21, 2.2]],
        clue: ['papers', 20, 12.4, 'handler_badge', ['A badge wallet on the desk. "BUREAU OF CONTINUITY - FIELD HANDLER - ASSETS: SALT (HARBOR), COUNTDOWN (COUNTY)."', 'One agent. Two payrolls. The mob and the doomsday cell have never met, hate each other on sight, and are paid from the same drawer.']] },
    ],
    boss: ['handler', 12.5, 6.2], reward: ['heartc', 4, 11], hyp: 'h_handler', secs: 900, kit: kit('avalon', 'safedoor', { countmask: true }, {}) });

  // ------------------------------------------------------------------ words
  const once = (id, who, lines, more) => ({ if: { not: 'met_' + id }, who, say: lines, do: Object.assign({ set: 'met_' + id }, more || {}) });
  Object.assign(D.scripts, {
    casinodeny: [{ say: ['Stairs down, behind the laundromat\'s soap machine. A man folding the same towel for the third time looks at you. "Laundry\'s upstairs, pal."', 'He wants to see a chip. Old Man Salt hands them out, at the fish market in the harbor. Not willingly.'] }],
    compounddeny: [{ say: ['A steel gate, chained, with numbers painted on it from ten down to one. Behind it, somebody is counting out loud.', 'The chain is old. A crowbar would do it.'] }],
    safedeny: [{ say: ['A warehouse door with a peephole. An eye looks out, then a slot opens: "Number?"', 'Everybody who goes in here wears a white mask with a number on it. The Countdown\'s compound in the back country would have one.'] }],
    sm_monger: [once('sm_monger', 'THE FISHMONGER', ['Fresh today! Cod, hake, questions you shouldn\'t ask. What\'ll it be?', 'The back? The back is cold storage. You don\'t want the back. Fish go in the back. Other things go in the back. On Thursdays a van comes and the other things come out again.', 'I just sell fish. I have sold fish for forty years, right here, and I have never once turned round.']), { who: 'THE FISHMONGER', say: ['Old Man Salt\'s in the office past the smokehouse. He\'s not the boss. He thinks he\'s the boss. Ask him who signs his Thursday envelope.'] }],
    cs_door: [once('cs_door', 'THE DOORMAN', ['Chip. Good. In you go. House rules: no cameras, no questions, and if you see somebody from the Statehouse, you didn\'t.', 'They win every night, those ones. Every night. I used to think they were lucky. Lucky\'s the manager. He says luck\'s got nothing to do with it.']), { who: 'THE DOORMAN', say: ['The tables are through the slots. Don\'t sit at the high rollers\' table. They don\'t blink at that table.'] }],
  });
  Object.assign(D.reads, {
    sm_stall: { style: 'note', title: 'A FISH STALL', pages: ['Cod on ice. A price list. Under the ice, taped to the bottom of the tray: a second price list, for things that are not fish.'] },
    sm_crate: { style: 'note', title: 'A CRATE', pages: ['"SALT & SONS - PACKED ON ICE". The crate is the right size for tuna. It is also the right size for other things.'] },
    sm_prices: { style: 'notice', title: 'PRICES', pages: ['"COD 4. HAKE 3. PROTECTION 50 A WEEK. SILENCE: ASK INSIDE."'] },
    sm_bag1: { style: 'note', title: 'A BAG ON ICE', pages: ['Not a fish. A black bag, zipped, between two pallets of tuna. The delivery label says "COLDBLOOD CAPITAL - COLLECTIONS - HOLD UNTIL THURSDAY".'] },
    sm_bag2: { style: 'note', title: 'A BAG ON ICE', pages: ['Another one. A paper tag is already tied to the zip, filled in ahead of time: "REPOSSESSED." Somebody here ties these tags on. Somebody has neat handwriting.'], think: ['The mob.', 'The mob does the pick-ups.', 'I HAVE BEEN WALKING PAST THEIR VAN ALL MY LIFE.'] },
    sm_blood: { style: 'note', title: 'BLOOD', pages: ['Fish blood, mostly. The drain in the floor has a filter on it. Somebody empties the filter into a jar and labels the jar.'] },
    sm_knives: { style: 'note', title: 'THE TABLES', pages: ['Gutting knives, sharpened to nothing. A radio plays the WAVE 9 weather. The men here work calmly. Very calmly.'] },
    sm_plaque: { style: 'plaque', title: 'THE COUNT', pages: ['"THE FAMILY COUNTS IN THIS ORDER: WHAT WE ARE OWED, WHAT WE OWE, WHAT WE KEEP."', 'Three drawers, left to right: OWE, OWED, KEEP.'] },
    sm_safe: { style: 'note', title: 'A SAFE', pages: ['A safe full of envelopes, one for every cop on the harbor beat. And one thick one, coming the other way: "FROM: B.O.C. TO: SALT."'] },
    sm_count: { style: 'note', title: 'THE COUNTING DESK', pages: ['A cash counter, still warm. A note: "Thursday envelope came short. Tell the Handler the family does not work at a discount. (Don\'t actually tell him that.)"'] },
    sm_body: { style: 'note', title: 'A BODY', pages: ['One of the family\'s own, hung up like a ham and then cut down. A sign round his neck: "TALKED TO A DETECTIVE."'] },
    sm_smoke: { style: 'note', title: 'A BARREL', pages: ['Brine. Something is being cured in it, slowly, for a client who is in no hurry.'] },
    sm_desk: { style: 'note', title: 'OLD MAN SALT\'S DESK', pages: ['A photo of the family, 1983: forty men on the harbor wall. Behind them, a man in a grey suit who is in no other family photo, shaking the old man\'s hand.'] },
    cs_laundry: { style: 'note', title: 'LAUNDRY', pages: ['Sheets, folded. They are being used to launder money in the most literal way anybody has ever attempted.'] },
    cs_slot0: { style: 'note', title: 'A SLOT MACHINE', pages: ['A slot machine among the washing machines. It pays out in quarters, which you then put in the washing machines. A closed loop.'] },
    cs_slots: { style: 'note', title: 'SLOT MACHINES', pages: ['Three reels: FISH, FISH, FISH. Every machine. They never show anything else. People keep pulling.'] },
    cs_bar: { style: 'note', title: 'THE BAR', pages: ['Free drinks for players. The bartender writes down what everybody says after the third one, and files it.'] },
    cs_table: { style: 'note', title: 'A CARD TABLE', pages: ['A hand of poker, abandoned. All five cards are the same card. The house does not even pretend any more.'] },
    cs_high: { style: 'note', title: 'THE HIGH ROLLERS\' TABLE', pages: ['Name plates: SENATOR. JUDGE. INSPECTOR. COMMISSIONER. The chips at each place are stacked to the ceiling. Nobody at this table has ever bought one.'] },
    cs_cctv: { style: 'screen', title: 'A MONITOR', pages: ['Every table, every back room, from above. The recording light is on. It has been on since 1983.'] },
    cs_shelf: { style: 'book', title: 'TAPES', pages: ['Shelved by office: SENATE. BENCH. POLICE. PRESS. One shelf is labelled "OURS" and is the family\'s own men, taped by somebody else.'] },
    cs_cage: { style: 'note', title: 'THE CAGE', pages: ['The night\'s take, bagged. Two bags. One says "FAMILY (40%)". The other, much bigger, says "B.O.C. (60%)".'] },
    cd_gate: { style: 'sign', title: 'THE GATE', pages: ['"PRIVATE. THE COUNTDOWN HAS BEGUN." Somebody has painted the numbers ten to one on the gate, and then, underneath, very small: "(film permit on file)".'] },
    cd_flag: { style: 'plaque', title: 'A BANNER', pages: ['A white banner with a black hourglass. The sand is nearly all in the bottom. It has been nearly all in the bottom for fourteen years.'] },
    cd_crate0: { style: 'note', title: 'A CRATE', pages: ['Stencilled: "RATIONS". Under the lid: craft services. Sandwiches with the crusts cut off. A note: "For the extras."'] },
    cd_dummy: { style: 'note', title: 'A TARGET DUMMY', pages: ['A dummy in a business suit, full of holes. Pinned to its chest: a headshot and a call sheet. "DAY PLAYER - DIES IN VIDEO 9."'] },
    cd_crate: { style: 'note', title: 'A CRATE', pages: ['Rifles, in grease paper. Real ones. Each has a state inventory tag wired to the trigger guard, signed out and never signed back in.'] },
    cd_crate2: { style: 'note', title: 'A CRATE', pages: ['Blank cartridges, a great many. And one box, on its own, marked in red: "LIVE - FOR VIDEO 12 ONLY - BY SPECIAL ORDER".'], think: ['Props.', 'One box isn\'t props.', 'SOMEBODY ORDERED A REAL ONE.'] },
    cd_green: { style: 'note', title: 'A GREEN SCREEN', pages: ['A green screen, floor to ceiling. The burning city behind the Announcer in every video is added later. The city has never actually burned. Yet.'] },
    cd_cam: { style: 'note', title: 'A CAMERA', pages: ['A film camera with a Lunar Pictures asset tag: "STAGE 7 - ON LOAN". The same camera that shot the moon.'] },
    cd_plaque: { style: 'plaque', title: 'THE CREED', pages: ['"WE COUNT AS THE WORLD ENDS: FIRST THE SKY, THEN THE CITY, THEN OURSELVES."', 'Three levers, left to right: CITY, OURSELVES, SKY.'] },
    cd_cot: { style: 'note', title: 'A COT', pages: ['A mask on the pillow: number 7. Under the pillow, a union card: Screen Extras, Local 9. Number 7 has a mortgage.'] },
    cd_prompter: { style: 'screen', title: 'A TELEPROMPTER', pages: ['"TEN. NINE. EIGHT. [HOLD.] THE SKY OPENS AT ZERO. [LOOK UP.] THERE IS NO SAFETY BUT CALM."', 'That last line is not in the Countdown\'s creed. Somebody added it. It is the WAVE 9 sign-off.'] },
    sf_crate: { style: 'note', title: 'A CRATE', pages: ['The same state armory stencil as at the compound. This crate came here straight from the Statehouse loading dock. The van didn\'t even change.'] },
    sf_van: { style: 'note', title: 'A VAN', pages: ['A florist\'s van. THE florist\'s van, or its twin: "AVALON BLOOMS". In the back, white masks in a box, numbered, like raffle tickets.'] },
    sf_bomb1: { style: 'note', title: 'A DEVICE', pages: ['An alarm clock taped to a shoebox, with wires going nowhere. A tag: "PROP. NOT LIVE. RETURN TO STAGE 7."'] },
    sf_bomb2: { style: 'note', title: 'A DEVICE', pages: ['The same. "PROP. FOR THE STATION SCARE (MARCH)." It was on the news for a week. Three laws passed.'] },
    sf_bomb3: { style: 'note', title: 'A DEVICE', pages: ['The same. "PROP. FOR THE BRIDGE SCARE (JUNE)." The wires are painted string.'] },
    sf_bench: { style: 'note', title: 'A WORKBENCH', pages: ['Clock parts, tape, string. And a work order: "THREE PROPS AND ONE REAL. The Committee wants a real one this year. People have stopped being afraid of props."'] },
    sf_map: { style: 'paper', title: 'A MAP', pages: ['A map of the city with pins in it: every place a scare has happened. The pins make a ring. In the middle of the ring, untouched: the Statehouse and Coldblood Tower.'] },
    sf_desk: { style: 'note', title: 'A DESK', pages: ['A press release, written before the event it describes. "THE GOVERNOR CONDEMNS TODAY\'S COWARDLY ATTACK ON ____ AND CALLS FOR CALM."'] },
    sf_wait: { style: 'note', title: 'A BENCH', pages: ['Two of Old Man Salt\'s men on one bench. Two masked Counters on the other. Nobody speaks. Each pair thinks the other is here to be arrested.'] },
    sf_wait2: { style: 'note', title: 'A BENCH', pages: ['On the seat, two identical envelopes with two different names. Same typewriter. Same amount.'] },
    sf_plaque: { style: 'plaque', title: 'THE REAL ONE', pages: ['Somebody has left the instructions taped to the wall, because nobody here was trusted to remember them. "TO MAKE SAFE: THE RED, THEN THE WHITE, THEN THE BLACK."', 'Three switches, left to right: RED, BLACK, WHITE.'] },
    sf_bomb4: { style: 'note', title: 'THE FOURTH ONE', pages: ['Not a shoebox. A steel case, humming, with a state seal on the lid and a timer that somebody has not started yet. The work order is clipped to it: "REAL. FOR THE PLAZA. TWO DAYS BEFORE THE VOTE."'], think: ['A prop.', 'It\'s warm.', 'THEY WERE GOING TO DO IT TO THEIR OWN CITY.'] },
    sf_body: { style: 'note', title: 'A BODY', pages: ['A Counter, mask off. Young. He has a crowbar in his hand and the device\'s back panel half open. He was trying to take it apart. Somebody stopped him from behind.'] },
    sf_hdesk: { style: 'note', title: 'THE HANDLER\'S DESK', pages: ['Two phones. One is labelled FISH. One is labelled CLOCK. A third, red, has no label and no dial.'] },
    sf_files: { style: 'paper', title: 'FILES', pages: ['Asset files. SALT, O.: "motivated by money, reliable". COUNTDOWN: "motivated by belief (original members), money (the rest). Retire the believers before video 12."', 'And a thin one: "VOX, D. (journalist). Status: NOT YET." And behind it, thinner: yours. Same status.'], think: ['A file on me.', '"Not yet."', 'EVERYBODY IN THIS CITY IS SOMEBODY\'S ASSET.'] },
  });
  Object.assign(D.clues, {
    collection_route: { kind: 'doc', title: 'THE THURSDAY ROUTE', text: 'The Salt family\'s pick-ups: Coldblood Tower, the Statehouse, St. Wakefield\'s. Drop-offs "wherever the paper says. Lay them out neat. Tie the tag on."', img: 'map' },
    salt_ledger: { kind: 'doc', title: 'OLD MAN SALT\'S LEDGER', text: 'Forty years of protection and loans, and one Thursday line bigger than the rest: "B.O.C. - RETAINER". The family is rented by the Bureau of Continuity.', img: 'log' },
    marked_cards: { kind: 'doc', title: 'TONIGHT\'S WINNERS', text: 'A marked deck and a list of who wins and how much: judges, senators, inspectors. Not gambling: a payroll with free drinks.', img: 'notes' },
    casino_tapes: { kind: 'tape', title: 'THE CASINO TAPES', text: 'One tape per official. "COPY 1: THE FAMILY. COPY 2: BUREAU OF CONTINUITY." The mob is only the librarian.', img: 'tape' },
    surplus_crates: { kind: 'doc', title: 'STATE SURPLUS', text: 'The Countdown\'s guns come from the state armory, released by the Bureau of Continuity, signed for every first Thursday.', img: 'stub' },
    hour_script: { kind: 'doc', title: 'THE THREAT SCRIPT', text: '"TEN. NINE. EIGHT. THE SKY OPENS AT ZERO. [PAUSE FOR FEAR.]" Approved by the Dept. of Public Fear: "Do not name a date, the Committee hasn\'t picked one."', img: 'notes' },
    true_believer: { kind: 'statement', title: 'A COUNTER\'S DIARY', text: '"I joined before the money came. Half the new ones are actors. But some of us still mean it. They can\'t pay for what happens at zero."', img: 'notes' },
    announcer_contract: { kind: 'doc', title: 'THE ANNOUNCER\'S CONTRACT', text: 'Role: the Announcer. Talent supplied by Lunar Pictures. Employer: Bureau of Continuity. "Talent is not to be told which of the others are real."', img: 'stub' },
    attack_calendar: { kind: 'doc', title: 'TWO CALENDARS', text: 'The Countdown\'s scares and the Statehouse\'s votes, side by side. Every scare is two days before a vote. Every vote passes.', img: 'notes' },
    handler_badge: { kind: 'symbol', title: 'THE HANDLER\'S BADGE', text: '"BUREAU OF CONTINUITY - FIELD HANDLER - ASSETS: SALT (HARBOR), COUNTDOWN (COUNTY)." One agent, two payrolls.', img: 'stub' },
  });
  Object.assign(D.hyps, {
    h_salt: { a: 'collection_route', b: 'salt_ledger', title: 'THE FAMILY IS RENTED', text: 'The harbor mob does not run anything. It is on a government retainer, and what it is paid for is the Thursday route: collecting the bodies and laying them out neat.', do: { set: 'know_salt', obs: 5 } },
    h_casino: { a: 'marked_cards', b: 'casino_tapes', title: 'THE HOUSE IS THE STATE', text: 'The casino pays officials through the tables and films them in the back rooms. Every tape is copied to the Bureau of Continuity. The house always wins, and the house is not the mob.', do: { set: 'know_casino', obs: 4 } },
    h_countdown: { a: 'hour_script', b: 'surplus_crates', title: 'THE COUNTDOWN IS A PRODUCTION', text: 'The doomsday cell that threatens the city reads from a government script and carries government guns. The terror is a show, written by the Department of Public Fear.', rival: 'x_believer', do: { set: 'know_countdown', obs: 6 } },
    h_handler: { a: 'attack_calendar', b: 'handler_badge', title: 'FEAR ON A SCHEDULE', text: 'One handler runs the mob and the Countdown from the same desk, and the scares are booked two days before every vote. The city is frightened on purpose, by appointment.', do: { set: 'know_handler', obs: 7 } },
    x_leash: { a: 'salt_ledger', b: 'handler_badge', title: 'ONE HANDLER, TWO LEASHES', text: 'The Thursday envelope in the fish market and the masks in the back of the van come from the same drawer. The criminals and the fanatics are both staff.', do: { set: 'link_leash', obs: 4 } },
    x_pickups: { a: 'collection_route', b: 'cold_cases', title: 'THE FAMILY DOES THE PICK-UPS', text: 'Detective Brine\'s five bodies were carried out by the Salt family, on a Thursday, from the tower and the Statehouse, and laid out where the paper said. The tags were tied on at the fish market.', do: { set: 'link_pickups', obs: 5 } },
    x_fear: { a: 'hour_script', b: 'calm_trials', title: 'FEAR SELLS THE CALM', text: 'First they made a tone that calms a city. Then they hired people to frighten it, so that it would ask for the tone. The threat and the cure have the same letterhead.', do: { set: 'link_fear', obs: 6 } },
    x_stage: { a: 'announcer_contract', b: 'film_reel', title: 'THE THREATS ARE SHOT ON STAGE 7', text: 'The Announcer is an actor from Lunar Pictures, filmed with the camera that shot the moon set. The same studio fakes the sky and the people who say it is falling.', do: { set: 'link_stage', obs: 4 } },
    x_believer: { a: 'true_believer', b: 'surplus_crates', title: 'SOME OF THEM MEAN IT', text: 'The Countdown was real before it was bought. The original members still believe the sky will open, and they are the ones holding the state\'s live rounds. You cannot script a believer.', rival: 'h_countdown', do: { set: 'link_believer', obs: 6 } },
    x_tapes: { a: 'casino_tapes', b: 'listening_log', title: 'EVERYBODY IS ON TAPE', text: 'The casino films the officials. The florist\'s van records the citizens. Both libraries end up in the same building. Nobody in New Avalon has a private life, only a file.', do: { set: 'link_tapes', obs: 5 } },
    x_vote: { a: 'attack_calendar', b: 'session_minutes', title: 'EVERY SCARE HAS A VOTE BEHIND IT', text: 'The Committee picks the date, the Handler books the scare, and two days later the House passes "an act to keep things as they are". The Countdown does not threaten the government. It works for it.', do: { set: 'link_vote', obs: 6 } },
  });

  // ------------------------------------------------------------------ the TASKS list
  Q('saltfamily', 'THE SALT FAMILY', { any: [{ flag: 'cases_done' }, { flag: 'seen_harbor' }, { flag: 'read_saltthread' }, { flag: 'saltmarket_in' }] }, [
    ['Look behind the fish market.', { flag: 'saltmarket_in' }, 'Salt & Sons, in the old harbor, east of the ferry office.'],
    ['Have a word with Old Man Salt.', { flag: 'saltmarket_boss' }, 'In the back office, past the cold store and the smokehouse.'],
    ['Go downstairs at the laundromat.', { flag: 'casino_in' }, 'Elm Block, on Main St: stairs down beside the laundromat. Show the chip.'],
    ['Close out Lucky.', { flag: 'casino_boss' }, 'In the cage, past the tables and the camera room.'],
    ['Work out who the family works for.', { hyp: 'h_salt' }, 'The Thursday route and the old man\'s ledger, on your board.'],
    ['Find out who carries the bodies.', { hyp: 'x_pickups' }, 'The Thursday route and Detective Brine\'s notes (bring him the five tags first).'],
  ]);
  Q('countdown', 'THE COUNTDOWN', { any: [{ flag: 'read_countthread' }, { flag: 'country_in' }, { flag: 'compound_in' }] }, [
    ['Find the people who post the threat videos.', { flag: 'compound_in' }, 'A chained compound in the back country, east of Little Avalon, south of the face factory. Bring a crowbar.'],
    ['Stop the broadcast.', { flag: 'compound_boss' }, 'The Announcer is in the broadcast room, past the armory and the studio.'],
    ['Get into their safehouse in the city.', { flag: 'safehouse_in' }, 'A warehouse on the Exchange waterfront, south of Harbor Ave. They only open to a mask with a number.'],
    ['Meet whoever pays them.', { flag: 'safehouse_boss' }, 'The office at the back, past the fourth device.'],
    ['Work out what the Countdown is.', { hyp: 'h_countdown' }, 'The threat script and the armory crates, on your board.'],
    ['Work out who books the scares.', { hyp: 'h_handler' }, 'The two calendars and the Handler\'s badge, on your board.'],
    ['Put the mob and the Countdown side by side.', { hyp: 'x_leash' }, 'Old Man Salt\'s ledger and the Handler\'s badge.'],
  ]);
  D.forum.threads.push(
    { id: 'saltthread', board: 'lc', no: 4418301, title: 'the fish market van', onRead: { set: 'read_saltthread' },
      op: { text: 'salt & sons in the harbor. the van goes out every thursday night with the fridge unit running. it does not deliver fish. nobody buys fish at 3am\nmy uncle worked there one summer and still won\'t eat cod' },
      posts: [
        { text: 'the salt family runs the docks, the bookies and half the cops. everyone knows. nobody says' },
        { text: 'they have a casino under the laundromat on main st. you need a chip to get down the stairs' },
        { text: 'if they run the city why does the old man look so scared every thursday' },
        { req: { flag: 'know_salt' }, text: 'because he doesn\'t run anything. he gets an envelope. everyone in this city gets an envelope from somebody' },
      ] },
    { id: 'countthread', board: 'cn', no: 4418302, title: 'THE COUNTDOWN posted another video', onRead: { set: 'read_countthread' },
      op: { text: 'white masks. numbers on the foreheads. "ten. nine. eight. the sky opens at zero." third one this year. the station scare, the bridge scare, now this\neverybody is terrified. my mum won\'t take the el', img: 'static' },
      posts: [
        { text: 'they have a compound somewhere in the back country. chained gate. numbers painted on it' },
        { text: 'has anyone noticed nothing ever actually blows up' },
        { text: 'has anyone noticed there\'s a vote at the statehouse two days after every single one' },
        { text: '>nothing ever blows up\ngive it time. people stop being scared of things that don\'t go off' },
        { req: { flag: 'know_countdown' }, text: 'the burning city in the background is a green screen. i have stood in front of it' },
        { req: { hyp: 'x_believer' }, text: 'some of them are actors. some of them are NOT. the ones who are not have the live rounds. think about who arranged that' },
      ] },
  );
  D.scripts.danahome.unshift(
    { if: { flag: ['know_handler', 'know_salt'], not: 'dana_handler' }, who: 'DANA VOX', say: ['The mob and the bombers. Same paymaster. Same DESK.', 'I spent ten years thinking there were sides. Crime on one side, the state on the other, crazies out in the woods. There aren\'t sides. There\'s a staff rota.', 'And every time we answer one thing, three more open up. I counted. I stopped counting. I don\'t think this has a last page.'], do: { set: 'dana_handler', obs: 4 } },
  );

  // ------------------------------------------------------------------ OPEN QUESTIONS: every answer opens more. `ans` closes one; without it, it never closes.
  const ask = (when, q, ans) => ({ when, q, ans: ans || null });
  D.asks = [
    ask({ flag: 'rescued' }, 'Who paid for the WAVE 9 tower?', { hyp: 'h_spire2' }),
    ask({ flag: 'rescued' }, 'Why was Dana kept alive for nine days instead of just disappearing?'),
    ask({ flag: 'rescued' }, 'Who decides when the HUM plays?', { hyp: 'x_timetable' }),
    ask({ flag: 'lizards_known' }, 'Why do the lizards need the humans calm?', { hyp: 'h_spire3' }),
    ask({ flag: 'lizards_known' }, 'Where do the human faces come from?', { hyp: 'h_faces' }),
    ask({ flag: 'hum_solved' }, 'Who owns the company that owned the HUM?', { hyp: 'h_spire2' }),
    ask({ flag: 'hum_solved' }, 'The HUM is off. Why is the city still so calm?', { hyp: 'x_fear' }),
    ask({ flag: 'hum_solved' }, 'What is on the other side of the seam in the sky?'),
    ask({ flag: 'know_masks' }, 'Who was the very first face made for?'),
    ask({ flag: 'know_masks' }, 'Who orders ten faces a week for "the neighbours"?', { hyp: 'x_neighbours' }),
    ask({ flag: 'know_family' }, 'What does a family that owns everything still owe?', { hyp: 'h_spire3' }),
    ask({ flag: 'know_family' }, 'Why does the family tree cross Lottie out?', { hyp: 'x_lottie' }),
    ask({ flag: 'know_spire2' }, 'What does "next: the sky" mean on Uncle Vern\'s list?', { hyp: 'x_trails' }),
    ask({ flag: 'know_spire3' }, 'Who, or what, is THE CREDITOR?'),
    ask({ flag: 'know_spire3' }, 'Who scratched the name off the chair at the top of the tower?'),
    ask({ flag: 'know_spire3' }, 'How many others were "guided" up there before you?'),
    ask({ flag: 'know_state' }, 'What is "the offering"?', { hyp: 'h_committee' }),
    ask({ flag: 'know_state' }, 'Who was the first Governor shaking hands with in the painting?'),
    ask({ flag: 'know_committee' }, 'What did this place borrow, before there was a city to put up as security?'),
    ask({ flag: 'know_committee' }, 'If every term costs one person, who was paid for the first?'),
    ask({ flag: 'cases_done' }, 'Who carries the bodies out and ties the tags on?', { hyp: 'x_pickups' }),
    ask({ flag: 'cases_done' }, 'Why does Detective Brine still have a job?'),
    ask({ flag: 'mara_done' }, 'The ledger says "pending". Is Mara Vance still alive down there?'),
    ask({ flag: 'janitor_done' }, 'What is it that grows back on the top floors every night?'),
    ask({ flag: 'know_salt' }, 'Who signs the Salt family\'s Thursday envelope?', { hyp: 'x_leash' }),
    ask({ flag: 'know_salt' }, 'Who is the man in the grey suit in the family\'s 1983 photo?', { hyp: 'h_handler' }),
    ask({ flag: 'know_casino' }, 'Whose tape is in the Bureau\'s copy and not in the family\'s?'),
    ask({ flag: 'know_casino' }, 'Who watches the people who are watched?', { hyp: 'x_tapes' }),
    ask({ flag: 'know_countdown' }, 'Who plays the Announcer?', { hyp: 'x_stage' }),
    ask({ flag: 'know_countdown' }, 'Do any of the Countdown actually believe it?', { hyp: 'x_believer' }),
    ask({ flag: 'know_countdown' }, 'If it is all a show, what is the box of live rounds for?', { hyp: 'h_handler' }),
    ask({ flag: 'link_believer' }, 'Which of the masks are actors, and which are not?'),
    ask({ flag: 'link_believer' }, 'The believers say they have SEEN the seam. Where from?', { hyp: 'h_observatory' }),
    ask({ flag: 'know_handler' }, 'Who does the Handler report to?', { hyp: 'x_vote' }),
    ask({ flag: 'know_handler' }, 'Why is there a file on you marked "NOT YET"?'),
    ask({ flag: 'know_handler' }, 'What is the red phone with no dial for?'),
    ask({ flag: 'link_vote' }, 'What exactly is "an act to keep things as they are" keeping as they are?', { hyp: 'h_committee' }),
    ask({ flag: 'know_calm' }, 'Were the forty volunteers ever let go?'),
    ask({ flag: 'know_farsight' }, 'What did Viewer 7 see that got a drawing stamped DO NOT LOOK?', { hyp: 'x_edge' }),
    ask({ flag: 'know_tower' }, 'Why is the forecast never allowed to mention the edge?', { hyp: 'x_door' }),
    ask({ flag: 'know_visitors' }, 'Where is "home" for the Visitors?', { hyp: 'x_visitors' }),
    ask({ flag: 'know_letters' }, 'Who gave the order to hold the mail?', { hyp: 'h_committee' }),
    ask({ flag: 'know_lottie' }, 'What was in Lake Merrow before Lottie?'),
    ask({ flag: 'neighbours_done' }, 'Do the neighbours on Main St know what happens on the top floors?'),
    ask({ flag: 'link_busy' }, 'Who is keeping you busy, and what are you being kept from?'),
    ask({ flag: 'edge_known' }, 'What is behind door 1?'),
    ask({ flag: 'edge_known' }, 'Why is it always Thursday?'),
    ask({ flag: 'link_pact' }, 'If business and government are both in debt to it, who is not?'),
    ask({ flag: 'dana_grim' }, 'Somebody said "not yet" about you and about Dana. Not yet WHAT?'),
  ];
})(typeof window !== 'undefined' ? window : globalThis);
