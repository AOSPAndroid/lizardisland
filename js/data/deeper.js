// ============================================================================
// THE RABBIT HOLE: four branches that were too thin, made deeper.
//   THE NINE DARK HOURS   the Great Blackout of 1999 goes on past the archive under City Hall:
//                         CALMWATER: THE CLAIMS FLOOR (the night was insured the day before), then
//                         THE MERIDIAN ANNEX (what the test was tested on) and THE ARCHIVIST.
//   FIELD 12              the secret airfield the trails take off from (the Back Country, south road).
//   AN OLDER SKY          THE STAR TEMPLE (north-east woods) and THE FIRST CITY (under the marsh): people
//                         were here eleven thousand years ago, and they owed the same lender.
//   THE HERD SHIP         a ship you are taken up into, and have to fight your way off.
// Every one of them answers something and opens more (see the questions at the end). All of it is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, A = D.maps.avalon, CTRY = D.maps.country;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const Q = (id, title, req, steps, side) => D.quests.push({ id, title, req, side: !!side, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const kit = (map, at, items, flags) => ({ map, at, st: { items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 16, weapon: 'bat' } });
  const BIG = [26, 15];
  const clear = (x0, y0, x1, y1) => { CTRY.objs = CTRY.objs.filter(o => !(o.k === 'prop' && o.x >= x0 && o.x <= x1 && o.y >= y0 && o.y <= y1)); };

  Object.assign(D.items, {
    annexkey: { name: 'ANNEX PASS', desc: 'A Calmwater adjuster\'s pass: "MERIDIAN ANNEX. FLOOR 9 ONLY. DO NOT WAKE THE POLICYHOLDERS." The Annex is the condemned tower on the Exchange waterfront.' },
    starkey: { name: 'A STAR-SHAPED STONE', desc: 'Black, heavy, five-pointed, warm on one side. The Star Priest wore it. The frieze shows it being pressed into a hole in the ground, in a marsh.' },
  });
  Object.assign(D.props, { sprayplane: { w: 16, h: 6 } });

  // ------------------------------------------------------------------ six people in charge (their looks are in render.js)
  const bossB = o => Object.assign({ ai: 'brawler', boss: true, r: 3.8, speed: 25, sight: 99, reach: 13, windup: 0.55, lunge: 128, lungeT: 0.24, dmg: 1, recover: 0.6, cd: [0.3, 0.8], weight: 4, enrage: { at: 0.3, speed: 34, cd: [0.2, 0.5] }, coins: [0, 0] }, o);
  const bossF = o => Object.assign({ ai: 'floater', boss: true, r: 4.2, speed: 17, sight: 99, orbit: 30, windup: 0.8, ring: { vr: 34, max: 46, th: 2.4, gap: 1.2 }, dmg: 1, cd: [1.5, 2.3], weight: 5, fly: true, enrage: { at: 0.3, cd: [1.0, 1.6] }, coins: [0, 0] }, o);
  const bossS = o => Object.assign({ ai: 'shooter', boss: true, r: 3.4, speed: 22, sight: 99, near: 26, far: 48, windup: 0.6, dart: 100, dartR: 1.3, dmg: 1, cd: [0.8, 1.4], range: 70, reach: 9, weight: 3, enrage: { at: 0.3, cd: [0.5, 0.9] }, coins: [0, 0] }, o);
  Object.assign(C.foes, {
    adjuster: bossF({ name: 'THE LOSS ADJUSTER', hp: 28, summon: { type: 'suit', n: 3 } }),
    archivist: bossS({ name: 'THE ARCHIVIST', hp: 30, summon: { type: 'tvhead', n: 3 } }),
    loadmaster: bossB({ name: 'THE LOADMASTER', hp: 30, r: 4.4, speed: 21, weight: 6, summon: { type: 'hazmat', n: 2 } }),
    starpriest: bossB({ name: 'THE STAR PRIEST', hp: 30, r: 4.2, speed: 23, reach: 14, lunge: 124, weight: 5, summon: { type: 'mummy', n: 3 } }),
    lastcitizen: bossB({ name: 'THE LAST CITIZEN', hp: 34, r: 4.4, speed: 19, reach: 14, windup: 0.68, lunge: 118, weight: 7, summon: { type: 'mudman', n: 2 } }),
    surgeon: bossF({ name: 'THE SURGEON', hp: 30, r: 4.6, ring: { vr: 32, max: 50, th: 2.6, gap: 1.1 }, summon: { type: 'grey', n: 3 } }),
  });

  // =================================================================== THE NINE DARK HOURS
  // ------------------------------------------------------------------ CALMWATER: THE CLAIMS FLOOR (the staff door; Tape 41 gets you buzzed in)
  D.buildLevel({ id: 'claims', name: 'CALMWATER: THE CLAIMS FLOOR', place: 'CALMWATER INSURANCE, CLAIMS (THE EXCHANGE)', theme: 'office', dark: 0.5, lightCol: '#dfe8ff', flicker: 1, wallH: 11, room: BIG, music: 'tense',
    scatter: [['cabinet', 2], ['plant', 1]],
    entry: { map: 'avalon', at: 'claimsdoor', x: 322, y: 20, sx: 322.5, sy: 21.6, needs: { item: 'tape41' }, deny: 'claimsdeny', paint: [['D', 322, 20, 322, 20]] },
    rooms: [
      { name: 'CLAIMS RECEPTION', floor: 't', foes: ['suit', 'suit', 'guard'], gate: 'clear',
        props: [['reception', 6, 2.6, { read: 'cl_desk' }], ['plant', 20, 2.6], ['bench', 19, 12.4]], walls: [['poster', 17, { read: 'cl_poster' }], ['clock', 9, { read: 'cl_clock' }]] },
      { name: 'THE FILE HALL', floor: 'w', foes: ['suit', 'suit', 'tvhead', 'tvhead'], gate: 'key',
        props: [['cabinet', 5, 2.6, { read: 'cl_files' }], ['cabinet', 8, 2.6], ['cabinet', 18, 2.6], ['cabinet', 21, 2.6], ['desk2', 5.6, 12.2]],
        clue: ['papers', 20, 12.4, 'blackout_policy', ['POLICY 1999-0001. "COVER: NINE (9) HOURS OF CIVIC DARKNESS, CITY OF NEW AVALON, AND ALL CONSEQUENCES ARISING." Premium paid in full by Avalon Holdings.', 'Date of issue: October 8, 1999. The lights went out on the ninth. Somebody bought insurance against the Blackout the day before it happened, and named the number of hours.']] },
      { name: 'THE ACTUARIES', floor: 'k', foes: ['suit', 'guard', 'guard', 'tvhead'], gate: 'levers', levers: { order: [0, 2, 1], plaque: 'cl_plaque' },
        props: [['cubicle', 20.4, 2.8, { read: 'cl_sums' }], ['desk2', 5.6, 12.2], ['monitor', 21, 12.2, { read: 'cl_screen' }]],
        clue: ['papers', 17, 12.6, 'claims_41', ['Forty-one life claims, all for the night of October 9, 1999. All paid within the week. All paid to the same address: "MERIDIAN ANNEX, FLOOR 9".', 'Every one is stamped NO BODY REQUIRED. And every one is still paying out, monthly, twenty-seven years later, as if the policyholders had not finished dying.']] },
      { name: 'THE SHREDDING ROOM', floor: 'n', foes: ['guard', 'guard', 'suit', 'suit', 'tvhead'], gate: 'clear', chest: ['heartp', 23.6, 12.6, false],
        props: [['crate', 5, 2.6], ['crate', 8, 2.6], ['generator', 19, 3.2, { read: 'cl_shredder' }], ['sacks', 6, 12.2, { read: 'cl_sacks' }]] },
      { name: 'THE ADJUSTER\'S OFFICE', floor: 'k', props: [['deskexec', 6, 2.8, { read: 'cl_office' }], ['safe', 21, 2.6, { read: 'cl_safe' }], ['plant', 18, 2.6]] },
    ],
    boss: ['adjuster', 12.5, 6.2], reward: ['annexkey', 4, 11], hyp: 'h_claims', secs: 900, kit: kit('avalon', 'claimsdoor', { tape41: true }, {}) });

  // ------------------------------------------------------------------ THE MERIDIAN ANNEX (a condemned tower on the waterfront; the pass)
  const ax = [366, 60, 384, 70];
  D.buildLevel({ id: 'annex', name: 'THE MERIDIAN ANNEX', place: 'THE MERIDIAN ANNEX (THE EXCHANGE WATERFRONT)', theme: 'hospital', dark: 0.8, lightCol: '#b8ffd8', flicker: 1, wallH: 12, room: BIG, music: 'tense',
    scatter: [['gurney', 2], ['dripstand', 2]],
    entry: { map: 'avalon', at: 'annexdoor', x: 375, y: 70, sx: 375.5, sy: 71.6, needs: { item: 'annexkey' }, deny: 'annexdeny',
      building: { x0: ax[0], y0: ax[1], x1: ax[2], y1: ax[3], facade: { style: 'station', col: [84, 86, 82], sign: 'MERIDIAN ANNEX' } }, paint: [['ht', 64, ax[0], ax[1], ax[2], ax[3]]], objs: [P('sign', 372.4, 71.6, { read: 'an_sign' })] },
    rooms: [
      { name: 'THE LOBBY (CONDEMNED OCT 10 1999)', floor: 't', foes: ['guard', 'guard', 'tvhead'], gate: 'clear',
        props: [['reception', 6, 2.6, { read: 'an_desk' }], ['bench', 19, 12.4], ['plant', 20, 2.6, { read: 'an_plant' }]], walls: [['notice', 17, { read: 'an_notice' }], ['calendar', 9, { read: 'an_calendar' }]] },
      { name: 'FLOOR 9: THE NIGHT CLEANERS', floor: 'k', foes: ['tvhead', 'tvhead', 'tvhead', 'orderly'], gate: 'sensors',
        props: [['cot', 5, 3, { read: 'an_cot' }], ['cot', 21, 3], ['body', 5.6, 12.2, { read: 'an_body' }]],
        clue: ['papers', 20, 12.4, 'annex_roster', ['The roster for the night of the test. "QUIET HOUR, FULL STRENGTH. VOLUNTEERS: 41." Night cleaners. A temp. Two couriers. A man who came in to fix the lift. Nobody signed anything.', '"RESULT: CALM, PERMANENT. SUBJECTS REMAIN SEATED. DO NOT MOVE THEM, THEY ARE STILL RECEIVING. DILUTE BY A FACTOR OF FORTY FOR CITY USE."']] },
      { name: 'THE SEATED', floor: 'k', foes: ['orderly', 'orderly', 'tvhead', 'tvhead'], gate: 'key', chest: ['heartp', 23.6, 12.6, false],
        props: [['bodysheet', 5.6, 3, { read: 'an_seated' }], ['bodysheet', 9, 3], ['bodysheet', 18, 3], ['bodysheet', 21.4, 3], ['dripstand', 5, 12.2], ['gurney', 8.6, 12.2, { read: 'an_gurney' }]] },
      { name: 'THE VIEWING GALLERY', floor: 'n', foes: ['guard', 'guard', 'orderly', 'tvhead'], gate: 'levers', levers: { order: [2, 1, 0], plaque: 'an_plaque' },
        props: [['monitor', 21, 2.6, { read: 'an_monitor' }], ['couch', 6, 12.4, { read: 'an_couch' }], ['studiocam', 21, 12.2]] },
      { name: 'THE REEL ROOM', floor: 'n', props: [['tapereel', 5, 2.6, { read: 'an_reels' }], ['tapereel', 8, 2.6], ['monitor', 21, 2.6], ['studiocam', 18, 2.6]],
        clue: ['papers', 20, 12.4, 'archivist_reel', ['Reel 0, the one before Tape 41. It is not of the Annex. It is of the people WATCHING the Annex: a room under the Statehouse, thirteen chairs, a wall of screens.', 'Nobody in the picture says a word for nine hours. At the end, one of them writes something down and holds it up to the lens for the record: "ACCEPTABLE. PROCEED WITH THE CITY."']] },
    ],
    boss: ['archivist', 12.5, 6.2], reward: ['heartc', 4, 11], hyp: 'h_annex', secs: 900, kit: kit('avalon', 'annexdoor', { annexkey: true, tape41: true }, {}) });

  // =================================================================== FIELD 12: the airfield the trails take off from
  clear(146, 132.5, 221, 142);
  const hg = [200, 133, 214, 139];
  CTRY.paint.push(['=', 150, 136, 197, 138], ['d', 198, 136, 199, 138], ['d', 200, 140, 214, 141]);
  CTRY.objs.push(P('sprayplane', 164, 136.6, { read: 'fd_plane' }), P('sprayplane', 182, 136.6), P('barrel', 190, 134.2), P('barrel', 192.4, 134.2), P('sign', 196.4, 133.4, { read: 'fd_sign' }),
    Z('c_field12', 148, 133, 216, 141, { area: 'FIELD 12', set: 'seen_field12' }));
  D.buildLevel({ id: 'airfield', name: 'FIELD 12', place: 'FIELD 12 (THE SOUTH ROAD)', theme: 'military', dark: 0.5, lightCol: '#fff0c0', wallH: 12, room: BIG, music: 'tense',
    scatter: [['barrel', 2], ['crate', 1]],
    entry: { map: 'country', at: 'fielddoor', x: 207, y: 139, sx: 207.5, sy: 140.6, needs: { item: 'gasmask' }, deny: 'fielddeny',
      building: { x0: hg[0], y0: hg[1], x1: hg[2], y1: hg[3], facade: { style: 'warehouse', col: [150, 150, 136], sign: 'FIELD 12 - CROP DUSTING' } }, paint: [['ht', 16, hg[0], hg[1], hg[2], hg[3]]] },
    rooms: [
      { name: 'THE HANGAR', floor: 'n', foes: ['tech', 'tech', 'hazmat'], gate: 'clear',
        props: [['barrel', 5, 2.6], ['barrel', 8, 2.6, { read: 'fd_barrel' }], ['crate', 20, 2.6], ['crate', 5, 12.2]], walls: [['notice', 17, { read: 'fd_notice' }]] },
      { name: 'THE BRIEFING ROOM', floor: 'w', foes: ['tech', 'tech', 'sparkdrone', 'sparkdrone'], gate: 'sensors',
        props: [['desk2', 5.6, 2.8], ['monitor', 21, 2.6, { read: 'fd_radar' }], ['bench', 5.6, 12.4]],
        clue: ['papers', 20, 12.4, 'flight_plan', ['The week\'s flight plan. Six aircraft, no pilots listed, flying New Avalon street by street, in rows, like mowing a lawn. Every Thursday. Wheels up at 3:33 a.m.', 'In the margin: "DO NOT OVERFLY LITTLE AVALON (NO TOWER, NO POINT). DOUBLE PASS OVER ANY ADDRESS ON THE MONDAY LIST."']] },
      { name: 'THE TANK FARM', floor: 'm', foes: ['hazmat', 'hazmat', 'hazmat', 'drone', 'drone'], gate: 'key', chest: ['heartp', 23.6, 12.6, false],
        props: [['vat', 5.4, 3, { read: 'fd_vat' }], ['vat', 20.6, 3], ['barrel', 5, 12.2], ['barrel', 8, 12.2]],
        clue: ['papers', 20, 12.4, 'payload_manifest', ['The manifest for what goes in the tanks. It is not weather. "TANK A: CARRIER (WATER, GLYCOL). TANK B: AGENT FORGET-ME, 0.4%."', '"EFFECT: SUBJECT RETAINS THE WEEK BUT NOT THE THURSDAY. RE-APPLY WEEKLY." That is why nobody in this city can tell you what they did last Thursday. It is not the HUM. It is in the rain.']] },
      { name: 'THE CONTROL TOWER', floor: 'n', foes: ['tech', 'tech', 'hazmat', 'sparkdrone', 'sparkdrone'], gate: 'levers', levers: { order: [1, 0, 2], plaque: 'fd_plaque' },
        props: [['monitor', 21, 2.6, { read: 'fd_tower' }], ['server', 5, 12.2], ['server', 21, 12.2]] },
      { name: 'THE LOADING BAY', floor: 'm', props: [['vat', 5.4, 3], ['barrel', 21, 2.6], ['barrel', 18, 2.6, { read: 'fd_bay' }]] },
    ],
    boss: ['loadmaster', 12.5, 6.2], reward: ['heartc', 4, 11], hyp: 'h_airfield', secs: 900, kit: kit('country', 'fielddoor', { gasmask: true }, { country_in: true }) });

  // =================================================================== AN OLDER SKY
  // ------------------------------------------------------------------ THE STAR TEMPLE: a clearing in the north-east woods (the lodge compass turns the door)
  for (let y = 6; y <= 22; y++) { const v = (y - 14) / 8.4; if (Math.abs(v) < 1) { const hw = Math.round(9 * Math.sqrt(1 - v * v)); CTRY.paint.push([',', 153 - hw, y, 154 + hw, y]); } }
  CTRY.paint.push(['d', 153, 16, 154, 43]);
  clear(140, 28, 146, 44);
  const tm = [147, 8, 160, 15];
  CTRY.objs.push(P('stone', 148, 18), P('stone', 159, 18), P('stone', 146.6, 12), P('stone', 160.6, 12), P('sign', 156, 42.4, { read: 'st_sign' }), L(153.5, 16, 50, '#ffd890'),
    Z('c_startemple', 144, 6, 163, 22, { area: 'THE STAR TEMPLE', set: 'seen_startemple' }));
  D.buildLevel({ id: 'startemple', name: 'THE STAR TEMPLE', place: 'THE STAR TEMPLE (THE NORTH-EAST WOODS)', theme: 'pyramid', dark: 0.78, lightCol: '#ffd890', flicker: 1, wallH: 13, room: BIG, music: 'dungeon',
    scatter: [['pillar', 2], ['pot', 3]],
    entry: { map: 'country', at: 'templedoor', x: 153, y: 15, sx: 153.5, sy: 16.6, needs: { item: 'compass' }, deny: 'templedeny',
      building: { x0: tm[0], y0: tm[1], x1: tm[2], y1: tm[3], facade: { style: 'museum', col: [150, 136, 104] } }, paint: [['ht', 18, tm[0], tm[1], tm[2], tm[3]]] },
    rooms: [
      { name: 'THE HALL OF ARRIVALS', floor: 'd', foes: ['scarab', 'scarab', 'scarab', 'mummy'], gate: 'clear',
        props: [['pillar', 5, 3], ['pillar', 20, 3], ['pillar', 5, 12], ['pillar', 20, 12], ['statue', 8.6, 2.8, { read: 'st_statue' }]], walls: [['glyphs', 17, { read: 'st_glyphs' }]] },
      { name: 'THE MURAL', floor: 'd', foes: ['mummy', 'mummy', 'scarab', 'scarab', 'scarab'], gate: 'key',
        props: [['pillar', 5, 3], ['pillar', 20, 3], ['candles', 5, 12.2], ['candles', 8, 12.2]], walls: [['stars', 8, { read: 'st_stars' }]],
        clue: ['papers', 20, 12.4, 'star_mural', ['A painted wall, four people high. A disc comes down out of a sky full of stars, and small grey figures walk out of it, and tall brown figures meet them with their hands open. Somebody has laid a tracing of it on the floor, with notes.', 'The notes date it by the stars in the picture: eleven thousand years. And they point out the thing the painter got right that nobody now can see: the stars are drawn as HOLES. In this picture the sky is open.']] },
      { name: 'THE OBSERVATORY OF STONE', floor: 'n', foes: ['stoneguard', 'stoneguard', 'scarab', 'scarab'], gate: 'sensors',
        props: [['telescope', 5, 2.6, { read: 'st_scope' }], ['pillar', 21, 3], ['pot', 5, 12.2]] },
      { name: 'THE FRIEZE OF THE SENDING', floor: 'd', foes: ['mummy', 'mummy', 'stoneguard', 'stoneguard'], gate: 'levers', levers: { order: [2, 0, 1], plaque: 'st_plaque' },
        props: [['sarcophagus', 21, 3.4, { read: 'st_sarc' }], ['candles', 5, 12.2], ['candles', 21, 12.2]],
        clue: ['papers', 17, 12.6, 'exile_frieze', ['A long carving, read right to left. The tall brown figures are carrying something to the disc. It is drawn as an empty outline, the shape of a person with nothing inside, and there is an open eye where the face should be.', 'They put it in the ship. The ship goes up. The last panel is the people on the ground, and the carver has given every one of them the same expression. It is relief. The caption is three signs: "THE ONE WE OWE. GONE."']] },
      { name: 'THE PRIEST\'S CHAMBER', floor: 'k', props: [['altar', 5.6, 2.8, { read: 'st_altar' }], ['candles', 21, 2.6], ['candles', 18, 2.6], ['sarcophagus', 21.4, 11.4]] },
    ],
    boss: ['starpriest', 12.5, 6.2], reward: ['starkey', 4, 11], hyp: 'h_startemple', secs: 900, kit: kit('country', 'templedoor', { compass: true }, { country_in: true }) });

  // ------------------------------------------------------------------ THE FIRST CITY: under the marsh (the star stone opens the ground)
  CTRY.objs = CTRY.objs.filter(o => !(o.k === 'prop' && Math.abs(o.x - 64) < 3 && Math.abs(o.y - 122) < 3));
  CTRY.objs.push(L(64.5, 122.5, 40, '#ffb060', { flicker: 1 }), P('stone', 61.6, 121), P('stone', 66.6, 121), P('stone', 61.6, 124), P('stone', 66.6, 124));
  D.buildLevel({ id: 'firstcity', name: 'THE FIRST CITY', place: 'THE FIRST CITY (UNDER THE MARSH)', theme: 'buried', dark: 0.86, lightCol: '#ffb060', flicker: 1, wallH: 13, room: BIG, music: 'dungeon',
    scatter: [['pillar', 2], ['pot', 2]],
    entry: { map: 'country', at: 'sinkhole', walk: false, kind: 'stairsdown', label: 'GO DOWN', x: 64, y: 122, sx: 64.5, sy: 124.4, sdir: 'down', needs: { item: 'starkey' }, deny: 'sinkdeny' },
    rooms: [
      { name: 'THE STAIR OF MUD', floor: 'd', foes: ['mudman', 'mudman', 'rat', 'rat'], gate: 'clear',
        props: [['pillar', 5, 3], ['pillar', 20, 3], ['pot', 5, 12.2], ['pot', 8, 12.2]], walls: [['mudline', 12, { read: 'fc_mudline' }]] },
      { name: 'THE MARKET (ELEVEN THOUSAND YEARS SHUT)', floor: 'd', foes: ['mudman', 'mudman', 'mudman', 'stoneguard'], gate: 'key', chest: ['heartp', 23.6, 12.6, false],
        props: [['crate', 5, 2.6, { read: 'fc_stall' }], ['pot', 8, 2.6], ['pot', 18, 2.6], ['statue', 21, 2.8, { read: 'fc_statue' }], ['body', 5.6, 12.2, { read: 'fc_bones' }]] },
      { name: 'THE HOUSE OF TABLETS', floor: 'k', foes: ['stoneguard', 'stoneguard', 'mudman', 'mudman'], gate: 'sensors',
        props: [['bookshelf', 5, 2.6, { read: 'fc_shelf' }], ['bookshelf', 21, 2.6], ['pot', 5, 12.2]],
        clue: ['papers', 20, 12.4, 'first_ledger', ['Clay tablets, baked hard, filed by year. The city\'s accounts. For three hundred years the same line comes first on every one, in bigger signs than the rest: "OWED, FOR THE QUIET AND THE LONG HARVESTS: ONE WHO LOOKS UP."', 'Then a year where the line is scratched out, and a new one cut over it, deep, by somebody pressing hard: "NO MORE. WE WILL SEND IT AWAY."']] },
      { name: 'THE HALL OF THE DOOR', floor: 'n', foes: ['stoneguard', 'stoneguard', 'stoneguard', 'mudman', 'mudman'], gate: 'levers', levers: { order: [1, 2, 0], plaque: 'fc_plaque' },
        props: [['pillar', 21, 3], ['candles', 5, 12.2], ['candles', 21, 12.2]], walls: [['stars', 12, { read: 'fc_ceiling' }]],
        clue: ['papers', 17, 12.6, 'sky_door_tablet', ['The largest tablet in the city, set into the floor: the drawing for a machine. A dish. A cover for the dish. A hinge the length of the horizon. "THE DOOR OF THE SKY. TO BE SHUT BEHIND IT WHEN IT IS GONE, SO THAT IT CANNOT COME BACK FOR WHAT WE OWE."', 'They built it. They sent the lender away. And the last line, in a different, shaking hand: "IT IS GONE. NOBODY IS LEFT WHO KNOWS HOW TO SHUT THE DOOR." It stood open for eleven thousand years. Somebody shut it in 1583.']] },
      { name: 'THE LAST HOUSE', floor: 'k', props: [['altar', 5.6, 2.8, { read: 'fc_altar' }], ['candles', 21, 2.6], ['pot', 18, 2.6], ['body', 20.6, 11.6, { read: 'fc_last' }]] },
    ],
    boss: ['lastcitizen', 12.5, 6.2], reward: ['heartc', 4, 11], hyp: 'h_firstcity', secs: 900, kit: kit('country', 'sinkhole', { starkey: true }, { country_in: true }) });

  // =================================================================== THE HERD SHIP: step into the light over the small crop circle
  for (let y = 73; y <= 79; y++) for (let x = 43; x <= 49; x++) if (Math.hypot(x - 46, y - 76) < 2.7) CTRY.paint.push([',', x, y, x, y]);
  CTRY.objs.push(P('ufohover', 46, 75.6), L(46.5, 76.5, 44, '#9dffb8', { flicker: 1 }));
  D.buildLevel({ id: 'herdship', name: 'THE HERD SHIP', place: 'THE HERD SHIP (OVER QUIET ACRES)', theme: 'saucer', dark: 0.66, lightCol: '#a8ffc8', flicker: 1, wallH: 11, room: BIG, music: 'tense',
    scatter: [['ufopod', 3]],
    entry: { map: 'country', at: 'herdbeam', walk: false, kind: 'ufobeam', label: 'STEP INTO THE LIGHT', x: 46, y: 76, sx: 46.5, sy: 77.7, sdir: 'down', needs: { flag: 'met_ufo_driver' }, deny: 'beamdeny' },
    rooms: [
      { name: 'INTAKE', floor: 'n', foes: ['grey', 'grey', 'orb'], gate: 'clear',
        props: [['cow', 6, 2.8, { read: 'hs_cow' }], ['cow', 19, 2.8], ['haybale', 5, 12.2], ['ufopod', 20, 12.2]], walls: [['notice', 17, { read: 'hs_notice' }]] },
      { name: 'THE STALLS', floor: 'm', foes: ['grey', 'grey', 'grey', 'orb', 'orb'], gate: 'key',
        props: [['cow', 5.6, 2.8], ['cow', 9.4, 2.8], ['cow', 18, 2.8, { read: 'hs_cow2' }], ['haybale', 5, 12.2], ['haybale', 8, 12.2]],
        clue: ['papers', 20, 12.4, 'specimen_tags', ['A reel of tags, the kind they tie to the cows: "BORROWED. WEIGHED. RETURNED WITH THANKS." But the second half of the reel is a different colour, and those are not for cows.', '"HUMAN. CARRIES THE NOTE. HUMS WITHOUT THE TOWER. HOLD FOR THE SURGEON." Two hundred and twelve of them used. The names are off the MISSING posters: the ones who are NOT in Little Avalon.']] },
      { name: 'THE EXAMINATION ROOM', floor: 't', foes: ['grey', 'grey', 'orb', 'orb', 'orb'], gate: 'sensors',
        props: [['gurney', 5.6, 2.8, { read: 'hs_table' }], ['dripstand', 21, 2.6], ['gurney', 5.6, 12.2]] },
      { name: 'THE SLEEPERS', floor: 'k', foes: ['grey', 'grey', 'grey', 'grey', 'orb'], gate: 'clear', chest: ['heartp', 23.6, 12.6, false],
        props: [['ufopod', 5, 2.8, { read: 'hs_sleeper' }], ['ufopod', 8, 2.8], ['ufopod', 18, 2.8], ['ufopod', 21, 2.8, { read: 'hs_sleeper2' }], ['ufopod', 5, 12.2], ['ufopod', 8, 12.2]] },
      { name: 'THE THEATRE', floor: 't', props: [['gurney', 5.6, 2.8, { read: 'hs_theatre' }], ['dripstand', 21, 2.6], ['monitor', 18, 2.6]],
        clue: ['papers', 20, 12.4, 'surgeon_notes', ['The Surgeon\'s notes, in neat small signs, with your alphabet underneath: it has been practising, in order to apologise properly.', '"WE DO NOT TAKE THEM. WE TAKE IT OUT OF THEM. THE NOTE IS OURS. IT IS THE VOICE OF OUR ENGINE AND THEY HAVE BEEN PLAYED IT FOR FORTY YEARS AND IN SOME OF THEM IT HAS STAYED. WE CANNOT GO HOME WITHOUT ALL OF IT. WE ARE SORRY. THEY DO NOT WAKE."']] },
    ],
    boss: ['surgeon', 12.5, 6.2], reward: ['heartc', 4, 11], hyp: 'h_herdship', secs: 900, kit: kit('country', 'herdbeam', {}, { country_in: true, met_ufo_driver: true }) });
  D.scripts.ufo_driver[0].say.push('And keep out of the small circle, the one to the north with the light on it. That is not ours. That is the other ship. They have a different job.');

  // ------------------------------------------------------------------ words
  Object.assign(D.scripts, {
    claimsdeny: [{ say: ['CALMWATER INSURANCE: CLAIMS. STAFF ONLY. There is an intercom. A tired voice: "Claim reference?"', 'You have nothing from the night of the Blackout to quote at it. The switchboard under City Hall might.'] }],
    annexdeny: [{ say: ['A tower with every window whitewashed from the inside. A notice, twenty-seven years old, in a new plastic sleeve: "CONDEMNED, OCTOBER 10 1999. UNSAFE. DO NOT ENTER."', 'The lock is this year\'s. It takes a pass. Somebody at Calmwater still comes here.'] }],
    fielddeny: [{ say: ['A hangar with "CROP DUSTING" on it, forty miles from the nearest crop that isn\'t corn.', 'The air round the door stings your eyes and you cannot, for a moment, remember why you walked here. You are not going in there without a mask.'] }],
    templedeny: [{ say: ['A stone door with a ring of signs cut round a bronze dial. The dial wants to be turned to where a star was, eleven thousand years ago.', 'You would need a compass that does not point north. The lodge in town had one, the kind that points at something older.'] }],
    sinkdeny: [{ say: ['A ring of four stones in the marsh, and between them a slab with a hole in it. The hole has five points.', 'Something goes in there. Whoever built the temple in the north-east woods would have carried it.'] }],
    beamdeny: [{ say: ['A column of green light, coming down on a circle of flattened corn. You step into it. It slides off you like water off wax.', 'Somebody up there has not been told about you. The one who parked in the big circle might put in a word, or at least say what this is.'] }],
  });
  Object.assign(D.reads, {
    cl_desk: { style: 'note', title: 'CLAIMS RECEPTION', pages: ['A bell, a pen on a chain, a form. "NATURE OF LOSS: ____. DATE OF LOSS: OCT 9 1999 (pre-printed). DID YOU SEE ANYTHING: NO (pre-ticked)."'] },
    cl_poster: { style: 'poster', title: 'A POSTER', pages: ['"CALMWATER. BECAUSE YOU NEVER KNOW." Under it, in smaller type: "(WE DO.)"'] },
    cl_clock: { style: 'plaque', title: 'A CLOCK', pages: ['Stopped at 9:09. Every clock on this floor is stopped at 9:09. It is how the building remembers when it began to make money.'] },
    cl_files: { style: 'note', title: 'THE FILES', pages: ['Forty thousand claims for one night: spoiled freezers, missed trains, a wedding in the dark. All paid in full, no questions, with a letter: "THANK YOU FOR YOUR PATIENCE DURING THE EXERCISE."', 'It says exercise on every one. Nobody ever wrote back to ask what that meant.'] },
    cl_plaque: { style: 'plaque', title: 'THREE STAMPS', pages: ['"A CLAIM IS PAID IN THIS ORDER: FIRST THE LEFT (THE DATE), THEN THE RIGHT (THE SUM), LAST THE MIDDLE (THE SIGNATURE). NEVER THE SIGNATURE FIRST."'] },
    cl_sums: { style: 'note', title: 'AN ACTUARY\'S DESK', pages: ['A table of what one dark night costs. And beside it, the same hand, a second table: what a calm city is WORTH, per year, to the people who own the buildings. The second number is forty times the first.', 'At the bottom: "RECOMMEND WE PAY EVERY CLAIM AT ONCE AND SMILE."'] },
    cl_screen: { style: 'screen', title: 'A SCREEN', pages: ['"41 POLICIES: STATUS ACTIVE. NEXT PAYMENT DUE: THE 9TH." A cursor blinks after the word ACTIVE, as if the screen is not sure either.'] },
    cl_shredder: { style: 'note', title: 'THE SHREDDER', pages: ['Industrial. Still warm. It has been running, on and off, since 1999, and they are not nearly finished.'] },
    cl_sacks: { style: 'note', title: 'SACKS OF STRIPS', pages: ['You pull out a handful. Strips of photographs. An office. Rows of people at desks, at night, sitting very straight. In every strip they are sitting the same way.'] },
    cl_office: { style: 'note', title: 'THE ADJUSTER\'S DESK', pages: ['One file, open. "RE: THE FORTY-ONE. THEY ARE NOT DEAD, SO WE CANNOT CLOSE. THEY ARE NOT ALIVE, SO THEY CANNOT CLAIM. RECOMMEND WE GO ON PAYING THE ANNEX AND SAY NOTHING."'] },
    cl_safe: { style: 'note', title: 'A SAFE', pages: ['Open, and empty except for a visitor\'s pass on a lanyard. The Adjuster went to the Annex every month, on the ninth, to count them.'] },
    an_sign: { style: 'plaque', title: 'A SIGN', pages: ['"MERIDIAN ANNEX. CONDEMNED. THIS BUILDING WAS EVACUATED FOR A FIRE DRILL AT 5 P.M. ON OCTOBER 9, 1999."', 'Somebody has scratched under it with a key: "NOT ALL OF US".'] },
    an_desk: { style: 'note', title: 'THE FRONT DESK', pages: ['The sign-in book for October 9, 1999. The day staff all sign out at 5:00, for the drill. Forty-one people sign IN after that: the night cleaners, a temp, two couriers, a lift engineer.', 'There is no sign-out column for them. The page was never turned.'] },
    an_plant: { style: 'note', title: 'A PLANT', pages: ['Plastic. Somebody waters it anyway. The pot is full to the brim and there is a ring on the floor from twenty-seven years of overflow.'] },
    an_notice: { style: 'plaque', title: 'A NOTICE', pages: ['"TONIGHT\'S EXERCISE WILL LAST NINE HOURS. PLEASE REMAIN AT YOUR POST. YOU MAY HEAR A TONE. THE TONE IS NORMAL. THANK YOU FOR VOLUNTEERING."'] },
    an_calendar: { style: 'plaque', title: 'A CALENDAR', pages: ['October 1999. Nobody has turned it. The ninth is circled, and beside it: "QUIET HOUR x 40". Somebody has corrected it, in a different pen: "x 1. THEY GOT IT NEAT."'] },
    an_cot: { style: 'note', title: 'A COT', pages: ['For whoever watches them. A flask. A paperback, read to pieces. A tally on the wall in fives: the nights. It goes round the room twice.'] },
    an_body: { style: 'note', title: 'ON THE FLOOR', pages: ['One of the orderlies, from before. He is holding a pair of headphones away from his head with both hands, as if they were hot. It did not help.'] },
    an_seated: { style: 'note', title: 'THE SEATED', pages: ['They are at their desks under sheets, where they were at nine minutes past nine. A mop still stands in a bucket. The sheets move, slightly, all at once, every few seconds.', 'They are breathing together. They are humming, very quietly, the note you used to hear at 3:33. They got all of it, undiluted, and they have never stopped receiving.'], think: ['Alive.', 'STILL alive.', 'TWENTY-SEVEN YEARS OF IT'] },
    an_gurney: { style: 'note', title: 'A TROLLEY', pages: ['Feeding tubes, clean and new. The delivery note is from St. Wakefield\'s. Somebody has kept forty-one people alive in a condemned building since 1999, because switching them off would count as a result.'] },
    an_plaque: { style: 'plaque', title: 'THREE SWITCHES', pages: ['"TO OPEN THE GALLERY, IN THE ORDER OF THE NIGHT: FIRST THE RIGHT (LIGHTS OUT), THEN THE MIDDLE (THE TONE), LAST THE LEFT (LIGHTS ON)."'] },
    an_monitor: { style: 'screen', title: 'A MONITOR', pages: ['Forty-one small pictures of forty-one people sitting still. A counter in the corner: "HOURS: 236,712". One of the pictures is empty. The chair is pushed back.'], think: ['Forty-one.', 'Forty... ONE is empty.', 'SOMEBODY GOT UP'] },
    an_couch: { style: 'note', title: 'THE GALLERY', pages: ['A comfortable couch, facing glass, facing the floor below. People have sat here to watch. There are thirteen dents in it.'] },
    an_reels: { style: 'note', title: 'THE REELS', pages: ['Every hour of every one of them, on film, since 1999. The Archivist has labelled them by what did not happen: "NO MOVEMENT." "NO MOVEMENT." "NO MOVEMENT." "CHAIR 17 EMPTY (DO NOT REPORT)."'] },
    fd_plane: { style: 'note', title: 'A CROP DUSTER', pages: ['No seat. There has never been a seat: the cockpit is full of grey boxes, and the glass is painted on. The spray bars under the wings are still dripping.', 'Where it drips on the tarmac you find you have read this sentence twice.'] },
    fd_sign: { style: 'plaque', title: 'A SIGN', pages: ['"FIELD 12. AGRICULTURAL AVIATION. NO PHOTOGRAPHS. NO THURSDAYS."'] },
    fd_barrel: { style: 'note', title: 'A DRUM', pages: ['"AGENT FORGET-ME. CONCENTRATE. IF SPLASHED: YOU WILL NOT REMEMBER BEING SPLASHED. CHECK FOR A WET SLEEVE."'] },
    fd_notice: { style: 'plaque', title: 'A NOTICE', pages: ['"GROUND CREW: MASKS ON AT ALL TIMES. THE LAST CREW TOOK THEIRS OFF AND HAS REPORTED FOR ITS FIRST DAY EVERY MORNING SINCE."'] },
    fd_radar: { style: 'screen', title: 'RADAR', pages: ['Six dots, flying rows over the city. And a seventh, much higher, that is not one of theirs: it is going straight up. As you watch, it stops, and tips, and comes down toward the south road.', 'The time stamp is last Thursday.'] },
    fd_vat: { style: 'note', title: 'A TANK', pages: ['The gauge reads in "CITY-WEEKS". There are four hundred city-weeks in this one. The delivery label says the Contrail Refinery, and under that: "FORMULA SUPPLIED BY THE CALM INSTITUTE."'] },
    fd_plaque: { style: 'plaque', title: 'THREE LEVERS', pages: ['"TAKE-OFF CHECK: FIRST THE MIDDLE (TANKS), THEN THE LEFT (ENGINES), LAST THE RIGHT (FORGET THIS LIST)."'] },
    fd_tower: { style: 'screen', title: 'THE TOWER SCREEN', pages: ['"THURSDAY SORTIE 1,404. COVERAGE 100%. EXCEPTIONS: LITTLE AVALON; MOUNT GRUMBLE (SNOW ALREADY SCHEDULED); ONE ADDRESS ON MAPLE (RESIDENT OWNS AN UMBRELLA AND USES IT)."'] },
    fd_bay: { style: 'note', title: 'A DRUM', pages: ['Empty, and washed out, and re-labelled for return. The return address is the Statehouse loading dock. Everything out here goes back to the same dock.'] },
    st_sign: { style: 'plaque', title: 'A SIGN', pages: ['"COUNTY HERITAGE SITE (UNLISTED). THE STONE BUILDING IN THESE WOODS IS A VICTORIAN FOLLY, BUILT 1883. IT IS NOT OLD. DO NOT MEASURE IT."'] },
    st_statue: { style: 'note', title: 'A STATUE', pages: ['A small figure with a large head and no mouth, holding out a bowl. It is carved from stone that was quarried eleven thousand years ago. Somebody carved a thing they had stood next to.'] },
    st_glyphs: { style: 'plaque', title: 'THE DOOR SIGNS', pages: ['A row of pictures: a disc, a bowl, a cow, a bowl, a disc. It is a receipt. They were borrowing cattle then, too.'] },
    st_stars: { style: 'plaque', title: 'THE CEILING', pages: ['The night sky, in white stones set in black. It does not match the sky outside in any season. It matches the chart on the wall of the First Ship.'] },
    st_scope: { style: 'note', title: 'A STONE TUBE', pages: ['A sighting tube, cut through the roof, aimed at a star. You look. There is no star there now. There is a faint straight line across the dark, like a join.'] },
    st_plaque: { style: 'plaque', title: 'THREE STONES', pages: ['"THE SENDING, IN ORDER: FIRST THE RIGHT (IT IS CARRIED), THEN THE LEFT (IT IS SHUT IN), LAST THE MIDDLE (IT RISES)."'] },
    st_sarc: { style: 'note', title: 'A STONE BOX', pages: ['Not a coffin. It is the wrong shape for anybody, and the lid is carved on the INSIDE. This is what they carried it to the ship in. The eye is on the inside of the lid, looking down at where it lay.'], think: ['A box.', 'For the PASSENGER.', 'THEY POSTED IT'] },
    st_altar: { style: 'note', title: 'THE ALTAR', pages: ['The priests kept one prayer going here for as long as there were priests. It is cut into the stone so it would not be forgotten: "LET IT NOT REMEMBER THE WAY BACK."'] },
    fc_mudline: { style: 'plaque', title: 'A LINE ON THE WALL', pages: ['The mud came up to here, once, all at once, and stayed. The marsh above is the roof of a city.'] },
    fc_stall: { style: 'note', title: 'A STALL', pages: ['Scales, weights, a tally stick. The last tally on it was never finished. Whatever happened here happened between one customer and the next.'] },
    fc_statue: { style: 'note', title: 'A STATUE', pages: ['A person, looking up, with one hand shading the eyes. It has been knocked over on purpose and its face hammered flat. There are others, all the same, all broken the same way.', 'In this city it became a crime to make a picture of somebody looking up.'] },
    fc_bones: { style: 'note', title: 'BONES', pages: ['Tall. Much taller than you. Lying as it fell, with a clay tablet under one hand: a shopping list.'] },
    fc_shelf: { style: 'book', title: 'TABLETS', pages: ['Three hundred years of harvests. Every one is good. Not one bad year, not one flood, not one fight recorded in three centuries. It is the calmest history you have ever read, and it cost them one person a year.'] },
    fc_plaque: { style: 'plaque', title: 'THREE SOCKETS', pages: ['"THE DOOR OF THE SKY IS WORKED IN THIS ORDER: FIRST THE MIDDLE (THE HINGE), THEN THE RIGHT (THE COVER), LAST THE LEFT (THE LOCK)."'] },
    fc_ceiling: { style: 'plaque', title: 'THE CEILING', pages: ['A model, in bronze, of the thing on the tablet. A dish, and a lid on a hinge, standing open. The hinge is worn bright. Somebody has worked this model many times, to learn how.', 'There are fingerprints in the dust on it. They are not eleven thousand years old.'], think: ['Fingerprints.', 'NEW ones.', 'SOMEBODY CAME HERE TO LEARN HOW TO SHUT IT'] },
    fc_altar: { style: 'note', title: 'THE LAST HEARTH', pages: ['One house was lived in after all the others. The floor is worn in a path from the bed to the door to the hearth, by one pair of feet, for a very long time.'] },
    fc_last: { style: 'note', title: 'BY THE HEARTH', pages: ['The last of them, sitting against the wall, with a tablet in its lap. It wrote until the clay ran out. The final line: "IT WAS NEVER ANGRY. IT ONLY KEPT THE ACCOUNT. I THINK IT WILL COME BACK WHEN SOMEBODY ELSE NEEDS QUIET."'] },
    hs_cow: { style: 'note', title: 'A COW', pages: ['Calm. Chewing. There is a tag in her ear: "BORROWED. WEIGHED. RETURN WITH THANKS." She has done this before and has opinions about the hay.'] },
    hs_cow2: { style: 'note', title: 'A COW', pages: ['This one is humming. The Greys have put a second tag on her: "HAS HEARD THE NOTE. HOLD."'] },
    hs_notice: { style: 'plaque', title: 'A NOTICE', pages: ['Signs, and under them your alphabet in a careful hand: "THIS IS NOT THE COW SHIP. THE COW SHIP IS POLITE. WE ARE THE OTHER SHIP. WE ARE SORRY IN ADVANCE."'] },
    hs_table: { style: 'note', title: 'A TABLE', pages: ['Straps, padded, sized for a person. An instrument like a tuning fork on an arm. A dish of small grey beads, each one still ringing, faintly, on the note you know.', 'They are taking them out of people\'s heads, one at a time, and putting them in a dish.'] },
    hs_sleeper: { style: 'note', title: 'A SLEEPER', pages: ['A woman in a bus driver\'s jacket, asleep, upright, in a pod. Her face is on a poster by the Kwik Stop. The tag says: "NOTE REMOVED. DID NOT WAKE. KEEP WARM."'] },
    hs_sleeper2: { style: 'note', title: 'A SLEEPER', pages: ['A man in a night cleaner\'s overall with MERIDIAN on the pocket. The tag: "CHAIR 17. WALKED OUT OF THE BUILDING ON HIS OWN AFTER 27 YEARS. HUMMING VERY LOUD. FOUND ON THE SOUTH ROAD."'], think: ['Meridian.', 'CHAIR 17.', 'HE GOT UP AND THEY TOOK HIM'] },
    hs_theatre: { style: 'note', title: 'THE THEATRE', pages: ['A table under a ring of lights. Beside it, a cabinet of drawers, each with a few grey beads in it, sorted by how loud they ring. Above the cabinet, the outline of something large and missing, the shape of the hole cut in the saucer on the south road.', 'They are trying to rebuild an engine out of what was played to a city.'] },
  });
  Object.assign(D.clues, {
    blackout_policy: { kind: 'doc', title: 'POLICY 1999-0001', text: 'Cover for "nine hours of civic darkness, City of New Avalon". Paid for by Avalon Holdings. Issued October 8, 1999: the day BEFORE the Blackout.', img: 'stub' },
    claims_41: { kind: 'file', title: 'THE FORTY-ONE CLAIMS', text: 'Forty-one life claims for the night of the Blackout, stamped NO BODY REQUIRED, all paid to "Meridian Annex, floor 9", and all still paying out monthly.', img: 'log' },
    annex_roster: { kind: 'doc', title: 'THE ANNEX ROSTER', text: '"QUIET HOUR, FULL STRENGTH. Volunteers: 41. Result: calm, permanent. Do not move them, they are still receiving. Dilute by a factor of forty for city use."', img: 'notes' },
    archivist_reel: { kind: 'tape', title: 'REEL 0', text: 'Film of the people who watched the test: thirteen chairs under the Statehouse, silent for nine hours. At the end one holds up a note: "ACCEPTABLE. PROCEED WITH THE CITY."', img: 'tape' },
    flight_plan: { kind: 'doc', title: 'THE THURSDAY FLIGHT PLAN', text: 'Six pilotless aircraft fly the city street by street every Thursday at 3:33 a.m. "Do not overfly Little Avalon. Double pass over any address on the Monday list."', img: 'map' },
    payload_manifest: { kind: 'doc', title: 'THE TANK MANIFEST', text: '"Tank B: AGENT FORGET-ME, 0.4%. Subject retains the week but not the Thursday. Re-apply weekly." Formula from the Calm Institute.', img: 'stub' },
    star_mural: { kind: 'photo', title: 'THE MURAL', text: 'A disc landing among people, eleven thousand years ago. The stars in the painting are drawn as holes: when it was painted, the sky was open.', img: 'lights' },
    exile_frieze: { kind: 'symbol', title: 'THE FRIEZE OF THE SENDING', text: 'People carry an empty outline with an open eye for a face to a ship, and the ship takes it away. Caption: "THE ONE WE OWE. GONE."', img: 'stub' },
    first_ledger: { kind: 'doc', title: 'THE FIRST CITY\'S ACCOUNTS', text: 'Three hundred years of good harvests, each headed "OWED, FOR THE QUIET: ONE WHO LOOKS UP". Then: "NO MORE. WE WILL SEND IT AWAY."', img: 'log' },
    sky_door_tablet: { kind: 'doc', title: 'THE DOOR OF THE SKY', text: 'The plan of a lid for the world, "to be shut behind it when it is gone". They sent the lender away but nobody was left who could shut the door. It stood open until 1583.', img: 'map' },
    specimen_tags: { kind: 'file', title: 'THE SECOND REEL OF TAGS', text: '"HUMAN. CARRIES THE NOTE. HUMS WITHOUT THE TOWER. HOLD FOR THE SURGEON." 212 used, on people from the MISSING posters who are not in Little Avalon.', img: 'notes' },
    surgeon_notes: { kind: 'statement', title: 'THE SURGEON\'S NOTES', text: '"We do not take them. We take it out of them. The note is the voice of our engine. In some of them it has stayed. We cannot go home without all of it. They do not wake."', img: 'notes' },
  });
  Object.assign(D.hyps, {
    h_claims: { a: 'blackout_policy', b: 'claims_41', title: 'THE BLACKOUT WAS INSURED THE DAY BEFORE', text: 'Somebody bought cover for exactly nine hours of darkness on October 8, 1999. Forty-one people who were in one building that night are still being paid for, monthly, with no bodies. It was not an accident. It was booked.', do: { set: 'know_claims', obs: 5 } },
    h_annex: { a: 'annex_roster', b: 'archivist_reel', title: 'FORTY-ONE PEOPLE NEVER STOOD UP', text: 'The Blackout hid a test: the HUM at full strength on forty-one night workers. They are still at their desks. Thirteen people watched for nine hours and wrote: "Acceptable. Proceed with the city."', do: { set: 'know_annex', obs: 7 } },
    x_dose: { a: 'annex_roster', b: 'tape41', title: 'THE CITY GETS ONE FORTIETH', text: 'Tape 41 was the QUIET HOUR. The roster says what it does undiluted, and how much to water it down. The whole of New Avalon has been on a measured dose of what is sitting in the Annex.', do: { set: 'link_dose', obs: 5 } },
    x_watchers: { a: 'archivist_reel', b: 'session_minutes', title: 'THE THIRTEEN WERE ALREADY THIRTEEN', text: 'Thirteen chairs under the Statehouse in 1999. A quorum of thirteen in the minutes now. Terms end, faces change, and the Committee that watched the Annex is the Committee that meets after five.', do: { set: 'link_watchers', obs: 5 } },
    h_airfield: { a: 'flight_plan', b: 'payload_manifest', title: 'THE TRAILS ARE FOR FORGETTING', text: 'It was never weather. Every Thursday at 3:33 six empty aircraft spray the city with something that takes the Thursday out of the week. Whatever happens on Thursdays happens in a day nobody keeps.', do: { set: 'know_airfield', obs: 6 } },
    x_thursday: { a: 'payload_manifest', b: 'thursday_tag', title: 'THURSDAY IS WHEN IT ALL HAPPENS', text: 'The Triangle tags everything "THURSDAY". The stars slide on Thursdays. The ships fall on Thursdays. And the city is sprayed, weekly, so that Thursday is the one day nobody remembers. They are not hiding a place. They are hiding a day.', do: { set: 'link_thursday', obs: 7 } },
    h_startemple: { a: 'star_mural', b: 'exile_frieze', title: 'THEY HAVE BEEN COMING FOR ELEVEN THOUSAND YEARS', text: 'The Visitors were here long before 1583, when the sky was open, and people here gave them something to take away: an empty shape with an eye for a face. The First Ship did not bring the passenger. It brought it BACK.', do: { set: 'know_startemple', obs: 6 } },
    h_firstcity: { a: 'first_ledger', b: 'sky_door_tablet', title: 'THE FIRST CITY OWED IT TOO', text: 'A city under the marsh bought three hundred calm years at one person a year, tired of paying, sent the lender off the world, and built a door for the sky to keep it out. Nobody lived to shut the door. The debt is older than writing.', do: { set: 'know_firstcity', obs: 7 } },
    x_sameloan: { a: 'first_ledger', b: 'offering_ledger', title: 'THE SAME LOAN, ELEVEN THOUSAND YEARS APART', text: '"OWED, FOR THE QUIET: ONE WHO LOOKS UP." The first city\'s tablets and the Treasurer\'s ledger say the same thing in the same order. The Committee did not invent the bargain. It was offered the old terms.', do: { set: 'link_sameloan', obs: 6 } },
    x_shutin: { a: 'sky_door_tablet', b: 'impact_chart', title: 'THE DOOR WAS SHUT FROM THE INSIDE', text: 'The lid was built to keep the lender out. It was shut in 1583, the afternoon the lender came back. Nobody here knew how. It learned from the model in the hall, and shut the sky behind itself. It is not keeping us in. It is hiding.', do: { set: 'link_shutin', obs: 8 } },
    h_herdship: { a: 'specimen_tags', b: 'surgeon_notes', title: 'THE VISITORS WANT THEIR ENGINE BACK', text: 'There are two kinds of ship. One borrows cows. The other takes the people in whom the HUM has stayed, and cuts the note out, bead by bead, to rebuild a drive. They are sorry. Nobody they take wakes up.', do: { set: 'know_herdship', obs: 7 } },
    x_chair17: { a: 'specimen_tags', b: 'claims_41', title: 'ONE OF THE FORTY-ONE GOT UP', text: 'Calmwater pays forty-one claims. The Annex has forty chairs filled. Chair 17 walked out after twenty-seven years, humming louder than anyone alive, and the Herd Ship found him on the south road within the hour.', do: { set: 'link_chair17', obs: 5 } },
  });

  // ------------------------------------------------------------------ quests
  Q('darkhours', 'THE NINE DARK HOURS', { any: [{ clue: 'tape41' }, { flag: 'claims_in' }] }, [
    ['Find out who was ready for the Blackout.', { flag: 'claims_in' }, 'Calmwater Insurance in the Exchange has a staff door for Claims. Quote them something from that night: the tape from under City Hall.'],
    ['Find the policy.', { clue: 'blackout_policy' }, 'The File Hall, on the Claims Floor.'],
    ['Find out who was paid.', { clue: 'claims_41' }, 'The Actuaries, past the File Hall.'],
    ['Take the Adjuster\'s pass.', { item: 'annexkey' }, 'The Adjuster\'s office, at the end of the Claims Floor.'],
    ['Go where the money goes.', { flag: 'annex_in' }, 'The Meridian Annex: the whitewashed tower on the Exchange waterfront, between the warehouses.'],
    ['See what the Archivist has been filming.', { flag: 'annex_boss' }, 'The Reel Room, at the top of the Annex.'],
    ['Put that night together.', { hyp: 'h_annex' }, 'The Annex roster and Reel 0, on your board.'],
  ]);
  Q('field12', 'NO THURSDAYS', { any: [{ flag: 'seen_field12' }, { hyp: 'h_refinery' }] }, [
    ['Find where the planes come from.', { flag: 'seen_field12' }, 'The south road in the back country, east of the hospital. Look for a runway where no crop grows.'],
    ['Get inside the hangar.', { flag: 'airfield_in' }, 'The air by the door makes you forget why you came. Wear the gas mask.'],
    ['Find out what is in the tanks.', { hyp: 'h_airfield' }, 'The flight plan (Briefing Room) and the tank manifest (Tank Farm), on your board.'],
    ['Work out what Thursday is for.', { hyp: 'x_thursday' }, 'The tank manifest and the Triangle\'s Thursday tag.'],
  ]);
  Q('oldersky', 'AN OLDER SKY', { any: [{ flag: 'seen_startemple' }, { hyp: 'h_firstship' }] }, [
    ['Find the stone building nobody will measure.', { flag: 'seen_startemple' }, 'A path runs north into the woods behind the face factory, in the back country\'s east fields.'],
    ['Open the temple.', { flag: 'startemple_in' }, 'The door has a star dial. The lodge compass turns it.'],
    ['Read the walls.', { hyp: 'h_startemple' }, 'The mural and the frieze, on your board.'],
    ['Take what the priest wore.', { item: 'starkey' }, 'The Priest\'s Chamber, at the end of the temple.'],
    ['Go under the marsh.', { flag: 'firstcity_in' }, 'Four stones round a slab with a five-pointed hole, in the east of the marsh, south of the long pool.'],
    ['Find out what the first city owed.', { hyp: 'h_firstcity' }, 'The accounts (House of Tablets) and the Door of the Sky (Hall of the Door), on your board.'],
    ['Work out who shut the sky.', { hyp: 'x_shutin' }, 'The Door of the Sky and the First Ship\'s chart of five falls.'],
  ]);
  Q('herdship', 'THE OTHER SHIP', { any: [{ flag: 'met_ufo_driver' }, { flag: 'herdship_in' }] }, [
    ['Step into the light.', { flag: 'herdship_in' }, 'The small crop circle at Quiet Acres, north of the landed saucer. Talk to the Driver first.'],
    ['Find out who is in the pods.', { clue: 'specimen_tags' }, 'The Stalls, past Intake.'],
    ['Get off the ship.', { flag: 'herdship_boss' }, 'The Theatre, at the far end. The Surgeon will apologise the whole time.'],
    ['Work out what they are taking.', { hyp: 'h_herdship' }, 'The tags and the Surgeon\'s notes, on your board.'],
  ]);

  D.forum.threads.push(
    { id: 'annexthread', board: 'ufo', no: 4422310, req: { any: [{ clue: 'tape41' }, { flag: 'claims_in' }] }, title: 'the blackout. who was in the MERIDIAN ANNEX',
      op: { text: 'my mum cleaned offices in 99. she swapped her shift on oct 9 because i had a fever. the woman who covered for her never came home\nnobody was hurt in the blackout. it says so everywhere. so where is she' },
      posts: [
        { text: 'the annex had a "fire drill" at 5pm that day. everyone out. then the night crew went IN. who does a drill and then sends the cleaners in' },
        { text: 'building\'s been condemned ever since. windows painted white. lights on inside though. every night' },
        { req: { hyp: 'h_claims' }, text: 'calmwater paid 41 life claims for that night. no bodies. they are STILL paying' },
        { req: { hyp: 'h_annex' }, text: 'they\'re still in there. all of them. sitting down. i\'m sorry' },
        { req: { hyp: 'x_chair17' }, text: 'not all of them. one chair is empty' },
      ] },
    { id: 'thursdaythread', board: 'ufo', no: 4422688, req: { any: [{ flag: 'seen_field12' }, { flag: 'country_in' }] }, title: 'what did you do last thursday. no really',
      op: { text: 'serious question. not what you think you did. what do you actually REMEMBER\ni have a diary going back six years and there is not one thursday in it. i don\'t skip them. they\'re just not there' },
      posts: [
        { text: 'i... went to work? i must have' },
        { text: 'this is the dumbest thread on the board and i have been staring at my calendar for ten minutes' },
        { req: { hyp: 'h_airfield' }, text: 'it\'s in the rain. field 12, back country. six planes, no pilots. 0.4%. wear a hat. wear a MASK' },
        { req: { hyp: 'x_thursday' }, text: 'so everything they don\'t want seen, they do on the one day we can\'t keep. that\'s not a cover-up. that\'s a calendar' },
      ] },
  );

  // ------------------------------------------------------------------ OPEN QUESTIONS
  const ask = (when, q, ans) => ({ when, q, ans: ans || null });
  D.asks.push(
    ask({ hyp: 'h_blackout' }, 'If the Blackout was a test, what was it tested on?', { hyp: 'h_annex' }),
    ask({ hyp: 'h_claims' }, 'Why is Calmwater still paying forty-one claims after twenty-seven years?', { hyp: 'h_annex' }),
    ask({ hyp: 'h_annex' }, 'Why keep the forty-one alive?'),
    ask({ hyp: 'h_annex' }, 'One chair in the Annex is empty. Who got up?', { hyp: 'x_chair17' }),
    ask({ hyp: 'x_chair17' }, 'What woke Chair 17 after twenty-seven years?'),
    ask({ hyp: 'h_airfield' }, 'What happens on Thursdays that a whole city has to forget?', { hyp: 'x_thursday' }),
    ask({ hyp: 'x_thursday' }, 'What did YOU do last Thursday?'),
    ask({ hyp: 'h_startemple' }, 'Why did the Visitors agree to carry it away, eleven thousand years ago?'),
    ask({ hyp: 'h_firstcity' }, 'What happened to the first city after it stopped paying?'),
    ask({ hyp: 'h_firstcity' }, 'Whose are the new fingerprints on the model of the sky door?', { hyp: 'x_shutin' }),
    ask({ hyp: 'x_shutin' }, 'If the Creditor shut the sky to hide, what is it hiding from?'),
    ask({ hyp: 'x_sameloan' }, 'Who offered the Committee the old terms?'),
    ask({ hyp: 'h_herdship' }, 'If the Visitors get all of their engine back, what happens to the people it is taken from?'),
    ask({ hyp: 'h_herdship' }, 'Is the note still in you?'),
  );
})(typeof window !== 'undefined' ? window : globalThis);
