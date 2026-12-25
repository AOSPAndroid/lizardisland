// Getting into things. Locks have pins, safes have numbers, and terminals only want to be asked properly.
// await RH.pickLock(1-3), RH.crackSafe(1-3), RH.hack(1-3) → true or false.  RH.locked1(W, { kind: 'lock'|'safe'|'term', id, x, y, z, r, hard, label, fn, again })
(() => {
const { clamp, lerp } = RH, PI = Math.PI, INK = '#17130f', PAPER = '#f6eeda', RED = '#e0241b', Y = '#f2b417', TEAL = '#5fd8c4', fx = (n) => RH.audio.fx(n);
const css = `
#mini { position: absolute; inset: 0; z-index: 30; color: var(--paper); animation: fade .16s both; display: grid; grid-template: auto 1fr / 1fr auto; padding: var(--st) var(--sr) var(--sb) var(--sl); gap: 6px 18px; touch-action: none; background: #14131c radial-gradient(circle at 42% 58%, #2c3350 0, #14131c 62%); }
#mini::before { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, #0009 1.1px, transparent 1.5px) 0 0/6px 6px; pointer-events: none; }
#mini > * { position: relative; } #mini header { grid-column: 1 / -1; display: flex; align-items: center; gap: 14px; } #mini h1 { font-size: 40px; line-height: .9; padding-top: .1em; } #mini p { flex: 1; line-height: 1.2; } #mini p.bad { color: #ff8a7a; }
#mini .stage { min-width: 0; min-height: 0; position: relative; } #mini canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; }
#mini .side { align-self: end; display: grid; justify-items: center; gap: 12px; width: 148px; } #mini .go { width: 132px; height: 132px; border-radius: 50%; font: 36px/1 Cut, sans-serif; text-align: center; padding-top: 6px; background: var(--red); color: #fff; border: 4px solid var(--ink); box-shadow: 0 0 0 3px var(--paper), 6px 7px 0 3px #0008; touch-action: none; }
#mini .go:active { transform: translate(3px, 4px); box-shadow: 0 0 0 3px var(--paper), 1px 2px 0 3px #0008; } #mini .tries { display: flex; gap: 7px; } #mini .tries i { width: 9px; height: 30px; background: var(--spot); border: 2px solid var(--ink); border-radius: 3px 3px 5px 5px; transition: transform .25s, opacity .25s; } #mini .tries i.no { transform: translateY(10px) rotate(40deg); opacity: .22; }
@media (orientation: portrait) { #mini { grid-template: auto 1fr auto / 1fr; } #mini header { flex-wrap: wrap; } #mini p { order: 3; flex-basis: 100%; } #mini .side { justify-self: center; width: auto; } }`;
let st = null; const wait = (ms) => new Promise(r => setTimeout(r, ms));
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }, cut = (x, s, a, b, px, c, al = 'center') => { x.font = px + 'px Cut, sans-serif'; x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(s, a, b + px * .06); };
// a screen of its own. g: { title, tip, go, tries, init(m), press(m), tap(m, x, y), tick(m, dt), draw(x, w, h, m) }
const play = (g) => new Promise(done => {
  if (!st) { st = document.createElement('style'); st.textContent = css; document.head.append(st); }
  const e = document.createElement('div'); e.id = 'mini'; e.innerHTML = `<header><h1></h1><p></p><button class="key x">LAISSER</button></header><div class="stage"><canvas></canvas></div><div class="side"><div class="tries"></div>${g.go ? `<button class="go"></button>` : ''}</div>`;
  document.querySelector('#ui').append(e); const q = (s) => e.querySelector(s), cv = q('canvas'), x = cv.getContext('2d'), tip = q('p'); q('h1').textContent = g.title; if (g.go) q('.go').textContent = g.go; const was = RH.ui.open; RH.ui.open = 'mini'; let on = true, last = performance.now(), W = 0, H = 0;
  const end = (won) => { if (!on) return; on = false; RH.mini = null; removeEventListener('keydown', key, true); e.remove(); RH.ui.open = was || null; if (RH.ui.refresh) RH.ui.refresh(); done(!!won); };
  const m = { t: 0, left: g.tries || 0, shake: 0, over: 0, say(s, bad) { tip.textContent = s; tip.className = bad ? 'bad' : ''; }, miss(s) { m.shake = 1; fx('locked'); if (g.tries && --m.left <= 0) { m.over = 1; m.say(g.lose, 1); draws(); setTimeout(() => end(false), 1100); } else m.say(s, 1); draws(); }, win(s) { if (m.over) return; m.over = 2; m.wt = 0; m.say(s || g.won); fx('truth'); setTimeout(() => end(true), 900); }, end };
  const draws = () => { q('.tries').innerHTML = Array.from({ length: g.tries || 0 }, (_, i) => `<i class="${i < m.left ? '' : 'no'}"></i>`).join(''); };
  const size = () => { const b = q('.stage').getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); W = b.width; H = b.height; cv.width = Math.round(W * k); cv.height = Math.round(H * k); m.k = k; }; size(); g.init(m); draws(); m.say(g.tip);
  const press = () => { if (!m.over && g.press) g.press(m); }, key = (ev) => { if (!on) return; const c = ev.code; if (c === 'Escape') { ev.preventDefault(); ev.stopPropagation(); return end(false); } ev.stopPropagation(); if (['Space', 'Enter', 'KeyE'].includes(c)) { ev.preventDefault(); if (!ev.repeat) press(); } else if (g.key && !m.over) g.key(m, c); };
  addEventListener('keydown', key, true); q('.x').onclick = () => { fx('tap'); end(false); }; if (g.go) q('.go').onpointerdown = (ev) => { ev.preventDefault(); press(); };
  cv.onpointerdown = (ev) => { ev.preventDefault(); if (m.over) return; const b = cv.getBoundingClientRect(); if (g.tap) g.tap(m, ev.clientX - b.left, ev.clientY - b.top, W, H); else press(); };
  const frame = (dt) => { m.fd = dt; m.t += dt; m.shake = Math.max(0, m.shake - dt * 4); if (m.over === 2) m.wt += dt; if (g.tick && !m.over) g.tick(m, dt); x.setTransform(m.k, 0, 0, m.k, 0, 0); x.clearRect(0, 0, W, H); x.save(); if (m.shake) x.translate(Math.sin(m.t * 80) * 7 * m.shake, 0); g.draw(x, W, H, m); x.restore(); };
  RH.mini = { m, g, press, end, frame, tap: (a, b) => g.tap && g.tap(m, a, b, W, H), get size() { return [W, H]; } };
  const loop = (n) => { if (!on) return; if (Math.abs(q('.stage').clientWidth - W) > 1 || Math.abs(q('.stage').clientHeight - H) > 1) size(); frame(clamp((n - last) / 1000, 0, .05)); last = n; requestAnimationFrame(loop); }; requestAnimationFrame(loop);
});

