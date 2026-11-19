// ============================================================================
// THE RABBIT HOLE: DEAD DROP. An encrypted messenger on your phone (invented; nobody's real app). The people you befriend
// on the way down join it the first time you talk to them, and from then on they send you what they know about what you
// are doing: a warning when you walk into a place, what a beaten boss's confession means, where one that got away was
// last seen, when two pieces of evidence make a theory, how to fight, and a nudge when you have been stuck a while.
// Each friend has a beat and a voice. main.js (dropTick) decides who says what, and when; this file is only their words.
// Placeholders: {LEVEL} {BOSS} {TIP} {UP} {WHERE} {A} {B} {STEP} {HINT}
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA;
  D.friends = {
    dana: { npcs: ['dana', 'danahome'], name: 'DANA VOX', handle: 'burner number', col: '#e05a6a', ic: 'D',
      hi: "This is Dana. Burner number. If you've got this, you're the one who got me out, so I owe you. Send me whatever you find. I'll tell you what it adds up to.",
      theory: ["You've got {A} and {B}. That isn't two facts. That's one story. Pin them together on the board at home.", "Stop collecting and start connecting: {A}, and {B}. Board. Tonight."],
      stuck: ["Still on \"{STEP}\"? Every story stalls. Here's where I'd push: {HINT}", "You've been circling \"{STEP}\" a while. Try this: {HINT}"],
      beaten: ["{BOSS} talked? Write it down before they change the record. Then go after {UP}."],
      fled: ["{BOSS} ran. People who run have somewhere to run to. Find {WHERE}."] },
    wren: { npcs: ['wren'], name: 'OLD WREN', handle: 'pigeon post', col: '#8fb4d8', ic: 'W',
      hi: "Got your number off a pigeon. Don't ask which. I've four hundred eyes on this city. If something runs, the birds see where.",
      fled: ["My birds saw {BOSS} legging it. Last seen heading for {WHERE}.", "{BOSS} got past you? A pigeon over {WHERE} saw a very fast suit."],
      dungeon: ["{LEVEL}, is it? The birds won't go in. Whatever's at the bottom is called {BOSS}. {TIP}"],
      stuck: ["Lost? The birds say: {HINT}"],
      sight: ["Birds have {BOSS} on your street, right now, walking somewhere quiet. Follow them. Not too close: they look back.", "{BOSS} is out tonight. Two streets from you. Keep behind them and out of their eyeline when they turn."] },
    ophelia: { npcs: ['ophelia'], name: 'OPHELIA', handle: 'third eye books', col: '#c07ae0', ic: 'O',
      hi: "Ophelia, from the bookshop. Everything is connected, love. I'll help you draw the lines.",
      beaten: ["So {BOSS} answers to {UP}. Of course they do. Another string on your web. Follow it upwards.", "{BOSS} named {UP}. Told you, love: everything is connected. Look at your web."],
      creditor: ["Somebody said it out loud: the Creditor. Every string ends in the same place, love. That isn't a pattern. That's a signature."],
      elite: ["{BOSS} walked out, didn't they. They always do, love. That's what being at the top means: nothing sticks. They'll be cutting a ribbon by Monday.", "You can't put {BOSS} down. Nobody can. But you saw them. That's more than most."],
      theory: ["Your {A} and your {B} want to touch. Let them. On the board."],
      fled: ["{BOSS} slipped the net. They'll go up, not down. They always go up. Towards {WHERE}."] },
    sal: { npcs: ['sal'], name: 'SAL', handle: 'sal, sewers', col: '#8aa86a', ic: 'S',
      hi: "Sal. Sewer inspector. Thirty-one years under everything. You go down places. So do I. I'll tell you what I know about the way down.",
      dungeon: ["{LEVEL}? Mind the stairs: it drops a floor every row of rooms. Whoever's at the bottom is {BOSS}. {TIP}", "Going into {LEVEL}. I've been under it. Floors go down, rooms go dark, and the one in charge is {BOSS}. {TIP}"] },
    nurse: { npcs: ['rm_nurse'], name: 'THE NIGHT NURSE', handle: 'night shift', col: '#6ad0b0', ic: 'N',
      hi: "Clinic's Tuesdays. This number isn't. You're going to get hurt. Message me when you do.",
      down: ["You went down. Sit up slowly. Next time: smash the pots, they often hold a heart, and roll through a blow instead of away from it.", "Back on your feet? Good. Breathe before the next room. The ones who rush are my Tuesday regulars.", "Down again. Hold the attack to charge a spin when they're dazed: it buys you room. And eat something."] },
    bench: { npcs: ['gr_awake'], name: 'THE MAN ON THE BENCH', handle: 'awake, the grid', col: '#d0b060', ic: 'B',
      hi: "It's me. From the bench. Still awake. I can't phone you, they listen to phones. This thing, they don't read. Yet.",
      grid: ["{LEVEL}. I used to work two floors under that. The one at the top is {BOSS}. Don't drink anything in the lobby.", "Going into {LEVEL}? Everyone in there is on a dose. If they don't look up, don't make them. {BOSS} looks up. {TIP}"],
      dungeon: ["{LEVEL}? Never been. But I know the type at the top: {BOSS}. {TIP}"] },
    lottie: { npcs: ['lottie', 'lottie_home'], name: 'LOTTIE', handle: 'the lake', col: '#5ab0c0', ic: 'L',
      hi: "Hello! It's Lottie. From the lake. I've never had a phone. It's waterproof! I asked. I served the family for four hundred years. Ask me anything. I know where they keep the spoons.",
      family: ["{LEVEL}? That's family business, dear. {BOSS} always sits nearest the heat lamps. Keep them away from the warm and they slow right down. {TIP}", "Careful in {LEVEL}. The Coldbloods never fight fair. They fight warm. {TIP}"],
      fled: ["{BOSS} ran home, I expect. Family always runs home. Try {WHERE}."] },
    anon: { npcs: [], name: 'UNKNOWN NUMBER', handle: 'no caller id', col: '#9a9aa8', ic: '?',
      tip: "It's {BOSS}. You let me go. So here's what I owe you: {TIE} There's thirty dollars under your doormat. We're even." },
  };

  // ---------------------------------------------------------------- side jobs: a friend asks a favour (one at a time, on DEAD DROP)
  // Each one puts a thing somewhere in the world (only while the job is on), a small task in TASKS, and a reward when done.
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  D.jobs = [
    { id: 'wren', from: 'wren', title: 'A PIGEON CALLED ADMIRAL', step: 'Find Admiral on the very top of the Stacks.', hint: 'The roof of the Stacks, above everything. Take the stairs all the way up.',
      offer: "A favour. One of mine, Admiral, hasn't come home. Last seen on the very top of the Stacks. He won't come to anyone who doesn't bring him down by hand.",
      put: ['avalon', 158, 9, 'pigeons'], found: ["A pigeon with a tiny brass ring on one leg: ADMIRAL. He looks at you as though you're late.", "He walks up your arm and settles on your shoulder, and will not get off."],
      thanks: "Admiral's home. He brought you something, which he has never done for me. It's on your windowsill.", reward: { give: 'heartp' } },
    { id: 'sal', from: 'sal', title: 'THE STUCK VALVE', step: 'Turn the stuck valve in the storm drains.', hint: 'The storm drains, under the city. Middle of the long tunnel.',
      offer: "Job for you. There's a valve in the storm drains stuck open since spring. If it rains before someone shuts it, Elm Block floods. My knees won't do the ladders now.",
      put: ['sewers2', 54, 16, 'lever'], found: ["A valve wheel, rusted solid. You put your whole weight on it.", "It gives. Somewhere far off, a lot of water stops."],
      thanks: "Felt that from here. Elm Block stays dry. Fifty in the post for you, and my thanks, which are worth less but mean more.", reward: { coins: 50 } },
    { id: 'dana', from: 'dana', title: 'THE BOARD\'S MANIFEST', step: 'Take the flight manifest from the check-in desk at Terminal Zero.', hint: 'Terminal Zero, under the city: the CHECK-IN room.',
      offer: "I need proof the Board plans to run. There's a manifest at the check-in desk in Terminal Zero. Five names, one plane. Get it and I can print.",
      put: ['zero', 19, 7, 'papers'], found: ["The manifest for BOARD 1. Five seats, five names, every one of them blacked out with the same marker.", "Under the last seat, in pencil: \"+1 (THE OCCUPANT), IF RIPE.\""],
      thanks: "Got it. Five names, all blacked out, and one in pencil: yours. I'm not printing that part. Sixty dollars for the rest, from the paper's petty cash, which is mine.", reward: { coins: 60 } },
    { id: 'nurse', from: 'nurse', title: 'THE CLINIC\'S BANDAGES', step: 'Bring the box of bandages from the shed clinic in the Remainder.', hint: 'The Remainder, east of the Grid: the shed marked CLINIC.',
      offer: "My Tuesday clinic's run out of bandages. There's a box left in the shed in the Remainder. Bring it out to me? I'll make it worth your while. Well. I'll make it worth your liver's.",
      put: ['sh_clinic', 3, 9, 'boxes'], found: ["A cardboard box of bandages, sterile, unopened, and a note: \"FOR THE ONES WHO COME BACK.\""],
      thanks: "Bandages. Bless you. Here: an energy drink I confiscated from a patient. If you black out, it'll put you back on your feet once.", reward: { give: 'drink' } },
    { id: 'lottie', from: 'lottie', title: 'LOTTIE\'S BROOCH', step: 'Find Lottie\'s brooch on the sand by the lake house.', hint: 'Lake Merrow, on the sand next to the lake house.',
      offer: "Could you help me? My mother's brooch fell off my collar on the sand by the house. I can't go up the beach in daylight. People take pictures.",
      put: ['country', 84, 52, 'papers'], found: ["Half buried in the sand: a little silver brooch shaped like a fish, wrapped in a page of an old newspaper: \"MONSTER SPOTTED!\""],
      thanks: "My brooch! Oh, thank you. Mother would have liked you. She liked everyone who didn't scream. I've sent you a little something, the way the family never did.", reward: { give: 'heartp' } },
    { id: 'bench', from: 'bench', title: 'A NOTE FOR THE NEW STARTER', step: 'Talk to the new starter in the Grid (by the second avenue).', hint: 'The Grid, by the second avenue: a new starter with a lanyard and a mug.',
      offer: "There's a new starter at Permanent Temps. First week. Still bright-eyed. Tell her not to drink the coffee. Tell her from me. Somebody told me, once. Too late, but they told me.",
      thanks: "She poured it in a plant. I watched from the bench. The plant's fine. Better than fine. Here, forty dollars. I don't need money on a bench.", reward: { coins: 40 } },
  ];
  for (const J of D.jobs) {
    const on = { flag: 'job_' + J.id, not: 'job_' + J.id + '_done' };
    if (J.put && D.maps[J.put[0]]) { D.maps[J.put[0]].objs.push(P(J.put[3], J.put[1], J.put[2], { id: 'job_' + J.id, act: 'job_' + J.id, show: on })); D.scripts['job_' + J.id] = [{ say: J.found, do: { set: 'job_' + J.id + '_done' } }]; }
    D.quests.push({ id: 'job_' + J.id, title: J.title, req: { flag: 'job_' + J.id }, side: true, steps: [{ text: J.step, done: { flag: 'job_' + J.id + '_done' }, hint: J.hint }] });
  }
  if (D.scripts.gr_intern) D.scripts.gr_intern.unshift({ if: { flag: 'job_bench', not: 'job_bench_done' }, who: 'A NEW STARTER',
    say: ['A message? For me? From a man on a bench? ...Don\'t drink the coffee.', 'Oh. Oh, I see. I haven\'t, actually. It smelled like a dentist\'s. I\'ll... I\'ll pour it in the plant.'], do: { set: 'job_bench_done' } });
})(typeof window !== 'undefined' ? window : globalThis);
