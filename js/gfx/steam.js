/* ---------- The Burnt South's steam (Act 4). ---------- */
/* Water under the ash meets the heat of the fallen star: vents hiss all over the land and the air is thick with it.
   steamAt(x, y) says how thick (0 to 1): thin over the barrens, thick on the Glass Flats, thickest round Starfall
   Crater, light at Lastwell (they keep the well's ground clear) and above the ravine. It rolls in and out slowly
   (steamBreath). The vents are painted on the ground (paintSteamVents); their plumes and the drifting banks are drawn
   in the world each frame (steamWorld); and a haze closes in round the hero, pale rather than dark, so you see less far
   (steamDraw). Nothing here changes what creatures can see. */
function steamAt(x, y) {
  if (y < 1840) return 0.06;
  const cr = Math.hypot((x - 1500) / 440, (y - 2850) / 340),
    crater = Math.max(0, Math.min(0.95, 1.55 - 0.6 * cr)),
    flats = y > 2380 && x > 820 && x < 2480 ? 0.7 : y > 2300 && x > 700 && x < 2600 ? 0.5 : 0,
    well = Math.min(1, Math.hypot(x - 800, y - 2100) / 420),
    n = 0.08 * Math.sin(x * 0.004 + Math.sin(y * 0.003) * 2) + 0.06 * Math.sin(y * 0.005 + x * 0.002);
  return Math.max(0, Math.min(1, (Math.max(0.3, flats, crater) + n) * (0.35 + 0.65 * well)));
}
const steamBreath = () => 0.8 + 0.2 * Math.sin(T * 0.11) * Math.sin(T * 0.047 + 1);
/* the vents: where the steam is thicker there are more of them */
let STEAM_VENTS = null;
function steamVents() {
  if (STEAM_VENTS) return STEAM_VENTS;
  S = 7400;
  STEAM_VENTS = [];
  for (let i = 0; i < 900 && STEAM_VENTS.length < 90; i++) {
    const x = rs(-1300, 3550),
      y = rs(1900, 3180);
    if (R() < steamAt(x, y) * 0.9 && Math.hypot(x - 800, y - 2100) > 280) STEAM_VENTS.push([x, y, rs(0.7, 1.3), R()]);
  }
  return STEAM_VENTS;
}
function paintSteamVents(w) {
  for (const [x, y, s] of steamVents()) {
    ell(w, x, y, 18 * s, 8 * s, 'rgba(210,206,196,.35)'); // salt and mineral round the mouth
    ell(w, x, y, 11 * s, 5 * s, '#2a2624');
    ell(w, x, y - 1, 6 * s, 2.4 * s, '#141210');
    for (let k = 0; k < 4; k++) line(w, x + rs(-6, 6) * s, y, x + rs(-24, 24) * s, y + rs(-8, 8) * s, 'rgba(30,26,24,.6)', 1.2);
  }
}
/* drifting banks of steam, kept round the camera */
let steamBanks = [];
function steamWorld(c, vw, vh) {
  if (!MAP || MAP.id !== 'south') return;
  const br = steamBreath();
  /* the vents' plumes */
  for (const [x, y, s, ph] of steamVents()) {
    if (x < cam.x - 80 || x > cam.x + vw + 80 || y < cam.y - 40 || y > cam.y + vh + 160) continue;
    for (let k = 0; k < 4; k++) {
      const t = (T * 0.32 * (0.8 + ph * 0.4) + k / 4 + ph) % 1,
        r = (10 + 34 * t) * s;
      glow(c, x + Math.sin(T * 0.7 + ph * 6 + t * 3) * 8 * t, y - 6 - t * 95 * s, r, '236,234,228', 0.32 * (1 - t) * br);
    }
  }
  /* the banks drift east on the wind and are replaced when they leave the view */
  while (steamBanks.length < 12) steamBanks.push({ x: cam.x + Math.random() * vw, y: cam.y + Math.random() * vh, r: rnd(140, 280), v: rnd(6, 16), ph: Math.random() * 6 });
  for (const b of steamBanks) {
    b.x += b.v * 0.016;
    b.y += Math.sin(T * 0.2 + b.ph) * 0.05;
    if (b.x - b.r > cam.x + vw || b.x + b.r < cam.x || b.y + b.r < cam.y || b.y - b.r > cam.y + vh) {
      b.x = cam.x - b.r * 0.6;
      b.y = cam.y + Math.random() * vh;
      b.r = rnd(140, 280);
    }
    const a = 0.12 * steamAt(b.x, b.y) * br * (0.7 + 0.3 * Math.sin(T * 0.3 + b.ph));
    glow(c, b.x, b.y, b.r, '232,230,226', a);
  }
}
/* the haze round the hero: clear close by, pale further out, thicker where the steam is */
function steamDraw(c, sx, sy) {
  if (!MAP || MAP.id !== 'south' || !pl) return;
  const k = steamAt(pl.x, pl.y) * steamBreath();
  if (k < 0.05) return;
  const X = (pl.x - cam.x) * sc + sx,
    Y = (pl.y - 20 - cam.y) * sc + sy,
    r0 = (260 - 110 * k) * sc,
    r1 = r0 + (300 - 80 * k) * sc,
    g = c.createRadialGradient(X, Y, r0, X, Y, r1);
  g.addColorStop(0, 'rgba(214,210,204,0)');
  g.addColorStop(1, `rgba(214,210,204,${(0.12 + 0.42 * k).toFixed(3)})`);
  c.fillStyle = g;
  c.fillRect(0, 0, cw, ch);
  c.fillStyle = `rgba(214,210,204,${(0.06 * k).toFixed(3)})`;
  c.fillRect(0, 0, cw, ch);
}
