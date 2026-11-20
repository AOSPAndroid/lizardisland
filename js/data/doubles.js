// ============================================================================
// THE RABBIT HOLE: DOUBLES. The conspiracy is not one thing, and not everybody on your side is on your side.
// Four chapters laid over THE LADDER (blueline.js), each of which changes what an earlier part of the story meant:
//   THE HELPFUL ANON (the city rung): a clerk on the Burrow has the Creditor's name and wants to meet in the back room
//     of SUDZ. It is bait. Behind the staff door is DESK FOUR (a level): the Agency runs forty of the Burrow's most
//     helpful accounts from one desk, two true leads for every one that moves you, and one of them posted the van photo
//     that started all this. THE MODERATOR. Also in there: a shelf of transcripts of everything you say at home, timed
//     03:33, and the Elm Block file, one human source for nine years: "MITTENS".
//   SOURCE: MITTENS: Mrs. Halloway reports on every window on Main St. They have her husband (re-filed), and she is paid
//     in ten minutes a month through glass. She also told you about the van. You decide what she tells them now.
//   3:33 A.M.: Dana was not rescued. She was released. Every night at 3:33 she sits up and reports your day, and does
//     not know it. Barry Gale, the weatherman who vanished (he reads the sky for biscuits under the flyover), knows the
//     off switch: he said it on air four thousand times. "AND NOW, THE WEATHER." Then Dana decides, with you, whether to
//     go dark or to keep talking and lie.
//   THE FACE PROBLEM (the scales rung): the Agency is human, and frightened: the family is replacing it desk by desk.
//     A man in a grey raincoat offers a deal: they open doors, you cut the Coldbloods down, they keep the faces. Take it
//     (the executives vanish from the streets; the Agency inherits the mask trade) or refuse (the Agency hunts you at
//     night; unless Mittens is telling them you are at the harbour).
// Loaded after blueline.js, before furnish.js. Every person, agency and firm here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, A = D.maps.avalon, CAMP = D.maps.rem_camp, SUDZ = D.maps.sudz, REV = 'rept_revealed';
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const E = (type, x, y, o) => Object.assign({ k: 'foe', type, x, y }, o);
  const read = (id, style, title, pages) => { D.reads[id] = { style, title, pages: [].concat(pages) }; };
  const who = (name, ch) => { (D.portraits = D.portraits || {})[name] = ch; return name; };
  const QUEST = (id, title, req, steps, side) => D.quests.push({ id, title, side: !!side, req, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const notFlag = (c, f) => { const o = Object.assign({}, c || {}); o.not = [].concat(o.not || [], f); return o; };
  const RUNGS = [REV, 'bl_proxy', 'rung_city', 'rung_agency', 'rung_scales', 'rung_family', 'rung_top'];
  const DANA = 'DANA VOX', HAL = 'MRS. HALLOWAY';

  Object.assign(D.items, {
    dana_dict: { name: 'DANA\'S DICTAPHONE', desc: 'Side A: the hallway, the cop holding the door, "dryer nine". Side B is blank. Barry Gale will only say the words into this.' },
    galetape: { name: 'BARRY GALE\'S FORECAST', desc: 'One sentence, in the voice that said it four thousand times: "...AND NOW, THE WEATHER." Play it to Dana at 3:33, when she sits up. Not before.' },
  });
  Object.assign(D.clues, {
    bait_feed: { kind: 'doc', title: 'THE 3:33 TRANSCRIPTS', text: 'A shelf of transcripts, one a night: everything you said in your own flat that day. Addresses. Names. The plan for the motor pool. Each is timed 03:33 and sourced the same way: "VOX, D. (ASLEEP). RELAY QUALITY: GOOD."', img: 'notes' },
    bait_console: { kind: 'doc', title: 'THE POSTING DESK', text: 'One desk, eleven keyboards, forty accounts on the Burrow. "clerk_on_the_inside". The anon who posted the van photo. The one who always says "go, anon". The rule taped to the monitor: TWO TRUE LEADS FOR EVERY ONE THAT MOVES THEM.', img: 'stub' },
    bait_mittens: { kind: 'doc', title: 'SOURCE: MITTENS', text: 'The Elm Block file. One human source, daily, for nine years: "MITTENS". Every window on Main St, Dana\'s included. "PAID IN: VISITS (10 MIN, MONTHLY, THROUGH GLASS). SUBJECT OF VISITS: HALLOWAY, A. (RE-FILED)."', img: 'notes' },
    ag_memo: { kind: 'doc', title: 'THE FACE PROBLEM', text: 'An Agency memo, eyes only: "BY 2031 EVERY POST ABOVE GRADE 9 WILL BE WORN BY A COLDBLOOD. WE WILL HAVE MANAGED THIS CITY INTO THEIR HANDS. RECOMMEND: MANAGED REDUCTION OF THE FAMILY, BY A DENIABLE THIRD PARTY. SEE: THE MAPLE COURT INTRUDER."', img: 'stub' },
  });
  Object.assign(D.hyps, {
    h_bait_puppets: { a: 'bait_console', b: 'bl_listoflists', title: 'THE HELPFUL ANONS WORK AT A DESK', text: 'The Agency does not delete the truth on the Burrow. It rations it. Forty accounts, one desk, two true leads for every baited one. You found the van because somebody let you. Somebody wanted an angry anon with a bat, and wanted to be holding the lead.', do: { set: 'know_puppets', obs: 5 } },
    h_dana_sleep: { a: 'bait_feed', b: 'dana_memo', title: 'DANA TALKS IN HER SLEEP', text: 'Nine nights in the chair with the voice. Then Rex "lost" her. Every night at 3:33 she sits up and reports the day, and does not know it. That is how Hollis knew you would come alone. She was not rescued. She was released, with you attached.', do: { set: 'know_sleeper', obs: 6 } },
    h_factions: { a: 'ag_memo', b: 'bait_console', title: 'THE AGENCY IS HUMAN, AND FRIGHTENED', text: 'The people who run fear on a schedule are afraid. The family is replacing them, desk by desk, face by face. They steered you to the truth on purpose: you are their deniable way of cutting the Coldbloods down. The conspiracy is not one thing. It is two, and one of them is using you against the other.', do: { set: 'know_factions', obs: 5 } },
  });

  // =================================================================== 1. THE HELPFUL ANON, and DESK FOUR
  if (D.forum) D.forum.threads.push({ id: 'bait', board: 'lc', no: 4417702, req: { flag: [REV, 'rung_city'] }, onRead: { set: 'bait_read' }, title: 'I work at the State House. I have a name for you. (the anon who found Dana: READ THIS)',
    op: { text: 'throwaway. i am a clerk in the governor\'s office. i have typed the word CREDITOR four hundred times, and last week i saw who signs for it.\ni can\'t post it. they read this board. i know they do because i have seen the printouts.\nSUDZ 24H on main st. the back room, through the staff door. tonight. come alone. i will be the one who looks like she is about to be sick.' },
    posts: [{ text: 'this is the most real thing ever posted on this board' }, { text: '>come alone\nwhy does everybody always want anon to come alone' }, { text: 'she is legit. same writing style as whoever posted the van photo in the dana thread. i checked' }, { text: 'go, anon. this is the one' },
      { req: { hyp: 'h_bait_puppets' }, text: 'so "clerk_on_the_inside", the van photo anon AND "go, anon, this is the one" were all one desk. i UPVOTED that. i feel sick' },
      { req: { hyp: 'h_bait_puppets' }, text: 'two true leads for every bait. so most of what we know is true. and we only know it because they wanted us to. i do not know what to do with that' }] });
  { const n = SUDZ.objs.find(o => o.k === 'prop' && o.kind === 'notice'); if (n) n.x = 10.5; }
  Object.assign(C.foes, {
    moderator: { ai: 'shooter', boss: true, r: 3.4, speed: 22, sight: 99, near: 26, far: 48, windup: 0.6, dart: 100, dartR: 1.3, dmg: 1, cd: [0.8, 1.4], range: 70, reach: 9, weight: 3, enrage: { at: 0.3, cd: [0.5, 0.9] }, coins: [0, 0],
      name: 'THE MODERATOR', hp: 30, summon: { type: 'analyst', n: 3 } },
  });
  D.bossTalk = D.bossTalk || {};
  D.bossTalk.moderator = {
    meet: ['Welcome to the thread, anon. You have been a very active user.', 'I approved every post that brought you here. Even the true ones. Especially the true ones.'],
    crack: 'You cannot ban ME! I wrote the posting guidelines!',
    down: ['We do not delete the truth. Amateurs delete. We ration. Two true leads, one that moves you where we want you. You would never have looked at that van without us.', 'Why help you find Dana at all? Because the family is getting above itself, and an angry stranger with a baseball bat is very deniable.',
      'You thought you were digging. You were being walked. Ask your reporter what she says at 3:33. Ask the nice old lady with the cat what she does on the first of the month.'],
    gist: 'The Agency runs forty of the Burrow\'s most helpful accounts from one desk: two true leads for every bait. It steered you to Dana on purpose, as a deniable weapon against the family.',
    mini: false, group: 'state', up: ['handler'], tie: 'THE HANDLER BOOKS THE FEAR. I BOOK THE HOPE.', bye: 'Thread locked. Thread lo...',
  };
  D.portraits['THE MODERATOR'] = 'moderator';
  const CLERK = who('A CLERK (ABOUT TO BE SICK)', 'clerk');
  D.scripts.bait_clerk = [
    { if: { flag: 'ag_back_boss' }, who: CLERK, say: ['Go. I will say you overpowered me. It is nearly true.', 'If you ever find a box with a name on it that is not Grey... no. Never mind. Go.'] },
    { who: CLERK, say: ['You came. Oh, you came. I am so sorry.', 'There is no name. I do not work at the State House. They said if I sat here and looked frightened I could have my own name back. It is Grey, now. It was something else. I had a daughter who called me something else.', '(Behind you, the staff door locks. It is a very expensive lock for a laundromat.)'], do: { set: 'bait_sprung' } },
  ];
  D.scripts.bait_sources = [
    { if: { clue: 'bait_mittens' }, say: ['The Elm Block file. SOURCE: MITTENS. Nine years of windows.'] },
    { say: ['A cabinet of source files, one per street. ELM BLOCK is the fattest.', 'One human source, daily, for nine years, code name "MITTENS". Every window on Main St. Who came, who went, who left a light on. Dana\'s window. Then yours.', '"PAID IN: VISITS (10 MIN, MONTHLY, THROUGH GLASS). SUBJECT OF VISITS: HALLOWAY, A. (RE-FILED)."', 'Mittens. Mrs. Halloway\'s cat is called Mittens.'], do: { clue: 'bait_mittens' } },
  ];
  read('bait_rules', 'notice', 'POSTING GUIDELINES', ['"1. TWO TRUE LEADS FOR EVERY ONE THAT MOVES THEM. 2. NEVER BE THE FIRST REPLY. 3. BE WRONG ABOUT SOMETHING SMALL. 4. TYPE LIKE YOU ARE TIRED. 5. IF THEY THANK YOU, YOU HAVE DONE IT RIGHT."']);
  read('bait_reels', 'note', 'A TAPE MACHINE', ['A reel-to-reel, still turning. On the spool, a label: "ELM ARMS, FLAT 2. LIVE." You put the headphones on. You hear your own fridge.']);
  read('bait_backsign', 'notice', 'STAFF ONLY', ['"STAFF ONLY." A laundromat with one member of staff, who has never been seen, and a staff door with three locks.']);
  D.scripts.bait_deny = [{ say: ['The staff door at the back of SUDZ 24H. STAFF ONLY. Three locks, all of them shut from the other side.', 'Nobody has asked you through it. Yet.'] }];
  D.buildLevel({ id: 'ag_back', name: 'DESK FOUR', place: 'DESK FOUR (BEHIND SUDZ 24H)', noFloor: true, theme: 'bureau', dark: 0.55, lightCol: '#d8e4f0', wallH: 11, room: [26, 15], music: 'tense', grow: 2,
    scatter: [['cabinet', 2], ['boxes', 1]],
    entry: { map: 'sudz', at: 'ag_backdoor', walk: false, kind: 'launch', label: 'GO THROUGH THE STAFF DOOR', x: 7, y: 1, sx: 7, sy: 2.6, sdir: 'down', needs: { flag: 'bait_read' }, deny: 'bait_deny', objs: [W('staffdoor', 7, 0, { read: 'bait_backsign' })] },
    rooms: [
      { name: 'THE BACK ROOM', floor: 't', foes: ['agent', 'analyst'], gate: 'clear', props: [['bench', 6, 4], ['boxes', 21, 3], ['boxes', 4, 12]], npc: ['bait_clerk', 'clerk', 19.5, 10.5] },
      { name: 'THE LISTENING ROOM', floor: 'c', foes: ['agent', 'analyst', 'suit'], gate: 'key', props: [['tapereel', 5, 2.8, { read: 'bait_reels' }], ['tapereel', 9, 2.8], ['tapereel', 17, 2.8], ['monitor', 21, 2.8]],
        clue: ['papers', 12.5, 11.8, 'bait_feed', ['A shelf of typed transcripts, one a night, in date order. You pull last Tuesday\'s. It is everything you said in your own flat that day. The plan for the motor pool is on page two.', 'Every one is timed 03:33, and sourced the same way: "VOX, D. (ASLEEP). RELAY QUALITY: GOOD."', 'You read the source line four times. It does not change.']] },
      { name: 'THE POSTING DESK', floor: 'n', foes: ['analyst', 'analyst', 'agent'], gate: 'sensors', props: [['terminal', 5, 2.8], ['terminal', 9, 2.8], ['terminal', 17, 2.8], ['cabinet', 21.6, 2.6, { id: 'bait_sources', act: 'bait_sources', label: 'READ' }]], walls: [['notice', 12, { read: 'bait_rules' }]],
        clue: ['papers', 12.5, 12, 'bait_console', ['One desk. Eleven keyboards. A screen with forty Burrow accounts logged in at once, each with a little green light.', '"clerk_on_the_inside". The anon who posted the van photo, nine days in. The one who always says "go, anon". A status line under each: TRUSTED. TRUSTED. TRUSTED.', 'Taped to the monitor: TWO TRUE LEADS FOR EVERY ONE THAT MOVES THEM.']] },
      { name: 'DESK FOUR', floor: 'k', props: [['deskexec', 12.5, 2.6], ['terminal', 4, 2.8], ['terminal', 21, 2.8]] },
    ],
    boss: ['moderator', 12.5, 6.4], reward: ['heartc', 4, 11], secs: 900,
    done: g => !!(g.st.flags.ag_back_boss && g.st.flags.relay_ag_back && g.st.clues.bait_console),
    kit: { map: 'sudz', at: 'ag_backdoor', st: { items: { bat: true, flashlight: true, hat: true, camera: true, lockpicks: true }, flags: Object.assign({ day: true, rescued: true, sudz_open: true, bait_read: true, hum_lead: true }, Object.fromEntries(RUNGS.slice(0, 3).map(f => [f, true]))), clues: { bl_listoflists: true, dana_memo: true }, maxHp: 14, weapon: 'bat' } } });
  QUEST('baited', 'THE HELPFUL ANON', { flag: [REV, 'rung_city'] }, [
    ['Read the tip on the Burrow.', { flag: 'bait_read' }, 'Your computer, the /lc/ board: a clerk at the State House has a name for you.'],
    ['Meet the clerk in the back room of SUDZ 24H.', { flag: 'ag_back_in' }, 'The laundromat on Main St. The staff door at the back, between the dryers.'],
    ['Find out how they knew you were coming.', { clue: 'bait_feed' }, 'The listening room.'],
    ['Find out who "clerk_on_the_inside" is.', { clue: 'bait_console' }, 'The posting desk.'],
    ['Find out who watches Elm Block.', { clue: 'bait_mittens' }, 'The cabinet of source files, at the posting desk.'],
    ['Shut down Desk Four.', { flag: 'ag_back_boss' }, 'The Moderator, at the far end. He posts from a distance: close in, and deal with his analysts first.'],
    ['Pin it on your board: THE HELPFUL ANONS WORK AT A DESK.', { hyp: 'h_bait_puppets' }, 'Your evidence board at home: the posting desk and the list of lists.'],
    ['Pin the other thing you found. You will not like it.', { hyp: 'h_dana_sleep' }, 'Your evidence board: the 3:33 transcripts and Dana\'s last memo.'],
    ['Pull the HUM relay hidden here.', { flag: 'relay_ag_back' }, 'A humming box, in the last room of Desk Four.'],
  ]);

  // =================================================================== 2. SOURCE: MITTENS
  const HALCH = [
    { t: 'REPORT WHAT I TELL YOU TO', say: ['"A double agent. At my age." She straightens her cardigan. "Mittens will be thrilled."', '"Tonight you were at the harbour, dear. All night. I saw you go, and I did not see you come back."'], do: { set: ['hal_choice', 'hal_double'] } },
    { t: 'STOP. TELL THEM NOTHING.', say: ['She nods, slowly. "Then I will not see Arthur this month."', 'She picks up the cat. "Nine years I have paid for those ten minutes. I think it is time somebody else paid."'], do: { set: ['hal_choice', 'hal_stop'] } },
  ];
  D.scripts.halloway.unshift(
    { if: { flag: ['tr_freed', 'hal_confessed'], not: 'hal_arthur' }, who: HAL, say: ['A man came to my door last night, off the night bus, with a card in his hand. Your doctor went back down there, did you know? With a shoebox of name cards.', 'This one says he used to be called Arthur. He does not know me yet. He likes Mittens. Mittens likes him.', 'It is a start, dear. It is a great deal more than ten minutes through glass.'], do: { set: 'hal_arthur' } },
    { if: { flag: 'hal_confessed', not: 'hal_choice' }, who: HAL, say: ['What do I tell them tonight, dear?'], choices: HALCH },
    { if: { clue: 'bait_mittens', not: 'hal_confessed' }, who: HAL, say: ['...You have been somewhere with filing cabinets. I can see it on you.', 'Yes. It is me. Every window on this street, every night, for nine years. I told them about Dana\'s window. I told them when you went up the fire escape.',
      'They have Arthur. My husband. He asked the council a question about the hum in 2015 and he was "transferred". On the first of every month they let me look at him through glass for ten minutes, if my reports have been good. He does not know who I am. I go anyway.',
      'I also told YOU about the van, dear. And the suits. I have been trying to do both. It is very tiring, doing both.', 'So. Now you know. What do I tell them tonight?'], do: { set: 'hal_confessed' }, choices: HALCH },
  );
  D.scripts.halloway.push({ if: { flag: 'hal_double' }, who: HAL, say: ['Tonight you were at the cinema. Two films. I have told them the plots. They like detail.'] }, { if: { flag: 'hal_stop' }, who: HAL, say: ['I sent them a blank page last night. And the night before. It is the most I have said to them in nine years.'] });
  { const sc = D.scripts.halloway, tail = sc.splice(sc.length - 2, 2), at = sc.findIndex(n => !n.if || (n.if.flag === 'day' && !n.if.not)); sc.splice(at < 0 ? 0 : at, 0, ...tail); }   // (her new everyday lines, ahead of the old ones)
  QUEST('mittens', 'SOURCE: MITTENS', { clue: 'bait_mittens' }, [
    ['Ask Mrs. Halloway about Mittens.', { flag: 'hal_confessed' }, 'Main St, outside SUDZ, where she always is. With the cat.'],
    ['Decide what she tells them.', { flag: 'hal_choice' }, 'Talk to her.'],
  ]);

  // =================================================================== 3. 3:33 A.M.
  const SKY = who('A MAN WHO READS THE SKY', 'gent'), GALE = who('BARRY GALE, EX-WEATHERMAN', 'gent');
  CAMP.objs.push(N('rem_gale', 'gent', 93, 16), P('lawnchair', 94.6, 16.2), P('sign', 91.2, 17.4, { read: 'rem_galesign' }));
  read('rem_galesign', 'sign', 'A CARDBOARD SIGN', ['"FORECASTS. ONE BISCUIT. ACCURATE TO WITHIN A DAY." Under it, smaller: "NO NAMES, PLEASE."']);
  D.scripts.rem_gale = [
    { if: { flag: 'dana_clear' }, who: GALE, say: ['It worked? She is herself?', 'Twenty-two years I said it. "And now, the weather." I thought it was a link between two bits of programme. It was the lid going back on the jar.'] },
    { if: { flag: 'gale_taped' }, who: GALE, say: ['Play it at 3:33, when she sits up. Not before. Before, it is only a man saying the weather.'] },
    { if: { item: 'dana_dict' }, who: GALE, say: ['Her dictaphone. She interviewed me on this, the week before she vanished. ...Right. Stand back. I have not done the voice since March.', '(He straightens a tie he is not wearing. He looks into a camera that is not there.)', '"...AND NOW, THE WEATHER."',
      '(Every head in the market turns. A woman at the swap stall sits down suddenly, and then looks very surprised to find herself sitting.)', 'There. That is the off switch. It closes the 3:33 the same way it opens it. They had me say it every night, exactly like that, to put the lid back on the city before breakfast.'], do: { take: 'dana_dict', give: 'galetape', set: 'gale_taped' } },
    { if: { flag: 'met_gale' }, who: GALE, say: ['Her dictaphone. It will be in her flat, wherever she dropped it. I will not say those words into a phone, or into anything that station ever owned.'] },
    { if: { flag: 'saw_sleeper' }, who: SKY, say: ['Forecast? One biscuit. ...That is not a biscuit. That is the look of somebody who has seen a person sit up at 3:33.', '@BARRY GALE, EX-WEATHERMAN: She is under. They put her under and they sent her home. That is what the nine days were for. Rex was not guarding her. He was finishing her.',
      'Yes. I am Barry Gale. Do not say it loudly: under here nobody takes names, and that is the only reason I still have one.', 'There is an off switch. I said it on air four thousand times and never knew what it was. I will say it once more, for her. Bring me her dictaphone.'], do: { set: 'met_gale' } },
    { who: SKY, say: ['Forecasts. One biscuit. Today: grey, with a chance of grey. Tomorrow: the same, but they will call it sunny.', 'I used to do this indoors.'] },
  ];
  D.scripts.dictaphone.unshift({ if: { flag: 'met_gale', not: 'got_dict' }, say: ['Dana\'s dictaphone. Side A is the hallway, and the cop holding the door. You turn the tape over. Side B is blank.', 'You take it. She would want it used.'], do: { give: 'dana_dict', set: 'got_dict' } });
  D.scripts.danahome.unshift(
    { if: { flag: 'ag_deal', not: 'dana_ag' }, who: DANA, say: ['You took their deal.', '...I am not going to shout. Those people steered me for a year and I never knew. I can hardly blame you for doing it with your eyes open.', 'But he said "leave the stock". They do not want the faces burned. They want the faces. Whatever happens to the family, somebody is still going to be wearing them.'], do: { set: 'dana_ag' } },
    { if: { flag: 'ag_refused', not: 'dana_ag' }, who: DANA, say: ['You told the Agency no. Good. I think.', 'They will come at night now. But nobody gets to say they were holding our lead. Not any more.'], do: { set: 'dana_ag' } },
    { if: { flag: 'dana_clear', not: 'dana_choice' }, who: DANA, say: ['They think I am still reporting. Every night at 3:33 a desk somewhere waits for me to start talking.', 'So. Do I go quiet, and let them know that we know? Or do I keep talking, and tell them what we want them to hear?'], choices: [
      { t: 'GO DARK', say: ['"Dark. Fine." She unplugs the lamp, the radio and the phone. "Let them sit there at 3:33 listening to nothing. I hope it frightens them. It frightened me."'], do: { set: ['dana_choice', 'dana_dark'], obs: -6 } },
      { t: 'KEEP TALKING. LIE TO THEM.', say: ['"Oh, I can lie. I am a journalist; I have been lied to by experts." She sets an alarm for 3:30. "Tonight, at 3:33, you and I gave up. We are frightened. We are leaving town on Friday. I will make it sound lovely."'], do: { set: ['dana_choice', 'dana_feeds'] } }] },
    { if: { item: 'galetape', not: 'dana_clear' }, say: ['You tell her all of it. She does not argue. She sets the dictaphone on the arm of the couch and puts your thumb on PLAY.', '3:33. Dana sits up. Her eyes are open. "Report," she says, to nobody. "Subject has been to—"'],
      ui: 'tune', pick: { hard: 2, title: 'AND NOW, THE WEATHER', hint: 'Hold the tape steady on the one sentence. Keep it playing.', on: 'She has stopped mid-word. Keep it playing.',
        say: ['"...AND NOW, THE WEATHER."', 'Dana stops in the middle of a word. Her mouth stays open. Then she blinks, twice, the ordinary way, and looks at the clock, and then at you.', '@DANA VOX: They let you take me. Rex was not guarding that cell. He was waiting for you to open it.', 'Nine nights of that voice, and then a rescue. Who would ever doubt a woman who had been rescued? ...Every word you said in this flat. I am so sorry. I am so angry I can taste it.'],
        do: { set: 'dana_clear', take: 'galetape', obs: -8 } } },
    { if: { flag: 'know_sleeper', not: 'saw_sleeper' }, say: ['You do not tell her. Not yet. You make tea, and you sit up, and you watch the clock.', '3:33. Dana sits up on the couch. Her eyes are open. They are not looking at anything.',
      '@DANA VOX: Report. Subject visited the precinct. Subject knows the word Creditor. Subject keeps the bat by the door. Tomorrow: the harbour. ...You are calm. Nothing is happening.', '(She lies down. In the morning you tell her. You watch her not believe it, and then believe it.)',
      'Barry. Barry Gale told me the 3:33 had an off switch. He said it was something he said on air every night and never understood. Then he walked off set and nobody saw him again.', 'If he is alive, he is somewhere nobody takes names. Find him.'], do: { set: 'saw_sleeper' } },
  );
  QUEST('sleeper', '3:33 A.M.', { flag: 'know_sleeper' }, [
    ['Sit up with Dana until 3:33.', { flag: 'saw_sleeper' }, 'Dana is at your place. Do not tell her why.'],
    ['Find Barry Gale, the weatherman who vanished.', { flag: 'met_gale' }, 'Somewhere nobody takes names: under the flyover, east of the Grid. In the market there is a man who reads the sky for biscuits.'],
    ['Fetch Dana\'s dictaphone.', { flag: 'got_dict' }, 'Her flat in Maple Court, up the fire escape. On the floor by the bed.'],
    ['Get the off switch on tape.', { flag: 'gale_taped' }, 'Barry Gale, in the market under the flyover.'],
    ['Play it to Dana at 3:33.', { flag: 'dana_clear' }, 'Dana, at your place.'],
    ['Decide what Dana tells them now.', { flag: 'dana_choice' }, 'Talk to Dana.'],
  ]);

  // =================================================================== 4. THE FACE PROBLEM
  const GREY = who('A MAN IN A GREY RAINCOAT', 'mib');
  A.objs.push(N('ag_grey', 'mib', 10.6, 9.5, { if: { flag: [REV, 'rung_city', 'rung_agency', 'rung_scales'] } }));
  D.scripts.ag_grey = [
    { if: { flag: 'ag_deal' }, who: GREY, say: ['It is being handled. You will notice fewer good suits on the street. You will not notice where they went. That is the service.'] },
    { if: { flag: 'ag_refused' }, who: GREY, say: ['You had an offer. Now you have a file. Mind how you go at night.'] },
    { if: { hyp: 'h_factions', not: 'ag_answered' }, who: GREY, say: ['Well? We open the family\'s doors. You take the family down a peg. The city stays calm, under human management. Everybody wins who matters.'], choices: [
      { t: 'TAKE THE DEAL', say: ['"Sensible." He does not smile. Nobody has ever shown him how. "You will find the streets a little emptier of executives."', '"And when you are finished at the warehouse, leave the stock. We will collect."', '(Leave the stock. The faces. They do not want them destroyed. They want them.)'], do: { set: ['ag_answered', 'ag_deal'] } },
      { t: 'REFUSE', say: ['"Then you are agitated," he says, and writes it down. "We will see you at night."', 'He folds his umbrella, which was never open, and walks away exactly as fast as everybody else on the street.'], do: { set: ['ag_answered', 'ag_refused'] } }] },
    { if: { flag: 'met_ag_grey' }, who: GREY, say: ['Read the memo. Put it beside what you found at Desk Four. Then give me an answer.'] },
    { who: GREY, say: ['Do not reach for the bat. If I wanted you in a van, you would be in a van.', 'Desk Four is gone and the Handler is gone, and you did it with a baseball bat. The office is impressed. The office would like a word.', 'We are human. Every one of us. We were managing this city before the family learned to wear a face, and they think we are staff.',
      'Here is the arithmetic. Every year, more desks above grade nine are filled by a Coldblood in a good suit. By 2031 it is all of them. We will have frightened a whole city on behalf of the people who are replacing us.', 'We want the family cut down. So do you. Read this, and think about who you would rather was holding the lead.'], do: { set: 'met_ag_grey', clue: 'ag_memo' } },
  ];
  // what your answer does: the deal empties the streets of executives (and leaves the Agency with the faces); a refusal brings
  // the Agency out at night, unless Mittens is telling them you are somewhere else
  for (const o of A.objs) if (o.k === 'foe' && o.type === 'exec') o.if = notFlag(o.if, 'ag_deal');
  [[24, 14.4, true], [100, 14.4, true], [150, 51.4, false], [284, 27.6, false]].forEach(([x, y, elm], k) => A.objs.push(E('agent', x, y, { id: 'ag_hunt' + k, if: { flag: 'ag_refused', not: elm ? ['day', 'hal_double'] : ['day'] } })));
  QUEST('offer', 'THE FACE PROBLEM', { flag: [REV, 'rung_city', 'rung_agency', 'rung_scales'] }, [
    ['Hear out the man in the grey raincoat.', { flag: 'met_ag_grey' }, 'He is waiting on Main St, outside your building.'],
    ['Pin it on your board: THE AGENCY IS HUMAN, AND FRIGHTENED.', { hyp: 'h_factions' }, 'Your evidence board at home: his memo, and the posting desk from Desk Four (THE HELPFUL ANON).'],
    ['Give him his answer.', { flag: 'ag_answered' }, 'Main St, outside your building.'],
  ]);

  // =================================================================== what the city says
  if (D.feed) D.feed.push(
    { a: 'city', t: 'The Burrow is an unmoderated forum and the city takes no interest in it. Residents are reminded not to believe everything they read there, particularly the true things.', req: { hyp: 'h_bait_puppets' } },
    { a: 'gordo', t: 'if forty of the helpful anons were one desk... was the one who told me to drink more water also the government', req: { hyp: 'h_bait_puppets' } },
    { a: 'city', t: 'Several senior executives have taken "extended leave" this week. Coldblood Capital describes the pattern as "a coincidence of sabbaticals".', req: { flag: 'ag_deal' } },
    { a: 'city', t: 'Residents are advised of increased night-time "survey activity" by men in raincoats. They are surveying. Do not ask what.', req: { flag: 'ag_refused' } },
    { a: 'gordo', t: 'the weather came on at 3:33 last night. just one sentence. my whole building woke up and nobody could say why. we all made tea', req: { flag: 'dana_clear' } },
  );
  D.asks.push({ when: { hyp: 'h_bait_puppets' }, q: 'If two leads in three were true, which third of what you know was bait?', ans: null },
    { when: { flag: 'know_sleeper' }, q: 'Is there an off switch for the 3:33?', ans: { flag: 'dana_clear' } },
    { when: { flag: 'dana_clear' }, q: 'If one sentence closes the 3:33 for Dana, what would it do broadcast to the whole city?', ans: null },
    { when: { hyp: 'h_factions' }, q: 'The Agency wants the faces, not the family. What does a human want with a human suit?', ans: null });
})(typeof window !== 'undefined' ? window : globalThis);
