// Where the evidence is: out in the open, with something behind it, and a way to walk there. [key, x, z, which way it faces, what kind (js/trailkinds.js)]
(() => {
const PI = Math.PI;
const P = {
  street: [['str2', 40.3, 54.4, 1.57, 'wall'], ['str3', 51.7, 19.2, -1.57, 'tellys'], ['str4', -8.4, 51.9, 0, 'stall']],
  wave: [['wav1', 44.8, -96.1, 0, 'watch'], ['wav2', 28.7, -103.2, 1.57, 'tent'], ['wav3', 67.2, -71.1, 3.14, 'grow'], ['wav4', 52.1, -63.2, -1.57, 'here'], ['wav5', 86.3, -68.8, 1.57, 'shrine']],
  metro: [['met1', 5.9, -61, -1.57, 'wall'], ['met2', 9, -116.3, 0, 'tellys'], ['met3', -18.2, -66.5, 3.14, 'stall'], ['met4', -6.3, -49, 1.57, 'watch']],
  mall: [['mal1', 57, -25.7, 3.14, 'grow'], ['mal2', 77, -25.7, 3.14, 'here'], ['mal3', 51.5, -43.4, -1.57, 'shrine'], ['mal5', 51.5, -9, -1.57, 'tellys']],
  airport: [['air2', -30.8, 56.7, 3.14, 'watch'], ['air3', 30, 87.9, 3.14, 'tent'], ['air4', -17.2, 79.9, 3.14, 'grow'], ['air5', -6, 106.9, 0, 'here']],
  office: [['off1', 84.8, 7.3, 3.14, 'shrine'], ['off2', 85.6, 25.5, 0, 'wall'], ['off3', 74.4, -46.5, 0, 'tellys'], ['off4', 103.2, 4.1, 3.14, 'stall'], ['off5', 98.5, -32, -1.57, 'watch']],
  server: [['ser2', 98.3, 37, -1.57, 'grow'], ['ser3', 85.3, 52.2, 1.57, 'here'], ['ser4', 115, -37.3, 3.14, 'shrine']],
  clock: [['clo1', -25.8, -47.3, 0, 'tellys'], ['clo2', -36.9, -64, -1.57, 'stall']],
  lab: [['lab1', -58.6, -41.5, 0, 'tent'], ['lab2', -57, -68.5, 3.14, 'grow'], ['lab3', -54.7, -22.2, 1.57, 'here'], ['lab4', -76.1, -56.6, -1.57, 'shrine'], ['lab5', -73, -23.7, 3.14, 'wall']],
  lobby: [['lob2', 106.5, 65, -1.57, 'stall'], ['lob3', 64.1, 26.6, -1.57, 'watch'], ['lob4', 52.1, 49, -1.57, 'tent'], ['lob5', 41.5, 40.2, 1.57, 'grow']],
  dig: [['dig1', 117.6, 86.1, 3.14, 'here'], ['dig2', 48.7, 86, 1.57, 'shrine'], ['dig4', 88.8, 83.7, 3.14, 'tellys'], ['dig5', 87.9, 102, 1.57, 'stall']],
  sea: [['sea2', 97.9, -20, -1.57, 'tent'], ['sea3', 86.6, -52.1, 0, 'grow'], ['sea4', 98.7, -64, -1.57, 'here'], ['sea5', 98.5, 52, 1.57, 'shrine']],
  grove: [['gro1', -125, 8.5, 3.14, 'wall'], ['gro2', -86.6, -9.1, 3.14, 'tellys'], ['gro3', -105.8, -46.1, 0, 'stall'], ['gro4', -105.8, 9.3, 3.14, 'watch'], ['gro5', -78.6, 13.3, 3.14, 'tent']],
  studio: [['stu1', -74.4, 68.5, 0, 'grow'], ['stu4', -100, 75.9, 3.14, 'wall']],
  ward: [['war2', 0.9, -89.3, 3.14, 'watch'], ['war3', -6.4, -63.8, 1.57, 'tent'], ['war4', -40.6, -42.2, -1.57, 'grow'], ['war5', 7.4, -40.6, -1.57, 'here']],
  crypt: [['cry1', -79.4, 85.7, 0, 'shrine'], ['cry2', -97.9, 41.8, 1.57, 'wall'], ['cry3', -53.9, 41.8, 1.57, 'tellys'], ['cry4', -116.9, 43.4, -1.57, 'stall'], ['cry5', -53.8, 22.7, 3.14, 'watch']],
  nick: [['nic2', 86.6, 67.9, 0, 'grow'], ['nic4', 102.6, 90.5, 3.14, 'shrine'], ['nic5', 67.3, 69.6, 1.57, 'wall']],
  mdfair: [['mdf1', -32, 105, -1.57, 'tellys'], ['mdf2', -5, 66.6, 1.57, 'stall'], ['mdf3', -3.4, 40.2, 1.57, 'watch'], ['mdf4', -4.2, 89, 1.57, 'tent'], ['mdf5', -36.1, 70.5, 0, 'grow']],
  hngame: [['hng1', 6.4, 106.9, 0, 'here'], ['hng2', -18.4, 106.9, 0, 'shrine'], ['hng3', 31.2, 56.7, 3.14, 'wall']],
  hnfar: [['hnf1', 57.6, -111.7, 3.14, 'tellys'], ['hnf2', 59.1, -86.2, 1.57, 'stall'], ['hnf3', -18.4, -116.7, 0, 'watch'], ['hnf4', 39.2, -116.7, 0, 'tent'], ['hnf5', 42.3, -134.2, 1.57, 'grow']],
  hnrug: [['hnr1', -67.9, -4.6, -1.57, 'here'], ['hnr2', -70.4, -43.7, 3.14, 'shrine'], ['hnr3', -72.9, 24.2, 1.57, 'wall'], ['hnr4', -59.2, 52.9, 0, 'tellys'], ['hnr5', -78.4, -68.5, 3.14, 'stall']]
};
for (const set in P) for (const [k, x, z, r, v] of P[set]) RH.spot(k, 'city', x, z, r, v, { set });
// the first three leads: always the same places, and nobody else's evidence goes there. West, east, and over your own head
RH.spot('roof', 'city', -26.6, 43.2, -PI / 2, 'watch', { set: 'street', y: 17.1, c: 0xf2c230 });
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
if (RH.hide1) for (const [set, a, k, at, t] of HID) try { RH.hide1(a, [{ id: 'tr_' + set, k, at, ...(k === 'rug' ? { w: 2.2, d: 2.3 } : {}), f: { t: '*' + t, go: 'set:' + set } }]); } catch (e) { console.warn('trail', set, e); }
})();
