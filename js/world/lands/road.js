/* ---------- The Fen Road (Saga 2's prologue): the causeway, the frozen fen, the caravan halted at a fallen tree ---------- */
/* The road is walkable as a chain of segments (FEN_CAUSE) and the firm ground either side as ellipses (FEN_FIRM);
   everything else is black water and reed. The wagons and the tree are solid. drawWagon is shared with the
   caravan waiting outside Hearthmoor's east gate (k: 'wagon', js/gfx/sprites.js) and Mirenhalt's caravan yard. */
const fenRoadY = x => 590 + Math.sin(x / 430) * 26 - (x / 2600) * 40;
const FEN_CAUSE = [];
for (let x = 0; x < 2600; x += 200) FEN_CAUSE.push([x, fenRoadY(x), x + 200, fenRoadY(x + 200), 128]);
/* firm ground: the halt, the reed gaps the cutters come through, the alder knoll north-east of the tree */
const FEN_FIRM = [
  [1240, 600, 560, 210],
  [1260, 360, 250, 110],
  [1060, 820, 290, 120],
  [1800, 430, 190, 110],
  [620, 610, 180, 120],
];
const FEN_WAGONS = [760, 905, 1050, 1200, 1350, 1495]; // the fourth carries the Assayer's strongbox
const FEN_BOX = 3;
const FEN_TREE = 1700; // the alder down across the road
const FEN_FIRE = [1250, 712];
function prepRoad(M) {
  initSol(M);
  for (const x of FEN_WAGONS) {
    const y = fenRoadY(x) - 18;
    M.sol.r.push([x - 44, y - 16, 88, 30]);
  }
  /* the alder: its trunk lies across the causeway and its crown in the water */
  for (let i = -6; i <= 6; i++) M.sol.c.push([FEN_TREE + i * 3, fenRoadY(FEN_TREE) + i * 14, 15]);
  M.sol.c.push([FEN_FIRE[0], FEN_FIRE[1], 16]);
  M.lights.push([FEN_FIRE[0], FEN_FIRE[1] - 10, 170]);
}
/* one wagon: a canvas hood over a plank bed, two big wheels, a shaggy pony in the shafts. f faces it (1 east). */
function drawWagon(c, x, y, o = {}) {
  const f = o.f || 1,
    hood = o.hood || '#d8ccb0',
    box = o.box;
  c.save();
  c.translate(x, y);
  c.scale(f, 1);
  ell(c, 0, 4, 62, 12, 'rgba(0,0,0,.28)');
  /* the pony */
  if (!o.noPony) {
    line(c, 40, -14, 58, -12, '#5a3a22', 3);
    for (const lx of [52, 62, 70, 78]) line(c, lx, -10, lx + (lx % 2 ? 1 : -1), 2, '#3a2a1a', 3);
    ell(c, 66, -16, 16, 9, o.pony || '#6a5040');
    ell(c, 80, -24, 6, 8, o.pony || '#6a5040');
    poly(c, [76, -30, 90, -22, 86, -18, 76, -22], shade(o.pony || '#6a5040', 0.85));
    for (let i = 0; i < 5; i++) line(c, 62 + i * 3, -24, 60 + i * 3, -18, '#2a1a10', 2);
    line(c, 50, -18, 46, -6, '#2a1a10', 3);
  }
  /* the bed and wheels */
  rrect(c, -44, -22, 88, 16, 2, '#6a4a2a');
  for (let i = -40; i < 44; i += 11) line(c, i, -22, i, -6, '#4a321c', 1.2);
  for (const wx of [-28, 28]) {
    circ(c, wx, -4, 12, '#3a2a1a');
    circ(c, wx, -4, 9, '#5a4028');
    for (let a = 0; a < 6; a++)
      line(c, wx, -4, wx + Math.cos(a * 1.047) * 9, -4 + Math.sin(a * 1.047) * 9, '#3a2a1a', 1.5);
    circ(c, wx, -4, 2.5, '#2a1a10');
  }
  /* the hood, on hoops */
  c.fillStyle = hood;
  c.beginPath();
  c.moveTo(-42, -22);
  c.bezierCurveTo(-46, -62, 46, -62, 42, -22);
  c.fill();
  c.fillStyle = 'rgba(0,0,0,.14)';
  c.beginPath();
  c.moveTo(4, -22);
  c.bezierCurveTo(10, -52, 46, -60, 42, -22);
  c.fill();
  for (const hx of [-26, -8, 10, 28])
    line(c, hx, -22, hx * 0.9, -50 + Math.abs(hx) * 0.18, shade(hood, 0.78), 1.4);
  if (o.frost) {
    c.fillStyle = 'rgba(240,248,255,.55)';
    c.beginPath();
    c.moveTo(-36, -44);
    c.bezierCurveTo(-30, -60, 30, -60, 36, -44);
    c.bezierCurveTo(20, -52, -20, -52, -36, -44);
    c.fill();
  }
  /* the strongbox wagon: iron-bound, under a seal, with the Crown's heron on the hood */
  if (box) {
    rrect(c, -16, -36, 32, 16, 2, '#3a3030');
    for (const bx of [-10, 0, 10]) line(c, bx, -36, bx, -20, '#8a8a90', 2);
    circ(c, 0, -28, 3, '#c03a2a');
    line(c, -2, -50, 4, -46, '#1f4a5a', 2);
    line(c, 4, -46, 2, -40, '#1f4a5a', 2);
  }
  c.restore();
}
function paintRoad(w, M) {
  S = 7101;
  const W = M.w,
    H = M.h;
  /* black fen water under everything, with ice along its edges */
  const g = w.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#243036');
  g.addColorStop(0.5, '#1e2a2e');
  g.addColorStop(1, '#263236');
  w.fillStyle = g;
  w.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++)
    ell(
      w,
      rs(0, W),
      rs(0, H),
      rs(30, 120),
      rs(8, 26),
      R() < 0.5 ? 'rgba(60,80,88,.25)' : 'rgba(12,18,22,.25)'
    );
  /* frozen sheets: pale, cracked, catching the low light */
  for (let i = 0; i < 70; i++) {
    const x = rs(0, W),
      y = rs(0, H),
      rx = rs(40, 130),
      ry = rs(12, 34);
    ell(w, x, y, rx, ry, 'rgba(190,210,220,.22)');
    ell(w, x - rx * 0.2, y - ry * 0.2, rx * 0.6, ry * 0.5, 'rgba(225,238,245,.18)');
    for (let k = 0; k < 3; k++) {
      const a = rs(0, 6.283);
      line(w, x, y, x + Math.cos(a) * rx * 0.7, y + Math.sin(a) * ry * 0.7, 'rgba(255,255,255,.22)', 1);
    }
  }
  /* reedbeds: the tall pale stuff the cutters hide in, thickest away from the firm ground */
  const firmD = (x, y) => Math.min(...FEN_FIRM.map(e => Math.hypot((x - e[0]) / e[2], (y - e[1]) / e[3])));
  const roadD = (x, y) => Math.abs(y - fenRoadY(x)) / 64;
  /* reed beds in clumps, with open water and ice between them; each stalk leans a little and some carry a seed head */
  w.lineCap = 'round';
  for (let i = 0; i < 150; i++) {
    const cx = rs(0, W),
      cy = rs(0, H),
      rad = rs(30, 90);
    if (Math.min(firmD(cx, cy), roadD(cx, cy)) < 1.15) continue;
    ell(w, cx, cy + 4, rad * 0.9, rad * 0.35, 'rgba(40,36,24,.35)');
    for (let k = 0; k < rad * 1.6; k++) {
      const a = rs(0, 6.283),
        r = Math.sqrt(R()) * rad,
        x = cx + Math.cos(a) * r,
        y = cy + Math.sin(a) * r * 0.4;
      if (Math.min(firmD(x, y), roadD(x, y)) < 1.05) continue;
      const h = rs(8, 16) * (1 - (r / rad) * 0.4);
      for (let t = 0; t < 3; t++) {
        const lean = rs(-5, 5);
        line(w, x, y, x + lean, y - h, R() < 0.5 ? '#a8925e' : R() < 0.5 ? '#8a7448' : '#c2ae7a', 1.3);
        if (R() < 0.3) ell(w, x + lean, y - h - 2, 1.4, 3.2, '#5a3a20');
      }
    }
  }
  /* firm ground: tussocks of frozen sedge, frost in the hollows */
  for (const [x, y, rx, ry] of FEN_FIRM) {
    ell(w, x, y + 6, rx + 18, ry + 12, 'rgba(0,0,0,.25)');
    ell(w, x, y, rx + 10, ry + 8, '#4a4a38');
    ell(w, x, y, rx, ry, '#5c5a44');
    for (let i = 0; i < (rx * ry) / 260; i++) {
      const a = rs(0, 6.283),
        r = Math.sqrt(R()) * 0.97,
        px = x + Math.cos(a) * rx * r,
        py = y + Math.sin(a) * ry * r;
      if (R() < 0.45) ell(w, px, py, rs(6, 14), rs(4, 8), R() < 0.5 ? '#6e6a4e' : '#4e4c3a');
      else if (R() < 0.6) {
        for (let k = 0; k < 5; k++) line(w, px, py, px + rs(-6, 6), py - rs(4, 10), '#8a845e', 1.2);
      } else ell(w, px, py, rs(8, 22), rs(3, 7), 'rgba(230,240,245,.35)');
    }
  }
  /* the causeway: packed earth on a bed of logs, old stakes along its edges, frost in the ruts */
  const pts = [];
  for (let x = -20; x <= W + 20; x += 40) pts.push([x, fenRoadY(x)]);
  w.lineJoin = 'round';
  for (const [k, col] of [
    [150, 'rgba(0,0,0,.28)'],
    [136, '#3e3424'],
    [122, '#5a4c36'],
    [104, '#6a5a40'],
  ]) {
    w.beginPath();
    w.moveTo(pts[0][0], pts[0][1] + (k === 150 ? 6 : 0));
    for (const p of pts) w.lineTo(p[0], p[1] + (k === 150 ? 6 : 0));
    w.strokeStyle = col;
    w.lineWidth = k;
    w.stroke();
  }
  for (const dy of [-22, 22]) {
    w.beginPath();
    for (const p of pts) w.lineTo(p[0], p[1] + dy);
    w.strokeStyle = 'rgba(40,30,20,.45)';
    w.lineWidth = 6;
    w.stroke();
    w.beginPath();
    for (const p of pts) w.lineTo(p[0], p[1] + dy - 2);
    w.strokeStyle = 'rgba(235,242,248,.35)';
    w.lineWidth = 2;
    w.stroke();
  }
  for (let x = 0; x < W; x += rs(48, 80))
    for (const s of [-1, 1]) {
      const y = fenRoadY(x) + s * 64;
      if (Math.abs(x - FEN_TREE) < 60) continue;
      line(w, x, y + 4, x + rs(-2, 2), y - rs(14, 22), '#3a2c1c', 4);
      circ(w, x, y - 18, 2, 'rgba(235,242,248,.6)');
    }
  /* log ends showing at the edges of the causeway */
  for (let x = 10; x < W; x += 18)
    for (const s of [-1, 1]) ell(w, x, fenRoadY(x) + s * 57, 5, 3.5, s < 0 ? '#4a3a26' : '#3a2c1c');
  /* dead alders and birch snags out in the fen */
  for (let i = 0; i < 46; i++) {
    const x = rs(0, W),
      y = rs(60, H);
    if (firmD(x, y) < 1.1 || roadD(x, y) < 1.4) continue;
    const h = rs(40, 80);
    ell(w, x, y + 2, 14, 4, 'rgba(0,0,0,.3)');
    line(w, x, y, x + rs(-6, 6), y - h, R() < 0.4 ? '#d8d4c8' : '#4a3e34', rs(3, 5));
    for (let k = 0; k < 3; k++) {
      const by = y - h * rs(0.4, 0.9),
        s = R() < 0.5 ? -1 : 1;
      line(w, x, by, x + s * rs(10, 22), by - rs(6, 16), '#4a3e34', 2);
    }
  }
  /* the halt's campfire, banked for the morning */
  ell(w, FEN_FIRE[0], FEN_FIRE[1] + 3, 26, 9, 'rgba(0,0,0,.3)');
  for (let a = 0; a < 6.28; a += 0.8)
    circ(w, FEN_FIRE[0] + Math.cos(a) * 16, FEN_FIRE[1] + Math.sin(a) * 6, 5, '#6a6a6a');
  ell(w, FEN_FIRE[0], FEN_FIRE[1], 11, 5, '#2a1a10');
  circ(w, FEN_FIRE[0] - 3, FEN_FIRE[1] - 2, 3, '#ff8a3d');
  circ(w, FEN_FIRE[0] + 4, FEN_FIRE[1] - 1, 2.5, '#ffcf5a');
  glow(w, FEN_FIRE[0], FEN_FIRE[1] - 4, 50, '255,150,70', 0.4);
  /* bedrolls and a kettle by the fire */
  rrect(w, FEN_FIRE[0] - 70, FEN_FIRE[1] + 10, 40, 14, 6, '#6a5a7a');
  rrect(w, FEN_FIRE[0] + 34, FEN_FIRE[1] + 14, 40, 14, 6, '#7a4a3a');
  /* the caravan */
  FEN_WAGONS.forEach((x, i) =>
    drawWagon(w, x, fenRoadY(x) - 4, {
      box: i === FEN_BOX,
      frost: 1,
      hood: ['#d8ccb0', '#c8b890', '#b8a888', '#9a8a7a', '#d0c4a8', '#c0b49a'][i],
      pony: ['#6a5040', '#4a3a30', '#8a7060', '#3a3030', '#7a6050', '#5a4a3a'][i],
    })
  );
  /* the alder across the road: roots up on the north side, crown down in the water to the south */
  {
    const x = FEN_TREE,
      y = fenRoadY(x);
    ell(w, x + 6, y + 8, 30, 110, 'rgba(0,0,0,.25)');
    for (let i = 0; i < 9; i++) circ(w, x - 10 + rs(-18, 18), y - 96 + rs(-10, 10), rs(8, 14), '#4a3a2a');
    w.lineCap = 'round';
    line(w, x - 6, y - 92, x + 12, y + 96, '#3a2e22', 26);
    line(w, x - 8, y - 92, x + 8, y + 96, '#5a4a38', 18);
    for (let i = 0; i < 6; i++) {
      const t = rs(0.1, 0.9),
        bx = x - 6 + 18 * t,
        by = y - 92 + 188 * t;
      line(w, bx, by, bx + rs(-30, 30), by + rs(8, 30), '#4a3e30', 4);
    }
    for (let i = 0; i < 26; i++) circ(w, x + rs(-40, 50), y + rs(70, 130), rs(6, 12), 'rgba(70,60,50,.7)');
    /* fresh axe marks: someone felled it on purpose */
    for (const d of [-20, -8]) poly(w, [x - 4, y + d, x + 10, y + d + 4, x + 2, y + d + 9], '#d8b888');
  }
  /* a low mist over the water, thickest away from the road */
  for (let i = 0; i < 140; i++) {
    const x = rs(0, W),
      y = rs(0, H),
      d = roadD(x, y);
    if (d < 1.6) continue;
    glow(w, x, y, rs(60, 140), '220,230,235', 0.08);
  }
}
function buildRoad(w, M) {
  paintRoad(w, M);
}
