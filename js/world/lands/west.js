/* ---------- The Lost Hills: Act 3, Hearthmoor's land grown west (x from -3800 to 0). ---------- */
/* West of the village a dry-stone wall runs the length of the land, with one gate where the West Road leaves the
   square. Beyond it the Hill-Foot climbs to the old line of Hearthmoor's land (x -1400), where the Watch keep a camp
   and nobody else goes. Past that line the hills run the whole height of the map: the Greyback Crags to the north,
   high pasture, scree and tarns under the snow; the Heather Moors across the middle, with Stonemoot, the Cairnfolk's
   moot-village, deep in them; and the Barrow Downs to the south, old graves and green mounds down to the High Cairn,
   where Stonesong keeps the stone road. The mountain north of the Hill-Foot stays where it was, and nobody goes there.
   Stonemoot and its roads were laid out round x -680 when the hills were a strip; WDX moves the whole village. */
const HILLX = -1400; // where Hearthmoor's land used to end: west of it the hills run from the crags' snow to the downs
const WGATE = 912; // the West Road's gap in the wall
const WDX = -2320,
  WDY = -30;
const wAt = (x, y) => [x + WDX, y + WDY];
const WROAD = [
  [0, 912],
  [-250, 890],
  [-520, 850],
  [-860, 805],
  [-1250, 790],
  [-1650, 745],
  [-2050, 705],
  [-2450, 720],
  [-2780, 760],
  wAt(-620, 790),
];
const WROAD_N = [
  wAt(-620, 790),
  wAt(-650, 520),
  wAt(-720, 300),
  wAt(-820, 150),
  [-3100, -200],
  [-2960, -560],
  [-2900, -900],
  [-2990, -1180],
];
const WROAD_S = [
  wAt(-620, 790),
  wAt(-700, 1000),
  wAt(-880, 1220),
  [-3250, 1520],
  [-3160, 1880],
  [-3110, 2220],
  [-3200, 2480],
  [-3290, 2580],
];
/* drovers' tracks from the West Road: up to the crags' high pasture, down to the downs */
const WROAD_C = [
  [-1650, 745],
  [-1780, 420],
  [-1900, 40],
  [-2100, -380],
  [-2330, -640],
];
const WROAD_D = [
  [-1250, 790],
  [-1480, 1180],
  [-1760, 1650],
  [-1960, 2000],
  [-2060, 2330],
];
const WMOOT = wAt(-680, 770); // Stonemoot's hearth
const WRING = [...wAt(-460, 1010), 100]; // the moot ring, where duels are fought
const WCAIRN = [-3300, 2800, 230]; // the High Cairn's stone circle
const WHOUSES = [wAt(-830, 640), wAt(-560, 640), wAt(-880, 870), wAt(-760, 540), wAt(-420, 700)];
const WPEN = wAt(-500, 540); // Rhoswen's goat pen
/* the tarns: two in the crags' hollows, one out on the moor (a fishing spot in each: data/lands/over.js) */
const WTARNS = [
  [-2600, -260, 92, 55],
  [-3300, -900, 92, 55],
  [-2180, 1290, 92, 55],
];
/* the raiders' two cold camps (the report quest searches them) and the three speaking cairn stones */
const WCAMPS = [
  [-1900, 2010],
  [-2160, -250],
];
const WGLADES = [
  [-2350, -650, 80],
  [-2050, 2350, 80],
  [-3550, 1250, 80],
  [-1900, 2010, 90],
  [-2160, -250, 90],
  [-180, 880, 70],
  [-3000, -1050, 120],
  [...WPEN, 60],
];
const WALL_ROADS = [WROAD, WROAD_N, WROAD_S, WROAD_C, WROAD_D];
function wRoadD(x, y) {
  let best = 1e9;
  for (const R0 of WALL_ROADS)
    for (let i = 0; i < R0.length - 1; i++) best = Math.min(best, segD(x, y, [...R0[i], ...R0[i + 1]]));
  return best;
}
const westOpen = () => !!(pl && pl.fl.act2end);
/* a line that wanders, for natural edges (js/world/lands/border.js uses it too) */
function wander(seed, amp) {
  const p = [seed * 1.31, seed * 2.73, seed * 0.67];
  return t =>
    amp *
    (0.55 * Math.sin(t * 0.0061 + p[0]) +
      0.35 * Math.sin(t * 0.0157 + p[1]) +
      0.15 * Math.sin(t * 0.043 + p[2]));
}
/* the hills' outer edges: snow-capped peaks along the north and the west, broken rock along the south */
const WEDGE = { n: wander(81, 40), w: wander(87, 36), f: wander(93, 34) };
const wTopY = x => -1440 + Math.abs(WEDGE.n(x)); // the crags end under the peaks here
const wLeftX = y => -3730 + Math.abs(WEDGE.w(y)); // and the peaks of the west edge reach to here
const wFootX = y => HILLX - 18 - Math.abs(WEDGE.f(y)); // the north-west mountain's west foot, above the crags
/* the hills' own extent (Hearthmoor's map paints the Hill-Foot with the same painter, so these are not the map's) */
const HX0 = -3800,
  HY0 = -1600,
  HYE = 3300;