RH.play = play;

// ================= a lock, sawn in half so you can see what you're doing. The pick bounces a pin; set it when the break in it is on the line
RH.pickLock = (hard = 1) => { hard = clamp(Math.round(hard), 1, 3); const n = 2 + hard; return play({
  title: 'CROCHÈTE', go: 'CALER', tries: 4, tip: 'Cale chaque goupille quand son trou passe sur la ligne.', won: 'Clic.', lose: 'C’était ta dernière épingle à cheveux.',
  init(m) { m.i = 0; m.sp = 2.1 + .4 * hard; m.a = -1.2; m.pins = Array.from({ length: n }, () => ({ cut: .34 + Math.random() * .32, y: 0, set: 0, v: 0 })); },
  tol: (m) => (.135 - .016 * hard) * (1 - .06 * m.i),
  tick(m, dt) { m.a += dt * (m.sp + m.i * .35); m.pins.forEach((p, i) => { if (p.set) p.y = lerp(p.y, 1 - p.cut, 1 - Math.exp(-20 * dt)); else if (i === m.i) p.y = (Math.sin(m.a) + 1) / 2; else p.y = lerp(p.y, 0, 1 - Math.exp(-9 * dt)); }); },
  press(m) { const p = m.pins[m.i]; if (Math.abs(p.y - (1 - p.cut)) <= this.tol(m)) { p.set = 1; p.fl = m.t; m.i++; m.a = -PI / 2; fx('tick'); if (m.i >= n) { m.i = n; fx('locked'); return m.win(); } m.say(['Voilà. Suivante.', 'Elle t’aime bien.', 'Presque. Ne respire plus.', 'La dernière.'][Math.min(3, m.i === n - 1 ? 3 : m.i - 1)]); } else { if (m.i) { m.i--; m.pins[m.i].set = 0; } m.a = -PI / 2; m.miss('Ça a glissé. Il y en a une qui est retombée.'); } },
  draw(x, w, h, m) {
    const s = Math.min(w / ((n - 1) * 58 + 350), h / 270), cx = w / 2, cy = h / 2; x.save(); x.translate(cx, cy); x.scale(s, s); const P = 58, L = -(n - 1) * P / 2, line = 14, turn = m.over === 2 ? clamp(m.wt * 3) : 0;
    x.lineWidth = 5; x.strokeStyle = INK; x.fillStyle = '#c98a24'; rr(x, L - 60, -122, (n - 1) * P + 120, 244, 26); x.fill(); x.stroke(); x.fillStyle = '#e8ab3c'; rr(x, L - 50, -112, (n - 1) * P + 100, 116, 18); x.fill(); x.fillStyle = '#0003'; for (let i = 0; i * 40 < (n - 1) * P + 100; i++) x.fillRect(L - 50 + i * 40, -120, 5, 240);
    x.fillStyle = turn ? '#8ad0a0' : '#f0c868'; rr(x, L - 74, line, (n - 1) * P + 150, 84, 20); x.fill(); x.stroke(); x.fillStyle = '#5a3a1c'; rr(x, L - 74, line + 46, (n - 1) * P + 134, 26, 10); x.fill();
    m.pins.forEach((p, i) => { const X = L + i * P, up = p.y * 60, top = -104, base = line + 58 - up, cutY = base - 78 + 60 * p.cut + 8, on = i === m.i && !m.over; x.fillStyle = '#4a2e18'; x.fillRect(X - 15, top, 30, line + 60 - top); x.strokeStyle = '#2a1a10'; x.lineWidth = 3; x.beginPath(); const yT = cutY - 56; for (let k = 0; k <= 9; k++) x.lineTo(X + (k % 2 ? 9 : -9), lerp(top + 4, yT, k / 9)); x.stroke();
      x.lineWidth = 4; x.strokeStyle = INK; x.fillStyle = '#9aa4b4'; rr(x, X - 12, yT, 24, cutY - yT - 2, 4); x.fill(); x.stroke(); x.fillStyle = p.set ? '#5fd88a' : on ? '#ff5a3a' : '#e0703a'; x.beginPath(); x.moveTo(X - 12, cutY + 2); x.lineTo(X + 12, cutY + 2); x.lineTo(X + 12, base - 9); x.lineTo(X, base); x.lineTo(X - 12, base - 9); x.closePath(); x.fill(); x.stroke(); if (p.set && m.t - p.fl < .35) { x.strokeStyle = `rgba(255,255,255,${1 - (m.t - p.fl) / .35})`; x.lineWidth = 5; x.beginPath(); x.arc(X, line, 16 + (m.t - p.fl) * 110, 0, 7); x.stroke(); } });
    const T = this.tol(m) * 60; x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(L - 74, line - T, (n - 1) * P + 150, T * 2); x.fillStyle = m.shake ? RED : PAPER; x.fillRect(L - 74, line - 2.5, (n - 1) * P + 150, 5);
    const i = Math.min(m.i, n - 1), X = L + i * P, tipY = line + 60 - m.pins[i].y * 60; m.px = m.px === undefined ? X : lerp(m.px, X, RH.per(.3, m.fd)); x.strokeStyle = INK; x.lineCap = 'round'; x.lineJoin = 'round'; for (const [c, l] of [[INK, 13], ['#cfd6e4', 6]]) { x.strokeStyle = c; x.lineWidth = l; x.beginPath(); x.moveTo(L + (n - 1) * P + 170, line + 78); x.lineTo(m.px + 22, line + 68); x.lineTo(m.px, tipY + 5); x.stroke(); } x.restore();
  }
}); };

