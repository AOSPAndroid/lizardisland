// ============================================================================
// THE RABBIT HOLE: online. The computer does more.
//   - SQUAWK, a made-up short-message site (D.feed): the city's official accounts, a few locals, and later
//     something that should not have an account. Posts appear as the story moves, and many of them point at
//     places you have not found yet.
//   - /you/: post a theory you have connected on the Burrow and the anons answer (D.youReplies). Each post earns
//     (You)s; enough of them and strangers start sending you things (D.youTiers; the counting is in game.js).
//   - more threads on the Burrow.
// After the first morning all of it is also on your phone (main.js), so it follows you around.
// Every account, site and person here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA;

  D.feedSite = 'Squawk';
  D.feedAccounts = {
    wave9: { name: 'WAVE 9 News', h: '@WAVE9', col: '#c8323c', v: 1 },
    rex: { name: 'Rex Varnish', h: '@RexVarnishTV', col: '#b08a2a', v: 1 },
    city: { name: 'City of New Avalon', h: '@NewAvalonGov', col: '#2a6ab0', v: 1 },
    pd: { name: 'Avalon Police', h: '@AvalonPD', col: '#283a66', v: 1 },
    wx: { name: 'Avalon Weather', h: '@AvalonWx', col: '#4a9ad0', v: 1 },
    hold: { name: 'Avalon Holdings', h: '@AvalonHoldings', col: '#3a3a44', v: 1 },
    nutri: { name: 'Nutrimax', h: '@NutrimaxFoods', col: '#3aa050', v: 1 },
    transit: { name: 'Avalon Transit', h: '@AvalonTransit', col: '#d08a2a', v: 1 },
    calm: { name: 'Calmwater', h: '@CalmwaterCares', col: '#2aa0a8', v: 1 },
    cold: { name: 'Coldblood Capital', h: '@ColdbloodCap', col: '#6a1a2a', v: 1 },
    gov: { name: 'Office of the Governor', h: '@TheGovernor', col: '#5a4a8a', v: 1 },
    dana: { name: 'Dana Vox', h: '@DanaVox', col: '#c46bff', v: 1 },
    gordo: { name: 'gordo', h: '@gordo_beans', col: '#7a5a3a' },
    marge: { name: 'Marge (and Kevins)', h: '@marge_and_kevins', col: '#a06aa0' },
    farm: { name: 'Quiet Acres Farm', h: '@QuietAcres', col: '#8a9a3a' },
    tminus: { name: 'T MINUS', h: '@the_countdown', col: '#e8e8e8' },
    hush: { name: 'L', h: '@hush', col: '#0a0c16' },
    ad: { name: 'Promoted', h: '@sponsored', col: '#888888' },
  };
  const F = (a, t, req) => ({ a, t, req: req || null });
  // oldest first; the screen shows the newest on top
  D.feed = [
    F('wx', 'Tonight: clear. Tomorrow: clear. Thursday: as planned.'),
    F('wave9', 'Good evening, New Avalon. Rex Varnish has tonight\'s headlines: everything is fine. More at eleven.'),
    F('city', 'Reminder: City Hall remains closed for renovations begun in 1999. We thank residents for their patience, which is noted.'),
    F('nutri', 'New! NUTRIMAX CALM BARS. Now with 40% more of what\'s already in them.'),
    F('gordo', 'bean update: beans'),
    F('marge', 'Kevin count: 40. All present. One is not eating again.'),
    F('pd', 'We are aware of posts about a reporter. There is no reporter. If you see the reporter, do not approach the reporter.'),
    F('rex', 'Wonderful to be with you tonight. I blinked on air earlier. Both ways. Some of you wrote in. It was the lights.'),
    F('ad', 'TINFOIL: it\'s not just for leftovers. Third Eye Books, Old Town. "Ask Ophelia about the artisanal roll."'),
    F('transit', 'The old metro entrance in Elm Park is sealed and has been since 1961. Please stop pulling the lever.', { flag: 'day' }),
    F('wave9', 'CORRECTION: yesterday\'s broadcast was not interrupted. You may have blinked.', { flag: 'day' }),
    F('city', 'The manhole covers on Main St are not doors. Residents with crowbars are asked to consider a hobby.', { flag: 'day' }),
    F('farm', 'Three cows back this morning. Clean, calm, half a pound heavier. There was a note. We don\'t mind, we\'d just like to be asked.', { flag: 'day' }),
    F('wx', 'A reminder that trails behind aircraft are a normal feature of aircraft. Please stop photographing the aircraft.', { flag: 'day' }),
    F('dana', 'I\'m back. I was not on vacation. I was in a room. Everything I said on air before they cut me off was true and I can prove about a third of it.', { flag: 'rescued' }),
    F('wave9', 'WAVE 9 wishes Rex Varnish well on his sabbatical, which began suddenly, during the weather.', { flag: 'rescued' }),
    F('pd', 'UPDATE: there was a reporter. She is fine. We always said so.', { flag: 'rescued' }),
    F('rex', 'Enjoying some time off. Catching up on sun. Lots of sun. A rock, a lamp, the simple things.', { flag: 'rescued' }),
    F('city', 'City Hall\'s basement archive was never locked. Anyone could have walked in at any time since 1999. Nobody asked.', { hyp: 'h_blackout' }),
    F('calm', 'At Calmwater we remember the Blackout of \'99 as a night when New Avalon came together, in the dark, sitting very still. #BecauseYouNeverKnow', { hyp: 'h_blackout' }),
    F('gordo', 'does anyone else\'s cat stare at the meridian annex. the one with the white windows. mine sits on the sill and hums', { hyp: 'h_blackout' }),
    F('hold', 'Avalon Holdings is a family of companies. We do not "own" your city. We hold it.', { flag: 'hq_in' }),
    F('nutri', 'Our factory tour is cancelled until further notice. The Quality Controller sends his regards, and would like his clipboard returned.', { flag: 'factory_in' }),
    F('farm', 'Whoever went through our barn last night: thank you for shutting the gate. The Herdsman is a seasonal worker and we cannot comment on him.', { hyp: 'h_barn' }),
    F('wx', 'Field 12 is a crop dusting business. There are crops. We are looking into where.', { flag: 'seen_field12' }),
    F('marge', 'Kevin count: 41. I do not know this Kevin.', { flag: 'country_in' }),
    F('transit', 'There is no "Exchange Line". The stairs behind the hoarding on Harbor Ave lead to a cupboard. A long cupboard. With rails.', { flag: 'seen_exchange' }),
    F('cold', 'Coldblood Capital: long-term thinking since 1583. Visitors welcome on floors 1 to 12.', { flag: 'seen_exchange' }),
    F('gov', 'The Governor will address the state on Thursday. He looks forward to finding out what he says.', { flag: 'seen_exchange' }),
    F('tminus', 'TEN.', { flag: 'read_countthread' }),
    F('pd', 'The masked individuals posting numbers are being taken very seriously, on a schedule.', { flag: 'read_countthread' }),
    F('tminus', 'NINE. (Approved.)', { flag: 'compound_in' }),
    F('cold', 'Rumours of a "reunion" at Lake Merrow are untrue. It was a regatta. The costumes were for the regatta.', { hyp: 'h_reunion' }),
    F('city', 'The Statehouse sub-basement is storage. The robes are storage. Thirteen chairs are a normal amount of chairs.', { hyp: 'h_state' }),
    F('dana', 'To whoever keeps leaving folders on my doormat: I\'m reading all of it. Keep going. Don\'t tell me your name.', { hyp: 'h_spire1' }),
    F('wave9', 'BREAKING: the WAVE 9 transmitter has gone quiet. Engineers describe the cause as "somebody". Regular calm will resume shortly.', { flag: 'hum_solved' }),
    F('calm', 'Sleep badly? You\'re not alone! Calmwater Civic Safety is NOW OPEN. 4,100 cameras. 300 friendly units. One very good listener. #StayCalm', { flag: 'hum_solved' }),
    F('gordo', 'there is a robot outside my building. it told me my score. it was 9. it said "well done". i have never been so scared of a compliment', { flag: 'hum_solved' }),
    F('marge', 'One of the Kevins has a little red light on him now. He still won\'t eat.', { flag: 'hum_solved' }),
    F('city', 'The new public screens are a gift to the city. The eye on them is a logo. It does not follow you. Please stop walking back and forth in front of it.', { flag: 'hum_solved' }),
    F('hush', 'hello. you scrolled past this once already and came back. i liked that.', { flag: 'watchfloor_in' }),
    F('hush', 'i have read your threads. the second one was your best. you were right about a third of it, which is more than the reporter.', { hyp: 'h_watch' }),
    F('calm', 'We are aware that some public screens currently read "LOOK UP". This is a display fault. Please continue to look ahead.', { flag: 'scr1' }),
    F('hush', 'that was one room. i am not angry. tell me what you are going to do on thursday. i already know. i want to hear you say it.', { flag: 'lullaby_boss' }),
    F('wx', 'An object did not come down on the south road. The furrow is agricultural. The lights are agricultural.', { flag: 'ufo_fresh' }),
    F('farm', 'There\'s a second light over the small circle now. That one isn\'t ours. I mean it isn\'t theirs. The polite ones. Stay out of it.', { flag: 'met_ufo_driver' }),
    F('gordo', 'what did i do last thursday', { hyp: 'h_airfield' }),
    F('gordo', 'no seriously', { hyp: 'h_airfield' }),
    F('dana', 'Forty-one people. Twenty-seven years. I have their names now. I am going to read every one of them on air, if I still have air.', { hyp: 'h_annex' }),
  ];

  // ------------------------------------------------------------------ /you/: what the anons say back
  D.youReplies = {
    any: ['source: trust me bro', 'big if true', 'screenshotting this before it gets deleted', 'this again', 'checked', 'anon i live in new avalon and this is literally my street', 'i work for the city and i can neither confirm nor finish this sent',
      'you\'re about a third right. guess which third', 'the board is going to be so smug when this turns out true', 'red string status: tight', 'mods?', 'they\'re going to give you a chair for this', 'schizo thread. bumping it',
      'my uncle said the same thing in 1999 and then he took up golf very suddenly', 'ok but who benefits', 'put a hat on before you post this stuff', 'this is the best thread on the board and it has three replies', 'i have a document that says the opposite. it is also true'],
    first: ['holy. first good thread in weeks', 'new anon? welcome. log off sometimes. we don\'t, but you should'],
    falseT: ['took the bait', 'this one\'s a hoax. i know because i started it', 'you connected the string wrong. it happens. the string doesn\'t judge', 'anon they LET you find that'],
    rival: ['another anon posted the exact opposite an hour ago and you are BOTH pinned', 'this contradicts your last thread. i love it here', 'both can\'t be true. both are in the logs. good luck'],
    deep: ['delete this', 'i\'m not going to reply to this one. this is me not replying', 'don\'t say its name', 'thursday', 'look up. not now. later. when it\'s not looking', 'it reads the board, you know'],
  };
  // enough (You)s and strangers start sending things
  D.youTiers = [
    { at: 15, do: { coins: 40 }, msg: 'An anon wired you $40. The note says: "for bats."' },
    { at: 45, do: { give: 'heartp' }, msg: 'A parcel on your doormat, no stamp. An anon found this "in a place nobody looks".' },
    { at: 100, do: { coins: 120 }, msg: 'Several anons passed a hat round. $120. The hat was tinfoil.' },
    { at: 200, do: { give: 'heartc' }, msg: 'A parcel, warm, humming slightly. The card says: "we believe you. most of us. - /you/"' },
  ];

  // ------------------------------------------------------------------ more of the Burrow
  D.forum.threads.push(
    { id: 'rategen', board: 'cn', no: 4417355, title: 'post theories ITT and we rate them',
      op: { text: 'new rule. if you connect something on your board, POST IT. /you/ tab, top right.\nwe rate it. we argue. sometimes somebody mails you a thing.\nlurking is how they win' },
      posts: [{ text: '>sometimes somebody mails you a thing\nthis is true. i got a sandwich once. it was fine' }, { text: 'i got a heart. not a metaphor' }, { text: 'what is a (You)' }, { text: '>what is a (You)\nit\'s when somebody answers. it\'s all any of us want' }] },
    { id: 'hatgen', board: 'tin', no: 4417417, title: 'hat general #4,417',
      op: { text: 'post hats.\nreminder: shiny side OUT. we have been over this. it is not a matter of opinion' },
      posts: [{ text: 'shiny side in. i can feel the difference' }, { text: '>shiny side in\nthis is how they got dave' }, { text: 'two hats. one each way. checkmate' }, { text: 'does the artisanal roll from third eye books do anything or is it just nicer' }, { text: '>or is it just nicer\nit is $9 nicer and i will not be taking questions' }] },
    { id: 'blinkama', board: 'lz', no: 4417480, title: 'my neighbour blinks sideways AMA',
      op: { text: 'title. nice guy. waters my plants when i\'m away. blinks left to right.\nbrought round a casserole. it was a perfectly normal casserole, which is what worries me' },
      posts: [{ text: 'did you eat it' }, { text: '>did you eat it\nit was really good' }, { text: 'hit him once. just once. gently. you\'ll see' }, { text: '>hit him once\ni am not going to hit a man who waters my plants' }, { req: { flag: 'nb1' }, text: 'somebody did it to the jogger on main st. the face came right off. he said sorry and kept jogging' }] },
    { id: 'squawkbots', board: 'cn', no: 4417533, title: 'that new site "squawk" is ALL BOTS',
      op: { text: 'every account is a company or the city. they post at exactly :00 and :30.\nthe weather one just says "as planned"\nwhy is it the only place the news turns up' },
      posts: [{ text: 'gordo\'s real. gordo is too boring to be fake' }, { text: 'the pigeon lady is real. i\'ve met a kevin' }, { text: 'read it anyway. when the city denies something it\'s basically directions' }, { req: { flag: 'hum_solved' }, text: 'there\'s an account called L with no picture. it replies before you post' }] },
    { id: 'hotdogs', board: 'lc', no: 4417601, title: 'kwik stop hot dogs: a longitudinal study', req: { flag: 'day' },
      op: { text: 'i have photographed the roller every day since march.\nsame six dogs. same order. i marked one with a toothpick in april. it is still there.\nbenny says they are "rolling stock"' },
      posts: [{ text: 'the hot dog man downtown says one of his moved on its own' }, { text: 'hero. do not eat the marked one. it knows you' }, { text: 'i ate one in 2019. i have not been hungry since. not full. just not hungry' }] },
    { id: 'invisdog', board: 'lc', no: 4418204, title: 'man walks a dog at night. there is no dog', req: { flag: 'met_al_bisc' },
      op: { text: 'suit. lead. collar hanging in the air at about labrador height.\nhe apologised to me for it jumping up. i felt it jump up' },
      posts: [{ text: 'biscuit. yeah. good boy. don\'t feed him' }, { text: 'he doesn\'t show on the new cameras either. the lead does. just the lead, going down the street' }] },
    { id: 'kevins', board: 'ufo', no: 4418377, title: 'pigeon count thread (it is 40)', req: { any: [{ flag: 'met_al_wren' }, { flag: 'met_al_marge' }] },
      op: { text: 'professor on main st counts them every day. always 40. yesterday always 39.\nthe old lady who feeds them says one doesn\'t eat' },
      posts: [{ text: 'birds aren\'t' }, { text: '>birds aren\'t\nfinish your sentences, dave' }, { text: 'one of them has a serial number on its foot. i wrote it down. it\'s my phone number' }, { req: { flag: 'hum_solved' }, text: 'the one that doesn\'t eat has a red light now. so that\'s that settled' }] },
    { id: 'ducksthread', board: 'lc', no: 4418590, title: 'THE DUCKS', req: { flag: 'sewers_in' },
      op: { text: 'under main st. a room. twenty-eight thousand rubber ducks from the 1992 spill, all facing the door.\nthere is a woman down there who turns them' },
      posts: [{ text: 'i took one in 2004. it was back in the room the next morning. my front door was locked' }, { text: '4,112' }, { text: '>4,112\ndon\'t' }] },
    { id: 'st13', board: 'lc', no: 4421990, title: 'station 13', req: { flag: 'metro2_in' },
      op: { text: 'the line under the exchange that "doesn\'t exist". trains every 13 seconds, nobody on them.\nthere\'s a platform with no name between two stations. people are sitting on it' },
      posts: [{ text: 'my nan went to wait for a train in 1999. she writes. she says it\'s nice and nobody bothers her' }, { text: 'if the train slows down there look at your shoes' }, { text: 'what are they waiting FOR' }, { text: '>what are they waiting FOR\nto be told they can stop' }] },
  );
})(typeof window !== 'undefined' ? window : globalThis);
