/* ---------- The hero: using abilities, auto-attack, moving, buffs, and mounts. ---------- */
const costOf = ab => Math.round(ab.cost * (CL[pl.cls].rt === 'mana' ? pl.maxres / 100 : 1) * costMul(ab.id));
const rangeOf = ab => (ab.range === 'm' ? MEL : ab.range);
const hasteF = () =>
  1 + pl.haste + (pl.rapid > 0 ? 0.6 : 0) + (pl.asc > 0 ? 0.25 : 0) + (pl.sfury > 0 ? 0.3 : 0);
let curAb = null,
  curEmp = 1;
function useAb(i) {
  if (pl) {
    const a = myAB()[i];
    if (a) useAbility(a);
  }
}
function useAbility(ab) {
  if (!pl || pl.dead || !ab) return;
  if (ab.lv && !abKnown(ab)) {
    err(pl.lvl < ab.lv ? `Unlocks at level ${ab.lv}` : 'Varn has not taught you this yet');
    return;
  }
  if (pl.cast) {
    err('Already busy');
    return;
  }
  if (pl.bubble > 0 && ab.id !== 'recall') {
    err("You can't do that from inside a bubble");
    return;
  }
  if ((pl.cds[ab.id] || 0) > 0) {
    err('That ability is not ready yet');
    return;
  }
  if (pl.gcd > 0 && !ab.off) {
    if (pl.gcd < 0.45) pl.queue = ab;
    return;
  }
  if (pl.res < costOf(ab)) {
    err(`Not enough ${CL[pl.cls].res.toLowerCase()}`);
    return;
  }
  if (ab.fin && !pl.cp) {
    err('Requires combo points');
    return;
  }
  let t = null;
  if (!ab.self) {
    t = pl.target;
    if (!t || t.dead || t.npc || t.node) {
      t = nearest(pl, rangeOf(ab) + 220);
      if (!t) {
        err('No enemy nearby');
        return;
      }
      pl.target = t;
    }
    const g = gap(t);
    if (g > rangeOf(ab)) {
      pl.auto = true;
      pl.approach = true;
      pl.path = null;
      pl.moveTo = null;
      err('Moving into range');
      return;
    }
    if (ab.min && g < ab.min) {
      err('Too close');
      return;
    }
  }
  dismount();
  if (ab.cast) {
    sfx('cast');
    pl.cast = { ab, t, el: 0, tot: ab.cast / (ab.id === 'recall' ? 1 : 1 + pl.haste) };
    pl.moveTo = null;
    pl.path = null;
    pl.approach = false;
    pl.gcd = ab.id === 'recall' ? 0 : GCD;
    return;
  }
  finish(ab, t);
}
function finish(ab, t) {
  if (t) {
    if (t.dead) {
      err('Your target is dead');
      return;
    }
    if (gap(t) > rangeOf(ab) + 30) {
      err('Out of range');
      return;
    }
  }
  const cost = costOf(ab);
  if (pl.res < cost) {
    err(`Not enough ${CL[pl.cls].res.toLowerCase()}`);
    return;
  }
  pl.res -= cost;
  if (ab.gen) pl.res = Math.min(pl.maxres, pl.res + ab.gen);
  if (ab.cd) pl.cds[ab.id] = ab.cd * cdMul(ab.id);
  if (!ab.off && !ab.cast) pl.gcd = GCD;
  abSfx(ab);
  curAb = ab.id;
  curEmp = typeof comboTake === 'function' ? comboTake(ab) : 1;
  ab.use(t);
  curAb = null;
  curEmp = 1;
  if (!pl) return;
  if (ab.cp) pl.cp = Math.min(5, (pl.cp || 0) + ab.cp);
  afterAbility(ab, t);
  if (t && !t.dead) {
    pl.auto = true;
    engage(t);
  }
}
function autoAtk(t) {
  if (pl.bubble > 0) return;
  tut('auto', (pl.tutAuto = (pl.tutAuto || 0) + 1));
  const c = CL[pl.cls],
    p = pl.pow * c.am;
  if (c.auto === 'melee') {
    slash(t);
    dmgMob(t, p * rnd(0.9, 1.1), { melee: 1, auto: 1 });
  } else if (c.auto === 'wand') proj(t, '#c79bff', 620, () => dmgMob(t, p, { col: '#e2ccff' }), 3.5);
  else if (c.auto === 'holy') proj(t, '#ffe08a', 620, () => dmgMob(t, p, { col: '#fff0b0' }), 3.5);
  else if (c.auto === 'spark') {
    const a = tip(t);
    bolt(pl.x + pl.f * 13, pl.y - 44, a.x, a.y, '#bfe6ff');
    dmgMob(t, p, { col: '#dff6ff' });
  } else arrow(t, () => dmgMob(t, p));
}
function goTo(x, y) {
  pl.moveTo = { x, y };
  pl.path = findPath(MAP, pl.x, pl.y, x, y);
  pl.pathT = T;
}
/* each frame: glide or move, then footsteps */
function updPl(dt) {
  const x0 = pl.x,
    y0 = pl.y,
    m0 = MAP;
  if (pl && pl.glide) glideTick(dt);
  else stepPl(dt);
  footsteps(x0, y0, m0);
}
function stepPl(dt) {
  if (pl.dead) return;
  const c = CL[pl.cls],
    spd = SPD * (1 + pl.spd) * moveMul();
  pl.gcd = Math.max(0, pl.gcd - dt);
  for (const k in pl.cds) pl.cds[k] = Math.max(0, pl.cds[k] - dt);
  for (const k of ['evade', 'dr', 'rapid', 'guard', 'ambush']) pl[k] = Math.max(0, (pl[k] || 0) - dt);
  if (pl.shield) {
    pl.shield.t -= dt;
    if (pl.shield.t <= 0) pl.shield = null;
  }
  if (pl.hot) {
    pl.hot.tk -= dt;
    pl.hot.left -= dt;
    if (pl.hot.tk <= 0) {
      pl.hot.tk += 2;
      heal(pl.hot.per, 1);
    }
    if (pl.hot.left <= 0) pl.hot = null;
  }
  let bch = false;
  for (const g in pl.buffs) {
    pl.buffs[g].t -= dt;
    if (pl.buffs[g].t <= 0) {
      log(`${pl.buffs[g].n} fades.`, 'cb');
      delete pl.buffs[g];
      bch = true;
    }
  }
  if (bch) stats();
  let mx = 0,
    my = 0;
  if (keys.up || keys.arrowup) my--;
  if (keys.down || keys.arrowdown) my++;
  if (keys.left || keys.arrowleft) mx--;
  if (keys.right || keys.arrowright) mx++;
  if (stick.moved) {
    mx += stick.dx;
    my += stick.dy;
  }
  mx += gp.dx;
  my += gp.dy;
  let moved = false;
  if (pl.dash) {
    const t = pl.dash;
    if (t.dead) {
      pl.dash = null;
    } else {
      if (!chaseTo(pl, t.x, t.y, 720, dt, t.sz + pl.r + 4) || dist(pl, t) <= t.sz + pl.r + 6) {
        pl.dash = null;
        stun(t, 1.2);
        slash(t);
        shake = 0.15;
        ft(t, 'Stunned', '#ddd');
      } else burst(pl.x, pl.y - 6, '#d8c8a0', 1, 20);
      moved = true;
    }
  } else if (Math.hypot(mx, my) > 0.12) {
    const l = Math.hypot(mx, my),
      kk = Math.min(1, Math.max(0.4, l));
    moved = moveEnt(pl, (mx / l) * spd * dt * kk, (my / l) * spd * dt * kk);
    pl.moveTo = null;
    pl.path = null;
    pl.approach = false;
    pl.talkTo = null;
    if (mx) pl.f = mx > 0 ? 1 : -1;
  } else if (pl.moveTo) {
    if (!pl.path) goTo(pl.moveTo.x, pl.moveTo.y);
    moved = followPath(pl, spd, dt);
    if (!moved) {
      pl.moveTo = null;
      pl.path = null;
    }
  } else if (pl.approach && pl.target && !pl.target.dead && !pl.target.npc) {
    const t = pl.target;
    if (gap(t) > c.range - 3) {
      moved = chaseTo(pl, t.x, t.y, spd, dt, t.sz + pl.r + c.range - 6);
      if (!moved) pl.approach = false;
    } else {
      pl.approach = false;
      pl.path = null;
    }
  }
  pl.x = clamp(pl.x, WX0 + 20, WX0 + WW - 20);
  pl.y = clamp(pl.y, WY0 + 50, WY0 + WH - 20);
  plMoved(moved, dt);
  /* check for interrupted casts before arriving at a node or person, so a gather that starts on arrival is not cancelled by the last step */
  if (moved && pl.cast && !pl.dash) {
    pl.cast = null;
    pl.gcd = 0;
    err('Interrupted');
  }
  if (pl.talkTo) {
    const n = pl.talkTo,
      r = talkR(n),
      d = dist(pl, n);
    if (d < r || (!moved && !pl.moveTo && d < r + 40)) {
      pl.talkTo = null;
      pl.moveTo = null;
      pl.path = null;
      openTalk(n);
      if (MAP !== MAPS[pl.map]) return;
    } else if (!moved && !pl.moveTo) {
      pl.talkTo = null;
      err("Can't reach that");
    }
  }
  if (pl.talk && dist(pl, pl.talk) > TALK * 1.9) closePanels();
  pl.ph = moved ? pl.ph + dt * 12 : 0;
  if (pl.cast) {
    const k = pl.cast;
    k.el += dt;
    if (k.el >= (k.tot || k.ab.cast)) {
      pl.cast = null;
      finish(k.ab, k.ab.self ? null : k.t);
      if (!pl || MAP !== MAPS[pl.map]) return;
    }
  }
  const t = pl.target;
  if (pl.auto && t && !t.dead && !t.npc && !t.node && !pl.cast && !pl.dash) {
    pl.swing -= dt;
    if (pl.swing <= 0 && gap(t) <= c.range && !(c.range > 60 && moved)) {
      pl.swing = c.swing / hasteF();
      autoAtk(t);
    }
  } else pl.swing = Math.max(0, pl.swing - dt);
  if (t && t.dead && pl.auto) pl.auto = false;
  if (t && !moved && !t.dead && !t.npc) pl.f = t.x > pl.x ? 1 : -1;
  if (pl.queue && pl.gcd <= 0 && !pl.cast) {
    const q = pl.queue;
    pl.queue = null;
    useAbility(q);
  }
  const inC = T - pl.lc < 5 || mobs.some(m => m.state === 'chase' && !m.d.dummy);
  pl.inC = inC;
  if (inC) dismount();
  if (!inC) {
    pl.hp = Math.min(pl.maxhp, pl.hp + pl.maxhp * 0.06 * dt);
    pl.cp = 0;
  }
  if (c.rt === 'fury') pl.res = Math.max(0, pl.res - (inC ? 0 : 6) * dt);
  else if (c.rt === 'mana') pl.res = Math.min(pl.maxres, pl.res + pl.maxres * (inC ? 0.016 : 0.08) * dt);
  else pl.res = Math.min(100, pl.res + (pl.cls === 'rogue' ? 14 : 11) * dt);
  for (const tm of totems) {
    tm.left -= dt;
    tm.tk -= dt;
    if (tm.tk <= 0) {
      tm.tk = 1.5;
      if (tm.kind === 'sear') {
        const m = nearest(tm, 230);
        if (m) {
          const a = tip(m);
          bolt(tm.x, tm.y - 31, a.x, a.y, '#ffb070');
          dmgMob(m, pl.pow * 0.55, { col: '#ffc890' });
        }
      } else if (dist(pl, tm) < 170) heal(pl.maxhp * 0.05, 1);
    }
  }
  totems = totems.filter(tm => tm.left > 0);
  exT -= dt;
  if (exT <= 0) {
    exT = 0.5;
    for (const q of QUESTS) {
      const st = qs[q.id];
      if (!st || st.st !== 'active') continue;
      q.o.forEach((o, i) => {
        if (o.t === 'explore' && !st.c[i] && o.map === MAP.id && Math.hypot(pl.x - o.x, pl.y - o.y) < o.r) {
          st.c[i] = 1;
          log(`${o.l}: done`, 'q');
          checkQ(q);
          qtDirty = 1;
        }
      });
    }
  }
}
/* fights and buffs from path abilities and Ascendance */
function buffTick(dt) {
  if (!pl) return;
  if (pl.inC && !pl.wasC && te().shieldStart && !pl.shield && T > (pl.ssT || 0)) {
    pl.ssT = T + 20;
    pl.shield = { a: Math.round(pl.maxhp * te().shieldStart), t: 10 };
    ft(pl, 'Shielded', '#ffe08a');
  }
  pl.wasC = pl.inC;
  if (pl.asc > 0) {
    pl.asc -= dt;
    pl.hp = Math.min(pl.maxhp, pl.hp + pl.maxhp * 0.02 * dt);
    if (SET.motion && Math.random() < 0.5)
      parts.push({
        x: pl.x + rnd(-12, 12),
        y: pl.y - rnd(10, 40),
        vx: rnd(-10, 10),
        vy: rnd(-60, -30),
        life: 0.7,
        t: 0,
        col: pick(['#ffcf5a', '#ff8a3d']),
        sz: 2.5,
      });
  }
  for (const k of ['bfire', 'aegis', 'sfury']) if (pl[k] > 0) pl[k] -= dt;
  if (pl.sfury > 0) pl.cds.chain = 0;
}
const buffList = () =>
  [
    ['asc', 'Ascendance', '#ffcf5a'],
    ['bfire', 'Bloodfire', '#ff6a3a'],
    ['aegis', 'Divine Aegis', '#fff0b0'],
    ['sfury', 'Storm Fury', '#dff6ff'],
  ].filter(([k]) => pl[k] > 0);
