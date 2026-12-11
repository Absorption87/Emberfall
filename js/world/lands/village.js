/* ---------- Hearthmoor village: the layout, the buildings and the defences.
   The village fills the west of the land, x 0 to the palisade at VX (1206). Each building is one entry in VB,
   drawn by bld() from its own description (walls, roof, storeys, windows, sign...), so no two look alike.
   HOUSES are the homes the siege sets alight (their order matters: js/game/siege.js picks 1, 3, 5 and 6).
   After the siege (pl.fl.siege) the Watch rebuild the gate in stone, add towers, barricades and a lookout, put a
   watch post (two towers, stakes and a brazier) on the North, West and South roads too (watchPosts),
   and more guards stand watch: secured() decides, and villageRefresh() repaints the land when it changes. ---------- */
const VX = 1206; // the palisade
const GATE = [830, 960]; // the gate's opening, top and bottom
const secured = () => !!(pl && pl.fl && pl.fl.siege);

/* One vernacular, so the village reads as one place: four wall materials (limewashed plaster, oak-framed
   timber, buff moorstone, weathered boards) and four roofs (straw thatch, blue-grey slate, terracotta tile,
   wood shingle), each a single family of colours with small shifts in tone. What makes a building its own is
   its shape (storeys, porch, columns, chimney, balcony, sign) and its accent: shutters, flowers, banner. */
const VP = {
  plaster: ['#e6d6b2', '#ead9b8', '#e0cda6'],
  stone: ['#a59c89', '#b3aa96', '#958c7b'],
  wood: '#8a6844',
  thatch: ['#bb9850', '#c2a15a', '#b08c48'],
  slate: ['#4f5663', '#575e6b'],
  tile: ['#9a4a32', '#8e4430'],
  shingle: '#5e4632',
};
/* homes: x, y (front, at ground level), width, wall height, walls, roof, roof colour, extras */
const HOUSES = [
  [
    130,
    560,
    {
      w: 100,
      h: 58,
      wall: 'plaster',
      wc: VP.plaster[0],
      roof: 'tile',
      rc: VP.tile[0],
      chim: 24,
      flowers: '#e05a7a',
    },
  ],
  [
    1105,
    1196,
    {
      w: 104,
      h: 60,
      wall: 'timber',
      wc: VP.plaster[2],
      roof: 'thatch',
      rc: VP.thatch[1],
      chim: -26,
      shut: '#4a7a5a',
    },
  ],
  [
    180,
    1080,
    {
      w: 100,
      h: 58,
      wall: 'stone',
      wc: VP.stone[0],
      roof: 'thatch',
      rc: VP.thatch[2],
      chim: 26,
      flowers: '#ffd86b',
    },
  ],
  [
    520,
    1180,
    {
      w: 96,
      h: 56,
      wall: 'plaster',
      wc: VP.plaster[1],
      roof: 'shingle',
      rc: VP.shingle,
      chim: -24,
      shut: '#3a5a8a',
    },
  ],
  [
    720,
    1330,
    {
      w: 108,
      h: 58,
      wall: 'timber',
      wc: VP.plaster[1],
      roof: 'tile',
      rc: VP.tile[1],
      chim: 28,
      flowers: '#b07ad0',
    },
  ],
  [
    1110,
    590,
    {
      w: 100,
      h: 62,
      wall: 'stone',
      wc: VP.stone[2],
      roof: 'slate',
      rc: VP.slate[0],
      chim: 22,
      shut: '#8a3a2a',
    },
  ],
  [
    880,
    620,
    {
      w: 100,
      h: 58,
      wall: 'plaster',
      wc: VP.plaster[2],
      roof: 'thatch',
      rc: VP.thatch[0],
      chim: -22,
      flowers: '#ff8a5a',
    },
  ],
  [
    110,
    1240,
    { w: 96, h: 56, wall: 'wood', wc: VP.wood, roof: 'shingle', rc: VP.shingle, chim: 22, shut: '#5a7a3a' },
  ],
].map(([x, y, o]) => Object.assign([x, y], { o: Object.assign({ x, y, wins: [-0.32, 0.32] }, o) }));

