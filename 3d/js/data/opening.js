// ============================================================================
// THE RABBIT HOLE: the opening, filled in. What Dana Vox was working on, and how they took her.
//   Nine days ago, live at eleven, Dana promised to play on air what WAVE 9 broadcasts at 3:33 a.m. while the city
//   sleeps: not static, a voice. The next night she did not come on. This file adds the pieces of that story to
//   Chapter 1 (story.js holds the task, the clues and the Burrow thread):
//   - her EVIDENCE WALL (Elm Block wakes at 3:33 and has stopped dreaming; the weatherman who said so on air is gone)
//   - her DICTAPHONE, still running the night they came: the cop downstairs held the door, and the tape is "where I do
//     my laundry. Dryer nine." Then 3:33, and the voice.
//   - SUDZ 24H, the laundromat on Main St (a small map): pick the lock while the van crew is inside pulling the dryers
//     apart looking for the same tape.
//   - OFFICER PRUITT's notebook (lift it): his orders were to hold the door for the van crew.
//   - after the rescue, Mrs. Halloway spots one of the crew back on Elm Block: follow him (WAVE 9, then the dead mall).
// Loaded right after story.js. Every person, firm and place here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, A = D.maps.avalon, DANA = D.maps.dana;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const E = (type, x, y, o) => Object.assign({ k: 'foe', type, x, y }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x, y, dir });
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  D.portraits = D.portraits || {};
  D.portraits['DANA VOX (WAVE 9, NINE DAYS AGO)'] = 'dana';

  // ------------------------------------------------------------------ Dana's apartment: her wall, and her dictaphone
  DANA.objs.push(W('corkboard', 3.6, 0, { id: 'danawall', act: 'danawall', label: 'LOOK' }), P('radio', 10.4, 7.8, { id: 'dictaphone', act: 'dictaphone', label: 'PLAY' }));
  D.scripts.danawall = [
    { if: { clue: 'dana_wall' }, say: ['Dana\'s wall. Thirty-three windows circled on a map of Elm Block, and in the middle, in red: "IT TELLS US TO FORGET. I HAVE IT ON TAPE."'] },
    { say: ['Dana\'s investigation wall, red string and drawing pins, the way they do it in films. Except this one is real.', 'A map of Elm Block with thirty-three windows circled. Pinned beside each, a sleep diary in a neighbour\'s handwriting. Every one wakes at 3:33. Every one says the same thing: "I have stopped dreaming."',
      'A WAVE 9 schedule with one line nobody is meant to see: "3:33 - 3:33:33. CARRIER (CLASSIFIED). NOT FOR BROADCAST LOGS."', 'A photo of the old weatherman, Barry Gale, with a question mark over his face. A cutting: he walked off set in March, mid-forecast, saying "there is something in the 3:33 that is not weather". Nobody has seen him since.',
      'And in the middle, in red marker, underlined until the paper tore: "IT TELLS US TO FORGET. I HAVE IT ON TAPE."'], do: { clue: 'dana_wall' } },
  ];
  D.scripts.dictaphone = [
    { if: { clue: 'dana_memo' }, say: ['Dana\'s dictaphone. You play the end again: the hallway, the cop holding the door, "dryer nine", and the voice at 3:33.'] },
    { say: ['Dana\'s dictaphone, on the floor by the bed where it was kicked. The red light is still on. It recorded until the tape ran out.', 'You press PLAY.',
      '@DANA VOX: "3:29. Notes for tomorrow. Open on the diaries, then the schedule, then play the tape cold. No music. Let them hear it."',
      '@DANA VOX: "...3:31. There is somebody in the hallway. Three of them. Suits. The officer downstairs is holding the street door open for them. Holding it. I can see him from the window."',
      '@DANA VOX: "If anybody hears this: the tape is not here. It is where I do my laundry. Dryer nine. Play it on air. Play it to every—"',
      '(A door. Feet. The dictaphone hits the floor.)', '(Then nothing, until the clock on the recording says 3:33. Under the hiss, very calm, very close: "You are calm. Nothing is happening. Go back to sleep.")', '(Then nothing at all.)'], do: { clue: 'dana_memo' } },
  ];

  // ------------------------------------------------------------------ SUDZ 24H: the laundromat on Main St, and dryer nine
  const spot = A.objs.find(o => o.k === 'prop' && o.act === 'laundry'); if (spot) spot.id = 'sudzspot';
  A.paint.push(['D', 18, 8, 18, 8]);
  A.objs.push(X('sudzdoor', 18, 8, 'sudz', 'door', { needs: { flag: 'sudz_open' }, deny: 'laundry' }), S('sudzout', 18, 9.4, 'down'));
  D.scripts.laundry.unshift(
    { if: { flag: 'sudz_open' }, say: ['SUDZ 24H. The door you picked is still unlocked. The CLOSED sign has fallen over.'] },
    { if: { clue: 'dana_memo', item: 'lockpicks' }, say: ['SUDZ 24H. A CLOSED sign. Behind the glass, torchlight: men in suits pulling the dryers open one by one and throwing the washing on the floor.', 'The van crew. They are looking for Dana\'s tape. They have not got to nine yet.'],
      ui: 'lockpick', pick: { title: 'THE SUDZ DOOR', say: ['Click. The door gives. Inside, somebody says "did you hear that?" and somebody else says "no".'], do: { set: 'sudz_open' } } },
    { if: { clue: 'dana_memo' }, say: ['SUDZ 24H. A CLOSED sign, and behind the glass, torchlight: men in suits pulling the dryers open one by one.', 'The door is locked. A cheap lock. Kwik Stop sells hobby kits.'] },
  );
  read('sudz_rules', 'notice', 'A NOTICE', ['"SUDZ 24H. NO DYEING. NO SLEEPING IN THE DRYERS. NO TAPES IN THE DRYERS (WE KNOW WHO YOU ARE, DANA)." The last line is in different ink, and recent.']);
  function read(id, style, title, pages) { D.reads[id] = { style, title, pages: [].concat(pages) }; }
  D.maps.sudz = { name: 'SUDZ 24H', size: [16, 11], theme: 'shop', wallH: 9, dark: 0.62, dayDark: 0.4, music: 'tense',
    paint: [['fill', '#'], ['t', 1, 1, 14, 8], ['t', 7, 9, 8, 10]],
    objs: [S('door', 7.5, 8.4, 'up'), X('out', 7, 10, 'avalon', 'sudzout', { tw: 2 }), Z('sudzz', 1, 1, 14, 8, { set: 'sudz_in', area: 'SUDZ 24H' }),
      P('copier', 2, 1.2, { read: 'sudz_d1' }), P('copier', 4, 1.2), P('copier', 6, 1.2), P('copier', 9, 1.2), P('copier', 11, 1.2), P('copier', 13, 1.2, { id: 'dryer9', act: 'dryer9', label: 'OPEN' }),
      P('bench', 4, 6.2), P('bench', 11, 6.2), P('laundry', 1.6, 6.4), P('boxes', 14, 7.4), W('notice', 7.5, 0, { read: 'sudz_rules' }),
      E('suit', 5, 4, { id: 'sudzcrew1' }), E('suit', 10.5, 4.6, { id: 'sudzcrew2' }),
      L(4, 3, 34, '#d8f4ff', { flicker: 1 }), L(11, 3, 34, '#d8f4ff', { flicker: 1 }), L(7.5, 8, 22, '#7ef0ff')] };
  read('sudz_d1', 'note', 'DRYER ONE', ['Pulled open, the washing all over the floor. Somebody went through every pocket of somebody else\'s jeans. They found a bus ticket and a lot of fluff.']);
  D.scripts.dryer9 = [
    { if: { clue: 'dana_tape' }, say: ['Dryer nine. Empty now, except for one sock, which is not Dana\'s.'] },
    { say: ['Dryer nine. NINE, like the station. Inside, under a pile of towels gone stiff from nine days of waiting: a cassette in a sandwich bag.', 'The label, in Dana\'s writing: "3:33. 11 NIGHTS. SLOWED 800%. PLAY IT COLD."', 'You will need something to play it on. Your computer has a tape deck. Of course it does.', 'Proof. Actual proof, in a sandwich bag. For the first time in nine days you feel a little less crazy.'], do: { clue: 'dana_tape', obs: -12 } },
  ];

  // ------------------------------------------------------------------ after the rescue: one of the crew comes back to Elm Block, and you follow him
  const TAIL = [[24, 9], [26, 9], [26, 16], [23, 16], [23, 30], [29, 30], [29, 43], [23, 43], [23, 26], [32, 26], [32, 21], [55, 21], [55, 10]];
  D.scripts.halloway.unshift(
    { if: { flag: ['day', 'dana_aired'], not: 'crew_followed' }, who: 'MRS. HALLOWAY', say: ['Psst. Don\'t look. By the Kwik Stop. The tall one in the grey suit.', 'He was one of them. The van. I would know that walk anywhere: like a man being carried by his own shoes.', 'He is going somewhere with a case. Go on. Follow him. Not too close. They always look round.'],
      do: { tail: { type: 'suit', name: 'THE VAN CREW', path: TAIL, do: { set: 'crew_followed' }, end: 'HE PULLS ONE BOARD ASIDE ON THE DEAD MALL AND STEPS IN WITH THE CASE. THE POWER METER SPINS FASTER.', made: 'HE TURNS. HE SEES YOU. HE WALKS VERY FAST, AND THEN HE IS NOT THERE.' } } },
  );
})(typeof window !== 'undefined' ? window : globalThis);
