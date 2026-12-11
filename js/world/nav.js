/* ---------- Walkability and path finding: solid shapes, island ellipses and bridges, the nav grids (cached per tide, dream, helm and cloak state). ---------- */
function segD(x, y, s) {
  const dx = s[2] - s[0],
    dy = s[3] - s[1],
    l = dx * dx + dy * dy;
  let t = l ? ((x - s[0]) * dx + (y - s[1]) * dy) / l : 0;
  t = clamp(t, 0, 1);
  return Math.hypot(x - (s[0] + t * dx), y - (s[1] + t * dy));
}
function bucketSol(M) {
  const B = new Map();
  M.sol.c.forEach((c, i) => {
    for (let bx = Math.floor((c[0] - c[2]) / 64); bx <= Math.floor((c[0] + c[2]) / 64); bx++)
      for (let by = Math.floor((c[1] - c[2]) / 64); by <= Math.floor((c[1] + c[2]) / 64); by++) {
        const k = bx + by * 4096;
        if (!B.has(k)) B.set(k, []);
        B.get(k).push(c);
      }
  });
  M.sb = B;
}
function solidHit(M, x, y) {
  const S = M.sol;
  if (!S) return false;
  const L = M.sb && M.sb.get(Math.floor(x / 64) + Math.floor(y / 64) * 4096);
  if (L) for (const c of L) if ((x - c[0]) ** 2 + (y - c[1]) ** 2 < c[2] * c[2]) return true;
  for (const r of S.r) if (x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3]) return true;
  for (const e of S.e) {
    const a = (x - e[0]) / e[2],
      b = (y - e[1]) / e[3];
    if (a * a + b * b < 1) return true;
  }
  return false;
}
const segOn = (M, s) => {
  const t = s[5];
  return (
    !t ||
    (t === 'low'
      ? M.tide !== 'high' || !!M.helm
      : t === 'dream'
        ? !!M.dream
        : t === 'crust'
          ? !!M.cloak
          : true)
  );
};
function walkExact(M, x, y) {
  const X0 = M.x0 || 0,
    Y0 = M.y0 || 0;
  if (x < X0 + 16 || y < Y0 + 30 || x > X0 + M.w - 16 || y > Y0 + M.h - 16) return false;
  const I = M.isl;
  if (I) {
    let ok = false;
    for (const e of I.e) {
      const a = (x - e[0]) / e[2],
        b = (y - e[1]) / e[3];
      if (a * a + b * b <= 1) {
        ok = true;
        break;
      }
    }
    if (!ok)
      for (const s of I.b)
        if (segD(x, y, s) <= s[4] / 2 && segOn(M, s)) {
          ok = true;
          break;
        }
    if (!ok && M.sand && (M.tide !== 'high' || M.helm))
      for (const s of M.sand)
        if (segD(x, y, s) <= s[4] / 2) {
          ok = true;
          break;
        }
    if (!ok && I.r)
      for (const r of I.r)
        if (x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]) {
          ok = true;
          break;
        }
    if (!ok) return false;
  }
  return !solidHit(M, x, y);
}
function walkIn(M, x, y) {
  const F = M.fg;
  if (!F) return walkExact(M, x, y);
  const cx = Math.floor((x - F.ox) / 8),
    cy = Math.floor((y - F.oy) / 8);
  if (cx < 0 || cy < 0 || cx >= F.w || cy >= F.h) return false;
  return F.g[cy * F.w + cx] === 1;
}
/* Nav grids depend only on the land's shape and its switchable paths (tide, helm, dream bridges, cloak),
   so each combination is built once and reused. Clear M.navC whenever the shape itself changes (seeds). */
