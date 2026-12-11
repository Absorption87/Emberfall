/* ---------- Flavour: small painted detail and a few landmarks in every region, so no stretch of ground is empty.
   prepFlavour(M) (called at the end of each region's prep) picks the spots, seeded, and makes landmarks solid;
   paintFlavour(w, M, props) (called near the end of each region's painter) draws them and adds any light they give.
   Mirrored lands are prepared and painted in their original layout and then flipped, so nothing here needs to
   know about mirroring. The moving parts (birds, fireflies, fog, sun shafts) are in js/gfx/ambience.js. ---------- */

/* ----- small things on the ground ----- */
const FD = {
  mush(w, x, y, s, cap = '#c0503a') {
    for (const [dx, dy, k] of [
      [-5, 1, 0.8],
      [2, -1, 1],
      [7, 2, 0.6],
    ]) {
      const r = 4 * s * k;
      line(w, x + dx, y + dy, x + dx, y + dy - r * 1.4, '#efe6d0', 1.6 * s * k);
      ell(w, x + dx, y + dy - r * 1.4, r, r * 0.6, cap);
      circ(w, x + dx - r * 0.3, y + dy - r * 1.6, r * 0.18, 'rgba(255,255,255,.7)');
    }
  },
  fern(w, x, y, s, col = '#3f7a35') {
    for (let i = -3; i <= 3; i++) {
      const a = -1.57 + i * 0.32;
      w.strokeStyle = col;
      w.lineWidth = 1.8;
      w.beginPath();
      w.moveTo(x, y);
      w.quadraticCurveTo(x + Math.cos(a) * 8 * s, y + Math.sin(a) * 10 * s, x + Math.cos(a) * 15 * s, y + Math.sin(a) * 12 * s + 4);
      w.stroke();
    }
  },
  log(w, x, y, s, a, col = '#5a3d24') {
    w.save();
    w.translate(x, y);
    w.rotate(a);
    ell(w, 2, 4, 26 * s, 5 * s, 'rgba(0,0,0,.25)');
    rrect(w, -24 * s, -6 * s, 48 * s, 11 * s, 5 * s, col);
    line(w, -20 * s, -2 * s, 18 * s, -3 * s, 'rgba(0,0,0,.2)', 1.5);
    ell(w, 24 * s, -0.5 * s, 3.5 * s, 5.5 * s, '#a07a4a');
    ell(w, 24 * s, -0.5 * s, 1.6 * s, 2.6 * s, '#7a5a34');
    if (col === '#5a3d24') ell(w, -10 * s, -6 * s, 7 * s, 2.5 * s, 'rgba(90,150,70,.7)');
    w.restore();
  },
  stump(w, x, y, s, col = '#6a4a2a', top = '#b08a5a') {
    ell(w, x + 3, y + 3, 12 * s, 5 * s, 'rgba(0,0,0,.25)');
    rrect(w, x - 9 * s, y - 12 * s, 18 * s, 14 * s, 3, col);
    ell(w, x, y - 12 * s, 9 * s, 4 * s, top);
    ell(w, x, y - 12 * s, 4 * s, 1.8 * s, 'rgba(0,0,0,.18)');
  },
  flowers(w, x, y, cols) {
    for (let i = 0; i < 7; i++) {
      const fx = x + rs(-12, 12),
        fy = y + rs(-6, 6);
      line(w, fx, fy + 4, fx, fy, '#3f7a35', 1);
      circ(w, fx, fy, rs(1.6, 2.6), pick(cols));
    }
  },
  rock(w, x, y, s, col = '#7a7a72', moss) {
    ell(w, x + 3, y + 2, 11 * s, 4 * s, 'rgba(0,0,0,.28)');
    ell(w, x, y - 3 * s, 10 * s, 7 * s, col);
    ell(w, x - 3 * s, y - 6 * s, 5 * s, 3 * s, 'rgba(255,255,255,.16)');
    if (moss) ell(w, x + 2 * s, y - 8 * s, 6 * s, 2.5 * s, moss);
  },
  bones(w, x, y, col = '#e8e0cc') {
    for (let i = 0; i < 3; i++) {
      const a = rs(0, 3.14),
        l = rs(6, 11);
      line(w, x - Math.cos(a) * l, y - Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l * 0.5, col, 2.2);
      circ(w, x + Math.cos(a) * l, y + Math.sin(a) * l * 0.5, 1.8, col);
    }
  },
  skull(w, x, y, s = 1, col = '#e8e0cc') {
    ell(w, x + 2, y + 2, 7 * s, 3 * s, 'rgba(0,0,0,.3)');
    circ(w, x, y - 4 * s, 5.5 * s, col);
    rrect(w, x - 3.5 * s, y - 1 * s, 7 * s, 4 * s, 1, col);
    circ(w, x - 2 * s, y - 4.5 * s, 1.5 * s, '#2a2420');
    circ(w, x + 2 * s, y - 4.5 * s, 1.5 * s, '#2a2420');
  },
  puddle(w, x, y, rx, ry, col = 'rgba(120,170,200,.45)') {
    ell(w, x, y, rx + 2, ry + 1.5, 'rgba(0,0,0,.18)');
    ell(w, x, y, rx, ry, col);
    ell(w, x - rx * 0.3, y - ry * 0.3, rx * 0.35, ry * 0.25, 'rgba(255,255,255,.3)');
  },
  crack(w, x, y, col, glowRgb) {
    let px = x,
      py = y;
    w.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const nx = px + rs(-12, 12),
        ny = py + rs(-6, 6);
      line(w, px, py, nx, ny, col, 2.2 - i * 0.3);
      if (R() < 0.4) line(w, nx, ny, nx + rs(-8, 8), ny + rs(-5, 5), col, 1);
      px = nx;
      py = ny;
    }
    if (glowRgb) glow(w, x, y, 16, glowRgb, 0.35);
  },
  shell(w, x, y, col = '#f0d8c0') {
    poly(w, [x - 5, y, x, y - 6, x + 5, y], col);
    for (const dx of [-2.5, 0, 2.5]) line(w, x, y - 5, x + dx, y, 'rgba(120,80,60,.5)', 0.8);
  },
  star(w, x, y, s = 1, col = '#e07a4a') {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -1.57 + (i * Math.PI) / 5,
        r = (i % 2 ? 2.2 : 6) * s;
      pts.push(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7);
    }
    poly(w, pts, col);
  },
  weed(w, x, y, col = '#3a7a5a') {
    for (let i = -2; i <= 2; i++) {
      w.strokeStyle = col;
      w.lineWidth = 1.6;
      w.beginPath();
      w.moveTo(x + i * 2, y);
      w.quadraticCurveTo(x + i * 5 + 4, y - 7, x + i * 3, y - 13 + Math.abs(i) * 2);
      w.stroke();
    }
  },
  crystal(w, x, y, s, col, rgb, M) {
    ell(w, x + 2, y + 2, 10 * s, 4 * s, 'rgba(0,0,0,.3)');
    for (const [dx, h, a] of [
      [-5, 14, -0.3],
      [1, 20, 0.05],
      [6, 11, 0.35],
    ]) {
      const tx = x + dx * s + Math.sin(a) * h * s,
        ty = y - h * s;
      poly(w, [x + dx * s - 3 * s, y, tx, ty, x + dx * s + 3 * s, y], col);
      line(w, x + dx * s, y - 1, tx, ty + 2, 'rgba(255,255,255,.55)', 1);
    }
    if (rgb) {
      glow(w, x, y - 8 * s, 22 * s, rgb, 0.45);
      if (M && M.lights && s >= 1 && !M.lights.some(l => l[0] === x && l[1] === y - 8)) M.lights.push([x, y - 8, 46 * s]);
    }
  },
  feather(w, x, y) {
    const a = rs(-0.6, 0.6);
    line(w, x - Math.cos(a) * 6, y - Math.sin(a) * 3, x + Math.cos(a) * 6, y + Math.sin(a) * 3, '#f4f0f8', 3);
    line(w, x - Math.cos(a) * 6, y - Math.sin(a) * 3, x + Math.cos(a) * 6, y + Math.sin(a) * 3, '#a8a8c0', 0.8);
  },
  pebbles(w, x, y, col) {
    for (let i = 0; i < 4; i++) ell(w, x + rs(-8, 8), y + rs(-4, 4), rs(1.5, 3), rs(1, 2), col);
  },
  urn(w, x, y, col = '#8a6a50') {
    ell(w, x + 2, y + 2, 7, 3, 'rgba(0,0,0,.3)');
    poly(w, [x - 6, y, x - 7, y - 8, x - 3, y - 13, x + 3, y - 13, x + 7, y - 8, x + 6, y], col);
    line(w, x - 4, y - 7, x + 3, y - 4, 'rgba(0,0,0,.4)', 1);
  },
};