// ================= a safe. The needle goes round; stop it on the mark, three times, and it turns back on you each time
RH.crackSafe = (hard = 1) => { hard = clamp(Math.round(hard), 1, 3); return play({
  title: 'PERCE-LE', go: 'STOP', tries: 4, tip: 'Arrête l’aiguille sur le jaune. Trois chiffres.', won: 'Il s’ouvre comme s’il t’attendait.', lose: 'Il n’écoute plus.',
  init(m) { m.d = 0; m.a = Math.random(); m.dir = 1; m.sp = .30 + .05 * hard; m.tol = .044 - .007 * hard; this.next(m); }, gap: (a, b) => Math.abs(((a - b + 1.5) % 1) - .5), next(m) { do m.g = Math.random(); while (this.gap(m.g, m.a) < .25); },
  tick(m, dt) { m.a = (m.a + m.dir * m.sp * dt + 1) % 1; const k = Math.floor(m.a * 40); if (k !== m.k0) { m.k0 = k; if (k % 5 === 0) fx('tap'); } },
  press(m) { if (this.gap(m.a, m.g) <= m.tol) { m.d++; m.fl = m.t; m.dir *= -1; m.sp += .1; fx('tick'); if (m.d >= 3) return m.win(); m.say(m.d === 1 ? 'Un. Ça tourne dans l’autre sens, maintenant.' : 'Deux. Il est vexé.'); } else m.miss('Non. Il a entendu.'); this.next(m); },
  draw(x, w, h, m) {
    const R = Math.min(w, h) * .46, T = PI * 2, at = (u, r) => [Math.cos(u * T - PI / 2) * r, Math.sin(u * T - PI / 2) * r]; x.save(); x.translate(w / 2, h / 2); x.lineWidth = R * .05; x.strokeStyle = INK; x.fillStyle = '#4a5468'; x.beginPath(); x.arc(0, 0, R, 0, T); x.fill(); x.stroke(); x.fillStyle = '#23283a'; x.beginPath(); x.arc(0, 0, R * .9, 0, T); x.fill();
    if (m.over !== 2) { x.fillStyle = Y; x.beginPath(); x.arc(0, 0, R * .9, (m.g - m.tol) * T - PI / 2, (m.g + m.tol) * T - PI / 2); x.arc(0, 0, R * .66, (m.g + m.tol) * T - PI / 2, (m.g - m.tol) * T - PI / 2, true); x.fill(); } x.strokeStyle = PAPER; for (let i = 0; i < 40; i++) { x.lineWidth = i % 5 ? 2 : 4; x.beginPath(); x.moveTo(...at(i / 40, R * .87)); x.lineTo(...at(i / 40, R * (i % 5 ? .8 : .74))); x.stroke(); } for (let i = 0; i < 40; i += 10) cut(x, String(i), ...at(i / 40, R * .58), R * .15, PAPER);
    const [a, b] = at(m.a, R * .84), hot = m.fl && m.t - m.fl < .3; x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = R * .075; x.beginPath(); x.moveTo(0, 0); x.lineTo(a, b); x.stroke(); x.strokeStyle = m.shake ? RED : hot ? '#7dff9a' : '#fff'; x.lineWidth = R * .035; x.stroke(); x.save(); x.rotate(m.a * T); x.fillStyle = '#c0c8d8'; x.strokeStyle = INK; x.lineWidth = R * .03; x.beginPath(); for (let i = 0; i < 24; i++) { const r = R * (i % 2 ? .30 : .27); x.lineTo(Math.cos(i / 24 * T) * r, Math.sin(i / 24 * T) * r); } x.closePath(); x.fill(); x.stroke(); x.restore(); for (let i = 0; i < 3; i++) { x.fillStyle = i < m.d ? '#5fd88a' : '#3a4054'; x.beginPath(); x.arc((i - 1) * R * .14, 0, R * .05, 0, T); x.fill(); x.stroke(); } x.restore();
  }
}); };