/* the named buildings */
const VB = {
  inn: {
    x: 270,
    y: 470,
    w: 160,
    h: 96,
    st: 2,
    wall: 'timber',
    wc: VP.plaster[1],
    roof: 'tile',
    rc: VP.tile[0],
    chim: 52,
    sign: 'kettle',
    wins: [-0.36, -0.12, 0.2, 0.38],
    name: 'The Smoldering Kettle',
  },
  barn: {
    x: 100,
    y: 330,
    w: 112,
    h: 70,
    wall: 'redwood',
    wc: '#843f2c',
    roof: 'shingle',
    rc: VP.shingle,
    barn: 1,
    wins: [],
  },
  apoth: {
    x: 460,
    y: 405,
    w: 96,
    h: 88,
    st: 2,
    wall: 'stone',
    wc: VP.stone[0],
    roof: 'slate',
    rc: VP.slate[1],
    shut: '#3f7a4a',
    sign: 'bottle',
    wins: [-0.25, 0.25],
    chim: 30,
    name: "Fenwick's Remedies",
  },
  tailor: {
    x: 680,
    y: 405,
    w: 112,
    h: 66,
    wall: 'plaster',
    wc: VP.plaster[0],
    roof: 'thatch',
    rc: VP.thatch[1],
    shut: '#8a4a8a',
    sign: 'needle',
    flowers: '#ff9ac0',
    name: "Sella's Threads",
  },
  bank: {
    x: 850,
    y: 470,
    w: 140,
    h: 80,
    wall: 'stone',
    wc: VP.stone[1],
    roof: 'slate',
    rc: VP.slate[0],
    cols: 4,
    sign: 'coin',
    wins: [],
    name: 'Lanternhold',
  },
  elder: {
    x: 330,
    y: 770,
    w: 124,
    h: 66,
    wall: 'stone',
    wc: VP.stone[1],
    roof: 'thatch',
    rc: VP.thatch[0],
    chim: -36,
    flowers: '#7fd06a',
    wins: [-0.34, 0.34],
    name: "Maren's house",
  },
  arms: {
    x: 640,
    y: 780,
    w: 112,
    h: 70,
    wall: 'stone',
    wc: VP.stone[2],
    roof: 'slate',
    rc: VP.slate[0],
    sign: 'shield',
    shut: '#7a2a2a',
    name: "Hilde's Arms",
  },
  smithy: {
    x: 820,
    y: 830,
    w: 124,
    h: 62,
    smithy: 1,
    wall: 'stone',
    wc: '#736a5e',
    roof: 'shingle',
    rc: VP.shingle,
    chim: 40,
    name: "Brannoc's Forge",
  },
  tavern: {
    x: 1010,
    y: 790,
    w: 204,
    h: 112,
    st: 2,
    wall: 'timber',
    wc: VP.plaster[0],
    beam: '#3a2414',
    roof: 'slate',
    rc: VP.slate[1],
    chim: -70,
    sign: 'lantern',
    balcony: 1,
    wins: [-0.38, -0.18, 0.18, 0.38],
    name: 'The Lucky Lantern',
  },
  barracks: {
    x: 1090,
    y: 1050,
    w: 140,
    h: 76,
    wall: 'stone',
    wc: VP.stone[2],
    roof: 'flat',
    rc: '#6a6252',
    crenel: 1,
    banner: '#3a6a7a',
    wins: [-0.3, 0.3],
    name: 'Watch barracks',
  },
  workshop: {
    x: 640,
    y: 1120,
    w: 124,
    h: 64,
    wall: 'wood',
    wc: VP.wood,
    roof: 'shingle',
    rc: VP.shingle,
    sign: 'saw',
    lumber: 1,
    wins: [0.3],
    name: "Mags' Workshop",
  },
  home: {
    x: 900,
    y: 1232,
    w: 132,
    h: 70,
    wall: 'plaster',
    wc: VP.plaster[1],
    roof: 'slate',
    rc: VP.slate[1],
    chim: 40,
    flowers: '#ffd86b',
    shut: '#3a6aa0',
    porch: 1,
    wins: [-0.32, 0.32],
    name: 'Your house',
  },
};
/* street lamps: x, ground y */
const TOWN_LIGHTS = [
  [740, 872],
  [940, 872],
  [1140, 872],
  [850, 936],
  [1060, 936],
  [700, 860],
  [340, 960],
  [530, 452],
  [760, 462],
  [330, 515],
  [200, 935],
  [530, 700],
  [425, 1150],
  [600, 1232],
  [790, 1340],
  [1030, 1010],
  [950, 660],
  [845, 1150],
];
/* shade trees inside the village */
const VTREES = [
  [400, 630],
  [700, 990],
  [750, 690],
  [790, 1100],
  [455, 1440],
  [290, 1180],
  [930, 1100],
  [60, 820],
  [560, 1010],
  [1000, 470],
];
/* where solid things stand in the village (prepOver adds them to the land's walls) */
function prepVillage(M) {
  const R = M.sol.r,
    foot = b => R.push([b.x - b.w / 2, b.y - Math.min(b.h, 72) + 4, b.w, Math.min(b.h, 72) - 8]);
  for (const h of HOUSES) foot(h.o);
  for (const k in VB) if (k !== 'home' || (pl && pl.home && pl.home.own)) foot(VB[k]);
  M.sol.e.push([170, 690, 92, 55]); // the pond
  M.sol.c.push([520, 888, 19]); // the well
  prepWatchposts(M);
  M.sol.c.push([1130, 1284, 24]); // the windmill
  R.push([160, 248, 160, 74]); // the paddock
  for (let i = 0; i < GRAVES.length; i++) M.sol.c.push([120 + i * 36, 1438 + (i % 2) * 28, 7]);
  /* the palisade, with the gate */
  R.push([VX - 6, 230, 12, GATE[0] - 230], [VX - 6, GATE[1], 12, 1600 - GATE[1]]);
  if (secured()) {
    R.push([VX - 16, GATE[0] - 36, 32, 36], [VX - 16, GATE[1], 32, 36]); // gate towers
    R.push([1272, GATE[0] - 18, 44, 12], [1272, GATE[1] + 6, 44, 12]); // barricades
    M.sol.c.push([1150, 384, 16]); // the lookout
  }
  for (const [x, y] of VTREES) M.sol.c.push([x, y - 4, 8]);
  M.lights.push(
    ...TOWN_LIGHTS.map(l => [l[0], l[1] - 34, 90]),
    ...HOUSES.map(h => [h[0], h[1] - 40, 60]),
    [820, 812, 80], // the forge
    [270, 430, 80],
    [1010, 740, 100], // the tavern
    [460, 360, 50],
    [850, 430, 60]
  );
  if (secured()) M.lights.push([VX, GATE[0] - 60, 90], [VX, GATE[1] - 24, 90], [1150, 330, 70]);
}

