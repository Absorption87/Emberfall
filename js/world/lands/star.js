/* ---------- Builds the Hollow Star. ---------- */
/* ---------- THE HOLLOW STAR: a five-pointed star ---------- */
function prepStar(M) {
  M.shards = TIPS.slice(0, 4).map(([x, y], i) => [x + (i % 2 ? 50 : -50), y + 30]);
  M.sol = { c: M.shards.map(p => [p[0], p[1] - 4, 12]), r: [], e: [] };
  M.lights = [];
  prepFlavour(M);
}
/* opt.ground: only the ground, for the 3D view (no bridges, isle undersides, shards or lanterns) */
function buildStar(w, M, opt = {}) {
  const props = !opt.ground,
    out = opt.out || {};
  out.lanterns = [];
  S = 906;
  M.lights = [];
  const g = w.createRadialGradient(1276, 1160, 100, 1276, 1160, 1740);
  g.addColorStop(0, '#3a2a70');
  g.addColorStop(0.5, '#160e38');
  g.addColorStop(1, '#06040f');
  w.fillStyle = g;
  w.fillRect(0, 0, M.w, M.h);
  for (let i = 0; i < 2430; i++) {
    const x = R() * M.w,
      y = R() * M.h;
    circ(w, x, y, rs(0.4, 1.6), `rgba(255,255,255,${rs(0.2, 0.9)})`);
  }
  for (let i = 0; i < 162; i++)
    glow(
      w,
      R() * M.w,
      R() * M.h,
      rs(60, 200),
      pick(['120,90,220', '60,120,220', '220,120,200']),
      rs(0.05, 0.14)
    );
  /* faint lines of the full star, drawn in the void */
  w.strokeStyle = 'rgba(200,220,255,.08)';
  w.lineWidth = 3;
  w.beginPath();
  for (let i = 0; i <= 5; i++) {
    const p = TIPS[(i * 2) % 5];
    i ? w.lineTo(p[0], p[1]) : w.moveTo(p[0], p[1]);
  }
  w.stroke();
  const I = { e: M.isl.e, b: M.isl.b.filter(s => s[5] !== 'dream') };
  paint(w, I, 34, 'rgba(160,200,255,.18)');
  paint(w, I, 16, '#2a2a5a');
  paint(w, I, 0, '#4a4a8a');
  for (const e of I.e) {
    if (props) ell(w, e[0], e[1] + e[3] * 0.5 + 18, e[2] * 0.8, e[3] * 0.6 + 20, '#1a1840');
    ell(w, e[0], e[1] - 6, e[2] * 0.82, e[3] * 0.74, '#5a5aa0');
    ell(w, e[0] - 24, e[1] - 18, e[2] * 0.52, e[3] * 0.44, '#6a6ab4');
    for (let k = 0; k < 10; k++) {
      const a = R() * 6.283,
        r = R() * 0.8;
      line(
        w,
        e[0] + Math.cos(a) * e[2] * r,
        e[1] + Math.sin(a) * e[3] * r,
        e[0] + Math.cos(a) * e[2] * (r + 0.15),
        e[1] + Math.sin(a) * e[3] * (r + 0.15),
        'rgba(200,220,255,.25)',
        1.5
      );
    }
  }
  if (props)
    for (const s of I.b) {
      line(w, s[0], s[1], s[2], s[3], 'rgba(200,220,255,.25)', s[4] + 12);
      line(w, s[0], s[1], s[2], s[3], 'rgba(160,170,230,.9)', s[4]);
      line(w, s[0], s[1], s[2], s[3], 'rgba(220,235,255,.6)', s[4] * 0.4);
      const dx = s[2] - s[0],
        dy = s[3] - s[1],
        l = Math.hypot(dx, dy);
      for (let t = 0.05; t < 1; t += 18 / l) circ(w, s[0] + dx * t, s[1] + dy * t, 2.2, '#bfe6ff');
    }
  for (const [x, y] of inPts(M, 405, 0))
    circ(w, x, y, rs(1, 2.2), R() < 0.3 ? '#bfe6ff' : 'rgba(255,255,255,.4)');
  paintFlavour(w, M, props);
  for (const [x, y] of M.shards) {
    M.lights.push([x, y - 30, 70]);
    if (!props) continue;
    ell(w, x + 10, y + 2, 18, 6, 'rgba(0,0,0,.35)');
    poly(w, [x - 12, y, x - 4, y - 50, x + 5, y - 62, x + 12, y - 30, x + 12, y], '#8ab0f0');
    poly(w, [x - 4, y - 50, x + 5, y - 62, x + 4, y - 10, x - 6, y], '#c8dcff');
    glow(w, x, y - 30, 40, '160,200,255', 0.35);
  }
  const [cx, cy] = TIPS[4];
  for (const [x, y] of [
    [cx - 139, cy - 70],
    [cx + 139, cy + 58],
    [cx - 70, cy + 116],
  ]) {
    out.lanterns.push([x, y]);
    M.lights.push([x, y - 30, 70]);
    if (!props) continue;
    line(w, x, y, x, y - 26, '#8a8ab0', 3);
    glow(w, x, y - 30, 34, '255,220,150', 0.55);
    circ(w, x, y - 30, 4, '#ffe8b0');
  }
  const v = M.isl.e[10];
  for (let i = 0; i < 6; i++) {
    w.strokeStyle = `rgba(255,${200 + i * 8},140,${0.3 - i * 0.04})`;
    w.lineWidth = 4;
    w.beginPath();
    w.ellipse(v[0], v[1], v[2] - 10 - i * 26, v[3] - 10 - i * 22, 0, 0, 6.3);
    w.stroke();
  }
}
