// Admin mode: go anywhere, start anything, have everything. It keeps its own save, so your real one's never touched.
(() => {
const { el, $, clamp, damp } = RH, I = RH.in, S = () => RH.S, wait = (ms) => new Promise(r => setTimeout(r, ms));
const A = RH.admin = { on: false, god: 0, fly: 0, fast: 0, ko: 0, cops: 1, calm: 0, tough: null, tab: 'go', many: 1 };

// ---- in and out
A.enter = async () => {
  RH.slot = '_admin'; if (!RH.load()) RH.S = RH.fresh(); A.on = true; RH.begin(); const s = S(); Object.assign(s.f, { start: 1, up: 1, phone: 1, out: 1, cityin: 1, thumb: 9, city: 1, seen: 1 }); s.weps = {}; for (const k in RH.WEP) s.weps[k] = 1; s.btn = Math.max(500, s.btn || 0); s.hp = RH.hpMax(); s.ob = 8; s.heat = 0;
  s.found = {}; for (const k in RH.SPOT) if (RH.SPOT[k].t) s.found[k] = 1; s.map = {}; for (let i = -22; i < 35; i++) for (let j = -14; j < 36; j++) s.map[i + '_' + j] = 1; RH.save(); await RH.go('city', 'flat'); A.open();
};
A.leave = () => { A.on = false; Object.assign(A, { god: 0, fly: 0, fast: 0, ko: 0, cops: 1, calm: 0, tough: null }); RH.slot = ''; if (!RH.load()) { RH.S = RH.fresh(); RH.begin(); } const b = $('#bAdmin'); if (b) b.classList.add('off'); };

// ---- getting about
const idle = async (n = 60) => { for (let i = 0; i < n && RH.busy(); i++) await wait(100); };
// somewhere you can stand, as near as it goes
const stand = (x, y, z, near = 0) => { const W = RH.W; for (const r of near ? [near, near + .7, near + 1.6, 0] : [0, .8, 1.6, 2.6, 4]) for (let i = 0; i < (r ? 12 : 1); i++) { const a = i * Math.PI / 6, q = { x: x + Math.sin(a) * r, y, z: z + Math.cos(a) * r }, g = W.ground(q.x, y + .6, q.z), ox = q.x, oz = q.z; if (g < y - 2.5 || g < -50) continue; q.y = g; W.push(q, .3); if (Math.hypot(q.x - ox, q.z - oz) > .05) continue; return { ...q, face: r ? Math.atan2(x - q.x, z - q.z) : RH.me.face }; } return null; };
// the place has to be there before you can be stood on it
const come = (x, y, z) => { const W = RH.W, m = RH.me; if (!W.towns || !W.grid) return; const [a, b, c] = [m.x, m.y, m.z]; m.x = x; m.y = y; m.z = z; try { RH.streamTowns.step(W); } finally { m.x = a; m.y = b; m.z = c; } };
const put = (x, y, z, near) => { come(x, y, z); let p = stand(x, y, z, near); if (p && RH.W.stuck(p)) p = null; if (!p && RH.W.free) { const f = RH.W.free(x, y, z, { far: 9 }); if (f) p = { ...f, face: RH.me.face }; } if (!p) { RH.ui.toast('Il n’y a rien où poser les pieds, là.'); return false; } RH.me.place(p); RH.W.safe = { ...p }; RH.cut && RH.cut(); RH.audio.fx('door'); return true; };
A.at = (x, z) => { const W = RH.W, top = W.cells ? RH.me.y + 2 : 90; come(x, RH.me.y, z); let g = W.ground(x, top, z); if (g < -50) return RH.ui.toast('Il n’y a rien où poser les pieds, là.'); if (RH.ui.open) RH.ui.close(); put(x, g, z); };
const node = (k) => { let n = Object.values(S().nodes).find(q => q.k === k); if (!n) n = RH.addNode({ k, d: 3, up: S().cur || undefined, how: 'found' }); return n; };
const dig = async (n) => { n.seen = 1; S().cur = n.id; S().read[n.id] = 1; await RH.go(n.id, 'in'); };
const goCity = async (sp) => { if (RH.W.id !== 'city') await RH.go('city', sp); else { const p = RH.W.spawns[sp]; if (p) { RH.me.place(p); RH.W.safe = { ...p }; RH.cut && RH.cut(); RH.audio.fx('door'); } } };
const spot = async (k) => { const q = RH.SPOT[k], g = 'g_' + k; if (RH.W.id !== 'city') await RH.go('city', 'flat', { mute: true }); await idle(); if (RH.W.spawns[g]) return goCity(g); come(q.x, q.y ?? 0, q.z); put(q.x, q.y ?? Math.max(0, RH.W.ground(q.x, 3, q.z)), q.z); };

// ---- missions
const T = () => RH.story.T, area = async (a) => { if (RH.W.id === a || RH.W.def.set === a) return; if (!a || a === 'city') return RH.go('city', 'flat', { mute: true }); if (RH.areas[a]) return RH.go(a, undefined, { mute: true }); const k = Object.keys(T()).find(k => T()[k].set === a); if (k) await dig(node(k)); };
const job = async (id) => { const d = RH.JOBS[id]; await area(d.area); await idle(150); if (RH.jobs.live(id)) RH.jobs.drop(id); delete (S().jobs ||= {})[id]; if (d.who && d.at) { put(d.at[0], d.at[1], d.at[2], 1.5); RH.ui.toast(`${d.n}. Parle à ${d.who[1]}.`, 4); } else { RH.jobs.start(id); await wait(60); A.next(); } };
A.next = () => { const m = RH.me, W = RH.W, g = RH.jobs.goal(W); if (g) return put(g.x, g.y ?? 0, g.z, 1.2); const l = W.pins.filter(p => p.kind === 'clue' && !S().clues[p.id]), l2 = l.filter(p => Math.hypot(p.x - m.x, p.z - m.z) > 3.5), p = (l2.length ? l2 : l).sort((a, b) => (a.went || 0) - (b.went || 0) || Math.hypot(a.x - m.x, a.z - m.z) - Math.hypot(b.x - m.x, b.z - m.z))[0]; if (p) { p.went = (p.went || 0) + 1; return put(p.x, p.y - .6, p.z, 1.8) || put(p.x, 0, p.z, 1.8); } const q = W.def.goal && W.def.goal(S(), W); if (q) return put(q.x, q.y ?? 0, q.z, 1.2); RH.ui.toast('Plus rien à trouver ici.'); };
// a photograph of whatever it was, without the bother
const card = (t) => { const c = document.createElement('canvas'); c.width = 220; c.height = 176; const x = c.getContext('2d'); x.fillStyle = '#2a3358'; x.fillRect(0, 0, 220, 176); x.fillStyle = '#f2c230'; x.font = '26px Cut'; x.textAlign = 'center'; String(t).split(' ').reduce((l, w) => { const k = l[l.length - 1]; if ((k + ' ' + w).length > 14 && k) l.push(w); else l[l.length - 1] = (k + ' ' + w).trim(); return l; }, ['']).slice(0, 5).forEach((s, i, l) => x.fillText(s, 110, 96 + (i - (l.length - 1) / 2) * 30)); return c.toDataURL('image/jpeg', .7); };
const prove = async () => { const n = S().nodes[RH.W.nodeId]; for (let i = 0; i < 3; i++) { const id = n.id + ':' + i; if (!S().clues[id]) S().clues[id] = card(RH.clue(id).t); for (const p of RH.W.pins) if (p.id === id) p.found = true; } const pr = ['01', '02', '12'].find(p => !n.l[p]); if (!pr) return RH.ui.toast('Tu as tout prouvé sur celle-là.'); RH.prove(n, pr); n.news = pr; RH.save(); await RH.reveal(RH.W, n, pr); await wait(250); if (!RH.busy()) RH.ui.burrow(n.id); };
const foes = (kind) => { const m = RH.me, W = RH.W; for (let i = 0; i < A.many; i++) { const a = m.face + (i - (A.many - 1) / 2) * .6, p = stand(m.x + Math.sin(a) * 4.2, m.y, m.z + Math.cos(a) * 4.2) || { x: m.x + Math.sin(a) * 1.5, y: m.y, z: m.z + Math.cos(a) * 1.5 }; W.foe(kind, p.x, p.y, p.z, { state: 'walk', face: a + Math.PI }); } };

// ---- the panel
const NAME = { street: 'Sous Elm Street', airport: 'L’aéroport', egypt: 'Le Caire', egtomb: 'Dans la pyramide', egshow: 'Le spectacle, au Caire', desert: 'Le désert', nvunder: 'Sous le désert', ice: 'Le bord de la glace', hollow: 'L’intérieur de la Terre', edweather: 'La fabrique de météo', sea: 'La mer', seship: 'Le bateau fantôme', atlantis: 'L’Atlantide', grove: 'Les bois', loch: 'Le loch', wdtwin: 'L’autre village', forty: 'Ville 40', bunker: 'Sous Ville 40', c4elm: 'L’autre Elm Street', office: 'Intérim Permanent', lab: 'Le sous-sol de l’hôpital', studio: 'Studio 13', server: 'Sans Fenêtres', wave: 'Le mât', metro: 'Halte Creuse', clock: 'La tour de l’horloge', mall: 'Avalon Plaza', lobby: 'La Loge', dig: 'Les fouilles', ward: 'St-Wakefield', crypt: 'La crypte', nick: 'Le commissariat', point: 'Le cap du Lièvre', ptship: 'Le bateau de nuit', mdfair: 'Le Vieil Avalon', mdarch: 'Sous le musée', rgfarm: 'Champs calmes', rgring: 'L’Anneau', hngame: 'Dans la borne', hnfar: 'Le bureau lointain' };
const FAR = ['egypt', 'egtomb', 'egshow', 'desert', 'nvunder', 'ice', 'hollow', 'edweather', 'sea', 'seship', 'atlantis', 'grove', 'loch', 'wdtwin', 'forty', 'bunker', 'c4elm', 'point', 'ptship', 'mdfair', 'mdarch', 'rgfarm', 'rgring', 'hngame', 'hnfar'];
const FOES = { watcher: 'Homme en noir', reptile: 'Lézard masqué', cop: 'Policier', mib: 'Agent', temp: 'Intérimaire', grey: 'Alien', soldier: 'Soldat', dummy: 'Mannequin', mummy: 'Momie', jackal: 'Chacal', bunny: 'Costume de lapin', long: 'Le long' };
A.open = () => {
  if (RH.ui.open || RH.busy()) return; $('#bAdmin').classList.add('off'); const e = RH.ui.sheet('admin', 'Admin'), h = e.querySelector('header'), sc = el('div', 'scroll'), tabs = el('nav'); h.insertBefore(tabs, h.lastChild); e.append(sc);
  const run = (f) => async () => { RH.audio.fx('tap'); RH.ui.close(); try { await f(); } catch (err) { console.warn('admin', err); RH.ui.toast('Celui-là n’a pas marché.'); } RH.save(); };
  let g; const head = (t) => { sc.append(el('h2', '', t)); g = el('div', 'gr'); sc.append(g); }, b = (t, f, on, small) => { const w = el('button', 'opt' + (on ? ' on' : ''), t + (small ? `<small>${small}</small>` : '')); w.onclick = f; g.append(w); }, sw = (t, k, small) => b(t, () => { A[k] = A[k] ? 0 : 1; RH.audio.fx('tap'); if (k === 'fly') fly(); draw(); }, A[k], small);
  const draw = () => {
    const y = sc.scrollTop; sc.innerHTML = ''; tabs.innerHTML = ''; for (const [k, t] of [['go', 'Aller'], ['jobs', 'Missions'], ['you', 'Pouvoirs'], ['fight', 'Combats']]) { const w = el('button', 'key' + (A.tab === k ? ' on' : ''), t); w.onclick = () => { A.tab = k; RH.audio.fx('tap'); draw(); sc.scrollTop = 0; }; tabs.append(w); }
    if (A.tab === 'go') {
      head('Ici'); b('Prochain indice', run(A.next)); if (RH.W.id === 'city' || RH.W.id !== 'home') b('Choisir sur la carte', run(() => RH.ui.map())); if (S().nodes[RH.W.nodeId]) { b('Prouver cette théorie', run(prove)); } b('Un étage inédit', run(() => dig(RH.madeUp(3 + Math.floor(Math.random() * 8)))));
      head('Au loin'); for (const s of FAR) { const k = Object.keys(T()).find(k => T()[k].set === s); if (k) b(NAME[s], run(() => dig(node(k)))); }
      head('New Avalon'); b('Devant chez toi', run(() => goCity('flat'))); b('Appartement 4B', run(() => RH.go('home', 'bed'))); b('Sur les toits', run(() => goCity('sill'))); b('Les égouts', run(() => RH.go('sewer'))); b('Le quai (nager)', run(async () => { if (RH.W.id !== 'city') await RH.go('city', 'flat', { mute: true }); await idle(); put(115.5, .2, 12); })); for (const k in RH.SPOT) { const q = RH.SPOT[k], t = q.t || (k === 'fly' ? 'Départs' : ''); if (t) b(t[0] + t.slice(1).toLowerCase(), run(() => spot(k))); }
      head('Endroits étranges'); b('Les pièces jaunes', run(() => { S().back = { a: 'city', k: 'hole' }; return RH.go('yellow', 'in'); })); b('Une cellule', run(() => RH.go('cell', 'in')));
      { const nm = (k) => { const d = RH.areas[k], n = d && d.name; return k === 'voxflat' ? 'L’appartement d’Iris' : typeof n === 'string' && n ? n : ''; }, had = new Set(['city', 'home', 'sewer', 'yellow', 'cell', 'plane', ...FAR]), l = Object.keys(RH.areas).filter(k => !had.has(k) && nm(k)), ins = l.filter(k => k.startsWith('in_')), go = (k) => run(async () => { S().f.adm = 1; await RH.go(k); });
        head('Partout ailleurs'); for (const k of l) if (!ins.includes(k)) b(nm(k), go(k)); if (ins.length) { head('À l’intérieur'); for (const k of ins) b(nm(k), go(k)); } }
      head('Toutes les théories'); for (const k in T()) b(T()[k].n, run(() => dig(node(k))), 0, NAME[T()[k].set] ? NAME[T()[k].set].toLowerCase() : '');
    } else if (A.tab === 'jobs') {
      const k = RH.jobs.active(); if (k) { head(RH.JOBS[k].n); b('M’y emmener', run(async () => { const j = RH.JOBS[k], q = j.steps[S().jobs[k].i]; await area(q.area || j.area); await idle(); A.next(); })); b('Passer cette étape', run(() => RH.jobs.next(k))); }
      const by = { city: [] }; for (const id in RH.JOBS) (by[RH.JOBS[id].area || 'city'] ||= []).push(id); for (const a in by) { head(a === 'city' ? 'New Avalon' : NAME[a] || (RH.areas[a] && typeof RH.areas[a].name === 'string' && RH.areas[a].name) || a); for (const id of by[a]) b(RH.JOBS[id].n, run(() => job(id)), 0, RH.jobs.done(id) ? 'fait' : ''); }
    } else if (A.tab === 'you') {
      head('Toi'); sw('Invincible', 'god'); sw('Voler à travers les murs', 'fly', I.touch ? 'SAUT monte, COUP descend' : 'Space goes up, click goes down'); sw('Courir vite', 'fast'); sw('K.-O. en un coup', 'ko');
      b('Remplir mes cœurs', () => { S().hp = RH.hpMax(); RH.audio.fx('coin'); }); b('500 boutons de plus', () => { RH.coins(500); }); 
      head('Ce qui te poursuit'); b('Pas de police', () => { A.cops = A.cops ? 0 : 1; if (!A.cops) { S().heat = 0; RH.police.calm(RH.W); } draw(); }, !A.cops); for (const n of [1, 3, 5]) b('Recherché : ' + n, run(() => { A.cops = 1; S().heat = Math.min(5.9, n + .8); RH.ui.toast('Ils sont à tes trousses.'); }), A.cops && Math.floor(S().heat || 0) === n);
      head('Ce que tu vois'); b('Ne jamais voir de choses', () => { A.calm = A.calm ? 0 : 1; draw(); }, A.calm); b('Ouvrir l’œil en grand', run(() => { A.calm = 0; S().ob = 88; RH.ui.toast('Tu commences à voir des choses.'); }));
    } else {
      head('Quel niveau ?'); for (const [t, v] of [['Selon ma partie', null], ['Début du jeu', 0], ['Milieu', .5], ['Fin du jeu', 1]]) b(t, () => { A.tough = v; RH.audio.fx('tap'); draw(); }, A.tough === v);
      head('Combien ?'); for (const n of [1, 2, 3, 5]) b(String(n), () => { A.many = n; RH.audio.fx('tap'); draw(); }, A.many === n);
      head('Les combattre ici'); for (const k in FOES) if (RH.FOE[k]) b(FOES[k], run(() => foes(k))); b('Renvoyer tout le monde', run(() => { for (const f of [...RH.W.foes]) if (!f.custom && !f.keep) RH.W.gone(f, 'quiet'); }));
      head('Ce que tu as en main'); for (const k in RH.WEP) b(RH.WEP[k].n[0] + RH.WEP[k].n.slice(1).toLowerCase(), () => { (S().weps ||= {})[k] = 1; S().wep = k; RH.audio.fx('tap'); draw(); }, (S().wep || 'fist') === k);
    }
    sc.scrollTop = y;
  };
  draw(); return e.done;
};

// ---- what the switches do
let fy = null; const fly = () => { const m = RH.me; if (A.fly) { fy = m.y + .5; m.swim = null; m.lad = null; m.atk = null; } else { fy = null; const W = RH.W, g = W.ground(m.x, m.y + 1, m.z); if (g < -50) { m.place(W.safe); return; } const p = { x: m.x, y: m.y, z: m.z }; W.push(p, .3); m.place({ ...p, y: g, face: m.face }); } };
A.ready = () => {
  const me = RH.me, step = me.step, level = RH.police.level, add = RH.police.add, tough = RH.tough, down = RH.downed, black = RH.blackout, strike = RH.Area.prototype.strike;
  me.step = function (dt, W) {
    if (!A.on || W.def.fly) return step.call(this, dt, W); if (A.god) S().hp = RH.hpMax(); if (A.calm) S().ob = Math.min(S().ob, 6);
    if (A.fly) { const b = RH.busy(), v = W.view, a = v.yaw + v.off, ix = b ? 0 : I.mx, iy = b ? 0 : I.my, sp = A.fast ? 26 : 13; if (fy === null) fy = this.y; if (!b) { if (I.hop) fy += 3; if (I.hit) fy -= 3; } I.hop = I.hit = 0; fy = clamp(fy, -12, 90); this.vx = (ix * Math.cos(a) + iy * Math.sin(a)) * sp; this.vz = (-ix * Math.sin(a) + iy * Math.cos(a)) * sp; this.x += this.vx * dt; this.z += this.vz * dt; this.y = damp(this.y, fy, 6, dt); this.vy = 0; this.air = .2; this.top = this.y; this.safeT = .3; if (Math.hypot(ix, iy) > .1) this.face = Math.atan2(this.vx, this.vz); return this.show(dt, W); }
    if (!A.fast) return step.call(this, dt, W); const o = W.def.speed; W.def.speed = (o || 5.5) * 1.8; try { return step.call(this, dt, W); } finally { W.def.speed = o; }
  };
  RH.police.level = () => A.on && !A.cops ? 0 : level(); RH.police.add = (v) => { if (!(A.on && !A.cops)) add(v); };
  RH.tough = () => A.on && A.tough !== null ? A.tough : tough();
  RH.downed = (f, o) => { if (A.on && A.god) { S().hp = RH.hpMax(); return; } return down(f, o); };
  RH.blackout = (h) => { if (A.on && (A.god || A.calm) && !h) { S().ob = 6; return; } return black(h); };
  RH.Area.prototype.strike = function (f, m, w, who) { if (A.on && A.ko && who === RH.me && f.J.body) { f.gap = 1; m = { ...m, d: 99, big: 1 }; } return strike.call(this, f, m, w, who); };
  const b = el('button', 'key off', 'ADMIN'); b.id = 'bAdmin'; b.onclick = () => A.open(); $('#ui').append(b); const r = el('small'); let rt = 0; b.append(r); setInterval(() => { b.classList.toggle('off', !A.on || RH.busy()); if (A.on && ++rt % 3 === 0) { const P = RH.pace; r.textContent = Math.round(P.fps) + ' / ' + Math.round(P.hz); } }, 150); // pictures a second, and how many the screen would take
  addEventListener('keydown', (e) => { if (A.on && e.code === 'Backquote') { if (RH.ui.open === 'admin') RH.ui.close(); else A.open(); } });
};
})();
