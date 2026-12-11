/* ---------- Builds Hearthmoor and the Ashen Hollow (data in data/lands/over.js). ---------- */
/* Hearthmoor's land: the village in the west (js/world/lands/village.js), then Thornwood, the Ashen Hollow and
   Grimmaw's Barrow running east. East of the palisade (x 1206) the wilds were stretched 1.35 to give more ground. */
/* fishing pools out in each act's land, so the fishing goes where the player goes (Pell's pond is
   js/world/lands/village.js; the hills' tarns are js/world/lands/west.js; the fish themselves are data/lands/over.js):
   [x, y, rx, ry, kind] */
const POOLS = [
  [1700, 1380, 92, 55, 'wood'], // Thornwood: a still pool under the trees (River Eel)
  [1240, -560, 92, 55, 'forest'], // the Elderwood: a pond the brooks run into (Brook Trout)
  [1060, 2250, 92, 55, 'brine'], // the burnt south: brine pools by Lastwell (Glassfin)
  [300, 2560, 92, 55, 'brine'],
];
const poolClear = (x, y) => POOLS.some(p => inEll(x, y, p, 1.5));
function paintPools(w, kind) {
  for (const [x, y, rx, ry, k] of POOLS) {
    if (k !== kind) continue;
    const W = {
      wood: ['#4a5a34', '#26382c', '#1c2c22', 'rgba(200,230,190,.14)'],
      forest: ['#5a7a4a', '#2e5a5a', '#24484a', 'rgba(210,240,240,.2)'],
      brine: ['#e8e4d8', '#4a9a9a', '#3a8288', 'rgba(230,255,250,.25)'],
    }[k];
    ell(w, x, y, rx + 14, ry + 10, W[0]);
    ell(w, x, y, rx, ry, W[1]);
    ell(w, x, y + 4, rx * 0.8, ry * 0.7, W[2]);
    ell(w, x - rx * 0.3, y - ry * 0.35, rx * 0.4, ry * 0.18, W[3]);
    if (k === 'wood')
      for (let i = 0; i < 7; i++) {
        const a = rs(0, 6.283),
          r = rs(0.3, 0.8);
        ell(w, x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r, 9, 5, '#4e7a3a'); // lily pads
        if (R() < 0.4) circ(w, x + Math.cos(a) * rx * r + 3, y + Math.sin(a) * ry * r - 1, 2, '#f0e0f0');
      }
    if (k !== 'brine')
      for (let i = 0; i < 24; i++) {
        const a = rs(0, 6.283),
          bx = x + Math.cos(a) * (rx + 6),
          by = y + Math.sin(a) * (ry + 4);
        for (let j = 0; j < 3; j++)
          line(
            w,
            bx + j * 3 - 3,
            by,
            bx + j * 3 - 3 + rs(-3, 3),
            by - rs(10, 18),
            k === 'wood' ? '#5a6a30' : '#6a8a40',
            1.5
          ); // reeds
      }
    else
      for (let i = 0; i < 30; i++) {
        const a = rs(0, 6.283),
          d = rs(1, 1.14),
          cx = x + Math.cos(a) * rx * d,
          cy = y + Math.sin(a) * ry * d;
        poly(w, [cx - 4, cy, cx, cy - rs(6, 11), cx + 4, cy], R() < 0.5 ? '#f4f2ec' : '#d8d4c8'); // salt crystals
      }
    if (k === 'forest')
      for (const [wd, col] of [
        [12, '#4a6a3a'],
        [7, '#2e5a5a'],
        [2, 'rgba(210,240,240,.35)'],
      ]) {
        w.strokeStyle = col; // the brook that feeds it
        w.lineWidth = wd;
        w.lineCap = 'round';
        w.beginPath();
        w.moveTo(x + rx - 6, y - 8);
        w.quadraticCurveTo(x + rx + 70, y - 70, x + rx + 170, y - 60);
        w.stroke();
      }
  }
}
/* every map starts its walls afresh; each takes only the pools on its own ground */
function initSol(M) {
  M.sol = { c: [], r: [], e: [] };
  M.lights = [];
}
function prepPools(M) {
  for (const p of POOLS) if (inMap(M, p[0], p[1], 0)) M.sol.e.push(p.slice(0, 4));
}
const inMap = (M, x, y, pad) =>
  x > M.x0 - pad && x < M.x0 + M.w + pad && y > M.y0 - pad && y < M.y0 + M.h + pad;
