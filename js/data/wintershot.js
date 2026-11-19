// ============================================================================
// THE RABBIT HOLE: THE WINTER SHOT. Like every theory in this city, it's true. In the Flats a free clinic is giving the
// winter flu shot, and DOC VITALITY (a verified account on the feed) says it has a chip in it, and sells DETOX DROPS
// ($49.99) to flush it out. He's right: every dose carries a CW-7 marker, the size of a grain of salt. It doesn't hurt
// anyone, and the shot still stops the flu (that's the annoying part). The chip does one thing: it tells Calmwater when
// you're worried, so Calmwater can sell you calm. And Doc Vitality is on their payroll: his drops carry the same chip.
//   The mission THE WINTER SHOT: the flyer, the vial sheet's small print, the nurse's batch certificate (THE WINTER SHOT
//   HAS A CHIP IN IT), the mother, then his warehouse VITALITY DIRECT (crack the loading-door terminal; a level: the
//   bottling line, the call centre, the studio, the packing floor, DOC VITALITY): THE LOUDEST SKEPTIC WORKS FOR THEM.
// Every clinic, firm, product and person here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const E = (type, x, y, o) => Object.assign({ k: 'foe', type, x, y }, o);
  const read = (id, style, title, text) => { D.reads[id] = { style, title, pages: [].concat(text) }; };
  D.portraits = D.portraits || {};
  const who = (name, ch) => { D.portraits[name] = ch; return name; };
  const kit = (map, at, items, flags) => ({ map, at, st: { items: Object.assign({ bat: true, flashlight: true, hat: true, camera: true }, items), flags: Object.assign({ day: true }, flags), maxHp: 16, weapon: 'bat' } });
  const boss = o => Object.assign({ boss: true, sight: 99, dmg: 1, coins: [0, 0] }, o);
  const Q = (id, title, req, steps) => D.quests.push({ id, title, req, side: false, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });

  Object.assign(C.foes, {
    docvitality: boss({ name: 'DOC VITALITY', ai: 'brawler', hp: 28, r: 3.2, speed: 28, reach: 11, windup: 0.48, lunge: 122, lungeT: 0.22, recover: 0.6, cd: [0.3, 0.8], weight: 3, summon: { type: 'engager', n: 2 }, enrage: { at: 0.33, speed: 35, cd: [0.18, 0.45] }, shape: 'docvitality' }),
  });
  if (D.feedAccounts) D.feedAccounts.vitality = { name: 'Doc Vitality', h: '@DocVitality', col: '#3ac06a', v: 1 };

  // =================================================================== the Flats: the clinic tent, the mother, the flyer, the warehouse door
  {
    const F = D.maps.flats;
    const fac = (F.facades || []).find(f => f.x0 === 8 && f.y1 === 40); if (fac) Object.assign(fac, { sign: 'VITALITY DIRECT', col: [120, 200, 140] });
    F.objs.push(P('stall', 18, 84.6, { read: 'ws_tent' }), N('ws_nurse', 'staff', 22, 84.6), P('box', 14, 84.8, { id: 'ws_vials', act: 'ws_vials', label: 'LOOK' }), P('sign', 26.4, 84.4, { read: 'ws_tentsign' }),
      N('ws_mum', 'lady', 33, 82.6), P('sign', 40, 60.4, { id: 'ws_flyer', act: 'ws_flyer', label: 'READ' }),
      P('terminal', 26, 41.4, { id: 'ws_term', act: 'ws_term', label: 'HACK' }), E('engager', 14, 46), E('engager', 30, 44));
  }
  read('ws_tent', 'notice', 'THE CLINIC TENT', ['A folding table, a cool box, a box of plasters with dinosaurs on. "FLATS COMMUNITY CLINIC. FREE WINTER SHOTS. NO APPOINTMENT. SPONSORED BY CALMWATER."']);
  read('ws_tentsign', 'sign', 'FREE WINTER SHOTS', ['FREE WINTER FLU SHOTS TODAY. EVERYONE OVER SIX MONTHS. IT STINGS FOR A SECOND. THE FLU STINGS FOR A WEEK. (SPONSORED BY CALMWATER.)']);
  D.scripts.ws_flyer = [
    { if: { noClue: 'ws_flyer' }, say: ['A glossy flyer taped to a lamppost, a man with very white teeth on it.', '"DOC VITALITY SAYS: THE WINTER SHOT HAS A CHIP IN IT. THEY ARE TRACKING YOU. DETOX DROPS FLUSH IT OUT. $49.99. CODE: AWAKE FOR 10% OFF."', 'Under it, small: "Doc Vitality is not a doctor. Not medical advice. Not refundable."'], do: { clue: 'ws_flyer' } },
    { say: ['DOC VITALITY SAYS. $49.99. Not a doctor.'] },
  ];
  D.scripts.ws_vials = [
    { if: { noClue: 'ws_vials' }, say: ['The box of shots, and the sheet that comes in every box. You read all of it, the small print too.', '"AVALON WINTER SHOT (FLU). EACH DOSE: PIECES OF THIS YEAR\'S FLU, SO YOUR BODY LEARNS IT. SALT WATER. A BUFFER TO KEEP IT STEADY."',
      'And at the very bottom, in print so small it\'s nearly a line: "+ 1 (ONE) CW-7 MARKER PER DOSE. INERT. CONFIDENTIAL. PROPERTY OF CALMWATER. DO NOT MENTION."'], do: { clue: 'ws_vials' } },
    { say: ['"+ 1 (ONE) CW-7 MARKER PER DOSE. PROPERTY OF CALMWATER. DO NOT MENTION."'] },
  ];
  const NURSE = who('THE CLINIC NURSE', 'staff');
  D.scripts.ws_nurse = [
    { if: { noClue: 'ws_labtest' }, who: NURSE, say: ['Here for your shot? No? Here about the chip, then. Everybody is, this week.', 'Look, it\'s a flu shot. It stops the flu. I\'ve given four hundred this month and the ones who come back sick are the ones who didn\'t have it.',
      'Here\'s the certificate for this box. Sterile, right dose, nothing floating in it, and... "CW-7 MARKER: PRESENT AND ACTIVE." I asked once. Head office said it\'s a freshness marker. It\'s a very fresh shot.'], do: { clue: 'ws_labtest' } },
    { if: { flag: 'ws_told' }, who: NURSE, say: ['She brought the boy in. In a tinfoil hat. I gave him the shot through the hat. I don\'t ask any more.'] },
    { who: NURSE, say: ['Free, no appointment, it stings for a second. Calmwater pays for all of it. Very generous of them. Very... attentive.'] },
  ];
  const MUM = who('A MOTHER ON THE ESTATE', 'lady');
  D.scripts.ws_mum = [
    { if: { not: 'ws_met' }, who: MUM, say: ['Sorry. I\'m not crying, it\'s the wind. My boy\'s got the flu. Proper flu, the shaking kind.',
      'I didn\'t get him the shot. Doc Vitality says it has a chip in it. He\'s got a million followers. I bought the drops. Forty-nine ninety-nine.',
      'You look like someone who finds things out. Find out if it\'s true. Please. I don\'t know who to believe.'], do: { set: 'ws_met' } },
    { if: { hyp: 'h_wschip', not: 'ws_told' }, who: MUM, say: ['There IS a chip? He was right?', '...But it doesn\'t hurt him, and it still stops the flu? It just tells Calmwater when he\'s worried?', 'Right. He\'s getting the shot. And a tinfoil hat. Both. Let them try reading him through the hat.'], do: { set: 'ws_told', coins: 15 } },
    { if: { flag: 'ws_told' }, who: MUM, say: ['He\'s on the mend. He wears the hat to bed. The drops? I poured them down the sink. They were blue. The sink is blue now. The sink is probably chipped.'] },
    { who: MUM, say: ['Is it true? About the chip? The tent\'s just there. I can\'t make myself go and ask.'] },
  ];
  D.scripts.ws_term = [
    { if: { not: 'ws_door' }, say: ['A keypad terminal on the warehouse\'s loading door: "VITALITY DIRECT. DISPATCH. STAFF CODE."'], ui: 'hack', pick: { hard: 2, say: ['ACCESS GRANTED. The loading door rattles up a foot and sticks there. Enough to roll under.'], do: { set: 'ws_door' } } },
    { say: ['The loading door is up a foot. Enough to get under.'] },
  ];
  D.scripts.ws_deny = [{ say: ['VITALITY DIRECT. The loading door is shut. A keypad terminal beside it wants a staff code.'] }];

  // =================================================================== VITALITY DIRECT (the level)
  D.buildLevel({ id: 'vitality', name: 'VITALITY DIRECT', place: 'VITALITY DIRECT (FULFILMENT), THE FLATS', theme: 'factory', dark: 0.5, lightCol: '#e8fff0', wallH: 12, music: 'tense',
    entry: { map: 'flats', at: 'vitdoor', x: 22, y: 40, sx: 22.5, sy: 41.6, needs: { flag: 'ws_door' }, deny: 'ws_deny', paint: [['D', 22, 40, 22, 40]] },
    rooms: [
      { name: 'THE BOTTLING LINE', foes: ['engager', 'analyst'], gate: 'clear', props: [['barrel', 2, 6.8], ['barrel', 12, 6.8], ['valve', 3, 2.4]],
        clue: ['boxes', 7, 6.6, 'ws_drops', ['The detox drops, coming off the line. A tap, a tub of blue food colouring, a bottle of mint essence, and a sack with a Calmwater logo.', 'The recipe on the wall: "WATER (TAP). BLUE (2 DROPS). MINT (1 DROP). CW-7 MARKERS (1 PER BOTTLE). PRICE: $49.99."', 'The drops don\'t flush the chip out. They top it up.']] },
      { name: 'THE CALL CENTRE', foes: ['engager', 'engager', 'analyst'], gate: 'key', props: [['desk2', 3, 1.8], ['monitor', 11.6, 1.6]], walls: [['notice', 7, { read: 'vd_calls' }]] },
      { name: 'THE STUDIO', foes: ['engager', 'analyst', 'engager'], gate: 'sensors', props: [['studiocam', 3, 1.8], ['studiolight', 11, 1.8]],
        clue: ['papers', 7, 6.6, 'ws_script', ['This week\'s scripts, and the contract they\'re written under. Calmwater pays Doc Vitality a retainer to be "THE LOUDEST VOICE AGAINST THE WINTER SHOT".', '"CLAUSE 4: THE CALM GET THE SHOT. THE FRIGHTENED BUY THE DROPS. BOTH CARRY CW-7. CLAUSE 5: NEVER SAY THE LAST PART ON CAMERA."', 'Stapled to it, an invoice from the Pier Arcade\'s phone farm in Lowe Bay: 2,000 accounts to share his videos with a crying face.']] },
      { name: 'THE PACKING FLOOR', foes: ['engager', 'engager', 'knifer'], gate: 'levers', levers: { order: [2, 1, 0], plaque: 'vd_plaque' }, props: [['boxes', 2.4, 1.6], ['boxes', 11.6, 1.6]] },
      { name: 'THE MONEY ROOM', foes: ['analyst', 'engager', 'knifer'], gate: 'clear', props: [['cabinet', 2.4, 1.6], ['safe', 11.6, 1.6]] },
      { name: 'DOC VITALITY', props: [['deskexec', 11, 1.8, { read: 'vd_desk' }], ['studiolight', 2.4, 1.6]] },
    ],
    boss: ['docvitality', 6.5, 3.4], reward: ['heartc', 2.5, 6.6], kit: kit('flats', 'vitdoor', {}, { ws_door: true }) });
  read('vd_calls', 'notice', 'THE CALL CENTRE', ['WHAT TO SAY: "Yes, the chip is real. Yes, the drops are the answer. No, you can\'t send them back. Have you thought about the bundle? Three for $129."']);
  read('vd_plaque', 'plaque', 'A BRASS PLAQUE', ['"FEAR FIRST, THEN THE CURE, THEN THE SUBSCRIPTION."']);
  read('vd_desk', 'note', 'DOC VITALITY\'S DESK', ['A ring light, a bottle of the drops (unopened; he drinks bottled water), a framed certificate from a university that is a P.O. box, and a cheque from Calmwater: "FOR SERVICES TO PUBLIC NERVES."']);

  // ------------------------------------------------------------------ evidence, theories, what Doc Vitality says
  Object.assign(D.clues, {
    ws_flyer: { kind: 'doc', title: 'DOC VITALITY\'S FLYER', text: '"THE WINTER SHOT HAS A CHIP IN IT. DETOX DROPS FLUSH IT OUT. $49.99." Small print: "Doc Vitality is not a doctor. Not medical advice. Not refundable."' },
    ws_vials: { kind: 'doc', title: 'THE SMALL PRINT', text: 'The sheet in every box: pieces of this year\'s flu, salt water, a buffer, and at the very bottom: "+ 1 (ONE) CW-7 MARKER PER DOSE. INERT. CONFIDENTIAL. PROPERTY OF CALMWATER. DO NOT MENTION."' },
    ws_labtest: { kind: 'doc', title: 'THE BATCH CERTIFICATE', text: 'Every batch tested: sterile, right dose, nothing floating in it, and "CW-7 MARKER: PRESENT AND ACTIVE." Head office told the nurse it was a freshness marker. (The shot does stop the flu.)' },
    ws_drops: { kind: 'doc', title: 'THE DETOX DROPS', text: 'Tap water, two drops of blue, one of mint, and one CW-7 marker per bottle, from a sack with a Calmwater logo. $49.99. The drops don\'t flush the chip out. They top it up.' },
    ws_script: { kind: 'doc', title: 'DOC VITALITY\'S CONTRACT', text: 'Calmwater pays him a retainer to be "THE LOUDEST VOICE AGAINST THE WINTER SHOT". "THE CALM GET THE SHOT. THE FRIGHTENED BUY THE DROPS. BOTH CARRY CW-7. NEVER SAY THE LAST PART ON CAMERA."' },
  });
  Object.assign(D.hyps, {
    h_wschip: { a: 'ws_vials', b: 'ws_labtest', title: 'THE WINTER SHOT HAS A CHIP IN IT', text: 'Doc Vitality was right. Every dose carries a CW-7 marker the size of a grain of salt. It doesn\'t hurt you, and the shot still stops the flu, which is the annoying part. The chip does one thing: it tells Calmwater when you\'re worried, so they can sell you calm.' },
    h_wsscam: { a: 'ws_drops', b: 'ws_script', title: 'THE LOUDEST SKEPTIC WORKS FOR THEM', text: 'Calmwater pays Doc Vitality to shout about the chip. The calm get the shot, the frightened buy his drops, and the drops carry the same chip. Believe him or don\'t: either way, Calmwater knows how worried you are.' },
  });
  (D.bossTalk = D.bossTalk || {}).docvitality = { meet: ['Hey family! Don\'t forget to like and subscribe. And you are... not in the shot. Get out of my shot.'], crack: 'My ring light! Do you know what that costs?',
    down: ['Okay. Okay! Cut the stream.', 'Of course there\'s a chip. I\'d know. I order them by the sack. Calmwater sends them with the cheque.', 'The calm ones get the shot, the scared ones buy my drops, and everybody\'s little chip tells Calmwater how worried they are. I\'m not the resistance. I\'m the other half of the sale.'],
    gist: 'Doc Vitality was right about the chip and paid to shout it: Calmwater puts CW-7 in the winter shot and in his drops, so the calm and the frightened both report in.', mini: false, group: 'machine', up: ['lullaby'], tie: 'Calmwater pays me to frighten people. LULLABY reads the chips.', bye: null };
  D.portraits[C.foes.docvitality.name] = 'docvitality';

  // ------------------------------------------------------------------ the mission
  Q('wintershot', 'THE WINTER SHOT', { flag: 'ws_met' }, [
    ['Read Doc Vitality\'s flyer.', { clue: 'ws_flyer' }, 'Taped to a lamppost by the Flats\' main road.'],
    ['Read the small print on the shot.', { clue: 'ws_vials' }, 'The clinic tent south of the Flats Estate: the box of vials.'],
    ['Ask the nurse how they test it.', { clue: 'ws_labtest' }, 'The nurse at the clinic tent.'],
    ['Pin it on your board: THE WINTER SHOT HAS A CHIP IN IT.', { hyp: 'h_wschip' }, 'Your evidence board: the small print and the batch certificate.'],
    ['Tell the boy\'s mother.', { flag: 'ws_told' }, 'Outside the Flats Estate.'],
    ['Crack the warehouse door terminal.', { flag: 'ws_door' }, 'VITALITY DIRECT, the warehouse at the west end of the Flats. Watch the keys light up, then do it back.'],
    ['Find out what\'s in the drops.', { clue: 'ws_drops' }, 'The bottling line, inside Vitality Direct.'],
    ['Find out who pays Doc Vitality.', { clue: 'ws_script' }, 'The studio, inside Vitality Direct.'],
    ['Beat Doc Vitality.', { flag: 'vitality_boss' }, 'At the back of Vitality Direct.'],
    ['Pin it on your board: THE LOUDEST SKEPTIC WORKS FOR THEM.', { hyp: 'h_wsscam' }, 'Your evidence board: the drops and his contract.'],
  ]);
  if (D.feed) D.feed.push(
    { a: 'vitality', t: 'WAKE UP FAMILY. the winter shot has a CHIP. they are TRACKING YOU. my detox drops are the answer. code AWAKE for 10% off. link in bio. not medical advice' },
    { a: 'vitality', t: 'they tried to SILENCE ME. a "nurse" in the flats is "handing out facts". trust your gut. and my drops. 3 for $129' },
    { a: 'calm', t: 'Winter is a worrying time. Calmwater is proud to sponsor free winter shots in the Flats. We\'re always here when you\'re worried. Always.' },
    { a: 'gordo', t: 'my aunt bought the vitality drops. they are blue water. she drank 6 bottles. very hydrated. got a calmwater ad the second she started panicking about it', req: { flag: 'ws_met' } },
  );
  D.areaSub = Object.assign(D.areaSub || {}, { vitality: 'NOT MEDICAL ADVICE' });
})(typeof window !== 'undefined' ? window : globalThis);
