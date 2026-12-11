/* ---------- Character and creature sprites: villagers (folk), the generic sprite dispatcher, heads (HEAD), portraits, and the creature table (SPR2). ---------- */
function folk(c, p, b, lg) {
  const leg = '#2e2a26';
  if (!p.robe) {
    line(c, -4, -9, -4 + lg * 0.7, 0, leg, 4);
    line(c, 4, -9, 4 - lg * 0.7, 0, leg, 4);
    poly(c, [-8, -8, 8, -8, 7, -27 + b, -7, -27 + b], p.b);
    poly(c, [0, -27 + b, 7, -27 + b, 8, -8, 2, -8], 'rgba(0,0,0,.18)');
  } else {
    poly(c, [-10, -1, 10, -1, 6, -27 + b, -6, -27 + b], p.b);
    poly(c, [0, -27 + b, 6, -27 + b, 10, -1, 3, -1], 'rgba(0,0,0,.18)');
  }
  if (p.ap) poly(c, [-5, -22 + b, 6, -22 + b, 7, -7 + b, -6, -7 + b], p.ap);
  /* Mirenhalt's long coats, fur at the collar and hem; the Market Guard's tabard with the Crown's heron */
  if (p.coat) {
    poly(c, [-9, -2 + b * 0.3, 9, -2 + b * 0.3, 7, -27 + b, -7, -27 + b], p.coat);
    poly(c, [0, -27 + b, 7, -27 + b, 9, -2 + b * 0.3, 2, -2 + b * 0.3], 'rgba(0,0,0,.2)');
    line(c, -9, -3 + b * 0.3, 9, -3 + b * 0.3, '#d8ccb8', 3);
    line(c, -6, -26 + b, 6, -26 + b, '#d8ccb8', 3.5);
  }
  if (p.tab) {
    poly(c, [-6, -26 + b, 6, -26 + b, 6, -6 + b, -6, -6 + b], p.tab);
    line(c, -2, -14 + b, 1, -20 + b, '#e8e4da', 1.6);
    line(c, 1, -20 + b, 0, -11 + b, '#e8e4da', 1.4);
  }
  if (p.bound) {
    line(c, -8, -18 + b, 8, -18 + b, '#c9a060', 2.2);
    line(c, -8, -14 + b, 8, -14 + b, '#c9a060', 2.2);
  }
  line(c, -6, -15 + b, 6, -15 + b, 'rgba(0,0,0,.35)', 2);
  ell(c, -4, -30 + b, 3.5, 6, p.h);
  circ(c, 0, -31 + b, 6.5, p.s);
  ell(c, -1, -35 + b, 7, 3.5, p.h);
  if (p.beard) poly(c, [-2, -30 + b, 7, -30 + b, 3, -21 + b], p.bc || p.h);
  circ(c, 3.5, -32 + b, 1.1, '#222');
  if (p.scarf) {
    ell(c, 0, -25 + b, 7.5, 3, p.scarf);
    line(c, -4, -24 + b, -7, -14 + b, p.scarf, 3);
  }
  const hat = p.hat;
  if (hat === 'helm') {
    ell(c, 0, -35 + b, 8, 5.5, '#b8c0cc');
    line(c, -2, -40 + b, -10, -44 + b, '#d94a3a', 3);
  } else if (hat === 'straw') {
    ell(c, 0, -36 + b, 13, 3.5, '#e0c070');
    ell(c, 0, -38.5 + b, 6.5, 4, '#d0b060');
  } else if (hat === 'rain') {
    ell(c, 0, -36 + b, 11, 3, '#c9a030');
    ell(c, 0, -38.5 + b, 6.5, 4, '#d9b040');
  } else if (hat === 'miner') {
    ell(c, 0, -36 + b, 8.5, 4.5, '#c9a030');
    rrect(c, 2, -42 + b, 5, 4, 1, '#eee');
    glow(c, 5, -40 + b, 9, '255,230,150', 0.6);
  } else if (hat === 'kerchief') ell(c, 0, -35.5 + b, 7.5, 4, p.k || '#c04a4a');
  else if (hat === 'feathercap') {
    ell(c, 0, -36 + b, 8, 3.5, '#3a2a5a');
    line(c, -4, -37 + b, -12, -46 + b, '#f2c14e', 2.4);
  } else if (hat === 'feather') line(c, -3, -36 + b, -7, -49 + b, '#ffffff', 2.6);
  else if (hat === 'fur') {
    ell(c, 0, -37 + b, 8.5, 5.5, '#6a5444');
    ell(c, -1, -39 + b, 6, 3, '#8a7060');
    ell(c, 0, -34 + b, 9, 2.5, '#d8ccb8');
  } else if (hat === 'kettle') {
    /* the Market Guard's kettle helm: a wide brim against the sleet */
    ell(c, 0, -35 + b, 13, 3.2, '#8a9098');
    ell(c, 0, -38 + b, 7.5, 5, '#a8b0b8');
    line(c, -4, -41 + b, 4, -41 + b, 'rgba(255,255,255,.5)', 1.2);
  } else if (hat === 'wrap') {
    /* a Sevari head-wrap */
    ell(c, 0, -36.5 + b, 8.5, 5.5, p.k || '#2a5a9a');
    line(c, -7, -38 + b, 7, -35 + b, 'rgba(0,0,0,.2)', 1.5);
    line(c, -6, -34 + b, -9, -27 + b, p.k || '#2a5a9a', 2.5);
    circ(c, 4, -40 + b, 1.6, '#e8c050');
  } else if (hat === 'coif') ell(c, 0, -35.5 + b, 7.8, 5, '#ece8de');
  else if (hat === 'tricorn') {
    poly(c, [-11, -35 + b, 11, -35 + b, 7, -41 + b, 0, -38 + b, -7, -41 + b], '#1f1f24');
    line(c, -10, -35 + b, 10, -35 + b, '#c9a050', 1.2);
  } else if (hat === 'cap') ell(c, 0, -36 + b, 7.5, 3.5, '#5a4a3a');
  else if (hat === 'peddler') {
    ell(c, 0, -36 + b, 12, 3.5, '#5a2a6a');
    poly(c, [-6, -37 + b, 6, -37 + b, 3, -46 + b, -3, -46 + b], '#6a3a8a');
    circ(c, 0, -47 + b, 2.5, '#ffd86b');
  }
  const pr = p.prop;
  if (pr === 'hammer') {
    line(c, 9, -12 + b, 15, -25 + b, '#6b4a2a', 2.5);
    rrect(c, 11, -30 + b, 10, 6, 1, '#8a8f98');
  } else if (pr === 'basket') {
    ell(c, 10, -12 + b, 6.5, 4.5, '#b08a50');
    ell(c, 10, -15 + b, 5, 2, '#7fd06a');
  } else if (pr === 'rod') {
    line(c, 9, -14 + b, 26, -46 + b, '#8a6a45', 1.8);
    line(c, 26, -46 + b, 29, -20 + b, 'rgba(255,255,255,.6)', 0.8);
  } else if (pr === 'spear') {
    line(c, 10, 0, 12, -46 + b, '#6b4a2a', 2.2);
    poly(c, [12, -53 + b, 15, -45 + b, 9, -45 + b], '#d6dde8');
  } else if (pr === 'lute') {
    ell(c, 7, -15 + b, 6.5, 5, '#b07a3a');
    circ(c, 7, -15 + b, 1.5, '#3a2410');
    line(c, 10, -18 + b, 18, -28 + b, '#6b4a2a', 2);
  } else if (pr === 'pick') {
    line(c, 9, -12 + b, 13, -31 + b, '#6b4a2a', 2.2);
    c.strokeStyle = '#8a8f98';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(6, -30 + b);
    c.quadraticCurveTo(13, -35 + b, 20, -28 + b);
    c.stroke();
  } else if (pr === 'staff') {
    line(c, 11, 0, 13, -42 + b, '#d8d0c0', 2.2);
    glow(c, 13, -44 + b, 9, '230,240,255', 0.6);
    circ(c, 13, -44 + b, 2.5, '#fff');
  } else if (pr === 'cane') line(c, 10, 0, 11, -18 + b, '#6b4a2a', 2);
  else if (pr === 'broom') {
    line(c, 10, 0, 14, -32 + b, '#8a6a45', 2);
    poly(c, [5, 1, 15, 1, 12, -8], '#c9a060');
  } else if (pr === 'scroll') {
    rrect(c, 6, -20 + b, 12, 8, 2, '#efe6d0');
    line(c, 8, -16 + b, 16, -16 + b, '#8a6a45', 1);
  } else if (pr === 'rope') {
    c.strokeStyle = '#c9a060';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(10, -14 + b, 5, 0, 6.3);
    c.stroke();
  } else if (pr === 'sword') line(c, 9, -12 + b, 13, -36 + b, '#d6dde8', 2.8);
  else if (pr === 'pack') {
    rrect(c, -17, -34 + b, 12, 26, 4, '#7a5a3a');
    circ(c, -11, -36 + b, 4, '#c0503a');
    circ(c, -15, -30 + b, 3, '#3a7ac0');
    circ(c, -8, -28 + b, 3, '#ffd86b');
    line(c, 10, 0, 12, -30 + b, '#8a6a45', 2);
    circ(c, 12, -31 + b, 3, '#ffd86b');
  } else if (pr === 'bow') {
    c.strokeStyle = '#8a5a2a';
    c.lineWidth = 2.4;
    c.beginPath();
    c.arc(4, -24 + b, 16, -1.2, 1.2);
    c.stroke();
    line(
      c,
      4 + 16 * Math.cos(-1.2),
      -24 + b + 16 * Math.sin(-1.2),
      4 + 16 * Math.cos(1.2),
      -24 + b + 16 * Math.sin(1.2),
      '#e8e0d0',
      1
    );
    rrect(c, -14, -36 + b, 6, 20, 2, '#6a4424');
    for (const dx of [-13, -11]) line(c, dx, -36 + b, dx, -41 + b, '#e0533d', 1.5);
  } else if (pr === 'halberd') {
    line(c, 11, 2, 13, -52 + b, '#5a3a22', 2.2);
    poly(c, [13, -58 + b, 15, -50 + b, 11, -50 + b], '#c8d0d8');
    poly(c, [13, -50 + b, 21, -48 + b, 21, -42 + b, 13, -45 + b], '#a8b0b8');
  } else if (pr === 'ledger') {
    rrect(c, 5, -21 + b, 11, 13, 1, '#4a2a1a');
    line(c, 6, -18 + b, 15, -18 + b, '#e8dcc0', 1);
    line(c, 6, -15 + b, 13, -15 + b, '#e8dcc0', 1);
  } else if (pr === 'whip') {
    line(c, 9, -14 + b, 13, -30 + b, '#5a3a22', 2);
    c.strokeStyle = '#3a2a1a';
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(13, -30 + b);
    c.quadraticCurveTo(26, -36 + b, 22, -14 + b);
    c.stroke();
  } else if (pr === 'satchel') {
    line(c, -8, -38 + b, 8, -18 + b, '#5a3a22', 2);
    rrect(c, 4, -22 + b, 14, 12, 3, '#8a6a45');
    line(c, 8, -16 + b, 14, -16 + b, '#c04a4a', 2);
    line(c, 11, -19 + b, 11, -13 + b, '#c04a4a', 2);
  }
}
/* Each gathering node drawn as the thing it is, in the land it grows in (Saga 2's materials keep the plain drawing):
   meadow flowers and mossy copper in Thornwood, ember-belled ashbloom and charred iron in the Ashen Hollow, glowing
   caps and crystal-studded rock in the Glimmerdeep, red-budded moss and rusty bog iron in the Greenmarch, silver
   sage and lichened cairnsilver in the hills, thistles and a still-hot star-iron lump in the burnt south. */
