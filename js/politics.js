// The election. There's one every night. Polls close at 2:07, the result's in before they open, and it's usually Larry.
//   RH.pol.now()                      who's in tonight: 'larry' | 'change' | 'yes' | 'nobody' | 'you'
//   RH.pol.law(id)                    is that by-law on? lamps curfew buses hats walk strike dogs fence doubt morning back clap
//   RH.pol.poster(B, x, y, z, r, i)   a poster on a wall that faces r (0 south). y is its bottom edge, it's 1.3 by 1.8. It changes with who's ahead, and LOOK shows what it says underneath
//   RH.pol.line(i)                    something anybody might say about it, in the street
(() => {
const T = THREE, G = RH.gfx, P = RH.props, { clamp, rnd, lerp, damp, ang } = RH, PI = Math.PI, K = 0x17151c, WH = 0xf5ecd9, Y = 0xf2c230, GR = 0x4aff9a, S = () => RH.S, hyp = Math.hypot, pick = (l) => l[Math.floor(Math.random() * l.length)];
const E = RH.pol = {}, st = () => S().pol ||= { in: 'larry', law: null, lt: 0, gap: 0, had: [], side: {} };
E.st = st; E.now = () => { const s = S(); return s && s.pol && s.pol.in || 'larry'; }; E.law = (id) => { const s = S(); return !!(s && s.pol && s.pol.law === id); };
// has the player got going yet? Nobody asks for your vote before you've found something out
E.on = () => !!(S() && S().nodes && RH.truths() >= 1);
const WHO = E.WHO = {
  larry: { n: 'LARRY', p: 'THE SAME PARTY', c: 0x2f6a4a, d: 0xf0e4cc, t: 0x2f8a4a }, change: { n: 'MR. CHANGE', p: 'THE CHANGE PARTY', c: 0xc8603a, d: 0xf6ddb0, t: 0xd8602a }, yes: { n: 'YES', p: 'THE YES PARTY', c: 0x7a6ab8, d: 0xeee6fa, t: 0x9a8ad8 },
  nobody: { n: 'NOBODY', p: 'NOBODY', c: 0x2a2a30, d: 0xf0f0ea, t: 0x55555c }, you: { n: 'YOU', p: 'YOU, OF ALL PEOPLE', c: 0x243a6a, d: 0xf2d23a, t: 0xf2c230 }
}, ORD = E.ORD = ['larry', 'change', 'yes', 'nobody', 'you'];

// ---- the posters: what it says, and what it says
const SAY = {
  larry: [['SAFE HANDS', 'ALL FOUR'], ['LARRY AGAIN', 'AGAIN AGAIN'], ['YOU KNOW LARRY', 'HE KNOWS YOU'], ['WARM. FIRM. LARRY', 'HE’S LYING ON A HOT ROCK'], ['STICK WITH LARRY', 'IT’S THE TONGUE'], ['VOTE LARRY', 'YOU ALREADY HAVE']],
  change: [['IT’S TIME', 'IT’S 2:07'], ['MR. CHANGE', 'IT’S THE TIE'], ['TIME FOR CHANGE', 'SAME MAN'], ['A NEW FACE', 'OVER THE OLD ONE'], ['CHANGE. PLEASE', 'SPARE LARRY?'], ['NOT LARRY', 'LARRY']],
  yes: [['YES', 'YOU DIDN’T ASK WHAT'], ['YES!', 'SAY IT BACK'], ['OF COURSE', 'NOT OPTIONAL'], ['ABSOLUTELY', 'IT CAN HEAR YOU NOD'], ['YES TO BOTH', 'THERE’S ONE BOX'], ['WHY NOT?', 'DON’T FINISH THAT']],
  nobody: [['NOBODY CARES', 'HE REALLY DOES'], ['NOBODY LISTENS', 'HE’S LISTENING NOW'], ['NOBODY’S PERFECT', 'NOBODY’S BEHIND YOU'], ['NOBODY WILL FIX IT', 'HE’S GOT A LADDER'], ['TRUST NOBODY', 'YOU’VE MET HIM'], ['NOBODY WON', 'THEY COUNTED IT AS NO ONE']],
  you: [['YOU', 'LIE DOWN, MAYOR'], ['WHY NOT YOU', 'YOU’RE NOT ON THE LIST'], ['YOU, OBVIOUSLY', 'WHO TOOK THIS PICTURE'], ['VOTE FOR YOU', 'YOU VOTED YES'], ['YOU KNOW YOU', 'DO YOU'], ['IT’S YOU', 'IT WAS ALWAYS YOU']]
};
E.SAY = SAY;
const fit = (b, str, y, z, w, h, c, o) => { const l = ['']; for (const q of str.split(' ')) { const t = l[l.length - 1]; if (t && (t + ' ' + q).length > 10) l.push(q); else l[l.length - 1] = t ? t + ' ' + q : q; } const s = Math.min(h / l.length / 8.6, ...l.map(q => w / b.measure(q))); l.forEach((q, i) => b.text(q, 0, y - i * s * 8.8, z, s, c, { ...o, th: .02, top: 1 })); };
E.fit = fit;
// the same man, whoever it is. Head and shoulders, 1 wide and about 1 high
const larry = (b, tie, coat) => { b.box(0, 0, .012, .84, .26, .02, coat); b.box(0, .2, .012, .56, .1, .02, coat); b.box(0, 0, .034, .2, .26, .01, WH); b.box(0, 0, .046, .09, .24, .01, tie); b.blob(0, .54, .02, .56, .62, .05, 0xf0c6a0, { e: .85, u: 12, v: 8 }); b.blob(0, .76, .02, .6, .24, .06, 0x6a4a34, { e: .8, u: 10, v: 5 }); for (const s of [-1, 1]) { b.blob(s * .13, .58, .05, .12, .08, .02, WH, { e: 1, u: 8, v: 4 }); b.blob(s * .13, .58, .062, .05, .07, .02, K, { e: 1, u: 6, v: 4 }); b.box(s * .13, .655, .05, .15, .03, .02, 0x4a3426); b.blob(s * .09, .4, .052, .2, .08, .03, 0x4a3426, { e: .8, u: 8, v: 4 }); } b.blob(0, .49, .06, .1, .14, .04, 0xe0ac88, { e: .9, u: 6, v: 5 }); b.box(0, .325, .05, .2, .022, .02, 0x9a4a40); };
const ART = {
  larry: (b) => larry(b, 0x2f8a4a, 0x3a4a44), change: (b) => larry(b, 0xe07a2a, 0x3a4a44),
  yes: (b) => { b.blob(0, .45, .02, .84, .84, .03, 0x7a6ab8, { e: 1, u: 20, v: 9 }); b.rod([-.22, .46, .05], [-.05, .26, .05], .055, WH, { n: 4 }); b.rod([-.05, .26, .05], [.26, .68, .05], .055, WH, { n: 4 }); },
  nobody: (b) => { const c = 0xd0d0cc; b.box(0, 0, .012, .84, .26, .02, c); b.box(0, .2, .012, .56, .1, .02, c); b.blob(0, .54, .02, .56, .66, .03, c, { e: .9, u: 12, v: 8 }); for (let i = 0; i < 9; i++) b.box(-.32 + i * .08, .02 + (i % 3) * .06, .05, .03, .03, .01, 0x9a9a98); },
  you: (b) => { b.box(0, 0, .012, .84, .24, .02, 0x24408a); b.blob(0, .24, .04, .62, .2, .06, Y, { e: .7, u: 10, v: 5 }); b.box(.2, 0, .05, .15, .24, .02, Y); b.blob(0, .54, .02, .52, .56, .05, 0xf0c6a0, { e: .85, u: 12, v: 8 }); b.blob(0, .74, .03, .66, .34, .07, 0x2a2028, { e: .8, u: 10, v: 6 }); for (const s of [-1, 1]) b.blob(s * .2, .8, .03, .24, .22, .07, 0x2a2028, { e: 1, u: 7, v: 5 }); for (const s of [-1, 1]) b.blob(s * .12, .54, .05, .07, .1, .02, K, { e: 1, u: 6, v: 5 }); b.box(0, .37, .05, .13, .022, .02, 0x9a4a40); }
};
const TRUE = {
  larry: (b) => { b.blob(0, .5, .02, .62, .66, .05, 0x4f9a4a, { e: .9, u: 12, v: 8, emi: .5 }); for (const s of [-1, 1]) { b.blob(s * .2, .62, .06, .2, .16, .04, 0xf2d23a, { e: 1, u: 8, v: 5, emi: 1.6 }); b.box(s * .2, .55, .09, .035, .14, .01, K); } b.box(0, .34, .06, .5, .03, .02, K); b.rod([.1, .34, .08], [.34, .12, .08], .018, 0xff5a6a, { n: 4, emi: 1.4 }); b.box(0, 0, .012, .84, .18, .02, 0x2a5a34); },
  change: (b) => { for (let i = 0; i < 3; i++) { b.push(-.27 + i * .27, .1 + i * .06, .02 + i * .02, 0, .62); TRUE.larry(b); b.pop(); } },
  yes: (b) => { b.blob(0, .46, .03, .92, .5, .04, WH, { e: 1, u: 14, v: 8, emi: .6 }); b.blob(0, .46, .06, .36, .36, .03, 0x9a7aff, { e: 1, u: 10, v: 6, emi: 1.6 }); b.blob(0, .46, .08, .14, .14, .03, K, { e: 1, u: 8, v: 5 }); },
  nobody: (b) => { for (const s of [-1, 1]) { b.rod([s * .18, 0, .03], [s * .1, .8, .03], .02, GR, { n: 4, emi: 1.6 }); } for (let i = 0; i < 6; i++) b.box(0, .1 + i * .12, .03, .3 - i * .02, .025, .03, GR, { emi: 1.6 }); b.blob(.1, .9, .05, .16, .16, .04, GR, { e: 1, u: 8, v: 5, emi: 1 }); },
  you: (b) => { b.box(0, .06, .02, .96, .3, .03, WH, { emi: .4 }); b.box(.12, .16, .05, .72, .22, .03, 0x4a6a9a, { emi: .4 }); b.box(-.34, .34, .04, .24, .1, .03, 0xffffff, { emi: .7 }); b.blob(-.3, .44, .07, .18, .18, .04, 0xf0c6a0, { e: 1, u: 8, v: 5, emi: .5 }); for (let i = 0; i < 3; i++) b.text('Z', -.05 + i * .16, .72 + i * .1, .05, .012 + i * .006, GR, { emi: 1.6 }); }
};
E.art = (b, who, look) => (look ? TRUE : ART)[who](b);
// who's on poster i, with this one ahead
const face = (i, lead = E.now()) => { i = Math.abs(Math.floor(i)) || 0; if (i % 3 !== 2) return lead; const l = ORD.filter(k => k !== lead && k !== 'you' && (k !== 'nobody' || E.on())); return l[(i * 7 + 3) % l.length]; };
E.face = face;
const front = (b, k, i) => { const w = WHO[k], t = SAY[k][i % SAY[k].length]; b.box(0, 0, .02, 1.3, 1.8, .02, w.c); b.box(0, .05, .042, 1.2, 1.7, .008, k === 'nobody' ? 0xf0f0ea : w.d); b.push(0, .3, .05, 0, 1.02); ART[k](b); b.pop(); b.box(0, .05, .052, 1.2, .24, .006, w.c); b.text(w.p, 0, .22, .062, Math.min(.018, 1.08 / b.measure(w.p)), k === 'you' ? Y : WH, { emi: .25, th: .01, top: 1 }); fit(b, t[0], 1.67, .06, 1.08, .36, K, { emi: 0 }); };
const under = (b, k, i) => { b.box(0, 0, .13, 1.34, 1.84, .02, 0x08080c); b.box(0, .05, .146, 1.24, 1.74, .01, 0x16261f, { emi: .2 }); b.push(0, .18, .16, 0, 1); TRUE[k](b); b.pop(); fit(b, SAY[k][i % SAY[k].length][1], 1.67, .19, 1.1, .46, GR, { emi: 1.7 }); };
const LIVE = E.live = [];
E.poster = (B, x, y, z, r = 0, i = 0) => { i = Math.abs(Math.floor(i)) || 0; B.push(x, y, z, r); B.box(0, -.03, .005, 1.36, 1.86, .02, 0x3a3440, { ao: 1 }); (B.polq ||= []).push({ m: B.m.clone(), i }); B.pop(); return B; };
// printing them, all the ones in one lot of building at a time
const print = (g) => {
  for (const c of g.pm || []) { g.remove(c); c.geometry.dispose(); } g.pm = []; const lead = g.lead = E.now() + (E.on() ? 1 : 0);
  for (const [fn, mat] of [[front, undefined], [under, G.matGlow]]) { const b = new RH.Builder(); b.R = g.R; for (const q of g.q) { b.push(); b.m.copy(q.m); b.nm.getNormalMatrix(b.m); fn(b, face(q.i), q.i); b.pop(); } const m = b.mesh0(mat, 40); for (const c of [...m.children]) { c.castShadow = false; c.geometry.computeBoundingSphere(); c.userData.pol = 1; g.add(c); g.pm.push(c); } } void lead;
};
{ const f = RH.Builder.prototype.mesh; RH.Builder.prototype.mesh0 = f; RH.Builder.prototype.mesh = function (...a) { const g = f.apply(this, a); if (this.polq) { const h = new T.Group(); h.q = this.polq; h.R = this.R; print(h); h.up = g; g.add(h); LIVE.push(h); } return g; }; }
E.reprint = () => { for (let i = LIVE.length - 1; i >= 0; i--) { const h = LIVE[i]; let o = h; while (o.parent) o = o.parent; if (o !== G.scene) { if (o !== h.up || h.old) LIVE.splice(i, 1); else h.old = 1; continue; } if (h.lead !== E.now() + (E.on() ? 1 : 0)) print(h); } };

// ---- what people say about it
const LINE = {
  larry: ['I vote Larry. I always have. I always will have.', 'Say what you like about Larry, he’s always here.', 'He shook my hand once. Very dry. Very firm. Kept it for a bit.', 'Did you vote? You did. I saw you. You were asleep.', 'They’ve called it already. I like it when they call it early.', 'Turnout’s up. It’s a hundred per cent. It was only a hundred last night.', 'I don’t follow politics. It follows me. It’s got a van.', 'He’s warm, isn’t he? You can see it. You could fry an egg on him.'],
  change: ['Finally, a change. He looks tired. He looks like Larry.', 'I voted for change. I got coins.', 'It’s a new tie. You can’t argue with a new tie.', 'He says it’s time. I said what time? He looked at the clock and cried.', 'Mr. Change is in. Nothing’s different. That’s how you know it’s real.', 'He’s already apologised for the last lot. He was the last lot.'],
  yes: ['Yes.', 'I asked the new people a question and they said yes. It wasn’t that sort of question.', 'It’s nice being agreed with. It’s a bit loud.', 'They’ve said yes to both sides of our street. It’s the same street.', 'I said I wasn’t sure. They said yes.', 'My kettle’s started saying it.'],
  nobody: ['Nobody won. It was on the news. Then it wasn’t.', 'Nobody’s in charge. He came round. He fixed the gate.', 'Nobody asked me how I was today. It was lovely.', 'I voted for Nobody. There’s a lot of us. We don’t count.', 'Nobody’s been up that ladder all night.', 'Nobody told me the truth. I didn’t care for it.'],
  you: ['You’re not the Mayor. The Mayor’s got a chain.', 'They say the Mayor wears a yellow scarf. Anybody could buy a scarf.', 'I voted for you. I thought it was a survey.', 'If you’re the Mayor, what’s my name? …No, go on. I’ve forgotten.', 'The new Mayor’s never here. Typical.', 'You look like the Mayor. Shorter. Damper.'],
  lamps: 'They’ve put all the lamps on. I can see my own feet. I’d rather not.', curfew: 'You didn’t see me. There’s a curfew. I’m indoors.', buses: 'The bus is free. So’s the driver. He just left.', hats: 'I don’t own a hat. This came with the law.', walk: 'Walk. WALK. They’re fining people for looking late.', strike: 'The police are on strike. I don’t know who those are. They’ve no faces under it.',
  dogs: 'My dog voted. He won’t tell me who for. He won’t look at me.', fence: 'They’ve fenced it off. It’s for the hole’s safety.', doubt: 'I had a doubt at tea time. It cost me two buttons.', morning: 'Good morning! …It’s the law. Look at the sky and say it.', back: 'We’re going forwards. That’s what this is.', clap: 'Clap. Clap, it’s the law. I’ve got a blister.'
};
E.line = (i = Math.floor(Math.random() * 99)) => { i = Math.abs(Math.floor(i)) || 0; const p = S() && S().pol; if (p && p.law && i % 2 === 0) return LINE[p.law]; const l = LINE[E.now()]; return l[i % l.length]; };
E.kit = { T, G, P, clamp, rnd, lerp, damp, ang, PI, K, WH, Y, GR, S, hyp, pick, fit, LINE };
})();
