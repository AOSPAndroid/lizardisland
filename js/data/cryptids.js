// ============================================================================
// THE RABBIT HOLE: CRYPTIDS AND THE PARANORMAL, part two, and three quiet places just for the story.
//   THE BARN                  Quiet Acres' barn, bigger inside; the Visitors borrow cows (ask the farmer first)
//   THE ICE CAVES             under Mount Grumble's survey hut; the Neighbour lives here, and he is lovely
//   THE AVALON TRIANGLE       out past the Outer Islands, where lost things go (the weather remote lifts the fog)
//   THE DEAD LETTER OFFICE    Midtown's old post office, haunted by the mail it never delivered
//   THE NUMBERS SHACK         (no fights) Station Nine, in the marsh, reading numbers to nobody
//   THE OBSERVATORY           (no fights) the top of Mount Grumble, where the stars move on Thursdays
//   THE LAKE HOUSE            (no fights) Lottie's house, full of blurry photos of Lottie
// Not every strange thing is an enemy. Every name here is made up.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, CY = D.country;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const kit = (map, at, items, flags, more) => ({ map, at, st: Object.assign({ items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 14, weapon: 'bat' }, more || {}) });
  const BIG = [26, 15], CALM = [22, 13];

  // ------------------------------------------------------------------ THE BARN (Quiet Acres)
  D.buildLevel({ id: 'barn', name: 'THE BARN', place: 'THE BARN (QUIET ACRES)', theme: 'barn', dark: 0.6, lightCol: '#c8ffd0', flicker: 1, wallH: 12, room: BIG, music: 'tense',
    scatter: [['haybale', 2]],
    entry: { map: 'country', at: 'barndoor', x: CY.ranch.x, y: CY.ranch.y, sx: CY.ranch.x + 0.5, sy: CY.ranch.y + 1.6, needs: { flag: 'met_farmer' }, deny: 'barndeny', paint: [['D', CY.ranch.x, CY.ranch.y, CY.ranch.x, CY.ranch.y]] },
    rooms: [
      { name: 'THE STALLS', floor: 'w', foes: ['orb', 'orb'], gate: 'open',
        props: [['cow', 5, 2.6, { read: 'bn_cow' }], ['cow', 20, 2.6, { read: 'bn_cow2' }], ['haybale', 5, 12.4], ['haybale', 8, 12.4]], walls: [['notice', 12, { read: 'bn_notice' }]] },
      { name: 'THE HAYLOFT', floor: 'w', foes: ['grey', 'grey', 'grey', 'orb'], gate: 'clear',
        props: [['haybale', 5, 2.6], ['haybale', 8, 2.6, { read: 'bn_hay' }], ['haybale', 18, 2.6], ['haybale', 21, 12.4]] },
      { name: 'THE MILKING ROOM (TOO CLEAN)', floor: 't', foes: ['grey', 'grey', 'orb', 'orb'], gate: 'sensors',
        props: [['monitor', 6, 12.2, { read: 'bn_milk' }], ['cabinet', 19, 12.2, { read: 'bn_probe' }]] },
      { name: 'THE CORN MAZE (INDOORS)', floor: 'C', paint: [[',', 6, 4, 19, 4], [',', 6, 10, 19, 10]], foes: ['grey', 'grey', 'grey'], gate: 'key',
        props: [['cropsign', 3, 2.4, { read: 'bn_maze' }], ['hedge', 7, 2.6], ['hedge', 18, 2.6], ['hedge', 7, 12.4]],
        clue: ['papers', 20, 12.4, 'ranch_ledger', ['A ledger in tidy dots-and-lines, with a translation pencilled in. "COW 14: borrowed Tuesday, returned Thursday. Very informative. COW 22: borrowed, returned, slightly taller."', '"The farmer is to be thanked every time. Leave a gift. He likes moon rocks."']] },
      { name: 'THE BEAM ROOM', floor: 'm', foes: ['grey', 'grey', 'grey', 'grey'], gate: 'clear', chest: ['heartp', 23.6, 12.6, false],
        props: [['floatcow', 6, 4, { read: 'bn_beam' }], ['floatcow', 19, 4], ['floatcow', 12.5, 11.4]] },
      { name: 'THE DRIVEWAY', floor: 'C', props: [['cow', 6, 2.6], ['tractor', 19, 2.6, { read: 'bn_tractor' }]],
        clue: ['papers', 20, 12.4, 'thank_you_note', ['A thank-you note pinned to a fence post, in dots-and-lines with a translation: "Dear Farmer. Thank you for the cows. We are going home now, the usual way: out past the islands, where the fog is."', '"See you next Thursday. P.S. Please tell the city we are a weather balloon. They like that."']] },
    ],
    boss: ['herdsman', 12.5, 5.2], reward: ['heartc', 4, 11], hyp: 'h_barn', kit: kit('country', 'barndoor', {}, { met_farmer: true, country_in: true }) });

  // ------------------------------------------------------------------ THE ICE CAVES (Mount Grumble, behind the survey hut on the third tier)
  D.buildLevel({ id: 'icecaves', name: 'THE ICE CAVES', place: 'THE ICE CAVES (MOUNT GRUMBLE)', theme: 'ice', dark: 0.5, lightCol: '#d8f4ff', wallH: 12, room: BIG,
    scatter: [['icecol', 2], ['snowpile', 1]],
    entry: { map: 'country', at: 'hutdoor', x: CY.icecaves.x, y: CY.icecaves.y, sx: CY.icecaves.x + 0.5, sy: CY.icecaves.y + 1.6,
      building: Object.assign({ facade: { style: 'cabin', col: [150, 110, 80], sign: 'SURVEY HUT' } }, CY.icecaves.b) },
    rooms: [
      { name: 'THE SURVEY HUT', floor: 'w', gate: 'open', npc: ['neighbour', 'yeti', 12.5, 3.4],
        props: [['cot', 5, 2.6, { read: 'ic_cot' }], ['radio', 20, 2.4, { read: 'ic_radio' }], ['campfire', 6, 12.2], ['table2', 19, 12.2, { read: 'ic_mugs' }]], walls: [['mapboard2', 8, { read: 'ic_map' }]] },
      { name: 'THE ICE GALLERY', floor: 'I', foes: ['frostdrone', 'frostdrone', 'frostdrone'], gate: 'clear',
        props: [['icecol', 6, 2.6, { read: 'ic_ice' }], ['icecol', 19, 2.6], ['icecol', 6, 12.2], ['icecol', 19, 12.2]] },
      { name: 'THE OLD CAMP', floor: 'I', foes: ['snowcrew', 'snowcrew', 'snowcrew'], gate: 'key',
        props: [['tent', 5, 2.8, { read: 'ic_tent' }], ['tent', 20, 2.8], ['campfire', 12.5, 12.2, { read: 'ic_fire' }]],
        clue: ['papers', 21, 12.4, 'snow_permit', ['A permit nailed to a tent pole. "WEATHER ADJUSTMENTS. PERMIT: SNOW, MOUNT GRUMBLE, PERMANENT. RATE: 40 TONS A WEEK."', '"Delivered by: the Snow Machine (below). Signed for by: THE NEIGHBOUR (paw print). Reason: \'mountains are supposed to have snow, people expect it\'."']] },
      { name: 'THE ECHO CHAMBER', floor: 'I', foes: ['frostdrone', 'frostdrone', 'snowcrew'], gate: 'sensors',
        props: [['icecol', 6, 12.2, { read: 'ic_echo' }], ['icecol', 19, 12.2]] },
      { name: 'THE SNOWMAKERS\' TUNNEL', floor: 'n', foes: ['snowcrew', 'snowcrew', 'snowcrew', 'frostdrone', 'frostdrone'], gate: 'clear', chest: ['heartp', 23.6, 12.6, false],
        props: [['pipeend', 5, 2.4, { read: 'ic_pipe' }], ['generator', 19, 2.4], ['snowpile', 6, 12.2]] },
      { name: 'THE SNOW ENGINE', floor: 'I', props: [['snowpile', 6, 2.6], ['generator', 19, 2.4, { read: 'ic_engine' }]],
        clue: ['papers', 20, 12.4, 'snow_invoice', ['An invoice frozen to the wall. "TO: THE WEATHER TOWER. FOR: one mountain\'s worth of snow, as forecast. NOTE: the forecast said snow, so we made snow, so the forecast was right."', '"PAYMENT: approved by Avalon Holdings, Weather Adjustments. BUDGET CODE: HUM-1983."']] },
    ],
    boss: ['snowmachine', 12.5, 5.2], reward: ['heartc', 4, 11], hyp: 'h_snow', kit: kit('country', 'hutdoor', {}, { country_in: true }) });

  // ------------------------------------------------------------------ THE AVALON TRIANGLE (Margo's rowboat, off the Outer Islands pier)
  D.buildLevel({ id: 'triangle', name: 'THE AVALON TRIANGLE', place: 'THE AVALON TRIANGLE (OUT AT SEA)', theme: 'sea', dark: 0.62, lightCol: '#c8f0ff', flicker: 1, wallH: 11, room: BIG, music: 'tense',
    scatter: [['lifebuoy', 1], ['barrel', 1]],
    entry: { map: 'islands', at: 'rowboat', walk: false, kind: 'rowboat', label: 'ROW OUT', x: 5, y: 48, sx: 6.4, sy: 48.5, sdir: 'right', needs: { item: 'weatherremote' }, deny: 'triangledeny',
      objs: [P('rowboat', 2.4, 48.2, { read: 'tr_boat' })] },
    rooms: [
      { name: 'THE FOG LINE', floor: 'y', foes: ['fogwisp', 'fogwisp', 'crab', 'crab'], gate: 'clear',
        props: [['wreck', 6, 2.8, { read: 'tr_wreck' }], ['lifebuoy', 20, 2.6, { read: 'tr_buoy' }], ['barrel', 5, 12.4]], walls: [['notice', 12, { read: 'tr_sign' }]] },
      { name: 'THE SHIP GRAVEYARD', floor: 'b', swim: true, gate: 'open',
        props: [['wreck', 4.6, 2.8, { read: 'tr_wreck2' }], ['wreck', 21, 12]] },
      { name: 'THE LOST AND FOUND', floor: 'y', foes: ['fogwisp', 'fogwisp', 'crab', 'crab'], gate: 'key',
        props: [['lostpile', 6, 2.8, { read: 'tr_lost' }], ['lostpile', 19, 2.8, { read: 'tr_lost2' }], ['lostpile', 6, 12.2, { read: 'tr_lost3' }]],
        clue: ['papers', 20, 12.4, 'lost_found', ['A ledger on a desk in the middle of the sea. "THE TRIANGLE: LOST AND FOUND." Every entry is tagged THURSDAY: ships, planes, socks, a whole ferry route.', '"Items held until claimed. Claims accepted on Thursdays. Nobody has ever come on a Thursday, because on Thursdays the fog is on."']] },
      { name: 'THE CALM EYE', floor: 'b', foes: ['sailorghost', 'sailorghost', 'fogwisp', 'fogwisp'], gate: 'sensors',
        props: [['lifebuoy', 6, 12.2, { read: 'tr_eye' }], ['barrel', 19, 12.2]] },
      { name: 'THE WHIRL', floor: 'y', swim: true, gate: 'open', chest: ['heartp', 23.6, 12.6, false],
        props: [['lifebuoy', 3, 2.6], ['barrel', 21.6, 2.4, { read: 'tr_bottle' }]] },
      { name: 'THE MAELSTROM', floor: 'b', props: [['wreck', 6, 2.8], ['lostpile', 19, 2.8, { read: 'tr_heap' }]],
        clue: ['papers', 20, 12.4, 'thursday_tag', ['A luggage tag the size of a door, tied to the eye of the whirlpool. "PROPERTY OF THURSDAY. IF FOUND, RETURN TO THE EDGE."', 'On the back, an address: "THE WALL, PAST THE SEA, DOOR 1". The Visitors\' cows have been through here. So has Margo\'s old route.']] },
    ],
    boss: ['maelstrom', 12.5, 5.2], reward: ['heartc', 4, 11], hyp: 'h_triangle', kit: kit('islands', 'rowboat', { weatherremote: true, ferryticket: true }, { islands_in: true }) });

  // ------------------------------------------------------------------ THE DEAD LETTER OFFICE (Midtown, Harbor Ave)
  D.buildLevel({ id: 'deadletter', name: 'THE DEAD LETTER OFFICE', place: 'THE GENERAL POST OFFICE (MIDTOWN)', theme: 'post', dark: 0.66, lightCol: '#ffe8b0', flicker: 1, wallH: 12, room: BIG, music: 'tense',
    scatter: [['letterpile', 2], ['mailbox', 1]],
    entry: { map: 'avalon', at: 'postdoor', x: 246, y: 44, sx: 246.5, sy: 45.4,
      building: { x0: 240, y0: 34, x1: 252, y1: 44, facade: { style: 'hall', col: [158, 146, 120], sign: 'GENERAL POST OFFICE', neon: '#ffd23f' } }, paint: [['ht', 28, 240, 34, 252, 44], ['noroof', 240, 34, 252, 44], ['p', 240, 29, 252, 33]] },
    rooms: [
      { name: 'THE COUNTER', floor: 'w', gate: 'open', npc: ['postmistress', 'mailman', 12.5, 3.2],
        props: [['counter', 6, 2.4, { read: 'dl_counter' }], ['sorting', 20, 2.4, { read: 'dl_pigeonholes' }], ['letterpile', 5, 12.4, { read: 'dl_pile' }], ['bench', 20, 12.6]], walls: [['clock', 10, { read: 'dl_clock' }], ['poster', 16, { read: 'dl_poster' }]] },
      { name: 'THE SORTING HALL', floor: 'w', foes: ['letter', 'letter', 'letter', 'letter', 'postghost', 'postghost'], gate: 'clear',
        props: [['sorting', 5, 2.4, { read: 'dl_sort' }], ['sorting', 9, 2.4], ['sorting', 17, 2.4], ['sorting', 21, 2.4]] },
      { name: 'RETURNED MAIL', floor: 'c', foes: ['postghost', 'postghost', 'letter', 'letter', 'letter'], gate: 'sensors',
        props: [['letterpile', 6, 12.2, { read: 'dl_returned' }], ['letterpile', 19, 12.2, { read: 'dl_returned2' }]] },
      { name: 'THE MISSING PERSONS SHELF', floor: 'w', foes: ['postghost', 'postghost', 'postghost'], gate: 'key', chest: ['invite', 23.6, 12.6, false],
        props: [['bookshelf', 5, 2.2, { read: 'dl_shelf' }], ['bookshelf', 8, 2.2], ['bookshelf', 18, 2.2, { read: 'dl_shelf2' }], ['bookshelf', 21, 2.2]],
        clue: ['letterpile', 20, 12.2, 'dead_letters', ['A shelf of letters to people on the city\'s MISSING posters. Every one is stamped "FORWARD TO: LITTLE AVALON (BACK COUNTRY)". None were forwarded.', 'Among them, a cream envelope with a gold edge: "TO THE OCCUPANT - GLASSMOOR - 1983". It has been here the whole time.']] },
      { name: 'PARCELS (UNCLAIMED)', floor: 'c', foes: ['postghost', 'postghost', 'postghost', 'letter', 'letter'], gate: 'clear', chest: ['heartp', 2.4, 12.6, false],
        props: [['boxes', 5, 2.4, { read: 'dl_parcels' }], ['boxes', 8, 2.4], ['crate', 18, 2.4], ['crate', 21, 2.4]] },
      { name: 'THE INCINERATOR THAT NEVER BURNS', floor: 'n', props: [['oven', 6, 2.4, { read: 'dl_incinerator' }], ['letterpile', 19, 2.6]],
        clue: ['papers', 20, 12.4, 'postmark_1983', ['A franking machine stuck on one date, the day the HUM came on in 1983. Every letter posted since then has that postmark.', 'A sign: "BY ORDER OF THE BOARD: LETTERS LEAVING THE CITY TO BE HELD. PEOPLE WHO LEAVE ARE TO BE MISSED, NOT FOUND."']] },
    ],
    boss: ['returnsender', 12.5, 5.2], reward: ['heartc', 4, 11], hyp: 'h_letters', kit: kit('avalon', 'postdoor', {}, {}) });

  // ------------------------------------------------------------------ THE NUMBERS SHACK (no fights; the marsh)
  D.buildLevel({ id: 'numbers', name: 'THE NUMBERS SHACK', place: 'STATION NINE (THE MARSH)', theme: 'cabin', peaceful: true, dark: 0.6, lightCol: '#c8ffc0', flicker: 1, wallH: 10, room: CALM, music: 'tense',
    entry: { map: 'country', at: 'shackdoor', x: CY.numbers.x, y: CY.numbers.y, sx: CY.numbers.x + 0.5, sy: CY.numbers.y + 1.6,
      building: Object.assign({ facade: { style: 'cabin', col: [110, 100, 80], sign: 'STATION NINE' } }, CY.numbers.b) },
    rooms: [
      { name: 'THE BROADCAST DESK', floor: 'w', gate: 'open', npc: ['numbers_voice', 'operator', 10.5, 3.6],
        props: [['radio', 5, 2.4, { read: 'nm_radio' }], ['desk2', 15, 2.6, { read: 'nm_desk' }], ['lamp', 3, 10.6], ['couch', 16, 10.4, { read: 'nm_couch' }]], walls: [['calendar', 8, { read: 'nm_calendar' }], ['clock', 14, { read: 'nm_clock' }]] },
      { name: 'THE RECORD ROOM', floor: 'w', gate: 'open',
        props: [['tapeshelf', 4, 2.2, { read: 'nm_tapes' }], ['tapeshelf', 7, 2.2], ['tapeshelf', 15, 2.2], ['tapereel', 17, 10.4, { read: 'nm_reel' }]],
        clue: ['papers', 4.6, 10.4, 'numbers', ['A notebook of numbers, with the key written in the back. "3 3 3 - 1 - 9 8 3 = THE HUM, ON AT 3:33, SINCE 1983." Every night\'s numbers are the HUM\'s timetable, read out so every relay keeps time.', 'Some nights the numbers are different. Those nights, the key says: "COORDINATES."']] },
      { name: 'THE CODEBOOK ROOM', floor: 'w', gate: 'open',
        props: [['bookshelf', 4, 2.2, { read: 'nm_codes' }], ['bookshelf', 16, 2.2], ['globe', 16, 10.4, { read: 'nm_globe' }]],
        clue: ['papers', 5, 10.4, 'triangle_coords', ['The Thursday numbers, decoded: a point at sea, past the Outer Islands, inside a triangle of buoys. "THE TRIANGLE. FOG ON THURSDAYS. CLEAR IT AND ROW."', 'Margo, on the islands pier, has a rowboat. She will not row into fog. Nobody sane would. Somebody would need to switch the fog off.']] },
      { name: 'THE MAST ROOM', floor: 'n', gate: 'open', props: [['generator', 4, 2.4, { read: 'nm_mast' }], ['radio', 16, 10.4]] },
    ],
    hyp: 'h_numbers', relayAt: [18.6, 1.6], kit: kit('country', 'shackdoor', {}, { country_in: true }) });

  // ------------------------------------------------------------------ THE OBSERVATORY (no fights; the summit of Mount Grumble)
  D.buildLevel({ id: 'observatory', name: 'THE OBSERVATORY', place: 'THE OBSERVATORY (MOUNT GRUMBLE)', theme: 'sky', peaceful: true, dark: 0.7, lightCol: '#c8d8ff', wallH: 12, room: CALM, music: 'library',
    entry: { map: 'country', at: 'obsdoor', x: CY.observatory.x, y: CY.observatory.y, sx: CY.observatory.x + 0.5, sy: CY.observatory.y + 1.6,
      building: Object.assign({ facade: { style: 'station', col: [206, 212, 222], sign: 'OBSERVATORY' } }, CY.observatory.b), paint: [['ht', 18, CY.observatory.b.x0, CY.observatory.b.y0, CY.observatory.b.x1, CY.observatory.b.y1]] },
    rooms: [
      { name: 'THE DOME', floor: 'P', gate: 'open', npc: ['astronomer', 'astronomer', 10.5, 7.4],
        props: [['scope2', 10.5, 3, { read: 'ob_scope' }], ['desk2', 4, 10.4, { read: 'ob_desk' }], ['lamp', 17, 10.6]], walls: [['stars', 5, { read: 'ob_stars' }], ['stars', 16, {}]] },
      { name: 'THE PLATE ROOM', floor: 'w', gate: 'open',
        props: [['cabinet', 4, 2.2, { read: 'ob_plates' }], ['cabinet', 7, 2.2], ['cabinet', 15, 2.2], ['readtable', 16, 10.4, { read: 'ob_table' }]],
        clue: ['papers', 5, 10.4, 'star_drift', ['Forty years of photographic plates of the same patch of sky. On every Thursday plate, every star has shifted two degrees to the left, all together, like a picture being slid along a wall.', 'The astronomer\'s note: "Stars do not do that. Pictures of stars do."']] },
      { name: 'THE CHART ROOM', floor: 'w', gate: 'open',
        props: [['globe', 4, 2.4, { read: 'ob_globe' }], ['mapboard', 16, 2.2, { read: 'ob_chart' }], ['bookshelf', 15, 10.4]],
        clue: ['papers', 5, 10.4, 'sky_seam_chart', ['A chart of the whole sky as seen from the summit, drawn by hand over forty years. A faint line runs across it, east to west, exactly where Array 7 is on the ground.', 'In the west, the chart just stops, with a ruler-straight edge. The astronomer has written: "Horizon? No. MARGIN."']] },
      { name: 'THE ROOF HATCH', floor: 'n', gate: 'open', props: [['telescope', 4, 2.4, { read: 'ob_roof' }], ['bench', 15, 10.6]] },
    ],
    hyp: 'h_observatory', relayAt: [18.6, 1.6], kit: kit('country', 'obsdoor', {}, { country_in: true }) });

  // ------------------------------------------------------------------ THE LAKE HOUSE (no fights; Lake Merrow's north shore)
  D.buildLevel({ id: 'lakehouse', name: 'THE LAKE HOUSE', place: 'LOTTIE\'S HOUSE (LAKE MERROW)', theme: 'cabin', peaceful: true, dark: 0.4, lightCol: '#ffe8c0', wallH: 10, room: CALM, music: 'home',
    entry: { map: 'country', at: 'lakehousedoor', x: CY.lakehouse.x, y: CY.lakehouse.y, sx: CY.lakehouse.x + 0.5, sy: CY.lakehouse.y + 1.6,
      building: Object.assign({ facade: { style: 'house', col: [120, 150, 160], sign: 'LOTTIE\'S' } }, CY.lakehouse.b) },
    rooms: [
      { name: 'THE PORCH ROOM', floor: 'w', gate: 'open', npc: ['lottie_home', 'lottie', 10.5, 5],
        props: [['couch', 4, 2.4, { read: 'lh_couch' }], ['plant', 17, 2.4], ['table2', 16, 10.2, { read: 'lh_pie' }], ['lamp', 3, 10.6]], walls: [['photo', 8, { read: 'lh_photo' }], ['photo', 13, { read: 'lh_photo2' }]] },
      { name: 'THE SCRAPBOOK ROOM', floor: 'w', gate: 'open',
        props: [['bookshelf', 4, 2.2, { read: 'lh_books' }], ['readtable', 16, 10.4, { read: 'lh_table' }]], walls: [['photo', 10, { read: 'lh_photo3' }], ['photo', 14, {}]],
        clue: ['papers', 5, 10.4, 'lottie_photos', ['A scrapbook: four hundred years of blurry photos of Lottie, cut out of newspapers. "MONSTER SPOTTED!" "THE BEAST OF MERROW!"', 'Lottie\'s captions, in neat handwriting: "That was a Tuesday. I was getting the mail." "That was me waving."']] },
      { name: 'THE BOATHOUSE', floor: 'b', gate: 'open',
        props: [['rowboat', 10.5, 10.4, { read: 'lh_boat' }], ['barrel', 4, 2.4], ['lifebuoy', 16, 2.4]],
        clue: ['papers', 4, 10.4, 'reunion_invites', ['A stack of invitations from the Coldblood family, one for every reunion since 1583. Every one says: "STAFF REQUIRED. SERVING DUTIES. UNIFORM PROVIDED."', 'Lottie has never gone. She has kept them all, to show people, one day, who the monsters on this lake really were.']] },
      { name: 'THE CELLAR', floor: 'n', gate: 'open', props: [['barrel', 4, 2.4, { read: 'lh_cellar' }], ['crate', 16, 10.4]] },
    ],
    hyp: 'h_lottie', relayAt: [18.6, 1.6], kit: kit('country', 'lakehousedoor', {}, { country_in: true }) });

  // ------------------------------------------------------------------ words
  Object.assign(D.scripts, {
    triangledeny: [{ who: 'MARGO', say: ['The Triangle? Out there? It\'s fogged in solid. Always is. I\'m not rowing into THAT. My ferry route went in there in 1983 and never came out.', 'Get me something that clears fog and I\'ll lend you the boat. Something from that weather tower in the back country, maybe.'] }],
    neighbour: [
      { if: { not: 'met_neighbour' }, who: 'THE NEIGHBOUR', say: ['Oh! A visitor! Hello hello. Come in, come in, mind your head. Well, mind MY head.', 'I\'m the Neighbour. I live here. I sign for the snow. Forty tons a week, delivered by a machine downstairs that I have never liked.', 'They say I\'m a monster. I\'m a neighbour. I bake. Would you like a scone? It\'s frozen. Everything is frozen.'], do: { set: 'met_neighbour' } },
      { if: { flag: 'icecaves_boss' }, who: 'THE NEIGHBOUR', say: ['You switched off the machine! Now it\'ll just be the snow the mountain makes itself. Which is none. It\'s July. Oh well. I\'ll miss the snow. I won\'t miss the noise.'] },
      { who: 'THE NEIGHBOUR', say: ['The crew down there work for the weather people in the tower. They don\'t mind me. Nobody minds a neighbour. Be careful though, they mind YOU.'] },
    ],
    postmistress: [
      { if: { not: 'met_postmistress' }, who: 'THE POSTMISTRESS', say: ['We don\'t deliver. We KEEP. Since 1983, by order.', 'Letters to people who left the city come here and stay here. People who leave are to be missed, not found. It\'s policy.', 'The mail has got... restless. It flies about. Mind the sorting hall.'], do: { set: 'met_postmistress' } },
      { who: 'THE POSTMISTRESS', say: ['There\'s a shelf at the back for the missing. Every letter on it says the same address. Nobody ever forwards them. I could get in trouble just telling you that.'] },
    ],
    numbers_voice: [
      { if: { not: 'met_numbers_voice' }, who: 'THE VOICE', say: ['Shh. Three. Three. Three. One. Nine. Eight. Three. ...There. Done for tonight.', 'I read the numbers. I\'ve read them every night since 1983. I don\'t know who listens. The relays, I think. The relays listen.', 'The key\'s in the back room, if you want to know what you\'re hearing. It\'s not spooky. It\'s a timetable. That\'s worse, somehow.'], do: { set: 'met_numbers_voice' } },
      { who: 'THE VOICE', say: ['Thursdays I read different numbers. Out-at-sea numbers. Somebody out past the islands wants to be found.'] },
    ],
    astronomer: [
      { if: { not: 'met_astronomer' }, who: 'THE ASTRONOMER', say: ['A visitor! Up all four tiers! Sit, sit. Look through that. No, don\'t look at the stars, look at the EDGES of the stars.', 'Forty years I\'ve photographed the same patch of sky. Every Thursday, every star moves two degrees. All together. Like somebody sliding a picture along a wall.', 'The plates are in the next room. The charts after that. Don\'t tell the weather tower I said any of this. They already forecast that I would.'], do: { set: 'met_astronomer' } },
      { who: 'THE ASTRONOMER', say: ['West. Past the sea. The horizon there is too straight. A horizon should curve. That one has a corner.'] },
    ],
    lottie_home: [
      { if: { not: 'met_lottie_home' }, who: 'LOTTIE', say: ['You came! Shoes off, please. Well, flippers off. Well. Come in.', 'Look around! My scrapbook\'s in the next room. Four hundred years of blurry photos. The boathouse has the family\'s invitations. They always wanted me to SERVE. At my own lake.', 'Pie? The diner sends one over every Thursday. Never ask how they get it across the water.'], do: { set: 'met_lottie_home' } },
      { who: 'LOTTIE', say: ['Everybody wants a photo of the monster. Nobody wants to know the monster\'s favourite pie. It\'s cherry.'] },
    ],
  });
  Object.assign(D.reads, {
    bn_cow: { style: 'note', title: 'A COW', pages: ['A cow with a small plastic tag in her ear: "RETURNED - WITH THANKS - INFORMATIVE". She looks smug.'] },
    bn_cow2: { style: 'note', title: 'A COW', pages: ['This cow is very slightly taller than a cow should be. She seems happy about it.'] },
    bn_notice: { style: 'notice', title: 'BARN RULES', pages: ['"1. No smoking. 2. No lights in the sky. 3. If there ARE lights in the sky, close the door and pretend you\'re a haybale."'] },
    bn_hay: { style: 'note', title: 'HAY', pages: ['A haybale with a perfect circle pressed into it. In the middle of the circle: a tiny footprint with three toes.'] },
    bn_milk: { style: 'screen', title: 'A MONITOR', pages: ['"MILK ANALYSIS: 100% MILK. CONCLUSION: EARTH COWS ARE EXCELLENT. RECOMMEND: MORE COWS."'] },
    bn_probe: { style: 'note', title: 'A CABINET', pages: ['Instruments, very shiny, very small, very clean. A label: "FOR COWS. ONLY COWS. WE PROMISED THE FARMER."'] },
    bn_maze: { style: 'sign', title: 'A SIGN', pages: ['"CORN MAZE - INDOORS - BECAUSE THE BARN IS BIGGER INSIDE AND WE HAD SPACE".'] },
    bn_beam: { style: 'note', title: 'A FLOATING COW', pages: ['A cow in a column of soft green light, a foot off the ground, chewing calmly. She has clearly done this before.'] },
    bn_tractor: { style: 'note', title: 'A TRACTOR', pages: ['The farmer\'s tractor, upside down, perfectly balanced on its exhaust pipe. A note: "SORRY. WE WERE CURIOUS."'] },
    ic_cot: { style: 'note', title: 'A COT', pages: ['A very long cot. A very long blanket. A very small pillow, embroidered "HOME SWEET HOME".'] },
    ic_radio: { style: 'screen', title: 'A RADIO', pages: ['Tuned to Station Nine. A voice reads numbers. The Neighbour hums along. He says it helps him sleep.'] },
    ic_mugs: { style: 'note', title: 'MUGS', pages: ['Two mugs. One says WORLD\'S BEST NEIGHBOUR. The other says GUEST and has clearly never been used.'] },
    ic_map: { style: 'paper', title: 'A SURVEY MAP', pages: ['The county survey of 1983. Mount Grumble is marked "HILL (NO SNOW)". Someone has crossed out NO.'] },
    ic_ice: { style: 'plaque', title: 'AN ICE COLUMN', pages: ['A column of ice with something frozen inside it: a weather balloon, still inflated, still labelled "THIS IS A WEATHER BALLOON".'] },
    ic_tent: { style: 'note', title: 'A TENT', pages: ['An old survey tent. Inside: a thermos, still hot. A logbook: "Day 3: met a very tall man who offered us scones. Day 4: we stayed for tea. Day 400: still here, very happy."'] },
    ic_fire: { style: 'note', title: 'A CAMPFIRE', pages: ['A campfire made of blue flames. It gives off cold. The snow crew warm their hands on it, which is to say they cool them.'] },
    ic_echo: { style: 'plaque', title: 'ECHOES', pages: ['You say "hello". The cave says "hello" back, then "who\'s asking?", then nothing.'] },
    ic_pipe: { style: 'note', title: 'A PIPE', pages: ['"SNOW LINE 3 - TO SUMMIT". It coughs out a puff of snowflakes every few seconds, like a very cold chimney.'] },
    ic_engine: { style: 'plaque', title: 'THE SNOW ENGINE', pages: ['"SNOW ENGINE MK. II - PROPERTY OF WEATHER ADJUSTMENTS - OUTPUT: ONE WINTER (PORTABLE)".'] },
    tr_boat: { style: 'note', title: 'MARGO\'S ROWBOAT', pages: ['"MARGO II". A spare oar, a flask, and a compass that spins very slowly, like it is thinking.'] },
    tr_wreck: { style: 'note', title: 'A WRECK', pages: ['A rowboat exactly like Margo\'s, with "MARGO I" on the side. The paint is fresh.'], think: ['Another boat.', 'The same boat.', 'IT\'S HER BOAT. FROM BEFORE.'] },
    tr_buoy: { style: 'note', title: 'A LIFEBUOY', pages: ['"AVALON FERRY CO. - THURSDAY ROUTE". The Thursday route was cancelled in 1983. Nobody said why.'] },
    tr_sign: { style: 'notice', title: 'A SIGN ON A BUOY', pages: ['"YOU ARE NOW ENTERING THE TRIANGLE. PLEASE KEEP YOUR BELONGINGS WITH YOU. (THEY WILL TRY TO LEAVE.)"'] },
    tr_wreck2: { style: 'note', title: 'A WRECK', pages: ['A small plane, upside down, sitting in the shallows like a duck. A note taped to the propeller: "BACK SOON."'] },
    tr_lost: { style: 'note', title: 'LOST THINGS', pages: ['Umbrellas. Thousands. Every umbrella anyone in New Avalon ever left on a bus.'] },
    tr_lost2: { style: 'note', title: 'LOST THINGS', pages: ['Socks, odd ones, sorted by colour, then by Thursday.'] },
    tr_lost3: { style: 'note', title: 'LOST THINGS', pages: ['A cow, labelled "RETURN TO QUIET ACRES - BORROWED - VISITORS". She looks fine. She is eating a sock.'] },
    tr_eye: { style: 'note', title: 'THE CALM EYE', pages: ['In the middle of the fog, a circle of perfectly still water. Your reflection looks a little calmer than you.'] },
    tr_bottle: { style: 'note', title: 'A MESSAGE IN A BOTTLE', pages: ['"If you can read this, the fog is off. Go west. Keep going. You will reach a wall. Knock. - a friend."'] },
    tr_heap: { style: 'note', title: 'THE HEAP', pages: ['A mountain of lost things, slowly turning around the whirlpool. On top: a WAVE 9 weather report, from the day Dana disappeared.'] },
    dl_counter: { style: 'note', title: 'THE COUNTER', pages: ['A bell, a pen on a chain, and a sign: "ALL LETTERS RECEIVED WITH THANKS. NONE DELIVERED. HAVE A NICE DAY."'] },
    dl_pigeonholes: { style: 'note', title: 'PIGEONHOLES', pages: ['One pigeonhole per street in the city. The one for Elm Block is so full the wood has bowed.'] },
    dl_pile: { style: 'letter', title: 'A LETTER', pages: ['"Dear Mum, I\'ve moved to the country. It\'s quiet. No hum. Come visit. Love, Rosa." Postmarked 1984. Never delivered.'] },
    dl_clock: { style: 'plaque', title: 'A CLOCK', pages: ['Stopped. Not at 3:33 for once: at "LAST POST". There is no such time.'] },
    dl_poster: { style: 'poster', title: 'A POSTER', pages: ['"THE GENERAL POST OFFICE: WE KEEP YOUR WORDS SAFE. (FOREVER.)"'] },
    dl_sort: { style: 'note', title: 'SORTING', pages: ['Letters sort themselves into piles here, flapping from one to another like pigeons. A label on the biggest pile: "OUT OF TOWN (HOLD)".'] },
    dl_returned: { style: 'letter', title: 'RETURNED', pages: ['"RETURN TO SENDER: ADDRESSEE HAS LEFT THE CITY." The sender is the addressee\'s sister. She lives two streets away.'] },
    dl_returned2: { style: 'letter', title: 'RETURNED', pages: ['A postcard of Little Avalon\'s fountain: "Wish you were here. You could be!" Returned: "NO SUCH PLACE".'] },
    dl_shelf: { style: 'book', title: 'THE MISSING SHELF', pages: ['Shelves of letters for the missing, by name. Every name you have seen on a lamp post in the city is here.'] },
    dl_shelf2: { style: 'book', title: 'THE MISSING SHELF', pages: ['"MR. PIKE (GARDEN)". "OLD TED (FISHING)". "ROSA (QUIET)". The reasons are written on the spines.'] },
    dl_parcels: { style: 'note', title: 'PARCELS', pages: ['Unclaimed parcels, some ticking gently. One is from the Kwik Stop, addressed to Benny\'s cousin in Little Avalon. It\'s a sandwich. It\'s from 1991.'] },
    dl_incinerator: { style: 'note', title: 'THE INCINERATOR', pages: ['"INCINERATOR (DECORATIVE)". It has never been lit. They are not allowed to destroy the letters. Only to keep them.'] },
    nm_radio: { style: 'screen', title: 'THE TRANSMITTER', pages: ['A transmitter older than you. One button, worn smooth: SPEAK. A dial: "STATION NINE - SHORTWAVE - DO NOT ANSWER".'] },
    nm_desk: { style: 'note', title: 'THE DESK', pages: ['A cup of tea, gone cold in 1999. A list of numbers for tonight. A crossword with every answer filled in with the same word: THURSDAY.'] },
    nm_couch: { style: 'note', title: 'A COUCH', pages: ['The Voice sleeps here between broadcasts. A cushion embroidered "NINE".'] },
    nm_calendar: { style: 'plaque', title: 'A CALENDAR', pages: ['A 1983 calendar, still on the wall. Every Thursday is circled. Every other day says "numbers".'] },
    nm_clock: { style: 'plaque', title: 'A CLOCK', pages: ['A clock with three hands, all pointing at 3.'] },
    nm_tapes: { style: 'book', title: 'TAPES', pages: ['Recordings of every broadcast since 1983. Over fourteen thousand tapes of a woman saying numbers in a calm voice.'] },
    nm_reel: { style: 'screen', title: 'A REEL', pages: ['You play a few seconds. "Three. Three. Three." Somewhere far away, very faintly, something hums in time.'] },
    nm_codes: { style: 'book', title: 'CODEBOOKS', pages: ['"NUMBERS STATIONS FOR BEGINNERS". Same book as in the Library. In this copy, chapter 1 is underlined: "23 1 22 5" spells WAVE.'] },
    nm_globe: { style: 'plaque', title: 'A GLOBE', pages: ['A flat globe. Not a map. A globe that is flat, like a plate, with a rim. Somebody has drawn a little door in the rim.'] },
    nm_mast: { style: 'plaque', title: 'THE MAST GENERATOR', pages: ['"STATION NINE - POWER FOR THE MAST - KEEP RUNNING (THE RELAYS NEED THE TIME)".'] },
    ob_scope: { style: 'plaque', title: 'THE GREAT TELESCOPE', pages: ['You look. Stars, beautiful, ordinary. Then, at the edge of the view, a straight line where the black gets slightly blacker.'], think: ['A smudge on the lens.', 'Lenses don\'t smudge in straight lines.', 'IT\'S A SEAM.'] },
    ob_desk: { style: 'note', title: 'THE DESK', pages: ['Forty years of notebooks. The last line in the newest one: "Thursday again. They moved it again. Somebody please notice."'] },
    ob_stars: { style: 'plaque', title: 'A STAR CHART', pages: ['A painted ceiling of stars, accurate to the second. The astronomer painted it in 1982, before the stars started moving.'] },
    ob_plates: { style: 'book', title: 'PLATES', pages: ['Glass plates in paper sleeves, one per night. "THURSDAY" is written on every seventh sleeve, in red.'] },
    ob_table: { style: 'note', title: 'A READING TABLE', pages: ['Two plates laid on a light box, one Wednesday, one Thursday. Same stars. Slid along by exactly two degrees.'] },
    ob_globe: { style: 'plaque', title: 'A CELESTIAL GLOBE', pages: ['A globe of the sky. On the inside. You look in through a little window, and see stars painted on the curve.'] },
    ob_chart: { style: 'paper', title: 'THE CHART', pages: ['The whole sky, in ink, by hand. A line runs across it like the stitching on a ball.'] },
    ob_roof: { style: 'plaque', title: 'THE ROOF', pages: ['From the roof hatch you see the whole county, the city glowing to the east, and to the west, past the sea, a long low line that catches the moonlight like ice.'] },
    lh_couch: { style: 'note', title: 'A COUCH', pages: ['A very long couch, built for a very long neck. It has a dent the shape of a happy Lottie.'] },
    lh_pie: { style: 'note', title: 'A PIE', pages: ['Cherry, from the Last Stop Diner. A note: "For Lottie. Don\'t let the reunion people have any. - the cook".'] },
    lh_photo: { style: 'plaque', title: 'A PHOTO', pages: ['A framed photo of a blur. The caption: "ME, 1934, WAVING."'] },
    lh_photo2: { style: 'plaque', title: 'A PHOTO', pages: ['A framed photo of a slightly different blur: "ME, 1977, SNEEZING."'] },
    lh_books: { style: 'book', title: 'BOOKS', pages: ['"HOW TO BE LEFT ALONE". "HOW TO BE LEFT ALONE, VOL. 2". "PIE: A HISTORY".'] },
    lh_table: { style: 'note', title: 'A TABLE', pages: ['Lottie\'s letters to the newspaper, all unanswered: "Dear Editor, I am not a monster. I am a resident."'] },
    lh_photo3: { style: 'plaque', title: 'A PHOTO', pages: ['The only sharp photo of Lottie ever taken. She is wearing a party hat. It is her four hundredth birthday.'] },
    lh_boat: { style: 'note', title: 'A ROWBOAT', pages: ['"MONSTER WATCH TOURS" crossed out, "NEIGHBOUR" written in. Lottie bought it so nobody else could use it.'] },
    lh_cellar: { style: 'note', title: 'BARRELS', pages: ['Pickled herring, enough for four hundred years. A barrel at the back hums. That is not herring.'] },
  });
  Object.assign(D.clues, {
    ranch_ledger: { kind: 'doc', title: 'THE COW LEDGER', text: 'Cows borrowed on Tuesdays, returned on Thursdays, "very informative", sometimes slightly taller. The farmer is to be thanked every time.', img: 'notes' },
    thank_you_note: { kind: 'statement', title: 'A THANK-YOU NOTE', text: '"We are going home the usual way: out past the islands, where the fog is. Please tell the city we are a weather balloon."', img: 'stub' },
    snow_permit: { kind: 'doc', title: 'THE SNOW PERMIT', text: 'Weather Adjustments: snow on Mount Grumble, permanent, 40 tons a week, signed for by the Neighbour (paw print).', img: 'stub' },
    snow_invoice: { kind: 'doc', title: 'THE SNOW INVOICE', text: 'To the Weather Tower: one mountain\'s worth of snow, "as forecast". The forecast said snow, so they made snow. Budget code HUM-1983.', img: 'notes' },
    lost_found: { kind: 'doc', title: 'THE LOST AND FOUND', text: 'Everything that vanished in the Triangle, tagged THURSDAY: ships, planes, socks, a ferry route. Claims on Thursdays, when the fog is on.', img: 'log' },
    thursday_tag: { kind: 'symbol', title: 'THE THURSDAY TAG', text: '"PROPERTY OF THURSDAY. IF FOUND, RETURN TO THE EDGE." Address: "THE WALL, PAST THE SEA, DOOR 1".', img: 'anchor' },
    dead_letters: { kind: 'doc', title: 'LETTERS TO THE MISSING', text: 'Every letter to someone on a MISSING poster, stamped "FORWARD TO: LITTLE AVALON" and never forwarded.', img: 'notes' },
    postmark_1983: { kind: 'symbol', title: 'THE POSTMARK', text: 'Every letter since the HUM came on has the same 1983 postmark. "People who leave are to be missed, not found." - by order of the Board.', img: 'stub' },
    numbers: { kind: 'tape', title: 'THE NUMBERS', text: '"3 3 3 - 1 - 9 8 3": the HUM, on at 3:33, since 1983. Station Nine reads the timetable every night so every relay keeps time.', img: 'tape' },
    triangle_coords: { kind: 'coords', title: 'THE THURSDAY NUMBERS', text: 'A point at sea past the Outer Islands, inside a triangle of buoys. Fog on Thursdays. "Clear it and row."', img: 'map' },
    star_drift: { kind: 'photo', title: 'THE THURSDAY PLATES', text: 'Every Thursday for forty years, every star shifts two degrees, together, "like a picture being slid along a wall".', img: 'lights' },
    sky_seam_chart: { kind: 'doc', title: 'THE SKY CHART', text: 'A line across the whole sky, right above Array 7. In the west, the chart stops at a ruler-straight edge: "Horizon? No. MARGIN."', img: 'map' },
    lottie_photos: { kind: 'photo', title: 'LOTTIE\'S SCRAPBOOK', text: 'Four hundred years of "MONSTER SPOTTED!" headlines. Lottie\'s captions: "That was me getting the mail." "That was me waving."', img: 'stub' },
    reunion_invites: { kind: 'doc', title: 'THE REUNION INVITATIONS', text: 'One for every Coldblood reunion since 1583: "STAFF REQUIRED. SERVING DUTIES." Lottie never went.', img: 'notes' },
  });
  Object.assign(D.hyps, {
    h_barn: { a: 'ranch_ledger', b: 'thank_you_note', title: 'THE VISITORS ARE JUST BORROWING', text: 'The lights over Quiet Acres borrow cows, return them with thanks, and go home "the usual way", out past the islands. They would like to be called a weather balloon.', do: { set: 'know_visitors', obs: 3 } },
    h_snow: { a: 'snow_permit', b: 'snow_invoice', title: 'EVEN THE SNOW IS ORDERED', text: 'Mount Grumble\'s snow is made underneath it and delivered on a permit, because the forecast said snow. The mountain has never once snowed on its own.', do: { set: 'know_snow', obs: 3 } },
    h_triangle: { a: 'lost_found', b: 'thursday_tag', title: 'EVERYTHING LOST GOES TO THURSDAY', text: 'The Triangle is a lost-and-found, and everything in it is tagged for return to the edge: a wall, past the sea, with a door in it.', do: { set: 'know_triangle', obs: 5 } },
    h_letters: { a: 'dead_letters', b: 'postmark_1983', title: 'THE MAIL STOPPED IN 1983', text: 'Nobody who left the city went missing. Their letters home were held, by order, so that the city would miss them instead of finding them.', do: { set: 'know_letters', obs: -2 } },
    h_numbers: { a: 'numbers', b: 'triangle_coords', title: 'THE NUMBERS ARE DIRECTIONS', text: 'Station Nine reads out two things: the HUM\'s timetable every night, and on Thursdays, where to find the Triangle.', do: { set: 'know_numbers', obs: 3 } },
    h_observatory: { a: 'star_drift', b: 'sky_seam_chart', title: 'THE SKY IS MOVED ON THURSDAYS', text: 'Stars do not slide two degrees together. Pictures of stars do. Somebody moves the sky every Thursday, along a seam, and the west of it has a margin.', do: { set: 'know_drift', obs: 5 } },
    h_lottie: { a: 'lottie_photos', b: 'reunion_invites', title: 'THE MONSTER IN THE LAKE IS THE NICE ONE', text: 'Four hundred years of monster headlines about a shy lake resident who waves at boats. The family on the island wanted her as staff.', do: { set: 'know_lottie', obs: -4 } },
  });
})(typeof window !== 'undefined' ? window : globalThis);