/* ---------- drawing ---------- */
const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16),
    f = v => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
};
/* one building, front-on with its right side in shadow; b as in VB and HOUSES */
function bld(w, b) {
  const { x, y, w: W, h: H } = b,
    L = x - W / 2,
    top = y - H,
    beam = b.beam || '#5a3a22',
    rise = b.roof === 'flat' ? 0 : Math.round(30 + W * 0.14);
  /* shadow cast to the right */
  poly(
    w,
    [x + W / 2, y, x + W / 2 + 30, y - 8, x + W / 2 + 30, top - 4, x + W / 2, top + 2],
    'rgba(0,0,0,.26)'
  );
  /* walls */
  rrect(w, L, top, W, H, 2, b.wc);
  if (b.wall === 'stone')
    for (let r = 0; r * 12 < H; r++)
      for (let c = 0; c * 22 < W + 22; c++) {
        const bx = L + c * 22 - (r % 2) * 11,
          by = top + r * 12;
        if (bx + 20 < L || bx > L + W) continue;
        rrect(
          w,
          Math.max(L, bx + 1),
          by + 1,
          Math.min(20, L + W - bx - 1),
          10,
          2,
          R() < 0.3 ? shade(b.wc, 1.08) : R() < 0.3 ? shade(b.wc, 0.9) : b.wc
        );
      }
  else if (b.wall === 'brick')
    for (let r = 0; r * 7 < H; r++) {
      line(w, L, top + r * 7, L + W, top + r * 7, shade(b.wc, 0.78), 1);
      for (let c = 0; c * 14 < W; c++)
        line(
          w,
          L + c * 14 + (r % 2) * 7,
          top + r * 7,
          L + c * 14 + (r % 2) * 7,
          top + r * 7 + 7,
          shade(b.wc, 0.78),
          1
        );
    }
  else if (b.wall === 'wood' || b.wall === 'redwood')
    for (let c = 0; c * 9 < W; c++) line(w, L + c * 9, top, L + c * 9, y, shade(b.wc, 0.75), 1.4);
  w.fillStyle = 'rgba(0,0,0,.12)';
  w.fillRect(L, y - 12, W, 12);
  w.strokeStyle = beam;
  w.lineWidth = 3;
  w.strokeRect(L, top, W, H);
  if (b.wall === 'timber') {
    const n = Math.max(2, Math.round(W / 40));
    for (let i = 1; i < n; i++) line(w, L + (W * i) / n, top, L + (W * i) / n, y, beam, 3);
    line(w, L, top + H / (b.st || 1) / 2, L + W, top + H / (b.st || 1) / 2, beam, 2.5);
    if ((b.st || 1) === 1)
      for (let i = 0; i < n; i++) {
        const a = L + (W * i) / n,
          z = L + (W * (i + 1)) / n;
        line(w, a, top + H / 2, (a + z) / 2, top + 2, beam, 2);
      }
  }
  if (b.st === 2) {
    line(w, L - 4, top + H / 2, L + W + 4, top + H / 2, beam, 5);
    if (b.balcony) {
      rrect(w, L + W * 0.2, top + H / 2 - 2, W * 0.6, 6, 1, shade(beam, 1.4));
      for (let px = L + W * 0.2 + 4; px < L + W * 0.8; px += 9)
        line(w, px, top + H / 2 - 16, px, top + H / 2, beam, 2);
      line(w, L + W * 0.2, top + H / 2 - 16, L + W * 0.8, top + H / 2 - 16, beam, 2.5);
    }
  }
  /* windows: lit panes with a cross, shutters and flower boxes on the ground floor */
  const win = (wx, wy, s = 1) => {
    rrect(w, wx - 7 * s, wy - 7 * s, 14 * s, 14 * s, 2, '#ffd66b');
    line(w, wx, wy - 7 * s, wx, wy + 7 * s, beam, 1.6);
    line(w, wx - 7 * s, wy, wx + 7 * s, wy, beam, 1.6);
    if (b.shut) {
      rrect(w, wx - 13 * s, wy - 8 * s, 5 * s, 16 * s, 1, b.shut);
      rrect(w, wx + 8 * s, wy - 8 * s, 5 * s, 16 * s, 1, b.shut);
    }
  };
  const floors = b.st || 1;
  for (let f = 0; f < floors; f++) {
    const wy = y - (H / floors) * (f + 0.62);
    for (const dx of b.wins || [-0.32, 0.32]) {
      win(x + dx * W, wy);
      if (f === 0 && b.flowers) {
        rrect(w, x + dx * W - 9, wy + 8, 18, 4, 1, '#6a4a30');
        for (let i = 0; i < 4; i++)
          circ(w, x + dx * W - 6 + i * 4, wy + 7, 2.2, i % 2 ? b.flowers : '#7fd06a');
      }
    }
  }
  /* special fronts */
  if (b.cols) {
    rrect(w, L - 6, y - 8, W + 12, 8, 1, shade(b.wc, 0.85));
    for (let i = 0; i < b.cols; i++) {
      const cx = L + 14 + ((W - 28) * i) / (b.cols - 1);
      rrect(w, cx - 5, top + 8, 10, H - 16, 2, shade(b.wc, 1.15));
      rrect(w, cx - 7, top + 6, 14, 4, 1, shade(b.wc, 1.2));
    }
  }
  if (b.barn) {
    rrect(w, x - 22, y - 46, 44, 46, 2, shade(b.wc, 0.7));
    line(w, x - 22, y - 46, x + 22, y, '#e8dcc0', 2.5);
    line(w, x + 22, y - 46, x - 22, y, '#e8dcc0', 2.5);
    w.strokeStyle = '#e8dcc0';
    w.lineWidth = 2.5;
    w.strokeRect(x - 22, y - 46, 44, 46);
  } else if (b.smithy) {
    /* an open-fronted forge: dark inside, the hearth glowing, the anvil and a quench barrel out front */
    rrect(w, L + 8, top + 10, W - 16, H - 10, 2, '#2a2220');
    rrect(w, x - 30, y - 34, 40, 24, 3, '#4a4048');
    rrect(w, x - 24, y - 30, 28, 8, 2, '#ff8a3d');
    glow(w, x - 10, y - 28, 30, '255,140,60', 0.7);
    rrect(w, x + 18, y - 18, 22, 9, 2, '#5a5a62');
    rrect(w, x + 24, y - 10, 10, 10, 1, '#3a3a40');
    for (const px of [L + 4, L + W - 8]) rrect(w, px, top, 5, H, 1, '#4a3020');
    ell(w, L + W - 14, y - 4, 9, 4, '#3a2a1a');
    rrect(w, L + W - 22, y - 22, 16, 18, 3, '#5a4030');
  } else if (!b.cols) {
    /* the door */
    const dx = b.door || 0,
      dw = b.st === 2 ? 22 : 18,
      dh = b.st === 2 ? 34 : 28;
    rrect(w, x + dx - dw / 2 - 5, y - 3, dw + 10, 6, 2, '#857c6a'); // the doorstep
    rrect(w, x + dx - dw / 2, y - dh, dw, dh, 3, '#4a2e1a');
    circ(w, x + dx + dw / 2 - 4, y - dh / 2, 1.5, '#d8b860');
    if (b.porch) {
      poly(
        w,
        [
          x + dx - 22,
          y - dh - 4,
          x + dx + 22,
          y - dh - 4,
          x + dx + 16,
          y - dh - 14,
          x + dx - 16,
          y - dh - 14,
        ],
        b.rc
      );
      line(w, x + dx - 18, y - dh - 4, x + dx - 18, y, beam, 2);
      line(w, x + dx + 18, y - dh - 4, x + dx + 18, y, beam, 2);
    }
  } else {
    rrect(w, x - 11, y - 30, 22, 30, 3, '#3a3040');
    circ(w, x, y - 36, 4, '#f2c14e');
  }
  /* roof */
  const RL = L - 10,
    RW = W + 20;
  if (b.roof === 'flat') {
    rrect(w, L - 4, top - 8, W + 8, 10, 1, b.rc);
    if (b.crenel)
      for (let cx = L - 4; cx < L + W; cx += 16) rrect(w, cx, top - 18, 9, 11, 1, shade(b.wc, 0.92));
    if (b.banner) {
      line(w, x, top - 8, x, top - 52, '#3a2a1a', 3);
      poly(w, [x, top - 50, x + 26, top - 44, x, top - 36], b.banner);
    }
  } else {
    const p = [RL, top + 2, RL + RW, top + 2, RL + RW - 18, top - rise, RL + 18, top - rise];
    poly(w, p, b.rc);
    poly(w, [x, top + 2, RL + RW, top + 2, RL + RW - 18, top - rise, x, top - rise], shade(b.rc, 0.82));
    if (b.roof === 'thatch') {
      for (let i = 0; i < 26; i++) {
        const tx = RL + 6 + R() * (RW - 12),
          ty = top - R() * rise;
        line(w, tx, ty, tx + rs(-3, 3), ty + rs(6, 12), shade(b.rc, 0.7), 1.2);
      }
      w.strokeStyle = shade(b.rc, 0.65);
      w.lineWidth = 3;
      w.beginPath();
      w.moveTo(RL, top + 3);
      for (let tx = RL; tx <= RL + RW; tx += 10) w.lineTo(tx, top + 3 + ((tx / 10) % 2 ? 3 : 0));
      w.stroke();
    } else {
      const rows = b.roof === 'tile' ? 5 : b.roof === 'slate' ? 6 : 4;
      for (let i = 1; i < rows; i++) {
        const k = i / rows,
          yy = top + 2 - rise * k,
          xx = 18 * k;
        line(w, RL + xx, yy, RL + RW - xx, yy, 'rgba(0,0,0,.2)', b.roof === 'tile' ? 2.4 : 1.4);
        if (b.roof === 'tile')
          for (let tx = RL + xx + 6; tx < RL + RW - xx; tx += 12)
            line(w, tx, yy, tx, yy + rise / rows, 'rgba(0,0,0,.12)', 1);
      }
    }
    line(w, RL + 18, top - rise, RL + RW - 18, top - rise, shade(b.rc, 1.25), 3);
  }
  if (b.chim) {
    const cx = x + b.chim;
    rrect(w, cx - 6, top - rise * 0.7 - 20, 12, 26, 1, '#6f5f52');
    rrect(w, cx - 8, top - rise * 0.7 - 22, 16, 4, 1, '#4a3f38');
  }
  /* hanging sign */
  if (b.sign) {
    const sx = L + W - 4,
      sy = top + Math.min(H, 60) * 0.35;
    line(w, sx, sy, sx + 22, sy, '#3a2a1a', 2.5);
    line(w, sx + 6, sy, sx + 6, sy + 4, '#3a2a1a', 1.5);
    line(w, sx + 18, sy, sx + 18, sy + 4, '#3a2a1a', 1.5);
    rrect(w, sx + 2, sy + 4, 20, 16, 2, '#e8dcc0');
    w.strokeStyle = '#5a3a22';
    w.lineWidth = 1.5;
    w.strokeRect(sx + 2, sy + 4, 20, 16);
    const cx = sx + 12,
      cy = sy + 12;
    if (b.sign === 'kettle') {
      ell(w, cx, cy + 2, 6, 4.5, '#3a3a40');
      line(w, cx + 5, cy, cx + 9, cy - 3, '#3a3a40', 2);
      glow(w, cx, cy - 5, 5, '255,170,80', 0.6);
    } else if (b.sign === 'lantern') {
      rrect(w, cx - 4, cy - 5, 8, 10, 2, '#ffd66b');
      line(w, cx, cy - 8, cx, cy - 5, '#3a2a1a', 1.5);
      glow(w, cx, cy, 10, '255,210,120', 0.7);
    } else if (b.sign === 'bottle') {
      rrect(w, cx - 4, cy - 2, 8, 8, 3, '#5ab07a');
      rrect(w, cx - 1.5, cy - 7, 3, 5, 1, '#5ab07a');
    } else if (b.sign === 'needle') {
      line(w, cx - 6, cy + 5, cx + 6, cy - 5, '#8a8f98', 1.6);
      w.strokeStyle = '#c04a7a';
      w.lineWidth = 1.4;
      w.beginPath();
      w.arc(cx + 2, cy, 4, 0, 5);
      w.stroke();
    } else if (b.sign === 'shield')
      poly(w, [cx - 6, cy - 6, cx + 6, cy - 6, cx + 6, cy, cx, cy + 6, cx - 6, cy], '#7a2a2a');
    else if (b.sign === 'coin') circ(w, cx, cy, 5, '#f2c14e');
    else if (b.sign === 'saw') {
      rrect(w, cx - 7, cy - 2, 14, 5, 1, '#a8a8b0');
      rrect(w, cx + 5, cy - 4, 4, 9, 1, '#6a4a30');
    }
  }
  if (b.lumber) {
    for (let i = 0; i < 4; i++) rrect(w, L - 46, y - 8 - i * 6, 40, 6, 2, i % 2 ? '#b08a5a' : '#c9a06a');
    for (let i = 0; i < 4; i++) circ(w, L - 44, y - 5 - i * 6, 2.4, '#8a6a45');
  }
}
/* the ground: plazas, lanes, gardens, fields, the pond's bank */
/* The street plan. The High Street is the main road, cobbled inside the palisade: gate, square, then north up
   Market Street to the market. Earth lanes leave it so that every front door has a way to it, and they join up
   into loops rather than stopping in the grass. Each lane is [width, points]; doorstep paths are short lanes. */
