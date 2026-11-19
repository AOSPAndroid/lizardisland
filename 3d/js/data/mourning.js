// ============================================================================
// THE RABBIT HOLE: mourning. The people at the top told you to stop. You didn't, so they take people you know.
//   - D.deaths: one at a time (game.js deaths()), out on a street and never in the middle of a fight:
//       BENNY (the Kwik Stop) once the first black car has come and three of them have rung you,
//       THE NIGHT NURSE once five of them have rung, OLD WREN once Mother Salt is down ("we have other families").
//   - each one: a call with the news, the place they used to stand left empty (candles, a notice), their DEAD DROP
//     thread goes dead, and a funeral at MERCY HILL CEMETERY, through the gate at the top of Midtown.
//   - the cemetery also holds what the rest of the story buried: the forty-one from the blackout, the Thursday plots
//     the Salt Family fills, a family vault with a doorbell, and (once a machine has put you on its list) a stone
//     with your name on it, dated next Monday.
// Every person, place and family here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, A = D.maps.avalon;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const S = (id, x, y, dir, o) => Object.assign({ k: 'spawn', id, x, y, dir }, o);
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const read = (id, style, title, text) => { D.reads[id] = { style, title, pages: [].concat(text) }; };
  const call = (id, from, req, lines, o) => Object.assign({ id, from, req: req || null, lines }, o || {});
  const txt = (id, from, req, t) => ({ id, from, req: req || null, t });
  D.portraits = D.portraits || {};
  const chat = (id, who, ch, first, again, done) => { D.portraits[who] = ch; D.scripts[id] = [{ if: { not: 'met_' + id }, who, say: first, do: { set: ['met_' + id].concat(done || []) } }, { who, say: again }]; };
  // somebody is gone: their objects only exist while the flag is not set
  const gone = (mapId, id, flag) => { const M = D.maps[mapId]; if (!M) return; for (const o of M.objs) if (o.id === id) { const c = o.if = Object.assign({}, o.if || {}); c.not = [].concat(c.not || [], flag); } };

  // ------------------------------------------------------------------ who, and when
  D.deaths = [
    { flag: 'dead_benny', name: 'BENNY', when: { flag: 'mob_seen', heat: 3 } },
    { flag: 'dead_nurse', name: 'THE NIGHT NURSE', drop: 'nurse', when: { flag: 'dead_benny', heat: 5 } },
    { flag: 'dead_wren', name: 'OLD WREN', drop: 'wren', when: { flag: 'saltship_boss' } },
  ];
  if (D.friends) { if (D.friends.nurse) D.friends.nurse.dead = 'dead_nurse'; if (D.friends.wren) D.friends.wren.dead = 'dead_wren'; }
  gone('shop', 'benny', 'dead_benny'); gone('avalon', 'wren', 'dead_wren'); gone('avalon', 'al_wren', 'dead_wren'); gone('district', 'rm_nurse', 'dead_nurse');

  // where they used to be
  if (D.maps.shop) D.maps.shop.objs.push(N('kw_newkid', 'intern', 9.6, 1.25, { if: { flag: 'dead_benny' } }));
  chat('kw_newkid', 'THE NEW KID AT THE KWIK STOP', 'intern', ['Benny? They found him in the walk-in. Behind the ice. They said he slipped.', 'I started Monday. The man from head office said not to look behind the ice. So I don\'t. I\'m not going to.', 'His hot dog\'s still on the roller. Nobody will let me throw it away. It turns to face the door when people come in.'],
    ['I don\'t look behind the ice.']);
  A.objs.push(P('candles', 25.4, 9.6, { if: { flag: 'dead_benny' }, read: 'mh_kwik_candles' }), W('notice', 30, 8, { if: { flag: 'dead_benny' }, read: 'mh_kwik_notice' }),
    P('candles', 73.6, 5.4, { if: { flag: 'dead_wren' }, read: 'mh_wren_bench' }));
  if (D.maps.district) D.maps.district.objs.push(P('candles', 157.4, 93.6, { if: { flag: 'dead_nurse' }, read: 'mh_nurse_spot' }));
  read('mh_kwik_candles', 'note', 'CANDLES', ['Tea lights in a row on the step, a can of the cheap cola he liked, and a hot dog in a paper sleeve that somebody has written THANK YOU on.']);
  read('mh_kwik_notice', 'notice', 'THE KWIK STOP', ['CLOSED TODAY. BENNY, WHO WORKED THIS COUNTER FOR THIRTY-ONE YEARS. HE KNEW WHAT YOU WANTED BEFORE YOU DID. SERVICE AT MERCY HILL.']);
  read('mh_wren_bench', 'note', 'THE PIGEON BENCH', ['The pigeons still come, at the same time, every day. They wait on the bench where he sat. Nobody has told them.']);
  read('mh_nurse_spot', 'note', 'CANDLES', ['A ring of candles and a folded uniform. A card: "SHE DID THE NIGHTS SO WE COULD SLEEP." Someone has added, smaller: "THEY SAY ON SHIFT. SHE WAS OFF THAT NIGHT."']);

  // the news reaches you first (ahead of anything else waiting to ring)
  D.calls.unshift(
    call('d_benny', 'DANA VOX', { flag: 'dead_benny' }, ['It\'s Dana. Sit down if you can.', 'Benny\'s dead. The Kwik Stop. They found him in the walk-in freezer, behind the ice. They\'re saying he slipped.', 'The receipts he was keeping are gone. Somebody knew exactly where to look. He only told one person where he hid them. He told you. On this phone.', 'The funeral\'s at Mercy Hill, through the gate at the top of Midtown. Go. I can\'t. They\'ll be watching who goes.']),
    call('d_nurse', 'ST. WAKEFIELD\'S (A RECORDING)', { flag: 'dead_nurse' }, ['"This is St. Wakefield\'s. We are returning this telephone to its contacts."', '"Its owner passed away peacefully, on shift, last night. The family asks for privacy. The hospital asks for nothing to be written down."', '"Interment at Mercy Hill. Thank you for your understanding. This message will not be repeated."']),
    call('d_wren', 'DANA VOX', { flag: 'dead_wren' }, ['Dana. Wren\'s gone.', 'They found him on the harbour steps this morning. They\'re saying his heart. His birds came home without him.', 'You sank their boat and the next morning there\'s a man on the steps. That\'s not a coincidence. That\'s an invoice.', 'Mercy Hill, tomorrow. I\'ll be there this time. I don\'t care who\'s watching.']),
  );
  D.texts.push(
    txt('t_d_teller', 'THE LONG BANK', { flag: 'dead_benny' }, 'Condolences. A small balance has been settled. Please do not reply to this message.'),
    txt('t_d_nurse', 'NIGHT SHIFT', { flag: 'dead_nurse' }, 'this phone has been returned to the hospital. please remove this number from your contacts'),
    txt('t_d_wren', 'OLD WREN', { flag: 'dead_wren' }, '(No words. A photograph of an empty pigeon loft, the little door wide open.)'),
  );
  // what DEAD DROP shows in their threads (main.js sends this once, when they die)
  D.deathDrop = 'THIS NUMBER IS NO LONGER IN SERVICE.';

  // ------------------------------------------------------------------ MERCY HILL CEMETERY
  {
    const CW = 92, CH = 62, paint = [['fill', 'T'], [',', 1, 1, CW - 2, CH - 2]], objs = [], facades = [];
    const bld = (x0, y0, x1, y1, h) => { paint.push(['B', x0, y0, x1, y1]); if (h) paint.push(['ht', h, x0, y0, x1, y1]); };
    const front = (x0, x1, y1, style, col, sign) => facades.push(Object.assign({ x0, x1, y1, style, col }, sign ? { sign } : {}));
    paint.push(['d', 45, 13, 46, CH - 1], ['d', 4, 42, 87, 43], ['d', 4, 13, 87, 14]);                           // the main walk, the cross walks
    bld(38, 3, 53, 12, 16); front(38, 53, 12, 'temple', [176, 170, 160], 'MERCY HILL CHAPEL');
    bld(72, 4, 84, 11, 14); front(72, 84, 11, 'brick', [120, 104, 96], 'CREMATORIUM');
    bld(5, 4, 15, 10, 12); front(5, 15, 10, 'museum', [96, 104, 120], 'COLDBLOOD');
    bld(5, 50, 13, 56, 10); front(5, 13, 56, 'cabin', [120, 96, 72], 'GROUNDS');
    paint.push(['d', 21, 46, 37, 57]);                                                                         // the Thursday plots: raw earth
    const doors = [[45, 12, 'boarded'], [78, 11, 'boarded'], [10, 10, 'boarded'], [9, 56, 'boarded']];
    // the old graves: two fields of stones either side of the main walk
    const EPI = ['BELOVED. CALM AT LAST.', 'HE NEVER ASKED. HE WAS NEVER ASKED.', 'SHE WENT QUIETLY. EVERYBODY HERE DID.', 'RESTING. AS INSTRUCTED.', 'GONE TO THE OTHER SIDE OF THURSDAY.', 'A GOOD NEIGHBOUR. A GOOD LISTENER. A GOOD LISTENER.', 'HE ALWAYS LOOKED UP.', 'TAKEN TOO SOON, AND FILED TOO LATE.', 'MOTHER. WIFE. PARTICIPANT.', 'IN LOVING MEMORY. MEMORY PROVIDED BY AVALON HOLDINGS.'];
    EPI.forEach((t, k) => read('mh_grave' + k, 'plaque', 'A GRAVESTONE', [t]));
    for (let gy = 17; gy <= 38; gy += 4) for (let gx = 6; gx <= 38; gx += 4) objs.push(P('memorial', gx, gy, { read: 'mh_grave' + ((gx * 3 + gy * 7) % EPI.length) }));
    for (let gy = 17; gy <= 38; gy += 4) for (let gx = 60; gx <= 86; gx += 4) objs.push(P('memorial', gx, gy, { read: 'mh_grave' + ((gx * 5 + gy) % EPI.length) }));
    // the forty-one: small stones in a perfect block, no names
    for (let k = 0; k < 41; k++) objs.push(P('stone', 58 + (k % 9) * 3, 46 + Math.floor(k / 9) * 2.6, k === 40 ? { read: 'mh_41' } : {}));
    objs.push(P('sign', 56.4, 45.2, { read: 'mh_41sign' }), P('sign', 20.2, 45.2, { read: 'mh_thursday' }), P('boxes', 34, 47, { read: 'mh_tags' }));
    // the new graves, by the chapel: each one only once they are gone
    const fresh = [['benny', 41, 17, 'dead_benny'], ['nurse', 50, 17, 'dead_nurse'], ['wren', 41, 23, 'dead_wren']];
    for (const [who, x, y, flag] of fresh) objs.push(P('memorial', x, y, { if: { flag }, read: 'mh_stone_' + who }), P('candles', x + 1.6, y + 0.8, { if: { flag } }));
    objs.push(P('pigeons', 42.8, 22.2, { if: { flag: 'dead_wren' } }));
    // your own stone, once the machine has put you on its list
    objs.push(P('memorial', 86, 56, { if: { hyp: 'h_lullaby' }, read: 'mh_yours' }), P('candles', 87.6, 56.8, { if: { hyp: 'h_lullaby' } }));
    // the funerals: mourners at the graveside until you have spoken to the one who matters
    const mourn = (flag, done, list) => list.forEach(([id, ch, x, y, face]) => objs.push(N(id, ch, x, y, { face: face || 'up', if: { flag, not: done } })));
    mourn('dead_benny', 'mourned_benny', [['mh_bennymum', 'granny', 41, 19.6], ['mh_regular', 'tourist', 43.4, 19.8], ['mh_suit1', 'suit', 37.6, 20.6], ['mh_suit2', 'suit', 38.8, 21.2], ['mh_suit3', 'suit', 36.4, 21.2]]);
    mourn('dead_nurse', 'mourned_nurse', [['mh_sister', 'curator', 50, 19.6], ['mh_board', 'suit', 52.6, 19.6], ['mh_porter', 'janitor', 48, 20]]);
    mourn('dead_wren', 'mourned_wren', [['mh_dana', 'dana', 41, 25.6], ['mh_ophelia', 'ophelia', 43.2, 25.8], ['mh_sal', 'fisher', 39, 25.8]]);
    objs.push(N('mh_keeper', 'janitor', 10, 58.2, { face: 'up' }), P('crate', 14.6, 58.4), P('bench', 30, 13.2), P('bench', 62, 13.2),
      P('sign', 47.6, 58.4, { read: 'mh_gate' }), P('statue', 45.5, 28, { read: 'mh_angel' }), W('notice', 10, 10, { read: 'mh_vault' }),
      P('streetlamp', 44, 44), P('streetlamp', 48, 44), P('streetlamp', 44, 15), P('streetlamp', 48, 15),
      L(44, 44, 26, '#ffd9a0'), L(48, 15, 26, '#ffd9a0'), L(41, 17, 18, '#ffb060', { flicker: 1, if: { flag: 'dead_benny' } }), L(50, 17, 18, '#ffb060', { flicker: 1, if: { flag: 'dead_nurse' } }),
      L(41, 23, 18, '#ffb060', { flicker: 1, if: { flag: 'dead_wren' } }), L(86, 56, 16, '#9fb8ff', { pulse: 1, if: { hyp: 'h_lullaby' } }),
      S('fromcity', 45.5, 59.4, 'up'), X('tocity', 45, CH - 1, 'avalon', 'cemeterygate', { tw: 2 }),
      Z('mhz0', 0, 0, CW - 1, CH - 1, { set: 'cemetery_in' }), Z('mha1', 56, 44, 86, 58, { area: 'THE FORTY-ONE' }), Z('mha2', 20, 44, 38, 58, { area: 'THE THURSDAY PLOTS' }), Z('mha3', 36, 15, 55, 27, { area: 'NEW GRAVES' }));
    D.maps.cemetery = { name: 'MERCY HILL CEMETERY', size: [CW, CH], theme: 'country', wallH: 14, dark: 0.6, dayDark: 0.3, outdoor: true, music: 'tense', dayMusic: 'tense', paint, objs, facades, doors };
    // the gate, at the top of Midtown
    A.paint.push([':', 212, 0, 213, 0]);
    A.objs.push(X('cemeterygate', 212, 0, 'cemetery', 'fromcity', { tw: 2 }), S('cemeterygate', 212.9, 1.6, 'down'), P('sign', 215, 1.4, { read: 'mh_citysign' }));
    D.places.push({ id: 'cemetery', name: 'MERCY HILL CEMETERY (TOP OF MIDTOWN)', map: 'cemetery', at: 'fromcity', req: { flag: 'cemetery_in' } });
  }
  read('mh_citysign', 'sign', 'MERCY HILL CEMETERY', ['THROUGH THE GATE. OPEN DAWN TO DUSK. PLEASE DO NOT FEED THE MOURNERS.']);
  read('mh_gate', 'sign', 'MERCY HILL', ['MERCY HILL CEMETERY. EST. 1888. MUNICIPAL PLOTS AVAILABLE. ENQUIRE ON THURSDAYS.']);
  read('mh_angel', 'plaque', 'THE ANGEL', ['A stone angel with its hands over its ears. The plaque says it was donated by Avalon Holdings, "for the peace of the city".']);
  read('mh_vault', 'notice', 'THE COLDBLOOD VAULT', ['A family vault with a brass doorbell. Under the bell: "THE FAMILY IS NOT RECEIVING. THE FAMILY IS NEVER RECEIVING. DO NOT RING."', 'The bell is polished. Somebody rings it.']);
  read('mh_41sign', 'sign', 'THE FORTY-ONE', ['IN MEMORY OF THOSE WHO PASSED IN THE BLACKOUT. NAMES WITHHELD AT THE REQUEST OF THE INSURER.']);
  read('mh_41', 'plaque', 'A SMALL STONE', ['Forty-one stones, no names, only numbers. This one is number forty-one. The grass on it is warm.']);
  read('mh_thursday', 'sign', 'MUNICIPAL PLOTS', ['THURSDAY INTERMENTS. LAID OUT NEAT. NO VISITORS. NO STONES. NO QUESTIONS.']);
  read('mh_tags', 'note', 'A BOX OF TAGS', ['Paper tags with string, already filled in: "REPOSSESSED." The same tidy hand as the tags at the fish market. Salt and Sons deliver here.']);
  read('mh_stone_benny', 'plaque', 'BENNY', ['BENEDICT "BENNY" ALVES. HE KNEW WHAT YOU WANTED BEFORE YOU DID.', 'Somebody has left a hot dog on the stone. It has turned to face the gate.']);
  read('mh_stone_nurse', 'plaque', 'THE NIGHT NURSE', ['MARGARET QUAYLE, NIGHT SISTER. SHE DID THE NIGHTS SO THE CITY COULD SLEEP.', 'The hospital paid for the stone. The hospital chose the words. There are no dates on it.']);
  read('mh_stone_wren', 'plaque', 'OLD WREN', ['PROFESSOR ALASDAIR WREN. HE TAUGHT BIRDS TO CARRY WHAT PEOPLE WERE TOO FRIGHTENED TO SAY.', 'A pigeon is sitting on the stone. It does not move when you come close.']);
  read('mh_yours', 'plaque', 'A NEW STONE', ['It has your name on it. Your real one. Under it, a date: next Monday. Under the date, one word, in the same neat type as the list: PENDING.']);

  // ------------------------------------------------------------------ what people say at the graveside
  D.portraits['THE GROUNDSKEEPER'] = 'janitor';
  D.scripts.mh_keeper = [
    { if: { flag: 'dead_wren' }, who: 'THE GROUNDSKEEPER', say: ['Three of yours now. I keep count. Nobody asks me to. I just do.', 'The Thursday men came by last night and measured a plot by the gate. Nobody\'s booked it. They said it\'s for "whoever\'s next". Then they looked at me.'] },
    { if: { flag: 'dead_benny' }, who: 'THE GROUNDSKEEPER', say: ['You knew the Kwik Stop man? I dug that one myself. The cards said "accident". The cards always say accident.', 'There were three men in suits at the back of his service. They held sandwiches. They didn\'t eat them. I\'ve dug forty years of graves and I\'ve never seen that.'] },
    { who: 'THE GROUNDSKEEPER', say: ['Mercy Hill. Two fields of the old families, the forty-one at the bottom, and the Thursday plots by my lodge.', 'Thursday, a van comes. Salt and Sons, fresh fish. They lay them out neat. I fill them in. Nobody comes to visit the Thursdays. You can, if you like. Somebody should.', 'The vault at the top is the Coldbloods\'. Somebody rings the bell at night. From the inside.'] },
  ];
  chat('mh_bennymum', 'BENNY\'S MOTHER', 'granny', ['You\'re the one he talked about. The one who asks things. He liked you. He said you were the only customer who ever asked him how he was.', 'They told me he slipped. Thirty-one years in that freezer, he never slipped once. He was careful. He was so careful.', 'Those men at the back sent a wreath. Six feet across. I put it in the bin. Find out who sent it. Find out and don\'t let them send another one.'],
    ['Find out who sent the wreath.'], ['mourned_benny']);
  chat('mh_regular', 'A KWIK STOP REGULAR', 'tourist', ['Thirty years I bought a paper off him. He knew I took sugar before I knew. Who kills a man like that?'], ['He knew I took sugar.']);
  chat('mh_suit1', 'A MAN IN A SUIT', 'suit', ['(He is holding a sandwich in its wrapper. He does not look at you.)', 'Condolences. On behalf of the board. Of nothing in particular.'], ['(He holds the sandwich.)']);
  chat('mh_suit2', 'A MAN IN A SUIT', 'suit', ['We were asked to attend. We always attend. It is in the contract.'], ['We always attend.']);
  chat('mh_suit3', 'A MAN IN A SUIT', 'suit', ['Lovely service. Very neat. Thursday-standard.'], ['Very neat.']);
  chat('mh_sister', 'THE NURSE\'S SISTER', 'curator', ['Twenty years of nights and they say she died "on shift". She was off that night. I had her round for dinner. She left at nine to fetch something from the linen room.', 'She said someone had been asking about you. She said she told them nothing. Twice. She said the second time was the mistake.', 'Don\'t you dare stop. Not now. Not after this.'],
    ['Don\'t you dare stop.'], ['mourned_nurse']);
  chat('mh_board', 'A MAN FROM THE HOSPITAL BOARD', 'suit', ['A tragedy. Peacefully, on shift. That is what the certificate says, and the certificate is very well qualified.'], ['The certificate is very well qualified.']);
  chat('mh_porter', 'A HOSPITAL PORTER', 'janitor', ['They changed the lock on the linen room the morning after. I still have the old key. It doesn\'t fit any more. Nothing fits any more.'], ['Nothing fits any more.']);
  chat('mh_dana', 'DANA VOX', 'dana', ['(Sunglasses. She does not take them off.)', 'Forty years he flew those birds with notes nobody else would carry. They let him do it because they thought it was harmless. An old man and his pigeons.', 'Then you came along, and suddenly nothing was harmless. That\'s not your fault. Don\'t you ever think that\'s your fault. It\'s theirs. Every single stone up here is theirs.', 'Keep going. Write it all down. Somebody has to be the record.'],
    ['Somebody has to be the record.'], ['mourned_wren']);
  chat('mh_ophelia', 'OPHELIA', 'ophelia', ['His birds came to my shop this morning. All of them. They sat on the shelves and wouldn\'t leave. I think they wanted somebody to know.'], ['They wanted somebody to know.']);
  chat('mh_sal', 'SAL', 'fisher', ['I came up from the sewers for this. First time in daylight in a year. The sun\'s too loud.', 'He sent me a bird once, down a drain. The bird found me. Think about that. A bird found me, down there.'], ['A bird found me.']);

  // ------------------------------------------------------------------ the quest, the news, the questions
  D.quests.push({ id: 'mourning', title: 'THE PEOPLE THEY TOOK', side: true, req: { flag: 'dead_benny' }, steps: [
    { text: 'Go to Benny\'s funeral at Mercy Hill.', done: { flag: 'mourned_benny' }, hint: 'Through the gate at the top of Midtown. Talk to his mother.' },
    { text: 'Find out who the Night Nurse told.', done: { flag: 'mourned_nurse' }, hint: 'Her sister will be at Mercy Hill, once she is buried.' },
    { text: 'Say goodbye to Old Wren.', done: { flag: 'mourned_wren' }, hint: 'Dana said she would be at Mercy Hill this time.' },
  ] });
  if (D.asks) D.asks.push({ when: { flag: 'mourned_benny' }, q: 'Who sent the six-foot wreath to Benny\'s funeral?', ans: null },
    { when: { flag: 'dead_wren' }, q: 'The groundskeeper says a plot by the gate is booked for "whoever\'s next". Who booked it?', ans: null },
    { when: { hyp: 'h_lullaby', flag: 'cemetery_in' }, q: 'There is a stone at Mercy Hill with your name on it, dated next Monday. Who paid for it?', ans: null });
  if (D.feed) D.feed.push(
    { a: 'gordo', t: 'RIP benny from the kwik stop. 31 years of hot dogs. police say freezer accident. police say a lot of things', req: { flag: 'dead_benny' } },
    { a: 'city', t: 'St. Wakefield\'s mourns a valued member of the night staff, who passed away peacefully on shift. The hospital will not be taking questions.', req: { flag: 'dead_nurse' } },
    { a: 'hush', t: 'the man with the pigeons is dead. the birds are still flying the routes. they have nothing to carry. they fly them anyway', req: { flag: 'dead_wren' } },
    { a: 'city', t: 'MERCY HILL: Thursday interments continue as normal. Please keep to the paths. Please do not read the tags.', req: { flag: 'cemetery_in' } },
  );
  D.areaSub = Object.assign(D.areaSub || {}, { cemetery: 'OPEN DAWN TO DUSK. CLOSED ON THURSDAYS.' });
})(typeof window !== 'undefined' ? window : globalThis);