const MOUNT_SP = [0, 0.4, 0.7, 1];
const moveMul = () => (pl.riding ? 1 + MOUNT_SP[pl.mount || 0] : 1) * (pl.bubble > 0 ? 1.5 : 1) * (inDark() ? 0.85 : 1);
/* mounts: auto-ride when travelling out of combat */
function dismount() {
  if (pl && pl.riding) {
    pl.riding = false;
    pl.rideT = 0;
    burst(pl.x, pl.y - 6, '#c9b48a', 8, 40);
  }
}
function plMoved(moved, dt) {
  if (moved) {
    pl.walked = (pl.walked || 0) + SPD * dt;
    if (pl.walked > 140) tut('move');
    if (pl.mount && SET.ride && !pl.inC && !pl.cast && !pl.riding) {
      pl.rideT = (pl.rideT || 0) + dt;
      if (pl.rideT > 0.7) {
        pl.riding = true;
        burst(pl.x, pl.y - 6, '#c9b48a', 10, 50);
      }
    }
    if (pl.look && pl.look.trail && Math.random() < 0.5) {
      const pt = pl.look.trail === 'petals',
        cl = pl.look.trail === 'clouds';
      if (pl.look.trail === 'embers') {
        if (Math.random() < 0.5)
          parts.push({
            x: pl.x + rnd(-8, 8),
            y: pl.y - rnd(0, 8),
            vx: rnd(-6, 6),
            vy: rnd(-24, -8),
            life: rnd(0.5, 0.9),
            t: 0,
            col: pick(['#ff8a3d', '#ffcf5a', '#e8582a']),
            sz: 2.2,
          });
      } else if (pl.look.trail === 'stars') {
        if (Math.random() < 0.5)
          parts.push({
            x: pl.x + rnd(-8, 8),
            y: pl.y - rnd(0, 10),
            vx: rnd(-5, 5),
            vy: rnd(4, 12),
            life: rnd(0.5, 0.9),
            t: 0,
            col: pick(['#fff8d0', '#bfe6ff', '#ffffff']),
            sz: 2,
          });
      } else if (pl.look.trail === 'snow') {
        if (Math.random() < 0.35)
          parts.push({ x: pl.x + rnd(-14, 14), y: pl.y - rnd(20, 44), vx: rnd(-8, 8), vy: rnd(10, 22), life: rnd(0.7, 1.1), t: 0, col: '#ffffff', sz: rnd(1.6, 2.6) });
      } else if (pl.look.trail === 'coins') {
        if (Math.random() < 0.3)
          parts.push({
            x: pl.x + rnd(-7, 7),
            y: pl.y - rnd(6, 16),
            vx: rnd(-14, 14),
            vy: rnd(-40, -20),
            g: 140,
            life: rnd(0.45, 0.7),
            t: 0,
            col: pick(['#f2c14e', '#ffe08a', '#c9a040']),
            sz: 2.6,
          });
      } else if (cl) {
        if (Math.random() < 0.4)
          parts.push({
            x: pl.x + rnd(-6, 6),
            y: pl.y - 2,
            vx: rnd(-6, 6),
            vy: rnd(-8, -2),
            life: rnd(0.6, 1),
            t: 0,
            col: 'rgba(255,255,255,.85)',
            sz: 5,
          });
      } else
        parts.push({
          x: pl.x + rnd(-6, 6),
          y: pl.y - 2,
          vx: rnd(-10, 10),
          vy: rnd(-30, -10),
          life: rnd(0.6, 1.1),
          t: 0,
          col: pt ? pick(['#ffb0d0', '#fff0f6', '#ffd86b']) : pick(['#ffe08a', '#ffb050', '#fff']),
          sz: pt ? 3 : 2,
        });
    }
  } else pl.rideT = 0;
  if (pl.cls === 'knight') tut('fury', pl.res);
}
function toggleRide() {
  if (!pl.mount) {
    err('You need a mount. Visit Corin at the stable.');
    return;
  }
  if (pl.riding) dismount();
  else if (pl.inC) err("Can't mount in combat");
  else {
    pl.riding = true;
    burst(pl.x, pl.y - 6, '#c9b48a', 10, 50);
  }
}
