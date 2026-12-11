/* ---------- Paints the indoor places in Hearthmoor: the Lucky Lantern tavern and the hero's house.
   Both are a back wall with a plank floor in front of it; furniture is solid (M.sol).
   The house is painted from pl.home.deco, so homeRepaint() redraws it whenever the hero redecorates. ---------- */

/* shared: the back wall, side walls, plank floor and the doorway at the bottom */
function roomShell(w, M, o) {
  const [fx, fy, fw, fh] = M.isl.r[0],
    top = fy - (o.wallH || 130),
    door = o.door || M.w / 2;
  w.fillStyle = '#140d08';
  w.fillRect(0, 0, M.w, M.h);
  /* back wall */
  w.fillStyle = o.wall || '#6a4a30';
  w.fillRect(fx, top, fw, fy - top);
  if (o.paper) o.paper(w, fx, top, fw, fy - top);
  w.fillStyle = 'rgba(0,0,0,.22)';
  w.fillRect(fx, fy - 34, fw, 34); // wainscot
  line(w, fx, fy - 34, fx + fw, fy - 34, 'rgba(255,230,190,.18)', 2);
  line(w, fx, top + 6, fx + fw, top + 6, '#2a1a10', 10); // ceiling beam
  for (let x = fx + 60; x < fx + fw - 20; x += 180) line(w, x, top, x, fy - 34, 'rgba(40,24,12,.55)', 8);
  /* floor */
  w.fillStyle = o.floor || '#7a5534';
  w.fillRect(fx, fy, fw, fh);
  S = 4040 + M.w;
  for (let y = fy + 26; y < fy + fh; y += 26) {
    line(w, fx, y, fx + fw, y, 'rgba(0,0,0,.22)', 1.5);
    for (let x = fx + R() * 140; x < fx + fw; x += 120 + R() * 120)
      line(w, x, y - 26, x, y, 'rgba(0,0,0,.18)', 1.2);
  }
  for (let i = 0; i < 60; i++) {
    w.fillStyle = `rgba(255,220,170,${0.03 + R() * 0.04})`;
    w.fillRect(fx + R() * fw, fy + R() * fh, 30 + R() * 60, 2);
  }
  /* the floor meets the back wall in shadow */
  const g = w.createLinearGradient(0, fy, 0, fy + 40);
  g.addColorStop(0, 'rgba(0,0,0,.4)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  w.fillStyle = g;
  w.fillRect(fx, fy, fw, 40);
  /* side and front walls */
  w.fillStyle = '#2e1e12';
  w.fillRect(fx - 26, top, 26, fy + fh - top + 26);
  w.fillRect(fx + fw, top, 26, fy + fh - top + 26);
  w.fillRect(fx - 26, fy + fh, door - 46 - (fx - 26), 26);
  w.fillRect(door + 46, fy + fh, fx + fw + 26 - door - 46, 26);
  line(w, fx, top, fx, fy + fh, 'rgba(255,220,170,.12)', 2);
  line(w, fx + fw, top, fx + fw, fy + fh, 'rgba(0,0,0,.4)', 2);
  /* daylight through the open door */
  w.fillStyle = '#3a2a1a';
  w.fillRect(door - 46, fy + fh, 92, 26);
  glow(w, door, fy + fh, 70, '255,230,170', 0.25);
}
function roomWindow(w, x, y, ww = 56, hh = 50) {
  rrect(w, x - ww / 2 - 5, y - 5, ww + 10, hh + 10, 4, '#3a2414');
  const g = w.createLinearGradient(0, y, 0, y + hh);
  g.addColorStop(0, '#9fd0f0');
  g.addColorStop(1, '#d8ecf8');
  w.fillStyle = g;
  w.fillRect(x - ww / 2, y, ww, hh);
  line(w, x, y, x, y + hh, '#3a2414', 3);
  line(w, x - ww / 2, y + hh / 2, x + ww / 2, y + hh / 2, '#3a2414', 3);
  rrect(w, x - ww / 2 - 8, y + hh + 3, ww + 16, 6, 2, '#5a3a22');
}
function hearth(w, x, y, kind) {
  /* y: where the hearth meets the floor */
  const big = kind === 'grand' ? 1.15 : 1;
  rrect(w, x - 62 * big, y - 104 * big, 124 * big, 104 * big, 6, kind === 'stove' ? '#3a3a3e' : '#7a746c');
  if (kind !== 'stove')
    for (let r = 0; r < 6; r++)
      for (let c = 0; c < 5; c++)
        rrect(
          w,
          x - 60 * big + c * 24 * big + (r % 2) * 12,
          y - 102 * big + r * 17 * big,
          22 * big,
          15 * big,
          2,
          `rgba(${r % 2 ? '0,0,0' : '255,255,255'},.07)`
        );
  rrect(w, x - 36 * big, y - 62 * big, 72 * big, 62 * big, 30, '#1a0e08');
  glow(w, x, y - 18, 70 * big, '255,140,50', 0.7);
  for (const [dx, h, c] of [
    [-12, 26, '#ff7a2a'],
    [4, 34, '#ffb040'],
    [16, 22, '#ff8a3a'],
    [-2, 18, '#ffe08a'],
  ])
    poly(w, [x + dx - 8, y - 6, x + dx + 8, y - 6, x + dx, y - 6 - h * big], c);
  line(w, x - 22, y - 4, x + 22, y - 6, '#4a2a14', 5);
  if (kind === 'grand') {
    rrect(w, x - 76, y - 136, 152, 14, 3, '#5a3a22');
    for (const dx of [-56, 56]) {
      rrect(w, dx + x - 4, y - 154, 8, 18, 2, '#efe6d0');
      glow(w, dx + x, y - 158, 14, '255,220,140', 0.7);
    }
  }
}
function lantern(w, x, y) {
  line(w, x, y - 40, x, y - 12, '#2a1a10', 2);
  glow(w, x, y, 46, '255,200,110', 0.5);
  rrect(w, x - 7, y - 12, 14, 18, 3, '#3a2a1a');
  rrect(w, x - 5, y - 9, 10, 12, 2, '#ffd890');
}
function roundTable(w, x, y, r, top = '#8a5a32') {
  ell(w, x, y + 6, r + 4, (r + 4) * 0.45, 'rgba(0,0,0,.35)');
  rrect(w, x - 4, y - 10, 8, 16, 2, '#4a2e18');
  ell(w, x, y - 12, r, r * 0.5, '#5a3a20');
  ell(w, x, y - 15, r, r * 0.5, top);
  ell(w, x - r * 0.3, y - 17, r * 0.4, r * 0.15, 'rgba(255,255,255,.1)');
}
function stool(w, x, y) {
  ell(w, x, y + 2, 9, 4, 'rgba(0,0,0,.3)');
  line(w, x - 5, y, x - 5, y - 12, '#4a2e18', 3);
  line(w, x + 5, y, x + 5, y - 12, '#4a2e18', 3);
  ell(w, x, y - 13, 10, 5, '#7a5030');
}
function bottles(w, x, y, n) {
  for (let i = 0; i < n; i++) {
    const c = ['#3a7a4a', '#8a3a2a', '#c9a040', '#4a5a9a', '#6a3a6a'][i % 5],
      bx = x + i * 13;
    rrect(w, bx, y - 18, 9, 18, 3, c);
    rrect(w, bx + 3, y - 24, 3, 7, 1, c);
    line(w, bx + 2, y - 15, bx + 2, y - 5, 'rgba(255,255,255,.3)', 1.5);
  }
}

/* ---------- the Lucky Lantern ---------- */
function prepTavern(M) {
  M.sol = {
    c: [
      [120, 282, 16],
      [480, 282, 16],
      [255, 530, 26],
      [490, 482, 26],
      [600, 462, 20],
      [140, 432, 18],
      [878, 412, 18],
    ],
    r: [
      [170, 350, 280, 28],
      [578, 238, 124, 22],
      [748, 528, 46, 30],
      [900, 360, 30, 100],
    ],
    e: [],
  };
  M.lights = [];
}
function buildTavern(w, M) {
  roomShell(w, M, { wall: '#7a5636', floor: '#6e4a2c', door: 500 });
  /* shelves of bottles behind the bar */
  for (const y of [170, 212]) {
    rrect(w, 166, y, 290, 6, 2, '#4a2e18');
    bottles(w, 176, y, 21);
  }
  rrect(w, 220, 128, 180, 28, 4, '#3a2414');
  w.font = '700 16px Cinzel,serif';
  w.textAlign = 'center';
  w.fillStyle = '#f2c14e';
  w.fillText('THE LUCKY LANTERN', 310, 148);
  /* the bar: a long counter with a brass rail, barrels at each end */
  rrect(w, 166, 340, 288, 44, 4, '#4a2e18');
  rrect(w, 166, 336, 288, 14, 4, '#9a6a3a');
  line(w, 170, 372, 450, 372, '#c9a040', 2.5);
  for (const x of [200, 260, 320, 380, 430]) {
    rrect(w, x - 5, 326, 10, 12, 2, '#e8dcc0'); // mugs
    rrect(w, x - 4, 324, 8, 4, 1, '#fff8e0');
  }
  for (const [x, y] of [
    [120, 282],
    [480, 282],
  ]) {
    ell(w, x, y + 14, 18, 7, 'rgba(0,0,0,.3)');
    rrect(w, x - 16, y - 22, 32, 38, 8, '#6a4424');
    for (const dy of [-14, 4]) line(w, x - 16, y + dy, x + 16, y + dy, '#3a3a3a', 2.5);
    circ(w, x, y - 4, 3, '#2a1a10');
  }
  for (const x of [210, 290, 370]) stool(w, x, 404);
  /* the hearth, with a rug in front */
  hearth(w, 640, 252, 'stone');
  rrect(w, 580, 268, 120, 60, 10, '#8a2a2a');
  rrect(w, 588, 276, 104, 44, 8, '#a83a32');
  M.lights.push([640, 230, 160]);
  /* windows */
  roomWindow(w, 520, 120, 50, 54);
  roomWindow(w, 770, 120, 50, 54);
  /* the dartboard, with a throw line chalked on the floor */
  circ(w, 846, 170, 34, '#2a1a10');
  for (const [r, c] of [
    [30, '#e8dcc0'],
    [24, '#2a2a2a'],
    [18, '#e8dcc0'],
    [12, '#2a2a2a'],
    [6, '#c03a2a'],
    [2.5, '#3a9a4a'],
  ])
    circ(w, 846, 170, r, c);
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    line(w, 846, 170, 846 + Math.cos(a) * 30, 170 + Math.sin(a) * 30, 'rgba(160,40,30,.45)', 1);
  }
  line(w, 770, 372, 900, 372, 'rgba(255,255,255,.55)', 3);
  /* tables: knucklebones, cards, the arm-wrestling block, and a couple for the regulars */
  roundTable(w, 255, 545, 26);
  for (const [dx, dy] of [
    [-6, -18],
    [5, -14],
    [12, -20],
  ])
    rrect(w, 255 + dx - 3, 545 + dy - 3, 6, 6, 1, '#f4ecd8');
  stool(w, 300, 560);
  roundTable(w, 490, 497, 26, '#2f5a4a');
  for (const dx of [-12, -3, 6]) rrect(w, 490 + dx, 476, 8, 11, 1, '#f4ecd8');
  stool(w, 540, 508);
  rrect(w, 746, 518, 50, 40, 4, '#5a3a20');
  rrect(w, 746, 514, 50, 12, 4, '#8a5a32');
  for (const dx of [10, 40]) circ(w, 746 + dx, 520, 4, '#c9a040');
  stool(w, 815, 548);
  roundTable(w, 600, 477, 20);
  rrect(w, 595, 452, 8, 10, 2, '#e8dcc0');
  roundTable(w, 140, 447, 18);
  stool(w, 175, 456);
  /* Rook's corner booth */
  rrect(w, 898, 350, 34, 112, 6, '#5a2a2a');
  rrect(w, 898, 350, 10, 112, 4, '#7a3a3a');
  roundTable(w, 878, 427, 18, '#4a3a2a');
  rrect(w, 868, 404, 22, 14, 2, '#efe6d0');
  /* hanging lanterns */
  for (const [x, y] of [
    [200, 260],
    [420, 300],
    [660, 380],
    [820, 300],
    [300, 470],
    [520, 560],
    [760, 470],
  ]) {
    lantern(w, x, y);
    M.lights.push([x, y, 110]);
  }
  /* a rug by the door */
  rrect(w, 440, 600, 120, 70, 10, '#6a3a5a');
  rrect(w, 450, 610, 100, 50, 8, '#8a4a6a');
  w.textAlign = 'left';
}