// ================= a terminal that lights its keys up and wants them back in the same order
const KEYS = ['A', '7', 'F', '3', 'C', '9', 'E', '1', 'B'], HZ = [262, 294, 330, 349, 392, 440, 494, 523, 587];
const repeat = (hard) => play({
  title: 'CONNEXION', tries: 3, tip: 'Regarde.', won: 'ACCÈS AUTORISÉ. IL EST CONTENT DE TE VOIR.', lose: 'ACCÈS REFUSÉ. IL L’A DIT À QUELQU’UN.',
  init(m) { m.r = 0; m.len = 2 + hard; m.lit = -1; this.deal(m); }, deal(m) { m.q = []; while (m.q.length < m.len) { const k = Math.floor(Math.random() * 9); if (k !== m.q[m.q.length - 1]) m.q.push(k); } this.show(m, .6); }, show(m, w) { m.ph = 'show'; m.j = 0; m.w = w; m.lit = -1; m.n = 0; },
  tick(m, dt) { if (m.lt > 0 && (m.lt -= dt) <= 0 && m.ph === 'you') m.lit = -1; if (m.ph !== 'show' || (m.w -= dt) > 0) return; if (m.j >= m.q.length * 2) { m.ph = 'you'; m.lit = -1; m.n = 0; return m.say(`À toi. ${m.q.length} touches.`); } if (m.j % 2 === 0) { m.lit = m.q[m.j / 2]; fx('dtmf'); m.w = .46 - .05 * hard; } else { m.lit = -1; m.w = .15; } m.j++; },
  box: (w, h) => { const s = Math.min(h, w * .8), c = s / 3; return [(w - s) / 2, (h - s) / 2, c]; }, tap(m, px, py, w, h) { const [a, b, c] = this.box(w, h), i = Math.floor((px - a) / c), j = Math.floor((py - b) / c); if (i < 0 || j < 0 || i > 2 || j > 2 || m.ph !== 'you') return; this.put(m, j * 3 + i); }, key(m, c) { const k = c.replace(/^(Key|Digit)/, ''), i = KEYS.indexOf(k); if (i >= 0 && m.ph === 'you') this.put(m, i); },
  put(m, i) { m.lit = i; m.lt = .2; m.bad = i !== m.q[m.n]; if (m.bad) { m.miss('Faux. Regarde encore.'); this.show(m, 1.1); return; } fx('dtmf'); if (++m.n < m.q.length) return; if (++m.r >= 2) return m.win(); m.len++; m.say('Bien. Encore une. Plus longue.'); this.deal(m); m.w = 1; },
  draw(x, w, h, m) { const [a, b, c] = this.box(w, h); x.fillStyle = '#0c1a1a'; x.strokeStyle = INK; x.lineWidth = 6; rr(x, a - 14, b - 4, c * 3 + 28, c * 3 + 8, 14); x.fill(); x.stroke(); for (let i = 0; i < 9; i++) { const X = a + (i % 3) * c + 6, Q = b + Math.floor(i / 3) * c + 6, s = c - 12, on = m.lit === i || m.over === 2; const col = on ? (m.bad && m.shake ? RED : TEAL) : '#24443f'; x.fillStyle = '#060c0c'; rr(x, X, Q + 5, s, s, 12); x.fill(); x.fillStyle = col; rr(x, X, Q + (on ? 4 : 0), s, s, 12); x.fill(); x.lineWidth = 3; x.strokeStyle = INK; x.stroke(); cut(x, KEYS[i], X + s / 2, Q + s / 2 + (on ? 4 : 0), s * .5, on ? INK : '#8ad8c8'); } }
});

