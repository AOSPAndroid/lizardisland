// Your phone. It rings, it gets texts, it takes photographs, and it isn't always you holding it.
(() => {
const ui = RH.ui, G = RH.gfx, T = THREE, { el, $, clamp, rnd } = RH, S = () => RH.S, wait = (ms) => new Promise(r => setTimeout(r, ms)), esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const TX = RH.TEXTS = {}, CL = RH.CALLS = {}, CT = RH.CONTACTS = {}, DIAL = RH.DIAL = {};
// a text:  RH.text(id, from, need, words, { pool: 1, reply: { YES: 'what comes back', NO: { t: 'what comes back', tip: 'theory', job: 'jobid', do: (S) => {} } }, area: 'city', after: 90 })
RH.text = (id, from, need, t, o = {}) => { TX[id] = { id, from, need, t, ...o }; };
// a call:  RH.call(id, from, need, [[who, words], …], { auto: 1, q: '…', ask: ['Yes', 'No'], back: [[…lines], […lines]], do: (S, pick) => {}, area: 'city' })
RH.call = (id, from, need, l, o = {}) => { CL[id] = { id, from, need, l, ...o }; };
// somebody you can ring:  RH.contact('MRS. OKAFOR', { cast: 'okafor', i: 0, need: (S) => bool, lines: [[[who, words], …], …], fn: async () => {} })
RH.contact = (n, o) => { CT[n] = { n, ...o }; };
// a number that isn't in the book:  RH.dial('207', [[who, words], …], fn)
RH.dial = (n, l, fn) => { DIAL[n] = { l, fn }; };

const P = RH.phone = {}, st = () => { const p = S().ph ||= {}; for (const k of ['m', 'pend', 'pics']) p[k] ||= []; for (const k of ['tx', 'cl', 'ct', 'w']) p[k] ||= {}; return p; };
const ok = (q) => { try { return !q.need || !!q.need(S()); } catch (e) { return false; } }, fn = (v) => typeof v === 'function' ? v(S()) : v, here = (q) => !q.area || RH.W.id === q.area || RH.W.def.set === q.area;
P.unread = () => { const p = st(); return p.m.filter(m => m.nw).length + Object.values(p.cl).filter(c => c === 'miss').length; };
let body = null, view = '';

// ---- texts
P.push = (from, t, o = {}) => {
  const p = st(), open = body && view === 'm:' + from; p.m.push({ f: from, t, nw: o.me || open ? 0 : 1, ...(o.me ? { me: 1 } : {}), ...(o.id ? { id: o.id } : {}) }); if (p.m.length > 170) p.m.splice(0, p.m.length - 170);
  if (!o.me && !open) banner(from, t); if (body) draw(1); badge(); RH.save();
};
let ban = 0; const hint = (b, k) => { if (!RH.in.touch) b.append(el('kbd', '', k)); };
const banner = (from, t) => { let e = $('#sms'); if (e) e.remove(); e = el('button', '', `${face(from)}<span><b>${esc(from)}</b><em>${esc(t)}</em></span>`); e.id = 'sms'; if (!body) hint(e, 'P'); e.onclick = () => { e.remove(); if (body) go('m:' + from); else P.open('m:' + from); }; $('#ui').append(e); RH.audio.fx('buzz'); ban = 6.5; };
const badge = P.badge = () => { const e = $('#bFone'); if (!e) return; const n = P.unread(), i = e.querySelector('i'); e.classList.toggle('new', n > 0); if (i.textContent !== String(n)) i.textContent = n; };
const answer = (m, k) => { const d = TX[m.id], r = d.reply[k], b = typeof r === 'string' ? { t: r } : r || {}; m.a = 1; P.push(m.f, k, { me: 1 }); RH.audio.fx('tap'); if (b.do) b.do(S()); if (b.t || b.tip || b.job) st().pend.push({ f: b.from || m.f, t: fn(b.t), in: 4 + Math.random() * 5, tip: b.tip, job: b.job }); draw(1); };

// ---- somebody's ringing
let rg = null;
P.ring = (id) => {
  const c = CL[id]; if (!c || rg || body) return; st().cl[id] = 'ring'; if (c.auto) { ui.toast('Ça n’a pas sonné. On a déjà décroché.', 3); return talk(c); }
  const e = el('div', '', `${face(c.from)}<span><b>${esc(c.from)}</b><em>appelle</em></span><button class="yes">RÉPONDRE</button><button class="no">NON</button>`); e.id = 'ring'; hint(e.querySelector('.yes'), 'Y'); hint(e.querySelector('.no'), 'N'); $('#ui').append(e); rg = { c, e, t: 9.5, b: 0 }; e.querySelector('.yes').onclick = () => P.answer(); e.querySelector('.no').onclick = () => miss();
};
const stop = () => { if (rg) rg.e.remove(); const c = rg && rg.c; rg = null; return c; }, miss = () => { const c = stop(); if (!c) return; st().cl[c.id] = 'miss'; ui.toast(`Appel manqué : ${c.from}. Il y a un message.`, 3); badge(); RH.save(); };
P.answer = () => { const c = stop(); if (c) talk(c); }; P.ringing = () => !!rg; P.drop = () => { if (rg) miss(); };
const held = (f) => RH.scene(async () => {
  const m = RH.me, W = RH.W, v = W.view, a = m.face + (Math.sin(v.yaw - m.face) >= 0 ? .75 : -.75);
  if (W.id !== 'home') RH.shot = { pos: [m.x + Math.sin(a) * 3.3, m.y + 1.75, m.z + Math.cos(a) * 3.3], look: [m.x, m.y + 1.3, m.z], k: 4, fov: 40 }; m.pose = 'call'; m.fone = 1; try { await f(); } finally { m.pose = null; m.fone = 0; }
});
const talk = (c) => held(async () => { const p = st(); p.cl[c.id] = 'ans'; await RH.chat(fn(c.l)); let k = 0; if (c.ask) { k = await ui.ask(c.from, c.q || '…', c.ask); if (c.back && c.back[k]) await RH.chat(c.back[k]); } RH.audio.fx('ringoff'); if (c.do) c.do(S(), k); badge(); });
P.call = (n) => {
  const c = CT[n]; if (!c || RH.locked) return; if (ui.close) ui.close();
  return held(async () => {
    const p = st(), i = p.ct[n] || 0; for (let q = 0; q < 2; q++) { RH.audio.fx('ringout'); await wait(1000); }
    if (RH.dread.level() > .55 && i % 5 === 3) { await RH.say(['', 'Ça sonne. Tu entends sonner. Ça sonne quelque part derrière toi.']); RH.dread.spike = Math.max(RH.dread.spike, .3); p.ct[n] = i + 1; return; }
    p.ct[n] = i + 1; const l = fn(c.lines); if (l && l.length) await RH.chat(fn(l[i % l.length])); if (c.fn) await c.fn(S(), i); RH.audio.fx('ringoff');
  });
};
const LOST = [[['UN ENREGISTREMENT', 'Le numéro que vous avez composé, c’est vous. Merci de raccrocher et d’arrêter de vous appeler.']], [['UN ENREGISTREMENT', 'Votre correspondant se trouve juste derrière vous. Veuillez rappeler ultérieurement.']], [['', 'Quelqu’un décroche. Sans rien dire. On écoute pour voir si tu as trouvé la bonne réponse.']], [['UNE VOIX', 'Pas encore.']]];
P.dial = (n) => { if (ui.close) ui.close(); const d = DIAL[n]; return held(async () => { RH.audio.fx('ringout'); await wait(1050); await RH.chat(d ? fn(d.l) : LOST[[...n].reduce((a, b) => a + +b, 0) % 4]); if (d && d.fn) await d.fn(S()); RH.audio.fx('ringoff'); }); };

// ---- what's coming in, and when
let idle = 0;
P.tick = (dt, W) => {
  if (!W || !W.def || W.id === 'title') return; const s = S(), p = st(), m = RH.me, busy = RH.busy(); { const e = $('#sms'); if (e) { if ((ban -= dt) <= 0) e.remove(); else e.classList.toggle('off', busy && !body); } }
  // the light on the back of it
  if (!RH.torch && (p.torch || W.torch)) { const l = W.torch ||= W.light({ x: 0, y: 0, z: 0, col: 0xfff2d0, int: 2.5, range: 10 }); l.off = !p.torch || m.hidden; l.x = m.x + Math.sin(m.face) * 2.1; l.z = m.z + Math.cos(m.face) * 2.1; l.y = m.y + 1.9; }
  for (let i = 0; i < p.pend.length; i++) { const q = p.pend[i]; if ((q.in -= dt) > 0 || (busy && !body)) continue; p.pend.splice(i, 1); if (q.t) P.push(q.f, q.t); if (q.tip) setTimeout(() => RH.tip(q.tip), 1800); if (q.job && RH.JOBS[q.job] && !RH.jobs.live(q.job) && !RH.jobs.done(q.job)) setTimeout(() => RH.jobs.start(q.job), 1800); break; }
  if (rg) { if (busy) return miss(); if ((rg.b -= dt) < 0) { rg.b = 1.7; RH.audio.fx('ring2'); for (const f of W.foes) if (f.cop && Math.hypot(f.x - m.x, f.z - m.z) < 13) { f.sus = Math.min(1, (f.sus || 0) + .34); f.face = Math.atan2(m.x - f.x, m.z - f.z); } } if ((rg.t -= dt) < 0) miss(); return; }
  if (busy || !s.f.phone || !s.f.out || W.def.fly || W.id === 'cell' || W.id === 'yellow' || p.off || RH.police.hunting() || W.foes.some(f => f.state !== 'wait' && f.state !== 'down' && !f.cop)) return;
  idle = Math.hypot(m.vx, m.vz) > .5 ? 0 : idle + dt; P.idle = idle; p.g = (p.g ?? 26) - dt; p.cg = (p.cg ?? 190) - dt; if ((P.k = (P.k || 0) - dt) > 0) return; P.k = 1.5;
  if (p.g < 0) {
    const l = Object.values(TX).filter(q => !p.tx[q.id] && here(q) && ok(q)).filter(q => { if (!q.after) return true; p.w[q.id] ??= s.t; return s.t - p.w[q.id] > q.after; }), a = l.filter(q => !q.pool && q.need), b = l.filter(q => q.pool || !q.need), q = a.length && (Math.random() < .75 || !b.length) ? a[Math.floor(Math.random() * Math.min(3, a.length))] : b[Math.floor(Math.random() * b.length)];
    p.g = 50 + Math.random() * 70; if (q) { p.tx[q.id] = 1; P.push(q.from, fn(q.t), { id: q.id }); if (q.do) q.do(s); return; }
  }
  if (p.cg < 0 && W.id !== 'home') { const l = Object.values(CL).filter(q => !p.cl[q.id] && here(q) && ok(q)); p.cg = 160 + Math.random() * 140; if (l.length) P.ring(l[Math.floor(Math.random() * l.length)].id); }
};

// ---- whoever they are, from the neck up
const fc = {}; let sc, cam, mat;
const head = (k, i) => {
  const id = k + i; if (fc[id] !== undefined) return fc[id]; const R = G.r, w = 88;
  try {
    const J = RH.cast[k](i); if (!sc) { sc = new T.Scene(); sc.add(new T.HemisphereLight(0xf4f0ff, 0x6a5a68, .85)); const d = new T.DirectionalLight(0xfff0d8, .7); d.position.set(-3, 5, 7); sc.add(d); cam = new T.PerspectiveCamera(24, 1, .1, 40); mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); sc.overrideMaterial = mat; }
    J.root.rotation.y = .35; sc.add(J.root); J.root.updateMatrixWorld(true); const b = new T.Box3().setFromObject(J.head || J.root), bone = J.head && b.isEmpty() || J.head && J.head.isBone, c = bone ? J.head.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, .15 * J.root.scale.y, 0)) : b.getCenter(new T.Vector3()), z = bone ? .5 * J.root.scale.y : Math.max(.42, b.getSize(new T.Vector3()).y); cam.position.set(c.x, c.y, c.z + z * 2.9); cam.lookAt(c.x, c.y - z * .06, c.z);
    const rt = new T.WebGLRenderTarget(w, w); R.setRenderTarget(rt); R.setClearColor(new T.Color([0x3a6a8a, 0x8a5a3a, 0x5a4a7a, 0x3a7a5a, 0x9a7a2a][Math.floor(rnd(id.length * 3 + id.charCodeAt(0)) * 5)]), 1); R.clear(); R.render(sc, cam); const px = new Uint8Array(w * w * 4); R.readRenderTargetPixels(rt, 0, 0, w, w, px); R.setRenderTarget(null); rt.dispose(); sc.remove(J.root); J.root.traverse(o => o.geometry && o.geometry.dispose());
    const cv = document.createElement('canvas'); cv.width = cv.height = w; const x = cv.getContext('2d'), im = x.createImageData(w, w); for (let a = 0; a < w; a++) for (let q = 0; q < w; q++) { const f = ((w - 1 - a) * w + q) * 4, g = (a * w + q) * 4; for (let e = 0; e < 3; e++) im.data[g + e] = Math.pow(px[f + e] / 255, .4545) * 255; im.data[g + 3] = 255; } x.putImageData(im, 0, 0); return fc[id] = cv.toDataURL('image/png');
  } catch (e) { R.setRenderTarget(null); return fc[id] = ''; }
};
const COL = ['#c0503a', '#2f8a80', '#5a4a9a', '#c08a2a', '#3a6aa8', '#8a3a6a'], face = (n) => { const c = CT[n], u = c && c.cast && RH.cast[c.cast] ? head(c.cast, c.i || 0) : ''; return u ? `<img class="fc" src="${u}" alt="">` : `<u class="fc" style="background:${COL[[...n].reduce((a, q) => a + q.charCodeAt(0), 0) % 6]}">${/^[A-ZÀ-Ü]/i.test(n) && !/INCONNU|NUMÉRO/.test(n) ? esc(n[0]) : '?'}</u>`; };