const VPLAZA = [
  [520, 905, 170, 112], // the square
  [600, 510, 170, 78], // the market
];
const VSTREET = [
  [566, 800],
  [558, 690],
  [578, 592],
]; // Market Street, cobbled like the High Street
const VLANES = [
  /* the North Road: out of the market, through the ridge gate to the Greenmarch (js/world/lands/north.js) */
  [
    24,
    [
      [575, 436],
      [576, 250],
      [575, 0],
    ],
  ],
  /* the West Road: from West Lane to the hill gate (js/world/lands/west.js) */
  [
    24,
    [
      [250, 906],
      [120, 910],
      [0, 912],
    ],
  ],
  /* the South Road: off the south loop, past the fields' corner to the scarp gate (js/world/lands/south.js) */
  [
    24,
    [
      [720, 1344],
      [756, 1450],
      [768, 1600],
      [770, 1800],
    ],
  ],
  /* Inn Row: west from the market past the inn and round to the barn, with the pond cottage off it */
  [
    24,
    [
      [440, 500],
      [350, 490],
      [270, 488],
      [205, 494],
      [186, 430],
      [150, 356],
      [106, 340],
    ],
  ],
  [
    18,
    [
      [205, 494],
      [202, 580],
      [130, 580],
      [130, 564],
    ],
  ],
  /* Bank Row: east from the market along the backs of the tavern to the cottages, then down to the gate */
  [
    22,
    [
      [766, 532],
      [808, 598],
      [860, 632],
      [1000, 634],
      [1080, 616],
      [1112, 606],
      [1160, 640],
      [1166, 760],
      [1160, 884],
    ],
  ],
  /* West Lane: the square to the pond's jetty, with Maren's path; a branch south to the cottages, the
     training yard's back fence and the graveyard gate */
  [
    24,
    [
      [356, 910],
      [250, 906],
      [178, 880],
      [134, 792],
    ],
  ],
  [
    18,
    [
      [330, 774],
      [336, 850],
      [358, 896],
    ],
  ],
  [
    20,
    [
      [250, 906],
      [250, 1000],
      [252, 1100],
      [180, 1100],
      [180, 1084],
    ],
  ],
  [
    20,
    [
      [252, 1100],
      [225, 1180],
      [178, 1262],
      [110, 1262],
      [110, 1244],
    ],
  ],
  [
    20,
    [
      [178, 1262],
      [152, 1330],
      [175, 1402],
    ],
  ],
  /* the south loop: the square down past the cottages and the workshop, round the house plot to the fields,
     and back up past the barracks to the High Street */
  [
    22,
    [
      [470, 1010],
      [448, 1100],
      [455, 1196],
      [600, 1196],
      [624, 1292],
      [660, 1344],
      [720, 1344],
      [820, 1300],
      [900, 1292],
      [1030, 1300],
      [1040, 1374],
    ],
  ],
  [
    18,
    [
      [600, 1196],
      [640, 1134],
    ],
  ],
  [
    18,
    [
      [900, 1292],
      [900, 1276],
    ],
  ],
  [
    20,
    [
      [451, 1160],
      [420, 1214],
      [394, 1248],
    ],
  ],
  [
    22,
    [
      [990, 920],
      [994, 1000],
      [1000, 1064],
      [1090, 1064],
      [1090, 1054],
    ],
  ],
  [
    22,
    [
      [1000, 1064],
      [1010, 1180],
      [1030, 1300],
    ],
  ],
  [
    18,
    [
      [1105, 1200],
      [1060, 1212],
      [1012, 1212],
    ],
  ],
  /* doorsteps onto the streets */
  [
    16,
    [
      [460, 408],
      [460, 470],
    ],
  ],
  [
    16,
    [
      [680, 408],
      [680, 446],
    ],
  ],
  [
    18,
    [
      [766, 512],
      [850, 490],
      [850, 476],
    ],
  ],
  [
    18,
    [
      [640, 782],
      [640, 830],
    ],
  ],
  [
    20,
    [
      [820, 834],
      [820, 886],
    ],
  ],
  [
    20,
    [
      [1010, 792],
      [1010, 888],
    ],
  ],
];
/* the High Street's run inside the palisade, as points along the main road */
const vHigh = () => {
  const p = [];
  for (let x = 680; x <= VX + 10; x += 20) p.push([x, roadY(x)]);
  return p;
};
const vPath = (w, pts) => {
  w.beginPath();
  w.moveTo(pts[0][0], pts[0][1]);
  for (const q of pts.slice(1)) w.lineTo(q[0], q[1]);
};
/* every walked surface as one path, for the snow to be cleared off (js/ui/winterfest.js) */
function villageWalks(w, k = 1) {
  w.lineCap = w.lineJoin = 'round';
  for (const [wd, pts] of VLANES) {
    vPath(w, pts);
    w.lineWidth = wd * k;
    w.stroke();
  }
  for (const pts of [VSTREET, vHigh()]) {
    vPath(w, pts);
    w.lineWidth = 38 * k;
    w.stroke();
  }
  for (const [cx, cy, rx, ry] of VPLAZA) {
    w.beginPath();
    w.ellipse(cx, cy, rx * (0.6 + 0.4 * k), ry * (0.6 + 0.4 * k), 0, 0, 6.283);
    w.fill();
  }
}
function paintVillageGround(w) {
  /* one stone for the square, the market and the cobbled streets, laid in the same tones */
  const sett = (x, y) =>
    rrect(w, x - 6, y - 4, rs(9, 14), rs(6, 9), 3, `hsl(38,${rs(10, 20)}%,${rs(48, 62)}%)`);
  const cobble = (cx, cy, rx, ry, n) => {
    ell(w, cx, cy, rx + 7, ry + 6, 'rgba(60,46,30,.28)');
    ell(w, cx, cy, rx + 3, ry + 3, '#7c715e');
    ell(w, cx, cy, rx, ry, '#978b73');
    for (let i = 0; i < n; i++) {
      const a = R() * 6.283,
        r = Math.sqrt(R());
      sett(cx + Math.cos(a) * r * (rx - 10), cy + Math.sin(a) * r * (ry - 8));
    }
    /* a ring of kerb stones */
    for (let a = 0; a < 6.283; a += 14 / ((rx + ry) / 2))
      rrect(
        w,
        cx + Math.cos(a) * (rx - 2) - 5,
        cy + Math.sin(a) * (ry - 2) - 3,
        10,
        6,
        2,
        `hsl(36,${rs(8, 14)}%,${rs(40, 48)}%)`
      );
  };
  const street = (pts, wd) => {
    w.lineCap = w.lineJoin = 'round';
    vPath(w, pts);
    w.strokeStyle = '#7c715e';
    w.lineWidth = wd + 6;
    w.stroke();
    vPath(w, pts);
    w.strokeStyle = '#978b73';
    w.lineWidth = wd;
    w.stroke();
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i],
        [bx, by] = pts[i + 1],
        L = Math.hypot(bx - ax, by - ay),
        nx = -(by - ay) / L,
        ny = (bx - ax) / L;
      for (let n = (L * wd) / 70; n > 0; n--) {
        const t = R(),
          o = rs(-wd / 2 + 6, wd / 2 - 6);
        sett(ax + (bx - ax) * t + nx * o, ay + (by - ay) * t + ny * o);
      }
    }
  };
  /* the lanes, in passes so that where two meet they merge instead of outlining each other */
  w.lineCap = w.lineJoin = 'round';
  for (const [k, col] of [
    [12, 'rgba(70,52,30,.16)'],
    [4, '#8a7050'],
    [0, '#9c8259'],
    [-9, '#aa9066'],
  ])
    for (const [wd, pts] of VLANES) {
      vPath(w, pts);
      w.strokeStyle = col;
      w.lineWidth = Math.max(4, wd + k);
      w.stroke();
    }
  for (const [wd, pts] of VLANES)
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i],
        [bx, by] = pts[i + 1],
        L = Math.hypot(bx - ax, by - ay);
      for (let n = L / 9; n > 0; n--) {
        const t = R();
        circ(
          w,
          ax + (bx - ax) * t + rs(-wd / 2.6, wd / 2.6),
          ay + (by - ay) * t + rs(-wd / 2.6, wd / 2.6),
          rs(0.8, 2),
          R() < 0.5 ? 'rgba(80,62,40,.45)' : 'rgba(230,210,170,.3)'
        );
      }
    }
  street(vHigh(), 36);
  street(VSTREET, 30);
  cobble(...VPLAZA[0], 420);
  cobble(...VPLAZA[1], 260);
  /* the fields and the training sand */
  ell(w, 330, 1310, 140, 78, 'rgba(70,52,30,.16)');
  ell(w, 330, 1310, 135, 74, '#9c8259');
  ell(w, 330, 1310, 124, 65, '#b49a6e');
  for (let i = 0; i < 160; i++)
    circ(
      w,
      330 + rs(-115, 115),
      1310 + rs(-55, 55),
      rs(1, 2.5),
      R() < 0.6 ? 'rgba(120,92,58,.4)' : 'rgba(235,215,175,.35)'
    );
  rrect(w, 880, 1380, 290, 190, 8, '#6a5a34');
  for (let r = 0; r < 7; r++)
    for (let x = 896; x < 1160; x += 14) {
      ell(w, x, 1400 + r * 26, 6, 3, '#5a4a2a');
      ell(w, x, 1396 + r * 26, 5, 4, r % 3 === 0 ? '#e8c050' : r % 2 ? '#7fbf5a' : '#5ab04a');
    }
  ell(w, 175, 1455, 98, 56, '#4a6a3a'); // the graveyard's grass
  /* the house plot's garden */
  rrect(w, 818, 1160, 164, 112, 6, '#5e8a40');
  for (let i = 0; i < 30; i++)
    circ(w, 830 + R() * 140, 1250 + R() * 16, 2, ['#f4e58a', '#f0a0b8', '#ffffff'][i % 3]);
  /* the pond */
  ell(w, 170, 690, 96, 58, '#6b5a3c');
  const pg = w.createLinearGradient(0, 640, 0, 740);
  pg.addColorStop(0, '#4c93ba');
  pg.addColorStop(1, '#2a5a80');
  ell(w, 170, 690, 88, 51, pg);
  for (let i = 0; i < 3; i++) {
    w.strokeStyle = 'rgba(255,255,255,.25)';
    w.lineWidth = 2;
    w.beginPath();
    w.ellipse(150 + i * 24, 676 + i * 12, 16, 4, 0, 3.4, 6);
    w.stroke();
  }
  for (let i = 0; i < 14; i++) {
    const a = rs(2.4, 4),
      x = 170 + Math.cos(a) * 90,
      y = 690 + Math.sin(a) * 54;
    line(w, x, y, x + rs(-3, 3), y - rs(10, 18), '#4f7a2a', 2);
  }
  rrect(w, 108, 738, 30, 10, 2, '#8a6a45');
  ell(w, 155, 282, 70, 30, '#9a8a5a'); // the paddock's trampled ground
}
/* the props: buildings, fences, stalls, the well, lamps, the palisade and (after the siege) the defences */
function paintVillageProps(w, M) {
  const items = [
    ...HOUSES.map(h => h.o),
    ...Object.entries(VB)
      .filter(([k]) => k !== 'home' || (pl && pl.home && pl.home.own))
      .map(e => e[1]),
  ];
  /* garden fences round the plot (always), the paddock, the graveyard wall */
  const fence = (x0, y0, x1, y1, gap) => {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 18));
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        x = x0 + (x1 - x0) * t,
        y = y0 + (y1 - y0) * t;
      if (gap && Math.hypot(x - gap[0], y - gap[1]) < 22) continue;
      rrect(w, x - 2, y - 14, 4, 15, 1, '#6a4a30');
      if (i < n && !(gap && Math.hypot(x + (x1 - x0) / n - gap[0], y + (y1 - y0) / n - gap[1]) < 22))
        line(w, x, y - 9, x + (x1 - x0) / n, y + (y1 - y0) / n - 9, '#8a6a45', 2.4);
    }
  };
  fence(818, 1160, 982, 1160);
  fence(818, 1160, 818, 1272);
  fence(982, 1160, 982, 1272);
  fence(818, 1272, 982, 1272, [900, 1272]);
  fence(160, 250, 320, 250);
  fence(160, 322, 320, 322, [178, 322]);
  fence(320, 250, 320, 322);
  fence(80, 1400, 270, 1400, [175, 1400]);
  for (const [x0, y0, x1, y1] of [
    [80, 1400, 80, 1510],
    [270, 1400, 270, 1510],
  ])
    fence(x0, y0, x1, y1);
  /* the plot before you buy it: foundation stones and a sign */
  if (!(pl && pl.home && pl.home.own)) {
    for (let i = 0; i < 6; i++) rrect(w, 846 + i * 22, 1222, 18, 10, 3, '#8a8a92');
    rrect(w, 846, 1176, 10, 46, 2, '#8a8a92');
    rrect(w, 944, 1176, 10, 46, 2, '#8a8a92');
  }
  /* market stalls in the market square, the notice board, the well, benches, barrels */
  for (const [x, c] of [
    [540, '#c0503a'],
    [620, '#3a7ac0'],
    [700, '#5a9a4a'],
  ]) {
    rrect(w, x - 26, 556, 52, 18, 2, '#6a4a2a');
    for (let i = 0; i < 4; i++) rrect(w, x - 28 + i * 14, 542, 14, 12, 0, i % 2 ? c : '#efe6d0');
    for (let i = 0; i < 3; i++) circ(w, x - 14 + i * 14, 562, 4, ['#ff8a3a', '#7fd06a', '#ffd86b'][i]);
  }
  rrect(w, 638, 938, 40, 18, 2, '#6a4a2a'); // Tobb's stall
  for (let i = 0; i < 3; i++) rrect(w, 636 + i * 15, 926, 13, 12, 0, i % 2 ? '#c9a030' : '#efe6d0');
  rrect(w, 380, 866, 30, 22, 2, '#8a6a45'); // notice board
  for (let i = 0; i < 3; i++) rrect(w, 383 + i * 9, 870, 7, 8, 1, '#efe6d0');
  line(w, 384, 888, 384, 902, '#5a3d22', 3);
  line(w, 406, 888, 406, 902, '#5a3d22', 3);
  ell(w, 524, 895, 26, 12, 'rgba(0,0,0,.3)');
  ell(w, 520, 888, 24, 14, '#7a7468');
  ell(w, 520, 886, 17, 9, '#22303a');
  line(w, 500, 886, 500, 849, '#5a3d22', 4);
  line(w, 540, 886, 540, 849, '#5a3d22', 4);
  poly(w, [492, 851, 548, 851, 532, 835, 508, 835], '#9a3f2f');
  for (const [x, y] of [
    [430, 960],
    [610, 980],
  ]) {
    rrect(w, x - 16, y - 6, 32, 6, 2, '#8a6a45');
    line(w, x - 12, y, x - 12, y + 6, '#5a3d22', 2);
    line(w, x + 12, y, x + 12, y + 6, '#5a3d22', 2);
  }
  for (const [x, y] of [
    [384, 452],
    [880, 862],
    [1130, 820],
    [210, 1020],
  ]) {
    rrect(w, x - 7, y - 16, 14, 16, 4, '#7a5a3a');
    line(w, x - 7, y - 11, x + 7, y - 11, '#3a2a1a', 1.5);
  }
  /* the graves */
  for (let i = 0; i < GRAVES.length; i++) {
    const x = 120 + i * 36,
      y = 1440 + (i % 2) * 28;
    ell(w, x + 4, y + 2, 9, 3, 'rgba(0,0,0,.3)');
    rrect(w, x - 7, y - 18, 14, 20, 5, '#8a8a92');
    rrect(w, x - 7, y - 18, 5, 20, 3, '#a8a8b0');
  }
  /* the scarecrow and the training yard fence */
  line(w, 1150, 1500, 1150, 1460, '#6a4a30', 3);
  line(w, 1138, 1472, 1162, 1472, '#6a4a30', 3);
  circ(w, 1150, 1454, 6, '#d8b860');
  ell(w, 1150, 1448, 9, 3, '#5a3a22');
  for (let a = 0; a < 6.28; a += 0.35) {
    if (a > 4.95 && a < 5.45) continue; // the yard opens toward the square
    rrect(w, 330 + Math.cos(a) * 138 - 2, 1310 + Math.sin(a) * 78 - 12, 5, 14, 1, '#6a4a30');
  }
  /* buildings, nearest the top first so the ones in front overlap them */
  items.sort((a, b) => a.y - b.y);
  for (const b of items) bld(w, b);
  /* the stable's ponies and hay */
  sprite(w, 'pony', 200, 300, 1, 0, 1, 0);
  sprite(w, 'pony', 270, 288, -1, 0, 1, 0);
  rrect(w, 170, 262, 30, 14, 2, '#7a5a3a');
  ell(w, 185, 264, 14, 4, '#c9b060');
  /* street lamps */
  for (const [x, y] of TOWN_LIGHTS) {
    line(w, x, y, x, y - 30, '#3a3530', 3);
    glow(w, x, y - 34, 16, '255,210,120', 0.55);
    circ(w, x, y - 34, 3.5, '#ffe2a0');
  }
  for (const [x, y] of VTREES) tree(w, x, y, 1.05);
  /* the palisade: wooden stakes, or after the siege a stone wall with towers */
  const sec = secured();
  for (let y = 240; y < 1600; y += 26) {
    if (y > GATE[0] - 14 && y < GATE[1] + 4) continue;
    if (sec) {
      rrect(w, VX - 8, y - 22, 16, 26, 2, R() < 0.5 ? '#8a8478' : '#9a9488');
      line(w, VX - 8, y - 9, VX + 8, y - 9, 'rgba(0,0,0,.2)', 1);
    } else {
      rrect(w, VX - 3, y - 14, 6, 16, 1, '#6a4a30');
      poly(w, [VX - 3, y - 14, VX + 3, y - 14, VX, y - 20], '#6a4a30');
      if (y + 26 < 1600 && !(y + 26 > GATE[0] - 14 && y + 26 < GATE[1] + 4))
        line(w, VX, y - 9, VX, y + 17, '#8a6a45', 2.4);
    }
  }
  if (!sec) {
    for (const gy of [GATE[0] - 6, GATE[1] + 4]) {
      rrect(w, VX - 6, gy - 34, 12, 36, 2, '#5a3d22');
      glow(w, VX, gy - 40, 14, '255,180,90', 0.5);
    }
    line(w, VX - 8, GATE[1] - 44, VX - 8, GATE[1] - 90, '#5a3d22', 3);
    poly(w, [VX - 8, GATE[1] - 90, VX + 14, GATE[1] - 84, VX - 8, GATE[1] - 76], '#3a6a7a');
  } else {
    /* towers by the gate, an arch over it, barricades outside and a lookout on the north field */
    for (const ty of [GATE[0], GATE[1] + 36]) {
      rrect(w, VX - 18, ty - 92, 36, 92, 2, '#8a8478');
      for (let r = 0; r < 7; r++) line(w, VX - 18, ty - r * 13, VX + 18, ty - r * 13, 'rgba(0,0,0,.18)', 1);
      for (let cx = VX - 20; cx < VX + 18; cx += 12) rrect(w, cx, ty - 104, 8, 12, 1, '#9a9488');
      rrect(w, VX - 5, ty - 70, 10, 14, 2, '#2a2420');
      glow(w, VX, ty - 110, 20, '255,170,80', 0.7);
      circ(w, VX, ty - 110, 4, '#ffd27a');
    }
    rrect(w, VX - 14, GATE[0] - 30, 28, 12, 2, '#7a7468');
    w.strokeStyle = '#5a5448';
    w.lineWidth = 2;
    for (let gx = VX - 10; gx <= VX + 10; gx += 5) line(w, gx, GATE[0] - 18, gx, GATE[0] - 8, '#3a3430', 2);
    poly(w, [VX + 8, GATE[0] - 92, VX + 34, GATE[0] - 86, VX + 8, GATE[0] - 78], '#3a6a7a');
    for (const by of [GATE[0] - 12, GATE[1] + 12])
      for (let i = 0; i < 4; i++) {
        const bx = 1278 + i * 11;
        line(w, bx - 8, by - 10, bx + 8, by + 4, '#6a4a30', 3);
        line(w, bx + 8, by - 10, bx - 8, by + 4, '#6a4a30', 3);
      }
    rrect(w, 1140, 300, 20, 84, 2, '#6a4a30');
    line(w, 1140, 384, 1128, 384, '#5a3d22', 3);
    line(w, 1160, 384, 1172, 384, '#5a3d22', 3);
    rrect(w, 1128, 288, 44, 14, 2, '#8a6a45');
    poly(w, [1124, 290, 1176, 290, 1164, 266, 1136, 266], '#7e3124');
    glow(w, 1150, 282, 18, '255,190,100', 0.6);
  }
}
/* After the siege the Watch fortify every road out of the village, not only the east gate: a pair of stone towers
   either side of the North, West and South roads, stake barricades off the road, a brazier, and a guard. The West
   Road's, where the Cinderbound came in, is the heaviest. Each is [x, y, the road's axis]. */
