/* ---------- Natural borders where Hearthmoor's land grew (north.js, west.js, south.js). ---------- */
/* Each act's land meets the one before along a wandering line instead of a wall: the old forest's treeline to the
   north, a hill-foot of boulders and gorse to the west, a burnt ravine to the south. Where an act's road crosses,
   a natural block holds until the act before is done: a fallen oak, a rockslide, a broken bridge. The north-west
   mountain gets foothills, so its edges are not ruled lines either. The solids are rows of overlapping circles
   (rectangles test strictly, so rows of them leave seams); each row's circles overlap their neighbours. */
/* wander(): js/world/lands/west.js, which loads first and needs it for the hills' own edges */
const BGW = 44; // half the width of a road's crossing
const BORD = {
  north: {
    along: 'x',
    a: [-30, 3640],
    base: -14,
    amp: 34,
    gap: NGATE,
    f: wander(11, 34),
    open: () => northOpen(),
  },
  west: {
    along: 'y',
    a: [10, 1800],
    base: -2,
    amp: 28,
    gap: WGATE,
    f: wander(23, 28),
    open: () => westOpen(),
  },
  /* the burnt ravine at the top of the Burnt South's map: its bridge stands, since Act 4's gate is the South Road's
     gate at the bottom of Hearthmoor's fields (field, below) */
  south: {
    along: 'x',
    a: [-1400, 3640],
    base: 1800,
    amp: 22,
    gap: SGATE,
    f: wander(37, 22),
    open: () => true,
  },
  /* the bottom of Hearthmoor's fields: a hedgerow (rocks under the Hill-Foot) with the South Road's gate, shut until
     Act 3 ends; past it the Greywood (js/world/lands/greywood.js) */
  field: {
    along: 'x',
    a: [-1400, 3640],
    base: 1800,
    amp: 16,
    gap: SGATE,
    f: wander(41, 16),
    open: () => southOpen(),
  },
  /* the Scorch Line's ravine turns south at the old corner of the land, between the Barrow Downs and the ash: no road
     crosses it, so Act 4's land is reached only by the South Road's bridge */
  downs: {
    along: 'y',
    a: [1790, 3240],
    base: HILLX,
    amp: 24,
    gap: -1e9,
    f: wander(71, 24),
    open: () => true,
  },
};
/* the mountain's foothills: its east edge against the Greenmarch, its foot above the hills */
const MFOOT = { e: wander(51, 30), s: wander(63, 30) };
/* where a border runs at t along its axis; it straightens near the crossing so the road meets it square */
function bOff(B, t) {
  const k = Math.min(1, Math.max(0, (Math.abs(t - B.gap) - BGW) / 160));
  return B.base + B.f(t) * k;
}
const bPt = (B, t, o = 0) => (B.along === 'x' ? [t, bOff(B, t) + o] : [bOff(B, t) + o, t]);
/* where a border's block lies across its road: a line of points through the crossing */
const bBlock = (B, o) => (B.along === 'x' ? [B.gap + o, B.base] : [B.base, B.gap + o]);
/* which borders each map has: Hearthmoor's three gates and the mountain's feet, the mountain's east foot in the
   Greenmarch, the downs' ravine in the hills, the burnt ravine and the downs' in the Burnt South */
