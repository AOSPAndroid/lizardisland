// ============================================================================
// THE RABBIT HOLE: the level builder. A level is a short list of rooms; the builder draws them as one place:
// rooms of different sizes standing apart, joined by halls (a corridor from one room's door to the next,
// with a jog where the doors don't line up, and a stairwell down between rows), a few side rooms off them,
// then places foes, props, readables, puzzles, the boss and the rewards, wires the entrance into the world,
// and writes the autopilot's plan for it. Every built level is registered in D.levels, and tools/sim.js
// proves each one can be finished.
//
// Room spec: { name, floor, dark, light, foes: [types], gate, swim, gas, props: [[kind, rx, ry, o]],
//   walls: [[kind, rx, o]], clue: [kind, rx, ry, clueId, lines], chest: [give, rx, ry, big], npc: [id, ch, rx, ry],
//   levers: { order: [..], plaque: readId } }
//   (rx, ry are in the spec's own RW x RH frame, which sits in the middle of the room as built)
//   gate (how the way on opens): 'open' | 'clear' (a security door: open until they spot you, then LOCKDOWN until
//   they are all down or the alarm box by the door is smashed) | 'key' (one of them carries the keycard; the next
//   door has a card reader) | 'sensors' (flash three lenses) | 'levers' (pull in the right order)
// The last room holds the boss: boss: [type, rx, ry], reward: [give, rx, ry].
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA;
  D.levels = D.levels || [];
  const FOE_SPOTS = [[3, 2], [10.5, 2.5], [3, 6.8], [10.5, 6.6], [6.8, 2], [6.8, 7], [1.6, 4.4], [12.2, 4.4]];
  // big rooms (L.room = [w, h], bigger than a screen, so the camera roams): foes spread over the whole floor
  const BIG_SPOTS = [[0.22, 0.24], [0.76, 0.27], [0.22, 0.76], [0.76, 0.73], [0.36, 0.22], [0.62, 0.78], [0.12, 0.28], [0.88, 0.72], [0.34, 0.5], [0.64, 0.5], [0.66, 0.24], [0.34, 0.78]];   // (none in a doorway)
  const seeded = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; };
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x, y, dir });
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const Dr = (id, kind, x, y, o) => Object.assign({ k: 'door', id, kind, x, y, tw: 1, th: 1 }, o);
  const Ch = (id, x, y, give, o) => Object.assign({ k: 'chest', id, x, y, give }, o);
  const Se = (id, group, x, y) => ({ k: 'sensor', id, group, x, y });
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const Lt = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const opened = key => g => g.st.persist[key] === 'open';
  // levels inside towers keep one height from room to room: the 3D build shows each of their rooms as its own floor
  const TOWER_LEVELS = new Set(['hq', 'weathertower', 'spire1', 'spire2', 'spire3', 'statehouse', 'watchfloor', 'lullaby', 'claims', 'annex', 'temps', 'smile', 'lull', 'bank', 'skyhook', 'nursery', 'successor', 'clinic']);
  // what stands in a side room (along its walls), by the kind of place
  if (!D.props.rug) D.props.rug = { w: 24, h: 16, solid: false };   // (a rug: painted into the floor, walked over)
  const SIDE_KIT = { prison: ['cot', 'boxes', 'cabinet'], office: ['cabinet', 'bookshelf', 'plant', 'boxes'], exec: ['bookshelf', 'plant', 'cabinet'], state: ['bookshelf', 'cabinet', 'plant'], bureau: ['cabinet', 'boxes', 'bookshelf'],
    calm: ['cabinet', 'plant', 'boxes'], post: ['boxes', 'cabinet', 'rack'], hospital: ['cabinet', 'boxes', 'plant'], archive: ['bookshelf', 'cabinet', 'boxes'], library: ['bookshelf', 'bookshelf', 'cabinet'],
    lab: ['cabinet', 'rack', 'boxes'], timelab: ['cabinet', 'rack', 'boxes'], manor: ['bookshelf', 'plant', 'cabinet'], hotel: ['plant', 'cabinet', 'boxes'], lodge: ['bookshelf', 'boxes'],
    factory: ['boxes', 'crate', 'rack'], military: ['crate', 'rack', 'boxes'], station: ['boxes', 'rack', 'crate'], ship: ['crate', 'boxes', 'rack'], sky: ['boxes', 'rack'], cloud: ['boxes', 'rack'],
    studio: ['boxes', 'rack', 'crate'], mall: ['boxes', 'crate', 'rack'] };

  // multilevel rooms: a mezzanine or a catwalk (a deck you walk over and under, up a ladder: nobody follows you up a
  // ladder) and caves below (a hole in the floor with steps down, or a stairwell that turned into a cave on the way)
  const METAL = new Set(['prison', 'factory', 'military', 'station', 'ship', 'lab', 'timelab', 'sky', 'cloud', 'studio', 'bureau', 'post', 'office', 'calm', 'hospital', 'archive', 'exec', 'state', 'mall']);
  const CAVE_KIT = ['stone', 'stone', 'mushroom', 'crystal', 'stone'];
  const UNDER = new Set(['crate', 'boxes', 'pot', 'barrel', 'can', 'stone', 'cabinet', 'desk', 'desk2', 'sidetable', 'box', 'rack', 'cot', 'plant', 'chair', 'stool', 'copier', 'monitor', 'watercooler', 'case', 'trunk']);
  const CAVE_NOTES = [
    ['TALLY MARKS', 'Forty-one tally marks in chalk. Then the chalk runs out, and somebody carries on in something darker.'],
    ['A HARD HAT', 'Stencilled AVALON HOLDINGS - SURVEY. Crushed flat, slowly, by something that was in no hurry.'],
    ['PICK MARKS', 'Somebody dug down here long before the building went up. The pick marks are old. The handprints in the mud are not.'],
    ['SCRATCHED INTO THE ROCK', '"WE ARE UNDER IT NOW. YOU CAN STILL HEAR IT HUM."'],
    ['A SURVEY PEG', 'An iron peg stamped 1583. Every peg down here says 1583, as if nothing has happened since.'],
    ['A BEDROLL', 'Somebody slept here: a blanket, a tin cup, a list of names in pencil. Yours is not on it. Yet.'],
    ['A WIRE', 'A cable runs along the rock and on into the dark. It is warm, and it is not plugged into anything you can see.'],
    ['THURSDAY', 'The word THURSDAY, written over and over on the rock, a little smaller every time.'],
    ['BONES', 'Bones of something with too many ribs, laid out neatly. A paper tag on a string: "RETURN TO SENDER".'],
    ['A MINER\'S RHYME', '"Pay the lender, pay the lid, pay for every hole you hid." Scratched over a door that is not there any more.'],
  ];
  CAVE_NOTES.forEach(([title, text], k) => { D.reads['cave_note' + k] = { style: 'graffiti', title, pages: [text] }; });

  // ---- one floor of a place: L.rooms in walking order (each with its _nm, the name its ids carry), laid out as one map.
  // Returns the autopilot's plan for it. buildLevel (below) grows a level's rooms and adds floors, then calls this.
  function layFloor(L) {
    const [RW, RH] = L.room || [14, 9], big = RW !== 14 || RH !== 9, mid = Math.floor((RH - 1) / 2), ch0 = Math.floor(RW / 2) - 2;
    const n = L.rooms.length, cols = Math.min(L.cols || 3, n), rows = Math.ceil(n / cols), id = L.id, rnd = seeded(id), lay = seeded(id + '/plan');
    const nm = i => L.rooms[i]._nm != null ? L.rooms[i]._nm : String(i), OUT = L.back || L.entry;
    const rid = i => id + '_r' + nm(i), clearF = i => id + '_c' + nm(i), bossF = id + '_boss';
    const PW = L.power ? L.rooms.findIndex(R => R._power) : -1, noFeat = new Set([PW, L.rooms.findIndex(R => R._breaker)]);
    L.rooms.forEach((R, i) => { if (R._kind && R._kind !== 'brawl' && R._kind !== 'dark') noFeat.add(i); });
    if (RUGS[L.theme] && !root.NO_FURNISH) L.rooms.forEach((R, i) => { if ((!R._kind || R._kind === 'brawl' || R._kind === 'dark') && !R._traps && i < L.rooms.length - 1 && seeded(id + '/rug' + nm(i))() < 0.55) { R._rug = true; noFeat.add(i); } });   // (a room with a rug keeps a flat floor)
    if (!L.peaceful && !L.noTraps) L.rooms.forEach((R, i) => { if ((R._kind === 'brawl' || R._kind === 'pillars') && i < L.rooms.length - 1 && seeded(id + '/traps' + nm(i))() < 0.36) { R._traps = true; noFeat.add(i); } });   // (a room with a puzzle or a layout of its own stays one flat floor)   // (rooms with stairs or a breaker in the middle stay flat)
    const paint = [['fill', L.wall || '#']], rooms = [], objs = [], plan = [], swimAny = L.rooms.some(r => r.swim);
    const task = t => plan.push(Object.assign({ map: id }, swimAny ? { swim: true } : {}, t));
    const pick = (a, b) => b <= a ? a : a + Math.floor(lay() * (b - a + 1));
    const CF = (root.CONFIG && root.CONFIG.foes) || {};

    // ---- the plan of the place. Every room a little different in size (the spec's frame sits in its middle; the boss gets
    // the biggest), set apart in a grid of cells, so there is room for halls between them and side rooms below them.
    // Rooms built around the old doorways (water, gas, painted floors) keep their size and their doors mid-wall.
    const fixed = R => !!(R.swim || R.gas || (R.paint && R.paint.length));
    const isBoss = i => i === n - 1 && !!L.boss;
    const cellOf = i => { const r = Math.floor(i / cols); return { r, c: r % 2 === 0 ? i % cols : cols - 1 - (i % cols) }; };
    const SZ = L.rooms.map((R, i) => fixed(R) ? [RW, RH] : isBoss(i) ? [RW + pick(4, 7), RH + pick(2, 3)] : [RW + pick(0, big ? 4 : 7), RH + pick(0, big ? 2 : 3)]);
    const colW = new Array(cols).fill(0), rowH = new Array(rows).fill(0);
    L.rooms.forEach((R, i) => { const { r, c } = cellOf(i); colW[c] = Math.max(colW[c], SZ[i][0]); rowH[r] = Math.max(rowH[r], SZ[i][1]); });
    const colX = [4]; for (let c = 1; c < cols; c++) colX.push(colX[c - 1] + colW[c - 1] + pick(6, 8));    // (x 0-3: the hall in from the street)
    const rowY = [1]; for (let r = 1; r < rows; r++) rowY.push(rowY[r - 1] + rowH[r - 1] + 11);           // (11: a stairwell, a side room or a cave fits between rows)
    const fin = A => { A.x1 = A.x0 + A.w - 1; A.y1 = A.y0 + A.h - 1; A.fx = A.x0 + Math.floor((A.w - RW) / 2); A.fy = A.y0 + Math.floor((A.h - RH) / 2); A.big2 = A.h >= 12; return A; };
    const RM = L.rooms.map((R, i) => { const { r, c } = cellOf(i), [w, h] = SZ[i]; return fin({ i, r, c, w, h, x0: colX[c] + pick(0, colW[c] - w), y0: rowY[r] + pick(0, rowH[r] - h) }); });
    const DROPS = L.floors !== false && !L.tower, rowZ = Array.from({ length: rows }, (_, r) => DROPS ? (rows - 1 - r) * 16 : 0);   // each row a floor below the last
    const LX = big ? [RW / 2 - 8.5, RW / 2 - 4.5, RW / 2 + 3.5] : [3, 7, 11];          // levers (big rooms: clear of the middle of the back wall)
    // where the spec puts solid things in room i (tile coordinates): doors keep away from them
    const things = i => {
      const R = L.rooms[i], A = RM[i], out = [];
      for (const [, rx, ry] of R.props || []) out.push([A.fx + rx, A.fy + ry]);
      if (R.chest) out.push([A.fx + R.chest[1], A.fy + R.chest[2]]);
      if (R.use) out.push([A.fx + R.use[1], A.fy + R.use[2]]);
      if (R.clue) out.push([A.fx + R.clue[1], A.fy + R.clue[2]]);
      for (const nn of (R.npc ? [R.npc] : []).concat(R.npcs || [])) out.push([A.fx + nn[2], A.fy + nn[3]]);
      if (R.gate === 'levers') for (const lx of LX) out.push([A.fx + lx, A.fy + (big ? 2 : 1.6)]);
      if (isBoss(i)) { out.push([A.fx + L.boss[1], A.fy + L.boss[2]]); if (L.reward) out.push([A.fx + L.reward[1], A.fy + L.reward[2]]); }
      if (i === n - 1 && L.relay !== false) { const [rx, ry] = L.relayAt || [RW - 2.4, 1.6]; out.push([A.fx + rx, A.fy + ry]); }
      if (R._breaker) for (const dx of [-1, 0, 1]) out.push([A.fx + RW / 2 - 1 + dx, A.fy + 2.1]);         // (a breaker panel is wide)
      if (R._power) out.push([A.fx + RW / 2 - 0.5, A.fy + mid - 0.6], [A.fx + RW / 2 - 0.5, A.fy + mid + 1.1], [A.fx + RW / 2 + 1.9, A.fy + mid - 1]);   // (the stairs down, where you come back up, a lamp)
      return out;
    };
    // what hangs on a room's back wall (x positions): a doorway from a stairwell keeps clear of them
    const wallThings = i => { const R = L.rooms[i], A = RM[i], out = (R.walls || []).map(w => A.fx + w[1]); if (R.gate === 'levers') out.push(A.fx + RW - 2); if (R._breaker) out.push(A.fx + RW / 2 - 1.5, A.fx + RW / 2 - 0.5, A.fx + RW / 2 + 0.5); if (i === n - 1 && L.relay !== false) out.push(A.fx + (L.relayAt || [RW - 2.4])[0]); return out; };
    // a stairwell between rows comes down through the floor of the room above into the room below: where the two overlap
    const XD = {};
    for (let i = 0; i + 1 < n; i++) {
      const A = RM[i], B = RM[i + 1]; if (A.r === B.r) continue;
      const c0 = colX[A.c], c1 = colX[A.c] + colW[A.c] - 1, fa = fixed(L.rooms[i]), fb = fixed(L.rooms[i + 1]);
      if (fa || fb) {                                                         // a room drawn round the old doors: its door stays in the middle
        const F = fa ? A : B, O = fa ? B : A, xd = F.fx + Math.floor(RW / 2) - 1;
        if (fa && fb) O.x0 = F.x0; else O.x0 = Math.max(Math.max(c0, xd + 3 - O.w), Math.min(Math.min(c1 - O.w + 1, xd - 1), O.x0));
        fin(O); XD[i] = xd; continue;
      }
      const lo = Math.max(A.x0, B.x0) + 1, hi = Math.min(A.x1, B.x1) - 2, wt = wallThings(i + 1), ok = [];
      for (let x = lo; x <= hi; x++) if (!wt.some(v => v > x - 2.5 && v < x + 3.5) && !things(i + 1).some(([tx, ty]) => tx > x - 2 && tx < x + 3 && ty < B.y0 + 3) && !things(i).some(([tx, ty]) => tx > x - 2 && tx < x + 3 && ty > A.y1 - 3)) ok.push(x);   // (clear of what stands by either wall)
      XD[i] = ok.length ? ok[Math.floor(lay() * ok.length)] : Math.floor((lo + hi) / 2);
    }
    // a door in a side wall: below the back-wall galleries, clear of whatever stands near that wall
    const sideRow = (i, east) => {
      const A = RM[i]; if (fixed(L.rooms[i])) return A.fy + mid;
      const wx = east ? A.x1 : A.x0, th = things(i), ok = [];
      for (let y = A.y0 + (A.big2 ? 5 : 3); y <= A.y1 - 2; y++) if (!th.some(([tx, ty]) => Math.abs(tx - wx) < 3.5 && ty > y - 2 && ty < y + 3)) ok.push(y);
      return ok.length ? ok[Math.floor(lay() * ok.length)] : A.fy + mid;
    };
    // ---- halls: what joins room i to room i+1 (and the hall in from the street)
    const OPEN = new Set(), key2 = (x, y) => y * 4096 + x, mark = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) OPEN.add(key2(x, y)); };
    RM.forEach(A => mark(A.x0, A.y0, A.x1, A.y1));
    const halls = RM.map(() => []), doorsOf = RM.map(() => []), links = [];
    // The way in is from the SOUTH: you walk up into a building's door from the street, so you walk up into its first room,
    // out of a short entrance hall below it with the way out at its foot. (It used to be a hall in from the west edge: you
    // went in through a door facing you and popped out at the left of the screen.)
    sideRow(0, false);                                 // (one draw of the plan's dice, as before: the rest of the plan stays as it was)
    const A0 = RM[0], VEST = 4, er = seeded(id + '/entry');
    const xe = (() => {
      if (fixed(L.rooms[0])) return A0.fx + 1;         // (water or gas down the middle: the dry west side)
      const th = things(0), mid2 = (A0.x0 + A0.x1) / 2 - 0.5, ok = [];
      for (let x = A0.x0 + 2; x <= A0.x1 - 3; x++) if (!th.some(([tx, ty]) => tx > x - 2.5 && tx < x + 3.5 && ty > A0.y1 - 3.5) && !(XD[0] != null && Math.abs(x - XD[0]) < 6)) ok.push(x);
      ok.sort((a, b) => Math.abs(a - mid2) - Math.abs(b - mid2));
      return ok.length ? ok[Math.floor(er() * Math.min(3, ok.length))] : Math.floor(mid2);
    })();
    const ENT = [xe, A0.y1 + 1, xe + 1, A0.y1 + VEST];
    halls[0].push(ENT); mark(...ENT); doorsOf[0].push([xe, A0.y1 + 1, 2, 1]);
    for (let i = 0; i + 1 < n; i++) {
      const A = RM[i], B = RM[i + 1], segs = [];
      let lk;
      if (A.r === B.r) {
        const east = B.c > A.c, ya = sideRow(i, east), yb = sideRow(i + 1, !east), xa = east ? A.x1 + 1 : A.x0 - 1, xb = east ? B.x0 - 1 : B.x1 + 1;
        if (ya === yb) segs.push([Math.min(xa, xb), ya, Math.max(xa, xb), ya + 1]);
        else {
          const xm = pick(Math.min(xa, xb) + 2, Math.max(xa, xb) - 3);
          segs.push(east ? [xa, ya, xm + 1, ya + 1] : [xm, ya, xa, ya + 1], [xm, Math.min(ya, yb), xm + 1, Math.max(ya, yb) + 1], east ? [xm, yb, xb, yb + 1] : [xb, yb, xm + 1, yb + 1]);
        }
        lk = { i, segs, out: [xa, ya, 1, 2], into: [xb, yb, 1, 2], side: east ? 'e' : 'w' };
      } else {
        const xd = XD[i]; segs.push([xd, A.y1 + 1, xd + 1, B.y0 - 1]);
        lk = { i, segs, out: [xd, A.y1 + 1, 2, 1], into: [xd, B.y0 - 1, 2, 1], down: true };
      }
      for (const s of segs) { mark(...s); halls[i].push(s); halls[i + 1].push(s); }
      doorsOf[i].push(lk.out); doorsOf[i + 1].push(lk.into); links.push(lk);
    }
    // ---- shortcuts: two rooms stacked one above the other that the walk doesn't join get a stair between them, behind a
    // door that unlocks from the lower side once you have been there (the long way round)
    const CUTS = [];
    for (let i = 0; i < n && CUTS.length < 2; i++) for (let j = i + 2; j < n; j++) {
      const A = RM[i], B = RM[j]; if (B.r !== A.r + 1 || B.c !== A.c || isBoss(j) || isBoss(i) || fixed(L.rooms[i]) || fixed(L.rooms[j]) || lay() > 0.55) continue;
      const lo = Math.max(A.x0, B.x0) + 1, hi = Math.min(A.x1, B.x1) - 2, wt = wallThings(j), ok = [];
      for (let x = lo; x <= hi; x++) {
        if (wt.some(v => v > x - 2.5 && v < x + 3.5) || things(j).some(([tx, ty]) => tx > x - 2 && tx < x + 3 && ty < B.y0 + 3) || things(i).some(([tx, ty]) => tx > x - 2 && tx < x + 3 && ty > A.y1 - 3)) continue;
        if (doorsOf[i].concat(doorsOf[j]).some(([dx, dy, tw]) => (dy === A.y1 + 1 || dy === B.y0 - 1) && dx + tw > x - 3 && dx < x + 5)) continue;
        let clear = true; for (let y = A.y1 + 1; y <= B.y0 - 1 && clear; y++) for (let xx = x - 1; xx <= x + 2; xx++) if (OPEN.has(key2(xx, y)) && y !== A.y1 + 1 && y !== B.y0 - 1) clear = false;
        if (clear) ok.push(x);
      }
      if (!ok.length) continue;
      const xd = ok[Math.floor(lay() * ok.length)], seg = [xd, A.y1 + 1, xd + 1, B.y0 - 1];
      mark(...seg); halls[i].push(seg); halls[j].push(seg); doorsOf[i].push([xd, A.y1 + 1, 2, 1]); doorsOf[j].push([xd, B.y0 - 1, 2, 1]);
      CUTS.push({ i, j, xd, seg, k: CUTS.length }); break;
    }
    // ---- side rooms: a store, an office, a closet, off the south wall of some rooms (never the boss's)
    const SIDE = [], CAVES = [], kit = SIDE_KIT[L.theme] || ['boxes', 'cabinet', 'crate'];
    // a lumpy cave: tiles inside any of the circles, between two rows; it must keep a wall's width from everything else
    const blob = (circles, ylo, yhi) => { const out = new Map(); for (const [cx, cy, r] of circles) for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) if (x >= 2 && y >= ylo && y <= yhi && Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= r) out.set(key2(x, y), [x, y]); return out; };
    const fits = (tiles, allow) => { for (const [x, y] of tiles.values()) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const k = key2(x + dx, y + dy); if (OPEN.has(k) && !tiles.has(k) && !allow.has(k)) return false; } return true; };
    const alone = (tiles, x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const k = key2(x + dx, y + dy); if (OPEN.has(k) && !tiles.has(k)) return false; } return true; };   // (a wall shared with nothing else)
    const ring = (tiles, above) => { const out = new Map(); for (const [x, y] of tiles.values()) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const k = key2(x + dx, y + dy); if (!tiles.has(k) && !OPEN.has(k) && y + dy > above && alone(tiles, x + dx, y + dy)) out.set(k, [x + dx, y + dy]); } return out; };
    // a hole in a room's floor near its south wall, steps down through the wall, and a cave below
    const digCave = (A, i, down) => {
      for (let tries = 0; tries < 6; tries++) {
        const dx = pick(A.x0 + 3, A.x1 - 4), hole = [dx, A.y1 - 3, dx + 1, A.y1];
        if (down && Math.abs(dx - down.out[0]) < 5) continue;
        if (things(i).some(([tx, ty]) => tx > dx - 2 && tx < dx + 3.5 && ty > A.y1 - 5.5)) continue;
        const circles = [[dx + 1, A.y1 + 3, 1.8]]; for (let k = 0; k < 3; k++) circles.push([dx + 1 + lay() * 7 - 3.5, A.y1 + 4.6 + lay() * 2.6, 1.7 + lay() * 1.5]);
        const tiles = blob(circles, A.y1 + 2, A.y1 + 9); tiles.set(key2(dx, A.y1 + 2), [dx, A.y1 + 2]); tiles.set(key2(dx + 1, A.y1 + 2), [dx + 1, A.y1 + 2]);
        if (tiles.size < 18 || !fits(tiles, new Set([key2(dx, A.y1 + 1), key2(dx + 1, A.y1 + 1)]))) continue;
        for (const [x, y] of tiles.values()) OPEN.add(key2(x, y)); mark(dx, A.y1 + 1, dx + 1, A.y1 + 1);
        let bx0 = 1e9, by1 = 0, bx1 = 0; for (const [x, y] of tiles.values()) { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by1 = Math.max(by1, y); }
        CAVES.push({ i, kind: 'pocket', z: rowZ[A.r], dx, hole, tiles, top: A.y1 + 1 });
        halls[i].push([bx0, A.y1 + 1, bx1, by1]); doorsOf[i].push([dx, A.y1 + 1, 2, 1]);
        return true;
      }
      return false;
    };
    // some stairwells between rows broke through into a cave on the way down
    for (const k of links) if (k.down && rowZ[RM[k.i].r] !== rowZ[RM[k.i + 1].r] && lay() < 0.4) {
      const A = RM[k.i], B = RM[k.i + 1], xd = k.out[0], col = new Set(); for (let y = A.y1 + 1; y <= B.y0 - 1; y++) { col.add(key2(xd, y)); col.add(key2(xd + 1, y)); }
      const circles = []; for (let t = 0; t < 4; t++) circles.push([xd + 1 + lay() * 4 - 2, A.y1 + 3 + t * (B.y0 - A.y1 - 5) / 3, 1.7 + lay() * 1.3]);
      const tiles = blob(circles, A.y1 + 2, B.y0 - 2); for (const c of col) tiles.delete(c);
      if (tiles.size < 14 || !fits(tiles, col)) continue;
      for (const [x, y] of tiles.values()) OPEN.add(key2(x, y));
      CAVES.push({ i: k.i, kind: 'descent', z: rowZ[B.r], top: A.y1 + 1, xd, tiles, link: k, bottom: B.y0 - 1 });
    }
    RM.forEach((A, i) => {
      if (isBoss(i) || fixed(L.rooms[i]) || noFeat.has(i)) return;
      const down = links.find(k => k.i === i && k.down);
      if (rowZ[A.r] >= 16 && lay() < 0.3 && digCave(A, i, down)) return;
      if (lay() > 0.5) return;
      for (let tries = 0; tries < 6; tries++) {
        const sw = pick(5, 7), sh = 4, sx0 = pick(A.x0, A.x1 - sw + 1), dx = pick(Math.max(sx0, A.x0 + 1), Math.min(sx0 + sw - 2, A.x1 - 2)), sy0 = A.y1 + 2;
        if (down && Math.abs(dx - down.out[0]) < 5) continue;
        if (things(i).some(([tx, ty]) => tx > dx - 2.5 && tx < dx + 3.5 && ty > A.y1 - 3)) continue;
        let clear = true;
        for (let y = sy0; y <= sy0 + sh && clear; y++) for (let x = sx0 - 1; x <= sx0 + sw && clear; x++) if (OPEN.has(key2(x, y))) clear = false;
        if (!clear) continue;
        mark(sx0, sy0, sx0 + sw - 1, sy0 + sh - 1); mark(dx, A.y1 + 1, dx + 1, A.y1 + 1);
        SIDE.push({ i, x0: sx0, y0: sy0, x1: sx0 + sw - 1, y1: sy0 + sh - 1, dx });
        halls[i].push([sx0, A.y1 + 1, sx0 + sw - 1, sy0 + sh - 1]); doorsOf[i].push([dx, A.y1 + 1, 2, 1]);
        break;
      }
    });
    const nearDoor = (i, x, y, m) => doorsOf[i].some(([dx, dy, tw, th]) => x > dx - m && x < dx + tw - 1 + m && y > dy - m && y < dy + th - 1 + m);
    const northDoors = i => doorsOf[i].filter(([, dy]) => dy === RM[i].y0 - 1);
    // where you come into a room (for the checkpoint before the boss)
    const arrive = i => {
      if (i === 0) return [xe + 0.5, A0.y1 - 0.6, 'up'];   // (from the hall in)
      if (fixed(L.rooms[i])) return [RM[i].fx + 1.4, RM[i].fy + mid + 0.5, 'right'];        // (water or gas down the middle: the dry west side)
      const k = links[i - 1], [x, y] = k.into, B = RM[i];
      return k.down ? [x + 0.5, B.y0 + 1.4, 'down'] : k.side === 'e' ? [B.x0 + 1.4, y + 0.5, 'right'] : [B.x1 - 1.4, y + 0.5, 'left'];
    };

    // ---- a grown room's kind (giveKinds, below). Everything new is checked first: from every doorway you can still walk to
    // every other and up to everything in the room, or that piece is left out (and a puzzle that doesn't fit is a plain room).
    const TT = (root.CONFIG && root.CONFIG.T) || 8;
    const solidsIn = A => objs.filter(o => ((o.k === 'prop' && !o.wall) || o.k === 'chest' || o.k === 'npc' || o.k === 'push' || o.k === 'sensor') && o.x >= A.x0 - 1 && o.x <= A.x1 + 1 && o.y >= A.y0 - 1 && o.y <= A.y1 + 1)
      .map(o => o.k === 'push' ? [o.x + 0.5, o.y + 0.5] : [o.x, o.y]);
    const walkable = (i, extra, also) => {
      const A = RM[i], W2 = A.w, H2 = A.h, bl = new Uint8Array(W2 * H2), seen = new Uint8Array(W2 * H2);
      for (const [px, py] of solidsIn(A).concat(extra || [])) for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) if (Math.abs(A.x0 + x + 0.5 - px) < 1.15 && Math.abs(A.y0 + y + 0.5 - py) < 1.15) bl[y * W2 + x] = 1;
      const at = (x, y) => (Math.min(A.y1, Math.max(A.y0, y)) - A.y0) * W2 + (Math.min(A.x1, Math.max(A.x0, x)) - A.x0);
      const doors = []; for (const [dx, dy, tw, th] of doorsOf[i]) for (let y = dy; y < dy + th; y++) for (let x = dx; x < dx + tw; x++) doors.push(at(x, y));
      if (i === 0) doors.push(at(xe, A.y1));
      if (!doors.length || doors.some(k => bl[k])) return false;
      const q = [doors[0]]; seen[doors[0]] = 1;
      while (q.length) { const k = q.pop(), x = k % W2, y = (k - x) / W2; for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + ax, Y = y + ay; if (X < 0 || Y < 0 || X >= W2 || Y >= H2) continue; const m = Y * W2 + X; if (!seen[m] && !bl[m]) { seen[m] = 1; q.push(m); } } }
      const reach = ([tx, ty]) => { for (let y = Math.floor(ty) - 1; y <= Math.floor(ty) + 1; y++) for (let x = Math.floor(tx) - 1; x <= Math.floor(tx) + 1; x++) if (x >= A.x0 && x <= A.x1 && y >= A.y0 && y <= A.y1 && seen[(y - A.y0) * W2 + (x - A.x0)]) return true; return false; };
      return doors.every(k => seen[k]) && things(i).concat(also || []).every(reach);
    };
    // traps, in about one plain room in three, picked for the kind of place it is (TRAPS). Each warns first, a roll goes
    // through any of them, and they hurt foes as well (game.js hazardStep): spikes in patches on a rhythm, a row of fire
    // vents, a laser beam across the room, a tripwire with darts in the wall behind it, snares on the floor.
    function trapRoom(i, R, A, mine) {
      const r = seeded(id + '/traps' + nm(i) + '/lay'), foesAt = mine.map(f => [f.x, f.y]), held = things(i).concat(foesAt).concat(solidsIn(A).map(o => [o.x, o.y]));
      const free = (tx, ty, m) => tx > A.x0 && tx < A.x1 && ty > A.y0 && ty < A.y1 && !nearDoor(i, tx + 0.5, ty + 0.5, m || 2.6) && !held.some(([hx, hy]) => Math.hypot(hx - tx - 0.5, hy - ty - 0.5) < 1.6);
      const pool = TRAPS[NATURAL.has(L.theme) ? 'natural' : METAL.has(L.theme) ? 'metal' : 'other'], kind = pool[Math.floor(r() * pool.length)], tid = id + '_trap' + nm(i);
      let n = 0; const add = o => objs.push(Object.assign({ k: 'trap', id: tid + '_' + (n++) }, o));
      const spots = (want, gap, size) => { const got = []; for (let t = 0; t < 60 && got.length < want; t++) {
        const tx = A.x0 + 1 + Math.floor(r() * Math.max(1, A.w - 2 - size)), ty = A.y0 + 1 + Math.floor(r() * Math.max(1, A.h - 2 - size));
        if (!Array.from({ length: size * size }, (_, k) => [tx + (k % size), ty + Math.floor(k / size)]).every(([x, y]) => free(x, y))) continue;
        if (got.some(([x, y]) => Math.abs(x - tx) < gap && Math.abs(y - ty) < gap)) continue; got.push([tx, ty]); } return got; };
      if (kind === 'spikes') { const got = spots(3, 4, 2), every = 3.2; got.forEach(([x, y], k) => add({ kind: 'spikes', x, y, tw: 2, th: 2, every, up: 1.1, warn: 0.65, phase: k * every / Math.max(1, got.length) })); }
      else if (kind === 'snares') { for (const [x, y] of spots(3, 3, 1)) add({ kind: 'snare', x, y }); }
      else if (kind === 'flames') {
        const y = A.y0 + Math.floor(A.h / 2), xs = []; for (let x = A.x0 + 2; x <= A.x1 - 2; x += 3) if (free(x, y)) xs.push(x);
        xs.forEach((x, k) => add({ kind: 'flames', x, y, every: 3.4, up: 1.0, warn: 0.75, phase: (k % 3) * 1.1 }));
      }
      else if (kind === 'lasers') {
        const rows = [A.y0 + Math.floor(A.h / 3), A.y0 + Math.floor(A.h * 2 / 3)].filter((y, k, a) => a.indexOf(y) === k && y > A.y0 && y < A.y1);
        rows.forEach((y, k) => { const xs = []; for (let x = A.x0; x <= A.x1; x++) xs.push(x); if (xs.some(x => nearDoor(i, x + 0.5, y + 0.5, 1.4))) return;
          add({ kind: 'laser', x: A.x0, y, x2: A.x1, y2: y, every: 2.8, up: 1.3, warn: 0.45, phase: k * 1.4 }); });
      }
      else if (kind === 'tripwire') {
        for (const [y, west] of [[A.y0 + 1 + Math.floor(r() * Math.max(1, A.h - 2)), true], [A.y0 + 1 + Math.floor(r() * Math.max(1, A.h - 2)), false]]) {
          const len = 3 + Math.floor(r() * 3), x0 = west ? A.x0 : A.x1 - len, x1 = west ? A.x0 + len : A.x1;
          let ok = true; for (let x = x0; x <= x1; x++) if (!free(x, y, 2.2) && !(x === x0 || x === x1)) ok = false;
          if (ok && !objs.some(o => o.k === 'trap' && o.kind === 'tripwire' && o.y === y && o.id.startsWith(tid))) add(west ? { kind: 'tripwire', x: x0, y, x2: x1, y2: y } : { kind: 'tripwire', x: x1, y, x2: x0, y2: y });
        }
      }
    }
    // furniture, so a room looks lived in: pieces along the walls from the place's own set (FURN), and a few things on the
    // back wall (WALLDECO). Its own dice (nothing else moves); never in a puzzle room or a boss room; never near a door, a
    // trap or anybody standing; and a layout is only kept if every door and everything in the room can still be reached.
    // where a key gate's card lies: the middle of the room, or the nearest clear spot if something already stands there
    function keySpot(i) {
      const A = RM[i], c = [A.fx + RW / 2 - 0.5, A.fy + mid + 0.2], held = things(i).concat(solidsIn(A));
      for (const [dx, dy] of [[0, 0], [0, 2], [-2.5, 0], [2.5, 0], [0, -2], [-2.5, 2], [2.5, 2]]) { const q = [c[0] + dx, c[1] + dy]; if (!held.some(([hx, hy]) => Math.hypot(hx - q[0], hy - q[1]) < 1.7)) return q; }
      return c;
    }
    // decoration you walk over or that hangs on the wall, in every room (puzzle and boss rooms too): a rug in the middle
    // of the places that would have one, a few things on the back wall where furnishRoom did not already put some, and
    // a little clutter by the walls. Never over a plate, a trap, a sensor, a key or a doorway.
    function decorateRoom(i, R, A, mine, boss) {
      if (root.NO_FURNISH) return;
      const r = seeded(id + '/decor' + nm(i)), big = A.w >= 19;
      const keep = objs.filter(o => (o.k === 'plate' || o.k === 'trap' || o.k === 'sensor' || o.k === 'push' || o.k === 'chest' || (o.k === 'prop' && (o.act || o.relay))) && o.x >= A.x0 - 1 && o.x <= A.x1 + 1 && o.y >= A.y0 - 1 && o.y <= A.y1 + 1).map(o => [o.x + (o.k === 'trap' || o.k === 'plate' || o.k === 'push' ? 0.5 : 0), o.y + (o.k === 'trap' || o.k === 'plate' || o.k === 'push' ? 0.5 : 0)]);
      if (R.gate === 'key') keep.push(keySpot(i));
      const rug = RUGS[L.theme];
      if (rug && R._rug && !R._traps && R.gate !== 'plate' && R.gate !== 'twins' && R.gate !== 'sensors') {
        const rw = big ? 6 : 4, rh = big ? 4 : 2, cx = A.x0 + A.w / 2, cy = A.y0 + A.h / 2;
        if (!keep.some(([x, y]) => Math.abs(x - cx) < rw / 2 + 0.6 && Math.abs(y - cy) < rh / 2 + 0.6)) objs.push(P('rug', cx - 0.5, cy - 0.5, { rw, rh, col: rug[0], edge: rug[1] }));
      }
      const furnished = !R._kind || R._kind === 'brawl' || R._kind === 'dark';
      if (!furnished && i !== n - 1 && R.gate !== 'levers' && R._kind !== 'code') {
        const deco = WALLDECO[L.theme] || WALLDECO._, nd = northDoors(i), wt = wallThings(i), wx = [];
        for (let x = A.x0 + 2; x <= A.x1 - 2; x += 3) if (!nd.some(([dx]) => Math.abs(dx + 0.5 - x) < 3) && !wt.some(t => Math.abs(t - x) < 2.5)) wx.push(x);
        for (let k = 0, m = Math.min(wx.length, big ? 3 : 2); k < m; k++) { const x = wx.splice(Math.floor(r() * wx.length), 1)[0]; objs.push(W(deco[Math.floor(r() * deco.length)], x, A.y0 - 1)); }
      }
      const bits = CLUTTER[L.theme] || CLUTTER._, held = keep.concat(mine.map(f => [f.x, f.y]));
      for (let k = 0, m = 1 + Math.floor(r() * (big ? 3 : 2)); k < m; k++) {
        const side = Math.floor(r() * 4), x = side === 2 ? A.x0 + 0.6 : side === 3 ? A.x1 + 0.4 : A.x0 + 1.5 + r() * (A.w - 3), y = side === 0 ? A.y0 + 0.6 : side === 1 ? A.y1 + 0.4 : A.y0 + 1.5 + r() * (A.h - 3);
        if (nearDoor(i, x, y, 2.5) || held.some(([hx, hy]) => Math.hypot(hx - x, hy - y) < 1.8)) continue;
        objs.push(P(bits[Math.floor(r() * bits.length)], x, y)); held.push([x, y]);
      }
    }
    function furnishRoom(i, R, A, mine) {
      if (root.NO_FURNISH) return;   // (tests: the room as it was)
      if (R._kind && !['brawl', 'dark'].includes(R._kind)) return;
      if (R.gate === 'levers' || R.gate === 'sensors' || R.gate === 'plate') return;
      const r = seeded(id + '/furnish' + nm(i)), set = FURN[L.theme] || FURN._, deco = WALLDECO[L.theme] || WALLDECO._;
      const foesAt = mine.map(f => [f.x, f.y]), held = things(i).concat(foesAt).concat(solidsIn(A))
        .concat(objs.filter(o => o.k === 'trap' && o.x >= A.x0 - 1 && o.x <= A.x1 + 1 && o.y >= A.y0 - 1 && o.y <= A.y1 + 1).map(o => [o.x + 0.5, o.y + 0.5]));
      if (i === n - 1) { const [rx2, ry2] = L.relayAt || [RW - 2.4, 1.6]; held.push([A.fx + rx2, A.fy + ry2]); }   // (the relay in the last room)
      for (const q of (R.npcs || []).concat(R.npc ? [R.npc] : [])) held.push([A.fx + q[2], A.fy + q[3]]);
      const mustReach = foesAt.concat(R.gate === 'key' ? [keySpot(i)] : []);   // (a key gate's card lies in the middle of the room)
      for (const q of mustReach.slice(foesAt.length)) held.push(q);
      const big = A.w >= 19, want = (big ? 5 : 3) + Math.floor(r() * 2), cand = [];
      for (let x = A.x0 + 1.5; x <= A.x1 - 0.5; x += 2.5) { cand.push([x, A.y0 + 0.75]); cand.push([x, A.y1 + 0.25]); }
      for (let y = A.y0 + 2.5; y <= A.y1 - 1.5; y += 2.5) { cand.push([A.x0 + 0.8, y]); cand.push([A.x1 + 0.2, y]); }
      const ok = cand.filter(([x, y]) => !nearDoor(i, x, y, 2.8) && !held.some(([hx, hy]) => Math.hypot(hx - x, hy - y) < 2.3));
      for (let k = ok.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [ok[k], ok[j]] = [ok[j], ok[k]]; }
      const keep = [];
      for (const c of ok) { if (keep.length >= want) break; if (keep.some(([x, y]) => Math.hypot(x - c[0], y - c[1]) < 2.4)) continue; if (walkable(i, keep.concat([c]), mustReach)) keep.push(c); }
      for (const [x, y] of keep) objs.push(P(set[Math.floor(r() * set.length)], x, y));
      // the back wall: a clock, a poster, a calendar (never where a door or a lever or a sign already is)
      const nd = northDoors(i), wt = wallThings(i), wx = [];
      for (let x = A.x0 + 2; x <= A.x1 - 2; x += 3) if (!nd.some(([dx]) => Math.abs(dx + 0.5 - x) < 3) && !wt.some(t => Math.abs(t - x) < 2.5)) wx.push(x);
      if (i !== n - 1 && !R._power && !R._breaker) for (let k = 0, m = Math.min(wx.length, big ? 3 : 2); k < m; k++) { const j = Math.floor(r() * wx.length), x = wx.splice(j, 1)[0]; objs.push(W(deco[Math.floor(r() * deco.length)], x, A.y0 - 1)); }
    }
    function dressRoom(i, R, A, mine) {
      const k = R._kind, r = seeded(id + '/dress' + nm(i)), foesAt = mine.map(f => [f.x, f.y]), held = things(i).concat(foesAt);
      const clearOf = (x, y, m) => !held.some(([tx, ty]) => Math.hypot(tx - x, ty - y) < m) && !solidsIn(A).some(([tx, ty]) => Math.hypot(tx - x, ty - y) < m);
      if (k === 'pillars') {                            // a hall of pillars: cover from what shoots, corners to lose them round
        const cand = [], step = A.w >= 19 ? 4 : 3.5, ys = A.h >= 11 ? [A.y0 + 3, A.y1 - 2.5, (A.y0 + A.y1) / 2 + 0.5] : [A.y0 + 3, A.y1 - 2];
        for (let x = A.x0 + 3; x <= A.x1 - 2.5; x += step) for (const y of ys) cand.push([Math.floor(x) + 0.5, Math.floor(y) + 0.5]);
        const keep = cand.filter(([x, y]) => !nearDoor(i, x, y, 3.2) && clearOf(x, y, 2.4));
        if (keep.length >= 3 && walkable(i, keep, foesAt)) for (const [x, y] of keep) objs.push(P('pillar', x, y));
        return null;
      }
      if (k === 'aisles') {                             // shelves in rows, a gap somewhere different in each: you zigzag through
        const shelf = (SIDE_KIT[L.theme] || []).find(x => x === 'rack' || x === 'bookshelf') || 'rack', put = [];
        for (const y of [A.y0 + 3, A.y1 - (A.h >= 11 ? 3 : 2)]) {
          const xs = []; for (let x = A.x0 + 2.5; x <= A.x1 - 2; x += 2) xs.push(x);
          const gap = Math.floor(r() * Math.max(1, xs.length - 2)), row = xs.filter((x, j) => j !== gap && j !== gap + 1);
          for (const x of row) if (!nearDoor(i, x, y + 0.5, 3) && clearOf(x, y + 0.5, 2.2)) put.push([x, y + 0.5]);
        }
        if (put.length >= 4 && walkable(i, put, foesAt)) for (const [x, y] of put) objs.push(P(shelf, x, y));
        return null;
      }
      if (k === 'cams' && !L.peaceful) {                // two cameras sweep it from opposite corners: get seen and they call drones
        const corners = [[[A.x0 + 1.2, A.y0 + 1.6], [A.x1 - 0.8, A.y1 - 0.9]], [[A.x1 - 0.8, A.y0 + 1.6], [A.x0 + 1.2, A.y1 - 0.9]]];
        for (const [c1, c2] of corners) {
          if (![c1, c2].every(([x, y]) => !nearDoor(i, x, y, 2.6) && clearOf(x, y, 1.8)) || !walkable(i, [c1, c2], foesAt)) continue;
          const a = Math.atan2(c2[1] - c1[1], c2[0] - c1[0]), len = Math.min(76, Math.hypot(A.w, A.h) * TT * 0.8), cam = o => Object.assign({ sweep: 0.55, half: 0.34, len, rate: 0.65 + r() * 0.2, hold: 0.65, max: 1, n: 2 }, o);
          objs.push(P('campole', c1[0], c1[1], { id: id + '_cam' + nm(i) + 'a', cam: cam({ a }) }), P('campole', c2[0], c2[1], { id: id + '_cam' + nm(i) + 'b', cam: cam({ a: a + Math.PI }) }));
          break;
        }
        return null;
      }
      if (k === 'plate' || k === 'twins') {             // a block to push three tiles onto a plate (twins: two of each): the far door opens while they sit there
        const cx = A.x0 + Math.floor(A.w / 2), cy = A.y0 + Math.floor(A.h / 2), BLOCK = NATURAL.has(L.theme) ? 'statue' : 'crate', want = k === 'twins' ? 2 : 1, got = [];
        for (const dy of [0, 1, -1, 2, -2, 3, -3]) { for (const off of [0, -2, 2, -3, 3]) { let hit = false; for (const dir of r() < 0.5 ? [1, -1] : [-1, 1]) {
          const ty = cy + dy, sx = cx + off - dir * 2, line = [0, 1, 2, 3, 4].map(s2 => sx + dir * s2);
          if (got.some(q => Math.abs(q.ty - ty) < 2)) continue;
          if (ty < A.y0 + 2 || ty > A.y1 - 1 || line.some(x => x < A.x0 + 1 || x > A.x1 - 1)) continue;
          if (line.some(x => nearDoor(i, x + 0.5, ty + 0.5, 2.6) || !clearOf(x + 0.5, ty + 0.5, 1.7))) continue;
          const bx = sx + dir, px = sx + dir * 4, others = got.map(q => [q.bx + 0.5, q.ty + 0.5]);
          if (!walkable(i, others.concat([[bx + 0.5, ty + 0.5]]), foesAt.concat([[sx + 0.5, ty + 0.5]])) || !walkable(i, got.map(q => [q.px + 0.5, q.ty + 0.5]).concat([[px + 0.5, ty + 0.5]]), foesAt)) continue;
          got.push({ bx, px, ty, dir }); hit = true; break;
        } if (hit) break; } if (got.length >= want) break; }
        if (got.length < want) return null;
        const flags = got.map((q, j) => { const sfx = nm(i) + (j ? 'b' : ''), plF = id + '_pl' + sfx, bid = id + '_block' + sfx;
          objs.push({ k: 'push', id: bid, kind: BLOCK, x: q.bx, y: q.ty, puzzle: true }, { k: 'plate', id: id + '_plate' + sfx, x: q.px, y: q.ty, set: plF });
          task({ push: bid, dir: [q.dir, 0], done: { flag: plF } }); return plF; });
        return { flag: flags.length > 1 ? flags : flags[0] };
      }
      if (k === 'wires' || k === 'hack' || k === 'safe') {   // something to work on with your hands: a door motor to hotwire, a terminal to crack, a safe with something in it
        const kind = k === 'wires' ? 'generator' : k === 'hack' ? 'terminal' : 'safe', pw = ((D.props[kind] || {}).w || 8) / TT / 2 + 0.6;
        const spots = [[A.x0 + pw + 0.3, A.y0 + 1.6], [A.x1 + 1 - pw - 0.3, A.y0 + 1.6], [A.x0 + pw + 0.3, A.y1 - 0.8], [A.x1 + 1 - pw - 0.3, A.y1 - 0.8], [A.x0 + A.w / 2, A.y0 + 1.6]]
          .filter(([x, y]) => !nearDoor(i, x, y, 3.2) && clearOf(x, y, 2.6) && walkable(i, [[x, y]], foesAt));
        if (!spots.length) return null;
        const [px, py] = spots[Math.floor(r() * spots.length)], F = id + '_mg' + nm(i), pid = id + '_' + k + nm(i), hard = 1 + Math.floor(r() * 2), coins = 20 + 5 * Math.floor(r() * 5);
        D.scripts[pid] = k === 'wires' ? [{ if: { flag: F }, say: ['The door motor is turning over. It sounds grateful.'] }, { say: ['The motor that drives the far door. Somebody pulled its wires out and left them hanging.'], ui: 'wires', pick: { hard, say: ['It coughs, catches, and runs. Across the room the door drags itself open.'], do: { set: F } } }]
          : k === 'hack' ? [{ if: { flag: F }, say: ['ACCESS GRANTED. It still says so. It sounds a little hurt about it.'] }, { say: ['A terminal by the wall: "DOOR CONTROL. AUTHORISED STAFF." The cursor blinks like it is waiting for somebody else.'], ui: 'hack', pick: { hard, say: ['ACCESS GRANTED. The far door unlocks with a clunk you feel in your teeth.'], do: { set: F } } }]
          : [{ if: { flag: F }, say: ['The safe hangs open. Empty, now.'] }, { say: ['A safe, bolted to the floor. Somebody trusted it.'], ui: 'safe', pick: { hard, say: ['Click. Inside: $' + coins + ', and ' + SAFE_JUNK[Math.floor(r() * SAFE_JUNK.length)]], do: { set: F, coins } } }];
        objs.push(P(kind, px, py, { id: pid, act: pid, glint: { not: F } }));
        if (k === 'safe') return null;
        task({ obj: pid, done: { flag: F } });
        return { flag: F };
      }
      if (k === 'code') {                               // a keypad on the back wall, the code on a desk somewhere in here
        const nd = northDoors(i), wt = wallThings(i), onWall = objs.filter(o => o.wall && o.y === A.y0 - 1).map(o => o.x);
        const kx = [A.x1 - 2, A.x0 + 2, A.x1 - 4, A.x0 + 4, A.x0 + Math.floor(A.w / 2)].find(x => !nd.some(([dx]) => x > dx - 3 && x < dx + 4) && !wt.some(v => Math.abs(v - x) < 2.5) && !onWall.some(v => Math.abs(v - x) < 2.5) && clearOf(x, A.y0 + 0.5, 1.6));
        if (kx == null) return null;
        const spots = [[A.x0 + 1.5, A.y1 - 1.2], [A.x1 - 1.5, A.y1 - 1.2], [A.x0 + 1.5, A.y0 + 2.5], [A.x1 - 1.5, A.y0 + 2.5], [A.x0 + A.w / 2, A.y1 - 1.2]]
          .filter(([x, y]) => !nearDoor(i, x, y, 3) && clearOf(x, y, 2.2) && walkable(i, [[x, y]], foesAt)).sort((a, b) => Math.hypot(b[0] - kx, b[1] - A.y0) - Math.hypot(a[0] - kx, a[1] - A.y0));
        if (!spots.length) return null;
        const cr = seeded(id + '/code' + nm(i)); let code = ''; do { code = String(1000 + Math.floor(cr() * 9000)); } while (code === '0333');
        const cF = id + '_code' + nm(i), kp = id + '_keypad' + nm(i), nk = id + '_codenote' + nm(i), [nx, ny] = spots[0];
        D.reads[nk] = { style: 'note', title: 'A STICKY NOTE', pages: ['"DOOR CODE: ' + code + '"', CODE_JOKES[Math.floor(cr() * CODE_JOKES.length)]] };
        D.scripts[kp] = [{ if: { flag: cF }, say: ['The keypad blinks green. The door is open.'] }, { ui: 'keypad', code, ok: { set: cF }, okSay: 'CLICK. The door unlocks.', note: nk }];
        objs.push(W('keypad', kx, A.y0 - 1, { id: kp, act: kp }), P('desk2', nx, ny, { id: nk, read: nk }));
        task({ obj: nk, done: { flag: 'read_' + nk } }); task({ obj: kp, done: { flag: cF } });
        return { flag: cF };
      }
      return null;
    }

    // ---- the way in and out
    objs.push(S('door', xe + 0.5, A0.y1 + VEST - 1.4, 'up'), X('out', xe, A0.y1 + VEST, OUT.map, OUT.at, { tw: 2 }), Z(id + 'z', A0.x0, A0.y0, A0.x1, A0.y1, { set: id + '_in' }));
    // the shortcuts: stairs, a door at the top that opens once you have stood in the room at the bottom
    for (const c of CUTS) {
      const A = RM[c.i], B = RM[c.j], f = id + '_cut' + c.k;
      paint.push([L.hall || L.rooms[c.i].floor || 'n', ...c.seg]);
      objs.push(Dr(id + '_cutdoor' + c.k, 'shutter', c.xd, A.y1 + 1, { tw: 2, th: 1, when: { flag: f }, look: 'cardlock' }), Z(id + '_cutz' + c.k, B.x0, B.y0, B.x1, B.y1, { set: f }), Lt(c.xd + 0.5, (A.y1 + B.y0) / 2, 26, L.lightCol || '#ffe0a0'));
    }
    plan.push(Object.assign({ map: id, room: rid(0), done: { flag: id + '_in' } }));
    paint.push([L.hall || L.rooms[0].floor || 'n', ...ENT]);
    objs.push(Lt(xe + 0.5, A0.y1 + VEST / 2 + 0.5, 26, L.lightCol || '#ffe0a0'));
    L.rooms.forEach((R, i) => {
      const A = RM[i], { x0, y0, x1, y1, w, h } = A, fx = A.fx, fy = A.fy, fl = R.floor || 'n', boss = isBoss(i);
      paint.push([fl, x0, y0, x1, y1]);
      if (R.swim) paint.push(['~', fx + ch0, y0, fx + ch0 + 3, y1]);
      if (R.gas) paint.push(['G', fx + ch0 - 1, y0, fx + ch0 + 4, y1]);
      (R.paint || []).forEach(([c, a0, b0, a1, b1]) => paint.push([c, fx + a0, fy + b0, fx + a1, fy + b1]));
      const hasFoes = (R.foes || []).length > 0 || boss;
      rooms.push(Object.assign({ id: rid(i), ord: i, spec: R._spec, x0, y0, x1, y1, name: R.name, dark: R.dark != null ? R.dark : (L.dark != null ? L.dark : 0.6), halls: halls[i] },
        R.needLight ? { needLight: true } : {}, hasFoes && !boss ? { clear: clearF(i) } : {}, (i === n - 2 && L.boss) || i === 0 ? { check: i === 0 ? 'door' : 'c' + nm(i) } : {}));
      if (i === n - 2 && L.boss) { const [ax, ay, dir] = arrive(i); objs.push(S('c' + nm(i), ax, ay, dir)); }
      const base = big ? BIG_SPOTS.map(([u, v]) => [u * RW, v * RH]) : FOE_SPOTS, spots = R.swim ? base.filter(([rx]) => rx < ch0 - 0.5 || rx > ch0 + 4.5) : base;
      const mine = [];
      (R.foes || []).forEach((t, k) => {
        if (Array.isArray(t)) { const [type, rx, ry, o] = t; const f = Object.assign({ k: 'foe', type, x: fx + rx, y: fy + ry }, o); objs.push(f); mine.push(f); return; }
        const [rx, ry] = spots[k % spots.length], f = { k: 'foe', type: t, x: fx + rx + (k >= spots.length ? 0.6 : 0), y: fy + ry }; objs.push(f); mine.push(f);
      });
      (R.props || []).forEach(([kind, rx, ry, o]) => objs.push(P(kind, fx + rx, fy + ry, o)));
      (R.walls || []).forEach(([kind, rx, o]) => objs.push(W(kind, fx + rx, y0 - 1, o)));
      for (const nn of (R.npc ? [R.npc] : []).concat(R.npcs || [])) objs.push({ k: 'npc', id: nn[0], ch: nn[1], dlg: nn[0], x: fx + nn[2], y: fy + nn[3], face: 'down' });
      const lo = { room: rid(i) }, lc = L.lightCol || '#ffe0a0';                     // (a room's lamps come on when you first walk in)
      if (!big) { const r = R.light || 44; if (w >= 18) objs.push(Lt(x0 + w * 0.3 - 0.5, y0 + h / 2 - 0.5, r, lc, Object.assign({}, lo, L.flicker ? { flicker: 1 } : {})), Lt(x0 + w * 0.7 - 0.5, y0 + h / 2 - 0.5, r, lc, Object.assign({}, lo, L.flicker ? { flicker: 1 } : {}))); else objs.push(Lt(x0 + w / 2 - 0.5, y0 + h / 2 - 0.5, r, lc, Object.assign({}, lo, L.flicker ? { flicker: 1 } : {}))); }
      else for (const [u, v] of [[0.26, 0.3], [0.74, 0.3], [0.26, 0.74], [0.74, 0.74]]) objs.push(Lt(x0 + u * w, y0 + v * h, R.light || 58, lc, Object.assign({}, lo, L.flicker ? { flicker: 1 } : {})));
      // big rooms get furnished: scattered props along the walls, clear of the doorways and of what is already there
      if (big && !R.swim) {                                                            // (and two pots to smash for hearts, where there are fights)
        const taken = objs.filter(o => o.x >= x0 - 1 && o.x <= x1 + 1 && o.y >= y0 - 1 && o.y <= y1 + 1).map(o => [o.x, o.y]);
        for (const [kind, cnt, o] of (R.scatter || L.scatter || []).concat(L.peaceful ? [] : [['pot', 2]])) {
          let put = 0;
          for (let tries = 0; put < cnt && tries < 80; tries++) {
            const side = Math.floor(rnd() * 4), u = 1.6 + rnd() * (w - 4.2), v = 1.6 + rnd() * (h - 4.2);
            const rx = side === 0 || side === 1 ? u : (side === 2 ? 1.6 + rnd() * 1.4 : w - 3 + rnd() * 1.4), ry = side === 0 ? 1.4 + rnd() * 1.2 : side === 1 ? h - 2.6 + rnd() * 1.2 : v;
            if (nearDoor(i, x0 + rx, y0 + ry, 3.6)) continue;                         // the doorways
            if (taken.some(([tx, ty]) => Math.hypot(tx - x0 - rx, ty - y0 - ry) < 3)) continue;
            objs.push(P(kind, x0 + rx, y0 + ry, o || {})); taken.push([x0 + rx, y0 + ry]); put++;
          }
        }
      }
      // what kind of room it is (giveKinds): pillars, aisles, cameras, a block for a plate, a keypad and its code, or the dark
      if (R._traps && !boss) trapRoom(i, R, A, mine);
      const gateK = R._kind ? dressRoom(i, R, A, mine) : null;
      if (!boss) furnishRoom(i, R, A, mine);
      decorateRoom(i, R, A, mine, boss);
      const puzzle = R.gate === 'plate' || R.gate === 'code' || R.gate === 'twins' || R.gate === 'wires' || R.gate === 'hack';
      // in this room: fight, then clues and chests
      if (hasFoes && !boss && (R.gate === 'clear' || R.gate === 'key' || (puzzle && !gateK))) task({ room: rid(i), done: { flag: clearF(i) } });
      if (R.clue) { const [kind, rx, ry, clue, lines] = R.clue, sid = id + '_clue' + nm(i); objs.push(P(kind, fx + rx, fy + ry, { id: sid, act: sid })); D.scripts[sid] = [{ if: { noClue: clue }, say: lines, do: { clue } }, { say: [lines[lines.length - 1]] }]; if (!boss) task({ obj: sid, done: { clue } }); }
      if (R.use) { const [kind, rx, ry, sid, flag] = R.use; objs.push(P(kind, fx + rx, fy + ry, { id: sid, act: sid, glint: { not: flag } })); task({ obj: sid, done: { flag } }); }   // one thing to work on (its script is the level's own)
      if (R.chest) { const [give, rx, ry, bg] = R.chest, cid = id + '_chest' + nm(i); objs.push(Ch(cid, fx + rx, fy + ry, give, bg ? { big: true } : {})); task({ obj: cid, done: opened(id + '/' + cid) }); }
      if (boss) {
        const [type, rx, ry] = L.boss; objs.push({ k: 'foe', type, id: id + 'boss', x: fx + rx, y: fy + ry, dead: bossF });
        task({ room: rid(i), done: { flag: bossF } });
        if (L.reward) { const [give, rx2, ry2] = L.reward; objs.push(Ch(id + 'prize', fx + rx2, fy + ry2, give, { big: true, appear: { flag: bossF } })); task({ obj: id + 'prize', done: opened(id + '/' + id + 'prize') }); }
        if (R.clue) task({ obj: id + '_clue' + nm(i), done: { clue: R.clue[3] } });
        const nd = northDoors(i), wt = wallThings(i), lx = [x0 + 1, x1 - 1, x0 + 3, x1 - 3].concat(Array.from({ length: Math.max(0, x1 - x0 - 1) }, (_, k) => x0 + 1 + k)).find(x => !nd.some(([dx]) => x > dx - 3 && x < dx + 4) && !wt.some(v => Math.abs(v - x) < 2.5));
        objs.push(W('ladder', lx != null ? lx : x0 + 1, y0 - 1, { k: 'exit', id: id + 'ladder', walk: false, to: L.entry.map, at: L.entry.at, label: 'CLIMB', show: { flag: bossF } }));
      }
      if (R._breaker) {                                    // the end of a floor below: what powers the floor above
        const B = R._breaker; objs.push(P(B.kind, fx + RW / 2 - 1, fy + 2.1, { id: B.id, act: B.id, glint: { not: B.flag }, label: B.kind === 'lever' ? 'WIND' : 'RESET' }));   // (inside one tile's width, so you can reach it from the next)
        D.scripts[B.id] = [{ if: { flag: B.flag }, say: [B.after] }, { say: B.say, do: { set: B.flag } }];
        task({ obj: B.id, done: { flag: B.flag } });
      }
      if (i === PW) {                                      // the stairs down to the floor that has the power
        const sx = fx + RW / 2 - 0.5, sy = fy + mid - 0.6, Q = L.power;
        objs.push(Object.assign({ k: 'exit', id: Q.stairs, kind: 'stairsdown', x: sx, y: sy, walk: false, to: Q.floor, at: 'door', label: Q.label }, swimAny ? { swimOnly: true } : {}),   // (past a swim room, everything is)
          S(Q.back, sx, sy + 1.7, 'down'), P('lamp', sx + 2.4, sy - 0.4));
        plan.push({ splice: Q.floor });
      }
      if (i === n - 1 && L.relay !== false) {            // the HUM relay this place was hiding: the main story runs through every level
        const rf = 'relay_' + id, [rx, ry] = L.relayAt || [RW - 2.4, 1.6];
        objs.push(P('relaybox', fx + rx, fy + ry, { id: id + '_relay', act: rf, relay: rf }));
        D.scripts[rf] = D.scripts[rf] || [{ if: { flag: rf }, say: ['Unplugged. This place is quiet now.'] }, { say: ['Behind everything here: a WAVE 9 relay, humming.', 'You pull its core out. The whole room exhales.'], do: { give: 'node', set: rf } }];
        task({ obj: id + '_relay', done: { flag: rf } });
      }
      if (i === n - 1) return;
      // the way on: the hall to the next room, and the door at this end of it that keeps it shut
      const lk = links[i], [ox, oy, otw, oth] = lk.out, size = { tw: otw, th: oth }, did = id + '_door' + nm(i), hf = L.hall || fl;
      for (const s of lk.segs) paint.push([hf, ...s]);
      { const s = lk.segs.reduce((a, b) => ((b[2] - b[0]) + (b[3] - b[1]) > (a[2] - a[0]) + (a[3] - a[1]) ? b : a)); objs.push(Lt((s[0] + s[2]) / 2, (s[1] + s[3]) / 2, 30, lc)); }
      const gate = i === PW ? 'power' : (puzzle && !gateK) ? (hasFoes ? 'clear' : 'open') : (R.gate === 'clear' && !hasFoes) ? 'open' : (R.gate || 'open');   // (a puzzle whose pieces didn't fit: a plain room)
      if (gate === 'power') {
        // dead: the doors on this floor run on a breaker downstairs (a notice says so, by the door)
        const Q = L.power; objs.push(Dr(did, 'shutter', ox, oy, Object.assign({ when: { flag: Q.flag }, look: Q.look }, size)));
        D.reads[Q.note] = D.reads[Q.note] || { style: 'notice', title: Q.noteTitle, pages: [Q.noteText] };
        const nx = [x0 + 2, x1 - 2, x0 + 4, x1 - 4].find(x => !doorsOf[i].some(([dx, dy]) => dy === y0 - 1 && x > dx - 3 && x < dx + 4) && !wallThings(i).some(v => Math.abs(v - x) < 2.5));
        if (nx != null) objs.push(W('notice', nx, y0 - 1, { read: Q.note }));
      } else if (gate === 'plate' || gate === 'twins' || gate === 'wires' || gate === 'hack') {   // a block (or two) for a plate, a door motor to hotwire, a terminal to crack (dressRoom put them down)
        objs.push(Dr(did, 'shutter', ox, oy, Object.assign({ when: { flag: gateK.flag }, look: 'secure' }, size)));
      } else if (gate === 'code') {                     // a keypad on the back wall; its code is written down somewhere in the room
        objs.push(Dr(did, 'shutter', ox, oy, Object.assign({ when: { flag: gateK.flag }, look: 'cardlock' }, size)));
      } else if (gate === 'clear') {
        // a security door: open until they spot you, then the place locks itself down. Put them all down, or smash the
        // alarm box beside the door (three good hits), and it opens again.
        objs.push(Dr(did, 'shutter', ox, oy, Object.assign({ when: { flag: clearF(i) }, lock: rid(i), look: 'secure' }, size)));
        const th = things(i), cand = lk.down ? [[ox - 2.2, y1 - 0.9], [ox + 3.2, y1 - 0.9], [ox - 4, y1 - 0.9], [ox + 5, y1 - 0.9]]
          : [[lk.side === 'e' ? x1 - 0.9 : x0 + 0.9, oy - 2], [lk.side === 'e' ? x1 - 0.9 : x0 + 0.9, oy + 3], [lk.side === 'e' ? x1 - 0.9 : x0 + 0.9, oy - 3.4], [lk.side === 'e' ? x1 - 0.9 : x0 + 0.9, oy + 4.4]];
        const spot = cand.find(([ax, ay]) => ax >= x0 + 0.6 && ax <= x1 - 0.6 && ay >= y0 + (A.big2 ? 4.6 : 2.6) && ay <= y1 - 0.6 && !th.some(([tx, ty]) => Math.hypot(tx - ax, ty - ay) < 2.6) && !nearDoor(i, ax, ay, 1.6)
          && !mine.some(f => Math.hypot(f.x - ax, f.y - ay) < 1.6));
        if (spot) objs.push(P('alarmbox', spot[0], spot[1], { id: id + '_alarm' + nm(i), alarm: rid(i), flag: clearF(i) }));
      } else if (gate === 'key') {
        // the keycard is on one of them (the toughest): it drops where they go down. Nobody here: it is lying about.
        const kid = id + '_key' + nm(i), carrier = mine.filter(f => f.type && CF[f.type] && !CF[f.type].boss).sort((a, b) => (CF[b.type].hp || 0) - (CF[a.type].hp || 0))[0];
        if (carrier) carrier.carry = kid;
        const [kx, ky] = keySpot(i);
        objs.push(Ch(kid, kx, ky, 'key', Object.assign({ card: true }, hasFoes ? { appear: { any: [{ flag: kid + '_drop' }, { flag: clearF(i) }] } } : {})), Dr(did, 'lock', ox, oy, Object.assign({ look: 'cardlock' }, size)));
        task({ obj: kid, done: opened(id + '/' + kid) }); task({ obj: did, done: opened(id + '/' + did) });
      } else if (gate === 'sensors') {
        const grp = id + nm(i), cx = fx + RW / 2 - 0.5, cy = fy + mid + 0.5, sx = big ? 5.2 : 4.6;   // (within a camera flash of the middle)
        objs.push(Se(grp + 'a', grp, cx - sx, cy - 0.2), Se(grp + 'b', grp, cx - (big ? 2.6 : 0), cy - (big ? 4.6 : mid + 0.1)), Se(grp + 'c', grp, cx + sx, cy - 0.2), Dr(did, 'gate2', ox, oy, Object.assign({ when: { flag: grp + '_open' } }, size)));
        task({ sensors: grp, at: [cx, cy + 0.2], done: { flag: grp + '_open' } });
      } else if (gate === 'levers') {
        const lv = R.levers, done = id + '_lv' + nm(i), f = k => id + '_lvf' + nm(i) + '_' + k;
        lv.order.forEach((which, step) => {
          const lid = id + '_lever' + nm(i) + '_' + which; D.scripts[lid] = step === 0
            ? [{ if: { flag: done }, say: ['The lever is locked in place.'] }, { say: ['*CLUNK* Something shifts behind the walls.'], do: { set: f(0), unset: [f(1)] } }]
            : step === 1 ? [{ if: { flag: done }, say: ['The lever is locked in place.'] }, { if: { flag: f(0) }, say: ['*CLUNK* Closer.'], do: { set: f(1) } }, { say: ['*CLONK* Wrong order. Everything resets.'], do: { unset: [f(0), f(1)] } }]
            : [{ if: { flag: done }, say: ['The lever is locked in place.'] }, { if: { flag: [f(0), f(1)] }, say: ['*CLUNK* *CLUNK* *GRIND* The way opens.'], do: { set: done } }, { say: ['*CLONK* Wrong order. Everything resets.'], do: { unset: [f(0), f(1)] } }];
        });
        [0, 1, 2].forEach(which => objs.push(P('lever', fx + LX[which], fy + (big ? 2 : 1.6), { id: id + '_lever' + nm(i) + '_' + which, act: id + '_lever' + nm(i) + '_' + which })));
        objs.push(W('plaque2', fx + RW - 2, y0 - 1, { read: lv.plaque }), Dr(did, 'shutter', ox, oy, Object.assign({ when: { flag: done } }, size)));
        lv.order.forEach((which, step) => task({ obj: id + '_lever' + nm(i) + '_' + which, done: step === 2 ? { flag: done } : { flag: f(step) } }));
      }
      // the boss's door, at the far end of the hall: it shuts behind you while the boss is up
      if (isBoss(i + 1)) { const [bx, by, btw, bth] = lk.into; objs.push(Dr(did + 't', 'shutter', bx, by, { tw: btw, th: bth, trap: rid(n - 1), look: 'secure' })); }
      // a big room that was grown in, not written: something to smash, often something to read
      if (R._gen && !L.peaceful && !R.swim) { const pr = seeded(id + '/pots' + nm(i)); if (pr() < 0.6) { const t = [[x0 + 0.9, y1 - 0.8], [x1 - 0.9, y1 - 0.8], [x0 + 0.9, y0 + 1.2], [x1 - 0.9, y0 + 1.2]].find(([ax, ay]) => !nearDoor(i, ax, ay, 2.6) && !objs.some(o => o.x != null && o.k !== 'light' && o.k !== 'zone' && Math.hypot(o.x - ax, o.y - ay) < 2)); if (t) objs.push(P('pot', t[0], t[1])); } }
    });
    // side rooms: their light comes on with the room they open off; things along their walls; often something to smash
    for (const s of SIDE) {
      const A = RM[s.i], sw = s.x1 - s.x0 + 1, hf = L.hall || L.rooms[s.i].floor || 'n', r = seeded(id + '/side' + s.i);
      paint.push([hf, s.x0, s.y0, s.x1, s.y1], [hf, s.dx, A.y1 + 1, s.dx + 1, A.y1 + 1]);
      objs.push(Lt((s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, 28, L.lightCol || '#ffe0a0', { room: rid(s.i) }));
      const spots = [[s.x0 + 0.6, s.y1 - 0.5], [s.x1 - 0.6, s.y1 - 0.5], [s.x0 + 0.5, s.y0 + 1.4], [s.x1 - 0.5, s.y0 + 1.4], [s.x0 + sw / 2 - 0.5, s.y1 - 0.4]]
        .filter(([x, y]) => !(x > s.dx - 1.6 && x < s.dx + 2.6 && y < s.y0 + 2.2));          // (not in front of its door)
      const k = Math.min(spots.length, 2 + Math.floor(r() * 2));
      for (let j = 0; j < k; j++) {
        const [x, y] = spots.splice(Math.floor(r() * spots.length), 1)[0];
        objs.push(P(j === k - 1 && !L.peaceful && r() < 0.7 ? 'pot' : kit[Math.floor(r() * kit.length)], x, y));
      }
    }
    // caves: dirt underfoot, rocks and things that grow in the dark along the edges, a dim light, something left behind
    CAVES.forEach((cv, c) => {
      const r = seeded(id + '/cave' + c), list = [...cv.tiles.values()], A = RM[cv.i];
      for (const [x, y] of list) paint.push(['d', x, y, x, y]);
      if (cv.kind === 'pocket') paint.push(['d', cv.dx, cv.top, cv.dx + 1, cv.top]);
      else for (let y = cv.top + 1; y <= cv.bottom; y++) if (y > A.y1 + 1 + (A.big2 || RM[cv.i + 1].big2 ? 5 : 4)) paint.push(['d', cv.xd, y, cv.xd + 1, y]);
      let sx = 0, sy = 0; for (const [x, y] of list) { sx += x; sy += y; } sx /= list.length; sy /= list.length;
      objs.push(Lt(sx, sy, 46, '#a8e0c0', { room: rid(cv.i) }));
      const edge = list.filter(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !cv.tiles.has(key2(x + a, y + b))));
      const path = cv.kind === 'pocket' ? ([x, y]) => Math.abs(x - cv.dx - 0.5) < 2 && y < cv.top + 3 : ([x]) => Math.abs(x - cv.xd - 0.5) < 2.5;   // (the way in stays clear)
      const spots = edge.filter(t => !path(t)), taken = [];
      const put = (o) => { objs.push(o); taken.push([o.x, o.y]); };
      const freeAt = ([x, y], m) => !taken.some(([a, b]) => Math.hypot(a - x, b - y) < m);
      for (let k = 0, n2 = 2 + Math.floor(r() * 3); k < n2 && spots.length; k++) { const t = spots.splice(Math.floor(r() * spots.length), 1)[0]; if (freeAt(t, 2)) put(P(CAVE_KIT[Math.floor(r() * CAVE_KIT.length)], t[0], t[1])); }
      // something left down here: always a note on the rock, often a stash
      const inner = list.filter(t => !path(t) && freeAt(t, 2) && !edge.includes(t)), pool = inner.length ? inner : list.filter(t => !path(t) && freeAt(t, 1.6));
      const note = pool[Math.floor(r() * pool.length)];
      if (note) put(P('stone', note[0], note[1], { read: 'cave_note' + Math.floor(r() * CAVE_NOTES.length) }));
      const st = list.filter(t => !path(t) && freeAt(t, 2.2));
      if (st.length && r() < 0.55) { const t = st[Math.floor(r() * st.length)]; put(Ch(id + '_cave' + c, t[0], t[1], r() < 0.3 ? 'drink' : 'coins:' + (15 + Math.floor(r() * 4) * 5))); }
    });
    // dress the walls to suit the place (windows, portraits, notices, symbols): added last, so nothing else shifts
    const DECO = { office: ['window', 'clock', 'notice'], exec: ['portrait', 'window', 'clock'], state: ['portrait', 'banner', 'window'], manor: ['portrait', 'window', 'clock'], hotel: ['portrait', 'window'],
      lab: ['notice', 'poster', 'wallscreens'], calm: ['poster', 'notice', 'clock'], hospital: ['notice', 'clock', 'poster'], factory: ['notice', 'poster'], military: ['notice', 'poster', 'mapboard2'],
      bureau: ['wallscreens', 'notice', 'clock'], ritual: ['bloodglyph'], post: ['notice', 'poster', 'clock'], cabin: ['window', 'photo', 'calendar'], barn: ['window'], sky: ['window', 'poster'], cloud: ['window', 'notice'],
      studio: ['poster'], station: ['poster', 'notice'], lodge: ['portrait', 'banner'], temple33: ['banner', 'glyphs'], library: ['portrait', 'notice'], archive: ['notice', 'poster'], timelab: ['clock', 'notice'],
      ship: ['window', 'notice'], nest: ['graffiti'], buried: ['glyphs'], pyramid: ['glyphs'], atlantis: ['glyphs'], mall: ['poster', 'graffiti'] };
    const kinds = DECO[L.theme || 'archive'];
    if (kinds && L.wall !== 'T') {
      const drnd = seeded(id + '/deco'), deco = [];
      L.rooms.forEach((R, i) => {
        const A = RM[i], used = objs.filter(o => o.k === 'prop' && o.wall && o.y === A.y0 - 1 && o.x >= A.x0 - 1 && o.x <= A.x1 + 1).map(o => o.x).concat(wallThings(i)), nd = northDoors(i);
        for (const u of (big ? [0.12, 0.3, 0.7, 0.88] : A.w >= 18 ? [0.15, 0.5, 0.85] : [0.2, 0.8])) {
          const rx = A.x0 + Math.round(u * A.w); if (drnd() < 0.22) continue;
          if (used.some(v => Math.abs(v - rx) < 3) || nd.some(([dx]) => rx > dx - 3 && rx < dx + 4) || (i === n - 1 && rx < A.x0 + 4)) continue;
          deco.push(W(kinds[Math.floor(drnd() * kinds.length)], rx, A.y0 - 1, {})); used.push(rx);
        }
      });
      objs.push(...deco);
    }
    // the size of it all (the side rooms below the last row included)
    let Wd = 0, Ht = 0;
    for (const op of paint) if (op[0] !== 'fill') { Wd = Math.max(Wd, op[3] + 2); Ht = Math.max(Ht, op[4] + 2); }
    // ---- heights. Each row of rooms is a floor lower than the one before it (the stairwell between them goes down), and
    // some rooms have a gallery along the back wall, a raised corner, a dais in the middle or a pit, with steps. Seeded,
    // so a level is the same every time; anything standing where steps would go keeps that room flat instead.
    // (L.floors: false for none; tower levels keep one floor all the way.)
    if (L.floors !== false) {
      let hr = seeded(id + '/heights'); const DROP = 16, UP = 8, ZB = new Float32Array(Wd * Ht), ops = [], stairs = [];
      const lv = (z, a0, b0, a1, b1) => { ops.push(['lv', z, a0, b0, a1, b1]); for (let y = b0; y <= b1; y++) for (let x = a0; x <= a1; x++) ZB[y * Wd + x] = z; };
      const ramp = (z0, z1, r, dir, kind) => { ops.push(['ramp', z0, z1, r[0], r[1], r[2], r[3], dir, kind || 'stairs']); stairs.push(r); };
      const busy = o => o.x != null && o.k !== 'foe' && o.k !== 'light' && o.k !== 'zone' && o.k !== 'spawn' && o.k !== 'door' && !(o.k === 'prop' && o.wall);
      const hits = (r, m) => objs.filter(o => busy(o) && o.x + 0.5 > r[0] - m && o.x + 0.5 < r[2] + 1 + m && o.y + 0.5 > r[1] - m && o.y + 0.5 < r[3] + 1 + m);
      const edgy = r => hits(r, 0.8).filter(o => !(o.x + 0.5 > r[0] + 0.8 && o.x + 0.5 < r[2] + 0.2 && o.y + 0.5 > r[1] + 0.8 && o.y + 0.5 < r[3] + 0.2));   // standing across an edge
      const overlap = (a, b, m) => a[0] <= b[2] + m && a[2] >= b[0] - m && a[1] <= b[3] + m && a[3] >= b[1] - m;
      const flight = (r, along) => hits(along === 'y' ? [r[0], r[1] - 2, r[2], r[3] + 2] : [r[0] - 2, r[1], r[2] + 2, r[3]], 0.7).length > 0;   // the steps, and room to get on and off them
      for (let r = 0; r < rows; r++) if (rowZ[r]) lv(rowZ[r], 0, r ? rowY[r] - 1 : 0, Wd - 1, r < rows - 1 ? rowY[r + 1] - 2 : Ht - 1);
      // the stairwells: down the hall from the doorway, then level to the room below
      for (const k of links) if (k.down) {
        const A = RM[k.i], B = RM[k.i + 1], z0 = rowZ[A.r], z1 = rowZ[B.r], xd = k.out[0], len = A.big2 || B.big2 ? 5 : 4;
        if (z0 === z1) continue;
        ramp(z0, z1, [xd, A.y1 + 2, xd + 1, A.y1 + 1 + len], 's'); lv(z1, xd, A.y1 + 2 + len, xd + 1, B.y0 - 1);
      }
      for (const c of CUTS) { const A = RM[c.i], B = RM[c.j], z0 = rowZ[A.r], z1 = rowZ[B.r], len = A.big2 || B.big2 ? 5 : 4; if (z0 !== z1) { ramp(z0, z1, [c.xd, A.y1 + 2, c.xd + 1, A.y1 + 1 + len], 's'); lv(z1, c.xd, A.y1 + 2 + len, c.xd + 1, B.y0 - 1); } }
      // caves: the floor (and the rock around it) a storey down; a hole in the floor has steps down to it
      const holes = {};
      for (const cv of CAVES) {
        const z1 = cv.kind === 'pocket' ? cv.z - DROP : cv.z;
        if (cv.kind === 'pocket') { ramp(cv.z, z1, cv.hole, 's'); lv(z1, cv.dx, cv.top, cv.dx + 1, cv.top); holes[cv.i] = cv.hole; }
        for (const [x, y] of cv.tiles.values()) lv(z1, x, y, x, y);
        const rim = cv.kind === 'pocket' ? cv.z : rowZ[RM[cv.i].r];                           // the rock around it: a dirt cliff up to the floor above
        for (const [x, y] of ring(cv.tiles, cv.top).values()) { ops.push(['d', x, y, x, y]); lv(rim, x, y, x, y); }
      }
      // mezzanines and catwalks: a deck a storey up (walk over it, and under it), a ladder to it, the walls beside it taller,
      // and up top something worth the climb. Foes can't climb ladders, so it is also somewhere to catch your breath.
      let mr = seeded(id + '/mez'); const MEZ = 16, deckCh = METAL.has(L.theme) ? 'm' : 'b', wallH = L.wallH || 10, mezz = {};
      const hasDoor = (i, side) => doorsOf[i].some(([dx, dy]) => side === 'w' ? dx === RM[i].x0 - 1 : side === 'e' ? dx === RM[i].x1 + 1 : side === 'n' ? dy === RM[i].y0 - 1 : dy === RM[i].y1 + 1);
      const doorRows = (i, x) => doorsOf[i].filter(([dx]) => dx === x).map(([, dy, , th]) => [dy, dy + th - 1]);
      const tall = (a0, b0, a1, b1) => ops.push(['ht', MEZ + wallH, a0, b0, a1, b1]);
      const ladder = (x, y, z) => ramp(z, z + MEZ, [x, y, x, y], 'n', 'ladder');
      const stash = (i, spots, z) => {                                                        // up top: a stash, a pot, sometimes a cabinet
        const r = mr(), [a, b] = spots[0];
        objs.push(Ch(id + '_mez' + nm(i), a, b, r < 0.25 ? 'drink' : 'coins:' + (20 + Math.floor(mr() * 5) * 5), { z: z + MEZ }));
        if (spots[1]) objs.push(P(mr() < 0.5 || deckCh === 'b' ? 'pot' : 'boxes', spots[1][0], spots[1][1], { z: z + MEZ }));
        if (spots[2] && deckCh === 'm' && mr() < 0.5) objs.push(P('cabinet', spots[2][0], spots[2][1], { z: z + MEZ }));
        objs.push(Lt(a, b, 26, L.lightCol || '#ffe0a0', { room: rid(i), z: z + MEZ }));
      };
      L.rooms.forEach((R, i) => {
        mr = seeded(id + '/mez' + nm(i));   // (each room rolls for itself: changing one room never reshuffles the others)
        if (fixed(R) || isBoss(i) || holes[i] || noFeat.has(i) || mr() > 0.5) return;
        const A = RM[i], { x0, y0, x1, y1, w, h } = A, z = rowZ[A.r], free = (r, m) => !hits(r, m).length;
        const under = (r, m) => !hits(r, m).some(o => !(o.k === 'prop' && UNDER.has(o.kind) && !o.act && !o.read && !o.relay && !o.hack));   // crates and pots can sit under a deck
        const ladderAt = (cands, y) => cands.find(x => free([x, y, x, y + 1], 0.9) && !nearDoor(i, x, y, 3));
        const kinds = deckCh === 'm' && w >= 17 ? ['catwalk', 'back', 'side'] : mr() < 0.5 ? ['back', 'side'] : ['side', 'back'];
        for (const kind of kinds) {
          if (kind === 'back') {                                                              // a balcony along the back wall
            const d = A.big2 ? 3 : 2, deck = [x0, y0, x1, y0 + d - 1];
            if (hasDoor(i, 'n') || !under(deck, 0.6)) continue;
            const lx = ladderAt([x0 + 2, x1 - 2, x0 + 4, x1 - 4, Math.floor((x0 + x1) / 2)], y0 + d); if (lx == null) continue;
            ops.push(['deck', z + MEZ, ...deck, deckCh]); ladder(lx, y0 + d, z);
            tall(x0 - 1, y0 - 1, x1 + 1, y0 - 1); tall(x0 - 1, y0, x0 - 1, y0 + d - 1); tall(x1 + 1, y0, x1 + 1, y0 + d - 1);
            const far = lx < (x0 + x1) / 2 ? [x1 - 1.5, x1 - 3.5, x1 - 6] : [x0 + 1, x0 + 3, x0 + 5.5];
            stash(i, far.map(x => [x, y0 + (d - 1) / 2 - 0.3]), z); mezz[i] = kind; break;
          }
          if (kind === 'side') {                                                              // a raised walkway down one side
            const d = w >= 19 ? 3 : 2, len = Math.min(h - 3, 5 + Math.floor(mr() * 3)), west = mr() < 0.5, sides = west ? ['w', 'e'] : ['e', 'w'];
            let done = false;
            for (const sd of sides) {
              const ax = sd === 'w' ? x0 : x1 - d + 1, deck = [ax, y0, ax + d - 1, y0 + len - 1], lx = sd === 'w' ? ax + d - 1 : ax;
              if (hasDoor(i, sd) || doorsOf[i].some(([dx, dy, tw]) => dy === y0 - 1 && dx + tw - 1 >= ax - 1 && dx <= ax + d) || !under(deck, 0.6) || ladderAt([lx], y0 + len) == null) continue;
              ops.push(['deck', z + MEZ, ...deck, deckCh]); ladder(lx, y0 + len, z);
              const wx = sd === 'w' ? x0 - 1 : x1 + 1; tall(wx, y0 - 1, wx, y0 + len - 1); tall(Math.min(wx, ax), y0 - 1, Math.max(wx, ax + d - 1), y0 - 1);
              const cx = ax + (d - 1) / 2; stash(i, [[cx, y0 + 0.6], [cx, y0 + 2.6], [cx, y0 + 4.4]], z); mezz[i] = kind; done = true; break;
            }
            if (done) break;
            continue;
          }
          // a catwalk right across the room, a ladder at each end
          const sideRows = doorRows(i, x0 - 1).concat(doorRows(i, x1 + 1));
          const cy = [y0 + 1, y0 + 2, y0 + 3].find(c => !sideRows.some(([a, b]) => b >= c - 1 && a <= c + 3)); if (cy == null) continue;
          const deck = [x0, cy, x1, cy + 1]; if (!under(deck, 0.6) || ladderAt([x0 + 1], cy + 2) == null || ladderAt([x1 - 1], cy + 2) == null) continue;
          ops.push(['deck', z + MEZ, ...deck, 'm']); ladder(x0 + 1, cy + 2, z); ladder(x1 - 1, cy + 2, z);
          tall(x0 - 1, cy, x0 - 1, cy + 1); tall(x1 + 1, cy, x1 + 1, cy + 1);
          const mx = (x0 + x1) / 2; stash(i, [[mx, cy + 0.4], [mx - 3, cy + 0.4], [mx + 3, cy + 0.4]], z); mezz[i] = kind; break;
        }
      });
      // rooms: a gallery along the back wall (not where a doorway comes in from the north), a raised corner, or a dais in the middle
      L.rooms.forEach((R, i) => {
        hr = seeded(id + '/heights' + nm(i));
        if (fixed(R) || mezz[i] || holes[i] || noFeat.has(i) || R.npc || (R.npcs && R.npcs.length)) return;   // (people standing about: keep the floor flat round them)
        const A = RM[i], { x0, y0, w, h } = A, z = rowZ[A.r], nd = northDoors(i).map(([dx, dy]) => [dx, dy, dx + 1, dy]), roll = hr(), big2 = A.big2, cx = Math.floor(w / 2), md = Math.floor((h - 1) / 2);
        const clearOf = (...rs) => rs.every(q => !doorsOf[i].some(([dx, dy, tw, th]) => overlap(q, [dx, dy, dx + tw - 1, dy + th - 1], 2)));
        for (const kind of roll < 0.24 ? ['gallery', 'corner', 'dais'] : roll < 0.46 ? ['dais', 'corner', 'gallery'] : roll < 0.68 ? ['corner', 'gallery', 'pit'] : roll < 0.86 ? ['pit', 'dais', 'corner'] : []) {
          if (kind === 'gallery') {
            if (nd.length) continue;
            const gd = big2 ? 4 : 2, sc = x0 + (hr() < 0.5 ? cx - (big2 ? 6 : 3) : cx + (big2 ? 4 : 1)), gr = [x0, y0, x0 + w - 1, y0 + gd - 1], st = [sc, y0 + gd, sc + 1, y0 + gd + 1];
            if (edgy(gr).length || flight(st, 'y') || !clearOf(st)) continue;
            lv(Math.max(ZB[(y0 - 1) * Wd + x0], z + UP), x0, y0 - 1, x0 + w - 1, y0 - 1);      // the wall behind it rises with it
            lv(z + UP, x0 - 1, y0, x0 + w, y0 + gd - 1); ramp(z, z + UP, st, 'n'); break;
          }
          if (kind === 'corner') {                                                                   // a raised corner, steps down its front
            const gd = big2 ? 4 : 2, cw = big2 ? 8 : 5, west = hr() < 0.5, ax = west ? x0 : x0 + w - cw, cr = [ax, y0, ax + cw - 1, y0 + gd - 1];
            const sx = west ? ax + cw - 3 : ax + 1, st = [sx, y0 + gd, sx + 1, y0 + gd + 1];
            if (edgy(cr).length || flight(st, 'y') || !clearOf(st) || nd.some(d => overlap(cr, d, 2))) continue;
            lv(Math.max(ZB[(y0 - 1) * Wd + ax], z + UP), ax, y0 - 1, ax + cw - 1, y0 - 1);
            lv(z + UP, west ? x0 - 1 : ax, y0, west ? ax + cw - 1 : x0 + w, y0 + gd - 1); ramp(z, z + UP, st, 'n'); break;
          }
          // a dais in the middle (steps up from the west and east), or on an upper floor a pit (steps down)
          const dz = kind === 'pit' ? -UP : UP; if (kind === 'pit' && z < UP) continue;
          const hw = big2 ? 3 : 2, dr = [x0 + cx - hw, y0 + md - (big2 ? 2 : 1), x0 + cx + hw - 1, y0 + md + (big2 ? 3 : 2)];
          const sw = [dr[0] - 2, y0 + md, dr[0] - 1, y0 + md + 1], se = [dr[2] + 1, y0 + md, dr[2] + 2, y0 + md + 1];
          if (edgy(dr).length || flight(sw, 'x') || flight(se, 'x') || !clearOf(dr, sw, se)) continue;
          lv(z + dz, dr[0], dr[1], dr[2], dr[3]); ramp(z, z + dz, sw, 'e'); ramp(z, z + dz, se, 'w'); break;
        }
      });
      if (ops.length) {
        paint.push(...ops);
        for (const o of objs) if (o.k === 'foe' && o.x != null) for (const sr of stairs)             // nobody waits on the stairs
          if (o.x + 0.5 > sr[0] - 0.4 && o.x + 0.5 < sr[2] + 1.4 && o.y + 0.5 > sr[1] - 0.4 && o.y + 0.5 < sr[3] + 1.4) o.x = o.x + 0.5 < (sr[0] + sr[2] + 1) / 2 ? sr[0] - 1.7 : sr[2] + 1.7;
        for (const o of objs) if (o.k === 'exit' && o.walk === false && o.z == null && o.y >= 1) o.z = ZB[(Math.floor(o.y + 0.5) + 1) * Wd + Math.floor(o.x + 0.5)];   // a ladder on a wall: used from the floor in front of it
      }
    }
    rooms.sort((a, b) => (a.spec != null ? a.spec : 1e3 + a.ord) - (b.spec != null ? b.spec : 1e3 + b.ord));   // (others find a room by its written number)
    D.maps[id] = Object.assign({ name: L.name, size: [Wd, Ht], theme: L.theme || 'archive', wallH: L.wallH || 10, dark: L.dark != null ? L.dark : 0.6, music: L.music || 'dungeon', paint, rooms, objs, peaceful: !!L.peaceful, swimRoute: swimAny },
      L.floorOf ? { floorOf: L.floorOf, floorLabel: L.floorLabel } : {});
    return plan;
  }

  // ---- growing a level. Its written rooms stay as written; between them it grows rooms of its own kind (furnished, with
  // some of the same people in them), and a big level gets a floor below (or above, in a tower) that the floor you are on
  // depends on: its doors are dead until you throw the breaker down there.
  const NAMES = {
    office: ['OPEN PLAN', 'FILING', 'COPY ROOM', 'MEETING ROOM 3', 'BREAK ROOM', 'HOT DESKS', 'RECORDS', 'FACILITIES', 'THE QUIET FLOOR', 'ACCOUNTS'],
    factory: ['LINE TWO', 'LOADING BAY', 'STORES', 'BOILER ROOM', 'QUALITY CONTROL', 'PACKING', 'THE OLD LINE', 'MAINTENANCE'],
    lab: ['SAMPLE STORE', 'CLEAN ROOM', 'OBSERVATION', 'COLD ROOM', 'PREP ROOM', 'WASTE', 'ISOLATION'],
    military: ['ARMOURY', 'BARRACKS', 'MESS', 'BRIEFING', 'SIGNALS', 'STORES', 'GUARDROOM'],
    ship: ['THE HOLD', 'GALLEY', 'BUNKS', 'ENGINE ROOM', 'CHART ROOM', 'LOWER DECK', 'BILGE'],
    ritual: ['VESTRY', 'CRYPT', 'OSSUARY', 'CHAPTER HOUSE', 'THE QUIET ROOM', 'ANTECHAMBER', 'THE CELLS'],
    hotel: ['LINEN ROOM', 'SERVICE CORRIDOR', 'SUITE 12', 'LAUNDRY', 'THE BALLROOM', 'KITCHENS', 'LOST LUGGAGE'],
    manor: ['GUN ROOM', 'LIBRARY', 'SCULLERY', 'THE LONG GALLERY', 'SERVANTS\' HALL', 'WINE CELLAR', 'NURSERY WING'],
    station: ['TAPE STORE', 'EDIT SUITE', 'GREEN ROOM', 'TRANSMITTER ROOM', 'ARCHIVE', 'STUDIO C'],
    hospital: ['WARD 4', 'DISPENSARY', 'RECORDS', 'THE COLD ROOM', 'WAITING ROOM', 'SLUICE'],
    nest: ['THE BURROW', 'EGG CHAMBER', 'THE MIDDEN', 'FEEDING ROOM', 'THE DEEP'],
    buried: ['THE STREET BELOW', 'A DROWNED HALL', 'THE COLONNADE', 'MUD CHAMBER', 'THE ARCHES'],
    pyramid: ['A SIDE CHAMBER', 'THE GALLERY', 'THE PIT', 'A FALSE TOMB', 'THE SHAFT'],
    atlantis: ['A DROWNED HALL', 'THE COLONNADE', 'THE OYSTER ROOM', 'THE TIDE STAIR'],
    calm: ['WELLNESS SUITE', 'THE QUIET ROOM', 'INTAKE', 'MOOD BOARD', 'BREATHING SPACE'],
    bureau: ['LISTENING ROOM', 'TAPE LIBRARY', 'INTERVIEW 2', 'THE DUTY OFFICE', 'REDACTION'],
    _: ['STOREROOM', 'ANTEROOM', 'WORKSHOP', 'THE OLD WING', 'SIDE HALL', 'CLOAKROOM', 'A LONG ROOM', 'THE ANNEXE', 'UTILITY', 'THE BACK ROOM'],
  };
  const READ_KIT = { office: ['cubicle', 'plant', 'bookshelf'], exec: ['bookshelf', 'plant'], state: ['bookshelf', 'plant'], library: ['bookshelf'], archive: ['bookshelf'], manor: ['bookshelf', 'plant'],
    lodge: ['bookshelf'], studio: ['tapeshelf'], station: ['tapeshelf'], calm: ['cubicle', 'plant'], bureau: ['cubicle', 'tapeshelf'], hospital: ['plant'], hotel: ['plant', 'bookshelf'], post: ['bookshelf'], timelab: ['bookshelf'] };
  // not everyone down here wants a fight: somebody hiding in a quiet room, who tells you what they know about the place
  const WHO = {
    clerk: ['A CLERK', ['I work here. Worked. Nobody has told me to stop, so I come in.', 'I hid in here when the alarms started. That was a while ago.',
      'I file things. I do not read them. I read one once. Now I file things.', 'There is a form for leaving. It has to be signed by somebody who has left.',
      'My job is to stamp RECEIVED on things. Yesterday I stamped a man. He did not seem to mind. That is what worries me.',
      'Everything that happens here happens in triplicate. Even the bad things. Especially the bad things.', 'I have had the same lunch every day for nine years. I do not remember choosing it.']],
    intern: ['AN INTERN', ['It is my first week. I think it has been my first week for a long time.', 'They said there would be training. This is the training, I think.',
      'It is unpaid, but I am getting exposure. Mostly to whatever is in the vents.', 'My supervisor has not blinked since Tuesday. Is that a promotion thing?',
      'They gave me a lanyard that says VISITOR. I have worked here for eight months.', 'This is going to look so good on my CV. If they ever give me back my name.',
      'I made the coffee wrong on my first day, so I am not allowed upstairs. The ones who make it right go up. They do not come down.']],
    tech: ['A TECHNICIAN', ['I keep the lights on. Some of them should not be on.', 'I fix things down here. Nobody asks what the things are for.',
      'I turned it off and on again. It is still on. It was never off. I do not think it has an off.', 'There is a ticket open for the noise in the walls. Opened 1979. Priority: do not.',
      'Every machine here has a sticker: IF THIS BEEPS, LEAVE. Nothing has beeped. I check every hour. I am very tired.',
      'I asked what the big one in the basement does. They gave me a pay rise. I stopped asking.', 'The server room is warm. Not machine warm. Person warm.']],
    librarian: ['A LIBRARIAN', ['Everything ever filed here is still here. Even the people who filed it.', 'Shh. Not for me. For them.',
      'There is a book in the back with every name in the city in it. Some are crossed out, in a hand I know.', 'Overdue fines here are not paid in money.']],
    butler: ['THE BUTLER', ['The family is not receiving. They never were.', 'I was told to keep the house. I was not told from what.',
      'The master dines at eight. He has dined at eight for two hundred years. He has never once finished the soup.', 'Tea? It is always time for tea. I have not been allowed to stop serving it since 1962.']],
    preacher: ['A PREACHER', ['I came down to pray for them. Now I pray they do not notice me.', 'There is a hymn they sing down here. I will not teach it to you.',
      'I said grace in here once. Something said it back.', 'Every faith I know has a story about a place under the ground. They all got the address slightly wrong. It is here.',
      'I brought holy water. It is still in the bottle. I am saving it for when I am sure.']],
    ranger: ['A RANGER', ['I followed the tracks in. The tracks kept going.', 'I have a map of this place. It is wrong in a different way every time I look.',
      'Footprints going in. None coming out. Mine included, technically.', 'Saw a bear down here. It had a lanyard on. I did not ask, and it did not tell.']],
    tourist: ['A LOST VISITOR', ['I came in out of the rain. I have been trying to leave for two days.', 'Is this still part of the tour? Nobody is answering the number on the ticket.',
      'I was looking for the toilets. I have found four secret rooms and a man in a robe. Still no toilets.', 'The gift shop is the only door that opens. I have bought eleven fridge magnets.',
      'I asked a guard for directions. He hissed at me. I think it was directions.', 'My wife is on the coach. The coach left in March. I am going to be in so much trouble.',
      'The sign said NO ENTRY. I thought it meant no entry FEE. I was so pleased.']],
  };
  // the janitor is always the same man. Brightway Facilities has the contract for every secret building in the city,
  // and he keeps finding you in them: each one you talk to picks up where the last left off (jan_1 .. jan_8)
  const JANITOR = [
    ['Mind the floor. I just did the floor.', 'Nobody looks at the janitor. That is how I have seen everything. Mostly floors. But also everything.'],
    ['You again. You were in the other one. The one with the robes.', 'Same contractor. Brightway Facilities. We do all of them: the Bureau, the Lodge, the lizards. Evil is very hard on a floor.'],
    ['Are you following me? I am on a rota. What is your excuse?', 'The lizards are the best clients. They shed, but they tip. The Bureau never tips. The Bureau signs for things.'],
    ['Let me guess. You are not here either.', 'Every secret in this city ends the same way. A big meeting about the end of the world, somebody spills coffee on the end of the world, and guess who gets the mop.'],
    ['I have the keys to every room but one. They would give me that one. I have seen what comes out of it. It is not my department.'],
    ['You have been in more secret bases than me this month. Do you want a job? Brightway pays in cash and silence.', 'Mostly silence.'],
    ['Brightway sent round a drawing of you. It is not a good likeness. They gave you a moustache.', 'I have pinned it up in the break room, next to the rota. You are on the rota now, by the way. Wednesdays.'],
    ['I put in for a transfer. Somewhere quiet. They offered me the Moon.', 'I said I am not going to the Moon. They said it is a forty-minute drive. That is all I am going to say about the Moon.'],
    ['Wipe your feet. I am not going to say it again.', '(He is going to say it again. In the next building.)'],
  ];
  const WHO_BY = { office: ['clerk', 'intern', 'janitor'], exec: ['clerk', 'intern'], state: ['clerk', 'janitor'], bureau: ['clerk', 'tech'], calm: ['intern', 'clerk'], post: ['clerk', 'janitor'],
    factory: ['tech', 'janitor'], military: ['tech', 'janitor'], station: ['tech', 'janitor'], lab: ['tech', 'intern'], timelab: ['tech'], sky: ['tech'], cloud: ['tech', 'janitor'], ship: ['tech', 'janitor'],
    studio: ['tech', 'intern'], hospital: ['janitor', 'clerk'], hotel: ['butler', 'janitor'], manor: ['butler', 'janitor'], library: ['librarian'], archive: ['librarian', 'clerk'], mall: ['janitor', 'tourist'],
    ritual: ['preacher'], lodge: ['preacher', 'butler'], temple33: ['preacher'], nest: ['ranger', 'tourist'], buried: ['ranger', 'tourist'], pyramid: ['tourist', 'ranger'], atlantis: ['tourist', 'ranger'],
    cabin: ['ranger'], barn: ['ranger', 'tourist'] };
  // a quiet room: nobody to fight, somebody by the back wall (and what they sat on while they waited)
  function quietRoom(L, R, nid, r) {
    const [RW] = L.room || [14, 9], kinds = WHO_BY[L.theme] || ['janitor', 'tourist', 'clerk'], who = kinds[Math.floor(r() * kinds.length)], side = r() < 0.5 ? 0.24 : 0.68;
    R.foes = []; R.gate = 'open'; R.npc = [nid, who, RW * side, 1.7]; R.props = (R.props || []).filter(([, x, y]) => Math.hypot(x - RW * side, y - 1.7) > 3).concat([[NATURAL.has(L.theme) ? 'campfire' : 'cot', RW * side + 2.2, 1.6]]);
    R._who = who; return R;
  }
  // what they tell you, from what is actually in the place
  function talk(nid, who, tips) {
    const t = tips.slice(0, 3), n = JANITOR.length - 1;
    if (who === 'janitor' || !WHO[who]) {   // the newest meeting first: the node for jan_k says line k+1 and moves the count on
      const met = 'met_' + nid;   // the same janitor twice doesn't move the gag on
      D.scripts[nid] = [{ who: 'THE JANITOR', if: { flag: met }, say: ['Still here. Still mopping. The floor does not care what they do upstairs.'].concat(t) }].concat(
        JANITOR.map((say, k) => ({ who: 'THE JANITOR', if: k ? { flag: 'jan_' + k } : undefined, say: say.concat(t), do: { set: k < n ? [met, 'jan_' + (k + 1)] : [met] } })).reverse());
      return;
    }
    const W = WHO[who], r = seeded(nid + '/talk');
    D.scripts[nid] = [{ who: W[0], say: [W[1][Math.floor(r() * W[1].length)]].concat(t) }];
  }
  const NATURAL = new Set(['nest', 'buried', 'pyramid', 'atlantis', 'cabin', 'barn', 'ritual', 'temple33', 'lodge', 'cloud']);
  // what a grown room is for, beyond a fight: weighted by the kind of place (cameras where there is wiring, statues to push
  // where there is rock), never the same twice in a row, never an empty room with nothing in it
  const KINDS = {
    metal: [['brawl', 20], ['pillars', 9], ['aisles', 9], ['cams', 11], ['plate', 8], ['twins', 5], ['code', 9], ['levers', 6], ['wires', 8], ['hack', 8], ['safe', 5], ['sensors', 4], ['dark', 6]],
    natural: [['brawl', 28], ['pillars', 18], ['plate', 16], ['twins', 8], ['levers', 12], ['dark', 14]],
    other: [['brawl', 24], ['pillars', 12], ['aisles', 8], ['plate', 10], ['twins', 6], ['code', 9], ['levers', 8], ['wires', 5], ['hack', 5], ['safe', 7], ['dark', 10]],
  };
  // what a room is furnished with, by the kind of place (floor pieces no wider than two tiles; things for the back wall)
  const FURN = {
    prison: ['cot', 'bench', 'cabinet', 'boxes', 'cot'],
    office: ['desk2', 'cubicle', 'copier', 'watercooler', 'plant', 'cabinet', 'bookshelf', 'monitor'], exec: ['deskexec', 'bookshelf', 'plant', 'couch', 'sidetable', 'globe'],
    state: ['deskexec', 'bookshelf', 'plant', 'cabinet', 'globe'], bureau: ['desk2', 'cabinet', 'cabinet', 'server', 'copier', 'boxes'], calm: ['desk2', 'monitor', 'plant', 'watercooler', 'cubicle'],
    post: ['sorting', 'letterpile', 'boxes', 'cabinet'], hospital: ['gurney', 'dripstand', 'cabinet', 'plant', 'sidetable'], archive: ['bookshelf', 'cabinet', 'microfiche', 'readtable', 'catalog'],
    library: ['bookshelf', 'readtable', 'catalog', 'globe'], lab: ['server', 'cabinet', 'monitor', 'terrarium', 'desk2'], timelab: ['server', 'monitor', 'cabinet', 'desk2'],
    manor: ['bookshelf', 'couch', 'piano', 'sidetable', 'globe', 'plant'], hotel: ['couch', 'plant', 'sidetable', 'tv', 'lamp'], lodge: ['bookshelf', 'candles', 'sidetable', 'plant'],
    factory: ['crate', 'barrel', 'rack', 'boxes', 'vat', 'sacks'], military: ['crate', 'ammocrate', 'rack', 'boxes', 'barrel'], station: ['monitor', 'studiolight', 'rack', 'boxes', 'desk2'],
    ship: ['crate', 'barrel', 'fishcrate', 'boxes'], studio: ['studiolight', 'studiocam', 'rack', 'boxes'], mall: ['mannequin2', 'displaycase', 'boxes', 'plant'],
    sky: ['boxes', 'rack', 'crate'], cloud: ['boxes', 'rack', 'crate'], bunker: ['cot', 'crate', 'rack', 'boxes'], hollow: ['stone', 'pot'], nest: ['stone', 'pot'], buried: ['stone', 'pot', 'crate'],
    pyramid: ['pot', 'stone'], atlantis: ['pot', 'stone'], temple33: ['candles', 'pot'], ritual: ['candles', 'pot'], cabin: ['crate', 'barrel', 'sidetable'], barn: ['crate', 'barrel', 'sacks'],
    _: ['boxes', 'crate', 'barrel', 'plant', 'cabinet'],
  };
  const RUGS = { office: ['#34445e', '#8aa0c0'], exec: ['#6a1a24', '#c8a850'], state: ['#2a3a5a', '#c8a850'], hotel: ['#5a2030', '#d8b878'], manor: ['#4a2a5a', '#c8a850'],
    library: ['#2a4a3a', '#c8b078'], lodge: ['#4a1a1a', '#c8a850'], calm: ['#5a7a8a', '#e0f0f0'], bureau: ['#4a4a40', '#a0a090'], archive: ['#4a3a2a', '#b09a70'], hospital: ['#4a6a6a', '#d0e8e8'] };
  const CLUTTER = { prison: ['papers', 'bottle', 'papers'], office: ['papers', 'papers', 'papers', 'papers', 'papers', 'cat'], exec: ['papers', 'papers', 'papers', 'cat'], bureau: ['papers', 'papers'], archive: ['papers', 'papers'], library: ['papers'], state: ['papers'], calm: ['papers'],
    post: ['papers', 'papers'], hotel: ['bottle', 'bottle', 'bottle', 'cat'], manor: ['candles', 'candles', 'candles', 'cat'], lodge: ['candles', 'candles'], temple33: ['candles'], ritual: ['candles', 'candles'], pyramid: ['candles'],
    factory: ['bottle', 'papers'], military: ['bottle', 'papers'], station: ['papers', 'bottle'], ship: ['bottle'], hospital: ['papers'], lab: ['papers', 'bottle'], _: ['papers', 'bottle'] };
  const WALLDECO = {
    prison: ['clock', 'poster', 'wallnotes', 'corkboard'],
    office: ['clock', 'poster', 'calendar', 'corkboard', 'window', 'wallnotes'], exec: ['portrait', 'clock', 'window', 'photo'], state: ['portrait', 'clock', 'window'], bureau: ['clock', 'calendar', 'corkboard', 'mapboard'],
    calm: ['poster', 'clock', 'window'], post: ['clock', 'calendar', 'poster'], hospital: ['clock', 'poster', 'window', 'chalkboard'], archive: ['clock', 'calendar', 'mapboard'], library: ['clock', 'portrait', 'poster'],
    lab: ['chalkboard', 'clock', 'wallnotes'], timelab: ['clock', 'clock', 'chalkboard'], manor: ['portrait', 'portrait', 'clock', 'window'], hotel: ['portrait', 'window', 'clock'], lodge: ['portrait', 'clock'],
    station: ['clock', 'poster', 'calendar'], studio: ['poster', 'clock'], mall: ['poster', 'clock'],
    _: ['clock', 'poster', 'calendar', 'window'],
  };
  const TRAPS = { natural: ['spikes', 'snares', 'tripwire', 'spikes'], metal: ['lasers', 'flames', 'lasers', 'tripwire'], other: ['snares', 'flames', 'tripwire', 'spikes'] };
  const SAFE_JUNK = ['a photograph of the safe.', 'a second, smaller safe. It is empty.', 'one glove.', 'a note: "IOU. YOU KNOW WHO."', 'somebody\'s teeth, in a bag, labelled.', 'a key to a different safe.', 'a staff handbook nobody has opened.', 'a sandwich from 1999. You leave the sandwich.'];
  // a lever room's plaque: the order, said straight or as a small riddle (levers 0, 1, 2 are LEFT, MIDDLE, RIGHT)
  const LEVER_NAMES = ['LEFT', 'MIDDLE', 'RIGHT'];
  function leverPlaque(o, r) {
    const [a, b, c] = o.map(k => LEVER_NAMES[k]), v = Math.floor(r() * 4);
    const first = v === 0 ? '"' + a + ' FIRST. THEN ' + b + '. ' + c + ' LAST."' : v === 1 ? '"THE ' + c + ' LEVER IS ALWAYS LAST. THE ' + a + ' ONE IS NEVER SECOND."' : v === 2 ? '"BEGIN WITH THE ' + a + '. END WITH THE ' + c + '. THE OTHER ONE KNOWS ITS PLACE."' : '"NEVER START WITH THE ' + b + ' OR THE ' + c + '. NEVER FINISH ON THE ' + b + '."';
    return { style: 'plaque', title: 'A PLAQUE BY THE LEVERS', pages: [first, ['A wrong pull puts them all back. Somebody has scratched a tally of wrong pulls underneath. It is a long tally.', 'Underneath, in pen: "it is not a trick. it is just the order."', 'The brass is worn where a thumb has rested on it, thinking.'][Math.floor(r() * 3)]] };
  }
  const CODE_JOKES = ['"Do NOT write the door code down." Underlined three times, on the note with the door code on it.', '"Changed it again. Nobody tell Gary."', '"Same as the old code, backwards. The old code was the same backwards."',
    '"They can read lips. They cannot read my handwriting."', '"If you are reading this you are not supposed to be in here. Hello."', '"Code is my birthday. You do not know my birthday. Good."'];
  function giveKinds(L, rooms, seed) {
    const mapId = seed.replace(/\/kind$/, ''), r = seeded(seed), table = (NATURAL.has(L.theme) ? KINDS.natural : METAL.has(L.theme) ? KINDS.metal : KINDS.other).filter(([k]) => !(L.peaceful && k === 'cams'));
    const total = table.reduce((a, [, w]) => a + w, 0), roll = () => { let v = r() * total; for (const [k, w] of table) { v -= w; if (v < 0) return k; } return table[0][0]; };
    let last = null;
    for (const R of rooms) {
      if ((!R._gen && !R.kind) || R._quiet || R._power || R._breaker) continue;
      R.foes = R.foes || [];
      let k = R.kind || roll(); if (!R.kind) for (let t = 0; t < 4 && ((k === last && k !== 'brawl') || (k === 'brawl' && !R.foes.length)); t++) k = roll();   // (a written room can say what it is: kind: 'hack')
      if (k === 'brawl' && !R.foes.length) k = 'pillars';
      R._kind = k; last = k;
      if (k === 'cams') { R.foes = []; R.gate = 'open'; }
      else if (k === 'plate' || k === 'code' || k === 'twins' || k === 'wires' || k === 'hack' || k === 'sensors') { R.foes = R.foes.slice(0, 2); R.gate = k; }
      else if (k === 'levers') { const o = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]][Math.floor(r() * 6)], pq = mapId + '_lvp' + R._nm; R.foes = R.foes.slice(0, 2); R.gate = 'levers'; R.levers = { order: o, plaque: pq }; D.reads[pq] = leverPlaque(o, r); }
      else if (k === 'dark') { R.needLight = true; R.dark = 0.95; }
    }
  }
  // one room grown for a level: furnished for the kind of place it is, sometimes with a few of the level's own people in it
  function grownRoom(L, r, k, pool, used, peaceful) {
    const [RW, RH] = L.room || [14, 9], big = RW !== 14 || RH !== 9, names = (L.names || NAMES[L.theme] || []).concat(NAMES._).filter(x => !used.has(x));   // (L.names: a level's own names for its grown rooms)
    const name = names.length ? names[Math.floor(r() * Math.min(names.length, 8))] : 'A ROOM'; used.add(name);
    const nf = peaceful || !pool.length || r() < 0.22 ? 0 : 1 + Math.floor(r() * (big ? 4 : 3)), foes = [];
    for (let j = 0; j < nf; j++) foes.push(pool[Math.floor(r() * pool.length)]);
    const kit = SIDE_KIT[L.theme] || ['boxes', 'cabinet', 'crate'], reads = READ_KIT[L.theme] || [];
    const slots = (big ? [[0.1, 0.12], [0.9, 0.12], [0.1, 0.86], [0.9, 0.86], [0.5, 0.1], [0.3, 0.86]] : [[0.1, 0.13], [0.83, 0.13], [0.1, 0.78], [0.83, 0.78], [0.46, 0.11]]).map(([u, v]) => [u * RW, v * RH]);
    const props = [];
    for (let j = 0, m = 2 + Math.floor(r() * 2); j < m && slots.length; j++) { const [x, y] = slots.splice(Math.floor(r() * slots.length), 1)[0]; props.push([j === 0 && reads.length ? reads[Math.floor(r() * reads.length)] : kit[Math.floor(r() * kit.length)], x, y]); }
    return { name, foes, gate: nf ? 'clear' : 'open', props, _gen: true, _nm: 'x' + k };
  }
  D.buildLevel = function (L) {
    const id = L.id, r = seeded(id + '/grow'), CF = (root.CONFIG && root.CONFIG.foes) || {}, used = new Set(L.rooms.map(R => R.name));
    // who lives here: the level's own people (no bosses, nobody who only works here: the autopilot can't clear a room of colleagues)
    const pool = []; for (const R of L.rooms) for (const t of R.foes || []) { const ty = Array.isArray(t) ? t[0] : t, F = CF[ty]; if (F && !F.boss && !F.calm && F.ai !== 'relay' && F.ai !== 'phantom' && !F.water) pool.push(ty); }
    // the walk: the written rooms, with grown ones between them (not between the last room and the boss: that stays as written)
    const n0 = L.rooms.length, gaps = Math.max(1, n0 - (L.boss ? 2 : 1)), want = L.grow != null ? L.grow : Math.max(4, Math.min(9, 13 - n0)), path = [];   // (L.grow: how many rooms to add between the written ones)
    let k = 0;
    L.rooms.forEach((R, i) => {
      if (i === 0 && n0 - (L.boss ? 2 : 1) <= 0) for (let j = 0; j < want; j++) path.push(grownRoom(L, r, k++, pool, used, L.peaceful));
      path.push(Object.assign({}, R, { _spec: i, _nm: String(i) }));
      if (i < n0 - (L.boss ? 2 : 1)) { const m = Math.floor(want / gaps) + (r() < (want % gaps) / gaps ? 1 : 0); for (let j = 0; j < m; j++) path.push(grownRoom(L, r, k++, pool, used, L.peaceful)); }
    });
    const tower = TOWER_LEVELS.has(id), cols = L.cols >= 5 ? path.length : Math.max(L.cols || 3, Math.min(5, Math.round(Math.sqrt(path.length * 1.3))));
    // a floor below (a tower: the floors above) for any level with room for one: its breaker opens a dead door up here
    const deep = !L.noFloor && path.length >= 8, fid = id + '_b1', natural = NATURAL.has(L.theme), label = tower ? 'UPPER FLOORS' : natural ? 'THE DEEP' : 'B1';
    let power = null, fplan = [], ftalkers = [];
    if (deep) {
      const pw = path.findIndex((R, i) => R._gen && i >= Math.floor(path.length * 0.4) && i < path.length - (L.boss ? 3 : 2));
      if (pw >= 0) {
        path[pw]._power = true;
        power = { floor: fid, flag: id + '_power', stairs: id + '_down', back: 'from_b1', look: natural ? 'gate' : 'secure', label: tower ? 'GO UP' : 'GO DOWN', note: id + '_powernote',
          noteTitle: natural ? 'SCRATCHED BY THE GATE' : 'POWER FAILURE', noteText: natural ? '"THE WINCH IS BELOW. THE GATE WILL NOT LIFT ITSELF."' : 'THE DOORS PAST THIS POINT ARE ON THE BACKUP CIRCUIT. RESET THE BREAKERS ' + (tower ? 'UPSTAIRS' : 'DOWNSTAIRS') + ' (' + label + ').' };
        const fr = seeded(fid + '/grow'), fused = new Set(used), frooms = [], nf = 5 + Math.floor(fr() * 3);   // (a floor below is an errand, not a second level)
        for (let j = 0; j < nf; j++) frooms.push(grownRoom(L, fr, j, pool, fused, L.peaceful));
        { const j = Math.floor(nf / 2); ftalkers.push({ R: quietRoom(L, frooms[j], fid + '_npc0', fr) }); }
        frooms[nf - 1] = Object.assign(frooms[nf - 1], { name: natural ? 'THE WINCH' : 'BREAKER ROOM', gate: 'open', _breaker: { id: fid + '_breaker', flag: power.flag, kind: natural ? 'lever' : 'panel',
          say: natural ? ['An old winch, its chain running up through the rock.', 'You lean on it until something far above gives way. A gate lifts.'] : ['A breaker panel. Every switch has been pushed to OFF, by hand, recently.', 'You push them all back up. Somewhere above you, a door shudders and opens.'],
          after: natural ? 'The winch is wound tight. The gate above stays up.' : 'The breakers are on. Upstairs is humming again.' } });
        giveKinds(L, frooms, fid + '/kind');
        fplan = layFloor(Object.assign({}, L, { id: fid, name: L.name + ': ' + label, rooms: frooms, cols: Math.min(4, Math.max(3, Math.round(Math.sqrt(nf * 1.3)))), boss: null, reward: null, relay: false, hyp: null,
          back: { map: id, at: power.back }, tower, floorOf: id, floorLabel: label, power: null, entry: null }));
      }
    }
    // somebody hiding up here (one early, one late), not in the room with the stairs
    const tr = seeded(id + '/talk'), talkers = [];
    for (const frac of [0.15, 0.6]) { const j = path.findIndex((R, i) => R._gen && !R._power && !R._quiet && i >= Math.floor(path.length * frac)); if (j >= 0) { path[j]._quiet = true; talkers.push({ R: quietRoom(L, path[j], id + '_npc' + talkers.length, tr), at: 'main', late: frac > 0.5 }); } }
    giveKinds(L, path, id + '/kind');
    const plan = layFloor(Object.assign({}, L, { rooms: path, cols, tower, power }));
    // what they know: how this place locks, who carries the keycard, where the power is, how to get out of trouble, who is at the end
    {
      const M = D.maps[id], FM = D.maps[fid], has = (map, f) => !!map && (map.objs.some(f) || false), deck = map => !!map && map.paint.some(op => op[0] === 'deck');
      const bossName = L.boss && CF[L.boss[0]] ? CF[L.boss[0]].name : null, pw = path.findIndex(R => R._power), below = tower ? 'upstairs' : NATURAL.has(L.theme) ? 'further down' : 'downstairs';
      const tips = {
        lock: has(M, o => o.kind === 'alarmbox') ? 'The doors seal the second they see you. There is a red box by every one of those doors: three good hits and it dies, and the door gives up.' : null,
        key: has(M, o => o.k === 'chest' && o.card) ? 'One of them always carries the keycard. The one who hits hardest. Take it off them.' : null,
        power: power && pw >= 0 ? 'Past ' + path[pw + 1].name + ' the doors are dead. The power for this whole floor is ' + below + '. There are stairs in ' + path[pw].name + '.' : null,
        climb: deck(M) || deck(FM) ? 'If it gets bad, climb. There are walkways up top. They do not do ladders. Never have.' : null,
        cave: has(M, o => o.read && /^cave_note/.test(o.read)) ? 'The floor is rotten in places: holes, with steps going down into the rock. People hide things down there.' : null,
        cut: has(M, o => /_cutdoor/.test(o.id || '')) ? 'There is a back stair, locked from the bottom. Once you have been down there it lets you back up.' : null,
        boss: bossName ? 'The one who runs this place waits in the last room. They call it ' + bossName + '. Do not let it corner you.' : null,
        relay: L.relay !== false ? 'Behind the last door something hums, all day, all night. Pull it out of the wall and the whole place goes quiet.' : null,
        breaker: 'The breakers are at the far end of this floor. Everything above runs off them. Somebody switched them all off by hand.',
      };
      const pickTips = keys => keys.map(k => tips[k]).filter(Boolean);
      for (const t of talkers) talk(t.R.npc[0], t.R._who, t.late ? pickTips(['boss', 'relay', 'climb', 'cut']) : pickTips(['lock', 'power', 'key', 'cave']));
      for (const t of ftalkers) talk(t.R.npc[0], t.R._who, pickTips(['breaker', 'cave', 'climb', 'lock']));
    }
    const sp = plan.findIndex(t => t.splice); if (sp >= 0) plan.splice(sp, 1, ...fplan);
    if (L.hyp) plan.push(Object.assign({ map: 'home', obj: 'board', done: { hyp: L.hyp } }, L.swimHome ? { swim: true } : {}));
    // the entrance in the world (a level under another level: place it from that level's rooms, which are not where they used to be)
    const E = L.entry, M = D.maps[E.map];
    if (E.building) { const b = E.building; M.paint.push(['B', b.x0, b.y0, b.x1, b.y1], ['D', E.x, E.y, E.x, E.y]); M.facades.push(Object.assign({ x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1 }, b.facade)); }
    if (E.paint) M.paint.push(...E.paint);
    M.objs.push(E.walk === false
      ? { k: 'exit', id: E.at, kind: E.kind || 'stairsdown', x: E.x, y: E.y, walk: false, to: id, at: 'door', needs: E.needs, deny: E.deny, label: E.label || 'ENTER' }
      : X(E.at, E.x, E.y, id, 'door', Object.assign({ tw: E.tw || 1, th: E.th || 1 }, E.needs ? { needs: E.needs, deny: E.deny } : {})),
      S(E.at, E.sx, E.sy, E.sdir || 'down'), ...(E.objs || []));
    D.places.push({ id, name: L.place || L.name, map: E.map, at: E.at, req: { flag: id + '_in' } });
    D.levels.push({ id, name: L.name, plan, kit: L.kit, done: L.done || (L.hyp ? (g => !!g.st.hyps[L.hyp]) : (g => !!g.st.flags[id + '_boss'])), secs: Math.max(L.secs || 600, 60 * (path.length + (deep ? 10 : 0)) + 240), peaceful: !!L.peaceful });
    return D.maps[id];
  };
  // ---- a whole floor below a place that was drawn by hand: stairs in one of its rooms, rooms grown for its kind of place,
  // some of its own people, something at the bottom worth the trip
  D.addFloor = function (host, o) {
    const M = D.maps[host], fid = host + '_deep', r = seeded(fid + '/grow'), used = new Set(), CF = (root.CONFIG && root.CONFIG.foes) || {};
    const pool = (o.pool || []).filter(t => CF[t] && !CF[t].boss && !CF[t].calm), L = { id: fid, theme: o.theme, room: [14, 9], dark: M.dark != null ? M.dark : 0.6, lightCol: o.lightCol, peaceful: !pool.length, music: M.music || 'dungeon' };
    const rooms = [], nf = o.rooms || 10;
    for (let j = 0; j < nf; j++) rooms.push(grownRoom(L, r, j, pool, used, L.peaceful));
    Object.assign(rooms[nf - 1], { name: o.last, gate: 'open', chest: ['coins:' + (o.coins || 60), 6.5, 2.4, true] });
    rooms[Math.floor(nf / 2)].chest = ['drink', 2.4, 6.6];
    { const R = quietRoom(L, rooms[2], fid + '_npc0', r); talk(fid + '_npc0', R._who, ['Nobody comes down here. That is why it is all still here.', 'Whatever they did upstairs, they practised it down here first.', 'At the bottom there is a room they forgot to empty. Take what is in it before they remember.']); }
    (D.floorPlans = D.floorPlans || {})[fid] = layFloor(Object.assign(L, { name: o.name, rooms, cols: 3, boss: null, reward: null, relay: false, back: { map: host, at: fid + '_up' }, tower: false, floorOf: host, floorLabel: o.label, power: null, entry: null }));
    const [x, y] = o.at;
    M.objs.push({ k: 'exit', id: fid + '_stairs', kind: 'stairsdown', x, y, walk: false, to: fid, at: 'door', label: 'GO DOWN' }, { k: 'spawn', id: fid + '_up', x, y: y + 1.7, dir: 'down' });
  };
  D.addFloor('station', { at: [11, 27], theme: 'station', label: 'B2', name: 'WAVE 9: THE SUB-BASEMENT', last: 'THE OLD TRANSMITTER', pool: ['suit', 'guard', 'rat', 'tvhead'], coins: 60 });
  D.addFloor('archives', { at: [8, 4], theme: 'archive', label: 'B2', name: 'THE DEEP STACKS', last: 'THE SEALED STACK', pool: ['rat', 'suit', 'tvhead', 'guard'], coins: 70 });
  D.addFloor('lodge', { at: [17, 15], theme: 'lodge', label: 'BELOW', name: 'THE UNDERLODGE', last: 'THE FIRST LODGE ROOM', pool: [], coins: 50 });
  D.addFloor('bunker', { at: [2, 5], theme: 'military', label: 'LEVEL 2', name: 'NOT A BUNKER: LEVEL 2', last: 'THE ROOM THAT IS NOT THERE', pool: ['rat', 'tvhead'], coins: 60 });
  D.addFloor('mall', { at: [9, 15], theme: 'mall', label: 'SERVICE LEVEL', name: 'THE DEAD MALL: SERVICE LEVEL', last: 'THE LOADING DOCK', pool: ['mannequin', 'rat', 'tvhead', 'guard'], coins: 70 });
  D.addFloor('pyramid', { at: [21, 30], theme: 'pyramid', label: 'BELOW', name: 'THE LOWER CHAMBERS', last: 'THE CHAMBER UNDER THE CHAMBER', pool: ['scarab', 'mummy'], coins: 80 });
})(typeof window !== 'undefined' ? window : globalThis);
