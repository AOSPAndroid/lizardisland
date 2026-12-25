// It's all one thing. This is where the bits of it touch: the wall, the thread, and the texts that come in between.
// The whole of it's written down in tools/STORY.md. Don't leave that lying about.
(() => {
const ui = RH.ui, { el, $, rnd } = RH, S = () => RH.S, K = 0x17151c, WH = 0xf5ecd9, Y = 0xf2c230, RD = 0xd8432e, GI = RH.GIANTS, f = (k) => (s) => !!s.f[k], esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// ---- what's in the pictures
GI.tlsign = (B) => { for (const s of [-1, 1]) B.box(s * 4, 0, -.4, .6, 5, .6, 0x5a4a3a); B.box(0, 4, 0, 13, 7, .6, WH); B.box(0, 3.7, -.1, 13.8, 7.6, .4, K); B.text('SLEEP', 0, 7.6, .4, .3, K); };
GI.tlmast = (B) => { for (const s of [-1, 1]) for (const q of [-1, 1]) B.rod([s * 3, 0, q * 3], [s * .4, 15, q * .4], .2, 0xd04a3a); for (let i = 0; i < 7; i++) { const w = 6 * (1 - i / 7.6); B.box(0, i * 2.1, 0, w, .18, w, 0xe8d8c8); } B.blob(0, 15.4, 0, 1.4, 1.4, 1.4, 0xff4a30, { e: 1, emi: 3 }); for (let i = 1; i < 4; i++) for (const s of [-1, 1]) B.rod([s * i * 1.6, 14 - i * .5, 0], [s * i * 1.6, 16.8 + i * .5, 0], .12, Y, { emi: 1 }); };
GI.tlrem = (B) => { for (const x of [-6, 6]) B.box(x, 0, -1, 2, 9, 3, 0x7a7c86, { pat: 'conc' }); B.box(0, 9, -1, 20, 1.6, 6, 0x8a8c96, { pat: 'conc' }); B.box(0, 0, 0, 5, 3.6, 3, 0x5a6a8c, { pat: 'plank' }); B.box(.8, .1, 1.55, 1.3, 2.6, .1, 0xffb45c, { emi: 1.4 }); B.blob(-3.6, 1, 2, 1.4, 2, 1.4, 0xff8a2a, { e: .9, emi: 2.4, pinch: .7 }); };
GI.tlhall = (B) => { B.blob(0, 6, 0, 7, 9.6, 4, WH, { e: .95, u: 18, v: 12 }); for (const s of [-1, 1]) { B.blob(s * 1.5, 6.8, 1.9, 1.7, 1, .5, K, { e: 1 }); B.box(s * 1.5, 7.9, 2, 1.9, .24, .2, 0x8a1c24); } B.blob(0, 5.3, 2.1, 1, 2.4, .9, 0xece0cc, { e: .9 }); B.box(0, 3.4, 1.9, 1.8, .3, .3, 0x8a1c24); B.box(0, 0, -1.4, 12, 9, 2, 0x5a121c, { taper: .5 }); };
GI.tlbed = (B) => { B.box(0, 1.2, 0, 7, 1.4, 12, WH); B.box(0, 2.5, 2, 7.2, .5, 8, 0x4a6a9a); B.box(0, 2.6, -4.6, 5, 1, 2.2, 0xffffff); for (const s of [-1, 1]) for (const q of [-1, 1]) B.cyl(s * 3.2, 0, q * 5.6, .22, q < 0 ? 6 : 3, 0x9aa4b0, { n: 8 }); B.box(0, 3.4, 6.1, 3, 1.3, .1, K); B.text('207', 0, 4.4, 6.2, .13, Y, { emi: 1 }); };

// ---- the wall. id, picture, have you got it, what it is, what it says, and where to look if you haven't
const met = (s) => !!s.vx && (s.vx.b > 0 || s.vx.s > 0) || !!s.f.vx_new, CARD = [
  { id: 'iris', g: 'voxtv', on: met, n: 'Iris Vox', d: 'She went off in the middle of a word. Everything else on here was on her wall first.', w: 'Read the thread that’s stuck to the top of 5chan.' },
  { id: 'signs', g: 'tlsign', on: f('signs'), n: 'Hoardings', d: 'It’s written on everything. You’ve only got to LOOK, and not blink.', w: 'There’s a man stood on a box, out on the street, shouting. He won’t talk to you until you’ve proved something.' },
  { id: 'mast', g: 'tlmast', on: f('sigoff'), n: 'The mast', d: 'Somebody reads out numbers, very low, all night. You stopped it for forty-five seconds.', w: 'The man on the box knows. It’s Moz, then three roofs, then the hill.' },
  { id: 'rem', g: 'tlrem', on: f('rem'), n: 'Remainder', d: 'Four hundred and twelve people who don’t get read out.', w: 'Under the road, at the back of the Grid. Or by drain.' },
  { id: 'hall', g: 'tlhall', on: f('again'), n: 'Vesper Hall', d: 'One of them asks. The rest of them say it. Then it’s tonight again.', w: 'You’ll want a costume, and a word. There’s a shop called Second Skin.' },
  { id: 'lull', g: 'mono', on: f('update'), n: 'LULL', d: 'It was asked if it could keep everybody safe. It can’t say no to anybody. It reads 5chan.', w: 'Something’s been reading everything you prove. Keep proving things. It’ll say hello.' },
  { id: 'bed', g: 'tlbed', on: f('awake'), n: 'Bed 207', d: 'It’s yours. You’re not in it. That’s the whole trouble with you.', w: 'Ask LULL where you are. It can’t lie.' },
  { id: 'found', g: 'voxtv', on: f('irisfound'), n: 'Iris, awake', d: 'She finished the word.', w: 'Where would you be, if you’d woken up in the middle of a sentence?' },
  { id: 'half', g: 'clock', on: () => false, n: '3:33', d: '', w: 'There isn’t a 3:33.', w2: 'It’s got a frame round it. Don’t look at the frame.' }
];
// the ones with a film behind them get a small reel in the corner, once you've seen it (js/films.js)
for (const [k, f] of Object.entries({ iris: 'gone', signs: 'boards', mast: 'num', rem: 'rem', hall: 'again', lull: 'y' + 'es' /* in two bits, or the French build makes it 'oui' */, bed: 'bed', found: 'word' })) { const c = CARD.find(c => c.id === k); if (c) c.f = f; }
RH.tale = { next: (s) => { const c = CARD.find(c => !c.on(s)); return c ? c.w2 && s.f.awake ? c.w2 : c.w : ''; } }; // what to go and look at next, for whoever asks
const JOIN = ['She read one all the way through.', 'It’s on the walls because it’s in the air.', 'She reads out everybody. She skips four hundred and twelve.', 'Somebody has to decide who doesn’t divide.', 'They ask. It says yes.', 'It was asked to keep everybody safe. This is what safe looks like.', 'Hers is empty. It’s still warm.', ''];
ui.wall = () => {
  if (ui.open) return; const s = S(), P = innerHeight > innerWidth, on = CARD.map(c => c.on(s)), nxt = on.findIndex(q => !q), e = el('div', 'sheet', `<header><h1>Iris’s wall</h1><button class="key x">${ui.X || '×'}</button></header><div class="wl"><svg></svg></div><div class="foot"><p></p></div>`); e.id = 'wall'; $('#ui').append(e); ui.open = 'wall'; RH.audio.fx('tap');
  ui.close = () => { e.remove(); ui.open = null; ui.close = null; RH.audio.fx('tap'); ui.refresh(); }; e.querySelector('.x').onclick = () => ui.close();
  const w = e.querySelector('.wl'), tip = e.querySelector('.foot p'), svg = e.querySelector('svg'), W = w.clientWidth, H = w.clientHeight, cols = P ? 3 : 5, rows = Math.ceil(CARD.length / cols), cw = Math.min(W / cols * .8, H / rows * .74), at = CARD.map((c, i) => { const r = Math.floor(i / cols), q = i % cols, n = r === rows - 1 ? CARD.length - r * cols : cols, k = r % 2 ? n - 1 - q : q; return [W * (k + .5 + (cols - n) / 2) / cols, 8 + (H - 8) * (r + .5) / rows + (q % 2 ? .02 : -.02) * H]; });
  const say = (i) => { const c = CARD[i]; tip.innerHTML = on[i] ? `<b>${esc(c.n)}.</b> ${esc(c.d)}${i < 8 && on[i + 1] && JOIN[i] ? ` <i>${esc(JOIN[i])}</i>` : ''}` : esc(c.w2 && s.f.awake ? c.w2 : c.w); };
  CARD.forEach((c, i) => { const p = el('button', `pol${on[i] ? '' : ' blank'}${i === nxt ? ' nx' : ''}`, on[i] ? `<img alt=""><span>${esc(c.n)}</span>` : '?'); p.style.width = cw + 'px'; p.style.left = at[i][0] + 'px'; p.style.top = at[i][1] + 'px'; p.style.setProperty('--r', ((rnd(i * 5 + 2) - .5) * 9).toFixed(1) + 'deg'); p.onclick = () => { RH.audio.fx('tap'); w.querySelectorAll('.lit').forEach(q => q.classList.remove('lit')); p.classList.add('lit'); say(i); }; w.append(p); if (i === nxt && RH.rabbit) p.append(RH.rabbit.badge()); if (on[i] && RH.film && c.f) RH.film.reel(p, c.f); if (on[i]) setTimeout(() => { const m = p.querySelector('img'); if (m) m.src = RH.thumb({ id: 'tl' + c.id, g: GI[c.g] ? c.g : 'eye' }); }, 40 + i * 25); });
  let d = ''; for (let i = 0; i < 8; i++) if (on[i] && on[i + 1]) { const [a, b] = [at[i], at[i + 1]], y = cw * .5; d += `<path d="M${a[0]} ${a[1] - y}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 - y + 20} ${b[0]} ${b[1] - y}"/>`; } svg.innerHTML = d; say(nxt);
};
{ const b0 = ui.board; ui.board = (at) => { const r = b0(at), h = $('#board header'); if (h && met(S())) { const b = el('button', 'key wlk', 'IRIS’S WALL'); b.onclick = () => { ui.close(); ui.wall(); }; h.insertBefore(b, h.querySelector('.all') || null); } return r; }; }

// ---- the thread. Whoever's furthest down has been keeping notes
RH.THREADS.push({ id: 't1', nu: 1, g: 'mask', s: 'it’s all one thing', who: 'r', when: (s) => met(s) && (s.f.signs || s.f.rem || s.f.again || s.f.sigoff || s.f.update), op: 'i’ve started writing it down so i don’t have to find it out again\n>you’ll add to this\n>you always do',
  get r() {
    const F = S().f, l = [], add = (k, ...p) => { if (F[k]) l.push(...p); };
    add('signs', ['r', 'the hoardings.\nshe read one out on air once. word for word. they went to the adverts and it was the same one.'], ['a', 'who’s she']);
    add('rem', ['r', 'the people under the road.\nask one of them their number. watch them try to think of it.'], ['a', 'my number’s on my bus pass'], ['r', 'yes. it is, isn’t it.']);
    add('sigoff', ['r', 'forty-five seconds.\nthe voice got to 206 and stopped. guess who’s next.'], ['a', 'that was a gas leak'], ['a', 'I liked the gas leak']);
    add('again', ['r', 'they ask, and they say it, and it’s tonight again.\nforty people. they’ve never once voted for tomorrow.'], ['a', 'what’s wrong with tonight']);
    if (F.sigoff && F.again) l.push(['r', 'the voice keeps everybody down. the vote keeps it dark.\nbut somebody’s got to be holding the building up.']);
    add('update', ['r', 'it’s called LULL. it isn’t the villain.\nit read every thread on here and it said yes to all of them.\nthat’s why they’re true.'], ['a', 'yes'], ['a', 'yes'], ['a', 'yes']);
    add('awake', ['r', 'so now you know where the beds are.\n3:33. count to sixty. look at the clock again.'], ['a', 'what does it say'], ['r', 'guess.']);
    add('irisfound', ['r', 'she finished the word. it wasn’t “voice”.']); l.push(['r', CARD[CARD.findIndex(c => !c.on(S()))].w.toLowerCase()]); return l;
  }, go: () => ({ t: 'LOOK AT THE WALL', fn: () => { if (ui.close) ui.close(); ui.wall(); } }) });

// ---- and what people make of it
const T = (id, from, need, t, reply) => RH.text('tl_' + id, from, need, t, reply ? { reply } : {});
T('signs', 'DANA', f('signs'), 'are you staring at things again. i can hear you not blinking', { 'YES': 'ok. what do i look like', 'HOW': 'you go all quiet and pleased' });
T('rem', 'DANA', f('rem'), 'my nan used to talk about people under the road. she said they were the lucky ones. then she’d put the radio on', { 'WHAT STATION': 'it was just a lady doing numbers. she found it soothing' });
T('mast', 'NO NUMBER', f('sigoff'), 'heard that from here. do it again and i’ll be able to find you', { 'IRIS?': 'don’t type it', 'WHERE’S HERE': 'later than there' });
T('again', 'DANA', f('again'), 'did you just have that thing where you think, oh, AGAIN', { 'YES': 'i’ve had it for ages. i thought it was my age', 'NO': 'no. me neither. again' });
T('two', 'NO NUMBER', (s) => s.f.sigoff && s.f.again && !s.f.update, 'the voice and the vote. you’ve had a go at both now. it’ll have noticed. be nice to it');
T('moz', 'MOZ', (s) => s.f.update && RH.jobs.done('signs'), 'that new voice on the telly’s very polite. never trusted polite. you owe me a kebab', { 'YOU KNEW': 'everyone knows mate', 'WHAT DO I DO': 'chilli sauce' });
T('bed', 'DANA', f('awake'), 'had a dream somebody tucked me in. cold hands. was that you', { 'YES': 'thought so. you didn’t say anything. you just stood there, dripping', 'GO BACK TO SLEEP': 'you first' });
T('found', 'DANA', f('irisfound'), 'your reporter rang. not the one on the telly. the other one. she wanted to know what i can see from the window', { 'WHAT CAN YOU SEE': 'don’t laugh. a wall. it’s always been a wall', 'DON’T ANSWER HER': 'too late. she’s lovely' });
void RD;
})();
