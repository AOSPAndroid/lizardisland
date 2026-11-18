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
  const settings = { sound: true, shake: true, lefty: false, fastText: false, haptics: true, btnSize: 1, guide: true, smooth: true, admin: false };
  try { Object.assign(settings, JSON.parse(localStorage.getItem(OKEY) || '{}')); } catch (e) { /* private mode */ }
  if (new URLSearchParams(location.search).has('admin')) settings.admin = true;
  window.RH_SETTINGS = settings;
  const saveSettings = () => { try { localStorage.setItem(OKEY, JSON.stringify(settings)); } catch (e) { /* ignore */ } };
  const readSave = () => { try { return localStorage.getItem(SKEY); } catch (e) { return null; } };
  const writeSave = () => { if (!g || screen !== 'play' || RH.autopilot) return; try { localStorage.setItem(SKEY, G.save(g)); } catch (e) { /* ignore */ } };
  Sfx.setMuted(!settings.sound);
  document.body.classList.toggle('lefty', settings.lefty);
  const applyPad = () => document.documentElement.style.setProperty('--bs', String(settings.btnSize || 1));
  applyPad();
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
  const J = C.input, input = { stick: null, keys: {}, atkQ: false, held: false, rollQ: false, itemQ: false, actQ: false };
  const playing = () => screen === 'play' && !modal && g && !g.p.down;
  canvas.addEventListener('pointerdown', (e) => {
    Sfx.unlock();
    if (e.pointerType === 'touch' || e.pointerType === 'pen') setKbd(false);
    else if (kbdMode && e.button === 0 && playing() && modal !== 'dlg') { press('atk'); const up = () => { input.held = false; removeEventListener('pointerup', up); }; addEventListener('pointerup', up); return; }   // PC: click to swing (hold to charge)
    if (modal === 'dlg') { advanceDlg(); return; }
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
  const endStick = (e) => { if (input.stick && input.stick.id === e.pointerId) input.stick = null; };
  canvas.addEventListener('pointerup', endStick); canvas.addEventListener('pointercancel', endStick);
  window.addEventListener('pointerup', endStick);
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  let actMode = 'atk';
  const USE_ICON = { TALK: '💬', READ: '📖', LOOK: '👁', CHECK: '👁', OPEN: '📦', PRY: '🔧', DIG: '⛏', CLIMB: '⇡', ENTER: '🚪', DESCEND: '⇣', USE: '✋', TAKE: '✋', BUY: '$', SIT: '🛋', SLEEP: '💤' };
  // popups with one obvious button: SPACE / J / ENTER / gamepad A press it
  const OKB = { get: () => $('get').querySelector('.btn'), chapter: () => $('chX'), pick: () => $('pickGo'), wardrobe: () => $('wdDone') };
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
    if (!e.repeat && !e.metaKey && !e.ctrlKey) setKbd(true);
    if (e.repeat) { input.keys[e.code] = true; return; }
    input.keys[e.code] = true; Sfx.unlock();
    if (modal === 'dlg' && ['Space', 'Enter', 'KeyJ', 'KeyE'].includes(e.code)) { advanceDlg(); e.preventDefault(); return; }
    if (modal === 'read' && ['Space', 'Enter', 'KeyJ', 'KeyE', 'Escape'].includes(e.code)) { advanceRead(); e.preventDefault(); return; }
    if (OKB[modal] && ['Space', 'Enter', 'KeyJ', 'KeyE', 'KeyF'].includes(e.code)) { e.preventDefault(); OKB[modal]().click(); return; }
    if ((modal === 'get' || modal === 'chapter' || modal === 'wardrobe') && e.code === 'Escape') { OKB[modal]().click(); return; }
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
    flush();
    pumpUI();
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
  RH.advance = (sec) => { const n = Math.round(sec / C.dt); for (let i = 0; i < n && !modal; i++) tick(); draw(Math.min(0.1, sec)); };
  RH.warp = (map, at) => { G.enter(g, map, at); flush(); };
  function draw(dt) {
    if (screen === 'title' && titleG) { Render.draw(titleG, dt, { cam: { x: 250 + Math.sin(titleT / 11) * 170, y: 100 + Math.sin(titleT / 7) * 50 }, hide: true }); return; }
    if (!g) return;
    if (settings.guide !== false && (guideT -= dt) <= 0) { guideT = 0.25; const tr = trackedTask(activeTasks()); guide = tr ? G.objective(g, tr.id) : null; }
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
  function flow(e) {
    switch (e.type) {
      case 'act': if (e.id === 'closet' && g.mapId === 'home' && hadBat) wardrobeNext = true; break;
      case 'map': {
        const M = D.maps[e.id], day = !G.isNight(g);
        Sfx.mood(day && M.dayMusic ? M.dayMusic : M.music || 'night');
        if (e.id !== 'avalon') area(e.name, AREA_SUB[e.id]); showDepth(e.id); writeSave(); bossShown = null; break;
      }
      case 'room': if (g.mc.rooms.length) area(e.name); break;
      case 'area': area(e.name, null); break;
      case 'boss': Sfx.play('boss'); Sfx.mood('boss'); area(e.name, ({ registrar: 'WHICH ONE ARE YOU, PLEASE', gardener: 'PLEASE DO NOT NAME THE STOCK', issue8: 'I THOUGHT SITTING DOWN WAS MY IDEA', director12: 'TWELVE ON ORDER. FIVE DELIVERED.', versionone: 'CALM. CALM. CALM.', recruiter: '45,000 BY CHRISTMAS', spokesperson: 'THERE IS NO SUCH PERSON', formulary: 'NEVER SEAL IT NEAT', teller: 'THE PRINCIPAL NEVER GOES DOWN', adjuster: 'PAID IN FULL, MONTHLY', archivist: 'NO MOVEMENT. NO MOVEMENT.', loadmaster: 'WHEELS UP AT 3:33', starpriest: 'LET IT NOT REMEMBER THE WAY BACK', lastcitizen: 'IT ONLY KEPT THE ACCOUNT', surgeon: 'THIS WILL NOT HURT. YOU WILL NOT WAKE.', peacekeeper: 'TO SERVE AND SUBDUE', lullaby: 'IT ALREADY KNOWS HOW THIS ENDS', rex: 'THE EVENING NEWS', dale: 'HEAD OF SECURITY', nightshift: 'ON DUTY SINCE 1999', founder: 'IMMORTAL SINCE 1931 (ALMOST)', lizardking: 'LORD OF THE LOADING DOCK', owl: 'WISE, PLYWOOD, FURIOUS', qc: '100% COMPLIANT', mibboss: 'YOU NEVER SAW HIM', cloudmaker: 'PHASE 1 OF 2', director: 'AND... ACTION', keeper: 'ATLANTIS WORLD SECURITY', empress: 'OWNER OF WEEKS 1 TO 52', architect: 'HE NEVER BLINKS', chairman: 'HAS NOT DECIDED ANYTHING', chrono: 'IT IS 9:41. AGAIN.', captain: 'STILL LOOKING FOR HIS SHIP', giant: 'ATTRACTION No. 14', projectionist: 'NOW SHOWING: THE SKY', board: 'AVALON HOLDINGS', manager: 'PERFORMANCE REVIEW', oldsalt: 'HE GETS AN ENVELOPE TOO', lucky: 'LUCK HAS NOTHING TO DO WITH IT', announcer: 'TALENT SUPPLIED BY LUNAR PICTURES', handler: 'ONE DESK, TWO LEASHES', ceo: 'MID-RITUAL', chief: 'THE GOVERNOR IS IN A MEETING', governor: 'ELECTED. UNFORTUNATELY.', treasurer: 'THE OFFERING IS DUE', speaker: 'THE HOUSE WILL COME TO ORDER', vp: 'THE HUMANS ARE THE RESOURCE', garth: 'REPTILE RELATIONS', prue: 'NEVER SEATED', vern: 'EVERYTHING IS FOR SALE', comptroller: 'THE BOOKS (UPSTAIRS)', cfo: 'FLOOR 24', eldest: 'HAS NOT SHED SINCE 1583', facetailor: 'ALTERATIONS WHILE YOU WAIT', matriarch: 'HEAD OF THE FAMILY', host: 'YOUR TABLE IS READY', keystone: 'KEEPER OF THE SECRET',
      bigear: 'ALWAYS LISTENING', farseer: 'SAW YOU COMING', nightporter: 'THE LAST SHIFT', drhush: 'SHHHHHH', stormcoil: 'HOLDS THE SKY SHUT', mixer: 'SKY PASTE, BLENDED', forecaster: 'TOMORROW: YOU LOSE',
      herdsman: 'JUST BORROWING', snowmachine: 'ONE WINTER, PORTABLE', maelstrom: 'EVERYTHING LOST', returnsender: 'ADDRESSEE UNKNOWN', latefee: 'FOURTEEN YEARS OVERDUE', sandman: 'LIGHTS OUT, 1983', luggage: 'UNCLAIMED SINCE 1983', galleria: 'YOUR FRIEND AT THE MALL' })[e.kind || e.id] || '', true); break;
      case 'bossdead': Sfx.mood('dungeon'); break;
      case 'clue': { const c = D.clues[e.clue]; toast('EVIDENCE: ' + c.title, 'clue'); break; }
      case 'msg': toast(e.text, e.big ? 'big' : ''); break;
      case 'equip': toast('In hand: ' + D.items[e.item].name); break;
      case 'obs': toast(e.level === 2 ? 'PARANOID. You see things. Some of them are real.' : e.level === 1 ? (e.up ? 'OBSESSED. You notice things other people don\'t.' : 'You feel calmer.') : 'Your head clears.', 'big'); break;
      case 'down': downT = 1.2; break;
      case 'clear': toast('The room goes quiet.'); break;
      case 'solved': toast(({ onair: 'The ON AIR light blinks off. Studio A is open.', ctrl: 'The sensors click. The stairwell gate grinds open.', film: 'Both sensors click. Somewhere below, a gate grinds open.', orion: 'Three stars blaze at once. Stone grinds against stone.' })[e.group] || 'The sensors click. Something opens.', 'big'); break;
      case 'secret': toast('Your obsession found something nobody else would.', 'big'); break;
      case 'phantom': if (Math.random() < 0.3) toast('...was that real?', 'big'); break;
    }
  }

  // ------------------------------------------------------------ UI queue (dialogue, computer, board, items, ending)
  function pumpUI() {
    if (modal || !g || !g.ui.length) return;
    const u = g.ui.shift();
    if (RH.autopilot) { Bots.ui(g, bot, u); flush(); return pumpUI(); }
    switch (u.type) {
      case 'talk': openDlg(u.lines, u.choices); break;
      case 'read': openRead(u); break;
      case 'ui':
        if (u.ui === 'forum') openPC();
        else if (u.ui === 'board') openBoard(false);
        else if (u.ui === 'keypad') openPad(u.node);
        else if (u.ui === 'lockpick') openPick(u.node);
        else if (u.ui === 'hint') openHint();
        else pumpUI();
        break;
      case 'item': openItem(u.item); break;
      case 'save': writeSave(); toast('Saved.'); pumpUI(); break;
      case 'ending': openEnding(u.id); break;
      default: pumpUI();
    }
  }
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
  const APPS = { tasks: 'journal', map: 'map', pockets: 'items', settings: 'settings' }, APP_NAME = { journal: 'TASKS', map: 'MAP', items: 'POCKETS', settings: 'SETTINGS' };
  const clueFresh = () => Math.max(0, Object.keys(g.st.clues).length - (g.st.bseen || 0));
  const phoneBadge = () => phoneCount() + taskFresh + clueFresh();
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
  const textsOn = () => (D.texts || []).filter(t => !t.req || G.cond(g, t.req));
  const textsUnread = () => { const ts = g.st.tseen || {}; return textsOn().filter(t => !ts[t.id]).length; };
  const missedCalls = () => (D.calls || []).filter(c => (g.st.calls || {})[c.id] === 'missed');
  const hacked = () => !!(g && g.st.flags.phone_hacked && !g.st.flags.phone_clean);
  const phoneCount = () => G.threads(g).filter(t => !g.st.read[t.id]).length + feedUnread() + textsUnread() + missedCalls().length;
  const sayLines = (who, lines) => lines.map(t => { const m = /^@([^:]+):\s*(.*)$/.exec(t); return m ? { who: m[1], text: m[2] } : { who, text: t }; });
  function hideRing() { ringing = null; $('ring').classList.add('hidden'); }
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
    if (phView === 'msgs') {
      back('MESSAGES'); const ts = g.st.tseen = g.st.tseen || {}, all = textsOn().slice().reverse(); all.sort((a, b) => (ts[a.id] ? 1 : 0) - (ts[b.id] ? 1 : 0));
      if (!all.length) body.insertAdjacentHTML('beforeend', '<div class="msg">No messages. Nobody knows this number. Good.</div>');
      for (const t of all) { const d = document.createElement('div'); d.className = 'msg' + (ts[t.id] ? '' : ' new'); d.innerHTML = '<b>' + esc(t.from) + '</b>' + (ts[t.id] ? '' : ' <i>NEW</i>') + '<p>' + esc(t.t) + '</p>'; body.appendChild(d); ts[t.id] = 1; }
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
      const opens = {}; for (const id in D.maps) for (const o of D.maps[id].objs) { const it = o.needs && o.needs.item; if (!it || o.k !== 'exit' || !D.maps[o.to]) continue; for (const k of [].concat(it)) (opens[k] = opens[k] || new Set()).add(D.maps[o.to].name); }
      const head = (t, n) => { const h = document.createElement('h4'); h.className = 'isec'; h.textContent = t + (n != null ? ' (' + n + ')' : ''); body.appendChild(h); };
      const stat = (label, v, max) => `<span class="st">${label}<i><u style="width:${Math.round(Math.max(0.08, Math.min(1, v / max)) * 100)}%"></u></i></span>`;
      const add = (grid, it, n) => {
        const I = D.items[it] || { name: it.toUpperCase(), desc: '' }, el = document.createElement('div'), W = C.weapons[it]; el.className = 'it' + (W ? ' wpn' + (it === wid ? ' on' : '') : '');
        const c = Render.icon(it, 24); c.className = 'px'; el.appendChild(c);
        let extra = '';
        if (W) extra = `<div class="stats">${stat('HIT', W.dmg, 2)}${stat('REACH', W.reach, 18)}${stat('SPEED', 0.36 - W.time, 0.21)}${stat('PUSH', W.kb, 120)}</div>` + (W.block ? '<em>HOLD AFTER A SWING: BLOCKS SHOTS</em>' : W.reflect ? '<em>SENDS SHOTS BACK</em>' : W.dig ? '<em>DIGS UP X MARKS</em>' : '') + `<span class="eq">${it === wid ? '✔ IN HAND' : 'TAP TO EQUIP'}</span>`;
        else if (opens[it]) { const l = [...opens[it]]; extra = `<em>OPENS: ${esc(l.slice(0, 3).join(', '))}${l.length > 3 ? ' +' + (l.length - 3) + ' more' : ''}</em>`; }
        const t = document.createElement('div'); t.innerHTML = `<b>${esc(I.name)}${n > 1 ? ' x' + n : ''}</b><small>${esc(I.desc)}</small>` + extra; el.appendChild(t);
        if (W) el.addEventListener('click', () => { if (G.equip(g, it)) { flush(); Sfx.play('tap'); renderMenu(); } });
        grid.appendChild(el);
      };
      const sum = document.createElement('div'); sum.className = 'isum';
      sum.innerHTML = `<span>$${st.coins}</span><span>♥ ${st.maxHp / 2} hearts</span><span>◔ ${st.pieces || 0}/4 heart pieces</span><span>⚿ ${st.keys || 0} small keys</span>` + ((st.items.node || 0) ? `<span>◈ ${st.items.node}/${D.storyNeed} relay cores</span>` : '') + ((st.items.drink || 0) ? `<span>⚡ ${st.items.drink} energy drinks (one saves you from a black-out)</span>` : '');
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
      const x2 = cv.getContext('2d'), COL = { '#': '#15162a', B: '#3a3c58', T: '#1e3a26', F: '#5a5038', h: '#2c4a30', D: '#c8a040', '~': '#22506e', ',': '#3f6a3c', ':': '#8c8a86', '=': '#3e4050', p: '#4c4e5c', d: '#8a7458', y: '#b4a47c', o: '#77736e', P: '#a09684', b: '#8a6238', w: '#8a6238', I: '#dce6f0', C: '#a89040', M: '#3c4a34', X: '#2a2028', K: '#7a0e14', G: '#6e8040', '%': '#6a5a90', c: '#6c4850', t: '#b0aa9c', n: '#70727a', k: '#8c8c8c', m: '#40424e', s: '#34343e', z: '#74767e' };
      for (let y = 0; y < chh; y++) for (let x = 0; x < cw; x++) { x2.fillStyle = COL[g.grid[y * cw + x]] || '#6c6a70'; x2.fillRect(x * sc, y * sc, sc, sc); }
      const seenR = g.st.seen || {}; if (!settings.admin) for (const r of mc.rooms) if (!seenR[g.mapId + '/' + r.id]) { x2.fillStyle = 'rgba(8,8,20,0.86)'; x2.fillRect(r.x0 * sc, r.y0 * sc, (r.x1 - r.x0 + 1) * sc, (r.y1 - r.y0 + 1) * sc); }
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
      const groups = {}, under = ['sewers', 'metro', 'hollow', 'under', 'sewers2', 'metro2', 'concourse'];
      for (const pl of G.places(g)) { const k = pl.map === 'avalon' || pl.map === 'home' ? 'NEW AVALON' : pl.map === 'country' ? 'THE BACK COUNTRY' : pl.map === 'islands' ? 'THE OUTER ISLANDS' : under.includes(pl.map) || under.includes(pl.id) ? 'UNDER THE CITY' : 'DEEPER IN'; (groups[k] = groups[k] || []).push(pl); }
      for (const k of ['NEW AVALON', 'UNDER THE CITY', 'THE BACK COUNTRY', 'THE OUTER ISLANDS', 'DEEPER IN']) {
        if (!groups[k]) continue;
        const h = document.createElement('h4'); h.className = 'isec'; h.textContent = 'GO TO: ' + k + ' (' + groups[k].length + ')'; body.appendChild(h);
        const box = document.createElement('div'); box.className = 'places';
        for (const pl of groups[k]) { const bt = document.createElement('button'); bt.className = 'btn ghost'; bt.textContent = '➜ ' + pl.name; bt.disabled = inStation; bt.addEventListener('click', () => { if (G.travel(g, pl.id)) { flush(); putAway(); } }); box.appendChild(bt); }
        body.appendChild(box);
      }
      if (settings.admin) {                                    // every map in the game, found or not
        const h = document.createElement('h4'); h.className = 'isec'; h.textContent = 'ADMIN: ANY MAP (' + Object.keys(D.maps).length + ')'; body.appendChild(h);
        const box = document.createElement('div'); box.className = 'places';
        const ids = Object.keys(D.maps).filter(id => Object.keys(G.compiled(id).spawns).length).sort((a, b) => D.maps[a].name.localeCompare(D.maps[b].name));
        for (const id of ids) { const bt = document.createElement('button'); bt.className = 'btn ghost'; bt.textContent = '➜ ' + D.maps[id].name + (id === g.mapId ? ' (HERE)' : ''); bt.addEventListener('click', () => { const sp = Object.keys(G.compiled(id).spawns)[0]; G.enter(g, id, sp); flush(); putAway(); toast(D.maps[id].name); }); box.appendChild(bt); }
        body.appendChild(box);
      }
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
    row('ADMIN MODE (TAP THE MAP TO TELEPORT)', 'admin');
    row('GUIDE ARROW (WHERE YOUR TASK IS)', 'guide');
  }

  // ------------------------------------------------------------ lockpick, keypad, hint, item card
  let pick = null;
  function openPick(node) {
    setModal('pick'); $('pick').classList.remove('hidden');
    pick = { node, pins: 0, t: 0, z0: 0.4, zw: 0.2, spd: 2.2 }; newZone(); pickLoop();
  }
  function newZone() { pick.zw = 0.24 - pick.pins * 0.04; pick.z0 = 0.1 + Math.random() * (0.8 - pick.zw); const z = $('pick').querySelector('.zone'); z.style.left = (pick.z0 * 100) + '%'; z.style.width = (pick.zw * 100) + '%'; $('pick').querySelectorAll('.pins i').forEach((el, i) => el.classList.toggle('on', i < pick.pins)); }
  function pickLoop() { if (!pick) return; pick.t += 1 / 60 * pick.spd; pick.u = (Math.sin(pick.t) + 1) / 2; $('pick').querySelector('.cur').style.left = (pick.u * 100) + '%'; requestAnimationFrame(pickLoop); }
  $('pickGo').addEventListener('click', () => {
    if (!pick) return;
    if (pick.u >= pick.z0 && pick.u <= pick.z0 + pick.zw) { pick.pins++; pick.spd += 0.5; Sfx.play('unlock'); if (pick.pins >= 3) { const n = pick.node; pick = null; $('pick').classList.add('hidden'); modal = null; G.picked(g, n); flush(); pumpUI(); return; } }
    else { pick.pins = Math.max(0, pick.pins - 1); Sfx.play('nope'); }
    newZone();
  });
  $('pickX').addEventListener('click', () => { pick = null; $('pick').classList.add('hidden'); closeModal(); });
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
      if (G.keypad(g, pad.node, pad.code)) { flush(); $('pad').classList.add('hidden'); pad = null; modal = null; say('CLICK. The service door unlocks.'); return; }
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
  function hud() {
    if (bodyModal !== !!modal) { bodyModal = !!modal; document.body.classList.toggle('modal', bodyModal); }
    const p = g.p, s = g.st;
    const key = p.hp + '/' + s.maxHp;
    if (key !== hk) { hk = key; const box = $('hearts'); box.innerHTML = ''; for (let i = 0; i < s.maxHp / 2; i++) { const v = p.hp - i * 2, c = document.createElement('canvas'); c.width = 9; c.height = 8; c.className = 'px'; c.getContext('2d').drawImage(heartCanvas(v >= 2 ? 2 : v === 1 ? 1 : 0), 0, 0); box.appendChild(c); } }
    $('coins').textContent = '$' + s.coins;
    $('keys').textContent = g.mapId === 'station' ? '🗝 ' + s.keys : '';
    { const ck = $('clock'), n = G.isNight(g); if (ck) { const c = G.clockOf(g), hh = Math.floor(c / 60), mm = Math.floor(c % 60); ck.textContent = (n ? '\u263E ' : '\u2600 ') + (hh % 12 || 12) + ':' + String(mm).padStart(2, '0') + (hh < 12 ? ' AM' : ' PM'); }
      if (lastNight !== null && n !== lastNight) { const M = D.maps[g.mapId]; toast(n ? 'NIGHT FALLS.' : 'MORNING.'); if (M && M.dayMusic && !bossShown) Sfx.mood(n ? M.music || 'night' : M.dayMusic); }
      lastNight = n; }
    if (hudN++ % 40 === 0) { const nu = phoneCount(), bd = phoneBadge(), pn = $('phoneN'); ringStep(); pn.textContent = bd || ''; pn.style.display = bd ? '' : 'none'; $('phoneBtn').classList.remove('hidden');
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
    const st = input.stick, se = $('stick');
    if (st) { se.classList.remove('hidden', 'rest'); se.style.left = st.ox + 'px'; se.style.top = st.oy + 'px'; const dx = st.x - st.ox, dy = st.y - st.oy, l = Math.hypot(dx, dy), k = l > J.stickR ? J.stickR / l : 1; se.firstChild.style.transform = `translate(${dx * k}px, ${dy * k}px)`; }
    else if (TOUCH && !modal) { se.classList.remove('hidden'); se.classList.add('rest'); se.style.left = (settings.lefty ? innerWidth * 0.82 : innerWidth * 0.16) + 'px'; se.style.top = (innerHeight * 0.7) + 'px'; se.firstChild.style.transform = ''; }
    else se.classList.add('hidden');
    // first-minute hint
    const hint = !s.flags.read_dana && g.mapId === 'home' && s.time < 90 ? 'WALK TO YOUR COMPUTER · TAP ' + (('ontouchstart' in window) ? 'THE BIG BUTTON' : 'SPACE') : '';
    const he = $('hint'); he.classList.toggle('hidden', !hint || modal); if (hint) he.textContent = hint;
  }
  // ------------------------------------------------------------ tasks (an app on the phone): follow the story, or ignore it and explore
  let taskSeen = null, guide = null, guideT = 0;
  const activeTasks = () => G.journal(g).filter(q => !q.done);
  function trackedTask(list) { const t = g.st.track && list.find(q => q.id === g.st.track); return t || list.find(q => !q.side) || list[0]; }
  function renderTasks() {
    const el = $('tasks'), list = activeTasks(), tr = trackedTask(list); if (!el) return;
    el.innerHTML = '<div class="th"><small>Tap one to follow it, or ignore them all and go exploring.</small></div>';
    for (const q of list) {
      const d = document.createElement('div'); d.className = 'tk' + (q.side ? ' side' : '') + (tr && q.id === tr.id ? ' on' : '');
      const hq = tr && q.id === tr.id ? (D.quests.find(x => x.id === q.id) || { steps: [] }).steps[q.cur] : null;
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
  function area(name, sub, red) {
    const el = $('area'); el.innerHTML = esc(name || '') + (sub ? `<small>${esc(sub)}</small>` : ''); el.style.color = red ? '#ff6b5a' : '#fff';
    el.classList.add('stroke'); el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
  }
  function toast(text, cls) {
    const d = document.createElement('div'); d.textContent = text; if (cls) d.className = cls;
    $('toasts').prepend(d); while ($('toasts').children.length > 4) $('toasts').lastChild.remove();
    setTimeout(() => d.remove(), cls === 'big' ? 5000 : 3500);
  }

  // ------------------------------------------------------------ screens
  let titleFeedT = null;
  function titleFeed() {                               // the title screen has a monitor on it: threads and posts scroll by
    const box = $('titleFeed'); if (!box || titleFeedT) return;
    const pool = []; for (const t of D.forum.threads) pool.push(['/' + t.board + '/', t.title]); for (const p of D.feed || []) pool.push([(D.feedAccounts[p.a] || {}).h || '@anon', p.t]);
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
    taskSeen = null; taskFresh = 0; appOn = null; lastNu = null; lastNight = null; pcApp = 'burrow'; pcBoard = 'lc'; phoneBack = false; ringing = null; ringNext = Date.now() + 20000; $('ring').classList.add('hidden');
    let ng = null;
    if (fromSave) { try { ng = G.load(readSave(), seed()); } catch (e) { ng = null; } }
    if (!ng) ng = G.newGame(seed());
    g = ng; bot = Bots.make('decent', g.seed); chapterShown = !!g.st.hyps.h_relay; hadBat = !!g.st.items.bat; wardrobeNext = false; applyLook();
    screen = 'play'; modal = null; hk = '';
    $('title').classList.add('hidden'); $('hud').classList.remove('hidden'); $('phoneBtn').classList.remove('hidden'); document.body.classList.remove('ontitle');
    Render.reset(g);
    Sfx.mood(D.maps[g.mapId].music || 'night');
    if (!fromSave || !g.st.flags.read_dana) { area(D.maps[g.mapId].name, AREA_SUB[g.mapId]); if (!fromSave) openDlg([{ who: null, text: '2:07 A.M. New Avalon. You should be asleep.' }, { who: null, text: 'Your computer hums. The Burrow is open in a tab. It always is.' }], null); }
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