const watchPosts = () => [
  [NGATE, 122, 'y'],
  [92, WGATE, 'x'],
  [SGATE, 1738, 'y'],
];
const WP_GAP = 58; // each tower stands this far either side of the road's middle
function prepWatchposts(M) {
  if (!secured()) return;
  for (const [x, y, ax] of watchPosts())
    for (const s of [-1, 1])
      M.sol.c.push(ax === 'y' ? [x + s * WP_GAP, y - 6, 19] : [x, y + s * WP_GAP - 6, 19]);
}
function paintWatchposts(w) {
  if (!secured()) return;
  S = 4242;
  const tower = (tx, ty) => {
    ell(w, tx + 10, ty + 2, 26, 8, 'rgba(0,0,0,.3)');
    rrect(w, tx - 18, ty - 92, 36, 92, 2, '#8a8478');
    for (let r = 0; r < 7; r++) line(w, tx - 18, ty - r * 13, tx + 18, ty - r * 13, 'rgba(0,0,0,.18)', 1);
    for (let cx = tx - 20; cx < tx + 18; cx += 12) rrect(w, cx, ty - 104, 8, 12, 1, '#9a9488');
    rrect(w, tx - 5, ty - 70, 10, 14, 2, '#2a2420');
    glow(w, tx, ty - 110, 20, '255,170,80', 0.7);
    circ(w, tx, ty - 110, 4, '#ffd27a');
    poly(w, [tx + 6, ty - 104, tx + 30, ty - 98, tx + 6, ty - 92], '#3a6a7a');
    line(w, tx + 6, ty - 92, tx + 6, ty - 120, '#3a2a1a', 2);
  };
  const stakes = (x, y) => {
    line(w, x - 9, y - 10, x + 9, y + 4, '#6a4a30', 3);
    line(w, x + 9, y - 10, x - 9, y + 4, '#6a4a30', 3);
    line(w, x - 12, y - 3, x + 12, y - 3, '#5a3d22', 2.5);
  };
  for (const [x, y, ax] of watchPosts()) {
    /* stake barricades off the road either side, then the towers, then a brazier */
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const o = WP_GAP + 34 + i * 22;
        if (ax === 'y') stakes(x + s * o, y + 10 + (i % 2) * 4);
        else stakes(x + 10 + (i % 2) * 4, y + s * o);
      }
    for (const s of [-1, 1]) ax === 'y' ? tower(x + s * WP_GAP, y) : tower(x, y + s * WP_GAP);
    const bx = ax === 'y' ? x + WP_GAP + 30 : x + 34,
      by = ax === 'y' ? y + 34 : y + WP_GAP + 34;
    for (const lx of [-6, 0, 6]) line(w, bx + lx, by, bx + lx * 0.6, by - 16, '#2a2422', 2);
    ell(w, bx, by - 18, 10, 4, '#3a3230');
    ell(w, bx, by - 19, 8, 3, '#ff7a3a');
    glow(w, bx, by - 24, 26, '255,150,70', 0.6);
  }
}
/* the village has changed (the siege ended, the house was bought): rebuild its walls and repaint it */
function villageRefresh() {
  const M = MAPS.over;
  M.navC = null;
  M.prep(M);
  bucketSol(M);
  buildNav(M);
  M.wc = M.mm = null;
  vilState = vilKey();
  if (MAP === M) {
    buildMap(M);
    wc = M.wc;
    mmBase = M.mm;
  }
}
