// ============================================================================
// THE RABBIT HOLE: the level builder. A level is a short list of rooms; the builder lays them out
// in a snake (3 per row), cuts the doorways, places foes, props, readables, puzzles, the boss and
// the rewards, wires the entrance into the world, and writes the autopilot's plan for it.
// Every built level is registered in D.levels, and tools/sim.js proves each one can be finished.
//
// Room spec: { name, floor, dark, light, foes: [types], gate, swim, gas, props: [[kind, rx, ry, o]],
//   walls: [[kind, rx, o]], clue: [kind, rx, ry, clueId, lines], chest: [give, rx, ry, big], npc: [id, ch, rx, ry],
//   levers: { order: [..], plaque: readId } }
//   gate (how the way on opens): 'open' | 'clear' (beat the room) | 'key' (beat it: a key appears;
//   the next door is locked) | 'sensors' (flash three lenses) | 'levers' (pull in the right order)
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

  D.buildLevel = function (L) {
    const [RW, RH] = L.room || [14, 9], big = RW !== 14 || RH !== 9, mid = Math.floor((RH - 1) / 2), ch0 = Math.floor(RW / 2) - 2;
    const n = L.rooms.length, cols = Math.min(L.cols || 3, n), rows = Math.ceil(n / cols), id = L.id, rnd = seeded(id);
    const Wd = cols * (RW + 1) + 1, Ht = rows * (RH + 1) + 1;
    const pos = i => { const r = Math.floor(i / cols), c = r % 2 === 0 ? i % cols : cols - 1 - (i % cols); return { x0: 1 + c * (RW + 1), y0: 1 + r * (RH + 1), r, c }; };
    const rid = i => id + '_r' + i, clearF = i => id + '_c' + i, bossF = id + '_boss';
    const paint = [['fill', L.wall || '#']], rooms = [], objs = [], plan = [], swimAny = L.rooms.some(r => r.swim);
    const task = t => plan.push(Object.assign({ map: id }, swimAny ? { swim: true } : {}, t));
    const p0 = pos(0), ymid = p0.y0 + mid;
    // the way in and out
    paint.push([L.rooms[0].floor || 'n', 0, ymid, 0, ymid + 1]);
    objs.push(S('door', 1.3, ymid + 0.5, 'right'), X('out', 0, ymid, L.entry.map, L.entry.at, { th: 2 }), Z(id + 'z', p0.x0, p0.y0, p0.x0 + RW - 1, p0.y0 + RH - 1, { set: id + '_in' }));
    plan.push(Object.assign({ map: id, room: rid(0), done: { flag: id + '_in' } }));
    L.rooms.forEach((R, i) => {
      const { x0, y0 } = pos(i), fl = R.floor || 'n', boss = i === n - 1 && L.boss;
      paint.push([fl, x0, y0, x0 + RW - 1, y0 + RH - 1]);
      if (R.swim) paint.push(['~', x0 + ch0, y0, x0 + ch0 + 3, y0 + RH - 1]);
      if (R.gas) paint.push(['G', x0 + ch0 - 1, y0, x0 + ch0 + 4, y0 + RH - 1]);
      (R.paint || []).forEach(([c, a0, b0, a1, b1]) => paint.push([c, x0 + a0, y0 + b0, x0 + a1, y0 + b1]));
      const hasFoes = (R.foes || []).length > 0 || boss;
      rooms.push(Object.assign({ id: rid(i), x0, y0, x1: x0 + RW - 1, y1: y0 + RH - 1, name: R.name, dark: R.dark != null ? R.dark : (L.dark != null ? L.dark : 0.6) },
        R.needLight ? { needLight: true } : {}, hasFoes && !boss ? { clear: clearF(i) } : {}, i === n - 2 || i === 0 ? { check: i === 0 ? 'door' : 'c' + i } : {}));
      if (i === n - 2) objs.push(S('c' + i, x0 + 1.4, y0 + mid + 0.5, 'right'));
      const base = big ? BIG_SPOTS.map(([u, v]) => [u * RW, v * RH]) : FOE_SPOTS, spots = R.swim ? base.filter(([rx]) => rx < ch0 - 0.5 || rx > ch0 + 4.5) : base;
      (R.foes || []).forEach((t, k) => {
        if (Array.isArray(t)) { const [type, rx, ry, o] = t; objs.push(Object.assign({ k: 'foe', type, x: x0 + rx, y: y0 + ry }, o)); return; }
        const [rx, ry] = spots[k % spots.length]; objs.push({ k: 'foe', type: t, x: x0 + rx + (k >= spots.length ? 0.6 : 0), y: y0 + ry });
      });
      (R.props || []).forEach(([kind, rx, ry, o]) => objs.push(P(kind, x0 + rx, y0 + ry, o)));
      (R.walls || []).forEach(([kind, rx, o]) => objs.push(W(kind, x0 + rx, y0 - 1, o)));
      for (const nn of (R.npc ? [R.npc] : []).concat(R.npcs || [])) objs.push({ k: 'npc', id: nn[0], ch: nn[1], dlg: nn[0], x: x0 + nn[2], y: y0 + nn[3], face: 'down' });
      if (!big) objs.push(Lt(x0 + 6.5, y0 + 4, R.light || 44, L.lightCol || '#ffe0a0', L.flicker ? { flicker: 1 } : {}));
      else for (const [u, v] of [[0.26, 0.3], [0.74, 0.3], [0.26, 0.74], [0.74, 0.74]]) objs.push(Lt(x0 + u * RW, y0 + v * RH, R.light || 58, L.lightCol || '#ffe0a0', L.flicker ? { flicker: 1 } : {}));
      // big rooms get furnished: scattered props along the walls, clear of the doorways and of what is already there
      if (big && !R.swim) {                                                            // (and two pots to smash for hearts, where there are fights)
        const taken = objs.filter(o => o.x >= x0 - 1 && o.x <= x0 + RW && o.y >= y0 - 1 && o.y <= y0 + RH).map(o => [o.x, o.y]);
        for (const [kind, cnt, o] of (R.scatter || L.scatter || []).concat(L.peaceful ? [] : [['pot', 2]])) {
          let put = 0;
          for (let tries = 0; put < cnt && tries < 80; tries++) {
            const side = Math.floor(rnd() * 4), u = 1.6 + rnd() * (RW - 4.2), v = 1.6 + rnd() * (RH - 4.2);
            const rx = side === 0 || side === 1 ? u : (side === 2 ? 1.6 + rnd() * 1.4 : RW - 3 + rnd() * 1.4), ry = side === 0 ? 1.4 + rnd() * 1.2 : side === 1 ? RH - 2.6 + rnd() * 1.2 : v;
            if (Math.abs(ry - mid) < 2.6 && (rx < 3.6 || rx > RW - 4.6)) continue;              // the doorways east and west
            if (Math.abs(rx - (RW / 2 - 0.5)) < 3 && (ry < 3 || ry > RH - 3.6)) continue;       // and north and south
            if (taken.some(([tx, ty]) => Math.hypot(tx - x0 - rx, ty - y0 - ry) < 3)) continue;
            objs.push(P(kind, x0 + rx, y0 + ry, o || {})); taken.push([x0 + rx, y0 + ry]); put++;
          }
        }
      }
      // in this room: fight, then clues and chests
      if (hasFoes && !boss && (R.gate === 'clear' || R.gate === 'key')) task({ room: rid(i), done: { flag: clearF(i) } });
      if (R.clue) { const [kind, rx, ry, clue, lines] = R.clue, sid = id + '_clue' + i; objs.push(P(kind, x0 + rx, y0 + ry, { id: sid, act: sid })); D.scripts[sid] = [{ if: { noClue: clue }, say: lines, do: { clue } }, { say: [lines[lines.length - 1]] }]; if (!boss) task({ obj: sid, done: { clue } }); }
      if (R.chest) { const [give, rx, ry, big] = R.chest, cid = id + '_chest' + i; objs.push(Ch(cid, x0 + rx, y0 + ry, give, big ? { big: true } : {})); task({ obj: cid, done: opened(id + '/' + cid) }); }
      if (boss) {
        const [type, rx, ry] = L.boss; objs.push({ k: 'foe', type, id: id + 'boss', x: x0 + rx, y: y0 + ry, dead: bossF });
        task({ room: rid(i), done: { flag: bossF } });
        if (L.reward) { const [give, rx2, ry2] = L.reward; objs.push(Ch(id + 'prize', x0 + rx2, y0 + ry2, give, { big: true, appear: { flag: bossF } })); task({ obj: id + 'prize', done: opened(id + '/' + id + 'prize') }); }
        if (R.clue) task({ obj: id + '_clue' + i, done: { clue: R.clue[3] } });
        objs.push(W('ladder', x0 + 1, y0 - 1, { k: 'exit', id: id + 'ladder', walk: false, to: L.entry.map, at: L.entry.at, label: 'CLIMB', show: { flag: bossF } }));
      }
      if (i === n - 1 && L.relay !== false) {            // the HUM relay this place was hiding: the main story runs through every level
        const rf = 'relay_' + id, [rx, ry] = L.relayAt || [RW - 2.4, 1.6];
        objs.push(P('relaybox', x0 + rx, y0 + ry, { id: id + '_relay', act: rf, relay: rf }));
        D.scripts[rf] = D.scripts[rf] || [{ if: { flag: rf }, say: ['Unplugged. This place is quiet now.'] }, { say: ['Behind everything here: a WAVE 9 relay, humming.', 'You pull its core out. The whole room exhales.'], do: { give: 'node', set: rf } }];
        task({ obj: id + '_relay', done: { flag: rf } });
      }
      if (i === n - 1) return;
      // the way on: a doorway to the next room, and what keeps it shut
      const nx = pos(i + 1), fl2 = L.rooms[i + 1].floor || 'n', same = nx.r === pos(i).r;
      const dx = same ? Math.max(x0, nx.x0) - 1 : x0 + Math.floor(RW / 2) - 1, dy = same ? y0 + mid : y0 + RH, size = same ? { th: 2 } : { tw: 2 };
      paint.push([fl2, dx, dy, dx + (same ? 0 : 1), dy + (same ? 1 : 0)]);
      const into = i + 1 === n - 1 && L.boss ? { trap: rid(n - 1) } : {}, did = id + '_door' + i;
      const gate = (R.gate === 'clear' && !hasFoes) ? 'open' : (R.gate || 'open');
      if (gate === 'clear') objs.push(Dr(did, 'shutter', dx, dy, Object.assign({ when: { flag: clearF(i) } }, size, into)));
      else if (gate === 'key') {
        const kid = id + '_key' + i; objs.push(Ch(kid, x0 + RW / 2 - 0.5, y0 + mid + 0.2, 'key', hasFoes ? { appear: { flag: clearF(i) } } : {}), Dr(did, 'lock', dx, dy, Object.assign({}, size, into)));
        task({ obj: kid, done: opened(id + '/' + kid) }); task({ obj: did, done: opened(id + '/' + did) });
      } else if (gate === 'sensors') {
        const grp = id + i, cx = x0 + RW / 2 - 0.5, cy = y0 + mid + 0.5, sx = big ? 5.2 : 4.6;   // (within a camera flash of the middle)
        objs.push(Se(grp + 'a', grp, cx - sx, cy - 0.2), Se(grp + 'b', grp, cx - (big ? 2.6 : 0), cy - (big ? 4.6 : mid + 0.1)), Se(grp + 'c', grp, cx + sx, cy - 0.2), Dr(did, 'gate2', dx, dy, Object.assign({ when: { flag: grp + '_open' } }, size, into)));
        task({ sensors: grp, at: [cx, cy + 0.2], done: { flag: grp + '_open' } });
      } else if (gate === 'levers') {
        const lv = R.levers, done = id + '_lv' + i, f = k => id + '_lvf' + i + '_' + k;
        lv.order.forEach((which, step) => {
          const lid = id + '_lever' + i + '_' + which; D.scripts[lid] = step === 0
            ? [{ if: { flag: done }, say: ['The lever is locked in place.'] }, { say: ['*CLUNK* Something shifts behind the walls.'], do: { set: f(0), unset: [f(1)] } }]
            : step === 1 ? [{ if: { flag: done }, say: ['The lever is locked in place.'] }, { if: { flag: f(0) }, say: ['*CLUNK* Closer.'], do: { set: f(1) } }, { say: ['*CLONK* Wrong order. Everything resets.'], do: { unset: [f(0), f(1)] } }]
            : [{ if: { flag: done }, say: ['The lever is locked in place.'] }, { if: { flag: [f(0), f(1)] }, say: ['*CLUNK* *CLUNK* *GRIND* The way opens.'], do: { set: done } }, { say: ['*CLONK* Wrong order. Everything resets.'], do: { unset: [f(0), f(1)] } }];
        });
        const LX = big ? [RW / 2 - 8.5, RW / 2 - 4.5, RW / 2 + 3.5] : [3, 7, 11];          // (big rooms: clear of the north doorway)
        [0, 1, 2].forEach(which => objs.push(P('lever', x0 + LX[which], y0 + (big ? 2 : 1.6), { id: id + '_lever' + i + '_' + which, act: id + '_lever' + i + '_' + which })));
        objs.push(W('plaque2', x0 + RW - 2, y0 - 1, { read: lv.plaque }), Dr(did, 'shutter', dx, dy, Object.assign({ when: { flag: done } }, size, into)));
        lv.order.forEach((which, step) => task({ obj: id + '_lever' + i + '_' + which, done: step === 2 ? { flag: done } : { flag: f(step) } }));
      } else if (into.trap) objs.push(Dr(did, 'shutter', dx, dy, Object.assign({}, size, into)));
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
        const { x0, y0 } = pos(i), used = (R.walls || []).map(w => w[1]);
        for (const u of (big ? [0.12, 0.3, 0.7, 0.88] : [0.2, 0.8])) {
          const rx = Math.round(u * RW); if (drnd() < 0.22) continue;
          if (used.some(v => Math.abs(v - rx) < 3) || Math.abs(rx - (RW / 2 - 0.5)) < 3 || (R.gate === 'levers' && rx > RW - 5) || (i === n - 1 && rx < 4)) continue;
          deco.push(W(kinds[Math.floor(drnd() * kinds.length)], x0 + rx, y0 - 1, {})); used.push(rx);
        }
      });
      objs.push(...deco);
    }
    if (L.hyp) plan.push(Object.assign({ map: 'home', obj: 'board', done: { hyp: L.hyp } }, L.swimHome ? { swim: true } : {}));
    D.maps[id] = { name: L.name, size: [Wd, Ht], theme: L.theme || 'archive', wallH: L.wallH || 10, dark: L.dark != null ? L.dark : 0.6, music: L.music || 'dungeon', paint, rooms, objs, peaceful: !!L.peaceful, swimRoute: swimAny };
    // the entrance in the world
    const E = L.entry, M = D.maps[E.map];
    if (E.building) { const b = E.building; M.paint.push(['B', b.x0, b.y0, b.x1, b.y1], ['D', E.x, E.y, E.x, E.y]); M.facades.push(Object.assign({ x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1 }, b.facade)); }
    if (E.paint) M.paint.push(...E.paint);
    M.objs.push(E.walk === false
      ? { k: 'exit', id: E.at, kind: E.kind || 'stairsdown', x: E.x, y: E.y, walk: false, to: id, at: 'door', needs: E.needs, deny: E.deny, label: E.label || 'ENTER' }
      : X(E.at, E.x, E.y, id, 'door', Object.assign({ tw: E.tw || 1, th: E.th || 1 }, E.needs ? { needs: E.needs, deny: E.deny } : {})),
      S(E.at, E.sx, E.sy, E.sdir || 'down'), ...(E.objs || []));
    D.places.push({ id, name: L.place || L.name, map: E.map, at: E.at, req: { flag: id + '_in' } });
    D.levels.push({ id, name: L.name, plan, kit: L.kit, done: L.hyp ? (g => !!g.st.hyps[L.hyp]) : (g => !!g.st.flags[bossF]), secs: L.secs || 600, peaceful: !!L.peaceful });
    return D.maps[id];
  };
})(typeof window !== 'undefined' ? window : globalThis);
