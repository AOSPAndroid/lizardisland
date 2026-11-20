// ============================================================================
// THE RABBIT HOLE: the bars. Two of them: THE LAST ORDERS in Midtown (where the diner was) and HAPPY HOUR (ALWAYS) on the
// Grid's north street (behind one of the shut glass doors). Inside, people who have had a few, minding their own business
// until you get close, and then it is your business. A barman sells a pint: it puts some heart back in you and the
// world leans for a while. At night a couple of them are outside, too. Every name and place here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const E = (type, x, y, o) => Object.assign({ k: 'foe', type, x, y }, o);
  const S = (id, x, y, dir) => ({ k: 'spawn', id, x, y, dir });
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);

  // a drunk: wanders, mutters, staggers, and swings wide. Minds its own business until you're close (picky), then doesn't.
  C.foes.drunk = { name: 'A DRUNK', ai: 'brawler', hp: 3, r: 2.3, speed: 21, sight: 60, reach: 9, windup: 0.62, lunge: 82, lungeT: 0.2, dmg: 1, recover: 0.95, cd: [0.6, 1.3], weight: 1.2, coins: [1, 4], calm: {}, picky: 20, stagger: 0.55, talk: 'drunk' };
  Object.assign(D.text, {
    drunk: ['*hic*', 'I LOVE you, man.', 'Is it Thursday? Feels like Thursday.', 'My round! ...whose round?', 'I used to be somebody. In accounts.', 'Don\'t look at me like that. Look at me the other way.', 'The floor\'s moving. Tell it to stop.', 'They put something in the water. ...This isn\'t water.'],
    drunkPick: ['YOU LOOKIN\' AT ME?', 'OI. YOU SPILLED MY DRINK.', 'Hold my drink. HOLD IT.', 'Outside. NOW. ...No. In here.', 'You think you\'re BETTER than me?'],
    drunkAlarm: ['FIGHT! FIGHT!', 'Get \'im!', 'NOBODY touches Dave!'],
  });

  // one bar: a long room, a counter, stools, tables, a jukebox, and the regulars
  function bar(id, name, outMap, outAt, regulars) {
    const objs = [
      S('door', 13.5, 10.3, 'up'), X('out', 13, 12, outMap, outAt, { tw: 2 }), Z(id + 'z', 0, 0, 23, 12, { area: name }),   // (in through the bottom wall, facing the bar)
      P('bookshelf', 13, 1.2), P('cooler', 19.5, 1.4), N(id + '_barman', 'barman', 13, 2.75), P('pubbar', 13, 3.5), P('radio', 21.5, 9.5, { read: 'bar_jukebox' }),
      P('barstool', 11.4, 4.45), P('barstool', 12.4, 4.45), P('barstool', 13.9, 4.45), P('barstool', 14.9, 4.45),
      P('pubtable', 6, 4.2), P('pubtable', 6, 9), P('pubtable', 11, 9), P('pubtable', 17, 8), P('plant', 2.6, 1.6), P('plant', 2.6, 10.4),
      L(7, 6, 40, '#ffb060', { flicker: 1 }), L(15, 5, 44, '#ffcf80'), L(19, 10, 30, '#ff7050', { flicker: 1 }),
    ];
    regulars.forEach(([x, y]) => objs.push(E('drunk', x, y)));
    D.maps[id] = { name, size: [24, 13], theme: 'cabin', wallH: 10, dark: 0.35, music: 'night', paint: [['fill', '#'], ['w', 1, 1, 22, 11], ['w', 13, 12, 14, 12]], objs };
    D.portraits['THE BARMAN'] = 'barman';
    D.scripts[id + '_barman'] = [{ who: 'THE BARMAN', say: ['What\'ll it be?'], choices: [
      { t: 'A PINT ($5)', say: ['@THE BARMAN: There you go. Don\'t look at the floor. It moves.'], do: { coinsNeed: 5, coins: -5, heal: 4, drunk: 40 } },
      { t: 'A WATER', say: ['@THE BARMAN: Water. In here. Brave.'], do: { heal: 1 } },
      { t: 'NOTHING', say: ['@THE BARMAN: Then stop leaning on my bar.'] }] }];
  }
  Object.assign(D.props, { pubbar: { w: 30, h: 6 }, barstool: { w: 3, h: 3, solid: false }, pubtable: { w: 7, h: 7 } });
  D.reads = D.reads || {};
  D.reads.bar_jukebox = { style: 'note', title: 'THE JUKEBOX', pages: ['Forty songs. Every one of them is the same song, slower or faster. Somebody has scratched into the glass: "THE HUM HAS A CHORUS."'] };

  // THE LAST ORDERS: the diner on Central Ave, Midtown, is a bar now
  const A = D.maps.avalon, F1 = A.facades.find(f => f.sign === 'DINER');
  if (F1) {
    const dx = Math.floor((F1.x0 + F1.x1) / 2), dy = F1.y1;
    F1.sign = 'THE LAST ORDERS'; F1.neon = '#ff7a3c';
    A.paint.push(['D', dx, dy, dx, dy]);
    A.objs.push(X('lastorders_in', dx, dy, 'bar_lastorders', 'door'), S('lastorders_door', dx + 0.5, dy + 1.6, 'down'),
      E('drunk', dx - 2, dy + 2.4, { if: { not: 'day' } }), E('drunk', dx + 3, dy + 2.8, { if: { not: 'day' } }));
    bar('bar_lastorders', 'THE LAST ORDERS', 'avalon', 'lastorders_door', [[6, 2.6], [8, 9.5], [16, 6], [19, 8.6]]);
  }
  // HAPPY HOUR (ALWAYS): behind one of the Grid's shut glass doors on the north street
  const G0 = D.maps.district, sd = G0 && G0.objs.find(o => o.kind === 'shutdoor' && o.y === 6 && o.x > 60 && o.x < 90);
  if (sd) {
    G0.objs.splice(G0.objs.indexOf(sd), 1);
    const fa = G0.facades.find(f => f.y1 === sd.y && f.x0 <= sd.x && f.x1 >= sd.x); if (fa) { fa.sign = 'HAPPY HOUR (ALWAYS)'; fa.neon = '#ff4a9a'; }
    G0.paint.push(['D', sd.x, sd.y, sd.x, sd.y]);
    G0.objs.push(X('happy_in', sd.x, sd.y, 'bar_happy', 'door'), S('happy_door', sd.x + 0.5, sd.y + 1.6, 'down'),
      E('drunk', sd.x - 3, sd.y + 2.2, { if: { not: 'day' } }), E('drunk', sd.x + 3, sd.y + 2.6, { if: { not: 'day' } }));
    bar('bar_happy', 'HAPPY HOUR (ALWAYS)', 'district', 'happy_door', [[6, 2.4], [9, 9.4], [17, 5.6], [19, 9]]);
  }
})(typeof window !== 'undefined' ? window : globalThis);
