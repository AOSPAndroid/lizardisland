// Scenery: the skies, the outlines of the places you can't get to from here, and sitting down to look at them.
// The plan: rh/w/scenery/PLAN.md (parts 1 to 4 are this file). Ids start sc_ . The save is S.sc, and only in here is it written.
//   RH.scenery.SKY[name]                       an hour: sky, haze, light, ink and fog together
//   RH.scenery.hour(name | null, k, secs)      go to it, or back to the place's own
//   RH.scenery.seat({ id, area, x, y, z, f, how, cam, sky, stay, again, late, away })   one place to sit. views1.js and views2.js call this
//   RH.scenery.sat                             the seat you're in, or null
// Loaded before views1.js and views2.js.
(() => {
RH.scenery ||= { SKY: {}, SEATS: {}, sat: null };
})();
