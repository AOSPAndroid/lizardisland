// It doesn't always rain in New Avalon. It only always has. A shower now and then, the streets dry out after, and dry streets don't have to be drawn twice.
(() => {
const G = RH.gfx, U = G.u, { clamp } = RH, OWN = { city: 1, home: 1, voxflat: 1 }; let was = -1, wet = -1;
// S.wx: on, t seconds left of it, k how hard it's coming down, p how wet the ground is
RH.weather = (dt, W) => {
  if (!W || !W.env) return; const x = RH.S.wx ||= { on: 1, t: 100, k: 1, p: 1 }, own = OWN[W.id] || W.def.sky; if (!RH.busy()) x.t -= dt; if (x.t < 0) { x.on = x.on ? 0 : 1; x.t = x.on ? 80 + Math.random() * 110 : 280 + Math.random() * 380; }
  x.k = clamp(x.k + (x.on ? 1 : -1) * dt / 16); x.p = clamp(x.p + (x.k > .3 ? dt / 24 : -dt / 75)); const k = own ? x.k : 1, p = own ? (x.p < .05 ? 0 : x.p) : 1;
  if (W.env.rain && (Math.abs(k - was) > .02 || (k === 0 || k === 1) && k !== was)) { was = k; G.rain.geometry.setDrawRange(0, Math.round(420 * k) * 2); if (RH.audio.pour) RH.audio.pour(k); }
  if (own && W.env.wet && (p !== wet || W !== RH.weather.W)) { wet = p; RH.weather.W = W; U.uWet.value = W.env.wet * p; G.pPlate.u.ssr.value = G.noWet || !p ? 0 : W.env.ssr; }
  if (!own && was !== 1) { was = 1; G.rain.geometry.setDrawRange(0, 840); if (RH.audio.pour) RH.audio.pour(1); }
};
RH.raining = () => (RH.S.wx ? RH.S.wx.k : 1);
})();
