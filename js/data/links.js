// ============================================================================
// THE RABBIT HOLE: how the new branches tie together. Every level here hands you two pieces of
// evidence of its own, and the pieces also fit across levels: the faces fit the gala, the numbers fit
// the HUM's timetable, the snow fits the forecast, the cows fit the Triangle. Put enough of them
// together and they all point the same way: west, past the sea, at an edge, with a door in it.
// Also: the tasks list for each branch, the forum threads that start them, and what Dana makes of it.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA;
  const Q = (id, title, req, steps, side) => D.quests.push({ id, title, req, side: !!side, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });

  // ------------------------------------------------------------------ theories that cross branches
  Object.assign(D.hyps, {
    x_faces: { a: 'mask_order', b: 'guest_list', title: 'THE GALA IS A FITTING', text: 'Glassmoor\'s two hundred guests all wear faces from the same factory as the shapeshifters on Main St. The Long Table is the factory\'s best customer.', do: { set: 'link_faces', obs: 3 } },
    x_family: { a: 'family_tree', b: 'initiation_scroll', title: 'THE SECRET SOCIETY IS A FAMILY DINNER', text: 'The Lodge\'s initiation ends at "dinner (see the Long Table)", and the Long Table is a branch of the Coldblood family tree. The oldest secret society in the county is a family that never eats together.', do: { set: 'link_family', obs: 3 } },
    x_neighbours: { a: 'neighbours_file', b: 'mask_catalog', title: 'THE NEIGHBOURS BUY LOCAL', text: 'The jogger, the postman, the tourist: every face you knocked off in the city is in the factory\'s spring catalogue. "The Neighbour (bestseller)".', do: { set: 'link_neighbours', obs: 2 } },
    x_timetable: { a: 'hum_schedule', b: 'numbers', title: 'STATION NINE KEEPS THE HUM ON TIME', text: 'The Bureau\'s timetable and the marsh shack\'s numbers are the same thing. Every night a calm voice reads the HUM\'s schedule to every relay in the county.', do: { set: 'link_timetable', obs: 3 } },
    x_tested: { a: 'calm_trials', b: 'hum_schedule', title: 'THE HUM WAS TESTED, THEN TIMETABLED', text: 'Forty volunteers under St. Wakefield\'s in 1982; the whole city on a timetable by 1983. Same tone. Same calm. Bigger room.', do: { set: 'link_tested', obs: 3 } },
    x_busy: { a: 'listening_log', b: 'host_card', title: 'SOMEBODY WANTS YOU TO KEEP DIGGING', text: '"Keep him busy. Give him a mystery a week." And at Glassmoor, a chair saved for whoever gets this far. You are not slipping through the cracks. You are being walked through them.', do: { set: 'link_busy', obs: 6 } },
    x_trails: { a: 'sky_paste', b: 'seam_coords', title: 'THE TRAILS PATCH THE SEAM', text: 'Every trail over the county runs to one place: the seam above Array 7. The refinery paints it, the array holds it, the planes go back and forth with the paste.', do: { set: 'link_trails', obs: 3 } },
    x_snow: { a: 'snow_invoice', b: 'forecast_book', title: 'THE FORECAST ORDERS THE SNOW', text: 'The tower forecasts snow on Mount Grumble, so a machine under the mountain makes snow, so the forecast comes true. A forecast that is never wrong is not a forecast.', do: { set: 'link_snow', obs: 2 } },
    x_visitors: { a: 'thank_you_note', b: 'lost_found', title: 'THE VISITORS GO HOME THROUGH THE TRIANGLE', text: 'The Visitors leave Quiet Acres "the usual way, out past the islands, where the fog is". The Triangle\'s lost-and-found is full of borrowed cows. Both are tagged THURSDAY.', do: { set: 'link_visitors', obs: 3 } },
    x_missing: { a: 'dead_letters', b: 'village_census', title: 'THE MISSING ARE JUST AWAY', text: 'Every face on the city\'s MISSING posters lives in Little Avalon, happy, out of range of the HUM. Their letters home are on a shelf in Midtown, held by order.', do: { set: 'link_missing', obs: -3 } },
    x_lottie: { a: 'family_tree', b: 'lottie_photos', title: 'SHE WAS HERE FIRST', text: 'The family tree calls Lottie "the help". Four hundred years of headlines call her a monster. She is the oldest resident of the county, and she just wanted to be left alone.', do: { set: 'link_lottie', obs: -3 } },
    x_edge: { a: 'farsight_sketch', b: 'star_drift', title: 'THE WORLD HAS AN EDGE', text: 'A remote viewer drew a wall of ice at the end of the sea, with the sky stopping above it. An astronomer photographed the sky being slid along every Thursday. They never met. They saw the same thing.', do: { set: 'edge_known', obs: 8 } },
    x_door: { a: 'thursday_tag', b: 'sky_seam_chart', title: 'THERE IS A DOOR IN THE MARGIN', text: 'The Triangle tags everything "return to the edge: the wall, past the sea, door 1". The sky chart ends at a margin, not a horizon. Somewhere west, the world has a back door.', do: { set: 'edge_door', obs: 6 } },
  });

  // ------------------------------------------------------------------ the TASKS list, one per branch
  Q('facetrade', 'THE FACE TRADE', { any: [{ flag: 'seen_eastfields' }, { clue: 'neighbours_file' }, { flag: 'nb1' }, { flag: 'met_dinercook' }] }, [
    ['Find the factory with no name.', { flag: 'maskworks_in' }, 'In the back country\'s east fields, north of the road: a warehouse with a blank sign.'],
    ['Stop the Face Tailor.', { flag: 'maskworks_boss' }, 'At the back of the factory, past dispatch.'],
    ['Crash the family reunion.', { flag: 'reunion_in' }, 'The pavilion on the island in Lake Merrow, at the end of the pier. Family only: wear the lizard mask from the factory.'],
    ['Face the Matriarch.', { flag: 'reunion_boss' }, 'At the High Table, past the lawn, the terrace, the family tree and the eggs. Don\'t hit the guards unless you mean it.'],
    ['Work out where the faces come from.', { hyp: 'h_faces' }, 'The factory\'s catalogue and its dispatch book, on your board.'],
    ['Work out what the family is.', { hyp: 'h_reunion' }, 'The family tree and the Matriarch\'s toast, on your board.'],
  ]);
  Q('longtable', 'THE LONG TABLE', { any: [{ flag: 'seen_glassmoor' }, { item: 'invite' }, { flag: 'relay_lodge' }] }, [
    ['Find an invitation to Glassmoor.', { item: 'invite' }, 'Lost letters end up at the Dead Letter Office: the old General Post Office on Harbor Ave, in Midtown.'],
    ['Show it to the Glassmoor gatekeeper.', { flag: 'glassmoor_ok' }, 'At the gate at the top of the stairs up the Glassmoor hill, in the back country\'s north-east.'],
    ['Meet the Host.', { flag: 'manor_boss' }, 'In the study at the end of the manor, past the ballroom, the Long Table, the gallery and the archive.'],
    ['Go under the Lodge.', { flag: 'undercroft_in' }, 'In the Lodge of the Level (Old Town), a flagstone in the corner is not quite level. The Lodge compass shows it.'],
    ['Reach the Keystone.', { flag: 'undercroft_boss' }, 'At the bottom of the three trials.'],
    ['Work out what the Long Table is.', { hyp: 'x_family' }, 'The Coldblood family tree and the Lodge\'s initiation scroll, on your board.'],
  ]);
  Q('listeners', 'THE LISTENERS', { any: [{ flag: 'rescued' }, { flag: 'country_in' }, { flag: 'know_hq' }] }, [
    ['Get into the florist\'s van on Main St.', { flag: 'bureau_in' }, 'Parked on Main St near your block, engine running, for three years. The back doors take a hobby lockpick.'],
    ['Silence the Big Ear.', { flag: 'bureau_boss' }, 'At the bottom of the Bureau, past the switchboard.'],
    ['Find Station Nine.', { flag: 'numbers_in' }, 'The shack in the back country marsh, south-west, along the boardwalk.'],
    ['Match the timetable to the numbers.', { hyp: 'x_timetable' }, 'The Bureau\'s HUM timetable and Station Nine\'s numbers, on your board.'],
  ]);
  Q('wakefield', 'ST. WAKEFIELD\'S', { any: [{ flag: 'seen_southroad' }, { flag: 'met_lav_pike' }] }, [
    ['Get into the closed hospital.', { flag: 'wakefield_in' }, 'On the back country\'s south road. The doors are boarded: bring a crowbar.'],
    ['Deal with the Night Porter.', { flag: 'wakefield_boss' }, 'At the night desk, at the end of the wards.'],
    ['Go downstairs.', { flag: 'calm_in' }, 'The stairs behind the night desk.'],
    ['Stop Dr. Hush.', { flag: 'calm_boss' }, 'In the Hush Room, at the bottom of the Calm Institute.'],
    ['Work out what was tested here.', { hyp: 'x_tested' }, 'The 1982 trial results and the Bureau\'s HUM timetable, on your board.'],
  ]);
  Q('farsight', 'PROJECT FARSIGHT', { any: [{ flag: 'seen_village' }, { flag: 'met_lav_ted' }] }, [
    ['Get into the county seed bank.', { flag: 'farsight_in' }, 'In Little Avalon. The lock is a plate of symbols: a decoder ring reads it.'],
    ['Find out what the viewers saw.', { flag: 'farsight_boss' }, 'The Far-Seer is in the Far Room, at the back.'],
    ['Climb to the Observatory.', { flag: 'observatory_in' }, 'At the summit of Mount Grumble, four tiers up.'],
    ['Put the sketch and the star plates together.', { hyp: 'x_edge' }, 'Viewer 7\'s sketch and the astronomer\'s Thursday plates, on your board.'],
  ]);
  Q('trails', 'CHEMTRAILS', { any: [{ flag: 'met_skywatcher' }, { flag: 'seen_array' }, { flag: 'know_hq' }] }, [
    ['Get into Array 7.', { flag: 'array7_in' }, 'The fenced antenna field south of the back country road. The hut takes an Avalon Holdings lanyard.'],
    ['Shut down the Storm Coil.', { flag: 'array7_boss' }, 'In the storm room at the end. It carries the Weather Tower card.'],
    ['Get into the refinery.', { flag: 'refinery_in' }, 'Avalon Contrail Co., on the south road. Bring a gas mask.'],
    ['Stop the Mixer.', { flag: 'refinery_boss' }, 'In the mixing room, past the loading bay.'],
    ['Climb the Weather Tower.', { flag: 'weathertower_in' }, 'The tall tower in the east fields. The door takes the card from Array 7.'],
    ['Reach the Forecaster on the roof.', { flag: 'weathertower_boss' }, 'Seven floors of weather, then the roof.'],
    ['Work out what the trails are.', { hyp: 'x_trails' }, 'The refinery\'s sky paste and Array 7\'s chart of the seam, on your board.'],
  ]);
  Q('cryptids', 'THE BACK COUNTRY\'S RESIDENTS', { flag: 'country_in' }, [
    ['Ask the farmer about the lights.', { flag: 'met_farmer' }, 'At Quiet Acres, the ranch in the west.'],
    ['See what\'s in the barn.', { flag: 'barn_boss' }, 'The barn at Quiet Acres is bigger inside. The Herdsman is at the far end.'],
    ['Meet the Neighbour.', { flag: 'met_neighbour' }, 'In the survey hut on Mount Grumble\'s third tier.'],
    ['Switch off the Snow Machine.', { flag: 'icecaves_boss' }, 'Deep in the ice caves behind the hut.'],
    ['Say hello to Lottie.', { flag: 'met_lottie' }, 'On the west shore of Lake Merrow. Don\'t take a picture.'],
    ['Visit Lottie\'s house.', { flag: 'lakehouse_in' }, 'On the north shore of the lake.'],
  ], true);
  Q('triangle', 'THE AVALON TRIANGLE', { any: [{ clue: 'triangle_coords' }, { item: 'weatherremote' }, { clue: 'thank_you_note' }] }, [
    ['Find out where the Triangle is.', { clue: 'triangle_coords' }, 'Station Nine, the shack in the back country marsh, reads it out on Thursdays.'],
    ['Find something that clears fog.', { item: 'weatherremote' }, 'The Forecaster on the roof of the Weather Tower has a remote.'],
    ['Row out from the Outer Islands.', { flag: 'triangle_in' }, 'Margo keeps a rowboat on the west side of the islands pier.'],
    ['Calm the Maelstrom.', { flag: 'triangle_boss' }, 'In the eye of the Triangle, past the lost and found.'],
    ['Follow the cows.', { hyp: 'x_visitors' }, 'The Visitors\' thank-you note (in the barn) and the Triangle\'s lost and found, on your board.'],
  ]);
  Q('deadletters', 'DEAD LETTERS', { any: [{ flag: 'met_lav_rosa' }, { flag: 'midtown_in' }, { flag: 'seen_village' }] }, [
    ['Find out where the letters go.', { flag: 'deadletter_in' }, 'The General Post Office on Harbor Ave, in Midtown.'],
    ['Return to sender.', { flag: 'deadletter_boss' }, 'At the incinerator that never burns, at the back.'],
    ['Find the missing.', { hyp: 'x_missing' }, 'The letters to the missing and the Little Avalon census (ask the mayor), on your board.'],
  ], true);
  Q('bigger', 'THE BIGGER PICTURE', { any: [{ hyp: 'x_faces' }, { hyp: 'x_timetable' }, { hyp: 'x_trails' }, { hyp: 'x_visitors' }, { hyp: 'x_edge' }] }, [
    ['Connect the faces to the gala.', { hyp: 'x_faces' }, 'The factory\'s dispatch book and Glassmoor\'s seating plan.'],
    ['Connect the snow to the forecast.', { hyp: 'x_snow' }, 'The snow invoice (ice caves) and the forecast book (Weather Tower).'],
    ['Ask who keeps you busy.', { hyp: 'x_busy' }, 'Your file from the Bureau of Listening and the place card from Glassmoor.'],
    ['See the edge.', { hyp: 'x_edge' }, 'Project Farsight\'s sketch and the Observatory\'s plates.'],
    ['Find the door.', { hyp: 'x_door' }, 'The Triangle\'s Thursday tag and the Observatory\'s sky chart.'],
    ['Tell Dana.', { flag: 'edge_told' }, 'She is at your apartment, once you have got her out of WAVE 9.'],
  ], true);

  // ------------------------------------------------------------------ Dana's take
  D.scripts.danahome.unshift(
    { if: { flag: ['edge_known', 'edge_door'], not: 'edge_told' }, who: 'DANA VOX', say: ['A wall of ice past the sea. A sky that slides on Thursdays. A lost-and-found that returns things "to the edge, door 1".', 'And a file that says somebody has been keeping you BUSY. A mystery a week, so you never look at the tower. Then a chair saved for whoever gets this far.', 'I think the rabbit hole has a bottom. I think it has a door. And I think somebody has been waiting for you to knock.'], do: { set: 'edge_told', obs: 4 } },
    { if: { flag: 'link_busy', not: 'dana_busy' }, who: 'DANA VOX', say: ['"Keep him busy." They wrote that about YOU. And it worked, didn\'t it? We both kept digging. Exactly where they pointed.', 'Doesn\'t mean we stop. Means we start choosing which holes.'], do: { set: 'dana_busy' } },
    { if: { flag: 'know_masks', not: 'dana_masks' }, who: 'DANA VOX', say: ['A FACE FACTORY. Delivering on Thursdays. To a gala, a family reunion and Human Resources.', 'You know what the scariest part is? They pay their invoices on time.'], do: { set: 'dana_masks' } },
  );

  // ------------------------------------------------------------------ the forum: leads into every branch
  D.forum.threads.push(
    { id: 'faces', board: 'lz', no: 4418101, title: 'my postman\'s face FELL OFF', onRead: { set: 'read_neighbours' },
      op: { text: 'i tapped him on the shoulder to say thanks and his whole face came off in my hand. like a mask. underneath: SCALES. he said "rude" and walked off without it.\ni still have the face. it\'s smiling. it won\'t stop smiling' },
      posts: [
        { text: 'happens. they live here. there are at least six on the pavements downtown. main st, old town, the stacks, harbor ave, central ave' },
        { text: 'one hit and the face comes off. don\'t ask how i know' },
        { text: 'reptilian vision glasses show their eyes. yellow. blinking sideways' },
        { text: 'the faces come from somewhere. a truck comes in from the back country every thursday. boxes say FACES - HUMAN - ASSORTED' },
      ] },
    { id: 'county', board: 'lc', no: 4418102, title: 'anyone been past the county road?',
      op: { text: 'far west end of avalon woods there\'s a dirt road out of the city. past it: a diner, a village, a mountain with snow ON IT in JULY\nnobody i know has ever been. bring a flashlight, the woods are pitch black' },
      posts: [
        { text: 'the LAST STOP DINER. the cook knows everything. coffee is free if you tell him something weird' },
        { text: 'my aunt went to a village out there called little avalon. she\'s on a missing poster. she sends postcards that never arrive' },
        { req: { flag: 'country_in' }, text: 'been. there\'s a mansion on a hill, a factory with no sign, a tower that WRITES THE WEATHER and a lake with something in it. 10/10 would get lost again' },
      ] },
    { id: 'van', board: 'lc', no: 4418103, title: 'the florist van on main st',
      op: { text: 'there is a florist van parked on main st near elm block. it has been there THREE YEARS. engine running. nobody has ever bought a flower from it\nthere is an antenna on the roof the size of a bike', img: 'van' },
      posts: [
        { text: 'the back door lock is a joke. kwik stop hobby picks would do it' },
        { text: 'i put my ear to it once. it was listening back' },
        { req: { flag: 'bureau_boss' }, text: 'OP here. the van is gone. a bunch of tapes were left on the kerb. one had my name on it. it was just me ordering pizza for 6 hours' },
      ] },
    { id: 'wakefieldlights', board: 'cn', no: 4418104, req: { flag: 'country_in' }, title: 'st wakefield\'s still has the lights on',
      op: { text: 'closed in 1983. power should be off. lights are on every night. you can see things floating past the windows. GHOSTS?' },
      posts: [
        { text: 'ghosts don\'t flicker at 24 frames a second' },
        { text: 'there was a "calm institute" there in 82. my uncle volunteered. 40 dollars and a sandwich. he says it was the best sandwich ever made. it was cheese' },
        { text: 'doors are boarded. you\'d need a crowbar' },
      ] },
    { id: 'numbersmarsh', board: 'tin', no: 4418105, req: { flag: 'country_in' }, title: 'numbers station in the back country marsh',
      op: { text: 'shortwave, every night, a woman reads numbers. 3 3 3 1 9 8 3. same every night. except thursdays. thursdays are different', img: 'static' },
      posts: [
        { text: 'there\'s a shack in the marsh with a mast. STATION NINE. boardwalk from the road' },
        { text: '333 1983. you\'re telling me that\'s a coincidence' },
        { text: 'the thursday numbers are coordinates. out past the outer islands. right in the fog' },
      ] },
    { id: 'eleventrails', board: 'ufo', no: 4418106, req: { flag: 'country_in' }, title: 'ELEVEN trails this morning over the back country',
      op: { text: 'counted eleven. all from the refinery on the south road. all go to the SAME SPOT above the antenna field. then back. every day. before lunch', img: 'lights' },
      posts: [
        { text: 'the antenna field is ARRAY 7. avalon holdings staff only. they wear lanyards' },
        { text: 'there\'s a weird patch in the sky right over it. the blue doesn\'t match' },
        { text: 'the weather tower in the east fields is never wrong. NEVER. how is a forecast never wrong' },
      ] },
    { id: 'lakemonster', board: 'cn', no: 4418107, req: { flag: 'seen_lake' }, title: 'LAKE MERROW MONSTER PHOTO (100% REAL)',
      op: { text: 'got her. finally. look at this. LOOK AT IT', img: 'pigeon' },
      posts: [
        { text: 'that\'s a blur' },
        { text: 'every photo of her is a blur. she waves. people panic. the camera shakes' },
        { req: { flag: 'met_lottie' }, text: 'i talked to her. she\'s nice. her favourite pie is cherry. leave her alone' },
      ] },
    { id: 'edgethread', board: 'ufo', no: 4418108, req: { hyp: 'x_edge' }, title: 'the horizon has a CORNER',
      op: { text: 'from the top of mount grumble, look west, past the sea. the horizon is too straight. at the far end it turns. horizons don\'t turn\nsomething is out there. a wall. ice. very high' },
      posts: [
        { text: 'the stars slide 2 degrees on thursdays. the astronomer up there has 40 years of plates' },
        { text: 'stop. you\'re going to make them notice you' },
        { text: 'they noticed him a long time ago. they saved him a chair' },
        { req: { hyp: 'x_door' }, text: 'there\'s a door. "the wall, past the sea, door 1". everything lost goes there on thursdays. somebody\'s going to have to knock' },
      ] },
  );
})(typeof window !== 'undefined' ? window : globalThis);