const NODE_LOOK = {
  Sunpetal(c) {
    ell(c, 2, 0, 13, 4, 'rgba(0,0,0,.22)');
    for (const [x, h] of [
      [-8, 9],
      [-3, 13],
      [3, 11],
      [8, 8],
    ])
      line(c, x, 0, x + 1, -h, '#4f8a3a', 2);
    for (const [x, y] of [
      [-7, -15],
      [6, -17],
      [0, -22],
    ]) {
      for (let i = 0; i < 6; i++)
        ell(c, x + Math.cos(i * 1.047) * 3.4, y + Math.sin(i * 1.047) * 3, 2.4, 1.6, '#ffe24a');
      circ(c, x, y, 1.8, '#e08a1a');
    }
  },
  Ashbloom(c, o, t) {
    ell(c, 2, 0, 12, 4, 'rgba(0,0,0,.3)');
    line(c, 0, 0, -2, -20, '#6a6460', 2);
    line(c, -1, -10, 7, -16, '#6a6460', 1.6);
    for (const [x, y, r] of [
      [-8, -5, 5],
      [7, -6, 5],
      [-5, -13, 4],
    ])
      ell(c, x, y, r, r * 0.45, '#8a8278');
    for (const [x, y] of [
      [-2, -21],
      [7, -17],
      [-6, -15],
    ]) {
      poly(c, [x - 3, y, x + 3, y, x + 2, y + 5, x - 2, y + 5], '#ff7a2a');
      circ(c, x, y + 5, 1, '#ffd08a');
    }
    glow(c, 0, -16, 14, '255,120,50', 0.25 + 0.1 * Math.sin(t * 3));
  },
  Glowcap(c, o, t) {
    ell(c, 2, 0, 14, 4, 'rgba(0,0,0,.3)');
    glow(c, 0, -10, 18, '120,200,255', 0.35 + 0.1 * Math.sin(t * 2));
    for (const [x, h, r] of [
      [-7, 8, 5],
      [5, 12, 6.5],
      [0, 5, 3.5],
      [10, 6, 3.5],
    ]) {
      rrect(c, x - 1.5, -h, 3, h, 1, '#d8e8e8');
      ell(c, x, -h, r, r * 0.6, '#5ab8e8');
      ell(c, x - r * 0.3, -h - r * 0.2, r * 0.4, r * 0.2, '#c8f0ff');
    }
  },
  Heartmoss(c) {
    ell(c, 2, 0, 15, 5, 'rgba(0,0,0,.25)');
    ell(c, 0, -6, 15, 8, '#3e6a2c');
    ell(c, -4, -9, 9, 5, '#4e8034');
    ell(c, 5, -8, 7, 4, '#5a8a3a');
    for (let i = 0; i < 9; i++) circ(c, -11 + i * 2.8, -6 + Math.sin(i * 1.9) * 3, 1, '#7aa04a');
    for (const [x, y] of [
      [-5, -13],
      [4, -12],
      [0, -15],
    ]) {
      line(c, x, y + 3, x, y, '#5a8a3a', 1);
      circ(c, x, y, 2.2, '#d0405a');
    }
  },
  Moorsage(c) {
    ell(c, 2, 0, 13, 4, 'rgba(0,0,0,.22)');
    for (const [x, a] of [
      [-6, -0.35],
      [-2, -0.1],
      [3, 0.15],
      [7, 0.4],
    ]) {
      const tx = x + Math.sin(a) * 18,
        ty = -18 + Math.abs(a) * 4;
      line(c, x, 0, tx, ty, '#7a8a6a', 1.8);
      for (let i = 1; i < 4; i++) ell(c, x + (tx - x) * i * 0.25, ty * i * 0.25, 3, 1.4, '#a8b8a0');
      for (let i = 0; i < 3; i++) circ(c, tx + Math.sin(a) * i * 2, ty - i * 2.4, 1.7, '#9a6ab8');
    }
  },
  Ashthistle(c) {
    ell(c, 2, 0, 12, 4, 'rgba(0,0,0,.3)');
    line(c, 0, 0, 0, -16, '#7a7468', 2);
    line(c, 0, -8, 7, -14, '#7a7468', 1.6);
    for (const [x, y] of [
      [-7, -4],
      [7, -5],
      [-4, -10],
      [4, -9],
    ])
      poly(c, [x - 6, y, x, y - 2, x + 6, y, x, y + 1.5], '#8a8476');
    for (const [x, y] of [
      [0, -18],
      [7, -16],
    ]) {
      ell(c, x, y + 2, 3.2, 3, '#6a7060');
      for (let i = 0; i < 7; i++) line(c, x, y, x + (i - 3) * 1.4, y - 5, '#e0502a', 1.4);
    }
  },
  'Copper Ore'(c) {
    ell(c, 4, 0, 16, 5, 'rgba(0,0,0,.3)');
    ell(c, 0, -8, 15, 10, '#6e5a48');
    ell(c, -4, -11, 9, 6, '#86705a');
    ell(c, 6, -14, 6, 3, '#4e7a3a'); // moss on top
    for (const [px, py, r] of [
      [-6, -8, 2.6],
      [3, -11, 2],
      [8, -6, 2.6],
      [-1, -4, 1.8],
    ]) {
      circ(c, px, py, r, '#d08a50');
      circ(c, px + 1, py + 0.5, r * 0.6, '#5aa88a'); // green patina
    }
  },
  'Ashen Iron'(c) {
    ell(c, 4, 0, 16, 5, 'rgba(0,0,0,.35)');
    poly(c, [-14, 0, -12, -10, -4, -16, 6, -15, 13, -8, 14, 0], '#3a3436');
    poly(c, [-12, -10, -4, -16, 6, -15, 2, -10, -6, -8], '#4e4648');
    c.strokeStyle = '#c0642a';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(-9, -3);
    c.lineTo(-3, -9);
    c.lineTo(4, -7);
    c.lineTo(9, -12);
    c.stroke();
    for (let i = 0; i < 6; i++) circ(c, -10 + i * 4, -13 + (i % 2) * 3, 0.9, 'rgba(200,196,190,.7)'); // ash on it
  },
  Glimmersteel(c, o, t) {
    ell(c, 4, 0, 16, 5, 'rgba(0,0,0,.3)');
    ell(c, 0, -8, 15, 10, '#4e4c58');
    ell(c, -4, -11, 9, 6, '#666474');
    for (const [x, y, h, a] of [
      [-6, -10, 9, -0.3],
      [4, -13, 11, 0.2],
      [9, -6, 7, 0.5],
    ]) {
      const tx = x + Math.sin(a) * h,
        ty = y - h;
      poly(c, [x - 2.4, y, tx, ty, x + 2.4, y], '#a8d8f0');
      line(c, x, y, tx, ty, '#e8f8ff', 0.8);
    }
    glow(c, 2, -14, 14, '160,220,255', 0.25 + 0.15 * Math.max(0, Math.sin(t * 2.5)));
  },
  'Bog Iron'(c) {
    ell(c, 0, -2, 18, 7, '#3a3024'); // the mud
    ell(c, -6, -2, 7, 3, '#2a3a34'); // standing water in it
    ell(c, -7, -3, 3, 1, 'rgba(200,230,220,.3)');
    for (const [x, y, r] of [
      [3, -5, 5],
      [9, -3, 4],
      [-1, -7, 3.5],
      [12, -8, 3],
    ]) {
      ell(c, x, y, r, r * 0.75, '#8a4a22');
      ell(c, x - r * 0.3, y - r * 0.3, r * 0.45, r * 0.3, '#c0703a');
    }
    for (let i = 0; i < 3; i++) line(c, -14 + i * 3, -2, -15 + i * 3, -14 + i * 2, '#5a7a3a', 1.4);
  },
  Cairnsilver(c) {
    ell(c, 4, 0, 16, 5, 'rgba(0,0,0,.3)');
    poly(c, [-14, 0, -11, -14, -2, -19, 9, -16, 14, -6, 13, 0], '#8e8e8a');
    poly(c, [-11, -14, -2, -19, 9, -16, 3, -13, -5, -12], '#a8a8a2');
    c.strokeStyle = '#e8eef4';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(-8, -3);
    c.lineTo(-4, -10);
    c.lineTo(3, -8);
    c.lineTo(7, -14);
    c.moveTo(2, -2);
    c.lineTo(8, -7);
    c.stroke();
    ell(c, 8, -11, 3, 1.4, 'rgba(200,200,150,.7)'); // lichen
    ell(c, -3, -17, 5, 1.6, 'rgba(244,248,252,.9)'); // a little snow
  },
  'Starfall Iron'(c, o, t) {
    ell(c, 2, -1, 18, 6, '#c8c4b8'); // glassed sand where it struck
    ell(c, 2, 0, 15, 4, 'rgba(0,0,0,.3)');
    ell(c, 0, -8, 13, 9, '#2a2628');
    ell(c, -3, -11, 7, 5, '#3e383a');
    for (const [x, y] of [
      [-6, -8],
      [5, -12],
      [7, -5],
      [-1, -4],
    ])
      circ(c, x, y, 1.6, '#1a1618'); // pitted
    const hot = 0.6 + 0.3 * Math.sin(t * 2);
    c.strokeStyle = `rgba(255,110,40,${hot.toFixed(2)})`;
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(-9, -6);
    c.lineTo(-2, -9);
    c.lineTo(4, -6);
    c.lineTo(10, -10);
    c.stroke();
    glow(c, 0, -8, 16, '255,110,40', 0.2 * hot);
  },
};
function sprite(c, k, x, y, f, ph, s, t, o) {
  c.save();
  c.translate(x, y);
  c.scale(f * s, s);
  const lg = Math.sin(ph) * 3,
    b = -Math.abs(Math.sin(ph)) * 1.4;
  const legs = col => {
    line(c, -4, -9, -4 + lg * 0.7, 0, col, 4);
    line(c, 4, -9, 4 - lg * 0.7, 0, col, 4);
  };
  if (k === 'folk' && o && o.pal) {
    const sc = o.pal.sc || 1;
    c.scale(sc, sc);
    folk(c, o.pal, b, lg);
  } else if (k === 'boar') {
    line(c, -9, -4, -9 + lg, 0, '#3b2416', 4);
    line(c, 9, -4, 9 - lg, 0, '#3b2416', 4);
    line(c, -4, -4, -4 - lg, 0, '#4a2e1c', 4);
    line(c, 5, -4, 5 + lg, 0, '#4a2e1c', 4);
    ell(c, 0, -11 + b, 16, 10, '#7a4b2e');
    ell(c, -2, -16 + b, 12, 5, '#5c3520');
    for (let i = -12; i < 8; i += 4) poly(c, [i, -19 + b, i + 2, -25 + b, i + 4, -19 + b], '#3d2414');
    ell(c, 14, -10 + b, 8, 7, '#6d4228');
    ell(c, 21, -8 + b, 4.5, 3.8, '#c48d6c');
    circ(c, 22.5, -8.5 + b, 0.9, '#3b2416');
    circ(c, 15, -13 + b, 1.6, '#111');
    poly(c, [10, -15 + b, 12, -21 + b, 15, -15 + b], '#4a2b1a');
    c.strokeStyle = '#f4ecd8';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(19, -6 + b);
    c.quadraticCurveTo(24, -6 + b, 23, -12 + b);
    c.stroke();
  } else if (k === 'wolf') {
    line(c, -9, -6, -9 + lg, 0, '#4b4d52', 3);
    line(c, 9, -6, 9 - lg, 0, '#4b4d52', 3);
    line(c, -5, -6, -5 - lg, 0, '#5b5d62', 3);
    line(c, 5, -6, 5 + lg, 0, '#5b5d62', 3);
    c.strokeStyle = '#5d6066';
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-13, -14 + b);
    c.quadraticCurveTo(-24, -14 + b, -26, -23 + b);
    c.stroke();
    ell(c, 0, -13 + b, 15, 7.5, '#6e7178');
    ell(c, 1, -10 + b, 11, 4, '#9a9ca2');
    ell(c, -4, -17 + b, 9, 3, '#5a5c62');
    ell(c, 14, -17 + b, 7, 6, '#74777e');
    poly(c, [17, -19 + b, 27, -14 + b, 17, -12 + b], '#7d8087');
    circ(c, 27, -14 + b, 1.7, '#111');
    poly(c, [10, -21 + b, 11, -29 + b, 14, -22 + b], '#5a5c62');
    poly(c, [14, -22 + b, 16, -30 + b, 18, -21 + b], '#5a5c62');
    circ(c, 16, -18 + b, 1.6, '#ffd34a');
  } else if (k === 'knight') {
    legs('#3a3f4a');
    ell(c, -8, -17 + b, 7.5, 9.5, '#2f5ea8');
    c.strokeStyle = '#d6dde8';
    c.lineWidth = 1.6;
    c.stroke();
    rrect(c, -8, -27 + b, 16, 19, 5, '#aeb8c6');
    poly(c, [-4, -26 + b, 4, -26 + b, 5, -9 + b, -5, -9 + b], '#2f5ea8');
    line(c, -6, -14 + b, 6, -14 + b, '#5a3d22', 2.5);
    circ(c, 0, -32 + b, 7.5, '#c9d3e0');
    ell(c, -2, -35 + b, 4, 2.5, 'rgba(255,255,255,.4)');
    c.fillStyle = '#1b1f26';
    c.fillRect(1, -34 + b, 7, 2.4);
    c.fillStyle = '#d94a3a';
    c.beginPath();
    c.moveTo(-1, -39 + b);
    c.quadraticCurveTo(-9, -46 + b, -14, -35 + b);
    c.quadraticCurveTo(-7, -39 + b, -1, -37 + b);
    c.fill();
    line(c, 9, -15 + b, 20, -37 + b, '#e8edf3', 3);
    line(c, 6, -18 + b, 12, -13 + b, '#d6a74a', 3);
  } else if (k === 'sorcerer') {
    poly(c, [-11, -1, 11, -1, 5, -27 + b, -5, -27 + b], '#5b3a9a');
    poly(c, [0, -27 + b, 5, -27 + b, 11, -1, 3, -1], 'rgba(0,0,0,.2)');
    poly(c, [-11, -1, 11, -1, 10, -5, -10, -5], '#c9a7ff');
    line(c, -5, -15 + b, 5, -15 + b, '#e2b04a', 2.5);
    circ(c, 0, -31 + b, 6, '#e8c39e');
    circ(c, 3, -32 + b, 1.1, '#222');
    ell(c, 0, -36 + b, 11, 3, '#3f2672');
    poly(c, [-7, -37 + b, 7, -37 + b, 2, -47 + b, -9, -54 + b], '#4a2d86');
    line(c, 12, 0, 14, -40 + b, '#7a5532', 2.6);
    glow(c, 14, -43 + b, 11, '255,170,90', 0.55 + 0.35 * Math.sin(t * 4));
    circ(c, 14, -43 + b, 3.4, '#ffe0a0');
  } else if (k === 'ranger') {
    legs('#3b2f22');
    rrect(c, -13, -31 + b, 5, 16, 2, '#6b4a2a');
    line(c, -11, -31 + b, -12, -36 + b, '#e0533d', 2);
    line(c, -9, -31 + b, -8, -36 + b, '#e0533d', 2);
    poly(c, [-9, -7, 9, -7, 7, -28 + b, -7, -28 + b], '#3d6b33');
    poly(c, [0, -28 + b, 7, -28 + b, 9, -7, 2, -7], 'rgba(0,0,0,.18)');
    line(c, -7, -15 + b, 7, -15 + b, '#6b4a2a', 2.5);
    circ(c, 0, -32 + b, 7.5, '#2c4f27');
    circ(c, 2.5, -31 + b, 4.4, '#e2b994');
    circ(c, 4, -32 + b, 1.1, '#222');
    poly(c, [-7, -34 + b, 0, -41 + b, -11, -38 + b], '#2c4f27');
    c.strokeStyle = '#8a5a2a';
    c.lineWidth = 2.6;
    c.beginPath();
    c.arc(8, -22 + b, 16, -1.25, 1.25);
    c.stroke();
    line(
      c,
      8 + 16 * Math.cos(1.25),
      -22 + b - 16 * Math.sin(1.25),
      8 + 16 * Math.cos(1.25),
      -22 + b + 16 * Math.sin(1.25),
      '#efe3c8',
      1
    );
  } else if (k === 'cleric') {
    legs('#5a4a3a');
    poly(c, [-11, -1, 11, -1, 5, -27 + b, -5, -27 + b], '#ece4d0');
    poly(c, [0, -27 + b, 5, -27 + b, 11, -1, 3, -1], 'rgba(0,0,0,.14)');
    poly(c, [-11, -1, 11, -1, 10, -5, -10, -5], '#d6a74a');
    poly(c, [-2.5, -26 + b, 2.5, -26 + b, 3, -5, -3, -5], '#d6a74a');
    circ(c, 0, -31 + b, 6.5, '#d9a982');
    ell(c, -1, -35 + b, 7, 3.5, '#7a4a2a');
    circ(c, 3, -32 + b, 1.1, '#222');
    line(c, 12, 0, 13, -36 + b, '#c9a24a', 2.6);
    glow(c, 13, -40 + b, 13, '255,225,140', 0.45 + 0.3 * Math.sin(t * 3));
    circ(c, 13, -40 + b, 4.5, '#ffe08a');
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047 + t;
      line(
        c,
        13 + Math.cos(a) * 6,
        -40 + b + Math.sin(a) * 6,
        13 + Math.cos(a) * 8.5,
        -40 + b + Math.sin(a) * 8.5,
        '#fff1c0',
        1.2
      );
    }
  } else if (k === 'rogue') {
    legs('#1e1c24');
    poly(c, [-8, -8, 8, -8, 7, -27 + b, -7, -27 + b], '#2c2a33');
    line(c, -6, -15 + b, 6, -15 + b, '#5a3d22', 2.5);
    poly(c, [-8, -26 + b, 8, -26 + b, 5, -21 + b, -5, -21 + b], '#8a2f3a');
    circ(c, 0, -32 + b, 7.5, '#1f1d26');
    circ(c, 2.5, -31 + b, 4.2, '#c99a7a');
    c.fillStyle = '#1a1414';
    c.fillRect(-1, -30 + b, 8, 3);
    circ(c, 4, -33 + b, 1.2, '#e8e0ff');
    poly(c, [-7, -34 + b, 0, -41 + b, -12, -37 + b], '#1f1d26');
    line(c, 9, -14 + b, 17, -21 + b, '#d6dbe4', 2.4);
    line(c, -8, -14 + b, -15, -9 + b, '#d6dbe4', 2.4);
  } else if (k === 'stormcaller') {
    legs('#2a2a32');
    ell(c, -3, -25 + b, 7, 11, '#e8eef5');
    poly(c, [-10, -1, 10, -1, 6, -27 + b, -6, -27 + b], '#2a4a6a');
    poly(c, [0, -27 + b, 6, -27 + b, 10, -1, 3, -1], 'rgba(0,0,0,.2)');
    poly(c, [-9, -27 + b, 9, -27 + b, 11, -19 + b, -11, -19 + b], '#5a7a9a');
    c.strokeStyle = '#9fe8ff';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(-9, -4);
    c.lineTo(-5, -8);
    c.lineTo(-1, -4);
    c.lineTo(3, -8);
    c.lineTo(7, -4);
    c.stroke();
    circ(c, 1, -31 + b, 6.3, '#c99a72');
    circ(c, 4, -32 + b, 1.1, '#222');
    line(c, 2, -29 + b, 4, -26 + b, '#4a8fd0', 1.5);
    line(c, 12, 0, 13, -38 + b, '#8a8f98', 2.6);
    line(c, 13, -38 + b, 9, -44 + b, '#8a8f98', 2);
    line(c, 13, -38 + b, 17, -44 + b, '#8a8f98', 2);
    glow(c, 13, -44 + b, 11, '160,220,255', 0.5 + 0.3 * Math.sin(t * 9));
    zig(c, 9, -44 + b, 17, -44 + b, '#dff6ff', 1.2, 3);
  } else if (k === 'bandit') {
    legs('#2a2420');
    poly(c, [-9, -7, 9, -7, 7, -27 + b, -7, -27 + b], '#3a302a');
    poly(c, [-9, -26 + b, 9, -26 + b, 6, -18 + b, -6, -18 + b], '#8a2f27');
    circ(c, 0, -32 + b, 7.5, '#8a2f27');
    circ(c, 2.5, -31 + b, 4.4, '#d9a982');
    c.fillStyle = '#1a1414';
    c.fillRect(-1, -30 + b, 8, 3.2);
    circ(c, 4, -33 + b, 1.1, '#111');
    line(c, 9, -14 + b, 17, -23 + b, '#c9ced6', 2.5);
    line(c, 7, -12 + b, 10, -15 + b, '#5a3d22', 3);
  } else if (k === 'ghoul') {
    line(c, -4, -8, -5 + lg, 0, '#6e7d66', 3);
    line(c, 4, -8, 5 - lg, 0, '#6e7d66', 3);
    ell(c, 0, -15 + b, 10, 11, '#4b5544');
    poly(c, [-10, -10 + b, 10, -10 + b, 8, -4, 4, -7, 0, -3, -4, -7, -8, -4], '#3a4236');
    line(c, -3, -18 + b, -8 - lg, -7 + b, '#86997b', 3);
    ell(c, 7, -24 + b, 7, 6, '#9bb08f');
    glow(c, 10, -25 + b, 6, '220,255,110', 0.5);
    circ(c, 10, -25 + b, 1.8, '#efff7a');
    line(c, 3, -18 + b, 14 + lg, -8 + b, '#9bb08f', 3);
    line(c, 14 + lg, -8 + b, 17 + lg, -5 + b, '#d8e0c8', 1.5);
  } else if (k === 'boss') {
    legs('#2a2232');
    poly(c, [-14, -1, 14, -1, 9, -30 + b, -9, -30 + b], '#3b2d4f');
    poly(c, [0, -30 + b, 9, -30 + b, 14, -1, 4, -1], 'rgba(0,0,0,.22)');
    for (let i = -14; i < 14; i += 5) poly(c, [i, -1, i + 5, -1, i + 2.5, 3], '#2a2038');
    ell(c, -9, -28 + b, 6, 4, '#5a4a6a');
    ell(c, 9, -28 + b, 6, 4, '#5a4a6a');
    circ(c, 0, -36 + b, 8, '#d8d2c0');
    c.fillStyle = 'rgba(0,0,0,.28)';
    c.fillRect(-6, -32 + b, 12, 3);
    c.fillStyle = `rgba(196,140,255,${0.7 + 0.3 * Math.sin(t * 5)})`;
    c.beginPath();
    c.arc(-2.5, -37 + b, 2, 0, 7);
    c.arc(3.5, -37 + b, 2, 0, 7);
    c.fill();
    poly(
      c,
      [-9, -41 + b, -7, -51 + b, -4, -43 + b, 0, -55 + b, 4, -43 + b, 7, -51 + b, 9, -41 + b],
      '#8a7d6a'
    );
    circ(c, 0, -55 + b, 1.7, '#c48cff');
    circ(c, -7, -51 + b, 1.3, '#c48cff');
    circ(c, 7, -51 + b, 1.3, '#c48cff');
    line(c, 12, -2, 19, -38 + b, '#4a3a2a', 3.5);
    poly(c, [13, -38 + b, 25, -41 + b, 26, -33 + b, 15, -30 + b], '#6f6a70');
  } else if (k === 'crawler' || k === 'vein') {
    const big = k === 'vein',
      sp = big ? '#ff7ae0' : '#9fe8ff';
    for (let i = 0; i < 4; i++) {
      const lx = -8 + i * 5,
        sw = Math.sin(ph + i) * 2;
      c.strokeStyle = '#2a2434';
      c.lineWidth = 2;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(lx, -9 + b);
      c.lineTo(lx - 6 + sw, -17 + b);
      c.lineTo(lx - 9 + sw, 0);
      c.stroke();
      c.beginPath();
      c.moveTo(lx, -8 + b);
      c.lineTo(lx + 5 - sw, -15 + b);
      c.lineTo(lx + 8 - sw, 0);
      c.stroke();
    }
    ell(c, -8, -11 + b, 11, 9, big ? '#3a2f4a' : '#3a3448');
    ell(c, 7, -9 + b, 7, 6, '#4a4258');
    circ(c, -11, -14 + b, 2.2, sp);
    circ(c, -5, -15 + b, 1.8, sp);
    circ(c, -9, -8 + b, 1.6, sp);
    if (big) {
      glow(c, -6, -24 + b, 18, '255,120,224', 0.35);
      poly(c, [-15, -16 + b, -13, -30 + b, -10, -17 + b], '#ff7ae0');
      poly(c, [-9, -18 + b, -6, -35 + b, -3, -18 + b], '#c48cff');
      poly(c, [-4, -16 + b, 0, -28 + b, 2, -15 + b], '#9fe8ff');
    }
    circ(c, 11, -11 + b, 1.4, '#ff4a3a');
    circ(c, 12.5, -8 + b, 1.1, '#ff4a3a');
    line(c, 13, -6 + b, 15, -3 + b, '#e8dcc8', 1.2);
  } else if (k === 'shardling') {
    const fl = Math.sin(t * 3) * 2;
    glow(c, 0, -20 + fl, 17, '150,230,255', 0.35);
    poly(c, [0, -37 + fl, 6, -23 + fl, 0, -8 + fl, -6, -23 + fl], '#9fe8ff');
    poly(c, [0, -37 + fl, 6, -23 + fl, 0, -8 + fl], '#6fc8f0');
    poly(c, [-6, -25 + fl, -14, -17 + fl, -7, -11 + fl], '#c48cff');
    poly(c, [6, -25 + fl, 15, -19 + fl, 8, -12 + fl], '#a070e0');
    circ(c, 1, -23 + fl, 2.3, '#ffffff');
  } else if (k === 'burrower') {
    ell(c, 0, -11 + b, 15, 11, '#6b5a4c');
    ell(c, -2, -16 + b, 11, 5, '#7d6b5c');
    ell(c, 14, -10 + b, 6.5, 5.5, '#6b5a4c');
    circ(c, 20.5, -10 + b, 3, '#e89a9a');
    circ(c, 15, -13 + b, 1.2, '#111');
    poly(c, [8, -5, 19 + lg, -3, 10, 0], '#e8dcc8');
    poly(c, [-7, -5, 1 - lg, -2, -5, 0], '#d8ccb8');
  } else if (k === 'crab') {
    for (let i = 0; i < 3; i++) {
      const w = Math.sin(ph + i) * 2;
      line(c, -8 + i * 3, -6, -15 + i * 2 + w, 0, '#a04a2a', 2);
      line(c, 8 - i * 3, -6, 15 - i * 2 - w, 0, '#a04a2a', 2);
    }
    ell(c, 0, -10 + b, 16, 9, '#d0603a');
    ell(c, -2, -13 + b, 11, 4, '#e8805a');
    for (const s of [-1, 1]) {
      circ(c, 16 * s, -15 + b, 6, '#c0502a');
      poly(c, [16 * s, -15 + b, 22 * s, -19 + b, 22 * s, -13 + b], '#7a2a1a');
      line(c, 4 * s, -17 + b, 5 * s, -23 + b, '#a04a2a', 1.5);
      circ(c, 5 * s, -24 + b, 1.8, '#111');
    }
  } else if (k === 'corsair') {
    legs('#2a2420');
    poly(c, [-9, -5, 9, -5, 7, -27 + b, -7, -27 + b], '#5a2a2a');
    poly(c, [-3, -26 + b, 3, -26 + b, 3, -10 + b, -3, -10 + b], '#c9c0a8');
    circ(c, -5, -18 + b, 1.7, '#8ac0b0');
    circ(c, 4, -12 + b, 1.5, '#8ac0b0');
    circ(c, -3, -9 + b, 1.3, '#8ac0b0');
    circ(c, 0, -32 + b, 7, '#6a8a80');
    glow(c, 3, -33 + b, 5, '200,255,230', 0.6);
    circ(c, 3, -33 + b, 1.5, '#d0ffe0');
    poly(c, [-11, -36 + b, 11, -36 + b, 7, -40 + b, 0, -45 + b, -7, -40 + b], '#2a2420');
    c.strokeStyle = '#c9ced6';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(9, -14 + b);
    c.quadraticCurveTo(21, -20 + b, 18, -33 + b);
    c.stroke();
    line(c, 6, -15 + b, 12, -12 + b, '#d6a74a', 2.5);
  } else if (k === 'witch') {
    ell(c, -3, -24 + b, 8, 13, '#1f4a3a');
    poly(c, [-11, -1, 11, -1, 5, -27 + b, -5, -27 + b], '#2f6a5a');
    poly(c, [0, -27 + b, 5, -27 + b, 11, -1, 3, -1], 'rgba(0,0,0,.2)');
    line(c, -6, -26 + b, -10, -12 + b, '#3f8a5a', 2);
    line(c, -3, -26 + b, -5, -8 + b, '#3f8a5a', 2);
    circ(c, 1, -31 + b, 6, '#9fc8b8');
    circ(c, 4, -32 + b, 1.2, '#e0fff8');
    line(c, 11, 0, 13, -38 + b, '#c9b48a', 2.4);
    glow(c, 13, -41 + b, 10, '150,255,240', 0.5 + 0.3 * Math.sin(t * 3));
    circ(c, 13, -41 + b, 3.2, '#e8fffa');
  } else if (k === 'gullet') {
    for (let i = 0; i < 5; i++) {
      const cx = -26 + i * 9,
        cy = -7 - Math.sin(t * 2 + i) * 3;
      circ(c, cx, cy + b, 8 - i * 0.3, '#2a6a7a');
      ell(c, cx, cy + b + 3.5, 5, 2.5, '#7fc0b0');
      poly(c, [cx - 3, cy - 7 + b, cx, cy - 13 + b, cx + 3, cy - 7 + b], '#5ab0b0');
    }
    c.strokeStyle = '#2a6a7a';
    c.lineWidth = 9;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(12, -10 + b);
    c.quadraticCurveTo(20, -18 + b, 16, -30 + b);
    c.stroke();
    ell(c, 19, -34 + b, 11, 7.5, '#2f7a8a');
    poly(c, [22, -30 + b, 32, -29 + b, 22, -26 + b], '#1f5a6a');
    for (let i = 0; i < 3; i++)
      poly(c, [23 + i * 3, -30 + b, 24 + i * 3, -28 + b, 25 + i * 3, -30 + b], '#fff');
    poly(c, [12, -38 + b, 18, -46 + b, 20, -39 + b], '#5ab0b0');
    glow(c, 22, -37 + b, 6, '255,240,120', 0.6);
    circ(c, 22, -37 + b, 1.8, '#ffe27a');
  } else if (k === 'harpy') {
    const fl = Math.sin(t * 10) * 4;
    line(c, -3, -10 + b, -4, 0, '#d6a74a', 2);
    line(c, 3, -10 + b, 4, 0, '#d6a74a', 2);
    poly(c, [-2, -24 + b, -23, -35 + b - fl, -16, -14 + b], '#6a5a8a');
    poly(c, [2, -24 + b, 21, -37 + b - fl, 14, -14 + b], '#7a6a9a');
    ell(c, 0, -18 + b, 6, 9, '#a08ab0');
    circ(c, 1, -30 + b, 5.5, '#d9b8a8');
    poly(c, [-5, -33 + b, 4, -36 + b, -9, -24 + b], '#4a3a5a');
    circ(c, 3.5, -31 + b, 1.2, '#ffcf5a');
  } else if (k === 'wisp' || k === 'ewisp') {
    const e = k === 'ewisp',
      fl = Math.sin(t * 4) * 3,
      rgb = e ? '255,150,60' : '170,220,255';
    glow(c, 0, -22 + fl, 19, rgb, 0.6);
    circ(c, 0, -22 + fl, 6, e ? '#ffd0a0' : '#e8f6ff');
    for (let i = 0; i < 3; i++)
      circ(
        c,
        rnd(-3, 3),
        -12 + fl + i * 4,
        2.4 - i * 0.6,
        e ? 'rgba(255,170,90,.6)' : 'rgba(190,230,255,.6)'
      );
    if (!e) zig(c, -10, -22 + fl, 10, -22 + fl, 'rgba(230,248,255,.8)', 1, 5);
  } else if (k === 'sentinel') {
    rrect(c, -8, -10, 6, 10, 1, '#8a6a3a');
    rrect(c, 2, -10, 6, 10, 1, '#8a6a3a');
    rrect(c, -11, -32 + b, 22, 24, 4, '#b0884a');
    rrect(c, -11, -32 + b, 8, 24, 3, '#c9a060');
    for (const [rx, ry] of [
      [-7, -28],
      [7, -28],
      [-7, -12],
      [7, -12],
    ])
      circ(c, rx, ry + b, 1.4, '#6a4a2a');
    rrect(c, -17, -30 + b, 6, 19, 2, '#9a7a42');
    rrect(c, 11, -30 + b, 6, 19, 2, '#9a7a42');
    rrect(c, -6, -43 + b, 12, 11, 2, '#9a7a42');
    glow(c, 2, -38 + b, 7, '120,225,255', 0.7);
    c.fillStyle = '#bff4ff';
    c.fillRect(-3, -39 + b, 9, 2.4);
  } else if (k === 'roc') {
    const fl = Math.sin(t * 5) * 5;
    line(c, -3, -8 + b, -5, 0, '#d6a74a', 2.5);
    line(c, 3, -8 + b, 5, 0, '#d6a74a', 2.5);
    poly(c, [-4, -26 + b, -35, -41 + b - fl, -30, -29 + b - fl, -22, -15 + b], '#2a3a5a');
    line(c, -35, -41 + b - fl, -22, -15 + b, '#6a8ac0', 1.5);
    poly(c, [4, -26 + b, 30, -45 + b - fl, 28, -31 + b - fl, 18, -15 + b], '#34466a');
    line(c, 30, -45 + b - fl, 18, -15 + b, '#6a8ac0', 1.5);
    ell(c, 0, -18 + b, 11, 12, '#3a4a6a');
    ell(c, 3, -16 + b, 6, 8, '#8aa0c8');
    circ(c, 6, -32 + b, 7, '#3a4a6a');
    poly(c, [11, -35 + b, 21, -30 + b, 11, -28 + b], '#e2b04a');
    poly(c, [1, -37 + b, -5, -46 + b, 4, -39 + b], '#4a5a7a');
    glow(c, 8, -34 + b, 6, '160,230,255', 0.8);
    circ(c, 8, -34 + b, 1.6, '#e8f8ff');
    if (Math.random() < 0.35) zig(c, -30, -38 + b - fl, -12, -24 + b, 'rgba(220,245,255,.9)', 1.2, 4);
  } else if (k === 'elder' || k === 'maren') {
    const boss = k === 'maren',
      fy = boss ? -6 + Math.sin(t * 2) * 3 : 0,
      yy = b + fy;
    if (boss) glow(c, 0, -20 + fy, 32, '255,110,40', 0.35);
    poly(c, [-10, -1 + fy, 10, -1 + fy, 6, -27 + yy, -6, -27 + yy], boss ? '#5a1a1a' : '#3a5a8a');
    poly(c, [0, -27 + yy, 6, -27 + yy, 10, -1 + fy, 3, -1 + fy], 'rgba(0,0,0,.2)');
    line(c, -7, -14 + yy, 7, -14 + yy, '#d6a74a', 2);
    if (boss)
      for (let i = -10; i < 10; i += 4)
        poly(
          c,
          [i, -1 + fy, i + 4, -1 + fy, i + 2, 5 + fy + Math.sin(t * 12 + i) * 2.5],
          i % 8 ? '#ff8a3d' : '#ffcf5a'
        );
    ell(c, -1, -36 + yy, boss ? 8 : 6, boss ? 5 : 3, '#e8e4da');
    circ(c, 0, -31 + yy, 6.5, boss ? '#d8b89e' : '#e8c39e');
    line(c, -4, -31 + yy, -7, -17 + yy, '#f2efe6', 3);
    if (boss) {
      glow(c, 3, -32 + yy, 5, '255,160,60', 0.9);
      circ(c, 3, -32 + yy, 1.6, '#ffcf5a');
    } else circ(c, 3, -33 + yy, 1.1, '#222');
    line(c, -11, 0 + fy, -12, -38 + yy, '#6b4a2a', 2.4);
    glow(
      c,
      -12,
      -41 + yy,
      boss ? 22 : 13,
      boss ? '255,130,50' : '255,215,130',
      (boss ? 0.7 : 0.5) + 0.25 * Math.sin(t * 3)
    );
    rrect(c, -14.5, -44 + yy, 5, 6, 1, boss ? '#fff0c0' : '#ffd98a');
  } else if (k === 'trader') {
    legs('#3a2a1c');
    rrect(c, -16, -31 + b, 10, 21, 3, '#6a4a2a');
    ell(c, -11, -32 + b, 6, 3, '#a3473a');
    ell(c, 0, -17 + b, 10, 11, '#8a6a3a');
    poly(c, [-5, -22 + b, 7, -22 + b, 8, -7 + b, -6, -7 + b], '#d8c49a');
    circ(c, 1, -31 + b, 6.5, '#e2b48f');
    circ(c, 4, -32 + b, 1.1, '#222');
    line(c, 1, -28 + b, 7, -28 + b, '#6a4a2a', 2);
  } else if (k === 'way') {
    ell(c, 6, 0, 14, 5, 'rgba(0,0,0,.3)');
    poly(c, [-9, 0, 9, 0, 6, -38, 0, -45, -6, -38], '#6d6a78');
    poly(c, [0, -45, 6, -38, 9, 0, 0, 0], '#55525e');
    glow(c, 0, -24, 14, '150,230,255', 0.5 + 0.3 * Math.sin(t * 2));
    line(c, -2, -31, 2, -26, '#bff4ff', 2);
    line(c, 2, -26, -2, -20, '#bff4ff', 2);
    line(c, -2, -20, 2, -15, '#bff4ff', 2);
  } else if (k === 'tsear' || k === 'ttide') {
    const sr = k === 'tsear';
    rrect(c, -5, -28, 10, 28, 2, '#8a6a45');
    line(c, -5, -20, 5, -20, '#5a3d22', 2);
    line(c, -5, -11, 5, -11, '#5a3d22', 2);
    glow(c, 0, -31, 12, sr ? '255,150,70' : '120,210,255', 0.55 + 0.3 * Math.sin(t * 6));
    circ(c, 0, -31, 4.5, sr ? '#ffb070' : '#a8e8ff');
  } else if (k === 'cat') {
    ell(c, 0, -7, 8, 6, '#e08a3a');
    circ(c, 6, -14, 5, '#e08a3a');
    poly(c, [2.5, -17, 4, -23, 7, -18], '#e08a3a');
    poly(c, [7, -18, 9.5, -23, 10.5, -16], '#e08a3a');
    circ(c, 8, -15, 1, '#222');
    c.strokeStyle = '#e08a3a';
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-7, -6);
    c.quadraticCurveTo(-15, -9, -12, -17 + Math.sin(t * 3) * 2);
    c.stroke();
    line(c, -3, -12, -1, -3, '#b86a2a', 1.5);
    line(c, 1, -12, 3, -3, '#b86a2a', 1.5);
  } else if (k === 'chicken') {
    line(c, -2, -4, -2 + lg * 0.5, 0, '#e0b030', 1.5);
    line(c, 2, -4, 2 - lg * 0.5, 0, '#e0b030', 1.5);
    poly(c, [-6, -10 + b, -12, -16 + b, -8, -6 + b], '#e8e4dc');
    ell(c, 0, -8 + b, 7, 6, '#f4f0e8');
    circ(c, 5, -14 + b, 3.5, '#f4f0e8');
    poly(c, [4, -17.5 + b, 5, -21 + b, 7, -17.5 + b], '#d93a2a');
    poly(c, [8, -14 + b, 11, -13 + b, 8, -12 + b], '#e0b030');
    circ(c, 6, -15 + b, 0.8, '#111');
  } else if (k === 'page') {
    const fl = Math.sin(t * 3) * 3;
    glow(c, 0, -16 + fl, 20, '255,220,140', 0.55);
    poly(c, [-9, -18 + fl, 0, -15 + fl, 0, -6 + fl, -9, -9 + fl], '#f4ead0');
    poly(c, [9, -18 + fl, 0, -15 + fl, 0, -6 + fl, 9, -9 + fl], '#e8dcc0');
    line(c, 0, -15 + fl, 0, -6 + fl, '#a08060', 1);
    for (let i = 0; i < 3; i++) {
      line(c, -7, -15 + i * 2.5 + fl, -2, -13.5 + i * 2.5 + fl, '#b0a080', 0.8);
      line(c, 2, -13.5 + i * 2.5 + fl, 7, -15 + i * 2.5 + fl, '#b0a080', 0.8);
    }
  } else if (k === 'shrine') {
    const lit = o && pl && pl.fl[o.id];
    ell(c, 7, 0, 13, 5, 'rgba(0,0,0,.25)');
    rrect(c, -8, -36, 16, 36, 3, '#e8e4dc');
    rrect(c, -8, -36, 6, 36, 3, '#ffffff');
    rrect(c, -10, -40, 20, 6, 2, '#d6d0c4');
    if (lit) glow(c, 0, -22, 20, '130,230,255', 0.6 + 0.2 * Math.sin(t * 4));
    c.strokeStyle = lit ? '#5fd0ff' : '#a0a0a8';
    c.lineWidth = 2;
    c.beginPath();
    for (let a = 0; a < 12; a += 0.3) {
      const r = a * 0.55;
      c.lineTo(Math.cos(a) * r, -22 + Math.sin(a) * r);
    }
    c.stroke();
  } else if (k === 'beacon') {
    const lit = pl && pl.fl.beacon;
    ell(c, 8, 0, 18, 6, 'rgba(0,0,0,.3)');
    rrect(c, -10, -58, 20, 58, 3, '#efe8dc');
    rrect(c, -10, -46, 20, 7, 0, '#c0503a');
    rrect(c, -10, -26, 20, 7, 0, '#c0503a');
    rrect(c, -12, -64, 24, 8, 2, '#5a4a3a');
    rrect(c, -7, -74, 14, 10, 2, '#3a3440');
    if (lit) {
      glow(c, 0, -70, 46, '255,220,120', 0.75);
      circ(c, 0, -70, 5, '#fff4c0');
    } else circ(c, 0, -70, 3.5, '#666');
  } else if (k === 'herb' || k === 'ore') {
    const look = o && NODE_LOOK[o.item];
    if (look) look(c, o, t);
    else if (k === 'herb') {
      const col = o ? o.col : '#ffe060';
      glow(c, 0, -12, 14, o ? o.rgb : '255,230,120', 0.3);
      ell(c, -6, -5, 7, 3, '#3f7a2a');
      ell(c, 6, -5, 7, 3, '#4f8a3a');
      ell(c, -2, -10, 3, 7, '#3f7a2a');
      ell(c, 3, -11, 3, 7, '#4f8a3a');
      circ(c, -5, -13, 3, col);
      circ(c, 5, -14, 3, col);
      circ(c, 0, -19, 3.3, col);
      circ(c, 0, -19, 1.2, '#fff8d0');
    } else {
      const col = o ? o.col : '#d08a50';
      ell(c, 4, 0, 16, 5, 'rgba(0,0,0,.3)');
      ell(c, 0, -8, 15, 10, '#5d5a64');
      ell(c, -4, -11, 9, 6, '#77737e');
      for (const [px, py, r] of [
        [-6, -9, 2.6],
        [3, -12, 2.2],
        [7, -6, 2.8],
        [-1, -5, 1.8],
      ])
        circ(c, px, py, r, col);
      glow(c, 0, -9, 14, o ? o.rgb : '220,150,90', 0.25);
    }
  } else if (k === 'pony' || k === 'strider') {
    const st = k === 'strider',
      col = st ? '#3a2a3a' : '#8a5a3a',
      dk = st ? '#241a24' : '#6a4228',
      mn = st ? '#ff8a3d' : '#3a2a1a';
    for (const [lx, sh] of [
      [-11, 1],
      [-6, -1],
      [8, 1],
      [12, -1],
    ])
      line(c, lx, -12, lx + lg * sh, 0, dk, 3.5);
    c.strokeStyle = mn;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-15, -18 + b);
    c.quadraticCurveTo(-24, -14 + b, -22, -4 + b);
    c.stroke();
    ell(c, 0, -17 + b, 16, 8, col);
    ell(c, -2, -20 + b, 10, 3.5, 'rgba(255,255,255,.12)');
    poly(c, [9, -20 + b, 15, -35 + b, 21, -34 + b, 16, -17 + b], col);
    ell(c, 21, -34 + b, 7.5, 4.5, col);
    circ(c, 22, -35 + b, 1.1, '#111');
    poly(c, [16, -37 + b, 17, -42 + b, 19, -37 + b], dk);
    for (let i = 0; i < 4; i++) line(c, 14 - i * 1.2, -36 + b + i * 4, 10 - i * 1.2, -34 + b + i * 4, mn, 2);
    rrect(c, -7, -26 + b, 13, 5, 2, '#7a2a1a');
    if (st) {
      glow(c, 0, -6, 16, '255,140,60', 0.4);
      circ(c, -11 + lg, 0, 2, '#ffb070');
      circ(c, 12 - lg, 0, 2, '#ffb070');
    }
  } else if (k === 'dummy') {
    line(c, 0, 0, 0, -30, '#6a4a30', 3.5);
    line(c, -12, -24, 12, -24, '#6a4a30', 3);
    ell(c, 0, -22, 9, 11, '#c9b060');
    ell(c, -3, -25, 4, 6, 'rgba(255,255,255,.2)');
    circ(c, 0, -22, 6, '#c0503a');
    circ(c, 0, -22, 3.5, '#efe6d0');
    circ(c, 0, -22, 1.5, '#c0503a');
    circ(c, 0, -38, 7, '#d8c080');
    line(c, -3, -39, -1, -37, '#3a2a1a', 1.2);
    line(c, 1, -39, 3, -37, '#3a2a1a', 1.2);
  } else if (k === 'skel') {
    line(c, -3, -9, -4 + lg * 0.7, 0, '#e8e0cc', 2.2);
    line(c, 3, -9, 4 - lg * 0.7, 0, '#e8e0cc', 2.2);
    line(c, 0, -10 + b, 0, -26 + b, '#e8e0cc', 2.5);
    for (let i = 0; i < 3; i++) line(c, -6, -23 + i * 4 + b, 6, -23 + i * 4 + b, '#e8e0cc', 1.8);
    line(c, -1, -24 + b, -9 - lg, -14 + b, '#e8e0cc', 2);
    line(c, 1, -24 + b, 12 + lg, -18 + b, '#e8e0cc', 2);
    line(c, 12 + lg, -18 + b, 18 + lg, -30 + b, '#8a8f98', 2.5);
    circ(c, 1, -31 + b, 6.5, '#efe8d6');
    circ(c, 3, -32 + b, 1.8, '#1a1418');
    circ(c, -1, -32 + b, 1.8, '#1a1418');
    glow(c, 3, -32 + b, 4, '160,255,200', 0.5);
    line(c, -2, -27 + b, 4, -27 + b, '#6a6458', 1);
  } else if (k === 'cbat') {
    const fl = Math.sin(t * 16 + x) * 6;
    glow(c, 0, -20, 8, '255,60,60', 0.2);
    poly(c, [0, -22, -18, -30 - fl, -13, -22, -20, -18 - fl * 0.5, -6, -17], '#2a2232');
    poly(c, [0, -22, 18, -30 - fl, 13, -22, 20, -18 - fl * 0.5, 6, -17], '#342a3e');
    ell(c, 0, -20, 5, 6, '#3a3044');
    poly(c, [-3, -25, -2, -30, 0, -25], '#3a3044');
    poly(c, [1, -25, 3, -30, 3, -24], '#3a3044');
    circ(c, -1.5, -21, 1, '#ff5a4a');
    circ(c, 1.8, -21, 1, '#ff5a4a');
  } else if (k === 'warden') {
    legs('#2a2630');
    poly(c, [-12, -1, 12, -1, 8, -30 + b, -8, -30 + b], '#3a3640');
    poly(c, [0, -30 + b, 8, -30 + b, 12, -1, 4, -1], 'rgba(0,0,0,.25)');
    for (let i = -12; i < 12; i += 4) poly(c, [i, -1, i + 4, -1, i + 2, 3], '#2a2630');
    circ(c, 0, -35 + b, 8.5, '#2a2630');
    circ(c, 2, -34 + b, 5.5, '#e8e0cc');
    circ(c, 4, -35 + b, 1.5, '#7fffb0');
    circ(c, 0.5, -35 + b, 1.5, '#7fffb0');
    glow(c, 2, -35 + b, 7, '120,255,170', 0.5);
    line(c, 11, -14 + b, 16, -30 + b, '#6a5a3a', 2.5);
    poly(c, [12, -30 + b, 20, -30 + b, 22, -22 + b, 10, -22 + b], '#b08a3a');
    circ(c, 16, -21 + b, 2, '#5a4a2a');
  } else if (k === 'door') {
    ell(c, 0, 2, 30, 8, 'rgba(0,0,0,.35)');
    poly(c, [-28, 0, 28, 0, 28, -34, 18, -52, -18, -52, -28, -34], '#5a5462');
    poly(c, [-18, 0, 18, 0, 18, -30, 10, -40, -10, -40, -18, -30], '#120e16');
    glow(c, 0, -18, 24, '200,180,255', 0.3 + 0.15 * Math.sin(t * 2));
    for (const [rx, ry] of [
      [-24, -12],
      [22, -24],
      [-16, -46],
      [12, -48],
    ])
      circ(c, rx, ry, 3, '#3f6a3a');
    line(c, -30, -40, -20, -56, '#4a3a2a', 3);
    line(c, 26, -38, 34, -52, '#4a3a2a', 3);
  } else if (k === 'entry') {
    /* a doorway into a building: a warm doormat and a lantern glow on the step */
    ell(c, 0, 2, 20, 6, 'rgba(0,0,0,.25)');
    rrect(c, -14, -4, 28, 8, 3, '#8a3a2a');
    rrect(c, -10, -2, 20, 4, 2, '#c9a060');
    glow(c, 0, -10, 20, '255,200,110', 0.35 + 0.1 * Math.sin(t * 2.4));
  } else if (k === 'spot') {
    /* something in a room to use (the bed, the wardrobe): a soft sparkle on the floor */
    const a = 0.35 + 0.25 * Math.sin(t * 2.2);
    ell(c, 0, 0, 14, 5, `rgba(255,230,160,${a * 0.5})`);
    for (let i = 0; i < 3; i++) {
      const ang = t * 1.3 + i * 2.1;
      circ(c, Math.cos(ang) * 10, -6 + Math.sin(ang * 1.7) * 4, 1.6, `rgba(255,240,190,${a + 0.2})`);
    }
  } else if (k === 'bloom') {
    /* a blight bloom (Act 2's return quest): a fat, pulsing rot-flower on a mat of grey veins */
    const p = 1 + Math.sin(t * 3) * 0.08;
    ell(c, 2, 1, 22, 7, 'rgba(0,0,0,.3)');
    for (let i = 0; i < 6; i++) line(c, 0, -2, Math.cos(i * 1.05) * 20, Math.sin(i * 1.05) * 6, '#6a5a6a', 2);
    for (let i = 0; i < 5; i++)
      ell(
        c,
        Math.cos(i * 1.26) * 9 * p,
        -10 + Math.sin(i * 1.26) * 5 * p,
        8 * p,
        5 * p,
        i % 2 ? '#8a3a6a' : '#a04a7a'
      );
    circ(c, 0, -10, 6 * p, '#d0e07a');
    glow(c, 0, -10, 20, '200,230,110', 0.35 + 0.15 * Math.sin(t * 3));
    for (let i = 0; i < 3; i++)
      circ(c, Math.sin(t + i * 2) * 10, -18 - ((t * 10 + i * 7) % 20), 1.6, 'rgba(210,230,140,.7)');
  } else if (k === 'songstone') {
    /* a Cairnfolk song-stone (Act 3's return quest): a standing stone with its mark, glowing while it rings */
    const lit = o && o.lit,
      mk = o && o.mark;
    ell(c, 3, 1, 13, 4, 'rgba(0,0,0,.3)');
    poly(c, [-9, 0, 9, 0, 7, -34, 0, -40, -7, -34], '#8a8a80');
    poly(c, [0, -40, 7, -34, 9, 0, 0, 0], '#74746c');
    ell(c, -2, -36, 4, 2, '#6a8a4a');
    const g = lit ? '#ffe8a0' : '#d8d4c8';
    if (mk === 'sun') {
      circ(c, 0, -20, 4, g);
      for (let i = 0; i < 6; i++)
        line(
          c,
          Math.cos(i * 1.05) * 6,
          -20 + Math.sin(i * 1.05) * 6,
          Math.cos(i * 1.05) * 8.5,
          -20 + Math.sin(i * 1.05) * 8.5,
          g,
          1.4
        );
    } else if (mk === 'moon') {
      circ(c, 0, -20, 6, g);
      circ(c, 3, -22, 5, '#8a8a80');
    } else if (mk === 'wave') {
      c.strokeStyle = g;
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(-6, -18);
      c.quadraticCurveTo(-3, -24, 0, -18);
      c.quadraticCurveTo(3, -12, 6, -18);
      c.stroke();
    } else {
      ell(c, 0, -20, 3.5, 7, g);
      line(c, 0, -27, 0, -13, '#8a8a80', 1);
    }
    if (lit) glow(c, 0, -20, 26, '255,230,160', 0.55 + 0.2 * Math.sin(t * 6));
  } else if (k === 'cairn') {
    ell(c, 4, 2, 30, 9, 'rgba(0,0,0,.3)');
    for (const [x, y, r, col] of [
      [-14, -6, 10, '#7a7a72'],
      [12, -6, 11, '#86867e'],
      [0, -8, 12, '#8e8e86'],
      [-6, -18, 9, '#7e7e76'],
      [7, -18, 9, '#8a8a82'],
      [0, -27, 8, '#96968e'],
    ])
      ell(c, x, y, r, r * 0.75, col);
    ell(c, -4, -30, 5, 2.5, '#6a8a4a');
  } else if (k === 'brazier') {
    /* an Ashborn brazier (Act 4's return quest): iron legs, a bowl of coals, fire */
    ell(c, 2, 1, 12, 4, 'rgba(0,0,0,.3)');
    for (const lx of [-7, 0, 7]) line(c, lx, 0, lx * 0.6, -18, '#2a2422', 2.2);
    ell(c, 0, -20, 11, 4.5, '#3a3230');
    ell(c, 0, -21, 9, 3, '#ff6a2a');
    for (let i = 0; i < 4; i++) {
      const fx = -6 + i * 4,
        h = 12 + Math.sin(t * 11 + i * 1.7) * 5;
      poly(c, [fx - 3, -21, fx, -21 - h, fx + 3, -21], i % 2 ? '#ffcf5a' : '#ff6a2a');
    }
    glow(c, 0, -28, 28, '255,140,60', 0.55);
  } else if (k === 'barrow') {
    /* a barrow on the Downs, its stone door levered open, ash on the threshold */
    ell(c, 0, 2, 46, 12, 'rgba(0,0,0,.3)');
    ell(c, 0, -12, 44, 22, '#5a6a44');
    ell(c, -8, -18, 30, 14, '#6a7a50');
    rrect(c, -12, -22, 24, 22, 3, '#2a2420');
    for (const sx of [-14, 12]) rrect(c, sx, -24, 3, 24, 1, '#8a8a80');
    rrect(c, -15, -26, 30, 4, 1, '#8a8a80');
    poly(c, [16, 0, 30, -4, 28, -20, 14, -22], '#7a7a72'); // the levered door
    ell(c, 0, 2, 16, 4, 'rgba(160,150,140,.7)');
    glow(c, 0, -10, 20, '255,120,50', 0.25 + 0.1 * Math.sin(t * 2));
  } else if (k === 'campfire') {
    ell(c, 2, 2, 20, 6, 'rgba(0,0,0,.3)');
    for (let a = 0; a < 6.28; a += 0.8) circ(c, Math.cos(a) * 14, Math.sin(a) * 5, 4, '#6a6a6a');
    line(c, -9, -1, 9, -4, '#4a3020', 3);
    line(c, -8, -4, 8, -1, '#5a3a22', 3);
    for (let i = 0; i < 4; i++) {
      const fx = -6 + i * 4,
        h = 10 + Math.sin(t * 10 + i * 1.9) * 4;
      poly(c, [fx - 3, -3, fx, -3 - h, fx + 3, -3], i % 2 ? '#ffcf5a' : '#ff7a3a');
    }
    glow(c, 0, -8, 34, '255,160,80', 0.5);
  } else if (k === 'wagon') {
    drawWagon(c, 0, 0, { hood: (o && o.hood) || '#d8ccb0', box: o && o.box, noPony: o && o.noPony }); // the dispatcher has already turned it to face f
  } else if (k === 'sign') {
    ell(c, 2, 1, 12, 4, 'rgba(0,0,0,.3)');
    line(c, 0, 0, 0, -30, '#5a3d22', 3);
    rrect(c, -16, -38, 32, 18, 2, '#c9a87a');
    c.strokeStyle = '#5a3a22';
    c.lineWidth = 1.5;
    c.strokeRect(-16, -38, 32, 18);
    line(c, -11, -32, 11, -32, '#5a3a22', 1.5);
    line(c, -11, -26, 6, -26, '#5a3a22', 1.5);
    circ(c, 12, -26, 2.5, '#f2c14e');
  } else if (k === 'chest') {
    const op = o && o.opened;
    ell(c, 4, 1, 18, 5, 'rgba(0,0,0,.35)');
    rrect(c, -16, -16, 32, 16, 3, '#7a4a24');
    rrect(c, -16, -16, 32, 4, 2, '#b08a3a');
    if (op) {
      poly(c, [-16, -16, 16, -16, 14, -30, -14, -30], '#5a3418');
      glow(c, 0, -18, 20, '255,220,120', 0.5);
    } else {
      rrect(c, -17, -26, 34, 11, 5, '#8a5a2a');
      rrect(c, -3, -20, 6, 8, 1, '#e8c040');
    }
  } else if (k === 'grave') {
    rrect(c, -7, -18, 14, 20, 5, '#8a8a92');
    rrect(c, -7, -18, 5, 20, 3, '#a8a8b0');
    line(c, -3, -12, 3, -12, '#5a5a62', 1.2);
  } else if (k === 'mill') {
    rrect(c, -22, -60, 44, 60, 4, '#d8c8a0');
    poly(c, [-26, -58, 26, -58, 0, -84], '#8a3a2a');
    rrect(c, -6, -22, 12, 22, 2, '#5a3a22');
    c.save();
    c.translate(0, -62);
    c.rotate(t * 0.6);
    for (let i = 0; i < 4; i++) {
      c.rotate(1.5708);
      rrect(c, -3, -56, 6, 52, 1, '#6a4a30');
      rrect(c, 1, -54, 12, 40, 1, 'rgba(240,230,210,.85)');
    }
    c.restore();
    circ(c, 0, -62, 4, '#3a2a1a');
  } else if (k === 'sheep') {
    line(c, -6, -6, -6 + lg, 0, '#2a2a2a', 2.5);
    line(c, 6, -6, 6 - lg, 0, '#2a2a2a', 2.5);
    for (const [px, py] of [
      [-7, -12],
      [0, -15],
      [7, -12],
      [-3, -8],
      [4, -8],
      [0, -11],
    ])
      circ(c, px, py + b, 6, '#f4f0e8');
    ell(c, 12, -13 + b, 4.5, 5.5, '#2a2a2a');
    circ(c, 13, -14 + b, 1, '#fff');
  } else if (k === 'peddler') {
    folk(
      c,
      P('#5a2a6a', '#d9a982', '#a06a3a', { hat: 'peddler', prop: 'pack', beard: 1, bc: '#a06a3a' }),
      b,
      lg
    );
  } else if (SPR2[k]) SPR2[k](c, b, lg, t, o);
  c.restore();
}
const HEAD = {
  pony: 40,
  strider: 40,
  dummy: 44,
  skel: 40,
  cbat: 30,
  warden: 48,
  door: 56,
  entry: 18,
  sign: 40,
  spot: 14,
  chest: 26,
  grave: 22,
  mill: 86,
  sheep: 20,
  peddler: 46,
  boar: 28,
  wolf: 31,
  bandit: 42,
  ghoul: 33,
  boss: 57,
  knight: 46,
  sorcerer: 55,
  ranger: 44,
  cleric: 46,
  rogue: 44,
  stormcaller: 46,
  elder: 46,
  trader: 42,
  crawler: 22,
  vein: 26,
  shardling: 36,
  burrower: 22,
  crab: 24,
  corsair: 44,
  witch: 44,
  gullet: 44,
  harpy: 38,
  wisp: 30,
  ewisp: 30,
  sentinel: 44,
  roc: 44,
  maren: 54,
  way: 44,
  portal: 22,
  well: 30,
  tsear: 34,
  ttide: 34,
  folk: 44,
  cat: 20,
  chicken: 20,
  page: 24,
  shrine: 40,
  beacon: 74,
  herb: 20,
  ore: 18,
  fish: 12,
  briar: 28,
  shaman: 46,
  beetle: 20,
  lurker: 34,
  shellback: 28,
  siren: 42,
  kite: 36,
  golem: 54,
  thrall: 42,
  hound: 28,
  torcher: 44,
  herald: 56,
  echo: 50,
  aspect: 46,
  barkling: 50,
  mossbear: 36,
  cutter: 44,
  stag: 62,
  thornheart: 92,
  lynx: 40,
  ram: 40,
  cairnfolk: 56,
  sstone: 40,
  stonesong: 96,
  brindle: 34,
  vesk: 52,
  spiderling: 18,
  geodus: 44,
  tboar: 30,
  gwolf: 32,
  bramble: 46,
  rootling: 36,
  greyback: 44,
  ckite: 44,
  rubble: 30,
  cragbear: 40,
  garrow: 52,
  ashhound: 30,
  husk: 42,
  widow: 44,
  starglass: 34,
  ashscout: 46,
  eelknife: 44,
  fenbolt: 44,
  snatcher: 40,
  sevblade: 48,
  hesk: 50,
  wagon: 62,
  ashwight: 52,
  bloom: 26,
  songstone: 44,
  brazier: 40,
  cairn: 38,
  barrow: 40,
  campfire: 20,
  acolyte: 48,
  zealot: 52,
  kindler: 56,
  glassback: 30,
  prism: 40,
  glasssaint: 92,
  trapped: 46,
  champion: 58,
  ghost: 46,
  ground: 20,
  emberling: 34,
  ashwolf: 30,
  magmaw: 22,
  cultist: 46,
  obsid: 56,
  drake: 40,
  slag: 36,
  pyrrhax: 62,
  starling: 34,
  shardsen: 56,
  comet: 30,
  weaver: 40,
  stalker: 30,
  seraph: 50,
  colossus: 64,
  heart: 110,
  memory: 30,
  dive: 8,
  seal: 40,
  rift: 38,
  lightwell: 40,
  crevice: 12,
  ledge: 14,
  cache: 20,
  pz: 26,
  goal: 16,
  spring: 16,
  mech: 34,
  thread: 44,
  choir: 33,
  risen: 40,
};
const PH = {
  pony: [18, -32],
  strider: [18, -32],
  dummy: [0, -30],
  skel: [1, -31],
  cbat: [0, -22],
  warden: [2, -35],
  door: [0, -30],
  chest: [0, -16],
  grave: [0, -10],
  mill: [0, -50],
  sheep: [10, -13],
  peddler: [0, -31],
  boar: [14, -12],
  wolf: [16, -17],
  ghoul: [8, -25],
  boss: [0, -38],
  trader: [1, -28],
  crawler: [4, -12],
  vein: [0, -18],
  shardling: [0, -22],
  burrower: [10, -12],
  crab: [0, -14],
  gullet: [18, -32],
  harpy: [0, -28],
  wisp: [0, -22],
  ewisp: [0, -22],
  sentinel: [0, -34],
  roc: [4, -28],
  maren: [0, -36],
  way: [0, -24],
  cat: [5, -12],
  chicken: [3, -12],
  page: [0, -14],
  shrine: [0, -24],
  beacon: [0, -60],
  herb: [0, -12],
  ore: [0, -9],
};
function portrait(cnv, k, o) {
  const c = cnv.getContext('2d'),
    w = cnv.width,
    u = w / 96;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, w, w);
  c.save();
  c.beginPath();
  c.arc(w / 2, w / 2, w / 2, 0, 7);
  c.clip();
  const g = c.createRadialGradient(w * 0.4, w * 0.3, 0, w / 2, w / 2, w * 0.7);
  g.addColorStop(0, '#3c5040');
  g.addColorStop(1, '#0e1712');
  c.fillStyle = g;
  c.fillRect(0, 0, w, w);
  const sc = (o && o.pal && o.pal.sc) || 1,
    [hx, hy] = PH[k] || [0, -32 * sc],
    s = (2.5 * u) / (k === 'beacon' ? 2 : 1);
  sprite(c, k, w / 2 - hx * s, w / 2 - hy * s + 6 * u, 1, 0, s, 1, o);
  c.restore();
}
const legs2 = (c, col, lg) => {
  line(c, -4, -9, -4 + lg * 0.7, 0, col, 4);
  line(c, 4, -9, 4 - lg * 0.7, 0, col, 4);
};
const SPR2 = {
  briar(c, b, lg, t) {
    const fl = Math.sin(t * 14) * 3;
    line(c, -3, -8, -4 + lg * 0.6, 0, '#4a3a1a', 1.6);
    line(c, 3, -8, 4 - lg * 0.6, 0, '#4a3a1a', 1.6);
    poly(c, [-2, -18 + b, -14, -26 + b - fl, -10, -14 + b], 'rgba(160,230,120,.75)');
    poly(c, [2, -18 + b, 14, -27 + b - fl, 10, -14 + b], 'rgba(180,240,140,.75)');
    circ(c, 0, -16 + b, 7.5, '#4f7a2a');
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785 + 0.3;
      poly(
        c,
        [
          Math.cos(a) * 6,
          -16 + b + Math.sin(a) * 6,
          Math.cos(a + 0.2) * 11,
          -16 + b + Math.sin(a + 0.2) * 11,
          Math.cos(a + 0.4) * 6,
          -16 + b + Math.sin(a + 0.4) * 6,
        ],
        '#3a5a1a'
      );
    }
    circ(c, 2.5, -17 + b, 1.6, '#ffe066');
    circ(c, -1.5, -17 + b, 1.4, '#ffe066');
    circ(c, 0, -25 + b, 2.4, '#e86a8a');
  },
  shaman(c, b, lg, t, o) {
    const ch = o && o.chan > 0;
    poly(c, [-10, 0, 10, 0, 6, -28 + b, -6, -28 + b], '#4a4448');
    poly(c, [0, -28 + b, 6, -28 + b, 10, 0, 3, 0], 'rgba(0,0,0,.25)');
    for (let i = -9; i < 10; i += 4) poly(c, [i, 0, i + 3, 0, i + 1.5, 3], '#3a3438');
    poly(c, [-8, -26 + b, 8, -26 + b, 5, -40 + b, -5, -40 + b], '#5a5458');
    circ(c, 1, -33 + b, 4.6, '#1a1418');
    circ(c, 3, -34 + b, 1.1, ch ? '#9dffa0' : '#c9a0ff');
    circ(c, 0, -34 + b, 1.1, ch ? '#9dffa0' : '#c9a0ff');
    line(c, 10, 2, 13, -40 + b, '#6a5a4a', 2.4);
    circ(c, 13, -43 + b, 3.6, '#e8e0cc');
    circ(c, 12, -43 + b, 1, '#1a1418');
    circ(c, 14.5, -43 + b, 1, '#1a1418');
    glow(
      c,
      13,
      -43 + b,
      ch ? 22 : 10,
      ch ? '150,255,160' : '200,160,255',
      ch ? 0.6 + 0.3 * Math.sin(t * 12) : 0.35
    );
  },
  beetle(c, b, lg, t, o) {
    const low = o && o.hp < o.maxhp * 0.35;
    for (const [x, s] of [
      [-7, 1],
      [-1, -1],
      [5, 1],
    ]) {
      line(c, x, -5, x - 4 + lg * s, 0, '#1a2a30', 1.8);
      line(c, x, -5, x + 4 - lg * s, 0, '#1a2a30', 1.8);
    }
    ell(c, 0, -8 + b, 13, 7.5, '#1f5a64');
    ell(c, -2, -10 + b, 9, 4, '#3a8a94');
    line(c, 0, -15 + b, 0, -2 + b, '#0e2a30', 1.2);
    for (const [x, y, h] of [
      [-6, -13, 7],
      [0, -15, 9],
      [6, -13, 6],
    ])
      poly(c, [x - 2.5, y + b, x, y - h + b, x + 2.5, y + b], '#9ff4ff');
    ell(c, 12, -7 + b, 4.5, 4, '#1a3a40');
    circ(c, 14, -8 + b, 1.2, '#ffe27a');
    line(c, 15, -5 + b, 19, -3 + b, '#1a2a30', 1.4);
    glow(c, 0, -14 + b, low ? 24 : 12, '127,232,255', low ? 0.55 + 0.35 * Math.sin(t * 18) : 0.3);
  },
  lurker(c, b, lg, t) {
    line(c, -6, -8, -7 + lg, 0, '#3a3430', 4);
    line(c, 6, -8, 7 - lg, 0, '#3a3430', 4);
    ell(c, 0, -17 + b, 15, 12, '#5a5248');
    ell(c, -4, -22 + b, 9, 6, '#6e665a');
    for (const [x, y] of [
      [-9, -24],
      [-2, -28],
      [6, -25],
      [10, -18],
    ])
      poly(c, [x - 3, y + b, x, y - 6 + b, x + 3, y + b], '#4a443c');
    ell(c, 11, -18 + b, 7, 6, '#4a443c');
    circ(c, 13, -19 + b, 1.8, '#ff7a3a');
    circ(c, 9, -19 + b, 1.5, '#ff7a3a');
    glow(c, 12, -19 + b, 8, '255,120,60', 0.45);
    line(c, 9, -12 + b, 18, -4 + b, '#3a3430', 4);
    poly(c, [16, -6 + b, 22, -2 + b, 17, 0 + b], '#c9c0a8');
    line(c, -9, -12 + b, -15, -4 + b, '#3a3430', 4);
  },
  shellback(c, b, lg, t, o) {
    const sh = o && o.shell > T;
    if (!sh) {
      for (const [x, s] of [
        [-10, 1],
        [-4, -1],
        [4, 1],
        [10, -1],
      ])
        line(c, x, -6, x + lg * s, 0, '#c9603a', 3);
      ell(c, 15, -10 + b, 6, 5, '#d9704a');
      circ(c, 17, -12 + b, 1.4, '#111');
      line(c, 18, -8 + b, 24, -12 + b, '#c9603a', 3);
      poly(c, [22, -14 + b, 27, -15 + b, 25, -10 + b], '#e08060');
    }
    const y = sh ? -8 : -12 + b;
    ell(c, 0, y, 17, sh ? 9 : 11, '#6a7a6a');
    ell(c, -3, y - 3, 12, 6, '#8a9a8a');
    for (const [x, yy, r] of [
      [-8, -2, 2.4],
      [2, -5, 2],
      [8, -1, 2.6],
      [-2, 1, 1.8],
    ])
      circ(c, x, y + yy, r, '#e8e0cc');
    if (sh) {
      c.strokeStyle = 'rgba(220,235,245,.8)';
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, y, 20, 12, 0, 3.4, 6);
      c.stroke();
      glow(c, 0, y, 24, '200,220,235', 0.25);
    }
  },
  siren(c, b, lg, t, o) {
    const sg = o && o.song > 0,
      sw = Math.sin(t * 3) * 2;
    ell(c, 0, -3, 14, 4, 'rgba(150,220,240,.55)');
    c.strokeStyle = 'rgba(200,240,255,.7)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.ellipse(0, -3, 10 + sw, 3, 0, 0, 7);
    c.stroke();
    poly(c, [-7, -4, 7, -4, 5, -26 + b, -5, -26 + b], '#5a9ab8');
    poly(c, [0, -26 + b, 5, -26 + b, 7, -4, 2, -4], 'rgba(0,0,0,.15)');
    for (let i = 0; i < 4; i++)
      line(
        c,
        -6 + i * 1.5,
        -34 + b,
        -10 + i * 1.2 + sw,
        -14 + b + i * 2,
        ['#2a6a5a', '#3a7a6a', '#2a5a4a', '#4a8a7a'][i],
        2.2
      );
    circ(c, 1, -31 + b, 5.5, '#b8e0e8');
    poly(c, [5, -33 + b, 10, -36 + b, 6, -29 + b], '#7ac0d0');
    circ(c, 3, -32 + b, 1.2, '#1a3a4a');
    if (sg) {
      c.fillStyle = '#ffb0e0';
      c.font = 'bold 11px sans-serif';
      for (let i = 0; i < 3; i++) {
        const p = (t * 1.5 + i / 3) % 1;
        c.globalAlpha = 1 - p;
        c.fillText('♪', 8 + p * 14, -36 - p * 22 + b);
        c.globalAlpha = 1;
      }
      glow(c, 0, -30 + b, 24, '255,170,220', 0.4);
    }
  },
  kite(c, b, lg, t) {
    const fl = Math.sin(t * 6) * 3,
      y = -26 + Math.sin(t * 2) * 4;
    c.strokeStyle = '#bfe6ff';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(-10, y + 4);
    for (let i = 1; i < 6; i++) c.lineTo(-10 - i * 5, y + 4 + Math.sin(t * 8 + i) * 4);
    c.stroke();
    poly(c, [16, y, 0, y - 9 - fl, -12, y + 2, 0, y + 10 + fl], '#3a5a9a');
    poly(c, [16, y, 0, y - 9 - fl, 0, y + 10 + fl], '#5a7aba');
    circ(c, 8, y - 1, 1.6, '#fff');
    zig(c, -4, y - 4, 6, y + 6, 'rgba(220,240,255,.8)', 1.2, 3);
    glow(c, 2, y, 14, '170,220,255', 0.3);
    ell(c, 0, -1, 9, 3, 'rgba(0,0,0,.25)');
  },
  golem(c, b, lg, t) {
    rrect(c, -10, -12, 7, 12, 2, '#b8b8c4');
    rrect(c, 3, -12, 7, 12, 2, '#b8b8c4');
    rrect(c, -14, -38 + b, 28, 28, 7, '#d8d8e2');
    rrect(c, -14, -38 + b, 10, 28, 5, '#eeeef4');
    glow(c, 0, -25 + b, 10, '120,190,255', 0.7);
    circ(c, 0, -25 + b, 3.5, '#bfe4ff');
    rrect(c, -22, -36 + b, 8, 22, 4, '#c4c4d0');
    rrect(c, 14, -36 + b, 8, 22, 4, '#c4c4d0');
    rrect(c, -8, -50 + b, 16, 12, 4, '#e2e2ea');
    c.fillStyle = '#7ab8ff';
    c.fillRect(-4, -46 + b, 10, 2.4);
    for (let i = 0; i < 3; i++) {
      const a = t * 0.8 + i * 2.1;
      ell(c, Math.cos(a) * 18, -44 + b + Math.sin(a) * 4, 6, 3, 'rgba(255,255,255,.55)');
    }
  },
  thrall(c, b, lg, t) {
    legs2(c, '#2a2220', lg);
    poly(c, [-9, -7, 9, -7, 7, -28 + b, -7, -28 + b], '#2e2624');
    for (const [x1, y1, x2, y2] of [
      [-5, -24, -1, -14],
      [3, -26, 5, -16],
      [-2, -12, 4, -9],
    ])
      line(c, x1, y1 + b, x2, y2 + b, '#ff8a3d', 1.4);
    circ(c, 1, -33 + b, 6.5, '#3a302c');
    circ(c, 3, -34 + b, 1.4, '#ffb050');
    circ(c, 0, -34 + b, 1.2, '#ffb050');
    glow(c, 1, -33 + b, 10, '255,140,60', 0.3);
    line(c, 8, -20 + b, 15, -12 + b, '#2e2624', 3);
    line(c, -8, -20 + b, -13, -10 + b, '#2e2624', 3);
    glow(c, 0, -20 + b, 14, '255,120,40', 0.15 + 0.1 * Math.sin(t * 5));
  },
  hound(c, b, lg, t) {
    line(c, -9, -6, -9 + lg, 0, '#2a1e1a', 3);
    line(c, 9, -6, 9 - lg, 0, '#2a1e1a', 3);
    line(c, -5, -6, -5 - lg, 0, '#3a2a24', 3);
    line(c, 5, -6, 5 + lg, 0, '#3a2a24', 3);
    ell(c, 0, -12 + b, 14, 7, '#3a2a24');
    ell(c, 14, -16 + b, 6.5, 5.5, '#3a2a24');
    poly(c, [17, -18 + b, 26, -14 + b, 17, -12 + b], '#2a1e1a');
    circ(c, 16, -17 + b, 1.4, '#ffcf5a');
    for (let i = 0; i < 5; i++) {
      const x = -8 + i * 4;
      poly(
        c,
        [x - 2, -17 + b, x, -24 - Math.sin(t * 12 + i) * 3 + b, x + 2, -17 + b],
        i % 2 ? '#ff8a3d' : '#ffcf5a'
      );
    }
    c.strokeStyle = '#ff8a3d';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-13, -13 + b);
    c.quadraticCurveTo(-22, -16 + b, -24, -24 + b);
    c.stroke();
    glow(c, 0, -16 + b, 16, '255,130,50', 0.3);
  },
  torcher(c, b, lg, t) {
    SPR2.thrall(c, b, lg, t);
    ell(c, -10, -16 + b, 5, 6, '#5a4030');
    circ(c, -10, -20 + b, 2, '#ff8a3d');
    line(c, 9, -18 + b, 14, -34 + b, '#5a3d22', 2.5);
    const fl = Math.sin(t * 16) * 2;
    poly(c, [11, -34 + b, 17, -34 + b, 14 + fl, -44 + b], '#ffcf5a');
    poly(c, [12, -34 + b, 16, -34 + b, 14, -40 + b], '#ff6a2a');
    glow(c, 14, -38 + b, 16, '255,160,60', 0.6);
  },
  herald(c, b, lg, t) {
    legs2(c, '#1e1816', lg);
    poly(c, [-12, 0, 12, 0, 8, -34 + b, -8, -34 + b], '#2a2220');
    poly(c, [0, -34 + b, 8, -34 + b, 12, 0, 4, 0], 'rgba(0,0,0,.25)');
    for (let i = -11; i < 12; i += 4) poly(c, [i, 0, i + 3, 0, i + 1.5, 4], '#ff6a2a');
    line(c, -6, -30 + b, -2, -14 + b, '#ff8a3d', 1.4);
    line(c, 4, -30 + b, 6, -12 + b, '#ff8a3d', 1.4);
    circ(c, 0, -40 + b, 7, '#3a302c');
    circ(c, 3, -41 + b, 1.5, '#fff0a0');
    circ(c, -1, -41 + b, 1.4, '#fff0a0');
    for (let i = 0; i < 5; i++) {
      const x = -6 + i * 3,
        h = 6 + Math.sin(t * 10 + i) * 2.5;
      poly(c, [x - 1.6, -46 + b, x, -46 - h + b, x + 1.6, -46 + b], i % 2 ? '#ffcf5a' : '#ff6a2a');
    }
    glow(c, 0, -50 + b, 16, '255,160,60', 0.5);
    line(c, -12, -22 + b, -14, -58 + b, '#5a3d22', 2.5);
    poly(c, [-14, -58 + b, -2, -54 + b, -14, -44 + b], '#8a2a1a');
    circ(c, -9, -51 + b, 2, '#ffcf5a');
  },
  echo(c, b, lg, t, o) {
    const rgb = (o && o.rgb) || '200,200,255',
      done = pl && o && lore()[o.echo],
      p = 0.5 + 0.5 * Math.sin(t * 2);
    ell(c, 0, 1, 16, 5, 'rgba(0,0,0,.3)');
    poly(c, [-11, 0, 11, 0, 8, -40, 2, -48, -6, -44, -9, -36], '#6a6a74');
    poly(c, [2, -48, 8, -40, 11, 0, 3, 0], 'rgba(0,0,0,.2)');
    for (const [x, y] of [
      [-6, -8],
      [6, -14],
      [-4, -30],
    ])
      circ(c, x, y, 2.4, '#4a6a3a');
    c.strokeStyle = `rgba(${rgb},${done ? 0.45 : 0.7 + 0.3 * p})`;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-3, -34);
    c.lineTo(0, -26);
    c.lineTo(3, -34);
    c.moveTo(0, -26);
    c.lineTo(0, -16);
    c.moveTo(-4, -20);
    c.lineTo(4, -20);
    c.stroke();
    glow(c, 0, -26, done ? 14 : 22 + 6 * p, rgb, done ? 0.2 : 0.45);
  },
  /* the Greenmarch (Act 2) */
  barkling(c, b, lg, t) {
    const sw = Math.sin(t * 3) * 2;
    line(c, -5, -10, -7 + lg, 0, '#4a3422', 4);
    line(c, 5, -10, 7 - lg, 0, '#4a3422', 4);
    rrect(c, -9, -34 + b, 18, 26, 6, '#5a4028');
    rrect(c, -9, -34 + b, 7, 26, 4, '#6e5034');
    line(c, -8, -26 + b, -20, -34 + b + sw, '#4a3422', 3.5);
    line(c, -18, -32 + b + sw, -24, -40 + b + sw, '#4a3422', 2);
    line(c, 8, -26 + b, 20, -32 + b - sw, '#4a3422', 3.5);
    line(c, 18, -31 + b - sw, 24, -38 + b - sw, '#4a3422', 2);
    for (const [x, y, r] of [
      [-8, -40, 8],
      [7, -42, 9],
      [0, -48, 8],
    ])
      circ(c, x, y + b, r, '#3a6a2c');
    circ(c, -5, -42 + b, 4, '#4f8a38');
    circ(c, -3.5, -26 + b, 1.8, '#c8ff8a');
    circ(c, 3.5, -26 + b, 1.8, '#c8ff8a');
    line(c, -3, -20 + b, 3, -20 + b, '#2a1a10', 1.5);
  },
  mossbear(c, b, lg, t) {
    line(c, -12, -8, -12 + lg, 0, '#3a2a1e', 6);
    line(c, 12, -8, 12 - lg, 0, '#3a2a1e', 6);
    line(c, -6, -8, -6 - lg, 0, '#4a3626', 6);
    line(c, 8, -8, 8 + lg, 0, '#4a3626', 6);
    ell(c, 0, -17 + b, 21, 13, '#5a4230');
    ell(c, -3, -25 + b, 17, 7, '#4a7a34');
    for (let i = -14; i < 10; i += 5)
      circ(c, i, -28 + b + Math.sin(i) * 1.5, 3, i % 2 ? '#5a8a3c' : '#3f6a2c');
    ell(c, 19, -19 + b, 10, 9, '#5a4230');
    ell(c, 27, -16 + b, 5, 4, '#7a5a40');
    circ(c, 30, -17 + b, 1.5, '#1a1008');
    circ(c, 21, -22 + b, 1.6, '#111');
    circ(c, 15, -27 + b, 3.2, '#4a3424');
  },
  cutter(c, b, lg, t, o) {
    legs2(c, '#3a2e24', lg);
    rrect(c, -7, -27 + b, 14, 18, 3, '#9a3a2a');
    for (let i = 0; i < 3; i++) line(c, -7, -24 + i * 5 + b, 7, -24 + i * 5 + b, 'rgba(30,10,8,.45)', 1.5);
    line(c, -2, -27 + b, -2, -9 + b, 'rgba(30,10,8,.45)', 1.5);
    line(c, 3, -27 + b, 3, -9 + b, 'rgba(30,10,8,.45)', 1.5);
    circ(c, 0, -32 + b, 6, '#d9a982');
    poly(c, [-6, -34 + b, 6, -34 + b, 4, -39 + b, -4, -39 + b], '#5a3a22');
    ell(c, 0, -27 + b, 5, 3, '#6a4a2a');
    line(c, 6, -22 + b, 16, -34 + b, '#6a4a2a', 2.5);
    poly(c, [13, -38 + b, 21, -36 + b, 19, -30 + b, 14, -32 + b], '#b0b6bc');
    glow(c, -9, -18 + b, 8, '255,150,60', 0.5 + 0.2 * Math.sin(t * 9));
    circ(c, -9, -18 + b, 2.5, '#ffb050');
  },
  stag(c, b, lg, t) {
    line(c, -11, -12, -11 + lg, 0, '#5a4232', 3);
    line(c, 11, -12, 11 - lg, 0, '#5a4232', 3);
    line(c, -6, -12, -6 - lg, 0, '#6a5040', 3);
    line(c, 7, -12, 7 + lg, 0, '#6a5040', 3);
    ell(c, 0, -18 + b, 16, 8, '#8a6a4a');
    ell(c, 0, -14 + b, 12, 3.5, '#c8b090');
    line(c, 11, -22 + b, 17, -32 + b, '#8a6a4a', 6);
    ell(c, 20, -33 + b, 7, 4.5, '#8a6a4a');
    circ(c, 22, -34 + b, 1.4, '#111');
    c.strokeStyle = '#d8ccb0';
    c.lineWidth = 2.2;
    c.lineCap = 'round';
    c.beginPath();
    for (const s of [-1, 1]) {
      c.moveTo(17, -37 + b);
      c.quadraticCurveTo(14 + s * 2, -52 + b, 8 + s * 6, -60 + b);
      c.moveTo(15 + s, -46 + b);
      c.lineTo(5 + s * 3, -50 + b);
      c.moveTo(13 + s * 2, -53 + b);
      c.lineTo(20 + s * 3, -60 + b);
    }
    c.stroke();
    for (const [x, y] of [
      [-6, -22],
      [3, -24],
    ])
      circ(c, x, y + b, 2, 'rgba(120,200,100,.6)');
  },
  thornheart(c, b, lg, t) {
    const sw = Math.sin(t * 1.6) * 3,
      p = 0.5 + 0.5 * Math.sin(t * 2.2);
    line(c, -8, -14, -12 + lg, 0, '#3a2a1c', 7);
    line(c, 8, -14, 12 - lg, 0, '#3a2a1c', 7);
    for (const a of [-2.7, -0.4]) line(c, 0, -4, Math.cos(a) * 22, -2 - Math.sin(a) * 3, '#3a2a1c', 3);
    rrect(c, -14, -50 + b, 28, 40, 9, '#4a3624');
    rrect(c, -14, -50 + b, 10, 40, 6, '#5c4430');
    line(c, -12, -40 + b, -30, -52 + b + sw, '#3a2a1c', 5);
    line(c, -28, -50 + b + sw, -36, -62 + b + sw, '#3a2a1c', 3);
    line(c, 12, -40 + b, 30, -50 + b - sw, '#3a2a1c', 5);
    line(c, 28, -48 + b - sw, 36, -60 + b - sw, '#3a2a1c', 3);
    for (const [x, y, r, col] of [
      [-14, -56, 12, '#2a5a2c'],
      [14, -58, 12, '#2a5a2c'],
      [0, -64, 13, '#336a34'],
    ])
      circ(c, x, y + b, r, col);
    c.strokeStyle = '#6a5038';
    c.lineWidth = 2.5;
    c.lineCap = 'round';
    c.beginPath();
    for (const s of [-1, 1]) {
      c.moveTo(s * 6, -70 + b);
      c.quadraticCurveTo(s * 10, -84 + b, s * 20, -90 + b);
      c.moveTo(s * 9, -80 + b);
      c.lineTo(s * 3, -88 + b);
    }
    c.stroke();
    glow(c, 0, -32 + b, 18 + 6 * p, '150,240,130', 0.55);
    circ(c, 0, -32 + b, 4 + p, '#d8ffb0');
    circ(c, -5, -44 + b, 1.8, '#c8ff8a');
    circ(c, 5, -44 + b, 1.8, '#c8ff8a');
  },
  /* the Lost Hills (Act 3) */
  lynx(c, b, lg, t) {
    line(c, -10, -9, -10 + lg, 0, '#8a7e70', 3);
    line(c, 10, -9, 10 - lg, 0, '#8a7e70', 3);
    line(c, -5, -9, -5 - lg, 0, '#9a8e80', 3);
    line(c, 6, -9, 6 + lg, 0, '#9a8e80', 3);
    ell(c, 0, -14 + b, 15, 7, '#a89a88');
    for (let i = -10; i < 10; i += 5) circ(c, i, -16 + b, 1.6, 'rgba(60,50,40,.5)');
    ell(c, 15, -19 + b, 7, 6, '#a89a88');
    poly(c, [11, -24 + b, 13, -32 + b, 15, -24 + b], '#a89a88');
    poly(c, [16, -24 + b, 18, -32 + b, 20, -24 + b], '#a89a88');
    line(c, 13, -32 + b, 13, -35 + b, '#2a2420', 1.5);
    line(c, 18, -32 + b, 18, -35 + b, '#2a2420', 1.5);
    circ(c, 18, -20 + b, 1.5, '#e8d060');
    ell(c, 20, -16 + b, 3, 2, '#e8dcc8');
    line(c, -14, -15 + b, -19, -21 + b, '#a89a88', 3);
    circ(c, -19, -21 + b, 2, '#2a2420');
  },
  ram(c, b, lg, t) {
    line(c, -10, -10, -10 + lg, 0, '#4a4038', 3.5);
    line(c, 10, -10, 10 - lg, 0, '#4a4038', 3.5);
    line(c, -5, -10, -5 - lg, 0, '#5a5048', 3.5);
    line(c, 6, -10, 6 + lg, 0, '#5a5048', 3.5);
    ell(c, 0, -17 + b, 17, 10, '#d8ccb4');
    for (let i = -12; i < 12; i += 6) circ(c, i, -24 + b, 5, '#e6dcc6');
    ell(c, 17, -20 + b, 7, 6, '#4a4038');
    c.strokeStyle = '#a8946a';
    c.lineWidth = 3.5;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(14, -24 + b, 6, Math.PI * 1.1, Math.PI * 2.4);
    c.stroke();
    circ(c, 20, -21 + b, 1.3, '#e8d060');
  },
  cairnfolk(c, b, lg, t, o) {
    line(c, -3, -10, -3 + lg * 0.6, 0, '#3a2e24', 3);
    line(c, 3, -10, 3 - lg * 0.6, 0, '#3a2e24', 3);
    rrect(c, -7, -28 + b, 14, 19, 3, '#5a6a3a');
    for (let i = 0; i < 3; i++) line(c, -7, -24 + i * 6 + b, 7, -24 + i * 6 + b, 'rgba(120,40,30,.55)', 1.5);
    line(c, -1, -28 + b, -1, -9 + b, 'rgba(120,40,30,.55)', 1.5);
    circ(c, 0, -33 + b, 6, '#c99a72');
    poly(c, [-6, -35 + b, 6, -35 + b, 5, -40 + b, -5, -40 + b], '#8a5a2a');
    line(c, 6, -24 + b, 16, -44 + b, '#6a4a2a', 2.5);
    poly(c, [14, -46 + b, 18, -46 + b, 16, -52 + b], '#c0c6ce');
    circ(c, -9, -21 + b, 7, '#7a5a3a');
    circ(c, -9, -21 + b, 2.5, '#c0a060');
    line(c, -9, -28 + b, -9, -14 + b, 'rgba(0,0,0,.25)', 1);
  },
  sstone(c, b, lg, t) {
    const p = 0.5 + 0.5 * Math.sin(t * 5);
    ell(c, 0, 1, 12, 4, 'rgba(0,0,0,.35)');
    rrect(c, -8, -30, 16, 31, 5, '#8a8272');
    rrect(c, -8, -30, 6, 31, 3, '#a09888');
    glow(c, 0, -16, 18 + 6 * p, '240,220,160', 0.4);
    for (const [x, y] of [
      [0, -24],
      [-2, -16],
      [2, -8],
    ])
      circ(c, x, y, 1.6 + p, '#fff2c0');
  },
  stonesong(c, b, lg, t) {
    const sw = Math.sin(t * 1.3) * 2,
      p = 0.5 + 0.5 * Math.sin(t * 2);
    ell(c, -10, -6, 12, 8, '#6e685c');
    ell(c, 10, -6, 12, 8, '#6e685c');
    for (const [x, y, rx, ry, col] of [
      [0, -24, 20, 14, '#8a8272'],
      [-3, -44, 17, 12, '#9a9282'],
      [2, -62, 14, 10, '#8a8272'],
      [0, -76, 10, 8, '#a49c8c'],
    ])
      ell(c, x, y + b, rx, ry, col);
    ell(c, -22, -40 + b + sw, 9, 7, '#7e786a');
    ell(c, -28, -28 + b + sw, 8, 7, '#7e786a');
    ell(c, 22, -40 + b - sw, 9, 7, '#7e786a');
    ell(c, 28, -28 + b - sw, 8, 7, '#7e786a');
    glow(c, 0, -44 + b, 22 + 6 * p, '240,220,160', 0.45);
    for (const [x, y] of [
      [-6, -46],
      [5, -42],
      [0, -26],
      [-2, -62],
    ])
      line(c, x - 3, y + b, x + 3, y + b - 2, '#fff2c0', 2);
    circ(c, -4, -78 + b, 1.8, '#fff2c0');
    circ(c, 4, -78 + b, 1.8, '#fff2c0');
  },
  /* a scorpion of the salt pans, its shell turned to glass */
  glassback(c, b, lg, t) {
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const x = -6 + i * 6,
          k = (i % 2 ? lg : -lg) * 0.6;
        line(c, x, -8 + b, x + s * 4 + k, -1, '#5a6a72', 2);
        line(c, x + s * 4 + k, -1, x + s * 9 + k, 1, '#5a6a72', 2);
      }
    ell(c, 0, 0, 16, 4, 'rgba(0,0,0,.3)');
    ell(c, 0, -9 + b, 12, 7, '#8aa4b0');
    ell(c, -3, -11 + b, 6, 3, 'rgba(230,250,255,.55)');
    for (let i = 0; i < 4; i++)
      ell(c, -10 - i * 4, -10 + b - i * 4, 4 - i * 0.4, 3.5 - i * 0.4, i % 2 ? '#9ab4c0' : '#8aa4b0');
    poly(c, [-24, -26 + b, -18, -30 + b, -20, -22 + b], '#d8f0ff');
    for (const s of [-1, 1]) {
      line(c, 8, -8 + b + s * 2, 15, -12 + b + s * 6, '#7a949e', 2.5);
      ell(c, 17, -12 + b + s * 7, 4, 2.5, '#9ab4c0');
    }
    circ(c, 10, -11 + b, 1.2, '#1a2228');
  },
  /* a burning lens, turning slowly where the Glass Saint raised it */
  prism(c, b, lg, t) {
    const a = t * 1.5,
      p = 0.5 + 0.5 * Math.sin(t * 6);
    ell(c, 0, 1, 12, 4, 'rgba(0,0,0,.3)');
    glow(c, 0, -22, 26 + 6 * p, '255,200,140', 0.5);
    const w = 10 * Math.abs(Math.cos(a)) + 3;
    poly(c, [0, -42, w, -22, 0, -4, -w, -22], 'rgba(210,240,255,.85)');
    poly(c, [0, -42, w, -22, 0, -22], 'rgba(255,255,255,.6)');
    circ(c, 0, -22, 2 + p * 2, '#fff2c0');
  },
  /* the warden of the ash road: a woman of glass, holding up a lamp she has not set down in a thousand years */
  glasssaint(c, b, lg, t) {
    const p = 0.5 + 0.5 * Math.sin(t * 2.2),
      sw = Math.sin(t * 0.9) * 2;
    ell(c, 0, 0, 26, 7, 'rgba(0,0,0,.35)');
    glow(c, 0, -50 + b, 60 + 8 * p, '200,235,255', 0.35);
    poly(c, [-24, 0, -12, -58 + b, 12, -58 + b, 24, 0], 'rgba(170,215,235,.8)');
    poly(c, [0, -58 + b, 12, -58 + b, 24, 0, 6, 0], 'rgba(230,250,255,.45)');
    for (let i = 0; i < 5; i++) line(c, -18 + i * 9, -2, -10 + i * 5, -54 + b, 'rgba(120,170,200,.5)', 1);
    ell(c, 0, -62 + b, 10, 6, 'rgba(190,230,250,.85)');
    circ(c, 0, -72 + b, 9, 'rgba(210,240,255,.9)');
    ell(c, -3, -75 + b, 3, 4, 'rgba(255,255,255,.7)');
    poly(c, [-9, -76 + b, 0, -90 + b, 9, -76 + b, 6, -70 + b, -6, -70 + b], 'rgba(190,230,250,.7)');
    line(c, -8, -62 + b, -22, -38 + b + sw, 'rgba(180,225,245,.9)', 5);
    line(c, 8, -62 + b, 18, -86 + b - sw, 'rgba(180,225,245,.9)', 5);
    line(c, 18, -86 + b - sw, 18, -96 + b - sw, '#5a5048', 2);
    rrect(c, 12, -112 + b - sw, 12, 14, 3, 'rgba(255,230,170,.9)');
    glow(c, 18, -105 + b - sw, 30 + 10 * p, '255,220,150', 0.7);
    circ(c, 18, -105 + b - sw, 3 + p, '#fff6d0');
  },
  /* ----- Saga 1: every creature its own look ----- */
  /* Brindle, the old boar of Thornwood: striped, scarred, one tusk snapped off */
  brindle(c, b, lg, t) {
    legs2(c, '#3a2a1e', lg);
    ell(c, 0, -15 + b, 19, 11, '#6a4a30');
    for (let i = -14; i < 14; i += 5) line(c, i, -24 + b, i + 3, -7 + b, 'rgba(30,18,10,.55)', 2.2);
    poly(c, [-14, -24 + b, -6, -31 + b, 4, -30 + b, 10, -24 + b], '#4a3020');
    ell(c, 18, -15 + b, 8, 7, '#5a3e28');
    ell(c, 25, -13 + b, 3.5, 3, '#c9906a');
    line(c, 21, -11 + b, 25, -19 + b, '#efe4cc', 2.4);
    line(c, 16, -11 + b, 17, -15 + b, '#efe4cc', 2.4);
    line(c, 6, -22 + b, 12, -18 + b, '#d8b0a0', 1.4);
    circ(c, 18, -18 + b, 1.6, '#ff6a3a');
  },
  /* Vesk, the bandit captain: red cloak, feathered hat, a knife in each hand */
  vesk(c, b, lg, t) {
    legs2(c, '#2a2220', lg);
    poly(c, [-9, -30 + b, 9, -30 + b, 12, -6 + b, -12, -6 + b], '#8a2424');
    rrect(c, -6, -29 + b, 12, 18, 3, '#4a3a2a');
    line(c, -6, -18 + b, 6, -18 + b, '#2a2018', 2.5);
    circ(c, 0, -35 + b, 6, '#c99a72');
    line(c, -5, -37 + b, 5, -37 + b, '#1a1410', 2);
    ell(c, 0, -40 + b, 10, 3, '#2a2420');
    rrect(c, -5, -46 + b, 10, 6, 2, '#2a2420');
    line(c, 5, -44 + b, 14, -52 + b, '#e8c84a', 2);
    for (const s of [-1, 1]) {
      line(c, s * 8, -24 + b, s * 14, -14 + b, '#c99a72', 3);
      line(c, s * 14, -14 + b, s * 17, -8 + b, '#d0d6de', 2);
    }
  },
  /* the Vein Mother's brood: little pink crystal spiders */
  spiderling(c, b, lg, t) {
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const x = -4 + i * 4,
          k = (i % 2 ? lg : -lg) * 0.6;
        line(c, x, -5 + b, x + s * 6 + k, -1, '#c86aa8', 1.4);
        line(c, x + s * 6 + k, -1, x + s * 9 + k, 1, '#c86aa8', 1.4);
      }
    ell(c, -3, -6 + b, 6, 4.5, '#e08ac8');
    poly(c, [-6, -8 + b, -3, -14 + b, 0, -8 + b], '#ffc8ec');
    circ(c, 4, -6 + b, 3.2, '#c86aa8');
    circ(c, 5.5, -7 + b, 0.9, '#fff');
  },
  /* Geodus: a geode on legs, its shell cracked open on a heart of violet crystal */
  geodus(c, b, lg, t) {
    const p = 0.5 + 0.5 * Math.sin(t * 3);
    rrect(c, -10, -10, 7, 10, 2, '#5a5048');
    rrect(c, 4, -10, 7, 10, 2, '#5a5048');
    ell(c, 0, -24 + b, 18, 16, '#7a6e62');
    ell(c, -4, -28 + b, 8, 6, '#8a7e72');
    poly(c, [-6, -36 + b, 8, -34 + b, 12, -20 + b, 2, -12 + b, -8, -18 + b], '#2a1a3a');
    for (const [x, y, h] of [
      [-2, -16, 12],
      [4, -18, 14],
      [8, -22, 9],
      [-5, -24, 8],
    ])
      poly(c, [x - 2.5, y + b, x, y - h + b, x + 2.5, y + b], '#b07ae8');
    glow(c, 2, -24 + b, 20 + 6 * p, '190,130,255', 0.45);
  },
  /* Greenmarch tusker: moss down its back, tusks like sickles */
  tboar(c, b, lg, t) {
    legs2(c, '#3a3020', lg);
    ell(c, 0, -14 + b, 17, 10, '#5a4a32');
    for (let i = -12; i < 12; i += 4) ell(c, i, -23 + b, 4, 3, i % 8 ? '#4e7a34' : '#5e8a3e');
    ell(c, 17, -14 + b, 7, 6, '#4a3c28');
    ell(c, 23, -12 + b, 3, 2.6, '#a88a6a');
    for (const dx of [0, -4]) {
      c.strokeStyle = '#f0e6d0';
      c.lineWidth = 2.2;
      c.beginPath();
      c.arc(19 + dx, -16 + b, 6, Math.PI * 0.2, Math.PI * 0.85);
      c.stroke();
    }
    circ(c, 17, -17 + b, 1.4, '#1a1410');
  },
  /* Greenmarch wolf: lean, moss-grey, a dark saddle and a thick ruff */
  gwolf(c, b, lg, t) {
    line(c, -10, -9, -10 + lg, 0, '#4a5040', 3);
    line(c, 10, -9, 10 - lg, 0, '#4a5040', 3);
    line(c, -5, -9, -5 - lg, 0, '#5a6050', 3);
    line(c, 6, -9, 6 + lg, 0, '#5a6050', 3);
    ell(c, 0, -14 + b, 15, 7, '#7a8270');
    ell(c, -2, -18 + b, 10, 4, '#3a4232');
    ell(c, 12, -17 + b, 8, 8, '#8a9280');
    poly(c, [16, -20 + b, 27, -15 + b, 16, -12 + b], '#7a8270');
    poly(c, [12, -24 + b, 14, -31 + b, 17, -23 + b], '#5a6050');
    circ(c, 17, -18 + b, 1.4, '#e8d060');
    line(c, -14, -15 + b, -22, -12 + b + Math.sin(t * 4) * 2, '#6a7260', 4);
  },
  /* bramble of the Greenmarch: a walking tangle of thorn and blackberry, taller than a man */
  bramble(c, b, lg, t) {
    for (const s of [-1, 1]) line(c, s * 4, -10, s * 6 + lg * s * 0.5, 0, '#3a2a1a', 3);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.28 + t * 0.3,
        r = 9 + (i % 3) * 3;
      ell(c, Math.cos(a) * r * 0.6, -26 + b + Math.sin(a) * r, 7, 6, i % 2 ? '#2e4a24' : '#3a5a2c');
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.28;
      line(
        c,
        Math.cos(a) * 10,
        -26 + b + Math.sin(a) * 14,
        Math.cos(a) * 15,
        -26 + b + Math.sin(a) * 19,
        '#6a4a2a',
        1.5
      );
    }
    for (const [x, y] of [
      [-5, -30],
      [4, -22],
      [7, -34],
      [-8, -20],
    ])
      circ(c, x, y + b, 2.2, '#2a1030');
    line(c, 8, -26 + b, 20, -32 + b + Math.sin(t * 3) * 3, '#3a5a2c', 2.5);
  },
  /* rootling: a sapling pulled up by its own roots, two leaves for a head */
  rootling(c, b, lg, t) {
    for (const [dx, k] of [
      [-5, 1],
      [0, -1],
      [5, 1],
    ])
      line(c, dx * 0.4, -8, dx + lg * k * 0.6, 0, '#6a4a2a', 2);
    rrect(c, -3, -24 + b, 6, 17, 2, '#7a5a34');
    line(c, -3, -18 + b, -9, -24 + b + Math.sin(t * 5) * 2, '#6a4a2a', 1.8);
    line(c, 3, -16 + b, 9, -22 + b - Math.sin(t * 5) * 2, '#6a4a2a', 1.8);
    poly(c, [0, -24 + b, -9, -32 + b, -2, -34 + b], '#6aaa4a');
    poly(c, [0, -24 + b, 9, -32 + b, 2, -34 + b], '#7aba5a');
    circ(c, -1.5, -20 + b, 1, '#e8f0a0');
    circ(c, 1.5, -20 + b, 1, '#e8f0a0');
  },
  /* Old Greyback: a lynx gone white at the muzzle, bigger than any other, one ear torn */
  greyback(c, b, lg, t) {
    line(c, -12, -11, -12 + lg, 0, '#6a6660', 4);
    line(c, 12, -11, 12 - lg, 0, '#6a6660', 4);
    line(c, -6, -11, -6 - lg, 0, '#7a7670', 4);
    line(c, 7, -11, 7 + lg, 0, '#7a7670', 4);
    ell(c, 0, -17 + b, 19, 9, '#9a968e');
    for (let i = -14; i < 14; i += 4) line(c, i, -24 + b, i + 2, -18 + b, 'rgba(50,48,44,.45)', 1.6);
    ell(c, 18, -22 + b, 9, 8, '#a8a49c');
    ell(c, 24, -18 + b, 4, 3, '#efece4');
    poly(c, [13, -28 + b, 15, -38 + b, 18, -28 + b], '#9a968e');
    poly(c, [19, -28 + b, 21, -34 + b, 23, -30 + b], '#9a968e');
    line(c, 15, -38 + b, 15, -42 + b, '#2a2420', 1.5);
    circ(c, 21, -23 + b, 1.6, '#a8e0e8');
    line(c, 16, -26 + b, 20, -18 + b, '#d8b0a0', 1.2);
    line(c, -18, -18 + b, -24, -24 + b, '#9a968e', 3.5);
  },
  /* carrion kite of the hills: brown wings, a bare red head */
  ckite(c, b, lg, t) {
    const fl = Math.sin(t * 5) * 4,
      y = -30 + Math.sin(t * 1.6) * 4;
    ell(c, 0, -1, 10, 3, 'rgba(0,0,0,.25)');
    poly(c, [-2, y, -20, y - 8 - fl, -26, y - 2 - fl, -6, y + 4], '#5a4030');
    poly(c, [2, y, 20, y - 8 - fl, 26, y - 2 - fl, 6, y + 4], '#6a4a36');
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++)
        line(c, s * (14 + i * 4), y - 6 - fl, s * (16 + i * 4), y - 1 - fl, '#3a2a20', 1.5);
    ell(c, 0, y + 1, 6, 4, '#6a4a36');
    poly(c, [-4, y + 3, 0, y + 10, 4, y + 3], '#4a3426');
    circ(c, 6, y - 3, 3, '#c86a5a');
    poly(c, [8, y - 4, 12, y - 2, 8, y - 1], '#e8c060');
    circ(c, 6.5, y - 4, 0.8, '#1a1410');
  },
  /* rubble crawler: a crab of stacked stones, wearing stolen cairn stones on its back */
  rubble(c, b, lg, t) {
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const x = -6 + i * 6,
          k = (i % 2 ? lg : -lg) * 0.5;
        line(c, x, -6 + b, x + s * 6 + k, -1, '#5a564e', 2.6);
      }
    ell(c, 0, -9 + b, 14, 7, '#7a766c');
    for (const [x, y, r, col] of [
      [-6, -15, 6, '#8a8678'],
      [3, -16, 7, '#9a968a'],
      [-1, -23, 5, '#a8a294'],
      [7, -22, 4, '#8a8678'],
    ])
      ell(c, x, y + b, r, r * 0.7, col);
    for (const s of [-1, 1]) ell(c, 14, -9 + b + s * 4, 4, 3, '#6a665e');
    circ(c, 11, -12 + b, 1.2, '#f0d070');
  },
  /* crag bear: grey-brown, a white blaze on its chest, lichen and stones caught in its coat */
  cragbear(c, b, lg, t) {
    legs2(c, '#3a342e', lg);
    ell(c, 0, -20 + b, 21, 14, '#6e665c');
    ell(c, 8, -16 + b, 8, 8, '#e8e2d6');
    for (const [x, y] of [
      [-10, -28],
      [-2, -32],
      [-14, -20],
    ])
      ell(c, x, y + b, 4, 3, '#8a8a7a');
    for (const [x, y] of [
      [-6, -26],
      [2, -27],
    ])
      circ(c, x, y + b, 2, '#9ab07a');
    ell(c, 20, -24 + b, 9, 8, '#7a7268');
    circ(c, 16, -31 + b, 3, '#6e665c');
    ell(c, 27, -22 + b, 3.5, 2.6, '#2a2420');
    circ(c, 21, -26 + b, 1.4, '#1a1410');
  },
  /* Garrow the Unbowed: bare-armed, blue woad, a bone necklace and a spear taller than he is */
  garrow(c, b, lg, t) {
    line(c, -4, -12, -4 + lg * 0.6, 0, '#3a2e24', 3.5);
    line(c, 4, -12, 4 - lg * 0.6, 0, '#3a2e24', 3.5);
    rrect(c, -9, -16 + b, 18, 8, 2, '#4a5a2a');
    rrect(c, -8, -34 + b, 16, 19, 4, '#c99a72');
    for (let i = 0; i < 3; i++) line(c, -6 + i * 5, -32 + b, -4 + i * 5, -20 + b, '#3a5a9a', 2);
    for (let i = -6; i <= 6; i += 3) poly(c, [i - 1, -33 + b, i + 1, -33 + b, i, -29 + b], '#efe6d0');
    circ(c, 0, -40 + b, 6.5, '#c99a72');
    line(c, -4, -42 + b, 4, -38 + b, '#3a5a9a', 2);
    for (let i = 0; i < 4; i++) line(c, -5 + i * 3, -46 + b, -7 + i * 3, -36 + b, '#6a4a2a', 2);
    line(c, -14, -34 + b, -14, 4, '#6a4a2a', 3);
    poly(c, [-17, -34 + b, -11, -34 + b, -14, -46 + b], '#c0c6ce');
    line(c, -8, -28 + b, -14, -24 + b, '#c99a72', 4);
  },
  /* ash hound: grey through and through, ribs showing, pale eyes, no fire left in it */
  ashhound(c, b, lg, t) {
    line(c, -9, -9, -9 + lg, 0, '#4a4642', 2.6);
    line(c, 9, -9, 9 - lg, 0, '#4a4642', 2.6);
    line(c, -4, -9, -4 - lg, 0, '#5a5652', 2.6);
    line(c, 5, -9, 5 + lg, 0, '#5a5652', 2.6);
    ell(c, 0, -14 + b, 13, 6, '#8a8682');
    for (let i = -6; i <= 6; i += 3) line(c, i, -17 + b, i + 1, -11 + b, 'rgba(40,36,32,.55)', 1.2);
    ell(c, 12, -17 + b, 6, 6, '#9a9692');
    poly(c, [15, -19 + b, 25, -15 + b, 15, -13 + b], '#8a8682');
    poly(c, [10, -22 + b, 11, -29 + b, 14, -22 + b], '#7a7672');
    circ(c, 15, -18 + b, 1.4, '#e8f4ff');
    line(c, -13, -15 + b, -20, -20 + b, '#7a7672', 2);
    for (let i = 0; i < 3; i++)
      circ(
        c,
        -10 + i * 6 + Math.sin(t * 3 + i) * 2,
        -22 + b - ((t * 10 + i * 7) % 10),
        1,
        'rgba(180,176,170,.6)'
      );
  },
  /* ash husk: a hunched shape of packed ash, cracking as it walks, shedding grey flakes */
  husk(c, b, lg, t) {
    legs2(c, '#4a4642', lg);
    poly(c, [-9, -10 + b, -11, -28 + b, -4, -36 + b, 8, -32 + b, 10, -10 + b], '#7a7470');
    for (const [x0, y0, x1, y1] of [
      [-6, -30, -2, -18],
      [4, -28, 6, -14],
      [-8, -20, -3, -12],
    ])
      line(c, x0, y0 + b, x1, y1 + b, '#2a2420', 1.2);
    circ(c, 6, -34 + b, 6, '#8a8480');
    ell(c, 8, -34 + b, 2.4, 1.5, '#1a1410');
    line(c, 8, -24 + b, 14, -10 + b, '#7a7470', 4);
    line(c, -9, -24 + b, -12, -12 + b, '#7a7470', 4);
    for (let i = 0; i < 4; i++)
      circ(c, -8 + i * 5, -4 - ((t * 12 + i * 9) % 18), 1.2, 'rgba(150,144,138,.7)');
  },
  /* the Grey Widow: a glassback grown huge and old, pale as salt, with a crown of red eyes */
  widow(c, b, lg, t) {
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const x = -9 + i * 6,
          k = (i % 2 ? lg : -lg) * 0.7;
        line(c, x, -10 + b, x + s * 6 + k, -2, '#a8a8a8', 2.4);
        line(c, x + s * 6 + k, -2, x + s * 12 + k, 1, '#a8a8a8', 2.4);
      }
    ell(c, 0, 0, 22, 5, 'rgba(0,0,0,.3)');
    ell(c, 0, -12 + b, 16, 9, '#d8d8d4');
    ell(c, -4, -15 + b, 8, 4, 'rgba(255,255,255,.55)');
    for (let i = 0; i < 5; i++)
      ell(c, -14 - i * 5, -12 + b - i * 6, 5 - i * 0.4, 4 - i * 0.4, i % 2 ? '#e4e4e0' : '#cfcfcb');
    for (const dx of [-3, 3]) poly(c, [-38 + dx, -40 + b, -30 + dx, -46 + b, -33 + dx, -36 + b], '#f0f0ec');
    for (const s of [-1, 1]) ell(c, 21, -12 + b + s * 6, 5, 3.5, '#c8c8c4');
    for (const [x, y] of [
      [12, -16],
      [14, -13],
      [12, -10],
      [10, -14],
    ])
      circ(c, x, y + b, 1.4, '#e83a3a');
  },
  /* starglass shard: splinters of the star, white and blue, turning slowly round each other */
  starglass(c, b, lg, t) {
    const p = 0.5 + 0.5 * Math.sin(t * 4);
    ell(c, 0, 1, 9, 3, 'rgba(0,0,0,.25)');
    glow(c, 0, -22, 22 + 6 * p, '190,225,255', 0.45);
    for (let i = 0; i < 4; i++) {
      const a = t * 1.2 + i * 1.57,
        x = Math.cos(a) * 7,
        y = -22 + Math.sin(a) * 4 + b;
      poly(c, [x, y - 9, x + 3, y, x, y + 7, x - 3, y], i % 2 ? '#e8f6ff' : '#9ad0f0');
    }
    circ(c, 0, -22 + b, 2 + p, '#ffffff');
  },
  /* Ashborn scout: a grey hood, Cairnfolk beads and paint over red, and a sling */
  ashscout(c, b, lg, t) {
    legs2(c, '#2a2220', lg);
    rrect(c, -6, -28 + b, 12, 18, 3, '#6a5a44');
    line(c, -6, -14 + b, 6, -14 + b, '#a02828', 3);
    for (let i = -4; i <= 4; i += 2) circ(c, i, -25 + b, 1.3, i % 4 ? '#c0a060' : '#5a8ac0');
    poly(c, [-7, -32 + b, 0, -42 + b, 7, -32 + b, 5, -28 + b, -5, -28 + b], '#5a5448');
    circ(c, 1, -33 + b, 4, '#c99a72');
    line(c, -1, -34 + b, 4, -31 + b, '#3a5a9a', 1.5);
    const sw = t * 9;
    line(c, 6, -24 + b, 10 + Math.cos(sw) * 6, -30 + b + Math.sin(sw) * 6, '#4a3a2a', 1.2);
    circ(c, 10 + Math.cos(sw) * 6, -30 + b + Math.sin(sw) * 6, 1.8, '#7a7470');
  },
  /* the Ashwight of the Downs (Act 4's return quest): a barrow-dead in grave rags, cracked with embers, a bronze crown */
  ashwight(c, b, lg, t) {
    legs2(c, '#3a3430', lg);
    poly(c, [-8, -30 + b, 8, -30 + b, 11, -2 + b, -11, -2 + b], '#5a524c');
    for (let i = -8; i < 9; i += 4) line(c, i, -2 + b, i + 2, 4 + b + Math.sin(t * 3 + i) * 2, '#5a524c', 2);
    for (const [x, y] of [
      [-3, -22],
      [4, -16],
      [-5, -10],
      [2, -6],
    ])
      line(c, x, y + b, x + 3, y + 4 + b, '#ff8a3d', 1.4);
    circ(c, 0, -35 + b, 6.5, '#b8b0a4');
    circ(c, -2, -35 + b, 1.6, '#ffb060');
    circ(c, 2.5, -35 + b, 1.6, '#ffb060');
    glow(c, 0, -35 + b, 14, '255,140,60', 0.45 + 0.15 * Math.sin(t * 5));
    for (const x of [-5, 0, 5]) poly(c, [x - 2, -40 + b, x, -45 + b, x + 2, -40 + b], '#a07a3a');
    line(c, -6, -40 + b, 6, -40 + b, '#a07a3a', 2);
    line(c, 8, -24 + b, 16, -34 + b, '#5a524c', 3);
    glow(c, 17, -36 + b, 10, '255,150,60', 0.7);
    circ(c, 17, -36 + b, 3, '#ffcf5a');
  },
  /* Cretch's cutters (the Fen Road): dock knives in tarred oilskins, eel-teal scarves over their faces */
  eelknife(c, b, lg, t) {
    legs2(c, '#1e1c1a', lg);
    poly(c, [-7, -27 + b, 7, -27 + b, 8, -8 + b, -8, -8 + b], '#2c2a28');
    poly(c, [-7, -10 + b, 7, -10 + b, 9, -3 + b, -9, -3 + b], '#2c2a28');
    circ(c, 0, -32 + b, 5.5, '#c9906a');
    ell(c, 0, -29 + b, 6, 3, '#1f4a4a');
    ell(c, 0, -36 + b, 6.5, 3.5, '#3a3430');
    circ(c, 3, -33 + b, 1, '#111');
    const sw = Math.sin(t * 8) * 0.4;
    line(c, 6, -20 + b, 12 + Math.cos(sw) * 3, -26 + b + Math.sin(sw) * 6, '#c9906a', 3);
    line(
      c,
      12 + Math.cos(sw) * 3,
      -26 + b + Math.sin(sw) * 6,
      18 + Math.cos(sw) * 3,
      -32 + b + Math.sin(sw) * 6,
      '#d6dde8',
      2
    );
    line(c, -6, -20 + b, -11, -14 + b, '#c9906a', 3);
  },
  fenbolt(c, b, lg, t) {
    legs2(c, '#2a2a22', lg);
    poly(c, [-7, -27 + b, 7, -27 + b, 8, -8 + b, -8, -8 + b], '#4a4a38');
    for (let i = -6; i < 7; i += 3) line(c, i, -27 + b, i + 1, -9 + b, '#8a845e', 1);
    circ(c, 0, -32 + b, 5.5, '#c9906a');
    poly(c, [-7, -34 + b, 0, -42 + b, 7, -34 + b], '#5a5a44');
    circ(c, 3, -33 + b, 1, '#111');
    line(c, 2, -20 + b, 20, -22 + b, '#5a3a22', 3);
    line(c, 16, -28 + b, 18, -16 + b, '#3a2a1a', 2);
    line(c, 16, -28 + b, 8, -22 + b, 'rgba(230,220,200,.7)', 0.8);
    line(c, 18, -16 + b, 8, -22 + b, 'rgba(230,220,200,.7)', 0.8);
  },
  snatcher(c, b, lg, t) {
    legs2(c, '#1e1c1a', lg * 1.3);
    poly(c, [-6, -25 + b, 6, -25 + b, 7, -8 + b, -7, -8 + b], '#3a3430');
    poly(c, [-7, -30 + b, 0, -40 + b, 7, -30 + b, 5, -24 + b, -5, -24 + b], '#2a2826');
    circ(c, 1, -31 + b, 4, '#c9906a');
    circ(c, 3, -32 + b, 0.9, '#111');
    rrect(c, -13, -26 + b, 8, 12, 2, '#5a4028');
    line(c, -9, -26 + b, 4, -24 + b, '#3a2a1a', 1.2);
  },
  sevblade(c, b, lg, t) {
    legs2(c, '#2a2030', lg);
    poly(c, [-7, -28 + b, 7, -28 + b, 9, -6 + b, -9, -6 + b], '#7a2a3a');
    line(c, -7, -24 + b, 7, -12 + b, '#e8c050', 2);
    circ(c, 0, -33 + b, 5.5, '#b98a62');
    ell(c, 0, -37 + b, 8, 5.5, '#2a4a8a');
    line(c, -6, -35 + b, -9, -27 + b, '#2a4a8a', 2.5);
    circ(c, 3, -34 + b, 1, '#111');
    c.strokeStyle = '#d6dde8';
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(9, -14 + b);
    c.quadraticCurveTo(22, -26 + b, 16, -42 + b);
    c.stroke();
    line(c, 6, -14 + b, 12, -14 + b, '#e8c050', 2);
  },
  /* Hesk, Cretch's Hook: big, bearded, an iron hook on a chain and a long coat of oilskin */
  hesk(c, b, lg, t) {
    legs2(c, '#1a1816', lg);
    poly(c, [-10, -3 + b, 10, -3 + b, 8, -30 + b, -8, -30 + b], '#2a2826');
    poly(c, [0, -30 + b, 8, -30 + b, 10, -3 + b, 3, -3 + b], 'rgba(0,0,0,.25)');
    ell(c, 0, -29 + b, 9, 3.5, '#1f4a4a');
    circ(c, 0, -35 + b, 6.5, '#c9906a');
    poly(c, [-3, -34 + b, 7, -34 + b, 3, -24 + b], '#3a2a1a');
    ell(c, 0, -40 + b, 7, 3.5, '#2a2a2a');
    circ(c, 3.5, -36 + b, 1.1, '#111');
    const sw = Math.sin(t * 4);
    line(c, 9, -22 + b, 16, -14 + b + sw * 2, '#6a6a6a', 1.5);
    c.strokeStyle = '#9aa0a8';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(18, -10 + b + sw * 2, 6, -1.5, 2.2);
    c.stroke();
  },
  /* Ashborn acolyte: red robes to the ground, swinging a censer of grey smoke */
  acolyte(c, b, lg, t) {
    poly(c, [-8, -30 + b, 8, -30 + b, 11, 0, -11, 0], '#8a2a24');
    poly(c, [-3, -30 + b, 3, -30 + b, 3, 0, -3, 0], '#6e1e1a');
    poly(c, [-7, -31 + b, 0, -44 + b, 7, -31 + b], '#6e1e1a');
    circ(c, 0, -34 + b, 4, '#2a1a18');
    circ(c, 1.5, -35 + b, 0.9, '#ffb060');
    const sw = Math.sin(t * 3) * 0.6;
    line(c, 6, -24 + b, 10 + Math.sin(sw) * 8, -10 + b, '#8a7a60', 1.2);
    circ(c, 10 + Math.sin(sw) * 8, -9 + b, 3, '#8a7a60');
    for (let i = 0; i < 3; i++)
      circ(c, 10 + Math.sin(sw) * 8 + i * 2, -14 + b - ((t * 14 + i * 6) % 18), 2.4, 'rgba(160,150,140,.45)');
  },
  /* Ashborn zealot: bare arms, an ash-white face, a burning brand in each fist */
  zealot(c, b, lg, t) {
    legs2(c, '#2a1e1a', lg);
    rrect(c, -7, -28 + b, 14, 18, 3, '#5a2a24');
    line(c, -7, -24 + b, 7, -16 + b, '#a02828', 2.5);
    circ(c, 0, -33 + b, 5.5, '#e8e4dc');
    line(c, -3, -34 + b, -1, -34 + b, '#1a1410', 1.4);
    line(c, 1, -34 + b, 3, -34 + b, '#1a1410', 1.4);
    line(c, -4, -30 + b, 4, -30 + b, '#a02828', 1.4);
    for (const s of [-1, 1]) {
      line(c, s * 7, -26 + b, s * 13, -34 + b, '#c99a72', 3.5);
      line(c, s * 13, -34 + b, s * 14, -42 + b, '#4a3020', 2.5);
      poly(c, [s * 14 - 3, -42 + b, s * 14, -50 + b - Math.sin(t * 9) * 2, s * 14 + 3, -42 + b], '#ff8a3d');
      glow(c, s * 14, -44 + b, 12, '255,150,70', 0.5);
    }
  },
  /* Sister Cendre, the Kindler: tall in red and black, veiled in grey, a firepot on a long chain */
  kindler(c, b, lg, t) {
    poly(c, [-9, -36 + b, 9, -36 + b, 13, 0, -13, 0], '#2a1a18');
    poly(c, [-5, -36 + b, 5, -36 + b, 7, 0, -7, 0], '#8a2424');
    poly(c, [-8, -36 + b, 0, -50 + b, 8, -36 + b], '#2a1a18');
    poly(c, [-6, -42 + b, 6, -42 + b, 5, -30 + b, -5, -30 + b], 'rgba(170,164,156,.8)');
    circ(c, -2, -40 + b, 0.9, '#ffb060');
    circ(c, 2, -40 + b, 0.9, '#ffb060');
    const sw = t * 2.4,
      fx = 14 + Math.cos(sw) * 8,
      fy = -20 + b + Math.sin(sw) * 5;
    line(c, 8, -30 + b, fx, fy, '#5a5048', 1.4);
    circ(c, fx, fy, 4.5, '#3a2a20');
    poly(c, [fx - 3, fy - 3, fx, fy - 10 - Math.sin(t * 8) * 2, fx + 3, fy - 3], '#ff8a3d');
    glow(c, fx, fy - 4, 16, '255,140,60', 0.55);
  },
  /* a warden's aspect: a shard of their lock, hovering where they left it */
  aspect(c, b, lg, t, o) {
    const rgb = (o && o.rgb) || '160,230,255',
      h = -26 + Math.sin(t * 1.6) * 3,
      p = 0.5 + 0.5 * Math.sin(t * 2.4);
    ell(c, 0, 1, 12, 4, 'rgba(0,0,0,.3)');
    glow(c, 0, h, 30 + 6 * p, rgb, 0.5);
    poly(c, [0, h - 18, 8, h - 4, 4, h + 12, -4, h + 12, -8, h - 4], `rgb(${rgb})`);
    poly(c, [0, h - 18, 8, h - 4, 4, h + 12, 0, h + 2], 'rgba(255,255,255,.35)');
    poly(c, [0, h - 18, -8, h - 4, -4, h + 12, 0, h + 2], 'rgba(30,70,110,.25)');
    circ(c, 0, h - 2, 2 + p, '#fff');
  },
  trapped(c, b, lg, t, o) {
    const w = Math.sin(t * 8) * 6;
    const sc = (o.pal && o.pal.sc) || 1;
    c.save();
    c.scale(sc, sc);
    folk(c, o.pal, 0, 0);
    c.restore();
    line(c, -6 * sc, -28 * sc, -12 * sc, -40 * sc + w, o.pal.s, 2.6);
    line(c, 6 * sc, -28 * sc, 12 * sc, -40 * sc - w, o.pal.s, 2.6);
  },
  champion(c, b, lg, t) {
    legs2(c, '#3a3a44', lg);
    rrect(c, -10, -30 + b, 20, 24, 4, '#8a8a9a');
    rrect(c, -10, -30 + b, 8, 24, 3, '#a8a8b8');
    poly(c, [-10, -10 + b, 10, -10 + b, 8, -4 + b, -8, -4 + b], '#6a2a2a');
    circ(c, 0, -36 + b, 7, '#c99a72');
    rrect(c, -8, -46 + b, 16, 9, 3, '#9a9aaa');
    poly(c, [-2, -46 + b, 2, -46 + b, 0, -56 + b], '#c84a3a');
    ell(c, -4, -31 + b, 3, 2, '#5a3a2a');
    rrect(c, -18, -28 + b, 9, 18, 3, '#5a3a2a');
    circ(c, -13.5, -19 + b, 2.5, '#d8c070');
    line(c, 10, -22 + b, 22, -44 + b, '#c8c8d8', 3.4);
    line(c, 8, -20 + b, 14, -24 + b, '#6a4a2a', 4);
  },
  ghost(c, b, lg, t, o) {
    c.save();
    c.globalAlpha = 0.62 + 0.12 * Math.sin(t * 2);
    glow(c, 0, -24, 40, '190,210,255', 0.35);
    folk(c, o.pal, 0, 0);
    c.restore();
    if ((o.pal && o.pal.prop === 'lantern') || o.id === 'tomas') {
      line(c, 9, -22, 12, -14, '#5a5a6a', 1.5);
      rrect(c, 9, -14, 7, 9, 2, '#5a5a6a');
      glow(c, 12.5, -9, 18, '255,220,140', 0.7 + 0.2 * Math.sin(t * 3));
      circ(c, 12.5, -9, 2, '#ffe8b0');
    }
  },
  ground(c, b, lg, t, o) {
    const r = o.item && RAR[o.item.r || 1] ? RAR[o.item.r || 1].c : '#fff';
    glow(c, 0, -6, 22, '255,240,200', 0.25 + 0.1 * Math.sin(t * 3));
    ell(c, 0, 0, 11, 4, 'rgba(0,0,0,.3)');
    poly(c, [-9, 0, 9, 0, 7, -12, 3, -15, -3, -15, -7, -12], '#a07a4a');
    line(c, -4, -14, 4, -14, '#5a3d22', 2);
    circ(c, 0, -16, 2.4, r);
    ell(c, -3, -6, 3, 4, 'rgba(255,255,255,.15)');
  },
  emberling(c, b, lg, t) {
    const y = -20 + Math.sin(t * 5) * 3;
    line(c, -3, y + 6, -5 + lg * 0.5, 0, '#3a1a10', 1.8);
    line(c, 3, y + 6, 5 - lg * 0.5, 0, '#3a1a10', 1.8);
    ell(c, 0, y, 8, 9, '#c8401a');
    ell(c, -2, y - 2, 5, 5, '#e8602a');
    poly(c, [-6, y - 6, -9, y - 16, -3, y - 8], '#3a1a10');
    poly(c, [6, y - 6, 9, y - 16, 3, y - 8], '#3a1a10');
    circ(c, 3, y - 2, 1.4, '#ffe27a');
    circ(c, -1, y - 2, 1.2, '#ffe27a');
    for (let i = 0; i < 3; i++)
      poly(
        c,
        [-4 + i * 4, y - 8, -3 + i * 4, y - 14 - Math.sin(t * 12 + i) * 3, -2 + i * 4, y - 8],
        '#ffb050'
      );
    glow(c, 0, y, 18, '255,130,50', 0.4);
    line(c, -6, y + 2, -12, y + 6 + Math.sin(t * 6) * 3, '#c8401a', 2);
  },
  ashwolf(c, b, lg, t) {
    line(c, -9, -6, -9 + lg, 0, '#2a2624', 3);
    line(c, 9, -6, 9 - lg, 0, '#2a2624', 3);
    line(c, -5, -6, -5 - lg, 0, '#3a3430', 3);
    line(c, 5, -6, 5 + lg, 0, '#3a3430', 3);
    ell(c, 0, -12 + b, 15, 7.5, '#4a4440');
    ell(c, -2, -15 + b, 10, 4, '#5a5450');
    ell(c, 14, -17 + b, 7, 5.5, '#4a4440');
    poly(c, [17, -19 + b, 27, -15 + b, 17, -13 + b], '#3a3430');
    poly(c, [11, -21 + b, 13, -28 + b, 15, -21 + b], '#3a3430');
    circ(c, 16, -18 + b, 1.4, '#ff7a3a');
    for (let i = 0; i < 4; i++)
      poly(
        c,
        [-8 + i * 4, -18 + b, -6 + i * 4, -23 - Math.sin(t * 10 + i) * 2 + b, -4 + i * 4, -18 + b],
        '#ff8a3d'
      );
    line(c, -14, -12 + b, -22, -18 + b, '#4a4440', 3);
  },
  magmaw(c, b, lg, t, o) {
    const low = o && o.hp < o.maxhp * 0.35;
    for (const [x, s] of [
      [-8, 1],
      [-2, -1],
      [4, 1],
      [9, -1],
    ]) {
      line(c, x, -5, x - 4 + lg * s, 0, '#2a1410', 2);
      line(c, x, -5, x + 4 - lg * s, 0, '#2a1410', 2);
    }
    ell(c, 0, -9 + b, 15, 8, '#3a2018');
    for (let i = 0; i < 5; i++) {
      const x = -11 + i * 5.5;
      ell(c, x, -13 + b, 3, 2, '#ff7a2a');
    }
    zig(c, -12, -9 + b, 12, -9 + b, '#ffb050', 1.4, 4);
    ell(c, 14, -8 + b, 5, 4.5, '#2a1410');
    circ(c, 16, -9 + b, 1.3, '#ffe27a');
    glow(c, 0, -12 + b, low ? 26 : 14, '255,140,50', low ? 0.55 + 0.35 * Math.sin(t * 18) : 0.35);
  },
  cultist(c, b, lg, t, o) {
    const ch = o && o.chan > 0;
    poly(c, [-10, 0, 10, 0, 7, -28 + b, -7, -28 + b], '#5a2a22');
    poly(c, [0, -28 + b, 7, -28 + b, 10, 0, 3, 0], 'rgba(0,0,0,.25)');
    poly(c, [-8, -26 + b, 8, -26 + b, 5, -40 + b, -5, -40 + b], '#6a3a2a');
    ell(c, 1, -33 + b, 5, 5.6, '#d8d0c0');
    circ(c, 3, -34 + b, 1, '#1a1418');
    circ(c, 0, -34 + b, 1, '#1a1418');
    line(c, -1, -30 + b, 3, -30 + b, '#1a1418', 1);
    line(c, 10, 2, 12, -38 + b, '#3a2a20', 2.4);
    poly(c, [9, -38 + b, 15, -38 + b, 12, -46 + b], '#ff6a3a');
    glow(c, 12, -42 + b, ch ? 22 : 10, ch ? '150,255,160' : '255,110,60', ch ? 0.6 : 0.35);
  },
  obsid(c, b, lg, t, o) {
    const sh = o && o.shell > T;
    rrect(c, -11, -12, 8, 12, 2, '#1e1626');
    rrect(c, 3, -12, 8, 12, 2, '#1e1626');
    poly(
      c,
      [-16, -12 + b, 16, -12 + b, 14, -40 + b, 6, -48 + b, -8, -46 + b, -15, -38 + b],
      sh ? '#5a4a7a' : '#2a2236'
    );
    poly(c, [-8, -46 + b, 6, -48 + b, 2, -14 + b, -10, -14 + b], sh ? '#7a6a9a' : '#3e3250');
    for (const [x, y] of [
      [-6, -30],
      [5, -24],
      [0, -38],
    ])
      line(c, x, y + b, x + 4, y - 6 + b, '#ff7a3a', 1.4);
    rrect(c, -24, -36 + b, 9, 22, 3, '#2a2236');
    rrect(c, 15, -36 + b, 9, 22, 3, '#2a2236');
    circ(c, 3, -40 + b, 2, '#ff8a3d');
    circ(c, -3, -40 + b, 2, '#ff8a3d');
    if (sh) {
      c.strokeStyle = 'rgba(220,200,255,.8)';
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, -28 + b, 22, 26, 0, 0, 6.3);
      c.stroke();
      glow(c, 0, -28 + b, 30, '200,180,255', 0.3);
    }
  },
  drake(c, b, lg, t) {
    const fl = Math.sin(t * 8) * 6,
      y = -26 + Math.sin(t * 2) * 4;
    poly(c, [-4, y, -24, y - 14 - fl, -14, y + 2], '#8a2a1a');
    poly(c, [4, y, 24, y - 14 - fl, 14, y + 2], '#a83a1a');
    ell(c, 0, y, 12, 6, '#c84a1a');
    ell(c, 12, y - 4, 6, 4.5, '#c84a1a');
    poly(c, [15, y - 6, 24, y - 3, 15, y - 1], '#8a2a1a');
    circ(c, 13, y - 5, 1.3, '#ffe27a');
    line(c, -10, y, -22, y + 4 + Math.sin(t * 5) * 3, '#a83a1a', 3);
    glow(c, 20, y - 3, 10, '255,160,60', 0.5);
    ell(c, 0, -1, 10, 3, 'rgba(0,0,0,.25)');
  },
  slag(c, b, lg, t) {
    line(c, -6, -8, -7 + lg, 0, '#2a1e1a', 4);
    line(c, 6, -8, 7 - lg, 0, '#2a1e1a', 4);
    ell(c, 0, -18 + b, 16, 13, '#4a3a32');
    ell(c, -4, -23 + b, 10, 7, '#5a4a40');
    zig(c, -12, -18 + b, 10, -22 + b, '#ff7a2a', 1.6, 4);
    zig(c, -8, -10 + b, 12, -12 + b, '#ff9a3a', 1.2, 3);
    ell(c, 12, -20 + b, 7, 6, '#3a2e28');
    circ(c, 14, -21 + b, 2, '#ffb050');
    glow(c, 13, -21 + b, 9, '255,140,50', 0.5);
    line(c, 9, -12 + b, 18, -4 + b, '#3a2e28', 4.5);
    line(c, -9, -12 + b, -16, -4 + b, '#3a2e28', 4.5);
  },
  pyrrhax(c, b, lg, t, o) {
    const fl = Math.sin(t * 3) * 8;
    poly(c, [-6, -30 + b, -46, -58 - fl + b, -40, -26 + b, -28, -18 + b], '#7a1a0a');
    poly(c, [6, -30 + b, 46, -58 - fl + b, 40, -26 + b, 28, -18 + b], '#9a2a0a');
    for (const s of [-1, 1]) line(c, s * 6, -14, s * 9 + lg * 0.6, 0, '#4a1206', 5);
    ell(c, 0, -22 + b, 24, 13, '#b83a12');
    ell(c, -4, -26 + b, 15, 7, '#d85a1a');
    for (let i = 0; i < 5; i++)
      poly(c, [-14 + i * 7, -33 + b, -12 + i * 7, -40 + b, -10 + i * 7, -33 + b], '#4a1206');
    ell(c, 24, -30 + b, 10, 8, '#b83a12');
    poly(c, [30, -33 + b, 44, -29 + b, 30, -25 + b], '#7a1a0a');
    poly(c, [20, -37 + b, 18, -48 + b, 24, -37 + b], '#3a0a04');
    poly(c, [26, -37 + b, 28, -48 + b, 30, -36 + b], '#3a0a04');
    circ(c, 27, -32 + b, 2, '#ffe27a');
    c.strokeStyle = '#9a2a0a';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(-22, -20 + b);
    c.quadraticCurveTo(-42, -16 + b, -50, -30 + b + Math.sin(t * 3) * 4);
    c.stroke();
    glow(c, 0, -24 + b, 46, '255,120,40', 0.35);
    if (o && o.enr) glow(c, 38, -30 + b, 24, '255,200,80', 0.6 + 0.3 * Math.sin(t * 10));
  },
  starling(c, b, lg, t) {
    const y = -22 + Math.sin(t * 4) * 3;
    glow(c, 0, y, 22, '190,230,255', 0.5);
    for (let i = 0; i < 5; i++) {
      const a = t * 2 + i * 1.257;
      poly(
        c,
        [0, y, Math.cos(a) * 11, y + Math.sin(a) * 11, Math.cos(a + 0.3) * 5, y + Math.sin(a + 0.3) * 5],
        '#bfe6ff'
      );
    }
    circ(c, 0, y, 5, '#ffffff');
    circ(c, 1.5, y - 1, 1.2, '#3a4a8a');
    ell(c, 0, -1, 8, 2.5, 'rgba(0,0,0,.25)');
  },
  shardsen(c, b, lg, t, o) {
    const sh = o && o.shell > T;
    rrect(c, -9, -12, 7, 12, 2, '#5a6a9a');
    rrect(c, 2, -12, 7, 12, 2, '#5a6a9a');
    poly(c, [-14, -12 + b, 14, -12 + b, 10, -44 + b, 0, -52 + b, -10, -44 + b], sh ? '#c8dcff' : '#7a8ac8');
    poly(c, [0, -52 + b, 10, -44 + b, 14, -12 + b, 2, -12 + b], sh ? '#e8f0ff' : '#9aaae0');
    circ(c, 0, -34 + b, 4, '#ffe8a0');
    glow(c, 0, -34 + b, 12, '255,232,160', 0.6);
    if (sh) {
      c.strokeStyle = 'rgba(230,240,255,.9)';
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, -30 + b, 20, 26, 0, 0, 6.3);
      c.stroke();
    }
  },
  comet(c, b, lg, t, o) {
    const low = o && o.hp < o.maxhp * 0.35,
      y = -22 + Math.sin(t * 3) * 4;
    for (let i = 0; i < 6; i++)
      circ(c, -6 - i * 4, y + i * 1.5, 4 - i * 0.5, `rgba(255,${200 + i * 8},140,${0.6 - i * 0.09})`);
    circ(c, 0, y, 6, '#fff4d0');
    glow(c, 0, y, low ? 30 : 18, '255,220,150', low ? 0.6 + 0.3 * Math.sin(t * 16) : 0.45);
    ell(c, 0, -1, 7, 2.5, 'rgba(0,0,0,.2)');
  },
  weaver(c, b, lg, t, o) {
    const sg = o && o.song > 0,
      y = -4 + Math.sin(t * 2) * 2;
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047 + t * 0.6;
      line(c, 0, -22 + y, Math.cos(a) * 16, -10 + Math.sin(a) * 8 + y, '#4a2a7a', 2);
    }
    ell(c, 0, -24 + y, 9, 12, '#2a1a4a');
    ell(c, 0, -28 + y, 6, 7, '#3a2a6a');
    circ(c, 0, -30 + y, 2.4, '#c9a0ff');
    glow(c, 0, -30 + y, sg ? 26 : 12, '200,160,255', sg ? 0.7 : 0.4);
    if (sg) {
      c.fillStyle = '#c9a0ff';
      c.font = 'bold 11px sans-serif';
      for (let i = 0; i < 3; i++) {
        const p = (t * 1.5 + i / 3) % 1;
        c.globalAlpha = 1 - p;
        c.fillText('♪', 8 + p * 14, -36 - p * 22 + y);
        c.globalAlpha = 1;
      }
    }
  },
  stalker(c, b, lg, t) {
    line(c, -7, -7, -8 + lg, 0, '#141024', 3.5);
    line(c, 7, -7, 8 - lg, 0, '#141024', 3.5);
    ell(c, 0, -16 + b, 14, 10, '#221a3a');
    ell(c, -3, -19 + b, 9, 5, '#2e2450');
    ell(c, 12, -18 + b, 7, 5.5, '#1a142e');
    circ(c, 14, -19 + b, 1.6, '#bfe6ff');
    circ(c, 10, -19 + b, 1.4, '#bfe6ff');
    glow(c, 12, -19 + b, 8, '190,230,255', 0.5);
    line(c, 10, -11 + b, 20, -5 + b, '#1a142e', 3.5);
    poly(c, [18, -7 + b, 24, -3 + b, 19, -1 + b], '#bfe6ff');
  },
  seraph(c, b, lg, t, o) {
    const ch = o && o.chan > 0,
      y = -4 + Math.sin(t * 2) * 3,
      fl = Math.sin(t * 5) * 4;
    poly(c, [-4, -30 + y, -22, -44 - fl + y, -16, -22 + y], 'rgba(255,230,150,.8)');
    poly(c, [4, -30 + y, 22, -44 - fl + y, 16, -22 + y], 'rgba(255,240,180,.85)');
    poly(c, [-7, -4 + y, 7, -4 + y, 5, -30 + y, -5, -30 + y], '#f0d8a0');
    circ(c, 0, -35 + y, 5, '#ffe8c0');
    c.strokeStyle = '#ffd86b';
    c.lineWidth = 1.6;
    c.beginPath();
    c.ellipse(0, -43 + y, 6, 2, 0, 0, 6.3);
    c.stroke();
    glow(c, 0, -28 + y, ch ? 30 : 16, ch ? '150,255,160' : '255,220,140', ch ? 0.6 : 0.35);
  },
  colossus(c, b, lg, t) {
    rrect(c, -13, -14, 10, 14, 3, '#3a3a6a');
    rrect(c, 3, -14, 10, 14, 3, '#3a3a6a');
    rrect(c, -18, -46 + b, 36, 34, 8, '#4a4a8a');
    rrect(c, -18, -46 + b, 12, 34, 6, '#5a5aa0');
    for (let i = 0; i < 5; i++) circ(c, -12 + i * 6, -30 + b + Math.sin(i) * 4, 1.3, '#ffffff');
    glow(c, 0, -30 + b, 16, '160,200,255', 0.6);
    circ(c, 0, -30 + b, 4, '#dff6ff');
    rrect(c, -28, -44 + b, 10, 28, 5, '#3e3e78');
    rrect(c, 18, -44 + b, 10, 28, 5, '#3e3e78');
    rrect(c, -10, -60 + b, 20, 15, 5, '#5a5aa0');
    c.fillStyle = '#bfe6ff';
    c.fillRect(-6, -55 + b, 12, 3);
  },
  heart(c, b, lg, t, o) {
    const p = 0.5 + 0.5 * Math.sin(t * 2.2),
      en = o && o.enr;
    glow(c, 0, -60, 120 + 20 * p, en ? '255,150,90' : '255,232,160', 0.45);
    for (let i = 0; i < 8; i++) {
      const a = t * 0.5 + i * 0.785,
        r = 56 + 6 * Math.sin(t * 2 + i);
      poly(
        c,
        [
          Math.cos(a) * r,
          -60 + Math.sin(a) * r * 0.6,
          Math.cos(a + 0.12) * (r + 18),
          -60 + Math.sin(a + 0.12) * (r + 18) * 0.6,
          Math.cos(a + 0.24) * r,
          -60 + Math.sin(a + 0.24) * r * 0.6,
        ],
        '#c8dcff'
      );
    }
    circ(c, 0, -60, 34 + 3 * p, en ? '#ffb070' : '#ffe8a0');
    circ(c, 0, -60, 22, '#fff8e0');
    circ(c, -8, -68, 6, 'rgba(255,255,255,.7)');
    ell(c, 0, 4, 34, 9, 'rgba(0,0,0,.3)');
  },
  lightwell(c, b, lg, t, o) {
    const p = o && o.used && T - o.used < HAZ.lampCd ? 0.08 : 0.6 + 0.3 * Math.sin(t * 2.5);
    ell(c, 4, 1, 12, 4, 'rgba(0,0,0,.4)');
    rrect(c, -3, -40, 6, 40, 1, '#5a3d22');
    rrect(c, -3, -40, 2, 40, 1, '#7a5a3a');
    line(c, 0, -38, 10, -38, '#4a3020', 2);
    rrect(c, 4, -36, 12, 16, 3, '#2a2a2a');
    glow(c, 10, -28, 34, '150,230,255', p * 0.7);
    poly(c, [7, -22, 10, -34, 13, -22], '#bff0ff');
    line(c, 4, -30, 16, -30, '#3a3a3a', 1);
  },
  memory(c, b, lg, t, o) {
    const read = pl && o && pl.fl['mem' + o.mem];
    if (o && o.mem === 0) {
      ell(c, 0, 0, 14, 5, 'rgba(0,0,0,.35)');
      poly(c, [-14, -2, -4, -8, 8, -6, 14, 0, 4, 3, -8, 2], '#7a3a5a');
      poly(c, [-4, -8, 2, -4, 8, -6], '#9a5a7a');
      for (const x of [-6, -2, 2]) line(c, x, -2, x + 3, 4, 'rgba(255,255,255,.3)', 1);
      if (!read) glow(c, 0, -4, 18, '255,200,140', 0.35);
      return;
    }
    line(c, -6, 0, -6, -34, '#4a3a2a', 3);
    line(c, -6, -34, 4, -34, '#4a3a2a', 2);
    rrect(c, 0, -32, 10, 13, 3, '#2a2420');
    const p = read ? 0.15 : 0.55 + 0.25 * Math.sin(t * 3 + o.mem);
    glow(c, 5, -25, read ? 14 : 34, '255,190,120', p);
    circ(c, 5, -26, read ? 1.5 : 3, read ? '#8a6a4a' : '#ffe0a0');
  },
  dive(c, b, lg, t) {
    for (let i = 0; i < 4; i++) {
      const y = -((t * 18 + i * 7) % 26),
        x = Math.sin(t * 3 + i) * 5;
      c.save();
      c.globalAlpha = 1 + y / 26;
      circ(c, x, y, 2 + (i % 2), 'rgba(220,250,255,.9)');
      c.restore();
    }
    c.strokeStyle = 'rgba(220,250,255,.6)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.ellipse(0, 0, 10 + Math.sin(t * 4) * 2, 4, 0, 0, 7);
    c.stroke();
  },
  seal(c, b, lg, t) {
    rrect(c, -18, -44, 36, 44, 4, '#2a1e1a');
    rrect(c, -14, -40, 28, 40, 3, '#1a1010');
    for (let i = 0; i < 6; i++) {
      const x = -11 + i * 4.4,
        h = 24 + Math.sin(t * 8 + i * 1.7) * 8;
      poly(c, [x - 3, 0, x, -h, x + 3, 0], i % 2 ? '#ff8a3d' : '#ffcf5a');
    }
    glow(c, 0, -20, 40, '255,140,60', 0.6);
    for (const k of [-1, 1]) circ(c, k * 18, -46, 3, '#ffb050');
  },
  rift(c, b, lg, t) {
    const s = 1 + Math.sin(t * 2) * 0.08;
    glow(c, 0, -24, 44, '200,160,255', 0.55);
    c.save();
    c.translate(0, -24);
    c.scale(s, s);
    poly(c, [0, -22, 5, -8, 3, 4, 6, 18, 0, 22, -4, 8, -2, -4, -6, -16], '#140a30');
    line(c, 0, -22, 0, 22, 'rgba(230,210,255,.9)', 1.5);
    for (let i = 0; i < 5; i++) {
      const a = t * 1.5 + i * 1.26;
      circ(c, Math.cos(a) * 14, Math.sin(a) * 20, 1.4, '#fff');
    }
    c.restore();
  },
  crevice(c, b, lg, t) {
    poly(c, [-6, 2, -2, -22, 1, -10, 4, -26, 7, 2], '#06040a');
    line(c, -2, -22, 1, -10, 'rgba(150,230,255,.6)', 1);
    glow(c, 0, -10, 16, '150,230,255', 0.2 + 0.15 * Math.sin(t * 3));
  },
  ledge(c, b, lg, t) {
    poly(c, [-16, 0, 16, 0, 12, -6, -12, -6], '#c8c0b0');
    line(c, -12, -6, 12, -6, '#e8e0d0', 2);
    for (let i = 0; i < 3; i++) {
      const y = -14 - i * 7,
        x = Math.sin(t * 3 + i) * 5;
      line(c, -8 + x, y, 8 + x, y - 2, 'rgba(255,255,255,.75)', 1.5);
    }
    line(c, 0, -6, 0, -30, '#8a6a3a', 1.5);
    poly(c, [0, -30, 12, -26, 0, -22], '#e0533d');
  },
  cache(c, b, lg, t) {
    glow(c, 0, -8, 24, '255,216,107', 0.25 + 0.15 * Math.sin(t * 3));
    rrect(c, -11, -14, 22, 14, 2, '#7a5030');
    rrect(c, -11, -18, 22, 6, 3, '#8a6040');
    line(c, -11, -12, 11, -12, '#d8b050', 2);
    rrect(c, -2, -15, 4, 5, 1, '#f2d36b');
  },
  pz(c, b, lg, t, o) {
    const lit = o && PZS[o.grp] && PZS[o.grp].includes(o.ord);
    if (o && o.grp === 'sky') {
      const r = (o.sz || 12) * 0.7;
      glow(c, 0, -16, r * 2.4, '255,240,180', lit ? 0.8 : 0.25);
      poly(
        c,
        [
          0,
          -16 - r,
          r * 0.3,
          -16 - r * 0.3,
          r,
          -16,
          r * 0.3,
          -16 + r * 0.3,
          0,
          -16 + r,
          -r * 0.3,
          -16 + r * 0.3,
          -r,
          -16,
          -r * 0.3,
          -16 - r * 0.3,
        ],
        lit ? '#fff8d0' : '#8a8aa0'
      );
    } else {
      glow(c, 0, -14, 30, '150,230,255', lit ? 0.8 : 0.12);
      poly(c, [-7, 0, -2, -26, 2, -28, 7, 0], lit ? '#bff0ff' : '#4a4a62');
      poly(c, [-2, -26, 2, -28, 3, -4], lit ? '#ffffff' : '#6a6a82');
      for (let i = 0; i < o.ord; i++) line(c, -5 + i * 3, -4, -5 + i * 3, -9, '#c9c9d9', 1.2);
    }
  },
  goal(c, b, lg, t, o) {
    glow(c, 0, -8, 22, '255,216,107', 0.4 + 0.2 * Math.sin(t * 4));
    if (o && o.o === 'egg') {
      ell(c, 0, -6, 12, 5, '#8a7050');
      ell(c, 0, -11, 6, 8, '#dfe8f8');
      ell(c, -2, -14, 2, 3, 'rgba(255,255,255,.7)');
      glow(c, 0, -11, 12, '200,220,255', 0.5);
    } else {
      line(c, -10, -2, 8, -14, '#6a4a2a', 3);
      poly(c, [4, -18, 14, -10, 10, -16], '#a0a8b0');
    }
  },
  spring(c, b, lg, t, o) {
    const dry = o && o.used && T - o.used < HAZ.springCd;
    ell(c, 0, 0, 16, 7, '#3a5a6a');
    ell(c, 0, -1, 13, 5.5, dry ? '#5a7a8a' : '#8fe0ff');
    if (dry) return;
    for (let i = 0; i < 3; i++) {
      const y = -4 - ((t * 20 + i * 8) % 18);
      circ(c, -4 + i * 4, y, 1.6, 'rgba(220,250,255,.8)');
    }
    glow(c, 0, -4, 24, '150,230,255', 0.3);
  },
  mech(c, b, lg, t, o) {
    const k = o && o.mk;
    if (k === 'bell') {
      line(c, -10, 0, -10, -34, '#3a3040', 3);
      line(c, 10, 0, 10, -34, '#3a3040', 3);
      line(c, -12, -34, 12, -34, '#3a3040', 3);
      const sw = Math.sin(t * 3) * 0.2;
      c.save();
      c.translate(0, -32);
      c.rotate(sw);
      poly(c, [-7, 16, -5, 4, 0, 0, 5, 4, 7, 16], '#8a7a60');
      ell(c, 0, 16, 7, 2, '#6a5a40');
      circ(c, 0, 18, 1.8, '#4a3a2a');
      c.restore();
    } else if (k === 'harpoon') {
      rrect(c, -12, -10, 24, 10, 2, '#5a4030');
      line(c, 0, -10, 0, -22, '#3a2a20', 4);
      c.save();
      c.translate(0, -24);
      c.rotate(-0.5);
      rrect(c, -4, -4, 30, 8, 2, '#7a6a50');
      poly(c, [26, -6, 36, 0, 26, 6], '#c0c8d0');
      c.restore();
    } else if (k === 'gust') {
      rrect(c, -8, -30, 16, 30, 3, '#c8d0e0');
      poly(c, [-10, -30, 10, -30, 0, -40], '#e8f0ff');
      for (let i = 0; i < 3; i++) {
        const y = -18 - i * 6,
          x = Math.sin(t * 4 + i) * 4;
        line(c, -14 + x, y, 14 + x, y, 'rgba(200,230,255,.6)', 1.5);
      }
    } else if (k === 'pillar') {
      rrect(c, -10, -46, 20, 46, 3, '#1a1a2a');
      rrect(c, -10, -46, 7, 46, 3, '#2a2a44');
      glow(c, 0, -24, 30, '150,230,255', 0.25 + 0.1 * Math.sin(t * 2));
      for (let i = 0; i < 3; i++) line(c, -6, -12 - i * 12, 6, -16 - i * 12, '#7fd8f0', 1.5);
    }
  },
  thread(c, b, lg, t) {
    glow(c, 0, -20, 30, '255,140,224', 0.4 + 0.2 * Math.sin(t * 4));
    poly(c, [-6, 0, -2, -40, 2, -44, 6, 0], '#d86ac8');
    poly(c, [-2, -40, 2, -44, 3, -6], '#ffd0f4');
    line(c, -10, 0, 10, 0, '#8a3a7a', 3);
  },
  choir(c, b, lg, t) {
    c.save();
    c.globalAlpha = 0.75;
    const y = -18 + Math.sin(t * 3) * 3;
    ell(c, 0, y + 6, 9, 14, '#4a3a5a');
    circ(c, 0, y - 10, 7, '#8a7a9a');
    circ(c, -2.5, y - 11, 1.4, '#ffe08a');
    circ(c, 2.5, y - 11, 1.4, '#ffe08a');
    ell(c, 0, y - 6, 2.5, 3, '#1a1020');
    glow(c, 0, y - 6, 22, '200,170,255', 0.3);
    c.restore();
  },
};
