// ============================================================================
// THE RABBIT HOLE: SECRET SOCIETIES AND REPTILIANS, part two. Big levels (rooms wider than the screen).
//   GLASSMOOR MANOR       the Long Table's masquerade: the guests' masks are on top of other masks
//   VERY NORMAL FACES LTD the factory that makes the human faces the reptiles wear (reward: a LIZARD MASK)
//   THE FAMILY REUNION    the Coldblood family's 400th reunion on Lake Merrow (get in with the lizard mask)
//   THE LODGE UNDERCROFT  the trials under the Lodge of the Level (the Lodge compass shows the stairs)
// Most reptiles here look like people: one hit knocks the face off. Everything here is made up.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, CY = D.country, CTRY = D.maps.country;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const kit = (map, at, items, flags, more) => ({ map, at, st: Object.assign({ items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 14, weapon: 'bat' }, more || {}) });
  const BIG = [26, 15];

  // ------------------------------------------------------------------ GLASSMOOR MANOR (the Back Country, on the hill)
  D.buildLevel({ id: 'manor', name: 'GLASSMOOR MANOR', place: 'GLASSMOOR MANOR (THE BACK COUNTRY)', theme: 'manor', dark: 0.32, lightCol: '#fff0c8', wallH: 12, room: BIG, music: 'tense',
    scatter: [['plant', 2], ['lamp', 1]],
    entry: { map: 'country', at: 'manordoor', x: CY.manor.x, y: CY.manor.y, sx: CY.manor.x + 0.5, sy: CY.manor.y + 1.6, needs: { flag: 'glassmoor_ok' }, deny: 'manordeny',
      building: Object.assign({ facade: { style: 'hall', col: [118, 104, 126], sign: 'GLASSMOOR', neon: '#ffd890' } }, CY.manor.b), paint: [['ht', 26, CY.manor.b.x0, CY.manor.b.y0, CY.manor.b.x1, CY.manor.b.y1]] },
    rooms: [
      { name: 'THE GRAND HALL', floor: 'P', foes: ['guest', 'guest', 'guest'], gate: 'open', npc: ['mn_butler', 'butler', 12.5, 3.2],
        props: [['statue', 5, 2.2, { read: 'mn_statue' }], ['statue', 20, 2.2, { read: 'mn_statue2' }], ['piano', 6, 12.2, { read: 'mn_piano' }], ['bench', 19, 12.6]], walls: [['portrait', 8, { read: 'mn_portrait' }], ['portrait', 17, { read: 'mn_portrait2' }], ['clock', 3, { read: 'mn_clock' }]] },
      { name: 'THE BALLROOM', floor: 'w', foes: ['guest', 'guest', 'guest', 'guest', 'guest', 'bouncer'], gate: 'clear', chest: ['coins:40', 23.6, 12.6, false],
        props: [['bar', 5, 2.2, { read: 'mn_bar' }], ['table2', 20, 2.6, { read: 'mn_table' }], ['piano', 20, 12.4], ['plant', 2, 12.8]], walls: [['banner', 12, { read: 'mn_banner' }]] },
      { name: 'THE LONG TABLE', floor: 'c', foes: ['guest', 'guest', 'butler', 'butler', 'guest'], gate: 'key',
        props: [['table2', 8, 5.2, { read: 'mn_longtable' }], ['table2', 12.5, 5.2], ['table2', 17, 5.2], ['cake', 12.5, 10, { read: 'mn_cake' }]],
        clue: ['papers', 21, 12.4, 'guest_list', ['A seating plan for the Long Table. Two hundred chairs. Every guest is listed as "THE OCCUPANT (IN COSTUME)".', 'At the bottom, in gold: "MASKS SUPPLIED BY VERY NORMAL FACES LTD. FACES ALSO SUPPLIED BY VERY NORMAL FACES LTD."']] },
      { name: 'THE GALLERY OF ANCESTORS', floor: 'P', foes: ['butler', 'butler', 'bodyguard', 'bodyguard'], gate: 'sensors',
        props: [['statue', 6, 12.2], ['statue', 19, 12.2], ['displaycase', 8, 2.4, { read: 'mn_case' }], ['displaycase', 18, 2.4, { read: 'mn_case2' }]], walls: [['portrait', 5, { read: 'mn_ancestor' }], ['portrait', 10, { read: 'mn_ancestor2' }], ['portrait', 15, { read: 'mn_ancestor3' }], ['portrait', 21, { read: 'mn_ancestor4' }]] },
      { name: 'THE SMOKING ROOM', floor: 'c', foes: ['bouncer', 'bouncer', 'guest', 'guest'], gate: 'levers', levers: { order: [2, 0, 1], plaque: 'mn_plaque' },
        props: [['couch', 5, 12, { read: 'mn_couch' }], ['bookshelf', 21, 12.2, { read: 'mn_books' }], ['globe', 18, 8, { read: 'mn_globe' }], ['lamp', 2, 12.6]] },
      { name: 'THE HIDDEN ARCHIVE', floor: 'w', dark: 0.7, foes: ['bodyguard', 'butler', 'butler', 'bouncer'], gate: 'clear', chest: ['heartp', 23.6, 12.6, false],
        props: [['bookshelf', 5, 2, { read: 'mn_archive' }], ['bookshelf', 8, 2], ['bookshelf', 18, 2, { read: 'mn_archive2' }], ['bookshelf', 21, 2], ['cabinet', 3, 12.4, { read: 'mn_cabinet' }]],
        clue: ['cabinet', 20.5, 12.4, 'long_table_minutes', ['The minutes of the Long Table, since 1583. Every dinner: "Apologies from all members. Dinner not served. Next dinner: next Thursday."', 'They have never once eaten. The Long Table is a table nobody sits at, owned by people who are never there.']] },
      { name: 'THE HOST\'S STUDY', floor: 'c', props: [['desk2', 6, 2.6, { read: 'mn_desk' }], ['bookshelf', 19, 2], ['globe', 21, 11.8]],
        clue: ['papers', 20, 12.4, 'host_card', ['A place card in the Host\'s hand: "YOU." Under it: "We always save a chair for whoever gets this far. Nobody ever sits in it."', 'On the back: "P.S. The faces are from the factory up the road. The family insists."']] },
    ],
    boss: ['host', 12.5, 5.2], reward: ['heartc', 4, 11], hyp: 'h_manor', kit: kit('country', 'manordoor', { invite: true }, { glassmoor_ok: true, country_in: true }) });

  // ------------------------------------------------------------------ VERY NORMAL FACES LTD. (the Back Country, east fields)
  D.buildLevel({ id: 'maskworks', name: 'VERY NORMAL FACES LTD.', place: 'THE FACE FACTORY (THE BACK COUNTRY)', theme: 'factory', dark: 0.45, lightCol: '#fff4e0', wallH: 11, room: BIG,
    scatter: [['crate', 2], ['barrel', 1]],
    entry: { map: 'country', at: 'masksdoor', x: CY.maskworks.x, y: CY.maskworks.y, sx: CY.maskworks.x + 0.5, sy: CY.maskworks.y + 1.6,
      building: Object.assign({ facade: { style: 'warehouse', col: [176, 168, 156], sign: 'VERY NORMAL FACES LTD.' } }, CY.maskworks.b), paint: [['ht', 18, CY.maskworks.b.x0, CY.maskworks.b.y0, CY.maskworks.b.x1, CY.maskworks.b.y1]] },
    rooms: [
      { name: 'RECEPTION', floor: 't', foes: ['maskworker', 'maskworker'], gate: 'open',
        props: [['reception', 12.5, 2.6, { read: 'mw_desk' }], ['maskrack', 5, 2.2, { read: 'mw_rack' }], ['plant', 21, 2.4], ['bench', 6, 12.6]], walls: [['logo', 18, { read: 'mw_logo' }], ['poster', 8, { read: 'mw_poster' }]],
        clue: ['papers', 20, 12.4, 'mask_catalog', ['A catalogue: "VERY NORMAL FACES. SPRING RANGE: The Jogger. The Postman. The Tourist. The Neighbour (bestseller)."', '"All faces blink on request. Smile sold separately. DO NOT WEAR NEAR CAMERAS (FLASH CAUSES SLIPPAGE)."']] },
      { name: 'THE CASTING FLOOR', floor: 'n', foes: ['maskworker', 'maskworker', 'maskworker', 'maskworker', 'maskworker'], gate: 'clear',
        props: [['vat', 6, 2.6, { read: 'mw_vat' }], ['vat', 19, 2.6], ['maskrack', 6, 12.2, { read: 'mw_rack2' }], ['maskrack', 19, 12.2]] },
      { name: 'THE SMILE LINE', floor: 'n', paint: [['z', 2, 4, 23, 5], ['z', 2, 10, 23, 11]], foes: ['maskworker', 'maskworker', 'maskworker', 'hazmat'], gate: 'levers', levers: { order: [0, 2, 1], plaque: 'mwk_plaque' },
        props: [['sewing', 5, 12.4, { read: 'mw_sewing' }], ['sewing', 20, 12.4], ['boxes', 2.4, 12.6]] },
      { name: 'THE BLINK TEST', floor: 't', foes: ['bouncer', 'bouncer', 'maskworker', 'maskworker'], gate: 'key', chest: ['heartp', 23.6, 12.6, false],
        props: [['monitor', 5, 2.2, { read: 'mw_blink' }], ['monitor', 8, 2.2], ['mannequin2', 19, 12.2, { read: 'mw_dummy' }], ['mannequin2', 21.6, 12.2]] },
      { name: 'DISPATCH', floor: 'n', foes: ['maskworker', 'maskworker', 'maskworker', 'bouncer', 'hazmat'], gate: 'clear',
        props: [['boxes', 5, 2.2, { read: 'mw_boxes' }], ['boxes', 8, 2.2], ['crate', 18, 2.2], ['crate', 21, 2.2], ['boxes', 6, 12.4]],
        clue: ['papers', 20, 12.4, 'mask_order', ['The dispatch book. "THURSDAY: 200 faces to Glassmoor (gala). 400 to the Coldblood reunion (Lake Merrow, the pavilion). 120 to Avalon Holdings, Reptile Relations. 10 to \'the neighbours\', city, usual drop."', 'Every order is signed by the same customer: "THE FAMILY".']] },
      { name: 'THE TAILOR\'S ROOM', floor: 'c', props: [['sewing', 6, 2.6, { read: 'mw_tailor' }], ['maskrack', 19, 2.4, { read: 'mw_rack3' }], ['mannequin2', 21, 11.8]] },
    ],
    boss: ['facetailor', 12.5, 5.2], reward: ['lizmask', 4, 11], hyp: 'h_faces', kit: kit('country', 'masksdoor', {}, { country_in: true }) });

  // ------------------------------------------------------------------ THE FAMILY REUNION (Lake Merrow, the island pavilion)
  D.buildLevel({ id: 'reunion', name: 'THE COLDBLOOD REUNION', place: 'THE PAVILION (LAKE MERROW)', theme: 'hotel', dark: 0.3, lightCol: '#fff4d0', wallH: 11, room: BIG,
    scatter: [['parasol', 2], ['plant', 1]],
    entry: { map: 'country', at: 'reuniondoor', x: CY.reunion.x, y: CY.reunion.y, sx: CY.reunion.x + 0.5, sy: CY.reunion.y + 1.6, needs: { item: 'lizmask' }, deny: 'reuniondeny',
      building: Object.assign({ facade: { style: 'hall', col: [232, 226, 210], sign: 'COLDBLOOD REUNION', neon: '#9dff7a' } }, CY.reunion.b) },
    rooms: [
      { name: 'THE MARQUEE', floor: 'w', foes: ['lizguard', 'lizguard', 'lizguard'], gate: 'open', npc: ['ru_usher', 'lizard', 12.5, 3.2],
        props: [['cake', 6, 2.6, { read: 'ru_cake' }], ['table2', 19, 2.6, { read: 'ru_table' }], ['parasol', 5, 12.2], ['parasol', 20, 12.2]], walls: [['banner', 12, { read: 'ru_banner' }]] },
      { name: 'THE CROQUET LAWN', floor: ',', foes: ['guest', 'guest', 'guest', 'guest', 'lizguard', 'lizguard'], gate: 'sensors',
        props: [['bench', 6, 12.6, { read: 'ru_croquet' }], ['parasol', 19, 12.2], ['plant', 2, 2.4], ['plant', 23.6, 2.4]] },
      { name: 'THE HEAT LAMP TERRACE', floor: 'P', foes: ['guest', 'guest', 'guest', 'lizguard'], gate: 'levers', levers: { order: [1, 2, 0], plaque: 'ru_plaque' },
        props: [['lawnchair', 5, 12.2, { read: 'ru_lamp' }], ['lawnchair', 8, 12.2], ['lawnchair', 18, 12.2], ['lawnchair', 21, 12.2]] },
      { name: 'THE FAMILY TREE', floor: 'w', foes: ['lizard', 'lizard', 'lizard', 'guest'], gate: 'clear',
        props: [['displaycase', 6, 12.2, { read: 'ru_case' }], ['plant', 2.4, 12.6]], walls: [['portrait', 6, { read: 'ru_grandpa' }], ['portrait', 19, { read: 'ru_grandma' }]],
        clue: ['papers', 20, 12.4, 'family_tree', ['THE COLDBLOOD FAMILY TREE, framed. It starts in 1583 and branches into everything: "Cousin Garth - Reptile Relations, Avalon Holdings." "Aunt Prue - the Long Table (non-eating member)." "Uncle Sid - Very Normal Faces Ltd. (founder)."', 'One branch is crossed out: "LOTTIE (LAKE). NOT FAMILY. THE HELP." In smaller writing, someone has added: "she was here first".']] },
      { name: 'THE EGG ROOM', floor: 'n', dark: 0.6, foes: ['assassin', 'assassin', 'lizard', 'lizard'], gate: 'key', chest: ['heartp', 23.6, 12.6, false],
        props: [['eggs', 6, 2.6, { read: 'ru_eggs' }], ['eggs', 19, 2.6], ['eggs', 6, 12.2], ['lamp', 19, 12.4]] },
      { name: 'THE HIGH TABLE', floor: 'c', props: [['table2', 8, 2.6], ['table2', 17, 2.6], ['cake', 12.5, 10.6, { read: 'ru_bigcake' }]],
        clue: ['papers', 20, 12.4, 'reunion_toast', ['The Matriarch\'s toast, on a card: "To the family! Four hundred reunions and not one face has slipped in public."', '"To the factory, to the Long Table, to Reptile Relations. And to the humans: may they never look twice."']] },
    ],
    boss: ['matriarch', 12.5, 5.2], reward: ['heartc', 4, 11], hyp: 'h_reunion', kit: kit('country', 'reuniondoor', { lizmask: true }, { country_in: true }) });

  // ------------------------------------------------------------------ THE LODGE UNDERCROFT (stairs in the Lodge; the compass shows them)
  D.buildLevel({ id: 'undercroft', name: 'THE LODGE UNDERCROFT', place: 'THE UNDERCROFT (UNDER THE LODGE)', theme: 'lodge', dark: 0.62, lightCol: '#ffd27a', flicker: 1, wallH: 12, room: BIG,
    scatter: [['pillar', 2]],
    entry: { map: 'lodge', at: 'undercroftstairs', walk: false, kind: 'stairsdown', label: 'DESCEND', x: 27, y: 15, sx: 26, sy: 16.4, needs: { item: 'compass' }, deny: 'undercroftdeny' },
    rooms: [
      { name: 'THE ANTECHAMBER', floor: 'k', gate: 'open', npc: ['uc_warden', 'lodge', 12.5, 3.2],
        props: [['incense', 6, 2.6, { read: 'uc_incense' }], ['incense', 19, 2.6], ['pew', 6, 12.4], ['pew', 19, 12.4]], walls: [['plaque2', 8, { read: 'uc_rules' }]],
        clue: ['papers', 21, 12.2, 'initiation_scroll', ['The initiation scroll. "STEP 1: Wear the apron. STEP 2: Learn the handshake. STEP 3: Pretend you know the secret."', '"STEP 4: There is no secret. STEP 5: Dinner. (See the Long Table.)"']] },
      { name: 'THE TRIAL OF THE LEVEL', floor: 'k', foes: ['stoneguard', 'stoneguard'], gate: 'levers', levers: { order: [0, 1, 2], plaque: 'uc_plaque' },
        props: [['biglevel', 6, 12.2, { read: 'uc_level' }], ['pillar', 20, 12.2]] },
      { name: 'THE TRIAL OF THE PLUMB LINE', floor: 'n', foes: ['stoneguard', 'stoneguard', 'acolyte', 'acolyte'], gate: 'sensors',
        props: [['pillar', 7, 12.2], ['pillar', 18, 12.2]], walls: [['glyphs', 6, { read: 'uc_glyphs' }], ['glyphs', 19, { read: 'uc_glyphs2' }]] },
      { name: 'THE TRIAL OF THE SQUARE', floor: 'k', foes: ['acolyte', 'acolyte', 'acolyte', 'acolyte', 'stoneguard'], gate: 'clear', chest: ['coins:40', 23.6, 12.6, false],
        props: [['statue', 6, 2.4, { read: 'uc_statue' }], ['statue', 19, 2.4]] },
      { name: 'THE HALL OF COLUMNS', floor: 'n', foes: ['stoneguard', 'stoneguard', 'stoneguard'], gate: 'key', chest: ['heartp', 2.4, 12.6, false],
        props: [['pillar', 6, 4], ['pillar', 19, 4], ['pillar', 6, 11], ['pillar', 19, 11]], walls: [['plaque2', 12, { read: 'uc_columns' }]] },
      { name: 'THE KEYSTONE CHAMBER', floor: 'k', props: [['incense', 6, 2.6], ['incense', 19, 2.6]],
        clue: ['papers', 20, 12.4, 'the_secret', ['At the very bottom of the Lodge, in a box sealed for two hundred years: a single card.', '"THE SECRET IS THAT THERE IS NO SECRET. PLEASE RETURN THIS CARD TO THE BOX SO THE NEXT ONE CAN BE DISAPPOINTED TOO."']] },
    ],
    boss: ['keystone', 12.5, 5.2], reward: ['heartc', 4, 11], hyp: 'h_undercroft', kit: kit('lodge', 'undercroftstairs', { compass: true, trowel: true }, { lodge_in: true }) });

  // ------------------------------------------------------------------ words
  Object.assign(D.scripts, {
    manordeny: [{ say: ['A doorman in white gloves bars the way. "The Long Table dines by invitation, and you have not been invited."', '"The gatekeeper at the bottom of the hill keeps the list."'] }],
    reuniondeny: [{ say: ['Two very large guests in very human faces stand at the pavilion door. "FAMILY ONLY."', '"Family wear the family face. The lizard one. Underneath the human one. You know. FAMILY."'] }],
    undercroftdeny: [{ say: ['A flagstone in the corner is slightly, very slightly, not level. Without the Lodge compass, you would never notice.'] }],
    mn_butler: [{ if: { not: 'met_mn_butler' }, who: 'THE BUTLER', say: ['Welcome to Glassmoor. Masks on, please. Faces... as you prefer.', 'The guests are in the ballroom. They will be delighted. They are always delighted. Their faces were made that way.'], do: { set: 'met_mn_butler' } }, { who: 'THE BUTLER', say: ['If a guest\'s face should come off, do not be alarmed. It happens at every party.'] }],
    ru_usher: [{ if: { not: 'met_ru_usher' }, who: 'THE USHER', say: ['Cousin! Love the mask. Very convincing. Barely smell the mammal on you.', 'Grandmother is at the High Table. The aunts are on the lawn. Mind the eggs. And don\'t hit anybody. We\'re a family. We remember.'], do: { set: 'met_ru_usher' } }, { who: 'THE USHER', say: ['Four hundred reunions! And the humans STILL think we\'re a conspiracy. We\'re a FAMILY.'] }],
    uc_warden: [{ if: { not: 'met_uc_warden' }, who: 'THE WARDEN', say: ['You found the stairs. The compass does that. Well done. Down here are the three trials: the Level, the Plumb Line, the Square.', 'Pass them and you reach the Keystone, and the secret. Brace yourself. Everyone is very surprised by the secret.'], do: { set: 'met_uc_warden' } }, { who: 'THE WARDEN', say: ['The statues wake up when you walk past. They are a bit stiff. They have been standing since 1791.'] }],
  });
  Object.assign(D.reads, {
    mn_statue: { style: 'plaque', title: 'A STATUE', pages: ['A marble figure in a marble mask. Under the marble mask, the sculptor carved another face. Under that one, scales.'] },
    mn_statue2: { style: 'plaque', title: 'A STATUE', pages: ['"THE FIRST OCCUPANT". Nobody knows who it was. Nobody is supposed to.'] },
    mn_piano: { style: 'note', title: 'THE PIANO', pages: ['It plays itself, very quietly, one tune over and over. It is the WAVE 9 weather jingle, slowed down.'] },
    mn_portrait: { style: 'plaque', title: 'A PORTRAIT', pages: ['A lady in a ball gown and a mask. The painter painted her blinking. Sideways.'] },
    mn_portrait2: { style: 'plaque', title: 'A PORTRAIT', pages: ['A gentleman holding his own face in one hand, like a hat. He looks pleased with it.'] },
    mn_clock: { style: 'plaque', title: 'THE CLOCK', pages: ['A grandfather clock with one day on its face: THURSDAY.'] },
    mn_bar: { style: 'note', title: 'THE BAR', pages: ['Cocktails: The Cold Shoulder. The Shed Skin. The Basking Martini (served warm). A card: "Mammals: please ask for the children\'s menu."'] },
    mn_table: { style: 'note', title: 'A TABLE', pages: ['A bowl of crickets labelled CAVIAR. A bowl of caviar labelled CRICKETS. Nobody has touched the caviar.'] },
    mn_banner: { style: 'plaque', title: 'A BANNER', pages: ['"THE LONG TABLE - EST. 1583 - NEVER SEATED".'] },
    mn_longtable: { style: 'note', title: 'THE LONG TABLE', pages: ['Two hundred place settings. Every napkin folded into the shape of a mask. Not one crumb, ever.'] },
    mn_cake: { style: 'note', title: 'A CAKE', pages: ['A cake decorated with a smiling face. It is the same face as half the guests.'] },
    mn_case: { style: 'plaque', title: 'A DISPLAY CASE', pages: ['"THE FIRST FACE (1583)." A leather face with straw for hair. It looks very surprised to be here.'] },
    mn_case2: { style: 'plaque', title: 'A DISPLAY CASE', pages: ['"THE GLASSMOOR SPOON." Silver. Engraved: "STIR, BUT NEVER EAT."'] },
    mn_ancestor: { style: 'plaque', title: 'AN ANCESTOR', pages: ['"HORACE GLASSMOOR, 1610." His eyes follow you round the room. Literally: they are on little rails.'] },
    mn_ancestor2: { style: 'plaque', title: 'AN ANCESTOR', pages: ['"AGATHA GLASSMOOR, 1702." Painted with a lens for an eye. The lens catches your camera\'s flash.'] },
    mn_ancestor3: { style: 'plaque', title: 'AN ANCESTOR', pages: ['"THE OCCUPANT, 1812." The face has been painted over so many times it is now mostly varnish.'] },
    mn_ancestor4: { style: 'plaque', title: 'AN ANCESTOR', pages: ['"ROLAND GLASSMOOR, 1983." He is holding a small radio tower like a sceptre.'] },
    mn_plaque: { style: 'plaque', title: 'THE CANDLESTICKS', pages: ['"The bookcase opens to those who light the evening in the proper order: the HOST\'s candle, then the GUEST\'s, then the OCCUPANT\'s."', 'Three candle levers, left to right: GUEST, OCCUPANT, HOST.'] },
    mn_couch: { style: 'note', title: 'A COUCH', pages: ['A velvet couch, still warm. Somebody was basking here a minute ago.'] },
    mn_books: { style: 'book', title: 'BOOKS', pages: ['"ETIQUETTE FOR THE COLD-BLOODED". Chapter 1: never sit near the fire at a party. Chapter 2: ALWAYS sit near the fire at a party.'] },
    mn_globe: { style: 'plaque', title: 'A GLOBE', pages: ['A globe with a little brass edge at the bottom, like a lip. Somebody has drawn a wall round the outside of the sea.'] },
    mn_archive: { style: 'book', title: 'THE ARCHIVE', pages: ['Membership rolls of the Long Table. Every member is listed as "OCCUPANT". Every address is "CARE OF VERY NORMAL FACES LTD."'] },
    mn_archive2: { style: 'book', title: 'THE ARCHIVE', pages: ['"MINUTES (1983)": "Agreed: the WAVE 9 tower is a wonderful idea. Agreed: we shall never mention it at dinner. Dinner not served."'] },
    mn_cabinet: { style: 'paper', title: 'A CABINET', pages: ['Invitations, returned unopened, by the thousand. One is missing from the box. The label: "THE OCCUPANT (CITY) - POSTED 1983".'] },
    mn_desk: { style: 'note', title: 'THE HOST\'S DESK', pages: ['A letter half-written: "Dear Family, the gala went well. Nobody ate. One mammal got in. He has the invitation that went astray in 1983. He is persistent."'] },
    mw_desk: { style: 'note', title: 'RECEPTION', pages: ['A bell. A sign: "RING FOR A FACE." A visitor book where every signature is the same smile, drawn.'] },
    mw_rack: { style: 'note', title: 'A RACK OF FACES', pages: ['Rubber faces on hooks, drying. Each has a tag: "THE JOGGER - SIZE M". "THE POSTMAN - SIZE L". "THE TOURIST - COMES WITH SUNGLASSES".'] },
    mw_logo: { style: 'plaque', title: 'THE LOGO', pages: ['A smiling face. Under it: "VERY NORMAL FACES. NOBODY LOOKS TWICE."'] },
    mw_poster: { style: 'poster', title: 'A POSTER', pages: ['"EMPLOYEE OF THE MONTH: SID." The photo is just a face, on a hook.'] },
    mw_vat: { style: 'note', title: 'A VAT', pages: ['A vat of warm pink rubber, slowly stirring itself. A label: "SKIN TONE 14 (\'A NICE NORMAL MAN\')".'] },
    mw_rack2: { style: 'note', title: 'MORE FACES', pages: ['A whole rack of the same face: the man who sold you your phone. You never noticed that he never blinked.'], think: ['Coincidence.', 'Lots of people have that face.', 'EVERYBODY HAS THAT FACE.'] },
    mwk_plaque: { style: 'plaque', title: 'ASSEMBLY ORDER', pages: ['"A FACE GOES ON IN THIS ORDER: THE NOSE, THE SMILE, THE EYES. NEVER THE EYES FIRST. NOBODY TRUSTS EYES WITHOUT A FACE."', 'Three levers, left to right: NOSE, EYES, SMILE.'] },
    mw_sewing: { style: 'note', title: 'A SEWING MACHINE', pages: ['Stitching eyebrows onto a face, one hair at a time. The thread is labelled "FOR LIZARDS WHO WANT TO LOOK SURPRISED".'] },
    mw_blink: { style: 'screen', title: 'THE BLINK TEST', pages: ['Footage of a face blinking. A note: "FAIL: BLINKED SIDEWAYS. FAIL: BLINKED TWICE PER HOUR. PASS: BLINKED LIKE A BANKER."'] },
    mw_dummy: { style: 'note', title: 'A TEST DUMMY', pages: ['A dummy wearing a face that is wearing a hat. The hat is the only honest thing here.'] },
    mw_boxes: { style: 'note', title: 'BOXES', pages: ['"FACES - HUMAN - ASSORTED. THIS WAY UP. DO NOT LEAVE IN THE SUN (THEY MELT, AND SO DO WE)".'] },
    mw_tailor: { style: 'note', title: 'THE TAILOR\'S BENCH', pages: ['A face half-finished: yours. The tag says "IN CASE".'], think: ['A spare?', 'A spare of WHO?', 'THEY ARE GOING TO WEAR YOU.'] },
    mw_rack3: { style: 'note', title: 'THE SPECIALS', pages: ['The special orders: a face for a judge, a face for a weatherman, a face for a mayor. And, on its own hook, a LIZARD face. "FOR THE REUNION. FAMILY ONLY."'] },
    ru_cake: { style: 'note', title: 'THE CAKE', pages: ['A cake shaped like an egg. "HAPPY 400th REUNION. NO MAMMALS."'] },
    ru_table: { style: 'note', title: 'A TABLE', pages: ['Name cards: COUSIN GARTH. AUNT PRUE. UNCLE SID. And one with no name, just a drawing of a face, crossed out.'] },
    ru_banner: { style: 'plaque', title: 'A BANNER', pages: ['"THE COLDBLOODS - 1583 TO NOW - STILL HERE, STILL WARM-ISH".'] },
    ru_croquet: { style: 'note', title: 'CROQUET', pages: ['The croquet balls are eggs. Painted. Hopefully empty. A sign: "NO CHASING LOTTIE WITH THE MALLETS (AGAIN)."'] },
    ru_plaque: { style: 'plaque', title: 'THE HEAT LAMPS', pages: ['"THE TERRACE WARMS IN THE FAMILY\'S ORDER: FIRST THE CHILDREN, THEN THE ELDERS, THEN GRANDMOTHER (LAST, AND HOTTEST)."', 'Three lamp levers, left to right: GRANDMOTHER, CHILDREN, ELDERS.'] },
    ru_lamp: { style: 'note', title: 'A LOUNGER', pages: ['A sun lounger under a heat lamp. A towel says "HIS" on one side and "HSSS" on the other.'] },
    ru_case: { style: 'plaque', title: 'A DISPLAY CASE', pages: ['"THE FAMILY\'S FIRST HUMAN FACE (1583)". Same leather face as the one at Glassmoor. They\'ve been sharing it.'] },
    ru_grandpa: { style: 'plaque', title: 'GRANDFATHER', pages: ['"GRANDFATHER COLDBLOOD (1583-1983)". Retired the year the hum came on. "Finally, some peace and quiet."'] },
    ru_grandma: { style: 'plaque', title: 'GRANDMOTHER', pages: ['"THE MATRIARCH". The portrait is very large. The frame is warm to the touch.'] },
    ru_eggs: { style: 'note', title: 'EGGS', pages: ['A clutch of eggs under a lamp. Each has a name tag and a tiny rubber face, for later.'] },
    ru_bigcake: { style: 'note', title: 'THE BIG CAKE', pages: ['Four hundred candles. A sign: "DO NOT LIGHT. LAST TIME THE FACES MELTED."'] },
    uc_incense: { style: 'note', title: 'INCENSE', pages: ['It smells of old books and older dinners.'] },
    uc_rules: { style: 'plaque', title: 'THE RULES', pages: ['"WHAT IS SAID IN THE UNDERCROFT STAYS IN THE UNDERCROFT. NOTHING HAS EVER BEEN SAID IN THE UNDERCROFT."'] },
    uc_plaque: { style: 'plaque', title: 'THE LEVEL', pages: ['"BEGIN AT THE BEGINNING, GO ON TO THE MIDDLE, END AT THE END." (Left, middle, right. It really is that simple. That is the trial.)'] },
    uc_level: { style: 'plaque', title: 'A GREAT LEVEL', pages: ['The bubble sits perfectly in the middle. It has not moved since 1791. It may be painted on.'] },
    uc_glyphs: { style: 'plaque', title: 'CARVINGS', pages: ['Plumb lines, compasses, an eye. Under the eye, very small: "IT\'S JUST AN EYE. STOP IT."'] },
    uc_glyphs2: { style: 'plaque', title: 'CARVINGS', pages: ['A carving of three lenses. The middle one is cut into the wall above the door.'] },
    uc_statue: { style: 'plaque', title: 'A WARDEN', pages: ['A stone warden with a stone apron. Its stone eyebrows are raised at you. Slowly, they lower.'] },
    uc_columns: { style: 'plaque', title: 'THE COLUMNS', pages: ['"TWO COLUMNS HOLD UP THE ROOF. THE OTHERS ARE FOR ATMOSPHERE."'] },
  });
  Object.assign(D.clues, {
    guest_list: { kind: 'doc', title: 'THE SEATING PLAN', text: 'Two hundred chairs, every guest "THE OCCUPANT (IN COSTUME)". Masks and faces both supplied by Very Normal Faces Ltd.', img: 'notes' },
    long_table_minutes: { kind: 'doc', title: 'THE MINUTES OF THE LONG TABLE', text: 'Since 1583, every dinner: "Apologies from all members. Dinner not served." They have never eaten. They have never sat down.', img: 'notes' },
    host_card: { kind: 'doc', title: 'A PLACE CARD', text: '"YOU." A chair saved for whoever gets this far. The faces come from the factory up the road; the family insists.', img: 'stub' },
    mask_catalog: { kind: 'doc', title: 'THE FACE CATALOGUE', text: 'The Jogger, the Postman, the Tourist, the Neighbour (bestseller). "Flash causes slippage."', img: 'flyer' },
    mask_order: { kind: 'doc', title: 'THE DISPATCH BOOK', text: 'Thursday: faces to Glassmoor, to the Coldblood reunion, to Avalon Holdings (Reptile Relations), and 10 to "the neighbours" in the city. Customer: THE FAMILY.', img: 'notes' },
    family_tree: { kind: 'doc', title: 'THE COLDBLOOD FAMILY TREE', text: 'Since 1583, branching into Reptile Relations, the Long Table and Very Normal Faces. One branch crossed out: Lottie (lake), "not family, the help". She was here first.', img: 'notes' },
    reunion_toast: { kind: 'statement', title: 'THE MATRIARCH\'S TOAST', text: '"Four hundred reunions and not one face has slipped in public. And to the humans: may they never look twice."', img: 'stub' },
    initiation_scroll: { kind: 'doc', title: 'THE INITIATION SCROLL', text: 'Step 3: pretend you know the secret. Step 4: there is no secret. Step 5: dinner (see the Long Table).', img: 'stub' },
    the_secret: { kind: 'doc', title: 'THE SECRET', text: '"THE SECRET IS THAT THERE IS NO SECRET. Please return this card so the next one can be disappointed too."', img: 'stub' },
  });
  Object.assign(D.hyps, {
    h_manor: { a: 'guest_list', b: 'long_table_minutes', title: 'THE LONG TABLE NEVER SITS DOWN', text: 'The most exclusive society in the county has met every Thursday since 1583 and never served dinner. It is not a society. It is a mailing list with a mansion.', do: { set: 'know_manor', obs: 3 } },
    h_faces: { a: 'mask_catalog', b: 'mask_order', title: 'THE FACES ARE MADE LOCALLY', text: 'The shapeshifters do not shapeshift. They buy faces, from a factory in the back country, delivered on Thursdays. The customer is always "the family".', do: { set: 'know_masks', obs: 4 } },
    h_reunion: { a: 'family_tree', b: 'reunion_toast', title: 'IT\'S NOT AN EMPIRE, IT\'S A FAMILY', text: 'The reptiles are one big family, the Coldbloods, married into every department in the county since 1583. They are not invading. They have Christmas.', do: { set: 'know_family', obs: 4 } },
    h_undercroft: { a: 'initiation_scroll', b: 'the_secret', title: 'THE SECRET IS THAT THERE IS NO SECRET', text: 'Two hundred years of trials, columns and statues, guarding a card that says there is nothing to guard. The Lodge is a very old joke that never got its punchline.', do: { set: 'know_undercroft', obs: -4 } },
  });
})(typeof window !== 'undefined' ? window : globalThis);
