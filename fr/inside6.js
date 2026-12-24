// All the other doors. Every building in New Avalon opens, and it's the same inside every time, which is more than the town manages.
// This half is the shape of them: the door in the street, the floors, the stairs, the roof. What's in the rooms is in inside7.js.
(() => {
const RI = RH.IN, { tell, toast, fx } = RI, { K, IR, WH, Y, R, WD, PI } = RI.c, { rnd, clamp } = RH, { D, PV, at } = RH.CITY, ask = (...a) => RH.ui.ask(...a);
// [kind, name, the sign by the stairs, door x, z, which way it faces, how far the wall is, roof x, z]. Measured off the street, so nothing's looked for while you play
const L = RI.blds = [
  ['flat', 'Elm Court, l’autre porte', 'ELM COURT|L’AUTRE', -29.15, 51.5, 0, -30, 42.5], ['flat', 'Résidence de la Tannerie', 'LA TANNERIE|TOUT CONFORT', -15.4, 50.5, 0, -11.5, 42], ['hotel', 'Pension Harker', 'HARKER|NI VISITES, NI DÉPARTS', -25.15, 68.5, 0, -31, 61.5], ['clinic', 'Dentiste d’Elm Street', 'DENTISTE|ÇA NE NOUS FERA PAS MAL', -18.65, 68.5, 0, -13, 60],
  ['works', 'Pym et Fille, Réparations', 'PYM & FILLE|ON VA VOUS RÉPARER', 11.1, 50.5, 0, 12, 42], ['hotel', 'Les Garnis d’Avalon', 'GARNIS|CHAMBRE LIBRE : LA VÔTRE', 24.6, 50.5, 0, 24.5, 42], ['shop', 'La Droguerie', 'DROGUERIE|FERMÉ POUR TOUJOURS', 35.25, 50.5, 0, 37.4, 42.5], ['school', 'Maternelle d’Elm Street', 'MATERNELLE ELM STREET|ASSIS', 20.5, 62.9, PI / 2, 13, 60],
  ['flat', 'Résidence Wexford', 'RÉSIDENCE WEXFORD|SILENCE SVP', 38.1, 68.5, 0, 32, 60], ['works', 'La Vieille Embouteilleuse', 'EMBOUTEILLAGE|ON EMBOUTEILLE ENCORE', 84, 48.4, PI / 2, 69, 44.5], ['office', 'Tour Plaza', 'TOUR PLAZA|ATTENTION À VOS TÊTES', 65.6, -8, 0, 60, -21], ['clinic', 'La Clinique de relaxation', 'CLINIQUE DE RELAXATION|ALLONGEZ-VOUS', 81.6, -6.6, 0, 79, -20.1],
  ['flat', 'Les Hauts d’Avalon', 'LES HAUTS D’AVALON|ON VOIT CHEZ VOUS D’ICI', 82.6, 23.5, 0, 78.5, 12], ['office', 'Le Bureau des archives', 'ARCHIVES|ON A LES VÔTRES', -15.9, -48.5, 0, -21.5, -61.5], ['office', 'Mairie, Fournisseurs', 'FOURNISSEURS|LE MAIRE EST LÀ. TOUJOURS', 7, -56.9, -PI / 2, 23, -61], ['shop', 'Avalon Plaza, Personnel', 'PERSONNEL SEULEMENT|VOUS EN ÊTES', 81.1, -48, 0, 69, -64],
  ['office', 'Ministère des Ministères', 'MINISTÈRE DES MINISTÈRES|DONT LE VÔTRE', -86.9, -128.2, 0, -87, -136.8], ['works', 'Plaques Acme', 'PLAQUES ACME|LA VÔTRE EST PRÊTE', -86.9, -152.2, 0, -87, -160.8], ['works', 'Récupération de ballons', 'RÉCUP. DE BALLONS|QUEL BALLON', -86.9, -176.2, 0, -87, -184.8], ['works', 'Ascenseurs Otto', 'ASCENSEURS OTTO|OTTO TOMBE', -84.15, -200.2, 0, -87, -208.8],
  ['flat', 'Logements de la Compagnie, bloc A', 'BLOC A|VIVEZ OÙ VOUS TRAVAILLEZ', -86.9, -224.2, 0, -87, -232.8], ['office', 'Musique d’Attente SA', 'MUSIQUE D’ATTENTE|VOUS ÊTES LE NUMÉRO 207', -59.9, -128.2, 0, -60, -136.8], ['office', 'La Longue Banque, à l’étage', 'À L’ÉTAGE|NOUS PRÊTONS DU SILENCE', -59.9, -152.2, 0, -60, -160.8], ['works', 'Skyhook Dynamics', 'SKYHOOK DYNAMICS|ÇA S’EST ÉCRASÉ', -59.9, -200.2, 0, -60, -208.8],
  ['flat', 'Logements de la Compagnie, bloc B', 'BLOC B|TRAVAILLEZ OÙ VOUS VIVEZ', -62.4, -224.2, 0, -60, -232.8], ['office', 'Sourire et Nier', 'SOURIRE & NIER|RIEN N’EST ARRIVÉ', -31.4, -128.2, 0, -32, -136.8], ['office', 'Agrafe et Agrafe', 'AGRAFE & AGRAFE|AGRAFE', -31.9, -152.2, 0, -32, -160.8], ['clinic', 'Pharma Lull, Essais', 'ESSAIS|VOUS ÊTES VOLONTAIRE', -29.15, -176.2, 0, -32, -184.8],
  ['school', 'Systèmes Crèche', 'SYSTÈMES CRÈCHE|IL EST RÉVEILLÉ', -31.9, -200.2, 0, -32, -208.8], ['hotel', 'Le Repos de la Compagnie', 'REPOS DE LA COMPAGNIE|HUIT MINUTES', -31.9, -224.2, 0, -32, -232.8], ['office', 'Miroir Conseil', 'MIROIR CONSEIL|LIESNOC RIORIM', -1.9, -128.2, 0, -4, -136.8], ['office', 'Jeudis à Terme', 'JEUDIS À TERME|IL N’Y A PAS DE VENDREDI', -3.4, -152.2, 0, -4, -160.8],
  ['works', 'La Salle des brevets', 'SALLE DES BREVETS|ON Y AVAIT PENSÉ', -3.4, -176.2, 0, -4, -184.8], ['clinic', 'Gris et Associés', 'GRIS & ASSOCIÉS|SURTOUT GRIS', -3.9, -200.2, 0, -4, -208.8], ['hotel', 'Le Bellwether, entrée de service', 'ENTRÉE DE SERVICE|SERVEZ-VOUS', 18.6, -128.2, 0, 21.5, -136.8], ['flat', 'Logements de la Compagnie, bloc C', 'BLOC C|NE PARLEZ PAS DU D', 21.6, -152.2, 0, 21.5, -160.8],
  ['shop', 'Le Magasin de la Compagnie', 'MAGASIN MAISON|VOUS NOUS DEVEZ', 22.85, -176.2, 0, 21.5, -184.8], ['flat', 'Bloc D', 'BLOC D|ON AVAIT DIT NON', 21.6, -224.2, 0, 21.5, -232.8]
];
// how high they are, so the stairs know when to stop
const near0 = [17, 10, 12, 14, 9, 13, 8, 11, 15, 10, 44, 15, 56, 13, 10, 10, 34, 26, 44, 18, 40, 22, 48, 34, 30, 40, 18, 30, 52, 56, 18, 36, 22, 26, 28, 44, 32, 30];
const near = (x, z) => RH.W.blds && RH.W.blds.reduce((a, b) => { const d = Math.max(Math.abs(b.x - x) - b.w / 2, Math.abs(b.z - z) - b.d / 2); return d < a[0] ? [d, b] : a; }, [9e9])[1];

// how each kind looks. wc: walls, f: floors [colour, pattern], ink, lamp
const KIND = {
  flat: { p: 'core', w: [0x7a4a4a, 0x4a6a6a, 0x8a7a3a, 0x5a4a7a, 0x4a7050, 0x8a5a3a], wp: 'paper', h: [0x5a625c, 'conc'], f: [[0x6a5444, 'wood'], [0x5a3a40, 'carpet'], [0x7a7468, 'check']], ink: [[0x3a6a5a, 0xf0ffe8], [0x7a4a3a, 0xfff0d8], [0x4a4a8a, 0xf0ecff]], lc: 0xffc070, s: ['Tout le monde est là. Personne ne répond', 'Attention à la troisième marche', 'On entend quelqu’un ne pas bouger'], t: ['Frappe d’abord. Puis arrête de frapper.', 'Les portes sont fermées pour eux, pas pour toi.'] },
  hotel: { p: 'well', w: [0x6a2a34, 0x7a5a2a, 0x3a4a5a, 0x5a3a5a], wp: 'paper', h: [0x5a3a2a, 'carpet'], f: [[0x6a2a34, 'carpet'], [0x5a4a30, 'carpet'], [0x5a4030, 'wood']], ink: [[0x8a3a2a, 0xfff0c8], [0x6a4a7a, 0xffecd8]], lc: 0xffc860, s: ['Votre lit est chaud. Vous n’y avez pas dormi', 'Le petit déjeuner était'], t: ['Il y a une clé à ton nom. Non.', 'Il y a quelqu’un en haut. Il se pose la même question.'] },
  office: { p: 'well', w: [0x4a5a72, 0x5a6270, 0x44505a, 0x5a5a48], wp: 'conc', h: [0x4a5468, 'carpet'], f: [[0x3a4a5a, 'carpet'], [0x6a7078, 'tile'], [0x4a4a5a, 'carpet']], ink: [[0x2a4a8a, 0xe8f4ff], [0x3a5a6a, 0xf0fff8], [0x4a4a5a, 0xfff8e0]], lc: 0xc8e4ff, s: ['Tout le monde est rentré. Tous ne sont pas partis', 'Votre bureau est où vous l’avez laissé', 'C’est jeudi depuis lundi'], t: ['Prends l’air occupé. Quelque chose vérifie.', 'Prends l’ascenseur. Compte les étages.'] },
  works: { p: 'hall', w: [0x6a5a44, 0x4a5a54, 0x6a4a3a, 0x54586a], wp: 'brick', h: [0x5a5850, 'conc'], f: [[0x5a4a3a, 'plank'], [0x54585a, 'metal'], [0x5a5850, 'conc']], ink: [[0x7a5a2a, 0xfff0c8], [0x3a5a5a, 0xf0ffe8]], lc: 0xffb850, s: ['Encore tiède', 'Personne n’a pointé en sortant', 'On y fabrique quelque chose. Pas ici'], t: ['Les machines sont éteintes. On les entend.', 'Quelqu’un a empilé des choses contre une porte.'] },
  shop: { p: 'hall', w: [0x5a4a6a, 0x6a5a3a, 0x3a5a5a], wp: 'plank', h: [0x6a5a50, 'wood'], f: [[0x5a4a3a, 'wood'], [0x6a6a60, 'check']], ink: [[0x5a3a7a, 0xffe8f8], [0x7a5a2a, 0xfff4d0]], lc: 0xffd090, s: ['Fermé. Ça ne dit pas pour qui', 'Tout doit rester'], t: ['La caisse est ouverte. L’étage, non.', 'Ce que tu casses n’attendait que ça.'] },
  clinic: { p: 'core', w: [0x5a7a74, 0x6a7a80, 0x748a7a], wp: 'tile', h: [0x66706c, 'tile'], f: [[0x6a7a78, 'tile'], [0x74787c, 'check']], ink: [[0x1a6a6a, 0xe8fff8], [0x3a5a7a, 0xf0f8ff]], lc: 0xc8ffe8, s: ['On attendait vos dents', 'Prenez un ticket. C’est le 207', 'Vous avez déjà signé'], t: ['Le docteur va vous voir. Il vous voit déjà.', 'Ne t’assois sur rien qui ait des sangles.'] },
  school: { p: 'core', w: [0x8a7a4a, 0x4a6a7a, 0x7a5a4a], wp: 'plank', h: [0x6a5a48, 'wood'], f: [[0x7a6448, 'wood'], [0x5a6a5a, 'check']], ink: [[0x6a5a1a, 0xfff8d0], [0x3a5a7a, 0xfff0d8]], lc: 0xffdc90, s: ['Vous êtes en retard. De vingt ans', 'On ne court pas. Ça lui donne des idées'], t: ['Ton nom est encore sur le portemanteau.', 'Il y a un registre. Tu y es marqué présent.'] }
};
const seedOf = (i) => RH.rng('bld' + i), pick = (q, l) => l[Math.floor(q() * l.length) % l.length], H = 3.2, FL = ['Rez-de-chaussée', 'Premier', 'Deuxième', 'Troisième', 'Quatrième'];

// ---- one of them, going up
class Bld {
  constructor(i, k, B, W, S, o) { const q = seedOf(i); Object.assign(this, { i, k, B, W, S, q, o, T: KIND[L[i][0]], M: q() < .5 ? 1 : -1, rooms: [], used: {}, locks: [], bit: 0, key: 'in_b' + i + 'm' }); W.gen = this; }
  // everything you've had out of it, in one number
  has(n) { return !!((this.S.f[this.key] || 0) & (1 << n)); }
  take(n) { this.S.f[this.key] = (this.S.f[this.key] || 0) | (1 << n); }
  // handed: half of them are the other way round
  sl(x0, z0, x1, z1, y, o) { const { M } = this; this.k.slab(M > 0 ? x0 : -x1, z0, M > 0 ? x1 : -x0, z1, y, o); }
  bx(x0, y0, z0, x1, y1, z1, c, o) { const { M } = this; this.k.box(M > 0 ? x0 : -x1, y0, z0, M > 0 ? x1 : -x0, y1, z1, c, o); }
  wx(z, x0, x1, y, h, g = [], o) { const { M } = this; this.k.wx(z, M > 0 ? x0 : -x1, M > 0 ? x1 : -x0, y, h, M > 0 ? g : g.map(([a, b, c]) => [-b, -a, c]), o); }
  wz(x, z0, z1, y, h, g, o) { this.k.wz(this.M * x, z0, z1, y, h, g, o); }
  sh(x0, z0, x1, z1, y0, y1) { const { M } = this; return this.k.shut(M > 0 ? x0 : -x1, z0, M > 0 ? x1 : -x0, z1, y0, y1); }
  rl(x0, z0, x1, z1, y, o) { this.k.rail(this.M * x0, z0, this.M * x1, z1, y, o); }
  st(x, z, w, y0, run, o) { this.k.stair(this.M * x, z, w, this.M > 0 ? 'e' : 'w', y0, y0 + H, run, o); }
  lip(x0, x1, z, y) { const { M } = this; this.B.box(M * (x0 + x1) / 2, y - .3, z + .08, x1 - x0, .42, .16, this.k.tr); }
  // a door across a gap that wants picking. ax: the wall runs along x
  lock(x, y, z, ax, id, dx, dz) {
    const { W, B, S } = this, X = this.M * x, c = pick(this.q, [0x5a3a28, 0x3a4a5a, 0x6a2a30, 0x4a5a3a]), fk = 'b' + this.i + '_' + id, m = W.part(b => { b.box(0, 0, 0, ax ? 1.44 : .12, 2.28, ax ? .12 : 1.44, c, { pat: 'plank' }); for (const s of [-1, 1]) b.blob(ax ? .5 : s * .1, 1.02, ax ? s * .1 : .5, .1, .1, .1, Y, { e: 1, u: 6, v: 4 }); for (const s of [-1, 1]) b.box(ax ? .5 : s * .075, .74, ax ? s * .075 : .5, ax ? .09 : .02, .16, ax ? .02 : .09, K); }), s = B.solid(X - (ax ? .72 : .1), y, z - (ax ? .1 : .72), X + (ax ? .72 : .1), y + 2.3, z + (ax ? .1 : .72)); m.position.set(X, y, z);
    const op = () => { m.visible = false; s.off = true; }; this.locks.push(op); if (S.f['lk_' + fk]) op(); RH.locked1(W, { kind: 'lock', id: fk, x: X + this.M * dx, y, z: z + dz, r: 1.25, hard: 1 + (this.i > 15 ? 1 : 0), label: 'CROCHETER', fn: async () => { fx('door'); op(); } });
  }
  // a door that isn't going to. You can listen at it
  shutDoor(x, y, z, r) { const l = RI.NOISE, n = Math.floor(this.q() * l.length), t = l[(n + (this.nz = (this.nz || 0) + 1) * 5) % l.length], [a, b] = this.k.leaf(this.M * x, y, z, r ? this.M * r : 0, pick(this.q, [0x4a3028, 0x3a3a4a, 0x5a2a30]), { h: 2.1, w: 1 }); this.k.read(a, y, b, 'ÉCOUTER', t.split('||')); }
  room(x0, z0, x1, z1, y, d, o = {}) { const { M } = this; this.rooms.push({ x0: M > 0 ? x0 : -x1, x1: M > 0 ? x1 : -x0, z0, z1, y, d: d === 'x' ? M * Math.sign(-(x0 + x1)) : 0, dk: d, ...o }); }
  lamp(x, y, z, o = {}) { this.k.light(this.M * x, y, z, this.T.lc, o.i ?? 1.5, o.r ?? 6.5, { flick: this.q() < .3 ? .35 : 0 }); }
  sign(x, y, z, w = 2.3) { const [a, b] = L[this.i][2].split('|'); this.k.board(this.k.n > 1 && this.i % 2 ? [b, a] : [a, b], this.M * x, y, z, w, .78, { bg: 0x1c1a22, c: this.T.lc, fr: 0x5a4a30, emi: .9 }); }
  up(x, y, z, r) {
    const { k, i } = this, tall = near0[i] > 24; k.door(this.M * x, y, z, r ? this.M * r : 0, 'MONTER SUR LE TOIT', () => RH.scene(async () => { fx('door'); if (tall && !this.S.f.in_up) { this.S.f.in_up = 1; await tell('*C’est un seul étage. Tu comptes quatre cents marches.|*Tes jambes disent que c’était un seul étage.'); } await RH.lids(0, 260); RH.locked = false; RH.go('city', 'bt_' + i); }), { sp: 'roof', c: 0x3a4a5a, sign: 'TOIT', lit: 0x7fa0e8 });
  }

  // ---- flats, clinics, schools: a landing with rooms off it both sides, and a stair up the back
  core(n, c, X) {
    const { T, k, q } = this, zb = -8, zs = -5.9, zf = 3, zm = -2.6, hall = { c: T.hc, p: T.wp === 'paper' ? 'conc' : T.wp };
    for (let l = -c; l < n; l++) {
      const y = l * H, low = l === -c, top = l === n - 1, cel = l < 0, sf = { c: cel ? 0x4a4640 : T.h[0], p: cel ? 'conc' : T.h[1] }; if (low) this.sl(-3, zb, 3, zf, y, sf); else { this.sl(-3, zs + .2, 3, zf, y, sf); this.sl(2.2, zb, 3, zs + .2, y, sf); this.sl(-3, zb, -2.2, zs + .2, y, sf); }
      this.wx(zb, -3, 3, y, H, [], hall); this.lip(-3, 3, zf, y); if (!top) { this.st(-2.2, -6.95, 1.9, y, 4.4, { open: 1, rail: 0, c: 0x5a5650, top: T.h[0], tp: T.h[1] }); this.sh(-.5, zs - .1, 1.5, zs, y + 1.2, y + H); } if (!low) this.rl(top ? -3 : -1.6, zs + .1, 1.5, zs + .1, y);
      for (const s of [-1, 1]) {
        // two rooms, one big one, or one and a door that's staying shut
        const v = q(), mode = cel ? (v < .5 ? 1 : 0) : v < .3 ? 1 : v < .74 ? 0 : v < .88 ? 2 : 3, wc = cel ? { c: 0x54504a, p: 'brick' } : { c: pick(q, T.w), p: T.wp }, fc = cel ? { c: 0x4a4640, p: 'conc' } : (([c1, p]) => ({ c: c1, p }))(pick(q, T.f)), x0 = s < 0 ? -X : 3, x1 = s < 0 ? -3 : X, r = [], id = (l + 2) + (s < 0 ? 'a' : 'b'), g = [];
        if (mode === 1) r.push([zb, zf, .2]); else { if (mode !== 2) r.push([zb, zm, -4.2]); if (mode !== 3) r.push([zm, zf, .2]); } for (const [a, b, m] of r) { this.sl(x0, a, x1, b, y, fc); this.lip(x0, x1, b, y); this.wx(a, x0, x1, y, H, [], wc); this.wz(s * X, a, b, y, H, [], wc); g.push([m - .72, m + .72]); const lk = l > 0 && q() < .24; this.room(x0, a, x1, b, y, 'x', { lk, l }); if (lk) this.lock(s * 3, y, m, 0, id + (a === zb ? 1 : 2), -s * .8, 0); }
        this.wz(s * 3, zb, zf, y, H, g, hall); if (mode === 2) this.shutDoor(s * 2.86, y, -4.2, -s * PI / 2); if (mode === 3) { this.shutDoor(s * 2.86, y, .2, -s * PI / 2); this.sh(x0, zm, x1, zm + .2, y, y + H); }
      }
      this.lamp(.3, y + 2.3, .2, { i: 1.25 }); if (top) this.up(2.86, y, -2, -PI / 2);
    }
    this.sh(-X, zf, X, zf + .3, -c * H - 1, n * H + 3); this.sign(-1.1, 2.05, zb + .16, 2); this.k.clock(this.M * -2.86, 2, -1.9, .36, this.M * PI / 2); this.k.mat(this.M * -1.2, 0, zf - .1, { t: pick(q, ['ESSUYEZ-LES', 'PAS VOUS', 'RENTRE CHEZ TOI', 'AH. VOUS']), c: 0x3a3a34, fn: this.out });
  }
  // ---- offices and hotels: floors round a hole, so you can see who's been watching. Works and shops are the same with fewer floors and more hole
  well(n, c, X, big) {
    const { T, k, q } = this, zb = -8.6, zw = -5, zv = -3.4, zf = 4, V = 3.5, hall = { c: T.w[this.i % T.w.length], p: T.wp }, lift = !big && n > 2;
    for (let l = -c; l < n; l++) {
      const y = l * H, low = l === -c, top = l === n - 1, cel = l < 0, wc = cel ? { c: 0x54504a, p: 'brick' } : hall, sf = { c: cel ? 0x4a4640 : T.h[0], p: cel ? 'conc' : T.h[1] }, west = !big || l <= 0 || q() < .45, east = l <= 0 || !big || !west || q() < .4, z0 = -1.5;
      if (l <= 0) { if (low) this.sl(-X, zb, X, zf, y, sf); else { this.sl(-X, zb, X, zv, y, sf); this.sl(-X, z0, X, zf, y, sf); this.sl(-X, zv, -2.2, z0, y, sf); this.sl(2.2, zv, X, z0, y, sf); this.rl(-2.2, z0, 1.4, z0, y); this.rl(-1.4, zv, 2.2, zv, y); } this.lip(-X, X, zf, y); }
      else { this.sl(-X, zb, X, zv, y, sf); this.sl(-V, zv, -2.2, z0, y, sf); this.sl(2.2, zv, V, z0, y, sf); this.rl(top ? -2.2 : -1.4, zv, 2.2, zv, y); this.rl(-V, z0, -2.2, z0, y); this.rl(2.2, z0, V, z0, y); for (const [s, on] of [[-1, west], [1, east]]) if (on) { const f = pick(q, T.f); this.sl(s < 0 ? -X : V, zv, s < 0 ? -V : X, zf, y, { c: f[0], p: f[1] }); this.rl(s * V, z0, s * V, zf, y); this.lip(s < 0 ? -X : V, s < 0 ? -V : X, zf, y); this.wz(s * X, zv, zf, y, H, [], wc); this.room(s < 0 ? -X : V + .2, zv + .2, s < 0 ? -V - .2 : X, zf, y, 'open', { l, s }); } else { this.rl(s < 0 ? -X : V, zv, s < 0 ? -V : X, zv, y); this.wz(s * X, zv, zf, y, H, [], wc); this.rl(s * V, zv, s * V, z0, y); } if (top) this.rl(-2.2, zv, -2.2, z0, y); }
      if (l <= 0) for (const s of [-1, 1]) this.wz(s * X, zv, zf, y, H, [], wc); for (const s of [-1, 1]) this.wz(s * X, zb, zv, y, H, [], wc); this.wx(zb, -X, X, y, H, [], wc);
      if (!top) { this.st(-2.2, (zv + z0) / 2, 1.7, y, 4.4, { open: 1, c: 0x4a4038, top: T.h[0], tp: T.h[1] }); }
      // the rooms along the back. The middle one's the way up, at the top
      const cut = [-X, -2.6, 2.6, X], gaps = []; for (let j = 0; j < 3; j++) { const a = cut[j], b = cut[j + 1], m = (a + b) / 2; if (top && j === 1) { this.up(0, y, zw + .14, 0); this.B.box(0, y, (zb + zw) / 2, b - a - .2, H, zw - zb - .2, 0x0c0b10, { solid: 1 }); continue; } const v = q(); if (v < .2 && !(l === 0 && j !== 1)) { this.shutDoor(m, y, zw + .14, 0); this.B.box(this.M * m, y, (zb + zw) / 2, b - a - .2, H, zw - zb - .2, 0x0c0b10, { solid: 1 }); continue; } gaps.push([m - .72, m + .72]); const lk = l > 0 && q() < .28; this.room(a, zb, b, zw, y, 's', { lk, l }); if (lk) this.lock(m, y, zw, 1, (l + 2) + 'c' + j, 0, .8); } this.wx(zw, -X, X, y, H, gaps, wc); for (const s of [-1, 1]) this.wz(s * 2.6, zb, zw, y, H, [], wc);
      if (l <= 0) { this.room(-X, z0 + .2, -2.6, zf, y, 'open', { l, s: -1, hall: 1 }); this.room(2.6, z0 + .2, X, zf, y, 'open', { l, s: 1, hall: 1 }); }
      if (lift) { const [a, b] = k.leaf(this.M * (X - .14), y, (zw + zv) / 2, -this.M * PI / 2, 0xb8a060, { sign: 'ASCENSEUR', sc: Y, w: 1, lit: 0xffe0a0 }); this.W.door({ x: a, y, z: b, r: 1.15, label: 'L’ASCENSEUR', fn: () => this.ride(n, c, l, a, b) }); }
      this.lamp(l % 2 ? -5 : 5, y + 2.4, -4, { i: 1.35, r: 7 }); if (l === 0) this.lamp(0, 2.7, 1.8, { i: 1.4, r: 7 });
    }
    this.sh(-X, zf, X, zf + .3, -c * H - 1, n * H + 3); this.sign(0, 2.45, zw + .16, 2.7); this.k.clock(this.M * -4.6 * (X > 9 ? 1.3 : 1), 2.72, zw + .16, .3); this.k.mat(0, 0, zf - .1, { t: pick(q, ['BIENVENUE, PERSONNEL', 'ESSUYEZ-LES', 'SIGNEZ ICI', 'DÉJÀ DE RETOUR']), c: 0x3a3a44, fn: this.out });
  }
  ride(n, c, l, a, b) { return RH.scene(async () => { const f = []; for (let j = -c; j < n; j++) f.push(j); const o = f.map(j => (j < 0 ? 'Cave' : FL[j])), no = f.length, i = await ask('L’ASCENSEUR', 'Il est déjà là. Il s’est déjà fermé à quelque chose.', [...o, 'Laisse tomber']); if (i === undefined || i >= no || f[i] === l) return; fx('buzz'); await RH.lids(0, 320); await RH.wait(350); fx('bell'); RH.me.place({ x: a, y: f[i] * H, z: b, face: -this.M * PI / 2 }); RH.cut(); await RH.lids(1, 320); }); }
  out = () => RH.go('city', 'bd_' + this.i);
}
RI.Bld = Bld; RI.KIND = KIND; 

const reg = (b, i) => {
  const [kd, name] = b, T = KIND[kd], q = seedOf(i + 500), ink = T.ink[i % T.ink.length];
  RI.add('b' + i, { n: name, s: T.s, task: T.t[i % T.t.length], in: '', pal: { wc: T.w[i % T.w.length], wp: T.wp, fc: T.h[0], fp: T.h[1], lc: T.lc, tr: 0x1e1a1e }, env: { hem: .24, moon: .08, fog: 0x060609, ink, sky: 0x98a0c0, music: 'hollow' }, lens: (m) => [T.p === 'core' ? 16 : 17, .36, 1.2, 41, 0] }, (k, B, W, S) => {
    const g = new Bld(i, k, B, W, S), h = near0[i], n = kd === 'shop' ? 2 : h > 24 ? 4 : h > 12 ? 3 : 2, c = q() < (T.p === 'hall' ? .5 : .4) ? 1 : 0, X = T.p === 'core' ? 8.6 + q() * 1.8 : 8.8 + q() * 1.8; T.hc = T.p === 'core' ? T.w[(i + 1) % T.w.length] : 0; if (T.p === 'core') g.core(n, c, X); else g.well(T.p === 'hall' ? Math.min(3, n) : n, c, X, T.p === 'hall'); RI.fill(g);
  }); RH.areas['in_b' + i].env.night = 1;
}; L.forEach(reg);
// another one, for a building in one of the districts: the same row as up there, and how tall it is
RI.house = (...b) => { L.push(b); near0.push(b[8]); reg(b, L.length - 1); return L.length - 1; };

// ---- in the street. A step, a door, a lamp and a number, forty times over, all in with the walls
D.push(function doors(C) { L.forEach((b, i) => { if (!RH.townAt(b[3], b[4])) RI.step(C, b, i); else { const W = C.W, [dx, dz] = at(b[3], b[4], b[5])(0, .8), y = Math.max(0, RH.CITY.floor(b[3], b[4])); W.spawn('bd_' + i, dx, y, dz, b[5]); W.spawn('bt_' + i, b[6], y + b[8], b[7] + .7, 0); } }); });
RI.step = (C, [kd, , , x, z, r, rx, rz], i) => {
    const { B, W } = C, Y0 = C.town ? Math.max(0, C.fl(x, z)) : PV, b = near(x, z) || W.blds.find(q => Math.abs(q.x - rx) < q.w / 2 && Math.abs(q.z - rz) < q.d / 2), grid = i > 15, o = grid ? .2 : 0, c = [0x2f6a78, 0x7a2a34, 0x3a5a3a, 0x8a6a2a, 0x4a3a6a, 0x3a3a44][i * 7 % 6], no = String(grid ? 100 + i * 3 : 3 + i * 4), p = at(x, z, r), [dx, dz] = p(0, .8);
    B.push(x, Y0, z, r); B.solid(-.86, 0, 0, .86, 2.9, .2 + o); B.box(0, 0, .1 + o / 2, 1.72, 2.78, .2 + o, 0x2a2830, { pat: 'plank' }); B.box(0, 0, .22 + o, 1.16, 2.16, .06, c, { pat: 'plank' }); B.box(0, 2.24, .22 + o, 1.16, .36, .05, 0xffd890, { emi: 1 }); B.box(0, .98, .26 + o, .34, .06, .02, Y); B.blob(.42, 1.06, .29 + o, .1, .1, .1, Y, { e: 1, u: 6, v: 4 }); B.box(0, 0, .55 + o, 1.7, .1, .7, 0x9a94a0, { pat: 'conc' }); B.box(0, 2.78, .34 + o, 2, .1, .68, 0x3a3640); B.blob(0, 2.7, .5 + o, .26, .2, .26, 0xffe0a0, { e: 1, emi: 2.6, u: 7, v: 5 }); B.box(0, 1.5, .26 + o, .4, .26, .02, WH); B.text(no, 0, 1.63, .28 + o, Math.min(.032, .32 / B.measure(no)), K); B.pop();
    { const [e, f] = p(0, 1.1); C.light(e, Y0 + 2.4, f, 0xffd8a0, 1.05, 4.6); } W.spawn('bd_' + i, dx, Y0, dz, r); W.door({ x: dx, z: dz, y: Y0, r: 1.25, label: 'ENTRER', fn: () => { fx('door'); RH.go('in_b' + i, 'in'); } });
    // and on the roof, a hut with a door in it. They never lock that one
    if (!b) return; const y = PV + (b.y || 0) + b.h; B.push(rx, y, rz - .62); B.box(0, 0, 0, 1.5, 2.2, .9, 0x55525e, { pat: 'conc', solid: 1 }); B.box(0, 0, .46, 1, 1.95, .05, c, { pat: 'plank' }); B.box(0, 2.2, .1, 1.7, .1, 1.2, 0x3a3640); B.blob(0, 2.08, .56, .2, .16, .2, 0xffc890, { e: 1, emi: 2.4, u: 6, v: 4 }); B.pop(); C.light(rx + .3, y + 2.4, rz + 1.5, 0xffc890, 2.4, 9); W.spawn('bt_' + i, rx, y, rz + .7, 0); W.door({ x: rx, z: rz + .55, y, r: 1.2, label: 'REDESCENDRE', fn: () => { fx('door'); RH.go('in_b' + i, 'roof'); } });
};
// how many you've been in
RI.been = () => L.reduce((a, _, i) => a + (RH.S.f['in_b' + i] ? 1 : 0), 0);
{ const m = RH.ui.map; RH.ui.map = (...a) => { const r = m(...a), f = document.querySelector('#map .foot, .map .foot, .foot'); if (f && RH.W && RH.W.id === 'city' && RH.ui.open === 'map' && !f.querySelector('.blds')) f.insertAdjacentHTML('beforeend', `<span class="blds"><b>${RI.been()}/${L.length}</b> immeubles</span>`); return r; }; }
})();
