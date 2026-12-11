/* ---------- Creatures: spawning, movement, aggro, AI (BAI), what happens when they are engaged or killed, boss warnings. ---------- */
function mkMob(k, x, y) {
  const d = MT[k];
  const m = {
    k,
    spr: d.spr,
    x,
    y,
    hx: x,
    hy: y,
    d,
    n: d.n,
    sz: d.sz,
    s: d.s,
    f: Math.random() < 0.5 ? 1 : -1,
    ph: 0,
    elite: d.elite,
    rare: d.rare,
  };
  resetMob(m);
  return m;
}
function resetMob(m) {
  scaleMob(m);
  Object.assign(m, {
    dead: false,
    state: 'idle',
    x: m.hx,
    y: m.hy,
    dots: {},
    stun: 0,
    slow: 0,
    root: 0,
    wt: Math.random() * 4,
    wx: m.hx,
    wy: m.hy,
    swingT: 0,
    slamT: 6,
    enr: false,
    lunge: 0,
    rise: 1,
    sub: 0,
    stuck: 0,
    addT: null,
    novaT: null,
    gT: null,
    p2: 0,
    p3: 0,
    path: null,
    rp: 0,
  });
}
function spawnMap(M) {
  S = 4242 + (M.fw || M.w) + (M.seedV || 0);
  M.mobs = [];
  for (const g of M.groups) {
    for (let i = 0; i < g[1]; i++) {
      let x = g[2],
        y = g[4];
      for (let k = 0; k < 60; k++) {
        x = rs(g[2], g[3]);
        y = rs(g[4], g[5]);
        if (g[3] - g[2] > 400 && (M.calm || []).some(c => Math.hypot(x - c[0], y - c[1]) < c[2])) continue;
        if (walkIn(M, x, y) && walkIn(M, x + 12, y) && walkIn(M, x - 12, y)) break;
      }
      M.mobs.push(mkMob(g[0], x, y));
    }
  }
}
function genNodes(M) {
  S = 5151 + (M.fh || M.h) + (M.seedV || 0);
  M.nodes = [];
  for (const [k, item, tier, n, x0, x1, y0, y1] of M.nodes0 || []) {
    let c = 0;
    for (let i = 0; i < n * 40 && c < n; i++) {
      const x = rs(x0, x1),
        y = rs(y0, y1);
      if (
        !walkIn(M, x, y) ||
        !walkIn(M, x, y + 14) ||
        M.npcs.some(o => Math.hypot(o.x - x, o.y - y) < 50) ||
        M.nodes.some(o => Math.hypot(o.x - x, o.y - y) < 60)
      )
        continue;
      M.nodes.push(mkNode(k, item, TREQ[tier], x, y));
      c++;
    }
  }
  for (const [x, y, item, req] of M.fish) M.nodes.push(mkNode('fish', item, req, x, y));
}
function mkNode(k, item, req, x, y) {
  const d = ITEMS[item];
  return {
    node: 1,
    k,
    item,
    n: item,
    req,
    x,
    y,
    sz: 12,
    s: 1,
    dead: 0,
    resp: 0,
    col: d.col,
    rgb: h2r(d.col),
    title: k === 'fish' ? 'Fishing spot' : k === 'herb' ? 'Herb' : 'Ore vein',
  };
}
const gap = t => dist(pl, t) - t.sz - pl.r;
const aggroR = m => (m.elite ? m.d.ag : clamp(m.d.ag + (m.pw - PLV()) * 14, 45, 240));
function moveEnt(e, dx, dy) {
  const nx = e.x + dx,
    ny = e.y + dy;
  if (walk(nx, ny)) {
    e.x = nx;
    e.y = ny;
  } else if (walk(nx, e.y)) e.x = nx;
  else if (walk(e.x, ny)) e.y = ny;
  else return false;
  return true;
}
function step(e, x, y, sp, dt, stop = 2) {
  const dx = x - e.x,
    dy = y - e.y,
    d = Math.hypot(dx, dy);
  if (d <= stop) return false;
  const s = Math.min(d - stop, sp * dt);
  if (Math.abs(dx) > 1) e.f = dx > 0 ? 1 : -1;
  return moveEnt(e, (dx / d) * s, (dy / d) * s);
}
function chaseTo(m, x, y, sp, dt, stop) {
  if (lineWalk(MAP, m.x, m.y, x, y)) {
    m.path = null;
    return step(m, x, y, sp, dt, stop);
  }
  m.rp -= dt;
  if ((!m.path || m.rp <= 0) && pathBudget > 0) {
    pathBudget--;
    m.path = findPath(MAP, m.x, m.y, x, y, 3000);
    m.rp = 0.7;
  }
  return m.path ? followPath(m, sp, dt) : step(m, x, y, sp, dt, stop);
}
function addTemp(k, x, y) {
  if (!walk(x, y)) {
    const b = mobs.find(m => m.elite && !m.dead);
    if (b) {
      x = b.x;
      y = b.y;
    }
  }
  const m = mkMob(k, x, y);
  m.temp = 1;
  m.rise = 0.6;
  mobs.push(m);
  m.state = 'chase';
  m.swingT = 1;
  burst(x, y - 10, '#ff9ae8', 10, 60);
}
function despawnTemps() {
  for (const m of mobs) if (m.temp) m.gone = 1;
}
function engage(m) {
  if (m.d.dummy) {
    m.hitT = T;
    if (pl) pl.lc = T;
    return;
  }
  if (m.dead || m.state === 'return') return;
  if (m.state !== 'chase') {
    m.state = 'chase';
    m.swingT = 0.8;
    onEngage(m);
    if (m.k === 'boss') yell('Grimmaw', 'Who stirs the ash of my barrow? Kneel, little flame.');
    if (m.k === 'vein') yell('The Vein Mother', 'Warm blood in my cold halls. How sweet.');
    if (m.k === 'gullet') yell('Old Gullet', 'The deep remembers every swimmer. Come closer.');
    if (m.k === 'roc') yell('Skarnwing', 'No one climbs this high and lives to fall!');
    if (m.k === 'saltmarrow')
      yell('Captain Saltmarrow', "All hands! Repel boarders! And somebody get Nell's boots!");
    if (m.k === 'maren' && !m.spoke) {
      m.spoke = 1;
      yell('Maren', 'You followed me down. Of course you did. You always did exactly as you were told.');
      later(3.5, () =>
        yell(
          'Maren',
          'The Vein Mother. Thornheart. Stonesong. The Glass Saint. Four wardens, set to keep the Ember asleep beneath Hearthmoor.'
        )
      );
      later(7.5, () =>
        yell(
          'Maren',
          'And you brought me every lock they left, and put them in my hands. Hold still now, and let me thank you properly.'
        )
      );
    }
    for (const o of mobs)
      if (o !== m && !o.dead && o.state === 'idle' && o.k === m.k && !o.elite && !o.rare && dist(o, m) < 95) {
        o.state = 'chase';
        o.swingT = 1;
      }
  }
  if (pl) pl.lc = T;
}
/* a beam of light: a line of small marked circles running out from (x, y) at angle a */
function lightBeam(x, y, a, dmg) {
  for (let i = 1; i <= 7; i++) tg(x + Math.cos(a) * i * 50, y + Math.sin(a) * i * 45, 24, 1.15, dmg);
}
const BAI = {
  warden(m, dt) {
    m.slamT -= dt;
    if (m.slamT <= 0) {
      m.slamT = m.enr ? 5 : 6.5;
      sfx('bell');
      for (let i = 0; i < 3; i++)
        tg(pl.x + (i ? rnd(-90, 90) : 0), pl.y + (i ? rnd(-60, 60) : 0), 55, 1.4, 40);
    }
    if (!m.enr && m.hp < m.maxhp * 0.5) {
      m.enr = true;
      yell('The Gravewarden', 'Wake, wake! The bell calls you up!');
      for (let i = 0; i < 2; i++) addTemp('skel', m.x + rnd(-60, 60), m.y + rnd(-40, 40));
    }
  },
  grim(m, dt) {
    m.slamT -= dt;
    if (m.slamT <= 0) {
      m.slamT = m.enr ? 5 : 7;
      tg(pl.x, pl.y, 100, 1.7, 72);
      if (Math.random() < 0.5) yell('Grimmaw', 'The ground remembers your weight!');
    }
    if (!m.enr && m.hp < m.maxhp * 0.5) {
      m.enr = true;
      yell('Grimmaw', 'The hollow hungers, and it will have you!');
    }
  },
  vein(m, dt) {
    m.slamT -= dt;
    if (m.slamT <= 0) {
      m.slamT = m.enr ? 7 : 8; // Sagas: each circle now hits for 30% of your health, so the volleys come less often
      tg(pl.x, pl.y, 62, 1.4, 64);
      for (let i = 0; i < 2; i++) {
        const a = Math.random() * 6.28;
        tg(pl.x + Math.cos(a) * 95, pl.y + Math.sin(a) * 65, 62, 1.4, 64);
      }
    }
    m.addT = (m.addT == null ? 8 : m.addT) - dt;
    if (m.addT <= 0) {
      m.addT = 16;
      for (let i = 0; i < 2; i++) addTemp('spiderling', m.x + rnd(-50, 50), m.y + rnd(-30, 30));
      yell('The Vein Mother', 'Wake, my glittering children. Feed!');
    }
    if (!m.enr && m.hp < m.maxhp * 0.4) {
      m.enr = true;
      yell('The Vein Mother', 'You crack my crystal. I will crack your bones.');
    }
  },
  gullet(m, dt) {
    if (m.sub > 0) return;
    m.slamT -= dt;
    if (m.slamT <= 0) {
      m.slamT = m.enr ? 6 : 9;
      m.sub = 2.2;
      m.dx = m.x;
      m.dy = m.y;
      const x = pl.x,
        y = pl.y;
      burst(m.x, m.y - 10, '#bfe8ff', 20, 120);
      tg(x, y, 88, 1.6, 84, () => {
        if (walk(x, y)) {
          m.x = x;
          m.y = y;
        }
        m.sub = 0;
        burst(x, y - 10, '#bfe8ff', 30, 160);
        shake = 0.3;
      });
      if (Math.random() < 0.5) yell('Old Gullet', 'Down... into the dark water...');
    }
    if (!m.enr && m.hp < m.maxhp * 0.5) {
      m.enr = true;
      yell('Old Gullet', 'The tide rises with my anger!');
    }
  },
  roc(m, dt) {
    m.slamT -= dt;
    if (m.slamT <= 0) {
      m.slamT = m.enr ? 5 : 7;
      tg(pl.x, pl.y, 56, 1.2, 66);
      for (let i = 0; i < 3; i++) tg(pl.x + rnd(-130, 130), pl.y + rnd(-90, 90), 56, 1.2, 66);
    }
    m.gT = (m.gT == null ? 9 : m.gT) - dt;
    if (m.gT <= 0) {
      m.gT = 11;
      ring(m.x, m.y, 170, '#e8f8ff');
      push(pl, m.x, m.y, 150);
      pl.path = null;
      ft(pl, 'Gust', '#e8f8ff');
      pl.cast = null;
    }
    if (!m.enr && m.hp < m.maxhp * 0.5) {
      m.enr = true;
      yell('Skarnwing', 'The storm answers me!');
    }
  },
  maren(m, dt) {
    const p = m.hp / m.maxhp;
    m.slamT -= dt;
    if (m.slamT <= 0) {
      m.slamT = p < 0.33 ? 4 : 6;
      tg(pl.x, pl.y, 72, 1.5, 92);
      tg(pl.x + rnd(-120, 120), pl.y + rnd(-90, 90), 72, 1.5, 92);
    }
    if (p < 0.66) {
      if (!m.p2) {
        m.p2 = 1;
        yell('Maren', 'Wisps of the Ember, rise. Your keeper calls.');
      }
      m.addT = (m.addT == null ? 1 : m.addT) - dt;
      if (m.addT <= 0) {
        m.addT = 16;
        for (let i = 0; i < 2; i++) addTemp('ewisp', m.x + rnd(-80, 80), m.y + rnd(-50, 50));
      }
    }
    if (p < 0.33) {
      if (!m.p3) {
        m.p3 = 1;
        m.enr = true;
        yell('Maren', 'Forty years I tended that village, waiting. I will not wait one moment more!');
      }
      m.novaT = (m.novaT == null ? 2 : m.novaT) - dt;
      if (m.novaT <= 0) {
        m.novaT = 10;
        tg(m.x, m.y, 210, 2.5, 170);
        yell('Maren', 'Burn with me!');
      }
    }
  },
  ambush() {},
  kite(m, dt) {
    if (m.root) return;
    if (T < (m.flEnd || 0)) {
      if (away(m, m.d.sp * 1.15 * (m.slow > 0 ? 0.5 : 1), dt)) m.ph += dt * 12;
    } else if (dist(m, pl) < 95 && T > (m.flT || 0)) {
      m.flEnd = T + 1.4;
      m.flT = T + 5.5;
    }
  },
  healer(m, dt) {
    if (m.chan > 0) {
      m.chan -= dt;
      m.hold = T + 0.1;
      if (m.chan <= 0) {
        const t = m.heTgt;
        if (t && !t.dead) {
          const h = Math.round(t.maxhp * 0.18);
          t.hp = Math.min(t.maxhp, t.hp + h);
          ft(t, '+' + h, '#9dffa0');
          fx.push({
            k: 'bolt',
            x1: m.x,
            y1: m.y - 40,
            x2: t.x,
            y2: t.y - 20,
            col: '#9dffa0',
            t: 0,
            dur: 0.35,
          });
          burst(t.x, t.y - 16, '#9dffa0', 12, 60);
        }
      }
      return;
    }
    m.heT = (m.heT == null ? 3 : m.heT) - dt;
    if (m.heT > 0) return;
    const t = mobs
      .filter(o => !o.dead && o.state === 'chase' && !o.elite && dist(o, m) < 180 && o.hp < o.maxhp * 0.8)
      .sort((a, b) => a.hp / a.maxhp - b.hp / b.maxhp)[0];
    if (t) {
      m.heT = 7;
      m.chan = 1.4;
      m.heTgt = t;
      ft(m, 'Chanting...', '#9dffa0');
    } else m.heT = 1;
  },
  shell(m, dt) {
    m.shT = (m.shT == null ? 4 : m.shT) - dt;
    if (m.shT <= 0 && !(m.shell > T)) {
      m.shT = 9;
      m.shell = T + 2.3;
      m.hold = T + 2.3;
      ft(m, 'Shells up!', '#c9d6e0');
    }
  },
  siren(m, dt) {
    if (m.song > 0) {
      m.hold = T + 0.1;
      if (T >= m.song) {
        m.song = 0;
        if (dist(m, pl) < 250) {
          pullTo(pl, m.x + m.f * 30, m.y, 40);
          pl.cast = null;
          pl.path = null;
          pl.moveTo = null;
          ft(pl, 'Lured!', '#ffb0e0');
          sfx('zap');
        }
      }
      return;
    }
    m.sgT = (m.sgT == null ? 5 : m.sgT) - dt;
    if (m.sgT <= 0 && dist(m, pl) < 240) {
      m.sgT = 9;
      m.song = T + 1.7;
      ft(m, 'Sings...', '#ffb0e0');
      ring(m.x, m.y, 240, '#ffb0e0');
    }
  },
  dive(m, dt) {
    m.dvT = (m.dvT == null ? 3 : m.dvT) - dt;
    if (m.dvT <= 0 && dist(m, pl) < 300) {
      m.dvT = 6.5;
      const x = pl.x,
        y = pl.y;
      m.hold = T + 1;
      tg(x, y, 46, 1, (m.dmg * 2) / dmgScale(), () => {
        if (!m.dead && walk(x, y)) {
          burst(m.x, m.y - 20, '#dff6ff', 10, 80);
          m.x = x;
          m.y = y;
          burst(x, y, '#dff6ff', 20, 140);
        }
      });
    }
  },
  stomp(m, dt) {
    m.stT = (m.stT == null ? 5 : m.stT) - dt;
    if (m.stT <= 0 && dist(m, pl) < 150) {
      m.stT = 8;
      m.hold = T + 1.35;
      ft(m, 'Rumbles...', '#dff6ff');
      tg(m.x, m.y, 115, 1.3, (m.dmg * 2.2) / dmgScale(), () => {
        if (!m.dead && dist(m, pl) < 130) {
          push(pl, m.x, m.y, 110);
          pl.cast = null;
          ft(pl, 'Knocked back', '#dff6ff');
        }
      });
    }
  },
  leap(m, dt) {
    m.lpT = (m.lpT == null ? 2 : m.lpT) - dt;
    const d = dist(m, pl);
    if (m.lpT <= 0 && d > 90 && d < 280) {
      m.lpT = 7;
      const x = pl.x,
        y = pl.y;
      m.hold = T + 0.8;
      ft(m, 'Snarls', '#ffb070');
      tg(x, y, 42, 0.75, (m.dmg * 1.6) / dmgScale(), () => {
        if (!m.dead && walk(x, y)) {
          m.x = x;
          m.y = y;
          burst(x, y, '#ff8a3d', 16, 110);
        }
      });
    }
  },
  /* Stonesong: boulders from the High Cairn, one large and two small, each marked before it lands */
  cairn(m, dt) {
    m.bdT = (m.bdT == null ? 3.5 : m.bdT) - dt;
    if (m.bdT <= 0 && dist(m, pl) < 460) {
      m.bdT = 5.5;
      m.hold = T + 0.8;
      ft(m, 'The cairn stirs...', '#e8d8a8');
      tg(pl.x, pl.y, 64, 1.4, (m.dmg * 2.4) / dmgScale());
      for (let i = 0; i < 2; i++) {
        const a = Math.random() * 6.283;
        tg(pl.x + Math.cos(a) * 120, pl.y + Math.sin(a) * 80, 40, 1.1, (m.dmg * 1.4) / dmgScale());
      }
    }
  },
  /* the Glass Saint: fans of light beams from her lamp; every third time, a nova round her feet */
  prism(m, dt) {
    m.bmT = (m.bmT == null ? 3 : m.bmT) - dt;
    if (m.bmT <= 0 && dist(m, pl) < 520) {
      m.bmT = 6;
      m.hold = T + 1;
      m.bmN = (m.bmN || 0) + 1;
      if (m.bmN % 3 === 0) {
        ft(m, 'The light gathers...', '#d8f4ff');
        tg(m.x, m.y, 110, 1.5, (m.dmg * 2.2) / dmgScale());
      } else {
        ft(m, 'The Saint raises her lamp...', '#d8f4ff');
        const a = Math.atan2(pl.y - m.y, pl.x - m.x);
        for (const d of [-0.4, 0, 0.4]) lightBeam(m.x, m.y, a + d, (m.dmg * 1.3) / dmgScale());
      }
    }
  },
  /* Thornheart: roots burst up under the hero, three at a time */
  rootward(m, dt) {
    m.rtT = (m.rtT == null ? 4 : m.rtT) - dt;
    if (m.rtT <= 0 && dist(m, pl) < 420) {
      m.rtT = 6.5;
      m.hold = T + 0.9;
      ft(m, 'The roots stir...', '#b6f07a');
      for (let i = 0; i < 3; i++) {
        const a = Math.random() * 6.283,
          r = i ? rnd(50, 110) : 0;
        tg(pl.x + Math.cos(a) * r, pl.y + Math.sin(a) * r * 0.7, 52, 1.25, (m.dmg * 2) / dmgScale());
      }
    }
  },
  torch(m, dt) {
    m.tcT = (m.tcT == null ? 3 : m.tcT) - dt;
    if (m.tcT <= 0 && dist(m, pl) < 240) {
      m.tcT = 7;
      tg(pl.x, pl.y, 60, 1.3, (m.dmg * 1.8) / dmgScale());
      ft(m, 'Firepot!', '#ff8a3d');
    }
  },
  herald(m, dt) {
    m.slamT -= dt;
    if (m.slamT <= 0) {
      m.slamT = m.enr ? 4.5 : 6.5;
      tg(pl.x, pl.y, 70, 1.5, (m.dmg * 1.5) / dmgScale());
      tg(pl.x + rnd(-110, 110), pl.y + rnd(-80, 80), 70, 1.5, (m.dmg * 1.5) / dmgScale());
    }
    if (!m.enr && m.hp < m.maxhp * 0.5) {
      m.enr = true;
      yell(
        'Vael, the Cinder Herald',
        'Rise, thralls! The fire is nearly awake. It only needs one more push.'
      );
      for (let i = 0; i < 2; i++) addTemp('thrall', m.x + rnd(-60, 60), m.y + rnd(-40, 40));
    }
  },
  champion: (m, dt) => {
    m.lpT = (m.lpT == null ? 4 : m.lpT) - dt;
    const d = dist(m, pl);
    if (m.lpT <= 0 && d > 70 && d < 300) {
      m.lpT = 6;
      const x = pl.x,
        y = pl.y;
      m.hold = T + 0.9;
      ft(m, 'Charge!', '#ffd27a');
      tg(x, y, 45, 0.85, (m.dmg * 1.5) / dmgScale(), () => {
        if (!m.dead && walk(x, y)) {
          m.x = x;
          m.y = y;
          burst(x, y, '#d8c8a0', 16, 110);
        }
      });
    } else if (m.lpT <= 0) m.lpT = 1.5;
    if (!m.enr && m.hp < m.maxhp * 0.5) {
      m.enr = true;
      m.hp += m.maxhp * 0.15;
      ft(m, 'Second Wind', '#7dff8a', 1);
      yell('Varn the Undefeated', "Ha! Not bad! Let's see if you can do that twice.");
    }
  },
  pyrrhax(m, dt) {
    m.brT = (m.brT == null ? 4 : m.brT) - dt;
    m.lvT = (m.lvT == null ? 8 : m.lvT) - dt;
    const f = m.enr ? 0.7 : 1;
    if (m.brT <= 0) {
      m.brT = 6.5 * f;
      const dx = pl.x - m.x,
        dy = pl.y - m.y,
        l = Math.hypot(dx, dy) || 1;
      ft(m, 'Inhales...', '#ffb050');
      m.hold = T + 1.2;
      for (let i = 1; i <= 4; i++)
        tg(m.x + (dx / l) * i * 62, m.y + (dy / l) * i * 62, 52, 1.2, (m.dmg * 1.5) / dmgScale());
    }
    if (m.lvT <= 0) {
      m.lvT = 9 * f;
      for (let i = 0; i < 4; i++)
        tg(pl.x + rnd(-160, 160), pl.y + rnd(-110, 110), 60, 1.6, (m.dmg * 1.2) / dmgScale());
      tg(pl.x, pl.y, 60, 1.6, (m.dmg * 1.2) / dmgScale());
    }
    if (!m.sum && m.hp < m.maxhp * 0.6) {
      m.sum = 1;
      yell('Pyrrhax', 'Away from it! AWAY!');
      for (let i = 0; i < 2; i++) addTemp('drake', m.x + rnd(-90, 90), m.y + rnd(-70, 70));
    }
    if (!m.enr && m.hp < m.maxhp * 0.3) {
      m.enr = true;
      yell('Pyrrhax', 'I will not let it go. I will NOT.');
      shake = 0.3;
    }
  },
  heart(m, dt) {
    m.hT = (m.hT == null ? 3 : m.hT) - dt;
    m.pT = (m.pT == null ? 10 : m.pT) - dt;
    const f = m.enr ? 0.7 : 1;
    if (m.hT <= 0) {
      m.hT = 5 * f;
      for (let i = 0; i < 3; i++)
        tg(
          pl.x + (i ? rnd(-120, 120) : 0),
          pl.y + (i ? rnd(-80, 80) : 0),
          70,
          1.5,
          (m.dmg * 1.3) / dmgScale()
        );
    }
    if (m.pT <= 0) {
      m.pT = 13 * f;
      ft(m, 'Pulse', '#ffe8a0', 1);
      tg(m.x, m.y, 210, 2.2, (m.dmg * 2) / dmgScale());
    }
    if (!m.sum && m.hp < m.maxhp * 0.66) {
      m.sum = 1;
      yell('The Heart of the Fallen Star', 'Cold... it is so cold out here... stay with me...');
      for (let i = 0; i < 3; i++) addTemp('comet', m.x + rnd(-140, 140), m.y + rnd(-110, 110));
    }
    if (!m.enr && m.hp < m.maxhp * 0.33) {
      m.enr = true;
      m.nvT = 4;
      yell('The Heart of the Fallen Star', 'I want to go HOME.');
      shake = 0.35;
    }
    if (m.enr) {
      m.nvT -= dt;
      if (m.nvT <= 0) {
        m.nvT = 20;
        banner('Supernova', 'Brace yourself: shield, heal, or drink.');
        tg(m.x, m.y, 900, 3.5, (m.dmg * 2.6) / dmgScale());
      }
    }
  },
};
function updMob(m, dt) {
  if (m.dead) {
    if (m.temp) {
      m.gone = 1;
      return;
    }
    m.respawn -= dt;
    if (m.respawn <= 0) resetMob(m);
    return;
  }
  m.rise = Math.max(0, m.rise - dt);
  m.stun = Math.max(0, m.stun - dt);
  m.slow = Math.max(0, m.slow - dt);
  m.root = Math.max(0, m.root - dt);
  m.lunge = Math.max(0, m.lunge - dt);
  if (m.sub > 0) {
    m.sub -= dt;
    if (m.sub <= 0) m.sub = 0;
  }
  for (const id in m.dots) {
    const o = m.dots[id];
    o.tk -= dt;
    o.left -= dt;
    if (o.tk <= 0) {
      o.tk += 3;
      dmgMob(m, o.per, { dot: 1, col: o.col, ab: o.ab, emp: o.emp });
      if (m.dead) return;
    }
    if (o.left <= 0) delete m.dots[id];
  }
  if (m.d.dummy) {
    m.ph = 0;
    m.state = 'idle';
    if (T - (m.hitT || -99) > 4) m.hp = m.maxhp;
    return;
  }
  const sp = m.d.sp * (m.slow > 0 ? 0.5 : 1);
  /* frightened (a hireling's roar): run from the hero, no attacks */
  if (m.fear > 0) {
    m.fear -= dt;
    if (!m.root && !m.stun && away(m, sp, dt)) m.ph += dt * 12;
    return;
  }
  let mv = false;
  if (m.state === 'idle') {
    if (pl && !pl.dead && !cut && (dist(m, pl) < aggroR(m) || m.siege)) engage(m);
    else {
      m.wt -= dt;
      if (m.wt <= 0) {
        m.wt = rnd(3, 7);
        m.wx = m.hx + rnd(-70, 70);
        m.wy = m.hy + rnd(-70, 70);
        if (!lineWalk(MAP, m.x, m.y, m.wx, m.wy)) {
          m.wx = m.x;
          m.wy = m.y;
        }
      }
      if (!m.elite) mv = step(m, m.wx, m.wy, sp * 0.35, dt);
    }
  } else if (m.state === 'chase') {
    if (
      !pl ||
      pl.dead ||
      (!m.temp && !m.siege && Math.hypot(m.x - m.hx, m.y - m.hy) > (m.elite ? 560 : 480)) ||
      m.stuck > 3
    ) {
      m.state = 'return';
      m.stuck = 0;
      m.path = null;
      m.dots = {};
      if (m.elite) despawnTemps();
      if (pl && pl.target === m) pl.auto = false;
      return;
    }
    const tq = m.taunt > T && sheep && !m.elite ? sheep : hireAggro(m) ? hire : pl,
      d = dist(m, tq),
      reach = m.d.rng || m.sz + (tq.r || 10) + 6;
    const busy = m.hold > T || m.shell > T;
    if (!(m.sub > 0) && !busy) {
      if (d > reach && !m.stun && !m.root) {
        mv = chaseTo(m, tq.x, tq.y, sp, dt, reach - 2);
        m.stuck = mv ? 0 : m.stuck + dt;
      } else m.stuck = 0;
      if (!mv) m.f = tq.x > m.x ? 1 : -1;
      m.swingT -= dt;
      if (d <= reach + 4 && m.swingT <= 0 && !m.stun && (!m.d.rng || lineWalk(MAP, m.x, m.y, tq.x, tq.y))) {
        m.swingT = m.d.sw * (m.enr ? 0.75 : 1);
        if (tq === sheep) {
          m.lunge = 0.15;
          sheepHit(m);
        } else if (tq === hire) {
          m.lunge = 0.15;
          hireHurt(m.dmg);
        } else if (m.d.rng) mproj(m);
        else {
          m.lunge = 0.15;
          /* an ambush opens with a blow worth about a third of your health, whatever your armour */
          hurtPl(m.amb ? Math.max(m.dmg * 2.2, hpShare(0.32)) : m.dmg, 0, m);
          m.amb = 0;
        }
      }
    } else if (busy) m.f = tq.x > m.x ? 1 : -1;
    if (m.d.ai && !m.stun) {
      const ai = m.d.ai;
      TG_FROM = m; // marked circles drawn this turn belong to this creature (effects.js)
      if (!(MECH[ai] && MECH[ai](m, dt))) BAI[ai](m, dt);
      TG_FROM = null;
    } /* boss mechanics (js/bossmech.js) can take over a turn */
    for (const o of mobs)
      if (o !== m && !o.dead && o.state === 'chase') {
        const dx = m.x - o.x,
          dy = m.y - o.y,
          dd = Math.hypot(dx, dy),
          mn = m.sz + o.sz;
        if (dd > 0 && dd < mn) moveEnt(m, (dx / dd) * (mn - dd) * 0.5, (dy / dd) * (mn - dd) * 0.5);
      }
  } else if (m.state === 'return') {
    m.hp = m.maxhp;
    m.sub = 0;
    mv = chaseTo(m, m.hx, m.hy, m.d.sp * 1.7, dt, 2);
    m.stuck = mv ? 0 : m.stuck + dt;
    if (Math.hypot(m.x - m.hx, m.y - m.hy) < 8 || m.stuck > 2) {
      if (m.temp) {
        m.gone = 1;
        return;
      }
      m.ambushed = 0;
      m.chan = m.song = 0;
      m.shell = m.hold = 0;
      m.x = m.hx;
      m.y = m.hy;
      m.state = 'idle';
      m.wt = 2;
      m.slamT = 6;
      m.enr = false;
      m.stuck = 0;
      m.path = null;
      m.addT = m.novaT = m.gT = null;
      m.p2 = m.p3 = 0;
    }
  }
  m.ph = mv ? m.ph + dt * 12 : 0;
}
/* a Deep Lurker waiting in the dark can't be seen or targeted until it strikes */
const hidMob = m => m && m.d && m.d.ai === 'ambush' && m.state === 'idle' && !m.dead;
function interruptMob(m) {
  if (m.chan > 0) {
    m.chan = 0;
    ft(m, 'Interrupted!', '#ffe27a');
  }
  if (m.song > 0) {
    m.song = 0;
    ft(m, 'Interrupted!', '#ffe27a');
  }
  if (m.shell > T) {
    m.shell = 0;
    ft(m, 'Cracked!', '#ffe27a');
    burst(m.x, m.y - 12, '#c9d6e0', 12, 80);
  }
}
function onKill(m) {
  if (m.d.boom) {
    const x = m.x,
      y = m.y,
      d = (m.dmg * 2.4) / dmgScale();
    ft(m, 'Crackling!', '#7fe8ff');
    later(0.15, () => {
      tg(x, y, 72, 1.1, d);
      glowFx(x, y, '127,232,255', 1.25);
    });
  }
  if (GUARD[m.k] && !m.temp) {
    const L = lastWords(m.k);
    if (L && !lore()['last_' + m.k]) {
      lore()['last_' + m.k] = 1;
      later(2.2, () => log(`<i>${esc(L)}</i>`, 'say'));
    }
  }
  if (m.siege) siegeKill(m);
}
function onEngage(m) {
  if (GUARD[m.k] && hasInsight(m.k) && !m.insT) {
    m.insT = 1;
    const W = {
      warden: 'Brother Odran',
      boss: 'Garrick Mawe',
      vein: 'Sira Vell',
      gullet: 'Gulla',
      roc: 'Skarnwing, fourth wind',
    };
    later(1.2, () =>
      log(
        `You call the guardian by name: <b>${W[m.k]}</b>. For a heartbeat, it hesitates. <span style="color:var(--gold)">Warden's Insight.</span>`,
        'q'
      )
    );
  }
  if (m.d.ai === 'ambush' && !m.ambushed) {
    m.ambushed = 1;
    m.amb = 1;
    m.swingT = 0.25;
    ft(m, 'Ambush!', '#ff8a5a', 1);
    burst(m.x, m.y - 14, '#8a8070', 16, 90);
    sfx('hurt');
  }
  if (m.k === 'herald')
    yell(
      'Vael, the Cinder Herald',
      "So you're the one who's been cutting the chains. She said you'd come running home."
    );
}
/* tactics, called every frame while the enemy is fighting (see BAI in js/mobs.js) */
const away = (m, sp, dt) => {
  const dx = m.x - pl.x,
    dy = m.y - pl.y,
    l = Math.hypot(dx, dy) || 1;
  const ok = moveEnt(m, (dx / l) * sp * dt, (dy / l) * sp * dt);
  m.f = pl.x > m.x ? 1 : -1;
  return ok;
};
function pullTo(e, x, y, keep) {
  const dx = x - e.x,
    dy = y - e.y,
    l = Math.hypot(dx, dy);
  if (l <= keep) return;
  const d = l - keep;
  for (let i = 0; i < 12; i++) moveEnt(e, ((dx / l) * d) / 12, ((dy / l) * d) / 12);
}
/* a warning before walking into a boss's lair without the quest for it */
const BOSSQ = {};
for (const q of QUESTS)
  for (const o of q.o) if (o.t === 'kill' && MT[o.m] && MT[o.m].elite) BOSSQ[o.m] = BOSSQ[o.m] || q.id;
