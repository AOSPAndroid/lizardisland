// Everything on the glass: talk, photographs, the board that never stops growing, and the title.
(() => {
const { $, el } = RH, I = RH.in, ui = RH.ui = { open: null };
let root, tT = 0, stepper = null, advance = null;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'), S = () => RH.S, wait = (ms) => new Promise(r => setTimeout(r, ms));

const ic = (k) => { const [, c, s] = RH.phone.IC[k]; return `<svg viewBox="0 0 50 50" style="background:${c}">${s}</svg>`; };
ui.init = () => {
  root = $('#ui');
  root.innerHTML = `<div id="hud" class="off"><div class="clock"><span>2:07</span><svg id="lid" width="66" height="40" viewBox="-33 -20 66 40"><clipPath id="lidc"><path/></clipPath><path id="lidw"/><g clip-path="url(#lidc)"><circle r="12"/><ellipse rx="4" ry="8"/></g></svg></div><div class="bel">Cru par : 0</div><div class="goal"></div></div>
  <div id="vit" class="off"><div id="heat"></div><div id="hp"></div><button id="wep"></button></div>
  <div id="corner" class="off"><button class="key" id="bFone" aria-label="Téléphone"><i></i>${ic('fone')}<span>TÉL.</span></button><button class="key" id="bPhone" aria-label="5chan"><i></i>${ic('burrow')}<span>5CHAN</span></button><button class="key" id="bBoard" aria-label="Tableau"><i></i>${ic('board')}<span>TABLEAU</span></button><button class="key" id="bMap" aria-label="Carte">${ic('map')}<span>CARTE</span></button></div>
  <div id="pads" class="off"><button id="hit">COUP</button><button id="eye">VOIR</button><button id="hop">SAUT</button></div>
  <button id="use" class="off"></button><div id="help" class="off"></div><div id="toast" class="off"></div>`;
  $('#bBoard').onclick = () => ui.board(); $('#bFone').onclick = () => RH.phone.open(); $('#bPhone').onclick = () => ui.phone(); $('#bMap').onclick = () => ui.map();
  const press = (id, fn) => { $(id).onpointerdown = (e) => { e.preventDefault(); RH.audio.wake(); fn(e); }; };
  press('#use', () => { I.use = 1; }); press('#hop', () => { I.hop = 1; }); press('#hit', () => { I.hit = 1; }); press('#wep', () => { ui.arms(); });
  const ey = $('#eye'); press('#eye', (e) => { I.eyeBtn = true; ey.classList.add('on'); try { ey.setPointerCapture(e.pointerId); } catch (_) { } });
  ey.onpointerup = ey.onpointercancel = () => { I.eyeBtn = false; ey.classList.remove('on'); };
  root.addEventListener('pointerdown', () => RH.audio.wake()); root.addEventListener('contextmenu', e => e.preventDefault());
};
const cls = (e, c, on) => { if (e && e.classList.contains(c) !== on) e.classList.toggle(c, on); };
const text = (e, s) => { if (e.textContent !== s) e.textContent = s; };

// asked for thirty times a picture, and it's always the same ones
const KN = {}, $1 = (s) => { const e = KN[s]; return e && e.isConnected ? e : KN[s] = $(s); };
ui.tick = (dt) => {
  const play = !RH.busy(), W = RH.W, s = S(), fly = !!W.def.fly;
  cls($1('#hud'), 'off', !play); cls($1('#corner'), 'off', !play || !s.f.phone || fly); cls($1('#pads'), 'off', !play || !I.touch); cls($1('#help'), 'off', !play || I.touch || fly || !(ui.keys ?? s.t < 45));
  cls(root, 'touch', !!I.touch); const n = RH.near, u = $1('#use'); cls(u, 'off', !play || !n || fly);
  if (n) text(u, I.touch ? n.label : 'E  ' + n.label); if (play) text($1('#hop'), W.id !== 'home' && !RH.me.swim && RH.me.threat(W) ? 'ROULE' : 'SAUT');
  if (tT > 0 && (tT -= dt) <= 0) cls($1('#toast'), 'off', true); 
  const out = play && !fly && W.id !== 'home'; cls($1('#hit'), 'off', !out); cls($1('#eye'), 'off', !out); cls($1('#vit'), 'off', !out); cls($1('#bMap'), 'none', W.id === 'home' || W.id === 'yellow' || W.id === 'cell');
  if (out) vit(s); cls($1('#hud .bel'), 'off', !RH.truths());
  if (!play) return;
  const L = RH.dread.lie || {}; text($1('#hud .clock span'), L.clock || '2:07'); text($1('#hud .bel'), L.bel || `Prouvé : ${RH.truths()}. Y croient : 0`);
  text($1('#hud .goal'), (RH.rabbit && RH.rabbit.words()) || L.goal || (RH.jobs && RH.jobs.task(W)) || (W.def.task ? W.def.task(s, W) : ''));
  if (!I.touch) { const h = `<b>Clic</b> frapper  <b>Espace</b> sauter, grimper, se balancer<br><b>E</b> agir  <b>${RH.eyeKey()}</b> lunettes  <b>R</b> changer  <b>T</b> armes  <b>L</b> lampe<br>Frappe, attends un temps, frappe : autre coup. Ou en courant, ou en sautant<br><b>H</b> ranger tout ça, ou le ressortir${W.id === 'city' ? '<br><b>Glisser</b> tourner la vue  <b>M</b> carte' : ''}${s.f.phone ? '<br><b>P</b> téléphone  <b>F</b> 5chan  <b>B</b> tableau' : ''}` + (RH.admin.on ? '<br><b>G</b> admin' : ''), he = $1('#help');
  if (he.dataset.h !== h) { he.dataset.h = h; he.innerHTML = h; } }
  // the eye opens as obsession rises
  const o = Math.round(3.6 + s.ob / 100 * 11.4);
  if (ui.lid !== o) { ui.lid = o; const k = o * 2.3 - 5, p = `M-30 0Q-6 ${-k} 4 ${-k * .52}Q16 ${-k * .5} 30 1Q8 ${k * .9} -30 0Z`; $1('#lidw').setAttribute('d', p); $1('#lidc path').setAttribute('d', p); }
};
// what you've got left, what you're holding, and how badly they want a word
const HRT = 'M12 21C4 14.5 1.5 11 1.5 7.2 1.5 3.8 4 1.8 6.9 1.8 9 1.8 11 3 12 5c1-2 3-3.2 5.1-3.2 2.9 0 5.4 2 5.4 5.4C22.5 11 20 14.5 12 21Z', vit = (s) => {
  const n = RH.hpMax(), v = Math.max(0, s.hp ?? n), k = v + '/' + n, e = $1('#hp'); if (e.dataset.k !== k) { const lost = +(e.dataset.k || '99/').split('/')[0] > v; e.dataset.k = k; e.classList.toggle('low', v <= 2); e.innerHTML = Array.from({ length: n }, (_, i) => `<svg viewBox="0 0 24 23"${i < v ? '' : ' class="no"'}><path d="${HRT}"/></svg>`).join(''); if (lost) { e.classList.remove('hurt'); void e.offsetWidth; e.classList.add('hurt'); } }
  const w = $1('#wep'), wk = RH.me.wep, wp = RH.WEP[wk], lf = RH.arms.left(wk), t = `${wk}|${s.btn || 0}|${lf}`; if (w.dataset.k !== t) { w.dataset.k = t; w.innerHTML = `<img alt="" src="${RH.arms.pic(wk)}"><span>${wp.s1 || wp.n}</span>${wp.juice ? `<u>${Array.from({ length: wp.juice }, (_, i) => `<i${i < lf ? '' : ' class="no"'}></i>`).join('')}</u>` : ''}${s.btn ? `<em>${s.btn}</em>` : ''}`; }
  const h = $1('#heat'), l = RH.police.level(), q = l + (RH.police.hunting() ? 'x' : ''); if (h.dataset.k !== q) { h.dataset.k = q; h.innerHTML = l ? Array.from({ length: 5 }, (_, i) => `<i${i < l ? ' class="on"' : ''}></i>`).join('') : ''; cls(h, 'hot', RH.police.hunting()); }
};
ui.hush = () => { tT = 0; cls($('#toast'), 'off', true); };
ui.toast = (s, t = 2.8) => { const e = $('#toast'); e.textContent = s; cls(e, 'off', false); tT = t + s.length * .03; };
ui.place = (n, s) => { const o = $('#place'); if (o) o.remove(); const e = el('div', '', `<h2>${esc(n)}</h2><p>${esc(s || '')}</p>`); e.id = 'place'; root.append(e); setTimeout(() => { e.style.transition = 'opacity .8s'; e.style.opacity = 0; setTimeout(() => e.remove(), 900); }, 3200); };
ui.card = async (h, p, ms = 2600) => { const e = el('div', '', `<div><h2>${h}</h2><p>${p}</p></div>`); e.id = 'card'; root.append(e); await Promise.race([wait(ms + p.length * 26), new Promise(r => { setTimeout(() => { e.onpointerdown = r; advance = r; }, 900); })]); advance = null; e.remove(); };
// it's true. It's always true.
ui.truth = async (h, p) => { const e = el('div', '', `<div><span class="stamp">VRAI</span><h2>${esc(h)}</h2><p>${esc(p)}</p></div>`); e.id = 'truth'; root.append(e); await wait(700); await new Promise(r => { advance = r; e.onpointerdown = r; }); advance = null; RH.audio.fx('tap'); e.remove(); };

// ---- talk. say('DANA', 'words') resolves when the player taps on
RH.tapUI = () => { if (advance) advance(); };
RH.keyUI = (e) => {
  const k = e.code;
  // with a mouse you're looking round, so there's nothing to click with: it's Y and N when it rings, P for a message
  const rung = { KeyY: '#ring .yes', KeyN: '#ring .no', KeyP: ui.open ? '' : '#sms:not(.off)' }[k], bell = rung && document.querySelector(rung); if (bell) { bell.click(); return true; }
  if (k === 'Escape') { if (ui.open) { if (ui.close) ui.close(); } else if (!RH.busy()) ui.menu(); return true; }
  if (['Space', 'Enter', 'KeyE'].includes(k) && advance) { advance(); return true; }
  if (/^Digit[1-4]$/.test(k)) { const b = document.querySelectorAll('.opt')[+k.slice(5) - 1]; if (b) { b.click(); return true; } }
  if (((k === 'KeyB' || k === 'Tab') && ui.open === 'board') || (k === 'KeyF' && ui.open === 'burrow') || (RH.in.isM(e) && ui.open === 'map') || (k === 'KeyP' && ui.open === 'phone') || (k === 'KeyT' && ui.open === 'arms')) { ui.close(); return true; }
  return RH.busy();
};
ui.say = (who, words) => {
  let e = $('#say');
  if (who === null) { if (e) e.remove(); advance = null; clearInterval(stepper); return Promise.resolve(); }
  cls($('#toast'), 'off', true); if (!e) { e = el('div'); e.id = 'say'; root.append(e); }
  return new Promise(res => {
    let i = 0, done = false; const t0 = performance.now(), full = [...words];
    e.innerHTML = `${who ? `<div class="who${who === 'YOU' ? ' you' : ''}">${esc(who === 'YOU' ? 'TOI' : who)}</div>` : ''}<div class="txt"></div>`; const x = e.querySelector('.txt');
    const show = () => { x.innerHTML = esc(full.slice(0, i).join('')) + (i < full.length ? `<span>${esc(full.slice(i).join(''))}</span>` : '<div class="more">↓</div>'); };
    show(); clearInterval(stepper);
    stepper = setInterval(() => { i = Math.min(full.length, i + 1); if (who && i % 3 === 0 && /[a-z]/i.test(full[i - 1] || '')) RH.audio.voice(who); show(); if (i >= full.length) { clearInterval(stepper); done = true; } }, 19);
    const go = () => { if (performance.now() - t0 < 120) return; if (!done) { i = full.length; clearInterval(stepper); show(); done = true; } else { advance = null; RH.audio.fx('tap'); res(); } };
    advance = go; e.onpointerdown = (ev) => { ev.stopPropagation(); go(); };
  });
};
// ask('WHO', 'words', ['one', 'two']) gives back which one
ui.ask = (who, words, l) => new Promise(res => { let e = $('#say'); if (e) e.remove(); clearInterval(stepper); cls($('#toast'), 'off', true); e = el('div'); e.id = 'say'; root.append(e); e.innerHTML = `${who ? `<div class="who">${esc(who === 'YOU' ? 'TOI' : who)}</div>` : ''}<div class="txt"></div><div class="opts"></div>`; e.querySelector('.txt').textContent = words; advance = null; if (who) RH.audio.voice(who); l.forEach((t, i) => { const b = el('button', 'opt', esc(t)); b.onclick = (ev) => { ev.stopPropagation(); RH.audio.fx('tap'); e.remove(); res(i); }; e.querySelector('.opts').append(b); }); });
RH.say = async (...l) => { for (const s of l) await ui.say(s[0], s[1]); };
ui.photo = async (url, c) => { const e = el('div', '', `<div class="pol"><img src="${url}" alt=""><b>${esc(c.t)}</b></div><p>${esc(c.d)}</p>`); e.id = 'photo'; root.append(e); await wait(350); await new Promise(r => { advance = r; e.onpointerdown = r; }); advance = null; RH.audio.fx('tap'); e.remove(); };

const sheet = ui.sheet = (id, title, extra = '') => {
  const e = el('div', 'sheet', `<header>${title ? `<h1>${title}</h1>` : ''}${extra}<button class="key x">FERMER</button></header>`); e.id = id; root.append(e); ui.open = id;
  e.done = new Promise(r => { ui.close = () => { e.remove(); ui.open = null; ui.close = null; advance = null; RH.audio.fx('tap'); ui.refresh(); r(); }; });
  e.querySelector('.x').onclick = () => ui.close(); return e;
};

// ---- the board. One cluster for every thread, three photographs in each, and string going down for ever
const PAIRS = ['01', '02', '12'], open = (n) => n.d && RH.shots(n).length > 1 && PAIRS.some(p => !n.l[p] && S().clues[n.id + ':' + p[0]] && S().clues[n.id + ':' + p[1]]);
ui.refresh = () => { const l = Object.values(S().nodes); cls($('#bBoard'), 'new', l.some(n => open(n) && !RH.proved(n))); cls($('#bPhone'), 'new', l.some(n => n.news || !S().read[n.id])); RH.phone.badge(); };
const WRONG = ['Le fil relie deux photos de la même chose.', 'Ces deux-là ne sont pas liées. Pas encore.', 'Tu y arriveras. Tout finit par y arriver.'];
ui.board = (at) => {
  if (ui.open || RH.locked || !S().f.phone) return;
  const nodes = Object.values(S().nodes), P = innerHeight > innerWidth, cw = P ? Math.min(innerWidth * .40, innerHeight * .21) : Math.min(innerHeight * .29, innerWidth * .19, 230), GX = cw * (P ? 2.5 : 3.6), GY = P ? cw * 3.55 : cw * 2.05;
  const kids = (n) => nodes.filter(q => q.up === n.id), pos = {}; let leaf = 0; const lay = (n, y) => { const k = kids(n); if (!k.length) { pos[n.id] = [leaf++ * GX, y * GY]; return; } k.forEach(q => lay(q, y + 1)); pos[n.id] = [(pos[k[0].id][0] + pos[k[k.length - 1].id][0]) / 2, y * GY]; }; nodes.filter(n => !n.up).forEach(n => lay(n, 0));
  // where each photograph hangs in its cluster
  const spot = P ? [[-.55, .32], [.55, .24], [0, 1.52]] : [[-1.12, .30], [0, .42], [1.12, .28]], ph = (n, i) => { const [x, y] = pos[n.id], r = RH.rnd(+n.id.slice(1) * 3 + i * 7); return [x + spot[i][0] * cw + (r - .5) * 10, y + spot[i][1] * cw + cw * .1]; };
  const e = sheet('board', '', `<h1>Le tableau</h1><button class="key all">TOUT VOIR</button>`), v = el('div', 'view', '<div class="web"><svg><g class="k"></g><path class="d"/></svg></div>'), foot = el('div', 'foot', '<p></p>'); e.append(v, foot); const web = v.firstChild, svg = web.querySelector('.k'), tip = foot.firstChild;
  const curve = (a, b, s) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2 + s).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  const focus = S().nodes[at] || S().nodes[RH.W.nodeId] || nodes.filter(open).pop() || nodes[nodes.length - 1]; let k = 1, tx = 0, ty = 0, busy = false; const place = (sm) => { web.style.transition = sm ? 'transform .45s cubic-bezier(.3,1.1,.4,1)' : 'none'; web.style.transform = `translate(${tx}px,${ty}px) scale(${k})`; web.style.setProperty('--w', Math.min(3.4, 1 / k)); };
  const span = () => { const q = Object.values(pos), x = q.map(a => a[0]), y = q.map(a => a[1]); return [Math.min(...x) - cw * 1.8, Math.max(...x) + cw * 1.8, -cw * .3, Math.max(...y) + (P ? cw * 2.75 : cw * 1.75)]; };
  const centre = (n, sm) => { const [a, b, c, d] = span(), fk = Math.min(1, v.clientWidth / (b - a), v.clientHeight / (d - c)), one = (t, lo, hi, w) => (hi - lo) * k <= w ? w / 2 - (lo + hi) / 2 * k : Math.max(w - hi * k, Math.min(-lo * k, t)); if (fk > .6) { k = fk; tx = one(0, a, b, v.clientWidth); ty = one(0, c, d, v.clientHeight); e.querySelector('.all').style.display = 'none'; return place(sm); } const [x, y] = pos[n.id]; k = 1; tx = v.clientWidth / 2 - x; ty = v.clientHeight / 2 - y - cw * (P ? 1.42 : .78); tx = one(tx, a, b, v.clientWidth); ty = one(ty, c, d, v.clientHeight); place(sm); };
  const hint = (n) => { const q = RH.shots(n).length; tip.innerHTML = open(n) ? RH.proved(n) ? 'Il y en a encore deux qui sont liées.' : RH.hub() ? '<b>Tire le fil</b> d’une photo à une autre.' : 'Tu as ce qu’il faut. La ficelle est à la maison.' : q < 2 ? `Photographie ${q ? 'encore une chose' : 'les preuves'} : ça ira ici.` : RH.proved(n) > 2 ? 'Tout est vrai.' : 'C’est vrai. Et ce n’est pas la seule.'; };
  const draw = () => {
    web.querySelectorAll('.pol, .nm').forEach(q => q.remove()); let s = '';
    for (const n of nodes) { if (!pos[n.id]) continue; const th = RH.theory(n), [x, y] = pos[n.id], t = el('button', `nm${n.id === RH.W.nodeId ? ' here' : ''}${S().read[n.id] ? '' : ' new'}`, `${esc(th.s)}`); t.style.left = x + 'px'; t.style.top = y + 'px'; t.style.width = cw * (P ? 2.2 : 3.1) + 'px'; t.dataset.n = n.id; if (RH.rabbit && RH.rabbit.onto(n.id)) t.append(RH.rabbit.badge()); web.append(t);
      for (let i = 0; i < 3; i++) { const id = n.id + ':' + i, u = S().clues[id], [px, py] = ph(n, i), p = el('div', 'pol' + (u ? '' : ' blank'), u ? `<img src="${u}" alt=""><span>${esc(RH.clue(id).t)}</span>` : '?'); p.style.width = cw + 'px'; p.style.left = px + 'px'; p.style.top = py + 'px'; p.style.setProperty('--r', ((RH.rnd(+n.id.slice(1) * 5 + i) - .5) * 7).toFixed(1) + 'deg'); if (u) { p.dataset.id = id; } web.append(p); }
      for (const pr of n.o || []) { const a = ph(n, +pr[0]), b = ph(n, +pr[1]), c = S().nodes[n.l[pr]], q = pos[c.id], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 9]; s += `<path d="${curve(a, b, 18)}"/>`; if (q) s += `<path class="on" d="M${m[0]} ${m[1]}C${m[0]} ${m[1] + cw * .9} ${q[0]} ${q[1] - cw * .8} ${q[0]} ${q[1]}"/>`; } }
    svg.innerHTML = s;
  };
  draw(); centre(focus); hint(focus); requestAnimationFrame(() => centre(focus));
  const all = e.querySelector('.all'); all.onclick = () => { RH.audio.fx('tap'); if (k < 1) { centre(focus, 1); all.textContent = 'LA TOTALITÉ'; return; } const xs = Object.values(pos), a = Math.min(...xs.map(q => q[0])) - cw * 1.8, b = Math.max(...xs.map(q => q[0])) + cw * 1.8, c = -cw * .3, d = Math.max(...xs.map(q => q[1])) + GY; k = Math.min(1, v.clientWidth / (b - a), v.clientHeight / (d - c)); const lo = P ? .13 : .16, f = pos[focus.id], q = k < lo; if (q) k = lo; tx = v.clientWidth / 2 - (q ? f[0] : (a + b) / 2) * k; ty = q ? Math.max(v.clientHeight * .7 - f[1] * k, v.clientHeight - d * k) : v.clientHeight / 2 - (c + d) / 2 * k; place(1); all.textContent = 'DE PRÈS'; };
  const hit = (x, y, q) => { const p = document.elementFromPoint(x, y); return p && p.closest(q); }, loc = (x, y) => { const b = v.getBoundingClientRect(); return [(x - b.left - tx) / k, (y - b.top - ty) / k]; }; let d = null; const line = web.querySelector('.d');
  const at0 = (id) => { const [n, i] = id.split(':'); return ph(S().nodes[n], +i); };
  v.onpointerdown = (ev) => { if (busy || d) return; ev.preventDefault(); const p = hit(ev.clientX, ev.clientY, '.pol[data-id]'); d = { p, t: hit(ev.clientX, ev.clientY, '.nm'), x: ev.clientX, y: ev.clientY, tx, ty, mv: 0, id: ev.pointerId }; try { v.setPointerCapture(ev.pointerId); } catch (_) { } if (p) p.classList.add('lit'); };
  v.onpointermove = (ev) => { if (!d || ev.pointerId !== d.id) return; const dx = ev.clientX - d.x, dy = ev.clientY - d.y; d.mv = Math.max(d.mv, Math.hypot(dx, dy)); if (d.mv < 9) return; if (!d.p) { tx = d.tx + dx; ty = d.ty + dy; place(); return; } line.setAttribute('d', curve(at0(d.p.dataset.id), loc(ev.clientX, ev.clientY), 30)); const o = hit(ev.clientX, ev.clientY, '.pol[data-id]'); web.querySelectorAll('.lit').forEach(w => { if (w !== d.p && w !== o) w.classList.remove('lit'); }); if (o) o.classList.add('lit'); };
  v.onpointerup = v.onpointercancel = async (ev) => {
    if (!d || ev.pointerId !== d.id) return; const q = d; d = null; web.querySelectorAll('.lit').forEach(w => w.classList.remove('lit')); line.setAttribute('d', ''); if (ev.type === 'pointercancel') return;
    if (q.mv < 9) { RH.audio.fx('tap'); if (q.p) tip.textContent = RH.clue(q.p.dataset.id).d; else if (q.t) { const n = q.t.dataset.n; ui.close(); ui.burrow(n); } return; } if (!q.p) return; const b = hit(ev.clientX, ev.clientY, '.pol[data-id]'); if (!b || b === q.p) return;
    const [n0, i] = q.p.dataset.id.split(':'), [n1, j] = b.dataset.id.split(':'), n = S().nodes[n0], pr = [i, j].sort().join(''); RH.audio.pluck(6); if (!RH.hub()) { RH.audio.fx('snap'); tip.textContent = 'Pas dehors. La ficelle est à la maison.'; return; } if (n0 !== n1) { RH.audio.fx('snap'); tip.textContent = WRONG[Math.floor(Math.random() * WRONG.length)]; return; } if (n.l[pr]) { tip.textContent = RH.theory(n).l[pr][0]; return; }
    busy = true; svg.innerHTML += `<path class="hot" d="${curve(ph(n, +pr[0]), ph(n, +pr[1]), 18)}"/>`; await wait(620); if (ui.open !== 'board') return; const kid = RH.prove(n, pr); RH.police.add(.35); n.news = pr; S().ob = Math.min(80, S().ob + 6); RH.save(); ui.close(); await RH.reveal(RH.W, n, pr); void kid; RH.save(); await wait(250); if (!RH.busy()) ui.burrow(n.id);
  };
  v.onwheel = (ev) => { ty -= ev.deltaY; tx -= ev.deltaX; place(); };
  return e.done;
};

