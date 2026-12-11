/* ---------- Boss mechanics: bells, crystals, flood, roc landings, the Heart, and the kept-fire ending. ---------- */
const bossOn = k => MAP && MAP.mobs.find(m => m.k === k && !m.dead && m.state === 'chase');
const mechOf = k => {
  const m = bossOn(k);
  return m && m.mech ? m : null;
};
function expose(m, s, stunS) {
  m.exposed = T + s;
  if (stunS) m.stun = Math.max(m.stun, stunS);
  ft(m, 'Exposed!', '#ffe08a', 1);
  ring(m.x, m.y, 120, '#ffe08a');
  shake = 0.2;
  sfx('boss');
}
function mechDmg(m, a) {
  const M = m.mech || (m.k === 'heart' && m.state === 'chase' ? (m.mech = {}) : null);
  if (M && M.wait) return 0;
  if (M && M.ward && m.k !== 'thornheart') {
    a *= 0.15;
    if (T - (m.wardT || 0) > 1) {
      m.wardT = T;
      ft(m, 'Warded', '#c9a6ff');
    }
  }
  if (m.k === 'gullet' && !(m.exposed > T)) a *= 0.5;
  if (m.exposed > T) a *= 1.5;
  if (m.k === 'heart' && M && !M.chose && m.hp - a <= m.maxhp * 0.02) {
    a = Math.max(0, m.hp - Math.floor(m.maxhp * 0.02));
    M.chose = 1;
    M.wait = 1;
    m.stun = 999;
    later(0.4, () => heartChoice(m));
  }
  return a;
}
function spawnAdd(k, m, r0, r1) {
  const p = spotNear(m.x, m.y, r0, r1) || [m.x, m.y];
  addTemp(k, p[0], p[1]);
  const a = mobs[mobs.length - 1];
  a.owner = m;
  return a;
}
const addsOf = (m, k) => mobs.filter(o => o.k === k && !o.dead && !o.gone && o.owner === m);
listen('tick', dt => mechTick(dt));
const MECH = {
  warden(m, dt) {
    const M = m.mech || (m.mech = { bells: {}, ward: 1 });
    if (!M.told) {
      M.told = 1;
      banner('Bell Ward', 'The Gravewarden is warded. Ring the three grave bells to break it.');
      log(
        '<b>The Gravewarden</b> is wrapped in a bell ward. Your blows barely land. Ring the three grave bells around the chamber.',
        'q'
      );
    }
    if (!M.ward && T > M.until) {
      M.ward = 1;
      M.bells = {};
      log('The bell ward knits itself back together. Ring the bells again.', 'yell');
    }
  },
  grim(m, dt) {
    const M = m.mech || (m.mech = {});
    const p = m.hp / m.maxhp;
    for (const [k, th] of [
      ['c1', 0.75],
      ['c2', 0.4],
    ])
      if (p < th && !M[k]) {
        M[k] = 1;
        M.ward = 1;
        yell('Grimmaw', 'My court! Sing for your king!');
        banner('The Court of Ash', 'Grimmaw is shielded. Silence the three choir spirits.');
        for (let i = 0; i < 3; i++) spawnAdd('choir', m, 90, 150);
      }
    if (M.ward) {
      const ch = addsOf(m, 'choir');
      if (ch.length) {
        m.hp = Math.min(m.maxhp, m.hp + m.maxhp * 0.004 * dt);
      } else {
        M.ward = 0;
        expose(m, 8, 2);
        yell('Grimmaw', 'Silence... in my own court...');
      }
    }
  },
  /* Stonesong sings up three stones at two thirds and one third; while they ring, blows barely touch it */
  cairn(m, dt) {
    const M = m.mech || (m.mech = {});
    const p = m.hp / m.maxhp;
    for (const [k, th] of [
      ['c1', 0.66],
      ['c2', 0.33],
    ])
      if (p < th && !M[k]) {
        M[k] = 1;
        M.ward = 1;
        yell('Stonesong', 'Stand, stones. Hold the road.');
        banner('The stones sing', 'Stonesong is warded. Break the Singing Stones.');
        for (let i = 0; i < 3; i++) spawnAdd('sstone', m, 140, 170);
      }
    if (M.ward && !addsOf(m, 'sstone').length) {
      M.ward = 0;
      expose(m, 8, 2);
      yell('Stonesong', 'Quiet... so quiet...');
    }
  },
  /* the Glass Saint raises three Burning Prisms at two thirds and one third; each throws its own beam until broken */
  prism(m, dt) {
    const M = m.mech || (m.mech = {});
    const p = m.hp / m.maxhp;
    for (const [k, th] of [
      ['c1', 0.66],
      ['c2', 0.33],
    ])
      if (p < th && !M[k]) {
        M[k] = 1;
        M.prisms = 1;
        M.pT = 2;
        yell('The Glass Saint', 'Burn bright. Burn bright, and let nothing pass.');
        banner('The prisms burn', 'Break the Burning Prisms before their beams find you.');
        for (let i = 0; i < 3; i++) spawnAdd('prism', m, 150, 190);
      }
    if (!M.prisms) return;
    const P = addsOf(m, 'prism');
    if (!P.length) {
      M.prisms = 0;
      expose(m, 6, 1.6);
      yell('The Glass Saint', 'Dark... so dark... Sira, is that you?');
    } else if ((M.pT -= dt) <= 0) {
      M.pT = 3.6;
      for (const s of P) lightBeam(s.x, s.y, Math.atan2(pl.y - s.y, pl.x - s.x), (m.dmg * 0.9) / dmgScale());
    }
  },
  /* Thornheart calls up rootlings at two thirds and one third; while any stand, the grove heals it */
  rootward(m, dt) {
    const M = m.mech || (m.mech = {});
    const p = m.hp / m.maxhp;
    for (const [k, th] of [
      ['c1', 0.66],
      ['c2', 0.33],
    ])
      if (p < th && !M[k]) {
        M[k] = 1;
        M.ward = 1;
        yell('Thornheart', 'Up, little ones. Hold the green road.');
        banner('The grove answers', 'Thornheart is healing. Cut down the rootlings.');
        for (let i = 0; i < 4; i++) spawnAdd('rootling', m, 90, 170);
      }
    if (M.ward) {
      if (addsOf(m, 'rootling').length) m.hp = Math.min(m.maxhp, m.hp + m.maxhp * 0.005 * dt);
      else {
        M.ward = 0;
        expose(m, 8, 2);
        yell('Thornheart', 'So few of us left...');
      }
    }
  },
  vein(m, dt) {
    const M = m.mech || (m.mech = { grow: T + 0.1 });
    if (M.grow && T >= M.grow) {
      M.grow = 0;
      M.ward = 1;
      for (const [dx, dy] of [
        [-150, -80],
        [150, -80],
        [-150, 90],
        [150, 90],
      ]) {
        const p = nearestWalk(m.hx + dx, m.hy + dy);
        const a = mkMob('thread', p[0], p[1]);
        a.temp = 1;
        a.owner = m;
        a.state = 'chase';
        mobs.push(a);
        burst(p[0], p[1] - 10, '#ff9ae8', 14, 60);
      }
      if (M.n) {
        yell('The Vein Mother', 'Grow back, my threads. Grow back.');
      } else {
        banner('Crystal Threads', 'The Vein Mother is warded while her threads stand. Break them all.');
      }
      M.n = (M.n || 0) + 1;
    }
    if (M.ward) {
      if (addsOf(m, 'thread').length) m.hp = Math.min(m.maxhp, m.hp + m.maxhp * 0.004 * dt);
      else {
        M.ward = 0;
        expose(m, 15, 0);
        M.grow = T + 20; // five seconds after the exposure ends, so slower hitters get a window too
        yell('The Vein Mother', 'My threads! You cut my threads!');
      }
    }
  },
  gullet(m, dt) {
    const M = m.mech || (m.mech = {});
    if (!M.told) {
      M.told = 1;
      banner(
        'Thick Hide',
        'Old Gullet shrugs off half your damage. Use the harpoon launchers when it surfaces.'
      );
    }
  },
  roc(m, dt) {
    const M = m.mech || (m.mech = {});
    const p = m.hp / m.maxhp;
    for (const [k, th] of [
      ['a1', 0.7],
      ['a2', 0.35],
    ])
      if (p < th && !M[k] && !M.air) {
        M[k] = 1;
        M.air = 1;
        M.used = {};
        M.end = T + 30;
        M.dive = 2;
        m.aloft = 1;
        m.sub = 999;
        if (pl.target === m) {
          pl.target = null;
          pl.auto = false;
        }
        yell('Skarnwing', 'Fall, little thing! FALL!');
        banner('Skarnwing takes to the sky', 'Wake two storm shrines to call down a downdraft.');
      }
    if (M.air) {
      m.hp = Math.min(m.maxhp, m.hp + m.maxhp * 0.006 * dt);
      M.dive -= dt;
      if (M.dive <= 0) {
        M.dive = 2.6;
        tg(pl.x, pl.y, 64, 1.3, (m.dmg * 1.1) / dmgScale());
      }
      if (T > M.end) rocLand(m, 0);
    }
    return M.air;
  },
  pyrrhax(m, dt) {
    const M = m.mech || (m.mech = { inf: 16 });
    if (!M.told) {
      M.told = 1;
      log('Heat ripples off the cooling pillars around the caldera. Remember where they are.', 'q');
    }
    if (M.ch) {
      if (T >= M.ch) {
        M.ch = 0;
        const safe = npcs.some(n => n.mk === 'pillar' && dist(pl, n) < 62);
        shake = 0.5;
        burst(pl.x, pl.y - 20, '#ff8a3d', 40, 200);
        if (safe) log('The Inferno washes around the pillar. You are untouched.', 'cb');
        else {
          hurtPl((pl.maxhp * 0.6) / Math.max(0.35, 1 - pl.arm), 1, null);
          log('<b>The Caldera Inferno</b> scorches you. Shelter by a cooling pillar next time.', 'yell');
        }
      }
      return true;
    }
    M.inf -= dt;
    if (M.inf <= 0) {
      M.inf = 24;
      M.ch = T + (pl.fl.spared ? 5 : 4);
      m.hold = M.ch;
      yell('Pyrrhax', 'BURN, ALL OF IT!');
      banner('Caldera Inferno', 'Get to a cooling pillar!');
    }
  },
};
function rocLand(m, forced) {
  const M = m.mech;
  M.air = 0;
  m.aloft = 0;
  m.sub = 0;
  const p = spotNear(pl.x, pl.y, 70, 110) || [pl.x, pl.y];
  m.x = p[0];
  m.y = p[1];
  burst(m.x, m.y - 10, '#e8f8ff', 40, 180);
  shake = 0.35;
  if (forced) {
    expose(m, 8, 6);
    yell('Skarnwing', 'The wind... betrays me...');
  } else yell('Skarnwing', 'You cannot climb as I can!');
}
/* wrap each boss so its mechanic runs first */
function mechTick(dt) {
  for (const m of mobs)
    if (m.mech && (m.dead || m.state !== 'chase')) {
      if (m.state === 'return' || m.state === 'idle') m.sub = 0;
      m.mech = null;
      m.aloft = 0;
      m.exposed = 0;
    }
}
/* objects you use during fights */
function mechUse(n) {
  if (n.k !== 'mech') return false;
  const m = bossOn(n.boss);
  if (n.mk === 'pillar') {
    log(
      m
        ? 'Stay close to the pillar when the Inferno comes.'
        : 'A pillar of black glass, cold to the touch even here.',
      'cb'
    );
    return true;
  }
  if (!m || !m.mech) {
    log('Nothing happens.', 'cb');
    return true;
  }
  const M = m.mech;
  if (n.mk === 'bell') {
    if (!M.ward) {
      log('The ward is already broken. Strike now!', 'cb');
      return true;
    }
    if (M.bells[n.id]) {
      log('This bell is still ringing.', 'cb');
      return true;
    }
    M.bells[n.id] = 1;
    sfx('bell');
    ring(n.x, n.y, 90, '#c9a6ff');
    const c = Object.keys(M.bells).length;
    log(`The grave bell tolls. (${c}/3)`, 'say');
    if (c >= 3) {
      M.ward = 0;
      M.until = T + 10;
      expose(m, 10, 3);
      yell('The Gravewarden', 'The bells... they call ME to rest...');
    }
    return true;
  }
  if (n.mk === 'harpoon') {
    if ((n.cd || 0) > T) {
      err(`Reloading: ${Math.ceil(n.cd - T)}s`);
      return true;
    }
    if (m.sub > 0) {
      err('Wait for it to surface');
      return true;
    }
    if (dist(n, m) > 520) {
      err('Out of range');
      return true;
    }
    if ((M.immune || 0) > T) {
      err('It is still wary of harpoons');
      return true;
    }
    n.cd = T + 16;
    M.immune = T + 10;
    sfx('swing');
    fx.push({ k: 'harpoonL', x: n.x, y: n.y - 20, tx: m.x, ty: m.y - 30, t: 0, dur: 0.5 });
    later(0.2, () => {
      if (!m.dead) {
        expose(m, 6, 4);
        log('The harpoon bites deep. Old Gullet thrashes, pinned!', 'say');
      }
    });
    return true;
  }
  if (n.mk === 'gust') {
    if (!M.air) {
      log('The storm shrine is quiet. It only answers while Skarnwing is aloft.', 'cb');
      return true;
    }
    if (M.used[n.id]) {
      log('This shrine is already howling.', 'cb');
      return true;
    }
    M.used[n.id] = 1;
    sfx('zap');
    ring(n.x, n.y, 110, '#e8f8ff');
    const c = Object.keys(M.used).length;
    log(`The storm shrine wakes. (${c}/2)`, 'say');
    if (c >= 2) rocLand(m, 1);
    return true;
  }
  return true;
}
function drawMechGround() {
  const c = ctx;
  const py = mechOf('pyrrhax');
  if (py && py.mech.ch)
    for (const n of npcs)
      if (n.mk === 'pillar') {
        c.save();
        c.globalAlpha = 0.4 + 0.3 * Math.sin(T * 8);
        c.fillStyle = '#9fe8ff';
        c.beginPath();
        c.ellipse(n.x, n.y, 62, 62 * 0.55, 0, 0, 7);
        c.fill();
        c.restore();
      }
  const r = mechOf('roc');
  if (r && r.mech.air) {
    const x = pl.x + Math.cos(T * 0.9) * 150,
      y = pl.y + Math.sin(T * 0.9) * 90;
    ell(c, x, y, 60, 22, 'rgba(0,0,0,.25)');
  }
}
function drawMechTop() {
  const c = ctx;
  for (const m of mobs) {
    if (m.dead || !m.mech) continue;
    if (m.mech.ward) {
      c.save();
      c.globalAlpha = 0.35 + 0.15 * Math.sin(T * 4);
      c.strokeStyle = '#c9a6ff';
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(
        m.x,
        m.y - hd(m) * (m.s || 1) * 0.5,
        m.sz * (m.s || 1) * 0.9 + 10,
        hd(m) * (m.s || 1) * 0.65,
        0,
        0,
        7
      );
      c.stroke();
      c.restore();
    }
    for (const k of ['choir', 'thread'])
      for (const a of addsOf(m, k)) {
        c.save();
        c.globalAlpha = 0.6;
        line(
          c,
          a.x,
          a.y - 14,
          m.x,
          m.y - hd(m) * (m.s || 1) * 0.5,
          k === 'thread' ? '#ff9ae8' : '#c9a6ff',
          2
        );
        c.restore();
      }
  }
  const py = mechOf('pyrrhax');
  if (py && py.mech.ch) {
    const left = Math.max(0, py.mech.ch - T);
    c.save();
    c.font = '800 22px Cinzel,serif';
    c.textAlign = 'center';
    c.lineWidth = 4;
    c.strokeStyle = '#2a0a05';
    c.fillStyle = '#ffb050';
    const t = `Inferno in ${left.toFixed(1)}`;
    c.strokeText(t, pl.x, pl.y - 90);
    c.fillText(t, pl.x, pl.y - 90);
    c.restore();
  }
  for (const f of fx)
    if (f.k === 'harpoonL' && f.t >= 0) {
      const p = Math.min(1, f.t / f.dur);
      line(c, f.x, f.y, f.x + (f.tx - f.x) * p, f.y + (f.ty - f.y) * p, '#d8c8a0', 3);
    }
}
/* the Heart's choice */
function heartChoice(m) {
  const w = $('#warn');
  w.innerHTML = `<div class="sh"><h3>The Heart of the Fallen Star</h3></div><p class="lore">The Heart dims and sinks to the ground, small and shaking. "Please," it says. "I only want to go home."</p><p>Its fire is still enormous. You could let it rise. Or you could take some of that fire for yourself.</p><div class="row"><button class="btn" data-hc="lift">Lift it home</button><button class="btn alt" data-hc="keep">Keep its fire</button></div>`;
  w.hidden = false;
  w.onclick = e => {
    const b = e.target.closest('[data-hc]');
    if (!b) return;
    w.hidden = true;
    w.onclick = null;
    m.mech.wait = 0;
    m.stun = 0;
    if (b.dataset.hc === 'keep') {
      pl.fl.keptfire = 1;
      log(
        'You close your hand around the last of its fire. It burns, then it settles. <b>You deal 5% more damage, for good.</b>',
        'q'
      );
    } else {
      pl.fl.liftedhome = 1;
      log('You step back, and open your hands.', 'q');
    }
    kill(m);
  };
}
/* the ending when you keep the fire (called from starVictory) */
function keptFireVictory() {
  banner('The fire is yours', '');
  log('<b>The Hollow Star goes dark.</b>', 'q');
  qtDirty = 1;
  save();
  later(2.8, () =>
    playCut('kept', () => {
      log(
        'Captain Ysolde will want to hear about this. And someone needs to light the lantern at the well again.',
        'q'
      );
    })
  );
}
