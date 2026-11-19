// ============================================================================
// THE RABBIT HOLE: arms. Fists, a knife, a pistol, and who carries what.
//   - FISTS: once the first night is over you can always fight, even with nothing in your hands (game.js weaponOf).
//   - two hands (game.js): what you hold and what is in your other hand; SWAP switches them, the rest waits in your
//     pockets (the phone's POCKETS: tap a weapon to hold it). A story weapon goes straight into your hand; a small one
//     (`minor`: the knife, the pistol) goes into your other hand, so you are never disarmed by picking something up.
//   - the pistol: friendly shots that cost a bullet each (items.ammo). Touch: the right side of the screen becomes a second
//     stick while a gun is in your hand. PC: hold the mouse button to fire at the cursor. It comes with a clip.
//   - drops (foes' `drops`): [item, chance] rolled when one goes down; a weapon only if you do not have one yet.
//     Nothing in the opening drops anything (its fights are tuned and played by the sim).
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG;
  const E = (type, x, y, o) => Object.assign({ k: 'foe', type, x, y }, o);
  Object.assign(C.weapons, {
    fists: { innate: true, dmg: 1, reach: 8, arc: 1.9, time: 0.13, rest: 0.1, kb: 26, stun: 0.18, spin: { dmg: 1, r: 9 } },
    knife: { dmg: 1, reach: 8.4, arc: 1.7, time: 0.11, rest: 0.06, kb: 22, stun: 0.2, spin: { dmg: 2, r: 9.5 }, minor: true },
    pistol: { dmg: 1, reach: 8, arc: 1.8, time: 0.16, rest: 0.1, kb: 30, stun: 0.2, spin: { dmg: 1, r: 9 }, minor: true,
      gun: { dmg: 2, speed: 230, r: 1.2, cd: 0.34, range: 130, noise: 110 } },
  });
  C.weaponOrder.push('knife', 'pistol');
  Object.assign(D.items, {
    knife: { name: 'A KNIFE', weapon: true, desc: 'Short, quick, cheap, and the most honest thing anybody in this city has pointed at you. Fastest thing you own; you have to get close. It is in your other hand: SWAP to use it.' },
    pistol: { name: 'A PISTOL', weapon: true, ammo: 12, desc: 'Somebody\'s service pistol, number filed off. Comes with a clip of twelve. Touch: press and drag on the right of the screen to aim and fire. PC: hold the mouse button. Everyone nearby hears it.' },
    ammo: { name: 'BULLETS', stack: true, desc: 'Loose rounds, all the same calibre. Somebody in this city buys them by the crate.' },
  });
  // who carries what (never the opening's foes: suit, intern, guard, rat, tvhead)
  const drops = {
    mobster: [['knife', 0.06], ['ammo', 0.08]], enforcer: [['ammo', 0.1]], gunner: [['pistol', 0.05], ['ammo', 0.35]],
    minder: [['knife', 0.05], ['ammo', 0.06]], deckhand: [['knife', 0.1]], dealer: [['knife', 0.08]], assassin: [['knife', 0.12]],
    lizard: [['knife', 0.04]], cook: [['knife', 0.04]], drunk: [['knife', 0.03]],
  };
  for (const [t, d] of Object.entries(drops)) if (C.foes[t]) C.foes[t].drops = d;
  // a thug with a knife: quick, close, and now and then he drops it
  C.foes.knifer = { name: 'A MUGGER', ai: 'brawler', hp: 3, r: 2.2, speed: 31, sight: 70, reach: 8, windup: 0.3, lunge: 112, lungeT: 0.16, dmg: 1, recover: 0.5, cd: [0.3, 0.75], weight: 0.9, coins: [1, 4],
    drops: [['knife', 0.14]], shape: 'knifer' };
  D.text = D.text || {};
  D.text.knifer = ['Wallet. Phone. Now.', 'Wrong street, friend.', 'Nothing personal.', 'You lost?'];
  // where they wait: the Flats' back lots and the drier ends of the sewers
  const put = (map, list) => { const M = D.maps[map]; if (M) for (const [x, y] of list) M.objs.push(E('knifer', x, y)); };
  put('flats', [[12, 46], [140, 84], [96, 30]]);
  put('midsewers', [[60, 30], [100, 46]]);
  put('gridsewers', [[40, 40]]);
  // furniture you can smash (game.js build: only where there is nothing to read or use on it, never in the opening):
  // [hits, what it gives up]. 'office': now and then a heart, or a few coins. 'vend': coins, always.
  const BRK = { plant: [1, 'pot'], monitor: [1, 'office'], tv: [2, 'office'], lamp: [1, 'office'], desk: [3, 'office'], desk2: [3, 'office'], deskexec: [4, 'office'],
    cabinet: [3, 'office'], server: [3, 'office'], copier: [3, 'office'], watercooler: [2, 'office'], cooler: [2, 'office'], terminal: [2, 'office'], boxes: [1, 'office'],
    box: [1, 'office'], papers: [1, 'office'], barrel: [2, 'office'], sidetable: [2, 'office'], table2: [2, 'office'], bookshelf: [3, 'office'], tapeshelf: [3, 'office'],
    storeshelf: [3, 'office'], sacks: [1, 'office'], fishcrate: [2, 'office'], ammocrate: [2, 'office'], vending: [4, 'vend'], barstool: [1, 'office'], pubtable: [2, 'office'] };
  for (const [k, [hp, dr]] of Object.entries(BRK)) if (D.props[k] && !D.props[k].hp) Object.assign(D.props[k], { brk: hp, drop: D.props[k].drop || dr });
  if (D.feed) D.feed.push({ a: 'gordo', t: 'got jumped behind the trailer park. lad with a knife. he dropped it running off. i now own a knife. i do not want to own a knife', req: { flag: 'flats_in' } });
})(typeof window !== 'undefined' ? window : globalThis);
