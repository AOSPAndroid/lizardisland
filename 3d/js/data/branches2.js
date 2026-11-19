// ============================================================================
// THE RABBIT HOLE: the second batch of branches (level builder). From the brief:
//   reptilians: THE DRACO DEPTHS (under Warehouse 9)
//   secret societies: THE 33RD FLOOR (the Grand Architect), THE HOTEL BELLWETHER SUMMIT
//   government experiments: THE LIGHTHOUSE TIME LAB, THE GHOST SHIP
//   cryptids: THE MOTH WOODS (no fights; Mothman and Bigfoot are on your side)
//   lost civilisations: THE BURIED CITY (Tartaria / mud flood)
//   the edge of reality: THE SKY PROJECTOR (the Blue Sky Project)
// Everything is fiction: no real people, groups, families or places.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, A = D.maps.avalon, I = D.maps.islands;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const Q = (id, title, req, steps, side) => D.quests.push({ id, title, req, side: !!side, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  // a kit that starts inside another dungeon starts with that dungeon's doors open (you came in through them)
  const cleared = (...ids) => { const flags = {}, persist = {}; for (const id of ids) for (const o of D.maps[id].objs) if (o.k === 'door') { if (o.kind === 'lock' || o.kind === 'biglock') persist[id + '/' + o.id] = 'open'; else if (o.when && o.when.flag) for (const f of [].concat(o.when.flag)) flags[f] = true; } return { flags, persist }; };
  const kit = (map, at, items, flags, o) => ({ map, at, st: Object.assign({ items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 12 }, o || {}) });

  // ------------------------------------------------------------------ THE DRACO DEPTHS (under Warehouse 9's throne)
  D.buildLevel({ id: 'draco', name: 'THE DRACO DEPTHS', place: 'THE DRACO DEPTHS (UNDER WAREHOUSE 9)', theme: 'nest', dark: 0.7, lightCol: '#9dff7a', flicker: 1,
    entry: { map: 'w9', at: 'dracostairs', walk: false, kind: 'stairsdown', x: D.maps.w9.rooms[6].x0 + 11, y: D.maps.w9.rooms[6].y0 + 1.4, sx: D.maps.w9.rooms[6].x0 + 9.4, sy: D.maps.w9.rooms[6].y0 + 2.6, sdir: 'left', needs: { flag: 'w9_boss' }, deny: 'dracodeny', label: 'DESCEND' },
    rooms: [
      { name: 'THE WARM STAIRS', floor: 'y', foes: ['draco', 'assassin'], gate: 'clear', walls: [['graffiti', 3, { read: 'dr_graffiti' }]] },
      { name: 'THE HATCHERY', floor: 'm', dark: 0.82, foes: ['assassin', 'assassin', 'shifter'], gate: 'key', props: [['generator', 2, 7.4, { read: 'dr_eggs' }], ['generator', 11.5, 7.4]] },
      { name: 'THE SUN LAMP GARDENS', floor: ',', foes: ['draco', 'lizard'], gate: 'sensors', props: [['lamp', 2, 1.4], ['lamp', 11.5, 1.4], ['bush', 2, 7.4]],
        clue: ['sign', 11.4, 7.2, 'timeshare_brochure', ['A glossy brochure: "THE DRACO EMPIRE. Luxury underground living for the discerning reptile. 4,000 years of heritage. Heated floors."', 'Small print: "Weeks 1-52 available. No refunds. No sunlight."']] },
      { name: 'THE COLD MOAT', floor: 'n', swim: true, foes: ['draco'], gate: 'open' },
      { name: 'THE GARDEN PARTY', floor: 'k', foes: ['draco', 'draco', 'lizard'], gate: 'levers', levers: { order: [1, 2, 0], plaque: 'dr_plaque' }, walls: [['banner', 3, { read: 'dr_banner' }]] },
      { name: 'THE IMPERIAL THRONE', floor: 'c', dark: 0.5, clue: ['readtable', 11.2, 7.2, 'empire_ledger', ['The Empire\'s ledger: "Subjects: 212. Owners of week 31: 9,000 (oversold)."', '"Revenue: excellent. Conquest of the surface: postponed again (the surface is cold)."']] },
    ],
    boss: ['empress', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], hyp: 'h_draco', kit: kit('w9', 'dracostairs', { masterkey: true, vision: true }, Object.assign({ w9_boss: true }, cleared('w9').flags), { persist: Object.assign({ 'w9/w9boss': 'dead' }, cleared('w9').persist) }) });

  // ------------------------------------------------------------------ THE 33RD FLOOR (of a three-floor mall)
  D.buildLevel({ id: 'floor33', name: 'THE 33RD FLOOR', place: 'THE 33RD FLOOR (GALLERIA SECURITY)', theme: 'temple33', dark: 0.55, lightCol: '#ffe8a0',
    entry: { map: 'mall', at: 'stairs33', walk: false, kind: 'stairsdown', x: 41, y: 28.6, sx: 39.4, sy: 28.6, sdir: 'left', needs: { flag: 'mall_power' }, deny: 'deny33', label: 'GO UP' },
    rooms: [
      { name: 'THE LANDING (FLOOR 33)', floor: 'k', foes: ['acolyte'], gate: 'open', walls: [['sign2', 6.5, { text: '33', read: 'f33_sign' }]] },
      { name: 'THE HALL OF COMPASSES', floor: 'P', foes: ['acolyte', 'acolyte'], gate: 'levers', levers: { order: [2, 1, 0], plaque: 'f33_plaque' }, props: [['pillar', 1.6, 7.4], ['pillar', 12, 7.4]] },
      { name: 'THE ROOM OF THE EYE', floor: 'c', dark: 0.72, foes: ['acolyte', 'acolyte'], gate: 'sensors', walls: [['portrait', 3, { read: 'f33_eye' }]],
        clue: ['displaycase', 11.4, 7.2, 'eye_logo', ['In a glass case: the original drawing of the all-seeing eye. In the corner, a trademark symbol.', 'Underneath: "UNBLINKING EYE DROPS. Approved by the board, 1977."']] },
      { name: 'THE INITIATION STAIRS', floor: 'w', foes: ['acolyte', 'acolyte', 'acolyte'], gate: 'clear' },
      { name: 'THE ARCHITECT\'S OFFICE', floor: 'k', clue: ['desk', 11, 7, 'board_minutes', ['Minutes of the Order: "Q4: eye drops sales down. Proposal: more mystery. Approved."', '"Proposal: tell nobody we sell eye drops. Approved, unanimously, with blinking."']] },
    ],
    boss: ['architect', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], hyp: 'h_eye', kit: kit('mall', 'stairs33', { crowbar: true }, Object.assign({ mall_power: true, galleria_dead: true, mall_open: true }, cleared('mall').flags), { persist: Object.assign({ 'mall/galleria': 'dead' }, cleared('mall').persist) }) });

  // ------------------------------------------------------------------ THE HOTEL BELLWETHER SUMMIT (a new island)
  I.paint.push(['y', 22, 32, 36, 43], [',', 23, 33, 35, 42], ['b', 28, 44, 30, 45]);
  I.objs.push(P('tree', 23.6, 33.6), P('tree', 35, 41.4), P('bush', 23.4, 41.6), P('sign', 32.5, 41, { read: 'is_hotel' }));
  D.buildLevel({ id: 'hotel', name: 'THE HOTEL BELLWETHER', place: 'THE HOTEL BELLWETHER (OUTER ISLANDS)', theme: 'hotel', dark: 0.45, lightCol: '#fff0c8',
    entry: { map: 'islands', at: 'hoteldoor', x: 29, y: 39, sx: 29, sy: 40.3, building: { x0: 25, y0: 34, x1: 33, y1: 39, facade: { style: 'house', col: [196, 176, 150], sign: 'BELLWETHER' } } },
    rooms: [
      { name: 'THE LOBBY', floor: 'P', foes: ['butler'], gate: 'open', props: [['reception', 6.5, 1.2, { read: 'ht_desk' }], ['plant', 1.6, 7.4], ['plant', 12, 7.4]] },
      { name: 'THE BALLROOM', floor: 'w', foes: ['butler', 'butler', 'bodyguard'], gate: 'clear', props: [['piano', 2.4, 1.4, { read: 'ht_piano' }], ['table2', 11, 6.6]] },
      { name: 'THE BUFFET', floor: 't', foes: ['butler', 'bodyguard'], gate: 'key', props: [['counter', 2, 1.4, { read: 'ht_buffet' }], ['counter', 11.5, 1.4]],
        clue: ['table2', 11.4, 7, 'summit_agenda', ['The summit agenda: "DAY 1: Opening remarks. DAY 2: The buffet. DAY 3: Discussion of the buffet."', '"DAY 4: Secret decisions about the world (if time allows)." Time never allows.']] },
      { name: 'THE SPA', floor: 'y', swim: true, foes: ['bodyguard'], gate: 'open' },
      { name: 'THE CONFERENCE ROOM', floor: 'c', clue: ['monitor', 11.4, 7.2, 'summit_minutes', ['The secret minutes: "Agreed: the shrimp was too cold. Agreed: next year, warmer shrimp."', '"No decisions were made about the world. As usual."']] },
    ],
    boss: ['chairman', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], hyp: 'h_summit', kit: kit('islands', 'hoteldoor', {}) });

  // ------------------------------------------------------------------ THE LIGHTHOUSE TIME LAB (the harbor lighthouse, which "has no stairs inside")
  D.buildLevel({ id: 'timelab', name: 'THE LIGHTHOUSE TIME LAB', place: 'THE LIGHTHOUSE (HARBOR)', theme: 'timelab', dark: 0.65, lightCol: '#9fd8ff', flicker: 1,
    entry: { map: 'avalon', at: 'lighthousedoor', walk: false, kind: 'hatch', x: 116, y: 71.5, sx: 116, sy: 73.2, needs: { item: 'compass' }, deny: 'lighthousedeny', label: 'ENTER' },
    rooms: [
      { name: 'THE SPIRAL (THAT ISN\'T THERE)', floor: 'n', foes: ['echo'], gate: 'open', walls: [['clock', 3, { read: 'tl_clock' }]] },
      { name: 'THE OBSERVATION DECK', floor: 'm', foes: ['echo', 'echo'], gate: 'clear', props: [['monitor', 2, 1.2, { read: 'tl_screen' }]] },
      { name: 'THE CHAIR ROOM', floor: 't', dark: 0.8, foes: ['echo', 'tvhead'], gate: 'sensors',
        clue: ['cot', 11.6, 7.2, 'loop_log', ['A chair wired to everything. A log taped to it: "Test 1: subject relived Tuesday. Test 2: subject relived the same Tuesday."', '"Test 3: subject has filed a complaint about Tuesday."']] },
      { name: 'THE WAITING ROOM', floor: 'c', foes: ['echo', 'echo', 'echo'], gate: 'key', walls: [['calendar', 3, { read: 'tl_calendar' }]] },
      { name: 'THE LAMP ROOM', floor: 'k', clue: ['core', 11, 6.4, 'lamp_note', ['The lighthouse lamp is not a lamp. It is a dial labeled DAYS, turned back by one, every night, since 1983.', 'A sticky note: "Don\'t let it reach Friday."']] },
    ],
    boss: ['chrono', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], hyp: 'h_loop', kit: kit('avalon', 'lighthousedoor', { compass: true }) });

  // ------------------------------------------------------------------ THE GHOST SHIP (swim out to the wreck past the beach)
  A.paint.push(['b', 118, 88, 123, 91]);
  D.buildLevel({ id: 'ghostship', name: 'THE SS GLIMMER', place: 'THE SS GLIMMER (OUT AT SEA)', theme: 'ship', dark: 0.7, lightCol: '#a0f0ff', flicker: 1, music: 'tense',
    entry: { map: 'avalon', at: 'shiphatch', walk: false, kind: 'launch', x: 120, y: 89, sx: 121.5, sy: 90.4, label: 'ROW OUT TO THE GLIMMER', objs: [P('sign', 122.6, 88.4, { read: 'gs_sign' }), P('rowboat', 119, 92.2)] },   // a raft with a boat tied to it, no hatch
    rooms: [
      { name: 'THE MAIN DECK', floor: 'b', foes: ['sailorghost'], gate: 'open', props: [['barrel', 2, 1.4], ['barrel', 11.5, 7.4]] },
      { name: 'THE CREW QUARTERS', floor: 'w', foes: ['sailorghost', 'sailorghost'], gate: 'clear', props: [['cot', 1.6, 1.4], ['cot', 11.5, 1.4]] },
      { name: 'THE FLOODED HOLD', floor: 'b', swim: true, foes: ['crab'], gate: 'open' },
      { name: 'THE PAINT LOCKER', floor: 'm', dark: 0.82, foes: ['sailorghost', 'tvhead'], gate: 'sensors',
        clue: ['boxes', 2, 7.4, 'paint_can', ['Cans of paint labeled "EXPERIMENTAL CAMOUFLAGE. COAT ONCE ONLY."', 'Every can has been opened. The labels say "COAT ONCE ONLY" eleven times.']] },
      { name: 'THE CAPTAIN\'S CABIN', floor: 'w', clue: ['desk2', 11, 7.2, 'captains_log', ['The captain\'s log: "Day 1: painted the ship. Day 2: cannot find the ship. Day 3: still on the ship. Somewhere."', '"Day 9,000: the fog is nice this time of year."']] },
    ],
    boss: ['captain', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], hyp: 'h_ghostship', swimHome: true, kit: kit('avalon', 'shiphatch', {}) });
  A.objs.find(o => o.id === 'shiphatch').swimOnly = true;

  // ------------------------------------------------------------------ THE MOTH WOODS (no fights: the cryptids are on your side)
  D.buildLevel({ id: 'mothwoods', name: 'THE MOTH WOODS', place: 'THE MOTH WOODS', theme: 'grove', wall: 'T', peaceful: true, dark: 0.75, lightCol: '#ffd27a', flicker: 1, music: 'tense',
    entry: { map: 'avalon', at: 'mothpath', x: 24, y: 58, th: 2, sx: 22.2, sy: 58.5, sdir: 'right', needs: { item: 'flashlight' }, deny: 'mothdeny', paint: [['d', 24, 58, 24, 59]] },
    rooms: [
      { name: 'THE DARK TRAIL', floor: 'd', gate: 'open', props: [['sign', 3, 1.2, { read: 'mw_sign' }], ['bush', 11.5, 7.4]] },
      { name: 'THE LANTERN CLEARING', floor: ',', gate: 'sensors', props: [['lamp', 1.6, 1.2, { read: 'mw_lamp' }]] },
      { name: 'BIGFOOT\'S CAMP', floor: 'd', gate: 'open', npc: ['bigfoot', 'bigfoot', 10.5, 3.5], props: [['campfire', 6.5, 6.4], ['cot', 1.6, 1.4]],
        clue: ['stone', 2, 7.2, 'bigfoot_note', ['A note under a stone, in huge handwriting: "TO WHOEVER IS READING THIS. YES, IT IS ME. NO, NO PHOTOS. THE HUM HURTS OUR EARS TOO."', '"P.S. THE MOTH KNOWS MORE. FOLLOW THE LANTERNS."']] },
      { name: 'THE CREEK', floor: ',', swim: true, gate: 'open' },
      { name: 'THE OLD BRIDGE', floor: 'b', gate: 'levers', levers: { order: [0, 2, 1], plaque: 'mw_plaque' } },
      { name: 'THE MOTH\'S PERCH', floor: 'd', npc: ['mothman', 'mothman', 6.5, 2.6], chest: ['heartc', 2.5, 6.6, true],
        clue: ['lamp', 11.4, 7.2, 'moth_warning', ['A lantern, still warm. Scratched into the post, in very neat letters: "IT IS COMING FROM THE TOWER. IT WILL GET LOUDER."', '"WE ARE NOT THE MONSTERS. WE ARE THE WARNING."']] },
    ],
    hyp: 'h_moth', kit: kit('avalon', 'mothpath', {}) });
  Object.assign(D.scripts, {
    bigfoot: [
      { who: 'BIGFOOT', once: 'met_bigfoot', say: ['...', 'You see me. Fine. Everyone always sees me. Nobody ever believes them. It is a good deal.', 'The moth is up the trail. Talk to the moth. The moth is smart. Too smart. It reads.'] },
      { who: 'BIGFOOT', say: ['No photos.'] },
    ],
    mothman: [
      { who: 'THE MOTHMAN', once: 'met_mothman', say: ['Hello, little light.', 'We do not cause the disasters. We come before them, the way moths come to a lamp. Somebody keeps switching the lamp on.', 'The tower by the canal. The HUM. It is getting louder. You already know.'] },
      { who: 'THE MOTHMAN', say: ['Keep your light on. And maybe your hat.'] },
    ],
  });

  // ------------------------------------------------------------------ THE BURIED CITY (Tartaria / mud flood, under the museum alley)
  D.buildLevel({ id: 'buried', name: 'THE BURIED CITY', place: 'THE BURIED CITY (UNDER THE MUSEUM ALLEY)', theme: 'buried', dark: 0.72, lightCol: '#ffc880', flicker: 1,
    entry: { map: 'cache', at: 'buriedstairs', walk: false, kind: 'stairsdown', x: 5.6, y: 3.5, sx: 4.2, sy: 3.5, sdir: 'left', label: 'DESCEND' },
    rooms: [
      { name: 'THE BURIED STREET', floor: 'o', foes: ['mudman', 'rat'], gate: 'open', walls: [['mudwindow', 3, { read: 'bc_window' }], ['mudline', 10, {}]] },
      { name: 'THE GRAND HALL OF TARTARIA', floor: 'P', foes: ['mudman', 'mudman'], gate: 'clear', props: [['pillar', 1.6, 1.4], ['pillar', 12, 1.4], ['pillar', 1.6, 7.4], ['pillar', 12, 7.4]], walls: [['banner', 6.5, { read: 'bc_banner' }]] },
      { name: 'THE STAR FORT', floor: 'n', dark: 0.8, foes: ['mudman', 'rat', 'rat'], gate: 'sensors',
        clue: ['mapboard', 11.4, 7.2, 'fair_map', ['A map of these streets: "THE AVALON WORLD\'S FAIR, 1898. VISIT THE PALACE OF THE FUTURE!"', 'Every "ancient Tartarian" building here has a ticket booth.']] },
      { name: 'THE FLOODED SQUARE', floor: 'o', swim: true, foes: ['rat'], gate: 'open' },
      { name: 'THE PALACE OF THE FUTURE', floor: 'w', foes: ['mudman', 'mudman'], gate: 'key', props: [['skeleton', 6.5, 7.2, { read: 'bc_skeleton' }]] },
      { name: 'THE GIANT\'S GALLERY', floor: 'P', clue: ['plaque', 11.4, 7.2, 'flood_record', ['A plaque: "THE GREAT FLOOD OF 1927 buried the old fairgrounds under nine feet of river mud."', '"In 1931 the city poured a parking garage on top. Nobody missed the fairgrounds. Nobody missed the parking."']] },
    ],
    boss: ['giant', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], hyp: 'h_tartaria', kit: kit('cache', 'buriedstairs', { crowbar: true }) });

  // ------------------------------------------------------------------ THE SKY PROJECTOR (the Cloud Station's Phase 2)
  D.buildLevel({ id: 'skyproj', name: 'THE SKY PROJECTOR', place: 'THE SKY PROJECTOR (CLOUD STATION)', theme: 'sky', dark: 0.6, lightCol: '#c8e0ff',
    entry: { map: 'cloud', at: 'skyhatch', walk: false, kind: 'stairsdown', x: D.maps.cloud.rooms[5].x0 + 7, y: D.maps.cloud.rooms[5].y0 + 1.4, sx: D.maps.cloud.rooms[5].x0 + 5.2, sy: D.maps.cloud.rooms[5].y0 + 1.6, sdir: 'right', needs: { flag: 'cloud_boss' }, deny: 'skydeny', label: 'GO UP' },
    rooms: [
      { name: 'THE CATWALK', floor: 'm', foes: ['drone', 'guard'], gate: 'open', walls: [['wallscreens', 6.5, { read: 'sp_screens' }]] },
      { name: 'THE LENS ROOM', floor: 't', foes: ['drone', 'drone'], gate: 'sensors', props: [['crystal', 2, 7.4, { read: 'sp_lens' }]] },
      { name: 'THE CLOUD LOOM', floor: 'n', gas: true, foes: ['drone'], gate: 'open',
        clue: ['generator', 2, 7.2, 'blue_sky_spec', ['A spec sheet: "BLUE SKY PROJECT. Phase 2: replace the sky with a nicer sky. Fewer clouds. More logos."', '"Phase 3: [REDACTED IN CRAYON]"']] },
      { name: 'THE CONTROL ROOM', floor: 't', foes: ['guard', 'guard', 'drone'], gate: 'clear', props: [['panel', 2.5, 7.6, { read: 'sp_panel' }], ['server', 11.5, 7.4]] },
      { name: 'THE DOME', floor: 'k', dark: 0.4, clue: ['studiocam', 11.4, 7.2, 'sky_seam', ['Through the lens you can see the sky. Up close, it has a seam.', 'Along the seam, tiny letters, repeating: "PROPERTY OF". The rest of the sentence is behind a cloud.']] },
    ],
    boss: ['projectionist', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], hyp: 'h_sky', kit: kit('cloud', 'skyhatch', { gasmask: true }, Object.assign({ cloud_boss: true }, cleared('cloud').flags), { persist: Object.assign({ 'cloud/cloudboss': 'dead' }, cleared('cloud').persist) }) });

  // ------------------------------------------------------------------ evidence, theories
  Object.assign(D.clues, {
    timeshare_brochure: { kind: 'doc', title: 'THE DRACO EMPIRE BROCHURE', text: '"Luxury underground living for the discerning reptile. Heated floors. Weeks 1-52 available."', img: 'flyer' },
    empire_ledger: { kind: 'doc', title: 'THE IMPERIAL LEDGER', text: 'Owners of week 31: 9,000 (oversold). Conquest of the surface: postponed (the surface is cold).', img: 'notes' },
    eye_logo: { kind: 'symbol', title: 'THE ORIGINAL EYE', text: 'The all-seeing eye, with a trademark symbol: UNBLINKING EYE DROPS, 1977.', img: 'logo' },
    board_minutes: { kind: 'doc', title: 'THE ORDER\'S MINUTES', text: '"Proposal: more mystery. Proposal: tell nobody we sell eye drops. Approved, with blinking."', img: 'notes' },
    summit_agenda: { kind: 'doc', title: 'THE SUMMIT AGENDA', text: 'Day 2: the buffet. Day 3: discussion of the buffet. Day 4: the world (if time allows).', img: 'stub' },
    summit_minutes: { kind: 'doc', title: 'THE SECRET MINUTES', text: '"Agreed: the shrimp was too cold. No decisions were made about the world. As usual."', img: 'notes' },
    loop_log: { kind: 'doc', title: 'THE CHAIR LOG', text: '"Subject relived the same Tuesday. Subject has filed a complaint about Tuesday."', img: 'notes' },
    lamp_note: { kind: 'symbol', title: 'THE LAMP THAT ISN\'T', text: 'A dial labeled DAYS, turned back by one every night since 1983. "Don\'t let it reach Friday."', img: 'logo' },
    paint_can: { kind: 'doc', title: 'EXPERIMENTAL CAMOUFLAGE', text: '"COAT ONCE ONLY." Eleven coats.', img: 'stub' },
    captains_log: { kind: 'doc', title: 'THE CAPTAIN\'S LOG', text: '"Day 2: cannot find the ship. Day 3: still on the ship. Somewhere."', img: 'notes' },
    bigfoot_note: { kind: 'doc', title: 'A VERY LARGE NOTE', text: '"YES, IT IS ME. NO PHOTOS. THE HUM HURTS OUR EARS TOO. THE MOTH KNOWS MORE."', img: 'notes' },
    moth_warning: { kind: 'symbol', title: 'THE MOTH\'S WARNING', text: '"IT IS COMING FROM THE TOWER. IT WILL GET LOUDER. WE ARE NOT THE MONSTERS. WE ARE THE WARNING."', img: 'lights' },
    fair_map: { kind: 'coords', title: 'THE 1898 WORLD\'S FAIR', text: 'Every "ancient Tartarian" building down here has a ticket booth.', img: 'map' },
    flood_record: { kind: 'doc', title: 'THE 1927 FLOOD', text: 'Nine feet of river mud over the old fairgrounds, then a parking garage on top.', img: 'news' },
    blue_sky_spec: { kind: 'doc', title: 'THE BLUE SKY PROJECT', text: '"Phase 2: replace the sky with a nicer sky. More logos. Phase 3: [redacted in crayon]."', img: 'stub' },
    sky_seam: { kind: 'symbol', title: 'THE SEAM IN THE SKY', text: 'Up close the sky has a seam, and along it, tiny letters: "PROPERTY OF..."', img: 'lights' },
  });
  Object.assign(D.hyps, {
    h_draco: { a: 'timeshare_brochure', b: 'empire_ledger', title: 'THE DRACO EMPIRE IS A TIMESHARE', text: 'The ancient underground reptile empire is real. It is also a timeshare resort, oversold, and far too cold to conquer anything.', do: { set: 'draco_solved', obs: 4 } },
    h_eye: { a: 'eye_logo', b: 'board_minutes', debunk: true, title: 'DEBUNKED: THE EYE IS A LOGO', text: 'The Order of the Unblinking Eye is the board of an eye-drop company that decided mystery sells.', do: { set: 'eye_solved', obs: -5 } },
    h_summit: { a: 'summit_agenda', b: 'summit_minutes', debunk: true, title: 'DEBUNKED: THE SUMMIT DECIDES NOTHING', text: 'The secret summit that runs the world spends four days arguing about the buffet. Nobody runs the world. That is worse, somehow.', do: { set: 'summit_solved', obs: -5 } },
    h_loop: { a: 'loop_log', b: 'lamp_note', title: 'THE LIGHTHOUSE REPEATS A NIGHT', text: 'The lighthouse turns the calendar back one day every night. The harbor has been living the same Thursday since 1983, and only the gulls noticed.', do: { set: 'loop_solved', obs: 4 } },
    h_ghostship: { a: 'paint_can', b: 'captains_log', debunk: true, title: 'DEBUNKED: THE SHIP NEVER VANISHED', text: 'The SS Glimmer did not teleport. Its crew painted it with experimental camouflage eleven times and could not find it again.', do: { set: 'ship_solved', obs: -5 } },
    h_moth: { a: 'bigfoot_note', b: 'moth_warning', title: 'THE CRYPTIDS ARE THE WARNING', text: 'Bigfoot and the Mothman are not the danger. They are what shows up before it. And they all point at the tower.', do: { set: 'moth_solved', obs: 2 } },
    h_tartaria: { a: 'fair_map', b: 'flood_record', debunk: true, title: 'DEBUNKED: TARTARIA WAS A WORLD\'S FAIR', text: 'The buried "ancient empire" is the 1898 World\'s Fair, sunk by the 1927 flood and paved over with a parking garage.', do: { set: 'tartaria_solved', obs: -5 } },
    h_sky: { a: 'blue_sky_spec', b: 'sky_seam', title: 'THE SKY HAS A SEAM', text: 'Phase 2 is real: someone is building a nicer, fake sky, and the seam is already up there. Whatever is past the edge of the map, it owns the sky.', do: { set: 'edge_known', obs: 5 } },
  });

  // ------------------------------------------------------------------ quests
  Q('draco', 'THE REPTILIANS: THE DRACO DEPTHS', { any: [{ flag: 'w9_boss' }, { flag: 'draco_in' }] }, [
    ['Go down the stairs under the Reptilian King\'s throne.', { flag: 'draco_in' }, 'In Warehouse 9\'s throne room, once the King has fallen.'],
    ['Find out what the Draco Empire really is.', { clue: 'timeshare_brochure' }, 'The sun lamp gardens.'],
    ['Face the Draco Empress.', { flag: 'draco_boss' }, 'Past the hatchery, the gardens (three lenses), the cold moat (swim) and the garden party (levers).'],
    ['Connect it on your board.', { hyp: 'h_draco' }, 'The brochure and the imperial ledger.'],
  ]);
  Q('floor33', 'THE 33RD FLOOR', { any: [{ flag: 'mall_power' }, { flag: 'floor33_in' }] }, [
    ['Take the stairs in mall security up to the 33rd floor. (The mall has three floors.)', { flag: 'floor33_in' }, 'The stairs in the corner of mall security only work with the mall\'s power on.'],
    ['Find the original Eye.', { clue: 'eye_logo' }, 'The room of the eye (three lenses).'],
    ['Face the Grand Architect.', { flag: 'floor33_boss' }, 'Read the plaque in the hall of compasses.'],
    ['Connect it on your board.', { hyp: 'h_eye' }, 'The Eye and the minutes.'],
  ], true);
  Q('hotel', 'THE BELLWETHER SUMMIT', { any: [{ flag: 'islands_in' }, { flag: 'hotel_in' }] }, [
    ['Get into the Hotel Bellwether on the Outer Islands.', { flag: 'hotel_in' }, 'The island in the middle, off the boardwalk.'],
    ['Find the summit agenda.', { clue: 'summit_agenda' }, 'The buffet.'],
    ['Face the Chairman.', { flag: 'hotel_boss' }, 'Through the spa (swim).'],
    ['Connect it on your board.', { hyp: 'h_summit' }, 'The agenda and the minutes.'],
  ], true);
  Q('timelab', 'THE LIGHTHOUSE', { any: [{ item: 'compass' }, { flag: 'timelab_in' }] }, [
    ['Find the way into the lighthouse that "has no stairs inside".', { flag: 'timelab_in' }, 'The Lodge compass finds the hidden door at the base of the lighthouse.'],
    ['Find out what the chair is for.', { clue: 'loop_log' }, 'The chair room (three lenses).'],
    ['Face the Timekeeper.', { flag: 'timelab_boss' }, 'The echoes are you, a few seconds ago.'],
    ['Connect it on your board.', { hyp: 'h_loop' }, 'The chair log and the lamp.'],
  ], true);
  Q('ghostship', 'THE SS GLIMMER', { any: [{ flag: 'ship_seen' }, { flag: 'ghostship_in' }, { flag: 'islands_in' }] }, [
    ['Swim out to the wreck beyond the beach and board her.', { flag: 'ghostship_in' }, 'Out in the sea, south-east of the pier. You can see the deck from the beach.'],
    ['Find out why nobody could find the ship.', { clue: 'paint_can' }, 'The paint locker (three lenses).'],
    ['Face the Captain.', { flag: 'ghostship_boss' }, 'Through the flooded hold (swim).'],
    ['Connect it on your board.', { hyp: 'h_ghostship' }, 'The paint and the captain\'s log.'],
  ], true);
  Q('mothwoods', 'THE MOTH WOODS', { any: [{ flag: 'mothwoods_in' }, { flag: 'read_moth' }] }, [
    ['Follow the dark path east into the woods.', { flag: 'mothwoods_in' }, 'Off the north woods path. Bring a light.'],
    ['Meet whoever leaves notes under stones.', { clue: 'bigfoot_note' }, 'Light the lanterns (three lenses) and follow the trail.'],
    ['Find the moth.', { clue: 'moth_warning' }, 'Past the creek (swim) and the old bridge (read the plaque).'],
    ['Put it together on your board.', { hyp: 'h_moth' }, 'Bigfoot\'s note and the moth\'s warning.'],
  ]);
  Q('buried', 'THE BURIED CITY', { any: [{ flag: 'open_alleywall' }, { flag: 'buried_in' }] }, [
    ['Go down the stairs in the room that isn\'t on the plans.', { flag: 'buried_in' }, 'The secret room behind the cracked wall in the museum alley.'],
    ['Find out what the ancient city really was.', { clue: 'fair_map' }, 'The star fort (three lenses).'],
    ['Face the Giant.', { flag: 'buried_boss' }, 'Across the flooded square (swim), through the palace.'],
    ['Connect it on your board.', { hyp: 'h_tartaria' }, 'The map and the flood record.'],
  ], true);
  Q('skyproj', 'THE BLUE SKY PROJECT', { any: [{ flag: 'cloud_boss' }, { flag: 'skyproj_in' }] }, [
    ['Climb up from the Cloud Station runway.', { flag: 'skyproj_in' }, 'Once the Cloudmaker is down, the stairs at the runway open.'],
    ['Find out what Phase 2 is.', { clue: 'blue_sky_spec' }, 'The cloud loom (bring the gas mask).'],
    ['Face the Projectionist.', { flag: 'skyproj_boss' }, 'The lens room needs three flashes.'],
    ['Connect it on your board.', { hyp: 'h_sky' }, 'The spec and the seam.'],
  ]);

  // ------------------------------------------------------------------ the Burrow
  D.forum.threads.push(
    { id: 'moth', board: 'ufo', no: 4417901, onRead: { set: 'read_moth' }, title: 'saw a MOTH with a 10 foot wingspan in the woods', op: { text: 'east of the north woods path there is a trail that is always dark. something with red eyes watched me. it seemed... worried?' },
      posts: [{ text: 'bigfoot lives out there too. he leaves notes. he has terrible handwriting' }, { text: 'they are not monsters. my grandpa says they show up BEFORE bad things' }] },
    { id: 'glimmer', board: 'cn', no: 4417902, onRead: { set: 'ship_seen' }, title: 'the SS Glimmer is back. you can see the deck from the beach', op: { text: 'navy ship that "vanished" in the 80s. there is a deck sticking out of the water past the beach. it flickers' },
      posts: [{ text: 'swim out. i dare you' }, { text: 'my uncle says it never vanished, they just couldn\'t find it. what is the difference' }] },
  );

  // ------------------------------------------------------------------ texts
  Object.assign(D.scripts, {
    dracodeny: [{ say: ['Behind the throne, a staircase goes down into warm air.', 'The Reptilian King is sitting on the lever that opens it. He does not look like he will move for you.'] }],
    deny33: [{ say: ['A service staircase marked "TO FLOOR 33". The mall has three floors.', 'The stairs are dark. The mall\'s power is off.'] }],
    lighthousedeny: [{ say: ['The lighthouse. Smooth stone, a locked door, and no stairs inside, the tourists say.', 'Something here is hidden from people who aren\'t looking with the right instrument.'] }],
    skydeny: [{ say: ['A hatch in the runway, marked "PHASE 2". It is locked from above.', 'The Cloudmaker is parked on top of it.'] }],
    mothdeny: [{ say: ['The path east is pitch black. You will need a light.'] }],
  });
  Object.assign(D.reads, {
    dr_graffiti: { style: 'graffiti', title: 'GRAFFITI', pages: ['"THE EMPIRE IS BACK"', 'Under it: "the empire never left, it just has bad parking"'] },
    dr_eggs: { style: 'screen', title: 'HATCHERY MONITOR', pages: ['EGGS: 40. TEMPERATURE: COSY.', 'Someone has named every egg. Egg 12 is called "GARY".'] },
    dr_plaque: { style: 'plaque', title: 'THE GARDEN PARTY RULES', pages: ['"THE MIDDLE LEVER FIRST (THE HOST). THEN THE RIGHT (THE GUESTS). THEN THE LEFT (THE DESSERT)."', 'Nobody has ever stayed for dessert.'] },
    dr_banner: { style: 'poster', title: 'A PARTY BANNER', pages: ['"WELCOME, LORDS AND LADIES OF THE SCALE"', '"CRICKET CANAPÉS AT EIGHT. NO MOLTING ON THE LAWN."'] },
    f33_sign: { style: 'sign', title: 'FLOOR 33', pages: ['THE GALLERIA HAS THREE FLOORS.', 'THIS IS FLOOR 33. PLEASE DO NOT THINK ABOUT IT.'] },
    f33_plaque: { style: 'plaque', title: 'THE COMPASS PLAQUE', pages: ['"THE INITIATE TURNS RIGHT, THEN CENTER, THEN LEFT. AS THE EYE BLINKS, SO SHALL YOU."', '(The eye never blinks. That is the whole point.)'] },
    f33_eye: { style: 'plaque', title: 'A PORTRAIT OF AN EYE', pages: ['A very large painted eye, looking at you.', 'A sticky note on the frame: "Do not blink at the eye. It takes it personally."'] },
    is_hotel: { style: 'sign', title: 'THE HOTEL BELLWETHER', pages: ['PRIVATE SUMMIT IN PROGRESS. NO PRESS. NO PUBLIC. NO REASON.', 'Under it: "Room service until 11 PM."'] },
    ht_desk: { style: 'paper', title: 'THE GUEST LIST', pages: ['Guests: "A banker." "Another banker." "A man who owns most of the yogurt." "A very old duchess (fictional)."', 'Each name is followed by a dietary requirement. Most of them say "shrimp".'] },
    ht_piano: { style: 'plaque', title: 'THE BALLROOM PIANO', pages: ['A grand piano that only plays one song, very slowly.', 'The song is the Galleria jingle.'] },
    ht_buffet: { style: 'paper', title: 'THE BUFFET', pages: ['Shrimp. More shrimp. A swan made of ice, melting slowly into the shrimp.', 'A card: "PLEASE DO NOT DISCUSS THE WORLD AT THE BUFFET."'] },
    tl_clock: { style: 'plaque', title: 'A CLOCK', pages: ['It reads Thursday, 9:41 PM.', 'You look away and look back. It still says Thursday. It says Thursday very firmly.'] },
    tl_screen: { style: 'screen', title: 'THE OBSERVATION SCREEN', pages: ['A live feed of the harbor. The same gull lands on the same post. Again. Again.', 'The timestamp says THURSDAY. It has always said THURSDAY.'] },
    tl_calendar: { style: 'paper', title: 'A CALENDAR', pages: ['Every day crossed out says THURSDAY.', 'One square, far in the future, is circled in red: "FRIDAY?"'] },
    gs_sign: { style: 'sign', title: 'A SALVAGE NOTICE', pages: ['"SS GLIMMER. DO NOT BOARD."', 'The notice is dated 1984 and also, somehow, next week.'] },
    mw_sign: { style: 'sign', title: 'A TRAIL SIGN', pages: ['"MOTH WOODS. KEEP YOUR LIGHT ON."', 'Below, carved deep: "THEY ARE FRIENDLY. PROBABLY."'] },
    mw_lamp: { style: 'plaque', title: 'AN OLD LANTERN', pages: ['A lantern hung on a post, gone cold.', 'Three little lenses in the trees around the clearing look exactly like the ones that want a flash.'] },
    mw_plaque: { style: 'plaque', title: 'THE BRIDGE PLAQUE', pages: ['"BUILT 1967. IF THE BRIDGE SHAKES: LEFT ROPE, RIGHT ROPE, THEN THE MIDDLE."', '(The levers, from the left: left rope, middle, right rope.)'] },
    bc_window: { style: 'plaque', title: 'A HALF-BURIED WINDOW', pages: ['A second-floor window, at ground level. Mud fills it to the sill.', 'Painted on the glass: "SOUVENIRS".'] },
    bc_banner: { style: 'poster', title: 'A BANNER', pages: ['"WELCOME TO THE FUTURE! — AVALON, 1898"', 'The future has a lot of mud in it.'] },
    bc_skeleton: { style: 'plaque', title: 'A GIANT SKELETON', pages: ['A skeleton four times the height of a man, in a display case.', 'The label: "PLASTER. DO NOT TOUCH. ATTRACTION No. 14."'] },
    sp_screens: { style: 'screen', title: 'SKY STATUS', pages: ['SKY COVERAGE: 34%. CLOUDS: ON BRAND.', 'A blinking box: "PHASE 2 STATUS: STITCHING".'] },
    sp_lens: { style: 'plaque', title: 'A LENS', pages: ['A glass lens the size of a door.', 'Through it, the sky looks slightly pixelated.'] },
    sp_panel: { style: 'screen', title: 'PROJECTOR CONTROLS', pages: ['BRIGHTNESS: SKY. CONTRAST: SKY. SUNSET: SPONSORED.', 'A sticky note: "Do not project the logo upside down AGAIN."'] },
  });
})(typeof window !== 'undefined' ? window : globalThis);
