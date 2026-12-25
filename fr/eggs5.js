// The cloakroom at Vesper Hall. Forty pegs, and one more. You hand something in and you get somebody back.
(() => {
const EG = RH.eggs, RI = RH.IN, ST = RH.stash, { got, count, E, K4 } = EG, { stage } = ST, { rnd } = RH, PI = Math.PI, Q = PI / 2, K = 0x17151c, WH = 0xf5ecd9, Y = 0xf2c230, IR = 0x20242c, BR = 0xb8963a, S = () => RH.S, fx = (n) => RH.audio.fx(n), tell = (l, w) => RI.tell(l, w), wait = (ms) => RH.wait(ms), ask = (...a) => RH.ui.ask(...a), pick = (l, n) => l[Math.min(l.length - 1, n)];
const SKIN = [0xe8c8a8, 0xd8a888, 0xb07a58, 0xf0d8c0, 0x8a5a40, 0xc89270], HAIR = [0x3a2a22, 0x8a5a34, 0x2a2024, 0xb8a888, 0x6a3a24];
// there's one of you about. 2 it's been collected, 3 it's moved in (js/future). This is where its face hangs
const other = () => RH.FU ? RH.FU.has('other') : 0, awake = () => S().f.awake;
// one face, with nobody in it. mood: 0 shut, 1 open, 2 pleased
const face = (B, c, o = {}) => { const d = ((c >> 16) * .8 | 0) << 16 | ((c >> 8 & 255) * .74 | 0) << 8 | ((c & 255) * .74 | 0), m = o.mood ?? 1; B.blob(0, 0, 0, .27, .36, .13, c, { e: .85, u: 12, v: 9 }); B.blob(0, -.01, .066, .05, .1, .05, c, { e: .9, u: 6, v: 5 }); for (const s of [-1, 1]) { if (m) B.blob(s * .06, .045, .06, .062, .034, .03, 0x08060a, { e: 1, u: 8, v: 5 }); else B.box(s * .06, .035, .062, .06, .008, .01, d); B.box(s * .06, .085, .056, .066, .012, .014, o.hair ?? d); } if (m === 2) { B.box(0, -.1, .05, .08, .012, .02, 0x6a2a2a); for (const s of [-1, 1]) { B.push(s * .05, -.09, .046, 0, 1, 0, s * .6); B.box(0, 0, 0, .04, .012, .02, 0x6a2a2a); B.pop(); } } else B.box(0, -.1, .052, .075, .012, .02, 0x6a2a2a); if (o.hair) { B.blob(0, .15, -.02, .29, .13, .14, o.hair, { e: .7, u: 9, v: 6 }); if (o.me) for (const s of [-.09, -.03, .04, .1]) { B.push(s, .17, .02, 0, 1, 0, -s * 4); B.box(0, 0, 0, .05, .09, .04, o.hair, { taper: .1 }); B.pop(); } } };
const PX = (i) => [-7.4 + (i % 20) * .78, i < 20 ? 1.92 : 1.28], TAG = [
  '*11. « Un homme qui tient les portes. » Porté deux fois. À rendre avant quatre heures.',
  '*23. « Une tante. » Un mot est épinglé dessus : PAS DEVANT LE NEVEU.',
  '*4. « Fatiguée, mais ça va. » Très demandé. La bouche est presque usée.',
  '*31. « Une infirmière, de nuit. » C’est humide sous les yeux. Quelqu’un a demandé si on pouvait en mettre plus.',
  '*17. « On peut tout lui dire. » Tu n’aimes pas à quel point tu en as envie.',
  '*38. « Personne en particulier. » Tu le connais. Il te vend du lait tous les soirs depuis 1999.',
  '*40. Pas de visage. Une patère, et une carte. PORTÉ PAR L’HÔTE.'
], BELL = [
  'LE COMPTOIR: Bonsoir. Votre numéro, s’il vous plaît ?|YOU: Je n’ai pas de numéro.|LE COMPTOIR: Si. C’était par politesse.',
  'YOU: C’est à qui, tout ça ?|LE COMPTOIR: À personne. C’est ce qu’ils ont de bien.|YOU: Mais ce sont des VISAGES.|LE COMPTOIR: Seulement ce que les gens en font. Je ne prendrais jamais le vrai. Ça se verrait.',
  'YOU: Ils sortent, des fois ?|LE COMPTOIR: Oh, dans les files d’attente. Dans les bus. Il y en a un qui est allé dîner chez la mère de quelqu’un.|LE COMPTOIR: Elle a dit que c’était leur meilleure soirée depuis des années.',
  'YOU: Il y en a un de moi ?|LE COMPTOIR: Il n’est pas fini. Je n’arrive pas à faire le moment où tu ne me crois pas.|LE COMPTOIR: Dis quelque chose que tu dirais.|YOU: …|LE COMPTOIR: Oh, c’est bien, ça. Merci.',
  'LE COMPTOIR: Tu ne poses plus de questions. Ce n’est pas grave. Lui non plus.|LE COMPTOIR: J’en suis tellement contente.'
], OUT = 'YOU: Il y en a un de moi ?|LE COMPTOIR: Oui. Il est sorti. On l’aime énormément.|LE COMPTOIR: Tu voulais le récupérer ?|YOU: Oui.|LE COMPTOIR: Je lui demanderai.',
// who it is, and who they're for. Not a word of it till you've been awake
WHO = 'YOU: C’est toi, hein. Au comptoir.|LULL: Je n’osais pas le dire.|YOU: Ils sont à qui, EN VRAI ?|LULL: Aux invités. Ils aiment venir en gens ordinaires. Ça les repose.|LULL: Ils ont demandé si gentiment.', PEG = [
  '*41. Le ticket est à ton nom. EN COURS D’ESSAYAGE.|*Il n’y a rien sur la patère. Elle est tiède.',
  '*Il dort. Il a la petite marque près de l’œil, celle du jour où tu as glissé du mur.|YOU: Je ne l’ai jamais dit à personne.|*Tu l’as dit au forum.',
  '*Il est réveillé. Il a l’air content de te voir.|*Toi, tu n’as jamais eu l’air aussi content de voir quelqu’un.'
];
RI.add('hdcoats', { n: 'Le vestiaire', s: ['Gardez bien votre ticket', 'Déposez quelque chose, repartez avec quelqu’un', 'Ne pas porter en famille'], task: 'Tu as un ticket. C’est le 41.', env: { hem: .1 }, pal: { wc: 0x3a2630, wp: 'plank', fc: 0x4a1f2a, fp: 'carpet', lc: 0xffc890 } }, (k, B, W) => {
  k.room(-9, -3, 10.6, 2.9, 0, 3.2, { wall: { dado: 0x241820 } }); W.spawn('in', -7.8, 0, .9, Q); const e = E(), n0 = e.pg || 0;
  // the curtain you came in by
  for (let i = 0; i < 6; i++) B.cyl(-8.8, 0, .2 + i * .2, .11, 2.4, i % 2 ? 0x7a1f2a : 0x64161f, { n: 7 }); B.box(-8.84, 2.4, .7, .1, .08, 1.5, BR); W.door({ x: -8.2, y: 0, z: .7, r: 1.05, label: 'REPASSER DEVANT', fn: () => { fx('page'); RH.go('in_hdbacks', 'coats'); } });
  // the rails, the pegs, the numbers
  for (const y of [2.16, 1.52]) { B.box(0, y, -2.9, 16.2, .1, .1, 0x5a3a26, { pat: 'plank' }); } for (let i = 0; i < 40; i++) { const [x, y] = PX(i); B.rod([x, y + .28, -2.86], [x, y + .28, -2.72], .012, BR, { n: 4 }); B.box(x, y + .25, -2.835, .09, .07, .008, WH, { no: 'n' }); k.text(String(i + 1), x, y + .27, -2.828, .07, .06, K, { emi: 0 }); }
  // they've all got their backs to the wall. It's only that they turn. There's three of each, and you never see it change
  const L = [-.62, 0, .62].map((a) => W.part((b) => { for (let i = 0; i < 39; i++) { const [x, y] = PX(i); b.push(x, y, -2.74 + (a ? .05 : 0), a * (.8 + rnd(i) * .4)); face(b, SKIN[i * 7 % 6], { hair: rnd(i * 2.3) > .35 ? HAIR[i * 3 % 5] : 0, mood: rnd(i * 5.1) > .7 ? 2 : 1 }); b.pop(); } })); let on = 1, tk = 0; const show = (i) => { on = i; L.forEach((m, j) => m.visible = j === i); }; show(1);
  // nobody pastes a poster over this lot
  let clr = 0; W.tick(() => { const v = W.rev; if (clr > 90 || !v) return; clr++; for (const q of ['l', 'seek']) if (v[q] && v[q].some(c => c.z < -2.2)) v[q] = v[q].filter(c => c.z > -2.2); });
  W.tick((dt) => { tk += dt; if (tk < .3) return; tk = 0; const m = RH.me, i = m.x < -2.6 ? 0 : m.x > 2.6 ? 2 : 1; if (i !== on && !RH.shot && Math.cos(m.face) > .35) show(i); });
  // with a LOOK, there's somebody at home in a few of them
  for (const i of [3, 9, 14, 22, 27, 33, 36]) { const [x, y] = PX(i); for (const s of [-1, 1]) { k.V.blob(x + s * .06, y + .045, -2.63, .05, .036, .02, 0xffd040, { e: 1, emi: 2.4, u: 8, v: 5 }); k.V.box(x + s * .06, y + .028, -2.612, .007, .034, .008, K); } }
  // the counter. Nobody's behind it
  B.box(4.6, 0, -.5, 2.6, .98, .62, 0x4a2a22, { pat: 'plank', solid: 1 }); B.box(4.6, .98, -.5, 2.8, .06, .76, 0x7a4a30, { pat: 'wood' }); B.cyl(4.0, 1.04, -.4, .09, .03, BR, { n: 12 }); B.blob(4.0, 1.07, -.4, .13, .09, .13, Y, { e: 1, u: 10, v: 6 }); B.box(5.1, 1.04, -.6, .5, .38, .3, 0xe0d4bc); for (let i = 0; i < 5; i++) B.box(5.1, 1.12 + i * .05, -.445, .3, .018, .008, K); B.blob(5.1, 1.385, -.44, .035, .035, .02, 0xffd890, { e: 1, emi: 2.6, u: 6, v: 4 }); k.text('VESTIAIRE', 4.6, .62, -.17, .9, .16, 0xe8d0a0, { emi: .5 });
  W.door({ x: 4, y: 0, z: .35, r: 1.15, label: 'SONNER', fn: () => RH.scene(async () => { fx('bell'); await wait(700); const e = E(); if (awake() && e.n.cloak && !e.who) { e.who = 1; RH.save(); return tell(WHO); } const n = count('cloak'), l = n > 3 && (other() > 1 || e.worn) ? OUT : pick(BELL, n - 1); await tell(awake() && e.who ? l.replace(/(THE COUNTER|LE COMPTOIR):/g, 'LULL:') : l); if (n === 1) got('cloak'); }) });
  W.door({ x: -4.2, y: 0, z: -1.9, r: 1.3, label: 'LIRE UN TICKET', fn: () => RH.scene(() => tell(TAG[(count('tags') - 1) % TAG.length])) }); W.door({ x: .6, y: 0, z: -1.9, r: 1.3, label: 'LIRE UN TICKET', fn: () => RH.scene(() => tell(TAG[(count('tags') - 1) % TAG.length])) });
  // the forty-first. It's got a lamp to itself
  const X = 9.3; B.box(X, .9, -2.9, 1.3, 1.6, .06, 0x5a2a34, { pat: 'plank' }); for (const s of [-1, 1]) B.box(X + s * .66, .86, -2.86, .07, 1.7, .1, BR); for (const y of [.84, 2.5]) B.box(X, y, -2.86, 1.4, .07, .1, BR); B.rod([X, 1.98, -2.86], [X, 1.98, -2.7], .014, BR, { n: 4 }); B.box(X, 1.12, -2.86, .3, .16, .01, WH, { no: 'n' }); k.text('41', X, 1.17, -2.85, .2, .1, K, { emi: 0 }); k.pend(X, 0, -1.7, { h: 2.35, wire: .7, i: 1.5, g: 5 });
  let f = null; const hang = (m) => { if (f) W.lose(f); f = null; if (m < 0) return; f = W.part((b) => { if (m && RH.FU && RH.FU.face) return RH.FU.face(b, .4); let c = 0xe8b898, h = 0x3a2318; try { c = RH.you.tone(); h = (RH.you.cols(RH.you.worn(), 'hair') || [h])[0]; } catch (e) { } face(b, c, { hair: h, me: 1, mood: m }); }); f.position.set(X, 1.72, -2.72); }; const gone = other() > 1 && (e.worn || !e.po); hang(gone ? -1 : e.worn ? 2 : Math.min(n0, 2) - 1);
  W.door({ x: X, y: 0, z: -1.25, r: 1.15, label: () => e.pg > 2 && !e.worn && !gone ? 'L’ESSAYER' : 'TON PORTEMANTEAU', fn: () => RH.scene(async () => {
    RH.me.place({ x: X - 1.05, y: 0, z: -1.2, face: PI * .82 }); RH.shot = { pos: [X + .12, 1.74, -1.5], look: [X, 1.6, -2.8], k: 4, fov: 44 }; await wait(600); const n = e.pg || 0;
    // it's gone out in the suit. It's back the next time you are
    if (W.pout) return tell('*41. SORTI. La patère se balance encore.');
    if (gone) { await tell(e.worn ? '*41. RENTRÉ CHEZ TOI.|*Il n’y a rien sur la patère. Elle n’est même plus tiède. Sous le numéro, ton écriture, en plus soigné : « Merci pour tout. »' : '*41. SORTI. Un costume est parti avec, un 50 long.|*Il a rempli son ticket lui-même, d’une écriture impeccable. RETOUR AVANT QUATRE HEURES.'); if (!e.worn) { e.po = 1; e.pg = Math.max(e.pg || 0, 2); f = null; W.pout = 1; RH.save(); } return; }
    if (e.worn) return tell('*Le ticket a changé. PORTÉ UNE FOIS. RAVISSANT. AUCUNE RETOUCHE.|*Il sourit. Ça ne vient pas de toi.');
    if (n < 3) { await tell(PEG[n]); e.pg = n + 1; RH.save(); if (n < 2) { await RH.lids(0, 160); hang(n); await wait(260); await RH.lids(1, 200); } return; }
    const i = await ask('', 'Il est tiède. Il ne pèse rien.', ['Le mettre', 'Le laisser']); if (i) return tell('*Tu le laisses. Tu sens bien qu’il le prend avec élégance.'); fx('hush'); await RH.lids(0, 500); hang(-1); await wait(900);
    await tell('*Il se met comme un oreiller.|*C’est si calme, là-dedans. Tout va merveilleusement bien. On s’allongerait presque.|YOU: Merci infiniment pour l’invitation.|*Ce n’était pas toi.'); fx('sting'); RH.dread.spike = Math.max(RH.dread.spike, .5); hang(2); e.worn = 1; got('mask'); RH.save(); await RH.lids(1, 700); await tell('*Il est de nouveau sur la patère. Tu ne te souviens pas de l’avoir remis.|*Tu vérifies avec les deux mains. C’est toi. C’est sans doute toi.');
  }) });
  k.stool(-6.2, 0, 1.6, 0x5a2a34); k.pend(-4.6, 0, -.9, { h: 2.4, wire: .6, i: 1.4, g: 7 }); k.pend(1.4, 0, -.9, { h: 2.4, wire: .6, i: 1.4, g: 7 });
});
// where you get in: the curtain at the end of the corridor behind the pictures
{ const a = RH.areas.in_hdbacks, b0 = a.build; a.build = function (B, W, s) { b0.call(this, B, W, s); const x = 12.35; for (let i = 0; i < 6; i++) B.cyl(x - .5 + i * .2, 0, -2.28, .11, 2.35, i % 2 ? 0x7a1f2a : 0x64161f, { n: 7 }); B.box(x, 2.35, -2.3, 1.5, .08, .14, BR); W.spawn('coats', x, 0, -1.2, 0);
  W.door({ x, y: 0, z: -1.6, r: 1.05, label: 'DERRIÈRE LE RIDEAU', fn: () => K4() > 2 ? (fx('page'), RH.go('in_hdcoats', 'in')) : RH.scene(() => tell(K4() > 1 ? '*Un mur. Le plâtre est tout frais. Quelqu’un y a laissé son ticket de vestiaire. Le numéro 41.' : '*Un mur. On lui a mis un rideau pour qu’il ne se sente pas exclu.')) }); }; }
// it had a nice time
RH.text('eg41', 'YOU', (s) => !!(s.eg && s.eg.worn) && s.f.city && EG.quiet(), 'merci pour le prêt. je suis passé voir tout le monde. ils ont dit que c’était comme avant, avec toi');
RH.text('eg42', 'YOU', (s) => !!(s.eg && s.eg.worn) && s.f.city && !!s.eg.n.min && s.eg.n.min > 45 && (!RH.FU || other() > 2 || RH.FU.at(5)) && EG.quiet(), 'tu n’as pas besoin de rentrer si tu n’en as pas envie. on est très bien, ici');
})();
