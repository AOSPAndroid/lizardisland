// ============================================================================
// THE RABBIT HOLE: FURNITURE for hand-made rooms (built levels furnish themselves: builder.js furnishRoom).
// The Grid's firms, the precinct lobby, the homes on the Grid and a few smaller interiors were mostly bare floor. This
// puts pieces along their walls from the place's own set, and a few things on the back wall, without ever moving a
// thing that was there. A piece is only kept if, with it in place, every exit, every person and everything you can use
// can still be walked to from every way in. Rooms built around sneaking or crate puzzles are left as they are.
// Loaded after acid.js, before atlas.js. Seeded per map: the same furniture every time.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA;
  const FURN = {
    office: ['desk2', 'cubicle', 'copier', 'watercooler', 'plant', 'cabinet', 'bookshelf', 'monitor'], exec: ['deskexec', 'bookshelf', 'plant', 'couch', 'sidetable', 'globe'],
    studio: ['studiolight', 'studiocam', 'rack', 'boxes', 'monitor'], factory: ['crate', 'barrel', 'rack', 'boxes', 'sacks'], library: ['bookshelf', 'readtable', 'catalog', 'globe', 'plant'],
    saucer: ['server', 'monitor', 'cabinet', 'terrarium'], cabin: ['couch', 'tv', 'sidetable', 'plant', 'lamp', 'bookshelf'], hotel: ['couch', 'plant', 'sidetable', 'lamp'],
    museum: ['displaycase', 'plant', 'globe'], dana: ['bookshelf', 'boxes', 'sidetable', 'lamp'], _: ['boxes', 'plant', 'cabinet'],
  };
  const DECO = {
    office: ['clock', 'poster', 'calendar', 'corkboard', 'window', 'wallnotes'], exec: ['portrait', 'clock', 'window', 'photo'], studio: ['poster', 'clock'], factory: ['clock', 'window'],
    library: ['clock', 'portrait', 'poster'], saucer: ['clock', 'wallnotes'], cabin: ['photo', 'window', 'clock', 'calendar'], hotel: ['portrait', 'window'], museum: ['portrait', 'clock'], dana: ['corkboard', 'wallnotes', 'photo'],
    _: ['clock', 'poster', 'window'],
  };
  const ISLAND = {   // pieces stacked one behind the other in a 2 x 2 patch of floor
    office: [['desk2', 'desk2'], ['desk2', 'cubicle'], ['cubicle', 'desk2']], exec: [['deskexec', 'couch'], ['table2', 'couch']], library: [['readtable', 'readtable'], ['readtable', 'globe']],
    studio: [['studiocam', 'studiolight']], factory: [['crate', 'barrel'], ['vat']], saucer: [['server', 'terrarium']], cabin: [['table2', 'couch'], ['couch', 'tv']], hotel: [['couch', 'table2']], museum: [['displaycase']], dana: [['table2']],
  };
  // which rooms: the Grid's firms and homes, the precinct lobby, and the smaller interiors that are not sneaks or puzzles
  const MAPS = Object.keys(D.maps).filter(k => /^m_|^sh_/.test(k)).concat(['precinct_lobby', 'fxstudio', 'bal_hall', 'bal_chief', 'eg_waiting', 'eg_interview', 'pawnshop', 'visitor', 'dana']).filter(k => D.maps[k] && !D.maps[k].rooms);
  const seeded = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; };
  let added = 0;
  for (const id of MAPS) {
    const M = D.maps[id], [w, h] = M.size, grid = new Array(w * h).fill('#');
    for (const p of M.paint || []) {
      if (p[0] === 'fill') { grid.fill(p[1]); continue; }
      const [ch, x0, y0, x1, y1] = p; if (typeof ch !== 'string' || x0 == null) continue;
      for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1 == null ? y0 : y1); y++) for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1 == null ? x0 : x1); x++) grid[y * w + x] = ch;
    }
    const floor = (x, y) => x >= 0 && y >= 0 && x < w && y < h && grid[y * w + x] !== '#' && grid[y * w + x] !== '~' && grid[y * w + x] !== '%';
    const solid = new Uint8Array(w * h), keepAway = [], must = [], ins = [];
    const flt = o => (o.k === 'prop' && !o.wall) || o.k === 'npc' || o.k === 'spawn' || o.k === 'chest';
    for (const o of M.objs) {
      if (o.x == null || o.y == null) continue;
      const cx = o.x + (flt(o) ? 0.5 : 0), cy = o.y + (flt(o) ? 0.5 : 0), tx = Math.floor(cx), ty = Math.floor(cy);
      if (o.k === 'prop' && !o.wall && !(D.props[o.kind] && D.props[o.kind].solid === false)) { const r = Math.max(0, Math.round(((D.props[o.kind] || {}).w || 8) / 16 - 0.5)); for (let x = tx - r; x <= tx + r; x++) if (x >= 0 && x < w && ty >= 0 && ty < h) solid[ty * w + x] = 1; }
      if (o.k === 'npc' || o.k === 'push' || o.k === 'chest') { if (tx >= 0 && ty >= 0 && tx < w && ty < h) solid[ty * w + tx] = 1; }
      if (o.k === 'spawn') ins.push([tx, ty]);
      if (o.k === 'zone' || o.k === 'light') continue;
      keepAway.push([cx, cy, o.k === 'exit' || o.k === 'door' || o.k === 'spawn' ? 3 : o.k === 'npc' || o.act || o.read ? 2.5 : 1.6]);
      if (o.k === 'exit' || o.k === 'npc' || o.act || o.read || o.k === 'chest' || o.k === 'door') for (let x = o.x - (o.k === 'exit' || o.k === 'door' ? 0 : 0); x < o.x + (o.tw || 1); x++) must.push([Math.floor(x + (flt(o) ? 0.5 : 0)), Math.floor(o.y + (flt(o) ? 0.5 : 0))]);
    }
    if (!ins.length) continue;
    // can everything that matters still be walked to? (a tile is reached if it, or a tile next to it, can be stood on)
    const reachAll = blocked => {
      const seen = new Uint8Array(w * h), q = [];
      for (const [x, y] of ins) if (floor(x, y) && !blocked[y * w + x]) { seen[y * w + x] = 1; q.push(y * w + x); }
      while (q.length) { const k = q.pop(), x = k % w, y = (k - x) / w; for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + ax, Y = y + ay, m = Y * w + X; if (floor(X, Y) && !seen[m] && !blocked[m]) { seen[m] = 1; q.push(m); } } }
      return must.every(([x, y]) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h && seen[Y * w + X]) return true; } return false; });
    };
    if (!reachAll(solid)) continue;                                   // (if it was not all reachable before, do not touch it)
    const r = seeded(id + '/furnish'), set = FURN[M.theme] || FURN._, deco = DECO[M.theme] || DECO._;
    const cand = [];
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      if (!floor(x, y) || solid[y * w + x]) continue;
      const wallN = !floor(x, y - 1), wallW = !floor(x - 1, y), wallE = !floor(x + 1, y);
      if (!(wallN || wallW || wallE)) continue;
      if (keepAway.some(([ax, ay, m]) => Math.hypot(ax - (x + 0.5), ay - (y + 0.5)) < m)) continue;
      cand.push([x, y, wallN]);
    }
    for (let k = cand.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [cand[k], cand[j]] = [cand[j], cand[k]]; }
    const floorN = grid.filter((c, i) => floor(i % w, (i - i % w) / w)).length, want = Math.max(2, Math.min(14, Math.round(floorN / 26)));
    const placed = [];
    for (const [x, y, back] of cand) {
      if (placed.length >= want) break;
      if (placed.some(([px, py]) => Math.abs(px - x) < 3 && Math.abs(py - y) < 3)) continue;
      const kind = set[Math.floor(r() * set.length)], wide = ((D.props[kind] || {}).w || 8) > 9;
      const tiles = wide ? [[x, y], [x + 1, y]] : [[x, y]];
      if (tiles.some(([tx, ty]) => !floor(tx, ty) || solid[ty * w + tx])) continue;
      for (const [tx, ty] of tiles) solid[ty * w + tx] = 1;
      if (!reachAll(solid)) { for (const [tx, ty] of tiles) solid[ty * w + tx] = 0; continue; }
      placed.push([x, y]); M.objs.push({ k: 'prop', kind, x: wide ? x + 0.5 : x, y: back ? y - 0.15 : y }); added++;
    }
    // islands in the open floor: desks in pairs in offices, reading tables in libraries, a table in a home (an island keeps
    // a tile of floor all round it, and is only kept if everything can still be reached)
    const isl = ISLAND[M.theme];
    if (isl) {
      const spots = []; for (let y = 2; y < h - 3; y += 4) for (let x = 2; x < w - 4; x += 6) spots.push([x + Math.floor(r() * 2), y + Math.floor(r() * 2)]);
      for (let k = spots.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [spots[k], spots[j]] = [spots[j], spots[k]]; }
      let n = 0; const nWant = Math.max(1, Math.round(floorN / 70));
      for (const [x, y] of spots) {
        if (n >= nWant) break;
        let clear = true; for (let dy = -1; dy <= 2 && clear; dy++) for (let dx = -1; dx <= 2 && clear; dx++) { const X = x + dx, Y = y + dy; if (!floor(X, Y) || solid[Y * w + X]) clear = false; }
        if (!clear || keepAway.some(([ax, ay, m]) => Math.hypot(ax - (x + 1), ay - (y + 1)) < m + 1)) continue;
        const pieces = isl[Math.floor(r() * isl.length)], tiles = [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]];
        for (const [tx, ty] of tiles) solid[ty * w + tx] = 1;
        if (!reachAll(solid)) { for (const [tx, ty] of tiles) solid[ty * w + tx] = 0; continue; }
        pieces.forEach((kind, j) => { M.objs.push({ k: 'prop', kind, x: x + 0.5, y: y + j * 1.1 }); added++; }); n++;
      }
    }
    // a few things on the back walls
    const used = M.objs.filter(o => o.k === 'prop' && o.wall).map(o => [o.x, o.y]).concat(M.objs.filter(o => o.k === 'exit' || o.k === 'door').map(o => [o.x, o.y]));
    const walls = []; for (let y = 0; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (!floor(x, y) && floor(x, y + 1) && !floor(x - 1, y + 1) === false && floor(x + 1, y + 1)) walls.push([x, y]);
    for (let k = walls.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [walls[k], walls[j]] = [walls[j], walls[k]]; }
    let nDeco = 0;
    for (const [x, y] of walls) {
      if (nDeco >= Math.min(4, Math.ceil(w / 12))) break;
      if (used.some(([ux, uy]) => Math.abs(ux - x) < 3 && Math.abs(uy - y) < 2)) continue;
      M.objs.push({ k: 'prop', kind: deco[Math.floor(r() * deco.length)], x, y, wall: true }); used.push([x, y]); nDeco++; added++;
    }
  }
  // decoration in every small indoor room that was made by hand (the furnished ones and the rest): a rug where one belongs,
  // things on the back wall, a little clutter. All of it is walked over or hangs on a wall, so nothing can be in the way;
  // it keeps off exits, doors, plates, crates, traps and anything you can use.
  const RUGS = { office: ['#34445e', '#8aa0c0'], exec: ['#6a1a24', '#c8a850'], hotel: ['#5a2030', '#d8b878'], library: ['#2a4a3a', '#c8b078'], cabin: ['#6a4a2a', '#d8c090'], home: ['#5a3a4a', '#d8b8a0'],
    shop: ['#3a4a3a', '#a0b090'], books: ['#4a3a2a', '#c8a870'], bakery: ['#6a4a30', '#e0c890'], museum: ['#4a1a1a', '#c8a850'], dana: ['#3a3a4a', '#a0a0c0'], archive: ['#4a3a2a', '#b09a70'] };
  const BITS = { office: ['papers', 'papers', 'papers', 'cat'], exec: ['papers', 'papers', 'cat'], cabin: ['bottle', 'papers', 'cat'], home: ['papers', 'cat', 'bottle'], hotel: ['bottle', 'papers'],
    factory: ['bottle', 'papers'], library: ['papers'], books: ['papers', 'cat'], bakery: ['papers'], shop: ['papers', 'bottle'], archive: ['papers', 'papers'], _: ['papers', 'bottle'] };
  let decor = 0;
  for (const [id, M] of Object.entries(D.maps)) {
    if (M.rooms || M.outdoor || !M.size || !M.objs || M.size[0] * M.size[1] > 1600 || /^__/.test(id)) continue;
    const [w, h] = M.size, grid = new Array(w * h).fill('#');
    for (const p of M.paint || []) { if (p[0] === 'fill') { grid.fill(p[1]); continue; } const [ch, x0, y0, x1, y1] = p; if (typeof ch !== 'string' || x0 == null) continue; for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1 == null ? y0 : y1); y++) for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1 == null ? x0 : x1); x++) grid[y * w + x] = ch; }
    const floor = (x, y) => x >= 0 && y >= 0 && x < w && y < h && grid[y * w + x] !== '#' && grid[y * w + x] !== '~' && grid[y * w + x] !== '%';
    const flt = o => (o.k === 'prop' && !o.wall) || o.k === 'npc' || o.k === 'spawn' || o.k === 'chest';
    const busy = M.objs.filter(o => o.x != null && o.k !== 'zone' && o.k !== 'light').map(o => [o.x + (flt(o) ? 0.5 : 0) + (o.tw ? o.tw / 2 : 0), o.y + (flt(o) ? 0.5 : 0) + (o.th ? o.th / 2 : 0), o.k === 'exit' || o.k === 'door' || o.k === 'plate' || o.k === 'push' || o.k === 'trap' || o.act ? 2.2 : 1.3]);
    const r = seeded(id + '/decor'), floorN = grid.filter((c, i) => floor(i % w, (i - i % w) / w)).length;
    // a rug in the biggest open patch near the middle
    const rug = RUGS[M.theme];
    if (rug && !M.objs.some(o => o.kind === 'rug')) {
      const rw = floorN > 200 ? 5 : 3, rh = floorN > 200 ? 3 : 2; let best = null;
      for (let y = 1; y < h - rh; y++) for (let x = 1; x < w - rw; x++) {
        let ok = true; for (let dy = 0; dy < rh && ok; dy++) for (let dx = 0; dx < rw && ok; dx++) if (!floor(x + dx, y + dy)) ok = false;
        const cx = x + rw / 2, cy = y + rh / 2; if (!ok || busy.some(([bx, by, m]) => Math.abs(bx - cx) < rw / 2 + 0.4 && Math.abs(by - cy) < rh / 2 + 0.4 && m > 2)) continue;
        const sc = Math.hypot(cx - w / 2, cy - h / 2); if (!best || sc < best[2]) best = [cx, cy, sc];
      }
      if (best) { M.objs.push({ k: 'prop', kind: 'rug', x: best[0] - 0.5, y: best[1] - 0.5, rw, rh, col: rug[0], edge: rug[1] }); decor++; }
    }
    // the back walls, if they are bare
    const deco = DECO[M.theme] || DECO._, onWall = M.objs.filter(o => o.k === 'prop' && o.wall).length;
    if (onWall < Math.ceil(w / 10)) {
      const used = M.objs.filter(o => (o.k === 'prop' && o.wall) || o.k === 'exit' || o.k === 'door').map(o => [o.x, o.y]), walls = [];
      for (let y = 0; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (!floor(x, y) && floor(x, y + 1) && floor(x - 1, y + 1) && floor(x + 1, y + 1)) walls.push([x, y]);
      for (let k = walls.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [walls[k], walls[j]] = [walls[j], walls[k]]; }
      let m = 0; for (const [x, y] of walls) { if (m >= Math.ceil(w / 10) - onWall) break; if (used.some(([ux, uy]) => Math.abs(ux - x) < 3 && Math.abs(uy - y) < 2)) continue; M.objs.push({ k: 'prop', kind: deco[Math.floor(r() * deco.length)], x, y, wall: true }); used.push([x, y]); m++; decor++; }
    }
    // a little clutter by the walls
    const bits = BITS[M.theme] || BITS._;
    for (let k = 0, tries = 0, want = Math.max(1, Math.min(5, Math.round(floorN / 60))); k < want && tries < 60; tries++) {
      const x = 1 + Math.floor(r() * (w - 2)), y = 1 + Math.floor(r() * (h - 2));
      if (!floor(x, y) || (floor(x, y - 1) && floor(x - 1, y) && floor(x + 1, y))) continue;
      if (busy.some(([bx, by, mm]) => Math.hypot(bx - x - 0.5, by - y - 0.5) < mm + 0.5)) continue;
      M.objs.push({ k: 'prop', kind: bits[Math.floor(r() * bits.length)], x, y }); busy.push([x + 0.5, y + 0.5, 1.3]); k++; decor++;
    }
  }
  D.furnished = { maps: MAPS.length, added, decor };
})(typeof window !== 'undefined' ? window : globalThis);
