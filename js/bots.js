// ============================================================================
// FLAT EARTH: bot fighters. They send the same command as a thumb would.
// Skill (CONFIG.skills) sets reaction, aim noise, how much they lead a moving target,
// how often they roll out of a shot's path or back from the edge, how much they respect
// the edge and cracking ground, strafing, and super use. Flags switch single skills off
// for tools/sim.js (noRoll, noLead, noRecover, noSuper, tap = aim with taps only).
// ============================================================================
(function (root) {
  'use strict';
  const C = root.CONFIG, F = C.fighter, TAU = Math.PI * 2;
  const Gm = () => root.Game;
  const PREF = { truther: 40, agent: 18, grey: 58, bigfoot: 42 };   // favourite fighting distance
  const DIRS = []; for (let k = 0; k < 16; k++) DIRS.push([Math.cos(k / 16 * TAU), Math.sin(k / 16 * TAU)]);

  function makeBrain(f, skill, flags, seed) {
    const G = Gm();
    return {
      skill, sk: Object.assign({}, C.skills[skill]), flags: flags || {}, rand: G.rng32(seed >>> 0 || 7),
      thinkT: 0, target: -1, reactT: 0, mx: 0, my: 0, dirK: 16, err: 0, gapT: 0, charging: false,
      strafe: 1, strafeT: 0, seen: new WeakSet(), wellSeen: new WeakSet(), teeterPlan: null, supT: 0, pref: f.H.pref || PREF[f.hero] || 40,
    };
  }
  const gauss = r => (r() + r() + r() - 1.5) * 1.15;

  function think(g, f, b) {
    const G = Gm(), sk = b.sk, fl = b.flags, H = f.H, s = H.shot, r = b.rand;
    const cmd = { mx: 0, my: 0, hold: false, ax: 0, ay: 0, fire: false, auto: false, roll: false, sup: false, sx: 0, sy: 0, sauto: false };
    if (!f.alive || f.air || g.phase !== 'play') return cmd;
    b.thinkT -= C.dt; b.reactT -= C.dt; b.gapT -= C.dt; b.strafeT -= C.dt; b.supT -= C.dt;

    // ---- 1. over the void: roll (or stomp) back, if this bot is good enough
    if (f.teeter > 0) {
      if (!b.teeterPlan) b.teeterPlan = { save: !fl.noRecover && r() < sk.recover, at: f.teeter - (0.05 + r() * 0.14 * (1.6 - sk.recover)) };
      const P = b.teeterPlan;
      if (P.save && f.teeter <= P.at) {
        const d = safest(g, f, 15);
        if (G.rollReady(f)) { cmd.roll = true; cmd.mx = d[0]; cmd.my = d[1]; }
        else if (H.super && H.super.kind === 'stomp' && f.sup >= F.superMax && !fl.noSuper) { cmd.sup = true; cmd.sx = d[0] * 0.6; cmd.sy = d[1] * 0.6; }
      }
      return cmd;
    }
    b.teeterPlan = null;

    // ---- 2. dodge: a shot about to hit, a rock about to land, a well next to the void
    if (!fl.noRoll && G.rollReady(f) && f.stun <= 0) {
      let dodge = null;
      for (const sh of g.shots) {
        if (g.fighters[sh.owner].team === f.team || b.seen.has(sh)) continue;
        const rx = f.x - sh.x, ry = f.y - sh.y, v2 = sh.vx * sh.vx + sh.vy * sh.vy, tc = (rx * sh.vx + ry * sh.vy) / v2;
        if (tc <= 0 || tc > 0.3) continue;
        const cx = sh.x + sh.vx * tc - f.x, cy = sh.y + sh.vy * tc - f.y;
        if (Math.hypot(cx, cy) > F.r + sh.r + 0.9) continue;
        b.seen.add(sh);
        if (r() < sk.dodge) { const v = Math.sqrt(v2); dodge = side(g, f, -sh.vy / v, sh.vx / v); break; }
      }
      if (!dodge) for (const rk of g.rocks) {
        if (g.fighters[rk.owner].team === f.team || b.seen.has(rk) || rk.T - rk.t > 0.32) continue;
        const own = g.fighters[rk.owner];
        if (Math.hypot(f.x - rk.tx, f.y - rk.ty) > own.H.shot.splash + F.r + 1) continue;
        b.seen.add(rk);
        if (r() < sk.dodge) { const dx = f.x - rk.tx, dy = f.y - rk.ty, l = Math.hypot(dx, dy) || 1; dodge = side(g, f, dx / l, dy / l, true); }
      }
      if (!dodge) for (const w of g.wells) {
        if (g.fighters[w.owner].team === f.team || !w.on || b.wellSeen.has(w)) continue;
        const d = Math.hypot(f.x - w.x, f.y - w.y), S = g.fighters[w.owner].H.super;
        if (d > S.r) continue;
        b.wellSeen.add(w);
        if (r() < sk.dodge + 0.25) { const l = d || 1; dodge = side(g, f, (f.x - w.x) / l, (f.y - w.y) / l, true); }
      }
      if (dodge) { cmd.roll = true; cmd.mx = dodge[0]; cmd.my = dodge[1]; b.charging = false; return cmd; }
    }

    // ---- 3. decide (target + where to stand), a few times a second
    if (b.thinkT <= 0) {
      b.thinkT = sk.think * (0.8 + r() * 0.4);
      pickTarget(g, f, b);
      move(g, f, b);
      if (b.strafeT <= 0) { b.strafe = r() < 0.5 ? -1 : 1; b.strafeT = 0.8 + r() * 1.6; }
    }
    cmd.mx = b.mx; cmd.my = b.my;
    const T = b.target >= 0 ? g.fighters[b.target] : null;
    if (!T || !G.targetable(T) || f.stun > 0 || f.daze > 0 || f.rollT > 0) { b.charging = false; return cmd; }

    // ---- 4. super
    if (!fl.noSuper && H.super && f.sup >= F.superMax && b.supT <= 0) {
      b.supT = 0.25;
      const sp = superPlan(g, f, b, T);
      if (sp && r() < 0.35 + sk.supers * 0.5) { cmd.sup = true; cmd.sx = sp[0]; cmd.sy = sp[1]; return cmd; }
    }

    // ---- 5. aim + fire
    if (b.reactT > 0) return cmd;
    const d = Math.hypot(T.x - f.x, T.y - f.y);
    const reach = s.kind === 'pellet' ? s.range * 0.85 : s.kind === 'rock' ? s.range : s.range * 0.95;
    const inRange = d <= reach + (s.kind === 'rock' ? s.splash * 0.5 : 0) && (s.kind === 'rock' || G.los(g, f.x, f.y, T.x, T.y));
    if (!inRange) { if (b.charging) { b.charging = false; } return cmd; }
    if (fl.tap) {
      if (b.gapT <= 0 && f.ammo >= 1 && f.fireCd <= 0 && !f.burst) { cmd.fire = true; cmd.auto = true; b.gapT = gap(sk, r); }
      return cmd;
    }
    const lead = fl.noLead ? 0 : sk.lead;
    // where the target will be in t seconds: walking keeps going, a knockback slide fades out
    const fr = F.friction, at = t => { const k = (1 - Math.exp(-fr * t)) / fr; return [T.x + (T.mvx * t + T.kvx * k) * lead, T.y + (T.mvy * t + T.kvy * k) * lead]; };
    let px = T.x, py = T.y;
    if (s.kind === 'rock') {
      [px, py] = at(s.flight[0] + (s.flight[1] - s.flight[0]) * Math.min(1, d / s.range));
    } else {
      const spd = s.speed; let t = d / spd;
      for (let i = 0; i < 2; i++) { [px, py] = at(t); t = Math.hypot(px - f.x, py - f.y) / spd; }
    }
    const a = Math.atan2(py - f.y, px - f.x) + b.err, dd = Math.hypot(px - f.x, py - f.y);
    const mag = s.kind === 'rock' ? Math.min(1, dd / s.range) * (1 + b.err * 0.6) : 1;
    cmd.ax = Math.cos(a) * mag; cmd.ay = Math.sin(a) * mag;
    if (s.kind === 'probe') {
      if (!b.charging && f.ammo >= 1 && f.fireCd <= 0 && b.gapT <= 0) b.charging = d > 30 && r() < sk.charge ? 'full' : 'quick';
      if (b.charging) {
        const want = b.charging === 'full' ? s.charge : 0.05;
        if (f.holdT >= want) { cmd.fire = true; b.charging = false; b.gapT = gap(sk, r); b.err = gauss(r) * sk.aimErr; }
        else cmd.hold = true;
      }
      return cmd;
    }
    if (b.gapT <= 0 && f.ammo >= 1 && f.fireCd <= 0 && !f.burst) {
      if (s.kind === 'pellet' && d > s.range * 0.75 && r() < sk.burst) return cmd;        // good shotgunners walk in first
      cmd.fire = true; b.gapT = gap(sk, r); b.err = gauss(r) * sk.aimErr;
    }
    return cmd;
  }
  const gap = (sk, r) => (1 - sk.burst) * 0.7 + r() * 0.25;

  // the direction (unit) toward the most solid ground, for a roll back from the edge
  function safest(g, f, dist) {
    const G = Gm(); let best = null, bv = -1e9;
    for (const [dx, dy] of DIRS) {
      const v = G.edgeAt(g, f.x + dx * dist, f.y + dy * dist) + (G.ground(g, f.x + dx * 6, f.y + dy * 6) ? 6 : 0) - (G.blockAt(g, f.x + dx * 8, f.y + dy * 8) ? 8 : 0);
      if (v > bv) { bv = v; best = [dx, dy]; }
    }
    return best;
  }
  // roll sideways (either way) or straight along (nx, ny) when `away`; null if both ends are over the void
  function side(g, f, nx, ny, away) {
    const G = Gm(), L = F.roll.speed * F.roll.time;
    const opts = away ? [[nx, ny], [-ny, nx], [ny, -nx]] : [[nx, ny], [-nx, -ny]];
    let best = null, bv = 3;
    for (const [dx, dy] of opts) {
      const x = f.x + dx * L, y = f.y + dy * L;
      const v = G.ground(g, x, y) && !G.warnAt(g, x, y) ? G.edgeAt(g, x, y) - (G.blockAt(g, x, y) ? 6 : 0) : -1;
      if (v > bv) { bv = v; best = [dx, dy]; }
    }
    return best;
  }

  function pickTarget(g, f, b) {
    const G = Gm(); let best = -1, bs = 1e9;
    for (const o of g.fighters) {
      if (o.team === f.team || !G.targetable(o)) continue;
      const d = Math.hypot(o.x - f.x, o.y - f.y);
      if (d > 150) continue;
      let sc = d - o.pct * 0.08 - (G.edgeAt(g, o.x, o.y) < 14 ? 10 : 0) + (G.los(g, f.x, f.y, o.x, o.y) ? 0 : 22) + (o.id === b.target ? -10 : 0) + (o.teeter > 0 ? -25 : 0);
      if (sc < bs) { bs = sc; best = o.id; }
    }
    if (best !== b.target) { b.target = best; b.reactT = b.sk.react[0] + b.rand() * (b.sk.react[1] - b.sk.react[0]); b.charging = false; }
  }

  // walking distance (in tiles) to fighter T over solid ground, around walls (cached per target tile)
  function flow(g, T) {
    const G = Gm(), n = g.cols, ti = G.idx(g, T.x, T.y);
    const cache = g._flow || (g._flow = {}), key = ti + ':' + g.edgeVer + ':' + g.blkVer;
    const c = cache[T.id];
    if (c && c.key === key) return c.d;
    const d = (c && c.d) || new Float32Array(n * n), q = (c && c.q) || new Int32Array(n * n);
    d.fill(1e9);
    if (ti < 0) { cache[T.id] = { key, d, q }; return d; }
    let h = 0, tl = 0; d[ti] = 0; q[tl++] = ti;
    const open = i => g.tiles[i] === 1 && !g.blk[i];
    while (h < tl) {
      const i = q[h++], x = i % n, y = (i / n) | 0, nd = d[i] + 1;
      if (x > 0 && open(i - 1) && d[i - 1] > nd) { d[i - 1] = nd; q[tl++] = i - 1; }
      if (x < n - 1 && open(i + 1) && d[i + 1] > nd) { d[i + 1] = nd; q[tl++] = i + 1; }
      if (y > 0 && open(i - n) && d[i - n] > nd) { d[i - n] = nd; q[tl++] = i - n; }
      if (y < n - 1 && open(i + n) && d[i + n] > nd) { d[i + n] = nd; q[tl++] = i + n; }
    }
    cache[T.id] = { key, d, q };
    return d;
  }

  function move(g, f, b) {
    const G = Gm(), sk = b.sk, H = f.H, L = H.speed * 0.42;
    const T = b.target >= 0 ? g.fighters[b.target] : null, tOk = T && G.targetable(T);
    let near = null, nd = 1e9;
    if (!tOk) for (const o of g.fighters) { if (o.team !== f.team && G.targetable(o)) { const d = Math.hypot(o.x - f.x, o.y - f.y); if (d < nd) { nd = d; near = o; } } }
    const want = b.pref * (f.ammo < 1 ? 1.35 : 1);
    // far away or out of sight: walk there along the ground (bridges, piers, around ponds) instead of fighting
    const goal = tOk ? T : near, gd = goal ? Math.hypot(goal.x - f.x, goal.y - f.y) : 0;
    const travel = !!g.story && goal && (!tOk || gd > want + 14 || !G.los(g, f.x, f.y, goal.x, goal.y));
    const fl = travel ? flow(g, goal) : null, i0 = travel ? G.idx(g, f.x, f.y) : -1, fl0 = i0 >= 0 && fl ? fl[i0] : 1e9;
    let bestK = 16, bs = -1e9;
    for (let k = 0; k <= 16; k++) {
      const dx = k < 16 ? DIRS[k][0] : 0, dy = k < 16 ? DIRS[k][1] : 0;
      const px = f.x + dx * L, py = f.y + dy * L, qx = f.x + dx * L * 0.5, qy = f.y + dy * L * 0.5;
      let s = 0;
      let wallHit = false, gap = false;                                         // check the whole step, not just its end
      for (let u = 0.25; u <= 1.001; u += 0.25) { const sx = f.x + dx * L * u, sy = f.y + dy * L * u; if (G.blockAt(g, sx, sy)) wallHit = true; if (!G.ground(g, sx, sy)) gap = true; }
      if (gap) s -= 30 + 220 * sk.edge;
      else {
        if (G.warnAt(g, px, py)) s -= 70 * sk.edge;
        const e = G.edgeAt(g, px, py);
        s -= travel ? Math.max(0, 3 - e) * 3 * sk.edge : Math.max(0, 17 - e) * 2.4 * sk.edge;
      }
      if (wallHit) s -= 30;
      if (travel) {
        const ip = G.idx(g, qx, qy), fp = ip >= 0 ? fl[ip] : 1e9;                 // half a step ahead: no jumping walls in the score
        if (fl0 < 1e8 && fp < 1e8) s += (fl0 - fp) * C.T * 1.2;
      } else if (tOk) {
        const tx = T.x - px, ty = T.y - py, dT = Math.hypot(tx, ty);
        s -= Math.abs(dT - want) * 0.32;
        const ux = (T.x - f.x) / (Math.hypot(T.x - f.x, T.y - f.y) || 1), uy = (T.y - f.y) / (Math.hypot(T.x - f.x, T.y - f.y) || 1);
        s += sk.strafe * (dx * -uy + dy * ux) * b.strafe * 3;
        if (g.story) s += (Math.min(40, G.edgeAt(g, px, py)) - Math.min(40, G.edgeAt(g, T.x, T.y))) * 0.06 * sk.edge;   // stand on more solid ground than the target
        else s += (Math.hypot(T.x, T.y) - Math.hypot(px, py)) * 0.06 * sk.edge;          // stay more central than the target
        if (f.ammo < 1 && !G.los(g, px, py, T.x, T.y)) s += 3;
      } else if (near && !g.story) {
        s -= Math.hypot(near.x - px, near.y - py) * 0.12;
      }
      if (!g.story) s -= Math.hypot(px, py) * 0.025;
      else if (!travel) s += Math.min(40, G.edgeAt(g, px, py)) * 0.025;
      for (const sh of g.shots) {
        if (g.fighters[sh.owner].team === f.team) continue;
        const v = Math.hypot(sh.vx, sh.vy), ex = px - sh.x, ey = py - sh.y, along = (ex * sh.vx + ey * sh.vy) / v;
        if (along < 0 || along > v * 0.5) continue;
        if (Math.abs((ex * sh.vy - ey * sh.vx) / v) < 3.2) s -= 8 * sk.dodge + 2;
      }
      for (const w of g.wells) if (g.fighters[w.owner].team !== f.team && Math.hypot(px - w.x, py - w.y) < g.fighters[w.owner].H.super.r + 3) s -= 18 * sk.edge;
      if (g.story && f.team !== 0) for (const o of g.fighters) if (o !== f && o.team === f.team && o.alive && Math.hypot(o.x - px, o.y - py) < 6) s -= 4;
      for (const p of g.pickups) {
        if (g.story && f.team !== 0) break;
        const dp = Math.hypot(p.x - px, p.y - py); if (dp > 45) continue;
        if (p.kind === 'donut' && f.pct > 30) s -= dp * 0.18; else if (p.kind === 'battery' && f.sup < F.superMax) s -= dp * 0.08;
      }
      if (k === b.dirK) s += 1.5;
      if (s > bs) { bs = s; bestK = k; }
    }
    b.dirK = bestK;
    b.mx = bestK < 16 ? DIRS[bestK][0] : 0; b.my = bestK < 16 ? DIRS[bestK][1] : 0;
  }

  // where to aim the super, or null if it's not worth it now
  function superPlan(g, f, b, T) {
    const G = Gm(), S = f.H.super, d = Math.hypot(T.x - f.x, T.y - f.y), eT = G.edgeAt(g, T.x, T.y);
    const ox = T.x / (Math.hypot(T.x, T.y) || 1), oy = T.y / (Math.hypot(T.x, T.y) || 1);
    if (S.kind === 'dome') {
      let threat = false;
      for (const sh of g.shots) if (g.fighters[sh.owner].team !== f.team && Math.hypot(sh.x - f.x, sh.y - f.y) < 14) threat = true;
      for (const o of g.fighters) if (o.team !== f.team && G.targetable(o) && Math.hypot(o.x - f.x, o.y - f.y) < S.r + 3) threat = true;
      return threat ? [0, 0] : null;
    }
    if (S.kind === 'flash') return d < S.range * 0.85 && G.los(g, f.x, f.y, T.x, T.y) ? [(T.x - f.x) / d, (T.y - f.y) / d] : null;
    if (S.kind === 'well') {
      let x = T.x, y = T.y;
      if (eT < 24) { x += ox * (eT + 7); y += oy * (eT + 7); }        // drop it past the edge, behind them
      const dx = x - f.x, dy = y - f.y, l = Math.hypot(dx, dy);
      if (l > S.range || (eT >= 24 && T.pct < 60)) return null;
      return [dx / S.range, dy / S.range];
    }
    if (S.kind === 'stomp') {
      if (d > S.range + 4 || (T.pct < 50 && eT > 20)) return null;
      const x = T.x - ox * 4, y = T.y - oy * 4;
      if (G.edgeAt(g, x, y) < 4) return null;
      const dx = x - f.x, dy = y - f.y;
      return [dx / S.range, dy / S.range];
    }
    return null;
  }

  root.Bots = { makeBrain, think, PREF };
})(typeof window !== 'undefined' ? window : globalThis);
