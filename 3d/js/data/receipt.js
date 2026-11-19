// The Thursday Receipt, an Elm Block side case.
(function (root) {
  'use strict';
  const D = root.DATA;

  D.forum.threads.splice(1, 0, {
    id: 'receipt_thread', board: 'lc', no: 4418456, title: 'the Thursday receipt',
    onRead: { set: 'receipt_lead' },
    op: { img: 'receipt_post', text: 'the woman outside Maple Court wrote down what went into the Salt & Sons van. she let me take a picture but my thumb is over the number. sorry' },
    posts: [
      { text: 'Nell. Ask her yourself. She stands under the umbrella at the end of Maple Court, by the paper box, and mends things for people.' },
      { req: { flag: 'receipt_returned' }, text: 'Nell here. Got my tin back. Thank you. Someone left a green mitten by my chair this morning. Left hand, adult size. It is dry now.' },
    ],
  });

  D.maps.avalon.objs.push(
    { k: 'npc', id: 'receipt_nell', dlg: 'receipt_nell', ch: 'librarian', x: 50.4, y: 9.3, face: 'down' },
    { k: 'prop', id: 'receipt_carbon', act: 'receipt_carbon', kind: 'notice', wall: true, x: 113, y: 65, label: 'READ' }
  );
  D.portraits.NELL = 'librarian';
  D.items.receipt_tin = {
    name: "NELL'S NEEDLE TIN",
    desc: 'Blue enamel, dented lid. A shell button ticks against the needles when you walk. Nell is waiting outside Maple Court.',
  };
  Object.assign(D.clues, {
    receipt_testimony: {
      kind: 'statement', title: "NELL'S PENCIL RUBBING", img: 'receipt_pencil',
      text: 'A purple tracing of the tag on Nell’s missing needle tin. A little swallow above the number 14. She saw the Salt & Sons driver slip it into his apron.',
    },
    receipt_carbon: {
      kind: 'doc', title: 'THURSDAY CARBON', img: 'receipt_carbon',
      text: 'A Salt & Sons route slip. The swallow marks the Lost Property window at City Hall. Two taps, then the tag number. Thursday’s return has a smudged number.',
    },
  });
  D.hyps.h_receipt = {
    a: 'receipt_testimony', b: 'receipt_carbon', title: 'THE SWALLOW GOES TO LOST PROPERTY',
    text: 'The little bird on Nell’s tag is the stop on the harbor slip. Even with the number rubbed off the carbon, there is a way to ask for her tin.',
    fieldTest: {
      prompt: 'Tap twice at the Lost Property window. The number under Nell’s swallow should bring out a blue tin.',
      confirmed: { flag: 'receipt_collected' },
      result: 'The clerk brought out bag 14. A shell button rattled inside the blue tin.',
    },
  };

  D.scripts.receipt_nell = [
    { if: { flag: 'receipt_returned' }, who: 'NELL', say: ['Look at that. The button’s still on. That was my dad’s good thread.'] },
    { if: { item: 'receipt_tin' }, who: 'NELL', say: [
      'There’s the dent! Dad used to hold the lid open with his thumb. Years he did that. Here, give it a shake.',
      '@YOU: Something clicks against the needles. One shell button, just where she left it.',
      '@NELL: Now hold your arm still. You’ve had a cuff flapping about since I met you.',
      '@YOU: She works the button through the hole, gives it a tug, and folds your sleeve back down. It fits.',
    ], do: { take: 'receipt_tin', set: 'receipt_returned', obs: -4 } },
    { if: { noClue: 'receipt_testimony' }, who: 'NELL', say: [
      'Will you hold the umbrella a minute? I want to show you the tag. It left a mark in my pad. Here, use the side of the pencil.',
      '@YOU: A swallow comes up purple. Under its feet, a fourteen.',
      '@NELL: The fish van driver tagged my blue tin and tucked it in his apron. Took me a second to get this umbrella folded. By then he was gone.',
      'Salt & Sons, down at the harbor. They clip the carbons up outside. I’d go, only I told a lad I’d have his school trousers hemmed by lunch.',
    ], do: { clue: 'receipt_testimony' } },
    { who: 'NELL', say: ['Blue enamel. Dent in the lid. There’s one of my dad’s cuff buttons in with the needles. You can hear it if you shake it.'] },
  ];
  D.scripts.receipt_carbon = [
    { if: { noClue: 'receipt_carbon' }, say: [
      'Outside the fish market, a bulldog clip holds the week’s blue carbons. Thursday lists six trays of plaice and one return. A wet thumb has lifted the number clean off.',
      'Below it someone drew a swallow. The key reads “City Hall, Lost Property window. Tap twice and give the tag number.” A much heavier pencil has crossed out the next stop.',
      'You lift the spare carbon out of the clip. The one underneath still has the writing.',
    ], do: { clue: 'receipt_carbon' } },
    { say: ['Thursday. Six trays of plaice, one return. The crossed-out stop is illegible on this copy too.'] },
  ];
  D.scripts.receipt_window = [
    { if: { flag: 'receipt_collected' }, say: ['Bag 14 hangs empty on its hook. The clerk is oiling a squeaky wheel on somebody’s shopping trolley.'] },
    { if: { hyp: 'h_receipt' }, say: [
      'You tap twice. A woman in sleeve protectors slides the hatch aside. “Which tag? I can just about read these if I take my glasses off.”',
    ], choices: [
      { t: 'Ask for forty-one.', say: ['She holds up a white glove with an extra thumb. “Thought you said a tin? Have another look at your number, love.”'] },
      { t: 'Ask for fourteen.', say: ['She draws a canvas bag through the hatch, the swallow on it upside down. “Blue one?” She tips out a tin. You hear the button before you see the dent. She crosses out 14 with her thumbnail and lets you take it.'],
        do: { set: 'receipt_collected', give: 'receipt_tin' } },
      { t: 'Check the rubbing again.', say: ['You turn Nell’s paper the right way up. The swallow stands on a one and a four, in that order.'] },
    ] },
    { say: ['A clerk holds up a claim pad. “What number, love? We’ve got three blue tins this week. I’d hate to send anybody home with the wrong one.”'] },
  ];

  D.quests.push({
    id: 'thursday_receipt', title: 'THE THURSDAY RECEIPT', side: true,
    req: { any: [{ flag: 'receipt_lead' }, { clue: 'receipt_testimony' }, { clue: 'receipt_carbon' }] },
    steps: [
      { text: 'Find the woman with the purple pencil.', done: { clue: 'receipt_testimony' }, hint: 'Nell is at the east end of Maple Court on Main Street, under an umbrella by the newspaper box.' },
      { text: 'Read the harbor copy.', done: { clue: 'receipt_carbon' }, hint: 'The slip is clipped outside Salt & Sons in the old harbor, to the right of the fish market door.' },
      { text: 'Find where the driver took the tin.', done: { hyp: 'h_receipt' }, hint: 'On the corkboard at home, put Nell’s pencil rubbing beside the Thursday carbon.' },
      { text: 'Test the handoff at the window.', done: { flag: 'receipt_collected' }, hint: 'On Main Street, just east of the museum alley, enter the Lost Property door at City Hall and use the service window.' },
      { text: 'Bring Nell her needle tin.', done: { flag: 'receipt_returned' }, hint: 'Find her outside Maple Court again, by the newspaper box at the east end.' },
    ],
  });
  D.asks.push({ when: { flag: 'receipt_returned' }, q: 'Who crossed the next stop off the fish van’s Thursday slip?' });
})(typeof window !== 'undefined' ? window : globalThis);
