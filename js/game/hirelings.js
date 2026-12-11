/* ---------- Hirelings: after the siege (Act 2), Rook the broker in the Lucky Lantern hires out one companion at a time.
   Four kinds: a Sellsword who draws enemies off you, an Archer, a Hedge Mage whose bolts burst, and a Field Medic who heals.
   Each kind keeps its own level and experience (pl.home.hires[kind] = {lvl, xp}); they learn from the fights they share
   with you, faster than you do, but never pass your level. Downed hirelings get back up after a short rest.
   The walking companion is the entity `hire` (null when none); mobs.js asks hireAggro(m) whom to hit. ---------- */
const HIRES = {
  sword: { n: 'Sellsword', nm: 'Bryn', d: 'Tough and stubborn. Enemies she hits turn on her instead of you.', hp: 1.5, arm: 0.3, rng: 0, cd: 1.6, dm: 1.0, pal: ['#7a2a2a', '#d9a982', '#3a2a1a', { hat: 'helm', prop: 'sword' }] },
  archer: { n: 'Archer', nm: 'Wil', d: 'Stays back and shoots whatever you are fighting.', hp: 0.9, arm: 0.1, rng: 220, cd: 1.7, dm: 1.05, pal: ['#3a6a3a', '#c99a72', '#a06a3a', { hat: 'feather', prop: 'bow' }] },
  mage: { n: 'Hedge Mage', nm: 'Ottoline', d: 'Slow, bursting bolts that hit everything near the target.', hp: 0.8, arm: 0, rng: 200, cd: 2.6, dm: 0.8, aoe: 70, pal: ['#4a3a8a', '#f0c8a0', '#d8d8d8', { robe: 1, prop: 'staff' }] },
  medic: { n: 'Field Medic', nm: 'Sister Mabry', d: 'Patches you up in a fight, and herself when she must. A weak fighter.', hp: 1.0, arm: 0.1, rng: 180, cd: 2.2, dm: 0.5, heal: 1, pal: ['#e8e0d0', '#d9a982', '#6a3a2a', { robe: 1, ap: '#c04a4a', prop: 'satchel' }] },
};
const HIRE_FEE = 500;
/* Sagas: creatures are tougher than the classic numbers the hirelings were built on (SAGA_HP, js/game/difficulty.js), so a
   hireling's health and power are scaled to match. Measured against a geared hero at levels 10 to 18 (1,550 to 2,170
   health, 270 to 330 damage a second): the Sellsword has about the hero's health and a third of their damage, the
   Archer a third of their damage from range, the Hedge Mage less but in bursts; the Field Medic's heals are not scaled. */
