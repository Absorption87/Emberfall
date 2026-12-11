/* ---------- Terrain painting shared by the land builders: grass and rock, trees, houses, carved caves, mine props. ---------- */
function paint(w, I, pad, col) {
  for (const e of I.e) ell(w, e[0], e[1], e[2] + pad, e[3] + pad, col);
  for (const s of I.b) line(w, s[0], s[1], s[2], s[3], col, s[4] + pad * 2);
  for (const r of I.r || []) rrect(w, r[0] - pad, r[1] - pad, r[2] + pad * 2, r[3] + pad * 2, 8, col);
}
function inPts(M, n, pad, keep) {
  const out = [];
  for (let i = 0; i < n * 10 && out.length < n; i++) {
    const x = R() * M.w,
      y = R() * M.h;
    if (
      walkExact(M, x, y) &&
      walkExact(M, x + pad, y) &&
      walkExact(M, x - pad, y) &&
      walkExact(M, x, y + pad) &&
      walkExact(M, x, y - pad) &&
      (!keep || keep(x, y))
    )
      out.push([x, y]);
  }
  return out;
}
const awayFrom = (M, r) => (x, y) =>
  M.npcs.every(n => Math.hypot(n.x - x, n.y - y) > r) && Math.hypot(M.spawn[0] - x, M.spawn[1] - y) > r;