/* ----- landmarks: [kind, clearance radius, solid shapes relative to the spot] ----- */
const LMK = {
  /* Thornwood */
  camp: { r: 46, sol: { c: [[-22, -4, 12], [18, -2, 10]] } },
  fairy: { r: 40, sol: {} },
  oak: { r: 40, sol: { c: [[0, -4, 22]] } },
  fshrine: { r: 26, sol: { c: [[0, -4, 14]] } },
  /* the Ashen Hollow and the Barrow */
  chapel: { r: 70, sol: { r: [[-60, -50, 14, 46], [46, -50, 14, 46], [-60, -54, 50, 12], [20, -54, 40, 12]] } },
  tower: { r: 36, sol: { c: [[0, -4, 26]] } },
  wagon: { r: 38, sol: { c: [[-12, -4, 14], [14, -4, 14]] } },
  mound: { r: 56, sol: { e: [[0, -10, 46, 26]] } },
  /* Glimmerdeep */
  geode: { r: 34, sol: { c: [[0, -4, 18]] }, light: [0, -20, 150] },
  dstatue: { r: 28, sol: { c: [[0, -4, 15]] } },
  collapse: { r: 40, sol: { c: [[-12, -4, 14], [12, -2, 14]] } },
  glowpool: { r: 44, sol: { e: [[0, 0, 34, 16]] }, light: [0, -6, 130] },
  bigcap: { r: 30, sol: { c: [[0, -4, 9]] }, light: [0, -40, 110] },
  /* Saltglass Reach */
  ribs: { r: 56, sol: { c: [[-34, -4, 7], [-12, -4, 7], [12, -4, 7], [34, -4, 7]] } },
  shead: { r: 34, void: 1, sol: {} },
  mast: { r: 30, void: 1, sol: {} },
  rowboat: { r: 34, sol: { e: [[0, -2, 26, 10]] } },
  tidepool: { r: 34, sol: { e: [[0, 0, 26, 13]] } },
  /* Skyreach */
  chimes: { r: 34, sol: { c: [[-20, -2, 5], [20, -2, 5]] } },
  nest: { r: 34, sol: { c: [[0, -2, 20]] } },
  observ: { r: 46, sol: { c: [[0, -4, 30]] } },
  flags: { r: 36, sol: { c: [[-26, -2, 4], [26, -2, 4]] } },
  floatrock: { r: 50, void: 1, sol: {} },
  /* Cinderreach */
  gskull: { r: 50, void: 1, sol: {} },
  oarch: { r: 44, void: 1, sol: {} },
  altar: { r: 32, sol: { r: [[-16, -14, 32, 14]] }, light: [0, -24, 90] },
  /* the Hollow Star */
  orrery: { r: 46, sol: { c: [[0, -4, 18]] }, light: [0, -40, 120] },
  monolith: { r: 26, sol: { c: [[0, -4, 12]] }, light: [0, -30, 70] },
  scrystal: { r: 32, sol: { c: [[0, -4, 14]] }, light: [0, -24, 120] },
  voidrock: { r: 46, void: 1, sol: {}, light: [0, -20, 100] },
};
/* what each region gets: detail [painter, count, zone test], landmarks [kind, count, zone test] */
function flavourPlan(M) {
  const I = M.isl,
    inE = (i, k = 1) => (x, y) => I && ellIn(I.e[i], x, y, k),
    notE = (i, k = 1) => (x, y) => !(I && ellIn(I.e[i], x, y, k)),
    span = (a, b) => (x, y) => x >= a && x < b,
    yspan = (a, b) => (x, y) => y >= a && y < b,
    all = () => true;
  const P = {
    over: {
      d: [
        ['mush', 70, span(1270, 2224)],
        ['fern', 60, span(1270, 2224)],
        ['log', 22, span(1270, 2224)],
        ['stump', 18, span(1270, 2600)],
        ['flowers', 55, span(1270, 2000)],
        ['mossrock', 34, span(1270, 2224)],
        ['ashcrack', 40, span(2224, 3628)],
        ['bones', 26, span(2224, 3628)],
        ['skull', 16, span(2400, 3628)],
        ['charlog', 22, span(2224, 3169)],
        ['greyrock', 40, span(2224, 3628)],
        ['urn', 12, span(3169, 3628)],
      ],
      l: [
        ['camp', 1, span(1400, 1800)],
        ['fairy', 1, span(1700, 2150)],
        ['oak', 2, span(1300, 2150)],
        ['fshrine', 1, span(1350, 2150)],
        ['chapel', 1, span(2300, 2800)],
        ['tower', 1, span(2700, 3100)],
        ['wagon', 1, span(2250, 3050)],
        ['mound', 2, span(3170, 3600)],
      ],
    },
    deep: {
      d: [
        ['dcrystal', 70, all],
        ['glowcap', 70, all],
        ['dpuddle', 30, all],
        ['rubble', 50, all],
        ['bones', 16, yspan(800, 2400)],
      ],
      l: [
        ['geode', 3, all],
        ['dstatue', 2, yspan(0, 1500)],
        ['collapse', 2, all],
        ['glowpool', 3, all],
        ['bigcap', 3, yspan(700, 2400)],
      ],
    },
    sea: {
      d: [
        ['shell', 80, notE(8)],
        ['starfish', 30, notE(8)],
        ['weed', 50, all],
        ['drift', 22, notE(8)],
        ['pebbles', 50, all],
        ['spuddle', 22, notE(8)],
      ],
      l: [
        ['ribs', 1, notE(8, 1.3)],
        ['shead', 1, notE(8, 1.3)],
        ['mast', 2, notE(8, 1.3)],
        ['rowboat', 2, notE(8, 1.3)],
        ['tidepool', 3, notE(8, 1.3)],
      ],
    },
    sky: {
      d: [
        ['skyflowers', 110, all],
        ['feather', 40, all],
        ['skyrock', 40, all],
      ],
      l: [
        ['chimes', 2, notE(9, 1.2)],
        ['nest', 2, notE(9, 1.2)],
        ['observ', 1, notE(9, 1.2)],
        ['flags', 2, notE(9, 1.2)],
        ['floatrock', 4, all],
      ],
    },
    cinder: {
      d: [
        ['shard', 70, notE(0)],
        ['lavacrack', 50, notE(0)],
        ['bones', 22, notE(0)],
        ['sulfur', 34, notE(0)],
        ['ashpeb', 50, all],
      ],
      l: [
        ['gskull', 1, notE(8, 1.3)],
        ['oarch', 1, notE(8, 1.3)],
        ['altar', 2, (x, y) => notE(0, 1.2)(x, y) && notE(8, 1.3)(x, y)],
      ],
    },
    star: {
      d: [
        ['sshard', 70, notE(0)],
        ['dust', 90, all],
        ['spebble', 40, all],
      ],
      l: [
        ['orrery', 1, (x, y) => notE(0, 1.2)(x, y) && notE(10, 1.2)(x, y)],
        ['monolith', 3, (x, y) => notE(0, 1.2)(x, y) && notE(10, 1.2)(x, y)],
        ['scrystal', 3, (x, y) => notE(10, 1.2)(x, y)],
        ['voidrock', 4, all],
      ],
    },
  };
  return P[M.id];
}
/* a spot is fine for flavour if it's on open ground: walkable, off roads, bridges and passages, clear of people */
function flavourOK(M, x, y, r, det) {
  for (let a = 0; a < 6.28; a += 0.8) if (!walkExact(M, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6)) return false;
  if (!walkExact(M, x, y)) return false;
  if (M.id === 'over' && Math.abs(y - roadY(x)) < r + 34) return false;
  if (M.isl) for (const s of M.isl.b) if (!(det && M.id === 'cinder' && !s[5]) && segD(x, y, s) < s[4] / 2 + r + 6) return false;
  for (const s of M.sand || []) if (segD(x, y, s) < s[4] / 2 + r) return false;
  for (const n of M.npcs) if (Math.hypot(n.x - x, n.y - y) < r + 46) return false;
  for (const c of M.sol.c) if (Math.hypot(c[0] - x, c[1] - y) < c[2] + r) return false;
  for (const e of M.sol.e) if (ellIn(e, x, y, 1) || Math.hypot(e[0] - x, e[1] - y) < Math.max(e[2], e[3]) + r) return false;
  for (const q of M.sol.r) if (x > q[0] - r && x < q[0] + q[2] + r && y > q[1] - r && y < q[1] + q[3] + r) return false;
  return true;
}
/* a spot off the walkable ground (lava, sea, open sky) but close enough to the path to be seen from it */
function voidSpot(M, r, keep) {
  const bridge = (x, y) => M.isl && M.isl.b.some(s => segD(x, y, s) < s[4] / 2 + r + 10);
  for (let i = 0; i < 1500; i++) {
    const x = rs(r + 30, (M.fw || M.w) - r - 30),
      y = rs(r + 60, (M.fh || M.h) - r - 30);
    if (!keep(x, y) || walkExact(M, x, y) || bridge(x, y)) continue;
    let ok = true,
      near = false;
    for (let a = 0; a < 6.28 && ok; a += 0.7) {
      if (walkExact(M, x + Math.cos(a) * (r + 16), y + Math.sin(a) * (r + 16))) ok = false;
      if (walkExact(M, x + Math.cos(a) * (r + 120), y + Math.sin(a) * (r + 120))) near = true;
    }
    if (ok && near) return [x, y];
  }
  return null;
}
function prepFlavour(M) {
  const P = flavourPlan(M);
  M.flav = { d: [], l: [] };
  if (!P) return;
  S = 7300 + (M.fw || M.w) + (M.fh || M.h);
  /* solid circles are checked from M.sol directly: the land's old buckets (from an earlier prep) must not count */
  const sb = M.sb;
  M.sb = null;
  const pickSpot = (r, keep, tries) => {
    for (let i = 0; i < tries; i++) {
      const x = rs(40, (M.fw || M.w) - 40),
        y = rs(40, (M.fh || M.h) - 40);
      if (keep(x, y) && flavourOK(M, x, y, r)) return [x, y];
    }
    return null;
  };
  /* landmarks first: they need the most room, and they become solid */
  for (const [k, n, keep] of P.l) {
    const L = LMK[k];
    for (let i = 0; i < n; i++) {
      const far = (x, y) => keep(x, y) && M.flav.l.every(o => Math.hypot(o[1] - x, o[2] - y) > 260),
        p = L.void ? voidSpot(M, L.r, far) : pickSpot(L.r, far, 900);
      if (!p) continue;
      const [x, y] = p;
      M.flav.l.push([k, x, y, R()]);
      for (const c of L.sol.c || []) M.sol.c.push([x + c[0], y + c[1], c[2]]);
      for (const q of L.sol.r || []) M.sol.r.push([x + q[0], y + q[1], q[2], q[3]]);
      for (const e of L.sol.e || []) M.sol.e.push([x + e[0], y + e[1], e[2], e[3]]);
    }
  }
  for (const [k, n, keep] of P.d) {
    let c = 0;
    for (let i = 0; i < n * 12 && c < n; i++) {
      const x = rs(30, (M.fw || M.w) - 30),
        y = rs(30, (M.fh || M.h) - 30);
      if (!keep(x, y) || !flavourOK(M, x, y, 8, 1)) continue;
      if (M.flav.l.some(o => Math.hypot(o[1] - x, o[2] - y) < LMK[o[0]].r + 12)) continue;
      M.flav.d.push([k, x, y, R()]);
      c++;
    }
  }
  M.flav.d.sort((a, b) => a[2] - b[2]);
  M.sb = sb;
}

