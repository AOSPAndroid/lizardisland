// ============================================================================
// THE RABBIT HOLE: the story as data. Items, evidence (clues), hypotheses (two
// clues connected on the board), scripts (what people say and what props do),
// quests and the Burrow (the imageboard). Everything is fiction: the city, the
// station, the people. Some leads are real, some are hoaxes, some are jokes.
//
// Script node: { if: cond, once: 'flag', who, say: [lines], do: effect, ui, choices, pick }
//   the first node whose `if` holds (and whose `once` flag is not set yet) runs.
//   A line "@NAME: text" switches the speaker.
// cond:   { flag, not, item, noItem, clue, noClue, hyp, obs (at least), obsBelow, any: [cond] }
// effect: { set, unset, give, take, clue, coins, obs, heal, maxHp, keys, buy, sleep, ending }
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA = root.DATA || {};

  D.items = {
    bat: { name: 'BASEBALL BAT', desc: "Dad's old bat. Tap ATTACK to swing. Keep holding after a swing, then let go: SPIN." },
    flashlight: { name: 'FLASHLIGHT', desc: 'Lights up dark places by itself.' },
    lockpicks: { name: 'HOBBY LOCKPICK KIT', desc: '"For hobby purposes." Opens cheap locks.', buy: "Hobby kit. For hobby purposes. I don't want to know your hobby." },
    foil: { name: 'ALUMINUM FOIL', desc: 'Shiny side in. Tin Tom in Elm Park knows what to do with it.', buy: 'Foil. Five bucks. Shiny side in, apparently.' },
    // `opens`: places an item gets you into that aren't a locked exit (main.js lists them first on the item's card)
    hat: { name: 'TINFOIL HAT', desc: 'Blocks the HUM. You have never looked better.', opens: 'THE HUM TUNNEL UNDER WAVE 9' },
    camera: { name: 'CAMERA', desc: 'CAMERA button: FLASH. Stuns enemies, makes disguises slip and trips light sensors.', opens: 'WAVE 9\'S RED ON AIR DOOR (FLASH ITS SENSOR)' },
    masterkey: { name: 'MASTER KEYCARD', desc: 'Opens the big door downstairs.' },
    drink: { name: 'ENERGY DRINK', desc: 'Saves you once when you black out.', stack: true, buy: 'Energy drink. Tastes like a battery. Probably is one.' },
    key: { name: 'KEY', desc: 'Somebody\'s key, or their keycard. Opens one locked door in this place.' },
    heartc: { name: 'HEART CONTAINER', desc: 'One more heart. You feel sturdier. And more paranoid.' },
  };

  // ------------------------------------------------------------------ evidence
  // kind: photo | doc | tape | statement | symbol | coords | file ; img = a thumbnail render.js draws
  D.clues = {
    van_photo: { kind: 'photo', title: 'VAN, NO PLATES', text: 'A white van outside Maple Court for a week. No plates. The engine runs all night.', img: 'van' },
    ufo_lights: { kind: 'statement', title: 'LIGHTS OVER ELM PARK', text: 'An anon swears green blinking lights over Elm Park took Dana.', img: 'lights' },
    dead_air: { kind: 'doc', title: 'DEAD AIR AT 3:33', text: 'Every night at 3:33 a.m., WAVE 9 cuts to grey static for 33 seconds.', img: 'static' },
    numbers: { kind: 'file', title: 'NUMBERS IN THE STATIC', text: 'Slowed down 800%, the static beeps: 23 · 1 · 22 · 5 · 9', img: 'wave' },
    anchor_still: { kind: 'photo', title: 'REX VARNISH, MID-BLINK', text: 'The WAVE 9 anchor, freeze-framed. Did his eyelids just close... sideways?', img: 'anchor' },
    microwave: { kind: 'statement', title: 'MICROWAVE BEEPS AT 3:33', text: 'An anon\'s microwave beeps at 3:33. (He set the timer.)', img: 'micro' },
    pigeons: { kind: 'statement', title: 'PIGEONS ON THE WIRES', text: 'They all sit on the power lines at once. Charging? Nobody has ever seen a baby pigeon.', img: 'pigeon' },
    wave9_logo: { kind: 'symbol', title: 'WAVE 9 LOGO', text: '"Avalon\'s Eye on the Sky." A wave, and a 9.', img: 'logo' },
    parking_stub: { kind: 'doc', title: 'PARKING STUB', text: 'On the van\'s dashboard: WAVE 9 STAFF LOT — VEHICLE 9.', img: 'stub' },
    halloway: { kind: 'statement', title: "MRS. HALLOWAY'S STATEMENT", text: '"Men in suits climb in and out of that van at three in the morning."', img: 'granny' },
    dana_notes: { kind: 'doc', title: "DANA'S NOTEBOOK", text: '"The dead air isn\'t dead. Service door code = the time it happens. They know I know."', img: 'notes' },
    answering: { kind: 'tape', title: 'ANSWERING MACHINE', text: '"Dana. Stop digging, or you\'ll end up like the weatherman. — R."', img: 'tape' },
    tower_photo: { kind: 'photo', title: 'PHOTO OF THE TOWER', text: 'The WAVE 9 transmitter, circled in red marker. On the back: "3:33".', img: 'tower' },
    ufo_prank: { kind: 'statement', title: "MIA'S CONFESSION", text: '"The UFO is my LED drone. Please don\'t tell my mom."', img: 'drone' },
    mall_flyer: { kind: 'doc', title: 'AVALON GALLERIA FLYER', text: '"COMING SOON: EVERYTHING." Closed since 1999, but the power meter spins like crazy.', img: 'flyer' },
    relay_map: { kind: 'coords', title: 'RELAY COORDINATES', text: "Dana's trace: the 3:33 signal was relayed to WAVE 9 from somewhere under Elm Block.", img: 'map' },
    dana_wall: { kind: 'doc', title: "DANA'S WALL", text: 'Thirty-three windows on Elm Block. Every sleeper wakes at 3:33 and has stopped dreaming. WAVE 9\'s schedule: "3:33. CARRIER (CLASSIFIED). NOT FOR BROADCAST LOGS." The weatherman who said so on air is gone. In red: "IT TELLS US TO FORGET. I HAVE IT ON TAPE."', img: 'notes' },
    dana_memo: { kind: 'tape', title: "DANA'S LAST MEMO", text: '3:31 a.m.: three suits in the hallway, and the officer downstairs holding the street door open for them. "The tape is where I do my laundry. Dryer nine." Then, at 3:33, a calm voice: "You are calm. Nothing is happening. Go back to sleep."', img: 'tape' },
    dana_tape: { kind: 'tape', title: 'THE 3:33 TAPE', text: 'Eleven nights of WAVE 9\'s dead air, slowed 800%. Under the static, a voice, the same every night: "You are calm. Nothing is happening. Forget what you saw today. Go back to sleep." It is Rex Varnish\'s voice. It is not quite Rex Varnish.', img: 'wave' },
    pruitt_book: { kind: 'doc', title: "OFFICER PRUITT'S NOTEBOOK", text: '"ORDERS (VERBAL, WAVE 9 SECURITY, ON BEHALF OF THE CITY): HOLD THE STREET DOOR FOR THE VAN CREW, 3:30 TO 3:40. TAPE THE FLAT AFTER. NO REPORT." Underlined twice: NO REPORT.', img: 'notes' },
  };

  // Connect two clues on the board. false: only a PARANOID mind (obsession >= high) accepts it.
  // debunk: stamps the first clue HOAX.
  D.hyps = {
    h_station: { a: 'van_photo', b: 'parking_stub', title: 'THE VAN BELONGS TO WAVE 9', text: 'Vehicle 9, WAVE 9 staff lot. The TV station is watching Dana\'s building.', do: { set: 'know_station', obs: 4 } },
    h_code: { a: 'dead_air', b: 'dana_notes', title: 'SERVICE DOOR CODE: 0333', text: 'The dead air hits at 3:33. Dana wrote: the code is the time it happens. 0-3-3-3.', do: { set: 'know_code', obs: 4 } },
    h_rex: { a: 'answering', b: 'anchor_still', title: 'R. IS REX VARNISH', text: 'The anchor threatened Dana. And he blinks sideways. You start noticing other people who blink wrong. (REPTILE SENSE)', do: { set: 'reptile_sense', obs: 5 } },
    h_numbers: { a: 'numbers', b: 'wave9_logo', title: 'THE STATIC SPELLS W-A-V-E 9', text: '23·1·22·5 = W·A·V·E. Every night the station signs its own name... to someone.', do: { obs: 4, set: 'know_numbers' } },
    h_suits: { a: 'halloway', b: 'dead_air', title: 'THE SUITS MOVE AT 3:33', text: 'The men in suits climb out of the van during the dead air. Nobody is watching TV then. Nobody but you.', do: { obs: 3 } },
    h_ufo: { a: 'ufo_lights', b: 'ufo_prank', title: 'DEBUNKED: THE PARK UFO', text: "The green lights are Mia's drone. Not everything is a conspiracy. You feel a little calmer.", do: { obs: -15, set: 'debunk_ufo' }, debunk: true },
    h_dana: { a: 'dana_wall', b: 'dana_tape', title: 'AT 3:33, WAVE 9 TELLS THE CITY TO FORGET', text: 'This is what Dana was about to air. Every night, for thirty-three seconds, while the city sleeps, the station broadcasts a voice that tells it to forget the day. Elm Block wakes at 3:33 and does not dream. She had it on tape, so they took her.', do: { set: 'know_signal', obs: 2 } },
    h_door: { a: 'pruitt_book', b: 'dana_memo', title: 'THE POLICE HELD THE DOOR', text: 'Nobody broke into Maple Court. The officer on the door held it open for the van crew at 3:31 and taped the flat afterwards. His orders came from the TV station, on behalf of the city, and there is no report because he was told not to write one.', do: { obs: 1 } },
    h_relay: { a: 'relay_map', b: 'mall_flyer', title: 'THE SIGNAL COMES FROM THE MALL', text: 'The relay points under the Avalon Galleria. A dead mall that still pays its power bill.', do: { set: 'branch_mall', obs: 4 } },
    // only a paranoid mind sees these
    f_vanufo: { a: 'van_photo', b: 'ufo_lights', false: true, title: 'THE VAN IS A UFO', text: 'It hovers. It must. Why else would it have no plates?' },
    f_micro: { a: 'microwave', b: 'dead_air', false: true, title: 'MICROWAVES ARE THE RECEIVERS', text: 'Every kitchen in Avalon is listening at 3:33.' },
    f_pigeon: { a: 'pigeons', b: 'tower_photo', false: true, title: 'THE PIGEONS RECHARGE AT THE TOWER', text: 'That is why it is circled.' },
    f_mia: { a: 'ufo_prank', b: 'wave9_logo', false: true, title: 'MIA WORKS FOR WAVE 9', text: 'Nobody is that good with a drone at fourteen.' },
  };

  // ------------------------------------------------------------------ scripts (props + people)
  const SHOP = [
    { t: 'Energy drink ($5)', do: { buy: 'drink' } },
    { t: 'Hobby lockpick kit ($10)', if: { noItem: 'lockpicks' }, do: { buy: 'lockpicks' } },
    { t: 'Aluminum foil ($5)', if: { noItem: ['foil', 'hat'] }, do: { buy: 'foil' } },
    { t: 'Nothing', say: ["Come back never. I mean soon."] },
  ];
  D.scripts = {
    // --- home
    computer: [{ ui: 'forum' }],
    board: [{ ui: 'board' }],
    bed: [
      { if: { obs: 67 }, say: ["You can't sleep. Someone next door is typing in Morse code.", 'You sleep anyway. Eventually. (Saved. Hearts restored. Obsession calms down.)'], do: { sleep: true } },
      { say: ['The ceiling has a water stain shaped like a pyramid.', 'You sleep. (Saved. Hearts restored. Obsession calms down.)'], do: { sleep: true } },
    ],
    closet: [
      { if: { noItem: 'bat' }, say: ["Your closet. Under a pile of hoodies: Dad's old baseball bat."], do: { give: 'bat' } },
      { say: ['Hoodies. Grey, grey, darker grey, and one that says I WANT TO BELIEVE (IN BREAKFAST).'] },
    ],
    counter: [
      { if: { noItem: 'flashlight' }, say: ['The junk drawer. Batteries, soy sauce packets, and a flashlight that works.'], do: { give: 'flashlight' } },
      { say: ['The junk drawer. Soy sauce packets. Hundreds of them. You are not ready to ask why.'] },
    ],
    fridge: [{ say: ['Cold pizza. Breakfast of investigators. (Hearts restored.)'], do: { heal: 99 } }],
    sink: [{ say: ['A tower of dishes. It has its own weather system now.'] }],
    tv: [
      { if: { flag: 'day', not: 'dana_aired' }, say: ['Morning news. Dana Vox, back on air, looking like she has not slept in nine days. "Last night I promised you a tape. Here it is."', 'Static. Then, slowed down, under it, a calm voice: "You are calm. Nothing is happening. Forget what you—"', '"AND NOW: THE WEATHER." Four seconds. They cut it after four seconds.', 'Four seconds was enough. The Burrow is already on fire. And Rex Varnish has "retired".'], do: { set: 'dana_aired' } },
      { if: { flag: 'day' }, say: ['Morning news. A new anchor. He blinks normally. Too normally?', 'Dana is on at eleven. They have given her the slot nobody watches. Everybody is watching.'] },
      { if: { noClue: 'wave9_logo' }, say: ['A late-night rerun of the WAVE 9 news. The logo spins: a wave, and a 9. "AVALON\'S EYE ON THE SKY."', 'Anchor REX VARNISH smiles. He has smiled exactly like that since 1986.'], do: { clue: 'wave9_logo' } },
      { say: ['Static, then a mattress commercial. The mattress is also watching you.'] },
    ],
    couch: [{ say: ['The couch has a you-shaped dent. It misses you.'] }],
    bookshelf: [{ say: ['"THE MOON IS A HOLOGRAM (VOL. 2)". "THE FLAT EARTH COOKBOOK". "HOW TO TALK TO PIGEONS".', 'All gifts from people who worry about you.'] }],
    nobat: [{ say: ["It's 2 a.m. in New Avalon. You are NOT going out there without your bat.", '(Your closet.)'] }],
    // --- the street
    van: [
      { if: { noClue: 'parking_stub' }, say: ['The white van. No plates. The engine is running, but nobody is inside.', 'On the dashboard, a parking stub: WAVE 9 STAFF LOT — VEHICLE 9.'], do: { clue: 'parking_stub' } },
      { say: ['The van idles. It sounds like it is humming the WAVE 9 jingle.'] },
    ],
    van2: [{ say: ['Another white van. VEHICLE 8. How many vans does one TV station need?'] }],
    laundry: [{ say: ['SUDZ 24H. A sign on the door says CLOSED. The 24 hours were a lie.'] }],
    mall: [
      { if: { noClue: 'mall_flyer' }, say: ['The old Avalon Galleria. Boarded up since 1999.', 'A flyer on the boards: "COMING SOON: EVERYTHING". The power meter by the door spins like crazy.'], do: { clue: 'mall_flyer' } },
      { say: ['The power meter is still spinning. Who pays the electric bill on a dead mall?'] },
    ],
    stationfront: [{ say: ['WAVE 9. Glass doors, locked. A sign: "VISITORS 9-5. REALITY 24/7."'] }],
    cat: [{ say: ['The cat stares at the van. Then at you. Then at the van. It knows.'] }],
    drone: [{ say: ['Green lights blink above the bushes. Somebody nearby is holding a controller.'] }],
    busstop: [{ say: ['"LAST BUS: NEVER." Someone scratched an eye into the timetable.'] }],
    tower: [{ say: ['The WAVE 9 transmitter. Its red light blinks: three... three... three.'] }],
    payphone: [{ say: ['A payphone. It rings once as you look at it. "THE BURROW HOTLINE. STUCK, ANON?"'], ui: 'hint' }],
    intercom: [
      { if: { flag: 'gate_open' }, say: ['The gate is open. The intercom hisses: "...and stay professional."'] },
      { if: { hyp: 'h_station' }, say: ['@INTERCOM: WAVE 9 security. State your business.', '@YOU: Van maintenance. Vehicle 9 has been parked on Elm Block for a week. Somebody called it in.', '@INTERCOM: ...ugh. Fine. Go fix it. Gate\'s open.'], do: { set: 'gate_open' } },
      { say: ['@INTERCOM: WAVE 9 security. State your business.', "@YOU: I'm, uh... a fan?", '@INTERCOM: Get lost, kid.', '(You need a reason to be here. Something about that van?)'] },
    ],
    keypad: [{ if: { flag: 'service_open' }, say: ['The service door is unlocked.'] }, { ui: 'keypad' }],
    servicelocked: [{ say: ['The service door is locked. The keypad next to it blinks: ENTER CODE.'] }],
    nolight: [{ say: ["Dana's window is open, but it's pitch black in there.", "You'll need a light. (The junk drawer in your kitchen.)"] }],
    // --- Dana's apartment
    drawer: [
      { if: { clue: 'dana_notes' }, say: ['The drawer is empty. You have the notebook.'] },
      { if: { item: 'lockpicks' }, ui: 'lockpick', pick: { say: ["Click. Inside: Dana's notebook.", '"The dead air isn\'t dead. Service door code = the time it happens. They know I know."'], do: { clue: 'dana_notes' } } },
      { say: ["Dana's desk. The drawer is locked.", 'A cheap lock. A hobbyist could open it. Kwik Stop sells... hobby kits.'] },
    ],
    machine: [
      { if: { noClue: 'answering' }, say: ['The answering machine blinks: 1 NEW MESSAGE.', '"Dana. Stop digging, or you\'ll end up like the weatherman. You know who this is. — R."'], do: { clue: 'answering' } },
      { say: ['"...like the weatherman. — R." Nobody knows what happened to the weatherman.'] },
    ],
    photo: [
      { if: { noClue: 'tower_photo' }, say: ['A photo of the WAVE 9 transmitter tower, circled in red marker. On the back: "3:33".'], do: { clue: 'tower_photo' } },
      { say: ['The red circle is drawn so hard it tore the paper.'] },
    ],
    danabed: [{ say: ["Unmade. A laptop charger, no laptop. Whoever took Dana took her laptop too."] }],
    boxes: [{ say: ['Moving boxes labelled EVIDENCE, MORE EVIDENCE and MUGS.'] }],
    tapedoor: [{ say: ['Police tape across the front door. Better leave the way you came: the window.'] }],
    // --- the station
    couch2: [{ say: ['A lobby couch. The cushions are still warm. Nobody is here.'] }],
    portrait: [
      { if: { obs: 34 }, say: ['REX VARNISH — 40 YEARS ON AIR.', 'You look closer. The painting blinks. Sideways.'] },
      { say: ['REX VARNISH — 40 YEARS ON AIR. The smile has too many teeth. Probably the painter.'] },
    ],
    cooler: [{ say: ['Energy drinks, glowing faintly. The labels say "NOW WITH MORE"! More what?'] }],
    shelf: [{ say: ['Chips, batteries, aluminum foil. Somebody has arranged the foil into a small pyramid.'] }],
    rack: [{ say: ['Magazines: "IS YOUR TOASTER LISTENING?", "TEN SIGNS YOUR CAT IS A GOVERNMENT CAT".'] }],
    newsdesk: [{ say: ['The teleprompter is still scrolling: "...AND REMEMBER, AVALON: NOTHING IS HAPPENING."'] }],
    panel: [{ say: ['Switches labelled DEAD AIR, LIVE AIR and VERY DEAD AIR.', 'Three light sensors blink on the walls. Flash all three before they go dark to open the stairwell.'] }],
    stairsign: [{ say: ['"B1 — AUTHORISED STAFF ONLY. NO HATS."', 'A low HUM rises from below.'] }],
    monitor: [{ say: ['Rex Varnish looks straight out of the monitor.', '"WE\'LL BE RIGHT BACK."'] }],
    // --- people
    benny: [
      { if: { obs: 67 }, who: 'BENNY', say: ['...why are you looking at me like that? I blink normal. Watch. *blinks*', 'What do you want.'], choices: SHOP },
      { who: 'BENNY', say: ["Welcome to Kwik Stop. Open 24 hours, which is 8 more than I'd like. What can I get you?"], choices: SHOP },
    ],
    pruitt: [
      { if: { flag: 'day' }, who: 'OFFICER PRUITT', say: ['Heard the reporter turned up. Nobody filed a report. Funny. Move along.'] },
      { once: 'met_pruitt', who: 'OFFICER PRUITT', say: ['Crime scene, son. Move along.', '@YOU: Is this about Dana Vox?', "@OFFICER PRUITT: It's about you moving along. Nobody goes in that building. Front door's taped.", '(He keeps glancing at the dark alley next to the building. Way up the back of it, something metal: a fire escape, up to a window. Too dark to climb without a light.)'] },
      { if: { clue: 'dana_memo', noClue: 'pruitt_book' }, say: ['Officer Pruitt, at the taped door, looking up the street for something that is not you. His notebook sticks out of his back pocket.', 'Dana said he held the door for them.'], ui: 'pocket', pick: { hard: 1, title: 'LIFT THE NOTEBOOK',
        say: ['The notebook comes out like a card out of a pack. One page is not crossed out: "ORDERS (VERBAL, WAVE 9 SECURITY, ON BEHALF OF THE CITY): HOLD THE STREET DOOR FOR THE VAN CREW, 3:30 TO 3:40. TAPE THE FLAT AFTER. NO REPORT."', 'You slide it back. He pats the pocket and goes back to watching the street for the van.'], do: { clue: 'pruitt_book' },
        fail: { say: ['He turns round. "Move. Along." He moves the notebook to his front pocket, then, after a while, back again.'] } } },
      { if: { obs: 34 }, who: 'OFFICER PRUITT', say: ["You've got the look. Like the guy who keeps calling about the pigeons. Move along."] },
      { who: 'OFFICER PRUITT', say: ['Move. Along.'] },
    ],
    halloway: [
      { if: { flag: 'day' }, who: 'MRS. HALLOWAY', say: ['The van is gone! And so are the suits. Mittens is so relieved.'] },
      { if: { noClue: 'halloway' }, who: 'MRS. HALLOWAY', say: ['That van. Three in the morning, every night, men in suits climb in and out of it.', "I'd call the police, but the police are standing right there doing nothing."], do: { clue: 'halloway' } },
      { who: 'MRS. HALLOWAY', say: ["Mittens doesn't like the suits either. Mittens has excellent judgement."] },
    ],
    tom: [
      { if: { item: 'foil2', noItem: ['hat', 'foil'] }, who: 'TIN TOM', say: ['ARTISANAL foil? For a HAT? Kid, that is like wearing a tuxedo to bed.', 'Get the cheap stuff from the Kwik Stop for the hat. Keep this one. Once your head is covered, I will make you something special.'] },
      { if: { item: ['hat', 'foil2'], noItem: 'foilsword' }, who: 'TIN TOM', say: ['Is that... ARTISANAL foil? From Third Eye Books? Kid. KID. This stuff holds an edge.', '*crinkle* *fold* *CRINKLE*', 'A sword. Shiny side OUT this time: whatever they throw at you goes right back where it came from.'], do: { take: 'foil2', give: 'foilsword' } },
      { if: { item: 'hat' }, who: 'TIN TOM', say: ['Wear it in the HUM, kid. Trust nobody. Except me. Actually, not me either.', 'Kwik Stop foil is too thin for anything but hats. Bring me the thick stuff from Third Eye Books some day. I have... ideas.'] },
      { if: { item: 'foil' }, who: 'TIN TOM', say: ["Is that... FOIL? Give it here. Shiny side IN. I'm not an animal.", '*crinkle crinkle crinkle*', 'There. Three layers, no gaps. It blocks the HUM. It does NOT block bad decisions.'], do: { take: 'foil', give: 'hat' } },
      { if: { flag: 'know_hat' }, who: 'TIN TOM', say: ['A hat? You want a hat. Bring me foil. Kwik Stop sells it. Five bucks. Highway robbery.'] },
      { who: 'TIN TOM', say: ["Evening. The pigeons are quiet tonight. That means they're downloading.", 'If you ever need protection from a signal, you come see Tom. Bring foil.'], do: { set: 'know_hat' } },
    ],
    mia: [
      { if: { clue: 'ufo_prank' }, who: 'MIA', say: ['If you tell my mom about the drone, I tell her about your face.'] },
      { if: { flag: 'day' }, who: 'MIA', say: ['I flew over WAVE 9 this morning. Every single window had somebody in it. Watching TV.'] },
      { who: 'MIA', say: ["Shh! I'm busy being a UFO.", "@YOU: You're the lights over Elm Park?", "@MIA: Green LEDs, blinking. People on the Burrow think I abducted a reporter. Best thing that ever happened to me.", "Here. Hush money. Don't ruin this."], do: { clue: 'ufo_prank', coins: 5 } },
    ],
    gail: [
      { if: { flag: 'dale_dead' }, who: 'GAIL', say: ['Did you just beat up Big Dale? Good. He eats my yogurts.'] },
      { who: 'GAIL', say: ["Sorry, we're closed. How did you even get in here?", "Studio A is ON AIR. That door only opens for a flash. Don't ask me why. I just answer phones."] },
    ],
    dana: [
      { if: { flag: 'rescued' }, who: 'DANA VOX', say: ['Go home. Sleep. Then follow the signal.'] },
      { if: { clue: 'dana_tape' }, who: 'DANA VOX', say: ['You... you actually came. Who ARE you? Never mind.', 'They did not want me dead. They wanted me quiet. Nine nights in that chair with headphones on, and at 3:33 every night, the voice. YOU ARE CALM. NOTHING IS HAPPENING. I said my own name over it, out loud, so I would not lose it.',
        'You have the tape? Dryer nine? Then they did not win. Tomorrow morning I play it on air. Cold. No music.', 'And listen: Rex is not the voice. He is a relay. The 3:33 signal comes from somewhere under the city, and it is bigger than one station. I traced it before they grabbed me. Coordinates. Take them.', 'Now get us out of here before the commercial break ends.'], do: { set: 'rescued', clue: 'relay_map', ending: true } },
      { who: 'DANA VOX', say: ['You... you actually came. Who ARE you? Never mind.', 'They did not want me dead. They wanted me quiet. Nine nights in that chair with headphones on, and at 3:33 every night, the voice. I said my own name over it so I would not lose it.',
        'My tape. Did you find my tape? Dryer nine, at the SUDZ on Main Street. If the crew gets it first, nobody will ever believe a word of this.', 'And listen: Rex is not the voice. He is a relay. The 3:33 signal comes from somewhere under the city. I traced it before they grabbed me. Coordinates. Take them.', 'Now get us out of here before the commercial break ends.'], do: { set: 'rescued', clue: 'relay_map', ending: true } },
    ],
  };

  // ------------------------------------------------------------------ quests (the journal)
  D.quests = [
    { id: 'missing', title: 'THE MISSING JOURNALIST', steps: [
      { text: 'Check the Burrow on your computer.', done: { flag: 'read_dana' }, hint: 'Your computer is on the desk in your bedroom. Walk up to it and press the action button.' },
      { text: 'Grab your bat and go to Maple Court.', done: { flag: 'met_pruitt' }, hint: 'Your bat is in the bedroom closet. Maple Court is east along Main St: talk to the cop at the door.' },
      { text: "Get into Dana's apartment.", done: { flag: 'in_dana' }, hint: 'The dark alley between Kwik Stop and Maple Court has a fire escape ladder. Bring the flashlight from your kitchen drawer.' },
      { text: 'Find out what Dana was working on.', done: { clue: 'dana_wall' }, hint: 'Her investigation wall, on the back wall of the flat, left of the desk.' },
      { text: 'Find out what happened to her.', done: { clue: 'dana_memo' }, hint: 'Her dictaphone is on the floor by the bed. It was still recording.' },
      { text: "Search the rest of Dana's apartment.", done: { clue: ['dana_notes', 'answering'] }, hint: 'Play the answering machine. The desk drawer is locked: buy a hobby lockpick kit at Kwik Stop ($10).' },
      { text: 'Find out who let them in.', done: { clue: 'pruitt_book' }, hint: 'Officer Pruitt, on the door of Maple Court. His notebook is in his back pocket.' },
      { text: "Get Dana's tape before the van crew does.", done: { clue: 'dana_tape' }, hint: 'SUDZ 24H, the laundromat on Main St, west of the Kwik Stop. Pick the lock (Kwik Stop sells hobby kits). Dryer nine, at the back. The crew is inside.' },
      { text: 'Connect the evidence on your board at home.', done: { hyp: ['h_station', 'h_code', 'h_dana'] }, hint: 'The van photo (Burrow, /lc/) with the parking stub (van dashboard). The 3:33 dead air (Burrow, /cn/) with Dana\'s notebook. Dana\'s wall with her tape.' },
      { text: 'Get into the WAVE 9 station.', done: { flag: 'station_in' }, hint: 'Cross the canal bridge. Talk your way past the gate intercom, then type the code into the service door keypad.' },
      { text: 'Find Dana.', done: { flag: 'rescued' }, hint: 'She is below the station. The tunnel HUMS: bring foil (Kwik Stop) to Tin Tom in Elm Park for a hat.',
        // the station, one room at a time (the tip moves on as you do)
        hints: [
          [{ not: 'news_clear' }, 'The NEWSROOM is north of the loading dock. Beat everyone in it: a KEY drops in the middle of the room.'],
          [{ noItem: 'camera' }, 'The KEY opens the steel door on the west wall of the loading dock: the TAPE ARCHIVE. It is pitch dark, so bring the FLASHLIGHT. The CAMERA is in the big chest at the back.'],
          [{ not: 'onair_open' }, 'The red ON AIR door, on the west wall of the newsroom, has no keyhole. Stand a few steps from the post with a red light beside it and press the CAMERA button.'],
          [{ not: 'dale_dead' }, 'BIG DALE hides behind a riot shield. Flash him with the CAMERA, then hit him while he is dazed. His shades block the next flash for a few seconds: roll away and wait. He drops the MASTER KEYCARD.'],
          [{ not: 'ctrl_open' }, 'The CONTROL ROOM is north of Studio A. Its gate opens when all three posts with a red light are flashed with the CAMERA within 6 seconds: two on the top wall, one on the bottom wall. Stand in the middle and turn to each.'],
          [{ noItem: 'hat' }, 'The stairwell goes down into a tunnel that HUMS. You need a tinfoil hat: buy foil at the Kwik Stop and give it to Tin Tom in Elm Park.'],
          [{ not: 'rex_dead' }, 'Down the stairs, through the HUM tunnel and the generator room. In the antechamber, the MASTER KEYCARD opens the big door. REX VARNISH is behind it: flash him to stun him, and when he hides in the core, break his three relays (flash them, then hit them).'],
          [null, 'Dana is in the holding cell past the transmitter hall, east of where you fought Rex.'],
        ] },
    ] },
    { id: 'signal', title: 'THE SIGNAL', req: { flag: 'rescued' }, steps: [
      { text: "Watch Dana's broadcast.", done: { flag: 'dana_aired' }, hint: 'The TV at home, in the morning.' },
      { text: 'Follow the van crew.', done: { flag: 'crew_followed' }, hint: 'Mrs. Halloway on Main St has spotted one of them. Follow him, not too close: when he looks round, get behind something or stand still out of his sight.' },
      { text: 'Find where the signal comes from.', done: { hyp: 'h_relay' }, hint: "Connect Dana's relay coordinates with the flyer on the boarded-up Avalon Galleria (east end of Main St)." },
    ] },
    { id: 'hat', title: 'A HAT FOR THE HUM', req: { flag: 'know_hat' }, side: true, steps: [
      { text: 'Bring aluminum foil to Tin Tom in Elm Park.', done: { item: 'hat' }, hint: 'Foil is $5 at Kwik Stop. Tom is on the bench by the pond.' },
    ] },
    { id: 'ufo', title: 'LIGHTS OVER ELM PARK', req: { clue: 'ufo_lights' }, side: true, steps: [
      { text: 'Find the source of the lights over Elm Park.', done: { clue: 'ufo_prank' }, hint: 'Somebody in Elm Park is holding a controller.' },
      { text: 'Connect what you found on your board.', done: { hyp: 'h_ufo' }, hint: 'Connect the park lights with what Mia told you.' },
    ] },
  ];

  D.text = {
    hum: 'The HUM. Your teeth buzz. You can\'t think. (Something to block a signal?)',
    dark: 'Too dark to go in there without a light.',
    reptile: 'REPTILE SENSE: you can now spot who blinks sideways.',
    locked: 'Locked. You need a key (or a keycard: somebody here has one).',
    bigLocked: 'A big steel door. The card reader wants a MASTER KEYCARD.',
    noWrong: ["These don't connect.", 'Nope. Red string is expensive.', "You stare at them. Nothing. (Yet?)", "That's a stretch, even for you."],
    paranoidOK: 'IT ALL MAKES SENSE NOW.',
    hey: ['HEY! OW!', "I'M JUST AN INTERN!", 'HR WILL HEAR ABOUT THIS', 'COFFEE?? NO??'],
    disguised: ['Love the hoodie!', 'Coffee?', 'Hi! :)', 'Lost?'],
    revealed: ['HSSSSS', 'SSSSURPRISE', 'HSSS!'],
    rex1: ['GOOD EVENING, AVALON.', "WE'LL BE RIGHT BACK.", 'AND NOW: THE WEATHER.', 'STAY TUNED!'],
    rex2: ['FORTY YEARS ON AIR.', 'HAVE YOU SEEN MY SKIN CARE ROUTINE?', 'HSSSS... AND NOW, SPORTS.'],
    rexBreak: ["WE'LL BE RIGHT BACK.", 'COMMERCIAL BREAK!', 'STAY TUNED!', 'AFTER THESE MESSAGES...'],
    rex3: ['WE INTERRUPT THIS PROGRAM', 'PLEASE STAND BY', 'THE SIGNAL IS ETERNAL'],
    dale: ['NOBODY GETS PAST BIG DALE', 'CLANK!', 'MY BACK...', 'THAT WAS MY GOOD SHIELD'],
    phantom: ['...', 'nobody is there', 'you saw it too, right?'],
  };

  D.ending = [
    'Dana Vox walked out of the WAVE 9 basement at 4:12 a.m.',
    'By the morning news, Rex Varnish had "retired".',
    'Nobody asked who the new anchor was.',
    'Nobody asked why the old one blinked like that.',
    'You did.',
  ];
  D.chapter2 = { title: 'CHAPTER 2: THE DEAD MALL', text: 'The Avalon Galleria. Closed since 1999. Something under it is still broadcasting, and it knows your name.' };

  // ------------------------------------------------------------------ the Burrow (a fictional imageboard)
  // A post with `clue` and `img` can be saved; one with `clue` and no image can be pinned.
  D.forum = {
    site: 'the Burrow',
    boards: [
      { id: 'lc', name: '/lc/', title: 'Local — New Avalon' },
      { id: 'cn', name: '/cn/', title: 'Conspiracy News' },
      { id: 'lz', name: '/lz/', title: 'Lizards & Shapeshifters' },
      { id: 'ufo', name: '/ufo/', title: 'UFOs, Sky & Birds' },
      { id: 'tin', name: '/tin/', title: 'Tinfoil Workshop' },
    ],
    threads: [
      { id: 'dana', board: 'lc', no: 4417202, title: 'DANA VOX IS MISSING', onRead: { set: 'read_dana' },
        op: { text: 'Dana Vox. Investigative reporter, WAVE 9. Lives on Elm Block. Hasn\'t posted in 9 days.\nHer last segment, live at 11: "Tomorrow night I will play you what this station broadcasts at 3:33 in the morning, while you sleep. It is not static. It is a voice. And it is talking to you."\nTomorrow night she wasn\'t there. They ran a weather report instead.\nNobody is talking about this. Am I crazy?', img: 'dana' },
        posts: [
          { text: "you're crazy. she's on vacation" },
          { text: 'she was working on it for months. she put up a call on here for people on Elm Block who wake at 3:33. I answered. so did 32 other people' },
          { text: 'her source was BARRY GALE. the old weatherman. walked off set in march in the middle of the forecast saying "there is something in the 3:33 that is not weather". nobody has seen him since either' },
          { text: 'she lives in Maple Court on Elm Block. a cop has been standing at the front door for a week. nobody goes in or out' },
          { text: '>nobody is talking about this\nwe are literally talking about this' },
          { text: 'this van has been parked outside Maple Court for a week. no plates. engine runs all night. tell me that\'s normal', img: 'van', clue: 'van_photo' },
          { text: 'SHE WAS TAKEN. I saw LIGHTS over Elm Park three nights in a row. Green. Blinking. They spell something. WAKE UP', clue: 'ufo_lights' },
          { text: 'the fire escape in the alley next to Maple Court goes right up to her window. cops taped the front door but the window is open\nnot that i went up there. i didn\'t' },
          { text: 'if you go in, bring picks. Kwik Stop sells "hobby kits" behind the counter. Benny doesn\'t ask questions' },
          { req: { clue: 'dana_notes' }, text: 'OP here. did anyone find anything? I keep hearing a hum at 3:33. not a sound. a FEELING' },
          { req: { hyp: 'h_station' }, text: 'WAVE 9 has an intercom at the lot gate. the night guard folds if you sound official. mention the van' },
          { req: { flag: 'rescued' }, text: "SHE'S BACK. Dana Vox is on air RIGHT NOW. anon, whoever you are... thank you" },
          { req: { flag: 'dana_aired' }, text: 'she PLAYED IT. four seconds before they cut to weather. "you are calm. nothing is happening." I have heard that voice. I have heard it in my SLEEP' },
        ] },
      { id: 'deadair', board: 'cn', no: 4417311, title: 'the 3:33 dead air on WAVE 9',
        op: { text: 'Every night at 3:33 a.m., WAVE 9 cuts to dead air. Exactly 33 seconds. No logo, no "technical difficulties" card. Just grey static.\nI have recorded it eleven nights in a row.', img: 'static', clue: 'dead_air' },
        posts: [
          { text: "it's a test signal, you absolute walnut" },
          { text: 'test signals have a CARD. this has nothing. nothing is never nothing' },
          { text: 'slowed the static down 800%. there are beeps in it. numbers: 23 1 22 5 9', img: 'wave', clue: 'numbers' },
          { text: 'my microwave also beeps at 3:33. coincidence?\n(it is because I set the timer)', clue: 'microwave' },
          { text: 'numbers stations have been around forever. usually it is spies. sometimes it is a guy named Doug' },
          { req: { hyp: 'h_numbers' }, text: "W. A. V. E. 9. it's spelling ITS OWN NAME. why would a station need to tell somebody who it is" },
        ] },
      { id: 'blink', board: 'lz', no: 4417390, title: 'WAVE 9 anchor blinks sideways (PROOF)',
        op: { text: 'Rex Varnish. Freeze-frame at 0.25x during the weather. Look at the eyes. LOOK AT THEM.', img: 'anchor', clue: 'anchor_still' },
        posts: [
          { text: "that's compression artifacts" },
          { text: 'Rex Varnish has been on air for forty years and has not aged one (1) day' },
          { text: 'my grandma had a crush on Rex Varnish. in 1986. he looked exactly the same' },
          { text: 'they say if you hit one with a camera flash, the disguise slips. try it on your landlord' },
          { text: "lizard people aren't real. source: am lizard\njk\nunless?" },
        ] },
      { id: 'hat', board: 'tin', no: 4416987, title: 'TINFOIL HAT GUIDE (that actually works)', onRead: { set: 'know_hat' },
        op: { text: 'Step 1: foil. SHINY SIDE IN.\nStep 2: three layers, no gaps.\nStep 3: do not let anyone see you make it.\nOr just bring foil to Tin Tom in Elm Park. He has been making them since before it was cool.' },
        posts: [
          { text: 'does it work on the hum' },
          { text: 'it ONLY works on the hum' },
          { text: 'shiny side OUT you fool, you are reflecting it back INTO your brain' },
          { text: 'Kwik Stop has foil. $5. inflation is also a conspiracy' },
        ] },
      { id: 'pigeons', board: 'ufo', no: 4417015, title: 'Pigeons are charging on power lines. Explain THAT.',
        op: { text: 'Ever notice they all sit on the wires at the same time? Charging.\nEver seen a baby pigeon? Me neither.', img: 'pigeon', clue: 'pigeons' },
        posts: [
          { text: 'baby pigeons exist, they are just ugly so they stay home' },
          { text: 'this is why I wear a hat' },
          { text: 'my uncle says the moon is a projector. unrelated but thought you should know' },
          { req: { flag: 'debunk_ufo' }, text: 'the Elm Park lights were a DRONE?? I have been staring at that sky for nothing' },
        ] },
      { id: 'flat', board: 'cn', no: 4416850, title: 'if the earth is flat why hasn\'t my cat pushed everything off it',
        op: { text: 'genuine question. she pushes EVERYTHING off of EVERYTHING' },
        posts: [
          { text: 'the ice wall. obviously. the cat respects the ice wall' },
          { text: 'this is the most scientific thread on this board' },
          { text: 'my cat stares at the corner of the room for hours. that is where the wall is' },
        ] },
      { id: 'vanufo', board: 'ufo', no: 4417488, req: { hyp: 'f_vanufo' }, title: 'the WAVE 9 van is a UFO (hear me out)',
        op: { text: 'no plates. engine always on. lights over the park. it HOVERS. I did not see it hover but it HOVERS', you: true },
        posts: [
          { text: 'anon is it 4 am where you are' },
          { text: 'touch grass. not the grass in Elm Park, that grass is compromised' },
          { text: 'sleep, anon. we will still be here' },
        ] },
      { id: 'back', board: 'lc', no: 4417555, req: { flag: 'rescued' }, title: 'DANA VOX IS BACK ON AIR',
        op: { text: 'Back on air this morning. She said one thing at the end of the segment:\n"The signal didn\'t start at WAVE 9. Follow it."\nThen they cut to weather again.' },
        posts: [
          { text: 'the old Avalon Galleria has been "closed" since 1999. the power is still on. who is paying the bill' },
          { text: 'I used to work security at the Galleria. the escalators went DOWN further than the building' },
          { text: 'whoever got her out: the rabbit hole goes deeper. it always does' },
        ] },
    ],
  };
})(typeof window !== 'undefined' ? window : globalThis);
