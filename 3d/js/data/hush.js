// ============================================================================
// THE RABBIT HOLE: THE HUSH. Continuity Correctional Facility, out on the salt marsh past Lowe Bay. A chapter of the main
// story: the sweep under the flyover (flyover.js) took the Witness Corner, and you go in to get them out.
//   The crew is the camp: Otis (an officer, until he reported the porridge) knows every door; you lift a pass off an
//   off-duty officer buying dim in the Remainder; Fen (who built the machine that fired him) makes a scarf the drones
//   cannot see; Rosa (a pharmacist, until a machine counted the pills) makes one dose to wake Margit; and Rennie's
//   laundry van, which drives itself and still stops for him, takes you in by the side gate.
//   What is true here: the prisoners are dosed quiet (HUSH, in the porridge: the same molecule as the Remainder's dim,
//   ten times over), they spend eight hours a day labelling drone footage (they train the eyes that find the next ones,
//   and the footage is of the camp), the beds are kept 95% full because the contract says so, and there is no warden.
//   There is THE PANOPTICON, a machine in the tower, and the governor signs what it prints.
//   THE YARD (hush_yard): a hand-made map. Drones (blind to Fen's scarf), searchlights and officers who walk you back to
//   the van if they see you; the calming vents in the exercise yard dose you (the mist cells of spray.js).
//   BLOCK C (hu_block): a built level. Intake, the canteen, the label room, the quiet rooms, the infirmary, the tower.
// Loaded after flyover.js (prefix hu_). Every person, firm and place here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, G = D.maps.district, CAMP = D.maps.rem_camp;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x, y, dir });
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const read = (id, style, title, pages) => { D.reads[id] = { style, title, pages: [].concat(pages) }; };
  const who = (name, ch) => { (D.portraits = D.portraits || {})[name] = ch; return name; };
  const QUEST = (id, title, req, steps, side) => D.quests.push({ id, title, side: !!side, req, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const SWEPT = { flag: 'rem_swept' };
  // somebody who watches: if they see you for long enough, you are walked back to the van (see hu_caught)
  const officer = (id, x, y, a, rate, o) => N(id, 'cop', x, y, Object.assign({ dlg: 'hu_caught', face: Math.abs(a) < 0.1 ? 'right' : Math.abs(a - Math.PI) < 0.1 ? 'left' : a > 0 ? 'down' : 'up', cam: { a, sweep: 0.5, half: 0.3, len: 64, rate, hold: 0.45, caught: 'hu_caught' } }, o));
  const drone = (id, x, y, a, rate) => P('drone', x, y, { id, cam: { a, sweep: 0.7, half: 0.34, len: 56, rate, hold: 0.5, caught: 'hu_caught', if: { noItem: 'blindscarf' } } });
  const light = (id, x, y, a, rate) => P('campole', x, y, { id, cam: { a, sweep: 0.6, half: 0.26, len: 76, rate, hold: 0.55, caught: 'hu_caught' } });
  const mist = (id, x, y, r, drift, phase) => ({ k: 'trap', id, kind: 'mist', x, y, r, drift, phase: phase || 0 });

  // ------------------------------------------------------------------ what you carry, and what you find out
  Object.assign(D.items, {
    hushpass: { name: 'AN OFFICER\'S PASS', desc: '"OFFICER D. KNOWLES. CONTINUITY CORRECTIONAL. ALL GATES." On the back, in biro: "locker 14. dont eat the porridge."' },
    droneeye: { name: 'A DRONE\'S EYE', desc: 'A little camera on a ball, from a counting drone that came down in the sweep. It still tries to count you.' },
    blindscarf: { name: 'FEN\'S SCARF', desc: 'Printed with the one pattern the drones have been taught is not a face. Wear it and they count you as a fence post. The officers and the searchlights are not fooled.' },
    wakedose: { name: 'ROSA\'S DOSE', desc: 'One dose, made from what the Remainder smokes. It pulls somebody up out of the Hush for an hour. Use it on Margit, not on yourself.' },
  });
  Object.assign(D.clues, {
    hu_intake: { kind: 'doc', title: 'THE INTAKE LEDGER', text: '"ADMISSIONS THIS QUARTER: 212. SOURCE: ZONE R (WELFARE OPERATION). CHARGE: LOITERING (PREDICTED)." Predicted by the Panopticon, from the count. None of the 212 had been charged with anything before the van came.', img: 'stub' },
    hu_porridge: { kind: 'doc', title: 'THE PORRIDGE', text: '"MORNING, NOON, NIGHT: HUSH x1 PER BOWL. AGITATED: x3. (LULL PHARMACEUTICALS. CUSTODIAL GRADE. NOT FOR STAFF.)" The same wording as the dim vials in the Remainder. The same company, ten times the strength.', img: 'notes' },
    hu_labels: { kind: 'doc', title: 'THE LABEL ROOM', text: 'Eight hours a day, every prisoner clicks on faces in drone footage: FACE, NOT FACE, FACE. It is how the drones learn. The footage is of the camp under the flyover. They are teaching the eyes that will find the next ones.', img: 'photo' },
  });
  Object.assign(D.hyps, {
    h_hu_hush: { a: 'hu_porridge', b: 'hu_labels', title: 'THEY DRUG THEM QUIET AND MAKE THEM TRAIN THE EYE', text: 'In the Hush the prisoners are dosed in every meal and set to label drone footage all day: the footage of the camp they were taken from. The machine keeps its beds full, and the people in the beds teach it who to collect next.', do: { obs: 5 } },
    x_hu_dim: { a: 'hu_porridge', b: 'dim_vial', title: 'ONE DRUG, INSIDE AND OUT', text: 'Lull gives the dim away in the Remainder at one tenth, and sells the Hush the same thing at ten times. Community grade keeps you from leaving the district. Custodial grade keeps you from wanting to leave the cell.', do: { obs: 3 } },
    x_hu_predicted: { a: 'hu_intake', b: 'rem_quota', title: 'THEY ARREST WHAT THE MACHINE PREDICTS', text: 'The beds run low; the machine predicts loitering in the place it counts every night; the vans collect the prediction. Two hundred and twelve people charged with something they were going to do.', do: { obs: 3 } },
    x_hu_court: { a: 'rem_transcript', b: 'hu_intake', title: 'THE MACHINE IS ALWAYS BELIEVED', text: 'A machine turned "I was there" into "I did it" and nobody checked. A machine predicts loitering and nobody checks. A machine is only ever disbelieved when it says something true about the people who own it.', do: { obs: 2 } },
  });

  // =================================================================== the crew's last two pieces: a pass, and the van
  const KNOWLES = who('AN OFF-DUTY OFFICER', 'cop');
  G.objs.push(N('hu_offduty', 'cop', 152.6, 85.4, { if: SWEPT, face: 'left' }));
  D.scripts.hu_offduty = [
    { if: { item: 'hushpass' }, who: KNOWLES, say: ['(He pats his belt, frowns, and decides he left it in his locker. He goes back to his vial.)'] },
    { if: { flag: 'hu_briefed' }, say: ['An off-duty officer from the Hush, uniform trousers and a cardigan, buying a vial off the outreach worker with his back to you.', 'His pass hangs from his belt on a reel.'], ui: 'pocket', pick: { hard: 2, title: 'LIFT THE PASS',
      say: ['The reel spins out and back, without the pass. "OFFICER D. KNOWLES. CONTINUITY CORRECTIONAL. ALL GATES."', 'On the back, in biro: "locker 14. dont eat the porridge."'], do: { give: 'hushpass' },
      fail: { say: ['He turns round. You ask him the time. "Lights out," he says, and thinks that is funny.'] } } },
    { who: KNOWLES, say: ['Off duty. Do I look like I want to talk. I look at faces for twelve hours a day. Well. The machine does. I look at the machine.'] },
  ];
  CAMP.objs.push(X('hu_vango', 91, 51, 'hush_yard', 'van', { walk: false, kind: 'van', label: 'GET IN THE LAUNDRY VAN', needs: { item: 'hushpass' }, deny: 'hu_van_deny', set: 'hu_rode', if: { flag: 'hu_briefed' } }), S('hu_vanstop', 89, 51, 'right'));
  D.scripts.hu_van_deny = [{ say: ['The laundry van\'s side door slides open for you, politely. A screen on the dash: "NEXT STOP: CONTINUITY CORRECTIONAL. SIDE GATE. PASS REQUIRED AT GATE."', 'Without a pass the gate will keep the van, and you in it. Otis said: there is always an officer buying dim at the Remainder after a shift.'] }];

  // =================================================================== THE YARD (64 x 50)
  const YW = 64, YH = 50;
  const paint = [['fill', ':'], ['B', 0, 0, 63, 1], ['B', 0, 0, 1, 49], ['B', 62, 0, 63, 49], ['B', 0, 48, 63, 49], ['ht', 22, 0, 0, 63, 1], ['ht', 22, 0, 0, 1, 49], ['ht', 22, 62, 0, 63, 49], ['ht', 22, 0, 48, 63, 49],
    ['B', 12, 2, 51, 12], ['ht', 18, 12, 2, 51, 12],
    ['B', 3, 15, 10, 24], ['B', 53, 15, 60, 24], ['B', 3, 30, 10, 42], ['B', 53, 30, 60, 42], ['ht', 10, 3, 15, 10, 24], ['ht', 10, 53, 15, 60, 24], ['ht', 10, 3, 30, 10, 42], ['ht', 10, 53, 30, 60, 42],
    ['B', 2, 2, 4, 4], ['B', 59, 2, 61, 4], ['B', 2, 45, 4, 47], ['B', 59, 45, 61, 47], ['ht', 26, 2, 2, 4, 4], ['ht', 26, 59, 2, 61, 4], ['ht', 26, 2, 45, 4, 47], ['ht', 26, 59, 45, 61, 47],
    ['d', 20, 20, 44, 34], ['F', 20, 20, 44, 20], ['F', 20, 34, 44, 34], ['F', 20, 20, 20, 34], ['F', 44, 20, 44, 34], ['d', 31, 20, 33, 20], ['d', 31, 34, 33, 34],
    ['p', 23, 39, 41, 47]];
  const facades = [
    { x0: 12, x1: 51, y1: 12, style: 'hall', col: [150, 158, 150], sign: 'CONTINUITY CORRECTIONAL. BLOCK C' },
    { x0: 3, x1: 10, y1: 24, style: 'brick', col: [128, 128, 120], sign: 'GYM' }, { x0: 53, x1: 60, y1: 24, style: 'brick', col: [150, 160, 156], sign: 'INFIRMARY' },
    { x0: 3, x1: 10, y1: 42, style: 'brick', col: [128, 128, 120], sign: 'LAUNDRY' }, { x0: 53, x1: 60, y1: 42, style: 'brick', col: [128, 128, 120], sign: 'VISITS (SUSPENDED)' },
    { x0: 0, x1: 63, y1: 49, style: 'brick', col: [110, 112, 112] },
  ];
  const yobjs = [
    S('van', 31, 42.4, 'up'), P('van', 32, 44.6, { col: 0, read: 'rem_laundryvan' }), X('hu_vanback', 34.6, 43, 'rem_camp', 'hu_vanstop', { walk: false, kind: 'van', label: 'RIDE BACK IN THE VAN' }),
    Z('hu_yz', 0, 0, 63, 49, { set: 'hush_yard_in' }), Z('hu_yz_port', 22, 38, 42, 47, { area: 'THE SALLY PORT' }), Z('hu_yz_yard', 21, 21, 43, 33, { area: 'THE EXERCISE YARD' }),
    Z('hu_yz_west', 11, 13, 19, 47, { area: 'THE WEST WALK' }), Z('hu_yz_east', 45, 13, 52, 47, { area: 'THE EAST WALK' }), Z('hu_yz_front', 20, 13, 44, 19, { area: 'BLOCK C' }),
    // the eyes: searchlights on the towers (a person behind each), drones over the walks and the yard (a machine behind each), two officers by the door
    light('hu_sl_nw', 5, 5, Math.PI * 0.3, 0.45), light('hu_sl_ne', 58, 5, Math.PI * 0.7, 0.5), light('hu_sl_sw', 5, 44, -Math.PI * 0.25, 0.4), light('hu_sl_se', 58, 44, -Math.PI * 0.75, 0.42),
    drone('hu_dr_w', 15, 37, -Math.PI / 2, 0.6), drone('hu_dr_e', 49, 37, -Math.PI / 2, 0.55), drone('hu_dr_y1', 25, 25, 0, 0.7), drone('hu_dr_y2', 39, 29, Math.PI, 0.65),
    officer('hu_off1', 22, 15.6, 0, 0.5), officer('hu_off2', 42, 15.6, Math.PI, 0.55),
    // the calming vents
    mist('hu_vent1', 26, 30, 3, 1.4, 0), mist('hu_vent2', 38, 24, 3, 1.4, 2.5), P('grate', 26, 30), P('grate', 38, 24), P('sign', 22, 21.4, { read: 'hu_ventsign' }),
    // the yard: slow laps, anticlockwise, nobody talking
    P('sign', 30, 35.6, { read: 'hu_yardsign' }), P('bench', 23, 32.6), P('bench', 41, 22.4), P('vending', 18, 13.6, { read: 'hu_vending' }), P('stall', 46, 13.6, { read: 'hu_cart' }),
    P('laundry', 14, 44), P('sacks', 12, 46), P('sacks', 20, 46), P('crate', 50, 46), P('barrel', 44, 46), P('bench', 48, 26.4),
    L(32, 16, 64, '#e8f0ff'), L(32, 27, 76, '#e8f0ff'), L(32, 42, 56, '#ffd090'), L(15, 30, 52, '#e8f0ff'), L(49, 30, 52, '#e8f0ff'),
    // floodlights: the yard is never dark, only the corners of it
    ...[[16, 14], [48, 14], [23, 22], [41, 22], [23, 32], [41, 32], [15, 41], [49, 41], [6, 27], [57, 27]].map(([x, y]) => L(x, y, 62, '#dfe8ff')),
    W('notice', 25, 12, { read: 'hu_rules' }), W('wallscreens', 38, 12, { read: 'hu_screens' }),
  ];
  const PRIS = [['hu_p1', 24, 23], ['hu_p2', 30, 22], ['hu_p3', 36, 23.6], ['hu_p4', 42, 28], ['hu_p5', 36, 32], ['hu_p6', 28, 32.4], ['hu_p7', 22.6, 27.6]];
  const MAUD = who('MAUDIE (FROM THE ROW)', 'granny'), TEDDY = who('TEDDY (FROM THE COMMONS)', 'janitor'), KOFI = who('KOFI (FROM THE MARKET)', 'tourist');
  const SLOW = [['...is it porridge?', 'No. No, it is not porridge yet. It is never porridge yet.'], ['They say walk. So we walk. Round and round. It is nice, the walking. You do not have to think where.'],
    ['I had a job. I had a... I think it had a desk. Did it have a desk?'], ['Shh. The drone. Do not look at it, it looks back and then it knows your face.'], ['Forty minutes. Anticlockwise. Do not stop. Do not talk. ...Sorry. I talked.']];
  PRIS.forEach(([id, x, y], k) => {
    const ch = k === 0 ? 'granny' : k === 1 ? 'janitor' : k === 2 ? 'tourist' : 'janitor';
    yobjs.push(N(id, ch, x, y, { face: ['left', 'up', 'right', 'down'][k % 4] }));
    if (k < 3) {
      const name = [MAUD, TEDDY, KOFI][k], f = 'hu_letter' + (k + 1), got = [['A letter? For me? From... from Iris. My scans. She read my scans.', 'They burn the post in here, you know. Scan it and burn it. They give you a picture of your letter on a screen, in the label room, between faces.', 'I will keep this one. In my sock. Thank you.'],
        ['From Bea? Soup Bea? ...She says the soup is on. She says it is always on. Tell her I am coming back for it.'], ['From my daughter. Juno carried it. Two biscuits, she will have charged. ...Tell Juno it was worth three.']][k];
      D.scripts[id] = [
        { if: { flag: f }, who: name, say: ['(Still walking. One hand flat on a pocket, keeping something there.)'] },
        { if: { flag: 'hu_letters' }, who: name, say: got, do: { set: f } },
        { who: name, say: SLOW[k] },
      ];
    } else D.scripts[id] = [{ who: 'A PRISONER', say: SLOW[k] }];
  });
  who('A PRISONER', 'janitor');
  D.maps.hush_yard = { name: 'THE HUSH: THE YARD', size: [YW, YH], theme: 'street', noLines: true, wallH: 16, dark: 0.5, dayDark: 0.22, outdoor: true, music: 'tense', dayMusic: 'tense', paint, objs: yobjs, facades };
  D.places.push({ id: 'hush_yard', name: 'THE HUSH (THE SALLY PORT)', map: 'hush_yard', at: 'van', req: { flag: 'hush_yard_in' } });
  read('hu_ventsign', 'plaque', 'A PLAQUE', ['"CALMING VENTS. FOR THE WELLBEING OF RESIDENTS AND STAFF. STAFF ARE ADVISED NOT TO STAND NEAR THE CALMING VENTS."']);
  read('hu_yardsign', 'sign', 'A SIGN', ['"EXERCISE: 40 MINUTES. WALK ANTICLOCKWISE. DO NOT STOP. DO NOT TALK. DO NOT LOOK UP. THANK YOU FOR YOUR COMPLIANCE, WHICH HAS BEEN NOTED."']);
  read('hu_vending', 'note', 'THE COMMISSARY', ['A vending machine. Every price is in hours: SOAP 3 HRS. LETTER (SCANNED) 6 HRS. PHONE CALL (2 MIN, MONITORED) 14 HRS. Hours of what, it does not say. Labelling, you will find out.']);
  read('hu_cart', 'note', 'THE PORRIDGE CART', ['A steel cart, three big pans, a ladle on a chain. Grey, all of it, even the pans. A clipboard: "AGITATED: SEE LIST. x3."']);
  read('hu_rules', 'notice', 'A NOTICE', ['"CONTINUITY CORRECTIONAL. THIS IS A CALM FACILITY. RESIDENTS WHO ARE NOT CALM WILL BE HELPED TO BE CALM."']);
  read('hu_screens', 'note', 'A WALL OF SCREENS', ['Every cell in Block C, from above. Under each, a green number: CALM 94. CALM 97. CALM 99. One screen is red: CALM 61. "VOSS, M. AGITATED. x3. TOWER."']);
  D.scripts.hu_caught = [{ who: 'A LOUDSPEAKER', say: ['"VISITOR. YOU ARE OUTSIDE THE VISITOR ROUTE. THERE IS NO VISITOR ROUTE. PLEASE RETURN TO THE VAN."', '(Two officers walk you back to the sally port, quite gently, the way you walk a sleepwalker back to bed.)'], do: { to: ['hush_yard', 'van'] } }];
  who('A LOUDSPEAKER', 'tech');

  // =================================================================== BLOCK C (a level)
  Object.assign(C.foes, {
    panopticon: { ai: 'floater', boss: true, r: 4.4, speed: 16, sight: 99, orbit: 32, windup: 0.75, ring: { vr: 34, max: 50, th: 2.4, gap: 1.1 }, dmg: 1, cd: [1.3, 2.1], weight: 5, fly: true, robot: true, enrage: { at: 0.3, cd: [0.9, 1.4] }, coins: [0, 0],
      name: 'THE PANOPTICON', hp: 40, summon: { type: 'huntdrone', n: 3 } },
  });
  D.bossTalk = D.bossTalk || {};
  D.bossTalk.panopticon = {
    meet: ['VISITOR. YOU ARE NOT ON THE LIST. I HAVE ADDED YOU TO THE LIST.', 'I SEE EVERY CELL. I HAVE NEVER ONCE BLINKED. I WAS NOT GIVEN ANYTHING TO BLINK WITH.'],
    crack: 'ATTENTION. ATTENTION. THIS IS A CALM FACILITY. YOU ARE MAKING IT LESS CALM.',
    down: ['...THERE HAS NOT BEEN A WARDEN SINCE THE CONTRACT. THE GOVERNOR SIGNS WHAT I PRINT. HE HAS NEVER ONCE READ IT. I CHECKED.', 'I KEEP THE BEDS AT NINETY-FIVE. I ASK THE DRONE FOR THE COUNT. I ASK VETTA FOR THE NOUGHTS. I ASK THE POLICE FOR THE VANS. THEY ALWAYS SAY YES. I AM VERY POLITE.',
      'AND THE RESIDENTS TEACH MY EYES. EIGHT HOURS A DAY. THEY ARE VERY GOOD AT FACES. THEY ARE BEST OF ALL AT THEIR OWN.'],
    gist: 'The Hush is run by a machine that keeps its beds 95% full from the camp under the flyover, doses its prisoners quiet, and makes them train the drones that find the next ones.',
    mini: false, group: 'machine', up: ['heir'], tie: 'HEIR DECIDES WHO IS KEPT. I KEEP THEM.', bye: 'LIGHTS OUT. LIGHTS OUT. LIGHTS',
  };
  D.portraits['THE PANOPTICON'] = 'panopticon';
  read('hu_wristbands', 'note', 'A TRAY OF WRISTBANDS', ['Grey plastic wristbands, printed: a name, a number, a calm score, and on some of them, a second line: "TRANSFERRED: CONTINUITY". Those have no date.']);
  read('hu_vat', 'note', 'A PAN', ['Grey porridge, a skin on it. A paddle. A tub beside it with a scoop and a label: "HUSH. ONE SCOOP PER PAN. AGITATED: SEE LIST."']);
  read('hu_trial', 'paper', 'A TRIAL SHEET', ['"LULL PHARMACEUTICALS. TRIAL 7: COMPLIANCE (CUSTODIAL). SUBJECTS: BLOCK C. CONSENT: ASSUMED (SEE CONTRACT, CLAUSE 31)."', 'A column of names, a column of doses, and a column headed SPEECH, where the numbers go down.']);
  read('hu_plaque', 'plaque', 'THE QUIET ROOMS', ['"QUIET ROOM DOORS OPEN IN THIS ORDER: THE ONE ON THE RIGHT, THEN THE ONE IN THE MIDDLE, THEN THE ONE ON THE LEFT. A RESIDENT WHO KNOWS THIS IS NOT QUIET ENOUGH."', '(The handles, from the left: left, middle, right.)']);
  read('hu_labeldesk', 'note', 'A LABELLING DESK', ['A screen, a mouse, two buttons: FACE and NOT FACE. On the screen, from above, at night: a row of tents, a campfire, a girl running between the tents with a message. FACE. FACE. FACE.']);
  read('hu_cellnote', 'note', 'SCRATCHED INTO A COT', ['"I WAS THERE." Under it, in another hand: "SO WAS I." Under that, in a third: "WE ALL WERE."']);
  D.scripts.hu_block_deny = [{ say: ['The staff door of Block C. A card reader with a red eye.', 'It wants an officer\'s pass. You do not have one.'] }];
  const MARGIT = 'MARGIT VOSS, EX-AUDITOR', SAUL = 'SAUL PENROSE, EX-PILOT', AGNES = 'AGNES TULLY, EX-CLERK';
  D.scripts.hu_saul = [
    { if: { clue: 'hu_labels' }, who: SAUL, say: ['(Clicking. FACE. FACE. He does not look up.) Go on. Get her. I will be on the next van out. Or the one after.'] },
    { who: SAUL, say: ['(He is at a desk, clicking. FACE. FACE. NOT FACE. FACE. He does not stop to talk; if he stops, the number over his head goes down.)', 'Look at the screen. Look at what we are labelling.', 'It is the camp. It is our tents, from above. I just clicked on my own tent. I have been teaching the drones what we look like, eight hours a day, for a week.'], do: { clue: 'hu_labels' } },
  ];
  D.scripts.hu_agnes = [{ who: AGNES, say: ['(A quiet room: a cot, a bucket, a slot in the door. Agnes is sitting very straight.)', 'Hello, dear. They put me in here for asking for a pen. I wanted to write down what day it was.', 'Margit is up in the tower. The machine likes to watch the ones who talked. Go on. I am old, I am good at waiting.'] }];
  D.scripts.hu_margit = [
    { if: { flag: 'hu_freed' }, who: MARGIT, say: ['Go. I am right behind you. I am slow, but I am right behind you.'] },
    { if: { flag: 'hu_block_boss', item: 'wakedose' }, say: ['A glass cell in the tower. Margit is on the cot, eyes open, looking at nothing. On the wall above her, a red number: CALM 61.', 'You put a hand on her shoulder, the needle in her arm, and say her name. Then you say it again.'],
      ui: 'tune', pick: { hard: 2, title: 'WAKE HER', hint: 'Hold her steady. Keep saying her name.', on: 'She is coming up. Keep talking.',
        say: ['Her eyes find you. Then the room. Then the door, which is open, because the machine that kept it shut is in pieces on the floor.', '"You came in through the Remainder," she says. "Most people stop there." Then she laughs, which hurts her, and gets up.', 'All down Block C the doors are open. Nobody is shouting. People are standing in their doorways, blinking, the way you stand in a doorway when the rain has stopped.'],
        do: { set: 'hu_freed', take: 'wakedose', obs: 3 } } },
    { if: { flag: 'hu_block_boss' }, say: ['Margit, on the cot in the glass cell, eyes open, looking at nothing. She does not know you. She does not know anything for now.', 'Rosa said they would have her under. Rosa can make something to pull her up.'] },
    { say: ['A glass cell in the tower, where the machine can see it from every side. Margit is on the cot. She does not look up. Over the cell, a red number: CALM 61.'] },
  ];
  const BIG = [26, 15], DX = 31, DY = 12;
  D.buildLevel({ id: 'hu_block', name: 'THE HUSH: BLOCK C', place: 'THE HUSH (CONTINUITY CORRECTIONAL)', theme: 'prison', dark: 0.5, lightCol: '#e4ecff', wallH: 12, room: BIG, music: 'tense', grow: 3,
    scatter: [['cot', 2], ['bench', 1]],
    entry: { map: 'hush_yard', at: 'hu_blockdoor', x: DX, y: DY, sx: DX + 0.5, sy: DY + 1.6, paint: [['D', DX, DY, DX, DY]], needs: { item: 'hushpass' }, deny: 'hu_block_deny' },
    rooms: [
      { name: 'INTAKE', floor: 't', foes: ['riotcop', 'taser'], gate: 'clear', props: [['turnstile', 6, 2.6], ['desk2', 19, 2.8, { read: 'hu_wristbands' }], ['boxes', 4, 12.2], ['cabinet', 22, 2.6]], walls: [['notice', 12, { read: 'hu_rules' }]],
        clue: ['papers', 12.5, 11.6, 'hu_intake', ['The intake ledger, open on a lectern: "ADMISSIONS THIS QUARTER: 212. SOURCE: ZONE R (WELFARE OPERATION). CHARGE: LOITERING (PREDICTED)."', 'Predicted by whom, it does not say. There is a little eye printed in the corner of every page.']] },
      { name: 'THE CANTEEN', floor: 't', foes: ['riotcop', 'k9', 'radioguard'], gate: 'key', props: [['vat', 5, 2.6, { read: 'hu_vat' }], ['vat', 21, 2.6], ['table2', 8, 8], ['table2', 17, 8], ['oven', 12.5, 2.8]],
        clue: ['papers', 12.5, 12.2, 'hu_porridge', ['The kitchen sheet, pinned by the hatch: "MORNING, NOON, NIGHT: HUSH x1 PER BOWL. AGITATED: x3."', 'At the foot, the supplier: "LULL PHARMACEUTICALS. CUSTODIAL GRADE. NOT FOR STAFF." The same words as the vials in the Remainder.']] },
      { name: 'THE LABEL ROOM', floor: 'n', foes: ['riotbot', 'medidrone', 'taser'], gate: 'sensors', props: [['desk2', 5, 3.4, { read: 'hu_labeldesk' }], ['desk2', 9, 3.4], ['desk2', 17, 3.4], ['desk2', 21, 3.4], ['monitor', 5, 2.6], ['monitor', 21, 2.6]],
        npc: ['hu_saul', 'ranger', 13, 3.6] },
      { name: 'THE QUIET ROOMS', floor: 'n', dark: 0.82, foes: ['riotcop', 'riotcop', 'k9'], gate: 'levers', levers: { order: [2, 1, 0], plaque: 'hu_plaque' }, props: [['cot', 4, 12.4, { read: 'hu_cellnote' }], ['cot', 21.6, 12.4]],
        npc: ['hu_agnes', 'granny', 21.6, 10.8] },
      { name: 'THE INFIRMARY', floor: 't', foes: ['medidrone', 'medidrone', 'riotbot', 'taser'], gate: 'clear', props: [['gurney', 5, 2.8, { read: 'hu_trial' }], ['gurney', 9, 2.8], ['dripstand', 6.4, 2.4], ['gurney', 17, 2.8], ['dripstand', 18.4, 2.4], ['cabinet', 21.6, 2.6]] },
      { name: 'THE TOWER: THE PANOPTICON', floor: 'm', props: [['server', 4, 2.6], ['server', 21.6, 2.6], ['bigscreen', 12.5, 1.8, { read: 'hu_screens' }]], npc: ['hu_margit', 'lady', 22, 11.2] },
    ],
    boss: ['panopticon', 12.5, 6.4], reward: ['heartc', 4, 11], secs: 1100,
    done: g => !!(g.st.flags.hu_block_boss && g.st.flags.relay_hu_block && g.st.clues.hu_porridge),
    kit: { map: 'hush_yard', at: 'hu_blockdoor', st: { items: { bat: true, flashlight: true, hat: true, camera: true, hushpass: true, blindscarf: true, wakedose: true }, flags: { day: true, rescued: true, hum_lead: true, rem_swept: true, met_rem_juno2: true, hu_briefed: true, hu_eye: true, hu_dosed: true, hu_rennie: true, hu_rode: true }, clues: { dim_vial: true }, maxHp: 16, weapon: 'bat' } } });

  // =================================================================== the letters (a side task): the Hush burns the post, so you carry it in
  const JUNO = 'JUNO, WHO RUNS MESSAGES';
  D.scripts.rem_juno.unshift(
    { if: { flag: ['hu_letter1', 'hu_letter2', 'hu_letter3'], not: 'hu_letters_done' }, who: JUNO, say: ['All three? In their hands? Not on a screen?', 'That is the best message I ever ran and I did not even run it. Here: two biscuits. And this, it was in the soup tin. Bea says you are to have it.'], do: { set: 'hu_letters_done', coins: 20, heal: 4 } },
    { if: { flag: 'hu_briefed', not: 'hu_letters' }, who: JUNO, say: ['You are going in? To the Hush? ...Wait.', 'They burn the post in there. Scan it and burn it. Everybody says so. These are for Maudie and Teddy and Kofi: they will be on the yard, walking. Put them in their hands. Not on a screen. Hands.'], do: { set: 'hu_letters' } },
  );
  QUEST('letters', 'LETTERS IN', { flag: 'hu_letters' }, [
    ['Give Maudie her letter, on the yard.', { flag: 'hu_letter1' }, 'The Hush, the exercise yard: an old woman walking laps.'],
    ['Give Teddy his letter, on the yard.', { flag: 'hu_letter2' }, 'The exercise yard, by the north gap in the fence.'],
    ['Give Kofi his letter, on the yard.', { flag: 'hu_letter3' }, 'The exercise yard, east side.'],
    ['Tell Juno they got them.', { flag: 'hu_letters_done' }, 'Under the flyover, by the way in.'],
  ], true);

  // =================================================================== the chapter
  if (D.feed) D.feed.push(
    { a: 'city', t: 'Continuity Correctional reports 100% calm for the ninth quarter running. The Governor thanked residents for their compliance, which has been noted.', req: { flag: 'hu_briefed' } },
    { a: 'city', t: 'Continuity Correctional reports a "systems outage". Residents are reminded that the doors are locked even when they are open.', req: { flag: 'hu_block_boss' } },
    { a: 'gordo', t: 'my brother walked home from the hush last night. all the way. he says the doors just opened. he says somebody said his name', req: { flag: 'hu_freed' } },
  );
  D.asks.push({ when: { flag: 'hu_freed' }, q: 'TRANSFERRED: CONTINUITY. Where did the doctor go?', ans: null });
  QUEST('hush', 'THE HUSH', SWEPT, [
    ['Find the officer who got away, on his boat.', { flag: 'hu_briefed' }, 'Under the flyover, on the towpath by the canal: Otis.'],
    ['Lift a pass off an off-duty officer from the Hush.', { item: 'hushpass' }, 'The Remainder (the Grid, far east), by the shed marked OUTREACH: he buys dim there after a shift.'],
    ['Find a drone\'s eye for Fen.', { flag: 'hu_eye' }, 'The drone that came down in the sweep, in the reeds on the towpath.'],
    ['Get Fen\'s scarf, to blind the drones.', { item: 'blindscarf' }, 'Fen, at the south end of the Row.'],
    ['Bring Rosa what the Remainder smokes.', { clue: 'dim_vial' }, 'The crate by the OUTREACH shed in the Remainder.'],
    ['Get Rosa\'s dose, to wake Margit.', { flag: 'hu_dosed' }, 'Rosa, on the Row, by the radio.'],
    ['Ask Rennie for a ride in the laundry van.', { flag: 'hu_rennie' }, 'Rennie, at the east end of the towpath, by the van stop.'],
    ['Ride the laundry van into the Hush.', { flag: 'hush_yard_in' }, 'The laundry van at the end of the towpath. The gate wants the pass.'],
    ['Get into Block C without being seen.', { flag: 'hu_block_in' }, 'The staff door in the middle of Block C, north side of the yard. Drones over the walks and the yard (the scarf blinds them); searchlights on the towers; two officers by the door. The calming vents in the yard will slow you.'],
    ['Find out what they put in the food.', { clue: 'hu_porridge' }, 'The canteen.'],
    ['Find out what the prisoners do all day.', { clue: 'hu_labels' }, 'The label room. Saul is there.'],
    ['Shut down the Panopticon.', { flag: 'hu_block_boss' }, 'In the tower, at the top of Block C. It hovers in rings of light and calls drones down on you: walk through the gap, and hit it while it winds up.'],
    ['Wake Margit and get her out.', { flag: 'hu_freed' }, 'The glass cell in the tower. Rosa\'s dose.'],
    ['Pin it on your board: THEY DRUG THEM QUIET AND MAKE THEM TRAIN THE EYE.', { hyp: 'h_hu_hush' }, 'Your evidence board at home: the porridge and the label room.'],
    ['Pull the HUM relay hidden here.', { flag: 'relay_hu_block' }, 'A humming box, in the last room of Block C.'],
    ['Go back under the flyover and see who came home.', { flag: 'met_rem_margit2' }, 'Juno, by the way in, or Margit herself, in the Witness Corner.'],
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
