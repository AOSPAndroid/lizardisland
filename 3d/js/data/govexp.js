// ============================================================================
// THE RABBIT HOLE: GOVERNMENT EXPERIMENTS, part two. Big levels.
//   THE BUREAU OF LISTENING  behind the back doors of a florist's van that never delivers (Main St)
//   PROJECT FARSIGHT         remote viewers under the county seed bank (Little Avalon; a decoder ring reads the lock)
//   ST. WAKEFIELD'S          the hospital that closed in 1983 and kept the lights on (crowbar)
//   THE CALM INSTITUTE       underneath it, where the HUM was tried out first (1982)
// Every name, agency and experiment here is made up.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, CY = D.country, A = D.maps.avalon;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const kit = (map, at, items, flags, more) => ({ map, at, st: Object.assign({ items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 14, weapon: 'bat' }, more || {}) });
  const BIG = [26, 15];
  const cleared = (...ids) => { const flags = {}, persist = {}; for (const id of ids) for (const o of D.maps[id].objs) if (o.k === 'door') { if (o.kind === 'lock' || o.kind === 'biglock') persist[id + '/' + o.id] = 'open'; else if (o.when && o.when.flag) for (const f of [].concat(o.when.flag)) flags[f] = true; } return { flags, persist }; };

  // ------------------------------------------------------------------ THE BUREAU OF LISTENING (a van on Main St)
  D.buildLevel({ id: 'bureau', name: 'THE BUREAU OF LISTENING', place: 'THE BUREAU OF LISTENING (MAIN ST, IN A VAN)', theme: 'bureau', dark: 0.5, lightCol: '#d8f0ff', wallH: 11, room: BIG,
    scatter: [['tapeshelf', 2], ['server', 1]],
    entry: { map: 'avalon', at: 'vanback', walk: false, kind: 'vanback', label: 'OPEN', x: 48, y: 10, sx: 47.6, sy: 9.3, sdir: 'right', needs: { item: 'lockpicks' }, deny: 'bureaudeny',
      objs: [P('van', 50.6, 10.4, { read: 'bu_van' }), P('sign', 53.4, 9.2, { read: 'bu_vansign' })] },
    rooms: [
      { name: 'THE VAN (BIGGER ON THE INSIDE)', floor: 'm', gate: 'open', foes: ['listener'],
        props: [['tapereel', 5, 2.4, { read: 'bu_reel' }], ['monitor', 8, 2.2, { read: 'bu_monitor' }], ['monitor', 18, 2.2, { read: 'bu_monitor2' }], ['plant', 21, 2.4, { read: 'bu_flowers' }]], walls: [['notice', 12, { read: 'bu_rules' }]] },
      { name: 'THE TAPE LIBRARY', floor: 'c', foes: ['listener', 'listener', 'listener', 'suit', 'suit'], gate: 'clear',
        props: [['tapeshelf', 5, 2.2, { read: 'bu_tapes' }], ['tapeshelf', 8, 2.2], ['tapeshelf', 18, 2.2, { read: 'bu_tapes2' }], ['tapeshelf', 21, 2.2], ['tapereel', 6, 12.4]] },
      { name: 'THE ROOM OF HEADPHONES', floor: 'c', foes: ['listener', 'listener', 'listener', 'listener'], gate: 'sensors',
        props: [['cubicle', 6, 12.2, { read: 'bu_cubicle' }], ['cubicle', 19, 12.2, { read: 'bu_cubicle2' }]],
        clue: ['cabinet', 21.6, 12.4, 'listening_log', ['A file with your name on it. "SUBJECT: posts on the Burrow at 3:33 a.m. Talks to his plant. ASSESSMENT: harmless."', '"NOTE: keep him busy. He finds things. Give him a mystery a week and he will never look at the tower."']] },
      { name: 'THE TRANSCRIPT POOL', floor: 'c', foes: ['listener', 'listener', 'mib', 'mib'], gate: 'key', chest: ['heartp', 23.6, 12.6, false],
        props: [['cubicle', 5, 2.4, { read: 'bu_transcript' }], ['cubicle', 8, 2.4], ['cubicle', 18, 2.4, { read: 'bu_transcript2' }], ['cubicle', 21, 2.4]] },
      { name: 'THE SWITCHBOARD', floor: 'm', foes: ['suit', 'suit', 'suit', 'listener', 'listener'], gate: 'levers', levers: { order: [2, 1, 0], plaque: 'bu_plaque' },
        props: [['panel', 5, 12.2, { read: 'bu_panel' }], ['panel', 8, 12.2], ['server', 19, 12.2], ['server', 21.6, 12.2]] },
      { name: 'THE EAR ROOM', floor: 'm', props: [['dish', 6, 2.6, { read: 'bu_dish' }], ['server', 19, 2.4], ['tapereel', 21.4, 11.8]],
        clue: ['papers', 20, 12.4, 'hum_schedule', ['A printed timetable: "THE HUM - CITYWIDE - ON AT 03:33 - STRONGER ON THURSDAYS - READ OUT NIGHTLY ON STATION NINE SO EVERY RELAY KEEPS TIME."', '"Station Nine: the shack in the back country marsh. Do not let the public find the shack. (They will think it is spooky. It is just a timetable.)"']] },
    ],
    boss: ['bigear', 12.5, 5.2], reward: ['heartc', 4, 11], hyp: 'h_bureau', kit: kit('avalon', 'vanback', { lockpicks: true }, {}) });

  // ------------------------------------------------------------------ PROJECT FARSIGHT (under the county seed bank, Little Avalon)
  D.buildLevel({ id: 'farsight', name: 'PROJECT FARSIGHT', place: 'PROJECT FARSIGHT (LITTLE AVALON)', theme: 'lab', dark: 0.55, lightCol: '#c8e8ff', flicker: 1, wallH: 11, room: BIG, music: 'tense',
    scatter: [['cot', 1], ['monitor', 1]],
    entry: { map: 'country', at: 'farsightdoor', x: CY.farsight.x, y: CY.farsight.y, sx: CY.farsight.x + 0.5, sy: CY.farsight.y + 1.6, needs: { item: 'decoder' }, deny: 'farsightdeny', paint: [['D', CY.farsight.x, CY.farsight.y, CY.farsight.x, CY.farsight.y]] },
    rooms: [
      { name: 'THE SEED VAULT', floor: 't', gate: 'open', npc: ['fs_clerk', 'clerk', 12.5, 3.2],
        props: [['sacks', 5, 2.4, { read: 'fs_seeds' }], ['sacks', 8, 2.4], ['cabinet', 19, 2.4, { read: 'fs_drawers' }], ['sacks', 6, 12.4], ['boxes', 20, 12.4]] },
      { name: 'THE STARING ROOM', floor: 'c', foes: ['viewer', 'viewer', 'echo'], gate: 'clear',
        props: [['cot', 5, 2.6, { read: 'fs_cot' }], ['cot', 20, 2.6], ['monitor', 6, 12.2, { read: 'fs_stare' }], ['monitor', 19, 12.2]] },
      { name: 'THE TARGET ROOM', floor: 't', foes: ['viewer', 'suit', 'suit'], gate: 'sensors',
        props: [['chalkboard', 6, 12.2, { read: 'fs_targets' }], ['chalkboard', 19, 12.2, { read: 'fs_targets2' }]] },
      { name: 'THE SKETCH ARCHIVE', floor: 'c', foes: ['viewer', 'viewer', 'orb', 'orb'], gate: 'key',
        props: [['cabinet', 5, 2.2, { read: 'fs_sketch1' }], ['cabinet', 8, 2.2, { read: 'fs_sketch2' }], ['cabinet', 18, 2.2], ['cabinet', 21, 2.2]],
        clue: ['papers', 20, 12.4, 'farsight_sketch', ['A pencil sketch by "VIEWER 7", 1983: the sea, flat as a table. At the end of it, a wall of ice, very high. Above the wall, the sky just... stops, like a ceiling.', 'Stamped across it: "TARGET: THE EDGE. RESULT: CONFIRMED. CLASSIFICATION: DO NOT LOOK."']] },
      { name: 'THE DREAM TANKS', floor: 't', foes: ['viewer', 'viewer', 'echo', 'echo'], gate: 'clear', chest: ['heartp', 23.6, 12.6, false],
        props: [['vat', 6, 2.6, { read: 'fs_tank' }], ['vat', 19, 2.6], ['dripstand', 3, 12.4]] },
      { name: 'THE FAR ROOM', floor: 'c', props: [['chalkboard', 6, 2.4, { read: 'fs_far' }], ['cot', 19, 2.6]],
        clue: ['papers', 20, 12.4, 'farsight_target', ['The Far-Seer\'s last target list. "1: the far side of the moon. RESULT: a sign that says TBD. 2: the bottom of the sea. RESULT: a floor. 3: the top of the sky. RESULT: a seam, being sewn."', '"4: whoever reads this. RESULT: you. Hello."']] },
    ],
    boss: ['farseer', 12.5, 5.2], reward: ['heartc', 4, 11], hyp: 'h_farsight', kit: kit('country', 'farsightdoor', { decoder: true }, { country_in: true }) });

  // ------------------------------------------------------------------ ST. WAKEFIELD'S (the south road; boarded up, so a crowbar)
  D.buildLevel({ id: 'wakefield', name: 'ST. WAKEFIELD\'S', place: 'ST. WAKEFIELD\'S (THE SOUTH ROAD)', theme: 'hospital', dark: 0.76, lightCol: '#b8ffe0', flicker: 1, wallH: 11, room: BIG, music: 'tense',
    scatter: [['gurney', 1], ['dripstand', 1]],
    entry: { map: 'country', at: 'wakefielddoor', x: CY.hospital.x, y: CY.hospital.y, sx: CY.hospital.x + 0.5, sy: CY.hospital.y + 1.6, needs: { item: 'crowbar' }, deny: 'wakefielddeny',
      building: Object.assign({ facade: { style: 'hall', col: [176, 196, 180], sign: 'ST. WAKEFIELD\'S' } }, CY.hospital.b), paint: [['ht', 22, CY.hospital.b.x0, CY.hospital.b.y0, CY.hospital.b.x1, CY.hospital.b.y1]] },
    rooms: [
      { name: 'ADMISSIONS', floor: 't', gate: 'open', foes: ['phantom', 'phantom'],
        props: [['reception', 12.5, 2.6, { read: 'wk_desk' }], ['bench', 5, 12.6, { read: 'wk_bench' }], ['plant', 21, 12.4], ['gurney', 19, 2.6]], walls: [['notice', 6, { read: 'wk_notice' }], ['clock', 20, { read: 'wk_clock' }]] },
      { name: 'WARD A', floor: 't', foes: ['hologhost', 'hologhost', 'hologhost', 'hologhost'], gate: 'clear',
        props: [['gurney', 5, 2.6, { read: 'wk_bed' }], ['gurney', 9, 2.6], ['gurney', 17, 2.6], ['gurney', 21, 2.6], ['dripstand', 3, 12.4]] },
      { name: 'THE X-RAY ROOM', floor: 'n', foes: ['hologhost', 'hologhost', 'phantom', 'phantom'], gate: 'sensors',
        props: [['monitor', 6, 12.2, { read: 'wk_xray' }], ['monitor', 19, 12.2, { read: 'wk_xray2' }]] },
      { name: 'THE PROJECTOR BOOTH', floor: 'n', dark: 0.85, foes: ['hologhost', 'hologhost', 'hologhost'], gate: 'key',
        props: [['studiolight', 5, 2.4, { read: 'wk_projector' }], ['tapereel', 8, 2.4], ['studiolight', 19, 2.4], ['boxes', 21.6, 2.4, { read: 'wk_slides' }]],
        clue: ['papers', 20, 12.4, 'ward_projector', ['A carousel slide projector, still running, aimed down the corridor. The slides: a ghostly nurse, a ghostly doctor, a ghostly cat.', 'A label on the projector: "PROPERTY OF SKY MAINTENANCE. FOR KEEPING PEOPLE OUT OF THE BASEMENT. RENEW BULB EVERY THURSDAY."']] },
      { name: 'WARD C', floor: 't', foes: ['hologhost', 'hologhost', 'hologhost', 'hologhost', 'echo'], gate: 'clear', chest: ['heartp', 23.6, 12.6, false],
        props: [['gurney', 5, 2.6], ['gurney', 9, 2.6], ['gurney', 17, 2.6, { read: 'wk_bed2' }], ['gurney', 21, 2.6]] },
      { name: 'THE NIGHT DESK', floor: 't', props: [['desk2', 6, 2.6, { read: 'wk_nightdesk' }], ['cabinet', 19, 2.2]],
        clue: ['papers', 20, 12.4, 'porter_log', ['The night porter\'s log. "1983: hospital closed. Lights to stay on. Projector to stay on. Nobody to go downstairs."', '"Every night since: \'Quiet night. Volunteers downstairs still calm.\' Volunteers? WHAT volunteers? Never mind. Not my floor."']] },
    ],
    boss: ['nightporter', 12.5, 5.2], reward: ['heartc', 4, 11], hyp: 'h_wakefield', kit: kit('country', 'wakefielddoor', { crowbar: true }, { country_in: true }) });

  // the stairs down to the Calm Institute: in the Night Desk, once the Porter is gone
  const WK = D.maps.wakefield, nd = WK.rooms[WK.rooms.length - 1];
  D.buildLevel({ id: 'calm', name: 'THE CALM INSTITUTE', place: 'THE CALM INSTITUTE (UNDER ST. WAKEFIELD\'S)', theme: 'calm', dark: 0.4, lightCol: '#e8f4ff', wallH: 11, room: BIG, music: 'tense',
    scatter: [['plant', 1], ['bench', 1]],
    entry: { map: 'wakefield', at: 'calmstairs', walk: false, kind: 'stairsdown', label: 'GO DOWN', x: nd.x0 + 22, y: nd.y0 + 9, sx: nd.x0 + 20.6, sy: nd.y0 + 9.5, needs: { flag: 'wakefield_boss' }, deny: 'calmdeny' },
    rooms: [
      { name: 'THE WAITING ROOM', floor: 't', gate: 'open',
        props: [['bench', 5, 12.6, { read: 'ca_bench' }], ['bench', 19, 12.6], ['plant', 2.4, 2.4], ['radio', 21, 2.4, { read: 'ca_radio' }], ['watercooler', 6, 2.4, { read: 'ca_cooler' }]], walls: [['poster', 9, { read: 'ca_poster' }], ['poster', 16, { read: 'ca_poster2' }]] },
      { name: 'THE QUIET ROOMS', floor: 'c', foes: ['orderly', 'orderly', 'orderly', 'calmbot', 'calmbot'], gate: 'clear',
        props: [['cot', 5, 2.6, { read: 'ca_cot' }], ['cot', 9, 2.6], ['cot', 17, 2.6], ['cot', 21, 2.6]] },
      { name: 'THE LISTENING CHAIRS', floor: 't', foes: ['orderly', 'orderly', 'calmbot', 'calmbot'], gate: 'sensors',
        props: [['lawnchair', 6, 12.2, { read: 'ca_chair' }], ['lawnchair', 19, 12.2], ['radio', 3, 12.6, { read: 'ca_tone' }]] },
      { name: 'THE RESULTS ROOM', floor: 'c', foes: ['orderly', 'orderly'], gate: 'levers', levers: { order: [1, 0, 2], plaque: 'ca_plaque' },
        props: [['cabinet', 5, 12.2, { read: 'ca_results' }], ['monitor', 21, 12.4, { read: 'ca_graph' }]],
        clue: ['papers', 9, 12.6, 'calm_trials', ['TRIAL 1, 1982: "Forty volunteers, $40 and a sandwich each, sat in a quiet room while a tone was played."', '"RESULT: all forty agreed with everything for a week. One said the sandwich was \'the best sandwich ever made\'. It was cheese. APPROVED FOR CITYWIDE USE."']] },
      { name: 'THE SOUNDPROOF HALL', floor: 't', foes: ['calmbot', 'calmbot', 'calmbot', 'orderly', 'orderly'], gate: 'key', chest: ['heartp', 23.6, 12.6, false],
        props: [['panel', 5, 2.2, { read: 'ca_panel' }], ['panel', 21, 2.2]] },
      { name: 'THE HUSH ROOM', floor: 'c', props: [['desk2', 6, 2.6, { read: 'ca_hushdesk' }], ['radio', 19, 2.4]],
        clue: ['papers', 20, 12.4, 'hush_memo', ['A memo from Dr. Hush to Avalon Holdings, 1983. "The tone works. Recommend citywide rollout. Suggest broadcasting it from a TV station: nobody questions a TV station."', '"Suggest calling it WAVE 9. Suggest a weather report to cover any interruptions."']] },
    ],
    boss: ['drhush', 12.5, 5.2], reward: ['heartc', 4, 11], hyp: 'h_calm', kit: kit('wakefield', 'calmstairs', { crowbar: true }, Object.assign({ wakefield_boss: true, wakefield_in: true, country_in: true }, cleared('wakefield').flags), { persist: Object.assign({ 'wakefield/wakefieldboss': 'dead' }, cleared('wakefield').persist) }) });

  // ------------------------------------------------------------------ words
  Object.assign(D.scripts, {
    bureaudeny: [{ say: ['The back doors of the florist\'s van are locked. It has been parked here, engine running, for three years. No flowers have ever left it.', 'A cheap lock. Hobby lockpicks would do it.'] }],
    farsightdeny: [{ say: ['The seed bank door has no handle, just a plate of symbols: a star, an eye, a seed, a spiral.', 'Old Ted said a decoder ring would read it. The kind that came in cereal boxes.'] }],
    wakefielddeny: [{ say: ['The doors are boarded shut. Through the gaps: lit corridors, and something pale drifting along them.', 'A crowbar would do it.'] }],
    calmdeny: [{ say: ['A staircase going down, behind a door that says "VOLUNTEERS ONLY". The Night Porter is still standing in front of it.'] }],
    fs_clerk: [{ if: { not: 'met_fs_clerk' }, who: 'THE SEED CLERK', say: ['Seeds! We keep seeds. For... the future. Of the county. Ha.', 'The door at the back? Also seeds. Very big seeds. With desks. Nothing to see. Nothing to SEE, get it? That\'s a joke the staff make. I don\'t get it.'], do: { set: 'met_fs_clerk' } }, { who: 'THE SEED CLERK', say: ['They stare at walls all day back there. Say they can see through them. Can\'t see their own lunch, mind.'] }],
  });
  Object.assign(D.reads, {
    bu_van: { style: 'note', title: 'A FLORIST\'S VAN', pages: ['"AVALON BLOOMS - FRESH FLOWERS DAILY". The flowers in the window are plastic and dusty. There is an antenna on the roof the size of a bicycle.'] },
    bu_vansign: { style: 'sign', title: 'A SIGN', pages: ['"NO PARKING (EXCEPT THE VAN)".'] },
    bu_reel: { style: 'note', title: 'A TAPE REEL', pages: ['Label: "MAIN ST - TUESDAY - 3 HOURS OF A MAN EXPLAINING HIS SANDWICH". Somebody has written "GOOD SANDWICH" in the margin.'] },
    bu_monitor: { style: 'screen', title: 'A MONITOR', pages: ['Live audio from the Kwik Stop. Benny is humming. He hums the WAVE 9 jingle without knowing it.'] },
    bu_monitor2: { style: 'screen', title: 'A MONITOR', pages: ['A waveform of the whole city, breathing. Every night at 3:33 it goes flat and calm.'] },
    bu_flowers: { style: 'note', title: 'PLASTIC FLOWERS', pages: ['The only flowers in the van. Inside each one, a microphone.'] },
    bu_rules: { style: 'notice', title: 'BUREAU RULES', pages: ['"1. WE DO NOT LISTEN. 2. WE HEAR. 3. IF YOU HEAR SOMETHING, SAY NOTHING. 4. FLOWERS ARE NOT TO BE SOLD."'] },
    bu_tapes: { style: 'book', title: 'TAPES', pages: ['Shelves of tapes, by street and by year. "ELM BLOCK 1983-NOW". One box is labelled with your apartment number. It is the fullest.'] },
    bu_tapes2: { style: 'book', title: 'MORE TAPES', pages: ['"THE BURROW, READ ALOUD". Somebody has been reading every forum post into a tape recorder. Including yours. With feeling.'] },
    bu_cubicle: { style: 'note', title: 'A CUBICLE', pages: ['Headphones on a hook, still warm. A note: "Subject talked to his plant again. Plant did not reply. Plant is NOT one of ours, I checked."'] },
    bu_cubicle2: { style: 'note', title: 'A CUBICLE', pages: ['"Week 40: nobody in the city has said anything interesting. Requesting transfer to the back country (I hear there are cows)."'] },
    bu_transcript: { style: 'paper', title: 'A TRANSCRIPT', pages: ['"DANA VOX, 1999: \'There\'s a hum under the city.\' [ACTION: send her a weather report.]"'] },
    bu_transcript2: { style: 'paper', title: 'A TRANSCRIPT', pages: ['"GORDO, 1984: \'No hum on the islands.\' [ACTION: none. Gordo is happy. Leave Gordo alone.]"'] },
    bu_plaque: { style: 'plaque', title: 'THE SWITCHBOARD', pages: ['"TO REACH THE EAR: CONNECT THE CITY, THEN THE COUNTY, THEN THE SKY. (IN THAT ORDER, OR YOU GET THE WEATHER.)"', 'Three jacks, left to right: SKY, COUNTY, CITY.'] },
    bu_panel: { style: 'screen', title: 'A SWITCHBOARD', pages: ['Hundreds of lit jacks. One cable runs out of the wall and, according to its tag, "TO STATION NINE (MARSH)".'] },
    bu_dish: { style: 'plaque', title: 'A DISH', pages: ['A listening dish pointed at the ceiling. A label: "POINTED AT: UP. PICKING UP: SOMEBODY UP THERE, LISTENING BACK."'] },
    fs_seeds: { style: 'note', title: 'SACKS', pages: ['"SEED: CORN." "SEED: WHEAT." "SEED: \'IDEAS\' (DO NOT PLANT)".'] },
    fs_drawers: { style: 'note', title: 'DRAWERS', pages: ['Seed packets, each with a photo of a place instead of a plant: a lighthouse, a mountain, a wall of ice.'] },
    fs_cot: { style: 'note', title: 'A COT', pages: ['A cot facing a blank wall. Taped to the wall: "LOOK THROUGH ME". Someone has written underneath: "I TRIED. IT\'S A WALL."'] },
    fs_stare: { style: 'screen', title: 'A MONITOR', pages: ['Footage of a man staring at a wall for nine hours. At hour eight he says "Thursday" and smiles.'] },
    fs_targets: { style: 'note', title: 'A CHALKBOARD', pages: ['"TODAY\'S TARGETS: 1) the Mayor\'s fridge. 2) the moon. 3) the edge." Under "the edge", someone has drawn a little wall.'] },
    fs_targets2: { style: 'note', title: 'A CHALKBOARD', pages: ['"RESULTS: 1) yogurt. 2) a sign that says TBD. 3) DO NOT DISCUSS."'] },
    fs_sketch1: { style: 'paper', title: 'A SKETCH', pages: ['A crayon drawing of the WAVE 9 tower with lines coming out of it, reaching every house. Signed "VIEWER 2, AGED 41".'] },
    fs_sketch2: { style: 'paper', title: 'A SKETCH', pages: ['A drawing of the sky with a zip in it. Half-open. Something behind the zip is drawn as a very long table.'] },
    fs_tank: { style: 'note', title: 'A DREAM TANK', pages: ['A tank of warm salt water, empty, still bubbling. A clipboard: "Viewer floated for 6 hours. Reported: \'the sky is a ceiling\'. Gave him a biscuit."'] },
    fs_far: { style: 'note', title: 'THE FAR-SEER\'S BOARD', pages: ['"I HAVE SEEN THE EDGE. IT IS COLD AND IT IS VERY TALL AND THERE IS A DOOR IN IT."'] },
    wk_desk: { style: 'note', title: 'ADMISSIONS', pages: ['The last admission, 1983: "VOLUNTEER - SENT DOWNSTAIRS - DISCHARGED: CALM."'] },
    wk_bench: { style: 'note', title: 'A BENCH', pages: ['A bench, worn smooth. Somebody has carved "THEY WERE NICE TO US" into the armrest.'] },
    wk_notice: { style: 'notice', title: 'A NOTICE', pages: ['"ST. WAKEFIELD\'S IS CLOSED. PLEASE DO NOT BE ILL HERE. THE GHOSTS ARE FOR YOUR OWN GOOD."'] },
    wk_clock: { style: 'plaque', title: 'A CLOCK', pages: ['Stopped at 3:33. The second hand twitches, then gives up.'] },
    wk_bed: { style: 'note', title: 'A BED', pages: ['A hospital bed, made perfectly. A chart at the foot: "PATIENT: NONE. CONDITION: EXCELLENT."'] },
    wk_bed2: { style: 'note', title: 'A BED', pages: ['The ghost floating over this bed flickers, and for a moment you see the dust in the beam that makes it.'] },
    wk_xray: { style: 'screen', title: 'AN X-RAY', pages: ['An x-ray of a hand holding a slide projector remote.'] },
    wk_xray2: { style: 'screen', title: 'AN X-RAY', pages: ['An x-ray of a ghost. It shows a coat hanger and a sheet.'] },
    wk_projector: { style: 'note', title: 'A PROJECTOR', pages: ['A slide projector on a timer. Click: a nurse. Click: a doctor. Click: a cat. Click: "PLEASE LEAVE".'] },
    wk_slides: { style: 'note', title: 'BOXES OF SLIDES', pages: ['"GHOSTS, ASSORTED (SPOOKY)". "GHOSTS, ASSORTED (VERY SPOOKY)". "HOLIDAY PHOTOS (KEEP)".'] },
    wk_nightdesk: { style: 'note', title: 'THE NIGHT DESK', pages: ['A thermos, forty years of crossword puzzles, all finished. The last one: 14 across, "hidden under the hospital (4,9)". He wrote CALM INSTITUTE.'] },
    ca_bench: { style: 'note', title: 'A BENCH', pages: ['A waiting room bench. The magazines are all from 1982. All of them are open at the weather page.'] },
    ca_radio: { style: 'screen', title: 'A RADIO', pages: ['A radio that plays one quiet tone, forever. You feel, for a second, that everything is fine. Then you feel that feeling is suspicious.'] },
    ca_cooler: { style: 'note', title: 'A WATER COOLER', pages: ['"COMPLIMENTARY WATER (CALMING)". You do not drink it.'] },
    ca_poster: { style: 'poster', title: 'A POSTER', pages: ['"VOLUNTEERS WANTED! $40 AND A SANDWICH! JUST SIT IN A QUIET ROOM AND RELAX! (YOU WILL RELAX.)"'] },
    ca_poster2: { style: 'poster', title: 'A POSTER', pages: ['"THE CALM INSTITUTE: BECAUSE A CALM CITY IS A HAPPY CITY. A HAPPY CITY BUYS THINGS."'] },
    ca_cot: { style: 'note', title: 'A COT', pages: ['A cot in a padded room. A speaker in the ceiling. A note: "SUBJECT AGREED WITH THE SPEAKER FOR 6 HOURS."'] },
    ca_chair: { style: 'note', title: 'A LISTENING CHAIR', pages: ['A chair with speakers in the headrest. You sit for a second. You stand up very quickly.'] },
    ca_tone: { style: 'screen', title: 'THE TONE', pages: ['"TONE 9: TRIED ON VOLUNTEERS 1982. TRIED ON A TOWN 1983. TRIED ON A CITY: ONGOING."'] },
    ca_plaque: { style: 'plaque', title: 'THE RESULTS', pages: ['"FILE THE RESULTS AS THE TRIAL WENT: FIRST THEY WERE NERVOUS, THEN THEY WERE CALM, THEN THEY AGREED."', 'Three drawers, left to right: CALM, NERVOUS, AGREED.'] },
    ca_results: { style: 'paper', title: 'RESULTS', pages: ['Graphs. Every line starts jagged and ends flat. The last page: "SIDE EFFECTS: none. (Except: people who can hear it.)"'] },
    ca_graph: { style: 'screen', title: 'A GRAPH', pages: ['"CALM, CITYWIDE, 1983-NOW". The line is flat. Except for one small spike: your apartment, 3:33 a.m., every night.'] },
    ca_panel: { style: 'screen', title: 'A PANEL', pages: ['"OUTPUT TO: WAVE 9 TOWER". A fat cable runs from here into the dark, toward the city.'] },
    ca_hushdesk: { style: 'note', title: 'DR. HUSH\'S DESK', pages: ['A name plate: "DR. HUSH (NO RELATION TO HUSHING)". A drawer full of earplugs.'] },
  });
  Object.assign(D.clues, {
    listening_log: { kind: 'file', title: 'YOUR FILE', text: '"Posts on the Burrow at 3:33 a.m. Talks to his plant. Harmless. Keep him busy: give him a mystery a week and he will never look at the tower."', img: 'notes' },
    hum_schedule: { kind: 'doc', title: 'THE HUM TIMETABLE', text: 'On at 03:33, stronger on Thursdays, read out nightly on Station Nine (the marsh shack) so every relay keeps time.', img: 'wave' },
    farsight_sketch: { kind: 'photo', title: 'VIEWER 7\'S SKETCH', text: 'The sea, flat as a table, ending at a wall of ice. Above the wall, the sky stops like a ceiling. "TARGET: THE EDGE. RESULT: CONFIRMED."', img: 'map' },
    farsight_target: { kind: 'doc', title: 'THE FAR-SEER\'S TARGETS', text: 'The far side of the moon: a sign that says TBD. The bottom of the sea: a floor. The top of the sky: a seam, being sewn.', img: 'notes' },
    ward_projector: { kind: 'doc', title: 'THE GHOST PROJECTOR', text: 'The hospital ghosts are slides. "Property of Sky Maintenance. For keeping people out of the basement."', img: 'stub' },
    porter_log: { kind: 'statement', title: 'THE NIGHT PORTER\'S LOG', text: '"Hospital closed 1983. Lights on, projector on, nobody downstairs." Every night since: "Volunteers downstairs still calm."', img: 'log' },
    calm_trials: { kind: 'doc', title: 'TRIAL 1, 1982', text: 'Forty volunteers, a quiet room, a tone. All forty agreed with everything for a week. "APPROVED FOR CITYWIDE USE."', img: 'notes' },
    hush_memo: { kind: 'doc', title: 'DR. HUSH\'S MEMO', text: '"Recommend citywide rollout from a TV station: nobody questions a TV station. Suggest calling it WAVE 9, with a weather report to cover interruptions."', img: 'wave' },
  });
  Object.assign(D.hyps, {
    h_bureau: { a: 'listening_log', b: 'hum_schedule', title: 'THEY LISTEN SO THE HUM KEEPS TIME', text: 'The Bureau hears the whole city, and reads the HUM\'s timetable out every night. You are not watched because you are dangerous. You are watched because you are punctual.', do: { set: 'know_bureau', obs: 3 } },
    h_farsight: { a: 'farsight_sketch', b: 'farsight_target', title: 'SOMEBODY HAS SEEN THE EDGE', text: 'Project Farsight stared at walls for forty years and saw one thing everybody agreed on: a wall of ice at the end of the sea, and a sky that stops above it.', do: { set: 'know_farsight', obs: 5 } },
    h_wakefield: { a: 'ward_projector', b: 'porter_log', title: 'THE GHOSTS ARE SLIDES', text: 'St. Wakefield\'s is not haunted. It is guarded, with a slide projector, so nobody goes down to the basement where the volunteers were.', do: { set: 'know_wakefield', obs: -2 } },
    h_calm: { a: 'calm_trials', b: 'hush_memo', title: 'THE HUM WAS TESTED HERE FIRST', text: 'Before WAVE 9, there was a quiet room under a hospital, forty volunteers and a cheese sandwich. The HUM is a calming tone, rolled out to a whole city.', do: { set: 'know_calm', obs: 4 } },
  });
})(typeof window !== 'undefined' ? window : globalThis);
