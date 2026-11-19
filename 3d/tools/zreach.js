// height-aware reachability for the sim: which tiles can be walked to from a spawn, with steps of 10 or less and
// stairs and ladders only end to end (the same rules as collide() in game.js, roughly). Used by sim.js (THE CASES).
const G = globalThis.Game;
function surfaces(mc, i) {
  const E = mc.elev, out = [], solid = G.SOLID[mc.grid[i]];
  if (E.ramp[i] >= 0) return [{ ramp: E.ramps[E.ramp[i]] }];
  if (!solid) out.push(E.zb[i]);
  if (E.zhi[i] === E.zhi[i]) out.push(E.zhi[i]);
  return out.map(z => ({ z }));
}
// the height where a ramp meets the neighbour on side (dx,dy) (null if that side is not an end)
function rampEnd(R, dx, dy) {
  if (R.dir === 'n') return dy === -1 ? R.z1 : dy === 1 ? R.z0 : null;
  if (R.dir === 's') return dy === 1 ? R.z1 : dy === -1 ? R.z0 : null;
  if (R.dir === 'e') return dx === 1 ? R.z1 : dx === -1 ? R.z0 : null;
  return dx === -1 ? R.z1 : dx === 1 ? R.z0 : null;
}
function reach(id, sx, sy, sz) {
  const mc = G.compiled(id), w = mc.w, h = mc.h, seen = new Map(), q = [];
  const key = (i, z) => i + ':' + z;
  const push = (i, z) => { const k = key(i, z); if (!seen.has(k)) { seen.set(k, true); q.push([i, z]); } };
  const i0 = Math.floor(sy) * w + Math.floor(sx);
  const s0 = surfaces(mc, i0); push(i0, sz != null ? sz : (s0[0] && s0[0].z != null ? s0[0].z : 0));
  while (q.length) {
    const [i, z] = q.pop(), x = i % w, y = (i / w) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const j = ny * w + nx, here = mc.elev.ramp[i] >= 0 ? mc.elev.ramps[mc.elev.ramp[i]] : null;
      let zOut = z; if (here) { const e = rampEnd(here, dx, dy); if (e == null) continue; zOut = e; }
      if (here && mc.elev.ramp[j] === mc.elev.ramp[i]) { push(j, z); continue; }          // along the same flight of stairs
      for (const s of surfaces(mc, j)) {
        if (s.ramp) { const e = rampEnd(s.ramp, -dx, -dy); if (e != null && Math.abs(e - zOut) <= 10) push(j, (s.ramp.z0 + s.ramp.z1) / 2); }
        else if (Math.abs(s.z - zOut) <= 10) push(j, s.z);
      }
    }
  }
  return { mc, at: (tx, ty, tz) => { for (const k of seen.keys()) { const [i, z] = k.split(':').map(Number); const x = i % w, y = (i / w) | 0; if (Math.abs(x - tx) <= 1 && Math.abs(y - ty) <= 1 && (tz == null || Math.abs(z - tz) <= 10)) return true; } return false; } };
}
module.exports = { reach };