// ================= a board with the wires all turned about. Get the signal from one side to the other before they notice
const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]], BEND = { I: [0, 2], L: [0, 1], T: [0, 1, 2] };
const route = (hard) => { const C = 3 + hard, RW = hard > 2 ? 4 : 3, LIM = [46, 44, 48][hard - 1]; return play({
  title: 'RECÂBLE-LE', tip: 'Touche pour tourner. Relie l’entrée à la sortie avant qu’ils lèvent la tête.', won: 'IL TE LAISSE ENTRER. SANS MÊME DEMANDER.', lose: 'Ils ont levé la tête.',
  init(m) {
    let y = Math.floor(Math.random() * RW), px = 0, from = 2; m.iy = y; m.c = Array.from({ length: C * RW }, () => null); const put = (cx, cy, a, b) => { const s = (a + 2) % 4 === b ? 'I' : 'L'; m.c[cy * C + cx] = { s }; }; // walk across, up and down a bit, so there's always a way
    while (px < C) { const left = RW > 1 && Math.random() < .62, to = left ? (y === 0 ? 1 : y === RW - 1 ? 3 : Math.random() < .5 ? 1 : 3) : 0; if (to && from !== to) { put(px, y, from, to); const ny = y + (to === 1 ? 1 : -1); put(px, ny, (to + 2) % 4, 0); y = ny; } else put(px, y, from, 0); from = 2; px++; } m.oy = y;
    for (let i = 0; i < m.c.length; i++) { const t = m.c[i] ||= { s: 'ILLT'[Math.floor(Math.random() * 4)] }; t.r = Math.floor(Math.random() * 4); t.a = t.r; t.on = 0; } this.run(m); if (m.out) { for (const t of m.c) t.a = ++t.r; this.run(m); } m.out = 0; m.time = LIM;
  },
  ends: (t) => BEND[t.s].map(d => (d + t.r) % 4),
  run(m) { for (const t of m.c) t.on = 0; m.out = 0; const q = [[0, m.iy, 2]]; while (q.length) { const [a, b, f] = q.pop(); if (a < 0 || b < 0 || b >= RW || a >= C) { if (a >= C && b === m.oy) m.out = 1; continue; } const t = m.c[b * C + a], e = this.ends(t); if (!e.includes(f) || t.on) continue; t.on = 1; for (const d of e) if (d !== f) q.push([a + DIR[d][0], b + DIR[d][1], (d + 2) % 4]); } },
  box: (w, h) => { const c = Math.min((w - 134) / C, (h - 22) / RW); return [(w - c * C) / 2, (h - 14 - c * RW) / 2, c]; }, tap(m, px, py, w, h) { const [a, b, c] = this.box(w, h), i = Math.floor((px - a) / c), j = Math.floor((py - b) / c); if (i < 0 || j < 0 || i >= C || j >= RW) return; m.c[j * C + i].r++; fx('tick'); this.run(m); if (m.out) m.win(); },
  tick(m, dt) { for (const t of m.c) t.a = lerp(t.a, t.r, 1 - Math.exp(-22 * dt)); if ((m.time -= dt) <= 0) { m.time = 0; m.over = 1; m.shake = 1; fx('siren'); m.say(this.lose, 1); setTimeout(() => m.end(false), 1100); } else if (m.time < 10 && !m.w) { m.w = 1; m.say('Quelqu’un a posé son thé.', 1); fx('huh'); } },
  draw(x, w, h, m) {
    if (m.over) for (const t of m.c) t.a = lerp(t.a, t.r, RH.per(.3, m.fd)); const [a, b, c] = this.box(w, h), U = c / 100, line = (on) => { for (const [k, l] of [[INK, 30], [on ? (m.over === 2 ? '#7dff9a' : TEAL) : '#6a7488', 17]]) { x.strokeStyle = k; x.lineWidth = l * U; x.stroke(); } }; x.lineCap = 'butt'; x.lineJoin = 'round'; x.fillStyle = '#123a34'; x.strokeStyle = INK; x.lineWidth = 6; rr(x, a - 8, b - 4, c * C + 16, c * RW + 8, 12); x.fill(); x.stroke();
    m.c.forEach((t, i) => { const X = a + (i % C + .5) * c, Q = b + (Math.floor(i / C) + .5) * c; x.fillStyle = '#1d5248'; rr(x, X - c / 2 + 3, Q - c / 2 + 3, c - 6, c - 6, 9); x.fill(); x.save(); x.translate(X, Q); x.rotate(t.a * PI / 2); x.beginPath(); const E = c / 2 - 3; if (t.s === 'I') { x.moveTo(-E, 0); x.lineTo(E, 0); } else if (t.s === 'L') { x.moveTo(E, 0); x.quadraticCurveTo(0, 0, 0, E); } else { x.moveTo(-E, 0); x.lineTo(E, 0); x.moveTo(0, 0); x.lineTo(0, E); } line(t.on); x.restore(); });
    for (const [s, X, j, on] of [['ENTRÉE', a - 34, m.iy, 1], ['SORTIE', a + c * C + 34, m.oy, m.out]]) { const Q = b + (j + .5) * c; x.fillStyle = on ? TEAL : RED; x.strokeStyle = INK; x.lineWidth = 4; rr(x, X - 27, Q - 19, 54, 38, 8); x.fill(); x.stroke(); cut(x, s, X, Q, 23, on ? INK : '#fff'); }
    const u = m.time / LIM; x.fillStyle = '#0008'; x.fillRect(a - 8, b + c * RW + 9, c * C + 16, 7); x.fillStyle = u < .25 ? RED : Y; x.fillRect(a - 8, b + c * RW + 9, (c * C + 16) * u, 7);
  }
}); };
let turn = 0; RH.hack = (hard = 1, kind) => { hard = clamp(Math.round(hard), 1, 3); return (kind || (turn++ % 2 ? 'keys' : 'route')) === 'keys' ? repeat(hard) : route(hard); };

// ---- something that's shut. It only asks once
RH.locked1 = (W, o) => {
  const k = 'lk_' + o.id, open = () => RH.S.f[k], safe = o.kind === 'safe', term = o.kind === 'term'; let busy = false;
  const go = async () => { if (busy || RH.ui.open) return; if (open()) return o.again && o.fn && o.fn(); busy = true; let ok = false; try { ok = await (term ? RH.hack(o.hard, o.game) : safe ? RH.crackSafe(o.hard) : RH.pickLock(o.hard)); } finally { busy = false; } if (!ok) { RH.me.addOb(2); return; } RH.S.f[k] = 1; RH.S.f.locks = (RH.S.f.locks || 0) + 1; RH.save(); await wait(120); if (o.fn) await o.fn(); };
  return W.door({ x: o.x, y: o.y || 0, z: o.z, r: o.r || 1.7, label: o.label || (term ? 'PIRATE-LE' : 'CROCHETER'), when: () => (!open() || !!o.again) && (!o.when || o.when(RH.S)), fn: go });
};
})();
