/* ---------- Ability helpers used by data/classes.js, and what happens after an ability is used. ---------- */
const bolt = (x1, y1, x2, y2, col) =>
  fx.push({ k: 'bolt', x1, y1, x2, y2, col: col || '#dff6ff', t: 0, dur: 0.22 });
const tip = e => ({ x: e.x, y: e.y - hd(e) * (e.s || 1) * 0.5 });
function nearest(from, r, skip) {
  let b = null,
    bd = r;
  for (const m of mobs) {
    if (m.dead || hidMob(m) || unseen(m) || m.sub > 0 || m.state === 'return' || (skip && skip.includes(m)))
      continue;
    const d = dist(m, from);
    if (d < bd) {
      bd = d;
      b = m;
    }
  }
  return b;
}
function push(m, ox, oy, d) {
  const dx = m.x - ox,
    dy = m.y - oy,
    l = Math.hypot(dx, dy) || 1;
  for (let i = 0; i < 10; i++) moveEnt(m, ((dx / l) * d) / 10, ((dy / l) * d) / 10);
}
function aoe(x, y, r, f) {
  for (const m of [...mobs])
    if (!m.dead && !(m.sub > 0) && m.state !== 'return' && Math.hypot(m.x - x, m.y - y) < r + m.sz) f(m);
}
function leap(dx, dy, d) {
  const l = Math.hypot(dx, dy) || 1;
  burst(pl.x, pl.y - 18, '#d8c8a0', 10, 60);
  for (let i = 0; i < 20; i++) {
    const nx = pl.x + ((dx / l) * d) / 20,
      ny = pl.y + ((dy / l) * d) / 20;
    if (!walk(nx, ny)) break;
    pl.x = nx;
    pl.y = ny;
  }
  pl.path = null;
  pl.moveTo = null;
  burst(pl.x, pl.y - 18, '#d8c8a0', 10, 60);
}
const shieldUp = (f, t) => {
  pl.shield = { a: Math.round(pl.maxhp * f), t };
  ft(pl, 'Shielded', '#ffe08a');
  ring(pl.x, pl.y, 50, '#ffe08a');
};
const myAB = () => [...AB[pl.cls], ...(pl.sub ? SUBS[pl.sub].ab : []), ...(pl.lvl >= 30 ? [ASC] : [])];
const fullAB = () => myAB();
const tiersOpen = () => TIER_LV.filter(lv => tierKnown(lv) && (pl.tal2 || {})[lv] == null).length;
/* sound per ability, ability hooks, echo charm */
function abSfx(ab) {
  const i = ab.ic;
  sfx(
    i === 'flame' || i === 'burst' || i === 'meteor'
      ? 'fire'
      : i === 'snow' || i === 'nova'
        ? 'frost'
        : i === 'bolt' || i === 'chain' || i === 'tempest'
          ? 'zap'
          : i === 'heart' || i === 'renew' || i === 'bubble'
            ? 'heal'
            : 'swing'
  );
}
function afterAbility(ab, t) {
  tut('ab', ab.id);
  if (ab.cp) tut('cp', pl.cp);
  if (t) tut('range', gap(t));
  if (pl.mods && pl.mods.echo && ab === myAB()[0] && t && Math.random() < 0.1) {
    const tt = t;
    later(0.3, () => {
      if (!tt.dead) {
        ft(tt, 'Echo!', '#c9b8ff');
        dmgMob(tt, pl.pow * 0.3, { proc: 1, col: '#c9b8ff' });
      }
    });
  }
}
