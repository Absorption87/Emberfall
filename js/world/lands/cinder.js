/* ---------- Builds Cinderreach. ---------- */
/* ---------- CINDERREACH: one spiral road ---------- */
const SPIRES = [
  [2042, 1462],
  [2007, 232],
  [267, 313],
  [1728, 1114],
  [766, 568],
  [1021, 742],
  [1311, 998],
];
function prepCinder(M) {
  M.sol = { c: SPIRES.map(p => [p[0], p[1] - 4, 13]), r: [[174, 1409, 90, 26]], e: [] };
  M.lights = [];
  prepFlavour(M);
}
/* opt.ground: only the ground, for the 3D view; opt.out collects where vents, dead trees and cairns go */
function buildCinder(w, M, opt = {}) {
  const props = !opt.ground,
    out = opt.out || {};
  out.vents = [];
  out.trees = [];
  out.cairns = [];
  S = 905;
  M.lights = [];
  const g = w.createRadialGradient(1160, 870, 100, 1160, 870, 1508);
  g.addColorStop(0, '#a83a10');
  g.addColorStop(0.5, '#7a2408');
  g.addColorStop(1, '#4a1206');
  w.fillStyle = g;
  w.fillRect(0, 0, M.w, M.h);
  for (let i = 0; i < 513; i++)
    glow(w, R() * M.w, R() * M.h, rs(40, 150), R() < 0.6 ? '255,140,40' : '255,210,90', rs(0.12, 0.3));
  w.lineCap = 'round';
  for (let i = 0; i < 1215; i++) {
    const x = R() * M.w,
      y = R() * M.h;
    if (walkIn(M, x, y)) continue;
    w.strokeStyle = `rgba(255,${(180 + R() * 60) | 0},80,${rs(0.15, 0.4)})`;
    w.lineWidth = rs(1, 2.5);
    w.beginPath();
    w.moveTo(x, y);
    w.quadraticCurveTo(x + rs(-20, 20), y + rs(-6, 6), x + rs(-40, 40), y + rs(-10, 10));
    w.stroke();
  }
  /* lava crusts: cooled paths across the lava. Only the Salamander Cloak makes them safe */
  for (const s of M.isl.b)
    if (s[5] === 'crust') {
      line(w, s[0], s[1], s[2], s[3], '#2a1410', s[4] + 8);
      line(w, s[0], s[1], s[2], s[3], '#4a2a1e', s[4]);
      const dx = s[2] - s[0],
        dy = s[3] - s[1],
        l = Math.hypot(dx, dy);
      for (let t = 0; t < 1; t += 10 / l)
        line(
          w,
          s[0] + dx * t + rs(-14, 14),
          s[1] + dy * t + rs(-14, 14),
          s[0] + dx * t + rs(-14, 14),
          s[1] + dy * t + rs(-14, 14),
          'rgba(255,140,40,.7)',
          1.5
        );
    }
  const I = { e: M.isl.e, b: M.isl.b.filter(s => s[5] !== 'crust') };
  paint(w, I, 30, 'rgba(255,170,60,.35)');
  paint(w, I, 14, '#1c1412');
  paint(w, I, 0, '#3a302c');
  for (const e of I.e) {
    ell(w, e[0], e[1] - 6, e[2] * 0.8, e[3] * 0.72, '#4a3e38');
    ell(w, e[0] - 20, e[1] - 16, e[2] * 0.5, e[3] * 0.42, '#544640');
  }
  for (const s of I.b) {
    line(w, s[0], s[1], s[2], s[3], '#4a3e38', s[4] - 22);
    const dx = s[2] - s[0],
      dy = s[3] - s[1],
      l = Math.hypot(dx, dy),
      nx = -dy / l,
      ny = dx / l;
    for (let t = 0; t < 1; t += 14 / l)
      circ(w, s[0] + dx * t + rs(-30, 30), s[1] + dy * t + rs(-30, 30), rs(2, 4), '#6a5a50');
    for (let t = 60 / l; t < 1; t += 160 / l)
      for (const k of [-1, 1]) {
        const x = s[0] + dx * t + nx * k * (s[4] / 2 - 8),
          y = s[1] + dy * t + ny * k * (s[4] / 2 - 8);
        out.cairns.push([x, y]);
        if (!props) continue;
        ell(w, x, y, 7, 4, '#1a120e');
        circ(w, x, y - 5, 4, '#5a4a40');
        circ(w, x, y - 9, 3, '#6a5a50');
      }
  }
  for (const [x, y] of inPts(M, 567, 0))
    circ(w, x, y, rs(1, 2.4), R() < 0.15 ? '#ff8a3d' : 'rgba(20,14,12,.5)');
  for (const [x, y] of inPts(M, 46, 10)) {
    out.vents.push([x, y]);
    M.lights.push([x, y - 4, 50]);
    if (!props) continue;
    ell(w, x, y, 9, 4, '#1a100c');
    glow(w, x, y - 2, 22, '255,140,60', 0.5);
  }
  for (const [x, y] of inPts(M, 68, 14)) {
    out.trees.push([x, y]);
    if (!props) continue;
    ell(w, x + 8, y + 1, 14, 5, 'rgba(0,0,0,.3)');
    const br = (x0, y0, a, l, d) => {
      const x1 = x0 + Math.cos(a) * l,
        y1 = y0 + Math.sin(a) * l;
      line(w, x0, y0, x1, y1, '#1a1210', d * 1.6 + 1);
      if (d > 0) {
        br(x1, y1, a - 0.5, l * 0.7, d - 1);
        br(x1, y1, a + 0.45, l * 0.7, d - 1);
      }
    };
    br(x, y, -1.57, 22, 3);
  }
  if (props)
    for (const [x, y] of SPIRES) {
      ell(w, x + 12, y + 2, 22, 7, 'rgba(0,0,0,.35)');
      poly(w, [x - 16, y, x - 5, y - 58, x + 3, y - 74, x + 10, y - 50, x + 16, y], '#1e1626');
      poly(w, [x - 5, y - 58, x + 3, y - 74, x + 2, y - 20, x - 8, y], '#3a2a4a');
      line(w, x + 3, y - 70, x + 1, y - 30, 'rgba(200,160,255,.35)', 1.5);
    }
  paintFlavour(w, M, props);
  /* Rift Camp */
  rrect(w, 174, 1409, 90, 26, 4, '#5a3d22');
  if (props) {
    for (let i = 0; i < 4; i++)
      rrect(w, 178 + i * 22, 1393, 18, 18, 2, ['#7a5a3a', '#6a4a2a', '#8a6a45', '#6a4a2a'][i]);
    for (const [tx, ty] of [
      [418, 1554],
      [139, 1531],
      [278, 1647],
    ]) {
      ell(w, tx + 6, ty + 2, 30, 8, 'rgba(0,0,0,.3)');
      poly(w, [tx - 28, ty, tx, ty - 36, tx + 28, ty], '#8a7a5a');
      poly(w, [tx, ty - 36, tx + 28, ty, tx + 4, ty], '#6a5a40');
      line(w, tx, ty - 36, tx, ty - 44, '#3a2a1a', 2);
      poly(w, [tx, ty - 44, tx + 12, ty - 40, tx, ty - 36], '#3a6a8a');
    }
  }
  circ(w, 290, 1508, 12, '#3a2a20');
  if (props) {
    glow(w, 290, 1500, 40, '255,170,80', 0.6);
    for (let i = 0; i < 5; i++)
      poly(w, [284 + i * 3, 1504, 286 + i * 3, 1490 - R() * 6, 288 + i * 3, 1504], '#ffb050');
  }
  M.lights.push([290, 1500, 90]);
  /* the caldera at the centre of the spiral */
  const c = M.isl.e[8];
  for (let i = 0; i < 5; i++) {
    w.strokeStyle = `rgba(255,${120 + i * 20},50,${0.35 - i * 0.05})`;
    w.lineWidth = 6;
    w.beginPath();
    w.ellipse(c[0], c[1], c[2] - 10 - i * 24, c[3] - 10 - i * 16, 0, 0, 6.3);
    w.stroke();
  }
  glow(w, c[0], c[1], 90, '255,200,120', 0.4);
}
