// ============================================================================
// THE RABBIT HOLE: BELOW. What is under the places that had nothing under them, and the cable that runs through all of it.
// In 1983 a trunk line was laid under New Avalon and out under the country: every HUM relay hangs off it. To lay it they
// used what was already down there, and dug the rest.
//   ABANDONED MINES        GRUMBLE NO. 2 PIT (the back country), WHEAL GREY (Greymoor), THE GLASS WORKINGS (the Pale Harrow)
//   BUNKER NETWORKS        SILO ROW (Highveil), THE SHELTERS (Pleasant Acres), CONTINUITY SHELTER G (the Grid)
//   HIDDEN TUNNELS         THE QUIET PASSAGES (Midtown), THE BLACK LINE (Zone 51), THE VERGERS' WALK (Hallam)
//   HIDDEN CAVES           THE TIDE CAVES (Lowe Bay), THE REAL CRATER (the Backlot), THE COLD CAVES (Bramwick)
//   SEWERS                 THE GLOW DRAINS (the Flats), THE CUSTODY DRAIN (the Precinct)
// Each is a level (builder.js) with no boss: a way in you have to work open (a padlock to pick, a blast door to hack, a
// grate wheel, a draught to feel for, a cipher on a door), a secret of its own that pairs on the board with something
// from that place's story, a HUM relay, a trunk junction to tap, and a second way up that comes out somewhere else.
// HACKING: Socket (a kid on Elm Block, by day) gives you THE JACK and sets an exam, three boxes on your own street. With
// the jack you open the bunkers and tap the trunk (main.js `route`: turn the tiles of a board until the signal runs from
// IN to OUT). THE TRUNK LINE is the task that runs through every layer; it ends where the story already said the cable
// goes (layers.js: the cable under City Hall, "1983 - DO NOT TRACE", down to the Hollow).
// Loaded after capers.js, before atlas.js: everything is added at the end of the maps it touches, with ids.
// Every person, firm and place here is invented; every theory is true.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, A = D.maps.avalon;
  const H = 0.5;   // (floor things below are written where they are, in tiles: the maps store them half a tile less)
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x: x - H, y: y - H }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x: x - H, y: y - H, face: 'down' }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x: x - H, y: y - H, dir });
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const read = (id, style, title, pages, o) => { D.reads[id] = Object.assign({ style, title, pages: [].concat(pages) }, o); };
  const who = (name, ch) => { (D.portraits = D.portraits || {})[name] = ch; return name; };
  const usable = t => { const F = C.foes[t]; return !!F && !F.boss && !F.calm && !F.water && !F.mask && F.ai !== 'relay' && F.ai !== 'phantom'; };

  Object.assign(D.items, {
    jack: { name: 'THE JACK', desc: 'Socket\'s lead: one end for your phone, the other for anything with a port and an opinion. Blast doors, door-entry boxes, and the grey cabinets on the trunk line. "It does not break in. It asks nicely, very fast."' },
    tap: { name: 'A TRUNK TAP', stack: true, desc: 'A junction on the trunk line, opened with the jack and left listening. Socket can hear it from Elm Block. So, she says, can whatever is at the other end.' },
  });

  // =================================================================== SOCKET, and her exam (Elm Block, by day)
  const SOCK = who('SOCKET', 'kid');
  A.objs.push(N('bel_socket', 'kid', 39.5, 9.8, { if: { flag: 'day' } }),
    W('intercom', 8, 8, { id: 'bel_box1', act: 'bel_box1', label: 'JACK IN' }), W('intercom', 31, 8, { id: 'bel_box2', act: 'bel_box2', label: 'JACK IN' }), W('intercom', 43, 8, { id: 'bel_box3', act: 'bel_box3', label: 'JACK IN' }),
    Z('bel_nz_socket', 32, 8, 47, 13, { set: 'near_socket' }));
  const BOXES = [['The cable box on the wall of Elm Arms. Your own building. Forty flats\' worth of television goes through it.', 'Every screen in Elm Arms shows the test card. From an upstairs window: "OI." From another: "...it\'s better than what was on."'],
    ['The card reader line on the side of the Kwik Stop. A grey box with a sticker: DO NOT OPEN. NO, REALLY. BENNY.', 'Inside the shop the slush machine starts to pour, and does not stop. Benny looks at it the way you look at an old friend who has finally snapped.'],
    ['Maple Court\'s door-entry box. Twelve buzzers, eleven names, one strip of masking tape.', 'All twelve buzzers go at once. Twelve voices say "hello?" and then, slowly, start talking to each other. For most of them it is the first time.']];
  BOXES.forEach(([look, win], k) => {
    const f = 'bel_box' + (k + 1);
    D.scripts[f] = [
      { if: { flag: f }, say: ['The box is still warm. Socket\'s little green light is blinking inside it.'] },
      { if: { item: 'jack' }, say: [look, 'You plug the jack in. Your phone says: OH. HELLO.'], ui: 'route', pick: { hard: k + 1, title: 'JACK IN', say: [win], do: { set: f } } },
      { say: [look, 'It has a port on the underside. You have nothing that fits it.'] },
    ];
  });
  D.scripts.bel_socket = [
    { if: { flag: 'trunk_14' }, who: SOCK, say: ['It knows I am listening. I know it knows. We are being very polite about it.', 'If my light on your street ever goes red, do not come and find me. Go down. All the way down.'] },
    { if: { has: { tap: 14 }, flag: 'trunk_8' }, who: SOCK, say: ['All fourteen. I can hear the whole line now. End to end.', 'It does not go to the tower. The tower is just the loud end. Every mile of it comes back here, under the city, and then it goes down. Under the drains. Under the old metro.',
      'There is a cave down there older than the cable, and the cable was laid to it, not from it. The one under City Hall tagged DO NOT TRACE is the same cable. Somebody answers on that line, and it is not the Board.', 'Take this. I was saving it for when I was older. I do not think that is a plan any more.'], do: { set: 'trunk_14', clue: 'trunk_root', give: 'heartc' } },
    { if: { has: { tap: 8 }, flag: 'trunk_3', not: 'trunk_8' }, who: SOCK, say: ['Eight. Now I can see the load on it.', 'It is not carrying sound. Sound would be nothing. It is carrying power, the wrong way. Out of the city, into the line. Every relay is a tap, same as ours. They are not putting the hum in. They are taking something out, and the hum is the noise it makes.',
      'The night of the Blackout was the night they switched it over. Six hours of dark, and it has been running ever since.'], do: { set: 'trunk_8', clue: 'trunk_power', give: 'heartp', coins: 40 } },
    { if: { has: { tap: 3 }, flag: 'socket_exam', not: 'trunk_3' }, who: SOCK, say: ['Three taps. Hold still, I am drawing it.', 'Nowhere near each other, and it is one cable. Thick as a tree, laid in 1983, warm to the touch. Every relay you have pulled was hanging off it like a pear.',
      'Somebody dug under the whole country to lay this. Keep going. Every place has a way down. I will mark the ones I can hear.'], do: { set: 'trunk_3', clue: 'trunk_map', give: 'heartp' } },
    { if: { flag: ['bel_box1', 'bel_box2', 'bel_box3'], not: 'socket_exam' }, who: SOCK, say: ['Test card, slush, buzzers. In that order. I watched.', 'You pass. Keep the jack. It will open the grey doors: the bunkers, the ones with no handle. And it will open these.',
      '(She shows you a photo on a cracked phone: a grey steel cabinet bolted to a tunnel wall. "AVALON HOLDINGS. TRUNK. DO NOT.")', 'There is one of those under everywhere. Mines, drains, caves, shelters. I can hear them hum and I cannot get to them: I am eleven and I have a bedtime. You tap them. I will listen.'], do: { set: 'socket_exam', coins: 15 } },
    { if: { not: 'met_bel_socket' }, who: SOCK, say: ['You are the one from Elm Arms. The one who stopped sleeping. I am Socket. That is not my name. My name is on a form somewhere and I would like it not to be.', 'People think the hum comes through the air. Some of it. Most of it comes up through the ground. I put my ear on a manhole when I was six.',
      'Here. This is a jack. Phone on one end, anything with a port on the other. It does not break in. It asks nicely, very fast.', 'Exam first. Three boxes on this street: the cable box on your building, the grey one on the Kwik Stop, the door buzzers on Maple Court. Turn the tiles until the signal gets across. Do not hit anything. Hitting things is for people who cannot type.'], do: { set: 'met_bel_socket', give: 'jack' } },
    { if: { flag: 'socket_exam' }, who: SOCK, say: ['Every place has a way down, and a grey cabinet at the bottom. Tap it. I will hear.', 'The bunkers want the jack on the door as well. Everything else wants something different. People are inventive about holes.'] },
    { who: SOCK, say: ['Three boxes. Your building, the Kwik Stop, Maple Court. Tap a tile to turn it. Get the signal from IN to OUT before the trace catches you.'] },
  ];
  Object.assign(D.clues, {
    trunk_map: { kind: 'doc', title: 'SOCKET\'S DRAWING', text: 'One cable under everything: mines, drains, bunkers, caves. Thick as a tree trunk, laid in 1983, warm. Every HUM relay hangs off it like fruit. Drawn in felt tip by an eleven-year-old, and it is the only map of it there is.', img: 'notes' },
    trunk_power: { kind: 'doc', title: 'THE LOAD ON THE LINE', text: 'The trunk does not carry sound out to the relays. It carries something back from them, into the line, all day. The hum is only the noise the taking makes. It has run without a break since the night of the Blackout.', img: 'stub' },
    trunk_root: { kind: 'doc', title: 'WHERE THE LINE GOES', text: 'Fourteen taps, and every one points the same way: back under the city, and down. Under the drains, under the old metro, into a cave older than the cable. The trunk was laid to it, not from it. Somebody answers on that line. It is not the Board.', img: 'notes' },
  });
  Object.assign(D.hyps, {
    h_trunk: { a: 'trunk_map', b: 'relay_map', title: 'EVERY RELAY HANGS OFF ONE CABLE', text: 'The relays are not a network of transmitters. They are taps on a single cable under the ground, and Dana\'s trace to "somewhere under Elm Block" was the cable itself.', do: { obs: 3 } },
    h_switchover: { a: 'trunk_power', b: 'switch_log', title: 'THE BLACKOUT WAS THE LINE BEING SWITCHED ON', text: 'On October 9, 1999, the city went dark for six hours because every watt in it was being turned round. Since then the trunk has been taking, not giving. The squirrel was innocent.', do: { obs: 4 } },
    h_onehole: { a: 'trunk_root', b: 'sewer_cable', title: 'EVERY CABLE IN THE COUNTRY GOES DOWN ONE HOLE', text: 'The cable under City Hall tagged DO NOT TRACE is the trunk. Mines, drains, shelters, caves, a railway under the desert: all of it is wired to one cave under the old metro, and the Board only hold the lease.', do: { obs: 6 } },
  });
  const QUEST = (id, title, req, steps, side) => D.quests.push({ id, title, side: !!side, req, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  QUEST('socket', 'SOCKET\'S EXAM', { any: [{ flag: 'near_socket' }, { flag: 'met_bel_socket' }, { flag: 'capers_known' }] }, [
    ['Talk to the kid on Elm Block.', { flag: 'met_bel_socket' }, 'Outside Maple Court, just east of the Kwik Stop. She is only there by day.'],
    ['Jack into the three boxes on your street.', { flag: ['bel_box1', 'bel_box2', 'bel_box3'] }, 'Small grey boxes on the walls of Elm Arms, the Kwik Stop and Maple Court. Tap a tile to turn it; carry the signal from IN to OUT before the trace bar runs out.'],
    ['Go back to Socket.', { flag: 'socket_exam' }, 'Outside Maple Court.'],
  ], true);
  QUEST('trunk', 'THE TRUNK LINE', { flag: 'socket_exam' }, [
    ['Tap trunk junctions underground.', { has: { tap: 3 } }, 'Every district and every place out in the country has a way down now: a mine, a drain, a bunker, a cave, a tunnel. The grey cabinet is in the last chamber. The gold arrow finds the nearest.'],
    ['Tell Socket what the first three sound like.', { flag: 'trunk_3' }, 'Elm Block, outside Maple Court, by day.'],
    ['Tap more of the line.', { has: { tap: 8 } }, 'Eight in all. The bunkers want the jack on the door as well.'],
    ['Take the eight to Socket.', { flag: 'trunk_8' }, 'Elm Block, by day.'],
    ['Tap every junction on the trunk.', { has: { tap: 14 } }, 'Fourteen in all: three mines, three bunker networks, three tunnels, three caves, two drains.'],
    ['Hear what Socket hears.', { flag: 'trunk_14' }, 'Elm Block, by day.'],
    ['Pin it on your board: EVERY CABLE GOES DOWN ONE HOLE.', { hyp: 'h_onehole' }, 'Where the line goes, and the cable in the sewer under City Hall (follow the Main St trunk east, down in the sewers).'],
  ]);

  // =================================================================== the five kinds of place, and what a way into each asks of you
  const KIND = {
    mine: { theme: 'grove', floor: 'd', dark: 0.72, light: '#ffc878', exit: 'shaft', music: 'night', names: ['THE OLD WORKINGS', 'THE LAMP ROOM', 'THE PUMP HOUSE', 'THE CRIB ROOM', 'THE STABLES', 'THE CROSSCUT', 'THE POWDER STORE', 'THE DEAD END'],
      rooms: (L) => [{ name: 'THE ADIT', gate: 'clear', props: [['crate', 2.4, 1.6], ['barrel', 11.6, 1.7], ['lamp', 7, 1.6]], walls: [['notice', 4, { read: L.id + '_sign' }]] }, { name: 'THE WINDING ROOM', kind: 'wires', props: [['boxes', 2.4, 6.8]] }, null, { name: 'THE ORE CHUTE', kind: 'plate' }, { name: 'THE FACE' }],
      sign: ['"NO NAKED LIGHTS. NO WHISTLING. COUNT YOURSELVES IN. COUNT YOURSELVES OUT." The second count has been crossed through.'],
      lock: (L) => [{ if: { item: 'lockpicks' }, say: [L.name + '. A cage gate over the shaft, chained, and a padlock the size of a fist. The padlock is newer than the mine by about forty years.'], ui: 'lockpick', pick: { hard: 2, say: ['The padlock drops. The cage has not moved since 1983, and it moves now as if it had been waiting.'], do: { set: L.id + '_open' } } },
        { say: [L.name + '. A cage gate over the shaft, chained and padlocked. The padlock is new.', 'You would need lockpicks. The Kwik Stop on Elm Block sells a kit.'] }],
      board: L => ['"' + L.name + '. CLOSED 1983. DANGER: OLD WORKINGS. NO LIGHTS. NO DOGS. NO QUESTIONS."', 'The chain on the cage is bright and new.'],
      how: 'A chained cage over a shaft. It wants lockpicks.' },
    bunker: { theme: 'bunker', floor: 'm', dark: 0.5, light: '#e0ffe8', exit: 'hatch', music: 'tense', names: ['THE MESS', 'THE STORES', 'THE GENERATOR HALL', 'THE SICK BAY', 'THE SIGNALS ROOM', 'THE WATER TANKS', 'THE DECONTAMINATION ROOM', 'THE ARMOURY (EMPTY)'],
      rooms: (L) => [{ name: 'THE AIRLOCK', kind: 'code', props: [['boxes', 11.6, 6.8]], walls: [['notice', 4, { read: L.id + '_sign' }]] }, { name: 'THE DORMITORY', gate: 'clear', props: [['cot', 2.6, 1.9], ['cot', 5, 1.9], ['cot', 9, 1.9], ['cot', 11.4, 1.9]] }, null, { name: 'THE FILTER PLANT', kind: 'cams', props: [['vat', 7, 1.8]] }, { name: 'THE EXCHANGE' }],
      sign: ['"IN THE EVENT: PROCEED BELOW IN ORDER OF SENIORITY. THE DOOR WILL BE CLOSED BY THE LAST PERSON OF RANK." Nothing about anybody else.'],
      lock: (L) => [{ if: { item: 'jack' }, say: [L.name + '. A blast hatch flush with the ground. No wheel, no handle: a port, and a little screen that says SEALED.'], ui: 'route', pick: { hard: 2, title: 'THE BLAST DOOR', say: ['SEALED becomes WELCOME BACK, SIR. The hatch lifts an inch on its own, and breathes out forty-year-old air.'], do: { set: L.id + '_open' } } },
        { say: [L.name + '. A blast hatch flush with the ground. No wheel, no handle: a port, and a little screen that says SEALED.', 'It wants to be talked to. A kid called Socket, on Elm Block, has a lead for that.'] }],
      board: L => ['"GOVERNMENT PROPERTY. THERE IS NOTHING UNDER THIS HATCH."', 'Stencilled on the rim, smaller: "' + L.name + '". The grass round it has been mown this week.'],
      how: 'A blast hatch with a port and no handle. It wants the jack: turn the tiles until the signal crosses.' },
    tunnel: { theme: 'archive', floor: 'n', dark: 0.55, light: '#fff0c8', exit: 'stairsdown', music: 'tense', names: ['THE SIGNAL CABIN', 'THE LAMP STORE', 'THE REFUGE', 'THE VENT SHAFT', 'THE SUBSTATION', 'THE DEAD PLATFORM', 'THE GANGERS HUT', 'THE SIDING'],
      rooms: (L) => [{ name: 'THE SERVICE DOOR', gate: 'clear', props: [['boxes', 2.4, 1.7], ['lamp', 11.6, 1.6]], walls: [['notice', 4, { read: L.id + '_sign' }]] }, { name: 'THE LONG WALK', kind: 'cams' }, null, { name: 'THE CROSSOVER', kind: 'hack' }, { name: 'THE INTERLOCKING' }],
      sign: ['"THIS PASSAGE DOES NOT APPEAR ON THE DRAWINGS. THANK YOU FOR NOT APPEARING IN IT."'],
      lock: (L) => [{ say: [L.name + '. Steps down to a steel door with no keyhole. A brass wheel of letters is set into it, and a row of nonsense above the wheel.', 'It is a word, slid along the alphabet.'], ui: 'decode', pick: { word: L.word, title: 'THE DOOR ASKS FOR A WORD', say: ['"' + L.word + '." The door opens the way a door opens for somebody it knows.'], do: { set: L.id + '_open' } } }],
      board: L => ['"STAFF. NOT A THROUGH ROUTE. NOT A ROUTE."', 'Steps go down behind it to a door with a brass wheel.'],
      how: 'Steps down to a door with a wheel of letters. Turn the wheel until the nonsense above it is words.' },
    cave: { theme: 'nest', floor: 'd', dark: 0.7, light: '#a8e0c0', exit: 'shaft', music: 'night', names: ['THE GALLERY', 'THE CHIMNEY', 'THE BONE SHELF', 'THE DRIPPING HALL', 'THE CRAWL', 'THE BLIND POOL', 'THE ECHO', 'THE LOW ROOM'],
      rooms: (L) => [{ name: 'THE MOUTH', gate: 'clear', props: [['stone', 2.4, 1.8], ['mushroom', 11.4, 6.8]], walls: [['graffiti', 4, { read: L.id + '_sign' }]] }, { name: 'THE SQUEEZE', kind: 'dark', props: [['stone', 11.4, 1.8]] }, null, { name: 'THE ROCKFALL', kind: 'twins' }, { name: 'THE CABLE CHAMBER' }],
      sign: ['Scratched into the rock at the mouth: "IT IS WARM FURTHER IN. IT SHOULD NOT BE WARM."'],
      lock: (L) => [{ say: [L.name + '. A crack in the rock no wider than your hand, and behind it a lot of dark.', 'There is a draught, somewhere along the face. You wet a finger.'], ui: 'tune', pick: { hard: 1, title: 'FEEL FOR THE DRAUGHT', hint: 'Hold to move your hand along the rock. Let go and it drifts back. Stay where the air is moving.', on: 'There. Cold air, and a hum on it.',
          lines: ['Cold air on your knuckles.', 'A slab that rocks when you lean on it.', 'It was never part of the hill.'], say: ['The slab swings in on a pin somebody greased this year. A cave mouth, and steps cut into it.'], do: { set: L.id + '_open' } } }],
      board: L => ['Three stones, one on top of another. Nobody stacks stones by accident.', 'The grass beside them is lying over, as if something under the ground were breathing out.'],
      how: 'A crack in the rock with a draught coming out. Hold your hand where the air is moving until the slab gives.' },
    sewer: { theme: 'sea', floor: 'n', dark: 0.58, light: '#b8e08a', exit: 'manhole', music: 'night', names: ['THE OVERFLOW', 'THE SCREEN CHAMBER', 'THE PENSTOCK', 'THE SILT TRAP', 'THE FLUSHING TANK', 'THE DRY CHANNEL', 'THE INTERCEPTOR', 'THE BACKWASH'],
      rooms: (L) => [{ name: 'THE OUTFALL', gate: 'clear', props: [['barrel', 2.4, 1.7], ['sacks', 11.4, 6.8]], walls: [['notice', 4, { read: L.id + '_sign' }]] }, { name: 'THE VALVE HALL', kind: 'levers' }, null, { name: 'THE SETTLING TANK', kind: 'pillars', gate: 'clear' }, { name: 'THE CULVERT' }],
      sign: ['"WATER BOARD. CONFINED SPACE. TWO-MAN RULE. IF YOU CAN HEAR IT HUMMING, COME UP AND DO NOT WRITE THAT DOWN."'],
      lock: (L) => [{ say: [L.name + '. A manhole with a locking wheel on it, the kind with numbers. Somebody has worn three of the numbers bright.'], ui: 'safe', pick: { hard: 1, title: 'THE GRATE WHEEL', say: ['The wheel gives. The lid comes up on a breath of warm, sweet, wrong air.'], do: { set: L.id + '_open' } } }],
      board: L => ['"WATER BOARD. ' + L.name + '. AUTHORISED KEYHOLDERS ONLY. IF IT IS WARM, IT IS NOT OURS."', 'The lid has a numbered wheel on it. Three of the numbers are worn bright.'],
      how: 'A manhole with a numbered locking wheel. Stop the needle on the gold notch, three times.' },
  };

  // =================================================================== the fourteen
  // [id, map, kind, name, place, way in (tile), way up (tile), who is down there, the third chamber, its secret (clue id, title, card text, what you see),
  //  what it pairs with on the board (a clue from that place's own story), the theory, where the way in is]
  const LAYERS = [
    { id: 'pit2', map: 'country', kind: 'mine', name: 'GRUMBLE NO. 2 PIT', place: 'GRUMBLE NO. 2 PIT (MOUNT GRUMBLE)', at: [92, 41], up: [37, 50], foes: ['rat', 'castaway', 'worker'], room: 'THE TALLY ROOM',
      clue: ['pit_tally', 'THE PIT TALLY', 'Grumble No. 2 never raised coal. Its boards count HUMSTONE, by the ton: a grey ore that rings when you strike it. One buyer from 1979: WAVE 9 (ENGINEERING). The pit shut the week the hum came on. They had enough.',
        ['Tally boards along the wall, chalk on slate. Not coal. "HUMSTONE, TONS RAISED." Somebody has left a lump on the desk. You flick it with a fingernail and it rings for a long time.', 'One buyer, every line, from 1979: "W9 (ENG.)". The last board says CLOSED, and the date the hum came on.']],
      pair: 'relay_core', hyp: ['h_humstone', 'THE RELAY CORES WERE DUG OUT OF A MOUNTAIN', 'A relay core is not built. It is a lump of humstone from under Mount Grumble with a wire wound round it. There are only so many, and somebody counted them.'], where: 'At the southern foot of Mount Grumble, above Lake Merrow, in the back country.' },
    { id: 'wheal', map: 'greymoor', kind: 'mine', name: 'WHEAL GREY', place: 'WHEAL GREY (GREYMOOR)', at: [21, 24], up: [66, 34], foes: ['shade', 'wisp', 'rat'], room: 'THE DROWNED LEVEL',
      clue: ['wheal_plan', 'THE DRAINAGE PLAN', 'A plan of Wheal Grey, 1951. Its lowest level runs under Lower Greymoor. In pencil: "STOP THE PUMPS ON THE 14TH. THE VILLAGE WILL SETTLE. ACCOUNT TO BE CARRIED FORWARD." The village drowned on the 15th.',
        ['A mine plan in a drowned drawer, the ink run but the pencil not. The lowest level of Wheal Grey goes out under the village, house by house, each one numbered.', '"STOP THE PUMPS ON THE 14TH. THE VILLAGE WILL SETTLE. ACCOUNT TO BE CARRIED FORWARD."']],
      pair: 'sexton_list', hyp: ['h_wheal', 'LOWER GREYMOOR WAS DROWNED ON A DATE', 'Nobody flooded the village. They stopped pumping the mine under it, on a day chosen in advance, to collect on a ledger. The dead are still carried on the books.'], where: 'North-west of the standing stones, on Greymoor.' },
    { id: 'glassmine', map: 'harrow', kind: 'mine', name: 'THE GLASS WORKINGS', place: 'THE GLASS WORKINGS (THE DRY LAKE)', at: [121, 24], up: [56, 9], foes: ['decon', 'rat', 'rangeguard'], room: 'THE SORTING TABLE',
      clue: ['glass_assay', 'THE ASSAY SHEETS', 'The 1983 test fused the dry lake to glass a yard deep, and they mined it. The assay: the glass "holds the carrier"; a chip the size of a tooth hums for forty years. Shipped as CALM AGGREGATE to a snack factory and a paint works.',
        ['Trays of green-black glass, graded by size, each chip humming very slightly against the next. An assay sheet: "HOLDS THE CARRIER. HALF-LIFE: 40 YRS."', 'Dispatch notes: "CALM AGGREGATE. TO: NUTRIMAX (FOOD GRADE). TO: AVALON DECORATIVE PAINTS (FINE)."']],
      pair: 'harrow_film', hyp: ['h_glass', 'THE TEST MADE SOMETHING, AND THEY MINED IT', 'The carrier test left a lake of glass that hums. It was dug up and ground into the cereal and the paint. The hum is not only broadcast. It is in the walls and it is in breakfast.'], where: 'On the north-west rim of the dry lake, on the Pale Harrow.' },
    { id: 'silorow', map: 'airbase', kind: 'bunker', theme: 'military', name: 'SILO ROW', place: 'SILO ROW (HIGHVEIL)', at: [13, 76], up: [14, 12], foes: ['agent', 'armedcop', 'officer'], room: 'THE MIXING GALLERY',
      clue: ['silo_gauge', 'THE SILO GAUGES', 'Six missile silos under Highveil, the missiles long gone, each full to the brim: "CALM-7, RESERVE. 40 YEARS AT CURRENT DOSE." A seventh gauge: "UNDILUTED. FOR THE DAY THEY STOP BEING CALM."',
        ['A gallery over six silo mouths. No missiles. Each shaft is full of something the colour of weak tea, to within a yard of the lip. A gauge on each: "CALM-7. RESERVE."', 'A seventh gauge, by itself, behind glass: "UNDILUTED. FOR THE DAY THEY STOP BEING CALM."']],
      pair: 'spray_manifest', hyp: ['h_silos', 'FORTY YEARS OF IT, ALREADY IN THE GROUND', 'What Highveil sprays on Thursdays is the trickle. Under the runway there is enough to keep the city calm until 2065, and one silo of something stronger for the day that fails.'], where: 'Just west of the tank farm, at Highveil.' },
    { id: 'shelters', map: 'acres', kind: 'bunker', name: 'THE SHELTERS', place: 'THE SHELTERS (PLEASANT ACRES)', at: [127, 110], up: [102, 45], foes: ['warden', 'intern', 'birddrone'], room: 'SHELTER 23',
      clue: ['shelter_doors', 'FOUR HUNDRED TRAPDOORS', 'Under every house in Pleasant Acres: one shelter and one trapdoor, all on a single corridor. The trapdoors bolt from the corridor side. Duty sheet: "IN THE EVENT: RESIDENTS BELOW. WARDENS ABOVE."',
        ['A corridor with a ladder every ten yards, up to a trapdoor, and a house number stencilled by each. You count to forty and stop counting. Every trapdoor has a bolt. Every bolt is on this side.', 'Shelter 23 has scratch marks on the inside of the hatch, and a fresh coat of an authorised colour over them.']],
      pair: 'acres_floorplan', hyp: ['h_shelters', 'THE ESTATE IS A HOLDING PEN', 'Four hundred identical houses over four hundred identical cellars that lock from outside. Pleasant Acres is not where people live. It is where they are kept until wanted.'], where: 'North-west of the round lake, in Pleasant Acres.' },
    { id: 'contshelter', map: 'district', kind: 'bunker', name: 'CONTINUITY SHELTER G', place: 'CONTINUITY SHELTER G (THE GRID)', at: [160, 56], up: [104, 73], foes: ['suit', 'guard', 'drone'], room: 'THE SEATING PLAN',
      clue: ['cont_seats', 'THE SEATING PLAN', 'A shelter for four hundred under the Grid, the beds made, a name on every pillow: the Board, their dogs, one hairdresser. A column headed THE CITY has a single entry: "NOT APPLICABLE."',
        ['A dormitory for four hundred. Every bed made. Every pillow has a card: board members, deputies, dogs by name, "HAIRDRESSER (1)".', 'On the wall, a plan with a column for THE CITY. It has one entry, typed, initialled twelve times: "NOT APPLICABLE."']],
      pair: 'head_office', hyp: ['h_continuity', 'THERE IS A PLAN FOR AFTERWARDS, AND YOU ARE NOT IN IT', 'The bank was opened against "one city, as yet unbuilt". Under the Grid are the beds for the people who will collect on it. The loan falls due, and they have packed.'], where: 'On the east edge of the Grid, about halfway down.' },
    { id: 'quietpass', map: 'avalon', kind: 'tunnel', theme: 'exec', name: 'THE QUIET PASSAGES', place: 'THE QUIET PASSAGES (MIDTOWN)', at: [230, 70], up: [172, 60], foes: ['suit', 'mib', 'guard'], room: 'THE CLOAKROOM', word: 'ASK LESS',
      clue: ['pass_pegs', 'THE CLOAKROOM PEGS', 'A carpeted tunnel from City Hall to the tower to the Lodge to the closed bank. Halfway, a cloakroom: twelve pegs, twelve brass plates, twelve coats. By the dust on the street doors, nobody on the Board has used a pavement since 1999.',
        ['Carpet. Underground. A cloakroom with twelve pegs and a brass plate over each: THE BOARD. Twelve coats, all the same grey, still warm.', 'A sign: "CITY HALL 4 MIN. TOWER 6 MIN. LODGE 3 MIN. BANK (CLOSED) 2 MIN." The stairs up to the street have a rope across them, and a grey fur of dust.']],
      pair: 'board_charter', hyp: ['h_passages', 'THE BOARD NEVER WALKS ON THE STREET', 'They own the station, the snacks, the mall and the clouds, and they have not stood under their own sky in twenty-five years. Whatever is in the air up here, they do not breathe it.'], where: 'In the alley off the south street of Midtown, between the station house and ANTENNAS.' },
    { id: 'blackline', map: 'zone51', kind: 'tunnel', theme: 'military', name: 'THE BLACK LINE', place: 'THE BLACK LINE (ZONE 51)', at: [23, 66], up: [16, 9], foes: ['mib', 'grey', 'rangeguard'], room: 'THE ARRIVALS HALL', word: 'RESERVED HOUR',
      clue: ['line_board', 'THE ARRIVALS BOARD', 'A railway under Zone 51 that is on no map. One platform, one service: "FROM: THE SEAM. ARRIVES: THE RESERVED HOUR. PASSENGERS: SEE GUEST LIST." The guest list has more than one name on it now.',
        ['A platform, tiled, clean, lit. One track, and it comes out of bare rock with no tunnel behind it. An arrivals board with a single line: "FROM: THE SEAM. ARRIVES: THE RESERVED HOUR."', 'A clipboard on a hook: GUEST 2. GUEST 3. GUEST 4. "PRESENT. CALM." The ink on the last one is still wet.']],
      pair: 'z51_guestlog', hyp: ['h_blackline', 'MORE OF THEM HAVE ALREADY ARRIVED', 'Guest 1 checked out and said they would be back for the others. They do not need the sky to open. There is a platform under the base, and a train that comes in the hour the clocks skip.'], where: 'At the west end of the flight line, north of Base HQ, in Zone 51.' },
    { id: 'vergerwalk', map: 'hallam', kind: 'tunnel', name: 'THE VERGERS\' WALK', place: 'THE VERGERS\' WALK (HALLAM)', at: [66, 44], up: [11, 9], foes: ['verger', 'cogman', 'knifer'], room: 'THE PATTERN STORE', word: 'BATCH NINE',
      clue: ['walk_moulds', 'THE MOULDS', 'Under Hallam\'s market square: the moulds. Gargoyles, worn steps, a Norman arch, each stamped BATCH 9. A work order: "AGE TO 800 YEARS. TEA, SOOT, A SMALL HAMMER." The medieval tunnels are poured concrete with brick-pattern paper on.',
        ['Racks of rubber moulds, each as big as a door: a gargoyle, a worn doorstep with the dip already in it, half a Norman arch. BATCH 9, BATCH 9, BATCH 9.', 'A work order pinned to the rack: "AGE TO 800 YEARS. TEA, SOOT, A SMALL HAMMER." The wall behind it is brick. You pick at a corner. It is wallpaper.']],
      pair: 'hallam_stone', hyp: ['h_moulds', 'HALLAM WAS CAST, NOT BUILT', 'There is no old town. There is a set of moulds and a team with tea and soot, and eight hundred years were poured in the spring of 1983, the same season as the cable.'], where: 'At the north-west corner of the market square, in Hallam.' },
    { id: 'tidecaves', map: 'lowebay', kind: 'cave', theme: 'atlantis', name: 'THE TIDE CAVES', place: 'THE TIDE CAVES (LOWE BAY)', at: [90, 78], up: [81, 9], foes: ['engager', 'knifer', 'crab'], room: 'THE ENGINE CAVE',
      clue: ['tide_engine', 'THE TIDE ENGINE', 'In a sea cave under the pier: four sluice gates the size of houses and an engine to work them. A brass plate: "THE SEA IS LET IN AT 13:20 AND LET OUT AT 19:30." Beyond the gates the real sea is a long way down, and perfectly still.',
        ['Four iron gates, each the size of a house, and an engine with a flywheel taller than you. A brass plate: "TIDAL AUTHORITY. THE SEA IS LET IN AT 13:20 AND LET OUT AT 19:30."', 'There is a gap between the third gate and the rock. You look through. The sea is a long way down, black, and flat as a table. It is not coming in. It never has.']],
      pair: 'sluice_log', hyp: ['h_tideengine', 'THE BAY IS A TANK', 'Lowe Bay has no tide. It has four gates and a timetable. The water on the beach is let in for the afternoon and taken away again, and the real sea is kept somewhere else.'], where: 'On the seafront at Lowe Bay, at the head of the pier.' },
    { id: 'crater', map: 'moonset', kind: 'cave', name: 'THE REAL CRATER', place: 'THE REAL CRATER (THE BACKLOT)', at: [32, 20], up: [79, 12], foes: ['analyst', 'mib', 'officer'], room: 'THE SAMPLE CAVE',
      clue: ['crater_rock', 'THE REAL ROCK', 'Under the plaster moon is a cave, and in it a crate: "LUNAR SAMPLE, GENUINE. RETURNED 1984." So somebody went. A note in the lid: "We went. What we found asked us not to show it. The set was built the same week."',
        ['A cave under the set, and a crate with customs seals in three languages. "LUNAR SAMPLE, GENUINE. RETURNED 1984." The rock inside is grey and ordinary and very slightly warm.', 'A note taped inside the lid: "We went. What we found asked us not to show it. The set was built the same week. Pay the actors."']],
      pair: 'moon_payroll', hyp: ['h_crater', 'THEY FAKED IT BECAUSE THEY WENT', 'The landing was staged with actors and six tonnes of dust, and it was staged to cover a real one. Something up there asked not to be filmed, and they agreed.'], where: 'At the north-west corner of the moon set, on the Backlot.' },
    { id: 'coldcaves', map: 'bramwick', kind: 'cave', theme: 'ice', name: 'THE COLD CAVES', place: 'THE COLD CAVES (BRAMWICK)', at: [62, 50], up: [11, 9], foes: ['agent', 'analyst', 'mib'], room: 'THE ICE HOUSE',
      clue: ['cold_racks', 'THE ICE HOUSE RACKS', 'Racks of vials in a cave under Bramwick, kept at two degrees, a town\'s name on each rack. BRAMWICK is empty. The next rack along is full. It says NEW AVALON, and the date on it is this winter.',
        ['A cave lined with frost and steel racking. Vials, thousands, in trays. Every rack has a town\'s name on a card. The BRAMWICK rack is empty, wiped down, done.', 'The next rack is full to the top. The card says NEW AVALON. Under it: "ROLL-OUT: THIS WINTER. VIA: THE USUAL CLINICS."']],
      pair: 'bram_ledger', hyp: ['h_coldcaves', 'BRAMWICK WAS THE TRIAL, AND THE CITY IS NEXT', 'Everybody in Bramwick used to live somewhere else, and none of them remember moving. That was the test. The same shot is racked and labelled for New Avalon, for this winter.'], where: 'On the west edge of Town Hall Square, in Bramwick.' },
    { id: 'glowdrains', map: 'flats', kind: 'sewer', name: 'THE GLOW DRAINS', place: 'THE GLOW DRAINS (THE FLATS)', at: [74, 57], up: [26, 9], foes: ['knifer', 'engager', 'rat'], room: 'THE DOSING WEIR',
      clue: ['drain_dose', 'THE DOSING WEIR', 'Where the Glowworks outfall meets the Flats\' water main, somebody built a weir and a brass meter: "DOMESTIC SUPPLY. GLOW: 2 PARTS PER MILLION. ENOUGH TO WANT IT. NOT ENOUGH TO KNOW WHY."',
        ['Two pipes meet here: a clean one stencilled DOMESTIC, and one from the Glowworks that drips faintly green. Between them, a little weir and a brass meter, lovingly made.', '"GLOW: 2 PARTS PER MILLION. ENOUGH TO WANT IT. NOT ENOUGH TO KNOW WHY." The needle has not moved in years.']],
      pair: 'glow_drum', hyp: ['h_drains', 'THE FLATS ARE DOSED THROUGH THE TAPS', 'Nobody on the Flats chose GLOW. It is in the kettle and the bath, two parts in a million, and has been since before the first dealer. The dealers are there so it looks like a choice.'], where: 'On the Flats road, just north of the trailer park.' },
    { id: 'custody', map: 'precinct', kind: 'sewer', name: 'THE CUSTODY DRAIN', place: 'THE CUSTODY DRAIN (THE PRECINCT)', at: [92, 50], up: [67, 10], foes: ['officer', 'armedcop', 'lizcop'], room: 'THE HOLDING TANK',
      clue: ['drain_tags', 'THE WRISTBANDS', 'A storm drain under the cells with benches bolted along it and a drift of paper wristbands on the floor: a name, and "TRANSFERRED: CONTINUITY." None was ever booked in upstairs. The drain runs downhill, toward the Exchange.',
        ['A storm drain wide enough for a van, with benches bolted down both sides and rings in the wall above them. On the floor, a drift of paper wristbands, hundreds, trodden flat.', 'Each has a name and three words: "TRANSFERRED: CONTINUITY." You find E. MARR. You find a great many others. The water runs east.']],
      pair: 'transfer_order', hyp: ['h_custody', 'TRANSFERS LEAVE BY THE DRAIN', 'A witness transferred "for Continuity" does not go out through the front desk, so nobody can say they saw her go. She is walked down a drain, east, under the street, and is never booked in anywhere.'], where: 'North-west of the motor pool, at the Precinct.' },
  ];

  const kit = (map, at) => ({ map, at, st: { items: { bat: true, flashlight: true, hat: true, camera: true, lockpicks: true, jack: true }, flags: { day: true }, maxHp: 16, weapon: 'bat' } });
  for (const L of LAYERS) {
    const K = KIND[L.kind], M = D.maps[L.map], id = L.id, [x, y] = L.at, [ux, uy] = L.up, tapF = id + '_tap', jid = id + '_junction';
    const pool = L.foes.filter(usable), f = k => pool[k % pool.length] || 'rat', rooms = K.rooms(L);
    const [cid, ctitle, ctext, clines] = L.clue;
    D.clues[cid] = { kind: 'doc', title: ctitle, text: ctext, img: 'notes' };
    D.hyps[L.hyp[0]] = { a: cid, b: L.pair, title: L.hyp[1], text: L.hyp[2], do: { obs: 3 } };
    rooms[2] = { name: L.room, gate: 'clear', clue: ['papers', 7, 6.6, cid, clines] };
    rooms.forEach((R, i) => { R.floor = K.floor; R.foes = i === 4 ? [] : i === 0 ? [f(0)] : i === 2 ? [f(0), f(1), f(2)] : [f(i), f(i + 1)]; });
    Object.assign(rooms[4], { use: ['terminal', 4, 2.4, jid, tapF], chest: ['coins:40', 10.4, 6.8, true], walls: [['ladder', 2, { k: 'exit', id: id + '_up', walk: false, to: L.map, at: id + '_far', label: 'CLIMB' }]] });
    read(id + '_sign', 'notice', 'A NOTICE', K.sign);
    read(id + '_board', L.kind === 'cave' ? 'note' : 'sign', L.kind === 'cave' ? 'A CAIRN' : 'A SIGNBOARD', K.board(L));
    M.objs.push(P(L.kind === 'cave' ? 'stone' : 'sign', x + 1.5, y + 0.5, { id: id + '_board', read: id + '_board', glint: { not: id + '_open' } }));
    if (K.exit === 'hatch') M.objs.push(P('hatch', x + 0.5, y + 0.5, { id: id + '_lid' }));   // (the lid you can see: the way down is the thing you USE)
    read(id + '_farhatch', 'note', 'A HATCH', ['A steel hatch in the ground with no handle on this side. It only opens from below. Something under it is humming, a long way down.']);
    D.scripts[id + '_lock'] = K.lock(L);
    D.scripts[jid] = [
      { if: { flag: tapF }, say: ['The trunk cabinet, open, with Socket\'s green light blinking inside it. The cable behind it is as thick as a tree trunk, and warm.'] },
      { if: { item: 'jack' }, say: ['A grey steel cabinet bolted to the wall, here, at the bottom of ' + L.name + '. "AVALON HOLDINGS. TRUNK. DO NOT."', 'A cable as thick as a tree trunk comes out of the rock, through the cabinet, and goes back into the rock. A tag on it: "1983 - DO NOT TRACE". You put the jack in.'], ui: 'route',
        pick: { hard: 3, title: 'TAP THE TRUNK', say: ['The cabinet clicks, and a small green light comes on that is not one of theirs.', 'Your phone buzzes. SOCKET: "got it. i can hear that one. it is LOUD."'], do: { set: tapF, give: 'tap' } } },
      { say: ['A grey steel cabinet bolted to the wall: "AVALON HOLDINGS. TRUNK. DO NOT." A cable as thick as a tree trunk runs through it and on into the rock, tagged "1983 - DO NOT TRACE".', 'There is a port on the front. You have nothing to put in it. A kid on Elm Block, in the city, does: ask for Socket.'] },
    ];
    D.buildLevel({ id, name: L.name, place: L.place, theme: L.theme || K.theme, dark: K.dark, lightCol: K.light, wallH: 11, music: K.music, hall: K.floor, grow: 3, noFloor: true, names: K.names,
      entry: { map: L.map, at: id + 'door', walk: false, kind: K.exit, x, y, sx: x, sy: y + 1.2, sdir: 'down', needs: { flag: id + '_open' }, deny: id + '_lock', label: 'GO DOWN' },
      rooms, done: g => !!(g.st.flags[tapF] && g.st.flags['relay_' + id]), secs: 700, kit: kit(L.map, id + 'door') });
    D.levels[D.levels.length - 1].plan.unshift({ map: L.map, obj: id + 'door', done: { flag: id + '_open' } });   // (the autopilot works the way in open first, like anybody)
    // the way up comes out somewhere else: a hatch with no handle on top
    M.objs.push(S(id + '_far', ux + 0.5, uy + 1.7, 'down'), P('hatch', ux + 0.5, uy + 0.5, { id: id + '_farhatch', read: id + '_farhatch' }), Z(id + '_nz', x - 8, y - 6, x + 8, y + 7, { set: 'near_' + id }));
    QUEST(id, L.name, { any: [{ flag: 'near_' + id }, { flag: id + '_open' }, { flag: id + '_in' }] }, [
      ['Find the way down into ' + L.name + ', and get it open.', { flag: id + '_open' }, L.where + ' ' + K.how],
      ['Go down.', { flag: id + '_in' }, 'Through the way you opened.'],
      ['Find out what this place was for.', { clue: cid }, L.room + ', part of the way in.'],
      ['Tap the trunk line for Socket.', { flag: tapF }, 'The grey cabinet in the last chamber. It wants the jack (Socket, on Elm Block, by day): turn the tiles until the signal runs from IN to OUT.'],
      ['Pull the HUM relay hidden here.', { flag: 'relay_' + id }, 'The humming box in the last chamber, by the trunk cabinet. The ladder beside it comes up somewhere else.'],
    ], true);
  }

  // ------------------------------------------------------------------ the Burrow, the feed
  if (D.forum) D.forum.threads.push({ id: 'below', board: 'cn', no: 4418901, req: { flag: 'day' }, title: 'THERE IS A WAY DOWN UNDER EVERYWHERE (collecting them)',
    op: { text: 'mines that never sold coal. shelters with the bolts on the wrong side. a railway under the desert. every one has the same grey cabinet at the bottom: AVALON HOLDINGS. TRUNK. DO NOT. post yours.' },
    posts: [{ text: 'chained shaft at the foot of mount grumble. padlock is new. the mine is not' }, { text: 'pleasant acres: steel hatch north-west of the lake, no handle, just a port. something like a phone socket' },
      { text: 'there is a kid on elm block who can open those. she is eleven. she is the best there is and she has a bedtime' }, { text: 'hallam market square, steps down to a door with a letter wheel on it. the "medieval" tunnels smell of wet concrete' },
      { text: 'the lids in the flats have number wheels on. three of the numbers are worn shiny. you do the maths' }, { text: 'if you find a crack in a rock with a draught coming out of it, hold your hand there. some of this country is on hinges' },
      { text: 'do not put your ear on the cable. i did. it said my name' }] });
  if (D.feed) D.feed.push(
    { a: 'city', t: 'WATER BOARD: residents are reminded that manholes are not doors. Most manholes are not doors.', req: { flag: 'socket_exam' } },
    { a: 'city', t: 'AVALON HOLDINGS (FACILITIES): several junction cabinets have reported "a small green light". There is no small green light. Do not look for the small green light.', req: { flag: 'trunk_3' } });
})(typeof window !== 'undefined' ? window : globalThis);
