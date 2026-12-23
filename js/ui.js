// Everything on the glass: talk, photographs, the board that never stops growing, and the title.
(() => {
const { $, el } = RH, I = RH.in, ui = RH.ui = { open: null };
let root, tT = 0, stepper = null, advance = null;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'), S = () => RH.S, wait = (ms) => new Promise(r => setTimeout(r, ms));

ui.init = () => {
  root = $('#ui');
  root.innerHTML = `<div id="hud" class="off"><div class="clock"><span>2:07</span><svg id="lid" width="66" height="40" viewBox="-33 -20 66 40"><clipPath id="lidc"><path/></clipPath><path id="lidw"/><g clip-path="url(#lidc)"><circle r="12"/><ellipse rx="4" ry="8"/></g></svg></div><div class="bel">Believed by: 0</div><div class="goal"></div><div class="spool"></div></div>
  <div id="corner" class="off"><button class="key" id="bPhone"><i></i>BURROW</button><button class="key" id="bBoard"><i></i>BOARD</button><button class="key" id="bMenu" aria-label="Menu">=</button></div>
  <div id="pads" class="off"><button id="reel" class="off">REEL</button><button id="eye">LOOK</button><button id="hop">HOP</button></div>
  <button id="use" class="off"></button><div id="help" class="off"></div><div id="toast" class="off"></div>`;
  $('#bBoard').onclick = () => ui.board(); $('#bMenu').onclick = () => ui.menu(); $('#bPhone').onclick = () => ui.phone();
  const press = (id, fn) => { $(id).onpointerdown = (e) => { e.preventDefault(); RH.audio.wake(); fn(e); }; };
  press('#use', () => { I.use = 1; }); press('#hop', () => { I.hop = 1; }); press('#reel', () => { I.reel = 1; });
  const ey = $('#eye'); press('#eye', (e) => { I.eyeBtn = true; ey.classList.add('on'); try { ey.setPointerCapture(e.pointerId); } catch (_) { } });
  ey.onpointerup = ey.onpointercancel = () => { I.eyeBtn = false; ey.classList.remove('on'); };
  root.addEventListener('pointerdown', () => RH.audio.wake()); root.addEventListener('contextmenu', e => e.preventDefault());
};
const cls = (e, c, on) => { if (e && e.classList.contains(c) !== on) e.classList.toggle(c, on); };
const text = (e, s) => { if (e.textContent !== s) e.textContent = s; };

ui.tick = (dt) => {
  const play = !RH.busy(), W = RH.W, s = S(), fly = !!W.def.fly;
  cls($('#hud'), 'off', !play); cls($('#corner'), 'off', !play || !s.f.phone || fly); cls($('#pads'), 'off', !play || !I.touch); cls($('#help'), 'off', !play || I.touch || fly || s.t > 260);
  const n = RH.near, u = $('#use'); cls(u, 'off', !play || !n || fly);
  if (n) text(u, I.touch ? n.label : 'E  ' + n.label);
  if (tT > 0 && (tT -= dt) <= 0) cls($('#toast'), 'off', true);
  cls($('#reel'), 'off', !W.ties.length && !RH.carry); cls($('#eye'), 'off', fly || W.id === 'home'); cls($('#hud .bel'), 'off', !RH.truths());
  if (!play) return;
  text($('#hud .bel'), `${RH.truths()} true. Believed by: 0`);
  text($('#hud .goal'), W.def.task ? W.def.task(s, W) : '');
  text($('#hud .spool'), W.ties.length ? `String: ${(W.spool() - W.used()).toFixed(0)} m left` : '');
  const h = `${s.f.tied ? '' : '<b>Drag</b> from one mark to another: string<br>'}<b>Click</b> a ring: swing to it<br><b>Space</b> somersault  <b>E</b> use  <b>Shift</b> look${W.ties.length ? '  <b>R</b> reel in' : ''}${s.f.phone ? '<br><b>F</b> burrow  <b>B</b> board' : ''}`, he = $('#help');
  if (he.dataset.h !== h) { he.dataset.h = h; he.innerHTML = h; }
  // the eye opens as obsession rises
  const o = Math.round(3.6 + s.ob / 100 * 11.4);
  if (ui.lid !== o) { ui.lid = o; const k = o * 2.3 - 5, p = `M-30 0Q-6 ${-k} 4 ${-k * .52}Q16 ${-k * .5} 30 1Q8 ${k * .9} -30 0Z`; $('#lidw').setAttribute('d', p); $('#lidc path').setAttribute('d', p); }
};
ui.hush = () => { tT = 0; cls($('#toast'), 'off', true); };
ui.hush = () => { tT = 0; cls($('#toast'), 'off', true); };
ui.toast = (s, t = 2.8) => { const e = $('#toast'); e.textContent = s; cls(e, 'off', false); tT = t + s.length * .03; };
ui.place = (n, s) => { const o = $('#place'); if (o) o.remove(); const e = el('div', '', `<h2>${esc(n)}</h2><p>${esc(s || '')}</p>`); e.id = 'place'; root.append(e); setTimeout(() => { e.style.transition = 'opacity .8s'; e.style.opacity = 0; setTimeout(() => e.remove(), 900); }, 3200); };
ui.card = async (h, p, ms = 2600) => { const e = el('div', '', `<div><h2>${h}</h2><p>${p}</p></div>`); e.id = 'card'; root.append(e); await Promise.race([wait(ms + p.length * 26), new Promise(r => { setTimeout(() => { e.onpointerdown = r; advance = r; }, 900); })]); advance = null; e.remove(); };
// it's true. It's always true.
ui.truth = async (h, p) => { const e = el('div', '', `<div><span class="stamp">TRUE</span><h2>${esc(h)}</h2><p>${esc(p)}</p></div>`); e.id = 'truth'; root.append(e); await wait(700); await new Promise(r => { advance = r; e.onpointerdown = r; }); advance = null; RH.audio.fx('tap'); e.remove(); };

// ---- talk. say('DANA', 'words') resolves when the player taps on
RH.tapUI = () => { if (advance) advance(); };
RH.keyUI = (e) => {
  const k = e.code;
  if (k === 'Escape') { if (ui.open) { if (ui.close) ui.close(); } else if (!RH.busy()) ui.menu(); return true; }
  if (['Space', 'Enter', 'KeyE'].includes(k) && advance) { advance(); return true; }
  if (/^Digit[1-4]$/.test(k)) { const b = document.querySelectorAll('.opt')[+k.slice(5) - 1]; if (b) { b.click(); return true; } }
  if (((k === 'KeyB' || k === 'Tab') && ui.open === 'board') || (k === 'KeyF' && ui.open === 'burrow')) { ui.close(); return true; }
  return RH.busy();
};
ui.say = (who, words) => {
  let e = $('#say');
  if (who === null) { if (e) e.remove(); advance = null; clearInterval(stepper); return Promise.resolve(); }
  cls($('#toast'), 'off', true); if (!e) { e = el('div'); e.id = 'say'; root.append(e); }
  return new Promise(res => {
    let i = 0, done = false; const t0 = performance.now(), full = [...words];
    e.innerHTML = `${who ? `<div class="who${who === 'YOU' ? ' you' : ''}">${esc(who)}</div>` : ''}<div class="txt"></div>`; const x = e.querySelector('.txt');
    const show = () => { x.innerHTML = esc(full.slice(0, i).join('')) + (i < full.length ? `<span>${esc(full.slice(i).join(''))}</span>` : '<div class="more">↓</div>'); };
    show(); clearInterval(stepper);
    stepper = setInterval(() => { i = Math.min(full.length, i + 1); if (who && i % 3 === 0 && /[a-z]/i.test(full[i - 1] || '')) RH.audio.voice(who); show(); if (i >= full.length) { clearInterval(stepper); done = true; } }, 19);
    const go = () => { if (performance.now() - t0 < 120) return; if (!done) { i = full.length; clearInterval(stepper); show(); done = true; } else { advance = null; RH.audio.fx('tap'); res(); } };
    advance = go; e.onpointerdown = (ev) => { ev.stopPropagation(); go(); };
  });
};
RH.say = async (...l) => { for (const s of l) await ui.say(s[0], s[1]); };
ui.photo = async (url, c) => { const e = el('div', '', `<div class="pol"><img src="${url}" alt=""><b>${esc(c.t)}</b></div><p>${esc(c.d)}</p>`); e.id = 'photo'; root.append(e); await wait(350); await new Promise(r => { advance = r; e.onpointerdown = r; }); advance = null; RH.audio.fx('tap'); e.remove(); };

const sheet = (id, title, extra = '') => {
  const e = el('div', 'sheet', `<header>${title ? `<h1>${title}</h1>` : ''}${extra}<button class="key x">CLOSE</button></header>`); e.id = id; root.append(e); ui.open = id;
  e.done = new Promise(r => { ui.close = () => { e.remove(); ui.open = null; ui.close = null; advance = null; RH.audio.fx('tap'); ui.refresh(); r(); }; });
  e.querySelector('.x').onclick = () => ui.close(); return e;
};

// ---- the board. One cluster for every thread, three photographs in each, and string going down for ever
const PAIRS = ['01', '02', '12'], open = (n) => n.d && RH.shots(n).length > 1 && PAIRS.some(p => !n.l[p] && S().clues[n.id + ':' + p[0]] && S().clues[n.id + ':' + p[1]]);
ui.refresh = () => { const l = Object.values(S().nodes); cls($('#bBoard'), 'new', l.some(n => open(n) && !RH.proved(n))); cls($('#bPhone'), 'new', l.some(n => n.news || !S().read[n.id])); };
const WRONG = ['String goes between two photographs of the same thing.', 'Those two aren’t connected. Yet.', 'You’ll get there. Everything gets there.'];
ui.board = (at) => {
  if (ui.open || RH.locked || !S().f.phone) return;
  const nodes = Object.values(S().nodes), P = innerHeight > innerWidth, cw = P ? Math.min(innerWidth * .40, innerHeight * .21) : Math.min(innerHeight * .29, innerWidth * .19, 230), GX = cw * (P ? 2.5 : 3.6), GY = P ? cw * 3.55 : cw * 2.05;
  const kids = (n) => nodes.filter(q => q.up === n.id), pos = {}; let leaf = 0; const lay = (n, y) => { const k = kids(n); if (!k.length) { pos[n.id] = [leaf++ * GX, y * GY]; return; } k.forEach(q => lay(q, y + 1)); pos[n.id] = [(pos[k[0].id][0] + pos[k[k.length - 1].id][0]) / 2, y * GY]; }; nodes.filter(n => !n.up).forEach(n => lay(n, 0));
  // where each photograph hangs in its cluster
  const spot = P ? [[-.55, .32], [.55, .24], [0, 1.52]] : [[-1.12, .30], [0, .42], [1.12, .28]], ph = (n, i) => { const [x, y] = pos[n.id], r = RH.rnd(+n.id.slice(1) * 3 + i * 7); return [x + spot[i][0] * cw + (r - .5) * 10, y + spot[i][1] * cw + cw * .1]; };
  const e = sheet('board', '', `<h1>The board</h1><button class="key all">ALL OF IT</button>`), v = el('div', 'view', '<div class="web"><svg><g class="k"></g><path class="d"/></svg></div>'), foot = el('div', 'foot', '<p></p>'); e.append(v, foot); const web = v.firstChild, svg = web.querySelector('.k'), tip = foot.firstChild;
  const curve = (a, b, s) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2 + s).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  const focus = S().nodes[at] || S().nodes[RH.W.nodeId] || nodes.filter(open).pop() || nodes[nodes.length - 1]; let k = 1, tx = 0, ty = 0, busy = false; const place = (sm) => { web.style.transition = sm ? 'transform .45s cubic-bezier(.3,1.1,.4,1)' : 'none'; web.style.transform = `translate(${tx}px,${ty}px) scale(${k})`; web.style.setProperty('--w', Math.min(3.4, 1 / k)); };
  const centre = (n, sm) => { const [x, y] = pos[n.id]; k = 1; tx = v.clientWidth / 2 - x; ty = v.clientHeight / 2 - y - cw * (P ? 1.42 : .78); place(sm); };
  const hint = (n) => { const q = RH.shots(n).length; tip.innerHTML = open(n) ? RH.proved(n) ? 'Another two of these are connected.' : '<b>Drag string</b> from one photograph to another.' : q < 2 ? `Photograph ${q ? 'one more thing' : 'the evidence'} and it can go up here.` : RH.proved(n) > 2 ? 'All of it’s true. It goes further down.' : 'It’s true. It goes further down.'; };
  const draw = () => {
    web.querySelectorAll('.pol, .nm').forEach(q => q.remove()); let s = '';
    for (const n of nodes) { if (!pos[n.id]) continue; const th = RH.theory(n), [x, y] = pos[n.id], t = el('button', `nm${n.id === RH.W.nodeId ? ' here' : ''}${S().read[n.id] ? '' : ' new'}`, `${esc(th.s)}`); t.style.left = x + 'px'; t.style.top = y + 'px'; t.style.width = cw * (P ? 2.2 : 3.1) + 'px'; t.dataset.n = n.id; web.append(t);
      for (let i = 0; i < 3; i++) { const id = n.id + ':' + i, u = S().clues[id], [px, py] = ph(n, i), p = el('div', 'pol' + (u ? '' : ' blank'), u ? `<img src="${u}" alt=""><span>${esc(RH.clue(id).t)}</span>` : '?'); p.style.width = cw + 'px'; p.style.left = px + 'px'; p.style.top = py + 'px'; p.style.setProperty('--r', ((RH.rnd(+n.id.slice(1) * 5 + i) - .5) * 7).toFixed(1) + 'deg'); if (u) { p.dataset.id = id; } web.append(p); }
      for (const pr of n.o || []) { const a = ph(n, +pr[0]), b = ph(n, +pr[1]), c = S().nodes[n.l[pr]], q = pos[c.id], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 9]; s += `<path d="${curve(a, b, 18)}"/>`; if (q) s += `<path class="on" d="M${m[0]} ${m[1]}C${m[0]} ${m[1] + cw * .9} ${q[0]} ${q[1] - cw * .8} ${q[0]} ${q[1]}"/>`; } }
    svg.innerHTML = s;
  };
  draw(); centre(focus); hint(focus); requestAnimationFrame(() => centre(focus));
  const all = e.querySelector('.all'); all.onclick = () => { RH.audio.fx('tap'); if (k < 1) { centre(focus, 1); all.textContent = 'ALL OF IT'; return; } const xs = Object.values(pos), a = Math.min(...xs.map(q => q[0])) - cw * 1.8, b = Math.max(...xs.map(q => q[0])) + cw * 1.8, c = -cw * .3, d = Math.max(...xs.map(q => q[1])) + GY; k = Math.min(1, v.clientWidth / (b - a), v.clientHeight / (d - c)); const lo = P ? .13 : .16, f = pos[focus.id], q = k < lo; if (q) k = lo; tx = v.clientWidth / 2 - (q ? f[0] : (a + b) / 2) * k; ty = q ? Math.max(v.clientHeight * .7 - f[1] * k, v.clientHeight - d * k) : v.clientHeight / 2 - (c + d) / 2 * k; place(1); all.textContent = 'CLOSER'; };
  const hit = (x, y, q) => { const p = document.elementFromPoint(x, y); return p && p.closest(q); }, loc = (x, y) => { const b = v.getBoundingClientRect(); return [(x - b.left - tx) / k, (y - b.top - ty) / k]; }; let d = null; const line = web.querySelector('.d');
  const at0 = (id) => { const [n, i] = id.split(':'); return ph(S().nodes[n], +i); };
  v.onpointerdown = (ev) => { if (busy || d) return; ev.preventDefault(); const p = hit(ev.clientX, ev.clientY, '.pol[data-id]'); d = { p, t: hit(ev.clientX, ev.clientY, '.nm'), x: ev.clientX, y: ev.clientY, tx, ty, mv: 0, id: ev.pointerId }; try { v.setPointerCapture(ev.pointerId); } catch (_) { } if (p) p.classList.add('lit'); };
  v.onpointermove = (ev) => { if (!d || ev.pointerId !== d.id) return; const dx = ev.clientX - d.x, dy = ev.clientY - d.y; d.mv = Math.max(d.mv, Math.hypot(dx, dy)); if (d.mv < 9) return; if (!d.p) { tx = d.tx + dx; ty = d.ty + dy; place(); return; } line.setAttribute('d', curve(at0(d.p.dataset.id), loc(ev.clientX, ev.clientY), 30)); const o = hit(ev.clientX, ev.clientY, '.pol[data-id]'); web.querySelectorAll('.lit').forEach(w => { if (w !== d.p && w !== o) w.classList.remove('lit'); }); if (o) o.classList.add('lit'); };
  v.onpointerup = v.onpointercancel = async (ev) => {
    if (!d || ev.pointerId !== d.id) return; const q = d; d = null; web.querySelectorAll('.lit').forEach(w => w.classList.remove('lit')); line.setAttribute('d', ''); if (ev.type === 'pointercancel') return;
    if (q.mv < 9) { RH.audio.fx('tap'); if (q.p) tip.textContent = RH.clue(q.p.dataset.id).d; else if (q.t) { const n = q.t.dataset.n; ui.close(); ui.burrow(n); } return; } if (!q.p) return; const b = hit(ev.clientX, ev.clientY, '.pol[data-id]'); if (!b || b === q.p) return;
    const [n0, i] = q.p.dataset.id.split(':'), [n1, j] = b.dataset.id.split(':'), n = S().nodes[n0], pr = [i, j].sort().join(''); RH.audio.pluck(6); if (n0 !== n1) { RH.audio.fx('snap'); tip.textContent = WRONG[Math.floor(Math.random() * WRONG.length)]; return; } if (n.l[pr]) { tip.textContent = RH.theory(n).l[pr][0]; return; }
    busy = true; svg.innerHTML += `<path class="hot" d="${curve(ph(n, +pr[0]), ph(n, +pr[1]), 18)}"/>`; await wait(620); if (ui.open !== 'board') return; const kid = RH.prove(n, pr); n.news = pr; S().ob = Math.min(80, S().ob + 6); RH.save(); ui.close(); await RH.reveal(RH.W, n, pr); void kid; RH.save(); await wait(250); if (!RH.busy()) ui.burrow(n.id);
  };
  v.onwheel = (ev) => { ty -= ev.deltaY; tx -= ev.deltaX; place(); };
  return e.done;
};

