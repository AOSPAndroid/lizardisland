// Dev-only test helpers for the 3D build in a (possibly hidden) browser pane. Not loaded by the game.
// In the page: const s = document.createElement('script'); s.src = 'tools/harness3d.js'; document.head.appendChild(s);
(function () {
  'use strict';
  // the hidden pane doesn't run requestAnimationFrame: tick the game by hand (and touch the DOM so the next screenshot is fresh)
  window.tickN = (n) => { for (let i = 0; i < n; i++) RH.advance(1 / 60); const el = document.createElement('i'); el.id = 'k' + Math.random(); document.body.appendChild(el); };
  // start a new game once, then jump to a map / spawn / clock hour / position
  window.boot = async (map, at, clock, xy) => {
    if (!RH.g) {
      window.confirm = () => true; document.getElementById('newBtn').click();
      await new Promise(r => setTimeout(r, 300));
      for (let i = 0; i < 4; i++) { document.getElementById('game').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await new Promise(r => setTimeout(r, 100)); }
    }
    RH.g.st.flags.day = true; RH.g.st.clock = (clock ?? 11) * 60; RH.g.p.hp = Math.max(RH.g.p.hp, 6); RH.g.p.down = false;
    if (map) RH.warp(map, at || Object.keys(Game.compiled(map).spawns)[0]);
    if (xy) { RH.g.p.x = xy[0]; RH.g.p.y = xy[1]; }
    tickN(80); return RH.g.mapId;
  };
  // hold the hero at a spot for n frames (the sim would walk them off it)
  window.hold = (x, y, face, n) => { for (let k = 0; k < (n || 60); k++) { RH.g.p.x = x; RH.g.p.y = y; if (face != null) RH.g.p.face = face; RH.advance(1 / 60); } tickN(1); };
  window.clean = () => { const st = document.getElementById('cleanshot') || Object.assign(document.createElement('style'), { id: 'cleanshot' }); st.textContent = '#ring{display:none!important}'; document.head.appendChild(st); };
  // a row of models standing still next to the hero (fake npcs; looks only), to look at them up close
  window.lineup = (shapes, dx, dy, face) => {
    const g = RH.g; g.pushes = g.pushes.filter(o => !o._lu);
    shapes.forEach((ch, i) => g.pushes.push({ _lu: true, k: 'npc', ch, x: g.p.x + (dx || 12) + i * 9, y: g.p.y + (dy || 0), w: 1, h: 1, live: true, face: face ?? Math.PI / 2, d: {}, el: g.p.el || 0 }));
    tickN(2);
  };
  // the hidden pane never repaints WebGL: draw a frame and copy every canvas, right away, into one picture laid over the
  // page (crop: [x0, y0, x1, y1] as fractions, blown up to the whole page). The pane's screenshot lags: take two.
  window.snap = (n, crop) => {
    RH.advance(1 / 60 * (n || 1));
    const cs = [...document.querySelectorAll('canvas')].filter(c => { const r = c.getBoundingClientRect(); return r.width > 200 && getComputedStyle(c).display !== 'none'; });
    const W = innerWidth, H = innerHeight, full = document.createElement('canvas'); full.width = W; full.height = H; const x = full.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.imageSmoothingEnabled = false;
    for (const c of cs) { const r = c.getBoundingClientRect(); try { x.drawImage(c, r.left, r.top, r.width, r.height); } catch (e) { /* tainted */ } }
    let out = full;
    if (crop) { out = document.createElement('canvas'); out.width = W; out.height = H; const y = out.getContext('2d'); y.imageSmoothingEnabled = false; const [a, b, c2, d] = crop; y.drawImage(full, a * W, b * H, (c2 - a) * W, (d - b) * H, 0, 0, W, H); }
    let img = document.getElementById('snapimg'); if (!img) { img = document.createElement('img'); img.id = 'snapimg'; img.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:99999;pointer-events:none;image-rendering:pixelated'; document.body.appendChild(img); }
    img.src = out.toDataURL(); return cs.length;
  };
  window.snap2 = (n, crop) => { snap(n, crop); const el = document.createElement('i'); el.id = 'k' + Math.random(); document.body.appendChild(el); return 'ok'; };   // no timers: a hidden page runs them once a minute
  window.unsnap = () => { const i = document.getElementById('snapimg'); if (i) i.remove(); };
  // a row of models in front of the hero, looked at up close
  window.LU = async (shapes, z, face, dy, crop) => {
    Render.dbgZoom(z || 0.26); const g = RH.g; g.pushes = g.pushes.filter(o => !o._lu); const n = shapes.length;
    shapes.forEach((ch, i) => g.pushes.push({ _lu: true, k: 'npc', ch, x: g.p.x + (i - (n - 1) / 2) * 8, y: g.p.y + (dy ?? 12), w: 1, h: 1, live: true, face: face ?? Math.PI / 2, d: {}, el: g.p.el || 0 }));
    hold(g.p.x, g.p.y, Math.PI / 2, 100); return snap2(1, crop);
  };
  // a sheet of frames: each setup function poses the world, then the frame (all canvases) is cropped into its own tile
  window.strip = (setups, crop, cols) => {
    const W = innerWidth, H = innerHeight; cols = cols || setups.length; const rows = Math.ceil(setups.length / cols), tw = W / cols, th = H / rows;
    const out = document.createElement('canvas'); out.width = W; out.height = H; const o = out.getContext('2d'); o.imageSmoothingEnabled = false; o.fillStyle = '#111'; o.fillRect(0, 0, W, H);
    setups.forEach((fn, i) => {
      fn(); RH.advance(0);
      const full = document.createElement('canvas'); full.width = W; full.height = H; const x = full.getContext('2d');
      for (const c of [...document.querySelectorAll('canvas')].filter(c => c.getBoundingClientRect().width > 200 && getComputedStyle(c).display !== 'none')) { const r = c.getBoundingClientRect(); x.drawImage(c, r.left, r.top, r.width, r.height); }
      const [a, b, c2, d] = crop; o.drawImage(full, a * W, b * H, (c2 - a) * W, (d - b) * H, (i % cols) * tw, Math.floor(i / cols) * th, tw - 2, th - 2);
    });
    let img = document.getElementById('snapimg'); if (!img) { img = document.createElement('img'); img.id = 'snapimg'; img.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:99999;pointer-events:none;image-rendering:pixelated'; document.body.appendChild(img); }
    img.src = out.toDataURL(); const el = document.createElement('i'); el.id = 'k' + Math.random(); document.body.appendChild(el); return 'ok';
  };
  // a crop round a world point (fractions of the page), w wide, with the point a little below the middle
  window.cropAt = (x, y, w, h) => { RH.advance(0); const s = Render.worldToScreen(x, y), cx = s.x / innerWidth, cy = s.y / innerHeight; h = h || w * innerWidth / innerHeight * 0.9; return [cx - w / 2, cy - h * 0.7, cx + w / 2, cy + h * 0.3]; };
  // a new game, at once (the boot above waits on timers, which a hidden page runs once a minute)
  window.fresh = (map) => {
    window.confirm = () => true; document.getElementById('newBtn').click();
    for (let i = 0; i < 4; i++) document.getElementById('game').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    RH.g.st.flags.day = true; RH.g.st.clock = 11 * 60; if (map) RH.warp(map, Object.keys(Game.compiled(map).spawns)[0]); tickN(30); clean(); return RH.g.mapId;
  };
  // models in a row on the hero's own line (the hero in the middle), all facing one way; FR() is a crop round that row
  window.LU2 = (shapes, z, face, crop) => {
    Render.dbgZoom(z || 0.26); const g = RH.g; g.pushes = g.pushes.filter(o => !o._lu); const n = shapes.length + 1; let j = 0;
    shapes.forEach((ch) => { let i = j++; if (i >= Math.floor(n / 2)) i++; g.pushes.push({ _lu: true, k: 'npc', ch, x: g.p.x + (i - (n - 1) / 2) * 9, y: g.p.y, w: 1, h: 1, live: true, face: face ?? Math.PI / 2, d: {}, el: g.p.el || 0 }); });
    hold(g.p.x, g.p.y, face ?? Math.PI / 2, 60); return snap2(1, crop || FR());
  };
  window.FR = (top, bot) => { RH.advance(0); const s = Render.worldToScreen(RH.g.p.x, RH.g.p.y), cy = s.y / innerHeight; return [0, Math.max(0, cy - (top || 0.32)), 1, Math.min(1, cy + (bot || 0.06))]; };
  window.H3D = true;
})();
