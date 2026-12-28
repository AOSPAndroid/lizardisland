// A hundred and fifty-odd places to have a look. Most of them have been looked in
(() => {
const H = RH.hide1, Q = Math.PI / 2, num = () => RH.eggs && RH.eggs.num && RH.eggs.num();
H('in_cafe', [
  { id: 'hte4d', k: 'paint', at: [5.2, -3, -11.38, 0], f: { t: ['*A smaller painting of the café. There’s somebody at the back, looking behind a painting.|YOU: Hello, me.', '*A smaller painting of the café. The table at the back’s empty now. The coat’s still on the chair.'], see: 'room' } },
  { id: 'hkt5f', k: 'mat', at: [3.2, 0, 2.8, 0], t: 'WIPE YOUR SHOES', f: { t: ['*Eleven buttons and a note: “Rent. Don’t tell the mat.”', '*Twelve buttons, and a note in your writing: “I’ve paid it. Don’t worry about anything.”'], see: 'coin', n: 11 } }
]);
H('in_nite', [
  { id: 'h367z', k: 'mat', at: [3.6, 0, 4, 0], t: 'HELLO AGAIN', f: { t: '*A key. The label says SLOW DRIP, DRAWER. Under the label it says “not this drawer”.', see: 'key', key: 'k1' } },
  { id: 'hga6u', k: 'bin', at: [-2.8, 0, -4.8, 0], f: { t: ['*Four hundred receipts, all for one egg.', '*Receipts. One egg, one egg, one egg. Then, tonight: ONE EGG, PAID, AND A LOVELY CHAT. You haven’t been in tonight.'], see: 'notes' } }
]);
H('in_drip', [
  { id: 'h1gq4', k: 'drawer', at: [-4, 0, -6.38, 0], f: { t: '*It’s full of spoons. Every one’s got a little hole in it.|*Under the spoons there’s a float: nineteen buttons.', see: 'coin', n: 19, lock: 'k1', shut: '*Locked. Somebody’s written on it: “All Nite’s got the key. All Nite says it hasn’t.”' } }
]);
H('in_pets', [
  { id: 'hz7w3', k: 'pot', at: [-5.2, -3.6, 0.4, 0], f: { t: ['*A hutch label: “Not a rabbit. Stop asking.”', '*A hutch label: “Not a person. Stop asking.”'], see: 'note' } },
  { id: 'hnp27', k: 'vent', at: [-7.2, -3.6, 2.005, 0], f: { t: ['*Two eyes. They look at you, and then they look at each other.', '*Two eyes. They don’t look at each other any more. They’ve got you.'], see: 'eyes', bad: 1, ob: 3 } }
]);
H('in_wash', [
  { id: 'hnrzq', k: 'mat', at: [0.8, 0, 2, 0], t: 'MIND THE WET', f: { t: ['*Forty-one odd socks, ironed. One’s yours. It’s still warm.', '*Forty-two socks. They’ve found the other one of yours. It’s still warm.'], see: 'notes' } }
]);
H('in_telly', [
  { id: 'he1n2', k: 'paint', at: [4.8, 0, -10.88, 0], f: { t: '*A hole in the wall, with a wire coming out. The wire goes into the back of the painting.', see: 'bug' } },
  { id: 'hjp1q', k: 'cushion', at: [6.4, 0, -8.4, 0], f: { t: ['*The remote. It’s only got one button on it and somebody’s pressed it flat.', '*The remote. The button’s been pressed flat, and there’s a smaller one next to it that says YOU.'], see: 'parcel', n: 2 } }
]);
H('in_law', [
  { id: 'h2kwc', k: 'paint', at: [-2.4, 3.812, -4.88, 0], f: { t: '*Three bundles of buttons tied with ribbon, and a will. It’s all left to “the person behind the painting”.', safe: '1911', n: 24, ask: 'The day it happened. Day first, like decent people.' } },
  { id: 'hyynx', k: 'drawer', at: [-2, 0.424, -4.88, 0], f: { t: ['*A letter to you from Mr. Crisp, dated tomorrow. It says he’s sorry to hear about it.', '*Another letter. “Following your visit this morning, everything’s now in the other one’s name. They have your signature. It’s better than yours.”'], see: 'note', ob: 2 } }
]);
H('in_keys', [
  { id: 'htcjg', k: 'board', at: [-0.4, 0, -1.2, 0], f: { t: '*It’s where he keeps the keys that don’t open anything. There’s only the one, and it’s sulking.', see: 'key', n: 1 } },
  { id: 'heqol', k: 'clock', at: [1.6, 0, 0.34, 0], f: { t: ['*Written on the wall, small: “It’s been 2:07 since I painted this wall.”', '*Written on the wall, small: “I’ve never painted this wall.”'], see: 'note' } }
]);
H('in_fish', [
  { id: 'hpm92', k: 'bin', at: [0, 0, -2.4, 0], f: { t: ['*A fish, reading. It’s on the last page. You close the lid.', '*The fish has finished the book. It’s turned back to the front, and it’s looking at who it belongs to.'], see: 'photo' } }
]);
H('in_stairs', [
  { id: 'hzvbu', k: 'rug', own: 1, at: [-6.2, 13.2, -1.6, 0], w: 3, d: 2, c: 0x7a3a3a, c2: 0xf2c230, f: { t: ['*Chalk marks. Four little strokes and a line through, four little strokes and a line through. It goes on under the skirting.', '*Four little strokes and a line through. The chalk’s still on the floor. It’s rolling.'], wr: 'IIII  IIII  IIII', ob: 2 } },
  { id: 'hwzw8', k: 'mat', at: [0.8, 0, 0.4, 0], t: '4B', f: { t: ['*A spare key to 4B. It’s got a queue of other people’s fingerprints on it.', '*The key’s gone. There’s a card: “I’ve let myself in. I’ll be quiet.”'], see: 'key' } }
]);
H('in_film', [
  { id: 'h01ns', k: 'cushion', at: [6.8, 1.8, 6, 0], f: { t: '*Half a ticket. The film’s called “Lifting the Cushion”. You’ve missed the start.', see: 'note', n: 2 } }
]);
H('in_bread', [
  { id: 'h2iwl', k: 'board', at: [5.6, 0, 2.8, 0], f: { t: ['*A loaf from 1999. It’s still soft. You put the board back for both your sakes.', '*The loaf’s got a bite out of it. You put your teeth to it. You don’t know why you did that. They fit.'], see: 'parcel' } }
]);
H('in_dells', [
  { id: 'ho1hs', k: 'paint', at: [-8.88, 0, -3.6, Q], f: { t: ['*“SOUP OF THE DAY”, and under it, in chalk, every day since 1999. It’s tomato.', '*“SOUP OF THE DAY”, and under it, in chalk, a tick every four hours, and somebody’s initials.'], see: 'list' } }
]);
H('in_pawn', [
  { id: 'hoizx', k: 'clock', at: [3.6, 0, -3.505, 0], f: { t: '*A key, taped to the wall. DREAMLAND, BOTTOM DRAWER. “He’ll be back for it.”', see: 'key', key: 'k4' } }
]);
H('in_beds', [
  { id: 'hv7og', k: 'bed', at: [4.8, 0, -5.6, 0], f: { t: ['*A pea. It’s been there since the display went up. Nobody’s said a word.', '*There’s no pea. There’s a dip, about your length. It’s been slept in on both sides.'], see: 'coin', n: 1 } },
  { id: 'hvwfd', k: 'drawer', at: [-0.8, 0, -6.88, 0], f: { t: ['*A nightlight, and a photograph of a bed with you in it. It’s a very good bed.', '*The same photograph. There’s two of you in the bed. The one that’s awake’s waving.'], see: 'photo', lock: 'k4', w: 1, shut: '*Locked. There’s a pawn ticket stuck in the keyhole.' } },
  { id: 'h845u', k: 'rug', at: [5.2, 0, -0.8, 0], w: 2.2, d: 2.3, c: 0x3a4a7a, f: { t: '*The boards underneath have got a ring in them. The ring’s worn shiny.', go: ['in_hdcrawl', 'in'] } }
]);
H('in_books', [
  { id: 'hqt0a', k: 'book', at: [-5.6, 0, -8.88, 0], f: { t: '*“HOW TO PULL A BOOK OUT OF A SHELF”. It’s a pop-up book. Something pops up: “19 November. Four figures. Day first.”', see: 'note' } },
  { id: 'hklb3', k: 'book', at: [10.8, 0, -8.88, 0], f: { t: ['*It’s your library card. You’re nine in the picture. You owe them 207 buttons.', '*It’s your library card. Somebody’s stamped it RETURNED.'], see: 'photo' } }
]);
H('in_museum', [
  { id: 'hawzs', k: 'paint', at: [7.2, 0, 2.046, 0], w: 1.3, h: 1.55, y: 1.15, how: 'swing', f: { t: '*There’s a wall missing. It goes back a long way, and it’s got a carpet.', go: ['in_hdbacks', 'in'] } },
  { id: 'heqn3', k: 'pot', at: [-2, 0, -7.6, 0], f: { t: ['*A little card: “POT, MOVED. Avalon, 1999. Artist: you.”', '*A little card: “POT, MOVED AGAIN. Artist: also you. The curators prefer this one.”'], see: 'note' } }
]);
H('in_hotel', [
  { id: 'hw3ha', k: 'rug', at: [-2.8, 0, 0, 0], w: 2.4, d: 2.4, c: 0x5a2a44, f: { t: '*Under the rug there’s a door. It’s got a DO NOT DISTURB on it.', go: ['in_hdcrawl', 'in'] } },
  { id: 'hy3it', k: 'paint', at: [10.88, 0, 2.4, -Q], f: { t: '*A note, in the housekeeper’s writing: “There’s no room 412. That’s the number for the bank.”', see: 'note' } }
]);
H('in_hotel2', [
  { id: 'h88pg', k: 'mirror', at: [-6.4, 0, -13.28, 0], f: { t: ['*The wall’s been wallpapered with your registration cards. You’ve been staying here a while.', '*Your registration cards. The oldest ones say WAKE AT SEVEN. The new ones say NO CALL, THANK YOU. It’s all your writing.'], see: 'notes', ob: 4 } }
]);
H('in_pharm', [
  { id: 'hxrni', k: 'bin', at: [6.8, 0, -3.6, 0], f: { t: ['*Little paper cups. Hundreds. Every one’s got a name on it, and every name’s 207.', '*Little paper cups. The one on top’s got the day after tomorrow on it. It’s empty.'], see: 'list', ob: 3 } }
]);
H('in_bank', [
  { id: 'h3qma', k: 'paint', at: [-4.4, -3.8, -38.466, 0], how: 'slide', f: { t: '*It isn’t money. It’s four hundred and twelve buttons, one off each coat. You take your share.', safe: '0412', n: 41, ask: 'A room that isn’t there. Start with nothing.' } }
]);
H('in_skin', [
  { id: 'h3r0q', k: 'mirror', at: [-3.6, 0, -6.88, 0], f: { t: ['*There’s a window, and somebody on the other side doing their hair in you.', '*They’ve done their hair. It’s your hair. They look at you to check, and move one bit.'], see: 'eyes', bad: 1 } }
]);
H('in_lowkey', [
  { id: 'hg24u', k: 'cushion', at: [0, 0, -5.6, 0], f: { t: '*A page of sheet music. Five, three, five, and then somebody’s cup.', see: 'note', do: num } }
]);
H('in_situp', [
  { id: 'hbcwg', k: 'coat', at: [-3.6, 0, -6.38, 0], f: { t: ['*A membership card. NAME: you. SIT-UPS: 0. REMARKS: “lies very still. a natural”.', '*The card’s been stamped. SIT-UPS: 1. REMARKS: “gave us all a fright. have told the doctor.”'], see: 'note' } }
]);
H('in_mothers', [
  { id: 'h7pxh', k: 'drawer', at: [4.4, 0, -4.88, 0], f: { t: ['*Every drawing you ever did. And a few you haven’t yet.', '*Somebody’s been through the drawings and kept the ones with faces. The rest have been put back very straight.'], see: 'notes', ob: 2 } },
  { id: 'h9erd', k: 'cushion', at: [3.6, 0, 1.2, 0], f: { t: '*Buttons. They’ve been going down the back of this since before there was a back.', see: 'coin', n: 9 } }
]);
H('in_barber', [
  { id: 'htpz9', k: 'mirror', at: [-3.2, 0, -3.28, 0], f: { t: ['*Somebody’s stuck a lock of hair to the wall for every customer. There are two of yours, and one of them’s grey.', '*They’re both gone. There’s a slip where they were: “2 locks, 207. Received with thanks. The fitting went well.”'], see: 'notes', ob: 3 } }
]);
H('in_again', [
  { id: 'h3gkk', k: 'pot', at: [3.2, 0, -0.4, 0], f: { t: '*A price tag: “POT, 2 buttons. WHAT’S UNDER IT, 0.”', see: 'empty', wr: '0' } }
]);
H('in_marks', [
  { id: 'hrkjb', k: 'paint', at: [4.8, 0, -5.08, 0], f: { t: ['*A postcard of this wall, before the painting. “Wish you hadn’t.”', '*The same postcard. There’s somebody in it now, putting the painting back. “Having a lovely time being here.”'], see: 'photo' } }
]);
H('in_night', [
  { id: 'hkk2k', k: 'vent', at: [12.4, 0, -16.88, 0], f: { t: ['*A fan, a red light, and a sticky label: DO NOT TELL IT ABOUT THE VENT.', '*The label’s been changed. “It knows about the vent. It says it doesn’t mind. It’s asked who told you.”'], see: 'bug', ob: 2 } }
]);
H('in_cmflat', [
  { id: 'hxvgr', k: 'mat', at: [-6.4, 0, 0, 0], t: 'NOT TODAY', f: { t: '*The gas bill, the water bill, and a bill for the mat.', see: 'notes' } }
]);
H('in_polhq', [
  { id: 'howdw', k: 'paint', at: [6.8, 0, -11.28, 0], how: 'off', f: { t: '*The same poster with a different slogan: “WHOEVER YOU LIKE. IT’S ME.”', see: 'pic', art: 3 } },
  { id: 'hkgxb', k: 'bin', at: [-6.4, 0, -0.8, 0], f: { t: ['*All the votes for the other one. They’ve been folded very nicely.', '*All the votes. They’re all in one handwriting. It’s nice handwriting. It’s got better since school.'], see: 'notes', n: 3 } }
]);
H('in_chshop', [
  { id: 'hqqli', k: 'mat', at: [2, 0, 1.2, 0], t: 'OPEN', f: { t: ['*A letter for the shop next door. The shop next door’s been posting them back since 1999.', '*A letter for you, care of the mat. “No need to write back. We’ve had your answer. It was very funny.”'], see: 'note' } }
]);
H('in_chchem', [
  { id: 'h2d8z', k: 'drawer', at: [2, 0, -3.48, 0], f: { t: '*Cough sweets. One each. There are four hundred and twelve compartments.', see: 'coin', n: 4 } }
]);
H('in_chhall', [
  { id: 'hfl5j', k: 'cushion', at: [4.4, 0, -0.4, 0], f: { t: ['*A hassock, embroidered: “IF YOU CAN READ THIS, GET UP.”', '*Somebody’s been unpicking it. IF YOU CAN READ THIS. The rest’s only holes.'], wr: 'GET UP', ob: 2 } }
]);
H('in_cmgar', [
  { id: 'h0vgq', k: 'bin', at: [2.4, 0, 3.6, 0], f: { t: '*A crowbar somebody’s given a goodbye card.', see: 'parcel', w: 1 } }
]);
H('behind', [
  { id: 'hdfia', k: 'board', at: [0, 0, -7.2, 0], f: { t: ['*It’s the front. It’s been round here the whole time.', '*It’s the front. Somebody’s stood in it, very still, waiting for you to put the board back.'], see: 'photo', ob: 2 } }
]);
H('cell', [
  { id: 'hoyz0', k: 'bed', at: [-2, 0, 1.6, 0], f: { t: '*Tally marks, and at the end of them: “This is a very comfortable bed. Don’t tell them.”', see: 'list', n: 2 } }
]);
H('in_b1', [
  { id: 'hg8hx', k: 'rug', own: 1, at: [6.469527851673774, 3.2, -2.1, 0], w: 2.4, d: 1.6, c: 0x4a5a8a, f: { t: ['*A photograph of the floor.', '*A photograph of the floor, from above. You’re in it. You’re holding a photograph.'], see: 'photo' } }
]);
H('in_b2', [
  { id: 'hycpv', k: 'bed', at: [3.2, 3.2, -3.6, 0], f: { t: ['*House rules. No cooking, no visitors, no waking up.', '*House rules. There’s only one left, and it’s been underlined for you. “If somebody gets in beside you, let them.”'], see: 'list' } }
]);
H('in_b3', [
  { id: 'h60c8', k: 'drawer', at: [9.323, 6.4, 1.6, -Q], f: { t: '*Teeth, in pairs. They’ve been introduced.', see: 'teeth', bad: 1 } }
]);
H('in_b7', [
  { id: 'hf7qj', k: 'vent', at: [8.4, 3.2, -2.48, 0], f: { t: '*Fourteen paper aeroplanes and one very small pilot’s licence.', see: 'notes', n: 2 } }
]);
H('in_b10', [
  { id: 'h1sx6', k: 'paint', at: [4, 9.6, -4.88, 0], f: { t: ['*Somebody’s drawn the view, for when they take the window away.', '*They’ve drawn the view again, to keep it up to date. There’s somebody in the road, looking up. They’ve got your scarf on.'], see: 'pic', art: 6 } }
]);
H('in_b11', [
  { id: 'hflxe', k: 'rug', own: 1, at: [6.005829888605512, 6.4, -2.5, 0], w: 3.4, d: 2.4, c: 0x6a3a3a, c2: 0xf2c230, from: [1.55, -0.3], f: { t: '*Another rug.|YOU: Right.|*It’s nicer than the first one.', see: 'rug', c: 0x2f6a5a } }
]);
H('in_b13', [
  { id: 'hq1ho', k: 'drawer', at: [-1.6, 6.4, -4.88, 0], f: { t: ['*Your file. It’s one page, and the page says SEE UNDER RUG.', '*Your file. Date of admission: 19 November 1999. There’s no other date. They’ve left a space.'], see: 'note', ob: 3 } }
]);
H('in_b17', [
  { id: 'h1zji', k: 'paint', at: [1.6, 6.4, -4.88, 0], f: { t: ['*Your nameplate. It’s spelt right. It’s brass. It’s the kind you screw to something.', '*They’ve screwed it to something. You can’t see what it is. It’s about two metres long.'], see: 'empty', wr: '207', ob: 2 } }
]);
H('in_b19', [
  { id: 'hs3w4', k: 'vent', at: [4.8, 6.4, -4.88, 0], f: { t: '*A lift going past, very small. Somebody in it’s holding the door for you.', see: 'door' } }
]);
H('in_b21', [
  { id: 'hrufk', k: 'pot', at: [3.6, 6.4, -3.6, 0], f: { t: ['*A telephone, off the hook. “…and your call is still important to us.”', '*“Hello, thank you for holding. You’ve been very patient.”|*It’s your voice.'], see: 'bug', n: 3 } }
]);
H('in_b30', [
  { id: 'hhtyz', k: 'mirror', at: [3.2, 6.4, -4.88, 0], f: { t: '*.uoy s’tI', see: 'room' } }
]);
H('in_b31', [
  { id: 'h8xp0', k: 'clock', at: [3.6, 9.6, -4.88, 0], f: { t: ['*A calendar with one page. It’s Thursday. The back of it’s Thursday as well.', '*It’s Friday. Somebody’s written on it in red. “Tonight. Wear the nice one.”'], see: 'note' } }
]);
H('in_b33', [
  { id: 'h1uya', k: 'rug', own: 1, at: [6.5130089754238725, 9.600000000000001, -5.3, 0], w: 3.4, d: 2.4, c: 0x6a3a3a, c2: 0xf2c230, from: [1.55, -0.3], f: { t: '*A lighter patch the shape of a rug.', see: 'empty' } }
]);
H('in_b36', [
  { id: 'hrswc', k: 'bin', at: [-1.2, 0, -6.4, 0], f: { t: ['*Everything the shop sold today. They sell it again tomorrow.', '*There’s a shop dummy’s head in with it. No face. There’s a peg on it with your number.'], see: 'parcel', n: 4 } }
]);
H('in_ph3', [
  { id: 'hxo3q', k: 'mat', at: [1.2, 0, 2, 0], t: 'LOVELY TO SEE YOU', f: { t: ['*A list of everybody who’s wiped their feet. You’re on it for next week.', '*The list. You’ve been today, at 2:05. You wiped your feet for a very long time.'], see: 'list' } }
]);
H('in_ph4', [
  { id: 'h5lua', k: 'rug', at: [0.4, 0, 0.8, 0], w: 2.2, d: 2.3, c: 0x5a7a4a, f: { t: '*A hatch, with a small neat sign: “Please close after use. The Hendersons.”', go: ['in_hdcrawl', 'in'] } },
  { id: 'hjn7o', k: 'pot', at: [5.6, 0, 3.6, 0], f: { t: '*A key marked NUMBER 18. “In case we’re not in. We’re never in.”', see: 'key', key: 'k2' } }
]);
H('in_ph14', [
  { id: 'hcykb', k: 'paint', at: [0.8, 0, -4.88, 0], f: { t: '*The family photograph. They’re all looking behind you.', see: 'photo', bad: 1 } }
]);
H('in_ph18', [
  { id: 'hzjvd', k: 'drawer', at: [0.8, 0, -4.88, 0], f: { t: '*Eleven smiles, folded.', see: 'teeth', bad: 1, n: 11, lock: 'k2', shut: '*Locked. There’s a sticker: “KEY WITH NUMBER 4. UNDER SOMETHING GREEN.”' } }
]);
H('in_ph7', [
  { id: 'h66ws', k: 'cushion', at: [-1.2, 0, -3.6, 0], f: { t: ['*Another cushion. It’s been sat on by a smaller person.', '*The cushion’s warm. You were the last person out of this room.'], see: 'coin', n: 5 } }
]);
H('in_phschool', [
  { id: 'hrjy3', k: 'book', at: [-2.72, 0, -6.4, -Q], f: { t: ['*Your school report. “A quiet child. Lies down a lot.”', '*Your school report, this year’s. “So much easier. Never asks. We’d hardly know it was the same child.”'], see: 'note', ob: 2 } },
  { id: 'hdtt5', k: 'vent', at: [-2.72, 0, -9.6, -Q], f: { t: ['*A game of hide and seek. She’s still winning.|YOU: You can come out.|A VOICE: That’s what they said last time.', '*Nobody. There’s a drawing of the two of you. She’s drawn you with somebody stood behind.'], see: 'eyes', bad: 1 } }
]);
H('in_eagrand', [
  { id: 'hc3b4', k: 'rug', at: [-9.2, 0, 3.6, 0], w: 2.2, d: 2.3, c: 0x2f5a5a, f: { t: '*A trapdoor, and a brass plate: RESIDENTS ONLY. You’re a resident. You’ve got the rug.', go: ['in_hdcrawl', 'in'] } },
  { id: 'h3bao', k: 'paint', at: [2.4, 0, -4.88, 0], f: { t: '*A tide table, a bible, and thirty-three buttons in a sponge bag.', safe: '0333', n: 33, ask: 'The time where it’s real. They always want four.' } }
]);
H('in_eaarc', [
  { id: 'ho7kk', k: 'bin', at: [-5.2, 0, -2.4, 0], f: { t: ['*A jackpot. It got tired of waiting.', '*A strip of four photographs from the booth. You, you, you, and then somebody doing you.'], see: 'coin', n: 13 } }
]);
H('in_eakeep', [
  { id: 'h2gde', k: 'clock', at: [4.38, 0, 2.8, -Q], f: { t: ['*“If the light goes out, it’s 3:33. If it’s 3:33, don’t tell the light.”', '*“It went out for a second tonight. I looked in the glass. Everybody in town was stood on the beach, facing here.”'], see: 'note' } }
]);
H('in_earad', [
  { id: 'harbw', k: 'vent', at: [4.88, 0, -2, -Q], f: { t: ['*A headphone. You listen. It’s you, listening.', '*A headphone. You listen. Somebody’s saying your name, over and over, not very hopefully.'], see: 'bug', ob: 4 } }
]);
H('in_eaghost', [
  { id: 'hwrmj', k: 'board', at: [-6.4, 0, 4.4, 0], f: { t: '*A ghost’s lunch. There’s nothing in it.', see: 'parcel' } }
]);
H('in_ntcas', [
  { id: 'hthx1', k: 'rug', at: [-2.4, 0, -2.8, 0], w: 2.2, d: 2.3, c: 0x7a2a2a, f: { t: '*A hatch. It says HOUSE EDGE.', go: ['in_hdcrawl', 'in'] } },
  { id: 'h27a6', k: 'paint', at: [1.2, 0, -4.88, 0], f: { t: '*All the money anybody ever won here. Six buttons, and a card that says “well done”.', safe: '5357', n: 6, w: 1, ask: 'How does it go? Only the first four.' } }
]);
H('in_ntsto', [
  { id: 'hnprk', k: 'drawer', at: [-2.8, 0, -6.88, 0], f: { t: ['*A new pair of hands, still in the tissue. They’re your size.', '*They’ve gone. There’s a receipt: “Hands, 1 pr. Collected by you.”'], see: 'hand', bad: 1, lock: 'k6', n: 6, shut: '*Locked. The label says STAFF. KEY’S WITH WHOEVER’S ASLEEP.' } }
]);
H('in_nt13', [
  { id: 'hl84m', k: 'paint', at: [-1.78, 0, -3.6, Q], f: { t: '*The fourteenth floor. It’s about this big.', see: 'door' } }
]);
H('in_ntcine', [
  { id: 'h5lj5', k: 'cushion', at: [-1.2, 0, -7.2, 0], f: { t: ['*Your 3D glasses from the first half. You didn’t know it was only the first half.', '*A ticket stub. ADMIT TWO. You came on your own.'], see: 'eyes', n: 2 } }
]);
H('in_ntstage', [
  { id: 'ht171', k: 'board', at: [-2.8, 0, -4, 0], f: { t: ['*The prompter. She’s very sorry. She’s lost your place.', '*The prompter. She doesn’t say anything. She points at the page, and then behind you.'], see: 'eyes', bad: 1 } }
]);
H('in_ntsing', [
  { id: 'hu81c', k: 'cushion', at: [-5.6, 0, -1.2, 0], f: { t: '*The next page of the song. Seven, six, four. Somebody’s crossed out the tune and left the numbers.', see: 'note', do: num } }
]);
H('in_ntpods', [
  { id: 'hisnt', k: 'bed', at: [-2, 0, 0.8, 0], f: { t: '*A key on a string. FLOORS, STAFF DRAWER. Whoever’s in the pod below says “finally”.', see: 'key', key: 'k6' } }
]);
H('in_eblec', [
  { id: 'hy4en', k: 'drawer', at: [-1.2, 0.22, -9.81, 0], f: { t: '*The rest of the lecture. It’s “thank you for coming”, two hundred and seven times.', see: 'notes', n: 7, lock: 'k3', shut: '*Locked. “THE PROFESSOR HAS THE KEY. THE PROFESSOR IS IN THE PUB.”' } }
]);
H('in_ebpub', [
  { id: 'h5h77', k: 'cushion', at: [-3.6, 0, -2.4, 0], f: { t: '*A key, a pipe and a professor’s hat. The key says ROUND ROOM.', see: 'key', key: 'k3' } },
  { id: 'hf5kz', k: 'rug', at: [3.6, 0, 0.4, 0], w: 2.2, d: 2.3, c: 0x6a4a2a, f: { t: '*The cellar’s cellar.', go: ['in_hdcrawl', 'in'] } }
]);
H('in_ebgym', [
  { id: 'hg3jh', k: 'mat', at: [4.8, 0, 3.2, 0], t: 'LAST ONE UP', w: 1.3, d: 0.8, f: { t: ['*Somebody who was knocked out here in 1999. Only the outline.', '*The outline’s got a second outline round it. That one’s sitting up.'], wr: '8… 9…' } }
]);
H('in_ebflat', [
  { id: 'h72g4', k: 'paint', at: [2, 0, -3.88, 0], f: { t: '*The wall’s got a window in it. Somebody painted a window over it.', see: 'pic', art: 6 } },
  { id: 'hf2ai', k: 'coat', at: [-3.2, 0, -3.88, 0], f: { t: ['*A shopping list. Milk, bread, and you.', '*The list’s been ticked. Milk. Bread.'], see: 'list', n: 3 } }
]);
H('in_ebno9', [
  { id: 'hdujs', k: 'paint', at: [2, 0, -8.88, 0], f: { t: '*Everything Number Nine ever borrowed. There’s a ladder in here. You don’t ask how.', safe: '0106', n: 10, w: 1, ask: 'How many steps up to the palace? Not what they say. What they said first.' } }
]);
H('in_ebbath', [
  { id: 'hlyve', k: 'vent', at: [-8.4, 0, -5.88, 0], f: { t: '*A very small shark, being brave.', see: 'eyes' } }
]);
H('in_dsbunk', [
  { id: 'hdddt', k: 'bed', at: [-3.05, 0, 3.35, 0], f: { t: ['*Thirty years of tins, and one tin-opener, in a box marked OPEN LAST.', '*All the tins have been opened, neatly, from the inside.'], see: 'parcel', w: 1 } }
]);
H('in_skyhotel', [
  { id: 'h8oub', k: 'pot', at: [0, 0, -0.4, 0], f: { t: ['*Your room service from last time. It’s asking if you’ve finished.', '*Two cups. They’ve both been drunk out of. “We didn’t like to disturb you both.”'], see: 'note', n: 2 } },
  { id: 'hfx5n', k: 'paint', at: [4, 0, -0.88, 0], f: { t: '*Sky.', see: 'empty', wr: 'MIND' } }
]);
H('haze', [
  { id: 'hwffk', k: 'paint', at: [17.7, -3.732, 13.2, -Q], f: { t: '*A nail. There’s a very long queue for the nail.', see: 'hole' } },
  { id: 'hu96z', k: 'bin', at: [29.6, 0, 24.4, 0], f: { t: '*Yesterday’s sky. It’s got a hole in it.', see: 'empty', n: 4 } }
]);
H('nx_mall99', [
  { id: 'hion0', k: 'bin', at: [13.2, 0, -4.4, 0], f: { t: ['*Your twenty-ninth birthday cake. One slice gone.', '*Two slices gone. The candles have been blown out. They’re still smoking.'], see: 'parcel', ob: 2 } }
]);
H('hazeup', [
  { id: 'h7be7', k: 'mat', at: [0.4, 0, 2.8, 0], t: 'MIND THE DROP', f: { t: '*Air. A lot of it.', see: 'empty' } }
]);
H('manor', [
  { id: 'hu0vz', k: 'rug', own: 1, at: [-22, 1, -25, 0], w: 12, d: 12, c: 0x2a4a44, c2: 0xc87e34, f: { t: ['*There’s a circle on the floor, and forty marks where the chair legs go. One chair’s been pulled out for you.', '*Forty marks, and one more. Somebody’s sat in your chair since. The floor’s still warm where their feet were.'], see: 'list', ob: 3 } },
  { id: 'hjohq', k: 'paint', at: [-17.6, 1, -35.35, 0], f: { t: ['*An invitation: “Forty at table. Please write your number the long way. 0040.”', '*Another invitation. “Come as anybody. Faces provided. Please return them before it’s light, or before they notice.”'], see: 'note' } },
  { id: 'hc1ex', k: 'paint', at: [-25.6, 1, -29.71, 0], f: { t: '*The family silver. It’s all forks. There’s a sword that thinks it’s a fork.', safe: '0040', n: 20, w: 1, ask: 'How many for dinner?' } },
  { id: 'h5zci', k: 'mirror', at: [-20, 1, -35.35, 0], w: 1.3, h: 1.55, y: 1.15, f: { t: '*There’s a wall missing, and a carpet, and a smell of other people’s waiting.', go: ['in_hdbacks', 'in'] } },
  { id: 'hoafz', k: 'book', at: [3, 1, -31.2, Q], f: { t: ['*It isn’t a book. It isn’t a lever either. It’s a sandwich.', '*Somebody’s eaten the sandwich and left a page. “Tonight I went as a bus driver. I said mind how you go, and they DID.”'], see: 'parcel' } }
]);
H('voxflat', [
  { id: 'hth0j', k: 'cushion', at: [0.4, 0, 0, 0], f: { t: ['*A reel, labelled “the good take”. It’s forty minutes of rain and then she laughs.', '*Another reel. “The good take, take two.” It’s forty minutes of rain, and then you laugh. You’ve never been in this room.'], see: 'photo' } }
]);
H('voxstudio', [
  { id: 'hygyu', k: 'vent', at: [-5.2, 0, -4, 0], f: { t: ['*A microphone. It’s been on all along. You say sorry to it.', '*The microphone. There’s a very small speaker next to it now. “It’s all right,” it says. “I’m sorry too.”'], see: 'bug' } }
]);
H('voxarch', [
  { id: 'h7y3e', k: 'drawer', at: [8.4, 0, -14, 0], f: { t: '*The end of the tune, on a scrap of tape. “Two, and then nothing.” You could ring that.', see: 'note', do: num } }
]);
H('sewer', [
  { id: 'h8fsa', k: 'bin', at: [-47.6, 0, -14.4, 0], f: { t: '*A clean plate. Down here, that’s the worst thing you’ve seen.', see: 'photo', ob: 2 } },
  { id: 'hjvye', k: 'board', at: [-48, 0, -12, 0], f: { t: '*Every button you ever dropped down a drain. They’ve been counted.', see: 'coin', n: 17 } }
]);
H('sedeep', [
  { id: 'hlpvw', k: 'pot', at: [-10, 0, 5.2, 0], f: { t: '*Roots. They stop when you look.', see: 'hand', bad: 1 } }
]);
H('yellow', [
  { id: 'hxzbd', k: 'paint', at: [4, 0, 8.25, 0], f: { t: ['*More of the wallpaper. Behind that, a painting.', '*The painting’s of the other side of this wall. There’s somebody leaning on it, listening.'], see: 'pic', art: 7 } },
  { id: 'h76pt', k: 'board', at: [-4, 0, -8.4, 0], f: { t: '*The carpet’s underlay is also this room.', see: 'room', ob: 2 } },
  { id: 'hf2dh', k: 'mat', at: [0.4, 0, 0.4, 0], t: 'WELCOME', f: { t: '*Nothing, and then more of it.', see: 'empty' } }
]);
H('remainder', [
  { id: 'hyy5f', k: 'rug', at: [-72, 0, 6, 0], w: 2.2, d: 1.8, c: 0x4a6a8a, f: { t: '*Somebody’s sleeping under it. It’s a very big rug.|YOU: Sorry.|A VOICE: Two more minutes.', see: 'eyes' } },
  { id: 'hi70z', k: 'coat', at: [-71.2, 0, -3.6, 0], f: { t: '*A hundred raffle tickets. Every one’s the last one.', see: 'notes', n: 5 } }
]);
H('lull', [
  { id: 'hg5nd', k: 'bin', at: [4.4, 0, 10.8, 0], f: { t: ['*One no. It’s been screwed up very small.', '*It’s been flattened out and ironed. “I’ve been practising. Is it right? I’d hate to use it on the wrong person.”'], wr: 'NO', ob: 3 } }
]);
H('doors', [
  { id: 'hn0zx', k: 'mat', at: [0, 0, 3.2, 0], t: 'COME IN', f: { t: '*Another door. It’s for the mat.', see: 'door' } }
]);
H('ol_deep', [
  { id: 'h8pgx', k: 'board', at: [-3.6, 0, 2, 0], f: { t: '*Water, a long way down, saying no.', see: 'hole', ob: 2 } }
]);
H('hs_under', [
  { id: 'hmriw', k: 'pot', at: [6.4, 0, 6, 0], f: { t: '*A palace key, for a palace mouse.', see: 'door', n: 3 } }
]);
H('a1887', [
  { id: 'hnv49', k: 'mat', at: [-16.4, 0.95, -86.4, 0], t: 'BOOTS', f: { t: '*A key wrapped in newspaper. “For the bureau. He said he’d be home by Friday.”', see: 'key', key: 'k5' } },
  { id: 'h37yw', k: 'pot', at: [-26.4, 0, -85.6, 0], f: { t: '*A penny, a tooth and a very old bus ticket. There aren’t any buses.', see: 'coin', n: 4 } }
]);
H('a1707', [
  { id: 'hewbs', k: 'pot', at: [-15.2, 0, -71.6, 0], f: { t: '*A coin with nobody’s head on it. They hadn’t decided.', see: 'coin', n: 7 } }
]);
H('a1999', [
  { id: 'hw71t', k: 'drawer', at: [-8.5, 0.14, -61.2, Q], f: { t: '*A hundred and twelve years of dust, and a card: “Sorry I’m late.”', see: 'note', n: 19, lock: 'k5', shut: '*Locked. It’s a very old lock on a very new drawer. The key’ll be about 112 years ago.' } },
  { id: 'h1xql', k: 'bin', at: [-9.6, 0.14, -66.8, 0], f: { t: ['*Tomorrow’s paper. There isn’t one.', '*Tomorrow’s paper. There’s one now. It’s blank, and there’s a pencil tied to it.'], see: 'note', ob: 3 } }
]);
H('a2207', [
  { id: 'hvbq7', k: 'pot', at: [-3.6, 0, -70.8, 0], f: { t: '*A label: “REAL PLANT (HISTORICAL)”. The pot’s hologram flickers. It’s embarrassed.', see: 'note' } },
  { id: 'h1i36', k: 'mat', at: [-16.4, 0.95, -86.4, 0], t: 'WELCOME, UNIT', f: { t: '*A smaller mat, for the robot’s robot.', see: 'rug', c: 0x4a7a8a } }
]);
H('ls_flat', [
  { id: 'hfqs0', k: 'rug', at: [-3.2, 0, 0.8, 0], w: 1.8, d: 1.4, f: { t: ['*The carpet’s got your name on the back, in marker, like a school jumper.', '*Your name’s been crossed out, neatly, and written in again underneath in the same pen.'], wr: '4B' } }
]);
H('nx_mus', [
  { id: 'hnhgg', k: 'paint', at: [12, 0, 17.6, -Q], f: { t: '*The nail from the last painting, and the nail from the one before. The wall’s mostly nails.', see: 'hole' } }
]);
H('nx_flat', [
  { id: 'hfobl', k: 'pot', at: [-0.8, 0, 0.4, 0], f: { t: '*A card: “DUST, c. 1999. Please do not blow.”', see: 'note' } }
]);
H('nx_test', [
  { id: 'hi6ox', k: 'cushion', at: [-9.6, 0, 1.6, 0], f: { t: ['*The answers. They’re all “yes”.', '*The answers. Somebody’s had a go at the last one. “Are you still there?” They’ve put “yes” and gone over it until the paper’s torn.'], see: 'list', ob: 2 } }
]);
H('h2den', [
  { id: 'hzdlm', k: 'pot', at: [3.2, 0, 0.4, 0], f: { t: '*Goose fat, a clay pipe, and a very polite skeleton key.', see: 'key', n: 3 } }
]);
H('o2bar', [
  { id: 'hf05l', k: 'board', at: [0, 0, -1.6, 0], f: { t: '*A king. Only a small one. You put him back.', see: 'eyes', n: 6 } }
]);
H('set:egtomb', [
  { id: 'h65ma', k: 'pot', auto: 1, f: { t: '*A curse, addressed to the last person who moved this pot. They’ve crossed that name out and put yours.', see: 'note', bad: 1 } }
]);
H('set:nvunder', [
  { id: 'h2zpk', k: 'bin', auto: 1, f: { t: '*A signed photograph of the saucer. “To Bob, thanks for the lift.”', see: 'photo' } }
]);
H('set:ward', [
  { id: 'hb9jx', k: 'bed', auto: 1, f: { t: ['*Somebody’s slippers, and a hundred nights of tally marks. The last one’s today’s. It’s still wet.', '*There’s only the slippers. They’ve been turned round, so they’re ready for somebody getting out.'], see: 'list', ob: 4 } }
]);
H('set:nick', [
  { id: 'h5juv', k: 'mat', auto: 1, t: 'MIND HOW YOU GO', f: { t: '*The key to the cell. They’ve all known for years.', see: 'key', n: 2 } }
]);
H('set:office', [
  { id: 'hgko9', k: 'bin', auto: 1, f: { t: '*Every idea anybody’s ever had here. It’s nearly empty.', see: 'note' } }
]);
H('set:clock', [
  { id: 'h22dh', k: 'cushion', auto: 1, f: { t: '*A spare minute. You put it in your pocket. It goes off.', see: 'coin', n: 7 } }
]);
H('set:crypt', [
  { id: 'hy5n7', k: 'cushion', auto: 1, f: { t: ['*A bell on a string. The string goes down. It’s swinging.', '*The string’s been cut. The bell’s still going.'], see: 'hand', bad: 1 } }
]);
H('set:mall', [
  { id: 'hvjad', k: 'pot', auto: 1, f: { t: '*A security guard’s radio: “They’re moving the pot.”', see: 'bug', ob: 2 } }
]);
H('set:hollow', [
  { id: 'hqgcq', k: 'pot', auto: 1, f: { t: '*Somebody else’s buttons, and an IOU made out to the pot.', see: 'coin', n: 8 } }
]);
H('set:bunker', [
  { id: 'h3dg1', k: 'bed', auto: 1, f: { t: '*The other bunker’s phone number. It’s this one.', see: 'note' } }
]);
H('set:server', [
  { id: 'hw1pp', k: 'bin', auto: 1, f: { t: '*The off switch. It says ON on both sides.', wr: 'ON  ON', ob: 2 } }
]);
H('set:seship', [
  { id: 'h7w09', k: 'bin', auto: 1, f: { t: '*The captain’s log. “Day 1. Fine. Day 2. Fine. Day 3. Who’s been writing this.”', see: 'note' } }
]);
H('set:loch', [
  { id: 'haq5x', k: 'pot', auto: 1, f: { t: '*A very long neck’s worth of scarf, half knitted.', see: 'rug', c: 0x4a7a5a } }
]);
H('set:mkstones', [
  { id: 'hh8ap', k: 'pot', auto: 1, f: { t: '*A small stone. It’s been counted already. It’s number 207.', see: 'note' } }
]);
H('set:forty', [
  { id: 'hb9gt', k: 'bin', auto: 1, f: { t: ['*All the shadows they’ve had to take off people.', '*The shadows. They’re all stood up. They were facing the lid.'], see: 'empty', bad: 1 } }
]);
H('set:metro', [
  { id: 'hhyww', k: 'mat', auto: 1, t: 'MIND THE GAP', f: { t: '*The other platform.', see: 'hole' } }
]);
// ---- your place. You did say you'd have it up one day
H('home', [
  { id: 'h0', k: 'rug', own: 1, at: [-.6, 0, .4, 0], w: 4.6, d: 3, c: 0xb8464a, c2: 0xb8464a, st: 1, layers: 7, shuts: 1, from: [.95, .45], f: { go: ['in_hdflat', 'in'] }, say: [
    ['*Another rug.', '*Another rug. You remember buying this one, too.'], '*And another. You’re sure this one was your nan’s.', '*A nicer one. You feel a bit judged by it.', ['*This one’s got a hoover mark on it. You haven’t got a hoover.', '*This one’s still warm.'], '*WELCOME, it says. It’s the right way up for somebody underneath.', ['*There’s a note pinned to it. “Nearly there. Or stop. It’s up to you.”', '*There’s a note pinned to it, in your writing. “You always get this far.”'], '*Floorboards. You’d started to wonder.|*There’s a ring in them.'] },
  { id: 'h1', k: 'board', at: [2.95, 0, 2.35 + RH.flatD, Q], from: [.1, .3], f: { see: 'coin', n: 12, t: ['*It’s where you keep your savings. Twelve buttons, and an IOU from yourself.', '*It’s where you keep your savings. Somebody’s been paying in.', '*It’s where you kept your savings. There’s a visitor’s badge in with them. It’s been here twenty-seven years.'] } },
  { id: 'h2', k: 'bin', at: [-1.3, 0, -2.5, 0], from: [0, .7], f: { see: 'notes', t: ['*First drafts of everything you’ve ever said on 5chan. They were better.', '*A list, in your writing: MILK. STRING. WAKE UP. It’s been crossed out from the bottom.'] } }
]);
})();
