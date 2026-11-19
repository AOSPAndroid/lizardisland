// ============================================================================
// THE RABBIT HOLE: the conspiracy branches, built with the level builder (builder.js).
//   New Avalon: WAREHOUSE 9 (the reptilians), THE OWL GROVE, THE NUTRIMAX FACTORY
//   The Outer Islands (a new region, by ferry): SITE 9, THE CLOUD STATION, LUNAR PICTURES, ATLANTIS
// All organisations, people and places are made up. Each branch ends with the theory either
// confirmed (inside the fiction) or debunked, and the debunks calm you down.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, A = D.maps.avalon, U = D.maps.under;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x, y, dir });
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const Q = (id, title, req, steps, side) => D.quests.push({ id, title, req, side: !!side, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const kit = (map, at, items, o) => ({ map, at, st: Object.assign({ items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: { day: true }, maxHp: 10 }, o || {}) });

  // ------------------------------------------------------------------ THE OUTER ISLANDS (by ferry)
  A.objs.push(X('ferry', 96, 92, 'islands', 'pier', { tw: 3, needs: { item: 'ferryticket' }, deny: 'noferry' }), S('ferry', 97, 90.4, 'up'));
  D.maps.islands = {
    name: 'THE OUTER ISLANDS', size: [72, 56], theme: 'island', wallH: 14, dark: 0.55, dayDark: 0, outdoor: true, music: 'night', dayMusic: 'day', facades: [],
    paint: [
      ['fill', '~'],
      ['y', 4, 42, 18, 52], [',', 6, 44, 16, 50], ['b', 9, 53, 11, 55],                    // the pier island
      ['y', 2, 2, 26, 20], [',', 3, 3, 25, 19], ['F', 4, 14, 11, 14], ['F', 15, 14, 24, 14],   // Site 9
      ['y', 44, 2, 69, 22], [',', 45, 3, 68, 21],                                             // the cloud station
      ['y', 40, 32, 69, 53], [',', 41, 33, 68, 52],                                           // Lunar Pictures
      ['b', 9, 21, 11, 41], ['b', 19, 46, 39, 48], ['b', 55, 23, 57, 31],                    // boardwalks
      ['o', 32, 24, 38, 29],                                                                  // a ruin, out in the water
    ],
    objs: [
      S('pier', 10, 51.2, 'up'), X('ferryback', 9, 55, 'avalon', 'ferry', { tw: 3 }), Z('islz', 4, 42, 18, 52, { set: 'islands_in' }),
      N('margo', 'sailor', 12.5, 49.6), N('gordo', 'gordo', 7, 45.6), P('campfire', 8.6, 47.4), P('sign', 14.5, 45, { read: 'is_sign' }),
      P('tree', 5, 43), P('tree', 16, 44), P('tree', 6.4, 50.6), P('bush', 15.6, 51), P('stone', 17, 49),
      P('sign', 13.5, 16.4, { read: 'is_site9' }), P('tree', 4, 4), P('tree', 23.4, 4), P('tree', 22.6, 17.6), P('bush', 4.6, 18.4),
      P('sign', 56.5, 15.6, { read: 'is_cloud' }), P('tower', 65.6, 9), P('tree', 46, 18.4), P('bush', 67.6, 19.6),
      P('sign', 50, 47, { read: 'is_film' }), P('tree', 42.4, 50.6), P('tree', 67, 50), P('bush', 43, 34.6), P('stone', 66, 35),
      P('pillar', 32.6, 24.4), P('pillar', 37.6, 24.4), P('pillar', 32.6, 28.6), P('stone', 37.4, 28.8, { read: 'is_ruin' }),
    ],
  };
  D.places.push({ id: 'islands', name: 'THE OUTER ISLANDS (PIER)', map: 'islands', at: 'pier', req: { flag: 'islands_in' } });
  D.scripts.sailor.unshift({ if: { any: [{ clue: 'gordo_note' }, { hyp: 'h_islands' }], noItem: 'ferryticket' }, who: 'SAILOR',
    say: ['3:33, huh. You found Gordo\'s note.', 'Fine. Here is a ticket. The ferry leaves from the end of the pier when nobody is looking. Do not look.'], do: { give: 'ferryticket' } });
  Object.assign(D.scripts, {
    noferry: [{ say: ['The end of the pier. A sign: FERRY SUSPENDED.', 'Somewhere out in the fog, a boat horn answers you anyway. You would need a ticket. The sailor might know.'] }],
    margo: [
      { who: 'MARGO', once: 'met_margo', say: ['Welcome to the Outer Islands. The ferry "doesn\'t run". I run it.', 'Site 9 is north. The cloud people are north-east. The film people are east.', 'Do not swim to the ruin in the middle. Everybody swims to the ruin in the middle.'] },
      { who: 'MARGO', say: ['Ferry back is at the end of the pier. Same as the ferry here. Don\'t look.'] },
    ],
    gordo: [
      { who: 'GORDO', once: 'met_gordo', say: ['Somebody left the light on! Ha! You found my note.', 'I came for the islands and stayed for the quiet. No HUM out here. Just gulls, and the government.', 'Here. Bean money. I don\'t need it. I have beans.'], do: { coins: 20 } },
      { who: 'GORDO', say: ['Lima beans? Keep them. Nobody wants the lima beans.'] },
    ],
  });
  Object.assign(D.reads, {
    is_sign: { style: 'sign', title: 'THE OUTER ISLANDS', pages: ['POPULATION: OFFICIALLY 0.', 'Underneath, a smaller sign: "UNOFFICIALLY: GORDO."'] },
    is_site9: { style: 'sign', title: 'SITE 9', pages: ['NOTHING HERE. TURN BACK.', 'A sticker on the post: "THERE IS SOMETHING HERE."'] },
    is_cloud: { style: 'sign', title: 'AVALON ATMOSPHERIC RESEARCH STATION', pages: ['"MAKING TOMORROW\'S WEATHER TODAY"', 'Someone has crossed out "WEATHER" and written "CLOUDS SHAPED LIKE LOGOS".'] },
    is_film: { style: 'sign', title: 'LUNAR PICTURES, STAGE 7', pages: ['"QUIET ON THE SET"', 'The paint is from 1969. The set has been quiet for a very long time.'] },
    is_ruin: { style: 'plaque', title: 'A SUNKEN STONE', pages: ['Carved letters, half underwater: "...LANTIS W..."', 'Stairs go down into the dark under the stones.'] },
  });

  // ------------------------------------------------------------------ WAREHOUSE 9: THE REPTILIANS
  D.buildLevel({ id: 'w9', name: 'WAREHOUSE 9', place: 'WAREHOUSE 9 (HARBOR)', theme: 'lab', dark: 0.62, lightCol: '#b0ffb0', flicker: 1,
    entry: { map: 'avalon', at: 'w9door', x: 72, y: 64, sx: 72, sy: 65.2, needs: { item: 'masterkey' }, deny: 'w9locked', paint: [['D', 72, 64, 72, 64]] },
    rooms: [
      { name: 'LOADING DOCK', floor: 'n', foes: ['shifter', 'shifter', 'suit'], gate: 'clear', props: [['crate', 1.5, 1.2], ['crate', 2.6, 1.2], ['crate', 12, 7.6]], walls: [['notice', 3, { read: 'w9_manifest' }]] },
      { name: 'THE DISGUISE LAB', floor: 't', foes: ['shifter', 'assassin'], gate: 'key', props: [['rack', 2, 1.2, { read: 'w9_suits' }], ['rack', 11.5, 1.2], ['mannequin2', 12.4, 7.4, { read: 'w9_suit' }]],
        clue: ['desk2', 2.4, 7.2, 'disguise_order', ['A purchase order on the desk: "HUMAN SUITS, ASSORTED, 400 UNITS. RUSH."', 'Shipping address: WAVE 9 STATION, ATTN: HUMAN RESOURCES. Literally.']] },
      { name: 'THE INCUBATORS', floor: 'm', dark: 0.8, foes: ['assassin', 'assassin', 'rat'], gate: 'sensors', props: [['generator', 2, 7.4, { read: 'w9_eggs' }], ['generator', 11.5, 7.4]] },
      { name: 'THE WARM POOLS', floor: 'y', swim: true, foes: ['lizard'], gate: 'open', walls: [['graffiti', 2, { read: 'w9_pools' }]] },
      { name: 'THE BARRACKS', floor: 'n', foes: ['lizard', 'lizard', 'assassin'], gate: 'clear', props: [['cot', 1.6, 1.4], ['cot', 4, 1.4], ['cot', 10, 1.4]] },
      { name: 'THE ROYAL GALLERY', floor: 'c', foes: ['lizard', 'shifter'], gate: 'levers', levers: { order: [2, 0, 1], plaque: 'w9_plaque' }, walls: [['portrait', 3, { read: 'w9_portrait' }]] },
      { name: 'THE THRONE ROOM', floor: 'k', dark: 0.5, clue: ['readtable', 11, 7.2, 'throne_memo', ['A memo on the throne\'s armrest: "Q3 GOALS: 1. More suits. 2. Stop molting in the break room."', '"3. Nobody may know we are lizards. 4. Everybody already knows we are lizards. 5. See goal 3."']] },
    ],
    boss: ['lizardking', 6.5, 3.4], reward: ['vision', 2.5, 6.6], hyp: 'h_lizards', kit: kit('avalon', 'w9door', { masterkey: true }) });

  // ------------------------------------------------------------------ THE OWL GROVE (a very exclusive camping trip)
  D.buildLevel({ id: 'grove', name: 'THE OWL GROVE', place: 'THE OWL GROVE (WOODS)', theme: 'grove', wall: 'T', dark: 0.62, lightCol: '#ffb060', flicker: 1, music: 'tense',
    entry: { map: 'avalon', at: 'grovepath', x: 0, y: 60, th: 2, sx: 6, sy: 60.5, sdir: 'right', needs: { item: 'compass' }, deny: 'grovelost', paint: [['d', 0, 60, 4, 61]] },
    rooms: [
      { name: 'THE TRAILHEAD', floor: ',', foes: ['cultist'], gate: 'open', props: [['sign', 3, 1.2, { read: 'grove_sign' }], ['bush', 11.5, 7.4]] },
      { name: 'THE CAMPSITE', floor: 'd', foes: ['cultist', 'cultist'], gate: 'clear', props: [['campfire', 3.5, 6.6], ['cot', 11, 1.4]],
        clue: ['sign', 11.2, 7.2, 'grove_program', ['A printed program: "SUMMER RETREAT. DAY 1: CANOEING. DAY 2: MORE CANOEING. DAY 3: THE BURNING OF WORRIES."', '"Dress code: robe. Owl masks provided. Please return owl masks."']] },
      { name: 'THE LAKE', floor: ',', swim: true, gate: 'open', props: [['bush', 1.6, 1.4], ['bush', 12, 7.4]] },
      { name: 'THE STAGE OF WORRIES', floor: 'd', foes: ['cultist', 'cultist', 'cultist'], gate: 'key', props: [['totem', 2, 1.4, { read: 'grove_totem' }], ['totem', 11.5, 1.4]] },
      { name: 'THE GREAT OWL', floor: ',', dark: 0.7, clue: ['stone', 11.4, 7.2, 'grove_minutes', ['Minutes of the Grove Club, pinned under a stone: "Owl effigy repaired (3rd time). Motion to make the owl less scary: rejected."', '"Attendance: 40 retired dentists, 2 accountants, 1 confused tourist."']] },
    ],
    boss: ['owl', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], hyp: 'h_grove', kit: kit('avalon', 'grovepath', { compass: true }) });

  // ------------------------------------------------------------------ THE NUTRIMAX FACTORY (through the Undercity's outflow pipe)
  D.buildLevel({ id: 'factory', name: 'THE NUTRIMAX FACTORY', place: 'NUTRIMAX OUTFLOW (UNDERCITY)', theme: 'factory', dark: 0.6, lightCol: '#e8f0ff',
    entry: { map: 'under', at: 'pipe', x: 69, y: 15, th: 2, sx: 65.6, sy: 15.5, sdir: 'left', paint: [['n', 67, 15, 69, 16]] },
    rooms: [
      { name: 'THE OUTFLOW', floor: 'm', foes: ['rat', 'rat', 'rat'], gate: 'open', walls: [['graffiti', 3, { read: 'nm_graffiti' }]] },
      { name: 'THE LINE', floor: 't', foes: ['worker', 'worker'], gate: 'clear', props: [['storeshelf', 2, 1.2, { read: 'nm_snacks' }], ['storeshelf', 11.5, 7.4]], walls: [['poster', 10, { read: 'nm_poster' }]] },
      { name: 'THE ADDITIVES LAB', floor: 't', dark: 0.72, foes: ['worker', 'tvhead'], gate: 'sensors',
        clue: ['desk2', 2.4, 7.2, 'additive_e999', ['A lab binder: "ADDITIVE E-999. Makes snacks 40% more snackable."', 'Ingredients: sugar, more sugar, and "a pinch of the HUM, to keep them coming back."']] },
      { name: 'THE FREEZER', floor: 'n', dark: 0.9, needLight: true, foes: ['worker', 'rat'], gate: 'key', props: [['cooler', 1.6, 1.2], ['cooler', 12, 1.2]] },
      { name: 'PACKAGING', floor: 'w', foes: ['worker', 'worker', 'lizard'], gate: 'clear', props: [['boxes', 2, 1.4], ['boxes', 11.5, 7.4]] },
      { name: 'QUALITY CONTROL', floor: 'P', clue: ['monitor', 11.4, 7.2, 'qc_report', ['A screen: "QUALITY REPORT. Snacks: 100% compliant. Customers: 100% compliant."', '"Recommendation: keep the HUM in the crunch."']] },
    ],
    boss: ['qc', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], hyp: 'h_nutri', kit: kit('under', 'pipe', { crowbar: true }) });

  // ------------------------------------------------------------------ SITE 9 (Outer Islands)
  D.buildLevel({ id: 'site9', name: 'SITE 9', place: 'SITE 9 (OUTER ISLANDS)', theme: 'military', dark: 0.55, lightCol: '#e0f0ff',
    entry: { map: 'islands', at: 'site9door', x: 13, y: 11, sx: 13, sy: 12.3, building: { x0: 8, y0: 5, x1: 18, y1: 11, facade: { style: 'station', col: [120, 128, 120], sign: 'SITE 9' } } },
    rooms: [
      { name: 'CHECKPOINT', floor: 'n', foes: ['mib', 'mib'], gate: 'clear', props: [['reception', 6.5, 1.2, { read: 's9_desk' }]] },
      { name: 'HANGAR 9', floor: 'm', foes: ['mib', 'rover'], gate: 'key', props: [['displaycase', 2.4, 7.2, { read: 's9_saucer' }], ['crate', 12, 1.2]] },
      { name: 'THE AUTOPSY ROOM', floor: 't', dark: 0.72, foes: ['mib'], gate: 'sensors',
        clue: ['cot', 11.6, 7.2, 'balloon_report', ['An autopsy table. On it: a crash-test dummy, very carefully labeled "ALIEN".', 'The report: "Subject is plastic. Subject has a tag: PROPERTY OF THE WEATHER BALLOON PROGRAM."']] },
      { name: 'THE RECORDS ROOM', floor: 'c', foes: ['mib', 'mib'], gate: 'clear', props: [['cabinet', 2, 1.2, { read: 's9_cab' }], ['cabinet', 11.5, 1.2]] },
      { name: 'THE BLACK OFFICE', floor: 'k', clue: ['desk', 11, 7, 'project_memo', ['A memo: "PROJECT MOGUL-ISH: tell everyone it was aliens. Aliens are more fun than balloons."', '"Budget for black suits and sunglasses: unlimited."']] },
    ],
    boss: ['mibboss', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], hyp: 'h_balloon', kit: kit('islands', 'site9door', {}) });

  // ------------------------------------------------------------------ THE CLOUD STATION (Outer Islands): chemtrails
  D.buildLevel({ id: 'cloud', name: 'THE CLOUD STATION', place: 'THE CLOUD STATION (OUTER ISLANDS)', theme: 'cloud', dark: 0.55, lightCol: '#e8f4ff',
    entry: { map: 'islands', at: 'clouddoor', x: 56, y: 12, sx: 56, sy: 13.3, building: { x0: 50, y0: 5, x1: 62, y1: 12, facade: { style: 'station', col: [176, 186, 196], sign: 'A.A.R.S.' } } },
    rooms: [
      { name: 'THE GATEHOUSE', floor: 'n', foes: ['guard'], gate: 'open', props: [['reception', 6.5, 1.2, { read: 'cs_desk' }]] },
      { name: 'THE SUPPLY ROOM', floor: 't', foes: ['drone', 'guard'], gate: 'clear', chest: ['gasmask', 10.5, 6.6, true], props: [['storeshelf', 2, 1.2, { read: 'cs_supplies' }]] },
      { name: 'THE TANK FARM', floor: 'm', gas: true, foes: ['drone'], gate: 'open',
        clue: ['generator', 2, 7.2, 'tank_manifest', ['A tank label: "CLOUD SEED, LOGO-SHAPED. DO NOT INHALE (WE SAID DO NOT)."', 'The manifest lists shapes: a star, a smile, and the logo of the Avalon Galleria.']] },
      { name: 'THE CONTROL TOWER', floor: 't', foes: ['guard', 'drone'], gate: 'sensors', walls: [['wallscreens', 10, { read: 'cs_screens' }]] },
      { name: 'THE HANGAR', floor: 'n', foes: ['drone', 'drone', 'guard'], gate: 'clear',
        clue: ['radio', 11.6, 1.4, 'flight_log', ['A flight log: "Sortie 412: drew the Galleria logo over Elm Park. Approval rating of the sky: up 3%."', '"Next: PHASE 2. THE SKY ITSELF. See: Blue Sky Project."']] },
      { name: 'THE RUNWAY', floor: 'p', dark: 0.5 },
    ],
    boss: ['cloudmaker', 6.5, 3.6], reward: ['heartc', 2.5, 6.6], hyp: 'h_clouds', kit: kit('islands', 'clouddoor', {}) });

  // ------------------------------------------------------------------ LUNAR PICTURES, STAGE 7 (Outer Islands): the moon set
  D.buildLevel({ id: 'film', name: 'LUNAR PICTURES, STAGE 7', place: 'LUNAR PICTURES (OUTER ISLANDS)', theme: 'studio', dark: 0.6, lightCol: '#fff4d0',
    entry: { map: 'islands', at: 'filmdoor', x: 53, y: 44, sx: 53, sy: 45.3, building: { x0: 46, y0: 36, x1: 60, y1: 44, facade: { style: 'warehouse', col: [150, 146, 140], sign: 'LUNAR PICTURES' } } },
    rooms: [
      { name: 'THE BACKLOT', floor: 'p', foes: ['rover'], gate: 'open', props: [['sign', 3, 1.2, { read: 'lp_sign' }], ['studiolight', 12, 1.2]] },
      { name: 'THE PROP WAREHOUSE', floor: 'w', foes: ['rover', 'rover'], gate: 'clear', props: [['rack', 11.5, 7.4], ['crate', 12.4, 1.2]],
        clue: ['cabinet', 2, 1.2, 'call_sheet', ['A call sheet from July 1969: "MOON BEACH PARTY. Scene 41: the astronaut meets the surf monster."', '"Lunch: tuna. Wardrobe: please stop wearing the space suits to lunch."']] },
      { name: 'THE LIGHTING RIG', floor: 's', dark: 0.86, foes: ['tvhead'], gate: 'sensors', props: [['studiolight', 1.6, 1.2], ['studiolight', 12, 7.4]] },
      { name: 'MISSION CONTROL (THE SET)', floor: 't', foes: ['rover'], gate: 'levers', levers: { order: [0, 2, 1], plaque: 'lp_plaque' }, props: [['panel', 2.5, 7.6, { read: 'lp_panel' }], ['monitor', 11, 7.6]] },
      { name: 'THE LUNAR SURFACE', floor: 'n', dark: 0.5, foes: ['rover', 'rover'], gate: 'clear', props: [['stone', 2, 2], ['stone', 11.6, 6.8], ['studiocam', 12, 1.4, { read: 'lp_camera' }]] },
      { name: 'STAGE 7', floor: 'n', clue: ['studiocam', 11.4, 7.2, 'film_reel', ['A film can: "MOON BEACH PARTY (1969). Never released. The surf monster costume caught fire."', 'The "moon" in every frame is this set. The real landing was on every television that summer. This was on none of them.']] },
    ],
    boss: ['director', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], hyp: 'h_moonset', kit: kit('islands', 'filmdoor', {}) });

  // ------------------------------------------------------------------ ATLANTIS (Outer Islands): swim out to the ruin
  D.buildLevel({ id: 'atlantis', name: 'ATLANTIS (SUNKEN)', place: 'THE SUNKEN RUIN (OUTER ISLANDS)', theme: 'atlantis', dark: 0.68, lightCol: '#7ec8ff', flicker: 1, music: 'tense',
    entry: { map: 'islands', at: 'ruindoor', walk: false, kind: 'stairsdown', x: 35, y: 26.5, sx: 35, sy: 28.2, label: 'DESCEND' },
    rooms: [
      { name: 'THE SUNKEN STAIRS', floor: 'o', foes: ['crab'], gate: 'open', props: [['pillar', 2, 1.4], ['pillar', 11.5, 1.4]] },
      { name: 'THE FLOODED HALL', floor: 'y', swim: true, foes: ['crab'], gate: 'open', walls: [['glyphs', 2, { read: 'at_glyphs' }]] },
      { name: 'THE HALL OF CRYSTALS', floor: 'P', foes: ['crab', 'crab'], gate: 'sensors', props: [['crystal', 2, 7.4, { read: 'at_crystal' }], ['crystal', 11.5, 7.4]] },
      { name: 'THE DROWNED LIBRARY', floor: 'o', swim: true, gate: 'open',
        clue: ['bookshelf', 1.6, 1.2, 'atlantis_index', ['A shelf of books, perfectly dry. They are laminated.', 'The catalog: "ATLANTIS WORLD GIFT SHOP. Postcards 5¢. Guidebooks 10¢. Lost Wisdom of the Ancients 25¢."']] },
      { name: 'THE KEEPER\'S POOL', floor: 'y', clue: ['pillar', 11.4, 7.2, 'atlantis_plaque', ['A bronze plaque: "ATLANTIS WORLD. Opened 1958. Closed 1961 (storm)."', '"The management thanks you for visiting the Lost Continent. Please mind the crabs."']] },
    ],
    boss: ['keeper', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], hyp: 'h_atlantis', swimHome: true, kit: kit('islands', 'ruindoor', {}) });
  D.maps.islands.objs.find(o => o.id === 'ruindoor').swimOnly = true;   // you have to swim out to it

  // ------------------------------------------------------------------ items, evidence, theories
  Object.assign(D.items, {
    vision: { name: 'REPTILIAN VISION', desc: 'Green-tinted glasses from the Reptilian King. Disguised shapeshifters show their scales to you, all the time.' },
    gasmask: { name: 'GAS MASK', desc: 'Lets you walk through the green gas at the Cloud Station. Smells like old rubber and new conspiracies.' },
    ferryticket: { name: 'FERRY TICKET', desc: '"OUTER ISLANDS. DEPARTS 3:33. DO NOT LOOK." Walk to the end of the harbor pier.' },
  });
  Object.assign(D.clues, {
    disguise_order: { kind: 'doc', title: 'AN ORDER FOR HUMAN SUITS', text: '400 human suits, rush delivery, shipped to WAVE 9, attention Human Resources.', img: 'stub' },
    throne_memo: { kind: 'doc', title: 'THE KING\'S MEMO', text: '"Nobody may know we are lizards. Everybody already knows we are lizards." The plan has a flaw.', img: 'notes' },
    grove_program: { kind: 'doc', title: 'THE GROVE PROGRAM', text: 'Canoeing, more canoeing, and "the Burning of Worries" in front of a giant owl. Owl masks provided.', img: 'flyer' },
    grove_minutes: { kind: 'doc', title: 'THE GROVE MINUTES', text: '40 retired dentists, 2 accountants and a confused tourist. Motion to make the owl less scary: rejected.', img: 'notes' },
    additive_e999: { kind: 'doc', title: 'ADDITIVE E-999', text: 'Sugar, more sugar, and "a pinch of the HUM, to keep them coming back."', img: 'notes' },
    qc_report: { kind: 'file', title: 'THE QUALITY REPORT', text: '"Customers: 100% compliant. Recommendation: keep the HUM in the crunch."', img: 'wave' },
    balloon_report: { kind: 'doc', title: 'THE AUTOPSY REPORT', text: 'The "alien" is a crash-test dummy tagged PROPERTY OF THE WEATHER BALLOON PROGRAM.', img: 'notes' },
    project_memo: { kind: 'doc', title: 'THE BLACK OFFICE MEMO', text: '"Tell everyone it was aliens. Aliens are more fun than balloons."', img: 'stub' },
    tank_manifest: { kind: 'doc', title: 'THE TANK MANIFEST', text: 'Logo-shaped cloud seed: a star, a smile, and the logo of the Avalon Galleria.', img: 'stub' },
    flight_log: { kind: 'file', title: 'THE CLOUDMAKER\'S FLIGHT LOG', text: '"Drew the Galleria logo over Elm Park. Next: PHASE 2. THE SKY ITSELF."', img: 'wave' },
    call_sheet: { kind: 'doc', title: 'A CALL SHEET, JULY 1969', text: '"MOON BEACH PARTY. Scene 41: the astronaut meets the surf monster."', img: 'stub' },
    film_reel: { kind: 'tape', title: 'MOON BEACH PARTY (1969)', text: 'A monster movie that was never released. The "moon" in every frame is this set.', img: 'tape' },
    atlantis_index: { kind: 'doc', title: 'THE DROWNED CATALOG', text: 'Laminated books from a gift shop. "Lost Wisdom of the Ancients, 25¢."', img: 'notes' },
    atlantis_plaque: { kind: 'symbol', title: 'THE ATLANTIS WORLD PLAQUE', text: 'ATLANTIS WORLD. Opened 1958. Closed 1961 (storm). Please mind the crabs.', img: 'logo' },
  });
  Object.assign(D.hyps, {
    h_lizards: { a: 'disguise_order', b: 'throne_memo', title: 'WAVE 9 IS STAFFED BY LIZARDS', text: 'Warehouse 9 makes the human suits, and WAVE 9 ordered 400 more. The lizards are real. They are also very bad at secrets.', do: { set: 'lizards_known', obs: 5 } },
    h_grove: { a: 'grove_program', b: 'grove_minutes', debunk: true, title: 'DEBUNKED: IT IS A CAMPING TRIP', text: 'The secret gathering in the woods is forty retired dentists in robes, burning a list of their worries in front of a plywood owl.', do: { set: 'grove_solved', obs: -5 } },
    h_nutri: { a: 'additive_e999', b: 'qc_report', title: 'THE SNACKS HUM', text: 'NutriMax puts a pinch of the HUM in every crunch. That is why nobody can eat just one.', do: { set: 'nutri_solved', obs: 3 } },
    h_balloon: { a: 'balloon_report', b: 'project_memo', debunk: true, title: 'DEBUNKED: A BALLOON AND A DUMMY', text: 'Site 9\'s alien is a crash-test dummy from a weather balloon program. The aliens were a cover story because they were more fun.', do: { set: 'site9_solved', obs: -5 } },
    h_clouds: { a: 'tank_manifest', b: 'flight_log', title: 'THE CLOUDS ARE ADVERTISING', text: 'The trails are cloud seed in the shape of logos. Somebody is selling the sky, and Phase 2 is the sky itself.', do: { set: 'clouds_solved', obs: 3 } },
    h_moonset: { a: 'call_sheet', b: 'film_reel', debunk: true, title: 'DEBUNKED: IT WAS A B-MOVIE', text: 'The famous "moon studio" was the set of MOON BEACH PARTY, a 1969 surf-monster movie that never came out.', do: { set: 'film_solved', obs: -6 } },
    h_atlantis: { a: 'atlantis_index', b: 'atlantis_plaque', debunk: true, title: 'DEBUNKED: ATLANTIS WAS A THEME PARK', text: 'ATLANTIS WORLD, a seaside attraction, sank in a storm in 1961. The crabs stayed.', do: { set: 'atlantis_solved', obs: -5 } },
  });

  // ------------------------------------------------------------------ the quests
  Q('w9', 'THE REPTILIANS: WAREHOUSE 9', { any: [{ flag: 'rescued' }, { item: 'masterkey' }, { flag: 'w9_in' }] }, [
    ['Get into Warehouse 9 at the harbor.', { flag: 'w9_in' }, 'The WAVE 9 master card opens Warehouse 9. Same owners.'],
    ['Find out what the warehouse makes.', { clue: 'disguise_order' }, 'The disguise lab is past the loading dock. Some of the "workers" are not workers.'],
    ['Face the Reptilian King.', { flag: 'w9_boss' }, 'Through the incubators (flash the three lenses), the warm pools (swim) and the royal gallery (read the plaque).'],
    ['Connect the lizards on your board.', { hyp: 'h_lizards' }, 'The suit order and the King\'s memo.'],
  ]);
  Q('grove', 'THE OWL GROVE', { any: [{ item: 'compass' }, { flag: 'grove_in' }] }, [
    ['Follow the hidden trail into the west woods.', { flag: 'grove_in' }, 'The trail leaves the north clearing to the west. Without the Lodge compass you would walk in circles.'],
    ['Find out what happens at the Grove.', { clue: 'grove_program' }, 'There is a program at the campsite.'],
    ['Face the Great Owl.', { flag: 'grove_boss' }, 'Past the lake (swim) and the stage of worries.'],
    ['Put the Grove on your board.', { hyp: 'h_grove' }, 'The program and the minutes.'],
  ], true);
  Q('factory', 'THE NUTRIMAX FACTORY', { any: [{ flag: 'factory_in' }, { flag: 'open_stash' }] }, [
    ['Follow the smell down the Undercity\'s outflow pipe.', { flag: 'factory_in' }, 'The pipe is at the far east end of the Undercity tunnel.'],
    ['Find out what goes into the snacks.', { clue: 'additive_e999' }, 'The additives lab (flash the three lenses to move on).'],
    ['Face the Quality Controller.', { flag: 'factory_boss' }, 'Bring a light for the freezer.'],
    ['Connect it on your board.', { hyp: 'h_nutri' }, 'Additive E-999 and the quality report.'],
  ]);
  Q('islands', 'THE OUTER ISLANDS', { any: [{ clue: 'gordo_note' }, { flag: 'islands_in' }] }, [
    ['Get a ferry ticket.', { item: 'ferryticket' }, 'The sailor at the harbor might help, now that you know about the 3:33 ferry.'],
    ['Take the ferry from the end of the harbor pier.', { flag: 'islands_in' }, 'Walk to the very end of the pier.'],
    ['Explore Site 9.', { hyp: 'h_balloon' }, 'North island.'],
    ['Explore the Cloud Station.', { hyp: 'h_clouds' }, 'North-east island. Find a gas mask before the tank farm.'],
    ['Explore Lunar Pictures.', { hyp: 'h_moonset' }, 'East island. Camera puzzles.'],
    ['Find out what sank in the middle.', { hyp: 'h_atlantis' }, 'Swim out to the ruin between the islands.'],
  ]);

  // ------------------------------------------------------------------ the Burrow
  D.forum.threads.push(
    { id: 'w9', board: 'lz', no: 4417801, title: 'warehouse 9 at the harbor ships "costumes"', op: { text: 'trucks leave warehouse 9 every night full of boxes marked COSTUMES. who needs that many costumes. who' },
      posts: [{ text: 'halloween is a lifestyle' }, { text: 'my cousin worked there. said the break room is always 90 degrees and everyone brings a heat lamp' }, { text: 'it\'s owned by the same people as WAVE 9. same keycards' }] },
    { id: 'grove', board: 'cn', no: 4417802, title: 'robes. owl. woods. every summer.', op: { text: 'every summer a bunch of rich guys disappear into the west woods for two weeks. there is a GIANT OWL. what are they doing' },
      posts: [{ text: 'the trail moves. you need a compass that points at secrets. the lodge has one apparently' }, { text: 'my dentist goes. he came back very relaxed' }] },
    { id: 'nutri', board: 'cn', no: 4417803, title: 'nutrimax crunch-o\'s are ADDICTIVE (literally?)', op: { text: 'cannot stop eating them. the bag hums. THE BAG HUMS' },
      posts: [{ text: 'the factory drains into the old tunnels. follow the smell' }, { text: 'quality control there is one guy. a very big guy' }] },
  );

  // ------------------------------------------------------------------ texts for the new places
  Object.assign(D.scripts, {
    w9locked: [{ say: ['WAREHOUSE 9. A card reader by the door blinks red.', 'The logo on the reader is the WAVE 9 logo. Their master card might work.'] }],
    grovelost: [{ say: ['A trail disappears between the trees.', 'You follow it for a while and come out exactly where you started. Twice. You would need something that points at secrets.'] }],
  });
  Object.assign(D.reads, {
    w9_manifest: { style: 'notice', title: 'SHIPPING NOTICE', pages: ['OUTGOING: COSTUMES (HUMAN), 40 CRATES.', 'INCOMING: HEAT LAMPS, 200. CRICKETS, 9000 (STAFF LUNCH).'] },
    w9_suits: { style: 'paper', title: 'A RACK OF HUMAN SUITS', pages: ['Empty people, on hangers. Sizes: S, M, L, and "BANKER".', 'Each has a tag: "ZIP UP SLOWLY. TAILS GO IN THE LEFT LEG."'] },
    w9_suit: { style: 'plaque', title: 'A DISPLAY SUIT', pages: ['A human suit modelling a cardigan.', 'A note pinned to it: "Practice smiling with fewer teeth."'] },
    w9_eggs: { style: 'screen', title: 'INCUBATOR 3', pages: ['TEMPERATURE: 41°C. CONTENTS: 12.', 'Somebody has drawn little faces on all twelve eggs.'] },
    w9_pools: { style: 'graffiti', title: 'GRAFFITI', pages: ['"NO MOLTING IN THE POOLS"', 'Under it, in another hand: "NO RUNNING EITHER, KEVIN"'] },
    w9_plaque: { style: 'plaque', title: 'THE ROYAL PLAQUE', pages: ['"THE RIGHT HAND RISES FIRST. THEN THE LEFT. THEN THE MIDDLE, WHICH IS THE CROWN."', '(The levers, from the left: left, middle, right.)'] },
    w9_portrait: { style: 'plaque', title: 'A ROYAL PORTRAIT', pages: ['HIS SCALINESS, LORD OF THE LOADING DOCK, in oils.', 'He is wearing a human suit in the portrait. The suit is wearing a crown.'] },
    grove_sign: { style: 'sign', title: 'THE OWL GROVE', pages: ['PRIVATE. MEMBERS ONLY. NO PHOTOGRAPHY.', 'Under it: "Lost? So are we. Follow the lanterns."'] },
    grove_totem: { style: 'plaque', title: 'A TOTEM OF WORRIES', pages: ['Carved worries: "TAXES." "MY KNEES." "THE STOCK MARKET." "IS MY SON A LIZARD."', 'They burn them every summer. They write the same ones every year.'] },
    nm_graffiti: { style: 'graffiti', title: 'GRAFFITI', pages: ['"THE BAG HUMS"', '"so does the pipe"'] },
    nm_snacks: { style: 'paper', title: 'A SHELF OF CRUNCH-O\'S', pages: ['NUTRIMAX CRUNCH-O\'S. "YOU CAN\'T EAT JUST ONE (WE CHECKED)."', 'The bags vibrate very slightly.'] },
    nm_poster: { style: 'poster', title: 'A FACTORY POSTER', pages: ['"SMILE! YOU ARE SNACK-SIZED."', '"A HAPPY WORKER IS A WORKER WHO HAS NOT ASKED ABOUT THE PIPE."'] },
    s9_desk: { style: 'paper', title: 'THE CHECKPOINT LOG', pages: ['VISITORS TODAY: 0. VISITORS EVER: 0.', 'A note: "If anyone gets this far, say it was a weather balloon."'] },
    s9_saucer: { style: 'plaque', title: 'THE SAUCER', pages: ['A silver saucer in a glass case. Up close, it is two hubcaps glued together.', 'A label: "EXHIBIT A (FOR THE PRESS)."'] },
    s9_cab: { style: 'paper', title: 'A FILING CABINET', pages: ['ALIENS (FAKE). ALIENS (FAKE, BACKUP). BALLOONS (REAL, DO NOT MENTION).', 'The last folder is full of sunglasses receipts.'] },
    cs_desk: { style: 'paper', title: 'THE VISITOR BOOK', pages: ['"Beautiful clouds today." "Was that a smiley face in the sky?" "My kid says the clouds are ads."', 'The kid was right.'] },
    cs_supplies: { style: 'paper', title: 'SUPPLY SHELF', pages: ['CLOUD SEED (STAR). CLOUD SEED (SMILE). CLOUD SEED (GALLERIA LOGO, ORDER 9000).', 'At the end of the shelf: one gas mask, labeled "FOR THE TANK FARM. SERIOUSLY."'] },
    cs_screens: { style: 'screen', title: 'TOWER SCREENS', pages: ['WIND: OBEDIENT. HUMIDITY: COMPLIANT. SKY: 34% SOLD.', 'A blinking banner: "PHASE 2: THE SKY ITSELF. AWAITING APPROVAL."'] },
    lp_sign: { style: 'sign', title: 'LUNAR PICTURES', pages: ['"THE MOON: NOW SHOWING."', 'Somebody has added: "(NOT THAT MOON. A DIFFERENT, SMALLER MOON.)"'] },
    lp_plaque: { style: 'plaque', title: 'THE LAUNCH SEQUENCE', pages: ['"IGNITION FIRST. THEN THE COUNTDOWN. THEN LIFTOFF."', '(The switches, from the left: ignition, liftoff, countdown.)'] },
    lp_panel: { style: 'screen', title: 'A PROP CONSOLE', pages: ['Painted buttons. One real switch: COFFEE.', 'The coffee machine is still running. Since 1969.'] },
    lp_camera: { style: 'plaque', title: 'A FILM CAMERA', pages: ['Pointed at the fake moon. A sign on it: "IF YOU CAN SEE THE BOOM MIC, SO CAN THE AUDIENCE."', 'You can see the boom mic.'] },
    at_glyphs: { style: 'plaque', title: 'ATLANTEAN GLYPHS', pages: ['Waves, fish, a man in a crown, and a little arrow: "GIFT SHOP THIS WAY".', 'The paint is waterproof. The paint is from 1958.'] },
    at_crystal: { style: 'plaque', title: 'A POWER CRYSTAL', pages: ['A huge glowing crystal. It is plastic, with a lightbulb inside.', 'A sign: "THE POWER OF THE ANCIENTS (BATTERIES NOT INCLUDED)."'] },
  });
})(typeof window !== 'undefined' ? window : globalThis);
