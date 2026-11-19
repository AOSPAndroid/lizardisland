// ============================================================================
// THE RABBIT HOLE: CHEMTRAILS AND WEATHER, part two. Big levels, all in the Back Country.
//   ARRAY 7            the antenna field (an Avalon Holdings lanyard gets you through the hut); reward: the tower card
//   THE REFINERY       Avalon Contrail Co., where the trails are mixed (gas: bring the mask)
//   THE WEATHER TOWER  eight floors of weather, one per floor, and the Forecaster on the roof; reward: the weather remote
// The answer, in the end: the trails are patches, painted over a seam in the sky. Everything here is made up.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, CY = D.country;
  const kit = (map, at, items, flags, more) => ({ map, at, st: Object.assign({ items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 14, weapon: 'bat' }, more || {}) });
  const BIG = [26, 15];

  // ------------------------------------------------------------------ ARRAY 7
  D.buildLevel({ id: 'array7', name: 'ARRAY 7', place: 'ARRAY 7 (THE BACK COUNTRY)', theme: 'military', dark: 0.5, lightCol: '#c8f0ff', wallH: 11, room: BIG,
    scatter: [['generator', 1], ['crate', 1]],
    entry: { map: 'country', at: 'arraydoor', x: CY.array7.x, y: CY.array7.y, sx: CY.array7.x + 0.5, sy: CY.array7.y + 1.6, needs: { item: 'lanyard' }, deny: 'array7deny',
      building: Object.assign({ facade: { style: 'station', col: [120, 128, 110], sign: 'ARRAY 7', neon: '#7ef0ff' } }, CY.array7.b) },
    rooms: [
      { name: 'THE CONTROL HUT', floor: 't', foes: ['staff', 'staff'], gate: 'open',
        props: [['panel', 5, 2.2, { read: 'a7_panel' }], ['monitor', 8, 2.2, { read: 'a7_monitor' }], ['monitor', 18, 2.2], ['watercooler', 21, 2.4, { read: 'a7_cooler' }], ['cubicle', 6, 12.4, { read: 'a7_cubicle' }]], walls: [['notice', 12, { read: 'a7_notice' }]] },
      { name: 'THE COIL ROOM', floor: 'm', foes: ['tech', 'tech', 'tech', 'sparkdrone', 'sparkdrone'], gate: 'clear',
        props: [['coil', 6, 2.8, { read: 'a7_coil' }], ['coil', 19, 2.8], ['coil', 6, 12], ['coil', 19, 12]] },
      { name: 'THE AIMING ROOM', floor: 't', foes: ['tech', 'tech', 'drone', 'drone'], gate: 'sensors',
        props: [['dish', 6, 12.2, { read: 'a7_dish' }], ['dish', 19, 12.2]] },
      { name: 'THE CABLE RUN', floor: 'm', foes: ['tech', 'tech', 'tech'], gate: 'levers', levers: { order: [2, 0, 1], plaque: 'a7_plaque' },
        props: [['cable', 5, 12.4], ['cable', 20, 12.4]],
        clue: ['papers', 9, 12.6, 'array_log', ['The array\'s logbook. "Day 14,000-something. Pointed all 30 dishes at the patch over Array 7. Warmed it up. Held it shut. Clouds stayed stitched."', '"Reminder: the sky is not broken. The sky is UNDER MAINTENANCE."']] },
      { name: 'THE GENERATOR HALL', floor: 'm', foes: ['sparkdrone', 'sparkdrone', 'sparkdrone', 'tech', 'tech'], gate: 'key', chest: ['heartp', 23.6, 12.6, false],
        props: [['generator', 5, 2.4, { read: 'a7_gen' }], ['generator', 9, 2.4], ['generator', 17, 2.4], ['generator', 21, 2.4]] },
      { name: 'THE STORM ROOM', floor: 'm', props: [['coil', 6, 2.8], ['coil', 19, 2.8], ['panel', 21.6, 11.8, { read: 'a7_storm' }]],
        clue: ['papers', 20, 12.4, 'seam_coords', ['A chart of the sky over the county, gridded like a quilt. One square, right above Array 7, is drawn with a dotted line and labelled "THE SEAM (PATCHED DAILY)".', '"Patching: Avalon Contrail Co. (the refinery). Forecasting: the Weather Tower. Do NOT let the two departments talk to each other."']] },
    ],
    boss: ['stormcoil', 12.5, 5.2], reward: ['towercard', 4, 11], hyp: 'h_array', kit: kit('country', 'arraydoor', { lanyard: true }, { country_in: true }) });

  // ------------------------------------------------------------------ THE CONTRAIL REFINERY (the south road)
  D.buildLevel({ id: 'refinery', name: 'THE CONTRAIL REFINERY', place: 'AVALON CONTRAIL CO. (THE SOUTH ROAD)', theme: 'factory', dark: 0.55, lightCol: '#e0ffe8', flicker: 1, wallH: 12, room: BIG,
    scatter: [['barrel', 2], ['valve', 1]],
    entry: { map: 'country', at: 'refinerydoor', x: CY.refinery.x, y: CY.refinery.y, sx: CY.refinery.x + 0.5, sy: CY.refinery.y + 1.6, needs: { item: 'gasmask' }, deny: 'refinerydeny',
      building: Object.assign({ facade: { style: 'warehouse', col: [150, 162, 150], sign: 'AVALON CONTRAIL CO.', neon: '#9dff7a' } }, CY.refinery.b), paint: [['ht', 20, CY.refinery.b.x0, CY.refinery.b.y0, CY.refinery.b.x1, CY.refinery.b.y1]] },
    rooms: [
      { name: 'THE TANK FARM', floor: 'n', foes: ['hazmat', 'hazmat'], gate: 'open',
        props: [['vat', 6, 2.6, { read: 're_tank' }], ['vat', 19, 2.6, { read: 're_tank2' }], ['pipeend', 3, 12.4], ['barrel', 21, 12.4]], walls: [['notice', 12, { read: 're_notice' }]] },
      { name: 'THE CRACKING TOWER', floor: 'n', gas: true, foes: ['hazmat', 'hazmat', 'hazmat', 'worker', 'worker'], gate: 'clear',
        props: [['valve', 5, 2.4, { read: 're_valve' }], ['valve', 20, 2.4], ['pipeend', 5, 12.4], ['pipeend', 20, 12.4]] },
      { name: 'THE BLENDING FLOOR', floor: 'n', paint: [['z', 2, 3, 23, 4], ['z', 2, 11, 23, 12]], foes: ['hazmat', 'hazmat', 'drone', 'drone'], gate: 'levers', levers: { order: [0, 2, 1], plaque: 're_plaque' },
        props: [['vat', 4, 8, { read: 're_blend' }]] },
      { name: 'THE LAB', floor: 't', foes: ['hazmat', 'hazmat'], gate: 'sensors',
        props: [['desk2', 6, 12.2, { read: 're_lab' }], ['cabinet', 19, 12.2, { read: 're_lab2' }]],
        clue: ['papers', 21.6, 12.6, 'sky_paste', ['A tin of thick blue paste. "SKY PASTE (DAYTIME BLUE). Apply by aircraft to the underside of the sky, along the seam. Dries in four hours. Looks like a vapour trail while wet."', '"Also available: OVERCAST GREY (for Mondays), SUNSET PINK (premium)."']] },
      { name: 'THE LOADING BAY', floor: 'p', foes: ['hazmat', 'hazmat', 'hazmat', 'worker', 'worker'], gate: 'key', chest: ['heartp', 23.6, 12.6, false],
        props: [['barrel', 5, 2.4, { read: 're_barrels' }], ['barrel', 8, 2.4], ['crate', 18, 2.4], ['crate', 21, 2.4]] },
      { name: 'THE MIXING ROOM', floor: 'n', props: [['vat', 6, 2.6], ['vat', 19, 2.6, { read: 're_mixer' }]],
        clue: ['papers', 20, 12.4, 'flight_plan', ['Today\'s flight plan. "06:00: eleven aircraft depart. Route: up, then along the seam over Array 7. Apply paste. Return by lunch. Do NOT draw faces in it."', '"If anyone on the ground asks: it\'s chemtrails. They LOVE that. It is so much less boring than the truth."']] },
    ],
    boss: ['mixer', 12.5, 5.2], reward: ['heartc', 4, 11], hyp: 'h_refinery', kit: kit('country', 'refinerydoor', { gasmask: true }, { country_in: true }) });

  // ------------------------------------------------------------------ THE WEATHER TOWER (the east fields): climb it, a floor of weather at a time
  D.buildLevel({ id: 'weathertower', name: 'THE WEATHER TOWER', place: 'THE WEATHER TOWER (THE EAST FIELDS)', theme: 'sky', dark: 0.35, lightCol: '#f4f8ff', wallH: 11, room: [24, 14], cols: 2,
    entry: { map: 'country', at: 'towerdoor', x: CY.tower.x, y: CY.tower.y, sx: CY.tower.x + 0.5, sy: CY.tower.y + 1.6, needs: { item: 'towercard' }, deny: 'towerdeny',
      building: Object.assign({ facade: { style: 'station', col: [190, 200, 214], sign: 'WEATHER TOWER', neon: '#7ef0ff' } }, CY.tower.b), paint: [['ht', 88, CY.tower.b.x0, CY.tower.b.y0, CY.tower.b.x1, CY.tower.b.y1]] },
    rooms: [
      { name: 'FLOOR 1: THE LOBBY', floor: 't', foes: ['staff', 'staff'], gate: 'open', npc: ['wt_lift', 'clerk', 11.5, 3],
        props: [['reception', 5, 2.4, { read: 'wt_desk' }], ['plant', 20, 2.4], ['watercooler', 21, 11.8, { read: 'wt_cooler' }]], walls: [['notice', 16, { read: 'wt_floors' }]] },
      { name: 'FLOOR 2: RAIN', floor: 'n', foes: ['drone', 'drone', 'drone'], gate: 'clear',
        props: [['barrel', 5, 2.4, { read: 'wt_rain' }], ['barrel', 18, 2.4]] },
      { name: 'FLOOR 3: FOG', floor: 'n', dark: 0.86, foes: ['fogwisp', 'fogwisp', 'fogwisp'], gate: 'sensors',
        props: [['generator', 5, 11.6, { read: 'wt_fog' }]] },
      { name: 'FLOOR 4: HAIL', floor: 'm', foes: ['hazmat', 'hazmat', 'tech', 'tech'], gate: 'key',
        props: [['crate', 5, 2.4, { read: 'wt_hail' }], ['crate', 18, 2.4]] },
      { name: 'FLOOR 5: SUNSHINE', floor: 'P', dark: 0.08, foes: ['staff', 'staff'], gate: 'open', chest: ['heartp', 21.6, 11.6, false],
        props: [['lawnchair', 5, 2.6, { read: 'wt_sun' }], ['lawnchair', 18, 2.6], ['plant', 2.4, 11.6]],
        clue: ['papers', 6, 11.4, 'forecast_book', ['THE FORECAST BOOK. Every day for the next year, already written. "THURSDAY: fog off the south road. Lights over Quiet Acres. Snow on Mount Grumble (as ordered)."', 'It is never wrong. It is not a forecast. It is a to-do list.']] },
      { name: 'FLOOR 6: THUNDER', floor: 'm', foes: ['sparkdrone', 'sparkdrone', 'sparkdrone', 'sparkdrone'], gate: 'clear',
        props: [['coil', 5, 2.6, { read: 'wt_thunder' }], ['coil', 18, 2.6]] },
      { name: 'FLOOR 7: SNOW', floor: 'I', foes: ['frostdrone', 'frostdrone', 'snowcrew', 'snowcrew'], gate: 'levers', levers: { order: [1, 2, 0], plaque: 'wt_plaque' },
        props: [['snowpile', 5, 11.6, { read: 'wt_snow' }], ['snowpile', 18, 11.6]] },
      { name: 'THE ROOF', floor: 'P', dark: 0.2, props: [['antenna', 5, 2.6, { read: 'wt_roof' }], ['dish', 18, 2.6]],
        clue: ['papers', 18, 11.4, 'tomorrow', ['The Forecaster\'s card for tomorrow. "TOMORROW: tomorrow. Mild. Calm. A little hum."', 'Underneath, crossed out, then written again: "Do not forecast the edge. Nobody is to look at the edge."']] },
    ],
    boss: ['forecaster', 11.5, 4.8], reward: ['weatherremote', 3.6, 10.4], hyp: 'h_tower', relayAt: [21.6, 1.6], kit: kit('country', 'towerdoor', { towercard: true, lanyard: true }, { country_in: true }) });

  // ------------------------------------------------------------------ words
  Object.assign(D.scripts, {
    array7deny: [{ say: ['The hut door has a lanyard reader. "AVALON HOLDINGS STAFF ONLY. WEATHER ADJUSTMENTS (FIELD OFFICE)."', 'The man on a smoke break outside the HQ in Midtown had a lanyard.'] }],
    refinerydeny: [{ say: ['The refinery doors open on a wall of green fumes. Your eyes water before you take a step.', 'Not without a gas mask.'] }],
    towerdeny: [{ say: ['The tower door has a card reader: "ALL FLOORS: WEATHER TOWER CARD ONLY."', 'Somebody at Array 7 would have one.'] }],
    wt_lift: [{ if: { not: 'met_wt_lift' }, who: 'THE LIFT ATTENDANT', say: ['Lift\'s out. It\'s always out. Weather in the shaft.', 'Stairs it is: rain, fog, hail, sunshine, thunder, snow, then the roof. The Forecaster\'s on the roof. He knows you\'re coming. He forecast it.'], do: { set: 'met_wt_lift' } }, { who: 'THE LIFT ATTENDANT', say: ['Mind the fog on three. Take a camera. The fog hates being photographed.'] }],
  });
  Object.assign(D.reads, {
    a7_panel: { style: 'screen', title: 'A PANEL', pages: ['Thirty dials, one per dish. All pointed at the same spot in the sky. A sticky note: "IF THE BLUE STARTS PEELING, CALL THE REFINERY."'] },
    a7_monitor: { style: 'screen', title: 'A MONITOR', pages: ['A live picture of the sky over the field. In the middle, a faint line, like a crease in a bedsheet.'] },
    a7_cooler: { style: 'note', title: 'A WATER COOLER', pages: ['"WEATHER ADJUSTMENTS (FIELD OFFICE). THE WATER IS CLOUD. YES, REALLY. NO, IT\'S FINE."'] },
    a7_cubicle: { style: 'note', title: 'A CUBICLE', pages: ['A mug: "WORLD\'S OKAYEST SKY TECHNICIAN". A rota: "PATCH CHECK: EVERY THURSDAY."'] },
    a7_notice: { style: 'notice', title: 'A NOTICE', pages: ['"ARRAY 7 IS AN ATMOSPHERIC RESEARCH FACILITY. IT RESEARCHES THE ATMOSPHERE. IT DOES NOT HOLD IT TOGETHER. (IT DOES.)"'] },
    a7_coil: { style: 'plaque', title: 'A COIL', pages: ['A coil taller than you, buzzing. The air tastes of pennies. Your hair stands up and stays up, out of respect.'] },
    a7_dish: { style: 'plaque', title: 'A DISH', pages: ['A dish aimed straight up. Engraved on the rim: "STITCH 7 OF 30".'] },
    a7_plaque: { style: 'plaque', title: 'THE CABLES', pages: ['"POWER UP IN ORDER: THE GROUND, THEN THE AIR, THEN THE SKY. THE SKY LAST, ALWAYS. THE SKY DOES NOT LIKE SURPRISES."', 'Three breakers, left to right: AIR, SKY, GROUND.'] },
    a7_gen: { style: 'plaque', title: 'A GENERATOR', pages: ['"OUTPUT: 1.21 SOMETHINGS. PURPOSE: KEEP THE BLUE ON."'] },
    a7_storm: { style: 'screen', title: 'THE STORM PANEL', pages: ['"MANUAL STORM - FOR EMERGENCIES ONLY (INTRUDERS, PICNICS)".'] },
    re_tank: { style: 'note', title: 'A TANK', pages: ['"SKY PASTE (BLUE) - 40,000 GALLONS". The tank is sweating. It is also slightly too blue.'] },
    re_tank2: { style: 'note', title: 'A TANK', pages: ['"SKY PASTE (GREY, OVERCAST)". Somebody has chalked "MONDAYS" on it.'] },
    re_notice: { style: 'notice', title: 'A NOTICE', pages: ['"AVALON CONTRAIL CO.: WE MAKE THE CLOUDS YOU LOVE TO HATE."'] },
    re_valve: { style: 'note', title: 'A VALVE', pages: ['A valve labelled "OPEN FOR DRAMA". It is open.'] },
    re_plaque: { style: 'plaque', title: 'THE BLEND', pages: ['"THE BLEND GOES IN AS THE SKY GOES ON: BLUE, THEN A LITTLE GREY, THEN WHITE ON TOP."', 'Three hoppers, left to right: BLUE, WHITE, GREY.'] },
    re_blend: { style: 'note', title: 'A HOPPER', pages: ['Blue paste, grey paste, white paste, swirling. It looks exactly like an afternoon.'] },
    re_lab: { style: 'note', title: 'A LAB BENCH', pages: ['Test strips of painted sky. One says "TOO BLUE - PEOPLE WILL NOTICE". One says "PERFECT - NOBODY WILL EVER LOOK UP".'] },
    re_lab2: { style: 'paper', title: 'A CABINET', pages: ['"TRAIL SAMPLES: wet paste, 4 hours. Dries invisible. Do not let the public touch a wet trail. (They can\'t. It\'s in the sky. Still.)"'] },
    re_barrels: { style: 'note', title: 'BARRELS', pages: ['"SUNSET PINK (PREMIUM) - FOR HOLIDAYS AND WEDDINGS".'] },
    re_mixer: { style: 'note', title: 'A VAT', pages: ['The biggest vat. A ladder up its side. At the top, a sign: "NO SWIMMING (IN THE SKY)".'] },
    wt_desk: { style: 'note', title: 'RECEPTION', pages: ['"TODAY\'S WEATHER: AS PLANNED." The receptionist has left an umbrella and sunglasses, both, just in case.'] },
    wt_cooler: { style: 'note', title: 'A WATER COOLER', pages: ['The water in it is raining, very gently, upwards.'] },
    wt_floors: { style: 'notice', title: 'THE FLOORS', pages: ['"1 LOBBY - 2 RAIN - 3 FOG - 4 HAIL - 5 SUNSHINE (STAFF CANTEEN) - 6 THUNDER - 7 SNOW - ROOF: THE FORECASTER".'] },
    wt_rain: { style: 'note', title: 'A BARREL', pages: ['A barrel of rain, labelled with the date it will fall. Next Thursday, 4 p.m., Elm Park, "LIGHT, ANNOYING".'] },
    wt_fog: { style: 'note', title: 'A FOG MACHINE', pages: ['"FOG - SOUTH ROAD - THURSDAYS." The machine is making fog right now, for nobody.'] },
    wt_hail: { style: 'note', title: 'A CRATE', pages: ['Hailstones, frozen in advance, in egg boxes. "FOR THE MAYOR\'S PICNIC (AGAIN)".'] },
    wt_sun: { style: 'note', title: 'A SUN LOUNGER', pages: ['The staff canteen. Somebody is sunbathing under a sun on a stand. It is the same as the one in the Hollow.'] },
    wt_thunder: { style: 'plaque', title: 'A THUNDER COIL', pages: ['"THUNDER: DO NOT TOUCH. LIGHTNING: SEE THUNDER."'] },
    wt_plaque: { style: 'plaque', title: 'SNOW ORDER', pages: ['"SNOW IS MADE IN THIS ORDER: THE CLOUD, THE COLD, THE FLAKE. (A FLAKE WITHOUT A CLOUD IS JUST A RUMOUR.)"', 'Three levers, left to right: FLAKE, CLOUD, COLD.'] },
    wt_snow: { style: 'note', title: 'A SNOW PILE', pages: ['"OUTGOING: MOUNT GRUMBLE, 40 TONS, PERMANENT. SIGN HERE: ____". Signed with a large paw print.'] },
    wt_roof: { style: 'plaque', title: 'THE MAST', pages: ['From the roof you can see the whole back country. To the west, past the marsh, past the sea, there is a line on the horizon that is not a cloud.'], think: ['Haze.', 'Haze doesn\'t have corners.', 'IT\'S A WALL.'] },
  });
  Object.assign(D.clues, {
    array_log: { kind: 'doc', title: 'THE ARRAY LOGBOOK', text: 'Thirty dishes aimed at the patch over Array 7: warm it, hold it shut. "The sky is not broken. The sky is UNDER MAINTENANCE."', img: 'log' },
    seam_coords: { kind: 'coords', title: 'THE SEAM', text: 'A quilt-chart of the sky. Right above Array 7: "THE SEAM (PATCHED DAILY)". Patching: the refinery. Forecasting: the Weather Tower.', img: 'map' },
    sky_paste: { kind: 'doc', title: 'SKY PASTE', text: 'Applied by aircraft to the underside of the sky, along the seam. Dries in four hours. Looks like a vapour trail while wet.', img: 'stub' },
    flight_plan: { kind: 'doc', title: 'THE FLIGHT PLAN', text: 'Eleven aircraft, up and along the seam, apply paste, back by lunch. "If anyone asks: it\'s chemtrails. So much less boring than the truth."', img: 'notes' },
    forecast_book: { kind: 'doc', title: 'THE FORECAST BOOK', text: 'A year of weather, already written. Thursday: fog, lights over Quiet Acres, snow on Mount Grumble "as ordered". Not a forecast: a to-do list.', img: 'notes' },
    tomorrow: { kind: 'statement', title: 'TOMORROW', text: '"TOMORROW: tomorrow. Mild. Calm. A little hum." Crossed out and written again: "Do not forecast the edge."', img: 'stub' },
  });
  Object.assign(D.hyps, {
    h_array: { a: 'array_log', b: 'seam_coords', title: 'THE ARRAY HOLDS THE SKY SHUT', text: 'Thirty dishes in a field keep a crease in the sky from opening. The "atmospheric research facility" is a very big clothes peg.', do: { set: 'know_array', obs: 4 } },
    h_refinery: { a: 'sky_paste', b: 'flight_plan', title: 'CHEMTRAILS ARE PATCHES', text: 'The trails are not poison. They are paint: blue paste, laid along a seam in the sky every morning, so nobody sees the seam. The chemtrail rumour is the cover story.', do: { set: 'know_trails', obs: 4 } },
    h_tower: { a: 'forecast_book', b: 'tomorrow', title: 'THE FORECAST IS AN ORDER', text: 'The Weather Tower doesn\'t predict the weather. It writes it. And there is one thing it is never allowed to forecast: the edge.', do: { set: 'know_tower', obs: 4 } },
  });
})(typeof window !== 'undefined' ? window : globalThis);
