// ============================================================================
// THE RABBIT HOLE: the city as text. Everything you can read in New Avalon (signs,
// books, plaques, posters, screens, letters), the people you meet outside Chapter 1,
// the peaceful investigations (the Stolen Ledger, the overdue book, the museum's
// guardian), and how your own voice changes as you sink deeper.
//
// A read: { style, title, pages: [..], think: [calm, obsessed, paranoid], alt1/alt2: pages
//   when OBSESSED / PARANOID, do: effect the first time, stage-gated via `if` }
// Styles: sign · book · paper · letter · note · plaque · poster · screen · graffiti
// Kind reads: any prop of that kind can be read; the text is picked from a pool by its
// position (so every bookshelf has its own book), and newspapers change as the story moves.
// The synagogue mystery is about a theft and a smear campaign; the rumours are shown to
// be a manufactured campaign. No theory on the board ever links it to anything else.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA;
  Object.assign(D.items, {
    crowbar: { name: 'CROWBAR', desc: 'Pries open manholes, loose boards and cracked walls. Look for them everywhere.' },
    libcard: { name: 'LIBRARY CARD', desc: 'Opens the restricted section. Your photo on it looks like a suspect.' },
    overdue: { name: 'OVERDUE BOOK', desc: '"Secret Rooms of Old Avalon". Due back in 2011. The library would like a word.' },
    ledger: { name: 'THE 1791 LEDGER', desc: 'The founders\' ledger of the Avalon Hebrew Congregation. It belongs back with them.' },
    heartp: { name: 'PIECE OF HEART', desc: 'Four pieces make one more heart. They turn up in places nobody looks.' },
    guide: { name: 'REPTILE-SPOTTING GUIDE', desc: '"Field Guide to Reptilian Tells". Half nonsense. The other half is worse.', buy: 'Chapter 7 is the good one. Chapter 8 is just a recipe.' },
    foil2: { name: 'ARTISANAL FOIL', desc: 'Hand-crinkled, extra thick. "It holds an edge," says Ophelia. Tin Tom would know what that means.', buy: 'Artisanal foil. Nine dollars. Hand-crinkled under a full moon, apparently.' },
    paper: { name: 'ROLLED NEWSPAPER', weapon: true, desc: 'Today\'s Herald, rolled tight. Very fast, stuns. Damage 1, short reach.' },
    club: { name: 'GOLF CLUB', weapon: true, desc: 'A 7-iron. Slow, long reach, sends things flying.' },
    umbrella: { name: 'UMBRELLA', weapon: true, desc: 'Hold the attack button after a swing to block shots from the front.' },
    whip: { name: 'ANTENNA WHIP', weapon: true, desc: 'A TV antenna on a cable. Very long, very thin reach.' },
    foilsword: { name: 'TINFOIL SWORD', weapon: true, desc: 'Shiny side OUT. Damage 2. Swing at shots to send them back.' },
    trowel: { name: 'CEREMONIAL TROWEL', weapon: true, desc: 'The Lodge\'s lost trowel. Short, quick, and it digs up X marks.' },
    bronze: { name: 'BRONZE SWORD', weapon: true, desc: '"Replica", says the label. It is very sharp for a replica. Damage 2, wide arc.' },
    decoder: { name: 'DECODER RING', desc: 'Decodes nothing. Looks incredible.', buy: 'It came free in a cereal box in 1983. That will be three dollars.' },
  });
  D.economy2 = { guide: 15, decoder: 3, foil2: 9 };

  Object.assign(D.clues, {
    ledger_rumor: { kind: 'statement', title: 'THE "LOST ON PURPOSE" POSTS', text: 'Fifty brand-new accounts all say the congregation lost the ledger on purpose. Every account is two days old.', img: 'posts', safe: true },
    visitor_log: { kind: 'doc', title: 'THE VISITOR LOG', text: '"T. PELL — ANTIQUARIAN — APPRAISAL — 4:50 PM." Signed the day before the theft.', img: 'log', safe: true },
    cut_grate: { kind: 'statement', title: 'THE STOREROOM GRATE', text: 'The bolts under the synagogue storeroom were cut from below. Someone came up from the tunnels.', img: 'grate', safe: true },
    pell_fine: { kind: 'doc', title: 'OLD ARTICLE: PELL ANTIQUITIES', text: '"1994: Local dealer T. Pell fined for selling forged maps of Old Avalon."', img: 'news', safe: true },
    sock_dashboard: { kind: 'file', title: "PELL'S LAPTOP", text: 'Fifty accounts. One password. A schedule: "post every 20 min. keep them looking at the congregation, not at me."', img: 'laptop', safe: true },
    tunnel_map: { kind: 'coords', title: 'BOOTLEGGER TUNNEL MAP', text: 'A 1924 map: the tunnels connect the bakery cellar, the synagogue storeroom and half the cellars in Old Town.', img: 'map', safe: true },
  });
  Object.assign(D.hyps, {
    h_pell: { a: 'visitor_log', b: 'pell_fine', title: 'PELL CASED THE ARCHIVE', text: 'A dealer fined for forging old maps "appraised" the archive the day before it was robbed.', do: { set: 'know_pell', obs: 2 } },
    h_tunnel: { a: 'cut_grate', b: 'tunnel_map', title: 'THE THIEF CAME UP FROM BELOW', text: 'The bootlegger tunnels run from the bakery cellar to the storeroom grate. That is how the ledger left.', do: { set: 'know_tunnel', obs: 2 } },
    h_smear: { a: 'ledger_rumor', b: 'sock_dashboard', debunk: true, title: 'DEBUNKED: THE RUMORS WERE A SMEAR', text: 'One man, fifty accounts. The rumors were a campaign to point everyone at the victims instead of the thief.', do: { set: 'smear_exposed', obs: -12 } },
  });

  // ------------------------------------------------------------------ what your eyes land on
  D.reads = {
    // --- your apartment (it changes as you change)
    home_window: { style: 'note', title: 'YOUR WINDOW', pages: ['Elm Block at night. A white van idles across the street. A man in a suit pretends to read a newspaper. At 2 a.m.'], think: ['Probably nothing.', 'Probably nothing. Probably.', 'NOTHING IS PROBABLY NOTHING.'] },
    home_window_foil: { style: 'note', title: 'YOUR WINDOW (FOILED)', pages: ['You covered the window in aluminum foil. Shiny side in.', 'Light leaks through a tear in the shape of an eye. You did not make that tear.'], think: ['', 'It\'s a tear. Foil tears.', 'Who made the tear?'] },
    home_calendar: { style: 'paper', title: 'CALENDAR', pages: ['November. Every day says "CALL MOM". Every day is crossed out.', 'Tuesday also says "LAUNDRY". Tuesday was three weeks ago.'] },
    home_poster: { style: 'poster', title: 'POSTER', pages: ['A flying saucer over a cornfield. The caption: "THE TRUTH IS... SOMEWHERE? PROBABLY?"', 'You bought it at a garage sale. The seller said it "found him".'] },
    home_papers: { style: 'paper', title: 'PRINTOUTS', pages: ['Forum threads, printed and highlighted. Three colors of highlighter. The pink one means "important". Everything is pink.'] },
    home_papers2: { style: 'paper', title: 'MORE PRINTOUTS', pages: ['Maps of Elm Block with the WAVE 9 tower circled. Timetables of the white van. A drawing of Rex Varnish with arrows pointing at his eyelids.', 'Underneath: an unopened letter from Mom.'], think: ['', 'You should open it. Later.', 'What if it isn\'t from Mom?'] },
    home_wallnotes: { style: 'note', title: 'NOTES ON THE WALL', pages: ['Sticky notes, in your handwriting:', '"3:33 = ?"   "WHO OWNS THE VANS?"   "BENNY BLINKS NORMAL. TOO NORMAL."   "BUY MILK"', 'The milk one is from a different, happier week.'] },
    home_scrawl: { style: 'graffiti', title: 'ABOVE THE BED', pages: ['Written on the wall in marker, in your handwriting: "THEY BLINK SIDEWAYS. DON\'T LET THEM SEE YOU NOTICE."', 'You don\'t remember writing it. The marker is still uncapped.'] },
    // --- Elm Block
    poster_cat: { style: 'poster', title: 'LOST CAT', pages: ['LOST CAT. Answers to "Mr. Pickles". Last seen staring at the WAVE 9 tower for six hours.', 'If found, do not make eye contact. He is processing.'] },
    elm_rules: { style: 'notice', title: 'ELM ARMS — HOUSE RULES', pages: ['1. No pets over 30 lbs.  2. No loud music after 10.  3. No red string in the hallways (YOU KNOW WHO YOU ARE, 4B).'] },
    sudz_notice: { style: 'paper', title: 'SUDZ 24H', pages: ['NOTICE: Machine #3 is not haunted. It is broken. Please stop leaving it offerings.'] },
    kwik_poster: { style: 'poster', title: 'KWIK STOP', pages: ['HOT DOGS! Rolling since 1998. (The hot dogs, not the store.)'] },
    maple_notice: { style: 'notice', title: 'MAPLE COURT', pages: ['RESIDENTS: The white van is NOT the cable company. We asked. The cable company asked too.'] },
    wave9_notice: { style: 'notice', title: 'WAVE 9 — NOTICE', pages: ['NO LOITERING. NO FILMING. NO ASKING ABOUT 3:33.', 'Signed: The Management (Est. 1986, never aged)'] },
    sign_main: { style: 'sign', title: 'STREET SIGN', pages: ['MAIN ST. — ELM BLOCK. Downtown → east. Old Town → across the canal.', 'Someone has scratched underneath: "THE REST OF THE MAP IS A RUMOR".'] },
    sign_park: { style: 'sign', title: 'ELM PARK', pages: ['ELM PARK. Open dawn to dusk. Please do not feed the pigeons. They are on the clock.'] },
    sign_pond: { style: 'sign', title: 'THE POND', pages: ['POND DEPTH: 3 FT.', 'Underneath, in a different hand: "ALLEGEDLY".'], think: ['It\'s a pond.', 'You can\'t see the bottom.', 'You can\'t see the bottom because there isn\'t one.'] },
    plaque_canal: { style: 'plaque', title: 'THE AVALON CANAL', pages: ['Dug in 1802 to carry grain. Now carries shopping carts, ducks, and one (1) piano nobody can explain.'] },
    // --- Downtown
    lib_banner: { style: 'poster', title: 'LIBRARY BANNER', pages: ['READ BANNED BOOKS! (List available at the desk. The list is also banned.)'] },
    lib_hours: { style: 'notice', title: 'LIBRARY HOURS', pages: ['OPEN 24 HOURS during the "Night Readers" pilot program. Funded by an anonymous donor. Please stop asking who.'] },
    mus_banner: { style: 'poster', title: 'MUSEUM BANNER', pages: ['NOW SHOWING: THINGS THAT HAPPENED. Coming soon: THINGS THAT DID NOT, BUT COULD HAVE.'] },
    mus_hours: { style: 'notice', title: 'MUSEUM HOURS', pages: ['Open late for the Night at the Museum program. Exhibits are not expected to move. If they do, please report it to the curator, calmly.'] },
    hall_notice: { style: 'notice', title: 'CITY HALL', pages: ['CLOSED FOR RENOVATIONS since the Great Blackout of 1999.', 'Renovations: 0% complete. Budget: 100% spent.'] },
    hall_plaque: { style: 'plaque', title: 'CITY HALL', pages: ['NEW AVALON CITY HALL. Built 1890. Rebuilt 1923. Rebuilt again 1999, but from the inside, and quietly.'] },
    books_window: { style: 'poster', title: 'THIRD EYE BOOKS', pages: ['THIRD EYE BOOKS — new, used and "forbidden". Today\'s special: buy one truth, get one free (the second truth contradicts the first).'] },
    house_flyer: { style: 'poster', title: 'FLYER', pages: ['NEIGHBORHOOD WATCH MEETING. Topic: Who is watching the neighborhood watch? (We are.)'] },
    house_note: { style: 'note', title: 'NOTE ON A DOOR', pages: ['"Packages: leave by the door. Drones: please land in the yard. Men in suits: we are not home."'] },
    sign_downtown: { style: 'sign', title: 'WELCOME', pages: ['DOWNTOWN NEW AVALON. Library · Museum · City Hall (closed) · The Plaza.'] },
    statue_founder: { style: 'plaque', title: 'THE FOUNDER', pages: ['A bronze statue of Elias Avalon, founder of the city, pointing at the horizon.', 'He is pointing at the WAVE 9 tower. The tower was built 150 years after the statue.'], think: ['Coincidence.', 'Coincidence?', 'He KNEW.'] },
    plaque_founder: { style: 'plaque', title: 'PLAQUE', pages: ['ELIAS AVALON (1749-1821). Surveyor, mayor, enthusiast of "very straight lines". The city was laid out to his exact plan.', 'The plan has never been found. The city has.'] },
    blackout_memorial: { style: 'plaque', title: 'THE GREAT BLACKOUT', pages: ['OCTOBER 9, 1999. For nine hours and nine minutes, every light in New Avalon went out at once. Every clock stopped at 3:33.', 'Nobody was hurt. Everybody remembers. Nobody agrees on why.', 'Underneath, a newer sticker: "ASK CITY HALL WHERE THE TAPES WENT."'], do: { set: 'know_blackout' } },
    newsstand: { style: 'paper', title: 'NEWSSTAND', pages: ['The AVALON HERALD. Front page: "LOCAL MAN STILL BELIEVES THINGS". Page 2: crossword (every answer is "PIGEON").'] },
    billboard: { style: 'poster', title: 'BILLBOARD', pages: ['WAVE 9 NEWS with REX VARNISH: "TRUST THE FACE YOU KNOW."', 'Someone has painted sideways eyelids on the face you know.'] },
    pigeons: { style: 'note', title: 'PIGEONS', pages: ['Eleven pigeons. They all turn their heads toward you at the same moment.'], think: ['Birds do that.', 'Birds do that. Right?', 'Eleven. Why eleven. Why not twelve. Where is the twelfth.'] },
    lemonade: { style: 'sign', title: 'LEMONADE STAND', pages: ['LEMONADE $1. THE TRUTH $5.'] },
    // --- Old Town
    plaque_oldtown: { style: 'plaque', title: 'OLD TOWN', pages: ['OLD TOWN — the first streets of Avalon. The cobblestones were laid in 1791 by the twelve families who founded the town. Several of the original cellars still connect underground, from the bootlegger days.'] },
    sign_oldtown: { style: 'sign', title: 'OLD TOWN', pages: ['OLD TOWN. Cedar St. · The Lodge · Founders\' Garden. Harbor → south.'] },
    temple_plaque: { style: 'plaque', title: 'AVALON HEBREW CONGREGATION', pages: ['Founded 1791. One of the first buildings in Avalon. "All who come in peace are welcome here."'] },
    temple_notice: { style: 'notice', title: 'COMMUNITY NOTICE', pages: ['Our archive was broken into on Tuesday night. Our founders\' ledger from 1791 was taken.', 'If you saw anything, please speak to Dr. Kessler. And please, do not believe everything you read online about us. Thank you. — The Congregation'], do: { set: 'ledger_hook' } },
    bakery_window: { style: 'poster', title: 'BAKERY WINDOW', pages: ['HALVERSON BAKERY — FRESH BREAD AT 4 A.M., BECAUSE SOMEONE HAS TO. Honey cake on Fridays.'] },
    plaque_garden: { style: 'plaque', title: 'FOUNDERS\' GARDEN', pages: ['Planted by the twelve founding families of Avalon. Each tree for one family. One tree is a lamppost. Nobody remembers why.'] },
    lodge_plaque: { style: 'plaque', title: 'THE LODGE', pages: ['THE LODGE OF THE LEVEL & PLUMB. Est. 1790. Meetings: secret. Bake sale: Thursdays.'] },
    lodge_notice: { style: 'notice', title: 'LODGE NOTICE', pages: ['MEMBERS ONLY. Non-members: also members only.', 'Lost: one (1) ceremonial trowel. If found, return it. If you know what it\'s for, we need to talk.'] },
    pell_window: { style: 'note', title: 'PELL ANTIQUITIES', pages: ['A sign in the window: "BACK IN 5 MINUTES."', 'The sign is very dusty. The shop behind it is empty. Not closed. Empty.'] },
    pell_notice: { style: 'notice', title: 'PELL ANTIQUITIES', pages: ['APPRAISALS · RARE BOOKS · "HISTORICAL" MAPS. T. Pell, proprietor. Discretion guaranteed.'], think: ['', 'Discretion. Interesting word.', 'Why do you need discretion to sell a map?'] },
    // --- the woods
    sign_woods: { style: 'sign', title: 'AVALON WOODS', pages: ['AVALON WOODS. Stay on the path. The path is also watching.'] },
    cabin_notice: { style: 'notice', title: 'RANGER CABIN', pages: ['RANGER ON DUTY: at the Visitor Center. In an emergency: also the Visitor Center. If the emergency IS the Visitor Center: good luck.'] },
    mothman_board: { style: 'notice', title: 'SIGHTINGS BOARD', pages: ['RECENT SIGHTINGS (please be honest):', '- tall thing, red eyes, wings? (Tues)\n- owl (Wed)\n- tall owl (Thu)\n- the same tall owl, in a coat (Fri)'] },
    campfire_note: { style: 'note', title: 'NOTE BY THE FIRE', pages: ['"Night 3. The fire went out by itself at 3:33. The marshmallows were gone. I didn\'t eat them. I think. — K."'] },
    visitor_sign: { style: 'sign', title: 'VISITOR CENTER', pages: ['AVALON WOODS VISITOR CENTER.', 'NOT A SECRET GOVERNMENT FACILITY. PLEASE STOP ASKING.'] },
    bunker_hatch: { style: 'note', title: 'A STEEL HATCH', pages: ['A steel hatch in the ground. Stenciled: "NOT A BUNKER".', 'It is locked from the inside. You put your ear to it. Somewhere below, someone is typing.'], do: { set: 'know_bunker' } },
    bunker_sign: { style: 'sign', title: 'WARNING', pages: ['WARNING: NOTHING TO SEE HERE. TRESPASSERS WILL BE PROSECUTED, THEN DENIED.'] },
    totem: { style: 'note', title: 'CARVED POST', pages: ['A carved wooden post: a rabbit, a hole, and an arrow pointing down.', 'Carved under it: "YOU ARE HERE".'] },
    stones: { style: 'note', title: 'STANDING STONE', pages: ['A mossy stone, waist high. Carved into it: a straight line. Then another. Very straight lines.'] },
    stones2: { style: 'note', title: 'STANDING STONE', pages: ['Carved: "E.A. 1790". Elias Avalon was here. Or someone who liked his initials.'] },
    stones3: { style: 'note', title: 'STANDING STONE', pages: ['Carved: an arrow pointing at the city. And a smaller arrow pointing straight down.'], think: ['Old graffiti.', 'Down. Always down.', 'It\'s a map. It\'s all a map. Down.'] },
    // --- the harbor
    sign_harbor: { style: 'sign', title: 'THE HARBOR', pages: ['AVALON HARBOR. Ferry · Fish market · Lighthouse · The Edge (please do not go to the edge).'] },
    warehouse_notice: { style: 'notice', title: 'WAREHOUSE 9', pages: ['WAREHOUSE 9. CONTENTS: NOTHING. QUANTITY: A LOT.'] },
    ferry_notice: { style: 'notice', title: 'FERRY', pages: ['FERRY TO THE OUTER ISLANDS: SUSPENDED.', 'REASON: TIDES. (The tides say otherwise.)'], do: { set: 'know_islands' } },
    lighthouse: { style: 'plaque', title: 'THE LIGHTHOUSE', pages: ['AVALON LIGHT, 1801. Still working. Nobody works there. The light still turns.'] },
    fish_stall: { style: 'sign', title: 'FISH MARKET', pages: ['TODAY\'S CATCH: cod, mackerel, and something with too many eyes (half price).'] },
    beach_sign: { style: 'sign', title: 'BEACH', pages: ['NO SWIMMING. THE OCEAN IS CLOSED FOR MAINTENANCE.'] },
    bottle_letter: { style: 'letter', title: 'A MESSAGE IN A BOTTLE', pages: ['"To whoever finds this: the islands are real. The ferry is not \'suspended\'. They just stopped saying where it goes."', '"We are fine. The food is good. The sky has seams. — R."'], think: ['A prank.', 'A good prank.', 'The sky has seams.'] },
    pier_sign: { style: 'sign', title: 'PIER', pages: ['PIER. NO DIVING. NO FISHING AT 3:33 (THE FISH ARE BUSY).'] },
    // --- the library
    lib_quiet: { style: 'sign', title: 'QUIET', pages: ['QUIET PLEASE. The books are thinking.'] },
    lib_table1: { style: 'book', title: 'AN OPEN BOOK', pages: ['"THE TRUTH ABOUT THE MOON — Volume 7." The first six volumes have been confiscated.', 'Chapter 1: "Look up." Chapter 2: "No, the other way."'] },
    lib_table2: { style: 'book', title: 'AN OPEN BOOK', pages: ['"CRYPTOZOOLOGY FOR BEGINNERS". The bookmark is on page 4: "Bigfoot: probably a tall guy. Why is he always walking away?"'] },
    lib_catalog: { style: 'paper', title: 'CARD CATALOG', pages: ['Drawer "S": Secrets (see Secret), Secret (see Secrets), Secret Rooms of Old Avalon — CHECKED OUT 1997, NEVER RETURNED.'], think: ['Huh.', 'Who checked it out?', 'YOU checked it out. Why don\'t you remember?'] },
    lib_globe: { style: 'note', title: 'GLOBE', pages: ['A globe. On the bottom, a sticker: "NOT TO SCALE (OR SHAPE)".'] },
    lib_lostfound: { style: 'note', title: 'LOST & FOUND', pages: ['Lost & found: a glove, a tinfoil hat (shiny side out, amateur), a library card for "MR. NOBODY", and a single key labeled "DO NOT".'] },
    res_wall1: { style: 'book', title: 'RESTRICTED: A BOOK', pages: ['"HOW TO TELL IF YOUR LANDLORD IS A LIZARD" (2nd edition, revised after the first edition\'s author was evicted).'] },
    res_wall2: { style: 'book', title: 'RESTRICTED: A BOOK', pages: ['"THE BIRDS ARE BIRDS: A REBUTTAL". Every page is annotated in the margins: "ARE THEY THOUGH".'] },
    res_book3: { style: 'book', title: 'RESTRICTED: A BOOK', pages: ['"THE GREAT BLACKOUT: AN OFFICIAL HISTORY". 300 pages. All blank except page 333: "SEE TAPES".'], do: { set: 'know_blackout' } },
    res_cabinet: { style: 'paper', title: 'CONFIDENTIAL FILES', pages: ['"OVERDUE NOTICES, 1950-PRESENT". Most recent: "4B, ELM ARMS. 14 YEARS. HE KNOWS WHAT HE DID."'] },
    secret_journal: { style: 'book', title: "THE OLD LIBRARIAN'S JOURNAL", pages: ['"If you are reading this, you pulled the right book. The city is older than its plan. The plan is older than the city."', '"The tunnels under Old Town are not for bootleggers. The bootleggers just found them. Keep this crowbar. You will need to open more than doors."'], think: ['Weird old guy.', 'More than doors.', 'He knew you would come. He KNEW.'] },
    pullbook: { style: 'book', title: '"PULL ME"', pages: ['A book with no title on the spine. Just "PULL ME".', 'You pull it. CLICK. Somewhere back in the reading room, a bookshelf grinds aside.'] },
    // --- the museum
    mus_map: { style: 'plaque', title: 'MUSEUM MAP', pages: ['YOU ARE HERE. Galleries: The Founding of Avalon · Natural History · Lost Civilizations? (the question mark is official).'] },
    mus_portrait1: { style: 'plaque', title: 'PORTRAIT', pages: ['Elias Avalon, founder. Painted 1790. His eyes follow you around the room. The museum has tested this. They do.'] },
    mus_portrait2: { style: 'plaque', title: 'PORTRAIT', pages: ['The first town council, 1791. Twelve founders, one dog. The dog was the treasurer.'] },
    mus_hat: { style: 'plaque', title: "THE FOUNDER'S HAT", pages: ['The hat of Elias Avalon. Lined with an unknown silvery metal. Experts say: "warmth". Others say: "reception".'] },
    mus_map1791: { style: 'plaque', title: 'THE 1791 TOWN MAP', pages: ['The first map of Avalon. The streets of Old Town are drawn in black. Under them, in faded red ink, a second set of streets nobody ever built.', 'Or nobody ever built ON TOP.'] },
    mus_founding: { style: 'plaque', title: 'THE FOUNDING', pages: ['Avalon was founded in 1791 by twelve families: a watchmaker, a printer, a baker, a surveyor, and eight others who preferred not to be listed. Their founders\' ledgers are kept by the town\'s oldest institutions.'] },
    mus_galleryB: { style: 'poster', title: 'NATURAL HISTORY', pages: ['NATURAL HISTORY: where nature meets history and they agree to disagree.'] },
    mus_skeleton: { style: 'plaque', title: 'THE GIANT OF AVALON', pages: ['"The Giant of Avalon", discovered 1952 by local farmers. 14 feet tall.', 'Small print: plaster, made for the 1952 harvest parade. Kept because "the kids love him".'], think: ['A fake.', 'A fake. Officially.', 'Who decides what\'s official?'] },
    mus_barcode: { style: 'plaque', title: 'ANCIENT ARTIFACT', pages: ['This ancient artifact is believed to be 4,000 years old.', 'The barcode suggests otherwise.'] },
    mus_moonrock: { style: 'plaque', title: 'MOON ROCK', pages: ['A genuine moon rock, on loan. Please do not touch.', 'On closer inspection: it is a potato, painted grey. A note: "real one at the cleaners".'] },
    mus_mothman: { style: 'plaque', title: '"THE AVALON MOTHMAN"', pages: ['A seven-foot moth costume, worn by a local man in 1966 "for a bet". He won the bet. He never took the costume off. This is his second costume.'] },
    mus_fossil: { style: 'plaque', title: 'FOSSIL', pages: ['A trilobite, 500 million years old. The oldest thing in the museum. Second oldest: the curator.'] },
    mus_galleryC: { style: 'poster', title: 'LOST CIVILIZATIONS?', pages: ['LOST CIVILIZATIONS? (this gallery is partly closed for being "too real")'] },
    mus_mudline: { style: 'plaque', title: 'A LINE ON THE WALL', pages: ['A line of old dried mud runs along the wall at knee height, perfectly level, across the whole gallery.', 'A small label: "decorative".'], think: ['Decorative.', 'Decorative mud.', 'The whole city was buried once. To the knees. They just built on top.'] },
    mus_tartaria: { style: 'plaque', title: 'THE STAR-FORT EXHIBIT', pages: ['"Old maps show star-shaped forts in places where no forts were recorded." The exhibit is a model of a star fort.', 'Small print: "We made this. It is a model of a thing we also made up. Please enjoy responsibly."'] },
    mus_globe2: { style: 'plaque', title: 'A VERY OLD GLOBE', pages: ['A globe from 1790. The oceans are labeled. One island off Avalon\'s coast is labeled "DO NOT".'], do: { set: 'know_islands' } },
    mus_puzzle_hint: { style: 'plaque', title: 'THE GUARDIAN', pages: ['"THE GUARDIAN FACES THE SUN."', '(Please do not move the exhibits. — Management)'] },
    vault_window: { style: 'note', title: 'A BURIED WINDOW', pages: ['A real window, with real glass. On the other side: packed mud, pressed flat against the panes. This room used to be the ground floor.'] },
    vault_window2: { style: 'note', title: 'A BURIED WINDOW', pages: ['Behind this one, the mud has a handprint in it. Pressed from the outside.'], think: ['Old.', 'Old. Probably.', 'Fresh.'] },
    vault_case1: { style: 'plaque', title: 'A CASE', pages: ['Doorknobs. Hundreds of them, all at knee height, dug out of the mud under Old Town. Label: "WHAT".'] },
    vault_case2: { style: 'plaque', title: 'A CASE', pages: ['A newspaper from 1790 announcing the founding of Avalon. It is dated 1790. Avalon was founded in 1791. The newspaper is dated before the town that printed it.'] },
    vault_note: { style: 'letter', title: 'A NOTE', pages: ['"If you\'re reading this, you moved the statue. Please put it back. It took four of us. — M. Whitlock, Curator."', '"P.S. None of this is real. P.P.S. Please don\'t tell anyone it isn\'t real."'] },
    cache_crate: { style: 'note', title: 'A CRATE', pages: ['Stenciled: "MUSEUM OVERFLOW — TOO WEIRD TO EXHIBIT". Inside: a pyramid made of smaller pyramids, and a VHS tape labeled "DO NOT".'] },
    cache_statue: { style: 'plaque', title: 'A STATUE', pages: ['A statue of a man shushing. The plaque: "ANONYMOUS DONOR".'] },
    cache_label: { style: 'poster', title: 'A LABEL', pages: ['"THIS ROOM IS NOT ON THE PLANS. NEITHER ARE YOU."'] },
    // --- Third Eye Books
    books_poster: { style: 'poster', title: 'POSTER', pages: ['THIRD EYE BOOKS READING CLUB. This month: "Everything Is Connected (And Here Is A Diagram)". Bring string.'] },
    books_incense: { style: 'note', title: 'INCENSE', pages: ['Sandalwood and something else. The label says "CLARITY". You feel less clear.'] },
    books_crystal: { style: 'note', title: 'A CRYSTAL', pages: ['A quartz crystal. A tag: "RECEIVES". Nothing about what.'] },
    // --- the synagogue (respectful: a place, its people, a theft)
    temple_ark: { style: 'note', title: 'THE ARK', pages: ['The ark, behind an embroidered curtain: blue and gold, a little faded, stitched by hand. It holds the scrolls.', 'Dr. Kessler asked you, politely, not to touch it. You don\'t.'] },
    temple_window: { style: 'note', title: 'STAINED GLASS', pages: ['Twelve panes, one for each founding family: a clock for the watchmaker, a press for the printer, wheat for the baker.'] },
    temple_window2: { style: 'note', title: 'STAINED GLASS', pages: ['The last pane shows the canal and a small boat. A note on the sill: "Restored 2019. Please don\'t lean."'] },
    temple_bimah: { style: 'note', title: 'THE BIMAH', pages: ['The reading platform. Worn smooth by two hundred years of hands. Someone left a pair of reading glasses here, folded neatly.'] },
    temple_history: { style: 'plaque', title: 'OUR HISTORY', pages: ['The Avalon Hebrew Congregation was founded in 1791 by four of the town\'s twelve founding families: a watchmaker, a printer, a teacher and a baker.', 'Our founders\' ledger recorded births, weddings, the building of this hall, and a honey cake recipe we still use every autumn.'] },
    temple_records: { style: 'paper', title: 'RECORDS CABINET', pages: ['Folders, neatly labeled by decade. Bar mitzvahs, weddings, the 1951 roof fund, the 1978 bake sale (record profits). All here. Only the oldest book is missing.'] },
    // --- the bakery
    bakery_oven: { style: 'note', title: 'OVEN', pages: ['A brick oven, warm as a hug. The bread inside smells like 4 a.m.'] },
    bakery_rack: { style: 'note', title: 'BREAD RACK', pages: ['Rye, challah, sourdough, and one loaf labeled "DO NOT" (it\'s Mr. Halverson\'s lunch).'] },
    bakery_counter: { style: 'paper', title: 'ORDER BOOK', pages: ['Tomorrow: 40 rolls for the Lodge (Thursday bake sale), 2 honey cakes for the congregation, 1 loaf for "the man in the van" (paid in cash, very polite).'] },
    bakery_radio: { style: 'note', title: 'RADIO', pages: ['WAVE 9 radio, playing quietly: smooth jazz, then three beeps, then smooth jazz again.'], think: ['Station ID.', 'Three beeps.', 'THREE BEEPS.'] },
    bakery_sacks: { style: 'note', title: 'FLOUR SACKS', pages: ['"HALVERSON & SONS, SINCE 1922". One sack has been slit open and re-tied. From the inside?'] },
    bakery_cellar_sign: { style: 'sign', title: 'CELLAR', pages: ['CELLAR: MIND THE STEP. MIND THE TUNNELS. MIND YOUR BUSINESS.'] },
    // --- the visitor center
    vc_diorama: { style: 'plaque', title: 'DIORAMA', pages: ['A model of Avalon Woods: trees, the path, the visitor center.', 'Note: "THE BUNKER IN THIS DIORAMA IS DECORATIVE." There is no bunker in this diorama.'], think: ['Typo.', 'Then why the note?', 'They removed it from the model. They removed it.'] },
    vc_brochure: { style: 'paper', title: 'BROCHURE', pages: ['"Things to do in Avalon Woods: hike! picnic! do not dig! birdwatch! do not dig! enjoy nature! please do not dig."'] },
    vc_guestbook: { style: 'paper', title: 'GUESTBOOK', pages: ['"Lovely woods!" — Ann\n"Saw a tall owl." — K\n"The ranger blinked weird." — anon\n"I am the ranger. I blink normal." — the ranger'] },
    vc_tshirts: { style: 'note', title: 'GIFT SHOP', pages: ['T-shirts: "I VISITED AVALON WOODS AND SAW NOTHING", sizes S to XL. The XL is sold out. Everybody who saw nothing was very large.'] },
    vc_poster1: { style: 'poster', title: 'POSTER', pages: ['LEAVE NO TRACE. (WE WILL HANDLE THE TRACES.)'] },
    vc_poster2: { style: 'poster', title: 'POSTER', pages: ['OWLS OF AVALON WOODS: Barn owl · Great horned owl · Tall owl (unconfirmed) · Owl in a coat (do not approach)'] },
    vc_staffdoor: { style: 'sign', title: 'STAFF ONLY', pages: ['STAFF ONLY. BADGE REQUIRED.', 'The badge reader is shaped like an eye. It is following you.'], do: { set: 'know_badge' } },
    // --- the undercity
    graf1: { style: 'graffiti', title: 'GRAFFITI', pages: ['"BOOTLEGGERS WERE HERE 1924"'] },
    graf2: { style: 'graffiti', title: 'GRAFFITI', pages: ['"THEY WERE HERE FIRST →"   (the arrow points down)'] },
    graf3: { style: 'graffiti', title: 'GRAFFITI', pages: ['"NO LIZARDS BEYOND THIS POINT (THIS MEANS YOU, GARY)"'] },
    graf4: { style: 'graffiti', title: 'GRAFFITI', pages: ['Fresh spray paint: "P. — STASH →". Underneath, older paint: "SMILE, YOU\'RE ON WAVE 9".'] },
    hum_sign: { style: 'sign', title: 'SIGN', pages: ['AUTHORIZED SCALES ONLY'], think: ['Scales? Like weighing?', 'Not like weighing.', 'You know exactly what kind of scales.'] },
    scaledoor: { style: 'note', title: 'THE DOOR OF SCALES', pages: ['A round door made of green metal plates that overlap like scales. It is warm to the touch.', 'On the other side, something breathes. Slowly. In, at three. Out, at three. In, at three.'], do: { set: 'know_scaledoor' }, think: ['Steam pipes.', 'Steam pipes don\'t breathe.', 'It knows you\'re here.'] },
    stash_boxes: { style: 'note', title: 'BOXES', pages: ['Boxes labeled "MAPS (FORGED)", "MAPS (REAL)", "MAPS (UNSURE)". And a box of fake mustaches.'] },
    stash_map: { style: 'paper', title: 'A MAP ON THE WALL', pages: ['Old Town, with the synagogue circled and "LEDGER = MONEY" written beside it. And a list: "make them look the other way."'] },
    speak_piano: { style: 'note', title: 'PIANO', pages: ['An old upright piano. The music stand holds a song titled "Three Thirty-Three Blues". You don\'t play it. It plays a note anyway.'] },
    speak_bar: { style: 'note', title: 'THE BAR', pages: ['A bootlegger bar from 1924, untouched. A sign: "NO LIQUOR, ONLY SODA (WINK)". A bottle labeled "SODA (WINK)".'] },
    speak_poster: { style: 'poster', title: 'POSTER', pages: ['"THE GOLDEN TUNNEL — JAZZ NIGHTLY". The band list: "The Rats" (they are actual rats).'] },
    speak_table: { style: 'note', title: 'A TABLE', pages: ['Playing cards, frozen mid-game since 1924. One player had four aces. The other had a fifth ace.'] },
  };
  // things of a kind: a pool of texts, picked per object
  D.kindReads = {
    bookshelf: { style: 'book', pool: 'books' }, newsbox: { style: 'paper', pool: 'headlines' }, can: { style: 'note', pool: 'trash' },
    car: { style: 'note', pool: 'cars' }, bench: { style: 'note', pool: 'benches' }, hydrant: { style: 'note', pool: 'hydrants' },
    tapeshelf: { style: 'note', pool: 'tapes' }, cubicle: { style: 'note', pool: 'cubicles' }, plant: { style: 'note', pool: 'plants' },
    tree: { style: 'note', pool: 'trees', only: 'avalon' }, streetlamp: null,
  };
  D.pools = {
    books: [
      ['THE MOON: A HOAX? (ANSWER: CHAPTER 9)', 'Chapter 9 has been torn out.'], ['HOW TO TALK TO PIGEONS', 'Lesson 1: they already know what you want to say.'],
      ['THE FLAT EARTH COOKBOOK', 'Every recipe is a pancake.'], ['1001 THINGS THAT ARE CONNECTED', 'The last page is a diagram of the first page.'],
      ['WHY THE BIRDS SING AT DAWN', '"(it\'s a firmware update)"'], ['THE BIG BOOK OF SMALL SECRETS', 'Secret #1: this book is smaller than advertised.'],
      ['AVALON: A HISTORY IN STRAIGHT LINES', 'Every map in it has been folded until the lines touch.'], ['ON SLEEP, AND WHY YOU NEED IT', 'Someone has written in the margin: "LATER".'],
      ['TIN: A LOVE STORY', 'A romance novel. The love interest is a hat.'], ['THE ART OF NOT BLINKING', 'You feel your eyes water just reading the title.'],
      ['GRANDMA\'S LIZARD RECIPES', 'They\'re just recipes. For grandma. Who is a lizard. (The book does not explain.)'],
      ['THE ISLANDS THAT AREN\'T', 'A travel guide with no pages.'], ['NUMBERS STATIONS FOR BEGINNERS', 'Chapter 1: "23 1 22 5" (they spell WAVE. Like the station. Like the sea.)'],
      ['MY UNCLE\'S THEORIES, VOL. 1-40', 'Volume 12: "The Moon Is A Projector". Volume 13: "Fine, The Moon Is A Very Big Projector".'],
      ['A FIELD GUIDE TO MEN IN SUITS', 'Plate 1: man in suit. Plate 2: same man, different suit. Plate 3: same suit, different man.'],
      ['THE EDGE OF THE WORLD (TRAVEL EDITION)', '"Best visited at sunset. Bring a sweater. Do not lean."'], ['WHY BREAD RISES', 'The answer is yeast. The book is 600 pages long.'],
      ['THE CAT WHO KNEW TOO MUCH', 'The cat is the author.'], ['SIMULATION THEORY FOR CATS', 'Page one: "knock it off the table. see if it respawns."'],
      ['DUST JACKET, NO BOOK', 'Just the jacket. Inside, a note: "the book is the friends we made".'],
      ['A GUIDE TO PROPER HAT FOLDING', 'Fold 1: shiny side in. Fold 2: see Fold 1.'], ['THE GREAT BLACKOUT OF 1999', 'Checked out. Due back: never.'],
      ['IT\'S ALL CONNECTED (POCKET EDITION)', 'It\'s smaller. It\'s still all connected.'], ['WHO WATCHES THE WATCHMAKERS?', 'A history of Avalon\'s first watchmaker. Thoroughly boring. Suspiciously boring.'],
    ],
    headlines: [
      ['AVALON HERALD', 'MAYOR: "THE CANAL IS FINE". CANAL: NO COMMENT.'], ['AVALON HERALD', 'PIGEON POPULATION STABLE, ORGANIZED'],
      ['AVALON HERALD', 'LOCAL MAN STILL AWAKE AT 3 A.M., SOURCES SAY'], ['AVALON HERALD', 'WAVE 9 CELEBRATES REX VARNISH\'S 40 YEARS: "HE HASN\'T CHANGED A BIT"'],
      ['AVALON HERALD', 'CITY HALL RENOVATIONS "AHEAD OF SCHEDULE"; SCHEDULE NOT FOUND'], ['AVALON HERALD', 'FERRY SUSPENDED AGAIN. TIDES BLAMED. TIDES DECLINE TO COMMENT.'],
      ['AVALON HERALD', 'REPORTER DANA VOX "ON VACATION", SAYS STATION', 1], ['AVALON HERALD', 'SYNAGOGUE ARCHIVE ROBBED; HISTORIAN ASKS PUBLIC FOR FACTS, NOT RUMORS', 1],
      ['AVALON HERALD', 'DANA VOX BACK ON AIR; REX VARNISH "RETIRES" TO "THE COUNTRYSIDE"', 3], ['AVALON HERALD', 'NEW ANCHOR BLINKS NORMALLY, STATION INSISTS', 3],
      ['AVALON HERALD', 'MYSTERIOUS HUM REPORTED UNDER OLD TOWN. "IT\'S THE PIPES," SAYS CITY. CITY HAS NO PIPES THERE.', 2],
    ],
    trash: [
      ['TRASH', 'Someone threw away a perfectly good tinfoil hat. Shiny side out. Amateur.'], ['TRASH', 'Pizza boxes. On one, someone wrote "3:33" in grease.'],
      ['TRASH', 'A newspaper with every face cut out.'], ['TRASH', 'Just trash. Honest, normal trash. You feel almost disappointed.'],
      ['TRASH', 'A map of Avalon with the harbor torn off.'], ['TRASH', 'Twenty identical receipts from Kwik Stop. All for foil.'],
      ['TRASH', 'A VHS tape labeled "WEDDING". You don\'t check. You want to check.'], ['TRASH', 'A raccoon. It looks at you like you are the trash.'],
    ],
    cars: [['A CAR', 'A sedan. The parking ticket on it is from 1999.'], ['A CAR', 'Fuzzy dice. One shows a 7.'], ['A CAR', 'The dashboard clock says 3:33. The car is off.'],
      ['A CAR', 'A bumper sticker: "MY OTHER CAR IS ALSO WATCHING YOU".'], ['A CAR', 'Locked. Empty. A tiny satellite dish on the roof.'], ['A CAR', 'A bumper sticker: "I BRAKE FOR PIGEONS (THEY TOLD ME TO)".']],
    benches: [['A BENCH', '"IN MEMORY OF HAROLD, WHO SAT HERE AND WATCHED EVERYTHING".'], ['A BENCH', 'Carved into the wood: "R + D 4EVER". And underneath: "R IS A LIZARD".'],
      ['A BENCH', 'A note taped underneath: "MEET AT 3:33. COME ALONE. BRING SNACKS."'], ['A BENCH', 'Still warm. Nobody is around.'], ['A BENCH', 'Dedicated to "a friend of the pigeons".']],
    hydrants: [['A HYDRANT', 'A fire hydrant. It has a small antenna. Probably for... water?'], ['A HYDRANT', 'Painted to look like a tiny man. He looks worried.'], ['A HYDRANT', 'Inspected: 1987. Inspected again: 1987. And again: 1987.']],
    tapes: [['VHS TAPES', '"NEWS 1986", "NEWS 1986 (AGAIN)", "NEWS 1986 (NOBODY NOTICED)".'], ['VHS TAPES', '"3:33 — DO NOT AIR". There are hundreds of them.'], ['VHS TAPES', '"WEATHERMAN, FINAL BROADCAST". The case is empty.'],
      ['VHS TAPES', '"REX VARNISH — SKIN CARE ROUTINE (PRIVATE)".'], ['VHS TAPES', '"THE BLACKOUT, OCT 9 1999 — RAW FOOTAGE". The label has been scribbled over. You can still read it.'], ['VHS TAPES', '"BLOOPERS (DESTROY)".']],
    cubicles: [['A CUBICLE', 'A mug: "WORLD\'S MOST HUMAN COWORKER".'], ['A CUBICLE', 'Sticky note on the monitor: "remember to blink (normally)".'], ['A CUBICLE', 'A family photo. Everyone in it has the same smile.'],
      ['A CUBICLE', 'An HR poster: "Employees must report all unauthorized shapeshifting to Human Resources."'], ['A CUBICLE', 'A calendar where every day is 3:33.'], ['A CUBICLE', 'A heat lamp. For the coffee, surely.']],
    plants: [['A PLANT', 'A plant. It has been watered recently. By whom?'], ['A PLANT', 'Plastic. Very good plastic. Suspiciously good plastic.'], ['A PLANT', 'A fern. You feel a small, normal peace.'],
      ['A PLANT', 'A cactus with a tiny tinfoil hat.'], ['A PLANT', 'There is a microphone in the soil. Or a twig. A twig.']],
    trees: [['A TREE', 'An oak. Carved: "M + T". Probably Mia and Tom. Probably not.'], ['A TREE', 'A tree. Just a tree. You stand there a while. It\'s nice.'],
      ['A TREE', 'Bark, moss, and a birdhouse with a camera lens where the hole should be.'], ['A TREE', 'Someone nailed a sign to it: "THIS TREE IS NOT A TRANSMITTER".'],
      ['A TREE', 'The leaves rustle. There is no wind.']],
  };

  // ------------------------------------------------------------------ people (+ the things they do)
  const stageLines = (who, a, b, c, d) => [
    { if: { stage: 3 }, who, say: d || c || b || a }, { if: { stage: 2 }, who, say: c || b || a }, { if: { stage: 1 }, who, say: b || a }, { who, say: a },
  ];
  Object.assign(D.scripts, {
    bookshelf: [
      { if: { noItem: 'overdue', not: 'returned_book' }, say: ['Between the cookbooks: "SECRET ROOMS OF OLD AVALON". Avalon Public Library. Due back: 2011.', 'Oops.'], do: { give: 'overdue' } },
      { say: ['"THE MOON IS A HOLOGRAM (VOL. 2)". "THE FLAT EARTH COOKBOOK". "HOW TO TALK TO PIGEONS".', 'All gifts from people who worry about you.'] },
    ],
    momcall: [
      { if: { obs: 67 }, say: ['1 NEW MESSAGE. "Honey, it\'s Mom. I don\'t know what you\'re doing out there at night, but I love you. Please call."', '(You play it again. In the pauses between her words, there is a hum. Three seconds. Three seconds. Three seconds.)'] },
      { if: { stage: 3 }, say: ['1 NEW MESSAGE. "I saw the news. A reporter came back. Was that... you? I\'m proud of you. And I\'m worried. Both. Call me."'] },
      { if: { stage: 2 }, say: ['1 NEW MESSAGE. "Sweetheart, Mrs. Halloway says you go out at night with a baseball bat. That is not a hobby. Please call."'] },
      { if: { stage: 1 }, say: ['1 NEW MESSAGE. "Honey, your landlord called me. Something about red string in the hallway? Call me back."'] },
      { say: ['1 NEW MESSAGE. "Hi honey, it\'s Mom. Are you eating? Don\'t stay up all night on that computer. Love you."'] },
    ],
    mailman: stageLines('MAILMAN', ['Mail for 4B: three catalogs and a letter addressed to "OCCUPANT (THE ONE WHO KNOWS)".'],
      ['You get a lot of letters with no return address lately. Not my business. I just carry them.'],
      ['I\'m a mailman. Just a mailman. Please stop looking at my bag like that.']),
    preacher: stageLines('THE PREACHER', ['THE EDGE IS CLOSER THAN YOU THINK! (It\'s by the harbor. Mind the ferry.)'], ['Ask yourself, friend: why are all the globes in the library ROUND?'],
      ['You! You\'ve seen it! The SEAMS! ...no? Just me? Okay.'], ['You found the reporter. Now find the EDGE.']),
    pigeonlady: stageLines('THE PIGEON LADY', ['They come at 3:33 every night. Punctual little angels.'], ['You see it too? How they all turn at once?'], ['Eleven of them tonight. There used to be twelve. I don\'t ask.']),
    kid: [
      { who: 'KID', say: ['Lemonade one dollar. The truth five dollars.'], choices: [
        { t: 'Lemonade ($1)', do: { coinsNeed: 1, coins: -1, heal: 2 }, say: ['Fresh squeezed. By me. With my hands.'] },
        { t: 'The truth ($5)', do: { coinsNeed: 5, coins: -5, heal: 4, obs: -2 }, say: ['The truth is: it\'s also lemonade. But more.'] },
        { t: 'Nothing', say: ['Your loss. The truth is very refreshing.'] }] },
    ],
    mime: [
      { if: { obs: 67 }, who: 'THE MIME', say: ['(The mime is not moving. At all. For a long time.)', '(Then, very slowly, the mime points at you, then down.)'] },
      { if: { obs: 34 }, who: 'THE MIME', say: ['(The mime mouths, very clearly: "THEY ARE WATCHING.")', '(Then pretends to be stuck in a box.)'] },
      { who: 'THE MIME', say: ['...', '(The mime pretends to be trapped in an invisible box. It is a very small box.)'] },
    ],
    hallguard: stageLines('GUARD', ['City Hall is closed. Since the Blackout. Renovations.'], ['What renovations? ...Big ones. Very big.'], ['The tapes? What tapes? Move along.']),
    lodgekeeper: [
      { if: { item: 'trowel', not: 'trowel_seen' }, who: 'DOORKEEPER', say: ['Is that... our trowel? The ceremonial one?', 'Keep it. Anyone who finds that trowel has been noticed. When the Lodge opens its doors, it will open them for you.'], do: { set: ['trowel_seen', 'lodge_noticed'] } },
      { who: 'DOORKEEPER', once: 'met_lodge', say: ['Members only.', '@YOU: How do I become a member?', '@DOORKEEPER: You don\'t apply. You are noticed.', 'The bake sale is on Thursday though. Everyone\'s welcome at the bake sale.'] },
      { if: { obs: 67 }, who: 'DOORKEEPER', say: ['You are being noticed.', 'Not enough. Bring back what the Lodge lost. The stones in the woods know where it is.'] },
      { who: 'DOORKEEPER', say: ['Members only. Bake sale Thursday. The lemon bars are, and I cannot stress this, excellent.', 'Also, the Lodge has mislaid its ceremonial trowel. Last seen with the old standing stones in Avalon Woods, north of that NOT A BUNKER hatch. One bush down there is not as rooted as it looks.', 'Whoever brings it back has been noticed. That is how it works. Nobody applies.'] },
    ],
    jogger: stageLines('JOGGER', ['Been jogging since 1987. Haven\'t found the end of Old Town yet.'], ['You ever notice the streets loop? I passed the same lamppost 400 times today.'], ['If you see 1987 me, tell him to stop.']),
    birder: stageLines('BIRDWATCHER', ['Saw something with red eyes over the visitor center. Probably an owl. A tall one.'], ['Definitely an owl. Six feet. In a coat. Very good posture.'], ['It waved.']),
    sailor: [
      { who: 'SAILOR', once: 'met_sailor', say: ['The islands? Ferry\'s suspended. Tides.', 'Funny tides. They only come in when someone asks about the islands.'], do: { set: 'know_islands' } },
      { who: 'SAILOR', say: ['Ferry\'s still suspended. Ask me again next chapter.'] },
    ],
    fisher: [
      { who: 'FISHERMAN', once: 'got_fisher', say: ['Caught this last week. It was beating. I didn\'t want it. You take it.'], do: { give: 'heartp' } },
      { who: 'FISHERMAN', say: ['Fish don\'t bite at 3:33. Nothing bites at 3:33. Everything\'s listening.'] },
    ],
    tourist: [
      { if: { noItem: 'club' }, who: 'TOURIST', say: ['I came to New Avalon for the golf. There is no golf course. There has never been a golf course.', 'Here, take my 7-iron. I\'m going home. If home is still there.'], do: { give: 'club' } },
      { if: { stage: 2 }, who: 'TOURIST', say: ['The lighthouse has no stairs inside. I checked. How does the keeper get up?'] },
      { who: 'TOURIST', say: ['Excuse me, which way to the real New Avalon? This one feels like a set.'] },
    ],
    librarian: [
      { if: { item: 'overdue' }, who: 'MS. FERRIS', say: ['Is that "Secret Rooms of Old Avalon"? This was due in 2011.', 'The fine would be four thousand three hundred and eighty dollars. I\'ll waive it if you promise to actually READ it this time.', 'Here. A library card. The restricted section is to the right. Restricted means "read carefully", not "forbidden". Mostly.'], do: { take: 'overdue', give: 'libcard', set: 'returned_book' } },
      { if: { item: 'libcard' }, who: 'MS. FERRIS', say: ['Find what you\'re looking for? Nobody ever does. That\'s what libraries are for.'] },
      { if: { obs: 67 }, who: 'MS. FERRIS', say: ['Why are you whispering? ...I\'m the one who\'s supposed to say shh.'] },
      { who: 'MS. FERRIS', say: ['Welcome to the Avalon Public Library. Quiet, please.', 'The restricted section needs a card. A card needs a clean record. Yours has a book that\'s very, very overdue. Fourteen years, 4B.'], do: { set: 'know_overdue' } },
    ],
    curator: [
      { if: { flag: 'mus_plate' }, who: 'MR. WHITLOCK', say: ['You found the room downstairs. Please put the statue back. It took four of us.', 'And please don\'t post about it. Every time someone posts about it, the room gets bigger.'] },
      { who: 'MR. WHITLOCK', say: ['Welcome! Everything here is real. Mostly.', 'The skeleton is plaster, the moon rock is a potato, and the Lost Civilizations gallery is partly closed for being "too real". Enjoy!'] },
    ],
    donation: [{ say: ['A donation box: "SUPPORT THE MUSEUM. OR DON\'T. WE\'LL KNOW."'], choices: [{ t: 'Donate $1', do: { coinsNeed: 1, coins: -1, obs: -1 }, say: ['Clink. A small voice from inside the box: "thank you". You decide it was the echo.'] }, { t: 'Walk away', say: ['You feel watched by a box.'] }] }],
    // Ophelia's greeting changes as you go deeper; the shelf is the same
    ophelia: [
      [{ stage: 3 }, ['Oh, it\'s you. The one from the news. Not the news. The other news. The real one.', 'I\'ve put your picture up behind the till. Customers keep asking if you\'re for sale. I say not yet.']],
      [{ stage: 2 }, ['You\'ve got the look now. The look of somebody who has read page two.', 'Everything on the bottom shelf is cursed, by the way. That\'s not a sales thing. Mind your ankles.']],
      [{ stage: 1 }, ['Back again! I knew you\'d come back. I didn\'t, actually. I say it to everyone. It\'s very good for business.']],
      [undefined, ['Welcome to Third Eye Books. Everything is connected, and everything is twenty percent off.']],
    ].map(([c, say]) => ({ if: c, who: 'OPHELIA', say, choices: [
        { t: 'Reptile-spotting guide ($15)', if: { noItem: 'guide' }, do: { buy2: 'guide' } },
        { t: 'Decoder ring ($3)', if: { noItem: 'decoder' }, do: { buy2: 'decoder' } },
        { t: 'Artisanal foil ($9)', if: { noItem: ['foil2', 'foilsword'] }, do: { buy2: 'foil2' } },
        { t: 'Just looking', say: ['That\'s how it starts. Next it\'s "just reading". Then it\'s string. Then it\'s a corkboard.', 'I sell corkboards. Second aisle.'] }] })),
    schrodinger: [{ if: { obs: 67 }, say: ['The cat is here. The cat is here. The cat is here.', '(You blink. The cat is gone. You blink. The cat was never gone.)'] }, { say: ['A grey cat named Schrödinger, asleep on a pile of books. A tag on the collar: "PROBABLY".'] }],
    // the stolen ledger
    kessler: [
      { if: { flag: 'ledger_returned' }, who: 'DR. KESSLER', say: ['Births, weddings, a honey cake recipe, and the names of the families who built this street. It was never a secret. It\'s ours, and it\'s Avalon\'s.', 'You are always welcome here. Come by in autumn; there will be cake.'] },
      { if: { item: 'ledger' }, who: 'DR. KESSLER', say: ['Is that...? (She holds the ledger the way you would hold a sleeping baby.)', 'Thank you. Truly. Two hundred years of our families, and it came back because someone looked at facts instead of rumors.', 'Please, take this. My grandmother said it brings luck. I think it\'s just a very old charm. Luck is what you did tonight.'], do: { take: 'ledger', set: 'ledger_returned', give: 'heartc', obs: -6 } },
      { if: { flag: 'smear_exposed' }, who: 'DR. KESSLER', say: ['So it was a campaign. Fifty accounts, one man. I wish I could say I\'m surprised.', 'If you find the ledger, bring it home. That\'s all I want.'] },
      { once: 'met_kessler', who: 'DR. KESSLER', say: ['Oh! We\'re closed, but... you\'re here about the archive, aren\'t you?', 'Someone took our founders\' ledger on Tuesday night. It\'s from 1791. And by Wednesday, half the internet had decided we "lost it on purpose".', 'I don\'t know which hurts more. If you want to help, look at facts, not threads.', 'The archive room is through that door. The visitor log is on the stand. And please don\'t touch the ark.'], do: { set: 'ledger_quest' } },
      { who: 'DR. KESSLER', say: ['The visitor log is in the archive room. The contractor left a note in the office about the storeroom grate. It\'s a start.'] },
    ],
    emptycase: [{ say: ['An empty display case. In the dust at the bottom, the clean outline of a book. Someone wiped the glass afterwards. Badly.'] }],
    visitorlog: [{ if: { noClue: 'visitor_log' }, say: ['The visitor log. Most entries are school trips and tourists.', 'The day before the theft: "T. PELL — ANTIQUARIAN — APPRAISAL — 4:50 PM". The only visitor that day.'], do: { clue: 'visitor_log' } }, { say: ['"T. PELL — ANTIQUARIAN — APPRAISAL". The handwriting leans forward, like it\'s in a hurry.'] }],
    contractornote: [{ say: ['A note from the restoration contractor:', '"Found the storeroom floor grate loose this morning. Bolts look cut. Re-bolted it. Probably kids? Probably not kids. — Dave"'] }],
    grate: [{ if: { noClue: 'cut_grate' }, say: ['The storeroom floor grate, freshly re-bolted. Next to it, in a dish, the old bolts.', 'They\'re cut clean, and the cuts are on the underside. Whoever did this came up from below.'], do: { clue: 'cut_grate' } }, { say: ['The old bolts, cut from below. Down there: the tunnels.'] }],
    undergrate: [{ if: { noClue: 'cut_grate' }, say: ['A rusty ladder up to a grate. Light and the smell of old books above: the synagogue storeroom.', 'Fresh metal shavings on the rungs. The bolts were cut from down here.'], do: { clue: 'cut_grate' } }, { say: ['Above: the synagogue storeroom. The grate is bolted shut again from above. Good.'] }],
    tzedakah: [{ say: ['A small wooden charity box, worn by many hands.'], choices: [{ t: 'Drop in $1', do: { coinsNeed: 1, coins: -1, obs: -2 }, say: ['It lands with a soft clink. You feel a little more like yourself.'] }, { t: 'Not now' }] }],
    microfiche: [{ if: { noClue: 'pell_fine' }, read: 'microfiche', do: { clue: 'pell_fine' } }, { read: 'microfiche2' }],
    newsstand: [
      { if: { noItem: 'paper' }, say: ['The AVALON HERALD: "LOCAL MAN STILL BELIEVES THINGS". Free copies today.', 'You roll one up tight. It feels... right in your hand.'], do: { give: 'paper' } },
      { read: 'newsstand' },
    ],
    digspot: [{ say: ['A patch of loose soil with a faint X scratched into it. Someone buried something.', 'You would need something to dig with.'] }],
    tunnelmap: [{ if: { noClue: 'tunnel_map' }, say: ['A framed map, 1924: "THE GOLDEN TUNNELS".', 'Bootlegger routes run from the bakery cellar on Cedar St. to the synagogue storeroom, and on under half of Old Town.'], do: { clue: 'tunnel_map' } }, { say: ['The 1924 tunnel map. Bakery cellar → storeroom grate → half of Old Town.'] }],
    pullbook: [{ if: { flag: 'lib_secret' }, read: 'pullbook' }, { read: 'pullbook', do: { set: 'lib_secret' } }],
    laptop: [{ if: { noClue: 'sock_dashboard' }, read: 'laptop', do: { clue: 'sock_dashboard' } }, { read: 'laptop' }],
    baker: [
      { if: { flag: 'ledger_returned' }, who: 'MR. HALVERSON', say: ['Heard you found something under my floor and gave it back to the right people. Honey cake\'s on the house. Forever. Within reason.'] },
      { if: { flag: 'ledger_quest' }, who: 'MR. HALVERSON', say: ['The cellar? It goes down to the old tunnels. Bootlegger days.', 'Some nights I hear someone walking down there. Rats don\'t wear shoes. Take a light.'] },
      { who: 'MR. HALVERSON', say: ['Bread\'s not ready. It\'s three in the morning, it\'s never ready.', 'You want something? Honey cake\'s Friday. Today is... I lose track down here.'] },
    ],
    ranger: [
      { if: { noItem: 'umbrella' }, who: 'RANGER', say: ['Welcome to the Avalon Woods Visitor Center. This is not a secret government facility.', '@YOU: I didn\'t ask.', '@RANGER: Everyone asks. Here, from the lost and found. Nobody ever comes back for umbrellas. It rains a lot here. Sideways, sometimes.'], do: { give: 'umbrella' } },
      { if: { obs: 67 }, who: 'RANGER', say: ['Please stop looking at the staff door.', 'It\'s a door. For staff. Who are staff. Normal staff.'] },
      { who: 'RANGER', say: ['Welcome to the Avalon Woods Visitor Center. This is not a secret government facility.', '@YOU: I didn\'t ask.', '@RANGER: Everyone asks. Eventually. I\'m saving us time.'] },
    ],
    manhole: [{ if: { item: 'crowbar' }, say: ['It\'s pitch black down there. You\'ll need a light.'] }, { say: ['A manhole cover, rusted shut. You\'d need a crowbar. And a light, for what\'s down there.'] }],
    nolight2: [{ say: ['The cellar stairs vanish into black. You\'ll need a light.'] }],
    weak_crack: [{ say: ['A crack in the wall. A draft blows through it, cold and dusty. With something to pry it, it might give.'] }],
    weak_boards: [{ say: ['Loose boards nailed across a gap. Light flickers behind them. If only you had a crowbar.'] }],
  });
  D.reads.noswim = { style: 'sign', title: 'CANAL AUTHORITY', pages: ['NO SWIMMING. The canal is perfectly normal. Do not drink it. Do not ask why it stays warm in winter.', 'Under it, in marker: "something shiny on the sandbar. NOT going in there."'] };
  D.reads.gull_rock = { style: 'note', title: 'GULL ROCK', pages: ['Someone scratched a tally into the rock. Two hundred and eleven marks. Under them: "THE FERRY NEVER LEFT. SO I SWAM."', 'The gulls watch you read it. All of them. At the same time.'] };
  D.reads.time_capsule = { style: 'letter', title: 'A TIME CAPSULE', pages: ['A tin box, buried by the class of 1999. Inside: a pager, a CD-ROM titled "Y2K SURVIVAL", and a letter.', '"Dear future: did the lights come back on? We heard the Blackout was a test. Of what, nobody would say. — Ms. Okafor\'s 5th grade"'], do: { set: 'know_blackout' } };
  D.reads.microfiche = { style: 'screen', title: 'MICROFICHE', pages: ['AVALON HERALD, 1994. "LOCAL DEALER FINED FOR FORGED MAPS". T. Pell of Pell Antiquities sold "historical" maps of Old Avalon to collectors. The maps were drawn in 1993.', 'AVALON HERALD, 2008. "PELL: I HAVE CHANGED". A photo of Pell, smiling. In the background, a box labeled "MAPS (FORGED)".'] };
  D.reads.microfiche2 = { style: 'screen', title: 'MICROFICHE', pages: ['You scroll further back. 1999: "THE GREAT BLACKOUT: CITY PROMISES FULL REPORT". The report was never published.', '1986: "NEW ANCHOR REX VARNISH, 41". His photo looks exactly like this morning.'], do: { set: 'know_blackout' } };
  D.reads.laptop = { style: 'screen', title: "PELL'S LAPTOP", pages: ['A cheap laptop, still on. A dashboard: fifty accounts, one password ("ledger1791"), and a posting schedule.', '"POST EVERY 20 MIN. KEEP THEM LOOKING AT THE CONGREGATION, NOT AT ME. SELL ON FRIDAY."', 'It isn\'t a conspiracy. It\'s one greedy man and a lot of fake accounts.'] };

  // ------------------------------------------------------------------ quests (journal)
  D.quests.push(
    { id: 'ledger', title: 'THE STOLEN LEDGER', req: { any: [{ flag: 'ledger_quest' }, { flag: 'ledger_hook' }, { clue: 'ledger_rumor' }] }, steps: [
      { text: 'Talk to Dr. Kessler at the synagogue in Old Town.', done: { flag: 'met_kessler' }, hint: 'Old Town is across the middle canal bridge. The synagogue is on the left: "Avalon Hebrew Congregation".' },
      { text: 'Check the archive room.', done: { clue: 'visitor_log' }, hint: 'The visitor log is on a stand in the archive room (the door on the right of the sanctuary).' },
      { text: 'Find out who the visitor was.', done: { clue: 'pell_fine' }, hint: 'The library downtown has old newspapers on its microfiche machine.' },
      { text: 'Find out how the thief got in.', done: { clue: 'cut_grate' }, hint: 'The office next to the archive: look at the storeroom grate.' },
      { text: 'Follow the tunnels.', done: { flag: 'found_stash' }, hint: 'The bakery next door has cellar stairs down to the old tunnels. Loose boards need a crowbar (the library hides one).' },
      { text: 'Expose who is behind the rumors.', done: { hyp: 'h_smear' }, hint: 'Connect the "lost on purpose" posts (the Burrow, /lc/) with what you found on Pell\'s laptop.' },
      { text: 'Bring the ledger home.', done: { flag: 'ledger_returned' }, hint: 'Give the ledger back to Dr. Kessler.' },
    ] },
    { id: 'overdue', title: 'A VERY OVERDUE BOOK', side: true, req: { any: [{ item: 'overdue' }, { flag: 'know_overdue' }, { flag: 'returned_book' }] }, steps: [
      { text: 'Return the overdue book to the library.', done: { item: 'libcard' }, hint: 'The book is on your bookshelf at home. The library is downtown, north side of Main St.' },
      { text: 'See what the restricted section hides.', done: { item: 'crowbar' }, hint: 'One book in the restricted section has no title. Pull it, then look back in the reading room.' },
    ] },
    { id: 'guardian', title: 'THE GUARDIAN FACES THE SUN', side: true, req: { flag: 'read_mus_puzzle_hint' }, steps: [
      { text: 'Solve the riddle in the Lost Civilizations gallery.', done: { flag: 'mus_plate' }, hint: 'Push the statue (walk into it and keep pushing) until it stands on the sun mosaic.' },
    ] },
  );

  // ------------------------------------------------------------------ the Burrow: the city talks
  D.forum.threads.push(
    { id: 'ledger', board: 'lc', no: 4417610, title: 'synagogue on Cedar St robbed, and now this board is full of bots', onRead: { set: 'ledger_hook' },
      op: { text: 'Someone broke into the archive at the old synagogue on Cedar St and took their founders\' ledger from 1791.\nWithin a day, fifty brand-new accounts started posting that the congregation "lost it on purpose".\nEvery one of those accounts is two days old. Something stinks, and it isn\'t the canal.', clue: 'ledger_rumor' },
      posts: [
        { text: '>account age: 2 days\n>48 posts, all about the ledger\nanon that is a bot farm' },
        { text: 'their historian, Dr. Kessler, is asking anyone who saw something to come by. she\'s nice. she gave me a cookie once' },
        { text: '1791 ledger = births, weddings, a honey cake recipe and the founders\' signatures. it\'s history, not a treasure map. it\'s only worth money to a collector' },
        { text: 'the old bootlegger tunnels under Old Town connect half the cellars on that street. just saying' },
        { req: { hyp: 'h_smear' }, text: 'all fifty accounts just got deleted. at the same minute. funny how that works' },
        { req: { flag: 'ledger_returned' }, text: 'IT\'S BACK. Dr. Kessler posted a photo. and someone found an antiques dealer\'s laptop in a sewer. long story. good story' },
      ] },
    { id: 'barcode', board: 'cn', no: 4417630, title: 'the museum\'s 4000-year-old artifact has a BARCODE',
      op: { text: 'went to the museum downtown. "ancient artifact, 4000 years old". there is a barcode on the bottom. a BARCODE.' },
      posts: [{ text: 'ancient barcodes. checks out. they had supermarkets' }, { text: 'the curator told me it\'s "a replica". replica of WHAT anon' }, { text: 'there\'s a mud line along the wall of the closed gallery. perfectly level. "decorative". sure' }, { text: 'heard there\'s a room under the museum. the statue in the last gallery "points the way". pushes the way? idk' }] },
    { id: 'mothman', board: 'ufo', no: 4417655, title: 'tall owl in Avalon Woods (it had a coat)',
      op: { text: 'saw it over the visitor center. six feet. red eyes. coat. the ranger said "owl". i have never seen an owl wear a coat.' },
      posts: [{ text: 'the visitor center has a sign that says NOT A SECRET GOVERNMENT FACILITY. you don\'t put that on a normal building' }, { text: 'there\'s a hatch in the woods past the visitor center. NOT A BUNKER stenciled on it. someone is typing down there' }, { text: 'there\'s a grove behind a bush near the east path. stones in a circle. push the bush, find out' }] },
    { id: 'blackout', board: 'cn', no: 4416999, title: 'the Great Blackout of \'99 (megathread #41)',
      op: { text: 'October 9, 1999. 9 hours 9 minutes of darkness. every clock stopped at 3:33. City Hall promised a report. City Hall has been "closed for renovations" ever since.\nrules: no "it was aliens" without sources. no "it was nothing" without sources.' },
      posts: [{ text: 'my dad was a night guard at City Hall. he says the basement has an archive with every security tape from that night. "the Archivist" keeps them' }, { text: 'nobody was hurt. that\'s the weird part. a whole city goes dark for nine hours and nobody even trips' }, { text: 'WAVE 9 started its 3:33 dead air the week after the blackout. coincidence', req: { flag: 'read_deadair' } }, { text: '>the Archivist\nanon that\'s a guy who files paper. relax' }] },
    { id: 'lodge', board: 'cn', no: 4417002, title: 'what actually happens at the Lodge of the Level',
      op: { text: 'Old Town. no windows. "est. 1790". "members only". what do they do in there' },
      posts: [{ text: 'bake sale. every thursday. the lemon bars are life changing' }, { text: 'my grandpa was a member. he said it\'s mostly arguing about the bake sale' }, { text: 'the door guy said "you don\'t apply, you are noticed". i have been trying to be noticed for three years' }] },
    { id: 'overdue', board: 'lc', no: 4416800, title: 'the library has a book that\'s been overdue for 14 years',
      op: { text: 'librarian posted a list of the most overdue books. #1: "Secret Rooms of Old Avalon", checked out to someone in Elm Arms 4B. FOURTEEN YEARS.' },
      posts: [{ text: '4B is gonna get the death penalty' }, { text: 'the restricted section has a book with no title. if you pull it something happens. my cousin says. my cousin also says the moon is a projector' }] },
  );
  // mark reading the 3:33 thread (for a reply above)
  D.forum.threads.find(t => t.id === 'deadair').onRead = { set: 'read_deadair' };
  Object.assign(D.text, { heartp: 'You have collected a full heart from four pieces!', push: 'It moves!' });
})(typeof window !== 'undefined' ? window : globalThis);
