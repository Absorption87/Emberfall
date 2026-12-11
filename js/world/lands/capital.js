/* ---------- Mirenhalt's Market Gate district: the walls, the Tollmarket, the port, and the city beyond (Saga 2) ---------- */
/* Mirenhalt was raised by fen-folk on mounds and piles, and it does not look like Hearthmoor. Its houses are tall and
   narrow, of oxblood brick, tarred black boards or grey stone, on stone plinths with steps against the floods; their
   gables face the street, stepped like stairs or curved like bells, with a hoist beam at the top for lifting goods
   to the lofts. Roofs are green copper or black glazed tile; shutters are ochre, oxblood or teal; iron wall ties hold
   the fronts to the floors. Frost and old snow sit on every ledge. Sevar's Kontor on the Eastbank is the one
   building in another tongue: whitewash, blue tile, arches and a low dome.

   Walkable ground is the district's rectangles (CAP_WALK_R) and the Fen Road's causeway (CAP_WALK_B); the canal, the
   harbour and the fen are water. Everything north of the inner wall (y 420) is the rest of the city, painted. */
const CAP_IN = 420; // the inner wall's foot
const CAP_FW = [300, 350]; // the Fenwall, west
const CAP_GATE = [760, 870]; // the Market Gate's opening
const CAP_CANAL = [1920, 2010]; // the Tollcanal
const CAP_QUAY = 1485; // the quay's edge
const CAP_EAST = 2700; // the Ostra's west channel, and the Eastbank Bridge over it
const CAP_BRIDGES = [
  [1915, 730, 100, 80], // the Heron Bridge
  [1915, 1395, 100, 90], // the Quay Bridge
];
const CAP_PIERS = [
  [690, CAP_QUAY - 6, 64, 340],
  [1210, CAP_QUAY - 6, 60, 260],
  [2245, CAP_QUAY - 6, 80, 400],
];
const CAP_WALK_R = [
  [350, CAP_IN, CAP_CANAL[0] - 350, CAP_QUAY - CAP_IN],
  [CAP_CANAL[1], CAP_IN, CAP_EAST - CAP_CANAL[1], CAP_QUAY - CAP_IN],
  [CAP_FW[0] - 5, CAP_GATE[0], 60, CAP_GATE[1] - CAP_GATE[0]],
  [CAP_EAST - 4, 1085, 104, 80], // the Eastbank Bridge, barred
  ...CAP_BRIDGES,
  ...CAP_PIERS,
];
const CAP_WALK_B = [[0, 815, CAP_FW[0], 815, 96]]; // the Fen Road's causeway, outside the gate
const CAP_COL = [1140, 900]; // the Heron Column
const CAP_KONTOR = [2140, 560, 430, 330];
const CAP_CRANE = [1620, 1470];
const CAP_WAGONS = [
  [470, 1030, 1],
  [650, 1040, -1],
  [630, 780, 1],
];
/* the city's palette */
const CP = {
  brick: ['#7a3a2e', '#6e3328', '#84432f', '#5e2e26'],
  tar: ['#2c2a2a', '#363230', '#2a2826'],
  stone: ['#8e8c86', '#9a978f', '#7e7c76'],
  plaster: ['#d8ccb0', '#cfc09c', '#c8c2b0'],
  copper: '#5f8f84',
  tile: '#2e3236',
  red: '#7a3a2a',
  shut: ['#c99a3a', '#8a2a2a', '#2f6f7a', '#3a4a2a'],
};
/* the buildings: x (middle), y (the ground at its front), w, h (the walls), material and colour, gable, roof,
   storeys, extras. d: how deep its footprint is (walls are solid that far back). */
