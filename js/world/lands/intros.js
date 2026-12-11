/* ---------- The ways into the later acts, on Hearthmoor's map. ---------- */
/* Each later act starts with the same walk from the village before its loading line (INTRO.d deep): the Northwood
   past the North Road's gate, the Hill-Foot past the West Road (js/world/lands/west.js paints it), and the Greywood
   past the South Road's gate (js/world/lands/greywood.js). The north and south ways are only as wide as the village
   (INTRO.x0 to INTRO.x1), walled on their open sides; what lies beyond the walls, above and below Act 1's lands and
   in the hills' corners, is thicket and rock nobody walks. */
const INTRO = { d: 700, x0: 0, x1: 1252 };
/* the corridors' side walls: a line that wanders a little, made of rows of circles like the borders */
const INWALL = [
  { x: INTRO.x1, y: [-INTRO.d, 10], f: wander(91, 26), kind: 'wood' }, // the Northwood's east side
  { x: INTRO.x1, y: [1790, 1800 + INTRO.d], f: wander(97, 26), kind: 'grey' }, // the Greywood's east side
  { x: INTRO.x0, y: [1790, 1800 + INTRO.d], f: wander(103, 22), kind: 'rock' }, // the Greywood's west side
];
const inWallX = (W, y) => W.x + W.f(y);
function prepIntros(M) {
  /* the ground beyond the walls: solid */
  M.sol.r.push(
    [INTRO.x1 + 60, -INTRO.d, SXE - INTRO.x1 - 60, INTRO.d - 50],
    [INTRO.x1 + 60, 1850, SXE - INTRO.x1 - 60, INTRO.d],
    [M.x0, 1850, INTRO.x0 - 40 - M.x0, INTRO.d]
  );
  for (const W of INWALL)
    for (let y = W.y[0]; y <= W.y[1]; y += 16) {
      const x = inWallX(W, y);
      M.sol.c.push([x, y, 20], [x + 20, y, 20], [x + 40, y, 20], [x - 20, y, 18]);
    }
  /* the Northwood: a forest the North Road runs up through, thinning near the road */
  S = 6800;
  const T = [];
  for (let i = 0; i < 230; i++) {
    const x = rs(INTRO.x0 + 40, INTRO.x1 - 40),
      y = rs(-INTRO.d + 20, -60);
    const dr = Math.abs(x - NGATE - Math.sin(y * 0.006) * 30);
    if (dr < 70 || (dr < 160 && R() < 0.6)) continue;
    T.push([x, y, rs(0.8, 1.2), R() < 0.45 ? 'pine' : 'oak']);
  }
  M.itrees = T.sort((a, b) => a[1] - b[1]);
  for (const [x, y, s] of M.itrees) M.sol.c.push([x, y - 4, 8 * s]);
}
const nwRoadX = y => NGATE + Math.sin(y * 0.006) * 30; // the North Road through the Northwood
function paintIntros(w, M, props) {
  S = 6900;
  const d = INTRO.d;
  /* ----- the Northwood ----- */
  const g = w.createLinearGradient(0, -d, 0, 0);
  g.addColorStop(0, '#3e6a30');
  g.addColorStop(1, '#4a7a36');
  w.fillStyle = g;
  w.fillRect(INTRO.x0, -d, INTRO.x1 - INTRO.x0 + 80, d);
  for (let i = 0; i < 400; i++)
    ell(
      w,
      rs(INTRO.x0, INTRO.x1),
      rs(-d, 0),
      rs(16, 46),
      rs(6, 16),
      R() < 0.5 ? 'rgba(40,70,30,.3)' : 'rgba(110,150,70,.2)'
    );
  for (let i = 0; i < 60; i++) glow(w, rs(INTRO.x0, INTRO.x1), rs(-d, 0), rs(30, 80), '255,240,190', 0.06);
  w.lineCap = 'round';
  w.lineWidth = 1.5;
  for (let i = 0; i < 3000; i++) {
    const x = rs(INTRO.x0, INTRO.x1),
      y = rs(-d, 0);
    w.strokeStyle = R() < 0.5 ? 'rgba(120,170,90,.45)' : 'rgba(80,120,60,.45)';
    w.beginPath();
    w.moveTo(x, y);
    w.lineTo(x + rs(-3, 3), y - rs(4, 9));
    w.stroke();
  }
  const road = [];
  for (let y = 10; y >= -d - 10; y -= 40) road.push([nwRoadX(y), y]);
  trail(w, road, 30);
  /* ----- beyond the walls: the old forest's canopy above Act 1's lands, a burnt thicket below them, rock below the
     Hill-Foot ----- */
  {
    const x0 = INTRO.x1 + 20;
    w.fillStyle = '#22381e';
    w.fillRect(x0, -d, SXE - x0, d - 10);
    for (let i = 0; i < 900; i++) {
      const x = rs(x0, SXE),
        y = rs(-d, -30);
      circ(w, x, y, rs(18, 36), R() < 0.5 ? '#2a4a24' : '#305428');
      if (R() < 0.3) circ(w, x - 6, y - 8, rs(8, 14), 'rgba(120,170,90,.25)');
    }
    w.fillStyle = '#3a3430';
    w.fillRect(x0, 1830, SXE - x0, d);
    for (let i = 0; i < 700; i++) {
      const x = rs(x0, SXE),
        y = rs(1830, 1800 + d);
      if (props) deadTree(w, x, y, rs(0.6, 1));
      else circ(w, x, y, rs(10, 20), 'rgba(70,62,56,.6)');
    }
    w.fillStyle = '#5a5850';
    w.fillRect(M.x0, 1830, INTRO.x0 - M.x0, d);
    for (let i = 0; i < 260; i++)
      rockAt(w, rs(M.x0, INTRO.x0 - 30), rs(1840, 1800 + d), rs(14, 30), '#6a665c', '#848074');
  }
  if (!props) return;
  /* the Northwood's trees, then the corridors' walls over everything */
  for (const [x, y, s, k] of M.itrees) (k === 'pine' ? pineTree : oakTree)(w, x, y, s);
  for (const W of INWALL) {
    const P = [];
    for (let y = W.y[0]; y <= W.y[1]; y += 14) P.push([inWallX(W, y) + rs(-10, 10), y + rs(-6, 6)]);
    P.sort((a, b) => a[1] - b[1]);
    for (const [x, y] of P) {
      if (W.kind === 'rock') rockAt(w, x, y, rs(16, 26));
      else if (W.kind === 'wood') (R() < 0.5 ? pineTree : oakTree)(w, x, y, rs(0.9, 1.25));
      else {
        const t = gwT(M, y);
        if (t < 0.3) tree(w, x, y, rs(0.9, 1.2));
        else if (R() < 0.6) deadTree(w, x, y, rs(0.9, 1.2));
        else gorseAt(w, x, y, 1);
      }
    }
  }
}
