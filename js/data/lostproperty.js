// The public counter at City Hall and its two rooms of misplaced things.
(function (root) {
  'use strict';
  const D = root.DATA, city = D.maps.avalon;
  const prop = (kind, x, y, details) => Object.assign({ k: 'prop', kind, x, y }, details);
  const light = (x, y, r, col) => ({ k: 'light', x, y, r, col });

  // Split the existing facade so each office has its sign above its own door.
  const hall = city.facades.find(f => f.sign === 'CITY HALL' && f.y1 === 8);
  city.facades.push(Object.assign({}, hall, {
    x0: hall.x0, x1: 111, style: 'shop', col: [112, 137, 128],
    sign: 'LOST PROPERTY', neon: '#f8d59d',
  }));
  hall.x0 = 112;
  city.paint.push(['D', 108, 8, 108, 8]);
  for (const o of city.objs) {                                  // clear the doorway, and keep City Hall's notice on City Hall
    if (o.kind === 'can' && Math.abs(o.x - 108.6) < 0.1 && Math.abs(o.y - 8.8) < 0.1) o.x = 105.6;
    if (o.read === 'hall_notice') o.x = 119;
  }
  city.objs.push(
    { k: 'exit', id: 'lostproperty_door', x: 108, y: 8, walk: true, to: 'lostproperty', at: 'door' },
    { k: 'spawn', id: 'lostproperty', x: 108, y: 9.4, dir: 'down' }
  );

  D.maps.lostproperty = {
    name: 'MUNICIPAL LOST PROPERTY', size: [20, 17], theme: 'library', wallH: 10,
    dark: 0.22, dayDark: 0.12, peaceful: true, music: 'library',
    paint: [
      ['fill', '#'], ['t', 1, 9, 18, 15], ['c', 5, 9, 5, 15], ['t', 5, 16, 5, 16],
      ['w', 1, 1, 18, 7], ['w', 14, 8, 16, 8],
    ],
    rooms: [
      { id: 'claims', name: 'PUBLIC COUNTER', x0: 1, y0: 9, x1: 18, y1: 15 },
      { id: 'racks', name: 'UNCLAIMED ARTICLES', x0: 1, y0: 1, x1: 18, y1: 7 },
    ],
    objs: [
      { k: 'spawn', id: 'door', x: 5, y: 14.4, dir: 'up' },
      { k: 'exit', id: 'office_out', x: 5, y: 16, walk: true, to: 'avalon', at: 'lostproperty' },
      prop('window', 5, 8, { wall: true, id: 'receipt_window', act: 'receipt_window', label: 'KNOCK' }),
      prop('notice', 10, 8, { wall: true, read: 'office_hours' }),
      prop('bench', 2.3, 12.5), prop('bench', 9, 12.5), prop('plant', 17.3, 14),
      prop('storeshelf', 4, 1.6, { id: 'office_shelf', read: 'office_pairs' }),
      prop('rack', 2, 5, { id: 'office_umbrellas', read: 'office_umbrellas' }),
      prop('cabinet', 8, 1.8, { read: 'office_drawer' }), prop('boxes', 10.4, 2),
      prop('payphone', 16, 2, { id: 'office_phone', act: 'office_phone', label: 'DIAL' }),
      prop('poster', 15.5, 0, { wall: true, read: 'office_directory' }),
      light(5, 9.5, 35, '#ffdfaa'), light(15, 8.5, 25, '#fff0c7'),
      light(3, 4, 25, '#d9e8d0'), light(15, 3, 30, '#d9e8d0'),
    ],
  };

  Object.assign(D.reads, {
    office_hours: { style: 'notice', title: 'PUBLIC COUNTER', pages: [
      'Knock at the hatch for claims. Browsing permitted in the stockroom on your right.',
      'We no longer accept lost time. Please collect any time already deposited.',
    ] },
    office_pairs: { style: 'note', title: 'THE ODD GLOVES', pages: [
      'Every left glove has been paired with a completely different right glove. A handwritten label reads: CLOSE ENOUGH FOR WINTER.',
      'There is an empty spot in the dust where somebody picked a pair.',
    ] },
    office_drawer: { style: 'note', title: 'DRAWER F', pages: [
      'Filed under F: a fox made of glass, four francs, and the wooden letter E.',
      'The divider for E is empty. The clerk has written FELL OFF on the tag.',
    ] },
    office_directory: { style: 'notice', title: 'THE INTERNAL TELEPHONE', pages: [
      'Call the number on a luggage tag to notify its owner. Local extensions are free.',
      'Several people have claimed this telephone. Please leave it screwed to the floor.',
    ] },
    office_umbrellas: { style: 'note', title: 'UMBRELLA RACK', pages: [
      'Every umbrella is black except a little yellow one. Its handle has teeth marks. An old tram tag is knotted round it.',
      'DOT, EXT. 706. Underneath in pencil: The dog carries it when the rain stops.',
    ], do: { set: 'office_tag_read' } },
  });
  D.scripts.office_phone = [
    { if: { flag: 'office_call_returned' }, say: ['A card hangs from the receiver: DOT CALLED BACK. PICKING IT UP AFTER TEA.'] },
    { say: ['An old Bakelite telephone with an unusually deep coin return. The dial tone sounds local.'], choices: [
      { t: 'Dial 706', if: { flag: 'office_tag_read' }, say: [
        'You tell Dot about the yellow umbrella. There is a sharp bark down the line.',
        '@DOT: He knows the word! We have been through three since that one. Tell the clerk I will be right there.',
        'The receiver lands with a clack. A red enamel tram token finally falls into the return. It is shaped like a piece of heart.',
      ], do: { set: 'office_call_returned', give: 'heartp' } },
      { t: 'Dial the operator', say: ['A recording: Try the umbrella rack. Nobody writes their number inside a glove.'] },
      { t: 'Hang up' },
    ] },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