// ---- the thing itself
const IC = {
  burrow: ['5CHAN', '#ffffee', '<path d="M17 42c-6-3-8-9-6-14 1-4 5-6 8-6-3-6-4-14-1-15 4-1 6 7 7 13 1-6 4-14 8-13 3 1 2 9-1 15 4 1 7 4 7 9 0 7-6 12-13 12-3 0-6 0-9-1z" fill="#800000"/><circle cx="21" cy="29" r="2" fill="#ffffee"/><circle cx="31" cy="29" r="2" fill="#ffffee"/>'],
  board: ['TABLEAU', '#c8935a', '<path d="M8 12h14v15H8zM29 20h14v15H29z" fill="#f6eeda" stroke="#17130f" stroke-width="2.5"/><path d="M15 12Q28 9 36 20" fill="none" stroke="#e0241b" stroke-width="3.5"/><circle cx="15" cy="12" r="3.4" fill="#e0241b"/><circle cx="36" cy="20" r="3.4" fill="#e0241b"/>'],
  msgs: ['SMS', '#4fb06a', '<path d="M7 10h36v24H24l-9 9v-9H7z" fill="#f6eeda" stroke="#17130f" stroke-width="3" stroke-linejoin="round"/><path d="M14 19h22M14 26h14" stroke="#17130f" stroke-width="3"/>'],
  calls: ['APPELS', '#3a7ab8', '<path d="M12 8l8 3-1 9-4 3c2 6 6 10 12 12l3-4 9-1 3 8c-2 4-6 5-10 4C19 39 11 31 8 18c-1-4 0-8 4-10z" fill="#f6eeda" stroke="#17130f" stroke-width="3" stroke-linejoin="round"/>'],
  jobs: ['MISSIONS', '#f2b417', '<path d="M11 7h28v36H11z" fill="#f6eeda" stroke="#17130f" stroke-width="3"/><path d="M16 16l3 3 5-6M16 28l3 3 5-6M28 17h7M28 29h7" fill="none" stroke="#17130f" stroke-width="3"/>'],
  cam: ['APPAREIL', '#d05a7a', '<path d="M6 15h9l4-6h12l4 6h9v26H6z" fill="#17130f"/><circle cx="25" cy="27" r="9" fill="#f6eeda"/><circle cx="25" cy="27" r="4.5" fill="#17130f"/>'],
  pics: ['PHOTOS', '#8a6ac0', '<path d="M7 9h30v30H7z" fill="#17130f"/><path d="M13 14h31v29H13z" fill="#f6eeda" stroke="#17130f" stroke-width="3"/><path d="M15 38l9-13 7 9 4-5 7 9z" fill="#17130f"/><circle cx="36" cy="21" r="3" fill="#e0241b"/>'],
  map: ['CARTE', '#8fbcae', '<path d="M7 12l12-4 12 4 12-4v30l-12 4-12-4-12 4z" fill="#f6eeda" stroke="#17130f" stroke-width="3" stroke-linejoin="round"/><path d="M19 8v30M31 12v30" stroke="#17130f" stroke-width="2.5"/><circle cx="25" cy="24" r="5" fill="#17130f"/>'],
  torch: ['LAMPE', '#17130f', '<path d="M15 8h20l-5 13v21H20V21z" fill="#f2b417" stroke="#f6eeda" stroke-width="3" stroke-linejoin="round"/><path d="M25 27v5" stroke="#17130f" stroke-width="4"/>'],
  off: ['RÉSEAU', '#5a5a66', '<path d="M8 34h6v8H8zM18 27h6v15h-6zM28 19h6v23h-6zM38 10h6v32h-6z" fill="#f6eeda"/>'],
  home: ['RENTRE CHEZ TOI', '#e08a4a', '<path d="M25 8L6 25h6v17h26V25h6z" fill="#f6eeda" stroke="#17130f" stroke-width="3" stroke-linejoin="round"/><path d="M21 42V30h8v12z" fill="#17130f"/>'],
  set: ['MENU', '#c9c0a4', '<path d="M9 13h32M9 25h32M9 37h32" stroke="#17130f" stroke-width="5"/><circle cx="17" cy="13" r="5" fill="#e0241b"/><circle cx="33" cy="25" r="5" fill="#e0241b"/><circle cx="22" cy="37" r="5" fill="#e0241b"/>']
}, LIE = { msgs: 'MURMURES', calls: 'SOUFFLES', pics: 'PREUVES', map: 'OÙ', torch: 'NON', jobs: 'ORDRES', home: 'CHEZ QUI' };
P.IC = { ...IC, fone: ['TÉL.', '#3a7ab8', '<rect x="14" y="5" width="22" height="40" rx="5" fill="#17130f"/><rect x="17.5" y="10" width="15" height="25" fill="#f6eeda"/><path d="M20 15h10M20 20h7" stroke="#17130f" stroke-width="2.6"/><circle cx="25" cy="40" r="2.2" fill="#f6eeda"/>'] };
const go = (v) => { view = v; draw(); };
P.open = (v) => {
  if (rg) return P.answer(); if (ui.open || RH.locked || RH.going || !S().f.phone || RH.W.id === 'title') return;
  const e = el('div', '', '<div class="ph"><div class="bar"><b>2:07</b><span></span><em><i></i></em></div><div class="pg"></div><div class="nav"><button class="hm">ACCUEIL</button><button class="aw">LE RANGER</button></div></div>'); e.id = 'phone'; $('#ui').append(e); const b = $('#sms'); if (b) b.remove(); ui.open = 'phone'; body = e.querySelector('.pg'); RH.audio.fx('tap');
  const n = RH.W.nodeId && S().nodes[RH.W.nodeId], d = n ? n.d || 1 : 0; e.querySelector('.bar span').textContent = st().off ? 'PAS DE RÉSEAU' : n && RH.FAR.includes(RH.theory(n).set) ? 'ITINÉRANCE' : 'AVALON MOBILE'; if (RH.dread.level() > .55) e.firstChild.classList.add('odd');
  ui.close = () => { e.remove(); ui.open = null; ui.close = null; body = null; view = ''; RH.audio.fx('tap'); badge(); ui.refresh(); }; e.onpointerdown = (q) => { if (q.target === e) ui.close(); }; e.querySelector('.hm').onclick = () => { RH.audio.fx('tap'); go('home'); }; e.querySelector('.aw').onclick = () => ui.close(); go(v || 'home');
};
const back = (t, v = 'home') => { const h = el('div', 'hd', `<button aria-label="Back">&#8249;</button><h2>${esc(t)}</h2>`); h.firstChild.onclick = () => { RH.audio.fx('tap'); go(v); }; body.append(h); return h; };
const row = (a, b, c, f, cl = '') => { const e = el('button', 'rw ' + cl, `${a}<span><b>${esc(b)}</b><em>${esc(c)}</em></span>`); e.onclick = () => { RH.audio.fx('tap'); f(e); }; return e; };
const list = (cl = '') => { const l = el('div', 'ls ' + cl); body.append(l); return l; }, none = (l, t) => l.append(el('p', 'no', t));
const RUN = {
  burrow: () => { if (!RH.hub()) return go('leads'); ui.close(); ui.phone(); }, board: () => { ui.close(); ui.board(); }, msgs: () => go('msgs'), calls: () => go('calls'), jobs: () => go('jobs'), cam: () => { ui.close(); camera(); }, pics: () => go('pics'),
  map: () => { if (RH.W.id !== 'city' && RH.W.id !== 'under' && !RH.W.cells && !RH.W.def.paper && !/^z5/.test(RH.W.def.set)) return ui.toast('Ça dit juste À L’INTÉRIEUR.', 2.4); ui.close(); ui.map(); }, torch: () => { if (RH.torch) RH.torch.flip(); else { const p = st(); p.torch = p.torch ? 0 : 1; } draw(); },
  off: () => { const p = st(); p.off = p.off ? 0 : 1; ui.toast(p.off ? 'Il est éteint. Personne ne peut te joindre, et la police se lasse plus vite.' : 'Il est rallumé. Allô.', 3.4); draw(); }, set: () => { ui.close(); ui.menu(); },
  home: () => { if (RH.W.id === 'home') return ui.toast('Te voilà chez toi. Tu en es presque sûr.', 2.4); if (RH.police.hunting() || RH.W.id === 'cell') return ui.toast('Pas avec eux derrière toi.', 2.4); ui.close(); RH.go('home', 'bed'); }
};
const V = {
  home() {
    const p = st(), s = S(), odd = RH.dread.level() > .6; body.append(el('div', 'ck', `<b>2:07</b><span>${odd ? 'ENCORE' : 'DU MATIN'}</span>`)); const g = el('div', 'ap'); body.append(g);
    const bn = { msgs: p.m.filter(m => m.nw).length, calls: Object.values(p.cl).filter(c => c === 'miss').length, burrow: Object.values(s.nodes).some(n => n.news || !s.read[n.id]) ? '!' : 0 };
    for (const [k, [n, c, svg]] of Object.entries(IC)) { const on = (k === 'torch' && p.torch) || (k === 'off' && p.off), b = el('button', 'app' + (on ? ' on' : ''), `<span style="background:${on && k === 'torch' ? '#fff2c0' : c}"><svg viewBox="0 0 50 50">${svg}</svg></span>${odd && LIE[k] && rnd(Math.floor(s.t / 20) + k.length) < .4 ? LIE[k] : k === 'off' && p.off ? 'ÉTEINT' : n}${bn[k] ? `<i>${bn[k]}</i>` : ''}`); b.onclick = () => { RH.audio.fx('tap'); RUN[k](); }; g.append(b); }
  },
  msgs() { const p = st(); back('SMS'); const l = list(), seen = {}; for (const m of [...p.m].reverse()) (seen[m.f] ||= { m, n: 0 }).n += m.nw || 0; for (const [f, q] of Object.entries(seen)) l.append(row(face(f), f, (q.m.me ? 'Toi : ' : '') + q.m.t, () => go('m:' + f), q.n ? 'nw' : '')); if (!p.m.length) none(l, 'Rien. Il est 2:07. Laisse-leur une minute.'); },
  m(f) {
    const p = st(), h = back(f, 'msgs'), l = list('th2'), ms = p.m.filter(m => m.f === f); for (const m of ms) { m.nw = 0; l.append(el('div', 'mb' + (m.me ? ' me' : ''), esc(m.t).replace(/\n/g, '<br>'))); } if (p.pend.some(q => q.f === f && q.t)) l.append(el('div', 'mb dots', '<i></i><i></i><i></i>'));
    const q = [...ms].reverse().find(m => !m.me), d = q && TX[q.id]; if (d && d.reply && !q.a) { const o = el('div', 'rp2'); for (const k of Object.keys(d.reply)) { const b = el('button', '', esc(k)); b.onclick = () => answer(q, k); o.append(b); } body.append(o); }
    if (CT[f] && ok(CT[f])) { const c = el('button', 'ringb', 'APPELER'); c.onclick = () => P.call(f); h.append(c); } l.scrollTop = 1e6; badge();
  },
  calls() {
    const p = st(), h = back('Appels'), kp = el('button', 'ringb', 'COMPOSER'); kp.onclick = () => go('dial'); h.append(kp); const l = list();
    for (const [id, v] of Object.entries(p.cl)) if (v === 'miss' && CL[id]) l.append(row(face(CL[id].from), CL[id].from, 'Tu as raté cet appel. Écoute le message.', () => { p.cl[id] = 'heard'; const c = CL[id]; ui.close(); held(async () => { await RH.say(['', 'Vous avez un message. Il a été laissé ce soir.']); await RH.chat(fn(c.l).filter(q => q[0] !== 'YOU')); if (c.do && !c.ask) c.do(S(), 0); }); }, 'nw'));
    for (const c of Object.values(CT)) if (ok(c)) l.append(row(face(c.n), c.n, fn(c.sub) || 'Appeler', () => P.call(c.n)));
  },
  dial() { back('Composer', 'calls'); let n = ''; const o = el('div', 'num', '&nbsp;'), k = el('div', 'kp'); body.append(o, k); for (const q of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'EFF.', '0', 'APPELER']) { const b = el('button', q.length > 1 ? 'w' : '', q); b.onclick = () => { RH.audio.fx('dtmf'); if (q === 'EFF.') n = n.slice(0, -1); else if (q === 'APPELER') { if (n) P.dial(n); return; } else if (n.length < 9) n += q; o.textContent = n || ' '; }; k.append(b); } },
  // the leads you've taken. The board itself's at home, where the string is
  leads() { back('Pistes'); const l = list(), q = RH.TRAIL.leads(), rb = RH.rabbit && RH.rabbit.row(); if (rb) l.append(row(rb.i, rb.t, rb.d, () => { RH.rabbit.back(); draw(1); }, rb.on ? 'on' : 'nw')); if (RH.TRAIL.ready() && RH.W.id !== 'home') l.append(row('<u class="ck2 on"></u>', 'RENTRE CHEZ TOI', 'Tu as de quoi épingler.', () => RUN.home(), 'nw')); for (const o of q) l.append(row(`<img class="fc" src="${RH.thumb(o.n)}" alt="">`, o.t, o.d, () => { S().cur = o.n.id; if (RH.rabbit) RH.rabbit.pick('t:' + o.n.id); RH.save(); draw(1); }, o.on ? 'on' : '')); none(l, q.length ? 'Touches-en une pour la suivre. Le reste du forum est sur l’ordinateur, à la maison.' : 'Tu ne suis aucune piste. Il y aura quelque chose sur l’ordinateur, à la maison.'); },
  jobs() { back('Missions'); const l = list(), j = RH.jobs.list().sort((a, b) => a.done - b.done); for (const q of j) { let t = q.t; if (typeof t === 'function') { try { t = t({ data: (S().jobs[q.id] || {}).d || {} }); } catch (e) { t = ''; } } l.append(row(`<u class="ck2${q.done ? ' dn' : q.on ? ' on' : ''}"></u>`, q.n, t, () => { if (q.done) return; S().job = q.on ? null : q.id; RH.save(); draw(1); }, q.done ? 'dn' : '')); } none(l, j.length ? 'Touches-en une pour la suivre. Touche-la encore pour la garder pour plus tard.' : 'Personne ne t’a encore rien demandé. Cherche les gens qui ont une bulle au-dessus de la tête.'); },
  pics() {
    const p = st(), s = S(); back('Photos'); const l = list('gr'), add = (u, c) => { const b = el('button', '', `<img src="${u}" alt="">`); b.onclick = () => big(u, c); l.append(b); }; for (const u of [...p.pics].reverse()) add(u); const cl = Object.entries(s.clues).filter(([, u]) => u.length > 200).reverse().slice(0, 40); for (const [id, u] of cl) { let c = null; try { c = RH.clue(id); } catch (e) { } if (c) add(u, c); }
    if (!cl.length && !p.pics.length) none(l, 'Il y a une photo là-dedans. C’est toi, endormi. Elle date de ce soir.');
  }
};
const draw = (keep) => { if (!body) return; const o = body.querySelector('.ls'), y = o ? o.scrollTop : 0, i = view.indexOf(':'), k = i < 0 ? view : view.slice(0, i); body.innerHTML = ''; body.className = 'pg ' + k; body.parentNode.classList.toggle('hm0', k === 'home'); V[k](i < 0 ? '' : view.slice(i + 1)); if (keep && k !== 'm' && body.querySelector('.ls')) body.querySelector('.ls').scrollTop = y; };
const big = (u, c) => { RH.audio.fx('tap'); const e = el('div', 'bigp', `<img src="${u}" alt="">${c ? `<b>${esc(c.t)}</b><p>${esc(c.d)}</p>` : ''}`); e.onclick = () => e.remove(); body.append(e); };

