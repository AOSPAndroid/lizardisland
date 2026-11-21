// ============================================================================
// THE RABBIT HOLE: pure, deterministic rules (no DOM, no Math.random, fixed 60 Hz).
// The human and the autopilot send the same per-tick command:
//   { mx, my, atk, held, roll, item, act }
// m* = move stick (-1..1). atk = attack pressed this tick, held = attack button down
// (charges a spin after the swing), roll / item (camera flash) / act (talk, open, read)
// = pressed this tick. Events for render / sound go to g.events (cleared every step);
// things the UI must show (dialogue, the computer, the board, item cards) go to g.ui.
// Story progress lives in g.st (saved). Content comes from DATA (js/data/*).
// ============================================================================
(function (root) {
  'use strict';
  const C = root.CONFIG, D = root.DATA, T = C.T, DT = C.dt, P = C.player, O = C.obsession, TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
  const arr = v => v == null ? [] : Array.isArray(v) ? v : [v];
  function rng32(seed) {
    let a = seed >>> 0;
    return function () { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const rr = (g, a) => a[0] + (a[1] - a[0]) * g.rand();
  const ri = (g, a) => a[0] + Math.floor(g.rand() * (a[1] - a[0] + 1));
  const pick = (g, list) => list[Math.floor(g.rand() * list.length)];
  const DIRS = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 };
  const SOLID = { '#': 1, B: 1, F: 1, h: 1, '~': 1, R: 1, v: 1, T: 1 };   // T: forest. It looks like a wall of trees, so it is one
  const OVER = { '~': 1, v: 1, R: 1 };     // blocked to feet, open to anything flying (water, thin air, a roof you can't stand on)
  const NONE = { mx: 0, my: 0, atk: false, held: false, roll: false, item: false, act: false };
  const ev = (g, type, o) => { const e = o || {}; e.type = type; g.events.push(e); return e; };

  // a little kinder past the opening (C.ease): everywhere but the first streets, a foe gets a copy of its numbers that winds
  // up a bit longer and waits longer between attacks, and a boss has less to give. The opening keeps its tuned fights.
  const eased = g => !!(C.ease && !(C.ease.skip || []).includes(g.mapId));
  const EASED = {};
  function foeTable(g, type) {
    const F = C.foes[type]; if (!F || !eased(g) || F.ai === 'dale' || F.ai === 'rex') return F;
    if (EASED[type]) return EASED[type];
    const K = C.ease, E = Object.assign({}, F);
    if (F.windup) E.windup = F.windup * K.windup;
    if (F.cd) E.cd = F.cd.map(v => v * K.cd);
    if (F.enrage) { E.enrage = Object.assign({}, F.enrage); if (F.enrage.cd) E.enrage.cd = F.enrage.cd.map(v => v * K.cd); }
    if (F.boss && F.hp) E.hp = Math.max(1, Math.round(F.hp * K.bossHp));
    return EASED[type] = E;
  }
  // ------------------------------------------------------------------ maps
  const CMP = {};
  function compiled(id) {
    if (CMP[id]) return CMP[id];
    const M = D.maps[id]; if (!M) throw new Error('unknown map ' + id);
    const w = M.size[0], h = M.size[1], grid = new Array(w * h).fill('#');
    // heights (the city has floors, in one map): everything is in world units, like T
    const zb = new Float32Array(w * h), zhi = new Float32Array(w * h).fill(NaN), ht = new Float32Array(w * h), roof = new Uint8Array(w * h), deckCh = {}, ramp = new Int16Array(w * h).fill(-1), ramps = [];
    let any = false;
    const rect = (x0, y0, x1, y1, f) => { for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++) f(y * w + x); };
    for (const op of M.paint) {
      if (op[0] === 'fill') { grid.fill(op[1]); continue; }
      if (op[0] === 'lv') { any = true; rect(op[2], op[3], op[4], op[5], i => { zb[i] = op[1]; }); continue; }
      if (op[0] === 'ht') { rect(op[2], op[3], op[4], op[5], i => { ht[i] = op[1]; }); continue; }
      if (op[0] === 'roof') { any = true; rect(op[1], op[2], op[3], op[4], i => { roof[i] = 1; }); continue; }
      if (op[0] === 'noroof') { rect(op[1], op[2], op[3], op[4], i => { roof[i] = 0; }); continue; }
      if (op[0] === 'deck') { any = true; rect(op[2], op[3], op[4], op[5], i => { zhi[i] = op[1]; deckCh[i] = op[6] || 'b'; }); continue; }
      if (op[0] === 'ramp') { any = true; const R = { z0: op[1], z1: op[2], x0: op[3], y0: op[4], x1: op[5], y1: op[6], dir: op[7] || 'n', kind: op[8] || 'stairs' }; ramps.push(R); const k = ramps.length - 1; rect(R.x0, R.y0, R.x1, R.y1, i => { ramp[i] = k; }); continue; }
      const [ch, x0, y0, x1, y1] = op;
      for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++) grid[y * w + x] = ch;
    }
    for (let i = 0; i < w * h; i++) if (roof[i] && (grid[i] === 'B' || grid[i] === 'D') && ramp[i] < 0) zhi[i] = zb[i] + (ht[i] || M.wallH || 10);
    const spawns = {};
    for (const o of M.objs) if (o.k === 'spawn') spawns[o.id] = o;
    return CMP[id] = { id, M, w, h, grid, spawns, rooms: M.rooms || [], elev: { any, zb, zhi, ht, roof, deckCh, ramp, ramps } };
  }
  const tileOf = (g, x, y) => { const tx = Math.floor(x / T), ty = Math.floor(y / T); return (tx < 0 || ty < 0 || tx >= g.w || ty >= g.h) ? -1 : ty * g.w + tx; };
  const charAt = (g, x, y) => { const i = tileOf(g, x, y); return i < 0 ? '#' : g.grid[i]; };
  function roomAtTile(g, tx, ty) {
    for (const r of g.mc.rooms) if (tx >= r.x0 && tx <= r.x1 && ty >= r.y0 && ty <= r.y1) return r;
    return null;
  }
  const roomAt = (g, x, y) => { const r = roomAtTile(g, Math.floor(x / T), Math.floor(y / T)); return r ? r.id : null; };
  const roomById = (g, id) => g.mc.rooms.find(r => r.id === id) || null;

  function build(g, id) {
    const mc = compiled(id), M = mc.M, st = g.st;
    g.mapId = id; g.mc = mc; g.w = mc.w; g.h = mc.h; g.grid = mc.grid.slice(); g.lightsT = 0;
    g.objs = []; g.foes = []; g.shots = []; g.rings = []; g.pickups = []; g.alarm = {}; g.camCalls = {}; g.camOff = {}; g.locked = {};
    M.objs.forEach((d, i) => {
      const oid = d.id || ('o' + i), key = id + '/' + oid;
      if (d.if && !cond(g, d.if)) return;
      const cx = (d.x + 0.5) * T, cy = (d.y + 0.5) * T, wy = (d.y + 1) * T + 1.5;
      switch (d.k) {
        case 'prop': {
          const pr = D.props[d.kind] || {};
          const brk = !pr.hp && pr.brk && !d.wall && !d.read && !d.act && !d.id && !d.relay && !(C.ease.skip || []).includes(id) ? pr.brk : 0;
          g.objs.push({ k: 'prop', id: oid, key, d, kind: d.kind, x: cx, y: d.wall ? wy : cy, w: pr.w || 4, h: d.wall ? 3 : (pr.h || 4), solid: !d.wall && pr.solid !== false, hp: pr.hp || brk, drop: pr.drop, live: true, wall: !!d.wall });
          break;
        }
        case 'npc': g.objs.push({ k: 'npc', id: oid, key, d, ch: d.ch, x: cx, y: cy, face: DIRS[d.face] != null ? DIRS[d.face] : Math.PI / 2, w: 4.4, h: 4.4, solid: true, live: true }); break;
        case 'exit': {
          const o = { k: 'exit', id: oid, key, d, x: cx, y: d.wall ? wy : cy, w: (D.props[d.kind] || {}).w || 6, h: 3, tiles: [], live: true, wall: !!d.wall, kind: d.kind };
          if (d.walk) for (let ty = d.y; ty < d.y + (d.th || 1); ty++) for (let tx = d.x; tx < d.x + (d.tw || 1); tx++) o.tiles.push(ty * mc.w + tx);
          g.objs.push(o); break;
        }
        case 'door': {
          const o = { k: 'door', id: oid, key, d, kind: d.kind, x: (d.x + d.tw / 2) * T, y: (d.y + d.th / 2) * T, w: d.tw * T, h: d.th * T, tiles: [], open: false, live: true };
          for (let ty = d.y; ty < d.y + d.th; ty++) for (let tx = d.x; tx < d.x + d.tw; tx++) o.tiles.push(ty * mc.w + tx);
          g.objs.push(o); break;
        }
        case 'chest': { const big = !!d.big; g.objs.push({ k: 'chest', id: oid, key, d, big, x: cx, y: cy, w: big ? 10 : 7, h: big ? 8 : 6, solid: !d.card, live: true, open: st.persist[key] === 'open' }); break; }   // (a keycard lies on the floor: you walk over it)
        case 'sensor': g.objs.push({ k: 'sensor', id: oid, key, d, group: d.group, x: cx, y: cy, w: 3, h: 3, solid: true, live: true, lit: st.flags[d.group + '_open'] ? 1e9 : 0 }); break;
        case 'zone': g.objs.push({ k: 'zone', id: oid, d, x0: d.x0 * T, y0: d.y0 * T, x1: (d.x1 + 1) * T, y1: (d.y1 + 1) * T, live: true }); break;
        case 'crack': {
          const broken = st.persist[key] === 'broken';
          if (broken) g.grid[d.y * mc.w + d.x] = d.floor || 'n';
          g.objs.push({ k: 'crack', id: oid, key, d, tx: d.x, ty: d.y, x: cx, y: cy, w: T, h: T, hp: 2, live: !broken }); break;
        }
        case 'foe': { const F = C.foes[d.type]; if ((F.boss || d.dead) && st.persist[key] === 'dead') break;
          if (!F.boss && st.killed && st.killed[key]) break;                                   // beaten: stays beaten until you sleep
          { const rm = roomAtTile(g, Math.floor(d.x + 0.5), Math.floor(d.y + 0.5)); if (!F.boss && rm && rm.clear && st.flags[rm.clear]) break; }   // a cleared room stays cleared
          g.foes.push(mkFoe(g, d, oid, key, cx, cy)); break; }
        case 'push': {
          const at = st.persist[key], tx = at ? at[0] : d.x, ty = at ? at[1] : d.y;
          g.objs.push({ k: 'push', id: oid, key, d, kind: d.kind, tx, ty, x: (tx + 0.5) * T, y: (ty + 0.5) * T, w: 7.4, h: 7.4, solid: true, live: true, mv: null }); break;
        }
        case 'plate': g.objs.push({ k: 'plate', id: oid, key, d, tx: d.x, ty: d.y, x: cx, y: cy, w: T, h: T, live: true, on: !!st.flags[d.set] }); break;
        case 'trap': {
          if (!HAZ[d.kind]) { g.objs.push({ k: 'trap', id: oid, key, d, x: cx, y: cy, w: 6, h: 6, live: true, t: d.phase || 0, room: roomAt(g, cx, cy) }); break; }
          const mx = d.x2 != null ? (d.x + d.x2) / 2 : d.x + ((d.tw || 1) - 1) / 2, my = d.y2 != null ? (d.y + d.y2) / 2 : d.y + ((d.th || 1) - 1) / 2, hx = (mx + 0.5) * T, hy = (my + 0.5) * T;
          g.objs.push({ k: 'trap', id: oid, key, d, x: hx, y: hy, w: d.kind === 'mist' || d.kind === 'acid' ? ((d.r || 3) + (d.drift || 1.5)) * 2 * T : d.x2 != null ? Math.max(8, Math.abs(d.x2 - d.x) * T + T) : (d.tw || 1) * T, h: d.kind === 'mist' || d.kind === 'acid' ? ((d.r || 3) + (d.drift || 1.5)) * 2 * T : d.y2 != null ? Math.max(8, Math.abs(d.y2 - d.y) * T + T) : (d.th || 1) * T,
            live: true, t: d.phase || 0, ph: 'down', shut: 0, rearm: 0, cut: st.persist[key] === 'cut', hit: {}, room: roomAt(g, hx, hy), el: 0 });
          break;
        }
        case 'dig': g.objs.push({ k: 'dig', id: oid, key, d, x: cx, y: cy, w: 7, h: 6, live: st.persist[key] !== 'dug' }); break;
        case 'weak': {
          const open = st.persist[key] === 'open', tiles = [];
          for (let ty = d.y; ty < d.y + d.th; ty++) for (let tx = d.x; tx < d.x + d.tw; tx++) { tiles.push(ty * mc.w + tx); if (open) g.grid[ty * mc.w + tx] = d.floor; }
          const crack = d.kind === 'crack';
          g.objs.push({ k: 'weak', id: oid, key, d, kind: d.kind, tiles, x: (d.x + d.tw / 2) * T, y: crack ? (d.y + d.th) * T + 1.5 : (d.y + d.th / 2) * T, w: d.tw * T, h: crack ? 3 : d.th * T, live: !open }); break;
        }
      }
    });
    for (const o of g.objs) if (o.d && o.d.show) o.live = cond(g, o.d.show);
    g.shows = g.objs.filter(o => o.d && o.d.show); g.pushes = g.objs.filter(o => o.k === 'push');
    g.block = new Uint8Array(mc.w * mc.h); g.pblock = new Uint8Array(mc.w * mc.h);
    for (const o of g.objs) if (o.k === 'door') o.open = doorWants(g, o);
    rebuildBlock(g); rebuildPBlock(g); buckets(g);
    if (mc.elev.any) {
      // things set INTO a wall (boards, cracks, doors, doorways) are used from the street in front; everything else stands on whatever is there
      for (const o of g.objs) { const i = tileOf(g, o.x, o.y); o.el = (o.k === 'weak' || o.k === 'door' || o.k === 'crack' || (o.k === 'exit' && o.d.walk)) && i >= 0 && !(o.d && o.d.z != null) ? mc.elev.zb[i] : zPlace(g, o.x, o.y, o.d && o.d.z); }
      for (const f of g.foes) f.el = zPlace(g, f.x, f.y, f.d && f.d.z);
    }
    g.flow = new Int16Array(mc.w * mc.h * (mc.elev.any ? 2 : 1)); g.flowTile = -2;
  }
  // objects in a grid of 32-unit buckets: collision, interaction and drawing only look nearby
  const BS = 32;
  function buckets(g) {
    const bw = Math.ceil(g.w * T / BS), bh = Math.ceil(g.h * T / BS), B = new Array(bw * bh);
    for (let i = 0; i < B.length; i++) B[i] = [];
    for (const o of g.objs) {
      if (o.k === 'zone' || o.k === 'push') continue;
      const x0 = Math.max(0, Math.floor((o.x - o.w / 2) / BS)), x1 = Math.min(bw - 1, Math.floor((o.x + o.w / 2) / BS)), y0 = Math.max(0, Math.floor((o.y - o.h / 2 - 2) / BS)), y1 = Math.min(bh - 1, Math.floor((o.y + o.h / 2) / BS));
      for (let by = y0; by <= y1; by++) for (let bx = x0; bx <= x1; bx++) B[by * bw + bx].push(o);
    }
    g.bk = B; g.bkw = bw; g.bkh = bh; g.bq = 0;
  }
  function objsIn(g, x0, y0, x1, y1, out) {
    out = out || []; const q = ++g.bq;
    const bx0 = Math.max(0, Math.floor(x0 / BS)), bx1 = Math.min(g.bkw - 1, Math.floor(x1 / BS)), by0 = Math.max(0, Math.floor(y0 / BS)), by1 = Math.min(g.bkh - 1, Math.floor(y1 / BS));
    for (let by = by0; by <= by1; by++) for (let bx = bx0; bx <= bx1; bx++) for (const o of g.bk[by * g.bkw + bx]) if (o._q !== q) { o._q = q; out.push(o); }
    for (const o of g.pushes) if (o._q !== q && o.x + o.w / 2 >= x0 && o.x - o.w / 2 <= x1 && o.y + o.h / 2 >= y0 && o.y - o.h / 2 <= y1) { o._q = q; out.push(o); }
    return out;
  }
  function rebuildBlock(g) {
    for (let i = 0; i < g.grid.length; i++) g.block[i] = SOLID[g.grid[i]] ? 1 : 0;
    for (const o of g.objs) if ((o.k === 'door' && !o.open) || (o.k === 'weak' && o.live)) for (const i of o.tiles) g.block[i] = 1;
    g.flowTile = -2; g.blockV = (g.blockV || 0) + 1;
  }
  function rebuildPBlock(g) {
    g.pblock.fill(0);
    for (const o of g.objs) {
      if (!o.solid || !o.live || o.k === 'npc') continue;
      // a tile is blocked for path-finding when the prop (grown by the hero's radius) covers its centre
      const m = P.r, x0 = Math.floor((o.x - o.w / 2) / T), x1 = Math.floor((o.x + o.w / 2) / T), y0 = Math.floor((o.y - o.h / 2) / T), y1 = Math.floor((o.y + o.h / 2) / T);
      for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
        if (tx < 0 || ty < 0 || tx >= g.w || ty >= g.h) continue;
        const cx = (tx + 0.5) * T, cy = (ty + 0.5) * T;
        if (Math.abs(cx - o.x) < o.w / 2 + m && Math.abs(cy - o.y) < o.h / 2 + m) g.pblock[ty * g.w + tx] = 1;
      }
    }
    g.flowTile = -2; g.blockV = (g.blockV || 0) + 1;
  }

  // ------------------------------------------------------------------ conditions, effects, scripts
  function cond(g, c) {
    if (!c) return true;
    const s = g.st;
    if (c.flag && !arr(c.flag).every(f => s.flags[f])) return false;
    if (c.not && arr(c.not).some(f => s.flags[f])) return false;
    if (c.item && !arr(c.item).every(i => s.items[i])) return false;
    if (c.has && !Object.keys(c.has).every(k => (s.items[k] === true ? 1 : (s.items[k] || 0)) >= c.has[k])) return false;
    if (c.noItem && arr(c.noItem).some(i => s.items[i])) return false;
    if (c.clue && !arr(c.clue).every(i => s.clues[i])) return false;
    if (c.noClue && arr(c.noClue).some(i => s.clues[i])) return false;
    if (c.hyp && !arr(c.hyp).every(i => s.hyps[i])) return false;
    if (c.obs != null && s.obs < c.obs) return false;
    if (c.obsBelow != null && s.obs >= c.obsBelow) return false;
    if (c.night != null && isNight(g) !== !!c.night) return false;      // people and things that are only about by day, or only after dark
    if (c.any && !c.any.some(x => cond(g, x))) return false;
    if (c.stage != null && stage(g) < c.stage) return false;
    if (c.stageBelow != null && stage(g) >= c.stageBelow) return false;
    if (c.beat && !arr(c.beat).some(t => { const w = (s.web || {})[t]; return w && w !== 'met'; })) return false;   // you have put down one of these
    if (c.heat != null && heat(g) < c.heat) return false;                                                        // this many of the elite have rung you
    return true;
  }
  // the heat: how many of the people at the top have rung you about yourself (heat.js, calls w_*; answered or missed)
  const heat = g => Object.keys(g.st.calls || {}).filter(k => k.slice(0, 2) === 'w_').length;
  // how deep you are: 0 curious, 1 investigating, 2 obsessed (inside WAVE 9), 3 after the rescue
  const stage = g => { const f = g.st.flags; return f.rescued ? 3 : f.station_in ? 2 : (f.in_dana || Object.keys(g.st.hyps).length) ? 1 : 0; };
  function setFlag(g, f) {
    if (g.st.flags[f]) return;
    g.st.flags[f] = true; ev(g, 'flag', { f });
    if (g.shows) for (const o of g.shows) o.live = cond(g, o.d.show);
    if (f === 'reptile_sense') ev(g, 'msg', { text: D.text.reptile, big: true });
  }
  function addObs(g, n) {
    const s = g.st, lv0 = obsLevel(g);
    s.obs = clamp(s.obs + n, 0, 100);
    const lv1 = obsLevel(g);
    if (lv1 !== lv0) ev(g, 'obs', { level: lv1, up: lv1 > lv0 });
  }
  const obsLevel = g => g.st.obs >= O.high ? 2 : g.st.obs >= O.mid ? 1 : 0;
  const seesTrue = g => !!g.st.items.vision || g.st.obs >= O.high || (!!g.st.flags.reptile_sense && g.st.obs >= O.mid);
  function addClue(g, c) {
    if (!D.clues[c] || g.st.clues[c]) return false;
    g.st.clues[c] = { t: Math.round(g.st.time), n: Object.keys(g.st.clues).length };
    addObs(g, O.clue); ev(g, 'clue', { clue: c });
    return true;
  }
  function give(g, it, quiet) {
    const s = g.st, I = D.items[it] || {};
    if (it === 'key') s.keys++;
    else if (it === 'heartc') { s.maxHp += 2; g.p.hp = s.maxHp; }
    else if (it === 'heartp') { s.pieces = (s.pieces || 0) + 1; if (s.pieces >= 4) { s.pieces -= 4; s.maxHp += 2; g.p.hp = s.maxHp; ev(g, 'msg', { text: D.text.heartp, big: true }); } }
    else if (I.stack) s.items[it] = (s.items[it] || 0) + 1;
    else s.items[it] = true;
    if (C.weapons[it]) {
      const cur = s.weapon && s.items[s.weapon] && s.weapon !== it ? s.weapon : null;
      if (C.weapons[it].minor && cur) s.alt = it;                    // (what was in that hand goes in your pocket)
      else { if (cur) s.alt = cur; s.weapon = it; }
    }
    if (I.ammo) s.items.ammo = (s.items.ammo || 0) + I.ammo;          // a gun comes loaded
    if (I.onGet) apply(g, I.onGet);
    ev(g, 'item', { item: it });
    if (!quiet) g.ui.push({ type: 'item', item: it });
  }
  function heal(g, n) { g.p.hp = Math.min(g.st.maxHp, g.p.hp + n); ev(g, 'heal', { n }); }
  function apply(g, d, src) {
    if (!d) return;
    const s = g.st;
    for (const f of arr(d.set)) setFlag(g, f);
    for (const f of arr(d.unset)) delete s.flags[f];
    for (const it of arr(d.take)) { if ((D.items[it] || {}).stack) s.items[it] = Math.max(0, (s.items[it] || 0) - 1); else delete s.items[it]; }
    for (const it of arr(d.give)) give(g, it);
    for (const c of arr(d.clue)) addClue(g, c);
    if (d.coins) { s.coins += d.coins; ev(g, 'coins', { n: d.coins }); }
    if (d.obs) addObs(g, d.obs);
    if (d.heal) heal(g, d.heal);
    if (d.maxHp) { s.maxHp += d.maxHp; g.p.hp = s.maxHp; }
    if (d.keys) s.keys += d.keys;
    if (d.sleep) sleep(g);
    if (d.ending) g.ui.push({ type: 'ending', id: d.ending === true ? null : d.ending });
    if (d.fate) bossFate(g, d.fate[0], d.fate[1]);
    if (d.drunk) { g.p.drunkT = Math.max(g.p.drunkT || 0, d.drunk); ev(g, 'drunk', {}); }
    if (d.tail && !g.suspect) {                       // somebody to follow, for a task: they walk d.tail.path (tiles), looking back now and then
      const Q = d.tail, pts = Q.path.map(([x, y]) => [(x + 0.5) * T, (y + 0.5) * T]);
      g.suspect = { type: Q.type, name: Q.name, map: g.mapId, x: pts[0][0], y: pts[0][1], el: zPlace(g, pts[0][0], pts[0][1]), path: pts.slice(1), i: 0, st: 'walk', look: 4, t: 0, face: 0, quest: Q };
      ev(g, 'sighting', { type: Q.type, name: Q.name, x: pts[0][0], y: pts[0][1], quest: true });
    }
    if (d.to) enter(g, d.to[0], d.to[1]);              // thrown out, shown the door, driven somewhere
  }
  function lines(who, say) {
    const out = []; let w = who || null;
    for (const l of arr(say)) { const m = /^@([^:]+):\s*(.*)$/.exec(l); if (m) { w = m[1]; out.push({ who: w, text: m[2] }); } else out.push({ who: w, text: l }); }
    return out;
  }
  function runScript(g, name, src) {
    const nodes = D.scripts[name]; if (!nodes) return null;
    for (const n of nodes) {
      if (n.once && g.st.flags[n.once]) continue;
      if (n.if && !cond(g, n.if)) continue;
      if (n.once) setFlag(g, n.once);
      const ls = lines(n.who, n.say), ch = n.choices ? n.choices.filter(c => !c.if || cond(g, c.if)) : null;
      if (ls.length || ch) g.ui.push({ type: 'talk', lines: ls, choices: ch, src: src ? src.id : null });
      if (n.ui) g.ui.push({ type: 'ui', ui: n.ui, node: n, src: src ? src.id : null });
      if (n.read) openRead(g, n.read, D.reads[n.read]);
      if (n.do) apply(g, n.do, src);
      return n;
    }
    return null;
  }
  function choose(g, c) {
    if (!c) return [];
    if (c.do && c.do.coinsNeed && g.st.coins < c.do.coinsNeed) { ev(g, 'nope'); return lines(null, ['Not enough cash. You have $' + g.st.coins + '.']); }
    let out = lines(null, c.say);
    if (c.do && c.do.buy) out = out.concat(buy(g, c.do.buy));
    if (c.do && c.do.buy2) out = out.concat(buy(g, c.do.buy2, (D.economy2 || {})[c.do.buy2 === 'foil' ? 'foil2' : c.do.buy2], 'OPHELIA'));
    if (c.do) { const d = Object.assign({}, c.do); delete d.buy; delete d.buy2; delete d.coinsNeed; apply(g, d); }
    return out;
  }
  function buy(g, it, price2, who) {
    const s = g.st, price = price2 != null ? price2 : C.economy.prices[it], I = D.items[it], w = who || 'BENNY';
    if (!I.stack && s.items[it]) return lines(w, ['You already have one. I remember faces. Mostly yours.']);
    if (s.coins < price) { ev(g, 'nope'); return lines(w, ["That's $" + price + '. You have $' + s.coins + '. Math is not a conspiracy.']); }
    s.coins -= price; give(g, it, true); ev(g, 'buy', { item: it });
    if (it === 'guide') setFlag(g, 'reptile_sense');
    return lines(w, [I.buy || 'There you go.']);
  }
  // ---- reading: signs, books, plaques, posters, screens (and a pool of texts for whole kinds of things)
  function hashI(n) { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0x27d4eb2f); return (h ^ (h >>> 16)) >>> 0; }
  function readOf(g, o) {
    if (!o.d) return null;
    if (o.d.read) return D.reads[o.d.read] ? { key: o.d.read, R: D.reads[o.d.read] } : null;
    if (o.d.act) return null;
    const K = (D.kindReads || {})[o.kind]; if (!K || (K.only && K.only !== g.mapId)) return null;
    const sg = stage(g), pool = D.pools[K.pool].filter(e => (e[2] || 0) <= sg); if (!pool.length) return null;
    const mh = g.mapId.length * 7919 + g.mapId.charCodeAt(0) * 31, e = pool[hashI(Math.round(o.d.x * 4) * 131 + Math.round(o.d.y * 4) * 977 + mh) % pool.length];
    return { key: K.pool + ':' + g.mapId + ':' + o.d.x + ',' + o.d.y, R: { style: K.style, title: e[0], pages: [e[1]] }, pool: true };
  }
  function openRead(g, key, R) {
    if (!R) return;
    const lv = obsLevel(g), st = g.st;
    const pages = (lv === 2 && R.alt2) || (lv >= 1 && R.alt1) || R.pages;
    const think = R.think && R.think[lv];
    g.ui.push({ type: 'read', key, style: R.style || 'note', title: R.title || '', pages: pages.slice(), think: think || null });
    if (!st.seen) st.seen = {};
    if (!st.seen[key]) { st.seen[key] = 1; st.flags['read_' + key] = true; if (R.do) apply(g, R.do); ev(g, 'read', { key, first: true }); }
  }
  function sleep(g) {
    const s = g.st;
    if (s.flags.day) { const h = clockOf(g) / 60; s.clock = (h >= 7 && h < 17) ? 21 * 60 : 7 * 60; }      // a nap until dark, or a night's sleep
    s.obs = Math.min(s.obs, O.sleepTo); g.p.hp = s.maxHp; s.killed = {};   // overnight, the streets fill up again (cleared rooms stay cleared)
    for (const id in s.hyps) if (s.hyps[id].false) s.hyps[id].doubt = true;   // morning clarity: "did I really think that?"
    ev(g, 'sleep'); g.ui.push({ type: 'save' });
  }

  // ------------------------------------------------------------------ a new game / map changes
  function freshState() {
    return { weapon: 'bat', flags: {}, items: {}, keys: 0, coins: C.economy.startCoins, clues: {}, hyps: {}, hoax: {}, read: {}, obs: 6,
      maxHp: P.hp, hp: P.hp, persist: {}, killed: {}, deaths: 0, time: 0, map: 'home', check: { map: 'home', at: 'start' }, wrongs: 0 };
  }
  function mkPlayer() {
    return { x: 0, y: 0, r: P.r, face: Math.PI / 2, kvx: 0, kvy: 0, hp: P.hp, iframes: 0, rollT: 0, rollCd: 0, rdx: 0, rdy: 0,
      swingT: 0, swingA: 0, rest: 0, charging: false, chargeT: 0, spinT: 0, hit: null, cam: P.camera.charges, camT: 0, stun: 0, combo: 0, comboT: 0, finisher: false, crit: 0, perfect: false,
      down: false, walk: 0, mvx: 0, mvy: 0, safeX: 0, safeY: 0, msgT: 0, swim: false };
  }
  function newGame(seed, opts) {
    opts = opts || {};
    const g = { seed: seed >>> 0, rand: rng32((seed >>> 0) || 1), t: 0, tick: 0, nid: 0, events: [], ui: [], st: freshState(), room: null, hallT: 10, cut: 0 };
    if (opts.st) g.st = Object.assign(freshState(), JSON.parse(JSON.stringify(opts.st)));
    g.p = mkPlayer(); g.p.hp = opts.hp != null ? opts.hp : g.st.hp || g.st.maxHp;
    enter(g, opts.map || g.st.map || 'home', opts.at || 'start');
    g.events.length = 0;
    return g;
  }
  function enter(g, mapId, at) {
    build(g, mapId);
    const p = g.p, sp = typeof at === 'string' ? g.mc.spawns[at] : null;
    if (sp) { p.x = (sp.x + 0.5) * T; p.y = (sp.y + 0.5) * T; faceAngle(p, DIRS[sp.dir] != null ? DIRS[sp.dir] : Math.PI / 2); }
    else if (at && at.x != null) { p.x = at.x; p.y = at.y; if (at.face != null) faceAngle(p, at.face); }
    else { const s0 = Object.values(g.mc.spawns)[0]; p.x = (s0.x + 0.5) * T; p.y = (s0.y + 0.5) * T; }
    p.el = zPlace(g, p.x, p.y, sp && sp.z);
    Object.assign(p, { kvx: 0, kvy: 0, rollT: 0, swingT: 0, spinT: 0, charging: false, chargeT: 0, stun: 0, safeX: p.x, safeY: p.y });
    g.st.map = mapId; (g.st.been = g.st.been || {})[mapId] = 1;                              // for the world chart: every map you have stood in
    if (typeof at === 'string') g.st.check = { map: mapId, at };
    g.room = null; g.area = null; trackRoom(g); g.wakeT = C.world.wake || 0.9;
    g.hallT = rr(g, O.hallucinate.every);
    ev(g, 'map', { id: mapId, name: g.mc.M.name });
  }
  function trackRoom(g) {
    const p = g.p, r = roomAtTile(g, Math.floor(p.x / T), Math.floor(p.y / T));
    if (r && r.id !== g.room) {
      g.room = r.id; g.wakeT = C.world.wake || 0.9; if (r.check) g.st.check = { map: g.mapId, at: r.check }; ev(g, 'room', { id: r.id, name: r.name, first: !(g.st.seen || {})[g.mapId + '/' + r.id] });
      (g.st.seen = g.st.seen || {})[g.mapId + '/' + r.id] = 1;                              // for the map screen: rooms you have been in
      if (!g.st.flags.tip_masks && g.foes.some(f => f.alive && f.masked && f.room === r.id)) { g.st.flags.tip_masks = true; ev(g, 'msg', { text: 'Everyone in here is smiling a little too hard. Hit one and see what is underneath.', big: true }); }
    }
  }

  // ------------------------------------------------------------------ heights: surfaces you can stand on
  const STEP = 5;                                  // the most you can step up or down without stairs
  function rampZ(R, x, y) {
    let u;
    if (R.dir === 'n') u = ((R.y1 + 1) * T - y) / ((R.y1 - R.y0 + 1) * T);
    else if (R.dir === 's') u = (y - R.y0 * T) / ((R.y1 - R.y0 + 1) * T);
    else if (R.dir === 'e') u = (x - R.x0 * T) / ((R.x1 - R.x0 + 1) * T);
    else u = ((R.x1 + 1) * T - x) / ((R.x1 - R.x0 + 1) * T);
    return R.z0 + (R.z1 - R.z0) * clamp(u, 0, 1);
  }
  // the surface at (x, y) for someone standing at height z: the closest one within a step, or null
  function surfAt(g, i, x, y, z, fly) {
    const E = g.mc.elev;
    if (E.ramp[i] >= 0) { const zr = rampZ(E.ramps[E.ramp[i]], x, y); return Math.abs(zr - z) <= STEP ? zr : null; }
    let best = null, bd = STEP + 1e-6;
    if (!g.block[i] || (fly && g.grid[i] === '~')) { const d = Math.abs(E.zb[i] - z); if (d < bd) { bd = d; best = E.zb[i]; } }
    const zh = E.zhi[i]; if (zh === zh) { const d = Math.abs(zh - z); if (d < bd) { bd = d; best = zh; } }
    return best;
  }
  // where a thing placed at (x, y) stands: on the ground, or on the roof / deck if the ground there is solid
  function zPlace(g, x, y, z0) {
    if (z0 != null) return z0;
    const E = g.mc.elev; if (!E.any) return 0;
    const i = tileOf(g, x, y); if (i < 0) return 0;
    if (E.ramp[i] >= 0) return rampZ(E.ramps[E.ramp[i]], x, y);
    if (!g.block[i] || E.zhi[i] !== E.zhi[i]) return E.zb[i];
    return E.zhi[i];
  }
  const sameLevel = (g, a, b) => !g.mc.elev.any || Math.abs((a.el || 0) - (b.el || 0)) < 10;
  // ------------------------------------------------------------------ collision
  function blockedTile(g, tx, ty, fly) {
    if (tx < 0 || ty < 0 || tx >= g.w || ty >= g.h) return true;
    const i = ty * g.w + tx;
    if (!g.block[i]) return false;
    return !(fly && g.grid[i] === '~');
  }
  function pushOut(e, x0, y0, x1, y1) {
    const r = e.r, cx = clamp(e.x, x0, x1), cy = clamp(e.y, y0, y1), dx = e.x - cx, dy = e.y - cy, d2 = dx * dx + dy * dy;
    if (d2 >= r * r) return false;
    if (d2 > 1e-9) { const d = Math.sqrt(d2); e.x += dx / d * (r - d); e.y += dy / d * (r - d); }
    else { const l = e.x - x0, rt = x1 - e.x, t = e.y - y0, b = y1 - e.y, m = Math.min(l, rt, t, b); if (m === l) e.x = x0 - r; else if (m === rt) e.x = x1 + r; else if (m === t) e.y = y0 - r; else e.y = y1 + r; }
    return true;
  }
  // rk: the ramp you were standing on before this move (-1: none)
  function blockedZ(g, tx, ty, e, fly, rk) {
    if (tx < 0 || ty < 0 || tx >= g.w || ty >= g.h) return true;
    const E = g.mc.elev, i = ty * g.w + tx, px = clamp(e.x, tx * T, tx * T + T - 0.01), py = clamp(e.y, ty * T, ty * T + T - 0.01);
    if (rk >= 0 && E.ramp[i] === rk) return false;                                  // more of the same stairs
    if (e !== g.p && E.ramp[i] >= 0 && E.ramps[E.ramp[i]].kind === 'ladder') return true;   // only you climb ladders (foes, and whatever they drop, stay down)
    return surfAt(g, i, px, py, rk >= 0 && E.ramp[i] < 0 ? rampEdge(E.ramps[rk], px, py) : (e.el || 0), fly) === null;
  }
  // the height of a ramp at the point of it nearest to (x, y): its bottom edge, its top edge, or its side
  function rampEdge(R, x, y) { return rampZ(R, clamp(x, R.x0 * T, (R.x1 + 1) * T - 0.01), clamp(y, R.y0 * T, (R.y1 + 1) * T - 0.01)); }
  function collide(g, e, fly, rk) {
    let hit = false; const EZ = g.mc.elev.any; if (rk == null) rk = -1;
    for (let pass = 0; pass < 2; pass++) {
      const tx0 = Math.floor((e.x - e.r) / T), tx1 = Math.floor((e.x + e.r) / T), ty0 = Math.floor((e.y - e.r) / T), ty1 = Math.floor((e.y + e.r) / T);
      for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) if ((EZ ? blockedZ(g, tx, ty, e, fly, rk) : blockedTile(g, tx, ty, fly)) && pushOut(e, tx * T, ty * T, tx * T + T, ty * T + T)) hit = true;
      for (const o of objsIn(g, e.x - e.r - 1, e.y - e.r - 1, e.x + e.r + 1, e.y + e.r + 1, g._cq || (g._cq = []))) {
        if (!o.solid || !o.live || o === e) continue;
        if (EZ && Math.abs((o.el || 0) - (e.el || 0)) > 8) continue;
        if (Math.abs(o.x - e.x) > o.w / 2 + e.r + 1 || Math.abs(o.y - e.y) > o.h / 2 + e.r + 1) continue;
        if (pushOut(e, o.x - o.w / 2, o.y - o.h / 2, o.x + o.w / 2, o.y + o.h / 2)) hit = true;
      }
      g._cq.length = 0;
    }
    e.x = clamp(e.x, e.r, g.w * T - e.r); e.y = clamp(e.y, e.r, g.h * T - e.r);
    if (EZ) {
      const E = g.mc.elev, i = tileOf(g, e.x, e.y);
      if (i >= 0 && rk >= 0 && E.ramp[i] === rk) e.el = rampZ(E.ramps[rk], e.x, e.y);   // still on the stairs: on their surface
      else {
        let z2 = i < 0 ? null : surfAt(g, i, e.x, e.y, e.el || 0, fly);
        if (z2 === null && i >= 0 && rk >= 0) z2 = surfAt(g, i, e.x, e.y, rampEdge(E.ramps[rk], e.x, e.y), fly);   // just stepped off them
        if (z2 !== null) e.el = z2;
        else if (i >= 0 && E.ramp[i] < 0) {          // shoved off a ledge (a boss's bulk, a hit across a corner): drop to whatever is under you
          const lo = !g.block[i] || (fly && g.grid[i] === '~') ? E.zb[i] : null, hi = E.zhi[i] === E.zhi[i] ? E.zhi[i] : null;
          const under = [lo, hi].filter(z => z !== null && z < (e.el || 0)).sort((u, v) => v - u)[0]; if (under != null) e.el = under;
          else if (lo !== null && lo > (e.el || 0) && lo - (e.el || 0) <= 10) e.el = lo;   // pushed INTO a step's side (a dais, a gallery): you end up on top of it, not stuck in it
        }
      }
    }
    return hit;
  }
  function move(g, e, dx, dy, fly) {
    const x0 = e.x, y0 = e.y, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (e.r * 0.7))), E = g.mc.elev;
    let hit = false;
    for (let i = 0; i < n; i++) {
      const ti = E.any ? tileOf(g, e.x, e.y) : -1, rk = ti >= 0 && E.ramp[ti] >= 0 && Math.abs(rampZ(E.ramps[E.ramp[ti]], e.x, e.y) - (e.el || 0)) <= STEP ? E.ramp[ti] : -1;
      const ox = e.x, oy = e.y, oel = e.el;
      e.x += dx / n; e.y += dy / n; if (collide(g, e, fly, rk)) hit = true;
      if (E.any) {                                   // knocked across the corner of a ledge: never end a step with nothing under your feet
        const t2 = tileOf(g, e.x, e.y);
        if (t2 >= 0 && E.ramp[t2] < 0 && surfAt(g, t2, e.x, e.y, e.el || 0, fly) === null) { e.x = ox; e.y = oy; e.el = oel; hit = true; }
      }
    }
    return { d: Math.hypot(e.x - x0, e.y - y0), hit };
  }
  function los(g, x0, y0, x1, y1) {
    const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 3);
    for (let i = 1; i < n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, tx = Math.floor(x / T), ty = Math.floor(y / T); if (tx < 0 || ty < 0 || tx >= g.w || ty >= g.h) return false; const t = ty * g.w + tx; if (g.block[t] && !OVER[g.grid[t]]) return false; }
    return true;
  }
  // flow field: tile distance to the player, through walkable tiles (foes path along it)
  // two layers per tile: 0 = the ground (or stairs), 1 = a roof or a deck
  function layerOf(g, i, z) { const E = g.mc.elev, zh = E.zhi[i]; return (E.ramp[i] < 0 && zh === zh && (g.block[i] || Math.abs(z - zh) < Math.abs(z - E.zb[i]))) ? 1 : 0; }
  function edgeZ(g, i, L, dx, dy) {
    const E = g.mc.elev;
    if (L === 1) { const zh = E.zhi[i]; return zh === zh ? zh : null; }
    if (E.ramp[i] >= 0) { const x = i % g.w, y = (i - x) / g.w; return rampZ(E.ramps[E.ramp[i]], (x + 0.5 + dx * 0.5) * T, (y + 0.5 + dy * 0.5) * T); }
    return (!g.block[i] && !g.pblock[i]) ? E.zb[i] : null;
  }
  function computeFlowZ(g) {
    const w = g.w, h = g.h, N = w * h, f = g.flow, q = (g.flowQ && g.flowQ.length === 2 * N) ? g.flowQ : (g.flowQ = new Int32Array(2 * N));
    f.fill(32000);
    const s = tileOf(g, g.p.x, g.p.y); g.flowTile = s; if (s < 0) return;
    const s2 = s + layerOf(g, s, g.p.el || 0) * N; let hd = 0, tl = 0; f[s2] = 0; q[tl++] = s2;
    while (hd < tl) {
      const n = q[hd++], L = n >= N ? 1 : 0, i = n - L * N, x = i % w, y = (i / w) | 0, nd = f[n] + 1;
      if (nd > 48) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const za = edgeZ(g, i, L, dx, dy); if (za === null) continue;
        const j = yy * w + xx;
        for (let L2 = 0; L2 < 2; L2++) { const zb2 = edgeZ(g, j, L2, -dx, -dy); if (zb2 === null || Math.abs(zb2 - za) > STEP) continue; const m = j + L2 * N; if (f[m] <= nd) continue; f[m] = nd; q[tl++] = m; }
      }
    }
  }
  function computeFlow(g) {
    if (g.mc.elev.any) return computeFlowZ(g);
    const w = g.w, h = g.h, N = w * h, f = g.flow, q = (g.flowQ && g.flowQ.length === N) ? g.flowQ : (g.flowQ = new Int32Array(N));
    f.fill(32000);
    const s = tileOf(g, g.p.x, g.p.y); g.flowTile = s; if (s < 0) return;
    let hd = 0, tl = 0; f[s] = 0; q[tl++] = s;
    const pass = i => !g.block[i] && !g.pblock[i];
    while (hd < tl) {
      const i = q[hd++], x = i % w, y = (i / w) | 0, nd = f[i] + 1;
      if (nd > 48) continue;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const j = yy * w + xx; if (f[j] <= nd + (dx && dy ? 0.5 : 0) || !pass(j)) continue;
        if (dx && dy && (!pass(y * w + xx) || !pass(yy * w + x))) continue;
        f[j] = nd; q[tl++] = j;
      }
    }
  }
  function seekDir(g, e, tx, ty, fly) {
    const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy) || 1;
    if (fly || (!g.mc.elev.any && (d < 10 || los(g, e.x, e.y, tx, ty)))) return [dx / d, dy / d];
    const i = tileOf(g, e.x, e.y); if (i < 0) return [dx / d, dy / d];
    if (g.mc.elev.any) {                           // with heights: follow the two-layer flow (stairs, roofs, decks)
      const N = g.w * g.h, L = layerOf(g, i, e.el || 0), x = i % g.w, y = (i / g.w) | 0; let best = g.flow[i + L * N], bx = 0, by = 0;
      if (Math.abs((e.el || 0) - (g.p.el || 0)) < 4 && (d < 10 || los(g, e.x, e.y, tx, ty))) return [dx / d, dy / d];
      for (const [xx, yy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + xx, Y = y + yy; if (X < 0 || Y < 0 || X >= g.w || Y >= g.h) continue; const j = Y * g.w + X; for (const L2 of [0, 1]) { const v = g.flow[j + L2 * N]; if (v < best) { best = v; bx = xx; by = yy; } } }
      if (!bx && !by) return [dx / d, dy / d];
      const cx = (x + bx + 0.5) * T - e.x, cy = (y + by + 0.5) * T - e.y, l = Math.hypot(cx, cy) || 1;
      return [cx / l, cy / l];
    }
    const x = i % g.w, y = (i / g.w) | 0; let best = g.flow[i], bx = 0, by = 0;
    for (let yy = -1; yy <= 1; yy++) for (let xx = -1; xx <= 1; xx++) {
      const X = x + xx, Y = y + yy; if (X < 0 || Y < 0 || X >= g.w || Y >= g.h) continue;
      const v = g.flow[Y * g.w + X]; if (v < best) { best = v; bx = xx; by = yy; }
    }
    if (!bx && !by) return [dx / d, dy / d];
    const cx = (x + bx + 0.5) * T - e.x, cy = (y + by + 0.5) * T - e.y, l = Math.hypot(cx, cy) || 1;
    return [cx / l, cy / l];
  }

  // ------------------------------------------------------------------ the hero
  function playerStep(g, c) {
    const p = g.p, s = g.st, A = weaponOf(g), SP = Object.assign({}, P.spin, A.spin), R = P.roll;
    p.iframes = Math.max(0, p.iframes - DT); p.rollCd -= DT; p.msgT -= DT;
    if (s.items.camera && p.cam < P.camera.charges) {
      p.camT += DT * (s.obs >= O.high ? 1 / P.camera.paranoidK : 1);
      if (p.camT >= P.camera.recharge) { p.camT = 0; p.cam++; ev(g, 'camReady'); }
    }
    let mx = c.mx || 0, my = c.my || 0; const ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
    if (p.drunkT > 0 && (mx || my)) { const a = Math.sin(g.t * 1.7) * 0.5 * Math.min(1, p.drunkT / 8), c2 = Math.cos(a), s2 = Math.sin(a), nx = mx * c2 - my * s2; my = mx * s2 + my * c2; mx = nx * 0.92; my *= 0.92; }   // after a pint
    const moving = ml > 0.15, busy = p.stun > 0;
    // in the water you can only paddle
    const wasSwim = p.swim; p.swim = charAt(g, p.x, p.y) === '~' && (!g.mc.elev.any || (p.el || 0) < (g.mc.elev.zb[tileOf(g, p.x, p.y)] || 0) + 3);
    if (p.swim !== wasSwim) { ev(g, p.swim ? 'splash' : 'wade', { x: p.x, y: p.y }); if (p.swim) { p.swingT = 0; p.spinT = 0; p.charging = false; p.chargeT = 0; } }
    // roll
    if (c.roll && p.rollCd <= 0 && p.rollT <= 0 && !busy && !p.swim) {
      const a = moving ? Math.atan2(my, mx) : p.face;
      p.rdx = Math.cos(a); p.rdy = Math.sin(a); if (moving) faceTo(p, mx, my); p.rollT = R.time; p.rollCd = R.time + R.cd;
      p.swingT = 0; p.spinT = 0; p.charging = false; p.chargeT = 0; p.perfect = false; ev(g, 'roll', { x: p.x, y: p.y });
    }
    // talk / open / read (only when not mid-swing)
    if (c.act && p.rollT <= 0 && p.swingT <= 0 && p.spinT <= 0) { const o = target(g); if (o) { interact(g, o); return; } }
    // bat: swing, keep holding to charge, release to spin
    if (p.gunCd > 0) p.gunCd -= DT;
    if (A.gun) { const aim = c.ax || c.ay ? Math.atan2(c.ay, c.ax) : null; if ((c.atk || c.fire) && !(p.gunCd > 0) && p.rollT <= 0 && !busy && !p.swim) fireGun(g, aim != null ? aim : p.face); else if (aim != null && p.rollT <= 0) faceAngle(p, aim); }
    else if (c.atk && (hasWeapon(g) || fistsOk(g)) && p.rollT <= 0 && p.swingT <= 0 && p.spinT <= 0 && p.rest <= 0 && !busy && !p.swim) startSwing(g);
    if (!c.held) { if (p.charging && p.chargeT >= SP.charge && p.rollT <= 0 && !busy && !p.swim) startSpin(g); p.charging = false; p.chargeT = 0; }
    else if (p.charging && p.swingT <= 0 && p.rollT <= 0) { const was = p.chargeT; p.chargeT += DT; if (was < SP.charge && p.chargeT >= SP.charge) ev(g, 'charged', { x: p.x, y: p.y }); }
    // camera flash
    if (c.item && s.items.camera && p.cam >= 1 && p.rollT <= 0 && !busy && !p.swim) flash(g);
    // movement
    let vx = 0, vy = 0;
    if (p.rollT > 0) { vx = p.rdx * R.speed; vy = p.rdy * R.speed; p.rollT -= DT; }
    else if (busy) p.stun -= DT;
    else {
      const E = g.mc.elev, ti = E.any ? tileOf(g, p.x, p.y) : -1, rk = ti >= 0 && E.ramp[ti] >= 0 ? E.ramps[E.ramp[ti]].kind : null;
      const k = (p.swingT > 0 ? 0.3 : p.spinT > 0 ? 0.55 : (p.charging && p.chargeT > 0.06) ? 0.6 : 1) * (p.swim ? P.swim.speed : 1) * (rk === 'ladder' ? 0.55 : rk ? 0.85 : 1) * (1 - 0.35 * Math.min(1, s.dose || 0));
      vx = mx * P.speed * k; vy = my * P.speed * k;
      if (moving && p.swingT <= 0 && p.spinT <= 0 && !(p.charging && p.chargeT > 0.06)) faceTo(p, mx, my);
    }
    p.mvx = vx; p.mvy = vy;
    const kf = Math.exp(-P.friction * DT); p.kvx *= kf; p.kvy *= kf;
    move(g, p, (vx + p.kvx) * DT, (vy + p.kvy) * DT, true);       // you can wade in; foes can't
    p.walk += Math.hypot(vx, vy) * DT;
    // walk into a block and keep walking: it slides one tile
    if (moving && p.rollT <= 0 && p.swingT <= 0 && !busy && g.pushes.length) pushing(g, mx, my); else p.pushT = 0;
    // swing / spin hit windows
    if (p.swingT > 0) {
      const el = A.time - p.swingT, F3 = p.finisher;
      if (el >= A.hitFrom && el <= A.hitTo) batHits(g, p.swingA, A.reach + (F3 ? 2.5 : 0), A.arc + (F3 ? 0.5 : 0), A.dmg, A.kb * (F3 ? 1.7 : 1), A.stun * (F3 ? 1.8 : 1), A);
      p.swingT -= DT; if (p.swingT <= 0) { p.rest = A.rest * (F3 ? 1.9 : 1); p.comboT = F3 ? 0 : 0.45; if (F3) p.combo = 0; p.finisher = false; }
    } else if (p.rest > 0) p.rest -= DT;
    if (p.comboT > 0) p.comboT -= DT;
    if (p.crit > 0) p.crit -= DT;
    if (p.spinT > 0) { batHits(g, p.face, SP.r, TAU, SP.dmg, SP.kb, SP.stun, A); p.spinT -= DT; if (p.spinT <= 0) p.rest = A.rest; }
    terrain(g);
  }
  const DXY = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  function faceTo(p, mx, my) {
    const ax = Math.abs(mx), ay = Math.abs(my), hx = mx > 0 ? 0 : 2, hy = my > 0 ? 1 : 3;
    let d = p.dir == null ? 1 : p.dir;
    if (ax > ay * 1.2) d = hx; else if (ay > ax * 1.2) d = hy; else if (d !== hx && d !== hy) d = ay >= ax ? hy : hx;
    p.dir = d; p.face = d * Math.PI / 2;
  }
  function faceAngle(p, a) { const d = ((Math.round(a / (Math.PI / 2)) % 4) + 4) % 4; p.dir = d; p.face = d * Math.PI / 2; }
  function pushing(g, mx, my) {
    const p = g.p, [dx, dy] = DXY[p.dir];
    if ((dx && (Math.sign(mx) !== dx || Math.abs(mx) < 0.5)) || (dy && (Math.sign(my) !== dy || Math.abs(my) < 0.5))) { p.pushT = 0; return; }
    const fx = p.x + dx * (p.r + 1.4), fy = p.y + dy * (p.r + 1.4);
    let b = null;
    for (const o of g.pushes) if (!o.mv && Math.abs(fx - o.x) < o.w / 2 + 0.5 && Math.abs(fy - o.y) < o.h / 2 + 0.5 && (dx ? Math.abs(p.y - o.y) : Math.abs(p.x - o.x)) < 3.8) b = o;
    if (!b) { p.pushT = 0; return; }
    p.pushT = (p.pushT || 0) + DT;
    if (p.pushT < 0.32) return;
    p.pushT = 0;
    const tx = b.tx + dx, ty = b.ty + dy, i = ty * g.w + tx;
    let ok = tx >= 0 && ty >= 0 && tx < g.w && ty < g.h && !g.block[i] && g.grid[i] !== '~';
    if (ok) { const cx = (tx + 0.5) * T, cy = (ty + 0.5) * T; for (const o of objsIn(g, cx - 3, cy - 3, cx + 3, cy + 3)) if (o !== b && o.live && (o.solid || o.k === 'exit') && Math.abs(o.x - cx) < o.w / 2 + 3 && Math.abs(o.y - cy) < o.h / 2 + 3) ok = false; for (const f of g.foes) if (f.alive && Math.abs(f.x - cx) < 5 && Math.abs(f.y - cy) < 5) ok = false; }
    if (!ok) { ev(g, 'bump', { x: b.x, y: b.y }); return; }
    b.mv = { x0: b.x, y0: b.y, t: 0 }; b.tx = tx; b.ty = ty; g.st.persist[b.key] = [tx, ty];
    ev(g, 'push', { x: b.x, y: b.y, kind: b.kind });
  }
  function pushesStep(g) {
    for (const b of g.pushes) {
      if (!b.mv) continue;
      b.mv.t += DT; const u = Math.min(1, b.mv.t / 0.22), tx = (b.tx + 0.5) * T, ty = (b.ty + 0.5) * T;
      b.x = b.mv.x0 + (tx - b.mv.x0) * u; b.y = b.mv.y0 + (ty - b.mv.y0) * u;
      if (u >= 1) {
        b.mv = null; rebuildPBlock(g);
        for (const o of g.objs) if (o.k === 'plate' && !o.on && o.tx === b.tx && o.ty === b.ty) { o.on = true; setFlag(g, o.d.set); ev(g, 'plate', { x: o.x, y: o.y }); }
      }
    }
  }
  // the weapon in your hands: the bat's numbers, overridden by what you equipped
  const WCACHE = {};
  const fistsOk = g => !!(C.weapons.fists && g.st.flags.day);         // (not in the opening: it is played, and tuned, with the bat)
  function weaponOf(g) {
    const s = g.st, id = (s.weapon && s.items[s.weapon]) ? s.weapon : s.items.bat ? 'bat' : fistsOk(g) ? 'fists' : 'bat';
    if (!WCACHE[id]) { const W = C.weapons[id] || C.weapons.bat; WCACHE[id] = Object.assign({ id }, P.bat, W, { hitFrom: W.time * 0.14, hitTo: W.time * 0.68 }); }
    return WCACHE[id];
  }
  const hasWeapon = g => !!g.st.items[g.st.weapon || 'bat'] || !!g.st.items.bat;
  function equip(g, id) { if (!C.weapons[id] || !g.st.items[id]) return false; g.st.weapon = id; ev(g, 'equip', { item: id }); return true; }
  function cycleWeapon(g) {
    const s = g.st, cur = s.weapon && s.items[s.weapon] ? s.weapon : s.items.bat ? 'bat' : null;
    if (!s.alt || !s.items[s.alt] || s.alt === cur) { const own = C.weaponOrder.filter(id => s.items[id] && id !== cur); if (!own.length) return false; s.alt = own[0]; }
    const a = s.alt; s.alt = cur; return equip(g, a);
  }
  // hold this one: it goes into your hand, what was there goes to your other hand, and what was in that goes in your pocket
  function hold(g, id) {
    const s = g.st; if (!C.weapons[id] || !s.items[id]) return false;
    const cur = s.weapon && s.items[s.weapon] ? s.weapon : s.items.bat ? 'bat' : null; if (id === cur) return false;
    if (id === s.alt) return cycleWeapon(g);
    s.alt = cur; return equip(g, id);
  }
  // a gun: one shot where you aim, if you have a bullet; everyone nearby hears it
  function fireGun(g, a) {
    const p = g.p, s = g.st, GN = weaponOf(g).gun;
    if ((s.items.ammo || 0) <= 0) { p.gunCd = 0.45; ev(g, 'dryfire', { x: p.x, y: p.y }); return; }
    s.items.ammo--; p.gunCd = GN.cd; faceAngle(p, a);
    const ox = p.x + Math.cos(a) * (p.r + 2), oy = p.y + Math.sin(a) * (p.r + 2);
    g.shots.push({ id: ++g.nid, el: p.el || 0, x: ox, y: oy, vx: Math.cos(a) * GN.speed, vy: Math.sin(a) * GN.speed, r: GN.r, dmg: GN.dmg, kind: 'bullet', life: GN.range / GN.speed, a, friendly: true });
    ev(g, 'gunshot', { x: ox, y: oy, a });
    for (const f of g.foes) if (f.alive && Math.hypot(f.x - p.x, f.y - p.y) < (GN.noise || 100)) { f.alert = true; f.alarmed = true; }
  }
  function dig(g, o) {
    o.live = false; g.st.persist[o.key] = 'dug'; ev(g, 'dig', { x: o.x, y: o.y });
    const gv = o.d.give;
    if (gv.startsWith('coins:')) { const n = +gv.slice(6); dropCoins(g, o.x, o.y, n); }
    else if (gv.startsWith('read:')) { openRead(g, gv.slice(5), D.reads[gv.slice(5)]); }
    else give(g, gv);
  }
  function startSwing(g) {
    const p = g.p, A = weaponOf(g);
    let best = null, bd = A.assist;
    for (const f of g.foes) {
      if (!f.alive || (f.disguised && !seesTrue(g)) || (f.ai === 'relay' && !f.armed)) continue;
      const d = Math.hypot(f.x - p.x, f.y - p.y) - f.r; if (d > bd) continue;
      if (Math.abs(angDiff(p.face, Math.atan2(f.y - p.y, f.x - p.x))) > A.assistArc) continue;
      best = f; bd = d;
    }
    if (best) faceAngle(p, Math.atan2(best.y - p.y, best.x - p.x));
    p.combo = (p.comboT > 0 && p.combo < 3) ? p.combo + 1 : 1; p.comboT = 0; p.finisher = p.combo === 3;   // keep swinging in rhythm: the third swing is a finisher
    p.swingT = A.time; p.swingA = p.face; p.hit = new Set(); p.charging = true; p.chargeT = 0;
    ev(g, 'swing', { x: p.x, y: p.y, a: p.face, combo: p.combo });
  }
  function startSpin(g) { const p = g.p; p.spinT = P.spin.time; p.hit = new Set(); ev(g, 'spin', { x: p.x, y: p.y }); }
  function inArc(p, x, y, a, reach, arc, r) {
    const d = Math.hypot(x - p.x, y - p.y) - (r || 0);
    if (d > reach) return false;
    return arc >= TAU || d < 3 || Math.abs(angDiff(a, Math.atan2(y - p.y, x - p.x))) <= arc / 2;
  }
  function batHits(g, a, reach, arc, dmg, kb, stun, W) {
    const p = g.p, hs = p.hit;
    for (const f of g.foes) {
      if (!f.alive || hs.has(f) || !sameLevel(g, f, p)) continue;
      if (!inArc(p, f.x, f.y, a, reach, arc, f.r)) continue;
      const fin = p.finisher && p.swingT > 0 && !f.boss, cr = p.crit > 0;                   // a finisher hits harder (not bosses); a perfect dodge lines up one critical hit
      hs.add(f); g._hitTag = cr ? 'crit' : fin ? 'fin' : null; const hitIt = hurtFoe(g, f, dmg + (fin ? 1 : 0) + (cr ? 1 : 0), p.x, p.y, kb, stun); g._hitTag = null;
      if (cr && hitIt) p.crit = 0;
    }
    for (const o of g.objs) {
      if (!o.live || hs.has(o) || !sameLevel(g, o, p)) continue;
      if (o.k === 'prop' && o.hp > 0) {
        const bx = clamp(p.x, o.x - o.w / 2, o.x + o.w / 2), by = clamp(p.y, o.y - o.h / 2, o.y + o.h / 2);
        if (!inArc(p, bx, by, a, reach, arc, 0)) continue;
        hs.add(o); o.hp--; ev(g, 'chip', { x: o.x, y: o.y, kind: o.kind });
        if (o.hp <= 0) breakProp(g, o);
      } else if (o.k === 'dig' && W && W.dig) {
        if (!inArc(p, o.x, o.y, a, reach + 2, arc, 0)) continue;
        hs.add(o); dig(g, o);
      } else if (o.k === 'crack' && g.st.obs >= O.mid) {
        if (!inArc(p, o.x, o.y, a, reach + 3, arc, 0)) continue;
        hs.add(o); o.hp--; ev(g, 'chip', { x: o.x, y: o.y, kind: 'crack' });
        if (o.hp <= 0) { o.live = false; g.grid[o.ty * g.w + o.tx] = o.d.floor || 'n'; g.st.persist[o.key] = 'broken'; rebuildBlock(g); ev(g, 'secret', { x: o.x, y: o.y, tx: o.tx, ty: o.ty }); }
      }
    }
    for (const s of g.shots) {
      if (s.dead || !s.deflect || hs.has(s)) continue;
      if (!inArc(p, s.x, s.y, a, reach + 1, arc, s.r)) continue;
      if (W && W.reflect) {                       // tinfoil: shiny side out, it all goes back where it came from
        const sp = Math.hypot(s.vx, s.vy) * 1.3, aa = Math.atan2(s.y - p.y, s.x - p.x);
        s.vx = Math.cos(aa) * sp; s.vy = Math.sin(aa) * sp; s.friendly = true; s.dmg = 2; s.life = 1.2; s.deflect = false; hs.add(s);
        ev(g, 'reflect', { x: s.x, y: s.y });
      } else { s.dead = true; ev(g, 'deflect', { x: s.x, y: s.y }); }
    }
  }
  function breakProp(g, o) {
    o.live = false; o.solid = false; g._dropEl = o.el; ev(g, 'break', { x: o.x, y: o.y, kind: o.kind });
    const E = C.economy;
    if (o.drop === 'can') dropCoins(g, o.x, o.y, ri(g, E.can));
    else if (o.drop === 'crate') dropCoins(g, o.x, o.y, ri(g, E.crate));
    else if (o.drop === 'office') { const r = g.rand(); if (r < 0.06 && g.p.hp < g.st.maxHp) drop(g, o.x, o.y, 'heart', 2); else if (r < 0.26) dropCoins(g, o.x, o.y, 1 + Math.floor(g.rand() * 3)); }
    else if (o.drop === 'vend') dropCoins(g, o.x, o.y, 2 + Math.floor(g.rand() * 5));
    else if (o.drop === 'pot') { if (g.p.hp < g.st.maxHp && g.rand() < 0.6) drop(g, o.x, o.y, 'heart', 2); else dropCoins(g, o.x, o.y, ri(g, E.pot)); }
    else if (o.drop === 'alarm' && o.d.flag && !g.st.flags[o.d.flag]) { setFlag(g, o.d.flag); ev(g, 'alarmoff', { x: o.x, y: o.y, room: o.d.alarm }); }   // the alarm box: the lockdown lifts
    rebuildPBlock(g);
  }
  function drop(g, x, y, kind, n) { const a = g.rand() * TAU; g.pickups.push({ el: g._dropEl != null ? g._dropEl : zPlace(g, x, y), x, y, kind, n, t: 0, vx: Math.cos(a) * 14, vy: Math.sin(a) * 14, z: 0, vz: 30 }); }
  function dropCoins(g, x, y, n) { if (n <= 0) return; let left = n; while (left > 0) { const c = left >= 5 && g.rand() < 0.5 ? 5 : 1; drop(g, x, y, 'coin', c); left -= c; } }

  function flash(g) {
    const p = g.p, CM = P.camera; p.cam--; p.camT = 0;
    ev(g, 'flash', { x: p.x, y: p.y, a: p.face });
    const inCone = (x, y, r) => { const d = Math.hypot(x - p.x, y - p.y) - (r || 0); if (d > CM.range) return false; if (d > 4 && Math.abs(angDiff(p.face, Math.atan2(y - p.y, x - p.x))) > CM.half) return false; return los(g, p.x, p.y, x, y); };
    for (const f of g.foes) {
      if (!f.alive || !inCone(f.x, f.y, f.r)) continue;
      const F = f.F;
      if (f.ai === 'relay') { if (f.armed) { f.hp -= 2; ev(g, 'hit', { x: f.x, y: f.y, id: f.id, dmg: 2, kind: 'relay' }); if (f.hp <= 0) killFoe(g, f); } else ev(g, 'clank', { x: f.x, y: f.y }); }
      else if (f.ai === 'phantom') killFoe(g, f);
      else if (f.ai === 'dale') { if (g.t < (f.shadesT || 0)) { ev(g, 'clank', { x: f.x, y: f.y }); ev(g, 'say', { id: f.id, x: f.x, y: f.y, text: 'NICE TRY. SHADES.' }); } else { f.st = 'dazed'; f.t = F.flashStun; f.poise = 0; f.mvx = f.mvy = 0; f.shadesT = g.t + F.shades; ev(g, 'stunned', { id: f.id, x: f.x, y: f.y }); } }
      else if (f.ai === 'rex') { if (!f.inv) { f.stun = F.flashStun; ev(g, 'stunned', { id: f.id, x: f.x, y: f.y }); } else ev(g, 'clank', { x: f.x, y: f.y }); }
      else { if (f.disguised) reveal(g, f, false); if (f.masked) unmask(g, f, p.x, p.y); f.stun = Math.max(f.stun, CM.stun); if (f.st !== 'idle') f.st = 'move'; ev(g, 'stunned', { id: f.id, x: f.x, y: f.y }); }
    }
    for (const o of g.objs) if ((o.k === 'prop' || o.k === 'npc') && o.d.cam && o.live && inCone(o.x, o.y, 2)) { o.blindT = g.t + (o.k === 'npc' ? 4 : 8); o.seenT = 0; ev(g, 'stunned', { id: o.id, x: o.x, y: o.y }); }   // a camera hates a flash (so does a night watchman)
    // a sensor right beside you trips whichever way you face (players stood next to the ON AIR one, facing away, and it never opened)
    for (const o of g.objs) if (o.k === 'sensor' && ((Math.hypot(o.x - p.x, o.y - p.y) < 24 && los(g, p.x, p.y, o.x, o.y)) || inCone(o.x, o.y, 1.5))) { if (o.lit < 1e8) { o.lit = (C.sensors[o.group] || C.sensors.film).hold; ev(g, 'sensor', { x: o.x, y: o.y, group: o.group }); } }
  }
  // the ground under you: the HUM, dark rooms, walk-in exits, zones
  function terrain(g) {
    const p = g.p, s = g.st, ch = charAt(g, p.x, p.y), t = tileOf(g, p.x, p.y);
    if (ch === 'G' && !s.items.gasmask) {                 // the Cloud Station's green gas
      p.x = p.safeX; p.y = p.safeY; p.kvx = p.kvy = 0;
      if (p.msgT <= 0) { p.msgT = 1.6; ev(g, 'msg', { text: 'You hold your breath and back out. That gas burns. You need a mask.' }); }
      return;
    }
    if (ch === '%' && !s.items.hat) {
      p.x = p.safeX; p.y = p.safeY; p.kvx = p.kvy = 0;
      if (p.msgT <= 0) { p.msgT = C.hum.msgEvery; addObs(g, O.hum); ev(g, 'hum', { x: p.x, y: p.y }); ev(g, 'msg', { text: D.text.hum }); }
      return;
    }
    const r = roomAtTile(g, Math.floor(p.x / T), Math.floor(p.y / T));
    if (r && r.needLight && !s.items.flashlight) { p.x = p.safeX; p.y = p.safeY; if (p.msgT <= 0) { p.msgT = 1.6; ev(g, 'msg', { text: D.text.dark }); } return; }
    let areaZ = null;
    for (const o of g.objs) {
      if (o.k === 'exit' && o.live && o.d.walk && o.tiles.includes(t) && sameLevel(g, o, p)) {
        if (!o.d.needs || cond(g, o.d.needs)) { enter(g, o.d.to, o.d.at); return; }
        p.x = p.safeX; p.y = p.safeY; p.kvx = p.kvy = 0;
        if (p.msgT <= 0) { p.msgT = 1.6; runScript(g, o.d.deny, o); }
        return;
      }
      if (o.k === 'zone' && p.x >= o.x0 && p.x < o.x1 && p.y >= o.y0 && p.y < o.y1 && (o.d.zmin == null || (p.el || 0) >= o.d.zmin) && (o.d.zmax == null || (p.el || 0) <= o.d.zmax)) {
        if (o.d.set && !s.flags[o.d.set]) setFlag(g, o.d.set);
        if (o.d.area) { const a = (o.x1 - o.x0) * (o.y1 - o.y0); if (!areaZ || a < areaZ.a) areaZ = { a, name: o.d.area }; }
      }
    }
    if (areaZ && g.area !== areaZ.name) { g.area = areaZ.name; ev(g, 'area', { name: areaZ.name }); }
    p.safeX = p.x; p.safeY = p.y;
    trackRoom(g);
  }

  // ------------------------------------------------------------------ talking, opening, reading
  function actable(g, o) {
    if (!o.live) return false;
    if (o.k === 'npc') return true;
    if (o.k === 'prop') return !!o.d.act || !!o.d.hack || !!readOf(g, o);
    if (o.k === 'weak') return true;
    if (o.k === 'dig') return true;
    if (o.k === 'chest') return !o.open && cond(g, o.d.appear);
    if (o.k === 'door') return !o.open && (o.kind === 'lock' || o.kind === 'biglock');
    if (o.k === 'exit') return !o.d.walk;
    if (o.k === 'push') return !!o.d.puzzle && !o.mv && (o.tx !== o.d.x || o.ty !== o.d.y) && !g.objs.some(q => q.k === 'plate' && q.on && q.tx === o.tx && q.ty === o.ty);
    if (o.k === 'trap') return o.d.kind === 'tripwire' && !o.cut && !(o.rearm > 0);
    return false;
  }
  function target(g) {
    const p = g.p; let best = null, bs = 1e9;
    for (const o of objsIn(g, p.x - P.actR - 16, p.y - P.actR - 16, p.x + P.actR + 16, p.y + P.actR + 16)) {
      if (!actable(g, o) || !sameLevel(g, o, p)) continue;
      const bx = clamp(p.x, o.x - o.w / 2, o.x + o.w / 2), by = clamp(p.y, o.y - o.h / 2, o.y + o.h / 2), d = Math.hypot(bx - p.x, by - p.y);
      if (d > P.actR) continue;
      const ad = Math.abs(angDiff(p.face, Math.atan2(o.y - p.y, o.x - p.x)));
      if (ad > P.actArc && d > 3) continue;
      const sc = d + ad * 4; if (sc < bs) { bs = sc; best = o; }
    }
    return best;
  }
  const READ_STYLES = { sign: 1, book: 1, paper: 1, letter: 1, plaque: 1, poster: 1, screen: 1, graffiti: 1, notice: 1 };
  function label(o, g) {
    if (!o) return null;
    if (o.d && o.d.label) return o.d.label;
    if (o.k === 'weak') return g && g.st.items.crowbar ? 'PRY' : 'CHECK';
    if (o.k === 'push') return 'PUT BACK';
    if (o.k === 'trap') return 'CUT';
    if (o.k === 'dig') return g && g.st.items.trowel ? 'DIG' : 'LOOK';
    if (o.k === 'prop' && !o.d.act && g) { const r = readOf(g, o); if (r) return READ_STYLES[r.R.style] ? 'READ' : 'LOOK'; }
    return o.k === 'npc' ? 'TALK' : o.k === 'chest' ? (o.d.card ? 'TAKE' : 'OPEN') : o.k === 'door' ? 'UNLOCK' : o.k === 'exit' ? 'CLIMB' : 'CHECK';
  }
  function interact(g, o) {
    const p = g.p, s = g.st;
    ev(g, 'act', { id: o.id, k: o.k });
    faceAngle(p, Math.atan2(o.y - p.y, o.x - p.x));
    switch (o.k) {
      case 'npc': o.face = Math.atan2(p.y - o.y, p.x - o.x); runScript(g, o.d.dlg, o); break;
      case 'prop': if (o.d.hack) hack(g, o); else if (o.d.act) runScript(g, o.d.act, o); else { const r = readOf(g, o); if (r) openRead(g, r.key, r.R); } break;
      case 'dig':
        if (!s.items.trowel) { runScript(g, 'digspot', o); break; }
        dig(g, o); break;
      case 'weak':
        if (!s.items.crowbar) { runScript(g, 'weak_' + o.kind, o); break; }
        o.live = false; s.persist[o.key] = 'open'; for (const i of o.tiles) g.grid[i] = o.d.floor;
        if (o.d.set) setFlag(g, o.d.set);
        rebuildBlock(g); for (const x of g.shows) x.live = cond(g, x.d.show);
        ev(g, 'pry', { x: o.x, y: o.y, kind: o.kind }); ev(g, 'secret', { x: o.x, y: o.y });
        break;
      case 'chest': {
        o.open = true; s.persist[o.key] = 'open'; ev(g, 'chest', { x: o.x, y: o.y, big: o.big });
        const gv = o.d.give;
        if (gv.startsWith('coins:')) { const n = +gv.slice(6); s.coins += n; ev(g, 'coins', { n }); g.ui.push({ type: 'talk', lines: [{ who: null, text: `$${n}! Somebody's lunch money.` }] }); }
        else give(g, gv);
        break;
      }
      case 'door': {
        // (keys are one count for the whole game: spend this floor's key on a door somewhere else and this door would never open.
        //  So once every key on this floor has been picked up, its own locked doors let you through anyway)
        const spare = !g.objs.some(c => c.k === 'chest' && !c.open && c.d && c.d.give === 'key');
        const big = o.kind === 'biglock', ok = big ? s.items.masterkey : (s.keys > 0 || spare);
        if (!ok) { const why = !big && root.Game.whyLocked && root.Game.whyLocked(o);   // (the screen can say where this door's key is)
          g.ui.push({ type: 'talk', lines: [{ who: null, text: why || (big ? D.text.bigLocked : D.text.locked) }] }); ev(g, 'nope'); break; }
        if (!big && s.keys > 0) s.keys--;
        s.persist[o.key] = 'open'; ev(g, 'unlock', { x: o.x, y: o.y, big });
        break;
      }
      case 'exit':
        if (!o.d.needs || cond(g, o.d.needs)) { if (o.d.set) setFlag(g, o.d.set); enter(g, o.d.to, o.d.at); }
        else runScript(g, o.d.deny, o);
        break;
      case 'trap':                                       // a tripwire: snip it, carefully, and it is done with
        o.cut = true; s.persist[o.key] = 'cut'; ev(g, 'clank', { x: o.x, y: o.y }); ev(g, 'say', { id: o.id, x: o.x, y: o.y, text: 'SNIP.' });
        break;
      case 'push':                                       // a puzzle block, stuck somewhere: drag it back to where it began
        o.tx = o.d.x; o.ty = o.d.y; o.x = (o.tx + 0.5) * T; o.y = (o.ty + 0.5) * T; o.mv = null; s.persist[o.key] = [o.tx, o.ty]; rebuildPBlock(g);
        ev(g, 'push', { x: o.x, y: o.y, kind: o.kind }); g.ui.push({ type: 'talk', lines: [{ who: null, text: 'You drag it back to where it started. Try again.' }] });
        break;
    }
  }
  // UI answers
  function keypad(g, node, code) {
    if (String(code) === String(node.code || '0333')) { apply(g, node.ok || { set: 'service_open' }); ev(g, 'unlock', { x: g.p.x, y: g.p.y }); return true; }
    ev(g, 'buzz'); return false;
  }
  function picked(g, node) { if (!node || !node.pick) return; const pk = node.pick; if (pk.say) g.ui.push({ type: 'talk', lines: lines(null, pk.say) }); apply(g, pk.do); ev(g, 'unlock', { x: g.p.x, y: g.p.y }); }

  // ------------------------------------------------------------------ the board and the Burrow
  function connect(g, a, b) {
    const s = g.st;
    if (!s.clues[a] || !s.clues[b] || a === b) return { ok: false };
    for (const id in D.hyps) {
      const H = D.hyps[id];
      if (!((H.a === a && H.b === b) || (H.a === b && H.b === a))) continue;
      if (s.hyps[id]) return { ok: true, id, already: true };
      if (H.false && s.obs < O.high) break;                         // a calm mind doesn't buy it
      s.hyps[id] = { t: Math.round(s.time), false: !!H.false };
      if (H.false) addObs(g, O.falseLink);
      apply(g, H.do);
      if (H.debunk) s.hoax[H.a] = true;
      ev(g, 'hyp', { id, false: !!H.false });
      return { ok: true, id, false: !!H.false };
    }
    addObs(g, O.wrong); s.wrongs++; ev(g, 'wrong');
    return { ok: false, msg: pick(g, D.text.noWrong) };
  }
  const threads = g => D.forum.threads.filter(t => !t.req || cond(g, t.req));
  const posts = (g, t) => t.posts.filter(p => !p.req || cond(g, p.req));
  function readThread(g, id) {
    const t = D.forum.threads.find(x => x.id === id); if (!t || (t.req && !cond(g, t.req))) return null;
    if (!g.st.read[id]) { g.st.read[id] = true; if (!t.calm) addObs(g, O.read); apply(g, t.onRead); ev(g, 'read', { id }); }   // (calm: a help thread, it doesn't feed the obsession)
    return t;
  }
  function takeClue(g, threadId, clue) {
    const t = D.forum.threads.find(x => x.id === threadId); if (!t || !g.st.read[threadId]) return false;
    const ok = (t.op.clue === clue) || posts(g, t).some(p => p.clue === clue);
    return ok && addClue(g, clue);
  }
  // ---- online: the news feed, and posting a theory you have connected on /you/ (each post earns (You)s; enough and people send things)
  const feed = g => (D.feed || []).filter(p => !p.req || cond(g, p.req));
  const strHash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  function postTheory(g, id) {
    const s = g.st, H = D.hyps[id]; s.posted = s.posted || {};
    if (!H || !s.hyps[id] || s.posted[id]) return 0;
    const n = s.hyps[id].false ? 1 : 2 + strHash(id) % 6 + (H.rival ? 3 : 0), before = s.yous || 0;
    s.posted[id] = Object.keys(s.posted).length + 1; s.yous = before + n;
    ev(g, 'posted', { id, n });
    for (const tier of D.youTiers || []) if (before < tier.at && s.yous >= tier.at) { apply(g, tier.do); ev(g, 'msg', { text: tier.msg, big: true }); }
    return n;
  }
  // the hole has no bottom: every answer raises questions. Some close when a later theory is connected; some never do.
  function questions(g) {
    const out = [], s = g.st;
    for (const a of D.asks || []) { if (a.when && !cond(g, a.when)) continue; out.push({ q: a.q, open: !(a.ans && cond(g, a.ans)), never: !a.ans }); }
    const seen = {};
    for (const id in s.hyps) { const H = D.hyps[id], r = H && H.rival; if (!r || !s.hyps[r] || seen[r]) continue; seen[id] = 1; out.push({ q: 'Both fit the evidence and they cannot both be true: "' + H.title + '" and "' + D.hyps[r].title + '".', open: true, never: true, rival: true }); }
    return out;
  }
  // a long step can carry `hints: [[cond, text], ...]`: the first whose cond holds (or has none) is shown, so the tip
  // follows you through the step instead of repeating its opening line
  function stepHint(g, s) { if (s.hints) for (const [c, t] of s.hints) if (!c || cond(g, c)) return t; return s.hint; }
  function journal(g) {
    const out = [];
    for (const q of D.quests) {
      if (q.req && !cond(g, q.req)) continue;
      const steps = []; let cur = -1;
      // a step that only asks you to carry something stays done once a later step is: handing it over is how you finish
      // (Margo's logbook, Gordo's beans, the five tags... used to send the quest back to "find it" forever)
      const carry = d => !!d && Object.keys(d).every(k => k === 'item' || k === 'has');
      q.steps.forEach((s, i) => { const done = cond(g, s.done) || (carry(s.done) && q.steps.slice(i + 1).some(t => cond(g, t.done))); if (!done && cur < 0) cur = i; let text = s.text; if (s.done && s.done.has) { const k = Object.keys(s.done.has)[0]; text += ' (' + (done ? s.done.has[k] : Math.min(s.done.has[k], g.st.items[k] || 0)) + '/' + s.done.has[k] + ')'; } steps.push({ text, done, hint: stepHint(g, s) }); });
      out.push({ id: q.id, title: q.title, side: !!q.side, steps, cur, done: cur < 0 });
    }
    return out;
  }
  // ------------------------------------------------------------------ the guide: where the tracked task wants you to go
  // Every step's target is worked out from the data: the zone or script that sets its flag, the thing that gives its
  // clue or item, the board for a theory (or the clue you're missing first). Across maps it points at the door,
  // ladder or manhole that leads there; a door you can't use yet points at what you're missing (a light, a crowbar).
  let QIX = null;
  function questIndex() {
    if (QIX) return QIX;
    const ix = { flag: {}, clue: {}, item: {} }, add = (k, key, ref) => { (ix[k][key] = ix[k][key] || []).push(ref); };
    const scanDo = (d, ref) => { if (!d) return; if (d.tail && d.tail.do) scanDo(d.tail.do, ref); for (const f of arr(d.set)) add('flag', f, ref); for (const c of arr(d.clue)) add('clue', c, ref); for (const it of arr(d.give).concat(arr(d.buy), arr(d.buy2))) add('item', it, ref); };
    const scanScript = (name, ref0) => { (D.scripts[name] || []).forEach((n, si) => { const ref = Object.assign({}, ref0, { sn: name, si }, n.if ? { need: n.if } : {});   // (a line that only plays once you bring something: the arrow fetches that first)
      if (n.once) add('flag', n.once, ref); scanDo(n.do, ref); if (n.pick) scanDo(n.pick.do, ref); if (n.ui === 'keypad') scanDo(n.ok || { set: 'service_open' }, ref); for (const c of n.choices || []) scanDo(c.do, ref); }); };
    let computer = null, board = null;
    for (const id in D.maps) D.maps[id].objs.forEach(o => {
      const ref = { map: id, o };
      if (id === 'home' && o.id === 'computer') computer = ref;
      if (id === 'home' && o.id === 'board') board = ref;
      if (o.set && typeof o.set === 'string') add('flag', o.set, ref);                 // zones, pressure plates, boarded-up doors
      if (o.k === 'chest' && o.give) { add('item', o.give, ref); if (D.items[o.give]) scanDo(D.items[o.give].onGet, ref); }
      if (o.k === 'foe' && o.dead) add('flag', o.dead, ref);
      if (o.k === 'prop' && o.hackSet) add('flag', o.hackSet, ref);                    // public screens: take them back with the deck
      if (o.k === 'foe' && o.unmaskSet) add('flag', o.unmaskSet, ref);                 // the neighbours: knock the face off                           // bosses: beat them
      if (o.k === 'door' && o.when && o.when.flag) add('flag', o.when.flag, ref);      // a puzzle gate: go to the gate
      if (o.relay) add('flag', o.relay, ref);
      if (o.marks) add('flag', o.marks, ref);                                          // a place where something happens to you (the engine sets the flag)
      if (o.act) scanScript(o.act, ref);
      if (o.k === 'exit' && o.deny) scanScript(o.deny, ref);                           // a door you pick, or talk your way through
      if (o.k === 'npc' && o.dlg) scanScript(o.dlg, ref);
      if (o.read && D.reads[o.read]) scanDo(D.reads[o.read].do, ref);
    });
    for (const L of D.levels || []) if (L.entry) { const o = D.maps[L.entry.map].objs.find(x => x.k === 'exit' && x.id === L.entry.at); if (o) (ix.flag[L.id + '_in'] = ix.flag[L.id + '_in'] || []).unshift({ map: L.entry.map, o }); }
    if (computer && D.forum) for (const t of D.forum.threads) { if (t.op && t.op.clue) add('clue', t.op.clue, computer); if (t.onRead) scanDo(t.onRead, computer); for (const q of t.posts || []) if (q.clue) add('clue', q.clue, computer); }
    ix.board = board; ix.computer = computer; ix.flagHyp = {};
    for (const [id, H] of Object.entries(D.hyps)) if (H.do) for (const f of arr(H.do.set)) ix.flagHyp[f] = id;      // flags you earn by connecting a theory
    return QIX = ix;
  }
  // a script line you can't reach any more: an earlier line always plays instead, and it does nothing (the chalk outline you already took the tag from)
  function deadEnd(g, r) {
    const list = D.scripts[r.sn] || [], me = list[r.si] || {}, mine = arr(me.do && me.do.set).concat(arr(me.once), arr(me.pick && me.pick.do && me.pick.do.set), arr(me.ok && me.ok.set));
    for (let i = 0; i < r.si; i++) {
      const n = list[i]; if (n.once && g.st.flags[n.once]) continue; if (n.if && !cond(g, n.if)) continue;
      const fl = arr(n.if && n.if.flag);   // (the line that plays instead is the "already done" one: it waits on a flag this line sets)
      return !n.do && !n.once && !n.choices && !n.pick && !n.ui && fl.length > 0 && fl.every(f => mine.includes(f));
    }
    return false;
  }
  // the thing to go to for one step: a ref { map, o } (o = the map data object), or null
  function stepRef(g, step, depth, skip) {
    const ix = questIndex(), d = step.done || {}, s = g.st, cands = [];
    const usable = r => { if (!r || !r.o) return false; if (r.sn && deadEnd(g, r)) return false; if (r.o.if && !cond(g, r.o.if)) return false; if (r.o.k === 'chest' && s.persist[r.map + '/' + (r.o.id || '')] === 'open') return false; if (r.o.relay && s.flags[r.o.relay]) return false; return true; };
    for (const h of arr(d.hyp)) if (!s.hyps[h]) { const H = D.hyps[h]; if (!H) { cands.push(ix.board); continue; } if (!s.clues[H.a]) cands.push(...(ix.clue[H.a] || [])); if (!s.clues[H.b]) cands.push(...(ix.clue[H.b] || [])); if (s.clues[H.a] && s.clues[H.b]) cands.push(ix.board); }   // (either piece of evidence will do first: the one you can get now)
    for (const c of arr(d.clue)) if (!s.clues[c]) cands.push(...(ix.clue[c] || []));
    for (const f of arr(d.flag)) if (!s.flags[f]) { cands.push(...(ix.flag[f] || [])); if (!ix.flag[f] && ix.flagHyp[f] && (depth || 0) < 2) { const r = stepRef(g, { done: { hyp: ix.flagHyp[f] } }, (depth || 0) + 1); if (r) cands.push(r); } }
    for (const it of arr(d.item)) if (!s.items[it]) cands.push(...(ix.item[it] || []));
    if (d.has) for (const k in d.has) { if (k === 'node') { for (const id in D.maps) for (const o of D.maps[id].objs) if (o.relay && !s.flags[o.relay]) cands.push({ map: id, o }); } else cands.push(...(ix.item[k] || [])); }
    const met = r => !r.need || cond(g, r.need), ok0 = cands.filter(r => usable(r) && !(skip && skip(r))), ok = ok0.filter(met).concat(ok0.filter(r => !met(r)));
    const here = ok.find(r => r.map === g.mapId); if (here || ok.length < 2) return here || ok[0] || null;
    const open = openMaps(g); let best = null;   // (of many: the nearest you can walk to now beats one behind a door you can't open yet)
    for (const r of ok) if (open.has(r.map) && met(r) && (!best || open.get(r.map) < open.get(best.map))) best = r;
    if (best) return best;
    const any = openMaps(g, true);               // none you can walk to yet: the fewest doors away, locked or not
    for (const r of ok) if (any.has(r.map) && (!best || any.get(r.map) < any.get(best.map))) best = r;
    return best || ok[0];
  }
  // the maps you can walk to from here right now (every door on the way opens for you), each with how many doors away it is
  function openMaps(g, locked) {
    const seen = new Map([[g.mapId, 0]]), q = [g.mapId];
    while (q.length) { const m = q.shift(), n = seen.get(m) + 1; for (const o of D.maps[m].objs) {
      if (o.k !== 'exit' || !D.maps[o.to] || seen.has(o.to) || (o.show && !cond(g, o.show)) || (!locked && o.needs && !cond(g, o.needs))) continue;
      seen.set(o.to, n); q.push(o.to);
    } }
    return seen;
  }
  // which exit of this map leads toward another map (a met door first, then any door)
  // returns the doors along the way, first one (in this map) first
  function routeExit(g, toMap) {
    for (const strict of [true, false]) {
      const via = { [g.mapId]: null }, q = [g.mapId];
      while (q.length) {
        const m = q.shift();
        for (const o of D.maps[m].objs) {
          if (o.k !== 'exit' || !D.maps[o.to] || via[o.to] !== undefined) continue;
          if (o.show && !cond(g, o.show)) continue;
          if (strict && o.needs && !cond(g, o.needs)) continue;
          via[o.to] = { o, from: m };
          if (o.to === toMap) { const path = []; let k = toMap; while (via[k]) { path.unshift(via[k].o); k = via[k].from; } return path; }
          q.push(o.to);
        }
      }
    }
    return null;
  }
  // where to point, in this map: { x, y, el, here } or null
  function objective(g, qid, depth) {
    const Q = D.quests.find(q => q.id === qid); if (!Q) return null;
    const j = journal(g).find(q => q.id === qid); if (!j || j.done) return null;
    const step = Q.steps[j.cur]; if (!step) return null;
    const ref = stepRef(g, step), key = qid + '#' + j.cur, m = g.guideMemo;
    // a detour to another floor (the breakers downstairs) is kept until it is done: down there, the arrow still knows why it came
    if (m && (m.key !== key || cond(g, m.done))) g.guideMemo = null;
    else if (m) { MEMO_KEY = key; MEMO_SET = false; const r2 = stepRef(g, { done: m.done }, 0, m.skipDoors ? x => x.o.k === 'door' : null) || m.ref, o = guideTo(g, r2, 1, m.why.slice()); MEMO_KEY = null; if (o) { o.goal = ref; return o; } }
    MEMO_KEY = key; MEMO_SET = false; const o = guideTo(g, ref, depth || 0); MEMO_KEY = null;
    if (o) o.goal = ref;   // (where the task really is: the phone says so, and why the arrow is somewhere else first)
    return o;
  }
  let MEMO_KEY = null, MEMO_SET = false;
  // follow a detour; the deepest one that goes to another map is remembered (see objective), so the arrow does not flip-flop at the door
  function detour(g, r, done, depth, why) {
    const o = guideTo(g, r, depth, why);
    if (o && done && r.map !== g.mapId && MEMO_KEY && !MEMO_SET) { g.guideMemo = { key: MEMO_KEY, ref: r, done, why, skipDoors: !!done.flag }; MEMO_SET = true; }
    return o;
  }
  // where the arrow goes: { x, y, el } the thing to go to, { wx, wy, wel } the next bend on the walk there (when there is one),
  // here (on this map), why: the detours on the way, in order:
  //   { exitFlag, door } a way out that waits on a task   { exitItem, door } a way out that wants a thing
  //   { who, item } someone who wants to see a thing      { gate, kind } a shut thing on this floor (a door, boards, a block, the HUM, gas, the dark)
  function guideTo(g, ref, depth, why) {
    if (!ref || depth > 6) return null;
    why = why || [];
    const via = (it, w) => { const r = stepRef(g, { done: it }, 0, x => x.o === ref.o || (it.flag && x.o.k === 'door')); return r ? detour(g, r, it, depth + 1, why.concat([w])) : null; };   // (a door never sets the flag it waits for)
    const ap = ref.o && ref.o.k === 'chest' && ref.o.appear;
    if (ap && !cond(g, ap)) {   // a chest that is not there yet (the prize turns up when the boss goes down; a keycard when its guard does)
      const live = ref.map === g.mapId && g.foes.find(x => x.alive && x.d && x.d.carry === ref.o.id); if (live) return pointAt(g, live, true, why.concat([{ carrier: true }]), depth + 1);
      for (const f of arr(ap.flag)) if (!g.st.flags[f]) { const b = ref.map === g.mapId && bossFor(g, f); if (b) return pointAt(g, b, true, why.concat([{ fight: true }]), depth + 1); const o = via({ flag: f }, { appear: f }); if (o) return o; }
    }
    if (ref.need && !cond(g, ref.need)) {   // he only lets you in once you show him the trowel: go and get the trowel (or the theory, the note, the five toe tags...)
      const wants = c => {
        if (!c || cond(g, c)) return null;
        for (const it of arr(c.item)) if (!g.st.items[it]) { const o = via({ item: it }, { who: ref, item: it }); if (o) return o; }
        if (c.has) for (const k in c.has) if (k !== 'node' && (+g.st.items[k] || 0) < c.has[k]) { const o = via({ has: { [k]: c.has[k] } }, { who: ref, item: k, n: c.has[k] }); if (o) return o; }
        for (const h of arr(c.hyp)) if (!g.st.hyps[h]) { const o = via({ hyp: h }, { who: ref, hyp: h }); if (o) return o; }
        for (const k of arr(c.clue)) if (!g.st.clues[k]) { const o = via({ clue: k }, { who: ref, clue: k }); if (o) return o; }
        for (const f of arr(c.flag)) if (!g.st.flags[f] && f !== 'day') { const o = via({ flag: f }, { who: ref, flag: f }); if (o) return o; }
        for (const a of arr(c.any)) { const o = wants(a); if (o) return o; }   // (any one of them will do: the first that leads somewhere)
        return null;
      };
      const o = wants(ref.need); if (o) return o;
    }
    if (ref.map === g.mapId) {
      const o = g.objs.find(x => x.d === ref.o) || g.foes.find(x => x.d === ref.o && x.alive); if (!o) return null;
      return pointAt(g, o, true, why, depth);
    }
    const path = routeExit(g, ref.map); if (!path || !path.length) return null;
    for (const ex of path) if (ex.needs && !cond(g, ex.needs)) {   // a door on the way you can't use yet: go and get what it needs first
      for (const it of arr(ex.needs.item)) if (!g.st.items[it]) { const o = via({ item: it }, { door: ex, exitItem: it, item: it }); if (o) return o; }
      for (const f of arr(ex.needs.flag)) if (!g.st.flags[f]) { const o = via({ flag: f }, { door: ex, exitFlag: f }); if (o) return o; }
      if (ex.needs.has) for (const k in ex.needs.has) if ((k === 'node' ? +g.st.items.node || 0 : +g.st.items[k] || 0) < ex.needs.has[k]) { const o = via({ has: { [k]: ex.needs.has[k] } }, { door: ex, exitItem: k, n: ex.needs.has[k] }); if (o) return o; }
      break;
    }
    // of the ways out toward there (the ladder by you, or the front door three rooms back), the one you can walk to soonest
    let best = null, bs = 1e9;
    for (const o of g.objs) {
      if (o.k !== 'exit' || !o.live || (o.d !== path[0] && o.d.to !== path[0].to && o.d.to !== ref.map)) continue;
      if ((o.d.show && !cond(g, o.d.show)) || (o.d.needs && !cond(g, o.d.needs) && o.d !== path[0])) continue;
      const wl = walkLeg(g, o), sc = (!wl ? 1e6 : wl.block ? 1e5 + (wl.steps || 0) : (wl.steps || 0)) + (o.d !== path[0] && roofLanding(o.d) ? 1e4 : 0);   // (the hatch onto the roof is not the way to the street)
      if (sc < bs || (sc === bs && o.d === path[0])) { bs = sc; best = o; }
    }
    if (!best) best = g.objs.find(x => x.d === path[0]); if (!best) return null;
    return pointAt(g, best, false, why, depth);
  }
  // point at a thing on this floor: walk the field to it, and if something shut is in the way, go and open that first
  function pointAt(g, o, here, why, depth) {
    const out = o.k === 'zone' ? { x: (o.x0 + o.x1) / 2, y: (o.y0 + o.y1) / 2, el: 0, here, why, obj: o } : { x: o.x, y: o.y, el: o.el || 0, here, why, obj: o };
    const leg = walkLeg(g, o);
    if (!leg) { const ex = depth < 6 && wayRound(g, o); return ex ? pointAt(g, ex, here, why.concat([{ round: true }]), depth + 1) : out; }   // (up on a roof, and it is down in the street: back the way you came)
    if (leg.block && leg.block.o !== o) {
      const op = opener(g, leg.block), w = Object.assign({ gate: leg.block.o ? leg.block.o.d : null, kind: leg.block.kind }, leg.block.item ? { item: leg.block.item } : {}, op ? op.why : {});
      if (op && op.ref && op.ref.o !== o.d && depth < 6) { const r = detour(g, op.ref, op.done, depth + 1, why.concat([w])); if (r) return r; }
      if (leg.block.o && depth < 6) return pointAt(g, leg.block.o, true, why.concat([w]), depth + 1);   // (nothing known opens it: walk up to it, it says what it wants)
      return Object.assign(out, { why: why.concat([w]) });
    }
    if (leg.wx != null) Object.assign(out, { wx: leg.wx, wy: leg.wy, wel: leg.wel });
    return out;
  }

  // ------------------------------------------------------------------ the arrow's legs: the walk to a thing on this floor
  // A field of walking distance out from the thing (stairs, roofs and decks count, the way feet do; walls don't). Shut
  // doors, boards, pushable blocks, the HUM, gas and dark rooms can be crossed, but each costs a round: the field goes
  // through as few of them as it can and remembers the last one crossed on the way out, which is the one nearest you.
  const LEGS = [], DX4 = [1, -1, 0, 0], DY4 = [0, 0, 1, -1];
  const shortcut = o => arr(o.d && o.d.when && o.d.when.flag).some(f => /_cut\d+$/.test(f));   // (locked from this side: the long way round always exists)
  function legBlocks(g) {
    const N = g.w * g.h, tk = new Int16Array(N), list = [], s = g.st, add = (o, kind, item) => list.push({ o, kind, item }) - 1, haz = {};
    for (let i = 0; i < N; i++) tk[i] = (g.block[i] || g.pblock[i]) ? -3 : -1;
    for (const o of g.objs) if (o.k === 'exit' && o.d.walk && o.tiles) for (const i of o.tiles) tk[i] = -3;   // (no walking off the map by the way)
    for (const o of g.objs) {
      if (o.k === 'door' && !o.open && !shortcut(o)) { const k = add(o, 'door'); for (const i of o.tiles) tk[i] = k; }
      else if (o.k === 'weak' && o.live) { const k = add(o, 'weak'); for (const i of o.tiles) tk[i] = k; }
      else if (o.k === 'push' && o.live !== false) {
        const k = add(o, 'push'), x0 = Math.floor((o.x - o.w / 2) / T), x1 = Math.floor((o.x + o.w / 2) / T), y0 = Math.floor((o.y - o.h / 2) / T), y1 = Math.floor((o.y + o.h / 2) / T);
        for (let y = Math.max(0, y0); y <= Math.min(g.h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(g.w - 1, x1); x++) { const i = y * g.w + x; if (tk[i] === -3 && !g.block[i]) tk[i] = k; }
      }
    }
    const hz = it => haz[it] != null ? haz[it] : (haz[it] = add(null, 'item', it));
    if (!s.items.hat || !s.items.gasmask) for (let i = 0; i < N; i++) if (tk[i] === -1) { const c = g.grid[i]; if (c === '%' && !s.items.hat) tk[i] = hz('hat'); else if (c === 'G' && !s.items.gasmask) tk[i] = hz('gasmask'); }
    if (!s.items.flashlight) for (const r of g.mc.rooms) if (r.needLight) for (let y = Math.max(0, r.y0); y <= Math.min(g.h - 1, r.y1); y++) for (let x = Math.max(0, r.x0); x <= Math.min(g.w - 1, r.x1); x++) if (tk[y * g.w + x] === -1) tk[y * g.w + x] = hz('flashlight');
    for (const b of list) { const op = opener(g, b); b.hard = !op || !op.ref || (b.o && op.ref.o === b.o.d); }   // (nothing known opens it: the field goes round it if it can)   // (nothing known opens it: the field goes round it if it can)
    return { tk, list };
  }
  function legZ(g, tk, i, L, dx, dy) {   // the height you stand at on tile i (layer L: 0 ground or stairs, 1 a roof or deck), at its edge toward (dx,dy)
    const E = g.mc.elev;
    if (L) { const zh = E.zhi[i]; return zh === zh ? zh : null; }
    if (E.ramp[i] >= 0 && !g.pblock[i]) { const x = i % g.w, y = (i - x) / g.w; return rampZ(E.ramps[E.ramp[i]], (x + 0.5 + dx * 0.5) * T, (y + 0.5 + dy * 0.5) * T); }   // (stairs and ladders, even where they run up a wall)
    if (tk[i] === -3) return null;
    return E.zb[i];
  }
  function legEdges(g, F, n, fn) {
    const N = F.N, w = g.w, L = n >= N ? 1 : 0, i = n - L * N, x = i % w, y = (i - x) / w, tk = F.tk;
    for (let k = 0; k < 4; k++) {
      const dx = DX4[k], dy = DY4[k], xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= g.h) continue;
      const za = legZ(g, tk, i, L, dx, dy); if (za === null) continue;
      const j = yy * w + xx;
      for (let L2 = 0; L2 < (F.Z ? 2 : 1); L2++) { const zb = legZ(g, tk, j, L2, -dx, -dy); if (zb !== null && Math.abs(zb - za) <= STEP) fn(j + L2 * N); }
    }
  }
  // the tiles (and layers) you can USE a thing from
  function legSeeds(g, o, tk) {
    const N = g.w * g.h, E = g.mc.elev, Z = E.any, out = [];
    if (o.k === 'exit' && o.d.walk && o.tiles) { for (const i of o.tiles) { tk[i] = -1; out.push(i); } return out; }
    if (o.k === 'zone') {
      const x0 = Math.max(0, Math.floor(o.x0 / T)), x1 = Math.min(g.w - 1, Math.ceil(o.x1 / T) - 1), y0 = Math.max(0, Math.floor(o.y0 / T)), y1 = Math.min(g.h - 1, Math.ceil(o.y1 / T) - 1);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * g.w + x; if (tk[i] !== -3) out.push(i); }
      return out;
    }
    const hw = (o.w || (o.r || 3) * 2) / 2, hh = (o.h || (o.r || 3) * 2) / 2, R = P.actR - 2, el = o.el || 0;
    const x0 = Math.floor((o.x - hw - R) / T), x1 = Math.floor((o.x + hw + R) / T), y0 = Math.floor((o.y - hh - R) / T), y1 = Math.floor((o.y + hh + R) / T);
    for (let ty = Math.max(0, y0); ty <= Math.min(g.h - 1, y1); ty++) for (let tx = Math.max(0, x0); tx <= Math.min(g.w - 1, x1); tx++) {
      const i = ty * g.w + tx, cx = (tx + 0.5) * T, cy = (ty + 0.5) * T, bx = clamp(cx, o.x - hw, o.x + hw), by = clamp(cy, o.y - hh, o.y + hh);
      if (Math.hypot(bx - cx, by - cy) > R) continue;
      if (tk[i] !== -3) { const z = E.ramp[i] >= 0 ? rampZ(E.ramps[E.ramp[i]], cx, cy) : E.zb[i]; if (!Z || Math.abs(z - el) < 10) out.push(i); }
      if (Z && E.zhi[i] === E.zhi[i] && Math.abs(E.zhi[i] - el) < 10) out.push(i + N);
    }
    return out;
  }
  function legField(g, o, key) {
    const I = g.st.items, ver = (g.blockV || 0) + ':' + (g.st.keys || 0) + ':' + ['hat', 'gasmask', 'flashlight', 'crowbar', 'camera', 'masterkey'].map(k => I[k] ? 1 : 0).join('') + ':' + Object.keys(g.locked || {}).length;
    for (const F of LEGS) if (F.key === key && F.g === g && F.mapId === g.mapId && F.ver === ver && g.t - F.t < 30 && g.t >= F.t) return F;   // (until a door opens, a block moves or you pick something up)
    const N = g.w * g.h, B = legBlocks(g), tk = B.tk, seeds = legSeeds(g, o, tk); if (!seeds.length) return null;
    const F = { key, ver, g, mapId: g.mapId, t: g.t, N, Z: !!g.mc.elev.any, tk, list: B.list, d: new Int32Array(2 * N).fill(-1), via: new Int16Array(2 * N).fill(-1) };
    const d = F.d, via = F.via, q = new Int32Array(2 * N), rounds = []; let qh = 0, qt = 0, n = 0, R = 0;
    for (const s of seeds) if (d[s] < 0) { d[s] = 0; q[qt++] = s; }
    const visit = m => {
      if (d[m] >= 0) return;
      const k = m < N ? tk[m] : -1;
      d[m] = d[n] + 1;
      if (k >= 0 && k !== via[n]) { via[m] = k; const r = R + (F.list[k].hard ? 3 : 1); (rounds[r] = rounds[r] || []).push(m); }   // (into a shut thing: that waits for a later round)
      else { via[m] = via[n]; q[qt++] = m; }
    };
    for (;;) {
      while (qh < qt) { n = q[qh++]; legEdges(g, F, n, visit); }
      do R++; while (R < rounds.length && !rounds[R]);
      if (R >= rounds.length) break;
      for (const m of rounds[R]) q[qt++] = m;
    }
    LEGS.unshift(F); if (LEGS.length > 24) LEGS.length = 24;   // (a way round can ask about every door on the map: keep enough of them that it asks once)
    return F;
  }
  // no walk from here to a thing on this map (you came up through a hatch): a way out you can walk to that brings you back
  // somewhere you can walk to it from (into the flat through the hatch, out of its front door)
  function wayRound(g, o) {
    const F = legField(g, o, legKey(o)); if (!F) return null;
    const N = F.N, sp = compiled(g.mapId).spawns; let best = null, bs = 1e9;
    for (const ex of g.objs) {
      if (ex.k !== 'exit' || !ex.live || !D.maps[ex.d.to] || ex.d.to === g.mapId || (ex.d.show && !cond(g, ex.d.show)) || (ex.d.needs && !cond(g, ex.d.needs))) continue;
      const back = D.maps[ex.d.to].objs.some(b => { if (b.k !== 'exit' || b.to !== g.mapId || (b.needs && !cond(g, b.needs)) || (b.show && !cond(g, b.show))) return false; const s = sp[b.at]; if (!s) return false; const i = Math.floor(s.y) * g.w + Math.floor(s.x); return i >= 0 && i < N && (F.d[i] >= 0 || F.d[i + N] >= 0); });
      if (!back) continue;
      const wl = walkLeg(g, ex); if (!wl || wl.block) continue;
      if ((wl.steps || 0) < bs) { bs = wl.steps || 0; best = ex; }
    }
    return best;
  }
  // does a way out put you on top of a building at the other end (a roof hatch, a fire escape)?
  function roofLanding(ex) {
    const M = D.maps[ex.to]; if (!M) return false; const mc = compiled(ex.to), s = mc.spawns[ex.at]; if (!s) return false;
    const i = Math.floor(s.y) * mc.w + Math.floor(s.x); return !!SOLID[mc.grid[i]];
  }
  const legKey = o => (o.id || o.key || o.k) + '@' + Math.round((o.x != null ? o.x : o.x0) / T) + ',' + Math.round((o.y != null ? o.y : o.y0) / T);
  // the walk from you to a thing: { wx, wy, wel } the next bend, {} straight there, { block } a shut thing in the way, or null (no way known: a ladder, a lift)
  function walkLeg(g, o) {
    const p = g.p, pi = tileOf(g, p.x, p.y); if (pi < 0) return null;
    const F = legField(g, o, legKey(o)); if (!F) return null;
    const N = F.N, pL = F.Z ? layerOf(g, pi, p.el || 0) : 0; let pn = pi + pL * N;
    if (F.d[pn] < 0 && F.Z) pn = pi + (1 - pL) * N;
    if (F.d[pn] < 0) {   // standing on a tile that a parked car, a lamp or a person has a corner of: start from the open tile beside you
      // (without this the arrow gave up here and tried a way round through every door on the map: dozens of floods, every quarter second)
      const px = pi % g.w, py = (pi - px) / g.w; let bn = -1, bd = 1e9;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const x = px + dx, y = py + dy; if ((!dx && !dy) || x < 0 || y < 0 || x >= g.w || y >= g.h) continue;
        const m = y * g.w + x + pL * N; if (F.d[m] < 0) continue;
        const dd = Math.hypot((x + 0.5) * T - p.x, (y + 0.5) * T - p.y); if (dd < bd) { bd = dd; bn = m; }
      }
      if (bn >= 0) pn = bn;
    }
    if (F.d[pn] < 0) return null;
    if (F.via[pn] >= 0) return { block: F.list[F.via[pn]], steps: F.d[pn] };
    // down the field from you: the bend is the furthest point along it you can still see from where you stand
    const E = g.mc.elev, cen = m => { const i = m % N, x = i % g.w, y = (i - x) / g.w; return [(x + 0.5) * T, (y + 0.5) * T, m >= N ? E.zhi[i] : (E.ramp[i] >= 0 ? rampZ(E.ramps[E.ramp[i]], (x + 0.5) * T, (y + 0.5) * T) : E.zb[i])]; };
    let n = pn, bend = null, lost = 0;
    for (let s = 0; s < 60 && F.d[n] > 0; s++) {
      let nx = -1; legEdges(g, F, n, m => { if (nx < 0 && F.d[m] === F.d[n] - 1 && F.via[m] < 0) nx = m; });
      if (nx < 0) break; n = nx;
      const c = cen(n);
      if ((n >= N) === (pn >= N) && Math.abs(c[2] - (p.el || 0)) <= STEP && los(g, p.x, p.y, c[0], c[1])) { bend = c; lost = 0; }
      else if (++lost > 4 && bend) break;
      else if (!bend && s >= 4) { bend = c; break; }   // (round a corner or up a stair right away: the next few steps)
    }
    const steps = F.d[pn];
    if (F.d[n] === 0 && bend && (n >= N) === (pn >= N) && los(g, p.x, p.y, o.x != null ? o.x : bend[0], o.y != null ? o.y : bend[1])) return { steps };   // (it's in sight along the way: point at it)
    if (!bend) { const c = cen(n); return { wx: c[0], wy: c[1], wel: c[2], steps }; }
    return { wx: bend[0], wy: bend[1], wel: bend[2], steps };
  }
  const bossFor = (g, f) => g.foes.find(x => x.alive && ((x.d && x.d.dead === f) || f === x.type + '_dead'));   // (Big Dale and Rex set dale_dead and rex_dead themselves)
  // what opens a shut thing in the arrow's way: { ref, why } (ref: what to go to next), or null (walk up to it: it says what it wants)
  function opener(g, ob) {
    const s = g.st, o = ob.o, mine = x => ({ map: g.mapId, o: x.d });
    const near = list => { let b = null, bd = 1e9; for (const x of list) { const dd = Math.hypot(x.x - g.p.x, x.y - g.p.y); if (dd < bd) { bd = dd; b = x; } } return b; };
    const item = (it, w) => { const r = stepRef(g, { done: { item: it } }); return r ? { ref: r, why: Object.assign({ item: it }, w), done: { item: it } } : null; };
    const fight = (rid, w) => { const f = near(g.foes.filter(x => x.alive && x.room === rid && x.ai !== 'phantom')); return f ? { ref: mine(f), why: Object.assign({ fight: true }, w) } : null; };
    if (ob.kind === 'item') return item(ob.item, {});
    if (ob.kind === 'push') return { ref: mine(o), why: { push: true } };
    if (ob.kind === 'weak') return s.items.crowbar ? { ref: mine(o), why: { pry: true } } : item('crowbar', {});
    const d = o.d || {}, wf = arr(d.when && d.when.flag), f = wf.find(x => !s.flags[x]) || wf[0], self = { ref: mine(o), why: { use: true } };   // (two plates: the one still up)
    if (o.kind === 'biglock') return s.items.masterkey ? self : item('masterkey', {});
    if (o.kind === 'lock') {
      if (s.keys) return self;
      const card = g.objs.find(c => c.k === 'chest' && !c.open && c.d.give === 'key'); if (!card) return self;   // (every key here is picked up: the door lets you through, see 'door' in use)
      const carrier = g.foes.find(x => x.alive && x.d && x.d.carry === card.id);
      if (carrier) return { ref: mine(carrier), why: { carrier: true } };
      if (card.d.appear && !cond(g, card.d.appear)) { const fl = arr(card.d.appear.flag), R = g.mc.rooms.find(r => fl.includes(r.clear)); return (R && fight(R.id, { clear: R.name })) || null; }
      return { ref: mine(card), why: { key: true } };
    }
    if (d.trap && g.room === d.trap) { const b = g.foes.find(x => x.alive && x.boss && x.room === d.trap); if (b) return { ref: mine(b), why: { fight: true } }; }
    if (d.lock && g.locked && g.locked[d.lock]) return fight(d.lock, { lockdown: true });
    const wi = d.when && arr(d.when.item).find(k => !s.items[k]); if (wi) return item(wi, {});
    if (!f) return null;
    const sens = g.objs.filter(x => x.k === 'sensor' && x.group + '_open' === f);
    if (sens.length) return s.items.camera ? { ref: mine(near(sens.filter(x => !(x.lit > 0))) || sens[0]), why: { sensor: true } } : item('camera', {});
    const R = g.mc.rooms.find(r => r.clear === f); if (R) return fight(R.id, { clear: R.name });
    const pl = g.objs.find(x => x.k === 'plate' && x.d.set === f);
    if (pl) { let b = null, bd = 1e9; for (const x of g.pushes) if (x.live !== false && !g.objs.some(q => q.k === 'plate' && q.on && q.tx === x.tx && q.ty === x.ty)) { const dd = Math.hypot(x.x - pl.x, x.y - pl.y); if (dd < bd) { bd = dd; b = x; } } return { ref: mine(b || pl), why: { plate: true } }; }   // (the block, until it is on the plate)
    const sets = (name, fl) => (D.scripts[name] || []).some(n => arr(n.do && n.do.set).includes(fl));
    const isLever = x => x.d && x.d.act && (x.kind || x.d.kind) === 'lever';
    const LV = g.objs.find(x => isLever(x) && sets(x.d.act, f));
    if (LV) {   // a row of levers: the plaque first if you have not read it, then the next right one
      const rid = roomAt(g, LV.x, LV.y), same = x => rid ? roomAt(g, x.x, x.y) === rid : Math.hypot(x.x - LV.x, x.y - LV.y) < 12 * T, row = g.objs.filter(x => isLever(x) && same(x));
      const pq = g.objs.find(x => x.d && x.d.read && /plaque/.test(x.kind || x.d.kind || '') && same(x) && !(s.seen || {})[x.d.read]);
      if (pq) return { ref: mine(pq), why: { plaque: true } };
      const fires = L => { for (const n of D.scripts[L.d.act] || []) { if (n.once && s.flags[n.once]) continue; if (n.if && !cond(g, n.if)) continue; return n; } return null; };
      const good = row.find(L => { const n = fires(L); return n && n.do && arr(n.do.set).some(x => !s.flags[x]); });
      return { ref: mine(good || LV), why: { lever: true } };
    }
    const boss = bossFor(g, f); if (boss) return { ref: mine(boss), why: { fight: true } };
    const r = stepRef(g, { done: { flag: f } }, 0, x => x.o.k === 'door');
    if (r && r.o !== o.d) {
      const kp = r.sn && (D.scripts[r.sn] || [])[r.si];   // (a keypad: the code is on a note somewhere in the room; read it first)
      if (kp && kp.ui === 'keypad' && kp.note && !(s.seen || {})[kp.note]) { const nt = g.objs.find(x => x.d && x.d.read === kp.note); if (nt) return { ref: mine(nt), why: { code: true } }; }
      return { ref: r, why: kp && kp.ui === 'keypad' ? { keypad: true } : { power: /_power$/.test(f) }, done: { flag: f } };
    }   // (a breaker downstairs, a panel, somebody to talk to)
    return null;
  }
  function hint(g) {
    for (const q of journal(g)) if (!q.done && !q.side) return q.steps[q.cur].hint;
    for (const q of journal(g)) if (!q.done) return q.steps[q.cur].hint;
    return 'You have done everything there is to do. For now.';
  }
  const places = g => D.places.filter(p => !p.req || cond(g, p.req));
  function travel(g, id) {
    const pl = places(g).find(p => p.id === id); if (!pl || g.mapId === 'station' || g.p.down) return false;
    enter(g, pl.map, pl.at); return true;
  }
  function morning(g) {
    setFlag(g, 'day'); g.st.clock = 420; g.p.hp = g.st.maxHp; g.st.obs = Math.max(10, g.st.obs - 20);
    enter(g, 'home', 'bed'); ev(g, 'morning');
  }
  function revive(g, here) {
    const p = g.p; p.down = false; p.hp = g.st.maxHp; p.iframes = 2; p.kvx = p.kvy = 0;
    if (!here) { const c = g.st.check; enter(g, c.map, c.at); }
    ev(g, 'revive', { here: !!here });
  }

  // ------------------------------------------------------------------ foes
  function mkFoe(g, d, id, key, x, y) {
    const F = foeTable(g, d.type), L = F.hpLess, n = L ? Math.min(L.max || 99, g.st.items[L.item] === true ? 1 : (g.st.items[L.item] || 0)) : 0, hp = L ? Math.max(8, F.hp - L.per * n) : F.hp;
    return { k: 'foe', id, key, d, type: d.type, F, ai: F.ai, x, y, hx: x, hy: y, r: F.r, hp, maxHp: hp, face: Math.PI / 2, el: g.block && g.block.length === g.w * g.h ? zPlace(g, x, y, d.z) : 0,
      kvx: 0, kvy: 0, stun: 0, st: 'idle', t: 0, cd: rr(g, F.cd || [0.5, 1]), hurtT: 0, alive: true, room: roomAt(g, x, y), alert: false,
      disguised: F.ai === 'lurker', masked: !!F.mask && !d.unmasked, look: d.look || (F.mask ? F.mask[Math.floor(g.rand() * F.mask.length)] : null), name: d.name || F.name, boss: !!F.boss, phase: 1, inv: false, armed: false,
      patrol: d.patrol ? d.patrol.map(([px, py]) => [(px + 0.5) * T, (py + 0.5) * T]) : null, pi: 0, walk: 0, mvx: 0, mvy: 0,
      life: F.life || 0, sd: 1, barkT: 2 + g.rand() * 4, wx: x, wy: y, wanderT: 0 };
  }
  // calm foes: staff who think you work there (F.calm), and reptiles in human masks, who act like people until the masks come off
  const calmNow = (g, f) => !!((f.F.calm || f.masked) && !f.alarmed && !(g.alarm && g.alarm[f.room || 'map']) && (f.masked || cond(g, f.F.calm)));
  const maskTarget = (g, f) => !!(f.masked && f.room && f.room === g.room && (roomById(g, f.room) || {}).clear);   // a room you must clear: the "people" in it count
  function raiseAlarm(g, room, f, masks) {
    g.alarm = g.alarm || {};
    if (!room && !g.mc.rooms.length) {                 // out in the street: only the ones close by drop the act
      for (const o of g.foes) if (o.alive && (o.F.calm || o.masked) && !o.alarmed && f && Math.hypot(o.x - f.x, o.y - f.y) < 56) { o.alarmed = true; o.alert = true; o.waking = false; }
      return;
    }
    if (g.alarm[room || 'map']) return;
    g.alarm[room || 'map'] = true;
    for (const o of g.foes) if ((o.F.calm || o.masked) && (o.room || 'map') === (room || 'map')) { o.alarmed = true; o.waking = false; }
    if (masks) { ev(g, 'msg', { text: masks === 'off' ? 'THE MASKS ARE OFF! Nobody in here is who they look like.' : 'Everyone in here stops smiling at exactly the same moment.', big: true }); return; }
    ev(g, 'msg', { text: (f && f.F.alarmMsg) || 'SECURITY! You hit a colleague. Nobody here thinks you work here any more.', big: true });
    if (f) bark(g, f, D.text[(f.F.talk || 'staff') + 'Alarm'] || D.text.staffAlarm || ['HEY!']);
  }
  // one hit and the human face comes off: no damage, just the truth
  function unmask(g, f, fx, fy) {
    f.masked = false; f.alarmed = true; f.alert = true; addObs(g, O.reveal);
    ev(g, 'unmask', { id: f.id, x: f.x, y: f.y, look: f.look, kind: f.type });
    bark(g, f, f.F.underBark || D.text.unmasked || D.text.revealed);
    const a = Math.atan2(f.y - fy, f.x - fx); f.kvx = Math.cos(a) * 46; f.kvy = Math.sin(a) * 46; f.stun = Math.max(f.stun, 0.45); f.hurtT = 0.22;
    if (f.st === 'idle') f.st = 'move';
    if (f.d && f.d.unmaskSet) setFlag(g, f.d.unmaskSet);
    raiseAlarm(g, f.room, f, 'off');
  }
  function active(g, f) {
    if (f.F.picky && !f.alarmed && Math.hypot(f.x - g.p.x, f.y - g.p.y) < f.F.picky && sameLevel(g, f, g.p) && !g.p.down) { f.alarmed = true; f.alert = true; f.waking = false; if (f.st === 'idle') f.st = 'move'; bark(g, f, D.text.drunkPick || ['OI.']); }
    if (!f.F.fly && !sameLevel(g, f, g.p) && !f.boss) return false;
    if (calmNow(g, f)) return false;
    if (g.mc.rooms.length) return g.room != null && f.room === g.room;
    const d = Math.hypot(f.x - g.p.x, f.y - g.p.y);
    if (d < C.world.activeR) f.alert = true; else if (d > C.world.activeR * 1.7) f.alert = false;
    return f.alert;
  }
  // ------------------------------------------------------------------ fates, and the ones who come back
  // after a small boss confesses you pick its fate: 'talk' (the string, and it is taken in: CAUGHT), 'free' (it owes you,
  // and one day pays: OWES YOU), or 'badge' (coins and a badge, and it gets away: AT LARGE, and will come for it)
  function bossFate(g, type, fate) {
    const TK = D.bossTalk && D.bossTalk[type], F = C.foes[type], W = g.st.web = g.st.web || {}; if (!TK) return;
    W[type] = fate === 'talk' ? 'caught' : fate === 'free' ? 'free' : 'fled';
    setFlag(g, 'boss' + W[type] + '_' + type);
    if (fate === 'badge') { give(g, 'badge'); g.st.coins += 40; ev(g, 'coins', { n: 40 }); }
    if (fate !== 'talk') { if (g.fallen) g.fallen.flee = true; g.ui.push({ type: 'flee' }); }
    g.ui.push({ type: 'closed', map: g.mapId, who: F ? F.name : type, said: TK.gist, fate, up: fate === 'free' ? [] : (TK.up || []), wait: fate === 'talk' ? 0 : 1.5 });
  }
  // On a night street, now and then, one who got away walks past. Follow (they look back: don't be close, or in front of
  // them, when they do) and they lead you somewhere quiet, where they turn and fight. A small one you then take in. One of
  // the elite says something about the ground you stand on, and gets away again. They always do.
  function sightings(g) {
    const S = g.suspect, W = g.st.web, p = g.p;
    if (S) {
      if (S.map !== g.mapId) { g.suspect = null; return; }
      const dx = p.x - S.x, dy = p.y - S.y, d = Math.hypot(dx, dy); S.t += DT;
      if (S.st === 'run') { S.x += Math.cos(S.face) * 70 * DT; S.y += Math.sin(S.face) * 70 * DT; if (S.t > 1.6) { g.suspect = null; if (!S.quest) g.sightNext = g.t + 150; } return; }
      if (d > 150) { ev(g, 'tail', { res: 'lost', name: S.name, quest: !!S.quest }); g.suspect = null; if (!S.quest) g.sightNext = g.t + 120; return; }
      if (S.st === 'look') {
        S.lt -= DT;
        if (d < 50 && !p.down && sameLevel(g, S, p) && Math.abs(angDiff(S.face, Math.atan2(dy, dx))) < 0.75 && los(g, S.x, S.y, p.x, p.y)) {
          S.st = 'run'; S.t = 0; S.face = Math.atan2(-dy, -dx); ev(g, 'tail', { res: 'made', name: S.name, quest: !!S.quest }); ev(g, 'say', { id: 'suspect', x: S.x, y: S.y, text: (S.quest && S.quest.made) || 'YOU.' }); return;
        }
        if (S.lt <= 0) { S.st = 'walk'; S.look = 2.6 + g.rand() * 3; }
        return;
      }
      S.look -= DT;
      if (S.look <= 0) { S.st = 'look'; S.lt = 1.4; S.face = Math.atan2(dy, dx) + (g.rand() - 0.5) * 0.9; return; }
      const tgt = S.path[S.i]; if (!tgt) return;
      const tx = tgt[0] - S.x, ty = tgt[1] - S.y, td = Math.hypot(tx, ty);
      if (td < 2 && S.quest && S.i + 1 >= S.path.length) { apply(g, S.quest.do); ev(g, 'tail', { res: 'home', name: S.name, text: S.quest.end }); g.suspect = null; return; }   // a task's tail: where they were going
      if (td < 2) { S.i++; if (S.i >= S.path.length) {                      // somewhere quiet: they turn round
        const f = mkFoe(g, { type: S.type }, 'again_' + S.type, null, S.x, S.y); f.again = true; f.hp = f.maxHp = Math.max(8, Math.ceil(f.hp * 0.55)); f.introd = true; f.st = 'move'; f.alert = true; f.alarmed = true; f.room = null; g.foes.push(f);   // a street rematch: shorter than the first fight
        ev(g, 'tail', { res: 'cornered', name: S.name }); ev(g, 'say', { id: f.id, x: S.x, y: S.y, text: (D.bossFate && D.bossFate.turn) || 'You followed me.', big: true }); g.suspect = null; } return; }
      S.face = Math.atan2(ty, tx); S.x += tx / td * 23 * DT; S.y += ty / td * 23 * DT; S.walk = (S.walk || 0) + 23 * DT;
      return;
    }
    if (!W || !g.mc.M.outdoor || g.room || p.down || !isNight(g) || g.t < (g.sightNext || 45)) return;
    const who = Object.keys(W).filter(t => (W[t] === 'fled' || W[t] === 'elite') && C.foes[t] && !g.foes.some(f => f.alive && f.again)); if (!who.length) return;
    g.sightNext = g.t + 25;                                       // (try again soon if there is nowhere to put them)
    const type = who[Math.floor(g.rand() * who.length)], route = quietRoute(g); if (!route) return;
    g.suspect = { type, name: C.foes[type].name, map: g.mapId, x: route[0][0], y: route[0][1], el: zPlace(g, route[0][0], route[0][1]), path: route.slice(1), i: 0, st: 'walk', look: 3.5, t: 0, face: 0 };
    ev(g, 'sighting', { type, name: C.foes[type].name, x: route[0][0], y: route[0][1] });
  }
  // the hits: once two of the elite have rung you, they hire the Salt Family. Out on a street a black car pulls up and a
  // squad gets out, 10-16 tiles away along the ground (off the screen). Beat the squad and the car goes; the first one leaves a mooring tag.
  // It stops when Mother Salt is down (heat.js).
  const HIT_WAVES = [['mobster', 'mobster', 'gunner'], ['mobster', 'gunner', 'mobster', 'gunner'], ['enforcer', 'mobster', 'gunner', 'gunner']];
  function hits(g) {
    const s = g.st, p = g.p, H = g.hit;
    if (H) {
      if (H.map !== g.mapId) { g.hit = null; return; }
      if (g.foes.some(f => f.alive && f.hit === H.n)) return;
      g.hit = null; g.hitNext = g.t + 200 + g.rand() * 160; s.hits = (s.hits || 0) + 1;
      ev(g, 'hitdone', { n: s.hits });
      if (s.hits === 1) apply(g, { set: 'mob_seen', give: 'mooringtag' });      // (the tag carries the order from the car: items.mooringtag.onGet)
      return;
    }
    if (heat(g) < 2 || s.flags.saltship_boss || !g.mc.M.outdoor || g.room || p.down || g.suspect) return;
    if (g.hitNext == null) g.hitNext = g.t + 40;
    if (g.t < g.hitNext) return;
    g.hitNext = g.t + 30;                                        // (try again soon if there is nowhere to put them)
    const w = g.w, h = g.h, E = g.mc.elev, open = i => i >= 0 && i < w * h && !g.block[i] && !g.pblock[i] && (!E.any || (E.ramp[i] < 0 && Math.abs(E.zb[i] - (p.el || 0)) < 3));
    const start = tileOf(g, p.x, p.y); if (start < 0) return;
    const dist = new Int16Array(w * h).fill(-1), q = [start], far = []; dist[start] = 0;
    for (let hd = 0; hd < q.length; hd++) {
      const i = q[hd], x = i % w; if (dist[i] > 16) break;
      if (dist[i] >= 10 && Math.hypot((x + 0.5) * T - p.x, (((i / w) | 0) + 0.5) * T - p.y) > 80) far.push(i);
      for (const j of [i - 1, i + 1, i - w, i + w]) if (open(j) && dist[j] < 0 && Math.abs((j % w) - x) <= 1) { dist[j] = dist[i] + 1; q.push(j); }
    }
    if (far.length < 6) return;
    const c = far[Math.floor(g.rand() * far.length)], cx = c % w, cy = (c / w) | 0, done = s.hits || 0, n = done + 1;
    const near = q.filter(i => Math.abs(i % w - cx) <= 2 && Math.abs(((i / w) | 0) - cy) <= 2 && Math.hypot((i % w + 0.5) * T - p.x, (((i / w) | 0) + 0.5) * T - p.y) > 64);
    const wave = HIT_WAVES[Math.min(HIT_WAVES.length - 1, done)].concat(done >= 2 && isNight(g) ? ['mobster'] : []);
    wave.forEach((type, k) => {
      const i = near[k % near.length], f = mkFoe(g, { type }, 'hit' + n + '_' + k, null, (i % w + 0.5) * T, (((i / w) | 0) + 0.5) * T);
      f.hit = n; f.introd = true; f.st = 'move'; f.alert = true; f.alarmed = true; f.room = null; g.foes.push(f);
    });
    g.hit = { n, map: g.mapId };
    const say = D.text.hitman || ['The family sends its regards.'];
    ev(g, 'hitsquad', { n, x: (cx + 0.5) * T, y: (cy + 0.5) * T });   // (the black car: not 'hit', which is every blow landed)
    ev(g, 'say', { id: 'hit' + n + '_0', x: (cx + 0.5) * T, y: (cy + 0.5) * T, text: say[Math.floor(g.rand() * say.length)] });
  }
  // deaths (mourning.js): people you know, killed for what you found. One at a time, only out on a street, never in the
  // middle of a hit, and at least four minutes apart
  function deaths(g) {
    if (!D.deaths || g.tick % 60 || g.hit || g.p.down || !g.mc.M.outdoor || g.t < (g.deathNext || 0)) return;
    const s = g.st;
    for (const d of D.deaths) if (!s.flags[d.flag] && cond(g, d.when)) { setFlag(g, d.flag); g.deathNext = g.t + 240; ev(g, 'death', { flag: d.flag, name: d.name, drop: d.drop || null }); return; }
  }
  // a walk for a suspect: from somewhere 50-90 units from you, 30 to 45 tiles along the ground, ending somewhere out of the way
  function quietRoute(g) {
    const p = g.p, w = g.w, h = g.h, E = g.mc.elev, open = i => i >= 0 && !g.block[i] && !g.pblock[i] && (!E.any || (E.ramp[i] < 0 && Math.abs(E.zb[i] - (g.p.el || 0)) < 3));
    let start = -1;
    for (let k = 0; k < 40 && start < 0; k++) { const a = g.rand() * TAU, r = 50 + g.rand() * 40, i = tileOf(g, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); if (open(i)) start = i; }
    if (start < 0) return null;
    const prev = new Int32Array(w * h).fill(-1), dist = new Int16Array(w * h).fill(-1), q = [start]; dist[start] = 0; let far = -1;
    for (let hd = 0; hd < q.length; hd++) {
      const i = q[hd], x = i % w, y = (i / w) | 0; if (dist[i] >= 30 && dist[i] <= 45 && far < 0 && g.rand() < 0.08) far = i; if (dist[i] > 45) break;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = Y * w + X; if (dist[j] >= 0 || !open(j)) continue; dist[j] = dist[i] + 1; prev[j] = i; q.push(j); }
    }
    if (far < 0) return null;
    const path = []; for (let i = far; i >= 0; i = prev[i]) { path.push([((i % w) + 0.5) * T, (((i / w) | 0) + 0.5) * T]); if (i === start) break; }
    path.reverse(); return path.filter((pt, k) => k === 0 || k === path.length - 1 || k % 3 === 0);
  }
  // caught up with: a small one is done (taken in); one of the elite gets away again, as they always do
  function againDown(g, f) {
    const TK = bossTalk(f), elite = !!(TK && TK.elite), FT = D.bossFate || {}, W = g.st.web = g.st.web || {}, said = text => ({ who: f.name, text });
    ev(g, 'bossdead', { x: f.x, y: f.y, id: f.id, kind: f.type, name: f.name });
    for (const o of g.foes) if (o !== f && o.alive && o.key && o.key.indexOf('/sum') >= 0 && Math.hypot(o.x - f.x, o.y - f.y) < 90) { o.alive = false; ev(g, 'kill', { x: o.x, y: o.y, kind: o.type }); }   // its helpers scatter
    g.fallen = { kind: f.type, x: f.x, y: f.y, el: f.el || 0, face: f.face || 0, map: g.mapId, flee: elite };
    const pool = elite ? (FT.againElite || ['Not today.']) : (FT.againMinor || ['Enough.']), line = pool[Math.floor(g.rand() * pool.length)];
    if (elite) { W[f.type] = 'elite'; g.ui.push({ type: 'talk', lines: [said(line)], wait: 1 }, { type: 'flee' }); }
    else { W[f.type] = 'caught'; setFlag(g, 'bosscaught_' + f.type); g.ui.push({ type: 'talk', lines: [said(line), { who: null, text: (FT.taken || 'They are taken away.').replace('{NAME}', f.name) }], wait: 1 }); }
    g.sightNext = g.t + (elite ? 300 : 180);
  }
  // what a boss has to say (js/data/bosstalk.js): meet (when you walk in), crack (when it is losing), down (its confession), gist
  const bossTalk = f => (D.bossTalk && f && D.bossTalk[f.type]) || null;
  function bark(g, f, list, chance) { if (g.rand() < (chance == null ? 1 : chance)) ev(g, 'say', { id: f.id, x: f.x, y: f.y, text: pick(g, list) }); }
  function reveal(g, f, attack) {
    if (!f.disguised) return;
    f.disguised = false; addObs(g, O.reveal); ev(g, 'reveal', { id: f.id, x: f.x, y: f.y }); bark(g, f, D.text.revealed);
    if (attack) { f.st = 'wind'; f.t = f.F.windup * 0.8; f.face = Math.atan2(g.p.y - f.y, g.p.x - f.x); } else f.st = 'move';
  }
  // ---- machines. A terminal (prop with `hack`) needs the deck: every robot in the room shuts down for a while and
  // takes more damage, the room's cameras go dark, and the first time you also get whatever was on the screen.
  function hack(g, o) {
    if (!g.st.items.deck) { runScript(g, 'hackdeny', o); return; }
    if (o.d.hackSet && !g.st.flags[o.d.hackSet]) { setFlag(g, o.d.hackSet); ev(g, 'msg', { text: 'THE SCREEN IS YOURS. IT SAYS: LOOK UP.', big: true }); }
    const r = readOf(g, o);
    if (g.t < (o.hackT || 0)) { if (r) openRead(g, r.key, r.R); else ev(g, 'clank', { x: o.x, y: o.y }); return; }
    o.hackT = g.t + 10;
    const room = roomAt(g, o.x, o.y); let n = 0;
    for (const f of g.foes) {
      if (!f.alive || !f.F.robot || (room ? f.room !== room : Math.hypot(f.x - o.x, f.y - o.y) > 96)) continue;
      const tt = f.boss ? 3 : 7; f.stun = Math.max(f.stun, tt); f.hackT = g.t + tt; f.mvx = f.mvy = 0; if (f.st !== 'idle') f.st = 'move';
      ev(g, 'stunned', { id: f.id, x: f.x, y: f.y }); n++;
    }
    (g.camOff = g.camOff || {})[room || 'map'] = g.t + 20;
    ev(g, 'hack', { x: o.x, y: o.y, n });
    ev(g, 'msg', { text: n ? 'HACKED. ' + n + (n > 1 ? ' MACHINES ARE' : ' MACHINE IS') + ' REBOOTING. THE CAMERAS ARE DARK.' : 'HACKED. THE CAMERAS IN HERE ARE DARK.' });
    if (r && !o.hackRead) { o.hackRead = 1; openRead(g, r.key, r.R); }
  }
  // a camera (prop with `cam: { a, sweep, len, half, call, n, max }`) sweeps a cone. Stand in it and it calls drones.
  // The flash blinds one for a while; a hacked terminal switches off every camera in the room.
  const camAngle = (g, o) => (o.d.cam.a == null ? Math.PI / 2 : o.d.cam.a) + Math.sin(g.t * (o.d.cam.rate || 0.8) + o.x * 0.013 + o.y * 0.007) * (o.d.cam.sweep == null ? 0.85 : o.d.cam.sweep);
  const camOn = (g, o) => !(g.t < (o.blindT || 0)) && !(g.camOff && g.t < (g.camOff[o.room || 'map'] || 0)) && !(o.d.cam.if && !cond(g, o.d.cam.if));
  // Recent detections stay visible long enough for the player to react when a sweep moves on.
  function mirrorState(g) {
    if (g.camOff && g.t < (g.camOff[g.room || 'map'] || 0)) return 'offline';
    let tracking = false;
    for (const o of g.objs) {
      if ((o.k !== 'prop' && o.k !== 'npc') || !o.d.cam || !o.live) continue;
      if (o.room ? o.room !== g.room : Math.hypot(o.x - g.p.x, o.y - g.p.y) > 120) continue;
      if (o.alertUntil > g.t) return 'alert';
      if (o.seenT > 0 && camOn(g, o)) tracking = true;
    }
    return tracking ? 'tracking' : 'scanning';
  }
  function camsStep(g) {
    const p = g.p; if (p.down) return;
    for (const o of g.objs) {
      if ((o.k !== 'prop' && o.k !== 'npc') || !o.d.cam || !o.live) continue;
      if (o.d.cam.if && !cond(g, o.d.cam.if)) { o.seenT = 0; continue; }                          // (asleep, gone home, looking the other way for good)
      if (o.room === undefined) o.room = roomAt(g, o.x, o.y);
      if (o.room ? o.room !== g.room : Math.hypot(o.x - p.x, o.y - p.y) > 120) continue;
      if (!camOn(g, o)) { o.seenT = 0; continue; }
      const cm = o.d.cam, dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy);
      const seen = d < (cm.len || 36) && Math.abs(angDiff(camAngle(g, o), Math.atan2(dy, dx))) < (cm.half || 0.3) && los(g, o.x, o.y, p.x, p.y);
      o.seenT = seen ? (o.seenT || 0) + DT : Math.max(0, (o.seenT || 0) - DT * 2);
      const leak = g.st.flags.phone_hacked && !g.st.flags.phone_clean ? 0.6 : 1;                 // a hacked phone tells the cameras where to look
      if (o.seenT < (cm.hold || 0.55) * leak || g.t < (o.cdT || 0)) continue;
      o.cdT = g.t + 14; o.alertUntil = g.t + 3; o.seenT = 0;
      const key = o.room || 'map'; g.camCalls = g.camCalls || {};
      ev(g, 'spotted', { x: o.x, y: o.y });
      if (cm.caught) { runScript(g, cm.caught, o); return; }                                     // somebody saw you: what happens is theirs to say (thrown out, mostly)
      if ((g.camCalls[key] || 0) >= (cm.max == null ? 2 : cm.max)) continue;
      g.camCalls[key] = (g.camCalls[key] || 0) + 1;
      ev(g, 'msg', { text: 'YOU HAVE BEEN SEEN. UNITS ARE ON THEIR WAY.', big: true });
      for (let i = 0; i < (cm.n || 2); i++) {
        const a = i / (cm.n || 2) * TAU + g.rand(), x = o.x + Math.cos(a) * 14, y = o.y + Math.sin(a) * 14, t = tileOf(g, x, y);
        if (t < 0 || g.block[t]) continue;
        const nf = mkFoe(g, { type: cm.call || 'huntdrone' }, 'sum' + (++g.nid), g.mapId + '/sum' + g.nid, x, y); nf.st = 'move'; nf.alert = true; g.foes.push(nf);
      }
    }
  }
  function hurtFoe(g, f, dmg, fx, fy, kb, stun) {
    if (!f.alive) return false;
    if (f.F.robot && g.t < (f.hackT || 0)) dmg += 1;                // a machine that is rebooting has its plating open
    if (f.masked) { unmask(g, f, fx, fy); return true; }
    if (f.F.calm && !f.alarmed) raiseAlarm(g, f.room, f);
    else if (f.room && !(g.alarm && g.alarm[f.room]) && g.foes.some(o => o.alive && o.masked && o.room === f.room)) raiseAlarm(g, f.room, f, 'fight');
    const p = g.p;
    if (f.inv || (f.ai === 'relay' && !f.armed)) { ev(g, 'clank', { x: f.x, y: f.y }); return false; }
    if (f.ai === 'galleria' && f.frozen && !(f.stun > 0)) { ev(g, 'clank', { x: f.x, y: f.y }); if (g.rand() < 0.3) ev(g, 'say', { id: f.id, x: f.x, y: f.y, text: 'HARD PLASTIC, FRIEND.' }); return false; }
    if (f.disguised) { reveal(g, f, false); const a = Math.atan2(f.y - fy, f.x - fx); f.kvx = Math.cos(a) * 40; f.kvy = Math.sin(a) * 40; f.stun = Math.max(f.stun, 0.4); return true; }   // the first hit knocks the face off
    if (f.F.shield && !(f.stun > 0) && f.st !== 'rest' && f.st !== 'lunge' && f.st !== 'dazed' && f.st !== 'idle' && Math.abs(angDiff(f.face, Math.atan2(fy - f.y, fx - f.x))) < f.F.shield) {
      ev(g, 'clank', { x: f.x, y: f.y, shield: true }); bark(g, f, D.text.eg_shield || ['...'], 0.2);   // (a riot shield: go round it, or wait for the swing)
      const a = Math.atan2(p.y - f.y, p.x - f.x); p.kvx = Math.cos(a) * 55; p.kvy = Math.sin(a) * 55; p.swingT = 0;
      if (f.st === 'move') f.cd = Math.min(f.cd, 0.2);
      return false;
    }
    if (f.ai === 'dale' && f.st !== 'dazed' && Math.abs(angDiff(f.face, Math.atan2(fy - f.y, fx - f.x))) < f.F.guard) {
      ev(g, 'clank', { x: f.x, y: f.y, shield: true }); bark(g, f, D.text.dale, 0.25);
      const a = Math.atan2(p.y - f.y, p.x - f.x); p.kvx = Math.cos(a) * 75; p.kvy = Math.sin(a) * 75; p.stun = 0.14; p.swingT = 0;
      return false;
    }
    f.hp -= dmg;
    if (f.callT != null && !f.radioDone) { f.radioDone = true; bark(g, f, D.text.eg_radiocut || ['...']); }   // (hit them while they call it in, and nobody comes)
    const a = Math.atan2(f.y - fy, f.x - fx), k = Math.min(C.knock.maxSlide, kb / f.F.weight);
    f.kvx = Math.cos(a) * k; f.kvy = Math.sin(a) * k; f.hurtT = 0.22;
    if (!f.boss) f.stun = Math.max(f.stun, stun);
    else { f.poise = (f.poise || 0) + dmg; f.poiseT = 2.5; }
    if (!f.boss && f.st !== 'idle') { f.st = 'move'; f.cd = Math.max(f.cd, 0.25); }
    if (f.st === 'idle') f.st = f.boss ? f.st : 'move';
    ev(g, 'hit', { x: f.x, y: f.y, id: f.id, dmg, boss: f.boss, kind: f.type, tag: g._hitTag || null });
    if (f.hp <= 0) killFoe(g, f);
    return true;
  }
  function killFoe(g, f) {
    f.alive = false; f.hp = 0; g._dropEl = f.el;
    const st = g.st;
    if (f.again) { againDown(g, f); return; }                 // one who got away, caught up with on a night street
    if (f.ai === 'phantom') { ev(g, 'vanish', { x: f.x, y: f.y }); bark(g, f, D.text.phantom); return; }
    ev(g, f.boss ? 'bossdead' : 'kill', { x: f.x, y: f.y, id: f.id, kind: f.type, name: f.name });
    if (f.ai === 'relay') return;
    if (f.boss) {
      st.persist[f.key] = 'dead';
      if (f.ai === 'dale') setFlag(g, 'dale_dead');
      if (f.d && f.d.dead) setFlag(g, f.d.dead);
      // it stays down where it fell, and before you go it tells you what it was for
      // The elite never really go down: they say their piece and walk out (UNTOUCHABLE). A small one confesses, and then
      // you choose: let them go (they owe you), take their badge (they'll come for it), or make them talk (taken in).
      const TK = bossTalk(f), elite = !!(TK && TK.elite), W = g.st.web = g.st.web || {}, said = text => ({ who: f.name, text });
      g.fallen = { kind: f.type, x: f.x, y: f.y, el: f.el || 0, face: f.face || 0, map: g.mapId, flee: elite };
      setFlag(g, 'bossdone_' + f.type);
      if (TK && TK.down) {
        if (TK.mini) { W[f.type] = 'down'; g.ui.push({ type: 'talk', lines: TK.down.concat(TK.tie ? [TK.tie] : []).map(said), wait: 1.2 }); }
        else if (elite) {
          W[f.type] = 'elite'; setFlag(g, 'bosselite_' + f.type);
          g.ui.push({ type: 'talk', lines: TK.down.concat(TK.tie ? [TK.tie] : [], [TK.bye]).map(said), wait: 1.2 }, { type: 'flee' });
          g.ui.push({ type: 'closed', map: g.mapId, who: f.name, said: TK.gist, fate: 'elite', up: TK.up || [], wait: 1.5 });
        } else {
          W[f.type] = 'down'; const FT = D.bossFate || {}, nm = f.name;
          g.ui.push({ type: 'talk', lines: TK.down.map(said), wait: 1.2, choices: [
            { t: 'LET THEM GO', say: ['@' + nm + ': ' + (FT.free || 'You are letting me go? Then I owe you.')], do: { fate: [f.type, 'free'] } },
            { t: 'TAKE THEIR BADGE', say: ['@' + nm + ': ' + (TK.bye || FT.badge || 'Take it. I will be back for it.')], do: { fate: [f.type, 'badge'] } },
            { t: 'MAKE THEM TALK', say: ['@' + nm + ': ' + (TK.tie || FT.talk || 'Fine.'), (FT.taken || 'They are taken away.').replace('{NAME}', nm)], do: { fate: [f.type, 'talk'] } }] });
        }
      } else if (TK) W[f.type] = 'down';
      if (f.d && f.d.heart) drop(g, f.x, f.y, 'heartc', 1);
      if (f.ai !== 'dale' && f.ai !== 'rex') { g.lightsT = 0; for (const o of g.foes) if (o !== f && o.alive && o.room === f.room) { o.alive = false; ev(g, 'kill', { x: o.x, y: o.y, kind: o.type }); } }
      if (f.ai === 'rex') { setFlag(g, 'rex_dead'); drop(g, f.x, f.y, 'heartc', 1); for (const o of g.foes) if (o !== f && o.alive && o.room === f.room) { o.alive = false; ev(g, 'kill', { x: o.x, y: o.y, kind: o.type }); } }
      return;
    }
    if (f.d && f.d.dead) { st.persist[f.key] = 'dead'; setFlag(g, f.d.dead); }
    if (f.key && f.key.indexOf('/sum') < 0) (st.killed = st.killed || {})[f.key] = 1;
    if (f.d && f.d.carry) dropCard(g, f);
    dropCoins(g, f.x, f.y, ri(g, f.F.coins || [0, 0]));
    if (f.F.drops) for (const [it, ch] of f.F.drops) if (g.rand() < ch && D.items[it] && (D.items[it].stack || !st.items[it])) { drop(g, f.x, f.y, it === 'ammo' ? 'ammo' : 'item', it === 'ammo' ? 4 + Math.floor(g.rand() * 5) : 1); g.pickups[g.pickups.length - 1].id = it; }
    if (g.p.hp < st.maxHp && g.rand() < C.economy.dropHeart * (eased(g) ? C.ease.hearts : 1)) drop(g, f.x, f.y, 'heart', 2);
  }
  // the one who carried the keycard drops it where they fall (on open floor; otherwise it turns up where it was put)
  function dropCard(g, f) {
    const c = g.objs.find(o => o.k === 'chest' && o.id === f.d.carry);
    if (c && !c.open) {
      const i = tileOf(g, f.x, f.y), crowded = g.objs.some(o => o !== c && o.live && o.k !== 'door' && actable(g, o) && Math.hypot(o.x - f.x, o.y - f.y) < P.actR + 6);   // (not where USE would pick something else)
      if (i >= 0 && !g.block[i] && !g.pblock[i] && !crowded) { c.x = f.x; c.y = f.y; c.el = f.el || 0; buckets(g); }
    }
    setFlag(g, f.d.carry + '_drop'); if (c && !c.open) ev(g, 'keydrop', { x: c.x, y: c.y });
  }
  function hurtPlayer(g, dmg, fx, fy, kbMul) {
    const p = g.p, s = g.st;
    if (p.rollT > 0 && !p.perfect && !p.down && dmg > 0 && P.roll.time - p.rollT < 0.17) { p.perfect = true; p.crit = 1.6; ev(g, 'perfect', { x: p.x, y: p.y }); }   // rolled through it just in time
    if (p.down || p.iframes > 0 || p.rollT > 0 || dmg <= 0) return false;
    p.hp -= dmg; p.iframes = P.iframes * (eased(g) ? C.ease.iframes : 1);
    const a = Math.atan2(p.y - fy, p.x - fx); p.kvx = Math.cos(a) * P.hurtKb * (kbMul || 1); p.kvy = Math.sin(a) * P.hurtKb * (kbMul || 1);
    p.stun = 0.14; p.swingT = 0; p.spinT = 0; p.charging = false; p.chargeT = 0;
    ev(g, 'hurt', { x: p.x, y: p.y, dmg });
    if (p.hp <= 0) {
      if ((s.items.drink || 0) > 0) { s.items.drink--; p.hp = P.drinkHeal; p.iframes = 1.5; ev(g, 'drink', { x: p.x, y: p.y }); }
      else { p.hp = 0; p.down = true; s.deaths++; ev(g, 'down', { x: p.x, y: p.y }); }
    }
    return true;
  }
  function shoot(g, f, a, kind, speed, r, dmg, life) {
    g.shots.push({ id: ++g.nid, el: f.el, x: f.x + Math.cos(a) * (f.r + 1.5), y: f.y + Math.sin(a) * (f.r + 1.5), vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, r, dmg, kind, life, a, deflect: true });
  }

  function foeStep(g, f) {
    const F = f.F, kf = Math.exp(-C.knock.friction * DT);
    f.hurtT -= DT;
    if (f.poiseT > 0 && (f.poiseT -= DT) <= 0) f.poise = 0;
    if (Math.abs(f.kvx) + Math.abs(f.kvy) > 0.5) { const m = move(g, f, f.kvx * DT, f.kvy * DT, F.fly); f.kvx *= kf; f.kvy *= kf; if (m.hit && f.ai === 'dale') { f.kvx = f.kvy = 0; } }
    if (f.ai === 'phantom') { f.life -= DT; if (f.life <= 0) { killFoe(g, f); return; } }
    if (f.ai === 'relay') return;
    if (f.stun > 0) { f.stun -= DT; f.mvx = f.mvy = 0; return; }
    if (g.p.down) { f.mvx = f.mvy = 0; return; }
    if (!active(g, f)) { idle(g, f); return; }
    if (g.wakeT > 0 && !f.boss) { f.waking = true; f.mvx = f.mvy = 0; f.face = Math.atan2(g.p.y - f.y, g.p.x - f.x); if (f.st !== 'idle' && f.st !== 'move') f.st = 'move'; return; }   // they see you, they haven't moved yet
    f.waking = false;
    f.barkT -= DT;
    if (f.boss && f.ai !== 'dale' && f.ai !== 'rex') {
      if (F.enrage && !f.enraged && f.hp <= f.maxHp * F.enrage.at) { f.enraged = true; f.F = Object.assign({}, F, F.enrage); ev(g, 'enrage', { id: f.id, x: f.x, y: f.y }); }
      if (!f.introd && g.room === f.room) {
        f.introd = true; g.alarm = g.alarm || {}; g.alarm[f.room || 'map'] = true; if (f.st === 'idle') f.st = 'move'; ev(g, 'boss', { id: f.id, name: f.name, kind: f.type });
        const TK = bossTalk(f); if (TK && TK.meet) g.ui.push({ type: 'talk', lines: TK.meet.map(text => ({ who: f.name, text })), wait: 0.8 });
        if (TK) { const W = g.st.web = g.st.web || {}; if (!W[f.type]) W[f.type] = 'met'; }
      }
      if (!f.cracked && f.hp > 0 && f.hp <= f.maxHp * 0.35) { f.cracked = true; const TK = bossTalk(f); if (TK && TK.crack) ev(g, 'say', { id: f.id, x: f.x, y: f.y, text: TK.crack, big: true }); }
      if (F.summon && !f.summoned && f.hp <= f.maxHp / 2) {
        f.summoned = true; ev(g, 'summon', { x: f.x, y: f.y });
        for (let i = 0; i < F.summon.n; i++) {
          const a = i / F.summon.n * TAU + g.rand(), x = f.x + Math.cos(a) * 16, y = f.y + Math.sin(a) * 16, t = tileOf(g, x, y);
          if (t < 0 || g.block[t]) continue;
          const nf = mkFoe(g, { type: F.summon.type }, 'sum' + (++g.nid), g.mapId + '/sum' + g.nid, x, y); nf.st = 'move'; nf.alert = true; g.foes.push(nf);
        }
      }
    }
    if (F.radio && !f.radioDone && !f.boss && f.st !== 'idle') {
      if (f.callT == null) { f.callT = F.radio.t; bark(g, f, D.text.eg_radio || ['...']); }
      f.callT -= DT; f.mvx = f.mvy = 0; f.face = Math.atan2(g.p.y - f.y, g.p.x - f.x);
      if (f.callT <= 0) {
        f.radioDone = true; ev(g, 'summon', { x: f.x, y: f.y }); bark(g, f, D.text.eg_radiook || ['...']);
        for (let i = 0; i < F.radio.n; i++) {
          const a = i / F.radio.n * TAU + g.rand(), x = f.x + Math.cos(a) * 14, y = f.y + Math.sin(a) * 14, t = tileOf(g, x, y);
          if (t < 0 || g.block[t] || (f.room != null && roomAt(g, x, y) !== f.room)) continue;
          const nf = mkFoe(g, { type: F.radio.type }, 'sum' + (++g.nid), g.mapId + '/sum' + g.nid, x, y); nf.st = 'move'; nf.alert = true; g.foes.push(nf);
        }
      }
      return;
    }
    if (F.layer && f.st !== 'idle') {
      f.layT = (f.layT == null ? F.layer.every * 0.5 : f.layT) - DT;
      if (f.layT <= 0) {
        f.layT = F.layer.every; const t = tileOf(g, f.x, f.y);
        if (t >= 0 && !g.block[t] && g.foes.filter(o => o.alive && o.layer === f.id).length < F.layer.max) {
          const nf = mkFoe(g, { type: F.layer.type }, 'sum' + (++g.nid), g.mapId + '/sum' + g.nid, f.x, f.y); nf.layer = f.id; g.foes.push(nf); ev(g, 'push', { x: f.x, y: f.y });
        }
      }
    }
    switch (f.ai) {
      case 'charger': aiCharger(g, f, F); break;
      case 'bomber': aiBomber(g, f, F); break;
      case 'support': aiSupport(g, f, F); break;
      case 'blinker': aiBlinker(g, f, F); break;
      case 'statue': aiStatue(g, f, F); break;
      case 'galleria': aiGalleria(g, f, F); break;
      case 'brawler': case 'phantom': aiBrawler(g, f, F); break;
      case 'lurker': if (f.disguised) aiDisguised(g, f, F); else aiBrawler(g, f, F); break;
      case 'shooter': aiShooter(g, f, F); break;
      case 'floater': aiFloater(g, f, F); break;
      case 'dale': aiDale(g, f, F); break;
      case 'rex': aiRex(g, f, F); break;
    }
  }
  function idle(g, f) {
    f.mvx = f.mvy = 0;
    if (f.boss) return;
    if ((f.F.calm || f.masked) && calmNow(g, f)) {                // at work (or "just a person"): small talk when you walk past
      f.chatT = (f.chatT == null ? 1 + g.rand() * 3 : f.chatT) - DT;
      if (f.chatT <= 0) { f.chatT = 5 + g.rand() * 6; if (Math.hypot(g.p.x - f.x, g.p.y - f.y) < 34) bark(g, f, D.text[f.F.talk || (f.masked ? 'masked' : 'staff')] || ['Morning.']); }
    }
    if (f.patrol) { const [px, py] = f.patrol[f.pi], dx = px - f.x, dy = py - f.y, d = Math.hypot(dx, dy); if (d < 3) f.pi = (f.pi + 1) % f.patrol.length; else walkTo(g, f, dx / d, dy / d, f.F.speed * 0.45); return; }
    f.wanderT -= DT;
    if (f.wanderT <= 0) { f.wanderT = 1.5 + g.rand() * 2.5; const a = g.rand() * TAU, r = g.rand() * 12; f.wx = f.hx + Math.cos(a) * r; f.wy = f.hy + Math.sin(a) * r; }
    const dx = f.wx - f.x, dy = f.wy - f.y, d = Math.hypot(dx, dy);
    if (d > 2) walkTo(g, f, dx / d, dy / d, f.F.speed * 0.3);
  }
  function walkTo(g, f, mx, my, sp) {
    if (f.F.stagger) { const a = Math.sin(g.t * 2.1 + f.x * 0.13) * f.F.stagger, c = Math.cos(a), s2 = Math.sin(a); const nx = mx * c - my * s2; my = mx * s2 + my * c; mx = nx; }   // a drunk never walks straight
    move(g, f, mx * sp * DT, my * sp * DT, f.F.fly);
    f.mvx = mx * sp; f.mvy = my * sp; f.walk += sp * DT;
    if (sp > 1) f.face = turnTo(f.face, Math.atan2(my, mx), 9 * DT);
  }
  const turnTo = (a, b, k) => { const d = angDiff(a, b); return a + clamp(d, -k, k); };
  function sees(g, f, F) { if (g.mc.rooms.length && f.room === g.room) return true; const p = g.p, d = Math.hypot(p.x - f.x, p.y - f.y); return d < F.sight && (d < 22 || los(g, f.x, f.y, p.x, p.y)); }

  // in a dungeon, foes stay in their own room (like the old Zelda games): no getting knocked or kited through a doorway
  function keepInRoom(g, f) {
    if (f.room == null || !g.mc.rooms.length) return;
    const r = roomById(g, f.room); if (!r) return;
    // (a built level's rooms come with halls and side rooms: they follow you into those, the boss excepted)
    if (!r.hb) { r.hb = [r.x0, r.y0, r.x1, r.y1]; for (const h of r.halls || []) { r.hb[0] = Math.min(r.hb[0], h[0]); r.hb[1] = Math.min(r.hb[1], h[1]); r.hb[2] = Math.max(r.hb[2], h[2]); r.hb[3] = Math.max(r.hb[3], h[3]); } }
    const b = f.boss ? [r.x0, r.y0, r.x1, r.y1] : r.hb;
    const x0 = b[0] * T + f.r, x1 = (b[2] + 1) * T - f.r, y0 = b[1] * T + f.r, y1 = (b[3] + 1) * T - f.r;
    if (f.x < x0) { f.x = x0; f.kvx = 0; } else if (f.x > x1) { f.x = x1; f.kvx = 0; }
    if (f.y < y0) { f.y = y0; f.kvy = 0; } else if (f.y > y1) { f.y = y1; f.kvy = 0; }
  }
  // a trap in the wall: every few seconds it lets go of something heavy (the pyramid's boulders)
  // ---- traps that cover ground (traps in built rooms: builder.js trapRoom). Each one warns first (a rattle, a hiss, a
  // flicker), a roll goes straight through any of them, and they hurt whoever is standing there, foes included.
  //   spikes   a patch of floor (tw x th) on a cycle: down, warn, up        flames  a vent on a cycle (a column of fire)
  //   laser    a beam between two tiles, blinking                           tripwire  a wire: cross it and darts come out of
  //   snare    a jaw on the floor: it snaps, holds you, and resets            the wall along it (USE to cut it)
  const HAZ = { spikes: 1, flames: 1, laser: 1, tripwire: 1, snare: 1, mist: 1, acid: 1 };
  const segD = (x, y, ax, ay, bx, by) => { const vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy || 1, t = clamp(((x - ax) * vx + (y - ay) * vy) / l2, 0, 1); return Math.hypot(x - ax - vx * t, y - ay - vy * t); };
  const hazEnds = o => { const d = o.d; return [(d.x + 0.5) * T, (d.y + 0.5) * T, ((d.x2 != null ? d.x2 : d.x) + 0.5) * T, ((d.y2 != null ? d.y2 : d.y) + 0.5) * T]; };
  function inHaz(g, o, e) {                              // is e (anything with x, y, r) in it?
    const d = o.d, r = e.r || 2;
    if (d.kind === 'spikes') return e.x > d.x * T - 1 && e.x < (d.x + (d.tw || 1)) * T + 1 && e.y > d.y * T - 1 && e.y < (d.y + (d.th || 1)) * T + 1;
    if (d.kind === 'flames') return Math.hypot(e.x - o.x, e.y - o.y) < (d.reach || 7) + r * 0.5;
    if (d.kind === 'laser' || d.kind === 'tripwire') { const [ax, ay, bx, by] = hazEnds(o); return segD(e.x, e.y, ax, ay, bx, by) < r + 0.6; }
    if (d.kind === 'snare') return Math.hypot(e.x - o.x, e.y - o.y) < r + 2.2;
    if (d.kind === 'mist' || d.kind === 'acid') return !o.off && Math.hypot(e.x - (o.mx == null ? o.x : o.mx), e.y - (o.my == null ? o.y : o.my)) < (d.r || 3) * T;
    return false;
  }
  // the spray (spray.js): drifting mist that settles out of the trails. Breathing it raises your dose: you slow down, the
  // world goes soft, and the first time it gets to you, you notice a little less. A gas mask, or the umbrella in your
  // hand, keeps it off. It wears off out of the mist.
  const sprayProof = g => !!g.st.items.gasmask || (g.st.weapon === 'umbrella' && !!g.st.items.umbrella);
  const acidProof = g => g.st.weapon === 'umbrella' && !!g.st.items.umbrella;
  function doseStep(g) {
    const s = g.st;
    if (g.inMist && !sprayProof(g)) s.dose = Math.min(1, (s.dose || 0) + DT * 0.32);
    else if (s.dose) s.dose = Math.max(0, s.dose - DT * 0.07);
    if ((s.dose || 0) > 0.6 && !g.doseMsg) { g.doseMsg = true; setFlag(g, 'spr_dosed'); addObs(g, -1); ev(g, 'msg', { text: pick(g, (D.text && D.text.spr_fine) || ['EVERYTHING IS FINE.']), big: true }); }
    if ((s.dose || 0) < 0.15) g.doseMsg = false;
    g.inMist = false;
  }
  function hazardStep(g, o) {
    const d = o.d, p = g.p, K = d.kind, foesIn = () => g.foes.filter(f => f.alive && !f.boss && f.ai !== 'relay' && f.ai !== 'phantom' && (K === 'laser' || !f.F.fly) && inHaz(g, o, f));
    if (K === 'acid') {
      o.off = !!(d.when && !cond(g, d.when)); if (o.off) return;
      const t = g.t * (d.speed || 0.18) + (d.phase || 0), R = (d.drift || 2) * T;
      o.mx = o.x + Math.cos(t) * R; o.my = o.y + Math.sin(t * 1.2) * R * 0.7;
      const under = !p.down && sameLevel(g, o, p) && inHaz(g, o, p);
      if (under) { g.inAcid = true; if (!acidProof(g) && (o.burnT = (o.burnT || 0) + DT) >= (d.every || 1.6)) { o.burnT = 0; hurtPlayer(g, d.dmg || 1, o.mx, o.my, 0.15); ev(g, 'say', { id: o.id, x: p.x, y: p.y - 6, text: 'SSSS' }); } }
      else o.burnT = 0;
      for (const f of g.foes) if (f.alive && !f.boss && !f.F.fly && f.ai !== 'relay' && f.ai !== 'phantom' && inHaz(g, o, f) && (o.hit[f.id] || 0) <= g.t) { o.hit[f.id] = g.t + 2; hurtFoe(g, f, d.foeDmg || 1, o.mx, o.my, 0, 0.1); }
      return;
    }
    if (K === 'mist') {
      o.off = !!(d.when && !cond(g, d.when)); if (o.off) return;
      const t = g.t * (d.speed || 0.22) + (d.phase || 0), R = (d.drift || 1.5) * T;
      o.mx = o.x + Math.cos(t) * R; o.my = o.y + Math.sin(t * 1.3) * R * 0.7;
      if (!p.down && sameLevel(g, o, p) && inHaz(g, o, p)) g.inMist = true;
      return;
    }
    if (K === 'spikes' || K === 'flames' || K === 'laser') {
      const every = d.every || 3, up = d.up || 1.1, warn = d.warn || 0.6;
      o.t = (o.t + DT) % every;
      const ph = o.t < every - up - warn ? 'down' : o.t < every - up ? 'warn' : 'up';
      if (ph !== o.ph) { o.ph = ph; ev(g, ph === 'up' ? 'trapup' : ph === 'warn' ? 'trapwarn' : 'trapdown', { x: o.x, y: o.y, kind: K, id: o.id }); }
      if (ph !== 'up') return;
      if (!p.down && sameLevel(g, o, p) && inHaz(g, o, p)) hurtPlayer(g, d.dmg || 1, o.x, o.y, 0.7);
      for (const f of foesIn()) if ((o.hit[f.id] || 0) <= g.t) { o.hit[f.id] = g.t + 1; hurtFoe(g, f, d.foeDmg || 2, o.x, o.y, 40, 0.3); }
      return;
    }
    if (K === 'tripwire') {
      if (o.cut) return;
      if (o.rearm > 0) { o.rearm -= DT; return; }
      const who = (!p.down && sameLevel(g, o, p) && !(p.rollT > 0) && inHaz(g, o, p)) || foesIn().length;
      if (!who) return;
      o.rearm = d.rearm || 4; ev(g, 'trapup', { x: o.x, y: o.y, kind: K, id: o.id });
      const [ax, ay, bx, by] = hazEnds(o), len = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / len, uy = (by - ay) / len, sp = d.speed || 130;
      for (let k = 0; k < (d.n || 3); k++) {             // (out of the wall at the wire's first end, along it: a burst, each a little slower)
        const sx = ax - ux * T * 0.4, sy = ay - uy * T * 0.4, v = sp * (1 - k * 0.16);
        g.shots.push({ id: ++g.nid, el: o.el || 0, x: sx, y: sy, vx: ux * v, vy: uy * v, r: 1.1, dmg: d.dmg || 1, life: (len + T) / v + 0.15, kind: 'dart', a: Math.atan2(uy, ux), deflect: false });
      }
      ev(g, 'shot', { x: ax, y: ay, a: Math.atan2(uy, ux), kind: 'dart' });
      return;
    }
    if (K === 'snare') {
      if (o.shut > 0) { o.shut -= DT; return; }
      if (!p.down && sameLevel(g, o, p) && !(p.rollT > 0) && inHaz(g, o, p)) {
        o.shut = d.reset || 6; ev(g, 'trapup', { x: o.x, y: o.y, kind: K, id: o.id }); ev(g, 'thud', { x: o.x, y: o.y });
        hurtPlayer(g, d.dmg || 1, o.x, o.y, 0.05); p.stun = Math.max(p.stun, d.hold || 0.8); p.kvx = p.kvy = 0;
        return;
      }
      const f = foesIn()[0];
      if (f) { o.shut = d.reset || 6; ev(g, 'trapup', { x: o.x, y: o.y, kind: K, id: o.id }); ev(g, 'thud', { x: o.x, y: o.y }); hurtFoe(g, f, d.foeDmg || 2, o.x, o.y, 0, 2.5); f.stun = Math.max(f.stun, 2.5); }
    }
  }
  function trapStep(g, o) {
    const d = o.d;
    if (HAZ[d.kind]) { hazardStep(g, o); return; }
    o.t -= DT;
    if (d.warn && !o.warned && o.t <= d.warn && !o.left) { o.warned = true; ev(g, d.kind === 'train' || d.ghost ? 'trainhorn' : 'rumble', { ghost: !!d.ghost, x: o.x, y: o.y, t: d.warn, near: Math.abs(g.p.y - o.y) < 90 && Math.abs(g.p.x - o.x) < 1400 && sameLevel(g, o, g.p) }); }
    if (o.t > 0) return;
    // a burst (a train is an engine and its cars, a moment apart)
    if (o.left == null) o.left = d.burst || 1;
    o.left--; o.t = o.left > 0 ? d.gap : d.every; const first = o.left === (d.burst || 1) - 1;
    if (o.left <= 0) { o.left = null; o.warned = false; }
    g.shots.push({ id: ++g.nid, el: o.el, x: o.x, y: o.y, vx: d.dir[0] * d.speed, vy: d.dir[1] * d.speed, r: d.r || 3, dmg: d.dmg || 1, life: d.life || 3, kind: d.kind || 'boulder', a: Math.atan2(d.dir[1], d.dir[0]), deflect: false, heavy: d.kind === 'train', lead: first, ghost: !!d.ghost });
    if (!d.warn) ev(g, 'rumble', { x: o.x, y: o.y });
  }
  // mannequins: frozen while you look at them (and the lights are on); otherwise they come for you
  function watched(g, f, F) {
    if (g.lightsT > 0) return false;
    const p = g.p, d = Math.hypot(f.x - p.x, f.y - p.y);
    return d < 120 && Math.abs(angDiff(p.face, Math.atan2(f.y - p.y, f.x - p.x))) < (F.gaze || 1);
  }
  function aiStatue(g, f, F) {
    if (watched(g, f, F) && f.st !== 'lunge') {
      if (!f.frozen) { f.frozen = true; ev(g, 'freeze', { id: f.id, x: f.x, y: f.y }); }
      f.mvx = f.mvy = 0; if (f.st === 'wind' || f.st === 'idle') { f.st = 'move'; f.cd = Math.max(f.cd, 0.25); }
      return;
    }
    f.frozen = false;
    if (f.st === 'idle') f.st = 'move';
    aiBrawler(g, f, F);
  }
  // Mr. Galleria: a mannequin the size of a kiosk. Every few seconds the mall's lights cut out.
  function aiGalleria(g, f, F) {
    f.cyc = (f.cyc == null ? F.dark.every * 0.6 : f.cyc) - DT;
    if (f.cyc <= 0) { f.cyc = F.dark.every + F.dark.time; g.lightsT = F.dark.time; ev(g, 'lightsout', { x: f.x, y: f.y }); bark(g, f, D.text.galleria || ['...'], 0.6); }
    aiStatue(g, f, F);
  }
  function aiBrawler(g, f, F) {
    const p = g.p, dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx);
    switch (f.st) {
      case 'idle': if (sees(g, f, F)) { f.st = 'move'; f.cd = rr(g, F.cd) * 0.6; ev(g, 'alert', { id: f.id, x: f.x, y: f.y }); } else idle(g, f); break;
      case 'move': {
        f.cd -= DT;
        if (d < F.reach + f.r + 2 && f.cd <= 0) { f.st = 'wind'; f.t = F.windup; f.face = a; ev(g, 'tele', { id: f.id, x: f.x, y: f.y }); break; }
        let [mx, my] = seekDir(g, f, p.x, p.y, F.fly), sp = F.speed;
        if (d < F.reach + 9 && f.cd > 0) {
          if (g.rand() < 0.012) f.sd = -f.sd;
          mx = -dy / d * f.sd * 0.85 + dx / d * (d > F.reach + 4 ? 0.3 : -0.25); my = dx / d * f.sd * 0.85 + dy / d * (d > F.reach + 4 ? 0.3 : -0.25); sp *= 0.55;
        }
        walkTo(g, f, mx, my, sp); f.face = turnTo(f.face, a, 10 * DT);
        break;
      }
      case 'wind': f.t -= DT; if (f.t > F.windup * 0.4) f.face = turnTo(f.face, a, 6 * DT); f.mvx = f.mvy = 0;
        if (f.t <= 0) { f.st = 'lunge'; f.t = F.lungeT; f.lx = Math.cos(f.face); f.ly = Math.sin(f.face); f.hitDone = false; ev(g, 'atk', { id: f.id, x: f.x, y: f.y }); }
        break;
      case 'lunge': {
        move(g, f, f.lx * F.lunge * DT, f.ly * F.lunge * DT, F.fly); f.mvx = f.lx * F.lunge; f.mvy = f.ly * F.lunge;
        if (!f.hitDone && Math.hypot(p.x - f.x, p.y - f.y) < f.r + p.r + 1.6) { f.hitDone = true; if (F.dmg) hurtPlayer(g, F.dmg, f.x, f.y); else bark(g, f, D.text.phantom); }
        f.t -= DT; if (f.t <= 0) { f.st = 'rest'; f.t = F.recover; }
        break;
      }
      case 'rest': f.t -= DT; f.mvx = f.mvy = 0; if (f.t <= 0) { f.st = 'move'; f.cd = rr(g, F.cd); } break;
    }
  }
  // a charger (police dogs, debt collectors, reptilian brutes): close in, plant, then a straight run at where you were.
  // Step aside and it runs on; let it hit a wall and it stands there dazed. Up close it swings like anybody.
  function aiCharger(g, f, F) {
    const p = g.p, dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx), CH = F.charge;
    switch (f.st) {
      case 'idle': if (sees(g, f, F)) { f.st = 'move'; f.cd = rr(g, F.cd) * 0.6; ev(g, 'alert', { id: f.id, x: f.x, y: f.y }); } else idle(g, f); break;
      case 'move': {
        f.cd -= DT;
        if (d < F.reach + f.r + 2 && f.cd <= 0) { f.st = 'wind'; f.t = F.windup; f.face = a; ev(g, 'tele', { id: f.id, x: f.x, y: f.y }); break; }
        if (f.cd <= 0 && d > 22 && d < CH.range && sameLevel(g, f, p) && los(g, f.x, f.y, p.x, p.y)) { f.st = 'windC'; f.t = CH.windup; f.face = a; ev(g, 'tele', { id: f.id, x: f.x, y: f.y, big: true }); break; }
        walkTo(g, f, ...seekDir(g, f, p.x, p.y, F.fly), F.speed); f.face = turnTo(f.face, a, 10 * DT);
        break;
      }
      case 'windC': f.t -= DT; f.mvx = f.mvy = 0; if (f.t > CH.windup * 0.35) f.face = turnTo(f.face, a, 5 * DT);
        if (f.t <= 0) { f.st = 'charge'; f.t = CH.time; f.lx = Math.cos(f.face); f.ly = Math.sin(f.face); f.hitDone = false; ev(g, 'charge', { id: f.id, x: f.x, y: f.y }); }
        break;
      case 'charge': {
        const want = CH.speed * DT, m = move(g, f, f.lx * want, f.ly * want, F.fly); f.mvx = f.lx * CH.speed; f.mvy = f.ly * CH.speed; f.walk += want;
        if (!f.hitDone && Math.hypot(p.x - f.x, p.y - f.y) < f.r + p.r + 1.5) { f.hitDone = true; hurtPlayer(g, F.dmg, f.x, f.y, CH.kb || 1.3); f.st = 'rest'; f.t = F.recover; break; }
        if (m.d < want * 0.4) { f.st = 'dazed'; f.t = CH.daze; ev(g, 'thud', { id: f.id, x: f.x, y: f.y }); break; }
        f.t -= DT; if (f.t <= 0) { f.st = 'rest'; f.t = F.recover; }
        break;
      }
      case 'dazed': f.t -= DT; f.mvx = f.mvy = 0; if (f.t <= 0) { f.st = 'move'; f.cd = rr(g, F.cd); } break;
      default: aiBrawler(g, f, F);
    }
  }
  // a bomber (kamikaze drones, alien probes, mines: F.speed 0): it comes for you, beeps, and goes off. Back away while it
  // beeps (or knock it down first). The blast hurts whoever else is standing too close as well.
  function aiBomber(g, f, F) {
    const p = g.p, dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy) || 1, B = F.bomb;
    switch (f.st) {
      case 'idle':
        if (d < F.sight && sameLevel(g, f, p) && (!F.speed || sees(g, f, F))) { f.st = 'move'; if (F.speed) ev(g, 'alert', { id: f.id, x: f.x, y: f.y }); }
        else if (F.speed) idle(g, f); else f.mvx = f.mvy = 0;
        break;
      case 'move':
        if (d < B.trigger && sameLevel(g, f, p)) { f.st = 'wind'; f.t = B.fuse; ev(g, 'tele', { id: f.id, x: f.x, y: f.y, big: true }); bark(g, f, D.text.eg_beep || ['BEEP.']); break; }
        if (F.speed) { walkTo(g, f, ...seekDir(g, f, p.x, p.y, F.fly), F.speed); f.face = Math.atan2(dy, dx); }
        else { f.mvx = f.mvy = 0; if (d > F.sight * 1.5) f.st = 'idle'; }
        break;
      case 'wind': f.t -= DT; f.mvx = f.mvy = 0; if (f.t <= 0) blast(g, f, B); break;
      default: f.st = 'move';
    }
  }
  function blast(g, f, B) {
    const p = g.p;
    ev(g, 'slam', { id: f.id, x: f.x, y: f.y, r: B.r });
    if (Math.hypot(p.x - f.x, p.y - f.y) < B.r + p.r && sameLevel(g, f, p)) hurtPlayer(g, B.dmg || 1, f.x, f.y, 1.4);
    f.alive = false;   // (so it does not catch itself in its own blast)
    for (const o of g.foes) if (o !== f && o.alive && !o.boss && o.ai !== 'relay' && Math.hypot(o.x - f.x, o.y - f.y) < B.r + o.r) hurtFoe(g, o, B.foeDmg || 2, f.x, f.y, 80, 0.3);
    f.alive = true; killFoe(g, f);
  }
  // support (medic drones, tall greys): stays out of your reach, behind whoever is hurt, and patches them up every few
  // seconds. It does not fight. Put it down first.
  function aiSupport(g, f, F) {
    const p = g.p, dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy) || 1, Hh = F.heal;
    f.bob = (f.bob || 0) + DT;
    if (f.st === 'idle') { if (sees(g, f, F)) { f.st = 'move'; f.cd = Hh.every * 0.6; ev(g, 'alert', { id: f.id, x: f.x, y: f.y }); } else { idle(g, f); return; } }
    if (f.st !== 'move') f.st = 'move';
    f.cd -= DT;
    const mates = g.foes.filter(o => o !== f && o.alive && !o.boss && o.ai !== 'relay' && o.ai !== 'support' && o.ai !== 'bomber' && o.room === f.room && Math.hypot(o.x - f.x, o.y - f.y) < 90);
    const hurt = mates.filter(o => o.hp < o.maxHp).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0] || mates[0];
    let tx = f.x, ty = f.y;
    if (d < F.near) { tx = f.x - dx / d * 20; ty = f.y - dy / d * 20; }                                 // (too close to you: back off)
    else if (hurt) { const a2 = Math.atan2(hurt.y - p.y, hurt.x - p.x); tx = hurt.x + Math.cos(a2) * 9; ty = hurt.y + Math.sin(a2) * 9; }   // (behind the one it is patching)
    const ex = tx - f.x, ey = ty - f.y, el = Math.hypot(ex, ey);
    if (el > 2) walkTo(g, f, ex / el, ey / el, F.speed * Math.min(1, el / 8)); else f.mvx = f.mvy = 0;
    f.face = Math.atan2(dy, dx);
    if (f.cd <= 0) {
      f.cd = Hh.every; let n = 0;
      for (const o of mates) if (o.hp < o.maxHp && Math.hypot(o.x - f.x, o.y - f.y) < Hh.r) { o.hp = Math.min(o.maxHp, o.hp + Hh.n); n++; ev(g, 'summon', { x: o.x, y: o.y }); }
      if (n) bark(g, f, D.text[F.talkHeal || 'eg_heal'] || ['+']);
    }
  }
  // a blinker (flickering greys, chameleons): every few seconds it is gone, and then it is behind you, already winding up.
  // Watch for the shimmer and turn round.
  function aiBlinker(g, f, F) {
    const p = g.p, d = Math.hypot(p.x - f.x, p.y - f.y), B = F.blink;
    if (f.st === 'move') {
      f.blT = (f.blT == null ? B.every * 0.6 : f.blT) - DT;
      if (f.blT <= 0 && d < B.range && d > 18 && sameLevel(g, f, p)) {
        f.blT = B.every;
        for (const off of [Math.PI, Math.PI * 0.6, -Math.PI * 0.6, Math.PI * 0.35, -Math.PI * 0.35]) {
          const a = p.face + off, x = p.x + Math.cos(a) * B.dist, y = p.y + Math.sin(a) * B.dist, t = tileOf(g, x, y);
          if (t < 0 || g.block[t] || (f.room != null && roomAt(g, x, y) !== f.room) || !los(g, p.x, p.y, x, y)) continue;
          const el = zPlace(g, x, y); if (Math.abs(el - (p.el || 0)) > 4) continue;
          ev(g, 'vanish', { x: f.x, y: f.y }); f.x = x; f.y = y; f.el = el; f.kvx = f.kvy = 0; ev(g, 'summon', { x, y });
          f.st = 'wind'; f.t = F.windup + 0.15; f.face = Math.atan2(p.y - y, p.x - x); ev(g, 'tele', { id: f.id, x, y });
          return;
        }
      }
    }
    aiBrawler(g, f, F);
  }
  function aiDisguised(g, f, F) {
    const p = g.p, dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy) || 1;
    if (d < F.sight || (g.mc.rooms.length && f.room === g.room)) {
      if (d > F.creep) walkTo(g, f, ...seekDir(g, f, p.x, p.y), F.speed * 0.42);
      else { f.mvx = f.mvy = 0; f.face = turnTo(f.face, Math.atan2(dy, dx), 6 * DT); }
      if (f.barkT <= 0) { f.barkT = 3 + g.rand() * 4; bark(g, f, D.text.disguised, 0.7); }
      const away = Math.abs(angDiff(p.face, Math.atan2(f.y - p.y, f.x - p.x))) > F.behind;
      if (d < F.revealR && away) reveal(g, f, true);
    } else idle(g, f);
  }
  function aiShooter(g, f, F) {
    const p = g.p, dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx);
    switch (f.st) {
      case 'idle': if (sees(g, f, F)) { f.st = 'move'; f.cd = 0.6; ev(g, 'alert', { id: f.id, x: f.x, y: f.y }); } else idle(g, f); break;
      case 'move': {
        f.cd -= DT;
        const seen = los(g, f.x, f.y, p.x, p.y);
        if (d < F.reach + f.r + 3 && f.cd <= 0) { f.st = 'wind'; f.t = 0.45; f.face = a; ev(g, 'tele', { id: f.id, x: f.x, y: f.y }); break; }
        if (seen && d < F.range && f.cd <= 0) { f.st = 'aim'; f.t = F.windup; f.aimA = a; ev(g, 'aim', { id: f.id, x: f.x, y: f.y }); break; }
        let mx, my, sp = F.speed;
        if (!seen || d > F.far) [mx, my] = seekDir(g, f, p.x, p.y);
        else if (d < F.near) { mx = -dx / d; my = -dy / d; }
        else { if (g.rand() < 0.01) f.sd = -f.sd; mx = -dy / d * f.sd; my = dx / d * f.sd; sp *= 0.6; }
        walkTo(g, f, mx, my, sp); f.face = a;
        break;
      }
      case 'aim': f.t -= DT; f.mvx = f.mvy = 0; if (f.t > F.windup * 0.3) f.aimA = turnTo(f.aimA, a, 3.5 * DT); f.face = f.aimA;
        if (f.t <= 0) { if (F.spread) for (let i = 1; i < F.spread[0]; i++) shoot(g, f, f.aimA + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * F.spread[1], 'dart', F.dart, F.dartR, F.dmg, F.range / F.dart);   // (a fan: the middle one goes where it aimed)
          shoot(g, f, f.aimA, 'dart', F.dart, F.dartR, F.dmg, F.range / F.dart); ev(g, 'shot', { x: f.x, y: f.y, a: f.aimA, kind: 'dart' }); f.st = 'move'; f.cd = rr(g, F.cd); }
        break;
      case 'wind': f.t -= DT; f.mvx = f.mvy = 0; if (f.t <= 0) { f.st = 'lunge'; f.t = 0.15; f.lx = Math.cos(f.face); f.ly = Math.sin(f.face); f.hitDone = false; ev(g, 'atk', { id: f.id, x: f.x, y: f.y }); } break;
      case 'lunge': move(g, f, f.lx * 60 * DT, f.ly * 60 * DT); if (!f.hitDone && Math.hypot(p.x - f.x, p.y - f.y) < f.r + p.r + 2.4) { f.hitDone = true; hurtPlayer(g, 1, f.x, f.y); }
        f.t -= DT; if (f.t <= 0) { f.st = 'rest'; f.t = 0.5; } break;
      case 'rest': f.t -= DT; if (f.t <= 0) { f.st = 'move'; f.cd = rr(g, F.cd) * 0.6; } break;
    }
  }
  function aiFloater(g, f, F) {
    const p = g.p, dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy) || 1;
    f.bob = (f.bob || 0) + DT;
    switch (f.st) {
      case 'idle': if (d < F.sight) { f.st = 'move'; f.cd = rr(g, F.cd) * 0.5; } else idle(g, f); break;
      case 'move': {
        f.cd -= DT;
        if (f.cd <= 0 && d < F.sight) { f.st = 'wind'; f.t = F.windup; ev(g, 'tele', { id: f.id, x: f.x, y: f.y, tv: true }); break; }
        const ta = Math.atan2(f.y - p.y, f.x - p.x) + 0.6 * DT * f.sd * 6, tx = p.x + Math.cos(ta) * F.orbit, ty = p.y + Math.sin(ta) * F.orbit;
        const ex = tx - f.x, ey = ty - f.y, el = Math.hypot(ex, ey) || 1;
        walkTo(g, f, ex / el, ey / el, F.speed * Math.min(1, el / 6)); f.face = Math.atan2(dy, dx);
        break;
      }
      case 'wind': f.t -= DT; f.mvx = f.mvy = 0;
        if (f.t <= 0) { g.rings.push(Object.assign({ id: ++g.nid, el: f.el, x: f.x, y: f.y, r: 2, vr: F.ring.vr, max: F.ring.max, th: F.ring.th, dmg: F.dmg, hit: false, kind: 'static' }, F.ring.gap ? { gapA: g.rand() * TAU, gapW: F.ring.gap } : {})); ev(g, 'ring', { x: f.x, y: f.y, kind: 'static' }); f.st = 'move'; f.cd = rr(g, F.cd); }
        break;
    }
  }
  // Big Dale: riot shield in front. Bait the charge into a wall (dazed) or flash him.
  function aiDale(g, f, F) {
    const p = g.p, dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx), CH = F.charge, TZ = F.taser;
    if ((f.poise || 0) >= F.poise && f.st === 'dazed') {                 // enough: shield back up, shove you away
      f.poise = 0; f.st = 'rest'; f.t = F.recover; f.face = a; ev(g, 'slam', { id: f.id, x: f.x, y: f.y, r: 12 }); bark(g, f, D.text.dale, 0.5);
      if (d < 14) { p.kvx = dx / d * 90; p.kvy = dy / d * 90; p.stun = 0.2; }
    }
    switch (f.st) {
      case 'idle': if (g.room === f.room) { f.st = 'walk'; f.cd = 1.2; ev(g, 'boss', { id: f.id, name: f.name }); bark(g, f, D.text.dale); } break;
      case 'walk': {
        f.cd -= DT; f.face = turnTo(f.face, a, F.turn * DT);
        if (d > 13) walkTo(g, f, ...seekDir(g, f, p.x, p.y), F.speed); else { f.mvx = f.mvy = 0; }
        f.face = turnTo(f.face, a, F.turn * DT);
        if (f.cd <= 0) {
          if (d > 22 || g.rand() < 0.5) { f.st = 'windC'; f.t = CH.windup; } else { f.st = 'windT'; f.t = TZ.windup; }
          ev(g, 'tele', { id: f.id, x: f.x, y: f.y, big: true });
        }
        break;
      }
      case 'windC': f.t -= DT; f.mvx = f.mvy = 0; if (f.t > 0.22) f.face = turnTo(f.face, a, 5 * DT);
        if (f.t <= 0) { f.st = 'charge'; f.t = CH.time; f.lx = Math.cos(f.face); f.ly = Math.sin(f.face); f.hitDone = false; ev(g, 'charge', { id: f.id, x: f.x, y: f.y }); }
        break;
      case 'charge': {
        const want = CH.speed * DT, m = move(g, f, f.lx * want, f.ly * want); f.mvx = f.lx * CH.speed; f.mvy = f.ly * CH.speed; f.walk += want;
        if (!f.hitDone && Math.hypot(p.x - f.x, p.y - f.y) < f.r + p.r + 1.5) { f.hitDone = true; hurtPlayer(g, CH.dmg, f.x, f.y, 1.5); f.st = 'rest'; f.t = F.recover; break; }
        if (m.d < want * 0.4) { f.st = 'dazed'; f.t = CH.daze; ev(g, 'thud', { id: f.id, x: f.x, y: f.y }); bark(g, f, D.text.dale, 0.6); break; }
        f.t -= DT; if (f.t <= 0) { f.st = 'rest'; f.t = F.recover; }
        break;
      }
      case 'windT': f.t -= DT; f.mvx = f.mvy = 0; f.face = turnTo(f.face, a, 3 * DT);
        if (f.t <= 0) { for (let i = 0; i < TZ.n; i++) shoot(g, f, f.face + (i - (TZ.n - 1) / 2) * TZ.spread, 'dart', TZ.speed, 1.1, TZ.dmg, 0.9); ev(g, 'shot', { x: f.x, y: f.y, a: f.face, kind: 'dart' }); f.st = 'rest'; f.t = F.recover; }
        break;
      case 'dazed': f.t -= DT; f.mvx = f.mvy = 0; if (f.t <= 0) { f.st = 'walk'; f.cd = rr(g, F.cd); } break;
      case 'rest': f.t -= DT; f.mvx = f.mvy = 0; f.face = turnTo(f.face, a, F.turn * DT); if (f.t <= 0) { f.st = 'walk'; f.cd = rr(g, F.cd); } break;
    }
  }
  // Rex Varnish: news anchor (1), true form (2), hides in the transmitter core (3) until its 3 relays break.
  const coreOf = g => g.objs.find(o => o.k === 'prop' && o.kind === 'core');
  const relays = g => g.foes.filter(f => f.ai === 'relay');
  function armRelays(g, on) { for (const r of relays(g)) { r.armed = on; if (on) { r.alive = true; r.hp = r.maxHp; } } }
  function aiRex(g, f, F) {
    const p = g.p, dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx);
    const ph = f.hp > F.phases[0] ? 1 : f.hp > F.phases[1] ? 2 : 3;
    f.sumT = (f.sumT == null ? 4 : f.sumT) - DT;
    if (ph !== f.phase && f.st !== 'idle') {
      f.phase = ph; f.st = 'transform'; f.t = F.transform; f.inv = true; f.beam = null; f.mvx = f.mvy = 0;
      ev(g, 'phase', { id: f.id, n: ph, x: f.x, y: f.y }); bark(g, f, ph === 2 ? D.text.rex2 : D.text.rex3);
      return;
    }
    if ((f.poise || 0) >= F.poise && (f.st === 'walk' || f.st === 'rest' || f.st === 'wind' || f.st === 'stunned')) {
      f.poise = 0; f.st = 'break'; f.t = F.breakT; f.inv = true; f.beamA = null; f.mvx = f.mvy = 0;
      ev(g, 'tvbreak', { id: f.id, x: f.x, y: f.y }); bark(g, f, D.text.rexBreak, 1);
      return;
    }
    switch (f.st) {
      case 'break': {
        f.t -= DT; if (f.t > 0) return;
        const r = roomById(g, f.room); let best = null, bd = -1;
        for (let k = 0; k < 14; k++) { const x = (r.x0 + 1.5 + g.rand() * (r.x1 - r.x0 - 2)) * T, y = (r.y0 + 1.5 + g.rand() * (r.y1 - r.y0 - 2)) * T, ti = tileOf(g, x, y); if (ti < 0 || g.block[ti] || g.pblock[ti]) continue; const dd = Math.hypot(x - p.x, y - p.y); if (dd > bd) { bd = dd; best = [x, y]; } }
        if (best) { f.x = best[0]; f.y = best[1]; }
        f.inv = false; f.st = 'walk'; f.cd = 0.5; if (f.phase === 3) f.fightT = Math.max(f.fightT || 0, F.core.fight * 0.6);
        ev(g, 'tvback', { id: f.id, x: f.x, y: f.y });
        return;
      }
      case 'idle': if (g.room === f.room) { f.st = 'walk'; f.cd = 1.4; ev(g, 'boss', { id: f.id, name: f.name }); bark(g, f, D.text.rex1); } return;
      case 'transform': f.t -= DT; if (f.t <= 0) { f.inv = false; if (f.phase === 3) f.st = 'toCore'; else { f.st = 'walk'; f.cd = 0.7; } } return;
      case 'toCore': { const c = coreOf(g); f.x = c.x; f.y = c.y; f.inv = true; f.st = 'core'; f.pulseT = 0.9; f.cd = 2; armRelays(g, true); ev(g, 'core', { id: f.id, x: f.x, y: f.y }); return; }
      case 'core': {
        f.mvx = f.mvy = 0; f.pulseT -= DT;
        if (f.pulseT <= 0) { const R = F.core.ring; f.pulseT = F.core.pulse; g.rings.push({ id: ++g.nid, el: f.el, x: f.x, y: f.y, r: 8, vr: R.vr, max: R.max, th: R.th, dmg: F.core.dmg, hit: false, kind: 'hum', gapA: g.rand() * TAU, gapW: R.gap }); ev(g, 'ring', { x: f.x, y: f.y, kind: 'hum' }); }
        f.cd -= DT; if (f.cd <= 0) { f.cd = 2.8; cards(g, f, F, a, 3); }
        if (relays(g).every(r => !r.alive)) { const c = coreOf(g); f.inv = false; f.x = c.x; f.y = c.y + c.h / 2 + f.r + 2; f.st = 'stunned'; f.t = F.core.stunned; armRelays(g, false); ev(g, 'knocked', { id: f.id, x: f.x, y: f.y }); bark(g, f, D.text.rex3); }
        return;
      }
      case 'stunned': f.t -= DT; f.mvx = f.mvy = 0; if (f.t <= 0) { f.st = 'walk'; f.fightT = F.core.fight; f.cd = 0.6; } return;
      case 'walk': {
        if (f.phase === 3) { f.fightT -= DT; if (f.fightT <= 0) { f.st = 'toCore'; return; } }
        f.cd -= DT;
        const want = f.phase === 1 ? 30 : 13; let mx, my;
        if (d > want + 6) [mx, my] = seekDir(g, f, p.x, p.y); else if (d < want - 6) { mx = -dx / d; my = -dy / d; } else { if (g.rand() < 0.012) f.sd = -f.sd; mx = -dy / d * f.sd; my = dx / d * f.sd; }
        walkTo(g, f, mx, my, F.speed * (f.phase === 1 ? 0.8 : 1.15)); f.face = a;
        if (f.cd <= 0) rexChoose(g, f, F, d);
        return;
      }
      case 'wind': f.t -= DT; f.mvx = f.mvy = 0; if (f.t > f.lock) f.face = turnTo(f.face, a, 5 * DT); if (f.t <= 0) rexDo(g, f, F); return;
      case 'beam': {
        const B = F.beam; f.t -= DT; f.beamA = f.b0 + f.bdir * B.sweep * (1 - Math.max(0, f.t) / B.time);
        const ex = Math.cos(f.beamA), ey = Math.sin(f.beamA), u = clamp((p.x - f.x) * ex + (p.y - f.y) * ey, 0, B.len);
        if (Math.hypot(f.x + ex * u - p.x, f.y + ey * u - p.y) < B.w + p.r * 0.6) hurtPlayer(g, B.dmg, f.x + ex * u, f.y + ey * u);
        if (f.t <= 0) { f.beamA = null; f.st = 'rest'; f.t = 0.6; }
        return;
      }
      case 'dash': {
        const want = f.dsp * DT, m = move(g, f, f.lx * want, f.ly * want); f.mvx = f.lx * f.dsp; f.mvy = f.ly * f.dsp; f.walk += want;
        if (!f.hitDone && Math.hypot(p.x - f.x, p.y - f.y) < f.r + p.r + 1.5) { f.hitDone = true; hurtPlayer(g, f.ddmg, f.x, f.y, 1.3); }
        f.t -= DT;
        if (f.t <= 0 || m.d < want * 0.3) {
          if (f.combo > 1) { f.combo--; f.st = 'wind'; f.atk = 'lunge'; f.t = 0.28; f.lock = 0.08; ev(g, 'tele', { id: f.id, x: f.x, y: f.y }); }
          else { f.st = 'rest'; f.t = 0.55; }
        }
        return;
      }
      case 'rest': f.t -= DT; f.mvx = f.mvy = 0; if (f.t <= 0) { f.st = 'walk'; f.cd = f.phase === 1 ? 0.9 + g.rand() * 0.6 : 0.5 + g.rand() * 0.5; } return;
    }
  }
  function rexChoose(g, f, F, d) {
    const u = g.rand(), tv = g.foes.filter(o => o.alive && o.type === 'tvhead' && o.room === f.room).length;
    let atk;
    if (f.phase === 1) atk = u < 0.4 ? 'cards' : (u < 0.72 && d > 14) ? 'beam' : 'slide';
    else if (f.sumT <= 0 && tv < F.summon.max) atk = 'summon';
    else atk = (d < F.tail.r + 4 && u < 0.45) ? 'tail' : u < 0.75 ? 'lunge' : 'cards';
    f.atk = atk; f.st = 'wind';
    const W = { cards: F.cards.windup, beam: F.beam.windup, slide: F.slide.windup, lunge: F.lunge.windup, tail: F.tail.windup, summon: 0.5 }[atk];
    f.t = W; f.lock = W * 0.3; if (atk === 'lunge') f.combo = F.lunge.n;
    if (atk === 'beam') { f.bdir = g.rand() < 0.5 ? 1 : -1; }
    ev(g, 'tele', { id: f.id, x: f.x, y: f.y, atk, big: atk === 'tail' || atk === 'beam' });
    if (g.rand() < 0.3) bark(g, f, f.phase === 1 ? D.text.rex1 : D.text.rex2);
  }
  function cards(g, f, F, a, n) {
    const C2 = F.cards; n = n || C2.n;
    for (let i = 0; i < n; i++) shoot(g, f, a + (n > 1 ? (i / (n - 1) - 0.5) * C2.spread : 0), 'card', C2.speed, 1.3, C2.dmg, 1.4);
    ev(g, 'shot', { x: f.x, y: f.y, a, kind: 'card' });
  }
  function rexDo(g, f, F) {
    const a = f.face;
    switch (f.atk) {
      case 'cards': cards(g, f, F, a); f.st = 'rest'; f.t = 0.5; break;
      case 'beam': f.st = 'beam'; f.t = F.beam.time; f.b0 = a - f.bdir * F.beam.sweep / 2; f.beamA = f.b0; ev(g, 'beam', { id: f.id, x: f.x, y: f.y }); break;
      case 'slide': f.st = 'dash'; f.t = F.slide.time; f.dsp = F.slide.speed; f.ddmg = F.slide.dmg; f.lx = Math.cos(a); f.ly = Math.sin(a); f.hitDone = false; f.combo = 0; ev(g, 'atk', { id: f.id, x: f.x, y: f.y }); break;
      case 'lunge': f.st = 'dash'; f.t = F.lunge.time; f.dsp = F.lunge.speed; f.ddmg = F.lunge.dmg; f.lx = Math.cos(a); f.ly = Math.sin(a); f.hitDone = false; ev(g, 'atk', { id: f.id, x: f.x, y: f.y }); break;
      case 'tail': {
        const p = g.p; ev(g, 'slam', { id: f.id, x: f.x, y: f.y, r: F.tail.r });
        if (Math.hypot(p.x - f.x, p.y - f.y) < F.tail.r + p.r * 0.5) hurtPlayer(g, F.tail.dmg, f.x, f.y, 1.4);
        f.st = 'rest'; f.t = 0.7; break;
      }
      case 'summon': {
        const r = roomById(g, f.room); let n = 0;
        for (let k = 0; k < 12 && n < 2; k++) {
          const x = (r.x0 + 1 + g.rand() * (r.x1 - r.x0 - 1)) * T, y = (r.y0 + 1 + g.rand() * (r.y1 - r.y0 - 1)) * T;
          const ti = tileOf(g, x, y);
          if (Math.hypot(x - g.p.x, y - g.p.y) < 26 || ti < 0 || g.block[ti] || g.pblock[ti]) continue;
          const tv = mkFoe(g, { type: 'tvhead' }, 'sum' + g.tick + '_' + n, null, x, y); tv.st = 'move'; tv.cd = 1.5; tv.room = f.room; g.foes.push(tv); n++;
          ev(g, 'summon', { x, y });
        }
        f.sumT = F.summon.every; f.st = 'rest'; f.t = 0.5; break;
      }
    }
  }

  function separate(g) {
    const fs = g.foes, p = g.p;
    for (let i = 0; i < fs.length; i++) {
      const a = fs[i]; if (!a.alive || a.ai === 'relay') continue;
      for (let j = i + 1; j < fs.length; j++) {
        const b = fs[j]; if (!b.alive || b.ai === 'relay') continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = a.r + b.r;
        if (d < m && d > 1e-6) { const k = (m - d) / 2 / d; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; }
      }
      if (p.down || a.inv && a.st === 'core' || !sameLevel(g, a, p)) continue;
      const dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy), m = a.r + p.r;
      if (d < m && d > 1e-6) { const k = (m - d) / d, wp = a.boss ? 1 : 0.5; p.x += dx * k * wp; p.y += dy * k * wp; a.x -= dx * k * (1 - wp); a.y -= dy * k * (1 - wp); collide(g, p); }
    }
  }
  function shotsStep(g) {
    const p = g.p;
    for (const s of g.shots) {
      if (s.dead) continue;
      s.x += s.vx * DT; s.y += s.vy * DT; s.life -= DT;
      const i = tileOf(g, s.x, s.y);
      if (s.ghost) {                                     // a ghost train: nothing stops it, and it does not hurt. It just goes through.
        if (s.life <= 0 || i < 0) { s.dead = true; continue; }
        if (!p.down && sameLevel(g, s, p) && Math.abs(p.x - s.x) < s.r + 5 && Math.abs(p.y - s.y) < s.r + p.r && g.t - (g.ghostAt == null ? -99 : g.ghostAt) > 5) {
          g.ghostAt = g.t; ev(g, 'ghosted', { x: p.x, y: p.y });
          if (!g.st.flags.ghosted) { apply(g, { set: 'ghosted', obs: 3 }); ev(g, 'msg', { text: (D.text || {}).ghosted || 'It went through you.', big: true }); }
        }
        continue;
      }
      if (s.life <= 0 || i < 0 || (g.block[i] && !OVER[g.grid[i]])) { s.dead = true; ev(g, 'fizzle', { x: s.x, y: s.y, kind: s.kind }); continue; }
      if (s.friendly) {
        for (const f of g.foes) if (f.alive && f.ai !== 'phantom' && Math.hypot(f.x - s.x, f.y - s.y) < s.r + f.r) { hurtFoe(g, f, s.dmg, s.x - s.vx * 0.05, s.y - s.vy * 0.05, 50, 0.4); s.dead = true; break; }
        continue;
      }
      if (!sameLevel(g, s, p)) continue;
      if (!p.down && Math.hypot(p.x - s.x, p.y - s.y) < s.r + p.r + 1.5) {
        const W = weaponOf(g);
        if (W.block && !s.heavy && p.charging && p.swingT <= 0 && p.rollT <= 0 && Math.abs(angDiff(p.face, Math.atan2(s.y - p.y, s.x - p.x))) < 1.25) { s.dead = true; ev(g, 'block', { x: s.x, y: s.y }); continue; }
      }
      if (!p.down && Math.hypot(p.x - s.x, p.y - s.y) < s.r + p.r) { if (s.heavy) hurtPlayer(g, s.dmg, p.x, p.y > s.y ? s.y - 6 : s.y + 6); else if (hurtPlayer(g, s.dmg, s.x - s.vx, s.y - s.vy)) s.dead = true; }
    }
    g.shots = g.shots.filter(s => !s.dead);
    for (const r of g.rings) {
      r.r += r.vr * DT;
      const inGap = r.gapW && Math.abs(angDiff(r.gapA, Math.atan2(p.y - r.y, p.x - r.x))) < r.gapW / 2;
      if (!r.hit && !p.down && !inGap && sameLevel(g, r, p) && Math.abs(Math.hypot(p.x - r.x, p.y - r.y) - r.r) < r.th + p.r * 0.5) { if (hurtPlayer(g, r.dmg, r.x, r.y)) r.hit = true; }
    }
    g.rings = g.rings.filter(r => r.r < r.max);
  }
  function pickupsStep(g) {
    const p = g.p, s = g.st;
    for (const k of g.pickups) {
      k.t += DT; k.vz -= 160 * DT; k.z = Math.max(0, k.z + k.vz * DT); if (k.z === 0) k.vz = Math.abs(k.vz) > 20 ? -k.vz * 0.4 : 0;
      const kf = Math.exp(-5 * DT); move(g, Object.assign(k, { r: 1.2 }), k.vx * DT, k.vy * DT); k.vx *= kf; k.vy *= kf;
      if (k.t < 0.3 || p.down || !sameLevel(g, k, p)) continue;
      if (Math.hypot(p.x - k.x, p.y - k.y) < p.r + 3) {
        k.dead = true;
        if (k.kind === 'coin') { s.coins += k.n; ev(g, 'coin', { x: k.x, y: k.y, n: k.n }); }
        else if (k.kind === 'heart') heal(g, k.n);
        else if (k.kind === 'heartc') give(g, 'heartc');
        else if (k.kind === 'ammo') { s.items.ammo = (s.items.ammo || 0) + k.n; ev(g, 'ammo', { x: k.x, y: k.y, n: k.n }); }
        else if (k.kind === 'item' && k.id) give(g, k.id);
      }
    }
    g.pickups = g.pickups.filter(k => !k.dead);
  }
  // a security door (a shutter with `lock`: the room it guards) stands open until that room's people spot you; then the
  // place locks itself down until they are all down or the alarm box is smashed (both set the room's `when` flag)
  function lockdown(g, rid) {
    if (g.locked[rid]) return true;
    if (g.room !== rid || !g.foes.some(f => f.alive && f.room === rid && f.st !== 'idle' && f.ai !== 'phantom' && f.ai !== 'relay' && !calmNow(g, f))) return false;
    g.locked[rid] = true; ev(g, 'lockdown', { room: rid }); return true;
  }
  function doorWants(g, o) {
    let open = (o.kind === 'lock' || o.kind === 'biglock') ? g.st.persist[o.key] === 'open' : cond(g, o.d.when) || (!!o.d.lock && !lockdown(g, o.d.lock));
    if (o.d.trap && g.room === o.d.trap && g.foes.some(f => f.alive && f.boss && f.room === o.d.trap)) open = false;
    return open;
  }
  function doorsStep(g) {
    let changed = false; const pt = tileOf(g, g.p.x, g.p.y);
    for (const o of g.objs) {
      if (o.k !== 'door') continue;
      const want = doorWants(g, o);
      if (want === o.open) continue;
      if (!want && o.tiles.includes(pt)) continue;
      o.open = want; changed = true; ev(g, 'door', { x: o.x, y: o.y, open: want, kind: o.kind });
    }
    if (changed) rebuildBlock(g);
  }
  function sensorsStep(g) {
    const groups = {};
    for (const o of g.objs) { if (o.k !== 'sensor') continue; if (o.lit > 0 && o.lit < 1e8) o.lit -= DT; (groups[o.group] = groups[o.group] || []).push(o); }
    for (const k in groups) {
      const flag = k + '_open';
      if (g.st.flags[flag]) continue;
      if (groups[k].every(o => o.lit > 0)) { for (const o of groups[k]) o.lit = 1e9; setFlag(g, flag); ev(g, 'solved', { group: k }); }
    }
  }
  function roomClear(g) {
    if (!g.room) return;
    const r = roomById(g, g.room); if (!r || !r.clear || g.st.flags[r.clear]) return;
    if (g.foes.some(f => f.alive && f.room === r.id && f.ai !== 'phantom' && f.ai !== 'relay' && !f.F.noClear)) return;
    setFlag(g, r.clear); ev(g, 'clear', { room: r.id });
  }
  function hallucinate(g) {
    const H = O.hallucinate;
    if (g.st.obs < O.high || g.mapId === 'home' || g.mapId === 'shop' || g.mc.M.peaceful || g.p.down) return;
    g.hallT -= DT; if (g.hallT > 0) return;
    g.hallT = rr(g, H.every);
    if (g.foes.filter(f => f.alive && f.ai === 'phantom').length >= H.max) return;
    for (let k = 0; k < 10; k++) {
      const a = g.rand() * TAU, r = H.minR + g.rand() * (H.maxR - H.minR), x = g.p.x + Math.cos(a) * r, y = g.p.y + Math.sin(a) * r, i = tileOf(g, x, y);
      if (i < 0 || g.block[i] || g.pblock[i]) continue;
      if (g.mc.rooms.length && roomAt(g, x, y) !== g.room) continue;
      const f = mkFoe(g, { type: 'phantom' }, 'ph' + g.tick, null, x, y); f.st = 'move'; f.alert = true; g.foes.push(f);
      ev(g, 'phantom', { x, y }); return;
    }
  }

  // ------------------------------------------------------------------ the step
  function step(g, cmd) {
    g.events.length = 0; g.tick++; g.t += DT; g.st.time += DT; if (g.wakeT > 0) g.wakeT -= DT;
    if (g.lightsT > 0) g.lightsT -= DT;
    const p = g.p;
    if (!p.down) playerStep(g, cmd || NONE);
    if (tileOf(g, p.x, p.y) !== g.flowTile || g.tick % 30 === 0) computeFlow(g);
    const far = g.mc.M.outdoor ? 260 : 1e9;
    for (const f of g.foes) if (f.alive && (f.boss || Math.abs(f.x - p.x) + Math.abs(f.y - p.y) < far)) { foeStep(g, f); keepInRoom(g, f); }
    for (const o of g.objs) if (o.k === 'trap' && (o.room == null || o.room === g.room) && !p.down) trapStep(g, o);
    doseStep(g);
    pushesStep(g);
    if (g.shows.length && g.tick % 15 === 0) for (const o of g.shows) o.live = cond(g, o.d.show);
    separate(g); shotsStep(g); pickupsStep(g); doorsStep(g); sensorsStep(g); camsStep(g); clockStep(g); roomClear(g); hallucinate(g); sightings(g); hits(g); deaths(g);
    if (p.drunkT > 0) p.drunkT -= DT;
    g.foes = g.foes.filter(f => f.alive || f.ai === 'relay');
  }

  // ------------------------------------------------------------------ save / load / misc
  function save(g) { g.st.hp = g.p.hp; return JSON.stringify({ v: 1, st: g.st, x: g.p.x, y: g.p.y, face: g.p.face }); }
  function load(json, seed) {
    const s = JSON.parse(json); if (!s || s.v !== 1) return null;
    const fix = m => m === 'street' ? 'avalon' : m;
    s.st.map = fix(s.st.map); if (s.st.check) s.st.check.map = fix(s.st.check.map);
    for (const k of Object.keys(s.st.persist || {})) if (k.startsWith('street/')) { s.st.persist['avalon/' + k.slice(7)] = s.st.persist[k]; delete s.st.persist[k]; }
    const g = newGame(seed || 1, { st: s.st, map: s.st.map, at: { x: s.x, y: s.y, face: s.face }, hp: s.st.hp });
    return g;
  }
  // ---- the clock. Minutes since midnight. It stands still on the first night (the story starts at 2:07 a.m.); from the
  // first morning on it runs: a whole day takes ten minutes. nightK is 0 at noon and 1 at midnight, with a dawn and a dusk.
  const CLOCK_RATE = 2.4;
  const clockOf = g => g.st.clock == null ? (g.st.flags.day ? 600 : 127) : g.st.clock;
  const nightK = g => { if (!g.st.flags.day) return 1; const h = clockOf(g) / 60; return clamp(1 - clamp((h - 5) / 2, 0, 1) + clamp((h - 18.5) / 2.5, 0, 1), 0, 1); };
  const isNight = g => nightK(g) > 0.5;
  function clockStep(g) { if (g.st.flags.day) g.st.clock = (clockOf(g) + DT * CLOCK_RATE) % 1440; }
  function darkness(g) {
    const M = g.mc.M;
    let d = M.dayDark != null ? M.dayDark + ((M.dark || 0) - M.dayDark) * nightK(g) : M.dark || 0;
    const r = g.room && roomById(g, g.room); if (r && r.dark != null) d = r.dark;
    if (M.power && cond(g, M.power.when)) d = Math.min(d, M.power.dark);
    if (g.lightsT > 0) d = Math.max(d, 0.93);
    return d;
  }
  function hash(g) {
    let h = 2166136261 >>> 0;
    const mix = v => { h ^= (Math.round(v * 100) | 0); h = Math.imul(h, 16777619) >>> 0; };
    mix(g.tick); mix(g.p.x); mix(g.p.y); mix(g.p.hp); mix(g.st.coins); mix(g.st.obs);
    for (const f of g.foes) { mix(f.x); mix(f.y); mix(f.hp); }
    return h;
  }

  root.Game = {
    NONE, rng32, newGame, step, enter, cond, target, label, choose, keypad, picked, connect, threads, posts, readThread, takeClue,
    journal, questions, hint, places, travel, morning, revive, save, load, darkness, hash, seesTrue, obsLevel, roomById, roomAt, tileOf, charAt,
    actable, hasWeapon, fistsOk, hold, compiled, SOLID, los, calmNow, maskTarget, camAngle, camOn, mirrorState, hack, clockOf, nightK, isNight, feed, postTheory, objective, stepRef, walkLeg, killFoe, surfAt, zPlace, rampZ, STEP, sameLevel, move, collide, apply, runScript, objsIn, readOf, openRead, stage, faceTo, weaponOf, equip, cycleWeapon, hurtFoe, mkFoe, inHaz, HAZ, sprayProof, acidProof,
  };
})(typeof window !== 'undefined' ? window : globalThis);
