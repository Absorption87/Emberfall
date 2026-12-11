/* ---------- Fog of war (Sagas). Saga 1's lands start dark. Ground you have walked near stays mapped: you see its
   shape (land features, buildings, people standing in it), dimmed, but not what moves there. Creatures show only
   inside your sight around you. Above ground the mapping is a plain radius; underground (the dark lands of
   js/gfx/sight.js) only what your light actually reaches is mapped, so rooms behind walls stay dark, and the land's
   own darkness does the dimming.

   Each land keeps a grid of 40 px cells, one byte each while playing, saved as a bit string (pl.fog). The grid is
   also a tiny canvas, one pixel a cell, drawn scaled up over the screen and the minimap; scaling softens its edges.
   Hearthmoor's village is mapped from the start: you live there. ---------- */
const FOG_C = 40, // cell size
  FOG_SEE = 380, // how far you see creatures, and the clear circle round you
  FOG_MARK = 320; // how far round you the land gets mapped
const FOG_LANDS = ['over', 'green', 'hills', 'south', 'crypt', 'deep', 'descent', 'sanc'];
const FOGS = {};
let fogAcc = 0;
const fogLand = () => !!(pl && MAP && FOG_LANDS.includes(MAP.id) && !(R3 && R3.drawing) && !PHOTO);
/* the village (and the Training Yard and fields), mapped for a new hero */
const FOG_HOME = [720, 1110, 820, 570];
function fogOf(M) {
  let F = FOGS[M.id];
  if (F) return F;
  const W = Math.ceil(M.w / FOG_C),
    H = Math.ceil(M.h / FOG_C);
  F = FOGS[M.id] = {
    M,
    W,
    H,
    x0: M.x0 || 0,
    y0: M.y0 || 0,
    a: new Uint8Array(W * H),
    cv: document.createElement('canvas'),
    dirty: 1,
  };
  F.cv.width = W;
  F.cv.height = H;
  F.cx = F.cv.getContext('2d');
  F.img = F.cx.createImageData(W, H);
  const s = pl.fog && pl.fog[M.id];
  if (s) {
    /* a grid saved when the land was another size (Hearthmoor grew west in Act 3's expansion) is moved across cell by
       cell; '@id' holds a saved grid's width and corner, and saves from before it had them were 126 cells wide */
    const b = atob(s),
      geo = (pl.fog['@' + M.id] || (M.id === 'over' ? '126,-1400,-1600' : `${W},${F.x0},${F.y0}`))
        .split(',')
        .map(Number),
      [oW, ox, oy] = geo,
      di = Math.round((ox - F.x0) / FOG_C),
      dj = Math.round((oy - F.y0) / FOG_C);
    for (let k = 0; k < b.length * 8; k++) {
      if (!((b.charCodeAt(k >> 3) >> (k & 7)) & 1)) continue;
      const i = (k % oW) + di,
        j = Math.floor(k / oW) + dj;
      if (i >= 0 && j >= 0 && i < W && j < H) F.a[j * W + i] = 1;
    }
  } else if (M.id === 'over') {
    const [cx, cy, rx, ry] = FOG_HOME;
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const x = F.x0 + (i + 0.5) * FOG_C,
          y = F.y0 + (j + 0.5) * FOG_C;
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1) F.a[j * W + i] = 1;
      }
  }
  return F;
}
/* the grid's picture: unmapped near-black, mapped dimmed above ground (clear underground, where the dark does it) */
function fogPaint(F) {
  const d = F.img.data,
    dim = F.M.dark ? 0 : 120;
  for (let i = 0; i < F.a.length; i++) {
    d[i * 4] = 6;
    d[i * 4 + 1] = 8;
    d[i * 4 + 2] = 12;
    d[i * 4 + 3] = F.a[i] ? dim : 255;
  }
  F.cx.putImageData(F.img, 0, 0);
  F.dirty = 0;
}
const fogAt = (F, x, y) => {
  const i = Math.floor((x - F.x0) / FOG_C),
    j = Math.floor((y - F.y0) / FOG_C);
  return i >= 0 && j >= 0 && i < F.W && j < F.H ? F.a[j * F.W + i] : 0;
};
/* map the cells round the hero (underground, only those the hero's light shows: js/gfx/sight.js) */
function fogMark(M, x, y, r) {
  const F = fogOf(M),
    dark = !!M.dark && typeof seenPt === 'function';
  if (dark) sightUpd();
  const i0 = Math.max(0, Math.floor((x - r - F.x0) / FOG_C)),
    i1 = Math.min(F.W - 1, Math.floor((x + r - F.x0) / FOG_C)),
    j0 = Math.max(0, Math.floor((y - r - F.y0) / FOG_C)),
    j1 = Math.min(F.H - 1, Math.floor((y + r - F.y0) / FOG_C));
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      const k = j * F.W + i;
      if (F.a[k]) continue;
      const cx = F.x0 + (i + 0.5) * FOG_C,
        cy = F.y0 + (j + 0.5) * FOG_C;
      if (Math.hypot(cx - x, cy - y) > r) continue;
      if (dark && !seenPt(cx, cy, FOG_C * 0.6)) continue;
      F.a[k] = 1;
      F.dirty = 1;
    }
}
listen('tick', dt => {
  if (!fogLand() || cut) return;
  if ((fogAcc -= dt) > 0) return;
  fogAcc = 0.2;
  fogMark(MAP, pl.x, pl.y, FOG_MARK);
});
/* for the save: every land's grid as bits, base64 */
function fogPack() {
  const out = Object.assign({}, (pl && pl.fog) || {});
  for (const id in FOGS) {
    const F = FOGS[id],
      n = Math.ceil(F.a.length / 8),
      b = new Uint8Array(n);
    for (let i = 0; i < F.a.length; i++) if (F.a[i]) b[i >> 3] |= 1 << (i & 7);
    let s = '';
    for (let i = 0; i < n; i++) s += String.fromCharCode(b[i]);
    out[id] = btoa(s);
    out['@' + id] = `${F.W},${F.x0},${F.y0}`;
  }
  if (pl) pl.fog = out;
  return out;
}
/* a new hero, or another hero loaded: forget the grids in memory */
function fogReset() {
  for (const id in FOGS) delete FOGS[id];
}
/* hidden by the fog: creatures outside your sight above ground; underground the dark of sight.js hides most, and
   the fog hides those in lit places you have not found yet */