// ---- the camera. What's in the photograph and what's in front of you aren't always the same
const camera = P.camera = () => {
  if (ui.open || RH.locked) return; const m = RH.me, W = RH.W; let front = 1, a = m.face, b = 0, sh = 0; const e = el('div', '', '<div class="vf"></div><button class="fl">TOURNER</button><button class="sn" aria-label="Take it"></button><button class="cx">FERMER</button>'); e.id = 'cam'; $('#ui').append(e); ui.open = 'cam';
  const set = (cut) => { const H = m.y + 1.5, s = Math.sin(a), c = Math.cos(a), q = (d) => 1.1 + Math.min(d, W.ray({ x: m.x, y: H, z: m.z }, { x: m.x + s * d, y: H, z: m.z + c * d }) * d - .3) - 1.1; m.face = a; m.held = 1; m.fone = 1; m.pose = front ? 'selfie' : 'call'; m.hideMe = !front; if (front) { const d = Math.max(.9, q(1.9)); RH.shot = { pos: [m.x + s * d, H + .22 - b, m.z + c * d], look: [m.x - s * .6, H - .02 + b * .6, m.z - c * .6], k: 14, cut, fov: 46 }; } else RH.shot = { pos: [m.x + s * .3, H + .1, m.z + c * .3], look: [m.x + s * 5, H + .1 - b * 5, m.z + c * 5], k: 14, cut, fov: 50 }; RH.shot.fit = 1; }; set(true);
  let q = null; const vf = e.querySelector('.vf'); vf.onpointerdown = (v) => { q = [v.clientX, v.clientY]; vf.setPointerCapture(v.pointerId); }; vf.onpointermove = (v) => { if (!q) return; a -= (v.clientX - q[0]) * .006 * (front ? -1 : 1); b = clamp(b + (v.clientY - q[1]) * .003, -.5, .6); q = [v.clientX, v.clientY]; set(); }; vf.onpointerup = vf.onpointercancel = () => { q = null; };
  ui.close = () => { e.remove(); ui.open = null; ui.close = null; RH.shot = null; m.pose = null; m.held = 0; m.fone = 0; m.hideMe = 0; RH.audio.fx('tap'); }; e.querySelector('.cx').onclick = () => ui.close(); e.querySelector('.fl').onclick = () => { front = !front; b = 0; set(true); RH.audio.fx('tap'); };
  e.querySelector('.sn').onclick = async () => {
    if (sh) return; sh = 1; const p = st(), n = p.shots = (p.shots || 0) + 1, lv = RH.dread.level(), hit = n === 2 || (n > 2 && Math.random() < .14 + lv * .55); let J = null;
    // somebody else in it, for as long as the shutter's open
    if (hit) for (let i = 0; i < 18 && !J; i++) {
      const s = front ? -1 : 1, d = front ? 1.8 + Math.random() * 4.5 : 5 + Math.random() * 7, o = (Math.random() - .5) * (front ? 1 : .7), x = m.x + Math.sin(a + o) * d * s, z = m.z + Math.cos(a + o) * d * s, y = W.ground(x, m.y + .6, z); if (Math.abs(y - m.y) > .8 || W.ray({ x: m.x, y: m.y + 1.4, z: m.z }, { x, y: m.y + 1.4, z }) < .97) continue;
      const k = ['hat', 'long', 'kid', 'bunny', 'you'].filter(v => RH.cast[v]); J = RH.cast[k[Math.floor(Math.random() * k.length)]](n % 2); J.root.position.set(x, y, z); J.root.rotation.y = Math.atan2(RH.shot.pos[0] - x, RH.shot.pos[2] - z); RH.pose(J, { k: 'watch', v: 0 }, 1, 1); W.root.add(J.root);
    }
    const u = await new Promise(r => { RH.snap = { p: { full: 1 }, r }; }); if (J) W.root.remove(J.root); RH.audio.fx('shutter'); G.pOut.u.dawn.value = .85; RH.fade('dawn', 0, 380); p.pics.push(u); if (p.pics.length > 12) p.pics.shift(); const t = el('img', 'jt'); t.src = u; e.append(t); setTimeout(() => t.remove(), 2600); RH.save();
    if (J) { RH.dread.spike = Math.max(RH.dread.spike, .3); m.addOb(6); setTimeout(() => RH.audio.fx('whisper'), 900); if (n === 2 || Math.random() < .35) p.pend.push({ f: 'INCONNU', t: ['pas mal. c’est qui derrière toi', 'envoie-moi celle où on est tous les deux', 't’as les yeux fermés sur celle-là. pas moi', 'efface-la. je fais grand dessus'][(n + 2) % 4], in: 7 }); } setTimeout(() => { sh = 0; }, 500);
  };
};