// ---- title, menu, how to play
const how = () => {
  const t = I.touch, tap = t ? 'Touche' : 'Clique';
  return `<div class="how"><div><b>Chercher</b>Lis un fil, à la maison. Sors photographier ce que tu trouves. Rapporte tout, et relie deux photos au TABLEAU. Ce sera vrai. Il y aura un autre fil.</div>
  <div><b>Déplace-toi</b>${t ? 'Glisse à gauche pour marcher. Glisse à droite pour regarder autour.' : 'ZQSD ou les flèches. La souris regarde autour. Échap te rend la souris.'} ${t ? 'SAUT' : 'ESPACE'} fait un salto. À côté de quelque chose qui se grimpe, tu grimpes. Près d’une barre, tu te balances. S’il y a un toit, il y a un chemin pour y monter. Tu sais nager : ${t ? 'SAUT' : 'ESPACE'} plonge, et te hisse au bord.</div>
  <div><b>Entre</b>Les serrures veulent une épingle, les coffres veulent une oreille, les terminaux veulent qu’on demande gentiment. Ce qu’il y a dedans est à toi.</div>
  <div><b>Bats-toi</b>Ils restent en garde : taper au hasard, c’est prendre des coups. Attends le « ! ». Quand il devient jaune, ${t ? 'COUP' : 'click'} : ça les bloque, et ils sont ouverts. S’il est rouge, ${t ? 'ROULE (à la place de SAUT)' : 'appuie sur Espace pour rouler'}, et ils sont ouverts quand ils ratent. Ensuite frappe en rythme, coup après coup, pour le gros. Par derrière, ça marche toujours. Les cœurs reviennent quand on te laisse tranquille ; le thé va plus vite. Il traîne des choses avec lesquelles on peut frapper. ${t ? 'Touche le nom de ce que tu tiens' : 'R'} pour changer.</div>
  ${t ? '' : `<div><b>Touches</b>Clic pour frapper, bouton droit ou ${RH.eyeKey()} pour les lunettes, Espace pour sauter, E pour agir, la molette ou R pour changer, T pour les armes, L pour la lampe, M le plan, P le téléphone, F 5chan, B le tableau. H affiche la liste pendant que tu joues.</div>`}
  <div><b>Regarde</b>${t ? 'Maintiens VOIR' : 'Garde le bouton droit appuyé'} pour voir ce qu’il y a vraiment. Ça traverse les masques, et ça les ralentit. Ça ouvre l’œil.</div>
  <div><b>L’œil</b>Il s’ouvre à mesure que ça t’obsède, et tu commences à voir des choses. Grand ouvert, tu te réveilles ailleurs. Les lampes, le thé et Dana le referment.</div>
  <div><b>La police</b>Plus tu en sais, plus ils ont envie de te parler. Cache-toi, prends de la hauteur, change de manteau, ou frappe-les. Les frapper n’aide pas longtemps.</div></div>`;
};
// a paper map of New Avalon. It only has on it what you've walked past
// ---- everywhere else: the rooms you've walked into, or the lie of the land
const fitMap = (v, w, h) => { const a = v.clientWidth, b = v.clientHeight, k = Math.min(a / w, b / h); return w * k < a * .62 ? Math.min(a / w, k * 2.5) : h * k < b * .5 ? Math.min(b / h, k * 1.8) : k; }, midMap = (v, c, u, w) => { v.scrollLeft = c.offsetLeft + u * c.clientWidth - v.clientWidth / 2; v.scrollTop = c.offsetTop + w * c.clientHeight - v.clientHeight / 2; };
// in admin mode, a tap on the map is as good as walking
const tapTo = (c, x0, x1, z0, z1) => { if (!RH.admin.on) return; c.onclick = (e) => { const r = c.getBoundingClientRect(); RH.admin.at(x0 + (e.clientX - r.left) / r.width * (x1 - x0), z0 + (e.clientY - r.top) / r.height * (z1 - z0)); }; };
const plan = () => {
  const W = RH.W, m = RH.me, I = '#17130f', cells = W.cells, big = !cells, b = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }, grow = (q, h = 0) => { b.x0 = Math.min(b.x0, q.x0); b.x1 = Math.max(b.x1, q.x1); b.z0 = Math.min(b.z0, q.z0); b.z1 = Math.max(b.z1, q.z1 + h); };
  const sol = big ? W.solids.filter(q => !q.off && q.x1 - q.x0 < 70 && q.z1 - q.z0 < 70) : []; if (big) for (const q of sol) grow(q); else for (const c of cells) grow(c, 6.5); if (W.def.box) Object.assign(b, W.def.box); if (b.x0 > b.x1) return ui.toast('La carte dit seulement BAS.', 2.4); const pad = big ? 3 : 5; b.x0 -= pad; b.x1 += pad; b.z0 -= pad; b.z1 += pad;
  const n = S().nodes[W.nodeId], t = W.id === 'sewer' ? 'Les égouts' : W.def.name || (n && n.d ? 'Profondeur ' + n.d : 'En bas'), e = sheet('map', esc(t)), v = el('div', 'view'), c = el('canvas'), foot = el('div', 'foot'); v.append(c); e.append(v, foot); const seen = big ? 0 : cells.filter(q => q.seen).length; foot.innerHTML = big ? '<span>Le sombre, c’est en hauteur.</span>' : `<span><b>${seen}/${cells.length}</b> pièces</span>`;
  const draw = () => {
    if (!c.isConnected) return; const bw = v.clientWidth, bh = v.clientHeight, r = Math.min(3, devicePixelRatio || 1), k = fitMap(v, b.x1 - b.x0, b.z1 - b.z0), w = (b.x1 - b.x0) * k, h = (b.z1 - b.z0) * k; c.width = w * r; c.height = h * r; c.style.width = w + 'px'; c.style.height = h + 'px'; const x = c.getContext('2d'); x.setTransform(k * r, 0, 0, k * r, -b.x0 * k * r, -b.z0 * k * r); x.fillStyle = big ? '#e6dcc0' : '#c9c0a4'; x.fillRect(b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0); if (W.def.paper) W.def.paper(x); const fs = Math.max(12, Math.min(18, w / 26)) / k; x.lineJoin = 'round'; x.textAlign = 'center';
    const text = (s, a, z, z2 = fs, f = I) => { x.font = `${z2}px Cut`; x.lineWidth = z2 * .3; x.strokeStyle = '#f6eeda'; x.strokeText(s, a, z + z2 * .35); x.fillStyle = f; x.fillText(s, a, z + z2 * .35); };
    if (big) { const lo = Math.min(...sol.map(q => q.y1)), hi = Math.max(lo + 1, [...sol].map(q => q.y1).sort((p, q) => p - q)[Math.floor(sol.length * .96)]), C = [[239, 230, 204], [184, 154, 128], [138, 122, 134], [70, 80, 118]]; for (const q of [...sol].sort((p, o) => p.y1 - o.y1)) { const u = Math.min(2.999, Math.max(0, (q.y1 - lo) / (hi - lo)) * 3), i = Math.floor(u), f = u - i; x.fillStyle = `rgb(${C[i].map((a, j) => Math.round(a + (C[i + 1][j] - a) * f)).join()})`; x.fillRect(q.x0, q.z0, q.x1 - q.x0, q.z1 - q.z0); if (Math.min(q.x1 - q.x0, q.z1 - q.z0) > .6) { x.lineWidth = Math.min(.4, 1.4 / k); x.strokeStyle = I; x.strokeRect(q.x0, q.z0, q.x1 - q.x0, q.z1 - q.z0); } } }
    else for (const q of cells) { if (!q.seen) { x.setLineDash([1.2, 1.2]); x.lineWidth = .25; x.strokeStyle = 'rgba(23,19,15,.35)'; x.strokeRect(q.x0, q.z0, q.x1 - q.x0, q.z1 - q.z0); x.setLineDash([]); continue; } x.fillStyle = '#efe6cc'; x.fillRect(q.x0 - 2.5, q.z1, q.x1 - q.x0 + 5, 6.4); x.fillStyle = q.kind === 'set' ? '#f2c230' : q.kind === 'calm' ? '#8fbcae' : '#f6eeda'; x.fillRect(q.x0, q.z0, q.x1 - q.x0, q.z1 - q.z0); x.lineWidth = .5; x.strokeStyle = I; x.strokeRect(q.x0, q.z0, q.x1 - q.x0, q.z1 - q.z0); }
    const seenAt = (p) => big || cells.some(q => q.seen && p.x > q.x0 - 3 && p.x < q.x1 + 3 && p.z > q.z0 - 1 && p.z < q.z1 + 7); for (const d of W.doors) if ((!d.when || d.when(S())) && d.to && seenAt(d)) { x.fillStyle = '#2f8a80'; x.strokeStyle = I; x.lineWidth = fs * .12; x.fillRect(d.x - fs * .3, d.z - fs * .4, fs * .6, fs * .8); x.strokeRect(d.x - fs * .3, d.z - fs * .4, fs * .6, fs * .8); } for (const p of W.pins) if (p.kind === 'clue' && !S().clues[p.id] && seenAt(p)) text('?', p.x, p.z, fs * 1.4, '#e0241b'); for (const q of W.npcs) if (q.on && q.talk && seenAt(q)) { x.fillStyle = '#4fb06a'; x.strokeStyle = I; x.lineWidth = fs * .12; x.beginPath(); x.arc(q.x, q.z, fs * .28, 0, 7); x.fill(); x.stroke(); }
    if (W.def.names) W.def.names(text, fs); const gl = RH.goal; if (gl) { x.strokeStyle = '#e0241b'; x.lineWidth = fs * .26; x.beginPath(); x.arc(gl.x, gl.z, fs * .85, 0, 7); x.stroke(); } if (RH.rabbit) RH.rabbit.pin(x, fs); x.save(); x.translate(m.x, m.z); x.rotate(-m.face); x.scale(fs * .11, fs * .11); x.beginPath(); x.moveTo(0, 8); x.lineTo(-5.5, -6); x.lineTo(0, -3); x.lineTo(5.5, -6); x.closePath(); x.strokeStyle = I; x.lineWidth = 3.6; x.stroke(); x.fillStyle = '#f2c230'; x.fill(); x.restore(); midMap(v, c, (m.x - b.x0) / (b.x1 - b.x0), (m.z - b.z0) / (b.z1 - b.z0));
  }; tapTo(c, b.x0, b.x1, b.z0, b.z1); requestAnimationFrame(draw);
};
ui.map = () => {
  if (ui.open === 'map') return ui.close(); if (ui.open || RH.busy()) return; if (RH.W.id === 'under') return RH.underMap(sheet, el, fitMap, midMap, tapTo); if (RH.W.id !== 'city') return RH.W.id === 'home' ? 0 : plan(); const e = sheet('map', 'New Avalon'), v = el('div', 'view'), c = el('canvas'), foot = el('div', 'foot'), s = S(), W = RH.W, C = RH.CITY, g = RH.GRID, m = RH.me; v.append(c); e.append(v, foot);
  const n = (o) => Object.keys(o || {}).length, sp = Object.keys(C.SPOT).filter(k => C.SPOT[k].t); foot.innerHTML = [[n(s.found), sp.length, 'lieux'], [n(s.chalk), RH.dread.CH.length, 'lapins à la craie'], [RH.dread.bits(), RH.dread.GH.length, 'morceaux de la photo'], [n(s.weps) || 1, n(RH.WEP), 'armes'], [RH.truths(), '∞', 'vrai']].map(([a, b, t]) => `<span><b>${a}/${b}</b> ${t}</span>`).join('');
  const X0 = -434, X1 = 336, Z0 = -434, Z1 = 474, draw = () => {
    const bw = v.clientWidth, bh = v.clientHeight, r = Math.min(3, devicePixelRatio || 1), k = fitMap(v, X1 - X0, Z1 - Z0) * (bh > bw * 1.1 ? 2 : 1), w = (X1 - X0) * k, h = (Z1 - Z0) * k; c.width = w * r; c.height = h * r; c.style.width = w + 'px'; c.style.height = h + 'px'; const x = c.getContext('2d'), I = '#17130f'; x.setTransform(k * r, 0, 0, k * r, -X0 * k * r, -Z0 * k * r); const R = (a, b, c2, d, f) => { x.fillStyle = f; x.fillRect(a, b, c2 - a, d - b); };
    R(X0, Z0, X1, Z1, '#c9c0a4'); x.strokeStyle = 'rgba(23,19,15,.2)'; x.lineWidth = 1.1 / k; x.setLineDash([4 / k, 4 / k]); for (const b of C.BLOCKS) x.strokeRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); for (const b of g.blocks) x.strokeRect(b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0); for (const q in RH.TOWNS) for (const b of RH.TOWNS[q].plan?.road || []) x.strokeRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); x.setLineDash([]); { x.lineWidth = 1.4 / k; for (const q in RH.TOWNS) { const t = RH.TOWNS[q]; if (q === 'isle' && !RH.guide.known(q)) continue; x.fillStyle = 'rgba(239,230,204,.42)'; const b = t.core || t.b; x.fillRect(b[0] + 2, b[1] + 2, b[2] - b[0] - 4, b[3] - b[1] - 4); } x.fillStyle = 'rgba(143,152,174,.5)'; for (const a of C.V) x.fillRect(a - 4.5, -80, 9, 160); for (const a of C.H) x.fillRect(-97, a - 4.5, 194, 9); x.fillRect(118, Z0, X1 - 118, 550); x.fillRect(g.X0, g.Z0, g.X1 - g.X0, g.Z1 - g.Z0); for (const b of [...g.blocks.map(b => [b.x0, b.z0, b.x1, b.z1])]) R(...b, '#d3cab0'); x.fillStyle = 'rgba(143,152,174,.5)'; for (const q in RH.TOWNS) for (const b of RH.TOWNS[q].plan?.road || []) x.fillRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); for (const b of [[-50, 80, -42, 113], [42, 80, 50, 113], [-137, 28.5, -97, 35.5], [88, -120, 96, -80], [-119.5, -124, -112.5, -82], [112, 80.5, 194, 87.5]]) x.fillRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); } x.save(); x.beginPath(); for (const q of Object.keys(s.map || {})) { const [i, j] = q.split('_').map(Number); x.rect(i * 14 - 140 - 7, j * 14 - 252 - 7, 28, 28); } x.clip();
    R(X0, Z0, X1, Z1, '#e6dcc0'); R(-134, -118, -97, 112, '#a9bd8c'); R(-97, -118, 118, -97, '#c4c79a'); R(118, Z0, X1, Z1, '#8fb4c4'); const TW = RH.TOWNS; for (const q in TW) { const t = TW[q], p = t.plan || {}; if (t.shape) t.shape(x); else R(...(t.core || t.b), t.mc || '#ddd3b4'); for (const b of p.green || []) R(...b, '#a9bd8c'); for (const b of p.water || []) R(...b, '#8fb4c4'); for (const b of p.road || []) R(...b, '#8f98ae'); } x.fillStyle = '#8f98ae'; for (const a of C.V) x.fillRect(a - 4.5, -80, 9, 160); for (const a of C.H) x.fillRect(-97, a - 4.5, 194, 9); x.fillRect(-4.5, -72, 9, 36); x.fillRect(-4.5, 36, 9, 36); x.fillRect(g.X0, g.Z0, g.X1 - g.X0, g.Z1 - g.Z0); x.fillRect(-50.5, -119, 9, 39);
    for (const b of C.BLOCKS) R(...b, '#efe6cc'); for (const b of g.blocks) R(b.x0, b.z0, b.x1, b.z1, '#efe6cc'); R(-84.5, -24.5, -53.5, 24.5, '#a9bd8c'); x.strokeStyle = I; x.lineWidth = .5; x.setLineDash([2, 1.4]); x.beginPath(); x.moveTo(-97, -91); x.lineTo(118, -91); x.stroke(); x.setLineDash([]);
    for (const a of [-46, 46]) R(a - 4, 80, a + 4, 113, '#8f98ae'); R(-92.5, 80, -85.5, 116, '#8f98ae'); R(-137, 28.5, -97, 35.5, '#8f98ae'); R(88, -120, 96, -80, '#8f98ae'); R(-119.5, -124, -112.5, -82, '#8f98ae'); R(-119.5, -89.5, -96, -82.5, '#8f98ae'); R(112, 80.5, 194, 87.5, '#c07a5c'); if (RH.wayMap) RH.wayMap(x, s);
    for (const b of [...W.blds.filter(b => !b.tw), ...Object.values(TW).flatMap(t => (t.plan?.b || []).map(([x, z, w, d, h]) => ({ x, z, w, d, h })))]) { x.fillStyle = b.h > 30 ? '#5a6488' : b.h > 14 ? '#8a7a86' : '#b89a80'; x.fillRect(b.x - b.w / 2, b.z - b.d / 2, b.w, b.d); x.lineWidth = .7; x.strokeRect(b.x - b.w / 2, b.z - b.d / 2, b.w, b.d); } x.fillStyle = '#e8dcc4'; x.beginPath(); x.arc(0, 0, 13, 0, 7); x.fill(); x.lineWidth = .7; for (const r of [13, 9.5, 6.4]) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); } x.fillStyle = I; x.fillRect(-1.8, -1.8, 3.6, 3.6);
    for (const [a, b] of RH.MANHOLES) { x.fillStyle = '#e6dcc0'; x.strokeStyle = I; x.lineWidth = .8; x.beginPath(); x.arc(a, b, 1.7, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(a - 1.2, b); x.lineTo(a + 1.2, b); x.stroke(); } for (const q of W.phones) R(q.bx - 1, q.bz - 1, q.bx + 1, q.bz + 1, '#2f8a80'); x.restore();
    // names, last, and bigger than they need to be
    const fs = Math.max(11, Math.min(17, w / 27)) / k, L = []; x.textAlign = 'center'; x.lineJoin = 'round'; for (const q of sp) { if (!(s.found || {})[q]) continue; const a = C.SPOT[q]; x.font = `${fs}px Cut`; const tw = x.measureText(a.t).width; let ty = a.z - fs * .5, tx = Math.max(X0 + tw / 2 + 2, Math.min(X1 - tw / 2 - 2, a.x)); for (let i = 0; i < 8 && L.some(l => Math.abs(l[0] - tx) < (l[2] + tw) / 2 + 1 && Math.abs(l[1] - ty) < fs * 1.02); i++) ty += fs * 1.04 * (i % 2 ? -(i + 1) : i + 1); L.push([tx, ty, tw]); x.fillStyle = I; x.beginPath(); x.arc(a.x, a.z, .3 * fs * .6, 0, 7); x.fill(); x.lineWidth = fs * .32; x.strokeStyle = '#f6eeda'; x.strokeText(a.t, tx, ty); x.fillText(a.t, tx, ty); }
    // cafes, gyms and the rest: a little picture each, once you've been by
    const DY = RH.DAY && RH.DAY.kinds; if (DY) for (const o of RH.IN.l) if (o.kind && DY[o.kind] && o.at && (s.map || {})[Math.floor((o.at[0] + 140) / 14) + '_' + Math.floor((o.at[1] + 252) / 14)]) { const z = fs * 1.15, c2 = o.at; x.fillStyle = DY[o.kind].col || '#f2c230'; x.strokeStyle = I; x.lineWidth = fs * .1; x.beginPath(); x.arc(c2[0], c2[1], z * .62, 0, 7); x.fill(); x.stroke(); x.save(); DY[o.kind].draw(x, c2[0], c2[1], z * .86); x.restore(); }
    for (const q of Object.values(RH.STOPS).concat(Object.values(TW))) if (q.stop && (s.map || {})[Math.floor((q.stop[0] + 140) / 14) + '_' + Math.floor((q.stop[1] + 252) / 14)]) { x.fillStyle = '#a8342a'; x.strokeStyle = I; x.lineWidth = fs * .1; const z = fs * .5; x.fillRect(q.stop[0] - z, q.stop[1] - z * .7, z * 2, z * 1.4); x.strokeRect(q.stop[0] - z, q.stop[1] - z * .7, z * 2, z * 1.4); x.font = `${fs * .62}px Cut`; x.fillStyle = '#f6eeda'; x.fillText('BUS', q.stop[0], q.stop[1] + fs * .22); }
    // and the names of the districts, big and faint
    for (const t of Object.values(TW)) { const b = t.core || t.b, nm = RH.guide.known(t.id) ? t.t : '?'; let Z = t.tz ?? b[1] + 14; x.font = `${fs * 1.7}px Cut`; const tw = x.measureText(nm).width, X = Math.max(X0 + tw / 2 + fs * .4, Math.min(X1 - tw / 2 - fs * .4, (b[0] + b[2]) / 2)); Z = Math.max(Z0 + fs * 1.3, Z); { const z = Z, hit = () => L.some(l => Math.abs(l[0] - X) < (l[2] + tw) / 2 && Math.abs(l[1] - Z) < fs * 1.5); for (const i of [0, -.8, .8, -1.6, 1.6, -2.4, 2.4]) { Z = Math.max(Z0 + fs * 1.3, z + i * fs); if (!hit()) break; } } L.push([X, Z, tw]); x.fillStyle = Object.keys(s.f.towns || {}).includes(t.id) ? 'rgba(23,19,15,.78)' : 'rgba(23,19,15,.56)'; x.lineWidth = fs * .3; x.strokeStyle = 'rgba(246,238,218,.6)'; x.strokeText(nm, X, Z); x.fillText(nm, X, Z); }
    const mark = (a, b, t, f) => { x.font = `${fs * 1.3}px Cut`; x.lineWidth = fs * .34; x.strokeStyle = I; x.strokeText(t, a, b + fs * .45); x.fillStyle = f; x.fillText(t, a, b + fs * .45); }; for (const q of RH.dread.GH) if ((s.gh || {})[q.id] === 1) q.at && mark(q.at[0], q.at[2], '?', '#9fd8ff'); else if ((s.gh || {})[q.id] === 2) mark(q.x, q.z, '!', '#9fd8ff');
    RH.guide.draw(x, fs); const gl = !s.mk && !RH.guide.st && W.def.goal(s); if (gl) { x.strokeStyle = '#e0241b'; x.lineWidth = fs * .26; x.beginPath(); x.arc(gl.x, gl.z, fs * .85, 0, 7); x.stroke(); } if (RH.rabbit) RH.rabbit.pin(x, fs);
    x.save(); x.translate(m.x, m.z); x.rotate(-m.face); x.scale(fs * .11, fs * .11); x.beginPath(); x.moveTo(0, 8); x.lineTo(-5.5, -6); x.lineTo(0, -3); x.lineTo(5.5, -6); x.closePath(); x.strokeStyle = I; x.lineWidth = 3.6; x.stroke(); x.fillStyle = '#f2c230'; x.fill(); x.restore(); if (!e.mid) { e.mid = 1; midMap(v, c, (m.x - X0) / (X1 - X0), (m.z - Z0) / (Z1 - Z0)); }
  }; tapTo(c, X0, X1, Z0, Z1); e.redraw = draw; if (!RH.admin.on) c.onclick = (q) => { const r = c.getBoundingClientRect(), k = (X1 - X0) / r.width; RH.audio.fx('tap'); RH.guide.tap(X0 + (q.clientX - r.left) * k, Z0 + (q.clientY - r.top) * k, 34 * k); draw(); if (e.paint) e.paint(); }; requestAnimationFrame(draw);
};
ui.menu = () => {
  if (ui.open || RH.busy()) return; const e = sheet('menu', '2:07 du matin'), sc = el('div', 'scroll'); e.append(sc); RH.save();
  const draw = () => {
    sc.innerHTML = how() + '<div class="in"></div>'; const b = (t, f) => { const w = el('button', 'opt', t); w.onclick = () => f(w); sc.lastChild.append(w); };
    b('Son : ' + (S().opt.sound ? 'oui' : 'non'), () => { S().opt.sound = !S().opt.sound; RH.audio.wake(); RH.audio.mute(); draw(); });
    b(RH.french ? 'English' : 'Français', () => RH.speak(RH.french ? 'en' : 'fr'));
    if (RH.in.canFull()) b('Plein écran : ' + (RH.in.isFull() ? 'oui' : 'non'), () => { RH.in.full(!RH.in.isFull()); draw(); });
    b('Secousses : ' + (S().opt.shake ? 'oui' : 'non'), () => { S().opt.shake = !S().opt.shake; draw(); });
    { const nm = ['Vue : lente', 'Vue : normale', 'Vue : rapide', 'Vue : très rapide'], v = [.65, 1, 1.4, 1.9], i = Math.max(0, v.indexOf(S().opt.look || 1)); b(nm[i], () => { S().opt.look = v[(i + 1) % 4]; draw(); }); }
    b(S().opt.slow ? 'Image : ménage la batterie' : 'Image : aussi fluide que possible', () => { S().opt.slow = !S().opt.slow; draw(); });
    if (RH.in.touch && navigator.vibrate) b('Vibrations : ' + (S().opt.buzz !== false ? 'oui' : 'non'), () => { S().opt.buzz = S().opt.buzz === false; draw(); });
    if (RH.rabbit && RH.S.f.phone) b(RH.rabbit.says(), () => { RH.rabbit.flip(); draw(); });
    if (RH.W.id !== 'home') b('Rentrer chez toi', () => { ui.close(); RH.go('home', 'bed'); });
    b('Retour au titre', () => { ui.close(); RH.toTitle(); });
    let sure = false; b('Tout oublier', (w) => { if (!sure) { sure = true; w.textContent = 'Ça décroche tout ton tableau. Appuie encore pour le faire.'; return; } ui.close(); RH.wipe(); RH.S.f.start = 1; RH.go('home', 'bed', { mute: true, slow: true }); });
  };
  draw(); return e.done;
};
ui.title = (cont) => {
  const e = el('div', '', `<h1>RABBIT<br>HOLE<svg><path pathLength="1"/></svg></h1><nav></nav><p class="fic">Œuvre de fiction. New Avalon est inventée, et tous ses habitants aussi. En même temps, c’est ce qu’ils diraient.</p>`); e.id = 'title'; root.append(e); ui.open = 'title';
  const sew = () => { const h = e.querySelector('h1'); if (h) h.querySelector('path').setAttribute('d', 'M' + [2, 22, 17, 6, 31, 38, 46, 8, 62, 40, 78, 6, 97, 24, 60, 58, 4, 72, 22, 94, 38, 60, 55, 92, 70, 62].map((v, i) => (v / 100 * (i % 2 ? h.offsetHeight : h.offsetWidth)).toFixed(1)).join(' ')); }; sew(); addEventListener('resize', sew);
  const b = (t, f) => { const w = el('button', '', t); w.onclick = () => { RH.audio.wake(); RH.audio.fx('tap'); f(); }; e.querySelector('nav').append(w); };
  const start = async (go) => { if (e.gone) return; e.gone = true; RH.fill(); RH.awake(); e.style.transition = 'opacity .5s'; e.style.opacity = 0; await RH.lids(0, 800); e.remove(); ui.open = null; RH.locked = false; RH.shot = null; RH.cut(); go(); };
  const back = () => { const a = S().area; return S().nodes[a] || ['home', 'city', 'remainder', 'awake', 'manor', 'dchall', 'dchall07', 'dcday'].includes(a) ? a : S().nodes[S().cur] && S().nodes[S().cur].seen ? S().cur : 'home'; };
  if (cont) b('Reprendre', () => start(() => { const a = back(); const n = S().nodes[a]; return RH.go(a, a === S().area && (!n || /^z5/.test(RH.theory(n).set)) ? S().spawn || 'in' : 'in'); }));
  b(cont ? 'Tout oublier' : 'Il est 2:07. Debout', () => start(() => { RH.wipe(); RH.S.f.start = 1; RH.go('home', 'bed', { mute: true, slow: true }); }));
  if (!RH.in.touch && RH.in.canFull()) b('Plein écran', () => RH.in.full(!RH.in.isFull()));
  b('Mode admin', () => start(() => RH.admin.enter()));
  { const w = el('button', 'key', RH.french ? 'English' : 'Français'); w.id = 'lang'; w.onclick = () => RH.speak(RH.french ? 'en' : 'fr'); e.append(w); }
  b('Comment jouer', () => { const s = el('div', 'sheet', `<header><h1>Comment jouer</h1><button class="key x">RETOUR</button></header><div class="scroll">${how()}</div>`); root.append(s); s.querySelector('.x').onclick = () => s.remove(); });
};
})();