/* ---------- the hero's house ---------- */
/* what goes where; each slot has a default (free) and pieces bought from Mags (gold) or Gus (tavern tokens) */
const FURN = {
  wall: {
    n: 'Walls',
    def: 'plain',
    o: {
      plain: ['Bare plaster', 0],
      stripe: ['Striped paper', 300],
      floral: ['Floral paper', 500],
      panel: ['Oak panelling', 700],
      stone: ['Dressed stone', 900],
      lucky: ['Lucky Lantern green', 0, 40],
    },
  },
  rug: {
    n: 'Rug',
    def: 'none',
    o: {
      none: ['No rug', 0],
      rag: ['Rag rug', 150],
      red: ['Red wool rug', 400],
      blue: ['Blue wool rug', 400],
      fur: ['Bear-skin rug', 900],
      clover: ['Four-leaf rug', 0, 20],
    },
  },
  bed: {
    n: 'Bed',
    def: 'straw',
    o: {
      straw: ['Straw pallet', 0],
      cot: ['Pine cot', 300],
      oak: ['Oak bed', 900],
      four: ['Four-poster bed', 2500],
    },
  },
  table: {
    n: 'Table',
    def: 'none',
    o: {
      none: ['No table', 0],
      plank: ['Plank table', 200],
      oak: ['Oak table', 700],
      banquet: ['Banquet table', 1800],
      dice: ['Knucklebones table', 0, 30],
    },
  },
  hearth: {
    n: 'Hearth',
    def: 'stove',
    o: { stove: ['Iron stove', 0], stone: ['Stone hearth', 600], grand: ['Grand fireplace', 2000] },
  },
  hang: {
    n: 'Wall hangings',
    def: 'none',
    o: {
      none: ['Nothing', 0],
      map: ['Map of the lands', 250],
      banner: ['Hearthmoor banner', 400],
      tapestry: ['Hunting tapestry', 600],
      painting: ['Oil painting', 900],
      darts: ['Dartboard', 0, 25],
    },
  },
  plant: {
    n: 'Plants',
    def: 'none',
    o: {
      none: ['None', 0],
      fern: ['Potted ferns', 120],
      bloom: ['Flower pots', 300],
      lemon: ['Lemon trees', 450],
    },
  },
  light: {
    n: 'Lights',
    def: 'candles',
    o: {
      candles: ['Candles', 0],
      lantern: ['Hanging lanterns', 200],
      chandelier: ['Chandelier', 1500],
      lucky: ['Lucky lanterns', 0, 35],
    },
  },
};
const k_wall = k =>
  ({
    plain: '#d8c8a8',
    stripe: '#b8806a',
    floral: '#e8dcc4',
    panel: '#6a4424',
    stone: '#8a847a',
    lucky: '#2f5a4a',
  })[k] || '#d8c8a8';