/* ----- painting ----- */
function paintFlavour(w, M, props) {
  const F = M.flav;
  if (!F) return;
  S = 7400 + (M.fw || M.w);
  const sz = v => 0.8 + v * 0.5;
  for (const [k, x, y, v] of F.d) {
    const s = sz(v);
    if (k === 'mush') FD.mush(w, x, y, s, v < 0.6 ? '#c0503a' : v < 0.85 ? '#d8a040' : '#e8e0d0');
    else if (k === 'fern') FD.fern(w, x, y, s, v < 0.5 ? '#3f7a35' : '#4f8a3a');
    else if (k === 'log') FD.log(w, x, y, s, rs(-0.5, 0.5));
    else if (k === 'charlog') FD.log(w, x, y, s, rs(-0.6, 0.6), '#2a2224');
    else if (k === 'stump') FD.stump(w, x, y, s, x > 2224 ? '#2e2628' : '#6a4a2a', x > 2224 ? '#4a3e3a' : '#b08a5a');
    else if (k === 'flowers') FD.flowers(w, x, y, v < 0.5 ? ['#f4e58a', '#ffffff', '#f0a0b8'] : ['#b9a2f0', '#8ab0f0', '#ffffff']);
    else if (k === 'mossrock') FD.rock(w, x, y, s, '#6e7068', 'rgba(90,150,70,.8)');
    else if (k === 'greyrock') FD.rock(w, x, y, s, '#5d5864');
    else if (k === 'ashcrack') FD.crack(w, x, y, 'rgba(20,14,18,.55)', v < 0.3 ? '255,120,50' : null);
    else if (k === 'bones') FD.bones(w, x, y, M.id === 'cinder' ? '#c8b8a0' : '#e0d8c4');
    else if (k === 'skull') FD.skull(w, x, y, s);
    else if (k === 'urn') FD.urn(w, x, y);
    else if (k === 'dcrystal') FD.crystal(w, x, y, 0.45 + v * 0.4, v < 0.5 ? '#7fd8f0' : '#b88af0', v < 0.5 ? '120,220,255' : '190,140,255');
    else if (k === 'glowcap') {
      FD.mush(w, x, y, 0.7 + v * 0.4, v < 0.5 ? '#5ad0c0' : '#8ab8ff');
      glow(w, x, y - 6, 14, v < 0.5 ? '90,220,200' : '140,180,255', 0.4);
    } else if (k === 'dpuddle') FD.puddle(w, x, y, 10 + v * 12, 4 + v * 4, 'rgba(60,110,130,.55)');
    else if (k === 'rubble') FD.pebbles(w, x, y, v < 0.5 ? '#4a3c30' : '#6e5b48');
    else if (k === 'shell') FD.shell(w, x, y, v < 0.5 ? '#f0d8c0' : '#f4c0c8');
    else if (k === 'starfish') FD.star(w, x, y, 0.8 + v * 0.5, v < 0.5 ? '#e07a4a' : '#d85a7a');
    else if (k === 'weed') FD.weed(w, x, y, v < 0.5 ? '#3a7a5a' : '#5a8a3a');
    else if (k === 'drift') FD.log(w, x, y, 0.6 + v * 0.3, rs(-1, 1), '#a89070');
    else if (k === 'pebbles') FD.pebbles(w, x, y, v < 0.5 ? '#c8b89a' : '#9a8a78');
    else if (k === 'spuddle') FD.puddle(w, x, y, 9 + v * 10, 4 + v * 3);
    else if (k === 'skyflowers') FD.flowers(w, x, y, v < 0.5 ? ['#ffffff', '#f4e58a', '#c8e0ff'] : ['#f0a0d8', '#ffffff', '#b9a2f0']);
    else if (k === 'feather') FD.feather(w, x, y);
    else if (k === 'skyrock') FD.rock(w, x, y, 0.6 + v * 0.4, '#a89880', 'rgba(140,200,110,.7)');
    else if (k === 'shard') FD.crystal(w, x, y, 0.35 + v * 0.35, '#2a2034', null);
    else if (k === 'lavacrack') FD.crack(w, x, y, v < 0.5 ? 'rgba(255,120,40,.8)' : 'rgba(255,170,60,.7)', '255,120,40');
    else if (k === 'sulfur') {
      ell(w, x, y, 10 + v * 8, 4 + v * 3, 'rgba(220,200,60,.45)');
      FD.pebbles(w, x, y, 'rgba(240,220,90,.8)');
    } else if (k === 'ashpeb') FD.pebbles(w, x, y, v < 0.5 ? '#2a2220' : '#5a4a44');
    else if (k === 'sshard') FD.crystal(w, x, y, 0.35 + v * 0.35, v < 0.5 ? '#8ab0f0' : '#c8b0ff', null);
    else if (k === 'dust') {
      for (let i = 0; i < 5; i++) circ(w, x + rs(-10, 10), y + rs(-5, 5), rs(0.8, 1.8), `rgba(220,230,255,${rs(0.4, 0.9)})`);
      glow(w, x, y, 10, '180,200,255', 0.2);
    } else if (k === 'spebble') FD.pebbles(w, x, y, v < 0.5 ? '#6a6ab4' : '#8a8ad0');
  }
  for (const [k, x, y, v] of F.l) {
    const L = LMK[k];
    if (props) paintLandmark(w, M, k, x, y, v);
    /* a land can be painted more than once without a fresh prep, so a light is only added once */
    if (L.light && !M.lights.some(l => l[0] === x + L.light[0] && l[1] === y + L.light[1]))
      M.lights.push([x + L.light[0], y + L.light[1], L.light[2]]);
  }
}
const r0 = (v, r) => r * (0.8 + v * 0.4);
function paintLandmark(w, M, k, x, y, v) {
  if (k === 'camp') {
    /* a woodcutter's camp: a log pile, a chopping stump with its axe, a cold fire ring */
    for (let i = 0; i < 3; i++) FD.log(w, x - 22, y - 2 - i * 7, 0.7, 0, i % 2 ? '#6a4a2a' : '#5a3d24');
    FD.stump(w, x + 18, y + 2, 1.1);
    line(w, x + 14, y - 14, x + 28, y - 26, '#7a5a3a', 2.5);
    poly(w, [x + 25, y - 30, x + 33, y - 24, x + 29, y - 20], '#b8b8c0');
    for (let a = 0; a < 6.28; a += 0.7) circ(w, x + 2 + Math.cos(a) * 9, y + 22 + Math.sin(a) * 4, 3, '#6e6a62');
    ell(w, x + 2, y + 22, 5, 2, '#2a2220');
  } else if (k === 'fairy') {
    glow(w, x, y, 46, '200,255,190', 0.25);
    for (let a = 0; a < 6.28; a += 0.45) FD.mush(w, x + Math.cos(a) * 34, y + Math.sin(a) * 18, 0.55, '#e8e0d0');
    for (let i = 0; i < 6; i++) circ(w, x + rs(-24, 24), y + rs(-10, 10), 1.4, 'rgba(255,255,210,.9)');
  } else if (k === 'oak') {
    ell(w, x + 14, y + 4, 46, 14, 'rgba(0,0,0,.3)');
    rrect(w, x - 14, y - 44, 28, 46, 6, '#5a3e26');
    for (const dx of [-18, 18]) line(w, x, y - 2, x + dx, y + 6, '#5a3e26', 7);
    for (const [dx, dy, r, c] of [
      [0, -80, 48, '#2f6a2f'],
      [-30, -62, 32, '#2a5e2c'],
      [30, -66, 34, '#336f32'],
      [-8, -98, 30, '#3a7a38'],
      [14, -86, 24, '#478a40'],
    ])
      circ(w, x + dx, y + dy, r, c);
    for (let i = 0; i < 10; i++) circ(w, x + rs(-40, 40), y + rs(-110, -50), rs(3, 6), 'rgba(150,210,110,.35)');
  } else if (k === 'fshrine') {
    rrect(w, x - 14, y - 30, 28, 32, 4, '#7a7a72');
    poly(w, [x - 18, y - 28, x, y - 44, x + 18, y - 28], '#5a5a52');
    rrect(w, x - 7, y - 24, 14, 16, 6, '#3a3a34');
    ell(w, x - 6, y - 36, 8, 3, 'rgba(90,150,70,.8)');
    FD.flowers(w, x, y + 6, ['#f4e58a', '#ffffff']);
    glow(w, x, y - 16, 16, '255,230,150', 0.5);
  } else if (k === 'chapel') {
    /* a burnt chapel: broken walls, a fallen roof beam, the stub of a bell tower */
    rrect(w, -62 + x, -52 + y, 124, 60, 2, 'rgba(30,24,30,.5)');
    for (const [dx, dy, ww, hh] of [
      [-60, -96, 14, 92],
      [46, -84, 14, 80],
      [-60, -100, 50, 16],
      [20, -90, 40, 14],
    ])
      rrect(w, x + dx, y + dy, ww, hh, 2, '#4a4450');
    for (const dx of [-54, 52]) rrect(w, x + dx - 3, y - 70, 6, 18, 2, '#1a1418');
    line(w, x - 30, y - 10, x + 30, y - 36, '#1e1618', 8);
    poly(w, [x - 60, y - 100, x - 46, y - 116, x - 46, y - 100], '#3a3440');
    for (let i = 0; i < 6; i++) FD.pebbles(w, x + rs(-50, 50), y + rs(-30, 0), '#3a3440');
    glow(w, x - 10, y - 20, 30, '255,120,50', 0.25);
  } else if (k === 'tower') {
    ell(w, x + 10, y + 4, 34, 12, 'rgba(0,0,0,.35)');
    rrect(w, x - 26, y - 80, 52, 82, 4, '#4f4a58');
    for (let r = 0; r < 6; r++) line(w, x - 26, y - 70 + r * 13, x + 26, y - 70 + r * 13, 'rgba(0,0,0,.25)', 1.5);
    poly(w, [x - 26, y - 80, x - 18, y - 96, x - 6, y - 84, x + 4, y - 100, x + 14, y - 86, x + 26, y - 92, x + 26, y - 80], '#4f4a58');
    rrect(w, x - 7, y - 54, 14, 20, 7, '#1a141c');
    rrect(w, x - 8, y - 20, 16, 22, 8, '#1a141c');
  } else if (k === 'wagon') {
    ell(w, x + 6, y + 4, 40, 10, 'rgba(0,0,0,.3)');
    rrect(w, x - 34, y - 26, 66, 20, 3, '#2a2224');
    for (const dx of [-22, 20]) {
      circ(w, x + dx, y - 4, 11, '#1e1618');
      circ(w, x + dx, y - 4, 7, '#3a3034');
    }
    line(w, x + 32, y - 14, x + 50, y - 6, '#2a2224', 4);
    FD.bones(w, x - 40, y + 10);
    glow(w, x, y - 18, 22, '255,120,50', 0.2);
  } else if (k === 'mound') {
    ell(w, x, y - 8, 52, 30, '#2e2a34');
    ell(w, x, y - 14, 46, 24, '#3e3a44');
    ell(w, x - 10, y - 22, 26, 10, 'rgba(120,110,140,.25)');
    rrect(w, x - 10, y - 18, 20, 20, 9, '#14101a');
    for (const dx of [-16, 16]) rrect(w, x + dx - 4, y - 24, 8, 26, 2, '#6a6478');
    rrect(w, x - 20, y - 28, 40, 6, 2, '#6a6478');
    glow(w, x, y - 8, 20, '170,110,255', 0.2);
  } else if (k === 'geode') {
    ell(w, x + 4, y + 4, 34, 10, 'rgba(0,0,0,.4)');
    ell(w, x, y - 6, 30, 18, '#3d3027');
    ell(w, x, y - 9, 22, 12, '#1a1428');
    for (let i = 0; i < 7; i++) FD.crystal(w, x + rs(-16, 16), y - 4 + rs(-6, 4), 0.6 + R() * 0.4, R() < 0.5 ? '#c8a0ff' : '#9fe8ff', null);
    glow(w, x, y - 14, 60, '180,150,255', 0.5);
  } else if (k === 'dstatue') {
    /* a dwarf of the old miners, carved from the rock */
    ell(w, x + 6, y + 3, 22, 7, 'rgba(0,0,0,.4)');
    rrect(w, x - 16, y - 10, 32, 12, 2, '#4a3c30');
    rrect(w, x - 11, y - 46, 22, 38, 6, '#5a4939');
    circ(w, x, y - 54, 9, '#5a4939');
    poly(w, [x - 8, y - 50, x + 8, y - 50, x, y - 30], '#6e5b48');
    line(w, x + 12, y - 40, x + 14, y - 8, '#4a3c30', 4);
    poly(w, [x + 8, y - 46, x + 22, y - 44, x + 14, y - 36], '#6e5b48');
    glow(w, x - 3, y - 56, 6, '255,190,110', 0.6);
  } else if (k === 'collapse') {
    for (let i = 0; i < 5; i++) line(w, x - 30 + rs(0, 10), y - rs(4, 20), x + 30 - rs(0, 10), y - rs(4, 30), '#4a3420', 6);
    for (let i = 0; i < 10; i++) FD.rock(w, x + rs(-26, 26), y + rs(-10, 6), 0.5 + R() * 0.5, '#4a3c30');
  } else if (k === 'glowpool') {
    ell(w, x, y, 38, 19, '#15110d');
    ell(w, x, y, 34, 16, '#0f4a5a');
    ell(w, x - 6, y - 3, 22, 9, 'rgba(90,230,230,.45)');
    glow(w, x, y, 70, '80,220,220', 0.45);
    for (let i = 0; i < 5; i++) FD.crystal(w, x + Math.cos(i * 1.3) * 40, y + Math.sin(i * 1.3) * 18, 0.45, '#7fd8f0', null);
  } else if (k === 'bigcap') {
    line(w, x, y, x, y - 40, '#d8d0c0', 7);
    ell(w, x, y - 44, 26, 13, v < 0.5 ? '#3ab0a0' : '#5a7ae0');
    ell(w, x, y - 48, 20, 8, v < 0.5 ? '#5ad0c0' : '#8aa8ff');
    for (let i = 0; i < 5; i++) circ(w, x + rs(-16, 16), y - 46 + rs(-4, 3), 2, 'rgba(255,255,255,.7)');
    glow(w, x, y - 40, 50, v < 0.5 ? '90,220,200' : '140,170,255', 0.45);
  } else if (k === 'ribs') {
    /* the bones of something very large, half sunk in the sand */
    ell(w, x, y, 56, 12, 'rgba(0,0,0,.18)');
    for (let i = 0; i < 4; i++) {
      const dx = -34 + i * 22;
      w.strokeStyle = '#efe6d0';
      w.lineWidth = 5;
      w.beginPath();
      w.moveTo(x + dx, y - 2);
      w.quadraticCurveTo(x + dx - 12, y - 46 + i * 3, x + dx + 8, y - 54 + i * 4);
      w.stroke();
    }
    line(w, x - 46, y - 4, x + 46, y - 6, '#e4dac4', 6);
    FD.skull(w, x + 58, y, 1.6);
  } else if (k === 'shead') {
    /* the head of an old sea-king's statue, sunk to the chin in the shallows */
    for (let i = 0; i < 3; i++) {
      w.strokeStyle = `rgba(200,240,255,${0.35 - i * 0.1})`;
      w.lineWidth = 2;
      w.beginPath();
      w.ellipse(x, y, 34 + i * 12, 12 + i * 5, 0, 0, 6.3);
      w.stroke();
    }
    ell(w, x, y, 32, 10, 'rgba(10,40,60,.35)');
    rrect(w, x - 22, y - 44, 44, 46, 14, '#8a9a98');
    rrect(w, x - 26, y - 54, 52, 14, 5, '#7a8a88');
    for (const dx of [-14, 0, 14]) poly(w, [x + dx - 6, y - 54, x + dx, y - 66, x + dx + 6, y - 54], '#9aaaa8');
    line(w, x - 10, y - 30, x - 4, y - 30, '#3a4a48', 3);
    line(w, x + 4, y - 30, x + 10, y - 30, '#3a4a48', 3);
    ell(w, x - 12, y - 10, 8, 4, 'rgba(60,140,100,.6)');
    FD.weed(w, x + 18, y + 2);
  } else if (k === 'mast') {
    /* a sunken ship's mast, leaning out of the water with a rag of sail */
    for (let i = 0; i < 3; i++) {
      w.strokeStyle = `rgba(200,240,255,${0.3 - i * 0.08})`;
      w.lineWidth = 2;
      w.beginPath();
      w.ellipse(x, y, 16 + i * 10, 6 + i * 4, 0, 0, 6.3);
      w.stroke();
    }
    const tx = x + (v < 0.5 ? -22 : 22);
    line(w, x, y, tx, y - 70, '#4a3020', 6);
    line(w, tx - 20 + (v < 0.5 ? 6 : -6), y - 54, tx + 20, y - 58, '#4a3020', 4);
    poly(w, [tx - 14, y - 54, tx + 16, y - 57, tx + 10, y - 26, tx - 6, y - 32], 'rgba(230,220,200,.75)');
    line(w, tx, y - 70, x + (v < 0.5 ? 30 : -30), y - 4, 'rgba(60,40,20,.6)', 1);
  } else if (k === 'floatrock') {
    /* a little isle that broke away, drifting below the path */
    ell(w, x + 16, y + 60, r0(v, 34), 10, 'rgba(60,80,120,.18)');
    poly(w, [x - 34, y - 4, x + 34, y - 4, x + 18, y + 26, x + 4, y + 40, x - 14, y + 24], '#8a7a6a');
    poly(w, [x - 34, y - 4, x + 34, y - 4, x + 26, y + 8, x - 28, y + 8], '#a89070');
    ell(w, x, y - 6, 36, 14, '#7aa85a');
    ell(w, x - 8, y - 9, 20, 7, '#8ab86a');
    if (v < 0.6) {
      rrect(w, x + 6, y - 30, 5, 24, 2, '#6a4a2a');
      circ(w, x + 8, y - 34, 13, '#5a9a4a');
      circ(w, x + 2, y - 30, 9, '#6aaa5a');
    } else FD.flowers(w, x, y - 8, ['#ffffff', '#f4e58a', '#f0a0d8']);
  } else if (k === 'voidrock') {
    ell(w, x, y + 50, 30, 8, 'rgba(160,200,255,.08)');
    poly(w, [x - 30, y - 2, x + 30, y - 2, x + 14, y + 24, x - 10, y + 30], '#1a1840');
    ell(w, x, y - 4, 32, 12, '#4a4a8a');
    ell(w, x - 6, y - 7, 18, 6, '#5a5aa0');
    FD.crystal(w, x - 6, y - 4, 0.9, v < 0.5 ? '#bfe6ff' : '#d8c8ff', v < 0.5 ? '160,220,255' : '200,170,255');
  } else if (k === 'rowboat') {
    ell(w, x + 4, y + 4, 30, 8, 'rgba(0,0,0,.25)');
    w.save();
    w.translate(x, y);
    w.rotate(v - 0.5);
    poly(w, [-28, -6, 28, -6, 20, 8, -20, 8], '#7a5a3a');
    poly(w, [-24, -4, 24, -4, 18, 4, -18, 4], '#5a3d22');
    line(w, -6, -6, -6, 6, '#a07a4a', 2);
    line(w, 8, -6, 8, 6, '#a07a4a', 2);
    line(w, 10, -2, 40, -12, '#a07a4a', 2);
    w.restore();
  } else if (k === 'tidepool') {
    ell(w, x, y, 30, 15, '#8a7a68');
    ell(w, x, y, 26, 12, '#2a8aa0');
    ell(w, x - 6, y - 3, 14, 5, 'rgba(255,255,255,.3)');
    FD.star(w, x + 8, y + 3, 0.8);
    FD.weed(w, x - 10, y + 6, '#4a9a6a');
    for (let i = 0; i < 6; i++) FD.shell(w, x + Math.cos(i) * 32, y + Math.sin(i) * 16);
  } else if (k === 'chimes') {
    for (const dx of [-20, 20]) rrect(w, x + dx - 3, y - 50, 6, 50, 2, '#e8e0d0');
    line(w, x - 22, y - 50, x + 22, y - 50, '#c9a040', 4);
    for (let i = 0; i < 5; i++) {
      const cx = x - 14 + i * 7;
      line(w, cx, y - 48, cx, y - 34 + (i % 2) * 6, 'rgba(200,200,220,.8)', 1);
      rrect(w, cx - 1.5, y - 34 + (i % 2) * 6, 3, 10, 1, '#c8d8f0');
    }
  } else if (k === 'nest') {
    ell(w, x + 4, y + 4, 26, 8, 'rgba(0,0,0,.25)');
    ell(w, x, y - 6, 24, 12, '#8a6a42');
    for (let i = 0; i < 16; i++) {
      const a = R() * 6.28;
      line(w, x + Math.cos(a) * 18, y - 6 + Math.sin(a) * 9, x + Math.cos(a + 0.6) * 24, y - 6 + Math.sin(a + 0.6) * 11, '#a8844f', 2);
    }
    ell(w, x, y - 9, 16, 7, '#5a4026');
    for (const dx of [-6, 3, 9]) ell(w, x + dx, y - 12, 5, 6, '#e8eef8');
  } else if (k === 'observ') {
    /* a broken observatory of the old windkeepers */
    ell(w, x + 8, y + 4, 44, 12, 'rgba(0,0,0,.25)');
    rrect(w, x - 30, y - 34, 60, 36, 4, '#e8e0d0');
    w.fillStyle = '#c8d8e8';
    w.beginPath();
    w.arc(x, y - 34, 30, Math.PI, Math.PI * 1.65);
    w.lineTo(x, y - 34);
    w.fill();
    line(w, x, y - 34, x + 26, y - 58, '#8a8070', 4);
    circ(w, x + 26, y - 58, 5, '#c9a040');
    rrect(w, x - 8, y - 22, 16, 22, 7, '#6a7a8a');
  } else if (k === 'flags') {
    for (const dx of [-26, 26]) line(w, x + dx, y, x + dx, y - 46, '#8a6a42', 3);
    w.strokeStyle = 'rgba(80,60,40,.6)';
    w.lineWidth = 1;
    w.beginPath();
    w.moveTo(x - 26, y - 44);
    w.quadraticCurveTo(x, y - 30, x + 26, y - 44);
    w.stroke();
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.5) / 7,
        fx = x - 26 + 52 * t,
        fy = y - 44 + 28 * t * (1 - t) * 2;
      poly(w, [fx - 3, fy, fx + 3, fy, fx, fy + 9], ['#e05a4a', '#f0c040', '#4aa0e0', '#5ac06a', '#ffffff'][i % 5]);
    }
  } else if (k === 'gskull') {
    /* the skull of something vast, bleached by heat */
    ell(w, x + 8, y + 2, 50, 12, 'rgba(0,0,0,.35)');
    ell(w, x, y - 18, 42, 26, '#c8b8a0');
    ell(w, x - 14, y - 22, 9, 8, '#2a1a14');
    ell(w, x + 14, y - 22, 9, 8, '#2a1a14');
    rrect(w, x - 26, y - 4, 52, 10, 3, '#b8a890');
    for (let i = 0; i < 6; i++) poly(w, [x - 22 + i * 9, y + 6, x - 18 + i * 9, y + 16, x - 14 + i * 9, y + 6], '#e0d4c0');
    for (const s of [-1, 1]) {
      w.strokeStyle = '#a89880';
      w.lineWidth = 7;
      w.beginPath();
      w.moveTo(x + s * 30, y - 34);
      w.quadraticCurveTo(x + s * 60, y - 60, x + s * 44, y - 80);
      w.stroke();
    }
    glow(w, x - 14, y - 22, 8, '255,120,40', 0.5);
    glow(w, x + 14, y - 22, 8, '255,120,40', 0.5);
  } else if (k === 'oarch') {
    for (const dx of [-30, 30]) {
      ell(w, x + dx + 6, y + 2, 14, 5, 'rgba(0,0,0,.35)');
      poly(w, [x + dx - 11, y, x + dx - 7, y - 60, x + dx + 7, y - 64, x + dx + 11, y], '#1e1626');
      line(w, x + dx - 2, y - 58, x + dx, y - 10, 'rgba(200,160,255,.35)', 1.5);
    }
    w.strokeStyle = '#2a1e34';
    w.lineWidth = 14;
    w.beginPath();
    w.moveTo(x - 32, y - 58);
    w.quadraticCurveTo(x, y - 96, x + 32, y - 62);
    w.stroke();
    glow(w, x, y - 80, 24, '200,140,255', 0.3);
  } else if (k === 'altar') {
    rrect(w, x - 18, y - 16, 36, 16, 3, '#2a1a1e');
    rrect(w, x - 20, y - 20, 40, 6, 2, '#4a2a2e');
    ell(w, x, y - 22, 12, 4, '#7a1a1a');
    for (const dx of [-14, 14]) {
      rrect(w, x + dx - 2, y - 30, 4, 10, 1, '#e8dcc0');
      glow(w, x + dx, y - 33, 12, '255,180,80', 0.7);
    }
    for (let i = 0; i < 5; i++) FD.skull(w, x - 30 + i * 15, y + 10, 0.6);
  } else if (k === 'orrery') {
    /* a broken orrery: brass rings round a pale sun, one ring fallen */
    rrect(w, x - 4, y - 30, 8, 32, 2, '#8a7a50');
    ell(w, x, y, 16, 5, '#5a5aa0');
    circ(w, x, y - 44, 9, '#ffe8b0');
    glow(w, x, y - 44, 30, '255,230,170', 0.6);
    for (const [rx, ry, a] of [
      [30, 12, 0.3],
      [40, 16, -0.4],
    ]) {
      w.strokeStyle = '#c9a040';
      w.lineWidth = 2.5;
      w.beginPath();
      w.ellipse(x, y - 44, rx, ry, a, 0, 6.3);
      w.stroke();
      circ(w, x + Math.cos(a) * rx, y - 44 + Math.sin(a) * rx * 0.4, 4, '#9ab8f0');
    }
    w.strokeStyle = '#a08030';
    w.lineWidth = 2.5;
    w.beginPath();
    w.ellipse(x + 34, y + 4, 22, 7, 0.1, 0, 6.3);
    w.stroke();
  } else if (k === 'monolith') {
    ell(w, x + 6, y + 2, 16, 5, 'rgba(0,0,0,.35)');
    poly(w, [x - 10, y, x - 8, y - 62, x + 8, y - 66, x + 10, y], '#2a2a5a');
    poly(w, [x - 8, y - 62, x + 8, y - 66, x + 2, y - 70], '#3a3a7a');
    for (let i = 0; i < 4; i++) {
      const gy = y - 54 + i * 12;
      line(w, x - 4, gy, x + 4, gy - 3, 'rgba(160,220,255,.85)', 1.5);
      glow(w, x, gy - 1, 6, '160,220,255', 0.5);
    }
  } else if (k === 'scrystal') {
    FD.crystal(w, x, y, 1.6, '#bfe6ff', '180,220,255');
    FD.crystal(w, x + 14, y + 4, 0.8, '#d8c8ff', null);
    FD.crystal(w, x - 12, y + 3, 0.7, '#d8c8ff', null);
  }
}
