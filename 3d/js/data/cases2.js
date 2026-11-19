// ============================================================================
// THE RABBIT HOLE: three more cases.
//   THE FLOOD LINE        Bellwether Cut, the old survey district, where the street is under a canal lock. Raise the
//                         water to float a skiff up to the caretaker's balcony, cross the rafters to the winding house,
//                         drain the lock and walk underneath the same balcony. A survey photo and the depth marks show
//                         where the old front door is; ring its buried bell and somebody in the next lock answers.
//                         (Three maps: floodline at its normal level, floodline_high, floodline_low.)
//   STAND BY FOR WEATHER  WAVE 9 shows the canal bridge in the Flats collapsing while buses are still crossing it. The
//                         old WAVE 9 effects studio has New Avalon in miniature under a lighting gantry; find the camera
//                         mount that recreates the shot and the bridge keeper they blamed is cleared. On the way out, a
//                         tiny window in the model lights up. Your curtains.
//   THE NIGHT DIRECTORY   Lamplight Row has a number 9 only after the lamps come on. A courier's photo, the directory
//                         by day and by night, and the one fire escape that gets you to a door on a roof. The woman
//                         there wants a letter taken to her sister, with no address on it.
// Every person, street, firm and broadcaster here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA;
  const P = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y }, o);
  const W = (kind, x, y, o) => Object.assign({ k: 'prop', kind, x, y, wall: true }, o);
  const N = (id, ch, x, y, o) => Object.assign({ k: 'npc', id, ch, dlg: id, x, y, face: 'down' }, o);
  const S = (id, x, y, dir, o) => Object.assign({ k: 'spawn', id, x, y, dir }, o);
  const X = (id, x, y, to, at, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: true, tw: 1, th: 1 }, o);
  const U = (id, x, y, to, at, label, o) => Object.assign({ k: 'exit', id, x, y, to, at, walk: false, label }, o);     // an exit you use (F), not walk into
  const Z = (id, x0, y0, x1, y1, o) => Object.assign({ k: 'zone', id, x0, y0, x1, y1 }, o);
  const L = (x, y, r, col, o) => Object.assign({ k: 'light', x, y, r, col }, o);
  const read = (id, style, title, text) => { D.reads[id] = { style, title, pages: [].concat(text) }; };
  const Q = (id, title, req, steps) => D.quests.push({ id, title, req, side: true, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  D.portraits = D.portraits || {};
  const who = (name, ch) => { D.portraits[name] = ch; return name; };

  // =================================================================== THE FLOOD LINE
  // the lead: a returned envelope in the mailbox by Lot 2 (Basin's old house) on the Quiet Mile, or the back of Nell's
  // receipt, or the envelope in the payroll folder (texts.js); any of them sets flood_lead, and the road east opens
  {
    const QM = D.maps.quietmile;
    QM.paint.push(['o', 65, 11, 65, 14]);
    QM.objs.push(P('mailbox', 24.5, 10.4, { id: 'qm_envelope', act: 'qm_envelope' }), X('qm_tobell', 65, 12, 'floodline', 'fromquiet', { th: 2, needs: { flag: 'flood_lead' }, deny: 'qm_bwdeny' }),
      S('fromflood', 63.4, 12.9, 'left'), P('sign', 63.6, 10.6, { read: 'qm_bwsign' }));
    D.items.stampenv = { name: 'A RETURNED ENVELOPE', desc: 'From the mailbox by Lot 2 on the Quiet Mile. Addressed to BASIN, LOT 2. Stamped NOT KNOWN AT THIS ADDRESS, and in pencil: "TRY LOCK 3, BELLWETHER CUT". Never opened.' };
    D.scripts.qm_envelope = [
      { if: { noItem: 'stampenv', not: 'flood_letter' }, say: ['The mailbox by Lot 2 has one envelope in it, stamped and returned. NOT KNOWN AT THIS ADDRESS.', 'Somebody has written on it in pencil: "TRY LOCK 3, BELLWETHER CUT." The road east off the Mile goes to Bellwether.'], do: { give: 'stampenv', set: 'flood_lead' } },
      { say: ['The mailbox is empty now. The flag is up anyway.'] },
    ];
    D.scripts.qm_bwdeny = [{ say: ['The road east is chained across. A board on the chain: BELLWETHER CUT - RESIDENTS AND POST ONLY.', 'You have no business in Bellwether. Yet.'] }];
    read('qm_bwsign', 'sign', 'BELLWETHER CUT', ['EAST: BELLWETHER CUT (THE OLD SURVEY DISTRICT). LOCKS 1-8. NO THROUGH ROAD SINCE 1984.']);
  }
  // three states of the same place: the water at its normal level, full to the brim, and drained to the old street
  const FW = 60, FH = 34;
  function floodMap(state) {
    const paint = [['fill', 'T'], [',', 1, 1, FW - 2, FH - 2], ['lv', 16, 0, 0, FW - 1, FH - 1]], objs = [], facades = [];
    paint.push(['o', 0, 27, FW - 2, 30], [':', 0, 26, FW - 2, 26], [':', 0, 31, FW - 2, 31], [':', 1, 23, FW - 2, 25]);   // the Cut road, the towpath along the lock
    // the lock: water at 6 (normal), at 14 (full), or the old street at 0 with steps down (drained)
    if (state === 'low') paint.push(['d', 18, 9, 37, 22], ['lv', 0, 18, 9, 37, 22], ['ramp', 0, 16, 27, 21, 28, 22, 's', 'stairs']);
    else paint.push(['~', 18, 9, 37, 22], ['lv', state === 'high' ? 14 : 6, 18, 9, 37, 22]);
    paint.push(['deck', 16, 18, 9, 18, 22, 'b'], ['deck', 16, 37, 9, 37, 22, 'b']);                 // the lock gates: walkways at street height
    // Basin's house stands on the old street, below the new one; the balcony and the rafters are a storey above the towpath
    paint.push(['B', 21, 2, 31, 8], ['lv', 0, 21, 2, 31, 8], ['ht', 40, 21, 2, 31, 8]);
    facades.push({ x0: 21, x1: 31, y1: 8, style: 'house', col: [150, 132, 110], sign: 'LOCK HOUSE' });
    paint.push(['deck', 28, 23, 9, 29, 10, 'b'], ['deck', 28, 30, 10, 40, 10, 'm']);       // 12 above the towpath: too high to step up to
    // the winding house on the east bank: its roof is level with the rafters
    paint.push(['B', 41, 7, 46, 12], ['ht', 12, 41, 7, 46, 12], ['roof', 41, 7, 46, 12]);
    facades.push({ x0: 41, x1: 46, y1: 12, style: 'brick', col: [128, 104, 88], sign: 'LOCK 3' });
    // the next lock along, sealed: a door that is never opened
    paint.push(['B', 50, 6, 57, 20], ['ht', 18, 50, 6, 57, 20]);
    facades.push({ x0: 50, x1: 57, y1: 20, style: 'brick', col: [110, 100, 92], sign: 'LOCK 4 (SEALED)' });
    const doors = [[53, 20, 'boarded']];
    objs.push(S('fromquiet', 1.6, 28.9, 'right'), X('fl_out', 0, 28, 'quietmile', 'fromflood', { th: 2 }),
      S('fill', 21.5, 25.4, 'up'), S('drain', 34.5, 25.4, 'up'), S('roadside', 44.5, 14.6, 'down'), S('balcony', 26.5, 9.6, 'down', { z: 28 }),
      P('valve', 21.5, 24.2, { read: 'fl_upper' }), P('valve', 34.5, 24.2, { read: 'fl_lower' }),
      N('fl_basin', 'granny', 19.5, 6.4, { face: 'right' }), P('sign', 15.6, 24.6, { read: 'fl_sign' }), P('bench', 8, 24.6), P('streetlamp', 12, 24.2), P('streetlamp', 44, 24.2),
      P('skylight', 44, 9, { id: 'fl_photo', act: 'fl_photo', label: 'LOOK' }), U('fl_down', 43, 11, state === 'low' ? 'floodline_low' : state === 'high' ? 'floodline_high' : 'floodline', 'roadside', 'CLIMB DOWN'),
      P('laundry', 25, 9.4, { z: 28 }), P('plant', 28.6, 9.4, { z: 28 }),
      L(12, 24, 24, '#ffd9a0'), L(44, 24, 24, '#ffd9a0'), L(26, 9, 18, '#ffe7b0', { flicker: 1 }),
      Z('flz', 0, 0, FW - 1, FH - 1, { set: 'floodline_in' }), Z('fla', 17, 8, 38, 23, { area: 'LOCK 3' }));
    // the paddles: the upper ones fill the lock, the lower ones drain it (a different map, the same place)
    if (state !== 'high') objs.push(U('fl_fill', 21, 23, 'floodline_high', 'fill', 'FILL THE LOCK'));
    if (state !== 'low') objs.push(U('fl_drain', 34, 23, 'floodline_low', 'drain', 'DRAIN THE LOCK'));
    if (state === 'high') objs.push(P('rowboat', 28.2, 19.6), U('fl_skiff', 28, 23, 'floodline_high', 'balcony', 'FLOAT UP TO THE BALCONY'));
    else objs.push(P('rowboat', 28.2, state === 'low' ? 17.6 : 20.4));
    if (state === 'low') objs.push(W('notice', 23, 8, { id: 'fl_marks', act: 'fl_marks', label: 'READ' }), W('intercom', 26, 8, { id: 'fl_bell', act: 'fl_bell', label: 'RING', show: { flag: 'bell_known' } }),
      P('crate', 33, 12), P('boxes', 20, 20), L(26, 12, 20, '#9fd0ff', { pulse: 1 }));
    return { name: 'BELLWETHER CUT', size: [FW, FH], theme: 'street', wallH: 16, dark: 0.55, dayDark: 0.25, outdoor: true, music: 'night', dayMusic: 'tense', peaceful: true, raisedWater: true, paint, objs, facades, doors };
  }
  D.maps.floodline = floodMap('mid'); D.maps.floodline_high = floodMap('high'); D.maps.floodline_low = floodMap('low');
  D.places.push({ id: 'floodline', name: 'BELLWETHER CUT / LOCK 3 (EAST OF THE QUIET MILE)', map: 'floodline', at: 'fromquiet', req: { flag: 'floodline_in' } });
  read('fl_upper', 'plaque', 'THE UPPER PADDLES', ['A wheel on a post: UPPER PADDLES. Turn it and the lock fills from the cut above. A brass plate: "NORMAL LEVEL 2.4 M ABOVE OLD STREET".']);
  read('fl_lower', 'plaque', 'THE LOWER PADDLES', ['A wheel on a post: LOWER PADDLES. Turn it and the lock empties down to the old street. Somebody has scratched "NOT AT NIGHT" into the paint.']);
  read('fl_sign', 'sign', 'BELLWETHER CUT', ['BELLWETHER CUT, LOCK 3. THE SURVEY DISTRICT WAS FLOODED FOR ITS OWN PROTECTION IN 1984. PLEASE DO NOT DISTURB THE RESIDENTS.', 'There are no residents. There is one.']);
  D.scripts.fl_photo = [
    { if: { noClue: 'survey_photo' }, say: ['A skylight in the winding house roof. Under it, on a shelf nobody can reach from inside, a survey photograph in a frame, face up to the sky.', 'Bellwether, 1983. The street before the lock. The Lock House stands at street level, and beside its front door there is a brass bell push.', 'The photographer has drawn a white line across the picture at the height of the bell and written: "OLD STREET +1.1 M".'], do: { clue: 'survey_photo' } },
    { say: ['The survey photograph, face up to the sky. The bell is a little white dot by the old front door.'] },
  ];
  D.scripts.fl_marks = [
    { if: { noClue: 'depth_marks' }, say: ['Depth marks, painted up the old front wall of the Lock House: a ladder of white lines, one a year. 1984: 0.4. 1985: 1.1. 1986: 1.8. 1987: 2.4 - NORMAL.', 'Somebody has scratched a circle at the 1.1 line and left the circle empty. The plaster inside it is newer.'], do: { clue: 'depth_marks' } },
    { say: ['The depth marks. 1.1 has a circle round it. The plaster inside the circle is newer than the wall.'] },
  ];
  D.scripts.fl_bell = [
    { if: { not: 'flood_rung' }, say: ['You find the new plaster at the 1.1 line, push, and under it there is a brass bell push, green with forty years. You ring it. Twice.',
      'Far off, through stone and water, a bell rings. Not in the Lock House. In the next lock along.', '@A VOICE THROUGH THE WALL: ...Basin? No. You are not Basin. Nobody rings twice.',
      '@A VOICE THROUGH THE WALL: I\'m Reed. Lot sixteen. They put eight of us in the locks in \'87. "Temporary accommodation." They flooded the street and called it maintenance.',
      '@A VOICE THROUGH THE WALL: Every lock has a bell. Nobody rings them. Tell Basin I\'m still here. Tell her I kept the key.'], do: { set: 'flood_rung', obs: 5 } },
    { say: ['You ring again. Through the wall, faintly: a second bell, and somebody laughing, the way people laugh when they have not laughed in a long time.'] },
  ];
  who('BASIN (THE LOCK HOUSE)', 'granny');
  D.scripts.fl_basin = [
    { if: { flag: 'flood_rung' }, who: 'BASIN (THE LOCK HOUSE)', say: ['You rang it. I heard it, in the walls. Forty years I have heard every bell in this cut except mine.', 'Reed. Lot sixteen. He kept the key. Of course he kept the key.', 'They told us the district flooded. It didn\'t flood. They flooded it, and filed us in the locks. Now somebody knows. That is something. That is a lot, actually.'] },
    { if: { item: 'stampenv' }, who: 'BASIN (THE LOCK HOUSE)', say: ['That is my letter. Lot 2. Returned. Of course it was returned. Nobody lives at Lot 2. I live here.', '(She opens it. One line, in a careful hand.) "If you ever find the bell, ring it twice. R."', 'The bell is on my old front door. My old front door is under the lock. My kitchen used to be at street level, love. Now it is upstairs, and the street is under the water.'], do: { take: 'stampenv', set: 'flood_letter' } },
    { who: 'BASIN (THE LOCK HOUSE)', say: ['You\'re standing on the old street, you know. Two metres of it, under your feet. My kitchen used to be at street level. Now it\'s upstairs.', 'The upper paddles fill the lock. The lower paddles drain it. When it\'s full the old skiff floats right up to my balcony. When it\'s empty you can walk to my front door, if you can find it.', 'I answer to Basin. Lot 2, the Quiet Mile, a long time ago. Nobody has written to me since 1987.'] },
  ];
  Object.assign(D.clues, {
    survey_photo: { kind: 'doc', title: 'THE SURVEY PHOTOGRAPH (1983)', text: 'Bellwether before the lock: the Lock House at street level, a brass bell beside its front door, and a white line drawn at the bell: "OLD STREET +1.1 M".', img: 'photo' },
    depth_marks: { kind: 'doc', title: 'THE DEPTH MARKS', text: 'Painted up the Lock House\'s old front wall, one line a year from 1984 to "1987: 2.4 - NORMAL". A circle scratched at 1.1, with newer plaster inside it.', img: 'notes' },
  });
  Object.assign(D.hyps, {
    x_buriedbell: { a: 'survey_photo', b: 'depth_marks', title: 'THE STREET IS UNDER THE LOCK', text: 'The bell in the 1983 photo sat 1.1 m above the old street. The depth marks have a plastered circle at exactly 1.1. Drain the lock and the old front door, and its bell, are under the balcony.', do: { set: 'bell_known', obs: 4 } },
  });
  Q('floodline', 'THE FLOOD LINE', { flag: 'flood_lead' }, [
    ['Find Bellwether Cut.', { flag: 'floodline_in' }, 'The road east off the end of the Quiet Mile.'],
    ['Get up to the caretaker\'s balcony.', { clue: 'survey_photo' }, 'Fill the lock (the upper paddles), take the skiff up, and cross the rafters to the winding house.'],
    ['Read the old front wall.', { clue: 'depth_marks' }, 'Drain the lock (the lower paddles) and go down the steps, under the balcony.'],
    ['Work out where the bell should be.', { hyp: 'x_buriedbell' }, 'The survey photo and the depth marks, on your board.'],
    ['Ring it.', { flag: 'flood_rung' }, 'Drained, under the balcony, at the line in the circle.'],
  ]);

  // =================================================================== STAND BY FOR WEATHER
  {
    const F = D.maps.flats;
    const wh = (F.facades || []).find(f => f.x0 === 112 && f.y1 === 78); if (wh) wh.sign = 'WAVE 9 EFFECTS (CLOSED)';
    F.paint.push(['D', 131, 78, 131, 78], ['B', 113, 81, 117, 85], ['ht', 8, 113, 81, 117, 85]);
    F.facades.push({ x0: 113, x1: 117, y1: 85, style: 'cabin', col: [120, 110, 90], sign: 'BRIDGE KEEPER' });
    F.objs.push(X('fx_door', 131, 78, 'fxstudio', 'door'), S('fxdoor', 131.5, 79.6, 'down'),
      N('bk_keeper', 'fisher', 115, 86.6), P('tv', 111.8, 86.4, { id: 'bk_tv', act: 'bk_tv', label: 'WATCH' }), W('notice', 116, 85, { read: 'bk_police', if: { not: 'keeper_cleared' } }),
      P('bench', 118.8, 86.6));
  }
  who('THE BRIDGE KEEPER', 'fisher');
  D.scripts.bk_keeper = [
    { if: { flag: 'keeper_cleared' }, who: 'THE BRIDGE KEEPER', say: ['They took the notice down this morning. Nobody said sorry. A man from WAVE 9 brought a fruit basket and took a photo of me holding it.', 'Forty years on that bridge. It\'s never moved. Not an inch. It\'s not even a lifting bridge. Thank you.'] },
    { who: 'THE BRIDGE KEEPER', say: ['You\'ve seen it? On the telly? My bridge, falling in the canal, with the 41 bus still on it.', 'I watched it on that set while the 41 went over the real one, right there. Full of people. Nobody fell anywhere.', 'They\'re saying I opened it with the buses on. It\'s not a lifting bridge. It has never been a lifting bridge. I\'m suspended "pending".'] },
  ];
  D.scripts.bk_tv = [
    { if: { noClue: 'collapse_footage' }, say: ['A portable telly on the keeper\'s step, showing WAVE 9. BREAKING: THE CANAL BRIDGE COLLAPSES. LIVE.', 'The middle span drops, slowly, like a biscuit in tea. A bus slides off the end. The picture is perfect, and a little too steady.', 'Behind the falling bridge, the Glowworks chimney stands exactly behind the left-hand tower. Over the top of the set, the real bridge is standing, and a real bus is crossing it.'], do: { clue: 'collapse_footage' } },
    { say: ['WAVE 9 is showing the collapse again. It is always showing the collapse. The real bridge, over the top of the set, is still there.'] },
  ];
  read('bk_police', 'notice', 'A POLICE NOTICE', ['THE BRIDGE KEEPER IS SUSPENDED PENDING INQUIRY INTO THE OPENING OF THE BRIDGE WITH VEHICLES UPON IT. (The bridge does not open.)']);
  // the studio: New Avalon in miniature, a backdrop of the real skyline, and a gantry with three camera mounts
  {
    const SW = 44, SH = 32, paint = [['fill', '#'], ['c', 1, 1, SW - 2, SH - 2], ['c', 21, SH - 1, 22, SH - 1]], objs = [];
    // the model: little blocks of city, streets between, the canal, the bridge and its two towers, the Glowworks chimney
    const blocks = [[6, 5, 8, 7, 5], [10, 5, 12, 6, 3], [14, 5, 16, 8, 6], [18, 5, 19, 6, 4], [24, 5, 26, 7, 4], [28, 5, 29, 8, 7], [33, 5, 36, 7, 4],
      [6, 10, 7, 12, 4], [9, 10, 12, 12, 3], [14, 10, 16, 12, 5], [24, 10, 26, 12, 3], [28, 10, 30, 12, 5], [33, 10, 36, 12, 6],
      [6, 19, 8, 21, 3], [10, 19, 13, 21, 4], [15, 19, 17, 21, 5], [27, 19, 29, 21, 4], [31, 19, 33, 21, 3], [35, 19, 37, 21, 5]];
    for (const [x0, y0, x1, y1, h] of blocks) paint.push(['B', x0, y0, x1, y1], ['ht', h, x0, y0, x1, y1]);
    paint.push(['~', 5, 15, 38, 16], ['B', 22, 14, 22, 14], ['ht', 9, 22, 14, 22, 14], ['B', 26, 17, 26, 17], ['ht', 9, 26, 17, 26, 17], ['B', 31, 3, 31, 3], ['ht', 16, 31, 3, 31, 3]);
    paint.push(['deck', 3, 23, 15, 25, 16, 'b']);                                                              // the model bridge
    // the gantry: along the south side a storey up, with a spur out over the model, and a ladder at the west end
    paint.push(['deck', 16, 3, 24, 39, 25, 'm'], ['deck', 16, 20, 17, 21, 23, 'm'], ['ramp', 0, 16, 3, 26, 3, 26, 'n', 'ladder']);   // 2 wide: the mounts sit on the south rail
    objs.push(S('door', 21.9, 29.6, 'up'), X('fx_out', 21, SH - 1, 'flats', 'fxdoor', { tw: 2 }),
      W('greenscreen', 21, 0, { read: 'fx_backdrop' }), P('studiolight', 4, 2), P('studiolight', 39, 2), P('studiolight', 39, 28),
      P('studiocam', 8, 25.4, { z: 16, id: 'fx_cam_w', act: 'fx_cam_w', label: 'LOOK THROUGH' }), P('studiocam', 20.5, 17.2, { z: 16, id: 'fx_cam_c', act: 'fx_cam_c', label: 'LOOK THROUGH' }),
      P('studiocam', 34, 25.4, { z: 16, id: 'fx_cam_e', act: 'fx_cam_e', label: 'LOOK THROUGH' }),
      N('fx_maker', 'librarian', 10, 27.4, { face: 'up' }), N('fx_gaffer', 'tech', 38, 28.4, { face: 'left' }), P('table2', 12.6, 27.6, { read: 'fx_bench' }), P('boxes', 40, 22, { read: 'fx_crates' }),
      P('candles', 16.6, 9.4, { show: { clue: 'model_shot' }, read: 'fx_curtains' }), L(16, 9, 10, '#ffe09a', { if: { clue: 'model_shot' } }),
      L(21, 4, 40, '#e8f0ff'), L(21, 26, 30, '#ffe0b0'), Z('fxz', 0, 0, SW - 1, SH - 1, { set: 'fxstudio_in', area: 'STAGE 2: NEW AVALON (1:50)' }));
    D.maps.fxstudio = { name: 'WAVE 9 EFFECTS - STAGE 2', size: [SW, SH], theme: 'studio', wallH: 24, dark: 0.45, music: 'tense', peaceful: true, paint, objs };
  }
  read('fx_backdrop', 'note', 'THE BACKDROP', ['A painted cloth the width of the stage: the real New Avalon skyline at dusk, every chimney and water tower in place. The Glowworks chimney is painted a little brighter than the rest.']);
  read('fx_bench', 'note', 'THE MODEL MAKER\'S BENCH', ['Tweezers, tiny buses, a tray of tiny people sorted by coat colour, and a set of photographs of real windows. Some of the photographs were taken from inside the rooms.']);
  read('fx_crates', 'note', 'CRATES', ['Stencilled WAVE 9 - EFFECTS - STAGE 2. One is labelled "BRIDGE (SPARE)". One is labelled "BRIDGE (SPARE) (2)". One is labelled "NEXT".']);
  read('fx_curtains', 'note', 'A TINY WINDOW', ['The power has been cut, and one tiny window in the model is lit. Behind it, in miniature, a pair of curtains.', 'You know those curtains. They are yours. Somebody has even got the tear in the left one right.']);
  const cam = (lines, ok) => ok
    ? [{ if: { noClue: 'model_shot' }, say: lines.concat(['It is the shot. The same water, the same crack in the span, the same tiny 41 bus. The Glowworks chimney stands exactly behind the left-hand tower.', 'Somebody at the back says "that\'s a wrap", and the power goes off all over the stage.']), do: { clue: 'model_shot' } },
      { say: ['Through the viewfinder: the broadcast, frame for frame. The chimney exactly behind the left tower.'] }]
    : [{ say: lines.concat(['Close. Not the shot. In the broadcast the Glowworks chimney stood exactly behind the left-hand tower.']) }];
  D.scripts.fx_cam_w = cam(['You put your eye to the west mount. The model bridge, side on. The Glowworks chimney on the backdrop sits way off to the right of both towers.'], false);
  D.scripts.fx_cam_c = cam(['You put your eye to the mount out over the model. Looking straight down the canal: the chimney stands neatly between the two towers.'], false);
  D.scripts.fx_cam_e = cam(['You put your eye to the east mount. The bridge from the south-east, the backdrop behind it...'], true);
  who('THE MODEL MAKER', 'librarian'); who('THE GAFFER', 'tech');
  D.scripts.fx_maker = [
    { if: { clue: 'model_shot' }, who: 'THE MODEL MAKER', say: ['You found the mount. Nobody finds the mount. I\'ll be told off.', 'They send me photographs of windows, you know. Every window in the city. I don\'t ask where from. I put the curtains in. That\'s my job. The curtains.'] },
    { who: 'THE MODEL MAKER', say: ['Mind the canal, it\'s real water. Forty litres. The city in one-to-fifty, every building, every window.', 'We do the weather here. Storms, floods, collapses. They tell us on Monday what is going to happen on Thursday, and we make it happen on a table on Tuesday.', 'Three mounts on the gantry. Only one of them is ever used. I\'m not allowed to say which.'] },
  ];
  D.scripts.fx_gaffer = [{ who: 'THE GAFFER', say: ['Stage 2\'s closed. Has been since 1983. We\'re not here. The lights aren\'t on. Mind the ladder, it\'s the only way up the gantry.'] }];
  Object.assign(D.clues, {
    collapse_footage: { kind: 'doc', title: 'THE COLLAPSE ON WAVE 9', text: 'Live pictures of the canal bridge falling with the 41 bus on it, shown while the real bridge stood, and real buses crossed it. Behind the falling span, the Glowworks chimney exactly behind the left-hand tower.', img: 'photo' },
    model_shot: { kind: 'doc', title: 'THE SHOT FROM THE EAST MOUNT', text: 'From the east camera mount on Stage 2\'s gantry, the 1:50 model frames exactly like the broadcast: the same crack in the span, the same little bus, the chimney exactly behind the left tower.', img: 'photo' },
  });
  Object.assign(D.hyps, {
    x_tablecollapse: { a: 'collapse_footage', b: 'model_shot', title: 'THE COLLAPSE WAS SHOT ON A TABLE', text: 'The bridge never fell. WAVE 9 dropped a 1:50 model in forty litres of water on Stage 2 and called it live. The keeper was blamed for a disaster that was made on a Tuesday.', do: { set: 'keeper_cleared', obs: 5 } },
  });
  Q('standby', 'STAND BY FOR WEATHER', { flag: 'flats_in' }, [
    ['Watch the collapse on WAVE 9.', { clue: 'collapse_footage' }, 'The bridge keeper\'s telly, by the canal bridge in the Flats.'],
    ['Find where it was made.', { flag: 'fxstudio_in' }, 'The warehouse by the canal: WAVE 9 EFFECTS (CLOSED).'],
    ['Recreate the shot.', { clue: 'model_shot' }, 'Up the ladder onto the gantry. Three camera mounts. In the broadcast the chimney stands exactly behind the left tower.'],
    ['Clear the bridge keeper.', { hyp: 'x_tablecollapse' }, 'The broadcast and the shot, on your board.'],
  ]);

  // =================================================================== THE NIGHT DIRECTORY
  {
    const A = D.maps.avalon;
    A.paint.push(['P', 135, 0, 136, 1]);                    // a gap in the north row, out of the plaza (atlas.js: it sits west of the Mercy Hill gate)
    A.objs.push(X('lamplight', 135, 0, 'nightblock', 'fromcity', { tw: 2 }), S('lamplight', 135.9, 2.6, 'down'), P('sign', 138.4, 2.4, { read: 'nd_citysign' }));
    const NW = 56, NH = 34, paint = [['fill', '#'], ['d', 1, 1, NW - 2, 3], [':', 1, 24, NW - 2, 25], ['o', 1, 26, NW - 2, 29], [':', 1, 30, NW - 2, 31], [':', 27, 32, 28, NH - 1]], objs = [], facades = [];
    // five buildings, numbers 1 to 10 (no 9), with gaps between them; roofs you can walk on
    const B = [[2, 11, 16, '1-2', [150, 110, 90]], [13, 22, 24, '3-4', [130, 120, 112]], [24, 33, 24, '5-6', [118, 100, 96]], [35, 44, 24, '7-8', [140, 126, 104]], [46, 53, 16, '10', [124, 112, 120]]];
    for (const [x0, x1, h, no, col] of B) { paint.push(['B', x0, 5, x1, 23], ['ht', h, x0, 5, x1, 23], ['roof', x0, 5, x1, 23]); facades.push({ x0, x1, y1: 23, style: 'brick', col, sign: 'No. ' + no }); }
    for (const x of [12, 23, 34, 45]) paint.push([':', x, 4, x, 23]);                                         // the gaps
    // fire escapes: every building has one. Only No. 3-4's gets you anywhere: a plank crosses from its roof to 5-6
    paint.push(['ramp', 0, 16, 4, 23, 4, 23, 'n', 'ladder'], ['ramp', 0, 24, 15, 23, 15, 23, 'n', 'ladder'], ['ramp', 0, 24, 37, 23, 37, 23, 'n', 'ladder'], ['ramp', 0, 16, 48, 23, 48, 23, 'n', 'ladder'],
      ['deck', 24, 23, 9, 23, 10, 'b']);
    // 5-6's own fire escape stops at a landing: the top flight was taken away
    paint.push(['ramp', 0, 12, 26, 23, 26, 23, 'n', 'ladder']);
    // the roof flat on 5-6: a brick housing with a door that is only there after dark
    paint.push(['lv', 24, 27, 6, 30, 8], ['ht', 8, 27, 6, 30, 8], ['noroof', 27, 6, 30, 8]);
    const doors = B.map(([x0, x1]) => [Math.floor((x0 + x1) / 2), 23, 'boarded']);
    objs.push(S('fromcity', 27.9, 30.6, 'up'), X('nd_out', 27, NH - 1, 'avalon', 'lamplight', { tw: 2 }),
      W('mapboard2', 31, 23, { id: 'nd_dir', act: 'nd_dir', label: 'READ' }), P('van', 18, 28.6, { read: 'nd_van' }), N('nd_driver', 'mailman', 22, 25.2),
      P('streetlamp', 8, 24.6), P('streetlamp', 20, 24.6), P('streetlamp', 32, 24.6), P('streetlamp', 44, 24.6),
      // the roofs: water tanks, each stencilled with its number
      P('barrel', 18, 7, { read: 'nd_tank4' }), P('barrel', 40, 7, { read: 'nd_tank8' }), P('barrel', 6, 8, { read: 'nd_tank2' }), P('barrel', 31, 11, { read: 'nd_tank6' }),
      P('laundry', 8, 12), P('pigeons', 50, 10), P('chimney', 42, 15), P('lawnchair', 16, 14), P('skylight', 38, 18),
      W('staffdoor', 28, 8, { show: { night: true }, read: 'nd_door' }), P('lamp', 30, 9.4, { show: { night: true } }), N('nd_hale', 'curator', 28.5, 9.8, { show: { night: true } }),
      L(30, 9, 20, '#ffd27a', { night: true }), L(8, 24, 26, '#ffd9a0'), L(20, 24, 26, '#ffd9a0'), L(32, 24, 26, '#ffd9a0'), L(44, 24, 26, '#ffd9a0'),
      Z('ndz', 0, 0, NW - 1, NH - 1, { set: 'nightblock_in' }), Z('nda', 23, 4, 34, 23, { area: 'No. 5-6, THE ROOF' }));
    D.maps.nightblock = { name: 'LAMPLIGHT ROW', size: [NW, NH], theme: 'street', wallH: 16, dark: 0.6, dayDark: 0.15, outdoor: true, music: 'night', dayMusic: 'tense', peaceful: true, paint, objs, facades, doors };
    D.places.push({ id: 'nightblock', name: 'LAMPLIGHT ROW (UP FROM THE SQUARE)', map: 'nightblock', at: 'fromcity', req: { flag: 'nightblock_in' } });
  }
  read('nd_citysign', 'sign', 'LAMPLIGHT ROW', ['LAMPLIGHT ROW. Nos. 1-10. The lamps come on at dusk. Please wait for the lamps.']);
  read('nd_van', 'note', 'THE COURIER\'S VAN', ['SWIFTDROP COURIERS. On the dashboard, a parcel addressed to "No. 9, Lamplight Row". On the parcel, in a different hand: "AFTER DARK".']);
  read('nd_tank2', 'note', 'A WATER TANK', ['Stencilled 2. Pigeons have opinions about it.']);
  read('nd_tank4', 'note', 'A WATER TANK', ['Stencilled 4, big and white, and a little crooked: the 4 leans to the right, like in the photo.']);
  read('nd_tank6', 'note', 'A WATER TANK', ['Stencilled 6. It is warm, as if somebody has just run a bath.']);
  read('nd_tank8', 'note', 'A WATER TANK', ['Stencilled 8, neatly. Too neatly to be the one in the photo.']);
  read('nd_door', 'note', 'A GREEN DOOR', ['A green door in the brick housing on the roof of No. 5-6, with a lamp beside it. By day there is only brick here. A brass number: 9.']);
  D.scripts.nd_dir = [
    { if: { night: true }, say: ['The directory, lit by the streetlamp: 1, 2, 3, 4, 5, 6, 7, 8, and then a line that was not there by day:', '"9 - R. HALE - THE ROOF."', 'Then 10.'], do: { set: 'nd_nine' } },
    { say: ['The building directory: 1, 2, 3, 4, 5, 6, 7, 8, 10. There is a gap between 8 and 10 the width of one line, as if a name was taken out.'], do: { set: 'nd_day' } },
  ];
  who('THE SWIFTDROP DRIVER', 'mailman');
  D.scripts.nd_driver = [
    { if: { flag: 'nd_delivered' }, who: 'THE SWIFTDROP DRIVER', say: ['Did you find nine? Don\'t tell me. Better I don\'t know. I\'ve marked it DELIVERED. It feels true.'] },
    { if: { noClue: 'nd_photo' }, who: 'THE SWIFTDROP DRIVER', say: ['Number nine, Lamplight Row. Nine! There\'s one to eight and then ten. I\'ve been up and down this row since lunch.', 'The customer sent a photo of her door, look. Green door, a lamp, and right behind it the top of a water tank with a 4 on it. A crooked 4.', 'Night shift says you can only find nine once the lamps are on. I don\'t do nights. You have it.'], do: { clue: 'nd_photo' } },
    { who: 'THE SWIFTDROP DRIVER', say: ['Green door, a lamp, a tank with a crooked 4 right behind it. Lamps on. That\'s all I\'ve got.'] },
  ];
  D.items.hale_letter = { name: 'A LETTER WITH NO ADDRESS', desc: 'From R. Hale, No. 9 Lamplight Row (the roof, after dark). To her sister, Mrs Pell, Lot 7, the Quiet Mile. She asked you to leave her address off the envelope. You did.' };
  who('ROWAN HALE (No. 9)', 'curator');
  D.scripts.nd_hale = [
    { if: { not: 'nd_met_hale' }, who: 'ROWAN HALE (No. 9)', say: ['You came up the right fire escape. Most people try the corner, or my neighbour\'s, and stand on the wrong roof all night.',
      'No. 9 is only here after dark. It was the arrangement. In 1984 they took the number off the row and paid me to stay on it, up here, where nobody looks.',
      'Will you take a letter? To my sister. Mrs Pell, Lot 7, on the Quiet Mile. She answers to Darn now.', 'Leave my address off the envelope. Please. If she knows where I am, they\'ll know she knows.'], do: { set: 'nd_met_hale', give: 'hale_letter' } },
    { if: { flag: 'nd_delivered' }, who: 'ROWAN HALE (No. 9)', say: ['She wrote back? No. She won\'t. She can\'t. But she read it. I can tell. The lamp burns brighter.'] },
    { who: 'ROWAN HALE (No. 9)', say: ['Lot 7. The Quiet Mile. No address on it. Thank you.'] },
  ];
  // Mrs Pell, on the Quiet Mile, gets her sister's letter
  if (D.scripts.qm_neighbour) D.scripts.qm_neighbour.unshift({ if: { item: 'hale_letter' }, who: 'MRS PELL, LOT 7', say: ['A letter? Nobody writes to Lot 7. (She turns it over. No address. Her hands go still.)', 'That is Rowan\'s writing. My sister. She went in \'84. She said she\'d write "when the lamps came on". I never knew what she meant.',
    'There\'s no address on it. Of course there isn\'t. That\'s how I know it\'s really her.'], do: { take: 'hale_letter', set: 'nd_delivered', obs: 4 } });
  Object.assign(D.clues, {
    nd_photo: { kind: 'doc', title: 'THE CUSTOMER\'S PHOTO', text: 'Sent to the SwiftDrop driver by the customer at No. 9 Lamplight Row: a green door, a lamp, and right behind the door the top of a water tank with a crooked 4 on it.', img: 'photo' },
  });
  Q('nightdir', 'THE NIGHT DIRECTORY', { flag: 'nightblock_in' }, [
    ['Read Lamplight Row\'s directory by day.', { flag: 'nd_day' }, 'The board by the door of No. 5-6.'],
    ['Read it again after the lamps come on.', { flag: 'nd_nine' }, 'Same board, after dark.'],
    ['Get the customer\'s photo from the courier.', { clue: 'nd_photo' }, 'The SwiftDrop driver by the van.'],
    ['Find the door to No. 9.', { flag: 'nd_met_hale' }, 'After dark, on a roof. Which roof has the crooked 4 right behind it, and which fire escape gets you there?'],
    ['Deliver the letter, with no address on it.', { flag: 'nd_delivered' }, 'Mrs Pell, Lot 7, the Quiet Mile.'],
  ]);
  // the lead: a courier firm texts you (texts.js shows it like any text)
  D.texts.push({ id: 'nd_lead', from: 'SWIFTDROP COURIERS', req: { flag: 'district_in' }, pool: true, t: 'Hi! Our driver cannot locate No. 9, Lamplight Row (top of Midtown, Grid side). Customers in your area have rated you HELPFUL. Can you assist? Reply not required.' });

  // ------------------------------------------------------------------ the news and the questions
  if (D.feed) D.feed.push(
    { a: 'wave9', t: 'BREAKING: the canal bridge in the Flats has COLLAPSED. Live pictures now. Bridge keeper suspended.', req: { flag: 'flats_in' } },
    { a: 'gordo', t: 'i am ON the canal bridge right now. on the 41. it is completely fine?? why is it on the telly falling down', req: { flag: 'flats_in' } },
    { a: 'hush', t: 'the city has a model of itself. somewhere. with every window in it. somebody does the curtains', req: { clue: 'model_shot' } },
    { a: 'city', t: 'BELLWETHER CUT: the locks are closed to visitors for the residents\' protection. There are no residents.', req: { flag: 'floodline_in' } },
  );
  if (D.asks) D.asks.push({ when: { flag: 'flood_rung' }, q: 'Eight surveyors in eight locks. Who holds the keys to the other seven?', ans: null },
    { when: { clue: 'model_shot' }, q: 'The crate on Stage 2 says NEXT. What disaster is already on the table?', ans: null },
    { when: { flag: 'nd_delivered' }, q: 'Who else on Lamplight Row is only there after dark?', ans: null });
  D.areaSub = Object.assign(D.areaSub || {}, { floodline: 'THE SURVEY DISTRICT (FLOODED 1984)', floodline_high: 'THE LOCK IS FULL', floodline_low: 'THE OLD STREET', fxstudio: 'STAGE 2. NOT IN USE SINCE 1983.', nightblock: 'PLEASE WAIT FOR THE LAMPS' });
})(typeof window !== 'undefined' ? window : globalThis);
