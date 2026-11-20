// ============================================================================
// THE RABBIT HOLE: more life.
//   - six silly things to carry and swing (plunger, baguette, rubber chicken, frying pan, pool noodle, frozen fish)
//   - about thirty harmless people to talk to, in the city, the back country and underground; some only by day,
//     some only after dark (cond `night`, see the clock in game.js)
//   - the old sewers and the old metro get more rooms, people and a third station; and each gets a second map:
//       THE STORM DRAINS   (sewers2) under Midtown and the Exchange
//       THE EXCHANGE LINE  (metro2)  a line that was built and never opened, with a station that is not on the map
// Nobody here is out to get you. That is the point of them.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, A = D.maps.avalon, CTRY = D.maps.country, SEW = D.maps.sewers, MET = D.maps.metro;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const E = (type, x, y, o) => Object.assign({ k: 'foe', type, x, y }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x, y, dir });
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Ch = (id, x, y, give, o) => Object.assign({ k: 'chest', id, x, y, give }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const UP = (id, x, y, to, at, o) => Object.assign({ k: 'exit', kind: 'ladderup', id, x, y, walk: false, to, at, label: 'CLIMB' }, o);
  const DOWN = (id, x, y, to, at, o) => Object.assign({ k: 'exit', kind: 'shaft', id, x, y, walk: false, to, at, label: 'DESCEND' }, o);
  const MAN = (id, x, y, to, at) => ({ k: 'exit', kind: 'manhole', id, x, y, walk: false, to, at, needs: { item: ['crowbar', 'flashlight'] }, deny: 'manhole', label: 'OPEN' });
  const Q = (id, title, req, steps, side) => D.quests.push({ id, title, req, side: !!side, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  D.portraits = D.portraits || {};
  // somebody to talk to: what they say the first time, what they say after, and (maybe) what they say after dark
  const chat = (id, who, ch, first, again, o) => {
    o = o || {}; D.portraits[who] = ch;
    D.scripts[id] = [{ if: { not: 'met_' + id }, who, say: first, do: Object.assign({ set: 'met_' + id }, o.give ? { give: o.give } : {}) }]
      .concat(o.night ? [{ if: { night: true }, who, say: o.night }] : [], [{ who, say: again }]);
  };

  // ------------------------------------------------------------------ six things to carry
  Object.assign(C.weapons, {
    plunger:  { dmg: 1, reach: 9.5, arc: 2.2, time: 0.2, rest: 0.14, kb: 112, stun: 0.5, spin: { dmg: 1, r: 12 } },
    baguette: { dmg: 1, reach: 12.5, arc: 2.4, time: 0.18, rest: 0.12, kb: 44, stun: 0.24, spin: { dmg: 1, r: 14 } },
    chicken:  { dmg: 1, reach: 9, arc: 2.6, time: 0.14, rest: 0.1, kb: 30, stun: 0.8, spin: { dmg: 1, r: 11 } },
    pan:      { dmg: 1, reach: 9.5, arc: 2.4, time: 0.26, rest: 0.18, kb: 96, stun: 0.4, spin: { dmg: 2, r: 12 }, block: true },
    noodle:   { dmg: 1, reach: 16, arc: 2.9, time: 0.22, rest: 0.14, kb: 18, stun: 0.16, spin: { dmg: 1, r: 18 } },
    fish:     { dmg: 1, reach: 10, arc: 2.3, time: 0.2, rest: 0.14, kb: 70, stun: 0.34, spin: { dmg: 2, r: 12.5 } },
  });
  C.weaponOrder.push('plunger', 'baguette', 'chicken', 'pan', 'noodle', 'fish');
  Object.assign(D.items, {
    plunger: { name: 'PLUNGER', weapon: true, desc: 'Found in a storm drain, unused, still in its wrapper. Hits like a slap and sends things a long way. It sticks, briefly, to anything flat.' },
    baguette: { name: 'YESTERDAY\'S BAGUETTE', weapon: true, desc: 'From the night baker. Long, quick, and hard enough to knock on doors with. Not for eating. Not any more.' },
    chicken: { name: 'RUBBER CHICKEN', weapon: true, desc: 'It squeaks. Whatever you hit with it stands there for a long moment, working out what just happened. Very fast, very little push.' },
    pan: { name: 'FRYING PAN', weapon: true, desc: 'Cast iron, from the Last Stop Diner. Slow and heavy. Hold the attack button after a swing to hide behind it: it stops shots from the front.' },
    noodle: { name: 'POOL NOODLE', weapon: true, desc: 'Milo\'s sword. Reaches further than anything you own and sweeps nearly all the way round. Pushes like a breeze.' },
    fish: { name: 'A FROZEN FISH', weapon: true, desc: 'Gus caught it in a drain. It was already frozen. He has questions too. A solid all-rounder, as fish go.' },
  });
  Object.assign(D.props, { ducks: { w: 8, h: 5 }, vending: { w: 5.4, h: 4 } });

  // ------------------------------------------------------------------ people in the city (they stand where there is room: see `place` below)
  const CITY = [
    ['al_marge', 'MARGE', 'granny', ['I feed them every day. Forty of them. I\'ve named them all Kevin.', 'One of them doesn\'t eat. He just sits there and blinks, very evenly. I feed him anyway. It\'s only manners.'], ['Kevin\'s looking well. Kevins. Most of the Kevins.'], {}],
    ['al_otis', 'OTIS (ON HOLIDAY)', 'tourist', ['Excuse me! Which way to the famous Avalon Clock Tower? It\'s on my map.', '...There isn\'t one? There\'s a little picture of it. With a gift shop.', 'Well. I\'ll just stand here and wait for it, then.'], ['Still no tower. I\'ve had a lovely time, though. I\'ve seen four manholes.'], { day: 1 }],
    ['al_barb', 'BARB', 'jogger', ['Can\'t stop. Training. Marathon\'s on Thursday.', 'It\'s always on Thursday. I never seem to make it to the start. Six years now. My times are EXCELLENT.'], ['Hff. Hff. Thursday. Hff.'], { day: 1 }],
    ['al_stan', 'STAN', 'mailman', ['Got one here for "THE OCCUPANT". Got one for every house in town, same letter, every week.', 'I\'m not allowed to say what\'s in it. I\'m not allowed to know. I held one up to the light once and it was just the word "CALM" four hundred times.'], ['Neither snow nor rain. Nobody mentioned any of this other stuff.'], { day: 1 }],
    ['al_wren', 'PROFESSOR WREN', 'birder', ['Shh. Counting. ...Forty. It was thirty-nine yesterday.', 'It is thirty-nine every yesterday and forty every today. I have filled eleven notebooks. I am either a very bad ornithologist or a very good one.'], ['Forty-one. Oh no.'], {}],
    ['al_dot', 'DOT', 'clerk', ['I\'m on my break.', 'Since 2019. Nobody\'s come to get me. I don\'t even smoke, I just stand where the smokers stood. It\'s peaceful. Don\'t tell them.'], ['Still on my break. Best job I ever had.'], {}],
    ['al_milo', 'MILO (AGE 7)', 'kid', ['HALT. This is my sword. It is a LEGENDARY sword.', '...You look like you fight a lot of stuff. You can have it. I\'ve got another one. It\'s green.'], ['The green one is better. I\'m not swapping.'], { day: 1, give: 'noodle' }],
    ['al_edna', 'EDNA', 'librarian', ['It\'s a scarf. Yes, all of it. Forty metres so far.', 'It\'s for the library. The building. It looks cold. Nobody else was going to do it.'], ['Forty-one metres. I\'ve started on the mittens. There are a lot of windows.'], {}],
    ['al_carl', 'CARL', 'janitor', ['City sent me to watch this hole in \'09. So I\'m watching it.', 'They filled it in in 2011. Nobody sent me anywhere else. So I watch where it was. It hasn\'t done anything. I\'d know.'], ['Quiet hole. Good hole. Was.'], {}],
    ['al_yol', 'YOLANDA', 'curator', ['Chess. Against myself. I\'m losing.', 'I don\'t understand it either. She\'s very good. She does this thing with the bishop that I simply do not see coming.'], ['She\'s offered me a draw. I think it\'s a trap.'], { day: 1 }],
    ['al_hot', 'THE HOT DOG MAN', 'baker', ['Hot dogs! Rolling since 1998!', 'Same ones. I don\'t sell many. People look at them, and then they look at me, and then they have a salad.'], ['One of them moved on its own last week. I gave it the day off.'], { day: 1 }],
    ['al_june', 'JUNE (AGE 9)', 'kid', ['Lemonade! It\'s free. I don\'t get money.', 'I get information. That\'s what the stand is FOR. You came from Elm Street and you didn\'t sleep. See? Free lemonade.'], ['The man in the van buys six cups a day. He pours them out. He just wants to talk.'], { day: 1 }],
    ['al_gus', 'GUS', 'fisher', ['Fishing.', 'In the drain, yeah. They bite better at night. Caught this one an hour ago. Came up frozen solid. In July. You have it, I don\'t like how it looks at me.'], ['Something down there took my hook and gave it back. Polished.'], { night: 1, give: 'fish' }],
    ['al_bisc', 'A MAN WALKING A DOG', 'suit', ['Heel, Biscuit. HEEL. I\'m so sorry, he\'s friendly.', 'There is, to be clear, a lead. You can see the lead. I prefer not to discuss the other end of it.'], ['He likes you. He doesn\'t like anybody. Biscuit, DOWN.'], { night: 1 }],
    ['al_nbake', 'THE NIGHT BAKER', 'baker', ['You\'re up late. So am I. Somebody has to make the morning.', 'Take a baguette. Yesterday\'s. You could stop a bullet with it, and round here I wouldn\'t rule that out.'], ['Bread doesn\'t lie to you. It rises or it doesn\'t. I find that restful.'], { night: 1, give: 'baguette' }],
    ['al_owl', 'A WOMAN WITH A TELESCOPE', 'birder', ['Don\'t look up. I mean it nicely. Look up, but don\'t tell anyone you did.', 'I come out after dark and count the stars. There are the right number. That\'s what worries me. There should be a few more every year, shouldn\'t there?'], ['Same number. Every night. Like somebody\'s keeping stock.'], { night: 1 }],
  ];
  CITY.forEach(([id, who, ch, first, again, o]) => chat(id, who, ch, first, again, o.give ? { give: o.give } : {}));
  // find them somewhere to stand: a pavement tile with nothing near it, nobody's beat through it, not in front of a door
  (function place() {
    const [w, h] = A.size, gr = new Array(w * h).fill('#');
    for (const op of A.paint) { if (op[0] === 'fill') { gr.fill(op[1]); continue; } if (op.length !== 5 || typeof op[0] !== 'string' || op[0].length !== 1) continue; for (let y = Math.max(0, op[2]); y <= Math.min(h - 1, op[4]); y++) for (let x = Math.max(0, op[1]); x <= Math.min(w - 1, op[3]); x++) gr[y * w + x] = op[0]; }
    const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? '#' : gr[y * w + x], WALK = [':', 'p', 'P'];
    const raised = (x, y) => A.paint.some(op => (op[0] === 'lv' && x >= op[2] - 1 && x <= op[4] + 1 && y >= op[3] - 1 && y <= op[5] + 1) || (op[0] === 'ramp' && x >= op[3] - 2 && x <= op[5] + 2 && y >= op[4] - 2 && y <= op[6] + 2) || (op[0] === 'deck' && x >= op[3] - 1 && x <= op[5] + 1 && y >= op[4] - 1 && y <= op[6] + 1));
    const busy = (x, y) => A.objs.some(o => o.k !== 'zone' && o.k !== 'light' && Math.abs((o.x || 0) + (o.tw || 1) / 2 - 0.5 - x) < 2.4 + (o.tw || 1) / 2 && Math.abs((o.y || 0) - y) < 1.8);
    const beat = (x, y) => A.objs.some(o => o.k === 'foe' && o.patrol && o.patrol.some((q, i) => i && Math.abs(q[1] - y) < 2.5 && x >= Math.min(q[0], o.patrol[i - 1][0]) - 3 && x <= Math.max(q[0], o.patrol[i - 1][0]) + 3));
    // one per stretch of town, west to east: against a shop front if there is one free, else at the kerb
    const ok = (x, y) => WALK.includes(at(x, y)) && WALK.includes(at(x - 1, y)) && WALK.includes(at(x + 1, y)) && ![-1, 0, 1].some(d => at(x + d, y - 1) === 'D' || at(x + d, y + 1) === 'D') && !raised(x, y) && !busy(x, y) && !beat(x, y);
    const placed = [], BIN = 25;
    CITY.forEach(([id, who, ch, f, a, o], i) => {
      const x0 = 8 + i * BIN, cx = x0 + BIN / 2; let best = null, bs = 1e9;
      const look = (xa, xb, gap) => { for (let y = 3; y < h - 3; y++) for (let x = xa; x < xb; x++) {
        const front = at(x, y - 1) === 'B', kerb = at(x, y) === ':' && (at(x, y + 1) === '=' || at(x, y - 1) === '=');
        if ((!front && !kerb) || !ok(x, y) || placed.some(q => Math.abs(q[0] - x) < gap && Math.abs(q[1] - y) < gap * 0.7)) continue;
        const sc = (front ? 0 : 30) + Math.abs(x - cx) + Math.abs(y - 30) * 0.3; if (sc < bs) { bs = sc; best = [x, y, front]; }
      } };
      look(x0, x0 + BIN, 6); if (!best) look(8, 316, 12);                      // nowhere on their own stretch: the nearest free spot in the old town
      if (!best) return;
      placed.push(best); A.objs.push(N(id, ch, best[0], best[1] + (best[2] ? 0.1 : 0.2), o.day ? { if: { night: false } } : o.night ? { if: { night: true } } : {}));
    });
  })();
  // the Exchange, by hand
  chat('al_lunch', 'A TRADER AT LUNCH', 'suit', ['Forty minutes. That\'s what I get. I spend thirty-eight of them deciding where to sit.', 'Don\'t go up the tower. Everybody who goes above twelve comes back with a better suit and no hobbies.'], ['Two minutes left. I\'m going to really enjoy them.'], {});
  chat('al_gull', 'A MAN FEEDING SEAGULLS', 'fisher', ['They\'re not pigeons, you know. Gulls don\'t report to anybody. That\'s why I like them.', 'A gull will steal your lunch and look you in the eye. That\'s honesty. That\'s the last honest animal in this town.'], ['That one\'s called Admiral. He bit a drone.'], {});
  A.objs.push(N('al_lunch', 'suit', 346, 31.4, { if: { night: false } }), N('al_gull', 'fisher', 352, 73.6));

  // ------------------------------------------------------------------ people in the back country
  chat('al_dish', 'THE DISHWASHER', 'janitor', ['Cook\'s inside. I\'m out here because of the pan.', 'Cast iron. Been in the diner since it opened. It rings on its own at 3:33. Cook won\'t have it in the kitchen. You look like you could use something heavy. Go on.'], ['Quieter in there now. Cook says thanks. He didn\'t say it, but he made me a pie.'], { give: 'pan' });
  chat('al_angler', 'THE ANGLER', 'fisher', ['Lake Merrow. Deepest lake in the county. I\'ve been trying to find the bottom since \'94.', 'I\'m on my ninth spool. It just keeps taking line. Either it\'s very deep or something down there is tidying it away.'], ['Still going down. I\'ve started writing notes on the line. No reply yet.'], {});
  chat('al_paint', 'THE PAINTER', 'curator', ['I paint Little Avalon. Same view, every day, for the record.', 'Compare them and you can see it: the houses are a little further apart each year. A hand\'s width. The village is quietly edging away from the road.'], ['Today\'s is nearly dry. Number 4,012. The post box has moved again.'], { night: null });
  chat('al_yodel', 'THE YODELLER', 'jogger', ['YODEL-AY-EE... sorry. You have to wait eleven seconds.', '...There. Hear that? That\'s the echo. Now wait. ...And THAT one is the second echo. There\'s only one mountain. I\'ve been up here a month trying to work out what the second one is bouncing off.'], ['It came back in a different key today. Something up there is harmonising.'], {});
  chat('al_frog', 'THE FROG COUNTER', 'birder', ['Four thousand and six. The marsh has four thousand and six frogs.', 'They all stop at once, you know. Every night, 3:33, dead silence for one minute. I\'ve timed it. Then one starts up, always the same one, and the rest take it from him.'], ['Four thousand and seven. Somebody\'s been promoted.'], {});
  chat('al_hitch', 'A HITCH-HIKER', 'tourist', ['Going to the coast. Been here since Tuesday. Nobody stops.', 'Lots of traffic, mind. Same grey van. Eleven times an hour. He waves.'], ['He stopped! He asked where I was going, wrote it down, and drove off. Friendly.'], {});
  CTRY.objs.push(N('al_dish', 'janitor', 207, 97.6), N('al_angler', 'fisher', 85.2, 84, { face: 'left' }), N('al_paint', 'curator', 133, 95.6, { if: { night: false } }),
    N('al_yodel', 'jogger', 100.5, 4.6), N('al_frog', 'birder', 40, 114.8), N('al_hitch', 'tourist', 150, 98, { if: { night: false } }));

  // =================================================================== THE OLD SEWERS: two more rooms, more to look at, and a way east
  SEW.paint.push(['n', 56, 2, 68, 6], ['n', 61, 7, 62, 7],                      // the Duck Room
    ['n', 94, 22, 99, 23], ['n', 100, 18, 120, 28], ['~', 106, 21, 114, 25],     // the Bottom of the Wishing Well
    ['n', 126, 8, 127, 9]);                                                      // the east gate
  chat('al_duck', 'THE DUCK KEEPER', 'granny', ['Mind the ducks. Twenty-eight thousand, eight hundred. I\'ve counted.', 'A lorry tipped over on Main Street in 1992. They all went down the drains. Somebody had to look after them. They don\'t eat, but they like to be turned to face the door.'], ['Number 4,112 has been looking at the wall. I\'ve had a word.'], {});
  chat('al_coin', 'THE COIN COUNTER', 'clerk', ['This is the bottom of the Elm Park fountain. Everything anybody ever wished on comes down that pipe.', 'I sort them by wish. You can tell, after a while. Heavy ones are for money. Light ones are for people. The ones that land on their edge are for the HUM to stop.', 'There\'s a lot on their edge, this year.'], ['Somebody wished for a plunger this morning. Odd. It came true, mind. Storm drains, east of here.'], {});
  chat('al_tour', 'THE TOUR GUIDE', 'tourist', ['And on your left, the Main Street Trunk, laid in 1887, and on your right, also the Main Street Trunk.', 'There\'s no group. There hasn\'t been a group since the incident with the gator. I do the tour anyway. It keeps the facts fresh.'], ['Mind your head. That\'s the only joke on the tour. I\'m workshopping a second.'], {});
  SEW.objs.push(
    P('ducks', 58, 3), P('ducks', 60.6, 5), P('ducks', 63, 2.8, { read: 'al_ducks' }), P('ducks', 65.6, 4.8), P('ducks', 67, 2.8), N('al_duck', 'granny', 61.5, 4.6), L(62, 4, 30, '#ffe680'),
    W('sign2', 59, 1, { read: 'al_ducksign' }), Z('sa8', 56, 2, 68, 6, { area: 'THE DUCK ROOM' }),
    N('al_coin', 'clerk', 103, 20), P('sacks', 118, 19.4), P('sacks', 118, 26.4), P('crate', 101.4, 26.6), Ch('sewchest5', 110, 26.6, 'coins:40'), Ch('sewchest6', 119, 23, 'coins:25'),
    W('sign2', 108, 17, { read: 'al_wellsign' }), L(110, 23, 34, '#ffe9a0', { pulse: 1 }), Z('sa9', 100, 18, 120, 28, { area: 'THE BOTTOM OF THE WISHING WELL' }),
    N('al_tour', 'tourist', 37, 13.6), P('pipeend', 20, 8.5), P('pipeend', 104, 8.5), P('valve', 34, 13.8, { read: 'al_valve' }), P('barrel', 52.4, 13.6), P('crate', 84, 13.6),
    W('graffiti', 46, 7, { read: 'al_graf1' }), W('graffiti', 88, 7, { read: 'al_graf2' }), W('notice', 122, 7, { read: 'al_eastsign' }),
    L(30, 11, 18, '#9fb8ff'), L(60, 11, 18, '#9fb8ff'), L(94, 11, 18, '#9fb8ff'), L(122, 9, 18, '#ffd9a0', { flicker: 1 }),
    S('fromeast', 125, 8.9, 'left'), X('toeast', 127, 8, 'sewers2', 'fromwest', { th: 2 }),
  );

  // =================================================================== THE STORM DRAINS (sewers2): under Midtown and the Exchange
  chat('al_pump', 'THE PUMP MAN', 'janitor', ['Three pumps. Two of them pump water. I don\'t ask what the third one pumps.', 'It only runs on the ninth of the month. Comes down from the insurance building, warm, and goes out under the harbor. I just keep it greased.'], ['She\'s running sweet. That\'s the two I\'ll talk about.'], {});
  chat('al_lost', 'A LOST DELEGATE', 'suit', ['I came down for a conference. "Under The City: Opportunities In Drainage." The lift went down and the doors opened here.', 'That was the spring. I have my lanyard. I have my tote bag. I believe the buffet is still coming.'], ['I\'ve been networking with the gators. One of them has my card.'], {});
  D.maps.sewers2 = {
    name: 'THE STORM DRAINS', size: [96, 40], theme: 'sewer', wallH: 9, dark: 0.76, dayDark: 0.76, outdoor: true, music: 'tense', layer: -1,
    paint: [
      ['fill', '#'],
      ['n', 0, 8, 93, 9], ['~', 2, 10, 93, 12], ['n', 2, 13, 93, 14],
      ['b', 14, 10, 15, 12], ['b', 40, 10, 41, 12], ['b', 66, 10, 67, 12], ['b', 86, 10, 87, 12],
      ['n', 20, 1, 38, 6], ['n', 28, 7, 29, 7],                                 // the Pump House
      ['n', 60, 1, 84, 6], ['n', 71, 7, 72, 7], ['~', 66, 2, 78, 4],            // the Exchange Overflow
      ['n', 18, 15, 19, 17], ['n', 8, 18, 30, 30], ['~', 14, 22, 24, 27],       // the Fatberg
      ['n', 54, 15, 55, 16], ['n', 40, 17, 70, 34], ['~', 46, 21, 64, 30], ['n', 53, 24, 57, 27], ['b', 55, 28, 56, 30],   // the Lagoon, its island, and a plank to it
      ['n', 84, 15, 85, 16], ['n', 76, 17, 92, 30],                             // the Outlet
    ],
    objs: [
      S('fromwest', 1.8, 8.9, 'right'), X('towest', 0, 8, 'sewers', 'fromeast', { th: 2 }),
      S('exhole', 51.4, 8.6, 'right'), UP('exup', 50, 7.9, 'avalon', 'exhole'),
      S('wfhole', 86, 28.4, 'up'), UP('wfup', 86, 29.6, 'avalon', 'wfhole'),
      S('pumpshaft', 34.4, 4.4, 'right'), DOWN('pumpdown', 36, 4.6, 'metro2', 'pumpup'),
      // the trunk
      W('graffiti', 10, 7, { read: 'sd_graf1' }), W('sign2', 44, 7, { read: 'sd_sign' }), W('graffiti', 80, 7, { read: 'sd_graf2' }), W('notice', 60, 7, { read: 'sd_notice' }),
      P('pipeend', 24, 8.5), P('pipeend', 58, 8.5), P('pipeend', 90, 8.5), P('valve', 46, 13.8, { read: 'sd_valve' }), P('barrel', 8, 13.6), P('crate', 74, 13.6),
      E('rat', 22, 13.5), E('rat', 48, 8.6), E('rat', 70, 13.5), E('gator', 82, 8.8),
      L(14, 11, 18, '#9fb8ff'), L(40, 11, 18, '#9fb8ff'), L(66, 11, 18, '#9fb8ff'), L(50, 9, 16, '#9fb8ff'), L(86, 11, 18, '#9fb8ff'),
      // the Pump House
      P('generator', 24, 2.8, { read: 'sd_pump' }), P('generator', 31, 2.8), P('valve', 22, 5.6), N('al_pump', 'janitor', 27.5, 5), P('cabinet', 37, 2.4, { read: 'sd_log' }), L(29, 4, 30, '#ffd9a0', { flicker: 1 }),
      // the Exchange Overflow: what comes down from the towers
      P('pipeend', 62, 2.4), P('pipeend', 82, 2.4), P('barrel', 61, 5.6), W('sign2', 72, 0, { read: 'sd_overflow' }), P('bloodpool', 80.6, 5.4, { r: 5 }), P('papers', 64, 5.6, { read: 'sd_shreds' }),
      E('gator', 68, 5.4), E('rat', 78, 5.6), Ch('sdchest1', 83, 5.4, 'coins:35'), L(72, 3, 34, '#ff7a6a', { pulse: 1 }),
      // the Fatberg
      P('boxes', 10, 19.4, { read: 'sd_fatberg' }), P('sacks', 27.6, 19.6), P('barrel', 9.6, 28.6), P('crate', 28, 29), N('al_lost', 'suit', 11.5, 24.4), E('rat', 26, 22), E('rat', 12, 29),
      W('sign2', 23, 17, { read: 'sd_fatsign' }), Ch('sdchest2', 28, 25, 'coins:30'), L(19, 24, 30, '#c8e0a0'),
      // the Lagoon: an island with something on it (swim)
      P('pillar', 42, 19), P('pillar', 68, 19), P('pillar', 42, 32), P('pillar', 68, 32), Ch('sdplunger', 55, 25.4, 'plunger', { big: true }), P('sign', 51, 18.6, { read: 'sd_lagoon' }),
      E('gator', 44, 26), E('gator', 67, 24), E('gator', 55, 32.4), L(55, 25.5, 30, '#7ef0ff', { pulse: 1 }), L(42, 19, 18, '#9fffb0'), L(68, 32, 18, '#9fffb0'),
      // the Outlet: daylight, almost
      W('mudwindow', 80, 16, { read: 'sd_outlet' }), P('barrel', 78, 19), P('crate', 90, 19.4), P('pipeend', 78, 28.6), E('rat', 80, 24), Ch('sdchest3', 90.6, 28.4, 'heartp'), L(84, 22, 34, '#bcd8ff'),
      Z('sdz0', 0, 0, 95, 39, { set: 'sewers2_in' }),
      Z('sda1', 0, 8, 93, 14, { area: 'THE CENTRAL AVE TRUNK' }), Z('sda2', 20, 1, 38, 6, { area: 'THE PUMP HOUSE' }), Z('sda3', 60, 1, 84, 6, { area: 'THE EXCHANGE OVERFLOW' }),
      Z('sda4', 8, 18, 30, 30, { area: 'THE FATBERG' }), Z('sda5', 40, 17, 70, 34, { area: 'THE LAGOON' }), Z('sda6', 76, 17, 92, 30, { area: 'THE OUTLET' }),
    ],
  };
  A.objs.push(MAN('exhole', 352, 27, 'sewers2', 'exhole'), S('exhole', 352, 28.2, 'down'), MAN('wfhole', 356, 72, 'sewers2', 'wfhole'), S('wfhole', 356, 73.2, 'down'));

  // =================================================================== THE OLD METRO: a third station, a kiosk, a way through to the other line
  MET.objs = MET.objs.filter(o => !(o.wall && o.x === 40 && o.y === 21));
  MET.paint.push(['t', 30, 16, 46, 21], ['n', 90, 11, 91, 15]);
  chat('al_kiosk', 'THE KIOSK MAN', 'baker', ['Papers! Sweets! Today\'s paper, dated 1961! It\'s the only one they still deliver.', 'Nobody\'s bought anything since the station shut. I mark it all down every year. This chicken\'s free now. Go on. It\'s been looking at me.'], ['MAPLE STREET STATION. Next train: 1961. Mind the gap. It\'s wider than it was.'], { give: 'chicken' });
  chat('al_busk', 'THE BUSKER', 'jogger', ['Any requests? I know one song.', 'I didn\'t write it. Nobody did. I just came down here one night and I knew it. It\'s only the one note, held. People cry and they don\'t know why. Good money, though.'], ['Same again? It\'s all there is.'], {});
  chat('al_comm', 'A COMMUTER', 'suit', ['Is this the 8:14?', 'It\'s been a bit delayed. I don\'t like to make a fuss. I\'ve read the paper. I\'ve read it quite a few times. Is it still 1987 up there? Don\'t tell me. I\'ll find out when I get to work.'], ['Any minute now. You can feel it in the rails.'], {});
  MET.objs.push(
    W('sign2', 38, 15, { read: 'al_maple' }), W('graffiti', 43, 15, { read: 'met_graf1' }), P('booth', 34, 17.6, { read: 'al_kioskbooth' }), N('al_kiosk', 'baker', 37.6, 18.6), P('vending', 44.6, 17.2, { read: 'al_vend' }),
    P('bench', 40, 20.2), L(38, 18, 32, '#ffe0a0', { flicker: 1 }), Z('ma6', 30, 16, 46, 21, { area: 'MAPLE STREET STATION (CLOSED 1961)' }),
    N('al_busk', 'jogger', 88.5, 20.4), N('al_comm', 'suit', 12, 20.4, { face: 'down' }), P('vending', 66, 20.4, { read: 'al_vend2' }),
    S('fromnew', 90.5, 13.6, 'down'), X('transfer', 90, 11, 'metro2', 'fromold', { tw: 2 }), W('sign2', 92, 15, { read: 'al_transfer' }), L(90.5, 13, 18, '#7ef0ff'),
  );

  // =================================================================== THE EXCHANGE LINE (metro2): built in 1999, never opened
  const T2 = 20;
  chat('al_cond', 'THE CONDUCTOR', 'mailman', ['Tickets, please. ...No. Nobody ever has one. I\'ve stopped minding.', 'This line was finished in October 1999. Ribbon was ready. Then the lights went out for nine hours and when they came on, the opening had been cancelled and the plans were gone from City Hall. The trains still run. Nobody told THEM.'], ['Station 13 isn\'t a stop. If the train slows down there, look at your shoes.'], {});
  chat('al_thirteen', 'A WOMAN ON A BENCH', 'granny', ['Sit down, love. It\'s a nice station. Nobody bothers you here.', 'It\'s not on the map because it isn\'t for going anywhere. It\'s for waiting. Some of us were told to wait and then they forgot who they\'d told.', 'I don\'t mind. I\'ve got my knitting, and the trains are company.'], ['You\'ve got somewhere to be. I can tell. Go on. Come back and tell me if it\'s still raining up there.'], {});
  chat('al_depot', 'THE MECHANIC', 'janitor', ['Six trains. I service them every week. Not one has ever carried a passenger.', 'Showroom condition. Twenty-seven years of running empty. I open the doors at every station, I say "mind the gap" to nobody, and I\'m proud of every one of them.'], ['Carriage four has a rattle. I\'ll find it. I\'ve got time.'], {});
  D.maps.metro2 = {
    name: 'THE EXCHANGE LINE', size: [110, 40], theme: 'metro', wallH: 10, dark: 0.8, dayDark: 0.8, outdoor: true, music: 'tense', layer: -2, rails: [T2 * 8, 24 * 8],
    paint: [
      ['fill', '#'],
      ['q', 1, 18, 108, 21], ['n', 2, 17, 107, 17],
      ['t', 6, 11, 28, 16], ['n', 10, 4, 11, 10],                                // MIDTOWN, and the passage to the old line
      ['t', 42, 11, 70, 16], ['n', 55, 5, 56, 10], ['z', 55, 3, 56, 4],          // EXCHANGE, and the stairs to the street
      ['t', 84, 11, 104, 16],                                                    // WATERFRONT (end of the line)
      ['q', 26, 22, 58, 25], ['n', 26, 26, 58, 28],                              // the depot
      ['t', 68, 22, 94, 27],                                                     // STATION 13
    ],
    objs: [
      S('fromold', 10.5, 6.4, 'down'), X('toold', 10, 4, 'metro', 'fromnew', { tw: 2 }),
      S('exstairs', 55.5, 5.8, 'down'), X('exout', 55, 3, 'avalon', 'exmetro', { tw: 2 }),
      S('pumpup', 24, 13.4, 'down'), UP('pumpladder', 24, 12.2, 'sewers2', 'pumpshaft'),
      { k: 'trap', id: 'train2', x: 1, y: T2 - 0.5, dir: [1, 0], speed: 150, r: 7, every: 13, phase: 5, life: 6.2, kind: 'train', burst: 4, gap: 0.15, warn: 2.2 },
      // MIDTOWN
      W('sign2', 16, 10, { read: 'ex_midtown' }), P('bench', 9, 13.4), P('bench', 18, 13.4), P('turnstile', 12.6, 11.6), W('poster', 21, 10, { read: 'ex_poster1' }), P('vending', 26.6, 12.2, { read: 'al_vend3' }),
      Ch('exchest1', 7, 15.2, 'coins:30'), E('mole', 20, 15.4), L(16, 13, 34, '#cfe8ff'),
      // EXCHANGE
      W('sign2', 50, 10, { read: 'exs_exchange' }), N('al_cond', 'mailman', 60.5, 13.6), P('booth', 46, 12.6, { read: 'ex_booth' }), P('bench', 62, 15.2), P('bench', 66, 15.2), P('turnstile', 59, 11.6),
      W('poster', 64, 10, { read: 'ex_poster2' }), W('notice', 44, 10, { read: 'ex_timetable' }), E('rat', 52, 15.6), L(56, 13, 40, '#cfe8ff'), L(55.5, 6, 18, '#ffe0a0'),
      // WATERFRONT
      W('sign2', 94, 10, { read: 'ex_waterfront' }), P('bench', 88, 13.4), P('bench', 98, 13.4), P('crate', 102.6, 12), P('barrel', 102.4, 15), Ch('exchest2', 86, 15.2, 'heartp'), E('mole', 96, 15.4), E('mole', 90, 12.4),
      L(94, 13, 34, '#cfe8ff', { flicker: 1 }),
      // the depot
      P('traincar', 34, 23.4, { read: 'ex_car' }), P('traincar', 48, 23.4), N('al_depot', 'janitor', 42, 27.2), P('crate', 28, 27.4), P('barrel', 56, 27.4), P('generator', 50, 27.4, { read: 'ex_gen' }), L(42, 26, 36, '#ffd9a0', { flicker: 1 }),
      // STATION 13
      P('sign', 81, 25.6, { read: 'ex_thirteen' }), P('bench', 74, 24.4), N('al_thirteen', 'granny', 76.6, 25.4), P('bench', 88, 24.4), P('vending', 92, 23.2, { read: 'al_vend4' }), Ch('exchest3', 70, 26.2, 'coins:45'),
      L(80, 25, 36, '#ff9ac8', { pulse: 1 }),
      // the tunnel
      E('mole', 36, 17.4), E('rat', 76, 17.4), W('graffiti', 34, 16, { read: 'ex_graf1' }), W('graffiti', 78, 16, { read: 'ex_graf2' }),
      Z('exz0', 0, 0, 109, 39, { set: 'metro2_in' }),
      Z('exa1', 6, 4, 28, 16, { area: 'MIDTOWN (NEVER OPENED)' }), Z('exa2', 42, 3, 70, 16, { area: 'EXCHANGE (NEVER OPENED)' }), Z('exa3', 84, 11, 104, 16, { area: 'WATERFRONT (END OF THE LINE)' }),
      Z('exa4', 26, 22, 58, 28, { area: 'THE DEPOT' }), Z('exa5', 68, 22, 94, 27, { area: 'STATION 13', set: 'seen_station13' }),
    ],
  };
  A.objs.push({ k: 'exit', kind: 'stairsdown', id: 'exmetro', x: 358, y: 51, walk: false, to: 'metro2', at: 'exstairs', label: 'DESCEND' }, S('exmetro', 358, 52.6, 'down'), P('sign', 360, 51.4, { read: 'ex_street' }));
  D.places.push({ id: 'metro2', name: 'THE EXCHANGE LINE (HARBOR AVE)', map: 'avalon', at: 'exmetro', req: { flag: 'metro2_in' } });

  Object.assign(D.reads, {
    al_ducks: { style: 'note', title: 'DUCKS', pages: ['Rubber. Yellow. All facing the door. One, in the middle, is facing you. You were sure it wasn\'t a second ago.'] },
    al_ducksign: { style: 'plaque', title: 'A SIGN', pages: ['"THE GREAT DUCK SPILL OF 1992. 28,800 UNITS. PLEASE DO NOT REMOVE A DUCK. THE KEEPER WILL KNOW."'] },
    al_wellsign: { style: 'plaque', title: 'A SIGN', pages: ['"ELM PARK FOUNTAIN, UNDERSIDE. WISHES ARE SORTED WEEKLY. THE CITY RETAINS THE RIGHT TO GRANT, DEFER, OR INVOICE."'] },
    al_valve: { style: 'note', title: 'A VALVE', pages: ['Labelled, in paint: "DO NOT TURN." Under that, in pencil: "turned it. nothing happened. worried now."'] },
    al_graf1: { style: 'poster', title: 'GRAFFITI', pages: ['"THE TOUR GUIDE IS REAL. TIP HIM."'] },
    al_graf2: { style: 'poster', title: 'GRAFFITI', pages: ['A very good drawing of a duck. Under it: "4,112 KNOWS".'] },
    al_eastsign: { style: 'plaque', title: 'A NOTICE', pages: ['"STORM DRAINS THIS WAY. BUILT 1998 FOR THE EXCHANGE. BIGGER THAN THEY NEEDED TO BE. NOBODY HAS ASKED WHY."'] },
    al_maple: { style: 'plaque', title: 'A STATION SIGN', pages: ['"MAPLE STREET." Closed 1961, when the line was "found to be unnecessary". The clock says 3:33. The kiosk is open.'] },
    al_kioskbooth: { style: 'note', title: 'THE KIOSK', pages: ['Sweets that turned to chalk decades ago. A rack of one newspaper. The headline: "CITY TO GET NEW RADIO TOWER. \'YOU WON\'T KNOW IT\'S THERE.\'"'] },
    al_vend: { style: 'note', title: 'A MACHINE', pages: ['"CHOCOLATE 5c." You put in a coin. It gives you the coin back, and a second coin, older. It seems to be paying you to go away.'] },
    al_vend2: { style: 'note', title: 'A MACHINE', pages: ['Every slot holds the same thing: a small tin labelled "CALM (ORIGINAL FLAVOUR)". The price is blank. The slot is welded shut.'] },
    al_vend3: { style: 'note', title: 'A MACHINE', pages: ['Brand new, 1999. Still has the film on the glass. The drinks inside expired before you could read. One of them is fizzing.'] },
    al_vend4: { style: 'note', title: 'A MACHINE', pages: ['It sells tickets. Single. One way. The destination is printed already: "HERE."'] },
    al_transfer: { style: 'plaque', title: 'A SIGN', pages: ['"CHANGE HERE FOR THE EXCHANGE LINE." Somebody has pasted a strip over it: "NO SUCH LINE." Somebody else has peeled the corner back.'] },
    sd_graf1: { style: 'poster', title: 'GRAFFITI', pages: ['"WHY DOES A BANK NEED A DRAIN THIS BIG"'] },
    sd_graf2: { style: 'poster', title: 'GRAFFITI', pages: ['"THE THIRD PUMP RUNS ON THE NINTH."'] },
    sd_sign: { style: 'plaque', title: 'A SIGN', pages: ['"CENTRAL AVE TRUNK. CAPACITY: ONE CITY\'S WORTH OF RAIN, OR ONE TOWER\'S WORTH OF WHATEVER THAT IS."'] },
    sd_notice: { style: 'plaque', title: 'A NOTICE', pages: ['"MAINTENANCE STAFF: ON THURSDAYS THE WATER RUNS THE OTHER WAY FOR ABOUT AN HOUR. DO NOT REPORT THIS. IT HAS BEEN REPORTED."'] },
    sd_valve: { style: 'note', title: 'A VALVE', pages: ['Stamped: "TO HARBOR". A second, newer wheel beside it is stamped: "FROM HARBOR". It is the busier of the two.'] },
    sd_pump: { style: 'note', title: 'A PUMP', pages: ['Number three. Bigger than the others and painted a different green. A brass plate: "PRIVATE. CALMWATER. SERVICED BY APPOINTMENT."'] },
    sd_log: { style: 'note', title: 'THE PUMP LOG', pages: ['Pump 1: rain. Pump 2: rain. Pump 3: every month, on the ninth, forty-one litres. Never forty. Never forty-two.'] },
    sd_overflow: { style: 'plaque', title: 'A SIGN', pages: ['"EXCHANGE OVERFLOW. THIS WATER IS NOT RED. IF THIS WATER APPEARS RED, YOU ARE TIRED."'] },
    sd_shreds: { style: 'note', title: 'SHREDS', pages: ['Paper, washed down from above in strips. Bits of contract. One strip, whole: "...IN CONSIDERATION OF WHICH THE UNDERSIGNED SHALL NOT LOOK U..."'] },
    sd_fatberg: { style: 'note', title: 'THE FATBERG', pages: ['Forty tonnes of everything the Exchange\'s restaurants ever poured away, set solid. It has its own weather. Somebody has stuck a small flag in it and a card: "DISCOVERED BY THE DELEGATE, SPRING."'] },
    sd_fatsign: { style: 'plaque', title: 'A SIGN', pages: ['"DO NOT NAME IT."'] },
    sd_lagoon: { style: 'plaque', title: 'A SIGN', pages: ['"THE LAGOON. NO SWIMMING. (THE GATORS HAVE BEEN TOLD THE SAME.)"'] },
    sd_outlet: { style: 'note', title: 'THE OUTLET', pages: ['A grate, and past it the harbor, and the smell of salt. A crate of fish heads has been left here, neatly, on a clean cloth. Somebody is feeding something, and being polite about it.'] },
    ex_street: { style: 'plaque', title: 'A STAIRWELL', pages: ['Stairs down, behind a hoarding that says "COMING AUTUMN 1999". The padlock has rusted off. A draught comes up that smells of new paint.'] },
    ex_midtown: { style: 'plaque', title: 'A STATION SIGN', pages: ['"MIDTOWN." Spotless. The bins have never been used. The tiles are the exact green of 1999.'] },
    exs_exchange: { style: 'plaque', title: 'A STATION SIGN', pages: ['"EXCHANGE." A ribbon is still tied across the top of the stairs, with a pair of big scissors on a cushion beside it, under a dust sheet.'] },
    ex_waterfront: { style: 'plaque', title: 'A STATION SIGN', pages: ['"WATERFRONT. ALL CHANGE." The track runs on past the buffers into the dark for about ten metres, and stops at a wall with a door in it. The door has no handle on this side.'] },
    ex_thirteen: { style: 'plaque', title: 'A STATION SIGN', pages: ['Blank. A white rectangle where the name should be. On the map by the bench, the line passes straight through here without a dot.'] },
    ex_booth: { style: 'note', title: 'THE TICKET OFFICE', pages: ['Rolls of unsold tickets. A float of coins, counted. A note from the manager, dated October 9, 1999: "See you all at the opening tomorrow!"'] },
    ex_poster1: { style: 'poster', title: 'A POSTER', pages: ['"THE EXCHANGE LINE. MIDTOWN TO THE WATER IN FOUR MINUTES." A happy family on a train. The dog is looking at the lens.'] },
    ex_poster2: { style: 'poster', title: 'A POSTER', pages: ['"YOUR NEW LINE IS PAID FOR BY AVALON HOLDINGS, WHO ASK FOR NOTHING IN RETURN."'] },
    ex_timetable: { style: 'plaque', title: 'THE TIMETABLE', pages: ['Every thirteen seconds, both directions, all night. No line anywhere needs that many trains. It is not a timetable for carrying people. It is a timetable for keeping something moving.'] },
    ex_car: { style: 'note', title: 'A CARRIAGE', pages: ['Seats still in their plastic. An advert above the door for a bank that changed its name in 2003. On the floor, one wet footprint, small, three-toed.'] },
    ex_gen: { style: 'note', title: 'A GENERATOR', pages: ['It powers the line. The fuel gauge has been on full since 1999. The mechanic says he has never filled it and has decided not to think about that.'] },
    ex_graf1: { style: 'poster', title: 'GRAFFITI', pages: ['"THEY BUILT IT THE NIGHT THE LIGHTS WENT OUT. ALL OF IT. ONE NIGHT."'] },
    ex_graf2: { style: 'poster', title: 'GRAFFITI', pages: ['"13 IS FOR WAITING"'] },
  });

  Q('underfoot', 'MORE UNDER YOUR FEET', { any: [{ flag: 'sewers_in' }, { flag: 'metro_in' }, { flag: 'sewers2_in' }, { flag: 'metro2_in' }] }, [
    ['Find the drains under the new part of town.', { flag: 'sewers2_in' }, 'The old sewers\' Main St trunk runs on east through a gate. Or lift a manhole in the Exchange.'],
    ['Find the line that never opened.', { flag: 'metro2_in' }, 'A passage north of the Civic Center platform, in the old metro. Or the hoarding on Harbor Ave, in the Exchange.'],
    ['Find the station that is not on the map.', { flag: 'seen_station13' }, 'South of the tracks, between Exchange and Waterfront. Wait for the train to pass.'],
  ], true);
})(typeof window !== 'undefined' ? window : globalThis);
