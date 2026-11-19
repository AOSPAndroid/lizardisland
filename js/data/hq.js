// ============================================================================
// THE RABBIT HOLE: AVALON HOLDINGS HQ. The company behind the Board turns out to be... a company.
// Every conspiracy in New Avalon is a department with a budget, a whiteboard and a quarterly target.
// You get in with a staff lanyard: the staff take you for a colleague (and make small talk) as long as
// you don't hit anybody. Hit one and their whole floor stops believing you work there.
// Across the city, eight levels each hide a DEPARTMENT MEMO; together with the org chart in the HQ's
// Archive they show the whole company. Everything here is made up: no real company, person or group.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, A = D.maps.avalon;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const Q = (id, title, req, steps, side) => D.quests.push({ id, title, req, side: !!side, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const kit = (map, at, items, flags) => ({ map, at, st: { items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 12 } });

  Object.assign(D.props, { watercooler: { w: 4, h: 4 }, copier: { w: 8, h: 6 }, rumormill: { w: 14, h: 8 } });
  Object.assign(D.items, {
    lanyard: { name: 'STAFF LANYARD', desc: 'AVALON HOLDINGS - "VISITOR (PERMANENT)". Staff take you for a colleague while you wear it, as long as you don\'t hit anybody.' },
    deptmemo: { name: 'DEPARTMENT MEMO', stack: true, desc: 'An Avalon Holdings interoffice memo. Each one names a department. Each department is a conspiracy you have already met.' },
  });
  Object.assign(C.foes, {
    staff: { name: 'STAFF', ai: 'brawler', hp: 3, r: 2.3, speed: 26, sight: 64, reach: 9, windup: 0.42, lunge: 88, lungeT: 0.19, dmg: 1, recover: 0.55, cd: [0.35, 0.9], weight: 1, coins: [1, 3], calm: { item: 'lanyard' } },
    manager: { name: 'THE MIDDLE MANAGER', ai: 'floater', boss: true, hp: 26, r: 3.8, speed: 18, sight: 99, orbit: 28, windup: 0.8, ring: { vr: 32, max: 44, th: 2.2, gap: 1.2 }, dmg: 1, cd: [1.5, 2.3], weight: 4, fly: true,
      summon: { type: 'staff', n: 3 }, enrage: { at: 0.3, cd: [1.0, 1.6] }, coins: [0, 0] },
  });
  D.text.staff = ['Morning.', 'Is it Friday yet?', 'Did you do your timesheet?', 'New hire? Welcome to the cult. Kidding. Mostly.', 'Love the lanyard.', 'Meeting at three. About the meeting at four.', 'Don\'t use the blue mug. It\'s HUM-adjacent.', 'If anyone asks, I was never here. Company policy.', 'Q3 is killing me.', 'Have you seen my stapler? It knows things.'];
  D.text.staffAlarm = ['HEY! You can\'t hit people here, that\'s MY job!', 'I KNEW that lanyard was fake!', 'HR! HR!!', 'This is going in your review!'];

  // ------------------------------------------------------------------ the HQ itself, in Midtown (block 4, north of Central Ave)
  D.buildLevel({ id: 'hq', name: 'AVALON HOLDINGS HQ', place: 'AVALON HOLDINGS HQ (MIDTOWN)', theme: 'office', dark: 0.22, lightCol: '#eaf4ff', wallH: 11,
    entry: { map: 'avalon', at: 'hqdoor', x: 307, y: 20, sx: 307, sy: 21.4, needs: { item: 'lanyard' }, deny: 'hqdeny',
      building: { x0: 298, y0: 3, x1: 317, y1: 20, facade: { style: 'station', col: [70, 84, 108], sign: 'AVALON HOLDINGS', neon: '#7ef0ff' } }, paint: [['ht', 48, 298, 3, 317, 20], ['noroof', 298, 3, 317, 20]] },
    rooms: [
      { name: 'RECEPTION', floor: 't', foes: ['staff'], gate: 'open', npc: ['hq_reception', 'clerk', 6.5, 2.6],
        props: [['reception', 6.5, 1.2, { read: 'hq_desk' }], ['plant', 1.6, 7.4], ['plant', 12.2, 7.4], ['bench', 3, 6.6], ['watercooler', 11.4, 2.2, { read: 'hq_cooler' }]], walls: [['logo', 9.6, { read: 'hq_logo' }]],
        clue: ['papers', 2.2, 2.4, 'hq_orientation', ['A welcome pack: "WELCOME TO AVALON HOLDINGS! You are now part of something bigger than yourself, and bigger than most people\'s idea of the sky."', '"Your department has been chosen for you. Your department is a conspiracy. Please do not call it that in emails."']] },
      { name: 'DEPT. OF WEATHER ADJUSTMENTS', floor: 'c', foes: ['staff', 'staff'], gate: 'levers', levers: { order: [1, 0, 2], plaque: 'hq_weather_plaque' },
        props: [['cubicle', 3, 4.8, { read: 'hq_cubicle1' }], ['cubicle', 10.4, 4.8, { read: 'hq_cubicle2' }], ['watercooler', 12.6, 7.4, { read: 'hq_cooler2' }], ['plant', 1.2, 7.6]], walls: [['notice', 8.4, { read: 'hq_weather_board' }]] },
      { name: 'THE RUMOR MILL', floor: 'w', foes: ['staff', 'staff'], gate: 'sensors',
        props: [['rumormill', 6.5, 6.4, { read: 'hq_mill' }], ['monitor', 1.6, 7.6, { read: 'hq_posts' }], ['monitor', 11.6, 7.6, { read: 'hq_posts2' }]] },
      { name: 'MOON LOGISTICS', floor: 'c', foes: ['staff'], gate: 'open', chest: ['coins:30', 12.2, 7.2, false],
        props: [['boxes', 2.4, 2.2, { read: 'hq_moonbox' }], ['boxes', 4.2, 2.2], ['copier', 11.4, 2, { read: 'hq_copier' }], ['globe', 7, 6.4, { read: 'hq_moonglobe' }], ['cubicle', 3, 6.6, { read: 'hq_cubicle3' }]] },
      { name: 'THE BREAK ROOM', floor: 'k', gate: 'open', npc: ['hq_intern', 'intern', 8.6, 5.6], chest: ['heartp', 12.2, 7.2, false],
        props: [['fridge', 2, 1.2, { read: 'hq_fridge' }], ['counter', 4.8, 1.2, { read: 'hq_coffee' }], ['table2', 6.2, 5.2, { read: 'hq_table' }], ['watercooler', 12, 1.8, { read: 'hq_cooler3' }]] },
      { name: 'SECURITY', floor: 'n', foes: ['bodyguard', 'suit', 'suit'], gate: 'key',
        props: [['monitor', 2.4, 1.6, { read: 'hq_cctv' }], ['monitor', 4.6, 1.6, { read: 'hq_cctv2' }], ['server', 11.6, 1.8]] },
      { name: 'THE ARCHIVE OF THINGS THAT NEVER HAPPENED', floor: 'c', props: [['bookshelf', 3, 1.2, { read: 'hq_never' }], ['cabinet', 1.6, 7.4, { read: 'hq_never2' }]],
        clue: ['cabinet', 11.4, 7.2, 'org_chart', ['Framed, under glass: THE ORG CHART. At the bottom, eight boxes: Reptile Relations, Weather Adjustments, Moon Logistics, Visitor Services, Wildlife Symbolism, Snack Compliance, Historical Revisions, Sky Maintenance.', 'Above them, one box: MIDDLE MANAGEMENT. Above that, five chairs. Above the chairs: nothing. Somebody has written in pen: "?"']] },
    ],
    boss: ['manager', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], hyp: 'h_hq', kit: kit('avalon', 'hqdoor', { lanyard: true }) });

  Object.assign(D.clues, {
    hq_orientation: { kind: 'doc', title: 'THE WELCOME PACK', text: '"Your department has been chosen for you. Your department is a conspiracy. Please do not call it that in emails."', img: 'notes' },
    org_chart: { kind: 'doc', title: 'THE ORG CHART', text: 'Eight departments (every conspiracy you have met), then Middle Management, then five chairs. Above the chairs, in pen: "?"', img: 'stub' },
    dept_memos: { kind: 'file', title: 'EIGHT DEPARTMENT MEMOS', text: 'Reptile Relations, Weather Adjustments, Moon Logistics, Visitor Services, Wildlife Symbolism, Snack Compliance, Historical Revisions, Sky Maintenance. Same letterhead. Same budget code: HUM-1983.', img: 'notes' },
  });
  Object.assign(D.hyps, {
    h_hq: { a: 'hq_orientation', b: 'org_chart', title: 'EVERY CONSPIRACY IS A DEPARTMENT', text: 'The lizards, the clouds, the moon set, the owls: not a plot, a payroll. Avalon Holdings runs them all like a company, because it is one.', do: { set: 'know_hq', obs: 2 } },
    h_org: { a: 'org_chart', b: 'dept_memos', title: 'THE BOARD IS JUST MANAGEMENT', text: 'Eight departments, one budget code (HUM-1983), one middle manager, five chairs. No mastermind at the top: just management, protecting the quarterly HUM.', do: { set: 'org_known', obs: -6 } },
  });

  // ------------------------------------------------------------------ getting in: a lanyard from a man on his smoke break (who has, he says, just quit)
  A.objs.push(N('hq_smoker', 'clerk', 312, 21.6), P('sign', 303.4, 21.4, { read: 'hq_streetsign' }));
  Object.assign(D.scripts, {
    hq_smoker: [
      { if: { item: 'lanyard' }, who: 'THE MAN ON A BREAK', say: ['Still here. Still on break. Fourteen years, technically.'] },
      { who: 'THE MAN ON A BREAK', say: ['You\'re looking at the building. Everybody looks at the building. Nobody looks at the man outside the building.', 'Avalon Holdings. I work in Weather Adjustments. Worked. I just quit. Here: my lanyard. "Visitor, permanent". The staff never check.', 'Just don\'t hit anybody in there. They notice THAT.'], do: { give: 'lanyard' } },
    ],
    hqdeny: [{ say: ['Glass doors, a turnstile and a sign: "AVALON HOLDINGS - STAFF ONLY - NO, REALLY".', 'The turnstile wants a lanyard. A man on a smoke break outside is wearing one.'] }],
    hq_reception: [
      { if: { not: 'met_hq_reception' }, who: 'RECEPTION', say: ['Welcome to Avalon Holdings, how may I redirect you?', 'Oh, you\'re staff. Lanyard. Great. Third floor is Weather, then the Mill, then Moon Logistics, the break room, Security, and the Archive.', 'The Archive is where we keep the things that never happened. Please don\'t take anything. Officially there\'s nothing to take.'], do: { set: 'met_hq_reception' } },
      { who: 'RECEPTION', say: ['If you\'re here for the Middle Manager, he\'s in the Archive. He\'s always in the Archive. Nobody knows how he gets there.'] },
    ],
    hq_intern: [
      { if: { not: 'met_hq_intern' }, who: 'THE INTERN', say: ['Are you new too? I\'ve been here three summers. I\'m still unpaid. They say the exposure is good. Exposure to WHAT, they won\'t say.', 'Tip: Security doesn\'t care about lanyards. They care about doors. Their door has a key, and they have the key.'], do: { set: 'met_hq_intern' } },
      { who: 'THE INTERN', say: ['The coffee machine is a relay, I think. It hums. My coffee hums.'] },
    ],
    relay_hq: [
      { if: { flag: 'relay_hq' }, say: ['Unplugged. The whole building sounds like an office now. Just an office.'] },
      { say: ['Behind the archive cabinets: a relay with a budget code painted on it. HUM-1983.', 'You pull the core. Somewhere upstairs a printer finally prints something true.'], do: { give: 'node', set: 'relay_hq' } },
    ],
  });
  Object.assign(D.reads, {
    hq_streetsign: { style: 'sign', title: 'AVALON HOLDINGS', pages: ['"AVALON HOLDINGS. A PERFECTLY NORMAL COMPANY. VISITORS BY APPOINTMENT. APPOINTMENTS BY NEVER."'] },
    hq_desk: { style: 'note', title: 'RECEPTION DESK', pages: ['A visitor book. Every line says the same name: "NOBODY". The handwriting is different every time.'] },
    hq_logo: { style: 'plaque', title: 'THE LOGO', pages: ['A silver A over a silver H, inside a circle that is very nearly an eye. "AVALON HOLDINGS: HOLDING IT ALL TOGETHER SINCE 1983".'] },
    hq_cooler: { style: 'note', title: 'WATER COOLER', pages: ['A water cooler. A sign: "PLEASE KEEP WATER COOLER CONVERSATIONS UNDER CLASSIFIED LEVEL 2."'] },
    hq_cooler2: { style: 'note', title: 'WATER COOLER', pages: ['The water tastes faintly of cloud. Somebody has labelled it "CONDENSATION, Q2".'] },
    hq_cooler3: { style: 'note', title: 'WATER COOLER', pages: ['A note taped on: "WHOEVER KEEPS PUTTING LIZARD-SAFE WATER IN THIS: THANK YOU. - REPTILE RELATIONS"'] },
    hq_weather_plaque: { style: 'plaque', title: 'FILING ORDER', pages: ['"WEATHER REQUESTS ARE FILED IN THIS ORDER: CLOUDS FIRST, THEN SUN, THEN RAINBOWS (PREMIUM)."', 'The three levers are labelled, left to right: SUN, CLOUDS, RAINBOWS.'] },
    hq_weather_board: { style: 'paper', title: 'WHITEBOARD', pages: ['"Q3 TARGETS: 12 chemtrails. 4 suspicious sunsets. 1 rainbow (only if budget allows)."', '"Reminder: \'it\'s just weather\' is OUR line. Do not let the public use it first."'] },
    hq_cubicle1: { style: 'note', title: 'A CUBICLE', pages: ['A desk calendar of clouds. Every cloud has a serial number. A sticky note: "Cloud 4471 did NOT look like a duck. Whoever filed that: see me."'] },
    hq_cubicle2: { style: 'note', title: 'A CUBICLE', pages: ['An email printed out and pinned up: "RE: RE: RE: who approved hail on the mayor\'s picnic". Forty replies. Nobody approved it. Everybody is blamed.'] },
    hq_cubicle3: { style: 'note', title: 'A CUBICLE', pages: ['A spreadsheet titled MOON_FINAL_final_v3_REAL.xls. Column A: craters. Column B: who painted them.'] },
    hq_mill: { style: 'plaque', title: 'THE RUMOR MILL', pages: ['A water wheel, indoors, turned by an exercise bike. Every turn prints a forum post onto a slip of paper.', '"POSTS PER HOUR: 900. TARGET: 1000. MORALE: SEE HR."'] },
    hq_posts: { style: 'screen', title: 'A MONITOR', pages: ['Fifty browser tabs, all on the Burrow. A schedule: "9:00 - say the moon is fake. 9:20 - say the people saying the moon is fake are paid. 9:40 - lunch."'] },
    hq_posts2: { style: 'screen', title: 'A MONITOR', pages: ['A draft post: "anyone else feel calmer near the WAVE 9 tower??". Under it, a manager\'s comment: "Too obvious. Make it about birds."'] },
    hq_moonbox: { style: 'note', title: 'BOXES', pages: ['"MOON (SPARE). FRAGILE. THIS WAY UP." The arrow points down.'] },
    hq_copier: { style: 'note', title: 'THE COPIER', pages: ['The copier is jammed on a memo it has been copying since 1983. Page 40,112 of "PLEASE STOP USING THE COPIER FOR PERSONAL CONSPIRACIES".'] },
    hq_moonglobe: { style: 'plaque', title: 'A GLOBE OF THE MOON', pages: ['A globe of the moon with a sticky note on the far side: "TBD".'] },
    hq_fridge: { style: 'note', title: 'THE FRIDGE', pages: ['Notes on the fridge, all in different handwriting:', '"WHOEVER TOOK MY YOGURT: I KNOW WHERE YOU LIVE. (I work in Surveillance.)"', '"THE FISH IN THE FREEZER IS EVIDENCE. DO NOT EAT THE EVIDENCE."'] },
    hq_coffee: { style: 'note', title: 'THE COFFEE MACHINE', pages: ['It hums. Not like a coffee machine. Like the tower. A label: "DO NOT UNPLUG (UNPLUGGING IS ABOVE YOUR PAY GRADE)."'] },
    hq_table: { style: 'note', title: 'THE BREAK ROOM TABLE', pages: ['A birthday card for "Gary (Reptile Relations)". Everyone has signed "HAPPY MOLTING!".'] },
    hq_cctv: { style: 'screen', title: 'SECURITY MONITOR', pages: ['Twelve camera feeds. One shows your apartment. You are not in it. Someone is watering your plant.'], think: ['Probably a loop.', 'Who waters a plant for a stranger?', 'THAT IS NOT YOUR PLANT ANY MORE.'] },
    hq_cctv2: { style: 'screen', title: 'SECURITY MONITOR', pages: ['A feed of the Burrow, live. Your username scrolls past. Someone has written next to it: "persistent".'] },
    hq_never: { style: 'book', title: 'THE ARCHIVE', pages: ['Shelf labels: "THINGS THAT NEVER HAPPENED, A-F". "THINGS THAT NEVER HAPPENED, G-M". The shelves are full.', 'One binder is labelled "1983 (ALL OF IT)".'] },
    hq_never2: { style: 'paper', title: 'A CABINET', pages: ['"INCIDENT 41: A JOURNALIST ASKED A QUESTION." Status: "UNRESOLVED (SHE KEEPS ASKING)."'] },
  });

  // ------------------------------------------------------------------ the eight department memos (one in each level that was a department all along)
  const inPaint = (M, x, y, chs) => M.paint.some(op => chs.includes(op[0]) && op.length === 5 && x >= op[1] && x <= op[3] && y >= op[2] && y <= op[4]);
  const SPOTS = [[1.4, 7.4], [12.2, 7.4], [1.4, 1.4], [12.2, 1.4], [4, 7.6], [9.4, 7.6], [4, 1.4], [9.4, 1.4], [1.4, 4.4], [12.2, 4.4]];
  function place(mapId, roomIdx, obj) {
    const M = D.maps[mapId], r = M.rooms[roomIdx];
    for (const [rx, ry] of SPOTS) {
      const x = r.x0 + rx, y = r.y0 + ry;
      if (inPaint(M, Math.floor(x + 0.5), Math.floor(y + 0.5), ['~', 'G'])) continue;
      if (M.objs.some(o => (o.k === 'prop' || o.k === 'chest' || o.k === 'npc' || o.k === 'sensor' || o.k === 'exit' || o.k === 'door') && !o.wall && Math.hypot((o.x || 0) - x, (o.y || 0) - y) < 2.1)) continue;
      M.objs.push(Object.assign(obj, { x, y })); return obj;
    }
    throw new Error('no free spot in ' + mapId + ' room ' + roomIdx);
  }
  const MEMOS = [
    ['w9', 'REPTILE RELATIONS', 'Reminder: costumes (human) must be returned to Wardrobe by 6 pm. Do NOT molt on company time.'],
    ['cloud', 'WEATHER ADJUSTMENTS', 'Q3 contrail quota met. Bonus clouds approved. Please stop drawing faces in them.'],
    ['film', 'MOON LOGISTICS', 'The moon set is booked through 2030. If you must film a moon, use Stage 7. Do not use the real one.'],
    ['site9', 'VISITOR SERVICES (EXTRATERRESTRIAL)', 'Visitors are to be told the truth: "it was a weather balloon." Weather Adjustments has agreed to supply the balloon.'],
    ['grove', 'WILDLIFE SYMBOLISM', 'The owl effigy is a brand asset. Please stop worshipping the brand asset. Respect it, quietly, during office hours.'],
    ['factory', 'SNACK COMPLIANCE', 'NutriMax remains on brand: calm, agreeable, crunchy. Do not let Quality Control taste the product.'],
    ['buried', 'HISTORICAL REVISIONS', 'Edit history in pencil only. History in pen requires a form, a manager, and a very big shovel.'],
    ['skyproj', 'SKY MAINTENANCE', 'The seam in the sky is a known issue. Ticket #1983 is open. Do not tell the public "it\'s a known issue".'],
  ];
  for (const [map, dept, text] of MEMOS) {
    const id = 'dept_' + map, sid = 'take_' + id, f = 'got_' + id;
    D.scripts[sid] = [{ if: { flag: f }, say: ['Nothing else here.'] }, { say: ['An interoffice memo on Avalon Holdings letterhead: "TO: ALL STAFF, ' + dept + '."', '"' + text + '"', 'Budget code: HUM-1983.'], do: { give: 'deptmemo', set: f } }];
    place(map, 1, P('papers', 0, 0, { id, act: sid }));
    D.storyItems = (D.storyItems || []).concat([{ map, id, item: 'deptmemo' }]);
  }
  // Dana takes the pile and sees the shape of it
  D.scripts.danahome.unshift({ if: { has: { deptmemo: 8 }, not: 'orgmemos_done' }, who: 'DANA VOX', say: ['Eight memos. Eight departments. One letterhead, one budget code. HUM-1983.', 'We kept looking for a mastermind. It\'s a COMPANY. With an org chart. Find me the org chart and I can print the whole thing.'], do: { set: 'orgmemos_done', clue: 'dept_memos' } });

  // ------------------------------------------------------------------ the TASKS list
  Q('hq', 'AVALON HOLDINGS HQ', { any: [{ flag: 'midtown_in' }, { flag: 'know_chairs' }, { has: { deptmemo: 1 } }] }, [
    ['Find the company\'s headquarters.', { flag: 'hq_seen' }, 'Midtown, north of Central Ave, between 4th Ave and the edge of town.'],
    ['Get a staff lanyard.', { item: 'lanyard' }, 'A man on a smoke break outside the building is wearing one.'],
    ['Get inside.', { flag: 'hq_in' }, 'Show the turnstile your lanyard. Inside, don\'t hit anybody: the staff think you work there.'],
    ['Face the Middle Manager.', { flag: 'hq_boss' }, 'He is in the Archive, at the back. Security, before it, will not be fooled by a lanyard.'],
    ['Put the welcome pack and the org chart together.', { hyp: 'h_hq' }, 'On your evidence board at home.'],
  ]);
  Q('orgchart', 'THE ORG CHART', { any: [{ has: { deptmemo: 1 } }, { flag: 'know_hq' }] }, [
    ['Collect the department memos.', { has: { deptmemo: 8 } }, 'One in each level that was secretly a department: Warehouse 9, the Cloud Station, Lunar Pictures, Site 9, the Owl Grove, the NutriMax factory, the Buried City, the Sky Projector.'],
    ['Bring them to Dana.', { flag: 'orgmemos_done' }, 'She is at your apartment, once you have got her out of WAVE 9.'],
    ['Find the org chart.', { clue: 'org_chart' }, 'In the Archive of Avalon Holdings HQ, in Midtown.'],
    ['Put it all together.', { hyp: 'h_org' }, 'The memos and the org chart, on your board.'],
  ], true);
  A.objs.push({ k: 'zone', id: 'hqseen', x0: 296, y0: 18, x1: 318, y1: 28, set: 'hq_seen', zmax: 8 });

  const hum = D.quests.find(q => q.id === 'hum'); let nRelays = 1; for (const id in D.maps) for (const o of D.maps[id].objs) if (o.relay) nRelays++;
  if (hum) hum.steps[2].hint = 'There are ' + nRelays + ' relays in all, from Avalon Holdings HQ to the bottom of the Hollow. You only need ' + D.storyNeed + '.';
})(typeof window !== 'undefined' ? window : globalThis);
