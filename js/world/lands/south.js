/* ---------- The Burnt South: Act 4, Hearthmoor's land grown south (y from 1800 to 3300). ---------- */
/* Below the village the ground drops over a burnt scarp, the Scorch Line, with one gate where the South Road leaves
   the fields. Beyond it everything is ash: the Ashfall Barrens, where the dead trees stand; Lastwell, the last
   waystation on the old ash road, still kept by a handful of salt-diggers; the Glass Flats, where the heat of the
   star's fall turned sand to glass and salt; the Ashborn cult's camp in the east; and Starfall Crater, where the star
   first struck and where the Glass Saint still stands. Red mesas wall the east; broken rock walls the south. */
const SGATE = 770; // the South Road's gap in the scarp
const SSCARP = [1800, 1850]; // the burnt land's top (the ravine of js/world/lands/border.js runs along it) and the mesas' top
const SROAD = [
  [770, 1800],
  [776, 1950],
  [790, 2060],
];
const SROAD_W = [
  [700, 2130],
  [420, 2250],
  [120, 2400],
  [-300, 2440],
  [-660, 2350],
];
const SROAD_E = [
  [880, 2100],
  [1300, 2070],
  [1800, 2050],
  [2250, 2140],
  [2480, 2230],
];
const SROAD_S = [
  [800, 2160],
  [900, 2380],
  [1060, 2540],
  [1170, 2640],
];
const SLAST = [800, 2100]; // Lastwell's well
const SHUTS = [
  [640, 2020],
  [930, 2030],
  [600, 2210],
  [990, 2200],
];
const SCRATER = [1500, 2850, 420, 320]; // Starfall Crater (an ellipse: x, y, rx, ry)
const SCAMP = [2650, 2250, 230]; // the Ashborn camp's palisade
const SCHAPEL = [-700, 2290]; // the Saint's chapel, a ruin on the barrens
const SFLATS = [1650, 2840, 900, 520]; // the Glass Flats, round the crater
function sRoadD(x, y) {
  let best = 1e9;
  for (const R0 of [SROAD, SROAD_W, SROAD_E, SROAD_S])
    for (let i = 0; i < R0.length - 1; i++) best = Math.min(best, segD(x, y, [...R0[i], ...R0[i + 1]]));
  return best;
}
const SXE = 3628; // the land's east edge (its west edge is the downs' ravine, x HILLX)
const southOpen = () => !!(pl && pl.fl.act3);
/* the crater's rim has two ways in: from the road (north-west) and from the east */
const rimGap = a => Math.abs(a + 2.3) < 0.32 || Math.abs(a) < 0.26;
function prepSouth(M) {
  S = 5300;
  const X0 = HILLX,
    XE = SXE;
  /* the scarp with its gate; the mesas to the east; broken rock along the south edge */
  /* the ravine between Hearthmoor's fields and the ash, and its bridge, are js/world/lands/border.js */
  M.sol.r.push([3150, SSCARP[1], XE - 3150, 3300 - SSCARP[1]], [X0, 3230, XE - X0, 80]);
  /* dead trees on the barrens, thinning towards the flats */
  const clear = (x, y, pad = 0) =>
    sRoadD(x, y) < 55 + pad ||
    Math.hypot(x - SLAST[0], y - SLAST[1]) < 260 ||
    Math.hypot(x - SCAMP[0], y - SCAMP[1]) < SCAMP[2] + 50 ||
    inEll(x, y, SCRATER, 1.2) ||
    Math.hypot(x - SCHAPEL[0], y - SCHAPEL[1]) < 130 ||
    poolClear(x, y) ||
    x > 3100 ||
    M.npcs.some(n => Math.hypot(n.x - x, n.y - y) < 60);
  const trees = [];
  for (let i = 0; i < 170; i++) {
    const x = rs(X0 + 40, 3080),
      y = rs(1900, 3200);
    if (inEll(x, y, SFLATS) && R() < 0.85) continue;
    if (!clear(x, y)) trees.push([x, y, rs(0.7, 1.25)]);
  }
  M.strees = trees.sort((a, b) => a[1] - b[1]);
  for (const [x, y] of M.strees) M.sol.c.push([x, y - 2, 7]);
  /* boulders round the crater's rim, with its two ways in */
  M.srim = [];
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * 6.283 - 3.1416;
    if (rimGap(a)) continue;
    const x = SCRATER[0] + Math.cos(a) * SCRATER[2],
      y = SCRATER[1] + Math.sin(a) * SCRATER[3];
    M.srim.push([x, y, rs(16, 24)]);
    M.sol.c.push([x, y - 4, 20]);
  }
  /* Lastwell: its huts and its well; the Saint's chapel's walls; the camp's tents and palisade */
  for (const [x, y] of SHUTS) M.sol.r.push([x - 34, y - 40, 68, 40]);
  M.sol.c.push([SLAST[0], SLAST[1], 18]);
  M.sol.r.push(
    [SCHAPEL[0] - 80, SCHAPEL[1] - 70, 160, 12],
    [SCHAPEL[0] - 80, SCHAPEL[1] - 70, 12, 70],
    [SCHAPEL[0] + 68, SCHAPEL[1] - 70, 12, 50]
  );
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * 6.283;
    if (Math.abs(a - 3.1416) < 0.3) continue; // the gate faces the road
    M.sol.c.push([SCAMP[0] + Math.cos(a) * SCAMP[2], SCAMP[1] + Math.sin(a) * SCAMP[2] * 0.7, 9]);
  }
  for (const [dx, dy] of [
    [-90, -60],
    [80, -70],
    [110, 40],
    [-40, 80],
  ])
    M.sol.c.push([SCAMP[0] + dx, SCAMP[1] + dy - 10, 30]);
  M.sol.c.push([SCAMP[0], SCAMP[1], 14]);
  M.sol.r.push([2540, 2305, 44, 8]); // Lio's cage: its back bars
  M.lights.push(
    [SLAST[0], SLAST[1] - 20, 150],
    [SCAMP[0], SCAMP[1] - 10, 200],
    [SCRATER[0], SCRATER[1] - 20, 180]
  );
}
function paintSouth(w, M, props) {
  S = 5400;
  const X0 = HILLX,
    XE = SXE;
  /* ash: grey-brown ground, paler to the south where the flats begin */
  const g = w.createLinearGradient(0, 1800, 0, 3300);
  [
    [0, '#5a5048'],
    [0.35, '#544a42'],
    [0.7, '#5e564c'],
    [1, '#4e4640'],
  ].forEach(s => g.addColorStop(s[0], s[1]));
  w.fillStyle = g;
  w.fillRect(X0, 1800, XE - X0, 1500);
  for (let i = 0; i < 900; i++) {
    const x = rs(X0, XE),
      y = rs(1850, 3300);
    ell(
      w,
      x,
      y,
      rs(16, 60),
      rs(6, 20),
      R() < 0.4 ? 'rgba(120,110,100,.22)' : R() < 0.5 ? 'rgba(30,26,24,.22)' : 'rgba(90,60,40,.16)'
    );
  }
  /* the Glass Flats: salt-white ground with glass glinting in it */
  for (let i = 0; i < 260; i++) {
    const a = rs(0, 6.283),
      r = Math.sqrt(R()),
      x = SFLATS[0] + Math.cos(a) * SFLATS[2] * r,
      y = SFLATS[1] + Math.sin(a) * SFLATS[3] * r;
    ell(
      w,
      x,
      y,
      rs(40, 110),
      rs(16, 40),
      `rgba(${R() < 0.5 ? '210,204,190' : '190,184,170'},${(0.5 - r * 0.35).toFixed(2)})`
    );
  }
  for (let i = 0; i < 900; i++) {
    const a = rs(0, 6.283),
      r = Math.sqrt(R()),
      x = SFLATS[0] + Math.cos(a) * SFLATS[2] * r,
      y = SFLATS[1] + Math.sin(a) * SFLATS[3] * r,
      s = rs(2, 6);
    poly(
      w,
      [x, y - s, x + s * 0.7, y, x, y + s * 0.5, x - s * 0.6, y],
      R() < 0.5 ? 'rgba(210,240,255,.55)' : 'rgba(150,200,220,.45)'
    );
    if (R() < 0.3) circ(w, x - 1, y - s * 0.4, 0.9, 'rgba(255,255,255,.9)');
  }
  /* bones and drifts of grey ash across the barrens */
  w.lineCap = 'round';
  for (let i = 0; i < 160; i++) {
    const x = rs(X0 + 40, 3100),
      y = rs(1900, 3200);
    if (inEll(x, y, SCRATER, 1.1)) continue;
    if (R() < 0.5) {
      line(w, x - 7, y, x + 7, y - 2, 'rgba(220,214,200,.7)', 2.5);
      circ(w, x - 8, y, 2, 'rgba(220,214,200,.7)');
      circ(w, x + 8, y - 2, 2, 'rgba(220,214,200,.7)');
    } else ell(w, x, y, rs(20, 40), rs(5, 9), 'rgba(170,164,156,.3)');
  }
  /* Starfall Crater: a raised rim, a dark slope and a floor of black glass, cracked with light */
  {
    const [cx, cy, rx, ry] = SCRATER;
    ell(w, cx, cy + 8, rx + 46, ry + 40, 'rgba(0,0,0,.25)');
    ell(w, cx, cy, rx + 34, ry + 28, '#463c34');
    ell(w, cx, cy, rx + 14, ry + 10, '#3a3230');
    const fg = w.createRadialGradient(cx, cy, 20, cx, cy, rx);
    fg.addColorStop(0, '#3a4450');
    fg.addColorStop(0.6, '#262a32');
    fg.addColorStop(1, '#2c2a2c');
    w.fillStyle = fg;
    w.beginPath();
    w.ellipse(cx, cy, rx - 6, ry - 6, 0, 0, 7);
    w.fill();
    for (let i = 0; i < 26; i++) {
      let a = rs(0, 6.283),
        x = cx + Math.cos(a) * rs(20, 80),
        y = cy + Math.sin(a) * rs(16, 60);
      w.strokeStyle = 'rgba(170,220,255,.45)';
      w.lineWidth = rs(1, 2.2);
      w.beginPath();
      w.moveTo(x, y);
      for (let k = 0; k < 5; k++) {
        a += rs(-0.5, 0.5);
        x += Math.cos(a) * rs(30, 60);
        y += Math.sin(a) * rs(22, 44);
        if (!inEll(x, y, SCRATER, 0.93)) break;
        w.lineTo(x, y);
      }
      w.stroke();
    }
    glow(w, cx, cy - 20, 220, '190,230,255', 0.28);
    for (const [x, y, r] of M.srim || []) {
      ell(w, x + 5, y + 3, r, r * 0.45, 'rgba(0,0,0,.35)');
      ell(w, x, y - 4, r, r * 0.7, '#5a5048');
      ell(w, x - r * 0.25, y - r * 0.4, r * 0.5, r * 0.3, '#6e6258');
    }
  }
  /* the roads: the old ash road, its lamp posts long dark */
  trail(w, SROAD, 30);
  for (const R0 of [SROAD_W, SROAD_E, SROAD_S]) trail(w, R0, 22);
  for (const R0 of [SROAD_W, SROAD_E])
    for (let i = 0; i < R0.length - 1; i++) {
      const [x, y] = R0[i];
      if (Math.hypot(x - SLAST[0], y - SLAST[1]) < 200) continue;
      line(w, x + 22, y - 2, x + 22, y - 40, '#2a2420', 3);
      line(w, x + 22, y - 40, x + 30, y - 40, '#2a2420', 2);
      rrect(w, x + 26, y - 40, 8, 9, 2, '#3a342e');
    }
  /* the Saint's chapel: three broken walls and a glass window that still catches the light */
  {
    const [x, y] = SCHAPEL;
    ell(w, x, y + 10, 120, 40, 'rgba(0,0,0,.18)');
    rrect(w, x - 80, y - 70, 160, 12, 2, '#7a7068');
    rrect(w, x - 80, y - 70, 12, 70, 2, '#6e665e');
    rrect(w, x + 68, y - 70, 12, 50, 2, '#6e665e');
    for (const px of [-40, 0, 40])
      rrect(w, x + px - 5, y - 64 - (px ? 0 : 24), 10, 10 + (px ? 0 : 24), 2, '#8a8078');
    poly(w, [x - 8, y - 82, x, y - 96, x + 8, y - 82, x + 6, y - 66, x - 6, y - 66], 'rgba(190,230,255,.75)');
    glow(w, x, y - 80, 40, '200,235,255', 0.35);
  }
  /* the mesas to the east and the broken rock to the south */
  {
    const edge = [];
    for (let y = SSCARP[1]; y <= 3300; y += 40) edge.push(rs(3135, 3185), y);
    w.fillStyle = '#7a4a34';
    w.fillRect(3180, SSCARP[1], XE - 3180, 3300 - SSCARP[1]);
    poly(w, [XE, SSCARP[1], ...edge, XE, 3300], '#7a4a34');
    for (let i = 0; i < edge.length - 2; i += 2)
      poly(
        w,
        [
          edge[i],
          edge[i + 1],
          edge[i] + 26,
          edge[i + 1] + 6,
          edge[i + 2] + 26,
          edge[i + 3] + 6,
          edge[i + 2],
          edge[i + 3],
        ],
        '#5a3424'
      );
    for (let i = 0; i < 40; i++) {
      const y = rs(SSCARP[1] + 20, 3280);
      line(w, rs(3200, 3260), y, rs(3400, XE), y + rs(-6, 6), 'rgba(150,96,70,.5)', rs(2, 5));
    }
    for (let i = 0; i < 30; i++)
      ell(w, rs(3220, XE), rs(SSCARP[1] + 20, 3280), rs(20, 50), rs(8, 16), 'rgba(60,30,20,.25)');
  }
  for (let x = X0; x < XE; x += rs(40, 70)) {
    const r = rs(20, 34);
    ell(w, x, 3250, r * 1.3, r, R() < 0.5 ? '#4a4038' : '#3e3630');
  }
  /* raiders' traces the Watch wants: a burnt cart west of the road, a cold fire east of it, red cloth at both */
  {
    const [x, y] = [300, 2420];
    rrect(w, x - 30, y - 16, 60, 24, 3, '#2a2220');
    circ(w, x - 24, y + 8, 9, '#1e1a18');
    circ(w, x + 24, y + 8, 9, '#1e1a18');
    poly(w, [x + 30, y - 10, x + 44, y - 14, x + 40, y - 2], '#a02828');
  }
  {
    const [x, y] = [2150, 2120];
    ell(w, x, y, 22, 9, '#2e2a26');
    for (let i = 0; i < 5; i++) circ(w, x + rs(-14, 14), y + rs(-4, 4), rs(1, 2.4), 'rgba(15,12,10,.7)');
    poly(w, [x + 18, y - 4, x + 30, y - 7, x + 26, y + 2], '#a02828');
    line(w, x - 30, y - 30, x - 30, y + 4, '#2a2420', 2);
    circ(w, x - 30, y - 32, 6, '#a02828');
    circ(w, x - 30, y - 32, 2.5, '#ffb060');
  }
  /* the Ashborn camp: a stake palisade, red tents, banners, a fire, and a cage */
  {
    const [x, y, r] = SCAMP;
    ell(w, x, y, r + 10, r * 0.7 + 8, 'rgba(40,20,16,.35)');
    glow(w, x, y, 260, '255,120,60', 0.2);
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * 6.283;
      if (Math.abs(a - 3.1416) < 0.3) continue;
      const sx = x + Math.cos(a) * r,
        sy = y + Math.sin(a) * r * 0.7;
      line(w, sx, sy, sx, sy - 26, '#2a201a', 5);
      poly(w, [sx - 3, sy - 26, sx, sy - 33, sx + 3, sy - 26], '#2a201a');
    }
    for (const [dx, dy] of [
      [-90, -60],
      [80, -70],
      [110, 40],
      [-40, 80],
    ]) {
      const tx = x + dx,
        ty = y + dy;
      ell(w, tx, ty, 36, 12, 'rgba(0,0,0,.3)');
      poly(w, [tx - 34, ty, tx, ty - 46, tx + 34, ty], '#8a2a24');
      poly(w, [tx, ty - 46, tx + 34, ty, tx + 6, ty], '#6e201c');
      poly(w, [tx - 7, ty, tx, ty - 18, tx + 7, ty], '#1e1210');
    }
    for (const [bx, by] of [
      [x - 150, y - 110],
      [x + 160, y - 90],
      [x - 200, y + 40],
    ]) {
      line(w, bx, by, bx, by - 54, '#2a201a', 3);
      poly(w, [bx, by - 54, bx + 22, by - 50, bx + 22, by - 28, bx, by - 32], '#a02828');
      circ(w, bx + 11, by - 41, 5, '#ffb060');
    }
    ell(w, x, y + 4, 22, 8, '#2a201a');
    poly(w, [x - 12, y, x - 4, y - 26, x + 2, y - 8, x + 8, y - 30, x + 14, y], '#ff8a3d');
    poly(w, [x - 6, y, x, y - 16, x + 6, y], '#ffe08a');
    glow(w, x, y - 12, 70, '255,150,70', 0.5);
    /* Lio's cage */
    rrect(w, 2540, 2270, 44, 44, 2, 'rgba(40,30,24,.5)');
    for (let k = 0; k < 6; k++) line(w, 2542 + k * 8, 2268, 2542 + k * 8, 2314, '#2a201a', 2.5);
    line(w, 2538, 2268, 2586, 2268, '#2a201a', 3);
  }
  paintPools(w, 'brine');
  /* Lastwell: a stone well that still gives water, four mud-brick huts, salt heaps and carts */
  {
    const [x, y] = SLAST;
    glow(w, x, y, 240, '255,210,150', 0.18);
    ell(w, x, y + 6, 30, 12, 'rgba(0,0,0,.3)');
    ell(w, x, y, 26, 14, '#8a8078');
    ell(w, x, y - 2, 17, 8, '#1a2228');
    ell(w, x - 4, y - 4, 6, 2, 'rgba(160,210,230,.5)');
    line(w, x - 22, y - 2, x - 22, y - 40, '#4a3a2a', 4);
    line(w, x + 22, y - 2, x + 22, y - 40, '#4a3a2a', 4);
    line(w, x - 26, y - 40, x + 26, y - 40, '#4a3a2a', 4);
    rrect(w, x - 5, y - 34, 10, 10, 2, '#6a5a44');
    for (const [hx, hy] of SHUTS) {
      ell(w, hx + 6, hy + 4, 44, 12, 'rgba(0,0,0,.3)');
      rrect(w, hx - 34, hy - 40, 68, 42, 4, '#8a6e54');
      rrect(w, hx - 38, hy - 46, 76, 10, 3, '#6a5240');
      rrect(w, hx - 8, hy - 20, 16, 22, 2, '#3a2a20');
      rrect(w, hx + 14, hy - 30, 10, 8, 1, '#ffcf7a');
    }
    for (const [sx, sy] of [
      [690, 2120],
      [705, 2140],
      [905, 2110],
    ]) {
      ell(w, sx, sy, 20, 8, 'rgba(0,0,0,.2)');
      poly(w, [sx - 18, sy, sx, sy - 16, sx + 18, sy], '#e8e4dc');
      poly(w, [sx, sy - 16, sx + 18, sy, sx + 4, sy], '#c8c4bc');
    }
    rrect(w, 1000, 2125, 40, 18, 3, '#5a4632');
    circ(w, 1006, 2145, 6, '#2a201a');
    circ(w, 1034, 2145, 6, '#2a201a');
    poly(w, [1004, 2125, 1020, 2112, 1036, 2125], '#e8e4dc');
  }
  /* the dead trees, last, so they stand over the ash */
  for (const [x, y, s] of M.strees || []) {
    ell(w, x + 6, y + 2, 14 * s, 4 * s, 'rgba(0,0,0,.3)');
    line(w, x, y, x + 2 * s, y - 40 * s, '#2a2420', 5 * s);
    line(w, x + 1 * s, y - 24 * s, x - 14 * s, y - 38 * s, '#2a2420', 3 * s);
    line(w, x + 2 * s, y - 32 * s, x + 16 * s, y - 46 * s, '#2a2420', 2.5 * s);
    line(w, x - 8 * s, y - 31 * s, x - 10 * s, y - 44 * s, '#2a2420', 2 * s);
  }
}
/* the Burnt South as Act 4's own map (data/lands/south.js): the Greywood's grey end, the ravine, then the ash */
function prepSouthMap(M) {
  initSol(M);
  prepGreywood(M);
  prepSouth(M);
  prepPools(M);
  prepBorders(M);
  clipSol(M);
}
function buildSouthMap(w, M, opt = {}) {
  paintGreywood(w, M, !opt.ground);
  paintSouth(w, M, !opt.ground);
  paintSteamVents(w); // js/gfx/steam.js
  paintBorders(w, M);
}
