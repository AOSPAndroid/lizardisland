// ============================================================================
// THE RABBIT HOLE: the autopilot. A bot that plays the hero with the real rules:
// it walks the chapter's critical path (a task list), paths across maps through
// exits, fights (dodge rolls on telegraphs, shots and rings; spin when surrounded;
// camera on shields, disguises, relays and sensors) and answers the UI (forum,
// board, shop, keypad, lockpick). tools/sim.js uses it to prove the chapter can be
// finished and to measure fights; main.js uses it for ?autopilot.
// Skills: decent (a good thumb), sloppy (a first-timer), idle (stands still).
// ============================================================================
(function (root) {
  'use strict';
  const C = root.CONFIG, D = root.DATA, G = root.Game, T = C.T, P = C.player, TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
  const SKILL = {
    decent: { react: 0.1, dodge: 0.88, spin: true, camera: true, err: 0.08, bait: true, read: 'all' },
    sloppy: { react: 0.3, dodge: 0.4, spin: false, camera: true, err: 0.3, bait: false, read: 'needed' },
    idle: { idle: true },
  };
  const opened = key => g => g.st.persist[key] === 'open';
  // the chapter's critical path
  const PLAN = [
    { map: 'home', obj: 'computer', done: { flag: 'read_dana' } },
    { map: 'home', obj: 'closet', done: { item: 'bat' } },
    { map: 'home', obj: 'counter', done: { item: 'flashlight' } },
    { map: 'home', obj: 'tv', done: { clue: 'wave9_logo' } },
    { map: 'avalon', obj: 'pruitt', done: { flag: 'met_pruitt' } },
    { map: 'avalon', obj: 'van', done: { clue: 'parking_stub' } },
    { coins: 15, done: g => g.st.coins >= 15 || (g.st.items.lockpicks && (g.st.items.foil || g.st.items.hat)) },
    { map: 'shop', obj: 'benny', done: g => g.st.items.lockpicks && (g.st.items.foil || g.st.items.hat) },
    { map: 'avalon', obj: 'tom', done: { item: 'hat' } },
    { map: 'avalon', obj: 'ladder', done: { flag: 'in_dana' } },
    { map: 'dana', obj: 'drawer', done: { clue: 'dana_notes' } },
    { map: 'dana', obj: 'machine', done: { clue: 'answering' } },
    { map: 'dana', obj: 'photo', done: { clue: 'tower_photo' } },
    { map: 'dana', obj: 'danawall', done: { clue: 'dana_wall' } },
    { map: 'dana', obj: 'dictaphone', done: { clue: 'dana_memo' } },
    { map: 'avalon', obj: 'pruitt', done: { clue: 'pruitt_book' } },
    { map: 'avalon', obj: 'sudzspot', done: { flag: 'sudz_open' } },
    { map: 'avalon', obj: 'sudzdoor', done: { flag: 'sudz_in' } },
    { map: 'sudz', obj: 'dryer9', done: { clue: 'dana_tape' } },
    { map: 'home', obj: 'computer', done: { clue: ['van_photo', 'dead_air'] } },
    { map: 'home', obj: 'board', done: { hyp: ['h_station', 'h_code', 'h_dana'] } },
    { map: 'avalon', obj: 'intercom', done: { flag: 'gate_open' } },
    { map: 'avalon', obj: 'keypad', done: { flag: 'service_open' } },
    { map: 'station', room: 'dock', done: { flag: 'station_in' } },
    { map: 'station', room: 'news', done: { flag: 'news_clear' } },
    { map: 'station', obj: 'keychest', done: opened('station/keychest') },
    { map: 'station', obj: 'archdoor', done: opened('station/archdoor') },
    { map: 'station', obj: 'camchest', done: { item: 'camera' } },
    { map: 'station', flash: 'onairsensor', done: { flag: 'onair_open' } },
    { map: 'station', room: 'studio', done: { flag: 'dale_dead' } },
    { map: 'station', obj: 'cardchest', done: { item: 'masterkey' } },
    { map: 'station', sensors: 'ctrl', at: [31.5, 5], done: { flag: 'ctrl_open' } },
    { map: 'station', obj: 'bigdoor', done: opened('station/bigdoor') },
    { map: 'station', room: 'hall', done: { flag: 'rex_dead' } },
    { map: 'station', obj: 'dana', done: { flag: 'rescued' } },
    { map: 'avalon', obj: 'mallspot', done: { clue: 'mall_flyer' } },
    { map: 'home', obj: 'board', done: { hyp: 'h_relay' } },
  ];
  // the new levels, one plan each (the sim starts each from a fitting kit of items)
  const ARCHIVES = [
    { map: 'archives', room: 'astairs', done: { flag: 'arch_in' } },
    { map: 'archives', room: 'records', done: { flag: 'arc_rec_clear' } },
    { map: 'archives', obj: 'arckeychest', done: opened('archives/arckeychest') },
    { map: 'archives', obj: 'filmdoor', done: opened('archives/filmdoor') },
    { map: 'archives', obj: 'switchlog', done: { clue: 'switch_log' } },
    { map: 'archives', sensors: 'film', at: [33.5, 6], done: { flag: 'film_open' } },
    { map: 'archives', room: 'vault', done: { flag: 'arc_vault_clear' } },
    { map: 'archives', obj: 'vaultheart', done: opened('archives/vaultheart') },
    { map: 'archives', room: 'switch', done: { flag: 'nightshift_dead' } },
    { map: 'archives', obj: 'tapechest', done: { clue: 'tape41' } },
    { map: 'archives', obj: 'archives_relay', done: { flag: 'relay_archives' } },
    { map: 'home', obj: 'board', done: { hyp: 'h_blackout' } },
  ];
  const LODGE = [
    { map: 'avalon', obj: 'lodgekeeper', done: { flag: 'lodge_noticed' } },
    { map: 'lodge', room: 'lhall', done: { flag: 'lodge_in' } },
    { map: 'lodge', obj: 'lever_plumb', done: { flag: 'lv1' } },
    { map: 'lodge', obj: 'lever_level', done: { flag: 'lv2' } },
    { map: 'lodge', obj: 'lever_square', done: { flag: 'lodge_solved' } },
    { map: 'lodge', obj: 'compasschest', done: { item: 'compass' } },
    { map: 'lodge', obj: 'lodge_relay', done: { flag: 'relay_lodge' } },
  ];
  const BUNKER = [
    { map: 'bunker', room: 'bentry', done: { flag: 'bunker_in' } },
    { map: 'bunker', room: 'radioroom', done: { flag: 'bunker_clear' } },
    { map: 'bunker', obj: 'gordoradio', done: { clue: 'gordo_radio' } },
    { map: 'bunker', obj: 'footlocker', done: { clue: 'gordo_note' } },
    { map: 'bunker', obj: 'bunkerchest', done: opened('bunker/bunkerchest') },
    { map: 'bunker', obj: 'bunker_relay', done: { flag: 'relay_bunker' } },
    { map: 'home', obj: 'board', done: { hyp: 'h_islands' } },
  ];
  const MALL = [
    { map: 'avalon', obj: 'mallspot', done: { clue: 'mall_flyer' } },
    { map: 'avalon', obj: 'mallboards', done: { flag: 'mall_open' } },
    { map: 'mall', room: 'court', done: { flag: 'mall_in' } },
    { map: 'mall', obj: 'mallkeychest', done: opened('mall/mallkeychest') },
    { map: 'mall', obj: 'deptdoor', done: opened('mall/deptdoor') },
    { map: 'mall', obj: 'mallpanel', done: { flag: 'mall_power' } },
    { map: 'mall', room: 'stage', done: { flag: 'galleria_dead' } },
    { map: 'mall', obj: 'mallcore', done: { clue: 'relay_core' } },
    { map: 'home', obj: 'board', done: { hyp: 'h_mall' } },
  ];
  const PYRAMID = [
    { map: 'pyramid', room: 'pentry', done: { flag: 'pyr_in' } },
    { map: 'pyramid', obj: 'starmap', done: { clue: 'star_map' } },
    { map: 'pyramid', sensors: 'orion', at: [22.5, 31.5], done: { flag: 'orion_open' } },
    { map: 'pyramid', obj: 'recwall', swim: true, done: { flag: 'open_records' } },
    { map: 'pyramid', obj: 'receipts', swim: true, done: { clue: 'bread_receipts' } },
    { map: 'pyramid', room: 'king', swim: true, done: { flag: 'founder_dead' } },
    { map: 'pyramid', obj: 'pyrchest', done: opened('pyramid/pyrchest') },
    { map: 'pyramid', obj: 'pyramid_relay', swim: true, done: { flag: 'relay_pyramid' } },
    { map: 'home', obj: 'board', done: { hyp: 'h_builders' } },
  ];
  // the Stolen Ledger: a peaceful investigation (no fights in any of its places)
  const LEDGER = [
    { map: 'home', obj: 'closet', done: { item: 'bat' } },
    { map: 'home', obj: 'counter', done: { item: 'flashlight' } },
    { map: 'home', obj: 'computer', done: { clue: 'ledger_rumor' } },
    { map: 'temple', obj: 'kessler', done: { flag: 'met_kessler' } },
    { map: 'temple', obj: 'visitorlog', done: { clue: 'visitor_log' } },
    { map: 'temple', obj: 'grate', done: { clue: 'cut_grate' } },
    { map: 'home', obj: 'homeshelf', done: g => g.st.items.overdue || g.st.flags.returned_book },
    { map: 'library', obj: 'librarian', done: { item: 'libcard' } },
    { map: 'library', obj: 'microfiche', done: { clue: 'pell_fine' } },
    { map: 'library', obj: 'pullbook', done: { flag: 'lib_secret' } },
    { map: 'library', obj: 'crowbarchest', done: { item: 'crowbar' } },
    { map: 'library', obj: 'tunnelmap', done: { clue: 'tunnel_map' } },
    { map: 'under', obj: 'stashboards', done: g => g.st.persist['under/stashboards'] === 'open' },
    { map: 'under', obj: 'ledgerchest', done: g => !!(g.st.items.ledger || g.st.flags.ledger_returned) },
    { map: 'under', obj: 'laptop', done: { clue: 'sock_dashboard' } },
    { map: 'home', obj: 'board', done: { hyp: ['h_smear', 'h_pell'] } },
    { map: 'temple', obj: 'kessler', done: { flag: 'ledger_returned' } },
  ];
  const isDone = (g, t) => typeof t.done === 'function' ? !!t.done(g) : G.cond(g, t.done);

  function make(skill, seed, opts) {
    return Object.assign({ skill, S: SKILL[skill] || SKILL.decent, rand: G.rng32((seed >>> 0) || 7), plan: PLAN, task: null, dist: null, distKey: '', distT: 0,
      threat: {}, held: false, holdT: 0, flashQ: 0, lastX: 0, lastY: 0, stuckT: 0, jig: 0, jx: 0, jy: 0, actT: 0, baitT: 0, seq: 0, seqT: 0, log: [] }, opts || {});
  }
  function currentTask(g, b) {
    for (const t of b.plan) if (!isDone(g, t)) return t;
    return null;
  }

  // ------------------------------------------------------------------ navigation
  // exits graph: which exit of map A leads toward map B
  function exitTo(g, toMap) {
    const seen = { [g.mapId]: null }, q = [g.mapId];
    while (q.length) {
      const m = q.shift();
      for (const o of D.maps[m].objs) {
        if (o.k !== 'exit' || seen[o.to] !== undefined) continue;
        if (o.needs && !G.cond(g, o.needs)) continue;
        if (o.show && !G.cond(g, o.show)) continue;
        seen[o.to] = m === g.mapId ? o : seen[m];
        if (o.to === toMap) return seen[o.to];
        q.push(o.to);
      }
    }
    return null;
  }
  let SWIM = false;                                                  // a task marked swim: paths may cross water
  const lowGround = (g, i) => { const E = g.mc.elev; return !E || !E.any || g.mapId !== 'avalon' || (E.zb[i] < 2 && E.ramp[i] < 0); };   // in the city the autopilot keeps to street level
  // out in the country it climbs: two tiles connect if their ground is within a step, or along a flight of stairs (in at the bottom, out at the top)
  function linked(g, i, j, dx, dy) {
    const E = g.mc.elev; if (!E || !E.any || g.mapId === 'avalon') return true;
    const ri = E.ramp[i], rj = E.ramp[j];
    if (ri < 0 && rj < 0) return Math.abs(E.zb[i] - E.zb[j]) <= 5;
    if (ri >= 0 && rj >= 0) return ri === rj;
    if (dx && dy) return false;
    const k = ri >= 0 ? ri : rj, other = ri >= 0 ? j : i, sx = ri >= 0 ? dx : -dx, sy = ri >= 0 ? dy : -dy, R = E.ramps[k], z = E.zb[other];
    const low = R.dir === 'n' ? sy > 0 : R.dir === 's' ? sy < 0 : R.dir === 'e' ? sx < 0 : sx > 0, high = R.dir === 'n' ? sy < 0 : R.dir === 's' ? sy > 0 : R.dir === 'e' ? sx > 0 : sx < 0;
    return (low && Math.abs(z - R.z0) <= 5) || (high && Math.abs(z - R.z1) <= 5);
  }
  const passable = (g, i, goal) => (!g.block[i] || (SWIM && g.grid[i] === '~')) && !g.pblock[i] && lowGround(g, i) && (g.grid[i] !== '%' || g.st.items.hat) && (g.grid[i] !== 'G' || g.st.items.gasmask) && (goal[i] || !exitTile(g, i));
  function exitTile(g, i) { if (!g._exitTiles || g._exitMap !== g.mapId) { g._exitMap = g.mapId; g._exitTiles = new Set(); for (const o of g.objs) if (o.k === 'exit' && o.tiles) for (const t of o.tiles) g._exitTiles.add(t); } return g._exitTiles.has(i); }
  function goalTilesFor(g, o) {
    const out = [], E = g.mc.elev;
    if (o.tiles && o.tiles.length && o.k === 'exit') return o.tiles.slice();
    const x0 = Math.floor((o.x - o.w / 2) / T) - 2, x1 = Math.floor((o.x + o.w / 2) / T) + 2, y0 = Math.floor((o.y - o.h / 2) / T) - 2, y1 = Math.floor((o.y + o.h / 2) / T) + 2;
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (tx < 0 || ty < 0 || tx >= g.w || ty >= g.h) continue;
      const i = ty * g.w + tx; if (g.block[i] || g.pblock[i]) continue;
      const cx = (tx + 0.5) * T, cy = (ty + 0.5) * T, bx = clamp(cx, o.x - o.w / 2, o.x + o.w / 2), by = clamp(cy, o.y - o.h / 2, o.y + o.h / 2);
      if (E && E.any && Math.abs((E.ramp[i] >= 0 ? G.rampZ(E.ramps[E.ramp[i]], cx, cy) : E.zb[i]) - (o.el || 0)) >= 10) continue;   // (from another floor you cannot reach it)
      if (Math.hypot(bx - cx, by - cy) <= P.actR - 2.5) out.push(i);
    }
    return out;
  }
  function distField(g, b, goals, key) {
    key = g.mapId + ':' + key + (SWIM ? ':s' : '');
    if (b.distKey === key && b.distT > 0 && b.dist && b.dist.length === g.w * g.h) return b.dist;
    const N = g.w * g.h, d = b.dist && b.dist.length === N ? b.dist : new Int16Array(N), q = new Int32Array(N), goal = new Uint8Array(N);
    d.fill(32000); let h = 0, t = 0;
    for (const i of goals) { goal[i] = 1; d[i] = 0; q[t++] = i; }
    while (h < t) {
      const i = q[h++], x = i % g.w, y = (i / g.w) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= g.w || Y >= g.h) continue;
        const j = Y * g.w + X; if (d[j] <= d[i] + 1 || !passable(g, j, goal) || !linked(g, i, j, dx, dy)) continue;
        if (dx && dy && (!passable(g, y * g.w + X, goal) || !passable(g, Y * g.w + x, goal))) continue;
        d[j] = d[i] + 1; q[t++] = j;
      }
    }
    b.dist = d; b.distKey = key; b.distT = 0.4;
    return d;
  }
  function stepAlong(g, b, d) {
    const p = g.p, i = G.tileOf(g, p.x, p.y); if (i < 0) return [0, 0];
    const x = i % g.w, y = (i / g.w) | 0; let best = d[i], bx = 0, by = 0;
    for (let yy = -1; yy <= 1; yy++) for (let xx = -1; xx <= 1; xx++) {
      const X = x + xx, Y = y + yy; if (X < 0 || Y < 0 || X >= g.w || Y >= g.h || !linked(g, i, Y * g.w + X, xx, yy)) continue;
      const v = d[Y * g.w + X] + (xx && yy ? 0.01 : 0); if (v < best) { best = v; bx = xx; by = yy; }
    }
    let tx = (x + bx + 0.5) * T, ty = (y + by + 0.5) * T;
    if (!bx && !by) return null;                                   // on a goal tile (or stuck)
    const dx = tx - p.x, dy = ty - p.y, l = Math.hypot(dx, dy) || 1;
    return [dx / l, dy / l];
  }
  function goTo(g, b, goals, key) {
    if (!goals.length) return null;
    const d = distField(g, b, goals, key);
    return stepAlong(g, b, d);
  }
  // travel to another map: head for the exit that leads there
  function travel(g, b, map) {
    const ex = exitTo(g, map); if (!ex) return { mx: 0, my: 0 };
    const o = g.objs.find(x => x.k === 'exit' && x.id === ex.id); if (!o) return { mx: 0, my: 0 };
    if (o.d.walk) { const v = goTo(g, b, o.tiles, 'ex' + o.id); if (!v) { const dy = o.y - g.p.y, dx = o.x - g.p.x, l = Math.hypot(dx, dy) || 1; return { mx: dx / l, my: dy / l }; } return { mx: v[0], my: v[1] }; }
    return useObj(g, b, o);
  }
  function useObj(g, b, o) {
    const p = g.p, tg = G.target(g);
    if (tg === o) { b.actT -= C.dt; if (b.actT <= 0) { b.actT = 0.3; return { mx: 0, my: 0, act: true }; } return { mx: 0, my: 0 }; }
    const bx = clamp(p.x, o.x - o.w / 2, o.x + o.w / 2), by = clamp(p.y, o.y - o.h / 2, o.y + o.h / 2), d = Math.hypot(bx - p.x, by - p.y);
    if (d <= P.actR - 1.5) { const a = Math.atan2(o.y - p.y, o.x - p.x); return { mx: Math.cos(a) * 0.2, my: Math.sin(a) * 0.2 }; }   // turn to face it
    const v = goTo(g, b, goalTilesFor(g, o), 'o' + o.id);
    if (!v) { const a = Math.atan2(o.y - p.y, o.x - p.x); return { mx: Math.cos(a), my: Math.sin(a) }; }
    return { mx: v[0], my: v[1] };
  }

  // ------------------------------------------------------------------ fighting
  function hittable(g, f) {
    if (!f.alive || !G.sameLevel(g, f, g.p)) return false;             // up on a roof or down on the street below: not your fight
    if (G.calmNow(g, f) && !G.maskTarget(g, f)) return false;           // a colleague (or a "person"), as far as they know: leave them be
    if (f.ai === 'relay') return f.armed;
    if (f.inv) return false;
    return true;
  }
  function engaged(g) {
    const p = g.p, out = [];
    for (const f of g.foes) {
      if (!f.alive || !G.sameLevel(g, f, p) || (G.calmNow(g, f) && !G.maskTarget(g, f))) continue;
      if (g.mc.rooms.length) { if (f.room !== g.room || !g.room) continue; }
      else if (Math.hypot(f.x - p.x, f.y - p.y) > (f.st === 'idle' ? 45 : 75)) continue;
      out.push(f);
    }
    return out;
  }
  // danger this tick: returns a roll direction or null
  function danger(g, b) {
    const p = g.p, S = b.S;
    const react = (key, fire) => {
      let th = b.threat[key];
      if (!th) { th = b.threat[key] = { at: g.t + S.react * (0.6 + b.rand() * 0.8), go: b.rand() < S.dodge, seen: g.t }; }
      th.seen = g.t;
      return th.go && g.t >= th.at && fire;
    };
    for (const f of g.foes) {
      if (!f.alive) continue;
      const dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx), F = f.F;
      const aimed = Math.abs(angDiff(f.face, a)) < 0.7;
      let hot = false, mode = 'side';
      if (f.st === 'wind' && f.ai !== 'rex' && d < (F.reach || 8) + f.r + 10 && aimed) hot = f.t < 0.22;
      if (f.st === 'aim' && aimed && d < F.range) hot = f.t < 0.2;
      if (f.ai === 'dale') { if (f.st === 'windC' && aimed) hot = f.t < 0.25; if (f.st === 'charge' && aimed && d < 40) hot = true; if (f.st === 'windT' && aimed) hot = f.t < 0.18; }
      if (F.charge && f.ai !== 'dale') { if (f.st === 'windC' && aimed) hot = f.t < 0.25; if (f.st === 'charge' && aimed && d < 40) hot = true; }   // (foes2.js: a dog, a collector, a brute: step aside)
      if (F.bomb && f.st === 'wind' && d < F.bomb.r + 9) { hot = f.t < 0.5; mode = 'away'; }                                       // (a beeping drone or mine: get clear)
      if (f.ai === 'rex') {
        if (f.st === 'wind' && f.atk === 'tail' && d < F.tail.r + 6) { hot = f.t < 0.25; mode = 'away'; }
        else if (f.st === 'wind' && (f.atk === 'slide' || f.atk === 'lunge') && aimed && d < 45) hot = f.t < 0.2;
        else if (f.st === 'wind' && f.atk === 'beam' && d < F.beam.len) hot = f.t < 0.2;
        else if (f.st === 'dash' && aimed && d < 25) hot = true;
      }
      if (hot && react('f' + f.id + f.st + (f.atk || '') + Math.floor(f.t * 2), true)) return rollDir(g, b, a, mode);
    }
    for (const o of g.objs) if (o.k === 'trap' && G.HAZ && G.HAZ[o.d.kind] && o.ph === 'warn' && G.inHaz(g, o, { x: p.x, y: p.y, r: p.r + 5 })) {   // (a trap about to go: get off it)
      const a = o.d.kind === 'laser' ? (o.d.y2 === o.d.y ? Math.atan2(p.y >= o.y ? 1 : -1, 0) : Math.atan2(0, p.x >= o.x ? 1 : -1)) : Math.atan2(p.y - o.y, p.x - o.x);
      if (react('t' + o.id + Math.floor(g.t / 2), true)) return rollDir(g, b, a, 'away');
    }
    for (const s of g.shots) {
      const rx = p.x - s.x, ry = p.y - s.y, sp = Math.hypot(s.vx, s.vy) || 1, along = (rx * s.vx + ry * s.vy) / sp;
      if (along < 0 || along > sp * 0.4) continue;
      const perp = Math.abs(rx * s.vy - ry * s.vx) / sp;
      if (perp < s.r + p.r + 1 && react('s' + s.id, true)) return rollDir(g, b, Math.atan2(s.vy, s.vx), 'side');
    }
    for (const r of g.rings) {
      if (r.hit) continue;
      const d = Math.hypot(p.x - r.x, p.y - r.y), gap = d - r.r;
      if (r.gapW && Math.abs(angDiff(r.gapA, Math.atan2(p.y - r.y, p.x - r.x))) < r.gapW / 2 - 0.15) continue;
      if (gap > 0 && gap < 13 && react('r' + r.id, true)) return rollDir(g, b, Math.atan2(p.y - r.y, p.x - r.x) + Math.PI, 'through');
    }
    return null;
  }
  function rollDir(g, b, a, mode) {
    const p = g.p;
    let cands = mode === 'away' ? [a] : mode === 'through' ? [a + Math.PI, a + Math.PI / 2, a - Math.PI / 2] : [a + Math.PI / 2, a - Math.PI / 2, a + Math.PI * 0.75, a - Math.PI * 0.75];
    if (mode === 'side' && b.rand() < 0.5) cands = [cands[1], cands[0], cands[3], cands[2]];
    for (const c of cands) { const x = p.x + Math.cos(c) * 22, y = p.y + Math.sin(c) * 22, i = G.tileOf(g, x, y); if (i >= 0 && !g.block[i] && !g.pblock[i] && G.charAt(g, x, y) !== '%') return c; }
    return cands[0];
  }
  // can you walk straight there without a step up or down (stairs taken along their length are fine)?
  function flatLine(g, x0, y0, x1, y1, z) {
    const E = g.mc.elev, n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 3);
    for (let i = 1; i <= n; i++) {                                         // (up to and including the far end: a ledge in the last stretch counts)
      const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, t = G.tileOf(g, x, y); if (t < 0) return false;
      const s = E.ramp[t] >= 0 ? G.rampZ(E.ramps[E.ramp[t]], x, y) : E.zb[t]; if (Math.abs(s - z) > 4) return false; z = s;
    }
    return true;
  }
  function fight(g, b, foes) {
    const p = g.p, S = b.S, cmd = { mx: 0, my: 0, atk: false, held: false, roll: false, item: false };
    // 1. dodge
    if (p.rollCd <= 0) { const r = danger(g, b); if (r != null) { cmd.mx = Math.cos(r); cmd.my = Math.sin(r); cmd.roll = true; b.held = false; return cmd; } }
    // keep charging a spin
    if (b.held) { b.holdT += C.dt; cmd.held = true; if (b.holdT >= P.spin.charge + 0.04) { cmd.held = false; b.held = false; } return cmd; }
    // 2. low on hearts: grab a heart if one is near
    if (p.hp <= 2) { const h = g.pickups.find(k => k.kind === 'heart' && Math.hypot(k.x - p.x, k.y - p.y) < 70 && Math.abs((k.el || 0) - (p.el || 0)) < 5 && (!g.mc.rooms.length || G.roomAt(g, k.x, k.y) === g.room) && (!g.mc.elev.any || flatLine(g, p.x, p.y, k.x, k.y, p.el || 0))); if (h) { const a = Math.atan2(h.y - p.y, h.x - p.x); cmd.mx = Math.cos(a); cmd.my = Math.sin(a); return cmd; } }
    // 3. pick a target
    let tg = null, td = 1e9;
    for (const f of foes) { if (!hittable(g, f)) continue; const d = Math.hypot(f.x - p.x, f.y - p.y) - f.r; if (d < td) { td = d; tg = f; } }
    const cam = S.camera && g.st.items.camera && p.cam >= 1;
    // disguised interns: flash them, or turn your back to bait them
    if (!tg) {
      const dis = foes.filter(f => f.alive && f.disguised).sort((a, c) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(c.x - p.x, c.y - p.y))[0];
      if (dis) {
        const d = Math.hypot(dis.x - p.x, dis.y - p.y), a = Math.atan2(dis.y - p.y, dis.x - p.x);
        if (cam && d < 40) { if (Math.abs(angDiff(p.face, a)) < P.camera.half - 0.08) cmd.item = true; else { cmd.mx = Math.cos(a) * 0.3; cmd.my = Math.sin(a) * 0.3; } return cmd; }
        if (d > 13) { cmd.mx = Math.cos(a) * 0.8; cmd.my = Math.sin(a) * 0.8; return cmd; }
        cmd.mx = -Math.cos(a) * 0.35; cmd.my = -Math.sin(a) * 0.35; return cmd;          // walk away: back turned
      }
      // Rex in his core with no relay up yet, etc.: keep moving
      const any = foes.find(f => f.alive && f.ai !== 'relay');
      if (any) { const a = Math.atan2(p.y - any.y, p.x - any.x) + 1.2; cmd.mx = Math.cos(a) * 0.6; cmd.my = Math.sin(a) * 0.6; }
      return cmd;
    }
    const dx = tg.x - p.x, dy = tg.y - p.y, d = Math.hypot(dx, dy) - tg.r, a = Math.atan2(dy, dx);
    const ae = a + (b.rand() - 0.5) * S.err;
    // 4. the camera: shields, groups, relays, Rex
    if (cam && d < P.camera.range * 0.85 && G.los(g, p.x, p.y, tg.x, tg.y)) {
      const inCone = foes.filter(f => f.alive && Math.hypot(f.x - p.x, f.y - p.y) < P.camera.range && Math.abs(angDiff(a, Math.atan2(f.y - p.y, f.x - p.x))) < P.camera.half).length;
      const want = (tg.ai === 'dale' && tg.st !== 'dazed' && tg.stun <= 0) || (tg.ai === 'relay' && d > 8) || (tg.ai === 'rex' && tg.stun <= 0 && tg.phase >= 2 && b.rand() < 0.02) || (inCone >= 3 && b.rand() < 0.05);
      if (want) { if (Math.abs(angDiff(p.face, a)) < P.camera.half - 0.08) { cmd.item = true; return cmd; } cmd.mx = Math.cos(a) * 0.25; cmd.my = Math.sin(a) * 0.25; return cmd; }
    }
    // 5. Big Dale: never hit the shield
    if (tg.ai === 'dale' && tg.st !== 'dazed' && tg.stun <= 0) {
      const front = Math.abs(angDiff(tg.face, Math.atan2(p.y - tg.y, p.x - tg.x))) < tg.F.guard + 0.15;
      if (front) {
        if (S.bait && d < 18) { const aa = a + Math.PI + 0.9 * (b.seq % 2 ? 1 : -1); cmd.mx = Math.cos(aa); cmd.my = Math.sin(aa); return cmd; }
        const aa = a + Math.PI / 2 * (b.seq % 2 ? 1 : -1); cmd.mx = Math.cos(aa) * 0.9 + Math.cos(a) * 0.3; cmd.my = Math.sin(aa) * 0.9 + Math.sin(a) * 0.3; b.seqT += C.dt; if (b.seqT > 2.5) { b.seqT = 0; b.seq++; }
        return cmd;
      }
    }
    const W = G.weaponOf(g), reach = W.reach - 1.2;
    // 5b. Mr. Galleria is hard plastic while you watch it (and the lights are on): flash it, or turn your
    //     back, charge a spin and let it come. In the dark, or stunned, just hit it.
    if (tg.ai === 'galleria' && g.lightsT <= 0 && tg.stun <= 0) {
      if (cam && d < P.camera.range * 0.8 && G.los(g, p.x, p.y, tg.x, tg.y)) { if (Math.abs(angDiff(p.face, a)) < P.camera.half - 0.08) { cmd.item = true; return cmd; } cmd.mx = Math.cos(a) * 0.25; cmd.my = Math.sin(a) * 0.25; return cmd; }
      if (S.spin) {
        if (!p.charging) {
          const aw = a + Math.PI; if (Math.abs(angDiff(p.face, aw)) > 0.5 || d < 12) { cmd.mx = Math.cos(aw) * 0.6; cmd.my = Math.sin(aw) * 0.6; return cmd; }
          if (p.swingT <= 0 && p.rest <= 0) { cmd.atk = true; cmd.held = true; }
          return cmd;
        }
        cmd.held = !(p.chargeT >= P.spin.charge && d < W.spin.r - 1.5);
        return cmd;
      }
      const aw = a + Math.PI + 0.7; cmd.mx = Math.cos(aw); cmd.my = Math.sin(aw); return cmd;
    }
    // 6. close in and swing
    if (d > reach) {
      const climb = g.mc.elev.any && !flatLine(g, p.x, p.y, tg.x, tg.y, p.el || 0);     // a ledge, a dais or a stairwell in between: take the stairs
      let v = (d > 14 && !G.los(g, p.x, p.y, tg.x, tg.y)) || climb ? goTo(g, b, [G.tileOf(g, tg.x, tg.y)].filter(i => i >= 0), 'f' + G.tileOf(g, tg.x, tg.y)) : null;
      if (!v) v = [Math.cos(ae), Math.sin(ae)];
      cmd.mx = v[0]; cmd.my = v[1];
      return cmd;
    }
    cmd.mx = Math.cos(ae) * 0.3; cmd.my = Math.sin(ae) * 0.3;
    if (p.swingT <= 0 && p.rest <= 0) {
      cmd.atk = true; cmd.held = true;
      const near = foes.filter(f => hittable(g, f) && Math.hypot(f.x - p.x, f.y - p.y) < W.spin.r + f.r).length;
      if (S.spin && (near >= 2 || (tg.boss && tg.stun > 0.8))) { b.held = true; b.holdT = 0; }
    }
    return cmd;
  }

  // ------------------------------------------------------------------ the brain
  function think(g, b) {
    const p = g.p, S = b.S, cmd = { mx: 0, my: 0, atk: false, held: false, roll: false, item: false, act: false };
    if (S.idle || p.down) return cmd;
    for (const k in b.threat) if (g.t - b.threat[k].seen > 1) delete b.threat[k];
    b.distT -= C.dt;
    // stuck? jiggle
    const mv = Math.hypot(p.x - b.lastX, p.y - b.lastY); b.lastX = p.x; b.lastY = p.y;
    if (b.jig > 0) { b.jig -= C.dt; return Object.assign(cmd, { mx: b.jx, my: b.jy }); }
    // rolling boulders: get out of the lane (or roll through)
    if (p.rollCd <= 0 && !p.swim && g.shots.some(s => s.kind === 'boulder')) { const r = danger(g, b); if (r != null) { b.held = false; return Object.assign(cmd, { mx: Math.cos(r), my: Math.sin(r), roll: true }); } }
    { const dk = offDeck(g, b); if (dk) return Object.assign(cmd, dk); }   // up on a balcony with nothing to do there: back to the ladder
    const foes = engaged(g).filter(f => f.alive && !(f.ai === 'relay' && !f.armed) && !(f.ai === 'rex' && f.st === 'idle' && g.room !== f.room));
    let out;
    const live = foes.filter(f => f.ai !== 'relay' || f.armed);
    if (live.length && (g.mc.rooms.length || live.some(f => f.st !== 'idle' || f.boss) || live.some(f => Math.hypot(f.x - p.x, f.y - p.y) < 40))) out = fight(g, b, foes);
    else out = errand(g, b);
    Object.assign(cmd, out);
    const want = Math.hypot(cmd.mx, cmd.my) > 0.5 && !cmd.roll;
    if (want && mv < 0.05 && p.stun <= 0 && p.swingT <= 0) { b.stuckT += C.dt; if (b.stuckT > 0.6) { b.stuckT = 0; const a = b.rand() * TAU; b.jx = Math.cos(a); b.jy = Math.sin(a); b.jig = 0.25; b.distT = 0; } }
    else b.stuckT = 0;
    return cmd;
  }
  // the autopilot's map has one floor per tile, so on a deck (a balcony, a catwalk) it thinks it is standing underneath it.
  // Unless what it is after is up there too, it walks back to the nearest ladder or stair that reaches this height.
  function offDeck(g, b) {
    const E = g.mc.elev, p = g.p; if (!E || !E.any || !g.mc.rooms.length) return null;
    const i = G.tileOf(g, p.x, p.y); if (i < 0 || E.ramp[i] >= 0) return null;
    const zh = E.zhi[i]; if (!(zh === zh) || Math.abs((p.el || 0) - zh) > 3 || Math.abs(zh - E.zb[i]) < 6) return null;
    const t = b.task || currentTask(g, b), o = t && t.obj ? g.objs.find(x => x.id === t.obj) : null; if (o && Math.abs((o.el || 0) - zh) < 6) return null;
    let best = null, bd = 1e9;
    for (const R of E.ramps) { if (Math.abs(R.z1 - zh) > 3 && Math.abs(R.z0 - zh) > 3) continue; const cx = (R.x0 + R.x1 + 1) / 2 * T, cy = (R.y0 + R.y1 + 1) / 2 * T, d = Math.hypot(cx - p.x, cy - p.y); if (d < bd) { bd = d; best = [cx, cy]; } }
    if (!best || bd > 40 * T) return null;
    const dx = best[0] - p.x, dy = best[1] - p.y, l = Math.hypot(dx, dy) || 1;
    return Math.abs(dx) > 3 ? { mx: Math.sign(dx), my: dy / l * 0.6 } : { mx: dx / l, my: dy / l };   // (along the deck first, then onto the ladder)
  }
  function errand(g, b) {
    const p = g.p, t = b.task = currentTask(g, b);
    SWIM = !!(t && t.swim) || !!g.mc.M.swimRoute;           // in a level with a swim room, the way back crosses water too
    if (!t) return { mx: 0, my: 0 };
    if (t.coins) return farm(g, b);
    if (t.map && t.map !== g.mapId) return travel(g, b, t.map);
    if (t.obj) { const o = g.objs.find(x => x.id === t.obj && x.live); if (!o) return { mx: 0, my: 0 }; return useObj(g, b, o); }
    if (t.flash) {
      const o = g.objs.find(x => x.id === t.flash); if (!o) return { mx: 0, my: 0 };
      // stand a few tiles straight below / beside it, face it, flash
      const d = Math.hypot(o.x - p.x, o.y - p.y), a = Math.atan2(o.y - p.y, o.x - p.x), sx = Math.floor(o.x / T), sy = Math.floor(o.y / T);
      if (d < 40 && Math.abs(angDiff(p.face, a)) < P.camera.half - 0.1 && G.los(g, p.x, p.y, o.x, o.y)) return p.cam >= 1 ? { mx: 0, my: 0, item: true } : { mx: 0, my: 0 };
      const spots = [[0, 3], [3, 0], [-3, 0], [0, -3], [0, 2], [2, 0]].map(([ax, ay]) => (sy + ay) * g.w + sx + ax).filter(i => i >= 0 && i < g.w * g.h && !g.block[i] && !g.pblock[i]);
      const here = G.tileOf(g, p.x, p.y);
      if (spots.includes(here)) { const fa = Math.abs(o.x - p.x) > Math.abs(o.y - p.y) ? (o.x > p.x ? [1, 0] : [-1, 0]) : (o.y > p.y ? [0, 1] : [0, -1]); return { mx: fa[0] * 0.3, my: fa[1] * 0.3 }; }
      const v = goTo(g, b, spots, 'fl' + o.id); return v ? { mx: v[0], my: v[1] } : { mx: Math.cos(a), my: Math.sin(a) };
    }
    if (t.push) {                                     // a block onto a plate: stand behind it, lean in, again until it is there
      const o = g.pushes.find(x => x.id === t.push); if (!o || o.mv) return { mx: 0, my: 0 };
      // stuck, or shoved past its plate or off its line: walk up to it and PUT BACK (USE), then start again
      { const pl = g.objs.find(x => x.k === 'plate' && x.d && t.done && x.d.set === t.done.flag), [ddx, ddy] = t.dir;
        const off = !!pl && (ddx ? (o.ty !== pl.ty || Math.sign(pl.tx - o.tx) !== ddx) : (o.tx !== pl.tx || Math.sign(pl.ty - o.ty) !== ddy));
        const ps = (b.pushStall = b.pushStall || {})[t.push] || (b.pushStall[t.push] = { at: '', t: g.t }), at = o.tx + ',' + o.ty; if (ps.at !== at) { ps.at = at; ps.t = g.t; }
        if ((off || g.t - ps.t > 8) && G.actable(g, o)) {
          if (Math.hypot(o.x - p.x, o.y - p.y) > 9) { const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([ax, ay]) => (o.ty + ay) * g.w + o.tx + ax).filter(i => i >= 0 && !g.block[i] && !g.pblock[i]); const v = goTo(g, b, nb, 'pb' + t.push + '@' + at); return v ? { mx: v[0], my: v[1] } : { mx: (o.x - p.x) / 9, my: (o.y - p.y) / 9 }; }
          G.faceTo(p, o.x - p.x, o.y - p.y); ps.t = g.t; return { mx: 0, my: 0, act: true };
        } }
      const [dx, dy] = t.dir, sx = o.tx - dx, sy = o.ty - dy, stand = sy * g.w + sx, here = G.tileOf(g, p.x, p.y), cx = (sx + 0.5) * T, cy = (sy + 0.5) * T;
      if (here !== stand || Math.hypot(cx - p.x, cy - p.y) > 2.5) { const v = goTo(g, b, [stand], 'pu' + t.push + '@' + o.tx + ',' + o.ty); return v && here !== stand ? { mx: v[0], my: v[1] } : { mx: (cx - p.x) / 6, my: (cy - p.y) / 6 }; }
      return { mx: dx || (cx - p.x) * 0.3, my: dy || (cy - p.y) * 0.3 };
    }
    if (t.sensors) {
      const ss = g.objs.filter(o => o.k === 'sensor' && o.group === t.sensors), cx = (t.at[0] + 0.5) * T, cy = (t.at[1] + 0.5) * T;
      if (Math.hypot(cx - p.x, cy - p.y) > 4) { const v = goTo(g, b, [G.tileOf(g, cx, cy)], 'sp' + t.sensors); return v ? { mx: v[0], my: v[1] } : { mx: (cx - p.x) / 10, my: (cy - p.y) / 10 }; }
      const next = ss.find(o => o.lit <= 0.25);
      if (!next) return { mx: 0, my: 0 };
      if (p.cam < 1 || (ss.every(o => o.lit <= 0) && p.cam < ss.length) || p.cam < ss.filter(o => o.lit <= 0.25).length) return { mx: 0, my: 0 };   // wait for a charge for every dark lens
      const a = Math.atan2(next.y - p.y, next.x - p.x);
      if (Math.abs(angDiff(p.face, a)) < P.camera.half - 0.06) return { mx: 0, my: 0, item: true };
      return { mx: Math.cos(a) * 0.2, my: Math.sin(a) * 0.2 };
    }
    if (t.room) {
      const r = G.roomById(g, t.room); if (!r) return { mx: 0, my: 0 };
      const goals = []; for (let ty = r.y0; ty <= r.y1; ty++) for (let tx = r.x0; tx <= r.x1; tx++) { const i = ty * g.w + tx; if (!g.block[i] && !g.pblock[i]) goals.push(i); }
      const v = goTo(g, b, goals, 'r' + t.room);
      if (v) return { mx: v[0], my: v[1] };
      const cx = (r.x0 + r.x1 + 1) / 2 * T, cy = (r.y0 + r.y1 + 1) / 2 * T, a = Math.atan2(cy - p.y, cx - p.x);
      return { mx: Math.cos(a) * 0.6, my: Math.sin(a) * 0.6 };
    }
    return { mx: 0, my: 0 };
  }
  function farm(g, b) {
    if (g.mapId !== 'avalon') return travel(g, b, 'avalon');
    const p = g.p;
    const coin = g.pickups.find(k => k.kind === 'coin');
    if (coin) { const a = Math.atan2(coin.y - p.y, coin.x - p.x); return { mx: Math.cos(a), my: Math.sin(a) }; }
    let best = null, bd = 1e9;
    for (const o of g.objs) if (o.k === 'prop' && o.live && o.hp > 0) { const d = Math.hypot(o.x - p.x, o.y - p.y); if (d < bd) { bd = d; best = o; } }
    if (!best) { const o = g.objs.find(x => x.id === 'mia'); return o && !g.st.clues.ufo_prank ? useObj(g, b, o) : { mx: 0, my: 0 }; }
    if (bd < G.weaponOf(g).reach + best.w / 2 - 1) { const a = Math.atan2(best.y - p.y, best.x - p.x); return { mx: Math.cos(a) * 0.2, my: Math.sin(a) * 0.2, atk: Math.abs(angDiff(p.face, a)) < 0.6 && p.swingT <= 0 && p.rest <= 0, held: true }; }
    const v = goTo(g, b, goalTilesFor(g, Object.assign({}, best, { w: best.w + 6, h: best.h + 6 })), 'pr' + best.id + best.x);
    return v ? { mx: v[0], my: v[1] } : { mx: (best.x - p.x) / 20, my: (best.y - p.y) / 20 };
  }

  // ------------------------------------------------------------------ answering the UI
  // returns a short log string (for the sim) and applies the bot's choices through the Game API
  function ui(g, b, u) {
    const S = b.S, st = g.st;
    switch (u.type) {
      case 'talk':
        if (u.choices) {
          const want = !st.items.lockpicks ? 'lockpicks' : (!st.items.foil && !st.items.hat) ? 'foil' : null;
          let c = u.choices.find(x => x.do && x.do.buy === want && st.coins >= C.economy.prices[want]);
          if (!c) c = u.choices[u.choices.length - 1];
          G.choose(g, c);
        }
        return;
      case 'ui':
        if (u.ui === 'forum') {
          for (const t of G.threads(g)) {
            if (S.read === 'needed' && !['dana', 'deadair', 'hat', 'blink'].includes(t.id)) continue;
            G.readThread(g, t.id);
            if (t.op.clue) G.takeClue(g, t.id, t.op.clue);
            for (const p of G.posts(g, t)) if (p.clue && (S.read === 'all' || ['van_photo', 'dead_air', 'anchor_still', 'ufo_lights'].includes(p.clue))) G.takeClue(g, t.id, p.clue);
          }
        } else if (u.ui === 'board') {
          const have = Object.keys(st.clues);
          if (b.skill === 'sloppy') for (let k = 0; k < 2; k++) G.connect(g, have[(b.rand() * have.length) | 0], have[(b.rand() * have.length) | 0]);
          for (const id in D.hyps) { const H = D.hyps[id]; if (!H.false && st.clues[H.a] && st.clues[H.b]) G.connect(g, H.a, H.b); }
        } else if (u.ui === 'keypad') G.keypad(g, u.node, u.node.code || '0333');   // (it read the note)
        else if (u.node && u.node.pick) G.picked(g, u.node);   // (main.js: the lockpick and every other mini-game; the bots win them all)
        return;
      case 'ending': G.morning(g); return;
    }
  }

  root.Bots = { make, think, ui, PLAN, LEDGER, ARCHIVES, LODGE, BUNKER, MALL, PYRAMID, SKILL, currentTask };
})(typeof window !== 'undefined' ? window : globalThis);