function tree(w, x, y, s) {
  ell(w, x + 10 * s, y + 1, 24 * s, 9 * s, 'rgba(0,0,0,.3)');
  rrect(w, x - 4 * s, y - 20 * s, 8 * s, 21 * s, 2, '#4a3322');
  for (const [dx, dy, r, col] of [
    [-11, -27, 16, '#1f4a26'],
    [11, -29, 15, '#1f4a26'],
    [0, -42, 18, '#245a2c'],
    [-6, -33, 12, '#2f6e35'],
    [5, -46, 11, '#3b8040'],
    [-3, -48, 6, '#5aa055'],
  ])
    circ(w, x + dx * s, y + dy * s, r * s, col);
}
function deadTree(w, x, y, s) {
  ell(w, x + 8 * s, y + 1, 18 * s, 6 * s, 'rgba(0,0,0,.3)');
  const br = (x0, y0, a, l, d) => {
    const x1 = x0 + Math.cos(a) * l,
      y1 = y0 + Math.sin(a) * l;
    line(w, x0, y0, x1, y1, '#2b2530', d * 1.6);
    if (d > 1) {
      br(x1, y1, a - rs(0.3, 0.7), l * 0.68, d - 1);
      br(x1, y1, a + rs(0.3, 0.7), l * 0.68, d - 1);
    }
  };
  br(x, y, -Math.PI / 2 + rs(-0.15, 0.15), 26 * s, 4);
}
const STONES = (() => {
  const o = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 6.283,
      x = 3405 + Math.cos(a) * 190,
      y = 900 + Math.sin(a) * 145;
    if (Math.abs(Math.sin(a)) < 0.25 && Math.cos(a) < 0) continue;
    o.push([x, y]);
  }
  return o;
})();
function crystal(w, x, y, s, a, cols) {
  for (let i = 0; i < 3; i++) {
    const ang = a + rs(-0.5, 0.5),
      l = rs(12, 26) * s,
      bx = x + rs(-5, 5),
      by = y + rs(-3, 3),
      tx = bx + Math.cos(ang) * l,
      ty = by + Math.sin(ang) * l,
      nx = -Math.sin(ang) * 4 * s,
      ny = Math.cos(ang) * 4 * s;
    poly(w, [bx + nx, by + ny, tx, ty, bx - nx, by - ny], cols[i % cols.length]);
    poly(w, [bx, by, tx, ty, bx - nx, by - ny], 'rgba(255,255,255,.25)');
  }
}
/* outline every walkable shape as one path, so floors can be filled or clipped in one go */
function shapePath(w, I, pad = 0, dy = 0, shrink = 0) {
  w.beginPath();
  for (const e of I.e) {
    const rx = e[2] + pad,
      ry = Math.max(4, e[3] + pad - shrink / 2);
    w.moveTo(e[0] + rx, e[1] + dy);
    w.ellipse(e[0], e[1] + dy, rx, ry, 0, 0, Math.PI * 2);
  }
  for (const s of I.b) {
    if (s[5] === 'dream' || s[5] === 'crust') continue;
    const dx = s[2] - s[0],
      dyy = s[3] - s[1],
      l = Math.hypot(dx, dyy) || 1,
      nx = -dyy / l,
      ny = dx / l,
      h = Math.max(3, s[4] / 2 + pad - (Math.abs(nx) < 0.5 ? 0 : shrink / 2));
    w.moveTo(s[0] + nx * h, s[1] + ny * h + dy);
    w.lineTo(s[2] + nx * h, s[3] + ny * h + dy);
    w.lineTo(s[2] - nx * h, s[3] - ny * h + dy);
    w.lineTo(s[0] - nx * h, s[1] - ny * h + dy);
    w.closePath();
    for (const [x, y] of [
      [s[0], s[1]],
      [s[2], s[3]],
    ]) {
      w.moveTo(x + h, y + dy);
      w.arc(x, y + dy, h, 0, Math.PI * 2);
    }
  }
  for (const r of I.r || []) {
    w.rect(r[0] - pad, r[1] - pad + dy + shrink, r[2] + pad * 2, r[3] + pad * 2 - shrink);
  }
}
function fillShapes(w, I, col, pad, dy, shrink) {
  shapePath(w, I, pad, dy, shrink);
  w.fillStyle = col;
  w.fill('nonzero');
}
function rockBase(w, M, base, lite) {
  w.fillStyle = base;
  w.fillRect(0, 0, M.w, M.h);
  for (let i = 0; i < (M.w * M.h) / 5000; i++) {
    const x = R() * M.w,
      y = R() * M.h;
    ell(w, x, y, rs(10, 34), rs(6, 22), R() < 0.6 ? lite : 'rgba(0,0,0,.1)');
  }
  w.lineCap = 'round';
  for (let i = 0; i < (M.w * M.h) / 30000; i++) {
    let x = R() * M.w,
      y = R() * M.h;
    w.strokeStyle = 'rgba(0,0,0,.2)';
    w.lineWidth = rs(1, 2.2);
    w.beginPath();
    w.moveTo(x, y);
    for (let k = 0; k < 4; k++) {
      x += rs(-26, 26);
      y += rs(-26, 26);
      w.lineTo(x, y);
    }
    w.stroke();
  }
  for (let i = 0; i < (M.w * M.h) / 5000; i++)
    circ(w, R() * M.w, R() * M.h, rs(1, 2.5), R() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.25)');
}
function brickBase(w, M, base, brick) {
  w.fillStyle = base;
  w.fillRect(0, 0, M.w, M.h);
  for (let y = 0, row = 0; y < M.h; y += 16, row++)
    for (let x = (row % 2) * 18 - 18; x < M.w; x += 36) {
      w.fillStyle = R() < 0.12 ? 'rgba(0,0,0,.2)' : brick;
      w.fillRect(x + 1, y + 1, 34, 14);
    }
  for (let i = 0; i < (M.w * M.h) / 9000; i++)
    ell(w, R() * M.w, R() * M.h, rs(30, 90), rs(20, 60), 'rgba(0,0,0,.12)');
}
/* walls and floor: a dark lip, a wall face along the top edge of every room, then the floor */
function carve(w, M, o) {
  const I = { e: M.isl.e, b: M.isl.b, r: M.isl.r };
  fillShapes(w, I, 'rgba(0,0,0,.55)', 16, 6);
  fillShapes(w, I, o.rim, 7, 0);
  fillShapes(w, I, o.face, 0, 0);
  fillShapes(w, I, o.floor, 0, 6, 12);
  w.save();
  shapePath(w, I, 0, 6, 12);
  w.clip();
  if (o.tiles) {
    const t = o.tiles;
    for (let y = 0; y < M.h; y += t)
      for (let x = (((y / t) % 2) * t) / 2; x < M.w; x += t) {
        w.fillStyle = R() < 0.3 ? o.tileHi : 'rgba(0,0,0,0)';
        w.fillRect(x + 1, y + 1, t - 2, t - 2);
        w.strokeStyle = o.tileLine;
        w.lineWidth = 1.2;
        w.strokeRect(x + 0.5, y + 0.5, t, t);
      }
  }
  for (let i = 0; i < (M.w * M.h) / 1800; i++) circ(w, R() * M.w, R() * M.h, rs(0.8, 2.4), pick(o.grit));
  for (let i = 0; i < (M.w * M.h) / 40000; i++)
    ell(w, R() * M.w, R() * M.h, rs(30, 80), rs(14, 40), 'rgba(0,0,0,.08)');
  w.restore();
}
/* points just inside the rock, next to a floor, for ore veins, torches and moss */
function wallPts(M, n) {
  const out = [];
  for (let i = 0; i < n * 30 && out.length < n; i++) {
    const x = R() * M.w,
      y = R() * M.h;
    if (walkExact(M, x, y)) continue;
    let near = false;
    for (const [dx, dy] of [
      [0, 22],
      [0, 34],
      [18, 18],
      [-18, 18],
    ])
      if (walkExact(M, x + dx, y + dy)) {
        near = true;
        break;
      }
    if (near) out.push([x, y]);
  }
  return out;
}
function torch(w, M, x, y) {
  rrect(w, x - 2, y - 6, 4, 12, 1, '#3a2a1a');
  poly(w, [x - 4, y - 6, x + 4, y - 6, x + 3, y - 9, x - 3, y - 9], '#5a4030');
  glow(w, x, y - 14, 30, '255,180,90', 0.55);
  poly(w, [x - 3, y - 9, x, y - 19, x + 3, y - 9], '#ffb050');
  circ(w, x, y - 12, 2, '#fff0b0');
  M.lights.push([x, y - 14, 80]);
}
/* ---------- MINES ---------- */
function mineTunnel(w, s, rails, posts = true) {
  const dx = s[2] - s[0],
    dy = s[3] - s[1],
    l = Math.hypot(dx, dy),
    ux = dx / l,
    uy = dy / l,
    nx = -uy,
    ny = ux,
    h = s[4] / 2 - 3,
    steep = Math.abs(dy) > Math.abs(dx) * 1.6 && l > 120;
  if (steep) {
    for (let t = 10; t < l - 6; t += 11) {
      const x = s[0] + ux * t,
        y = s[1] + uy * t;
      line(w, x - nx * h * 0.8, y - ny * h * 0.8, x + nx * h * 0.8, y + ny * h * 0.8, '#6a4a2a', 4);
      line(
        w,
        x - nx * h * 0.8,
        y - ny * h * 0.8 + 2,
        x + nx * h * 0.8,
        y + ny * h * 0.8 + 2,
        'rgba(0,0,0,.3)',
        1.5
      );
    }
  } else if (rails) {
    for (let t = 6; t < l; t += 13) {
      const x = s[0] + ux * t,
        y = s[1] + uy * t;
      line(w, x - nx * 11, y - ny * 11, x + nx * 11, y + ny * 11, '#4a3420', 4);
    }
    for (const k of [-7, 7])
      line(w, s[0] + nx * k, s[1] + ny * k, s[2] + nx * k, s[3] + ny * k, '#8a8580', 2);
  }
  if (posts)
    for (let t = 40; t < l - 20; t += 90) {
      const x = s[0] + ux * t,
        y = s[1] + uy * t;
      for (const k of [-1, 1]) {
        const px = x + nx * h * k,
          py = y + ny * h * k;
        rrect(w, px - 4, py - 4, 8, 8, 1, '#5a3d22');
        rrect(w, px - 4, py - 4, 3, 8, 1, '#7a5a3a');
      }
      line(w, x - nx * h, y - ny * h, x + nx * h, y + ny * h, 'rgba(70,46,24,.75)', 6);
      line(w, x - nx * h, y - ny * h - 2, x + nx * h, y + ny * h - 2, 'rgba(140,100,60,.5)', 1.5);
    }
}
function minePost(w, x, y) {
  ell(w, x + 8, y + 2, 14, 5, 'rgba(0,0,0,.4)');
  rrect(w, x - 7, y - 48, 14, 48, 2, '#6a4a2a');
  rrect(w, x - 7, y - 48, 5, 48, 2, '#8a6a45');
  rrect(w, x - 16, y - 54, 32, 8, 2, '#5a3d22');
  line(w, x - 13, y - 46, x - 6, y - 38, '#4a3020', 3);
  line(w, x + 13, y - 46, x + 6, y - 38, '#4a3020', 3);
}
function mineLamp(w, M, x, y) {
  line(w, x, y, x, y - 30, '#4a3020', 3);
  line(w, x, y - 30, x + 9, y - 30, '#4a3020', 2);
  rrect(w, x + 5, y - 30, 8, 10, 2, '#2a2a2a');
  glow(w, x + 9, y - 24, 36, '255,200,120', 0.55);
  circ(w, x + 9, y - 25, 2.5, '#ffe8b0');
  M.lights.push([x + 9, y - 24, 90]);
}
function mineCart(w, x, y) {
  ell(w, x + 4, y + 3, 22, 6, 'rgba(0,0,0,.4)');
  poly(w, [x - 20, y - 20, x + 20, y - 20, x + 15, y - 4, x - 15, y - 4], '#5a5048');
  poly(w, [x - 20, y - 20, x + 20, y - 20, x + 18, y - 16, x - 18, y - 16], '#7a7068');
  for (let i = 0; i < 5; i++) circ(w, x - 12 + i * 6, y - 22, 3.2, pick(['#7fd8f0', '#6a5a50', '#8a7a6a']));
  circ(w, x - 11, y - 3, 4, '#2a2a2a');
  circ(w, x + 11, y - 3, 4, '#2a2a2a');
}
function crate(w, x, y) {
  ell(w, x + 3, y + 2, 13, 4, 'rgba(0,0,0,.35)');
  rrect(w, x - 11, y - 20, 22, 20, 2, '#7a5a3a');
  line(w, x - 11, y - 20, x + 11, y, '#5a3d22', 2);
  line(w, x + 11, y - 20, x - 11, y, '#5a3d22', 2);
  rrect(w, x - 11, y - 20, 22, 20, 2, 'rgba(0,0,0,0)');
}
/* out, if given, collects [x, y, rgb] for each vein (the 3D view grows crystals there) */
function oreVeins(w, M, n, out) {
  for (const [x, y] of wallPts(M, n)) {
    const c = R() < 0.75 ? '127,216,240' : '201,160,255';
    if (out) out.push([x, y, c]);
    glow(w, x, y, 10, c, 0.3);
    for (let k = 0; k < 3; k++) {
      const px = x + rs(-5, 5),
        py = y + rs(-4, 4);
      poly(w, [px - 2, py, px, py - rs(3, 6), px + 2, py], `rgba(${c},.9)`);
    }
  }
}
