// ============================================================================
// THE RABBIT HOLE: five ways down. Saucers in the Back Country: four wrecks (one a week old on the south
// road, one sunk in the marsh, one frozen on Mount Grumble, one four hundred years old in a clearing in the
// north-west woods), one that still works (parked in a crop circle), and more of them overhead.
// You can go inside the oldest: THE FIRST SHIP (no fights), where one of the crew is still waiting to go home.
// What it adds to the maze: the Visitors never meant to stay. They delivered one passenger in 1583 and found
// the sky shut behind them. The passenger drew an open eye on its door. The HUM runs on a stolen drive.
// Nothing here closes the book: every theory in this file opens more questions (see the end).
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, CTRY = D.maps.country;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const E = (type, x, y, o) => Object.assign({ k: 'foe', type, x, y }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const Q = (id, title, req, steps, side) => D.quests.push({ id, title, req, side: !!side, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const kit = (map, at, items, flags) => ({ map, at, st: { items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 14, weapon: 'bat' } });
  const CALM = [22, 13];
  // a clue lying about in the open: the same two-step script the level builder writes for a room's clue
  const clueAt = (sid, kind, x, y, clue, lines) => { D.scripts[sid] = [{ if: { noClue: clue }, say: lines, do: { clue } }, { say: [lines[lines.length - 1]] }]; return P(kind, x, y, { id: sid, act: sid }); };
  // nothing that was scattered at random stays under a saucer
  const clear = (x0, y0, x1, y1) => { CTRY.objs = CTRY.objs.filter(o => !(o.k === 'prop' && o.x >= x0 && o.x <= x1 && o.y >= y0 && o.y <= y1)); };

  // what you bump into is a little smaller than the picture (render.js: PROP_R), so the rim overhangs
  Object.assign(D.props, {
    ufowreck: { w: 28, h: 26 }, ufoold: { w: 42, h: 36 }, ufoice: { w: 24, h: 22 }, ufosunk: { w: 28, h: 26 }, ufoparked: { w: 20, h: 16 },
    ufodebris: { w: 7, h: 4 }, ufopod: { w: 6, h: 6 }, ufohatch: { w: 8, h: 6, solid: false }, ufohover: { w: 4, h: 4, solid: false },
    crater: { w: 20, h: 12, solid: false }, skid: { w: 20, h: 6, solid: false },
  });
  // the crew of the newest wreck: frightened, and they only shoot at what comes close
  C.foes.castaway = Object.assign({}, C.foes.grey, { name: 'CASTAWAY', sight: 34, coins: [2, 4] });

  // ------------------------------------------------------------------ 1. THE CRASH SITE: down last Thursday, south of Array 7
  clear(108, 133, 146, 141);
  CTRY.objs.push(
    P('skid', 135, 137, { r: 50 }), P('crater', 124, 137.3, { r: 23, smoke: 1 }), P('ufowreck', 124, 137, { read: 'uf_fresh' }),
    P('ufodebris', 131, 134.6), P('ufodebris', 137.4, 139.2), P('ufodebris', 143, 135.6), P('ufodebris', 118.4, 140),
    P('ufopod', 112.6, 138.4, { read: 'uf_pod' }), P('sign', 120.4, 133, { read: 'uf_freshsign' }),
    clueAt('uf_tagc', 'papers', 129, 133.6, 'wreck_tag', ['A clipboard, dropped in a hurry. "RECOVERY ORDER. BALLOON 5. Down on the south road, Thursday. Crew at large, armed, frightened. Take the drive. Bury the rest. Tell the paper it was weather."', 'Stamped: Bureau of Continuity. Dated: the Wednesday. They wrote the order the day BEFORE it fell.']),
    E('castaway', 119.5, 138), E('castaway', 128.6, 140.2), E('castaway', 115.6, 140.2),
    L(124.5, 137.5, 56, '#8dffb0', { flicker: 1 }),
    Z('uf_z_fresh', 110, 133, 145, 141, { area: 'THE CRASH SITE', set: 'ufo_fresh' }),
  );

  // ------------------------------------------------------------------ 2. THE DROWNED ONE: in the big pool in the marsh, at the end of a pier
  CTRY.paint.push(['b', 51, 121, 52, 127]);
  clear(49, 119, 54.5, 128);
  CTRY.objs.push(
    P('ufosunk', 52, 130, { read: 'uf_sunk' }), P('sign', 49.6, 120.4, { read: 'uf_sunksign' }),
    clueAt('uf_docket', 'papers', 51.4, 124.6, 'drive_docket', ['A salvage docket in a plastic sleeve, nailed to the pier. "BALLOON 4. Sunk here 1983, after removal of one (1) drive unit. Deliver to: WAVE 9 transmitter site. DO NOT SWITCH ON INDOORS."', '1983. The year the HUM started. They did not build what is in that tower. They unbolted it from this.']),
    L(52.5, 130.5, 50, '#7dffc0', { flicker: 1 }),
    Z('uf_z_sunk', 44, 119, 60, 134, { area: 'THE DROWNED ONE', set: 'ufo_sunk' }),
  );

  // ------------------------------------------------------------------ 3. THE FROZEN ONE: on the snow tier of Mount Grumble
  clear(78, 8.5, 91, 16);
  CTRY.objs.push(
    P('ufoice', 84, 12, { read: 'uf_ice' }), P('icecol', 80, 14.8, { read: 'uf_icecol' }), P('snowpile', 88.6, 10),
    clueAt('uf_frozen', 'papers', 87.4, 14.6, 'frozen_log', ['A plate of hull metal, the size of a tea tray, with one line scratched into it from the inside. Somebody has translated it underneath in pencil.', '"WE WERE NOT STRUCK. THERE WAS NOTHING TO STRIKE US. WE ROSE, AND AT THE SAME HEIGHT AS THE OTHERS, WE WERE REFUSED."']),
    L(84.5, 12.5, 44, '#b0e8ff'),
    Z('uf_z_ice', 77, 8, 92, 16, { area: 'THE FROZEN ONE', set: 'ufo_ice', zmin: 40 }),
  );

  // ------------------------------------------------------------------ 4. THE OLD CLEARING: the first one, in the north-west woods (and the way in)
  for (let y = 13; y <= 33; y++) { const v = (y - 23) / 10.4; if (Math.abs(v) < 1) { const hw = Math.round(12 * Math.sqrt(1 - v * v)); CTRY.paint.push([',', 24 - hw, y, 25 + hw, y]); } }
  CTRY.paint.push(['d', 24, 27, 25, 49]);
  CTRY.objs.push(
    P('ufoold', 24, 22, { read: 'uf_old' }), P('sign', 26.6, 48.2, { read: 'uf_pathsign' }), P('sign', 28, 26.4, { read: 'uf_oldsign' }),
    L(24.5, 25.5, 40, '#9dffb8', { flicker: 1 }), L(24.5, 21, 60, '#7ad0a0'),
    Z('uf_z_old', 12, 13, 37, 33, { area: 'THE OLD CLEARING', set: 'ufo_old' }),
  );
  // somebody stood a ring of stones round it, a long time ago. The woods have been trying to cover it up since
  for (let k = 0; k < 10; k++) { const a = (k + 0.5) / 10 * Math.PI * 2, x = 24.5 + Math.cos(a) * 8.6, y = 22.6 + Math.sin(a) * 7.2; if (Math.abs(x - 24.5) < 2.2 && y > 26) continue; CTRY.objs.push(P('stone', Math.round(x * 2) / 2 - 0.5, Math.round(y * 2) / 2 - 0.5)); }
  CTRY.objs.push(P('tree', 15, 19), P('tree', 34, 18), P('tree', 16, 28), P('tree', 33, 28.6), P('bush', 18, 15.6), P('bush', 31, 15.6), P('bush', 13.6, 23.6), P('bush', 35, 24), P('ufodebris', 19, 29.6), P('ufodebris', 31, 30.4));

  // ------------------------------------------------------------------ 5. THE LANDING: one that still works, in the big crop circle, and two more hanging over the cows
  for (let y = 83; y <= 93; y++) for (let x = 37; x <= 47; x++) if (Math.hypot(x - 42, y - 88) < 4.4) CTRY.paint.push([',', x, y, x, y]);
  CTRY.objs.push(
    P('ufoparked', 42, 88, { read: 'uf_parked' }), N('ufo_driver', 'grey', 45.4, 90.2, { face: 'left' }),
    L(42.5, 88.5, 56, '#ffdc78', { flicker: 1 }), P('ufohover', 48, 90.8), P('ufohover', 30, 76.8),
    Z('uf_z_parked', 36, 82, 48, 94, { area: 'THE LANDING', set: 'ufo_parked' }),
  );
  // scrap, here and there, where the pieces came down
  CTRY.objs.push(P('ufodebris', 102, 46.4, { read: 'uf_scrap1' }), P('ufodebris', 181, 60.6, { read: 'uf_scrap2' }), P('ufodebris', 68, 97.2, { read: 'uf_scrap3' }));
  CTRY.saucers = 5;                                              // overhead (render.js draws them; the game does not know they exist)

  // ------------------------------------------------------------------ THE FIRST SHIP (no fights): inside the oldest one
  D.buildLevel({ id: 'firstship', name: 'THE FIRST SHIP', place: 'THE FIRST SHIP (THE OLD CLEARING)', theme: 'saucer', peaceful: true, dark: 0.72, lightCol: '#a8ffc8', flicker: 1, wallH: 10, room: CALM, music: 'tense',
    entry: { map: 'country', at: 'firstshipdoor', walk: false, kind: 'ufohatch', label: 'GO IN', x: 24, y: 25, sx: 24.5, sy: 27.6, sdir: 'down', objs: [P('ufohatch', 24, 25)] },
    rooms: [
      { name: 'THE HOLD', floor: 'n', gate: 'open',
        props: [['ufopod', 4, 2.6, { read: 'fs_pods' }], ['ufopod', 6.6, 2.6], ['ufopod', 14.4, 2.6], ['ufopod', 17, 2.6], ['ufopod', 4, 10.4], ['ufopod', 6.6, 10.4], ['ufopod', 14.4, 10.4], ['ufopod', 17, 10.4, { read: 'fs_pod12' }]],
        walls: [['glyphs', 16, { read: 'fs_glyphs' }]] },
      { name: 'THE BRIDGE', floor: 'n', gate: 'open', npc: ['firstship_one', 'grey', 10.5, 3.6],
        props: [['monitor', 4.6, 2.2, { read: 'fs_screen' }], ['monitor', 16, 2.2, { read: 'fs_screen2' }], ['globe', 16, 10.4, { read: 'fs_globe' }]], walls: [['stars', 7, { read: 'fs_stars' }]],
        clue: ['papers', 4.6, 10.4, 'ship_log', ['The ship\'s log, on a sheet of something that is not paper. The One Who Stayed has written your alphabet under every line, in a careful hand, in case anybody ever came.', '"1583 BY THEIR COUNT. CREW: TWELVE. PASSENGER: ONE. NOT LISTED. PAID IN ADVANCE. NEEDS NO SEAT. NEEDS NO AIR. LEFT THE SHIP BEFORE THE HATCH WAS OPEN. DREW AN OPEN EYE ON ITS DOOR."']] },
      { name: 'THE CHART ROOM', floor: 'n', gate: 'open',
        props: [['telescope', 16, 2.6, { read: 'fs_scope' }], ['desk2', 15, 10.4, { read: 'fs_desk' }], ['cabinet', 4, 2.4, { read: 'fs_cabinet' }]], walls: [['wallscreens', 8, { read: 'fs_wall' }]],
        clue: ['papers', 5, 10.4, 'impact_chart', ['A chart of five lines going up from the same country, in five different centuries. Each line stops at exactly the same height, with a small neat cross. 1583. 1701. 1847. 1983. Last Thursday.', 'There is a word written across the top where the lines stop. Underneath, in your alphabet: "THE LID. IT WAS NOT THERE WHEN WE CAME DOWN."']] },
      { name: 'THE THIRTEENTH BERTH', floor: 'k', gate: 'open',
        props: [['ufopod', 10.5, 5.6, { read: 'fs_berth' }], ['candles', 5, 3], ['candles', 16, 3], ['candles', 5, 9.6], ['candles', 16, 9.6]], walls: [['glyphs', 6, { read: 'fs_eye' }]] },
    ],
    hyp: 'h_firstship', relayAt: [18.6, 1.6], kit: kit('country', 'firstshipdoor', {}, { country_in: true }) });

  // ------------------------------------------------------------------ people (two of them, neither a person)
  const FIVE = ['ufo_fresh', 'ufo_sunk', 'ufo_ice', 'ufo_old', 'ufo_parked'];
  Object.assign(D.scripts, {
    firstship_one: [
      { if: { not: 'met_firstship_one' }, who: 'THE ONE WHO STAYED', say: ['You are the first through that hatch since the men in grey coats. They took the drive out of the fourth ship. They bolted a box to my wall. They left me the lights. Sit.',
        'We came down in the year you call 1583. Twelve of us, and a passenger. We were only carrying. We were paid in advance.',
        'When we had set it down we turned for home, and up was shut. It has been shut ever since. Four more ships came to fetch us. You will have seen where they are.',
        'The log is on the floor there. The chart is next door. Read them in that order. And then do not go into the last room.'], do: { set: 'met_firstship_one' } },
      { if: { flag: FIVE, not: 'ufo_paid' }, who: 'THE ONE WHO STAYED', say: ['You have stood at all five. Nobody has stood at all five. Not even the grey coats: they lost the frozen one in a filing cabinet.',
        'Then somebody has counted us. That is all I wanted. Take this. It was the passenger\'s fare. In four hundred years, none of us has dared to spend it.'], do: { set: 'ufo_paid', give: 'heartp', coins: 60 } },
      { if: { hyp: 'x_passenger', not: 'ufo_favour' }, who: 'THE ONE WHO STAYED', say: ['Yes. That is what we carried. No, I do not know what it is. It did not need a seat. It did not need air. It did not cast anything on the wall.',
        'When it left, it thanked us. That was the worst of it. It said: "I shall remember this as a favour."', 'We have been owed a favour for four hundred years. Every night I ask the dark not to let it be repaid.'], do: { set: 'ufo_favour' } },
      { if: { hyp: 'h_firstship' }, who: 'THE ONE WHO STAYED', say: ['The young ones in the corn go home "the usual way": along, through the fog, out past your islands. I have never heard of one arriving.', 'I am too old to go along. I came down. I should like to go up.'] },
      { who: 'THE ONE WHO STAYED', say: ['The log, then the chart. In that order. And leave the last room be.'] },
    ],
    ufo_driver: [
      { if: { not: 'met_ufo_driver' }, who: 'THE DRIVER', say: ['Weather balloon.', '...You are still looking at it. It is a weather balloon, and I am the weather. Please.',
        'Fine. We are on a break. The cows are being weighed. They come back. They always come back, and with a note.',
        'We do not go up any more. Up is shut. We go ALONG. If you want to see what becomes of the ones who try up, there are four of them lying about this county. This one makes five. Go and count.'], do: { set: 'met_ufo_driver' } },
      { if: { flag: 'know_lid' }, who: 'THE DRIVER', say: ['You have been talking to the old one in the woods. Then you know more than I am paid to.', 'Do not ask me who shut it. I drive. I only know it was not there when the First Ship came down, and it was there when the First Ship tried to leave. That is one afternoon. Somebody was quick.'] },
      { who: 'THE DRIVER', say: ['Four down, none home. We go along now. Mind the legs. They are warm.'] },
    ],
  });

  Object.assign(D.reads, {
    uf_fresh: { style: 'note', title: 'A SAUCER (LAST THURSDAY)', pages: ['It came in low from the east, ploughed up eleven fence posts and half a field, and stopped here. The hull is still ticking as it cools. Some of the lights along the rim have not noticed yet, and are still on.', 'There is a square hole in the underside where something the size of a wardrobe has been cut out. The edges of the cut are neat. The tools were not theirs.'], think: ['It crashed.', 'It was MET.', 'SOMEBODY WAS WAITING FOR IT'] },
    uf_pod: { style: 'note', title: 'A POD', pages: ['An escape pod, open, empty, warm. Three sets of small footprints lead away from it and then stop, as if their owners decided to stand very still.', 'On the inside of the lid, a sticker in your alphabet: "IN CASE OF LANDING: APOLOGISE."'] },
    uf_freshsign: { style: 'plaque', title: 'A SIGN', pages: ['"FIELD CLOSED. WEATHER BALLOON RECOVERY IN PROGRESS. NOTHING TO SEE. - BUREAU OF CONTINUITY, DEPT. OF PUBLIC FEAR"', 'The sign is older than the crash. The grass has grown up round its post.'] },
    uf_sunk: { style: 'note', title: 'A SAUCER (1983)', pages: ['Half of it is under the water. The half that is not has a steel cable round it, rusted through, and four concrete blocks. It did not sink. It was sunk.', 'Frogs live in the dome. The marsh light comes up green through the holes. If you put your hand on the hull, it is humming the same note as the city.'], think: ['It hums.', 'The SAME hum.', 'THE HUM CAME OUT OF ONE OF THESE'] },
    uf_sunksign: { style: 'plaque', title: 'A SIGN', pages: ['"DANGER. UNSTABLE PIER. STATION NINE PROPERTY. NO FISHING, NO SWIMMING, NO LOOKING."', 'Somebody has added, in biro: "why would a radio station own a pond".'] },
    uf_ice: { style: 'note', title: 'A SAUCER (1847)', pages: ['Mount Grumble\'s snow is delivered on a permit, and they have been delivering it on top of this for a very long time. Only the dome shows, and one side of the rim.', 'Through the ice you can see that the hatch is open. Whoever was inside walked out into the first winter and did not get far.'] },
    uf_icecol: { style: 'note', title: 'A COLUMN OF ICE', pages: ['There is somebody in it. Small, grey, mid-stride, one arm raised against the wind. It is still holding the hull plate it was carrying down the mountain to show somebody.', 'It has been mid-stride since 1847. There is a Bureau inventory tag frozen in beside it: "ITEM 2 OF 2. MISLAID."'] },
    uf_old: { style: 'note', title: 'A SAUCER (1583)', pages: ['It is the size of a barn and the woods have grown over it and through it. An oak has come up through one of the holes and gone on up without it. The moss is a hand deep.', 'It came down gently. Nothing is bent. It was landed, on purpose, and then never moved again. The hatch on the south side is open, and there is a light on.'], think: ['Old.', 'Older than the CITY.', 'THEY WERE HERE BEFORE THE TOWN WAS'] },
    uf_pathsign: { style: 'plaque', title: 'A SIGN', pages: ['"NO THROUGH ROAD. NOTHING UP THERE. - QUIET ACRES"', 'The path beside it is very well trodden for a path to nothing. Somebody takes a wheelbarrow up it every week.'] },
    uf_oldsign: { style: 'plaque', title: 'A STONE', pages: ['A stone, cut flat, set here by people who had no word for what they were looking at. The carving is a circle with a smaller circle on top, and under it a row of little figures walking away.', 'Under that, much newer, in paint: "B.O.C. SITE 1. DO NOT DISTURB THE OCCUPANT."'] },
    uf_parked: { style: 'note', title: 'A SAUCER (PARKED)', pages: ['It is standing on three legs in the middle of the crop circle it made, and it is warm, and every light on it works. This is what the others looked like on the way up.', 'A small card is taped inside the dome, facing out: "BACK IN 5 MINUTES." The corn round the legs has had time to go to seed.'] },
    uf_scrap1: { style: 'note', title: 'SCRAP', pages: ['Hull plate, bent like a leaf. No rust, no scorch, lighter than it looks. A hiker has propped it against a rock and scratched "NOT MINE" on it.'] },
    uf_scrap2: { style: 'note', title: 'SCRAP', pages: ['A strip of rim, with one light still in it. The light is on. It is not connected to anything. It has been on, in this field, since 1701.'] },
    uf_scrap3: { style: 'note', title: 'SCRAP', pages: ['Three plates off something round. The farmer has been using one as a trough. The cows will not drink from it.'] },
    fs_pods: { style: 'note', title: 'THE SLEEPING PODS', pages: ['Twelve pods, in two rows, for a crew of twelve. Eleven of them are open and empty and have been for four hundred years. Each one has a name on it, and under each name, a date somebody added later.', 'The dates are when they gave up waiting and walked out into the woods. The last one is 1911.'] },
    fs_pod12: { style: 'note', title: 'THE TWELFTH POD', pages: ['Still in use. There is a blanket in it, from Quiet Acres, with a cow on it. Somebody local has been looking after whoever sleeps here.'] },
    fs_glyphs: { style: 'plaque', title: 'A BOX ON THE WALL', pages: ['Most of the wall is theirs: rows of marks, cut deep. But bolted over the middle of it is a grey steel box with a Bureau seal, and the box is humming.', '"WAVE 9 RELAY. SITE 1." They have been in here. They wired the first ship into the city, and left its last sailor sitting next to it.'] },
    fs_screen: { style: 'screen', title: 'A SCREEN', pages: ['Still on. A picture of the country from above, drawn in thin green lines: the mountain, the lake, the marsh. Five small crosses. One of them is where you are standing.'] },
    fs_screen2: { style: 'screen', title: 'A SCREEN', pages: ['One line, blinking, the same line it has shown since the afternoon they tried to leave. The One Who Stayed has pencilled the meaning on the frame:', '"ASCENT REFUSED. ASCENT REFUSED. ASCENT REFUSED."'] },
    fs_globe: { style: 'note', title: 'A MODEL', pages: ['A model of this world, made by people who had seen it from outside. It is not a ball. It is a shallow dish, with a rim of white all the way round.', 'There is a second piece that fits over the top, like the cover on a cake stand. The One Who Stayed keeps it on the floor, upside down, and will not touch it.'], think: ['A dish.', 'With a LID.', 'THEY SAW IT FROM OUTSIDE AND IT HAD NO LID'] },
    fs_stars: { style: 'plaque', title: 'A STAR CHART', pages: ['Their sky, the real one, as it looked on the way in. You know the Observatory\'s plates by now. None of these stars are in the same place.', 'In the corner, in pencil: "THEIRS ARE PAINTED ON. I HAVE CHECKED. I AM SORRY."'] },
    fs_scope: { style: 'note', title: 'A TELESCOPE', pages: ['Pointed straight up through a hole in the hull and the oak. At the eyepiece, the sky looks ordinary. Then you notice that one star has a hairline scratch across it, and that the scratch does not move when the star does.'] },
    fs_desk: { style: 'note', title: 'A DESK', pages: ['Four hundred years of sums. Fuel. Height. Angle. Every page ends in the same number, underlined. The height never changes, whoever tries, whatever they fly.', 'The last page is not sums. It says: "IT IS NOT A WALL. A WALL WOULD HAVE BROKEN US. IT SIMPLY SAYS NO."'] },
    fs_cabinet: { style: 'note', title: 'A CABINET', pages: ['Things the rescue ships brought, kept tidy. A message from home, 1701: "COMING FOR YOU." A message, 1847: "COMING FOR THEM." A message, 1983: "DO NOT SEND ANY MORE."', 'Nobody listened to the last one. Somebody came last Thursday.'] },
    fs_wall: { style: 'screen', title: 'THE WALL', pages: ['Five small pictures, side by side: five ships, seen from underneath, each stopped dead in clear air. No fire. No collision. They are simply not going up any more.', 'Then they tip, the way a bottle tips when it bumps the top of the sea.'] },
    fs_berth: { style: 'note', title: 'THE THIRTEENTH BERTH', pages: ['There are twelve pods in the hold. This is the thirteenth, and it was built in a hurry, out of deck plate, in a room that was not meant to have anybody in it.', 'It has never been slept in. The lid is closed, and it is closed from the inside, and there is nothing inside. The crew lit candles round it in 1583 and somebody has kept them lit.'], think: ['Empty.', 'Locked from INSIDE.', 'SO HOW DID IT LEAVE'] },
    fs_eye: { style: 'plaque', title: 'A MARK', pages: ['Drawn on the inside of the door, in something that has stayed wet for four hundred years: an open eye.', 'You have seen it before. On a contract at the top of Coldblood Tower. On a pact under the Statehouse. Here it is older than either building. Older than the city. This is where it got off.'], think: ['The eye.', 'The SAME eye.', 'IT CAME HERE ON THIS SHIP'] },
  });

  Object.assign(D.clues, {
    wreck_tag: { kind: 'doc', title: 'A RECOVERY ORDER', text: '"BALLOON 5. Down on the south road, Thursday. Take the drive, bury the rest, tell the paper it was weather." Bureau of Continuity. Dated the Wednesday: the day BEFORE it fell.', img: 'notes' },
    drive_docket: { kind: 'doc', title: 'A SALVAGE DOCKET', text: 'Nailed to a pier in the marsh: "BALLOON 4. Sunk here 1983, after removal of one (1) drive unit. Deliver to: WAVE 9 transmitter site. Do not switch on indoors."', img: 'stub' },
    frozen_log: { kind: 'statement', title: 'THE PILOT\'S LAST LINE', text: 'Scratched inside the frozen ship: "We were not struck. There was nothing to strike us. We rose, and at the same height as the others, we were REFUSED."', img: 'notes' },
    ship_log: { kind: 'doc', title: 'THE FIRST SHIP\'S LOG', text: '1583. "Crew: twelve. Passenger: one, not listed, paid in advance. Needs no seat, no air. Left the ship before the hatch was open. Drew an open eye on its door."', img: 'log' },
    impact_chart: { kind: 'doc', title: 'THE CHART OF FIVE FALLS', text: 'Five ships in four hundred years, each trying to go home straight up. Each stops at exactly the same height. Their word for it: THE LID. "It was not there when we came down."', img: 'map' },
  });
  Object.assign(D.hyps, {
    h_firstship: { a: 'ship_log', b: 'impact_chart', title: 'THE SKY HAS A LID', text: 'The Visitors never meant to stay. They delivered one passenger in 1583, turned for home, and found the sky shut behind them. Four ships came to fetch them. All five are still here.', do: { set: 'know_lid', obs: 6 } },
    x_passenger: { a: 'ship_log', b: 'creditor_pact', title: 'THE CREDITOR CAME AS CARGO', text: 'A passenger that needed no seat and no air drew an open eye on a berth door in 1583. The same eye seals the pact under the Statehouse. The thing the city is in debt to was not summoned. It was delivered.', do: { set: 'link_passenger', obs: 7 } },
    x_lidseam: { a: 'impact_chart', b: 'sky_seam_chart', title: 'THE SEAM IS THE EDGE OF THE LID', text: 'The height where five ships stopped is the height of the line the Observatory drew across the sky. The stars that slide on Thursdays are painted on the underside of something.', do: { set: 'link_lid', obs: 6 } },
    x_engine: { a: 'drive_docket', b: 'numbers', title: 'THE HUM IS A STOLEN ENGINE', text: 'The Bureau cut the drive out of the fourth ship in 1983 and sank the hull. The HUM came on that year, at 3:33. WAVE 9 was never a transmitter. It is a starship engine bolted to a city, running, going nowhere.', do: { set: 'link_engine', obs: 6 } },
    x_closed: { a: 'wreck_tag', b: 'frozen_log', title: 'SOMEBODY SHUTS THE SKY ON PURPOSE', text: 'The order to recover the fifth ship is dated the day before it fell. The Bureau did not find a crash. It kept an appointment. Whoever refuses the ships sends the paperwork first.', rival: 'x_refused', do: { set: 'link_closed', obs: 5 } },
    x_refused: { a: 'frozen_log', b: 'impact_chart', title: 'NOBODY IS HOLDING IT SHUT', text: 'The same height, every time, for four hundred years: three centuries before there was a Bureau. The sky is not guarded. It was closed once, from inside, and whoever closed it may not be able to open it either.', rival: 'x_closed', do: { set: 'link_refused', obs: 5 } },
  });

  // ------------------------------------------------------------------ quests
  Q('fiveways', 'FIVE WAYS DOWN', { any: FIVE.map(f => ({ flag: f })).concat([{ flag: 'met_ufo_driver' }]) }, [
    ['Find the one that came down last week.', { flag: 'ufo_fresh' }, 'South of Array 7, off the south road. Follow the furrow. The crew is still about, and frightened.'],
    ['Find the one in the water.', { flag: 'ufo_sunk' }, 'In the marsh, south of the long boardwalk: a pier runs out into the big pool.'],
    ['Find the one in the ice.', { flag: 'ufo_ice' }, 'Mount Grumble, the snow tier under the summit, on the west side.'],
    ['Find the oldest one.', { flag: 'ufo_old' }, 'A path runs north into the woods behind the Quiet Acres barn. A sign says there is nothing up there.'],
    ['Find one that still works.', { flag: 'ufo_parked' }, 'The big crop circle in the south-east corner of the Quiet Acres corn.'],
    ['Tell the one who stayed that you have counted all five.', { flag: 'ufo_paid' }, 'On the bridge of the First Ship, in the old clearing.'],
  ], true);
  Q('firstship', 'THE FIRST SHIP', { any: [{ flag: 'firstship_in' }, { flag: 'ufo_old' }] }, [
    ['Go inside the oldest ship.', { flag: 'firstship_in' }, 'The hatch is on the south side, under the rim. There is a light on.'],
    ['Read the log, then the chart.', { clue: ['ship_log', 'impact_chart'] }, 'The log is on the bridge. The chart is in the room after it.'],
    ['Work out why they never left.', { hyp: 'h_firstship' }, 'The log and the chart, on your board at home.'],
    ['Find out what the passenger was.', { hyp: 'x_passenger' }, 'The First Ship\'s log, and the pact from under the Statehouse.'],
    ['Find out where the HUM came from.', { hyp: 'x_engine' }, 'The salvage docket on the marsh pier, and the numbers from Station Nine.'],
  ]);

  D.forum.threads.push(
    { id: 'fiveships', board: 'ufo', no: 4420583, req: { any: FIVE.map(f => ({ flag: f })) }, title: 'there are FIVE of them out there. count them',
      op: { text: 'back country. one on the south road, still warm. one in the marsh with a cable round it. one in the ice on grumble. one in the woods so old a tree grew through it\nand one in a cornfield with the lights ON\nall the same make. different centuries' },
      posts: [
        { text: 'weather balloons' },
        { text: 'a weather balloon with a DOME. a weather balloon with LEGS' },
        { text: 'has anyone noticed they\'re all pointing the same way. nose up. they weren\'t landing. they were LEAVING' },
        { req: { hyp: 'h_firstship' }, text: 'they hit something. same height every time. the old one in the woods has a chart. they call it the lid' },
        { req: { hyp: 'x_engine' }, text: 'the hum. the HUM is one of their engines. the bureau cut it out of the marsh one in 83. we\'ve been living next to a starship with the handbrake on' },
        { req: { hyp: 'x_passenger' }, text: 'forget the ships. ask what the first one was CARRYING' },
        { req: { hyp: 'x_passenger' }, text: 'don\'t' },
      ] },
  );

  // ------------------------------------------------------------------ OPEN QUESTIONS: what the saucers add to the maze
  const ask = (when, q, ans) => ({ when, q, ans: ans || null });
  D.asks.push(
    ask({ any: FIVE.map(f => ({ flag: f })) }, 'What brought the saucers down?', { hyp: 'h_firstship' }),
    ask({ flag: 'ufo_fresh' }, 'How did the Bureau have a sign up before the last one crashed?'),
    ask({ flag: 'ufo_sunk' }, 'Why is a sunk saucer humming the same note as the city?', { hyp: 'x_engine' }),
    ask({ flag: 'met_firstship_one' }, 'Why did the grey coats leave the One Who Stayed alive?'),
    ask({ hyp: 'h_firstship' }, 'Who shut the sky behind the First Ship? It took one afternoon.'),
    ask({ hyp: 'h_firstship' }, 'What was the passenger?', { hyp: 'x_passenger' }),
    ask({ hyp: 'x_passenger' }, 'Was the lid put there to keep the Visitors out, or to keep the passenger in?'),
    ask({ hyp: 'x_passenger' }, 'The passenger called the lift "a favour". Has the favour been repaid yet?'),
    ask({ hyp: 'x_passenger' }, 'The thirteenth berth is locked from the inside and empty. How did it get out?'),
    ask({ hyp: 'x_engine' }, 'If the HUM is an engine, what is it pushing against?'),
    ask({ hyp: 'x_lidseam' }, 'What is on the other side of the lid?'),
    ask({ any: [{ hyp: 'x_closed' }, { hyp: 'x_refused' }] }, 'If up is shut, where do the Visitors who go "along" through the Triangle end up?'),
  );
})(typeof window !== 'undefined' ? window : globalThis);
