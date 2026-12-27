// On foot. Everywhere there is, there's a way to walk to it: some of them are longer than others, and one of them goes under Cairo.
//   RH.walkTo('egypt')            the short way in to a place, with no plane and no falling
//   RH.LONG = [{ set, n, … }]     the doors in the Long Way Round, in order
// The signs at the crossings are in guide.js, because it's the one that knows the way.
(() => {
const T = THREE, G = RH.gfx, { rnd } = RH, { D, at, PV } = RH.CITY, PI = Math.PI, Q = PI / 2, hyp = Math.hypot, K = 0x17151c, WH = 0xf5ecd9, IR = 0x20242c, Y = 0xf2c230, TL = 0x2f8a80, CO = 0x8a8c96;
const F = () => RH.S.f, fx = (n) => RH.audio.fx(n), tell = (l) => RH.chat(l.split('|').map(s => { const m = s.match(/^([^a-z:*]{2,30}): ([^]*)$/); return s[0] === '*' ? ['', s.slice(1)] : m ? [m[1], m[2]] : ['', s]; }));
const fit = (B, s, x, y, z, k, w, c, o) => B.text(s, x, y, z, Math.min(k, w / B.measure(s)), c, o);

// ---- a little brick house over some steps. Nothing's locked. It faces +z and goes back 3.6
const hut = (B, name, c = TL) => {
  for (const s of [-1, 1]) { B.box(s * 1.75, 0, -1.8, .3, 3, 3.6, 0xb0654a, { pat: 'brick', solid: 1 }); B.box(s * 1.75, 0, .06, .42, 3.05, .3, 0xd8ccaa); B.blob(s * 1.75, 3.42, .06, .42, .42, .42, 0xfff2d0, { e: 1, emi: 2.4, u: 8, v: 6 }); }
  B.box(0, 0, -3.6, 3.8, 3, .3, 0xb0654a, { pat: 'brick', solid: 1 }); B.box(0, 3, -1.8, 4.1, .22, 4.1, 0xd8ccaa); B.solid(-2, 2.7, -3.8, 2, 3.2, .2);
  for (let i = 0; i < 8; i++) B.box(0, .012 + i * .001, -.1 - i * .4, 3.2, .02, .42, [0x8a8e9c, 0x6e7280, 0x565a68, 0x424652, 0x30333e, 0x22242c, 0x16171d, 0x0c0d12][i]);
  B.box(0, .02, -3.4, 3.2, 2.9, .06, 0x07080b, { pat: 'ink' }); for (const s of [-1, 1]) { B.rod([s * 1.5, 1.05, .1], [s * 1.5, .5, -3.3], .035, 0xd8c070, { n: 5 }); B.box(s * 1.58, .2, -1.8, .03, 2.5, 3.3, 0xe8e2d0, { pat: 'tile' }); }
  B.box(0, 2.38, .14, 3.2, .62, .14, c); { const k = Math.min(.06, 3 / B.measure(name)); B.text(name, 0, 2.69 - k * 3.5, .225, k, WH, { emi: 1.6 }); }
};
// a name and an arrow, on the ground in front of it, so it's seen from the pavement
const house = (C, x, z, r, name, names, label, go, o = {}) => {
  const { B, W } = C, y = o.y ?? Math.max(0, C.fl ? C.fl(x, z) : 0), p = at(x, z, r), [dx, dz] = p(0, -.2), [lx, lz] = p(0, 1.6);
  B.push(x, y, z, r); hut(B, name, o.c); B.pop(); W.door({ x: dx, y, z: dz, r: 1.9, label, fn: go }); W.light({ x: lx, y: y + 2.7, z: lz, col: 0xffe0b0, int: 1.8, range: 9 });
  if (names && C.sign) { const [sx, sz] = p(0, .1); C.sign(names, sx, y + 3.62, sz, r, .13, o.sc ?? 0xffe2a0, { w: 3.9, emi: 2.2 }); }
};

// ================= to every land there is, without a plane
RH.walkTo = (set, sp) => {
  if (RH.going) return; const S = RH.S, l = Object.values(S.nodes).filter(n => (RH.theory(n) || {}).set === set); let n = l.find(q => q.id === S.cur) || l.filter(q => !q.seen).pop() || l.filter(q => RH.proved(q) < 3).pop() || l[l.length - 1];
  if (!n) { const used = new Set(Object.values(S.nodes).map(q => q.k)), t = RH.story.T, k = Object.keys(t).find(q => t[q].set === set && !t[q].hid && !used.has(q)) || Object.keys(t).find(q => t[q].set === set); if (!k) return RH.ui.toast('C’est fermé. En général, ça veut dire que c’est vrai.'); n = RH.addNode({ k, d: 1 + Math.min(6, RH.truths() >> 1), how: 'found' }); S.f.finds = (S.f.finds || 0) + 1; }
  S.cur = n.id; (S.wk ||= {})[set] = 1; RH.save(); return RH.go(n.id, sp || 'in');
};
// n: over the door, a: when you look at it properly, k: what's leaking out from under it (what the walls are, the floor, the light), say: going through
const L = RH.LONG = [
  { set: 'egypt', n: 'LE CAIRE', a: 'TOUJOURS LE CAIRE', km: '3 514 KM', go: 'ALLER AU CAIRE À PIED', w: { w: 0xd8a860, wp: 'brick', f: 0xe0b870, fp: 'leaf', c: 0xa87a44 }, l: 0xffc060, spill: 0xe0b870, say: 'Il y a du sable sous la porte. Tu montes une pente, tu tournes au coin, et il fait chaud.' },
  { set: 'ice', n: 'LE BORD', a: 'ATTENTION AU BORD', km: '15 900 KM', go: 'ALLER AU BORD À PIED', w: { w: 0xd8ecf4, wp: 'tile', f: 0xe8f4fa, fp: 'leaf', c: 0xb8d0e0 }, l: 0xa8dcff, spill: 0xe8f4fa, say: 'C’est une porte de frigo. Le grand modèle. Tu entres en contournant le lait.' },
  { set: 'desert', n: 'PAS LE NEVADA', a: 'C’EST LE NEVADA', km: 'PAS 8 300 KM', go: 'ALLER À PAS LE NEVADA', w: { w: 0xc87a50, wp: 'conc', f: 0xc89060, fp: 'leaf', c: 0x8a5a44 }, l: 0xff9a60, spill: 0xc89060, say: 'Un panneau certifie que tu n’es pas passé par ici. Tu signes.' },
  { set: 'hollow', n: 'DEDANS', a: 'TU ES DEDANS', km: 'TOUT EN BAS', go: 'DESCENDRE À PIED', w: { w: 0x5a4438, wp: 'leaf', f: 0x4e3c30, fp: 'leaf', c: 0x4a3428, rib: 0 }, l: 0xff7a40, spill: 0x4e3c30, say: 'Rien que des escaliers. À mi-descente, ils se mettent à monter.' },
  { set: 'loch', n: 'LOCH RIEN', a: 'UN TRUC', km: '820 KM', go: 'ALLER AU LOCH À PIED', w: { w: 0x4a6a50, wp: 'plank', f: 0x5a7048, fp: 'leaf', c: 0x34483a }, l: 0xa8e0b0, spill: 0x4a5a3a, say: 'Ça devient humide. Puis marécageux. Puis quelqu’un te propose un biscuit.' },
  { set: 'sea', n: 'BERMUDES', a: 'DISPARU', km: '5 500 KM', go: 'ALLER AUX BERMUDES', w: { w: 0x4a90a8, wp: 'tile', f: 0x3a7a90, fp: 'tile', c: 0x3a6a80, wet: 1 }, l: 0x70d8f0, spill: 0x4a8aa0, say: 'Le sol est mouillé. Puis le sol est un pont de bateau. Tu as dû rater le passage entre les deux. Comme tout le monde.' },
  { set: 'atlantis', n: 'ATLANTIDE', a: 'ESSUYEZ VOS PIEDS', km: 'EN BAS, PUIS À GAUCHE', go: 'ALLER EN ATLANTIDE', w: { w: 0x2f7a7a, wp: 'slab', f: 0xc8c0a0, fp: 'slab', c: 0x2a5a64, wet: 1 }, l: 0x70ffd8, spill: 0x4a9a90, say: 'Tu retiens ton souffle. Pour rien. Il y a de la moquette.' },
  { set: 'forty', n: 'RIEN', a: 'VILLE 40', km: 'NON AFFICHÉ', go: 'IL N’Y A RIEN LÀ-BAS', w: { w: 0x8a8c88, wp: 'conc', f: 0x6a6c6a, fp: 'conc', c: 0x7a7c78 }, l: 0xe8f0c0, spill: 0x7a7c78, say: 'Il n’y a rien. Tu traverses ce rien un bon moment, et puis il y a un tram.' },
  { set: 'point', n: 'CAP DU LIÈVRE', a: 'PEUT-ÊTRE', km: 'TERMINUS', go: 'MARCHER VERS LE PHARE', w: { w: 0x5a6474, wp: 'brick', f: 0x5a6068, fp: 'slab', c: 0x3e4654, wet: 1 }, l: 0xfff0b0, spill: 0x5a6474, say: 'Ça souffle. Une lumière passe, puis revient vérifier que c’était bien toi.' },
  { set: 'mdfair', n: 'LA FOIRE', a: 'JAMAIS REPARTIE', km: 'SOUS LE CHAMP', go: 'ALLER À LA FOIRE', w: { w: 0x7a4a3a, wp: 'plank', f: 0x5a4030, fp: 'leaf', c: 0x8a3a3a }, l: 0xffb050, spill: 0x5a4030, say: 'Ça sent l’oignon frit. Tu descends à travers la boue, poliment, une jambe après l’autre.' },
  { set: 'rgfarm', n: 'CHAMPS CALMES', a: 'ILS DORMENT TOUS', km: 'TOUT DROIT', go: 'ALLER À LA FERME', w: { w: 0x9a6a44, wp: 'plank', f: 0xc8a860, fp: 'leaf', c: 0x6a4a34 }, l: 0xffd890, spill: 0xc8a860, say: 'C’est une porte de grange. Tu entres par un bout, tu sors par l’autre, et ce n’est plus la même grange.' },
  { set: 'hngame', n: 'LE JEU', a: 'À TON TOUR', km: '1 JOUEUR', go: 'ENTRER DANS LE JEU', w: { w: 0x2a2048, wp: 'tile', f: 0x1e1838, fp: 'tile', c: 0x2a2048 }, l: 0x70ffe0, spill: 0x3a2a68, say: 'INSÉREZ UNE PERSONNE, dit l’écran. Tu regardes autour. Il n’y a que toi.' }
];
// and what's underneath those. It's the same corridor, with less spent on it
const L2 = RH.LONG2 = [
  { set: 'egtomb', n: 'LE TOMBEAU', a: 'TON TOMBEAU', km: 'SOUS LE CAIRE', go: 'ENTRER DANS LE TOMBEAU', w: { w: 0xb08a50, wp: 'slab', f: 0xb89058, fp: 'slab', c: 0x7a5a34 }, l: 0xffb040, spill: 0xc8a060, say: 'Ça devient étroit, puis ça devient ancien. On t’a laissé une lumière allumée. Elle brûle vraiment.' },
  { set: 'egshow', n: 'LE SPECTACLE', a: 'C’EST À TOI', km: 'DERRIÈRE LE SPHINX', go: 'PAR L’ENTRÉE DES ARTISTES', w: { w: 0x5a2f4a, wp: 'plank', f: 0x3a2a3a, fp: 'plank', c: 0x3a2030 }, l: 0xffa0c0, spill: 0x7a4a5a, say: 'C’est l’entrée des artistes. Un homme avec une planchette te dit que tu es en retard et te tend une barbe.' },
  { set: 'nvunder', n: 'NIVEAU CINQ', a: 'PAS DE CINQ', km: 'SOUS PAS LE NEVADA', go: 'ALLER AU NIVEAU CINQ', w: { w: 0x98a2a6, wp: 'tile', f: 0x8a9298, fp: 'slab', c: 0xaab2b8 }, l: 0xc0ffe0, spill: 0x9aa4a8, say: 'Un, deux, trois, quatre, et puis un homme te dit que c’est tout. Il te tient la porte.' },
  { set: 'nvdeep', n: 'NIVEAU VINGT', a: 'VOIR NIVEAU CINQ', km: 'ENCORE PLUS BAS', go: 'ALLER AU NIVEAU VINGT', w: { w: 0x3a4a52, wp: 'metal', f: 0x2e3a42, fp: 'metal', c: 0x2a343a }, l: 0x70ff9a, spill: 0x3a5a50, say: 'Quatorze volées de marches. Sur la dernière, quelqu’un a écrit NON, puis NON, RIEN.' },
  { set: 'edweather', n: 'LA MÉTÉO', a: 'FAITE MAISON', km: 'PRÈS DU BORD', go: 'ALLER À LA MÉTÉO', w: { w: 0x9ab4c8, wp: 'metal', f: 0x6a8090, fp: 'metal', c: 0x7a94a8, wet: 1 }, l: 0xe0f4ff, spill: 0x8aa8b8, say: 'Il pleut, puis il fait beau, puis il y a un homme avec un levier.' },
  { set: 'edcoast', n: 'LA CÔTE', a: 'DE QUOI', km: 'APRÈS LE LAIT', go: 'ALLER À LA CÔTE', w: { w: 0xa8b8c0, wp: 'tile', f: 0xd0e0e8, fp: 'leaf', c: 0xc0d0dc }, l: 0xb8e8ff, spill: 0xe0ecf4, say: 'Encore un frigo. Celui-ci contient une plage.' },
  { set: 'edsea', n: 'LA DERNIÈRE MER', a: 'ELLE DÉBORDE', km: 'ATTENTION AU VIDE', go: 'ALLER À LA DERNIÈRE MER', w: { w: 0x3a5a78, wp: 'slab', f: 0x3a5a70, fp: 'slab', c: 0x2a4258, wet: 1 }, l: 0x90c8ff, spill: 0x4a7a98, say: 'Le couloir penche un peu. Puis un peu plus. Tu te tiens à la rampe, et c’est celle d’un bateau.' },
  { set: 'seship', n: 'LE PAQUEBOT', a: 'TOUJOURS EN MER', km: 'SOUS LES BERMUDES', go: 'MONTER À BORD', w: { w: 0x7a4a34, wp: 'plank', f: 0x8a2f3a, fp: 'tile', c: 0xd8c8a0 }, l: 0xffe0a0, spill: 0x8a4a44, say: 'Il y a de la moquette, puis un serveur. Le dîner est prêt depuis 1921.' },
  { set: 'wdtwin', n: 'L’AUTRE FORÊT', a: 'LA MÊME FORÊT', km: 'ENCORE 820 KM', go: 'ALLER À L’AUTRE FORÊT', w: { w: 0x34503c, wp: 'plank', f: 0x3a4a2c, fp: 'leaf', c: 0x24382c }, l: 0x90c890, spill: 0x3a4a2c, say: 'Ce sont les mêmes arbres que tout à l’heure. Ils regardent de l’autre côté.' },
  { set: 'bunker', n: 'LE BUNKER', a: 'C’EST FINI', km: 'SOUS RIEN', go: 'ALLER AU BUNKER', w: { w: 0x7a8468, wp: 'conc', f: 0x5a6250, fp: 'conc', c: 0x6a7258 }, l: 0xffe0a0, spill: 0x6a7258, say: 'Trente centimètres d’épaisseur. C’est écrit TIREZ. Tous ceux qui sont entrés l’avaient lu.' },
  { set: 'c4elm', n: 'ELM STREET', a: 'PAS CELLE-LÀ', km: 'DANS VILLE 40', go: 'ALLER À ELM STREET', w: { w: 0xa88a90, wp: 'brick', f: 0x6a6e7a, fp: 'slab', c: 0x5a6078 }, l: 0xffd8b0, spill: 0x7a7e8a, say: 'Tout ce chemin pour arriver à Elm Street. Les rideaux sont peints.' },
  { set: 'ptship', n: 'LE NAVIRE', a: 'QUEL NAVIRE', km: 'AU LARGE DU CAP', go: 'MONTER LA PASSERELLE', w: { w: 0x4a5660, wp: 'metal', f: 0x4a4038, fp: 'plank', c: 0x343c46, wet: 1 }, l: 0xa8f0c8, spill: 0x4a5a5a, say: 'Le sol monte et descend. À peine. Seulement depuis que tu regardes.' },
  { set: 'mdarch', n: 'LES ARCHIVES', a: 'REMETTEZ ÇA', km: 'SOUS LA FOIRE', go: 'ALLER AUX ARCHIVES', w: { w: 0x5a4434, wp: 'plank', f: 0x4a3a2e, fp: 'plank', c: 0x3a2c24 }, l: 0xffc880, spill: 0x5a4030, say: 'Que des étagères, puis que de la boue, puis que des étagères pleines de boue.' },
  { set: 'rgring', n: 'L’ANNEAU', a: 'ENCORE UN TOUR', km: 'SOUS LA FERME', go: 'FAIRE LE TOUR', w: { w: 0xc0c8d8, wp: 'metal', f: 0x7a8294, fp: 'metal', c: 0x9aa2b4 }, l: 0xa0c0ff, spill: 0x8a92a4, say: 'Ça tourne. On ne voit pas que ça tourne. Tu te vois, très loin, de dos.' },
  { set: 'hnfar', n: 'L’AUTRE BOUT', a: 'DU JEU', km: '2 JOUEURS', go: 'ALLER À L’AUTRE BOUT', w: { w: 0x4a5a38, wp: 'leaf', f: 0x5a5a38, fp: 'leaf', c: 0x34442c }, l: 0xd8f080, spill: 0x5a5a38, say: 'Des feuilles, puis d’autres feuilles. Quelque chose, dans l’une d’elles, dit « tu chauffes ».' },
  { set: 'mdgrand', n: 'AVALON', a: 'AVALON TOUT COURT', km: 'BAISSEZ-VOUS. NON', go: 'ALLER À LA GRANDE PORTE', w: { w: 0xa8a090, wp: 'slab', f: 0x8a9a90, fp: 'slab', c: 0xb8b0a0 }, l: 0xffe8b0, spill: 0xc8c0a8, say: 'Le couloir devient plus haut. Puis encore plus haut. À la fin, tu n’atteins plus les poignées.' },
  { set: 'rgmid', n: 'LES ANCIENS TOURS', a: 'ILS LES GARDENT', km: 'SOUS L’ANNEAU', go: 'ALLER AU DERNIER TOUR', w: { w: 0x6a5a48, wp: 'plank', f: 0x5a4a34, fp: 'leaf', c: 0x3a3228 }, l: 0xffc070, spill: 0x6a5638, say: 'Il y a une ferme au bout. Il y avait une ferme au début. Tu as passé cinq fermes.' },
];
// and one that's only a shop: marks.js has a wall of pictures you can walk into. Same corridor, so there's one way to go anywhere
const PICS = { set: 'marks', area: 'in_marks', x: 91, s: -1, n: 'BONS BAISERS D’ICI', a: 'TU Y ES', km: 'TOUTES LES PLUS CONNUES', go: 'ALLER AUX IMAGES À PIED', w: { w: 0xd8c09a, wp: 'paper', f: 0x7a3a34, fp: 'carpet', c: 0x8a7a68 }, l: 0xffe0b0, spill: 0xc0503a, say: 'C’est de la moquette. Il y a des présentoirs de cartes postales des deux côtés. Elles montrent toutes ce couloir.' };
{ const A = RH.areas.in_marks; if (A && A.build) { const b0 = A.build; A.build = function (B, W, S) { const r = b0.call(this, B, W, S), k = W.k; try { if (k && k.door) { k.door(-3.6, 0, 5.24, PI, 'LE GRAND DÉTOUR', () => RH.scene(async () => { fx('door'); await RH.lids(0, 400); }).then(() => { F().longway = 1; RH.go('longway', 'lw_marks'); }), { c: 0x24504c, sign: 'À PIED', sp: 'lw' }); } } catch (e) { console.warn('walk marks', e); } return r; }; } }
const GAP = 13, LEN = 104, bx = (i) => 13 + Math.floor(i / 2) * GAP + (i % 2 ? 6.5 : 0), side = (i) => i % 2 ? 1 : -1;
const dim = (c) => { const p = [c >> 16 & 255, c >> 8 & 255, c & 255], k = Math.min(1, 165 / Math.max(...p)); return (p[0] * k << 16) | (p[1] * k << 8) | p[2] * k; }; // pale walls, small room
const bays = (C, B, W, list, hw) => list.forEach((d, i) => {
      const x = d.x ?? bx(i), s = d.s ?? side(i), z0 = s * (hw + .4), z1 = s * (hw + 5.6), r = s < 0 ? 0 : PI; C.hall(x - 2.8, Math.min(z0, z1), x + 2.8, Math.max(z0, z1), 0, 3.3, { look: { ...d.w, w: dim(d.w.w), f: dim(d.w.f), c: dim(d.w.c) }, open: [[s < 0 ? 's' : 'n', x, 3.2, 2.8]] });
      for (let k = 0; k < 7; k++) { const a = rnd(i * 9 + k), b = rnd(i * 5 + k * 3); B.cyl(x + (a - .5) * 3.6, .008 + k * .002, s * (hw + .7 - b * 2.2), .5 + a * .9, .01, d.spill, { n: 9 }); }
      B.push(x, 0, z1 - s * .04, r); B.box(0, 0, .05, 2.3, 2.75, .16, K); B.box(0, 0, .13, 1.9, 2.5, .06, d.l, { emi: .55 }); for (const q of [-1, 1]) B.box(q * .48, .08, .18, .86, 2.32, .05, d.w.f, { pat: 'plank' }); for (const q of [-1, 1]) B.box(q * .1, 1.05, .23, .06, .34, .05, 0xd8c070); fit(B, d.km, 0, 2.95, .12, .045, 3.4, WH, { emi: .9 }); B.pop();
      C.sign([d.n, d.a], x, 3.17, s * (hw - .08), r, .1, d.l, { w: 3.6, emi: 2 }); W.light({ x, y: 2.5, z: s * 6.4, col: d.l, int: .95, range: 8 }); W.door({ x, y: 0, z: z1 - s * .8, r: 1.9, label: d.go, fn: () => RH.scene(async () => { fx('door'); await RH.say(['', d.say]); await RH.lids(0, 500); }).then(() => { if (d.area) RH.go(d.area, 'lw'); else RH.walkTo(d.set, 'in'); setTimeout(() => RH.lids(1, 500), 1500); }) }); W.spawn('lw_' + d.set, x, 0, s * 5.4, r); // back out of it, facing the corridor
    });
const stairs = (C, B, W, x, z, r, n, l, fn) => { const p = at(x, z, r), [a, b] = p(0, 1); B.push(x, 0, z, r); for (let i = 0; i < 8; i++) B.box(0, 0, -.2 - i * .34, 3.2, .26 * (i + 1), .34, 0x7a7e8a, { pat: 'slab', solid: 1 }); for (const s of [-1, 1]) { B.box(s * 1.75, 0, -1.6, .3, 4.6, 3.6, 0x8c8678, { pat: 'tile', solid: 1 }); B.rod([s * 1.5, 1, 0], [s * 1.5, 3, -2.8], .035, 0xd8c070); } B.box(0, 2, -3, 3.2, 2.6, .1, 0x8aa4e8, { emi: .8 }); B.box(0, 4.5, -1.5, 3.6, .2, 3.4, 0x9a9890); B.box(0, 2.95, .16, 3.4, .6, .1, 0x2f6a5a); fit(B, n, 0, 3.25, .22, .07, 3.2, WH, { emi: 1.5 }); B.pop(); W.door({ x: a, y: 0, z: b, r: 1.9, label: l, fn }); W.light({ x: a, y: 2.6, z: b, col: 0xa8c0ff, int: 1, range: 7 }); return p; };
RH.areas.longway = {
  name: 'Le Grand Détour', get sub() { return ['Tout est à quatre minutes, si tu ne te retournes pas', 'À pied. Personne ne vient à pied', 'C’est plus rapide que l’avion. Ne leur dis pas'][Math.floor(RH.S.t) % 3]; }, inside: 1, shut: 1,
  env: { rain: 0, sky: 0, wet: .3, ssr: .3, floor: null, kill: -20, near: 22, den: .02, inks: [0x0e0d14, 0x3f7a74, 0xf4ead2, 9, .2], hemi: [0xb8c0d0, 0x3a3238, .2], moon: [0xffe8c8, .08], dir: [4, 20, 9], music: 'metro', cam: { pitch: .26, dist: 8.5, h: 1.25 } },
  task: () => 'Choisis une porte. Elles sont toutes à quatre minutes.', goal: () => null,
  build(B, W, S) {
    const C = new RH.Dig(B, W, S); C.level(0); const open = L.map((d, i) => [side(i) < 0 ? 'n' : 's', bx(i), 3.2, 2.8]);
    C.hall(0, -2.7, LEN, 2.7, 0, 3.5, { look: { w: 0x8c8678, wp: 'tile', f: 0x767c88, fp: 'slab', c: 0x9a9890 }, open: [...open, ['w', 0, 3.4, 2.9], ['e', 0, 3.4, 2.9], ['n', 58.5, 3.4, 2.9], ['s', 91, 3, 2.8], ['n', 91, 3.2, 2.8]] });
    for (const s of [-1, 1]) for (let x = .2; x < LEN; x += 6.5) if (!L.some((d, i) => side(i) === s && Math.abs(bx(i) - x - 1.6) < 3.4) && !(s < 0 && Math.abs(x + 1.6 - 58.5) < 3.4) && !(Math.abs(x + 1.6 - 91) < 3.4)) B.box(x + 1.6, 1, s * 2.66, 3.2, .34, .06, TL);
    B.box(LEN / 2, .004, 0, LEN, .012, .16, Y, { emi: .25 }); for (let x = 6; x < LEN; x += 8) { C.cage(x, 3.46, 0, 0xffe6b8, { on: x % 16 === 6 ? 1 : 0, int: .8, range: 11 }); }
    // one bay for each of them, and what's got in under the door
    bays(C, B, W, L, 2.7); bays(C, B, W, [PICS], 2.7);
    // the three ends of it
    const end = (x, z, r, n, l, sp) => stairs(C, B, W, x, z, r, n, l, () => RH.go('city', sp));
    end(-.2, 0, Q, 'VIEILLE VILLE', 'MONTER VERS LA VIEILLE VILLE', 'lw_park'); end(LEN + .2, 0, -Q, 'TERMINAL 2', 'MONTER AU TERMINAL 2', 'lw_t2'); end(58.5, -2.9, 0, 'AÉROPORT', 'MONTER À L’AÉROPORT', 'lw_air');
    // and down. It says it's for staff
    { const x = 91, z = 2.9; B.push(x, 0, z, PI); for (let i = 0; i < 8; i++) B.box(0, .012 + i * .001, -.1 - i * .4, 3, .02, .42, [0x7a7e8a, 0x666a76, 0x525660, 0x3e424c, 0x2e313a, 0x22242c, 0x16171d, 0x0c0d12][i]); B.solid(-1.6, -.4, -3.5, 1.6, .02, .3); B.solid(-1.6, 0, -3.6, 1.6, 3, -3.36); B.box(0, .02, -3.4, 3, 2.9, .06, 0x07080b, { pat: 'ink' }); for (const s of [-1, 1]) { B.box(s * 1.7, 0, -1.7, .3, 3, 3.6, 0x8a8c86, { pat: 'brick', solid: 1 }); B.rod([s * 1.4, 1.05, .1], [s * 1.4, .5, -3.2], .035, 0xd8c070, { n: 5 }); } B.box(0, 3, -1.7, 3.6, .2, 3.8, 0x5e605c); B.solid(-1.6, 0, -3.6, 1.6, 3, -3.1); B.pop(); C.sign(['RÉSERVÉ AU PERSONNEL. ET À TOI', 'ATTENTION À QUI EST DESSOUS'], x, 3.17, 2.62, PI, .1, 0xffc880, { w: 3.6, emi: 1.8 }); W.door({ x, y: 0, z: 3.5, r: 1.9, label: 'DESCENDRE', fn: () => { F().longdown = 1; RH.go('longdown', 'in'); } }); W.light({ x, y: 2.5, z: 2.4, col: 0xffc880, int: 1.6, range: 7 }); W.spawn('down', x, 0, .8, PI); }
    W.spawn('park', 2.6, 0, 0, Q); W.spawn('t2', LEN - 2.6, 0, 0, -Q); W.spawn('air', 58.5, 0, -.6, 0); W.spawn('in', 2.6, 0, 0, Q);
    for (const [x, s, l] of [[7.4, 1, ['MARCHER EST GRATUIT', 'ON COMPTE LES PAS']], [29.2, -1, ['VOUS ÊTES ICI', 'POURQUOI']], [48.8, 1, ['PARTOUT 4 MIN', 'NULLE PART 5 MIN']], [74.8, -1, ['INTERDIT DE COURIR', 'ÇA ENTEND COURIR']], [97.4, 1, ['SERREZ À GAUCHE', 'CONTINUE']]]) { B.push(x, 1.55, s * 2.64, s < 0 ? 0 : PI); B.box(0, 0, 0, 3.6, .8, .06, 0x24504c); B.pop(); C.sign(l, x, 2, s * 2.56, s < 0 ? 0 : PI, .09, WH, { w: 3.3, emi: .9 }); }
    C.bench(24, 2.2, PI); C.bench(68, -2.2, 0); C.bench(90, 2.2, PI);
    const folk = (w, n, x, z, f, l) => C.folk(w, n, x, z, f, l, { mask: 0 });
    folk('tourist', 'RANDONNEUR', 26.6, -1.7, .4, ['Je les fais toutes. Dans l’ordre.|YOU: Ça vous a pris longtemps ?|On est quel jour ?|YOU: Il est deux heures sept.|Alors aucun temps, finalement.', 'Il faut de bonnes chaussettes. Le problème, ce n’est pas la marche. C’est l’arrivée.']);
    folk('shopper', 'DAME À UNE CHAUSSURE', 66.2, 1.7, PI, ['J’étais juste sortie prendre du lait.|YOU: Et vous êtes allée où ?|*Elle montre le lait. Il y a un chameau dessus.', 'Ça ressort près des poubelles. Quoi qu’on vous dise, ça ressort toujours près des poubelles.']);
    folk('crew', 'HÔTESSE EN REPOS', 92.6, -1.6, .3, ['Vous ne m’avez pas vue.|YOU: Vous ne volez pas gratuitement ?|J’ai VU comment ils font, mon chou. Moi, je marche.']);
  }
};
// ---- the floor below
RH.areas.longdown = {
  name: 'Le Grand Détour d’en dessous', get sub() { return ['Tout a un sous-sol', 'Il n’y avait plus de peinture', 'Quatre minutes. On dirait cinq'][Math.floor(RH.S.t) % 3]; }, inside: 1, shut: 1,
  env: { ...RH.areas.longway.env, wet: .6, ssr: .5, den: .026, inks: [0x0c0b10, 0x6a5a3a, 0xe8dcc0, 9, .19], hemi: [0xb0a890, 0x2c2832, .15], music: 'under' },
  task: () => 'Choisis une porte. Il faut bien que quelqu’un le fasse.', goal: () => null,
  build(B, W, S) {
    const C = new RH.Dig(B, W, S); C.level(0); const N = 124; C.hall(0, -2.5, N, 2.5, 0, 3.4, { look: { w: 0x8a8c86, wp: 'brick', f: 0x5a5e66, fp: 'conc', c: 0x5e605c, wet: .6 }, open: [...L2.map((d, i) => [side(i) < 0 ? 'n' : 's', bx(i), 3.2, 2.8]), ['w', 0, 3.4, 2.9]] });
    for (const s of [-1, 1]) { B.rod([.2, 3, s * 2.1], [N - .2, 3, s * 2.1], .13, 0x6a4a34, { n: 6 }); B.rod([.2, 2.7, s * 2.3], [N - .2, 2.7, s * 2.3], .07, 0x8a6a4a, { n: 5 }); } for (let x = 6; x < N; x += 8) C.cage(x, 3.36, 0, 0xffc880, { on: x % 16 === 6 ? 1 : 0, int: 1, range: 11, flick: x === 54 ? .4 : 0 });
    bays(C, B, W, L2, 2.5); B.box(N - .1, 0, 0, .3, 3.3, 5, 0x6a5a4a, { pat: 'brick' }); B.push(N - .28, 2, 0, -Q); B.box(0, -.6, 0, 3.4, 1.4, .06, 0x3a2a20, { pat: 'plank' }); B.pop(); C.sign(['RIEN EN DESSOUS', 'ENCORE RIEN'], N - .34, 2.1, 0, -Q, .1, WH, { w: 3, emi: .9 }); B.box(N - .2, 0, 0, .22, 1.1, 1.1, 0xe8cc58, { pat: 'tile', emi: .12 }); C.sign('C’EST MOU', N - .34, 1.24, 0, -Q, .07, 0xffe070, { w: 1.2, emi: 1.2 }); W.light({ x: N - 1.2, y: .8, z: 0, col: 0xffe070, int: .7, range: 5 }); W.spawn('end', N - 2.6, 0, 0, -Q);
    W.door({ x: N - .9, y: 0, z: 0, r: 1.6, label: 'T’APPUYER AU MUR', fn: () => RH.scene(async () => { RH.audio.fx('whoosh'); await RH.say(['', 'C’est tiède, et ça cède. Ça sent la moquette.']); }).then(() => { RH.S.back = { a: 'longdown', k: 'end' }; return RH.go('yellow', 'in'); }) });
    stairs(C, B, W, -.2, 0, Q, 'EN HAUT', 'REMONTER', () => RH.go('longway', 'down')); W.spawn('in', 2.6, 0, 0, Q); C.bench(24, 1.9, PI); C.bench(75.4, -1.9, 0);
    C.folk('tourist', 'HOMME À LA LAMPE', 46, 1.4, PI + .3, ['Il y a un étage en dessous de celui-ci.|YOU: Il y a quoi, à cet étage ?|Celui-ci.', 'On vous dira que c’est les tuyaux. Ce n’est pas les tuyaux. Les tuyaux en ont peur.'], { mask: 0 });
  }
};
// ways in to it: in the park, by the drop-off at the airport, and round the end of Terminal 2
const PARK = [-73, -1.4, PI], AIR = [-60, 119.4, PI], T2 = [-141, 296, PI];
const longway = (C, [x, z, r], sp) => house(C, x, z, r, 'À PIED', ['LE GRAND DÉTOUR', 'VERS PARTOUT'], 'DESCENDRE', () => { F().longway = 1; RH.go('longway', sp); });
D.push(function onfoot(C) {
  const { W } = C, put = (id, [x, z, r]) => { const [a, b] = at(x, z, r)(0, 2); W.spawn(id, a, Math.max(0, C.fl(a, b)), b, r); }; put('lw_park', PARK); put('lw_air', AIR); put('lw_t2', T2); put('sub', SUB); for (const [z, h] of [[-243.64, 2.07], [-244.06, 1.73]]) C.B.box(92, 17, z, 2, h, .46, 0x7a5638, { pat: 'plank', solid: 1 }); /* the stile's bottom steps, on the way back */ longway(C, PARK, 'park'); subway(C, 'city'); causeway(C);
});
RH.piece('air', (C) => longway(C, AIR, 'air')); RH.piece('sky', (C) => longway(C, T2, 't2'));

// a door home, stood on its own, near where you come in. It's the same door everywhere
const clear1 = (W, s) => { let p = null;
  // off to one side first: straight behind you is where the camera stands
  for (const sd of [1, 0]) for (let r = sd ? 4.5 : 3; r < (sd ? 11 : 9) && !p; r += .75) for (let i = 0; i < (sd ? 8 : 16) && !p; i++) { const a = sd ? s.face + (i % 2 ? 1 : -1) * (PI * .42 + (i >> 1) * PI / 12) : s.face + PI + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * PI / 8, x = s.x + Math.sin(a) * r, z = s.z + Math.cos(a) * r, y = W.ground(x, s.y + .3, z); if (Math.abs(y - s.y) > .6) continue; let ok = 1; for (const [u, v] of [[0, 0], [1.1, 0], [-1.1, 0], [0, 1.1], [0, -1.1]]) if (W.into(x + u, y, z + v, .3) > .02 || Math.abs(W.ground(x + u, y + .3, z + v) - y) > .3) ok = 0; if (ok && !W.sees({ x: s.x, y: s.y + 1.2, z: s.z }, { x, y: y + 1.2, z })) ok = 0; if (ok && !W.doors.some(d => hyp(d.x - x, d.z - z) < 2.4) && !W.npcs.some(n => hyp(n.x - x, n.z - z) < 1.6)) p = [x, y, z]; }
  return p;
};
const back = (W, set) => {
  const s = W.spawns.in; if (!s || W.lwback) return; W.lwback = 1; let p = clear1(W, s);
  if (!p) p = [s.x, s.y, s.z]; const [x, y, z] = p, r = Math.atan2(s.x - x, s.z - z) || 0;
  const m = W.part(B => { for (const q of [-1, 1]) B.box(q * .92, 0, 0, .16, 2.7, .2, TL); B.box(0, 2.6, 0, 2, .5, .22, TL); for (const f of [0, PI]) { B.push(0, 0, 0, f); fit(B, 'NEW AVALON', 0, 2.93, .13, .055, 1.8, WH, { emi: 1.6 }); fit(B, 'À PIED, 4 MIN', 0, 2.72, .13, .03, 1.6, WH, { emi: 1.1 }); B.pop(); } B.box(0, 0, 0, 1.68, 2.6, .06, 0x9ab4f0, { emi: .7 }); for (let i = 0; i < 5; i++) B.box(0, i * .3, .05, 1.6 - i * .2, .24, .03, [0x5a6278, 0x4a5268, 0x3c4458, 0x30384a, 0x262c3c][i]); }); m.position.set(x, y, z); m.rotation.y = r;
  W.light({ x: x + Math.sin(r) * 1.4, y: y + 2, z: z + Math.cos(r) * 1.4, col: 0xa8c0ff, int: 1.5, range: 7 }); W.door({ x: x + Math.sin(r) * .5, y, z: z + Math.cos(r) * .5, r: 1.8, label: 'RENTRER À PIED', fn: () => { (RH.S.wk ||= {})[set] = 1; RH.go(L.some(d => d.set === set) ? 'longway' : 'longdown', 'lw_' + set); } });
};
// and if you flew here, a gate next to it. It's the same aeroplane. It's been waiting
const gate = (W) => {
  const s = W.spawns.in; if (!s || W.fbk || W.doors.some(d => d.flyb)) return; W.fbk = 1; const p = clear1(W, s); if (!p) { const d = W.doors.find(d => d.label === 'RENTRER À PIED'); if (d) { const f = d.fn; d.fn = async () => { const k = await RH.ui.ask('', 'À pied, c’est quatre minutes. Il y a aussi un avion.', ['Prendre l’avion', 'Marcher']); return k ? f() : RH.flyHome(); }; d.flyb = 1; d.label = 'RENTRER'; } return; }
  const [x, y, z] = p, r = Math.atan2(s.x - x, s.z - z) || 0, OR = 0xe88a4a, CR = 0xf5ecd9, DK = 0x07080e;
  const m = W.part(B => { for (const q of [-1, 1]) B.box(q * 1.02, 0, 0, .18, 2.75, .34, OR); B.box(0, 2.66, 0, 2.5, .74, .36, DK); B.box(0, 3.4, 0, 2.56, .07, .42, OR); for (const f of [0, PI]) { B.push(0, 0, 0, f); fit(B, 'VOL 207', 0, 3.05, .19, .036, 2, 0xffb840, { emi: 1.1, th: .012 }); fit(B, 'RETOUR. EMBARQUEMENT', 0, 2.77, .19, .022, 2.1, CR, { emi: .9, th: .012 }); B.pop(); }
    B.box(0, 0, -.06, 1.86, 2.66, .06, CR, { emi: .35 }); B.box(0, .02, 0, 1.3, 2.2, .05, 0xdfe6f2, { emi: .3 }); B.box(0, 1.42, .04, .5, .5, .03, 0x8fb4f0, { emi: 1 }); B.box(-.5, 1.02, .05, .1, .3, .06, DK); B.box(0, .02, .7, 1.7, .04, 1.3, 0x3a5a8a, { pat: 'carpet' });
    for (const q of [-1, 1]) { B.cyl(q * 1.12, 0, 1.3, .07, .95, 0xc8b070, { n: 8 }); B.blob(q * 1.12, 1.0, 1.3, .18, .18, .18, 0xc8b070, { e: 1 }); B.rod([q * 1.12, .86, 1.3], [q * 1.06, .7, .7], .04, 0xa83a4a); B.rod([q * 1.06, .7, .7], [q * 1.02, .86, .16], .04, 0xa83a4a); } });
  m.position.set(x, y, z); m.rotation.y = r; W.light({ x: x + Math.sin(r) * 1.5, y: y + 2.2, z: z + Math.cos(r) * 1.5, col: 0xffd8a0, int: 1, range: 6 }); W.door({ x: x + Math.sin(r) * .7, y, z: z + Math.cos(r) * .7, r: 1.8, flyb: 1, label: 'VOL RETOUR', fn: () => RH.flyHome() });
};
{ const st = RH.Area.prototype.step; RH.Area.prototype.step = function (dt) { if (!this.lwin) { this.lwin = 1; if (this.view && RH.me && (/^(longway|longdown|subway)$/.test(this.id) || /^(lw_|sub$)/.test(RH.S.spawn || ''))) this.view.yaw = RH.me.face + PI; /* look where you're going, not at the wall */ const t = this.def && this.def.set; if (t && [...L, ...L2].some(d => d.set === t)) try { back(this, t); } catch (e) { console.warn('walk', t, e); } if (RH.flown(this)) try { gate(this); } catch (e) { console.warn('gate', t, e); } } return st.call(this, dt); }; } // (main.js writes RH.go after us, so not there)

// ================= to the other years. It's a subway. You go down in one of them and come up in another
const SUB = [-55.6, 50, Q], YR = [['a1707', '1707', 'GARE AUX VACHES'], ['a1887', '1887', 'GARE AUX CHEVAUX'], ['a1999', '1999', 'LE PETIT OISEAU'], ['a2207', '2207', 'ON VOUS REGARDE']], HERE = { city: 'CE SOIR', a1707: '1707', a1887: '1887', a1999: '1999', a2207: '2207' };
const subway = (C, id) => { let s; house(C, ...SUB, 'PASSAGE', id === 'city' ? ['L’AUTRE RIVE', 'DE QUOI'] : ['L’AUTRE RIVE', 'VOUS ÊTES DEDANS'], 'DESCENDRE', () => { F().subway = 1; RH.go('subway', id === 'city' ? 'now' : id); }, { c: 0x3a4a9a, sc: 0xc8d0ff }); void s; };
for (const [id] of YR) RH.times.always(id, (C) => { const { W } = C, [x, z, r] = SUB, [a, b] = at(x, z, r)(0, 2), C2 = { B: C.B, W, fl: C.h ? C.h.bind(C) : C.fl && C.fl.bind(C), sign: C.sign && C.sign.bind(C) }; W.spawn('sub', a, W.ground ? Math.max(0, (C2.fl && C2.fl(a, b)) || 0) : 0, b, r); subway(C2, id); });
const TUN = { // what each of the four's made of by the time you get to the far end of it
  a1707: { look: { w: 0x6a5a48, wp: 'leaf', f: 0x5a4a38, fp: 'leaf', c: 0x4a3c2e, rib: 4 }, l: 0xffa050, c: 0x5a4a38 }, a1887: { look: { w: 0x8a4e3e, wp: 'brick', f: 0x5a5458, fp: 'slab', c: 0x4a3632 }, l: 0xffd070, c: 0x5a2f2a },
  a1999: { look: { w: 0xe8924a, wp: 'tile', f: 0xa87a5a, fp: 'tile', c: 0xd8c8a8 }, l: 0xfff0c0, c: 0x3a6ab0 }, a2207: { look: { w: 0xe8ecf6, wp: 'conc', f: 0xc8cce0, fp: 'conc', c: 0xe8ecf6 }, l: 0xb8a0ff, c: 0x6a4ac0 }
};
RH.areas.subway = {
  name: 'Le Passage souterrain', get sub() { return ['Pour traverser la route. Ça ne dit pas laquelle', 'Empruntez le souterrain. Il est plus vieux que la route'][Math.floor(RH.S.t) % 2]; }, inside: 1, shut: 1,
  env: { rain: 0, sky: 0, wet: .6, ssr: .5, floor: null, kill: -20, near: 20, den: .024, inks: [0x0c0c14, 0x4a5ab0, 0xf0eadc, 9, .2], hemi: [0xb0b8d8, 0x34303c, .18], moon: [0xffe8c8, .08], dir: [4, 20, 9], music: 'hollow', cam: { pitch: .26, dist: 8.5, h: 1.25 } },
  task: () => 'Quatre sorties. C’est chaque fois la même route.', goal: () => null,
  build(B, W, S) {
    const C = new RH.Dig(B, W, S); C.level(0); const X = [-15, -5, 5, 15]; C.hall(-21, -3.4, 21, 3.4, 0, 3.4, { look: { w: 0x8a92a4, wp: 'tile', f: 0x6a6e7a, fp: 'slab', c: 0x8a8c94, wet: .6 }, open: [...X.map(x => ['n', x, 3.4, 2.8]), ['s', 0, 3.4, 2.9]] }); for (const s of [-1, 1]) B.box(s * 11.4, 1.1, 3.36, 18.6, .4, .05, 0x3a4a9a);
    for (const x of [-18, -10, 0, 10, 18]) C.cage(x, 3.36, 0, 0xe8f0ff, { on: Math.abs(x) === 10 ? 1 : 0, int: .95, range: 13, flick: x === 10 ? .3 : 0 });
    const top = (x, z, r, n, l, go, c) => { const [a, b] = at(x, z, r)(0, 1); B.push(x, 0, z, r); for (let i = 0; i < 8; i++) B.box(0, 0, -.2 - i * .34, 3.2, .26 * (i + 1), .34, 0x7a7e8a, { pat: 'slab', solid: 1 }); for (const s of [-1, 1]) B.box(s * 1.8, 0, -1.6, .4, 4.6, 3.6, c.look.w, { pat: c.look.wp, solid: 1 }); B.box(0, 2, -3, 3.2, 2.6, .1, c.l, { emi: .8 }); B.box(0, 4.5, -1.5, 4, .2, 3.4, c.look.c); B.box(0, 2.95, .16, 3.4, .62, .1, c.c); fit(B, n, 0, 3.26, .22, .08, 3.1, WH, { emi: 1.7 }); B.pop(); W.door({ x: a, y: 0, z: b, r: 1.9, label: l, fn: go }); W.light({ x: a, y: 2.6, z: b, col: c.l, int: 1.2, range: 8.5 }); };
    top(0, 4, PI, 'CE SOIR', 'MONTER À CE SOIR', () => RH.go('city', 'sub'), { look: { w: 0x8a92a4, wp: 'tile', c: 0x8a8c94 }, l: 0x8aa4e8, c: 0x3a4a9a }); W.spawn('now', 0, 0, 1.2, PI); W.spawn('in', 0, 0, 1.2, PI);
    YR.forEach(([id, n, a], i) => {
      const x = X[i], t = TUN[id], z1 = -21; C.hall(x - 1.7, -9, x + 1.7, -3.8, 0, 3.1, { look: { w: 0x8a92a4, wp: 'tile', f: 0x6a6e7a, fp: 'slab', c: 0x8a8c94 }, no: 'ns' }); C.hall(x - 1.7, z1, x + 1.7, -9, 0, 3.1, { look: t.look, no: 'ns', rib: t.look.rib }); for (let k = 0; k < 6; k++) B.cyl(x + (rnd(i * 7 + k) - .5) * 2, .008 + k * .001, -8.6 + rnd(k + i) * 3, .4 + rnd(k * 3 + i) * .5, .01, t.look.f, { n: 8 });
      top(x, z1 - .1, 0, n, 'MONTER EN ' + n, () => RH.scene(async () => { fx('steps'); if (!(F().subs ||= {})[id]) { F().subs[id] = 1; await tell({ a1707: '*Tu débouches dans un champ. Il y a une vache. On lui a parlé de toi.', a1887: '*Ce sont les mêmes marches. Il y a de la paille dessus, et quelqu’un siffle un air que vous n’avez pas encore eu.', a1999: '*Il fait jour. Vraiment jour. Quelqu’un a perdu un yo-yo.', a2207: '*Ça dit BONSOIR avant que tu sois tout en haut. Ça dit que ça t’attendait avec impatience.' }[id]); RH.ui.say(null); } }).then(() => RH.times.go(id, 'sub')), t); W.spawn(id, x, 0, z1 + 2.8, 0);
      B.box(x, 2.8, -3.32, 3.2, .5, .1, t.c); C.sign([n, a], x, 3.07, -3.24, 0, .1, WH, { w: 3, emi: 1.7 }); W.light({ x, y: 2.4, z: -9.6, col: t.l, int: 1.4, range: 7 });
    });
    C.sign(['EMPRUNTEZ LE SOUTERRAIN', 'CESSEZ D’EMPRUNTER LE SOUTERRAIN'], -11, 2.2, 3.28, PI, .1, WH, { w: 8, emi: .9 }); C.sign(['NI VÉLO, NI CRACHAT, NI RENCONTRE AVEC SOI-MÊME', 'VOUS ÉTIEZ LÀ À L’INSTANT'], 11, 2.2, 3.28, PI, .07, WH, { w: 9, emi: .9 }); C.bench(-19.4, 0, Q);
    C.folk('op/2', 'MUSICIEN DES RUES', 18.6, -1.4, -Q + .3, ['*Il joue quelque chose. Il y a quatre temps, et tu en as déjà entendu trois.|YOU: Vous jouez à la demande ?|Je l’ai fait. Ce n’est pas encore écrit.', 'Je vois passer de tout, ici. Un cheval, une fois. Très poli. N’a pas voulu dire de quelle année.'], { mask: 0 });
  }
};

// ================= and to Horn Island. The tide's out. It's been out since seven minutes past two
const CA = [250, -45], CB = [263.4, -122.5];
const causeway = (C) => {
  const { B, W } = C, dx = CB[0] - CA[0], dz = CB[1] - CA[1], l = hyp(dx, dz), r = Math.atan2(dx, dz), n = 26, y = (u) => .12 + .95 * (2 * Math.abs(u - .5)) ** 4; for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = CA[0] + dx * u, z = CA[1] + dz * u, h = y(u), k = rnd(i * 3.7); B.push(x, h - 1.6, z, r); B.box(0, 0, 0, 4.4 + k * .3, 1.6, l / n + .06, 0x4a4c50, { pat: 'slab', solid: 1, top: i % 3 ? 0x7c7a74 : 0x6e7068, topPat: 'slab', topWet: 1 }); for (const s of [-1, 1]) B.blob(s * 2.4, 1.1, (k - .5) * 2, 1.1, .8, 1.8, i % 2 ? 0x2f4a38 : 0x3a5a40, { e: .8, u: 7, v: 4 }); B.pop(); }
  const p = (u, s) => [CA[0] + dx * u + dz / l * s, CA[1] + dz * u - dx / l * s]; for (let i = 0; i < 9; i++) { const u = .06 + i * .11, s = i % 2 ? 2 : -2, [x, z] = p(u, s), h = y(u); B.cyl(x, h - 1, z, .11, 3.1, 0x5a4a3a, { n: 6, solid: 1 }); B.box(x, h + 1.5, z, .3, .12, .3, WH); if (i % 3 === 1) { B.blob(x, h + 2.2, z, .26, .34, .26, 0xffa050, { e: 1, emi: 2.6, u: 7, v: 5 }); W.light({ x, y: h + 2.1, z, col: 0xffa050, int: 1.9, range: 11 }); } }
  // half way across, a hut on legs for anybody who's got it wrong
  { const [x, z] = p(.5, 5.2), h = .1; for (const a of [-1, 1]) for (const b of [-1, 1]) B.cyl(x + a * 1.1, -4, z + b * 1.1, .12, 7, 0x5a4a3a, { n: 5 }); B.box(x, 2.8, z, 3, .2, 3, 0x7a5638, { pat: 'plank' }); B.box(x, 3, z, 2.6, 2.1, 2.6, WH, { pat: 'plank' }); B.box(x, 5.1, z, 3.1, .3, 3.1, 0xc0503a, { taper: .5 }); B.box(x - 1.34, 3.5, z, .06, .8, 1, 0xffd890, { emi: 1.2 }); void h; }
  const post = (u, s, f, a) => { const [x, z] = p(u, s), h = y(u); B.push(x, h, z, f); for (const q of [-1, 1]) B.box(q * 1.3, -.8, 0, .12, 2.9, .12, IR); B.box(0, 1.1, 0, 3, 1, .1, 0x3a3230, { pat: 'plank' }); B.solid(-1.4, 0, -.1, 1.4, 2.1, .1); B.pop(); const [c, d] = at(x, z, f)(0, .1); C.sign(a, c, h + 1.62, d, f, .085, WH, { w: 2.7, emi: .9 }); };
  post(.015, -3.4, r + PI, ['HORN ISLAND. PRIVÉ', 'VOUS ÊTES EN RETARD']); post(.985, 3.4, r, ['L’ÎLE AUX MOUETTES. NON', 'ILS ONT COMMENCÉ SANS VOUS']); const [mx, mz] = p(.5, 0); W.trigger(mx - 5, mz - 3, mx + 5, mz + 3, () => { if (F().cwalk) return; F().cwalk = 1; RH.ui.toast('Personne ne t’a invité. Mais la mer est basse.', 3.6); });
};
RH.WALK = { PARK, AIR, T2, SUB, CA, CB, YR };
})();
