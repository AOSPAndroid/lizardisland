// ============================================================================
// THE RABBIT HOLE: THE MIDTOWN ARCADE. The ARCADE on Midtown's north street was only ever a front: a sign, a window with
// a radio on the sill, locker 41 on the wall (capers.js). Now the door opens.
//   Inside: cabinets, a penny falls, a change booth, an anon who has been on one token since 1999, and SKYWATCH, the one
//   machine that is free. The council pays for it. An engineer services it every day, and only it.
//   What is true: SKYWATCH is not a game. Each seat flies one of the city's observer drones, live, and the score is how
//   long you keep a walking person in the box. The city's watchers are children on free play. The boy with the high
//   score has been on you all week. Mission HIGH SCORE: lift the engineer's service key and open the back of the cabinet.
// Loaded after westend.js (prefix ar_). Every person, firm and place here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, A = D.maps.avalon;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x, y, dir });
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const read = (id, style, title, pages) => { D.reads[id] = { style, title, pages: [].concat(pages) }; };
  const who = (name, ch) => { (D.portraits = D.portraits || {})[name] = ch; return name; };
  const QUEST = (id, title, req, steps, side) => D.quests.push({ id, title, side: !!side, req, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });

  // ------------------------------------------------------------------ the door on the street (the front is at x 249-254; the radio sits in front of the old painted door)
  const DX = 253, DY = 20;
  A.paint.push(['D', DX, DY, DX, DY]);
  { const d = (A.doors || []).find(q => q[0] === 252 && q[1] === DY); if (d) d[0] = DX; else (A.doors = A.doors || []).push([DX, DY]); }
  A.objs.push(X('ar_arcade', DX, DY, 'ar_arcade', 'door'), S('ar_arcade', DX + 0.5, DY + 1.6, 'down'));
  D.places.push({ id: 'ar_arcade', name: 'THE ARCADE (MIDTOWN, THE NORTH STREET)', map: 'avalon', at: 'ar_arcade', req: { flag: 'ar_in' } });

  // ------------------------------------------------------------------ inside
  const ATT = who('THE ATTENDANT', 'clerk'), ENG = who('THE SERVICE ENGINEER', 'tech'), ACE = who('THE HIGH SCORE (AGE 11)', 'kid'), ANON = who('AN ANON ON ONE TOKEN', 'intern'), GRAN = who('A WOMAN AT THE PENNY FALLS', 'granny');
  D.maps.ar_arcade = { name: 'THE ARCADE', size: [22, 13], theme: 'mall', wallH: 10, dark: 0.4, dayDark: 0.4, music: 'home',
    paint: [['fill', '#'], ['c', 1, 1, 20, 10], ['c', 10, 11, 11, 12]],
    objs: [S('door', 10.5, 10.4, 'up'), X('out', 10, 12, 'avalon', 'ar_arcade', { tw: 2 }), Z('ar_z', 0, 0, 21, 12, { area: 'THE ARCADE', set: 'ar_in' }),
      L(5, 3, 44, '#ff7ad0'), L(14, 3, 44, '#7ef0ff'), L(10.5, 8, 40, '#ffd23f'),
      // the north wall: five machines and the free one
      P('arcade', 2.4, 1.3, { read: 'ar_cab1' }), P('arcade', 4.6, 1.3), P('arcade', 6.8, 1.3, { read: 'ar_cab2' }), P('arcade', 9, 1.3), P('arcade', 11.2, 1.3, { read: 'ar_cab3' }),
      P('arcade', 16, 1.3, { id: 'ar_sky', act: 'ar_sky', label: 'LOOK', glint: { flag: 'ar_att', noClue: 'ar_feed' } }),
      // the middle row, the penny falls, the change booth
      P('arcade', 3, 5.6), P('arcade', 5.2, 5.6, { read: 'ar_cab4' }), P('arcade', 7.4, 5.6),
      P('counter', 13, 5.8, { read: 'ar_falls' }), P('counter', 19, 8.4, { read: 'ar_booth' }), P('plant', 1.4, 9.4), P('crate', 19.6, 1.6),
      N('ar_att', 'clerk', 19, 6.8, { face: 'left' }), N('ar_eng', 'tech', 15.4, 9, { face: 'right' }), N('ar_ace', 'kid', 16, 2.8, { face: 'up' }),
      N('ar_anon', 'intern', 5.2, 7, { face: 'up' }), N('ar_gran', 'granny', 13, 7.2, { face: 'up' })] };
  read('ar_cab1', 'note', 'STARFALL', ['HIGH SCORES. 1. YOU  2. YOU  3. YOU. You have never played this machine. You have never been in this arcade.']);
  read('ar_cab2', 'note', 'TAX INSPECTOR II', ['A game about filling in a form before the timer runs out. The form is the real one. A sticker: "SCORES OVER 9,000 ARE FORWARDED."']);
  read('ar_cab3', 'note', 'OUT OF ORDER', ['A cabinet with a paper sign taped over the screen: OUT OF ORDER. Behind the paper, the screen is on. Somebody is playing it from somewhere else.']);
  read('ar_cab4', 'note', 'KERB CRAWL 3', ['A driving game. The city is New Avalon, street for street. You go to turn west at the end of Main St and the wheel will not turn.']);
  read('ar_falls', 'note', 'THE PENNY FALLS', ['Shelves of coins sliding back and forth, a heap of them right on the edge, about to go. It has been about to go for as long as anybody can remember.']);
  read('ar_booth', 'sign', 'CHANGE', ['TOKENS: FOUR FOR A DOLLAR. NO REFUNDS. NO REFUNDS OF TIME EITHER.', 'Under it, in smaller letters: "SKYWATCH IS FREE. SKYWATCH HAS ALWAYS BEEN FREE. PLEASE LET THE CHILDREN PLAY."']);

  D.scripts.ar_att = [
    { if: { clue: 'ar_feed' }, who: ATT, say: ['You had the back off it. I could tell by the engineer\'s face when he came back from his sandwich.', 'I give them change. That is all I do. I give children change, and they go over there and do a day\'s work for the city, and I tell myself it is a game because the sign says so.'] },
    { if: { flag: 'ar_att' }, who: ATT, say: ['The engineer. By the change machine, with the sandwich. The key for SKYWATCH is on his belt. He gets forty minutes and he uses all of them.'] },
    { who: ATT, say: ['Four for a dollar. Not for that one. SKYWATCH is free. The council pays for it. A free game, in an arcade, for nineteen years, and not one parent has ever asked why.',
      'It is the only machine that never breaks, and it is the only one with its own engineer. He comes every day. He does not touch the others. STARFALL has been eating tokens since spring.',
      'He is over there now, by the change machine, on his break. The service key hangs off his belt. I am only telling you where things are. That is not the same as telling you to do anything.'], do: { set: 'ar_att' } },
  ];
  D.scripts.ar_eng = [
    { if: { item: 'ar_key' }, who: ENG, say: ['(He pats his belt, finds a sandwich wrapper, and decides the key is in the van. He looks at his watch. Eleven minutes of break left. He intends to have them.)'] },
    { if: { flag: 'ar_att' }, say: ['The service engineer, on an upturned crate by the change machine, with a sandwich he is giving his full attention. On his belt: a ring with one barrel key and a tag.', 'He chews, and looks at the ceiling, like a man counting.'], ui: 'pocket', pick: { hard: 1, title: 'LIFT THE SERVICE KEY',
      say: ['The ring comes off the belt clip between two bites. One barrel key. The tag says SEATS 1-20. DAILY. DO NOT LEAVE UNATTENDED.', 'He says "egg" to nobody, with feeling.'], do: { give: 'ar_key', obs: 1 },
      fail: { say: ['He looks round. "Machine\'s free, mate. That one. Go on. They like it when grown-ups have a go. Does wonders for the numbers."'] } } },
    { who: ENG, say: ['On my break. Forty minutes. If SKYWATCH goes down in the next forty minutes it can stay down, and somebody across town can lose a pedestrian for once.', '...I mean points. Lose points. It is a game.'] },
  ];
  D.scripts.ar_sky = [
    { if: { clue: 'ar_feed' }, say: ['SKYWATCH. FREE PLAY. Seat 14. The little grey aircraft goes round and round over Midtown. Now you know which one it is, you can hear it through the ceiling.'] },
    { if: { item: 'ar_key' }, say: ['The barrel key turns. The back of SKYWATCH comes off in your hands.', 'There is no game in it. No board, no chips. A radio set the size of a suitcase, a fan, and a plate riveted to the frame:',
      '"SEAT 14. AIRFRAME: MUNICIPAL OBSERVER 14. LINK: LIVE. OPERATOR: UNPAID (FREE PLAY). SCORE = SECONDS SUBJECT KEPT IN FRAME. BONUS: SUBJECT LOOKS UP."',
      'Under it, a log. Twenty seats across the city. Twenty arcades. The best operators are listed by age. The oldest is twelve.'], do: { clue: 'ar_feed', obs: 3 } },
    { if: { flag: 'ar_att' }, say: ['SKYWATCH. FREE PLAY. You fly a little grey aircraft over a city and keep the walking people inside a white box. The city is very good. That is the launderette. That is this street.', 'The back panel has a barrel lock, and scratches round it from being opened every single day. The engineer has the key.'] },
    { say: ['SKYWATCH. FREE PLAY. A boy is flying a little grey aircraft over a city, keeping one walking figure inside a white box. He is very good at it.', 'The city on the screen is very detailed. You nearly recognise a street.'] },
  ];
  D.scripts.ar_ace = [
    { if: { clue: 'ar_ace' }, who: ACE, say: ['You can have a go after me. You will not beat it. You keep looking up, and when it is you flying there is nobody to look up at.'] },
    { if: { clue: 'ar_feed' }, who: ACE, say: ['Fourteen thousand. That is a week. I have had the same one all week, the man in the coat. He is the best one. He goes on roofs. He goes down holes. He looks up LOADS.',
      'He went in a launderette today, and then along here, and then he went in an... (He looks at the screen. On the screen, in a white box, a small figure in a coat is standing in an arcade, beside a small boy.)',
      '(He looks at you. He looks at the screen. He moves the stick, very slightly, to keep you in the box.)', '...It is only a game, though. The man said. Is it only a game?'], do: { clue: 'ar_ace', obs: 2 } },
    { who: ACE, say: ['Shh. I am on a streak.', 'You get points for keeping them in the box. You get the most for the ones who look up. Most people never look up. Mine does.'] },
  ];
  D.scripts.ar_anon = [
    { if: { clue: 'ar_feed' }, who: ANON, say: ['>the free one is a drone\n>the kids are the pilots\n>mfw i paid for every game i ever played in here like an idiot', 'at least STARFALL is honest. it only wants my whole life. it does not want anybody else\'s'] },
    { who: ANON, say: ['>be me\n>1999\n>put one token in STARFALL\n>still on that token', 'it has no game over. i read the board. there is a YOU WIN screen in there and nobody has ever seen it. i am not leaving until one of us is finished, and it is winning'] },
  ];
  D.scripts.ar_gran = [
    { who: GRAN, say: ['It is going to go. Look at it. Look at that heap. One more and it goes.', 'I have put my pension in. It pays out in tokens, and the tokens only work in the penny falls. I think that is what they call an economy, dear.'] },
  ];

  // ------------------------------------------------------------------ what you carry, and what you find out
  D.items.ar_key = { name: 'A CABINET SERVICE KEY', desc: 'One barrel key on a ring, with a tag: "SKYWATCH. SEATS 1-20. DAILY. DO NOT LEAVE UNATTENDED." The engineer\'s.' };
  Object.assign(D.clues, {
    ar_feed: { kind: 'doc', title: 'SEAT 14', text: 'There is no game inside SKYWATCH, the free machine in the Midtown arcade. A radio set and a plate: "SEAT 14. AIRFRAME: MUNICIPAL OBSERVER 14. LINK: LIVE. OPERATOR: UNPAID (FREE PLAY). SCORE = SECONDS SUBJECT KEPT IN FRAME. BONUS: SUBJECT LOOKS UP." Twenty seats in twenty arcades. The oldest operator is twelve.', img: 'stub' },
    ar_ace: { kind: 'statement', title: 'THE MAN IN THE COAT', text: 'The boy with the high score on SKYWATCH has had the same subject all week: a man in a coat who goes on roofs and down holes and looks up a lot. Fourteen thousand points. He kept you in the box while you stood next to him.', img: 'notes' },
  });
  Object.assign(D.hyps, {
    h_ar_pilots: { a: 'ar_feed', b: 'ar_ace', title: 'THE CITY IS WATCHED BY CHILDREN ON FREE PLAY', text: 'The observer drones over New Avalon are not flown by police and not flown by machines. They are flown from arcade cabinets by children who think it is a game, because children are patient, cost nothing, and never ask who the little figure in the box is.', do: { obs: 3 } },
    x_ar_crowd: { a: 'ar_feed', b: 'crowd_contract', title: 'THE STREET IS STAFFED FROM BOTH ENDS', text: 'The people walking past the windows are on a contract ("Role: pedestrian"). The people watching them from above are eleven. Between the two, on any given street in Midtown, the only one who is not at work is you.', do: { obs: 3 } },
  });
  if (D.feed) D.feed.push(
    { a: 'city', t: 'SKYWATCH remains free at all twenty participating arcades. The council thanks the city\'s young people for their enthusiasm.', req: { flag: 'ar_in' } },
    { a: 'city', t: 'Residents are reminded that looking up is not an offence. It is merely noted.', req: { clue: 'ar_feed' } },
  );
  QUEST('highscore', 'HIGH SCORE', { flag: 'ar_in' }, [
    ['Ask the attendant about the machine that is free.', { flag: 'ar_att' }, 'The change booth in the Midtown arcade (the ARCADE front on the north street).'],
    ['Lift the engineer\'s service key.', { item: 'ar_key' }, 'He is on his break by the change machine, with a sandwich. The key is on his belt.'],
    ['Open the back of SKYWATCH.', { clue: 'ar_feed' }, 'The free cabinet at the east end of the back wall, where the boy is playing.'],
    ['Ask the boy who he has been following.', { clue: 'ar_ace' }, 'The boy at SKYWATCH.'],
    ['Pin it on your board: THE CITY IS WATCHED BY CHILDREN ON FREE PLAY.', { hyp: 'h_ar_pilots' }, 'Your evidence board at home: seat 14, and the man in the coat.'],
  ], true);
})(typeof window !== 'undefined' ? window : globalThis);