// ---- the ones that are always there
const tr = () => RH.truths();
RH.contact('DANA', { cast: 'dana', sub: 'Décroche toujours', lines: () => RH.story.calls.map(c => c), fn: (s) => { s.ob = Math.min(s.ob, 4); ui.toast('Tu te sens un peu mieux. L’œil se referme.'); } });
RH.dial('207', [['', 'Ça sonne une fois.'], ['YOU', 'Allô ?'], ['YOU', 'Allô ?'], ['', 'Vous raccrochez tous les deux.']]);
RH.dial('0', [['OPÉRATRICE', 'Standard, bonsoir. Quel étage ?'], ['YOU', 'Quoi ?'], ['OPÉRATRICE', 'Vous verrez bien en arrivant, mon chou.']]);
RH.dial('999', [['POLICE', 'Quel service demandez-vous ? Ne dites pas la police.'], ['YOU', 'La police.'], ['POLICE', 'On est en route. On l’était déjà.']], () => RH.police.add(.6));
RH.dial('1947', [['UNE PETITE VOIX', 'Objets trouvés.'], ['YOU', 'Vous avez perdu quelque chose ?'], ['UNE PETITE VOIX', 'Une voiture. Elle est ronde. Elle est de votre côté.']], () => { RH.tip('area'); });
RH.dial('33', [['UNE VOIX', 'Hou.'], ['YOU', 'Hou ?'], ['UNE VOIX', 'Ah, pas mal, ça. Envoyez-lui la toge.']], () => { RH.tip('owl'); });
RH.text('p_net', 'AVALON MOBILE', null, 'Bienvenue à 2:07. Vous avez les SMS illimités, les appels illimités, et une minute.');
RH.text('p_d1', 'DANA', () => tr() > 0, 't’es debout. question idiote. t’es DEHORS', { reply: { 'OUI': 'ok. le manteau ? dis-moi que t’as un manteau', 'NON': 'j’entends la pluie mon chou' } });
RH.text('p_d2', 'DANA', () => tr() > 2, 'je t’ai fait un sandwich et puis je me suis souvenue que t’étais pas là. il est bon ce sandwich', { reply: { 'ÇA DONNE OÙ': 'cheese. pickle. concern', 'GARDE-LE-MOI': 'je l’ai laissé dehors la dernière fois. quelque chose en a mangé la moitié et l’a remis' } });
RH.text('p_d3', 'DANA', () => tr() > 5, 'dis-moi franchement, y a quelqu’un avec toi ? vous êtes deux à respirer quand t’appelles', { reply: { 'JUSTE MOI': 'ok', 'TU ENTENDS ÇA OÙ': 'dans les blancs. quand t’arrêtes de parler. ça continue' } });
RH.text('p_d4', 'DANA', () => tr() > 9, 't’étais là à l’instant. t’es entré, tu t’es assis, t’as rien dit. t’as oublié ton écharpe', { reply: { 'JE PORTE MON ÉCHARPE': 'alors qu’est-ce que je viens de mettre à la machine', 'NE LE LAISSE PLUS ENTRER': 'il a dit que tu dirais ça' } });
RH.text('p_u1', 'INCONNU', () => tr() > 1, 'stop', { pool: 1 });
RH.text('p_u2', 'INCONNU', () => tr() > 3, 't’avais laissé ta fenêtre ouverte. on l’a fermée. de l’intérieur', { pool: 1 });
RH.text('p_u3', 'INCONNU', () => P.idle > 35, 'pourquoi tu t’arrêtes', { reply: { 'QUI EST-CE': 'continue à marcher. ça te rattrape quand t’écris', 'ARRÊTE DE M’OBSERVER': 'on se relaie. ce soir c’est ma mère' } });
RH.text('p_u4', 'INCONNU', (s) => Object.keys(s.clues).length > 6, (s) => `ça fait ${Object.keys(s.clues).length} photos. t’es sur toutes. regarde mieux`);
RH.text('p_u5', 'INCONNU', () => tr() > 1 && RH.W.id === 'city' && RH.me.y > 8, 'descends de là. pas par là');
RH.text('p_u6', 'INCONNU', () => tr() > 7, 'Répondez STOP pour arrêter.', { reply: { 'STOP': 'merci. vous êtes maintenant inscrit pour en recevoir plus.', '…': 'bien. elle déteste quand ils répondent.' } });
RH.text('p_you1', 'YOU', () => tr() > 6, 'salut c’est moi. réponds pas au prochain');
RH.text('p_you2', 'YOU', () => tr() > 6 && st().tx.p_you1, 'salut c’est moi. oublie le dernier. réponds à celui-ci', { after: 40, reply: { 'QUI EST-CE': 'c’est ce que j’ai dit', 'PROUVE-LE': 'tu viens de regarder derrière toi' } });
RH.text('p_r1', 'ALERTES 5CHAN', () => tr() > 1, 'Quelqu’un a répondu à ton sujet : « fake ».', { pool: 1 });
RH.text('p_r2', 'ALERTES 5CHAN', () => tr() > 4, 'Quelqu’un a répondu à ton sujet depuis ton adresse.', { pool: 1 });
RH.text('p_r3', 'ALERTES 5CHAN', () => tr() > 8, 'Tu es la seule personne en ligne depuis mars.', { pool: 1 });
RH.text('p_cop', 'POLICE DE NEW AVALON', (s) => (s.f.nicked || 0) > 0, 'Nous aimerions vous parler de votre cellule. Elle était vide quand nous l’avons fermée. Elle ne l’est plus.');
RH.text('p_pic', 'PHOTOS', () => st().pics.length > 3, 'Vous avez un nouveau souvenir : « Ce soir, avec tout le monde ».');
RH.call('c_dana', 'DANA', () => tr() > 1, [['DANA', 'Tu m’as écrit. Juste « c’est vrai ». Quatre cents fois.'], ['YOU', 'C’est vrai.'], ['DANA', 'Quoi donc ?'], ['YOU', '…'], ['DANA', 'Bon. Tu as dîné ?']], { q: 'Alors ?', ask: ['Oui', 'Il est 2:07'], back: [[['DANA', 'Menteur. J’entends ton ventre d’ici. Il fredonne l’air.']], [['DANA', 'Il était 2:07 quand je me suis couchée. Il était 2:07 quand je me suis levée. Je ne veux pas entrer là-dedans.']]] });
RH.call('c_breath', 'NUMÉRO MASQUÉ', () => tr() > 3, [['', 'Personne ne parle. Ce n’est pas silencieux pour autant.'], ['YOU', 'Qui est à l’appareil ?'], ['', 'C’est une rue. Il pleut. Il y a des pas, et ils s’arrêtent quand tu t’arrêtes.']]);
RH.call('c_you', 'TON PROPRE NUMÉRO', () => tr() > 6, [['TOI ?', 'Ne parle pas, on n’a pas le temps.'], ['YOU', 'Qui…'], ['TOI ?', 'J’ai DIT ne parle pas. Je me souviens que tu parlais. Écoute. Quand ils t’offriront la chaise, ne t’assieds pas.'], ['YOU', 'Quelle chaise ?'], ['TOI ?', '…J’appelle trop tôt. Oublie ça. Tu vas l’oublier, d’ailleurs.']]);
RH.call('c_reg', 'UN SONDAGE', () => tr() > 4, [['UN SONDAGE', 'Bonsoir. Ceci est un sondage sur ce que vous ressentez.']], { q: 'Vous sentez-vous suivi ?', ask: ['Oui', 'Non'], back: [[['UN SONDAGE', 'Merci. Ça fait neuf sur dix. Le dixième, c’est celui qui suit.']], [['UN SONDAGE', 'Merci. Nous marcherons un peu plus fort.']]] });
RH.call('c_auto', 'PERSONNE', () => tr() > 10, [['PERSONNE', 'Bonsoir. J’ai répondu à ta place. Tu étais occupé.'], ['YOU', 'Ça n’a pas sonné.'], ['PERSONNE', 'Non. C’est plus délicat comme ça. Ta mère t’embrasse. Je lui ai dit que tu mangeais.']], { auto: 1 });
})();
