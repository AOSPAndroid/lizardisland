// Civic Mirror uses LULLABY's forecasts to settle tram fares before passengers board.
(function (root) {
  'use strict';
  const D = root.DATA;
  const live = { flag: 'hum_solved' };

  D.forum.threads.splice(2, 0, {
    id: 'mirror_thread', board: 'lc', no: 4422864, req: live,
    title: 'my tram left six minutes from now', onRead: { set: 'mirror_lead' },
    op: { img: 'mirror_roll', text: 'Civic Mirror just thanked me for riding. I was still on my doorstep with one shoe on. I shouted up at the camera and it printed a receipt for the other shoe.' },
    posts: [
      { text: 'took my boy to the pool. the gate said we had decided to go home because of the rain. we stood in the sun in our trunks while it refunded us.' },
      { text: 'Inez from the tram workshop is trying to appeal. She has her actual ticket. Go through the arcade at the east end of the Exchange on Harbor Ave. She’s in the tram shelter.' },
      { req: { flag: 'mirror_corrected' }, text: 'Inez here. We made the second set. My sister asked could I hear that squeak in the first bar and I said what squeak.' },
    ],
  });

  D.portraits['INEZ SOTO'] = 'tech';
  D.portraits['FARE CLERK'] = 'clerk';
  Object.assign(D.clues, {
    mirror_claim: {
      kind: 'doc', title: 'THE UNPUNCHED FARE', img: 'mirror_ticket',
      text: 'Inez’s fare card has one copper square. The slip stapled to it says RIDE USED. She had you run a finger over the foil. It is smooth from edge to edge.',
    },
    mirror_forecast: {
      kind: 'file', title: 'TWO KINDS OF BOARDING', img: 'mirror_roll',
      text: 'The punch on a tram bites out a crescent and sends its serial number. LULLABY can enter a ride from street-camera forecasts alone. Those entries have no punch number. Both kinds debit the fare.',
    },
  });
  D.hyps.h_mirror_appeal = {
    a: 'mirror_claim', b: 'mirror_forecast', title: 'THE RIDE USED NO PUNCH',
    text: 'Civic Mirror saw Inez approach the stop and spent her last fare. The appeal clerk can check which machine punched her card.',
    fieldTest: {
      prompt: 'Ask the appeals desk for the punch number attached to Inez’s ride. A camera forecast should have left that box empty.',
      confirmed: { flag: 'mirror_verified' },
      result: 'The clerk traced a finger across the empty punch box, reversed the debit and stamped the foil VALID.',
    },
  };

  D.scripts.mirror_inez = [
    { if: { flag: 'mirror_corrected' }, who: 'INEZ SOTO', say: [
      'Listen to that wheel over the points. F sharp. My sister could tell you if I’ve got that right.',
    ] },
    { if: { flag: 'mirror_verified' }, who: 'INEZ SOTO', say: [
      'Oh, look at that stamp. It’s wet. Hold it by the edges.',
      'I used to build those punches. You could feel the spring go over even with your gloves on.',
      '@YOU: Inez’s grease-black thumb leaves a print beside VALID. Across the tracks somebody in concert black waves a bassoon reed. Inez whistles through two fingers. Her sister whistles the next three notes back.',
    ], do: { set: 'mirror_corrected', obs: -4 } },
    { if: { noClue: 'mirror_claim' }, who: 'INEZ SOTO', say: [
      'Go on. Run your nail along the copper. Feel a hole anywhere?',
      '@YOU: There’s one copper square left on her fare card. A slip stapled over it says RIDE USED. Her thumbnail has worried one corner of the staple loose.',
      '@INEZ SOTO: I come past this stop after every shift. Today I actually wanted to ride. My little sister plays bassoon and she’s got a whole eight bars to herself tonight.',
      'Can you take that to Appeals? If I step out of this queue I lose my place again. You have my say-so. Just for the fare.',
    ], do: { clue: 'mirror_claim' } },
    { who: 'INEZ SOTO', say: ['Eight bars. She spent all winter getting them into one breath. I told her I’d be in the room when she did it.'] },
  ];
  D.scripts.mirror_printout = [
    { if: { clue: 'mirror_forecast' }, say: ['A new roll has started. Almost every punch number is blank.'] },
    { if: { flag: 'mirror_access' }, say: [
      'The covers on the two print heads lift. One prints a stop name, a time, and the serial number of the punch that bit the ticket. The other has no number wheel.',
      'A strip from the second head curls around your wrist. “LULLABY / STREET CAMERA FORECAST / CONFIDENCE 96%.” At the foot, just like the other roll, it says FARE TAKEN.',
    ], do: { clue: 'mirror_forecast' } },
    { say: ['Two heads chatter inside the printer. A service label says to connect the watch officer’s deck at the nearby screen to lift the covers.'] },
  ];
  D.scripts.mirror_desk = [
    { if: { flag: 'mirror_verified' }, who: 'FARE CLERK', say: ['There’s the correction in my book. One fare restored to Inez Soto. I initialled it myself.'] },
    { if: { hyp: 'h_mirror_appeal' }, who: 'FARE CLERK', say: [
      'Inez Soto. Ninety-six percent, that’s fairly good. Come round, you can see it from here.',
      '@YOU: He turns the machine towards you. There’s a little thumbnail of Inez waiting at the stop, taken from above.',
    ], choices: [
      { t: 'Ask for a higher confidence score.', say: ['He taps RECALCULATE. Ninety-seven. In the thumbnail Inez has changed which foot she’s standing on. “I can run that again if you like.”'] },
      { t: 'Ask for the punch number.', say: [
        'He tears off the slip and traces the punch box with his finger. There’s nothing in it. He tries the foil on her ticket with a thumbnail. It holds.',
        '“I can reverse this one.” A stamp comes down on the copper square. VALID. He hands you the card by its corners.',
      ], do: { set: 'mirror_verified' } },
      { t: 'Take the card back.', say: ['He slides it across, foil side up.'] },
    ] },
    { say: ['A sign hangs at the hatch. “DISPUTED RIDES. PLEASE STATE WHAT YOU WANT CHECKED.” Below it, in biro: “The confidence score prints automatically.”'] },
  ];
  D.reads.mirror_service = {
    style: 'screen', title: 'CIVIC MIRROR • SERVICE CHANNEL',
    pages: ['The street feed cuts out halfway through a forecast. For a moment the glass shows the people actually waiting behind you.', 'A small service lamp comes on. “PRINT HEADS RELEASED. LIFT COVERS AT RECORDS, NORTH BOULEVARD.”'],
  };
  D.reads.mirror_eighteen = {
    style: 'screen', title: 'EIGHTEEN NAMES',
    pages: [
      'A drawer in the fare register opens to a list marked “18 NAMES / VALIDATION GROUP”. Only the filing names survived the export.\nASH · BASIN · BOBBIN · BRASS · CHALK · CLASP\nDARN · ELM · FOLD · HEM · HINGE · INK\nKNOT · LINT · PLEAT · REED · SEAM · WICK',
      'There is a week of camera forecasts beside every name. Every fare field is empty. An instruction in the margin says “Leave all eighteen free to choose.” The signature was stripped along with the names.',
    ],
    do: { set: 'mirror_roll_read' },
  };
  D.asks.push({ when: { flag: 'mirror_roll_read' }, q: 'Who asked Civic Mirror to leave eighteen commuters free to choose?' });

  D.quests.push({
    id: 'city_looks_back', title: 'A CITY THAT LOOKS BACK', side: true,
    req: { any: [{ flag: 'mirror_lead' }, { clue: 'mirror_claim' }, { flag: 'mirror_access' }] },
    steps: [
      { text: 'Meet the passenger Civic Mirror has charged.', done: { clue: 'mirror_claim' }, hint: 'On Harbor Ave, the arcade at the east end of the Exchange front (it opens once the HUM is quiet). Inez is in the tram shelter by Civic Mirror’s south arch.' },
      { text: 'Find a watch officer’s deck.', done: { item: 'deck' }, hint: 'The deck is on the Duty Desk at the end of Calmwater’s Watch Floor in the Exchange.' },
      { text: 'Open the camera service channel.', done: { flag: 'mirror_access' }, hint: 'In Civic Mirror, hold the deck to the service screen halfway up Mirror Walk. The covered delivery walk on the west side keeps you out of the cameras.' },
      { text: 'Read both boarding rolls.', done: { clue: 'mirror_forecast' }, hint: 'Follow the boulevard north to the Records hut and inspect the fare printer.' },
      { text: 'Work out what the fare clerk can test.', done: { hyp: 'h_mirror_appeal' }, hint: 'On the board at home, connect Inez’s unpunched fare to the two kinds of boarding.' },
      { text: 'Test Civic Mirror’s record.', done: { flag: 'mirror_verified' }, hint: 'At the Field Services hatch at the north end of Civic Mirror, choose what you want the appeals clerk to check.' },
      { text: 'Let Inez know whether she can ride.', done: { flag: 'mirror_corrected' }, hint: 'Back to the tram shelter by Civic Mirror’s south arch.' },
    ],
  });
})(typeof window !== 'undefined' ? window : globalThis);