const HIRE_SAGA = { hp: 2.7, pow: 3.2 };
const hireNeed = L => Math.round(XPN_OLD[Math.min(L, XPN_OLD.length - 1)] * 0.6);
let hire = null;
const hireRec = () => pl && pl.home && pl.home.hire && pl.home.hires[pl.home.hire];
/* make (or remake) the walking companion from the saved record, next to the hero */
function hireMake() {
  const k = pl && pl.home && pl.home.hire,
    r = hireRec();
  if (!k || !r) {
    hire = null;
    return;
  }
  const A = HIRES[k],
    p = A.pal;
  hire = { k: 'folk', hk: k, id: 'hire', n: A.nm, pal: P(p[0], p[1], p[2], p[3]), s: 1, sz: 11, r: 10, f: 1, ph: 0, swing: 1, rp: 0, path: null, lunge: 0, respawn: 99 };
  hireStats();
  hire.hp = hire.maxhp;
  hirePlace();
}
function hireStats() {
  const A = HIRES[hire.hk],
    r = hireRec(),
    L = r.lvl,
    g = { hp: 0, pow: 0, arm: 0, haste: 0 };
  for (const it of Object.values(r.eq || {})) if (it) for (const k in it.st) g[k] += it.st[k];
  hire.lvl = L;
  hire.maxhp = Math.round(((80 + 22 * L) * A.hp + g.hp) * HIRE_SAGA.hp);
  hire.pow = (6 + 2.4 * L + g.pow) * (A.heal && hireTac('smite') ? 1 : A.dm) * HIRE_SAGA.pow;
  hire.arm = Math.min(0.6, A.arm + g.arm);
  hire.haste = Math.min(0.3, g.haste);
  hire.hp = Math.min(hire.hp || hire.maxhp, hire.maxhp);
}
function hirePlace() {
  if (!hire) return;
  hire.map = MAP.id;
  hire.path = null;
  for (const [dx, dy] of [
    [-34, 10],
    [34, 10],
    [0, 30],
    [0, -30],
    [-60, 0],
    [60, 0],
  ])
    if (walk(pl.x + dx, pl.y + dy)) {
      hire.x = pl.x + dx;
      hire.y = pl.y + dy;
      return;
    }
  hire.x = pl.x;
  hire.y = pl.y;
}
/* whom a monster swings at: the Sellsword holds the attention of anything she hits (bosses ignore her) */
const hireAggro = m => hire && !hire.dead && hire.map === MAP.id && m.htaunt > T && !m.elite;
function hireHurt(dmg) {
  if (!hire || hire.dead) return;
  const d = Math.max(1, Math.round(dmg * (1 - hire.arm) * (hire.wallT > T ? 1 - Math.min(0.7, 0.4 * hire.wallX) : 1)));
  hire.hp -= d;
  ft(hire, `-${d}`, '#ff9a7a');
  if (hire.hp <= 0) {
    hire.hp = 0;
    hire.dead = 1;
    hire.rv = 20;
    hire.tgt = null;
    log(`${hire.n} is down! They will be back on their feet in a moment.`, 'cb');
    hireSay(HTALK[hire.hk].down, 1);
  }
}
function hireTarget() {
  const t = pl.target;
  if (t && !t.dead && t.state === 'chase' && dist(t, pl) < 420) return t;
  let best = null,
    bd = 320;
  for (const m of mobs)
    if (!m.dead && m.state === 'chase' && !(m.sub > 0)) {
      const d = dist(m, pl);
      if (d < bd) [best, bd] = [m, d];
    }
  return best;
}
function hireAttack(t) {
  const A = HIRES[hire.hk],
    P = hire.pow;
  hire.swing = A.cd * (1 - hire.haste);
  hire.f = t.x > hire.x ? 1 : -1;
  hire.hits = (hire.hits || 0) + 1;
  if (!A.rng) {
    hire.lunge = 0.15;
    if (!hireTac('fear')) t.htaunt = Math.max(t.htaunt || 0, T + 4);
    dmgMob(t, P, { proc: 1, col: '#ffd0a0' });
    const cl = hireTac('cleave');
    if (cl) aoe(t.x, t.y, 60, m => m !== t && dmgMob(m, P * 0.5 * cl, { proc: 1, col: '#ffd0a0' }));
    sfx('hit');
    return;
  }
  /* special shots wait for their cooldown */
  const pin = hireReady('pin'),
    frz = hireReady('freeze'),
    eagle = hireTac('eagle') && hire.hits % 5 === 0;
  const hit = () => {
    if (!hire || t.dead) return;
    if (A.aoe) {
      ring(t.x, t.y, A.aoe, '#c9a6ff');
      aoe(t.x, t.y, A.aoe, m => dmgMob(m, P, { proc: 1, col: '#d8c0ff' }));
    } else dmgMob(t, eagle ? P * 2.5 : P, { proc: 1, col: A.heal ? '#c8ffd0' : '#f3e6c8' });
    if (eagle && !t.dead) {
      slow(t, 3);
      ft(t, 'Eagle Eye!', '#ffe08a');
    }
    if (pin) {
      root(t, 3 * pin);
      ft(t, 'Pinned', '#f3e6c8');
    }
    if (frz) {
      stun(t, 2.5 * frz);
      slow(t, 4);
      ft(t, 'Frozen', '#9fe8ff');
      burst(t.x, t.y - 16, '#bfefff', 14, 70);
    }
    const bu = hireTac('burn');
    if (bu && !t.dead) {
      t.dots.Burn = { per: (P * bu) / 2, tk: 3, left: 6, col: '#ff8a3d' };
      ft(t, 'Burning', '#ff8a3d');
    }
    const mk = hireTac('mark');
    if (mk) {
      t.markT = T + 6;
      t.markX = 0.12 * mk;
    }
    const pc = hireTac('pierce');
    if (pc) {
      let n = 0;
      for (const m of mobs)
        if (n < 2 && m !== t && !m.dead && dist(m, t) < 80 && dist(m, hire) > dist(t, hire)) {
          dmgMob(m, P * 0.6 * pc, { proc: 1, col: '#f3e6c8' });
          n++;
        }
    }
    const ch = hireTac('chain');
    if (ch) {
      let n = 0;
      for (const m of mobs)
        if (n < 2 && m !== t && !m.dead && m.state === 'chase' && dist(m, t) < 130) {
          dmgMob(m, P * 0.5 * ch, { proc: 1, col: '#d8c0ff' });
          burst(m.x, m.y - 18, '#d8c0ff', 6, 40);
          n++;
        }
    }
    const sm = hireTac('smite');
    if (sm && hire.hits % 3 === 0) stun(t, 1 * sm);
  };
  projs.push({
    x: hire.x + hire.f * 8,
    y: hire.y - 26,
    t,
    col: frz ? '#9fe8ff' : hireTac('burn') ? '#ff9a4a' : A.aoe ? '#b88aff' : A.heal ? '#9fffb0' : '#f3e6c8',
    sp: A.aoe ? 420 : 640,
    cb: hit,
    sz: A.aoe ? 6 : 4,
    arrow: hire.hk === 'archer' ? 1 : 0,
  });
}
/* ---------- tactics that fire on their own cooldowns (shouts, roars, volleys, wards) ---------- */
function hireTactics(t) {
  const near = (o, r) => mobs.filter(m => !m.dead && m.state === 'chase' && !m.d.dummy && dist(m, o) < r);
  let x;
  if ((x = hireTac('taunt')) && near(hire, 160).some(m => !(m.htaunt > T) && !m.elite) && hireReady('taunt')) {
    for (const m of near(hire, 160)) if (!m.elite) m.htaunt = T + 6 * x;
    ring(hire.x, hire.y, 160, '#ffd0a0');
    ft(hire, 'Challenge!', '#ffd0a0', 1);
  }
  if ((x = hireTac('fear'))) {
    const crowd = near(pl, 150);
    if ((crowd.length >= 2 || (crowd.length && pl.hp < pl.maxhp * 0.5)) && hireReady('fear')) {
      for (const m of near(hire, 170)) if (!m.elite && !m.d.rare) m.fear = 3 * x;
      ring(hire.x, hire.y, 170, '#c9a6ff');
      ft(hire, 'Flee!', '#c9a6ff', 1);
    }
  }
  if ((x = hireTac('wall')) && hire.hp < hire.maxhp * 0.5 && hireReady('wall')) {
    hire.wallT = T + 5;
    hire.wallX = x;
    ft(hire, 'Shield Wall', '#bfe0ff', 1);
  }
  if ((x = hireTac('volley')) && t && hireReady('volley')) {
    ring(t.x, t.y, 80, '#f3e6c8');
    for (let i = 0; i < 10; i++) parts.push({ x: t.x + rnd(-70, 70), y: t.y - rnd(60, 110), vx: 0, vy: 420, life: 0.25, t: 0, col: '#f3e6c8', sz: 2 });
    aoe(t.x, t.y, 80, m => dmgMob(m, hire.pow * 1.2 * x, { proc: 1, col: '#f3e6c8' }));
  }
  if ((x = hireTac('nova')) && (near(hire, 80).length || near(pl, 80).length) && hireReady('nova')) {
    const c = near(hire, 80).length ? hire : pl;
    ring(c.x, c.y, 110, '#9fe8ff');
    aoe(c.x, c.y, 110, m => {
      slow(m, 4);
      dmgMob(m, hire.pow * 0.8 * x, { proc: 1, col: '#bfefff' });
    });
  }
  if ((x = hireTac('ward')) && pl.inC && !pl.shield && hireReady('ward')) {
    pl.shield = { a: Math.round(pl.maxhp * 0.12 * x), t: 10 };
    ft(pl, 'Warded', '#ffe08a');
  }
  if ((x = hireTac('rally')) && pl.inC && hireReady('rally')) {
    pl.buffs.rally = { n: 'Rallied', t: 6, col: '#ffb070', pow: 0.15 * x };
    stats();
    ft(pl, 'Rallied!', '#ffb070');
  }
  if ((x = hireTac('oath')) && pl.hp < pl.maxhp * 0.3 && hireReady('oath')) {
    hirePlace();
    for (const m of near(pl, 220)) if (!m.elite) m.htaunt = T + 5;
    hire.wallT = T + 5;
    hire.wallX = x;
    ring(hire.x, hire.y, 120, '#ff9a7a');
    ft(hire, 'For the Company!', '#ffb0a0', 1);
  }
  if ((x = hireTac('circle')) && t && pl.inC && hireReady('circle')) hire.circ = { x: pl.x, y: pl.y, until: T + 5, next: T, s: x };
  if (hire.circ && T < hire.circ.until && T >= hire.circ.next) {
    const C = hire.circ;
    C.next = T + 1;
    ring(C.x, C.y, 100, '#9fe86a');
    aoe(C.x, C.y, 100, m => dmgMob(m, hire.pow * 0.4 * C.s, { proc: 1, col: '#c8f0a0' }));
    if (Math.hypot(pl.x - C.x, pl.y - C.y) < 100) pl.hp = Math.min(pl.maxhp, pl.hp + pl.maxhp * 0.01 * C.s);
  }
  if ((x = hireTac('triage')) && pl.inC && pl.hp < pl.maxhp * 0.85 && hireReady('triage')) {
    const a = Math.round(pl.maxhp * 0.25 * x);
    pl.hp = Math.min(pl.maxhp, pl.hp + a);
    pl.buffs.triage = { n: 'Triage', t: 6, col: '#9fffb0', arm: Math.min(0.3, 0.2 * x) };
    stats();
    ft(pl, `Triage +${a}`, '#7dff8a', 1);
  }
  if ((x = hireTac('second')) && pl.hp < pl.maxhp * 0.2 && dist(hire, pl) < 300 && hireReady('second')) {
    const a = Math.round(pl.maxhp * Math.min(0.7, 0.4 * x));
    pl.hp = Math.min(pl.maxhp, pl.hp + a);
    ft(pl, `Second Wind +${a}`, '#7dff8a', 1);
    burst(pl.x, pl.y - 20, '#9fffb0', 20, 90);
  }
}
listen('tick', dt => {
  if (!hire || !pl || pl.dead || !MAP) return;
  if (hire.map !== MAP.id || dist(hire, pl) > 650) hirePlace();
  hire.lunge = Math.max(0, hire.lunge - dt);
  if (hire.dead) {
    hire.rv -= dt;
    if (hire.rv <= 0) {
      hire.dead = 0;
      hire.hp = Math.round(hire.maxhp * 0.5);
      hirePlace();
      burst(hire.x, hire.y - 20, '#9fffb0', 12, 60);
      log(`${hire.n} is back on their feet.`, 'cb');
      hireSay(HTALK[hire.hk].up, 1);
    }
    return;
  }
  const A = HIRES[hire.hk];
  hire.swing -= dt;
  /* the Field Medic heals whoever needs it most */
  if (A.heal && hire.swing <= 0) {
    const who = pl.hp < pl.maxhp * 0.8 ? pl : hire.hp < hire.maxhp * 0.6 ? hire : null;
    if (who && dist(hire, who) < 240) {
      const amt = Math.round(pl.maxhp * 0.05 + (hire.pow / HIRE_SAGA.pow) * 1.6);
      who.hp = Math.min(who.maxhp, who.hp + amt);
      ft(who, `+${amt}`, '#7dff8a');
      burst(who.x, who.y - 20, '#9fffb0', 10, 50);
      hire.swing = A.cd * (1 - hire.haste);
    }
  }
  let t = hire.tgt;
  if (!t || t.dead || t.state !== 'chase' || t.sub > 0 || dist(t, pl) > 450) t = hire.tgt = hireTarget();
  hireTactics(t);
  let mv = false;
  if (t) {
    const reach = A.rng || t.sz + 18;
    if (dist(hire, t) > reach || (A.rng && !lineWalk(MAP, hire.x, hire.y, t.x, t.y))) mv = chaseTo(hire, t.x, t.y, 165, dt, reach - 6);
    else if (hire.swing <= 0) hireAttack(t);
    if (!mv) hire.f = t.x > hire.x ? 1 : -1;
  } else {
    hire.hp = Math.min(hire.maxhp, hire.hp + hire.maxhp * 0.04 * dt);
    const gx = pl.x - (pl.f || 1) * 34,
      gy = pl.y + 10,
      d = Math.hypot(hire.x - gx, hire.y - gy);
    if (d > 26) mv = chaseTo(hire, gx, gy, d > 140 ? 300 : 175, dt, 8);
  }
  if (mv) hire.ph += dt * 11;
});
/* they learn from every fight they share with you */
listen('kill', m => {
  const r = hireRec();
  if (!hire || !r || hire.dead || hire.map !== MAP.id || dist(hire, m) > 700) return;
  /* fights shared: enough of them and the hireling has something to ask (their personal quest) */
  r.kills = (r.kills || 0) + 1;
  const Q = HQ[hire.hk];
  if (Q && r.kills >= Q.need && !pl.fl['hq_' + hire.hk]) {
    pl.fl['hq_' + hire.hk] = 1;
    hireSay(HTALK[hire.hk].ask, 1);
    log(`${hire.n} has something to ask you. Talk to Rook in the Lucky Lantern.`, 'q');
    qtDirty = 1;
  }
  if (r.lvl >= Math.min(Math.round(PLV()), CAP)) return;
  const d = m.pw - r.lvl,
    x = m.elite
      ? Math.max(200, 650 + (m.pw - 9) * 230)
      : d <= -4
        ? 0
        : Math.round((28 + m.pw * 12) * (m.pw > 9 ? 1 + (m.pw - 9) * 0.15 : 1) * (m.temp ? 0.3 : 1) * (m.rare ? 4 : 1) * clamp(1 + d * 0.12, 0.3, 1.5));
  r.xp += x;
  while (r.lvl < Math.min(Math.round(PLV()), CAP) && r.xp >= hireNeed(r.lvl)) {
    r.xp -= hireNeed(r.lvl);
    r.lvl++;
    hireStats();
    hire.hp = hire.maxhp;
    ft(hire, 'Level up!', '#f2c14e', 1);
    burst(hire.x, hire.y - 20, '#f2c14e', 16, 80);
    log(`<b>${hire.n}</b> the ${HIRES[hire.hk].n} reaches level ${r.lvl}.`, 'q');
    hireSay(pick(HTALK[hire.hk].lvl));
  }
  if (r.lvl >= Math.round(PLV())) r.xp = Math.min(r.xp, hireNeed(r.lvl) - 1);
});
listen('travel', () => {
  if (pl && pl.home && pl.home.hire) {
    if (!hire || hire.hk !== pl.home.hire) hireMake();
    else hirePlace();
  } else hire = null;
});
/* in the world: name, level and health over the companion's head (called from drawWorldText) */
function drawHireText(scr, label) {
  if (!hire || hire.map !== MAP.id || !inView(hire)) return;
  const [x, y] = scr(hire.x, hire.y, hd(hire) + 8),
    w = 46;
  ctx.fillStyle = 'rgba(0,0,0,.75)';
  ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, 7);
  ctx.fillStyle = hire.dead ? '#777' : '#5ac06a';
  ctx.fillRect(x - w / 2, y, (w * hire.hp) / hire.maxhp, 5);
  label(`${hire.n}  ${hire.lvl}`, x, y - 5, '#9fe8a0', 12);
  if (hire.say && T < hire.sayT) hireBubble(x, y - 22, hire.say, Math.min(1, (hire.sayT - T) * 2));
}
function hireBubble(x, y, s, a) {
  ctx.save();
  ctx.globalAlpha = a;
  ctx.font = '600 12px "Alegreya Sans",sans-serif';
  const words = s.split(' '),
    lines = [];
  let cur = '';
  for (const wd of words) {
    const t = cur ? cur + ' ' + wd : wd;
    if (ctx.measureText(t).width > 200 && cur) {
      lines.push(cur);
      cur = wd;
    } else cur = t;
  }
  lines.push(cur);
  const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 16,
    h = lines.length * 15 + 10,
    bx = x - w / 2,
    by = y - h;
  ctx.fillStyle = 'rgba(244,236,216,.95)';
  ctx.beginPath();
  ctx.roundRect(bx, by, w, h, 7);
  ctx.moveTo(x - 6, y);
  ctx.lineTo(x, y + 7);
  ctx.lineTo(x + 6, y);
  ctx.fill();
  ctx.fillStyle = '#2a1a10';
  ctx.textAlign = 'center';
  lines.forEach((l, i) => ctx.fillText(l, x, by + 17 + i * 15));
  ctx.restore();
}

