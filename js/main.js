// ============================================================================
// LIZARD ISLAND (working title; the arena modes are Flat Earth): browser glue. Twin-stick input (+ keyboard/mouse), the fixed-step loop,
// screens, save, heroes, simulated rewarded ads. Debug handle: window.FE
// (FE.paused, FE.advance(sec), FE.autopilot, FE.g).
// ============================================================================
(function () {
  'use strict';
  const C = CONFIG, G = Game, $ = id => document.getElementById(id), F = C.fighter;
  const qs = new URLSearchParams(location.search), ANY = qs.has('anyorient');
  const canvas = $('game');
  Render.init(canvas);

  // ------------------------------------------------------------ save
  const KEY = 'flatearth.v1';
  let save = { coins: 0, trophies: 0, owned: { truther: true }, hero: 'truther', muted: false, matches: 0, level: 1, stars: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) save = Object.assign(save, s); } catch (e) { /* private mode */ }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* ignore */ } };
  Sfx.setMuted(save.muted);

  // ------------------------------------------------------------ state
  let screen = 'home', g = null, brains = [], me = null, follow = null, kind = 'royale', tryHero = null;
  let paraUsed = false, outShown = false, resultT = -1, outT = -1, banked = null, demoFollowT = 0, selLevel = save.level, boost = 0, reviveUsed = false;
  const FE = window.FE = { paused: false, autopilot: qs.has('autopilot'), get g() { return g; }, get me() { return me; } };

  const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const tierMix = () => { let t = C.tiers[0]; for (const x of C.tiers) if (save.trophies >= x.at) t = x; return t.mix; };
  const pickSkill = (r, mix) => { let u = r(), a = 0; for (const k in mix) { a += mix[k]; if (u < a) return k; } return 'regular'; };

  function makeMatch(seed, k, human) {
    const r = G.rng32(seed ^ 0x5bd1e995);
    if (k === 'story') {
      const hero = human ? (tryHero || save.hero) : C.heroOrder[Math.floor(r() * 4)];
      g = G.newMatch({ seed, mode: 'story', level: human ? selLevel : 1 + Math.floor(r() * 7), extraHearts: human ? boost : 3,
        seats: [{ hero, name: 'YOU', color: '#ffd23f', human, skill: 'hero' }] });
    } else {
      const names = shuffle(C.names.slice(), r), cols = shuffle(C.colors.slice(1), r), n = C.modes[k].players, seats = [];
      for (let i = 0; i < n; i++) {
        if (i === 0 && human) { seats.push({ hero: tryHero || save.hero, name: 'YOU', color: '#ffd23f', human: true, skill: 'hero' }); continue; }
        seats.push({ hero: C.heroOrder[Math.floor(r() * 4)], name: names[i], color: cols[i % cols.length],
          skill: human ? (k === 'duel' ? pickSkill(r, { rookie: 0.3, regular: 0.5, veteran: 0.2 }) : pickSkill(r, tierMix())) : pickSkill(r, { rookie: 0.3, regular: 0.5, veteran: 0.2 }) });
      }
      g = G.newMatch({ seed, mode: k, seats });
    }
    brains = [];
    me = human ? g.fighters[0] : null;
    follow = me || g.fighters[k === 'story' ? 0 : Math.floor(r() * g.fighters.length)];
    Render.reset(g);
  }
  function brainOf(f) {
    let b = brains[f.id];
    if (b === undefined) b = brains[f.id] = (f === me && !FE.autopilot) ? null : Bots.makeBrain(f, f.skill || 'regular', null, (g.seed * 7 + f.id * 13 + 1) >>> 0);
    return b;
  }
  function newDemo() { makeMatch((Math.random() * 1e9) | 0, 'story', false); demoFollowT = 0; }

  // ------------------------------------------------------------ orientation
  let portrait = false;
  function onResize() {
    Render.resize();
    portrait = !ANY && innerHeight > innerWidth;
    $('rotate').classList.toggle('hidden', !portrait);
  }
  addEventListener('resize', onResize); addEventListener('orientationchange', () => setTimeout(onResize, 120));
  onResize();

  // ------------------------------------------------------------ input
  const J = C.input;
  const input = { L: null, R: null, P: null, keys: {}, mouse: { x: 0, y: 0, down: false, active: false }, fireQ: null, supQ: null, rollQ: false };
  function stickVec(s, follow) {
    let x = s.x - s.ox, y = s.y - s.oy, l = Math.hypot(x, y);
    if (follow && l > J.stickR) { s.ox += (x / l) * (l - J.stickR); s.oy += (y / l) * (l - J.stickR); x = (x / l) * J.stickR; y = (y / l) * J.stickR; l = J.stickR; }
    s.maxD = Math.max(s.maxD || 0, l);
    return { x: x / J.stickR, y: y / J.stickR, l: l / J.stickR };
  }
  const playing = () => screen === 'match' && g && g.phase !== 'drop' && me && me.alive;
  canvas.addEventListener('pointerdown', (e) => {
    Sfx.unlock();
    if (e.pointerType === 'mouse') { input.mouse.active = true; input.mouse.x = e.clientX; input.mouse.y = e.clientY; if (e.button === 0) input.mouse.down = true; else if (e.button === 2) mouseSuper(); return; }
    if (screen !== 'match') return;
    const s = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY, t0: performance.now(), maxD: 0 };
    if (e.clientX < innerWidth * 0.45) { if (!input.L) input.L = s; } else if (!input.R) input.R = s;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic */ }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') { input.mouse.x = e.clientX; input.mouse.y = e.clientY; input.mouse.active = true; return; }
    for (const k of ['L', 'R', 'P']) if (input[k] && input[k].id === e.pointerId) { input[k].x = e.clientX; input[k].y = e.clientY; if (k === 'L') stickVec(input.L, true); }
  });
  function release(e) {
    Sfx.unlock();
    if (e.pointerType === 'mouse') { if (input.mouse.down && e.button === 0) { input.mouse.down = false; if (playing()) input.fireQ = mouseAim(); } return; }
    if (input.L && input.L.id === e.pointerId) input.L = null;
    if (input.R && input.R.id === e.pointerId) { input.fireQ = aimRelease(input.R); input.R = null; }
    if (input.P && input.P.id === e.pointerId) { const q = aimRelease(input.P); input.supQ = q; input.P = null; }
  }
  function aimRelease(s) {
    const v = stickVec(s), quick = s.maxD < J.dead && performance.now() - s.t0 < 400;
    if (quick) return { auto: true };
    if (s.maxD >= J.dead && v.l < J.cancelR) return null;           // dragged back to the middle: cancel
    if (s.maxD < J.dead) return null;
    const k = Math.min(1, v.l) / (v.l || 1);
    return { ax: v.x * k, ay: v.y * k };
  }
  canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);
  window.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') release(e); });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  $('supBtn').addEventListener('pointerdown', (e) => {
    e.stopPropagation(); e.preventDefault(); Sfx.unlock();
    if (!playing()) return;
    if (me.sup < F.superMax) { Sfx.play('nope'); return; }
    const r = $('supBtn').getBoundingClientRect();
    input.P = { id: e.pointerId, ox: r.left + r.width / 2, oy: r.top + r.height / 2, x: e.clientX, y: e.clientY, t0: performance.now(), maxD: 0 };
    try { $('supBtn').setPointerCapture(e.pointerId); } catch (err) { /* synthetic */ }
  });
  $('supBtn').addEventListener('pointermove', (e) => { if (input.P && input.P.id === e.pointerId) { input.P.x = e.clientX; input.P.y = e.clientY; } });
  $('supBtn').addEventListener('pointerup', release); $('supBtn').addEventListener('pointercancel', release);
  $('rollBtn').addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); Sfx.unlock(); if (playing()) input.rollQ = true; });
  addEventListener('keydown', (e) => {
    input.keys[e.code] = true;
    if (!playing()) return;
    if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') { input.rollQ = true; e.preventDefault(); }
    if (e.code === 'KeyE' || e.code === 'KeyQ') mouseSuper();
  });
  addEventListener('keyup', (e) => { input.keys[e.code] = false; });
  function mouseAim(sup) {
    if (!me) return { auto: true };
    const p = Render.worldToScreen(me.x, me.y), k = Render.screenScale(), dx = (input.mouse.x - p.x) / k, dy = (input.mouse.y - p.y) / k, d = Math.hypot(dx, dy) || 1;
    const sp = sup ? me.H.super : me.H.shot, range = sp.range || 20, m = Math.min(1, d / range);
    return { ax: dx / d * m, ay: dy / d * m };
  }
  function mouseSuper() { if (playing() && me.sup >= F.superMax) input.supQ = mouseAim(true); }

  function humanCmd() {
    const c = { mx: 0, my: 0, hold: false, ax: 0, ay: 0, fire: false, auto: false, roll: false, sup: false, sx: 0, sy: 0, sauto: false };
    if (input.L) { const v = stickVec(input.L, true); if (v.l * J.stickR > 6) { const k = Math.min(1, v.l / 0.6) / v.l; c.mx = v.x * k; c.my = v.y * k; } }
    else {
      const K = input.keys;
      c.mx = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0); c.my = (K.KeyS || K.ArrowDown ? 1 : 0) - (K.KeyW || K.ArrowUp ? 1 : 0);
    }
    if (input.R) { const v = stickVec(input.R); if (input.R.maxD >= J.dead) { c.hold = true; const k = Math.min(1, v.l) / (v.l || 1); c.ax = v.x * k; c.ay = v.y * k; } }
    else if (input.mouse.down) { const a = mouseAim(); c.hold = true; c.ax = a.ax; c.ay = a.ay; }
    if (input.fireQ) { const q = input.fireQ; input.fireQ = null; c.fire = true; if (q.auto) c.auto = true; else { c.ax = q.ax; c.ay = q.ay; } c.hold = false; }
    if (input.rollQ) { input.rollQ = false; c.roll = true; }
    if (input.supQ) { const q = input.supQ; input.supQ = null; c.sup = true; if (q.auto) c.sauto = true; else { c.sx = q.ax; c.sy = q.ay; } }
    else if (input.fireQ === null && false) { /* nothing */ }
    return c;
  }
  function aimUi() {
    if (!me || !me.alive) return null;
    if (input.P) { const v = stickVec(input.P); return input.P.maxD < J.dead ? { kind: 'super', auto: true } : { kind: 'super', ax: v.x * Math.min(1, v.l) / (v.l || 1), ay: v.y * Math.min(1, v.l) / (v.l || 1) }; }
    if (input.R && input.R.maxD >= J.dead) { const v = stickVec(input.R); if (v.l < J.cancelR) return null; const k = Math.min(1, v.l) / (v.l || 1); return { kind: 'shot', ax: v.x * k, ay: v.y * k }; }
    if (input.mouse.active && screen === 'match' && !('ontouchstart' in window)) { const a = mouseAim(); return { kind: 'shot', ax: a.ax, ay: a.ay }; }
    return null;
  }

  // ------------------------------------------------------------ the loop
  const SOUND = { hit: 1, roll: 1, teeter: 1, save: 1, fall: 1, crumble: 1, break: 1, chip: 1, dome: 1, deflect: 1, flash: 1, dazed: 1, wellThrow: 1, wellOn: 1, jump: 1, stomp: 1, rockLand: 1, land: 1 };
  function vol(e) { if (!follow || e.x == null) return 1; const d = Math.hypot(e.x - follow.x, e.y - follow.y); return Math.max(0, 1 - d / 150); }
  function tick() {
    const cmds = [];
    for (const f of g.fighters) { const b = f.alive ? brainOf(f) : null; cmds[f.id] = b ? Bots.think(g, f, b) : (f === me ? humanCmd() : G.NONE); }
    const wasSup = me ? me.sup : 0;
    G.step(g, cmds);
    for (const e of g.events) {
      Render.onEvent(e, g, me);
      if (screen === 'home') continue;
      if (SOUND[e.type]) Sfx.play(e.type === 'hit' && e.d > 40 ? 'smash' : e.type, e, vol(e));
      if (e.type === 'shot') Sfx.play(e.kind === 'bolt' ? 'bolt' : e.kind, e, vol(e));
      else if (e.type === 'bolt') Sfx.play('bolt', e, vol(e));
      else if (e.type === 'pickup' && e.id === (me && me.id)) Sfx.play(e.kind);
      flow(e);
    }
    if (me && me.alive && wasSup < F.superMax && me.sup >= F.superMax) Sfx.play('superReady');
  }
  function flow(e) {
    const f = e.id != null && e.id >= 0 ? g.fighters[e.id] : null;
    switch (e.type) {
      case 'go': banner('GO!'); Sfx.play('go'); break;
      case 'warn': banner(e.last ? 'THE WORLD IS ENDING!' : 'THE EDGE IS CRUMBLING!', 'stay away from the cracks', true); Sfx.play('warn'); break;
      case 'wave': if (e.boss) { banner(e.boss + '!', 'knock him into the sea', true); Sfx.play('warn'); } else { banner('WAVE ' + e.n + '/' + e.of, e.n === 1 ? 'knock the guards into the sea' : null); Sfx.play('go'); } break;
      case 'adds': feed('Reinforcements!', false); break;
      case 'spawn': if (e.boss) { Sfx.play('stomp'); } break;
      case 'clear': banner('LEVEL CLEAR!', g.story.falls ? null : 'not a single splash'); Sfx.play('win'); resultT = 1.9; break;
      case 'lost': outT = 1.0; break;
      case 'fall': {
        if (g.story) {
          if (f === me && g.story.hearts > 0) { banner('SPLASH!', '❤️'.repeat(g.story.hearts) + ' left · parachute incoming', true); Sfx.play('lost'); }
          else if (f !== me) { if (Math.random() < 0.5 || f.boss) feed((f.boss ? '👑 ' : '🦎 ') + f.name + ' sleeps with the fishes', true); if (f.boss) Sfx.play('ko'); }
          break;
        }
        const by = e.by >= 0 ? g.fighters[e.by] : null;
        feed(by ? `${by.name} ⇢ ${f.name}` : `${f.name} fell off`, (by && by === me) || f === me);
        if (by && by === me) Sfx.play('ko');
        if (f === me) { outT = 1.1; follow = (by && by.alive) ? by : nearestAlive(f); }
        else if (f === follow && screen === 'match' && (!me || !me.alive)) follow = nearestAlive(f);
        break;
      }
      case 'respawn': if (f === me) { follow = me; Sfx.play('revive'); banner('BACK IN!'); } break;
      case 'win': {
        if (me && e.id === me.id) { banner(kind === 'duel' ? 'YOU WIN THE DUEL!' : '#1 LAST ONE ON EARTH!'); Sfx.play('win'); }
        else if (me && me.alive === false && !outShown) { /* out screen will show */ }
        resultT = 2.4;
        if (e.id >= 0) follow = g.fighters[e.id];
        break;
      }
    }
  }
  const nearestAlive = (f) => { let b = null, bd = 1e9; for (const o of g.fighters) if (o.alive) { const d = Math.hypot(o.x - f.x, o.y - f.y); if (d < bd) { bd = d; b = o; } } return b || f; };

  let acc = 0, last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (!FE.paused && !portrait && !adOn) run(dt);
    draw(dt);
    requestAnimationFrame(frame);
  }
  function run(dt) {
    let sdt = dt;
    if (Render.hitstop > 0) { const k = Math.min(Render.hitstop, sdt); Render.hitstop -= k; sdt -= k * 0.85; }
    acc += sdt;
    let n = 0;
    while (acc >= C.dt && n < 8) { acc -= C.dt; tick(); n++; }
    if (n >= 8) acc = 0;
    timers(dt);
  }
  function timers(dt) {
    if (screen === 'home') {
      demoFollowT -= dt;
      if (g.phase === 'over' && g.overT > 2.5) newDemo();
      else if (g.story) follow = g.fighters[0];
      else if (!follow.alive && demoFollowT <= 0) { follow = nearestAlive(follow); demoFollowT = 1.5; }
    }
    if (screen === 'match') {
      if (outT > 0 && (outT -= dt) <= 0) showOut();
      if (resultT > 0 && (resultT -= dt) <= 0) showResult();
    }
  }
  FE.advance = (sec) => { const n = Math.round(sec / C.dt); for (let i = 0; i < n; i++) { tick(); timers(C.dt); } draw(Math.min(0.1, sec)); };
  function draw(dt) {
    const aim = screen === 'match' ? aimUi() : null;
    let lean = null;
    if (aim && aim.ax != null) lean = { x: aim.ax, y: aim.ay };
    // no camera lean while walking: it made the view swim
    Render.draw(g, dt, { me: screen === 'home' ? null : me, follow, aim, lean });
    if (screen === 'match') hud();
  }

  // ------------------------------------------------------------ hud
  let lastAlive = -1, lastKos = -1;
  let lastStory = '', lastBoss = '';
  function hud() {
    if (g.story) {
      const S = g.story, L = S.L; let foes = S.pending.length; for (const f of g.fighters) if (f.team !== 0 && f.alive) foes++;
      const a = 'LV ' + L.n + ' · ' + (L.boss ? 'BOSS' : 'WAVE ' + Math.max(1, S.wave) + '/' + L.waves.length), b = '❤️'.repeat(Math.max(0, S.hearts)) + '  🦎 ' + foes;
      if (a + b !== lastStory) { lastStory = a + b; $('hAlive').textContent = a; $('hKos').textContent = b; }
      const boss = Render.bossOf(g), bt = boss && boss.alive ? boss.name + '|' + Math.round(boss.pct) : '';
      if (bt !== lastBoss) {
        lastBoss = bt; $('bossBar').classList.toggle('hidden', !bt);
        if (bt) { $('bossName').textContent = boss.name; $('bossPct').textContent = Math.round(boss.pct) + '%'; $('bossPct').style.color = Render.pctCol(boss.pct); }
      }
    } else hudArena();
    hudControls();
  }
  function hudArena() {
    $('bossBar').classList.add('hidden');
    if (g.alive !== lastAlive) { lastAlive = g.alive; $('hAlive').textContent = (kind === 'duel' ? '⚔️ ' : '👤 ') + g.alive + ' LEFT'; $('hAlive').classList.remove('pop'); void $('hAlive').offsetWidth; $('hAlive').classList.add('pop'); }
    if (me && me.kos !== lastKos) { lastKos = me.kos; $('hKos').textContent = '🥊 ' + me.kos; }
  }
  function hudControls() {
    const live = me && me.alive;
    $('supBtn').classList.toggle('hidden', !live); $('rollBtn').classList.toggle('hidden', !live);
    if (live) {
      $('supBtn').style.setProperty('--p', Math.round(me.sup / F.superMax * 100) + '%');
      $('supBtn').classList.toggle('ready', me.sup >= F.superMax);
      $('rollBtn').classList.toggle('cd', me.rollCd > 0);
    }
    stickEl('stickL', input.L, true); stickEl('stickR', input.R || input.P, false);
  }
  function stickEl(id, s, follow) {
    const el = $(id);
    if (!s || screen !== 'match') { el.classList.add('hidden'); return; }
    el.classList.remove('hidden');
    const v = stickVec(s, follow), k = Math.min(1, v.l) / (v.l || 1);
    el.style.left = s.ox + 'px'; el.style.top = s.oy + 'px';
    el.firstChild.style.transform = `translate(${v.x * k * J.stickR}px, ${v.y * k * J.stickR}px)`;
    el.classList.toggle('cancel', !follow && s.maxD >= J.dead && v.l < J.cancelR);
  }
  let bannerT = 0;
  function banner(txt, sub, red) {
    const b = $('banner'); b.innerHTML = txt + (sub ? `<small>${sub}</small>` : '');
    b.classList.remove('hidden', 'go', 'red'); void b.offsetWidth; b.classList.add('go'); if (red) b.classList.add('red');
    clearTimeout(bannerT); bannerT = setTimeout(() => b.classList.add('hidden'), 2300);
  }
  function feed(txt, mine) {
    const d = document.createElement('div'); d.textContent = txt; if (mine) d.className = 'me';
    $('feed').prepend(d); while ($('feed').children.length > 4) $('feed').lastChild.remove();
    setTimeout(() => d.remove(), 4500);
  }

  // ------------------------------------------------------------ screens
  function show(id) {
    for (const s of ['home', 'out', 'result']) $(s).classList.toggle('hidden', s !== id);
    if (id) { $('hint').classList.add('hidden'); $('banner').classList.add('hidden'); }
  }
  function goHome() {
    screen = 'home'; tryHero = null; show('home');
    $('hud').classList.add('hidden'); $('hint').classList.add('hidden'); document.body.classList.remove('playing');
    $('feed').innerHTML = '';
    newDemo(); homeUi();
  }
  function startMatch(k) {
    kind = k; screen = 'match'; paraUsed = false; reviveUsed = false; outShown = false; resultT = -1; outT = -1; banked = null; lastAlive = -1; lastKos = -1; lastStory = ''; lastBoss = '';
    input.L = input.R = input.P = null; input.fireQ = input.supQ = null; input.rollQ = false;
    makeMatch((Math.random() * 1e9) | 0, k, true);
    boost = 0; $('bossBar').classList.add('hidden');
    show(null); $('hud').classList.remove('hidden'); document.body.classList.add('playing');
    $('hint').classList.toggle('hidden', save.matches >= 2);
    if (save.matches < 2) setTimeout(() => $('hint').classList.add('hidden'), 9000);
    $('feed').innerHTML = '';
  }
  function showOut() {
    if (screen !== 'match' || outShown || (me && me.alive)) return;
    outShown = true;
    if (g.story) {
      const S = g.story, L = S.L; let foes = S.pending.length; for (const f of g.fighters) if (f.team !== 0 && f.alive) foes++;
      $('outTitle').textContent = 'SPLASHED!';
      $('outBy').textContent = 'The guards threw you in the sea at ' + Math.round(me.pct) + '%';
      $('outPlace').textContent = 'LV ' + L.n + ' ' + L.name + ' · ' + foes + ' guard' + (foes === 1 ? '' : 's') + ' left';
      $('paraBtn').textContent = '📺 Keep going (+1 ❤️)'; $('paraBtn').classList.toggle('hidden', reviveUsed);
      $('outNext').textContent = 'TRY AGAIN'; $('watchBtn').textContent = 'Home'; $('watchBtn').classList.remove('hidden');
      show('out'); Sfx.play('lost');
      return;
    }
    $('outTitle').textContent = 'OFF THE EDGE!'; $('paraBtn').textContent = '📺 Parachute back in'; $('outNext').textContent = 'CONTINUE'; $('watchBtn').textContent = 'Watch the rest';
    const by = me.lastBy >= 0 && g.t - me.lastHitT < F.creditTime + 1.5 ? g.fighters[me.lastBy] : null;
    $('outBy').textContent = by ? `Knocked off by ${by.name} (${by.H.name}) at ${Math.round(me.pct)}%` : `You fell off at ${Math.round(me.pct)}%`;
    $('outPlace').textContent = `#${me.place} of ${g.fighters.length}`;
    const canPara = kind === 'royale' && !paraUsed && g.phase === 'play' && g.alive >= C.ads.parachuteMinAlive;
    $('paraBtn').classList.toggle('hidden', !canPara);
    $('watchBtn').classList.toggle('hidden', g.phase !== 'play');
    show('out'); Sfx.play('lost');
  }
  function showResult() {
    if (screen !== 'match') return;
    if (g.story) return showStoryResult();
    screen = 'result';
    $('againBtn').textContent = 'PLAY AGAIN';
    const place = me.place || 1, win = place === 1;
    const coins = kind === 'duel' ? (win ? C.rewards.duelWin : C.rewards.duelLoss) + me.kos * C.rewards.ko
      : (C.rewards.place.find(([p]) => place <= p) || [0, 5])[1] + me.kos * C.rewards.ko;
    let tro = kind === 'duel' ? (win ? 10 : -5) : (C.trophies.place.find(([p]) => place <= p) || [0, -6])[1] + me.kos * C.trophies.ko;
    if (tro < 0 && save.trophies < C.trophies.freeBelow) tro = 0;
    save.coins += coins; save.trophies = Math.max(0, save.trophies + tro); save.matches++; persist();
    banked = { coins, tripled: false };
    $('resTitle').textContent = kind === 'duel' ? (win ? 'DUEL WON' : 'DUEL LOST') : 'YOU PLACED';
    $('resPlace').textContent = kind === 'duel' ? (win ? '🏆' : '💫') : '#' + place;
    $('resPlace').style.color = win ? '#ffd23f' : '#ffffff';
    $('resStats').innerHTML = `<div>${me.kos}<small>KOs</small></div><div>${Math.round(me.dealt)}%<small>DAMAGE DEALT</small></div><div>${me.hits ? Math.round(me.hits / Math.max(1, me.shots) * 100) : 0}%<small>HITS / SHOT</small></div>`;
    $('resCoins').textContent = '🪙 +' + coins;
    $('resTro').textContent = (tro >= 0 ? '🌍 +' : '🌍 ') + tro + '  ·  ' + save.trophies;
    $('tripleBtn').classList.remove('hidden');
    show('result'); $('hud').classList.add('hidden'); document.body.classList.remove('playing');
    if (win) Sfx.play('coin');
  }

  function showStoryResult() {
    screen = 'result';
    const S = g.story, L = S.L, Rw = C.story.rewards, quick = g.t <= L.par, stars = 1 + (S.falls === 0 ? 1 : 0) + (quick ? 1 : 0);
    const coins = Rw.clear + Rw.perLevel * L.n + (L.boss ? Rw.boss : 0) + me.kos * Rw.ko + stars * Rw.star;
    save.coins += coins; save.matches++;
    save.level = Math.max(save.level, L.n + 1); save.stars[L.n] = Math.max(save.stars[L.n] || 0, stars); selLevel = L.n + 1;
    persist();
    banked = { coins, tripled: false };
    $('resTitle').textContent = 'LEVEL ' + L.n + ' CLEAR!';
    $('resPlace').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars); $('resPlace').style.color = '#ffd23f';
    const tm = Math.round(g.t);
    $('resStats').innerHTML = '<div>' + me.kos + '<small>SPLASHED</small></div><div>' + Math.floor(tm / 60) + ':' + String(tm % 60).padStart(2, '0') + '<small>' + (quick ? '★ ' : '') + 'PAR ' + L.par + 's</small></div><div>' + (S.falls ? S.falls : '★ 0') + '<small>FALLS</small></div>';
    $('resCoins').textContent = '🪙 +' + coins;
    const nx = G.storyLevel(L.n + 1);
    $('resTro').textContent = 'NEXT: LV ' + nx.n + ' · ' + nx.name + (nx.boss ? ' (BOSS)' : '');
    $('againBtn').textContent = 'NEXT LEVEL';
    $('tripleBtn').classList.remove('hidden');
    show('result'); $('hud').classList.add('hidden'); document.body.classList.remove('playing');
    Sfx.play('coin');
  }

  // ------------------------------------------------------------ home: the level track
  function trackUi() {
    const box = $('track'); box.innerHTML = '';
    const n0 = Math.floor((selLevel - 1) / 12) * 12;
    for (let i = 1; i <= 12; i++) {
      const n = n0 + i, L = G.storyLevel(n), el = document.createElement('button'), done = n < save.level, open = n <= save.level;
      el.className = 'dot' + (done ? ' done' : '') + (n === selLevel ? ' sel' : '') + (open ? '' : ' locked') + (L.boss ? ' boss' : '');
      el.innerHTML = L.boss ? (L.boss === 'zorp' ? '👽' : L.boss === 'king' ? '👑' : '🦎') : (done ? '★'.repeat(save.stars[n] || 1) : String(n));
      if (open) el.addEventListener('click', () => { Sfx.play('tap'); selLevel = n; trackUi(); });
      box.appendChild(el);
    }
    const L = G.storyLevel(selLevel);
    $('levelName').textContent = 'LEVEL ' + selLevel + ' · ' + L.name + (L.loop ? ' +' + L.loop : '');
    $('boostOn').classList.toggle('hidden', !boost);
  }

  // ------------------------------------------------------------ home: heroes
  function homeUi() {
    $('homeCoins').textContent = save.coins; $('homeRank').textContent = '🌍 ' + save.trophies;
    trackUi();
    const box = $('heroes'); box.innerHTML = '';
    for (const h of C.heroOrder) {
      const H = C.heroes[h], owned = !!save.owned[h], el = document.createElement('button');
      el.className = 'hero' + (save.hero === h && !tryHero ? ' sel' : '') + (tryHero === h ? ' try sel' : '') + (owned ? '' : ' locked');
      const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
      el.appendChild(cv);
      el.insertAdjacentHTML('beforeend', `<b>${H.name}</b><small>${H.tag}</small>` + (owned ? '' : `<div class="lock">🔒<i>${C.unlock[h]} 🪙</i><u>📺 try</u></div>`));
      el.addEventListener('click', () => heroTap(h));
      box.appendChild(el);
      heroPortrait(cv, h);
    }
  }
  function heroPortrait(cv, h) {
    const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, 64, 64);
    const s = Render.heroSprite(h, Math.PI / 2 + 0.35, 0), k = Math.max(2, Math.floor(60 / s.can.height));
    x.drawImage(s.can, Math.round(32 - s.ox * k), Math.round(58 - s.oy * k), s.can.width * k, s.can.height * k);
  }
  function heroTap(h) {
    Sfx.unlock();
    if (save.owned[h]) { save.hero = h; tryHero = null; persist(); Sfx.play('tap'); homeUi(); return; }
    if (save.coins >= C.unlock[h]) { save.coins -= C.unlock[h]; save.owned[h] = true; save.hero = h; tryHero = null; persist(); Sfx.play('buy'); homeUi(); return; }
    ad(`Play ${C.heroes[h].name} this match`, () => { tryHero = h; homeUi(); });
  }

  // ------------------------------------------------------------ simulated rewarded ads
  let adOn = false;
  function ad(label, done) {
    adOn = true; $('ad').classList.remove('hidden'); $('adReward').textContent = label;
    let n = C.ads.duration; $('adCountdown').textContent = n;
    const iv = setInterval(() => { n--; $('adCountdown').textContent = n; if (n <= 0) { clearInterval(iv); $('ad').classList.add('hidden'); adOn = false; last = performance.now(); done(); } }, 1000);
  }

  // ------------------------------------------------------------ buttons
  function phoneFullscreen() {
    if (qs.has('nofs') || !matchMedia('(pointer: coarse)').matches || document.fullscreenElement) return;
    const el = document.documentElement;
    if (el.requestFullscreen) el.requestFullscreen({ navigationUI: 'hide' }).then(() => window.screen.orientation && window.screen.orientation.lock ? window.screen.orientation.lock('landscape') : null).catch(() => {});
  }
  $('playBtn').addEventListener('click', () => { Sfx.unlock(); Sfx.play('tap'); phoneFullscreen(); startMatch('story'); });
  $('arenaBtn').addEventListener('click', () => { Sfx.unlock(); Sfx.play('tap'); phoneFullscreen(); startMatch('royale'); });
  $('boostBtn').addEventListener('click', () => { Sfx.unlock(); if (boost) return; ad('+1 ❤️ next level', () => { boost = 1; trackUi(); }); });
  $('duelBtn').addEventListener('click', () => { Sfx.unlock(); Sfx.play('tap'); phoneFullscreen(); startMatch('duel'); });
  $('paraBtn').addEventListener('click', () => {
    if (g.story) { ad('Keep going', () => { if (G.storyRevive(g)) { reviveUsed = true; outShown = false; outT = -1; follow = me; Sfx.play('revive'); banner('BACK IN!'); show(null); $('hud').classList.remove('hidden'); document.body.classList.add('playing'); } }); return; }
    ad('Parachute back in', () => {
      if (g.phase === 'play' && g.alive >= 2 && G.respawn(g, me.id)) { paraUsed = true; outShown = false; outT = -1; follow = me; Sfx.play('revive'); banner('BACK IN!'); show(null); $('hud').classList.remove('hidden'); document.body.classList.add('playing'); }
      else showResult();
    });
  });
  $('outNext').addEventListener('click', () => { Sfx.play('tap'); if (g.story) { startMatch('story'); return; } show(null); showResult(); });
  $('watchBtn').addEventListener('click', () => { Sfx.play('tap'); if (g.story) { goHome(); return; } show(null); });
  $('tripleBtn').addEventListener('click', () => ad('x3 coins', () => { if (banked && !banked.tripled) { banked.tripled = true; save.coins += banked.coins * 2; persist(); $('resCoins').textContent = '🪙 +' + banked.coins * 3; Sfx.play('coin'); } $('tripleBtn').classList.add('hidden'); }));
  $('againBtn').addEventListener('click', () => { Sfx.play('tap'); startMatch(kind); });
  $('resHome').addEventListener('click', () => { Sfx.play('tap'); goHome(); });
  $('muteBtn').addEventListener('click', () => { save.muted = !save.muted; Sfx.setMuted(save.muted); $('muteBtn').textContent = save.muted ? '🔇' : '🔊'; persist(); });
  $('muteBtn').textContent = save.muted ? '🔇' : '🔊';

  FE.startMatch = startMatch; FE.goHome = goHome; FE.showResult = () => showResult(); FE.setLevel = n => { selLevel = n; };
  goHome();
  requestAnimationFrame(frame);
})();