function prepWest(M) {
  S = 5100;
  const X0 = HX0,
    YE = HYE;
  /* the mountains: north-west of the Hill-Foot (its foothills, and the hill-foot along x 0: js/world/lands/border.js),
     and the peaks round the hills' outer edges */
  M.sol.r.push([HILLX, HY0, -HILLX, -HY0 + 30]);
  M.sol.r.push([X0, HY0, HILLX - X0, 150], [X0, HY0, 50, HYE - HY0], [X0, 3230, HILLX - X0, YE - 3230]);
  for (let x = X0; x <= HILLX; x += 16) M.sol.c.push([x, wTopY(x), 22], [x, wTopY(x) - 20, 22]);
  for (let y = HY0; y <= 3240; y += 16) M.sol.c.push([wLeftX(y), y, 22], [wLeftX(y) - 20, y, 22]);
  for (let y = HY0; y <= 40; y += 16)
    M.sol.c.push([wFootX(y), y, 22], [wFootX(y) + 18, y, 22], [wFootX(y) + 36, y, 22]);
  /* rocks: thick in the crags, scattered on the moors, few on the downs */
  const clear = (x, y, pad = 0) =>
    wRoadD(x, y) < 60 + pad ||
    Math.hypot(x - WMOOT[0], y - WMOOT[1]) < 330 ||
    Math.hypot(x - WRING[0], y - WRING[1]) < WRING[2] + 40 ||
    Math.hypot(x - WCAIRN[0], y - WCAIRN[1]) < WCAIRN[2] + 60 ||
    WGLADES.some(g => Math.hypot(x - g[0], y - g[1]) < g[2]) ||
    WTARNS.some(t => inEll(x, y, t, 1.5)) ||
    x > -60 ||
    (x > HILLX && y > 1740) ||
    M.npcs.some(n => Math.hypot(n.x - x, n.y - y) < 60);
  const rocks = [];
  const scatter = (n, x0, x1, y0, y1, r0, r1) => {
    for (let i = 0; i < n; i++) {
      const x = rs(x0, x1),
        y = rs(y0, y1);
      if (!clear(x, y)) rocks.push([x, y, rs(r0, r1)]);
    }
  };
  scatter(90, HILLX + 40, -80, 60, 420, 12, 24); // under the mountain
  scatter(50, HILLX + 40, -80, 420, 1740, 10, 18);
  scatter(300, X0 + 80, HILLX - 30, -1400, 280, 12, 28); // the crags
  scatter(130, X0 + 80, HILLX - 30, 280, 1520, 10, 20); // the moors
  scatter(70, X0 + 80, HILLX - 30, 1520, 3180, 10, 18); // the downs
  for (let x = HILLX + 30; x < -40; x += rs(40, 70)) rocks.push([x, rs(1750, 1790), rs(14, 22)]);
  M.wrocks = rocks.sort((a, b) => a[1] - b[1]);
  for (const [x, y, r] of M.wrocks) M.sol.c.push([x, y - r * 0.3, r * 0.8]);
  /* the tarns */
  for (const t of WTARNS) M.sol.e.push(t.slice(0, 4));
  /* Stonemoot: roundhouses, the hearth, the ring's stones; the High Cairn's circle and mound */
  for (const [x, y] of WHOUSES) M.sol.c.push([x, y - 14, 40]);
  M.sol.c.push([WMOOT[0], WMOOT[1], 16]);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 6.283;
    if (Math.abs(a - 2.7) < 0.35) continue; // the ring's way in
    M.sol.c.push([WRING[0] + Math.cos(a) * WRING[2], WRING[1] + Math.sin(a) * WRING[2] * 0.75, 9]);
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.283 + 0.35;
    M.sol.c.push([WCAIRN[0] + Math.cos(a) * WCAIRN[2], WCAIRN[1] + Math.sin(a) * WCAIRN[2] * 0.8, 11]);
  }
  M.sol.c.push([WCAIRN[0], WCAIRN[1] + 110, 52]);
  M.lights.push([WMOOT[0], WMOOT[1] - 10, 160], [-190, 870, 70]);
}
/* a mountain peak with snow on it */
function wPeak(w, x, y, s, snow = 0.8) {
  poly(w, [x - s, y + s * 0.6, x, y - s * 0.6, x + s, y + s * 0.6], R() < 0.5 ? '#565c66' : '#4c525c');
  poly(
    w,
    [x - s * 0.25, y - s * 0.3, x, y - s * 0.6, x + s * 0.25, y - s * 0.3],
    `rgba(240,244,250,${snow})`
  );
}
function paintWest(w, M, props) {
  S = 5200;
  const X0 = HX0;
  /* the mountain north of the Hill-Foot */
  const gm = w.createLinearGradient(0, HY0, 0, 30);
  gm.addColorStop(0, '#4a5060');
  gm.addColorStop(1, '#5e6466');
  w.fillStyle = gm;
  w.fillRect(HILLX, HY0, -HILLX, -HY0 + 30);
  for (let i = 0; i < 110; i++) wPeak(w, rs(HILLX, 0), rs(HY0, 0), rs(60, 160));
  /* the hills, the Hill-Foot with them: grey high pasture under the snow, tawny heather across the middle, green
     downs to the south */
  const gw = w.createLinearGradient(0, -1600, 0, 3300);
  [
    [0, '#6a6e68'],
    [0.14, '#6c7260'],
    [0.3, '#727650'],
    [0.38, '#7a7a4a'],
    [0.5, '#7a7050'],
    [0.62, '#727448'],
    [0.75, '#688046'],
    [1, '#627444'],
  ].forEach(s => gw.addColorStop(s[0], s[1]));
  w.fillStyle = gw;
  w.fillRect(X0, HY0, HILLX - X0, HYE - HY0);
  w.fillRect(HILLX, 30, -HILLX, 1770);
  /* the land's colour by where it is: crag (grey, with lichen), moor (heather), down (grass) */
  const band = y => (y < 250 ? 0 : y < 1520 ? 1 : 2);
  const SPOT = [
    ['rgba(140,140,130,.3)', 'rgba(90,96,80,.24)', 'rgba(170,170,120,.2)'],
    ['rgba(130,80,130,.28)', 'rgba(170,150,90,.22)', 'rgba(60,70,40,.2)'],
    ['rgba(90,130,70,.26)', 'rgba(150,160,90,.2)', 'rgba(60,80,40,.22)'],
  ];
  for (let i = 0; i < 3400; i++) {
    const x = rs(X0, 0),
      y = x > HILLX ? rs(30, 1800) : rs(-1460, 3240),
      P = SPOT[band(y)];
    ell(w, x, y, rs(14, 44), rs(6, 18), P[R() < 0.35 ? 0 : R() < 0.5 ? 1 : 2]);
  }
  glow(w, WMOOT[0], WMOOT[1], 420, '120,170,80', 0.28);
  /* snow lying in the crags' high hollows, scree below them */
  for (let i = 0; i < 70; i++) {
    const x = rs(X0 + 80, HILLX - 60),
      y = rs(-1420, -700);
    ell(w, x, y, rs(30, 90), rs(10, 26), `rgba(236,240,246,${rs(0.35, 0.7).toFixed(2)})`);
  }
  for (let i = 0; i < 900; i++)
    circ(
      w,
      rs(X0 + 60, HILLX - 20),
      rs(-1400, 200),
      rs(1.5, 4),
      R() < 0.5 ? 'rgba(150,146,134,.6)' : 'rgba(110,108,100,.55)'
    );
  w.lineCap = 'round';
  w.lineWidth = 1.5;
  const GRASS = ['rgba(170,170,140,.42)', 'rgba(200,190,120,.42)', 'rgba(150,190,110,.42)'];
  for (let i = 0; i < 26000; i++) {
    const x = rs(X0, 0),
      y = x > HILLX ? rs(30, 1800) : rs(-1460, 3240),
      b = band(y);
    w.strokeStyle = b === 1 && R() < 0.25 ? 'rgba(160,110,160,.5)' : GRASS[b];
    w.beginPath();
    w.moveTo(x, y);
    w.lineTo(x + rs(-3, 3), y - rs(4, 9));
    w.stroke();
  }
  /* the peaks round the hills' edges, and the north-west mountain's foot above the crags */
  {
    const top = [],
      left = [],
      foot = [];
    for (let x = X0; x <= HILLX + 20; x += 20) top.push(x, wTopY(x) + 10);
    poly(w, [X0, HY0, ...top, HILLX + 20, HY0], '#545a64');
    for (let y = HY0; y <= 3300; y += 20) left.push(wLeftX(y) + 10, y);
    poly(w, [X0, HY0, ...left, X0, 3300], '#545a64');
    for (let y = HY0; y <= 40; y += 20) foot.push(wFootX(y) - 4, y);
    poly(w, [HILLX + 40, HY0, ...foot, HILLX + 40, 40], '#545a64');
    for (let x = X0; x < HILLX; x += 26) wPeak(w, x + rs(-8, 8), wTopY(x) - rs(10, 70), rs(40, 90));
    for (let y = HY0; y < 3260; y += 26) wPeak(w, wLeftX(y) - rs(10, 60), y + rs(-8, 8), rs(40, 90));
    for (let y = HY0; y < 30; y += 22) wPeak(w, wFootX(y) + rs(10, 50), y + rs(-6, 6), rs(30, 60));
    for (let x = X0; x < HILLX; x += 14)
      if (R() < 0.6) rockAt(w, x, wTopY(x) + rs(6, 22), rs(10, 18), '#6a6e70', '#8a8e90');
    for (let y = HY0; y < 3240; y += 14)
      if (R() < 0.6) rockAt(w, wLeftX(y) + rs(6, 22), y, rs(10, 18), '#6a6e70', '#8a8e90');
    for (let y = HY0; y < 40; y += 14)
      if (R() < 0.6) rockAt(w, wFootX(y) - rs(4, 18), y, rs(10, 18), '#6a6e70', '#8a8e90');
  }
  /* the downs' south edge: broken rock */
  w.fillStyle = '#3e3a36';
  w.fillRect(X0, 3236, HILLX - X0, HY0 + (HYE - HY0) - 3236);
  for (let x = X0; x < HILLX; x += rs(30, 50)) rockAt(w, x, rs(3226, 3250), rs(16, 26), '#6a645a', '#847e72');
  /* dry-stone field walls, old and broken */
  for (let i = 0; i < 70; i++) {
    let x = rs(X0 + 80, -120),
      y = x > HILLX ? rs(80, 1720) : rs(-600, 3150);
    const a = rs(0, 6.283),
      n = rs(6, 16);
    for (let k = 0; k < n; k++) {
      if (R() < 0.15) continue;
      rrect(w, x - 6, y - 4, 12, 7, 2, R() < 0.5 ? '#8a8474' : '#9a9484');
      x += Math.cos(a) * 11;
      y += Math.sin(a) * 6;
    }
  }
  /* barrow mounds on the downs */
  for (let i = 0; i < 40; i++) {
    const x = rs(X0 + 120, HILLX - 80),
      y = rs(1600, 3150);
    if (Math.hypot(x - WCAIRN[0], y - WCAIRN[1]) < WCAIRN[2] + 80 || wRoadD(x, y) < 60) continue;
    const s = rs(0.8, 1.4);
    ell(w, x + 6, y + 4, 46 * s, 16 * s, 'rgba(0,0,0,.2)');
    ell(w, x, y, 42 * s, 18 * s, '#6a7a44');
    ell(w, x - 6, y - 5, 30 * s, 10 * s, 'rgba(255,255,220,.1)');
    if (R() < 0.4) rrect(w, x - 5, y - 26 * s, 10, 14, 3, '#8a8474'); // a grave-stone on top
  }
  /* the tarns: cold, dark water with a stony shore */
  for (const [x, y, rx, ry] of WTARNS) {
    ell(w, x, y, rx + 12, ry + 9, '#8a8474');
    ell(w, x, y, rx, ry, '#2e4656');
    ell(w, x, y + 4, rx * 0.8, ry * 0.7, '#243a4a');
    ell(w, x - rx * 0.3, y - ry * 0.35, rx * 0.4, ry * 0.18, 'rgba(220,235,245,.18)');
    for (let i = 0; i < 14; i++) {
      const a = rs(0, 6.283);
      ell(
        w,
        x + Math.cos(a) * (rx + 8),
        y + Math.sin(a) * (ry + 6),
        rs(5, 9),
        rs(3, 5),
        R() < 0.5 ? '#9a9484' : '#7e786a'
      );
    }
  }
  /* the roads */
  trail(w, WROAD, 26);
  trail(w, WROAD_N, 20);
  trail(w, WROAD_S, 22);
  trail(w, WROAD_C, 16);
  trail(w, WROAD_D, 16);
  /* Stonemoot's trodden heart and the moot ring */
  ell(w, WMOOT[0], WMOOT[1], 150, 100, 'rgba(70,52,30,.16)');
  ell(w, WMOOT[0], WMOOT[1], 140, 92, '#8e7a56');
  ell(w, WRING[0], WRING[1], WRING[2] + 8, WRING[2] * 0.75 + 6, 'rgba(60,45,25,.2)');
  ell(w, WRING[0], WRING[1], WRING[2], WRING[2] * 0.75, '#b8a072');
  for (let i = 0; i < 60; i++)
    circ(w, WRING[0] + rs(-90, 90), WRING[1] + rs(-66, 66), rs(1, 2), 'rgba(120,92,58,.4)');
  /* the High Cairn's ground */
  glow(w, WCAIRN[0], WCAIRN[1], WCAIRN[2] + 100, '240,220,160', 0.14);
  ell(w, WCAIRN[0], WCAIRN[1], WCAIRN[2] * 0.95, WCAIRN[2] * 0.75, '#7e8058');
  if (!props) return;
  /* rocks, in depth order: grey and lichened in the crags, warmer lower down */
  for (const [x, y, r] of M.wrocks) {
    const hi = y < 250 && x < HILLX;
    ell(w, x + r * 0.3, y + 2, r * 1.1, r * 0.4, 'rgba(0,0,0,.3)');
    poly(
      w,
      [x - r, y, x - r * 0.7, y - r * 0.9, x + r * 0.2, y - r * 1.2, x + r, y - r * 0.5, x + r * 0.9, y],
      hi ? '#7a7c7a' : '#86806e'
    );
    poly(
      w,
      [
        x - r * 0.7,
        y - r * 0.9,
        x + r * 0.2,
        y - r * 1.2,
        x + r * 0.1,
        y - r * 0.6,
        x - r * 0.5,
        y - r * 0.5,
      ],
      hi ? '#9a9e9e' : '#a09a86'
    );
    if (R() < 0.4)
      ell(
        w,
        x - r * 0.3,
        y - r * 0.8,
        r * 0.35,
        r * 0.15,
        hi ? 'rgba(200,200,150,.55)' : 'rgba(120,150,70,.6)'
      );
    if (hi && y < -700 && R() < 0.5)
      ell(w, x - r * 0.1, y - r * 1.05, r * 0.5, r * 0.14, 'rgba(240,244,250,.85)');
  }
  /* gorse and heather clumps on the moors and downs */
  for (let i = 0; i < 260; i++) {
    const x = rs(X0 + 100, HILLX - 40),
      y = rs(300, 3150);
    if (
      wRoadD(x, y) < 50 ||
      Math.hypot(x - WMOOT[0], y - WMOOT[1]) < 300 ||
      Math.hypot(x - WCAIRN[0], y - WCAIRN[1]) < WCAIRN[2] + 40
    )
      continue;
    if (y < 1520)
      for (let k = 0; k < 5; k++)
        circ(w, x + rs(-10, 10), y + rs(-8, 2), rs(3, 6), R() < 0.5 ? '#8a5a9a' : '#7a4a8a');
    else gorseAt(w, x, y, rs(0.7, 1));
  }
  /* Stonemoot: roundhouses of stone with turf roofs, cairns, the hearth */
  for (const [x, y] of WHOUSES) {
    ell(w, x + 10, y + 4, 50, 14, 'rgba(0,0,0,.32)');
    rrect(w, x - 40, y - 36, 80, 38, 10, '#8a8474');
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 6; i++)
        rrect(w, x - 38 + i * 13 + (r % 2) * 6, y - 34 + r * 9, 11, 7, 2, R() < 0.5 ? '#9a9484' : '#7e786a');
    rrect(w, x - 8, y - 22, 16, 22, 3, '#3a2a1c');
    poly(w, [x - 48, y - 34, x + 48, y - 34, x, y - 84], '#6a7a44');
    poly(w, [x, y - 34, x + 48, y - 34, x, y - 84], 'rgba(0,0,0,.16)');
    for (let i = 0; i < 8; i++)
      line(w, x - 40 + i * 11, y - 36, x - 4 + i * 1, y - 80, 'rgba(40,50,20,.3)', 1);
  }
  const cairn = (x, y, s) => {
    ell(w, x + 4, y + 2, 16 * s, 5 * s, 'rgba(0,0,0,.3)');
    for (const [dx, dy, r] of [
      [-6, -4, 7],
      [6, -4, 7],
      [0, -12, 7],
      [-3, -19, 5],
      [3, -24, 4],
    ])
      ell(w, x + dx * s, y + dy * s, r * s, r * 0.75 * s, R() < 0.5 ? '#9a9484' : '#86806e');
  };
  /* waymark cairns along every road, so the way to Stonemoot is never in doubt */
  for (const R0 of WALL_ROADS)
    for (let i = 1; i < R0.length; i++) {
      const [x, y] = R0[i];
      if (Math.hypot(x - WMOOT[0], y - WMOOT[1]) < 200 || x > -200) continue;
      cairn(x + 38, y - 26, rs(0.9, 1.3));
    }
  {
    const [x, y] = WMOOT;
    glow(w, x, y - 8, 100, '255,170,80', 0.25);
    for (let i = 0; i < 10; i++)
      ell(w, x + Math.cos((i / 10) * 6.283) * 18, y + Math.sin((i / 10) * 6.283) * 8, 5, 4, '#6a6a6a');
    poly(w, [x - 9, y, x + 9, y, x, y - 24], '#ff9a3a');
    poly(w, [x - 4, y, x + 4, y, x, y - 14], '#ffe08a');
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 6.283;
    if (Math.abs(a - 2.7) < 0.35) continue;
    const x = WRING[0] + Math.cos(a) * WRING[2],
      y = WRING[1] + Math.sin(a) * WRING[2] * 0.75;
    ell(w, x + 4, y + 2, 9, 3, 'rgba(0,0,0,.3)');
    rrect(w, x - 6, y - 20, 12, 21, 4, '#8a8474');
  }
  /* the goat pen by Rhoswen, and the Watch's camp by the hill gate */
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.283;
    line(
      w,
      WPEN[0] + Math.cos(a) * 46,
      WPEN[1] + Math.sin(a) * 30,
      WPEN[0] + Math.cos(a) * 46,
      WPEN[1] + Math.sin(a) * 30 - 14,
      '#6a4c30',
      2.5
    );
  }
  for (let i = 0; i < 4; i++) {
    const x = WPEN[0] + rs(-26, 26),
      y = WPEN[1] + rs(-14, 14);
    ell(w, x, y - 6, 9, 6, '#ece4d4');
    circ(w, x + 8, y - 9, 3.5, '#3a3430');
  }
  poly(w, [-230, 862, -170, 862, -186, 830, -214, 830], '#c8b48a');
  poly(w, [-200, 862, -170, 862, -186, 830, -200, 830], '#a8946a');
  line(w, -200, 830, -200, 816, '#5a4028', 2);
  poly(w, [-200, 816, -184, 820, -200, 824], '#3a6a7a');
  /* two cold camps the raiders may have used: ash, and scraps of red cloth no clan wears */
  for (const [x, y] of WCAMPS) {
    ell(w, x, y, 24, 10, '#3a3430');
    for (let i = 0; i < 6; i++) circ(w, x + rs(-16, 16), y + rs(-6, 6), rs(1, 2.5), 'rgba(20,18,16,.6)');
    poly(w, [x + 18, y - 4, x + 28, y - 6, x + 24, y + 2], '#a02828');
    poly(w, [x - 26, y + 6, x - 18, y + 2, x - 20, y + 9], '#a02828');
  }
  /* the High Cairn: a ring of standing stones round a great cairn */
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.283 + 0.35,
      x = WCAIRN[0] + Math.cos(a) * WCAIRN[2],
      y = WCAIRN[1] + Math.sin(a) * WCAIRN[2] * 0.8;
    ell(w, x + 6, y + 2, 13, 4, 'rgba(0,0,0,.35)');
    rrect(w, x - 9, y - 36, 18, 37, 5, '#8a8474');
    rrect(w, x - 9, y - 36, 7, 37, 3, '#a09a8a');
    circ(w, x - 1, y - 26, 2.2, 'rgba(255,240,190,.7)');
  }
  {
    const x = WCAIRN[0],
      y = WCAIRN[1] + 110;
    ell(w, x + 10, y + 4, 70, 20, 'rgba(0,0,0,.35)');
    for (let r = 0; r < 6; r++)
      for (let i = 0; i < 7 - r; i++) {
        const sx = x - 54 + i * 18 + r * 9,
          sy = y - 6 - r * 13;
        ell(w, sx, sy, 10, 8, R() < 0.5 ? '#9a9484' : '#86806e');
      }
    glow(w, x, y - 50, 40, '255,230,170', 0.25);
  }
}
/* the Lost Hills as Act 3's own map (data/lands/hills.js); Hearthmoor's map paints the Hill-Foot with the same painter */
function prepHills(M) {
  initSol(M);
  prepWest(M);
  prepBorders(M);
  clipSol(M);
}
function buildHills(w, M, opt = {}) {
  paintWest(w, M, !opt.ground);
  paintBorders(w, M);
}
