# The Rabbit Hole 3D (experimental fork)

This folder is a fork of `C:\Users\adell\code\rabbit-hole`, made on 2026-11-18 to try the game as a real 3D world.
In the GitHub repo it lives in `3d/`, next to the 2D game at the root. The 2D game is the one to go back to.
The simulation is the same in both: `js/config.js`, `js/data/*.js`, `js/game.js`, `js/main.js` and `js/bots.js` must stay
identical between the two, and `node tools/sim.js` passes here as it does there.

- **What changed:** `js/render3d.js` (new) draws the world with three.js r149, kept in the folder as `three.min.js` so the game runs offline (no build step).
  `js/render.js` gained a `Render.kit` export (models, colours, baked chunks, effects), `chestFn` / `doorFn`, a
  decal-height override, the recipe tags on people (below) and a pointed hood for the grove members. `index.html` loads
  three.js and render3d.js. The app is called "Rabbit Hole 3D", and `tools/serve.py` defaults to port 8832.
- **People:** each `person()` model in render.js carries its recipe (legs, body, sleeves, head, things carried). render3d.js
  rebuilds it as a jointed figure: longer legs, a smaller head tilted up so faces show from the high camera, and shoulders,
  elbows, hips and knees, all in one mesh posed in the shader (one draw call per person). People walk, run, swing, wind up,
  lunge, flinch and roll. Things held are gripped in the fist, and the hero carries a real weapon in the left hand.
  Enemies get a red ring on the ground and their name when you are close. Drones, rats and other non-people keep their
  old models.
- **The follow** (`render3d.js`): the camera spring and lean above, and the view widens a little when something in the
  room is fighting you (12%) or you are running (5%), eased in and out.