/* ---------- Rook's list (the dialog card in the tavern) ---------- */
function hireDlg() {
  const h = homeData();
  let out = '<div class="qcard"><b class="cz">For hire</b><p class="rw">One at a time. The first contract with each costs ' + HIRE_FEE + ' gold; after that they come when you call. They grow stronger as they fight beside you, up to your own level.</p><div class="list">';
  for (const [k, A] of Object.entries(HIRES)) {
    const r = h.hires[k],
      on = h.hire === k;
    out += `<div class="li"><span><b>${A.nm}, ${A.n}</b><small>${A.d}${r ? ` · Level ${r.lvl}${r.lvl < Math.round(PLV()) ? `, ${Math.floor((100 * r.xp) / hireNeed(r.lvl))}% to the next` : ''}` : ''}</small></span>${
      on
        ? '<button class="btn sm alt" data-x="hr_off">Send home</button>'
        : r
          ? `<button class="btn sm" data-x="hr_on" data-k="${k}">Take along</button>`
          : `<button class="btn sm" data-x="hr_on" data-k="${k}" ${pl.gold < HIRE_FEE ? 'disabled' : ''}>Hire, ${HIRE_FEE} gold</button>`
    }</div>`;
  }
  return out + '</div></div>';
}
SYS_ACT.hr_on = d => {
  const h = homeData(),
    A = HIRES[d.k];
  if (!A) return;
  if (!h.hires[d.k]) {
    if (pl.gold < HIRE_FEE) return;
    pl.gold -= HIRE_FEE;
    h.hires[d.k] = { lvl: Math.max(1, Math.round(PLV()) - 4), xp: 0 };
    sfx('coin');
    log(`You sign a contract with <b>${A.nm}</b> the ${A.n}.`, 'q');
  } else log(`<b>${A.nm}</b> picks up their things and joins you.`, 'q');
  h.hire = d.k;
  hireMake();
  save();
  renderDlg();
};
SYS_ACT.hr_off = () => {
  const h = homeData();
  if (hire) log(`${hire.n} heads home to rest. Rook will send for them when you ask.`, 'q');
  h.hire = null;
  hire = null;
  save();
  renderDlg();
};

