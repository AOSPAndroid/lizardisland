// ============================================================================
// THE RABBIT HOLE: the city underneath. Every part of the city has sewers and a station of its own now.
//
//   THE MIDTOWN SEWERS   (midsewers)  under Central Ave and Harbor Ave: the Squat (people live here), the Dry Bed
//   UNDER THE GRID       (gridsewers) under the business district: the New Remainder, the Reservoir
//   THE SUMP             (sump)       under the old sewers: a whole town on stilts over the sludge
//   MAIN STREET / STACKS HILL / MIDTOWN CENTRAL stations: the line that works. Busy people in suits, all miserable.
//   CENTRAL DEEP / THE DEEP CONCOURSE: three escalators down, a line that is "suspended" and runs anyway.
//
// The trains join them: board a waiting carriage on a platform and get off at the next station.
// Everyone who lives down here will tell you why, if you ask.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, A = D.maps.avalon, DIST = D.maps.district, SEW = D.maps.sewers, CON = D.maps.concourse;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const E = (type, x, y, o) => Object.assign({ k: 'foe', type, x, y }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x, y, dir });
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Ch = (id, x, y, give, o) => Object.assign({ k: 'chest', id, x, y, give }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const UP = (id, x, y, to, at, o) => Object.assign({ k: 'exit', kind: 'ladderup', id, x, y, walk: false, to, at, label: 'CLIMB' }, o);
  const DOWN = (id, x, y, to, at, o) => Object.assign({ k: 'exit', kind: 'shaft', id, x, y, walk: false, to, at, label: 'DESCEND' }, o);
  const MAN = (id, x, y, to, at) => ({ k: 'exit', kind: 'manhole', id, x, y, walk: false, to, at, needs: { item: ['crowbar', 'flashlight'] }, deny: 'manhole', label: 'OPEN' });
  const STAIRS = (id, x, y, to, at, label) => ({ k: 'exit', kind: 'stairsdown', id, x, y, walk: false, to, at, label: label || 'GO DOWN' });
  const talk = (id, who, ch, lines) => { D.scripts[id] = [{ who, say: lines }]; if (D.portraits) D.portraits[who] = ch; };
  const read = (id, style, title, text) => { D.reads[id] = { style, title, pages: [].concat(text) }; };
  // a shack: a fence round a little room with a gap for a door, and somebody's bed in it
  const shack = (paint, objs, x, y, w, h, inside, door) => {
    paint.push(['F', x, y, x + w - 1, y + h - 1], ['n', x + 1, y + 1, x + w - 2, y + h - 2]);
    const dx = x + (door != null ? door : Math.floor(w / 2)); paint.push(['n', dx, y + h - 1, dx, y + h - 1]);
    objs.push(P(inside || 'cot', x + 1, y + 1.2));
  };

  // =================================================================== THE MIDTOWN SEWERS (one floor under Central Ave and Harbor Ave)
  {
    const paint = [['fill', '#'],
      ['n', 2, 15, 127, 16], ['~', 2, 17, 127, 19], ['n', 2, 20, 127, 21],          // the Central Ave trunk
      ['n', 2, 45, 127, 46], ['~', 2, 47, 127, 49], ['n', 2, 50, 127, 51],          // the Harbor Ave trunk
      ['n', 10, 22, 11, 44], ['n', 60, 22, 61, 44], ['n', 118, 22, 119, 44],        // the cross tunnels
      ['n', 30, 22, 31, 25], ['d', 18, 26, 48, 40],                                 // THE DRY BED (an old overflow basin)
      ['n', 85, 22, 86, 24], ['n', 62, 32, 67, 33], ['n', 68, 25, 110, 41],          // THE SQUAT
      ['n', 110, 13, 111, 14], ['n', 104, 2, 126, 12],                              // THE PUMP HALL
      ['n', 126, 20, 127, 21],
    ];
    for (const x of [12, 40, 70, 100, 120]) paint.push(['b', x, 17, x + 1, 19]);
    for (const x of [20, 55, 90, 115]) paint.push(['b', x, 47, x + 1, 49]);
    const objs = [
      S('ms1', 34.4, 15.6, 'right'), UP('ms1up', 33, 14.9, 'avalon', 'ms1'), S('ms2', 99.4, 15.6, 'right'), UP('ms2up', 98, 14.9, 'avalon', 'ms2'),
      S('ms3', 24.4, 45.6, 'right'), UP('ms3up', 23, 44.9, 'avalon', 'ms3'), S('ms4', 86.4, 45.6, 'right'), UP('ms4up', 85, 44.9, 'avalon', 'ms4'),
      S('fromstation', 124.6, 20.6, 'left'), X('tostation', 127, 20, 'midtown_stn', 'fromsewer', { th: 2 }),
      E('rat', 20, 15.6), E('rat', 52, 20.6), E('rat', 90, 15.6), E('rat', 40, 50.6), E('rat', 100, 45.6),
      W('graffiti', 46, 14, { read: 'ms_graf1' }), W('notice', 76, 14, { read: 'ms_notice' }), W('graffiti', 64, 44, { read: 'ms_graf2' }), P('pipeend', 8, 15.5), P('pipeend', 116, 50.5),
      // THE DRY BED: people who drink to stay warm, and one who wants to talk
      E('drunk', 24, 30), E('drunk', 40, 34), E('drunk', 30, 38.5), N('ms_bottle', 'sailor', 44, 29), P('cot', 45.8, 28.4), P('barrel', 20, 27.4), P('sacks', 46.4, 38.6), P('campfire', 33, 32),
      Ch('mschest1', 19.4, 39.2, 'coins:25'), W('graffiti', 26, 25, { read: 'ms_drybed' }), L(33, 32, 56, '#ffb060', { flicker: 1 }),
      // THE SQUAT: twenty-odd people, a fire, rules
      N('ms_lou', 'janitor', 88, 31.4), N('ms_dee', 'granny', 74, 33.6), N('ms_ray', 'suit', 96.6, 39.6), N('ms_kit', 'janitor', 104, 33.4), N('ms_june', 'tourist', 81.6, 39.4), N('ms_sam', 'fisher', 71, 39.6),
      P('campfire', 88, 34), P('campfire', 100, 38.6), P('laundry', 77, 31.4), P('laundry', 97, 31.4), P('couch', 86, 37.4), P('radio', 90.6, 37.6, { read: 'ms_radio' }), P('table2', 92, 34.4),
      W('sign2', 84, 24, { read: 'ms_rules' }), Ch('mschest2', 108.6, 39.6, 'drink'), L(88, 33, 64, '#ffb060', { flicker: 1 }), L(100, 38, 50, '#ffb060', { flicker: 1 }), L(76, 29, 40, '#ffd9a0'), L(74, 37, 40, '#ffd9a0'), L(104, 29, 40, '#ffd9a0'),
      // THE PUMP HALL: the city pumps the water out of here, and something else in
      P('generator', 112, 6, { read: 'ms_pump' }), P('valve', 106, 3.6), P('valve', 124, 3.6), P('server', 120, 6.4), P('pipeend', 116, 10.6), E('rat', 108, 9), E('rat', 122, 9),
      Ch('mschest3', 125, 10.6, 'coins:35'), L(115, 7, 40, '#cfe8ff', { flicker: 1 }),
      L(34, 15, 16, '#9fb8ff'), L(99, 15, 16, '#9fb8ff'), L(24, 45, 16, '#9fb8ff'), L(86, 45, 16, '#9fb8ff'), L(60, 18, 20, '#9fb8ff'), L(60, 48, 20, '#9fb8ff'),
      Z('msz0', 0, 0, 129, 59, { set: 'midsewers_in' }), Z('msa1', 2, 15, 127, 21, { area: 'THE CENTRAL AVE TRUNK' }), Z('msa2', 2, 45, 127, 51, { area: 'THE HARBOR AVE TRUNK' }),
      Z('msa3', 18, 26, 48, 40, { area: 'THE DRY BED' }), Z('msa4', 68, 25, 110, 41, { area: 'THE SQUAT' }), Z('msa5', 104, 2, 126, 12, { area: 'THE PUMP HALL' }),
    ];
    shack(paint, objs, 70, 26, 5, 4, 'cot', 2); shack(paint, objs, 76, 26, 5, 4, 'tent', 1); shack(paint, objs, 94, 26, 5, 4, 'cot', 3);
    shack(paint, objs, 100, 26, 6, 4, 'cot', 2); shack(paint, objs, 70, 35, 5, 4, 'tent', 2); shack(paint, objs, 104, 35, 5, 4, 'cot', 1);
    D.maps.midsewers = { name: 'THE MIDTOWN SEWERS', size: [130, 60], theme: 'sewer', wallH: 9, dark: 0.64, dayDark: 0.64, outdoor: true, music: 'tense', layer: -1, paint, objs };
    A.objs.push(MAN('ms1', 223, 17, 'midsewers', 'ms1'), S('ms1', 223, 18.2, 'down'), MAN('ms2', 288, 17, 'midsewers', 'ms2'), S('ms2', 288, 18.2, 'down'),
      MAN('ms3', 213, 52, 'midsewers', 'ms3'), S('ms3', 213, 53.2, 'down'), MAN('ms4', 275, 52, 'midsewers', 'ms4'), S('ms4', 275, 53.2, 'down'));
    talk('ms_bottle', 'A MAN IN THE DRY BED', 'sailor', ['Sit down if you want. Do not mind them. They are only angry when they are awake.',
      'I had a flat over the bakery on Central. Then the bakery was Avalon Holdings and the flat was "a growth opportunity". Rent tripled on a Thursday.',
      'The bottle keeps the cold out. The cold down here is not the weather, it is the pipes. Something runs through them that hums.']);
    talk('ms_lou', 'LOU, WHO BUILT THE FIRST SHACK', 'janitor', ['Welcome to the Squat. You are not the city, so you are welcome.',
      'I was a site foreman. I built half the towers up there. When the work stopped they took the flat, the van, the name on the door. Down here nobody can take the floor. It is the city\'s floor and the city says nobody lives here.',
      'Rules are on the sign. No names unless you give them. Share the fire. Nobody goes to the Pump Hall alone.']);
    talk('ms_dee', 'DEE', 'granny', ['Mind the laundry, love, it is the only clean thing for a mile.',
      'Forty-one years in Midtown. My building got bought, then "renovated", then it was offices for a company with no name on the door. They gave me a voucher for a hotel. The hotel was them too.',
      'It is warm down here. Warmer than it should be. Lou says do not ask why.']);
    talk('ms_ray', 'RAY, IN A SUIT', 'suit', ['I still put the suit on every morning. Habit. Dignity. I am not sure which.',
      'I was in compliance at a firm on Central. I flagged one transfer. Just one. By Friday my badge did not open the doors, my bank did not know me and my landlord had a letter saying I had moved out. I had not.',
      'I keep the paperwork in a bag. One day somebody up there will want to see it. Will you want to see it?']);
    talk('ms_kit', 'KIT, WHO FIXES THINGS', 'janitor', ['Lights, radios, the pump for the washing. If it hums I can fix it. Except the one thing down here that hums on its own.',
      'I worked maintenance for the Pump Hall. Then a man in a grey coat came and the night shift was "outsourced". I knew the tunnels better than the people who fired me, so I stayed.',
      'Do not drink from the Central trunk. Do not sleep near the Pump Hall. You get dreams about counting.']);
    talk('ms_june', 'JUNE, NEW HERE', 'tourist', ['Two weeks. Lou says after a month it stops feeling like you fell.',
      'I missed one payment. One. The app sent me a notice, then a second notice, then my key did not work. The app is called Calm. It was very calm about it.',
      'Up there they walk past the grate on Harbor Ave and nobody looks down. I used to be one of them. I did not look down either.']);
    talk('ms_sam', 'SAM', 'fisher', ['I fished the harbor for thirty years. Then the harbor was "redeveloped". They put a fence round the water.',
      'The Squat is not so bad. It is the only place in Midtown where people know your face. Up there they know your score.']);
    read('ms_rules', 'sign', 'THE SQUAT: RULES', ['1. NO NAMES UNLESS YOU GIVE THEM.  2. SHARE THE FIRE.  3. NOBODY GOES TO THE PUMP HALL ALONE.  4. IF A MAN IN A GREY COAT COMES, WE ARE NOT HERE.  5. WE ARE NOT HERE.']);
    read('ms_notice', 'notice', 'CITY NOTICE', ['NOTICE: THERE IS NO ONE LIVING IN THE MIDTOWN SEWERS. ANY PERSON FOUND LIVING IN THE MIDTOWN SEWERS DOES NOT EXIST AND WILL BE REMOVED. - DEPT. OF PUBLIC WORKS (A DIVISION OF AVALON HOLDINGS)']);
    read('ms_graf1', 'graffiti', 'SPRAYED ON THE TUNNEL', ['"THEY RAISED THE RENT ON THE SKY TOO"']);
    read('ms_graf2', 'graffiti', 'SPRAYED ON THE TUNNEL', ['"COUNT YOURSELF. NOBODY ELSE WILL."  Underneath, in chalk, a tally. It is long.']);
    read('ms_drybed', 'graffiti', 'CHALK ON THE BASIN WALL', ['A list of names with dates after them. Some dates are crossed out and written again later. Some are just crossed out.']);
    read('ms_radio', 'note', 'A RADIO', ['Tuned between stations. Between the stations, very faintly, a voice reads out numbers. Kit says it has been the same numbers for a year.']);
    read('ms_pump', 'notice', 'PUMP 3', ['PUMP 3 - OUTFLOW: STORM WATER.  INFLOW: [REDACTED].  DO NOT OPERATE BETWEEN 01:00 AND 04:00.  DO NOT ASK WHY.']);
  }

  // =================================================================== UNDER THE GRID (the business district's sewers)
  {
    const paint = [['fill', '#'],
      ['n', 2, 40, 165, 41], ['~', 2, 42, 165, 44], ['n', 2, 45, 165, 46],
      ['n', 2, 62, 165, 63], ['~', 2, 64, 165, 66], ['n', 2, 67, 165, 68],
      ['n', 2, 86, 165, 87], ['~', 2, 88, 165, 90], ['n', 2, 91, 165, 92],
      ['n', 30, 47, 31, 61], ['n', 120, 47, 121, 61], ['n', 30, 69, 31, 85], ['n', 150, 69, 151, 85],
      ['d', 40, 48, 80, 60], ['n', 60, 46, 61, 47],                                  // THE RESERVOIR (drained)
      ['d', 96, 70, 146, 84], ['o', 110, 74, 132, 80], ['n', 125, 69, 126, 69], ['n', 147, 76, 149, 77],   // THE NEW REMAINDER
      ['n', 6, 24, 40, 38], ['n', 20, 39, 21, 39],                                  // THE CLEARING HOUSE (an old sorting room for the post)
    ];
    for (const x of [16, 46, 76, 106, 136, 158]) paint.push(['b', x, 42, x + 1, 44], ['b', x + 4, 64, x + 5, 66], ['b', x + 8, 88, x + 9, 90]);
    const objs = [
      S('gs_m1', 92.4, 40.6, 'right'), UP('gs_m1up', 91, 39.9, 'district', 'gs_m1'), S('gs_m2', 96.4, 62.6, 'right'), UP('gs_m2up', 95, 61.9, 'district', 'gs_m2'),
      S('gs_m3', 108.4, 62.6, 'right'), UP('gs_m3up', 107, 61.9, 'district', 'gs_m3'), S('gs_m4', 53.4, 86.6, 'right'), UP('gs_m4up', 52, 85.9, 'district', 'gs_m4'),
      E('rat', 40, 40.6), E('rat', 140, 45.6), E('rat', 70, 62.6), E('rat', 20, 91.6), E('rat', 110, 86.6), E('rat', 150, 67.6),
      W('graffiti', 70, 39, { read: 'gs_graf1' }), W('notice', 130, 39, { read: 'gs_notice' }), W('graffiti', 40, 85, { read: 'gs_graf2' }),
      // THE RESERVOIR: the people who did not make it as far as the New Remainder
      E('drunk', 48, 52), E('drunk', 66, 56), E('drunk', 74, 51), E('drunk', 56, 58.6), N('gs_flask', 'suit', 44, 58.4), P('cot', 42.4, 57.4), P('campfire', 60, 54), P('barrel', 78, 49.4), P('sacks', 41, 49.4),
      Ch('gschest1', 79, 59.4, 'coins:30'), L(60, 54, 56, '#ffb060', { flicker: 1 }),
      // THE NEW REMAINDER: people who walked out of the Grid and kept going down
      N('gs_mara', 'clerk', 118, 77.4), N('gs_bo', 'janitor', 106, 75.6), N('gs_ines', 'librarian', 128, 82.6), N('gs_tom', 'suit', 138, 74.4), N('gs_wes', 'intern', 112, 82.6), N('gs_ola', 'granny', 144.6, 82.4),
      P('campfire', 121, 77), P('campfire', 108, 79), P('laundry', 116, 73.6), P('laundry', 130, 73.6), P('table2', 124, 79.6), P('radio', 133, 79.4, { read: 'gs_radio' }), P('couch', 112, 77.4),
      P('boxes', 98, 71.6, { read: 'gs_lanyards' }), W('sign2', 124, 68, { read: 'gs_welcome' }), Ch('gschest2', 145, 71.6, 'drink'), Ch('gschest3', 97, 83, 'coins:45'),
      L(121, 77, 64, '#ffb060', { flicker: 1 }), L(108, 79, 50, '#ffb060', { flicker: 1 }), L(138, 76, 44, '#ffd9a0'), L(102, 74, 36, '#ffd9a0'), L(134, 82, 36, '#ffd9a0'),
      // THE CLEARING HOUSE: every letter ever sent to somebody who works in the Grid
      P('sacks', 9, 27), P('sacks', 12, 27), P('sacks', 9, 35), P('boxes', 34, 26.6, { read: 'gs_letters' }), P('boxes', 37, 26.6), P('cabinet', 22, 25, { read: 'gs_sorting' }), P('table2', 20, 31), P('table2', 26, 31),
      E('rat', 30, 34), Ch('gschest4', 38, 36.4, 'coins:25'), L(22, 30, 36, '#ffe0a0', { flicker: 1 }),
      L(92, 40, 16, '#9fb8ff'), L(96, 62, 16, '#9fb8ff'), L(108, 62, 16, '#9fb8ff'), L(53, 86, 16, '#9fb8ff'), L(120, 52, 20, '#9fb8ff'), L(30, 76, 20, '#9fb8ff'),
      Z('gsz0', 0, 0, 167, 99, { set: 'gridsewers_in' }), Z('gsa1', 40, 48, 80, 60, { area: 'THE RESERVOIR' }), Z('gsa2', 96, 70, 146, 84, { area: 'THE NEW REMAINDER' }), Z('gsa3', 6, 24, 40, 38, { area: 'THE CLEARING HOUSE' }),
      Z('gsa4', 2, 40, 165, 46, { area: 'UNDER NORTH STREET' }), Z('gsa5', 2, 62, 165, 68, { area: 'UNDER MIDDLE STREET' }), Z('gsa6', 2, 86, 165, 92, { area: 'UNDER SOUTH STREET' }),
    ];
    shack(paint, objs, 100, 71, 5, 4, 'cot', 2); shack(paint, objs, 131, 71, 6, 4, 'tent', 3); shack(paint, objs, 100, 79, 5, 4, 'cot', 2);
    shack(paint, objs, 138, 77, 6, 5, 'cot', 1); shack(paint, objs, 115, 81, 5, 3, 'tent', 2);
    D.maps.gridsewers = { name: 'UNDER THE GRID', size: [168, 100], theme: 'sewer', wallH: 9, dark: 0.66, dayDark: 0.66, outdoor: true, music: 'tense', layer: -1, paint, objs };
    DIST.objs.push(MAN('gs_m1', 91, 44, 'gridsewers', 'gs_m1'), S('gs_m1', 91, 45.2, 'down'), MAN('gs_m2', 91, 66, 'gridsewers', 'gs_m2'), S('gs_m2', 91, 67.2, 'down'),
      MAN('gs_m3', 107, 66, 'gridsewers', 'gs_m3'), S('gs_m3', 107, 67.2, 'down'), MAN('gs_m4', 52, 90, 'gridsewers', 'gs_m4'), S('gs_m4', 52, 91.2, 'down'));
    talk('gs_flask', 'A MAN WITH A FLASK', 'suit', ['Don\'t. They\'re not bad people. They\'re just awake for the first time in years and they don\'t like it.',
      'I was regional something. The dim was in the coffee, the coffee was free, and I drank a pot a day for eleven years. When they let me go the shakes came. This helps the shakes.',
      'The New Remainder is further in. They don\'t let you drink there. That\'s why I\'m here. I\'ll go tomorrow. I said that yesterday.']);
    talk('gs_mara', 'MARA, WHO WALKED OUT', 'clerk', ['You came down a manhole. Up there nobody does that. That is why we are down here.',
      'There were eleven of us. We walked out of the Grid the week the coffee machine broke. The Remainder took us in, then the van started counting people on Fridays, so we kept walking. Down.',
      'Nobody counts you down here. The first week that frightened me more than anything.']);
    talk('gs_bo', 'BO', 'janitor', ['Mind the step. I built it. I built most of the steps.',
      'I cleaned the forty-first floor of the Lull building for nine years. Nobody ever said good morning. Down here everybody says good morning. It is usually night.',
      'If you see a man in a grey coat with a clipboard, he is not real. If he talks to you, he is.']);
    talk('gs_ines', 'INES, WHO KEEPS THE LIST', 'librarian', ['I write down everyone who arrives. Name if they have one. What they did up there. The last thing they remember.',
      'Most of them remember the coffee. A cup in the morning. Then twenty years. Then the cup is cold.',
      'We have forty-three names. Up there they have forty thousand on both shifts. I think about that number a lot.']);
    talk('gs_tom', 'TOM, STILL IN THE SUIT', 'suit', ['I keep checking my phone. It does not have a signal. It has not had a signal for six months. I keep checking it.',
      'I was in a meeting. Somebody asked what day it was and nobody knew. Not one person in a room of twenty. I walked out. I am still walking out, I think.']);
    talk('gs_wes', 'WES, THE YOUNGEST', 'intern', ['I was an intern for four years. They kept saying next quarter.',
      'I stopped drinking the coffee by accident. Spilled it, every day, for a week. By Friday I could see the office properly. Everyone was smiling and nobody was blinking.']);
    talk('gs_ola', 'OLA', 'granny', ['Sit by the fire, dear. You look like you have been up there too long.',
      'My son works on the forty-first floor. I came to the Grid to bring him his lunch, like I did when he was small. He looked at me like a form he had to fill in. I did not go home. I came down here to wait for him.']);
    read('gs_welcome', 'sign', 'THE NEW REMAINDER', ['WELCOME. YOU ARE NOT LATE. YOU ARE NOT EARLY. NOBODY HERE WILL ASK YOU FOR A REPORT.  - NO COFFEE PAST THIS POINT -']);
    read('gs_notice', 'notice', 'GRID FACILITIES', ['SEWER ACCESS IS RESTRICTED TO PERSONNEL WITH A VALID LANYARD. THERE ARE NO PEOPLE IN THE SEWERS. IF YOU ARE A PERSON IN THE SEWERS, PLEASE RETURN TO YOUR DESK.']);
    read('gs_graf1', 'graffiti', 'SPRAYED ON THE TUNNEL', ['"YOU ARE NOT YOUR OUTPUT"']);
    read('gs_graf2', 'graffiti', 'SCRATCHED INTO THE BRICK', ['"8:14 / 8:14 / 8:14 / 8:14 / 8:14"  ...over and over, until the brick runs out.']);
    read('gs_radio', 'note', 'A RADIO', ['It only gets one station: the Grid\'s own. Soft music, then a voice: "Remember to hydrate. Remember to recharge. Remember." Then soft music.']);
    read('gs_lanyards', 'note', 'A BOX OF LANYARDS', ['Dozens of lanyards, cut off with scissors. Every one says AVALON HOLDINGS and a different job title. Somebody has written on the box: "WE KEPT THEM SO WE REMEMBER WHAT WE WERE CALLED."']);
    read('gs_letters', 'note', 'LETTERS', ['Undelivered post for the Grid: birthday cards, a wedding invitation, letters from mothers. All addressed to people at their desks. Stamped: "RECIPIENT UNAVAILABLE. RECIPIENT IS ALWAYS UNAVAILABLE."']);
    read('gs_sorting', 'notice', 'SORTING INSTRUCTIONS', ['ALL PERSONAL MAIL FOR GRID STAFF IS TO BE HELD HERE. STAFF HAVE NO PERSONAL LIFE DURING WORKING HOURS. WORKING HOURS ARE ALL HOURS.']);
  }

  // =================================================================== THE SUMP (a town on stilts, under the old sewers)
  {
    const paint = [['fill', '#'],
      ['d', 4, 4, 115, 60],                                                         // the cistern floor, dried to mud
      ['~', 4, 30, 115, 33], ['~', 40, 4, 43, 60], ['~', 80, 34, 83, 60],           // the sludge
      ['b', 20, 30, 21, 33], ['b', 60, 30, 61, 33], ['b', 100, 30, 101, 33], ['b', 40, 14, 43, 15], ['b', 40, 48, 43, 49], ['b', 80, 44, 83, 45],
    ];
    const objs = [
      S('top', 8, 6.6, 'down'), UP('sumpup', 6.6, 5, 'sewers', 'sumpshaft'),
      // THE MARKET (on the ground)
      N('sp_mayor', 'suit', 58, 20), N('sp_cook', 'baker', 66, 16.4), N('sp_trade', 'tourist', 52, 16.4), P('stall', 52, 14.6, { read: 'sp_stall' }), P('stall', 66, 14.6), P('campfire', 59, 23), P('table2', 63, 21),
      W('sign2', 58, 3, { read: 'sp_welcome' }), L(59, 20, 70, '#ffb060', { flicker: 1 }),
      // THE CHAPEL OF THE DRAIN
      N('sp_preach', 'preacher', 22, 46.4), P('candles', 18, 44), P('candles', 26, 44), P('pew', 22, 50), P('pew', 22, 54), W('graffiti', 22, 41, { read: 'sp_chapel' }), L(22, 47, 54, '#ffd9a0', { flicker: 1 }),
      // THE WORKSHOP
      N('sp_fix', 'janitor', 100, 12.4), P('generator', 106, 8, { read: 'sp_gen' }), P('boxes', 96, 6), P('crate', 110, 15), L(102, 11, 30, '#cfe8ff', { flicker: 1 }),
      // BOTTLE ALLEY: where the Sump keeps its drinkers
      E('drunk', 92, 44), E('drunk', 100, 50), E('drunk', 108, 56), N('sp_nurse', 'librarian', 96, 56.4), P('cot', 94, 58), P('cot', 98, 58), P('barrel', 112, 40),
      Ch('spchest2', 113, 58.6, 'coins:40'), L(100, 52, 50, '#ffb060', { flicker: 1 }),
      // the stilt houses' people
      N('sp_acct', 'suit', 30, 20.4), N('sp_sailor', 'fisher', 78, 46.4), N('sp_mother', 'granny', 66, 50.4),
      Ch('spchest1', 28, 9, 'drink'), P('laundry', 30, 16.4), P('campfire', 34, 22), L(30, 18, 50, '#ffb060', { flicker: 1 }), L(72, 50, 50, '#ffb060', { flicker: 1 }), L(34, 34, 44, '#ffb060', { flicker: 1 }), L(90, 22, 44, '#ffb060', { flicker: 1 }),
      Z('spz0', 0, 0, 119, 63, { set: 'sump_in' }), Z('spa1', 46, 6, 76, 28, { area: 'THE MARKET' }), Z('spa2', 6, 40, 38, 58, { area: 'THE CHAPEL OF THE DRAIN' }),
      Z('spa3', 86, 36, 115, 60, { area: 'BOTTLE ALLEY' }), Z('spa4', 88, 4, 115, 28, { area: 'THE WORKSHOP' }), Z('spa5', 6, 6, 38, 28, { area: 'STILT ROW' }),
    ];
    // stilt houses: a platform a storey up, a ladder, a fence round a bed; plank walkways between them
    const stilts = [[12, 8, 8, 6], [24, 8, 8, 6], [12, 18, 8, 6], [24, 18, 8, 6], [62, 40, 10, 7], [46, 48, 8, 6], [86, 14, 8, 6]];
    for (const [x, y, w, h] of stilts) {
      paint.push(['lv', 16, x, y, x + w - 1, y + h - 1]);
      paint.push(['ramp', 0, 16, x + 1, y + h, x + 1, y + h, 'n', 'ladder']);
      objs.push(P('cot', x + w - 2.4, y + 1.4), P('crate', x + 1.4, y + 1.4), L(x + w / 2, y + h / 2, 22, '#ffb060', { flicker: 1, z: 16 }));
    }
    paint.push(['deck', 16, 20, 9, 23, 10, 'b'], ['deck', 16, 20, 19, 23, 20, 'b'], ['deck', 16, 14, 14, 15, 17, 'b'], ['deck', 16, 26, 14, 27, 17, 'b']);
    D.maps.sump = { name: 'THE SUMP', size: [120, 64], theme: 'sewer', wallH: 12, dark: 0.58, dayDark: 0.58, outdoor: true, music: 'tense', layer: -2, paint, objs };
    SEW.objs.push(S('sumpshaft', 87, 36.4, 'down'), DOWN('sumpdown', 87, 37.6, 'sump', 'top'), W('sign2', 84, 35, { read: 'sp_down' }));
    talk('sp_mayor', 'THE MAYOR OF THE SUMP', 'suit', ['Nobody elected me. I was just the first one who stayed. That is how it works up there too, they just print it on better paper.',
      'Four hundred and twelve people live in the Sump. The census says the Sump is a drained cistern with a capacity of nothing. Both are true.',
      'We built up because the sludge comes up, and because the debt men do not climb ladders. Neither do the things that come in from the old metro at night.']);
    talk('sp_cook', 'THE COOK', 'baker', ['Soup. Do not ask what is in it. Everything is in it. That is the point of soup.',
      'I ran a restaurant on Main St for twenty years. Then the block was "acquired" and my lease was a "legacy arrangement". Now I feed four hundred people a night and nobody has ever asked for a reservation.']);
    talk('sp_trade', 'THE TRADER', 'tourist', ['Batteries, candles, socks, news. News is the expensive one.',
      'I go up twice a week through the grate behind the bakery. I bring down what falls off the back of the world. Mostly people.']);
    talk('sp_preach', 'THE PREACHER OF THE DRAIN', 'preacher', ['Come in. There is no collection. We are the collection.',
      'Everything the city throws away ends up down here. Food, furniture, people. I decided that made the Sump holy. Somebody had to.',
      'I do not preach about heaven. Heaven is up there and they have put a fee on it. I preach about the floor. The floor holds everybody.']);
    talk('sp_fix', 'THE MECHANIC', 'janitor', ['That generator runs the lights for four hundred people. It runs on whatever the old metro cable leaks. Do not tell the city.',
      'I wired the Pump Hall in Midtown. I saw what they pump in at night. I am not going to tell you. You would only go and look.']);
    talk('sp_nurse', 'THE NURSE', 'librarian', ['I keep them warm and I keep them from fighting each other. Mostly.',
      'I was a nurse at the Continuity Clinic. They had me check people who were not sick. Eyes, teeth, posture. Like livestock. I walked out with my bag and came here, where people are actually ill.',
      'The drinkers in the alley are not bad men. Most of them were happy once, on the dim. Then they stopped getting it. This is what is left when a happy that was not yours wears off.']);
    talk('sp_acct', 'THE ACCOUNTANT', 'suit', ['I kept the books for a company called Avalon Holdings. All of it was in order. Every number. That was the frightening part.',
      'The money goes in a circle. Every company owns the next one, all the way round, and at the top of the circle there is a line that just says CREDITOR. I asked who that was. I live here now.']);
    talk('sp_sailor', 'THE OLD SAILOR', 'fisher', ['Thirty years on the ferries to the islands. Then the islands were "closed for maintenance".',
      'I sleep up on the stilts. When the water comes up at night it comes up warm, and it hums, and in the morning it has gone down again and left little shells. Shells. Down here.']);
    talk('sp_mother', 'A WOMAN AT THE FIRE', 'granny', ['Mind the planks, they bounce.',
      'Up there I was a number on a waiting list. Down here I am the woman who mends coats. I would rather be the woman who mends coats.']);
    read('sp_welcome', 'sign', 'THE SUMP', ['THE SUMP. POPULATION: WE ARE NOT COUNTED. EST. BY ACCIDENT.  SOUP AT DUSK. CHAPEL AT DAWN. LADDERS UP AT NIGHT.']);
    read('sp_down', 'sign', 'A HAND-PAINTED SIGN', ['"THE SUMP - DOWN THE SHAFT - MIND YOUR HEAD - YOU ARE WELCOME"']);
    read('sp_stall', 'note', 'THE TRADER\'S STALL', ['Batteries (used, mostly). Candles. A box of keys to doors that no longer exist. A framed photo of a family nobody claims. A sign: "NEWS FROM UPSTAIRS: ASK."']);
    read('sp_chapel', 'graffiti', 'PAINTED OVER THE ALTAR', ['"THE FLOOR HOLDS EVERYBODY"']);
    read('sp_gen', 'note', 'THE GENERATOR', ['A generator built out of three generators. A cable runs from it into the rock towards the old metro. Kit\'s handwriting on the side: "IT HUMS WHEN IT IS NOT EVEN ON".']);
  }

  // =================================================================== THE STATIONS (the line that works)
  // A ticket hall a storey up, escalators down to two platforms either side of the line, a footbridge over it, and a carriage
  // waiting in a bay at the end of each platform: board it to ride to the next station.
  const MISERY = [
    ['A COMMUTER, NOT STOPPING', 'suit', ['Can\'t talk. Train. There\'s always a train.', 'I\'ve done this for nineteen years. I couldn\'t tell you a single thing I saw on the way.']],
    ['A WOMAN ON HER PHONE', 'clerk', ['...yes. Yes. No, I\'m on the platform. I\'m always on the platform.', 'Sorry. Do you know what day it is? Don\'t tell me. I don\'t want to know how many are left.']],
    ['A MAN WITH TWO PHONES', 'suit', ['Per my last email. Per my last email. Per my...', 'Do you ever feel like the trains are the job and the job is just where they drop you?']],
    ['AN INTERN WITH COFFEE', 'intern', ['This is for my manager. It\'s his ninth today. He doesn\'t drink them. He just needs them to exist.', 'I haven\'t seen daylight since March. The office has a light that looks like it.']],
    ['A MAN STARING AT THE TRACKS', 'suit', ['Every morning I think: what if I just didn\'t get on. Then I get on.', 'Thirty-one years. I\'m told I\'m a valued member of the team. I\'ve never met the team.']],
    ['A WOMAN IN A GREY SUIT', 'clerk', ['My calendar has a meeting called "Life". It keeps getting moved.', 'Don\'t smile at them. They\'ll think you\'re selling something.']],
  ];
  const HOMELESS = [
    ['A MAN ON A BENCH', 'sailor', ['They let us sleep on the benches between the last train and the first. Four hours. You learn to sleep fast.', 'The suits step over me every morning. Not one has ever stepped on me. That is a kind of manners, I suppose.']],
    ['A WOMAN WITH A TROLLEY', 'granny', ['Everything I own is in the trolley. It is more than most of them have, if you ask me. They have keys. I have things.', 'The station is warm and the guards are tired. That is the whole secret.']],
  ];
  const STATIONS = [
    { id: 'mainst_stn', name: 'MAIN STREET STATION', short: 'MAIN STREET', ups: [{ map: 'avalon', x: 51, y: 18 }, { map: 'avalon', x: 109, y: 17 }], drunk: true, sleeper: 0 },
    { id: 'stacks_stn', name: 'STACKS HILL STATION', short: 'STACKS HILL', ups: [{ map: 'avalon', x: 157, y: 30 }], sleeper: 1 },
    { id: 'midtown_stn', name: 'MIDTOWN CENTRAL', short: 'MIDTOWN CENTRAL', ups: [{ map: 'avalon', x: 252, y: 28 }, { map: 'avalon', x: 311, y: 52 }], deep: 'deep_central', sewer: 'midsewers', drunk: true },
  ];
  const SW = 96, SH = 36, HALL = 16;
  STATIONS.forEach((st, si) => {
    const paint = [['fill', '#'], ['t', 3, 3, 92, 11], ['lv', HALL, 0, 0, SW - 1, 12],                         // the ticket hall, a storey above the line
      ['t', 3, 17, 80, 21], ['q', 82, 17, 92, 20], ['q', 1, 22, 94, 25], ['t', 3, 26, 80, 30], ['q', 82, 27, 92, 30]];   // the platforms, two bays, the line
    const objs = [], walkers = [], prev = STATIONS[si - 1], next = STATIONS[si + 1];
    // escalators down from the hall (three banks), and the footbridge over the line
    for (const x of [14, 46, 70]) paint.push(['t', x, 12, x + 1, 16], ['ramp', HALL, 0, x, 12, x + 1, 16, 's', 'stairs']);
    paint.push(['ramp', 0, HALL, 38, 18, 40, 20, 's', 'stairs'], ['deck', HALL, 38, 21, 40, 26, 'm'], ['ramp', 0, HALL, 38, 27, 40, 29, 'n', 'stairs']);
    // the ways up to the street
    st.ups.forEach((u, k) => {
      const x = [24, 62][k];
      paint.push(['z', x, 1, x + 1, 2], ['lv', HALL, x, 1, x + 1, 2]);
      objs.push(X(st.id + '_up' + k, x, 1, u.map, st.id + '_e' + k, { tw: 2 }), S(st.id + '_in' + k, x + 0.5, 4.2, 'down'), W('sign2', x - 2, 2, { read: 'stn_exit' }), L(x + 1, 3, 20, '#ffe0a0'));
      D.maps[u.map].objs.push(STAIRS(st.id + '_e' + k + 'x', u.x, u.y, st.id, st.id + '_in' + k, 'METRO'), S(st.id + '_e' + k, u.x, u.y + 1.6, 'down'), P('sign', u.x + 1.6, u.y - 0.6, { read: st.id + '_sign' }));
    });
    // the carriages waiting in the bays: north bay to the next station, south bay to the one before
    const bay = (to, at, y, label, id) => { objs.push({ k: 'exit', kind: 'traincar', id, x: 86, y, walk: false, to, at, label }, S(id + '_arr', 80.4, y + 0.2, 'left'), y < 24 ? W('sign2', 82, 16, { read: id + '_dest' }) : P('sign', 79.4, 26.4, { read: id + '_dest' })); };
    if (next) { bay(next.id, next.id + '_board1_arr', 18.3, 'BOARD: TO ' + next.short, st.id + '_board0'); read(st.id + '_board0_dest', 'sign', 'NORTH BAY', ['NEXT TRAIN: ' + next.short + '. ALL TRAINS STOP AT ALL STATIONS. ALL STATIONS ARE THE SAME STATION. MIND THE GAP.']); }
    else { bay('concourse', 'fromline', 18.3, 'BOARD: TO THE GRID', st.id + '_board0'); read(st.id + '_board0_dest', 'sign', 'NORTH BAY', ['NEXT TRAIN: THE GRID (CONCOURSE). THIS TRAIN TERMINATES AT THE GRID. ALL TRAINS TERMINATE AT THE GRID.']); }
    if (prev) { bay(prev.id, prev.id + '_board0_arr', 28.3, 'BOARD: TO ' + prev.short, st.id + '_board1'); read(st.id + '_board1_dest', 'sign', 'SOUTH BAY', ['NEXT TRAIN: ' + prev.short + '. PLEASE HAVE YOUR FACE READY.']); }
    else { read(st.id + '_board1_dest', 'sign', 'SOUTH BAY', ['THIS BAY IS OUT OF SERVICE. IT HAS BEEN OUT OF SERVICE SINCE IT WAS BUILT. A TRAIN IS DUE.']); objs.push(P('sign', 79.4, 26.4, { read: st.id + '_board1_dest' })); }
    // the trains that do not stop (mind the line)
    objs.push({ k: 'trap', id: st.id + '_train', x: 1, y: 23.5, dir: [1, 0], speed: 150, r: 7, every: 10, phase: 3 + si * 2, life: 6.4, kind: 'train', burst: 4, gap: 0.15, warn: 2.4 });
    // the hall: a booth, machines, turnstiles, posters; everyone on their way somewhere
    objs.push(P('booth', 46, 5.4, { read: 'stn_booth' }), P('vending', 34, 3.6, { read: 'stn_vending' }), P('vending', 58, 3.6), W('poster', 10, 2, { read: 'stn_poster' + (si % 3) }), W('poster', 84, 2, { read: 'stn_poster' + ((si + 1) % 3) }),
      W('notice', 52, 2, { read: 'stn_timetable' }), W('sign2', 40, 2, { read: 'stn_map' }));
    for (const x of [8, 12, 20, 28, 52, 56, 64, 76, 80, 88]) objs.push(P('turnstile', x, 10.2));
    for (const x of [8, 22, 30, 56, 64, 74]) objs.push(P('bench', x, 18.4), P('bench', x + 2, 29.4));
    objs.push(W('poster', 20, 16, { read: 'stn_poster' + ((si + 2) % 3) }), W('poster', 60, 16, { read: 'stn_poster' + (si % 3) }));
    // the commuters: always going, never there
    let nc = 0; const beat = (pts) => { nc++; objs.push(E('commuter', pts[0][0], pts[0][1], { patrol: pts })); };
    for (const y of [5, 8]) { beat([[6 + nc * 7, y], [88 - nc * 5, y]]); beat([[86 - nc * 3, y], [8 + nc * 4, y]]); walkers.push({ x0: 4, y0: y + 0.5, x1: 91, y1: y + 0.5, n: 16, shapes: ['commuter'], v: 5, z: HALL }, { x0: 91, y0: y + 1.5, x1: 4, y1: y + 1.5, n: 12, shapes: ['commuter'], v: 5, z: HALL }); }
    for (const y of [19, 28]) { beat([[6 + nc * 5, y], [76 - nc * 3, y]]); walkers.push({ x0: 4, y0: y + 0.5, x1: 79, y1: y + 0.5, n: 10, shapes: ['commuter'], v: 4.6 }); }
    // people who will stop for you: three miserable ones, sometimes somebody who sleeps here, sometimes a drunk
    [[28, 7.4], [66, 19.6], [18, 28.6]].forEach(([x, y], k) => { const m = MISERY[(si * 2 + k) % MISERY.length], id = st.id + '_p' + k; talk(id, m[0], m[1], m[2]); objs.push(N(id, m[1], x, y)); });
    if (st.sleeper != null) { const h = HOMELESS[st.sleeper], id = st.id + '_h'; talk(id, h[0], h[1], h[2]); objs.push(N(id, h[1], 74.4, 28.6), P('sacks', 76.6, 29.4)); }
    if (st.drunk) objs.push(E('drunk', 6, 28.4), E('drunk', 10, 20));
    if (st.deep) {                                                  // the way down to the deep line: a door at the end of the hall that is usually locked
      paint.push(['t', 92, 5, 94, 7], ['lv', HALL, 92, 5, 94, 7]);
      objs.push(STAIRS(st.id + '_deep', 93, 5.4, st.deep, 'top', 'GO DOWN: DEEP LEVEL'), S('fromdeep', 91, 6.4, 'left'), W('sign2', 90, 2, { read: 'stn_deepsign' }), L(93, 6, 22, '#ff6a6a', { pulse: 1 }));
    }
    if (st.sewer) { paint.push(['n', 0, 27, 2, 28]); objs.push(X(st.id + '_sewer', 0, 27, st.sewer, 'fromstation', { th: 2 }), S('fromsewer', 3.6, 28, 'right'), W('notice', 4, 25, { read: 'stn_staff' })); }
    objs.push(L(24, 6, 44, '#cfe8ff'), L(64, 6, 44, '#cfe8ff'), L(20, 19, 36, '#cfe8ff', { flicker: 1 }), L(60, 19, 36, '#cfe8ff'), L(20, 28, 36, '#cfe8ff'), L(60, 28, 36, '#cfe8ff', { flicker: 1 }),
      L(86, 18, 24, '#ffe0a0'), L(86, 28, 24, '#ffe0a0'), L(39, 23, 20, '#cfe8ff', { z: HALL }),
      Z(st.id + 'z0', 0, 0, SW - 1, SH - 1, { set: st.id + '_in' }), Z(st.id + 'za', 3, 3, 92, 11, { area: st.name + ': THE TICKET HALL' }),
      Z(st.id + 'zb', 3, 17, 92, 21, { area: st.name + ': PLATFORM 1' }), Z(st.id + 'zc', 3, 26, 92, 30, { area: st.name + ': PLATFORM 2' }));
    read(st.id + '_sign', 'sign', st.name, ['METRO. ' + st.name + '. TRAINS EVERY FEW MINUTES. EVERY FEW MINUTES. EVERY FEW MINUTES.']);
    D.maps[st.id] = { name: st.name, size: [SW, SH], theme: 'metro', wallH: 10, dark: 0.48, dayDark: 0.48, outdoor: true, music: 'tense', layer: -1, rails: [24 * 8], paint, objs, walkers };
    D.places.push({ id: st.id, name: st.name + ' (METRO)', map: st.id, at: st.id + '_in0', req: { flag: st.id + '_in' } });
  });
  // the Grid's concourse: the line from Midtown comes in here too
  CON.objs.push(STAIRS('con_deep', 94, 17, 'deep_grid', 'top', 'GO DOWN: DEEP LEVEL'), S('fromdeep', 94, 19, 'down'), L(94.5, 17.5, 22, '#ff6a6a', { pulse: 1 }));
  read('stn_exit', 'sign', 'WAY OUT', ['WAY OUT. STREET LEVEL. PLEASE DO NOT LINGER AT STREET LEVEL.']);
  read('stn_booth', 'note', 'THE TICKET BOOTH', ['Closed. A card in the window: "TICKETS ARE NO LONGER REQUIRED. YOUR FACE IS YOUR TICKET. THANK YOU FOR YOUR FACE."']);
  read('stn_vending', 'note', 'A VENDING MACHINE', ['Coffee, Lull brand. Free. Also free: "Calm Bar", "Focus Gum", "Meal". The button marked "Meal" has been pressed so often it has worn through.']);
  read('stn_timetable', 'notice', 'TIMETABLE', ['FIRST TRAIN: 05:52. LAST TRAIN: 05:51. THERE IS NO GAP IN THE SERVICE. THERE IS NO GAP.']);
  read('stn_map', 'sign', 'THE LINE', ['MAIN STREET - STACKS HILL - MIDTOWN CENTRAL - THE GRID.  Below the map, smaller, a dotted line labelled "DEEP LEVEL (SUSPENDED)". The dotted line goes to the Grid as well.']);
  read('stn_deepsign', 'sign', 'DEEP LEVEL', ['DEEP LEVEL: SERVICE SUSPENDED (1983). NO PUBLIC ACCESS. STAFF ONLY. THERE ARE NO STAFF.']);
  read('stn_staff', 'notice', 'STAFF ONLY', ['STAFF ONLY. SEWER ACCESS. IF YOU ARE READING THIS YOU ARE STAFF. CONGRATULATIONS ON YOUR NEW POSITION.']);
  read('stn_poster0', 'poster', 'A POSTER', ['AVALON HOLDINGS: "WE\'RE ALREADY THERE."  A smiling family on a platform. They are all wearing lanyards, even the dog.']);
  read('stn_poster1', 'poster', 'A POSTER', ['CALMWATER: "HAVE YOU TRIED NOT WORRYING?"  Someone has written underneath: "HAVE YOU TRIED PAYING RENT?"']);
  read('stn_poster2', 'poster', 'A POSTER', ['LULL PHARMACEUTICALS: "THE FIRST CUP IS ALWAYS FREE." In small print: "So is every other cup."']);

  // =================================================================== THE DEEP LEVEL (three escalators down, a line that runs anyway)
  const DEEPS = [
    { id: 'deep_central', name: 'CENTRAL DEEP', up: { map: 'midtown_stn', at: 'fromdeep' }, other: 'deep_grid', otherName: 'THE DEEP CONCOURSE', dorm: false },
    { id: 'deep_grid', name: 'THE DEEP CONCOURSE', up: { map: 'concourse', at: 'fromdeep' }, other: 'deep_central', otherName: 'CENTRAL DEEP', dorm: true },
  ];
  DEEPS.forEach((dp, di) => {
    const DW = 90, DH = 58, paint = [['fill', '#']], objs = [], walkers = [];
    // the top landing, three long escalators with landings between them, the deep hall, the deep platforms
    paint.push(['t', 32, 2, 58, 6], ['lv', 48, 30, 0, 60, 7],
      ['t', 43, 7, 46, 12], ['ramp', 48, 32, 43, 7, 46, 12, 's', 'stairs'],
      ['t', 28, 13, 62, 16], ['lv', 32, 26, 13, 64, 17],
      ['t', 43, 17, 46, 22], ['ramp', 32, 16, 43, 17, 46, 22, 's', 'stairs'],
      ['t', 28, 23, 62, 26], ['lv', 16, 26, 23, 64, 27],
      ['t', 43, 27, 46, 32], ['ramp', 16, 0, 43, 27, 46, 32, 's', 'stairs'],
      ['t', 4, 33, 86, 38], ['t', 4, 39, 76, 42], ['q', 78, 39, 86, 42], ['q', 1, 43, 88, 46], ['t', 4, 47, 86, 51]);
    objs.push(S('top', 45, 4.4, 'down'), X(dp.id + '_upx', 45, 1, dp.up.map, dp.up.at, { tw: 2 }), L(45, 4, 24, '#ffe0a0'));
    paint.push(['z', 45, 1, 46, 1], ['lv', 48, 45, 1, 46, 1]);
    objs.push({ k: 'trap', id: dp.id + '_train', x: 1, y: 44.5, dir: [1, 0], speed: 170, r: 7, every: 14, phase: 5, life: 6, kind: 'train', burst: 4, gap: 0.15, warn: 2.8 });
    objs.push({ k: 'exit', kind: 'traincar', id: dp.id + '_board', x: 82, y: 40.3, walk: false, to: dp.other, at: dp.other + '_board_arr', label: 'BOARD: TO ' + dp.otherName }, S(dp.id + '_board_arr', 74.4, 40.4, 'left'));
    objs.push(W('sign2', 78, 38, { read: dp.id + '_bay' }));
    read(dp.id + '_bay', 'sign', 'THE DEEP LINE', ['DEEP LINE: ' + dp.otherName + '. SERVICE SUSPENDED 1983. NEXT TRAIN: NOW.']);
    // what is down here
    objs.push(W('notice', 40, 1, { read: 'deep_notice' }), W('graffiti', 30, 12, { read: 'deep_graf' + di }), W('sign2', 50, 32, { read: 'deep_clock' }), P('bench', 20, 35.4), P('bench', 60, 35.4), P('bench', 30, 49.4), P('bench', 70, 49.4));
    if (dp.dorm) {                                        // THE DORMITORY PLATFORM: where the Grid's night shift sleeps between shifts, standing up
      for (let x = 6; x < 76; x += 4) objs.push(P('cot', x, 49.4));
      for (let k = 0; k < 8; k++) objs.push(E('commuter', 8 + k * 9, 48.6, { patrol: [[8 + k * 9, 48.6], [8 + k * 9 + 0.4, 48.6]] }));
      objs.push(N('deep_warden', 'mailman', 46, 36.4), W('notice', 60, 32, { read: 'deep_dorm' }));
      talk('deep_warden', 'THE DORMITORY WARDEN', 'mailman', ['Shh. They\'re resting. Four hours, standing up, then the 05:52 takes them back up. Every night. Forty thousand of them, in turns.',
        'They don\'t lie down. They never lie down. I put the cots out anyway, every night. Nobody has used one yet. One day somebody will, and I want there to be a cot.',
        'You came down the escalators. Nobody comes down the escalators. They come in on the deep line, from Midtown, from places that aren\'t on the map.']);
    } else {
      objs.push(N('deep_porter', 'janitor', 22, 36.4), N('deep_waiting', 'suit', 66, 49.4));
      talk('deep_porter', 'THE NIGHT PORTER', 'janitor', ['Deep level. Suspended since 1983. I\'ve swept it every night since 1983. Something has to be clean for when it isn\'t suspended any more.',
        'The trains still come. Nobody drives them. They come from the Grid and go back to the Grid and in between they stop here for exactly one minute, in case.',
        'In case what? I\'ve never asked. You don\'t ask down here. You sweep.']);
      talk('deep_waiting', 'A MAN WAITING', 'suit', ['I\'m waiting for the 4:44. It\'s the only train that goes somewhere else.',
        'Where? I don\'t know. That\'s the point. Every other train goes to work.', 'It hasn\'t come yet. I\'ve been here since my birthday. I don\'t remember which one.']);
      objs.push(E('commuter', 20, 50, { patrol: [[10, 50], [70, 50]] }), E('commuter', 70, 36, { patrol: [[70, 36], [12, 36]] }));
    }
    walkers.push({ x0: 5, y0: 35.5, x1: 85, y1: 35.5, n: 6, shapes: ['commuter'], v: 3.2 });
    objs.push(Ch(dp.id + '_chest', 84, 34.6, di ? 'coins:50' : 'drink'),
      L(45, 4, 30, '#ffe0a0', { z: 48 }), L(45, 15, 30, '#ffe0a0', { flicker: 1, z: 32 }), L(45, 25, 30, '#ffe0a0', { flicker: 1, z: 16 }), L(20, 36, 40, '#cfe8ff', { flicker: 1 }), L(60, 36, 40, '#cfe8ff'),
      L(30, 49, 36, '#9fb8ff', { flicker: 1 }), L(66, 49, 36, '#9fb8ff'), L(82, 40, 24, '#ff6a6a', { pulse: 1 }),
      Z(dp.id + 'z0', 0, 0, DW - 1, DH - 1, { set: dp.id + '_in' }), Z(dp.id + 'za', 4, 33, 86, 51, { area: dp.name + ': THE DEEP PLATFORMS' }), Z(dp.id + 'zb', 26, 7, 64, 32, { area: 'THE ESCALATORS (DOWN, DOWN, DOWN)' }));
    D.maps[dp.id] = { name: dp.name, size: [DW, DH], theme: 'metro', wallH: 12, dark: 0.62, dayDark: 0.62, outdoor: true, music: 'tense', layer: -3, rails: [44 * 8], paint, objs, walkers };
  });
  D.areaSub = Object.assign(D.areaSub || {}, { midsewers: 'POPULATION: OFFICIALLY NONE', gridsewers: 'NO LANYARD REQUIRED', sump: 'EST. BY ACCIDENT', mainst_stn: 'MIND THE GAP',
    stacks_stn: 'MIND THE GAP', midtown_stn: 'MIND THE GAP. MIND THE TIME.', deep_central: 'SERVICE SUSPENDED (1983)', deep_grid: 'REST PERIOD 01:48 - 05:52' });
  read('deep_notice', 'notice', 'DEEP LEVEL', ['DEEP LEVEL. 48 METRES BELOW STREET. THERE IS NO SIGNAL HERE. THERE IS NO NEED FOR A SIGNAL HERE. PLEASE CONTINUE TO BE CALM.']);
  read('deep_graf0', 'graffiti', 'SCRATCHED BY THE ESCALATOR', ['"HOW FAR DOWN DOES IT GO"  and under it, in another hand: "FURTHER THAN THE TRAINS"']);
  read('deep_graf1', 'graffiti', 'SCRATCHED BY THE ESCALATOR', ['"WE SLEEP STANDING UP SO WE ARE READY"']);
  read('deep_clock', 'sign', 'THE PLATFORM CLOCK', ['The clock says 4:44. It has always said 4:44. The second hand moves, but the minutes do not.']);
  read('deep_dorm', 'notice', 'NIGHT SHIFT', ['REST PERIOD: 01:48 - 05:52. RESTING STAFF ARE TO REMAIN UPRIGHT. A HORIZONTAL EMPLOYEE IS A RESIGNED EMPLOYEE.']);
})(typeof window !== 'undefined' ? window : globalThis);