const BORDERS = {
  over: ['north', 'west', 'field'],
  green: ['north'],
  hills: ['downs'],
  south: ['south', 'downs'],
};
/* a gate is shut only on Hearthmoor's map: you reach an act's own map only once its gate has opened */
const bOpen = (M, k) => M.id !== 'over' || BORD[k].open();
function prepBorders(M) {
  for (const k of BORDERS[M.id]) {
    const B = BORD[k];
    const rows =
      k === 'south' || k === 'downs' || k === 'field'
        ? [
            [-7, 16],
            [8, 16],
          ]
        : [
            [-12, 19],
            [12, 19],
          ];
    for (let t = B.a[0]; t <= B.a[1]; t += 18) {
      if (Math.abs(t - B.gap) < BGW) continue;
      for (const [o, r] of rows) M.sol.c.push([...bPt(B, t, o), r]);
    }
    if (!bOpen(M, k)) for (let o = -BGW - 8; o <= BGW + 8; o += 14) M.sol.c.push([...bBlock(B, o), 17]);
  }
  if (M.id !== 'over' && M.id !== 'green') return;
  for (let y = HY0; y <= 40; y += 16) {
    const x = 20 + Math.abs(MFOOT.e(y));
    M.sol.c.push([x, y, 22], [x - 18, y, 22], [x - 36, y, 22]);
  }
  if (M.id === 'over')
    for (let x = HILLX; x <= 20; x += 16) {
      const y = 50 + Math.abs(MFOOT.s(x));
      M.sol.c.push([x, y, 22], [x, y - 18, 22], [x, y - 36, 22]);
    }
}
/* ground of the land beyond, feathered across the seam so neither side ends in a ruled line */
function featherBorder(w, B, cols, spread, n) {
  for (let i = 0; i < n; i++) {
    const t = rs(B.a[0], B.a[1]),
      [x, y] = bPt(B, t, rs(-spread, spread));
    if (B.along === 'x') ell(w, x, y, rs(20, 50), rs(8, 18), cols[(i * 7) % cols.length]);
    else ell(w, x, y, rs(10, 22), rs(18, 44), cols[(i * 7) % cols.length]);
  }
}
function rockAt(w, x, y, r, c1 = '#86806e', c2 = '#a09a86') {
  ell(w, x + r * 0.3, y + 2, r * 1.1, r * 0.4, 'rgba(0,0,0,.3)');
  poly(
    w,
    [x - r, y, x - r * 0.7, y - r * 0.9, x + r * 0.2, y - r * 1.2, x + r, y - r * 0.5, x + r * 0.9, y],
    c1
  );
  poly(
    w,
    [x - r * 0.7, y - r * 0.9, x + r * 0.2, y - r * 1.2, x + r * 0.1, y - r * 0.6, x - r * 0.5, y - r * 0.5],
    c2
  );
}
function gorseAt(w, x, y, s) {
  ell(w, x + 4 * s, y + 2, 16 * s, 5 * s, 'rgba(0,0,0,.25)');
  for (const [dx, dy, r] of [
    [-7, -6, 9],
    [6, -8, 10],
    [0, -14, 9],
  ])
    circ(w, x + dx * s, y + dy * s, r * s, R() < 0.5 ? '#3e5a2a' : '#4a6630');
  for (let i = 0; i < 6; i++) circ(w, x + rs(-12, 12) * s, y + rs(-20, -2) * s, 1.6 * s, '#e8c84a');
}
function stumpAt(w, x, y, s) {
  ell(w, x + 4 * s, y + 2, 12 * s, 4 * s, 'rgba(0,0,0,.3)');
  rrect(w, x - 5 * s, y - 12 * s, 10 * s, 13 * s, 2, '#2a2420');
  ell(w, x, y - 12 * s, 5 * s, 2 * s, '#3a302a');
  line(w, x + 4 * s, y - 10 * s, x + 10 * s, y - 20 * s, '#2a2420', 2 * s);
}
/* a dry ravine along a border: its lip, its rubble, then darker and darker towards the bottom */
function ravine(w, B, nRub, nCrack) {
  const pts = [];
  for (let t = B.a[0]; t <= B.a[1]; t += 12) pts.push(bPt(B, t));
  const stroke = (wd, col) => {
    w.strokeStyle = col;
    w.lineWidth = wd;
    w.lineJoin = w.lineCap = 'round';
    w.beginPath();
    pts.forEach(([x, y], i) => (i ? w.lineTo(x, y) : w.moveTo(x, y)));
    w.stroke();
  };
  stroke(46, '#5e5046');
  for (let i = 0; i < nRub; i++) {
    const t = rs(B.a[0], B.a[1]),
      [x, y] = bPt(B, t, (R() < 0.5 ? -1 : 1) * rs(18, 28));
    ell(w, x, y, rs(8, 18), rs(3, 6), R() < 0.5 ? '#5e5046' : '#4e4238');
  }
  stroke(34, '#3a302a');
  stroke(22, '#1e1814');
  stroke(9, '#120e0c');
  for (let i = 0; i < nCrack; i++) {
    const t = rs(B.a[0], B.a[1]),
      o = R() < 0.5 ? -20 : 20,
      [x, y] = bPt(B, t, o),
      d = o < 0 ? -1 : 1;
    B.along === 'x'
      ? line(w, x, y, x + rs(-14, 14), y + d * rs(6, 18), '#2a221e', rs(1, 2.5))
      : line(w, x, y, x + d * rs(6, 18), y + rs(-14, 14), '#2a221e', rs(1, 2.5));
  }
}
function paintBorders(w, M) {
  S = 6100;
  const has = k => BORDERS[M.id].includes(k);
  /* ----- north: the old forest closes in, thick with bramble ----- */
  if (has('north')) {
    const B = BORD.north;
    featherBorder(
      w,
      B,
      ['rgba(52,82,42,.35)', 'rgba(62,96,48,.3)', 'rgba(40,64,34,.3)', 'rgba(84,120,62,.3)'],
      60,
      380
    );
    for (let x = B.a[0]; x < B.a[1]; x += 16)
      ell(
        w,
        x + rs(-6, 6),
        rs(-6, 6),
        rs(14, 26),
        rs(8, 14),
        R() < 0.5 ? 'rgba(62,96,48,.4)' : 'rgba(76,110,56,.35)'
      ); // over the seam itself
    for (let t = B.a[0]; t <= B.a[1]; t += 9) {
      if (Math.abs(t - B.gap) < BGW + 6) continue;
      const [x, y] = bPt(B, t, rs(-18, 18));
      ell(w, x, y, rs(12, 22), rs(6, 10), R() < 0.5 ? '#2f4a28' : '#3a5a2e');
      if (R() < 0.15) circ(w, x + rs(-6, 6), y - 3, 1.6, '#a8323a');
    }
    const T = [];
    for (let t = B.a[0]; t <= B.a[1]; t += 22)
      for (const o of [-40, -14, 10]) {
        if (Math.abs(t - B.gap) < BGW + 10 || (o === -40 && R() < 0.45)) continue;
        const [x, y] = bPt(B, t + rs(-7, 7), o + rs(-7, 7));
        T.push([x, y, rs(0.8, 1.25), R() < 0.55]);
      }
    for (let i = 0; i < 120; i++) {
      const t = rs(B.a[0], B.a[1]),
        o = R() < 0.6 ? rs(-110, -50) : rs(30, 80);
      if (Math.abs(t - B.gap) < BGW + 30) continue;
      T.push([...bPt(B, t, o), rs(0.7, 1.05), R() < 0.5]);
    }
    T.sort((a, b) => a[1] - b[1]);
    for (const [x, y, s, oak] of T) (oak ? oakTree : pineTree)(w, x, y, s);
    /* the fallen oak across the North Road, or the two halves the loggers sawed and rolled aside */
    const [gx, gy] = bBlock(B, 0);
    if (!bOpen(M, 'north')) {
      ell(w, gx + 6, gy + 6, 74, 12, 'rgba(0,0,0,.3)');
      circ(w, gx - 62, gy - 6, 22, '#4a3a2a');
      for (const a of [-2.4, -1.6, -0.9, 0.6, 1.4, 2.4])
        line(w, gx - 62, gy - 6, gx - 62 + Math.cos(a) * 30, gy - 6 + Math.sin(a) * 26, '#3a2a1c', 3);
      rrect(w, gx - 62, gy - 16, 124, 22, 10, '#4a3322');
      for (let i = 0; i < 6; i++)
        line(w, gx - 50 + i * 18, gy - 12, gx - 40 + i * 18, gy + 2, 'rgba(0,0,0,.25)', 2);
      line(w, gx + 58, gy - 8, gx + 82, gy - 26, '#4a3322', 5);
      line(w, gx + 52, gy - 2, gx + 80, gy + 10, '#4a3322', 4);
      for (const [dx, dy] of [
        [80, -28],
        [84, 8],
        [64, -20],
      ])
        circ(w, gx + dx, gy + dy, 10, '#3e6a34');
    } else
      for (const s of [-1, 1]) {
        const x = gx + s * 64;
        ell(w, x + 4, gy + 4, 30, 7, 'rgba(0,0,0,.3)');
        rrect(w, x - 26, gy - 12, 52, 18, 8, '#4a3322');
        ell(w, x - s * 26, gy - 3, 5, 9, '#c8a878');
        ell(w, x - s * 26, gy - 3, 2.5, 5, '#a88858');
        for (let i = 0; i < 8; i++) circ(w, gx + rs(-20, 20), gy + rs(-6, 10), 1.2, 'rgba(230,210,170,.7)');
      }
  }
  /* ----- west: the hills begin, boulders and gorse up the slope ----- */
  if (has('west')) {
    const B = BORD.west;
    featherBorder(w, B, ['rgba(122,122,74,.4)', 'rgba(110,122,68,.35)', 'rgba(118,116,74,.35)'], 70, 260);
    for (let i = 0; i < 70; i++) {
      const [x, y] = bPt(B, rs(B.a[0], B.a[1]), rs(-60, 10));
      circ(w, x, y, rs(1.5, 3), 'rgba(140,90,140,.55)');
    }
    const E = [];
    for (let t = B.a[0]; t <= B.a[1]; t += 20)
      for (const o of [-12, 12]) {
        if (Math.abs(t - B.gap) < BGW + 8) continue;
        const [x, y] = bPt(B, t + rs(-6, 6), o + rs(-6, 6));
        E.push([x, y, R()]);
      }
    for (let i = 0; i < 160; i++) {
      const t = rs(B.a[0], B.a[1]),
        o = (R() < 0.6 ? -1 : 1) * rs(28, 90) * Math.sqrt(R());
      if (Math.abs(t - B.gap) < BGW + 24) continue;
      E.push([...bPt(B, t, o), R() * 1.4]);
    }
    E.sort((a, b) => a[1] - b[1]);
    for (const [x, y, k] of E)
      k > 1
        ? ell(w, x, y, rs(3, 7), rs(2, 4), 'rgba(140,134,114,.8)')
        : k < 0.5
          ? rockAt(w, x, y, rs(14, 22))
          : gorseAt(w, x, y, rs(0.9, 1.25));
    /* the rockslide across the West Road, or the boulders the Watch levered aside, with a Cairnfolk waymark */
    const [gx, gy] = bBlock(B, 0);
    if (!B.open()) {
      for (let i = 0; i < 26; i++)
        circ(w, gx + rs(-30, 30), gy + rs(-60, 60), rs(1.5, 3.5), 'rgba(160,154,134,.7)');
      for (const [dy, r] of [
        [-48, 18],
        [-26, 22],
        [-2, 24],
        [22, 21],
        [46, 18],
        [10, 15],
        [-36, 14],
      ])
        rockAt(w, gx + rs(-10, 10), gy + dy, r);
    } else {
      for (const s of [-1, 1])
        for (const dy of [0, 16]) rockAt(w, gx + rs(-8, 8), gy + s * (60 + dy), rs(14, 20));
      for (const [dy, r] of [
        [0, 9],
        [-9, 7],
        [-16, 5],
      ])
        ell(w, gx + 30, gy - 30 + dy, r, r * 0.6, R() < 0.5 ? '#8a8474' : '#a09a86');
    }
  }
  /* ----- the bottom of Hearthmoor's fields: a hedgerow with the South Road's gate ----- */
  if (has('field')) paintField(w, BORD.field);
  /* ----- the hills' side of the downs' ravine ----- */
  if (M.id === 'hills') ravine(w, BORD.downs, 110, 40);
  /* ----- the Burnt South: the Greywood's grey end burns out down to a dry ravine ----- */
  if (has('south')) {
    const B = BORD.south;
    const g = w.createLinearGradient(0, B.base - 150, 0, B.base + 30);
    g.addColorStop(0, 'rgba(40,32,26,0)');
    g.addColorStop(0.7, 'rgba(40,32,26,.38)');
    g.addColorStop(1, 'rgba(60,52,46,.6)');
    w.fillStyle = g;
    w.fillRect(B.a[0], B.base - 150, B.a[1] - B.a[0], 180);
    featherBorder(w, B, ['rgba(120,110,100,.3)', 'rgba(60,50,44,.3)', 'rgba(90,80,70,.28)'], 90, 300);
    for (let i = 0; i < 70; i++) {
      const t = rs(B.a[0], B.a[1]);
      if (Math.abs(t - B.gap) < 80) continue;
      stumpAt(w, ...bPt(B, t, rs(-140, -40)), rs(0.7, 1.1));
    }
    ravine(w, B, 260, 90);
    ravine(w, BORD.downs, 110, 40);
    /* the bridge over the ravine on the South Road: whole, or burnt through */
    const [gx, gy] = bBlock(B, 0);
    for (const s of [-1, 1]) {
      line(w, gx + s * 18, gy - 34, gx + s * 18, gy + 34, '#2e2420', 6);
      rrect(w, gx + s * 22 - 4, gy - 40, 8, 12, 2, '#3a2c22');
      rrect(w, gx + s * 22 - 4, gy + 30, 8, 12, 2, '#3a2c22');
    }
    if (B.open()) {
      for (let y = gy - 32; y < gy + 32; y += 7)
        rrect(w, gx - 22, y, 44, 6, 1, y % 14 ? '#6a5038' : '#5e462e');
      line(w, gx - 22, gy - 36, gx - 22, gy + 36, '#4a3626', 3);
      line(w, gx + 22, gy - 36, gx + 22, gy + 36, '#4a3626', 3);
    } else {
      for (const y of [gy - 32, gy - 25, gy + 20, gy + 27]) rrect(w, gx - 22, y, 44, 6, 1, '#2e241c');
      line(w, gx - 8, gy - 18, gx - 4, gy + 6, '#2e241c', 4);
      for (let i = 0; i < 5; i++) circ(w, gx + rs(-16, 16), gy + rs(-12, 12), 2, 'rgba(255,140,60,.35)');
    }
  }
  /* ----- the mountain's foothills: peaks over its edges, then scree and boulders spilling past them ----- */
  if (M.id === 'over' || M.id === 'green') {
    /* a wandering base of mountain rock over the straight edges, then peaks packed along it */
    const eb = [],
      sb = [];
    const back = [];
    for (let y = HY0; y <= 34; y += 20) {
      eb.push(14 + Math.abs(MFOOT.e(y)), y);
      back.unshift(-40 - Math.abs(MFOOT.s(y * 1.7)), y);
    }
    poly(w, [...eb, ...back], '#545a64');
    for (let x = HILLX; x <= 0; x += 20) sb.push(x, 42 + Math.abs(MFOOT.s(x)));
    if (M.id === 'over') poly(w, [HILLX, 20, ...sb, 0, 20], '#5a6066');
    for (let i = 0; i < 90; i++) {
      const y = rs(HY0 + 30, 10),
        x = rs(-30, 8) + Math.abs(MFOOT.e(y)),
        s = rs(28, 54);
      poly(w, [x - s, y + s * 0.6, x, y - s * 0.6, x + s, y + s * 0.6], R() < 0.5 ? '#565c66' : '#4c525c');
      poly(w, [x - s * 0.25, y - s * 0.3, x, y - s * 0.6, x + s * 0.25, y - s * 0.3], 'rgba(240,244,250,.8)');
    }
    for (let i = 0; i < 70; i++) {
      const x = rs(HILLX + 30, -10),
        y = rs(-10, 14) + Math.abs(MFOOT.s(x)),
        s = rs(26, 50);
      poly(w, [x - s, y + s * 0.6, x, y - s * 0.6, x + s, y + s * 0.6], R() < 0.5 ? '#565c66' : '#4c525c');
      poly(w, [x - s * 0.25, y - s * 0.3, x, y - s * 0.6, x + s * 0.25, y - s * 0.3], 'rgba(240,244,250,.8)');
    }
    for (let y = HY0; y <= 40; y += 14) {
      const e = 20 + Math.abs(MFOOT.e(y)),
        l = e - rs(26, 46);
      poly(
        w,
        [l, y - 10, e + rs(4, 14), y - 6, e + rs(8, 20), y + 8, l + rs(-6, 6), y + 10],
        R() < 0.5 ? '#5a6062' : '#656a6a'
      );
      if (R() < 0.6) rockAt(w, e + rs(-6, 10), y, rs(10, 18), '#6a6e70', '#8a8e90');
      if (R() < 0.25) pineTree(w, e + rs(20, 40), y + rs(-6, 6), rs(0.6, 0.85));
    }
    for (let x = HILLX; x <= 16; x += 14) {
      const e = 50 + Math.abs(MFOOT.s(x)),
        t = e - rs(26, 46);
      poly(
        w,
        [x - 10, t, x - 6, e + rs(4, 14), x + 8, e + rs(8, 18), x + 10, t + rs(-6, 6)],
        R() < 0.5 ? '#5a6062' : '#656a6a'
      );
      if (R() < 0.6) rockAt(w, x, e + rs(-4, 8), rs(10, 18), '#6a6e70', '#8a8e90');
    }
  }
}
/* the hedgerow along the bottom of Hearthmoor's fields: hawthorn and bramble on a bank, with old field stones in it;
   under the Hill-Foot it is rocks and gorse. The South Road's gate: barred, with the Watch's notice, until Act 3
   ends, then standing open */