/* ---------- Hireling gear: a weapon, armour and a charm, found on monsters a hireling helps you kill.
   Armour is only stats. Every weapon and charm carries one tactic, and each slot has two to choose between:
   that choice (taunt or fear, freeze or burn...) is what changes how the hireling fights.
   Rarer pieces make the tactic stronger (HSTR) as well as adding more stats. ---------- */
const HSLOTS = ['weapon', 'armour', 'charm'];
const HSLN = { weapon: 'Weapon', armour: 'Armour', charm: 'Charm', heirloom: 'Heirloom' };
const HSTR = [1, 1, 1.15, 1.3, 1.5, 1.75];
const f1 = x => +x.toFixed(1);
const pc = x => Math.round(x * 100) + '%';
const HTAC = {
  taunt: { k: 'sword', s: 'weapon', n: 'Challenge', w: "Challenger's Blade", cd: 14, d: x => `Holds enemies' attention: everything she hits, and everything near her when she shouts, fights her instead of you for ${f1(6 * x)} sec. Shouts every 14 sec.` },
  fear: { k: 'sword', s: 'weapon', n: 'Dread', w: 'Dread Cleaver', cd: 16, d: x => `When enemies crowd you, she roars and the ones near her flee for ${f1(3 * x)} sec (every 16 sec; not elites or rares). She no longer holds their attention.` },
  wall: { k: 'sword', s: 'charm', n: 'Shield Wall', w: 'Bulwark Charm', cd: 20, d: x => `Below half health she takes ${pc(Math.min(0.7, 0.4 * x))} less damage for 5 sec (every 20 sec).` },
  cleave: { k: 'sword', s: 'charm', n: 'Cleave', w: 'Reaver Charm', cd: 0, d: x => `Her swings also hit enemies next to her target for ${pc(0.5 * x)} damage.` },
  pin: { k: 'archer', s: 'weapon', n: 'Pinning Shot', w: 'Pinning Bow', cd: 10, d: x => `Every 10 sec a shot pins her target in place for ${f1(3 * x)} sec.` },
  pierce: { k: 'archer', s: 'weapon', n: 'Piercing Arrows', w: 'Yew Longbow', cd: 0, d: x => `Her arrows go through: up to 2 enemies behind the target take ${pc(0.6 * x)} damage.` },
  volley: { k: 'archer', s: 'charm', n: 'Volley', w: "Fletcher's Charm", cd: 14, d: x => `Every 14 sec arrows rain on her target's area: ${pc(1.2 * x)} of her power to each enemy there.` },
  mark: { k: 'archer', s: 'charm', n: "Hunter's Mark", w: "Tracker's Charm", cd: 0, d: x => `Her target takes ${pc(0.12 * x)} more damage from everyone, you included, for 6 sec after each shot.` },
  freeze: { k: 'mage', s: 'weapon', n: 'Frost Bolt', w: 'Rime Staff', cd: 12, d: x => `Every 12 sec a bolt freezes the target in place for ${f1(2.5 * x)} sec and slows it after (elites shrug most of it off).` },
  burn: { k: 'mage', s: 'weapon', n: 'Kindling', w: 'Ember Staff', cd: 0, d: x => `Every bolt sets enemies burning for ${pc(x)} of her power over 6 sec.` },
  chain: { k: 'mage', s: 'charm', n: 'Chain Spark', w: 'Spark Charm', cd: 0, d: x => `Her bolts jump to 2 more enemies nearby for ${pc(0.5 * x)} damage.` },
  nova: { k: 'mage', s: 'charm', n: 'Frost Nova', w: 'Hoarfrost Charm', cd: 14, d: x => `When enemies reach her or you, a ring of frost slows them for 4 sec and deals ${pc(0.8 * x)} of her power (every 14 sec).` },
  ward: { k: 'medic', s: 'weapon', n: 'Ward', w: 'Warding Kit', cd: 15, d: x => `Every 15 sec in a fight she shields you for ${pc(0.12 * x)} of your health.` },
  rally: { k: 'medic', s: 'weapon', n: 'Rally', w: "Drummer's Kit", cd: 18, d: x => `Every 18 sec in a fight your damage rises ${pc(0.15 * x)} for 6 sec.` },
  second: { k: 'medic', s: 'charm', n: 'Second Wind', w: 'Phoenix Charm', cd: 90, d: x => `When you drop below 20% health she heals you for ${pc(Math.min(0.7, 0.4 * x))} of it (once every 90 sec).` },
  smite: { k: 'medic', s: 'charm', n: 'Smite', w: 'Sunburst Charm', cd: 0, d: x => `She fights at full strength instead of half, and every third hit stuns for ${f1(x)} sec.` },
  /* heirlooms from the personal quests: a fourth slot with the hireling's signature tactic */
  oath: { k: 'sword', s: 'heirloom', n: 'Oath of the Company', w: 'Red Company Banner', cd: 45, d: x => `When you drop below 30% health she charges to your side: every enemy near you turns on her for 5 sec, and she takes ${pc(Math.min(0.7, 0.4 * x))} less damage while it lasts (every 45 sec).` },
  eagle: { k: 'archer', s: 'heirloom', n: 'Eagle Eye', w: 'Squall-Feather Fletching', cd: 0, d: x => `Every fifth arrow is a heavy shot for 250% of her power that slows its target.` },
  circle: { k: 'mage', s: 'heirloom', n: 'Hedge Circle', w: "Hedge-Witch's Circlet", cd: 20, d: x => `Every 20 sec in a fight she draws a circle round you for 5 sec: enemies in it take ${pc(0.4 * x)} of her power each second, and you heal ${pc(0.01 * x)} of your health each second.` },
  triage: { k: 'medic', s: 'heirloom', n: 'Triage', w: "Tam's Lamp", cd: 25, d: x => `Every 25 sec in a fight she heals you for ${pc(0.25 * x)} of your health, and you take ${pc(Math.min(0.3, 0.2 * x))} less damage for 6 sec.` },
};
const HARM = ['', 'Padded Jack', 'Studded Jerkin', 'Mail Hauberk', "Warden's Plate", 'Emberforged Plate'];
/* the strength of an equipped tactic (0 when not equipped) */
function hireTac(id) {
  const r = hireRec(),
    eq = r && r.eq;
  if (!eq) return 0;
  for (const s of ['weapon', 'charm', 'heirloom']) if (eq[s] && eq[s].tac === id) return HSTR[eq[s].r];
  return 0;
}
/* a tactic with a cooldown: its strength if it may fire now (and starts the cooldown), else 0 */
function hireReady(id) {
  const x = hireTac(id);
  if (!x || !hire) return 0;
  hire.tc = hire.tc || {};
  if ((hire.tc[id] || 0) > T) return 0;
  hire.tc[id] = T + HTAC[id].cd;
  return x;
}
function hgearMake(hk, slot, L, r) {
  const B = (3 + L * 1.4) * RAR[r].m,
    it = { h: 1, hs: slot, lvl: L, r, st: {} };
  if (slot === 'armour') {
    it.n = HARM[r];
    it.st = { hp: Math.round(B * 4), arm: +(0.02 + r * 0.025 + L * 0.002).toFixed(3) };
  } else {
    const tacs = Object.keys(HTAC).filter(id => HTAC[id].k === hk && HTAC[id].s === slot),
      tac = pick(tacs);
    it.hk = hk;
    it.tac = tac;
    it.n = HTAC[tac].w;
    it.st = slot === 'weapon' ? { pow: Math.round(B * 0.9), hp: Math.round(B * 1.2) } : { hp: Math.round(B * 2), pow: Math.round(B * 0.35), haste: +(0.015 * r).toFixed(3) };
  }
  it.val = Math.round(B * 2.5);
  return it;
}
const hgearScore = it => (it ? (it.st.hp || 0) / 4 + (it.st.pow || 0) * 1.2 + (it.st.arm || 0) * 400 + (it.st.haste || 0) * 300 + (it.tac ? 10 * HSTR[it.r] : 0) : 0);
/* monsters a hireling helps kill sometimes drop gear for it: weapons and charms for its own kind, armour for any */
listen('kill', m => {
  const h = pl && pl.home;
  if (!hire || hire.dead || !h || hire.map !== MAP.id || dist(hire, m) > 700 || m.ally || m.temp || m.d.dummy) return;
  if (Math.random() > (m.elite ? 0.6 : m.rare ? 0.5 : 0.06)) return;
  const roll = Math.random(),
    r = Math.min(5, (roll < 0.6 ? 1 : roll < 0.88 ? 2 : roll < 0.98 ? 3 : 4) + (m.elite ? 1 : 0)),
    sr = Math.random(),
    slot = sr < 0.4 ? 'weapon' : sr < 0.7 ? 'armour' : 'charm',
    it = hgearMake(hire.hk, slot, clamp(Math.round(m.pw), 1, CAP), r);
  h.hbag = h.hbag || [];
  if (h.hbag.length >= 40) {
    const worst = h.hbag.reduce((a, b) => (hgearScore(b) < hgearScore(a) ? b : a));
    h.hbag.splice(h.hbag.indexOf(worst), 1);
    pl.gold += worst.val;
  }
  h.hbag.push(it);
  ft(hire, 'Gear!', RAR[r].c, 1);
  log(`<b>${hire.n}</b> picks up <span style="color:${RAR[r].c}">[${it.n}]</span> (hireling gear: see the hireling panel).`, 'loot');
  if (typeof hgrRefresh === 'function') hgrRefresh();
});
/* put a carried piece on the current hireling (its old piece goes back in the bag) */
function hgearEquip(i) {
  const h = pl.home,
    r = hireRec(),
    it = h && h.hbag && h.hbag[i];
  if (!it || !r || (it.hk && it.hk !== h.hire)) return;
  r.eq = r.eq || {};
  h.hbag.splice(i, 1);
  if (r.eq[it.hs]) h.hbag.push(r.eq[it.hs]);
  r.eq[it.hs] = it;
  if (hire) hireStats();
  sfx('loot');
  save();
}
function hgearScrap(i) {
  const h = pl.home,
    it = h && h.hbag && h.hbag[i];
  if (!it) return;
  h.hbag.splice(i, 1);
  pl.gold += it.val;
  sfx('coin');
  save();
}

