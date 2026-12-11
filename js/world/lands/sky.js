/* ---------- Builds the Skyreach Isles. ---------- */
const COLS = [
  [719, 1949],
  [1253, 1995],
  [812, 1114],
  [1160, 1172],
  [812, 313],
  [1160, 348],
];
function prepSky(M) {
  M.sol = {
    c: COLS.map(p => [p[0], p[1] - 3, 10]),
    r: [],
    e: [
      [882, 2013, 42, 22],
      [1090, 1172, 36, 19],
      [545, 2459, 36, 18],
      [1554, 2355, 36, 18],
    ],
  };
  M.lights = [];
  prepFlavour(M);
}
/* opt.ground: only the ground, for the 3D view (no cloud bridges, isle undersides or columns) */
function buildSky(w, M, opt = {}) {
  const props = !opt.ground,
    out = opt.out || {};
  S = 912;
  const g = w.createLinearGradient(0, 0, 0, M.h);
  g.addColorStop(0, '#5a8ad8');
  g.addColorStop(0.35, '#86bff2');
  g.addColorStop(0.75, '#c7dcf2');
  g.addColorStop(1, '#f6dcb0');
  w.fillStyle = g;
  w.fillRect(0, 0, M.w, M.h);
  for (let i = 0; i < 190; i++) {
    const x = R() * M.w,
      y = R() * M.h,
      r = rs(30, 90);
    for (let k = 0; k < 4; k++)
      ell(w, x + k * r * 0.5 - r, y + rs(-8, 8), r * 0.6, r * 0.3, 'rgba(255,255,255,.35)');
  }
  if (props)
    for (const s of M.isl.b) {
      line(w, s[0], s[1], s[2], s[3], 'rgba(255,255,255,.35)', s[4] + 10);
      line(w, s[0], s[1], s[2], s[3], '#e8f4ff', s[4]);
      line(w, s[0], s[1], s[2], s[3], '#ffffff', 4);
    }
  for (const e of M.isl.e) {
    if (props) {
      ell(w, e[0], e[1] + e[3] * 0.6 + 16, e[2] * 0.75, e[3] * 0.7 + 20, '#8a7a6a');
      ell(w, e[0], e[1] + e[3] * 0.5 + 10, e[2] * 0.85, e[3] * 0.6, '#a89070');
    }
    ell(w, e[0], e[1], e[2], e[3], '#7aa85a');
    ell(w, e[0] - 20, e[1] - 14, e[2] * 0.6, e[3] * 0.5, '#8ab86a');
  }
  for (const [x, y] of inPts(M, 675, 0)) circ(w, x, y, rs(1, 2.2), pick(['#5a8a4a', '#9ac87a', '#ffffff']));
  for (const [x, y, rx, ry] of M.sol.e) {
    ell(w, x, y, rx + 4, ry + 3, '#6a8a5a');
    ell(w, x, y, rx, ry, '#5ab0e8');
    ell(w, x - 8, y - 4, rx * 0.4, ry * 0.3, 'rgba(255,255,255,.4)');
  }
  paintFlavour(w, M, props);
  if (props)
    for (const [x, y] of COLS) {
      rrect(w, x - 8, y - 46, 16, 46, 3, '#e8e0d0');
      rrect(w, x - 11, y - 50, 22, 6, 2, '#f4ecdc');
      ell(w, x + 10, y + 2, 14, 5, 'rgba(0,0,0,.2)');
    }
}
