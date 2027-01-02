// The town, a bit at a time. It only does it when you're not looking, and only ever one thing. If you say anything it was always like that.
(() => {
const T = THREE, G = RH.gfx, ST = RH.stash, { rnd, clamp } = RH, { known, stage, at, shade } = ST, PI = Math.PI, Q = PI / 2, K = 0x17151c, WH = 0xf5ecd9, Y = 0xf2c230, R = 0xd0503c, IR = 0x20242c, WD = 0x6a4630, hyp = Math.hypot, S = () => RH.S, fx = (n) => RH.audio.fx(n), toast = (s, t = 3) => RH.ui.toast(s, t), tell = (l, w) => RH.IN.tell(l, w);
const E = () => { const e = S().eg ||= {}; e.f ||= {}; e.t ||= {}; e.n ||= {}; return e; }, got = (id) => { const f = E().f; if (f[id]) return false; f[id] = 1; RH.save(); return true; }, count = (id) => { const n = E().n; return n[id] = (n[id] || 0) + 1; };
const EG = RH.eggs = { E, got, count, turns: [], waits: [] };
const seen = (x, y, z, d = 70) => { const m = RH.me; if (hyp(x - m.x, z - m.z) > d) return false; const p = RH.project(x, y, z); return p.ok && p.x > -40 && p.x < innerWidth + 40 && p.y > -60 && p.y < innerHeight + 60; };
// k: how much you know, looked up once a second. It takes a while to work out
let kn = 0, kt = 0; const K4 = () => kn;

// ================= signs. Whose they are, and what they say when you know a bit, a bit more, too much, and all of it
// [where, x, z, [one, two, three, four]]. A nought: it stays as it was
const SIGN = [
  ['core', 60, -7.6, [0, 'INTÉRIMAIRES À VIE', 0, 'ON VOUS RECRUTE ENCORE']],
  ['core', 12, 39.1, ['ANIMAUX, SURTOUT', 0, 'CE QU’IL EN RESTE']],
  ['core', -13, 68.9, [0, 'NOUS VOUS DÉFENDONS TOUS LES DEUX', 0, 'NOUS VOUS DÉFENDIONS']],
  ['core', 24.5, 39.1, [0, 'TOUTE LA NUIT. TOUTES LES NUITS', 0, 'TOUJOURS LA MÊME NUIT']],
  ['core', 35.7, 39.1, [0, 'ÇA RESSORT PAREIL', 0, 'ÇA N’EST PAS PARTI']],
  ['core', 32, 68.9, [0, 'ON EN A GARDÉ UN', 0, 'UN DON DE VOUS']],
  ['core', 106, 14.9, ['POISSON (UN PEU)', 'MOINS DE POISSON', 'UN POISSON', 'IL S’APPELAIT ALAIN']],
  ['core', 6, 88.6, [0, 0, 'ARRIVÉES (1)', 'ARRIVÉES (TOI)']],
  ['core', -8, 88.6, [0, 'DÉPARTS (0)', 0, 'DÉPARTS (TOUJOURS 0)']],
  ['core', -87, -127.9, ['MIN. DE CERTAINS MINISTÈRES', 0, 'MIN.']],
  ['core', -87, -151.9, [0, 'LE VÔTRE EST PRÊT', 0, 'NOUS N’AVONS PLUS DE NOMS']],
  ['core', -87, -175.9, ['C’ÉTAIT UN BALLON', 0, 'CE N’ÉTAIT PAS UN BALLON', 'PARDON POUR LE BALLON']],
  ['core', -60, -127.9, [0, 'TOUJOURS EN LIGNE', 0, 'TU PEUX LÂCHER, MAINTENANT']],
  ['core', -4, -151.9, [0, 'MERCREDI, C’ÉTAIT LE DERNIER', 0, 'VENDREDIS À TERME (1)']],
  ['core', -4, -199.9, ['PLUSGRIS & ASSOCIÉS', 0, 'GRIS & GRIS & GRIS']],
  ['core', -4, -175.9, [0, 'ON Y PENSAIT DÉJÀ POUR TOI']],
  ['core', -32, -123.8, ['PASSEZ UN BON MOMENT', 'PASSEZ LA MÊME JOURNÉE', 0, 'VOUS AVEZ PASSÉ UNE BONNE JOURNÉE']],
  ['core', -4, -171.8, [0, 'TU AS L’AIR DE DORMIR', 'TU AS L’AIR EN PAIX', 'TOUT À FAIT COMME SUR LA PHOTO']],
  ['core', -88, -147.8, ['SOURIEZ. PLUS LARGE', 0, 'VOILÀ. ON NE BOUGE PLUS', 'BOUGEZ PAS']],
  ['core', 20, -123.8, [0, 0, 'C’ÉTAIT POUR VOTRE SÉCURITÉ', 'VOUS ÉTIEZ À L’ABRI']],
  ['core', -21.5, -206, ['ACHÈTES-EN UN AUTRE', 0, 'TU EN AS ASSEZ ACHETÉ', 'TU NE L’EMPORTERAS PAS']],
  ['core', -46, -157.9, [0, 'RETOUR', 0, 'ILS NE REVIENDRONT PAS']],
  ['core', -60, -147.8, ['ON VOUS ÉCOUTE. ALLEZ-Y', 0, 'ON A ENTENDU', 'REDIS-LE, LENTEMENT']],
  ['core', -34.1, 38.5, [0, 'CHEZ MAMAN. LAVE-TOI LES MAINS', 0, 'CHEZ MAMAN. ELLE A VEILLÉ']],
  ['core', 5, 43.2, ['OUVERT, HÉLAS', 0, 'ENCORE OUVERT. PARDON']],
  ['core', 4, 66.4, [0, 'RESTE ENCORE UN PEU', 0, 'VOUS ÉTIEZ ICI']],
  ['core', 41, 61, [0, 'GARE AUX FILS', 0, 'LA 207 EST PRISE']],
  ['core', 41, 46, ['CUIT TOUT À L’HEURE', 0, 'CUIT IL Y A TRÈS LONGTEMPS']],
  ['core', 68.9, -47.6, [0, 0, 'AVALON PLAZA. RESTEZ DONC', 'AVALON PLAZA. TU Y ES ENCORE']],
  ['west', -156.6, 40.1, [0, 'MAISONS POUR TOUJOURS. UNE ISSUE', 0, 'ÉTERNEL']],
  ['west', -190, -85.9, ['ÉCOLE PRIMORDIALE', 0, 'QUELQU’UN MANQUAIT À L’APPEL', 'TU MANQUAIS À L’APPEL']],
  ['west', -172.9, 39.6, [0, 'LA MÊME CHOSE, ENCORE']],
  ['south', -128.2, 116.8, [0, 'PAS DE BATEAU CE SOIR', 0, 'PAS DE BATEAU DEPUIS 1999']],
  ['south', -233, 116.6, ['ARTICLES HUMIDES', 0, 'ARTICLES, SOUS L’EAU']],
  ['south', -167.5, 156.6, [0, 0, 'TOUS ACCUEILLIS', 'TOUS ASSIS']],
  ['south', -166.6, 116.6, ['GLACES (TIÈDES)', 0, 'EAU']],
  ['north', 103, -130.4, [0, 'C’EST TOI QU’ON VISITE', 0, 'ON TE VOIT']],
  ['north', 60, -223, ['À VENDRE. UNE SEULE MAIN', 0, 'VENDU. TU SERAS BIEN ICI']],
  ['north', 115.2, -155.2, [0, 'PLONGEON INTERDIT. ENCORE', 0, 'DÉFENSE DE REMONTER']],
  ['cap', -108.7, -198.6, ['ON SERT LE 4', 'ON SERT LE 3, TOUJOURS', 'ON SERT LE 206', 'NUMÉRO 207']],
  ['nt', -172.4, -269.6, [0, 'PETIT DÉJEUNER À 2:07', 0, 'LE PETIT DÉJEUNER ÉTAIT BON']],
  ['nt', -100.4, -294, ['PLANTES (QUI BOUGENT)', 0, 'PLANTES (QUI REGARDENT)']],
  ['nt', -187.6, -272.5, [0, 'LE MÊME MANTEAU, TIÈDE', 0, 'TON MANTEAU']],
  ['nt', -119.4, -313.7, ['SIX CHEMISES', 'CINQ CHEMISES', 'DEUX CHEMISES', 'UNE CHEMISE']],
  ['nt', -104, -316.9, [0, 'UN ENCORE DEBOUT', 0, 'TOUT LE MONDE EST MONTÉ']],
  ['nt', -91, -329.4, ['NOUILLES, ASSISES', 0, 'NOUILLES, COUCHÉES']],
  ['nt', -160, -283.6, [0, 'ON A RETROUVÉ LE TIEN']],
  ['eb', -43.4, -338.1, ['TOURTE', 0, 'PAS DE TOURTE', 'IL N’Y A JAMAIS EU DE TOURTE']],
  ['eb', 7.4, -295.5, ['BOUTONS. IL EN MANQUE DEUX', 0, 'BOUTONS. C’ÉTAIT TOI']],
  ['eb', 10.6, -344.4, ['THÉ CHAUD', 'THÉ FROID', 0, 'TON THÉ A REFROIDI']],
  ['eb', -40.2, -385.8, [0, 'VISITES : BIENTÔT', 'PAS DE VISITES CE SOIR', 'FIN DES VISITES']],
  ['eb', 7.4, -283.5, [0, 'POMPES FUNÈBRES. SANS URGENCE', 0, 'POMPES FUNÈBRES. QUAND TU VEUX']],
  ['eb', 16.9, -344.4, ['ARCHIVES. SURTOUT LES TIENNES']],
  ['east', 192.1, 30, [0, 'RENTREZ, BIEN OU MAL', 0, 'TU ES CHEZ TOI']],
  ['east', 183.3, 45, ['SIX FANTÔMES', 'HUIT FANTÔMES', 0, 'HUIT FANTÔMES ET TOI']],
  ['east', 215.6, 44, [0, 'SUCRE D’ORGE. IL DIT TON NOM']],
  ['air', -43.5, 126.8, [0, 'NEW AVALON INTERVALLES', 0, 'NEW AVALON INTERNE']],
  ['sky', -40, 290, ['TERMINAL 2, PRESQUE', 0, 'TERMINAL']],
  ['mall', -333.4, 138.9, [0, 'DÉTOUR', 0, 'ENTRÉE']],
  ['mall', -280.4, 236, ['REVENEZ COMMANDER ICI', 0, 'COMME D’HABITUDE, C’EST PRÊT', 'TU AS DÉJÀ MANGÉ']],
  ['off', -327.5, -146, [0, 'CONSEIL. À L’UNANIMITÉ']],
  ['off', -345.6, -171.2, ['BIBLIOTHÈQUE. ILS EN SONT AU CHAPITRE 2', 0, 'BIBLIOTHÈQUE. DERNIÈRE PAGE']]
];
const ORIG = {}, key = (s) => s[0] + Math.round(s[1]) + '_' + Math.round(s[2]);
const signs = (W, town) => { for (const s of SIGN) if (s[0] === town) { const g = W.signs.find(q => !q.eg && Math.abs(q.x - s[1]) < .3 && Math.abs(q.z - s[2]) < .3); if (!g) continue; g.eg = 1; const id = key(s), o = ORIG[id] ||= g.texts[0]; reg(W, { id, town, x: g.x, y: g.y, z: g.z, n: s[3].length, set(k) { let t = o; for (let i = 0; i < Math.min(k, 4); i++) if (s[3][i]) t = s[3][i]; if (g.texts[0] === t) return; g.texts[0] = t; const m = g.m[0]; g.m[0] = undefined; if (m) W.lose(m); if (!g.i) g.set(0); }, has: (k) => !!s[3][k - 1] }); } };

// ================= things. [id, where, x, z, r, [as it was, one, two, three, four], how high up]. Each stage is a bit of drawing, and only one of them's ever there. A nought: the same as before
const box = (B, ...a) => B.box(...a), lines = (B, l, y, s, w, c = K, o) => l.forEach((t, i) => B.text(t, 0, y - i * s * 9, .02, Math.min(s, w / B.measure(t)), c, { emi: 0, th: .006, ...o }));
// paper on a wall or a post
const bill = (t, o = {}) => (B) => { const w = o.w || .7, h = o.h || .95; B.box(0, -h / 2, .004, w, h, .008, o.c ?? 0xf0e6c8, { no: 'n' }); const l = t.split('|'); lines(B, l, h * (o.up ?? .3), o.s || .022, w * .86, o.ink ?? K); if (o.f) o.f(B, w, h); };
const cat = (B, w, h, c = K) => { B.blob(0, -h * .2, .03, w * .34, h * .2, .02, c, { e: .8, u: 8, v: 5 }); B.blob(w * .14, -h * .06, .034, w * .19, h * .13, .02, c, { e: .9, u: 8, v: 5 }); for (const s of [.09, .19]) B.box(w * s, -h * .02, .034, w * .05, h * .06, .012, c, { taper: .1 }); B.rod([-w * .15, -h * .22, .03], [-w * .26, -h * .06, .03], .012, c, { n: 4 }); };
const man = (B, w, h, c) => { B.blob(0, -h * .28, .026, w * .44, h * .24, .02, c, { e: .7, u: 8, v: 5 }); B.blob(0, -h * .08, .03, w * .22, h * .2, .02, c, { e: 1, u: 8, v: 5 }); };
const flowers = (n) => (B) => { for (let i = 0; i < n; i++) { const a = rnd(i * 3.1) * 2.4 - 1.2, z = .16 + rnd(i * 1.7) * Math.min(.9, n * .09), c = [0xf07a8c, Y, WH, 0xb08ae8][i % 4]; B.push(a * Math.min(1, .25 + n * .1), 0, z, rnd(i) * 6, 1, -1.35); B.box(0, 0, 0, .15, .4, .015, 0xd8e4ec, { taper: 1.8 }); for (let j = 0; j < 4; j++) B.blob((j - 1.5) * .07, .42 + j % 2 * .05, .02, .09, .09, .07, c, { e: 1, u: 6, v: 4 }); B.pop(); } if (n > 4) for (let i = 0; i < 5; i++) { const x = (i - 2) * .42; B.cyl(x, 0, 1.05 + i % 2 * .1, .045, .09 + rnd(i) * .06, 0xf0e4c4, { n: 7 }); B.blob(x, .19 + rnd(i) * .05, 1.05 + i % 2 * .1, .03, .06, .03, 0xffc060, { e: 1, emi: 2.6, u: 5, v: 4 }); } };
const bottles = (n) => (B) => { for (let i = 0; i < n; i++) { const x = (i % 6 - Math.min(5, n - 1) / 2) * .13, z = .1 + Math.floor(i / 6) * .13; B.cyl(x, 0, z, .042, .19, 0xf2f0e6, { n: 7 }); B.cyl(x, .19, z, .03, .05, 0xf2f0e6, { n: 7 }); B.cyl(x, .24, z, .032, .012, i % 5 === 3 ? R : 0xb8c0c8, { n: 7 }); } };
const chair = (B, c = 0xa84a3a) => { B.box(0, .42, 0, .46, .06, .44, c); B.box(0, .48, -.2, .46, .46, .05, c); for (const x of [-.19, .19]) for (const z of [-.18, .18]) B.box(x, 0, z, .045, .42, .045, IR); };
const board = (t, c = WH) => (B) => { for (const s of [-1, 1]) { B.push(0, 0, s * .2, 0, 1, s * -.2); B.box(0, 0, 0, .72, 1.05, .04, 0x2a2622); B.pop(); } B.push(0, 0, .2, 0, 1, -.2); const l = t.split('|'); l.forEach((q, i) => B.text(q, 0, .84 - i * .19, .03, Math.min(i ? .018 : .02, .6 / B.measure(q)), c, { emi: .25, th: .006 })); B.pop(); };
// a tin box with a light in it that sells things. It's got opinions
const vend = (l, o = {}) => (B) => { const c = o.c ?? 0xb83a34; B.box(0, 0, 0, 1, 1.95, .8, c); B.box(-.12, .62, .402, .62, 1.12, .01, 0x15181c, { no: 'n' }); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const q = o.f ? o.f(i, j) : 1; if (q) B.cyl(-.34 + j * .15, .68 + i * .27, .425, .045, .15, [R, Y, 0x3a8a9a, 0x6a9a4a][(i + j * (o.same ? 0 : 1)) % 4], { n: 7, emi: .35 }); } B.box(-.12, 1.78, .405, .8, .12, .01, 0xfff0c8, { no: 'n', emi: 1.5 }); B.text(l, -.12, 1.8, .42, Math.min(.0115, .74 / B.measure(l)), K, { emi: 0, th: .004 }); B.box(.34, .9, .403, .2, .5, .01, IR, { no: 'n' }); for (let i = 0; i < 4; i++) B.box(.34, 1.22 - i * .09, .41, .1, .05, .01, 0xd8dce0, { no: 'n' }); B.box(-.12, .2, .403, .6, .24, .01, 0x0c0c10, { no: 'n' }); };
const THING = [
  // the bottom of your fire escape
  ['flow', 'core', -21.6, 39.05, PI, [null, null, flowers(1), flowers(4), flowers(12)]],
  ['milk', 'core', -28.6, 39.0, PI, [bottles(1), bottles(2), bottles(7), bottles(18), bottles(42)]],
  ['cat1', 'core', -14.6, 39.18, PI, [bill('PERDU : CHAT|NE RÉPOND À RIEN', { f: cat, up: .4 }), 0, bill('TROUVÉ : CHAT|NE RÉPOND TOUJOURS PAS', { f: cat, up: .4 }), bill('PERDU : MAÎTRE|SIGNÉ, LE CHAT', { f: (B, w, h) => man(B, w, h, K), up: .4 }), bill('NE CHERCHEZ PLUS|IL EST BIEN LÀ', { f: cat, up: .4 })], 1.75],
  ['guit', 'core', 15.4, 39.18, PI, [bill('COURS DE GUITARE|PROF PATIENT', { h: .7 }), bill('COURS DE GUITARE|PROF MOINS PATIENT', { h: .7 }), bill('GUITARE À VENDRE', { h: .7 }), bill('QUI JOUE DE|MA GUITARE', { h: .7 }), bill('ON L’ENTEND|TOUS', { h: .7 })], 1.7],
  ['days', 'core', -8.6, 64.6, .3, [board('SÉCURITÉ|JOURS SANS|INCIDENT : 4'), board('SÉCURITÉ|JOURS SANS|INCIDENT : 0'), board('SÉCURITÉ|JOURS SANS|SÉCURITÉ : 9 144'), board('INCIDENTS|À VENIR : 1'), board('INCIDENT|JOURS DEPUIS TOI :|IL EST 2:07')]],
  ['seat', 'core', -16.4, 36.9, PI, [null, null, (B) => chair(B), (B) => { chair(B); B.box(0, .5, -.24, .5, .5, .03, 0x3a4a78, { thru: 1 }); }, (B) => { chair(B); B.box(0, .5, -.24, .5, .5, .03, 0x3a4a78, { thru: 1 }); B.box(0, .485, .02, .3, .01, .2, WH); B.push(0, .5, .03, 0, 1, -Q); B.text('RÉSERVÉ', 0, 0, 0, .006, K, { emi: 0, th: .002 }); B.pop(); }]],
  ['vend1', 'core', 52, 39.8, 0, [vend('FRAÎCHES'), vend('FRAÎCHES. SAUF UNE', { f: (i, j) => i + j < 6 }), vend('TU PRENDS TOUJOURS LA ROUGE', { same: 1 }), vend('LA DERNIÈRE EST POUR TOI', { f: (i, j) => i === 1 && j === 2 }), vend('TU L’AS BUE', { f: () => 0 })]],
  ['vend2', 'nt', -187.58, -263.2, Q, [vend('CHAUDES', { c: 0x2f5a7a }), vend('CHAUD. SOUFFLE DESSUS', { c: 0x2f5a7a }), vend('NE REND PAS LA MONNAIE. N’EN TROUVE PAS', { c: 0x2f5a7a, f: (i) => i > 1 }), vend('QUELQU’UN A PAYÉ POUR TOI', { c: 0x2f5a7a }), vend('POUSSER DOUCEMENT. IL DORT', { c: 0x2f5a7a, f: () => 0 })]],
  ['vend3', 'eb', 6.18, -347.4, -Q, [vend('PARAPLUIES EN BOÎTE', { c: 0x3f7a54 }), 0, vend('PLUIE EN BOÎTE', { c: 0x3f7a54 }), vend('BOÎTES, MOUILLÉES', { c: 0x3f7a54, same: 1 }), vend('ON T’EN A GARDÉ UNE', { c: 0x3f7a54, f: (i, j) => i === 2 && j === 0 })]],
  ['fence', 'west', -160.8, 33.4, 0, [board('CITRONNADE|UN BOUTON'), board('CITRONNADE|ENCORE TIÈDE'), board('CITRON|UN BOUTON'), board('ELLE A ATTENDU|TOUT L’ÉTÉ'), board('UN BOUTON')]],
  ['pram', 'west', -196.4, 27.8, .6, [null, (B) => pram(B, 0), (B) => pram(B, 1), (B) => pram(B, 2), (B) => pram(B, 3)]],
  ['tide', 'south', -133.27, 115.4, Q, [bill('MARÉE HAUTE 2:07|MARÉE BASSE 2:07'), bill('MARÉE HAUTE 2:07|PLUS HAUTE 2:08'), bill('MARÉE : OUI'), bill('LA MER EST LÀ.|TOUTE'), bill('ON AVAIT PRÉVENU')], 1.7],
  ['luck', 'nt', -172.3, -286.8, -Q, [bill('TA CHANCE CE SOIR|PLUTÔT BONNE', { c: 0xf2c8a0 }), bill('TA CHANCE CE SOIR|COMME HIER', { c: 0xf2c8a0 }), bill('TA CHANCE CE SOIR|CELLE D’UN AUTRE', { c: 0xf2c8a0 }), bill('TA CHANCE|ÉTAIT PLUTÔT BONNE', { c: 0xf2c8a0 }), bill('PLUS DE CHANCE|EN STOCK', { c: 0xf2c8a0 })], 1.7],
  ['choir', 'eb', 37.6, -304.08, 0, [bill('CHORALE CHERCHE|UN TÉNOR'), bill('LA CHORALE A|UN TÉNOR'), bill('TÉNOR CHERCHE|UNE CHORALE'), bill('MERCI D’ARRÊTER|DE CHANTER'), bill('CE N’ÉTAIT PAS|LA CHORALE')], 1.75],
  ['lost', 'north', 101.18, -146.4, -Q, [bill('PERDU : PAON|RÉCOMPENSE : UN AUTRE PAON'), bill('TROUVÉ : PAON|RÉCOMPENSE ANNULÉE'), bill('PERDU :|SENS DE LA MESURE'), bill('PERDU : INVITÉ|VU EN TRAIN D’ARRIVER'), bill('ON A ARRÊTÉ|DE TE CHERCHER')], 10.4],
  ['vote', 'cap', -110.4, -150.2, Q, [board('BUREAU DE VOTE|ATTENTION À LA MARCHE'), board('BUREAU DE VOTE|ATTENTION AU CHIEN'), board('TU AS VOTÉ|MERCI'), board('TU AS VOTÉ|POUR ÇA'), board('C’ÉTAIT SERRÉ|412 CONTRE TOI')]],
  ['crab', 'east', 205.6, 34.8, -.5, [board('CRABE|2 £'), board('CRABE|3 £. IL APPREND'), board('CRABE|PAS À VENDRE'), board('LE CRABE|NOUS A RACHETÉS'), board('MERCI DE FRAPPER|(LE CRABE)')]],
  ['bag', 'air', 4.6, 113.2, .4, [bag(1), bag(1), bag(2), bag(3), bag(4)]],
  ['shoe', 'mall', -331.4, 145.2, 0, [board('SOLDES|FIN BIENTÔT'), board('SOLDES|FINIES BIENTÔT'), board('TOUT|EST PARTI'), board('SORTEZ|SANS BRUIT'), board('IL RESTE|UN CLIENT')]],
  ['scar', 'farm', -282.4, 38.4, 0, [bill('ŒUFS. EN CONFIANCE', { w: .8, h: .5 }), bill('ŒUFS. SANS CONFIANCE', { w: .8, h: .5 }), bill('PAS D’ŒUFS. QUELQU’UN A MENTI', { w: .8, h: .5 }), bill('LES POULES SAVENT', { w: .8, h: .5 }), bill('LES POULES SAVAIENT', { w: .8, h: .5 })], 1.2, 1]
];
function pram(B, k) { const c = 0x24304a; B.push(0, .62, 0, 0, 1, -Q * 0); B.blob(0, 0, 0, .5, .4, .8, c, { e: .6 }); B.pop(); B.blob(0, .86, -.24, .52, .42, .4, c, { e: .8 }); for (const s of [-1, 1]) for (const z of [-.28, .28]) { B.push(s * .27, .17, z, 0, 1, 0, Q); B.cyl(0, -.012, 0, .17, .025, IR, { n: 12, open: 1 }); B.pop(); } B.rod([-.2, .8, .4], [-.2, 1.02, .72], .016, 0xb8bcc4); B.rod([.2, .8, .4], [.2, 1.02, .72], .016, 0xb8bcc4); B.rod([-.2, 1.02, .72], [.2, 1.02, .72], .022, K); if (k === 1) B.blob(0, .82, .06, .3, .16, .3, WH, { e: .6 }); if (k === 2) { B.blob(0, .82, .06, .3, .16, .3, WH, { e: .6 }); B.blob(.02, .94, -.08, .2, .2, .18, 0x5a4a3a, { e: .8 }); } if (k === 3) { B.box(0, .84, .06, .34, .02, .24, 0xf0e8c8); B.push(0, .866, .06, 0, 1, -Q); B.text('ENTRE ADULTES', 0, 0, 0, .0062, K, { emi: 0, th: .002 }); B.pop(); } }
function bag(n) { return (B) => { for (let i = 0; i < n; i++) { const c = [0x7a3f2a, 0x2f5a6a, 0x5a4a6a, 0x3a4a3a][i]; B.push((i - (n - 1) / 2) * .62, 0, i % 2 * .16, rnd(i * 3) * .6); B.box(0, 0, 0, .5, .62, .22, c, { pat: 'carpet' }); B.box(0, .62, 0, .2, .04, .04, K); B.box(.12, .3, .115, .12, .08, .008, WH, { no: 'n' }); B.pop(); } }; }
// it's got to be stuck to something
const stand1 = (W, x, y, z, r, h) => { const m = W.part(B => { for (const s of [-1, 1]) B.box(s * .3, 0, -.045, .06, h + .5, .05, 0x3a2f2a); B.box(0, h - .52, -.014, .78, 1.04, .024, 0x6a5238, { pat: 'plank' }); B.box(0, h + .5, -.02, .86, .05, .09, 0x3a2f2a); }); m.position.set(x, y, z); m.rotation.y = r; };
const thing = (W, q, y0) => { const [id, town, x, z, r, st, h = 0] = q, y = y0 + h, parts = []; let on = -1; if (town && h > 1.2 && h < 3) stand1(W, x, y0, z, r, h); reg(W, { id, town, x, y: y + .4, z, n: 4, has: (k) => st[k] !== 0, set(k) { let i = k; while (i > 0 && st[i] === 0) i--; if (i === on) return; if (parts[on]) W.lose(parts[on]); parts[on] = null; on = i; if (st[i]) { const m = parts[i] = W.part(B => { B.push(0, 0, 0, 0); st[i](B); B.pop(); }); m.position.set(x, y, z); m.rotation.y = r; } } }); };

// ---- who's had what done to them. Saved, so it's the same when you come back
const reg = (W, t) => { const e = E().t, k = K4(); t.k = e[t.id] ?? Math.max(0, k - 1); if (t.k > k) t.k = k; t.off = 0; t.set(t.k); (W.turns ||= []).push(t); return t; };
let next = 14; const turnTick = (W, dt) => {
  W.tuT = (W.tuT || 0) + dt; next -= dt; if (W.tuT < .5) return; const step = W.tuT; W.tuT = 0; if (!W.turns) return; const m = RH.me, k = K4(); let b = null;
  for (let i = W.turns.length - 1; i >= 0; i--) { const t = W.turns[i]; if (t.town && t.town !== 'core' && W.towns && !(W.towns[t.town] && W.towns[t.town].st === 2)) { W.turns.splice(i, 1); continue; } const d = hyp(t.x - m.x, t.z - m.z); if (d > 130) continue; if (seen(t.x, t.y, t.z)) { t.off = 0; t.met = 1; } else t.off += step; if (t.k < k && t.off > 1.6 && (!b || !!t.met > !!b.met || t.met === b.met && d < b.d)) { b = t; t.d = d; } }
  if (next > 0 || !b || RH.shot) return; next = 20 + Math.random() * 18; do b.k++; while (b.k < k && !b.has(b.k)); b.set(b.k); b.off = 0; E().t[b.id] = b.k; RH.save();
};

// ================= the flat. It's yours. You'd know
const HOME = [
  // two mugs on the side
  ['hmug', -4.55, .905, .25, 0, [null, (B) => mug(B, 0, R), (B) => { mug(B, 0, R); mug(B, .2, R); }, (B) => { mug(B, 0, R); mug(B, .2, R); B.box(.1, .001, .24, .34, .004, .1, WH); }, (B) => mug(B, .1, WH)]],
  // the hat stand
  ['hstand', 1.35, 0, -2.6, 0, [(B) => stand(B, 0), (B) => stand(B, 1), (B) => stand(B, 1), (B) => stand(B, 2), (B) => stand(B, 3)]],
  // the milk
  ['hmilk', -4.965, 1.42, -.05 - .0, Q, [bill('ACHETER DU LAIT', { w: .26, h: .2, s: .007, c: 0xf2e08a, up: 0 }), bill('ACHETÉ LAIT', { w: .26, h: .2, s: .007, c: 0xf2e08a, up: 0 }), bill('QUI A ACHETÉ|LE LAIT', { w: .26, h: .2, s: .007, c: 0xf2e08a, up: .12 }), bill('NE BOIS PAS|LE LAIT', { w: .26, h: .2, s: .007, c: 0xf2e08a, up: .12 }), bill('IL N’Y A JAMAIS|EU DE LAIT', { w: .26, h: .2, s: .007, c: 0xf2e08a, up: .12 })]],
  // the post
  ['hpost', 3.6, .004, 1.5 + RH.flatD, 0, [post(1), post(3), post(9), post(20), (B) => { post(1)(B); }]],
  // the plant on the sill
  ['hplant', .62, 1.15, -2.86, 0, [(B) => plant(B, .1, 0x7a6a3a), (B) => plant(B, .16, 0x5a8a4a), (B) => plant(B, .3, 0x4a9a5a), (B) => plant(B, .42, 0x3a8a4a, 1), (B) => plant(B, .02, 0x7a6a3a)]],
  // a chair by the bed. In case anybody wants to sit with you
  ['hchair', 1.9, 0, -.5, 0, [null, null, (B) => { B.push(-.1, 0, .5, 1.9); chair(B, 0x6a7a8a); B.pop(); }, (B) => { B.push(.22, 0, .3, 1.6); chair(B, 0x6a7a8a); B.pop(); }, (B) => { B.push(.34, 0, .1, 1.57); chair(B, 0x6a7a8a); B.box(0, .5, -.245, .5, .44, .04, 0xb87a8a); B.blob(.02, .53, .04, .22, .1, .16, 0xb87a8a, { e: .7 }); B.pop(); }]],
  // the calendar
  ['hcal', -4.965, 1.72, -1.98, Q, [cal('19', 0), cal('19', 1), cal('19', 2), cal('19', 3), cal('19', 4)]],
  // slippers. You haven't got any
  ['hslip', 2.36, .004, .55, -.6, [null, (B) => slip(B, 0), (B) => slip(B, .0), (B) => slip(B, PI), (B) => { slip(B, PI); B.push(.55, 0, .1, .2); slip(B, 0); B.pop(); }]]
];
function mug(B, x, c) { B.cyl(x, 0, 0, .05, .11, c, { n: 9 }); B.cyl(x, .111, 0, .042, .002, 0x3a2418, { n: 9 }); B.box(x + .062, .03, 0, .03, .055, .014, c); }
// it's a hat stand. It's got a hat on
function stand(B, k) { const c = k > 1 ? 0xb8c0c8 : 0x5a3a26; B.cyl(0, .03, 0, .024, 1.72, c, { n: 7 }); for (let i = 0; i < (k > 1 ? 5 : 3); i++) { const a = i / (k > 1 ? 5 : 3) * PI * 2 + .4; B.rod([0, .09, 0], [Math.sin(a) * .27, .03, Math.cos(a) * .27], .018, c, { n: 5 }); if (k > 1) B.blob(Math.sin(a) * .27, .03, Math.cos(a) * .27, .05, .06, .05, IR, { e: 1, u: 6, v: 4 }); } for (const s of [-1, 1]) B.rod([0, 1.7, 0], [s * .16, 1.8, 0], .014, c, { n: 5 }); if (k < 3) { B.cyl(.0, 1.76, 0, .17, .016, 0x3a3430, { n: 14 }); B.cyl(0, 1.776, 0, .1, .11, 0x3a3430, { n: 12, taper: .9 }); } if (k === 1) B.box(-.16, 1.0, .02, .2, .7, .06, 0x8a7a5a, { taper: .5 }); if (k > 1) { B.blob(.16, 1.56, 0, .14, .24, .05, 0xd8e8f0, { e: .5 }); B.rod([.16, 1.44, 0], [.16, 1.05, .03], .006, 0xd8e8f0, { n: 4 }); } if (k > 2) B.rod([.16, 1.05, .03], [.5, .62, .4], .006, 0xd8e8f0, { n: 4 }); }
function post(n) { return (B) => { for (let i = 0; i < n; i++) { B.push((rnd(i * 2.3) - .5) * Math.min(.9, n * .12), i * .004, (rnd(i * 4.7) - .5) * Math.min(.6, n * .09), rnd(i) * 6); B.box(0, 0, 0, .24, .003, .16, [WH, 0xe8dcc0, 0xd8e0e8][i % 3], { no: 'd' }); B.box(.08, .004, -.05, .03, .001, .035, i % 4 ? 0x3a6a9a : R, { no: 'd' }); B.pop(); } }; }
function plant(B, h, c, lean = 0) { B.cyl(0, 0, 0, .06, .11, 0xb0603a, { n: 9, taper: 1.25 }); B.cyl(0, .111, 0, .066, .003, 0x3a2a20, { n: 9 }); if (h < .05) { B.cyl(0, .11, 0, .012, .03, c, { n: 5 }); return; } for (let i = 0; i < 6; i++) { B.push(0, .11, 0, lean ? 1.2 + (i - 3) * .16 : i * 1.05, 1, lean ? .7 + i * .06 : .25 + i % 3 * .16); B.box(0, 0, 0, .04, h * (.8 + rnd(i) * .5), .008, c, { taper: .15 }); B.pop(); } }
function slip(B, r) { B.push(0, 0, 0, r); for (const s of [-1, 1]) { B.blob(s * .09, .03, 0, .11, .06, .26, 0x7a5a7a, { e: .7 }); B.blob(s * .09, .06, .05, .11, .07, .13, 0x8a6a8a, { e: .8 }); } B.pop(); }
function cal(d, k) { return (B) => { B.box(0, -.24, .004, .36, .5, .008, WH, { no: 'n' }); B.box(0, .13, .01, .36, .13, .006, R, { no: 'n' }); B.text('NOVEMBRE', 0, .185, .018, Math.min(.0058, .3 / B.measure('NOVEMBRE')), WH, { emi: 0, th: .003 }); for (let i = 0; i < 30; i++) { const x = (i % 7 - 3) * .046, y = .085 - Math.floor(i / 7) * .058, g = i === 18; B.box(x, y - .02, .012, .034, .04, .002, g ? R : 0xd8d0bc, { no: 'n' }); if (!g && (k > 0 && i < 18 && k < 3 || k === 3)) { B.push(x, y, .016, 0, 1, 0, .8); B.box(0, -.022, 0, .006, .044, .001, K, { no: 'n' }); B.pop(); } if (!g && k === 4) B.box(x, y - .02, .015, .034, .04, .002, R, { no: 'n' }); } void d; }; }

// ================= putting them out
RH.CITY.D.push(function eggs(C) { const W = C.W; kn = known(); for (const q of THING) if (q[1] === 'core') thing(W, q, C.fl(q[2], q[3])); signs(W, 'core'); W.tick((dt) => turnTick(W, dt)); for (const f of EG.city) f(C, W); });
for (const id of Object.keys(RH.TOWNS)) if (THING.some(q => q[1] === id) || SIGN.some(q => q[0] === id)) RH.piece(id, (C, W) => { for (const q of THING) if (q[1] === id) thing(W, q, q[7] ? C.fl(q[2], q[3]) : q[6] > 6 ? 0 : C.fl(q[2], q[3])); signs(W, id); });
EG.city = []; EG.thing = thing; EG.reg = reg; EG.bill = bill; EG.board = board; EG.chair = chair; EG.seen = seen; EG.K4 = K4;
{ const b0 = RH.areas.home.build; RH.areas.home.build = function (B, W, s) { b0.call(this, B, W, s); kn = known(); for (const [id, x, y, z, r, st] of HOME) thing(W, [id, 0, x, z, r, st, y], 0); for (const t of W.turns) { t.k = Math.max(t.k, E().t[t.id] ?? Math.max(0, kn - 1)); } W.tick((dt) => turnTick(W, dt)); if (EG.home) EG.home(W, B); }; }

// ================= the forum. It's the same thread. It's always been the same thread
const th = (id, g, l) => { const cur = () => l[Math.min(l.length - 1, kn)]; RH.THREADS && RH.THREADS.push({ id, nu: 1, g, who: 'a', when: () => S().f.city, get s() { return cur()[0]; }, get op() { return cur()[1]; }, get r() { return cur()[2].map(q => q[0] === '#' ? ['r', q.slice(1)] : ['a', q]); } }); };
th('egf1', 'foot', [
  ['du bruit à l’étage du dessus', 'quelqu’un déplace des meubles. à 2 h du matin', ['il est toujours 2 h du matin', 't’as essayé avec un balai', '>>2\nils ont un balai aussi. ils ont répondu', 'j’habite un plain-pied et j’ai pareil']],
  ['du bruit à l’étage du dessus', 'c’est pas des meubles. c’est une seule chaise\nelle va de la fenêtre au lit et elle revient', ['c’est juste marcher en plus compliqué', 'quel étage', 'third', 'je suis au quatrième. j’ai pas de chaise']],
  ['du bruit à l’étage du dessus', 'j’y suis monté voir. y a personne là-haut. y a une chaise', ['elle est près du lit', 'comment tu savais qu’elle était près du lit', 'elle est toujours près du lit', '#c’est chez moi, ça']],
  ['du bruit à l’étage du dessus', 'ça s’est arrêté', ['good', 'c’est bien ou pas', 'ça me manque un peu', 'faudrait que quelqu’un monte']],
  ['du bruit à l’étage du dessus', 'ils sont montés. ils ont fait tellement attention avec la porte\nils ont dit juste une minute et ils se sont assis sur la chaise', ['who', '>>1\nà ton avis', 'est-ce que ça les a entendus', 'continuez à parler. ça aide. c’est écrit dans la brochure']]
]);
th('egf2', 'clock', [
  ['postez le dernier truc que vous avez mangé', 'soup', ['toast', 'soup', 'une tartine, mais dans la soupe', 'un demi-sandwich en 1999', '>>4\nà quoi', '>>5\nc’était la bonne moitié']],
  ['postez le dernier truc que vous avez mangé', 'soup', ['soup', 'de la soupe aussi', 'on a tous mangé de la soupe ?', 'je me souviens pas d’avoir fait les courses']],
  ['postez le dernier truc que vous avez mangé', 'de la soupe. tiède. quelqu’un avait soufflé dessus', ['la mienne aussi', 'qui a soufflé', 'je croyais que c’était moi', 'quelqu’un a déjà vu une cuillère. une seule fois']],
  ['postez le dernier truc que vous avez mangé', 'je sens plus le goût. j’entends la cuillère', ['>>1\narrête', 'je l’entends maintenant', 'merci, maintenant on l’entend tous']],
  ['postez le dernier truc que vous avez mangé', 'c’est passé par un tube. c’est très pratique', ['nice', 'ça fait moins de vaisselle', '#quel tube', '>>3\nc’est rien va. mange quelque chose']]
]);
th('egf3', 'pigeon', [
  ['j’ai recompté les pigeons', 'eleven', ['onze ici', 'eleven', 'moi douze mais y en avait un c’était un gant', '>>3\ncompte le gant']],
  ['j’ai recompté les pigeons', 'toujours onze. c’est onze depuis le début\nj’en ai vu mourir deux', ['ils tournent', 'comme des pneus', 'les miens me regardent chacun leur tour']],
  ['j’ai recompté les pigeons', 'onze. il leur manque à tous la même patte', ['laquelle', 'la gauche', 'c’est comme ça qu’on sait de quel côté est le lit', 'de quel côté est le QUOI']],
  ['j’ai recompté les pigeons', 'ten', ['dix ici', 'ten', 'oh non', 'qui avait la fenêtre ouverte']],
  ['j’ai recompté les pigeons', 'c’est pas un fil. c’est pas des pigeons\nça avance, et puis y en a un qui monte', ['tant que ça continue de monter', 'compte pour nous', '#eleven', 'good. again']]
]);
th('egf4', 'you', [
  ['quelqu’un connaît white_rabbit en vrai', 'j’ai l’impression que oui', ['personne connaît personne en vrai', 'on me doit une échelle, de ce côté-là', 'quelqu’un de bien. sent la ficelle']],
  ['quelqu’un connaît white_rabbit en vrai', 'croisé sur elm street. m’a rien dit. j’ai répondu « rien »', ['il m’est arrivé la même chose demain', 'toujours l’air de se rappeler un truc à l’instant']],
  ['quelqu’un connaît white_rabbit en vrai', 'moi avant oui. du sucre partout, dans tout. ça en prenait', ['prenait ?', 'prend. je voulais dire prend', 'on a qu’à tous dire prend']],
  ['sujet pour dire du bien de white_rabbit', 'qu’est-ce qu’on a ri quand même', ['ah ça oui', 'vous vous rappelez le cheval', 'ce sujet lui aurait tellement plu', '#je suis là', 'c’est comme si on était encore tous ensemble']],
  ['si quelqu’un veut dire un mot à white_rabbit', 'chacun son tour. ils ont dit qu’on peut toucher la main', ['ton échelle est toujours dans mon entrée. rien ne presse', 'je t’ai gardé ta place', '#allô ?', 'vous avez vu ça. le doigt a bougé', 'écris autre chose. vite. encore']]
]);

// ================= the phone. Whoever it is, they've got your number
const TX = [
  [0, 'INCONNU', 'c’est le plombier ?'], [0, 'VOTRE OPÉRATEUR', 'Vous avez utilisé 0 minute. Vous avez utilisé 0 minute. Vous avez utilisé 0 minute.'],
  [1, 'INCONNU', 'pardon de vous déranger encore. ce n’est VRAIMENT pas le plombier ?'], [1, 'VOTRE OPÉRATEUR', 'Il vous reste 1 minute. C’est celle-ci.'],
  [2, 'INCONNU', 'ici le plombier. on a eu un message de vous'], [2, 'YOU', 'ne réponds pas à celui-ci. moi j’ai répondu, et voilà'],
  [3, 'INCONNU', 'c’est la fuite. elle s’est arrêtée. je me suis dit que ça vous intéresserait'], [3, 'VOTRE OPÉRATEUR', 'Merci d’avoir été client chez nous.'],
  [4, 'INCONNU', 'on l’a rouverte. quelqu’un l’a demandé. c’était dit si poliment'], [4, 'YOU', 'j’ai réchauffé ton côté']
];
TX.forEach(([k, f, t], i) => RH.text('eg' + i, f, (s) => s.f.city && kn >= k && (!i || s.t === undefined || !!E().n.min && E().n.min > 6 + i * 5), t));

// ================= now and then. Never twice in ten minutes, and never when you're busy
const near = (W, a, b, f) => { const m = RH.me; let o = null, d0 = b; for (const n of W.npcs) { if (!n.on || n.gone || !n.J.aR) continue; const d = hyp(n.x - m.x, n.z - m.z); if (d > a && d < d0 && Math.abs(n.y - m.y) < 2 && (!f || f(n))) { o = n; d0 = d; } } return o; };
const Eu = new T.Euler(), arm = (J, u, t) => { if (!J.aR) return; J.aR.quaternion.setFromEuler(Eu.set(-.3 * u, 0, 2.5 * u)); if (J.fR) J.fR.quaternion.setFromEuler(Eu.set(-.35 * u, 0, Math.sin(t * 9) * .42 * u)); };
const RARE = {
  // they wave. So do you. You hadn't meant to
  wave: (W) => { const n = near(W, 4, 15, (q) => seen(q.x, q.y + 1.4, q.z)); if (!n || RH.me.pose) return null; let t = 0; const b0 = n.base; return (dt) => { t += dt; n.base = n.face = Math.atan2(RH.me.x - n.x, RH.me.z - n.z); const e = (a, b) => clamp((t - a) / .35) * (1 - clamp((t - b) / .4)); arm(n.J, e(.6, 3), t); const m = RH.me, u = e(1.7, 3); if (u > 0 && hyp(m.vx, m.vz) < 1) arm(m.J, u, t); if (t < 3.6) return false; n.base = b0; return true; }; },
  // everybody stops for a second. Then nobody did
  stop: (W) => { if (W.npcs.filter(n => n.on && hyp(n.x - RH.me.x, n.z - RH.me.z) < 28).length < 3) return null; const l = W.npcs.filter(n => n.on), p = l.map(n => [n.x, n.z, n.face]); let t = 0; for (const n of l) n.J.eg0 = 1; RH.audio.still = 1; if (RH.music) RH.music.duck(0, 1300); return (dt) => { t += dt; l.forEach((n, i) => { [n.x, n.z, n.face] = p[i]; n.J.root.position.x = n.x; n.J.root.position.z = n.z; }); if (t < 1.05) return false; for (const n of l) n.J.eg0 = 0; RH.audio.still = 0; return true; }; },
  // it's for you. It's from you
  ring: (W) => { if (W.id !== 'city' || W.ringing || !W.phones) return null; const L = E().l || []; if (L.length < 3) return null; const m = RH.me, q = W.phones.filter(p => hyp(p.x - m.x, p.z - m.z) < 34 && Math.abs(p.y - m.y) < 3).sort((a, b) => hyp(a.x - m.x, a.z - m.z) - hyp(b.x - m.x, b.z - m.z))[0]; if (!q) return null; W.ringing = q; q.eg = 1; let t = 0, r = 0; return (dt) => { if (W.ringing !== q) return true; t += dt; if (t > r) { r += 2.2; fx('ring'); } if (t > 24) { W.ringing = null; q.eg = 0; return true; } return false; }; },
  // you stop. They stop. They're a bit late
  steps: () => { const m = RH.me; if (hyp(m.vx, m.vz) < 3) return null; let t = 0, n = 0; return (dt) => { t += dt; if (!n) { if (hyp(m.vx, m.vz) < .4) { n = 1; t = 0; } else return t > 40; } if (n < 4 && t > n * .34) { n++; fx('foot'); } return n >= 4; }; },
  // from the inside
  knock: (W) => { const m = RH.me, d = W.doors.find(o => o.to && hyp(o.x - m.x, o.z - m.z) < 5) || (W.def.inside ? W.doors[0] : null); if (!d) return null; let t = 0, n = 0; return (dt) => { t += dt; if (n < 3 && t > n * .42) { n++; fx('knock'); } return n >= 3; }; },
  text: () => { if (!RH.phone || !RH.phone.push) return null; const l = ['tu montes ?', 'j’ai entendu tes pas dans l’escalier. ça va aller', 't’avais laissé la lumière alors je me suis assis dedans']; RH.phone.push('YOU', l[count('rt') % l.length]); return () => true; },
  // it all goes quiet, and you can hear one thing
  hush: () => { let t = 0; RH.audio.still = 1; if (RH.music) RH.music.duck(0, 4200); return (dt) => { const a = Math.floor(t / 1.1); t += dt; if (Math.floor(t / 1.1) !== a) fx('tick'); if (t < 4.2) return false; RH.audio.still = 0; return true; }; }
};
{ const p0 = RH.pose; RH.pose = (J, ...a) => { if (J.eg0) return; return p0(J, ...a); }; }
{ const a0 = RH.dread.answer; RH.dread.answer = (W, q) => { if (!q.eg) return a0(W, q); q.eg = 0; return RH.scene(async () => { W.ringing = null; RH.me.face = Math.atan2(q.bx - q.x, q.bz - q.z); fx('tap'); await RH.wait(500); const l = (E().l || []).splice(0, 2); for (const s of l) await tell(['UNE VOIX: ' + s, '*C’est ta voix. Tu te souviens de l’avoir dit.'].join('|')); fx('ringoff'); }); }; }
// what you've said, so somebody can say it back
{ const s0 = RH.ui.say; let last = 0; RH.ui.say = function (who, w) { if (who === 'YOU' && typeof w === 'string' && w.length > 12 && w.length < 90 && RH.S && RH.W && performance.now() - last > 9e4) { last = performance.now(); const l = E().l ||= []; if (!l.includes(w)) { l.push(w); if (l.length > 9) l.shift(); } } return s0.apply(this, arguments); }; }
let rare = null, rT = 420, gap = 0, W1 = null; const scare = EG.scare = (s) => { gap = Math.max(gap, s); }; EG.quiet = () => !rare && gap <= 0;
// one fright at a time. If something else has just had a go (the future's, the dark's, the end of a job), leave it alone for a bit
{ const A = RH.audio, f0 = A.fx; A.fx = function (n) { if (n === 'sting' || n === 'scream') scare(120); else if (n === 'whisper' || n === 'near') scare(8); return f0.apply(this, arguments); }; const F = RH.FU; if (F) { const s0 = F.set, c0 = F.cheer; F.set = function () { scare(120); return s0.apply(this, arguments); }; if (c0) F.cheer = function () { const r = c0.apply(this, arguments); if (r) scare(120); return r; }; } }
const calm = (W) => gap <= 0 && !(W.evs || []).some(q => q.k !== 'signs' && q.k !== 'lies') && !RH.busy() && !RH.shot && !(RH.jobs && RH.jobs.active()) && !W.foes.some(f => f.state !== 'down' && hyp(f.x - RH.me.x, f.z - RH.me.z) < 30) && !RH.police.hunting() && !(RH.phone && RH.phone.ringing && RH.phone.ringing()) && !W.def.fly && !RH.me.lad;
const rareTick = (dt, W) => { gap -= dt; if (W !== W1) { W1 = W; scare(60); } if (RH.jobs && RH.jobs.active()) scare(90); if (rare) { if (rare.W !== W || !RH.shot && rare.f(dt)) { if (rare.W !== W) RH.audio.still = 0; rare = null; } return; } if (kn < 3) return; rT -= dt; if (rT > 0 || !calm(W)) return; const l = Object.keys(RARE).filter(k => k !== E().r), id = l[Math.floor(Math.random() * l.length)], f = RARE[id](W); if (!f) { rT = 9; return; } E().r = id; rT = 600 + Math.random() * 420; rare = { W, f, id }; W.et = Math.max(W.et || 0, 45); };
EG.rare = (id) => { const f = RARE[id](RH.W); if (f) rare = { W: RH.W, f, id }; return !!f; }; EG.RARE = RARE; EG.THING = THING; EG.SIGN = SIGN; EG.HOME = HOME;

// ================= every frame, wherever you are
let min = 0; { const t0 = RH.dread.tick; RH.dread.tick = (dt, W) => { t0(dt, W); if (!W || !W.def || W.id === 'title' || !RH.S) return; if ((kt -= dt) <= 0) { kt = 1; kn = known(); if ((min += 1) >= 60) { min = 0; count('min'); } } rareTick(dt, W); for (const f of EG.ticks) f(dt, W); }; }
EG.ticks = [];

// the count. There's a row of them under the map already, and nobody ever finishes those either
{ const m0 = RH.ui.map; RH.ui.map = (...a) => { const r = m0(...a), f = document.querySelector('#map .foot'); if (f) { const e = document.createElement('span'), n = ST.found() + Object.keys(E().f).length; e.innerHTML = `<b>${n}/?</b> choses que personne n’était censé trouver`; if (n) f.append(e); } return r; }; }
})();
