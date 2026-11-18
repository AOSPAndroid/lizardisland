// Civic Mirror. The municipal route and the sheltered delivery walk meet at Records.
(function (root) {
  'use strict';
  const D = root.DATA, city = D.maps.avalon;
  const prop = (kind, id, x, y, props) => Object.assign({ k: 'prop', kind, id, x, y }, props);
  const light = (x, y, r, col) => ({ k: 'light', x, y, r, col });
  const zone = (id, area, x0, y0, x1, y1) => ({ k: 'zone', id, area, x0, y0, x1, y1 });
  const camera = (id, x, y, a) => prop('campole', id, x, y, {
    cam: { a, sweep: 0.42, half: 0.43, len: 56, rate: 0.64, hold: 0.65, max: 2, n: 1 },
  });
  const exchange = city.facades.find(f => f.sign === 'THE EXCHANGE' && f.y1 === 44);
  city.facades.push(Object.assign({}, exchange, {
    x0: 361, sign: 'CIVIC MIRROR', neon: '#90dce5',
  }));
  exchange.x1 = 360;
  // the Exchange's shut-office decorations (lit windows, closed doors) would sit on top of the new sign and arch
  city.objs = city.objs.filter(o => !(o.wall && (o.kind === 'litwindow' || o.kind === 'shutdoor') && o.y === 44 && o.x >= 361 && o.x <= 368));
  city.paint.push(['D', 365, 44, 365, 44]);
  city.objs.push(
    { k: 'exit', id: 'mirror_arch', x: 365, y: 44, walk: true, to: 'observation', at: 'door',
      needs: { flag: 'hum_solved' }, deny: 'mirror_arch_closed' },
    { k: 'spawn', id: 'mirror_arch', x: 365, y: 45.5, dir: 'down' },
    prop('plaque2', 'mirror_arch_sign', 363, 44, { wall: true, read: 'mirror_wayfinding' })
  );
  D.scripts.mirror_arch_closed = [{ say: [
    'A grille closes the arcade. Beyond it the screens are wrapped in white dust sheets. The ribbon across the gate says CIVIC MIRROR. OPENING AFTER THE INTERRUPTION.',
  ] }];
  D.reads.mirror_wayfinding = { style: 'sign', title: 'CIVIC MIRROR', pages: [
    'Through the Exchange arcade for Mirror Walk, the repair shelter and Municipal Records. Return through the south arch.',
  ] };
  D.reads.mirror_route = { style: 'sign', title: 'PUBLIC FOOTPATHS', pages: [
    'RECORDS: north along Mirror Walk. For the covered delivery path, go west past the repair shelter, then north behind the shuttered shops.',
    'The service screen stands halfway up the east side of the walk. Its access socket is inside the lower frame.',
  ] };
  D.reads.mirror_shelter_board = { style: 'screen', title: 'STOP 6 / CIVIC MIRROR', pages: [
    'NEXT TRAM: 4 MIN. EXPECTED PASSENGERS: 3. Two people at the far end of the platform are sharing a coat. The screen counts it as a third person.',
  ] };
  D.reads.mirror_parcel = { style: 'note', title: 'DELIVERY WALK', pages: [
    'The delivery bikes have worn a groove in the boards. A paper mirror has been taped over a broken wing mirror. Somebody drew an eye on it in blue biro.',
  ] };
  D.maps.observation = {
    name: 'CIVIC MIRROR', size: [40, 36], outdoor: true, theme: 'street', wallH: 11,
    music: 'tense', dark: 0.26, dayDark: 0.14,
    paint: [
      ['fill', '#'], [':', 1, 1, 38, 34], ['P', 14, 7, 26, 31],
      ['b', 5, 7, 8, 30], ['B', 9, 9, 13, 23], ['B', 9, 26, 13, 28],
      ['B', 1, 8, 4, 26], ['B', 28, 9, 38, 16], ['B', 28, 19, 38, 27],
      ['B', 1, 1, 38, 3], ['c', 10, 4, 29, 6], ['m', 1, 33, 38, 33],
      ['t', 18, 32, 23, 34], [':', 20, 35, 20, 35],
    ],
    facades: [
      { x0: 1, x1: 16, y1: 3, style: 'library', col: [106, 124, 127], sign: 'MUNICIPAL RECORDS' },
      { x0: 17, x1: 38, y1: 3, style: 'station', col: [121, 131, 139], sign: 'FIELD SERVICES', neon: '#92d7cb' },
      { x0: 9, x1: 13, y1: 23, style: 'brick', col: [117, 92, 88] },
      { x0: 28, x1: 38, y1: 16, style: 'shop', col: [82, 98, 121], sign: 'OPTICAL' },
      { x0: 28, x1: 38, y1: 27, style: 'brick', col: [118, 109, 109], sign: 'MIRROR WALK' },
    ],
    objs: [
      { k: 'spawn', id: 'door', x: 20, y: 32.8, dir: 'up' },
      { k: 'exit', id: 'mirror_out', x: 20, y: 35, walk: true, to: 'avalon', at: 'mirror_arch' },
      { k: 'npc', id: 'mirror_inez', ch: 'tech', dlg: 'mirror_inez', x: 16, y: 31, face: 'right' },
      prop('busstop', 'mirror_shelter', 13, 31.4, { read: 'mirror_shelter_board' }),
      prop('sign', 'mirror_guide', 22.8, 32, { read: 'mirror_route' }),
      prop('bigscreen', 'mirror_gate', 23.5, 17, { hack: true, hackSet: 'mirror_access', read: 'mirror_service' }),
      prop('bigscreen', 'mirror_west_eye', 16, 20), prop('bigscreen', 'mirror_east_eye', 25, 23.8),
      prop('bigscreen', 'mirror_north_eye', 16, 9),
      camera('mirror_cam_south', 17, 25, 0), camera('mirror_cam_middle', 24, 19, Math.PI),
      camera('mirror_cam_north', 19, 10, Math.PI / 2),
      prop('copier', 'mirror_printout', 10.5, 5.5, { act: 'mirror_printout', label: 'PRINT' }),
      prop('cabinet', 'mirror_eighteen', 5.5, 5, { read: 'mirror_eighteen' }),
      prop('ticketdesk', 'mirror_desk', 28, 5.5, { act: 'mirror_desk', label: 'CHECK' }),
      prop('watercooler', 'mirror_cooler', 32.5, 4.5), prop('bench', 'mirror_bench', 31.3, 30),
      prop('streetlamp', 'mirror_lamp', 8, 25), prop('boxes', 'mirror_cartons', 3, 28, { read: 'mirror_parcel' }),
      Object.assign(zone('mirror_arrival', 'SOUTH ARCH / TRAM SHELTER', 1, 30, 38, 34), { set: 'mirror_visited' }),
      zone('mirror_walk', 'MIRROR WALK', 14, 7, 27, 29),
      zone('mirror_service_lane', 'COVERED DELIVERY WALK', 1, 7, 8, 29),
      zone('mirror_records', 'RECORDS AND FIELD SERVICES', 1, 4, 38, 6),
      light(16, 31, 34, '#ffbc83'), light(16, 20, 38, '#82dbed'), light(25, 24, 36, '#83e4df'),
      light(23, 17, 42, '#c588dc'), light(10, 5, 34, '#ffcb91'),
    ],
  };
  D.places.push({ id: 'observation', name: 'CIVIC MIRROR / SOUTH ARCH', map: 'observation', at: 'door', req: { flag: 'mirror_visited' } });
})(typeof window !== 'undefined' ? window : globalThis);
