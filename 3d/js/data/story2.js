// ============================================================================
// THE RABBIT HOLE: the main story that runs through every level. "Rex was never the source.
// He was a relay." The HUM (Chapter 1's signal) is broadcast through relays hidden behind every
// strange thing in New Avalon. Some conspiracies are covers for a relay; some are hoaxes that
// someone planted on top of one. Pull a relay core in each place; with 12 of them, the WAVE 9 tower
// can be climbed, and THE BOARD that bought the HUM is waiting at the top.
// THE BOARD is a made-up company board. No real group, family, faith or nation is behind anything here.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const NEED = 12;
  D.storyNeed = NEED;
  Object.assign(D.props, { relaybox: { w: 6, h: 5 }, owlstatue: { w: 19, h: 12 } });
  D.items.node = { name: 'RELAY CORE', stack: true, desc: 'A fist-sized core pulled out of a HUM relay. It is still warm. Every one you pull, the city gets a little louder, in a good way.' };

  // ------------------------------------------------------------------ the hand-made places hide relays too
  const addRelay = (map, id, x, y) => D.maps[map].objs.push(P('relaybox', x, y, { id: map + '_relay', act: 'relay_' + id, relay: 'relay_' + id }));
  addRelay('station', 'station', 23.2, 42.2);
  addRelay('archives', 'archives', 25, 16.5);
  addRelay('bunker', 'bunker', 27.4, 6);
  addRelay('lodge', 'lodge', 19.6, 5.2);
  addRelay('pyramid', 'pyramid', 26, 6);
  // the Galleria's core was a relay all along: unplugging it counts
  D.scripts.mallcore[1].do = { clue: 'relay_core', set: ['mall_quiet', 'relay_mall'], give: 'node' };

  // what each relay was hiding behind (the link from every branch to the main story)
  const R = (id, lines) => { D.scripts['relay_' + id] = [{ if: { flag: 'relay_' + id }, say: ['Unplugged. This place is quiet now.'] }, { say: lines, do: { give: 'node', set: 'relay_' + id } }]; };
  R('station', ['Behind the transmitter core: a second, smaller box with a WAVE 9 logo and a label: "RELAY 0".', 'Rex was not the source. Neither is this. You pull the core. It is labeled with an address: "THE TOP".']);
  R('archives', ['Behind the switchboard, a relay still wired to socket "QH". QUIET HOUR never ended. It just got quieter.', 'You pull the core. Tape 41 stops humming.']);
  R('bunker', ['Gordo\'s radio was not just picking up numbers. A relay is soldered inside it. He built a shelter around the one thing he was hiding from.', 'You pull the core. The numbers stop.']);
  R('lodge', ['In a drawer, perfectly level: a relay the Lodge pulled out of the Old Town sewer in 1999 and "leveled".', 'Its core is still warm. They never knew what it was. They only knew it was crooked.']);
  R('pyramid', ['Inside the sarcophagus base: a relay with a 1931 installation tag. The Founder was not chasing pyramid power. He was sitting on the HUM.', 'You pull the core. The stars on the ceiling look a little more like a cereal box.']);
  R('w9', ['Under the throne: a relay feeding a hum into every human suit. That is why the lizards never notice they are lizards.', 'You pull the core. Somewhere, four hundred suits itch.']);
  R('grove', ['Inside the Great Owl statue\'s chest: a relay. The Grove Club burns its worries in front of it every summer, and every summer the worries come back a little quieter.', 'You pull the core. The owl\'s eyes go dark.']);
  R('factory', ['Wired into the crunch line: the relay that puts "a pinch of the HUM" into every bag.', 'You pull the core. Ten thousand bags of Crunch-O\'s stop vibrating.']);
  R('site9', ['Behind the black office: a relay disguised as a filing cabinet labeled ALIENS (FAKE, BACKUP).', 'The aliens were the cover. The relay was the thing. You pull it.']);
  R('cloud', ['The Cloudmaker\'s runway beacon is a relay, drawing the HUM into the clouds over the city.', 'You pull the core. The next cloud over Elm Park is just a cloud.']);
  R('film', ['Behind the fake moon: a relay that played under every frame of MOON BEACH PARTY. Test audiences reported "a deep sense of calm" and "no questions".', 'You pull the core.']);
  R('atlantis', ['The Keeper was guarding a relay disguised as the Atlantis World ticket booth. The crabs liked the warmth.', 'You pull the core. The crabs look disappointed.']);
  R('draco', ['Under the Empress\'s throne: the relay that keeps the empire oversold and too sleepy to conquer anything.', 'You pull the core. Somewhere, a lizard asks for a refund.']);
  R('floor33', ['Behind the giant eye: a relay. The Order never needed mystery. It needed the HUM.', 'You pull the core. The eye blinks. For the first time.']);
  R('hotel', ['Under the conference table: a relay. That is why the summit never decides anything. It is not supposed to.', 'You pull the core. Someone upstairs finally makes a decision: warmer shrimp.']);
  R('timelab', ['The lamp room\'s dial is driven by a relay. The HUM holds the harbor in the same Thursday so nobody notices anything changing.', 'You pull the core. Somewhere, it becomes Friday.']);
  R('ghostship', ['In the captain\'s cabin: a relay, painted over eleven times. The ship was not hiding from the navy. It was hiding the relay.', 'You pull the core. The fog thins.']);
  R('mothwoods', ['Under the moth\'s perch: a relay the Mothman has been sitting on, wings spread, to muffle it.', '"Thank you, little light," says the moth. You pull the core.']);
  R('buried', ['Behind the Giant: a relay, bolted to the Palace of the Future in 1898 under a sign: "THE VOICE OF TOMORROW".', 'You pull the core. Tomorrow sounds different.']);
  R('skyproj', ['Under the dome: the master relay for Phase 2, wired to the seam in the sky.', 'You pull the core. The seam flickers. It does not close.']);

  // ------------------------------------------------------------------ the Owl Grove's centerpiece: a giant carved owl
  (() => {
    const M = D.maps.grove, r = M.rooms[M.rooms.length - 1];
    M.objs.push(P('owlstatue', r.x0 + 6.5, r.y0 + 4.6, { read: 'owl_statue' }), { k: 'light', x: r.x0 + 6.5, y: r.y0 + 5, r: 34, col: '#ffb060', flicker: 1 });
    const owl = M.objs.find(o => o.type === 'owl'); owl.y = r.y0 + 7.4;
    const trail = M.rooms[0]; M.objs.push(P('totem', trail.x0 + 11, trail.y0 + 1.4, { read: 'owl_small' }));
  })();
  D.reads.owl_statue = { style: 'plaque', title: 'THE GREAT OWL', pages: ['Forty feet of carved cedar, wings folded, staring over the clearing. Its eyes are two lamps behind amber glass.', 'A plaque: "PRESENTED TO THE GROVE CLUB, 1911. BURN YOUR WORRIES. LEAVE THEM HERE."', 'Up close, the owl\'s chest hums.'] };
  D.reads.owl_small = { style: 'plaque', title: 'A LITTLE WOODEN OWL', pages: ['A carved owl the size of a cat, on a post. Someone has carved an arrow underneath, pointing deeper into the woods.', '"THE BIG ONE IS THAT WAY."'] };
  // the summit's guest list without anyone who could be read as a real group
  D.reads.ht_desk.pages = ['Guests: "A shipping heir." "The man who owns most of the yogurt." "A retired weatherman." "A very old duchess (fictional)."', 'Each name is followed by a dietary requirement. Most of them say "shrimp".'];

  // ------------------------------------------------------------------ THE TOP OF THE TOWER (the finale)
  D.buildLevel({ id: 'tower', name: 'THE TOP OF THE TOWER', place: 'THE WAVE 9 TOWER', theme: 'station', dark: 0.6, lightCol: '#ff7ac8', flicker: 1, music: 'boss', relay: false,
    entry: { map: 'station', at: 'towerhatch', walk: false, kind: 'stairsdown', x: 39.6, y: 42.2, sx: 37.6, sy: 42.2, sdir: 'right', needs: { flag: 'rex_dead', has: { node: NEED } }, deny: 'towerdeny', label: 'CLIMB' },
    rooms: [
      { name: 'THE MAST STAIRS', floor: 'm', foes: ['suit', 'suit', 'guard'], gate: 'clear', walls: [['wallscreens', 6.5, { read: 'tw_screens' }]] },
      { name: 'THE RELAY FARM', floor: 'n', foes: ['tvhead', 'tvhead', 'drone'], gate: 'sensors', props: [['server', 1.6, 7.4], ['server', 12, 7.4]] },
      { name: 'THE COOLING TANK', floor: 'n', swim: true, foes: ['rat', 'rat'], gate: 'open' },
      { name: 'THE ARCHIVE OF EVERYONE', floor: 'c', foes: ['intern', 'intern', 'mib'], gate: 'key', props: [['cabinet', 2, 1.2, { read: 'tw_files' }], ['cabinet', 11.5, 1.2]],
        clue: ['desk2', 2.4, 7.2, 'hum_schedule', ['A broadcast schedule, one page per day, going back to 1983: "HUM: ON. LEVEL: CALM. LEVEL ON WEEKENDS: CALMER."', 'Today\'s page has your address on it. Under it: "LEVEL: MAXIMUM. HE IS ASKING QUESTIONS."']] },
      { name: 'THE BOARDROOM DOOR', floor: 'k', foes: ['suit', 'lizard', 'acolyte'], gate: 'levers', levers: { order: [1, 0, 2], plaque: 'tw_plaque' } },
      { name: 'THE BOARDROOM', floor: 'k', dark: 0.45, clue: ['monitor', 11.4, 7.2, 'board_charter', ['A framed charter: "AVALON HOLDINGS. Owners of WAVE 9, NutriMax, the Galleria, Lunar Pictures, the Bellwether, the Cloud Station, and the sky (pending)."', '"Mission: a calm city buys more and asks less. Method: the HUM."']] },
    ],
    boss: ['board', 6.5, 3.6], reward: ['heartc', 2.5, 6.6], hyp: 'h_owner',
    kit: { map: 'station', at: 'towerhatch', st: { items: { bat: true, flashlight: true, hat: true, camera: true, masterkey: true, node: NEED }, maxHp: 14,
      flags: { day: true, station_in: 1, news_clear: 1, onair_open: 1, dale_dead: 1, ctrl_open: 1, rex_dead: 1, gate_open: 1, service_open: 1 }, persist: { 'station/rex': 'dead', 'station/dale': 'dead', 'station/bigdoor': 'open', 'station/archdoor': 'open' } } } });
  Object.assign(D.clues, {
    hum_schedule: { kind: 'doc', title: 'THE HUM SCHEDULE', text: 'Every day since 1983: "HUM: ON. LEVEL: CALM." Today, your address: "LEVEL: MAXIMUM. HE IS ASKING QUESTIONS."', img: 'notes' },
    board_charter: { kind: 'doc', title: 'THE BOARD\'S CHARTER', text: 'Avalon Holdings owns the station, the snacks, the mall, the studio, the hotel, the clouds and (pending) the sky. "A calm city buys more and asks less."', img: 'stub' },
  });
  D.hyps.h_owner = { a: 'hum_schedule', b: 'board_charter', title: 'THE HUM WAS FOR SALE', text: 'No lizards, no aliens, no ancient empire behind it. A company bought a signal that makes a city calm, and sold the calm back to it. Every conspiracy in town was either a cover for a relay or a hoax planted on top of one.', do: { set: 'hum_solved', obs: -20, ending: 'finale' } };
  D.endings = { finale: { lines: [
    'At 3:33 a.m. the WAVE 9 tower went quiet.',
    'Across New Avalon, people woke up for no reason, and stayed up, and talked.',
    'The Crunch-O\'s stopped humming. The clouds were only clouds. In the harbor, it was finally Friday.',
    'Dana Vox ran the story. Nobody called it a conspiracy. They called it the news.',
    'You slept for fourteen hours.',
    'When you woke up, the sky still had a seam.',
  ], after: 'Your computer pings. A new thread on the Burrow: "anyone else notice the sky has a SEAM?" ... Some holes go deeper than others.' } };

  // ------------------------------------------------------------------ the main quest
  const steps = [
    ['Dana says Rex was only a relay. Find the other relays of the HUM.', { has: { node: 2 } }, 'Every strange place in New Avalon hides one: each level has a humming box in its last room. The Lodge compass points at them.'],
    ['Pull 6 relay cores.', { has: { node: 6 } }, 'Try any place you have not finished: the Archives, the Pyramid, Warehouse 9, the islands...'],
    ['Pull ' + NEED + ' relay cores. The tower cannot keep broadcasting without them.', { has: { node: NEED } }, 'There are 21 relays in all. You only need ' + NEED + '.'],
    ['Climb the WAVE 9 tower.', { flag: 'tower_in' }, 'In the WAVE 9 transmitter hall, where you beat Rex: the maintenance hatch in the bottom-right corner leads up the mast.'],
    ['Silence the HUM.', { flag: 'tower_boss' }, 'The Board is at the very top.'],
    ['Put the last two pieces together on your board.', { hyp: 'h_owner' }, 'The HUM schedule and the Board\'s charter.'],
  ];
  const sigIdx = D.quests.findIndex(q => q.id === 'signal');
  D.quests.splice(sigIdx + 1, 0, { id: 'hum', title: 'THE HUM NETWORK', req: { any: [{ flag: 'rescued' }, { has: { node: 1 } }] }, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  // every level's own quest ends by pulling its relay
  const QR = { blackout: 'archives' };
  for (const q of D.quests) { const rf = 'relay_' + (QR[q.id] || q.id); if (D.scripts[rf] && !q.steps.some(s => s.done && s.done.flag === rf)) q.steps.push({ text: 'Pull the HUM relay hidden here.', done: { flag: rf }, hint: 'A humming box, usually in the last room. The Lodge compass points at it.' }); }

  Object.assign(D.scripts, {
    towerdeny: [
      { if: { not: 'rex_dead' }, say: ['A maintenance hatch. Rex Varnish is standing between you and it.'] },
      { say: ['A maintenance hatch up the mast. A panel next to it: "RELAYS ONLINE: TOO MANY. ACCESS DENIED."', 'The tower is still drawing power from its relays. Pull more of them (you need ' + NEED + ').'] },
    ],
  });
  D.scripts.dana.unshift({ if: { flag: 'rescued', not: 'hum_lead' }, who: 'DANA VOX', say: ['You\'re back. Good. I traced the HUM.', 'It isn\'t one signal. It\'s a network. Relays, hidden behind every strange thing in this town: the mall, the woods, the harbor, the islands. Every crazy story you read on the Burrow is sitting on top of one.', 'Pull enough of them and the tower goes deaf. Then we climb it. Together. Well. You climb. I\'ll write.'], do: { set: 'hum_lead' } });
  D.forum.threads.push({ id: 'humnet', board: 'lc', no: 4418001, req: { flag: 'rescued' }, onRead: { set: 'hum_lead' }, title: 'DANA_VOX: the HUM is a network. here is the map', op: { text: 'i was the missing journalist. hi. the signal that took me is not just WAVE 9. there are relays all over new avalon, behind every story you lot argue about. pull them and the tower goes quiet.' },
    posts: [{ text: 'is this... the actual dana vox' }, { text: 'so the lizards AND the owl AND the mall are the same thing??' }, { text: 'no. most of those are hoaxes. the hoaxes are just sitting on the relays. that is the point of a hoax' }] });

  Object.assign(D.reads, {
    tw_screens: { style: 'screen', title: 'THE MAST SCREENS', pages: ['RELAYS ONLINE: ' + (21 - NEED) + ' OR FEWER. TOWER STATUS: STRAINING.', 'A blinking line: "THE BOARD IS IN SESSION."'] },
    tw_files: { style: 'paper', title: 'A FILE DRAWER', pages: ['Files on everyone in New Avalon. Most of them say "CALM".', 'Yours is three drawers long.'] },
    tw_plaque: { style: 'plaque', title: 'THE BOARDROOM DOOR', pages: ['"MEMBERS ENTER BY SENIORITY: THE MIDDLE CHAIR, THE LEFT CHAIR, THEN THE RIGHT."', '(The levers, from the left: left chair, middle chair, right chair.)'] },
  });
  Object.assign(D.text, { board: ['MOTION TO SILENCE YOU', 'ALL IN FAVOR', 'THE MOTION CARRIES', 'CALM DOWN'] });
})(typeof window !== 'undefined' ? window : globalThis);
