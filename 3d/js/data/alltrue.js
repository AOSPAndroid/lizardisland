// ============================================================================
// THE RABBIT HOLE: everything is true. In this city every conspiracy theory turns out to be true; that's the joke. The
// older chapters had twelve "DEBUNKED" endings. This file turns each of them true, with a twist, keeping every id (so
// quests, flags and checks still work): the theory, its two pieces of evidence, what you read when you find them, and
// what the boss says when they go down. Loaded after every chapter it rewrites.
//   THE PARK UFO FOLLOWS MIA HOME            THE BALLOON WAS THE COVER STORY        THE OWL EATS THE CITY'S WORRIES
//   THE VISITORS ORDERED A PYRAMID           THE BEACH MOVIE WAS A COVER FOR THE SET ATLANTIS WORLD WAS BUILT ON ATLANTIS
//   THE EYE DROPS ARE HOW THEY WATCH         THE BUFFET DECIDES THE WORLD           THE GLIMMER REALLY DID VANISH
//   THE WORLD'S FAIR WAS BUILT ON TARTARIA   THE EARTH IS HOLLOW (WE LEFT THE LIGHT ON)
//   THE RUMOURS WERE A SMEAR CAMPAIGN: this one was already a true conspiracy (one man, fifty fake accounts, aimed at a
//   congregation he had robbed); it only loses its "DEBUNKED" label. The rumour about the congregation stays a lie.
// Every person, firm and place here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, T = D.bossTalk || {};
  const truth = (id, title, text) => { const H = D.hyps[id]; if (!H) return; Object.assign(H, { title, text }); delete H.debunk; };
  const clue = (id, text, title) => { const c = D.clues[id]; if (c) Object.assign(c, { text }, title ? { title } : {}); };
  // what you read when you find a clue: every script node that hands it over (a level's find, or a person), and the
  // repeat line after it in a level's two-node script
  const found = (clueId, lines) => {
    for (const nodes of Object.values(D.scripts)) {
      if (!Array.isArray(nodes)) continue;
      nodes.forEach((n, i) => {
        if (!n || !n.do || n.do.clue !== clueId) return;
        n.say = lines.slice();
        const after = nodes[i + 1];
        if (nodes.length === 2 && after && !after.if && !after.do && Array.isArray(after.say) && after.say.length === 1) after.say = [lines[lines.length - 1]];
      });
    }
  };
  const boss = (type, down, gist) => { if (T[type]) Object.assign(T[type], { down, gist }); };

  // ------------------------------------------------------------------ THE PARK UFO (Chapter 1, Elm Park)
  truth('h_ufo', 'THE PARK UFO FOLLOWS MIA HOME', 'The green lights over Elm Park are a real UFO, about the size of a bin lid. It came down in the pond and adopted a teenager, who stuck LED strips on it so everyone would say "drone". Everyone does. You feel strangely calmer: it seems friendly.');
  clue('ufo_prank', '"It isn\'t a drone. It came down in the pond and now it follows me home. I put lights on it so people think it\'s a drone. Please don\'t tell my mom."');
  found('ufo_prank', ['Shh! I\'m busy hiding a UFO.', '@YOU: You\'re the lights over Elm Park?', '@MIA: No. IT is. It came down in the pond in the summer, about the size of a bin lid, and now it follows me home. I stuck LED strips on it so everyone would say "drone".', 'Everyone says drone. Here. Hush money. Don\'t ruin this. It likes me.']);
  for (const t of D.forum.threads) for (const p of t.posts || []) if (p.req && p.req.flag === 'debunk_ufo') p.text = 'the Elm Park lights are a UFO that LIVES WITH A TEENAGER?? i was right. i was right the whole time. nobody will believe me but i was right';

  // ------------------------------------------------------------------ THE PYRAMID OF AVALON
  truth('h_builders', 'THE VISITORS ORDERED A PYRAMID', 'Forty paid labourers built the Pyramid of Avalon in 1924, with ramps, rope and very good bread. The client who paid them signed with a spiral, the same spiral as the old standing stones: the visitors wanted a landmark they could see from the sky. (The real pyramids in Egypt were built by skilled, organised, paid Egyptian crews. The visitors just liked the shape.)');
  clue('star_map', 'Three stars in a slanted row, "AS ABOVE, SO BELOW". 1924 house paint, copied off a cereal box, but the client asked for those three stars by name: "where home is".');
  clue('bread_receipts', 'The Hall of Records is receipts: forty labourers paid weekly, bread, onions and beer, rope, ramp lumber. And the biggest one: "PAID IN FULL BY THE CLIENT", signed with a spiral.');
  found('bread_receipts', ['The famous Hall of Records. The secret of the ages.', 'It is a box of receipts. "40 labourers, weekly wages. Bread, onions, beer." "Rope, 900 ft." "Ramp lumber." "Cereal (for star chart)."', 'At the bottom, the biggest receipt: "PAID IN FULL BY THE CLIENT." The client signed with a spiral. The same spiral that is cut into the old standing stones.']);
  boss('founder', ['No aliens built it. Forty labourers did, with ramps, rope and a weekly payroll. 1924.', 'But the money... the money came from a client who signed with a spiral and asked for those three stars on the ceiling. It said it wanted to find its way home.', 'We fed the crews bread, onions and beer, the way the real ones were fed. People built every pyramid there is. Somebody just ordered this one.'],
    'Forty paid labourers built the 1924 Pyramid of Avalon; the client who paid for it signed with a spiral and wanted a landmark it could see from the sky.');

  // ------------------------------------------------------------------ THE GROVE (the owl in the woods)
  truth('h_grove', 'THE OWL EATS THE CITY\'S WORRIES', 'The secret gathering in the woods is forty retired dentists in robes, and it really does run something. Every summer they burn the city\'s worries, four thousand of them, in front of the owl. The owl is not plywood. The owl eats.');
  clue('grove_minutes', '40 retired dentists, 2 accountants and a confused tourist. "Worries burned this year: 4,000 (not ours: the city\'s). Owl fed. Motion to stop feeding the owl: rejected, nervously."');
  found('grove_minutes', ['Minutes of the Grove Club, pinned under a stone: "Worries burned this year: 4,000. Not ours. The city\'s. Collected as usual."', '"Owl fed. Motion to stop feeding the owl: rejected, nervously. Attendance: 40 retired dentists, 2 accountants, 1 confused tourist."']);
  boss('owl', ['All right. I\'m a dentist. We\'re all dentists. And two accountants. And a tourist who got lost in 2011 and stayed.', 'We burn the city\'s worries in front of the owl. Not ours: everyone\'s. They come in sacks.', 'If we stop, the owl gets hungry. You do not want to see the owl hungry. Gerald has. Gerald doesn\'t talk now.'],
    'The Grove\'s forty dentists burn the whole city\'s worries every summer for an owl that actually eats them.');

  // ------------------------------------------------------------------ SITE 9 (the Outer Islands)
  truth('h_balloon', 'THE BALLOON WAS THE COVER STORY', 'Site 9\'s "crash-test dummy" is warm, has a pulse, and has a tag stapled to its foot. The weather balloon was the cover story, and "it was aliens" was the cover for the cover, because nobody ever believes aliens.');
  clue('balloon_report', 'The "alien" is tagged PROPERTY OF THE WEATHER BALLOON PROGRAM. The tag is stapled on. The subject is warm. The subject blinks.');
  clue('project_memo', '"Tell everyone it was aliens. Nobody ever believes aliens. Perfect cover. If anyone checks: say crash-test dummy, and staple the tag on tight."');
  found('balloon_report', ['An autopsy table. On it: a "crash-test dummy", very carefully labelled "ALIEN".', 'The report: "Subject has a tag: PROPERTY OF THE WEATHER BALLOON PROGRAM." The tag is stapled on. The subject is warm. The subject blinks.']);
  found('project_memo', ['A memo: "PROJECT MOGUL-ISH: tell everyone it was aliens. Nobody ever believes aliens. Perfect cover."', '"If anyone checks: say crash-test dummy. Staple the tag on tight. Budget for black suits and sunglasses: unlimited."']);
  boss('mibboss', ['It\'s a dummy. A crash-test dummy, off a weather balloon, 1951. It says so on its foot.', '...We stapled that to its foot. Then we told everyone it was aliens, because nobody believes aliens. Best cover there is: the truth, said like a joke.', 'Fifty years in a black suit, guarding something that blinks at me. I\'d like to take my sunglasses off now.'],
    'The Site 9 "dummy" is a real visitor: the weather-balloon tag is stapled on, and "it was aliens" was said like a joke so nobody would believe it.');

  // ------------------------------------------------------------------ LUNAR PICTURES, STAGE 7 (the Outer Islands)
  truth('h_moonset', 'THE BEACH MOVIE WAS A COVER FOR THE SET', 'MOON BEACH PARTY was paid for by a government account and never meant to come out. A surf-monster movie is the perfect excuse to build a Moon and keep it in storage. In 1984 the Avalon Lunar Program needed one (the Tranquillity Backlot, west of Zone 51).');
  clue('call_sheet', '"MOON BEACH PARTY. Scene 41: the astronaut meets the surf monster." Budget: GOVERNMENT ACCOUNT. "DO NOT RELEASE THE FILM."');
  clue('film_reel', 'A monster movie nobody was ever meant to see. The "moon" in every frame is this set, built to be kept: "SET TO STORAGE. HOLD FOR THE PROGRAM. SHIP TO THE DESERT LOT (1984)."');
  found('call_sheet', ['A call sheet from July 1969: "MOON BEACH PARTY. Scene 41: the astronaut meets the surf monster."', '"Budget: GOVERNMENT ACCOUNT (DO NOT RELEASE THE FILM). Lunch: tuna. Wardrobe: please stop wearing the space suits to lunch."']);
  found('film_reel', ['A film can: "MOON BEACH PARTY (1969). Never released. Never meant to be."', 'The beach movie was the excuse to build a Moon and keep it. A note taped to the can: "SET TO STORAGE. HOLD FOR THE PROGRAM. SHIP TO THE DESERT LOT (1984)."']);
  boss('director', ['It\'s MOON BEACH PARTY. 1969. An astronaut meets a surf monster. We never finished it. We were never meant to.', 'The money came from a government account with one note: build a Moon that will last. Every "fake moon" photo anyone ever passed round is my set.', 'In \'84 they trucked it out to the desert and used it for real. I wanted the surf monster in it. They said no.'],
    'The 1969 beach movie was a government-funded excuse to build a Moon set and keep it; it was used for Luna 1 in 1984.');

  // ------------------------------------------------------------------ ATLANTIS
  truth('h_atlantis', 'ATLANTIS WORLD WAS BUILT ON ATLANTIS', 'The theme park was built on top of the real Atlantis to hide it, and sank in 1961 because the real one was still sinking. The 25-cent "Lost Wisdom of the Ancients" in the gift shop is the actual lost wisdom of the ancients. The crabs are the citizens.');
  clue('atlantis_index', 'Laminated books from the gift shop: "Lost Wisdom of the Ancients, 25¢." Inside, star charts nobody alive could draw and a recipe for a metal that doesn\'t exist. They sold the real thing for a quarter.');
  clue('atlantis_plaque', 'ATLANTIS WORLD. Opened 1958, on the old site. Closed 1961 (storm). "Please do not disturb the old site. Please mind the crabs. The crabs are residents."');
  found('atlantis_index', ['A shelf of books, perfectly dry. They are laminated.', 'The catalog: "Lost Wisdom of the Ancients 25¢." You open one. Star charts nobody alive could draw. A recipe for a metal that doesn\'t exist. They sold the real thing for a quarter.']);
  found('atlantis_plaque', ['A bronze plaque: "ATLANTIS WORLD. Opened 1958, on the old site. Closed 1961 (storm)."', '"Please do not disturb the old site. Please mind the crabs. The crabs are residents."']);
  boss('keeper', ['It was ATLANTIS WORLD. A seaside park. Opened 1958. Sank in a storm in 1961.', 'We built it on the old city to hide the old city. Rides on top, an empire underneath. It sank anyway. Atlantis always sinks.', 'The "lost wisdom of the ancients" was twenty-five cents a copy, and it was real. Nobody reads the gift shop.'],
    'Atlantis World was built on top of the real Atlantis to hide it; the gift shop sold the real lost wisdom for a quarter.');

  // ------------------------------------------------------------------ THE ORDER OF THE UNBLINKING EYE (the 33rd floor)
  truth('h_eye', 'THE EYE DROPS ARE HOW THEY WATCH', 'The Order of the Unblinking Eye really is the board of an eye-drop company, and the drops really are how the Order sees everything: one drop and they see what you see, for a week. The eye on the logo was never a symbol. It was a product.');
  clue('eye_logo', 'The all-seeing eye, with a trademark symbol: UNBLINKING EYE DROPS, 1977. "ONE DROP AND WE SEE WHAT YOU SEE." It isn\'t a slogan. It\'s the instructions.');
  clue('board_minutes', '"Q4: four million customers. Eight million eyes we can see through. Proposal: tell nobody what the drops are for. Approved, unanimously, without blinking."');
  found('eye_logo', ['In a glass case: the original drawing of the all-seeing eye. In the corner, a trademark symbol.', 'Underneath: "UNBLINKING EYE DROPS. Approved by the board, 1977. ONE DROP AND WE SEE WHAT YOU SEE." It isn\'t a slogan. It\'s the instructions.']);
  found('board_minutes', ['Minutes of the Order: "Q4: four million customers. That\'s eight million eyes we can see through."', '"Proposal: tell nobody what the drops are for. Approved, unanimously, without blinking."']);
  boss('architect', ['The Eye was our logo. UNBLINKING EYE DROPS, 1977. Trademark and everything.', 'One drop and we see what you see. Four million customers. We see the whole city, a week at a time.', 'We meet on the thirty-third floor because from here you can see the whole city. Not that we need the window.'],
    'The Order of the Unblinking Eye sells eye drops that let it see through its customers\' eyes; four million of them.');

  // ------------------------------------------------------------------ THE SUMMIT (the hotel)
  truth('h_summit', 'THE BUFFET DECIDES THE WORLD', 'The secret summit spends four days on the buffet because the buffet IS the world: cold shrimp means a recession, a melted ice swan turns an election. Nobody decides anything. The catering does.');
  clue('summit_agenda', 'Day 2: the buffet. Day 3: discussion of the buffet. Day 4: the world (see the buffet). In pen: "cold shrimp = recession. no swan = trouble in the east."');
  clue('summit_minutes', '"Agreed: the shrimp was too cold (markets to fall nine percent). Agreed: the ice swan melted early (an election in the east will go the other way). Next year: warmer shrimp, for everyone\'s sake."');
  found('summit_agenda', ['The summit agenda: "DAY 1: Opening remarks. DAY 2: The buffet. DAY 3: Discussion of the buffet."', '"DAY 4: The world (see the buffet)." Somebody has added in pen: "cold shrimp = recession. no swan = trouble in the east."']);
  found('summit_minutes', ['The secret minutes: "Agreed: the shrimp was too cold. Markets to fall nine percent."', '"Agreed: the ice swan melted early. An election in the east will go the other way. Next year: warmer shrimp, for everyone\'s sake."']);
  boss('chairman', ['Four days, and we argue about the shrimp. You think that\'s a joke. It\'s the agenda.', 'The shrimp was cold this year. Watch the markets. The swan melted early. Watch the east.', 'We don\'t run the world. The buffet does. We just eat it and write down what happens.'],
    'The secret summit\'s buffet decides the world: cold shrimp is a recession, a melted swan is an election.');

  // ------------------------------------------------------------------ THE SS GLIMMER (the ghost ship)
  truth('h_ghostship', 'THE GLIMMER REALLY DID VANISH', 'The SS Glimmer was painted with an experimental camouflage that takes a ship out of one more place with every coat. Eleven coats took it out of sight, off the radar, off the charts and out of the world. It drifts somewhere where it is always Thursday.');
  clue('paint_can', '"EXPERIMENTAL CAMOUFLAGE. COAT ONCE ONLY. EACH COAT REMOVES THE VESSEL FROM ONE MORE PLACE: SIGHT, RADAR, CHARTS, MEMORY..." Eleven coats.');
  clue('captains_log', '"Day 2: cannot find the ship. Day 3: the sea cannot find the ship either. Day 40: we are somewhere that is not the sea. It is always Thursday here."');
  found('paint_can', ['Cans of paint labelled "EXPERIMENTAL CAMOUFLAGE. COAT ONCE ONLY."', 'The small print: "EACH COAT REMOVES THE VESSEL FROM ONE MORE PLACE: SIGHT, RADAR, CHARTS, MEMORY..." Every can has been opened. Eleven coats.']);
  found('captains_log', ['The captain\'s log: "Day 1: painted the ship (11th coat). Day 2: cannot find the ship. Day 3: the sea cannot find the ship either."', '"Day 40: we are somewhere that is not the sea. It is always Thursday here. Day 9,000: the fog is nice this time of year."']);
  boss('captain', ['We vanished. Properly. The navy\'s paint: every coat takes you out of one more place.', 'Sight, radar, charts, the sea, memory... We did eleven coats. We\'re nowhere now. It\'s always Thursday in nowhere.', 'Day nine thousand. Please tell my wife. If she remembers me. The paint does memory too.'],
    'The SS Glimmer really vanished: eleven coats of experimental camouflage took it out of the world, into a place where it is always Thursday.');

  // ------------------------------------------------------------------ TARTARIA (under the parking garage)
  truth('h_tartaria', 'THE WORLD\'S FAIR WAS BUILT ON TARTARIA', 'The 1898 World\'s Fair simply moved into a buried empire of giants and bolted ticket booths onto it. Then the 1927 flood was ordered, and a parking garage was poured on top as a lid. Tartaria is still down there. So are its giants.');
  clue('fair_map', 'Every "ancient Tartarian" building down here has a ticket booth bolted on. The booths are 1898. The buildings are much, much older. The fair just moved in.');
  clue('flood_record', 'A framed work order: "FLOOD (ONE), DELIVERED 1927. GARAGE (LID), 1931. RE: THE TARTARIAN PROBLEM."');
  found('fair_map', ['A map of these streets: "THE AVALON WORLD\'S FAIR, 1898. VISIT THE PALACE OF THE FUTURE!"', 'Every "ancient Tartarian" building has a ticket booth bolted on. The booths are 1898. The buildings are much, much older. The fair just moved in.']);
  found('flood_record', ['A plaque: "THE GREAT FLOOD OF 1927 buried the old fairgrounds under nine feet of river mud."', 'Under it, a work order, framed by someone with a sense of humour: "FLOOD (ONE), DELIVERED 1927. GARAGE (LID), 1931. RE: THE TARTARIAN PROBLEM."']);
  boss('giant', ['There WAS an empire. Ours. The fair moved in, in 1898, and charged admission to our houses.', 'Then they ordered a flood and poured a car park on top. A lid. We\'re still under it.', 'I\'m not a sideshow. I\'m the last one who\'ll talk to you. Five cents, please. Old habits.'],
    'Tartaria was real: the 1898 fair moved into the empire of the giants, then a flood was ordered and a car park poured on top as a lid.');

  // ------------------------------------------------------------------ THE INNER SUN (the Hollow)
  truth('h_sun', 'THE EARTH IS HOLLOW (WE LEFT THE LIGHT ON)', 'The Hollow beneath Avalon isn\'t one cave: the surveyor\'s map goes on for forty-one pages, all of it inside. And the "inner sun" really is a 1912 work lamp, left on and grown over with moss for a century until it became a sun. It has weather now.');
  clue('survey_map', 'A 1912 survey of "THE HOLLOW BENEATH AVALON", forty-one pages long. Page one: a lake, an island, a work lamp left on. Pages two to forty-one: forests, rivers, a second sea. All inside.');
  found('survey_map', ['A visitor! I\'m surveying the Hollow for the railway. Started in 1912. Or last Tuesday. Down here it\'s hard to say.', 'Here: my map. Page one: lake, island, work lamp. I left the lamp on. The moss grew on it, and then it kept growing. It\'s a sun now. It has weather.', 'Pages two to forty-one: the rest of the inside of the world. It\'s all hollow. Don\'t tell the moss.']);

  // ------------------------------------------------------------------ THE STOLEN LEDGER: already a true conspiracy
  if (D.hyps.h_smear) D.hyps.h_smear.title = 'THE RUMOURS WERE A SMEAR CAMPAIGN';
})(typeof window !== 'undefined' ? window : globalThis);