/* the land painters share world coordinates, so a map's preparation can lay down walls beyond its own edges: drop them */
function clipSol(M) {
  M.sol.c = M.sol.c.filter(c => inMap(M, c[0], c[1], c[2] + 40));
  M.sol.e = M.sol.e.filter(e => inMap(M, e[0], e[1], Math.max(e[2], e[3]) + 40));
  M.sol.r = M.sol.r.filter(
    r =>
      r[0] < M.x0 + M.w + 40 && r[0] + r[2] > M.x0 - 40 && r[1] < M.y0 + M.h + 40 && r[1] + r[3] > M.y0 - 40
  );
  M.lights = M.lights.filter(l => inMap(M, l[0], l[1], l[2]));
}
function prepOver(M) {
  S = 777;
  initSol(M);
  const T = [];
  for (let i = 0; i < 230; i++) {
    const x = rs(1279, 2210),
      y = rs(60, 1760);
    if (Math.abs(y - roadY(x)) < 70) continue;
    T.push([x, y, rs(0.8, 1.25), 0]);
  }
  for (let x = 20; x < 1252; x += rs(40, 70)) {
    T.push([x, rs(40, 140), rs(0.9, 1.3), 0]);
    T.push([x, rs(1680, 1790), rs(0.9, 1.3), 0]);
  }
  for (let y = 200; y < 1700; y += rs(50, 80))
    if (Math.abs(y - 920) > 70) T.push([rs(10, 50), y, rs(0.9, 1.2), 0]);
  for (let i = 0; i < 108; i++) {
    const x = rs(2251, 3169),
      y = rs(60, 1760);
    if (Math.abs(y - roadY(x)) < 60) continue;
    T.push([x, y, rs(0.8, 1.3), 1]);
  }
  M.trees = T.filter(
    t =>
      !M.npcs.some(n => Math.hypot(n.x - t[0], n.y - t[1]) < 55) &&
      Math.hypot(t[0] - 2271, t[1] - 262) > 60 &&
      !(Math.abs(t[0] - NGATE) < 60 && t[1] < 430) && // the North Road out of the market
      !(t[0] < 260 && Math.abs(t[1] - WGATE) < 70) && // the West Road out of the square
      !(Math.abs(t[0] - SGATE) < 70 && t[1] > 1330) && // the South Road down to the scarp
      !poolClear(t[0], t[1])
  ).sort((a, b) => a[1] - b[1]);
  for (const t of M.trees) M.sol.c.push([t[0], t[1] - 4, t[3] ? 5 * t[2] : 8 * t[2]]);
  for (const [x, y] of STONES) M.sol.c.push([x, y - 2, 11]);
  prepPools(M);
  prepVillage(M);
  if (festOn()) prepWinter(M);
  prepFlavour(M);
  /* the start of each act's way: the Northwood, the Hill-Foot and the Greywood, walled to the village's width */
  prepWest(M);
  prepIntros(M);
  prepGreywood(M);
  prepBorders(M);
  clipSol(M);
}
/* opt.ground: paint only the ground (roads, plaza, fields, water), leaving out buildings, trees, lamps,
   fences and stones. The 3D view uses this under its own 3D props. */
