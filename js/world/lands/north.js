/* ---------- The Greenmarch: Act 2, Hearthmoor's land grown north (y from -1600 to 0). ---------- */
/* Hearthmoor's land reaches into negative y (MAPS.over.y0): the classic land keeps its coordinates, and the
   Greenmarch lies above it, behind a mossy ridge with one gate where the North Road leaves the market.
   West to east: Fellstead, the settlers' logging camp; the Elderwood, old forest pushing back; and the
   Greenheart, the oldest grove, where Thornheart keeps the green road. */
const NGATE = 575; // the North Road's gap in the ridge
const NROAD = [
  [575, 30],
  [580, -300],
  [600, -560],
  [640, -760],
  [1000, -780],
  [1300, -800],
  [1700, -720],
  [2100, -860],
  [2500, -800],
  [2900, -880],
  [3140, -840],
];
const NCAMP = [620, -770, 430, 330]; // Fellstead's clearing
const NBURN = [2000, -330, 270, 150]; // the Clearcutters' burnt ground
const NGROVE = [3200, -830, 300]; // the Greenheart grove
/* clear ground kept free of trees: echo stones, Old Hollowhorn's glade, nodes are scattered */
const NGLADES = [
  [1420, -1180, 90],
  [2240, -640, 80],
  [2980, -1300, 90],
  [1880, -1250, 150],
  [1240, -780, 70],
];
const NTENTS = [
  [420, -870],
  [520, -950],
  [355, -760],
];
const NLOGS = [
  [900, -690],
  [330, -620],
  [980, -880],
];
const NMILL = [800, -930];
const NFIRE = [610, -745];
function roadD(x, y) {
  let best = 1e9;
  for (let i = 0; i < NROAD.length - 1; i++)
    best = Math.min(best, segD(x, y, [...NROAD[i], ...NROAD[i + 1]]));
  return best;
}
const inEll = (x, y, e, k = 1) => ((x - e[0]) / (e[2] * k)) ** 2 + ((y - e[1]) / (e[3] * k)) ** 2 < 1;
const northOpen = () => !!(pl && pl.fl.act1);
function prepNorth(M) {
  S = 4100;
  /* the treeline between the old forest and the Greenmarch, and the fallen oak on the road: js/world/lands/border.js */
  /* trees: pines round Fellstead, old oaks in the Elderwood, giants ringing the Greenheart */
  const T = [],
    clear = (x, y, pad = 0) =>
      roadD(x, y) < 70 + pad ||
      inEll(x, y, NCAMP, 1.05) ||
      inEll(x, y, NBURN, 0.95) ||
      Math.hypot(x - NGROVE[0], y - NGROVE[1]) < NGROVE[2] + pad ||
      NGLADES.some(g => Math.hypot(x - g[0], y - g[1]) < g[2]) ||
      poolClear(x, y) ||
      M.npcs.some(n => Math.hypot(n.x - x, n.y - y) < 60);
  const add = (n, x0, x1, y0, y1, k, s0, s1) => {
    for (let i = 0; i < n; i++) {
      const x = rs(x0, x1),
        y = rs(y0, y1);
      if (!clear(x, y)) T.push([x, y, rs(s0, s1), k]);
    }
  };
  add(150, 20, 1206, -1590, -80, 'pine', 0.85, 1.25);
  add(430, 1206, 2400, -1590, -80, 'oak', 0.85, 1.3);
  add(260, 2400, 3610, -1590, -80, 'oak', 0.9, 1.4);
  for (let x = 30; x < SXE; x += rs(46, 70))
    T.push([x, rs(-1590, -1530), rs(1, 1.35), x < 1206 ? 'pine' : 'oak']);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * 6.283 + rs(-0.1, 0.1),
      r = NGROVE[2] + rs(60, 120),
      x = NGROVE[0] + Math.cos(a) * r,
      y = NGROVE[1] + Math.sin(a) * r * 0.85;
    if (roadD(x, y) > 70 && y < -70 && y > -1570) T.push([x, y, rs(1.1, 1.35), 'giant']);
  }
  M.ntrees = T.sort((a, b) => a[1] - b[1]);
  for (const t of M.ntrees)
    M.sol.c.push([t[0], t[1] - 4, (t[3] === 'giant' ? 30 : t[3] === 'oak' ? 10 : 8) * t[2]]);
  /* the camp */
  for (const [x, y] of NTENTS) M.sol.e.push([x, y - 8, 34, 16]);
  for (const [x, y] of NLOGS) M.sol.r.push([x - 36, y - 16, 72, 20]);
  M.sol.r.push([NMILL[0] - 78, NMILL[1] - 58, 156, 58]);
  M.sol.c.push([NFIRE[0], NFIRE[1], 16]);
  M.lights.push([NFIRE[0], NFIRE[1] - 10, 150], [NMILL[0] - 70, NMILL[1] - 30, 80], [440, -900, 70]);
}
/* a pine, an old oak, and a Greenheart giant */
function pineTree(w, x, y, s) {
  ell(w, x + 8 * s, y + 1, 18 * s, 7 * s, 'rgba(0,0,0,.3)');
  rrect(w, x - 3 * s, y - 14 * s, 6 * s, 15 * s, 2, '#4a3322');
  for (const [dy, hw, col] of [
    [-14, 17, '#1d3d26'],
    [-28, 14, '#22472b'],
    [-41, 10, '#285232'],
  ])
    poly(w, [x - hw * s, y + dy * s, x + hw * s, y + dy * s, x, y + (dy - 22) * s], col);
  poly(w, [x, y - 63 * s, x + 10 * s, y - 41 * s, x, y - 44 * s], 'rgba(255,255,255,.06)');
}
function oakTree(w, x, y, s) {
  ell(w, x + 12 * s, y + 2, 28 * s, 10 * s, 'rgba(0,0,0,.32)');
  rrect(w, x - 5 * s, y - 24 * s, 10 * s, 25 * s, 3, '#3e2c1e');
  line(w, x - 4 * s, y, x - 12 * s, y + 3 * s, '#3e2c1e', 3 * s);
  line(w, x + 4 * s, y, x + 11 * s, y + 4 * s, '#3e2c1e', 3 * s);
  for (const [dx, dy, r, col] of [
    [-14, -32, 18, '#1d4222'],
    [14, -34, 17, '#1d4222'],
    [0, -48, 21, '#23502a'],
    [-6, -40, 14, '#2c5e31'],
    [8, -52, 11, '#336a37'],
  ])
    circ(w, x + dx * s, y + dy * s, r * s, col);
  circ(w, x - 8 * s, y - 54 * s, 5 * s, 'rgba(190,230,140,.18)');
}
function giantTree(w, x, y, s) {
  ell(w, x + 22 * s, y + 4, 60 * s, 20 * s, 'rgba(0,0,0,.38)');
  for (const a of [-2.6, -2.0, -1.1, -0.5])
    line(w, x, y - 6 * s, x + Math.cos(a) * 54 * s, y + 4 * s + Math.sin(-a) * 4 * s, '#3a2a1c', 7 * s);
  rrect(w, x - 16 * s, y - 70 * s, 32 * s, 72 * s, 8, '#3c2b1d');
  rrect(w, x - 16 * s, y - 70 * s, 12 * s, 72 * s, 6, '#4a3624');
  for (const [dx, dy, r, col] of [
    [-34, -86, 34, '#1b3f22'],
    [34, -90, 32, '#1b3f22'],
    [0, -116, 40, '#214c28'],
    [-14, -100, 26, '#2a5c30'],
    [18, -124, 20, '#31683a'],
  ])
    circ(w, x + dx * s, y + dy * s, r * s, col);
  glow(w, x, y - 100 * s, 70 * s, '150,240,140', 0.12);
}
function trail(w, pts, wd) {
  w.lineCap = w.lineJoin = 'round';
  for (const [k, col] of [
    [12, 'rgba(60,45,25,.18)'],
    [4, '#7a6446'],
    [0, '#8e7550'],
    [-9, '#9c835c'],
  ]) {
    w.beginPath();
    w.moveTo(pts[0][0], pts[0][1]);
    for (const q of pts.slice(1)) w.lineTo(q[0], q[1]);
    w.strokeStyle = col;
    w.lineWidth = wd + k;
    w.stroke();
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i],
      [bx, by] = pts[i + 1],
      L = Math.hypot(bx - ax, by - ay);
    for (let n = L / 10; n > 0; n--) {
      const t = R();
      circ(
        w,
        ax + (bx - ax) * t + rs(-wd / 2.6, wd / 2.6),
        ay + (by - ay) * t + rs(-wd / 2.6, wd / 2.6),
        rs(0.8, 2),
        R() < 0.5 ? 'rgba(70,52,30,.45)' : 'rgba(220,200,160,.25)'
      );
    }
  }
}
function paintNorth(w, M, props) {
  S = 4200;
  const W = SXE,
    Y0 = HY0; // the Greenmarch's own extent: Hearthmoor's map paints the Northwood with this painter too
  /* the ground: sunlit clearing grass in the west, deep moss under the Elderwood, emerald in the Greenheart */
  const g = w.createLinearGradient(0, 0, W, 0);
  [
    [0, '#55843c'],
    [0.3, '#4a7a36'],
    [0.36, '#2f5a2c'],
    [0.64, '#28502a'],
    [0.7, '#24583a'],
    [1, '#1f4e34'],
  ].forEach(s => g.addColorStop(s[0], s[1]));
  w.fillStyle = g;
  w.fillRect(0, Y0, W, -Y0);
  for (let i = 0; i < 900; i++) {
    const x = R() * W,
      y = Y0 + R() * -Y0;
    glow(w, x, y, rs(40, 150), R() < 0.45 ? '230,250,190' : '0,0,0', R() < 0.45 ? 0.06 : 0.12);
  }
  w.lineCap = 'round';
  w.lineWidth = 1.6;
  for (let i = 0; i < 9000; i++) {
    const x = R() * W,
      y = Y0 + R() * -Y0;
    w.strokeStyle =
      x < 1206 ? 'rgba(170,210,110,.45)' : x < 2400 ? 'rgba(110,170,90,.4)' : 'rgba(120,210,150,.38)';
    w.beginPath();
    w.moveTo(x, y);
    w.lineTo(x + rs(-3, 3), y - rs(4, 9));
    w.stroke();
  }
  for (let i = 0; i < 500; i++) {
    const x = rs(1206, W),
      y = Y0 + R() * -Y0;
    ell(w, x, y, rs(10, 26), rs(5, 12), R() < 0.5 ? 'rgba(60,110,50,.35)' : 'rgba(30,60,30,.35)');
  }
  for (let i = 0; i < 260; i++)
    circ(w, R() * 1206, Y0 + R() * -Y0, 2, ['#f4e58a', '#ffffff', '#b9d0f0'][i % 3]);
  /* Fellstead: trampled earth, stumps where the forest stood */
  ell(w, NCAMP[0], NCAMP[1], NCAMP[2] + 16, NCAMP[3] + 12, 'rgba(70,52,30,.16)');
  ell(w, NCAMP[0], NCAMP[1], NCAMP[2], NCAMP[3], '#6e7a3e');
  for (let i = 0; i < 160; i++) {
    const a = R() * 6.283,
      r = Math.sqrt(R());
    ell(
      w,
      NCAMP[0] + Math.cos(a) * r * NCAMP[2],
      NCAMP[1] + Math.sin(a) * r * NCAMP[3],
      rs(10, 30),
      rs(5, 12),
      'rgba(140,110,70,.28)'
    );
  }
  const stump = (x, y, s = 1) => {
    ell(w, x + 3, y + 2, 12 * s, 5 * s, 'rgba(0,0,0,.3)');
    rrect(w, x - 9 * s, y - 9 * s, 18 * s, 10 * s, 3, '#5a4028');
    ell(w, x, y - 9 * s, 9 * s, 4 * s, '#c8a878');
    ell(w, x, y - 9 * s, 5 * s, 2 * s, '#a88858');
  };
  for (let i = 0; i < 46; i++) {
    const a = R() * 6.283,
      r = rs(0.35, 1.05),
      x = NCAMP[0] + Math.cos(a) * r * NCAMP[2],
      y = NCAMP[1] + Math.sin(a) * r * NCAMP[3];
    if (roadD(x, y) > 30) stump(x, y, rs(0.8, 1.2));
  }
  /* the Clearcutters' burnt ground */
  ell(w, NBURN[0], NBURN[1], NBURN[2] + 20, NBURN[3] + 14, 'rgba(30,24,20,.3)');
  ell(w, NBURN[0], NBURN[1], NBURN[2], NBURN[3], '#3e3a34');
  for (let i = 0; i < 120; i++) {
    const a = R() * 6.283,
      r = Math.sqrt(R());
    circ(
      w,
      NBURN[0] + Math.cos(a) * r * NBURN[2],
      NBURN[1] + Math.sin(a) * r * NBURN[3],
      rs(1, 3),
      R() < 0.4 ? 'rgba(255,140,60,.35)' : 'rgba(20,18,16,.5)'
    );
  }
  for (let i = 0; i < 14; i++) {
    const a = R() * 6.283,
      r = rs(0.2, 0.9),
      x = NBURN[0] + Math.cos(a) * r * NBURN[2],
      y = NBURN[1] + Math.sin(a) * r * NBURN[3];
    ell(w, x + 3, y + 2, 10, 4, 'rgba(0,0,0,.35)');
    rrect(w, x - 7, y - 14, 14, 15, 3, '#1e1a18');
    ell(w, x, y - 14, 7, 3, '#3a2a22');
  }
  /* the Greenheart: a ring of moss and stone, and roots that glow where the Ember's warmth comes up */
  glow(w, NGROVE[0], NGROVE[1], NGROVE[2] + 120, '120,230,150', 0.16);
  ell(w, NGROVE[0], NGROVE[1], NGROVE[2] * 0.82, NGROVE[2] * 0.62, '#2e6a3c');
  for (let i = 0; i < 26; i++) {
    const a = R() * 6.283,
      r0 = rs(30, 80),
      r1 = rs(160, NGROVE[2] * 0.95);
    line(
      w,
      NGROVE[0] + Math.cos(a) * r0,
      NGROVE[1] + Math.sin(a) * r0 * 0.7,
      NGROVE[0] + Math.cos(a) * r1,
      NGROVE[1] + Math.sin(a) * r1 * 0.7,
      'rgba(160,250,150,.28)',
      rs(2, 4)
    );
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.283,
      x = NGROVE[0] + Math.cos(a) * NGROVE[2] * 0.7,
      y = NGROVE[1] + Math.sin(a) * NGROVE[2] * 0.52;
    ell(w, x + 6, y + 2, 12, 4, 'rgba(0,0,0,.35)');
    rrect(w, x - 8, y - 30, 16, 31, 5, '#5a6458');
    rrect(w, x - 8, y - 30, 6, 31, 3, '#6e786c');
    circ(w, x - 2, y - 24, 2.5, 'rgba(140,240,140,.6)');
  }
  /* the North Road (the treeline it passes through is js/world/lands/border.js) */
  trail(w, NROAD, 26);
  paintPools(w, 'forest');
  paintBlight(w, M); // Thornheart's rot on the ground (js/gfx/blight.js), under the trees
  if (!props) return;
  /* Fellstead's camp */
  for (const [x, y] of NLOGS) {
    ell(w, x + 6, y + 4, 40, 8, 'rgba(0,0,0,.3)');
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 4 - r; i++) {
        const lx = x - 30 + i * 18 + r * 9,
          ly = y - 6 - r * 11;
        rrect(w, lx - 8, ly - 6, 17, 12, 5, '#7a5634');
        circ(w, lx + 6, ly, 5, '#c8a070');
        circ(w, lx + 6, ly, 2.5, '#a07a4a');
      }
  }
  for (const [x, y] of NTENTS) {
    ell(w, x + 8, y + 2, 40, 10, 'rgba(0,0,0,.3)');
    poly(w, [x - 36, y, x + 36, y, x + 6, y - 48, x - 6, y - 48], '#c8b48a');
    poly(w, [x, y, x + 36, y, x + 6, y - 48], '#a8946a');
    poly(w, [x - 8, y, x + 8, y, x, y - 24], '#3a2e22');
    line(w, x, y - 48, x, y - 60, '#5a4028', 2);
  }
  {
    const [x, y] = NMILL;
    ell(w, x + 14, y + 4, 90, 14, 'rgba(0,0,0,.32)');
    rrect(w, x - 78, y - 58, 156, 60, 4, '#6a4c30');
    for (let i = 0; i < 12; i++)
      line(w, x - 76 + i * 13, y - 56, x - 76 + i * 13, y, 'rgba(40,26,16,.5)', 1.5);
    poly(w, [x - 90, y - 54, x + 90, y - 54, x + 70, y - 92, x - 70, y - 92], '#5e4632');
    poly(w, [x, y - 54, x + 90, y - 54, x + 70, y - 92, x, y - 92], 'rgba(0,0,0,.15)');
    circ(w, x + 50, y - 18, 16, '#9aa0a8');
    circ(w, x + 50, y - 18, 5, '#5a5e66');
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283;
      poly(
        w,
        [
          x + 50 + Math.cos(a) * 16,
          y - 18 + Math.sin(a) * 16,
          x + 50 + Math.cos(a + 0.2) * 20,
          y - 18 + Math.sin(a + 0.2) * 20,
          x + 50 + Math.cos(a + 0.4) * 16,
          y - 18 + Math.sin(a + 0.4) * 16,
        ],
        '#c0c6ce'
      );
    }
    rrect(w, x - 40, y - 30, 22, 30, 2, '#3a2a1c');
  }
  {
    const [x, y] = NFIRE;
    glow(w, x, y - 8, 90, '255,170,80', 0.25);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.283;
      ell(w, x + Math.cos(a) * 16, y + Math.sin(a) * 7, 5, 4, '#6a6a6a');
    }
    ell(w, x, y, 12, 5, '#2a1e16');
    poly(w, [x - 8, y, x + 8, y, x, y - 22], '#ff9a3a');
    poly(w, [x - 4, y, x + 4, y, x, y - 13], '#ffe08a');
  }
  /* survey stakes where Fellstead means to clear next */
  for (let i = 0; i < 18; i++) {
    const x = rs(1080, 1400),
      y = rs(-1100, -450);
    if (roadD(x, y) < 40) continue;
    line(w, x, y, x, y - 18, '#c8a878', 2.5);
    poly(w, [x, y - 18, x + 9, y - 15, x, y - 12], '#e05a3a');
  }
  for (const t of M.ntrees)
    (t[3] === 'pine' ? pineTree : t[3] === 'giant' ? giantTree : oakTree)(w, t[0], t[1], t[2]);
}
/* the Greenmarch as Act 2's own map (data/lands/green.js); Hearthmoor's map paints its south edge as the Northwood */
function prepGreen(M) {
  initSol(M);
  prepNorth(M);
  prepPools(M);
  prepBorders(M);
  clipSol(M);
}
function buildGreen(w, M, opt = {}) {
  w.fillStyle = '#4a7a36'; // the strip below the treeline, where the North Road leaves for Hearthmoor
  w.fillRect(0, -20, SXE, 60);
  paintNorth(w, M, !opt.ground);
  blightWash(w, M); // the corruption sickens the trees too (js/gfx/blight.js)
  if (!opt.ground) paintBlightTop(w, M);
  paintBorders(w, M);
}
