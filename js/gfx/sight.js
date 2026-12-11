/* ---------- Sight lines underground. In the dark lands (MAP.dark: the Glimmerdeep, the Crypt, Beneath the Well,
   the Ember Sanctum and the cave secrets) the hero sees only what their light reaches and what no wall hides.

   Rays are cast from the hero through the land's walk grid (M.fg, 8 px cells), cell by cell, and stop a little past
   the exact edge of the first wall, so wall faces are lit but the far side of a wall is not. Because the edge is
   found exactly (not in fixed steps from the hero), shadows hold still against walls while the hero moves. Solid props (pit-props, pillars, outcrops) stop
   them too and throw shadows. Each lamp and torch of the land (MAP.lights) lights its own patch, with its own
   sight lines, worked out once per land: lit pockets show from afar; the dark between them hides what moves there.

   The darkness is drawn into a quarter-size canvas and scaled up, which softens every edge for free. That canvas's
   pixels are lined up with the world, not the screen, so edges don't shimmer as the camera glides.
   unseen(e) answers "is this hidden from the hero?" for labels, clicking, Tab-targeting, the minimap and
   automatic ability targeting. In the Glimmerdeep the reach follows the Light meter (and gutters when low). ---------- */
const SIGHT = {
  N: 320, // rays round the hero
  d: new Float32Array(320), // how far each ray gets
  x: 0,
  y: 0,
  R: 0,
  key: '',
  lamps: null,
  lampKey: '',
  cv: null,
};
const sightOn = () => !!(MAP && MAP.dark && pl && !(R3 && R3.drawing));
/* how far the hero can see: in the Glimmerdeep from the Light meter, elsewhere a torch's reach */
function sightR() {
  if (MAP.id === 'deep' && pl.light != null) {
    const L = pl.light / 100,
      fl = L < 0.25 ? Math.sin(T * 23) * Math.sin(T * 7.3) * 0.08 : 0;
    return (95 + 290 * L) * (1 + fl) * (hasTool('lantern') ? 1.1 : 1);
  }
  return 370;
}
/* march from (x, y) along angle a; the distance to the first blocked cell, plus a little so the wall face shows */
function sightRay(M, x, y, a, R) {
  const dx = Math.cos(a),
    dy = Math.sin(a),
    F = M.fg;
  if (!F) {
    for (let t = 6; t < R; t += 2) if (!walkIn(M, x + dx * t, y + dy * t)) return Math.min(R, t + 18);
    return R;
  }
  /* walk the grid cell by cell (Amanatides and Woo): t is exactly where the ray enters each cell */
  const C = 8;
  x -= F.ox;
  y -= F.oy;
  let cx = Math.floor(x / C),
    cy = Math.floor(y / C),
    tx = dx > 0 ? ((cx + 1) * C - x) / dx : dx < 0 ? (cx * C - x) / dx : Infinity,
    ty = dy > 0 ? ((cy + 1) * C - y) / dy : dy < 0 ? (cy * C - y) / dy : Infinity;
  const sx = dx > 0 ? 1 : -1,
    sy = dy > 0 ? 1 : -1,
    ddx = dx ? Math.abs(C / dx) : Infinity,
    ddy = dy ? Math.abs(C / dy) : Infinity;
  for (;;) {
    let t;
    if (tx < ty) {
      t = tx;
      tx += ddx;
      cx += sx;
    } else {
      t = ty;
      ty += ddy;
      cy += sy;
    }
    if (t >= R) return R;
    if (t < 6) continue; // the hero's own edge
    if (cx < 0 || cy < 0 || cx >= F.w || cy >= F.h || F.g[cy * F.w + cx] !== 1) return Math.min(R, t + 18);
  }
}
function sightUpd() {
  const M = MAP,
    x = pl.x,
    y = pl.y - 8,
    R = sightR(),
    key = `${M.id}|${navKey(M)}|${pl.seed | 0}`;
  if (key !== SIGHT.key || x !== SIGHT.x || y !== SIGHT.y || Math.abs(R - SIGHT.R) > 0.5) {
    SIGHT.key = key;
    SIGHT.x = x;
    SIGHT.y = y;
    SIGHT.R = R;
    for (let i = 0; i < SIGHT.N; i++) SIGHT.d[i] = sightRay(M, x, y, (i / SIGHT.N) * Math.PI * 2, R);
  }
  /* the lamps' patches: once per land shape */
  if (key !== SIGHT.lampKey) {
    SIGHT.lampKey = key;
    SIGHT.lamps = (M.lights || []).map(([lx, ly, r]) => {
      const L = { x: lx, y: ly + 14, R: Math.max(80, r * 1.05), d: new Float32Array(48) };
      for (let i = 0; i < 48; i++) L.d[i] = sightRay(M, L.x, L.y, (i / 48) * Math.PI * 2, L.R);
      return L;
    });
  }
}
/* is the ground point (x, y) lit and in sight, allowing pad units for a body's size? */
function seenPt(x, y, pad = 0) {
  const look = (o, n, d) => {
    const dx = x - o.x,
      dy = y - o.y,
      r = Math.hypot(dx, dy);
    if (r > o.R + pad) return false;
    const i = Math.round((((Math.atan2(dy, dx) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2)) * n) % n;
    return r <= d[i] + pad;
  };
  if (look(SIGHT, SIGHT.N, SIGHT.d)) return true;
  for (const L of SIGHT.lamps || []) if (look(L, 48, L.d)) return true;
  return false;
}
/* hidden from the hero by the dark or a wall (always false above ground and in the 3D view) */
function unseen(e) {
  if (fogHide(e)) return true; // above ground, the fog of war (js/gfx/fog.js)
  if (!sightOn() || e === pl || (e.npc && (e.k === 'portal' || e.k === 'way' || e.k === 'lightwell')))
    return false; // landmarks you know are there
  sightUpd(); // cheap unless the hero moved, the light changed or the land did
  return !seenPt(e.x, e.y - 10, (e.sz || 12) * (e.s || 1));
}
/* the darkness, drawn over the world in screen space; scr(x, y) gives the screen point of a ground point */
function drawSight(scr) {
  sightUpd();
  /* the low-res canvas sits one cell up and left of the screen, offset so its pixels stay put on the ground */
  const Q = 4,
    [ox, oy] = scr(0, 0),
    offX = (((ox % Q) + Q) % Q) - Q,
    offY = (((oy % Q) + Q) % Q) - Q,
    W = Math.ceil(cw / Q) + 2,
    H = Math.ceil(ch / Q) + 2;
  const cv = SIGHT.cv || (SIGHT.cv = document.createElement('canvas'));
  if (cv.width !== W || cv.height !== H) {
    cv.width = W;
    cv.height = H;
  }
  const c = cv.getContext('2d');
  c.globalCompositeOperation = 'source-over';
  c.clearRect(0, 0, W, H);
  c.fillStyle = 'rgba(4,3,8,.95)';
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'destination-out';
  /* cut out a patch: the polygon of its rays, filled with a light that fades toward its reach */
  const cut = (o, n, d, a, core) => {
    let [cx, cy] = scr(o.x, o.y);
    const R = o.R * sc;
    if (cx + R < 0 || cy + R < 0 || cx - R > cw || cy - R > ch) return;
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2,
        [px, py] = scr(o.x + Math.cos(ang) * d[i], o.y + Math.sin(ang) * d[i]);
      i ? c.lineTo((px - offX) / Q, (py - offY) / Q) : c.moveTo((px - offX) / Q, (py - offY) / Q);
    }
    c.closePath();
    cx = (cx - offX) / Q;
    cy = (cy - offY) / Q;
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, R / Q);
    g.addColorStop(0, `rgba(0,0,0,${a})`);
    g.addColorStop(core, `rgba(0,0,0,${a * 0.85})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fill();
  };
  for (const L of SIGHT.lamps) cut(L, 48, L.d, 0.62, 0.3);
  cut(SIGHT, SIGHT.N, SIGHT.d, 1, 0.62);
  c.globalCompositeOperation = 'source-over';
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(cv, 0, 0, W, H, offX, offY, W * Q, H * Q);
  ctx.restore();
}
