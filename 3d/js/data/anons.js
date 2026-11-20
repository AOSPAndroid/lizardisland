// ============================================================================
// THE RABBIT HOLE: ANON SAYS. The conspiracies an imageboard is made of, threaded through the whole story on the Burrow,
// in the board's own voice (greentext, "take your meds", the first three replies inside a minute). In this city every
// one of them is true, and each has a small mission that proves it and a theory that ties it to the main story.
//   from the first night   DO NOT REMOVE THIS TAG (fourteen mattress shops, no customers: the 3:33 comes up through the
//                          pillow), HAT MAN GENERAL (the man at the end of the bed is real, and he is counting),
//                          "be me, night cleaner at wave 9" (a greentext)
//   after the rescue       GANGSTALKING GENERAL, NEXT THURSDAY (a time traveller, one week ahead, has left you a note in
//                          your own handwriting), HE BOUGHT? (the twins outside the Exchange), HAPPENING GENERAL,
//                          DEAD BURROW THEORY, "there are only two years in this city"
//   in the Grid            NPC THEORY (ask a commuter the same question three times)
//   the city rung          HOW TO SPOT A GLOWIE (they glow: photograph the florist's van with a flash)
//   after the reveal       THE FLOOR WITH NO NUMBER (climb into dryer five at SUDZ: endless yellow rooms where the Office
//                          of Continuity keeps everything it has edited out of the city, and a mall cop from 1999)
//   Most threads grow replies as the story climbs the ladder (blueline.js), so the board keeps reacting to what you do.
// A new board, /gl/ (glitches, shadows and 3:33). Loaded after doubles.js. Everything here is invented: the Burrow is not
// a real site, and nobody on it is a real person. No theory here is about a real people, faith or nation.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, A = D.maps.avalon, HOME = D.maps.home, SUDZ = D.maps.sudz, GRID = D.maps.district, REV = 'rept_revealed';
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x, y, dir });
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const read = (id, style, title, pages) => { D.reads[id] = { style, title, pages: [].concat(pages) }; };
  const who = (name, ch) => { (D.portraits = D.portraits || {})[name] = ch; return name; };
  const SIDE = (id, title, req, steps) => D.quests.push({ id, title, side: true, req, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const thread = t => D.forum.threads.push(t);
  D.forum.boards.push({ id: 'gl', name: '/gl/', title: 'Glitches, Shadows & 3:33' });

  Object.assign(D.clues, {
    an_mattress: { kind: 'photo', title: 'THE PILLOW RELAY', text: 'Under the DO NOT REMOVE tag on your own mattress: a flat grey wire running to the pillow end. "HUM-1983. PILLOW RELAY. DO NOT WASH." Every mattress in the city has the same tag. Mattress Kingdom has fourteen shops and no customers.', img: 'notes' },
    an_hat: { kind: 'statement', title: 'THE NIGHT COUNT', text: 'The Hat Man is not a dream. He has a lanyard: "OFFICE OF CONTINUITY. NIGHT COUNT." He stands at the ends of beds and under dead streetlamps, writing down who is awake at 3:33, and how many nights running.', img: 'notes' },
    an_thursday: { kind: 'doc', title: 'A NOTE FROM NEXT THURSDAY', text: 'Taped under the bus stop seat, in your own handwriting, dated next Thursday: "IT IS STILL THURSDAY. IT HAS BEEN THURSDAY AT THE HARBOUR SINCE 1999. THE 3:33 IS WHERE THEY PUT THE DAY BACK. DO NOT TRUST THE HELPFUL ONE. BUY A PEN."', img: 'notes' },
    an_loop: { kind: 'statement', title: 'FOUR SENTENCES', text: 'A commuter in the Grid, asked what day it is three times: the same four sentences, the same pause, eleven seconds each time to the second. Asked his name, somebody looked out of his face for a moment, and went back in.', img: 'notes' },
    an_glow: { kind: 'photo', title: 'THREE GREEN OUTLINES', text: 'Three frames of the florist\'s van, flash on. Every man in the back window has a thin green outline round the head and shoulders, the colour of a watch dial. The colour of the GLOW they sell on the Flats.', img: 'van' },
    an_between: { kind: 'doc', title: 'REMOVED ITEMS', text: '"OFFICE OF CONTINUITY. REMOVED ITEMS. STORE; DO NOT DESTROY. DESTROYING IS A RECORD." A food court, 1999. Thirty-nine houses. A statue\'s left hand. A brass letter C. A minute, 11:58, nightly. Ward 6. And, in pencil: "1 SECURITY OFFICER (IN ERROR). STILL ON ROUNDS."', img: 'stub' },
  });
  Object.assign(D.hyps, {
    h_an_mattress: { a: 'an_mattress', b: 'dead_air', title: 'THE 3:33 COMES UP THROUGH THE MATTRESS', text: 'Nobody is watching television at 3:33. They do not need to be. The broadcast goes out on WAVE 9, and the wire under the tag plays it into the pillow. Fourteen mattress shops and no customers: they are not selling. They are installing.', do: { obs: 3 } },
    x_an_hat: { a: 'an_hat', b: 'dana_wall', title: 'THE HAT MAN COUNTS WHO WAKES', text: 'Thirty-three windows on Dana\'s wall, every one a sleeper who wakes at 3:33. A man in a hat writes them down each night. Wake often enough and you are on a list. Dana found the list by finding the people on it. That is how close she was.', do: { obs: 3 } },
    x_an_thursday: { a: 'an_thursday', b: 'dana_tape', title: 'THE 3:33 IS WHERE THE DAY IS PUT BACK', text: '"Forget what you saw today," says the voice, every night. At the harbour they do not only forget it: it is the same Thursday it was in 1999. The 3:33 is not just a broadcast. It is a reset. And somebody a week ahead of you has been leaving you notes about it.', do: { obs: 3 } },
    x_an_npc: { a: 'an_loop', b: 'severance_slip', title: 'NOBODY IS DRIVING, AND THAT IS THE JOB', text: 'The Grid does not hire people to think. The coffee keeps them out of their own heads for eleven years at a time, four sentences on a loop. A worker who comes back in is released for it: "REASON: WOKE". The anons call them NPCs. The company calls them retained.', do: { obs: 3 } },
    x_an_glow: { a: 'an_glow', b: 'bait_console', title: 'THE GLOWIES GLOW', text: 'The Agency doses its own field men with GLOW, so its cameras can pick them out in the dark and never mistake one for a target. What they sweat out goes down the drains to the Flats. The board\'s word for a planted poster was the literal truth all along.', do: { obs: 3 } },
    x_an_between: { a: 'an_between', b: 'edit_log', title: 'WHAT THEY EDIT OUT, THEY KEEP', text: 'The Office of Continuity does not destroy what it removes from the city: destroying is a record. It stores it, on a floor with no number that goes on for ever. A food court, a street, a minute, a man. The way in is wherever an edit was careless. One of them is a tumble dryer.', do: { obs: 4 } },
    x_an_dead: { a: 'bait_console', b: 'rem_letters', title: 'MOST OF THE BURROW WAS NEVER PEOPLE', text: 'Forty of the most helpful accounts are one Agency desk. Most of the rest are MERIT, the staffing model, posting to keep the board busy, so that the real ones stay and keep talking where they can be read. There are perhaps nine people on the Burrow. You have been arguing with four of them.', do: { obs: 3 } },
  });

  // =================================================================== from the first night
  // ---- DO NOT REMOVE THIS TAG
  thread({ id: 'an_mattress', board: 'cn', no: 4417801, onRead: { set: 'an_mattress_read' }, title: 'why are there FOURTEEN mattress shops on one street (mattress kingdom general)',
    op: { text: 'harbor ave. count them. FOURTEEN "MATTRESS KINGDOM"s in six blocks. i have never seen a customer in one. i have never seen anybody carry a mattress out.\nwho is buying fourteen shops worth of mattresses. nobody. so what do the shops DO' },
    posts: [{ text: 'money laundering. next' }, { text: '>money laundering\nfor WHAT money. they have no customers. you launder money you HAVE' },
      { text: 'every mattress in this city has the same tag. DO NOT REMOVE UNDER PENALTY OF LAW. who goes to prison for a TAG. what is under the tag' }, { text: 'i removed mine once. felt watched for a week. sewed it back on' },
      { text: 'anon just cut the tag off your own and look. report back. if you stop posting we will know' },
      { req: { hyp: 'h_an_mattress' }, text: 'tag anon reporting: there is a WIRE. part number HUM-1983. it runs to the pillow end. the 3:33 does not need your tv on. it never did' },
      { req: { hyp: 'h_an_mattress' }, text: 'slept on the floor for two nights. best sleep of my life. i DREAMED. i had forgotten that was a thing you could do' }] });
  HOME.objs.push(P('spot', 3.2, 1.6, { id: 'bedtag', act: 'bedtag', label: 'CHECK THE TAG' }));
  D.scripts.bedtag = [
    { if: { clue: 'an_mattress' }, say: ['Your mattress, with the tag off and the wire pulled out of the pillow end. It is only a mattress now. You are almost sorry for it.'] },
    { if: { flag: 'an_mattress_read' }, say: ['The tag on your mattress. "DO NOT REMOVE UNDER PENALTY OF LAW." You have never once wondered which law.'], choices: [
      { t: 'REMOVE THE TAG', say: ['It comes off like a plaster. Under it, stitched into the ticking, a flat grey wire running up to the pillow end.', 'A part number on the wire: "HUM-1983. PILLOW RELAY. DO NOT WASH."', 'You have slept on this for six years. The television was never the point. The television is for when you are awake.'], do: { clue: 'an_mattress', obs: 2 } },
      { t: 'LEAVE IT', say: ['You leave it. It is, after all, the law.'] }] },
    { say: ['Your mattress. There is a tag on it. "DO NOT REMOVE UNDER PENALTY OF LAW."'] },
  ];
  SIDE('mattress', 'DO NOT REMOVE THIS TAG', { flag: 'an_mattress_read' }, [
    ['Check the tag on your own mattress.', { clue: 'an_mattress' }, 'Your bed, at home. Remove the tag.'],
    ['Pin it on your board: THE 3:33 COMES UP THROUGH THE MATTRESS.', { hyp: 'h_an_mattress' }, 'Your evidence board: the pillow relay and the 3:33 dead air (the Burrow, /cn/).'],
  ]);
  // ---- HAT MAN GENERAL
  thread({ id: 'an_hat', board: 'gl', no: 4417802, onRead: { set: 'an_hat_read' }, title: 'hat man general: he was at the end of my bed again',
    op: { text: 'elm block. 3:33. i wake up, can\'t move, and there is a tall man in a wide hat at the end of the bed. he is not looking at me. he is WRITING.\nthen i am asleep again. in the morning nothing has been moved.\nsame thing eleven nights running. tell me i am not the only one' },
    posts: [{ text: 'sleep paralysis. everybody sees the hat man. it is a brain thing' }, { text: '>everybody sees the same man in the same hat\n>it is a brain thing\nwhy would everybody\'s brain pick the same hat' }, { text: 'mine has a notebook too. i thought that was just me' },
      { text: 'saw him AWAKE once. main st, south side, under the lamp that never works. about 3. he looked up and wrote something down' }, { text: 'do NOT talk to him' },
      { req: { clue: 'an_hat' }, text: 'anon who talked to him here. he is not a ghost. he has a lanyard. it says NIGHT COUNT' },
      { req: { hyp: 'x_an_hat' }, text: 'he counts who wakes up at 3:33. that is the whole job. wake up enough nights in a row and you go on a list. guess whose wall had thirty-three of us on it' }] });
  const HAT = who('THE HAT MAN', 'detective');
  A.objs.push(N('an_hatman', 'detective', 31.6, 14.4, { face: 'up' }));
  D.scripts.an_hatman = [
    { if: { clue: 'an_hat' }, who: HAT, say: ['(He writes. He does not look up again. You have been counted. There is nothing more to say.)'] },
    { say: ['A tall man in a wide hat, under the streetlamp that never works. He is writing in a notebook, in the dark, without any trouble at all.', 'He looks up. He looks at you for exactly as long as it takes to write one line. On his lanyard: "OFFICE OF CONTINUITY. NIGHT COUNT."', '@THE HAT MAN: Awake. Elm Block, flat two. That makes nine nights. ...Go back to bed. It is only a count. Nobody ever minds a count.'], do: { clue: 'an_hat', obs: 3 } },
  ];
  SIDE('hatman', 'HAT MAN GENERAL', { flag: 'an_hat_read' }, [
    ['Find the man in the hat.', { clue: 'an_hat' }, 'Main St, the south pavement, under the streetlamp that never works.'],
    ['Pin it on your board: THE HAT MAN COUNTS WHO WAKES.', { hyp: 'x_an_hat' }, 'Your evidence board: the night count and Dana\'s wall (in her flat).'],
  ]);
  // ---- a greentext
  thread({ id: 'an_cleaner', board: 'cn', no: 4417803, title: 'be me, night cleaner at wave 9',
    op: { text: '>be me\n>night cleaner at wave 9, eleven years\n>3:32, doing the newsroom bins\n>3:33, every single person in the building stands up\n>not together. not like a drill. like each of them just remembered something\n>they face the transmitter wall\n>33 seconds\n>they sit down\n>nobody mentions it. ever\n>asked gail on reception once. she said "asked what?"\n>i wear earplugs now. i do not stand up. i think that is why they are moving me to days' },
    posts: [{ text: 'fake, and also i believe every word' }, { text: '>moving me to days\nanon they are not moving you to days' }, { text: 'my cousin interned there. came home saying "nothing is happening" in his sleep' },
      { text: 'this is why the staff there fight like that. they are not guards. they are just people who got pointed at you' }, { req: { flag: 'rescued' }, text: 'OP has not posted since. somebody check the newsroom bins' }] });

  // =================================================================== after the rescue
  thread({ id: 'an_stalk', board: 'gl', no: 4417804, req: { flag: 'rescued' }, title: 'gangstalking general /gsg/: it is not paranoia if they park outside',
    op: { text: 'white van outside for a week. same two suits at the bus stop every morning. the old lady across the road writes down when i put my light on.\npeople keep telling me to take my meds. i took them. the van is still there' },
    posts: [{ text: 'take your meds' }, { text: '>take your meds\nhe took them. the van is still there. read the post' }, { text: 'the suits are real and the van is real. the old lady is just an old lady though. leave her out of it' },
      { req: { flag: 'bl_wanted' }, text: 'they made a police SKETCH of the dana anon. an actual sketch. at bus stops. this general is now the news' },
      { req: { clue: 'bait_mittens' }, text: '>the old lady is just an old lady\ni have some bad news about the old lady' },
      { req: { hyp: 'h_dana_sleep' }, text: 'worst case is not the van. worst case is the person on your own couch, at 3:33, and she does not even know' }] });
  // ---- NEXT THURSDAY
  thread({ id: 'an_tt', board: 'gl', no: 4417805, req: { flag: 'dana_aired' }, onRead: { set: 'an_tt_read' }, title: 'i am from next thursday. ask me anything',
    op: { text: 'not the future future. just next thursday. it is always next thursday where i am.\nproof: the reporter\'s tape gets cut after four seconds. (you already saw that. i know. i am not very far ahead.)\nmore proof: i left something for the anon who got her out. bus stop on main st, south side. under the seat. it is in your handwriting, because you write it' },
    posts: [{ text: 'what are the lottery numbers' }, { text: '>lottery numbers\nit is the same thursday. the lottery is on saturday. i have never seen a saturday' }, { text: 'if it is always thursday for you how do you know it is NEXT thursday' },
      { text: '>how do you know\nthe milk. the date on the milk goes up. nothing else does' },
      { req: { clue: 'an_thursday' }, text: 'the note under the bus stop seat was real. in MY handwriting. dated next thursday. i have not written it yet. i am scared to buy a pen' },
      { req: { flag: 'rem_swept' }, text: 'thursday anon said "they collect from under the road on a night with no moon". i thought it was nonsense. the camp under the flyover got swept last night' },
      { req: { flag: 'know_puppets' }, text: '"do not trust the helpful one". he TOLD us. a week early. nobody listens to a man who has never seen a saturday' }] });
  A.objs.push(P('spot', 47.4, 15.2, { id: 'an_capsule', act: 'an_capsule', label: 'LOOK UNDER THE SEAT' }));
  D.scripts.an_capsule = [
    { if: { clue: 'an_thursday' }, say: ['Under the bus stop seat: a strip of tape where the note was. The timetable above it still says LAST BUS: NEVER.'] },
    { if: { flag: 'an_tt_read' }, say: ['Under the seat of the bus stop, taped flat: a folded page from a notebook. Your notebook. Your handwriting, a little worse than usual, as if you wrote it in a hurry.', '"IT IS STILL THURSDAY. IT HAS BEEN THURSDAY AT THE HARBOUR SINCE 1999. THE 3:33 IS WHERE THEY PUT THE DAY BACK. DO NOT TRUST THE HELPFUL ONE. BUY A PEN."', 'It is dated next Thursday. You do not own that pen yet.'], do: { clue: 'an_thursday', obs: 3 } },
    { say: ['A bus stop seat. Somebody has scratched an eye into it, and under the eye, one word: THURSDAY.'] },
  ];
  SIDE('thursday', 'NEXT THURSDAY', { flag: 'an_tt_read' }, [
    ['Look under the seat of the bus stop.', { clue: 'an_thursday' }, 'Main St, the south side, across from Maple Court.'],
    ['Pin it on your board: THE 3:33 IS WHERE THE DAY IS PUT BACK.', { hyp: 'x_an_thursday' }, 'Your evidence board: the note and Dana\'s 3:33 tape.'],
  ]);
  // ---- HE BOUGHT?
  thread({ id: 'an_twins', board: 'lc', no: 4417806, req: { flag: 'rescued' }, onRead: { set: 'an_twins_read' }, title: 'every time i buy something two guys outside the exchange get a phone call',
    op: { text: 'i am not joking. i bought ONE share of nutrimax on my phone. two men in identical coats outside the exchange. one phone rings.\n"he bought?"\n"...dump it."\nnutrimax down 4% before i got to the corner. so i sold. phone rings again. "he sold? pump it."\ni have tested this nine times. i am down $340. i cannot stop' },
    posts: [{ text: 'this is the most believable thing on this board' }, { text: 'buy a sandwich in front of them. see what happens to bread' }, { text: '>he bought?\n>dump it\nthey do this to all of us. they just let you hear it' },
      { req: { flag: 'an_twins_done' }, text: 'an anon walked past them holding an energy drink from the kwik stop and the price of energy drinks fell. the twins gave him five dollars "for the liquidity". this city is not real' }] });
  who('THE TWIN ON THE LEFT', 'gent'); who('THE TWIN ON THE RIGHT', 'gent');
  A.objs.push(N('an_twin1', 'gent', 355.6, 45.4, { face: 'right' }), N('an_twin2', 'gent', 357, 45.4, { face: 'left', dlg: 'an_twin1' }));
  D.scripts.an_twin1 = [
    { if: { flag: 'an_twins_done' }, say: ['@THE TWIN ON THE LEFT: He is back.', '@THE TWIN ON THE RIGHT: Is he buying?', '@THE TWIN ON THE LEFT: He is only looking.', '@THE TWIN ON THE RIGHT: ...Dump it anyway.'] },
    { if: { item: 'drink' }, say: ['(Two men in identical grey coats, one phone between them. It rings as you walk up.)', '@THE TWIN ON THE LEFT: He bought?', '@THE TWIN ON THE RIGHT: An energy drink. Kwik Stop. One.', '@THE TWIN ON THE LEFT: ...Dump it.',
      '(Somewhere inside the Exchange a bell rings and a number goes red. The twin on the right hands you five dollars.)', '@THE TWIN ON THE RIGHT: For the liquidity. Please do not buy anything else today. We have had a long week.'], do: { set: 'an_twins_done', coins: 5 } },
    { say: ['(Two men in identical grey coats outside the Exchange, one phone between them, both watching you very carefully.)', '@THE TWIN ON THE LEFT: He has not bought anything.', '@THE TWIN ON THE RIGHT: Then we wait.', '(They wait. They are extremely good at it. Perhaps if you were carrying something you had bought: a drink from the Kwik Stop, say.)'] },
  ];
  SIDE('twins', 'HE BOUGHT?', { flag: 'an_twins_read' }, [
    ['Buy an energy drink at the Kwik Stop.', { item: 'drink' }, 'Kwik Stop, Main St. Five dollars.'],
    ['Carry it past the two men outside the Exchange.', { flag: 'an_twins_done' }, 'The Exchange, at the far east end of the city.'],
  ]);
  // ---- generals that keep up with the story
  thread({ id: 'an_hap', board: 'lc', no: 4417807, req: { flag: 'rescued' }, title: '/hap/ happening general: it is happening (probably) (edition #4,417)',
    op: { text: 'previous thread hit the limit. status:\n- the reporter is back\n- the anchor "retired"\n- nothing is happening, says the tv, which is how you know\npost happenings. no "two more weeks" posting' },
    posts: [{ text: 'two more weeks' }, { text: 'banned' },
      { req: { flag: 'bl_wanted' }, text: 'HAPPENING: police sketch of the dana anon at every bus stop' }, { req: { flag: 'rollcall_boss' }, text: 'HAPPENING: no roll call at the central precinct tonight. the cops just... went home' },
      { req: { flag: REV }, text: 'HAPPENING: i cannot type what somebody says they saw on the chiefs\' floor. the word begins with L' }, { req: { flag: 'rung_agency' }, text: 'HAPPENING: the governor "owes somebody". source: a man who was in the gallery' },
      { req: { flag: 'rung_family' }, text: 'HAPPENING: warehouse 9. suits. HUMAN suits. it is not a metaphor' }, { req: { flag: 'tower_boss' }, text: 'HAPPENING: the hum is off. it is so quiet. i can hear my neighbours being frightened' }] });
  thread({ id: 'an_1583', board: 'cn', no: 4417808, req: { flag: 'rescued' }, title: 'there are only two years in this city: 1583 and 1983',
    op: { text: 'go and look. every cornerstone, every plaque, every "est." on a shopfront. 1583 or 1983. the lodge: 1583. the cable company: 1983. the survey pegs in the sewers: 1583. my own birth certificate: "reissued 1983".\nwhat happened in between. four hundred years, and not one datestone' },
    posts: [{ text: 'the pyramid in the woods has a 1931 tag' }, { text: '>1931\none tag. on one box. somebody slipped' }, { text: 'hallam "old town" is 800 years old. allegedly. has anyone ever seen them repair it' },
      { req: { flag: 'rung_family' }, text: 'the coldbloods "married into every department since 1583". so they arrive in 1583. they switch something on in 1983. and the four hundred years in between is just them getting ready?' },
      { req: { flag: 'rung_top' }, text: '"it came in 1583 in the hold of a ship, owing." that is from somebody who went all the way down. i do not know what to do with that sentence' }] });
  thread({ id: 'an_dead', board: 'cn', no: 4417809, req: { flag: 'rescued' }, title: 'dead burrow theory: there are nine real people on this board and i am four of them',
    op: { text: 'think about it. same jokes. same replies. "take your meds". "we are literally talking about this". every thread, first three replies, inside one minute.\ni think this board died years ago. i think most of what is left is something keeping the lights on so the rest of us do not leave.\nif you are real, reply with something a machine would not say' },
    posts: [{ text: 'something a machine would not say' }, { text: '>reply with something a machine would not say\nmy knee hurts when it rains and i miss my dad' }, { text: 'take your meds' }, { text: '>take your meds\nfirst three replies, inside one minute. he called it' },
      { req: { hyp: 'h_bait_puppets' }, text: 'forty accounts. one desk. OP was right about four of the nine' },
      { req: { hyp: 'x_an_dead' }, text: 'and the ones that are not the desk are a staffing model posting to keep the numbers up. i asked one what its knee did when it rained. it said "your role has been reconciled"' }] });
  const FEN = 'FEN MARLOWE, EX-ENGINEER';
  D.scripts.rem_fen.unshift({ if: { flag: 'know_puppets', not: 'an_dead_fen' }, who: FEN, say: ['Forty accounts from one desk? Hand-typed? That is almost sweet.', 'MERIT writes posts. I know because I wrote the part that does it: "COMMUNITY ENGAGEMENT". It was meant to answer job-seekers. Then somebody noticed it could keep a forum busy. A busy forum is one people stay on, and a forum people stay on is one you can read.',
    'Rule of thumb: if a reply arrives inside a minute and says nothing, it is one of mine. I am sorry. I taught it "take your meds". It tested very well.'], do: { set: 'an_dead_fen' } });
  SIDE('deadnet', 'DEAD BURROW THEORY', { flag: 'know_puppets' }, [
    ['Ask the engineer who built MERIT what else it writes.', { flag: 'an_dead_fen' }, 'Fen, at the south end of the Row, under the flyover.'],
    ['Pin it on your board: MOST OF THE BURROW WAS NEVER PEOPLE.', { hyp: 'x_an_dead' }, 'Your evidence board: the posting desk and the letters with the same sentence (Fen has those too).'],
  ]);

  // =================================================================== in the Grid: NPC THEORY
  thread({ id: 'an_npc', board: 'gl', no: 4417810, req: { flag: 'district_in' }, onRead: { set: 'an_npc_read' }, title: 'the people in the grid are NPCs. i can prove it. ask one a question twice',
    op: { text: 'i do not mean it as an insult. i mean literally. go to the grid at 8:14. pick a commuter. ask them what day it is. then ask again.\nsame words. same pause. same little laugh. they have four sentences and they go round.\nthey are not rude. there is just nobody driving' },
    posts: [{ text: 'this board will call anybody an npc' }, { text: 'no he is right. my sister started at permanent temps in the spring. she has four sentences now. one of them is about the coffee' }, { text: '>there is nobody driving\nthen who drives when one of them wakes up' },
      { text: '>who drives when one wakes up\nthey get "let go". one street east. look up the remainder' },
      { req: { hyp: 'x_an_npc' }, text: 'so it is a job description. you are hired to not be in. the coffee keeps you out. and if you come back in during work hours, that is gross misconduct' }] });
  const LOOP = who('A COMMUTER (8:14)', 'suit'), LINE = 'Is it Thursday? It feels like a Thursday! Ha. Well. Back to it. Coffee first. Ha.';
  GRID.objs.push(N('an_looper', 'suit', 41, 34.2));
  D.scripts.an_looper = [
    { if: { clue: 'an_loop' }, who: LOOP, say: [LINE] },
    { if: { flag: 'an_loop2' }, who: LOOP, say: [LINE, '(The same words. The same pause before "Ha". The same glance at a watch he is not wearing. Three times. You timed it: eleven seconds, each time, to the second.)', '(You ask him his name. He opens his mouth, and for a moment there is somebody in there, looking for it. Then: "Is it Thursday?")'], do: { clue: 'an_loop', obs: 2 } },
    { if: { flag: 'an_loop1' }, who: LOOP, say: [LINE, '(Word for word. Ask him again.)'], do: { set: 'an_loop2' } },
    { who: LOOP, say: [LINE, '(You only asked him what day it is. Ask him again.)'], do: { set: 'an_loop1' } },
  ];
  SIDE('npcs', 'NPC THEORY', { flag: 'an_npc_read' }, [
    ['Ask a commuter in the Grid the same question three times.', { clue: 'an_loop' }, 'The Grid: a man standing on the pavement just south of the second street, east of the second avenue.'],
    ['Pin it on your board: NOBODY IS DRIVING, AND THAT IS THE JOB.', { hyp: 'x_an_npc' }, 'Your evidence board: the four sentences and the notice of release (Dell\'s shed, in the Remainder).'],
  ]);

  // =================================================================== the city rung: HOW TO SPOT A GLOWIE
  thread({ id: 'an_glow', board: 'cn', no: 4417811, req: { flag: [REV, 'rung_city'] }, onRead: { set: 'an_glow_read' }, title: 'how to spot a glowie (they glow. no, literally)',
    op: { text: 'everybody says "glowie" like it is a joke. the men in the grey raincoats. the florist van that has never sold a flower.\nit is not a joke. take a photo of one with a flash, at night. then look at the photo, not at him.\ni am not going to say what you will see. i want somebody else to say it first, so i know i am not ill' },
    posts: [{ text: 'meds' }, { text: 'i did it. florist van, main st, 2am, flash on. three men in the back window and every one of them has an OUTLINE. green. like a watch dial' }, { text: '>green\n>like a watch dial\nthat is the colour of the stuff they sell on the flats' },
      { text: 'this thread is a honeypot. hello desk four' },
      { req: { hyp: 'x_an_glow' }, text: 'so the agency doses its own field men so the cameras can find them in the dark. and what leaks goes down the drain to the flats. the glowies glow. i am going to lie down' }] });
  A.objs.push(P('spot', 46.4, 9.0, { id: 'an_glowvan', act: 'an_glowvan', label: 'PHOTOGRAPH THE VAN' }));
  D.scripts.an_glowvan = [
    { if: { clue: 'an_glow' }, say: ['The florist\'s van. In daylight it is only a van. You know better now.'] },
    { if: { flag: 'an_glow_read', item: 'camera' }, say: ['The florist\'s van on Main St. BLOOMS & SON. It has never once sold a flower. There are three shapes in the back window.'], ui: 'photo', pick: { hard: 2, need: 3, hint: 'Wait until there is a face at the back window. Then SNAP.',
      say: ['Three frames, flash on. You do not look at the men. You look at the pictures.', 'In every frame, each man in the window has an outline: a thin green line round the head and shoulders, the colour of a watch dial. The colour of the stuff they sell on the Flats.', 'They glow. The anons were not being rude. They were being accurate.'], do: { clue: 'an_glow', obs: 3 } } },
    { say: ['A florist\'s van. BLOOMS & SON. The flowers in the window are plastic, and dusty.'] },
  ];
  SIDE('glowies', 'HOW TO SPOT A GLOWIE', { flag: 'an_glow_read' }, [
    ['Photograph the florist\'s van with the flash on.', { clue: 'an_glow' }, 'Main St, outside Maple Court: stand behind the van, by its back window. You need the camera.'],
    ['Pin it on your board: THE GLOWIES GLOW.', { hyp: 'x_an_glow' }, 'Your evidence board: the three green outlines and the posting desk (Desk Four).'],
  ]);

  // =================================================================== after the reveal: THE FLOOR WITH NO NUMBER
  thread({ id: 'an_between', board: 'gl', no: 4417812, req: { flag: REV }, onRead: { set: 'an_between_read' }, title: 'i fell out of the city (noclip thread)',
    op: { text: '>be me\n>night, sudz 24h on main st, drying my one good shirt\n>dryer five is always warm. even when it is off\n>lean in to get a sock\n>keep leaning\n>i am now standing on yellow carpet\n>strip lights. that buzz. wallpaper the colour of old teeth\n>rooms. just rooms. no windows, no dryer\n>walked for what my phone says was eleven minutes and my beard says was a week\n>found a food court. i KNOW that food court. it was in the galleria when i was nine. it is not in the galleria now\n>fell asleep under a table. woke up in dryer five, holding the sock' },
    posts: [{ text: 'i can smell wet carpet reading this' }, { text: 'how do i get in' }, { text: '>how do i get in\nclimb in dryer five, shut the door, count to thirty-three. do not do this' },
      { text: 'there is a guy in there. mall security uniform. he has been walking since the blackout. he is very polite' },
      { req: { clue: 'an_between' }, text: 'it is where the edited-out things go. the food court. the thirty-nine houses on maple street. the statue\'s other hand. they do not destroy them. destroying is a record' },
      { req: { hyp: 'x_an_between' }, text: 'the office that edits the past has a warehouse, and the warehouse is INFINITE, and the way in is a tumble dryer. i love this city. i want to leave this city' }] });
  SUDZ.objs.push(X('dryer5', 11, 1, 'an_between', 'in', { walk: false, kind: 'launch', label: 'CLIMB INTO DRYER FIVE', needs: { flag: 'an_between_read' }, deny: 'dryer5_deny' }));
  D.scripts.dryer5_deny = [{ say: ['Dryer five. It is warm, though it is not on. It is big enough to climb into.', 'You have no reason at all to think that thought.'] }];
  {
    const W_ = 48, H_ = 34, RW = 9, RH = 7, rx = c => 2 + c * 11, ry = r => 2 + r * 10, paint = [['fill', '#']], objs = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { paint.push(['y', rx(c), ry(r), rx(c) + RW - 1, ry(r) + RH - 1]); objs.push(L(rx(c) + 4, ry(r) + 3, 46, '#fff0a0', { flicker: 1 })); }
    const HLINK = [[0, 0], [1, 0], [2, 0], [1, 1], [2, 1], [0, 2], [2, 2]], VLINK = [[0, 0], [2, 0], [1, 1], [3, 1]];   // (which walls have a gap: every room can be reached, some only the long way round)
    for (const [c, r] of HLINK) paint.push(['y', rx(c) + RW, ry(r) + 3, rx(c) + RW + 1, ry(r) + 3]);
    for (const [c, r] of VLINK) paint.push(['y', rx(c) + 4, ry(r) + RH, rx(c) + 4, ry(r) + RH + 2]);
    const at = (c, r, dx, dy) => [rx(c) + dx, ry(r) + dy];
    const put = (kind, c, r, dx, dy, o) => { const [x, y] = at(c, r, dx, dy); objs.push(P(kind, x, y, o)); };
    objs.push(S('in', rx(0) + 2, ry(0) + 3, 'right'), X('out', rx(0), ry(0) + 1, 'sudz', 'door', { walk: false, kind: 'launch', label: 'CLIMB BACK INTO THE DRYER' }), Z('an_bz', 0, 0, W_ - 1, H_ - 1, { set: 'an_between_in', area: 'THE FLOOR WITH NO NUMBER' }));
    put('copier', 0, 0, 0, 0, { read: 'an_r_dryer' }); put('boxes', 0, 0, 7, 5.4);
    put('stall', 1, 0, 4, 1, { read: 'an_r_food' }); put('table2', 1, 0, 2, 4.6); put('table2', 1, 0, 6, 4.6);
    for (let k = 0; k < 5; k++) put('mailbox', 2, 0, 1 + k * 1.6, 1, k === 2 ? { read: 'an_r_maple' } : null);
    put('statue', 3, 0, 4, 2.4, { read: 'an_r_statue' });
    put('billboard', 0, 1, 4, 1.2, { read: 'an_r_bill' }); put('crate', 0, 1, 7, 5, { read: 'an_r_c' });
    put('busstop', 2, 1, 4, 1.6, { read: 'an_r_bus' }); put('bench', 2, 1, 4, 4.8);
    put('bookshelf', 3, 1, 1.4, 1); put('bookshelf', 3, 1, 4, 1, { read: 'an_r_lib' }); put('bookshelf', 3, 1, 6.6, 1); put('readtable', 3, 1, 4, 4.6);
    put('gurney', 0, 2, 1.6, 1.2, { read: 'an_r_ward' }); put('gurney', 0, 2, 4, 1.2); put('gurney', 0, 2, 6.4, 1.2); put('dripstand', 0, 2, 7.6, 1);
    put('newsdesk', 1, 2, 4, 1.4, { read: 'an_r_gale' });
    put('fountain', 2, 2, 4, 2.6, { read: 'an_r_park' }); put('bench', 2, 2, 1.4, 5);
    put('cabinet', 3, 2, 1.4, 1); put('cabinet', 3, 2, 6.6, 1); put('papers', 3, 2, 4, 3, { id: 'an_inventory', act: 'an_inventory', label: 'READ' });
    { const [x, y] = at(1, 1, 4, 3); objs.push(N('an_mallcop', 'hallguard', x, y)); }
    D.maps.an_between = { name: 'THE FLOOR WITH NO NUMBER', size: [W_, H_], theme: 'hotel', wallH: 9, dark: 0.36, music: 'tense', peaceful: true, paint, objs };
  }
  read('an_r_dryer', 'note', 'A DRYER DOOR', ['The inside of a dryer door, set into a wall of yellow wallpaper. Through the glass: SUDZ 24H, very small, as if at the far end of a telescope.']);
  read('an_r_food', 'note', 'A FOOD COURT', ['A food court, complete: the counters, the trays, a sign for a pretzel you have not thought about in twenty-five years. AVALON GALLERIA. Everything is switched on. Nothing is cooking.', 'A tag wired to the counter: "REMOVED 9 OCT 1999. REASON: WITNESSED."']);
  read('an_r_maple', 'note', 'THIRTY-NINE LETTERBOXES', ['Letterboxes in a row on the carpet: MAPLE STREET, 1 to 39. Behind each, a front door, a hallway, a staircase going up into the ceiling tiles.', 'There is no number 40. Number 40 is still out there, at the edge of the Grid, with a woman in it who would not sell.']);
  read('an_r_statue', 'note', 'A BRONZE HAND', ['The left hand of the statue in Canal Park, on its own, on a plinth, as big as you are. It is pointing west.', 'The one in the park points east. Everybody over forty remembers it pointing west. Here is the west.']);
  read('an_r_bill', 'note', 'A BILLBOARD', ['A billboard lying on its side against the wallpaper: a cereal box as tall as a house. CRUNCH-O\'S. With a C.']);
  read('an_r_c', 'note', 'A CRATE', ['A small crate, stencilled "1 LETTER". Inside, in straw: a brass C, off a shop sign, with the signwriter\'s initials on the back.']);
  read('an_r_bus', 'note', 'A BUS STOP', ['A bus stop, with a timetable. There is a bus at 11:58. Out there, every clock in the city skips that minute. In here it is always 11:58, and the bus is always due.']);
  read('an_r_lib', 'note', 'A READING ROOM', ['The reading room of the Central Library, shelves and all, the green lamps still on. A book lies open on the table at the page somebody had got to.', 'The date stamp says the book is due back in March. It will not be late. It is never going to be April in here.']);
  read('an_r_ward', 'note', 'WARD 6', ['Hospital beds, made, in a row: Ward 6 of St. Wakefield\'s, which the hospital says it never had. The charts at the ends of the beds have names on them. The beds are warm.']);
  read('an_r_gale', 'note', 'A WEATHER DESK', ['A WAVE 9 weather desk. BARRY GALE on the nameplate. On the map behind it, a forecast for a day in March that nobody was allowed to read out: a ring of small clouds round the transmitter, and one word: "3:33".']);
  read('an_r_park', 'note', 'A FOUNTAIN', ['A fountain, running. A plaque: "ELM PARK, EAST LAWN." Elm Park does not have an east lawn. It has a car park that everybody agrees has always been there.']);
  const COP99 = who('OFFICER DWIGHT, GALLERIA SECURITY (1999)', 'hallguard');
  D.scripts.an_mallcop = [
    { if: { flag: 'met_an_mallcop' }, who: COP99, say: ['Forty steps, turn, forty steps. If you see the food court, tell it I am still on shift.', 'The list is in the far corner. Everything they ever took out. Mind the carpet: it goes on.'] },
    { who: COP99, say: ['Evening. Mall closes at nine, folks. ...You are not folks. You are the first person I have seen since the lights went out.', 'October the ninth, 1999. I was doing my rounds in the food court when the power went, and when it came back the food court was here, and so was I. I have kept up my rounds. Forty steps, turn, forty steps. I make it about four million.',
      'People come through, now and then. They fall out of a lift, or a dryer. They always fall back. I do not seem to fall back. I think I am on the inventory.', 'The list is in the far corner. Everything they ever took out of the city. They do not throw anything away. You would be amazed what a city can be made to forget, if somebody keeps the receipt.'], do: { set: 'met_an_mallcop' } },
  ];
  D.scripts.an_inventory = [
    { if: { clue: 'an_between' }, say: ['The inventory. It goes on for longer than the room does.'] },
    { say: ['A lectern, and on it a ledger thicker than it is wide. "OFFICE OF CONTINUITY. REMOVED ITEMS. STORE; DO NOT DESTROY. DESTROYING IS A RECORD."', 'A food court, 1999. Thirty-nine houses, 1931 to 2004. A statue\'s left hand. A letter C, brass. A minute, 11:58, nightly. A weather forecast, March. Ward 6. A reading room.',
      'And on the last page, in pencil, because nobody down here has a pen that works: "1 SECURITY OFFICER (IN ERROR). STILL ON ROUNDS."'], do: { clue: 'an_between', obs: 4 } },
  ];
  SIDE('between', 'THE FLOOR WITH NO NUMBER', { flag: 'an_between_read' }, [
    ['Climb into dryer five.', { flag: 'an_between_in' }, 'SUDZ 24H, on Main St. The fifth dryer along. Shut the door and count to thirty-three.'],
    ['Find somebody who has been here a while.', { flag: 'met_an_mallcop' }, 'A man in a security uniform, on his rounds, somewhere in the middle.'],
    ['Find out what this place is for.', { clue: 'an_between' }, 'The far corner: a lectern with a ledger on it.'],
    ['Pin it on your board: WHAT THEY EDIT OUT, THEY KEEP.', { hyp: 'x_an_between' }, 'Your evidence board: the list of removed items and the edit log (the Office of Continuity).'],
  ]);

  if (D.feed) D.feed.push(
    { a: 'city', t: 'MATTRESS KINGDOM is proud to open its fifteenth Harbor Ave location. No purchase necessary. No purchase possible.', req: { clue: 'an_mattress' } },
    { a: 'gordo', t: 'cut the tag off my mattress like the thread said. there is a wire. i have put the mattress on the balcony. it is raining on it. good', req: { hyp: 'h_an_mattress' } },
    { a: 'city', t: 'Residents are reminded that there is no man in a hat. If you see the man in a hat, do not disturb his count.', req: { clue: 'an_hat' } },
    { a: 'gordo', t: 'asked a guy in the grid what day it was. then asked again. then went and sat in the park for a long time', req: { clue: 'an_loop' } },
    { a: 'city', t: 'SUDZ 24H wishes to remind customers that dryer five is OUT OF ORDER and does not go anywhere.', req: { clue: 'an_between' } },
  );
  D.asks.push({ when: { clue: 'an_mattress' }, q: 'Fourteen mattress shops, no customers. Who fits the wire, and when?', ans: null },
    { when: { clue: 'an_hat' }, q: 'What happens when the Hat Man\'s count for you reaches thirty-three?', ans: null },
    { when: { clue: 'an_thursday' }, q: 'Who is writing to you from next Thursday, in your own handwriting?', ans: null },
    { when: { clue: 'an_between' }, q: 'If nothing they edit out is destroyed, can any of it be put back?', ans: null });
})(typeof window !== 'undefined' ? window : globalThis);