const fogHide = e =>
  fogLand() &&
  e !== pl &&
  !e.npc &&
  !e.node &&
  (MAP.dark ? !fogAt(fogOf(MAP), e.x, e.y) : Math.hypot(e.x - pl.x, e.y - pl.y) > FOG_SEE * 0.9);
/* people and landmarks show once their ground is mapped */
const fogKnown = e => !fogLand() || !!fogAt(fogOf(MAP), e.x, e.y);
/* the fog over the screen: scr(x, y) gives the screen point of a ground point */
const FOGL = document.createElement('canvas'),
  fogl = FOGL.getContext('2d');
function drawFog(scr) {
  if (!fogLand()) return;
  const F = fogOf(MAP);
  if (F.dirty) fogPaint(F);
  if (FOGL.width !== cw || FOGL.height !== ch) {
    FOGL.width = cw;
    FOGL.height = ch;
  }
  fogl.globalCompositeOperation = 'source-over';
  fogl.clearRect(0, 0, cw, ch);
  fogl.imageSmoothingEnabled = true;
  const [ax, ay] = scr(F.x0, F.y0),
    [bx, by] = scr(F.x0 + F.W * FOG_C, F.y0 + F.H * FOG_C);
  fogl.drawImage(F.cv, ax, ay, bx - ax, by - ay);
  if (!MAP.dark) {
    /* the clear circle round the hero, feathered */
    const [px, py] = scr(pl.x, pl.y - 10),
      R = FOG_SEE * sc,
      g = fogl.createRadialGradient(px, py, R * 0.55, px, py, R);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    fogl.globalCompositeOperation = 'destination-out';
    fogl.fillStyle = g;
    fogl.fillRect(px - R, py - R, R * 2, R * 2);
    fogl.globalCompositeOperation = 'source-over';
  }
  ctx.drawImage(FOGL, 0, 0, cw, ch);
}
/* the fog over the minimap, which shows the whole land from WX0, WY0 at w by h */
function fogMini(c, w, h) {
  if (!fogLand()) return;
  const F = fogOf(MAP);
  if (F.dirty) fogPaint(F);
  c.imageSmoothingEnabled = true;
  c.drawImage(
    F.cv,
    ((F.x0 - WX0) / WW) * w,
    ((F.y0 - WY0) / WH) * h,
    ((F.W * FOG_C) / WW) * w,
    ((F.H * FOG_C) / WH) * h
  );
}