const CBLD = [
  /* the north side, under the inner wall */
  {
    id: 'guard',
    x: 520,
    y: 600,
    w: 180,
    h: 96,
    d: 100,
    mat: 'stone',
    wc: CP.stone[1],
    gable: 'step',
    rc: CP.tile,
    st: 2,
    sh: CP.shut[2],
    door: '#24464e',
    banner: '#2f6f7a',
    sign: 'MARKET GUARD',
  },
  {
    id: 'weigh',
    x: 800,
    y: 595,
    w: 290,
    h: 130,
    d: 150,
    mat: 'brick',
    wc: CP.brick[0],
    gable: 'step',
    rc: CP.copper,
    st: 2,
    arcade: 5,
    tower: 1,
    sign: 'WEIGH HOUSE',
  },
  {
    id: 'guild',
    x: 1470,
    y: 600,
    w: 270,
    h: 124,
    d: 150,
    mat: 'stone',
    wc: CP.stone[0],
    gable: 'bell',
    rc: CP.copper,
    st: 3,
    sh: CP.shut[0],
    cols: 4,
    vane: 1,
    sign: 'HALL OF THE MERCHANT GUILDS',
  },
  {
    id: 'h1',
    x: 1720,
    y: 585,
    w: 120,
    h: 110,
    d: 130,
    mat: 'tar',
    wc: CP.tar[0],
    gable: 'neck',
    rc: CP.tile,
    st: 3,
    sh: CP.shut[0],
    hoist: 1,
  },
  /* along the Fenwall, south of the caravan yard */
  {
    id: 'h2',
    x: 430,
    y: 1160,
    w: 130,
    h: 100,
    d: 110,
    mat: 'brick',
    wc: CP.brick[2],
    gable: 'step',
    rc: CP.tile,
    st: 2,
    sh: CP.shut[1],
  },
  /* the quay row: their fronts look over the harbour */
  {
    id: 'wh1',
    x: 430,
    y: 1310,
    w: 140,
    h: 120,
    d: 120,
    mat: 'tar',
    wc: CP.tar[1],
    gable: 'step',
    rc: CP.tile,
    st: 3,
    hoist: 1,
    doors: 1,
  },
  {
    id: 'inn',
    x: 700,
    y: 1310,
    w: 230,
    h: 112,
    d: 120,
    mat: 'plaster',
    wc: CP.plaster[0],
    gable: 'bell',
    rc: CP.red,
    st: 2,
    sh: CP.shut[1],
    sign: 'THE SALT HERON',
    lamp: 1,
  },
  {
    id: 'h3',
    x: 935,
    y: 1310,
    w: 170,
    h: 120,
    d: 120,
    mat: 'brick',
    wc: CP.brick[1],
    gable: 'step',
    rc: CP.copper,
    st: 3,
    sh: CP.shut[0],
  },
  {
    id: 'harb',
    x: 1340,
    y: 1310,
    w: 150,
    h: 120,
    d: 120,
    mat: 'stone',
    wc: CP.stone[2],
    gable: 'step',
    rc: CP.copper,
    st: 2,
    sh: CP.shut[2],
    mast: 1,
    sign: 'HARBOURMASTER',
  },
  {
    id: 'wh2',
    x: 1560,
    y: 1310,
    w: 200,
    h: 128,
    d: 120,
    mat: 'brick',
    wc: CP.brick[3],
    gable: 'step',
    rc: CP.tile,
    st: 3,
    hoist: 1,
    doors: 1,
  },
  {
    id: 'h4',
    x: 1805,
    y: 1310,
    w: 190,
    h: 116,
    d: 120,
    mat: 'tar',
    wc: CP.tar[2],
    gable: 'bell',
    rc: CP.tile,
    st: 3,
    sh: CP.shut[3],
  },
  /* the Eastbank */
  {
    id: 'h5',
    x: 2110,
    y: 1050,
    w: 120,
    h: 104,
    d: 110,
    mat: 'brick',
    wc: CP.brick[2],
    gable: 'neck',
    rc: CP.copper,
    st: 2,
    sh: CP.shut[2],
  },
  {
    id: 'h6',
    x: 2620,
    y: 1000,
    w: 140,
    h: 110,
    d: 110,
    mat: 'stone',
    wc: CP.stone[1],
    gable: 'step',
    rc: CP.tile,
    st: 3,
    sh: CP.shut[1],
  },
  {
    id: 'wh3',
    x: 2130,
    y: 1310,
    w: 200,
    h: 128,
    d: 120,
    mat: 'tar',
    wc: CP.tar[0],
    gable: 'step',
    rc: CP.tile,
    st: 3,
    hoist: 1,
    doors: 1,
  },
  {
    id: 'wh4',
    x: 2420,
    y: 1310,
    w: 220,
    h: 124,
    d: 120,
    mat: 'brick',
    wc: CP.brick[0],
    gable: 'step',
    rc: CP.copper,
    st: 3,
    hoist: 1,
    doors: 1,
  },
  {
    id: 'h7',
    x: 2625,
    y: 1310,
    w: 130,
    h: 112,
    d: 120,
    mat: 'plaster',
    wc: CP.plaster[2],
    gable: 'bell',
    rc: CP.red,
    st: 2,
    sh: CP.shut[2],
  },
];
/* market stalls: x, y (front), awning colours, what is on the table */
const CSTALL = [
  [800, 770, ['#c03a2a', '#e8d8b0'], 'spice'],
  [930, 770, ['#2f6f7a', '#e8e0d0'], 'amber'],
  [800, 1010, ['#3a5a2a', '#e8d8b0'], 'flask'],
  [930, 1010, ['#8a5a2a', '#e8d8b0'], 'cheese'],
  [1360, 770, ['#e8b84a', '#2a5a8a'], 'silk'],
  [1490, 770, ['#6a3a6a', '#e8e0d0'], 'fur'],
  [1360, 1010, ['#2a4a6a', '#e8e0d0'], 'fish'],
  [1490, 1010, ['#8a2a2a', '#e8d8b0'], 'cabbage'],
];
const CLAMPS = [
  [640, 700],
  [1000, 700],
  [1290, 700],
  [640, 1170],
  [1640, 1170],
  [1640, 700],
  [1000, 1170],
  [1290, 1170],
  [380, 960],
  [520, 1420],
  [900, 1420],
  [1160, 1420],
  [1460, 1420],
  [1760, 1420],
  [2060, 1420],
  [2360, 1420],
  [2060, 960],
  [2560, 960],
  [2560, 1180],
  [1880, 820],
];
function prepCapital(M) {
  initSol(M);
  for (const b of CBLD) M.sol.r.push([b.x - b.w / 2, b.y - b.d, b.w, b.d]);
  for (const [x, y] of CSTALL) M.sol.r.push([x - 46, y - 26, 92, 26]);
  for (const [x, y] of CAP_WAGONS) M.sol.r.push([x - 44, y - 34, 88, 30]);
  M.sol.c.push([CAP_COL[0], CAP_COL[1], 34], [CAP_CRANE[0], CAP_CRANE[1] - 10, 30]);
  M.sol.r.push(CAP_KONTOR.slice(), [520, 1406, 160, 24], [100, 768, 14, 94], [CAP_EAST + 10, 1080, 12, 90]);
  /* the gatehouse towers either side of the Market Gate, and the inner wall's gate towers */
  M.sol.c.push([CAP_FW[1] + 10, CAP_GATE[0] - 8, 26], [CAP_FW[1] + 10, CAP_GATE[1] + 4, 26]);
  M.sol.r.push([1050, CAP_IN, 40, 40], [1190, CAP_IN, 40, 40]);
  for (const [x, y] of CLAMPS) {
    M.sol.c.push([x, y, 6]);
    M.lights.push([x, y - 46, 120]);
  }
  M.lights.push(
    [700, 1270, 160],
    [CAP_COL[0], CAP_COL[1] - 80, 140],
    [2560, 1850, 260],
    [CAP_FW[1], 815, 150]
  );
}
/* one gable's outline, from its left foot (gl, top) to its right foot: stepped, bell or neck */
function cGable(type, gl, gw, top, gr) {
  const p = [],
    cx = gl + gw / 2;
  if (type === 'step') {
    const n = 4,
      sw = gw / 2 / (n + 0.5),
      sh = gr / (n + 1);
    p.push(gl, top);
    for (let i = 0; i < n; i++)
      p.push(gl + sw * i, top - sh * (i + 1), gl + sw * (i + 1), top - sh * (i + 1));
    p.push(cx - sw / 2, top - gr, cx + sw / 2, top - gr);
    for (let i = n - 1; i >= 0; i--)
      p.push(gl + gw - sw * (i + 1), top - sh * (i + 1), gl + gw - sw * i, top - sh * (i + 1));
    p.push(gl + gw, top);
  } else if (type === 'bell') {
    /* a bell gable: concave shoulders sweeping up into a narrow front with a round cap */
    const a = gl + gw * 0.27,
      b = gl + gw * 0.73;
    p.push(gl, top);
    for (let i = 1; i <= 8; i++) {
      const t = i / 8;
      p.push(gl + (a - gl) * t, top - gr * 0.55 * t * t);
    }
    p.push(a, top - gr * 0.78);
    for (let i = 0; i <= 10; i++) {
      const ang = Math.PI - (i / 10) * Math.PI;
      p.push(cx + (Math.cos(ang) * (b - a)) / 2, top - gr * 0.78 - Math.sin(ang) * gr * 0.22);
    }
    p.push(b, top - gr * 0.55);
    for (let i = 7; i >= 0; i--) {
      const t = i / 8;
      p.push(gl + gw - (gl + gw - b) * t, top - gr * 0.55 * t * t);
    }
  } else {
    /* a neck gable: low shoulders, then a tall narrow neck */
    p.push(
      gl,
      top,
      gl + gw * 0.12,
      top - gr * 0.35,
      gl + gw * 0.3,
      top - gr * 0.4,
      gl + gw * 0.3,
      top - gr * 0.92
    );
    p.push(
      cx,
      top - gr,
      gl + gw * 0.7,
      top - gr * 0.92,
      gl + gw * 0.7,
      top - gr * 0.4,
      gl + gw * 0.88,
      top - gr * 0.35,
      gl + gw,
      top
    );
  }
  return p;
}
/* a Mirenhalt front: plinth, walls, windows, gables (a wide front gets several, side by side), roof */
function cbld(w, b) {
  const { x, y, w: W, h: H } = b,
    L = x - W / 2,
    top = y - H,
    ng = W > 170 ? Math.round(W / 115) : 1, // how many gables across the front
    gw = W / ng,
    gr = gw * (b.gable === 'step' ? 0.62 : b.gable === 'bell' ? 0.72 : 0.7),
    dark = shade(b.wc, 0.62),
    trim = b.mat === 'plaster' ? '#8a7a5a' : '#e8e4da';
  /* shadow to the right, and the roof running back behind the gables */
  poly(
    w,
    [x + W / 2, y, x + W / 2 + 34, y - 10, x + W / 2 + 34, top - gr * 0.6, x + W / 2, top - gr * 0.3],
    'rgba(0,0,0,.28)'
  );
  for (let g = 0; g < ng; g++) {
    const gx = L + gw * g + gw / 2;
    poly(
      w,
      [
        gx - gw * 0.18,
        top - gr + 6,
        gx + gw * 0.18,
        top - gr + 6,
        gx + gw / 2 + 24,
        top - 12,
        gx + gw / 2,
        top,
      ],
      b.rc
    );
    poly(
      w,
      [gx + gw * 0.18, top - gr + 6, gx + gw / 2 + 24, top - 12, gx + gw / 2 + 18, top - 4],
      shade(b.rc, 0.75)
    );
  }
  /* the whole front: walls, then each gable */
  const gp = [];
  for (let g = 0; g < ng; g++) {
    const q = cGable(b.gable, L + gw * g, gw, top, gr);
    if (g) q.splice(0, 2); // the gables share their feet
    gp.push(...q);
  }
  w.fillStyle = b.wc;
  w.beginPath();
  w.moveTo(L, y);
  for (let i = 0; i < gp.length; i += 2) w.lineTo(gp[i], gp[i + 1]);
  w.lineTo(L + W, y);
  w.closePath();
  w.fill();
  w.save();
  w.clip();
  if (b.mat === 'brick')
    for (let r = 0, yy = y; yy > top - gr; r++, yy -= 6) {
      line(w, L, yy, L + W, yy, dark, 0.8);
      for (let c = (r % 2) * 7; c < W; c += 14) line(w, L + c, yy, L + c, yy - 6, dark, 0.6);
    }
  else if (b.mat === 'tar')
    for (let c = 0; c < W; c += 8) {
      line(w, L + c, y, L + c, top - gr, 'rgba(255,255,255,.07)', 1.2);
      line(w, L + c + 4, y, L + c + 4, top - gr, 'rgba(0,0,0,.25)', 1);
    }
  else if (b.mat === 'stone')
    for (let r = 0, yy = y; yy > top - gr; r++, yy -= 12)
      for (let c = (r % 2) * 13; c < W + 26; c += 26) {
        w.strokeStyle = dark;
        w.lineWidth = 0.8;
        w.strokeRect(L + c - 13, yy - 12, 26, 12);
      }
  /* light from the west, shadow to the east */
  const lg = w.createLinearGradient(L, 0, L + W, 0);
  lg.addColorStop(0, 'rgba(255,255,255,.06)');
  lg.addColorStop(1, 'rgba(0,0,0,.22)');
  w.fillStyle = lg;
  w.fillRect(L, top - gr, W, H + gr);
  w.restore();
  /* the coping: pale stone along each step or curve */
  w.strokeStyle = trim;
  w.lineWidth = 3;
  w.lineJoin = 'miter';
  w.beginPath();
  w.moveTo(gp[0], gp[1]);
  for (let i = 2; i < gp.length; i += 2) w.lineTo(gp[i], gp[i + 1]);
  w.stroke();
  /* snow on the steps and the tops */
  w.strokeStyle = 'rgba(240,246,250,.85)';
  w.lineWidth = 2;
  w.beginPath();
  for (let i = 0; i < gp.length - 2; i += 2)
    if (Math.abs(gp[i + 1] - gp[i + 3]) < 1 && gp[i + 1] < top - 2) {
      w.moveTo(gp[i], gp[i + 1] - 2);
      w.lineTo(gp[i + 2], gp[i + 3] - 2);
    }
  w.stroke();
  /* each gable's top: a finial, the guilds' ship, or a hoist beam over a loft door; a round window below */
  for (let g = 0; g < ng; g++) {
    const gx = L + gw * g + gw / 2,
      ay = top - gr;
    circ(w, gx, top - gr * 0.38, Math.min(8, gw * 0.06), '#ece8de');
    circ(w, gx, top - gr * 0.38, Math.min(6, gw * 0.045), '#2a3440');
    if (b.hoist) {
      rrect(w, gx - 8, ay + gr * 0.5, 16, 20, 1, '#3a2a1a');
      line(w, gx, ay + gr * 0.3, gx, ay + gr * 0.3 - 3, '#3a2a1a', 6);
      line(w, gx, ay + gr * 0.28, gx + 4, ay + gr * 0.28 + 26, '#5a4a3a', 1);
      circ(w, gx + 4, ay + gr * 0.28 + 27, 2, '#6a6a6a');
    } else if (b.vane && g === Math.floor(ng / 2)) {
      line(w, gx, ay, gx, ay - 12, '#2a2a2a', 2);
      poly(w, [gx - 10, ay - 16, gx + 10, ay - 16, gx + 6, ay - 12, gx - 6, ay - 12], '#e8c050');
      line(w, gx, ay - 16, gx, ay - 30, '#e8c050', 1.5);
      poly(w, [gx, ay - 30, gx + 9, ay - 20, gx, ay - 18], '#f2d070');
    } else {
      line(w, gx, ay, gx, ay - 10, '#2a2a2a', 2);
      poly(w, [gx - 3.5, ay - 10, gx, ay - 17, gx + 3.5, ay - 10], '#2a2a2a');
    }
  }
  /* the plinth, against floods */
  rrect(w, L - 3, y - 12, W + 6, 12, 1, '#4e4c48');
  line(w, L - 3, y - 12, L + W + 3, y - 12, '#6a6864', 2);
  /* windows: tall, white-framed, small-paned; shutters; the top storey's in the gable */
  const st = b.st || 2,
    fh = (H - 12) / st,
    nw = Math.max(2, Math.round(W / 46));
  for (let f = 0; f < st; f++) {
    const wy = y - 12 - fh * f - fh * 0.55;
    for (let i = 0; i < nw; i++) {
      const wx = L + (W * (i + 0.5)) / nw;
      if (f === 0 && (b.arcade || b.cols || (b.doors && i % 2 === 0))) continue;
      if (f === 0 && Math.abs(wx - x) < 14 && !b.doors) continue;
      const ww = Math.min(16, W / nw - 10),
        wh = fh * 0.58;
      rrect(w, wx - ww / 2 - 2, wy - wh / 2 - 2, ww + 4, wh + 4, 1, '#ece8de');
      rrect(w, wx - ww / 2, wy - wh / 2, ww, wh, 1, R() < 0.35 ? '#ffd27a' : '#2a3440');
      line(w, wx, wy - wh / 2, wx, wy + wh / 2, '#ece8de', 1.2);
      for (let k = 1; k < 3; k++)
        line(
          w,
          wx - ww / 2,
          wy - wh / 2 + (wh * k) / 3,
          wx + ww / 2,
          wy - wh / 2 + (wh * k) / 3,
          '#ece8de',
          1
        );
      if (b.sh) {
        rrect(w, wx - ww / 2 - 7, wy - wh / 2, 5, wh, 1, b.sh);
        rrect(w, wx + ww / 2 + 2, wy - wh / 2, 5, wh, 1, b.sh);
      }
      /* frost on the sill */
      line(w, wx - ww / 2 - 2, wy + wh / 2 + 2, wx + ww / 2 + 2, wy + wh / 2 + 2, 'rgba(240,246,250,.9)', 2);
    }
    /* iron wall ties between the storeys */
    if (f > 0 && b.mat !== 'plaster')
      for (const tx of [L + 8, L + W - 8]) {
        line(w, tx - 4, y - 12 - fh * f + 3, tx + 4, y - 12 - fh * f - 3, '#1a1a1a', 2);
        circ(w, tx, y - 12 - fh * f, 1.6, '#1a1a1a');
      }
  }
  /* ground floor: arcade, columns, warehouse doors or a front door up its steps */
  if (b.arcade) {
    const n = b.arcade,
      aw = W / n;
    for (let i = 0; i < n; i++) {
      const ax = L + aw * (i + 0.5);
      w.fillStyle = '#1e1c1c';
      w.beginPath();
      w.moveTo(ax - aw * 0.36, y - 12);
      w.lineTo(ax - aw * 0.36, y - fh * 0.62);
      w.arc(ax, y - fh * 0.62, aw * 0.36, Math.PI, 0);
      w.lineTo(ax + aw * 0.36, y - 12);
      w.fill();
      /* the great scales, hanging in the arches */
      line(w, ax, y - fh * 0.85, ax, y - fh * 0.62, '#8a7a5a', 1.4);
      line(w, ax - 10, y - fh * 0.62, ax + 10, y - fh * 0.62, '#c9a050', 2);
      for (const s of [-1, 1]) ell(w, ax + s * 10, y - fh * 0.48, 6, 2.5, '#c9a050');
    }
  } else if (b.cols) {
    for (let i = 0; i < b.cols; i++) {
      const cx = L + 18 + ((W - 36) * i) / (b.cols - 1);
      rrect(w, cx - 6, y - fh - 4, 12, fh - 8, 2, shade(b.wc, 1.15));
      rrect(w, cx - 8, y - fh - 6, 16, 4, 1, shade(b.wc, 1.25));
    }
    rrect(w, x - 14, y - 44, 28, 32, 3, '#3a2a1a');
  } else if (b.doors) {
    for (let i = 0; i < nw; i += 2) {
      const dx = L + (W * (i + 0.5)) / nw;
      rrect(w, dx - 15, y - 12 - fh * 0.82, 30, fh * 0.82, 2, '#3a2a1a');
      line(w, dx, y - 12 - fh * 0.82, dx, y - 12, '#2a1a10', 1.4);
      line(w, dx - 15, y - 12 - fh * 0.82, dx + 15, y - 12, 'rgba(0,0,0,.25)', 1);
    }
  } else {
    const dw = 20,
      dh = 34;
    rrect(w, x - dw / 2 - 8, y - 6, dw + 16, 6, 1, '#6a6864');
    rrect(w, x - dw / 2 - 4, y - 12, dw + 8, 6, 1, '#7a7874');
    w.fillStyle = b.door || '#3a2418';
    w.beginPath();
    w.moveTo(x - dw / 2, y - 12);
    w.lineTo(x - dw / 2, y - 12 - dh + dw / 2);
    w.arc(x, y - 12 - dh + dw / 2, dw / 2, Math.PI, 0);
    w.lineTo(x + dw / 2, y - 12);
    w.fill();
    circ(w, x + dw / 2 - 4, y - 12 - dh / 2, 1.4, '#d8b860');
  }
  /* a lantern on a bracket by the door */
  if (b.lamp || b.sign) {
    line(w, L + 14, y - fh * 0.9, L + 26, y - fh * 0.9, '#1a1a1a', 2);
    rrect(w, L + 22, y - fh * 0.9, 8, 12, 2, '#2a2a2a');
    rrect(w, L + 23.5, y - fh * 0.9 + 2, 5, 8, 1, '#ffd27a');
    glow(w, L + 26, y - fh * 0.9 + 6, 20, '255,210,130', 0.45);
  }
  /* the sign board over the ground floor */
  if (b.sign) {
    w.font = 'bold 11px Georgia, serif';
    const tw = w.measureText(b.sign).width + 16,
      sy = y - fh - 8;
    rrect(w, x - tw / 2, sy - 9, tw, 16, 2, '#1f2a2e');
    w.strokeStyle = '#c9a050';
    w.lineWidth = 1;
    w.strokeRect(x - tw / 2 + 2, sy - 7, tw - 4, 12);
    w.fillStyle = '#e8d8a8';
    w.textAlign = 'center';
    w.fillText(b.sign, x, sy + 3);
    w.textAlign = 'left';
  }
  if (b.banner) {
    for (const bx of [L + 10, L + W - 22]) {
      line(w, bx + 6, top + 4, bx + 6, top + 8, '#1a1a1a', 2);
      poly(w, [bx, top + 8, bx + 12, top + 8, bx + 12, top + 42, bx + 6, top + 36, bx, top + 42], b.banner);
      line(w, bx + 4, top + 22, bx + 8, top + 16, '#e8e4da', 1.6);
      line(w, bx + 8, top + 16, bx + 7, top + 28, '#e8e4da', 1.4);
    }
  }
  if (b.tower) {
    /* the Weigh House's clock tower, copper-spired, on its east end */
    const tx = L + W - 34,
      th = H + gr + 70;
    rrect(w, tx - 22, y - th, 44, th - 12, 1, shade(b.wc, 0.92));
    for (let yy = y - 12; yy > y - th; yy -= 6) line(w, tx - 22, yy, tx + 22, yy, shade(b.wc, 0.6), 0.7);
    circ(w, tx, y - th + 34, 14, '#ece8de');
    circ(w, tx, y - th + 34, 12, '#1f2a2e');
    line(w, tx, y - th + 34, tx, y - th + 25, '#e8c050', 2);
    line(w, tx, y - th + 34, tx + 7, y - th + 37, '#e8c050', 2);
    poly(w, [tx - 26, y - th, tx + 26, y - th, tx, y - th - 70], CP.copper);
    poly(w, [tx, y - th - 70, tx + 26, y - th, tx + 4, y - th], shade(CP.copper, 0.75));
    line(w, tx, y - th - 70, tx, y - th - 86, '#2a2a2a', 2);
    circ(w, tx, y - th - 88, 3, '#e8c050');
    rrect(w, tx - 10, y - th + 56, 20, 26, 8, '#1e1c1c');
  }
  if (b.mast) {
    /* the harbour's signal mast: flags for the tide and the weather */
    const mx = L + W - 16;
    line(w, mx, top - gr * 0.4, mx, top - gr - 70, '#3a2a1a', 3);
    line(w, mx - 16, top - gr - 50, mx + 16, top - gr - 50, '#3a2a1a', 2);
    poly(w, [mx + 16, top - gr - 50, mx + 30, top - gr - 46, mx + 16, top - gr - 42], '#c03a2a');
    poly(w, [mx - 16, top - gr - 50, mx - 30, top - gr - 46, mx - 16, top - gr - 42], '#e8c050');
  }
  /* icicles off the eaves */
  for (let ix = L + 4; ix < L + W - 2; ix += rs(6, 14))
    poly(w, [ix - 1.5, top + 1, ix + 1.5, top + 1, ix, top + rs(4, 11)], 'rgba(225,240,250,.8)');
}
/* the Sevari Kontor: whitewash and blue tile behind its own wall, arched, with a low dome and a slim tower */
function paintKontor(w) {
  const [X, Y, W, H] = CAP_KONTOR,
    by = Y + H;
  /* the court: pale tiles, set in a star, with side walls */
  rrect(w, X, Y, W, H, 0, '#d8ccb0');
  for (let tx = X; tx < X + W; tx += 20)
    for (let ty = Y; ty < by; ty += 20) {
      rrect(w, tx + 1, ty + 1, 18, 18, 1, (tx / 20 + ty / 20) % 2 ? '#e4d8bc' : '#cfc2a4');
      poly(w, [tx + 10, ty + 4, tx + 16, ty + 10, tx + 10, ty + 16, tx + 4, ty + 10], 'rgba(42,90,154,.25)');
    }
  for (const sx of [X, X + W - 14]) {
    rrect(w, sx, Y - 30, 14, H + 30, 1, '#ece6da');
    rrect(w, sx + 3, Y - 30, 8, H + 30, 0, '#e2dace');
  }
  /* a fountain and an orange tree in a blue pot, in the court before the wall */
  const fx = X + 110,
    fy = by - 80;
  ell(w, fx, fy, 30, 12, '#2a5a9a');
  ell(w, fx, fy - 2, 26, 9, 'rgba(200,225,240,.8)');
  rrect(w, fx - 4, fy - 22, 8, 20, 2, '#ece6da');
  const ox = X + W - 120,
    oy = by - 70;
  rrect(w, ox - 12, oy - 18, 24, 18, 4, '#2a5a9a');
  circ(w, ox, oy - 36, 18, '#3a6a3a');
  for (let i = 0; i < 7; i++) circ(w, ox + Math.cos(i) * 11, oy - 36 + Math.sin(i * 1.7) * 9, 2.6, '#e8902a');
  /* the house inside the court */
  const hx = X + W / 2,
    hy = Y + 170;
  rrect(w, hx - 150, hy - 110, 300, 110, 2, '#ece6da');
  for (let i = 0; i < 5; i++) {
    const ax = hx - 120 + i * 60;
    w.fillStyle = '#2a3a5a';
    w.beginPath();
    w.moveTo(ax - 12, hy - 20);
    w.lineTo(ax - 12, hy - 62);
    w.quadraticCurveTo(ax, hy - 86, ax + 12, hy - 62);
    w.lineTo(ax + 12, hy - 20);
    w.fill();
  }
  for (let i = 0; i < 30; i++) rrect(w, hx - 150 + i * 10, hy - 100, 9, 8, 1, i % 2 ? '#2a5a9a' : '#e8c050');
  ell(w, hx, hy - 110, 90, 54, '#d8d0c0');
  ell(w, hx - 18, hy - 124, 50, 30, '#ece6da');
  circ(w, hx, hy - 166, 5, '#e8c050');
  /* the tower */
  rrect(w, X + W - 70, Y - 40, 30, 170, 2, '#ece6da');
  for (let yy = Y - 30; yy < Y + 120; yy += 30) rrect(w, X + W - 62, yy, 14, 14, 6, '#2a3a5a');
  ell(w, X + W - 55, Y - 44, 18, 10, '#2a5a9a');
  line(w, X + W - 55, Y - 52, X + W - 55, Y - 70, '#e8c050', 2);
  /* the court's wall, with a blue-tiled band and a horseshoe-arched gate */
  rrect(w, X, by - 46, W, 46, 1, '#ece6da');
  for (let i = 0; i < W; i += 12) rrect(w, X + i, by - 40, 11, 7, 1, i % 24 ? '#2a5a9a' : '#3a7aba');
  for (let i = 0; i < W; i += 18)
    poly(w, [X + i, by - 46, X + i + 9, by - 54, X + i + 18, by - 46], '#d8d0c0');
  const gx = X + W / 2 + 5;
  w.fillStyle = '#4a3a2a';
  w.beginPath();
  w.moveTo(gx - 22, by);
  w.lineTo(gx - 22, by - 26);
  w.arc(gx, by - 26, 22, Math.PI * 1.15, Math.PI * 1.85 + 0.0);
  w.lineTo(gx + 22, by);
  w.fill();
  line(w, gx, by - 44, gx, by, '#2a1a10', 1.5);
  /* saffron awnings over the court wall */
  for (const ax of [X + 40, X + W - 110]) {
    poly(w, [ax, by - 46, ax + 70, by - 46, ax + 78, by - 30, ax - 8, by - 30], '#e8a83a');
    for (let i = 0; i < 6; i++) line(w, ax - 6 + i * 14, by - 30, ax + 2 + i * 12, by - 46, '#c97a1a', 1.5);
  }
  /* the Sevari banner: a gold star on blue */
  line(w, gx + 50, by - 46, gx + 50, by - 110, '#3a2a1a', 2);
  poly(w, [gx + 50, by - 110, gx + 84, by - 104, gx + 50, by - 96], '#2a5a9a');
  circ(w, gx + 62, by - 103, 3, '#e8c050');
}
/* the rest of Mirenhalt, beyond the inner wall: Crown Hill and its palace, then roof after roof into the haze */
function paintSkyline(w) {
  S = 8803;
  const g = w.createLinearGradient(0, 0, 0, CAP_IN);
  g.addColorStop(0, '#a8b2ba');
  g.addColorStop(0.6, '#7e868e');
  g.addColorStop(1, '#5a5e64');
  w.fillStyle = g;
  w.fillRect(0, 0, 2800, CAP_IN);
  /* Crown Hill */
  w.fillStyle = '#6e7468';
  w.beginPath();
  w.moveTo(260, 300);
  w.bezierCurveTo(420, 60, 820, 40, 1020, 300);
  w.fill();
  const row = (y0, s, haze, x0 = 0, x1 = 2800, hill) => {
    for (let x = x0; x < x1;) {
      const bw = rs(34, 80) * s,
        bh = rs(50, 110) * s * (hill ? 0.8 : 1),
        gy = hill ? y0 - Math.max(0, 200 - Math.abs(x - 640) * 0.55) * s * 0.9 : y0,
        mat = R();
      const col =
        mat < 0.45
          ? pick2(CP.brick)
          : mat < 0.7
            ? pick2(CP.tar)
            : mat < 0.88
              ? pick2(CP.stone)
              : pick2(CP.plaster);
      const top = gy - bh,
        gr = bw * 0.5;
      poly(w, [x, gy, x, top, x + bw / 2, top - gr, x + bw, top, x + bw, gy], col);
      if (R() < 0.6)
        for (let k = 0; k < 4; k++) {
          const sw = bw / 9;
          rrect(
            w,
            x + bw / 2 - sw * (k + 1) - 1,
            top - gr + (gr / 4) * k,
            sw * 2 * (k + 1) + 2,
            3,
            0,
            shade(col, 0.8)
          );
        }
      poly(
        w,
        [x + bw / 2, top - gr, x + bw + 6 * s, top - 6 * s, x + bw, top],
        R() < 0.5 ? CP.copper : CP.tile
      );
      for (let wy = top + 8 * s; wy < gy - 8 * s; wy += 16 * s)
        for (let wx = x + 6 * s; wx < x + bw - 8 * s; wx += 12 * s)
          if (R() < 0.55) rrect(w, wx, wy, 4 * s, 7 * s, 0, R() < 0.18 ? '#ffd27a' : 'rgba(20,26,32,.7)');
      line(w, x + bw / 2, top - gr, x + bw / 2, top - gr - 4 * s, '#2a2a2a', 1);
      if (R() < 0.3) {
        const cx = x + bw * rs(0.2, 0.8);
        rrect(w, cx - 3 * s, top - gr * 0.6 - 10 * s, 6 * s, 12 * s, 0, shade(col, 0.8));
        for (let k = 0; k < 3; k++)
          glow(w, cx + k * 8 * s, top - gr - 14 * s - k * 14 * s, (10 + k * 6) * s, '200,205,210', 0.25);
      }
      /* now and then a church tower or a guild spire */
      if (R() < 0.07) {
        const th = rs(120, 200) * s;
        rrect(w, x + bw / 2 - 12 * s, gy - th, 24 * s, th, 0, shade(col, 0.9));
        poly(
          w,
          [x + bw / 2 - 15 * s, gy - th, x + bw / 2 + 15 * s, gy - th, x + bw / 2, gy - th - 60 * s],
          CP.copper
        );
        circ(w, x + bw / 2, gy - th + 20 * s, 5 * s, '#e8e4da');
      }
      x += bw + rs(-4, 6) * s;
    }
    const hz = w.createLinearGradient(0, y0 - 200 * s, 0, y0);
    hz.addColorStop(0, `rgba(168,178,186,${haze})`);
    hz.addColorStop(1, `rgba(168,178,186,${haze * 0.4})`);
    w.fillStyle = hz;
    w.fillRect(x0, 0, x1 - x0, y0 + 2);
  };
  const pick2 = a => a[Math.floor(R() * a.length)];
  row(120, 0.42, 0.55);
  row(170, 0.5, 0.45);
  /* the palace on Crown Hill: a long front, round towers with copper caps, banners */
  {
    const px = 640,
      py = 120;
    rrect(w, px - 160, py - 60, 320, 60, 1, '#9a978f');
    for (let i = 0; i < 9; i++) rrect(w, px - 150 + i * 34, py - 50, 10, 18, 4, '#2a3440');
    for (const tx of [px - 170, px - 60, px + 60, px + 170]) {
      rrect(w, tx - 16, py - 110, 32, 110, 1, '#8e8c86');
      poly(w, [tx - 20, py - 110, tx + 20, py - 110, tx, py - 160], CP.copper);
      line(w, tx, py - 160, tx, py - 178, '#2a2a2a', 1.5);
      poly(w, [tx, py - 178, tx + 14, py - 174, tx, py - 170], '#2f6f7a');
    }
    rrect(w, px - 26, py - 150, 52, 150, 1, '#a5a29a');
    poly(w, [px - 32, py - 150, px + 32, py - 150, px, py - 230], CP.copper);
    circ(w, px, py - 120, 9, '#e8c050');
    glow(w, px, py - 60, 120, '230,235,240', 0.25);
  }
  row(230, 0.6, 0.32, 0, 2800, 1);
  row(290, 0.72, 0.2);
  row(350, 0.86, 0.1);
  /* smoke from a thousand chimneys, drifting east */
  for (let i = 0; i < 60; i++) glow(w, rs(0, 2800), rs(20, 260), rs(30, 90), '190,196,202', 0.12);
  /* the inner wall: grey stone, crenellated, with round towers, the Crown Gate and the Canal Gate */
  const wy0 = CAP_IN - 64;
  rrect(w, 0, wy0, 2800, 64, 0, '#7a7870');
  for (let yy = wy0 + 10; yy < CAP_IN; yy += 10) line(w, 0, yy, 2800, yy, '#66645e', 1);
  for (let x = 0; x < 2800; x += 22) rrect(w, x, wy0 - 12, 13, 12, 0, '#7a7870');
  line(w, 0, wy0 - 12, 2800, wy0 - 12, 'rgba(240,246,250,.7)', 2);
  for (let x = 0; x < 2800; x += 22) line(w, x, wy0 - 12, x + 13, wy0 - 12, 'rgba(240,246,250,.9)', 3);
  const tower = (tx, th) => {
    rrect(w, tx - 28, CAP_IN - th, 56, th, 2, '#86847c');
    for (let yy = CAP_IN - th + 10; yy < CAP_IN; yy += 10) line(w, tx - 28, yy, tx + 28, yy, '#70706a', 1);
    poly(w, [tx - 34, CAP_IN - th, tx + 34, CAP_IN - th, tx, CAP_IN - th - 60], CP.copper);
    poly(w, [tx, CAP_IN - th - 60, tx + 34, CAP_IN - th, tx + 6, CAP_IN - th], shade(CP.copper, 0.75));
    rrect(w, tx - 5, CAP_IN - th + 30, 10, 18, 4, '#2a3440');
  };
  for (const tx of [380, 700, 1680, 2280, 2600]) tower(tx, 110);
  /* the Crown Gate: twin towers, the Crown's heron over the arch, the portcullis down */
  tower(1070, 140);
  tower(1210, 140);
  rrect(w, 1090, CAP_IN - 110, 100, 110, 1, '#8e8c84');
  w.fillStyle = '#1a1a1c';
  w.beginPath();
  w.moveTo(1104, CAP_IN);
  w.lineTo(1104, CAP_IN - 56);
  w.arc(1140, CAP_IN - 56, 36, Math.PI, 0);
  w.lineTo(1176, CAP_IN);
  w.fill();
  for (let gx = 1108; gx < 1176; gx += 9) line(w, gx, CAP_IN - 88, gx, CAP_IN - 2, '#4a4844', 2.5);
  for (let gy = CAP_IN - 80; gy < CAP_IN; gy += 12) line(w, 1104, gy, 1176, gy, '#4a4844', 2);
  rrect(w, 1118, CAP_IN - 104, 44, 14, 2, '#2f6f7a');
  line(w, 1132, CAP_IN - 94, 1140, CAP_IN - 101, '#e8e4da', 2);
  line(w, 1140, CAP_IN - 101, 1146, CAP_IN - 94, '#e8e4da', 2);
  /* the Canal Gate: a water arch over the Tollcanal, its grille down to the ice */
  rrect(w, CAP_CANAL[0] - 30, CAP_IN - 120, CAP_CANAL[1] - CAP_CANAL[0] + 60, 120, 1, '#86847c');
  w.fillStyle = '#16181a';
  w.beginPath();
  w.moveTo(CAP_CANAL[0], CAP_IN);
  w.lineTo(CAP_CANAL[0], CAP_IN - 50);
  w.arc((CAP_CANAL[0] + CAP_CANAL[1]) / 2, CAP_IN - 50, (CAP_CANAL[1] - CAP_CANAL[0]) / 2, Math.PI, 0);
  w.lineTo(CAP_CANAL[1], CAP_IN);
  w.fill();
  for (let gx = CAP_CANAL[0] + 6; gx < CAP_CANAL[1]; gx += 10)
    line(w, gx, CAP_IN - 92, gx, CAP_IN, '#4a4844', 2.5);
  /* a footway gate beside it, shut */
  rrect(w, 1850, CAP_IN - 48, 36, 48, 4, '#3a2a1a');
  line(w, 1868, CAP_IN - 48, 1868, CAP_IN, '#2a1a10', 1.5);
}
function paintCapital(w, M) {
  S = 8811;
  const W = M.w,
    H = M.h;
  /* the sea and the river, under everything */
  const sg = w.createLinearGradient(0, CAP_QUAY, 0, H);
  sg.addColorStop(0, '#2e4048');
  sg.addColorStop(1, '#22323a');
  w.fillStyle = sg;
  w.fillRect(0, 0, W, H);
  for (let i = 0; i < 420; i++) {
    const x = rs(0, W),
      y = rs(CAP_QUAY, H),
      l = rs(10, 40);
    line(w, x, y, x + l, y, R() < 0.5 ? 'rgba(170,195,205,.18)' : 'rgba(10,20,26,.25)', rs(1, 2));
  }
  for (let i = 0; i < 40; i++) {
    const x = rs(0, W),
      y = rs(CAP_QUAY + 20, H);
    ell(w, x, y, rs(30, 90), rs(8, 20), 'rgba(200,220,230,.16)'); // floes
  }
  /* the fen outside the Fenwall */
  w.fillStyle = '#2a3430';
  w.fillRect(0, 0, CAP_FW[0], CAP_QUAY);
  for (let i = 0; i < 24; i++) {
    const cx = rs(0, CAP_FW[0]),
      cy = rs(CAP_IN - 40, CAP_QUAY),
      rad = rs(24, 60);
    ell(w, cx, cy + 4, rad * 0.9, rad * 0.35, 'rgba(40,36,24,.35)');
    for (let k = 0; k < rad * 1.6; k++) {
      const a = rs(0, 6.283),
        r = Math.sqrt(R()) * rad,
        x = cx + Math.cos(a) * r,
        y = cy + Math.sin(a) * r * 0.4;
      if (Math.abs(y - 815) < 62 || x > CAP_FW[0] - 6) continue;
      for (let t = 0; t < 3; t++) {
        const lean = rs(-5, 5),
          h = rs(8, 15);
        line(w, x, y, x + lean, y - h, R() < 0.5 ? '#a8925e' : '#8a7448', 1.3);
        if (R() < 0.3) ell(w, x + lean, y - h - 2, 1.4, 3.2, '#5a3a20');
      }
    }
  }
  for (let i = 0; i < 20; i++)
    ell(w, rs(0, CAP_FW[0]), rs(CAP_IN, CAP_QUAY), rs(20, 60), rs(6, 16), 'rgba(200,220,230,.2)');
  /* the causeway to the gate, and the toll barrier */
  rrect(w, 0, 815 - 54, CAP_FW[0] + 20, 108, 0, '#3e3424');
  rrect(w, 0, 815 - 46, CAP_FW[0] + 20, 92, 0, '#5a4c36');
  for (let x = 6; x < CAP_FW[0]; x += 18) for (const s of [-1, 1]) ell(w, x, 815 + s * 44, 5, 3.5, '#3a2c1c');
  rrect(w, 98, 815 - 56, 18, 112, 2, '#4a3a2a');
  for (let i = 0; i < 6; i++) rrect(w, 100, 815 - 52 + i * 18, 14, 9, 1, i % 2 ? '#e8e4da' : '#8a2a2a');
  /* the district's paving: dark basalt setts, frost in the joints */
  w.fillStyle = '#4a4e52';
  w.fillRect(CAP_FW[1], CAP_IN, W - CAP_FW[1], CAP_QUAY - CAP_IN);
  for (let i = 0; i < 26000; i++) {
    const x = rs(CAP_FW[1], CAP_EAST),
      y = rs(CAP_IN, CAP_QUAY);
    if (x > CAP_CANAL[0] - 4 && x < CAP_CANAL[1] + 4) continue;
    rrect(w, x, y, rs(5, 9), rs(4, 6), 2, R() < 0.33 ? '#55595e' : R() < 0.5 ? '#43474b' : '#4e5257');
  }
  /* the Tollmarket: paler setts laid in fans round the Heron Column */
  {
    const [cx, cy] = CAP_COL;
    rrect(w, 640, 640, 1000, 540, 8, '#6a6a68');
    for (let r = 40; r < 640; r += 14)
      for (let a = 0; a < 6.283; a += 9 / r) {
        const x = cx + Math.cos(a) * r,
          y = cy + Math.sin(a) * r * 0.62;
        if (x < 644 || x > 1636 || y < 644 || y > 1176) continue;
        rrect(
          w,
          x - 3.5,
          y - 2.5,
          7,
          5,
          2,
          (Math.floor(r / 14) + Math.floor(a * 6)) % 7 ? '#78776f' : '#8a887e'
        );
      }
    w.strokeStyle = '#5a5a56';
    w.lineWidth = 6;
    w.strokeRect(640, 640, 1000, 540);
  }
  /* frost and old snow: along walls and in drifts in the corners */
  for (let i = 0; i < 500; i++) {
    const x = rs(CAP_FW[1], CAP_EAST),
      y = rs(CAP_IN, CAP_QUAY);
    ell(w, x, y, rs(10, 40), rs(4, 12), `rgba(225,236,244,${rs(0.08, 0.22).toFixed(2)})`);
  }
  for (let x = CAP_FW[1]; x < CAP_EAST; x += 30)
    ell(w, x + rs(-6, 6), CAP_IN + rs(4, 12), rs(22, 40), rs(6, 12), 'rgba(235,242,248,.6)');
  for (let y = CAP_IN; y < CAP_QUAY; y += 30)
    ell(w, CAP_FW[1] + rs(4, 12), y, rs(6, 12), rs(18, 30), 'rgba(235,242,248,.55)');
  /* the quay: big granite slabs, a kerb, bollards and iron rings */
  rrect(w, CAP_FW[1], 1330, CAP_EAST - CAP_FW[1], CAP_QUAY - 1330, 0, '#626460');
  for (let x = CAP_FW[1]; x < CAP_EAST; x += 48)
    for (let y = 1330; y < CAP_QUAY; y += 30) {
      w.strokeStyle = '#4e504c';
      w.lineWidth = 1;
      w.strokeRect(x + ((y / 30) % 2) * 24, y, 48, 30);
    }
  rrect(w, CAP_FW[1], CAP_QUAY - 10, CAP_EAST - CAP_FW[1], 14, 0, '#7a7a74');
  line(w, CAP_FW[1], CAP_QUAY + 4, CAP_EAST, CAP_QUAY + 4, 'rgba(0,0,0,.4)', 4);
  for (let x = CAP_FW[1] + 30; x < CAP_EAST; x += 120) {
    circ(w, x, CAP_QUAY - 14, 7, '#2a2a2a');
    circ(w, x - 1, CAP_QUAY - 16, 3, '#4a4a4a');
  }
  /* the Tollcanal: walled in brick, iced at the edges, under its two bridges */
  {
    const [a, b] = CAP_CANAL;
    rrect(w, a - 8, CAP_IN, b - a + 16, CAP_QUAY - CAP_IN, 0, '#5e2e26');
    rrect(w, a, CAP_IN, b - a, CAP_QUAY - CAP_IN + 10, 0, '#26363c');
    for (let y = CAP_IN; y < CAP_QUAY; y += rs(20, 50)) {
      ell(w, a + 10, y, rs(10, 18), rs(6, 16), 'rgba(205,225,235,.35)');
      ell(w, b - 10, y + 20, rs(10, 18), rs(6, 16), 'rgba(205,225,235,.35)');
    }
    for (const [bx, by, bw, bh] of CAP_BRIDGES) {
      ell(w, bx + bw / 2, by + bh + 6, bw / 2 + 6, 8, 'rgba(0,0,0,.35)');
      rrect(w, bx, by, bw, bh, 4, '#7a7870');
      for (let x = bx + 4; x < bx + bw; x += 8) line(w, x, by + 4, x, by + bh - 4, '#6a6862', 1);
      for (const yy of [by + 2, by + bh - 4]) {
        rrect(w, bx - 4, yy - 10, bw + 8, 8, 2, '#8a887e');
        line(w, bx - 4, yy - 10, bx + bw + 4, yy - 10, 'rgba(240,246,250,.8)', 2);
      }
    }
  }
  /* the Ostra's west channel along the east edge, and the Eastbank Bridge, barred */
  rrect(w, CAP_EAST, CAP_IN, W - CAP_EAST, CAP_QUAY - CAP_IN, 0, '#26363c');
  for (let y = CAP_IN; y < CAP_QUAY; y += 40)
    ell(w, CAP_EAST + rs(20, 80), y, rs(16, 30), rs(8, 14), 'rgba(200,220,230,.22)');
  rrect(w, CAP_EAST - 6, CAP_IN, 10, CAP_QUAY - CAP_IN, 0, '#5e2e26');
  rrect(w, CAP_EAST - 4, 1080, 104, 90, 4, '#7a7870');
  for (const yy of [1082, 1162]) rrect(w, CAP_EAST - 4, yy - 10, 104, 8, 2, '#8a887e');
  rrect(w, CAP_EAST + 10, 1076, 12, 98, 2, '#3a2a1a');
  for (let i = 0; i < 5; i++) rrect(w, CAP_EAST + 4, 1084 + i * 18, 24, 8, 1, i % 2 ? '#e8e4da' : '#2f6f7a');
  /* the piers: planks on piles */
  for (const [px, py, pw, pl] of CAP_PIERS) {
    ell(w, px + pw / 2, py + pl + 6, pw / 2 + 8, 10, 'rgba(0,0,0,.3)');
    for (let y = py + 10; y < py + pl; y += 40)
      for (const sx of [px + 4, px + pw - 4]) circ(w, sx, y + 8, 5, '#2a2218');
    rrect(w, px, py, pw, pl, 2, '#6a5438');
    for (let y = py; y < py + pl; y += 7) line(w, px, y, px + pw, y, '#4a3a26', 1.2);
    for (let i = 0; i < 6; i++)
      ell(w, px + rs(6, pw - 6), py + rs(10, pl), rs(6, 12), 3, 'rgba(235,242,248,.4)');
  }
  /* boats and ships, moored side-on along the quay and the piers */
  const ship = (x, y, L, o) => {
    const hull = o.hull || '#3a2a1e';
    ell(w, x, y + 6, L / 2 + 10, 12, 'rgba(0,0,0,.3)');
    poly(w, [x - L / 2, y - 24, x + L / 2, y - 24, x + L / 2 - 20, y + 6, x - L / 2 + 14, y + 6], hull);
    for (let k = 1; k < 4; k++)
      line(
        w,
        x - L / 2 + 4 + k * 3,
        y - 24 + k * 7,
        x + L / 2 - 4 - k * 5,
        y - 24 + k * 7,
        shade(hull, 0.7),
        1.2
      );
    rrect(w, x - L / 2, y - 28, L, 6, 1, shade(hull, 1.3));
    if (o.castle) {
      rrect(w, x + L / 2 - 50, y - 52, 50, 26, 1, shade(hull, 1.2));
      rrect(w, x - L / 2, y - 46, 40, 20, 1, shade(hull, 1.2));
    }
    for (const [mx, mh] of o.masts) {
      line(w, x + mx, y - 26, x + mx, y - 26 - mh, '#3a2a1a', 4);
      if (o.lateen) {
        poly(w, [x + mx, y - 26 - mh, x + mx + mh * 0.6, y - 46, x + mx - 6, y - 40], o.sail);
        line(w, x + mx + mh * 0.66, y - 40, x + mx - 10, y - 30 - mh * 1.05, '#3a2a1a', 2);
      } else {
        rrect(w, x + mx - mh * 0.32, y - 22 - mh, mh * 0.64, mh * 0.62, 2, o.sail);
        line(w, x + mx - mh * 0.36, y - 22 - mh, x + mx + mh * 0.36, y - 22 - mh, '#3a2a1a', 3);
        for (let k = 1; k < 3; k++)
          line(
            w,
            x + mx - mh * 0.32,
            y - 22 - mh + mh * 0.2 * k,
            x + mx + mh * 0.32,
            y - 22 - mh + mh * 0.2 * k,
            'rgba(0,0,0,.12)',
            1
          );
      }
      line(w, x + mx, y - 26 - mh, x - L / 2 + 6, y - 26, 'rgba(30,20,10,.6)', 1);
      line(w, x + mx, y - 26 - mh, x + L / 2 - 6, y - 26, 'rgba(30,20,10,.6)', 1);
    }
    if (o.flag)
      poly(
        w,
        [
          x + o.masts[0][0],
          y - 26 - o.masts[0][1],
          x + o.masts[0][0] + 18,
          y - 22 - o.masts[0][1],
          x + o.masts[0][0],
          y - 18 - o.masts[0][1],
        ],
        o.flag
      );
  };
  ship(990, 1640, 300, { hull: '#3a2a1e', sail: '#d8ccb0', masts: [[-30, 150]], castle: 1, flag: '#2f6f7a' }); // a Mirenhalt cog
  ship(2500, 1660, 320, {
    hull: '#2a3a5a',
    sail: '#ece6da',
    masts: [
      [-60, 140],
      [70, 110],
    ],
    lateen: 1,
    flag: '#2a5a9a',
  }); // the Swift Heron, out of Sevar
  ship(560, 1580, 110, { hull: '#4a3a2a', sail: '#b8a888', masts: [[0, 60]] }); // fishing boats
  ship(1460, 1590, 120, { hull: '#3a3a3a', sail: '#a89878', masts: [[0, 70]] });
  ship(1760, 1700, 220, {
    hull: '#3a2a22',
    sail: '#c8b890',
    masts: [[-20, 120]],
    castle: 1,
    flag: '#8a2a2a',
  });
  /* the harbour mole and its lighthouse, out on the ice-grey water */
  {
    w.lineCap = 'round';
    line(w, 2140, 1980, 2560, 1860, '#5a5a56', 40);
    line(w, 2140, 1972, 2560, 1852, '#6e6e68', 30);
    const lx = 2560,
      ly = 1860;
    rrect(w, lx - 18, ly - 120, 36, 120, 2, '#d8d4c8');
    for (let k = 0; k < 4; k++) rrect(w, lx - 18, ly - 110 + k * 28, 36, 10, 0, '#8a2a2a');
    rrect(w, lx - 22, ly - 144, 44, 24, 3, '#3a3a3a');
    rrect(w, lx - 14, ly - 140, 28, 16, 2, '#ffe08a');
    glow(w, lx, ly - 132, 90, '255,230,150', 0.6);
    poly(w, [lx - 24, ly - 144, lx + 24, ly - 144, lx, ly - 166], CP.copper);
  }
  /* the Fenwall: the old outer wall, and its gatehouse over the Market Gate */
  {
    const [a, b] = CAP_FW;
    rrect(w, a, CAP_IN - 64, b - a, CAP_QUAY - CAP_IN + 64, 0, '#7a7870');
    for (let y = CAP_IN - 60; y < CAP_QUAY; y += 10) line(w, a, y, b, y, '#66645e', 1);
    for (let y = CAP_IN - 60; y < CAP_QUAY; y += 22) rrect(w, a - 8, y, 10, 13, 0, '#86847c');
    rrect(w, a - 8, CAP_GATE[0], b - a + 16, CAP_GATE[1] - CAP_GATE[0], 0, '#4a4e52');
    /* the gatehouse: two squat towers with copper caps, the arch, the gates swung open */
    for (const ty of [CAP_GATE[0] - 8, CAP_GATE[1] + 4]) {
      rrect(w, b - 18, ty - 90, 56, 90, 2, '#86847c');
      for (let yy = ty - 80; yy < ty; yy += 10) line(w, b - 18, yy, b + 38, yy, '#70706a', 1);
      poly(w, [b - 24, ty - 90, b + 44, ty - 90, b + 10, ty - 140], CP.copper);
      rrect(w, b + 4, ty - 64, 12, 22, 5, '#2a3440');
      line(w, b + 10, ty - 140, b + 10, ty - 160, '#2a2a2a', 1.5);
      poly(w, [b + 10, ty - 160, b + 26, ty - 155, b + 10, ty - 150], '#2f6f7a');
    }
    rrect(w, b - 4, CAP_GATE[0] - 70, 30, 30, 2, '#8e8c84');
    line(w, b + 4, CAP_GATE[0] - 56, b + 11, CAP_GATE[0] - 64, '#2f6f7a', 3);
    line(w, b + 11, CAP_GATE[0] - 64, b + 18, CAP_GATE[0] - 56, '#2f6f7a', 3);
    rrect(w, b + 2, CAP_GATE[0] + 4, 8, 30, 1, '#3a2a1a');
    rrect(w, b + 2, CAP_GATE[1] - 34, 8, 30, 1, '#3a2a1a');
    /* the sea tower where the wall meets the water */
    rrect(w, a - 20, CAP_QUAY - 120, 90, 140, 2, '#86847c');
    poly(w, [a - 26, CAP_QUAY - 120, a + 76, CAP_QUAY - 120, a + 25, CAP_QUAY - 190], CP.copper);
  }
  paintSkyline(w);
  /* the caravan yard: churned snow, wagons, a trough */
  ell(w, 540, 900, 200, 150, 'rgba(120,110,95,.35)');
  for (let i = 0; i < 60; i++)
    ell(w, 540 + rs(-180, 180), 900 + rs(-130, 130), rs(6, 16), rs(2, 4), 'rgba(40,34,28,.35)');
  rrect(w, 380, 980, 60, 18, 3, '#5a4a3a');
  rrect(w, 384, 982, 52, 8, 2, 'rgba(200,220,230,.6)');
  for (const [x, y, f] of CAP_WAGONS) drawWagon(w, x, y, { f, frost: 1, noPony: x === 630 });
  /* the Heron Column: a tall grey column with the Crown's heron on top, the city's oldest stone */
  {
    const [cx, cy] = CAP_COL;
    ell(w, cx + 12, cy + 4, 46, 14, 'rgba(0,0,0,.3)');
    rrect(w, cx - 36, cy - 20, 72, 24, 3, '#6e6c66');
    rrect(w, cx - 28, cy - 34, 56, 16, 2, '#7e7c76');
    rrect(w, cx - 10, cy - 190, 20, 160, 3, '#9a978f');
    for (let yy = cy - 180; yy < cy - 40; yy += 18) line(w, cx - 10, yy, cx + 10, yy, '#86847c', 1);
    rrect(w, cx - 16, cy - 198, 32, 10, 2, '#86847c');
    /* the heron, in bronze gone green */
    const hx = cx,
      hy = cy - 200;
    line(w, hx - 2, hy, hx - 4, hy - 12, '#4f7f74', 2);
    line(w, hx + 3, hy, hx + 2, hy - 12, '#4f7f74', 2);
    ell(w, hx, hy - 18, 12, 7, '#5f8f84');
    w.strokeStyle = '#5f8f84';
    w.lineWidth = 3;
    w.beginPath();
    w.moveTo(hx + 8, hy - 20);
    w.quadraticCurveTo(hx + 16, hy - 34, hx + 8, hy - 42);
    w.stroke();
    poly(w, [hx + 8, hy - 44, hx + 22, hy - 40, hx + 8, hy - 39], '#c9a050');
    line(w, hx + 6, hy - 46, hx - 6, hy - 48, '#4f7f74', 1.5);
    line(w, hx - 12, hy - 18, hx - 22, hy - 14, '#4f7f74', 3);
    line(w, cx - 16, cy - 198, cx + 16, cy - 198, 'rgba(240,246,250,.9)', 2);
    w.font = 'bold 9px Georgia, serif';
    w.fillStyle = '#d8d4c8';
    w.textAlign = 'center';
    w.fillText('MIRENHALT', cx, cy - 6);
    w.textAlign = 'left';
  }
  /* the market's stalls: striped awnings, trestles, and what they sell */
  for (const [x, y, [a, b], what] of CSTALL) {
    ell(w, x + 8, y + 2, 52, 8, 'rgba(0,0,0,.28)');
    rrect(w, x - 44, y - 30, 88, 24, 2, '#5a4028');
    for (const sx of [x - 40, x + 36]) line(w, sx, y, sx, y - 60, '#3a2a1a', 3);
    const goods = {
      spice: ['#c03a2a', '#e8a83a', '#8a5a2a'],
      amber: ['#e8a83a', '#d88a1a', '#f2c060'],
      flask: ['#ff3a7a', '#5aa0ff', '#7fe07a'],
      cheese: ['#e8c050', '#d8a838', '#f0d070'],
      silk: ['#2a5a9a', '#e8b84a', '#8a2a5a'],
      fur: ['#6a5040', '#a89070', '#3a3030'],
      fish: ['#9ab0b8', '#b8c8d0', '#7a9098'],
      cabbage: ['#7fa05a', '#9ab870', '#5a7a3a'],
    }[what];
    for (let i = 0; i < 9; i++) {
      const gx = x - 36 + i * 9,
        gy = y - 30 + (i % 2) * 3;
      if (what === 'silk' || what === 'fur') rrect(w, gx - 3, gy - 4, 8, 14, 1, goods[i % 3]);
      else if (what === 'fish') ell(w, gx + 2, gy + 2, 6, 2.5, goods[i % 3]);
      else if (what === 'flask') rrect(w, gx, gy - 6, 5, 9, 2, goods[i % 3]);
      else circ(w, gx + 2, gy + 1, what === 'spice' ? 4 : 4.5, goods[i % 3]);
    }
    /* the awning: stripes, and a scalloped edge with snow along its top */
    for (let i = 0; i < 8; i++)
      poly(
        w,
        [
          x - 50 + i * 12.5,
          y - 74,
          x - 50 + (i + 1) * 12.5,
          y - 74,
          x - 48 + (i + 1) * 12.5,
          y - 56,
          x - 48 + i * 12.5,
          y - 56,
        ],
        i % 2 ? a : b
      );
    for (let i = 0; i < 8; i++) circ(w, x - 42 + i * 12.5, y - 56, 6, i % 2 ? a : b);
    line(w, x - 50, y - 75, x + 50, y - 75, 'rgba(240,246,250,.9)', 3);
  }
  /* the fish sheds on the quay */
  rrect(w, 520, 1380, 160, 50, 2, '#5a4a3a');
  for (let i = 0; i < 12; i++) ell(w, 532 + i * 12, 1404, 6, 2.5, i % 2 ? '#9ab0b8' : '#7a9098');
  poly(w, [510, 1380, 690, 1380, 676, 1350, 524, 1350], CP.tile);
  line(w, 510, 1349, 690, 1349, 'rgba(240,246,250,.9)', 3);
  /* the treadwheel crane, at the quay's edge */
  {
    const [cx, cy] = CAP_CRANE;
    ell(w, cx + 8, cy + 4, 46, 12, 'rgba(0,0,0,.3)');
    rrect(w, cx - 40, cy - 70, 80, 70, 2, '#4a3a2a');
    circ(w, cx, cy - 40, 30, '#3a2a1a');
    circ(w, cx, cy - 40, 24, '#5a4630');
    for (let a = 0; a < 6.28; a += 0.52)
      line(w, cx, cy - 40, cx + Math.cos(a) * 24, cy - 40 + Math.sin(a) * 24, '#3a2a1a', 2);
    poly(w, [cx - 46, cy - 70, cx + 46, cy - 70, cx + 20, cy - 110, cx - 20, cy - 110], '#3a2e24');
    line(w, cx + 10, cy - 104, cx + 90, cy - 150, '#4a3a2a', 7);
    line(w, cx + 88, cy - 148, cx + 88, cy - 60, '#5a4a3a', 1.2);
    rrect(w, cx + 78, cy - 62, 20, 16, 2, '#6a5438');
  }
  /* lamp posts: iron, with a glass lantern */
  for (const [x, y] of CLAMPS) {
    ell(w, x + 3, y + 2, 8, 3, 'rgba(0,0,0,.35)');
    line(w, x, y, x, y - 44, '#1f1f22', 3);
    rrect(w, x - 6, y - 56, 12, 14, 2, '#2a2a2e');
    rrect(w, x - 4, y - 54, 8, 10, 1, '#ffd27a');
    poly(w, [x - 8, y - 56, x + 8, y - 56, x, y - 64], '#1f1f22');
    glow(w, x, y - 49, 26, '255,210,130', 0.35);
  }
  paintKontor(w);
  /* the buildings, back to front */
  for (const b of [...CBLD].sort((p, q) => p.y - q.y)) cbld(w, b);
}
function buildCapital(w, M) {
  paintCapital(w, M);
}