const decoOf = slot => (pl && pl.home && pl.home.deco && pl.home.deco[slot]) || FURN[slot].def;
/* the trophy wall: one keepsake per great foe beaten (flags from FLAG in js/game/combat.js) */
const TROPHIES = [
  ['crypt', 'The Gravewarden', 'bell'],
  ['grim', 'Grimmaw', 'crown'],
  ['vein', 'The Vein Mother', 'crystal'],
  ['gullet', 'The Gullet', 'tooth'],
  ['roc', 'The Storm Roc', 'feather'],
  ['maren', 'Maren, the Ember Unbound', 'ember'],
  ['pyrrhax', 'Pyrrhax', 'horn'],
  ['star', 'The Hollow Heart', 'star'],
];
function prepHome(M) {
  M.sol = {
    c: [],
    r: [
      [140, 238, 80, 26], // wardrobe
      [662, 250, 112, 62], // bed
      [290, 392, 62, 24], // desk
      [384, 238, 134, 18], // trophy shelf
      [518, 238, 134, 22], // hearth
    ],
    e: [],
  };
  const t = decoOf('table');
  if (t !== 'none') M.sol.r.push(t === 'banquet' ? [500, 470, 180, 40] : [540, 470, 100, 36]);
  for (const x of decoOf('plant') === 'none' ? [] : [128, 772]) M.sol.c.push([x, 600, 16]);
  M.lights = [];
}
function homeWall(w, x, y, ww, hh) {
  const k = decoOf('wall');
  if (k === 'stripe')
    for (let i = x; i < x + ww; i += 22) {
      w.fillStyle = 'rgba(255,240,210,.12)';
      w.fillRect(i, y, 11, hh);
    }
  else if (k === 'floral') {
    S = 77;
    for (let i = 0; i < 90; i++) {
      const fx = x + R() * ww,
        fy = y + 14 + R() * (hh - 50);
      circ(w, fx, fy, 3, ['#e8a0b0', '#f0d890', '#c0d8f0'][i % 3]);
      circ(w, fx, fy, 1.2, '#7a5a3a');
    }
  } else if (k === 'panel') {
    w.fillStyle = '#6a4424';
    w.fillRect(x, y, ww, hh);
    for (let i = x + 10; i < x + ww - 40; i += 70) rrect(w, i, y + 20, 60, hh - 60, 4, 'rgba(0,0,0,.15)');
  } else if (k === 'stone') {
    w.fillStyle = '#8a847a';
    w.fillRect(x, y, ww, hh);
    for (let r = 0; r * 22 < hh; r++)
      for (let c = 0; c * 44 < ww; c++)
        rrect(
          w,
          x + c * 44 + (r % 2) * 22,
          y + r * 22,
          42,
          20,
          3,
          `rgba(${(r + c) % 3 ? '0,0,0' : '255,255,255'},.08)`
        );
  } else if (k === 'lucky') {
    w.fillStyle = '#2f5a4a';
    w.fillRect(x, y, ww, hh);
    for (let i = x + 30; i < x + ww; i += 80) {
      glow(w, i, y + 50, 18, '255,210,120', 0.35);
      circ(w, i, y + 50, 4, '#f2c14e');
    }
  }
}
function buildHome(w, M) {
  const wall = decoOf('wall');
  roomShell(w, M, {
    wall: {
      plain: '#d8c8a8',
      stripe: '#b8806a',
      floral: '#e8dcc4',
      panel: '#6a4424',
      stone: '#8a847a',
      lucky: '#2f5a4a',
    }[wall],
    floor: '#8a6440',
    door: 450,
    wallH: 130,
    paper: homeWall,
  });
  roomWindow(w, 250, 128);
  /* the hearth */
  const hk = decoOf('hearth');
  hearth(w, 585, 252, hk);
  M.lights.push([585, 230, hk === 'grand' ? 180 : 130]);
  /* wall hangings, left of the trophies */
  const hg = decoOf('hang');
  if (hg === 'map') {
    rrect(w, 290, 120, 90, 64, 3, '#e8d8b0');
    for (const [a, b, c, d] of [
      [300, 140, 340, 150],
      [330, 160, 370, 140],
      [310, 170, 350, 172],
    ])
      line(w, a, b, c, d, '#8a6a4a', 2);
    circ(w, 345, 150, 4, '#c04a3a');
  } else if (hg === 'banner') {
    poly(w, [305, 110, 365, 110, 365, 190, 335, 176, 305, 190], '#2f5ea8');
    circ(w, 335, 140, 12, '#f2c14e');
  } else if (hg === 'tapestry') {
    rrect(w, 286, 108, 98, 88, 2, '#7a2a3a');
    rrect(w, 292, 114, 86, 76, 2, '#a84a4a');
    poly(w, [300, 180, 330, 140, 350, 164, 370, 150, 372, 182], '#3a6a3a');
    circ(w, 360, 126, 8, '#f2d890');
  } else if (hg === 'painting') {
    rrect(w, 290, 112, 92, 74, 3, '#c9a040');
    w.fillStyle = '#7ab0d8';
    w.fillRect(297, 119, 78, 60);
    poly(w, [297, 179, 330, 140, 360, 165, 375, 150, 375, 179], '#4a7a4a');
    circ(w, 355, 132, 7, '#fff0b0');
  } else if (hg === 'wreath') {
    circ(w, 336, 150, 30, '#2a6a3a');
    circ(w, 336, 150, 18, k_wall(wall));
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 6.28;
      ell(w, 336 + Math.cos(a) * 24, 150 + Math.sin(a) * 24, 7, 4, '#3a8a4a');
    }
    for (let i = 0; i < 6; i++) circ(w, 336 + Math.cos(i) * 24, 150 + Math.sin(i) * 24, 3, '#c0302a');
    poly(w, [326, 176, 336, 168, 346, 176, 340, 186, 332, 186], '#c0302a');
  } else if (hg === 'darts') {
    for (const [r, c] of [
      [30, '#2a1a10'],
      [26, '#e8dcc0'],
      [18, '#2a2a2a'],
      [10, '#e8dcc0'],
      [4, '#c03a2a'],
    ])
      circ(w, 336, 152, r, c);
  }
  /* the trophy shelf: a keepsake for each great foe beaten */
  rrect(w, 384, 222, 134, 20, 3, '#5a3a22');
  rrect(w, 384, 170, 134, 8, 2, '#5a3a22');
  TROPHIES.forEach(([f, , k], i) => {
    const x = 400 + (i % 4) * 34,
      y = i < 4 ? 220 : 168;
    if (!(pl && pl.fl && pl.fl[f])) {
      rrect(w, x - 6, y - 4, 12, 4, 1, 'rgba(0,0,0,.25)');
      return;
    }
    if (k === 'bell') {
      poly(w, [x - 8, y - 2, x + 8, y - 2, x + 5, y - 16, x - 5, y - 16], '#a8a8b0');
      circ(w, x, y - 1, 2, '#5a5a62');
    } else if (k === 'crown')
      poly(
        w,
        [x - 9, y, x + 9, y, x + 10, y - 12, x + 4, y - 6, x, y - 14, x - 4, y - 6, x - 10, y - 12],
        '#6a6a5a'
      );
    else if (k === 'crystal') {
      poly(w, [x, y - 20, x + 7, y - 6, x, y, x - 7, y - 6], '#9fe8ff');
      glow(w, x, y - 10, 12, '150,230,255', 0.5);
    } else if (k === 'tooth') poly(w, [x - 5, y, x + 5, y, x + 1, y - 20], '#f4ecd8');
    else if (k === 'feather') {
      line(w, x - 4, y, x + 6, y - 22, '#e8e0f0', 4);
      line(w, x - 4, y, x + 6, y - 22, '#8a8ab0', 1);
    } else if (k === 'ember') {
      circ(w, x, y - 8, 7, '#ff8a3d');
      glow(w, x, y - 8, 16, '255,140,60', 0.7);
    } else if (k === 'horn') {
      w.strokeStyle = '#3a2a22';
      w.lineWidth = 5;
      w.beginPath();
      w.moveTo(x - 6, y);
      w.quadraticCurveTo(x + 8, y - 6, x + 4, y - 20);
      w.stroke();
    } else if (k === 'star') {
      const pts = [];
      for (let j = 0; j < 10; j++) {
        const a = -Math.PI / 2 + (j * Math.PI) / 5,
          r = j % 2 ? 4 : 10;
        pts.push(x + Math.cos(a) * r, y - 10 + Math.sin(a) * r);
      }
      poly(w, pts, '#fff3c0');
      glow(w, x, y - 10, 16, '255,240,180', 0.6);
    }
  });
  /* the wardrobe */
  rrect(w, 140, 168, 80, 96, 4, '#5a3a22');
  rrect(w, 146, 174, 33, 84, 3, '#7a5030');
  rrect(w, 181, 174, 33, 84, 3, '#7a5030');
  circ(w, 176, 216, 2.5, '#c9a040');
  circ(w, 184, 216, 2.5, '#c9a040');
  /* the bed */
  const bk = decoOf('bed'),
    bc = { straw: '#c9a860', cot: '#a07040', oak: '#6a4424', four: '#4a2a18' }[bk];
  ell(w, 718, 318, 62, 10, 'rgba(0,0,0,.3)');
  if (bk === 'four')
    for (const x of [664, 772]) {
      rrect(w, x - 4, 170, 8, 146, 2, bc);
      rrect(w, 660, 166, 116, 10, 3, bc);
    }
  if (bk !== 'straw') rrect(w, 662, 236, 112, 22, 4, bc); // headboard
  rrect(w, 664, 256, 108, 56, 6, bk === 'straw' ? '#b89850' : bc);
  rrect(w, 668, 254, 100, 50, 6, bk === 'straw' ? '#d8c088' : '#e8e0d0');
  rrect(w, 674, 258, 36, 18, 6, '#ffffff');
  rrect(
    w,
    668,
    280,
    100,
    28,
    6,
    bk === 'four' ? '#8a2a3a' : bk === 'oak' ? '#3a5a8a' : bk === 'cot' ? '#6a8a5a' : '#c9b070'
  );
  /* the writing desk where you plan the decorating */
  rrect(w, 288, 380, 66, 34, 3, '#5a3a22');
  rrect(w, 288, 376, 66, 10, 3, '#8a5a32');
  rrect(w, 300, 366, 20, 12, 1, '#efe6d0');
  line(w, 330, 362, 338, 376, '#3a3a3a', 1.5);
  /* the rug */
  const rg = decoOf('rug'),
    rx = 450,
    ry = 500;
  if (rg === 'fur') {
    ell(w, rx, ry, 110, 50, '#6a4a2a');
    ell(w, rx, ry, 100, 42, '#8a6a42');
    for (const [dx, dy] of [
      [-110, -30],
      [110, -30],
      [-110, 30],
      [110, 30],
    ])
      ell(w, rx + dx * 0.95, ry + dy, 18, 10, '#6a4a2a');
    ell(w, rx + 120, ry, 22, 16, '#6a4a2a');
  } else if (rg === 'clover') {
    for (const [dx, dy] of [
      [-30, -16],
      [30, -16],
      [-30, 16],
      [30, 16],
    ])
      ell(w, rx + dx, ry + dy, 44, 28, '#3a9a5a');
    circ(w, rx, ry, 12, '#f2c14e');
  } else if (rg !== 'none') {
    const c = { rag: ['#8a6a5a', '#b09080'], red: ['#7a2a2a', '#a83a32'], blue: ['#2a3a6a', '#3a5a9a'] }[rg];
    rrect(w, rx - 120, ry - 50, 240, 100, 12, c[0]);
    rrect(w, rx - 108, ry - 40, 216, 80, 10, c[1]);
    rrect(w, rx - 80, ry - 22, 160, 44, 8, c[0]);
  }
  /* the table */
  const tk = decoOf('table');
  if (tk !== 'none') {
    const ban = tk === 'banquet',
      x0 = ban ? 500 : 540,
      tw = ban ? 180 : 100,
      tc = { plank: '#9a7448', oak: '#6a4424', banquet: '#5a3418', dice: '#2f5a4a' }[tk];
    ell(w, x0 + tw / 2, 506, tw / 2 + 6, 10, 'rgba(0,0,0,.3)');
    rrect(w, x0, 468, tw, 38, 4, tc);
    rrect(w, x0, 462, tw, 12, 4, tk === 'dice' ? '#3a7a5a' : 'rgba(255,255,255,.12)');
    for (const x of [x0 + 6, x0 + tw - 12]) rrect(w, x, 500, 6, 14, 1, '#3a2414');
    if (tk === 'dice') for (const dx of [20, 34, 48]) rrect(w, x0 + dx, 474, 7, 7, 1, '#f4ecd8');
    else if (ban) for (const dx of [30, 80, 130]) ell(w, x0 + dx, 476, 12, 5, '#e8e0d0');
    else rrect(w, x0 + tw / 2 - 6, 468, 12, 10, 2, '#e8dcc0');
    for (const dx of ban ? [20, 90, 160] : [20, 80]) stool(w, x0 + dx, 532);
  }
  /* plants in the front corners */
  const pk = decoOf('plant');
  if (pk !== 'none')
    for (const x of [128, 772]) {
      rrect(w, x - 14, 588, 28, 26, 4, '#a0563c');
      if (pk === 'fern')
        for (let i = -3; i <= 3; i++) line(w, x, 590, x + i * 7, 560 - Math.abs(i) * 2, '#3a8a3a', 3);
      else if (pk === 'bloom') {
        ell(w, x, 578, 16, 12, '#3a7a3a');
        for (const [dx, dy, c] of [
          [-8, -6, '#ff8ab0'],
          [6, -10, '#ffe08a'],
          [2, 2, '#c9a6ff'],
        ])
          circ(w, x + dx, 578 + dy, 4, c);
      } else {
        line(w, x, 590, x, 540, '#6a4a2a', 4);
        circ(w, x, 530, 22, '#3a7a3a');
        for (const [dx, dy] of [
          [-10, -4],
          [8, 6],
          [4, -12],
        ])
          circ(w, x + dx, 530 + dy, 4, '#f0e050');
      }
    }
  /* lights */
  const lk = decoOf('light');
  if (lk === 'candles')
    for (const [x, y] of [
      [300, 362],
      [712, 230],
    ]) {
      rrect(w, x - 2, y - 10, 4, 10, 1, '#efe6d0');
      glow(w, x, y - 13, 16, '255,220,140', 0.7);
    }
  else if (lk === 'lantern' || lk === 'lucky')
    for (const [x, y] of [
      [250, 320],
      [450, 340],
      [660, 360],
    ]) {
      lantern(w, x, y);
      if (lk === 'lucky') glow(w, x, y, 30, '120,255,160', 0.3);
    }
  else if (lk === 'festive') {
    const cols = ['#ff5a4a', '#f2c14e', '#5ac06a', '#4aa0e0', '#ffffff'];
    w.strokeStyle = 'rgba(40,30,20,.6)';
    w.lineWidth = 1;
    w.beginPath();
    w.moveTo(96, 128);
    for (let x = 96; x <= 804; x += 59) w.quadraticCurveTo(x + 30, 146, x + 59, 128);
    w.stroke();
    for (let x = 100, c = 0; x < 804; x += 15, c++) {
      const y = 128 + 14 * Math.sin((((x - 96) % 59) / 59) * Math.PI);
      circ(w, x, y + 2, 2.6, cols[c % 5]);
      glow(w, x, y + 2, 8, '255,230,180', 0.35);
    }
  } else if (lk === 'chandelier') {
    line(w, 450, 330, 450, 390, '#2a1a10', 2);
    ell(w, 450, 400, 62, 13, '#c9a040');
    ell(w, 450, 396, 52, 9, '#a07a20');
    for (let i = 0; i < 7; i++) {
      const x = 450 + Math.cos((i / 7) * 6.28) * 52,
        y = 396 + Math.sin((i / 7) * 6.28) * 9;
      rrect(w, x - 2, y - 12, 4, 10, 1, '#efe6d0');
      glow(w, x, y - 15, 22, '255,220,140', 0.7);
    }
  }
  /* the front garden path, seen through the door */
  w.textAlign = 'left';
}
/* redraw the house after a change of furniture */
function homeRepaint() {
  const M = MAPS.home;
  M.prep(M);
  bucketSol(M);
  M.navC = null;
  buildNav(M);
  buildMap(M);
  if (MAP === M) {
    wc = M.wc;
    mmBase = M.mm;
  }
}