// ---- title, menu, how to play
const how = () => {
  const t = I.touch, tap = t ? 'Tap' : 'Click';
  return `<div class="how"><div><b>Dig</b>Read a thread. Go and look. Photograph three things, and tie any two of them together on the BOARD. It’ll be true. There’ll be another thread.</div>
  <div><b>Walk</b>${t ? 'Drag on the left side. Drag on the right side to turn the view.' : 'WASD or arrows. Drag empty space to turn the view.'} ${t ? 'HOP' : 'Space'} is a somersault.</div>
  <div><b>Swing</b>${tap} a ring. You can ${tap.toLowerCase()} the next one while you’re in the air.</div>
  <div><b>Tie</b>Drag from one mark to another. Or ${tap.toLowerCase()} a box, walk, and ${tap.toLowerCase()} the next thing. Live boxes power dead ones, through as many rings as you like.</div>
  <div><b>Them</b>Tie one to a ring to hold it. Tie two together to be rid of both. Live string finishes them.</div>
  <div><b>Look</b>${t ? 'Hold LOOK' : 'Hold Shift'} to see what’s really there. It goes straight through masks, and they stop while you’re looking at them. It opens the eye.</div>
  <div><b>The eye</b>It opens as you get obsessed. All the way open, and you wake up a little way back. Lamps, tea and Dana close it.</div></div>`;
};
ui.menu = () => {
  if (ui.open || RH.busy()) return; const e = sheet('menu', '2:07 AM'), sc = el('div', 'scroll'); e.append(sc); RH.save();
  const draw = () => {
    sc.innerHTML = how() + '<div class="in"></div>'; const b = (t, f) => { const w = el('button', 'opt', t); w.onclick = () => f(w); sc.lastChild.append(w); };
    b('Sound: ' + (S().opt.sound ? 'on' : 'off'), () => { S().opt.sound = !S().opt.sound; RH.audio.wake(); RH.audio.mute(); draw(); });
    b('Camera shake: ' + (S().opt.shake ? 'on' : 'off'), () => { S().opt.shake = !S().opt.shake; draw(); });
    if (RH.W.id !== 'home') b('Go home', () => { ui.close(); RH.go('home', 'bed'); });
    b('Back to the title', () => { ui.close(); RH.toTitle(); });
    let sure = false; b('Forget everything', (w) => { if (!sure) { sure = true; w.textContent = 'This takes down your whole board. Press again to do it.'; return; } ui.close(); RH.wipe(); RH.S.f.start = 1; RH.go('home', 'bed', { mute: true, slow: true }); });
  };
  draw(); return e.done;
};
ui.title = (cont) => {
  const e = el('div', '', `<h1>RABBIT<br>HOLE<svg><path pathLength="1"/></svg></h1><nav></nav><p class="fic">A work of fiction. New Avalon’s made up, and so is everybody in it. That’s what they’d say, though.</p>`); e.id = 'title'; root.append(e); ui.open = 'title';
  const sew = () => { const h = e.querySelector('h1'); if (h) h.querySelector('path').setAttribute('d', 'M' + [2, 22, 17, 6, 31, 38, 46, 8, 62, 40, 78, 6, 97, 24, 60, 58, 4, 72, 22, 94, 38, 60, 55, 92, 70, 62].map((v, i) => (v / 100 * (i % 2 ? h.offsetHeight : h.offsetWidth)).toFixed(1)).join(' ')); }; sew(); addEventListener('resize', sew);
  const b = (t, f) => { const w = el('button', '', t); w.onclick = () => { RH.audio.wake(); RH.audio.fx('tap'); f(); }; e.querySelector('nav').append(w); };
  const start = async (go) => { if (e.gone) return; e.gone = true; e.style.transition = 'opacity .5s'; e.style.opacity = 0; await RH.lids(0, 800); e.remove(); ui.open = null; RH.locked = false; RH.shot = null; RH.cut(); go(); };
  const back = () => { const a = S().area; return S().nodes[a] || a === 'home' ? a : S().nodes[S().cur] && S().nodes[S().cur].seen ? S().cur : 'home'; };
  if (cont) b('Keep digging', () => start(() => RH.go(back(), 'in')));
  b(cont ? 'Forget everything' : 'It’s 2:07. Get up', () => start(() => { RH.wipe(); RH.S.f.start = 1; RH.go('home', 'bed', { mute: true, slow: true }); }));
  b('How to play', () => { const s = el('div', 'sheet', `<header><h1>How to play</h1><button class="key x">BACK</button></header><div class="scroll">${how()}</div>`); root.append(s); s.querySelector('.x').onclick = () => s.remove(); });
};
})();