/* ---------- Talk: a bubble over the hireling and a line in the chat log (lines in data/hirelings.js).
   They speak on arriving in a land, when a great foe appears, when you are badly hurt, on levelling, on going
   down and getting up, and now and then when nothing is happening. ---------- */
function hireSay(s, force) {
  if (!hire || !s || (!force && T < (hire.sayT || 0) + 6)) return;
  hire.say = s;
  hire.sayT = T + Math.min(7, 2.5 + s.length / 22);
  log(`<b>${hire.n}:</b> “${s}”`, 'cb');
}
/* 'travel' is sent before the hero changes land, so the line waits until they have arrived */
listen('travel', id => {
  if (!hire || !pl.home) return;
  const r = hireRec(),
    L = HTALK[hire.hk].land[id];
  if (!r || !L) return;
  r.seen = r.seen || {};
  if (!r.seen[id] || Math.random() < 0.3) {
    r.seen[id] = 1;
    hire.pend = [L, id, T + 1.6];
  }
  hire.idleT = T + rnd(150, 260);
});
listen('tick', () => {
  if (!hire || hire.dead || !pl || pl.dead || hire.map !== MAP.id) return;
  const H = HTALK[hire.hk];
  if (hire.pend && T >= hire.pend[2]) {
    if (hire.pend[1] === MAP.id) hireSay(hire.pend[0]);
    hire.pend = null;
  }
  /* a guardian or rare creature joins the fight */
  for (const m of mobs)
    if ((m.elite || m.rare) && !m.dead && m.state === 'chase' && !m.hsaid && dist(m, pl) < 420) {
      m.hsaid = 1;
      hireSay(pick(H.boss));
      break;
    }
  if (pl.hp < pl.maxhp * 0.3 && T > (hire.lowT || 0)) {
    hire.lowT = T + 40;
    hireSay(pick(H.low), 1);
  }
  if (!pl.inC && T > (hire.idleT || (hire.idleT = T + rnd(150, 260)))) {
    hire.idleT = T + rnd(150, 260);
    hireSay(pick(H.idle));
  }
  hireQuestTick();
});

