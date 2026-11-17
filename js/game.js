// ============================================================================
// FLAT EARTH: pure, deterministic match logic (no DOM, no Math.random, fixed dt).
// The world is a flat disc of 4x4 tiles floating in space. The edge crumbles inward in
// steps. Hits add damage % and knock you back (farther the more % you have); falling off
// the edge is the only way out. Bots and the human send the same per-tick command:
//   { mx, my, hold, ax, ay, fire, auto, roll, sup, sx, sy, sauto }
// m* = move stick (-1..1). a* = aim vector (length 0..1 = share of range, for lobs and
// placed supers). hold = aim stick held (shows the aim, charges the Grey's ray).
// fire = released this tick. auto = a tap: aim for me. sup/s*/sauto = same for the super.
// Events for the renderer / sound go to g.events (cleared at the start of every step).
// ============================================================================
(function (root) {
  'use strict';
  const C = root.CONFIG, TAU = Math.PI * 2, T = C.T, DT = C.dt, F = C.fighter;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, u) => a + (b - a) * u;
  const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
  function rng32(seed) {
    let a = seed >>> 0;
    return function () { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function hashI(i, s) { let h = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(s | 0, 0xc2b2ae35); h ^= h >>> 13; h = Math.imul(h, 0x27d4eb2f); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  const NONE = { mx: 0, my: 0, hold: false, ax: 0, ay: 0, fire: false, auto: false, roll: false, sup: false, sx: 0, sy: 0, sauto: false };
  const STONE = 1, CRATE = 2;

  // ------------------------------------------------------------------ the disc
  function idx(g, x, y) {
    const tx = Math.floor((x + g.hw) / T), ty = Math.floor((y + g.hw) / T);
    return (tx < 0 || ty < 0 || tx >= g.cols || ty >= g.cols) ? -1 : ty * g.cols + tx;
  }
  const ground = (g, x, y) => { const i = idx(g, x, y); return i >= 0 && g.tiles[i] === 1; };
  const blockAt = (g, x, y) => { const i = idx(g, x, y); return i >= 0 && g.blk[i] > 0; };
  const edgeAt = (g, x, y) => { const i = idx(g, x, y); return i < 0 ? 0 : g.edge[i]; };
  const warnAt = (g, x, y) => { const i = idx(g, x, y); return i < 0 || g.tiles[i] !== 1 || g.ft[i] - g.t < C.crumble.warn; };
  const tileX = (g, i) => (i % g.cols) * T - g.hw + T / 2, tileY = (g, i) => Math.floor(i / g.cols) * T - g.hw + T / 2;

  function edgeNoise(rand) {
    const p = [rand() * TAU, rand() * TAU, rand() * TAU, rand() * TAU];
    return a => Math.sin(a * 3 + p[0]) * 0.42 + Math.sin(a * 5 + p[1]) * 0.28 + Math.sin(a * 8 + p[2]) * 0.18 + Math.sin(a * 13 + p[3]) * 0.12;
  }

  // distance (world units) from every ground tile to the nearest void (8-neighbour BFS)
  function computeEdge(g) {
    const n = g.cols, N = n * n, q = new Int32Array(N), d = g.edgeSteps;
    let h = 0, tl = 0;
    for (let i = 0; i < N; i++) { if (g.tiles[i] === 1) d[i] = 1e9; else { d[i] = 0; q[tl++] = i; } }
    while (h < tl) {
      const i = q[h++], x = i % n, y = (i / n) | 0, nd = d[i] + 1;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= n || yy >= n) continue;
        const j = yy * n + xx; if (d[j] > nd) { d[j] = nd; q[tl++] = j; }
      }
    }
    for (let i = 0; i < N; i++) g.edge[i] = g.tiles[i] === 1 ? (d[i] - 0.5) * T : 0;
    g.edgeVer++;
  }

  // ------------------------------------------------------------------ a new match
  // opts: { seed, mode: 'royale' | 'duel' | 'story', level (story, 1-based), seats: [{ hero, name, color, human, skill }] }
  const spec = id => C.heroes[id] || C.enemies[id];
  const PALM = 3, METAL = 4, PILLAR = 5;
  const BLOCK_HP = { 1: () => C.blocks.stoneHp, 2: () => C.blocks.crateHp, 3: () => C.blocks.palmHp, 4: () => C.blocks.metalHp, 5: () => C.blocks.pillarHp };
  const SHAPES = [[[0, 0], [1, 0], [2, 0]], [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [0, 1], [0, 2], [0, 3]],
    [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [0, 1]], [[0, 0], [1, 0], [1, 1], [1, 2]], [[0, 0], [1, 0], [2, 0], [1, 1]]];
  const ZONE_R = { beach: 64, docks: 74, jungle: 68, cliffs: 66, base: 66, arena: 60 };

  function blank(opts, M, R) {
    const cols = Math.ceil((R * 2 + 16) / T / 2) * 2, N = cols * cols;
    return {
      seed: opts.seed, mode: opts.mode || 'royale', M, rand: rng32(opts.seed >>> 0 || 1), cols, hw: cols * T / 2, R0: R,
      tiles: new Uint8Array(N), ft: new Float32Array(N).fill(Infinity), blk: new Uint8Array(N), bhp: new Float32Array(N),
      edge: new Float32Array(N), edgeSteps: new Float32Array(N), edgeVer: 0, blkVer: 0, order: new Int32Array(0), fallPtr: 0, warnPtr: 0,
      t: 0, tick: 0, phase: 'drop', dropT: M.drop, overT: 0, theme: 'disc', zone: 'disc', story: null,
      fighters: [], shots: [], rocks: [], wells: [], pickups: [], events: [], alive: 0, winner: -1,
    };
  }
  function mkFighter(g, s, x, y, team) {
    const H = spec(s.hero), f = {
      id: g.fighters.length, hero: s.hero, H, name: s.name || H.name || 'P', color: s.color || C.colors[g.fighters.length % C.colors.length], human: !!s.human,
      team, skill: s.skill || null, boss: !!H.boss,
      x, y, z: 40, face: Math.atan2(-y, -x), mvx: 0, mvy: 0, kvx: 0, kvy: 0, walk: 0,
      pct: 0, alive: true, falling: false, fallT: 0, place: 0, kos: 0, dealt: 0, hits: 0, shots: 0, rolls: 0, saves: 0, teeters: 0, supers: 0,
      ammo: H.ammo, reloadT: 0, fireCd: 0, burst: null, holdT: 0, aimA: 0, aiming: false,
      rollT: 0, rollCd: 0, rdx: 0, rdy: 0, stun: 0, daze: 0, teeter: 0, teeterUsed: false, air: null, dome: 0, shield: 0,
      sup: 0, lastBy: -1, lastHitT: -99,
    };
    g.fighters.push(f); g.alive++;
    return f;
  }
  // place wall shapes / single blocks on solid ground, keeping a corridor around each (nobody gets wedged)
  function placeBlocks(g, n, type, shapes, ok) {
    const rand = g.rand;
    for (let k = 0, tries = 0; k < n && tries < 500; tries++) {
      const i0 = (rand() * g.tiles.length) | 0;
      if (g.tiles[i0] !== 1) continue;
      const x = tileX(g, i0), y = tileY(g, i0), sh = shapes[(rand() * shapes.length) | 0];
      if (!sh.every(([dx, dy]) => { const i = idx(g, x + dx * T, y + dy * T); return i >= 0 && g.tiles[i] === 1 && !g.blk[i] && g.edge[i] >= 9 && ok(x + dx * T, y + dy * T); })) continue;
      let crowd = false;
      for (const [dx, dy] of sh) for (let ey = -2; ey <= 2 && !crowd; ey++) for (let ex = -2; ex <= 2; ex++) {
        if (sh.some(([sx, sy]) => sx === dx + ex && sy === dy + ey)) continue;
        if (blockAt(g, x + (dx + ex) * T, y + (dy + ey) * T)) { crowd = true; break; }
      }
      if (crowd) continue;
      for (const [dx, dy] of sh) { const i = idx(g, x + dx * T, y + dy * T); g.blk[i] = type; g.bhp[i] = BLOCK_HP[type](); }
      k++;
    }
  }

  function newMatch(opts) {
    return (opts.mode || 'royale') === 'story' ? newStory(opts) : newDisc(opts);
  }

  // ---- the flat disc in space (8-player arena / duel) ---------------------------------
  function newDisc(opts) {
    const M = C.modes[opts.mode || 'royale'], g = blank(opts, M, M.r), rand = g.rand, N = g.tiles.length;
    // the ground: ragged circle; each tile's fall time comes from the first crumble step that leaves it outside
    const n0 = edgeNoise(rand), ns = M.phases.map(() => edgeNoise(rand)), NZ = C.crumble.noise * 0.5;
    const list = [];
    for (let i = 0; i < N; i++) {
      const x = tileX(g, i), y = tileY(g, i), d = Math.hypot(x, y), a = Math.atan2(y, x), j = (hashI(i, 7) - 0.5) * 2.2;
      if (d + n0(a) * NZ + j > M.r) continue;
      g.tiles[i] = 1;
      let prevR = M.r;
      for (let k = 0; k < M.phases.length; k++) {
        const P = M.phases[k], dd = d + ns[k](a) * NZ + j;
        if (dd > P.r) {
          const depth = clamp((prevR - dd) / Math.max(1, prevR - P.r), 0, 1);    // outer tiles go first: a cascade inward
          g.ft[i] = P.at + depth * C.crumble.stagger + hashI(i, 11) * 0.35;
          list.push(i); break;
        }
        prevR = P.r;
      }
    }
    list.sort((a, b) => g.ft[a] - g.ft[b]);
    g.order = Int32Array.from(list);
    const nP = opts.seats.length, a0 = rand() * TAU, spawns = [];
    for (let k = 0; k < nP; k++) {
      const a = a0 + k / nP * TAU + (rand() - 0.5) * 0.25, r = M.r * M.spawnR * (nP > 2 ? 0.92 + rand() * 0.16 : 1);
      spawns.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
    }
    computeEdge(g);
    const free = (x, y) => Math.hypot(x, y) > C.blocks.clearCenter && spawns.every(s => Math.hypot(s.x - x, s.y - y) > 9);
    placeBlocks(g, M.blocks, STONE, SHAPES, free);
    placeBlocks(g, M.crates, CRATE, [[[0, 0]]], (x, y) => free(x, y) && Math.hypot(x, y) > 10);
    opts.seats.forEach((s, k) => mkFighter(g, s, spawns[k].x, spawns[k].y, k));
    return g;
  }

  // ---- the island (story) ------------------------------------------------------------
  function storyLevel(n) {
    const Ls = C.story.levels, L = Ls[(n - 1) % Ls.length], loop = Math.floor((n - 1) / Ls.length);
    return Object.assign({}, L, { n, loop, mix: loop ? 'loop' : L.mix, bossSkill: loop ? 'veteran' : L.bossSkill });
  }
  function islandShape(zone, rand) {
    const n0 = edgeNoise(rand);
    const segD = (x, y, ax, ay, bx, by) => { const vx = bx - ax, vy = by - ay, u = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy), 0, 1); return Math.hypot(x - ax - vx * u, y - ay - vy * u); };
    switch (zone) {
      case 'beach': return (x, y) => Math.hypot(x, y) + n0(Math.atan2(y, x)) * 5 < 50;
      case 'docks': return (x, y) => (Math.hypot(x + 32, y) + n0(Math.atan2(y, x + 32)) * 3 < 35) || ([-22, 0, 22].some(py => Math.abs(y - py) < 4.6) && x > -6 && x < 60) || (Math.abs(x - 54) < 4.6 && Math.abs(y) < 26.6) || (x > 46 && x < 66 && Math.abs(y) < 9);
      case 'jungle': {
        const ponds = []; for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + rand() * 1.2, r = 19 + rand() * 16; ponds.push([Math.cos(a) * r, Math.sin(a) * r, 7 + rand() * 2.5]); }
        return (x, y) => Math.hypot(x, y) + n0(Math.atan2(y, x)) * 5 < 57 && ponds.every(([px, py, pr]) => Math.hypot(x - px, y - py) > pr);
      }
      case 'cliffs': {
        const P = [[0, 0, 16], [-34, -24, 18], [34, -24, 18], [-34, 24, 18], [34, 24, 18]].map(([x, y, r]) => [x + (rand() - 0.5) * 6, y + (rand() - 0.5) * 6, r]);
        return (x, y) => P.some(([px, py, pr]) => Math.hypot(x - px, y - py) + n0(Math.atan2(y - py, x - px) + px) * 3 < pr) || P.slice(1).some(([px, py]) => segD(x, y, 0, 0, px, py) < 4.6);
      }
      case 'base': return (x, y) => Math.abs(x) < 52 && Math.abs(y) < 34 && Math.abs(x) + Math.abs(y) < 74 && !(Math.abs(Math.abs(x) - 24) < 6 && Math.abs(y) < 6);
      default: return (x, y) => Math.hypot(x, y) + n0(Math.atan2(y, x)) * 2.5 < 50;
    }
  }
  function newStory(opts) {
    const L = storyLevel(opts.level || 1), M = { players: 1, drop: 1.0, maxTime: 360, phases: [] };
    const g = blank(opts, M, ZONE_R[L.zone] || 70), N = g.tiles.length, inside = islandShape(L.zone, g.rand);
    g.theme = L.theme || L.zone; g.zone = L.zone;
    for (let i = 0; i < N; i++) if (inside(tileX(g, i), tileY(g, i))) g.tiles[i] = 1;
    computeEdge(g);
    // the player starts on the most solid ground (nearest the middle on a tie)
    let si = -1;
    for (let i = 0; i < N; i++) {
      if (!g.tiles[i]) continue;
      if (si < 0 || g.edge[i] > g.edge[si] + 0.01 || (Math.abs(g.edge[i] - g.edge[si]) < 0.01 && Math.hypot(tileX(g, i), tileY(g, i)) < Math.hypot(tileX(g, si), tileY(g, si)))) si = i;
    }
    const sx = tileX(g, si), sy = tileY(g, si) + (L.zone === 'arena' ? 20 : 0);
    const free = (x, y) => Math.hypot(x - sx, y - sy) > 10;
    const B = {
      beach: [[9, PALM, [[[0, 0]]]], [3, STONE, [[[0, 0]], [[0, 0], [1, 0]]]], [6, CRATE, [[[0, 0]]]]],
      docks: [[5, PALM, [[[0, 0]]]], [3, STONE, [[[0, 0], [1, 0]]]], [5, CRATE, [[[0, 0]]]]],
      jungle: [[14, PALM, [[[0, 0]]]], [5, STONE, SHAPES.slice(0, 5)], [5, CRATE, [[[0, 0]]]]],
      cliffs: [[6, STONE, [[[0, 0]], [[0, 0], [1, 0]]]], [4, CRATE, [[[0, 0]]]], [3, PALM, [[[0, 0]]]]],
      base: [[7, METAL, SHAPES], [6, CRATE, [[[0, 0]]]]],
      arena: [[2, CRATE, [[[0, 0]]]]],
    }[L.zone] || [];
    if (L.zone === 'arena') for (let k = 0; k < 4; k++) {                       // four pillars to hide behind
      const a = k / 4 * TAU + TAU / 8, px = Math.cos(a) * 25, py = Math.sin(a) * 25;
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const i = idx(g, px + dx * T, py + dy * T); if (i >= 0 && g.tiles[i]) { g.blk[i] = PILLAR; g.bhp[i] = BLOCK_HP[PILLAR](); } }
    }
    for (const [n, type, shapes] of B) placeBlocks(g, n, type, shapes, free);
    mkFighter(g, opts.seats[0], sx, sy, 0);
    g.story = { L, pid: 0, wave: 0, pending: [], nextT: 0.4, addT: 9, hearts: C.story.hearts + (opts.extraHearts || 0), defeated: 0, falls: 0, respawnT: 0, lost: false, cleared: false, bossId: -1 };
    return g;
  }
  // pick n landing spots on solid ground, away from the player and from each other
  function landingSpots(g, n, far) {
    const P = g.fighters[g.story.pid], out = [];
    for (let tries = 0; out.length < n && tries < 600; tries++) {
      const i = (g.rand() * g.tiles.length) | 0;
      if (g.tiles[i] !== 1 || g.blk[i] || g.edge[i] < 7) continue;
      const x = tileX(g, i), y = tileY(g, i);
      if (Math.hypot(x - P.x, y - P.y) < Math.max(10, (far || 26) - tries * 0.05)) continue;
      if (out.some(o => Math.hypot(o.x - x, o.y - y) < 12)) continue;
      if (g.fighters.some(f => f.alive && Math.hypot(f.x - x, f.y - y) < 6)) continue;
      out.push({ x, y });
    }
    return out;
  }
  function skillFor(g, type) {
    const L = g.story.L;
    if (C.enemies[type].boss) return L.bossSkill || 'regular';
    const mix = C.story.mixes[L.mix]; let u = g.rand(), a = 0;
    for (const k in mix) { a += mix[k]; if (u < a) return k; }
    return 'regular';
  }
  function queue(g, types, far) {
    const spots = landingSpots(g, types.length, far);
    spots.forEach((p, k) => g.story.pending.push({ type: types[k], x: p.x, y: p.y, t: g.t + C.story.warn }));
    return spots.length;
  }
  function storyTick(g) {
    const S = g.story, L = S.L, me = g.fighters[S.pid];
    for (let k = S.pending.length - 1; k >= 0; k--) {
      const p = S.pending[k]; if (g.t < p.t) continue;
      S.pending.splice(k, 1);
      const H = C.enemies[p.type], f = mkFighter(g, { hero: p.type, name: H.name, color: H.boss ? '#ff3a5a' : '#ff6b5a', skill: skillFor(g, p.type) }, p.x, p.y, 1);
      f.z = 26; f.air = { t: 0, T: 0.5, x0: p.x, y0: p.y, x1: p.x, y1: p.y, drop: true }; f.face = Math.atan2(me.y - p.y, me.x - p.x);
      if (f.boss) S.bossId = f.id;
      g.events.push({ type: 'spawn', id: f.id, x: p.x, y: p.y, kind: p.type, boss: f.boss });
    }
    if (S.respawnT > 0 && g.t >= S.respawnT) { S.respawnT = 0; respawn(g, S.pid); }
    let foes = 0; for (const f of g.fighters) if (f.team !== 0 && f.alive) foes++;
    const boss = S.bossId >= 0 ? g.fighters[S.bossId] : null;
    if (S.wave < L.waves.length && !S.pending.length && g.t >= S.nextT && (S.wave === 0 || foes <= (boss && boss.alive ? -1 : C.story.nextWave))) {
      const types = L.waves[S.wave];
      S.wave++; S.nextT = g.t + C.story.waveGap + C.story.warn;
      queue(g, types, L.boss ? 34 : 26);
      g.events.push({ type: 'wave', n: S.wave, of: L.waves.length, boss: L.boss && S.wave === 1 ? C.enemies[L.boss].name : null });
    }
    if (L.adds && boss && boss.alive && g.t >= S.addT) {
      S.addT = g.t + L.adds.every;
      const room = C.story.maxAlive - foes - S.pending.length;
      if (room > 0) { queue(g, L.adds.types.slice(0, room), 20); g.events.push({ type: 'adds' }); }
    }
    if (S.wave >= L.waves.length && !S.pending.length && foes === 0 && me.alive && !S.respawnT) storyEnd(g, true);
    else if (g.t >= g.M.maxTime) storyEnd(g, false);
  }
  function storyEnd(g, win) {
    const S = g.story;
    if (g.phase === 'over') return;
    g.phase = 'over'; S.cleared = win; S.lost = !win; g.winner = win ? S.pid : -1;
    g.events.push({ type: win ? 'clear' : 'lost', id: S.pid });
  }
  // rewarded ad after the last heart: back in with one heart
  function storyRevive(g) {
    const S = g.story; if (!S || !S.lost) return false;
    S.lost = false; S.hearts = 1; g.phase = 'play';
    return respawn(g, S.pid);
  }

  // ------------------------------------------------------------------ helpers shared with bots / render
  function los(g, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), n = Math.ceil(L / (T * 0.4));
    const i0 = idx(g, x0, y0), i1 = idx(g, x1, y1);
    for (let k = 1; k < n; k++) { const i = idx(g, x0 + dx * k / n, y0 + dy * k / n); if (i >= 0 && i !== i0 && i !== i1 && g.blk[i]) return false; }
    return true;
  }
  const targetable = f => f.alive && !f.falling && !f.air;
  const foe = (a, b) => a !== b && a.team !== b.team;
  // a tap on the aim stick: nearest enemy in reach (no leading: manual aim beats it on moving targets)
  function autoAim(g, f, what) {
    const H = f.H, sp = what === 'super' ? H.super : H.shot;
    const reach = sp.range != null ? sp.range : 40, lob = sp.kind === 'rock' || what === 'super';
    let best = null, bd = 1e9;
    for (const o of g.fighters) {
      if (!foe(o, f) || !targetable(o)) continue;
      const d = Math.hypot(o.x - f.x, o.y - f.y);
      if (d > reach * 1.15 + (sp.r || 0) * 0.5 || d >= bd) continue;
      if (!lob && !los(g, f.x, f.y, o.x, o.y)) continue;
      best = o; bd = d;
    }
    if (!best) return { ax: Math.cos(f.face), ay: Math.sin(f.face), target: -1, mag: lob ? 0.6 : 1 };
    const a = Math.atan2(best.y - f.y, best.x - f.x), mag = lob ? clamp(bd / reach, 0, 1) : 1;
    return { ax: Math.cos(a) * mag, ay: Math.sin(a) * mag, target: best.id, mag };
  }
  const rollReady = f => f.rollCd <= 0 && f.stun <= 0 && f.daze <= 0 && !f.air && f.rollT <= 0;

  // ------------------------------------------------------------------ the step
  function step(g, cmds) {
    g.events = [];
    g.tick++;
    if (g.phase === 'drop') {
      g.dropT -= DT;
      for (const f of g.fighters) f.z = Math.max(0, g.dropT / g.M.drop) * 40;
      if (g.dropT <= 0) { g.phase = 'play'; g.events.push({ type: 'go' }); for (const f of g.fighters) { f.z = 0; g.events.push({ type: 'land', x: f.x, y: f.y, id: f.id }); } }
      return;
    }
    if (g.phase === 'over') { g.overT += DT; for (const f of g.fighters) if (f.falling) fallStep(g, f); else if (f.alive && f.air) physics(g, f); return; }
    g.t += DT;
    crumble(g);
    if (g.story) storyTick(g);
    if (g.phase !== 'play') return;
    for (const f of g.fighters) if (f.alive) control(g, f, (cmds && cmds[f.id]) || NONE);
    for (const f of g.fighters) { if (f.falling) fallStep(g, f); else if (f.alive) physics(g, f); }
    separate(g);
    updateWells(g);
    for (const f of g.fighters) if (f.alive) groundCheck(g, f);
    updateShots(g);
    updateRocks(g);
    updatePickups(g);
    if (!g.story && (g.alive <= 1 || g.t >= g.M.maxTime)) finish(g);
  }

  function crumble(g) {
    const P = g.M.phases;
    while (g.warnPtr < P.length && g.t >= P[g.warnPtr].at - C.crumble.warn) { g.events.push({ type: 'warn', k: g.warnPtr, r: P[g.warnPtr].r, last: g.warnPtr === P.length - 1 }); g.warnPtr++; }
    let fell = null;
    while (g.fallPtr < g.order.length && g.ft[g.order[g.fallPtr]] <= g.t) {
      const i = g.order[g.fallPtr++];
      if (g.tiles[i] !== 1) continue;
      (fell || (fell = [])).push(i, g.blk[i]);
      g.tiles[i] = 0; if (g.blk[i]) g.blkVer++; g.blk[i] = 0;
    }
    if (fell) { computeEdge(g); g.events.push({ type: 'crumble', tiles: fell }); }
  }

  function control(g, f, c) {
    const H = f.H;
    f.rollCd -= DT; f.fireCd -= DT; f.stun -= DT; f.daze -= DT; f.shield -= DT;
    if (f.dome > 0) f.dome -= DT;
    if (H.supRegen && f.sup < F.superMax) f.sup = Math.min(F.superMax, f.sup + H.supRegen * DT);
    if (f.ammo < H.ammo) { f.reloadT += DT; if (f.reloadT >= H.reload) { f.reloadT -= H.reload; f.ammo++; } } else f.reloadT = 0;
    if (f.air) return;
    const free = f.stun <= 0 && f.daze <= 0;
    // roll (also the way back from the edge)
    if (c.roll && rollReady(f)) {
      let dx = c.mx, dy = c.my, l = Math.hypot(dx, dy);
      if (l < 0.2) { dx = Math.cos(f.face); dy = Math.sin(f.face); l = 1; }
      f.rdx = dx / l; f.rdy = dy / l; f.rollT = F.roll.time; f.rollCd = (H.rollCd || F.roll.cd) + F.roll.time; f.burst = null; f.holdT = 0; f.rolls++;
      if (f.teeter > 0) f.rollFromEdge = true;
      g.events.push({ type: 'roll', id: f.id, x: f.x, y: f.y, a: Math.atan2(f.rdy, f.rdx) });
    }
    // super (Bigfoot's stomp also works from the edge)
    if (c.sup && H.super && f.sup >= F.superMax && free && f.rollT <= 0 && (f.teeter <= 0 || H.super.kind === 'stomp')) castSuper(g, f, c);
    if (f.air) return;
    // burst in progress
    if (f.burst) {
      if (!free || f.rollT > 0) f.burst = null;
      else if ((f.burst.t -= DT) <= 0) {
        const s = H.shot; spawnShot(g, f, f.burst.a + (g.rand() - 0.5) * 2 * s.spread, s, s.dmg, s.kb);
        f.burst.t = s.gap; if (--f.burst.left <= 0) f.burst = null;
      }
    }
    // aim / fire
    f.aiming = !!c.hold && free && f.rollT <= 0;
    if (f.aiming) {
      f.holdT += DT;
      if (Math.hypot(c.ax, c.ay) > 0.05) f.aimA = Math.atan2(c.ay, c.ax);
      f.face = f.aimA;
    } else if (!c.fire) f.holdT = 0;
    if (c.fire && free && f.rollT <= 0 && f.teeter <= 0 && f.ammo >= 1 && f.fireCd <= 0 && !f.burst) fire(g, f, c);
    // move
    const ml = Math.hypot(c.mx, c.my), k = ml > 1 ? 1 / ml : 1;
    if (free && f.teeter <= 0 && f.rollT <= 0) {
      let sp = H.speed;
      if (f.dome > 0) sp *= H.super.slow || 1;
      if (H.shot.kind === 'probe' && f.aiming) sp *= H.shot.chargeSlow;
      f.mvx = c.mx * k * sp; f.mvy = c.my * k * sp;
      if (ml > 0.15 && !f.aiming && !f.burst) f.face = Math.atan2(c.my, c.mx);
    } else { f.mvx = 0; f.mvy = 0; }
  }

  function fire(g, f, c) {
    const H = f.H, s = H.shot;
    let ax = c.ax, ay = c.ay;
    if (c.auto) { const a = autoAim(g, f, 'shot'); ax = a.ax; ay = a.ay; }
    let mag = Math.hypot(ax, ay);
    if (mag < 0.01) { ax = Math.cos(f.face); ay = Math.sin(f.face); mag = 1; }
    const a = Math.atan2(ay, ax);
    f.ammo -= 1; f.fireCd = F.fireLock; f.face = a; f.aimA = a; f.shots++;
    if (s.kind === 'bolt') { f.burst = { left: s.n, t: 0, a }; }
    else if (s.kind === 'pellet') { for (let i = 0; i < s.n; i++) spawnShot(g, f, a + (i / (s.n - 1) - 0.5) * 2 * s.spread, s, s.dmg, s.kb); }
    else if (s.kind === 'probe') {
      const ch = clamp(f.holdT / s.charge, 0, 1);
      spawnShot(g, f, a, s, lerp(s.dmg[0], s.dmg[1], ch), lerp(s.kb[0], s.kb[1], ch), ch);
    } else if (s.kind === 'rock') {
      const d = clamp(Math.min(1, mag) * s.range, s.min, s.range);
      const tx = f.x + Math.cos(a) * d, ty = f.y + Math.sin(a) * d;
      g.rocks.push({ x0: f.x, y0: f.y, tx, ty, t: 0, T: lerp(s.flight[0], s.flight[1], d / s.range), owner: f.id, x: f.x, y: f.y, z: 0 });
    }
    f.holdT = 0;
    g.events.push({ type: 'shot', id: f.id, kind: s.kind, x: f.x, y: f.y, a });
  }

  function spawnShot(g, f, a, s, dmg, kb, ch) {
    const ca = Math.cos(a), sa = Math.sin(a), o = F.r + 0.4;
    g.shots.push({ x: f.x + ca * o, y: f.y + sa * o, vx: ca * s.speed, vy: sa * s.speed, r: s.r * (ch != null ? 1 + ch * 0.6 : 1), owner: f.id, dmg, kb, range: s.range, d: 0, kind: s.kind, ch: ch || 0 });
    if (s.kind === 'bolt') g.events.push({ type: 'bolt', id: f.id, x: f.x, y: f.y, a });
  }

  function castSuper(g, f, c) {
    const S = f.H.super;
    let sx = c.sx, sy = c.sy;
    if (c.sauto) { const a = autoAim(g, f, 'super'); sx = a.ax; sy = a.ay; }
    let mag = Math.hypot(sx, sy);
    if (mag < 0.01) { sx = Math.cos(f.face); sy = Math.sin(f.face); mag = S.kind === 'dome' ? 0 : 0.6; }
    const a = Math.atan2(sy, sx);
    f.sup = 0; f.supers++; f.burst = null; f.holdT = 0;
    if (S.kind === 'dome') {
      f.dome = S.time;
      for (const o of g.fighters) {
        if (!foe(o, f) || !targetable(o)) continue;
        const dx = o.x - f.x, dy = o.y - f.y, d = Math.hypot(dx, dy);
        if (d < S.r + 4) hit(g, o, f, 2, S.push, dx / (d || 1), dy / (d || 1), 'dome');
      }
      g.events.push({ type: 'dome', id: f.id, x: f.x, y: f.y });
    } else if (S.kind === 'flash') {
      f.face = a;
      for (const o of g.fighters) {
        if (!foe(o, f) || !targetable(o) || o.rollT > 0) continue;
        const dx = o.x - f.x, dy = o.y - f.y, d = Math.hypot(dx, dy);
        if (d > S.range || Math.abs(angDiff(a, Math.atan2(dy, dx))) > S.cone || !los(g, f.x, f.y, o.x, o.y)) continue;
        if (o.dome > 0) continue;
        o.daze = S.daze; hit(g, o, f, S.dmg, S.kb, dx / (d || 1), dy / (d || 1), 'flash');
        g.events.push({ type: 'dazed', id: o.id, x: o.x, y: o.y });
      }
      g.events.push({ type: 'flash', id: f.id, x: f.x, y: f.y, a });
    } else if (S.kind === 'well') {
      const d = clamp(Math.min(1, mag) * S.range, 8, S.range);
      const w = { x: f.x + Math.cos(a) * d, y: f.y + Math.sin(a) * d, x0: f.x, y0: f.y, owner: f.id, t: 0 };
      g.wells.push(w);
      g.events.push({ type: 'wellThrow', id: f.id, x: f.x, y: f.y, tx: w.x, ty: w.y });
    } else if (S.kind === 'stomp') {
      const d = clamp(Math.min(1, mag) * S.range, 6, S.range);
      f.air = { t: 0, T: S.air, x0: f.x, y0: f.y, x1: f.x + Math.cos(a) * d, y1: f.y + Math.sin(a) * d };
      f.teeter = 0; f.kvx = 0; f.kvy = 0; f.rollT = 0; f.face = a;
      g.events.push({ type: 'jump', id: f.id, x: f.x, y: f.y });
    }
  }

  function hit(g, o, by, dmg, kb, dx, dy, kind) {
    if (o.shield > 0) return;
    if (g.story && by && by.team !== 0) { dmg *= C.story.foeDmg; kb *= C.story.foeKb; }   // guards hit softer than you do
    o.pct += dmg;
    const d = Math.min(F.kbMax, kb * (F.kbBase + o.pct * F.kbPerPct) / o.H.weight);
    o.kvx += dx * d * F.friction; o.kvy += dy * d * F.friction;
    o.stun = Math.max(o.stun, F.stun[0] + F.stun[1] * d);
    o.burst = null; o.holdT = 0;
    if (by) {
      o.lastBy = by.id; o.lastHitT = g.t;
      by.sup = Math.min(F.superMax, by.sup + dmg * by.H.gain); by.dealt += dmg; by.hits++;
    }
    g.events.push({ type: 'hit', id: o.id, by: by ? by.id : -1, x: o.x, y: o.y, dmg, pct: o.pct, d, kind, dx, dy });
  }

  function physics(g, f) {
    if (f.air) {
      const A = f.air; A.t += DT;
      const u = Math.min(1, A.t / A.T);
      f.x = lerp(A.x0, A.x1, u); f.y = lerp(A.y0, A.y1, u); f.z = A.para ? (1 - u) * 30 : A.drop ? (1 - u) * (1 - u) * 26 : Math.sin(u * Math.PI) * 14;
      if (u >= 1) {
        f.air = null; f.z = 0; f.teeterUsed = false;
        if (A.para || A.drop) g.events.push({ type: 'land', x: f.x, y: f.y, id: f.id, drop: !!A.drop }); else stompLand(g, f);
      }
      return;
    }
    let vx = f.mvx, vy = f.mvy;
    if (f.rollT > 0) { f.rollT -= DT; vx = f.rdx * F.roll.speed; vy = f.rdy * F.roll.speed; }
    const damp = Math.exp(-F.friction * DT);
    f.kvx *= damp; f.kvy *= damp;
    if (Math.abs(f.kvx) < 0.05) f.kvx = 0; if (Math.abs(f.kvy) < 0.05) f.kvy = 0;
    const ox = f.x, oy = f.y;
    f.x += (vx + f.kvx) * DT; f.y += (vy + f.kvy) * DT;
    collideBlocks(g, f);
    const moved = Math.hypot(f.x - ox, f.y - oy);
    f.walk += moved;
  }

  function collideBlocks(g, f) {
    const r = F.r, tx0 = Math.floor((f.x - r + g.hw) / T), tx1 = Math.floor((f.x + r + g.hw) / T), ty0 = Math.floor((f.y - r + g.hw) / T), ty1 = Math.floor((f.y + r + g.hw) / T);
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
      if (tx < 0 || ty < 0 || tx >= g.cols || ty >= g.cols) continue;
      const i = ty * g.cols + tx; if (!g.blk[i]) continue;
      const bx0 = tx * T - g.hw, by0 = ty * T - g.hw;
      const cx = clamp(f.x, bx0, bx0 + T), cy = clamp(f.y, by0, by0 + T);
      let nx = f.x - cx, ny = f.y - cy, d = Math.hypot(nx, ny);
      if (d >= r) continue;
      if (d < 1e-6) {             // center inside the block: out along the shallowest side
        const l = f.x - bx0, rr = bx0 + T - f.x, u = f.y - by0, b = by0 + T - f.y, m = Math.min(l, rr, u, b);
        if (m === l) { nx = -1; ny = 0; d = -l; } else if (m === rr) { nx = 1; ny = 0; d = -rr; } else if (m === u) { nx = 0; ny = -1; d = -u; } else { nx = 0; ny = 1; d = -b; }
      } else { nx /= d; ny /= d; }
      const push = r - d; f.x += nx * push; f.y += ny * push;
      const kd = f.kvx * nx + f.kvy * ny; if (kd < 0) { f.kvx -= kd * nx * 1.3; f.kvy -= kd * ny * 1.3; }   // slam into the wall: stop (slight bounce)
    }
  }

  function separate(g) {
    const fs = g.fighters, r2 = F.r * 2;
    for (let i = 0; i < fs.length; i++) {
      const a = fs[i]; if (!a.alive || a.air || a.z > 0) continue;
      for (let j = i + 1; j < fs.length; j++) {
        const b = fs[j]; if (!b.alive || b.air || b.z > 0) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d >= r2 || d < 1e-6) continue;
        const p = (r2 - d) / 2, nx = dx / d, ny = dy / d;
        a.x -= nx * p; a.y -= ny * p; b.x += nx * p; b.y += ny * p;
      }
    }
  }

  function groundCheck(g, f) {
    if (f.air || f.z > 0) return;
    if (ground(g, f.x, f.y)) { if (f.teeter > 0 && f.rollFromEdge) { f.saves++; g.events.push({ type: 'save', id: f.id, x: f.x, y: f.y }); } f.teeter = 0; f.teeterUsed = false; f.rollFromEdge = false; return; }
    if (f.rollT > 0) return;                                  // rolling over a gap is fine
    if (f.teeter > 0) { f.teeter -= DT; if (f.teeter <= 0) fall(g, f); return; }
    if (!f.teeterUsed) { f.teeter = F.teeter + Math.max(0, f.stun, f.daze); f.teeterUsed = true; f.teeters++; f.burst = null; g.events.push({ type: 'teeter', id: f.id, x: f.x, y: f.y }); return; }
    fall(g, f);
  }

  function fall(g, f) {
    if (!f.alive) return;
    f.alive = false; f.falling = true; f.fallT = 0; f.teeter = 0; f.place = g.alive; g.alive--;
    const S = g.story;
    if (S && f.team === 0) { S.falls++; S.hearts--; if (S.hearts > 0) S.respawnT = g.t + C.story.respawn; else storyEnd(g, false); }
    if (S && f.team !== 0) { S.defeated++; const me = g.fighters[S.pid]; if (!(f.lastBy === S.pid && g.t - f.lastHitT < F.creditTime)) me.kos++; }
    f.burst = null; f.aiming = false; f.dome = 0;
    let by = -1;
    if (f.lastBy >= 0 && g.t - f.lastHitT < F.creditTime) { by = f.lastBy; g.fighters[by].kos++; }
    g.events.push({ type: 'fall', id: f.id, by, x: f.x, y: f.y, place: f.place, pct: f.pct });
  }
  function fallStep(g, f) { f.fallT += DT; f.z -= (8 + f.fallT * 90) * DT; f.x += f.kvx * DT * 0.6; f.y += f.kvy * DT * 0.6 + 6 * DT; }

  function finish(g) {
    if (g.phase === 'over') return;
    g.phase = 'over';
    let w = null;
    for (const f of g.fighters) if (f.alive && (!w || f.pct < w.pct)) w = f;     // time-out: least damaged wins
    for (const f of g.fighters) if (f.alive && f !== w) { f.place = 2; }
    if (w) { w.place = 1; g.winner = w.id; }
    g.events.push({ type: 'win', id: g.winner });
  }

  function updateShots(g) {
    const sh = g.shots;
    for (let k = sh.length - 1; k >= 0; k--) {
      const s = sh[k], x0 = s.x, y0 = s.y, x1 = x0 + s.vx * DT, y1 = y0 + s.vy * DT, L = Math.hypot(x1 - x0, y1 - y0);
      let done = false;
      // walls first (sampled every 0.8 units)
      const n = Math.max(1, Math.ceil(L / 0.8));
      let hx = x1, hy = y1, wall = -1;
      for (let i = 1; i <= n; i++) { const xx = x0 + (x1 - x0) * i / n, yy = y0 + (y1 - y0) * i / n, j = idx(g, xx, yy); if (j >= 0 && g.blk[j]) { wall = j; hx = xx; hy = yy; break; } }
      // fighters along the segment up to the wall hit
      let best = null, bt = 2;
      const sx = hx - x0, sy = hy - y0, sl2 = sx * sx + sy * sy || 1e-9;
      for (const o of g.fighters) {
        if (o.id === s.owner || !o.alive || o.air || o.z > 0 || o.rollT > 0 || o.team === g.fighters[s.owner].team) continue;
        const u = clamp(((o.x - x0) * sx + (o.y - y0) * sy) / sl2, 0, 1), px = x0 + sx * u - o.x, py = y0 + sy * u - o.y;
        if (px * px + py * py < (F.r + s.r) * (F.r + s.r) && u < bt) { bt = u; best = o; }
      }
      if (best) {
        if (best.dome > 0) {                                        // the Tinfoil Dome sends it back
          const sp = Math.hypot(s.vx, s.vy), own = g.fighters[s.owner], a = own && own.alive ? Math.atan2(own.y - best.y, own.x - best.x) : Math.atan2(-s.vy, -s.vx);
          s.vx = Math.cos(a) * sp; s.vy = Math.sin(a) * sp; s.owner = best.id; s.d = 0; s.x = best.x + Math.cos(a) * (best.H.super.r * 0.6); s.y = best.y + Math.sin(a) * (best.H.super.r * 0.6);
          s.refl = true; g.events.push({ type: 'deflect', id: best.id, x: s.x, y: s.y });
          continue;
        }
        const sp = Math.hypot(s.vx, s.vy);
        hit(g, best, g.fighters[s.owner], s.dmg, s.kb, s.vx / sp, s.vy / sp, s.kind);
        done = true;
      } else if (wall >= 0) {
        damageBlock(g, wall, s.dmg, hx, hy);
        g.events.push({ type: 'chip', x: hx, y: hy, kind: s.kind });
        done = true;
      } else {
        s.x = x1; s.y = y1; s.d += L;
        if (s.d >= s.range) { done = true; g.events.push({ type: 'fizzle', x: s.x, y: s.y, kind: s.kind }); }
      }
      if (done) sh.splice(k, 1);
    }
  }

  function damageBlock(g, i, dmg, x, y) {
    if (!g.blk[i]) return;
    g.bhp[i] -= dmg;
    if (g.bhp[i] > 0) return;
    const type = g.blk[i]; g.blk[i] = 0; g.blkVer++;
    const bx = tileX(g, i), by = tileY(g, i);
    g.events.push({ type: 'break', x: bx, y: by, block: type, i });
    if (type === CRATE && g.rand() < C.blocks.dropChance) {
      const kind = g.rand() < C.pickups.donutW ? 'donut' : 'battery';
      g.pickups.push({ x: bx, y: by, kind, t: 0 });
    }
  }

  function updateRocks(g) {
    const S = null;
    for (let k = g.rocks.length - 1; k >= 0; k--) {
      const r = g.rocks[k]; r.t += DT;
      const u = Math.min(1, r.t / r.T);
      r.x = lerp(r.x0, r.tx, u); r.y = lerp(r.y0, r.ty, u); r.z = Math.sin(u * Math.PI) * (6 + r.T * 14);
      if (u < 1) continue;
      g.rocks.splice(k, 1);
      const own = g.fighters[r.owner], s = own.H.shot;
      const ra = Math.atan2(r.ty - r.y0, r.tx - r.x0);
      for (const o of g.fighters) {
        if (!foe(o, own) || !o.alive || o.air || o.z > 0 || o.rollT > 0) continue;
        const dx = o.x - r.tx, dy = o.y - r.ty, d = Math.hypot(dx, dy);
        if (d > s.splash + F.r) continue;
        if (o.dome > 0) { g.events.push({ type: 'deflect', id: o.id, x: o.x, y: o.y }); continue; }
        const nx = d > 0.6 ? dx / d : Math.cos(ra), ny = d > 0.6 ? dy / d : Math.sin(ra);
        hit(g, o, own, s.dmg, s.kb * (1 - 0.35 * clamp(d / s.splash, 0, 1)), nx, ny, 'rock');
      }
      const i0 = idx(g, r.tx, r.ty);
      for (let ey = -1; ey <= 1; ey++) for (let ex = -1; ex <= 1; ex++) {
        const xx = r.tx + ex * T, yy = r.ty + ey * T, j = idx(g, xx, yy);
        if (j >= 0 && g.blk[j] && Math.hypot(tileX(g, j) - r.tx, tileY(g, j) - r.ty) < s.splash + T * 0.5) damageBlock(g, j, s.dmg * s.blockMul * (j === i0 ? 1 : 0.6), xx, yy);
      }
      g.events.push({ type: 'rockLand', x: r.tx, y: r.ty, ground: ground(g, r.tx, r.ty), owner: r.owner });
    }
  }

  function stompLand(g, f) {
    const S = f.H.super;
    for (const o of g.fighters) {
      if (!foe(o, f) || !targetable(o) || o.rollT > 0) continue;
      const dx = o.x - f.x, dy = o.y - f.y, d = Math.hypot(dx, dy);
      if (d > S.r) continue;
      if (o.dome > 0) continue;
      const nx = d > 0.5 ? dx / d : Math.cos(f.face), ny = d > 0.5 ? dy / d : Math.sin(f.face);
      hit(g, o, f, S.dmg, S.kb * (1 - 0.4 * d / S.r), nx, ny, 'stomp');
    }
    for (let ey = -2; ey <= 2; ey++) for (let ex = -2; ex <= 2; ex++) { const j = idx(g, f.x + ex * T, f.y + ey * T); if (j >= 0 && g.blk[j]) damageBlock(g, j, 40, f.x + ex * T, f.y + ey * T); }
    g.events.push({ type: 'stomp', id: f.id, x: f.x, y: f.y, ground: ground(g, f.x, f.y) });
  }

  function updateWells(g) {
    for (let k = g.wells.length - 1; k >= 0; k--) {
      const w = g.wells[k], own = g.fighters[w.owner], S = own.H.super;
      w.t += DT;
      if (w.t < S.delay) continue;
      if (!w.on) { w.on = true; g.events.push({ type: 'wellOn', x: w.x, y: w.y }); }
      if (w.t > S.delay + S.time) { g.wells.splice(k, 1); g.events.push({ type: 'wellOff', x: w.x, y: w.y }); continue; }
      for (const o of g.fighters) {
        if (!foe(o, own) || !targetable(o)) continue;
        const dx = w.x - o.x, dy = w.y - o.y, d = Math.hypot(dx, dy);
        if (d > S.r || d < 0.3) continue;
        const m = Math.min(d, S.pull * DT * (0.75 + 0.25 * (1 - d / S.r)));
        o.x += dx / d * m; o.y += dy / d * m;
        collideBlocks(g, o);
        if (o.lastBy !== own.id || g.t - o.lastHitT > 0.5) { o.lastBy = own.id; o.lastHitT = g.t; }   // a fall into the well's void is the Grey's KO
      }
    }
  }

  function updatePickups(g) {
    for (let k = g.pickups.length - 1; k >= 0; k--) {
      const p = g.pickups[k]; p.t += DT;
      if (!ground(g, p.x, p.y)) { g.pickups.splice(k, 1); continue; }
      for (const f of g.fighters) {
        if (!f.alive || f.air || (g.story && f.team !== 0) || Math.hypot(f.x - p.x, f.y - p.y) > C.pickups.r) continue;
        if (p.kind === 'donut') { if (f.pct <= 0) continue; f.pct = Math.max(0, f.pct - C.pickups.donut); }
        else { if (f.sup >= F.superMax) continue; f.sup = Math.min(F.superMax, f.sup + C.pickups.battery); }
        g.events.push({ type: 'pickup', id: f.id, kind: p.kind, x: p.x, y: p.y });
        g.pickups.splice(k, 1); break;
      }
    }
  }

  // ------------------------------------------------------------------ rewarded ad: parachute back in
  function respawn(g, id) {
    const f = g.fighters[id];
    if (f.alive || g.phase !== 'play') return false;
    let best = -1, bv = -1;
    for (let i = 0; i < g.tiles.length; i++) {
      if (g.tiles[i] !== 1 || g.blk[i]) continue;
      let v = g.edge[i] - (g.ft[i] - g.t < 6 ? 50 : 0) + hashI(i, g.tick) * 6;
      if (g.story) { const x = tileX(g, i), y = tileY(g, i); for (const o of g.fighters) if (o.alive && o.team !== f.team) v -= Math.max(0, 30 - Math.hypot(o.x - x, o.y - y)) * 0.6; }
      if (v > bv) { bv = v; best = i; }
    }
    if (best < 0) return false;
    Object.assign(f, { alive: true, falling: false, fallT: 0, x: tileX(g, best), y: tileY(g, best), z: 30, kvx: 0, kvy: 0, pct: 0, place: 0, teeter: 0, teeterUsed: false,
      stun: 0, daze: 0, rollT: 0, air: { t: 0, T: 0.8, x0: tileX(g, best), y0: tileY(g, best), x1: tileX(g, best), y1: tileY(g, best), para: true }, shield: 2.2, ammo: f.H.ammo, sup: Math.max(f.sup, 50) });
    g.alive++;
    g.events.push({ type: 'respawn', id: f.id, x: f.x, y: f.y });
    return true;
  }

  function hash(g) {
    let h = 0;
    for (const f of g.fighters) h = (h * 31 + Math.round(f.x * 100) * 7 + Math.round(f.y * 100) * 13 + Math.round(f.pct * 10) + (f.alive ? 1 : 0)) | 0;
    return (h ^ g.tick ^ g.shots.length * 977) >>> 0;
  }

  root.Game = { newMatch, step, respawn, storyRevive, storyLevel, spec, foe, autoAim, los, ground, blockAt, edgeAt, warnAt, idx, tileX, tileY, hash, rng32, angDiff, clamp, lerp, rollReady, targetable, NONE, STONE, CRATE };
})(typeof window !== 'undefined' ? window : globalThis);
