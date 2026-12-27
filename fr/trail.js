// The trail. The bedroom's where you find things out; the city's where they are.
//   You read a thread at home, go out, and photograph what's left lying about: two of the three things are out in the open, in two
//   different bits of town, and the last one's in the place itself. Then you take them home. String only goes up on the wall at home
//   (or anywhere else with a bed and a wall: W.hub), and the big one comes up outside the window. The first time you're stood by the
//   pit in the place it's about, it comes up there as well, close.
//   n.at = { which photograph: which spot }     n.air = proved, but you've not stood in front of it yet     S.stray = things nobody's posted about
//   S.f.hv = how many times you've come home. The room gets worse by it (js/trailhome.js)
//   RH.spot('key', 'area', x, z, face, 'kind', { set, y, c })     somewhere for a bit of evidence to be (js/trailspots.js, js/trailkinds.js)
(() => {
const T = THREE, G = RH.gfx, ui = RH.ui, { rnd } = RH, S = () => RH.S, PI = Math.PI, hyp = Math.hypot, wait = RH.wait, C0 = RH.CITY, SPOT = RH.SPOT, R = 0xe02418, KIND = RH.KINDS;
const TR = RH.TRAIL = { on: 1, fixed: {} }, POOL = TR.pool = {}, fx = (n) => RH.audio.fx(n), HOME = [-30, 37.4];
RH.hub = () => !!(RH.W && (RH.W.id === 'home' || RH.W.hub));
RH.spot = (id, a, x, z, r, v, o = {}) => { POOL[id] = { id, a, x, z, r, v, ...o }; };

// ---- where you are, in words
const NAMES = { west: 'Pleasant Hill', south: 'La Tranchée', air: 'L’aéroport', farm: 'Little Hope', off: 'La Zone Blanche', north: 'The Heights', cap: 'Parliament Hill', nt: 'Highside', eb: 'Eastbank', east: 'Gull Island', isle: 'Horn Island', sky: 'Terminal 2', mall: 'L’Evermore' };
TR.where = (x, z, a = 'city') => { const t = a === 'city' && RH.townAt(x, z); if (a === 'under') return 'Sous la rue'; if (t) return NAMES[t.id] || t.t; if (z < -115) return 'La Grille'; if (x < -97) return 'Les bois'; if (hyp(x, z) < 40) return 'Place Personne'; if (x < -45 && z < 30 && z > -30) return 'Le parc'; if (z > 75) return 'Près du hall des arrivées'; if (z > 26 && x > -50 && x < 45) return 'Elm Street'; if (x < -45 && z > 0) return 'Ste-Agnès'; if (x > 95) return 'Le quai'; if (x > 40 && z > -30 && z < 30) return 'Centre'; if (z < -76) return 'La voie ferrée'; return x > 40 ? 'Derrière le Plaza' : x < -10 ? 'Près de l’hôpital' : 'Près de la tour de l’horloge'; };

// ---- which bit of evidence is where
const COL = [0xc0503a, 0x3a7a8a, 0xd0903a, 0x5a5a9a, 0x4a8a5a, 0xa84a6a];
const used = () => { const s = S(), u = {}; for (const n of Object.values(s.nodes)) if (n.at) for (const i in n.at) if (!s.clues[n.id + ':' + i]) u[n.at[i]] = 1; for (const q of Object.values(s.stray || {})) for (const i in q.at) u[q.at[i]] = 1; return u; };
const hashS = TR.hash = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
TR.has = (n, i) => !!(n && n.at && n.at[i] !== undefined && POOL[n.at[i]]);
const place = (id, th, k, early, one) => {
  if (!th || th.set === 'title') return null; if (TR.fixed[k]) return { ...TR.fixed[k] };
  const own = Object.values(POOL).filter(p => p.set === th.set && !p.only); if (!own.length) return null;
  const u = used(), h = hashS(id + (k || '') + (S().salt || 7)), free = own.filter(p => !u[p.id]), a = free[h % (free.length || 1)]; if (!a) return null; const i0 = h % 3, at = { [i0]: a.id }; if (one || th.gen) return at;
  // and another, somewhere else altogether. Not far off to begin with
  const l = Object.values(POOL).filter(p => p.set !== th.set && !p.only && !u[p.id] && (p.a === 'city' || !early)), d = (p) => hyp(p.x - a.x, p.z - a.z), lo = early ? 45 : 70, hi = early ? 130 : 420, m = l.filter(p => d(p) > lo && d(p) < hi), b = m[(h >> 4) % (m.length || 1)]; if (b) at[(i0 + 1 + (h >> 9) % 2) % 3] = b.id; return at;
};
TR.assign = (n) => {
  if (n.at && Object.values(n.at).every(k => POOL[k])) return; const s = S(), th = RH.theory(n), st = s.stray && s.stray[th.set]; delete n.at; if (n.seen || RH.proved(n) || RH.shots(n).length) return;
  if (st && st.k === n.k) delete s.stray[th.set]; const at = place(n.id, th, n.k, RH.truths() < 3); if (!at) return;
  // the bit you tripped over stays where you tripped over it
  if (st && st.k === n.k && !TR.fixed[n.k]) { const [i, q] = Object.entries(st.at)[0], o = Object.values(at).filter(p => p !== q && POOL[p].set !== th.set)[0]; for (const x in at) delete at[x]; at[i] = q; if (o) at[(+i + 1) % 3] = o; }
  n.at = at;
};
// what's lying about that nobody's written up: the next one for each place. You can trip over it
const strays = () => { const s = S(), st = s.stray ||= {}, T1 = RH.story.T, have = new Set(Object.values(s.nodes).map(q => q.k)), sets = new Set(Object.values(POOL).map(p => p.set).filter(Boolean)); for (const k in st) if (!st[k].k || have.has(st[k].k) || !T1[st[k].k] || !Object.values(st[k].at).every(p => POOL[p])) delete st[k]; if (!s.f.out) return; for (const set of sets) { if (st[set] || Object.values(s.nodes).some(n => n.at && !RH.proved(n) && RH.theory(n).set === set)) continue; const k = Object.keys(T1).find(q => T1[q].set === set && !T1[q].hid && !have.has(q) && !TR.fixed[q]); if (!k) continue; const at = place('stray', T1[k], k, 0, 1); if (at) st[set] = { k, at }; } };
const add0 = RH.addNode; RH.addNode = (o) => { const n = add0(o); try { TR.assign(n); } catch (e) { console.warn('trail', e); } return n; };

// ---- putting it there
const cell = (W, s) => { W.solids.push(s); if (!W.grid) return; for (let i = Math.floor((s.x0 - 1) / 10); i <= Math.floor((s.x1 + 1) / 10); i++) for (let j = Math.floor((s.z0 - 1) / 10); j <= Math.floor((s.z1 + 1) / 10); j++) { const k = i * 1000 + j, l = W.grid.get(k); if (l) l.push(s); else W.grid.set(k, [s]); } };
const CONE = {}, GLOW = {};
TR.build = (W, p, ev, id) => {
  const [k] = ev, Y0 = p.y ?? (W.id === 'city' ? Math.max(0, C0.floor(p.x, p.z)) : Math.max(-90, W.ground(p.x, 2, p.z, .1, .4))), g = new T.Group(), V = KIND[p.v] || KIND.wall, c = p.c ?? COL[hashS(p.id) % COL.length], sn = Math.sin(p.r), cs = Math.cos(p.r), w = (x, z) => [p.x + x * cs + z * sn, p.z - x * sn + z * cs]; g.position.set(p.x, Y0, p.z); g.rotation.y = p.r; let out = {};
  // clear of the wall behind it, however near that is
  { const a = { x: p.x, y: Y0 + 1, z: p.z }, u = W.ray(a, { x: p.x - sn * 1.1, y: Y0 + 1, z: p.z - cs * 1.1 }), k = Math.max(0, .92 - u * 1.1); if (k && !p.y) { p = { ...p, x: p.x + sn * k, z: p.z + cs * k }; g.position.set(p.x, Y0, p.z); } }
  const own = (fn, mat) => { const m = W.part(fn, mat); W.root.remove(m); g.add(m); return m; };
  own(B => { B.lod = 1; V.f(B, c); B.push(0, 0, .1); out = (RH.PROP[k] || RH.PROP.card)(B, { light: (o) => { const [a, b] = w(o.x || 0, (o.z || 0) + .1); return W.light({ ...o, x: a, y: Y0 + (o.y ?? 3), z: b }); }, part: own, tick: (f) => W.tick(f), W, B, r: RH.rng(id) }, {}) || {}; B.pop(); });
  // and a bit of coloured air over it, that you can see from the far end of the road
  { const H = V.h + 1.5, a = CONE[H] ||= (() => { const q = new T.CylinderGeometry(.12, 1.75, H, 16, 1, true); q.translate(0, H / 2, 0); return q; })(), m = new T.Mesh(a, GLOW[V.l] ||= G.coneMat(V.l, .15)); m.position.set(0, .02, -.1); g.add(m); }
  W.root.add(g); const h = out.h ?? .9, [lx, lz] = w(0, 1.2), [vx, vz] = w((hashS(p.id) % 2 ? 1 : -1) * .9, .7), [cx, cz] = w(0, (out.z || .1) + .2); W.light({ x: lx, y: Y0 + h + .9, z: lz, col: 0xfff0d0, int: .9, range: 3.6 }); W.light({ x: vx, y: Y0 + V.h * .8, z: vz, col: V.l, int: 1.9, range: 7.5 });
  const s = { y0: Y0 - .2, y1: Y0 + 1.1 }, e = [w(-1.2, -.8), w(1.2, .28)]; s.x0 = Math.min(e[0][0], e[1][0]); s.x1 = Math.max(e[0][0], e[1][0]); s.z0 = Math.min(e[0][1], e[1][1]); s.z1 = Math.max(e[0][1], e[1][1]); if (hyp(RH.me.x - p.x, RH.me.z - p.z) > 3) cell(W, s);
  return { g, pin: W.clue(id, cx, Y0 + h, cz, { size: out.s || 1, up: out.up }), p, id };
};
// everything that ought to be about in here
const wanted = (a) => { const s = S(), l = []; for (const n of Object.values(s.nodes)) if (n.at) { const th = RH.theory(n); for (const i in n.at) { const p = POOL[n.at[i]], id = n.id + ':' + i; if (p && p.a === a && !s.clues[id]) l.push([p, th.ev[i], id]); } } for (const q of Object.values(s.stray || {})) { const th = RH.story.T[q.k]; for (const i in q.at) { const p = POOL[q.at[i]]; if (p && p.a === a && th) l.push([p, th.ev[i], '?' + q.k + ':' + i]); } } return l; };
let tt = 0; TR.tick = (dt, W) => {
  if ((tt -= dt) > 0 || !W || !W.def || W.id === 'title' || !W.solids || RH.going) return; tt = .3; const m = RH.me, L = W.trail ||= {}; if (!W.trail0) { W.trail0 = 1; for (const n of Object.values(S().nodes)) TR.assign(n); strays(); }
  let one = 0; for (const [p, ev, id] of wanted(W.id)) { if (L[p.id] || one || hyp(p.x - m.x, p.z - m.z) > 78) continue; if (W.towns && p.a === 'city') { const t = RH.townAt(p.x, p.z), q = t && W.towns[t.id]; if (t && (!q || q.st !== 2)) continue; } one = 1; try { L[p.id] = TR.build(W, p, ev, id); } catch (e) { L[p.id] = { id }; console.warn('trail', p.id, e); } }
  const e = G.cam.position; for (const k in L) { const q = L[k]; if (q.g) q.g.visible = hyp(q.p.x - e.x, q.p.z - e.z) < 72; }
};
{ const t = RH.phone.tick; RH.phone.tick = (dt, W) => { t(dt, W); try { TR.tick(dt, W); } catch (e) { if (!TR.bad) { TR.bad = 1; console.warn('trail', e); } } }; }
{ const f = RH.inspect; RH.inspect = async (p, ...a) => { let fresh = 0; if (p.id && p.id[0] === '?') { const k = p.id.slice(1).split(':')[0], c = RH.cur(), n = RH.addNode({ k, up: c ? c.id : undefined, d: 1 + Math.min(6, RH.truths() >> 1), how: 'found' }); fresh = 1; S().f.finds = (S().f.finds || 0) + 1; for (const q of RH.W.pins) if (q.id && String(q.id).startsWith('?' + k + ':')) q.id = n.id + q.id.slice(k.length + 1); if (!c || RH.proved(c)) S().cur = n.id; } const r = await f(p, ...a); after(String(p.id), fresh); return r; }; }
const after = (id, fresh) => { const n = S().nodes[id.split(':')[0]]; if (!n || !S().clues[id]) return; const q = RH.shots(n).length, pr = RH.proved(n); if (fresh) ui.toast('Personne n’a encore posté là-dessus. Tu es le premier.', 4); else if (!pr && q === 2) ui.toast(RH.hub() ? 'Et de deux. Elles demandent à être épinglées.' : 'Et de deux. Elles demandent à être épinglées, à la maison.', 4.5); else if (!pr && q === 1) { const h = TR.next(n); if (h) ui.toast('Et d’une. ' + h, 5); } };

// ---- what to do about it. A place and a reason; never the way
const left = (n) => { const s = S(), o = [], i = []; for (const j of [0, 1, 2]) if (!s.clues[n.id + ':' + j]) (TR.has(n, j) ? o : i).push(j); return { o, i }; };
const spotOf = TR.spotOf = (n) => { const m = RH.me, W = RH.W, d = (p) => W && p.a === W.id ? hyp(p.x - m.x, p.z - m.z) : 1e4 + (p.a === 'city' ? hyp(p.x - HOME[0], p.z - HOME[1]) : 9e3); return left(n).o.map(j => POOL[n.at[j]]).sort((a, b) => d(a) - d(b))[0]; };
TR.next = (n) => { const p = spotOf(n); if (p) return KIND[p.v].t + ' ' + TR.where(p.x, p.z, p.a) + '.'; const k = RH.theory(n).set, s = RH.spotFor(k); if (s === RH.SPOT.fly) { const f = RH.flyTo(k); return f ? inside() ? `Va à n’importe quelle porte, et choisis ${f[1]}.` : `Prends l’avion. Destination : ${f[1]}. Départs, à l’aéroport.` : 'Essaie des portes dans la rue. Il y en a une d’ouverte.'; } return s ? `Il y a quelque chose. L’endroit : ${s.n}.` : ''; };
// it's a flight, if it's a long way off: which one gets you there, or gets you to where it's on from
const inside = () => RH.W && RH.W.id === 'city' && RH.me.z > 118 && RH.me.z < 150 && Math.abs(RH.me.x) < 66;
RH.flyTo = (set) => { for (let i = 0; set && i < 6; i++) { const f = RH.FLIGHTS.find(q => q[0] === set); if (f) return f; set = RH.VIA[set]; } return null; };
// and where you go for it: the walkway from the street, or one of the gates once you're through
TR.flyAt = () => { if (!inside() || !RH.AIR) return RH.SPOT.fly; const g = RH.AIR.GATES.map(q => ({ x: q[0] + 2.4, y: 0, z: 146.6 })); return g.sort((a, b) => Math.abs(a.x - RH.me.x) - Math.abs(b.x - RH.me.x))[0]; };
const ready = (n) => !RH.proved(n) && RH.shots(n).length > 1; TR.ready = () => Object.values(S().nodes).some(ready);
const PIN = 'Tu as de quoi épingler. Rentre à la maison.', LOOK = 'Fais un tour. Il y a toujours quelque chose.';
// a rough idea of where, until you're nearly on top of it, and then you can use your eyes
TR.goal = () => { const n = RH.cur(), m = RH.me; if (!n || RH.proved(n)) return null; if (ready(n)) return { x: HOME[0], z: HOME[1], y: 0, quiet: 1 }; const p = spotOf(n); if (p) { if (p.a !== 'city' || hyp(p.x - m.x, p.z - m.z) < 30) return null; return { x: Math.round(p.x / 18) * 18, z: Math.round(p.z / 18) * 18, y: 4, quiet: 1 }; } const s = RH.spotFor(RH.theory(n).set); return s ? { x: s.x, z: s.z, y: s.y ?? 0, quiet: 1 } : null; };
TR.task = () => { const n = RH.cur(); return !n || RH.proved(n) ? TR.ready() ? PIN : LOOK : ready(n) ? PIN : TR.next(n); };
TR.inside = (n) => { const q = RH.shots(n).length, i = left(n).i.length; return RH.proved(n) ? i ? 'C’est vrai. Il en reste un peu, là-dedans.' : 'C’est vrai. Tu peux t’en aller.' : q > 1 ? 'Il y a de quoi épingler. Rapporte ça à la maison.' : i ? `Photographie la preuve. ${q} sur 2.` : 'Le reste est dehors.'; };
// the city asks here first; anything the city itself has on (W.note) still wins
{ const A = RH.areas.city, t = A.task; A.goal = () => TR.goal(); A.task = function (s, W) { return W && W.note ? W.note : TR.on ? TR.task() : t.call(this, s, W); }; }

// ---- there's always another way out, and it's never where you went in
const OUT = TR.outs = {
  street: ['city', 'in_beds', 'Tu sors par le plancher d’un magasin de lits. On te demande de retirer tes chaussures.'], wave: ['city', 'way_un_c', 'Tu ressors sur les Hauteurs. Tu descendais, pourtant. C’est presque sûr.'], metro: ['under', 'stn_cr', 'Ce n’est pas le même quai. C’est la même affiche.'], mall: ['city', 'in_cmgar', 'Tu sors du garage de quelqu’un. Un signe de tête. Ils ne posent plus de questions.'],
  airport: ['city', 'bus_south', 'Tu ressors dans la Tranchée. Tes bagages ressortent ailleurs.'], office: ['city', 'bt_10', 'L’escalier de secours ne fait que monter.'], server: ['city', 'way_ug_b', 'Les câbles ressortent sous la Grille. Toi aussi.'], clock: ['city', 'bt_14', 'Tu ressors sur un toit. Il est 2:07 ici aussi.'], lab: ['city', 'in_pharm', 'Tu ressors au fond de la pharmacie. Ton ordonnance est prête.'],
  lobby: ['city', 'bus_cap', 'L’autre porte de la Loge donne sur la colline du Parlement. Évidemment.'], dig: ['under', 'u_mark', 'Le tunnel débouche dans un marché. Quelqu’un essaie de te vendre une pelle.'], sea: ['city', 'bus_east', 'La marée te dépose sur Gull Island.'], grove: ['city', 'bus_farm', 'Les bois débouchent à Little Hope. Le hibou aussi.'], studio: ['city', 'in_film', 'Tu sors par l’écran du cinéma. Quelqu’un applaudit.'],
  ward: ['city', 'in_ebward', 'Ce n’est pas le même hôpital. C’est le même lit.'], crypt: ['under', 'u_cath', 'La crypte communique avec une cathédrale. Personne n’avait parlé d’une cathédrale.'], nick: ['city', 'in_law', 'La porte de derrière du commissariat, c’est la porte de devant du notaire. Ça fait gagner du temps.'],
  mdfair: ['city', 'in_chpub', 'Tu sors du pub. Tu n’étais pas entré dans un pub.'], hngame: ['city', 'in_game', 'Tu sors de derrière les bornes. Quelqu’un a mis ton nom dans les meilleurs scores.'], hnfar: ['city', 'in_museum', 'Tu sors d’un tableau. Un gardien le remet droit.'], hnrug: ['city', 'in_hotel', 'Tu sors de sous un tapis, dans un hôtel.']
}, REST = [['city', 'in_nite'], ['city', 'in_books'], ['city', 'in_wash'], ['under', 'stn_ph'], ['city', 'bus_north'], ['city', 'in_situp']];
const setOf = (W) => { const n = S().nodes[W.nodeId]; return n ? RH.theory(n).set : W.def.set; };
RH.out = async (quiet) => { const W = RH.W; if (RH.going) return; const set = setOf(W), far = RH.FAR.includes(set) && !SPOT[set], o = far ? ['city', 'g_fly', 'Arrivées. Ils ont passé ta ficelle aux rayons X. Deux fois.'] : OUT[set] || REST[hashS(set) % REST.length]; fx('hop'); await RH.go(o[0], o[1]); if (!quiet && o[2]) setTimeout(() => ui.toast(o[2], 4.5), 1300); };
RH.deeper = () => RH.out();
// somewhere you got to on a plane, and going back on it
RH.flown = (W = RH.W) => { const t = W && W.def && W.def.set; return !!(t && W.nodeId && RH.FAR.includes(t) && !SPOT[t] && RH.flyTo(t)); };
RH.flyHome = () => { if (RH.going) return; S().f.flyb = 1; fx('hop'); return RH.go('plane', 'back', { slow: true }); };
C0.D.push(function arrivals(C) { C.W.spawn('g_fly', -8, 0, 84.4, PI); });
// going to have a look at something. Anywhere you've been, you know the way to. Anywhere you haven't, it's out there somewhere
RH.travel = async (id) => {
  const s = S(), n = s.nodes[id], W = RH.W; if (!n || RH.going || W.nodeId === id) return; s.cur = id; s.job = null; const set = RH.theory(n).set, hs = setOf(W), far = RH.FAR.includes(set) && !SPOT[set], by = hs && (hs === set || RH.VIA[hs] === set || RH.VIA[set] === hs); RH.thin(); RH.save();
  if (n.seen || far && by) { if (W.id === 'home') await RH.areas.home.leave(W); return RH.go(id, 'in', { slow: !n.seen }); }
  if (far && W.nodeId && RH.FAR.includes(hs)) return RH.go('plane', 'in', { slow: true });
  if (W.id === 'home') await TR.leave(W); else if (W.nodeId) await RH.out(1); s.job = null; ui.refresh && ui.refresh(); setTimeout(() => { if (!ui.open) ui.toast(far ? 'Il faut prendre l’avion. C’est aux Départs, à l’aéroport.' : TR.next(n), 5); }, W === RH.W ? 0 : 1300);
};
// there isn't a way down any more, only ways in
{ const A = RH.areas; delete A.dive; const f = RH.load; if (f) RH.load = (...a) => { const r = f(...a); fix(RH.S); return r; }; }
const fix = (s) => { if (s && s.area === 'dive') { s.area = s.nodes && s.nodes[s.cur] ? s.cur : 'city'; s.spawn = undefined; } };

// ---- home, and back out again to where you were
const near = (W) => { const m = RH.me; let b = null, bd = 1e9; for (const [k, s] of Object.entries(W.spawns || {})) { if (/^(hid|sill|flat|in$|bt_)/.test(k)) continue; const d = hyp(s.x - m.x, s.z - m.z) + Math.abs((s.y || 0) - m.y) * 4; if (d < bd) { bd = d; b = [k, s]; } } return b; };
{ const go0 = RH.go; RH.go = async (a, sp, o) => {
  if (a === 'dive') { a = S().cur; sp = 'in'; } const W = RH.W, s = S(); if (s && s.f && s.f.flyb && a !== 'plane' && !RH.going) delete s.f.flyb;
  if (a === 'home' && W && !RH.going && W.id !== 'home' && s && s.f) { let q = null; if (W.id === 'city' || W.id === 'under') { const b = near(W); if (b) q = [W.id, b[0], TR.where(b[1].x, b[1].z, W.id), b[1].x, b[1].z]; } else if (W.nodeId && s.nodes[W.nodeId]) { const k = setOf(W), t = RH.spotFor(k); if (t) q = ['city', SPOT[k] ? 'g_' + k : 'g_fly', TR.where(t.x, t.z), t.x, t.z]; } if (q) s.f.bk = q; if (s.f.out) s.f.hv = (s.f.hv || 0) + 1; TR.fresh(); }
  if (W && W.id === 'home' && a === 'city' && s && s.f && s.f.phone) TR.first(); const r = await go0(a, sp, o); if (a === 'home') ui.refresh(); return r;
}; }
TR.leave = async (W) => {
  const s = S(), b = s.f.bk, one = !s.f.out, far = b && (b[0] !== 'city' || hyp(b[3] - HOME[0], b[4] - HOME[1]) > 95); let k = 0; if (far && !one) k = await ui.ask('', 'Le bus de nuit attend devant la porte. Comme toujours.', ['Elm Street, simplement', 'Là où tu en étais']); await RH.areas.home.leave(W);
  await RH.go(k ? b[0] : 'city', k ? b[1] : 'sill'); if (k) ui.toast(b[2] + '. Le chauffeur ne se retourne pas.', 3.2);
};

// ---- things to look into. RH.newLead('key') puts a thread up; TR.fresh keeps three going, all in different directions
const angle = (th) => { const s = RH.spotFor(th.set) || { x: 0, z: 0 }; return Math.atan2(s.x - HOME[0], s.z - HOME[1]); }, WANT = [];
RH.newLead = (k, o = {}) => { const s = S(), T1 = RH.story.T; if (!T1[k] || Object.values(s.nodes).some(n => n.k === k)) return null; if (o.later) { if (!WANT.some(q => q.k === k)) WANT.push({ k, ...o }); return null; } const c = RH.cur(), n = RH.addNode({ k, d: o.d || 1 + Math.min(6, RH.truths() >> 1), how: 'found', up: c ? c.id : undefined }); if (o.cur) s.cur = n.id; RH.save(); return n; };
TR.first = () => { const s = S(); if (Object.keys(s.nodes).length > 1) return; for (const k of ['grave', 'mcdrop']) RH.newLead(k, { d: 1 }); s.ph ||= {}; (s.ph.pend ||= []).push({ f: 'ALERTES 5CHAN', t: 'Deux nouveaux sujets sur /207/. L’un parle du cimetière. L’autre des coursiers. Il faut bien que quelqu’un aille voir.', in: 38 }); };
TR.fresh = () => {
  const s = S(), T1 = RH.story.T; if (!s.f.out) return 0; const live = Object.values(s.nodes).filter(n => !RH.proved(n) && !RH.shots(n).length && !n.seen), sets = new Set(live.map(n => RH.theory(n).set)), have = new Set(Object.values(s.nodes).map(n => n.k)), hv = s.f.hv || 0; let k = 0;
  for (const q of WANT) if (!have.has(q.k) && T1[q.k] && hv >= (q.from || 0) && (!q.when || q.when(s)) && k < 1) { const n = RH.newLead(q.k); if (n) { live.push(n); sets.add(T1[q.k].set); have.add(q.k); k++; } }
  while (live.length < 3 && k < 2) { const l = Object.keys(T1).filter(q => !have.has(q) && !T1[q].hid && !sets.has(T1[q].set) && (SPOT[T1[q].set] || RH.truths() > 4 && !live.some(n => RH.FAR.includes(RH.theory(n).set)))).slice(0, 14); if (!l.length) break; const a = live.map(n => angle(RH.theory(n))), best = l.map(q => [Math.min(9, ...a.map(v => Math.abs(RH.ang(v, angle(T1[q]))))) + rnd(hashS(q) % 997 + (s.salt || 0) % 997) * .9, q]).sort((x, y) => y[0] - x[0])[0][1], n = RH.newLead(best); if (!n) break; live.push(n); sets.add(T1[best].set); have.add(best); k++; }
  return k;
};
// the leads you've taken, for the phone
TR.leads = () => { const s = S(); return Object.values(s.nodes).filter(n => s.read[n.id] && !RH.proved(n) || n.id === s.cur && !RH.proved(n)).reverse().map(n => ({ n, q: RH.shots(n).length, ready: ready(n), on: n.id === s.cur, t: RH.theory(n).s, d: ready(n) ? 'De quoi épingler. À rapporter à la maison.' : RH.shots(n).length + ' sur 3. ' + TR.next(n) })); };

// ---- it's true, and it's outside
const LOOKS = ['Ça regarde à l’intérieur. C’est juste pour voir si tu dors.', 'Les pigeons se sont tous poussés pour lui faire de la place.', 'Aucune autre fenêtre ne s’allume.', 'Il a posé la main sur l’immeuble. Il fait très attention.', 'En face, quelqu’un tire ses rideaux, sans regarder.', 'Il attend que tu en aies fini avec la ficelle. Puis il hoche la tête.', 'Il souffle sur la vitre, et y écrit quelque chose, à l’envers.'];
const reveal0 = RH.reveal; RH.reveal = Object.assign((W, n, pair) => W.id === 'home' || W.hub ? home(W, n, pair) : reveal0(W, n, pair), reveal0);
const home = (W, n, pair) => RH.scene(async () => {
  const th = RH.theory(n), [h, d] = th.l[pair], m = RH.me; ui.hush(); n.air = n.seen ? undefined : 1; await wait(150); if (W.id !== 'home') { fx('truth'); RH.shake(.4); await ui.truth(h, d); return ui.say('', 'Quelque chose de grand passe, dehors. Ça ne s’arrête pas.'); }
  for (const g of W.giants || []) { g.dead = 1; W.root.remove(g.root); } W.giants = null; W.pit = { x: -.2, y: 1.3, z: -19, s: .62, ry: 0 }; m.place({ x: -1.25, y: 0, z: -1.15, face: PI }); m.pose = 'gawp'; const P = innerHeight > innerWidth; RH.shot = { pos: [.85, 1.55, 2.2], look: [-.3, 1.8, -3], cut: true, k: 1, fov: P ? 62 : 44 }; const g = RH.hang(W, th); for (const q of g) q.up = 0; fx('roar'); for (let i = 0; i < 9; i++) { RH.shake(.22); await wait(270); } fx('boom'); RH.shot = { pos: [.3, 1.7, 1], look: [-.2, 2.05, -3], k: .8, fov: P ? 60 : 46 }; await wait(700); fx('truth'); await ui.truth(h, d); const f = S().f; f.lks = (f.lks || 0) + 1; await RH.say(['', LOOKS[(f.lks - 1) % LOOKS.length]]); m.pose = null; f.lastg = n.id;
});
// the first time you're stood in front of it
TR.pit = (W, n) => { W.tick(() => { const p = W.pit; if (!p || !n.air || !RH.proved(n) || RH.busy() || RH.shot || W.t < 2) return; const m = RH.me, q = p.stage || p; if (hyp(m.x - q.x, m.z - q.z) > 11 || Math.abs(m.y - (q.y ?? p.y)) > 5) return; n.air = undefined; RH.save(); const o = n.o || Object.keys(n.l); reveal0(W, n, o[o.length - 1]); }); };
TR.fixSave = fix;
})();
