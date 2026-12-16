// ============================================================================
// THE RABBIT HOLE: browser glue. Input (floating stick + buttons, keyboard), the
// fixed-step loop, the HUD, dialogue, the computer (the Burrow), the evidence board,
// menus (journal, items, map, settings), lockpick + keypad, item cards, the ending,
// save/load and simulated rewarded ads.
// Debug handle: window.RH (RH.paused, RH.advance(sec), RH.g, RH.warp(map, spawn), RH.autopilot).
// ============================================================================
(function () {
  'use strict';
  const C = CONFIG, D = DATA, G = Game, $ = id => document.getElementById(id);
  const qs = new URLSearchParams(location.search), ANY = qs.has('anyorient');
  const canvas = $('game');
  Render.init(canvas);

  // ------------------------------------------------------------ settings + save
  const SKEY = 'rabbithole.save.v1', OKEY = 'rabbithole.settings.v1';
  const settings = { sound: true, shake: true, lefty: false, fastText: false, haptics: true, btnSize: 1, guide: true, smooth: true, admin: false, minimap: false };
  try { Object.assign(settings, JSON.parse(localStorage.getItem(OKEY) || '{}')); } catch (e) { /* private mode */ }
  if (new URLSearchParams(location.search).has('admin')) settings.admin = true;
  window.RH_SETTINGS = settings;
  const saveSettings = () => { try { localStorage.setItem(OKEY, JSON.stringify(settings)); } catch (e) { /* ignore */ } };
  if (!settings.mmOff1) { settings.minimap = false; settings.mmOff1 = true; saveSettings(); }   // it used to start on: turn it off once (SETTINGS > MINIMAP brings it back)
  const readSave = () => { try { return localStorage.getItem(SKEY); } catch (e) { return null; } };
  const writeSave = () => { if (!g || screen !== 'play' || RH.autopilot) return; try { localStorage.setItem(SKEY, G.save(g)); } catch (e) { /* ignore */ } };
  Sfx.setMuted(!settings.sound);
  document.body.classList.toggle('lefty', settings.lefty);
  // the touch buttons: the size you picked in Settings, and a fifth smaller on a phone (index.html: the compact HUD)
  const applyPad = () => document.documentElement.style.setProperty('--bs', String((settings.btnSize || 1) * (matchMedia('(max-height: 500px), (max-width: 600px)').matches ? 0.8 : 1)));
  applyPad(); addEventListener('resize', applyPad);
  const TOUCH = ('ontouchstart' in window) || (window.matchMedia && matchMedia('(pointer: coarse)').matches);
  let kbdMode = false;
  const setKbd = on => { if (kbdMode === on) return; kbdMode = on; document.body.classList.toggle('kbd', on); };
  setKbd(!TOUCH);

  // ------------------------------------------------------------ state
  let g = null, screen = 'title', bot = null, modal = null, titleG = null, titleT = 0, downT = -1, chapterShown = false;
  const RH = window.RH = { paused: false, autopilot: qs.has('autopilot'), get g() { return g; } };
  const seed = () => (Math.random() * 1e9) | 0;

  // ------------------------------------------------------------ orientation
  let portrait = false;
  function onResize() { Render.resize(); portrait = !ANY && innerHeight > innerWidth; $('rotate').classList.toggle('hidden', !portrait); }
  addEventListener('resize', onResize); addEventListener('orientationchange', () => setTimeout(onResize, 120));
  onResize();

  // ------------------------------------------------------------ input
  const J = C.input, input = { stick: null, aim: null, mouse: null, mouseFire: false, keys: {}, atkQ: false, held: false, rollQ: false, itemQ: false, actQ: false };
  // with a gun in your hand the other side of the screen is a second stick: it only appears where you press, you drag to aim,
  // and it keeps firing while you hold it. On a PC the gun points at the mouse while you hold the button.
  const gunHeld = () => !!(g && G.weaponOf(g).gun);
  const playing = () => screen === 'play' && !modal && g && !g.p.down;
  canvas.addEventListener('pointerdown', (e) => {
    Sfx.unlock();
    if (e.pointerType === 'touch' || e.pointerType === 'pen') setKbd(false);
    else if (kbdMode && e.button === 0 && playing() && modal !== 'dlg') { press('atk'); input.mouseFire = true; const up = () => { input.held = false; input.mouseFire = false; removeEventListener('pointerup', up); }; addEventListener('pointerup', up); return; }   // PC: click to swing (hold to charge)
    if (modal === 'dlg') { advanceDlg(); return; }
    if (playing() && gunHeld() && !input.aim) { const sd = e.clientX / innerWidth; if (settings.lefty ? sd < 0.4 : sd > 0.6) { input.aim = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY }; try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic */ } return; } }
    if (!playing() || input.stick) return;
    const side = e.clientX / innerWidth; if (settings.lefty ? side < 0.4 : side > 0.6) return;
    input.stick = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY };
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic */ }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!input.stick && playing() && e.pointerType !== 'mouse' && (e.buttons & 1 || e.pressure > 0)) {   // a thumb still down after a popup: pick it straight back up
      const side = e.clientX / innerWidth;
      if (!(settings.lefty ? side < 0.4 : side > 0.6)) { input.stick = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY }; try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic */ } }
    }
  });
  canvas.addEventListener('pointermove', (e) => { const s = input.stick; if (s && s.id === e.pointerId) { s.x = e.clientX; s.y = e.clientY; const dx = s.x - s.ox, dy = s.y - s.oy, l = Math.hypot(dx, dy); if (l > J.stickR) { s.ox += dx / l * (l - J.stickR); s.oy += dy / l * (l - J.stickR); } } });
  canvas.addEventListener('pointermove', (e) => { const a = input.aim; if (a && a.id === e.pointerId) { a.x = e.clientX; a.y = e.clientY; } if (e.pointerType === 'mouse') input.mouse = { x: e.clientX, y: e.clientY }; });
  const endStick = (e) => { if (input.stick && input.stick.id === e.pointerId) input.stick = null; if (input.aim && input.aim.id === e.pointerId) input.aim = null; };
  canvas.addEventListener('pointerup', endStick); canvas.addEventListener('pointercancel', endStick);
  window.addEventListener('pointerup', endStick);
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  let actMode = 'atk';
  const USE_ICON = { TALK: '💬', READ: '📖', LOOK: '👁', CHECK: '👁', OPEN: '📦', PRY: '🔧', DIG: '⛏', CLIMB: '⇡', ENTER: '🚪', DESCEND: '⇣', USE: '✋', TAKE: '✋', BUY: '$', SIT: '🛋', SLEEP: '💤' };
  // popups with one obvious button: SPACE / J / ENTER / gamepad A press it
  const OKB = { get: () => $('get').querySelector('.btn'), chapter: () => $('chX'), pick: () => $('pickGo'), wardrobe: () => $('wdDone'), closed: () => $('clX') };
  function press(kind) {
    Sfx.unlock();
    if (OKB[modal]) { OKB[modal]().click(); return; }
    if (modal === 'dlg') { advanceDlg(); return; }
    if (modal === 'read') { advanceRead(); return; }
    if (!playing()) return;
    if (kind === 'act') { if (actMode === 'act') input.actQ = true; else { input.atkQ = true; input.held = true; } }   // keys / pad: one button, by context
    else if (kind === 'atk') { input.atkQ = true; input.held = true; }
    else if (kind === 'use') input.actQ = true;
    else if (kind === 'roll') input.rollQ = true;
    else if (kind === 'item') input.itemQ = true;
    else if (kind === 'swap') { if (G.cycleWeapon(g)) flush(); }
  }
  const btn = (id, kind) => {
    const el = $(id);
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); el.classList.add('on'); if (settings.haptics && navigator.vibrate) try { navigator.vibrate(kind === 'atk' ? 10 : 6); } catch (err) { /* no haptics */ } press(kind); try { el.setPointerCapture(e.pointerId); } catch (err) { /* synthetic */ } });
    const up = () => { el.classList.remove('on'); if (kind === 'act' || kind === 'atk') input.held = false; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  };
  btn('actBtn', 'atk'); btn('useBtn', 'use'); btn('rollBtn', 'roll'); btn('camBtn', 'item'); btn('wpnBtn', 'swap');
  $('phoneBtn').addEventListener('pointerdown', (e) => e.stopPropagation());
  $('phoneBtn').addEventListener('click', () => { Sfx.unlock(); openPhone(); });
  addEventListener('keydown', (e) => {
    if (e.target && e.target.tagName === 'INPUT') { if (e.code === 'Escape') e.target.blur(); return; }   // typing in a search box
    if (!e.repeat && !e.metaKey && !e.ctrlKey) setKbd(true);
    if (e.repeat) { input.keys[e.code] = true; return; }
    input.keys[e.code] = true; Sfx.unlock();
    if (modal === 'dlg' && ['Space', 'Enter', 'KeyJ', 'KeyE'].includes(e.code)) { advanceDlg(); e.preventDefault(); return; }
    if (modal === 'read' && ['Space', 'Enter', 'KeyJ', 'KeyE', 'Escape'].includes(e.code)) { advanceRead(); e.preventDefault(); return; }
    if (OKB[modal] && ['Space', 'Enter', 'KeyJ', 'KeyE', 'KeyF'].includes(e.code)) { e.preventDefault(); OKB[modal]().click(); return; }
    if ((modal === 'get' || modal === 'chapter' || modal === 'wardrobe' || modal === 'closed') && e.code === 'Escape') { OKB[modal]().click(); return; }
    if (modal === 'phone' && (e.code === 'KeyP' || e.code === 'KeyC')) { closePhone(); return; }
    if (appOn && (e.code === 'KeyP' || e.code === 'KeyC' || (e.code === 'KeyM' && appOn === 'map') || (e.code === 'KeyT' && appOn === 'tasks'))) { putAway(); return; }
    if (modal && e.code === 'Escape') { closeTop(); return; }
    if (!playing()) return;
    if (e.code === 'Space' || e.code === 'KeyJ') { press('act'); e.preventDefault(); }
    if (e.code === 'Enter' || e.code === 'KeyF') { input.actQ = true; }
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyK') press('roll');
    if (e.code === 'KeyL' || e.code === 'KeyE') press('item');
    if (e.code === 'KeyQ' || e.code === 'KeyI') press('swap');
    if (e.code === 'KeyT') openApp('tasks');
    if (e.code === 'KeyM') openApp('map');
    if (e.code === 'KeyP' || e.code === 'KeyC') openPhone();
    if (/^Digit[1-9]$/.test(e.code) && playing()) { const w = C.weaponOrder.filter(id => g.st.items[id])[+e.code.slice(5) - 1]; if (w && G.equip(g, w)) flush(); }
    if (e.code === 'Escape' || e.code === 'Tab') { e.preventDefault(); openPhone(); }
  });
  { let wheelT = 0; addEventListener('wheel', () => { const now = Date.now(); if (playing() && now - wheelT > 160) { wheelT = now; press('swap'); } }, { passive: true }); }
  addEventListener('keyup', (e) => { input.keys[e.code] = false; if (e.code === 'Space' || e.code === 'KeyJ') input.held = false; });
  // gamepad: stick / d-pad move, A = action, B = roll, X = camera, Y = swap weapon, Start = menu
  const pad0 = { b: [], held: false };
  function pollPad() {
    const gp = navigator.getGamepads ? Array.from(navigator.getGamepads()).find(x => x) : null; if (!gp) return null;
    const b = i => !!(gp.buttons[i] && gp.buttons[i].pressed), was = i => !!pad0.b[i], down = i => b(i) && !was(i);
    if (gp.buttons.some(x => x.pressed) || Math.hypot(gp.axes[0] || 0, gp.axes[1] || 0) > 0.4) setKbd(true);
    if (down(0)) press('act'); if (down(1)) press('roll'); if (down(2)) press('item');
    if (down(3)) press('swap');
    if (down(8) && playing()) openApp('tasks');
    if (down(9) && playing()) openPhone(); else if (down(9) && (modal === 'phone' || appOn)) putAway();
    if (!b(0) && pad0.held) input.held = false; pad0.held = b(0);
    pad0.b = gp.buttons.map(x => x.pressed);
    let mx = gp.axes[0] || 0, my = gp.axes[1] || 0; if (Math.hypot(mx, my) < 0.25) { mx = 0; my = 0; }
    mx += (b(15) ? 1 : 0) - (b(14) ? 1 : 0); my += (b(13) ? 1 : 0) - (b(12) ? 1 : 0);
    return { mx, my };
  }
  function humanCmd() {
    const c = { mx: 0, my: 0, atk: false, held: input.held, roll: false, item: false, act: false };
    const s = input.stick, gp = input.pad;
    if (s) { const dx = s.x - s.ox, dy = s.y - s.oy, l = Math.hypot(dx, dy); if (l > J.dead) { const k = Math.min(1, l / (J.stickR * 0.75)) / l; c.mx = dx * k; c.my = dy * k; } }
    else if (gp && (gp.mx || gp.my)) { c.mx = gp.mx; c.my = gp.my; }
    else { const K = input.keys; c.mx = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0); c.my = (K.KeyS || K.ArrowDown ? 1 : 0) - (K.KeyW || K.ArrowUp ? 1 : 0); }
    if (input.atkQ) { c.atk = true; input.atkQ = false; }
    if (gunHeld()) {                                   // a gun: aim with the second stick, or the mouse, or just the way you face
      const am = input.aim;
      if (am) { const dx = am.x - am.ox, dy = am.y - am.oy; if (Math.hypot(dx, dy) > J.dead) { c.ax = dx; c.ay = dy; c.fire = true; } }
      else if (input.mouseFire && input.mouse) { const q = Render.worldToScreen(g.p.x, g.p.y); c.ax = input.mouse.x - q.x; c.ay = input.mouse.y - q.y; c.fire = true; }
      else if (input.held) c.fire = true;
    } else input.aim = null;
    if (input.rollQ) { c.roll = true; input.rollQ = false; }
    if (input.itemQ) { c.item = true; input.itemQ = false; }
    if (input.actQ) { c.act = true; input.actQ = false; }
    return c;
  }

  // how many things in the world can be read or looked at (for the journal)
  const EXAMINABLE = (() => { let n = 0; for (const id in D.maps) for (const o of D.maps[id].objs) { const K = (D.kindReads || {})[o.kind]; if ((o.k === 'prop' && (o.read || (!o.act && K && (!K.only || K.only === id))))) n++; } return n; })();

  // ------------------------------------------------------------ the loop
  let acc = 0, last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    input.pad = pollPad();
    if (!RH.paused && !portrait && screen === 'play' && !modal) run(dt);
    timers(dt);
    draw(dt);
    requestAnimationFrame(frame);
  }
  function run(dt) {
    let sdt = dt;
    if (Render.hitstop > 0) { const k = Math.min(Render.hitstop, sdt); Render.hitstop -= k; sdt -= k * 0.85; }
    acc += sdt; let n = 0;
    while (acc >= C.dt && n < 8 && !modal) { acc -= C.dt; tick(); n++; }
    if (n >= 8) acc = 0;
  }
  // where everything was before this step: the screen draws between two steps, so motion is smooth above 60 frames a second
  const keep = o => { o._px = o.x; o._py = o.y; };
  function tick() {
    keep(g.p); for (const f of g.foes) keep(f); for (const s of g.shots) keep(s);
    const cmd = RH.autopilot ? Bots.think(g, bot) : humanCmd();
    G.step(g, cmd);
    doorBump(cmd);
    flush();
    pumpUI();
  }
  // walking into a shut door says what opens it, the phone's RIGHT HERE tip in the world (once a door, again after a while):
  // a player leaned on the WAVE 9 control room gate with no idea it wanted three camera flashes
  let bumpT = 0, bumpO = null; const bumpSaid = {};
  const plain = h => { const t = document.createElement('textarea'); t.innerHTML = h; return t.value; };
  function doorBump(cmd) {
    const p = g.p, m = Math.hypot(cmd.mx, cmd.my); let hit = null;
    if (m > 0.5) for (const o of g.objs) {
      if (o.k !== 'door' || o.open || !o.live) continue;
      const bx = Math.max(o.x - o.w / 2, Math.min(p.x, o.x + o.w / 2)), by = Math.max(o.y - o.h / 2, Math.min(p.y, o.y + o.h / 2)), dx = bx - p.x, dy = by - p.y, d = Math.hypot(dx, dy);
      if (d < p.r + 3 && (d < 0.5 || (dx * cmd.mx + dy * cmd.my) / (d * m) > 0.5) && G.sameLevel(g, o, p)) { hit = o; break; }
    }
    if (hit !== bumpO) { bumpO = hit; bumpT = 0; }
    if (!hit || (bumpT += C.dt) < 0.45) return;
    const k = g.mapId + '/' + hit.id, now = performance.now() / 1000;
    if (bumpSaid[k] != null && now - bumpSaid[k] < 15) return;
    bumpSaid[k] = now;
    const w = doorWhy(hit); if (w) toast(plain(w[2]), 'big');
  }
  // events: drawing, sound and the UI flow (also after UI calls that change the game)
  function flush() { for (const e of g.events) { Render.onEvent(e, g); sound(e); flow(e); } g.events.length = 0; hadBat = !!g.st.items.bat; }
  // ---- the wardrobe (the bedroom closet, once the bat is out of it): a shirt, trousers, a haircut. Looks only; kept in the save
  let hadBat = false, wardrobeNext = false;
  const applyLook = () => { if (g && Render.setHeroLook) Render.setHeroLook(g.st.look || {}); };
  function openWardrobe() {
    if (!g || !Render.LOOK) return;
    const L = Render.LOOK, look = g.st.look = Object.assign({ top: 0, legs: 0, hair: 0 }, g.st.look || {}), rows = $('wardrobe').querySelector('.wdrows'), pv = $('wardrobe').querySelector('canvas');
    const paint = () => { applyLook(); const c = Render.portrait('hero', 40), x = pv.getContext('2d'); x.clearRect(0, 0, 40, 40); x.drawImage(c, 0, 0); };
    const row = (label, key, list, swatch) => {
      const el = document.createElement('div'); el.className = 'wdrow'; el.innerHTML = '<b>' + label + '</b>';
      list.forEach(([name, v], i) => {
        const b = document.createElement('button'); b.title = name;
        if (swatch) { b.className = 'sw' + (look[key] === i ? ' on' : ''); b.style.background = 'rgb(' + v.join(',') + ')'; } else { b.className = 'btn ghost small hb' + (look[key] === i ? ' on' : ''); b.textContent = name; }
        b.addEventListener('click', () => { look[key] = i; Sfx.play('tap'); el.querySelectorAll('button').forEach((o, j) => o.classList.toggle('on', j === i)); paint(); });
        el.appendChild(b);
      });
      rows.appendChild(el);
    };
    rows.innerHTML = ''; row('SHIRT', 'top', L.tops, true); row('TROUSERS', 'legs', L.legs, true); row('HAIR', 'hair', L.hair, false);
    paint(); setModal('wardrobe'); $('wardrobe').classList.remove('hidden');
  }
  $('wdDone').addEventListener('click', () => { $('wardrobe').classList.add('hidden'); closeModal(); writeSave(); });
  function timers(dt) {
    if (downT > 0 && (downT -= dt) <= 0) { downT = -1; openDown(); }
    titleT += dt;
  }
  RH.doorWhy = (o) => doorWhy(o);   // (what a shut door says: for checking every door from the console)
  G.whyLocked = (o) => { const w = doorWhy(o); return w ? plain(w[2]) : null; };   // a locked door's USE says where its key is
  RH.advance = (sec) => { const n = Math.round(sec / C.dt); for (let i = 0; i < n && !modal; i++) tick(); draw(Math.min(0.1, sec)); };
  RH.warp = (map, at) => { G.enter(g, map, at); flush(); };
  function draw(dt) {
    if (screen === 'title' && titleG) { Render.draw(titleG, dt, { cam: { x: 250 + Math.sin(titleT / 11) * 170, y: 100 + Math.sin(titleT / 7) * 50 }, hide: true }); return; }
    if (!g) return;
    if (settings.guide !== false && (guideT -= dt) <= 0) { guideT = 0.25; const tr = trackedTask(activeTasks()); guide = tr ? G.objective(g, tr.id) : null; if (guide && guide.wx != null) guide = { x: guide.wx, y: guide.wy, el: guide.wel, here: guide.here }; if (g.suspect && g.suspect.quest && g.suspect.map === g.mapId) guide = { x: g.suspect.x, y: g.suspect.y, el: g.suspect.el || 0, here: true }; }   // (the next bend on the walk there, not through the wall)
    let moved = null;
    if (settings.smooth !== false && screen === 'play' && !modal && !RH.paused) {
      const a = Math.min(1, acc / C.dt); moved = [];
      const between = o => { if (o._px == null) return; const dx = o.x - o._px, dy = o.y - o._py; if ((!dx && !dy) || dx * dx + dy * dy > 900) return; moved.push(o, o.x, o.y); o.x = o._px + dx * a; o.y = o._py + dy * a; };
      between(g.p); for (const f of g.foes) between(f); for (const s of g.shots) between(s);
    }
    try { Render.draw(g, dt, { guide: settings.guide !== false ? guide : null }); }
    finally { if (moved) for (let i = 0; i < moved.length; i += 3) { moved[i].x = moved[i + 1]; moved[i].y = moved[i + 2]; } }
    if (screen === 'play') hud();
  }

  // ------------------------------------------------------------ sound + flow
  const SND = { swing: 'swing', spin: 'spin', charged: 'charged', kill: 'kill', hurt: 'hurt', roll: 'roll', coin: 'coin', heal: 'heal', clue: 'clue', flash: 'flash', unlock: 'unlock',
    door: 'door2', chest: 'chest', nope: 'nope', buzz: 'buzz', hum: 'hum', reveal: 'reveal', unmask: 'reveal', hack: 'secret', spotted: 'buzz', perfect: 'charged', hey: 'hey', phase: 'phase', bossdead: 'bossdead', solved: 'solved', secret: 'secret',
    clank: 'clank', thud: 'thud', tvbreak: 'ring', tvback: 'flash', push: 'push', plate: 'solved', pry: 'break', bump: 'tap', ring: 'ring', down: 'down', drink: 'drink', break: 'break', phantom: 'phantom', buy: 'coin', sleep: 'save', tele: 'tele', chip: 'hit' };
  function sound(e) {
    if (e.type === 'hit') { Sfx.play(e.boss ? 'bosshit' : 'hit'); return; }
    if (e.type === 'shot') { Sfx.play(e.kind === 'card' ? 'card' : 'shot'); return; }
    if (e.type === 'equip') { Sfx.play('tap'); return; }
    if (e.type === 'lightsout') { Sfx.play('buzz'); return; }
    if (e.type === 'rumble') { Sfx.play('thud', 0.5); return; }
    if (e.type === 'trainhorn') { if (e.near) Sfx.play('horn'); return; }
    if (e.type === 'enrage') { Sfx.play('phase'); return; }
    if (e.type === 'lockdown') { Sfx.play('buzz'); Sfx.play('door2'); return; }
    if (e.type === 'alarmoff') { Sfx.play('solved'); return; }
    if (e.type === 'keydrop') { Sfx.play('beep'); return; }
    if (e.type === 'summon') { Sfx.play('phantom'); return; }
    if (e.type === 'splash' || e.type === 'wade') { Sfx.play('splash', e.type === 'wade' ? 0.5 : 1); return; }
    if (e.type === 'dig') { Sfx.play('break'); Sfx.play('secret'); return; }
    if (e.type === 'block' || e.type === 'reflect') { Sfx.play('clank'); return; }
    if (SND[e.type]) Sfx.play(SND[e.type], e.type === 'ring' || e.type === 'tele' ? 0.6 : 1);
  }
  const AREA_SUB = { clinic: 'FOR THE CONTINUITY OF THOSE WHO MATTER', orchard: 'WE GROW OUR OWN', spare: 'THE FLOOR UNDER YOURS', skyhook: 'WEATHER BALLOONS SINCE 1947', nursery: 'WE RAISED IT. IT IS DOING VERY WELL.', district: 'NO THROUGH ROADS', concourse: 'ALL STATIONS TO HERE', temps: 'A JOB FOR LIFE. AND WE MEAN IT.', smile: 'IT DID NOT HAPPEN', lull: 'ONE PRODUCT. EVERY STRENGTH.', bank: 'WE LEND QUIET', sewers2: 'LEVEL -1 \u00b7 UNDER THE NEW MONEY', metro2: 'LEVEL -2 \u00b7 THE LINE THAT WAS NEVER OPENED', claims: 'BECAUSE YOU NEVER KNOW. (WE DO.)', annex: 'CONDEMNED OCT 10 1999', airfield: 'NO PHOTOGRAPHS. NO THURSDAYS.', startemple: 'NOT A FOLLY', firstcity: 'ELEVEN THOUSAND YEARS SHUT', herdship: 'WE ARE SORRY IN ADVANCE', watchfloor: 'YOUR CITY, WATCHED OVER', lullaby: 'HUSH NOW', firstship: 'ARRIVED 1583. STILL PARKED.', saltmarket: 'FRESH EVERY THURSDAY', casino: 'THE HOUSE ALWAYS WINS', compound: 'TEN. NINE. EIGHT.', safehouse: 'NUMBER?', statehouse: 'THE PEOPLE\'S BUSINESS', committee: 'THE SESSION AFTER THE SESSION', spire1: 'FLOORS 1-12: STAFF ONLY', spire2: 'FAMILY AND FRIENDS OF THE FAMILY', spire3: 'PLEASE DO NOT LOOK UP', country: 'NO HUM PAST THIS POINT', manor: 'THE LONG TABLE DINES TONIGHT', maskworks: 'NOBODY LOOKS TWICE', reunion: 'FAMILY ONLY', undercroft: 'THREE TRIALS AND A SECRET',
    bureau: 'WE DO NOT LISTEN. WE HEAR.', farsight: 'LOOK THROUGH THE WALL', wakefield: 'CLOSED 1983. LIGHTS ON.', calm: 'PLEASE RELAX', array7: 'THE SKY IS UNDER MAINTENANCE', refinery: 'WE MAKE THE CLOUDS YOU LOVE TO HATE',
    weathertower: 'TOMORROW\'S WEATHER, TODAY', barn: 'BIGGER ON THE INSIDE', icecaves: 'SNOW: AS ORDERED', triangle: 'LOST PROPERTY', deadletter: 'WE DON\'T DELIVER. WE KEEP.', numbers: 'STATION NINE',
    observatory: 'PLEASE DO NOT TOUCH THE SKY', lakehouse: 'KNOCK SOFTLY', home: 'ELM ARMS, APT 4B', shop: 'OPEN 24 HOURS (ALLEGEDLY)', dana: 'POLICE TAPE ON THE DOOR', station: 'AVALON\'S EYE ON THE SKY', library: 'QUIET PLEASE',
    museum: 'EVERYTHING HERE IS REAL (MOSTLY)', books: 'NEW, USED AND "FORBIDDEN"', temple: 'FOUNDED 1791', bakery: 'SINCE 1922', visitor: 'NOT A SECRET GOVERNMENT FACILITY',
    hq: 'HOLDING IT ALL TOGETHER SINCE 1983', roofs: 'LEVEL +1 · NOBODY LOOKS UP', sewers: 'LEVEL -1 · UNDER MAIN STREET', metro: 'LEVEL -2 · AVALON PNEUMATIC RAILWAY, 1912', hollow: 'LEVEL -3 · THE BOTTOM OF THE CITY',
    under: 'LEVEL -1 · THE OLD TUNNELS', vault: 'UNDER THE MUSEUM', cache: '???', archives: 'UNDER CITY HALL', pyramid: 'BUILT 1924. ALLEGEDLY.', islands: 'POPULATION: OFFICIALLY ZERO', w9: 'COSTUMES (HUMAN)', grove: 'MEMBERS ONLY. OWLS WELCOME.', factory: 'YOU CAN\'T EAT JUST ONE', site9: 'NOTHING HERE', cloud: 'MAKING TOMORROW\'S WEATHER', film: 'QUIET ON THE SET', atlantis: 'MIND THE CRABS', draco: 'HEATED FLOORS', floor33: 'OF A THREE-FLOOR MALL', hotel: 'PRIVATE SUMMIT IN PROGRESS', timelab: 'IT IS STILL THURSDAY', ghostship: 'DO NOT BOARD', mothwoods: 'KEEP YOUR LIGHT ON', buried: 'THE FUTURE, 1898', skyproj: 'PHASE 2', tower: 'THE BOARD IS IN SESSION', beneath: 'EVERY BOOK EVER LOST', nightcap: 'FREE SLEEP STUDY, 1983', zero: 'BOARD MEMBERS ONLY', lodge: 'MEMBERS ONLY', bunker: 'IT IS NOT A BUNKER', mall: 'CLOSED SINCE 1999' };
  Object.assign(AREA_SUB, D.areaSub || {});                         // (subtitles that data files bring with their places)
  function flow(e) {
    switch (e.type) {
      case 'act': if (e.id === 'closet' && g.mapId === 'home' && hadBat) wardrobeNext = true; break;
      case 'map': {
        const M = D.maps[e.id], day = !G.isNight(g), was = lastMap; lastMap = e.id;
        Sfx.mood(day && M.dayMusic ? M.dayMusic : M.music || 'night');
        // another floor of the same place: a card while it loads (down to it, or back up from it)
        if (M.floorOf) floorCard(M.floorLabel, D.maps[M.floorOf].name);
        else if (was && D.maps[was] && D.maps[was].floorOf === e.id) floorCard(M.name, D.maps[was].floorLabel === 'UPPER FLOORS' ? 'BACK DOWN' : 'BACK UP');
        else if (e.id !== 'avalon') area(e.name, AREA_SUB[e.id]);
        showDepth(e.id); writeSave(); bossShown = null; break;
      }
      case 'room': if (g.mc.rooms.length && e.first) area(e.name); break;                   // (only the first time: walking back through a place is not news)
      case 'area': area(e.name, null); break;
      case 'boss': Sfx.play('boss'); Sfx.mood('boss'); area(e.name, ({ registrar: 'WHICH ONE ARE YOU, PLEASE', gardener: 'PLEASE DO NOT NAME THE STOCK', issue8: 'I THOUGHT SITTING DOWN WAS MY IDEA', director12: 'TWELVE ON ORDER. FIVE DELIVERED.', versionone: 'CALM. CALM. CALM.', underwriter: 'PLEASE BRING THE CITY', recruiter: '45,000 BY CHRISTMAS', spokesperson: 'THERE IS NO SUCH PERSON', formulary: 'NEVER SEAL IT NEAT', teller: 'THE PRINCIPAL NEVER GOES DOWN', adjuster: 'PAID IN FULL, MONTHLY', archivist: 'NO MOVEMENT. NO MOVEMENT.', loadmaster: 'WHEELS UP AT 3:33', starpriest: 'LET IT NOT REMEMBER THE WAY BACK', lastcitizen: 'IT ONLY KEPT THE ACCOUNT', surgeon: 'THIS WILL NOT HURT. YOU WILL NOT WAKE.', peacekeeper: 'TO SERVE AND SUBDUE', lullaby: 'IT ALREADY KNOWS HOW THIS ENDS', rex: 'THE EVENING NEWS', dale: 'HEAD OF SECURITY', nightshift: 'ON DUTY SINCE 1999', founder: 'IMMORTAL SINCE 1931 (ALMOST)', lizardking: 'LORD OF THE LOADING DOCK', owl: 'WISE, PLYWOOD, FURIOUS', qc: '100% COMPLIANT', mibboss: 'YOU NEVER SAW HIM', cloudmaker: 'PHASE 1 OF 2', director: 'AND... ACTION', keeper: 'ATLANTIS WORLD SECURITY', empress: 'OWNER OF WEEKS 1 TO 52', architect: 'HE NEVER BLINKS', chairman: 'HAS NOT DECIDED ANYTHING', chrono: 'IT IS 9:41. AGAIN.', captain: 'STILL LOOKING FOR HIS SHIP', giant: 'ATTRACTION No. 14', projectionist: 'NOW SHOWING: THE SKY', board: 'AVALON HOLDINGS', manager: 'PERFORMANCE REVIEW', oldsalt: 'HE GETS AN ENVELOPE TOO', lucky: 'LUCK HAS NOTHING TO DO WITH IT', announcer: 'TALENT SUPPLIED BY LUNAR PICTURES', handler: 'ONE DESK, TWO LEASHES', ceo: 'MID-RITUAL', chief: 'THE GOVERNOR IS IN A MEETING', governor: 'ELECTED. UNFORTUNATELY.', treasurer: 'THE OFFERING IS DUE', speaker: 'THE HOUSE WILL COME TO ORDER', vp: 'THE HUMANS ARE THE RESOURCE', garth: 'REPTILE RELATIONS', prue: 'NEVER SEATED', vern: 'EVERYTHING IS FOR SALE', comptroller: 'THE BOOKS (UPSTAIRS)', cfo: 'FLOOR 24', eldest: 'HAS NOT SHED SINCE 1583', facetailor: 'ALTERATIONS WHILE YOU WAIT', matriarch: 'HEAD OF THE FAMILY', host: 'YOUR TABLE IS READY', keystone: 'KEEPER OF THE SECRET',
      bigear: 'ALWAYS LISTENING', farseer: 'SAW YOU COMING', nightporter: 'THE LAST SHIFT', drhush: 'SHHHHHH', stormcoil: 'HOLDS THE SKY SHUT', mixer: 'SKY PASTE, BLENDED', forecaster: 'TOMORROW: YOU LOSE',
      herdsman: 'JUST BORROWING', snowmachine: 'ONE WINTER, PORTABLE', maelstrom: 'EVERYTHING LOST', returnsender: 'ADDRESSEE UNKNOWN', latefee: 'FOURTEEN YEARS OVERDUE', sandman: 'LIGHTS OUT, 1983', luggage: 'UNCLAIMED SINCE 1983', galleria: 'YOUR FRIEND AT THE MALL' })[e.kind || e.id] || '', true); break;
      case 'bossdead': Sfx.mood('dungeon'); Sfx.play('bossdead'); Render.hitstop = Math.max(Render.hitstop || 0, 0.9); if (settings.haptics && navigator.vibrate) try { navigator.vibrate([30, 40, 60]); } catch (err) { /* no haptics */ } break;
      case 'clue': { const c = D.clues[e.clue]; toast('EVIDENCE: ' + c.title, 'clue'); break; }
      case 'msg': toast(e.text, e.big ? 'big' : ''); break;
      case 'equip': toast('In hand: ' + D.items[e.item].name); break;
      case 'obs': toast(e.level === 2 ? 'PARANOID. You see things. Some of them are real.' : e.level === 1 ? (e.up ? 'OBSESSED. You notice things other people don\'t.' : 'You feel calmer.') : 'Your head clears.', 'big'); break;
      case 'down': downT = 1.2; dropDown(); break;
      case 'sighting': if (e.quest) { toast('THERE: ' + e.name + '. FOLLOW. NOT TOO CLOSE, AND NOT WHEN THEY LOOK BACK.', 'big'); Sfx.play('hey'); break; }
        toast('SOMEONE YOU KNOW IS ON THIS STREET: ' + e.name + '. FOLLOW. NOT TOO CLOSE.', 'big'); Sfx.play('hey'); if (D.friends && g.st.drop && g.st.drop.joined.wren) dropSend('wren', fillL(pickL(D.friends.wren.sight), { BOSS: e.name })); break;
      case 'death': toast(e.name + ' IS DEAD.', 'big'); Sfx.play('falsehyp');
        if (e.drop && D.deathDrop && g.st.drop && g.st.drop.joined[e.drop]) dropSend(e.drop, D.deathDrop);
        break;
      case 'gunshot': Sfx.play('shot'); if (settings.haptics && navigator.vibrate) try { navigator.vibrate(14); } catch (err) { /* no haptics */ } break;
      case 'dryfire': toast('CLICK. NO BULLETS.'); Sfx.play('nope'); break;
      case 'ammo': toast('+' + e.n + ' BULLETS'); Sfx.play('coin'); break;
      case 'hitsquad': toast(e.n === 1 ? 'A BLACK CAR PULLS UP. THE SALT FAMILY SENDS ITS REGARDS.' : 'THE BLACK CAR AGAIN. MORE OF THEM THIS TIME.', 'big'); Sfx.play('boss'); break;
      case 'hitdone': toast(e.n === 1 ? 'The car pulls away without them. Something fell out of the door: a brass tag on a ring.' : 'The car pulls away without them. It will be back.', 'big');
        if (e.n === 1 && g.st.drop && g.st.drop.joined.dana) dropSend('dana', 'that was the salt family. the harbour mob. somebody at the top is paying for you now. check what fell out of the car');
        break;
      case 'tail': if (e.res === 'home') { toast(e.text || 'THAT IS WHERE THEY WERE GOING.', 'big'); Sfx.play('unlock'); break; }
        toast(e.res === 'made' ? (e.quest ? 'THEY SAW YOU. GONE. (TRY AGAIN.)' : 'THEY MADE YOU. GONE.') : e.res === 'lost' ? (e.quest ? 'YOU LOST THEM. (TRY AGAIN.)' : 'YOU LOST THEM.') : 'CORNERED. THEY TURN AROUND.', e.res === 'cornered' ? 'big' : null); if (e.res === 'cornered') { Sfx.play('boss'); Sfx.mood('boss'); } break;
      case 'drunk': toast('*hic*'); break;
      case 'clear': toast(g.objs.some(o => o.k === 'door' && o.d.lock === e.room && g.locked && g.locked[e.room]) ? 'Quiet again. The lockdown lifts.' : 'The room goes quiet.'); break;
      case 'lockdown':
        if (!g.st.flags.tip_lockdown) { g.st.flags.tip_lockdown = true; toast('LOCKDOWN. They saw you, so the doors sealed. Put them all down, or smash the alarm box by the door.', 'big'); }
        else toast('LOCKDOWN', 'big');
        break;
      case 'alarmoff': toast('The alarm dies. The doors unlock.'); break;
      case 'keydrop': toast('They dropped a keycard.'); break;
      case 'sensor': { const all = g.objs.filter(o => o.k === 'sensor' && o.group === e.group), lit = all.filter(o => o.lit > 0).length;   // say how many are lit, so the puzzle explains itself
        if (all.length > 1 && lit < all.length) toast('SENSOR ' + lit + '/' + all.length + ' LIT. FLASH THE ' + (all.length - lit > 1 ? 'OTHERS' : 'LAST ONE') + ' BEFORE IT GOES DARK.'); break; }
      case 'solved': toast(({ onair: 'The ON AIR light blinks off. Studio A is open.', ctrl: 'The sensors click. The stairwell gate grinds open.', film: 'Both sensors click. Somewhere below, a gate grinds open.', orion: 'Three stars blaze at once. Stone grinds against stone.' })[e.group] || 'The sensors click. Something opens.', 'big'); break;
      case 'secret': toast('Your obsession found something nobody else would.', 'big'); break;
      case 'phantom': if (Math.random() < 0.3) toast('...was that real?', 'big'); break;
    }
  }

  // ------------------------------------------------------------ UI queue (dialogue, computer, board, items, ending)
  function pumpUI() {
    if (modal || !g || !g.ui.length) return;
    const u = g.ui.shift();
    if (u.wait && !RH.autopilot) { if (u._at == null) u._at = performance.now() + u.wait * 1000; if (performance.now() < u._at) { g.ui.unshift(u); return; } }
    if (RH.autopilot) { Bots.ui(g, bot, u); flush(); return pumpUI(); }
    switch (u.type) {
      case 'talk': if (u.src) (g.st.talked = g.st.talked || {})[u.src] = 1; openDlg(u.lines, u.choices); break;
      case 'read': openRead(u); break;
      case 'ui':
        if (u.ui === 'forum') openPC();
        else if (u.ui === 'board') openBoard(false);
        else if (u.ui === 'keypad') openPad(u.node);
        else if (u.ui === 'lockpick') openPick(u.node);
        else if (MINIS[u.ui]) openMini(u.ui, u.node);
        else if (u.ui === 'hint') openHint();
        else pumpUI();
        break;
      case 'item': openItem(u.item); break;
      case 'save': writeSave(); toast('Saved.'); pumpUI(); break;
      case 'ending': openEnding(u.id); break;
      case 'closed': openClosed(u); break;
      case 'flee': { const fl = g.fallen; if (fl && !fl.go) { const a = Math.atan2(fl.y - g.p.y, fl.x - g.p.x); fl.go = performance.now(); fl.dx = Math.cos(a); fl.dy = Math.sin(a); } Sfx.play('tele'); pumpUI(); break; }
      default: pumpUI();
    }
  }
  // ---- THE WEB (a phone app): every boss you have faced, pinned up, with a red string to each name they gave you. They all
  // lead up the same way. Names you have only heard are a question mark (with where to find them); the ones who got away
  // are stamped AT LARGE; and at the top, once somebody says it out loud, THE CREDITOR.
  const webName = t => t === 'creditor' ? 'THE CREDITOR' : (C.foes[t] ? C.foes[t].name : t).split(',')[0];
  let WHERE = null;
  const whereOf = t => { if (!WHERE) { WHERE = {}; for (const [id, M] of Object.entries(D.maps)) for (const o of M.objs || []) if (o.k === 'foe' && !WHERE[o.type]) WHERE[o.type] = M.name; } return WHERE[t] || ''; };
  function renderWeb(body) {
    const T = D.bossTalk || {}, web = g.st.web || {}, BW = 1000, BH = 880, pos = {}, known = {}, groups = {};
    for (const t in web) if (T[t]) known[t] = web[t];
    const tips = g.st.webTips || {}, beaten = Object.keys(known).filter(t => BEAT[known[t]]), strung = beaten.filter(t => known[t] !== 'free' || tips[t]);
    for (const t of strung) for (const u of T[t].up || []) if (!known[u]) known[u] = 'named';
    g.st.webSeen = beaten.length;
    for (const t in T) if (T[t].group) (groups[T[t].group] = groups[T[t].group] || []).push(t);
    for (const [gk, list] of Object.entries(groups)) {
      const G0 = D.webGroups[gk]; if (!G0) continue; const n = list.length, R = n <= 1 ? 0 : 38 + n * 8;
      list.forEach((t, i) => { const a = -Math.PI / 2 + i / n * Math.PI * 2; pos[t] = [G0[1] * BW + Math.cos(a) * R * 1.2, G0[2] * BH + Math.sin(a) * R * 0.95]; });
    }
    pos.creditor = [D.webTop.x * BW, D.webTop.y * BH];
    const total = Object.keys(T).filter(t => T[t].group).length;
    const head = document.createElement('div'); head.className = 'webhead';
    const cnt = v => Object.values(known).filter(x => x === v).length;
    head.innerHTML = '<b>' + beaten.length + ' OF ' + total + ' PINNED</b><span>' + cnt('caught') + ' TAKEN IN &middot; ' + cnt('fled') + ' AT LARGE &middot; ' + cnt('elite') + ' UNTOUCHABLE &middot; ' + (cnt('free') ? cnt('free') + ' OWE YOU &middot; ' : '') + cnt('named') + ' NAMES TO FOLLOW UP</span>';
    body.appendChild(head);
    const info = document.createElement('div'); info.className = 'webinfo'; info.textContent = 'Tap a face for what they told you. Every string goes up.'; body.appendChild(info);
    const wrap = document.createElement('div'); wrap.className = 'webwrap'; const cv = document.createElement('canvas'); cv.width = BW; cv.height = BH; wrap.appendChild(cv); body.appendChild(wrap);
    const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
    // the cork
    x.fillStyle = '#3a2a1e'; x.fillRect(0, 0, BW, BH);
    for (let i = 0; i < 900; i++) { const h = Math.sin(i * 12.9898) * 43758.5453, u = h - Math.floor(h), v = (h * 7.13) - Math.floor(h * 7.13); x.fillStyle = i % 2 ? 'rgba(0,0,0,0.18)' : 'rgba(255,220,170,0.06)'; x.fillRect(u * BW, v * BH, 2, 2); }
    x.font = '900 22px system-ui, sans-serif'; x.textAlign = 'center';
    for (const [gk, G0] of Object.entries(D.webGroups)) if ((groups[gk] || []).some(t => known[t])) { x.fillStyle = 'rgba(255,230,200,0.16)'; x.fillText(G0[0], G0[1] * BW, G0[2] * BH + 8); }
    // the strings
    x.lineCap = 'round';
    for (const t of strung) for (const u of T[t].up || []) {
      if (!known[u] || !pos[u]) continue; const [ax, ay] = pos[t], [bx, by] = pos[u], mx = (ax + bx) / 2, my = (ay + by) / 2 + Math.min(40, Math.hypot(bx - ax, by - ay) * 0.12);
      x.strokeStyle = 'rgba(0,0,0,0.35)'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(ax + 2, ay + 3); x.quadraticCurveTo(mx + 2, my + 3, bx + 2, by + 3); x.stroke();
      x.strokeStyle = '#c4283a'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo(mx, my, bx, by); x.stroke();
    }
    // the faces
    x.font = '800 10px system-ui, sans-serif';
    const label = (txt, lx, ly) => { const words = txt.split(' '), lines = []; let cur = ''; for (const w of words) { if ((cur + ' ' + w).trim().length > 14 && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); } if (cur) lines.push(cur);
      lines.slice(0, 2).forEach((ln, i) => { x.lineWidth = 3; x.strokeStyle = 'rgba(20,12,8,0.9)'; x.strokeText(ln, lx, ly + i * 11); x.fillStyle = '#f3e6d2'; x.fillText(ln, lx, ly + i * 11); }); };
    for (const t of Object.keys(known).concat(known.creditor ? [] : [])) {
      const p = pos[t]; if (!p) continue; const [px, py] = p, st = known[t];
      x.save(); x.translate(px, py); x.rotate(((t.length * 37) % 9 - 4) * 0.012);
      x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(-21, -23, 46, 52);
      x.fillStyle = st === 'named' ? '#cfc6b4' : '#f1ece0'; x.fillRect(-23, -26, 46, 52);
      if (t === 'creditor') { x.fillStyle = '#111'; x.fillRect(-19, -22, 38, 38); x.fillStyle = '#e8e0cc'; x.beginPath(); x.ellipse(0, -3, 15, 8, 0, 0, Math.PI * 2); x.fill(); x.fillStyle = '#7a0e14'; x.beginPath(); x.arc(0, -3, 6, 0, Math.PI * 2); x.fill(); x.fillStyle = '#000'; x.beginPath(); x.arc(0, -3, 2.6, 0, Math.PI * 2); x.fill(); }
      else if (st === 'named') { x.fillStyle = '#2a2420'; x.fillRect(-19, -22, 38, 38); x.fillStyle = '#d8cdb8'; x.font = '900 26px system-ui, sans-serif'; x.fillText('?', 0, 6); x.font = '800 10px system-ui, sans-serif'; }
      else { let pc = null; try { pc = Render.portrait(t, 40); } catch (e) { pc = null; } x.fillStyle = '#1a1820'; x.fillRect(-19, -22, 38, 38); if (pc) x.drawImage(pc, -19, -22, 38, 38); if (st === 'met') { x.fillStyle = 'rgba(30,26,22,0.45)'; x.fillRect(-19, -22, 38, 38); } }
      x.fillStyle = '#d12a2a'; x.beginPath(); x.arc(0, -25, 3.4, 0, Math.PI * 2); x.fill();
      const STAMP = { fled: ['AT LARGE', '#e0283a'], elite: ['UNTOUCHABLE', '#e8b420'], caught: ['TAKEN IN', '#6ab070'], free: ['OWES YOU', '#4a9ae0'] }[st];
      if (STAMP) { x.rotate(-0.25); x.font = '900 9px system-ui, sans-serif'; const sw = x.measureText(STAMP[0]).width + 8; x.strokeStyle = STAMP[1]; x.lineWidth = 2; x.strokeRect(-sw / 2, -9, sw, 15); x.fillStyle = STAMP[1]; x.fillText(STAMP[0], 0, 2); x.font = '800 10px system-ui, sans-serif'; }
      x.restore();
      label(webName(t), px, py + 38);
    }
    // what each face told you
    cv.addEventListener('click', (e) => {
      const r = cv.getBoundingClientRect(), mx = (e.clientX - r.left) * BW / r.width, my = (e.clientY - r.top) * BH / r.height;
      let best = null, bd = 34; for (const t of Object.keys(known)) { const p = pos[t]; if (!p) continue; const d = Math.hypot(p[0] - mx, p[1] - my); if (d < bd) { bd = d; best = t; } }
      if (!best) return; Sfx.play('tap');
      const st = known[best], TT = T[best] || {}, by = beaten.filter(t => (T[t].up || []).includes(best)).map(webName);
      const status = best === 'creditor' ? 'NOBODY HAS MET IT. EVERYBODY OWES IT.' : { down: 'DOWN', fled: 'GOT AWAY: AT LARGE. THEY WILL BE OUT AT NIGHT.', caught: 'TAKEN IN', elite: 'UNTOUCHABLE. THEY NEVER GO DOWN.', free: 'LET GO. THEY OWE YOU.', met: 'MET. NOT BEATEN.' }[st] || 'ONLY A NAME, SO FAR';
      let h = '<b>' + esc(webName(best)) + '</b><em>' + status + '</em>';
      if (BEAT[st] && TT.gist) h += '<q>' + esc(TT.gist) + '</q>';
      if (BEAT[st] && TT.up && (st !== 'free' || tips[best])) h += '<span>ANSWERS TO: ' + TT.up.map(webName).map(esc).join(' &middot; ') + '</span>';
      if (by.length) h += '<span>NAMED BY: ' + by.map(esc).join(' &middot; ') + '</span>';
      if (st === 'named' && best !== 'creditor' && whereOf(best)) h += '<span>WHERE: ' + esc(whereOf(best)) + '</span>';
      info.innerHTML = h;
    });
    requestAnimationFrame(() => { wrap.scrollLeft = (BW * (wrap.scrollWidth / BW) - wrap.clientWidth) / 2; });
  }
  // ---- CASE CLOSED: after a boss has said its piece, what it admitted and what is still to do down here
  function openClosed(u) {
    const L = (D.levels || []).find(l => l.id === u.map), st = g.st, rows = [];
    const relay = 'relay_' + u.map, prize = L && L.plan.find(t => t.obj === u.map + 'prize'), hyp = L && (L.plan.find(t => t.done && t.done.hyp) || {}).done;
    if (D.scripts[relay]) rows.push(st.flags[relay] ? ['&#9672;', 'THE RELAY: UNPLUGGED'] : ['&#9672;', 'THE RELAY IS STILL HUMMING, BACK HERE SOMEWHERE']);
    if (prize) rows.push(st.persist[u.map + '/' + u.map + 'prize'] === 'open' ? ['&#9733;', 'WHAT IT GUARDED: TAKEN'] : ['&#9733;', 'WHAT IT GUARDED IS IN THE BIG CHEST']);
    if (hyp && hyp.hyp) rows.push(st.hyps[hyp.hyp] ? ['&#9998;', 'ON YOUR BOARD: PINNED'] : ['&#9998;', 'A THEORY IS WAITING ON YOUR BOARD AT HOME']);
    $('clTitle').textContent = (D.maps[u.map] || {}).name || '';
    $('clSaid').textContent = '\u201C' + u.said + '\u201D';
    const FATE = { talk: [' (TAKEN IN)', '&#9939;', 'TAKEN IN. ONE LESS.'], free: [' (LET GO)', '&#9995;', 'LET GO. THEY OWE YOU, AND THEY KNOW IT.'], badge: [' (GOT AWAY)', '&#9670;', 'YOU HAVE THEIR BADGE. THEY WILL COME FOR IT, ONE NIGHT.'],
      elite: [' (UNTOUCHABLE)', '&#9819;', 'UNTOUCHABLE. THE ONES AT THE TOP NEVER GO DOWN. THEY JUST LEAVE.'] }[u.fate] || ['', null, null];
    $('clWho').textContent = '\u2014 ' + u.who + FATE[0];
    if (FATE[1]) rows.unshift([FATE[1], FATE[2]]);
    if (u.up && u.up.length) rows.unshift(['&#10070;', 'ANSWERS TO: ' + u.up.map(webName).join(' &middot; ') + '. IT IS ALL ON THE WEB, ON YOUR PHONE']);
    $('clRows').innerHTML = rows.map(([i, t]) => '<div><b>' + i + '</b> ' + t + '</div>').join('');
    setModal('closed'); $('closed').classList.remove('hidden'); Sfx.play('reveal');
  }
  $('clX').addEventListener('click', () => { $('closed').classList.add('hidden'); closeModal(); writeSave(); });
  function setModal(m) { modal = m; input.stick = null; input.held = false; }
  function closeModal() { modal = null; if (g) { flush(); pumpUI(); } }
  function closeTop() {
    if (modal === 'phone') closePhone(); else if (modal === 'pc') closePC(); else if (modal === 'board') closeBoard(); else if (modal === 'menu') closeMenu();
    else if (modal === 'pick') { $('pick').classList.add('hidden'); closeModal(); } else if (modal === 'pad') { $('pad').classList.add('hidden'); closeModal(); }
  }

  // ------------------------------------------------------------ dialogue
  const PORTRAIT = { 'CHECKPOINT UNIT': 'pacifier', 'LULLABY': 'lullaby', 'THE ONE WHO STAYED': 'grey', 'THE DRIVER': 'grey', 'THE FISHMONGER': 'fisher', 'THE DOORMAN': 'bodyguard', 'DETECTIVE BRINE': 'detective', 'THE TOUR GUIDE': 'clerk', 'MARA\'S ROOMMATE': 'librarian', 'A CLERK OF THE HOUSE': 'clerk', 'PIP (INTERN)': 'intern', PIP: 'intern', 'THE JANITOR': 'janitor', 'THE MAN WITH THE SIGN': 'preacher', 'THE WINDOW CLEANER': 'tech', 'A BROKER': 'suit', 'THE FOOD TRUCK': 'baker', 'THE COOK': 'baker', 'A HIKER': 'jogger', 'THE FARMER': 'farmer', LOTTIE: 'lottie', 'THE SKY WATCHER': 'birder', 'THE GATEKEEPER': 'butler', ROSA: 'librarian', 'OLD TED': 'fisher',
    'MR. PIKE': 'farmer', 'THE MAYOR': 'curator', 'THE BUTLER': 'butler', 'THE USHER': 'lizard', 'THE WARDEN': 'lodge', 'THE SEED CLERK': 'clerk', 'THE LIFT ATTENDANT': 'clerk', 'THE NEIGHBOUR': 'yeti',
    'THE POSTMISTRESS': 'mailman', 'THE VOICE': 'operator', 'THE ASTRONOMER': 'astronomer', RECEPTION: 'clerk', 'THE INTERN': 'intern', 'THE MAN ON A BREAK': 'clerk', 'NEWS VENDOR': 'clerk', 'THE PLATFORM GUARD': 'mailman', 'THE ROOF GARDENER': 'ranger', 'THE CHESS PLAYER': 'granny', 'THE BUSKER': 'tom', 'THE PIER FISHER': 'fisher', 'THE CENTRAL AVE PROPHET': 'preacher', 'THE JOGGER': 'jogger', 'A KID': 'kid', 'OFFICER DUNNE': 'cop', 'THE LIFT OPERATOR': 'mailman', PETRA: 'baker', TOBI: 'kid', 'MRS. ODILE': 'granny', 'THE CLERK': 'clerk', 'OLD WREN': 'birder', SAL: 'fisher', 'MR. PIP': 'mailman', 'THE SURVEYOR': 'ranger', BENNY: 'clerk', 'OFFICER PRUITT': 'cop', 'MRS. HALLOWAY': 'granny', 'TIN TOM': 'tom', MIA: 'mia', GAIL: 'gail', 'DANA VOX': 'dana', YOU: 'hero', 'GRAND LEVELER': 'leveler', BIGFOOT: 'bigfoot', 'THE MOTHMAN': 'mothman', GORDO: 'gordo', MARGO: 'sailor',
    MAILMAN: 'mailman', 'THE PREACHER': 'preacher', 'THE PIGEON LADY': 'pigeonlady', KID: 'kid', 'THE MIME': 'mime', GUARD: 'hallguard', DOORKEEPER: 'lodge', JOGGER: 'jogger',
    BIRDWATCHER: 'birder', SAILOR: 'sailor', FISHERMAN: 'fisher', TOURIST: 'tourist', 'MS. FERRIS': 'librarian', 'MR. WHITLOCK': 'curator', OPHELIA: 'ophelia',
    'DR. KESSLER': 'kessler', 'MR. HALVERSON': 'baker', RANGER: 'ranger' };
  let dlg = null;
  function openDlg(lines, choices) {
    if (!lines.length && !choices) { pumpUI(); return; }
    setModal('dlg'); dlg = { lines, choices, i: 0, shown: 0, t: 0, typing: true };
    $('dlg').classList.remove('hidden'); showLine();
  }
  function showLine() {
    const L = dlg.lines[dlg.i], el = $('dlg');
    el.querySelector('.choices').innerHTML = '';
    if (!L) { showChoices(); return; }
    el.querySelector('.who').textContent = L.who || '';
    const pc = el.querySelector('.por'), shape = L.who ? (PORTRAIT[L.who] || (D.portraits || {})[L.who]) : null;
    pc.classList.toggle('none', !shape);
    if (shape) { const c = Render.portrait(shape, 40), x = pc.getContext('2d'); x.clearRect(0, 0, 40, 40); x.drawImage(c, 0, 0); }
    const t = el.querySelector('.txt'); t.classList.toggle('narr', !L.who); t.textContent = '';
    dlg.shown = 0; dlg.typing = true; el.querySelector('.more').classList.add('hidden');
    clearInterval(dlg.timer);
    const full = L.text, step = settings.fastText ? 4 : 2;
    dlg.timer = setInterval(() => { dlg.shown = Math.min(full.length, dlg.shown + step); t.textContent = full.slice(0, dlg.shown); if (dlg.shown % 6 === 0) Sfx.play('type'); if (dlg.shown >= full.length) { clearInterval(dlg.timer); dlg.typing = false; el.querySelector('.more').classList.toggle('hidden', dlg.i === dlg.lines.length - 1 && !!dlg.choices); if (dlg.i === dlg.lines.length - 1 && dlg.choices) showChoices(); } }, 22);
  }
  function showChoices() {
    const box = $('dlg').querySelector('.choices'); box.innerHTML = '';
    if (!dlg.choices) { closeDlg(); return; }
    for (const c of dlg.choices) {
      const b = document.createElement('button'); b.textContent = c.t;
      b.addEventListener('click', (ev) => { ev.stopPropagation(); Sfx.play('tap'); pickChoice(c); });
      box.appendChild(b);
    }
  }
  function pickChoice(c) {
    let lines = [];
    if (c.cb) { dlg.choices = null; closeDlg(true); c.cb(); return; }
    lines = G.choose(g, c); flush();
    dlg.choices = null;
    if (lines.length) { dlg.lines = lines; dlg.i = 0; showLine(); } else closeDlg();
  }
  function advanceDlg() {
    if (!dlg) return;
    const L = dlg.lines[dlg.i];
    if (dlg.typing && L) { clearInterval(dlg.timer); dlg.typing = false; $('dlg').querySelector('.txt').textContent = L.text; $('dlg').querySelector('.more').classList.remove('hidden'); if (dlg.i === dlg.lines.length - 1 && dlg.choices) { $('dlg').querySelector('.more').classList.add('hidden'); showChoices(); } return; }
    if (dlg.i === dlg.lines.length - 1 && dlg.choices) return;
    dlg.i++;
    if (dlg.i >= dlg.lines.length) { if (dlg.choices) showChoices(); else closeDlg(); return; }
    Sfx.play('tap'); showLine();
  }
  function closeDlg(keep) { if (dlg) clearInterval(dlg.timer); dlg = null; $('dlg').classList.add('hidden'); if (!keep) closeModal(); else modal = null; if (wardrobeNext) { wardrobeNext = false; openWardrobe(); } }
  $('dlg').addEventListener('pointerdown', (e) => { e.stopPropagation(); Sfx.unlock(); advanceDlg(); });
  const say = (text, who) => openDlg([{ who: who || null, text }], null);

  // ------------------------------------------------------------ reading: signs, books, plaques, screens (multi-page)
  let rd = null;
  function openRead(u) {
    setModal('read'); const pages = u.pages.slice(); if (u.think) pages.push({ think: u.think });
    rd = { u, pages, i: 0 }; const el = $('read'); el.className = 'overlay st-' + (u.style || 'note'); el.classList.remove('hidden'); showPage(); Sfx.play('page');
  }
  function showPage() {
    const el = $('read'), pg = rd.pages[rd.i];
    el.querySelector('.rt').textContent = rd.u.title || '';
    const tx = el.querySelector('.rx'); tx.classList.toggle('think', !!(pg && pg.think)); tx.textContent = pg && pg.think ? pg.think : pg;
    el.querySelector('.rp').textContent = rd.pages.length > 1 ? (rd.i + 1) + ' / ' + rd.pages.length : '';
  }
  function advanceRead() { if (!rd) return; rd.i++; if (rd.i >= rd.pages.length) { rd = null; $('read').classList.add('hidden'); closeModal(); return; } Sfx.play('page'); showPage(); }
  $('read').addEventListener('pointerdown', (e) => { e.stopPropagation(); Sfx.unlock(); advanceRead(); });

  // ------------------------------------------------------------ the computer: the Burrow
  let pcBoard = 'lc', pcThread = null, pcApp = 'burrow', pcPhone = false;
  const thumbs = {};
  const thumb = (kind) => { const c = Render.thumb(kind, 64, 44); return c; };
  function openPC(phone) { pcPhone = !!phone; if (!pcPhone) { appOn = null; phoneBack = false; pcApp = 'burrow'; } setModal('pc'); $('pc').classList.remove('hidden'); if (pcPhone) dress('pc'); pcThread = null; renderPC(); Sfx.play('beep'); }
  function closePC() { $('pc').classList.add('hidden'); undress('pc'); flush(); if (phoneBack) { backToPhone(); return; } closeModal(); }
  $('pcX').addEventListener('click', closePC);
  function renderPC() {
    const tabs = $('pcTabs'); tabs.innerHTML = '';
    const pcEl = $('pc'), hb = pcEl.querySelector('header b'); pcEl.classList.toggle('sq', pcApp === 'squawk'); pcEl.classList.toggle('phone', pcPhone);
    hb.innerHTML = pcApp === 'squawk' ? esc(D.feedSite) + '<small>what is not happening</small>' : 'the Burrow<small>' + (pcPhone ? 'on your phone' : 'anonymous since forever') + '</small>';
    if (!pcPhone) { const mk = (id, name, n) => { const el = document.createElement('button'); el.className = 'app' + (pcApp === id ? ' on' : ''); el.textContent = name + (n ? ' ' + n : ''); el.addEventListener('click', () => { pcApp = id; pcThread = null; Sfx.play('type'); renderPC(); }); tabs.appendChild(el); };
      mk('burrow', 'BURROW', G.threads(g).filter(t => !g.st.read[t.id]).length); mk('squawk', D.feedSite.toUpperCase(), feedUnread()); }
    if (pcApp === 'squawk') { renderFeed(); return; }
    for (const b of D.forum.boards) { const el = document.createElement('button'); el.textContent = b.name; el.className = b.id === pcBoard ? 'on' : ''; const nn = G.threads(g).filter(t => t.board === b.id && !g.st.read[t.id]).length; if (nn) el.textContent += ' •'; el.addEventListener('click', () => { pcBoard = b.id; pcThread = null; Sfx.play('type'); renderPC(); }); tabs.appendChild(el); }
    { const el = document.createElement('button'); el.textContent = '/you/'; el.className = pcBoard === 'you' ? 'on' : ''; el.addEventListener('click', () => { pcBoard = 'you'; pcThread = null; Sfx.play('type'); renderPC(); }); tabs.appendChild(el); }
    const body = $('pcBody'); body.innerHTML = ''; body.scrollTop = 0;
    if (pcBoard === 'you') { renderYou(body); return; }
    if (!pcThread) {
      const B = D.forum.boards.find(b => b.id === pcBoard);
      const h = document.createElement('div'); h.className = 'bdesc'; h.textContent = B.name + ' - ' + B.title; body.appendChild(h);
      const cat = document.createElement('div'); cat.className = 'cat';
      const ts = G.threads(g).filter(t => t.board === pcBoard);
      if (!ts.length) { const p = document.createElement('div'); p.style.color = '#888'; p.textContent = 'Nothing here. Yet.'; cat.appendChild(p); }
      for (const t of ts) {
        const el = document.createElement('button');
        if (t.op.img) el.appendChild(thumb(t.op.img)); else { const c = document.createElement('canvas'); c.width = 64; c.height = 44; el.appendChild(c); }
        const info = document.createElement('div'); info.innerHTML = `<b>${esc(t.title)}</b> ${g.st.read[t.id] ? '' : '<span class="new">NEW</span>'}<small>R: ${G.posts(g, t).length} · No.${t.no}</small>`;
        el.appendChild(info); el.addEventListener('click', () => { pcThread = t.id; Sfx.play('type'); renderPC(); });
        cat.appendChild(el);
      }
      body.appendChild(cat);
      return;
    }
    const t = G.readThread(g, pcThread); flush();
    const back = document.createElement('div'); back.innerHTML = '<span class="act">[Return]</span>'; back.style.marginBottom = '6px'; back.firstChild.addEventListener('click', () => { pcThread = null; renderPC(); }); body.appendChild(back);
    const all = [Object.assign({ op: true, sub: t.title }, t.op)].concat(G.posts(g, t));
    all.forEach((p, i) => {
      const el = document.createElement('div'); el.className = 'post' + (p.op ? ' op' : '') + (p.you ? ' you' : '');
      const no = t.no + (i ? i * 7 + (i * i) % 5 : 0), dd = `11/17/26(Tue)03:${String(1 + i * 3).padStart(2, '0')}:${String((i * 17 + 7) % 60).padStart(2, '0')}`;
      el.innerHTML = `<div class="hd">${p.sub ? `<span class="sub">${esc(p.sub)}</span> ` : ''}<span class="nm">Anonymous${p.you ? ' (You)' : ''}</span> ${dd} No.${no}</div>`;
      if (p.img) { const im = document.createElement('div'); im.className = 'im'; im.appendChild(thumb(p.img)); if (p.clue) im.appendChild(clueLink(t, p)); el.appendChild(im); }
      const tx = document.createElement('p'); tx.innerHTML = p.text.split('\n').map(l => l.startsWith('>') ? `<span class="gt">${esc(l)}</span>` : esc(l)).join('\n'); el.appendChild(tx);
      if (p.clue && !p.img) el.appendChild(clueLink(t, p));
      body.appendChild(el);
    });
  }
  // what the anons say back to a thread of yours: picked from D.youReplies, the same every time for the same theory
  function youReplies(id) {
    const H = D.hyps[id] || {}, R = D.youReplies, st = g.st.hyps[id] || {}; let h = 7; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
    const out = [], take = (pool) => { const t = pool[h % pool.length]; h = (Math.imul(h, 1103515245) + 12345) >>> 0; if (!out.includes(t)) out.push(t); };
    if ((g.st.posted || {})[id] === 1) take(R.first);
    if (st.false) { take(R.falseT); take(R.falseT); }
    if (H.rival) take(R.rival);
    if (/creditor|lid|passenger|sky|thursday|owe/i.test(H.title || '')) take(R.deep);
    const n = 3 + h % 3; for (let i = 0; i < 12 && out.length < n + 2; i++) take(R.any);
    return out;
  }
  function renderYou(body) {
    const s = g.st, posted = s.posted || {}, yous = s.yous || 0, nextT = (D.youTiers || []).find(t => t.at > yous);
    const hd = document.createElement('div'); hd.className = 'bdesc'; hd.textContent = '/you/ - Your threads \u00b7 (You)s: ' + yous + (nextT ? ' \u00b7 something arrives at ' + nextT.at : ''); body.appendChild(hd);
    if (pcThread && posted[pcThread] && D.hyps[pcThread]) {
      const H = D.hyps[pcThread], id = pcThread;
      const back = document.createElement('div'); back.innerHTML = '<span class="act">[Return]</span>'; back.style.marginBottom = '6px'; back.firstChild.addEventListener('click', () => { pcThread = null; renderPC(); }); body.appendChild(back);
      [H.text].concat(youReplies(id)).forEach((p, i) => {
        const el = document.createElement('div'); el.className = 'post' + (i ? '' : ' op you');
        el.innerHTML = `<div class="hd">${i ? '' : `<span class="sub">${esc(H.title)}</span> `}<span class="nm">Anonymous${i ? '' : ' (You)'}</span> No.${4430000 + posted[id] * 91 + i * 7}</div>`;
        const tx = document.createElement('p'); tx.innerHTML = p.split('\n').map(l => l.startsWith('>') ? `<span class="gt">${esc(l)}</span>` : esc(l)).join('\n'); el.appendChild(tx); body.appendChild(el);
      });
      return;
    }
    const can = Object.keys(s.hyps).filter(id => D.hyps[id] && !posted[id]);
    const box = document.createElement('div'); box.className = 'youbox';
    box.innerHTML = '<b>POST A THEORY</b> <small>' + (can.length ? 'pick one you have connected on your board. The anons will have opinions.' : 'Nothing to post yet. Connect two pieces of evidence on the board at home.') + '</small>';
    for (const id of can) { const b = document.createElement('button'); b.className = 'ypost'; b.textContent = '> ' + D.hyps[id].title; b.addEventListener('click', () => { const n = G.postTheory(g, id); if (n) { Sfx.play('pin'); toast('POSTED. +' + n + ' (You)' + (n > 1 ? 's' : '')); pcThread = id; flush(); renderPC(); } }); box.appendChild(b); }
    body.appendChild(box);
    const cat = document.createElement('div'); cat.className = 'cat';
    for (const id of Object.keys(posted).sort((a, b) => posted[b] - posted[a])) {
      if (!D.hyps[id]) continue;
      const el = document.createElement('button'), c = document.createElement('canvas'); c.width = 64; c.height = 44; el.appendChild(c);
      const info = document.createElement('div'); info.innerHTML = `<b>${esc(D.hyps[id].title)}</b><small>R: ${youReplies(id).length} \u00b7 yours</small>`;
      el.appendChild(info); el.addEventListener('click', () => { pcThread = id; Sfx.play('type'); renderPC(); }); cat.appendChild(el);
    }
    body.appendChild(cat);
  }
  // the news feed: unread first, then newest first
  const feedUnread = () => { const fs = g.st.fseen || {}; return G.feed(g).filter(p => !fs[D.feed.indexOf(p)]).length; };
  function renderFeed() {
    const body = $('pcBody'); body.innerHTML = ''; body.scrollTop = 0;
    const fs = g.st.fseen = g.st.fseen || {}, all = G.feed(g).map(p => ({ p, k: D.feed.indexOf(p) }));
    all.sort((a, b) => (fs[a.k] ? 1 : 0) - (fs[b.k] ? 1 : 0) || b.k - a.k);
    all.forEach(({ p, k }, i) => {
      const A = D.feedAccounts[p.a] || { name: p.a, h: '@' + p.a, col: '#666' }, el = document.createElement('div'); el.className = 'sqp' + (fs[k] ? '' : ' new');
      const mins = 2 + i * 19 + (k * 7) % 13, when = mins < 60 ? mins + 'm' : Math.floor(mins / 60) + 'h';
      el.innerHTML = `<div class="av" style="background:${A.col}">${esc(A.name[0])}</div><div class="bd"><div class="nm"><b>${esc(A.name)}</b>${A.v ? '<i>\u2714</i>' : ''} <span>${esc(A.h)} \u00b7 ${when}${fs[k] ? '' : ' \u00b7 NEW'}</span></div><p>${esc(p.t)}</p><div class="ft"><span>\u21a9 ${(k * 13) % 40}</span><span>\u21bb ${(k * 29 + 7) % 300}</span><span>\u2661 ${(k * 53 + 11) % 900}</span></div></div>`;
      body.appendChild(el);
    });
    for (const { k } of all) fs[k] = 1;
  }
  // ------------------------------------------------------------ the phone: a home screen of apps. Opening it stops the game.
  // Everything you carry is an app on it: tasks, the map, the evidence board, your pockets, the two sites, messages, calls,
  // settings. Every app wears the same phone: status bar, a header with HOME and its name, and HOME / PUT AWAY at the bottom.
  let phoneBack = false, phView = 'home', ringing = null, ringUntil = 0, ringNext = 0, appOn = null, taskFresh = 0;
  const APPS = { tasks: 'journal', map: 'map', pockets: 'items', settings: 'settings', web: 'web' }, APP_NAME = { journal: 'TASKS', map: 'MAP', items: 'POCKETS', settings: 'SETTINGS', web: 'THE WEB' };
  const BEAT = { down: 1, fled: 1, caught: 1, elite: 1, free: 1 };
  const webBeaten = () => Object.values(g.st.web || {}).filter(v => BEAT[v]).length;
  const webFresh = () => Math.max(0, webBeaten() - (g.st.webSeen || 0));
  const clueFresh = () => Math.max(0, Object.keys(g.st.clues).length - (g.st.bseen || 0));
  const phoneBadge = () => phoneCount() + taskFresh + clueFresh() + (g && g.st.drop ? dropUnread() : 0);
  function statusBar(bar) {
    const hk2 = hacked(), c = G.clockOf(g), hh = Math.floor(c / 60), mm = String(Math.floor(c % 60)).padStart(2, '0'), sp = bar.children;
    sp[0].textContent = (hh % 12 || 12) + ':' + mm + (hh < 12 ? ' AM' : ' PM'); sp[1].textContent = hk2 ? 'L' : 'AVALON MOBILE'; sp[2].textContent = hk2 ? '\u25ae\u25ae\u25ae\u25ae 141%' : '\u25ae\u25ae\u25ae\u25af 73%';
  }
  function dress(id) {                                  // put an overlay's panel inside the phone
    const el = $(id), pn = el.querySelector('.panel');
    el.classList.add('inphone'); el.classList.toggle('hacked', hacked());
    if (!pn.querySelector('.phbar')) {
      pn.insertAdjacentHTML('afterbegin', '<div class="phbar"><span></span><span></span><span></span></div>');
      pn.insertAdjacentHTML('beforeend', '<div class="phnav"><button>\u25cf HOME</button><button>PUT AWAY</button></div>');
      const hb = document.createElement('button'); hb.className = 'phhome'; hb.textContent = '\u2039 HOME'; const hd = pn.querySelector('header'); hd.insertBefore(hb, hd.firstChild);
      const nv = pn.querySelectorAll('.phnav button'); hb.addEventListener('click', goHome); nv[0].addEventListener('click', goHome); nv[1].addEventListener('click', putAway);
    }
    statusBar(pn.querySelector('.phbar'));
  }
  function undress(id) { $(id).classList.remove('inphone', 'hacked'); appOn = null; }
  function openApp(name, viaHome) {
    if (modal === 'phone') { $('phone').classList.add('hidden'); modal = null; } else if (!playing()) return;
    appOn = name; phoneBack = !!viaHome;
    if (name === 'burrow' || name === 'squawk') { pcApp = name; openPC(true); }
    else if (name === 'evidence') openBoard(true, true);      // on the phone the board is read-only: connecting is done at home
    else openMenu(APPS[name] || 'journal');
    if (name === 'tasks') taskFresh = 0;
  }
  function goHome() { Sfx.play('type'); if (modal === 'phone') { phView = 'home'; renderPhone(); return; } phoneBack = true; closeTop(); }
  function putAway() { phoneBack = false; if (modal === 'phone') closePhone(); else closeTop(); }
  const callsDue = () => (D.calls || []).filter(c => !(g.st.calls || {})[c.id] && (!c.req || G.cond(g, c.req)));
  // which texts have arrived: req met; a `pool` text only once it has been sent (st.tdel, smsStep); a reply only after
  // your answer (st.treply); a friend's only once they are on DEAD DROP, and never from the dead (texts.js)
  const friendOk = f => { const F = (D.friends || {})[f], d = g.st.drop; return !!(F && d && d.joined && d.joined[f] && !(F.dead && g.st.flags[F.dead])); };
  const textsOn = () => (D.texts || []).filter(t => (!t.req || G.cond(g, t.req)) && (!t.pool || (g.st.tdel || {})[t.id]) && (!t.after || (g.st.treply || {})[t.after[0]] === t.after[1]) && (!t.friend || friendOk(t.friend)));
  const textsUnread = () => { const ts = g.st.tseen || {}; return textsOn().filter(t => !ts[t.id]).length; };
  const missedCalls = () => (D.calls || []).filter(c => (g.st.calls || {})[c.id] === 'missed');
  const hacked = () => !!(g && g.st.flags.phone_hacked && !g.st.flags.phone_clean);
  const phoneCount = () => G.threads(g).filter(t => !g.st.read[t.id]).length + feedUnread() + textsUnread() + missedCalls().length;
  const sayLines = (who, lines) => lines.map(t => { const m = /^@([^:]+):\s*(.*)$/.exec(t); return m ? { who: m[1], text: m[2] } : { who, text: t }; });
  function hideRing() { ringing = null; $('ring').classList.add('hidden'); }
  // texts arrive like calls: a banner drops from the top for a few seconds, tap it to read. One every 14 s at most;
  // `pool` texts are sent at random, one every 3-6 minutes, from whatever is eligible (texts.js)
  let smsNext = 0, smsUntil = 0, poolNext = Date.now() + 90000;
  function hideSms() { smsUntil = 0; $('sms').classList.add('hidden'); }
  function smsStep() {
    const now = Date.now(); if (smsUntil && now > smsUntil) hideSms();
    if (!g.st.flags.day || g.p.down || modal || ringing || bossShown) return;
    if (!g.st.tnote) { g.st.tnote = {}; for (const t of textsOn()) { g.st.tnote[t.id] = 1; if (t.do) G.apply(g, t.do); } flush(); return; }   // a save from before: what is there already came a while ago
    if (now > poolNext) {
      poolNext = now + 180000 + Math.random() * 180000; const del = g.st.tdel = g.st.tdel || {};
      const can = (D.texts || []).filter(t => t.pool && !del[t.id] && (!t.req || G.cond(g, t.req)) && (!t.friend || friendOk(t.friend)));
      if (can.length) del[can[Math.floor(Math.random() * can.length)].id] = 1;
    }
    if (now < smsNext) return;
    const t = textsOn().find(x => !g.st.tnote[x.id]); if (!t) return;
    g.st.tnote[t.id] = 1; smsNext = now + 14000; smsUntil = now + 6000; if (t.do) { G.apply(g, t.do); flush(); }   // some texts change things when they arrive (a clue in a photo, a favour asked)
    $('smsWho').textContent = t.from; $('smsText').textContent = t.t.length > 96 ? t.t.slice(0, 94) + '…' : t.t;
    $('sms').classList.remove('hidden'); Sfx.play('beep'); if (settings.haptics && navigator.vibrate) try { navigator.vibrate([20, 50, 20]); } catch (err) { /* no haptics */ }
  }
  $('sms').addEventListener('pointerdown', (e) => e.stopPropagation());
  $('sms').addEventListener('click', () => { Sfx.unlock(); hideSms(); if (modal !== 'phone') openPhone('msgs'); else { phView = 'msgs'; renderPhone(); } });
  function playCall(c) { (g.st.calls = g.st.calls || {})[c.id] = 'answered'; hideRing(); if (c.do) { G.apply(g, c.do); flush(); } $('phone').classList.add('hidden'); if (modal === 'phone') modal = null; openDlg(sayLines(c.from, c.lines)); }
  function missCall() { if (!ringing) return; const c = ringing; (g.st.calls = g.st.calls || {})[c.id] = 'missed'; hideRing(); toast('Missed call: ' + c.from + '. Voicemail is on your phone.'); }
  function ringStep() {                                // called a couple of times a second from the HUD
    if (!g.st.flags.day || g.p.down) return;          // nobody rings on the first night; the phone itself works from the start
    const now = Date.now();
    if (ringing) { if (now > ringUntil || modal) { missCall(); return; } Sfx.play('ring'); if (settings.haptics && navigator.vibrate) try { navigator.vibrate(60); } catch (err) { /* no haptics */ } return; }
    if (modal || bossShown || now < ringNext) return;
    const c = callsDue()[0]; if (!c) return;
    ringNext = now + 45000;
    if (c.auto) { toast('Your phone does not ring. It has already answered.', 'big'); playCall(c); return; }
    ringing = c; ringUntil = now + 9000; $('ringWho').textContent = c.from; $('ring').classList.remove('hidden');
  }
  $('ring').addEventListener('pointerdown', (e) => e.stopPropagation());
  $('ringYes').addEventListener('click', () => { Sfx.unlock(); if (ringing) playCall(ringing); });
  $('ringNo').addEventListener('click', () => { Sfx.unlock(); missCall(); });
  function openPhone(view) {
    if (modal === 'phone') { closePhone(); return; }
    if (ringing && !modal) { playCall(ringing); return; }
    if (!playing()) return;
    setModal('phone'); phView = typeof view === 'string' ? view : 'home'; $('phone').classList.remove('hidden'); renderPhone(); Sfx.play('tap');
  }
  function closePhone() { $('phone').classList.add('hidden'); closeModal(); }
  function backToPhone() { modal = null; phoneBack = false; openPhone('home'); }
  $('phX').addEventListener('click', putAway);
  $('phHome').addEventListener('click', goHome);
  $('phBack').addEventListener('click', goHome);
  function renderPhone() {
    const hk2 = hacked(), el = $('phone'), body = $('phBody'), c = G.clockOf(g), hh = Math.floor(c / 60), mm = String(Math.floor(c % 60)).padStart(2, '0');
    el.classList.toggle('hacked', hk2); statusBar(el.querySelector('.phbar'));
    body.innerHTML = ''; body.scrollTop = 0; body.classList.toggle('app', phView !== 'home'); $('phHead').classList.toggle('hidden', phView === 'home');
    const back = (title) => { $('phTitle').textContent = title; };
    if (phView === 'drop' || phView.startsWith('drop:')) { renderDrop(body, back); return; }
    if (phView === 'msgs') {
      back('MESSAGES'); const ts = g.st.tseen = g.st.tseen || {}, all = textsOn().slice().reverse(); all.sort((a, b) => (ts[a.id] ? 1 : 0) - (ts[b.id] ? 1 : 0));
      if (!all.length) body.insertAdjacentHTML('beforeend', '<div class="msg">No messages. Nobody knows this number. Good.</div>');
      const rep = g.st.treply = g.st.treply || {};
      for (const t of all) {
        const d = document.createElement('div'); d.className = 'msg' + (ts[t.id] ? '' : ' new'); d.innerHTML = '<b>' + esc(t.from) + '</b>' + (ts[t.id] ? '' : ' <i>NEW</i>') + '<p>' + esc(t.t) + '</p>'; body.appendChild(d); ts[t.id] = 1;
        if (t.reply && rep[t.id]) d.insertAdjacentHTML('beforeend', '<p class="sent">You: ' + esc(rep[t.id]) + '</p>');
        else if (t.reply) { const row = document.createElement('div'); row.className = 'replies'; for (const a of t.reply) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = a; b.addEventListener('click', (e) => { e.stopPropagation(); rep[t.id] = a; Sfx.play('type'); if (t.replyDo && t.replyDo[a]) { G.apply(g, t.replyDo[a]); flush(); } renderPhone(); }); row.appendChild(b); } d.appendChild(row); }
      }
      return;
    }
    if (phView === 'calls') {
      back('CALLS'); const st = g.st.calls || {}, list = (D.calls || []).filter(q => st[q.id]);
      if (!list.length) body.insertAdjacentHTML('beforeend', '<div class="msg">No calls yet.</div>');
      for (const q of list.slice().reverse()) { const d = document.createElement('div'), ms = st[q.id] === 'missed'; d.className = 'msg' + (ms ? ' new' : ''); d.innerHTML = '<b>' + esc(q.from) + '</b> <i>' + (ms ? 'MISSED \u00b7 VOICEMAIL' : 'ANSWERED') + '</i>';
        const b = document.createElement('button'); b.className = 'phbtn'; b.textContent = ms ? '\u25b6 PLAY VOICEMAIL' : '\u25b6 PLAY AGAIN'; b.addEventListener('click', () => playCall(q)); d.appendChild(b); body.appendChild(d); }
      return;
    }
    if (phView === 'l') {
      back('L'); for (const [who, t] of D.lchat || []) body.insertAdjacentHTML('beforeend', '<div class="msg' + (who === 'YOU' ? ' me' : '') + '"><b>' + esc(who) + '</b><p>' + esc(t) + '</p></div>');
      return;
    }
    // the home screen
    const day = !G.isNight(g), w = document.createElement('div'); w.className = 'phw';
    w.innerHTML = '<b>' + (hh % 12 || 12) + ':' + mm + '</b><span>' + (day ? 'NEW AVALON \u00b7 DAY' : 'NEW AVALON \u00b7 NIGHT') + (hk2 ? ' \u00b7 <em>THIS DEVICE IS SHARED</em>' : '') + '</span>'; body.appendChild(w);
    if (hk2) { const hb = document.createElement('div'); hb.className = 'phack'; hb.innerHTML = '<b>\uD83D\uDC41 L HAS YOUR PHONE.</b> It is reading your messages and telling the cameras where you are.';
      const b = document.createElement('button'); b.className = 'phbtn'; b.textContent = g.st.items.deck ? 'HOLD THE DECK TO IT' : 'YOU NEED SOMETHING THAT TALKS MACHINE';
      if (g.st.items.deck) b.addEventListener('click', () => { G.apply(g, { set: 'phone_clean' }); flush(); Sfx.play('secret'); toast('YOUR PHONE IS YOURS AGAIN. PROBABLY.', 'big'); renderPhone(); }); else b.disabled = true;
      hb.appendChild(b); body.appendChild(hb); }
    const grid = document.createElement('div'); grid.className = 'apps';
    const app = (name, ic, col, n, go) => { const b = document.createElement('button'); b.className = 'app2'; b.innerHTML = '<span class="ic" style="background:' + col + '">' + ic + '</span><span>' + esc(name) + '</span>' + (n ? '<i>' + n + '</i>' : ''); b.addEventListener('click', () => { Sfx.play('type'); go(); }); grid.appendChild(b); };
    const sub = (name) => () => openApp(name, true);
    app('TASKS', '\uD83D\uDCCB', '#8a6ad0', taskFresh, sub('tasks'));
    app('MAP', '\uD83D\uDDFA', '#c8a030', 0, sub('map'));
    app('EVIDENCE', '\uD83D\uDCCC', '#b0503a', clueFresh(), sub('evidence'));
    if (g.st.web && Object.keys(g.st.web).length) app('THE WEB', '\uD83D\uDD78', '#7a1a2a', webFresh(), sub('web'));
    if (g.st.drop && Object.keys(g.st.drop.joined || {}).length) app('DEAD DROP', '\uD83D\uDD4A', '#2a6fa8', dropUnread(), () => { phView = 'drop'; renderPhone(); });
    app('POCKETS', '\uD83C\uDF92', '#5a7a8a', 0, sub('pockets'));
    app('BURROW', '\uD83D\uDC07', '#f0c0a0', G.threads(g).filter(t => !g.st.read[t.id]).length, sub('burrow'));
    app(D.feedSite.toUpperCase(), '\uD83D\uDCE3', '#1d9bf0', feedUnread(), sub('squawk'));
    app('MESSAGES', '\uD83D\uDCAC', '#3ac86a', textsUnread(), () => { phView = 'msgs'; renderPhone(); });
    app('CALLS', '\uD83D\uDCDE', '#2aa0a8', missedCalls().length, () => { phView = 'calls'; renderPhone(); });
    app('SETTINGS', '\u2699', '#50545c', 0, sub('settings'));
    if (hk2) app('L', '\uD83D\uDC41', '#6a0a14', 1, () => { phView = 'l'; renderPhone(); });
    body.appendChild(grid);
  }
  function clueLink(t, p) {
    const a = document.createElement('span'), have = !!g.st.clues[p.clue];
    a.className = 'act' + (have ? ' done' : ''); a.textContent = have ? '✓ on your board' : (p.img ? '[Save image]' : '[Pin to board]');
    if (!have) a.addEventListener('click', (e) => { e.stopPropagation(); if (G.takeClue(g, t.id, p.clue)) { Sfx.play('pin'); flush(); a.className = 'act done'; a.textContent = '✓ on your board'; } });
    return a;
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ------------------------------------------------------------ the evidence board
  let boardView = false, sel = null;
  const CLUE_THUMBS = {};
  function openBoard(viewOnly, phone) { if (!phone) { appOn = null; phoneBack = false; } setModal('board'); boardView = viewOnly; sel = null; $('board').classList.remove('hidden'); if (phone) dress('board'); g.st.bseen = Object.keys(g.st.clues).length; renderBoard(); }
  function closeBoard() {
    $('board').classList.add('hidden'); undress('board'); const m = $('boardMsg'); if (m) m.remove(); g.st.bseen = Object.keys(g.st.clues).length; flush();
    const ch = g.st.hyps.h_relay && !chapterShown;
    if (phoneBack && !ch) { backToPhone(); return; }
    phoneBack = false; closeModal(); if (ch) openChapter();
  }
  $('boardX').addEventListener('click', closeBoard);
  const clueIds = () => Object.keys(g.st.clues).sort((a, b) => g.st.clues[a].n - g.st.clues[b].n);
  function renderBoard() {
    const note = $('boardNote'), n = clueIds().length;
    note.textContent = boardView ? 'A photo of your board. Tap a card to read it. Connecting is done on the board at home.' : n < 2 ? 'Collect evidence first: the Burrow, people, places.' : 'Tap two pieces of evidence to connect them with red string.';
    const cards = $('cards'); cards.innerHTML = '';
    for (const id of clueIds()) {
      const c = D.clues[id], el = document.createElement('div');
      el.className = 'card' + (g.st.hoax[id] ? ' hoax' : '') + (sel === id ? ' sel' : ''); el.dataset.id = id;
      el.style.setProperty('--r', ((((id.length * 37 + id.charCodeAt(0) * 13) % 9) - 4) * 0.8) + 'deg');
      const cv = CLUE_THUMBS[id] || (CLUE_THUMBS[id] = Render.thumb(c.img || 'x', 64, 44));
      const copy = document.createElement('canvas'); copy.width = 64; copy.height = 44; copy.className = 'px'; copy.getContext('2d').drawImage(cv, 0, 0);
      el.innerHTML = '<i></i>'; el.appendChild(copy); const b = document.createElement('b'); b.textContent = c.title; el.appendChild(b);
      el.title = c.text;
      el.addEventListener('click', () => tapCard(id, el));
      cards.appendChild(el);
    }
    const th = $('theories'); th.innerHTML = '<h4>THEORIES</h4>';
    const hs = Object.keys(g.st.hyps);
    if (!hs.length) th.innerHTML += '<small style="color:#777">None yet. Connect two things that belong together.</small>';
    for (const id of hs) {
      const H = D.hyps[id], s = g.st.hyps[id], el = document.createElement('div'); el.className = 'hyp' + (H.false ? ' false' : '') + (s.doubt ? ' doubt' : '') + (H.debunk ? ' debunk' : ''); el.innerHTML = `<b>${esc(H.title)}</b><small>${esc(H.text)}</small>`;
      if (H.fieldTest) {                                   // a theory you can go and test: what to look for, then what you saw
        const ft = H.fieldTest, seen = G.cond(g, ft.confirmed), note = document.createElement('p');
        note.className = 'field-note' + (seen ? ' verified' : ''); note.innerHTML = `<b>${seen ? 'WITNESSED' : 'FIELD PREDICTION'}</b>${esc(seen ? ft.result : ft.prompt)}`; el.appendChild(note);
      }
      th.appendChild(el);
    }
    if (sel) { const c = D.clues[sel], el = document.createElement('div'); el.className = 'hyp'; el.style.borderColor = '#ffb300'; el.innerHTML = `<b>SELECTED: ${esc(c.title)}</b><small>${esc(c.text)}</small>`; th.insertBefore(el, th.children[1] || null); }
    requestAnimationFrame(drawStrings);
  }
  function drawStrings() {
    const svg = $('strings'), cork = $('cork'), r0 = cork.getBoundingClientRect();
    svg.setAttribute('width', cork.clientWidth); svg.setAttribute('height', cork.scrollHeight); svg.innerHTML = '';
    const pos = id => { const el = cork.querySelector(`.card[data-id="${id}"]`); if (!el) return null; const r = el.getBoundingClientRect(); return [r.left - r0.left + r.width / 2, r.top - r0.top + 8 + cork.scrollTop]; };
    for (const id in g.st.hyps) {
      const H = D.hyps[id], a = pos(H.a), b = pos(H.b); if (!a || !b) continue;
      const ln = document.createElementNS('http://www.w3.org/2000/svg', 'path'), mx = (a[0] + b[0]) / 2, my = Math.max(a[1], b[1]) + 24;
      ln.setAttribute('d', `M${a[0]},${a[1]} Q${mx},${my} ${b[0]},${b[1]}`); ln.setAttribute('fill', 'none');
      ln.setAttribute('stroke', H.false ? '#c46bff' : H.debunk ? '#2a9a4a' : '#d02a2a'); ln.setAttribute('stroke-width', '2.5');
      if (g.st.hyps[id].doubt) ln.setAttribute('stroke-dasharray', '5 4');
      svg.appendChild(ln);
    }
  }
  function tapCard(id) {
    Sfx.play('pin');
    if (boardView) { const c = D.clues[id]; boardMsg(c.title, c.text, 'no'); return; }
    if (!sel) { sel = id; renderBoard(); return; }
    if (sel === id) { sel = null; renderBoard(); return; }
    const a = sel; sel = null;
    const res = G.connect(g, a, id); flush();
    renderBoard();
    if (res.ok && !res.already) { const H = D.hyps[res.id]; Sfx.play(H.false ? 'falsehyp' : 'hyp'); boardMsg((H.false ? 'IT ALL MAKES SENSE: ' : 'NEW THEORY: ') + H.title, H.text, H.false ? 'false' : ''); if (res.id === 'h_relay') boardMsg('NEW BRANCH: THE DEAD MALL', D.hyps.h_relay.text + ' Close the board.', ''); }
    else if (res.already) boardMsg('ALREADY ON THE BOARD', D.hyps[res.id].title, 'no');
    else { Sfx.play('wrong'); for (const k of [a, id]) { const el = $('cork').querySelector(`.card[data-id="${k}"]`); if (el) { el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); } } boardMsg('NO CONNECTION', res.msg || '', 'no'); }
  }
  function boardMsg(title, txt, cls) {
    const old = $('boardMsg'); if (old) old.remove();
    const m = document.createElement('div'); m.id = 'boardMsg'; m.className = cls || ''; m.innerHTML = `<b>${esc(title)}</b>${esc(txt)}`;
    m.addEventListener('click', () => m.remove()); $('cork').appendChild(m);
    setTimeout(() => { if (m.isConnected) m.remove(); }, cls === 'no' ? 1800 : 4500);
  }

  // ------------------------------------------------------------ menu: journal, evidence, items, map, settings
  let menuTab = 'journal';
  function openMenu(tab) { setModal('menu'); menuTab = tab || menuTab; $('menu').classList.remove('hidden'); dress('menu'); renderMenu(); $('menuBody').scrollTop = 0; Sfx.play('tap'); }
  function closeMenu() { $('menu').classList.add('hidden'); undress('menu'); if (phoneBack) { backToPhone(); return; } closeModal(); }
  $('menuX').addEventListener('click', closeMenu);
  function renderMenu() {
    $('menuTabs').innerHTML = ''; $('menu').querySelector('header b').textContent = APP_NAME[menuTab] || '';
    const body = $('menuBody'); body.innerHTML = '';
    if (menuTab === 'journal') {
      { const tk = document.createElement('div'); tk.id = 'tasks'; body.appendChild(tk); renderTasks(); const h = document.createElement('h4'); h.className = 'isec'; h.textContent = 'JOURNAL'; body.appendChild(h); }
      for (const q of G.journal(g)) {
        const el = document.createElement('div'); el.className = 'qs';
        el.innerHTML = `<h4 class="${q.side ? 'side' : ''}">${esc(q.title)}${q.done ? ' ✓' : ''}</h4>`;
        q.steps.forEach((s, i) => { if (!s.done && i > q.cur) return; const d = document.createElement('div'); d.className = s.done ? 'done' : 'cur'; d.textContent = s.text; el.appendChild(d); });
        body.appendChild(el);
      }
      {                                                    // the rabbit hole: what you still don't know (it only grows)
        const qs = G.questions(g), open = qs.filter(q => q.open), closed = qs.length - open.length;
        if (qs.length) {
          const el = document.createElement('div'); el.className = 'qs asks';
          el.innerHTML = `<h4>OPEN QUESTIONS (${open.length})</h4>` + (closed ? `<div class="done">${closed} answered so far. Every answer opened more.</div>` : '');
          open.slice().reverse().slice(0, 14).forEach(q => { const d = document.createElement('div'); d.className = 'cur' + (q.rival ? ' rival' : ''); d.textContent = (q.rival ? '⇄ ' : '? ') + q.q; el.appendChild(d); });
          if (open.length > 14) { const d = document.createElement('div'); d.className = 'done'; d.textContent = '...and ' + (open.length - 14) + ' older ones you have stopped thinking about. They have not stopped.'; el.appendChild(d); }
          body.appendChild(el);
        }
      }
      const h = document.createElement('button'); h.className = 'btn ad small'; h.textContent = '📺 STUCK? ASK THE BURROW FOR A HINT'; h.addEventListener('click', () => showAd(() => { putAway(); say(G.hint(g), 'THE BURROW'); })); body.appendChild(h);
      const st = document.createElement('div'); st.style.cssText = 'margin-top:10px;font-size:11px;opacity:.7;line-height:1.5';
      st.textContent = `Evidence ${Object.keys(g.st.clues).length}/${Object.keys(D.clues).length} · Theories ${Object.keys(g.st.hyps).filter(k => !D.hyps[k].false).length}/${Object.values(D.hyps).filter(h => !h.false).length} · Things examined ${Object.keys(g.st.seen || {}).length}/${EXAMINABLE} · Heart pieces ${g.st.pieces || 0}/4 · Black-outs ${g.st.deaths} · Obsession ${Math.round(g.st.obs)}%`; body.appendChild(st);
    } else if (menuTab === 'items') {
      const wid = G.weaponOf(g).id, st = g.st;
      // what each tool opens, worked out from the doors and entrances that ask for it
      const opens = {}; for (const k in D.items) if (D.items[k].opens) opens[k] = new Set([].concat(D.items[k].opens));
      for (const id in D.maps) for (const o of D.maps[id].objs) { const it = o.needs && o.needs.item; if (!it || o.k !== 'exit' || !D.maps[o.to]) continue; for (const k of [].concat(it)) (opens[k] = opens[k] || new Set()).add(D.maps[o.to].name); }
      // FOR: who an item is meant for (a talk node that needs the item and takes it, or sets something with it)
      const wants = {}; for (const k in D.scripts) { const ns = D.scripts[k], who0 = (ns.find(x => x.who) || {}).who;
        for (const n of ns) { const who = n.who || who0; if (!who || !n.if || !n.if.item) continue; const takes = [].concat((n.do && n.do.take) || [], ...(n.choices || []).map(c => (c.do && c.do.take) || []));
          for (const it of [].concat(n.if.item)) if (takes.includes(it) || (n.do && n.do.set)) (wants[it] = wants[it] || new Set()).add(who); } }
      const head = (t, n) => { const h = document.createElement('h4'); h.className = 'isec'; h.textContent = t + (n != null ? ' (' + n + ')' : ''); body.appendChild(h); };
      const stat = (label, v, max) => `<span class="st">${label}<i><u style="width:${Math.round(Math.max(0.08, Math.min(1, v / max)) * 100)}%"></u></i></span>`;
      const add = (grid, it, n) => {
        const I = D.items[it] || { name: it.toUpperCase(), desc: '' }, el = document.createElement('div'), W = C.weapons[it]; el.className = 'it' + (W ? ' wpn' + (it === wid ? ' on' : it === st.alt ? ' alt' : '') : '');
        const c = Render.icon(it, 24); c.className = 'px'; el.appendChild(c);
        let extra = '';
        if (W && W.gun) extra = `<div class="stats">${stat('HIT', W.gun.dmg, 2)}${stat('RANGE', W.gun.range, 140)}${stat('SPEED', 0.6 - W.gun.cd, 0.5)}</div><em>${st.items.ammo || 0} BULLETS. TOUCH: PRESS AND DRAG ON THE RIGHT OF THE SCREEN TO AIM AND FIRE. PC: HOLD THE MOUSE BUTTON.</em>`;
        else if (W) extra = `<div class="stats">${stat('HIT', W.dmg, 2)}${stat('REACH', W.reach, 18)}${stat('SPEED', 0.36 - W.time, 0.21)}${stat('PUSH', W.kb, 120)}</div>` + (W.block ? '<em>HOLD AFTER A SWING: BLOCKS SHOTS</em>' : W.reflect ? '<em>SENDS SHOTS BACK</em>' : W.dig ? '<em>DIGS UP X MARKS</em>' : '') + `<span class="eq">${it === wid ? '✔ IN HAND' : 'TAP TO EQUIP'}</span>`;
        else if (opens[it]) { const l = [...opens[it]]; extra = `<em>OPENS: ${esc(l.slice(0, 3).join(', '))}${l.length > 3 ? ' +' + (l.length - 3) + ' more' : ''}</em>`; }
        else if (wants[it]) extra = `<em>FOR: ${esc([...wants[it]].slice(0, 2).join(', '))}</em>`;
        const t = document.createElement('div'); t.innerHTML = `<b>${esc(I.name)}${n > 1 ? ' x' + n : ''}</b><small>${esc(I.desc)}</small>` + extra; el.appendChild(t);
        if (W) { const tag = document.createElement('i'); tag.className = 'hand'; tag.textContent = it === wid ? 'IN HAND' : it === st.alt ? 'OTHER HAND' : 'TAP TO HOLD'; el.appendChild(tag); }
        if (W) el.addEventListener('click', () => { if (G.hold(g, it)) { flush(); Sfx.play('tap'); renderMenu(); } });
        grid.appendChild(el);
      };
      const sum = document.createElement('div'); sum.className = 'isum';
      sum.innerHTML = `<span>$${st.coins}</span><span>♥ ${st.maxHp / 2} hearts</span><span>◔ ${st.pieces || 0}/4 heart pieces</span><span>⚿ ${st.keys || 0} keys</span>` + ((st.items.node || 0) ? `<span>◈ ${st.items.node}/${D.storyNeed} relay cores</span>` : '') + ((st.items.drink || 0) ? `<span>⚡ ${st.items.drink} energy drinks (one saves you from a black-out)</span>` : '');
      body.appendChild(sum);
      const mk = () => { const g2 = document.createElement('div'); g2.className = 'grid'; return g2; };
      const ws = C.weaponOrder.filter(it => st.items[it]);
      if (ws.length) { head('WEAPONS', ws.length); const gr = mk(); ws.forEach(it => add(gr, it, 1)); body.appendChild(gr); const tip = document.createElement('div'); tip.className = 'itip'; tip.textContent = 'Swing three times in rhythm for a FINISHER. Roll through an attack at the last moment for a PERFECT dodge: your next hit is a CRIT.'; body.appendChild(tip); }
      const tools = [], story = [];
      for (const it in st.items) { if (C.weapons[it] || it === 'node' || it === 'drink') continue; const v = st.items[it]; if (!(v === true || v > 0)) continue; ((D.items[it] || {}).stack ? story : tools).push([it, v === true ? 1 : v]); }
      tools.sort((x, y) => (opens[y[0]] ? 1 : 0) - (opens[x[0]] ? 1 : 0));
      if (tools.length) { head('TOOLS AND KEYS', tools.length); const gr = mk(); tools.forEach(([it, n]) => add(gr, it, n)); body.appendChild(gr); }
      if (story.length) { head('COLLECTED', story.length); const gr = mk(); story.forEach(([it, n]) => add(gr, it, n)); body.appendChild(gr); }
      if (!ws.length && !tools.length && !story.length) { const e = document.createElement('div'); e.textContent = 'Empty pockets.'; body.appendChild(e); }
    } else if (menuTab === 'map') {
      // a drawn map of where you are: you, your task, doors, people, chests. Rooms you have not been in stay dark.
      const mc = g.mc, cw = mc.w, chh = mc.h, sc = Math.max(1, Math.min(5, Math.floor(Math.min(640 / cw, 280 / chh)))), cv = document.createElement('canvas'); cv.width = cw * sc; cv.height = chh * sc; cv.className = 'minimap';
      const x2 = cv.getContext('2d'), COL = MAPCOL;
      for (let y = 0; y < chh; y++) for (let x = 0; x < cw; x++) { x2.fillStyle = COL[g.grid[y * cw + x]] || '#6c6a70'; x2.fillRect(x * sc, y * sc, sc, sc); }
      const seenR = g.st.seen || {}; if (!settings.admin) for (const r of mc.rooms) if (!seenR[g.mapId + '/' + r.id]) { x2.fillStyle = 'rgba(8,8,20,0.86)'; x2.fillRect(r.x0 * sc, r.y0 * sc, (r.x1 - r.x0 + 1) * sc, (r.y1 - r.y0 + 1) * sc); }
      if (g.mc.M.outdoor && !settings.admin) { const fg = fogged(cv, g.mapId, sc); x2.clearRect(0, 0, cv.width, cv.height); x2.drawImage(fg, 0, 0); }   // outside: where you haven't been is a blur
      const TT = C.T, dot = (wx, wy, col, r) => { const px = Math.round(wx / TT * sc), py = Math.round(wy / TT * sc); x2.fillStyle = '#0a0a16'; x2.fillRect(px - r - 1, py - r - 1, r * 2 + 3, r * 2 + 3); x2.fillStyle = col; x2.fillRect(px - r, py - r, r * 2 + 1, r * 2 + 1); };
      const inSeen = o => { if (!mc.rooms.length || settings.admin) return true; const rid = G.roomAt(g, o.x, o.y); return !rid || !!seenR[g.mapId + '/' + rid]; };
      for (const o of g.objs) { if (!inSeen(o)) continue; if (o.k === 'exit' && o.live) dot(o.x, o.y, '#7ef0ff', 1); else if (o.k === 'npc') dot(o.x, o.y, '#ffffff', 1); else if (o.k === 'chest' && o.live && !o.open && G.cond(g, o.d.appear)) dot(o.x, o.y, '#ffd23f', 1); }
      if (guide && guide.x != null) dot(guide.x, guide.y, '#ffb020', 2);
      dot(g.p.x, g.p.y, '#ff4a6a', 2);
      const wrap = document.createElement('div'); wrap.className = 'mapwrap';
      const cap = document.createElement('div'); cap.className = 'mapcap'; cap.innerHTML = `<b>${esc(D.maps[g.mapId].name)}</b><span><i style="background:#ff4a6a"></i>you<i style="background:#ffb020"></i>your task<i style="background:#7ef0ff"></i>ways out<i style="background:#fff"></i>people<i style="background:#ffd23f"></i>chests</span>`;
      wrap.appendChild(cap); wrap.appendChild(cv); body.appendChild(wrap);
      if (settings.admin) {
        cap.insertAdjacentHTML('beforeend', '<span style="color:#ff6a8a">ADMIN: tap anywhere on the map to go there</span>');
        cv.style.cursor = 'crosshair';
        cv.addEventListener('click', (e) => {
          const r = cv.getBoundingClientRect(), tx = Math.floor((e.clientX - r.left) / r.width * cw), ty = Math.floor((e.clientY - r.top) / r.height * chh);
          if (adminTeleport(tx, ty)) { putAway(); toast('Teleported.'); }
          else toast('Nowhere to stand near there.');
        });
      }
      const inStation = g.mapId === 'station' && !settings.admin;
      if (inStation) { const n = document.createElement('div'); n.style.cssText = 'margin:8px 0;opacity:.8'; n.textContent = "You can't just leave in the middle of this. Walk out the service door."; body.appendChild(n); }
      // the whole world, stitched (atlas.js); tap a place you know to jump to its list below
      const heads = {};
      worldMap(body, wid => { const h = heads[wid]; if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      // GO TO, one list per region, in the chart's order
      const groups = {}, order = (D.worlds || []).map(w => w.name).concat(['DEEPER IN']), wname = {};
      for (const w of D.worlds || []) wname[w.id] = w.name;
      for (const pl of G.places(g)) { const k = wname[worldOf(pl.map)] || 'DEEPER IN'; (groups[k] = groups[k] || []).push(pl); }
      for (const k of order) {
        if (!groups[k]) continue;
        const h = document.createElement('h4'); h.className = 'isec'; h.textContent = 'GO TO: ' + k + ' (' + groups[k].length + ')'; body.appendChild(h);
        const w = (D.worlds || []).find(v => v.name === k); if (w) heads[w.id] = h;
        const box = document.createElement('div'); box.className = 'places';
        for (const pl of groups[k]) { const bt = document.createElement('button'); bt.className = 'btn ghost'; bt.textContent = '➜ ' + pl.name; bt.disabled = inStation; bt.addEventListener('click', () => { if (G.travel(g, pl.id)) { flush(); putAway(); } }); box.appendChild(bt); }
        body.appendChild(box);
      }
      if (settings.admin) {                                    // every map in the game, found or not: the big open ones first, and a search
        const ids = adminMaps(), h = document.createElement('h4'), find = document.createElement('input'), box = document.createElement('div');
        h.className = 'isec'; h.textContent = 'ADMIN: ANY MAP (' + ids.length + ')'; body.appendChild(h);
        find.className = 'adminfind'; find.type = 'search'; find.placeholder = 'SEARCH A MAP...'; body.appendChild(find);
        box.className = 'places'; let sec = null;
        for (const id of ids) {
          const s2 = adminSec(id); if (s2 !== sec) { sec = s2; const s = document.createElement('div'); s.className = 'admsec'; s.textContent = s2; box.appendChild(s); }
          const bt = document.createElement('button'); bt.className = 'btn ghost'; bt.textContent = '➜ ' + D.maps[id].name + (id === g.mapId ? ' (HERE)' : ''); bt.dataset.n = (D.maps[id].name + ' ' + id).toLowerCase();
          bt.addEventListener('click', () => { adminGo(id); putAway(); }); box.appendChild(bt);
        }
        find.addEventListener('input', () => { const q = find.value.trim().toLowerCase(); for (const b of box.querySelectorAll('button')) b.style.display = !q || b.dataset.n.includes(q) ? '' : 'none'; for (const s of box.querySelectorAll('.admsec')) s.style.display = q ? 'none' : ''; });
        body.appendChild(box);
      }
    } else if (menuTab === 'web') {
      renderWeb(body);
    } else if (menuTab === 'settings') {
      const row = (label, key, cb) => { const el = document.createElement('div'); el.className = 'set'; el.innerHTML = `<span>${label}</span>`; const b = document.createElement('button'); b.className = 'btn small' + (settings[key] ? '' : ' ghost'); b.textContent = settings[key] ? 'ON' : 'OFF'; b.addEventListener('click', () => { settings[key] = !settings[key]; saveSettings(); if (cb) cb(); renderMenu(); }); el.appendChild(b); body.appendChild(el); };
      settingsRows(row, body);
      const sv = document.createElement('div'); sv.style.cssText = 'display:flex;gap:8px;margin-top:10px;flex-wrap:wrap';
      const b1 = document.createElement('button'); b1.className = 'btn small'; b1.textContent = 'SAVE NOW'; b1.addEventListener('click', () => { writeSave(); toast('Saved.'); Sfx.play('save'); }); sv.appendChild(b1);
      const b2 = document.createElement('button'); b2.className = 'btn ghost small'; b2.textContent = 'QUIT TO TITLE'; b2.addEventListener('click', () => { writeSave(); putAway(); toTitle(); }); sv.appendChild(b2);
      body.appendChild(sv);
    }
  }
  // admin: jump to a tile of this map (or the nearest open one), standing on whatever is there
  function adminTeleport(tx, ty) {
    if (!g) return false;
    const T2 = C.T, open = (x, y) => x >= 0 && y >= 0 && x < g.w && y < g.h && !G.SOLID[g.grid[y * g.w + x]] && !g.block[y * g.w + x];
    for (let r = 0; r < 24; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || !open(tx + dx, ty + dy)) continue;
      const p = g.p, x = (tx + dx + 0.5) * T2, y = (ty + dy + 0.5) * T2;
      p.x = x; p.y = y; p._px = x; p._py = y; if (p.kvx != null) { p.kvx = 0; p.kvy = 0; } p.el = G.zPlace(g, x, y); p.swim = g.grid[(ty + dy) * g.w + tx + dx] === '~';
      Sfx.play('tele'); return true;
    }
    return false;
  }
  RH.teleport = adminTeleport;
  // the world: which region every map belongs to. A region's own maps say so (D.worlds); anything else belongs to the
  // nearest region whose maps have a door into it, so a level belongs where its door is.
  let WORLDOF = null;
  function worldOf(id) {
    if (!WORLDOF) {
      WORLDOF = {}; const q = [];
      for (const w of D.worlds || []) for (const m of w.maps) if (D.maps[m] && !WORLDOF[m]) { WORLDOF[m] = w.id; q.push(m); }
      for (let i = 0; i < q.length; i++) for (const o of D.maps[q[i]].objs || []) if (o.k === 'exit' && o.to && D.maps[o.to] && !WORLDOF[o.to]) { WORLDOF[o.to] = WORLDOF[q[i]]; q.push(o.to); }
    }
    return WORLDOF[id] || null;
  }
  function worldsKnown() {
    const k = {}, st = g.st, mark = m => { const w = worldOf(m); if (w) k[w] = 1; };
    for (const m in st.been || {}) mark(m);
    for (const key in st.seen || {}) mark(key.split('/')[0]);
    for (const pl of G.places(g)) mark(pl.map);
    mark(g.mapId);
    if (settings.admin) for (const w of D.worlds || []) k[w.id] = 1;
    return k;
  }
  // the world map: every open-air map drawn where it lies on one sheet (D.atlas, atlas.js), two pixels a tile, baked once.
  // Regions you have not found yet lie under fog, with ??? on the ones next to a place you know; you are the red dot
  // (indoors or underground, at the door you went in by). Tap a place to jump to its GO TO list; the buttons zoom.
  const AK = 2;
  let ATLASIMG = null, ANCHOR = null;
  function atlasImage() {
    if (ATLASIMG) return ATLASIMG;
    const A = D.atlas, [bx0, by0, bx1, by1] = A.bounds, W = bx1 - bx0, H = by1 - by0, rgb = {};
    for (const k in MAPCOL) { const h = MAPCOL[k]; rgb[k] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d'), img = x.createImageData(W, H), d = img.data;
    for (let i = 0; i < W * H; i++) { d[i * 4] = 18; d[i * 4 + 1] = 40; d[i * 4 + 2] = 58; d[i * 4 + 3] = 255; }   // the sea between
    const hidden = {}; for (const w of D.worlds || []) if (w.unmapped) for (const m of w.maps) hidden[m] = 1;   // a town that isn't on any map
    for (const id in A.pos) {
      if (hidden[id]) continue;
      const mc = G.compiled(id), [px, py] = A.pos[id];
      for (let ty = 0; ty < mc.h; ty++) for (let tx = 0; tx < mc.w; tx++) {
        const c = rgb[mc.grid[ty * mc.w + tx]] || [108, 106, 112], i = ((py - by0 + ty) * W + (px - bx0 + tx)) * 4;
        d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
      }
    }
    x.putImageData(img, 0, 0);
    return (ATLASIMG = cv);
  }
  // where a map that isn't on the sheet (a building, a level, a tunnel) sits: at the door it is reached by from the sheet
  function anchorOf(id) {
    const A = D.atlas;
    if (A.pos[id]) return null;
    if (!ANCHOR) {
      ANCHOR = {}; const q = Object.keys(A.pos);
      for (let i = 0; i < q.length; i++) {
        const m = q[i], here = A.pos[m];
        for (const o of D.maps[m].objs || []) {
          if (o.k !== 'exit' || !o.to || !D.maps[o.to] || A.pos[o.to] || ANCHOR[o.to]) continue;
          ANCHOR[o.to] = here ? [here[0] + o.x, here[1] + o.y] : ANCHOR[m]; q.push(o.to);
        }
      }
    }
    return ANCHOR[id] || null;
  }
  function worldMap(body, onPick) {
    const A = D.atlas, WS = D.worlds || []; if (!A || !WS.length) return;
    const known = worldsKnown(), here = worldOf(g.mapId), byId = {}, near = {};
    for (const w of WS) byId[w.id] = w;
    for (const w of WS) for (const l of w.links) { if (known[w.id]) near[l] = 1; if (known[l]) near[w.id] = 1; }
    const base = atlasImage(), [bx0, by0] = A.bounds, W = base.width * AK, H = base.height * AK, TT = C.T;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(base, 0, 0, W, H);
    const rect = id => { const [px, py] = A.pos[id], [w, h] = A.size[id]; return [(px - bx0) * AK, (py - by0) * AK, w * AK, h * AK]; };
    // fog over the places you haven't found (and nothing at all over a place that isn't on any map)
    for (const id in A.pos) { const w = worldOf(id); if (known[w] || (byId[w] && byId[w].unmapped)) continue; x.fillStyle = near[w] ? 'rgba(10,12,26,0.78)' : 'rgba(8,8,18,0.92)'; x.fillRect(...rect(id)); }
    // the region you are in, outlined
    if (here) for (const id in A.pos) if (worldOf(id) === here) { x.strokeStyle = 'rgba(255,74,106,0.9)'; x.lineWidth = 3; x.strokeRect(...rect(id)); }
    // names: in the middle of each region's open-air maps
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 22px system-ui, -apple-system, "Segoe UI", sans-serif';
    for (const w of WS) {
      const ms = w.maps.filter(m => A.pos[m]); if (!ms.length) continue;
      if (!known[w.id] && !near[w.id]) continue;
      let cx = 0, cy = 0; for (const m of ms) { const [rx, ry, rw, rh] = rect(m); cx += rx + rw / 2; cy += ry + rh / 2; } cx /= ms.length; cy /= ms.length;
      if (w.unmapped && !known[w.id]) continue;
      const label = known[w.id] ? w.name + (w.unmapped ? ' (NOT ON ANY MAP)' : '') : '???', tw = x.measureText(label).width;
      x.fillStyle = 'rgba(6,7,16,0.8)'; x.fillRect(cx - tw / 2 - 6, cy - 15, tw + 12, 30);
      x.fillStyle = w.id === here ? '#ff9aae' : known[w.id] ? '#f4ecd8' : 'rgba(170,180,230,0.75)'; x.fillText(label, cx, cy + 1);
    }
    // the old straight tracks (leylines.js): each stone you have read draws its line to the heart stone
    if (D.ley) {
      const wp = s => A.pos[s.map] ? [(A.pos[s.map][0] + s.x - bx0) * AK, (A.pos[s.map][1] + s.y - by0) * AK] : null, c = wp(D.ley.centre);
      if (c) {
        x.save(); x.lineWidth = 3; x.setLineDash([10, 7]); x.strokeStyle = 'rgba(255,200,90,0.85)'; x.shadowColor = '#ffb040'; x.shadowBlur = 8;
        for (const s of D.ley.stones) { const p2 = wp(s); if (!p2 || !g.st.flags[s.id]) continue; x.beginPath(); x.moveTo(p2[0], p2[1]); x.lineTo(c[0], c[1]); x.stroke(); }
        x.setLineDash([]); x.fillStyle = '#ffd27a';
        for (const s of D.ley.stones) { const p2 = wp(s); if (p2 && g.st.flags[s.id]) { x.beginPath(); x.arc(p2[0], p2[1], 6, 0, 7); x.fill(); } }
        if (g.st.flags.ley_done) { x.beginPath(); x.arc(c[0], c[1], 10, 0, 7); x.fill(); }
        x.restore();
      }
    }
    // you
    let me = A.pos[g.mapId] ? [A.pos[g.mapId][0] + g.p.x / TT, A.pos[g.mapId][1] + g.p.y / TT] : anchorOf(g.mapId);
    if (me) {
      const mx = (me[0] - bx0) * AK, my = (me[1] - by0) * AK;
      x.fillStyle = 'rgba(255,74,106,0.3)'; x.beginPath(); x.arc(mx, my, 16, 0, 7); x.fill();
      x.fillStyle = '#ff4a6a'; x.strokeStyle = '#0a0a16'; x.lineWidth = 3; x.beginPath(); x.arc(mx, my, 8, 0, 7); x.fill(); x.stroke();
    }
    const n = WS.filter(w => known[w.id]).length, wrap = document.createElement('div'), cap = document.createElement('div'), view = document.createElement('div');
    wrap.className = 'mapwrap'; wrap.style.marginTop = '10px'; cap.className = 'mapcap';
    cap.innerHTML = `<b>THE WORLD</b><span>${n} OF ${WS.length} PLACES FOUND${here && byId[here] ? ' \u00b7 YOU ARE IN ' + esc(byId[here].name) : ''}</span>`;
    view.style.cssText = 'overflow:auto;max-width:680px;max-height:62vh;border:2px solid #2a2c50;border-radius:4px;background:#12283a;touch-action:pan-x pan-y';
    cv.style.cssText = 'display:block;image-rendering:pixelated;cursor:pointer;width:100%';
    view.appendChild(cv);
    const zb = document.createElement('div'); zb.style.cssText = 'display:flex;gap:6px;margin-top:6px';
    let zoom = 1;
    const setZoom = z => {
      zoom = z; cv.style.width = (100 * z) + '%';
      for (const b of zb.children) b.className = 'btn small' + (+b.dataset.z === z ? '' : ' ghost');
      if (me) requestAnimationFrame(() => { const k = cv.clientWidth / W; view.scrollLeft = (me[0] - bx0) * AK * k - view.clientWidth / 2; view.scrollTop = (me[1] - by0) * AK * k - view.clientHeight / 2; });
    };
    for (const z of [1, 2, 4]) { const b = document.createElement('button'); b.dataset.z = z; b.textContent = z === 1 ? 'WHOLE WORLD' : 'ZOOM x' + z; b.addEventListener('click', () => setZoom(z)); zb.appendChild(b); }
    wrap.appendChild(cap); wrap.appendChild(view); wrap.appendChild(zb); body.appendChild(wrap); setZoom(1);
    cv.addEventListener('click', (e) => {
      const r = cv.getBoundingClientRect(), tx = (e.clientX - r.left) / r.width * W / AK + bx0, ty = (e.clientY - r.top) / r.height * H / AK + by0;
      for (const id in A.pos) { const [px, py] = A.pos[id], [w, h] = A.size[id]; if (tx >= px && ty >= py && tx < px + w && ty < py + h) { const wid = worldOf(id); if (known[wid] && onPick) onPick(wid); return; } }
    });
  }
  // admin: every map you can stand in (the big open map of every region, then the other open maps, then buildings and levels), and a way to step through them
  const ADMTOP = (D.worlds || []).map(w => w.maps[0]).filter(id => D.maps[id]);
  const adminSec = id => ADMTOP.includes(id) ? 'THE WORLDS' : D.maps[id].outdoor ? 'OUTSIDE AND TUNNELS' : 'BUILDINGS AND LEVELS';
  let ADMIDS = null;
  function adminMaps() {
    if (ADMIDS) return ADMIDS;
    const key = id => (ADMTOP.includes(id) ? '0' + String(ADMTOP.indexOf(id)).padStart(2, '0') :D.maps[id].outdoor ? '1' : '2') + D.maps[id].name.replace(/^THE /, '');
    return ADMIDS = Object.keys(D.maps).filter(id => Object.keys(G.compiled(id).spawns).length).sort((a, b) => key(a).localeCompare(key(b)));
  }
  function adminGo(id) { if (!g || !D.maps[id]) return; G.enter(g, id, Object.keys(G.compiled(id).spawns)[0]); flush(); toast(D.maps[id].name); }
  function adminStep(d) { const ids = adminMaps(), k = ids.indexOf(g.mapId); adminGo(ids[((k < 0 ? 0 : k) + d + ids.length) % ids.length]); }
  for (const [b, d] of [['admPrev', -1], ['admNext', 1]]) { $(b).addEventListener('pointerdown', (e) => e.stopPropagation()); $(b).addEventListener('click', () => { Sfx.unlock(); adminStep(d); }); }
  function settingsRows(row, body) {
    row('SOUND', 'sound', () => Sfx.setMuted(!settings.sound));
    if (body) {
      const SIZES = [[0.86, 'SMALL'], [1, 'NORMAL'], [1.16, 'LARGE'], [1.3, 'HUGE']];
      const el = document.createElement('div'); el.className = 'set'; el.innerHTML = '<span>BUTTON SIZE</span>';
      const b = document.createElement('button'); b.className = 'btn small';
      const name = () => (SIZES.find(z => z[0] === settings.btnSize) || SIZES[1])[1]; b.textContent = name();
      b.addEventListener('click', () => { const i = SIZES.findIndex(z => z[0] === settings.btnSize); settings.btnSize = SIZES[(i + 1) % SIZES.length][0]; saveSettings(); applyPad(); b.textContent = name(); });
      el.appendChild(b); body.appendChild(el);
    }
    row('VIBRATE ON PRESS', 'haptics');
    row('SCREEN SHAKE', 'shake');
    row('SMOOTH MOTION (UP TO 120 FPS)', 'smooth');
    row('LEFT-HANDED BUTTONS', 'lefty', () => document.body.classList.toggle('lefty', settings.lefty));
    row('FAST TEXT', 'fastText');
    row('MINIMAP', 'minimap', () => $('minimap').classList.toggle('hidden', !settings.minimap));
    row('ADMIN MODE (TAP THE MAP TO TELEPORT)', 'admin');
    row('GUIDE ARROW (WHERE YOUR TASK IS)', 'guide');
  }

  // ------------------------------------------------------------ lockpick, keypad, hint, item card
  let pick = null;
  function openPick(node) {
    setModal('pick'); $('pick').classList.remove('hidden');
    const hard = Math.max(1, Math.min(3, (node.pick && node.pick.hard) || 1)); pick = { node, pins: 0, t: 0, z0: 0.4, zw: 0.2, spd: 2.2 + 0.55 * (hard - 1), hard }; newZone(); pickLoop();
  }
  function newZone() { pick.zw = (0.24 - pick.pins * 0.04) * (1 - 0.13 * (pick.hard - 1)) * (g.st.items.wrench ? 1.4 : 1); pick.z0 = 0.1 + Math.random() * (0.8 - pick.zw); const z = $('pick').querySelector('.zone'); z.style.left = (pick.z0 * 100) + '%'; z.style.width = (pick.zw * 100) + '%'; $('pick').querySelectorAll('.pins i').forEach((el, i) => el.classList.toggle('on', i < pick.pins)); }
  function pickLoop() { if (!pick) return; pick.t += 1 / 60 * pick.spd; pick.u = (Math.sin(pick.t) + 1) / 2; $('pick').querySelector('.cur').style.left = (pick.u * 100) + '%'; requestAnimationFrame(pickLoop); }
  $('pickGo').addEventListener('click', () => {
    if (!pick) return;
    if (pick.u >= pick.z0 && pick.u <= pick.z0 + pick.zw) { pick.pins++; pick.spd += 0.5; Sfx.play('unlock'); if (pick.pins >= 3) { const n = pick.node; pick = null; $('pick').classList.add('hidden'); modal = null; G.picked(g, n); flush(); pumpUI(); return; } }
    else { pick.pins = Math.max(0, pick.pins - 1); Sfx.play('nope'); }
    newZone();
  });
  $('pickX').addEventListener('click', () => { pick = null; $('pick').classList.add('hidden'); closeModal(); });
  // ------------------------------------------------------------ more mini-games in the lockpick's spirit: quick, one thumb
  //   safe    a needle sweeps the dial: STOP it on the gold notch, three times (it turns back and speeds up each time)
  //   wires   hotwire: tap a wire on the left, then the socket of its colour on the right, before the sparks run out
  //   hack    a terminal: watch the keys light up, then do it back (two rounds, the second one longer)
  //   pocket  lift it: hold LIFT while the mark looks away; let go when he twitches, or he catches you
  // A script node opens one with ui: '<kind>' and pick: { say, do, hard (1 to 3), title, fail: { say } }. Winning runs the
  // pick (G.picked), giving up does nothing, getting caught says pick.fail. The bots win every one (bots.js).
  //   creep   a creaky floor: watch the quiet boards, walk them from memory      tune    hold the dial on a drifting station
  //   shred   swap the strips of a shredded page until it reads                 photo   SNAP when they are in the frame, at a window
  //   decode  turn the cipher wheel until the nonsense is words
  //   route   hacking with the jack: turn the tiles of a circuit board until the signal runs from IN to OUT
  const MINIS = { safe: 'CRACK THE SAFE', wires: 'HOTWIRE IT', hack: 'CRACK THE TERMINAL', pocket: 'LIFT IT', creep: 'CROSS THE FLOOR', tune: 'FIND THE SIGNAL', shred: 'PIECE IT TOGETHER', photo: 'TAKE THE PICTURE', decode: 'TURN THE WHEEL', route: 'JACK IN' };
  let mini = null, miniBox = null;
  function miniDom() {
    if (miniBox) return miniBox;
    const st = document.createElement('style');
    st.textContent = '#mini .box{min-width:280px;max-width:92vw;text-align:center} #mini h3{margin:0 0 4px} #mini .mtip{font-size:11px;opacity:.8;margin:2px 0 6px;min-height:14px}'
      + ' #mini canvas{display:block;margin:0 auto;touch-action:none;max-width:80vw;max-height:46vh} #mini .mbar{height:8px;background:#2a2a40;border-radius:4px;overflow:hidden;margin:6px auto 0;width:240px;max-width:70vw}'
      + ' #mini .mbar i{display:block;height:100%;background:var(--gold,#ffd23f);width:0} #mini .mgrid{display:grid;grid-template-columns:repeat(3,52px);gap:6px;justify-content:center;margin:4px 0}'
      + ' #mini .mgrid button{height:40px;border-radius:6px;background:#2a3040;border:0;border-bottom:3px solid #14161c;font-weight:900;font-size:18px;color:#9ad8ff} #mini .mgrid button.lit{background:#7ef0ff;color:#06202a}'
      + ' #mini .mgrid button.bad{background:#c83232;color:#fff} #mini .mrow{display:flex;gap:10px;justify-content:center;margin-top:8px} #mini #miniGo{user-select:none;-webkit-user-select:none;touch-action:none}';
    document.head.appendChild(st);
    const el = document.createElement('div'); el.id = 'mini'; el.className = 'overlay hidden';
    el.innerHTML = '<div class="box"><h3></h3><div class="mtip"></div><div class="mbody"></div><div class="mrow"><button class="btn" id="miniGo"></button><button class="btn ghost" id="miniX">GIVE UP</button></div></div>';
    document.body.appendChild(el);
    el.querySelector('#miniX').addEventListener('click', () => endMini(false));
    return (miniBox = el);
  }
  const miniKey = e => { if (mini && mini.key) mini.key(e); };
  function openMini(kind, node) {
    const el = miniDom(), body = el.querySelector('.mbody'), tip = el.querySelector('.mtip');
    const old = el.querySelector('#miniGo'), go = old.cloneNode(false); go.id = 'miniGo'; old.replaceWith(go);   // (no listeners left over from the last one)
    setModal('mini'); el.classList.remove('hidden'); body.innerHTML = ''; go.style.display = ''; go.textContent = '';
    el.querySelector('h3').textContent = (node.pick && node.pick.title) || MINIS[kind];
    mini = { kind, node, hard: Math.max(1, Math.min(3, (node.pick && node.pick.hard) || 1)), last: performance.now() };
    MINI[kind](mini, body, go, tip);
    document.addEventListener('keydown', miniKey); document.addEventListener('keyup', miniKey);
    Sfx.play('tap'); miniLoop();
  }
  function miniLoop() { if (!mini) return; const now = performance.now(), dt = Math.min(0.05, (now - mini.last) / 1000); mini.last = now; if (mini.tick) mini.tick(dt); requestAnimationFrame(miniLoop); }
  RH.miniTick = (sec) => { for (let k = 0; mini && k < Math.round(sec * 60); k++) mini.tick(1 / 60); };   // test pages (a hidden pane runs no animation frames)
  RH.mini = () => mini; RH.openMini = (kind, hard) => openMini(kind, { pick: { hard: hard || 1, say: ['(a test)'] } });   // test pages
  function endMini(won, caught) {
    if (!mini) return;
    const n = mini.node; mini = null; miniBox.classList.add('hidden');
    document.removeEventListener('keydown', miniKey); document.removeEventListener('keyup', miniKey);
    if (won) { modal = null; Sfx.play('unlock'); G.picked(g, n); flush(); pumpUI(); return; }
    closeModal();
    if (caught) say(((n.pick && n.pick.fail && n.pick.fail.say) || ['He turns round. You look at the sky. He looks at you for a long, long time.'])[0]);
  }
  const mkCanvas = (w, h) => { const c = document.createElement('canvas'), k = Math.min(2, window.devicePixelRatio || 1); c.width = w * k; c.height = h * k; c.style.width = w + 'px'; c.style.height = h + 'px'; const x = c.getContext('2d'); x.scale(k, k); return [c, x]; };
  const mkBar = body => { const b = document.createElement('div'); b.className = 'mbar'; b.innerHTML = '<i></i>'; body.appendChild(b); return b.firstChild; };
  const MINI = {
    safe(m, body, go, tip) {
      const [cv, x] = mkCanvas(160, 160); body.appendChild(cv);
      Object.assign(m, { done: 0, need: 3, ang: Math.random(), dir: 1, spd: 0.3 + 0.06 * m.hard, tol: 0.034 - 0.006 * m.hard, flash: 0, miss: 0 });
      const gap = (a, b) => Math.abs(((a - b + 1.5) % 1) - 0.5);
      const target = () => { do m.tgt = Math.random(); while (gap(m.tgt, m.ang) < 0.22); };
      target(); go.textContent = 'STOP'; tip.textContent = 'Stop the needle on the gold notch. Three numbers, and it gets quicker.';
      const press = () => {
        if (!mini) return;
        if (gap(m.ang, m.tgt) <= m.tol) { m.done++; m.flash = 0.35; Sfx.play('unlock'); if (m.done >= m.need) { endMini(true); return; } m.dir *= -1; m.spd += 0.12; }
        else { m.done = Math.max(0, m.done - 1); m.miss = 0.35; Sfx.play('nope'); }
        target();
      };
      go.addEventListener('click', press);
      m.key = e => { if (e.type === 'keydown' && (e.code === 'Space' || e.code === 'Enter') && !e.repeat) { e.preventDefault(); press(); } };
      const TAU2 = Math.PI * 2, at = (u, r) => [80 + Math.cos(u * TAU2 - Math.PI / 2) * r, 80 + Math.sin(u * TAU2 - Math.PI / 2) * r];
      m.tick = dt => {
        m.ang = (m.ang + m.dir * m.spd * dt + 1) % 1; m.flash = Math.max(0, m.flash - dt); m.miss = Math.max(0, m.miss - dt);
        x.clearRect(0, 0, 160, 160);
        x.fillStyle = '#1c1e2a'; x.strokeStyle = m.miss ? '#c83232' : m.flash ? '#40c060' : '#8a8aa0'; x.lineWidth = 5; x.beginPath(); x.arc(80, 80, 70, 0, TAU2); x.fill(); x.stroke();
        x.fillStyle = '#ffd23f'; x.beginPath(); x.moveTo(...at(m.tgt - m.tol, 70)); x.arc(80, 80, 70, (m.tgt - m.tol) * TAU2 - Math.PI / 2, (m.tgt + m.tol) * TAU2 - Math.PI / 2); x.lineTo(...at(m.tgt + m.tol, 54)); x.arc(80, 80, 54, (m.tgt + m.tol) * TAU2 - Math.PI / 2, (m.tgt - m.tol) * TAU2 - Math.PI / 2, true); x.fill();
        x.strokeStyle = '#6a6a80'; x.lineWidth = 1.5;
        for (let k = 0; k < 40; k++) { const u = k / 40, [ax, ay] = at(u, 66), [bx, by] = at(u, k % 5 ? 61 : 56); x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); }
        x.fillStyle = '#b8b8c8'; x.font = 'bold 10px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
        for (let k = 0; k < 40; k += 10) x.fillText(String(k), ...at(k / 40, 46));
        const [nx, ny] = at(m.ang, 58); x.strokeStyle = m.flash ? '#7dff9a' : '#ffffff'; x.lineWidth = 3; x.beginPath(); x.moveTo(80, 80); x.lineTo(nx, ny); x.stroke();
        x.fillStyle = '#3a3c50'; x.beginPath(); x.arc(80, 80, 14, 0, TAU2); x.fill();
        for (let k = 0; k < m.need; k++) { x.fillStyle = k < m.done ? '#ffd23f' : '#555'; x.beginPath(); x.arc(80 + (k - 1) * 12, 104, 4, 0, TAU2); x.fill(); }
      };
    },
    wires(m, body, go, tip) {
      const COLS = ['#e04040', '#f0c020', '#3a8cff', '#40c060', '#f0f0f0'], n = Math.min(5, 2 + m.hard), H = 22 + n * 34;
      const [cv, x] = mkCanvas(240, H); body.appendChild(cv); const bar = mkBar(body);
      const yOf = i => 28 + i * 34, LX = 30, RX = 210;
      const deal = () => { do { m.right = [...Array(n).keys()].sort(() => Math.random() - 0.5); } while (m.right.filter((c, i) => c === i).length > (n > 3 ? 1 : 0)); m.conn = Array(n).fill(false); m.sel = -1; m.time = m.limit; };
      m.limit = 15 - 2 * m.hard; deal(); go.style.display = 'none'; m.spark = null;
      tip.textContent = 'Tap a wire, then the socket of the same colour. Before the sparks run out.';
      cv.addEventListener('pointerdown', e => {
        if (!mini) return;
        const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * 240, py = (e.clientY - r.top) / r.height * H;
        for (let i = 0; i < n; i++) {
          if (Math.hypot(px - LX, py - yOf(i)) < 22 && !m.conn[i]) { m.sel = i; Sfx.play('tap'); return; }
          if (Math.hypot(px - RX, py - yOf(i)) < 22 && m.sel >= 0) {
            if (m.right[i] === m.sel) { m.conn[m.sel] = true; m.sel = -1; Sfx.play('beep'); if (m.conn.every(Boolean)) endMini(true); }
            else { m.time -= 2.5; m.spark = { x: RX, y: yOf(i), t: 0.35 }; m.sel = -1; Sfx.play('nope'); }
            return;
          }
        }
      });
      m.tick = dt => {
        m.time -= dt; if (m.time <= 0) { Sfx.play('nope'); deal(); m.spark = { x: 120, y: H / 2, t: 0.5 }; }
        if (m.spark) { m.spark.t -= dt; if (m.spark.t <= 0) m.spark = null; }
        bar.style.width = Math.max(0, m.time / m.limit * 100) + '%'; bar.style.background = m.time < 4 ? '#e04040' : '';
        x.clearRect(0, 0, 240, H); x.fillStyle = '#16181f'; x.fillRect(0, 0, 240, H);
        for (let i = 0; i < n; i++) if (m.conn[i]) { const j = m.right.indexOf(i); x.strokeStyle = COLS[i]; x.lineWidth = 5; x.beginPath(); x.moveTo(LX, yOf(i)); x.bezierCurveTo(120, yOf(i), 120, yOf(j), RX, yOf(j)); x.stroke(); }
        for (let i = 0; i < n; i++) {
          x.fillStyle = COLS[i]; x.beginPath(); x.arc(LX, yOf(i), 10, 0, 7); x.fill();
          if (m.sel === i) { x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.arc(LX, yOf(i), 15, 0, 7); x.stroke(); x.strokeStyle = COLS[i]; x.lineWidth = 4; x.beginPath(); x.moveTo(LX + 10, yOf(i)); x.lineTo(LX + 44, yOf(i)); x.stroke(); }
          x.strokeStyle = COLS[m.right[i]]; x.lineWidth = 4; x.fillStyle = '#0a0b10'; x.beginPath(); x.arc(RX, yOf(i), 10, 0, 7); x.fill(); x.stroke();
        }
        if (m.spark) { x.fillStyle = '#ffe060'; for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283, rr = 6 + (0.35 - m.spark.t) * 40; x.fillRect(m.spark.x + Math.cos(a) * rr - 2, m.spark.y + Math.sin(a) * rr - 2, 4, 4); } }
      };
    },
    hack(m, body, go, tip) {
      const grid = document.createElement('div'); grid.className = 'mgrid'; body.appendChild(grid);
      const keys = ['A', '7', 'F', '3', 'C', '9', 'E', '1', 'B'].map((t, i) => { const b = document.createElement('button'); b.textContent = t; grid.appendChild(b); return b; });
      const deal = len => { m.seq = []; while (m.seq.length < len) { const k = (Math.random() * 9) | 0; if (k !== m.seq[m.seq.length - 1]) m.seq.push(k); } };
      const show = () => { m.phase = 'show'; m.k = 0; m.timer = 0.5; tip.textContent = 'WATCH.'; };
      Object.assign(m, { round: 0, rounds: 2, len: 2 + m.hard }); deal(m.len); show(); go.style.display = 'none';
      keys.forEach((b, i) => b.addEventListener('pointerdown', () => {
        if (!mini || m.phase !== 'input') return;
        if (i === m.seq[m.inp]) {
          b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), 140); Sfx.play('beep'); m.inp++;
          if (m.inp >= m.seq.length) { m.round++; if (m.round >= m.rounds) { tip.textContent = 'ACCESS GRANTED.'; setTimeout(() => endMini(true), 250); m.phase = 'done'; return; } m.len++; deal(m.len); show(); m.timer = 0.9; }
        } else { b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 300); Sfx.play('nope'); show(); m.timer = 1.0; tip.textContent = 'ACCESS DENIED. WATCH AGAIN.'; }
      }));
      m.tick = dt => {
        if (m.phase !== 'show') return;
        m.timer -= dt; if (m.timer > 0) return;
        const step = m.k >> 1, on = (m.k & 1) === 0;
        keys.forEach(b => b.classList.remove('lit'));
        if (step >= m.seq.length) { m.phase = 'input'; m.inp = 0; tip.textContent = 'NOW DO IT BACK. (' + m.seq.length + ' KEYS)'; return; }
        if (on) { keys[m.seq[step]].classList.add('lit'); Sfx.play('beep'); m.timer = 0.42 - 0.04 * m.hard; } else m.timer = 0.16;
        m.k++;
      };
    },
    pocket(m, body, go, tip) {
      const [cv, x] = mkCanvas(200, 120); body.appendChild(cv); const bar = mkBar(body);
      Object.assign(m, { state: 'away', st: 1.4 + Math.random(), prog: 0, need: 1.8 + 0.5 * m.hard, hold: false, turn: 0 });
      go.textContent = 'HOLD TO LIFT';
      const on = () => { m.hold = true; }, off = () => { m.hold = false; };
      go.addEventListener('pointerdown', on); go.addEventListener('pointerup', off); go.addEventListener('pointerleave', off); go.addEventListener('pointercancel', off);
      m.key = e => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); m.hold = e.type === 'keydown'; } };
      const SAY = { away: 'He\'s looking away. Lift.', twitch: 'HE\'S TURNING. LET GO!', look: 'He\'s looking. Don\'t move.' };
      m.tick = dt => {
        m.st -= dt;
        if (m.st <= 0) {
          if (m.state === 'away') { m.state = 'twitch'; m.st = 0.55 - 0.07 * m.hard; }
          else if (m.state === 'twitch') { m.state = 'look'; m.st = 0.7 + Math.random() * 0.8; }
          else { m.state = 'away'; m.st = 1.0 + Math.random() * 1.5 - 0.15 * m.hard; }
        }
        if (m.hold) { if (m.state === 'look') { Sfx.play('nope'); endMini(false, true); return; } m.prog += dt / m.need; if (m.prog >= 1) { endMini(true); return; } }
        m.turn += ((m.state === 'look' ? 1 : m.state === 'twitch' ? 0.35 : 0) - m.turn) * Math.min(1, dt * 10);
        tip.textContent = SAY[m.state]; bar.style.width = (m.prog * 100) + '%';
        // the mark, from behind: a grey suit, and the head turning toward you; the envelope in the pocket, and your hand
        x.clearRect(0, 0, 200, 120); x.fillStyle = m.state === 'look' ? '#3a1418' : '#14161f'; x.fillRect(0, 0, 200, 120);
        x.fillStyle = '#4a4e5c'; x.beginPath(); x.moveTo(40, 120); x.quadraticCurveTo(46, 58, 100, 56); x.quadraticCurveTo(154, 58, 160, 120); x.fill();
        x.fillStyle = '#2e3140'; x.fillRect(120, 84, 26, 30);
        x.fillStyle = '#f2ead8'; x.fillRect(124, 80 - m.prog * 10, 18, 12);
        const hx = 100 + m.turn * 10; x.fillStyle = '#d8b090'; x.beginPath(); x.arc(hx, 38, 20, 0, 7); x.fill();
        x.fillStyle = '#3a2a20'; x.beginPath(); x.arc(100 - m.turn * 4, 34, 20, Math.PI * (0.9 + m.turn * 0.25), Math.PI * (2.1 + m.turn * 0.25)); x.fill();
        if (m.turn > 0.5) { x.fillStyle = '#fff'; x.beginPath(); x.arc(hx + 12, 38, 4, 0, 7); x.fill(); x.fillStyle = '#000'; x.beginPath(); x.arc(hx + 13, 38, 2, 0, 7); x.fill(); }
        if (m.state === 'twitch') { x.fillStyle = '#ffd23f'; x.font = 'bold 22px system-ui, sans-serif'; x.textAlign = 'center'; x.fillText('!', hx, 12); }
        x.fillStyle = m.hold ? '#e8c8a8' : '#c8a888'; x.beginPath(); x.ellipse(150 - m.prog * 8, 108 - (m.hold ? 10 : 0), 12, 8, -0.5, 0, 7); x.fill();
      };
    },
    // creep: a creaky floor. The quiet boards light up, bottom to top; then you walk them from memory. Three creaks and you are heard.
    creep(m, body, go, tip) {
      const rows = 3 + m.hard, CW = 46, RHt = 30, Wd = CW * 3 + 12, H = rows * RHt + 12, [cv, x] = mkCanvas(Wd, H); body.appendChild(cv); const bar = mkBar(body);
      const deal = () => { m.path = []; for (let r = 0; r < rows; r++) { let c; do c = (Math.random() * 3) | 0; while (r && c === m.path[r - 1] && Math.random() < 0.6); m.path.push(c); } };
      const show = () => { m.phase = 'show'; m.k = 0; m.timer = 0.5; m.row = 0; tip.textContent = 'WATCH. The quiet boards.'; };
      Object.assign(m, { noise: 0, max: 3, lit: -1, bad: null }); deal(); show(); go.style.display = 'none'; bar.style.background = '#e04040';
      const step = c => {
        if (!mini || m.phase !== 'input') return;
        if (c === m.path[m.row]) { m.row++; Sfx.play('tap'); if (m.row >= rows) { m.phase = 'done'; tip.textContent = 'Across. Not a sound.'; setTimeout(() => endMini(true), 300); } return; }
        m.noise++; m.bad = { r: m.row, c, t: 0.5 }; Sfx.play('nope');
        if (m.noise >= m.max) { m.phase = 'done'; tip.textContent = 'CREEEAK.'; setTimeout(() => endMini(false, true), 350); return; }
        show(); m.timer = 0.9; tip.textContent = 'CREAK. (' + m.noise + ' of ' + m.max + ') Watch again.';
      };
      cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * Wd; step(Math.max(0, Math.min(2, Math.floor((px - 6) / CW)))); });
      m.key = e => { if (e.type !== 'keydown') return; const c = { ArrowLeft: 0, KeyA: 0, Digit1: 0, ArrowUp: 1, ArrowDown: 1, KeyW: 1, KeyS: 1, Digit2: 1, ArrowRight: 2, KeyD: 2, Digit3: 2 }[e.code]; if (c != null) { e.preventDefault(); step(c); } };
      m.tick = dt => {
        if (m.bad) { m.bad.t -= dt; if (m.bad.t <= 0) m.bad = null; }
        if (m.phase === 'show') {
          m.timer -= dt;
          if (m.timer <= 0) { if (m.k >= rows) { m.phase = 'input'; m.row = 0; m.lit = -1; tip.textContent = 'Now walk it. Bottom to top.'; } else { if (!m.k && !m.noise) tip.textContent = 'WATCH. The quiet boards.'; m.lit = m.k; m.k++; m.timer = 0.5 - 0.05 * m.hard; Sfx.play('beep'); } }
        }
        bar.style.width = (m.noise / m.max * 100) + '%';
        x.clearRect(0, 0, Wd, H); x.fillStyle = '#14110c'; x.fillRect(0, 0, Wd, H);
        for (let r = 0; r < rows; r++) for (let c = 0; c < 3; c++) {
          const bx = 6 + c * CW, by = H - 6 - (r + 1) * RHt, quiet = m.phase === 'show' && m.lit === r && m.path[r] === c, walked = m.phase !== 'show' && r < m.row && m.path[r] === c, bad = m.bad && m.bad.r === r && m.bad.c === c;
          x.fillStyle = bad ? '#c83232' : quiet ? '#ffd23f' : walked ? '#5a7a4a' : (r + c) % 2 ? '#4a3622' : '#54402a'; x.fillRect(bx + 1, by + 1, CW - 2, RHt - 2);
          x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(bx + 1, by + RHt - 4, CW - 2, 3);
          if (m.phase === 'input' && r === m.row) { x.strokeStyle = '#ffffff'; x.lineWidth = 1.5; x.strokeRect(bx + 2, by + 2, CW - 4, RHt - 4); }
          if (walked) { x.fillStyle = '#e8e0c8'; x.beginPath(); x.ellipse(bx + CW / 2, by + RHt / 2, 5, 8, 0, 0, 7); x.fill(); }
        }
      };
    },
    // tune: hold to push the needle up the dial, let go and it slides back. Keep it on the station (it drifts) until you have heard it all.
    tune(m, body, go, tip) {
      const [cv, x] = mkCanvas(240, 84); body.appendChild(cv); const bar = mkBar(body), P = m.node.pick || {}, lines = P.lines || [];
      const log = document.createElement('div'); log.style.cssText = 'font-size:12px;line-height:1.35;min-height:' + (lines.length ? 54 : 0) + 'px;max-width:260px;margin:6px auto 0;text-align:left;opacity:.95'; body.appendChild(log);
      Object.assign(m, { u: 0.1, v: 0, hold: false, prog: 0, t: Math.random() * 6, zw: 0.21 - 0.025 * m.hard, need: 3.4 + 0.9 * m.hard + lines.length * 0.5, shown: 0, c: 0.5 });
      go.textContent = 'HOLD'; const on = () => { m.hold = true; }, off = () => { m.hold = false; };
      go.addEventListener('pointerdown', on); go.addEventListener('pointerup', off); go.addEventListener('pointerleave', off); go.addEventListener('pointercancel', off);
      cv.addEventListener('pointerdown', on); cv.addEventListener('pointerup', off); cv.addEventListener('pointerleave', off); cv.addEventListener('pointercancel', off);
      m.key = e => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); m.hold = e.type === 'keydown'; } };
      const idle = P.hint || 'Hold to turn the dial up. Let go and it slips back. Stay on the signal.';
      m.tick = dt => {
        m.t += dt; m.c = 0.5 + 0.27 * Math.sin(m.t * (0.42 + 0.08 * m.hard)) + 0.06 * Math.sin(m.t * 1.7);
        m.v += (m.hold ? 2.3 : -1.9) * dt; m.v *= Math.exp(-3.2 * dt); m.u += m.v * dt;
        if (m.u < 0) { m.u = 0; m.v = 0; } if (m.u > 1) { m.u = 1; m.v = 0; }
        const off2 = Math.abs(m.u - m.c), inb = off2 < m.zw / 2, near = Math.max(0, 1 - off2 / 0.3);
        m.prog = Math.max(0, Math.min(1, m.prog + (inb ? dt / m.need : -dt * 0.12)));
        const want = Math.min(lines.length, Math.floor(m.prog * (lines.length + 0.999)));
        while (m.shown < want) { const d = document.createElement('div'); d.textContent = lines[m.shown++]; log.appendChild(d); Sfx.play('beep'); }
        if (m.prog >= 1) { endMini(true); return; }
        tip.textContent = inb ? (P.on || 'There. Hold it there.') : idle; bar.style.width = (m.prog * 100) + '%';
        x.clearRect(0, 0, 240, 84); x.fillStyle = '#12141c'; x.fillRect(0, 0, 240, 84);
        x.strokeStyle = inb ? '#7ef0ff' : '#5a6078'; x.lineWidth = 1.5; x.beginPath();        // what you hear: hiss, or a voice
        for (let i = 0; i <= 60; i++) { const px = 10 + i * 220 / 60, n = (Math.sin(i * 12.9898 + m.t * 40) * 43758.5453) % 1, amp = inb ? 12 * Math.sin(i * 0.5 + m.t * 9) * Math.sin(i * 0.11 + m.t * 2) : (4 + 14 * (1 - near)) * n; i ? x.lineTo(px, 26 + amp) : x.moveTo(px, 26 + amp); }
        x.stroke();
        x.fillStyle = '#2a2e3e'; x.fillRect(10, 58, 220, 12); for (let i = 0; i <= 20; i++) { x.fillStyle = '#6a708a'; x.fillRect(10 + i * 11, 58, 1, i % 5 ? 4 : 8); }
        x.fillStyle = 'rgba(126,240,255,' + (0.1 + 0.35 * near) + ')'; x.fillRect(10 + (m.c - m.zw / 2) * 220, 58, m.zw * 220, 12);
        x.fillStyle = '#ffd23f'; x.fillRect(10 + m.u * 220 - 1, 52, 3, 24);
      };
    },
    // shred: a page out of the shredder. Tap two strips to swap them, until it reads.
    shred(m, body, go, tip) {
      const n = 4 + m.hard, SW = Math.floor(216 / n), Wd = SW * n, H = 76, [cv, x] = mkCanvas(Wd + 16, H + 16); body.appendChild(cv);
      const src = document.createElement('canvas'), k = 2; src.width = Wd * k; src.height = H * k; const sx = src.getContext('2d'); sx.scale(k, k);
      const text = String((m.node.pick && m.node.pick.text) || 'THURSDAY').toUpperCase(), words = text.split(' '), rows = []; let cur = '';
      for (const w of words) { if ((cur + ' ' + w).trim().length > 13 && cur) { rows.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); } if (cur) rows.push(cur);
      sx.fillStyle = '#efe8d6'; sx.fillRect(0, 0, Wd, H); sx.fillStyle = '#b8b09a'; for (let y = 10; y < H; y += 9) sx.fillRect(6, y, Wd - 12, 1);
      sx.fillStyle = '#8a1c1c'; sx.fillRect(Wd - 58, 4, 52, 12); sx.fillStyle = '#efe8d6'; sx.font = 'bold 8px system-ui, sans-serif'; sx.textAlign = 'center'; sx.fillText('NOT FOR FILING', Wd - 32, 13);
      const fs = Math.min(26, Math.floor((H - 24) / rows.length)); sx.fillStyle = '#1a1a22'; sx.font = '900 ' + fs + 'px system-ui, sans-serif'; sx.textAlign = 'left'; sx.textBaseline = 'middle';
      rows.forEach((r, i) => { const wdt = sx.measureText(r).width, sc = Math.min(1, (Wd - 14) / wdt); sx.save(); sx.translate(7, 26 + (i + 0.5) * (H - 30) / rows.length); sx.scale(sc, 1); sx.fillText(r, 0, 0); sx.restore(); });
      do { m.order = [...Array(n).keys()].sort(() => Math.random() - 0.5); } while (m.order.some((v, i) => v === i) || m.order.filter((v, i) => i && v === m.order[i - 1] + 1).length > 1);   // (none where it belongs, and no long runs)
      Object.assign(m, { sel: -1, doneT: -1 }); go.style.display = 'none'; tip.textContent = 'Tap two strips to swap them. Make it read.';
      cv.addEventListener('pointerdown', e => {
        if (!mini || m.doneT >= 0) return;
        const r = cv.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.floor(((e.clientX - r.left) / r.width * (Wd + 16) - 8) / SW)));
        if (m.sel < 0) { m.sel = i; Sfx.play('tap'); return; }
        if (m.sel !== i) { const t = m.order[i]; m.order[i] = m.order[m.sel]; m.order[m.sel] = t; Sfx.play('beep'); }
        m.sel = -1;
        if (m.order.every((v, j) => v === j)) { m.doneT = 0.7; tip.textContent = 'It reads.'; Sfx.play('unlock'); }
      });
      m.tick = dt => {
        if (m.doneT >= 0) { m.doneT -= dt; if (m.doneT <= 0) { endMini(true); return; } }
        x.clearRect(0, 0, Wd + 16, H + 16); x.fillStyle = '#16181f'; x.fillRect(0, 0, Wd + 16, H + 16);
        for (let i = 0; i < n; i++) { const gap = m.doneT >= 0 ? 0 : 1, lift = m.sel === i ? -5 : (m.doneT >= 0 ? 0 : (i % 2 ? 2 : -1)); x.drawImage(src, m.order[i] * SW * k, 0, SW * k, H * k, 8 + i * SW + gap, 8 + lift, SW - gap * 2, H);
          if (m.sel === i) { x.strokeStyle = '#ffd23f'; x.lineWidth = 2; x.strokeRect(8 + i * SW + 1, 8 + lift, SW - 2, H); } }
      };
    },
    // photo: somebody walks behind a row of windows, and your hands are not steady. SNAP when they are in the frame, in the open.
    photo(m, body, go, tip) {
      const Wd = 240, H = 120, [cv, x] = mkCanvas(Wd, H); body.appendChild(cv); const bar = mkBar(body), P = m.node.pick || {};
      Object.assign(m, { need: P.need || 3, got: 0, t: Math.random() * 9, fx: 0.2, dir: 1, flash: 0, msg: 0, spd: 0.2 + 0.05 * m.hard, vf: [0, 0] });
      const WINS = [[22, 62], [92, 148], [178, 218]];                                         // where he can be seen: the windows
      go.textContent = 'SNAP'; const base = P.hint || 'Wait until they are in your frame, at a window. Then SNAP.'; tip.textContent = base;
      const snap = () => {
        if (!mini || m.flash > 0.15) return; m.flash = 0.3; Sfx.play('tap');
        const px = 14 + m.fx * (Wd - 28), seen = WINS.some(([a, b]) => px > a + 4 && px < b - 4), inF = Math.abs(px - m.vf[0]) < 20 && Math.abs(58 - m.vf[1]) < 22;
        if (seen && inF) { m.got++; Sfx.play('beep'); tip.textContent = m.got >= m.need ? 'Got it.' : 'Got one. (' + m.got + ' of ' + m.need + ')'; m.msg = 1.2; if (m.got >= m.need) setTimeout(() => endMini(true), 450); }
        else { tip.textContent = seen ? 'Half a shoulder. Hold steadier.' : 'A very good photograph of a wall.'; m.msg = 1.2; Sfx.play('nope'); }
      };
      go.addEventListener('pointerdown', snap); cv.addEventListener('pointerdown', snap);
      m.key = e => { if (e.type === 'keydown' && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); snap(); } };
      m.tick = dt => {
        m.t += dt; if (m.flash > 0) m.flash -= dt; if (m.msg > 0) { m.msg -= dt; if (m.msg <= 0 && m.got < m.need) tip.textContent = base; }
        m.fx += m.dir * m.spd * dt * (0.7 + 0.5 * Math.sin(m.t * 1.3)); if (m.fx > 1) { m.fx = 1; m.dir = -1; } if (m.fx < 0) { m.fx = 0; m.dir = 1; }
        m.vf = [Wd / 2 + Math.sin(m.t * 0.9) * (52 + 8 * m.hard) + Math.sin(m.t * 3.1) * 5, 58 + Math.sin(m.t * 1.7) * 10];
        bar.style.width = (m.got / m.need * 100) + '%';
        x.clearRect(0, 0, Wd, H); x.fillStyle = '#0c0e16'; x.fillRect(0, 0, Wd, H);
        for (const [a, b] of WINS) { x.fillStyle = '#3a3420'; x.fillRect(a, 24, b - a, 66); x.fillStyle = '#c8a850'; x.fillRect(a + 2, 26, b - a - 4, 62); }
        const px = 14 + m.fx * (Wd - 28);                                                    // the one you are here for
        x.save(); x.beginPath(); for (const [a, b] of WINS) x.rect(a + 2, 26, b - a - 4, 62); x.clip();
        x.fillStyle = '#1a1c26'; x.beginPath(); x.arc(px, 48, 9, 0, 7); x.fill(); x.fillRect(px - 10, 57, 20, 31); x.restore();
        for (const [a, b] of WINS) { x.fillStyle = '#3a3420'; x.fillRect((a + b) / 2 - 1, 26, 2, 62); x.fillRect(a + 2, 56, b - a - 4, 2); }
        x.fillStyle = '#1c1e2a'; x.fillRect(0, 90, Wd, 30);
        const [vx, vy] = m.vf; x.strokeStyle = '#ffffff'; x.lineWidth = 2;                   // the viewfinder
        for (const [sx2, sy2] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { x.beginPath(); x.moveTo(vx + sx2 * 24, vy + sy2 * 14); x.lineTo(vx + sx2 * 24, vy + sy2 * 26); x.lineTo(vx + sx2 * 12, vy + sy2 * 26); x.stroke(); }
        x.fillStyle = '#ff4040'; x.fillRect(vx - 1, vy - 1, 2, 2);
        if (m.flash > 0) { x.fillStyle = 'rgba(255,255,255,' + Math.min(0.9, m.flash * 3) + ')'; x.fillRect(0, 0, Wd, H); }
      };
    },
    // decode: a message with every letter slid along the alphabet. Turn the wheel until it is words.
    decode(m, body, go, tip) {
      const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', plain = String((m.node.pick && m.node.pick.word) || 'THURSDAY').toUpperCase(), key = 3 + ((Math.random() * 20) | 0);
      const shift = (s, k2) => s.replace(/[A-Z]/g, c => A[(A.indexOf(c) + k2 + 260) % 26]), cipher = shift(plain, key);
      const top = document.createElement('div'), out = document.createElement('div'), row = document.createElement('div');
      top.style.cssText = 'font:700 13px ui-monospace,monospace;letter-spacing:2px;opacity:.6;margin:4px 0;word-break:break-word;max-width:270px'; top.textContent = cipher;
      out.style.cssText = 'font:900 17px ui-monospace,monospace;letter-spacing:2px;color:#ffd23f;margin:8px auto;min-height:44px;word-break:break-word;max-width:270px';
      row.className = 'mrow'; row.style.marginTop = '2px';
      const mk = (t, d) => { const b = document.createElement('button'); b.className = 'btn ghost'; b.textContent = t; b.addEventListener('pointerdown', () => turn(d)); row.appendChild(b); return b; };
      body.appendChild(top); body.appendChild(out); m.s = 0;
      const draw = () => { out.textContent = shift(cipher, -m.s); };
      const turn = d => { if (!mini) return; m.s = (m.s + d + 26) % 26; Sfx.play('tap'); draw(); tip.textContent = 'Turn the wheel until it is words.'; };
      mk('◀ TURN', -1); mk('TURN ▶', 1); body.appendChild(row); draw();
      go.textContent = 'THAT READS'; tip.textContent = 'Every letter has been slid along the alphabet. Turn the wheel until it is words.';
      const ok = () => { if (!mini) return; if (m.s === key) { Sfx.play('unlock'); endMini(true); } else { Sfx.play('nope'); tip.textContent = 'Still nonsense. Keep turning.'; } };
      go.addEventListener('click', ok);
      m.key = e => { if (e.type !== 'keydown') return; if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); turn(-1); } else if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); turn(1); } else if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); ok(); } };
      m.tick = () => {};
    },
    // route: the jack. A board of traces, every one turned the wrong way: tap a tile to turn it until the signal runs from IN to OUT.
    // A trace is counting down; when it finds you the line drops and the board is dealt again. (The DECK buys you half as long again.)
    route(m, body, go, tip) {
      const GW = 3 + m.hard, GH = m.hard >= 2 ? 4 : 3, CS = Math.min(46, Math.floor(232 / GW)), Wd = GW * CS + 28, H = GH * CS + 8, [cv, x] = mkCanvas(Wd, H); body.appendChild(cv); const bar = mkBar(body);
      const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], rot = b => ((b << 1) | (b >> 3)) & 15, has = (b, d) => (b >> d) & 1;   // bits: N E S W
      const deal = () => {
        const rs = (Math.random() * GH) | 0; let cx = 0, cy = rs, path = [[0, rs]]; const seen = new Set(['0,' + rs]);
        while (cx < GW - 1) {                                                 // a wandering line, left to right
          const opts = [[1, 0], [1, 0], [0, -1], [0, 1]].filter(([ax, ay]) => { const X = cx + ax, Y = cy + ay; return X < GW && Y >= 0 && Y < GH && !seen.has(X + ',' + Y); });
          const [ax, ay] = opts[(Math.random() * opts.length) | 0] || [1, 0]; cx += ax; cy += ay; seen.add(cx + ',' + cy); path.push([cx, cy]);
        }
        m.rs = rs; m.rt = cy; m.t = []; const need = {};
        path.forEach(([px, py], i) => { let b = 0; const pv = i ? path[i - 1] : [px - 1, py], nx = i < path.length - 1 ? path[i + 1] : [px + 1, py]; for (const q of [pv, nx]) for (let d = 0; d < 4; d++) if (px + DX[d] === q[0] && py + DY[d] === q[1]) b |= 1 << d; need[px + ',' + py] = b; });
        for (let y = 0; y < GH; y++) for (let k = 0; k < GW; k++) { let b = need[k + ',' + y] || [5, 10, 3, 6, 12, 9, 7, 14][(Math.random() * 8) | 0]; for (let r = (Math.random() * 4) | 0; r > 0; r--) b = rot(b); m.t.push(b); }
        m.time = m.limit; for (let k = 0; k < 4 && flood(); k++) m.t[m.rs * GW] = rot(m.t[m.rs * GW]);   // (never dealt already solved)
        flood();
      };
      const flood = () => {                                                   // which tiles the signal has reached, and whether it gets out
        m.lit = new Uint8Array(GW * GH); const q = []; if (has(m.t[m.rs * GW], 3)) { m.lit[m.rs * GW] = 1; q.push(m.rs * GW); }
        while (q.length) { const i = q.pop(), k = i % GW, y = (i - k) / GW; for (let d = 0; d < 4; d++) { if (!has(m.t[i], d)) continue; const X = k + DX[d], Y = y + DY[d]; if (X < 0 || Y < 0 || X >= GW || Y >= GH) continue; const j = Y * GW + X; if (!m.lit[j] && has(m.t[j], (d + 2) % 4)) { m.lit[j] = 1; q.push(j); } } }
        const end = m.rt * GW + GW - 1; return !!(m.lit[end] && has(m.t[end], 1));
      };
      Object.assign(m, { limit: (38 - 5 * m.hard) * (g.st.items.deck ? 1.5 : 1), cur: 0, doneT: -1, flash: 0 }); deal(); go.style.display = 'none';
      const base = 'Tap a tile to turn it. Carry the signal from IN to OUT before the trace finds you.'; tip.textContent = base;
      const turn = i => { if (!mini || m.doneT >= 0) return; m.t[i] = rot(m.t[i]); m.cur = i; Sfx.play('tap'); if (flood()) { m.doneT = 0.6; tip.textContent = 'CONNECTED.'; Sfx.play('unlock'); } };
      cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * Wd - 14, py = (e.clientY - r.top) / r.height * H - 4, k = Math.floor(px / CS), y = Math.floor(py / CS); if (k >= 0 && y >= 0 && k < GW && y < GH) turn(y * GW + k); });
      m.key = e => { if (e.type !== 'keydown') return; const k = m.cur % GW, y = (m.cur - k) / GW, mv = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }[e.code];
        if (mv) { e.preventDefault(); m.cur = Math.max(0, Math.min(GH - 1, y + mv[1])) * GW + Math.max(0, Math.min(GW - 1, k + mv[0])); } else if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); turn(m.cur); } };
      m.tick = dt => {
        if (m.doneT >= 0) { m.doneT -= dt; if (m.doneT <= 0) { endMini(true); return; } }
        else { m.time -= dt; if (m.time <= 0) { Sfx.play('nope'); deal(); m.flash = 0.5; tip.textContent = 'TRACED. THE LINE DROPS. AGAIN.'; } }
        if (m.flash > 0) { m.flash -= dt; if (m.flash <= 0) tip.textContent = base; }
        bar.style.width = Math.max(0, m.time / m.limit * 100) + '%'; bar.style.background = m.time < 8 ? '#e04040' : '';
        x.clearRect(0, 0, Wd, H); x.fillStyle = m.flash > 0 ? '#2a1014' : '#0c1016'; x.fillRect(0, 0, Wd, H);
        x.fillStyle = '#7ef0ff'; x.font = 'bold 8px system-ui, sans-serif'; x.textAlign = 'center'; x.fillText('IN', 7, 4 + (m.rs + 0.5) * CS + 3); x.fillStyle = m.doneT >= 0 ? '#7ef0ff' : '#5a6078'; x.fillText('OUT', Wd - 7, 4 + (m.rt + 0.5) * CS + 3);
        for (let i = 0; i < GW * GH; i++) {
          const k = i % GW, y = (i - k) / GW, ox = 14 + k * CS, oy = 4 + y * CS, cxp = ox + CS / 2, cyp = oy + CS / 2, on = m.lit[i];
          x.fillStyle = '#161c26'; x.fillRect(ox + 1, oy + 1, CS - 2, CS - 2);
          if (i === m.cur) { x.strokeStyle = '#ffd23f'; x.lineWidth = 1.5; x.strokeRect(ox + 1.5, oy + 1.5, CS - 3, CS - 3); }
          x.strokeStyle = on ? '#7ef0ff' : '#465066'; x.lineWidth = Math.max(4, CS * 0.16); x.lineCap = 'round';
          for (let d = 0; d < 4; d++) if (has(m.t[i], d)) { x.beginPath(); x.moveTo(cxp, cyp); x.lineTo(cxp + DX[d] * CS / 2, cyp + DY[d] * CS / 2); x.stroke(); }
          x.fillStyle = on ? '#c8fbff' : '#5a6478'; x.beginPath(); x.arc(cxp, cyp, Math.max(3, CS * 0.1), 0, 7); x.fill();
        }
      };
    },
  };
  let pad = null;
  function openPad(node) {
    setModal('pad'); $('pad').classList.remove('hidden'); pad = { node, code: '' }; $('padDisp').textContent = '';
    const k = $('padKeys'); k.innerHTML = '';
    for (const key of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', 'OK']) { const b = document.createElement('button'); b.textContent = key; b.addEventListener('click', () => padKey(key)); k.appendChild(b); }
  }
  function padKey(key) {
    if (!pad) return;
    Sfx.play('beep');
    if (key === 'CLR') pad.code = '';
    else if (key === 'OK') {
      if (G.keypad(g, pad.node, pad.code)) { const ok = pad.node.okSay || 'CLICK. The service door unlocks.'; flush(); $('pad').classList.add('hidden'); pad = null; modal = null; say(ok); return; }
      flush(); const el = $('pad'); el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); pad.code = '';
    } else if (pad.code.length < 4) pad.code += key;
    $('padDisp').textContent = pad.code.replace(/./g, (c, i) => i < pad.code.length ? c : '');
  }
  $('padX').addEventListener('click', () => { pad = null; $('pad').classList.add('hidden'); closeModal(); });
  function openHint() {
    openDlg([{ who: 'THE BURROW', text: 'THE BURROW HOTLINE. Stuck, anon? We can point you somewhere. For a price. (It\'s an ad.)' }],
      [{ t: '📺 Watch an ad for a hint', cb: () => showAd(() => say(G.hint(g), 'THE BURROW')) }, { t: 'Hang up', cb: () => closeModal() }]);
  }
  function openItem(it) {
    const I = D.items[it] || { name: it, desc: '' };
    setModal('get'); const el = $('get'); el.classList.remove('hidden');
    const c = el.querySelector('canvas'), x = c.getContext('2d'); x.clearRect(0, 0, 24, 24); x.drawImage(Render.icon(it, 24), 0, 0);
    el.querySelector('h3').textContent = 'YOU GOT: ' + I.name; el.querySelector('p').textContent = I.desc;
    Sfx.play('item');
  }
  $('get').querySelector('.btn').addEventListener('click', () => { $('get').classList.add('hidden'); closeModal(); });

  // ------------------------------------------------------------ black-outs, ads, the ending, chapter screen
  function openDown() { setModal('down'); $('down').classList.remove('hidden'); }
  $('reviveAd').addEventListener('click', () => showAd(() => { $('down').classList.add('hidden'); modal = null; G.revive(g, true); flush(); }, true));
  $('reviveNo').addEventListener('click', () => { $('down').classList.add('hidden'); modal = null; G.revive(g, false); flush(); });
  function showAd(cb, keepModal) {
    const prev = modal; modal = 'ad'; const el = $('ad'); el.classList.remove('hidden'); let n = 3; $('adT').textContent = n;
    const iv = setInterval(() => { n--; $('adT').textContent = n; if (n <= 0) { clearInterval(iv); el.classList.add('hidden'); modal = keepModal ? prev : (prev === 'ad' ? null : prev); if (prev === 'menu' || prev === 'dlg') modal = null; cb(); } }, 800);
  }
  function openEnding(id) {
    setModal('ending'); const el = $('ending'); el.innerHTML = ''; el.classList.remove('hidden'); Sfx.mood('title');
    const E2 = id && D.endings && D.endings[id];
    if (E2) {
      E2.lines.forEach((t, i) => { const p = document.createElement('p'); p.textContent = t; el.appendChild(p); setTimeout(() => p.classList.add('on'), 600 + i * 2000); });
      setTimeout(() => { el.classList.add('hidden'); modal = null; flush(); writeSave(); say(E2.after); }, 900 + E2.lines.length * 2000 + 1500);
      return;
    }
    const lines = D.ending.concat(['THE NEXT MORNING...']);
    lines.forEach((t, i) => { const p = document.createElement('p'); p.textContent = t; el.appendChild(p); setTimeout(() => p.classList.add('on'), 600 + i * 2000); });
    setTimeout(() => { el.classList.add('hidden'); modal = null; G.morning(g); flush(); writeSave(); say('Your computer pings. A new thread is up on the Burrow. And there\'s a flyer you keep thinking about: the boarded-up mall at the end of Main St.'); }, 900 + lines.length * 2000);
  }
  function openChapter() {
    chapterShown = true; setModal('chapter'); $('chapter').classList.remove('hidden'); Sfx.play('bossdead');
    const s = g.st, mm = Math.floor(s.time / 60);
    $('chStats').innerHTML = [['Time', mm + ' min'], ['Black-outs', s.deaths], ['Evidence', Object.keys(s.clues).length + '/' + Object.keys(D.clues).length], ['Theories', Object.keys(s.hyps).filter(k => !D.hyps[k].false).length + '/' + Object.values(D.hyps).filter(h => !h.false).length],
      ['Secrets', s.persist['station/crack'] === 'broken' ? '1/1' : '0/1'], ['Obsession', Math.round(s.obs) + '%']].map(([a, b]) => `<span>${a}</span><b>${b}</b>`).join('');
    $('chNext').innerHTML = `<b>NEXT: ${esc(D.chapter2.title)}</b><br>${esc(D.chapter2.text)}`;
  }
  $('chX').addEventListener('click', () => { $('chapter').classList.add('hidden'); closeModal(); });

  // ------------------------------------------------------------ hud
  let hk = '', bossShown = null, objT = 0;
  const heartImgs = {};
  function heartCanvas(fill) {
    if (heartImgs[fill]) return heartImgs[fill];
    const c = document.createElement('canvas'); c.width = 9; c.height = 8; const x = c.getContext('2d');
    const rows = ['011011000', '111111100', '111111100', '011111000', '001110000', '000100000'];
    x.fillStyle = '#141626'; x.fillRect(0, 0, 9, 8);
    rows.forEach((r, j) => { for (let i = 0; i < 9; i++) if (r[i] === '1') { x.fillStyle = (fill === 2 || (fill === 1 && i < 4)) ? (j < 2 && i < 3 ? '#ffb0b8' : '#f03a50') : '#4a2a36'; x.fillRect(i, j + 1, 1, 1); } });
    return heartImgs[fill] = c;
  }
  let bodyModal = false;
  // the colours of the ground, for the map app and the minimap
  const MAPCOL = { '#': '#15162a', B: '#3a3c58', T: '#1e3a26', F: '#5a5038', h: '#2c4a30', D: '#c8a040', '~': '#22506e', ',': '#3f6a3c', ':': '#8c8a86', '=': '#3e4050', p: '#4c4e5c', d: '#8a7458', y: '#b4a47c', o: '#77736e', P: '#a09684', b: '#8a6238', w: '#8a6238', I: '#dce6f0', C: '#a89040', M: '#3c4a34', X: '#2a2028', K: '#7a0e14', G: '#6e8040', '%': '#6a5a90', c: '#6c4850', t: '#b0aa9c', n: '#70727a', k: '#8c8c8c', m: '#40424e', s: '#34343e', z: '#74767e' };
  // ---- the minimap, top left: the ground around you, soft and blurred, north up, with glowing spots for where things are:
  // your task (amber, held at the edge when it is further off), ways in and out (cyan), people (white), anyone after you (red).
  // Rooms you have not been in stay dark, as on the map app.
  const MM = { key: '', base: null, next: 0 };
  // what you have seen of each open-air map: 4-tile cells within a few cells of where you have walked (g.st.disc, as hex).
  // The minimap and the MAP app draw the rest blurred and dark. Buildings and levels keep their rooms (g.st.seen) instead.
  const DC = 4, DR = 3;
  let DISC = null;
  function discOf(id) {
    const mc = G.compiled(id), w = Math.ceil(mc.w / DC), h = Math.ceil(mc.h / DC), bits = new Uint8Array(w * h), hex = ((g.st.disc || {})[id]) || '';
    for (let i = 0; i < bits.length; i++) { const v = parseInt(hex[i >> 2] || '0', 16); bits[i] = (v >> (i & 3)) & 1; }
    return { map: id, w, h, bits, ver: 0, cx: null, cy: null };
  }
  function discTick() {
    if (!g || !g.mc.M.outdoor) return;
    if (!DISC || DISC.map !== g.mapId || DISC.g !== g) { DISC = discOf(g.mapId); DISC.g = g; }
    const cx = Math.floor(g.p.x / C.T / DC), cy = Math.floor(g.p.y / C.T / DC); if (cx === DISC.cx && cy === DISC.cy) return;
    DISC.cx = cx; DISC.cy = cy; let ch = false;
    for (let dy = -DR; dy <= DR; dy++) for (let dx = -DR; dx <= DR; dx++) {
      const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= DISC.w || y >= DISC.h || dx * dx + dy * dy > DR * DR + 1) continue;
      const i = y * DISC.w + x; if (!DISC.bits[i]) { DISC.bits[i] = 1; ch = true; }
    }
    if (!ch) return;
    DISC.ver++; let hex = '';
    for (let i = 0; i < DISC.bits.length; i += 4) hex += (DISC.bits[i] | DISC.bits[i + 1] << 1 | DISC.bits[i + 2] << 2 | DISC.bits[i + 3] << 3).toString(16);
    (g.st.disc = g.st.disc || {})[g.mapId] = hex.replace(/0+$/, '');
  }
  RH.disc = () => DISC;
  // the map as you know it: the seen cells sharp, everything else a blur of the same map, darkened (open-air maps only)
  function fogged(sharp, id, k) {
    const D2 = id === g.mapId && DISC && DISC.map === id ? DISC : discOf(id), W = sharp.width, H = sharp.height;
    const small = document.createElement('canvas'); small.width = Math.max(1, Math.ceil(W / (6 * k))); small.height = Math.max(1, Math.ceil(H / (6 * k)));
    const sx = small.getContext('2d'); sx.imageSmoothingEnabled = true; sx.drawImage(sharp, 0, 0, small.width, small.height);
    const out = document.createElement('canvas'); out.width = W; out.height = H; const ox = out.getContext('2d');
    ox.imageSmoothingEnabled = true; ox.drawImage(small, 0, 0, W, H); ox.fillStyle = 'rgba(8,10,22,0.62)'; ox.fillRect(0, 0, W, H);
    const mask = document.createElement('canvas'); mask.width = W; mask.height = H; const mx = mask.getContext('2d'); mx.fillStyle = '#fff';
    for (let y = 0; y < D2.h; y++) for (let x = 0; x < D2.w; x++) if (D2.bits[y * D2.w + x]) mx.fillRect(x * DC * k, y * DC * k, DC * k, DC * k);
    const cut = document.createElement('canvas'); cut.width = W; cut.height = H; const cx2 = cut.getContext('2d');
    cx2.drawImage(sharp, 0, 0); cx2.globalCompositeOperation = 'destination-in'; if ('filter' in cx2) cx2.filter = 'blur(' + (2 * k) + 'px)'; cx2.drawImage(mask, 0, 0);
    ox.drawImage(cut, 0, 0);
    return out;
  }
  function mmBase() {
    const mc = g.mc, w = mc.w, h = mc.h, c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'), img = x.createImageData(w, h), d = img.data, rgb = {};
    for (let i = 0; i < w * h; i++) {
      const hex = MAPCOL[g.grid[i]] || '#6c6a70', v = rgb[hex] || (rgb[hex] = [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16)));
      d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    const seen = g.st.seen || {};
    if (!settings.admin) for (const r of mc.rooms) if (!seen[g.mapId + '/' + r.id]) { x.fillStyle = 'rgba(6,8,18,0.92)'; x.fillRect(r.x0, r.y0, r.x1 - r.x0 + 1, r.y1 - r.y0 + 1); }
    return c;
  }
  function minimap() {
    const cv = $('minimap'), on = !!settings.minimap;
    if (cv.classList.contains('hidden') === on) cv.classList.toggle('hidden', !on);
    if (document.body.classList.contains('mm') !== on) document.body.classList.toggle('mm', on);
    const now = performance.now(); if (!on || now < MM.next) return; MM.next = now + 80;
    const fog = g.mc.M.outdoor && !settings.admin, key = g.mapId + ':' + Object.keys(g.st.seen || {}).length + ':' + (settings.admin ? 1 : 0) + ':' + (fog && DISC ? DISC.ver : '-');
    if (MM.key !== key) { MM.key = key; MM.base = mmBase(); if (fog) MM.base = fogged(MM.base, g.mapId, 1); }
    const x = cv.getContext('2d'), W = cv.width, H = cv.height, Z = 3.4, TT = C.T, p = g.p, cx = p.x / TT, cy = p.y / TT, t = now / 1000;
    const SX = wx => (wx / TT - cx) * Z + W / 2, SY = wy => (wy / TT - cy) * Z + H / 2;
    x.clearRect(0, 0, W, H); x.save();
    const RR = W / 2; x.beginPath(); x.arc(W / 2, H / 2, RR, 0, Math.PI * 2); x.clip();
    x.imageSmoothingEnabled = true; x.globalAlpha = 0.9; if ('filter' in x) x.filter = 'blur(2px)';
    x.drawImage(MM.base, cx - W / Z / 2, cy - H / Z / 2, W / Z, H / Z, 0, 0, W, H);
    x.globalAlpha = 1; if ('filter' in x) x.filter = 'none';
    const spot = (wx, wy, r, rgbs, a, edge) => {
      let sx = SX(wx), sy = SY(wy);
      const ox = sx - W / 2, oy = sy - H / 2, od = Math.hypot(ox, oy); if (od > RR + r) { if (!edge) return; } if (edge && od > RR - 12) { sx = W / 2 + ox / od * (RR - 12); sy = H / 2 + oy / od * (RR - 12); }
      const gr = x.createRadialGradient(sx, sy, 0, sx, sy, r); gr.addColorStop(0, 'rgba(' + rgbs + ',' + a + ')'); gr.addColorStop(0.45, 'rgba(' + rgbs + ',' + a * 0.45 + ')'); gr.addColorStop(1, 'rgba(' + rgbs + ',0)');
      x.fillStyle = gr; x.fillRect(sx - r, sy - r, r * 2, r * 2);
    };
    const near = (o, n) => Math.abs(o.x / TT - cx) < n && Math.abs(o.y / TT - cy) < n;
    const roomOk = o => { if (!g.mc.rooms.length || settings.admin) return true; const rid = G.roomAt(g, o.x, o.y); return !rid || !!(g.st.seen || {})[g.mapId + '/' + rid]; };
    for (const o of g.objs) {
      if (!near(o, 40) || !roomOk(o)) continue;
      if (o.k === 'exit' && o.live) spot(o.x, o.y, 14, '110,220,255', 0.8);
      else if (o.k === 'npc' && o.live !== false) spot(o.x, o.y, 10, '255,255,255', 0.6);
      else if (o.k === 'chest' && o.live && !o.open && G.cond(g, o.d.appear)) spot(o.x, o.y, 11, '255,210,63', 0.7);
    }
    for (const f of g.foes) if (f.alive && !(f.F && f.F.calm && !f.alarmed) && near(f, 40) && roomOk(f)) spot(f.x, f.y, f.boss ? 20 : 12, '255,70,90', f.boss ? 0.95 : 0.75);
    if (guide && guide.x != null && guide.map !== false) spot(guide.x, guide.y, 19 + Math.sin(t * 4) * 3, '255,176,32', 1, true);
    if (g.suspect) spot(g.suspect.x, g.suspect.y, 16 + Math.sin(t * 6) * 3, '255,110,190', 1, true);
    // you: a bright point and a short nose the way you face
    const px = W / 2, py = H / 2; spot(p.x, p.y, 12, '255,74,106', 0.5);
    x.fillStyle = '#fff'; x.beginPath(); x.arc(px, py, 3.2, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(p.face) * 9, py + Math.sin(p.face) * 9); x.stroke();
    // the edges fade into the dark
    const vg = x.createRadialGradient(W / 2, H / 2, RR * 0.6, W / 2, H / 2, RR); vg.addColorStop(0, 'rgba(6,8,18,0)'); vg.addColorStop(1, 'rgba(6,8,18,0.6)');
    x.fillStyle = vg; x.fillRect(0, 0, W, H);
    x.restore();
  }
  function hud() {
    if (bodyModal !== !!modal) { bodyModal = !!modal; document.body.classList.toggle('modal', bodyModal); }
    const p = g.p, s = g.st;
    const key = p.hp + '/' + s.maxHp;
    if (key !== hk) { hk = key; const box = $('hearts'); box.innerHTML = ''; for (let i = 0; i < s.maxHp / 2; i++) { const v = p.hp - i * 2, c = document.createElement('canvas'); c.width = 9; c.height = 8; c.className = 'px'; c.getContext('2d').drawImage(heartCanvas(v >= 2 ? 2 : v === 1 ? 1 : 0), 0, 0); box.appendChild(c); } }
    $('coins').textContent = '$' + s.coins + (s.items.pistol ? '  \u2022 ' + (s.items.ammo || 0) : '');
    discTick(); minimap(); dropTick();
    { const dk = g.p.drunkT > 0 ? Math.min(1, g.p.drunkT / 8) : 0, cv = $('game'); if (dk || cv.style.transform) cv.style.transform = dk ? 'rotate(' + (Math.sin(performance.now() / 700) * 1.6 * dk).toFixed(2) + 'deg) scale(' + (1 + 0.03 * dk).toFixed(3) + ')' : ''; }
    { const ab = $('adminBar'), on = !!settings.admin && !modal; if (ab.classList.contains('hidden') === on) { ab.classList.toggle('hidden', !on); document.body.classList.toggle('adm', on); } if (on && ab.dataset.m !== g.mapId) { ab.dataset.m = g.mapId; const ids = adminMaps(); $('admName').textContent = (ids.indexOf(g.mapId) + 1) + '/' + ids.length + ' ' + D.maps[g.mapId].name; } }
    $('keys').textContent = g.mapId === 'station' ? '🗝 ' + s.keys : '';
    { const ck = $('clock'), n = G.isNight(g); if (ck) { const c = G.clockOf(g), hh = Math.floor(c / 60), mm = Math.floor(c % 60); ck.textContent = (n ? '\u263E ' : '\u2600 ') + (hh % 12 || 12) + ':' + String(mm).padStart(2, '0') + (hh < 12 ? ' AM' : ' PM'); }
      if (lastNight !== null && n !== lastNight) { const M = D.maps[g.mapId]; toast(n ? 'NIGHT FALLS.' : 'MORNING.'); if (M && M.dayMusic && !bossShown) Sfx.mood(n ? M.music || 'night' : M.dayMusic); }
      lastNight = n; }
    if (hudN++ % 40 === 0) { const nu = phoneCount(), bd = phoneBadge(), pn = $('phoneN'); ringStep(); smsStep(); pn.textContent = bd > 9 ? '9+' : bd || ''; pn.style.display = bd ? '' : 'none'; $('phoneBtn').classList.remove('hidden');
      if (lastNu !== null && nu > lastNu && !modal) { toast('\uD83D\uDCF1 Something new online (' + nu + ' unread).'); Sfx.play('beep'); } lastNu = nu; }
    const mirrorStatus = $('mirrorStatus');
    const showMirror = g.mapId === 'observation' && !modal;
    mirrorStatus.classList.toggle('hidden', !showMirror);
    if (showMirror) {
      const state = G.mirrorState(g);
      if (mirrorStatus.dataset.state !== state) {
        mirrorStatus.dataset.state = state;
        mirrorStatus.textContent = { scanning: 'CIVIC MIRROR · SCANNING', tracking: 'CIVIC MIRROR · TRACKING YOU', alert: 'CIVIC MIRROR · ALERT', offline: 'CIVIC MIRROR · CAMERAS OFFLINE' }[state];
      }
    }
    const ob = $('obs'), lv = G.obsLevel(g); ob.className = lv === 2 ? 'high' : lv === 1 ? 'mid' : ''; ob.querySelector('i').style.width = Math.max(4, s.obs) + '%'; $('obsTxt').textContent = lv === 2 ? 'PARANOID' : lv === 1 ? 'OBSESSED' : 'CURIOUS';
    if ((objT -= 1 / 60) <= 0) {
      objT = 0.5; const list = activeTasks(), q = trackedTask(list);
      $('obj').innerHTML = q ? '<b>►</b> ' + esc(q.steps[q.cur].text) : '';
      if (taskSeen) for (const x of list) if (!taskSeen.includes(x.id)) { toast('NEW TASK: ' + x.title, 'clue'); taskFresh++; const b = $('phoneBtn'); b.classList.add('new'); setTimeout(() => b.classList.remove('new'), 4000); }
      taskSeen = list.map(x => x.id);
    }
    // the action button: talk / open / check when something is in front of you and no fight is near
    const tg = G.target(g), fight = g.foes.some(f => f.alive && f.st !== 'idle' && f.ai !== 'relay' && !(f.disguised) && Math.hypot(f.x - p.x, f.y - p.y) < 34);
    actMode = tg && !fight ? 'act' : 'atk';
    const wid = G.weaponOf(g).id, armed = !!s.items[wid] && !p.swim, ab = $('actBtn'), lbl = p.swim ? 'SWIM' : (armed ? '' : '—');
    if (ab.dataset.l !== lbl + wid) { ab.dataset.l = lbl + wid; ab.querySelector('span').textContent = lbl; const c = ab.querySelector('canvas'); c.style.display = armed ? '' : 'none'; ab.classList.toggle('off', !armed); if (armed) { const x = c.getContext('2d'); x.clearRect(0, 0, 24, 24); x.drawImage(Render.icon(wid, 24), 0, 0); } }
    // hold to charge a spin: the ring fills, and blinks when it's ready
    const chg = armed && p.charging && p.swingT <= 0 && p.rollT <= 0 ? Math.min(1, p.chargeT / C.player.spin.charge) : 0;
    ab.style.setProperty('--p', chg.toFixed(2)); ab.classList.toggle('ready', chg >= 1);
    // USE: only when something is in front of you
    { const M = D.maps[g.mapId]; if (M && M.layer != null && depthL != null && depthL !== M.layer + (g.p.el >= 12 ? 1 : 0)) showDepth(g.mapId); }
    const ub = $('useBtn'), ul = tg ? G.label(tg, g) : '', up2 = $('usePrompt');
    up2.classList.toggle('on', !!tg); if (tg && up2.dataset.l !== ul) { up2.dataset.l = ul; up2.querySelector('span').textContent = ul; }
    ub.classList.toggle('hidden', !tg);
    if (ub.dataset.l !== ul) { ub.dataset.l = ul; if (ul) { ub.querySelector('span').textContent = ul; ub.querySelector('em').textContent = USE_ICON[ul] || '✋'; ub.classList.remove('pop'); void ub.offsetWidth; ub.classList.add('pop'); } }
    // the weapon swap button shows what you'd switch to next
    const own = C.weaponOrder.filter(id => s.items[id]), wb = $('wpnBtn'); wb.classList.toggle('hidden', own.length < 2);
    if (own.length >= 2) { const nx = own[(own.indexOf(wid) + 1) % own.length]; if (wb.dataset.n !== nx) { wb.dataset.n = nx; const x = wb.querySelector('canvas').getContext('2d'); x.clearRect(0, 0, 24, 24); x.drawImage(Render.icon(nx, 24), 0, 0); } }
    const rb = $('rollBtn'), rcd = p.rollCd > 0 ? Math.min(1, p.rollCd / (C.player.roll.time + C.player.roll.cd)) : 0; rb.classList.toggle('off', p.rollCd > 0 || p.swim); rb.style.setProperty('--p', rcd.toFixed(2));
    const cb = $('camBtn'); cb.classList.toggle('hidden', !s.items.camera); cb.classList.toggle('off', p.cam < 1 || p.swim);
    if (s.items.camera) cb.style.setProperty('--p', p.cam < C.player.camera.charges ? (p.camT / C.player.camera.recharge).toFixed(2) : '0');
    if (s.items.camera) { const pk = cb.querySelector('.pips'); if (pk.dataset.n !== String(p.cam)) { pk.dataset.n = p.cam; pk.innerHTML = ''; for (let i = 0; i < C.player.camera.charges; i++) { const el = document.createElement('i'); if (i < p.cam) el.className = 'on'; pk.appendChild(el); } if (!cb.dataset.i) { cb.dataset.i = 1; const x = cb.querySelector('canvas').getContext('2d'); x.drawImage(Render.icon('camera', 24), 0, 0); } } }
    // boss bar
    const boss = g.foes.find(f => f.alive && f.boss && f.st !== 'idle' && f.room === g.room);
    $('bossBar').classList.toggle('hidden', !boss);
    if (boss) { $('bossName').textContent = boss.name + (boss.type === 'rex' && boss.phase > 1 ? (boss.phase === 2 ? ' (TRUE FORM)' : ' (ON AIR)') : ''); $('bossHp').style.width = Math.max(0, boss.hp / boss.maxHp * 100) + '%'; }
    // the stick
    { const am = input.aim, ae = $('aim'); if (ae) { if (am && !modal) { ae.classList.remove('hidden'); ae.style.left = am.ox + 'px'; ae.style.top = am.oy + 'px'; const dx = am.x - am.ox, dy = am.y - am.oy, l = Math.hypot(dx, dy), k = l > J.stickR ? J.stickR / l : 1; ae.firstChild.style.transform = `translate(${dx * k}px, ${dy * k}px)`; } else ae.classList.add('hidden'); } }
    const st = input.stick, se = $('stick');
    if (st) { se.classList.remove('hidden', 'rest'); se.style.left = st.ox + 'px'; se.style.top = st.oy + 'px'; const dx = st.x - st.ox, dy = st.y - st.oy, l = Math.hypot(dx, dy), k = l > J.stickR ? J.stickR / l : 1; se.firstChild.style.transform = `translate(${dx * k}px, ${dy * k}px)`; }
    else if (TOUCH && !modal) { se.classList.remove('hidden'); se.classList.add('rest'); se.style.left = (settings.lefty ? innerWidth * 0.82 : innerWidth * 0.16) + 'px'; se.style.top = (innerHeight * 0.7) + 'px'; se.firstChild.style.transform = ''; }
    else se.classList.add('hidden');
    // first-minute hint
    const hint = !s.flags.read_dana && g.mapId === 'home' && s.time < 90 ? 'WALK TO YOUR COMPUTER · ' + (('ontouchstart' in window) ? 'TAP ✋ USE' : 'PRESS SPACE') : '';
    const he = $('hint'); he.classList.toggle('hidden', !hint || modal); if (hint) he.textContent = hint;
  }
  // ------------------------------------------------------------ tasks (an app on the phone): follow the story, or ignore it and explore
  let taskSeen = null, guide = null, guideT = 0;
  const activeTasks = () => G.journal(g).filter(q => !q.done);
  function trackedTask(list) { const t = g.st.track && list.find(q => q.id === g.st.track); return t || list.find(q => !q.side) || list[0]; }
  // ---- DEAD DROP: friends you make on the way down message you what they know (their words: js/data/deaddrop.js)
  const DROP = () => {
    if (g.st.drop) return g.st.drop;
    const d = g.st.drop = { joined: {}, msgs: [], seen: {}, lv: {}, web: {}, hyp: {}, stuckK: null, stuckT: 0, hinted: {}, downAt: -1e9 };
    for (const [t, s] of Object.entries(g.st.web || {})) d.web[t] = s;                       // (nothing old counts as news)
    for (const L of D.levels || []) if (g.st.flags[L.id + '_in']) d.lv[L.id] = 1;
    for (const [h, H] of Object.entries(D.hyps)) if (g.st.clues[H.a] && g.st.clues[H.b]) d.hyp[h] = 1;
    return d;
  };
  const dropUnread = () => { const d = g.st.drop; if (!d) return 0; let n = 0; for (const m of d.msgs) if (!m.read) n++; return n; };
  const pickL = a => a && a.length ? a[Math.floor(Math.random() * a.length)] : null;
  const fillL = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => v[k] != null ? v[k] : m);
  const friendFirst = ids => { const d = DROP(); for (const id of ids) if (d.joined[id]) return id; return null; };
  const clueTitle = c => (D.clues[c] || {}).title || 'something';
  const shortTip = F => { const t = F && FIGHT_TIP[F.ai]; return t ? t.split('. ').slice(0, 2).join('. ').replace(/\.?$/, '.') : ''; };
  let dropNext = 0;
  function dropSend(fid, text) {
    const d = DROP(), F = D.friends[fid]; if (!F || !text) return;
    if (F.dead && g.st.flags[F.dead] && text !== D.deathDrop) return;               // the dead do not write back (mourning.js)
    d.msgs.push({ f: fid, text, at: Math.floor(G.clockOf(g)) }); if (d.msgs.length > 240) d.msgs.shift();
    if (!(modal === 'phone' && phView === 'drop:' + fid)) toast('\u2709 ' + F.name + ': ' + (text.length > 80 ? text.slice(0, 78) + '\u2026' : text), 'drop'); else { d.msgs[d.msgs.length - 1].read = true; renderPhone(); }
    Sfx.play('beep'); if (settings.haptics && navigator.vibrate) try { navigator.vibrate([12, 60, 12]); } catch (err) { /* no haptics */ }
    dropNext = performance.now() + 7000;                                                  // one at a time: nobody likes a group chat that never stops
  }
  function dropDown() { if (!D.friends || !g) return; const d = DROP(); if (g.t - d.downAt < 150 || !d.joined.nurse) return; d.downAt = g.t; setTimeout(() => { if (g) dropSend('nurse', pickL(D.friends.nurse.down)); }, 2500); }
  function dropTick() {
    if (!g || !D.friends || screen !== 'play') return; const now = performance.now(); if (now < dropNext) return; dropNext = now + 1000;
    const d = DROP(), st = g.st, T = D.bossTalk || {}, FR = D.friends;
    // a friend joins the first time you talk to them
    for (const [id, F] of Object.entries(FR)) if (!d.joined[id] && F.npcs.some(n => (st.talked || {})[n])) { d.joined[id] = 1; dropSend(id, F.hi); return; }
    // walking into a place for the first time: someone who knows it warns you about who is at the bottom
    const L = (D.levels || []).find(l => l.id === g.mapId);
    if (L && !d.lv[L.id]) {
      d.lv[L.id] = 1;
      const bo = (D.maps[L.id].objs || []).find(o => o.k === 'foe' && o.id === L.id + 'boss'), BF = bo && C.foes[bo.type], grp = bo && T[bo.type] && T[bo.type].group, grid = L.entry && (L.entry.map === 'district' || L.entry.map === 'concourse');
      const fid = grp === 'family' ? friendFirst(['lottie', 'sal', 'wren']) : grid ? friendFirst(['bench', 'sal', 'wren']) : friendFirst(['sal', 'wren', 'bench']);
      if (fid && BF) { const topic = fid === 'lottie' ? 'family' : fid === 'bench' && grid ? 'grid' : 'dungeon'; dropSend(fid, fillL(pickL(FR[fid][topic] || FR[fid].dungeon), { LEVEL: D.maps[L.id].name, BOSS: BF.name, TIP: shortTip(BF) })); }
      return;
    }
    // a boss beaten, or got away: what it means, and where they went
    for (const [t, s] of Object.entries(st.web || {})) {
      if (!BEAT[s] || d.web[t] === s) continue; d.web[t] = s;
      const B = T[t] || {}, up = (B.up || []).map(webName), v = { BOSS: webName(t), UP: up.join(' and ') || 'nobody they will name', WHERE: whereOf((B.up || []).find(u => u !== 'creditor')) || 'the top of the city' };
      if (s === 'free') { (d.tipDue = d.tipDue || {})[t] = g.t + 75; continue; }
      if (s === 'elite') { const fid = friendFirst(['ophelia', 'dana', 'wren']); if (fid) { dropSend(fid, fillL(pickL(FR[fid].elite || FR.ophelia.elite), v)); return; } continue; }
      if (s === 'fled') { const fid = friendFirst(['wren', 'lottie', 'ophelia', 'dana']); if (fid && FR[fid].fled) { dropSend(fid, fillL(pickL(FR[fid].fled), v)); return; } continue; }
      const fid = friendFirst(['ophelia', 'dana']); if (fid) { dropSend(fid, fillL(pickL((B.up || []).includes('creditor') && FR[fid].creditor ? FR[fid].creditor : FR[fid].beaten), v)); return; }
    }
    for (const [t, at] of Object.entries(d.tipDue || {})) if (g.t > at) {                 // the one you let go pays it back: a name, and a little money
      delete d.tipDue[t]; const B = T[t] || {}; (st.webTips = st.webTips || {})[t] = 1; d.joined.anon = 1; st.coins += 30;
      dropSend('anon', fillL(FR.anon.tip, { BOSS: webName(t), TIE: B.tie || 'I answer to people you will meet.' })); return;
    }
    // side jobs: a friend asks a favour (one at a time), and pays when it's done
    for (const J of D.jobs || []) if (st.flags['job_' + J.id] && st.flags['job_' + J.id + '_done'] && !(d.paid || {})[J.id]) { (d.paid = d.paid || {})[J.id] = 1; G.apply(g, J.reward); flush(); dropSend(J.from, J.thanks); return; }
    if (!(D.jobs || []).some(J => st.flags['job_' + J.id] && !st.flags['job_' + J.id + '_done']) && g.t > (d.jobNext || 90)) {
      const J = (D.jobs || []).find(J => d.joined[J.from] && !st.flags['job_' + J.id]);
      if (J) { d.jobNext = g.t + 240; G.apply(g, { set: 'job_' + J.id }); flush(); dropSend(J.from, J.offer); taskFresh++; return; }
    }
    // two pieces of evidence that make a theory, not pinned yet
    for (const [h, H] of Object.entries(D.hyps)) if (!st.hyps[h] && st.clues[H.a] && st.clues[H.b] && !d.hyp[h]) { d.hyp[h] = 1; const fid = friendFirst(['dana', 'ophelia']); if (fid) { dropSend(fid, fillL(pickL(FR[fid].theory), { A: clueTitle(H.a), B: clueTitle(H.b) })); return; } }
    // stuck on the same step for four minutes of play: a nudge
    const tr = trackedTask(activeTasks()), Q = tr && D.quests.find(x => x.id === tr.id), step = Q && Q.steps[tr.cur], key = tr ? tr.id + '/' + tr.cur : null;
    if (key !== d.stuckK) { d.stuckK = key; d.stuckT = 0; }
    else if (key && !modal) { d.stuckT++; if (d.stuckT > 240 && !d.hinted[key] && step && step.hint) { d.hinted[key] = 1; const fid = friendFirst(['dana', 'wren']); if (fid) dropSend(fid, fillL(pickL(FR[fid].stuck), { STEP: step.text, HINT: step.hint })); } }
  }
  function renderDrop(body, back) {
    const d = DROP(), FR = D.friends;
    if (phView === 'drop') {
      back('DEAD DROP'); body.insertAdjacentHTML('beforeend', '<div class="droph">END-TO-END. NOBODY READS THIS. ALLEGEDLY.</div>');
      const ids = Object.keys(d.joined).sort((a, b) => { const la = d.msgs.filter(m => m.f === a).length ? d.msgs.map(m => m.f).lastIndexOf(a) : -1, lb = d.msgs.map(m => m.f).lastIndexOf(b); return lb - la; });
      for (const id of ids) {
        const F = FR[id], mine = d.msgs.filter(m => m.f === id), last = mine[mine.length - 1], n = mine.filter(m => !m.read).length, row = document.createElement('div'); row.className = 'dropl';
        row.innerHTML = '<span class="av" style="background:' + F.col + '">' + esc(F.ic) + '</span><span class="tx"><b>' + esc(F.name) + '</b><span>' + esc(last ? last.text : F.handle) + '</span></span>' + (n ? '<i class="n">' + n + '</i>' : '');
        row.addEventListener('click', () => { Sfx.play('tap'); phView = 'drop:' + id; renderPhone(); }); body.appendChild(row);
      }
      return;
    }
    const id = phView.slice(5), F = FR[id]; back(F ? F.name : 'DEAD DROP');
    body.insertAdjacentHTML('beforeend', '<div class="droph">' + esc(F ? F.handle.toUpperCase() : '') + ' \u00b7 <a href="#" id="dropBack" style="color:inherit">ALL CHATS</a></div>');
    for (const m of d.msgs) if (m.f === id) { m.read = true; const hh = Math.floor(m.at / 60) % 24, mm = String(m.at % 60).padStart(2, '0'), b = document.createElement('div'); b.className = 'bub'; b.style.setProperty('--fc', F.col); b.innerHTML = esc(m.text) + '<small>' + ((hh % 12) || 12) + ':' + mm + (hh < 12 ? ' AM' : ' PM') + '</small>'; body.appendChild(b); }
    const bk = $('dropBack'); if (bk) bk.addEventListener('click', (e) => { e.preventDefault(); phView = 'drop'; renderPhone(); });
    requestAnimationFrame(() => { body.scrollTop = body.scrollHeight; });
  }
  // ---- the briefing at the top of TASKS: where you are and what is left down here (fights, the relay, the boss, and how that
  // kind of boss fights), and for the task you follow, which pieces of it you already hold and where to go next
  const FIGHT_TIP = {
    brawler: 'It winds up, then lunges. Roll through the lunge and hit it while it gets its breath back. Hold the attack to charge a spin when it is dazed.',
    floater: 'It drifts out of reach and fires rings. Every ring has a gap: walk through the gap, then hit it while it winds up the next one.',
    shooter: 'It keeps its distance and throws darts. Come in at an angle, roll through a dart, swing twice, and back off.',
    galleria: 'It cannot move while you watch it with the lights on. Flash it with the camera, or turn your back, charge a spin and let it come.',
  };
  // RIGHT HERE: what is shut around you and what opens it (sensor gates, keys, fights, power, levers, plates, locked ways
  // in, the dark, the HUM). The task says where to go; this says what to do once you are there. A player stood at the
  // WAVE 9 control room gate with no idea it wanted three camera flashes.
  // what opens a shut door: [icon, the phone's tip, the short line when you walk into it] (null: nothing useful to say).
  // One place for it, so the phone and the door never disagree
  function doorWhy(o) {
    const s = g.st, M = D.maps[g.mapId], mc = g.mc, d = o.d || {}, wf = [].concat((d.when && d.when.flag) || []), f = wf.find(x => !s.flags[x]) || wf[0], n = x => esc((C.foes[x] || {}).name || 'whoever guards it');
    const sets = (name, fl) => (D.scripts[name] || []).some(x => [].concat((x.do && x.do.set) || []).concat((x.pick && x.pick.do && x.pick.do.set) || []).includes(fl));
    const mg = f && M.objs.find(x => x.act && (D.scripts[x.act] || []).some(nd => nd.ui && MINIS[nd.ui] && nd.pick && [].concat((nd.pick.do || {}).set || []).includes(f)));   // (a door on a mini-game: the motor to hotwire, the terminal to crack)
    if (mg && o.kind !== 'biglock' && o.kind !== 'lock') { const nd = D.scripts[mg.act].find(x => x.ui && MINIS[x.ui]), what = nd.ui === 'wires' ? 'The door motor in this room has had its wires pulled: hotwire it' : nd.ui === 'hack' ? 'A terminal in this room controls this door: crack it' : 'Something in this room opens it'; return ['&#128295;', what + ' (walk up to it and press USE).', what.replace(' in this room', '') + '.']; }
    const MK = esc((D.items.masterkey || {}).name || 'MASTER KEYCARD');
    if (o.kind === 'biglock') return ['&#128273;', s.items.masterkey ? 'The big steel door: you have the ' + MK + '. Walk up to it and press USE.' : 'The big steel door takes the ' + MK + '. The toughest one in this place guards it.', s.items.masterkey ? 'Press USE: you have the ' + MK + '.' : 'It takes the ' + MK + '.'];
    if (o.kind === 'lock') {
      const card = g.objs.find(c => c.k === 'chest' && !c.open && c.d.give === 'key'), carrier = card && g.foes.find(x => x.alive && x.d && x.d.carry === card.id);
      const hid = card && card.d.appear && !G.cond(g, card.d.appear), fr = hid && [].concat(card.d.appear.flag || []).map(fl => mc.rooms.find(r => r.clear === fl)).find(Boolean);   // (a card that turns up once a room is won)
      const where = carrier ? ' One of the guards on this floor carries the keycard: put them down and pick it up.' : fr ? ' The keycard turns up once everyone in ' + esc(fr.name) + ' is down.' : hid ? ' The keycard has not turned up yet: keep clearing this floor.' : card && card.d.card ? ' The keycard is lying on this floor' + (s.flags[card.id + '_drop'] ? ', where its guard went down' : '') + ': walk over it to pick it up.' : card ? ' There is a key in a chest on this floor.' : ' Keys turn up in chests and on guards.';
      if (!s.keys && !card) return ['&#128273;', 'A locked door. This floor\'s key is already picked up, so it opens for you: walk up to it and press USE.', 'Press USE to open it.'];   // (keys spent on another floor: see 'door' in game.js)
      return ['&#128273;', 'A locked door: it takes a KEY (you have ' + (s.keys || 0) + ').' + (s.keys ? ' Walk up to it and press USE.' : where), s.keys ? 'Press USE to unlock it.' : 'Locked.' + where];
    }
    if (d.trap && g.room === d.trap) { const b = g.foes.find(x => x.alive && x.boss && x.room === d.trap); if (b) return ['&#9760;', 'Sealed in with ' + n(b.type) + '. The door opens when it is down.', 'Sealed in. It opens when ' + n(b.type) + ' is down.']; }
    if (d.lock && g.locked && g.locked[d.lock]) return ['&#128680;', 'LOCKDOWN: the doors shut when the fight started. Beat everyone in here, or smash the red alarm box on the wall.', 'LOCKDOWN. Beat everyone in here, or smash the red alarm box.'];
    const wi = d.when && d.when.item && [].concat(d.when.item).find(k => !s.items[k]);
    if (wi) { const nm = esc((D.items[wi] || {}).name || wi.toUpperCase()); return ['&#128273;', 'This door takes the ' + nm + '.', 'It takes the ' + nm + '.']; }
    if (!f) return null;
    if (M.objs.some(x => x.k === 'zone' && [].concat(x.set || []).includes(f)) && /_cut\d+$/.test(f)) return ['&#8634;', 'A shortcut, locked from this side. Reach the room behind it the long way round and it opens for good.', 'A shortcut, locked from this side. Get behind it the long way round and it opens for good.'];
    const sens = g.objs.filter(x => x.k === 'sensor' && x.group + '_open' === f);
    if (sens.length) {
      const lit = sens.filter(x => x.lit > 0).length, hold = Math.round((C.sensors[sens[0].group] || C.sensors.film).hold), cam = s.items.camera ? '' : ' You need the CAMERA first.';
      if (sens.length === 1) return ['&#128248;', 'This door opens when you flash the sensor beside it (a post with a red light) with the CAMERA button. Stand a few steps away and face it.' + cam, 'Wired to a light sensor: flash its red-light post with your CAMERA.' + cam];
      return ['&#128248;', 'This gate is wired to ' + sens.length + ' light sensors: the posts with a red light. Flash every one with the CAMERA button within ' + hold + ' seconds. Stand where you can turn to each: you get 3 flashes.' + (lit ? ' Lit now: ' + lit + ' of ' + sens.length + '.' : '') + cam,
        'Wired to ' + sens.length + ' light sensors (the red-light posts). Flash ' + (sens.length === 2 ? 'both' : 'all ' + sens.length) + ' with your CAMERA within ' + hold + ' seconds.' + cam];
    }
    const R = mc.rooms.find(r => r.clear === f);
    if (R) { const al = M.objs.some(x => x.drop === 'alarm' && x.flag === f) ? ', or when you smash its red alarm box' : ''; return ['&#9876;', 'This door opens when everyone in ' + esc(R.name) + ' is down' + al + '.', 'It opens when everyone in ' + esc(R.name) + ' is down' + al + '.']; }
    if (M.objs.some(x => x.act && (D.scripts[x.act] || []).some(n => n.ui === 'keypad' && [].concat((n.ok || {}).set || []).includes(f)))) return ['&#128290;', 'A keypad on the back wall opens this door. The code is written down somewhere in this room: look for a note.', 'A keypad opens it. The code is on a note somewhere in here.'];
    if (M.objs.some(x => x.k === 'plate' && x.set === f)) return wf.length > 1 ? ['&#9635;', 'Two pressure plates open this: push a block onto each (' + wf.filter(x => s.flags[x]).length + ' of ' + wf.length + ' down).', 'Two pressure plates open it: a block on each. (Stuck? USE a block to put it back.)'] : ['&#9635;', 'A pressure plate opens this: walk into the block to push it onto the plate. If it gets stuck, press USE on it to put it back.', 'A pressure plate opens it: push the block onto the plate. (Stuck? USE the block to put it back.)'];
    const LV = M.objs.find(x => x.kind === 'lever' && x.act && sets(x.act, f));
    if (LV) {   // (one lever, or a row of them in one room, whose order is often on a plaque on its wall)
      const LR = mc.rooms.find(r => LV.x >= r.x0 && LV.x <= r.x1 + 1 && LV.y >= r.y0 && LV.y <= r.y1 + 1), inR = (x, m) => LR ? x.x >= LR.x0 - m && x.x <= LR.x1 + 1 + m && x.y >= LR.y0 - m && x.y <= LR.y1 + 1 + m : Math.hypot(x.x - LV.x, x.y - LV.y) < 12;
      const lv = M.objs.filter(x => x.kind === 'lever' && inR(x, 0)).length, pq = M.objs.some(x => /plaque/.test(x.kind || '') && inR(x, 1.5));
      if (lv < 2) return ['&#9881;', 'A lever in this place opens it: find it and pull it.', 'A lever in here opens it.'];
      return ['&#9881;', 'The ' + lv + ' levers in here open it. ' + (pq ? 'The plaque on the wall gives the order; a' : 'Pull them in the right order: a') + ' wrong pull resets them all.', 'The ' + lv + ' levers open it' + (pq ? '. Read the plaque for the order.' : ', in the right order.')];
    }
    if (/_power$/.test(f)) return ['&#9889;', 'No power to this door. Take the stairs down: the breaker is in the last room of the floor below. Then come back up.', 'No power. The breaker is in the last room of the floor below.'];
    const boss = M.objs.find(x => x.k === 'foe' && x.dead === f) || ({ dale_dead: { type: 'dale' }, rex_dead: { type: 'rex' } })[f];
    if (boss) return ['&#9760;', 'This opens when ' + n(boss.type) + ' is down.', 'It opens when ' + n(boss.type) + ' is down.'];
    const by = M.objs.find(x => (x.act && sets(x.act, f)) || (x.k === 'npc' && x.dlg && sets(x.dlg, f)));
    if (by) return by.k === 'npc' ? ['&#128161;', 'Somebody in this place can open it: talk to everyone here.', 'Shut. Somebody in here can open it: talk to everyone.'] : ['&#128161;', 'Something in this place opens it: look for a panel, a switch or a terminal to use.', 'Shut. A panel, a switch or a terminal in here opens it.'];
    return null;
  }
  function hereTips() {
    const out = [], s = g.st, mc = g.mc, TT = C.T, room = g.room ? mc.rooms.find(r => r.id === g.room) : null;
    const near = o => room ? o.x / TT >= room.x0 - 2 && o.x / TT <= room.x1 + 3 && o.y / TT >= room.y0 - 2 && o.y / TT <= room.y1 + 3 : Math.hypot(o.x - g.p.x, o.y - g.p.y) < 16 * TT;
    const add = (i, t) => { if (!out.some(r => r[1] === t)) out.push([i, t]); };
    if (room && g.locked && g.locked[room.id] && !(room.clear && s.flags[room.clear])) add('&#128680;', 'LOCKDOWN: the doors shut when the fight started. Beat everyone in here, or smash the red alarm box on the wall.');
    for (const o of g.objs) if (o.k === 'door' && !o.open && near(o)) { const w = doorWhy(o); if (w && w[0] !== '&#8634;') add(w[0], w[1]); }   // (a shortcut is no job: only the door itself says so)
    for (const o of g.objs) if (o.k === 'exit' && o.d && o.d.needs && near(o) && !G.cond(g, o.d.needs) && !(o.d.show && !G.cond(g, o.d.show))) {
      const miss = [].concat(o.d.needs.item || []).filter(k => !s.items[k]);
      if (miss.length) add('&#128274;', 'A way through near you needs: ' + miss.map(k => esc((D.items[k] || {}).name || k.toUpperCase())).join(' + ') + '.');
      for (const f of [].concat(o.d.needs.flag || [])) if (!s.flags[f]) { const st = stepFor(f); if (st) add('&#128274;', 'A door near you opens once you: ' + esc(st.text) + ' ' + esc(st.hint || '')); }   // (a door that waits on a task, like the Lodge's: say which task, and how)
    }
    if (room && room.needLight && !s.items.flashlight) add('&#128294;', 'Too dark in here to see. The FLASHLIGHT is in the kitchen drawer at home.');
    if (!s.items.hat) { const tx = Math.floor(g.p.x / TT), ty = Math.floor(g.p.y / TT); let hum = false;
      for (let y = ty - 10; y <= ty + 10 && !hum; y++) for (let x = tx - 14; x <= tx + 14 && !hum; x++) if (x >= 0 && y >= 0 && x < g.w && y < g.h && g.grid[y * g.w + x] === '%') hum = true;
      if (hum) add('&#12336;', 'The HUM is close. Walking through it without a tinfoil hat fills up your obsession: buy foil at the Kwik Stop, and Tin Tom in Elm Park will make you a hat.'); }
    return out.slice(0, 4);
  }
  // the task step that sets a flag (the Lodge door's "lodge_noticed" is GET NOTICED BY THE LODGE), and who a script speaks as
  function stepFor(f) { for (const q of D.quests) { const st = q.steps.find(x => x.done && [].concat(x.done.flag || []).includes(f)); if (st) return st; } return null; }
  function whoOf(r) { const o = r && r.o; if (o && o.name) return o.name; for (const n of (o && D.scripts[o.dlg || o.act]) || []) if (n.who) return n.who; return 'Someone'; }
  const itemName = k => (D.items[k] || {}).name || String(k).toUpperCase();
  function briefing() {
    const L = (D.levels || []).find(l => l.id === g.mapId), rows = []; let tip = null;
    const here = hereTips();
    if (here.length && !L) { const room = g.room ? g.mc.rooms.find(r => r.id === g.room) : null; rows.push(['&#128205;', esc(D.maps[g.mapId].name) + (room ? ' &middot; ' + esc(room.name) : '')]); }
    if (L) {
      const mc = g.mc, room = g.room ? mc.rooms.find(r => r.id === g.room) : null, fights = mc.rooms.filter(r => r.clear), won = fights.filter(r => g.st.flags[r.clear]).length;
      const bo = (D.maps[g.mapId].objs || []).find(o => o.k === 'foe' && o.id === g.mapId + 'boss'), F = bo && C.foes[bo.type], ws = bo && (g.st.web || {})[bo.type];
      rows.push(['&#128205;', esc(D.maps[g.mapId].name) + (room ? ' &middot; ' + esc(room.name) : '')]);
      if (fights.length) rows.push(['&#9876;', won + ' of ' + fights.length + ' fights won down here']);
      if (D.scripts['relay_' + g.mapId]) rows.push(['&#9672;', g.st.flags['relay_' + g.mapId] ? 'The relay: unplugged' : 'The relay is still humming, in the last room']);
      if (F) {
        rows.push(['&#9760;', esc(F.name) + ': ' + (ws === 'down' ? 'beaten' : ws === 'fled' ? 'got away' : ws === 'met' ? 'met, and still standing' : 'waiting in the last room')]);
        if (ws !== 'down' && ws !== 'fled') tip = FIGHT_TIP[F.ai] ? FIGHT_TIP[F.ai] + (F.summon ? ' At half strength it calls for help: deal with the helpers first.' : '') : null;
      }
    }
    for (const [i, t] of here) rows.push([i, '<em>RIGHT HERE:</em> ' + t]);
    const tr = trackedTask(activeTasks()), Q = tr && D.quests.find(x => x.id === tr.id), step = Q && Q.steps[tr.cur];
    if (step && step.done) {
      const dn = step.done;
      for (const h of [].concat(dn.hyp || [])) { const H = D.hyps[h]; if (H) rows.push(['&#129513;', 'This theory needs two pieces of evidence: ' + [H.a, H.b].map(c => (g.st.clues[c] ? '&#10004; ' : '&#10008; ') + esc((D.clues[c] || {}).title || 'something you have not found')).join(' &middot; ') + (g.st.clues[H.a] && g.st.clues[H.b] ? '. You have both: pin them together on the board at home.' : '')]); }
      for (const c of [].concat(dn.clue || [])) if (D.clues[c]) rows.push(['&#129513;', g.st.clues[c] ? 'You have the evidence this step wants.' : 'There is a piece of evidence to find for this step.']);
      const ob = G.objective(g, tr.id), ref = (ob && ob.goal) || G.stepRef(g, step), why = (ob && ob.why) || [], last = why[why.length - 1];
      if (ref && ref.map && ref.map !== g.mapId && D.maps[ref.map]) rows.push(['&#10148;', 'Head for: ' + esc(D.maps[ref.map].name) + '.' + (why.length ? '' : ' The gold arrow knows the way.')]);
      for (const w of why) {   // the arrow is going somewhere else first: say why (a shut door, someone who wants to see a thing, the HUM in the way)
        let t = null, ic = '&#128274;';
        if (w.exitFlag) { const st = stepFor(w.exitFlag); if (st && here.some(h => h[1].includes(esc(st.text)))) continue; t = st ? 'A door on the way opens once you: ' + esc(st.text) : 'A door on the way is shut for now.'; }
        else if (w.exitItem) t = 'A door on the way needs the ' + esc(itemName(w.exitItem)) + '.';
        else if (w.who) {   // somebody (or something) waiting on you first
          ic = '&#128273;'; const who = esc(whoOf(w.who)), st = w.flag && stepFor(w.flag);
          t = w.item ? who + (w.n ? ' wants ' + w.n + ' of the ' + esc(itemName(w.item)) + 'S.' : ' wants to see the ' + esc(itemName(w.item)) + '.')
            : w.hyp ? who + ' is waiting until you work out: ' + esc((D.hyps[w.hyp] || {}).title || 'a theory') + '.'
            : w.clue ? who + ' is waiting until you find: ' + esc((D.clues[w.clue] || {}).title || 'a piece of evidence') + '.'
            : st ? who + ' is waiting until you: ' + esc(st.text) : null;
        }
        else if (w.round) { ic = '&#8634;'; t = 'No way down from here. Go back the way you came.'; }
        else if (w.appear) { ic = '&#128230;'; t = 'What you need has not turned up yet: it turns up when its guard goes down.'; }
        else if (w.kind === 'item') t = ({ hat: 'The HUM is in the way. Walking through it takes the ', gasmask: 'Gas in the way. Breathing it takes the ', flashlight: 'Too dark ahead. You need the ' }[w.item] || 'In the way: you need the ') + esc(itemName(w.item)) + '.';
        else if (w.kind === 'push') { ic = '&#9635;'; t = 'Something heavy is in the way: walk into it to shove it aside.'; }
        else if (w.kind === 'weak') t = 'Boards in the way: ' + (g.st.items.crowbar ? 'pry them off with USE.' : 'they need the CROWBAR.');
        else if (w.gate) { const lv = g.objs.find(x => x.d === w.gate), dw = lv && doorWhy(lv); if (dw && here.some(h => h[1].includes(dw[1]))) continue; if (dw) ic = dw[0]; t = 'Next door: ' + (dw ? dw[1] : 'shut. Walk up to it and it says what it wants.'); }
        if (t && !rows.some(r => r[1] === t)) rows.push([ic, t]);
      }
      if (last) {   // where the arrow is pointing now, and what to do there
        const END = { item: null, code: 'the note with the door code on it', keypad: 'the keypad: type the code', fight: 'whoever has to go down first', sensor: 'the next sensor to flash with the CAMERA', lever: 'the lever to pull next', plaque: 'the plaque with the order on it: read it', key: 'the key', carrier: 'the guard carrying the keycard', plate: 'the block to push onto the plate', push: 'the thing to shove', pry: 'the boards to pry off', use: 'the door: walk up and press USE', power: 'the way to the power', round: 'the way back' };
        const k = Object.keys(END).find(k => last[k]);
        if (k === 'item' || (!k && last.item)) rows.push(['&#10148;', 'So first: find the ' + esc(itemName(last.item)) + '. The gold arrow points at it.']);
        else if (k) rows.push(['&#10148;', 'The gold arrow points at ' + END[k] + '.']);
      }
    }
    if (!rows.length && !tip) return '';
    return '<div class="brief"><b>BRIEFING</b>' + rows.map(([i, t]) => '<div><i>' + i + '</i><span>' + t + '</span></div>').join('') + (tip ? '<div class="tip"><i>&#9733;</i><span><em>HOW IT FIGHTS:</em> ' + esc(tip) + '</span></div>' : '') + '</div>';
  }
  function renderTasks() {
    const el = $('tasks'), list = activeTasks(), tr = trackedTask(list); if (!el) return;
    el.innerHTML = briefing() + '<div class="th"><small>Tap one to follow it, or ignore them all and go exploring.</small></div>';
    for (const q of list) {
      const d = document.createElement('div'); d.className = 'tk' + (q.side ? ' side' : '') + (tr && q.id === tr.id ? ' on' : '');
      const hq = tr && q.id === tr.id ? q.steps[q.cur] : null;   // (the journal's hint: a staged step's tip follows you)
      d.innerHTML = `<b>${esc(q.title)}</b><span>${esc(q.steps[q.cur].text)}</span>` + (hq && hq.hint ? `<i>💡 ${esc(hq.hint)}</i>` : '');
      d.addEventListener('click', (e) => { e.stopPropagation(); g.st.track = q.id; objT = 0; renderTasks(); Sfx.play('tap'); });
      el.appendChild(d);
    }
    if (!list.length) el.insertAdjacentHTML('beforeend', '<div class="tk"><span>Nothing pressing. New Avalon is still full of secrets.</span></div>');
    const done = G.journal(g).filter(q => q.done).length;
    el.insertAdjacentHTML('beforeend', `<div class="tf">${done} done · ${G.places(g).length}/${D.places.length} places found · the gold arrow points the way</div>`);
  }
  $('obj').addEventListener('pointerdown', (e) => e.stopPropagation());
  $('obj').addEventListener('click', (e) => { e.stopPropagation(); Sfx.unlock(); openApp('tasks'); });
  let areaT = 0;
  // which floor of the city you're on: a little gauge that shows up whenever you change floors
  let depthT = null, depthL = null;
  Render.onAmbient = (t, x, y) => { if (!g || screen !== 'play') return; const d = Math.hypot(x - g.p.x, y - g.p.y); if (d < 120) Sfx.play(t, Math.max(0.25, 1 - d / 140)); };
  let lastNight = null, hudN = 0, lastNu = null;
  function showDepth(id) {
    const M = D.maps[id], el = $('depth'); if (!el) return;
    if (!M || M.layer == null) { el.classList.remove('on'); return; }
    const L = M.layer + (g && g.p.el >= 12 ? 1 : 0); depthL = L;
    for (const i of el.children) i.classList.toggle('cur', +i.dataset.l === L);
    el.classList.add('on'); clearTimeout(depthT); depthT = setTimeout(() => el.classList.remove('on'), 3400);
  }
  let lastMap = null;
  function floorCard(big, small) {
    let el = $('floorcard');
    if (!el) { el = document.createElement('div'); el.id = 'floorcard'; el.style.cssText = 'position:fixed;inset:0;z-index:30;background:#05060c;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;color:#fff;font-weight:900;text-align:center;opacity:0'; document.body.appendChild(el); }
    el.innerHTML = `<div style="font-size:40px;letter-spacing:8px">${esc(big || '')}</div><div style="font-size:12px;letter-spacing:3px;color:#b48cff;margin-top:10px">${esc(small || '')}</div><div class="fcbar" style="height:2px;margin-top:16px;background:#b48cff;width:0"></div>`;
    try {
      for (const a of el.getAnimations()) a.cancel();
      el.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 1700, fill: 'forwards' });
      el.querySelector('.fcbar').animate([{ width: '0px' }, { width: '160px' }], { duration: 900, fill: 'forwards', easing: 'ease-out' });
    } catch (err) { el.style.opacity = 0; }
  }
  function area(name, sub, red) {
    const el = $('area'); el.innerHTML = esc(name || '') + (sub ? `<small>${esc(sub)}</small>` : ''); el.style.color = red ? '#ff6b5a' : '#fff';
    el.classList.add('stroke'); el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
  }
  function toast(text, cls) {
    for (const c of [...$('toasts').children]) if (c.textContent === text) c.remove();   // the same line twice: just the newest
    const d = document.createElement('div'); d.textContent = text; if (cls) d.className = cls;
    $('toasts').prepend(d); while ($('toasts').children.length > 4) $('toasts').lastChild.remove();
    setTimeout(() => d.remove(), cls === 'big' ? 5000 : 3500);
  }

  // ------------------------------------------------------------ screens
  let titleFeedT = null;
  function titleFeed() {                               // the title screen has a monitor on it: threads and posts scroll by
    const box = $('titleFeed'); if (!box || titleFeedT) return;
    const pool = []; for (const t of D.forum.threads) if (!t.req) pool.push(['/' + t.board + '/', t.title]); for (const p of D.feed || []) if (!p.req) pool.push([(D.feedAccounts[p.a] || {}).h || '@anon', p.t]);   // only what a new player could read: no spoilers on the title
    let k = 3;
    const add = () => { if (screen !== 'title') return; const [a, b] = pool[(k * 7919) % pool.length]; k++; const d = document.createElement('div'); d.className = 'tf'; d.innerHTML = '<b>' + esc(a) + '</b> ' + esc(b.length > 92 ? b.slice(0, 90) + '\u2026' : b); box.appendChild(d); while (box.children.length > 6) box.firstChild.remove(); };
    for (let i = 0; i < 6; i++) add(); titleFeedT = setInterval(add, 2600);
  }
  $('howBtn').addEventListener('click', () => { Sfx.unlock(); Sfx.play('tap'); $('howto').classList.remove('hidden'); });
  $('howX').addEventListener('click', () => $('howto').classList.add('hidden'));
  function toTitle() {
    screen = 'title'; g = null; modal = null; document.body.classList.add('ontitle');
    $('hud').classList.add('hidden'); $('bossBar').classList.add('hidden'); $('hint').classList.add('hidden'); $('title').classList.remove('hidden');
    $('contBtn').classList.toggle('hidden', !readSave());
    if (!titleG) { titleG = G.newGame(7, { map: 'avalon', at: 'park' }); titleG.st.flags.day = true; titleG.st.clock = 19.3 * 60; }   // the city at dusk, lights coming on
    titleFeed();
    Sfx.mood('title');
  }
  function startGame(fromSave) {
    taskSeen = null; taskFresh = 0; appOn = null; lastNu = null; lastNight = null; pcApp = 'burrow'; pcBoard = 'lc'; phoneBack = false; ringing = null; ringNext = Date.now() + 20000; $('ring').classList.add('hidden'); hideSms(); poolNext = Date.now() + 90000;
    let ng = null;
    if (fromSave) { try { ng = G.load(readSave(), seed()); } catch (e) { ng = null; } }
    if (!ng) ng = G.newGame(seed());
    if (!fromSave || !g || ng.st.tnote === undefined && !readSave()) ng.st.tnote = ng.st.tnote || {};   // a new game hears every text arrive
    g = ng; bot = Bots.make('decent', g.seed); chapterShown = !!g.st.hyps.h_relay; hadBat = !!g.st.items.bat; wardrobeNext = false; applyLook();
    screen = 'play'; modal = null; hk = '';
    $('title').classList.add('hidden'); $('hud').classList.remove('hidden'); $('phoneBtn').classList.remove('hidden'); document.body.classList.remove('ontitle');
    Render.reset(g);
    Sfx.mood(D.maps[g.mapId].music || 'night');
    if (!fromSave || !g.st.flags.read_dana) { area(D.maps[g.mapId].name, AREA_SUB[g.mapId]); if (!fromSave) openDlg([{ who: 'DANA VOX (WAVE 9, NINE DAYS AGO)', text: '"...and tomorrow night I will play you what this station broadcasts at 3:33 in the morning, while you sleep. It is not static. It is a voice. And it is talking to—"' }, { who: null, text: '"AND NOW: THE WEATHER."' }, { who: null, text: 'Tomorrow night, she was not there. Nine days now. Nobody at WAVE 9 will say her name.' }, { who: null, text: '2:07 A.M. New Avalon. You should be asleep. Your computer hums. The Burrow is open in a tab. It always is.' }], null); }
    else area(D.maps[g.mapId].name, AREA_SUB[g.mapId]);
  }
  $('newBtn').addEventListener('click', () => { Sfx.unlock(); Sfx.play('tap'); if (readSave() && !confirm('Start over? Your saved game will be replaced when you next save.')) return; startGame(false); });
  $('contBtn').addEventListener('click', () => { Sfx.unlock(); Sfx.play('tap'); startGame(true); });
  $('setBtn0').addEventListener('click', () => {
    Sfx.unlock(); const body = $('menuBody'); setModal('menu0'); $('menu').classList.remove('hidden'); $('menu').classList.remove('inphone', 'hacked'); $('menu').querySelector('header b').textContent = ''; $('menuTabs').innerHTML = '<button class="on">SETTINGS</button>'; body.innerHTML = '';
    const row = (label, key, cb) => { const el = document.createElement('div'); el.className = 'set'; el.innerHTML = `<span>${label}</span>`; const b = document.createElement('button'); b.className = 'btn small' + (settings[key] ? '' : ' ghost'); b.textContent = settings[key] ? 'ON' : 'OFF'; b.addEventListener('click', () => { settings[key] = !settings[key]; saveSettings(); if (cb) cb(); b.textContent = settings[key] ? 'ON' : 'OFF'; b.className = 'btn small' + (settings[key] ? '' : ' ghost'); }); el.appendChild(b); body.appendChild(el); };
    settingsRows(row, body);
    const er = document.createElement('button'); er.className = 'btn ghost small'; er.style.marginTop = '10px'; er.textContent = 'ERASE SAVED GAME'; er.addEventListener('click', () => { if (confirm('Erase your saved game? This cannot be undone.')) { try { localStorage.removeItem(SKEY); } catch (e) { /* ignore */ } $('contBtn').classList.add('hidden'); toast('Save erased.'); } }); body.appendChild(er);
  });
  $('menuX').addEventListener('click', () => { if (modal === 'menu0') { $('menu').classList.add('hidden'); modal = null; } });
  window.addEventListener('beforeunload', writeSave);
  document.addEventListener('visibilitychange', () => { if (document.hidden) writeSave(); });

  toTitle();
  if (RH.autopilot) startGame(false);
  requestAnimationFrame(frame);
})();
