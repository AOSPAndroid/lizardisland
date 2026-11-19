// ============================================================================
// THE RABBIT HOLE: the old straight tracks (ley lines). MAGS GORLEY, a dowser out on Greymoor, gives you her gran's hazel
// rods and the mission THE OLD STRAIGHT TRACKS: six standing stones across the world (Greymoor, Hallam, the back country,
// Elm Park in the city, the Outer Islands, Bramwick), each read with the rods (the terminal mini-game, retitled: watch
// the marks light up, do them back). Each stone you read draws its line on the MAP app's world map, and every line runs
// to the same place: the heart stone in the crater on the Pale Harrow's dry lake, where the 1983 craft came down.
// Theory: THE LINES ARE A RUNWAY. D.ley (the stones, where they are, their flags) is read by main.js to draw the lines.
// Every person here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  D.portraits = D.portraits || {};
  const who = (name, ch) => { D.portraits[name] = ch; return name; };
  const Q = (id, title, req, steps) => D.quests.push({ id, title, req, side: false, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  D.items.rods = { name: 'HAZEL DOWSING RODS', desc: 'Two forked hazel sticks, worn smooth, tied with red wool. Mags\'s gran\'s. They twitch near the old stones and point, always, the same way.' };

  // the stones: where they stand, and how to find them
  D.ley = {
    centre: { map: 'harrow', x: 140, y: 51, id: 'ley_heart' },
    stones: [
      { id: 'ley_1', map: 'greymoor', x: 96, y: 34, where: 'Greymoor, up on the moor near Mags.' },
      { id: 'ley_2', map: 'hallam', x: 128, y: 24, where: 'Hallam, north of the market square, between the clock and the museum.' },
      { id: 'ley_3', map: 'country', x: 60, y: 60, where: 'The back country, in the fields west of the farm roads.' },
      { id: 'ley_4', map: 'avalon', x: 14, y: 26, where: 'Elm Park in the city, past Tin Tom\'s bench.' },
      { id: 'ley_5', map: 'islands', x: 56, y: 18, where: 'The Outer Islands (the ferry from the city\'s south docks).' },
      { id: 'ley_6', map: 'bramwick', x: 160, y: 110, where: 'Bramwick, in the field at the bottom of town.' },
    ],
  };
  const READ = ['A standing stone, older than anything around it, with a spiral cut into its face.'];
  for (const [i, s] of D.ley.stones.entries()) {
    D.maps[s.map].objs.push(P('menhir', s.x, s.y, { id: s.id, act: s.id, label: 'DOWSE' }));
    D.scripts[s.id] = [
      { if: { noItem: 'rods' }, say: READ.concat(['The spiral is worn smooth by hands. Somebody who knows about old stones would know what to do with it. (A dowser lives out on Greymoor.)']) },
      { if: { not: s.id }, say: READ.concat(['The hazel rods jerk in your hands. The marks in the spiral glint, one after another.']), ui: 'hack',
        pick: { title: 'READ THE STONE', hard: 1, say: ['The marks settle. The rods swing round together and hold, pointing, steady as a compass.', 'They point toward the Pale Harrow. (Stone ' + (i + 1) + ' of 6. Its line is on your world map now.)'], do: { set: s.id } } },
      { say: ['The rods still point toward the Pale Harrow.'] },
    ];
  }
  const ALL = D.ley.stones.map(s => s.id);
  D.maps.harrow.objs.push(P('menhir', D.ley.centre.x, D.ley.centre.y, { id: 'ley_heart', act: 'ley_heart', label: 'DOWSE' }));
  D.scripts.ley_heart = [
    { if: { flag: ALL, noClue: 'ley_converge' }, say: ['The heart stone, in the middle of the crater. The rods don\'t point any more. They spin, both of them, faster and faster, and then stop dead, crossed.',
      'Six lines from six old stones meet exactly here, at the bottom of the hole the 1983 craft left. Under the crater\'s glass, carved into the bedrock and much older than the crater: the same spiral, and a row of marks like runway lights.',
      'Whatever came down here in 1983 didn\'t crash. It landed. Right where it was told to.'], do: { clue: 'ley_converge', set: 'ley_done' } },
    { if: { item: 'rods', noClue: 'ley_converge' }, say: ['A heart stone in the middle of the crater. The rods twitch toward it and then wander, as if waiting for something. Read all six of the outer stones first.'] },
    { if: { clue: 'ley_converge' }, say: ['The heart stone. The rods hang still here. Everything is already pointing at it.'] },
    { say: ['A standing stone in the middle of the crater, ringed by twenty-four smaller ones. A spiral cut into its face, very old.'] },
  ];

  // ------------------------------------------------------------------ MAGS, on Greymoor
  D.maps.greymoor.objs.push(N('ley_mags', 'granny', 90, 40.6));
  const MG = who('MAGS GORLEY, DOWSER', 'granny');
  D.scripts.ley_mags = [
    { if: { not: 'met_mags' }, who: MG, say: [
      'You\'ve the look of someone who walks in straight lines. Come here. Mags Gorley. Dowser. My gran was a dowser, and hers.',
      'The old straight tracks. Six standing stones, scattered from here to the islands, older than any town. Gran said they were put there to point. She never said at what.',
      'Take her rods. Hazel, red wool. Hold them by a stone and read its marks, and they\'ll tell you which way. Six stones. Then follow where they point.'],
      do: { set: 'met_mags', give: 'rods', clue: 'ley_mags' } },
    { if: { clue: 'ley_converge', not: 'mags_done' }, who: MG, say: ['The crater on the dry lake? All six? Then Gran was right. They\'re not tracks. They\'re a way in. Somebody laid out the lights eleven thousand years ago and left them on.', 'Keep the rods. You\'ve earned them. And mind the sky on Thursdays.'], do: { set: 'mags_done', give: 'heartc' } },
    { if: { flag: 'mags_done' }, who: MG, say: ['I sit up here and watch the lines now. Some nights something comes down along them, slow, like it knows the way.'] },
    { who: MG, say: ['Six stones: up here on the moor, Hallam, the back country, Elm Park in the city, the islands, and one in a town Gran wouldn\'t name. Read them all, then follow the rods.'] },
  ];

  // ------------------------------------------------------------------ evidence, theory, the mission
  Object.assign(D.clues, {
    ley_mags: { kind: 'doc', title: 'GRAN GORLEY\'S MAP', text: 'A dowser\'s map from 1890: six standing stones joined by ruled pencil lines, "THE OLD STRAIGHT TRACKS". Every line runs off the edge of the paper toward the same corner: the dry lake.' },
    ley_converge: { kind: 'doc', title: 'WHERE THE LINES MEET', text: 'All six lines meet at the heart stone in the Pale Harrow crater. Under the glass, carved into the bedrock, the stones\' spiral and a row of marks like runway lights. The 1983 craft didn\'t crash. It landed where it was told to.' },
  });
  D.hyps.h_leyrunway = { a: 'ley_mags', b: 'ley_converge', title: 'THE LINES ARE A RUNWAY', text: 'The old straight tracks aren\'t paths for people. Six stones point at one spot on the dry lake, and that is where the 1983 craft set down. Somebody laid out an approach for the visitors thousands of years ago, and left the lights on.' };
  Q('ley', 'THE OLD STRAIGHT TRACKS', { flag: 'met_mags' }, D.ley.stones.map((s, i) => ['Read standing stone ' + (i + 1) + '.', { flag: s.id }, s.where + ' Hold the rods by it and read the marks.'])
    .concat([
      ['Follow the rods to where the lines meet.', { clue: 'ley_converge' }, 'The heart stone, in the middle of the crater on the Pale Harrow\'s dry lake. Your world map shows the lines.'],
      ['Tell Mags.', { flag: 'mags_done' }, 'Mags Gorley, out on Greymoor.'],
      ['Pin it on your board: THE LINES ARE A RUNWAY.', { hyp: 'h_leyrunway' }, 'Your evidence board: Gran Gorley\'s map and the crater.'],
    ]));
  if (D.feed) D.feed.push({ a: 'gordo', t: 'met a lady on the moor with sticks. she says the stones point at the dry lake. i said what dry lake. she said youll see', req: { flag: 'met_mags' } });
})(typeof window !== 'undefined' ? window : globalThis);
