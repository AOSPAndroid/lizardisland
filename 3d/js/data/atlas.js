// ============================================================================
// THE RABBIT HOLE: the atlas. Every open-air map laid on one sheet, edge to edge, so that walking off the east edge of one
// map brings you in at the west edge of the next at the same spot, and the MAP app can draw the whole world stitched.
//   D.worlds   the regions (what the MAP app names, and how GO TO is grouped): their own maps, and their neighbours
//   D.atlas    where every open-air map sits (tiles; the city's top-left corner is 0,0), worked out from the edge exits by
//              a walk outwards from the city. The few places you reach by boat or train sit where FIXED puts them.
//              overlaps: pairs of maps that would sit on top of each other (sim.js checks there are none)
// Also here: the walking routes that make almost everywhere reachable on foot.
// Loaded last (after wintershot.js).
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const S = (id, x, y, dir, o) => Object.assign({ k: 'spawn', id, x, y, dir }, o);
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const read = (id, style, title, text) => { D.reads[id] = { style, title, pages: [].concat(text) }; };

  // ------------------------------------------------------------------ walking routes
  // the Flats' north road runs on up to the Quiet Mile (before, the only way in was the Cinder Annex's back door)
  {
    const F = D.maps.flats, QM = D.maps.quietmile;
    F.paint.push([':', 102, 0, 103, 5], ['=', 104, 0, 108, 5], [':', 109, 0, 110, 5]);
    F.objs.push(X('tomile', 104, 0, 'quietmile', 'fromflats', { tw: 5 }), S('frommile', 106.4, 1.8, 'down'), P('sign', 111.6, 2.4, { read: 'at_milesign' }));
    QM.paint.push(['d', 44, 26, 45, 28]);
    QM.objs.push(X('toflats', 44, 28, 'flats', 'frommile', { tw: 2 }), S('fromflats', 44.9, 26.4, 'up'));
  }
  read('at_milesign', 'sign', 'NORTH', ['NORTH: THE QUIET MILE (SURVEY ROAD). NO THROUGH ROAD. NOTHING TO SEE. PLEASE KEEP YOUR VOICE DOWN.']);

  // ------------------------------------------------------------------ the regions
  D.worlds = [
    { id: 'avalon', name: 'NEW AVALON', maps: ['avalon', 'home', 'westend', 'we_diner', 'we_depot', 'we_school', 'we_court', 'we_store', 'ar_arcade'], links: ['grid', 'country', 'islands', 'under', 'precinct', 'mercy', 'lamplight', 'mirror'] },
    { id: 'precinct', name: 'THE PRECINCT', maps: ['precinct', 'precinct_lobby'], links: ['airbase'] },
    { id: 'airbase', name: 'HIGHVEIL AIR STATION', maps: ['airbase'], links: [] },
    { id: 'mercy', name: 'MERCY HILL', maps: ['cemetery'], links: [] },
    { id: 'lamplight', name: 'LAMPLIGHT ROW', maps: ['nightblock'], links: [] },
    { id: 'mirror', name: 'CIVIC MIRROR', maps: ['observation', 'cinder'], links: ['quietmile'] },
    { id: 'quietmile', name: 'THE QUIET MILE', maps: ['quietmile'], links: ['bellwether'] },
    { id: 'bellwether', name: 'BELLWETHER CUT', maps: ['floodline', 'floodline_high', 'floodline_low'], links: [] },
    { id: 'under', name: 'UNDER THE CITY', maps: ['sewers', 'sewers2', 'metro', 'metro2', 'hollow', 'midsewers', 'sump', 'mainst_stn', 'stacks_stn', 'midtown_stn', 'deep_central', 'concourse', 'deep_grid', 'gridsewers'], links: ['deadline'] },
    { id: 'islands', name: 'THE OUTER ISLANDS', maps: ['islands'], links: [] },
    { id: 'grid', name: 'THE GRID', maps: ['district'], links: ['flats', 'acres'] },
    { id: 'flats', name: 'THE FLATS', maps: ['flats'], links: ['lowebay', 'quietmile'] },
    { id: 'acres', name: 'PLEASANT ACRES', maps: ['acres'], links: [] },
    { id: 'lowebay', name: 'LOWE BAY', maps: ['lowebay'], links: [] },
    { id: 'country', name: 'THE BACK COUNTRY', maps: ['country'], links: ['greymoor', 'harrow', 'deadline'] },
    { id: 'deadline', name: 'THE DEAD LINE', maps: ['railway'], links: [] },
    { id: 'greymoor', name: 'GREYMOOR', maps: ['greymoor'], links: ['hallam'] },
    { id: 'hallam', name: 'HALLAM OLD TOWN', maps: ['hallam'], links: ['bramwick'] },
    { id: 'harrow', name: 'THE PALE HARROW', maps: ['harrow'], links: ['zone51'] },
    { id: 'zone51', name: 'ZONE 51', maps: ['zone51'], links: ['moon'] },
    { id: 'moon', name: 'THE TRANQUILLITY BACKLOT', maps: ['moonset'], links: [] },
    { id: 'bramwick', name: 'BRAMWICK', maps: ['bramwick'], links: [], unmapped: true },   // a town that isn't on any map: never drawn on the world map
  ];

  // ------------------------------------------------------------------ the atlas
  const UNDERGROUND = ['sewer', 'metro', 'hollow'];
  const SKIP = ['observation', 'floodline_high', 'floodline_low', 'rem_camp', 'hush_yard', 'westend'];   // a walled square through a door; two other states of Bellwether Cut; the camp under the flyover; the prison yard; the West End (the back country already fills the sheet west of the city)
  const FIXED = { islands: [70, 130], railway: [-60, -90] };        // the ferry's islands, out in the bay; the Dead Line, a cutting north of the country
  const open = id => !!D.maps[id] && !!D.maps[id].outdoor && !SKIP.includes(id) && !UNDERGROUND.includes(D.maps[id].theme);
  const sideOf = (o, w, h) => o.x <= 1 ? 'W' : o.x >= w - 2 ? 'E' : o.y <= 1 ? 'N' : o.y >= h - 2 ? 'S' : null;
  function stitch() {
    const pos = { avalon: [0, 0] }, q = ['avalon'], loose = [];
    const spawnOf = (id, at) => (D.maps[id].objs || []).find(o => o.k === 'spawn' && o.id === at);
    for (let i = 0; i < q.length; i++) {
      const a = q[i], A = D.maps[a], [aw, ah] = A.size, [ax, ay] = pos[a];
      for (const o of A.objs || []) {
        if (o.k !== 'exit' || !open(o.to) || (FIXED[o.to] && !pos[o.to])) continue;
        const side = sideOf(o, aw, ah), s = side && spawnOf(o.to, o.at); if (!s) continue;
        const [bw, bh] = D.maps[o.to].size, ox = Math.floor(o.x), oy = Math.floor(o.y), sx = Math.floor(s.x), sy = Math.floor(s.y);
        const p = side === 'E' ? [ax + aw, ay + oy - sy] : side === 'W' ? [ax - bw, ay + oy - sy] : side === 'N' ? [ax + ox - sx, ay - bh] : [ax + ox - sx, ay + ah];
        if (!pos[o.to]) { pos[o.to] = p; q.push(o.to); }
        else if (p[0] !== pos[o.to][0] || p[1] !== pos[o.to][1]) loose.push(a + '/' + o.id + ' -> ' + o.to + ' off by ' + (p[0] - pos[o.to][0]) + ',' + (p[1] - pos[o.to][1]));
      }
    }
    for (const id in FIXED) if (open(id) && !pos[id]) pos[id] = FIXED[id];
    const size = {}, ids = Object.keys(pos); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const id of ids) { const [w, h] = D.maps[id].size, [x, y] = pos[id]; size[id] = [w, h]; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + h); }
    const overlaps = [];
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
      const [ax, ay] = pos[ids[i]], [aw, ah] = size[ids[i]], [bx, by] = pos[ids[j]], [bw, bh] = size[ids[j]];
      if (ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah) overlaps.push(ids[i] + ' / ' + ids[j]);
    }
    const unplaced = Object.keys(D.maps).filter(id => open(id) && !pos[id]);
    return { pos, size, bounds: [x0, y0, x1, y1], overlaps, loose, unplaced };
  }
  D.atlas = stitch();
  D.restitch = () => (D.atlas = stitch());
  // the HUM task's relay count, counted once every place that hides a relay has loaded (hq.js counted before half of them existed)
  const hum = (D.quests || []).find(q => q.id === 'hum'); let nRelays = 1; for (const id in D.maps) for (const o of D.maps[id].objs) if (o.relay) nRelays++;
  if (hum && hum.steps[2] && hum.steps[2].hint) hum.steps[2].hint = hum.steps[2].hint.replace(/There are \d+ relays in all/, 'There are ' + nRelays + ' relays in all');
})(typeof window !== 'undefined' ? window : globalThis);