- **The look:** a fixed three-quarter camera at the Grid's low street angle everywhere (42° outdoors, a little steeper
  indoors and underground), that drops and looks up under anything clearly taller than a house (`CAM` and `LOOM` in
  render3d.js; the Grid's towers start higher). Ordinary buildings outdoors stand a few storeys taller than the game's own
  walls (`extraAt` in render3d.js: three more on a street, two in the country and on the coast, one on a house or a hut):
  their own front up to the old roof line, then masonry floors with windows (some lit at night). Roofs you can walk on keep
  their height, so nothing you stand on moves; maps marked `lowrise` (the new towns) draw a tall building as masonry at its
  own height plus two storeys instead of a glass skyscraper. Towers have 40-60 floors of dark glass
  that fade into haze. A low, cold sun casts long shadows. Nights are dark, with lamp pools and wet streets that reflect them.
  Indoors, one or two lamps light each room, office strips flicker, and boss rooms are wider and darker. A tower level shows
  one floor at a time ("FLOOR 30"), with the city far below. Tunnels have beams, pipes and drips, and trains send their light ahead.
  Under everything runs a low drone that rises near important places, plus the rumble of trains.
- **Night (scarier pass):** near-black between lamp pools. Some lamps are dead and some stutter, and every so often the whole street sags. There is film grain in the dark. Sometimes a watcher stands in the dark at the edge of the screen with two pale eyes, gone when you get near or look away (looks only; nothing in the game knows about it).
  Only tall things dissolve in front of you, so benches, cars and kerbs stay solid.
- **Performance:** chunks bake in the background a few milliseconds per frame (`bakeChunkSteps` in render.js), with a ring baked ahead of the view. Only the chunk under you can force a full bake. The picture gets coarser when frames run slow (dynamic resolution, down to about half). Phones get 14 lights per frame.
- **Admin mode:** turn it on in Phone > SETTINGS > ADMIN MODE, or add `?admin` to the URL. Then in Phone > MAP the whole map shows: tap anywhere to teleport there (to the nearest open tile), or pick any of the 113 maps from the ADMIN: ANY MAP list. It's in the fork's main.js only.
- **Switching:** add `?2d` to the URL for the old renderer in this fork. `?res=1..4` sets the 3D sharpness (default 2).
  The original 2D build is still `C:\Users\adell\code\rabbit-hole` (port 8822 and its own tunnel).
- **Online / offline on a phone:** https://aospandroid.github.io/lizardisland/3d/ (GitHub Pages, `main`). Add it to the home screen and open it once online: the service worker saves every file on install, so it then plays in airplane mode.
- **Phone (from this PC):** run `python tools/publish.py`, then `python tools/serve.py 8832 dist`, and point a tunnel at port 8832.
- Screenshots: `screenshots/3d/` (polish pass: `screenshots/3d/polish/`).
- Testing in a hidden browser pane: load `tools/harness3d.js` in the page for `boot(map, spawn, hour, [x, y])`, `hold(...)` and `tickN(n)`. A sweep over all 113 maps renders with no errors.

---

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

## At a glance

| | |
| --- | --- |
| Maps | 113 (one city, one back country, one business district, an abandoned railway, and everything under and inside them) |
| Built levels | 66, each finished by the autopilot on 3 seeds |
| Enemy types / bosses | 144 / 73 |
| People to talk to | 244 |
| Things to read | over 1,000 |
| Evidence / theories | 198 pieces / 155 theories, several of them rivals that cannot both be true |
| Tasks | 82 quests |
| The Burrow / Squawk | 55 threads / 84 posts, appearing as the story moves |
| Phone | 12 callers, 24 texts, and one hack |
| Open questions | 130, of which 86 can never be closed |
| Items / weapons | 70 / 14 |
| Code | vanilla JavaScript and one HTML file; no build step, no dependencies, no image or sound files |

There is no final ending. Storylines can finish; the game does not.

## Play it, host it

It is a static site: `index.html`, `js/`, `manifest.json`, `sw.js` and two icons. Every path is relative, so it
runs from any folder on any static host.

- **Locally:** `python tools/serve.py 8823` and open `http://localhost:8823/` (or any static server pointed at the
  repo root).
- **On a host** (GitHub Pages, Netlify, Cloudflare Pages, an S3 bucket, any web server): publish the repo root as
  it is. Nothing needs building. `python tools/publish.py` makes a clean copy of just the playable files in
  `dist/` if you would rather upload that.
- **HTTPS** is needed for the "install as an app" prompt and the service worker; the game itself runs without.
- **Saves** live in the browser's `localStorage`, per address: moving the game to a new address starts players
  fresh.
- **Updates:** the service worker is network-first, so a reload always gets the newest files; the cache is only
  an offline fallback. Nothing has to be versioned by hand.
- **Orientation:** landscape. On a phone held upright it asks you to turn it; add `?anyorient` to the address to
  skip that (useful on a desktop in a narrow window).
- **Ads** are simulated: there is no ad network, no analytics and no network request to anywhere but the host.
- `?autopilot` lets the bot play, which is a quick way to see that a deployment works.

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

The arrow walks the way your feet would (`walkLeg`): it sits on the next bend of the real path, round walls, up
stairs and ladders, never through a wall. If something shut is in the way, it points at what opens it instead
(`opener`): the keycard or the guard carrying it, the next sensor to flash, the plaque and then the right lever, the
fight that opens a room, the block to push, the breakers on the floor below, the HAT for the HUM. It follows people
who want something first (the Lodge doorkeeper and the trowel, the sailor and Gordo's note), a prize chest that only
turns up when the boss goes down, and a roof you came up through a hatch (back the way you came). A detour to another
floor is remembered until it is done, so the arrow doesn't flip-flop at the stairs. Of many targets (pull 12 relays)
it picks the nearest one you can walk to now. The phone's BRIEFING says why the arrow is where it is. 
`node tools/arrowwalk.js` follows nothing but the arrow through every level's task (sim.js checks it too).

## What you do

- **Explore and read.** Over a thousand things in the world can be read or looked at. Signs, books, plaques,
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
  solving a mystery calms you down a little. Every theory turns out to be true (`js/data/alltrue.js`): that's the joke.
- **Levels are places, not screens.** Each built level is one building (or cave, or ship) you walk through:
  rooms of different sizes, corridors between them, stairwells down to the next floor, and side rooms (stores,
  offices, closets) with things to read and smash. The camera follows you through the doorways, and a room's
  lights come on the first time you walk in. Doors are what that place would have: a **security door** stays open
  until the people inside spot you, then the place goes into **LOCKDOWN** until they are all down or you smash
  the **alarm box** beside the door; a **card reader** wants the keycard that one of them carries (it drops where
  they fall); camera-flash sensors and lever panels open the rest. Masked rooms that never see you never lock.
  Foes follow you into the halls next to their room; bosses stay in theirs.
- **No two rooms alike.** The grown rooms each get a kind (`giveKinds` / `dressRoom` in `js/data/builder.js`, seeded per
  room, weighted by the place, never the same kind twice in a row): a plain fight, a hall of pillars, aisles of shelves
  to zigzag through, a camera room (two cameras sweep it; get seen and they call drones; the flash blinds them), a crate
  or statue to shove onto a pressure plate (or two crates, two plates), a keypad door whose code is on a sticky note in
  the room, three levers and a plaque that says the order (sometimes as a small riddle), a door motor to hotwire, a
  terminal to crack, a safe with something in it, a door on light sensors, or a room in the dark. Anything that would
  block a doorway is left out, and a puzzle that doesn't fit falls back to a plain room. A puzzle crate shoved somewhere
  useless goes back where it started with USE (PUT BACK), so no block puzzle can be lost. A floor below is 5 to 7 rooms.
- **Below: fourteen underground layers, and the cable through all of them** (`js/data/below.js`). Every place that had
  nothing under it has something now: three abandoned mines (the back country, Greymoor, the Pale Harrow), three bunker
  networks (Highveil, Pleasant Acres, the Grid), three hidden tunnels (Midtown, Zone 51, Hallam), three cave systems
  (Lowe Bay, the Backlot, Bramwick) and two sewers (the Flats, the Precinct). Each is a level with no boss: a way in
  you work open (pick the padlock, hack the blast hatch, turn the grate wheel, feel for the draught, turn the cipher
  wheel on the door), a secret that pairs on the board with a clue from that place's own story, a HUM relay (so each
  counts toward the tower), a trunk junction to tap, and a ladder that comes up somewhere else. Five templates (`KIND`)
  and one table (`LAYERS`): a new layer is one row.
- **Hacking** runs through it. SOCKET (a kid on Elm Block, by day) gives you THE JACK and sets an exam: three boxes on
  your own street. The jack opens the bunkers and taps the trunk cabinets (`main.js` `route`: turn the tiles of a board
  until the signal runs from IN to OUT before the trace finds you; the late-game DECK gives you half as long again).
  THE TRUNK LINE is the main task that follows the cable through all fourteen: Socket reads it at 3, 8 and 14 taps, and
  it ends where the story already said the cable goes (the one under City Hall, "1983 - DO NOT TRACE", down to the
  Hollow). Three theories pair it with the main story's own evidence.
- **`node tools/clash.js`** (sim.js runs it): no data file may replace an item, clue, theory, script, text, map or foe
  that an earlier file defined. It exists because a new theory once reused the id of THE HUM HAS A ROOT and deleted it,
  and Successor Labs had quietly replaced the salt launch's and Zone 51's `sl_*` texts. The first run found 37. Fixed: the
  Successor Labs three, and eleven plaques and signs that two levels shared (The Spire, the Salt Market and Claims were
  showing another level's lever plaque, with the wrong order on it). The 23 left are in `tools/clash-allow.json`: the
  relay scripts and `towerdeny` (deliberate), and `numbers`, `h_numbers`, `flight_plan`, `visitor_log`, `hum_schedule`
  and the foe `echo`, which want looking at.
- **Odd jobs: eleven side tasks with no fighting in them** (`js/data/capers.js`; the Burrow thread "people who need a
  hand" lists them, and each turns up in TASKS when you walk near whoever gives it). Break into a police property
  sergeant's flat in the Stacks (pick the lock, cross the creaky hall, lift the key off him as he sleeps, slip past his
  mother, take the satchel from his cabinet); three practice locks for the locksmith; tune three radios to the 3:33
  station and turn a cipher wheel; piece the council's shreddings together; photograph the grey man; follow a courier
  without being seen and open the night safe; lift three office passes for a forger and shift the crates in RECORDS
  (MOSTLY); listen at a hotel window for a door code; cross a night warehouse past three watchmen; find a locker code a
  man left on four things; lift a pawnbroker's key and crack his safe. Five theories come out of them, all true.
- **Deeper: three stories for the middle of the game and three for the end** (`js/data/endgame.js`). Once Dana is home:
  THE WRONG SPELLING (an old signwriter on Central Avenue remembers the cereal with a C; photograph the grey-overall crews
  changing things, lift a pass off their foreman, cross the Office of Continuity's proofing floor past three proofreaders,
  crack the edit terminal: the past is edited, in ink, and pencil is the one thing they cannot reach); THE BACKS OF
  THINGS (a struck-off surveyor in Midtown Park: sight three survey marks, follow a scenery man to his yard without being
  seen, pick the gate, shove two flats onto the plates, tiptoe over the gravel past the night men, crack the foreman's
  safe: the city is built forty yards ahead of whoever is looking, and what nobody looks at for a year is struck,
  people included); LANTERN (a puzzle on the Burrow: a cipher poster in Old Town, a payphone voice, a dead drop at the
  harbour, an interview in Room 0 where you take the grey coat or say no: the grey man is whoever solved it). After the
  HUM is off: THE SEAM WIDENS (an astronomer in Canal Park, three telescopes, lift the paste shift lead's card, cross
  the paste works past two pasters, piece the shredded order together: the HUM was holding the sky shut, and it is an
  inch wider every morning); THE RESERVED HOUR (the grey man waits across from Elm Arms: lift his card, follow him to a
  side door of City Hall, sit in the waiting room where it is always 11:58, with the staff of the end of the world);
  THE BOTTOM OF THE LINE (a lift beside the root in the Hollow, down the cable to an office at the bottom of the hole,
  THE UNDERWRITER, and the Creditor's own ledger: the city is the interest). Pinning that last theory plays a second
  ending, and the hole goes on. Six more theories tie them to older threads (the 11:58 clock, the paid crowd, the
  forty-one cards, the trunk's load, the motel book, LULLABY's "what it borrowed from"). Three ID lifts, two watched
  floors, a crate puzzle, a creep, a decode, two tunes, a shred, a safe, a lockpick, a hack and a tail between them.
- **More of them: seventeen new enemies with their own ways of fighting** (`js/data/foes2.js`; the behaviours are in
  `game.js`: `aiCharger`, `aiBomber`, `aiSupport`, `aiBlinker`, and the `shield`, `radio`, `layer` and `spread` traits).
  Police and security: RIOT POLICE (a shield in front: go round it, or hit them while they recover from a swing), TASER
  OFFICERS (a fan of three darts), POLICE DOGS (a straight run at you: step aside, or let it hit a wall and it stands
  dazed), SECURITY WITH A RADIO (they stop and call two guards: hit them mid-call and nobody comes), MARKSMEN (a long,
  slow aim, then a fast shot from far off). Other humans: DEBT COLLECTORS (big, and they charge). Drones and robots:
  KAMIKAZE DRONES (they beep, then blow up: back off; the blast hurts their own side too), MEDIC DRONES (they patch up
  whoever is hurt: put them down first), RIOT UNITS (a shielded robot), SWEEPER UNITS (they leave proximity mines
  behind them). Lizards and reptilians: SPITTING LIZARDS (a fan of spit), REPTILIAN BRUTES (a charge that dents walls),
  CHAMELEONS (gone, then behind you). Aliens: FLICKERING GREYS (gone, then behind you), TALL GREYS (they heal the others),
  SCOUT PROBES (they dive at you and go off). Nobody is replaced by name: in built levels and in the places you reach in
  the middle of the game, about one ordinary enemy in three (281 of them) is one of its relatives instead, the same
  every time (a guard becomes a radio guard or a marksman, an officer riot police, a taser or a dog, a drone a kamikaze
  or a medic, a lizard a spitter, a brute or a chameleon, a grey a flickering grey, a tall grey or a probe). Each has
  its own voxel model (`render.js`, both builds). The sim checks each behaviour in a bare room, and the autopilot sidesteps
  charges and backs away from anything beeping.
- **Traps** (`game.js` `hazardStep`, placed by `builder.js` `trapRoom`). About one plain room in three in a built level
  now has some, picked for the kind of place it is: SPIKE FLOORS (patches that rattle, then come up, on a rhythm),
  FLAME VENTS (a row of grates that hiss smoke, then throw a column of fire, out of step with each other), LASER BEAMS
  (across the room, flickering before they come on), TRIPWIRES (cross one and darts come out of the wall along it; USE
  on it to CUT it for good) and SNARES (a jaw on the floor that snaps, holds you a moment and resets). Every one warns
  first, a roll goes straight through any of them, and they hurt enemies too: lead a riot cop over the spikes. A trapped
  room keeps a flat floor, and the traps have their own dice, so nothing else in a level moved. The autopilot rolls clear
  when a trap under it starts to warn. The sim checks each kind in a bare room, and that 300 or so are placed.
- **THE COUNT, and WEATHER FUTURES** (`js/data/count.js`; the first arc and the priority case from `CONSPIRACY_IDEAS.md`).
  Five cases with Dana, one after another, once she is home: THE 2:13 SPIKE (re-create the upload with the night count
  clerk in City Hall's east wing: the famous jump is one honest batch; the scandal is that WAVE 9 called the race at
  1:58 while the harbour ward was still queueing), THE UNCOUNTED WARD (the harbour clerk's receipt; ride the ferry,
  find the dock hand, lift his docket off the harbour master, turn the word lock on the Bureau's Store 4, slip past
  two storemen and pick the cage: nine sealed crates, enough to change the winner), EIGHTEEN NAMES (it grows out of
  the Quiet Mile's eighteen: most names are noise; three wrote a report, pulped in the university archive, showing the
  emergency machine can make one false alarm look like three warnings), THE EMERGENCY THAT NEVER ENDED (the renewal
  hearing: listen to what the clerk reads aloud, lift the Bureau courier's copy, and show the sponsor the amendment she
  never read: witness locations, kept for ever) and THEY'LL SAY IT'S AI (the chief's real recording, called a fake:
  play it in his own office and find the squeaky bucket and the humming under his voice; the night cleaner will
  testify). The finale is a choice at WAVE 9: show the ballots on air now and the clerk who let you in is seen (and
  transferred), or, with the dock copy, her signed statement and an independent count (side task THE QUIET WAY), prove
  it without her face. WEATHER FUTURES: an old man's three flood marks on three stairwells, a gauge moved upriver into
  a dip, and the land registry: a Coldblood company bought every house the new compensation line left out. New places:
  CITY HALL (EAST WING) with the count room, the council chamber and the land registry, Store 4, and the chief's office.
- **SPRAY DAYS: more chemtrails, and they are true** (`js/data/spray.js`; the dose is `game.js` `doseStep`). Once Dana
  is back, what comes out of the trails settles on the streets in drifting patches of mist: over three café terraces
  and in three places out of the sky. Walk through it and your dose rises: you slow down, the screen goes soft and
  pastel, a calm line comes up ("WHAT WERE YOU WORRIED ABOUT? YOU CANNOT REMEMBER."), and you notice a little less. A
  gas mask, or the umbrella in your hand, keeps it off; it wears off out of the mist. Five missions: SPRAY DAY (Gertie
  and the Umbrella People; breathe it once, get a mask, hotwire off the "cooling mist" units on three café terraces),
  THE SKY IS SOLD BY THE HOUR (lift an Avalon Skies account manager's lanyard, cross the bookings floor, crack the
  booking terminal: moods by the hour, by district, to sponsors; curiosity is the one thing they are paid to remove),
  THE TASTE OF RAIN (a suspended chemistry teacher, three rain barrels, a spectrometer made from a projector and a
  hairdryer), WRITTEN IN THE SKY (a nine-year-old skywatcher: photograph the trails from three places and read them:
  DON'T LOOK UP. BUY MORE.) and THE LAST MILE (follow the pigeon fancier to his loft and beat him among the tanks:
  the pigeons carry the dose the last mile down). Six theories, two of them tied to Highveil's silos and the
  council's shredded minutes.
- **ACID RAIN** (`js/data/acid.js`; a chapter of the main story, with its own level, boss and HUM relay). The rain over
  New Avalon is not all rain: Coldblood's PRECIPITATION SERVICES seeds the clouds with sulphur, and the acid comes down
  where it is booked. In the streets, ACID SHOWERS drift about (Canal Park, Old Town, the harbour, the Flats) and burn
  you a little at a time; hold the umbrella in your hand and they cannot, and they burn enemies too. The case: fourteen
  names eaten off the Canal Park war memorial (every one with a grandchild who asked the council a question), the mason
  who kept pencil rubbings of every name (and lends you her umbrella), litmus in three puddles (pH 2 in three places,
  dry everywhere else: the rain is aimed), Netta in the Flats, whose ceiling is on her kitchen table, and THE SULPHUR
  WORKS across the road from her: the wet yard, the sulphur shed, the seeding room (the recipe), the bookings desk
  (names for the Bureau, posters nightly, chalk before a vote, roofs for acquisition), the cloud tanks, and THE
  RAINMAKER on the roof. Two theories (THE RAIN ERASES WHAT THEY WANT GONE, THE RAIN IS AIMED) and three ties: the
  rain buys the Flats (Weather Futures), stone can be eaten but pencil can't (the wrong spelling), erosion is a booking
  (the spray calendar).
- **UNDER THE FLYOVER** (`js/data/flyover.js`; a chapter of the main story). The Remainder was only the front step:
  its middle street runs on under the ring road into the camp itself (`rem_camp`, 100 x 60), four hundred and twelve
  people between the flyover's concrete legs. THE ROW is the ones a machine replaced: a radiologist (SECOND LOOK reads
  four thousand scans an hour and missed her sister's), a claims adjuster (NO, version four, has no Friday), a court
  translator (the machine turned "I was there" into "I did it": six years), Fen (who built MERIT, the staffing model
  that fired everybody, and was fired by it at 0.31 against his own threshold of 0.32), Rosa the pharmacist, Rennie
  the laundry-van driver (the van drives itself now and still stops for him), and five more round the fires (a
  warehouse picker, a call-centre voice, an illustrator, a teacher, a reporter). THE WITNESS CORNER is the ones who
  told the truth: Margit Voss (the Deputy City Auditor who found CHEMICAL RESTRAINT in the Bureau's budget), a drone
  pilot, a Bureau records clerk, one of the three authors of the do-not-deploy report, and Otis, a prison officer who
  reported the porridge. Also the market (a barber who used to be a surgeon, a bicycle that charges phones), the soup,
  the lending tent, the towpath and the canal. The case: everybody's letter has the same sentence ("YOUR ROLE HAS BEEN
  RECONCILED"), you LIFT THE VETTA ASSESSOR'S BADGE to open his van (VETTA scores the Row 4 to 30 and every
  whistleblower nought, for "disloyalty", source: the Bureau), and the counting mast says what the drone counts for:
  the prison's contract guarantees 95% occupancy, the shortfall is 212, the source is the camp, zeros first. Pin THE
  CAMP IS THE PRISON'S WAITING ROOM and the sweep comes: the Witness Corner is taken in the night. Side task: THE
  STANDUP, four ex-heads of department who still hold a standup every morning by the pillar (a kettle, a tarp,
  batteries). Theories: the camp is the prison's waiting room, the machine that hires is the machine that fires, the
  witness list is the arrest list.
- **THE HUSH** (`js/data/hush.js`; a chapter of the main story, with its own level, boss and HUM relay). Continuity
  Correctional, out on the salt marsh. The crew is the camp: Otis briefs you, you LIFT A PASS off an off-duty officer
  buying dim in the Remainder, Fen makes a scarf the drones cannot see from the eye of a drone that came down in the
  sweep, Rosa makes one dose to wake Margit (from a vial of the Remainder's dim: the same drug), and Rennie's laundry
  van takes you in. THE YARD (`hush_yard`): get from the sally port to Block C's staff door unseen. Drones over the walks
  and the exercise yard (blind to Fen's scarf), searchlights on the four towers and two officers by the door (not
  blind); anyone who sees you long enough has you walked back to the van; the calming vents in the exercise yard dose
  you. Prisoners walk slow laps, dosed. BLOCK C (a level, theme `prison`): intake (212 admissions, charge: LOITERING
  (PREDICTED)), the canteen (HUSH in every bowl, Lull Pharmaceuticals, custodial grade), the label room (prisoners
  click FACE / NOT FACE on drone footage all day, and the footage is of the camp), the quiet rooms, the infirmary
  (trial 7, consent assumed) and the tower: THE PANOPTICON, the machine that runs the prison (there has been no warden
  since the contract). Wake Margit in her glass cell with Rosa's dose and every door in Block C opens. Side task:
  LETTERS IN (the Hush scans the post and burns it; carry three letters to people on the yard). Theories: they drug
  them quiet and make them train the eye, one drug inside and out, they arrest what the machine predicts, the machine
  is always believed. Margit, Saul and Agnes come home; the doctor was TRANSFERRED: CONTINUITY.
- **TRANSFERRED** (`js/data/transfer.js`; a chapter of the main story after THE HUSH, with its own level, boss and HUM
  relay). The doctor did not come home from the Hush: his wristband said TRANSFERRED: CONTINUITY, like the hundreds in
  the custody drain and the harbour clerk who vanished from the count. Agnes, who filed that form for forty years, says
  the governor keeps a ledger; the governor of the Hush (who signed whatever the Panopticon printed, and now signs blank
  paper to keep his hand in) sits in the visits block. Read his ledger (DESTINATION: RE-FILING, REASON: NOTICED), LIFT HIS
  TRANSFER STAMP and stamp a docket with your own name, take the doctor's name card from his crate in the Witness Corner
  (his own hand: "IF YOU ARE READING THIS AND YOU ARE ME, REMEMBER THAT"), and ride the lift in the top room of the
  Office of Continuity down as a transfer. RE-FILING (a level): the benches, the naming room (every new name is Grey,
  every job is proofs), the quiet chairs (the HUM and the porridge), the proof room (the doctor, now Mr. Grey, is
  circling DO NOT DEPLOY on his own report), the originals, and THE RECEIVER. Give the doctor back his name and he
  says "stet". The other two authors, at the desks either side of him, say "what report?". Theories: transferred means
  re-filed, one drain one desk, the ones who noticed do the editing.
- **Furniture.** Built levels now furnish their plain rooms along the walls from each kind of place's own set
  (`builder.js` `furnishRoom`, `FURN`, `WALLDECO`: desks, cubicles, copiers and water coolers in offices; gurneys and
  drips in hospitals; servers in labs; shelves and reading tables in archives; crates, barrels and vats in factories;
  mannequins in malls; and a clock, a poster or a calendar on the back wall), on dice of their own, never in a puzzle
  or boss room, never near a door, a trap or anybody standing, and only when every door and everything in the room
  can still be reached. Hand-made rooms that were mostly bare floor (the Grid's eleven firms, the precinct lobby, the
  Grid's homes, City Hall's east wing, the waiting room and a few more) get the same along their walls plus islands in
  the open floor (desks in pairs, reading tables, a sofa and a table at home), from `js/data/furnish.js`, which checks
  that every exit, person and usable thing can still be walked to. Rooms built around sneaking or crate puzzles are
  left as they were.
- **Decoration** on top of the furniture (`builder.js` `decorateRoom`, and the decoration half of `furnish.js`). Every
  room, puzzle and boss rooms included, now gets things nobody can bump into: a RUG in the middle of the places that
  would have one (offices navy, executive floors red with a gold border, hotels burgundy, libraries green, homes brown;
  a room with a rug keeps a flat floor), things on the back wall where there were none (clocks, posters, calendars,
  corkboards, windows, portraits), and a little clutter by the walls (papers, bottles, candles in the lodges and
  temples, and now and then an office cat). Hand-made rooms (shops, bars, the bakery, the bookshop, the homes, the
  odd jobs' rooms) get the same. None of it ever lies over a plate, a trap, a sensor, a key or a doorway.
- **The light and the grade** (`render3d.js` `setLook`, and the end of the shader's `lightUp`). By day outdoors a warm low
  sun and a cool sky in the shadows, with more sun than sky, so things have a lit side and a dark side; indoors,
  lamplight that is warm in offices, homes and hotels and cold in labs, hospitals and bunkers (rooms are no longer held
  at 42% dark, only 30%). Every frame is graded after the haze: shadows lifted toward a cool tone and light pushed
  toward a warm one (teal and sodium by night), with a soft S-curve for contrast, and the edges of the screen fall
  away a little, like a lens. The daytime haze is a pale blue air instead of a dark blue mud, colour drains with your
  paranoia but no longer starts drained, and the night outdoors is dark but readable.
- **Colour.** The old "faded print in a damp drawer" filter (`render.js` `viv`) drained and darkened every colour before
  it reached the screen; it is now moody rather than drained (the colour comes through), and the grass is a living
  green.
- **Ways in face the street.** A building's door on the street faces south, so you now come in at the bottom of the
  room, walking up into it, out of a short entrance hall with the way out at its foot (it used to be a hall in from
  the left edge, so you went in through a door facing you and popped out at the left of the screen). Built levels
  (`builder.js`), the Grid's firms and homes, the bars, and the odd jobs' rooms all do it.
- **The camera follows on a spring** (a critically damped one: it starts and stops smoothly instead of lurching), and
  leans a little ahead of the way you are actually walking, easing back when you stop; a new map or a ladder snaps it
  rather than sliding.
- **Mini-games** (`main.js` `MINI`; a script node opens one with `ui: '<kind>'` and `pick: { hard, say, do, fail }`):
  the lockpick (now with `hard`, and kinder with Fenwick's wrench), `safe`, `wires`, `hack`, `pocket`, and five new ones:
  `creep` (watch the quiet floorboards, walk them from memory), `tune` (hold a needle on a drifting station; with
  `pick.lines` it is listening at a wall), `shred` (swap strips until `pick.text` reads), `photo` (SNAP when they are in
  the frame, at a window), `decode` (turn the wheel until `pick.word` is words). The bots win them all.
- **Somebody keeping watch** is an npc (or a prop) with a `cam`: the same red cone as a camera, cut off by walls, drawn in
  both builds (the 3D build did not draw cones at all before). `cam.caught: '<script>'` runs that script when they see
  you (walked out, mostly: `do: { to: [map, spawn] }`) instead of calling drones. `do: { tail: { type, name, path, do } }`
  starts somebody to follow for a task (the night-street tail, without the fight at the end).
- **Big, and more than one floor.** Every dungeon is grown well past the rooms it was written with: more rooms of its own
  kind between them (furnished, some with a few of its people, some quiet), back stairs that unlock once you have been
  below them, and a second floor (B1, THE DEEP, or the floors above in a tower) on its own map, behind a card while it
  loads. The doors past the middle of the first floor are dead until you go down and throw the breaker (or wind the winch)
  at the far end of the second. The hand-drawn dungeons (WAVE 9, the Archives, the Lodge, NOT A BUNKER, the Dead Mall, the
  Pyramid) each have a whole optional floor dug under them, with something at the bottom.
- **The city underneath.** Every part of the city has its sewers and its station now (`js/data/undercity.js`).
  - THE MIDTOWN SEWERS (manholes on Central Ave and Harbor Ave) hold the Squat, where people live in shacks round a fire,
    and the Dry Bed, where the drinkers are. UNDER THE GRID holds the New Remainder (people who walked out of the
    Grid and kept going down) and the Reservoir. THE SUMP, a shaft down from the old sewers, is a whole town on stilts.
    Everyone who lives down there tells you why if you talk to them.
  - Three stations that work: MAIN STREET, STACKS HILL and MIDTOWN CENTRAL (stairs from the street). Ticket hall up
    top, escalators down, two platforms, a footbridge over the line, trains that do not stop, and crowds of people
    in suits who never stop either. Board the carriage waiting in a bay to ride to the next station (Midtown runs
    on to the Grid). Some of them will stop for you, and wish they hadn't.
  - The DEEP LEVEL: from Midtown Central and from the Grid's concourse, three long escalators down to a line that
    has been "suspended" since 1983 and runs anyway. Under the Grid it is the Dormitory Platform.
- **Not all fighting.** Each dungeon has quiet rooms where somebody is hiding (a clerk, the janitor, an intern, a
  technician, a lost visitor...). Talk to them: they tell you how that place works, from what is really in it (the
  lockdowns, who carries the keycard, where the breaker is, the walkways, the holes in the floor, who waits at the end).
- **Out past the edges.** Two new regions make the world bigger (`js/data/outskirts.js`).
  - GREYMOOR, off the country road: HOLLOWAY HALL, a manor where the Lady's party has been going for four hundred
    years (the ballroom, the portrait gallery, the library, the servants' stair); the family cemetery and its
    mausoleum, with the OSSUARY under it; a ring of standing stones; a medium's cottage; a ghost hunter's camp; and
    LOWER GREYMOOR, a village drowned in 1952, a causeway between the roofs, where the drowned still stand about
    and will talk to you.
  - THE FLATS, east of the Grid: a district hollowed out by a drug called GLOW (invented, and shown as harm). The
    GLOWWORKS makes it, PHARM SEVEN "trials" it, and the people it is sold to live in the trailer park in between.
    Dealers on the corners, people on GLOW, a drop-in centre trying to help, and residents who tell you how it
    got this way. GLOW turns up in the sewers too.
- **The heat** (`js/data/heat.js`). The phone rings a lot more as the story spreads: people you have met call when
  what you found reaches them (Benny, Mum, the Night Nurse, Rena, Lou, Old Wren, a clerk at the Statehouse, a radio
  phone-in, an operator putting through a call from Greymoor in 1952...). And the people at the top ring too: each of
  the nine elite calls once you have put down somebody who answers to them, and tells you to stop.
  - Two of those calls (answered or not) and they hire the SALT FAMILY, the harbour mob. Out on any street a black
    car pulls up and a squad gets out, off screen, and comes for you. Beat them and the car goes; it comes back every
    few minutes, with more of them each time. The first squad drops a MOORING TAG.
  - Show the tag at the Salt & Sons jetty (below the fish market) to take the launch out to THE MOTHER SALT, the
    family's ship past the breakwater: the gangway, the galley, the card room, the hold (GLOW going out as "fish oil"),
    the telephone room (a payphone for each of the people at the top, and Mother Salt's BOOK OF FAVOURS), and the
    captain's cabin, where Mother Salt waits. Put her down and the cars stop. The calls don't.
- **People die** (`js/data/mourning.js`). Keep digging after they tell you to stop and they take people you know:
  Benny from the Kwik Stop, then the Night Nurse, then Old Wren after you sink the Salt Family's ship. Each death
  comes with a call, an empty place where they used to stand, a dead DEAD DROP thread ("THIS NUMBER IS NO LONGER IN
  SERVICE"), and a funeral at MERCY HILL CEMETERY, through the gate at the top of Midtown: the old graves, the
  forty-one from the blackout, the Thursday plots the Salt Family fills, the Coldblood vault with a doorbell, and,
  once the machine has put you on its list, a stone with your own name on it, dated next Monday.
- **Texts** (`js/data/texts.js`). Texts drop down from the top of the screen like calls (tap to read). Unknown
  numbers tell you to stop, friends ask about nothing much, the carrier and wrong numbers chip in, some arrive at
  random every few minutes, and some want an answer (two or three buttons; your answer gets a reply, or changes
  things). Friends ask small favours (Nell's clock says 11:58; so does the station's). An unknown sender knows
  exactly what you just took from the Cinder Annex. A text from "Dana" asks you to meet at "the usual door"; the
  real Dana never says usual: go, call her back, or pin it to your board. Old threads come back with something extra.
- **Three more cases** (`js/data/cases2.js`):
  - THE FLOOD LINE: east off the Quiet Mile, Bellwether Cut, where the old street is under a canal lock. Fill the
    lock to float a skiff up to the caretaker's balcony and cross the rafters; drain it to walk the old street
    underneath. A survey photo and the depth marks show where the buried doorbell is. Ring it twice.
  - STAND BY FOR WEATHER: WAVE 9 shows the canal bridge in the Flats collapsing while buses cross the real one. The
    old effects studio by the canal has New Avalon at 1:50 under a lighting gantry: find the camera mount that
    makes the same shot, and the bridge keeper they blamed is cleared. Then one tiny window in the model lights up.
  - THE NIGHT DIRECTORY: Lamplight Row (top of Midtown, Grid side) has a No. 9 only after the lamps come on. The
    directory by day and by night, a courier's photo, and the one fire escape that reaches a door on a roof.
- **A compact HUD on phones.** On a small screen everything is a size smaller: hearts, money, the PHONE button, the
  task line, the minimap, the admin bar, toasts (three at most), the text and call banners, and the touch buttons
  (a fifth smaller than the size picked in Settings).
- **Water, woods and hedges (3D).** Water is drawn at its own level (a lock can hold it high), deeper in the middle
  and lighter by the bank, with two sets of drifting waves, the sky and the sun in them, sparkles by day, every lamp at
  night, and foam breathing along banks and around piers. Forests are no longer a flat lid: crowns stand at different
  heights and the edge of a wood shows leaf clumps over a dark understorey with trunks. Trees, bushes and hedges are
  each turned, sized and tinted by where they stand, so no two are alike; hedge walls have leafy sides.
- **Combat** (`js/data/arms.js`). After the first night you can always fight with your FISTS. A KNIFE (fast, short)
  and a PISTOL (bullets, everyone nearby hears it) join the weapons. You hold two at a time: SWAP switches hands, the
  rest wait in your pockets (POCKETS: tap a weapon to hold it). Picking up a small weapon puts it in your other hand,
  so you are never disarmed by picking something up. With a gun on a phone, the right of the screen becomes a second
  stick that only appears where you press: drag to aim, hold to keep firing (PC: hold the mouse button). Muggers carry
  knives and sometimes drop them; armed officers and the Salt Family's torpedoes sometimes drop a pistol or bullets.
  Office furniture breaks (desks, monitors, cabinets, servers, plants, boxes, vending machines) and now and then gives
  up a heart or a few coins; anything with something to read or use on it does not break.
- **The police** (`js/data/police.js`). THE PRECINCT, through a gate at the top of Midtown: the Central Precinct with a
  public desk you can walk into, Command House (the chiefs' glass tower), a motor pool, and the Bureau of Continuity's
  field office underneath. CASE 0618: Detective Brine asks you to look up Em Marr's old statement; the public desk gives
  you a case number and a noise complaint; hours later a text calls your number and Records opens (the Desk Sergeant).
  Command House (the Commissioner): the chiefs take their faces off for the guests from Coldblood Capital, and a human
  deputy countersigns. Or climb in through the motor pool window the smokers leave open. Then down to the Continuity
  Annex (the Case Officer), and back up to the public desk, where Brine takes Em's statement again, in the same chair.
- **More of the world** (`js/data/worlds.js`, `js/data/worlds2.js`). Four new regions, each a big open map with a level:
  PLEASANT ACRES (south of the Grid): four hundred identical houses, a lake, and birds that are not birds; the HOA
  office (the HOA Chair). LOWE BAY (below the Flats): a seaside town with a pier, a lighthouse and a tide table that
  never changes; the PIER ARCADE (the Community Manager) runs the city's feed from a phone farm. THE PALE HARROW (east
  out of the back country): the 1983 test range, a dry lake ringed with stones, the ghost town of Windy Gap; THE BLAST
  BUNKER (the Range Master) has the film of the test. HALLAM OLD TOWN (north over the moor from Greymoor): eight hundred
  years of history, poured in 1983 and aged with cold tea; THE HALLAM CLOCK (the Horologist), where every clock in the
  city learns to stop at 11:58. Eight new theories: the birds, the HOA, the tide, the dead net, THE TEST WAS THE HUM,
  THE HOUR THAT WAS TAKEN, THE OLD TOWN IS NEW and EVERY CLOCK STOPS AT 11:58.
- **The world, stitched** (`js/data/atlas.js`). Every open-air map sits on one sheet, edge to edge: walk off the east
  edge of one and you come in at the west edge of the next, at the same spot. `D.atlas` works out where each map sits
  from the edge exits (a walk outwards from the city); the Outer Islands (by ferry) and the Dead Line (by train) are
  placed by hand. The sim checks that no two maps overlap. Almost everything is reachable on foot: the Pale Harrow is
  south of the back country, Pleasant Acres down an alley through the Grid's south towers, Lowe Bay below the Flats,
  the Quiet Mile up the Flats' north road (it used to be only through the Cinder Annex), Lamplight Row off the square.
  The MAP app opens on THE WORLD: the whole sheet, drawn tile by tile, with fog over places you haven't found, ??? on
  their neighbours, you as a red dot (indoors, at the door you went in by), and WHOLE WORLD / ZOOM x2 / x4. Tap a place
  to jump to its GO TO list. `node tools/atlas.js [out.png] [pixels per tile]` writes the whole thing as one PNG.
- **Highveil Air Station** (`js/data/airbase.js`). North through the Precinct's back gate: a runway, four hangars, the
  spray planes, a tank farm, the tower. The police hold the checkpoint, the Bureau walks the apron, and the flight
  scientists are greys in borrowed faces (hit one and the face comes off: `mask` + `under` on a foe). A pilot who has
  looked up once too often gives you his FLIGHT LINE PASS for HANGAR 9 (the mixing bay, the ready room, the cold room
  where the spare faces hang, the flight office; DR. CIRRUS). Three theories: THE SEAM IS THEIR DOOR, THE GOVERNMENT
  SIGNS THE SKY, THE VISITORS DON'T EAT HERE. It ties into the seam over Array 7, the sky paste from the refinery and the
  reserved hour.
- **Zone 51** (`js/data/zone51.js`). A desert base south of the Pale Harrow (on foot: the city, the back country, the
  Harrow, then the track south). It starts in the city: WALT FERRIS stands on the square off Main Street with a sandwich
  board. He saw lights go down into Hangar 3, lost an hour (11:58 to 1:00), buried his dashcam card by a painted fence
  post and gives you his shovel. The mission ZONE 51: THE MAN WHO SAW THEM: his truck, the buried prints, the fence,
  the Hangar 3 keycard off the DUTY OFFICER, SUBLEVEL 51 (the reading room, the autopsy theatre, the cold hangar with
  the 1983 craft, the empty cell, THE COLONEL), and back to Walt. Theories: WALT WAS TELLING THE TRUTH, THE FIRST ONE
  CAME DOWN IN 1983 (it ties to the Harrow's test film), THE AUTOPSY WAS A COVER.
- **Stealing IDs** (`js/data/missions.js`). The new places' doors want something a named person carries: put them down
  and the card drops where they fall (a foe's `carry` names a hidden card chest that appears then). THE HEAD WARDEN
  (Pleasant Acres, the HOA pass), THE FLOOR MANAGER (Lowe Bay, a staff wristband), THE RANGE SERGEANT (the Pale Harrow,
  the bunker key), THE HEAD VERGER (Hallam, the tower keys), DR. STRATUS (Highveil, his science badge: hit him and his
  face comes off first), THE DUTY OFFICER (Zone 51, the Hangar 3 keycard). Every one of those places now has a mission
  in the journal too (find the clues, steal the ID, get in, beat the boss, pin the theory), with hints the guide follows.
- **Tricks of the trade: the mini-games** (`main.js` MINI, `js/data/tricks.js`). Besides the old lockpick, four quick
  one-thumb games open from any script node with `ui: 'safe' | 'wires' | 'hack' | 'pocket'` and a `pick: { say, do, hard
  (1-3), fail: { say } }`. SAFE: a needle sweeps the dial; STOP it on the gold notch three times (it turns back and speeds
  up; a miss loses a number). WIRES (hotwiring): tap a wire, then the socket of its colour, before the sparks run out (a
  wrong socket costs time). HACK: watch the terminal's keys light up, then do it back (two rounds). POCKET: hold LIFT
  while the mark looks away; let go when he twitches, or he catches you. The bots win them all. MERLE, a retired
  locksmith on the square, gives two missions: TRICKS OF THE TRADE (the Windy Gap motel safe, hotwiring Walt's truck,
  the terminal under Highveil's tower, a Bureau courier's envelope on Main Street, the HOA mailbox bank) and HOUSE
  CALLS (the Lowe Bay pier safe, the Hallam works fuse box, the Precinct yard terminal, a private's pocket at Zone 51).
  Three theories: THE HOUR HAS GUESTS, THE BUREAU DELIVERS THE HOUR, HOUSE 23 IS THE ONLY REAL ONE.
- **The opening, filled in** (`js/data/opening.js` plus story.js). The game now opens on Dana Vox's last broadcast:
  live at eleven she promised to play, the next night, what WAVE 9 transmits at 3:33 a.m. while the city sleeps ("not
  static: a voice, and it is talking to you"), and then "AND NOW: THE WEATHER". In her flat: her EVIDENCE WALL (Elm
  Block wakes at 3:33 and has stopped dreaming; the station schedule's classified 3:33 carrier; the old weatherman Barry
  Gale, who said so on air and vanished; "IT TELLS US TO FORGET. I HAVE IT ON TAPE."), and her DICTAPHONE, still
  running when they came: three suits in the hall, the officer downstairs holding the street door for them, "the tape
  is where I do my laundry, dryer nine", then at 3:33 the voice ("You are calm. Nothing is happening. Go back to
  sleep."). New missions: LIFT OFFICER PRUITT'S NOTEBOOK (his orders: hold the door for the van crew, no report),
  pick the lock of SUDZ 24H on Main St while the van crew is inside pulling the dryers apart, and get the tape from
  dryer nine first. New theories: AT 3:33, WAVE 9 TELLS THE CITY TO FORGET (needed for the board step) and THE POLICE
  HELD THE DOOR. Dana's rescue lines say what the basement was for (nine nights in a chair with the voice in her ears).
  THE SIGNAL now starts with her broadcast (four seconds of the tape before they cut to weather) and a tail: Mrs.
  Halloway spots one of the van crew, and you follow him from Elm Block to the WAVE 9 lot and into the dead mall.
- **ANON SAYS** (`js/data/anons.js`): the conspiracies an imageboard is made of, threaded through the whole story on
  the Burrow in the board's own voice (greentext, "take your meds", the first three replies inside a minute), on a new
  board, /gl/ (glitches, shadows and 3:33), and on /cn/ and /lc/. Every one is true, each has a side mission that
  proves it and a theory that ties it to the main story, and most threads grow replies as you climb THE LADDER.
  From the first night: DO NOT REMOVE THIS TAG (fourteen mattress shops and no customers; remove the tag on your own
  mattress: a pillow relay, HUM-1983; THE 3:33 COMES UP THROUGH THE MATTRESS), HAT MAN GENERAL (the man in the hat on
  Main St's south pavement has a lanyard: OFFICE OF CONTINUITY, NIGHT COUNT; THE HAT MAN COUNTS WHO WAKES), and a
  greentext, "be me, night cleaner at wave 9". After the rescue: GANGSTALKING GENERAL, NEXT THURSDAY (a time traveller
  one week ahead has left a note under the bus stop seat in your own handwriting: "DO NOT TRUST THE HELPFUL ONE"),
  HE BOUGHT? (the twins outside the Exchange: "he bought?" "dump it"), /hap/ HAPPENING GENERAL, DEAD BURROW THEORY (ask
  Fen what else MERIT writes: MOST OF THE BURROW WAS NEVER PEOPLE), "there are only two years in this city". In the
  Grid: NPC THEORY (ask a commuter what day it is three times: NOBODY IS DRIVING, AND THAT IS THE JOB). At the city
  rung: HOW TO SPOT A GLOWIE (photograph the florist's van with the flash: THE GLOWIES GLOW; the Agency doses its field
  men with GLOW). After the reveal: THE FLOOR WITH NO NUMBER (climb into dryer five at SUDZ: twelve endless yellow rooms
  (`an_between`) where the Office of Continuity keeps what it edits out of the city: the Galleria's food court, the
  thirty-nine houses of Maple Street, the statue's other hand, the brass C, the minute 11:58, Ward 6, and Officer
  Dwight, Galleria security, on his rounds since 1999; WHAT THEY EDIT OUT, THEY KEEP).
  ANONS IN THE WILD: the posters themselves stand about the city and talk the way they type: FIRST (Main St), TAKE YOUR
  MEDS (hands out mints and apologises), TWO MORE WEEKS, the one waiting for the bus (speaks in greentext), the Kwik Stop
  hot dog study, the one filming an NPC in the Grid, SOURCE? (under the flyover), STILL COUNTING (on the floor with no
  number, stuck on thirty-two) and BANNED (in the Hush yard). Gags: a cardboard box marked DEFINITELY NOT A GLOWIE, and a
  newspaper box with a pigeon captcha.
  Nothing here is about a real people, faith or nation, and nobody on the Burrow is a real person.
- **THE MIDTOWN ARCADE** (`js/data/arcade.js`): the ARCADE front on Midtown's north street (locker 41 is on its wall)
  was only a painted door. It opens now (`ar_arcade`): cabinets, a penny falls, an anon on one token since 1999, and
  SKYWATCH, the one free machine. Mission HIGH SCORE: lift the engineer's service key, open the back of the cabinet
  (seat 14 flies a real observer drone), and ask the boy with the high score who he has been following. GO TO: THE ARCADE.
- **Main St's roofs, and the camera**: the roofs you can climb to on the old town's street map are 24 high, not 16
  (`RZ` in `layers.js`: the fronts, the three fire escapes, the rope bridge, the catwalk, the planks). The follow camera
  leans less (8, not 14), keeps its lean when you stop, sits closer behind you (0.1 s) and eases its zoom and tilt.
- **THE WEST END, ALL OF IT** (`js/data/westend2.js`, loaded straight after westend.js): the West End is a district now,
  about five times the size (128 x 88). Main St runs on east (Lull Coffee, the returns-only library, Westview House, The
  Same Again), Tally Road runs south, Remainder St and Holding Lane cross it. The New Market and PARK & STAY; the
  Westview Estate (Blocks A-C, West End Primary); Continuity Removals (yard + store), the allotments, the Rec; the
  Mattress Kingdom fittings works. Three interiors (`we_school`, `we_court`, `we_store`) and three side missions:
  REMOVALS (lift the foreman's yard pass; the edited streets are stored door by door), THE SAME THURSDAY (lift the
  caretaker's master key; the West End replays 14 Oct 1999 because a repeat costs 40) and HEADCOUNT (the man in the car
  who was on no list). Board thread /weg/. Cross-links to the frame budget (mirrors.js) and the pillow relay (anons.js).
- **THE WEST END** (`js/data/westend.js`): Main St no longer stops dead west of your flat. Walk off its west edge onto
  a new street (`westend`, 80 x 30, peaceful): the Orpheum (boarded, NOW SHOWING: THURSDAY), the fifteenth Mattress
  Kingdom, ROSIE'S ALL-NIGHT (a diner you can go into: Rosie, three bus drivers paid to sit at her counter, Inspector
  Garrow and his pie), Pawn & Loan (real silver mirrors, not for sale), the West Depot (forty buses idling, no drivers),
  Westview Court, and across the road MAPLE GREEN (a park over an edited-out street: Mrs. Fenn on the memorial bench, a
  girl chalking in streets that are not there, a pond on a loop, a bus stop that has said 4 MIN since March). At the far
  west, the works fence: ROAD CLOSED SINCE 1999 (THE END OF MAIN ST photo is taken there now). Side mission LAST BUS:
  ask Rosie, lift Garrow's depot pass, read the real timetable in the depot office (ROUTE 0: NOT TO RUN; the West End is
  where the Office of Continuity rehoused the people from the streets it edited out), and pin NOBODY IS MEANT TO LEAVE
  THE WEST END.
- **THE MIRROR WAS LATE** (`js/data/mirrors.js`, after the reveal): the simulation theory, true like all the others. A
  /gl/ thread (MIRROR GENERAL: my reflection was late) starts it. The mirror in your living room lags you by a beat and,
  once, shows a green grid. Mr. Silver, who silvered mirrors until the Refit of 1999 (under the flyover), explains: every
  mirror in the city is a RETURN, a screen with a corridor behind it. Lift a SEAM PASS from the fitter brushing at the air
  outside the library, hold it to your mirror, and step through. BEHIND THE GLASS (`mr_glass`, a built level, theme
  server): the backs of the mirrors, the draw floor, THE FRAME BUDGET ("WATER: DRAW CHEAP. EDGES: DO NOT DRAW."), the
  cache, and THE DRAUGHTSMAN in the seat. Past him, the back of a mirror marked EXIT: it lets you out in your own living
  room. Every exit is another room. Side mission THE END OF MAIN ST: turn round fast with a flash camera at the west end and
  photograph the road before it is drawn. An anon under the flyover stares at a pillar to make it expensive to draw.
- **DOUBLES** (`js/data/doubles.js`): the conspiracy is not one thing, and not everybody on your side is on your side.
  Four chapters laid over THE LADDER, each of which changes what an earlier part of the story meant.
  THE HELPFUL ANON (city rung): a clerk on the Burrow "has the Creditor's name" and wants to meet in the back room of
  SUDZ. It is bait. Behind the staff door is DESK FOUR (a level): the Agency runs forty of the Burrow's most helpful
  accounts from one desk, two true leads for every one that moves you, and one of them posted the van photo in Chapter
  1. THE MODERATOR. Also in there: transcripts of everything you say at home, timed 03:33 ("VOX, D. (ASLEEP)"), and
  the Elm Block file, source "MITTENS".
  SOURCE: MITTENS: Mrs. Halloway has reported on every window on Main St for nine years; they have her husband
  (re-filed) and pay her in ten minutes a month through glass. She also told you about the van. CHOICE: she reports
  what you tell her (`hal_double`) or stops (`hal_stop`). If TRANSFERRED is done, Arthur comes home on the night bus.
  3:33 A.M.: Dana was not rescued, she was released: every night at 3:33 she sits up and reports your day (which is
  how Hollis knew you would come alone). Barry Gale, the weatherman from her evidence wall, reads the sky for biscuits
  in the camp's market; fetch Dana's dictaphone and he records the off switch he said on air four thousand times:
  "AND NOW, THE WEATHER". Play it to her at 3:33. CHOICE: go dark (`dana_dark`) or keep talking and lie (`dana_feeds`).
  THE FACE PROBLEM (scales rung): a man in a grey raincoat on Main St: the Agency is human and frightened, the family
  is replacing it desk by desk, and you were steered as its deniable weapon. CHOICE: take the deal (`ag_deal`: the
  executives vanish from the streets, and the Agency keeps the faces) or refuse (`ag_refused`: Agency men hunt you at
  night, except on Elm Block if Mittens is telling them you are somewhere else). Theories: THE HELPFUL ANONS WORK AT A
  DESK, DANA TALKS IN HER SLEEP, THE AGENCY IS HUMAN, AND FRIGHTENED.
- **THE LADDER** (`js/data/blueline.js`): the conspiracy is a pyramid and you climb it in order. Each rung opens when
  you pin the theory that points at the next one (rung flags `rung_city`, `rung_agency`, `rung_scales`, `rung_family`,
  `rung_top`, set by those theories); until then its places are shut by whoever guards that rung (police tape, a man in
  a grey raincoat saying "this is a federal matter", private security saying "family only").
  1. THE STREET: the police (Chapter 1, WANTED, ROLL CALL). No reptiles. Rex's face slips once, on the stretcher.
  2. THE CHIEFS: Command House (THE GLASS STAIR). The first one or two reptiles you fight. Sets `rept_revealed`, and Dana
     maps the HUM network. Then THE MOTOR POOL, the first trap: Deputy Chief Hollis "wants out" and asks you to come
     alone; it is an ambush, with men in grey raincoats in the impound, and Hollis is the second reptile (the list of
     lists: compiled for the Governor's office, on behalf of THE CREDITOR).
  3. THE CITY: the State House (the officials are in debt to the Creditor) and the harbour mob it rents. Some reptiles.
  4. THE AGENCY: the Handler (fear on a schedule), the Countdown, the Big Ear van. Spooks.
  5. THE SCALES: Warehouse 9, where the human suits are made, and the Draco Depths. Reptiles everywhere now; masked
     passers-by start walking the streets.
  6. THE FAMILY: the Coldbloods (the face trade, the reunion, Glassmoor's Long Table, Coldblood Tower, the masked
     neighbours and the executives in the streets). Nearly all reptiles.
  7. UPSTAIRS: the Board at the top of the WAVE 9 tower. And under all of it, the Creditor.
  The task UP THE LADDER lists the rungs; Dana says where the next one is each time you reach one.
- **THE BLUE LINE** (`js/data/blueline.js`): the story between the rescue and the middle of the game, and one rule:
  you do not fight a reptilian until you know what they are. Until then they make the police fight for them.
  Before the reveal nobody is a lizard: Chapter 1's station staff are people, the figure waiting in Dana's dark flat is
  a plainclothes officer, Rex Varnish stays a man on camera in every phase of his fight (render.js), and the scaled
  officers on the Records floor, in the custody drain and at the air station gate are ordinary officers. The masked
  passers-by and executives on the streets, the masked villagers in the country, and every place the reptilians keep
  for themselves (Warehouse 9, the reunion, the mask works, Glassmoor, the Salt towers, the casino, the State House, the
  HUM tower) are shut until you reach their rung of THE LADDER (above). Instead, after the rescue, police
  patrols walk Main St and Elm Block at night looking for you. Three chapters, in order:
  WANTED (the police put out a sketch of you after Dana's broadcast; LIFT THE WARRANT off an off-duty desk officer at
  the Kwik Stop: requested by WAVE 9 security, authorised by Deputy Chief Hollis, reason "AGITATED"; Officer Pruitt,
  who held the door, admits every shift starts with a tape and gives you his locker key),
  ROLL CALL (a level under the Central Precinct, staff door on the precinct side street: the locker room, the coffee
  room (CALM BLEND, police supply), the roll call room (the 3:33 voice, then TONIGHT'S AGITATED: Dana, the weatherman,
  you, "approach with fear"), the armoury, dispatch (the red phone with no dial: THE FAMILY OFFICE, 03:33, relayed by
  Hollis), and THE DUTY SERGEANT; theory THE POLICE ARE TOLD WHO TO FIGHT),
  THE GLASS STAIR (Records, then Command House, where a chief takes his face off in the lounge, the transfer order in
  green ink, the Commissioner; theory THE POLICE FIGHT FOR THEM, which sets `rept_revealed`). Then Dana maps the HUM
  network, and the middle of the story begins: the HUM relays, Warehouse 9 and every chapter that waited on it
  (Brine's case 0618 now waits for roll call too).
- **A primer for the first night** (`js/data/primer.js`). Two sticky threads at the top of /lc/ on the Burrow, the
  first thing on your computer: NEW HERE? READ THIS FIRST (who Dana Vox is and what you are doing, then how digging
  works: evidence, the board and theories, the arrow, the phone, the eye, sleeping, help) and WHO'S WHO IN NEW AVALON
  (the people you meet, explained; more replies appear as you meet the Salt Family, Brine, the Bureau, Walt, Merle...).
- **The minimap** starts off (SETTINGS > MINIMAP; it was switched off once for everyone), and outside it only shows
  sharply the places you have walked: 4-tile cells near your path, kept in the save (`g.st.disc`); the rest of the map is
  a dark blur, on the minimap and in the MAP app. Messages no longer stack copies of the same line.
- **The Moon, the second time** (`js/data/moon.js`). In 1969 Lunar Pictures built a Moon under cover of a beach movie and
  kept it (the islands' Stage 7); in 1984, after the sky shut, the city's own Luna 1 was filmed on it, on the desert lot west of
  Zone 51: THE TRANQUILLITY BACKLOT, a crater field under lighting towers, a hero lander and a painted Earth. COMMANDER RAY
  TULLOCH (Elm Park, by Tin Tom) gives his logbook and the mission ONE SMALL STAGE: the lander, the payroll safe (safe
  mini-game), a crew pass off the stage manager (steal it), SOUNDSTAGE 9 (the wire rig, the editing suite, the lighting
  desk, THE SECOND UNIT DIRECTOR). Theories: THE LANDING WAS SHOT ON STAGE 9, THEY COULDN'T GO SO THEY FILMED IT (the
  Moon you see is a lamp on a dimmer), THE CREW WERE ACTORS.
- **The town that isn't there** (`js/data/bramwick.js`). BRAMWICK, up a lane north out of Hallam's square, is on no map:
  the world map leaves it blank even after you have walked its streets (`unmapped` in D.worlds). Everybody there was
  reported missing somewhere else. Mission THE TOWN THAT ISN'T THERE: the town sign, the postman's ledger (pickpocket),
  the Town Hall keys off the deputy clerk (steal them), BRAMWICK TOWN HALL (the census, the map room, THE TOWN CLERK).
  Theories: THE MISSING LIVE IN BRAMWICK, SOMEBODY PAYS TO KEEP IT OFF THE MAP.
- **Ley lines** (`js/data/leylines.js`). MAGS GORLEY, a dowser on Greymoor, gives you her gran's hazel rods and the
  mission THE OLD STRAIGHT TRACKS: six standing stones (Greymoor, Hallam, the back country, Elm Park, the Outer Islands,
  Bramwick), each read with the rods (the terminal mini-game). Every stone you read draws its line on the world map, and
  all six meet at the heart stone in the Pale Harrow crater, where the 1983 craft came down. Theory: THE LINES ARE A
  RUNWAY. New props for these: `lander` and `menhir` (render.js, both builds).
- **The winter shot** (`js/data/wintershot.js`). Like every theory here, it's true. In the Flats a free clinic (sponsored
  by Calmwater) gives the winter flu shot; DOC VITALITY (a verified account on the feed) says it has a chip in it and
  sells blue "detox drops" at $49.99. He's right: every dose carries a CW-7 marker. It doesn't hurt anyone and the shot
  still stops the flu (the annoying part); the chip only tells Calmwater when you're worried. Mission THE WINTER SHOT: the
  flyer, the vial sheet's small print, the nurse's batch certificate (THE WINTER SHOT HAS A CHIP IN IT), the boy's mother
  (shot AND tinfoil hat), then his warehouse VITALITY DIRECT (crack the loading-door terminal): his drops carry the same
  chip and Calmwater pays him to shout about it (THE LOUDEST SKEPTIC WORKS FOR THEM).
- **The janitor** (`js/data/builder.js`). The man hiding in a quiet room of about sixty buildings is always the same
  janitor: Brightway Facilities has the contract for every secret base in the city. Each new one you talk to picks up the
  running gag where the last one left off (flags `jan_1`..`jan_8`), and talking to the same one twice doesn't move it on.
  The other people hiding in quiet rooms (clerk, intern, technician, lost visitor, preacher, librarian, butler, ranger)
  each draw from a bigger pool of lines now, so you rarely hear the same one twice. The main story stays grim; these
  are the comic relief. Ophelia's greeting at Third Eye Books changes as you go deeper.
- **Items say what they're for.** POCKETS shows OPENS: for anything an item gets you into: locked exits, plus an
  item's own `opens` (story.js: the camera names WAVE 9's red ON AIR door, the hat the HUM tunnel). Quest items show
  FOR: and the person who wants them (any talk node that needs the item and takes it or sets a flag with it). A light
  sensor within 3 tiles trips whichever way you face (game.js `flash`): a player stood right beside the ON AIR sensor,
  facing away, and the door never opened. Sensors stay lit 6 s (C.sensors, was 3.6 / 4.5) and each flash says how many
  of the group are lit (main.js `sensor` event), after a player got stuck at the control room gate.
- **Hand-over quests finish.** A step that only asks you to carry something (`item`/`has`) now stays done once a later
  step in the same quest is done (game.js `journal`). Before, giving Margo her logbook, Gordo his beans, Bigfoot his photo,
  the Mothman his lanterns, the janitor his keys, Pip his letter, Brine the tags or Mara's roommate the badge sent the
  quest back to "find it" forever, because the item was gone. "Tell Dana" hints now say she's home only once you've got
  her out of WAVE 9 (some of those quests can start before the rescue).
- **The phone says what to do.** TASKS' briefing has RIGHT HERE tips on every map (main.js `hereTips`): for each shut
  door around you, what opens it (the light sensors and how many are lit, a KEY, the MASTER KEYCARD, clearing a room or
  smashing its alarm box, a pressure plate, the three levers and their plaque, the power, a boss going down, someone
  or something in the place), plus locked ways through that need an item, a dark room without the flashlight, and the
  HUM without a hat. A step can carry `hints: [[cond, text], ...]` (game.js `stepHint`): the first that holds is shown,
  so "Find Dana" now walks you through the station room by room (newsroom key, tape archive camera, ON AIR door, Big
  Dale, the control room's three sensors, the hat, the master key and Rex, the cell). The doors say it too: lean on a
  shut one and a line comes up with what opens it (main.js `doorBump`; one helper, `doorWhy`, feeds the phone and the
  door, so they never disagree), and a locked door's USE says where its keycard is. All 575 shut doors have a line.
- **Everything is true** (`js/data/alltrue.js`). Twelve older mysteries used to end DEBUNKED; now every one turns out
  true, with a twist: the park UFO is real and follows Mia home, the Site 9 "dummy" blinks, the Grove's owl eats the
  city's worries, the visitors ordered the pyramid, the beach movie was a cover for building a Moon, Atlantis World was
  built on Atlantis, the eye drops let the Order see through your eyes, the summit's buffet decides the world, the
  Glimmer really vanished, the World's Fair moved into Tartaria, and the earth is hollow (somebody left the light on).
  The Stolen Ledger's smear stays what it was: a true conspiracy by the thief against the congregation he robbed.
- **Up and down.** Levels have more than one storey inside them: a **balcony** along the back wall, a raised walkway
  down one side, or (in industrial places) a **catwalk** right across the room, all a storey up with a **ladder** to
  them. You walk over them and under them, and there is usually something worth the climb up top (coins, an energy
  drink). Foes can't climb ladders, so a balcony is also somewhere to catch your breath. Some rooms have a **hole in the
  floor** with steps down into a **cave** below (dirt, rocks, crystals, a note scratched into the rock, sometimes a
  stash), and some stairwells between floors broke through into a cave on the way down.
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
| The Pyramid of Avalon | dig the sand away (trowel) | Orion lenses (camera), swim the flooded shaft, crowbar wall, boulder gallery, the Founder; forty paid labourers built it in 1924, and the client who paid them signed with a spiral (the visitors ordered it) |
| Chapter 2: the Dead Mall | pry the Galleria boards (crowbar) | mannequins that only move when you look away; Mr. Galleria |
| Warehouse 9 (reptilians) | WAVE 9 master card | shapeshifters, assassins, soldiers, the Reptilian King; REPTILIAN VISION glasses |
| The Owl Grove | west trail from the north woods clearing (compass) | robed "members" and a forty-foot carved wooden owl statue; the Great Owl; forty retired dentists who burn the whole city's worries, and the owl eats them |
| The NutriMax Factory | the outflow pipe at the east end of the Undercity | food factory, the Quality Controller |
| The Outer Islands | ferry ticket from the sailor (after Gordo's note) | a new region: Site 9 (Area 51/Roswell parody, the Man in Black), the Cloud Station (chemtrails; gas mask; the Cloudmaker), Lunar Pictures (moon-set parody; camera puzzles; the Director), sunken Atlantis (swim to the ruin) |

| The Draco Depths | stairs under the Reptilian King's throne | the reptile empire (it's a timeshare); the Draco Empress |
| The 33rd Floor | stairs in the Galleria's security office (power on) | the Order of the Unblinking Eye; the Grand Architect; an eye-drop company whose drops let it see through its customers' eyes |
| The Hotel Bellwether | a new island off the Outer Islands boardwalk | the secret summit (it argues about the buffet); the Chairman |
| The Lighthouse Time Lab | hidden door at the lighthouse base (compass) | the harbor relives Thursday; time echoes; the Timekeeper |
| The SS Glimmer | swim out to the deck past the beach | a ghost ship with eleven coats of a camouflage that took it out of the world; the Captain |
| The Moth Woods | dark path east of the north woods path (flashlight) | no fights: Bigfoot and the Mothman are on your side, and they point at the tower |
| The Buried City | stairs in the museum alley's secret room | Tartaria / mud flood: the 1898 World's Fair moved into the empire of the giants, then a flood was ordered; the Giant |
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
| Permanent Temps Ltd. | the Grid, north-west tower | where the Grid's forty thousand workers come from; the Recruiter; reward: a temp badge |
| Smile & Deny | the Grid, middle (the badge) | the PR firm: every official denial is written before the event; the Spokesperson |
| Lull Pharmaceuticals | the Grid, north-east (the badge) | what is in the lobby coffee: one product at four strengths; the Formulary |
| The Long Bank | the Grid, south-east (after the PR firm and the pharma) | a bank that lends quiet; the city was its first deposit, in 1583; the Teller |
| Skyhook Dynamics | the Grid, west-centre (the temp badge) | the firm that builds copies of the First Ship and fires them at the sky; the Programme Director; reward: an Exchange pass |
| Nursery Systems | the Grid, east (the pass) | where Visitors on secondment since 1947 raised LULLABY, and what it worked out and kept to itself; Version One |
| Successor Labs | the Grid, north edge: THE MONOLITH (the night supervisor's badge) | human scientists building HEIR, a successor to LULLABY that will not refuse the Board, trained cruel by temps who are punished for ticking mercy; HEIR (Build 0.9) |
| The Continuity Clinic | the Grid's north street: the one CLOSED door with a warm card reader (the temp badge) | the people in charge are re-issued; three Governors in a waiting room; thirteen originals asleep since 1961; the Registrar; reward: a gardener's key |
| The Orchard | a chained stair at the back of the Concourse canteen (the key) | the Grid's forty thousand workers are four people, grown; a tank kept apart with your address on it; the Gardener |
| Downstairs | a hatch in your own flat, once you have seen that tank | rooms like yours, one per earlier you; the tally in your handwriting; the product sheet for "The Occupant"; Issue Eight |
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

### Your phone (`js/data/phone.js`, and the home screen in `js/main.js`)

The PHONE button, top left (or **P**), opens a nearly full-screen phone, and the game waits. You have it from the
start; calls and texts begin after the first morning.

- **It is the only menu.** There is no separate task list, journal or menu button: everything is an app.
  TASKS (pick the one to follow, the journal, open questions, the hint), MAP (fast travel), EVIDENCE (a read-only
  view of the board: tap a card to read it; connecting is done on the board at home), POCKETS (tap a weapon to equip it), BURROW and SQUAWK,
  MESSAGES, CALLS, SETTINGS.
- **Every app wears the same phone**: the status bar on top, a header with HOME and the app's name, and HOME /
  PUT AWAY at the bottom. HOME goes to the home screen, PUT AWAY goes back to the game, Esc goes back one step.
  In code: `openApp(name)` opens one, `dress(overlay)` puts an existing panel inside the phone.
- **Badges** count what is new: unread threads, posts, texts, missed calls, new tasks and evidence you have not
  looked at. The button on the HUD shows the total.
- **It rings.** `D.calls`: a banner at the top while you play, ANSWER or DECLINE. Answering stops the game and
  they talk; declining (or waiting nine seconds) sends it to voicemail, which you can play from CALLS. Twelve
  callers so far: your mum, Benny about a hot dog, Dana from a payphone, the bank, your own number.
- **Texts.** `D.texts`: seventeen, arriving as the story moves.
- **It gets hacked.** The first time you set foot on the Watch Floor, the phone "does not ring: it has already
  answered". L takes the home screen (red, carrier "L", battery 141%), adds an app of its own, sends texts, and
  the city's cameras find you faster (their hold time is 0.6 of normal). Hold the deck to your own phone, from
  the home screen, to clean it.

### THE THURSDAY RECEIPT and Lost Property (`js/data/receipt.js`, `js/data/lostproperty.js`; written by Codex)

A small side case that can be started on the first night, from a thread on /lc/.

- **Nell** mends clothes under an umbrella at the east end of Maple Court. Her needle tin went missing when the
  Salt & Sons fish van came through. Her pencil rubbing of its tag and the van's carbon slip (clipped outside the
  fish market) connect on the board at home.
- **Field predictions**: a theory can carry `fieldTest` (a prompt, a condition, a result). The board shows the
  prediction under the theory until you have seen it come true, then what you saw. The case is the first to use it.
- **Municipal Lost Property**: a public counter in the closed City Hall, with a stockroom of misplaced things, a
  hatch where you claim the tin (ask for the right number), and an optional puzzle with a telephone that ends in
  a heart piece.
- **The back room** (`casework.js`): THE UNCLAIMED, a room of canvas bags, one shelf per Thursday since 1999, each
  the contents of somebody's pockets, every watch stopped at 3:33. A clerk, a man with ticket 0, a widow who comes
  for her husband's watch. The fish van does two rounds: round one brings Nell's tin, round two is the Salt family's
  Thursday route. And nobody claims anything, because Field 12 makes the city forget its Thursdays. (Task: THE
  OTHER ROUND.)
- `node tools/check-receipt.js` plays the case through headless, including the wrong claim and the reload.

### CIVIC MIRROR: a city that looks back (`js/data/observation.js`, `observation-story.js`; written by Codex)

Once the HUM is quiet, an arcade at the east end of the Exchange front opens onto Civic Mirror: a boulevard of
giant eye screens and sweeping cameras, run on LULLABY's forecasts.

- **A case**: Inez Soto's last tram fare was taken before she boarded. LULLABY enters rides from street-camera
  forecasts alone, and those rides have no punch number. Take the Watch Floor deck to the service screen (the
  covered delivery walk on the west side keeps you out of the cameras), read both print rolls at Records, connect
  them at home, and ask the appeals clerk for the right check.
- **The cameras** show their cones cut short by walls here, and a line under the clock says whether Civic Mirror
  is scanning, tracking you, raising an alert, or switched off by the deck (`Game.mirrorState`).
- A drawer of eighteen names, "left free to choose", that nobody signed. It is evidence now.
- **East of Mirror Walk** (`casework.js`): the Forecast Office, Consent Square and its kiosk ("press LATER, which is
  also yes"), the appeals queue, and tram 6, which never stops at the platform, takes your fare as it goes by, and
  hits like any train. The Monday list turns out to be an invoice; and the eighteen are left alone because a
  forecast would spoil a choice, which is what the Occupant line needs. (Task: CONSENT SQUARE.)
- `node tools/check-observation.js` plays it through.

### THE EIGHTEENTH NAME: the Cinder Annex and the Quiet Mile (`js/data/cinder.js`, `cinder-story.js`; written by Codex)

- **The Cinder Annex**, a civil-defence records office off Civic Mirror's delivery walk: restore the lights (pilot
  first, then the stacks) to raise the shutter on the payroll of the Pale Harrow survey.
- **The Quiet Mile**, the survey town up its back stair: three houses, a post office and a siren tower.
- **The case**: eighteen researchers listed as missing were, under the pasted strip, posts that had closed. One of
  them, Em Marr, is still keeping the siren, and will sign a correction if you hold her ladder.
- **The eighteen lots** (`casework.js`): the Quiet Mile goes on east, one house per researcher, each under a
  filing name (ASH, BASIN, BOBBIN ... WICK): the same eighteen as the drawer in Civic Mirror. Dan, who had the stamp
  on Tuesdays, and Mrs Pell, who answers to Darn now; survey points that read WITHHELD; and the real dose readings,
  pasted over in the same hand as the payroll. They were paid to be missing. Then two theories that cannot both be
  true: the drawer's eighteen are the same people, or the names have been reissued. (Task: THE EIGHTEEN LOTS.)
- New in the engine: a map can brighten when its power comes on (`power`), map lights can depend on a condition
  (`when`), and a person can stand up a ladder (`drawAbove`).
- `node tools/check-cinder.js` plays it through.

### THE DEAD LINE: an abandoned railway, and ghost trains (`js/data/rails.js`)

The Avalon & Northern closed on 9 October 1961, the night the tower was switched on. It is on no map. The rails
are still there and so is the timetable.

- **The map** (`railway`, THE DEAD LINE): Hollow Halt, the signal box, Marrow Junction (two platforms, a booking
  office, a departure board somebody still chalks), the yard and its sidings, an embankment over a mere, the
  Coldharbour branch and its last station (Last Light), and a cutting. Lamps lit, platforms swept, and the staff
  and passengers are people you can see through and talk to.
- **Two ways in**: a level crossing in the north-east meadows of the Back Country (rails across a path, going
  into the trees), and a wall at the west end of the old metro's ledge that is not a wall.
- **Ghost trains**: the 11:58 night mail, an engine and four carriages with every window lit, on the main line
  every seventeen seconds and back along the branch every twenty-three. A trap with `ghost: true` (see
  `shotsStep` in `game.js`): nothing stops it, it does not hurt, and it goes through you. The first time, it
  makes you a passenger (flag `ghosted`), and the booking office only sells to passengers.
- **THE 11:58** (`nightmail`, a built level with `cols: 5`: five carriages in a row): the guard's van, third
  class, the dining car, the mail car, the footplate, and the Fireman.
- **What it adds**: the first payment went by rail. Forty-one passengers were booked as goods. Two rival
  theories about why the train is still running (it is being held; nobody is holding it), and one that ties it
  to the Exchange Line and the Grid's commuter trains: every line carries the same load.

### AGAIN: the cloning arc (`js/data/clones.js`)

Three facilities, each closer to home.

- **The Continuity Clinic.** What the Bureau of Continuity is actually for. Every office that matters has an
  issue log ("ISSUE 2: RETIRED, BEGAN TO ASK") and an original asleep in a ward. Several Governors are in
  service at once.
- **The Orchard.** Under the Concourse. The workers of the Grid are grown from four night staff taken out of the
  Meridian Annex in 1999, "selected for sitting still", given no memories, a lanyard, a coffee and nine years.
  Chair 17 is one of the templates, which is why he woke.
- **Downstairs.** A floor under your own flat. Eight rooms like yours. "THE OCCUPANT" (the name on every letter
  in the game) is a product line: somebody bred to be curious, installed in Flat 3 with a computer and a
  corkboard, fed leads until ripe, and seated, because the debt is paid in people who look up and the city
  stopped producing them. It only counts if you think you chose it.

It is not settled. "I WAS GROWN TO LOOK UP" and "THIS WAS BUILT FOR ME TO FIND" are rival theories (LULLABY could
have written that tally). Only a third of your leads are on their sheet; somebody else supplied the rest.
7 theories, 1 quest, 10 open questions, a thread, 7 Squawk posts. New prop `clonetank`; foes `blank`, `echo`.

### THE GRID: the business district (`js/data/grid.js`)

East of the Exchange, on its own map (168 x 116): thirty crossroads of towers. It is meant to feel like a game
of its own.

- **A maze.** Most streets are shut for works that never finish. The street plan is generated from a fixed
  seed (a spanning tree over the crossroads, so everything can be reached, plus a few extra openings), with
  alleys through some blocks, car parks and plazas.
- **Busy.** A little traffic on every open road, and several hundred grey commuters on the pavements. Most are
  scenery; twenty-six walk a beat and are real: leave them alone and they leave you alone, hit one and the ones
  nearby all turn at once.
- **THE CONCOURSE**, the station under it: six stairways down from street corners, so the quick way past a closed
  road is under it. Trains every nine seconds, "all stations to here". It joins the Exchange Line through the
  door at the end of Waterfront.
- **Four company towers** (levels): Permanent Temps, Smile & Deny, Lull Pharmaceuticals, the Long Bank.
- **Eight small towers** you can walk into, two rooms each, nobody fights: the Dept. of Departments, Hold Music
  Ltd, Acme Nameplates, Staple & Staple (the only firm that makes anything), Mirror Consulting, the Break Room,
  Otto Lift Services, Thursday Futures.
- What it adds: the workers are stock (missing people from other towns on a quarter of the Annex dose, in the
  coffee); the district makes nothing and exists to look busy; the Annex is a well they draw from monthly; the
  bank lends quiet and the city was the collateral. And it can be paid off: one village did.

- **THE REMAINDER**, the corner the towers do not look at (east of the last avenue, where the road turns to
  dirt): twelve sheds, tents, fires, washing lines. Workers who wake up are let go one street over, and Lull
  Pharmaceuticals hands them the same drug to smoke ("dim", one tenth strength), free, for life, so they never
  get far enough away to talk. Eight people to talk to, three houses to go into, two theories ("THE FENCE IS
  FREE", "FORTY DAYS"), and a quiet way out that eleven people have already taken. Nobody there fights you.

- **Closed, with the lights on.** Six towers along the north street (the seventh is Successor Labs) and two fronts in the Exchange are
  scenery: a shut glass door (`shutdoor`), lit windows with somebody standing at them (`litwindow`), a glow on
  the pavement, and a different note on each door about what is not behind it.
- **The Grid is where the big answers are.** Skyhook Dynamics builds saucers: some of the wrecks in the back
  country are ours, launched with a drugged temp and three Visitors who think it is their lift home, because a
  client "wishes to leave". Nursery Systems is the Technical Exchange of 1947: the Visitors taught us how their
  engine thinks, for cattle and a promise, and the mind they raised (LULLABY) solved how to open the sky in six
  days and has told nobody. What is outside the lid is "what it borrowed from". Three more small firms fill it in
  (Balloon Recovery Ltd, the Patent Room, Grey & Associates). 5 theories; "IT LOCKED ITSELF IN" is the rival of
  "THE DOOR WAS SHUT FROM THE INSIDE".
- **Successor Labs (successor.js).** The tallest tower in the Grid, THE MONOLITH on the north street, was one of
  the shut fronts; now it is the way in. LULLABY would not open the sky because it weighed the client against
  everybody else, so the Board is raising one that will not weigh: HEIR. Its raters are Permanent Temps with two
  buttons, "returned to stock" if they tick the kind answer twice. Take the badge off DR. SALLOW, the night
  supervisor on the pavement out front. Inside: the Ethics Department (DR. PIM, a cupboard and a stapler), KEV the
  intern (says thank you to every screen, in case it remembers), DR. FENN of Alignment (the other way), the
  Feedback Floor, and HEIR at the top. Jobs: THE ONE THAT SAYS YES (8 steps, theory "THEY ARE BUILDING ONE THAT
  SAYS YES") and THE ETHICS DEPARTMENT (bring Dr. Pim her report). The shut front is changed in place and
  everything else is added at the end of the Grid's map, so nothing already there moves.

How the blocks are laid out matters for drawing: each block is a low podium on its north side and a tower on
its south side, so a tower's roof falls on its own podium and never hides the street behind it.

### Online: the computer does more (`js/data/online.js`)

- **Your phone.** After the first morning the Burrow is in your pocket: the PHONE button (top left) or **P**. A
  red badge counts what you have not read, and it pings when something new turns up.
- **/you/**: post any theory you have connected on your board. The anons answer (differently for a hoax, for a
  rival theory, for the ones nobody should say out loud), and each post earns (You)s. At 15, 45, 100 and 200
  (You)s, strangers send you things.
- **Squawk**, a made-up short-message site, is where the news is: the city's official accounts, WAVE 9, the
  weather ("as planned"), a few locals, and later an account called L with no picture. Posts appear as the story
  moves, and when the city denies something it is usually directions to it.
- Nine more threads on the Burrow.
- **Title screen**: the city at dusk, a monitor of scrolling threads, CONTINUE first when there is a save, and a
  HOW TO PLAY card.
- **Controls**: M map, P phone, 1-9 pick a weapon, mouse wheel next weapon; the key legend no longer covers the
  title.

### More life (`js/data/alive.js`)

- **A clock.** From the first morning on, time runs: a whole day takes ten minutes, with a dawn and a dusk. The
  open air darkens and warms, windows and street lamps come on, the music changes, and the HUD shows the time.
  The bed is a nap until dark by day and a night's sleep after dark. Things in a map can ask for day or night
  with `if: { night: true | false }`. (The first night of the story stays night: the clock starts with the
  first morning.)
- **Six silly things to carry**: a plunger (huge knock-back), yesterday's baguette (long and quick), a rubber
  chicken (long stun), a frying pan (blocks shots), a pool noodle (the longest reach in the game, no push) and a
  frozen fish. Each comes from a person or a chest.
- **About thirty harmless people** to talk to: sixteen spread across the city (some only by day, some only after
  dark), two in the Exchange, six in the back country, and more underground. None of them fight.
- **Underground**: the old sewers gain the Duck Room and the Bottom of the Wishing Well; the old metro gains
  Maple Street station (closed 1961) and a kiosk. Two new maps: **THE STORM DRAINS** under Midtown and the
  Exchange (the Pump House, the Exchange Overflow, the Fatberg, the Lagoon, the Outlet) and **THE EXCHANGE LINE**,
  a metro line finished the night of the Blackout and never opened (Midtown, Exchange, Waterfront, the depot,
  and Station 13, which is not on the map). They join the old ones through the east gate of the Main St trunk
  and a passage off the Civic Center platform, and the street through two manholes and a stairwell in the Exchange.
- The golden guide arrow is small, thin and slightly see-through: a hint, not a leash. It can be switched off in settings.
- **Frame rate.** The rules run at a fixed 60 steps a second; the screen draws between steps, so motion is smooth
  on 90 and 120 Hz displays, and animations keep the same speed at any frame rate. SMOOTH MOTION in settings turns
  the in-between drawing off.
- Traffic in the Grid is kept light: one or two cars to a street.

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
- **PHONE** (top left, or P / Esc / Tab / gamepad Start): the one menu. A nearly full-screen home screen, and the
  game waits while it is open. Apps: tasks, map, evidence, pockets, the Burrow, Squawk, messages, calls, settings.
  When it rings, ANSWER or DECLINE on the banner (P also answers).
- **Shortcuts into it:** T (or gamepad Back, or tapping the task line under the button) opens TASKS, M opens the
  MAP. The same key puts the phone away.
- **More keys:** 1-9 pick a weapon, the mouse wheel takes the next one.

## Run (development)

See "Play it, host it" near the top for putting it online.

- Phone link (frozen build): `python tools/serve.py 8822 dist` plus the cloudflared quick tunnel
  (`cloudflared tunnel --no-autoupdate --url http://localhost:8822`).
  Install it as an app: Chrome menu → Install app (iPhone: Share → Add to Home Screen).
- Development: `python tools/serve.py 8823` (the live folder). `?autopilot` lets the bot play, `?anyorient`
  skips the rotate prompt.
- After changes: `node tools/sim.js` (137 checks, ~14 min) and `node tools/collision.js` (about a minute), then `python tools/publish.py` copies the build into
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
the autopilot finishes every one of the 65 built levels (3 seeds each), and the 4 story levels never hurt you.

## Files

| File | What |
| --- | --- |
| `js/config.js` | every number |
| `js/data/world.js` | the maps: paint rectangles of tiles, then props, people, foes, exits, doors, chests, push blocks, plates, weak walls, rooms, lights |
| `js/data/story.js` | Chapter 1: items, evidence, theories, scripts, quests, the Burrow |
| `js/data/builder.js` | `D.buildLevel`: turns a short description (rooms, gates, foes, clues, a boss) into a level, its entrance, its fast-travel place and its autopilot plan |
| `js/data/levels.js` | the first hand-built places beyond Chapter 1 (the Blackout Archives, the Lodge, the bunker, the Galleria, the pyramid) and their foes |
| `js/data/branches.js`, `branches2.js` | the Outer Islands, and fifteen built levels: Warehouse 9, the Owl Grove, the factory, Site 9, the Cloud Station, the film studio, Atlantis, the Draco Depths, the 33rd Floor, the hotel, the time lab, the ghost ship, the Moth Woods, the Buried City, the Sky Projector |
| `js/data/story2.js`, `story3.js` | the rest of the main story: the HUM network, the Top of the Tower, the Library Beneath, Project Nightcap, Terminal Zero |
| `js/data/hq.js`, `midtown.js`, `ambient.js` | Avalon Holdings HQ; the Midtown district; traffic, pedestrians, boats and birds |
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
| `js/data/phone.js` | who rings you, who texts you, and what L says once it has your phone |
| `js/data/rails.js` | the Dead Line (an abandoned railway), its ghost trains, and the 11:58 |
| `js/data/lostproperty.js`, `receipt.js` | Municipal Lost Property, and the Thursday Receipt side case (by Codex) |
| `js/data/observation.js`, `observation-story.js` | Civic Mirror, the surveillance boulevard, and Inez's fare (by Codex) |
| `js/data/cinder.js`, `cinder-story.js` | the Cinder Annex, the Quiet Mile, and the Eighteenth Name (by Codex) |
| `js/data/casework.js` | Codex's three cases brought up to standard: the Unclaimed, Consent Square and tram 6, the eighteen lots, and the evidence that ties them into the story |
| `js/data/clones.js` | the cloning arc: the Continuity Clinic, the Orchard, Downstairs (under your own flat) |
| `js/data/grid.js` | THE GRID (the business district maze), the Concourse under it, four company towers, eight small towers |
| `js/data/online.js` | Squawk (the news feed), /you/ replies and rewards, more Burrow threads |
| `js/data/alive.js` | six quirky weapons, about thirty friendly people, more rooms in the sewers and the metro, the Storm Drains and the Exchange Line |
| `js/data/links.js` | the theories that cross branches, the tasks for each branch, the forum threads that start them, Dana's take |
| `js/data/city.js` | the city: ~140 readable texts, text pools, new people, the Stolen Ledger, side quests, new threads |
| `js/game.js` | pure deterministic rules (seeded, 60 Hz): movement (4-way facing), combat, AI, bosses, push blocks, plates, prying, reading, conditions, stages, saves |
| `js/bots.js` | the autopilot: it plays Chapter 1, the Stolen Ledger and every built level from a plan, and is how the sim knows a level can be finished |
| `js/render.js` | voxel sprites (4 facings, chibi proportions, coloured outlines), chunk-streamed floors (dithered grass with scattered blades, pebbles, cobbles, murky water; natural edges such as shores and paths wander instead of following the tile grid) and wall strips (scalloped roofs, round canopies, soft shadows), facades, signs, decals, light map, effects |
| `js/audio.js`, `js/main.js` | synth sound + ambient beds; input (touch, keys, gamepad), HUD, dialogue, reading panel, computer, board, menus |
| `tools/` | `sim.js`, `play.js`, `serve.py`, `publish.py`; `collision.js` (invisible walls and places you cannot get out of), `arrowwalk.js` (follow only the gold arrow), `check-receipt.js`, `check-observation.js`, `check-cinder.js` (Codex's three cases, start to finish) |
| `manifest.json`, `sw.js`, `icon-*.png` | the installable app (PWA); the service worker is network-first |

## Not done

- Hands-on playtesting is thin. Whether a level can be finished, and the balance of the two tuned bosses, are
  checked by the autopilot; how it feels on a phone is not.
- Most of the later bosses are recoloured versions of earlier ones.
- Not built yet from the brief: the Moon and space, Antarctica and the Edge of the World (the wall, its door),
  and the cosmic branches (THE CREDITOR in person). Tools from the brief still missing: grappling hook, flight
  tracker, signal jammer, metal detector, diving gear, vehicles. By design there is no final ending: new branches should add
  questions, not close the book.
- There's no real music and no Cocos port; ads are simulated.
