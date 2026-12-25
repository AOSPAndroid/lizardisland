// It's all one thing. This is where the bits of it touch: the wall, the thread, and the texts that come in between.
// The whole of it's written down in tools/STORY.md. Don't leave that lying about.
(() => {
const ui = RH.ui, { el, $, rnd } = RH, S = () => RH.S, K = 0x17151c, WH = 0xf5ecd9, Y = 0xf2c230, RD = 0xd8432e, GI = RH.GIANTS, f = (k) => (s) => !!s.f[k], esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// ---- what's in the pictures
GI.tlsign = (B) => { for (const s of [-1, 1]) B.box(s * 4, 0, -.4, .6, 5, .6, 0x5a4a3a); B.box(0, 4, 0, 13, 7, .6, WH); B.box(0, 3.7, -.1, 13.8, 7.6, .4, K); B.text('DORS', 0, 7.6, .4, .3, K); };
GI.tlmast = (B) => { for (const s of [-1, 1]) for (const q of [-1, 1]) B.rod([s * 3, 0, q * 3], [s * .4, 15, q * .4], .2, 0xd04a3a); for (let i = 0; i < 7; i++) { const w = 6 * (1 - i / 7.6); B.box(0, i * 2.1, 0, w, .18, w, 0xe8d8c8); } B.blob(0, 15.4, 0, 1.4, 1.4, 1.4, 0xff4a30, { e: 1, emi: 3 }); for (let i = 1; i < 4; i++) for (const s of [-1, 1]) B.rod([s * i * 1.6, 14 - i * .5, 0], [s * i * 1.6, 16.8 + i * .5, 0], .12, Y, { emi: 1 }); };
GI.tlrem = (B) => { for (const x of [-6, 6]) B.box(x, 0, -1, 2, 9, 3, 0x7a7c86, { pat: 'conc' }); B.box(0, 9, -1, 20, 1.6, 6, 0x8a8c96, { pat: 'conc' }); B.box(0, 0, 0, 5, 3.6, 3, 0x5a6a8c, { pat: 'plank' }); B.box(.8, .1, 1.55, 1.3, 2.6, .1, 0xffb45c, { emi: 1.4 }); B.blob(-3.6, 1, 2, 1.4, 2, 1.4, 0xff8a2a, { e: .9, emi: 2.4, pinch: .7 }); };
GI.tlhall = (B) => { B.blob(0, 6, 0, 7, 9.6, 4, WH, { e: .95, u: 18, v: 12 }); for (const s of [-1, 1]) { B.blob(s * 1.5, 6.8, 1.9, 1.7, 1, .5, K, { e: 1 }); B.box(s * 1.5, 7.9, 2, 1.9, .24, .2, 0x8a1c24); } B.blob(0, 5.3, 2.1, 1, 2.4, .9, 0xece0cc, { e: .9 }); B.box(0, 3.4, 1.9, 1.8, .3, .3, 0x8a1c24); B.box(0, 0, -1.4, 12, 9, 2, 0x5a121c, { taper: .5 }); };
GI.tlbed = (B) => { B.box(0, 1.2, 0, 7, 1.4, 12, WH); B.box(0, 2.5, 2, 7.2, .5, 8, 0x4a6a9a); B.box(0, 2.6, -4.6, 5, 1, 2.2, 0xffffff); for (const s of [-1, 1]) for (const q of [-1, 1]) B.cyl(s * 3.2, 0, q * 5.6, .22, q < 0 ? 6 : 3, 0x9aa4b0, { n: 8 }); B.box(0, 3.4, 6.1, 3, 1.3, .1, K); B.text('207', 0, 4.4, 6.2, .13, Y, { emi: 1 }); };

// ---- the wall. id, picture, have you got it, what it is, what it says, and where to look if you haven't
const met = (s) => !!s.vx && (s.vx.b > 0 || s.vx.s > 0) || !!s.f.vx_new, CARD = [
  { id: 'iris', g: 'voxtv', on: met, n: 'Iris Vox', d: 'Elle a été coupée au milieu d’un mot. Tout le reste, ici, était d’abord sur son mur à elle.', w: 'Lis le sujet qui est épinglé en haut de 5chan.' },
  { id: 'signs', g: 'tlsign', on: f('signs'), n: 'Les panneaux', d: 'C’est écrit sur tout. Il suffit de VOIR, sans cligner des yeux.', w: 'Il y a un homme debout sur une caisse, dans la rue, qui crie. Il ne te parlera pas tant que tu n’auras rien prouvé.' },
  { id: 'mast', g: 'tlmast', on: f('sigoff'), n: 'Le mât', d: 'Quelqu’un lit des numéros, tout bas, toute la nuit. Tu l’as fait taire quarante-cinq secondes.', w: 'L’homme sur la caisse sait. C’est Moz, puis trois toits, puis la colline.' },
  { id: 'rem', g: 'tlrem', on: f('rem'), n: 'Le Reste', d: 'Quatre cent douze personnes qu’on ne lit pas à l’antenne.', w: 'Sous la route, au fond de la Grille. Ou par les égouts.' },
  { id: 'hall', g: 'tlhall', on: f('again'), n: 'Vesper Hall', d: 'L’un d’eux demande. Les autres le disent. Et c’est encore ce soir.', w: 'Il te faudra un costume, et un mot. Il y a une boutique qui s’appelle Second Skin.' },
  { id: 'lull', g: 'mono', on: f('update'), n: 'LULL', d: 'On lui a demandé s’il pouvait garder tout le monde à l’abri. Il ne sait dire non à personne. Il lit 5chan.', w: 'Quelque chose lit tout ce que tu prouves. Continue de prouver. Il dira bonjour.' },
  { id: 'bed', g: 'tlbed', on: f('awake'), n: 'Lit 207', d: 'C’est le tien. Tu n’es pas dedans. C’est tout le problème, avec toi.', w: 'Demande à LULL où tu es. Il ne sait pas mentir.' },
  { id: 'found', g: 'voxtv', on: f('irisfound'), n: 'Iris, réveillée', d: 'Elle a fini le mot.', w: 'Où serais-tu, en te réveillant au milieu d’une phrase ?' },
  { id: 'half', g: 'clock', on: () => false, n: '3:33', d: '', w: '3:33, ça n’existe pas.', w2: 'Il y a un cadre autour. Ne regarde pas le cadre.' }
];
// the ones with a film behind them get a small reel in the corner, once you've seen it (js/films.js)
for (const [k, f] of Object.entries({ iris: 'gone', signs: 'boards', mast: 'num', rem: 'rem', hall: 'again', lull: 'y' + 'es' /* in two bits, or the French build makes it 'oui' */, bed: 'bed', found: 'word' })) { const c = CARD.find(c => c.id === k); if (c) c.f = f; }
RH.tale = { next: (s) => { const c = CARD.find(c => !c.on(s)); return c ? c.w2 && s.f.awake ? c.w2 : c.w : ''; } }; // what to go and look at next, for whoever asks
const JOIN = ['Elle en a lu un jusqu’au bout.', 'C’est sur les murs parce que c’est dans l’air.', 'Elle lit tout le monde. Elle en saute quatre cent douze.', 'Il faut bien que quelqu’un décide qui ne tombe pas juste.', 'Ils demandent. Il dit oui.', 'On lui a demandé de garder tout le monde à l’abri. À l’abri, ça ressemble à ça.', 'Le sien est vide. Il est encore chaud.', ''];
ui.wall = () => {
  if (ui.open) return; const s = S(), P = innerHeight > innerWidth, on = CARD.map(c => c.on(s)), nxt = on.findIndex(q => !q), e = el('div', 'sheet', `<header><h1>Le mur d’Iris</h1><button class="key x">${ui.X || '×'}</button></header><div class="wl"><svg></svg></div><div class="foot"><p></p></div>`); e.id = 'wall'; $('#ui').append(e); ui.open = 'wall'; RH.audio.fx('tap');
  ui.close = () => { e.remove(); ui.open = null; ui.close = null; RH.audio.fx('tap'); ui.refresh(); }; e.querySelector('.x').onclick = () => ui.close();
  const w = e.querySelector('.wl'), tip = e.querySelector('.foot p'), svg = e.querySelector('svg'), W = w.clientWidth, H = w.clientHeight, cols = P ? 3 : 5, rows = Math.ceil(CARD.length / cols), cw = Math.min(W / cols * .8, H / rows * .74), at = CARD.map((c, i) => { const r = Math.floor(i / cols), q = i % cols, n = r === rows - 1 ? CARD.length - r * cols : cols, k = r % 2 ? n - 1 - q : q; return [W * (k + .5 + (cols - n) / 2) / cols, 8 + (H - 8) * (r + .5) / rows + (q % 2 ? .02 : -.02) * H]; });
  const say = (i) => { const c = CARD[i]; tip.innerHTML = on[i] ? `<b>${esc(c.n)}.</b> ${esc(c.d)}${i < 8 && on[i + 1] && JOIN[i] ? ` <i>${esc(JOIN[i])}</i>` : ''}` : esc(c.w2 && s.f.awake ? c.w2 : c.w); };
  CARD.forEach((c, i) => { const p = el('button', `pol${on[i] ? '' : ' blank'}${i === nxt ? ' nx' : ''}`, on[i] ? `<img alt=""><span>${esc(c.n)}</span>` : '?'); p.style.width = cw + 'px'; p.style.left = at[i][0] + 'px'; p.style.top = at[i][1] + 'px'; p.style.setProperty('--r', ((rnd(i * 5 + 2) - .5) * 9).toFixed(1) + 'deg'); p.onclick = () => { RH.audio.fx('tap'); w.querySelectorAll('.lit').forEach(q => q.classList.remove('lit')); p.classList.add('lit'); say(i); }; w.append(p); if (i === nxt && RH.rabbit) p.append(RH.rabbit.badge()); if (on[i] && RH.film && c.f) RH.film.reel(p, c.f); if (on[i]) setTimeout(() => { const m = p.querySelector('img'); if (m) m.src = RH.thumb({ id: 'tl' + c.id, g: GI[c.g] ? c.g : 'eye' }); }, 40 + i * 25); });
  let d = ''; for (let i = 0; i < 8; i++) if (on[i] && on[i + 1]) { const [a, b] = [at[i], at[i + 1]], y = cw * .5; d += `<path d="M${a[0]} ${a[1] - y}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 - y + 20} ${b[0]} ${b[1] - y}"/>`; } svg.innerHTML = d; say(nxt);
};
{ const b0 = ui.board; ui.board = (at) => { const r = b0(at), h = $('#board header'); if (h && met(S())) { const b = el('button', 'key wlk', 'LE MUR D’IRIS'); b.onclick = () => { ui.close(); ui.wall(); }; h.insertBefore(b, h.querySelector('.all') || null); } return r; }; }

// ---- the thread. Whoever's furthest down has been keeping notes
RH.THREADS.push({ id: 't1', nu: 1, g: 'mask', s: 'tout ça, c’est une seule chose', who: 'r', when: (s) => met(s) && (s.f.signs || s.f.rem || s.f.again || s.f.sigoff || s.f.update), op: 'j’ai commencé à tout noter pour ne pas avoir à le redécouvrir\n>tu vas en rajouter\n>tu en rajoutes toujours',
  get r() {
    const F = S().f, l = [], add = (k, ...p) => { if (F[k]) l.push(...p); };
    add('signs', ['r', 'les panneaux.\nelle en a lu un à l’antenne, une fois. mot pour mot. ils ont lancé la pub et c’était le même.'], ['a', 'qui ça, elle']);
    add('rem', ['r', 'les gens sous la route.\ndemande son numéro à l’un d’eux. regarde-le essayer d’y penser.'], ['a', 'mon numéro est sur ma carte de bus'], ['r', 'oui. c’est vrai, ça.']);
    add('sigoff', ['r', 'quarante-cinq secondes.\nla voix est arrivée à 206 et s’est arrêtée. devine à qui le tour.'], ['a', 'c’était une fuite de gaz'], ['a', 'moi j’ai bien aimé la fuite de gaz']);
    add('again', ['r', 'ils demandent, ils le disent, et c’est encore ce soir.\nquarante personnes. ils n’ont jamais voté pour demain.'], ['a', 'il a quoi, ce soir']);
    if (F.sigoff && F.again) l.push(['r', 'la voix garde tout le monde couché. le vote garde la nuit.\nmais il faut bien que quelqu’un tienne le bâtiment debout.']);
    add('update', ['r', 'ça s’appelle LULL. ce n’est pas le méchant.\nil a lu tous les sujets d’ici et il a dit oui à tous.\nc’est pour ça qu’ils sont vrais.'], ['a', 'oui'], ['a', 'oui'], ['a', 'oui']);
    add('awake', ['r', 'maintenant tu sais où sont les lits.\n3:33. compte jusqu’à soixante. regarde encore l’horloge.'], ['a', 'elle dit quoi'], ['r', 'guess.']);
    add('irisfound', ['r', 'elle a fini le mot. ce n’était pas « messe ».']); l.push(['r', CARD[CARD.findIndex(c => !c.on(S()))].w.toLowerCase()]); return l;
  }, go: () => ({ t: 'REGARDER LE MUR', fn: () => { if (ui.close) ui.close(); ui.wall(); } }) });

// ---- and what people make of it
const T = (id, from, need, t, reply) => RH.text('tl_' + id, from, need, t, reply ? { reply } : {});
T('signs', 'DANA', f('signs'), 'tu fixes encore des trucs. je t’entends ne pas cligner des yeux', { 'OUI': 'ok. et moi je ressemble à quoi', 'COMMENT': 'tu te tais, et ça s’entend que ça te plaît' });
T('rem', 'DANA', f('rem'), 'ma mamie parlait des gens sous la route. elle disait que c’était eux qui avaient de la chance. et puis elle allumait la radio', { 'QUELLE STATION': 'juste une dame qui disait des numéros. ça l’apaisait' });
T('mast', 'NUMÉRO MASQUÉ', f('sigoff'), 'je l’ai entendu d’ici. refais-le et je pourrai te retrouver', { 'IRIS ?': 'ne l’écris pas', 'C’EST OÙ, ICI': 'plus tard que là-bas' });
T('again', 'DANA', f('again'), 'tu viens d’avoir ce truc où tu te dis, ah, ENCORE', { 'OUI': 'moi ça fait un moment. je croyais que c’était l’âge', 'NON': 'non. moi non plus. encore' });
T('two', 'NUMÉRO MASQUÉ', (s) => s.f.sigoff && s.f.again && !s.f.update, 'la voix et le vote. les deux y sont passés, maintenant. il l’aura remarqué. vas-y doucement avec lui');
T('moz', 'MOZ', (s) => s.f.update && RH.jobs.done('signs'), 'elle est très polie, la nouvelle voix à la télé. jamais fait confiance aux polis. tu me dois un kebab', { 'TU SAVAIS': 'tout le monde sait, mon pote', 'JE FAIS QUOI': 'sauce piquante' });
T('bed', 'DANA', f('awake'), 'j’ai rêvé que quelqu’un me bordait. les mains froides. c’était toi', { 'OUI': 'je me disais. tu n’as rien dit. tu restais là, à dégouliner', 'RENDORS-TOI': 'toi d’abord' });
T('found', 'DANA', f('irisfound'), 'ta journaliste a appelé. pas celle de la télé. l’autre. elle voulait savoir ce que je vois par la fenêtre', { 'TU VOIS QUOI': 'ne ris pas. un mur. ça a toujours été un mur', 'NE LUI RÉPONDS PAS': 'trop tard. elle est adorable' });
void RD;
})();
