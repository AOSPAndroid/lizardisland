// Your phone. It rings, it gets texts, and it isn't always you holding it.
(() => {
const TX = RH.TEXTS = {}, CL = RH.CALLS = {}, CT = RH.CONTACTS = {};
// a text:  RH.text(id, from, need, words, { pool: 1, reply: { YES: 'what comes back', NO: { t: 'what comes back', tip: 'theory', job: 'jobid', do: (S) => {} } }, area: 'city', after: 90 })
RH.text = (id, from, need, t, o = {}) => { TX[id] = { id, from, need, t, ...o }; };
// a call:  RH.call(id, from, need, [[who, words], …], { auto: 1, ask: ['Yes', 'No'], back: [[…lines], […lines]], do: (S, pick) => {}, area: 'city' })
RH.call = (id, from, need, l, o = {}) => { CL[id] = { id, from, need, l, ...o }; };
// somebody you can ring:  RH.contact('MRS. OKAFOR', { cast: 'okafor', i: 0, need: (S) => bool, lines: [[[who, words], …], …], fn: async () => {} })
RH.contact = (n, o) => { CT[n] = { n, ...o }; };
})();
