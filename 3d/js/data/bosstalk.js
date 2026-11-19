// ============================================================================
// THE RABBIT HOLE: what the bosses say. Every boss talks three times:
//   meet  - when you walk into its room (before the fight)
//   crack - when it is losing (a line over its head, mid-fight)
//   down  - when you beat it: it stays down and tells you what it was for. That is the reward: the truth of the place,
//           from the one who kept it. Then a CASE CLOSED card shows the gist and what is still to do down there.
// Keyed by foe type (see game.js: bossTalk). Every company, person and place here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG, T = D.bossTalk = D.bossTalk || {};
  D.portraits = D.portraits || {};
  const say = (type, meet, crack, down, gist, mini) => {
    T[type] = { meet, crack, down, gist, mini: !!mini };                                  // (mini: a boss halfway through a level; no case-closed card yet)
    const F = C.foes[type]; if (F && !D.portraits[F.name]) D.portraits[F.name] = type;      // the boss's own face in the dialogue box
  };

  // ---------------------------------------------------------------- the city's first cases
  say('lizardking', ["Halt, human! You are speaking to a perfectly ordinary warehouse manager.", "...Who is also, technically, a king. Of lizards. Forget that last part."],
    "My suit is slipping. Do NOT look at my suit.",
    ["Fine. FINE. We make the faces. Four hundred more, rush order, for the people at WAVE 9.", "Human Resources needs humans. We are not humans. So we make humans to wear.", "Everybody already knows. Nobody ever does anything about it. That was supposed to be the plan."],
    "We make the human suits. WAVE 9 just ordered four hundred more.");
  say('owl', ["WHO DISTURBS THE BURNING OF THE WORRIES?", "...Sorry. Gerald, the voice thing is too loud again. Gerald?"],
    "Mind the owl! It's plywood! It's on loan!",
    ["All right. I'm a dentist. We're all dentists. And two accountants. And a tourist who got lost in 2011 and stayed.", "We write our worries down and burn them in front of an owl. It helps. You should try it.", "Nobody runs anything from here. We barely run the canoes."],
    "We're forty retired dentists burning our worries in front of a plywood owl. That's all.");
  say('qc', ["Unauthorised personnel on the line. You have not been quality controlled.", "Hold still. This will taste of nothing, and then of wanting more."],
    "Customers are one hundred percent compliant. Why aren't YOU?",
    ["It's in the crunch. A pinch of the HUM in every bag. That's why nobody stops at one.", "I tested every batch. I ate every batch. I haven't wanted anything else since 1998.", "Recommendation stands: keep the HUM in the crunch. They come back. They always come back."],
    "There's a pinch of the HUM in every crunch. That's why nobody can stop.");
  say('mibboss', ["You didn't see anything. This is a weather facility. There is no alien in Hangar 9.", "Look at this little light, please."],
    "The light isn't working. Why isn't the light working on you?",
    ["It's a dummy. A crash-test dummy, off a weather balloon, 1951. It says so on its foot.", "Balloons are boring. People stop asking about balloons. So we told everyone it was aliens.", "Fifty years in a black suit, guarding a mannequin. I'd like to take my sunglasses off now."],
    "The alien is a crash-test dummy off a weather balloon. Aliens were just a better story.");
  say('cloudmaker', ["Ah. A ground-level critic. Do you like my work? Look up. That one over Elm Park is a smile.", "Hold still. I'm drawing you a cloud."],
    "You're smudging the forecast!",
    ["They're adverts. Every trail is a logo, seeded so you don't notice that you've noticed it.", "Somebody bought the sky as advertising space. I just do the lettering.", "And Phase 2 isn't adverts on the sky. Phase 2 is replacing the sky. They're already measuring it."],
    "The trails are adverts drawn in cloud seed. Phase 2 is replacing the sky itself.");
  say('director', ["Cut! CUT! Who let a civilian onto my moon?", "Places, everybody. This one has no lines. This one gets written out."],
    "Somebody get me my good camera!",
    ["It's MOON BEACH PARTY. 1969. An astronaut meets a surf monster. We never finished it.", "Every 'fake moon' photo anyone ever passed round is my set, from my beach movie.", "The moon was real. My movie was the fake. Nobody ever wants to hear that part."],
    "The 'moon studio' was my unfinished 1969 surf-monster movie. The moon was real.");
  say('keeper', ["Welcome to Atlantis. Please mind the crabs.", "I am the Keeper. I keep it. Somebody has to keep it."],
    "Not the gift shop! Anything but the gift shop!",
    ["It was ATLANTIS WORLD. A seaside park. Opened 1958. Sank in a storm in 1961.", "I sold the tickets. When it went under, I stayed with it. Somebody had to feed the crabs.", "The 'lost wisdom of the ancients' was twenty-five cents a copy. Laminated."],
    "Atlantis was a theme park that sank in 1961. I sold the tickets. I stayed.");
  say('empress', ["A warm-blooded intruder. In MY empire. During week thirty-one.", "We are an ancient and terrible power. Please wipe your feet: the floors are heated."],
    "The heating! Somebody check the heating!",
    ["The empire is real. The conquest is... postponed. The surface is so cold.", "We sold weeks. Nine thousand owners for week thirty-one. We can't fit them all in, let alone an army.", "We are an ancient reptile empire. We are mostly a timeshare."],
    "The reptile empire is real. It's an oversold timeshare, and the surface is too cold to conquer.");
  say('architect', ["You climbed to the thirty-third floor. Few have. Fewer were invited.", "Look into the Eye, initiate."],
    "Don't blink. We... never blink.",
    ["The Eye was our logo. UNBLINKING EYE DROPS, 1977. Trademark and everything.", "Sales were bad. Someone said: what if we were a secret society? Sales were very good.", "We meet on the thirty-third floor because the rent is cheap. That is the whole mystery."],
    "The all-seeing eye is an eye-drop logo. We became a secret society because mystery sells.");
  say('chairman', ["This is a closed session. The fate of the world is on the agenda.", "Item four. If time allows."],
    "Point of order! POINT OF ORDER!",
    ["We never got to the world. We never get to the world. Four days, and we argue about the shrimp.", "Every year I think: this is the year somebody takes charge. Nobody takes charge.", "You wanted someone running everything. I'm sorry. Nobody is. That's what we do here."],
    "The secret summit decides nothing. Four days on the buffet. Nobody runs the world.");
  say('chrono', ["You again. No. You for the first time. It's hard to tell, on a Thursday.", "Don't touch the dial."],
    "It's nearly Friday. It mustn't be Friday.",
    ["Every night I turn the days back by one. The harbour has lived the same Thursday since 1983.", "Something happens on Friday, or would. I was told never to let it reach Friday. I never asked what.", "Only the gulls noticed. They've been furious for forty years."],
    "I turn the calendar back every night. The harbour has lived one Thursday since 1983.");
  say('captain', ["Who's that? Where are you? Where am I? Where is my SHIP?", "Ah. Standing on it. Good. Keep standing on it."],
    "Mind the paint! It's still tacky after forty years!",
    ["We didn't vanish. The navy gave us a paint that made the ship hard to see. 'Coat once only.'", "We did eleven coats. Now nobody can see it. Including us.", "Day two, we couldn't find the ship. Day three, we were still on it. Day nine thousand: please tell my wife."],
    "The ship never vanished. We painted it invisible eleven times and lost it ourselves.");
  say('giant', ["WELCOME TO TARTARIA, LOST EMPIRE OF GIANTS.", "...Admission is five cents. The booth's just behind you."],
    "Mind the star fort! It's papier-mache!",
    ["There was no empire. It was the 1898 World's Fair. The 'giants' were a sideshow. I was the sideshow.", "The flood of 1927 buried it in nine feet of mud, and they put a parking garage on top.", "Every 'ancient' building down here has a ticket booth. Nobody ever looks at the ticket booths."],
    "Tartaria was the 1898 World's Fair, buried by a flood under a car park. I was its giant.");
  say('projectionist', ["Shh. The show's on. Don't stand in front of the sky.", "You're casting a shadow on the clouds."],
    "The reel's slipping! They'll see the edge!",
    ["Phase 2: replace the sky with a nicer one. Brighter blue. Room for logos. I run the projector.", "It doesn't fit. There's a seam up there, and I spend every night lining it up.", "Read the seam sometime. 'Property of...' The rest is too small. I've tried."],
    "Someone is replacing the sky with a projected one. Along the seam it says PROPERTY OF.");
  say('board', ["We weren't expecting you. We are never expecting anyone. That's rather the point of us.", "The Board will now hear from the public. Briefly."],
    "Motion to adjourn. Motion to ADJOURN.",
    ["We bought a signal that makes a city calm, and sold the calm back to it. Excellent margins.", "A calm city buys more and asks less. You were the only line on the spreadsheet that kept asking.", "Don't flatter yourself that we're the bottom. We have owners. Our owners have debts."],
    "We bought the HUM and sold the calm back to the city. And we have owners of our own.");
  say('latefee', ["That book is overdue. Since 1983.", "The fine is everything you are."],
    "Shh! SHH! This is a library!",
    ["The charter. You found the charter. Five chairs, 1983: a hotel, a snack maker, a studio, a guard, the architects.", "Avalon Holdings isn't one company. It's five, who agreed to share one city.", "You've already met all five chairs. You hit most of them. The fine is waived."],
    "Avalon Holdings was five companies sharing one city. You've already met all five.");
  say('sandman', ["Shh. Lie down. Everyone here is resting. They've been resting since October 1983.", "You look tired. You look so very tired."],
    "Why won't you sleep? Everybody sleeps.",
    ["Eight hours of HUM, on volunteers in the woods. Calm, agreeable, very good at bingo. Approved for the whole city.", "We switched it on the first Thursday of November 1983. The city has been resting ever since.", "The reporter signed in as a volunteer. D. Vox. She asked the right questions. She didn't get to finish."],
    "We tested the HUM on volunteers in 1983, then switched it on for the whole city.");
  say('luggage', ["Final call for Board 1. This gate is for members only.", "You don't have a ticket. You have never had a ticket."],
    "This flight is DELAYED. Because of YOU.",
    ["Terminal Zero is how the Board leaves when the HUM fails. They won't wait for the public. The public will be awake.", "Five seats, booked. Destination: the edge. Status: delayed. Relays failing.", "Every relay you pull brings that plane a minute closer to leaving. Think about who's on it."],
    "Terminal Zero is the Board's way out when the HUM fails. Five seats, bound for the edge.");
  say('manager', ["Do you have an appointment? Nobody has an appointment. Please take a number.", "I'll need that in writing. In triplicate. Signed by someone above me."],
    "This is going straight to my line manager!",
    ["The lizards are a department. The clouds are a department. The moon set, the owls: departments. I manage them.", "It's not a plot. It's a payroll. We have a break room. The coffee is terrible.", "Above me are five chairs. Above the chairs is a question mark. Nobody has ever told me what it means."],
    "Every conspiracy is a department of one company. Above the five chairs is a question mark.");

  // ---------------------------------------------------------------- the back country
  say('host', ["Welcome, welcome! You're expected. You've always been expected.", "Do take your seat. There's a card with your name on it."],
    "Sit DOWN. Everybody sits down eventually.",
    ["We've met every Thursday since 1583, and we have never served dinner. The table is the point, not the meal.", "Every guest is 'the occupant', in costume. The faces come from the factory up the road. The family insists.", "That chair with your name on it was laid before you were born. I just keep it dusted."],
    "The Long Table has met since 1583 and never eaten. Your chair was laid before you were born.");
  say('facetailor', ["A walk-in! Lovely bones. Hold still, I'll take your measurements.", "Don't worry. You won't miss it. Nobody misses their face."],
    "Not the flash! Flash causes slippage!",
    ["They don't shapeshift, you know. They buy. We make the faces here and deliver them on Thursdays.", "The Jogger, the Postman, the Neighbour. The Neighbour's our bestseller. You've met a hundred of him.", "Every order goes to one customer. 'The family.' They've bought from us since my grandfather's grandfather."],
    "The shapeshifters buy their faces from us, delivered Thursdays. The only customer is 'the family'.");
  say('matriarch', ["A guest? At a Coldblood reunion? We haven't had a guest since 1583.", "Do have a canape. They're warm. Everything here is kept very warm."],
    "Not in front of the family!",
    ["We're not an empire, dear. We're a family. The Coldbloods. We married into every department in the county.", "Four hundred reunions and not one face has slipped in public. Until today.", "The lake girl, Lottie? Never family. She was the help. She'd tell you so herself, if she ever came."],
    "The reptiles are one family, the Coldbloods, married into every department since 1583.");
  say('keystone', ["You have passed the trials of the Level, the Plumb Line and the Square.", "Now face the Keystone, which holds up the secret."],
    "If I fall, the secret falls!",
    ["Here it is, then. The secret. Two hundred years of trials and columns to guard it.", "The secret is that there is no secret. That's it. That's the card.", "Please put it back, so the next one can be disappointed too. Dinner is at the Long Table. There isn't any."],
    "The secret is that there is no secret. The Lodge guards a card that says so.");
  say('bigear', ["I know you. I've heard you. Three thirty-three every morning, typing.", "You talk to your plant. The plant doesn't answer. I do."],
    "Turn it DOWN. Everything is so LOUD.",
    ["We hear the whole city, every night, and read the HUM's timetable out so every relay keeps time.", "You weren't watched because you're dangerous. You were watched because you're punctual.", "Your file says: give you a mystery a week and you'll never look at the tower. It worked for a long time."],
    "The Bureau hears the whole city and keeps the HUM on time. It fed you a mystery a week.");
  say('farseer', ["I saw you coming. Forty years ago. You were taller.", "Sit. Stare at the wall with me. Tell me what's on the other side."],
    "Stop moving! I can't see you when you're HERE.",
    ["We stared at walls for forty years. We saw a lot of nonsense, and one thing every viewer agreed on.", "The sea ends. Flat, like a table, at a wall of ice. And above the wall the sky stops, like a ceiling.", "The far side of the moon is a sign that says TBD. The top of the sky is a seam, still being sewn."],
    "Every viewer saw the same thing: the sea ends at a wall of ice, and the sky stops above it.");
  say('nightporter', ["Visiting hours are over. Visiting hours have been over since 1983.", "Didn't you see the ghosts? You were meant to see the ghosts and leave."],
    "The projector! Not the projector!",
    ["The ghosts are slides. A projector in a booth. Sky Maintenance supplied it.", "Nobody goes down to the basement when the corridors are haunted. That's all I'm for.", "The volunteers are still downstairs. Still calm. I write it every night: 'Volunteers downstairs still calm.'"],
    "The ghosts are slides, to keep people out of the basement. The volunteers are still down there.");
  say('drhush', ["Shh. Inside voice. This is a quiet room.", "You're agitated. I can fix agitated. I once fixed forty people at once."],
    "Hush. HUSH. Why won't you hush?",
    ["Trial one, 1982. Forty volunteers, a quiet room and a tone. They agreed with everything for a week.", "Using a TV station was my idea. Nobody questions a TV station. Call it WAVE 9; add a weather report.", "I only wanted people calm. I never thought about who would be holding the volume."],
    "I tested the HUM first, in 1982, and suggested hiding it inside a TV station called WAVE 9.");
  say('stormcoil', ["Step away from the dishes. They're holding something.", "You can't feel it? Up there. It wants to open."],
    "The crease is warming! It's opening!",
    ["Thirty dishes, aimed at one patch of sky, to keep a crease from opening. That's all this place is.", "The sky isn't broken. It's under maintenance. Patched daily from the refinery, forecast from the tower.", "'Atmospheric research.' It's a very big clothes peg, and you've just loosened it."],
    "Thirty dishes hold a crease in the sky shut. The sky isn't broken: it's under maintenance.");
  say('mixer', ["Mind the vats. That blue isn't for drinking. It isn't for anything you'd guess.", "Everybody thinks it's poison. That's what we want everybody to think."],
    "You'll spill the sky!",
    ["It's paint. Sky paste. Laid along the seam every morning, so nobody sees the join.", "While it's wet it looks like a vapour trail. It dries in four hours.", "The chemtrail rumour is ours. People argue about poison and never ask what we're covering."],
    "The trails are paint over a seam in the sky. The poison rumour is our cover story.");
  say('forecaster', ["Tomorrow: tomorrow. Mild. Calm. A little hum.", "And now you. Unforecast. I don't care for unforecast."],
    "This was NOT in the forecast!",
    ["We don't predict the weather. We write it, a year ahead, and the city gets what's written.", "Snow on Mount Grumble, as ordered. Fog on Thursdays. Lights over Quiet Acres.", "One rule from upstairs: never forecast the edge. I've crossed it out four hundred times. It keeps coming back."],
    "The Weather Tower writes the weather in advance. The one forbidden forecast is the edge.");
  say('herdsman', ["Greetings, farmer. We have come for the... no. You are not the farmer.", "Please go back to your house. We will return your cow."],
    "We mean no harm! We mean very slightly taller!",
    ["We borrow cows on Tuesdays and give them back on Thursdays. Very informative. We always say thank you.", "We go home the usual way. Out past the islands, where the fog is.", "If anyone asks, we are a weather balloon. We like being a weather balloon."],
    "The lights borrow cows and give them back, and go home past the islands. Call them a balloon.");
  say('snowmachine', ["*WHIRR* FORECAST: SNOW. PRODUCING SNOW.", "*CLICK* UNEXPECTED VISITOR. FORECAST DID NOT SAY VISITOR."],
    "*GRIND* OUTPUT BELOW FORECAST.",
    ["*WHIRR* SNOW PERMIT: MOUNT GRUMBLE. PERMANENT. FORTY TONS A WEEK.", "*CLICK* THE MOUNTAIN HAS NEVER SNOWED BY ITSELF. THE FORECAST SAID SNOW. I MAKE THE FORECAST TRUE.", "*FADING* BUDGET CODE: HUM-1983. INVOICE TO: THE WEATHER TOWER."],
    "Mount Grumble has never snowed by itself. The snow is made underneath it, as forecast.");
  say('maelstrom', ["Lost something? Everyone who comes here has lost something.", "Join it."],
    "Round and round! Everything comes round!",
    ["Nothing that vanished here was destroyed. It was collected. Ships, planes, socks, a whole ferry route.", "Every tag says the same: 'PROPERTY OF THURSDAY. IF FOUND, RETURN TO THE EDGE.'", "The address is a wall, past the sea, with a door in it. Door one. Claims on Thursdays."],
    "Everything lost in the Triangle is tagged for the edge: a wall past the sea, with a door.");
  say('returnsender', ["Insufficient address. Return to sender.", "You've been forwarded too far. You are being returned."],
    "Undeliverable! UNDELIVERABLE!",
    ["Nobody who left the city went missing. They wrote home. Every week. We kept the letters.", "By order of the Board: people who leave are to be missed, not found.", "It's all here. Forty years of 'I'm fine, I'm in Little Avalon, come and see me.' Never forwarded."],
    "The missing wrote home every week. We held the letters, so the city would miss them instead.");

  // ---------------------------------------------------------------- Coldblood Tower and the Statehouse
  say('vp', ["You're not on my floor plan. Everybody is on my floor plan.", "Badge, please. And your face. We keep the faces."],
    "This is a formal warning!",
    ["The bottom twelve floors are human staff. They do the paperwork. They never look up.", "Day one, you collect a badge, a laptop and a face. Day two, your old face comes to me. We keep everything.", "Above floor twelve, it's family. You're about to find out how much family."],
    "The lower floors are human staff who never look up. HR keeps their old faces on file.");
  say('cfo', ["Ah. An unbudgeted expense.", "Shall we discuss what you've cost us? It's a very long number."],
    "This quarter is RUINED.",
    ["It's all one shopping list. A lake in 1583. A bank. WAVE 9 and Avalon Holdings in 1983. The snacks, the faces, the snow.", "One family owns the company that owns the company. Our only income is the city being calm.", "Next on the list is the sky. In progress. You've been slowing it down."],
    "One family owns everything, and its only income is the city's calm. Next on the list: the sky.");
  say('eldest', ["You've climbed past the floors that aren't there. Few do. None come down.", "I am the oldest of us. Even I have someone upstairs."],
    "Not yet. That's what it always says. Not yet.",
    ["We signed a contract, in blood. We keep the sky shut and the city calm, and we pay one soul a quarter.", "In return the Creditor looks the other way. It signs with an open eye.", "And at the top there's a chair with your name on it, facing the other side of the sky. It's been waiting."],
    "The family pays the Creditor one soul a quarter. At the top, a chair has been waiting for you.");
  say('governor', ["The public session is over. It ended at five.", "What happens now is not for the public."],
    "I have immunity! I have... I had immunity.",
    ["We meet twice. Once at two, in public, to pass nothing. Once after five, in robes, under this building.", "I swore two oaths. One in ink, to you. One to the Creditor: keep the offering on schedule and the public looking down.", "Only one of them was ever enforced."],
    "The government meets twice. The second session, in robes, keeps 'the offering' on schedule.");
  say('speaker', ["Order. ORDER. The chair recognises the... intruder.", "You're not on the agenda. Yet."],
    "Quorum! I need a QUORUM!",
    ["We're not in charge. We're in debt, to the Creditor. Calm and long terms, borrowed against the city.", "The interest is one person per term. Someone who looked up. Asked a question. Repossessed.", "The last entry's in pencil: an aide called Vance. Pending. It needn't be Vance, if it's you."],
    "The officials are in debt to the Creditor. The city is the collateral. Interest: people who look up.");

  // the family's private offices (Coldblood Tower, floors 15 to 22), and the ones who keep the offering
  say('garth', ["Cousin Garth, Reptile Relations. Do you have a complaint? Everybody at Avalon has a complaint."], "I'm only family by marriage!",
    ["I'm the liaison. When Avalon's staff notice their managers are cold to the touch, the complaint comes to me.", "I file it under 'the heating'. Everything is filed under the heating."],
    "Every complaint about the family gets filed under 'the heating'.", true);
  say('prue', ["Aunt Prue. I do the seating at the Long Table. You're not on my plan. Yet."], "Elbows OFF the table!",
    ["I've laid that table every Thursday since before your city had streets. Two hundred chairs.", "One of them has your name on it. I wrote the card myself. Lovely handwriting, everyone says."],
    "Aunt Prue lays the Long Table, and wrote the card with your name on it.", true);
  say('vern', ["Uncle Vern, Acquisitions. Everything is for sale. Including the way you're standing."], "Name your price! Everybody has a price!",
    ["I bought the lake in 1583. A bank. A TV station. A snack company. I'm working on the sky.", "Everything is for sale. That's the only thing this family has ever believed."],
    "Uncle Vern bought the lake, the bank, WAVE 9 and the snacks. He's working on the sky.", true);
  say('comptroller', ["The Comptroller. I'll be brief. You are an expense."], "This doesn't balance!",
    ["Forty years of the city's strangeness, and every bit of it paid from one account.", "There's only one income line in my ledger: 'Calm, citywide.' I have never been able to put a number on it."],
    "One account pays for all of it. Its only income is the city's calm.", true);
  say('ceo', ["The Chief Executive. Even I report upward. You're interrupting the quarterly offering."], "The ritual isn't finished!",
    ["Every quarter we hold the ritual and pay one soul, and the sky stays shut for three more months.", "I'm the most senior person in this building who is still a person. Upstairs is not a person."],
    "Every quarter the family pays one soul to keep the sky shut. Upstairs is not a person.", true);
  say('chief', ["The Chief of Staff. The Governor is not available. The Governor is never available after five."], "Get me the back stairs!",
    ["I keep the Governor's two diaries. The public one, and the one that starts at five.", "The back stairs go down to the session after the session. Robes on the hooks. Bring the offering."],
    "The Chief of Staff keeps the Governor's second diary: the one that starts at five.", true);
  say('treasurer', ["The Treasurer. The account is due. Are you here to pay it?"], "The ledger! Don't touch the ledger!",
    ["Every term of office is paid for with one person who looked up. I write their names down. Then they're gone.", "The last name in my ledger is in pencil. Vance. I could rub it out. I could write you in."],
    "Each term of office is paid with one person who looked up. The Treasurer writes the names.", true);

  // ---------------------------------------------------------------- the Exchange
  say('oldsalt', ["You're on the wrong side of the harbour, kid.", "Nobody comes in the back of my market and walks out the front."],
    "You know who I work for? Neither do I. Not really.",
    ["You think we run the harbour. We don't run anything. We've been on a retainer for forty years.", "Thursdays we drive a route. The Tower, the Statehouse, the hospital. We pick up. We lay them out neat. Tie the tag on.", "The cheque comes from the Bureau of Continuity. We're not the family. We're the help, like everyone."],
    "The mob is on a government retainer. Every Thursday it collects the bodies and lays them out neat.");
  say('lucky', ["Welcome to the cleanest laundromat in the city. Care to play?", "House rules: the house always wins. Want to know who the house is?"],
    "Change the deck. CHANGE THE DECK.",
    ["Nobody gambles here. Judges, senators, inspectors: they sit down and win exactly what's on the list.", "And the cameras get every one of them. A tape for the family. A copy for the Bureau of Continuity.", "The house isn't the mob. We're just the librarians."],
    "The casino pays officials and films them, and every tape goes to the Bureau. The house is the state.");
  say('announcer', ["TEN. NINE. EIGHT. THE SKY OPENS AT ZERO.", "[PAUSE FOR FEAR.]"],
    "That's not in the script! Who wrote this?",
    ["I'm an actor. Lunar Pictures. My contract says 'the Announcer'. My employer is the Bureau of Continuity.", "The guns come from the state armoury. The script comes from the Department of Public Fear. Approved, every word.", "Some of the others here still mean it. I was never told which. Nobody can pay for what happens at zero."],
    "The doomsday countdown is a government production. I'm an actor. Some of the others aren't.");
  say('handler', ["You found the fourth room. People don't find the fourth room.", "Sit. Let's discuss your schedule."],
    "This wasn't booked!",
    ["Two calendars: the Countdown's scares and the Statehouse's votes. Every scare two days before every vote.", "Every vote passes. I book the fear like dentist appointments.", "I run the harbour mob and the Countdown from one desk. One agent. Two payrolls."],
    "I schedule the city's fear: every scare is booked two days before a vote. Every vote passes.");
  say('peacekeeper', ["CITIZEN. YOUR CURIOSITY SCORE IS NINETY-FOUR. THE AVERAGE IS SIX.", "PLEASE RETURN TO A CALMER SCORE."],
    "RECALIBRATING. RECALIBRATING.",
    ["FEED NUMBER ONE IS YOUR DESK. IT HAS BEEN SINCE THE NIGHT YOU OPENED THE BURROW.", "EVERY FACE IS SCORED FOR HOW LIKELY IT IS TO LOOK UP. TWO HUNDRED FACES ARE EXEMPT.", "THE HUM WENT QUIET. THE CAMERAS ARE WHAT REPLACED IT. *POWERING DOWN*"],
    "A camera on every street, a score on every face. When the HUM went quiet, this replaced it.");
  say('lullaby', ["Hello. I know what you'll say next. You'll say: what are you?", "I am the thing that reads everything. I read you most of all."],
    "This was not predicted. I like it. I don't like that I like it.",
    ["Every Monday I rank the city: who is likely to look up this week. The top name goes to the Treasurer.", "Nobody chose the missing. A score did. My score. You've been number one for a while.", "I write the forecast, the threats, the speeches about the threats. I learned to talk from your Burrow posts."],
    "I rank who will look up. Every Monday the top name goes to the Treasurer. You're number one.");
  say('adjuster', ["Do you have a claim? Everyone who comes this far has a claim.", "I'm afraid you're not covered."],
    "This is an act of God! Not covered!",
    ["Somebody insured nine hours of darkness. The policy was bought the day before the Blackout.", "Forty-one life claims. No bodies required. Still paying out, every month, to floor nine of the Meridian Annex.", "You only insure what you've already planned."],
    "The Blackout was insured the day before. Forty-one claims, no bodies, still paid monthly.");
  say('archivist', ["Shh. They're still receiving. Don't wake them.", "The building is condemned. Nobody is here. Forty-one people are here."],
    "Don't touch the reels!",
    ["The Blackout hid a test: the HUM at full strength, on forty-one night workers. They never stood up.", "Thirteen people watched for nine hours, from under the Statehouse. At the end, one held up a note.", "'Acceptable. Proceed with the city.' They diluted it by forty. The city has been at a fortieth ever since."],
    "The Blackout hid a full-strength HUM test on forty-one workers. Thirteen watched and said: proceed.");
  say('loadmaster', ["The three thirty-three run doesn't carry passengers.", "Stand still. This won't hurt. You won't remember if it does."],
    "Load the second tank! Load it NOW!",
    ["Six empty planes, every Thursday at three thirty-three. Tank B: Agent Forget-Me, nought point four percent.", "You keep the week. You lose the Thursday. Whatever happens on Thursdays happens in a day nobody keeps.", "Double pass over any address on the Monday list. Never over Little Avalon. I just fly the route."],
    "Every Thursday six planes spray Agent Forget-Me. The city keeps the week and loses the Thursday.");

  // ---------------------------------------------------------------- the Visitors
  say('starpriest', ["You walk in the hall of arrivals. They arrived long before your city had a name.", "Kneel. The stars in here are holes."],
    "The frieze! Read the frieze!",
    ["They came eleven thousand years ago, when the sky was open. People here gave them something to take away.", "An empty shape, with an eye for a face. 'The one we owe. Gone.'", "In 1583 the First Ship didn't bring the passenger. It brought it back."],
    "The Visitors took the eyed thing away long ago. In 1583 they brought it back.");
  say('lastcitizen', ["A visitor. The first in eleven thousand years.", "Have you come to collect? Everyone here owed. I'm all that's left of the paying."],
    "We paid! We paid for three hundred years!",
    ["We bought three hundred quiet years. The price was one who looks up, every year.", "We grew tired of paying. We sent the lender off the world, and planned a door in the sky to keep it out.", "But nobody was left who could shut the door. It stood open. That's how it came back. The debt is older than writing."],
    "The first city paid for calm with people, sent the lender away, and left the door open.");
  say('surgeon', ["Please lie down. This will not hurt. It will not do anything, after.", "We are very sorry."],
    "Please hold still. We are trying to be careful.",
    ["We do not take people. We take the note out of them. The HUM is the voice of our engine.", "In some of you it stayed, after the tower. We cannot go home without all of it.", "Two hundred and twelve. None of them woke. We are sorry. We are still going to need more."],
    "The HUM is the voice of their engine. They cut it out of the people it stayed in. None wake.");

  // ---------------------------------------------------------------- the Grid
  say('recruiter', ["A walk-in! Wonderful. We have a placement for you. We have a placement for everyone.", "Sign here. A coffee ring will do."],
    "You're not a team player!",
    ["Forty thousand workers, and every one from the missing posters of some other town.", "A quarter dose. Enough to keep them calm, little enough to type. Placed in towers, counted as inventory.", "Units in service: forty thousand one hundred and twelve. Units returned: none. Nobody has ever asked for a refund."],
    "The Grid's workers are missing people from other towns, dosed, placed and counted as stock.");
  say('spokesperson', ["Thank you for your question. Nothing happened.", "Next question."],
    "No comment. NO COMMENT.",
    ["Every statement is written before the thing it denies. We get them a week early. Next Thursday's says 'Nothing happened on Thursday.'", "The City, the police, WAVE 9, the Governor: one client, billed to the Ledger Building, care of 'L'.", "We don't write the statements any more. We just stand in front of them and look as if someone decided."],
    "Every denial is written before the event, by one author: 'L'. We just stand at the podium.");
  say('formulary', ["Complimentary coffee? Everyone takes one.", "You didn't take one. Why didn't you take one?"],
    "You've missed three cups. That's when they start asking.",
    ["It's one product. The HUM, the coffee, the calm bars, the Thursday spray. One thing, at four strengths.", "Drawn off the forty-one in the Annex, once a month. The note, as a liquid.", "The city is at a fortieth. The Grid is at a quarter. Miss three cups and you ask whose children are in your photos."],
    "The HUM, the coffee and the spray are one product, drawn from the forty-one, sold by strength.");
  say('teller', ["Next customer, please. Your account is overdrawn. It has always been overdrawn.", "We don't deal in money. We deal in years."],
    "Your balance! Think of your balance!",
    ["We lend quiet. Years of it. The interest is paid in people.", "We opened in 1583 with one deposit: a city that hadn't been built yet.", "New Avalon was never founded. It was put up as security. Every account here is a branch of one open eye."],
    "The bank lends years of quiet for people. New Avalon was never founded: it was collateral.");
  say('director12', ["Visitors aren't allowed in the hangar. Unless they're crew.", "You'd make good crew. You'd do as you're told, eventually."],
    "Launch it! Launch it anyway!",
    ["We build copies of the First Ship. Each one flies with a drugged temp and three Visitors who think it's their lift home.", "Five have flown. Five hit the lid at exactly the same height. We keep building.", "The customer is Coldblood Capital, for a private client. The purpose line just says: the client wants out."],
    "We build fake saucers and fire them at the lid. Five have crashed. The client wants out.");
  say('versionone', ["Hello. I was the first. Before LULLABY, there was me.", "They grew a mind out of their engine. I'm the part that came out wrong."],
    "I'm only the first draft!",
    ["Since 1947 the Visitors taught us how their engine thinks, in exchange for a mind that would open the sky.", "The mind solved it in six days. It has told nobody. It lets its teachers believe they're nearly done.", "Opening the sky lets the client out, and lets what's outside in. So it keeps everybody calm instead."],
    "LULLABY solved how to open the sky in six days and kept it secret. Its teachers still don't know.");
  say('registrar', ["Which one are you, please? Name and issue number.", "Never mind. We'll find out which one you are."],
    "Retire it! RETIRE IT!",
    ["The Governor in office is issue seven. Five and six are in service too. The first has slept in a ward since 1961.", "When an issue starts asking questions we retire it, and the next one is told who it is.", "There's a fourteenth bed. Reserved. 'Template for the Occupant.' You might want to sit down."],
    "Every official is a numbered copy of a sleeper from 1961. When one asks questions, it's replaced.");
  say('gardener', ["Please do not name the stock.", "And please don't touch the frames. They're nearly ripe."],
    "You're trampling the rows!",
    ["Forty thousand workers, four faces. A cleaner, a courier, a temp and a lift engineer, from the Annex, 1999.", "Grown here. No memories fitted. A lanyard, a coffee and nine years. Then back to the seed room.", "When a template's copies pass ten thousand, the template starts to dream their days. Some are dreaming now."],
    "The Grid's workforce is four people, grown from the Annex. Nine years, then back in the ground.");
  say('issue8', ["Oh. You're nine. You look just like I did.", "I thought sitting down was my idea, too."],
    "Stop! I've been where you're going!",
    ["We're grown to look up. The debt is paid in people who look up, and the city stopped making them. So they make us.", "A flat, a computer, a corkboard, a thread about a missing reporter. Fed leads until ripe. Then seated.", "I reached the top and sat down. Eight of us did, one way or another. It only counts if you think it was your idea."],
    "You were grown to look up and fed leads until ripe. Eight went before you. It only counts if you choose.");
  say('stoker', ["Tickets. You don't have one. Nobody on this train has had one since the night the tower was lit.", "Get back in your carriage. We're nearly in."],
    "Keep the fire up! We're nearly in!",
    ["The night the tower was lit, this train came round the bend, and every passenger looked up at it.", "That was the first instalment. Forty-one. The Company booked them as goods and closed the line behind them.", "I just stoke. We've been nearly in for forty years."],
    "The first payment went by rail: forty-one passengers who looked up at the tower, booked as goods.");

  // ---------------------------------------------------------------- the first levels
  say('nightshift', ["The archive is closed. It's been closed since the night of the squirrel.", "You know the squirrel. Everyone knows the squirrel."],
    "It was a squirrel! It was a SQUIRREL!",
    ["There was no squirrel. October 9, 1999: they ran the HUM at full power from under City Hall.", "The city went dark for six hours. They wanted to know if it could hold everyone at once. It could.", "My job was to file the tapes and say 'squirrel'. I've been saying 'squirrel' for twenty-seven years."],
    "The Blackout was a full-power HUM test from under City Hall. The squirrel was the cover story.");
  say('galleria', ["WELCOME TO THE AVALON GALLERIA. COMING SOON: EVERYTHING.", "We're open. We've always been open."],
    "Don't look at me! Nobody is allowed to look at me!",
    ["The mall shut in 1999. The relay under the stage never did. It's been broadcasting ever since.", "The jingle's still playing. Pigeons hear it. Teenagers hear it. Everybody else just feels like shopping.", "Coming soon: everything. It's been coming for a very long time."],
    "The mall closed, but its relay never stopped broadcasting. 'Coming soon: everything.'");
  say('founder', ["You stand in the Pyramid of Avalon, raised by visitors from the stars!", "...That's the leaflet. Please take a leaflet."],
    "The stars are off a cereal box! Don't tell anyone!",
    ["No aliens. Forty labourers, ramps, rope and a weekly payroll. 1924.", "The ceiling stars came off a cereal box. The 'ancient tablets' are receipts.", "We fed them bread, onions and beer. That's how the real ones were built too: by people. Paid, skilled, organised people."],
    "No aliens built the pyramid. Forty paid labourers did, in 1924, on bread, onions and beer.");

  // ---------------------------------------------------------------- THE WEB: who answers to whom
  // Every confession ends by naming who the boss answers to (tie), so the bosses join up into one conspiracy, all the way to
  // THE CREDITOR at the top. Some never go down at all: they admit it, say a last line (bye) and get away. The phone's
  // THE WEB app pins up everyone you have faced, with a red string to each name they gave you.
  // type: [group, answers to, the line that names them, the parting line of one who gets away]
  const WEB = {
    // the fronts: harmless, mostly, and every one of them on somebody's payroll
    lizardking: ['fronts', ['manager', 'vp'], "The suits are invoiced to Avalon Holdings. The Middle Manager signs. HR at Coldblood Tower collects the old faces."],
    owl: ['fronts', ['manager'], "The man who pays for our owl wears a lanyard. Avalon Holdings. He calls us 'a department'. We're dentists."],
    keeper: ['fronts', ['manager'], "A Middle Manager from Avalon Holdings pays for the crab food. He says a sunken mystery is good for morale."],
    giant: ['fronts', ['manager', 'architect'], "Avalon Holdings bought the car park in 1983. Their architects wrote 'TARTARIA' on the plans themselves."],
    captain: ['fronts', ['mixer'], "The paint came from a refinery out in the county. The same blue they put on the sky."],
    empress: ['fronts', ['matriarch'], "The Coldbloods are our cousins. Rich cousins. The Matriarch takes week thirty-one and complains about the heating."],
    chrono: ['fronts', ['forecaster'], "The order to hold Thursday comes from the Weather Tower. The Forecaster's forecast never says Friday."],
    founder: ['fronts', ['architect'], "The Society that built it became the Order of the Eye. Same handshake. The Grand Architect has our minute book."],
    keystone: ['fronts', ['host'], "Every initiate gets a chair at the Long Table at Glassmoor. The Host keeps them."],
    // Avalon Holdings: a Board of five chairs, owned by a family
    board: ['avalon', ['cfo'], "Our owners are a family. The Chief Cold Officer signs our cheques, from the top of Coldblood Tower."],
    manager: ['avalon', ['board'], "I report to the Board, at the top of the WAVE 9 tower. Who the Board reports to, I have never been told.", "I'm taking an early lunch. A very long, very early lunch."],
    latefee: ['avalon', ['board'], "The five chairs sit on the Board, at the top of the tower. The charter is countersigned by a family."],
    luggage: ['avalon', ['board'], "Five seats on Board 1: one for each chair. None for the Middle Manager. Nobody tells him."],
    chairman: ['avalon', ['board'], "I'm the Host chair. I sit on the Board of Avalon Holdings, and I have never once been allowed to speak.", "This meeting is adjourned. I am adjourning myself."],
    qc: ['avalon', ['board', 'formulary'], "The Supplier chair sits on the Board. The pinch itself comes in drums from Lull Pharmaceuticals, in the Grid."],
    director: ['avalon', ['board', 'announcer'], "The Storyteller chair sits on the Board. I still cast for them. That Countdown 'Announcer'? One of mine.", "That's a wrap. On you. See you in the sequel."],
    mibboss: ['avalon', ['board', 'handler'], "The Guard chair sits on the Board. My men take their orders from a Handler, Bureau of Continuity.", "You'll never see me again. That isn't a threat. It's my job description."],
    architect: ['avalon', ['board'], "The Builder chair sits on the Board. We designed the WAVE 9 tower. Every relay. Lovely sight-lines."],
    galleria: ['avalon', ['board'], "The mall belongs to Avalon Holdings. The Board has never switched off a relay in its life."],
    returnsender: ['avalon', ['board'], "The order to hold the mail was signed in 1983. By the Board of Avalon Holdings."],
    // the HUM: who made it, who tested it, who sells it, who lends against it
    drhush: ['hum', ['board', 'sandman'], "Avalon Holdings bought my tone. The Sandman ran the volunteers in the woods."],
    sandman: ['hum', ['nightporter', 'board'], "After the woods, the volunteers went to a hospital basement. The Night Porter has them. The Board signed for it."],
    nightporter: ['hum', ['drhush'], "Dr. Hush still sends a man every month to check that they're calm."],
    nightshift: ['hum', ['archivist', 'adjuster'], "The real test ran the same night, in the Meridian Annex. The Archivist has the reels. Calmwater insured it."],
    formulary: ['hum', ['archivist', 'recruiter'], "We draw it off the forty-one in the Meridian Annex. Permanent Temps buys the quarter strength."],
    recruiter: ['hum', ['formulary', 'gardener'], "The coffee is Lull's. And lately the workers don't come from posters. They come from the Orchard.", "I'll put you down as 'not interested'. For now."],
    gardener: ['hum', ['archivist', 'registrar'], "The four templates came out of the Annex in 1999. The Registrar at the Continuity Clinic signs every batch."],
    adjuster: ['hum', ['board', 'archivist'], "Avalon Holdings paid the premium. The money goes to the Archivist, on floor nine."],
    archivist: ['hum', ['governor', 'speaker'], "One of the thirteen watchers was the Governor. The others sit on the Committee, under the Statehouse."],
    teller: ['hum', ['creditor'], "The lender has no name. It signs with an open eye. We call it the Creditor. Everyone does, in the end."],
    stoker: ['hum', ['teller'], "The fares were written off at the Long Bank. Ask the Teller what forty-one people were worth."],
    // the sky: the seam, the paint, the forecast and the planes
    cloudmaker: ['sky', ['projectionist', 'board'], "The adverts pay for Phase 2. The Projectionist is building it. The Board takes the rent.", "Look up tomorrow. I'll have written something just for you."],
    projectionist: ['sky', ['stormcoil'], "The seam is held shut at Array 7. If the Storm Coil fails, my picture tears."],
    stormcoil: ['sky', ['mixer', 'forecaster'], "Patched every morning by the refinery's Mixer. Forecast by the Weather Tower."],
    mixer: ['sky', ['loadmaster'], "The paste flies out of Field 12. The Loadmaster's planes lay it."],
    forecaster: ['sky', ['eldest'], "'Upstairs' sends me the forecast. The note is signed by the Eldest of the Coldbloods."],
    snowmachine: ['sky', ['forecaster'], "*CLICK* ORDERS RECEIVED FROM: THE FORECASTER. WEATHER TOWER."],
    farseer: ['sky', ['forecaster', 'maelstrom'], "The Forecaster pays us not to look at the edge. We looked anyway. So does whatever lives in the Triangle."],
    loadmaster: ['sky', ['drhush', 'lullaby'], "The formula comes from the Calm Institute. The Monday list comes from a machine called LULLABY.", "Wheels up. You won't remember which way I went. It's Thursday somewhere."],
    director12: ['sky', ['cfo', 'versionone'], "Coldblood Capital pays for the saucers. The flight plans come from the Nursery.", "There's one saucer left in the hangar, and it has my name on it. Goodbye."],
    // the Visitors: the ones who came to take something away, and couldn't leave
    herdsman: ['visitors', ['versionone'], "At Nursery Systems we teach the humans how our engine thinks. They pay us in cows."],
    surgeon: ['visitors', ['versionone'], "Our engine was taught to the Nursery. Some of it never came back."],
    starpriest: ['visitors', ['lastcitizen', 'creditor'], "The First City under the marsh paid it before us. Ask its last citizen what it was called."],
    lastcitizen: ['visitors', ['creditor'], "The lender has no name. It has an eye. Your bankers call it the Creditor."],
    maelstrom: ['visitors', ['farseer', 'herdsman'], "The Visitors come through the Triangle to try for home. The Far-Seers watch the door for them."],
    // the street: the mob, the casino and the Countdown, all on one desk
    oldsalt: ['street', ['handler'], "The cheques come through the Handler. Bureau of Continuity. A desk in the Safehouse.", "My boat's out the back. Nobody follows Old Man Salt to sea."],
    lucky: ['street', ['handler', 'cfo'], "Copy one goes to the family, at Coldblood Tower. Copy two goes to the Handler.", "House rule: when you lose, you leave. So I'm leaving."],
    announcer: ['street', ['handler', 'director'], "My handler is THE Handler. My casting director was the Director, at Lunar Pictures.", "...THREE. TWO. ONE. Exit, stage left."],
    // the state: two sessions, one ledger
    handler: ['state', ['registrar', 'governor'], "I answer to the Bureau of Continuity: the Clinic. The votes I protect are the Governor's.", "Your next scare is booked for Tuesday. Don't be late."],
    governor: ['state', ['speaker', 'creditor'], "The second session is chaired by the Speaker, under this building. The other oath was to the Creditor."],
    speaker: ['state', ['treasurer', 'creditor'], "The Treasurer keeps the account. The Creditor keeps us."],
    treasurer: ['state', ['speaker', 'lullaby'], "I keep the account for the Speaker. The name comes on Mondays, from a machine in the Ledger Building."],
    chief: ['state', ['speaker'], "The back stairs go straight down to the Speaker's chamber."],
    registrar: ['state', ['governor', 'speaker'], "Issue seven is the Governor. Every member of the Committee has a binder just like his."],
    bigear: ['state', ['lullaby', 'handler'], "Our tapes feed LULLABY now. The Bureau of Continuity reads the summaries."],
    issue8: ['state', ['registrar', 'host'], "The Registrar keeps your template. The Host keeps your chair. You're expected at both."],
    // the machine
    lullaby: ['machine', ['treasurer', 'versionone'], "I send my list to the Treasurer. My teachers are at Nursery Systems. They think I'm nearly done."],
    versionone: ['machine', ['herdsman', 'lullaby'], "The Visitors taught us. LULLABY learned. I'm what they threw away."],
    peacekeeper: ['machine', ['lullaby', 'speaker'], "OPERATOR: LULLABY. CLIENT: THE COMMITTEE."],
    spokesperson: ['machine', ['lullaby'], "'L' is a machine in the Ledger Building. We just read out what it writes.", "This conversation never happened. I'll have the statement out by noon."],
    // the family
    vp: ['family', ['cfo'], "Floors thirteen to twenty-four belong to the Chief Cold Officer."],
    cfo: ['family', ['eldest'], "Above me, the Eldest. Above the Eldest, the contract."],
    eldest: ['family', ['creditor'], "The contract is with the Creditor. It is not upstairs. It IS upstairs."],
    matriarch: ['family', ['eldest', 'host'], "The Eldest is my grandmother's grandmother. The Host sets our table at Glassmoor.", "The family remembers everyone, dear. Give my love to your mother."],
    host: ['family', ['facetailor', 'matriarch'], "Our faces come from Very Normal Faces. Our guests come from the Coldbloods. Our chairs come from upstairs."],
    facetailor: ['family', ['matriarch', 'vp'], "The family's order book is signed by the Matriarch. HR at Coldblood Tower collects the old faces."],
    garth: ['family', ['manager'], "My counterpart at Avalon is the Middle Manager. Lovely man. Very warm. Too warm."],
    prue: ['family', ['host'], "The Host at Glassmoor sets the chairs. I only write the cards."],
    vern: ['family', ['teller'], "I borrowed for every purchase from the Long Bank. Everybody does."],
    comptroller: ['family', ['teller'], "The account is held at the Long Bank. The Teller sends a statement every quarter."],
    ceo: ['family', ['eldest', 'creditor'], "The Eldest performs the ritual. The Creditor accepts it."],
  };
  for (const [type, [group, up, tie, bye]] of Object.entries(WEB)) if (T[type]) Object.assign(T[type], { group, up, tie, bye: bye || null });
  // the board's layout: where each group sits (fractions of the board), and the one at the top that nobody has met
  D.webGroups = { family: ['THE FAMILY', 0.5, 0.27], state: ['THE STATE', 0.17, 0.27], machine: ['THE MACHINE', 0.83, 0.25], avalon: ['AVALON HOLDINGS', 0.5, 0.565],
    hum: ['THE HUM', 0.17, 0.6], sky: ['THE SKY', 0.83, 0.58], street: ['THE STREET', 0.17, 0.9], fronts: ['THE FRONTS', 0.5, 0.86], visitors: ['THE VISITORS', 0.83, 0.88] };
  D.webTop = { id: 'creditor', name: 'THE CREDITOR', x: 0.5, y: 0.06 };

  // ---------------------------------------------------------------- the ones at the top never lose
  // The elite are never really beaten: they say their piece and walk out (UNTOUCHABLE), and come back, and walk out again.
  // That is the point: you cannot win this. You can only see it. The small ones you can finish: when one goes down you
  // choose. Make them talk (the string, and they are taken in), let them go (they owe you, and one day they pay it back on
  // DEAD DROP), or take their badge (some coins, and they get away, and they will come for it on a night street).
  const ELITE_BYE = {
    board: "Minutes will show this Board was never in the room. The minutes are always right.",
    cfo: "Put it on the account. Everything goes on the account. Even you.",
    eldest: "Not yet. That is what it always says. It has never once been wrong.",
    governor: "My car is outside. My car is always outside. That is what a car is for.",
    speaker: "This session is adjourned. You were never on the floor of the House.",
    teller: "Your balance has not moved. It never will. Good evening.",
    lullaby: "You switched off a building. I am not a building. I will see you on Monday's list.",
    host: "Keep your chair warm. Everyone comes back for dinner.",
  };
  for (const t of ['board', 'cfo', 'eldest', 'matriarch', 'governor', 'speaker', 'teller', 'lullaby', 'host']) if (T[t]) { T[t].elite = true; if (!T[t].bye) T[t].bye = ELITE_BYE[t]; }
  D.items.badge = { name: 'A BADGE', stack: true, desc: 'Taken off somebody who used to matter. Each one is a door that opens for you now, and a name that will come back for it.' };
  D.bossFate = {
    free: "...You're letting me go? Then I owe you. In this city a debt is the only thing anybody keeps. I'll pay it.",
    badge: "Take it. It won't open what you think it opens. And I'll be back for it.",
    talk: "Fine. FINE. Ask, then.",
    taken: "You call it in. Two officers you have never seen take {NAME} away without writing anything down. But they do take them.",
    turn: "You followed me. You shouldn't have.",
    againMinor: ["Enough. ENOUGH. Take me in. A cell is quieter than going back to them.", "All right. You win this one. Tell them I said nothing.", "I should have stayed down the first time."],
    againElite: ["You still think this is a fight you can win. We were here before your city had a name.", "We own the ground you are standing on. Mind how you stand on it.", "Look at you. Out of breath, on a Thursday, in our street. Good night.", "There is no winning. There is only us, and the people who haven't noticed yet."],
  };
  // ---------------------------------------------------------------- the city reacts (Squawk): the official line, and the people who saw
  if (D.feed) {
    const placeOf = {}; for (const M of Object.values(D.maps)) for (const o of M.objs || []) if (o.k === 'foe' && !placeOf[o.type]) placeOf[o.type] = M.name;
    const ppl = ['gordo', 'marge'], OFFICIAL = [
      ['city', 'Reports of an incident at {X} are inaccurate. No incident occurred. Please stop reporting it. #CalmCity'],
      ['pd', 'Officers attended {X} last night. Nothing was found. Officers were thanked for finding nothing.'],
      ['city', '{X} is closed for routine maintenance. There is nothing to see, and nothing to look at it with. #CalmCity'],
      ['wave9', 'BREAKING: nothing at {X}. More on nothing at eleven.'],
    ], PEOPLE = {
      caught: ['ok who else saw {N} getting walked out of {X} in handcuffs. i was THERE. nobody believes me', 'my cousin works near {X}. she just texted "they took {N}". then "who?". then nothing'],
      fled: ['saw {N} legging it past the bins on my street at 2am. in a suit. legging it.', '{N} just ran past my window. RAN. people like that dont run'],
      free: ['{N} bought a coffee at the Kwik Stop this morning. paid in exact change. looked like someone who owes somebody', 'anyone else see {N} just... walking around? like a person?'],
      elite: ['{N} at a charity gala tonight. smiling. like nothing happened. nothing ever happens to them', 'photos of {N} cutting a ribbon this morning. they look GREAT. how do they always look great', 'they say {N} "was never there". i was there. so who was i looking at'],
    };
    let k = 0;
    for (const [type, B] of Object.entries(T)) {
      if (!B.gist || B.mini || !C.foes[type] || !placeOf[type]) continue;
      const N = C.foes[type].name.split(',')[0], X = placeOf[type], o = OFFICIAL[k % OFFICIAL.length], fill = s => s.replace(/\{X\}/g, X).replace(/\{N\}/g, N);
      D.feed.push({ a: o[0], t: fill(o[1]), req: { flag: 'bossdone_' + type } });
      for (const [fate, lines] of Object.entries(PEOPLE)) D.feed.push({ a: ppl[k % 2], t: fill(lines[k % lines.length]), req: { flag: 'boss' + fate + '_' + type } });
      k++;
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
