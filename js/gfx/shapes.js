/* ---------- Drawing primitives (ellipses, polygons, rounded rects) and cached glow textures. ---------- */
const ell = (c, x, y, rx, ry, col) => {
  c.fillStyle = col;
  c.beginPath();
  c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, 7);
  c.fill();
};
const circ = (c, x, y, r, col) => {
  c.fillStyle = col;
  c.beginPath();
  c.arc(x, y, Math.max(0, r), 0, 7);
  c.fill();
};
const poly = (c, p, col) => {
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.closePath();
  c.fill();
};
const line = (c, a, b, x, y, col, w) => {
  c.strokeStyle = col;
  c.lineWidth = w;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(a, b);
  c.lineTo(x, y);
  c.stroke();
};
const rrect = (c, x, y, w, h, r, col) => {
  c.fillStyle = col;
  c.beginPath();
  c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h);
  c.fill();
};
/* glow: soft light blobs. Each colour is drawn once into a small texture and then stamped,
   which is much cheaper than building a new gradient for every glow on every frame. */
const GLOWC = new Map();
const glowTex = rgb => {
  let t = GLOWC.get(rgb);
  if (!t) {
    t = document.createElement('canvas');
    t.width = t.height = 128;
    const g = t.getContext('2d'),
      r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, `rgba(${rgb},1)`);
    r.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    if (GLOWC.size > 240) GLOWC.clear();
    GLOWC.set(rgb, t);
  }
  return t;
};
const glow = (c, x, y, r, rgb, a) => {
  if (!(a > 0) || !(r > 0)) return;
  const o = c.globalAlpha;
  c.globalAlpha = o * Math.min(1, a);
  c.drawImage(glowTex(rgb), x - r, y - r, r * 2, r * 2);
  c.globalAlpha = o;
};
const zig = (c, x1, y1, x2, y2, col, w, j) => {
  c.strokeStyle = col;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x1, y1);
  for (let i = 1; i < 6; i++) {
    const t = i / 6;
    c.lineTo(x1 + (x2 - x1) * t + rnd(-j, j), y1 + (y2 - y1) * t + rnd(-j, j));
  }
  c.lineTo(x2, y2);
  c.stroke();
};