const warned = {};
let safePos = null,
  bwT = 0;
function questFor(k) {
  const id = BOSSQ[k];
  return id && QUESTS.find(q => q.id === id);
}
function bossWatch(dt) {
  bwT -= dt;
  if (bwT > 0 || !pl || pl.dead || cut || !MAP) return;
  bwT = 0.2;
  for (const m of mobs) {
    if (!m.elite || m.dead || m.siege || warned[m.k] || m.state === 'chase') continue;
    const q = questFor(m.k);
    if (!q || qs[q.id]) continue;
    const d = Math.hypot(pl.x - m.hx, pl.y - m.hy);
    if (d < 380) {
      warned[m.k] = 1;
      if (safePos && safePos[2] === MAP.id && walk(safePos[0], safePos[1])) {
        pl.x = safePos[0];
        pl.y = safePos[1];
      }
      pl.moveTo = null;
      pl.path = null;
      pl.talkTo = null;
      confirmBox2(
        `${m.n.split(',')[0]}'s lair`,
        `You haven't been given the quest for ${esc(m.n)}${q.g ? `, which comes from <b>${esc(npcName(q.g))}</b>` : ''}. You can still go in and fight, but the kill won't count for that quest until you have it.`,
        'Go in anyway',
        () => {},
        'Turn back'
      );
      return;
    }
  }
  safePos = [pl.x, pl.y, MAP.id];
}
