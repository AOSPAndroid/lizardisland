// A civil-defense records annex and the test-era survey town beyond its back stair.
(function (root) {
  'use strict';
  const D = root.DATA, walk = D.maps.observation;
  const P = (kind, id, x, y, props) => Object.assign({ k: 'prop', kind, id, x, y }, props);
  const W = (kind, id, x, y, props) => P(kind, id, x, y, Object.assign({ wall: true }, props));
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x, y, dir });
  const X = (id, x, y, to, at, props) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true }, props);
  const L = (x, y, r, col) => ({ k: 'light', x, y, r, col });
  const Z = (id, area, x0, y0, x1, y1, props) => Object.assign({ k: 'zone', id, area, x0, y0, x1, y1 }, props);
  const power = { flag: 'cinder_lit' };
  D.props.cinder_siren = { w: 7.4, h: 7.4 };

  walk.paint.push(['D', 2, 26, 2, 26]);
  walk.facades.push({ x0: 1, x1: 4, y1: 26, style: 'warehouse', col: [115, 111, 91], sign: 'CINDER' });
  walk.objs.push(X('cinder_entry', 2, 26, 'cinder', 'door'), S('cinder_entry', 2, 27.2, 'down'),
    W('notice', 'cinder_surface_notice', 3.5, 26, { read: 'cinder_stencil' }));
  D.maps.cinder = {
    name: 'THE CINDER ANNEX', size: [32, 23], theme: 'factory', wallH: 12, music: 'tense', dark: 0.67, dayDark: 0.67,
    peaceful: true, power: { when: power, dark: 0.28 },
    paint: [
      ['fill', '#'], ['n', 1, 11, 30, 21], ['n', 1, 1, 30, 9], ['m', 11, 10, 13, 10],
      ['m', 5, 14, 26, 15], ['m', 11, 8, 13, 13], ['t', 8, 22, 8, 22], ['z', 26, 0, 26, 0],
    ],
    objs: [
      S('door', 8, 20.4, 'up'), X('cinder_out', 8, 22, 'observation', 'cinder_entry'),
      X('cinder_transfer', 26, 0, 'quietmile', 'door', { needs: power, deny: 'cinder_dark' }),
      S('transfer', 26, 1.5, 'down'),
      { k: 'door', kind: 'shutter', id: 'cinder_shutter', x: 11, y: 10, tw: 3, th: 1, when: power },
      Z('cinder_landing', 'CIVIL DEFENSE / ACCESS CORRIDOR', 1, 11, 30, 21, { set: 'cinder_visited' }),
      Z('cinder_stacks', 'MUNICIPAL CENSUS / CARBON COPIES', 1, 1, 30, 9),
      W('banner', 'cinder_drill', 5, 10, { read: 'cinder_poster' }), P('bench', 'cinder_bench', 4, 17),
      P('generator', 'cinder_backup', 23.5, 18.4, { read: 'cinder_keyboard' }),
      P('lever', 'cinder_pilot', 7, 13, { act: 'cinder_pilot', label: 'PILOT' }),
      P('lever', 'cinder_archive', 22, 13, { act: 'cinder_archive', label: 'STACKS' }),
      W('plaque2', 'cinder_diagram', 17, 10, { read: 'cinder_order' }),
      P('sacks', 'cinder_sacks', 2, 19), P('boxes', 'cinder_boxes', 28.5, 18),
      P('cabinet', 'cinder_roll', 13, 3, { act: 'cinder_roll', label: 'UNROLL' }),
      P('tapeshelf', 'cinder_cards_left', 5, 3.3, { read: 'cinder_badges' }),
      P('tapeshelf', 'cinder_cards_right', 5, 6.5), P('cabinet', 'cinder_spare', 20, 2.8),
      P('studiolight', 'cinder_pilot_light', 5.8, 12, { show: { flag: 'cinder_pilot_on' } }),
      P('studiolight', 'cinder_reading_light', 10, 2.2, { show: power }),
      P('studiolight', 'cinder_transfer_light', 24, 2, { show: power }),
      W('notice', 'cinder_transfer_sign', 26, 0, { read: 'cinder_surface' }),
      L(8, 19, 31, '#e89857'), L(17, 11, 32, '#e28b51'), L(22, 13, 24, '#d08356'),
      Object.assign(L(7, 13, 32, '#94dccd'), { when: { flag: 'cinder_pilot_on' }, glow: 0.33 }),
      Object.assign(L(13, 4, 64, '#6fd9bd'), { when: power, glow: 0.54 }),
      Object.assign(L(24, 4, 42, '#769bdd'), { when: power, glow: 0.45 }),
    ],
  };
  D.scripts.cinder_pilot = [
    { if: power, say: ['The little reading lamp is burning steadily. Somebody left a spare bulb under the handle.'] },
    { if: { flag: 'cinder_pilot_on' }, say: ['The pilot lamp glows. The STACKS circuit on the other side of the grille is still waiting.'] },
    { say: ['The pilot lamp blinks twice, then holds. A little rectangle of white falls across the circuit labels.'], do: { set: 'cinder_pilot_on' } },
  ];
  D.scripts.cinder_archive = [
    { if: power, say: ['The stacks are lit. At the far end of the aisle a sign points up to the Quiet Mile.'] },
    { if: { flag: 'cinder_pilot_on' }, say: ['One lamp catches, then the next. Past the rolling shutter you can see the payroll cabinet and a flight of stairs painted TO THE MILE.'], do: { set: 'cinder_lit' } },
    { say: ['The lever falls back with a hollow knock. The diagram over the grille shows a small lamp beside the word PILOT. That handle is to the west.'] },
  ];
  D.scripts.cinder_dark = [{ say: ['The stair grille has dropped. Light the stacks to release it.'] }];
  D.maps.quietmile = {
    name: 'THE QUIET MILE', size: [36, 29], theme: 'street', outdoor: true, wallH: 11, music: 'night', dark: 0.5, dayDark: 0.29,
    peaceful: true,
    paint: [
      ['fill', 'T'], [',', 1, 1, 34, 27], ['d', 16, 4, 19, 27], ['o', 2, 11, 33, 14],
      ['B', 2, 3, 10, 9], ['B', 22, 3, 32, 9], ['B', 2, 16, 9, 20],
      ['P', 21, 15, 33, 24], ['d', 18, 21, 22, 22], ['z', 17, 28, 17, 28],
    ],
    facades: [
      { x0: 2, x1: 10, y1: 9, style: 'house', col: [137, 119, 91], sign: 'LOT 1' },
      { x0: 22, x1: 32, y1: 9, style: 'house', col: [123, 136, 116], sign: 'LOT 2' },
      { x0: 2, x1: 9, y1: 20, style: 'cabin', col: [139, 104, 83], sign: 'POST' },
    ],
    doors: [[6, 9, 'boarded'], [27, 9, 'boarded'], [5, 20, 'boarded']],
    objs: [
      S('door', 17, 26.4, 'up'), X('quiet_return', 17, 28, 'cinder', 'transfer'),
      Z('quiet_arrival', 'SURVEY ROAD / THE QUIET MILE', 1, 1, 34, 27, { set: 'quietmile_visited' }),
      P('cinder_siren', 'cinder_siren', 25.5, 18.0, { read: 'cinder_horn' }),
      P('ladderup', 'cinder_ladder', 25.5, 19, { read: 'cinder_ladder_rung' }),
      { k: 'npc', id: 'cinder_witness', dlg: 'cinder_witness', ch: 'tech', x: 25.5, y: 19.25, face: 'right', drawAbove: 5, drawAboveWhen: { not: 'cinder_witnessed' } },
      P('libdesk', 'cinder_log', 30, 21, { act: 'cinder_log', label: 'READ' }),
      P('streetlamp', 'quiet_lamp_post', 6, 11), P('streetlamp', 'quiet_lamp_lot', 27, 10.5),
      P('streetlamp', 'quiet_lamp_tower', 31, 17), P('streetlamp', 'quiet_lamp_road', 15, 23),
      W('notice', 'quiet_board', 8, 9, { read: 'cinder_marks' }), W('notice', 'quiet_mail', 6.5, 20, { read: 'cinder_mail' }),
      P('sign', 'quiet_road_sign', 14, 25, { read: 'cinder_route' }), P('bench', 'quiet_bench', 3.4, 12),
      L(17, 25, 34, '#e9b060'), Object.assign(L(26, 19, 46, '#ffa15a'), { glow: 0.55 }), L(7, 10, 24, '#f2bc74'),
    ],
  };

  Object.assign(D.reads, {
    cinder_stencil: { style: 'sign', title: 'CINDER MUNICIPAL RECORDS', pages: ['The strip of red sealing tape across the door has gone brittle. Behind the grime there is still gold leaf on the lettering.'] },
    cinder_poster: { style: 'poster', title: 'PRACTICE MAKES PERFECT', pages: ['A family sits at a table with their eyes shut. The margins are full of pencil sums. Somebody used the poster to work out overtime.'] },
    cinder_keyboard: { style: 'note', title: 'EMERGENCY LIGHTING', pages: ['The casing sounds like a biscuit tin when you tap it. Two cords lead away towards the archive levers.'] },
    cinder_order: { style: 'plaque', title: 'READING LIGHT CIRCUIT', pages: ['Opening shift: raise PILOT at the west rail. When the desk lamp holds steady, raise STACKS at the east rail. The records shutter rises with the lights.'] },
    cinder_badges: { style: 'note', title: 'VISITOR BADGES', pages: ['Cardboard badges in an old biscuit tin. One reverse side reads: If you are going up to the Mile, take my coat. It gets cold after the siren stops.'] },
    cinder_surface: { style: 'sign', title: 'SURFACE STAIR', pages: ['TO THE QUIET MILE. Weekend staff must sign for the key and leave the yard lamp burning.'] },
    cinder_route: { style: 'sign', title: 'RESIDENTS AND VISITORS', pages: ['Siren tower and maintenance desk: east off Survey Road. Back to the Annex: south stair. Three handwritten forwarding addresses have faded to blue lines.'] },
    cinder_marks: { style: 'note', title: 'LOT ONE', pages: ['There are small pencil marks up the doorframe. Beside the last one someone has written AGE NINE. A rectangle of clean timber shows where they cut that mark out and took it with them.'] },
    cinder_mail: { style: 'notice', title: 'COLLECTION TIMES', pages: ['The final collection was a Thursday. A message in the slot asks the postman to knock anyway.'] },
    cinder_horn: { style: 'note', title: 'THE SURVEY SIREN', pages: ['The horn points over the roofs. Three old coats hang on the latticework to dry. One sleeve lifts and falls with every gust.'] },
    cinder_ladder_rung: { style: 'note', title: 'FOOT OF THE LADDER', pages: ['The ladder has rocked a little hollow into the paving. One foot skates if you let go.'] },
  });
  D.places.push({ id: 'quietmile', name: 'THE QUIET MILE / SURVEY ROAD', map: 'quietmile', at: 'door', req: { flag: 'quietmile_visited' } });
})(typeof window !== 'undefined' ? window : globalThis);
