// Everything on the glass: talk, photographs, the board, the Burrow, the title and the ending.
(() => {
const { $, el } = RH, st = RH.story, I = RH.in, ui = RH.ui = { open: null };
let root, tT = 0, stepper = null, advance = null;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'), S = () => RH.S, wait = (ms) => new Promise(r => setTimeout(r, ms));
ui.stage = () => { const e = S().end; return e[4] ? 4 : e[3] ? 3 : e[2] ? 2 : e[1] ? 1 : 0; };
ui.truths = () => [1, 2, 3, 4].filter(i => S().end[i] === 'truth').length;

ui.init = () => {
  root = $('#ui');
  root.innerHTML = `<div id="hud" class="off"><div class="clock"><svg id="lid" width="60" height="34" viewBox="0 0 30 17" shape-rendering="crispEdges"><path id="lidw" fill="#efe6d2"/><g id="iris"></g></svg><span>2:07</span></div><div class="goal"></div><div class="spool"></div></div>
  <div id="corner" class="off"><button class="key" id="bBoard"><i></i>BOARD</button><button class="key" id="bMenu" aria-label="Menu">=</button></div>
  <div id="pads" class="off"><button id="reel" class="off">REEL</button><button id="eye">LOOK</button><button id="hop">HOP</button></div>
  <button id="use" class="off"></button><div id="help" class="off"></div><div id="toast" class="off"></div>`;
  $('#bBoard').onclick = () => ui.board(); $('#bMenu').onclick = () => ui.menu();
  const press = (id, fn) => { $(id).onpointerdown = (e) => { e.preventDefault(); RH.audio.wake(); fn(e); }; };
  press('#use', () => { I.use = 1; }); press('#hop', () => { I.hop = 1; }); press('#reel', () => { I.reel = 1; });
  const ey = $('#eye'); press('#eye', (e) => { I.eyeBtn = true; ey.classList.add('on'); try { ey.setPointerCapture(e.pointerId); } catch (_) { } });
  ey.onpointerup = ey.onpointercancel = () => { I.eyeBtn = false; ey.classList.remove('on'); };
  root.addEventListener('pointerdown', () => RH.audio.wake()); root.addEventListener('contextmenu', e => e.preventDefault());
};
const cls = (e, c, on) => { if (e && e.classList.contains(c) !== on) e.classList.toggle(c, on); };
const text = (e, s) => { if (e.textContent !== s) e.textContent = s; };

ui.tick = (dt) => {
  const play = !RH.busy(), W = RH.W, s = S();
  cls($('#hud'), 'off', !play); cls($('#corner'), 'off', !play || !s.f.phone); cls($('#pads'), 'off', !play || !I.touch); cls($('#help'), 'off', !play || I.touch || s.t > 900);
  const n = RH.near, u = $('#use'); cls(u, 'off', !play || !n);
  if (n) text(u, I.touch ? n.label : 'E  ' + n.label);
  if (tT > 0 && (tT -= dt) <= 0) cls($('#toast'), 'off', true);
  cls($('#reel'), 'off', !W.ties.length && !RH.carry); cls($('#eye'), 'off', !s.f.eye);
  if (!play) return;
  text($('#hud .goal'), W.def.task ? W.def.task(s, W) : '');
  text($('#hud .spool'), W.ties.length ? `String: ${(W.spool() - W.used()).toFixed(0)} m left` : '');
  const h = `${s.f.tied ? '' : '<b>Drag</b> from one mark to another: string<br>'}<b>Click</b> a ring: swing to it<br><b>Space</b> hop  <b>E</b> use${s.f.eye ? '  <b>Shift</b> look' : ''}${W.ties.length ? '  <b>R</b> reel in' : ''}${s.f.phone ? '  <b>B</b> board' : ''}`, he = $('#help');
  if (he.dataset.h !== h) { he.dataset.h = h; he.innerHTML = h; }
  // the eye opens as obsession rises
  const o = Math.round(3.6 + s.ob / 100 * 11);
  if (ui.lid !== o) {
    ui.lid = o; let p = '';
    for (let x = 0; x < 15; x++) { const k = Math.round(o / 2 * Math.sqrt(Math.max(0, 1 - ((x - 7) / 8) ** 2))); p += `M${x * 2} ${8.5 - k}h2v${Math.max(1, k * 2)}h-2z`; }
    $('#lidw').setAttribute('d', p); const a = Math.max(1, Math.min(9, o - 1)), b = Math.min(5, a);
    $('#iris').innerHTML = `<rect x="11" y="${8.5 - a / 2}" width="8" height="${a}" fill="#e8352b"/><rect x="13" y="${8.5 - b / 2}" width="4" height="${b}" fill="#0a0d16"/>`;
  }
};
ui.hush = () => { tT = 0; cls($('#toast'), 'off', true); };
ui.toast = (s, t = 2.8) => { const e = $('#toast'); e.textContent = s; cls(e, 'off', false); tT = t + s.length * .03; };
ui.place = (n, s) => { const o = $('#place'); if (o) o.remove(); const e = el('div', '', `<h2>${n}</h2><p>${s || ''}</p>`); e.id = 'place'; root.append(e); setTimeout(() => { e.style.transition = 'opacity .8s'; e.style.opacity = 0; setTimeout(() => e.remove(), 900); }, 2900); };
ui.card = async (h, p, ms = 2600) => { const e = el('div', '', `<div><h2>${h}</h2><p>${p}</p></div>`); e.id = 'card'; root.append(e); await Promise.race([wait(ms + p.length * 22), new Promise(r => { setTimeout(() => { e.onpointerdown = r; advance = r; }, 900); })]); advance = null; e.remove(); };

// ---- talk. say('DANA', 'words') resolves when the player taps on
RH.tapUI = () => { if (advance) advance(); };
RH.keyUI = (e) => {
  const k = e.code;
  if (k === 'Escape') { if (ui.open) { if (ui.close) ui.close(); } else if (!RH.busy()) ui.menu(); return true; }
  if (['Space', 'Enter', 'KeyE'].includes(k) && advance) { advance(); return true; }
  if (/^Digit[1-4]$/.test(k)) { const b = document.querySelectorAll('.opt')[+k.slice(5) - 1]; if (b) { b.click(); return true; } }
  if ((k === 'KeyB' || k === 'Tab') && ui.open === 'board') { ui.close(); return true; }
  return RH.busy();
};
ui.say = (who, words) => {
  let e = $('#say');
  if (who === null) { if (e) e.remove(); advance = null; clearInterval(stepper); return Promise.resolve(); }
  cls($('#toast'), 'off', true); if (!e) { e = el('div'); e.id = 'say'; root.append(e); }
  return new Promise(res => {
    let i = 0, done = false; const t0 = performance.now(), full = [...words];
    e.innerHTML = `${who ? `<div class="who${who === 'YOU' ? ' you' : ''}">${who}</div>` : ''}<div class="txt"></div>`; const x = e.querySelector('.txt');
    const show = () => { x.innerHTML = esc(full.slice(0, i).join('')) + (i < full.length ? `<span>${esc(full.slice(i).join(''))}</span>` : '<div class="more">↓</div>'); };
    show(); clearInterval(stepper);
    stepper = setInterval(() => { i = Math.min(full.length, i + 1); if (who && i % 3 === 0 && /[a-z]/i.test(full[i - 1] || '')) RH.audio.voice(who); show(); if (i >= full.length) { clearInterval(stepper); done = true; } }, 21);
    const go = () => { if (performance.now() - t0 < 120) return; if (!done) { i = full.length; clearInterval(stepper); show(); done = true; } else { advance = null; RH.audio.fx('tap'); res(); } };
    advance = go; e.onpointerdown = (ev) => { ev.stopPropagation(); go(); };
  });
};
RH.say = async (...l) => { for (const s of l) await ui.say(s[0], s[1]); };
RH.ask = ui.ask = (opts) => {
  let e = $('#say'); if (!e) { e = el('div'); e.id = 'say'; root.append(e); }
  const m = e.querySelector('.more'); if (m) m.remove(); advance = null; e.onpointerdown = null; const o = el('div', 'opts'); e.append(o);
  return new Promise(r => opts.forEach((t, i) => { const [a, b] = Array.isArray(t) ? t : [t]; const q = el('button', 'opt', esc(a) + (b ? `<small>${esc(b)}</small>` : '')); q.onclick = () => { RH.audio.fx('tap'); o.remove(); r(i); }; o.append(q); }));
};
ui.photo = async (url, c) => { const e = el('div', '', `<div class="pol"><img src="${url}" alt=""><b>${c.t}</b></div><p>${esc(c.d)}</p>`); e.id = 'photo'; root.append(e); await wait(350); await new Promise(r => { advance = r; e.onpointerdown = r; }); advance = null; RH.audio.fx('tap'); e.remove(); };

const sheet = (id, title, extra = '') => {
  const e = el('div', 'sheet', `<header>${title ? `<h1>${title}</h1>` : ''}${extra}<button class="key x">CLOSE</button></header>`); e.id = id; root.append(e); ui.open = id;
  e.done = new Promise(r => { ui.close = () => { e.remove(); ui.open = null; ui.close = null; advance = null; RH.audio.fx('tap'); ui.refresh(); r(); }; });
  e.querySelector('.x').onclick = () => ui.close(); return e;
};

// ---- the board: photographs on a wall, and the same red string
ui.caseNow = () => Math.min(4, ui.stage() + 1);
const got = (c) => st.cases[c].all.filter(i => S().clues[i]).length;
ui.refresh = () => { const c = ui.caseNow(), b = $('#bBoard'); if (b) cls(b, 'new', !S().end[c] && got(c) >= 2 && S().f.seenAt !== c + '_' + got(c)); };
ui.board = () => {
  if (ui.open || RH.locked || !S().f.phone) return;
  const top = ui.caseNow(); let cur = S().end[top] || got(top) ? top : Math.max(1, top - 1), from = null, mv = 0, x0 = 0, y0 = 0;
  const e = sheet('board', '', '<div class="tabs"></div>'), tabs = e.querySelector('.tabs'), q = el('div', 'q'), pins = el('div', 'pins'), foot = el('div', 'foot'); e.append(q, pins, foot);
  const card = (id) => pins.querySelector(`[data-id="${id}"]`), box = () => pins.getBoundingClientRect();
  const mid = (p) => { const a = p.getBoundingClientRect(), b = box(); return [a.left + a.width / 2 - b.left, a.top - b.top + 2 + pins.scrollTop]; };
  const curve = (a, b, s) => `M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + s} ${b[0]} ${b[1]}`;
  const link = (a, b, col = '#e8352b') => { const A = card(a), B = card(b); if (A && B) pins.querySelector('.k').innerHTML += `<path d="${curve(mid(A), mid(B), 14)}" fill="none" stroke="${col}" stroke-width="5"/>`; };
  const draw = () => {
    const c = st.cases[cur], end = S().end[cur]; S().f.seenAt = cur + '_' + got(cur); tabs.innerHTML = '';
    for (let i = 1; i <= top; i++) { const b = el('button', `${i === cur ? 'on ' : ''}${S().end[i] || ''}`, `<span>${i}</span>`); b.onclick = () => { cur = i; draw(); RH.audio.fx('tap'); }; tabs.append(b); }
    q.textContent = c.q; pins.innerHTML = '<svg><g class="k"></g><path class="d" fill="none" stroke="#e8352b" stroke-width="5"/></svg>';
    c.all.forEach((id, i) => { const g = S().clues[id], p = el('div', 'pol' + (g ? '' : ' blank'), g ? `<img src="${g}" alt=""><span>${st.clues[id].t}</span>` : '?'); p.style.transform = `translate(${((RH.rnd(i * 5 + cur * 3) - .5) * 14).toFixed(0)}px, ${((RH.rnd(i * 3 + cur) - .5) * 20).toFixed(0)}px) rotate(${((RH.rnd(i * 7 + cur) - .5) * 7).toFixed(1)}deg)`; p.dataset.id = g ? id : ''; pins.append(p); });
    foot.innerHTML = end ? `<p><span class="stamp ${end}">${end === 'truth' ? 'TRUE' : 'THEORY'}</span>${esc(c[end === 'truth' ? 'T' : 'F'][0])}</p>` : `<p>${got(cur) < 2 ? 'Photograph more evidence, then tie two pictures together here.' : 'Drag string between the two photographs that answer the question.'}</p>`;
    if (end === 'theory') { const b = el('button', 'key', 'LOOK AGAIN'); b.style.marginTop = '10px'; b.onclick = () => { S().f['was' + cur] = 1; S().f.redo = cur; delete S().end[cur]; draw(); }; foot.append(b); }
    requestAnimationFrame(() => { if (end) link(...c[end], end === 'truth' ? '#6fe0cf' : '#ffb454'); });
  };
  const at = (x, y) => { const p = document.elementFromPoint(x, y), w = p && p.closest('.pol'); return w && w.dataset.id ? w : null; };
  pins.onpointerdown = (ev) => { const p = at(ev.clientX, ev.clientY); if (!p) return; ev.preventDefault(); from = p; mv = 0; x0 = ev.clientX; y0 = ev.clientY; try { pins.setPointerCapture(ev.pointerId); } catch (_) { } p.classList.add('lit'); };
  pins.onpointermove = (ev) => { if (!from) return; mv = Math.max(mv, Math.hypot(ev.clientX - x0, ev.clientY - y0)); if (mv < 10 || S().end[cur]) return; const b = box(); pins.querySelector('.d').setAttribute('d', curve(mid(from), [ev.clientX - b.left, ev.clientY - b.top + pins.scrollTop], 26)); const o = at(ev.clientX, ev.clientY); pins.querySelectorAll('.lit').forEach(w => { if (w !== from && w !== o) w.classList.remove('lit'); }); if (o) o.classList.add('lit'); };
  pins.onpointerup = pins.onpointercancel = async (ev) => {
    if (!from) return; const a = from, b = at(ev.clientX, ev.clientY), c = st.cases[cur]; from = null; pins.querySelectorAll('.lit').forEach(w => w.classList.remove('lit')); pins.querySelector('.d').setAttribute('d', '');
    if (mv < 10) { foot.innerHTML = `<p>${esc(st.clues[a.dataset.id].d)}</p>`; RH.audio.fx('tap'); return; } if (!b || a === b || S().end[cur]) return;
    const is = (p) => p.includes(a.dataset.id) && p.includes(b.dataset.id), k = is(c.truth) ? 'truth' : is(c.theory) ? 'theory' : null; RH.audio.pluck(6); link(a.dataset.id, b.dataset.id); await wait(k ? 650 : 480); if (ui.open !== 'board') return;
    if (!k) { RH.audio.fx('snap'); pins.querySelector('.k').innerHTML = ''; S().ob = Math.min(92, S().ob + 9); foot.innerHTML = `<p>${esc(st.wrong[Math.floor(Math.random() * st.wrong.length)])}</p>`; return; }
    verdict(k);
  };
  const verdict = (k) => {
    const c = st.cases[cur], t = c[k === 'truth' ? 'T' : 'F']; RH.audio.fx(k); S().end[cur] = k; if (k === 'truth') S().f.spool = Math.max(S().f.spool || 0, cur); RH.save();
    const v = el('div', '', `<div><span class="stamp ${k}">${k === 'truth' ? 'TRUE' : 'THEORY'}</span><h2>${esc(t[0])}</h2><p>${esc(t[1])}</p><ol>${c.next.map(s => `<li>${esc(s)}</li>`).join('')}</ol><button class="key ok">${k === 'truth' ? 'PIN IT' : 'BELIEVE IT'}</button>${k === 'theory' ? '<button class="key no">LOOK AGAIN</button>' : ''}</div>`); v.id = 'verdict'; e.append(v);
    v.querySelector('.ok').onclick = () => { const cc = cur; v.remove(); ui.close(); if (RH.W.def.onCase) RH.W.def.onCase(RH.W, cc, k); };
    const no = v.querySelector('.no'); if (no) no.onclick = () => { delete S().end[cur]; RH.save(); v.remove(); draw(); };
  };
  draw(); return e.done;
};

// ---- the Burrow
ui.burrow = () => {
  const e = sheet('burrow', 'the Burrow <span>anonymous since forever</span>'), sc = el('div', 'scroll'), x = e.querySelector('.x'), close = ui.close, s = ui.stage(); e.append(sc);
  const l = st.threads.filter(t => t.from <= s).reverse();
  const list = () => { x.textContent = 'LOG OFF'; ui.close = close; sc.innerHTML = ''; for (const t of l) { const b = el('button', 'thr' + (S().read[t.id] ? '' : ' unread'), `<b>${esc(t.t)}</b><small>${t.posts.length} ${t.posts.length === 1 ? 'post' : 'posts'}, last one at 2:07</small>`); b.onclick = () => open(t); sc.append(b); } sc.scrollTop = 0; };
  const open = (t) => {
    RH.audio.fx('tap'); S().read[t.id] = 1; RH.save(); x.textContent = 'BACK'; ui.close = () => { RH.audio.fx('tap'); list(); };
    sc.innerHTML = `<h2>${esc(t.t)}</h2>` + t.posts.map((p, i) => `<div class="post"><div class="by"><b class="${p[0] === 'white_rabbit' ? 'rab' : ''}">${p[0]}</b> #${207000 + i * 7 + t.id.length}</div>${p[1].split('\n').map(w => w[0] === '>' ? `<q>${esc(w)}</q>` : `<p>${esc(w) || '&nbsp;'}</p>`).join('')}</div>`).join(''); sc.scrollTop = 0;
  };
  list(); return e.done;
};

// ---- the last card of an ending
ui.finish = (name, line, seen) => new Promise(done => {
  const e = el('div', '', `<div><h1>${name}</h1><p>${esc(line)}</p><small>${seen}</small></div><nav></nav>`); e.id = 'fin'; root.append(e); ui.open = 'fin'; RH.audio.fx('truth');
  const b = (t, f) => { const w = el('button', '', t); w.onclick = () => { if (e.gone) return; e.gone = 1; RH.audio.fx('tap'); e.remove(); ui.open = null; done(); f(); }; e.lastChild.append(w); };
  b('Go back to 2:07', () => RH.go('hollow', 'core', { mute: true, slow: true })); b('Title', () => RH.toTitle());
});

// ---- title, menu, how to play
const how = () => {
  const t = I.touch, tap = t ? 'Tap' : 'Click';
  return `<div class="how"><div><b>Walk</b>${t ? 'Drag on the left side. Drag on the right side to turn the view.' : 'WASD or arrows. Drag empty space to turn the view.'}</div>
  <div><b>Swing</b>${tap} a ring. You can ${tap.toLowerCase()} the next one while you’re in the air.</div>
  <div><b>Tie</b>Drag from one mark to another. Or ${tap.toLowerCase()} a box, walk, and ${tap.toLowerCase()} the next thing. Live boxes power dead ones, through as many rings as you like.</div>
  <div><b>Watchers</b>Tie one to a ring to hold it. Tie two together to be rid of both. Live string finishes them.</div>
  <div><b>Look</b>${t ? 'Hold LOOK' : 'Hold Shift'} to see what the Burrow sees. Watchers stop while you look straight at them, but it opens the eye.</div>
  <div><b>The eye</b>It opens as you get obsessed. All the way open, and you wake up back where you came in. Lamps, tea and Dana close it.</div></div>`;
};
ui.menu = () => {
  if (ui.open || RH.busy()) return; const e = sheet('menu', '2:07 AM'), sc = el('div', 'scroll'); e.append(sc); RH.save();
  const draw = () => {
    sc.innerHTML = how() + '<div class="in"></div>'; const b = (t, f) => { const w = el('button', 'opt', t); w.onclick = () => f(w); sc.lastChild.append(w); };
    b('Sound: ' + (S().opt.sound ? 'on' : 'off'), () => { S().opt.sound = !S().opt.sound; RH.audio.wake(); RH.audio.mute(); draw(); });
    b('Camera shake: ' + (S().opt.shake ? 'on' : 'off'), () => { S().opt.shake = !S().opt.shake; draw(); });
    if (RH.W.id !== 'home' && RH.W.id !== 'hollow') b('Go home', () => { ui.close(); RH.go('home', 'door'); });
    b('Back to the title', () => { ui.close(); RH.toTitle(); });
    let sure = false; b('Start the night again', (w) => { if (!sure) { sure = true; w.textContent = 'This erases your board. Press again to do it.'; return; } ui.close(); RH.wipe(); RH.S.f.start = 1; RH.go('home', 'bed', { mute: true, slow: true }); });
  };
  draw(); return e.done;
};
ui.title = (cont) => {
  const e = el('div', '', `<h1>RABBIT<br>HOLE<svg><path pathLength="1"/></svg></h1><nav></nav><p class="fic">A work of fiction. The city, the station, the people and every theory in it are made up.</p>`); e.id = 'title'; root.append(e); ui.open = 'title';
  const sew = () => { const h = e.querySelector('h1'); if (h) h.querySelector('path').setAttribute('d', 'M' + [2, 22, 17, 6, 31, 38, 46, 8, 62, 40, 78, 6, 97, 24, 60, 58, 4, 72, 22, 94, 38, 60, 55, 92, 70, 62].map((v, i) => (v / 100 * (i % 2 ? h.offsetHeight : h.offsetWidth)).toFixed(1)).join(' ')); }; sew(); addEventListener('resize', sew);
  const b = (t, f) => { const w = el('button', '', t); w.onclick = () => { RH.audio.wake(); RH.audio.fx('tap'); f(); }; e.querySelector('nav').append(w); };
  const start = async (go) => { if (e.gone) return; e.gone = true; e.style.transition = 'opacity .5s'; e.style.opacity = 0; await RH.lids(0, 800); e.remove(); ui.open = null; RH.locked = false; RH.shot = null; RH.cut(); go(); };
  if (cont) b('Go on', () => start(() => RH.go(S().area, S().spawn)));
  b(cont ? 'Start again' : 'It’s 2:07. Get up', () => start(() => { RH.wipe(); RH.S.f.start = 1; RH.go('home', 'bed', { mute: true, slow: true }); }));
  b('How to play', () => { const s = el('div', 'sheet', `<header><h1>How to play</h1><button class="key x">BACK</button></header><div class="scroll">${how()}</div>`); root.append(s); s.querySelector('.x').onclick = () => s.remove(); });
};
})();
