// ============================================================================
// THE RABBIT HOLE: ACID RAIN. A chapter of the main story, like the others: a conspiracy in the streets, a level at the
// bottom of it, a boss, a HUM relay, and a theory for the board. It is true.
//   The rain over New Avalon is not all rain. Coldblood's PRECIPITATION SERVICES seeds the clouds with sulphur, and the
//   acid falls where it is booked: on the war memorial's names (only the names whose families asked questions), on
//   missing posters, on Burrow chalk, and on the roofs of the Flats, so the houses can be bought for nothing.
//   In the streets: ACID SHOWERS, drifting cells of rain that burn you a little at a time (game.js hazardStep 'acid').
//   Hold the umbrella and it keeps them off. They burn foes too.
//   The case: the eaten names in Canal Park, the mason who kept pencil rubbings of every name, three puddles and a strip
//   of litmus, a woman in the Flats whose ceiling is coming through, and THE SULPHUR WORKS across the road from her
//   (a level: the seeding room, the erosion bookings, the cloud tanks, and THE RAINMAKER on the roof).
// Loaded after spray.js, before atlas.js (prefix acd_). Every person, firm and place here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, A = D.maps.avalon, FL = D.maps.flats;
  const H = 0.5;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x: x - H, y: y - H }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x: x - H, y: y - H, face: 'down' }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const read = (id, style, title, pages) => { D.reads[id] = { style, title, pages: [].concat(pages) }; };
  const who = (name, ch) => { (D.portraits = D.portraits || {})[name] = ch; return name; };
  const MID = ['rescued', 'hum_lead'], mid = o => Object.assign({ flag: MID.concat((o && o.flag) || []) }, o && o.any ? { any: o.any } : {});
  const acid = (id, x, y, r, drift, phase) => ({ k: 'trap', id, kind: 'acid', x, y, r, drift, when: { flag: MID }, phase: phase || 0 });

  // ------------------------------------------------------------------ what you find out
  Object.assign(D.clues, {
    acd_rubbings: { kind: 'doc', title: 'THE MASON\'S RUBBINGS', text: 'Pencil rubbings of every name on the Canal Park memorial, taken in 1990. Fourteen names have since been eaten off the stone. Every one of the fourteen has a grandchild who has asked City Hall a question in public.', img: 'notes' },
    acd_ph: { kind: 'doc', title: 'THREE PUDDLES', text: 'Litmus in three puddles on the same night: pH 2 under the memorial, in the lane by the Lodge, on the harbour plaza. Ordinary rain everywhere else in the city. The rain is not falling. It is being aimed.', img: 'stub' },
    acd_recipe: { kind: 'doc', title: 'THE SEEDING RECIPE', text: 'Sulphur, a binder, and "ONE PART COLD, TO HOLD IT IN THE CLOUD UNTIL THE STREET". A cell of rain, made to order, that will travel two miles and come down on one doorstep.', img: 'notes' },
    acd_targets: { kind: 'doc', title: 'THE EROSION BOOKINGS', text: 'Coldblood Precipitation Services, standing orders: "CANAL PARK MEMORIAL: NAMES ON THE ATTACHED LIST. MISSING POSTERS: ALL, NIGHTLY. CHALK: BURROW MEETS. ROOFS: THE FLATS (FOR ACQUISITION)." Billed to the Bureau of Continuity.', img: 'stub' },
  });
  Object.assign(D.hyps, {
    h_acd_erase: { a: 'acd_rubbings', b: 'acd_targets', title: 'THE RAIN ERASES WHAT THEY WANT GONE', text: 'Acid rain over the city is booked like a delivery: the names of the dead whose families asked questions, the posters of the missing, the chalk where people meet, the roofs of the people in the way. Nobody erases anything. It just rained.', do: { obs: 4 } },
    h_acd_aimed: { a: 'acd_ph', b: 'acd_recipe', title: 'THE RAIN IS AIMED', text: 'A cell of sulphur rain can be made to hold together for two miles and come down on one street. On the same night, three puddles at pH 2 and the rest of the city dry. Weather does not have an address book.', do: { obs: 3 } },
    x_acd_flats: { a: 'acd_targets', b: 'bal_deeds', title: 'THE RAIN BUYS THE FLATS', text: 'The roofs are rained on until they go, the families sell for nothing, and a Coldblood company is there with the paperwork. The gauge, the rain, the purchases: one plan, three departments.', do: { obs: 2 } },
    x_acd_pencil: { a: 'acd_rubbings', b: 'pell_sketch', title: 'STONE CAN BE EATEN. PENCIL CAN\'T.', text: 'Continuity edits the ink. The rain eats the stone. The only things left that remember are pencil: a signwriter\'s sketchbook and a mason\'s rubbings.', do: { obs: 2 } },
    x_acd_booked: { a: 'acd_targets', b: 'spr_calendar', title: 'EROSION IS A BOOKING', text: 'The same company sells calm by the hour and acid by the street. One calendar has your mood on Monday. The other has your grandfather\'s name on Thursday.', do: { obs: 2 } },
  });

  // ------------------------------------------------------------------ the showers
  A.objs.push(acid('acd_rain1', 9, 34, 3, 1.5, 0), acid('acd_rain2', 112, 40, 3, 1.2, 2), acid('acd_rain3', 84, 74, 3, 1.5, 4));
  FL.objs.push(acid('acd_rain4', 40, 48, 4, 3, 1), acid('acd_rain5', 85, 50, 4, 3, 3));

  // =================================================================== the memorial, the mason, the puddles (Canal Park)
  const MASON = who('WINIFRED STOKE, MONUMENTAL MASON', 'granny'), NETTA = who('NETTA PLUMB, THE FLATS', 'lady');
  A.objs.push(P('memorial', 11.5, 33.5, { id: 'acd_memorial', act: 'acd_memorial', label: 'LOOK', glint: { flag: MID, not: 'acd_memorial_seen' } }), N('acd_mason', 'granny', 13.5, 32.5, { if: { flag: MID } }),
    Z('acd_nz_mason', 4, 28, 22, 40, { set: 'near_acd_memorial' }));
  D.scripts.acd_memorial = [
    { if: { flag: 'acd_memorial_seen' }, say: ['The war memorial. Smooth patches where fourteen names were. The names either side are crisp as the day they were cut.'] },
    { say: ['The Canal Park war memorial, a column of names in grey stone. Most of them crisp. Here and there, a smooth bright patch, as if somebody had wiped one name off with a wet thumb.', 'The stone under the patches is pitted and faintly green. It smells, very slightly, of matches.'], do: { set: 'acd_memorial_seen' } },
  ];
  D.scripts.acd_mason = [
    { if: { flag: 'met_acd_netta' }, who: MASON, say: ['The Sulphur Works, across the road from her. Yellow trucks. Of course it is yellow trucks. Go and look at what they cook. Keep the umbrella up.'] },
    { if: { clue: 'acd_ph' }, who: MASON, say: ['Worst of all in the Flats, they say on the Burrow. A woman called Netta Plumb has her ceiling on her kitchen table. Go and see her. Take the umbrella.'] },
    { if: { flag: ['acd_ph1', 'acd_ph2', 'acd_ph3'] }, who: MASON, say: ['Two, two and two. Battery acid. And the rest of the city had a nice soft drizzle the same night. I asked.', 'Here. My rubbings. I take one of every name I cut, in pencil, for the families. Fourteen gone, and every one of the fourteen has a grandchild who stood up at a council meeting and asked something.', 'Rain does not read the minutes. Somebody does.'], do: { clue: ['acd_rubbings', 'acd_ph'] } },
    { if: { not: 'met_acd_mason' }, who: MASON, say: ['Forty years I have cut names into that column, and I have never once had one come off.', 'Now they come off on wet Thursdays. Not all of them. One here, one there, never the one beside it. Rain is not fussy. Rain has never once been fussy.',
      'Take these. Litmus papers, from my granddaughter\'s chemistry set. When it rains green, find a puddle and dip one. Under the memorial here, the lane by the Lodge, the harbour plaza: that is where it has been worst.', 'And take my umbrella. Hold it up, in your hand. It keeps the worst off. Do not ask me how I know.'], do: { set: 'met_acd_mason', give: 'umbrella' } },
    { who: MASON, say: ['Three puddles: under the memorial, the lane by the Lodge, the harbour plaza. Dip a paper in each. Umbrella up.'] },
  ];
  const PUDS = [[8.5, 35.5, 'a puddle under the memorial'], [112.5, 41.5, 'a puddle in the lane at the east end of Old Town'], [84.5, 74.5, 'a puddle on the harbour plaza']];
  PUDS.forEach(([x, y, where], k) => {
    const f = 'acd_ph' + (k + 1);
    A.objs.push(P('spot', x, y, { id: 'acd_pud' + (k + 1), act: 'acd_pud' + (k + 1), label: 'TEST', glint: { flag: 'met_acd_mason', not: f } }));
    D.scripts['acd_pud' + (k + 1)] = [
      { if: { flag: f }, say: [where + '. Your strip from it is red as a postbox.'] },
      { if: { flag: 'met_acd_mason' }, say: ['You crouch over ' + where + ', faintly green, faintly fizzing at the edges.'], ui: 'tune', pick: { hard: k + 1, title: 'THE LITMUS STRIP', hint: 'Hold the strip in the puddle. Let go and it lifts out. Hold it under until the colour settles.', on: 'Steady. The colour is coming.',
        say: ['The strip goes red, and keeps going, past red into something nastier. pH 2.', 'The puddle does not care. The puddle has been told where to be.'], do: { set: f } } },
      { say: [where + '. It smells of matches.'] },
    ];
  });

  // =================================================================== the Flats
  FL.objs.push(N('acd_netta', 'lady', 52.5, 43.5, { if: { flag: MID } }), Z('acd_nz_netta', 44, 37, 66, 50, { set: 'near_acd_netta' }));
  D.scripts.acd_netta = [
    { if: { flag: 'acd_works_boss' }, who: NETTA, say: ['It rained last night. Just rain. I stood in it. I have not stood in the rain since I was a girl.', 'A man from a company came round with an offer for the house. I told him the roof was fine now. He looked very surprised. He had the date it would fall in written down.'] },
    { if: { not: 'met_acd_netta' }, who: NETTA, say: ['Mind the kitchen. The ceiling is on the table. It came through on Thursday, in a green drip, and the drip ate the table.', 'Every roof on this side of the road, one by one. And every time a roof goes, a man from a company comes the next morning with an offer and a pen.',
      'The yellow trucks come and go from the Sulphur Works, over there, across the road. Before it rains they put men on our roofs with clipboards. Measuring. Go and see what they are cooking. Keep your umbrella up.'], do: { set: 'met_acd_netta' } },
    { who: NETTA, say: ['The Sulphur Works, across the road. The door by the chemist\'s. Umbrella up: the yard is never dry.'] },
  ];

  // =================================================================== THE SULPHUR WORKS (a level)
  Object.assign(C.foes, {
    rainmaker: { ai: 'floater', boss: true, r: 4.2, speed: 17, sight: 99, orbit: 30, windup: 0.8, ring: { vr: 34, max: 48, th: 2.4, gap: 1.1 }, dmg: 1, cd: [1.4, 2.2], weight: 5, fly: true, enrage: { at: 0.3, cd: [0.9, 1.5] }, coins: [0, 0],
      name: 'THE RAINMAKER', hp: 36, summon: { type: 'hazmat', n: 3 } },
  });
  D.bossTalk = D.bossTalk || {};
  D.bossTalk.rainmaker = {
    meet: ['Stand under the umbrella, please. Not because of me. Because of everything.', 'Forecast: a light shower, on you, specifically.'],
    crack: 'You cannot dry up a booking! It is already in the cloud!',
    down: ['Fine. The rain is a service. I seed the cloud, the cloud carries it, it comes down where it was paid for. Names, posters, chalk, roofs. Nobody can ever say anybody did it.', 'The Bureau books the names. Coldblood books the roofs. The Council books the chalk, the week before a vote.', 'I used to make it snow for Christmas adverts. I was good at it. People loved me.'],
    gist: 'Coldblood\'s Precipitation Services aims sulphur rain at whatever the Bureau and the buyers want gone: names, posters, chalk, roofs.',
    mini: false, group: 'sky', up: ['forecaster'], tie: 'THE FORECASTER SAYS WHERE. THE BUREAU SAYS WHO. I SAY HOW WET.', bye: 'Scattered showers. Scattered me.',
  };
  D.portraits['THE RAINMAKER'] = 'rainmaker';
  read('acd_works_sign', 'notice', 'A NOTICE', ['"COLDBLOOD PRECIPITATION SERVICES. ALL STAFF TO CARRY AN UMBRELLA AT ALL TIMES. THIS IS NOT A JOKE. THE LAST JOKE IS IN THE SICK BAY."']);
  read('acd_tanks', 'note', 'A CLOUD TANK', ['A steel tank you can hear raining inside. A label: "CELL 41. HOLD AT 2 MILES. RELEASE OVER: THE FLATS, ROOFS 112-130."']);
  read('acd_orders', 'paper', 'THE ORDER SPIKE', ['A spike of paid invoices: "NAMES (14): BUREAU OF CONTINUITY." "POSTERS (NIGHTLY): BUREAU OF CONTINUITY." "CHALK (BEFORE THE VOTE): THE COUNCIL." "ROOFS: HIGHWATER HOLDINGS."']);
  D.scripts.acd_works_deny = [
    { if: { item: 'umbrella' }, say: ['The Sulphur Works door. You put the umbrella up before you open it: the yard behind it has its own weather.'] },
    { say: ['A door marked COLDBLOOD PRECIPITATION SERVICES. Beyond the grille, the yard is under a permanent green drizzle. Nobody goes in there without an umbrella, and you do not have one.', 'The mason in Canal Park lends hers to people she likes.'] },
  ];
  const BIG = [26, 15], DX = 62, DY = 36;
  D.buildLevel({ id: 'acd_works', name: 'THE SULPHUR WORKS', place: 'THE SULPHUR WORKS (THE FLATS)', theme: 'factory', dark: 0.55, lightCol: '#d8ff9a', wallH: 12, room: BIG, music: 'tense', grow: 3,
    scatter: [['barrel', 2], ['vat', 1]],
    entry: { map: 'flats', at: 'acd_worksdoor', x: DX, y: DY, sx: DX + 0.5, sy: DY + 1.6, paint: [['D', DX, DY, DX, DY]], needs: { item: 'umbrella' }, deny: 'acd_works_deny' },
    rooms: [
      { name: 'THE WET YARD', floor: 'd', foes: ['hazmat', 'hazmat'], gate: 'clear', props: [['barrel', 4, 2.6], ['barrel', 21, 2.6], ['sacks', 5.6, 12.4]], walls: [['notice', 12, { read: 'acd_works_sign' }]] },
      { name: 'THE SULPHUR SHED', floor: 'm', foes: ['decon', 'hazmat', 'kamidrone'], gate: 'key', props: [['sacks', 5, 2.6], ['sacks', 21, 2.6], ['crate', 5.6, 12.2]] },
      { name: 'THE SEEDING ROOM', floor: 'n', foes: ['hazmat', 'hazmat', 'decon', 'sparkdrone'], gate: 'sensors', props: [['vat', 5, 2.6], ['vat', 21, 2.6]],
        clue: ['papers', 12.5, 11.6, 'acd_recipe', ['A recipe card, laminated, splashed: "SULPHUR, BINDER, ONE PART COLD." Underneath: "TO HOLD IT IN THE CLOUD UNTIL THE STREET."', 'A note in the margin: "cell 41 travelled 2.2 miles and came down on one doorstep. personal best. drinks friday."']] },
      { name: 'THE BOOKINGS DESK', floor: 'k', foes: ['decon', 'decon', 'hazmat'], gate: 'levers', levers: { order: [2, 0, 1], plaque: 'acd_plaque' }, props: [['desk2', 5.6, 2.8, { read: 'acd_orders' }], ['cabinet', 21, 2.6]],
        clue: ['papers', 20, 12.4, 'acd_targets', ['A clipboard of standing orders: "CANAL PARK MEMORIAL: NAMES ON THE ATTACHED LIST. MISSING POSTERS: ALL, NIGHTLY. CHALK: BURROW MEETS. ROOFS: THE FLATS (FOR ACQUISITION)."', 'The attached list has fourteen names on it. The rubbings in your pocket have the same fourteen.']] },
      { name: 'THE CLOUD TANKS', floor: 'm', foes: ['hazmat', 'decon', 'kamidrone', 'kamidrone'], gate: 'clear', props: [['vat', 5, 2.6, { read: 'acd_tanks' }], ['vat', 21, 2.6], ['vat', 5, 12.2], ['vat', 21, 12.2]] },
      { name: 'THE ROOF: THE RAINMAKER', floor: 'd', props: [['antenna', 5, 2.6], ['antenna', 21, 2.6]] },
    ],
    boss: ['rainmaker', 12.5, 6.2], reward: ['heartc', 4, 11], secs: 1000,
    done: g => !!(g.st.flags.acd_works_boss && g.st.flags.relay_acd_works && g.st.clues.acd_targets),
    kit: { map: 'flats', at: 'acd_worksdoor', st: { items: { bat: true, flashlight: true, hat: true, camera: true, umbrella: true }, flags: { day: true, rescued: true, hum_lead: true, acd_thread_read: true }, maxHp: 16, weapon: 'bat' } } });
  read('acd_plaque', 'plaque', 'THE BOOKINGS DOOR', ['"RAIN IS RELEASED IN THIS ORDER: THE RIGHT TAP, THEN THE LEFT, THEN THE MIDDLE. NEVER THE MIDDLE FIRST. THE MIDDLE IS THE FLATS."', '(The taps, from the left: left tap, middle tap, right tap.)']);

  // =================================================================== the chapter
  if (D.forum) D.forum.threads.push({ id: 'acd_thread', board: 'lc', no: 4419401, req: { flag: MID }, onRead: { set: 'acd_thread_read' }, title: 'the rain ate my grandad\'s name off the war memorial',
    op: { text: 'canal park. he is on the column. WAS on the column. the names either side are fine. his is a smooth patch. i asked a question at the council about his pension last year. probably nothing' },
    posts: [{ text: 'acid rain. its a known thing' }, { text: '>known thing\nit ate ONE NAME. the names either side are fine. rain does not aim' }, { text: 'flats roofs are going the same way. one by one. and a man with an offer turns up the next day' }, { text: 'the old mason in canal park keeps rubbings of every name. ask her' }] });
  if (D.feed) D.feed.push(
    { a: 'city', t: 'WEATHER: light showers, locally heavy. Residents are reminded that umbrellas are available from BROLLY & SONS, a Coldblood company.', req: { flag: MID } },
    { a: 'city', t: 'The Canal Park memorial will be "refreshed" by the council. Fourteen names will not be recut, owing to budget. The budget has been asked not to be named.', req: { flag: 'acd_memorial_seen' } },
    { a: 'city', t: 'COLDBLOOD PRECIPITATION SERVICES regrets an "unscheduled dry spell" in the Flats. Normal service will resume.', req: { flag: 'acd_works_boss' } },
  );
  D.quests.push({ id: 'acidrain', title: 'ACID RAIN', req: mid({ any: [{ flag: 'acd_thread_read' }, { flag: 'near_acd_memorial' }, { flag: 'met_acd_mason' }] }), steps: [
    ['Look at what the rain did to the war memorial.', { flag: 'acd_memorial_seen' }, 'Canal Park, south of Elm Block: the grey column of names.'],
    ['Talk to the mason who cut the names.', { flag: 'met_acd_mason' }, 'Beside the memorial in Canal Park.'],
    ['Test three puddles with her litmus papers.', { flag: ['acd_ph1', 'acd_ph2', 'acd_ph3'] }, 'Under the memorial, the lane at the east end of Old Town, and the harbour plaza. They are under the green showers: hold the umbrella (in your hand, as your weapon) and they cannot burn you.'],
    ['Take the readings to the mason.', { clue: 'acd_rubbings' }, 'Canal Park.'],
    ['Find the woman in the Flats whose roof is coming through.', { flag: 'met_acd_netta' }, 'The Flats, west of the chemist\'s. Through the Grid\'s west side, or the road from Lowe Bay.'],
    ['Get into the Sulphur Works.', { flag: 'acd_works_in' }, 'The door just west of the chemist\'s on the Flats\' north street. You need an umbrella to cross the yard.'],
    ['Find out how the rain is made.', { clue: 'acd_recipe' }, 'The seeding room, part of the way in.'],
    ['Find out who books it.', { clue: 'acd_targets' }, 'The bookings desk, past the three taps.'],
    ['Stop the Rainmaker.', { flag: 'acd_works_boss' }, 'On the roof. He hovers in his own weather and throws out rings of rain: walk through the gap, and hit him while he winds up.'],
    ['Pin it on your board: THE RAIN ERASES WHAT THEY WANT GONE.', { hyp: 'h_acd_erase' }, 'Your evidence board at home: the mason\'s rubbings and the erosion bookings.'],
    ['Pull the HUM relay hidden here.', { flag: 'relay_acd_works' }, 'A humming box, in the last room of the Sulphur Works.'],
  ].map(([text, done, hint]) => ({ text, done, hint })) });
})(typeof window !== 'undefined' ? window : globalThis);
