/* ---------- Builds Saltglass Reach. ---------- */
/* ---------- THE SALTGLASS REACH: a ring of isles ---------- */
function prepSea(M) {
  S = 902;
  M.sol = { c: [[1438, 300, 15]], r: [[1338, 1734, 130, 40]], e: [] };
  const pts = inPts(
    M,
    46,
    30,
    (x, y) =>
      awayFrom(M, 70)(x, y) &&
      !M.isl.b.some(s => segD(x, y, s) < 45) &&
      !M.sand.some(s => segD(x, y, s) < 45) &&
      !ellIn(M.isl.e[8], x, y, 1.05) &&
      Math.hypot(x - 1392, y - 1752) > 110
  );
  M.palms = pts;
  for (const [x, y] of pts) M.sol.c.push([x, y - 2, 6]);
  prepFlavour(M);
}
/* opt.ground paints only the ground (for the 3D view, which builds the props itself: palms, bridges, rocks,
   the wreck, the Maw's teeth) and opt.out collects where the rocks and teeth go. The 2D game passes neither. */
function buildSea(w, M, opt = {}) {
  const props = !opt.ground,
    out = opt.out || {};
  out.rocks = [];
  out.teeth = [];
  S = 903;
  const g = w.createRadialGradient(1392, 1044, 100, 1392, 1044, 1620);
  g.addColorStop(0, '#14506e');
  g.addColorStop(0.45, '#1d6f92');
  g.addColorStop(1, '#0e3a5a');
  w.fillStyle = g;
  w.fillRect(0, 0, M.w, M.h);
  glow(w, 1392, 1044, 600, '0,20,40', 0.45);
  for (let i = 0; i < 540; i++)
    glow(w, R() * M.w, R() * M.h, rs(40, 140), R() < 0.5 ? '60,170,200' : '5,30,60', 0.15);
  w.lineCap = 'round';
  for (let i = 0; i < 2025; i++) {
    const x = R() * M.w,
      y = R() * M.h,
      a = rs(0.06, 0.18),
      r = rs(6, 14);
    if (!props) continue; // whitecaps: the 3D water makes its own
    w.strokeStyle = `rgba(255,255,255,${a})`;
    w.lineWidth = 1.5;
    w.beginPath();
    w.arc(x, y, r, 3.6, 5.8);
    w.stroke();
  }
  for (let i = 0; i < 50; i++) {
    const x = R() * M.w,
      y = R() * M.h;
    if (walkIn(M, x, y)) continue;
    const sx = rs(8, 16),
      sy = rs(5, 9),
      rx = rs(7, 14),
      ry = rs(4, 8);
    out.rocks.push([x, y, rx, ry]);
    if (!props) continue;
    ell(w, x + 3, y + 3, sx, sy, 'rgba(0,0,0,.2)');
    ell(w, x, y, rx, ry, '#5d6a72');
  }
  const ring = { e: M.isl.e.slice(0, 8), b: [] };
  paint(w, ring, 48, 'rgba(110,220,220,.22)');
  paint(w, ring, 26, '#4fb8b8');
  paint(w, ring, 9, '#e8f6f0');
  paint(w, ring, 0, '#e3c98f');
  for (const e of ring.e) {
    ell(w, e[0], e[1] - 6, e[2] * 0.72, e[3] * 0.66, '#6aa84f');
    ell(w, e[0] - 10, e[1] - 14, e[2] * 0.5, e[3] * 0.42, '#7cbc5a');
  }
  /* Gullet's Maw: a ring of black rock and bone in the middle of the lagoon */
  const c = M.isl.e[8];
  ell(w, c[0], c[1], c[2] + 40, c[3] + 34, 'rgba(110,220,220,.18)');
  ell(w, c[0], c[1], c[2] + 14, c[3] + 12, '#2a3a40');
  ell(w, c[0], c[1], c[2], c[3], '#4a5a5e');
  ell(w, c[0], c[1] + 8, c[2] * 0.78, c[3] * 0.7, '#5e6e70');
  ell(w, c[0], c[1] + 20, c[2] * 0.42, c[3] * 0.36, '#2a5a6a');
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * 6.283,
      x = c[0] + Math.cos(a) * c[2] * 0.9,
      y = c[1] + Math.sin(a) * c[3] * 0.9,
      h = rs(16, 30);
    out.teeth.push([x, y, h]);
    if (props) poly(w, [x - 5, y, x, y - h, x + 5, y], '#e8e0d0');
  }
  if (!props) return;
  for (const s of M.isl.b) {
    const dx = s[2] - s[0],
      dy = s[3] - s[1],
      l = Math.hypot(dx, dy),
      nx = -dy / l,
      ny = dx / l;
    line(w, s[0] + 4, s[1] + 6, s[2] + 4, s[3] + 6, 'rgba(0,0,0,.25)', s[4]);
    line(w, s[0], s[1], s[2], s[3], '#9a7a52', s[4]);
    for (let t = 0; t < 1; t += 8 / l)
      line(
        w,
        s[0] + dx * t - (nx * s[4]) / 2,
        s[1] + dy * t - (ny * s[4]) / 2,
        s[0] + dx * t + (nx * s[4]) / 2,
        s[1] + dy * t + (ny * s[4]) / 2,
        'rgba(60,40,20,.45)',
        1.2
      );
    for (let t = 0; t <= 1; t += 0.2)
      for (const sg of [-1, 1])
        circ(w, s[0] + dx * t + (nx * sg * s[4]) / 2, s[1] + dy * t + (ny * sg * s[4]) / 2, 3, '#5a3d22');
  }
  for (const [x, y] of M.palms) {
    ell(w, x + 12, y + 2, 20, 6, 'rgba(0,0,0,.25)');
    w.strokeStyle = '#8a6a45';
    w.lineWidth = 5;
    w.beginPath();
    w.moveTo(x, y);
    w.quadraticCurveTo(x + 8, y - 20, x + 4, y - 40);
    w.stroke();
    for (let i = 0; i < 6; i++) {
      w.save();
      w.translate(x + 4, y - 40);
      w.rotate(i * 1.05);
      ell(w, 12, 0, 13, 3.5, i % 2 ? '#3f8a3a' : '#4fa84a');
      w.restore();
    }
    circ(w, x + 2, y - 38, 2.6, '#6a4a2a');
    circ(w, x + 7, y - 38, 2.6, '#6a4a2a');
  }
  paintFlavour(w, M, props);
  /* the wreck on the southern isle, and Nell's camp */
  w.save();
  w.translate(1398, 1769);
  w.rotate(-0.2);
  poly(w, [-70, 0, 70, 0, 52, 26, -56, 26], '#5a3d22');
  poly(w, [-70, 0, 70, 0, 64, 8, -66, 8], '#7a5a3a');
  line(w, 0, 4, 10, -60, '#4a3020', 5);
  poly(w, [10, -58, 40, -40, 12, -30], 'rgba(230,220,200,.8)');
  w.restore();
  rrect(w, 383, 974, 30, 16, 3, '#8a6a45');
  line(w, 385, 974, 403, 954, '#6a4a2a', 2);
}
