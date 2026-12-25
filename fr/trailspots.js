// Where the evidence is: out in the open, with something behind it, and a way to walk there. [key, x, z, which way it faces, what kind (js/trailkinds.js)]
(() => {
const PI = Math.PI;
const P = {
  street: [['str2', 40.3, 54.4, 1.57, 'wall'], ['str3', 51.7, 19.2, -1.57, 'tellys'], ['str4', -13.9, 54.8, 1.57, 'stall']],
  wave: [['wav1', 41.3, -96.6, 0, 'dish'], ['wav2', 28.7, -103.2, 1.57, 'tent'], ['wav3', 68.2, -71.1, 3.14, 'mirrors'], ['wav4', 51.1, -63.2, -1.57, 'feet'], ['wav5', 86.3, -68.8, 1.57, 'fridge']],
  metro: [['met1', 3.9, -61, -1.57, 'booth'], ['met2', 9, -116.3, 0, 'crossing'], ['met3', -19.2, -67, 3.14, 'shoes'], ['met4', -6.3, -49, 1.57, 'scopes']],
  mall: [['mal1', 55, -27.7, 3.14, 'gloves'], ['mal2', 77, -26.2, 3.14, 'dummies'], ['mal3', 51.5, -43.4, -1.57, 'trolleys'], ['mal5', 50, -9, -1.57, 'strong']],
  airport: [['air2', -23.7, 70.1, 0, 'cages'], ['air3', 31.5, 87.9, 3.14, 'steps'], ['air4', -17.2, 79.9, 3.14, 'cases'], ['air5', -2, 106.4, 0, 'stop']],
  office: [['off1', 80.8, 7.8, 3.14, 'desk'], ['off2', 85.6, 25.5, 0, 'piano'], ['off3', 76.9, -40, 0, 'lift'], ['off4', 103.2, 4.1, 3.14, 'bath'], ['off5', 98.5, -32, -1.57, 'watch']],
  server: [['ser2', 98.3, 37, -1.57, 'servers'], ['ser3', 85.3, 53.7, 1.57, 'here'], ['ser4', 115, -37.3, 3.14, 'scopes']],
  clock: [['clo1', -26.3, -46.8, 0, 'clocks'], ['clo2', -36.9, -64, -1.57, 'rugs']],
  lab: [['lab1', -54.6, -37, 0, 'jars'], ['lab2', -61, -68.3, 3.14, 'dentist'], ['lab3', -59.6, -22.8, 3.14, 'grow'], ['lab4', -78.1, -54.1, -1.57, 'washing'], ['lab5', -73, -23.7, 3.14, 'sofa']],
  lobby: [['lob2', 106.5, 65, -1.57, 'robes'], ['lob3', 64.6, 31.6, -1.57, 'robe'], ['lob4', 50.6, 49, -1.57, 'lamps'], ['lob5', 42, 40.2, 1.57, 'party']],
  dig: [['dig1', 108.5, 79.5, 4.71, 'hole'], ['dig2', 46.2, 82.9, 3.14, 'fire'], ['dig4', 88.8, 83.2, 3.14, 'scare'], ['dig5', 88.9, 102, 1.57, 'stall']],
  sea: [['sea2', 97.9, -20, -1.57, 'boat'], ['sea3', 88.1, -50.1, 0, 'bed'], ['sea4', 98.7, -64, -1.57, 'phones'], ['sea5', 97.2, 53.3, 0, 'dinner']],
  grove: [['gro1', -120.9, 7, 4.71, 'toads'], ['gro2', -86.1, -12.6, 3.14, 'house'], ['gro3', -106.8, -41.1, 0, 'gnomes'], ['gro4', -107.3, 7.3, 3.14, 'tent'], ['gro5', -75.1, 13.8, 3.14, 'bath']],
  studio: [['stu1', -74.4, 70.5, 0, 'cinema'], ['stu4', -96, 76.4, 3.14, 'moonset']],
  ward: [['war2', 0.9, -89.3, 3.14, 'xray'], ['war3', -6.4, -63.8, 1.57, 'ward'], ['war4', -40.6, -42.2, -1.57, 'phones'], ['war5', 5.9, -39.6, -1.57, 'puppets']],
  crypt: [['cry1', -74.9, 85.2, 0, 'coffin'], ['cry2', -95.9, 41.8, 1.57, 'angels'], ['cry3', -49.9, 42.3, 1.57, 'shrine'], ['cry4', -117.4, 39.4, -1.57, 'fire'], ['cry5', -49.8, 24.2, 1.57, 'prams']],
  nick: [['nic2', 86.6, 69.4, 0, 'tape'], ['nic4', 107.1, 89.7, 3.14, 'lineup'], ['nic5', 67.3, 69.6, 1.57, 'wall']],
  mdfair: [['mdf1', -32, 105, -1.57, 'van'], ['mdf2', -5, 69.1, 1.57, 'ducks'], ['mdf3', 9.9, 36.7, 3.14, 'strong'], ['mdf4', -4.2, 89, 1.57, 'horse'], ['mdf5', -37.6, 70.5, 0, 'tellys']],
  hngame: [['hng1', 6.9, 107.4, 0, 'here'], ['hng2', -18.4, 107.4, 0, 'claw'], ['hng3', 34.7, 71.2, 0, 'dummies']],
  hnfar: [['hnf1', 57.6, -111.7, 3.14, 'horns'], ['hnf2', 59.1, -86.2, 1.57, 'stall'], ['hnf3', -28.8, -123.6, 1.57, 'snow'], ['hnf4', 26.5, -126.6, 0, 'sofa'], ['hnf5', 26.4, -140.3, 3.14, 'grow']],
  hnrug: [['hnr1', -76.4, -4.5, 1.57, 'here'], ['hnr2', -73.4, -47.2, 3.14, 'lamps'], ['hnr3', -76.4, 21.2, 1.57, 'rugs'], ['hnr4', -60.7, 52.9, 0, 'booth'], ['hnr5', -78.4, -68.5, 3.14, 'mirrors']]
};
for (const set in P) for (const [k, x, z, r, v] of P[set]) RH.spot(k, 'city', x, z, r, v, { set });
// the first three leads: always the same places, and nobody else's evidence goes there. Round the corner, down the road, and over your own head
RH.spot('roof', 'city', -37.9, 50.2, PI, 'deck', { set: 'street', y: 17.1, c: 0xf2c230 });
RH.TRAIL.fixed = { pig: { 0: 'str4', 1: 'air2', 2: 'roof' }, grave: { 0: 'cry1', 2: 'cry3' }, mcdrop: { 0: 'met3', 1: 'mal2', 2: 'str3' } };
for (const t of Object.values(RH.TRAIL.fixed)) for (const k of Object.values(t)) RH.TRAIL.pool[k].only = 1;

// ---- and every place has a way in that isn't on the front of it. Under a rug, or behind a picture, in somebody else's room (js/eggs.js)
const HID = [
  ['street', 'in_nite', 'paint', [1.6, 0, -6.48, 0], 'Il y a un tunnel derrière. Avec un réverbère dedans.'], ['wave', 'in_barber', 'rug', [.4, 0, 1.2, 0], 'Une trappe, avec beaucoup de cheveux dessus. Elle fredonne.'], ['metro', 'in_cmgar', 'rug', [-3.2, 0, 1.6, 0], 'On entend un train. On l’annonce à personne.'],
  ['mall', 'in_museum', 'rug', [3.2, 0, 1.6, 0], 'Une trappe. Une petite pancarte dit MERCI DE VOTRE VISITE.'], ['airport', 'in_marks', 'rug', [-6, 0, .8, 0], 'Une trappe, avec une étiquette de bagage. L’étiquette est à ton nom.'], ['office', 'in_situp', 'rug', [-7.6, 0, 3.6, 0], 'Une trappe. Quelqu’un tape à la machine, en dessous.'],
  ['server', 'in_night', 'paint', [-8.88, 0, 1.6, 1.57], 'C’est tiède derrière, et ça expire.'], ['clock', 'in_polcount', 'paint', [-10.88, .42, 5.2, 1.57], 'Le mur fait tic-tac. Il y a un passage.'], ['lab', 'in_drip', 'paint', [6.38, 0, 4, -1.57], 'Il y a un couloir derrière. Ça sent la menthe, et ce que la menthe doit cacher.'],
  ['ward', 'in_drip', 'rug', [3.6, 0, 3.6, 0], 'Une trappe. Les heures de visite sont affichées à l’intérieur.'], ['lobby', 'in_skin', 'paint', [4.4, 0, -6.88, 0], 'Il y a une très belle moquette, qui s’enfonce dans le noir.'], ['dig', 'in_keys', 'rug', [-.8, 0, 3.6, 0], 'Ce n’est pas une trappe. C’est juste un trou. Il a été creusé très proprement, de l’autre côté.'],
  ['sea', 'in_fish', 'rug', [3.6, 0, 1.6, 0], 'Une trappe. L’eau arrive presque au bord.'], ['grove', 'in_ph5', 'rug', [0, 0, 0, 0], 'Une trappe, avec des racines qui sortent tout autour.'], ['studio', 'in_pawn', 'paint', [6.88, 0, 4, -1.57], 'C’est l’envers d’un décor. Quelqu’un a écrit TON CÔTÉ dessus.'],
  ['crypt', 'in_chhall', 'rug', [2, 0, 2.8, 0], 'C’est une pierre tombale. Elle est à plat ventre. Elle s’ouvre.'], ['nick', 'in_lowkey', 'paint', [-1.2, 0, -6.88, 0], 'Quelqu’un a creusé un trou à la cuillère. La cuillère est encore là.'], ['mdfair', 'in_chshop', 'paint', [-4.48, 0, -2, 1.57], 'On entend une fête foraine, très loin. Ça ne vient pas de dehors.'],
  ['hngame', 'in_dells', 'rug', [-1.2, 0, -2.4, 0], 'Une trappe. Il y a écrit INSÉRER UNE PIÈCE. Tu n’en fais rien.'], ['hnrug', 'in_mothers', 'rug', [-.4, 0, -.8, 0], 'Il y a un tapis sous le tapis.']
];
if (RH.hide1) for (const [set, a, k, at, t] of HID) try { RH.hide1(a, [{ id: 'tr_' + set, k, at, ...(k === 'rug' ? { w: 2.2, d: 2.3 } : {}), f: { t: '*' + t, go: () => RH.goDown(set, 'hid') } }]); } catch (e) { console.warn('trail', set, e); }
})();