const navKey = M => `${M.tide || ''}|${M.helm ? 1 : 0}|${M.dream ? 1 : 0}|${M.cloak ? 1 : 0}`;
function buildNav(M) {
  const k = navKey(M),
    C = M.navC || (M.navC = new Map()),
    hit = C.get(k);
  if (hit) {
    M.fg = hit.fg;
    M.ng = hit.ng;
    return;
  }
  buildNav0(M);
  C.set(k, { fg: M.fg, ng: M.ng });
}
function buildNav0(M) {
  const ox = M.x0 || 0,
    oy = M.y0 || 0,
    fw = Math.ceil(M.w / 8),
    fh = Math.ceil(M.h / 8),
    g = new Uint8Array(fw * fh);
  for (let y = 0; y < fh; y++)
    for (let x = 0; x < fw; x++) g[y * fw + x] = walkExact(M, ox + x * 8 + 4, oy + y * 8 + 4) ? 1 : 0;
  M.fg = { w: fw, h: fh, g, ox, oy };
  const nw = Math.ceil(M.w / 16),
    nh = Math.ceil(M.h / 16),
    n = new Uint8Array(nw * nh);
  for (let y = 0; y < nh; y++)
    for (let x = 0; x < nw; x++) {
      const a = 2 * y * fw + 2 * x;
      n[y * nw + x] = g[a] && g[a + 1] && g[a + fw] && g[a + fw + 1] ? 1 : 0;
    }
  M.ng = { w: nw, h: nh, n, ox, oy };
}
function lineWalk(M, x1, y1, x2, y2) {
  const d = Math.hypot(x2 - x1, y2 - y1),
    n = Math.ceil(d / 6);
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    if (!walkIn(M, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t)) return false;
  }
  return true;
}
function nearOpen(N, i) {
  const x0 = i % N.w,
    y0 = (i / N.w) | 0;
  for (let r = 1; r < 16; r++) {
    let best = -1,
      bd = 1e9;
    for (let y = y0 - r; y <= y0 + r; y++)
      for (let x = x0 - r; x <= x0 + r; x++) {
        if (x < 0 || y < 0 || x >= N.w || y >= N.h) continue;
        if (Math.max(Math.abs(x - x0), Math.abs(y - y0)) !== r) continue;
        const j = y * N.w + x;
        if (N.n[j]) {
          const d = (x - x0) ** 2 + (y - y0) ** 2;
          if (d < bd) {
            bd = d;
            best = j;
          }
        }
      }
    if (best >= 0) return best;
  }
  return -1;
}
const DIRS = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, 1.414],
  [1, -1, 1.414],
  [-1, 1, 1.414],
  [-1, -1, 1.414],
];
function findPath(M, sx, sy, tx, ty, lim = 9000) {
  const N = M.ng,
    W = N.w,
    H = N.h,
    g = N.n,
    id = (x, y) =>
      clamp(Math.floor((y - N.oy) / 16), 0, H - 1) * W + clamp(Math.floor((x - N.ox) / 16), 0, W - 1);
  let s = id(sx, sy),
    t = id(tx, ty);
  if (!g[s]) s = nearOpen(N, s);
  if (!g[t]) t = nearOpen(N, t);
  if (s < 0 || t < 0) return null;
  if (s === t) return walkIn(M, tx, ty) ? [[tx, ty]] : [];
  const G = new Float32Array(W * H).fill(1e9),
    P = new Int32Array(W * H).fill(-1),
    C = new Uint8Array(W * H),
    tx_ = t % W,
    ty_ = (t / W) | 0;
  const hh = i => {
    const dx = Math.abs((i % W) - tx_),
      dy = Math.abs(((i / W) | 0) - ty_);
    return dx + dy - 0.586 * Math.min(dx, dy);
  };
  const hp = [],
    push = (f, i) => {
      hp.push([f, i]);
      let k = hp.length - 1;
      while (k > 0) {
        const p = (k - 1) >> 1;
        if (hp[p][0] <= hp[k][0]) break;
        const tmp = hp[p];
        hp[p] = hp[k];
        hp[k] = tmp;
        k = p;
      }
    },
    pop = () => {
      const top = hp[0],
        l = hp.pop();
      if (hp.length) {
        hp[0] = l;
        let k = 0;
        for (;;) {
          const a = 2 * k + 1,
            b = a + 1;
          let m = k;
          if (a < hp.length && hp[a][0] < hp[m][0]) m = a;
          if (b < hp.length && hp[b][0] < hp[m][0]) m = b;
          if (m === k) break;
          const tmp = hp[m];
          hp[m] = hp[k];
          hp[k] = tmp;
          k = m;
        }
      }
      return top;
    };
  G[s] = 0;
  push(hh(s), s);
  let best = s,
    bh = hh(s),
    n = 0;
  while (hp.length && n++ < lim) {
    const i = pop()[1];
    if (C[i]) continue;
    C[i] = 1;
    if (i === t) {
      best = t;
      break;
    }
    const h = hh(i);
    if (h < bh) {
      bh = h;
      best = i;
    }
    const x = i % W,
      y = (i / W) | 0;
    for (const [dx, dy, c] of DIRS) {
      const nx = x + dx,
        ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = ny * W + nx;
      if (!g[j] || C[j]) continue;
      if (dx && dy && (!g[y * W + nx] || !g[ny * W + x])) continue;
      const ng = G[i] + c;
      if (ng < G[j]) {
        G[j] = ng;
        P[j] = i;
        push(ng + hh(j), j);
      }
    }
  }
  const pts = [];
  for (let i = best; i !== -1 && i !== s; i = P[i])
    pts.push([N.ox + ((i % W) + 0.5) * 16, N.oy + (((i / W) | 0) + 0.5) * 16]);
  pts.reverse();
  if (best === t && walkIn(M, tx, ty)) pts.push([tx, ty]);
  if (pts.length > 300) return pts;
  const out = [];
  let cx = sx,
    cy = sy,
    k = 0;
  while (k < pts.length) {
    let j = k;
    while (j + 1 < pts.length && lineWalk(M, cx, cy, pts[j + 1][0], pts[j + 1][1])) j++;
    out.push(pts[j]);
    cx = pts[j][0];
    cy = pts[j][1];
    k = j + 1;
  }
  return out;
}
function followPath(e, sp, dt) {
  const p = e.path;
  for (let g = 0; g < 4; g++) {
    if (!p || !p.length) return false;
    const w = p[0];
    if (Math.hypot(w[0] - e.x, w[1] - e.y) < 5) {
      p.shift();
      continue;
    }
    const mv = step(e, w[0], w[1], sp, dt, 0);
    if (!mv) e.path = null;
    return mv;
  }
  return false;
}
/* Build the other tide and dream-bridge grids in idle moments, one per pass, so the first switch doesn't stall a frame. */
function warmNav() {
  for (const [id, flag, vals] of [
    ['sea', 'tide', ['low', 'high']],
    ['star', 'dream', [true, false]],
  ]) {
    const M = typeof MAPS !== 'undefined' && MAPS[id];
    if (!M || !M.fg || !M.navC) continue;
    for (const v of vals) {
      const old = M[flag];
      M[flag] = v;
      const k = navKey(M);
      if (M.navC.has(k)) {
        M[flag] = old;
        continue;
      }
      const fg = M.fg,
        ng = M.ng;
      buildNav0(M);
      M.navC.set(k, { fg: M.fg, ng: M.ng });
      M[flag] = old;
      M.fg = fg;
      M.ng = ng;
      return;
    }
  }
}
setInterval(() => {
  if (typeof requestIdleCallback === 'function') requestIdleCallback(warmNav, { timeout: 4000 });
  else warmNav();
}, 2500);
/* the nearest open ground to (x, y), looking out in rings to 900 px; null if there is none */
function openNear(M, x, y) {
  for (let r = 16; r <= 900; r += 16)
    for (let a = 0; a < 6.283; a += 16 / r) {
      const px = x + Math.cos(a) * r,
        py = y + Math.sin(a) * r;
      if (walkExact(M, px, py) && walkExact(M, px + 12, py) && walkExact(M, px - 12, py)) return [px, py];
    }
  return null;
}