// ============================================================================
// ANONS IN THE WILD. The people behind the posts, standing about the city: each one is recognisably "that anon" from a
// thread, and talks out loud the way they type. Plus a few gags in the same spirit. Nothing here gates anything.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, M = D.maps;
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const anon = (map, id, ch, x, y, name, first, again, fx) => {
    (D.portraits = D.portraits || {})[name] = ch; if (!M[map]) return;
    M[map].objs.push(N(id, ch, x, y));
    D.scripts[id] = [{ if: { not: 'met_' + id }, who: name, say: first, do: Object.assign({ set: 'met_' + id }, fx) }, { who: name, say: again }];
  };
  anon('avalon', 'anon_first', 'kid', 23.6, 9.5, 'ANON (FIRST)', ['First.', '...Sorry. Habit. I say it when anybody walks up. I said it at my own wedding.', 'You are the one from the Dana thread, right? No. Do not confirm. If you confirm it I have to screenshot it.'], ['First.']);
  anon('avalon', 'anon_meds', 'jogger', 38, 14.4, 'ANON (TAKE YOUR MEDS)', ['Take your meds.', '...No, I mean it nicely. Here. It is a mint. I hand them out. I typed "take your meds" four thousand times before I found out there was a wire in my mattress.', 'Now I just give people mints and say sorry.'], ['Take your mint. Sorry about before. Sorry to everybody, really.'], { heal: 2 });
  anon('avalon', 'anon_weeks', 'tourist', 63.2, 9.5, 'ANON (TWO MORE WEEKS)', ['It is happening. Two more weeks.', 'I have said two more weeks every week since 1999. One of these weeks I am going to be right, and then nobody will ever hear the end of it.'], ['Two more weeks. Trust the schedule. ...I do not know whose schedule.']);
  anon('avalon', 'anon_bus', 'intern', 44.2, 15.5, 'ANON (WAITING FOR THE BUS)', ['>be me', '>waiting for the bus', '>timetable says LAST BUS: NEVER', '>still waiting', '...I talk like this out loud now. The doctor says it is fine as long as I do not start saying the post numbers.'], ['>still waiting', '>no. 4417999']);
  anon('shop', 'anon_hotdog', 'tech', 11, 3.8, 'ANON (HOT DOG STUDY)', ['Shh. I am on day 212 of the Kwik Stop hot dog study. Same hot dog, on the roller, since March. I photograph it every night.', 'It has not changed. It has not aged. Benny says it is "fine". I am no longer sure it is a hot dog. I think it may be staff.'], ['Day 212. It rotated to face me today. I am going to go home.']);
  anon('district', 'anon_film', 'birder', 44, 34.2, 'ANON (FILMING AN NPC)', ['Do not walk into the shot. I am filming him. Eleven seconds a loop. I have six hours of it.', 'I asked him if he minded. He said "Is it Thursday?" I am taking that as consent.'], ['Loop two thousand and four. He has started doing the laugh a little early. I think he knows.']);
  anon('rem_camp', 'anon_source', 'tech', 84, 16.2, 'ANON (SOURCE?)', ['Source?', '...That is all I ever posted. "Source?" Eleven years. Under every thread. Then a machine got my job, and I asked it for a source, and it gave me nine, and all nine were things I had typed.', 'I live under a road now. Source: look at me.'], ['Source? ...No, go on. I believe you. I am trying a new thing.']);
  anon('an_between', 'anon_count', 'intern', 30.5, 26, 'ANON (STILL COUNTING)', ['...thirty-one. Thirty-two. Thirty-two. Thirty-two.', 'I got in the dryer for a joke. You are supposed to count to thirty-three. I do not want to find out what happens at thirty-three now that I am already in here.', 'If you see my thread, tell them it is real. And to bump it. It is on page nine.'], ['Thirty-two. Thirty-two. It is a good number. I am staying on it.']);
  anon('hush_yard', 'anon_ban', 'janitor', 33, 30.6, 'ANON (BANNED)', ['I got a three-day ban on the Burrow for posting in the wrong board. That was two years ago.', 'They said "enjoy your ban". There was a van. I think somebody at Desk Four takes the rules very seriously.'], ['Mods are asleep. That is what we used to say. Turns out the mods are never asleep. Everybody else is.']);
  // ---- small gags
  if (M.avalon) M.avalon.objs.push(P('boxes', 54.6, 14.6, { read: 'anon_box' }), P('spot', 15.4, 9.1, { id: 'anon_captcha', act: 'anon_captcha', label: 'TOUCH THE SCREEN' }));
  D.reads.anon_box = { style: 'note', title: 'A CARDBOARD BOX', pages: ['A large cardboard box on the pavement with two eye-holes cut in it. Written on the side in marker: "DEFINITELY NOT A GLOWIE."', 'It is glowing slightly. When you lean in, it shuffles six inches to the left.'] };
  D.scripts.anon_captcha = [
    { if: { flag: 'anon_human' }, say: ['The newspaper box. The little screen says: "VERIFIED HUMAN (PROVISIONAL)."'] },
    { say: ['The newspaper box has a little screen on it now. "TO BUY A NEWSPAPER, PROVE YOU ARE NOT A MACHINE. SELECT EVERY SQUARE THAT CONTAINS A PIGEON."', 'Nine squares. Nine pigeons. One of them has an aerial.'], choices: [
      { t: 'SELECT ALL NINE', say: ['"INCORRECT. ONE OF THESE IS NOT A PIGEON. YOU KNOW WHICH ONE."'] },
      { t: 'SELECT EIGHT. NOT THE ONE WITH THE AERIAL.', say: ['"CORRECT. THANK YOU FOR NOT NOTICING." The screen pays out one newspaper. The whole front page is weather.'], do: { set: 'anon_human', coins: 1 } }] },
  ];
  if (D.feed) D.feed.push({ a: 'gordo', t: 'met a guy on main st who says "first" every time you walk up to him. he said it to a dog', req: { flag: 'met_anon_first' } },
    { a: 'city', t: 'The cardboard box on Main St is a cardboard box. Residents are asked to stop feeding it.', req: { flag: 'rescued' } });
})(typeof window !== 'undefined' ? window : globalThis);
