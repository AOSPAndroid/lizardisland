// The rabbit. It knows what you ought to be doing next, and where, and it's prepared to walk there with you. Nobody else can see it.
//   RH.rabbit.next(S) -> { ch, id, place: { a, x, y, z } or null, words, why, mine }     the one answer to "what now". The line at the top,
//   the marker, the map, the phone and the threads all ask here, so they can't disagree.
//   The story goes in order: the first chapter that isn't done, and the first thing in it that isn't.
//   If you pick something else to do (a job, a thread, a mark on the map), that comes first and it waits. RH.rabbit.back() is one tap, and it's off again.
//   S.rb = { p: what you picked ('j:job' or 't:thread'), met: you've met it, n: how many people have asked }     S.opt.rabbit: 2 all of it, 1 only the head, 0 neither
(() => {
const T = THREE, G = RH.gfx, C = RH.CITY, me = RH.me, TR = RH.TRAIL, GD = RH.guide, ui = RH.ui, { clamp, lerp, damp } = RH, PI = Math.PI, hyp = Math.hypot, S = () => RH.S, rb = () => S().rb ||= {}, fx = (k) => RH.audio.fx(k);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ================= what next
const at = (a, x, y, z, o) => ({ a, x, y, z, ...o }), city = (x, y, z, o) => at('city', x, y, z, o), HOME = city(-30, C.PV, 38.1, { dr: 1 }), HER = city(-17.05, C.PV, 38.2, { dr: 1 }), BED = at('home', 2.1, 0, .1);
const j = (id) => { const q = (S().jobs || {})[id]; return q ? q.i : null; }, past = (id, i) => j(id) === -1 || j(id) !== null && j(id) > i;
// a step of a job knows where it is, if you're in the right place to be asked
const step = (id, or) => () => { const W = RH.W, q = RH.JOBS[id], s = q && q.steps[j(id)]; try { const p = W.id === 'city' && s && (s.goal ? s.goal(W, { data: S().jobs[id].d || {} }) : s.at); if (p) return city(p[0], p[1], p[2]); } catch (e) { } return or; };
const says = (id, w) => () => (RH.jobs.live(id) ? RH.jobs.text(id) : '') || w;
let held = null; // the same bit of evidence till you've got it, not whichever's nearest this second
const trail = () => {
  const s = S(), W = RH.W, l = Object.values(s.nodes).filter(n => !RH.proved(n)), c = RH.cur(), d = (n) => { const p = TR.spotOf(n); return p ? hyp(p.x - me.x, p.z - me.z) + (p.a === W.id ? 0 : 200) : 500; };
  const n = c && !RH.proved(c) ? c : l.sort((a, b) => RH.shots(b).length - RH.shots(a).length || d(a) - d(b))[0]; if (!n) return { id: 'look', place: at('home', -2.9, 0, -1.3), words: 'Tu as tout prouvé. Rentre voir ce qu’il y a de neuf.', why: 'Il y a toujours quelqu’un qui poste.' };
  const o = { thread: n.id, why: RH.theory(n).s };
  if (RH.shots(n).length > 1) { if (!RH.hub()) return { ...o, id: 'home', place: at('home', 2.3, 0, -1.6), words: W.id !== 'city' && RH.flown(W) ? 'Ça fait deux. Rentre en avion et punaise-les.' : 'Ça fait deux. Ramène-les et punaise-les.' }; const b = W.id !== 'home' && W.doors.find(q => q.label === 'LE TABLEAU'); return { ...o, id: 'pin', place: b ? at(W.id, b.x, b.y || 0, b.z) : at('home', 2.3, 0, -1.6), words: 'Le tableau. Relie l’une à l’autre.' }; }
  if (W.nodeId === n.id) { const p = W.pins.filter(p => p.id && String(p.id).startsWith(n.id + ':') && !s.clues[p.id]).sort((a, b) => hyp(a.x - me.x, a.z - me.z) - hyp(b.x - me.x, b.z - me.z))[0]; if (p) return { ...o, id: 'evidence', place: at(W.id, p.x, W.ground(p.x, p.y, p.z), p.z), words: TR.inside(n) }; }
  let k = held && held.n === n.id && n.at && n.at[held.i] === held.k && !s.clues[n.id + ':' + held.i] ? held : null; if (!k) { const p = TR.spotOf(n), i = p && Object.keys(n.at).find(i => n.at[i] === p.id); k = held = p ? { n: n.id, i, k: p.id } : null; }
  const p = k && TR.pool[k.k]; if (p) return { ...o, id: 'evidence', place: at(p.a, p.x, p.y ?? (p.a === 'city' ? Math.max(0, C.floor(p.x, p.z)) : p.a === 'under' ? W.id === 'under' ? W.ground(p.x, -4, p.z) : -9 : 0), p.z), words: `Photograph the proof. ${TR.where(p.x, p.z, p.a)}. ${RH.shots(n).length} of 2.` };
  const q0 = RH.spotFor(RH.theory(n).set), q = q0 !== RH.SPOT.fly ? q0 : RH.flyTo(RH.theory(n).set) ? TR.flyAt() : null; return { ...o, id: 'evidence', place: q ? city(q.x, q.y ?? Math.max(0, C.floor(q.x, q.z)), q.z, { dr: 1 }) : null, words: TR.next(n) || 'La suite est loin d’ici.' };
};
// chapter, is it done, and its steps: [what, is it done, where, what to say about it, why]. No place: leave them alone, it's a moment
const been = () => !!((S().fu || {}).t1 || ((S().ti || {}).seen || {}).a2207), chased = (f) => f.state === 'walk' && !f.dead && hyp(f.x - me.x, f.z - me.z) < 30, f = () => S().f, IRIS = 'Elle a coupé au milieu d’un mot.', SPINE = [
  ['iris', () => !!S().vx && S().vx.b > 0, [
    ['mirror', () => f().up, null, ''],
    ['tv', () => f().vx_tv || f().phone, at('home', 1.38, 0, -1.62), 'La télé est allumée. Éteins-la.', 'Tu ne l’avais pas allumée.'],
    ['pc', () => f().phone, at('home', -2.9, 0, -1.3), 'Ton ordinateur. 5chan l’a vu aussi.', IRIS],
    ['herdoor', () => RH.W.id === 'voxflat', HER, 'Chez Iris. La porte rouge, près du Café de Nuit.', IRIS],
    ['upstairs', () => past('vxflat', 1), at('voxflat', 7, 3, -2.2), 'Monte chez elle. Il y a déjà quelqu’un.', IRIS],
    ['herwall', () => past('vxflat', 2), at('voxflat', 0, 3, -5.4), 'Son mur. Regarde ce qu’il décrochait.', IRIS],
    ['box', () => past('vxflat', 3), at('voxflat', 1.4, 6, -10.8), 'En haut de l’échelle. Pas de pigeon dans la boîte onze.', IRIS],
    ['getout', () => past('vxflat', 4), at('voxflat', 4.9, 6, -10.9), 'Sors. La fenêtre, là-haut.', 'Il est revenu chercher le reste.']]],
  ['signs', () => f().signs, [
    ['first', () => RH.truths() >= 1, trail],
    ['man', () => j('signs') !== null, city(-54, .52, 25.4), 'Un aveugle qui crie, sur une caisse. Près du parc.', 'Il sait ce qui est écrit dessous.']]],
  ['mast', () => f().sigoff, [
    ['hoardings', () => past('signs', 0), step('signs', city(-25.2, .1, 57.8)), says('signs', 'Maintiens VOIR et lis trois panneaux.'), 'C’est écrit partout.'],
    ['moz', () => past('signs', 1), city(-3, 0, 53.2), 'Montre à Moz. Derrière les boutiques, Elm Street.', 'Il faut le dire à quelqu’un. C’est le plus près.'],
    ['boxes', () => past('signs', 2), step('signs', city(36.6, 8.1, 42.6)), () => `Un boîtier sur un toit, qui bourdonne. Casse-le. ${(((S().jobs.signs || {}).d || {}).b || []).reduce((a, b) => a + b, 0)} sur 3.`, 'Ils se le font passer.'],
    ['pull', () => past('signs', 3), city(60, 34, -108.4), 'Le mât, sur la colline. Grimpe. Arrache un truc.', 'Tout vient de là.'],
    ['wait', () => 0, null, 'Regarde-les. Regarde, c’est tout.', '']]],
  ['rem', () => f().rem, [['under', () => 0, () => RH.W.id === 'sewer' ? at('sewer', -46, 0, -163) : city(28, .1, -206, { dr: 1 }), 'On peut entrer sous la route. Derrière la Grille.', 'Il y a quatre cent douze noms qu’on ne lit pas.']]],
  ['hall', () => f().again, [
    ['cloak', () => f().mnsuit || RH.W.id === 'manor', at('in_skin', 1.4, 0, -5.4), 'M. Seam, pour une cape. Seconde Peau, dans le centre.', 'Il y a une fête à Vesper Hall. Comme toujours.'],
    ['word', () => RH.manor.knows() || RH.W.id === 'manor', at('in_lowkey', -5.75, .42, -2.9), 'M. Minim, pour le mot. Le piano-bar, dans le centre.', 'Il joue là-bas. Il le dit si on demande deux fois.'],
    ['car', () => RH.W.id === 'manor', city(68.4, 0, 30.5), 'La voiture sans chauffeur. Dans le centre. Monte.', 'Elle connaît la route.'],
    ['gate', () => RH.W.id === 'manor' && (me.z < 58.6 || !RH.W.gate || !!RH.W.gate.open), () => f().mnsuit ? at('manor', -2.9, 0, 62.4) : at('manor', -60, 0, 61.6), () => f().mnsuit ? 'L’homme à la grille. Il voudra le mot.' : 'Il y a un trou dans le mur, plus loin à gauche.', 'Il est très poli.'],
    ['door', () => RH.W.id === 'manor' && RH.W.doors && me.y > .9 && me.z < -14 && Math.abs(me.x) < 33, at('manor', 0, 1, -11.9), 'La grande porte. Frappe, et dis le mot.', 'Marche. Ne cours pas.'],
    ['ring', () => 0, at('manor', 14, 1, -50.6), 'La salle ronde. Il manque quelqu’un au cercle. Prends la place.', 'Quelqu’un demande, et tout le monde répond.']]],
  ['lull', () => f().update, [
    ['three', () => RH.truths() >= (f().sigoff && f().again ? 3 : 8), trail],
    ['bus', () => been() || RH.FU.at(3), () => { if (!RH.times.can('a2207')) RH.times.open('a2207'); return city(-56.4, C.PV, 36.6); }, 'L’arrêt de bus, un peu plus loin que chez toi. Prends le 2:08.', 'Il va là où il s’attend à aller.'],
    ['back', () => RH.FU.at(3), () => /^(city|home)$/.test(RH.W.id) ? BED : null, () => /^(city|home)$/.test(RH.W.id) ? 'Rentre chez toi. Juste pour voir si c’est encore là.' : 'Fais un tour. Puis reprends le bus pour rentrer.', 'Tu as vu où ça va.'],
    ['hello', () => 0, () => RH.W.id === 'city' && me.y < 3 ? null : city(0, 0, 40), () => RH.W.id !== 'city' || me.y > 3 ? 'Descends dans la rue. Quelque chose veut te parler.' : RH.police.hunting() || RH.W.foes.some(chased) ? 'Sème-les d’abord. Puis reste immobile dans la rue.' : 'Ne bouge plus, reste ici. Quelque chose veut te parler.', 'Ça a lu tout ce que tu as prouvé.']]],
  ['bed', () => f().awake, [
    ['ask', () => j('mcbed') !== null, null, 'Ton téléphone. Appelle LULL. Demande où tu es.', 'Ça ne sait pas mentir.'],
    ['lie', () => 0, BED, 'Rentre. Va te coucher.', 'C’est là que tu es. Ça l’a dit.']]],
  ['found', () => f().irisfound, [
    ['back', () => RH.W.id === 'awake', BED, 'Rentre, et retourne au lit. Elle est en bas.', 'Tu l’as laissée là-dessous.'],
    ['stairs', () => me.y < -2, at('awake', 28.5, 0, 27.4), 'L’escalier, en face, vers le bas. Gare à la lumière.', 'Elle ne dort pas. Toi non plus.'],
    ['her', () => 0, at('awake', -11.4, -8, 26.4), 'Iris. Elle est là, quelque part.', 'Elle n’a jamais fini le mot.']]]
];
const JOB = { signs: 'mast', vxflat: 'iris', mcbed: 'bed', mnin: 'hall' }, val = (v) => typeof v === 'function' ? v() : v, ours = (id, ch) => id in JOB || ch === 'after' && /^vx/.test(id);
// after her there isn't an end. It's just happy to come along
const after = () => {
  const k = S().job, V = RH.vox, b = V && V.now(), id = k && RH.jobs.live(k) && ours(k, 'after') ? k : b && RH.jobs.live(b.id) ? b.id : null;
  if (id) { const q = RH.JOBS[id].steps[j(id)], a = q.area || RH.JOBS[id].area || 'city', g = S().job === id && RH.jobs.goal(RH.W); return { id, place: g ? at(RH.W.id, g.x, g.y || 0, g.z) : a === 'home' ? BED : a === RH.W.id ? null : DOOR[a] || (q.at ? at(a, ...q.at.slice(0, 3)) : null), words: RH.jobs.text(id), why: RH.JOBS[id].n }; }
  if (b && S().vx.s) return { id: 'ring', place: at('home', -2.9, 0, -1.3), words: 'Des nouvelles d’Iris. C’est sur 5chan, chez toi.', why: 'Elle n’arrête pas d’appeler.', v1: 1 };
  return trail();
};
const story = () => { for (const [ch, done, steps] of SPINE) { if (done()) continue; for (const [id, ok, p, w, why] of steps) if (!ok()) { if (p === trail) { const o = trail(); return { ch, ...o, tr: 1, id: id + '.' + o.id }; } return { ch, id, place: val(p), words: val(w), why }; } } return { ch: 'after', ...after() }; };
const next = (s = S()) => {
  if (s !== RH.S) { const was = RH.S; RH.S = s; try { return next(s); } finally { RH.S = was; } }
  const o = story(), p = rb().p, W = RH.W, h = W && !(o.place && o.place.a === W.id) && RH.jobs.inside(W);
  if (W && W.id === 'plane') return { ch: o.ch, id: 'seat', place: at('plane', 17, 0, -1.1, { dr: 1 }), words: 'Trouve ta place.', why: 'C’est le siège orange.' };
  if (h && h !== s.job && h !== o.id) { const g = RH.jobs.goal(W); return { ch: 'you', id: h, mine: 1, place: g ? at(W.id, g.x, g.y || 0, g.z) : null, words: RH.jobs.text(h), why: RH.JOBS[h].n, story: o }; } // you're stood in the middle of something else
  if (!p) return o; const [k, id] = p.split(':');
  if (k === 'j') { if (RH.jobs.live(id) && !ours(id, o.ch)) { const g = s.job === id && RH.jobs.goal(RH.W); return { ch: 'you', id, mine: 1, place: g ? at(RH.W.id, g.x, g.y || 0, g.z) : null, words: RH.jobs.text(id), why: RH.JOBS[id].n, story: o }; } }
  else { const n = s.nodes[id]; if (n && !RH.proved(n)) { if (o.tr || o.ch === 'after') return o; const c = s.cur; s.cur = id; const t = trail(); s.cur = c; return { ch: 'you', ...t, mine: 1, story: o }; } }
  rb().p = null; return o;
};

// ================= and the way there
// places you go into, and the door in the street that does it
const st33 = city(71.4, 0, -102.4, { dr: 1 }), DOOR = { home: HOME, voxflat: HER, manor: city(68.4, 0, 30.5), sewer: city(28, .1, -206, { dr: 1 }), awake: HOME, voxhour: HOME, voxstudio: st33, voxarch: st33 };
const door = (a) => { if (DOOR[a]) return DOOR[a]; const o = RH.IN.l.find(o => 'in_' + o.id === a), q = C.SPOT[a]; if (o && o.at) return city(o.at[0], Math.max(0, C.floor(o.at[0], o.at[1])) + C.PV, o.at[1], { dr: 1 }); return q ? city(q.x, q.y ?? Math.max(0, C.floor(q.x, q.z)), q.z, { dr: 1 }) : null; };
// can you walk to it from the street? Asked once for each roof, ever
const far = {}, walks = (p) => { const k = p.x + '|' + p.y + '|' + p.z; if (far[k] === undefined) { const M = GD.net(); let b = M.N.some(q => Math.abs(q[1] - p.y) < 2 && hyp(q[0] - p.x, q[2] - p.z) < 9); if (b) { const F = GD.reach([['city', p.x, p.y, p.z, 0]]), i = M.N.findIndex(q => hyp(q[0], q[2] - 40) < 9 && Math.abs(q[1]) < 2); b = i < 0 || F.C[i] < 1e8; } far[k] = b; } return far[k]; };
const top = (W, p, bd = 27) => { let b = null; for (const k in W.spawns) if (/^bt_\d+$/.test(k)) { const s = W.spawns[k], d = hyp(s.x - p.x, s.z - p.z); if (d < bd && Math.abs(s.y - p.y) < 1.4) { bd = d; b = k.slice(3); } } return b; };
let roofed = null, roofs = {}; // which stairs go up to it: worked out while you're in the street, and remembered indoors
const leg = (W, p, n = 0) => {
  if (!p) return null; const w = W.id;
  if (w === 'city' && me.y > 5 && !n) { // you're on a roof already. A ladder up to the next one; and if there's no walking off it, the stairs
    const l = p.a === 'city' && p.y - me.y > 2.5 && W.lads.find(l => Math.abs(l.y1 - p.y) < 2 && Math.abs(l.y0 - me.y) < 2.5 && hyp(l.x - p.x, l.z - p.z) < 14 && hyp(l.x - me.x, l.z - me.z) < 14); if (l) return city(l.x, l.y0, l.z, { lad: 1, up: 1, dr: 1 });
    if (roofed && Math.abs(me.y - roofed.y) < 2 && hyp(me.x - roofed.x, me.z - roofed.z) < 30) { const d = W.doors.filter(d => d.label === 'REDESCEND' && Math.abs(d.y - me.y) < 1.8).sort((a, b) => hyp(a.x - me.x, a.z - me.z) - hyp(b.x - me.x, b.z - me.z))[0]; if (d && hyp(d.x - me.x, d.z - me.z) < 25) return city(d.x, d.y, d.z, { dr: 1 }); } else roofed = null;
  }
  if (w === 'city' && p.a === 'city') { // up a ladder, or up somebody's stairs, if it isn't somewhere you can walk to
    if (p.y < 5 || n > 2 || Math.abs(me.y - p.y) < 2.5 && hyp(me.x - p.x, me.z - p.z) < 30) return p;
    const l = W.lads.filter(l => hyp(l.x - p.x, l.z - p.z) < 7 && Math.abs(l.y1 - p.y) < 2).sort((a, b) => a.y0 - b.y0)[0], t = top(W, p); if (l && !t) return leg(W, city(l.x, l.y0, l.z, { lad: 1, up: 1, dr: 1 }), n + 1); if (!top(W, p, 14) && walks(p)) return p;
    const d = t && W.spawns['bd_' + t]; if (d) { roofs = { b: 'in_b' + t, x: p.x, z: p.z }; return city(d.x, d.y, d.z, { dr: 1, up: 1 }); } return p;
  }
  if (w === p.a) return p;
  if (w === 'city' || w === 'under') return p.a === 'city' || p.a === 'under' ? p : door(p.a);
  const o = (q) => q ? { ...p, out: { x: q.x, y: q.y || 0, z: q.z, dr: 1 } } : p;
  if (w === 'home') return o({ x: -.2, z: -1.9 }); if (roofs.b === w && p.x === roofs.x && p.z === roofs.z) { const d = W.doors.find(d => d.label === 'MONTER SUR LE TOIT'); if (d) return { ...o(d), up: 1 }; }
  if (w === 'awake') return o(W.doors.find(d => d.label === 'TON APPART') || W.doors.find(d => d.label === 'RENDORS-TOI')); return p.a === 'city' || p.a === 'under' ? p : door(p.a) || HOME;
};
// places with something of their own going on. It keeps out of those
const local = (W) => !!(W.def.fly || /^(title|yellow|cell|zero|haze|voxhour)$/.test(W.id) || W.note && !/^(city|home|manor|awake|voxflat)$/.test(W.id));
let now = null, lg = null, wt = 0, ls = null, lj = null, lf = 0, lW = null, key = '', fr = 0, st = 0, at0 = { x: 1e9, y: 0, z: 0, d: 0 };
const how = () => S().opt.rabbit ?? 2;
const pick = (p) => { rb().p = p && p[0] === 'j' && ours(p.slice(2), now ? (now.story || now).ch : '') ? null : p; if (p && p[0] === 't') S().job = lj = null; wt = 0; };
const back = () => { rb().p = null; if (S().mk) GD.clear(); wt = 0; fx('tap'); RH.save(); };
const think = (W, dt) => {
  const s = S(); if (s !== ls) { ls = s; lj = s.job; lf = s.f.jobs; wt = 0; held = null; }
  if (s.job !== lj) { if (s.job && s.f.jobs === lf) pick('j:' + s.job); else if (!s.job && (rb().p || '')[0] === 'j') rb().p = null; lj = s.job; wt = 0; } lf = s.f.jobs; // one you've said yes to, not one that was next on the pile
  if (W !== lW) { lW = W; wt = 0; const L = RH.dread.lie; if (L && !L.of) RH.dread.lie = null; }
  if ((wt -= dt) < 0) {
    wt = .4; now = next(s); if (now.id === 'herdoor' && j('vxflat') === null) RH.vox.take(); // she rang before you had a phone
    if (!now.mine) { const k = Object.keys(JOB).find(k => JOB[k] === now.ch && RH.jobs.live(k)) || (now.ch === 'after' && RH.JOBS[now.id] ? now.id : null); if ((s.job || null) !== k) s.job = lj = k; }
    lg = !local(W) && !now.mine && !s.mk && how() ? leg(W, now.place) : null; const k = lg ? [lg.a, lg.x, lg.y, lg.z, lg.out ? lg.out.x : ''].join('|') : ''; if (k !== key) { key = k; st = 99; at0.x = 1e9; } GD.st = lg ? { ...lg, st: 1, key } : null;
  }
  if (now && !now.mine && !s.mk && !local(W)) { RH.goal = null; if (W.rabbit) W.rabbit.root.visible = false; }
  // the way, when you've moved on a bit or it's run out. Never two pictures running
  fr++; st += dt; if (!GD.st || s.mk || RH.busy() || fr < 31 || st < .5) return; const p = GD.plan, e = p[p.length - 1], t = GD.tgt; if (hyp(me.x - at0.x, me.z - at0.z) + Math.abs(at0.y - me.y) < 3 && st < 5 && !(st > .8 && e && !(t && t.last) && hyp(e[0] - me.x, e[2] - me.z) < 7)) return;
  fr = st = 0; at0 = { x: me.x, y: me.y, z: me.z, d: 0 }; A.sol++; GD.solve(W); at0.d = GD.far(); if (W.id === 'city' && me.y > 5 && GD.plan.length < 2 && !roofed) { roofed = { x: me.x, y: me.y, z: me.z }; wt = 0; }
};
const words = () => { const W = RH.W; return now && W === lW && !local(W) ? now.words : ''; };
// where the head goes. Up in the air over the thing itself, or over the door that's on the way to it
const spot = () => { const W = RH.W, t = GD.tgt; if (!lg || !GD.st) return null; if (lg.out) return lg.out; return W.id === lg.a ? t && t.lad ? t : lg : t; };
const metres = (p) => { const s = hyp(p.x - me.x, p.z - me.z), L = path(); return L ? Math.max(s, L.l - proj(L, me.x, me.y, me.z).s + (L.end && at0.d < L.l + 8 ? 0 : Math.max(0, at0.d - L.l))) : Math.max(s, at0.d ? at0.d - hyp(me.x - at0.x, me.z - at0.z) * .8 : 0); };

// ================= the head
const HEAD = 'M-2.4-6.6C-2.6-13-4.2-25.6-8.2-26C-12.6-26.4-12-13-8.4-5.4C-12.2-2.6-14 1.8-12.9 6.2C-11.4 11.6-6 14 0 14C6 14 11.4 11.6 12.9 6.2C14 1.8 12.2-2.6 8.4-5.4C12-13 12.6-26.4 8.2-26C4.2-25.6 2.6-13 2.4-6.6Z', EARS = 'M-8-21.5C-9.8-17-8.6-11.5-6.4-7.4M8-21.5C9.8-17 8.6-11.5 6.4-7.4', EYES = 'M-7.3 2.6A2 2.3 0 1 0-3.3 2.6A2 2.3 0 1 0-7.3 2.6ZM3.3 2.6A2 2.3 0 1 0 7.3 2.6A2 2.3 0 1 0 3.3 2.6Z', NOSE = 'M-2 7.1H2L0 9.6Z';
const svg = (w = 22) => `<svg class="rbh" width="${w}" height="${Math.round(w * 44 / 32)}" viewBox="-16 -28 32 44"><path d="${HEAD}" style="fill:#fffdf6;stroke:#14110f;stroke-width:2.6;stroke-linejoin:round"/><path d="${EARS}" style="fill:none;stroke:#eda3ab;stroke-width:2.6;stroke-linecap:round"/><path d="${EYES}" style="fill:#14110f"/><path d="${NOSE}" style="fill:#e58a95"/></svg>`;
let PH = null; const head = (H, x, y, k, a = 1) => { PH ||= [HEAD, EARS, EYES, NOSE].map(d => new Path2D(d)); H.save(); H.globalAlpha = a; H.translate(x, y); H.scale(k, k); H.lineJoin = H.lineCap = 'round'; H.strokeStyle = '#14110f'; H.lineWidth = 6; H.stroke(PH[0]); H.fillStyle = '#fffdf6'; H.fill(PH[0]); H.strokeStyle = '#eda3ab'; H.lineWidth = 2.6; H.stroke(PH[1]); H.fillStyle = '#14110f'; H.fill(PH[2]); H.fillStyle = '#e58a95'; H.fill(PH[3]); H.restore(); };
// it never sits on a button. What's on the glass gets looked at four times a second, and the head goes round it
const KEEP = ['#hud .clock', '#hud .bel', '#hud .goal', '#gd', '#rbw', '#corner', '#pads', '#use', '#hp', '#wep', '#heat', '#toast', '#sms', '#ring', '#place', '#help'], E = { l: 40, r: 40 }, M = { x: 0, y: 0, a: 0, on: 0, arr: 0, ang: 0, t: 0 }, V3 = new T.Vector3(); let box = [], bt = 0;
const mark = (H, w, h, dt) => {
  if ((bt -= dt) < 0) { bt = .25; box = []; { const a = document.querySelector('#hud'), b = document.querySelector('#corner'); if (a) E.l = Math.max(16, a.getBoundingClientRect().left) + 24; if (b && b.firstChild) E.r = Math.max(16, w - b.getBoundingClientRect().right) + 24; if (RH.in.touch && RH.in.stick && !(f().thumb > 2.2) && RH.W.id !== 'home') { const x = w * .6, y = h - (h > w ? 190 : 105); box.push([x - 74, y - 50, x + 74, y + 84]); } } for (const q of KEEP) { const e = document.querySelector(q); if (!e || e.classList.contains('off') || !e.firstChild) continue; const r = e.getBoundingClientRect(); if (r.width > 4) box.push([r.left - 20, r.top - 32, r.right + 20, r.bottom + 28]); } }
  const p = how() ? spot() : null, d = M.d = p ? metres(p) : 0, nr = RH.near, close = p && (nr && A.at(nr.x, nr.y, nr.z) || !lg.out && !lg.dr && hyp(p.x - me.x, p.z - me.z) < 1.3 && Math.abs((p.y || 0) - me.y) < 2); M.a = damp(M.a, p && !close && !A.meet ? 1 : 0, 9, dt); if (!p || M.a < .02) { M.on = 0; return; }
  const y0 = p.y || 0, y = Math.max(y0 + 1.15, Math.min(y0 + 2.7, G.cam.position.y - .3)), s = RH.project(p.x, y, p.z), sx = s.x, sy = s.y; G.at(p.x, y, p.z, V3).applyMatrix4(G.cam.matrixWorldInverse); const front = V3.z < 0, ed = 30, out = !front || !s.ok || sx < E.l - 12 || sx > w - E.r + 12 || sy < ed + 6 || sy > h - ed - 12; let x = sx, yy = sy, an = 0;
  if (out) { an = Math.atan2(-V3.y, V3.x); if (!front && Math.abs(V3.x) < 1) an = PI / 2; const k = Math.min((w / 2 - (Math.cos(an) < 0 ? E.l : E.r)) / Math.abs(Math.cos(an) || 1e-6), (h / 2 - 46) / Math.abs(Math.sin(an) || 1e-6)); x = w / 2 + Math.cos(an) * k; yy = h / 2 + Math.sin(an) * k; }
  { const a = RH.project(me.x, me.y + 2.1, me.z), b = RH.project(me.x, me.y, me.z); box[box.n ?? (box.n = box.length)] = a.ok && b.ok && b.y - a.y > 50 && b.y - a.y < h ? [a.x - (b.y - a.y) * .16 - 18, a.y - 34, a.x + (b.y - a.y) * .16 + 18, b.y] : [0, 0, 0, 0]; } const x0 = x, yy0 = yy; for (let n = 0; n < 6; n++) { const b = box.find(b => x > b[0] && x < b[2] && yy > b[1] && yy < b[3]); if (!b) break; const o = [[b[0] - x - 1, 0], [b[2] - x + 1, 0], [0, b[1] - yy - 1], [0, b[3] - yy + 1]].filter(([a, c]) => x + a >= E.l - 14 && x + a <= w - E.r + 14 && yy + c > 34 && yy + c < h - 30).sort((a, c) => Math.abs(a[0] + a[1]) - Math.abs(c[0] + c[1]))[0]; if (!o) break; x += o[0]; yy += o[1]; }
  const mv = hyp(x - x0, yy - yy0) > 6, k = M.on ? 1 - Math.exp(-dt * (out || mv || M.t > 0 ? 13 : 60)) : 1; M.t = out || mv ? .35 : M.t - dt; M.x += (x - M.x) * k; M.y += (yy - M.y) * k; M.on = 1; M.ang = M.arr < .1 ? an : M.ang + wrap(an - M.ang) * k; M.arr = damp(M.arr, out ? 1 : 0, 12, dt);
  const X = M.x, Y = M.y + (out ? 0 : Math.sin(RH.W.t * 2.6) * 1.6); head(H, X, Y, .84, M.a);
  if (M.arr > .05) { H.save(); H.translate(X + Math.cos(M.ang) * 29, Y - 4 + Math.sin(M.ang) * 31); H.rotate(M.ang); H.globalAlpha = M.a * M.arr; for (const [c, a, b, e] of [['#14110f', 11, -6, 10], ['#fffdf6', 7, -3, 6]]) { H.fillStyle = c; H.beginPath(); H.moveTo(a, 0); H.lineTo(b, -e); H.lineTo(b, e); H.fill(); } H.restore(); }
  if (d > 4) { const t = (d < 20 ? Math.round(d) : d < 200 ? Math.round(d / 5) * 5 : Math.round(d / 10) * 10) + ' m', dy = (p.y || 0) - me.y, up = lg.up || dy > 3.5 ? 1 : dy < -3.5 ? -1 : 0; H.globalAlpha = M.a; H.font = '15px Cut'; H.textAlign = 'center'; H.lineJoin = 'round'; const tw = H.measureText(t).width, ty = Y + 27 + (out && Math.sin(M.ang) > .5 ? -56 : 0), tx = X - (up ? 6 : 0); H.strokeStyle = '#14110f'; H.lineWidth = 5; H.strokeText(t, tx, ty); H.fillStyle = '#fffdf6'; H.fillText(t, tx, ty); if (up) { const ax = tx + tw / 2 + 9, ay = ty - 5; H.beginPath(); H.moveTo(ax - 5, ay + 4 * up); H.lineTo(ax + 5, ay + 4 * up); H.lineTo(ax, ay - 5 * up); H.closePath(); H.lineWidth = 4; H.stroke(); H.fill(); } }
  H.globalAlpha = 1;
};
// on a map: where it's taking you, not only the next door
const pin = (x, fs) => { if (!how() || S().mk || !now || now.mine || !lg) return; const p = lg.a === RH.W.id && !lg.out ? lg : spot(); if (p) head(x, p.x, p.z - fs * .7, fs * .055); };

// ================= the line at the top, the phone, 5chan and the wall
let bk = null, ut = 0, lw = '';
const glass = (dt) => {
  if ((ut -= dt) > 0) return; ut = .2; const g = document.querySelector('#hud .goal'); if (!g) return; g.classList.toggle('rb', how() > 0 && !!words() && !now.mine && !S().mk); { const w = words(); if (w !== lw) { if (w && lw && !RH.busy()) g.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.07)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' }); lw = w; } }
  if (!bk || !bk.isConnected) { bk = document.createElement('button'); bk.id = 'rbw'; bk.innerHTML = svg(15) + '<span></span>'; bk.lastChild.textContent = 'Le lapin attend'; bk.onclick = back; g.after(bk); } bk.classList.toggle('on', !!(now && now.mine && !S().mk && !local(RH.W)));
};
{ const t0 = ui.tick; ui.tick = function (dt) { const r = t0.call(this, dt); if (RH.S && RH.W) glass(dt); return r; }; }
const URL = `url("data:image/svg+xml,${encodeURIComponent(svg(26).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))}")`;
const css = document.createElement('style'); css.textContent = `#hud .goal{transform-origin:0 50%}#hud .goal.rb{padding-left:42px;background:${URL} 13px 7px/20px 27px no-repeat var(--paper);min-height:41px;display:flex;align-items:center;box-sizing:border-box}
#rbw{all:unset;font-family:inherit;display:none;align-items:center;gap:8px;width:fit-content;margin-top:5px;height:34px;padding:0 13px 0 10px;background:var(--ink);color:var(--paper);font-size:15px;line-height:1;cursor:pointer;pointer-events:auto!important}#rbw.on{display:flex}#rbw span{padding-top:2px}#hud.off #rbw{pointer-events:none!important}
.rbb{position:absolute!important;right:-5px;top:-9px;width:26px!important;height:36px!important;z-index:3;pointer-events:none;background:${URL} center/contain no-repeat!important;border:0!important;padding:0!important;margin:0!important}#burrow .ct{position:relative}#burrow .ct .rbb{left:auto!important;right:0!important;top:-9px!important}#phone .rw .rbh{flex:none;width:34px;height:46px;margin:0 6px}
@media (orientation:landscape) and (max-height:520px){#hud .goal.rb{padding-left:35px;background-size:17px 23px;background-position:11px 6px;min-height:35px}#rbw{height:32px;font-size:14px}}`; document.head.append(css);
const badge = () => { const e = document.createElement('i'); e.className = 'rbb'; return e; };
const onto = (id) => { if (!how() || !S().f.phone) return false; const o = next(), q = o.story || o; return id === (q.thread || (q.ch === 'iris' || q.ch === 'found' || q.v1 ? 'v1' : 't1')); };
const row = () => { const o = next(), q = o.story || o; return q.words && S().f.phone ? { i: how() ? svg(34) : '<u class="ck2"></u>', t: q.words, d: o.mine ? 'Il attend. Touche, et tu reprends.' : q.why || '', on: !o.mine } : null; };

// ================= the rabbit itself. One skin over sixteen bones
const WH = 0xf4f1ec, PK = 0xf0aab0, K = 0x1a1418, BN = { body: [null, 0, .15, -.10], hip: ['body', 0, 0, 0], chest: ['hip', 0, .02, .13], head: ['chest', 0, .085, .10], e0: ['head', -.03, .075, -.035], e1: ['head', .03, .075, -.035], t0: ['e0', 0, .11, 0], t1: ['e1', 0, .11, 0], tail: ['hip', 0, .03, -.145], f0: ['chest', -.045, -.045, .025], f1: ['chest', .045, -.045, .025], h0: ['body', -.085, -.02, -.02], h1: ['body', .085, -.02, -.02], g0: ['h0', 0, -.095, -.045], g1: ['h1', 0, -.095, -.045] };
let R = null;
const make = () => {
  const J = {}, root = new T.Group(), names = Object.keys(BN), at1 = {}; for (const k of names) { const [p, x, y, z] = BN[k], b = J[k] = new T.Bone(), q = p ? at1[p] : [0, 0, 0]; b.position.set(x, y, z); (p ? J[p] : root).add(b); at1[k] = [q[0] + x, q[1] + y, q[2] + z]; }
  const B = new RH.Builder(), rec = []; B.flat = 1; const part = (w, fn) => { const a = B.tris.length; fn(); rec.push([a, B.tris.length, typeof w === 'string' ? () => [[w, 1]] : w]); };
  // the back: one long loft from the tail to the throat, and it bends in the middle
  part((x, y, z) => { const t = sm(-.09, .09, z); return [['hip', 1 - t], ['chest', t]]; }, () => { B.push(0, 0, 0, 0, 1, PI / 2); RH.loft(B, [[-.262, .012, .014, .150], [-.252, .052, .056, .150], [-.222, .092, .100, .150], [-.17, .118, .128, .156], [-.11, .124, .138, .166], [-.05, .114, .126, .170], [.01, .098, .106, .166], [.065, .086, .094, .160], [.115, .074, .084, .164], [.15, .056, .066, .180], [.176, .03, .036, .195]].map(([z, a, b, y]) => [z, a, b, WH, 0, -y]), 14, .98); B.pop(); });
  part('chest', () => { B.blob(0, .172, .118, .135, .15, .12, WH, { e: .98, u: 10, v: 7 }); B.blob(0, .2, .15, .1, .12, .1, WH, { e: .98, u: 9, v: 6 }); });
  part('tail', () => { B.blob(0, .19, -.262, .098, .098, .09, 0xffffff, { e: 1, u: 9, v: 7 }); });
  for (const s of [0, 1]) { const m = s ? 1 : -1; part('h' + s, () => { B.blob(m * .088, .115, -.118, .092, .182, .215, WH, { e: .98, u: 11, v: 8 }); }); part('g' + s, () => { B.blob(m * .096, .021, -.075, .058, .042, .205, WH, { e: .85, u: 9, v: 5 }); }); part('f' + s, () => { B.blob(m * .045, .085, .066, .05, .15, .058, WH, { e: .95, u: 8, v: 6 }); B.blob(m * .045, .019, .083, .048, .038, .09, WH, { e: .85, u: 8, v: 5 }); }); }
  part('head', () => { B.blob(0, .272, .135, .142, .138, .175, WH, { e: .98, u: 13, v: 9 }); B.blob(0, .25, .202, .092, .082, .095, WH, { e: .98, u: 10, v: 7 }); for (const m of [-1, 1]) { B.blob(m * .02, .246, .222, .05, .042, .05, WH, { e: .98, u: 9, v: 7 }); B.blob(m * .063, .287, .163, .026, .043, .043, K, { e: 1, u: 8, v: 6 }); B.blob(m * .0735, .2975, .173, .009, .013, .013, 0xffffff, { e: 1, u: 5, v: 4, emi: 1.4 }); } B.blob(0, .263, .249, .026, .018, .018, PK, { e: 1, u: 7, v: 5 }); });
  for (const s of [0, 1]) { const m = s ? 1 : -1, [ex, ey, ez] = at1['e' + s]; part((x, y) => { const t = sm(.05, .15, y - ey); return [['e' + s, 1 - t], ['t' + s, t]]; }, () => { B.push(ex, ey - .012, ez, m * .3, 1, 0, -m * .1); RH.loft(B, [[0, .016, .014, WH], [.03, .026, .014, WH], [.08, .034, .013, WH], [.13, .034, .012, WH], [.18, .025, .010, WH], [.212, .012, .007, WH], [.224, .002, .002, WH]], 9, .95); B.blob(0, .11, .0085, .04, .155, .012, PK, { e: .95, u: 8, v: 7 }); B.pop(); }); }
  const n = B.tris.length * 3, A1 = { position: [3, new Float32Array(n * 3)], normal: [3, new Float32Array(n * 3)], color: [3, new Float32Array(n * 3)], fx: [4, new Float32Array(n * 4)], skinIndex: [4, new Uint16Array(n * 4)], skinWeight: [4, new Float32Array(n * 4)] }, put = (k, i, l) => A1[k][1].set(l, i * A1[k][0]); let i = 0;
  for (const [a, b, w] of rec) for (let q = a; q < b; q++) { const t = B.tris[q]; for (let v = 0; v < 3; v++, i++) { const p = t[v], u = t[3][v], e = w(p.x, p.y, p.z); put('position', i, [p.x, p.y, p.z]); put('normal', i, [u.x, u.y, u.z]); put('color', i, t[4 + v].slice(0, 3)); put('fx', i, [Math.max(t[7][0], .16), t[7][1], t[7][2], t[7][3]]); put('skinIndex', i, e.map(q => names.indexOf(q[0]))); put('skinWeight', i, e.map(q => q[1])); } }
  const g = new T.BufferGeometry(); for (const k in A1) g.setAttribute(k, new T.BufferAttribute(A1[k][1], A1[k][0]));
  const m = new T.SkinnedMesh(g, G.matFlat), bx = new T.Group(), sh = G.shade(.26); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; root.updateMatrixWorld(true); root.add(m); m.bind(new T.Skeleton(names.map(k => J[k])), new T.Matrix4()); bx.add(root, sh); bx.visible = false;
  return { J, root, box: bx, sh, r0: sh.scale.x, m, x: 0, y: 0, z: 0, gy: 0, a: 0, s: 1, on: 0, hop: null, wait: 0, t: 0, q: 0, qv: 0, sq: 0, sqv: 0, e: [0, 0], ev: [0, 0], tp: [0, 0], tv: [0, 0], hy: 0, hp: 0, vy: 0, lift: 0, fl: 0, fi: 0, wash: 0, w0: 1, th: 0, pop: 0, back: .3, done: '' };
};
const SIZE = 1.75, ky = (l, u) => { for (let i = 1; i < l.length; i++) if (u <= l[i][0]) { const [a, p] = l[i - 1], [b, q] = l[i], t = (u - a) / (b - a); return p + (q - p) * t * t * (3 - 2 * t); } return l[l.length - 1][1]; };
const FORE = [[0, .1], [.18, .95], [.5, -.75], [.8, -.95], [1, 0]], HIND = [[0, 0], [.16, .95], [.46, 1.3], [.76, .25], [.92, -.5], [1, 0]], FOOT = [[0, 0], [.12, .75], [.46, .9], [.8, -.1], [1, 0]];
// how it's holding itself. Everything here is a number that's on its way to another number
const pose = (r, dt) => {
  const { J } = r, t = r.t, H = r.hop, k = H ? H.k : 0, u = H ? clamp(H.u) : 0, ex = H ? Math.sin(PI * u) * k : 0, set = (b, x = 0, y = 0, z = 0) => J[b].rotation.set(x, y, z), D = Math.min(dt, .033);
  const lift = H ? H.h * 4 * u * (1 - u) : 0, pit = H ? -.42 * k * Math.cos(PI * u) : 0; if (dt > 0) r.vy = damp(r.vy, (lift - r.lift) / dt, 30, dt); r.lift = lift;
  { const g = H ? 0 : r.want || 0; r.qv += ((g - r.q) * 90 - r.qv * 13) * D; r.q += r.qv * D; r.sqv += (-r.sq * 260 - r.sqv * 15) * D; r.sq = clamp(r.sq + r.sqv * D, -.3, .3); }
  const q = r.q, b = J.body; b.position.set(0, BN.body[2] + (lift / SIZE) + r.sq * .06 - .02 * q, BN.body[3]); b.scale.set(1 - r.sq * .35, 1 + r.sq - ex * .07 + Math.sin(t * 5.2) * .012 * (1 - k), 1 - r.sq * .5 + ex * .15);
  // washing its face, if you're going to be a while
  const w = r.wash > 0 ? sm(0, .4, r.wash) * sm(0, .4, r.w0 - r.wash) : 0, rub = Math.sin(t * 17) * w;
  set('body', pit); set('hip', -.92 * q); set('chest', -.12 * q + .22 * w - ex * .06); set('tail', .5 * q + Math.sin(t * 3) * .05 - ex * .5);
  r.hy = damp(r.hy, H ? 0 : r.ly || 0, 8, dt); r.hp = damp(r.hp, H ? 0 : r.lp || 0, 8, dt); set('head', .98 * q + r.hp * (1 - .3 * q) - pit * .75 + Math.sin(t * 31) * .012 * (Math.sin(t * 1.3) > -.2 ? 1 : 0) * (1 - k) + w * (.34 + rub * .12), r.hy * (1 - w), w * Math.sin(t * 5) * .14 + (r.tilt || 0));
  // ears: up when it's stopped, down its back when it isn't, and always a bit late
  r.fl = Math.max(0, r.fl - dt * 3.4); if (!H && !r.fl && Math.random() < dt * .5) { r.fl = 1; r.fi = Math.random() < .5 ? 0 : 1; }
  for (let i = 0; i < 2; i++) { const m = i ? 1 : -1, tg = (H ? -.55 - .5 * k : -.16 - .5 * w) - clamp(r.vy * .32, -.75, .5) + (r.fi === i ? Math.sin(r.fl * PI * 3) * .3 * r.fl : 0); r.ev[i] += ((tg - r.e[i]) * 170 - r.ev[i] * 15) * D; r.e[i] = clamp(r.e[i] + r.ev[i] * D, -1.6, .7); r.tv[i] += ((r.e[i] - r.tp[i]) * 120 - r.tv[i] * 11) * D; r.tp[i] += r.tv[i] * D; set('e' + i, r.e[i], (r.et || 0) * m * .5, -m * (.2 - .1 * k)); set('t' + i, clamp((r.tp[i] - r.e[i]) * 1.5, -.9, .9) - .06); }
  const A1 = H ? ky(FORE, u) * k : 0, B1 = H ? ky(HIND, u) * Math.min(1, k + .15) : 0, C2 = H ? ky(FOOT, u) * k : 0, hang = .62 * sm(.45, 1, q), tm = r.th > 0 ? Math.max(0, Math.sin((1 - Math.min(1, r.th)) * PI)) : 0;
  for (let i = 0; i < 2; i++) { const m = i ? 1 : -1; set('f' + i, A1 + hang + .12 * q - w * (1.55 + rub * m * .28), 0, -m * w * .3); set('h' + i, B1 - pit * .3 - (i ? tm * .5 : 0)); set('g' + i, C2 + (i ? tm * .75 : 0)); }
  r.root.rotation.y = r.a; r.root.scale.setScalar(Math.max(.001, SIZE * r.s)); r.sh.scale.setScalar(Math.max(.01, r.s * (1 - lift * 1.2)) * r.r0); r.sh.position.y = (H ? r.gy - r.y : 0) + .02; r.box.position.set(r.x, r.y, r.z);
};
// ---- along the way. The way's a line on the ground, from where you stood when it was worked out
let line = null; const path = () => { const p = GD.plan; if (!p || p.length < 2) return null; if (line && line.p === p) return line; const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + hyp(p[i][0] - p[i - 1][0], p[i][2] - p[i - 1][2])); return line = { p, s, l: s[s.length - 1], end: !!(GD.tgt && GD.tgt.last) }; };
const proj = (L, x, y, z) => { let b = 1e9, bs = 0; for (let i = 1; i < L.p.length; i++) { const a = L.p[i - 1], c = L.p[i], dx = c[0] - a[0], dz = c[2] - a[2], l = dx * dx + dz * dz || 1, t = clamp(((x - a[0]) * dx + (z - a[2]) * dz) / l), d = hyp(x - a[0] - dx * t, z - a[2] - dz * t) + Math.abs(y - a[1] - (c[1] - a[1]) * t) * .6; if (d < b) { b = d; bs = L.s[i - 1] + Math.sqrt(l) * t; } } return { s: bs, d: b }; };
const along = (L, s) => { s = clamp(s, 0, L.l); let i = 1; while (i < L.p.length - 1 && L.s[i] < s) i++; const a = L.p[i - 1], c = L.p[i], t = clamp((s - L.s[i - 1]) / (L.s[i] - L.s[i - 1] || 1)); return { x: lerp(a[0], c[0], t), y: lerp(a[1], c[1], t), z: lerp(a[2], c[2], t), a: Math.atan2(c[0] - a[0], c[2] - a[2]) }; };
const floor = (W, x, y, z) => { const g = W.ground(x, y + .55, z, .08); return g > -90 && Math.abs(g - y) < 1.1 ? g : y; };
// where the way doubles back (a landing, the end of a banister) it waits on the corner. Gone on, it'd be under your feet or the wrong side of a rail, and you'd turn round to follow it
const bend = (L, s0) => { for (let i = 1; i < L.p.length - 1; i++) { const s = L.s[i]; if (s < s0 + .8) continue; if (s > s0 + 9) break; const p = L.p[i], q = along(L, s + 2.4); a = p[0] - me.x, b = p[2] - me.z, c = q.x - p[0], d = q.z - p[2]; if (a * c + b * d < -.2 * hyp(a, b) * hyp(c, d) && (Math.abs(q.y - me.y) > .7 || !clear(RH.W, { x: me.x, y: me.y, z: me.z }, q))) return s; } return 1e9; };
const steep = (L, s) => Math.abs(along(L, s + .6).y - along(L, s).y) > .12;
const jump = (r, W, p, t, k) => { { const x = p.x - me.x, z = p.z - me.z, l = hyp(x, z); if (l < .7 && Math.abs(p.y - me.y) < 1) for (const m of [1, -1]) { const a = (p.a ?? r.a) + m * PI / 2, q = { x: me.x + Math.sin(a) * .75, y: p.y, z: me.z + Math.cos(a) * .75, a: p.a }; if (Math.abs(W.ground(q.x, p.y + .5, q.z, 0) - p.y) < .3 && Math.abs(W.ground(q.x + Math.sin(a) * .3, p.y + .5, q.z + Math.cos(a) * .3, 0) - p.y) < .3 && clear(W, p, q)) { p = q; break; } } } // round your feet, not through them
  const y = floor(W, p.x, p.y, p.z), d = hyp(p.x - r.x, p.z - r.z), up = y - r.y; r.hop = { x0: r.x, y0: r.y, z0: r.z, x1: p.x, y1: y, z1: p.z, a0: r.a, a1: d > .15 ? Math.atan2(p.x - r.x, p.z - r.z) : p.a ?? r.a, u: 0, T: t, k: k ?? clamp(d / 1.15, .35, 1.15), h: .06 + .15 * clamp(d / 1.1, .3, 1.25) + Math.max(0, up) * .22 + Math.max(0, -up) * .06 }; r.want = 0; };
const turn = (r, a) => { r.hop = { x0: r.x, y0: r.y, z0: r.z, x1: r.x, y1: r.y, z1: r.z, a0: r.a, a1: a, u: 0, T: .3, k: .45, h: .11 }; };
const puff = (r, n = 9) => G.bits.burst({ x: r.x, y: r.y + .25, z: r.z }, n, { c: [.96, .95, .98], sp: 1.5, up: 1.4, s: .075, g: 1.5, life: .55 });
const air = (r, dt) => { const h = r.hop; h.u += dt / h.T; const u = Math.min(1, h.u); r.x = lerp(h.x0, h.x1, u); r.z = lerp(h.z0, h.z1, u); r.gy = lerp(h.y0, h.y1, u); r.y = lerp(h.y0, h.y1, h.y1 > h.y0 ? sm(0, .62, u) : sm(.3, 1, u)); r.a = h.a0 + wrap(h.a1 - h.a0) * sm(0, .7, u); if (r.W) r.W.push(r, .11, .4, .35); if (u >= 1) { r.hop = null; r.sqv -= 1.7 * h.k; r.wait = 0; } };
const foot = (r, dt) => { const w = r.th; r.th = Math.max(0, w - dt * 5.2); if (w > .3 && r.th <= .3) { fx('thump'); r.sqv -= 1.1; G.bits.burst({ x: r.x, y: r.y + .04, z: r.z }, 5, { c: [.7, .66, .6], sp: 1.3, up: .7, s: .05, g: 3, life: .4 }); if (--r.thn > 0) r.th = 1.1; } };
const thump = (r, n) => { r.thn = n; r.th = 1.25; };
const show = (r, W, p, soft) => { if (r.box.parent !== W.root) W.root.add(r.box); Object.assign(r, { x: p.x, y: floor(W, p.x, p.y, p.z), z: p.z, a: p.a, on: 1, s: soft ? 1 : 0, pop: soft ? 0 : 1, hop: null, wait: 0, th: 0, bye: 0, want: 0, q: 0, qv: 0, W, wash: 0, arr: 0, lost: 0, et: 0, tilt: 0 }); r.gy = r.y; r.box.visible = true; };
const cut = (r, b = .5) => { r.on = 0; r.box.visible = false; r.back = b; r.hop = null; };
// the head's enough, for most people, most of the time. It only comes itself when you're properly lost: two and a half minutes on your feet and no nearer.
// Then it stays till you've got somewhere (25 metres, or half of it if it's near, or in at the right door). Walk off and leave it for a minute and it takes the hint, and it's longer before it asks again
const LOST = 150, lt = {}; const strayed = (id, d, W, dt, o = lt) => {
  if (o.id !== id) Object.assign(o, { id, W, best: d, t: 0, on: 0, no: 1 }); if (o.W !== W) { o.W = W; o.best = d; if (lg && W.id === lg.a && !lg.out) o.t = o.on = 0; }
  if (RH.busy() || RH.shot || !(d < 1e6)) return o.on;
  if (d < o.best - 3) { o.best = d; if (!o.on) o.t = 0; else if (o.from - d > Math.min(25, o.from * .55)) o.t = o.on = 0; else o.t = LOST; }
  if (d < 6) { if (!o.on) o.t = 0; return o.on; } o.t += hyp(me.vx || 0, me.vz || 0) > .5 ? dt : dt * .2;
  if (!o.on && o.t > LOST * o.no) { o.on = 1; o.from = o.best = d; o.t = LOST; } else if (o.on && o.t > LOST + 60) { o.on = o.t = 0; o.no = Math.min(4, o.no * 2); o.best = d; } return o.on;
};
let lost = 0; const stray = (W, dt) => { const p = lg && GD.st && !S().mk && spot(); lost = p ? strayed(now.id, metres(p), W, dt) : 0; };
// what gets rid of it: talk, trouble, water, wheels, and anywhere it's not your feet doing the walking
const shy = (W) => !!(RH.shot || RH.police.hunting() || me.swim || me.hidden || me.bike || me.horse || me.car || me.lad || me.calmT < 1.5 || me.threat(W) || W.foes.some(f => f.state === 'walk' && !f.dead && Math.abs(f.y - me.y) < 4 && hyp(f.x - me.x, f.z - me.z) < 14));
const near = () => { const p = now && now.place; return !!p && !!lg && !lg.out && !lg.dr && !lg.up && RH.W.id === p.a && lg.x === p.x && lg.z === p.z && hyp(p.x - me.x, p.z - me.z) < 2.7 && Math.abs(p.y - me.y) < 1.9; };
const clear = (W, a, b) => { const p = { x: 0, y: 0, z: 0 }; for (let i = 1; i < 5; i++) { const x = p.x = lerp(a.x, b.x, i / 5), z = p.z = lerp(a.z, b.z, i / 5); p.y = lerp(a.y, b.y, i / 5); W.push(p, .12, .4, .3); if (Math.abs(p.x - x) + Math.abs(p.z - z) > .02) return false; } return true; };
const walk = (W, dt) => {
  const r = R; if (!r) { if (W.t > .2 && how() > 1 && GD.st) R = make(); return; } r.t += dt; if (A.meet) return meeting(W, r, dt); const ok = !!lost && how() > 1 && !!GD.st && !S().mk && !!(rb().met || W.id !== 'home'); if (r.on && (r.W !== W || RH.busy() || RH.shot)) return cut(r, r.W !== W ? .1 : .6);
  if (!r.on) {
    if (!ok || RH.busy() || shy(W)) { r.back = Math.max(r.back, .45); return; } if ((r.back -= dt) > 0 || W.t < .35) return; const q = now.place; if (r.done === key && q && hyp(q.x - me.x, q.z - me.z) < 8) return;
    const L = path(); if (!L || L.l < 1.3) return; const s0 = proj(L, me.x, me.y, me.z).s, s = Math.min(s0 + 3.6, L.l - (L.end ? .75 : .2), bend(L, s0)); if (s - s0 < 1) return; show(r, W, along(L, s), W.t < 1.8); r.done = ''; if (r.pop) puff(r, 6); return pose(r, dt);
  }
  if (!ok || shy(W)) r.bye ||= 1;
  if (r.pop > 0) { r.pop = Math.max(0, r.pop - dt * 4.2); const u = 1 - r.pop; r.s = u < .6 ? sm(0, .6, u) * 1.16 : lerp(1.16, 1, sm(.6, 1, u)); }
  if (r.th > 0) { foot(r, dt); return pose(r, dt); }
  if (r.hop) { air(r, dt); if (r.bye > 1) { r.s = 1 - sm(.35, 1, r.hop ? r.hop.u : 1); if (!r.hop) { puff(r); return cut(r, 1.2); } } if (r.hop) return pose(r, dt); }
  if (r.bye) { r.bye = 2; jump(r, W, { x: r.x, y: r.y, z: r.z, a: r.a }, .42, .9); r.hop.h = .55; return pose(r, dt); } // up, and it doesn't come down
  if (near()) { if (!r.arr) { r.arr = 1; r.done = key; r.want = .3; thump(r, 2); } else r.bye = 1; return pose(r, dt); } r.arr = 0;
  const L = path(), v = hyp(me.vx, me.vz), dm = hyp(me.x - r.x, me.z - r.z); r.wait += dt; r.ly = r.lp = 0;
  if (L) {
    const m1 = proj(L, me.x, me.y, me.z), o = proj(L, r.x, r.y, r.z), lim = Math.min(L.l - (L.end ? .75 : .05), bend(L, m1.s)), gap = Math.min(m1.s + 3.6 + v * .42, lim) - o.s;
    if (o.d > 1.6 || dm > 15 || Math.abs(r.y - me.y) > 5) { if ((r.lost += dt) > .5) { r.lost = 0; const p = along(L, Math.min(o.s + .4, lim)); if (dm > 6 || o.d > 2.6 || !clear(W, r, p)) r.bye = 1; else jump(r, W, p, .3); return pose(r, dt); } }
    else { r.lost = 0; if (gap > (r.wait > .5 ? .9 : .4) && dm < 13) { // off again. As fast as you're going, and a bit
      const sp = Math.max(1.9, v * 1.08 + gap * .9), l = Math.min(gap, steep(L, o.s) ? clamp(.5 + v * .13, .62, 1.3) : clamp(.72 + v * .15 + (gap - 1.5) * .14, .55, 2.2)); let p = along(L, o.s + l); for (let i = 1; i < L.s.length - 1; i++) if (L.s[i] > o.s + .25 && L.s[i] < o.s + l) { p = along(L, L.s[i]); break; } r.wash = 0; jump(r, W, p, clamp(hyp(p.x - r.x, p.z - r.z) / sp, .17, .36)); return pose(r, dt); } }
  }
  // waiting. It turns round, sits up, and has a look at what's keeping you
  const b = Math.atan2(me.x - r.x, me.z - r.z), da = wrap(b - r.a), dl = r.wait; if (dl > .55 && dm < 13 && Math.abs(da) > 1.15) { turn(r, b); r.turned = 1; return pose(r, dt); }
  r.want = dl > .4 ? r.wash > 0 ? .72 : dl > 7 && Math.sin(r.t * .21) > .2 ? .12 : 1 : .12; r.ly = dl > .3 ? clamp(da, -1.15, 1.15) : 0; r.lp = (GD.tgt && GD.tgt.lad || lg && lg.lad) && dl % 4 > 2.2 ? -.75 : -.12; if (dl > 3 && Math.sin(r.t * .5) > .55) r.ly = Math.sin(r.t * 1.5) * .9;
  if (r.wash > 0) r.wash -= dt; else if (dl > 4 && Math.random() < dt * .16) r.wash = r.w0 = 2.4; else if (dl > 9 && Math.random() < dt * .07 && r.want > .9) thump(r, 1);
  pose(r, dt); asked(W, r);
};
// nobody else can see it. They can see you
const ASK = ['« Vous suivez qui, mon chou ? » Il n’y a personne, paraît-il.', '« Vous souriez à un bout de trottoir très vide. »'];
const asked = (W, r) => { const o = rb(), t = S().t || 0; if (!o.met || (o.n || 0) >= ASK.length || t < (o.nt || 0) || W.id !== 'city' && W.id !== 'under' || (r.chk = (r.chk || 0) + 1) % 20) return; const l = [...(RH.signal ? RH.signal.ps() : []), ...W.npcs.filter(n => n.on && n.talk && n.J && n.J.body)]; if (!l.some(n => hyp(n.x - me.x, n.z - me.z) < 5.5 && Math.abs(n.y - me.y) < 1.5) || !document.querySelector('#toast').classList.contains('off')) return; ui.toast(ASK[o.n || 0], 3.4); o.n = (o.n || 0) + 1; o.nt = t + 300; };
// ---- the first time. Five seconds: its back, its ears, its face, its foot, and off
const meeting = (W, r, dt) => {
  const was = A.mt, t = A.mt += dt, p = A.mp, hit = (s) => was < s && t >= s; if (r.hop) air(r, dt); if (r.th > 0) foot(r, dt);
  if (t < 1.2) { r.want = .1; r.et = sm(.45, .8, t) * 1.6; if (hit(.5)) r.fl = r.fi = 1; } if (hit(1.25)) { r.et = 0; turn(r, A.ma); } if (t > 1.6 && t < 3.5) { r.want = 1; r.lp = -.12; r.tilt = sm(2.1, 2.4, t) * .2 * (1 - sm(2.9, 3.1, t)); } if (hit(3.1)) thump(r, 2);
  if (t > 3.8) { r.tilt = 0; if (RH.shot && RH.shot.rb) RH.shot.look = [r.x, r.y + .4, r.z]; if (!r.hop) { const s = proj(p, r.x, r.y, r.z).s; if (s < p.l - .3) jump(r, W, along(p, s + (steep(p, s) ? .6 : .85)), .33); } } pose(r, dt);
};
// somewhere to look at it from: behind you if that'll do, and never through a floor
const seat = (W, r, a) => { let b = null, bs = -1; for (const s of [PI - .6, PI + .6, PI - 1.15, PI + 1.15, PI, 1.4, -1.4, .7, -.7]) for (const [d, h] of [[2.3, .95], [2.1, 1.6]]) { const x = r.x + Math.sin(a + s) * d, z = r.z + Math.cos(a + s) * d, y = r.y + h; let u = W.ray({ x: r.x, y: r.y + .6, z: r.z }, { x: x + (x - r.x) * .15, y, z: z + (z - r.z) * .15 }); for (let i = 1; i <= 8; i++) { const k = i / 8, g = W.ground(lerp(r.x, x, k), y + .3, lerp(r.z, z, k)); if (g > lerp(r.y + .12, y - .3, k)) u -= .12; } if (hyp(x - me.x, z - me.z) < .75) u -= .3; if (u > .98) return [x, y, z]; if (u > bs) { bs = u; b = [x, y, z]; } } return b; };
let mq = 0; const greet = (W, dt) => {
  if (!lost || rb().met || how() < 2 || W.id !== 'city' || !f().phone || !R || A.meet) return; const L = GD.st && !S().mk && path(); if (!L || L.l < 4.4 || RH.busy() || shy(W) || me.air > 0 || W.t < .8 || document.querySelector('#place,#sms,#ring') || !document.querySelector('#toast').classList.contains('off')) { mq = 0; return; } if ((mq += dt) < .35) return;
  rb().met = 1; const r = R, s = Math.min(proj(L, me.x, me.y, me.z).s + 2.6, L.l - 1.6); show(r, W, along(L, s), 1); const a = Math.atan2(r.x - me.x, r.z - me.z), d = seat(W, r, a), c = Math.atan2(d[0] - r.x, d[2] - r.z); me.face = a; A.ma = c + clamp(wrap(a + PI - c), -.45, .45); r.a = c + (wrap(r.a - c) < 0 ? -2.3 : 2.3); Object.assign(A, { mt: 0, mp: L, meet: 1 });
  RH.scene(async () => { RH.shot = { pos: d, look: [r.x, r.y + .45, r.z], k: 6, fov: 42, rb: 1 }; try { const t0 = performance.now(); while (A.mt < 4.7 && performance.now() - t0 < 9000) await RH.wait(30); } finally { A.meet = 0; r.wait = 0; RH.shot = null; } });
};

const A = RH.rabbit = { next, words, back, pick, mark, pin, badge, onto, row, how, get now() { return now; }, get leg() { return lg; }, get r() { return R; }, get aim() { return spot(); }, head: M, strayed, lt, get lost() { return lost; }, set lost(v) { Object.assign(lt, { on: v ? 1 : 0, t: v ? LOST : 0, from: lt.best }); }, meet: 0, mt: 0, sol: 0,
  says: () => ['Lapin blanc : non', 'Lapin blanc : juste sa tête', 'Lapin blanc : sa tête, et le reste si tu te perds'][how()], flip: () => { S().opt.rabbit = [2, 0, 1][how()]; wt = 0; RH.save(); },
  // the thing it's brought you to gets the button, when there's something else as near
  at: (x, y, z) => { const o = spot(); return !!o && !o.lad && hyp(o.x - x, o.z - z) < 1.1 && Math.abs((o.y || 0) - (y || 0)) < 1.6; }
};
{ const s0 = RH.Area.prototype.step; RH.Area.prototype.step = function (dt) { const r = s0.call(this, dt); if (!RH.S || !me.J || this.id === 'title' || !this.root) return r; try { think(this, dt); stray(this, dt); greet(this, dt); walk(this, dt); } catch (e) { if (!A.err) { A.err = e; console.warn('rabbit', e); } } return r; }; }
{ const t0 = RH.travel; RH.travel = (id) => { if (S().nodes[id]) pick('t:' + id); return t0(id); }; }
})();
