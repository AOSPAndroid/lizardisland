// ============================================================================
// THE RABBIT HOLE: the city moves. Traffic lanes, pavements people walk along, and boats out at sea, for
// the street map. All of it is drawn by render.js and never touches the game: cars queue, give way at the
// avenues, stop (and honk) if you stand in the road; people step around lampposts and wait for you to pass.
// Coordinates are tile units along the middle of each lane.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, A = D.maps.avalon;
  Object.assign(D.props, { sailboat: { w: 16, h: 6, solid: false }, tug: { w: 14, h: 6, solid: false } });

  A.traffic = [
    { x0: -1, y0: 12, x1: 128, y1: 12, n: 7, speed: 40 },                                   // Main St: one way, eastbound, since 1983
    { x0: 321, y0: 48.75, x1: 191, y1: 48.75, n: 6, speed: 42 }, { x0: 191, y0: 50, x1: 321, y1: 50, n: 6, speed: 42 },   // Harbor Ave
    { x0: 321, y0: 24.75, x1: 192, y1: 24.75, n: 5, speed: 38 }, { x0: 192, y0: 26, x1: 321, y1: 26, n: 5, speed: 38 },   // Central Ave, under the EL
  ];
  for (const ax of [196, 228, 260, 292]) A.traffic.push({ x0: ax + 1, y0: -1, x1: ax + 1, y1: 54, n: 3, speed: 34 }, { x0: ax + 3, y0: 54, x1: ax + 3, y1: -1, n: 3, speed: 34 });   // the avenues

  A.walkers = [
    { x0: 1, y0: 14.6, x1: 126, y1: 14.6, n: 10 },                                           // Main St, south side
    { x0: 60, y0: 52.4, x1: 127, y1: 52.4, n: 5 },                                           // Old Town
    { x0: 128, y0: 51.4, x1: 190, y1: 51.4, n: 4 },                                          // the Lower Stacks
    { x0: 192, y0: 45.5, x1: 318, y1: 45.5, n: 8 }, { x0: 192, y0: 51.4, x1: 318, y1: 51.4, n: 6 },   // Harbor Ave
    { x0: 192, y0: 27.6, x1: 318, y1: 27.6, n: 6 }, { x0: 212, y0: 21.5, x1: 267, y1: 21.5, n: 3 }, { x0: 276, y0: 21.5, x1: 318, y1: 21.5, n: 3 },   // Central Ave
  ];
  for (const c of [200, 227, 232, 259, 264, 291, 296]) A.walkers.push({ x0: c + 0.5, y0: 0.6, x1: c + 0.5, y1: 52, n: 2 });   // avenue pavements

  A.boats = [
    { x0: 58, y0: 93.6, x1: 322, y1: 93.6, n: 2, speed: 9, kind: 'sailboat' },
    { x0: 322, y0: 94.9, x1: 58, y1: 94.9, n: 2, speed: 13, kind: 'tug' },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
