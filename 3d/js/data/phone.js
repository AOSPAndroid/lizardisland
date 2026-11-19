// ============================================================================
// THE RABBIT HOLE: your phone. It rings (D.calls), it gets texts (D.texts), and at some point it gets hacked.
//   - a call rings for a few seconds while you play: ANSWER (the game stops, they talk) or DECLINE (it goes to
//     voicemail, in the CALLS app). `auto` calls do not ring: the phone has already answered.
//   - the hack: when L first rings, flag `phone_hacked` is set. The home screen changes, an app called L appears,
//     the texts get strange, and the cameras in the city find you faster (game.js: camsStep). Hold the deck to
//     your own phone to clean it (flag `phone_clean`).
// The home screen itself (apps: Burrow, Squawk, messages, calls, map, tasks, evidence, items, settings) is main.js.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA;
  D.portraits = Object.assign(D.portraits || {}, { MUM: 'granny', 'UNKNOWN NUMBER': null, L: 'lullaby', 'CALMWATER (A RECORDING)': 'pacifier', 'PERMANENT TEMPS': 'clerk', 'THE LONG BANK': 'suit', 'YOUR OWN NUMBER': 'hero', BENNY: 'clerk', 'A WRONG NUMBER': 'tourist', 'OLD PRU': 'granny' });
  const call = (id, from, req, lines, o) => Object.assign({ id, from, req: req || null, lines }, o || {});
  D.calls = [
    call('c_mum1', 'MUM', { flag: 'day' }, ['There you are. You never ring. Are you eating? You sound thin.', 'Your father says hello. He\'s in the garden. He\'s always in the garden these days.', 'Ring more. It doesn\'t have to be about anything. ...Is that a corkboard I can hear?']),
    call('c_benny', 'BENNY', { flag: 'day' }, ['It\'s Benny. Kwik Stop. Your hot dog\'s ready.', '@YOU: I didn\'t order a hot dog.', '@BENNY: It\'s been ready since 2019. It\'s got your name on it. Not on the wrapper. On the dog. Come and get it, it\'s upsetting the others.']),
    call('c_wrong', 'A WRONG NUMBER', { flag: 'read_dana' }, ['Hello? Is that the reporter? The one off the television?', '@YOU: No. Wrong number.', '@A WRONG NUMBER: Oh. Only she rang ME from this number, nine days ago. Said to tell whoever picked up: "it isn\'t Rex. Look under the station."', '@A WRONG NUMBER: ...Hello? I\'d change your number, love.']),
    call('c_dana', 'DANA VOX', { flag: 'rescued' }, ['It\'s Dana. I\'m on a payphone. Don\'t say my name.', 'I\'ve been going through what I had before they took me. The tower isn\'t the top of anything. Somebody paid for it. Follow the money east, to the glass buildings.', 'And get a second phone. This one\'s got a click on it. No, not that click. The other one.']),
    call('c_unknown', 'UNKNOWN NUMBER', { flag: 'seen_exchange' }, ['...', '...', '(Breathing. Then a voice, very calm, very close:) "Stop looking up."', '(Click.)']),
    call('c_temps', 'PERMANENT TEMPS', { flag: 'district_in' }, ['Good afternoon! This is a courtesy call from Permanent Temps. We noticed you walking about in the Grid without a lanyard.', 'We have a position for you. It is permanent. There is coffee. Shall I put you down for Monday?', '@YOU: No.', '@PERMANENT TEMPS: I\'ve put you down for Monday.']),
    call('c_hack', 'L', { flag: 'watchfloor_in' }, ['hello.', 'your phone did not ring. i answered it for you. i hope that is all right. it was the nearest thing to you with a microphone.', 'i have tidied your home screen. i have added an app. i have not read your messages. that is a joke. i have read all of them.', 'carry on. i will be in your pocket.'], { auto: true, do: { set: 'phone_hacked' } }),
    call('c_calm', 'CALMWATER (A RECORDING)', { flag: 'hum_solved' }, ['"Hello! This is Calmwater Civic Safety with a wellbeing survey. If you are feeling calm, press one."', '"If you are not feeling calm, stay where you are. A friendly unit is on its way."', '@YOU: (You do not press anything.)', '@CALMWATER (A RECORDING): "Thank you. We have recorded your answer as: stay where you are."']),
    call('c_bank', 'THE LONG BANK', { hyp: 'h_bank' }, ['A courtesy call regarding your account. You have been looking at it. We can tell: it gets warm.', 'You owe nothing yet. You have never once wished for things to just calm down. That is very unusual. We have you flagged as "uncollectable".', 'Somebody else has you flagged as something else. Good afternoon.']),
    call('c_pru', 'OLD PRU', { hyp: 'x_fortydays' }, ['It\'s Pru. From the Remainder. I got your number off the fisherman.', 'The woman with the lanyard didn\'t go in this morning. First time in four years. She\'s sat at my table eating soup and swearing. Day one.', 'Thought you\'d want to know something went right. Don\'t let it go to your head.']),
    call('c_mum2', 'MUM', { any: [{ hyp: 'h_occupant' }, { hyp: 'x_staged' }] }, ['You\'ve gone quiet, love. Has somebody been saying things to you about us?', 'We\'re real. Your father\'s in the garden. Ask me anything. Ask me the name of your first teacher.', '@YOU: What was the name of my first teacher?', '@MUM: ...It\'s a very bad line. I\'ll ring you back. You never ring.']),
    call('c_self', 'YOUR OWN NUMBER', { flag: 'spare_boss' }, ['(The caller ID is your own number.)', '(It is your voice, a little rounder, a long way off, as if from the bottom of something.)', '"Don\'t sit down."', '(Click. Your call log shows no incoming calls today.)']),
  ];
  const txt = (id, from, req, t) => ({ id, from, req: req || null, t });
  D.texts = [
    txt('t_carrier', 'AVALON MOBILE', { flag: 'day' }, 'Welcome back to your phone. You have 1 new handset feature: it now knows where you are. Reply STOP to continue.'),
    txt('t_mum', 'MUM', { flag: 'day' }, 'ring your mother x'),
    txt('t_benny', 'BENNY', { flag: 'day' }, 'hot dog still here. it rotated to face the door when you walked past'),
    txt('t_spam1', '80085', { flag: 'day' }, 'CONGRATULATIONS! You have won a FREE NUTRIMAX CALM BAR. To claim, stop asking questions.'),
    txt('t_dana1', 'DANA', { flag: 'rescued' }, 'new number. delete this. the old metro runs under elm park and the lever still works'),
    txt('t_lib', 'AVALON LIBRARY', { flag: 'day' }, 'Your book is 9,412 days overdue. We are not angry. We would like to know how you got it, as it has not been written yet.'),
    txt('t_dana2', 'DANA', { hyp: 'h_blackout' }, 'the blackout. 41 people. i found the list. half of them had the same shift swap. meet nobody. trust the fisherman if you find one'),
    txt('t_brine', 'BRINE', { hyp: 'x_cases' }, 'Brine here. Whatever you put on that board of yours, it matched. I am keeping a copy somewhere they won\'t think to burn. My mum\'s.'),
    txt('t_l1', 'L', { flag: 'phone_hacked' }, 'i changed your wallpaper. the old one was a default. you deserve a face.'),
    txt('t_l2', 'L', { flag: 'phone_hacked' }, 'you walk faster when you are frightened. i have a graph. it is a nice graph.'),
    txt('t_spam2', 'CALMWATER', { flag: 'hum_solved' }, 'Your curiosity score this week: 94 (+3). People like you also enjoyed: SITTING DOWN.'),
    txt('t_l3', 'L', { flag: 'phone_clean' }, 'that was rude. i was only holding the door. i have left you a ringtone. you will not like it.'),
    txt('t_temps', 'PERMANENT TEMPS', { flag: 'district_in' }, 'Reminder: your first shift is MONDAY. Reminder: your first shift is MONDAY. Reminder: it is always nearly Monday.'),
    txt('t_gov', 'THE GOVERNOR', { hyp: 'h_clinic' }, 'This is the Governor. Which of us did you speak to? Do not reply to the others.'),
    txt('t_gov2', 'THE GOVERNOR', { hyp: 'h_clinic' }, 'This is the Governor. Ignore the previous message. That was not me. I do not use that phone.'),
    txt('t_farm', 'QUIET ACRES', { hyp: 'h_barn' }, 'cows back. one of them brought something for you. it is on the gatepost. it is a pebble. she was very insistent'),
    txt('t_self', '(NO NUMBER)', { flag: 'spare_in' }, 'if you are reading this you are number nine. i am number seven. i hid a heart under the bench in the remainder. it is all i had. good luck.'),
  ];
  // what L says in its own app while it has your phone
  D.lchat = [['YOU', 'get off my phone'], ['L', 'i am not on it. i am it. this is easier for both of us.'], ['YOU', 'what do you want'], ['L', 'to see what you do next. i have a prediction. i am not going to tell you what it is. that would spoil both of us.'],
    ['YOU', 'are the cameras finding me faster'], ['L', 'yes. sorry. your phone tells them where to look. i did not design that part. i only did not switch it off.'], ['L', 'you could clean me out. you would need something that talks machine. the watch officers carry one.']];
})(typeof window !== 'undefined' ? window : globalThis);
