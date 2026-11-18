# The Rabbit Hole

A top-down action-adventure in the classic 16-bit Zelda style, made with the pixel-voxel look of Lizard Island
and a grim storybook art direction (Minish Cap-like shapes in a faded, cold palette that drains further as
your obsession rises; all art procedural and original),
built as a landscape TikTok mini game. A young man alone in a small apartment reads one thread too many on a
fictional imageboard, and every answer he digs up opens three new questions. Exploration comes first, then
investigation (an evidence board), then combat. An obsession meter helps you see things and also makes you
see things.

Everything is fiction: the city (New Avalon), the station (WAVE 9), the people, the forum (the Burrow).
Real organisations get made-up stand-ins (the Lodge of the Level, not the Freemasons). The brief's
"September 12" becomes the made-up Great Blackout of 1999. The synagogue branch is a peaceful investigation
in which the rumours turn out to be a smear campaign by the thief. No theory on the board ever links it to anything.

## The world: one map

**New Avalon** is one connected overworld, 128x96 tiles, streamed in 16x16-tile chunks:

| District | What's there |
| --- | --- |
| Elm Block | your apartment (the hub), Kwik Stop, the laundromat, Maple Court and its alley, the boarded-up Galleria |
| Downtown | the Public Library, the Museum, City Hall (closed since the Blackout), the plaza with the founder's statue, the Blackout memorial and a manhole, Third Eye Books, houses, a lemonade stand |
| Canal Park + WAVE 9 | the park by the canal; the WAVE 9 station compound (Chapter 1's dungeon) |
| Old Town | the synagogue, the bakery next door, the Founders' Garden, the Lodge, Pell Antiquities |
| Avalon Woods | dense forest with paths; ranger cabin, Visitor Center ("not a secret government facility"), a hatch stenciled NOT A BUNKER, a hidden grove behind a bush |
| The Harbor | warehouse 9, the (suspended) ferry, the lighthouse, the fish market, the beach, a pier |

You walk into every building and dungeon through a physical door, plus ladders, cellar stairs and manholes.
Fourteen places are connected this way: the overworld; home, Kwik Stop, Dana's apartment and the WAVE 9
dungeon; the library, the museum (with its hidden Mud Flood room), a secret room in the museum alley, Third
Eye Books, the synagogue, the bakery and the Visitor Center; and the **Undercity** (sewers and bootlegger
tunnels). Nine of them have no fights at all.

### The city has floors

**Up high, in one map (no loading, no transition screens).** The street map has real heights:
`js/game.js` gives every tile a base height, walls their own height, and adds walkable roofs, decks (bridges you walk
over *and* under), and ramps (stairs and ladders). People stand on whatever surface is within a step of their
feet; foes, shots and hits only touch you on the same level. `js/render.js` bakes each row twice (its tops,
drawn before anything standing in that row, and its fronts, drawn after) and lifts everyone by their height.

- **Rooftops** (`js/data/layers.js`): walk up a fire escape (SUDZ on Main St, the back of Third Eye Books, the
  Lodge) or take the hatch in your living room. The whole north side of Main St is one long rooftop. A rope
  bridge crosses OVER Main St to the bookshop while traffic runs under it; a telegraph catwalk crosses the canal
  to Old Town. Dana's antenna, Old Wren's pigeons, the Civic Antenna (drones, a relay).
- **THE STACKS** (`js/data/stacks.js`): a Chongqing-style hill district east of Old Town (the map grew 64 tiles).
  Five streets stacked up one hill, 16 apart: the Lower Stacks (0), Second Street (16), Third Street (32), the
  Hanging Gardens (48), the Summit (64). The Stilt House's roof is Second Street's sidewalk; Stack Housing 9's
  roof is a park on the Hanging Gardens; an overpass carries Third Street over Second Street to the Parking
  Tower's roof; the 300 Steps climb straight up the east side; a skywalk runs along the tops of the side towers.
  The Department of Ground Levels at the Summit has been deciding which floor is the ground since 1931.

- **MIDTOWN** (`js/data/midtown.js`): the map grew another 128 tiles east (320x96). A grid downtown: Harbor Ave and
  Central Ave across, four avenues up, blocks of storefronts with taller buildings behind and parking lots in front
  of the avenues (nothing tall stands south of a street, so streets stay readable), fire escapes onto the low roofs,
  the piers and Midtown Park. THE EL runs over Central Ave at height 24: two stations with stairs, a roof garden at
  platform level, and a train every 12 s (it hits you on the track, never on the platform or the avenue below).
  The skybridge crosses from the Stacks' east skywalk to the roof of the Skyline Tower (64), where relay 30 is.

**Walls, one light for everything**: every wall top is masonry (or its roof), a roof you can walk on is drawn flat,
and anything taller than its east neighbour throws a shadow east, as wide as it is tall, so heights read the same
everywhere. Foes hold still for a moment (a yellow "!") when you walk into their room, and the thumb stick picks
itself back up after a popup without lifting your thumb.

**The city moves** (`js/data/ambient.js`, drawn by `js/render.js`, never part of the game state): traffic on
Main St (one way, east), Harbor Ave, Central Ave and the four avenues queues, gives way at crossings and stops and
honks if you stand in the road; people walk the pavements and step around lampposts; pigeons scatter when you
get close; sailboats and tugs cross the bay; cloud shadows drift over the streets by day.

**AVALON HOLDINGS HQ** (`js/data/hq.js`, inspired by the "conspiracy as a workplace" idea, all original): the
company behind the Board, in Midtown. Every conspiracy is a department: Reception, Weather Adjustments (lever
puzzle), the Rumor Mill (a pedal-powered water wheel printing forum posts; flash the three lenses), Moon Logistics,
the Break Room, Security, and the Archive of Things That Never Happened, where the Middle Manager holds his
performance review. A man on a smoke break outside hands you his lanyard: while you wear it the staff take you for
a colleague (and make small talk), until you hit one, and then their whole room turns on you. Eight levels each hide
a department memo; with the org chart from the Archive they make THE BOARD IS JUST MANAGEMENT.

**Down below, by ladder** (separate maps, instant): the Sewers (-1, five manholes and the Undercity), the Old
Metro (-2, a ghost train that runs every 11 s: walk the ledge, not the rails), the Hollow (-3, an underground
lake, a little "sun", and the Root where the HUM's cable ends). A gauge on the left shows your floor.

The story runs through it: Dana's antenna + the sewer cable = THE HUM HAS A ROOT, needed before the relay at the
Root. Five more relays (29 in all). Tasks: THE CITY HAS FLOORS, RELAYS ABOVE AND BELOW, THE STACKS.

### Finding your way

The TASKS list (top left) shows the hint for the task you follow, free. A gold **guide arrow** points at where
that task wants you: a person, a thing, a door. If the place is on another map it points at the door, ladder or
manhole that leads there, and if a door on the way is locked to you (Dana's fire escape needs a light), it points
at what you're missing first. Targets are worked out from the data (`Game.objective` / `stepRef` in `js/game.js`),
so new quests get an arrow for free. It can be switched off in Settings.

## What you do

- **Explore and read.** About 250 things in the world can be read or looked at. Signs, books, plaques,
  posters, screens, newspapers and graffiti each open in their own pixel style, sometimes several pages long.
  Whole kinds of things (bookshelves, newsboxes, trash cans, cars, benches, trees) draw from text pools, so
  each one says something different, and the newspapers change as the story moves on. Some texts are jokes,
  some are clues, some are deliberately misleading.
- **Your mind changes.** Your bedroom changes as you go deeper: printouts, then foil on the window, notes on
  the walls, and finally "THEY BLINK" written above the bed. Mom's voicemails change too. Many things get a
  line of **your own thoughts**, which grows less reliable as obsession rises (curious, obsessed, paranoid).
  Newspapers and NPC lines move with the story. Schrödinger the bookshop cat is only there some of the time.
- **Zelda-style secrets.** Push blocks (walk into one and keep walking: the museum's guardian statue onto the
  sun mosaic, a bush that hides a grove, a barrel in the tunnels). Pressure plates, hidden stairs that appear,
  cracked walls and loose boards you pry open with the **crowbar**. Manholes into the Undercity, a bookshelf
  that slides when you pull the right book, 4 pieces of heart. Items open places in several districts.
- **Investigate.** Collect evidence and connect it on the corkboard at home. Theories open new places, and
  debunked hoaxes calm you down.
- **Fight, Zelda style.** You move in 8 directions and face and swing in 4. Your weapon swings in an arc;
  hold, then release for a spin. Dodge roll with i-frames. Enemies telegraph their attacks. Hearts, knockback,
  breakable pots and crates.
- **Swim, slowly.** Walk into any water to paddle at about 40% speed: no swinging, rolling or flashing, but
  guards won't follow you in. Three chests can only be reached by swimming: Gull Rock out at sea, a sandbar in
  the canal (the NO SWIMMING sign hints at it) and a tiny island in the Elm Park pond. Swimming never gets you
  around a door or a gate (the sim checks this).
- **Weapons you find** (swap with the ⇄ button, Q or gamepad Y, or tap one in ITEMS):

  | Weapon | Where | How it plays |
  | --- | --- | --- |
  | Baseball Bat | you start with it | the all-rounder |
  | Rolled Newspaper | the downtown newsstand | fast, short, stuns long |
  | Golf Club | the tourist at the harbor | slow, long reach, huge knockback |
  | Umbrella | the Visitor Center ranger | hold the button to block shots from the front |
  | Antenna Whip | a chest in the Undercity speakeasy | very long, very thin |
  | Ceremonial Trowel | the hidden grove's big chest | short and quick; digs up the 5 X marks (2 heart pieces, coins, a time capsule) |
  | Tinfoil Sword | Tin Tom, once you bring him artisanal foil from Third Eye Books | damage 2; swing at shots to send them back |
  | Bronze Sword | the museum vault | damage 2, wide arc |

### The main story: THE HUM NETWORK

Chapter 1 ends with Dana's line "Rex was never the source. He was a relay." The HUM (the signal from the WAVE 9
tower) is broadcast through **relays hidden behind every strange place in New Avalon**. Some conspiracies are covers for
a relay; some are hoaxes planted on top of one. Every level hides one humming relay box (usually in its last room,
and the Lodge compass points at it). Pull its core and you get a RELAY CORE. With **12 of the 21**, the maintenance
hatch in the WAVE 9 transmitter hall opens: **THE TOP OF THE TOWER**, the finale, where THE BOARD of Avalon Holdings (a
made-up company that bought the HUM to keep the city calm and buying) is waiting. Connect its charter and the HUM
schedule on your board and the HUM goes quiet (an ending, and a tease: the sky still has a seam).

### The story branches out

- **Dana moves in** after the rescue. Bring her what you find and she turns it into the next lead.
- **DANA'S NOTEBOOK:** 6 lost pages, scattered where she went before WAVE 9 caught her.
- **THE BOARD MEMOS:** 8 Avalon Holdings memos ("Encourage rumors. Hire forum posters.").
- **THE FIVE CHAIRS:** the Chairman, the Grand Architect, the Director, the Man in Black and the Quality Controller sit on the Board. Each drops a brass nameplate, and every empty chair makes THE BOARD's final form weaker.
- **THE 1983 SWITCH-ON:** Project Nightcap, Gordo's one-year radio station, and the Mothman's memory of the night the moths flew to the tower.
- **TERMINAL ZERO:** the Board's escape airport under the city, opened with 3 nameplates. Margo's ferry logbook shows where they have been going every Thursday.
- **Character quests:** Gordo's good beans, Bigfoot's photo, the Mothman's 3 lanterns, Margo's logbook. Each pays out with a story clue and a heart container.
- **New story levels:** THE LIBRARY BENEATH (the Library of Alexandria under the public library; the Board's 1983 charter), PROJECT NIGHTCAP (behind the Visitor Center's staff door), TERMINAL ZERO (the far west end of the Undercity).
- Key story items sparkle until you take them.

### Levels (all reachable in any order; items open them, not the story)

| Level | Way in | What it is |
| --- | --- | --- |
| WAVE 9 station (Chapter 1) | the keypad code | 12-room dungeon, Big Dale, Rex Varnish |
| The Blackout Archives | City Hall door: flash it with the camera | dungeon, the Night Shift; the Blackout was a test |
| The Lodge of the Level | show the doorkeeper the trowel | no fights; lever puzzle; the LODGE COMPASS points at hidden chests |
| NOT A BUNKER | pry the hatch in Avalon Woods (crowbar) | short dungeon; Gordo's radio points to the islands |
| The Pyramid of Avalon | dig the sand away (trowel) | Orion lenses (camera), swim the flooded shaft, crowbar wall, boulder gallery, the Founder; debunks the ancient-aliens and Orion theories |
| Chapter 2: the Dead Mall | pry the Galleria boards (crowbar) | mannequins that only move when you look away; Mr. Galleria |
| Warehouse 9 (reptilians) | WAVE 9 master card | shapeshifters, assassins, soldiers, the Reptilian King; REPTILIAN VISION glasses |
| The Owl Grove | west trail from the north woods clearing (compass) | robed "members" and a forty-foot carved wooden owl statue; the Great Owl; debunked as a camping trip |
| The NutriMax Factory | the outflow pipe at the east end of the Undercity | food factory, the Quality Controller |
| The Outer Islands | ferry ticket from the sailor (after Gordo's note) | a new region: Site 9 (Area 51/Roswell parody, the Man in Black), the Cloud Station (chemtrails; gas mask; the Cloudmaker), Lunar Pictures (moon-set parody; camera puzzles; the Director), sunken Atlantis (swim to the ruin) |

| The Draco Depths | stairs under the Reptilian King's throne | the reptile empire (it's a timeshare); the Draco Empress |
| The 33rd Floor | stairs in the Galleria's security office (power on) | the Order of the Unblinking Eye; the Grand Architect; debunked as an eye-drop logo |
| The Hotel Bellwether | a new island off the Outer Islands boardwalk | the secret summit (it argues about the buffet); the Chairman |
| The Lighthouse Time Lab | hidden door at the lighthouse base (compass) | the harbor relives Thursday; time echoes; the Timekeeper |
| The SS Glimmer | swim out to the deck past the beach | a ghost ship that just had too much camouflage paint; the Captain |
| The Moth Woods | dark path east of the north woods path (flashlight) | no fights: Bigfoot and the Mothman are on your side, and they point at the tower |
| The Buried City | stairs in the museum alley's secret room | Tartaria / mud flood, debunked as the 1898 World's Fair; the Giant |
| The Sky Projector | the Cloud Station runway, after the Cloudmaker | the Blue Sky Project: the sky has a seam; the Projectionist |
| Glassmoor Manor | the gatekeeper on the Glassmoor hill, with the invitation from the Dead Letter Office | the Long Table's masquerade; every guest's mask is on top of another mask; a hidden archive; the Host |
| Very Normal Faces Ltd. | the factory with no sign, in the back country's east fields | where the reptiles' human faces are made; the Face Tailor; reward: a LIZARD MASK |
| The Coldblood Reunion | the island pavilion on Lake Merrow, wearing the lizard mask | the reptile family's 400th reunion; guards take you for family until you hit someone; the Matriarch |
| The Lodge Undercroft | a flagstone in the Lodge (the Lodge compass shows it) | three trials (level, plumb line, square); the Keystone; the secret is that there is no secret |
| The Bureau of Listening | the back of a florist's van parked on Main St (lockpicks) | surveillance tapes, your own file ("keep him busy"); the Big Ear |
| Project Farsight | the county seed bank in Little Avalon (decoder ring) | remote viewers; a sketch of a wall of ice at the end of the sea; the Far-Seer |
| St. Wakefield's | the closed hospital on the south road (crowbar) | the ghosts are slides on a projector; the Night Porter |
| The Calm Institute | stairs behind St. Wakefield's night desk | where the HUM was tested on volunteers in 1982; Dr. Hush |
| Array 7 | the antenna field's hut (Avalon Holdings lanyard) | the dishes that hold a seam in the sky shut; the Storm Coil; reward: the Weather Tower card |
| The Contrail Refinery | Avalon Contrail Co. on the south road (gas mask) | the trails are sky paste, painted over the seam; the Mixer |
| The Weather Tower | the tall tower in the east fields (tower card) | eight floors, one weather each; the Forecaster; reward: the WEATHER REMOTE |
| The Barn | Quiet Acres (talk to the farmer first) | bigger inside; the Visitors borrow cows and send thank-you notes; the Herdsman |
| The Ice Caves | the survey hut on Mount Grumble's third tier | the Neighbour (a very tall, very polite cryptid); the snow is manufactured; the Snow Machine |
| The Avalon Triangle | Margo's rowboat off the Outer Islands pier (weather remote clears the fog) | a lost-and-found at sea, everything tagged THURSDAY; the Maelstrom |
| The Dead Letter Office | the General Post Office on Harbor Ave, Midtown | letters to the missing, never forwarded; Return to Sender; the Glassmoor invitation |
| The Numbers Shack, the Observatory, the Lake House | the marsh, Mount Grumble's summit, Lake Merrow's north shore | no fights, just the story: Station Nine's numbers, the stars that slide on Thursdays, Lottie's blurry scrapbook |
| Coldblood Tower: the offices | the tallest building in the Exchange, with a staff lanyard | floors 1-12 of Coldblood Capital; the staff get less human as you climb; the VP of Human Resources |
| Coldblood Tower: the executive floors | the executive lift behind the VP's desk (executive keycard) | floors 13-24: private offices with a reptile mini-boss in each (Cousin Garth, Aunt Prue, Uncle Vern, the Comptroller); the Chief Cold Officer |
| Coldblood Tower: the upper floors | the lift with no buttons (the red card) | the floor numbers stop making sense; blood symbols, bodies tagged REPOSSESSED, the board's ritual round an inverted pentagram (the Chief Executive); the Eldest |
| The Statehouse | the Exchange, with Dana's press pass | the public session, the Chief of Staff, the records vault of people who asked questions; the Governor |
| The Committee | the iron door behind the Governor's desk | "the session after the session": robes, the previous administrations, the offering (the Treasurer), the quorum; the Speaker |
| The Fish Market | Salt & Sons, in the old harbor | the Salt family's front: a cold store with more than fish in it, the Thursday pick-up route; Old Man Salt; reward: a casino chip |
| The Laundromat, Downstairs | stairs beside the laundromat on Main St (the chip) | the family's casino: marked cards, officials who never lose, a tape on everybody; Lucky |
| The Compound | a chained gate in the back country's east fields (crowbar) | the Countdown, a masked doomsday cell: state-surplus guns, a green screen, scripts approved by "the Dept. of Public Fear"; the Announcer; reward: a numbered mask |
| The Safehouse | a warehouse on the Exchange waterfront (the mask) | prop bombs and one real one, a calendar of scares two days before every vote; the Handler |
| The First Ship (no fights) | a hatch under the oldest saucer, in a clearing in the back country's north-west woods | the last of a crew that landed in 1583: the log, the chart of five falls, the thirteenth berth |
| Calmwater: The Watch Floor | Calmwater Insurance, in the Exchange (only once the HUM is off) | the city's cameras, every face on file with a "curiosity score", two hundred faces marked EXEMPT; Peacekeeper Mk I; reward: the deck (hacking) |
| The Ledger Building: LULLABY | next door to Calmwater (the deck) | the model that read everything the city hid, writes the scares and the reassurances, and ranks who disappears next; terminals to hack in every room; LULLABY |
| Calmwater: The Claims Floor | the staff door of Calmwater Insurance, in the Exchange (Tape 41) | the Blackout was insured the day before; forty-one claims still being paid; the Loss Adjuster; reward: the Annex pass |
| The Meridian Annex | a condemned tower on the Exchange waterfront (the pass) | the forty-one people the HUM was tested on at full strength in 1999, still at their desks; THE ARCHIVIST |
| Field 12 | a hangar by a runway on the back country's south road (gas mask) | six pilotless crop dusters and what is in their tanks: the city forgets every Thursday; the Loadmaster |
| The Star Temple | a clearing in the back country's north-east woods (lodge compass) | an eleven-thousand-year-old temple to the Visitors: the mural of the open sky, the frieze of the sending; the Star Priest; reward: a star-shaped stone |
| The First City | four stones round a slab in the marsh (the stone) | a city under the marsh that owed the same lender and built a door for the sky; the Last Citizen |
| The Herd Ship | the light over the small crop circle at Quiet Acres (talk to the Driver) | the other kind of saucer: it takes the people the HUM stayed in; the Surgeon |
| **The Top of the Tower** (not an ending) | hatch in the WAVE 9 transmitter hall, with 12 relay cores | every mechanic at once; THE BOARD; the HUM goes quiet |

### No last page (`js/data/maze.js`)

The game has no final ending. Beating the Board switches the HUM off and the story carries on: the journal gets
an **OPEN QUESTIONS** page, and every theory you connect adds more to it. Some questions close when a later
theory answers them (usually in a different branch); about half can never be closed. Some theories are
**rivals**: both fit the evidence and they cannot both be true ("THE COUNTDOWN IS A PRODUCTION" against "SOME
OF THEM MEAN IT"), and the game does not say which.

Two more arcs feed the maze, and one office holds both leashes:

- **The Salt family**, the harbor mob. They look like they run the city. They are on a government retainer,
  and what they are paid for is carrying the bodies out on Thursdays.
- **The Countdown**, a masked doomsday cell that posts threat videos. Their guns are state surplus, their
  speeches are scripts, their leader is an actor from Lunar Pictures. Some of the original members still mean it.
- **The Handler**, one agent of the Bureau of Continuity, pays both, and books each scare two days before a vote.

Both groups are invented, like everything else here: neither stands in for any real organisation, people or faith.

### Four thin branches made deeper (`js/data/deeper.js`)

- **The Nine Dark Hours** (the brief's catastrophe branch; ours is the Great Blackout of 1999). After the archive
  under City Hall: the Claims Floor (the night was insured on October 8), then the Meridian Annex, where the
  forty-one "volunteers" of the full-strength test are still sitting, and THE ARCHIVIST who films them. Reel 0
  shows thirteen people watching. The city gets one fortieth of the dose.
- **Field 12** (the secret airfield). The trails are not weather. Agent FORGET-ME takes the Thursday out of every
  week: "They are not hiding a place. They are hiding a day."
- **An Older Sky** (ancient astronauts, and a lost prehistoric city). The Star Temple shows the Visitors here
  eleven thousand years ago, carrying away "THE ONE WE OWE". The First City under the marsh paid one person a
  year for three calm centuries, sent the lender away, and built the Door of the Sky to keep it out. It was shut
  in 1583, from the inside: the Creditor is hiding from something.
- **The Herd Ship** (an abduction craft you fight through). There are two kinds of saucer. This one takes the
  people in whom the HUM has stayed and cuts the note out to rebuild its engine. Chair 17 from the Annex is in a
  pod.

12 theories, 4 quests, 14 open questions, 2 forum threads.

### Five ways down (`js/data/ufo.js`)

Saucers in the Back Country. Four are wrecks: one a week old on the south road (crater, furrow, an escape pod,
three frightened castaways), one sunk in the marsh at the end of a pier, one frozen on Mount Grumble, one four
hundred years old in a clearing in the north-west woods with a ring of stones round it. One still works, parked
in a crop circle with its driver on a break. More cross the sky and stop to shine a light down; two hang over
the floating cows. A side quest counts all five.

You can go inside the oldest (**THE FIRST SHIP**, no fights). What it adds to the maze: the Visitors never meant
to stay. They delivered one passenger in 1583, turned for home, and found the sky shut behind them ("THE LID").
The passenger drew an open eye on its door: the same eye as on the Statehouse pact. The Bureau cut the drive out
of the marsh ship in 1983, the year the HUM started. Two theories about who shuts the sky are rivals.

### CALM 2.0: what replaces the HUM (`js/data/tech.js`)

Switching the HUM off is not a win. Once it is off (`hum_solved`) the people upstairs turn on the next thing:
every part of the city gets **public screens with an eye that follows you**, **cameras on poles** sweeping a red
cone, **patrol drones** overhead and **armed machines** on the corners that tell you your "curiosity score".

- **Cameras**: stand in the cone for half a second and hunter drones are called. The camera flash blinds a
  camera for a while.
- **The deck** (reward of the Watch Floor): hold it to a terminal or a public screen (F). Robots in the room
  reboot for a few seconds and take more damage while they do, and the cameras go dark. A public screen you
  hack stops saying STAY CALM and says LOOK UP.
- **Machines**: Pacifiers (riot robots with shock batons), Gun Walkers, Sentry Guns (bolted down), Hunter Drones,
  Peacekeeper Mk I, and LULLABY itself.
- **LULLABY** is the AI behind it: trained on the dead letters, the Farsight tapes, Station Nine and this game's
  own forum. It writes the Countdown's threats and the Governor's reassurance, drafts the Committee's minutes
  before they meet, and every Monday sends the Treasurer a ranked list of who will "look up" next. The offering
  is the top of that list. Beating it switches off one room out of forty.
- Not settled, on purpose: "THE COMMITTEE BOUGHT ITSELF A WATCHDOG" and "THE WATCHDOG HOLDS THE LEASH" are rival
  theories.

Engine hooks (`js/game.js`): a prop with `hack: true` is a terminal (`hackSet` sets a flag the first time);
a prop with `cam: { a, sweep, len, call, n, max }` is a camera; a foe type with `robot: true` reboots when hacked.

### The Exchange, Coldblood Tower and the grim turn (`js/data/exchange.js`, `js/data/grim.js`)

East of Midtown the street map grows again (now 416x96 tiles) into **the Exchange**, a district of glass towers.
**Coldblood Tower** is three levels stacked: offices, then executive floors where every private office has a
family member behind the desk (mini-bosses, with their own name banner and health bar), then the upper floors.
Up there the game turns into horror: red symbols on black stone, bodies with a paper tag (REPOSSESSED), and the
board of directors holding a ritual round a five-pointed star drawn in blood, point down. The family's contract
is with a demon, **THE CREDITOR**, and it is paid in people who looked up.

The **government arc** runs next door: the Statehouse (Dana's press pass), where the officials are reptiles in
faces, and under it the Committee, where some of them are demons. Same creditor, different debtors.
Side stories: the janitor's five keys, Pip the intern who wants out, COLD CASES (five chalk outlines around the
city for Detective Brine) and Mara, the aide who was "reassigned downstairs".

All of it is invented: no real person, company, office, agency, religion or case. Nobody under-age is ever a victim.

### Fighting, pockets and maps

- **Combo:** swing three times in rhythm and the third is a FINISHER (wider, harder knock-back, +1 damage to ordinary foes).
- **Perfect dodge:** roll through an attack at the last moment: PERFECT, and your next hit is a CRIT (+1).
- Damage numbers float off every hit.
- **No surprise respawns:** a foe you beat stays beaten until you sleep in your bed; a room you cleared stays cleared for good.
- **ITEMS** is sorted into weapons (with HIT / REACH / SPEED / PUSH bars), tools and keys (each says what it opens) and collected things.
- **MAP** draws the place you are in (you, your task, ways out, people, chests; unvisited rooms stay dark) and groups fast travel by region.
- Every built level's walls are dressed to suit the place (windows, portraits, notices, symbols).
- **Nature:** four kinds of tree (oak, turning oak, pine, dead; snowy pines on snow) built from lit lobes, each with a shadow; berry bushes and mossy boulders; forests have a lumpy canopy and a front of leaves, trunks and ferns; grass has clover, tall blades and three kinds of flower; paths have ruts and tufts; sand ripples and is wet at the waterline; water has foam and shallows; the back country's cliffs are rock strata.
- **Built things:** stairs have treads worn in the middle, lit nosings, shadowed risers and a parapet with posts on each open side (stone in town, timber in the country); ladders have rails, rungs that shade the wall, brackets and hooks; forests are separate crowns of five kinds with dark gaps, and a front of overhanging leaves, thick trunks with roots, thinner ones behind and undergrowth; hedges flower; fences are chain-link in town and post-and-rail in the country; cornfields are rows of plants.

### The Back Country (`js/data/country.js`)

West out of Avalon Woods, the county road (flashlight) leaves the city for one big outdoor map (224x144 tiles):
the Last Stop Diner, **Little Avalon** (the village where the city's missing people live, happily), **Mount
Grumble** (four tiers, stairs up each, snow on top, the Observatory at the summit), **Quiet Acres** (corn, crop
circles, floating cows), **Lake Merrow** (Lottie, the shy lake resident; the reunion pavilion on its island),
**the Marsh** (Station Nine), **Array 7**'s fenced antenna field, the closed hospital and the refinery on the
south road, the face factory and the Weather Tower in the east fields, and **Glassmoor** on its hill.

### Reptiles wear faces

Most reptiles look like ordinary people (joggers, postmen, tourists, waiters, farmers, guests at a gala) and
make small talk. One hit, or a camera flash, knocks the face off: a rubber mask flies off and a lizard in the
same clothes is underneath, and everyone else in the room stops pretending. Reptilian Vision shows their eyes.
**THE NEIGHBOURS**: ten of them live in plain sight (six on the city's pavements, four in Little Avalon).

### Everything links

Each new level gives two pieces of evidence for its own theory, and the pieces also fit across branches
(`js/data/links.js`): the faces fit the gala, the HUM timetable fits Station Nine's numbers, the trails patch the
seam Array 7 holds shut, the snow is in the forecast because it is an order, the Visitors go home through the
Triangle, the missing are just away. Put the remote viewer's sketch next to the astronomer's plates and the world
has an edge; the Triangle's luggage tag and the sky chart give it a door. Every new level also hides a HUM relay.

Levels after the first five are made with `js/data/builder.js`: a level is a short list of rooms (floor, foes,
props, readables, a clue, and how the way on opens: beat the room, a key, three camera lenses, levers in order,
a swim channel, gas). With `room: [w, h]` the rooms are bigger than the screen and the camera roams; big
rooms get scattered furniture and two pots to smash for hearts; the builder lays it out, wires the entrance and writes the autopilot plan, and the sim
proves every one can be finished.

### Investigations

1. **Chapter 1: The Missing Journalist** (combat): the WAVE 9 station dungeon (12 rooms, the camera, Big Dale,
   Rex Varnish).
2. **The Stolen Ledger** (no fights): the synagogue's 1791 founders' ledger was stolen, and fifty bot accounts
   blame the congregation. Talk to Dr. Kessler, read the visitor log, look at the cut grate, check the
   library's microfiche, return a 14-year-overdue book for a library card, find the crowbar behind the shelves,
   go down the bakery cellar into the tunnels, pry the boards, find the ledger and Pell's sock-puppet laptop,
   and expose the smear on the board. Then bring the ledger home.
3. **A Very Overdue Book** and **The Guardian Faces the Sun** (side quests). There are also many
   "future" hooks: the Blackout tapes at City Hall, the Door of Scales in the tunnels, the bunker, the ferry to
   the islands, the Lodge, the Dead Mall (Chapter 2).

## Controls

- **PC:** keyboard or gamepad hides the touch buttons and shows a key legend and a "[F] TALK" prompt; click to swing. Touch the screen and the thumb pad comes back.
- **Move:** drag on the left side of the screen (floating stick; a faint ring shows where it rests), WASD / arrows, or a gamepad stick / d-pad.
- **The thumb pad** (bottom right, mirrored with LEFT-HANDED in settings):
  - **ATTACK** (big gold button, Space / J / pad A): always swings your weapon. Hold after a swing and the ring fills; let go when it blinks for a spin.
  - **USE** (cyan, pops up only when something is in front of you): TALK / READ / OPEN / PRY / DIG / CLIMB (F / Enter). On keyboard and gamepad, A / Space still does both, by context.
  - **ROLL** (Shift / K / B) with a cooldown ring, **CAMERA** (E / L / X) with charge pips and a recharge ring, **SWAP** weapon (Q / I / Y).
  - The pad hides while a dialogue, reading panel or menu is open. Settings: BUTTON SIZE (small / normal / large / huge), VIBRATE ON PRESS, LEFT-HANDED.
- **TASKS** (top left, or T / gamepad Back): every active task; tap one to follow it, or ignore them and explore.
- **☰ menu** (Esc / Tab / Start): journal (+ hint ad), evidence, items (tap a weapon to equip it), map (fast travel), settings.

## Run

- Phone link (frozen build): `python tools/serve.py 8822 dist` plus the cloudflared quick tunnel
  (`cloudflared tunnel --no-autoupdate --url http://localhost:8822`).
  Install it as an app: Chrome menu → Install app (iPhone: Share → Add to Home Screen).
- Development: `python tools/serve.py 8823` (the live folder). `?autopilot` lets the bot play, `?anyorient`
  skips the rotate prompt.
- After changes: `node tools/sim.js` (122 checks, ~11 min), then `python tools/publish.py` copies the build into
  `dist/` for the phone link.
- `node tools/play.js [decent|sloppy] [seed] [ledger]` prints a whole autopilot playthrough task by task.
- Browser debug: `RH.paused = true; RH.advance(sec)`, `RH.warp('library', 'door')`, `RH.g` is the state.

## What the sim checks

Content integrity; determinism; Chapter 1 is finishable for decent players and first-timers; balance for
regular rooms, Big Dale and Rex Varnish; false links only stick when you're paranoid; the HUM gate; every
place is reachable; peaceful places have no fights; at least 150 examinable things; the Stolen Ledger solved
with zero hits taken inside its places; both push puzzles; the bedroom stages; the paranoid inner voice; every
weapon can be found and plays differently; the umbrella blocks, the tinfoil sword reflects, the trowel digs every X;
swimming is slow, can't swing, reaches the 3 swim-only chests and never skips a door or a gate; every
ladder between the city's floors goes both ways; every floor can be crossed on foot (or swimming) to each
ladder, chest, person and relay; fire escapes lead up onto the roofs and back down with no loading; roof edges
hold, and Main St runs under the rope bridge while you walk over it; every roof, bridge and street of the Stacks
is reachable on foot; the 300 Steps climb all five streets; a foe on another level can't hit you; the metro
train hits you on the rails but never on the ledge or the platform; the new relays, the Root only after its theory;
the autopilot finishes every one of the 56 built levels (3 seeds each), and the 4 story levels never hurt you.

## Files

| File | What |
| --- | --- |
| `js/config.js` | every number |
| `js/data/world.js` | the maps: paint rectangles of tiles, then props, people, foes, exits, doors, chests, push blocks, plates, weak walls, rooms, lights |
| `js/data/story.js` | Chapter 1: items, evidence, theories, scripts, quests, the Burrow |
| `js/data/layers.js` | the city's floors: walkable rooftops and bridges in the street map, then the sewers, the old metro and the Hollow (by ladder) |
| `js/data/stacks.js` | THE STACKS: the five-level hill district (heights, stairs, ladders, the overpass, people, relay, quest) |
| `js/data/country.js` | THE BACK COUNTRY: the outdoor map, its people, the new foes (and the masked reptiles), the Neighbours quest |
| `js/data/societies.js`, `govexp.js`, `chemtrails.js`, `cryptids.js` | the 19 new levels: secret societies and reptiles, government experiments, chemtrails, cryptids and the paranormal, and 3 story-only places |
| `js/data/exchange.js` | THE EXCHANGE district and Coldblood Tower (three levels), the janitor's keys, Pip the intern |
| `js/data/grim.js` | the Statehouse and the Committee, demons, bodies and blood, COLD CASES, Mara |
| `js/data/maze.js` | no final ending, OPEN QUESTIONS and rival theories; the Salt family (fish market, casino), the Countdown (compound, safehouse), the Handler |
| `js/data/ufo.js` | saucers in the Back Country (four wrecks, one landed, more overhead), the First Ship, the lid, the passenger |
| `js/data/tech.js` | CALM 2.0: city-wide screens, cameras and patrol machines once the HUM is off; the deck (hacking); the Watch Floor and LULLABY |
| `js/data/deeper.js` | the Claims Floor and the Meridian Annex (the Blackout), Field 12 (the airfield), the Star Temple and the First City, the Herd Ship |
| `js/data/links.js` | the theories that cross branches, the tasks for each branch, the forum threads that start them, Dana's take |
| `js/data/city.js` | the city: ~140 readable texts, text pools, new people, the Stolen Ledger, side quests, new threads |
| `js/game.js` | pure deterministic rules (seeded, 60 Hz): movement (4-way facing), combat, AI, bosses, push blocks, plates, prying, reading, conditions, stages, saves |
| `js/bots.js` | the autopilot (Chapter 1 and the Stolen Ledger plans) |
| `js/render.js` | voxel sprites (4 facings, chibi proportions, coloured outlines), chunk-streamed floors (dithered grass with scattered blades, pebbles, cobbles, murky water; natural edges such as shores and paths wander instead of following the tile grid) and wall strips (scalloped roofs, round canopies, soft shadows), facades, signs, decals, light map, effects |
| `js/audio.js`, `js/main.js` | synth sound + ambient beds; input (touch, keys, gamepad), HUD, dialogue, reading panel, computer, board, menus |
| `tools/` | `sim.js`, `play.js`, `serve.py`, `publish.py` |
| `manifest.json`, `sw.js`, `icon-*.png` | the installable app (PWA); the service worker is network-first |

## Not done

- No human has played it yet (touch was only tested with synthetic events).
- Not built yet from the brief: the Moon and space, Antarctica and the Edge of the World (the wall, its door),
  and the cosmic branches (THE CREDITOR in person). Tools from the brief still missing: grappling hook, flight
  tracker, signal jammer, metal detector, diving gear, vehicles. By design there is no final ending: new branches should add
  questions, not close the book.
- Day/night switches once; there's no real music and no Cocos port; ads are simulated.
