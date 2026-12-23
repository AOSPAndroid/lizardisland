// Things that are shut, and what's in them. Safes, lockers, and machines that only want asking
(() => {
const G = RH.gfx, PI = Math.PI, K = 0x17151c;
const inside = (B, x, y, z, r) => { let on = false; for (const s of B.solids) { if (x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r) { if (s.y1 > y + .25 && s.y0 < y + 1.4) return false; if (Math.abs(s.y1 - y) < .1 && x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1) on = true; } } return on; };
const DRAW = {
  safe: (B) => { B.box(0, 0, 0, .95, 1.05, .8, 0x3c4a5c, { pat: 'metal' }); B.box(0, .12, .41, .78, .82, .04, 0x55687e); B.push(.08, .56, .44, 0, 1, PI / 2); B.cyl(0, 0, 0, .15, .05, 0xc8d0d8, { n: 14 }); B.cyl(0, .05, 0, .06, .05, K, { n: 8 }); B.pop(); B.box(-.24, .56, .46, .07, .26, .06, 0xe0b040); for (const s of [-1, 1]) B.box(s * .36, -.0, .3, .12, .06, .12, K); },
  lock: (B) => { B.box(0, 0, 0, .82, 1.95, .55, 0x4f7a72, { pat: 'metal' }); for (const s of [-1, 1]) { B.box(s * .2, .08, .28, .36, 1.78, .03, 0x64988e); for (let i = 0; i < 4; i++) B.box(s * .2, 1.42 + i * .08, .3, .22, .025, .012, 0x24403c); } B.box(.04, .92, .32, .05, .16, .05, 0xe0b040); B.box(.04, .82, .33, .13, .13, .06, 0xe0b040); },
  term: (B) => { B.box(0, 0, 0, .8, 1.02, .6, 0x34405a, { pat: 'metal' }); B.push(0, 1.02, -.04); B.box(0, 0, 0, .8, .6, .5, 0x46587a); B.box(0, .1, .252, .62, .42, .02, 0x0c2a2a, { emi: .4 }); for (let i = 0; i < 4; i++) B.box(-.08 - (i % 2) * .06, .17 + i * .08, .266, .38 - (i % 3) * .1, .026, .006, 0x6af0d0, { emi: 2.4 }); B.pop(); B.box(0, .92, .4, .7, .06, .26, 0xc8d0d8); for (let i = 0; i < 12; i++) B.box(-.25 + (i % 6) * .1, .98, .34 + Math.floor(i / 6) * .1, .07, .03, .07, i === 7 ? 0xe0442e : K); }
};
const TALL = { safe: 1.05, lock: 1.95, term: 1.62 }, SAY = { safe: 'OUVRIR LE COFFRE', lock: 'CROCHETER LE CASIER', term: 'PIRATE-LE' };
// o: { id, kind, x, y, z, ry, hard, label, words, pay, fn }
const put = RH.shut = (B, W, o) => {
  const { x, y, z, ry = 0, kind } = o, w = kind === 'term' ? .4 : .46, a = Math.abs(Math.sin(ry)) > .7; B.push(x, y, z, ry); DRAW[kind](B); B.pop(); B.solid(x - (a ? .32 : w), y, z - (a ? w : .32), x + (a ? .32 : w), y + TALL[kind], z + (a ? w : .32));
  const lx = x + Math.sin(ry) * .36, lz = z + Math.cos(ry) * .36, lamp = [0xff4a30, 0x5affa0].map(c => { const m = W.part(b => b.blob(0, 0, 0, .05, .05, .05, c, { e: 1, u: 6, v: 4, emi: 3 }), G.matFlat); m.position.set(lx, y + TALL[kind] + .05, lz); m.castShadow = false; return m; }); W.tick(() => { const d = !!RH.S.f['lk_' + o.id]; lamp[0].visible = !d; lamp[1].visible = d; });
  RH.locked1(W, { kind, id: o.id, x: x + Math.sin(ry) * .7, y, z: z + Math.cos(ry) * .7, r: 1.5, hard: o.hard, label: o.label || SAY[kind], fn: async () => { RH.audio.fx(kind === 'term' ? 'theory' : 'door'); G.bits.burst({ x: lx, y: y + .9, z: lz }, 16, { c: [1.3, 1.1, .5], sp: 3, up: 3, s: .08, life: .7 }); for (let i = 0; i < (o.pay || 0); i++) W.drop1(lx, y + .4, lz, i); if (o.words) RH.ui.toast(o.words, 4.4); if (o.fn) await o.fn(W); } });
};

// ---- one or two on every floor that hasn't got its own
const HEAL = () => RH.me.heal(3), WEP = ['pipe', 'pan', 'bat', 'knife'];
const IN = {
  safe: [['Il y a un coffre plus petit dedans. Celui-là contient des boutons.', 9], ['Une photo de toi en train d’ouvrir ça. Et des boutons.', 8], ['Le sandwich de quelqu’un. Il y a ton nom dessus. Il est plutôt bon.', 3, HEAL], ['Un titre de propriété de la lune. Tu es le neuvième propriétaire.', 10]],
  lock: [['Un manteau, un chapeau, et un visage sur un crochet. Tu prends les boutons du manteau.', 7], ['Trousse de secours. C’est écrit POUR APRÈS.', 2, HEAL], ['W', 2], ['Quarante chaussures gauches identiques, et une caisse.', 8]],
  term: [['Ça t’imprime de l’argent. Sur des boutons.', 9], ['Ça dit VOUS AVEZ 1 NOUVELLE JAMBE. Tu décides de ne pas regarder.', 7], ['Ça dit VA TE COUCHER. Puis ça te paie.', 8], ['Ça a un dossier sur toi. Le dossier dit « a faim ». Une trappe s’ouvre. Soupe.', 2, HEAL]]
};
RH.shutIn = (B, W, n, d) => {
  const id = n.id, r = RH.rng('shut' + id + (n.k || n.seed) + RH.S.salt), want = r() < .8 ? (r() < .35 ? 2 : 1) : 0, L = []; const used = Object.values(W.spots || {}).filter(Boolean);
  for (const c of W.cells) { if (!/room|set|calm|land/.test(c.kind)) continue; for (const X of [c.x0 + 1.1, c.x1 - 1.1]) for (const Z of [c.z0 + .95, c.z0 + 8.9]) if (inside(B, X, c.y, Z, .62) && !used.some(p => Math.abs((p.y ?? 0) - c.y) < 3 && Math.hypot(p.x - X, p.z - Z) < 2.2) && !W.doors.some(p => Math.abs((p.y ?? 0) - c.y) < 2 && Math.hypot(p.x - X, p.z - Z) < 2.4)) L.push([X, c.y, Z]); }
  for (let i = 0; i < want && L.length; i++) { const [x, y, z] = L.splice(Math.floor(r() * L.length), 1)[0], kind = ['safe', 'lock', 'term'][Math.floor(r() * 3)], e = IN[kind][Math.floor(r() * 4)]; let [words, pay, fn] = e; if (words === 'W') { const k = WEP[Math.floor(r() * 4)]; words = null; fn = () => RH.take(k); } put(B, W, { id: id + '_' + i, kind, x, y, z, hard: Math.min(3, 1 + Math.floor((n.d || 1) / 4 + r() * .8)), words, pay, fn }); }
  void d;
};

// ---- New Avalon
RH.CITY.D.push(function shut(C) {
  const { B, W } = C, PV = RH.CITY.PV, at = (o) => { const y = o.y ?? C.fl(o.x, o.z); put(B, W, { ...o, y }); C.light(o.x + Math.sin(o.ry || 0) * 1.2, y + 2.2, o.z + Math.cos(o.ry || 0) * 1.2, o.kind === 'term' ? 0x6af0d0 : 0xffd080, 1.4, 5); };
  at({ id: 'av_cash', kind: 'term', x: 20.2, z: 39.1, ry: PI, hard: 1, label: 'PIRATER LE DISTRIBUTEUR', words: 'Ton solde est DOUTEUX, d’après lui. Il te donne tout quand même.', pay: 10 });
  at({ id: 'av_arc', kind: 'lock', x: 21.4, z: 69, ry: 0, hard: 1, label: 'CASIER DU PERSONNEL', words: 'Meilleurs scores, de 1981 à maintenant. C’est toi partout. Il y a un sac de monnaie.', pay: 9 });
  at({ id: 'av_dock', kind: 'lock', x: 104, z: 37, ry: PI / 2, hard: 2, label: 'CASIER DU PORT', words: null, fn: () => RH.take('pipe') });
  at({ id: 'av_roof', kind: 'safe', x: -35, y: PV + 17, z: 48.5, ry: PI, hard: 2, label: 'UN COFFRE. SUR UN TOIT.', words: 'L’argent du loyer de ton proprio. C’est l’argent de ton loyer.', pay: 16 });
  at({ id: 'av_park', kind: 'term', x: -54, z: -7, ry: 0, hard: 2, label: 'UNE BOÎTE MARQUÉE PIGEONS', words: 'PIGEONS : 4 112. CHARGÉS : 4 109. Tu éteins. Pendant une seconde, tout est très calme, et personne ne te cherche.', pay: 6, fn: (W2) => { RH.police.calm(W2); RH.me.addOb(-20); } });
});
})();
