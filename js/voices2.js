// The far places: 1707, 1887, 1999, 2207, the undergrounds, the lands and the dungeons. What people there say as you learn more. Written with node rh/w/voices2/make.js (English and French side by side in its src/): don't edit the lines here.
//   people with a name have RH.voice lines (js/voices.js). Everybody else shares a pool with the place they're in
//   the first time you talk to somebody it's their own words, unless you know too much. If that was only talk, ours come in turn with it; if it was a question, a shop or a job, they're left alone
//   T('bun', line): a piece of something you can follow from 1707 to 2207. Three pieces, and somebody joins it up: J('bun')
(() => {
const V = RH.voice; if (!V) return; const S = () => RH.S, F = () => RH.S.f, FAR = () => { const s = S().far ||= {}; s.t ||= {}; s.p ||= {}; s.m ||= {}; return s; };
const T = (k, l) => { let id = null; return () => { id ??= RH.W.id; const o = FAR().t[k] ||= {}, w = spot(null) || id; if (!o[w]) { o[w] = 1; RH.save(); } return l; }; }, J = (k) => { const o = FAR().t[k] || {}; return !!o[spot(null) || RH.W.id] && Object.keys(o).length >= 3; }; // the piece from here has to be one of them
const PO = {
a1707: { 0: [
  'That yellow thing round your neck. Is it a warning?|YOU: It’s a scarf.|What’s it a scarf OF?',
  'We had a stranger last year as well. He wanted change. We gave him a different hat.',
  'My pig’s lain down facing north. That’s either snow or you.',
  'I’ve nothing against progress. I saw some once. It was going the other way.'], 1: [
  'You’ll be fourth floor.|YOU: How do you know that?|I don’t even know what a floor IS, love. It’s only what the hens have been saying.',
  'Beans, was it, this morning? On burnt bread?|YOU: …It was, actually.|Then the barley’ll be late.',
  'They’ve written you down as a comet. It was that or a cow.'], 2: [
  'We’ve a rhyme about you. The little ones skip to it.|YOU: How does it go?|It goes “two, nought, seven”, and then they stop skipping. I’ve never cared for the end.',
  'I dreamt I was in a long white barn. Everybody was lying down. It was ever so tidy.',
  'My cousin had a dream. A long white barn.|YOU: Everybody lying down.|…That’s right. She said there was one bed with nobody in. She said it was still warm.',
  { l: 'Are we dead, where you come from?', a: [['You are, yes.', 'Ah. Was it a good turnout?'], ['You’re… busy.', '*It gets passed back along the lane. “We’re busy.” You can hear how pleased they are.']] }], 3: [
  'We keep your day here. It’s only a small one. There’s a cake, and nobody’s allowed to say why.',
  'You were no trouble. I’ll say that to anybody who asks.|YOU: I’m still here.|That’s only how it looks from the front.',
  'We’d stopped talking before you came round the corner.|YOU: Why?|We’d got to the bit where you come round the corner.'], 4: [
  'The pig’s lain down again. It’s facing you, this time.|YOU: What does that mean?|He won’t get up. He says not till you do.',
  'We always knew you weren’t a sign, love. Signs don’t look that tired.|YOU: What am I, then?|You’re what it was a sign OF.|*A hand on your sleeve.|You seem ever so nice.',
  'Thank you for having us.|YOU: Having you where?|*Everybody in earshot’s looking at their feet.|Well. Just generally.'] },
a1887: { 0: [
  'Are you from the gas?|YOU: No.|The water?|YOU: No.|Then I’m in! Hello!',
  'I don’t owe you a penny.|YOU: I know.|That’s what the last one said, and I paid HIM.',
  'It’s a wonderful age. You can have anything you like delivered, so long as it’s coal.'], 1: [
  'It’s 4B, isn’t it, for the milk?|YOU: Who told you that?|It’s on the slate. There’s a hundred and twelve years owing, and I only opened this week.',
  'You’ve had your pocket picked.|*You check. It’s all there.|Not YET. I’m only being neighbourly.',
  'You’ve a face I know off a receipt.'], 2: [
  'It’s paid.|YOU: What is?|Whatever you’ve come about. A gentleman settles up for you, every nineteenth. Lovely shoes.',
  'A man gave me a shilling once, to forget something. On the pier.|YOU: To forget what?|He got his money’s worth.',
  'A man gave me a shilling to forget something. On the pier.|YOU: Somebody else told me that.|…Did they get a WHOLE shilling?',
  'You said that the other day.|YOU: I haven’t said anything.|That’s it. That’s what you said.'], 3: [
  'We had a whip-round for you. I put in a button. We didn’t know what you’d want.|YOU: What was it for?|Flowers, in the end.',
  'You were always good for the money. I said so to the man who came to measure.|YOU: To measure what?|Well. It wasn’t the curtains.'], 4: [
  'Are you from the gas?|YOU: No.|The water?|YOU: No.|…Oh. Then it’s the other thing.|*A long breath.|Give me a minute. I’ll get my coat.',
  'The bill’s come. It’s in your name. I’ve gone through it twice to see what it’s FOR.|*It’s itemised. STREETS. WEATHER. PEOPLE, VARIOUS. ONE MOON.|I’m on it, look. I’m tuppence.',
  'Don’t settle up. That’s my advice. So long as you owe somebody, they’ll keep the lamps lit.'] },
a1999: { 0: [
  'Lovely day. They say it’s going to last.',
  'Have you got a video out? You want to get it back. They charge you for every day.',
  'I’m on a diet. I start Monday.'], 1: [
  'You’re from the flats, aren’t you? You’re the image of that lady on the fourth.|YOU: That’s my mum.|Get away. She’s got a little one. Same eyes. Same scarf.',
  'I set the video for tonight. It asked me when to stop. I just left it.',
  'It’s ever so safe round here. You could leave your door open.|*Every door in the street’s open. You hadn’t noticed.'], 2: [
  'YOU: Excuse me, have you got the—|Six minutes past.|YOU: I was going to say—|“—time, please.” You’ve such nice manners. Every time.',
  'I left the iron on once. I went all the way back, and it was off. I’ve never been so happy.',
  'I left the iron on once. I went all the way back, and it was off.|YOU: You’ve never been so happy.|…I’ve not told anybody that. I was SAVING it.',
  'They’re counting down to something on the telly tonight. I said, what happens at nought? My husband said don’t be like that.'], 3: [
  'Don’t tell me. Whatever it is. You’ve got a face like a telegram. Let me finish my ice cream.',
  'I keep going to say “see you tomorrow”, and it won’t come out. It’s like when you can’t sneeze.',
  'We were all ever so fond of you.|YOU: You’ve only just met me.|Have I? It’s Friday. You lose track.'], 4: [
  'I keep thinking about Monday. I’d such a nice Monday planned.|*The ice cream’s all down one sleeve. Nobody’s wiped it.|I was going to have a grapefruit.',
  'I took my video back. I ran. I said, how many days do I owe you?|YOU: What did he say?|He looked it up. He said, “None. There aren’t any more.” I said, what, tapes?',
  'Is it tonight?|YOU: Is what tonight?|*You’ve never been asked anything so nicely.|It’s only that I’ve got washing out.',
  { l: 'You’re from after, aren’t you. What’s it like?', a: [['It’s quiet.', 'Oh, good. It’s been murder, with the roadworks.'], ['It’s still Friday.', 'What, always? The kids’ll be made up.|*The smile stays on. It takes a long time to work out it can stop.']] },
  'It was nice, though, wasn’t it? Say it was nice.|*The sun’s out. Somebody’s laughing. You can smell cut grass.|There. You don’t have to cry, love. It’s only an afternoon.'] },
// the same people, now: they've been given a card to say, and they've read it
nights: { 0: [
  'Good evening. I’m having a nice time. It’s on the card.',
  'I’ve been on since Tuesday.|YOU: Which Tuesday?|Yes.',
  'Ha ha ha.|YOU: What’s funny?|*A look at the back of the card.|I’m early.'], 1: [
  'My feet are asleep. I’m ever so jealous of them.',
  'I’m told I show promise. It’s at standing.',
  'They said would I mind nights. I said yes. They put me down for nights.'], 2: [
  'A lady tells me what to say. She’s in here.|*One finger goes to the earpiece.|She says hello. She says it in your voice.',
  'We had a day off once. We all stood in the park.',
  'We’ve not had this conversation. She says that’s fine. You can go on having it.'], 3: [
  'We stopped before you came round the corner. We were practising you.|YOU: Practising WHAT?|The walk. It’s the left shoulder. None of us can do the left shoulder.',
  'They’re getting something in, they say. To replace us. It won’t need shoes.|YOU: When?|Oh, not for ages.'], 4: [
  'I’m to say that you’re safe.|*The earpiece comes out, just for a second.|I’ve never been told to say it to anybody who was.',
  { l: 'I’m not supposed to ask. When you’ve gone, do we get to sit down?', a: [['Of course.', 'Thank you. I’ll tell my feet.'], ['I don’t know.', 'That isn’t on the card.|*Out comes the card. It gets written on it.']] }] },
bot: { 0: [
  'Good evening. I am having a nice time. It was booked for eight, but I have brought it forward.',
  'I am walking my dog.|YOU: You haven’t got a dog.|I am walking. The dog is to follow.',
  'I have a hobby. It is standing. I am told I show promise.',
  'Ha ha ha.|YOU: What’s funny?|Nothing yet. I am early.'], 1: [
  'You make your tea too hot, and then you forget it. I have made you one. I have forgotten it for you.',
  'You have not slept well since 1999. This is not a criticism. We have all signed the card.',
  'I have your handwriting. It was the nicest one.'], 2: [
  'Shall we do the one where you say “who are you”?|YOU: Who are you?|Thank you. I like that one.',
  'When I was a boy I fell out of a tree.|YOU: You were never a boy.|No. It was issued. I am very attached to it.',
  'When I was a boy I fell out of a tree.|YOU: The other one said that.|There was one tree. We share it.',
  'We have not had this conversation. That is approved. You may go on having it.'], 3: [
  'We stopped before you came round the corner. We were practising you.|YOU: Practising WHAT?|The walk. It is the left shoulder. None of us can do the left shoulder.',
  'You were very much loved. It is in the brochure.',
  'Please do not be sad here. It is allowed. It is only that somebody has to come and match it.'], 4: [
  'I am required to say that you are safe.|*It leans in. It turns its own volume down.|I have never been required to say it to anybody who was.',
  'Ha ha ha.|YOU: What’s funny?|*It looks at you for some time.|You were. We got it in the end. Thank you for your patience.',
  'I am walking my dog.|*There’s a lead. It’s pulling. There’s nothing on the end of it.|He has followed. I am so pleased. He says he knows you.',
  { l: 'I am not supposed to ask. When you have gone, do we go on?', a: [['Of course.', 'That is the approved answer. Thank you for not reading it off the card.'], ['I don’t know.', 'That is not on the card.|*It gets the card out. It writes it on.']] }] },
ducts: { 0: [
  'You can tell you’re from upstairs. You stand as if there was going to be a chair.',
  'We had a birthday down here once. Everybody got a go of it.'], 1: [
  'You’ve a scar on your knee. Left one. Off a wall.|YOU: How d’you know that?|We did you at school.',
  'You’re shorter than your chapter.'], 2: [
  'My nan said you’d be kind, and you’d be late, and you’d touch your ear when you were lying.|YOU: I don’t do that.|*You take your hand off your ear.',
  'There’s a story about a man who went up and asked them to turn it down a bit. They said yes. It’s a very short story.',
  'There’s a story about a man who went up and asked them to turn it down a bit.|YOU: They said yes.|…We stop before that, for the little ones.'], 3: [
  'Nobody blames you. We took a vote. It was ever so close.',
  'We had a minute’s silence for you, every year. Then somebody asked what year it was. So now it’s just the one long one.'], 4: [
  'Nobody blames you. We took another vote.|*Nobody’s looking at you. The whole tunnel’s not looking at you.|It wasn’t close.',
  { l: 'If you’d the chance to go back and do it differently, would you?', a: [['Yes.', 'You do. That’s the trouble. You’re ever so thorough.'], ['No.', 'That’s what it says you said. And then it says “but”.']] },
  'Take a blanket. I know you’re not cold.|YOU: Then why?|You’re cold in the book.'] },
metro: { 0: [
  'Mind the gap.|YOU: Which gap?|It’s not a public one.',
  'I’ve a ticket to anywhere. It’s no good. They want to know WHERE.'], 1: [
  'They read out your name before. “Would the passenger please.” That was all. Just “please”.',
  'This one’s not stopping.|YOU: Which one?|*A train goes through. You’re on it. You’re reading.|That one.'], 2: [
  'You’ve left your bag.|YOU: I haven’t got a bag.|You will have. It’s got sandwiches in. Don’t have the egg.',
  'Everybody gets on tired and gets off rested, and I’ve never once seen what’s in between.'], 3: [
  'They’ve put a plaque where you stand. It’s ever so tasteful.|*You look down. You’re stood on it.',
  'He was always on this platform. He’d a nice face. He never got on.'], 4: [
  'The last train’s gone.|YOU: When’s the next one?|*They look at you as if you’d asked for more sky.|It was yours, love. We all waved.',
  'Mind the gap.|YOU: Which gap?|*They point at you. Then a bit to the left of you.|It’s the bit where they’ve not joined you up.'] },
us: { 0: [
  'It’s the same street, you know. It’s just the one they put the other one on.'], 1: [
  'We’ve kept your house nice.|YOU: I’ve never lived down here.|No. That’s why it’s so nice.',
  'We heard you moving about. Up and down, up and down. We used to say, he’s got a lot on.'], 2: [
  'Your tea’s still on the table. We put a saucer on it.|YOU: Since when?|It’s a good saucer.',
  'Post came for you. We’ve got it all in the bath.|YOU: Who’s it from?|You’ve ever such neat writing.'], 3: [
  'We had your room blessed. Nobody’d died. It was only going spare, and there was a man.',
  'Somebody’s been sleeping in it. We don’t mind. He’s very quiet. He’s got your slippers.'], 4: [
  'He got up this morning. Him in your house. First time.|YOU: What did he do?|He stood at the window till it was time to be you.',
  'You can come home now. It’s all been done as you like it.|*You can see a light from here. It’s your lamp. It’s your shadow.|Only don’t knock. It upsets him.'] },
ue: { 0: [
  'I’m on my way back.|YOU: From where?|I’ve not been yet.',
  'It’s left at the end, and then left at the end. You can’t get lost. I’ve tried.'], 1: [
  'You sent your mum one on the nineteenth. “I’m eating properly.”|YOU: How do you—|It took two of us to lift it.',
  'We’ve a shelf for you.|YOU: A shelf?|Well. It’s a wing.'], 2: [
  'One came for you today. Return to sender. “It was nothing personal.”|YOU: Who sent it?|It’s got a hat on the stamp.',
  'I’ve met you coming the other way. You didn’t say hello. You looked like you’d had news.'], 3: [
  'Don’t go round again, love. The one before you looked worse than you, and the one before him was crying.',
  'There’s one we’ve never opened. It’s from everybody, and it’s to you. It hums.'], 4: [
  'We opened it. The big one. It’s only four words.|YOU: What does it say?|“You’ll be home soon.”|*Nobody’s sorting. Nobody knows which pile.',
  'You’ll be all right.|*It drops out of the pipe a second later, still warm. Somebody puts it in the KIND sack without looking at you.'] },
uw: { 0: [
  'Oh, it’s you! You look rough. You looked lovely this morning.',
  'He does it with his shoulders back. I’m only saying.'], 1: [
  'Did you get the promotion?|YOU: What promotion?|…No. No, you’d be the other one.',
  'You owe me four pound. No. HE owes me four pound. You owe me an apology.'], 2: [
  'He asks after you, you know. Him with your face. He says are you eating.|YOU: What do you tell him?|He writes it down either way.',
  'He was in before. He had your coat on. It fits him.'], 3: [
  'Your mum’s ever so pleased with him.|*It’s said quite kindly.|He rings her Sundays.',
  'We were asked which of you to keep. Nobody wanted to be the first to say.'], 4: [
  'He came down crying. Him with your face. He said, I’ve done everything right, and she still looks past me at the door.',
  'He’s asked if you’d swap back.|YOU: What did you say?|I said I’d not seen you. I said it to both of you.'] },
uf: { 0: [
  'It’s nice down here. It’s roomy. That’s because of the ones who’ve gone up to look.',
  'We have a barbecue, Sundays. We don’t light it. We stand round.'], 1: [
  'Is it over?|YOU: Is what over?|…Nothing. Have a gherkin.',
  'We say it’s nice. You say it’s nice back. That’s how the air stays in.'], 2: [
  { l: 'Say it’s sunny up there. You don’t have to mean it.', a: [['It’s sunny.', '*It goes round the whole level. Somebody claps. Somebody asks what factor.'], ['It’s 2:07.', '*Nobody says anything. Then somebody says “in the AFTERNOON?”, and you haven’t the heart.']] },
  'We have a drill. Everybody goes quiet and thinks of a garden. I’ve only got the one garden. I’m wearing it out.'], 3: [
  'You were ever so good to us. You always said it was nice.|YOU: I’ve only been the once.|That’s what was good about it.',
  'We know, love. We’ve known since the second week. It’s only that Des was so pleased with it.'], 4: [
  'It’s nice.|*It’s nothing like how they used to say it.|It’s nice. It’s nice. You’ve to keep it going while the others sleep.',
  'We’ve voted to stay down. It wasn’t about up there. It’s that we’ve got people down here now.'] },
uh: { 0: [
  'I’m a secret. Don’t look at me. Well, you can look, but be surprised.',
  'It’s need to know, down here. I don’t know what I need.'], 1: [
  'Your form’s in.|YOU: I haven’t filled in a form.|You’ve lovely handwriting. You’ve gone over the lines at the end.',
  'It says here you’re not here. I’m not one to argue with a stamp.'], 2: [
  'Under NEXT OF KIN you’ve put everybody.|YOU: I never.|You were in a rush. You were being chased, it says.',
  'We’ve got a file on you. It’s mostly you asking if we’ve got a file on you.'], 3: [
  'We closed your file. There was a little do.|YOU: Why was it closed?|It’s what you do with a file, when there’s nothing left to put in.',
  'REASON FOR LEAVING. You’ve left it blank. They all do. We put “personal”.'], 4: [
  'I found my own form.|YOU: What does it say?|It’s in your writing.|*They fold it up very small.|You’d put that I was nice.',
  'We are the government, you know. Up there’s only for show. And we’ve been thinking of ringing somebody.'] },
un: { 0: [
  'Do you want to be in the paper? It’s a slow night. You’d only have to fall over.',
  'I do the horoscopes. I do one, and then I move the words round.'], 1: [
  'You were on at ten. After the weather.|YOU: What did I do?|You WERE the weather. “Unsettled, moving in from the fourth floor.”',
  'Tomorrow’s is done. You’re on page five. It’s a good photo. You’re looking up.'], 2: [
  'We’ve a drawer with everybody in. For when they’re needed.|YOU: Am I in it?|You’ve got a drawer.',
  'Say something.|YOU: Like what?|“Like what”. Lovely. That’s the headline. It was going to be that anyway.'], 3: [
  'We ran yours last week. It was very moving. Then somebody noticed you’d gone past the window.',
  'We’ve only got the nice photo of you. You’d want to start pulling faces.'], 4: [
  'There’s no news.|YOU: That’s good, isn’t it?|*They’ve got tomorrow’s in their hands. It’s blank. It’s blank all the way through.|We thought it was the ink.',
  'I made you up, you know. For page five. “Local lad asks question.” I needed forty words.|*It’s hard to say who’s more frightened.|I’d no idea you’d be tall.'] },
ug: { 0: [
  'I’m on nights. I’ve been told what days are. They sound busy.'], 1: [
  'Two oh seven. There you are. You’re between a chair and a lamp.|YOU: On what?|It’s only alphabetical.',
  'They said you’d come by. They said you’d say “who said?”|YOU: Who said?|Well, there you are.'], 2: [
  'There’s a tick by your name. There’s a tick by everybody’s. Yours is in pen.',
  'I dreamt I was in a long white barn.|YOU: Everybody lying down.|…You’ve been talking to upstairs.|YOU: I’ve been talking to 1707.'], 3: [
  'You’ve been crossed off.|YOU: What does that mean?|I expect it means you’re done. It’s a very neat line. Somebody took care.',
  'You were on the good list. I’d like you to know that. There was a good list.'], 4: [
  'I read to the end of the list. You’re not supposed to.|YOU: What’s at the end?|You again. And then it says “from the top”.',
  'We’re all on it now. I went and looked.|*A finger, going down a column.|I’m between you and a lamp. It’s nice. I thought I’d be on my own.'] },
uv: { 0: [
  'Don’t lean on that.|YOU: Why not?|I’m leaning on it.',
  'It’s a big responsibility, holding things up. I do Tuesdays.'], 1: [
  'It dips a bit when you walk over. We don’t mind. We know you by it.',
  'When you jump, we lose a shelf.'], 2: [
  'I went to look at what’s holding it up. I thought, pillars.|YOU: What was it?|It’s a sort of a hum.',
  'It goes up when you’re asleep. Everything. About an inch. It has a rest.'], 3: [
  'You were the one holding it up, you know. You never complained.|YOU: I still am?|*Something creaks.|Don’t think about it. That’s the main thing.',
  'Stand up straight, there’s a love. There’s people on you.'], 4: [
  'We worked out the sums.|YOU: And?|It shouldn’t stay up. There’s nothing under it. There’s just you, thinking there is.',
  'Don’t look down.|*You look down. It’s floor.|Thank you. That was very kind of you. Do it again tomorrow.'] },
ua: { 0: [
  'Have you packed your bag yourself?|YOU: I haven’t got a bag.|Has anybody asked you to carry it?',
  'I lost my husband in Arrivals. I’ve got a ticket for him. It’s a raffle ticket, but it’s a system.'], 1: [
  'Somebody’s handed you in.|YOU: I’m here.|That’s what makes it so convenient.',
  'Is this yours? It’s a wet glove. It’s got 4B sewn in.'], 2: [
  'You get ninety days, and then you go to auction.|YOU: How long have I been here?|There’s been a bid.',
  'We ask people to describe it, before they get it back. A lady described you. She got the eyes right.'], 3: [
  'Nobody came. It’s nothing you did. It’s a hard place to park.',
  'She rings every nineteenth. The lady who described you. We say we’re still looking. You’re stood right there. It’s policy.'], 4: [
  'You’ve been claimed.|YOU: By who?|They didn’t leave a name. They left forty signatures.|*It’s the same signature.',
  'We looked up where you were found. You’d want to sit down.|YOU: Where?|It says “here”. It says “here, crying, holding a balloon”. It says 1999.'] },
uc: { 0: [
  'It’s only a leak.|YOU: Where’s it from?|The sea.|YOU: ALL of it?|Well, it’s early days.',
  'Don’t drink that. It’s been in Parliament.'], 1: [
  'You had a bath on Tuesday.|YOU: How do you know?|It came through here. It had your hair in it. It was humming.',
  'In. Out. You’re doing it as well now. Sorry. You’ll be stuck with that till bedtime.'], 2: [
  'It’s started breathing when you do.|*You hold your breath.|*It waits.',
  'Everything anybody’s ever said down a plughole comes out here. You’d be surprised. It’s mostly “hello?”'], 3: [
  'You breathed your last here, more or less.|YOU: When?|It was only the last ONE. You had another straight after.',
  'It’s slower than it was. We’ve not told anybody. We tap the glass, and it has a big one.'], 4: [
  'It stopped, before. For a minute. All of it. Nobody down here made a sound.|YOU: What happened?|You were on the stairs. You’d stopped to tie your lace.',
  'Breathe in.|*You do. The whole wall comes with you.|Now you see why we don’t like you running.'] },
ui: { 0: [
  'It’s very good air, this. It’s from a place that didn’t need it.'], 1: [
  'You use a lot of it, you know. We’ve got a chart. You go up at 2:07.'], 2: [
  'That last breath was mine.|YOU: Sorry.|It’s all right. It was yours before that.'], 3: [
  'We’ve put some by for you. In a jar. It’s from when you were laughing.'], 4: [
  'We turned it off, last week. The air. To see.|YOU: And?|*Everybody’s looking anywhere but at you.|You’re the only one who coughed.'] },
um: { 0: [
  'You’re young.|YOU: I suppose.|What did you PAY?',
  'I’m having my knees done. Not by anybody. They’re being done over there.'], 1: [
  'We’ve a pint of yours in the fridge.|YOU: I’ve never given blood.|You’re very generous when you’re asleep.'], 2: [
  'I’ve been forty-one since before the war.|YOU: Which war?|It’s not on yet.',
  'You’ve not aged a day, have you? Go on. Which day?'], 3: [
  'You went so young. Every time.'], 4: [
  'We’re not old, you know. We’re late. There’s a man at the door with a list, and he’s so polite, and he’s been there since 1961.',
  'Swap?|YOU: Swap what?|*A very old hand, quite warm, on yours.|You get to stop. I get to find out what you find out. No? They all say no.'] },
isle: { 0: [
  'You’ll be here for the hand.|YOU: What hand?|*They look at each other. They look at the sea.|You’ll be here for the BIRDS.',
  'We don’t say it here. The word. We say “not today”, and then we have to do it tomorrow.'], 2: [
  'Everybody on the mainland says yes to everything. You can hear it when the wind’s right. It sounds like a tap.',
  'We light a lamp for you. We don’t know which boat you’ll be on, or if you’ll be in it.'], 4: [
  'It said it again last night.|YOU: Said what?|You’d know. It’s your voice.',
  'You could stop here. There’s a room. Nobody’s ever asked before, we’d have to find the sheets.'] },
ud: { 0: [
  'They’re only shy. You’d be shy, if you’d been worshipped.'], 2: [
  'They asked me if you were coming. I said, who? They did your walk.'], 4: [
  'They want to give it all back. The steps, the turnips, everything. They think it’ll help.|YOU: Help what?|They’ve got their hands over their eyes. They’re not being polite any more.'] },
cairo: { 0: [
  'Everything here’s four thousand years old, bar me. I’m sixty. I’ve just been stood in the sun.',
  'You want to see it at sunset. They only do the one take.'], 1: [
  'Yours is coming along.|YOU: My what?|*They hold a hand out flat, at about knee height.|You’ve got the bottom row.'], 2: [
  'They’ve asked what you’d like in with you. I put a kettle.|YOU: In where?|You can’t take it WITH you. That’s why you put it in first.',
  'The cats know you. That’s either very good, or it’s the other one.'], 3: [
  'We did your face. It’s very like. We gave you a bit more chin, for the ages.',
  'You’d a lovely send-off. The barge got stuck, and everybody laughed. You’d have laughed.'], 4: [
  'It’s finished. Yours. They put the last one on this morning.|*You look. There’s a new one. There’s a light on, in the top.|You’re not to rush. It’ll keep. That’s all it does.',
  'The door only shuts from outside. I said, who’s going to be outside? They stopped hammering.'] },
nothing: { 0: [
  'You didn’t see me.|YOU: I can see you now.|No, that’s my break.',
  'There’s nothing here. I should know. I’ve got to dust it.'], 1: [
  'Nobody’s been asking about you. I’d like you to know I told them nothing.'], 2: [
  'We deny you.|YOU: You deny it?|No. You. We had the meeting Thursday.',
  'You’ve got clearance. I looked. Yours goes up higher than the ladder.'], 3: [
  'We’ve nothing left of you. Officially. I kept a button. Don’t tell them there’s a button.',
  'They shot your one-small-step last week. You weren’t needed. It’s from behind.'], 4: [
  'I’m allowed to confirm something.|YOU: What?|*They look at the card. They turn it over. They look so relieved.|You. You’re confirmed.|*The lips keep moving a while. “So who’s denying us?”'] },
edge: { 0: [
  'You want a coat on. It’s not the cold. It’s so the cold knows where to stop.',
  'We get a lot of people come to see if it’s true. They have a sandwich, and they say well, there you go.'], 1: [
  'Somebody’s sat your side of it already. They’ve left you the flask.'], 2: [
  'You shouted off here once, and it came back in a different voice.|YOU: What did I shout?|“Mum.”',
  'It’s not that there’s nothing past it. It’s that it’s all been folded up.'], 3: [
  'You were right, you know. People said so. After.'], 4: [
  'It’s come in a bit.|YOU: What has?|*You look at the edge. You’d put your flask down about there. There’s no about there.|We just move the chairs.',
  'When you’ve gone, there’s no edge. I’ve looked. There’s no here for it to be the edge OF. I’d stop a while, if I were you. If you don’t mind.'] },
sea: { 0: [
  'Is it wet out?|YOU: It’s the sea.|Only I’ve got my good shoes on.',
  'You get used to the quiet. It’s the bubbles that talk.'], 1: [
  'There’s a school party due at two. Look lively. They like it when you point.'], 2: [
  'They tap on the glass.|YOU: The fish?|I always thought it was us looking at them.',
  'It’s feeding time. Don’t look up. It only encourages them.'], 3: [
  'They’re going to put something else in your tank. They’ve been ever so upset about it.'], 4: [
  'There was a new sign up, on the other side of the glass. I had to read it backwards.|YOU: What did it say?|PLEASE DO NOT TELL THEM.',
  'They’ve turned the lights off, their side. Nobody’s come today.|*It’s very dark, past the glass. You can see yourself in it.|You’d think we’d enjoy it.'] },
woods: { 0: [
  'You’ll not see anything tonight. It’s shy, and I’ve got the lens cap on.',
  'There’s four thousand trees in there. I’ve only met about nine.'], 1: [
  'They’ve started counting us. You can hear it, if you stop. It goes creak, creak, creak. It gets to your name and does two.'], 2: [
  'There’s one tree walks behind you. It’s not following. It’s only got the same way home.',
  'I’ve a photo of it. It’s blurred. No, hang on. The photo’s fine.'], 3: [
  'They’ve planted one for you. It’s the only one that leans.',
  'You never came out, you know.|YOU: Of where?|*They look at the trees behind you. They seem to be waiting for you to look too.'], 4: [
  'They’ve stopped counting.|*It’s quite true. There’s not a creak.|I think they’ve got all of us.'] },
forty: { 0: [
  'Are you the new one? You’re very good. You’ve got the walk.',
  'I’m a milkman. I’ve never seen a cow. It’s only the walking up to doors.'], 1: [
  'Haven’t we done you?|YOU: Done what?|Tuesday. You were a bit quicker with “done what”.'], 2: [
  'You’ve got it wrong. You come in, you look at the floor, THEN you ask.|*You look at the floor. There’s a cross on it, in tape.|That’s it. He’s got it.',
  'I play your mum on Thursdays.|YOU: What?|It’s only the back of her. At the sink. I’ve had no complaints.'], 3: [
  'We did your last scene, this morning. It’s ever so short.|YOU: How does it go?|I’m not to say. But you were good. You held it.',
  'He was a natural. That’s what they said. They never had to tell him he was in it.'], 4: [
  'Line.|YOU: What?|I’ve lost my… LINE, please.|*Nobody calls it out. Up in the dark there’s a chair, and nobody in it.|Oh. Oh, I don’t like that at all.',
  'You know how they do the front door? It’s only painted. I leant on it, for a laugh.|*There’s a handprint. It’s gone right through to the outside. It’s snowing on the fingers.'] },
mud: { 0: [
  'You’re very clean. Is it a disease?',
  'That’s a potato.|YOU: I know.|He KNOWS! Did you hear? He knew!'], 1: [
  'They dug up a shoe. It’s got your size in it. It’s got your foot’s shape in it.'], 2: [
  'You’re in the next case but one.|*You go and look. It’s empty. The label’s done.|It’s only till Thursday.'], 3: [
  'He was found curled up, with his hand out. We think he was asking something. It’s very well preserved, the asking.'], 4: [
  'Don’t touch the exhibits.|YOU: I’m not.|I wasn’t talking to you, love.|*It’s a second before you see that everybody’s stood at a rope, and which side of it you’re on.'] },
rooms: { 0: [
  'Have you come far?|YOU: I don’t know.|No. It’s that sort of a carpet.'], 1: [
  'There’s a door in here somewhere. I had it yesterday.'], 2: [
  'You’ve been in here before.|YOU: No.|You scratched it on the wall. “I’ve not been in here before.” It’s all down that side.'], 3: [
  'We found your coat. We found it a few times.'], 4: [
  'Are you real?|YOU: Yes.|*They come and stand very close. They don’t touch you. They only stand in how warm you are.|Two minutes. Then I’ll let you get on.'] },
dens: { 0: [
  'Is it your first day?|YOU: I don’t work here.|That’s what we all said.',
  'There’s cake in the back. It’s nobody’s birthday. We just had to stop asking.'], 1: [
  'There’s a mug with your name on. It’s been washed up every day. We thought you were off sick.',
  'You’re early. No, don’t say it. You’re going to say “for what?”|YOU: For what?|And I’m going to laugh. Ha.'], 2: [
  'Did you find it?|YOU: Find what?|You were so pleased. You came running up those stairs. You said, “I’ve found it, and I wish I hadn’t.”',
  'We’ve met.|YOU: When?|…No. We haven’t. I’ve got to say we haven’t.'], 3: [
  'They’ve given your locker to somebody. He’s got your photo of your mum up. He says he likes her face.',
  'You always held the door. That’s what I said, when they asked for a few words. I only had the four.'], 4: [
  'I went home last night.|YOU: Good.|There’s only the front of it.|*They’ve got their house keys in their hand. They keep looking at them.|I don’t think I’ve ever been home before.',
  'Whatever you do, don’t press yes.|YOU: Who told you to say that?|Nobody. That’s how I know it’s me.',
  'Oh, thank goodness. You’re early.|YOU: For what?|*Nobody laughs. Somebody’s holding your mug.|He used to laugh there. Him who did that bit. Can you do it?'] },
kid: { 0: [
  'I’ve got a wobbly tooth and a wobbly uncle.',
  'Are you a grown-up?|YOU: Sort of.|What happened?',
  'I can count to a hundred. I don’t like to. It’s all sevens at the top.'], 1: [
  'You’re in our game. You’re the one who has to go to bed.|YOU: What do you be?|We be the ones at the door, waving.'], 2: [
  'My friend says you’re not real.|YOU: Which friend?|You can’t see him, he’s stood behind you.|*There’s nobody there. It’s a bit warm.',
  'I drew you. That’s you. That’s the bed. That’s you again.'], 3: [
  'We buried you in the garden. It was only pretend. Mum made us do it properly.',
  'We’re not playing that one any more. The one that’s you kept not getting up.'], 4: [
  { l: 'When you wake up, will you still know us?', a: [['Yes.', 'Good. I’m the one with the tooth.'], ['I’m not asleep.', '*They nod, the way you’d nod to somebody asleep.']] },
  'I’m not scared of you.|YOU: That’s good.|It’s only that when you go round the corner I can’t find my hands.'] },
point: { 0: [
  'It’s not a prison. It’s an island with opening hours.',
  'You can leave when you like. You’ve only to ask, and wait for the ferry, and be somebody else.'], 1: [
  'There’s a bunk with your number on. It’s been aired.'], 2: [
  'They let you out, you know. Years back. You asked if you could stop till the rain went off.',
  'Everybody in here only asked a question.|YOU: What did you ask?|*A look over the shoulder.|“Is this the way out?”'], 3: [
  'You were the quiet one. You did a mark on the wall every day, till there was no wall.'], 4: [
  'The doors are open.|YOU: Since when?|*You can hear them, all the way along, moving a bit in the wind.|Since we got here. We didn’t like to say. It was the only thing we’d got.'] },
ring: { 0: [
  'Mind the grass. It’s classified.',
  'It goes round. That’s all I’ve been told. I asked what does, and he said, “Good.”'], 1: [
  'You’re the wrong way round.|YOU: What do you mean?|Nothing. You were the right way round a minute ago.'], 2: [
  'You came past already.|YOU: When?|In about ten minutes. You were running. You shouted something, but I’ve not heard it yet.',
  'The cows all lie down at seven minutes past. We thought it was rain. They’ve got their eyes shut. They’re pretending.'], 3: [
  'They brought you back, and you were ever so nice. We didn’t like to complain.'], 4: [
  'I heard it. What you shouted.|YOU: What was it?|*They’ve gone the colour of milk.|“Don’t let me go round again.”|*Something goes past, on the bend, very fast. It’s got a scarf on.'] },
hunt: { 0: [
  'Is it your go?|YOU: I don’t think so.|No. It’s never anybody’s, is it?',
  'I’m scenery. It’s steady.'], 1: [
  'Whoever’s got you is quite good. A bit slow on corners.'], 2: [
  'You talk to everybody. Some don’t, you know. Some just run past.|YOU: Some what?|*They look up. Not at the ceiling. A bit nearer than that.',
  'Do you ever stop in the middle of a room, and not know why?|YOU: Yes.|That’ll be the doorbell.'], 3: [
  'You were put back in the box last time. We all were. It’s not so bad. It’s only that somebody has to be on the bottom.'], 4: [
  'Has he gone?|YOU: Who?|*Nobody moves. Your thumb’s aching. You’ve not used it.|No. No, there he is. Hello, love. You carry on.',
  'When you put it down, we don’t stop.|YOU: Put what down?|We just all turn round, and look at where you were.'] },
marks: { 0: [
  'It’s smaller than on the plate.|YOU: What plate?|We’ve got it on a plate.',
  'I’ve come four thousand miles, and I’m stood behind a tall man.'], 1: [
  'Would you take our picture? You did it so nicely last time.'], 2: [
  'You’re in all of mine. Look. That’s us in ’74. That’s you, at the back, not looking.',
  'They take it in at night. You see them with the ropes. I expect it’s the damp.'], 3: [
  'People leave flowers. We thought it was for the view.|*There’s a card on them. It’s only your first name.'], 4: [
  'I’ve had them developed.|YOU: And?|*It’s a very nice picture of the two of them, waving. There’s nothing behind them. There’s not even a sky.|You were stood right in front of it, love. What did YOU see?'] },
ward: { 0: [
  'I’m only in for observation. I observe that lamp.',
  'They took my temperature. I want it back.'], 1: [
  'You were in that bed. No, the one that’s not there.'], 2: [
  'Your mum comes, Sundays. She brings grapes. She eats them.|YOU: Who does she come to see?|*They look at you a moment, and pull your collar straight.'], 3: [
  'We moved the flowers off your locker. They’d gone over.'], 4: [
  'Squeeze my hand if you can hear me.|YOU: I can hear you.|*They don’t seem to have heard. They’re looking at your hand.|Nothing. Never mind, love. We’ll try again tomorrow.'] },
nick: { 0: [
  'What are you in for?|YOU: Asking.|Asking WHAT? No, don’t. That’s how I got mine.',
  'I’ve got a window. It’s only a drawing, but I got it cleaned.'], 1: [
  'They’ve got your statement already. It’s signed. It’s very moving, the bit about the stairs.'], 2: [
  'You get one phone call.|YOU: Who did you ring?|I rang here. It was engaged.'], 3: [
  'They let you go. It was in all the papers. “Released.” They never said from what.'], 4: [
  'Don’t get us out.|YOU: Why not?|*The key’s on the inside. It’s on a hook. It’s got dust on.|You’ve seen what they’re like, out there. They’re HAPPY.'] }
};
// [when, from stage, to stage, line, where]. Each of them's heard once in a game
const ME = [
  ['armed', 0, 1, 'That’s a nasty-looking thing.|YOU: It’s for protection.|What’s it frightened of?'],
  ['armed', 2, 4, 'You won’t need that.|YOU: Why not?|You didn’t last time.'],
  ['hurt', 0, 2, 'You’re bleeding.|YOU: It’s nothing.|It’s on my step, though.'],
  ['hurt', 3, 4, 'You’re bleeding.|*They touch it. They look at their finger as if somebody’d handed them a jewel.|It’s RED. Look, everybody. He’s got the red kind.'],
  ['skint', 0, 4, 'You’ve no money on you.|YOU: How can you tell?|You’re not walking round it.'],
  ['rich:60', 0, 4, 'You rattle.|YOU: It’s only buttons.|It’s a lot of coats.'],
  ['nicked', 0, 2, 'I heard they had you in. How was it?|YOU: It was a cell.|En suite?'],
  ['nicked:3', 1, 4, 'They keep your cell made up. There’s a mint.'],
  ['died:1', 1, 2, 'You had a funny turn. I heard.|YOU: Who from?|From the floor, mostly.'],
  ['died:3', 2, 3, 'You’re looking better.|YOU: Than when?|Than on the slab, love. No offence.'],
  ['died:6', 3, 4, 'How many’s that now? I’ve stopped doing the sandwiches.'],
  ['jobs:5', 0, 2, 'You’re the one who does favours. I’ve not got one. I only wanted to see what they’d come in.'],
  ['jobs:20', 1, 4, 'You’ve done something for everybody, haven’t you?|YOU: I just keep getting asked.|*They think about that, and seem sorry.|Yes. So do we.'],
  ['rain', 0, 2, 'It’s only rain. It’s the same rain. They’ve just got it on a loop.', 'out'],
  ['hour:0-5', 0, 1, 'It’s late. Haven’t you got a bed?|YOU: I couldn’t sleep.|You should see it. It’s lovely without you in it.'],
  ['hour:1-5', 2, 4, 'It’s the middle of the night where you are.|YOU: It’s the middle of the night here.|No, love. Where you ARE. You want to put a lamp on.'],
  ['hour:7-11', 1, 4, 'You’re up early. Where you are, I mean. Have you had something to eat?'],
  ['times:6', 1, 4, 'We must stop meeting like this. No, really. I’ve been told.'],
  ['odd', 0, 4, 'What have you got ON?|YOU: It’s what I wear.|Oh, well. So long as somebody’s been told.', 'past'],
  ['y4', 1, 4, 'You’ve been about. I can tell. You’ve got four different sorts of mud on.'],
  ['job:nvtake', 1, 4, 'I saw you on the moon.|YOU: You saw that?|You waved at the wrong camera. Everybody said, bless him.'],
  ['job:nvkevin', 0, 4, 'Kevin got home. He’s sent a card.|YOU: What does it say?|“Tell the tall one it’s smaller than I remember.”'],
  ['job:egheavy', 1, 4, 'You put the last brick on something, a while back.|YOU: So?|So nobody’s been able to take one off.'],
  ['job:milk', 1, 4, 'There’s a pint on my step every morning since you did that round. I never ordered it. It’s still warm.'],
  ['no:awake', 1, 2, 'You’re not him yet, are you?|YOU: Not who?|You’ve not got the look. It’s all right. It comes in on the stairs.', 'past'],
  ['no:takeover no:mcoff', 2, 3, 'Thank you for turning it all off. That was good of you.|YOU: Turning what off?|*They put a hand over their mouth. They look delighted.', 'past'],
  ['no:irisfound', 2, 4, 'She said you’d take your time. She wasn’t cross. She said, he’ll have stopped to talk to everybody.']
];
V('MOTHER', { id: 'b_mother', in: 'a1707',
  0: [T('bun', 'There’s one with a bite in it.|YOU: Who bit it?|I put them out whole. I’d stop and watch, only I’ve buns to make.')],
  2: [T('bun', 'It’s always the same bite. I’ve been keeping them. Look.|*It’s a drawer. It’s a very big drawer.|He’s got one crooked, at the front. Bless him.')],
  3: ['You look thin. You looked thin at the funeral.|YOU: Whose?|*She’s wrapping you a bun. She’s taking her time over it.|It was a lovely turnout, for a comet.'],
  4: ['I left one out whole last night. I sat up with it, this time.|YOU: And?|You came in about two. You didn’t see me. You had your one bite, and you said “sorry, Mum”.'],
  if: [[() => J('bun'), 'Open your mouth, love.|YOU: Why?|*She looks. She shuts it for you, very gently, with one finger.|No charge.']] });
V('THE BARROW MAN', { id: 'b_barrow', in: 'a1887',
  0: [T('bun', 'I had the pitch off a baker’s girl. It came with a bun. It’s in the contract.|YOU: Is it fresh?|It’s got a bite in it. That’s in the contract as well.')],
  2: ['He’ll talk to you, the horse, if you want. He’s asked after you.|YOU: What did he say?|He said, is that him, and I said no. Then he saw you walk.'],
  4: ['Take the lot. Go on. The apples, the barrow.|YOU: What about the horse?|*The horse is facing the wall.|I told him about tomorrow. I shouldn’t have. He’s only small, for a horse.'] });
V('MAUREEN', { id: 'b_maureen', in: 'a1999',
  0: [T('bun', 'Not that one, love. That one’s the display.|YOU: Somebody’s bitten it.|It was bitten when I got it. It was bitten when Doreen got it. We dust it.')],
  1: ['You want feeding. You’ve a mum who does your crusts off, still. I can always tell.'],
  3: ['I did you a dinner. I do you one every day.|*It’s got a plate on top of it, upside down. There are a good few of them, along the shelf.|You’ll come in when you’re ready.'],
  4: [{ l: 'Sausage roll, love? They’re just out.|*She’s holding the tray very tight. It’s stone cold. Nobody’s ever going to put the oven back on.|Say yes. Only to me. Just so somebody said it to something nice.', a: [['Yes. Please.', '*She puts it in a bag. She puts a serviette in. She says, “There you are, my darling,” and has to go in the back.'], ['I can’t.', 'No. Good lad. That’s the right answer.|*She puts the tray down as if it was asleep.']] }] });
V('VESTA', { id: 'b_vesta', in: ['a2207','a2207d'],
  0: [T('bun', 'This one’s a bun. It’s the oldest. It’s got a bite out of it.|YOU: Who took a bite of a picture?|Nobody. It was a bun, when it started.')],
  2: ['People come from three pipes away for the bun. They hold their teeth up to it. It’s good luck, if you don’t fit.'],
  4: ['I don’t show the bun now.|YOU: Why not?|It’s whole.|*She turns the picture round. It is. It looks as if it’s just come out.|It’s you that’s smaller.'],
  if: [[() => J('bun'), 'Smile.|YOU: Why?|*She holds the bun up by your face. She stops smiling a bit before you do.|There’s no hurry, love. You’ve five hundred years to go off and do it.']] });
V('OLD SMEE', { id: 'b_smee', in: 'a1707',
  0: [T('knock', 'There’s one in there now, knocking. I say, “Who’s there?” That’s as far as we’ve got.|YOU: What does it say?|It’s waiting for ME to know.')],
  3: ['He’s stopped knocking, him in the stack.|YOU: Is that good?|*He’s got his ear to it.|He’s listening to you.'] });
V('NAN SMEE', { id: 'b_nansmee', in: 'o2hut',
  2: [T('knock', 'We’ve a joke, in our family. It goes back.|YOU: Go on.|Somebody knocks. We don’t open it. That’s us in stitches till bedtime.')],
  if: [[() => J('knock'), '*Something knocks.|YOU: Who’s there?|*“Me,” it says. It’s your voice. It’s a good deal more tired.|Don’t. We’ve never once let you in, and look how well you’ve done.']] });
V('POLLY, AGED NINE', { id: 'b_polly', in: 'a1887',
  0: [T('knock', 'Knock knock.|YOU: Who’s there?|I don’t know. My grandad’s a Smee. He only left us the front half.')],
  2: ['The lady in the water waved with the wrong arm today. She did yours.'],
  4: ['I’m not to talk to people from later.|YOU: Why not?|You all ask how old I am, and then you go quiet.|*She waits.|You didn’t ask.'] });
V('A GIRL WITH A STONE', { id: 'b_stonegirl', in: 'a1999',
  0: [T('knock', 'Knock knock.|YOU: Who’s there?|You.|YOU: You who?|*She points at the drain.|That’s all it does. I’ve tried it with my name and it doesn’t work.')],
  3: ['The stone landed.|YOU: What did it sound like?|Like when you put your keys down. When you’re trying not to wake anybody.'] });
V('BOBBIN', { id: 'b_bobbin', in: ['a2207','a2207d'],
  0: [T('knock', 'We’ve got the one joke left. It’s ever so old.|YOU: Go on, then.|Knock knock.|YOU: Who’s there?|*He looks round the whole market. Everybody shrugs.|We were hoping you’d know.')],
  2: ['There was a man said he knew how the song finished. We asked him to leave. You could see him thinking it.'],
  4: ['I’ll do you the song.|*He winds it. It goes on. It doesn’t stop where it stops.|*“…let him go out on his own.”|*Nobody in the market’s breathing.|Oh. It’s only somebody’s mum.'],
  if: [[() => J('knock'), 'We’ve worked it out. The joke. You’re not meant to be the one who says who’s there.|YOU: Who am I meant to be?|*Very quietly, he knocks on the table, twice, and looks at you.']] });
V('GOODY LULL', { id: 'b_lull', in: 'a1707',
  0: [T('lull', 'It’s for whatever you’ve got. Honey, poppy, and a word I say over it.|YOU: What’s the word?|“There.” You’d be amazed. “There, there”, if it’s bad.')],
  2: ['I gave a drop to the cat. It’s been lovely. It’s forgotten it’s a cat, but it’s been lovely.'],
  4: ['I’ve poured it away. All of it, down the well.|YOU: That’s good. Isn’t it?|*She’s looking at her hands.|It said “more”.'],
  if: [[() => J('lull'), 'You’ve seen her, then. My girl’s girl’s girl. The big one, on the hill.|YOU: Yes.|Is she eating?']] });
V('THE TOOTH WOMAN', { id: 'b_tooth', in: 'a1887',
  0: [T('lull', 'LULL’S COMFORT. It takes away the pain. Tuppence.|YOU: Does it work?|There’s a lady came back and thanked me, and asked who I was, and thanked me.')],
  2: ['I’ve a set here I can’t shift. They’re perfect. They’re only small.|YOU: Whose are they?|Yours, about when you were seven. You left them under something.'],
  4: ['They all say yes now.|*There’s a tray of them, on velvet. They’re not doing anything. They’ve just all got their mouths a bit open.|They stopped when you came round the corner. They’d been practising your name.'] });
V('THE WATER MAN', { id: 'b_water', in: 'a1999',
  0: [T('lull', 'It’s an old recipe. The firm bought it off a tooth lady, and she had it off some old girl in a wood.|YOU: What’s it for?|You’d feel a lot worse if you knew. That’s what it’s for.')],
  3: ['I’ve run out of flask.|YOU: You could drink that.|*He looks at the hose for a long time, the way you’d look at a dog you’d been told was friendly.'],
  4: ['I had a glass. I thought, well, it’s the last day.|YOU: And?|It’s lovely. I feel lovely.|*He’s crying quite a lot. It’s only his eyes that haven’t been told.'] });
V('HALE', { id: 'b_hale', in: ['a2207','a2207d'],
  0: [T('lull', 'It’s a very old spoon. It’s got LULL on the handle.|YOU: Who’s Lull?|It’s what it does. I’ve stopped using that end.')],
  2: ['Say “ah”.|YOU: Ah.|Say “I’m fine”.|YOU: I’m fine.|*He writes for some time.'],
  4: ['How are you?|YOU: Fine, thanks.|*He drops the spoon. The whole tunnel hears it.|No. Not you. Say it hurts. Please, love. Say something hurts.'],
  if: [[() => J('lull'), 'You’ve had it as well, you know. You’ll have had it in your milk.|YOU: I don’t remember.|No. That was the bit that had the pain in.']] });
V('OTTO', { id: 'b_otto7', in: 'a1707',
  0: [T('otto', 'My brother had first go. He went up on the Monday.|YOU: And?|He sent the hat down. I took it to mean he liked it.')],
  3: ['He shouted down, this morning. It’s ever so faint now.|YOU: What did he say?|“Going up.”'] });
V('AN OLD SAILOR', { id: 'b_sailor', in: 'a1887',
  0: [T('otto', 'I saw a man go past the top of the mast once, stood up straight, no hat.|YOU: Falling?|Other way. He asked me what floor it was.')],
  2: ['There’s fish won’t cross that water now. They come up to it and queue.'],
  4: ['The tide went out this morning, and it said it was sorry.'] });
V('OTTO', { id: 'b_otto9', in: 'a1999',
  0: [T('otto', 'It’s a family firm. My great-great-something’s still on the books. As “in transit”.')],
  2: ['There’s a button with nothing on it. I didn’t fit it. It’s warm, and it’s worn, and nobody’s been in here but me.'],
  4: ['Get in with me, would you? Only to the first.|YOU: Are you scared?|I built it. I know what it’s called, where it goes. I never put it on the drawing.|*The doors open. It’s only a lift. It’s got a hat in it.'],
  if: [[() => J('otto'), 'He rang down on the intercom. My great-uncle. It’s a very clear line.|YOU: Where is he?|He’s nearly at the top. He says there’s a window. He says there’s somebody asleep in it, and it’s you.']] });
V('WREN', { id: 'b_wren', in: 'a2207d',
  0: [T('otto', 'I put my hand up through the grate, and somebody shook it.|YOU: Who?|He said, “Is this three hundred?” He’d got no hat on. I said I thought so.')],
  2: ['When I’m a bus I’ll stop for you. I won’t have you on, but I’ll stop.'],
  4: ['I don’t want to be a bus now.|YOU: What do you want to be?|After.'] });
V('SQUIRE LOWE', { id: 'b_squire', in: 'a1707',
  0: [T('queue', 'They’ve started the queue without the thing. One fellow. He turned up on Sunday and stood there.|YOU: What did he want?|He asked me to keep his place.')],
  2: ['I own the ground. I own a mile down. I had a letter from whoever owns the rest, asking would I keep the noise down.'],
  4: ['I had it measured. I’ve forty acres, and the longest queue on them, and nobody in it’s got a face I could describe to you.|*He pats his pockets.|One of them’s got yours.'] });
V('THE FRONT OF THE QUEUE', { id: 'b_qfront', in: 'a1887',
  0: [T('queue', 'My father was at the front before me. His father kept it for a squire. It’s all we’ve got.|YOU: What’s it for?|I’d hate to ask. I’m at the FRONT.')],
  3: ['After you.|YOU: No, after you.|*There’s a stillness. It goes all the way back along the line.|He used to say that. Word for word.'] });
V('THE BACK OF THE QUEUE', { id: 'b_qback', in: 'a1887',
  2: [T('queue', 'There’s somebody behind me again. He never says anything. He only breathes when I do.|*There’s nobody behind him. There’s a gap, about your size.')],
  4: ['I turned round. I shouldn’t have.|YOU: Who was it?|It was the front.'] });
V('MR. SOFTLY', { id: 'b_softly', in: 'a1999',
  0: [T('queue', 'That lot aren’t with me. I went along with the pad. I said, ninety-nine?|YOU: What did they want?|They said they weren’t stopping, they were only holding it for somebody.')],
  2: ['I got the other tune. I’d been asking for years.|YOU: What’s it like?|It’s you, running.'],
  4: ['There’s only White left. I’ve been giving it away.|*You look in the tub. It’s not ice cream. It’s just where the ice cream stops.'] });
V('BACK OF THE LINE', { id: 'b_backline', in: ['a2207','a2207d'],
  0: [T('queue', 'My family’s had this place since it was a field. There’s a hat goes with it.')],
  2: ['There was a whisper came down it on Tuesday. It took two years to get here.|YOU: What did it say?|“Is he here yet?”'],
  4: ['I got to the front.|YOU: What’s there?|A hatch. It’s shut. There’s a bell, and it says PLEASE RING, and there’s a card.|*He gives it to you. BACK IN FIVE MINUTES. It’s in your writing.'],
  if: [[() => J('queue'), 'It’s moved.|YOU: Forward?|*You look along it. Every hat’s turned round. They’re all looking at you, and they’ve all stepped, very politely, to one side.|There you are, love. We kept it for you.']] });
V('CHAIR MAN', { id: 'b_chairman', in: 'a1707',
  0: [T('chair', 'I’m doing another forty. They came out forty-one again.|YOU: Can’t you just stop at forty?|I DID stop at forty.')],
  2: ['I left the odd one out in the rain. In the morning the forty were wet.'],
  4: ['I burnt it. I said, that’s that. I went in to my tea.|*There’s a chair. It’s a good chair. It’s a bit warm.|I’ve set you a place.'] });
V('MRS. GRUEL', { id: 'b_gruel', in: 'a1887',
  0: [T('chair', 'We’ve forty stools, and there’s one lad always stands. I said sit down, there’s a chair. He said it’s taken.|YOU: Who by?|He said, “He’s not hungry yet.”')],
  2: ['It’s soup.|YOU: What’s in it?|You asked that before. You didn’t like it.'],
  4: ['Forty bowls out. One back.|*It’s been washed up.|I’ve called them. I’ve banged the pan. It’s such a big house, when you stop banging.'] });
V('THE SHIPWRIGHT', { id: 'b_ship', in: 'a1887',
  2: [T('chair', 'Forty seats, and one that faces backwards.|YOU: Who’s that one for?|Whoever has to tell the rest what’s behind them. I’ve made it comfy. It’s a long way to look.')],
  4: ['She’s sailed.|YOU: She’s still there.|*He pats her. He goes on patting her.|She’s ever so brave. She thinks we’re not coming because of something she did.'] });
V('A MAN ON THE STEPS', { id: 'b_steps', in: 'a1999',
  0: [T('chair', 'Don’t sit there.|YOU: Is somebody sitting here?|Not so far. My dad said that, and his dad. We’ve worn the seat out, not sitting on it.')],
  3: ['We did the register. We say your name. We leave a bit of a gap, and we go on.'],
  4: ['You’ve come to sit down, then.|YOU: No.|*Forty people breathe out.|Oh, thank goodness. Nobody knew what happened next.'] });
V('TOBIT', { id: 'b_tobit', in: ['a2207','a2207d'],
  0: [T('chair', 'I do chairs. I don’t know why. I get to forty, and my hands do one more.')],
  2: ['Do you ever get tired?|YOU: All the time.|What’s it like?|*You tell him. He listens the way people listen about abroad.'],
  4: ['Was I ever little?|YOU: What do your mum and dad say?|They say I was lovely.|*He runs his thumb along a chair leg.|They say it both at once.'],
  if: [[() => J('chair'), 'I’ve been asking who it’s for. The other one.|*He puts his hand flat on the seat.|I made it a minute ago, and it’s worn, and it’s warm.|*You’ve sat in a lot of chairs. You know the shape.|Did you only just get up?']] });
V('THE CLOCK', { id: 'b_clock', in: 'a1707',
  0: [T('clock', 'I’m not allowed to sit down. It’s in the blood. My aunt sat down once, and it was Tuesday for a fortnight.')],
  2: ['Seven past two!|YOU: You always say that.|One day I’ll be right, and I don’t want to have missed it.'],
  4: ['I’m so tired.|YOU: Have a sit down.|*He looks at you with such love.|You do know you’re the one who’d stop.'] });
V('THE CLOCK MAN', { id: 'b_clockman', in: 'a1887',
  0: [T('clock', 'I had one off a family who used to shout it. It’s very slow. You have to give it a drink.')],
  3: ['This one’s yours. It’s going backwards.|YOU: Is that bad?|It’s nearly at the start. You’ll like the start. You had a balloon.'] });
V('A MAN WITH A LADDER', { id: 'b_ladder', in: 'a1999',
  0: [T('clock', 'We were clocks, my lot. Two hundred and ninety years on our feet. I’ve only been doing numbers.')],
  2: [T('clock', 'I’m that tired. I thought I might have five minutes, about two.|YOU: Two o’clock?|Just after. Seven minutes past. There’s never anything on.')],
  4: ['*He’s sat on the bottom step of the ladder. He looks very comfortable.|I’ve only sat down for a minute.|YOU: Get up. Please. You’ve got to get up.|In a minute.'] });
V('ALMANAC', { id: 'b_almanac', in: ['a2207','a2207d'],
  0: [T('clock', 'What’s the time?|YOU: Seven past two.|*He writes it down. He turns back through the book. It’s two hundred years of the same line, in the same writing.|I only ask to be polite.')],
  4: ['Tomorrow’s weather.|*He’s got the page open. He’s got the pencil. He looks at you, as if you might tell him.|I’ll leave it till you’ve decided.'],
  if: [[() => J('clock'), 'We looked it up. It was nobody’s fault, the Friday. There was a man up a ladder, who was the clock, and he sat down.|YOU: Then what happened?|*He’s very kind about it.|Nothing’s HAPPENED, love. He’s only been sat down a minute.']] });
V('WIDOW TARN', { id: 'b_tarn', in: 'a1707',
  0: [T('rose', 'I’ve one rose. It came with a gentleman who hadn’t been born. He said, mind the pot, it’s borrowed.')],
  2: ['Everyone I’ve buried’s come back for their tea. You were first through the door. You wiped your feet.'],
  4: ['They’ve stopped coming, for their tea.|*There’s a very long table. It’s laid.|I used to moan about the washing-up.'] });
V('THE GRAVEDIGGER', { id: 'b_gravedig', in: 'a1887',
  0: [T('rose', 'There’s a rose on yours. I didn’t plant it. It’s in somebody’s pot, and there’s a note on. “Back Thursday.”')],
  2: ['I’ve made yours a bit longer. You’ve grown. Children do.'],
  4: ['I’m filling yours in.|YOU: Good.|It isn’t good, love. I’ve buried everybody else, and you go by whistling. Who’s going to do ME?'] });
V('SERGEANT MOSS', { id: 'b_sgtmoss', in: 'a1999',
  0: [T('rose', 'It’s solved itself, the plant pot. He brought it back Thursday, with a rose in. I’ve let him off.|YOU: Who was it?|He wouldn’t say. He asked if I’d any children.')],
  1: ['What’s your name, son?|*You tell him. He’s already written it down.|It was only for the spelling.'],
  3: ['I’d like to report a crime.|YOU: You’re the police.|I know. I’ve been stood here trying to work out who you ring.'],
  4: ['I’ve got the one cell, and four thousand people, and until two o’clock.|*He’s moved the biscuits out. He’s swept it.|I thought, the little ones. If we breathe in.'] });
V('MR. MOSS', { id: 'b_mrmoss', in: 'nx_board',
  0: [T('rose', 'My great-grandad was the police. He left me a plant pot. It’s got a little label on it. EVIDENCE.')],
  2: ['I say good morning to them. One of them said it back. I’ve not said it since. I didn’t want to look keen.'],
  4: ['Seventeen left to fill in.|YOU: You said nobody was in them.|*He puts the spade down as if it was a baby.|Nobody was IN them. They’d all got their names on.'],
  if: [[() => J('rose'), 'You’ve soil on your hands.|*You have. It’s old. It’s from 1707.|It’s the same rose, isn’t it? It’s only ever been the one. You keep coming to get it, and it keeps dying of us.']] });
V('THIRZA, INNKEEPER', { id: 'b_thirza', in: 'a1707',
  2: ['The usual?|YOU: What IS my usual?|You have a half. You ask me what’s under the well. I tell you. You cry, and you leave a very good tip.'],
  4: ['I washed your mug. It’s been here since before the inn.|*There’s a tide mark in it. It isn’t beer. It’s hot chocolate.'] });
V('GOODY MARL', { id: 'b_marl', in: 'a1707',
  1: ['You’re home early.|YOU: I don’t live here.|You will. You’ll be ever so noisy.'],
  3: ['They’ve gone quiet, upstairs. There used to be a child. It ran about.|*She looks up. There’s only sky, up there.|Then it was just the one of them, walking.'] });
V('NURSE HUSH', { id: 'b_hush7', in: 'a1707',
  2: ['That one’s yours, when you want it. I plump it every morning.|YOU: I’m not ill.|No. You’re very well thought of.'],
  4: ['Shh. You’ll wake him.|*It’s the bed that’s yours. It’s a small shape. It’s got hold of a string.|YOU: Who is it?|He’s only four. He keeps asking if you’ve got there yet.'] });
V('THE FINDER', { id: 'b_finder', in: 'a1707',
  2: ['I’ve got you down as missing.|YOU: I’m right here.|*He looks at the book. He looks at you. You’ve never seen a man want so much to be wrong.'],
  4: ['I found one, in the end.|YOU: A witch?|A list. It had everybody on it who’d ever asked. It was me who’d been writing it.|*He holds the pencil out to you. He’d like you to have it. He’d like somebody to.'] });
V('A MAN WHO’S A HORSE', { id: 'b_horseman', in: 'a1887',
  1: ['No.|YOU: I didn’t ask.|You were going to. In about a hundred years. The answer’s still no.'],
  4: ['*He’s stopped. He’s stood in the road with his hands hanging down.|I’ve got the card. It says I can go.|YOU: Go, then.|I can’t remember who I was. Before the horse. Was he nice?'] });
V('THE KEY MAN', { id: 'b_keyman', in: 'a1999',
  2: ['That’s twelve times this week. Same door.|YOU: Who wanted it?|You did. You’d been running. You said, “It’s changed again.”'],
  4: ['I’ll tell you what I’d never been asked for. One that locks from the outside.|*There’s a tray of them behind him. There are four thousand.|They were very polite about it.'] });
V('LARRY', { id: 'b_larry99', in: 'a1999',
  1: ['Do I know you?|YOU: Not yet.|HA! “Not yet”! I’m having that. I’ll use that.|*He will. You’ve seen the tape.'],
  3: ['I’m only the button. I’ve got two girls. You’d tell me, wouldn’t you?|YOU: Tell you what?|*He’s got his big smile on. It’s stuck.|If it wasn’t for lights.'],
  4: ['I tried not turning up. I got in the van. I drove till it was dark.|*He nods at the stage. It’s all lit.|I was just coming round the corner here, and somebody said, “And here he is!”'] });
V('MISS OKORO', { id: 'b_okoro', in: 'a1999',
  2: ['There’s a little one in my class with your eyes. He doesn’t draw a house. He draws the corridor.'],
  4: ['I’m keeping them in. All of them. Till past two.|YOU: Will that work?|*Through the glass, forty children, with their heads on their desks. One’s looking straight at you.|I’ve told them you’re the caretaker.'] });
V('THE MAYOR', { id: 'b_mayor99', in: 'a1999',
  0: ['We’ve twinned with a town. They’ve sent us a picture. It’s us.'],
  3: ['I’ve signed something.|YOU: What?|I thought it was the bins.'] });
V('OLD PEARL', { id: 'b_pearl', in: ['a2207','a2207d'],
  0: ['You’ll want to know what it’s like, being old. You sit down, and then you’re told a story about it.'],
  2: ['It started with somebody being polite.|YOU: Who?|*She pats your hand. She goes on patting it.|You had your reasons.'],
  4: ['My gran met you. She was only little. You gave her your scarf.|*You put a hand up. It’s there. It’s round your neck.|She gave it back, love. She said you looked cold.'] });
V('MINUTES', { id: 'b_minutes', in: ['a2207','a2207d'],
  1: ['YOU: What do you do?|*She turns back a page and shows you. “What do you do?” The ink’s dry.'],
  3: ['You’re very short in the last book.|YOU: What do I say?|You don’t. It says “(looks round)”.'],
  4: ['I’ve run out of pages.|YOU: Can you get some more?|*She’s holding the pencil over the very last line. Her hand’s shaking.|Don’t say anything. Please. If you don’t say anything, it’s not finished.'] });
V('PARCEL', { id: 'b_parcel', in: ['a2207','a2207d'],
  2: ['There’s one here from you, to you. It says OPEN AFTER. It doesn’t say after what.|YOU: Can I have it?|Is it after?'],
  4: ['Somebody wrote back.|YOU: From 1999?|*It’s a postcard. It’s the pier, in the sun. There’s only one line on it.|*“Dear all, we did hear you. We thought it was the wireless.”'] });
V('CLEM', { id: 'b_clem', in: ['a2207','a2207d'],
  2: ['She’s learnt to wave. My wife. She does it every Thursday at the same time.|YOU: To you?|To Thursday, I think.'],
  4: [{ l: 'She came to the grate. She said it. My name. She did it perfectly.|*He’s got his good shirt on.|I’m only going up for five minutes. Would you tell me not to?', a: [['Don’t go.', '*He nods. He sits down. He doesn’t take the shirt off.|Thank you. Ask me again Thursday.'], ['She’s your wife.', 'She never could do my name, love. She’d a gap in her teeth. It always came out as a whistle.']] }] });
V('THE PAINTER', { id: 'b_painter7', in: 'nx_board',
  3: ['I got a letter to say it’s been approved, the sky. I’ve only to put the birds in. They want them all facing away.'],
  4: [{ l: 'I put my foot through it.|*There’s a hole in the sky, low down, about a boot across. There’s a draught, and somebody’s wireless.|I looked. Do you want to know, or do you want me to do you a cloud?', a: [['What’s behind it?', 'A wall. It’s got a 4 on it. And then a B.'], ['Do the cloud.', '*He does you a cloud. It’s the kindest thing anybody’s done all day. It’s the shape of a boot.']] }] });
V('OLD GAP', { id: 'b_gap', in: ['under','metro'],
  0: [T('clock', 'My mum used to know a fellow who was the time. You’d ask him, and he’d look at his feet.')],
  2: ['It’s closed a bit more. I can hear my own back.'],
  4: ['It’s shut.|YOU: You’re still in it.|I’m the gap, love. I’ve been meaning to say.'] });
V('NAN, SEAT 14', { id: 'b_nan14', in: ['under','metro'],
  2: ['There’s a lad always gets on after you, and sits where you’d sit.|YOU: What does he do?|He does what you’d do. It’s only a bit after.'],
  4: ['We moved.|YOU: The train?|Only an inch. I’ve got my bag packed, and my hat on. I’ve been so happy, do you know, and I don’t want to go.'] });
V('MR. LATE', { id: 'b_late', in: ['under','metro'],
  3: ['I got off. I went home. There was a man in my chair, and he’d done everything I’d been meaning to.'] });
V('STAN', { id: 'b_stan', in: ['under','ue'],
  2: ['There was writing on the string when I wound it up. Tiny. It says “stop pulling”.'],
  4: ['I’ve run out of hole.|*The string’s gone slack. It’s lying all over his boots.|Thirty-one years. I heard it touch. It was just somebody’s floor, and somebody said “hello?”'] });
V('KEITH, I’M FINE', { id: 'b_fine', in: ['under','ue'],
  2: ['How are you?|YOU: I’m fine.|*There’s a clunk in the pipe behind him. He doesn’t turn round. He just closes his eyes.'],
  4: ['None came in today. Not one “fine”. I sat here with the sack open.|YOU: That’s good.|It’s not that they’re telling the truth, love. It’s that nobody’s asked.'] });
V('JUNE, SMALL', { id: 'b_junesmall', in: ['under','ue'],
  3: ['Yours have started coming in small. “I’m nearly home.” “I’ll not be long.” They’re like little gloves.'] });
V('DES', { id: 'b_desuf', in: ['under','uf'],
  2: ['I’ve got a new one. “It’s nice, considering.” I’m not happy with “considering”. It lets a draught in.'],
  4: [{ l: 'Tell me it’s nice.', a: [['It’s nice, Des.', '*He listens to it all the way down.|You see, that’s GOOD. That’s how you do it. You nearly had me.'], ['It’s not.', '*He breathes out. He looks ten years younger, and it’s awful.|No, it’s not, is it? Don’t tell the ones by the door.']] }] });
V('SERGEANT US', { id: 'b_usgt', in: ['under','uh'],
  2: ['They’ve got a spy in our lot. He’s very good. He’s always stood exactly where I am.'],
  4: ['We won.|YOU: Congratulations.|*He’s sat on the sandbags. He’s got both hats on his knee.|It’s ever so quiet. I went over to tell him, and there was only his mug.'] });
V('DUPLICATE DOT', { id: 'b_dupdot', in: ['under','uh'],
  2: ['I did you a spare. Papers, coat, the lot.|YOU: Where is it?|It said it’d walk.'],
  4: ['I can’t find the first one.|YOU: The first what?|*There are a lot of you, in the drawer. They’re very good. They’re only paper.|I thought it was you. Hold still. Hold yourself up to the light.'] });
V('MR. ABEL', { id: 'b_abel', in: ['under','uh'],
  2: [T('queue', 'There’s a very old one I’d love to see. It was a field, first. They say they’re keeping a place in it.|YOU: Who for?|They don’t like to say. It’d go to his head.')] });
V('A COMMUTER', { id: 'b_abc', in: ['under','ug'],
  2: ['Good morning.|YOU: Good morning.|*Something goes across their face, like a bird across a window.|…Nobody’s ever done the other half.'],
  4: ['I’m really looking forward to getting home.|YOU: Where’s home?|*A long, long look.|You’ve got it on. It’s that coat. Can I just hold the sleeve?'] });
V('MISS HUMMER', { id: 'b_hummer', in: ['under','ug'],
  2: ['They were flat, this morning. All of them. Then you came down the stairs and they weren’t.'],
  4: ['They’re doing words now.|*You can hear it. It’s very low. It’s every cupboard in the place.|*“Hush, now. Not long.”|I used to sing that. I don’t know who to.'] });
V('THE STOKER', { id: 'b_stoker', in: ['under','uc'],
  3: ['One wouldn’t burn, before. It was only a bit of card. Name, date of birth.|*He’s got it in his top pocket. He doesn’t show you. He does the pocket up.'] });
V('THE BELL MINDER', { id: 'b_bellmind', in: ['under','uc'],
  2: ['It’s ninety-one seconds now.|YOU: Is that bad?|It’s only a second. It’s where it’s getting it from.'] });
V('GRANDMOTHER', { id: 'b_eggran', in: ['egypt','egtomb','egshow'],
  2: ['You’ve your mother’s feet.|YOU: You’ve never met my mother.|I know the prints. She came in, and she went round everybody asleep, and she looked at each one.'] });
V('THE LANDLADY', { id: 'b_grandhotel', in: 'egypt',
  3: ['I’ve let your room.|YOU: I never had a room.|No. He said you’d say that. He’s paid up to the end.'] });
V('BIG JOHN', { id: 'b_bigjohn', in: ['ice','edsea','edcoast','hollow'],
  2: ['I had a dream I was small. Joan wouldn’t come near me all morning.'],
  4: ['Joan’s gone to look at the edge.|YOU: When?|*There’s two mugs out. One’s frozen.|She’ll be a while. She likes to look at a thing till it stops.'] });
V('FOREMAN', { id: 'b_foreman40', in: 'forty',
  2: ['That’s your street, that is. We’ve done it one inch to the foot. We’ve done YOU one inch to the foot.|*He’s got something in his hand. He closes it.'],
  4: ['We’ve had orders to strike it.|YOU: Strike what?|*He looks at the street. He looks at a very small lit window, on the fourth floor.|I’m leaving that one till last.'] });
V('THE CONCIERGE', { id: 'b_conc', in: 'lobby',
  2: ['Checking out?|YOU: I haven’t checked in.|*He turns the book round. You have. You’ve done it every night since 1961. It’s a child’s writing to start with.'],
  4: ['We’ve no more rooms, sir. It isn’t that they’re full.|*He opens a door for you. There’s a good carpet, and then there’s nothing at all.|It’s that they’ve stopped.'] });
V('HOB', { id: 'b_ghosthob', in: 'isle',
  2: ['You’re on the noes. I’ve got the book. There’s eleven of us, and there’s a gap, and there’s you.'],
  4: ['Did you say it?|YOU: Say what?|*He shuts the book, and looks out at the water, and all of a sudden he’s only an old man on a rock.|You’d tell me if you’d said it.'] });
RH.duet('THE FRONT OF THE QUEUE', 'THE MIDDLE OF THE QUEUE', { id: 'b_qduet', in: 'a1887', 0: ['Has it moved?|It’s breathing.|I meant the queue.|So did I.', 'Who’s that in front of you?|Nobody. I’m the front.|He’s very tall.'], 2: ['He’s going to walk past.|Which one?|The one who’s late.'], after: { 3: ['He didn’t know us.'], 4: ['He’s got so old. He was only here this morning.'] } });
RH.duet('SERGEANT US', 'SERGEANT THEM', { id: 'b_sgts', in: 'uh', 0: ['Halt!|YOU halt.|I’ve halted.|So have I.|Same time tomorrow?'], 2: ['Whose side’s he on?|He’s on the other side.|Of which?'], after: { 3: ['That’s him. The one it was for.'], 4: ['Don’t tell him we lost.'] } });
RH.duet('TWIN', 'OTHER TWIN', { id: 'b_twins', in: 'a2207,a2207d', 0: ['Tell him I’m not talking to him.|He says he’s not talking to you.|I HEARD him.|He says he heard.'], after: { 3: ['He had a brother as well, him.'] } });
RH.duet('DEREK, KIND', 'KEITH, I’M FINE', { id: 'b_sorters', in: 'ue', 0: ['Kind?|“I love it. Where did you get it?”|Kind. Oh, that’s VERY kind.'], 2: ['That’s his mum’s writing.|Don’t read it out.|It just says “no reason”.'], after: { 3: ['Did he see the sack?'], 4: ['Leave it. He’ll want to have found out himself.'] } });

// ---- which pool. Nothing for the town up top: that's js/voices/
const SET = { cairo: 'egypt egtomb egshow', nothing: 'desert studio nvunder nvdeep', edge: 'ice hollow edweather edcoast edsea', sea: 'sea seship atlantis', woods: 'loch grove wdtwin', forty: 'forty bunker c4elm', mud: 'mdfair mdarch', rooms: 'rmback', point: 'point ptship', ring: 'rgring rgfarm rgmid', hunt: 'hngame hnfar hnrug', marks: 'mkstones mkheads mktower mklines mkpeak mklady', dens: 'street airport office lab server wave metro clock mall lobby dig crypt mdgrand', ward: 'ward', nick: 'nick' }, IN = {};
for (const k in SET) for (const s of SET[k].split(' ')) IN[s] = k;
const AGE = { a1707: 1, a1887: 1, a1999: 1 }, ROBOT = /^rb/, KID = /kid|child|girl|boy/, DUMB = /goat|cow$|horse|dummy|cat$|dog|fish$|duck|pigeon|scare|mtsca|legs|swan|wolf|deer/;
function spot(n) {
  const W = RH.W, who = String(n && n.who || ''), age = W.def && W.def.age; if (ROBOT.test(who)) return RH.future && !RH.future(W) ? 'nights' : 'bot'; if (AGE[age]) return age;
  if (AGE[W.id]) return W.id; if (/^a2207/.test(W.id)) return !n || n.tw === 'ducts' ? 'ducts' : null; if (W.id === 'under') return n && n.tw ? PO[n.tw] ? n.tw : null : 'metro'; if (W.id === 'city') return n && n.tw === 'isle' ? 'isle' : null; return IN[W.def && W.def.set] || null;
}
// the next line of a pool, in the order they're written (some answer the one before). Each is heard once in a game, then it's back to their own words
const next = (p, k) => { const m = FAR().m; for (let i = k, n = 0; i >= 0 && n < 2; i--) { const l = PO[p][i]; if (!l) continue; n++; for (const q of l) { const h = hash(typeof q === 'string' ? q : q.l); if (!m[h]) { m[h] = 1; return q; } } } return null; };
const hash = (t) => { let h = 7; for (let i = 0; i < t.length; i++) h = h * 31 + t.charCodeAt(i) >>> 0; return h.toString(36); };

// ---- what's happened to you
const when = (c) => c === 'odd' ? !!(RH.times && RH.times.odd && RH.times.odd()) : c === 'y4' ? ['a1707', 'a1887', 'a1999', 'a2207'].every(a => ((S().ti || {}).seen || {})[a]) : V.is(c, [6, 0]);
const memory = (n, k) => { const m = FAR().m, id = AGE[spot(n)] ? spot(n) : RH.W.id; if (n.fq || (S().far.q = (S().far.q || 0) + 1) % 3) return null; n.fq = 1; for (const [c, a, b, l, w] of ME) { if (k < a || k > b || w === 'past' && !AGE[id] || w === 'out' && !AGE[id] && id !== 'city') continue; const h = hash(l); if (!m[h] && when(c)) { m[h] = 1; return l; } } return null; };

// ---- was that only talk? Watch them say it once
let obs = null; const chat0 = RH.chat, ask0 = RH.ui.ask;
RH.chat = (l, ...a) => { if (obs && Array.isArray(l)) { obs.n++; const q = l.find(s => s[0] && !/^(YOU|TOI)$/.test(s[0])); if (q) obs.who ||= q[0]; } return chat0(l, ...a); };
RH.ui.ask = function (...a) { if (obs) obs.ask = 1; return ask0.apply(this, a); };
const jobs = () => JSON.stringify(S().jobs || 0), key = (n, p) => hash(p + (n.tw || '') + (n.name || n.who || '') + (n.name ? '' : Math.round(n.x) + ',' + Math.round(n.z)));
const busy = (n) => { if (V.hot()) return true; const A = RH.jobs, j = A && A.active && A.active(); if (n.job && A && !A.done(n.job)) return true; if (typeof n.fresh === 'function' ? n.fresh() : n.fresh) return true; return !!(j && A.task(RH.W)); };
// somebody of ours who's said all they had at this stage: one good line's no good three times. From then on they're like anybody else there
const done = (n, v, k) => {
  const s = (S().vo || {})[v.id]; if (!/^b_/.test(v.id) || !s) return false; if (v.if && !(s[4] & 1) && V.is(v.if[0][0], s)) { if (n.vk > 0) n.vt = undefined; return false; } // the end of a thread doesn't wait for you to go away and come back
  if (s[3] !== k) return false; let l = null; for (let i = k; i >= 0 && !l; i--) l = v[i]; return !l || s[2] >= l.length;
};
// what they'd say this time: null for their own words
const turn = (n) => {
  if (!n || n.cop || n.quiet || !n.talk) return null; const k = RH.known(), v = V.of(n); if (v && !done(n, v, k)) return null; const p = spot(n); if (!p || !PO[p] || n.who && DUMB.test(n.who) && !KID.test(n.who)) return null; if (busy(n)) return null;
  const P = FAR().p, id = n.fk ||= key(n, p); if (P[id] === 2) return null; const small = KID.test(String(n.who)) && p !== 'bot' && p !== 'nights'; n.fv = (n.fv ?? -1) + 1; if (n.first) return null;
  // C.folk are only ever talk
  const known = n.plain || v || P[id] === 1;
  if (!known && (k < 3 || n.fv)) return { watch: id }; const mine = k < 2 ? n.fv % 2 === 1 : k < 4 ? n.fv % 2 === 0 : n.fv % 3 !== 2; if (!mine) return null;
  const q = !small && p !== 'bot' && p !== 'nights' && memory(n, k); if (q) return { q }; const l = next(small ? 'kid' : p, k); return l ? { q: l } : null;
};
// ours or their own: js/voices.js isn't to add the town's
const talk0 = RH.talk, bare = (n) => { const a = n.plain, b = n.vo; n.plain = 0; n.vo = null; try { return talk0(n); } finally { n.plain = a; n.vo = b; } };
RH.talk = async (n) => {
  if (RH.locked) return talk0(n); let t = null; try { t = turn(n); } catch (e) { console.warn('voices2', e); } if (!t) { if (!n || !spot(n)) return talk0(n); const v = V.of(n), k = RH.known(); return v ? done(n, v, k) ? bare(n) : talk0(n) : n.plain ? bare(n) : talk0(n); }
  if (t.watch) { const o = obs = { n: 0 }, j = jobs(), id = RH.W.id; try { return await talk0(n); } finally { if (obs === o) obs = null; if (o.n || o.ask) { const ok = o.n === 1 && !o.ask && o.who && jobs() === j && RH.W.id === id; FAR().p[t.watch] = ok ? 1 : 2; if (ok) n.fs = o.who; } } }
  const o = n.talk, w = async () => { n.talk = o; await V.speak(t.q, n.name || n.fs || ''); }; n.talk = w; try { return await bare(n); } finally { if (n.talk === w) n.talk = o; }
};
RH.far = { spot, turn, T, J, PO, ME, SET };
})();
