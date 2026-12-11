/* ---------- Builds Glimmerdeep, the mines. ---------- */
/* timber pit-props holding up the cavern roofs */
const STAL = [
  [232, 447],
  [835, 394],
  [1682, 383],
  [1450, 998],
  [1624, 1050],
  [1021, 1050],
  [418, 1160],
  [679, 1670],
  [1102, 1810],
  [1972, 2001],
];
/* rock outcrops standing on the cavern floors: solid, so you walk round them (x, y, rx, ry) */
const CROCKS = [
  [742, 383, 22, 13],
  [1427, 435, 24, 14],
  [1508, 1119, 22, 13],
  [1172, 1050, 20, 12],
  [499, 1763, 18, 11],
  [1334, 1885, 24, 13],
  [1740, 2047, 28, 15],
  [1902, 1833, 20, 12],
  [162, 383, 16, 10],
];
function prepDeep(M) {
  M.sol = {
    c: STAL.map(p => [p[0], p[1] - 3, 11]),
    r: [],
    e: CROCKS.map(r => [r[0], r[1] - 2, r[2] * 0.85, r[3] * 0.8]),
  };
  M.lights = [];
  prepFlavour(M);
}
/* opt.ground paints only the ground (for the 3D view, which builds the props itself) and
   opt.out collects where the props go. The 2D game calls it with neither. */
function buildDeep(w, M, opt = {}) {
  const props = !opt.ground,
    out = opt.out || {};
  out.lamps = [];
  out.crates = [];
  out.carts = [];
  out.ore = [];
  S = 911;
  M.lights = [];
  rockBase(w, M, '#2a231e', 'rgba(80,66,54,.3)');
  /* the underground river runs down the east side, through a rock channel */
  w.fillStyle = '#0c2a34';
  w.fillRect(2102, 1601, 102, M.h - 1601);
  for (let i = 0; i < 80; i++)
    line(
      w,
      2110 + R() * 84,
      1601 + R() * 719,
      2120 + R() * 84,
      1607 + R() * 719,
      'rgba(150,230,255,.22)',
      1.5
    );
  line(w, 2102, 1601, 2102, M.h, '#1a1410', 5);
  carve(w, M, {
    rim: '#15110d',
    face: '#3d3027',
    floor: '#5a4939',
    grit: ['#6e5b48', '#4a3c30', 'rgba(0,0,0,.22)', '#7a6652'],
  });
  /* timber, rails and ladders in the mineshafts; the natural crawlways stay bare rock */
  for (const s of M.isl.b) if (s[5] === 'shaft') mineTunnel(w, s, true, props);
  oreVeins(w, M, 122, out.ore);
  if (props) for (const [x, y] of STAL) minePost(w, x, y + 3);
  /* outcrops: a shadow, the rock, its lit top and a few cracks */
  if (props)
    for (const [x, y, rx, ry] of CROCKS) {
      ell(w, x + 4, y + 4, rx + 4, ry + 3, 'rgba(0,0,0,.4)');
      ell(w, x, y, rx, ry, '#3d3027');
      ell(w, x - rx * 0.12, y - ry * 0.3, rx * 0.8, ry * 0.6, '#5a4939');
      ell(w, x - rx * 0.25, y - ry * 0.45, rx * 0.4, ry * 0.25, '#6e5b48');
      line(w, x - rx * 0.5, y, x - rx * 0.1, y + ry * 0.5, 'rgba(0,0,0,.35)', 1.5);
      line(w, x + rx * 0.2, y - ry * 0.4, x + rx * 0.55, y + ry * 0.2, 'rgba(0,0,0,.3)', 1.5);
    }
  for (const [x, y] of inPts(M, 35, 26, awayFrom(M, 50))) {
    out.lamps.push([x, y]);
    if (props) mineLamp(w, M, x, y);
    else M.lights.push([x + 9, y - 24, 90]);
  }
  for (const [x, y] of inPts(M, 24, 24, awayFrom(M, 60))) {
    const box = R() < 0.5;
    out.crates.push([x, y, box]);
    if (props)
      box
        ? crate(w, x, y)
        : (ell(w, x + 3, y + 2, 10, 4, 'rgba(0,0,0,.35)'),
          rrect(w, x - 8, y - 18, 16, 18, 5, '#6a4a2a'),
          line(w, x - 8, y - 12, x + 8, y - 12, '#3a2a1a', 2),
          line(w, x - 8, y - 5, x + 8, y - 5, '#3a2a1a', 2));
  }
  for (const [x, y] of [
    [998, 383],
    [1543, 1044],
    [650, 1740],
    [1276, 1856],
  ]) {
    out.carts.push([x, y]);
    if (props) mineCart(w, x, y);
  }
  paintFlavour(w, M, props);
  /* Kessa's camp */
  rrect(w, 429, 325, 60, 22, 4, '#5a3d22');
  circ(w, 290, 416, 10, '#3a2a20');
  M.lights.push([290, 408, 90]);
  if (!props) return;
  for (let i = 0; i < 3; i++) rrect(w, 434 + i * 18, 307, 16, 18, 2, '#7a5a3a');
  glow(w, 290, 408, 40, '255,190,110', 0.55);
  for (let i = 0; i < 4; i++)
    poly(w, [284 + i * 4, 412, 286 + i * 4, 398 - R() * 6, 288 + i * 4, 412], '#ffb050');
}
