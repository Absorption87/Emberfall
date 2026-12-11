/* ---------- Visual effects: floating numbers, bursts, rings, beams, delayed actions (later), and their update each frame; hit reactions and footsteps. ---------- */
let hitStop = 0;
function ft(e, s, col, big) {
  fts.push({
    x: e.x + rnd(-8, 8),
    y: e.y,
    h: hd(e) * (e.s || 1) + 6,
    s,
    col,
    t: 0,
    big,
    dx: typeof s === 'number' || /^\d/.test(s) ? rnd(-16, 16) : 0,
  });
}
function burst(x, y, col, n, sp = 90) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283,
      v = rnd(0.3, 1) * sp;
    parts.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 30,
      life: rnd(0.35, 0.7),
      t: 0,
      col,
      sz: rnd(1.5, 3),
    });
  }
}
const ring = (x, y, r, col) => fx.push({ k: 'ring', x, y, r, col, t: 0, dur: 0.5 });
const later = (t, f) => fx.push({ k: 'delay', t: -t, f, dur: 1e9, ab: curAb, emp: curEmp });
const beam = t => fx.push({ k: 'beam', x: t.x, y: t.y, t: 0, dur: 0.45 });
const slash = t =>
  fx.push({ k: 'slash', x: t.x, y: t.y - 12 * (t.s || 1), f: pl.x < t.x ? 1 : -1, t: 0, dur: 0.22 });
const glowFx = (x, y, rgb, dur) => fx.push({ k: 'glowpt', x, y, rgb, t: 0, dur });
function updFx(dt) {
  for (const p of projs) {
    const t = p.t,
      tx = t.x,
      ty = t.y - hd(t) * (t.s || 1) * 0.5,
      dx = tx - p.x,
      dy = ty - p.y,
      d = Math.hypot(dx, dy);
    p.a = Math.atan2(dy, dx);
    if (d < 10) {
      p.done = 1;
      curAb = p.ab || null;
      curEmp = p.emp || 1;
      p.cb();
      curAb = null;
      curEmp = 1;
      if (!p.arrow) burst(tx, ty, p.col, 8, 80);
    } else {
      const s = Math.min(d, p.sp * dt);
      p.x += (dx / d) * s;
      p.y += (dy / d) * s;
      if (!p.arrow && Math.random() < 0.6)
        parts.push({
          x: p.x,
          y: p.y,
          vx: rnd(-15, 15),
          vy: rnd(-15, 15),
          life: 0.3,
          t: 0,
          col: p.col,
          sz: 2,
        });
    }
  }
  projs = projs.filter(p => !p.done);
  const run = [];
  for (const f of fx) {
    f.t += dt;
    if (f.k === 'delay' && f.t >= 0 && !f.fired) {
      f.fired = 1;
      run.push(f);
    }
  }
  fx = fx.filter(f => (f.k === 'delay' ? !f.fired : f.t < f.dur));
  for (const f of run) {
    curAb = f.ab || null;
    curEmp = f.emp || 1;
    f.f();
    curAb = null;
    curEmp = 1;
  }
  for (const g of tgs) {
    g.t += dt;
    if (g.t >= g.dur && !g.done) {
      g.done = 1;
      shake = Math.max(shake, 0.3);
      ring(g.x, g.y, g.r, '#ff6a4a');
      burst(g.x, g.y, '#9a7a6a', 18, 150);
      if (pl && !pl.dead && Math.hypot(pl.x - g.x, (pl.y - g.y) / 0.62) < g.r + pl.r * 0.3) hurtPl(Math.max(g.dmg, g.pct ? hpShare(g.pct) : 0), 1);
      if (g.end) g.end();
    }
  }
  tgs = tgs.filter(g => !g.done);
  for (const p of parts) {
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 120 * dt;
  }
  parts = parts.filter(p => p.t < p.life);
  for (const f of fts) f.t += dt;
  fts = fts.filter(f => f.t < 1.2);
  shake = Math.max(0, shake - dt);
}
/* hit reactions: called by dmgMob whenever a blow lands */
function hitFeedback(m, r, o) {
  if (r > 0 && m) {
    m.hitT = T;
    if (SET.motion && !o.dot && !o.proc && (m.dead || r >= m.maxhp * 0.18))
      hitStop = Math.max(hitStop, m.dead && (m.elite || m.rare) ? 0.09 : 0.05);
  }
}
/* footsteps: small puffs of whatever the ground is made of */
const DUST = {
  over: '#c4ad84',
  deep: '#8d8576',
  crypt: '#7d7a86',
  sanc: '#9a96a8',
  sea: '#eadcb4',
  sky: 'rgba(255,255,255,.9)',
  cinder: '#4f413c',
  star: '#b9a8e8',
  descent: '#8a8070',
  road: '#6a6050',
  capital: '#c8ccd0',
};
let stepAcc = 0;
/* footsteps: small puffs of whatever the ground is made of */
function footsteps(x0, y0, m0) {
  if (!pl || pl.dead || MAP !== m0 || cut) return;
  const d = Math.hypot(pl.x - x0, pl.y - y0);
  if (d > 40 || d < 0.05) return;
  stepAcc += d;
  const gap = pl.riding ? 30 : 22;
  if (stepAcc > gap && !(pl.lift > 0)) {
    stepAcc = 0;
    const col = DUST[MAP.id] || '#a89c84',
      n = pl.riding ? 3 : 2;
    for (let i = 0; i < n; i++)
      parts.push({
        x: pl.x + rnd(-5, 5) - pl.f * 4,
        y: pl.y - 1,
        vx: rnd(-16, 16) - pl.f * 12,
        vy: rnd(-32, -16),
        life: rnd(0.28, 0.45),
        t: 0,
        col,
        sz: rnd(2, 3.4),
      });
  }
}
function confetti(x, y, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283,
      v = rnd(40, 140);
    parts.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 60,
      life: rnd(0.6, 1.1),
      t: 0,
      col: `hsl(${(Math.random() * 360) | 0},90%,62%)`,
      sz: rnd(2, 3.5),
    });
  }
}
