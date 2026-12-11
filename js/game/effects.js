/* ---------- Combat effects: projectiles, ground targets, damage over time, crowd control, healing, totems. ---------- */
function proj(t, col, sp, cb, sz) {
  projs.push({ x: pl.x + pl.f * 8, y: pl.y - 30, t, col: chroma(col), sp, cb, sz, ab: curAb, emp: curEmp });
}
function arrow(t, cb, col) {
  projs.push({
    x: pl.x + pl.f * 8,
    y: pl.y - 24,
    t,
    col: chroma(col || '#f3e6c8'),
    sp: 760,
    cb,
    arrow: 1,
    ab: curAb,
    emp: curEmp,
  });
}
function mproj(m) {
  projs.push({
    x: m.x + m.f * 8,
    y: m.y - hd(m) * m.s * 0.6,
    t: pl,
    col: m.d.pc,
    sp: 430,
    sz: 5,
    cb: () => hurtPl(m.dmg),
  });
}
/* Sagas: a marked circle hits for at least a share of the hero's health (after armour), so gear never makes the red
   circles safe to stand in: a boss's 30%, a rare's 24%, anything else's 20% (a glint beetle's blast 18%), less for
   small circles (a beam's links) */
let TG_FROM = null;
const hpShare = p => (p * pl.maxhp * DF().dm) / Math.max(0.35, 1 - pl.arm);
function tg(x, y, r, dur, dmg, end) {
  const f = TG_FROM,
    pct = (f ? (f.elite ? 0.3 : f.d.rare ? 0.24 : 0.2) : 0.18) * Math.min(1, r / 60);
  tgs.push({ x, y, r, t: 0, dur, dmg: dmg * dmgScale(), pct, end });
}
function dot(m, n, total, dur, col) {
  total *= 1 + (te().dot || 0);
  m.dots[n] = { per: total / (dur / 3), tk: 3, left: dur, col, ab: curAb, emp: curEmp };
  ft(m, n, col);
}
function stun(m, d) {
  if (m.d.dummy) return;
  interruptMob(m);
  m.stun = Math.max(m.stun, m.elite ? d * 0.35 : m.d.rare ? d * 0.6 : d);
}
function slow(m, d) {
  m.slow = Math.max(m.slow, d);
}
function root(m, d) {
  if (m.d.dummy) return;
  m.root = Math.max(m.root, m.elite ? d * 0.3 : d);
}
function heal(a, quiet) {
  if (!quiet) sfx('heal');
  a = Math.round(a * (1 + (te().heal || 0)));
  pl.hp = Math.min(pl.maxhp, pl.hp + a);
  ft(pl, '+' + a, '#7dff8a');
  if (!quiet) burst(pl.x, pl.y - 20, '#9dffa0', 12, 60);
}
function totem(kind) {
  totems = totems.filter(t => t.kind !== kind);
  totems.push({
    kind,
    k: kind === 'sear' ? 'tsear' : 'ttide',
    x: pl.x + pl.f * 22,
    y: pl.y + 4,
    left: 12,
    tk: 0.4,
    s: 1,
    sz: 6,
  });
  burst(pl.x + pl.f * 22, pl.y, kind === 'sear' ? '#ffb070' : '#a8e8ff', 10, 50);
}
