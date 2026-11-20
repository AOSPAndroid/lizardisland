// ============================================================================
// THE RABBIT HOLE: THE COUNT. The first arc from CONSPIRACY_IDEAS.md (the user's list), and WEATHER FUTURES.
//   1. THE 2:13 SPIKE          the vote graph everybody shares. Re-create the upload with the night count clerk: the jump
//                              is one ordinary batch. The scandal is the other clock: WAVE 9 called the race at 1:58,
//                              while the harbour ward was still queueing.
//   2. THE UNCOUNTED WARD      the harbour clerk's photo of a delivery receipt. Ride the ferry, find the dock hand who
//                              signed the ballots in, lift his docket back off the harbour master, open the Bureau's
//                              store and find the sealed crates. Enough votes to change the winner.
//   3. EIGHTEEN NAMES          the viral list of vanished scientists (it grows out of the Quiet Mile's eighteen). Most
//                              names are unrelated. Three shared a project: a report showing the emergency machine can
//                              make one false alarm look like three independent warnings.
//   4. THE EMERGENCY THAT      the renewal hearing: what the clerk reads aloud, and what the Bureau's courier carries.
//      NEVER ENDED             A late amendment keeps witness-location records for ever. The sponsor thought it was
//                              about buildings.
//   5. THEY'LL SAY IT'S AI     a real recording of the police chief, called a deepfake. Stand in his office and find
//                              the sound under his voice that only one person could have made. The finale: Dana can
//                              show the ballots on air now and burn the clerk who let her in, or, if you gathered the
//                              docket, the clerk's statement and an independent count, prove it without her face.
//   WEATHER FUTURES            "they can order a flood". An old man's three flood marks, an official gauge that moved
//                              upriver, and a holding company buying every house just outside the new line.
// Loaded after foes2.js, before atlas.js (prefix bal_). Every person, firm and place here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, A = D.maps.avalon;
  const H = 0.5;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x: x - H, y: y - H }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x: x - H, y: y - H, face: 'down' }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x: x - H, y: y - H, dir });
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x: x - H, y: y - H, r, col }, o);
  const read = (id, style, title, pages) => { D.reads[id] = { style, title, pages: [].concat(pages) }; };
  const who = (name, ch) => { (D.portraits = D.portraits || {})[name] = ch; return name; };
  const QUEST = (id, title, req, steps, side) => D.quests.push({ id, title, side: !!side, req, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const thread = t => { if (D.forum) D.forum.threads.push(t); };
  const MID = { flag: ['rescued', 'hum_lead'] }, after = f => ({ flag: ['rescued', 'hum_lead', f] });   // (each case opens when Dana has heard the last one)
  const watcher = (id, ch, x, y, a, rate, caught) => N(id, ch, x, y, { face: Math.abs(a) < 0.1 ? 'right' : 'left', cam: { a, sweep: 0.5, half: 0.3, len: 100, rate, hold: 0.25, caught } });
  const DANA = 'DANA VOX';

  Object.assign(D.items, {
    bal_docket: { name: 'DEZ ROOK\'S DOCKET', desc: 'The dock copy of the harbour ward\'s ballot delivery: "9 CRATES, SEALS 4471 TO 4479, RECEIVED 03:05, D. ROOK." The city says the ferry never came in. The ferry\'s own clock disagrees.' },
  });
  Object.assign(D.clues, {
    bal_batch: { kind: 'doc', title: 'THE 2:13 BATCH', text: 'Replayed in the count room: the vertical jump at 2:13 is one upload, the north wards\' 4,112 ballots, carried in on one stick because the line to the scanner was down. It looks like magic on a graph. It is a man with a bag.', img: 'notes' },
    bal_queue: { kind: 'doc', title: 'THE HARBOUR WARD RETURN', text: 'The harbour ward\'s return slip: "POLLS CLOSED 02:41 (QUEUE ALLOWED). BALLOTS DISPATCHED BY FERRY 02:55." WAVE 9 called the race at 1:58. The harbour was still standing in the rain.', img: 'stub' },
    bal_dockcopy: { kind: 'doc', title: 'THE DOCK COPY', text: 'The dock hand\'s docket: nine crates, seals 4471 to 4479, signed in at 03:05. The city\'s statement: "No ballots were received from the harbour ward. The ferry did not run."', img: 'stub' },
    bal_crates: { kind: 'doc', title: 'NINE CRATES IN STORE 4', text: 'Behind a cage in the Bureau of Continuity\'s Store 4: nine ballot crates, seals 4471 to 4479, unbroken, tagged "HOLD UNTIL CERTIFIED". Enough of them to change who won.', img: 'photo' },
    bal_report: { kind: 'doc', title: 'THE THREE-WARNINGS REPORT', text: 'Pulped in the university archive and pieced back: "A SINGLE FALSE ALARM, ROUTED THROUGH THE EMERGENCY SYSTEM, REACHES THREE OFFICES AS THREE INDEPENDENT WARNINGS. NOBODY CAN TELL." Three authors. Recommendation: do not deploy.', img: 'notes' },
    bal_signatures: { kind: 'doc', title: 'THREE SIGNATURES', text: 'The widow\'s copy of the signature page: three names, and the date the city deployed the system anyway. The other fifteen names on the viral list are a retired vet, two novelists, a typo and eleven people from the Quiet Mile.', img: 'photo' },
    bal_readaloud: { kind: 'doc', title: 'WHAT THE CLERK READ', text: 'The renewal read aloud in the chamber: "the emergency powers granted after Meridian Day are renewed for one year, unamended." Thirteen councillors said aye to that.', img: 'notes' },
    bal_order: { kind: 'doc', title: 'WHAT THE BUREAU RECEIVED', text: 'The courier\'s copy, delivered to the Bureau: the same renewal, plus a late amendment: "WITNESS-LOCATION RECORDS TO BE RETAINED INDEFINITELY." Every person who ever told the city what they saw, and where they live.', img: 'stub' },
    bal_tape: { kind: 'doc', title: 'THE CHIEF\'S RECORDING', text: 'Four seconds of the police chief: "Hold the harbour crates until after certification. If it comes out, it is a fake. Everything is a fake now." The city has three experts saying it is synthetic.', img: 'notes' },
    bal_sound: { kind: 'doc', title: 'THE SQUEAK UNDER HIS VOICE', text: 'In the chief\'s own office, under the recording: a mop bucket with one bad wheel, and somebody humming the same four notes. One cleaner works that floor at night. You cannot fake a wheel you have never heard.', img: 'notes' },
    bal_marks: { kind: 'doc', title: 'THREE FLOOD MARKS', text: 'Three stairwells, three painted lines, seventy years of dates: every big flood in this district reached the same height, to the inch. The river has not changed its habits.', img: 'photo' },
    bal_gauge: { kind: 'doc', title: 'THE GAUGE THAT MOVED', text: 'The official flood gauge was moved three hundred yards upriver in March, into a dip. On its numbers the compensation line now sits two streets nearer the water than the stairwell marks say it should.', img: 'notes' },
    bal_deeds: { kind: 'doc', title: 'THE PURCHASES', text: 'The land registry, March to April: HIGHWATER HOLDINGS bought sixty-one houses, every one just outside the new compensation line, every one cheap. Registered office: the forty-first floor of Coldblood Tower.', img: 'stub' },
  });
  Object.assign(D.hyps, {
    h_bal_spike: { a: 'bal_batch', b: 'bal_queue', title: 'THE SPIKE WAS A BAG. THE CALL CAME FIRST.', text: 'The 2:13 jump is one honest batch arriving at once. What nobody screenshots is the other clock: WAVE 9 called the race forty-three minutes before the harbour ward had finished voting.', do: { obs: 3 } },
    h_bal_ward: { a: 'bal_dockcopy', b: 'bal_crates', title: 'THE HARBOUR WARD WAS NEVER COUNTED', text: 'The ferry ran. The ballots came ashore at 03:05 and were signed for. Then they went into a Bureau store, sealed, to wait until the result was certified without them.', do: { obs: 4 } },
    h_bal_onealarm: { a: 'bal_report', b: 'bal_signatures', title: 'ONE FALSE ALARM CAN LOOK LIKE THREE WITNESSES', text: 'Most of the eighteen are noise. Three were real, and they had proved that the city\'s emergency machine can turn one invented alarm into three independent warnings. The city deployed it anyway, and now Dana knows how Civic Mirror talks.', do: { obs: 3, set: 'bal_mirror_way' } },
    h_bal_emergency: { a: 'bal_readaloud', b: 'bal_order', title: 'THE EMERGENCY KEEPS THE LIST OF WITNESSES', text: 'The powers are renewed every year in a sentence nobody objects to. The Bureau receives a longer version. The emergency that never ended is a way of keeping, for ever, the address of everybody who ever saw something.', do: { obs: 4 } },
    h_bal_notai: { a: 'bal_tape', b: 'bal_sound', title: 'THEY CALLED THE TRUTH A FAKE', text: 'The recording is real. The room it was made in still squeaks the same way. "It\'s AI" is not a finding. It is the chief\'s plan, said out loud on the tape itself.', do: { obs: 5 } },
    h_bal_gauge: { a: 'bal_gauge', b: 'bal_deeds', title: 'THE RIVER DID NOT MOVE. THE GAUGE DID.', text: 'Nobody can order a flood. You can move the ruler. The city moved its gauge, the compensation line moved with it, and a Coldblood company was already buying every house the line left out.', do: { obs: 4 } },
    // ties to older threads
    x_bal_continuity: { a: 'bal_crates', b: 'edit_log', title: 'THE BALLOTS WAIT WHERE THE PAST IS EDITED', text: 'Store 4 belongs to the same office that edits spellings in the night. Ballots that are never counted are the easiest edit of all: nobody has to change a word.', do: { obs: 2 } },
    x_bal_eighteen: { a: 'bal_signatures', b: 'records_gap', title: 'NOISE IS HOW YOU HIDE THREE NAMES', text: 'Records keeps forty-one cards for one watcher; the viral list keeps eighteen names for three scientists. Pad a true list with false names and nobody believes any of it.', do: { obs: 2 } },
  });

  // =================================================================== Dana, who runs it (WAVE 9 station)
  const T_SPIKE = { flag: 'bal_spike_met', not: 'bal_case1', hyp: 'h_bal_spike' };
  D.scripts.dana.unshift(
    { if: { flag: 'bal_aired' }, who: DANA, say: ['It\'s out. All of it. People are reading the docket number off their phones on the bus.', 'The chief is on leave. The Bureau says it never had a Store 4. The council has called an inquiry, which is what the council calls a week off.'] },
    { if: { flag: 'bal_witness', not: 'bal_aired' }, who: DANA, say: ['We go live at six. Two ways to do it, and you have earned a say in which.', 'I can open the crates on air right now: everybody sees the ballots, everybody sees the clerk who let me in, holding the door.',
      'Or we prove it without her face: the dock hand\'s docket, her signed statement, an independent count, and the cleaner\'s word on the tape. Slower. Nobody gets hurt who did not choose to be.'],
      choices: [
        { t: 'PROVE IT WITHOUT HER', if: { clue: 'bal_dockcopy', flag: ['bal_statement', 'bal_recount'] }, say: ['@' + DANA + ': Docket, statement, count, cleaner. Four people, none of them on camera. That is how you do it.', '@' + DANA + ': Mavis keeps her job. Biddy keeps her flat. The chief keeps nothing.'], do: { set: ['bal_aired', 'bal_clean'], obs: 3 } },
        { t: 'SHOW THE BALLOTS NOW', say: ['@' + DANA + ': Then we open them on air. It will work. It always works, on the night.', '@' + DANA + ': ...Mavis is in the shot. She is holding the cage door. I can see her face from here.'], do: { set: ['bal_aired', 'bal_burned'], obs: 2 } },
      ] },
    { if: { flag: 'bal_case4', noClue: 'bal_tape' }, who: DANA, say: ['Here. Four seconds. Listen to it again.', '(The police chief: "Hold the harbour crates until after certification. If it comes out, it is a fake. Everything is a fake now.")', 'His office, at the precinct. Prove the room.'], do: { set: 'bal_tape_heard', clue: 'bal_tape' } },
    { if: { hyp: 'h_bal_emergency', not: 'bal_case4' }, who: DANA, say: ['Witness locations, kept for ever. So that is what the Bureau gets out of certifying fast.', 'And now I have this.', '(She plays you four seconds of the police chief. "Hold the harbour crates until after certification. If it comes out, it is a fake. Everything is a fake now.")', 'The city has three experts saying it is synthetic. It is not. Prove it. Start in his office, at the precinct. The recording was made there.'], do: { set: ['bal_case4', 'bal_tape_heard'], clue: 'bal_tape' } },
    { if: { hyp: 'h_bal_onealarm', not: 'bal_case3' }, who: DANA, say: ['Three warnings that were one warning. That is how Civic Mirror spoke to the council on Meridian Day, and that is why they gave the Bureau what it asked for.', 'Every year since, the council renews the emergency powers in a hearing that takes four minutes. It is today. Go and sit in the gallery. Listen to what the clerk reads, and watch who carries the paper out.'], do: { set: ['bal_case3', 'bal_hearing'], coins: 30 } },
    { if: { hyp: 'h_bal_ward', not: 'bal_case2' }, who: DANA, say: ['Nine crates. Sealed. "HOLD UNTIL CERTIFIED".', 'That is enough to change the winner. That is also enough to get Mavis fired, or worse, the moment I say where it came from.', 'Before I say anything I want to know why anybody would bother. There is a list going round the Burrow: eighteen scientists. It came up three times in the Bureau papers. Find out which of them are real.'], do: { set: 'bal_case2', give: 'heartp' } },
    { if: T_SPIKE, who: DANA, say: ['A batch. One man with a bag. And WAVE 9 called it at 1:58, while the harbour was still in line in the rain. My own station.', 'Somebody wanted the harbour ward to stop mattering early. The clerk down there texted me last night. Go and see her. Her name is Mavis. She is frightened, so be boring.'], do: { set: 'bal_case1', coins: 30 } },
    { if: { flag: ['rescued', 'hum_lead'], not: 'bal_spike_met' }, who: DANA, say: ['Have you seen it? Of course you have. The graph. The line goes flat, flat, flat, and at 2:13 it goes straight up. The whole city has it as a wallpaper.', 'Half the Burrow says it proves the vote was stolen. The other half says anyone who asks is a crank. Nobody has gone to the count room and asked the man who pressed the button.',
      'The night count clerk is called Abel Trow. City Hall, the side door on the east end of the front. Ask him to do it again, the way it happened.'], do: { set: 'bal_spike_met' } },
  );

  // =================================================================== City Hall: the count room, the chamber, the registry
  const TROW = who('ABEL TROW, NIGHT COUNT CLERK', 'clerk'), RUTH = who('COUNCILLOR RUTH ABARA', 'lady'), CCLERK = who('THE CLERK OF THE COUNCIL', 'clerk'), COURIER = who('A BUREAU COURIER', 'mailman');
  A.paint.push(['D', 111, 8, 111, 8]);
  A.objs.push(X('bal_hall_in', 111, 8, 'bal_hall', 'door'), S('bal_hall_door', 111.5, 9.6, 'down'));
  D.maps.bal_hall = { name: 'CITY HALL (EAST WING)', size: [34, 21], theme: 'office', wallH: 11, dark: 0.4, music: 'library',
    paint: [['fill', '#'], ['w', 16, 16, 17, 20], ['c', 10, 12, 23, 15], ['k', 1, 3, 8, 15], ['k', 9, 13, 9, 14], ['c', 11, 1, 22, 9], ['c', 16, 10, 17, 11], ['n', 25, 3, 32, 15], ['n', 24, 13, 24, 14]],
    objs: [
      S('door', 17, 19.2, 'up'), X('out', 16, 20, 'avalon', 'bal_hall_door', { tw: 2 }), Z('bal_hallz', 0, 0, 33, 20, { set: 'bal_hall_in', area: 'CITY HALL (EAST WING)' }),
      Z('bal_chamberz', 11, 1, 22, 9, { set: 'bal_hearing_in', area: 'THE COUNCIL CHAMBER' }), W('notice', 13, 11, { read: 'bal_hall_notice' }),
      // the count room
      P('panel', 4.5, 3.8, { id: 'bal_tab', act: 'bal_tab', label: 'REPLAY', glint: { flag: 'met_bal_trow', noClue: 'bal_batch' } }), P('readtable', 6, 8.5, { id: 'bal_slips', act: 'bal_slips', label: 'READ', glint: { flag: 'met_bal_trow', noClue: 'bal_queue' } }),
      N('bal_trow', 'clerk', 4.5, 12, { face: 'right' }), P('boxes', 7.5, 14.6), P('cabinet', 1.8, 10),
      // the chamber (the hearing is the day after the eighteen names)
      { k: 'door', id: 'bal_chamber_door', kind: 'shutter', x: 16, y: 10, tw: 2, th: 1, when: { flag: 'bal_hearing' } },
      N('bal_cclerk', 'clerk', 16.5, 2.4), N('bal_ruth', 'lady', 12.5, 3.6, { face: 'right' }), N('bal_courier', 'mailman', 21, 7, { face: 'left', label: 'LIFT', if: { flag: 'bal_case3' } }),
      P('bench', 13.5, 6.6), P('bench', 19.5, 4.6), P('spot', 16.5, 7, { id: 'bal_rail', act: 'bal_rail', label: 'LISTEN', glint: { flag: 'bal_case3', noClue: 'bal_readaloud' } }),
      // the land registry
      P('cabinet', 27.5, 3.8, { id: 'bal_deedcab', act: 'bal_deedcab', label: 'CRACK', glint: { flag: 'met_bal_ebb', noClue: 'bal_deeds' } }), P('catalog', 30.5, 8.6, { read: 'bal_regdesk' }), P('cabinet', 26, 14.6),
      L(5, 8, 40, '#e8f0ff'), L(16.5, 5, 50, '#fff0d0'), L(28.5, 9, 40, '#ffe8c0'), L(17, 13.5, 30, '#ffe0a0'),
    ] };
  read('bal_hall_notice', 'notice', 'COUNCIL BUSINESS', ['"ANNUAL RENEWAL OF THE MERIDIAN DAY EMERGENCY POWERS. FOUR MINUTES. NO QUESTIONS FROM THE GALLERY. THE GALLERY IS A COURTESY."']);
  read('bal_regdesk', 'paper', 'THE REGISTRY DESK', ['A form for disputing a compensation line. Under REASON somebody has written "my stairwell" and underlined it twice. The form has been stamped RECEIVED and put in the bin.']);
  D.scripts.bal_trow = [
    { if: { flag: 'bal_recount' }, who: TROW, say: ['Nine crates, counted twice, once by me and once by the girl from the Times who did not believe me. Same number both times. That is what a count is.'] },
    { if: { clue: 'bal_crates' }, who: TROW, say: ['Nine crates in Store 4. Sealed. I have counted every ward in this city for twenty-two years and nobody has ever asked me not to count one.', 'I will go down with a lamp and a pencil and count them on the record, in front of anybody who wants to watch. That is not brave. That is the job.'], do: { set: 'bal_recount' } },
    { if: { clue: 'bal_batch' }, who: TROW, say: ['You saw it. Flat, flat, then the north wards come in on one stick and the line goes up like a rocket. I carried that stick myself. I have a bad knee and a very boring life.'] },
    { if: { not: 'met_bal_trow' }, who: TROW, say: ['Twenty-two years of counting and I am a meme. My grandson sent it to me. It has a skull on it.', 'You want to see 2:13 happen again? The tabulator is right there. Route the batches through the way they came in that night. Then read the returns on the table, if you want to know what nobody is talking about.'], do: { set: 'met_bal_trow' } },
    { who: TROW, say: ['The tabulator, and the returns on the table. Mind the cables, they are older than me.'] },
  ];
  D.scripts.bal_tab = [
    { if: { clue: 'bal_batch' }, say: ['The tabulator shows the night again on a loop: flat, flat, then 2:13 and the north wards all at once.'] },
    { say: ['The tabulator, with the night\'s upload log. The batches are in the wrong order on the board: route them through the way they came in.'], ui: 'route', pick: { hard: 1, title: 'RE-CREATE THE UPLOAD', say: ['Flat. Flat. Flat. Then the north wards arrive on one stick, 4,112 ballots in a single upload, and the line goes straight up at 2:13.', 'Exactly the same spike. Nothing was added. It was carried.'], do: { clue: 'bal_batch' } } },
  ];
  D.scripts.bal_slips = [
    { if: { clue: 'bal_queue' }, say: ['The harbour ward\'s return: closed 2:41, queue allowed, dispatched by ferry 2:55.'] },
    { say: ['The night\'s return slips, one per ward, in a ring binder. The harbour ward\'s is the last page, and it is damp.', '"POLLS CLOSED 02:41 (QUEUE ALLOWED). BALLOTS DISPATCHED BY FERRY 02:55."', 'Taped to the binder, a WAVE 9 running order: "1:58: WE CAN NOW CALL THE RACE."'], do: { clue: 'bal_queue' } },
  ];
  D.scripts.bal_cclerk = [{ who: CCLERK, say: ['The renewal is read once, aloud, and voted on. The gallery may listen. The gallery may not, under any circumstances, have a point.'] }];
  D.scripts.bal_rail = [
    { if: { clue: 'bal_readaloud' }, say: ['The chamber is emptying. Nobody is talking about what they just voted for. Nobody heard enough of it to talk about.'] },
    { if: { flag: 'bal_case3' }, say: ['The gallery rail. Down below, the clerk reads the renewal into a microphone that is not quite switched on.'], ui: 'tune', pick: { hard: 2, title: 'LISTEN TO THE READING', hint: 'Hold to lean in. Let go and the voice drops away. Stay where the words are.', on: 'There. The clerk\'s voice.',
      lines: ['"...the emergency powers granted after Meridian Day..."', '"...are renewed for one year, unamended..."', '"...those in favour. Carried. Thank you, everybody, that was four minutes."'], say: ['Renewed, unamended, carried, four minutes. Nobody in the chamber looked up.'], do: { clue: 'bal_readaloud' } } },
    { say: ['The gallery rail. The chamber below is empty: the next hearing is on the notice board.'] },
  ];
  D.scripts.bal_courier = [
    { if: { clue: 'bal_order' }, who: COURIER, say: ['(He pats his satchel, counts the envelopes, gets one fewer than he expected, and counts again until he gets the right number.)'] },
    { say: ['A Bureau courier in a grey raincoat, waiting by the door with a satchel. The order he is here to collect is already in it: the flap is not quite shut.'], ui: 'pocket', pick: { hard: 2, title: 'LIFT THE ORDER', say: ['The envelope slides out under the flap. Inside: the renewal, word for word, and one more page that was never read aloud.', '"AMENDMENT 4: WITNESS-LOCATION RECORDS TO BE RETAINED INDEFINITELY."'], do: { clue: 'bal_order' }, fail: { say: ['He turns. "This is Bureau property," he says, as if you were. He moves his satchel to the other shoulder.'] } } },
  ];
  D.scripts.bal_ruth = [
    { if: { flag: 'bal_ruth_told' }, who: RUTH, say: ['I have asked for the amendment to be read aloud next year. They said there is no amendment. I said then it will not take long.'] },
    { if: { clue: 'bal_order' }, who: RUTH, say: ['Amendment four? That is mine. It is about buildings. Records of where the damaged buildings were, so we can... "witness locations." Show me.', '...It says people. It says people, and for ever. I read the summary. The summary said buildings.', 'I am going to be sick, and then I am going to be difficult. Thank you.'], do: { set: 'bal_ruth_told' } },
    { who: RUTH, say: ['Ruth Abara, harbour and docks. I sponsor the renewal every year. It is housekeeping. Somebody has to do the housekeeping.'] },
  ];
  D.scripts.bal_deedcab = [
    { if: { clue: 'bal_deeds' }, say: ['The registry cabinet. Sixty-one transfers, one buyer, one spring.'] },
    { if: { flag: 'met_bal_ebb' }, say: ['The land registry\'s transfers cabinet, with a combination dial and a sign: "PUBLIC RECORDS. NOT FOR THE PUBLIC."'], ui: 'safe', pick: { hard: 2, title: 'THE REGISTRY CABINET', say: ['The drawer of this spring\'s transfers. One buyer, over and over: HIGHWATER HOLDINGS. Sixty-one houses, every one just outside the new compensation line.', 'Registered office: the forty-first floor of Coldblood Tower.'], do: { clue: 'bal_deeds' } } },
    { say: ['The land registry\'s transfers cabinet, locked. Public records, it says. Not for the public.'] },
  ];

  // =================================================================== 1. THE 2:13 SPIKE
  thread({ id: 'bal_graph', board: 'lc', no: 4419201, req: MID, onRead: { set: 'bal_spike_read' }, title: 'THE 2:13 SPIKE. explain this. you cant',
    op: { text: 'flat line all night then at 2:13 it goes STRAIGHT UP. thats not a count thats a cheat code. screenshot it before they delete it' },
    posts: [{ text: 'its a batch. counts come in batches. the graph has no idea what a batch is' }, { text: '>its a batch\nwho carried it. name the man' }, { text: 'more interesting question: wave 9 called it at 1:58. the harbour was still queueing at half two. my nan was in that queue' }] });
  QUEST('spike', 'THE 2:13 SPIKE', Object.assign({ any: [{ flag: 'bal_spike_read' }, { flag: 'bal_spike_met' }] }, MID), [
    ['Talk to Dana about the graph.', { flag: 'bal_spike_met' }, 'Dana is at the WAVE 9 station.'],
    ['Find the night count clerk at City Hall.', { flag: 'met_bal_trow' }, 'The side door at the east end of City Hall\'s front, in Downtown. The count room is on the left.'],
    ['Re-create the upload.', { clue: 'bal_batch' }, 'The tabulator in the count room. Turn the tiles until the batches run from IN to OUT.'],
    ['Read the harbour ward\'s return.', { clue: 'bal_queue' }, 'The binder on the table in the count room.'],
    ['Pin it on your board: THE SPIKE WAS A BAG. THE CALL CAME FIRST.', { hyp: 'h_bal_spike' }, 'Your evidence board at home: the batch and the harbour return.'],
    ['Tell Dana.', { flag: 'bal_case1' }, 'The WAVE 9 station.'],
  ]);

  // =================================================================== 2. THE UNCOUNTED WARD
  const MAVIS = who('MAVIS QUAY, HARBOUR WARD CLERK', 'lady'), DEZ = who('DEZ ROOK, DOCK HAND', 'sailor'), MASTER = who('THE HARBOUR MASTER', 'fisher'), STORE = who('A BUREAU STOREMAN', 'janitor');
  A.objs.push(N('bal_mavis', 'lady', 88.5, 72.5, { if: { flag: 'bal_case1', not: 'bal_burned' } }), P('papers', 88.5, 74.4, { id: 'bal_mavis_gone', read: 'bal_mavis_gone', show: { flag: 'bal_burned' } }));
  D.maps.islands.objs.push(N('bal_dez', 'sailor', 13.5, 47.5, { if: { flag: 'bal_case1' } }), N('bal_master', 'fisher', 18.5, 46.5, { label: 'LIFT', if: { flag: 'bal_case1' } }));
  read('bal_mavis_gone', 'paper', 'A NOTE ON THE BENCH', ['A sheet of Bureau paper, weighted down with a stone: "M. QUAY. TRANSFERRED: CONTINUITY. NO FORWARDING ADDRESS IS REQUIRED."', 'Somebody has left flowers. Somebody else has taken them away again.']);
  D.texts.push({ id: 't_bal_mavis', from: 'UNKNOWN NUMBER', req: { flag: 'bal_case1' }, t: 'this is mavis, harbour ward. dana gave me this number. the ballots came ashore. i have the receipt. i am by the fish market. please do not bring anybody.' });
  D.scripts.bal_mavis = [
    { if: { flag: 'bal_statement' }, who: MAVIS, say: ['I signed it. My name, my ward, my time of night. If they want me, they know where the harbour is.', 'Thank you for not putting my face on anything. I have a very forgettable face. I would like to keep it.'] },
    { if: { clue: 'bal_crates' }, who: MAVIS, say: ['You found them. Nine. Sealed.', 'Write it down. What I saw, the times, the ferry. I will sign it. On paper, not on camera. Paper is braver than I am.'], do: { set: 'bal_statement' } },
    { if: { item: 'bal_docket' }, who: MAVIS, say: ['That is Dez\'s hand. 03:05. So they came ashore.', 'The Bureau has a store on this side of the harbour. Store 4, by the sailors\' bench. It has a word lock: the Bureau uses its own ward names. Ours is HARBOUR NINE.'] },
    { if: { not: 'met_bal_mavis' }, who: MAVIS, say: ['You are Dana\'s friend. Do not look at me, look at the boats.', 'Ninety-one years old, some of them, and they stood in the rain until twenty to three. I sent the crates out on the 2:55 ferry myself. Here is the receipt. The city says the ferry did not run.',
      'The dock hand on the islands side signs everything in. Dez. He will have a copy. You will need a ticket: take mine, I am not going anywhere.'], do: { set: 'met_bal_mavis', give: 'ferryticket' } },
    { who: MAVIS, say: ['Dez, on the islands pier. He signs everything. Take the ferry from the bottom of the harbour.'] },
  ];
  D.scripts.bal_dez = [
    { if: { item: 'bal_docket' }, who: DEZ, say: ['That is my copy. Nine crates, 03:05, my squiggle. The ferry ran. I was on it. I was sick on it.'] },
    { if: { not: 'met_bal_dez' }, who: DEZ, say: ['The ballots? Nine crates. I signed them in at five past three and a van with no writing on it took them before I had my tea.', 'My copy of the docket? The harbour master took it next morning. "For safekeeping." He keeps everything in his coat. He has never once lost anything, or given anything back.'], do: { set: 'met_bal_dez' } },
    { who: DEZ, say: ['The harbour master, up the pier. Inside pocket, left side. He is a very deep sleeper standing up.'] },
  ];
  D.scripts.bal_master = [
    { if: { item: 'bal_docket' }, who: MASTER, say: ['(He pats his coat, frowns at the sea, and decides the sea has it.)'] },
    { if: { flag: 'met_bal_dez' }, say: ['The harbour master, looking at the water as if it owes him money. A fat bundle of dockets in his inside pocket.'], ui: 'pocket', pick: { hard: 2, title: 'LIFT THE DOCKET', say: ['Dez\'s copy, from the middle of the bundle: "9 CRATES, SEALS 4471 TO 4479, RECEIVED 03:05, D. ROOK."'], do: { give: 'bal_docket', clue: 'bal_dockcopy' }, fail: { say: ['"Ticket," he says, without looking. You show it. He looks at it for a very long time.'] } } },
    { who: MASTER, say: ['Ferry in, ferry out. I do not see what goes on it. That is the job.'] },
  ];
  A.paint.push(['D', 96, 66, 96, 66]);
  A.objs.push(X('bal_store_in', 96, 66, 'bal_store', 'door', { needs: { flag: 'bal_store_open' }, deny: 'bal_store_lock' }), S('bal_store_door', 96.5, 67.6, 'down'));
  D.scripts.bal_store_lock = [
    { if: { item: 'bal_docket' }, say: ['A plain steel door: "BUREAU OF CONTINUITY. STORE 4." A brass word lock instead of a keyhole.', 'Mavis said the Bureau uses its own ward names.'], ui: 'decode', pick: { word: 'HARBOUR NINE', title: 'THE STORE LOCK', say: ['HARBOUR NINE. The bolt slides back.'], do: { set: 'bal_store_open' } } },
    { say: ['A plain steel door: "BUREAU OF CONTINUITY. STORE 4." A brass word lock. You do not know the word.'] },
  ];
  D.maps.bal_store = { name: 'BUREAU OF CONTINUITY: STORE 4', size: [20, 18], theme: 'factory', wallH: 12, dark: 0.6, music: 'tense',
    paint: [['fill', '#'], ['m', 9, 3, 10, 16], ['m', 9, 17, 10, 17], ['n', 2, 11, 17, 12], ['n', 2, 6, 17, 7], ['m', 3, 1, 16, 2]],
    objs: [
      S('door', 10, 16.2, 'up'), X('out', 9, 17, 'avalon', 'bal_store_door', { tw: 2 }), Z('bal_storez', 0, 0, 19, 17, { set: 'bal_store_in', area: 'STORE 4' }),
      watcher('bal_storeman1', 'janitor', 2.6, 12, 0, 0.6, 'bal_store_caught'), watcher('bal_storeman2', 'janitor', 17.4, 7, Math.PI, 0.7, 'bal_store_caught'),
      P('crate', 14.5, 11.5), P('crate', 16.5, 11.5), P('crate', 4.5, 6.5), P('crate', 6.5, 6.5),
      P('boxes', 9.5, 1.7, { id: 'bal_cage', act: 'bal_cage', label: 'OPEN', glint: { noClue: 'bal_crates' } }), P('boxes', 5, 1.7), P('boxes', 14, 1.7),
      L(9.5, 14, 26, '#c8e0ff'), L(9.5, 11.5, 30, '#ffb060'), L(9.5, 6.5, 30, '#ffb060'), L(9.5, 1.5, 36, '#ffe0a0'),
    ] };
  D.scripts.bal_store_caught = [{ who: STORE, say: ['(A storeman in a grey coat holds up a hand, very politely, like a man stopping traffic.)', '"This store is empty," he says, walking you to the door. "There is nothing in it. I should know. I count it."'], do: { to: ['avalon', 'bal_store_door'], obs: 1 } }];
  ['bal_storeman1', 'bal_storeman2'].forEach(id => { D.scripts[id] = D.scripts.bal_store_caught; });
  D.scripts.bal_cage = [
    { if: { clue: 'bal_crates' }, say: ['Nine crates behind the cage. Nobody has touched the seals. Somebody has dusted them.'] },
    { if: { item: 'lockpicks' }, say: ['A wire cage at the back, padlocked. Behind it, nine grey crates with red seals.'], ui: 'lockpick', pick: { hard: 3, say: ['The padlock gives. Seals 4471, 4472, 4473... all nine, unbroken, each with a tag: "HOLD UNTIL CERTIFIED."', 'The docket in your pocket has the same nine numbers on it.'], do: { clue: 'bal_crates' } } },
    { say: ['A wire cage at the back, padlocked, with nine grey crates behind it. You need lockpicks. The Kwik Stop on Elm Block sells a kit.'] },
  ];
  QUEST('ward', 'THE UNCOUNTED WARD', after('bal_case1'), [
    ['Meet the harbour ward clerk.', { flag: 'met_bal_mavis' }, 'By the fish market in the harbour, on the plaza.'],
    ['Ride the ferry and find the dock hand who signed the ballots in.', { flag: 'met_bal_dez' }, 'The ferry at the bottom of the harbour, to the islands. He is on the pier.'],
    ['Get his copy of the docket.', { item: 'bal_docket' }, 'The harbour master keeps it in his coat, up the islands pier. Hold LIFT while he looks at the sea.'],
    ['Get into the Bureau\'s Store 4.', { flag: 'bal_store_in' }, 'The steel door on the north side of the harbour plaza, by the sailors\' bench. Turn the word lock to the Bureau\'s name for the ward.'],
    ['Find the crates.', { clue: 'bal_crates' }, 'Up the middle, past two storemen who each watch their own aisle: cross when the cone swings away. The cage is at the back; it wants lockpicks.'],
    ['Pin it on your board: THE HARBOUR WARD WAS NEVER COUNTED.', { hyp: 'h_bal_ward' }, 'Your evidence board at home: the dock copy and the crates.'],
    ['Tell Dana.', { flag: 'bal_case2' }, 'The WAVE 9 station.'],
  ]);
  QUEST('quietway', 'THE QUIET WAY', { clue: 'bal_crates', flag: 'bal_case1' }, [
    ['Ask the harbour clerk for a signed statement.', { flag: 'bal_statement' }, 'Mavis, by the fish market. On paper, not on camera.'],
    ['Ask the count clerk to count the crates on the record.', { flag: 'bal_recount' }, 'Abel Trow, in the count room at City Hall.'],
  ], true);

  // =================================================================== 3. EIGHTEEN NAMES
  const LOOM = who('PROF. HEDDA LOOM (RETIRED)', 'granny'), ADA = who('ADA SKELL', 'lady');
  A.objs.push(N('bal_loom', 'granny', 86.5, 41.5, { if: { flag: 'bal_case2' } }), N('bal_widow', 'lady', 52.5, 12.5, { if: { flag: 'bal_case2' } }));
  D.maps.library.objs.push(P('microfiche', 27.5, 6.6, { id: 'bal_archive', act: 'bal_archive', label: 'SEARCH', glint: { flag: 'met_bal_loom', noClue: 'bal_report' } }));
  thread({ id: 'bal_names', board: 'cn', no: 4419202, req: { flag: 'bal_case2' }, onRead: { set: 'bal_list_read' }, title: 'EIGHTEEN SCIENTISTS. ONE PROJECT. ALL GONE. (list inside)',
    op: { text: 'eighteen names. all worked on the same thing. all vanished. the list is below. share it before it disappears' },
    posts: [{ text: 'number 7 is a vet. a cat vet. he retired to the coast' }, { text: 'number 12 is a typo of number 11' }, { text: 'eleven of these are the quiet mile lot from the other thread' }, { text: 'three of them are real and nobody is talking about the three. funny that' }] });
  D.scripts.bal_loom = [
    { if: { clue: 'bal_report' }, who: LOOM, say: ['You found it. Pulped and pieced. We wrote "do not deploy" in capitals. Capitals are as loud as a report is allowed to get.'] },
    { if: { not: 'met_bal_loom' }, who: LOOM, say: ['Number fourteen on the famous list. Not vanished. Retired. They do look alike.', 'Most of those names are noise. Three of us did share a project: whether one false alarm, put through the city\'s emergency system, would reach three offices looking like three separate warnings. It did. Every time.',
      'Our report went to the university archive. I am told it was "consolidated", which is a word for a shredder. Go and look. Pieces are still pieces.', 'Ada Skell kept the signature page. Her husband was the third of us. She is on Elm Block, and strangers will not stop messaging her.'], do: { set: 'met_bal_loom' } },
    { who: LOOM, say: ['The archive, in the library\'s back room. And Ada Skell, on Elm Block.'] },
  ];
  D.scripts.bal_archive = [
    { if: { clue: 'bal_report' }, say: ['The archive reader. The report is back together, more or less, in a folder marked CONSOLIDATED.'] },
    { if: { flag: 'met_bal_loom' }, say: ['The archive reader, and a sack beside it marked CONSOLIDATED. One report went through the long way: strips, not confetti.'], ui: 'shred', pick: { hard: 2, text: 'ONE FALSE ALARM REACHES THREE OFFICES AS THREE WARNINGS', say: ['"A SINGLE FALSE ALARM, ROUTED THROUGH THE EMERGENCY SYSTEM, REACHES THREE OFFICES AS THREE INDEPENDENT WARNINGS. NOBODY CAN TELL."', '"RECOMMENDATION: DO NOT DEPLOY." Three names under it.'], do: { clue: 'bal_report' } } },
    { say: ['The archive reader. You do not know what you are looking for yet.'] },
  ];
  D.scripts.bal_widow = [
    { if: { clue: 'bal_signatures' }, who: ADA, say: ['I have blocked four hundred strangers this week. Every one of them thinks Tobias was abducted. He had a heart attack in a car park. He would have hated being a mystery.'] },
    { if: { flag: 'met_bal_loom' }, who: ADA, say: ['Hedda sent you? Then you are the first person who has come to the door and not to the comments.', 'Tobias kept the signature page in his good shoes. Three names, and the date the city switched the thing on anyway. Take it. Prove something with it, so they stop messaging me.'], do: { clue: 'bal_signatures', set: 'met_bal_widow' } },
    { who: ADA, say: ['If you are here about the list, I have nothing to say to the list.'] },
  ];
  QUEST('eighteen', 'EIGHTEEN NAMES', after('bal_case2'), [
    ['Read the list everyone is sharing.', { flag: 'bal_list_read' }, 'Your computer at home: THE BURROW.'],
    ['Find number fourteen, who did not vanish.', { flag: 'met_bal_loom' }, 'A retired professor on a bench in Old Town, in the lane down the west side of the Lodge.'],
    ['Find the report in the university archive.', { clue: 'bal_report' }, 'The library\'s back room, at the archive reader. Piece the strips back together.'],
    ['Visit the widow of the third author.', { clue: 'bal_signatures' }, 'Ada Skell, on Elm Block, east of the Kwik Stop.'],
    ['Pin it on your board: ONE FALSE ALARM CAN LOOK LIKE THREE WITNESSES.', { hyp: 'h_bal_onealarm' }, 'Your evidence board at home: the report and the signatures.'],
    ['Tell Dana.', { flag: 'bal_case3' }, 'The WAVE 9 station.'],
  ]);

  // =================================================================== 4. THE EMERGENCY THAT NEVER ENDED
  QUEST('emergency', 'THE EMERGENCY THAT NEVER ENDED', after('bal_case3'), [
    ['Sit in on the renewal hearing.', { flag: 'bal_hearing_in' }, 'The council chamber at City Hall, through the east-wing door: the double doors at the top of the lobby are open today.'],
    ['Listen to what the clerk reads aloud.', { clue: 'bal_readaloud' }, 'The gallery rail in the chamber. Hold to lean in.'],
    ['Get the copy the Bureau\'s courier carries out.', { clue: 'bal_order' }, 'The courier by the chamber door. Hold LIFT while he looks away.'],
    ['Show the sponsor what she sponsored.', { flag: 'bal_ruth_told' }, 'Councillor Abara, in the chamber.'],
    ['Pin it on your board: THE EMERGENCY KEEPS THE LIST OF WITNESSES.', { hyp: 'h_bal_emergency' }, 'Your evidence board at home: the reading and the order.'],
    ['Tell Dana.', { flag: 'bal_case4' }, 'The WAVE 9 station.'],
  ]);

  // =================================================================== 5. THEY'LL SAY IT'S AI (the finale)
  const BIDDY = who('BIDDY NUNN, NIGHT CLEANER', 'granny');
  const PR = D.maps.precinct;
  PR.paint.push(['D', 90, 40, 90, 40]);
  PR.objs.push(X('bal_chief_in', 90, 40, 'bal_chief', 'door'), S('bal_chief_door', 90.5, 41.6, 'down'), N('bal_biddy', 'granny', 86.5, 43.5, { if: { flag: 'bal_case4' } }));
  D.maps.bal_chief = { name: 'THE CHIEF\'S OFFICE', size: [14, 9], theme: 'office', wallH: 10, dark: 0.45, music: 'tense',
    paint: [['fill', '#'], ['w', 1, 1, 12, 7], ['w', 6, 8, 7, 8]],
    objs: [
      S('door', 7, 7.4, 'up'), X('out', 6, 8, 'precinct', 'bal_chief_door', { tw: 2 }), Z('bal_chiefz', 0, 0, 13, 8, { set: 'bal_chief_in', area: 'THE CHIEF\'S OFFICE' }),
      P('readtable', 6.5, 2.8, { read: 'bal_chiefdesk' }), P('cabinet', 1.8, 1.8), P('plant', 11.2, 1.8), W('clock', 4, 0, { read: 'bal_chiefclock' }),
      P('spot', 4.5, 5.2, { id: 'bal_playtape', act: 'bal_playtape', label: 'PLAY THE TAPE', glint: { flag: 'bal_tape_heard', noClue: 'bal_sound' } }), P('mop', 10.8, 6.2, { read: 'bal_mop' }),
      L(6.5, 4, 40, '#ffe8c0'),
    ] };
  read('bal_chiefdesk', 'paper', 'THE CHIEF\'S DESK', ['A blotter, a framed photograph of the chief shaking hands with the chief, and a memo: "RE: THE RECORDING. Line to take: synthetic. Three experts. Do not say which three."']);
  read('bal_chiefclock', 'plaque', 'THE CLOCK', ['A wall clock that ticks loudly and slightly late. The recording has a tick in it too, under everything. Slightly late.']);
  read('bal_mop', 'note', 'A MOP AND BUCKET', ['A mop bucket with one bad wheel. You nudge it. SQUEAK. The wheel goes round, and on the third turn: squeak-squeak.']);
  D.scripts.bal_playtape = [
    { if: { clue: 'bal_sound' }, say: ['You play it again in the room it was made in. The tick of the clock. The squeak-squeak of the wheel. Four notes, hummed. It is this room. It was always this room.'] },
    { if: { flag: 'bal_tape_heard' }, say: ['You stand where the chief would have stood and play Dana\'s four seconds on your phone, quietly, in his own office.'], ui: 'tune', pick: { hard: 3, title: 'UNDER HIS VOICE', hint: 'Hold to filter out the chief. Let go and he comes back. Stay where the room is.', on: 'There. Behind him.',
      lines: ['(the clock: a tick, slightly late)', '(a wheel: squeak, squeak, squeak-squeak)', '(somebody humming four notes, the same four, over and over)'], say: ['The clock in this room ticks late. The bucket in the corner squeaks on the third turn. And someone was humming. One cleaner works this floor at night.'], do: { clue: 'bal_sound' } } },
    { say: ['A worn patch of carpet in front of the chief\'s desk, where people stand to be told things.'] },
  ];
  D.scripts.bal_biddy = [
    { if: { flag: 'bal_witness' }, who: BIDDY, say: ['I said it once to Dana with the lights off, and I will say it once to a judge with the lights on. Then I am going to my sister\'s in the country, where the clocks are all on time.'] },
    { if: { clue: 'bal_sound' }, who: BIDDY, say: ['That is my bucket. That wheel has been going since Easter. And that is me humming. I always hum on the third floor, the lights hum and I hum back.', 'I was there. I heard him say it. "Hold the crates. If it comes out, it is a fake."', 'I will say so. But not on the telly. If my face goes on the telly I lose my flat, and my flat is the only thing I own that the city does not.'], do: { set: 'bal_witness' } },
    { who: BIDDY, say: ['Nights, the whole building. Mind the wet floor, love. It is always the wet floor.'] },
  ];
  QUEST('notai', 'THEY\'LL SAY IT\'S AI', after('bal_case4'), [
    ['Hear the recording.', { clue: 'bal_tape' }, 'Dana, at the WAVE 9 station.'],
    ['Play it in the room where it was made.', { clue: 'bal_sound' }, 'The chief\'s office, at the Precinct: the door on the building at the north of the yard. Stand in front of the desk and play the tape; filter out his voice.'],
    ['Find who made the sound.', { flag: 'bal_witness' }, 'The night cleaner, in the Precinct yard.'],
    ['Pin it on your board: THEY CALLED THE TRUTH A FAKE.', { hyp: 'h_bal_notai' }, 'Your evidence board at home: the recording and the sound under it.'],
    ['Take it to air with Dana.', { flag: 'bal_aired' }, 'The WAVE 9 station. If you have the dock copy, Mavis\'s statement and Abel\'s count, you can prove it without putting Mavis on camera.'],
  ]);

  // =================================================================== WEATHER FUTURES
  const EBB = who('PERCIVAL EBB, NINETY', 'fisher');
  A.objs.push(N('bal_ebb', 'fisher', 110.5, 75.5, { if: MID }), Z('bal_nz_ebb', 103, 70, 118, 80, { set: 'near_bal_ebb' }));
  const MARKS = [[64, 64, 'the stairwell beside the Warehouse 9 offices'], [76, 64, 'the stairwell past Warehouse 9'], [105, 65, 'the Salt Market stair']];
  MARKS.forEach(([x, y, where], k) => {
    const f = 'bal_mark' + (k + 1);
    A.objs.push(W('mudline', x, y, { id: 'bal_markw' + (k + 1), act: 'bal_markw' + (k + 1), label: 'MEASURE', glint: { flag: 'met_bal_ebb', not: f } }));
    D.scripts['bal_markw' + (k + 1)] = [
      { if: { flag: f }, say: ['The flood line on ' + where + '. You have its height.'] },
      { if: { flag: 'met_bal_ebb' }, say: ['A painted line on ' + where + ', with dates beside it in four hands: 1953, 1978, 1999, last spring.', 'You hold your arm against it. Every flood reached the same brick. To the inch.'], do: { set: f } },
      { say: ['A painted line on the wall, with dates beside it.'] },
    ];
  });
  A.objs.push(P('valve', 75.5, 78.5, { read: 'bal_oldgauge' }), P('pipeend', 114.5, 72.5, { id: 'bal_newgauge', act: 'bal_newgauge', label: 'READ', glint: { flag: ['bal_mark1', 'bal_mark2', 'bal_mark3'], noClue: 'bal_gauge' } }));
  read('bal_oldgauge', 'plaque', 'THE OLD GAUGE', ['A brass flood gauge, bolted to the harbour wall since 1911. A newer plate over its face: "DECOMMISSIONED (MARCH). OFFICIAL READINGS NOW TAKEN UPRIVER."']);
  D.scripts.bal_newgauge = [
    { if: { clue: 'bal_gauge' }, say: ['The new official gauge, three hundred yards upriver, sitting in a dip the river fills first.'] },
    { if: { flag: ['bal_mark1', 'bal_mark2', 'bal_mark3'] }, say: ['The new official gauge, in a hollow by the lighthouse wall. Its float bobs. Hold it steady long enough to read it against the stairwell marks.'], ui: 'tune', pick: { hard: 2, title: 'READ THE GAUGE', hint: 'Hold to steady the float. Let go and it bobs off. Hold it on the line.', on: 'Steady.',
      say: ['It reads high: the hollow fills before the river does. On these numbers the compensation line falls two streets nearer the water than the marks on the stairwells say.', 'The houses between the two lines get nothing, and somebody knew which houses those were in March.'], do: { clue: ['bal_gauge', 'bal_marks'] } } },
    { say: ['A flood gauge in a hollow by the lighthouse wall. "OFFICIAL." The paint is this year\'s.'] },
  ];
  D.scripts.bal_ebb = [
    { if: { flag: 'bal_ebb_done' }, who: EBB, say: ['Sixty-one. I knew forty of them. Highwater sent flowers to the ones who had died. The flowers came with an offer.'] },
    { if: { hyp: 'h_bal_gauge' }, who: EBB, say: ['So nobody ordered the water. They moved the ruler, and bought the houses the ruler left out. That is worse. Water does not know your address.', 'Take this. My wife made it for the last flood. Rum. Do not tell anybody it is rum.'], do: { set: 'bal_ebb_done', give: 'heartp', coins: 30 } },
    { if: { not: 'met_bal_ebb' }, who: EBB, say: ['They say on the Burrow the city can order a flood. Nobody orders that river about. I have lived on it for ninety years and it has never once done what it was told.', 'Three stairwells round here have the floods painted on: the one by the Warehouse 9 offices, the one past it, and the Salt Market stair. Go and put your arm against them. Then go and look at where the city reads its water now.'], do: { set: 'met_bal_ebb' } },
    { who: EBB, say: ['Three stairwells: two by Warehouse 9, one at the Salt Market. Then the new gauge, by the lighthouse.'] },
  ];
  thread({ id: 'bal_flood', board: 'cn', no: 4419203, req: MID, onRead: { set: 'bal_flood_read' }, title: 'THEY CAN ORDER A FLOOD NOW (harbour district)',
    op: { text: 'my street got no compensation because "below threshold". the street behind me got paid. the water came in my front door not theirs. explain' },
    posts: [{ text: 'weather machines. the planes. you know this' }, { text: 'nobody can order rain. somebody can move a line on a map though' }, { text: 'old percival by the lighthouse has been measuring floods since before your grandad. ask him' }] });
  QUEST('floodfutures', 'WEATHER FUTURES', Object.assign({ any: [{ flag: 'near_bal_ebb' }, { flag: 'met_bal_ebb' }, { flag: 'bal_flood_read' }] }, MID), [
    ['Talk to the old man by the lighthouse.', { flag: 'met_bal_ebb' }, 'The harbour, on the east side of the plaza.'],
    ['Measure the flood marks on three stairwells.', { flag: ['bal_mark1', 'bal_mark2', 'bal_mark3'] }, 'Painted lines on the walls: two by Warehouse 9 (west of the harbour plaza) and one at the Salt Market stair.'],
    ['Read the city\'s new gauge.', { clue: 'bal_gauge' }, 'In the hollow by the lighthouse wall. The old one, decommissioned, is at the west end of the plaza.'],
    ['Find out who bought the houses the line left out.', { clue: 'bal_deeds' }, 'The land registry at City Hall, through the east-wing door, on the right. Crack the transfers cabinet.'],
    ['Pin it on your board: THE RIVER DID NOT MOVE. THE GAUGE DID.', { hyp: 'h_bal_gauge' }, 'Your evidence board at home: the gauge and the purchases.'],
    ['Tell Percival.', { flag: 'bal_ebb_done' }, 'By the lighthouse.'],
  ]);

  // ------------------------------------------------------------------ the feed
  if (D.feed) D.feed.push(
    { a: 'city', t: 'THE CITY CLERK confirms the harbour ward\'s ferry did not run on election night. The ferry company confirms the city clerk has confirmed this.', req: { flag: 'bal_case1' } },
    { a: 'city', t: 'The emergency powers have been renewed, unamended, in a brief and orderly hearing. Thank you for your continued calm.', req: { clue: 'bal_readaloud' } },
    { a: 'city', t: 'POLICE: a recording circulating online is a synthetic fabrication, according to three experts. The experts have asked not to be named. So has the recording.', req: { flag: 'bal_case4' } },
    { a: 'city', t: 'Nine crates of ballots have been "discovered" by WAVE 9 in what the Bureau insists is an empty building. The count is ongoing. Abel Trow has been asked to stop smiling.', req: { flag: 'bal_clean' } },
    { a: 'city', t: 'The Bureau of Continuity thanks a harbour ward clerk for her service. She has been transferred.', req: { flag: 'bal_burned' } },
  );
})(typeof window !== 'undefined' ? window : globalThis);
