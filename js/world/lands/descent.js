/* ---------- Builds the maze beneath the well from the layout genDescent makes. ---------- */
/* ---------- beneath the well: the maze before Maren's sanctum (laid out in js/flow.js) ---------- */
function prepDescent(M) {
  M.sol = { c: [], r: [], e: [] };
  M.lights = [];
}
/* opt.ground: only the ground, for the 3D view; opt.out collects torch positions */
function buildDescent(w, M, opt = {}) {
  const props = !opt.ground,
    out = opt.out || {};
  out.torches = [];
  S = 920;
  M.lights = [];
  rockBase(w, M, '#100c0a', 'rgba(40,30,24,.35)');
  carve(w, M, {
    rim: '#060404',
    face: '#2a201a',
    floor: '#5e5044',
    tiles: 26,
    tileHi: 'rgba(255,225,190,.06)',
    tileLine: 'rgba(0,0,0,.42)',
    grit: ['#7a6654', '#3a2e24', 'rgba(255,170,90,.25)'],
  });
  for (const [x, y] of wallPts(M, 14)) {
    out.torches.push([x, y]);
    props ? torch(w, M, x, y) : M.lights.push([x, y - 14, 80]);
  }
  for (const [x, y] of inPts(M, 40, 10))
    line(w, x, y, x + rs(-6, 6), y + rs(-10, 10), 'rgba(255,140,60,.25)', 1.5);
}
