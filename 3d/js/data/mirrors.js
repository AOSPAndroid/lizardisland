// ============================================================================
// THE RABBIT HOLE: THE MIRROR WAS LATE. The simulation theory, which in this city is true, like all the others.
//   New Avalon is drawn. Not built: drawn, a frame at a time, only where somebody is looking, by a floor of operators
//   behind the glass. Every mirror in the city was swapped in the Refit of 1999 by Office of Continuity contractors,
//   and none of them is glass: they are RETURNS, screens that show you what the render drew of you a moment ago.
//   That is why your reflection is late. The water looks wrong because nobody budgets for water. The 3:33 is when the
//   day's drawing is thrown away and the city is drawn fresh from the edit (the reset the anons call "Thursday").
//   The way in: a seam pass, held to any mirror. The fitters who mend the seams carry them. Lift one.
//   BEHIND THE GLASS (mr_glass): a built level. The backs of the mirrors, the draw floor, the frame budget, the cache,
//   and THE DRAUGHTSMAN in the seat. Past him, the back of a mirror marked EXIT. Every exit is another room. You come out in your living room.
//   Side mission THE END OF MAIN ST: photograph the street before it has finished being drawn.
// After the reveal (the ladder, blueline.js): the people who pay for the drawing like the city with no edges.
// Loaded after anons.js (prefix mr_). Every person, firm and place here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, A = D.maps.avalon, HOME = D.maps.home, CAMP = D.maps.rem_camp, REV = 'rept_revealed';
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const read = (id, style, title, pages) => { D.reads[id] = { style, title, pages: [].concat(pages) }; };
  const who = (name, ch) => { (D.portraits = D.portraits || {})[name] = ch; return name; };
  const QUEST = (id, title, req, steps, side) => D.quests.push({ id, title, side: !!side, req, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const thread = t => D.forum.threads.push(t);
  D.props.mirror = D.props.mirror || { w: 7 };

  // ------------------------------------------------------------------ what you carry, and what you find out
  Object.assign(D.items, {
    seampass: { name: 'A SEAM PASS', desc: '"OFFICE OF CONTINUITY. RETURNS & SEAMS. FITTER 6." A grey card with no chip, no stripe, and a surface like a puddle. Held flat to any mirror in New Avalon, the glass lets you through.' },
  });
  Object.assign(D.clues, {
    mr_late: { kind: 'statement', title: 'YOUR REFLECTION, LATE', text: 'The mirror in your living room. You raise a hand; the hand in the glass rises a beat after. The third time, you turn away and it does not: it stays facing the room. For one frame, the glass is a green grid, like graph paper, bent round the shape of you.', img: 'notes' },
    mr_silver: { kind: 'statement', title: 'THE REFIT', text: 'Mr. Silver silvered mirrors for forty years. In 1999 men from the Office of Continuity took every mirror in the city off the walls and put up new ones, with no silver in them. "Returns," the fitters called them. Behind each one is a corridor, and in the corridor somebody is drawing you.', img: 'notes' },
    mr_budget: { kind: 'doc', title: 'THE FRAME BUDGET', text: '"THE CITY IS DRAWN WHERE A RESIDENT IS LOOKING, AND NOWHERE ELSE. BUDGET: 33 RESIDENTS PER FRAME. WATER: DRAW CHEAP (NOBODY LOOKS AT WATER). EDGES: DO NOT DRAW (NOBODY WALKS TO ONE). 3:33 NIGHTLY: CLEAR THE CACHE. THE DAY IS DRAWN AGAIN FROM THE EDIT."', img: 'stub' },
    mr_unloaded: { kind: 'photo', title: 'THE END OF MAIN ST', text: 'A photograph of the west end of Main St, flash on. Past the last lamp the road is flat grey, no kerb, no lines, like the back of a stage set. In the next frame it is a road. It filled in while the camera was looking.', img: 'photo' },
  });
  Object.assign(D.hyps, {
    h_mr_returns: { a: 'mr_late', b: 'mr_silver', title: 'EVERY MIRROR IS A RETURN', text: 'There is no glass in New Avalon. Every mirror since the Refit is a screen showing you what the render drew of you a moment ago. It is late because it is drawn after you. And there is a corridor behind each one.', do: { obs: 4 } },
    x_mr_cache: { a: 'mr_budget', b: 'dana_tape', title: 'THE 3:33 CLEARS THE CACHE', text: '"Forget what you saw today," says the voice at 3:33. The city forgets it too. The day\'s drawing is thrown away every night and drawn again in the morning from the edit, so anything the Office took out of the record is gone from the street as well.', do: { obs: 3 } },
    x_mr_drawn: { a: 'mr_unloaded', b: 'mr_budget', title: 'IT IS ONLY THERE WHEN SOMEBODY LOOKS', text: 'The end of Main St is not there until somebody looks at it. Nothing is. The city is drawn thirty-three residents at a time, and the parts nobody is looking at are grey and waiting. The anons were right to turn round fast.', do: { obs: 3 } },
    x_mr_edit: { a: 'mr_budget', b: 'edit_log', title: 'CONTINUITY EDITS, THE RENDER DRAWS', text: 'The edit log changes what happened. The render changes what is there. One office, two floors: upstairs they decide the city, downstairs behind the glass they draw it, and every night at 3:33 the drawing catches up with the decision.', do: { obs: 3 } },
  });

  // =================================================================== the Burrow
  thread({ id: 'mr_thread', board: 'gl', no: 4418310, req: { flag: REV }, onRead: { set: 'mr_read' }, title: 'mirror general /mg/: my reflection was LATE',
    op: { text: '>be me\n>brushing teeth\n>look up\n>reflection is still looking down\n>for like a quarter of a second\n>then it looks up\nanons i have done this forty times since. it is always late. it is late by the SAME amount. the mirror is buffering' },
    posts: [{ text: 'you are tired. it is your eyes that are late' }, { text: '>it is your eyes\nthen why is the toothbrush on time' },
      { text: 'keep calm and exit the sim' }, { text: 'every mirror in elm block got replaced in 99. my nan remembers. men in grey overalls, no van, did the whole street in one night' },
      { text: 'ask the old guy under the flyover. silver. he did mirrors before the grey men. he will not shut up about it, which is how you know' },
      { text: 'water in this city looks like that because it is cheap to draw. look at the harbour for ten seconds. it repeats' },
      { text: '>touch grass\ni did. it is two flat bits crossed over. go and look closely at any grass in avalon' },
      { req: { clue: 'mr_silver' }, text: 'silver says there is a corridor behind every mirror. the fitters go in with a grey card. there is one outside the library on main st right now, fixing a lamp that is not broken' },
      { req: { flag: 'mr_glass_in' }, text: 'an anon went through. through the glass. posted from behind it. said it smells of warm dust and there are DESKS' },
      { req: { clue: 'mr_budget' }, text: '>water: draw cheap\n>edges: do not draw\nI KNEW IT. I KNEW IT ABOUT THE WATER' },
      { req: { flag: 'mr_out' }, text: 'he found the exit. it is a mirror marked EXIT. it goes to your own living room. every exit goes to your own hall. there is no outside, there is only the bit they have drawn' },
      { req: { flag: 'mr_out' }, text: 'so we cannot leave the sim\n>we can make it draw us properly\nthat is a very depressing kind of win anon' }] });
  thread({ id: 'mr_edge', board: 'gl', no: 4418311, req: { flag: REV }, onRead: { set: 'mr_edge_read' }, title: 'turn round FAST at the west end of main st',
    op: { text: 'go to the very end of main st, all the way through the west end to the works fence. face east. count to ten. turn round fast with a flash camera up.\nfor one frame the road is not there. it is grey. no lines. then it fills in.\nthe city is only drawn where somebody is looking. at night on the west end nobody is looking' },
    posts: [{ text: 'source: trust me' }, { text: 'did it. flash went off and for one photo it was grey. second photo it was road. i have both' },
      { text: 'this is why the buses never go west. no budget' }, { req: { clue: 'mr_unloaded' }, text: 'another anon got the grey frame. that is three of us now. the end of main st is a loading screen' }] });

  // =================================================================== the mirror at home (the poster moves along the wall to make room)
  { const po = HOME.objs.find(o => o.kind === 'poster'); if (po) po.x = 1; }
  D.scripts.mr_mirror_deny = [
    { if: { clue: 'mr_late' }, say: ['The mirror in your living room. You raise a hand. The hand in the glass rises a beat after, every time, by exactly the same beat.', 'To go through, you would need what the fitters carry: a seam pass.'] },
    { if: { flag: 'mr_read' }, say: ['The mirror by the doorway, in its old gilt frame. You have looked in it every day for six years.', 'You raise a hand. The hand in the glass rises a beat after. You do it again. The same beat, to the hair.', 'Then you turn away, and out of the corner of your eye the person in the mirror does not. It stays facing the room. For one frame the glass is a green grid, bent round the shape of you, and then it is you again, turning a beat late.'], do: { clue: 'mr_late', obs: 3 } },
    { say: ['The mirror by the doorway. You look tired. Your reflection looks tired back.'] },
  ];

  // =================================================================== Mr. Silver, under the flyover
  const SILVER = who('MR. SILVER, WHO DID MIRRORS', 'janitor');
  CAMP.objs.push(N('mr_silver', 'janitor', 61, 31.4, { face: 'left' }), P('crate', 59.6, 32.6, { read: 'mr_silvercrate' }));
  read('mr_silvercrate', 'note', 'MR. SILVER\'S CRATE', ['A crate of tools: a glass cutter, a tin of silver nitrate gone black, a felt pad, and a photograph of a shopfront. SILVER & SON, MIRRORS RESILVERED. The shutter in the photo is down. The date on the back is 1999.']);
  D.scripts.mr_silver = [
    { if: { flag: 'mr_out' }, who: SILVER, say: ['You went through. I can see it on you. You keep checking shop windows to see if you arrive on time.', 'Do you know what I miss? Silver. Real silver goes dark at the edges as it gets old. It ages. The returns never age. They just get a little later every year.'] },
    { if: { clue: 'mr_silver' }, who: SILVER, say: ['The fitters carry grey cards. Seam passes. Hold one flat to the glass and the glass lets you by.', 'There is a fitter on Main St most days, outside the library, mending a seam. He has the card in his back pocket. They are not careful. Who would ever take one?'] },
    { if: { flag: 'mr_read' }, who: SILVER, say: ['Silver. Mr. Silver. Silver and Son, forty years, resilvering. A mirror is a sheet of glass with a coat of silver on the back. That is all a mirror is. That is all it is supposed to be.', 'In 1999 men from the Office of Continuity came down every street in one night. Grey overalls. No van. They took every mirror off every wall, and they put up new ones.',
      'I took one apart, after. There is no silver in it. No back at all. You put your hand round behind it and your hand goes on, into a corridor, warm, like a room where a lot of machines are on.', 'The fitters call them returns. Because that is what they do: they return you. A little after.', 'Nobody needed a mirror resilvered after that. Nobody needed me.'], do: { clue: 'mr_silver', obs: 2 } },
    { who: SILVER, say: ['(An old man polishing the inside of a hubcap with a felt pad, very carefully, looking at himself in it.)', 'Hubcaps are honest. Spoons are honest. Puddles. Anything that was not fitted.'] },
  ];
  // an anon, waiting for things to load
  const LOADING = who('AN ANON, WAITING', 'intern');
  CAMP.objs.push(N('anon_loading', 'intern', 63.4, 33.2, { face: 'up' }));
  D.scripts.anon_loading = [
    { if: { flag: 'mr_out' }, who: LOADING, say: ['You went behind the glass? What is the frame rate like back there? ...No, do not tell me. I want to believe it is good somewhere.'] },
    { who: LOADING, say: ['Shh. I am staring at that pillar. I have stared at it for four hours. If I stop, it has to be drawn again when I look back, and that costs them.', 'It is the only way I can hurt them. I am a very expensive man to look after.'] },
  ];

  // =================================================================== the fitter, outside the library: lift the seam pass
  const FITTER = who('A FITTER IN GREY OVERALLS', 'janitor');
  A.objs.push(N('mr_fitter', 'janitor', 68.4, 9.6, { face: 'up', if: { flag: 'mr_read' } }));
  D.scripts.mr_fitter = [
    { if: { item: 'seampass' }, who: FITTER, say: ['(He pats his back pocket, frowns at the lamp, and goes on mending the air in front of it with a little brush, very gently, as if it might tear.)'] },
    { if: { clue: 'mr_silver' }, say: ['A man in grey overalls, up on his toes, brushing at the air in front of the library window with a soft brush. Where he brushes, the window shimmers and comes back a little sharper.', 'In his back pocket, half out: a grey card with a surface like a puddle.'], ui: 'pocket', pick: { hard: 2, title: 'LIFT THE SEAM PASS',
      say: ['The card is cold and slightly damp and it does not bend. OFFICE OF CONTINUITY. RETURNS & SEAMS. FITTER 6.', 'He keeps brushing. Behind him, for a moment, the library has no back wall, and then it has one.'], do: { give: 'seampass', obs: 2 },
      fail: { say: ['He turns round. "Seam\'s open, sorry. Do not look straight at it." You look straight at it. He sighs and starts again.'] } } },
    { who: FITTER, say: ['(A man in grey overalls brushing at the empty air in front of the library window. He does not look round.)', 'Seam. Happens on the corners. Do not look straight at it, you will make it worse.'] },
  ];
  read('mr_seamwin', 'note', 'THE LIBRARY WINDOW', ['Where the fitter has been brushing, the window is very slightly sharper than the rest of the street, like a photograph pasted on a painting.']);

  // =================================================================== the end of Main St (side mission)
  D.maps.westend.objs.push(P('spot', 3.2, 11.8, { id: 'mr_edgespot', act: 'mr_edgespot', label: 'LOOK WEST' }));   // (at the works fence, the far end of the West End: westend.js)
  D.scripts.mr_edgespot = [
    { if: { clue: 'mr_unloaded' }, say: ['The works fence at the far end of the West End. Past it: a road, a kerb, a white line. It has been very careful to be a road ever since you photographed it.'] },
    { if: { flag: 'mr_edge_read', item: 'camera' }, say: ['The works fence at the very end of the West End, where Main St finally gives up. You face east and count to ten, the way the thread said. Then you turn round fast with the camera up.', 'FLASH. For one frame the road is not there: flat grey, no kerb, no lines, like the back of a stage set.', 'FLASH. Road. Kerb. White line. A little out of breath.'], do: { clue: 'mr_unloaded', obs: 2 } },
    { if: { flag: 'mr_edge_read' }, say: ['The works fence at the end of the West End. You would need a camera with a flash to catch what is past it not being there.'] },
    { say: ['The works fence. ROAD CLOSED, SINCE 1999. Past it, the road goes on into a grey you cannot quite focus on. The buses never come this way.'] },
  ];

  // =================================================================== BEHIND THE GLASS (a level, through the mirror at home)
  C.foes.draughtsman = { ai: 'floater', boss: true, r: 4.2, speed: 17, sight: 99, orbit: 30, windup: 0.8, ring: { vr: 34, max: 46, th: 2.4, gap: 1.2 }, dmg: 1, cd: [1.5, 2.3], weight: 5, fly: true, enrage: { at: 0.3, cd: [1.0, 1.6] }, coins: [0, 0],
    name: 'THE DRAUGHTSMAN', hp: 34, summon: { type: 'tvhead', n: 3 } };
  D.bossTalk = D.bossTalk || {};
  D.bossTalk.draughtsman = {
    meet: ['Oh, you are in the wrong frame. You are not due to be drawn from this side at all.', 'Hold still. I will get you right. I always get you right, a moment after.'],
    crack: 'Stop moving! You are costing me! Do you know what one of you costs a frame?',
    down: ['Fine. Fine. Look, then. Nothing is out there unless somebody looks at it. Thirty-three of you at a time, that is the budget. The water is cheap because nobody looks at water. The edges are not drawn at all, because nobody walks to one.', 'At 3:33 we throw the day away and draw it again from the edit. If they took something out of the record upstairs, it is not in the morning. Nobody misses what was never drawn.',
      'You want to leave? There is a mirror at the back. It says EXIT. It has always said EXIT. Go on. Every exit is another room. That is all a city is, from in here: rooms, and somebody drawing the next one before you get there.', 'The people who pay for the drawing like it with no edges. So that nobody ever walks to one.'],
    gist: 'The city is drawn only where somebody is looking, thirty-three residents a frame, and thrown away at 3:33 to be drawn again from the Office of Continuity\'s edit. There is no outside: every exit is another room.',
    mini: false, group: 'state', up: ['registrar'], tie: 'THE REGISTRAR DECIDES WHAT HAPPENED. I DRAW WHAT IS THERE.', bye: 'Hold... still...',
  };
  D.portraits['THE DRAUGHTSMAN'] = 'draughtsman';
  read('mr_backs', 'note', 'THE BACK OF A MIRROR', ['From this side the mirror is a window into a bathroom on Elm Block. A woman is brushing her teeth. She looks up into the glass, at you, without seeing you, and a little way behind her shoulder, on a screen you can see and she cannot, her reflection looks up a beat later.']);
  read('mr_drawdesk', 'note', 'AN OPERATOR\'S DESK', ['A screen showing a street from above, in green lines, and a pen on a cord. A sticky note: "DO NOT DRAW THE PIER UNLESS SOMEBODY IS ON IT. LAST MONTH THE PIER WAS DRAWN ALL NIGHT FOR A CAT."']);
  read('mr_plaque', 'plaque', 'THE BUDGET ROOM', ['"FRAMES ARE APPROVED IN THIS ORDER: WHAT THEY ARE LOOKING AT, THEN WHAT THEY ARE ABOUT TO LOOK AT, THEN WHAT THEY THINK THEY REMEMBER."', '(The approval levers, from the left: about to look at, what they remember, looking at.)']);
  read('mr_cache', 'book', 'THE CACHE', ['Shelves of grey boxes, each labelled with a date and a street. Inside each: a stack of glass plates, one for every frame of that street that day. The boxes for Harbor Avenue go back to 1999 and every one of them is labelled THURSDAY.', 'A sign: "CLEAR NIGHTLY AT 3:33. DO NOT KEEP. KEEPING IS A RECORD." Somebody has kept a box anyway. It is labelled DANA, and it is empty.']);
  read('mr_exitsign', 'plaque', 'A SIGN', ['A green sign, lit from inside, with an arrow pointing at the back of a mirror: EXIT.']);
  D.scripts.mr_exit = [
    { if: { not: 'mr_glass_boss' }, say: ['The back of a mirror, a green EXIT sign beside it. The Draughtsman is in the way, drawing you, a moment after.'] },
    { say: ['The back of a mirror in an old gilt frame, a green EXIT sign beside it, the only thing back here that is not grey. Through it you can see a living room. Yours. A television on, faintly, a programme about fishing.'], choices: [
      { t: 'STEP OUT', say: ['You put your hand flat to the back of the glass and step through, and the floor is carpet, and the carpet is your own.', 'Your hall. Your living room. The mirror in its gilt frame behind you, and in it, you, turning round. On time.', 'Every exit is another room. You are in the one they draw best.'], do: { set: 'mr_out', obs: 2, to: ['home', 'mr_mirror'] } },
      { t: 'LOOK BACK FIRST', say: ['You look back down the seat room. Without anyone at the desks, the floor behind you is going grey, a tile at a time, as you stop looking at it.', 'You step out before it gets to you.', 'Your hall. Your mirror. You, turning round, on time. Behind the glass, for one frame, nothing at all.'], do: { set: ['mr_out', 'mr_looked'], obs: 3, to: ['home', 'mr_mirror'] } }] },
  ];
  D.buildLevel({ id: 'mr_glass', name: 'BEHIND THE GLASS', place: 'BEHIND THE GLASS (THROUGH YOUR MIRROR)', theme: 'server', dark: 0.72, lightCol: '#8dffb4', flicker: 1, wallH: 12, room: [26, 15], music: 'tense', grow: 3,
    scatter: [['server', 2]],
    entry: { map: 'home', at: 'mr_mirror', walk: false, kind: 'mirror', label: 'STEP THROUGH', x: 6, y: 6, sx: 6.5, sy: 7.5, sdir: 'up', needs: { item: 'seampass' }, deny: 'mr_mirror_deny', objs: [W('mirror', 6, 6)] },
    rooms: [
      { name: 'THE BACKS OF THE MIRRORS', floor: 'n', foes: ['agent', 'suit'], gate: 'clear', props: [['monitor', 5, 2.6, { read: 'mr_backs' }], ['monitor', 9, 2.6], ['monitor', 16, 2.6], ['monitor', 20, 2.6]] },
      { name: 'THE DRAW FLOOR', floor: 'k', foes: ['tvhead', 'agent', 'suit'], gate: 'key', props: [['terminal', 5, 2.8, { read: 'mr_drawdesk' }], ['terminal', 9, 2.8], ['terminal', 16, 2.8], ['terminal', 20, 2.8], ['desk2', 12.5, 11.8]] },
      { name: 'THE FRAME BUDGET', floor: 'n', foes: ['tvhead', 'agent', 'officer'], gate: 'levers', levers: { order: [2, 0, 1], plaque: 'mr_plaque' }, props: [['server', 4, 2.6], ['server', 21, 2.6], ['monitor', 12.5, 2.6]],
        clue: ['papers', 12.5, 11.6, 'mr_budget', ['A memo pinned over the approval levers, the paper soft with handling.', '"THE CITY IS DRAWN WHERE A RESIDENT IS LOOKING, AND NOWHERE ELSE. BUDGET: 33 RESIDENTS PER FRAME. WATER: DRAW CHEAP (NOBODY LOOKS AT WATER). EDGES: DO NOT DRAW (NOBODY WALKS TO ONE)."', '"3:33 NIGHTLY: CLEAR THE CACHE. THE DAY IS DRAWN AGAIN FROM THE EDIT."']] },
      { name: 'THE CACHE', floor: 'k', foes: ['agent', 'armedcop', 'tvhead', 'suit'], gate: 'sensors', props: [['bookshelf', 4, 2.6, { read: 'mr_cache' }], ['bookshelf', 8, 2.6], ['bookshelf', 17, 2.6], ['bookshelf', 21, 2.6]] },
      { name: 'THE SEAT', floor: 'n', props: [['deskexec', 12.5, 2.8], ['monitor', 5, 2.6], ['monitor', 8, 2.6]], walls: [['mirror', 19, { id: 'mr_exit', act: 'mr_exit', label: 'EXIT' }], ['notice', 16, { read: 'mr_exitsign' }]] },
    ],
    boss: ['draughtsman', 12.5, 6.4], reward: ['heartc', 4, 11], secs: 1100,
    done: g => !!(g.st.flags.mr_glass_boss && g.st.flags.relay_mr_glass && g.st.clues.mr_budget),
    kit: { map: 'home', at: 'mr_mirror', st: { items: { bat: true, flashlight: true, hat: true, camera: true, seampass: true }, flags: { day: true, rescued: true, rept_revealed: true, mr_read: true }, clues: { mr_late: true, mr_silver: true }, maxHp: 16, weapon: 'bat' } } });

  // =================================================================== the chapter
  if (D.feed) D.feed.push(
    { a: 'city', t: 'The Office of Continuity reminds residents that mirrors fitted before 1999 are no longer to standard and should be reported.', req: { flag: 'mr_read' } },
    { a: 'city', t: 'Repairs to the west end of Main St are complete. The west end of Main St was never closed.', req: { clue: 'mr_unloaded' } },
    { a: 'gordo', t: 'looked in the kwik stop window this morning and i was on time. i think. how would you even know', req: { flag: 'mr_out' } },
  );
  D.asks.push({ when: { flag: 'mr_out' }, q: 'If every exit is another room, who is drawing the one after this?', ans: null });
  QUEST('mirror', 'THE MIRROR WAS LATE', { flag: [REV, 'mr_read'] }, [
    ['Look in the mirror at home.', { clue: 'mr_late' }, 'Your living room: the mirror in the gilt frame, by the doorway to the bedroom.'],
    ['Find somebody who knows what the mirrors are.', { clue: 'mr_silver' }, 'Under the flyover. An old man who used to silver mirrors, before 1999.'],
    ['Lift a seam pass from a fitter.', { item: 'seampass' }, 'Main St, outside the library: a man in grey overalls brushing at the air. The card is in his back pocket.'],
    ['Step through the mirror.', { flag: 'mr_glass_in' }, 'Your living room. Hold the seam pass to the glass.'],
    ['Find out what it costs to draw the city.', { clue: 'mr_budget' }, 'Behind the glass: the frame budget room. Pull the approval levers in the right order.'],
    ['Stop the Draughtsman.', { flag: 'mr_glass_boss' }, 'In the seat, at the far end. He floats, draws rings, and calls screens: keep moving and hit him when he settles.'],
    ['Pull the HUM relay hidden here.', { flag: 'relay_mr_glass' }, 'A humming box, in the last room behind the glass.'],
    ['Find the way out.', { flag: 'mr_out' }, 'The back of a mirror marked EXIT, at the far end of the seat room.'],
    ['Pin it on your board: EVERY MIRROR IS A RETURN.', { hyp: 'h_mr_returns' }, 'Your evidence board at home: your late reflection and the Refit.'],
  ]);
  QUEST('edgeofmain', 'THE END OF MAIN ST', { flag: 'mr_edge_read' }, [
    ['Photograph the west end of Main St before it is drawn.', { clue: 'mr_unloaded' }, 'The works fence at the far west end of the West End (walk west off Main St, past your flat). Bring the camera.'],
    ['Pin it on your board: IT IS ONLY THERE WHEN SOMEBODY LOOKS.', { hyp: 'x_mr_drawn' }, 'Your evidence board: the grey frame, and the frame budget (from behind the mirror).'],
  ], true);
})(typeof window !== 'undefined' ? window : globalThis);
