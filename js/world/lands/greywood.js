/* ---------- The Greywood: the way into Act 4, below Hearthmoor's fields. ---------- */
/* Past the South Road's gate (js/world/lands/border.js) a light wood runs down from the fields. The further south you
   walk, the greyer it gets: green oaks, then pale and leafless ones, then dead trunks and stumps in ash, with the
   South Road running down the middle. Hearthmoor's map holds most of it (y 1800 to 2500); the Burnt South's map holds
   its grey end (y 1600 to 1800, above the burnt ravine). On Hearthmoor's map it is only as wide as the village. Both paint it with the same painter, giving each band its
   share of the way from green to grey (t0 to t1). */
const GW_T = { over: [1800, 2500, 0, 0.8], south: [1600, 1800, 0.8, 1] };
/* how wide each map's band is: the village's width on Hearthmoor's map (js/world/lands/intros.js), the whole land above the ravine */
const gwX = M => (M.id === 'over' ? [INTRO.x0, INTRO.x1 + 40] : [-1400, SXE]);
/* how grey the wood is at world y in map M: 0 is Hearthmoor's green, 1 is the ash */
function gwT(M, y) {
  const [y0, y1, t0, t1] = GW_T[M.id];
  return t0 + ((Math.min(y1, Math.max(y0, y)) - y0) / (y1 - y0)) * (t1 - t0);
}
const gwMix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const gwCol = (t, a = 1) => {
  const S0 = [94, 140, 64],
    S1 = [110, 118, 78],
    S2 = [104, 98, 88],
    S3 = [86, 80, 76];
  const c =
    t < 0.3
      ? gwMix(S0, S1, t / 0.3)
      : t < 0.6
        ? gwMix(S1, S2, (t - 0.3) / 0.3)
        : gwMix(S2, S3, (t - 0.6) / 0.4);
  return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
};
function prepGreywood(M) {
  S = 6500;
  const [y0, y1] = GW_T[M.id];
  const [gx0, gx1] = gwX(M);
  const T = [];
  for (let i = 0; i < (M.id === 'over' ? 110 : 260); i++) {
    const x = rs(gx0 + 20, gx1 - 20),
      y = rs(y0 + 30, y1 - 20);
    if (Math.abs(x - SGATE) < 70 || poolClear(x, y)) continue;
    const t = gwT(M, y);
    if (R() < t * 0.35) continue; // thinner as it greys
    T.push([x, y, rs(0.75, 1.2), t]);
  }
  M.gtrees = T.sort((a, b) => a[1] - b[1]);
  for (const [x, y, s, t] of M.gtrees) M.sol.c.push([x, y - 4, (t > 0.4 ? 5 : 7) * s]);
}
function paintGreywood(w, M, props) {
  S = 6600;
  const [y0, y1] = GW_T[M.id];
  const [X0, XE] = gwX(M);
  const g = w.createLinearGradient(0, y0, 0, y1);
  for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, gwCol(gwT(M, y0 + ((y1 - y0) * i) / 8)));
  w.fillStyle = g;
  w.fillRect(X0, y0, XE - X0, y1 - y0);
  /* patches, light under the trees, then ash settling as it greys */
  for (let i = 0; i < 900; i++) {
    const x = rs(X0, XE),
      y = rs(y0, y1),
      t = gwT(M, y);
    ell(
      w,
      x,
      y,
      rs(16, 46),
      rs(6, 16),
      R() < 0.5 ? gwCol(Math.max(0, t - 0.15), 0.35) : gwCol(Math.min(1, t + 0.1), 0.3)
    );
    if (R() < t * 0.5)
      ell(w, x + rs(-20, 20), y + rs(-10, 10), rs(10, 30), rs(4, 10), 'rgba(170,166,158,.25)');
  }
  for (let i = 0; i < 120; i++) glow(w, rs(X0, XE), rs(y0, y1), rs(30, 90), '255,240,200', 0.05);
  w.lineCap = 'round';
  w.lineWidth = 1.5;
  for (let i = 0; i < 9000; i++) {
    const x = rs(X0, XE),
      y = rs(y0, y1),
      t = gwT(M, y);
    if (R() < t * 0.6) continue; // the grass gives out
    w.strokeStyle = gwCol(Math.max(0, t - 0.2), 0.5);
    w.beginPath();
    w.moveTo(x, y);
    w.lineTo(x + rs(-3, 3), y - rs(4, 9));
    w.stroke();
  }
  for (let i = 0; i < 300; i++) {
    const y = rs(y0, y1),
      t = gwT(M, y);
    if (R() > t) continue;
    circ(w, rs(X0, XE), y, rs(1, 2.2), 'rgba(200,196,188,.45)'); // ash on the ground
  }
  /* wild flowers where it is still green */
  for (let i = 0; i < 260; i++) {
    const y = rs(y0, y1);
    if (gwT(M, y) > 0.3) continue;
    circ(w, rs(X0, XE), y, 2, ['#f4e58a', '#f0a0b8', '#ffffff', '#b9a2f0'][i % 4]);
  }
  /* the South Road, its ruts and verges going grey too */
  trail(
    w,
    [
      [SGATE, y0 - 10],
      [SGATE + 6, (y0 + y1) / 2],
      [SGATE, y1 + 10],
    ],
    30
  );
  for (let i = 0; i < 120; i++) {
    const y = rs(y0, y1);
    circ(
      w,
      SGATE + rs(-14, 14),
      y,
      rs(1, 2.5),
      gwT(M, y) > 0.6 ? 'rgba(120,114,108,.5)' : 'rgba(80,62,40,.45)'
    );
  }
  if (!props) return;
  for (const [x, y, s, t] of M.gtrees) {
    if (t < 0.25) tree(w, x, y, s);
    else if (t < 0.45) (R() < 1.6 - t * 3 ? tree : deadTree)(w, x, y, s);
    else if (t < 0.85 || R() < 0.6) deadTree(w, x, y, s);
    else stumpAt(w, x, y, s);
  }
  /* pale leaves still falling where the green ends */
  for (let i = 0; i < 80; i++) {
    const y = rs(y0, y1),
      t = gwT(M, y);
    if (t < 0.2 || t > 0.6) continue;
    ell(w, rs(X0, XE), y, 2.5, 1.4, R() < 0.5 ? 'rgba(200,180,120,.7)' : 'rgba(170,160,140,.6)');
  }
}
