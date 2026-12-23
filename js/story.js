// Every case has one true link and one tempting one. Both open the way on; only one of them is fair to the people involved.
RH.story = {
  cases: [null,
    { name: 'THE PIGEONS ARE CHARGING', q: 'Why do eleven pigeons sit on one wire, every night, at 2:07?', all: ['pigeons', 'frost', 'ring', 'plate', 'hum', 'loft'], truth: ['frost', 'hum'], theory: ['pigeons', 'ring'],
      T: ['They’re warming their feet.', 'The wire is live. It runs from a substation that was switched off in 1999, and the pigeons found out before anyone else did.'],
      F: ['They’re drones, and this is where they charge.', 'It explains the ring, the stillness and the timing. It doesn’t explain the hot-water bottle in Gerald’s nest box, so you leave that out.'],
      next: ['Who’s still paying for the power?', 'Where does it go?', 'What happened on 19 November 1999?'] },
    { name: 'THE NUMBERS LADY', q: 'Who is the woman on WAVE 9 reading numbers to, every night at 2:07?', all: ['reel', 'sheet', 'cards', 'spiral', 'mug', 'mail'], truth: ['sheet', 'cards'], theory: ['spiral', 'mail'],
      T: ['It isn’t a code. It’s a rota.', 'Twelve numbers for twelve people clocking on. She tells them who’s at which post tonight, on the one signal that still reaches wherever they are.'],
      F: ['It’s mind control, and it’s working.', 'The spiral opens you up and the numbers go in. The letters prove it. They all sound grateful, which is suspicious, so you leave that out.'],
      next: ['Twelve people, working where?', 'Why a radio, and not a phone?', 'Who is number seven?'] },
    { name: 'THE LINE THAT NEVER OPENED', q: 'What stops at Platform 0 at 2:07?', all: ['rails', 'lunches', 'coats', 'times', 'poster', 'drawing'], truth: ['rails', 'lunches'], theory: ['coats', 'times'],
      T: ['It’s a staff train.', 'Twelve lunches go down every night and twelve empty bags come back. Whoever’s down there is alive, and one of them hates onions.'],
      F: ['It’s a ghost train.', 'Twelve coats, one ticket date, no way home. They died in the Blackout and they’re still commuting. You can’t think what ghosts want with sandwiches, so you leave that out.'],
      next: ['Why don’t they come up?', 'Who’s cooking?', 'Who kept your drawing?'] },
    { name: 'FLOOR 33', q: 'Who needs it this warm, on a floor that doesn’t exist?', all: ['skin', 'lamps', 'scripts', 'panel', 'menu', 'mirror'], truth: ['scripts', 'lamps'], theory: ['skin', 'mirror'],
      T: ['Not lizards. People who haven’t seen the sun since 1999.', 'The lamps are for their bones and the sand is for their feet. Somebody has been building twelve people a beach.'],
      F: ['Lizards.', 'A skin on a hook, and a mirror to put the face on in. The skin has a zip up the back, so you leave that out.'],
      next: ['Who’s been paying for the sand?', 'How far down does 33 go?', 'What’s so heavy that they can’t put it down?'] }
  ],
  clues: {
    pigeons: { t: 'Eleven pigeons', d: 'Same wire, same order, every night. They haven’t moved in an hour. One of them looks smug.' },
    frost: { t: 'The one bare wire', d: 'Every wire on Elm Street is white with frost except this one. It’s wet, and it’s warm enough to melt snow.' },
    ring: { t: 'Leg ring AV-207', d: 'A numbered tag on the biggest bird. Somebody issued this pigeon.' },
    plate: { t: 'Substation plate', d: 'ELM STREET SUBSTATION. SWITCHED OFF 20 NOV 1999. NO POWER PAST THIS POINT.' },
    hum: { t: 'The hum', d: 'Transformer 4 is humming, a flat B. Things that are switched off don’t hum.' },
    loft: { t: 'Nest boxes', d: 'Eleven boxes with painted names. GERALD. SISTER MARY. GERALD 2. There’s a hot-water bottle in Gerald’s.' },
    reel: { t: 'The clean reel', d: 'Dust on every tape in the racks but one. NIGHT, 11 MIN. Somebody handles it every day.' },
    sheet: { t: 'The numbers', d: '7, 12, 3, 9, 1, 4… It never goes higher than twelve. There’s a tick beside each one, and a time.' },
    cards: { t: 'The punch clock', d: 'Twelve cards. The station shut in 1999. All twelve were stamped tonight.' },
    spiral: { t: 'Sign-off card', d: 'The picture they end the night on. If you look at the middle for long enough, you miss your bus.' },
    mug: { t: 'Warm coffee', d: 'WORLD’S OKAYEST ENGINEER. It’s still warm.' },
    mail: { t: 'Fan mail', d: '“Dear Numbers Lady, I only sleep when you’re on.” There are hundreds of them, in one sack.' },
    rails: { t: 'Bright rails', d: 'Every rail down here is brown with rust except this pair. Steel only shines when something rolls over it daily.' },
    lunches: { t: 'Twelve lunches', d: 'Twelve paper bags with names in marker. One says NO ONIONS in handwriting that has stopped being polite.' },
    coats: { t: 'Lost property', d: 'Twelve coats. There’s a ticket in every pocket, all for the same night: 19 NOV 1999. None of them was used to go home.' },
    times: { t: 'The timetable', d: 'Every service has been painted out. Below the last one, in pencil: 2:07. It’s underlined twice.' },
    poster: { t: 'Opening soon', d: 'THE HARBOR LINE. OPENING WINTER 1999. Someone scratched the family’s eyes out. Someone else has drawn them back in, very carefully.' },
    drawing: { t: 'A child’s drawing', d: 'A man in a yellow hat, and a small person with rabbit ears. FOR DAD IN CASE ITS DARK. You drew this. You were six.' },
    skin: { t: 'Shed skin', d: 'Green, scaly and hollow. Size large. There’s a zip.' },
    lamps: { t: 'Forty heat lamps', d: 'Forty lamps over a dozen deckchairs. It’s thirty-four degrees in here. The sand is real.' },
    scripts: { t: 'Prescriptions', d: 'VITAMIN D, HIGH DOSE, REPEAT MONTHLY. Twelve patients. The first one is dated December 1999.' },
    panel: { t: 'The lift buttons', d: '1, 2, 3, 33. The last one has been pressed so often that the number’s worn off.' },
    menu: { t: 'Canteen board', d: 'WED: SOUP. THU: SOUP. FRI: ASK GIL. Underneath, twelve tally marks and a small drawn sun.' },
    mirror: { t: 'The mirror', d: 'Someone has written on it in lipstick: YOU STILL LOOK LIKE YOU.' }
  },
  wrong: ['The string goes slack. You had it, and then you said it out loud.', 'It holds for a second. Then you hear yourself explaining it to Dana.', 'No. Even the Burrow would move this one to Off-Topic.', 'It doesn’t hold. Two true things, sitting next to each other on a bus.', 'You follow it all the way round and arrive at your own shoes.'],
  threads: [
    { id: 'pig', from: 0, t: 'the pigeons on Elm Street are CHARGING', posts: [
      ['anon', '>be me\n>can’t sleep, 2:07 again\n>look out of window\n>eleven pigeons on one wire. same wire as last night. SAME ORDER\n>they don’t move. they don’t blink\ntheyre charging'],
      ['anon', 'pigeons don’t have eyelids'], ['anon', 'they do. three, actually'], ['anon', 'then why are they hiding it'],
      ['white_rabbit', 'nobody in this thread has been up to look.\nthe wire comes from the substation. the substation has been off since the Blackout.\ngo and put your hand near it.'], ['anon', 'who is this guy'], ['anon', 'he posts once a year. same night. always this street']] },
    { id: 'black', from: 0, t: 'Blackout of ’99: what we actually know (READ FIRST)', posts: [
      ['mod_carrot', '19 NOVEMBER 1999. The whole of New Avalon goes dark at 2:07 AM.\nIt comes back at 2:18.\nEleven minutes. That’s all we know. Everything else in this thread is a guess, including mine.'],
      ['anon', 'my nan says her kitchen clock ran backwards'], ['anon', 'my nan says that about her stairs'], ['anon', 'twelve people were reported missing that night. it was in the paper for one day'], ['mod_carrot', 'We’ve looked for that paper. The library copy has a rectangle cut out of it.'], ['anon', 'who cuts a rectangle that neatly'], ['anon', 'someone who’s paid to']] },
    { id: 'owl', from: 0, t: 'is it normal for your reflection to finish second', posts: [['anon', 'asking for a friend'], ['anon', 'no'], ['anon', 'depends how far away the mirror is'], ['anon', 'mine waves first. we have an understanding']] },
    { id: 'num', from: 1, t: 'WAVE 9 and the NUMBERS LADY. play it backwards', posts: [
      ['anon', 'WAVE 9 signs off at 2:07. then a woman reads numbers for eleven minutes\nplay it backwards and she says your name'], ['anon', 'she said Colin'], ['anon', 'is your name colin'], ['anon', 'it is now'],
      ['spiral_mum', 'It’s the spiral at the end that does it. My husband watched it and he bought a boat.'], ['white_rabbit', 'don’t play it backwards. write the numbers down, forwards, for a week.\nthen ask how many different ones there are.'], ['anon', 'thanks dad']] },
    { id: 'dana', from: 1, t: 'my friend posts here and I’m worried about him', posts: [['dana_nights', 'He hasn’t answered the phone since Tuesday. If you’re reading this: it’s Dana. Eat something. The phone box on Elm still works, I checked.'], ['anon', 'is she one of them'], ['anon', 'she told him to eat. thats exactly what they’d say'], ['dana_nights', 'I can see your post history, Gary.']] },
    { id: 'zero', from: 2, t: 'there is a Platform 0 and the train STOPS there', posts: [
      ['anon', 'closed station under Elm. never opened. my cousin worked on it\nthe train doesn’t stop\nat 2:07 it does'], ['anon', 'who gets on'], ['anon', 'nobody. thats the worst part. something gets OFF and its small and its in paper bags'], ['anon', 'organs'], ['anon', 'has to be organs'], ['white_rabbit', 'look at the rails.\nand if you find something of yours down there, take it. he won’t mind. he knows it by heart.'], ['anon', 'something of WHOSE']] },
    { id: 'sock', from: 2, t: 'why do half of us type the same', posts: [['mod_carrot', 'I ran the numbers on this board. Fifty accounts post only between nine and five, and never on a bank holiday.\nPigeon drones: started by one of them. Lizards: one of them. Organs: one of them.'], ['anon', 'so who are they'], ['mod_carrot', 'They all come from the same building. The door says BUREAU OF CONTINUITY.'], ['anon', 'why would the government make up lizards'], ['mod_carrot', 'What were you looking at before the lizards?']] },
    { id: 'liz', from: 3, t: 'GALLERIA FLOOR 33. they like it WARM', posts: [
      ['anon', 'the Galleria has three floors. the lift has a button for 33\nits HEATED. i touched the shaft door, it’s like a radiator\nyou know what likes it warm'], ['anon', 'cats'], ['anon', 'LIZARDS'], ['anon', 'cats would explain a lot too though'], ['anon', 'theres a guy who goes in every night in a full lizard costume'], ['anon', 'thats exactly what a lizard would wear'],
      ['white_rabbit', 'please be kind to Gil.']] },
    { id: 'bday', from: 3, t: 'white_rabbit: every post, in order', posts: [['mod_carrot', 'Somebody asked, so I collected them. One post a year, always tonight.\n2003: the pigeons\n2007: the numbers\n2011: the train\n2015: the lift\nThen he starts again.'], ['anon', 'it’s directions'], ['anon', 'to where'], ['mod_carrot', 'Down.'], ['anon', 'whats special about tonight anyway'], ['mod_carrot', 'No idea. It might just be somebody’s birthday.']] },
    { id: 'last', from: 4, t: 'it’s your birthday', posts: [['white_rabbit', 'thirty-three. press it and hold.\nbring a coat, it’s cold until it isn’t.\n\nyou don’t have to come. I should have said that every year.']] }
  ]
};
