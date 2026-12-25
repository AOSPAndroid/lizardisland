// Admin mode: go anywhere, start anything, have everything. It keeps its own save, so your real one's never touched.
(() => {
const { el, $, clamp, damp } = RH, I = RH.in, S = () => RH.S, wait = (ms) => new Promise(r => setTimeout(r, ms));
const A = RH.admin = { on: false, god: 0, fly: 0, fast: 0, ko: 0, cops: 1, calm: 0, tough: null, peace: 0, tab: 'go', many: 1 };

// ---- in and out
A.enter = async () => {
  RH.slot = '_admin'; if (!RH.load()) RH.S = RH.fresh(); A.on = true; A.peace = RH.S.f.peace ? 1 : 0; RH.begin(); const s = S(); Object.assign(s.f, { start: 1, up: 1, phone: 1, out: 1, cityin: 1, thumb: 9, city: 1, seen: 1 }); s.weps = {}; for (const k in RH.WEP) s.weps[k] = 1; s.btn = Math.max(500, s.btn || 0); s.hp = RH.hpMax(); s.ob = 8; s.heat = 0;
  s.found = {}; for (const k in RH.SPOT) if (RH.SPOT[k].t) s.found[k] = 1; s.map = {}; for (let i = -22; i < 35; i++) for (let j = -14; j < 36; j++) s.map[i + '_' + j] = 1; RH.save(); await RH.go('city', 'flat'); A.open();
};
A.leave = () => { A.on = false; Object.assign(A, { god: 0, fly: 0, fast: 0, ko: 0, cops: 1, calm: 0, tough: null, peace: 0 }); RH.slot = ''; if (!RH.load()) { RH.S = RH.fresh(); RH.begin(); } const b = $('#bAdmin'); if (b) b.classList.add('off'); };

// ---- getting about
const idle = async (n = 60) => { for (let i = 0; i < n && RH.busy(); i++) await wait(100); };
// somewhere you can stand, as near as it goes
const stand = (x, y, z, near = 0) => { const W = RH.W; for (const r of near ? [near, near + .7, near + 1.6, 0] : [0, .8, 1.6, 2.6, 4]) for (let i = 0; i < (r ? 12 : 1); i++) { const a = i * Math.PI / 6, q = { x: x + Math.sin(a) * r, y, z: z + Math.cos(a) * r }, g = W.ground(q.x, y + .6, q.z), ox = q.x, oz = q.z; if (g < y - 2.5 || g < -50) continue; q.y = g; W.push(q, .3); if (Math.hypot(q.x - ox, q.z - oz) > .05) continue; return { ...q, face: r ? Math.atan2(x - q.x, z - q.z) : RH.me.face }; } return null; };
// the place has to be there before you can be stood on it
const come = (x, y, z) => { const W = RH.W, m = RH.me; if (!W.towns || !W.grid) return; const [a, b, c] = [m.x, m.y, m.z]; m.x = x; m.y = y; m.z = z; try { RH.streamTowns.step(W); } finally { m.x = a; m.y = b; m.z = c; } };
const put = (x, y, z, near) => { come(x, y, z); let p = stand(x, y, z, near); if (p && RH.W.stuck(p)) p = null; if (!p && RH.W.free) { const f = RH.W.free(x, y, z, { far: 9 }); if (f) p = { ...f, face: RH.me.face }; } if (!p) { RH.ui.toast('There’s nothing to stand on there.'); return false; } RH.me.place(p); RH.W.safe = { ...p }; RH.cut && RH.cut(); RH.audio.fx('door'); return true; };
A.at = (x, z) => { const W = RH.W, top = W.cells ? RH.me.y + 2 : 90; come(x, RH.me.y, z); let g = W.ground(x, top, z); if (g < -50) return RH.ui.toast('There’s nothing to stand on there.'); if (RH.ui.open) RH.ui.close(); put(x, g, z); };
const node = (k) => { let n = Object.values(S().nodes).find(q => q.k === k); if (!n) n = RH.addNode({ k, d: 3, up: S().cur || undefined, how: 'found' }); return n; };
const dig = async (n) => { n.seen = 1; S().cur = n.id; S().read[n.id] = 1; await RH.go(n.id, 'in'); };
const goCity = async (sp) => { if (RH.W.id !== 'city') await RH.go('city', sp); else { const p = RH.W.spawns[sp]; if (p) { RH.me.place(p); RH.W.safe = { ...p }; RH.cut && RH.cut(); RH.audio.fx('door'); } } };
const spot = async (k) => { const q = RH.SPOT[k], g = 'g_' + k; if (RH.W.id !== 'city') await RH.go('city', 'flat', { mute: true }); await idle(); if (RH.W.spawns[g]) return goCity(g); come(q.x, q.y ?? 0, q.z); put(q.x, q.y ?? Math.max(0, RH.W.ground(q.x, 3, q.z)), q.z); };

// ---- missions
const T = () => RH.story.T, area = async (a) => { if (RH.W.id === a || RH.W.def.set === a) return; if (!a || a === 'city') return RH.go('city', 'flat', { mute: true }); if (RH.areas[a]) return RH.go(a, undefined, { mute: true }); const k = Object.keys(T()).find(k => T()[k].set === a); if (k) await dig(node(k)); };
const job = async (id) => { const d = RH.JOBS[id]; await area(d.area); await idle(150); if (RH.jobs.live(id)) RH.jobs.drop(id); delete (S().jobs ||= {})[id]; if (d.who && d.at) { put(d.at[0], d.at[1], d.at[2], 1.5); RH.ui.toast(`${d.n}. Talk to ${d.who[1]}.`, 4); } else { RH.jobs.start(id); await wait(60); A.next(); } };
A.next = () => { const m = RH.me, W = RH.W, g = RH.jobs.goal(W); if (g) return put(g.x, g.y ?? 0, g.z, 1.2); const l = W.pins.filter(p => p.kind === 'clue' && !S().clues[p.id]), l2 = l.filter(p => Math.hypot(p.x - m.x, p.z - m.z) > 3.5), p = (l2.length ? l2 : l).sort((a, b) => (a.went || 0) - (b.went || 0) || Math.hypot(a.x - m.x, a.z - m.z) - Math.hypot(b.x - m.x, b.z - m.z))[0]; if (p) { p.went = (p.went || 0) + 1; return put(p.x, p.y - .6, p.z, 1.8) || put(p.x, 0, p.z, 1.8); } const q = W.def.goal && W.def.goal(S(), W); if (q) return put(q.x, q.y ?? 0, q.z, 1.2); RH.ui.toast('Nothing left to find here.'); };
// a photograph of whatever it was, without the bother
const card = (t) => { const c = document.createElement('canvas'); c.width = 220; c.height = 176; const x = c.getContext('2d'); x.fillStyle = '#2a3358'; x.fillRect(0, 0, 220, 176); x.fillStyle = '#f2c230'; x.font = '26px Cut'; x.textAlign = 'center'; String(t).split(' ').reduce((l, w) => { const k = l[l.length - 1]; if ((k + ' ' + w).length > 14 && k) l.push(w); else l[l.length - 1] = (k + ' ' + w).trim(); return l; }, ['']).slice(0, 5).forEach((s, i, l) => x.fillText(s, 110, 96 + (i - (l.length - 1) / 2) * 30)); return c.toDataURL('image/jpeg', .7); };
const prove = async () => { const n = S().nodes[RH.W.nodeId]; for (let i = 0; i < 3; i++) { const id = n.id + ':' + i; if (!S().clues[id]) S().clues[id] = card(RH.clue(id).t); for (const p of RH.W.pins) if (p.id === id) p.found = true; } const pr = ['01', '02', '12'].find(p => !n.l[p]); if (!pr) return RH.ui.toast('You’ve proved all of this one.'); RH.prove(n, pr); n.news = pr; RH.save(); await RH.reveal(RH.W, n, pr); await wait(250); if (!RH.busy()) RH.ui.burrow(n.id); };
const foes = (kind) => { const m = RH.me, W = RH.W; for (let i = 0; i < A.many; i++) { const a = m.face + (i - (A.many - 1) / 2) * .6, p = stand(m.x + Math.sin(a) * 4.2, m.y, m.z + Math.cos(a) * 4.2) || { x: m.x + Math.sin(a) * 1.5, y: m.y, z: m.z + Math.cos(a) * 1.5 }; W.foe(kind, p.x, p.y, p.z, { state: 'walk', face: a + Math.PI }); } };

// ---- the panel
const NAME = { street: 'Under Elm Street', airport: 'The airport', egypt: 'Cairo', egtomb: 'Inside the pyramid', egshow: 'The show, in Cairo', desert: 'The desert', nvunder: 'Under the desert', ice: 'The edge of the ice', hollow: 'Inside the Earth', edweather: 'The weather works', sea: 'The sea', seship: 'The ghost ship', atlantis: 'Atlantis', grove: 'The woods', loch: 'The loch', wdtwin: 'The other village', forty: 'City 40', bunker: 'Under City 40', c4elm: 'The other Elm Street', office: 'Permanent Temps', lab: 'The hospital basement', studio: 'Studio 13', server: 'No Windows', wave: 'The mast', metro: 'Hollow Halt', clock: 'The clock tower', mall: 'Avalon Plaza', lobby: 'The Lodge', dig: 'The dig', ward: 'St. Wakefield’s', crypt: 'The crypt', nick: 'The police station', point: 'Hare Point', ptship: 'The night ship', mdfair: 'Old Avalon', mdarch: 'Under the museum', rgfarm: 'Quiet Acres', rgring: 'The Ring', hngame: 'Inside the cabinet', hnfar: 'The Far Office', nvdeep: 'Further under the desert', edcoast: 'The rest of the ice', edsea: 'The inner sea', rmback: 'The spare rooms', mdgrand: 'The Avalon underneath', rgmid: 'The middle of the Ring', hnrug: 'Inside the old box', yellow: 'The yellow rooms', home: 'Flat 4B' };
const FAR = ['egypt', 'egtomb', 'egshow', 'desert', 'nvunder', 'ice', 'hollow', 'edweather', 'sea', 'seship', 'atlantis', 'grove', 'loch', 'wdtwin', 'forty', 'bunker', 'c4elm', 'point', 'ptship', 'mdfair', 'mdarch', 'rgfarm', 'rgring', 'hngame', 'hnfar'];
const FOES = { watcher: 'Man in black', reptile: 'Lizard in a mask', cop: 'Policeman', mib: 'Agent', temp: 'Office temp', grey: 'Alien', soldier: 'Soldier', dummy: 'Shop dummy', mummy: 'Mummy', jackal: 'Jackal', bunny: 'Rabbit suit', long: 'The long one' };
// the Go page: by year, then by district, the names the map uses
const ERAS = [['1707', '1707'], ['1887', '1887'], ['1999', '1999'], ['now', 'Tonight'], ['below', 'Underneath'], ['2207', '2207'], ['far', 'Far away'], ['th', 'Theories']], AG = { 1707: ['a1707'], 1887: ['a1887'], 1999: ['a1999'], 2207: ['a2207', 'nx_mall', 'a2207d'] };
const eraNow = () => { const W = RH.W, a = W.def.age; if (a) return W.id === 'nx_mall99' ? '1999' : String(a).slice(1, 5); return W.id === 'under' || W.id === 'sewer' ? 'below' : 'now'; };
const soft = (t) => t === t.toUpperCase() ? t.toLowerCase().replace(/(^|[ ’(])(\p{L})/gu, (m, a, c, i, w) => a === '’' && w.length - i < 3 ? m : a + c.toUpperCase()).replace(/ (Of|The|To|And|By|In|A) /g, (m) => m.toLowerCase()) : t.replace(/^The [A-Z ]+$/, (m) => soft(m.toUpperCase()));
const ZONES = ['elm', 'grid', 'west', 'north', 'cap', 'nt', 'eb', 'farm', 'off', 'south', 'air', 'sky', 'mall', 'east', 'isle'], ZN = { elm: 'Elm Street', grid: 'The Grid', air: 'The airport' };
const zone = (x, z) => { const t = RH.townAt(x, z); return t ? t.id : x < 60 && z < -110 ? 'grid' : 'elm'; };
// rooms with no door of their own on the map: whose they are
const home = (k) => { if (RH.SPOT[k]) return ''; for (const [p, z] of [['in_ph', 'west'], ['in_ea', 'east'], ['in_nt', 'nt'], ['in_eb', 'eb'], ['in_ds', 'off'], ['in_sky', 'sky'], ['in_polmayor', 'cap'], ['haze', 'air'], ['in_hotel2', 'grid'], ['in_ch', 'elm'], ['in_snug', 'elm'], ['vox', 'elm'], ['in_pol', 'elm'], ['in_wash2', 'elm']]) if (k.startsWith(p)) return z; return ''; };
const town = async (x, z, y) => { if (RH.W.id !== 'city') await RH.go('city', 'flat', { mute: true }); await idle(); come(x, y ?? 0, z); put(x, y ?? Math.max(0, RH.W.ground(x, 3, z)), z); };
const NM = { voxflat: 'Iris’s flat' };
const TOWN = ['street', 'office', 'lab', 'studio', 'server', 'wave', 'metro', 'clock', 'mall', 'lobby', 'dig', 'ward', 'crypt', 'nick', 'airport'];
const PL = {
  ol_inn: 'The inn', ol_lodge: 'The lodge', ol_church: 'The church', ol_well: 'The well', ol_barn: 'The barn', ol_oak: 'The oak', ol_market: 'The market', ol_marsh: 'The marsh', ol_far: 'The far side', o2in: 'The way in', o2clear: 'The clearing', o2bar_: 'The barrow', o2hut_: 'The burners’ hut', o2oak_: 'The hollow oak', o2den_: 'The den', ol_hill: 'Up the hill', o2hall_: 'The door', o2sh: 'The shore',
  hs_palace: 'The palace', hs_yard: 'The yard', hs_shed: 'The shed', hs_crypt: 'The crypt', hs_fair: 'The fair', hs_photo: 'The photographer', hs_clock: 'The clock', hs_reg: 'The register', h2_yard: 'The rail yard', h2_shed: 'The engine shed', h2_tun: 'The tunnel', h2_eng: 'The engine', h2_quay: 'The quay', h2_ship: 'The ship', h2_dry: 'The dry dock', h2_inn: 'The dockside inn', h2_nets: 'The nets', h2_gate: 'The gate', h2_mill: 'The mill', h2_tree: 'The tree', h2_pit: 'The pit', h2_tower: 'The tower', hs_race: 'The race', hs_farm: 'The farm', h2_meet: 'The meeting', h2_wind: 'The windmill',
  ls_flat: 'Outside your flat', ls_stage: 'The stage', ls_school: 'The school', l2_gate: 'The gate', l2_desks: 'The desks', l2_pit: 'The pit', l2_bank: 'The bank', lb_in: 'The front door', lb_hall: 'The hall', lb_park: 'The car park', l2_hill: 'Up the hill', l2_tent: 'The tent', l2_old: 'The old house', l2_show: 'The show home', l2_plots: 'The plots', l2_dock: 'The dock', l2_ware: 'The warehouse',
  nx_flat: 'Outside your flat', nx_mus: 'The museum', nx_test: 'The test', nx_sea: 'The sea', nx_park: 'The park', nx_queue: 'The queue', n2_ave: 'The avenue', n2_sq: 'The square', n2_trees: 'The trees', n2_hall: 'The hall', n2_sky: 'The sky', n2_goods: 'Goods', n2_ponds: 'The ponds', n4_hill: 'The way in', n4_no1: 'Number 1', n4_school: 'The school', n4_tower: 'The water tower', n4_film: 'The film', n4_wood: 'The wood', n4_villa: 'The villa', n4_top: 'The top', n4_pool: 'The pool', n4_draft: 'The Draft', n4_desk: 'The desk', n4_edge: 'The edge', n4_dry: 'The dry dock', n4_ship: 'The ship', n4_quay: 'The quay', n4_wind: 'The turbines', n4_gate: 'The gate', n4_roof: 'The roof', n4_henge: 'The henge', n4_sea: 'The sea wall', n4_hut: 'The hut', fu_nt: 'The way in', fu_noodle: 'The noodle bar', fu_eb: 'The way in', fu_bell: 'Bell’s', fu_shore: 'The shore', fu_cap: 'The way in', nd_in: 'The way in', nd_plat: 'The platform', nd_mkt: 'The market', nd_map: 'The map room', nd_lung: 'The lung', nd_sch: 'The school', nd_kit: 'The kitchen',
  ph_top: 'The top of the hill', ph_film: 'The film', ph_tower: 'The water tower', dsgate: 'The gate', dsfire: 'The fire', dstree: 'Up the tree', dsyurt: 'The yurt', nt_gate: 'The gates', nt_top: 'The top', nt_obs: 'The observatory', nt_pad: 'The helipad', cp_sq: 'The square', cp_house: 'Parliament', cp_lobby: 'The lobby', cp_clock: 'The big clock', cp_gal: 'The gallery', hsover: 'The walkway', hsq: 'The square', hsgate: 'The gate', hsroof: 'On a roof', hspod: 'The pod', hstop: 'The very top', hsmkt: 'The night market', pier: 'The pier', pend: 'The end of the pier', hotel: 'The hotel', radar: 'The radar', lamp: 'The lighthouse', huts: 'The beach huts', lido: 'The lido', golf: 'The golf', horn: 'The horn', stones: 'The stones', sky_hall: 'The hall', sky_plane: 'The plane', sky_reclaim: 'Baggage reclaim', mall_in: 'The front doors', mall_1: 'First floor', mall_2: 'Second floor', mall_roof: 'The roof'
};
A.open = () => {
  if (RH.ui.open || RH.busy()) return; $('#bAdmin').classList.add('off'); A.era = eraNow(); const e = RH.ui.sheet('admin', 'Admin'), h = e.querySelector('header'), sc = el('div', 'scroll'), tabs = el('nav'); h.insertBefore(tabs, h.lastChild); e.append(sc);
  const run = (f) => async () => { RH.audio.fx('tap'); RH.ui.close(); try { await f(); } catch (err) { console.warn('admin', err); RH.ui.toast('That one didn’t work.'); } RH.save(); };
  let g, chips; const head = (t) => { sc.append(el('h2', '', t)); g = el('div', 'gr'); sc.append(g); }, b = (t, f, on, small) => { const w = el('button', 'opt' + (on ? ' on' : ''), t + (small ? `<small>${small}</small>` : '')); w.onclick = f; g.append(w); }, sw = (t, k, small) => b(t, () => { A[k] = A[k] ? 0 : 1; RH.audio.fx('tap'); if (k === 'fly') fly(); draw(); }, A[k], small);
  const peace = () => b('No fights, just exploring', () => { A.peace = A.peace ? 0 : 1; S().f.peace = A.peace; if (A.peace) { S().heat = 0; RH.police.calm(RH.W); } RH.save(); RH.audio.fx('tap'); draw(); }, A.peace, 'nobody comes after you');
  const draw = () => {
    const y = sc.scrollTop; sc.innerHTML = ''; tabs.innerHTML = ''; for (const [k, t] of [['go', 'Go'], ['jobs', 'Missions'], ['you', 'Powers'], ['fight', 'Fights']]) { const w = el('button', 'key' + (A.tab === k ? ' on' : ''), t); w.onclick = () => { A.tab = k; RH.audio.fx('tap'); draw(); sc.scrollTop = 0; }; tabs.append(w); }
    if (A.tab === 'go') {
      const era = A.era ||= eraNow(); chips = el('div', 'eras'); sc.append(chips); for (const [k, t] of ERAS) { const w = el('button', 'key' + (era === k ? ' on' : ''), t); w.onclick = () => { A.era = k; RH.audio.fx('tap'); draw(); sc.scrollTop = 0; }; chips.append(w); }
      const here = RH.W.id, had = new Set(['city', 'home', 'plane', 'under']), nm = (k) => { const d = RH.areas[k], n = d && d.name; return NM[k] || (typeof n === 'string' && n ? soft(n) : ''); }, go = (k) => run(async () => { S().f.adm = 1; await RH.go(k); }), room = (k) => { if (had.has(k) || !RH.areas[k] || !nm(k)) return; had.add(k); b(nm(k), go(k), here === k); };
      const all = Object.keys(RH.areas), ageOf = (k) => { const a = RH.areas[k].age; return k === 'nx_mall99' ? 'a1999' : a; };
      if (AG[era]) for (const a of AG[era]) {
        const R = (RH.times.AGES[a] || { r: {} }).r, cur = here === a ? RH.times.regionAt(a, RH.me.x, RH.me.z) : null;
        for (const k in R) { const q = R[k], sp = q.spots || {}, l = Object.keys(sp).filter(n => PL[n]); if (!q.n) continue; if (!l.length) { const n = Object.keys(sp)[0]; if (!n) continue; head(soft(q.n)); b('Go there', run(() => RH.times.go(a, n)), cur === q); continue; } head(soft(q.n)); for (const n of l) b(PL[n], run(() => RH.times.go(a, n)), cur === q && Math.hypot(RH.me.x - sp[n].x, RH.me.z - sp[n].z) < 8); }
        had.add(a); if (a === 'nx_mall') { head('The Evermore'); b('Go there', go(a), here === a); }
      }
      if (AG[era]) { const l = all.filter(k => !had.has(k) && ageOf(k) === AG[era][0] && nm(k)); if (l.length) { head('Indoors'); l.forEach(room); } }
      else if (era === 'now') {
        head('Right here'); b('Next thing to find', run(A.next)); b('Tap a spot on the map', run(() => RH.ui.map())); if (S().nodes[RH.W.nodeId]) b('Prove this theory', run(prove));
        const at = here === 'city' ? zone(RH.me.x, RH.me.z) : '', G = {}; for (const k in RH.SPOT) (G[zone(RH.SPOT[k].x, RH.SPOT[k].z)] ||= []).push(k);
        for (const z of ZONES) {
          const T1 = RH.TOWNS[z]; if (!T1 && z !== 'elm' && z !== 'grid') continue; head(T1 ? ZN[z] || T1.n : ZN[z]);
          if (z === 'elm') { b('Outside your flat', run(() => goCity('flat')), at === z); b('Flat 4B', run(() => RH.go('home', 'bed')), here === 'home'); b('Up on the roofs', run(() => goCity('sill'))); b('The quay', run(async () => { if (RH.W.id !== 'city') await RH.go('city', 'flat', { mute: true }); await idle(); put(115.5, .2, 12); })); }
          else if (z !== 'grid') { const sp = Object.values(T1.spots || {})[0], q = T1.stop ? { x: T1.stop[0], z: T1.stop[1] } : sp; if (q) b('Arrive', run(() => town(q.x, q.z, q.y)), at === z); for (const n in T1.spots || {}) if (PL[n]) { const q = T1.spots[n]; b(PL[n], run(() => town(q.x, q.z, q.y))); } }
          for (const k of G[z] || []) { const q = RH.SPOT[k], t = q.t || (k === 'fly' ? 'Departures' : ''); if (t) b(soft(t), run(() => spot(k))); }
          const ins = [...(G[z] || []).filter(k => RH.areas[k]), ...all.filter(k => home(k) === z)]; if (z === 'elm' && ins.length) head('Elm Street, indoors'); ins.forEach(room);
        }
        const oth = all.filter(k => /^in_b\d/.test(k)); if (oth.length) { head('Other doors in town'); oth.forEach(room); }
      } else if (era === 'below') {
        head('Under the streets'); room('sewer'); const me = RH.me; for (const k in RH.UNDER) { const U = RH.UNDER[k], q = Object.values(U.spots || {})[0], c = U.b; if (q) b(U.n, run(async () => { if (RH.W.id !== 'under') await RH.go('under', undefined, { mute: true }); await idle(); put(q.x, q.y, q.z); }), here === 'under' && me.x > c[0] && me.x < c[2] && me.z > c[1] && me.z < c[3]); }
        head('Down the theories'); for (const s of TOWN) if (NAME[s]) { const k = Object.keys(T()).find(k => T()[k].set === s); if (k) b(NAME[s], run(() => dig(node(k)))); }
      } else if (era === 'far') {
        head('Other countries'); for (const k of all) if (k.startsWith('mk')) room(k); for (const s of FAR) { const k = Object.keys(T()).find(k => T()[k].set === s); if (k) b(NAME[s], run(() => dig(node(k)))); }
        head('Strange places'); b('The yellow rooms', run(() => { S().back = { a: 'city', k: 'hole' }; return RH.go('yellow', 'in'); }), here === 'yellow'); b('A police cell', run(() => RH.go('cell', 'in')), here === 'cell'); had.add('yellow'); had.add('cell'); had.add('sewer'); b('A floor nobody wrote', run(() => dig(RH.madeUp(3 + Math.floor(Math.random() * 8)))));
        const inTown = new Set(ZONES); for (const k of all) if (!had.has(k) && !ageOf(k) && !RH.SPOT[k] && !inTown.has(home(k)) && !/^in_b\d/.test(k)) room(k);
      } else {
        const by = {}; for (const k in T()) (by[T()[k].set] ||= []).push(k); for (const st of new Set([...TOWN, ...FAR, ...Object.keys(by)])) if (by[st]) { head(NAME[st] || (RH.areas[st] && nm(st)) || 'Somewhere else'); for (const k of by[st]) b(T()[k].n, run(() => dig(node(k)))); }
      }
    } else if (A.tab === 'jobs') {
      const k = RH.jobs.active(); if (k) { head(RH.JOBS[k].n); b('Take me there', run(async () => { const j = RH.JOBS[k], q = j.steps[S().jobs[k].i]; await area(q.area || j.area); await idle(); A.next(); })); b('Skip this step', run(() => RH.jobs.next(k))); }
      const by = {}; for (const id in RH.JOBS) { const d = RH.JOBS[id], a = d.area || 'city'; const u = a === 'under' && d.at && Object.keys(RH.UNDER).find(k => { const c = RH.UNDER[k].b; return d.at[0] > c[0] && d.at[0] < c[2] && d.at[2] > c[1] && d.at[2] < c[3]; }); (by[u ? 'u_' + u : a === 'city' && d.at ? 'z_' + zone(d.at[0], d.at[2]) : a] ||= []).push(id); } const rank = (a) => { const z = ZONES.indexOf(a.slice(2)); if (a.startsWith('z_') && z >= 0) return 3000 + z; if (a === 'city') return 3100; if (a === 'under' || a.startsWith('u_')) return 3200; const g = RH.areas[a] && RH.areas[a].age; return g ? +String(g).slice(1, 5) + (g[1] === '2' ? 3000 : 0) : 4000; }, title = (a) => { if (a.startsWith('z_')) return ZN[a.slice(2)] || RH.TOWNS[a.slice(2)].n; if (a.startsWith('u_')) return 'Underneath: ' + RH.UNDER[a.slice(2)].n; if (a === 'city') return 'New Avalon'; const g = RH.areas[a] && RH.areas[a].age, n = NAME[a] || (RH.areas[a] && typeof RH.areas[a].name === 'string' && RH.areas[a].name) || a, y = g ? String(g).slice(1, 5) : ''; return y && !n.includes(y) ? y + ': ' + soft(n) : soft(n); }; for (const a of Object.keys(by).sort((p, q) => rank(p) - rank(q))) { head(title(a)); for (const id of by[a]) b(RH.JOBS[id].n, run(() => job(id)), 0, RH.jobs.done(id) ? 'done' : ''); }
    } else if (A.tab === 'you') {
      head('How to play'); peace(); head('You'); sw('Can’t be hurt', 'god'); sw('Fly through walls', 'fly', I.touch ? 'HOP up, HIT down' : 'Space goes up, click goes down'); sw('Run fast', 'fast'); sw('One-hit knockouts', 'ko');
      b('Fill my hearts', () => { S().hp = RH.hpMax(); RH.audio.fx('coin'); }); b('500 more buttons', () => { RH.coins(500); }); 
      head('What’s after you'); b('No police', () => { A.cops = A.cops ? 0 : 1; if (!A.cops) { S().heat = 0; RH.police.calm(RH.W); } draw(); }, !A.cops); for (const n of [1, 3, 5]) b('Wanted: ' + n, run(() => { A.cops = 1; S().heat = Math.min(5.9, n + .8); RH.ui.toast('They’re after you.'); }), A.cops && Math.floor(S().heat || 0) === n);
      head('What you can see'); b('Never see things', () => { A.calm = A.calm ? 0 : 1; draw(); }, A.calm); b('Open the eye right up', run(() => { A.calm = 0; S().ob = 88; RH.ui.toast('You start seeing things.'); }));
    } else {
      head('Any at all?'); peace(); if (!A.peace) {
      head('How good are they?'); for (const [t, v] of [['Same as my progress', null], ['Start of the game', 0], ['Halfway', .5], ['Late in the game', 1]]) b(t, () => { A.tough = v; RH.audio.fx('tap'); draw(); }, A.tough === v);
      head('How many?'); for (const n of [1, 2, 3, 5]) b(String(n), () => { A.many = n; RH.audio.fx('tap'); draw(); }, A.many === n);
      head('Fight them here'); for (const k in FOES) if (RH.FOE[k]) b(FOES[k], run(() => foes(k))); b('Send everybody away', run(() => { for (const f of [...RH.W.foes]) if (!f.custom && !f.keep) RH.W.gone(f, 'quiet'); })); }
      head('What’s in your hand'); for (const k in RH.WEP) b(RH.WEP[k].n[0] + RH.WEP[k].n.slice(1).toLowerCase(), () => { (S().weps ||= {})[k] = 1; S().wep = k; RH.audio.fx('tap'); draw(); }, (S().wep || 'fist') === k);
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
  RH.police.level = () => A.on && (!A.cops || A.peace) ? 0 : level(); RH.police.add = (v) => { if (!(A.on && (!A.cops || A.peace))) add(v); };
  RH.tough = () => A.on && A.tough !== null ? A.tough : tough();
  RH.downed = (f, o) => { if (A.on && A.god) { S().hp = RH.hpMax(); return; } return down(f, o); };
  RH.blackout = (h) => { if (A.on && (A.god || A.calm) && !h) { S().ob = 6; return; } return black(h); };
  RH.Area.prototype.strike = function (f, m, w, who) { if (A.on && (A.ko || A.peace) && who === RH.me && f.J.body) { f.gap = 1; m = { ...m, d: 99, big: 1 }; } return strike.call(this, f, m, w, who); };
  // no fights: whoever turns up for one has already lost it, before you've seen them, so whatever was waiting on that carries on
  const AP = RH.Area.prototype, foe = AP.foe, stepFoes = AP.stepFoes, struck = me.struck, calm = () => A.on && A.peace;
  AP.foe = function (k, x, y, z, o = {}) { if (!calm()) return foe.call(this, k, x, y, z, o); const f = foe.call(this, k, x, y, z, { ...o, arrive: false }); if (!f.custom) f.J.root.visible = false; return f; };
  AP.stepFoes = function (dt) { if (calm()) for (const f of [...this.foes]) {
      // the ones made of metal have minds of their own. Left alone they're scenery. Sent for you, they've already lost
      if (f.r && !f.dead) { f.J.root.visible = true; if (f.r.sight) { f.r.sight0 = f.r.sight; f.r.sight = 0; } f.again = 0; if (f.state !== 'walk' || f.beatIt || RH.busy()) continue; f.beatIt = 1; f.J.root.visible = false; f.hp = 0; f.state = 'down'; f.dt = 0; if (f.onDown) f.onDown(f); if (!f.dead) { const done = f.onGone; this.gone(f, 'quiet'); if (done) done(f, 'beat'); } continue; }
      if (f.custom || f.dead) continue; f.J.root.visible = false; if (RH.busy()) continue; if (f.state !== 'down') { f.hp = 0; f.state = 'down'; f.dt = 0; if (f.onDown) f.onDown(f); } if (f.dead || f.state !== 'down') continue; const done = f.onGone; this.gone(f, 'quiet'); if (done) done(f, 'beat'); } else if (A.on) for (const f of this.foes) if (f.r && f.r.sight0) { f.r.sight = f.r.sight0; f.r.sight0 = 0; } return stepFoes.call(this, dt); };
  me.struck = function (...a) { if (calm()) return; return struck.apply(this, a); };
  const b = el('button', 'key off', 'ADMIN'); b.id = 'bAdmin'; b.onclick = () => A.open(); $('#ui').append(b); const r = el('small'); let rt = 0; b.append(r); setInterval(() => { b.classList.toggle('off', !A.on || RH.busy()); if (A.on && ++rt % 3 === 0) { const P = RH.pace; r.textContent = Math.round(P.fps) + ' / ' + Math.round(P.hz); } }, 150); // pictures a second, and how many the screen would take
  addEventListener('keydown', (e) => { if (A.on && e.code === 'Backquote') { if (RH.ui.open === 'admin') RH.ui.close(); else A.open(); } });
};
})();
