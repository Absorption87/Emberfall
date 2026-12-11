/* ---------- Builds the Hollowroot Crypt. ---------- */
function prepCrypt(M) {
  M.sol = {
    c: [
      [520, 400, 14],
      [680, 400, 14],
      [520, 580, 14],
      [680, 580, 14],
      [1360, 400, 14],
      [1540, 410, 14],
      [1360, 640, 14],
      [1540, 640, 14],
    ],
    r: [
      [960, 200, 40, 24],
      [1080, 200, 40, 24],
      [960, 820, 40, 24],
      [1080, 820, 40, 24],
    ],
    e: [],
  };
  M.lights = [];
}
/* ---------- DUNGEONS ---------- */
/* opt.ground: only the ground, for the 3D view; opt.out collects torch and bone positions */
function buildCrypt(w, M, opt = {}) {
  const props = !opt.ground,
    out = opt.out || {};
  out.torches = [];
  out.bones = [];
  S = 906;
  M.lights = [];
  brickBase(w, M, '#141218', '#1f1c24');
  carve(w, M, {
    rim: '#0a090d',
    face: '#3c3644',
    floor: '#3f3a46',
    tiles: 32,
    tileHi: 'rgba(255,255,255,.03)',
    tileLine: 'rgba(0,0,0,.35)',
    grit: ['#d8d0c0', '#2a2630', 'rgba(0,0,0,.3)'],
  });
  for (const [x, y] of wallPts(M, 26)) {
    out.torches.push([x, y]);
    props ? torch(w, M, x, y) : M.lights.push([x, y - 14, 80]);
  }
  if (!props) {
    for (const [x, y] of inPts(M, 30, 10)) out.bones.push([x, y, R() < 0.5]);
    return;
  }
  for (const [x, y, r] of M.sol.c) {
    ell(w, x + 6, y + 4, r + 4, 6, 'rgba(0,0,0,.4)');
    rrect(w, x - r, y - 52, r * 2, 54, 4, '#5a5462');
    rrect(w, x - r, y - 52, r * 0.8, 54, 3, '#6e6878');
    rrect(w, x - r - 3, y - 58, r * 2 + 6, 8, 2, '#4a4452');
  }
  for (const [x, y, wd, h] of M.sol.r) {
    rrect(w, x, y, wd, h, 4, '#4a4048');
    rrect(w, x + 3, y + 3, wd - 6, h - 10, 3, '#5e5462');
    line(w, x + wd / 2, y + 5, x + wd / 2, y + h - 8, '#3a3040', 2);
  }
  for (const [x, y] of inPts(M, 30, 10))
    R() < 0.5
      ? (ell(w, x, y, 5, 3, '#d8d0c0'), circ(w, x - 4, y - 2, 2.5, '#e8e0d0'))
      : line(w, x - 6, y, x + 6, y - 2, '#d8d0c0', 2);
  rrect(w, 1500, 470, 6, 90, 2, '#3a3040');
  for (let i = 0; i < 5; i++) line(w, 1300 + i * 60, 335, 1300 + i * 60 + 20, 345, '#6a2a3a', 6);
}
