/* ---------- The Greenmarch's corruption (Act 2). ---------- */
/* Thornheart's rot spreads out from the Greenheart grove: faint at the Elderwood's western edge, heavy in the grove.
   It follows the ground in fingers (blightAt adds slow noise to the distance), so its edge is ragged, and two runners
   reach further west, toward Hollowhorn's ridge and the Clearcutters' burn, where the forest was already hurt.
   On the ground: rot, black veins and glowing pustules (paintBlight, under the trees); over everything, a grey-violet
   wash that sickens the trees too (blightWash); in the air, drifting spores (js/gfx/render.js asks blightMote). When
   Thornheart falls the rot pales to grey scars, the veins go still, and the spores stop (BLIGHT_SCAR). */
const BLIGHT_RUN = [
  [1880, -1250, 520], // Hollowhorn's ridge
  [2000, -330, 460], // the Clearcutters' burn
];
const blightGone = () => !!(pl && pl.fl.thornheart);
/* a cheap smooth noise for the ragged edge, in 0..1 */
function bNoise(x, y) {
  return 0.5 + 0.25 * Math.sin(x * 0.0071 + Math.sin(y * 0.0043) * 2.1) + 0.25 * Math.sin(y * 0.0083 + Math.sin(x * 0.0051) * 1.7);
}
/* how corrupt the ground is at (x, y), 0 to 1 */
function blightAt(x, y) {
  const d = Math.hypot(x - NGROVE[0], (y - NGROVE[1]) * 1.25),
    n = bNoise(x, y);
  let b = 1 - (d - 280) / 1500;
  for (const [rx, ry, rr] of BLIGHT_RUN) b = Math.max(b, 0.75 - Math.hypot(x - rx, y - ry) / rr);
  b += (n - 0.5) * 0.55;
  return Math.max(0, Math.min(1, b));
}
const BLIGHT_SCAR = 0.35; // how much shows once Thornheart is dead
/* the ground: rot first, then veins crawling out of it, then the pustules */
function paintBlight(w, M) {
  if (M.id !== 'green') return;
  S = 7100;
  const gone = blightGone(),
    X0 = M.x0 + 600,
    X1 = M.x0 + M.w,
    Y0 = M.y0,
    Y1 = M.y0 + M.h;
  for (let i = 0; i < 2600; i++) {
    const x = rs(X0, X1),
      y = rs(Y0, Y1),
      b = blightAt(x, y);
    if (b < 0.12 || R() > b) continue;
    const rx = rs(20, 60) * (0.6 + b),
      ry = rx * rs(0.35, 0.55);
    ell(w, x, y, rx, ry, gone ? `rgba(70,66,62,${0.22 * b})` : `rgba(58,30,62,${0.3 * b})`);
    if (!gone && R() < 0.4) ell(w, x + rs(-8, 8), y + rs(-4, 4), rx * 0.5, ry * 0.5, `rgba(90,40,96,${0.25 * b})`);
  }
  /* veins: short branching runs that crawl outward from the grove */
  w.lineCap = 'round';
  for (let i = 0; i < 520; i++) {
    let x = rs(X0, X1),
      y = rs(Y0, Y1);
    const b = blightAt(x, y);
    if (b < 0.3 || R() > b) continue;
    let a = Math.atan2(y - NGROVE[1], x - NGROVE[0]) + rs(-0.8, 0.8);
    const n = Math.round(rs(4, 9) * b);
    w.strokeStyle = gone ? `rgba(60,56,52,${0.45 * b})` : `rgba(26,12,30,${0.7 * b})`;
    w.lineWidth = rs(1.5, 3.2) * b;
    w.beginPath();
    w.moveTo(x, y);
    for (let k = 0; k < n; k++) {
      a += rs(-0.6, 0.6);
      x += Math.cos(a) * rs(10, 22);
      y += Math.sin(a) * rs(6, 14);
      w.lineTo(x, y);
      if (R() < 0.25) {
        w.moveTo(x, y);
        w.lineTo(x + Math.cos(a + 1) * 10, y + Math.sin(a + 1) * 6);
        w.moveTo(x, y);
      }
    }
    w.stroke();
  }
  if (gone) return;
  for (let i = 0; i < 700; i++) {
    const x = rs(X0, X1),
      y = rs(Y0, Y1),
      b = blightAt(x, y);
    if (b < 0.45 || R() > b * 0.8) continue;
    glow(w, x, y, 10 + 8 * b, '190,110,230', 0.18 * b);
    circ(w, x, y, rs(1.6, 3.2), R() < 0.5 ? '#c890e8' : '#a8e070');
  }
}
/* the wash over trees and all: a small mask of the corruption, scaled up smoothly and multiplied in */
function blightWash(w, M) {
  if (M.id !== 'green') return;
  const k = 24,
    mw = Math.ceil(M.w / k),
    mh = Math.ceil(M.h / k),
    m = document.createElement('canvas');
  m.width = mw;
  m.height = mh;
  const c = m.getContext('2d'),
    img = c.createImageData(mw, mh),
    gone = blightGone(),
    tint = gone ? [196, 192, 186] : [150, 122, 168];
  for (let j = 0; j < mh; j++)
    for (let i = 0; i < mw; i++) {
      const b = blightAt(M.x0 + (i + 0.5) * k, M.y0 + (j + 0.5) * k) * (gone ? BLIGHT_SCAR : 1),
        o = (j * mw + i) * 4;
      for (let q = 0; q < 3; q++) img.data[o + q] = Math.round(255 - (255 - tint[q]) * b * 0.85);
      img.data[o + 3] = 255;
    }
  c.putImageData(img, 0, 0);
  w.save();
  w.globalCompositeOperation = 'multiply';
  w.imageSmoothingEnabled = true;
  w.drawImage(m, M.x0, M.y0, mw * k, mh * k);
  w.restore();
}
/* thorny dead growth in the worst of it, over the trees */
function paintBlightTop(w, M) {
  if (M.id !== 'green' || blightGone()) return;
  S = 7200;
  for (let i = 0; i < 140; i++) {
    const x = rs(M.x0 + 1800, M.x0 + M.w),
      y = rs(M.y0 + 60, M.y0 + M.h - 60),
      b = blightAt(x, y);
    if (b < 0.6 || R() > b) continue;
    for (let s = 0; s < 5; s++) {
      const a = -Math.PI / 2 + rs(-1, 1),
        l = rs(12, 26) * b;
      line(w, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, '#2a1a2c', 2);
      circ(w, x + Math.cos(a) * l, y + Math.sin(a) * l, 1.6, '#b070d0');
    }
  }
}
/* the air: a spore for an ambient mote where the rot is heavy, and a faint sickly tint on the screen */
const blightMote = (x, y) => MAP && MAP.id === 'green' && !blightGone() && blightAt(x, y) > 0.35;
function blightTint(c) {
  if (!MAP || MAP.id !== 'green' || !pl || blightGone()) return;
  const b = blightAt(pl.x, pl.y);
  if (b < 0.2) return;
  c.fillStyle = `rgba(70,30,80,${(0.14 * (b - 0.2)) / 0.8})`;
  c.fillRect(0, 0, cw, ch);
}
/* when Thornheart falls the grove's rot pales: the Greenmarch's picture is repainted */
listen('kill', m => {
  if (m.k !== 'thornheart') return;
  later(4, () => {
    log('The rot in the Greenmarch pales. The black veins in the earth go grey and still, and the spores settle.', 'q');
    MAPS.green.wc = null;
    if (MAP === MAPS.green) {
      buildMap(MAP);
      wc = MAP.wc;
      mmBase = MAP.mm;
    }
  });
});
