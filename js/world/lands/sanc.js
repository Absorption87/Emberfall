/* ---------- Builds the Ember Sanctum. ---------- */
function prepSanc(M) {
  const e = M.isl.e[0];
  M.sol = { c: [], r: [], e: [] };
  M.pil = [];
  for (let i = 0; i < 4; i++) {
    const a = 0.785 + i * 1.571,
      x = e[0] + Math.cos(a) * e[2] * 0.78,
      y = e[1] + Math.sin(a) * e[3] * 0.78;
    M.pil.push([x, y]);
    M.sol.c.push([x, y - 4, 15]);
  }
}
/* opt.ground: only the ground, for the 3D view; opt.out collects torch positions */
function buildSanc(w, M, opt = {}) {
  const props = !opt.ground,
    out = opt.out || {};
  out.torches = [];
  S = 905;
  M.lights = [];
  brickBase(w, M, '#120c12', '#1c141c');
  carve(w, M, {
    rim: '#08050a',
    face: '#3a2834',
    floor: '#2e2430',
    tiles: 40,
    tileHi: 'rgba(255,140,60,.03)',
    tileLine: 'rgba(0,0,0,.4)',
    grit: ['rgba(255,170,90,.4)', '#1a1218'],
  });
  const e = M.isl.e[0];
  for (let r = 1; r <= 4; r++) {
    w.strokeStyle = `rgba(255,140,60,${0.15 + r * 0.07})`;
    w.lineWidth = 2;
    w.beginPath();
    w.ellipse(e[0], e[1], (e[2] * r) / 4.6, (e[3] * r) / 4.6, 0, 0, 7);
    w.stroke();
  }
  glow(w, e[0], e[1], 110, '255,110,40', 0.4);
  for (let i = 0; i < 14; i++) {
    const a = R() * 6.283,
      x2 = e[0] + Math.cos(a) * rs(60, 160),
      y2 = e[1] + Math.sin(a) * rs(40, 120);
    w.strokeStyle = 'rgba(255,150,70,.55)';
    w.lineWidth = 2;
    w.beginPath();
    w.moveTo(e[0], e[1]);
    for (let j = 1; j <= 5; j++) {
      const t = j / 5;
      w.lineTo(e[0] + (x2 - e[0]) * t + rs(-8, 8), e[1] + (y2 - e[1]) * t + rs(-8, 8));
    }
    w.stroke();
  }
  for (const [x, y] of wallPts(M, 14)) {
    out.torches.push([x, y]);
    props ? torch(w, M, x, y) : M.lights.push([x, y - 14, 80]);
  }
  if (!props) return;
  const cols = ['#c48cff', '#9fe8ff', '#5ab0b0', '#ffd86b'];
  M.pil.forEach(([x, y], i) => {
    ell(w, x + 8, y + 2, 18, 6, 'rgba(0,0,0,.4)');
    rrect(w, x - 11, y - 50, 22, 50, 4, '#4a3e50');
    poly(w, [x - 11, y - 50, x + 11, y - 50, x + 4, y - 62, x - 4, y - 56], '#4a3e50');
    circ(w, x, y - 30, 5, cols[i]);
    line(w, x - 8, y - 12, x + 6, y - 40, '#140e18', 2);
  });
}
