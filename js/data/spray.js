// ============================================================================
// THE RABBIT HOLE: SPRAY DAYS. More chemtrails, and they are true: what comes out of the trails comes down on the city.
// Once Dana is back, the spray settles in drifting patches on the streets (game.js doseStep): walk through it and your
// dose rises, you slow down, everything goes soft, and you notice a little less. A gas mask, or the umbrella in your
// hand, keeps it off.
//   SPRAY DAY              Gertie and the Umbrella People; the café "cooling mist" units on three terraces are the last
//                          stretch of the spray. Breathe it once, get a mask, switch the misters off.
//   THE SKY IS SOLD BY     AVALON SKIES, the booking office next to the HQ: lift an account manager's lanyard, cross the
//   THE HOUR               sales floor, crack the booking terminal. Moods by the hour, district by district, to sponsors.
//   THE TASTE OF RAIN      a suspended chemistry teacher, three rain barrels and a spectrometer in his garage doorway.
//   WRITTEN IN THE SKY     a nine-year-old with binoculars: photograph the trails from three places and decode them.
//   THE LAST MILE          the pigeon lady's Kevins come back from the trails different. Follow the fancier to his loft,
//                          and beat him among the tanks: the pigeons carry the dose the last mile down.
// Loaded after count.js, before atlas.js (prefix spr_). Every person, firm and place here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, A = D.maps.avalon;
  const H = 0.5;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x: x - H, y: y - H }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x: x - H, y: y - H, face: 'down' }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x: x - H, y: y - H, dir });
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x: x - H, y: y - H, r, col }, o);
  const read = (id, style, title, pages) => { D.reads[id] = { style, title, pages: [].concat(pages) }; };
  const who = (name, ch) => { (D.portraits = D.portraits || {})[name] = ch; return name; };
  const QUEST = (id, title, req, steps, side) => D.quests.push({ id, title, side: !!side, req, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const thread = t => { if (D.forum) D.forum.threads.push(t); };
  const MID = ['rescued', 'hum_lead'], mid = (o) => Object.assign({ flag: MID.concat((o && o.flag) || []) }, o && o.any ? { any: o.any } : {});
  const mist = (id, x, y, r, drift, when, phase) => ({ k: 'trap', id, kind: 'mist', x, y, r, drift, when, phase: phase || 0 });
  const watcher = (id, ch, x, y, a, rate, caught) => N(id, ch, x, y, { face: Math.abs(a) < 0.1 ? 'right' : 'left', cam: { a, sweep: 0.5, half: 0.3, len: 100, rate, hold: 0.25, caught } });

  Object.assign(D.items, {
    spr_lanyard: { name: 'AN AVALON SKIES LANYARD', desc: '"AVALON SKIES. ACCOUNT MANAGER. ALL AREAS (BOOKINGS)." The photo is of a woman smiling at a sky that has been paid for.' },
    spr_sample: { name: 'A JAR OF RAIN', stack: true, desc: 'Rain, out of a barrel, in one of Mr. Dowling\'s jam jars. It is very slightly green when you hold it up, and very slightly calming when you do not.' },
  });
  Object.assign(D.text, {
    spr_fine: ['EVERYTHING IS FINE.', 'YOU FEEL CALM. YOU FEEL VERY CALM.', 'WHAT WERE YOU WORRIED ABOUT? YOU CANNOT REMEMBER.', 'IT IS A LOVELY DAY. LOOK AT THE LOVELY SKY. DO NOT LOOK AT THE LOVELY SKY.'],
  });

  // ------------------------------------------------------------------ what you find out (every one of them is true)
  Object.assign(D.clues, {
    spr_plate: { kind: 'doc', title: 'THE MISTER\'S SERVICE PLATE', text: 'Bolted under a café\'s "cooling mist" unit: "AVALON SKIES GROUND SERVICES. PAYLOAD: CITY MIX (DISTRICT DOSE). REFILLED NIGHTLY. DO NOT DRINK. DO NOT NOT BREATHE."', img: 'stub' },
    spr_calendar: { kind: 'doc', title: 'THE BOOKINGS', text: 'Avalon Skies\' booking terminal: "MON 06-10 MIDTOWN: MILD OPTIMISM (SPONSOR: CRUNCH-O\'S). WED ALL DAY ELM BLOCK: STAY IN (SPONSOR: A STREAMING SERVICE). THU CITYWIDE: FORGET (SPONSOR: THE COUNCIL). SAT: BUY (OPEN)."', img: 'notes' },
    spr_ratecard: { kind: 'doc', title: 'THE RATE CARD', text: 'Pinned up in the bookings office: moods by the hour, by district. CALM is cheapest, because the city buys it in bulk. CURIOSITY is not on the card. A note: "WE DO NOT SELL CURIOSITY. WE ARE PAID TO REMOVE IT."', img: 'stub' },
    spr_rain: { kind: 'doc', title: 'WHAT IS IN THE RAIN', text: 'Mr. Dowling\'s spectrometer, three barrels: aluminium, barium, a lithium salt for mood, and a surfactant "that makes worry slide off, like rain off a duck". The same in all three districts. It was not there last year.', img: 'notes' },
    spr_dates: { kind: 'doc', title: 'DOWLING\'S NOTEBOOK', text: 'Forty years of rain, measured every week by a chemistry teacher nobody listened to. The readings jump on Mondays and Thursdays. They jump hardest the week before every council vote.', img: 'notes' },
    spr_words: { kind: 'doc', title: 'WHAT THE TRAILS SAY', text: 'Three photographs of the morning trails, laid side by side and read like a sentence, the way Pip says you have to: "DON\'T LOOK UP. BUY MORE." Written in the sky every morning, three hundred feet tall.', img: 'photo' },
    spr_pipbook: { kind: 'doc', title: 'PIP\'S SKY BOOK', text: 'A nine-year-old\'s drawings of every trail since March, with times. The patterns repeat every week, and they are letters. "Nobody believes me because I am nine. I would not believe me either. That is why they write it so big."', img: 'notes' },
    spr_loft: { kind: 'doc', title: 'THE LOFT LOG', text: 'The fancier\'s log: "BIRDS OUT 03:33. THROUGH THE TRAILS AT 300 FT, DOWN TO THE STREETS BY DAWN. PAYLOAD DELIVERED AT HEAD HEIGHT. BIRDS RETURNED, REFILLED, COUNTED. THERE USED TO BE TWELVE."', img: 'notes' },
  });
  Object.assign(D.hyps, {
    h_spr_sold: { a: 'spr_calendar', b: 'spr_ratecard', title: 'THE SKY IS SOLD BY THE HOUR', text: 'Every morning\'s trails are an advert nobody can switch off. Moods are booked by the hour, district by district: a cereal pays for your optimism, the council pays for you to forget. Curiosity is the one thing they are paid to take away.', do: { obs: 4 } },
    h_spr_rain: { a: 'spr_rain', b: 'spr_dates', title: 'IT COMES DOWN IN THE RAIN, ON SCHEDULE', text: 'It is in the rain, in every district, at a strength that rises on booked days and hardest before a vote. You do not need to be sprayed. You only need to stand outside.', do: { obs: 3 } },
    h_spr_written: { a: 'spr_words', b: 'spr_pipbook', title: 'THE SKY IS WRITTEN ON', text: 'The trails are not only a dose. They are a sentence, written every morning in letters three hundred feet tall, and read without knowing by everybody who glances up: DON\'T LOOK UP. BUY MORE.', do: { obs: 3 } },
    h_spr_lastmile: { a: 'spr_loft', b: 'spr_plate', title: 'THE LAST MILE IS PIGEONS AND CAFES', text: 'The planes cannot reach the street. Pigeons can, at head height, at dawn; and so can the café misters, all afternoon. The spray in the sky is only the wholesale. This is the delivery.', do: { obs: 4 } },
    x_spr_calm: { a: 'spr_rain', b: 'silo_gauge', title: 'THE SILOS FILL THE RAIN', text: 'The forty years of CALM-7 under Highveil\'s runway is the stock. The rain over the city is where it ends up, two parts in a million, booked by the hour.', do: { obs: 2 } },
    x_spr_forget: { a: 'spr_calendar', b: 'shred_minutes', title: 'THE COUNCIL BOOKS ITS OWN FORGETTING', text: 'Thursday, citywide: FORGET, sponsor THE COUNCIL. The shredded minutes about the paid crowd were never needed. Nobody remembers a Thursday.', do: { obs: 2 } },
  });

  // ------------------------------------------------------------------ the spray on the streets: three café terraces, and three patches out of the trails
  A.objs.push(
    mist('spr_cafe1', 292, 24, 3, 1.2, { flag: MID, not: 'spr_mister1' }, 0), mist('spr_cafe2', 228, 48, 3, 1.2, { flag: MID, not: 'spr_mister2' }, 2), mist('spr_cafe3', 101, 13, 3, 1.2, { flag: MID, not: 'spr_mister3' }, 4),
    mist('spr_sky_a', 14, 42, 4, 3, { flag: MID }, 1), mist('spr_sky_b', 92, 76, 4, 3.5, { flag: MID }, 3), mist('spr_sky_c', 212, 24, 4, 3, { flag: MID }, 5),
  );

  // =================================================================== SPRAY DAY (the café terraces)
  const GERTIE = who('GERTIE MOSS, UMBRELLA PERSON', 'granny');
  A.objs.push(N('spr_gertie', 'granny', 294.5, 26.5, { if: { flag: MID } }), Z('spr_nz_gertie', 285, 20, 304, 30, { set: 'near_spr_gertie' }), Z('spr_cafez', 289, 21, 291, 22, { set: 'spr_dosed' }));   // (the haze over the terrace: the arrow can find it)
  const CAFES = [[292.5, 23.5, 289.5, 25.5, 'CAFE CALMA, on Central Avenue'], [228.5, 48.5, 226.5, 50.5, 'THE DRIFT, on Harbor Avenue'], [101.5, 13.5, 104.5, 13.5, 'SERENITEA, in Downtown']];
  CAFES.forEach(([x, y, px, py, name], k) => {
    const f = 'spr_mister' + (k + 1), id = 'spr_unit' + (k + 1);
    A.objs.push(P('acunit', x, y, { id, act: id, label: 'SWITCH OFF', glint: { flag: 'met_spr_gertie', not: f } }), P('parasol', px, py));
    D.scripts[id] = [
      { if: { flag: f }, say: ['The cooling mist unit outside ' + name + '. Off. The terrace is very slowly getting annoyed about something, for the first time in months.'] },
      { if: { flag: 'met_spr_gertie' }, say: ['A "COOLING MIST FOR YOUR COMFORT" unit on the terrace of ' + name + '. It hisses every few seconds. The people at the tables smile at nothing.', 'The power lead goes into a sealed box with a little green light.'], ui: 'wires', pick: { hard: k + 1, title: 'SWITCH OFF THE MISTER', say: ['The hiss stops. The green light goes out.', 'Under the unit, a service plate: "AVALON SKIES GROUND SERVICES. PAYLOAD: CITY MIX (DISTRICT DOSE). REFILLED NIGHTLY."'], do: { set: f, clue: 'spr_plate' } } },
      { say: ['A "COOLING MIST FOR YOUR COMFORT" unit, hissing over a café terrace. It smells of nothing, very strongly.'] },
    ];
  });
  D.scripts.spr_gertie = [
    { if: { flag: 'spr_case1' }, who: GERTIE, say: ['Three terraces dry. You can hear the difference: people are arguing about the bill. Lovely sound.', 'The mist is only the end of it. The bookings are next door to the HQ: AVALON SKIES. Somebody pays for every morning.'], do: { clue: 'spr_plate' } },
    { if: { flag: ['spr_mister1', 'spr_mister2', 'spr_mister3'] }, who: GERTIE, say: ['All three. You see? Ground services. They do not trust the sky to land it.', 'There are forty of us now. We meet under the bandstand on wet days, which is all days. Keep the mask. And when you want to know who pays for it, the booking office is right by the HQ: AVALON SKIES.'], do: { set: 'spr_case1', give: 'heartp', coins: 30 } },
    { if: { flag: 'spr_dosed' }, who: GERTIE, say: ['There. You felt it. Lovely, wasn\'t it? You stopped minding. That is the whole trick.', 'Here, a mask. The foil on my umbrella works too, but you look like a mask person.', 'Those "cooling mist" units on the café terraces: Café Calma here, the Drift on Harbor Avenue, Serenitea in Downtown. Switch them off. I would, but they know my umbrella.'], do: { give: 'gasmask' } },
    { if: { not: 'met_spr_gertie' }, who: GERTIE, say: ['Do not stand there. That bit of pavement is wet with it.', 'It comes out of the trails in the morning and settles by lunch. Patches. You walk through one and you feel so... reasonable. That is the dose.',
      'I have had a foil umbrella up since 1996. I am the most unreasonable woman in Midtown. Go and stand in the mist by the café, there, and then come back and tell me you do not feel lovely.'], do: { set: 'met_spr_gertie' } },
    { who: GERTIE, say: ['The mist by the café. Walk into it. Then come back to me while you still mind.'] },
  ];
  thread({ id: 'spr_thread', board: 'cn', no: 4419301, req: { flag: MID }, onRead: { set: 'spr_thread_read' }, title: 'THEY ARE SPRAYING MIDTOWN TODAY. look at the café terraces',
    op: { text: 'grid of trails over midtown at 6am. by lunch theres a sort of haze at head height round the cafe misters. everyone in it is SMILING. i walked through it and forgot why i was angry. i was angry about the haze' },
    posts: [{ text: 'its water. its a mister. it says cooling mist on it' }, { text: '>says cooling mist on it\nmy brother says he is a dentist on him' }, { text: 'the umbrella lady by cafe calma has been saying this for 30 years. she has a foil umbrella. she has NEVER been calm' }] });
  QUEST('sprayday', 'SPRAY DAY', mid({ any: [{ flag: 'near_spr_gertie' }, { flag: 'met_spr_gertie' }, { flag: 'spr_thread_read' }] }), [
    ['Talk to the woman with the foil umbrella.', { flag: 'met_spr_gertie' }, 'Midtown, Central Avenue, east end, by the café terrace.'],
    ['Walk through the mist and see how it feels.', { flag: 'spr_dosed' }, 'The haze over the café terrace beside her. Stand in it until it gets to you.'],
    ['Go back to Gertie for a mask.', { item: 'gasmask' }, 'By Café Calma. (A gas mask, or holding the umbrella, keeps the mist off.)'],
    ['Switch off the three café misters.', { flag: ['spr_mister1', 'spr_mister2', 'spr_mister3'] }, 'Café Calma on Central Avenue, the Drift on Harbor Avenue, Serenitea in Downtown. Each "cooling mist" unit wants hotwiring off.'],
    ['Tell Gertie.', { flag: 'spr_case1' }, 'By Café Calma, on Central Avenue.'],
  ]);

  // =================================================================== THE SKY IS SOLD BY THE HOUR (AVALON SKIES, by the HQ)
  const TAMSIN = who('TAMSIN VALE, ACCOUNT MANAGER', 'lady'), SALES = who('A SALES EXECUTIVE', 'suit');
  A.paint.push(['D', 301, 20, 301, 20]);
  A.objs.push(N('spr_tamsin', 'lady', 299.5, 24.5, { if: { flag: 'spr_case1' }, label: 'LIFT' }),
    X('spr_office_in', 301, 20, 'spr_office', 'door', { needs: { item: 'spr_lanyard' }, deny: 'spr_office_deny' }), S('spr_office_door', 301.5, 21.6, 'down'));
  D.scripts.spr_tamsin = [
    { if: { item: 'spr_lanyard' }, who: TAMSIN, say: ['(She is on the phone, selling a Tuesday. She does not notice her lanyard is gone. She is wearing a mood she paid nothing for.)'] },
    { say: ['A woman in a sky-blue blazer, on the phone outside AVALON SKIES: "No, sunshine is extra. Calm is included." Her lanyard swings as she talks.'], ui: 'pocket', pick: { hard: 2, title: 'LIFT THE LANYARD', say: ['The lanyard comes away. She closes a deal on a long weekend without noticing.'], do: { give: 'spr_lanyard' }, fail: { say: ['She turns, phone at her ear, and holds up a finger: one moment. You wait. She forgets you were there.'] } } },
  ];
  D.scripts.spr_office_deny = [{ say: ['A glass door with clouds etched on it: "AVALON SKIES. BOOKINGS. BY APPOINTMENT." A card reader.', 'The account manager on the pavement wears her card on a lanyard.'] }];
  D.maps.spr_office = { name: 'AVALON SKIES: BOOKINGS', size: [20, 16], theme: 'office', wallH: 11, dark: 0.35, music: 'tense',
    paint: [['fill', '#'], ['c', 9, 3, 10, 14], ['c', 9, 15, 10, 15], ['k', 2, 9, 17, 10], ['k', 2, 5, 17, 6], ['c', 3, 1, 16, 2]],
    objs: [
      S('door', 10, 14.2, 'up'), X('out', 9, 15, 'avalon', 'spr_office_door', { tw: 2 }), Z('spr_officez', 0, 0, 19, 15, { set: 'spr_office_in', area: 'AVALON SKIES: BOOKINGS' }),
      watcher('spr_exec1', 'suit', 2.6, 10, 0, 0.6, 'spr_caught'), watcher('spr_exec2', 'suit', 17.4, 6, Math.PI, 0.72, 'spr_caught'),
      P('desk2', 14.5, 9.6), P('desk2', 5, 5.6),
      P('terminal', 6.5, 1.8, { id: 'spr_booking', act: 'spr_booking', label: 'HACK', glint: { noClue: 'spr_calendar' } }), W('corkboard', 12, 0, { id: 'spr_board', act: 'spr_board', label: 'READ', glint: { noClue: 'spr_ratecard' } }),
      P('plant', 15.5, 1.8), L(9.5, 1.5, 36, '#e0f0ff'), L(9.5, 9.5, 30, '#c8e0ff'), L(9.5, 5.5, 30, '#c8e0ff'),
    ] };
  D.scripts.spr_caught = [{ who: SALES, say: ['(A sales executive with very white teeth stands up from his desk.)', '"Can I interest you in a calm afternoon? No? Then I will have to ask you to leave." He walks you out, smiling the whole way. Somebody bought him that smile.'], do: { to: ['avalon', 'spr_office_door'], obs: 1 } }];
  ['spr_exec1', 'spr_exec2'].forEach(id => { D.scripts[id] = D.scripts.spr_caught; });
  D.scripts.spr_booking = [
    { if: { clue: 'spr_calendar' }, say: ['The booking terminal. Next week is nearly sold out. Thursday is already gone.'] },
    { say: ['The booking terminal: a calendar of skies, district by district, hour by hour, each slot a colour.'], ui: 'hack', pick: { hard: 3, title: 'THE BOOKING TERMINAL', say: ['ACCESS GRANTED. "MON 06-10 MIDTOWN: MILD OPTIMISM (SPONSOR: CRUNCH-O\'S). WED ELM BLOCK: STAY IN. THU CITYWIDE: FORGET (SPONSOR: THE COUNCIL)."', 'Saturday is still open. Saturday is BUY.'], do: { clue: 'spr_calendar' } } },
  ];
  D.scripts.spr_board = [
    { if: { clue: 'spr_ratecard' }, say: ['The rate card. CALM in bulk. CURIOSITY, not for sale.'] },
    { say: ['A rate card pinned to the board: moods by the hour, by district. CALM, OPTIMISM, STAY IN, FORGET, BUY.', 'Under it, handwritten: "WE DO NOT SELL CURIOSITY. WE ARE PAID TO REMOVE IT."'], do: { clue: 'spr_ratecard' } },
  ];
  QUEST('skysold', 'THE SKY IS SOLD BY THE HOUR', mid({ flag: 'spr_case1' }), [
    ['Lift the account manager\'s lanyard.', { item: 'spr_lanyard' }, 'She is on the phone outside AVALON SKIES, the glass door just west of the HQ on Central Avenue. Hold LIFT while she talks.'],
    ['Get into Avalon Skies.', { flag: 'spr_office_in' }, 'The glass door with clouds on it. The lanyard opens it.'],
    ['Crack the booking terminal.', { clue: 'spr_calendar' }, 'Up the middle, past two sales executives who each watch their own row: cross when the cone swings away. The terminal is at the back.'],
    ['Read the rate card.', { clue: 'spr_ratecard' }, 'On the board at the back of the office.'],
    ['Pin it on your board: THE SKY IS SOLD BY THE HOUR.', { hyp: 'h_spr_sold' }, 'Your evidence board at home: the bookings and the rate card.'],
  ]);

  // =================================================================== THE TASTE OF RAIN (Elm Block)
  const DOWLING = who('MR. DOWLING, CHEMISTRY (SUSPENDED)', 'labcoat');
  A.objs.push(N('spr_dowling', 'labcoat', 24.5, 12.5, { if: { flag: MID } }), P('table2', 26.5, 13.5, { id: 'spr_bench', act: 'spr_bench', label: 'ANALYSE', glint: { has: { spr_sample: 3 }, noClue: 'spr_rain' } }), Z('spr_nz_dowling', 17, 9, 32, 16, { set: 'near_spr_dowling' }));
  const BARRELS = [[8.5, 24.5, 'a rain barrel under the gutter in Canal Park\'s corner'], [86.5, 38.5, 'a rain barrel in the lane by the Lodge'], [100.5, 72.5, 'a rain barrel on the harbour plaza']];
  BARRELS.forEach(([x, y, where], k) => {
    const f = 'spr_barrel' + (k + 1);
    A.objs.push(P('barrel', x, y, { id: 'spr_rainb' + (k + 1), act: 'spr_rainb' + (k + 1), label: 'FILL A JAR', glint: { flag: 'met_spr_dowling', not: f } }));
    D.scripts['spr_rainb' + (k + 1)] = [
      { if: { flag: f }, say: ['You have a jar from ' + where + '.'] },
      { if: { flag: 'met_spr_dowling' }, say: ['You dip one of Mr. Dowling\'s jam jars into ' + where + '. The water is clear, and then, held to the light, very slightly green.'], do: { set: f, give: 'spr_sample' } },
      { say: ['Rainwater in ' + where + '. It looks like rain.'] },
    ];
  });
  D.scripts.spr_bench = [
    { if: { clue: 'spr_rain' }, say: ['Mr. Dowling\'s spectrometer, built out of a hairdryer and a school projector. It has told you enough.'] },
    { if: { has: { spr_sample: 3 } }, say: ['A spectrometer on a pasting table, made from a school projector and a hairdryer. Three jars of rain in a row.'], ui: 'tune', pick: { hard: 2, title: 'THE SPECTROMETER', hint: 'Hold to bring the lines into focus. Let go and they blur. Hold them sharp.', on: 'Sharp.',
      say: ['Lines in the light, the same in all three jars: aluminium, barium, a lithium salt, and one Mr. Dowling has to look up. "A surfactant. It makes things slide off. Like worry."'], do: { clue: 'spr_rain', take: ['spr_sample', 'spr_sample', 'spr_sample'] } } },
    { say: ['A spectrometer on a pasting table. It wants samples.'] },
  ];
  D.scripts.spr_dowling = [
    { if: { clue: 'spr_rain' }, who: DOWLING, say: ['Lithium. In the rain. They suspended me for "frightening the year nines". The year nines were the only ones who listened.', 'Take my notebook. Forty years of Mondays. I would like somebody to read it who is not my cat.'], do: { clue: 'spr_dates' } },
    { if: { not: 'met_spr_dowling' }, who: DOWLING, say: ['Do not touch the bench. It is a spectrometer. It was a projector and a hairdryer. Now it is science.', 'I taught chemistry at the comprehensive for thirty-one years. I measured the rain every Monday for the kids. This year the rain changed, and I said so, in assembly, and now I am "on leave".',
      'Here: three jam jars. A rain barrel in the corner of Canal Park, one in the lane by the Lodge, one on the harbour plaza. Bring me rain. Not tap water. I will know. Tap water is worse.'], do: { set: 'met_spr_dowling' } },
    { who: DOWLING, say: ['Three barrels: Canal Park, the lane by the Lodge, the harbour plaza. Then the bench.'] },
  ];
  QUEST('rain', 'THE TASTE OF RAIN', mid({ any: [{ flag: 'near_spr_dowling' }, { flag: 'met_spr_dowling' }] }), [
    ['Talk to the man with the homemade spectrometer.', { flag: 'met_spr_dowling' }, 'Elm Block, outside the Kwik Stop.'],
    ['Collect rain from three barrels.', { has: { spr_sample: 3 } }, 'Canal Park (the corner by the gutter), the lane by the Lodge in Old Town, and the harbour plaza.'],
    ['Run the samples through the spectrometer.', { clue: 'spr_rain' }, 'Mr. Dowling\'s bench on Elm Block. Hold the lines sharp.'],
    ['Take his notebook.', { clue: 'spr_dates' }, 'Mr. Dowling.'],
    ['Pin it on your board: IT COMES DOWN IN THE RAIN, ON SCHEDULE.', { hyp: 'h_spr_rain' }, 'Your evidence board at home: the rain and the notebook.'],
  ]);

  // =================================================================== WRITTEN IN THE SKY (Canal Park)
  const PIP = who('PIP, AGE NINE, SKYWATCHER', 'kid');
  A.objs.push(N('spr_pip', 'kid', 22.5, 40.5, { if: { flag: MID } }), Z('spr_nz_pip', 12, 34, 30, 47, { set: 'near_spr_pip' }));
  const VIEWS = [[20.5, 36.5, 'Canal Park, the open lawn'], [230.5, 80.5, 'the Piers, where the sky is biggest'], [380.5, 40.5, 'the Exchange plaza, under the towers']];
  VIEWS.forEach(([x, y, where], k) => {
    const f = 'spr_sky' + (k + 1);
    A.objs.push(P('spot', x, y, { id: 'spr_view' + (k + 1), act: 'spr_view' + (k + 1), label: 'LOOK UP', glint: { flag: 'met_spr_pip', not: f } }));
    D.scripts['spr_view' + (k + 1)] = [
      { if: { flag: f }, say: [where + '. You have this part of the sentence.'] },
      { if: { item: 'camera', flag: 'met_spr_pip' }, say: [where + '. The morning planes are laying their lines. Pip says you have to catch each one while it is still being written.'], ui: 'photo', pick: { hard: k + 1, need: 3, hint: 'Wait until the plane is in your frame, between the roofs. Then SNAP.', say: ['Three frames of the trail going down. From here it looks like a scribble. From here it might be a letter.'], do: { set: f } } },
      { if: { flag: 'met_spr_pip' }, say: [where + '. You would need a camera. There is one in the WAVE 9 newsroom.'] },
      { say: [where + '. The sky has lines on it. It always has, lately.'] },
    ];
  });
  D.scripts.spr_pip = [
    { if: { clue: 'spr_words' }, who: PIP, say: ['DON\'T LOOK UP. BUY MORE. I told my mum. She looked up. Then she went shopping.', 'You can have my sky book. I have started a new one. It is mostly the same sentence.'], do: { clue: 'spr_pipbook' } },
    { if: { flag: ['spr_sky1', 'spr_sky2', 'spr_sky3'] }, who: PIP, say: ['Give them here. You have to put them in order, and then you have to turn them, because they write it backwards so the planes can read it.'], ui: 'decode', pick: { word: 'DONT LOOK UP BUY MORE', title: 'READ THE SKY', say: ['DON\'T LOOK UP. BUY MORE.', 'Three hundred feet tall, every morning, over everybody.'], do: { clue: 'spr_words' } } },
    { if: { not: 'met_spr_pip' }, who: PIP, say: ['Shh. Plane. ...Did you see? That one was an O.', 'They write in the sky. Nobody can read it because it is too big and nobody stands still long enough. I stand still. I am nine, I have a lot of time.',
      'Take pictures from three places: here on the lawn, the Piers, and the Exchange plaza. Then bring them to me and I will show you how to read them.'], do: { set: 'met_spr_pip' } },
    { who: PIP, say: ['Here, the Piers, and the Exchange plaza. Catch the plane while it is writing.'] },
  ];
  QUEST('skywriting', 'WRITTEN IN THE SKY', mid({ any: [{ flag: 'near_spr_pip' }, { flag: 'met_spr_pip' }] }), [
    ['Talk to the kid with the binoculars.', { flag: 'met_spr_pip' }, 'Canal Park, on the lawn.'],
    ['Photograph the trails from three places.', { flag: ['spr_sky1', 'spr_sky2', 'spr_sky3'] }, 'Canal Park\'s lawn, the Piers, and the Exchange plaza. You need the camera. SNAP when the plane is in your frame.'],
    ['Read the sky with Pip.', { clue: 'spr_words' }, 'Canal Park. Turn the wheel until the trails are words.'],
    ['Take Pip\'s sky book.', { clue: 'spr_pipbook' }, 'Pip.'],
    ['Pin it on your board: THE SKY IS WRITTEN ON.', { hyp: 'h_spr_written' }, 'Your evidence board at home: the words and the sky book.'],
  ], true);

  // =================================================================== THE LAST MILE (the pigeon lady, the loft)
  D.scripts.pigeonlady.unshift(
    { if: { flag: 'spr_fancier_down' }, who: 'THE PIGEON LADY', say: ['They are eating again. All eleven. One of them bit me. I have never been so happy to be bitten.'] },
    { if: { flag: ['spr_case1', 'met_spr_pigeons'], not: 'spr_loft_seen' }, who: 'THE PIGEON LADY', say: ['There he goes. The man with the basket. Follow him, and keep out of his way. He looks round like a pigeon: all at once.'], do: { tail: { type: 'janitor', name: 'THE FANCIER', path: [[66, 22], [66, 25], [85, 25], [85, 30], [94, 30]], do: { set: 'spr_loft_seen' }, end: 'HE UNLOCKS A NARROW DOOR IN OLD TOWN AND GOES UP. THE BASKET IS COOING.', made: 'HE STOPS. HE LOOKS AT YOU WITH ONE EYE, THEN THE OTHER, LIKE A BIRD. YOU LOOK AT A SHOP WINDOW.' } } },
    { if: { flag: 'spr_case1', not: 'met_spr_pigeons' }, who: 'THE PIGEON LADY', say: ['My Kevins go up into the trails at night and come down different. Heavy. Damp. They do not eat. One of them has a little red light now.', 'A man takes them. Every night, a man with a basket, and every morning they are back on my bench, sleepy, and the street smells of nothing.', 'There he is now. Follow him. Please. They are only pigeons. They are my pigeons.'],
      do: { set: 'met_spr_pigeons', tail: { type: 'janitor', name: 'THE FANCIER', path: [[66, 22], [66, 25], [85, 25], [85, 30], [94, 30]], do: { set: 'spr_loft_seen' }, end: 'HE UNLOCKS A NARROW DOOR IN OLD TOWN AND GOES UP. THE BASKET IS COOING.', made: 'HE STOPS. HE LOOKS AT YOU WITH ONE EYE, THEN THE OTHER, LIKE A BIRD. YOU LOOK AT A SHOP WINDOW.' } } },
  );
  A.paint.push(['D', 94, 29, 94, 29]);
  A.objs.push(X('spr_loft_in', 94, 29, 'spr_loft', 'door', { needs: { flag: 'spr_loft_seen' }, deny: 'spr_loft_deny' }), S('spr_loft_door', 94.5, 30.6, 'down'));
  D.scripts.spr_loft_deny = [{ say: ['A narrow door between two shops, painted the same colour as both. A smell of feathers and something chemical.'] }];
  Object.assign(C.foes, {
    fancier: { ai: 'shooter', boss: true, r: 3.0, speed: 22, sight: 99, near: 26, far: 48, windup: 0.65, dart: 96, dartR: 1.2, dmg: 1, cd: [1.0, 1.6], range: 70, reach: 9, weight: 3, enrage: { at: 0.3, cd: [0.6, 1.0] }, coins: [0, 0],
      name: 'THE FANCIER', hp: 26, summon: { type: 'birddrone', n: 3 }, spread: [3, 0.28] },
  });
  D.bossTalk = D.bossTalk || {};
  D.bossTalk.fancier = {
    meet: ['Mind the birds. They are carrying.', 'Out through the trails at three, down on the streets by six. Not one of them has ever missed a café.'],
    crack: 'You are frightening the stock!',
    down: ['They are only pigeons. That is the beauty of it. Nobody looks at a pigeon. Nobody asks where it has been.', 'The planes do the sky. The misters do the terraces. My birds do everything in between: doorsteps, bus stops, prams. The last mile is always the hardest mile.', 'Avalon Skies pays by the bird. There used to be twelve.'],
    gist: 'The pigeons are the last mile of the spray: dosed in the trails at night, released over the streets at dawn.',
    mini: false, group: 'sky', up: ['forecaster'], tie: 'AVALON SKIES PAYS ME BY THE BIRD. THE FORECASTER SAYS WHERE THEY FLY.', bye: 'Coo. Coo. You will not see me go.',
  };
  D.portraits['THE FANCIER'] = 'fancier';
  D.maps.spr_loft = { name: 'THE LOFT', size: [22, 14], theme: 'factory', wallH: 12, dark: 0.5, music: 'tense',
    paint: [['fill', '#'], ['w', 1, 1, 20, 11], ['w', 10, 12, 11, 13]],
    objs: [
      S('door', 11, 12.2, 'up'), X('out', 10, 13, 'avalon', 'spr_loft_door', { tw: 2 }), Z('spr_loftz', 0, 0, 21, 13, { set: 'spr_loft_in', area: 'THE LOFT' }),
      { k: 'foe', type: 'fancier', id: 'spr_fancier', x: 11, y: 5, dead: 'spr_fancier_down' },
      P('pigeons', 3, 2), P('pigeons', 7, 2), P('pigeons', 15, 2), P('pigeons', 19, 2), P('vat', 3, 9), P('vat', 19, 9),
      P('desk2', 17.5, 10.2, { id: 'spr_log', act: 'spr_log', label: 'READ', glint: { flag: 'spr_fancier_down', noClue: 'spr_loft' } }),
      { k: 'chest', id: 'spr_loftchest', x: 4.5 - H, y: 10.5 - H, give: 'heartc', big: true, appear: { flag: 'spr_fancier_down' } },
      L(11, 6, 50, '#e8f0d0'), L(3, 9, 24, '#a8ff9a'), L(19, 9, 24, '#a8ff9a'),
    ] };
  D.scripts.spr_log = [
    { if: { clue: 'spr_loft' }, say: ['The loft log. Eleven birds out tonight. Nobody will fill them.'] },
    { if: { flag: 'spr_fancier_down' }, say: ['A logbook on the desk, in pencil, very neat: "BIRDS OUT 03:33. THROUGH THE TRAILS AT 300 FT. DOWN TO THE STREETS BY DAWN. PAYLOAD DELIVERED AT HEAD HEIGHT."', '"BIRDS RETURNED, REFILLED, COUNTED. THERE USED TO BE TWELVE."'], do: { clue: 'spr_loft' } },
    { say: ['A logbook on a desk at the back. The fancier is between you and it.'] },
  ];
  QUEST('lastmile', 'THE LAST MILE', mid({ flag: 'spr_case1' }), [
    ['Ask the pigeon lady about her birds.', { flag: 'met_spr_pigeons' }, 'Elm Block, by the bench at the east end, where she feeds them.'],
    ['Follow the fancier without being seen.', { flag: 'spr_loft_seen' }, 'Talk to her to pick him up again. Stay well back; when the eye shows over his head he is looking back.'],
    ['Go up to the loft.', { flag: 'spr_loft_in' }, 'The narrow door in Old Town, on the south side of the block below Downtown.'],
    ['Stop the fancier.', { flag: 'spr_fancier_down' }, 'He throws a fan of darts and lets the birds loose: close in while he winds up.'],
    ['Read the loft log.', { clue: 'spr_loft' }, 'The desk at the back of the loft.'],
    ['Pin it on your board: THE LAST MILE IS PIGEONS AND CAFES.', { hyp: 'h_spr_lastmile' }, 'Your evidence board at home: the loft log and the misters\' service plate.'],
  ]);

  if (D.feed) D.feed.push(
    { a: 'city', t: 'AVALON SKIES: today\'s sky is brought to you by CRUNCH-O\'S. Look up and feel good. Do not look up for long.', req: { flag: MID } },
    { a: 'city', t: 'Three café "cooling mist" units have been vandalised. Patrons report feeling "weirdly annoyed about the price of things". Engineers are on their way.', req: { flag: 'spr_case1' } },
    { a: 'city', t: 'PUBLIC HEALTH NOTICE: the pigeons are fine. Please do not follow the pigeons. Please do not follow the men who follow the pigeons.', req: { flag: 'spr_fancier_down' } },
  );
})(typeof window !== 'undefined' ? window : globalThis);