function buildOver(w, M, opt = {}) {
  const props = !opt.ground;
  const W = M.fw || M.w,
    H = M.fh; // the classic land, y 0 to 1800; the north (y below 0) is painted by paintNorth
  S = 900;
  let g = w.createLinearGradient(0, 0, W, 0);
  [
    [0, '#5e8c40'],
    [0.324, '#4f7d38'],
    [0.366, '#305b2f'],
    [0.589, '#274a2c'],
    [0.643, '#4d4857'],
    [0.857, '#3e3849'],
    [0.893, '#2b2334'],
    [1, '#201a28'],
  ].forEach(s => g.addColorStop(s[0], s[1]));
  w.fillStyle = g;
  w.fillRect(0, 0, W, H);
  for (let i = 0; i < 1360; i++) {
    const x = R() * W,
      y = R() * H,
      r = rs(40, 160);
    glow(w, x, y, r, R() < 0.5 ? '255,240,200' : '0,0,0', R() < 0.5 ? 0.06 : 0.1);
  }
  const TC = [
    'rgba(170,210,110,.5)',
    'rgba(120,170,95,.42)',
    'rgba(160,150,170,.3)',
    'rgba(130,100,150,.28)',
  ];
  w.lineCap = 'round';
  w.lineWidth = 1.6;
  for (let i = 0; i < 15120; i++) {
    const x = R() * W,
      y = R() * H;
    w.strokeStyle = TC[M.zones.indexOf(zoneIn(M, x))];
    w.beginPath();
    w.moveTo(x, y);
    w.lineTo(x + rs(-3, 3), y - rs(4, 9));
    w.stroke();
  }
  for (let i = 0; i < 588; i++)
    circ(w, R() * 2170, R() * H, 2, ['#f4e58a', '#f0a0b8', '#ffffff', '#b9a2f0'][i % 4]);
  const road = () => {
    w.beginPath();
    w.moveTo(RD[0][0], RD[0][1]);
    for (let i = 1; i < RD.length - 1; i++)
      w.quadraticCurveTo(RD[i][0], RD[i][1], (RD[i][0] + RD[i + 1][0]) / 2, (RD[i][1] + RD[i + 1][1]) / 2);
    const L = RD[RD.length - 1];
    w.lineTo(L[0], L[1]);
  };
  w.lineJoin = 'round';
  road();
  w.strokeStyle = 'rgba(30,22,14,.4)';
  w.lineWidth = 56;
  w.stroke();
  road();
  w.strokeStyle = '#8c7450';
  w.lineWidth = 46;
  w.stroke();
  road();
  w.strokeStyle = '#a98e63';
  w.lineWidth = 30;
  w.stroke();
  for (let i = 0; i < 850; i++) {
    const x = R() * 3055 + 330;
    circ(w, x, roadY(x) + rs(-17, 17), rs(1, 3), R() < 0.5 ? 'rgba(80,62,40,.5)' : 'rgba(230,210,170,.35)');
  }
  g = w.createLinearGradient(2165, 0, 2462, 0);
  g.addColorStop(0, 'rgba(45,40,55,0)');
  g.addColorStop(1, 'rgba(45,40,55,.38)');
  w.fillStyle = g;
  w.fillRect(2165, 0, W - 2165, H);
  paintVillageGround(w);
  if (festOn()) paintWinterGround(w, M);
  if (props) paintVillageProps(w, M);
  if (props && festOn()) paintWinterProps(w, M);
  for (let i = 0; i < 95; i++) {
    const x = rs(2237, 3601),
      y = rs(60, 1760);
    ell(w, x, y, rs(8, 18), rs(5, 9), '#5d5864');
    ell(w, x - 3, y - 3, rs(4, 8), rs(2, 4), 'rgba(255,255,255,.15)');
  }
  for (let i = 0; i < 81; i++) {
    const x = rs(2251, 3601),
      y = rs(60, 1760);
    glow(w, x, y, rs(8, 16), '255,120,50', 0.35);
    circ(w, x, y, 1.6, '#ffb070');
  }
  glow(w, 3405, 900, 280, '15,8,22', 0.75);
  glow(w, 3405, 900, 90, '170,110,255', 0.25);
  for (let i = 0; i < 24; i++) {
    const a = R() * 6.283,
      r = rs(40, 200);
    line(
      w,
      3405 + Math.cos(a) * r * 0.4,
      900 + Math.sin(a) * r * 0.3,
      3405 + Math.cos(a) * r,
      900 + Math.sin(a) * r * 0.75,
      'rgba(190,120,255,.35)',
      1.5
    );
  }
  paintPools(w, 'wood');
  paintFlavour(w, M, props);
  for (const [x, y] of props ? STONES : []) {
    ell(w, x + 8, y + 2, 14, 5, 'rgba(0,0,0,.4)');
    rrect(w, x - 9, y - 46, 18, 47, 6, '#5e5868');
    rrect(w, x - 9, y - 46, 7, 47, 4, '#7a7484');
  }
  if (props) {
    rrect(w, 3375, 885, 60, 26, 4, '#3a3344');
    for (let i = 0; i < 5; i++)
      rrect(w, 3380 + i * 2, 790 + i * 6, 50 - i * 4, 6, 2, i % 2 ? '#2a2433' : '#3a3344');
    for (const t of M.trees) t[3] ? deadTree(w, t[0], t[1], t[2]) : tree(w, t[0], t[1], t[2]);
  }
  for (const [y0, y1, hor] of [[0, 110, 0]]) {
    const q = w.createLinearGradient(0, y0, 0, y1);
    q.addColorStop(hor ? 0 : 1, 'rgba(5,10,8,0)');
    q.addColorStop(hor ? 1 : 0, 'rgba(5,10,8,.55)');
    w.fillStyle = q;
    w.fillRect(0, y0, W, y1 - y0);
  }
  paintWest(w, M, props);
  paintGreywood(w, M, props);
  paintIntros(w, M, props);
  paintBorders(w, M);
  if (props) paintWatchposts(w); // after the siege: a watch post on every road out (js/world/lands/village.js)
}
