// The present goes wrong. The future's leaking into tonight, a bit at a time, and it's ever so sorry.
// Plan: rh/w/future/FUTURE.md, part 1. Ids start fn_. Owner: the now.js builder.
(() => {
// What all four future files share. Everything else about it is in FUTURE.md, section 3
const FU = RH.FU = {
  // S.fu: st the stage, hv when it was last worked out, t1 been and brought back once, plus one key a thing (see the table)
  s: () => (RH.S.fu ||= {}),
  has: (k) => (RH.S.fu || {})[k] || 0,
  set: (k, v = 1) => { FU.s()[k] = v; RH.save(); return v; },
  // 0 nothing yet .. 6 they know you know. It only moves when you've been home, and it never goes back
  stage: () => { const F = FU.s(), f = RH.S.f, hv = f.hv || 0; if (F.hv !== hv) { F.hv = hv; F.st = Math.max(F.st || 0, FU.work(hv, RH.truths())); } return F.st || 0; },
  work: (hv, t) => { const F = FU.s(), been = F.t1 || ((RH.S.ti || {}).seen || {}).a2207; return been && hv >= 11 && t >= 12 && F.dinner ? 6 : been && hv >= 8 && t >= 8 ? 5 : been && hv >= 6 && t >= 5 ? 4 : been ? 3 : hv >= 2 && t >= 1 ? 2 : hv >= 1 || t >= 1 ? 1 : 0; },
  at: (n) => FU.stage() >= n,
  // things that need the trail files: they load later
  late: (fn) => (RH.late ||= []).push(fn)
};
})();
