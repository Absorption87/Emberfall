/* ---------- Core helpers: DOM lookup, maths, the seeded random number generator used by land builders, and game events. ---------- */
const $ = s => document.querySelector(s);
const cv = $('#cv'),
  ctx = cv.getContext('2d');
const GCD = 1.2,
  TALK = 80,
  MEL = 22,
  SPD = 150,
  CAP = 30;
let S = 1;
const R = () => (S = (S * 16807) % 2147483647) / 2147483647,
  rs = (a, b) => a + R() * (b - a);
const rnd = (a, b) => a + Math.random() * (b - a),
  pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/* game events: a system reacts to something that happened by listening, instead of replacing
   another file's function. listen('travel',fn) then emit('travel',id,at). Listeners run in the order
   they were added, which is script order (index.html). Events: travel, questAccept, questDone, levelUp, kill, tick. */
const EVENTS = {};
const listen = (ev, fn) => {
  (EVENTS[ev] = EVENTS[ev] || []).push(fn);
};
const emit = (ev, ...a) => {
  const L = EVENTS[ev];
  if (L) for (const f of L) f(...a);
};
const esc = s =>
  String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const h2r = h => {
  const n = parseInt(h.slice(1), 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
};
const RD = [
  [330, 906],
  [420, 905],
  [800, 900],
  [1200, 900],
  [1333, 860],
  [1603, 960],
  [1900, 880],
  [2210, 930],
  [2521, 860],
  [2845, 950],
  [3155, 900],
  [3358, 900],
];
const roadY = x => {
  for (let i = 0; i < RD.length - 1; i++) {
    const a = RD[i],
      b = RD[i + 1];
    if (x >= a[0] && x <= b[0]) return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
  }
  return 900;
};