/* ---------- Personal quests: Rook gives one per hireling after 40 shared kills. With that hireling beside you,
   reach the landmark (js/world/flavour.js) where their story leads; the foe waiting there is the second step.
   Finishing it at Rook earns the heirloom, a fourth slot with the hireling's signature tactic. ---------- */
const hqOn = k => qs['hq_' + k] && qs['hq_' + k].st === 'active';
function lmPos(mapId, kind) {
  const M = MAPS[mapId],
    F = (M._O && M._O.flav) || M.flav,
    l = F && F.l.find(o => o[0] === kind);
  if (!l) return [M.spawn[0], M.spawn[1]];
  return [M.mir ? M.w - l[1] : l[1], l[2]];
}
function hireQuestTick() {
  const k = hire.hk,
    Q = HQ[k];
  if (!Q || !hqOn(k) || MAP.id !== Q.map || T < (hire.hqT || 0)) return;
  hire.hqT = T + 0.5;
  const st = qs['hq_' + k],
    [x, y] = lmPos(Q.map, Q.lm),
    d = Math.hypot(pl.x - x, pl.y - y);
  if (!st.c[0] && d < 230) {
    qev('obj', `hq_${k}_1`);
    hireSay({ sword: 'There. That’s the chapel. And that’s him.', archer: 'That’s her! That’s Old Squall!', mage: 'Oh, the poor hedge. Look what it’s become.', medic: 'This is it. This is where the infirmary was.' }[k], 1);
  }
  if (st.c[0] && !st.c[1] && d < 600 && !mobs.some(m => m.k === Q.foe && !m.dead)) {
    const p = spotNear(x, y, 50, 120) || [x, y],
      m = mkMob(Q.foe, p[0], p[1]);
    MAP.mobs.push(m);
    mobs = MAP.mobs;
    burst(p[0], p[1] - 20, '#ffb070', 24, 120);
    yell(MT[Q.foe].n, { sword: 'Bryn? You should have stayed dead with the rest of them.', archer: 'Screeee!', mage: 'The wood is mine now, little witch.', medic: 'The rock remembers. The rock keeps what it takes.' }[k]);
  }
}
listen('kill', m => {
  for (const k in HQ) if (m.k === HQ[k].foe && hqOn(k)) qev('obj', `hq_${k}_2`);
});
listen('questDone', q => {
  const k = q.id.startsWith('hq_') && q.id.slice(3);
  if (!k || !HEIR[k]) return;
  const h = homeData(),
    r = (h.hires[k] = h.hires[k] || { lvl: Math.max(1, Math.round(PLV()) - 4), xp: 0 }),
    L = Math.round(PLV());
  r.eq = r.eq || {};
  r.eq.heirloom = { h: 1, hs: 'heirloom', hk: k, n: HEIR[k].n, lvl: L, r: 4, tac: HEIR[k].tac, heir: 1, val: 0, st: { hp: Math.round(20 + L * 9), pow: Math.round(2 + L * 0.8) } };
  if (hire && hire.hk === k) hireStats();
  banner('Heirloom', `${HEIR[k].n}: ${HTAC[HEIR[k].tac].n}`);
  log(`<b>${HIRES[k].nm}</b> now carries the <b>${HEIR[k].n}</b>: ${HTAC[HEIR[k].tac].n}. See the hireling panel.`, 'q');
  save();
});