function paintField(w, B) {
  S = 6300;
  const H = [];
  for (let t = B.a[0]; t <= B.a[1]; t += 11) {
    if (Math.abs(t - B.gap) < BGW + 4) continue;
    const [x, y] = bPt(B, t, rs(-8, 8));
    H.push([x, y, t < 0 ? (R() < 0.5 ? 'rock' : 'gorse') : R() < 0.12 ? 'stone' : 'hedge']);
  }
  H.sort((a, b) => a[1] - b[1]);
  for (const [x, y, k] of H) {
    if (k === 'rock') rockAt(w, x, y, rs(12, 20));
    else if (k === 'gorse') gorseAt(w, x, y, rs(0.8, 1.1));
    else if (k === 'stone') rockAt(w, x, y, rs(9, 14), '#8a8474', '#a09a86');
    else {
      ell(w, x + 3, y + 3, 15, 6, 'rgba(0,0,0,.25)');
      for (const [dx, dy, r] of [
        [-7, -7, 10],
        [7, -9, 11],
        [0, -16, 10],
      ])
        circ(w, x + dx, y + dy, r, R() < 0.5 ? '#2f5a2a' : '#3a6a30');
      if (R() < 0.35) circ(w, x + rs(-8, 8), y - rs(8, 18), 2, R() < 0.5 ? '#f0f0e8' : '#b8323a'); // blossom, haws
    }
  }
  const [gx, gy] = bBlock(B, 0);
  for (const s of [-1, 1]) {
    rrect(w, gx + s * 40 - 5, gy - 34, 10, 38, 2, '#5a4028');
    rrect(w, gx + s * 40 - 7, gy - 38, 14, 6, 2, '#4a3422');
  }
  const bar = (x0, y0, x1, y1) => line(w, x0, y0, x1, y1, '#7a5a38', 5);
  if (!B.open()) {
    for (const dy of [-24, -12, 0]) bar(gx - 36, gy + dy, gx + 36, gy + dy);
    bar(gx - 34, gy, gx + 34, gy - 24);
    rrect(w, gx - 12, gy - 30, 24, 16, 2, '#d8c8a0'); // the Watch's notice
    line(w, gx - 7, gy - 25, gx + 7, gy - 25, '#5a4a3a', 1);
    line(w, gx - 7, gy - 20, gx + 4, gy - 20, '#5a4a3a', 1);
  } else
    for (const s of [-1, 1]) {
      const hx = gx + s * 36;
      for (const dy of [-24, -12, 0]) bar(hx, gy + dy, hx + s * 6, gy + dy + 30); // swung back against the hedge
    }
}
