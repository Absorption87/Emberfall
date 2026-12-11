/* ---------- The siege of Hearthmoor. ---------- */
let SG = { on: false, lv: 0 };
/* The siege comes when you carry the Greenward home: Hearthmoor is already burning when you reach it, and the
   raiders are coming down the West Road out of the hills. Defending the town is the last step of Act 2's aspect
   quest; Maren takes the Greenward afterwards, and that ends the act (ACT_END in js/game/story.js). */
const HOME_RECT = [60, 250, 1200, 1650]; // the village, inside its walls
function siegeCheck() {
  if (SG.on || cut || !pl || pl.dead || pl.fl.siege || !pl.fl.greenward || MAP !== MAPS.over) return;
  const [x0, y0, x1, y1] = HOME_RECT;
  if (pl.x < x0 || pl.x > x1 || pl.y < y0 || pl.y > y1) return;
  startSiege();
}
const HOUSE_OF = { tr1: 1, tr2: 3, tr3: 5, tr4: 6 };
function startSiege() {
  const M = MAPS.over;
  SG = {
    on: true,
    lv: Math.round(PLV()),
    wave: 0,
    rescued: 0,
    herald: null,
    phase: 'waves',
    waveT: 3,
    q: [],
    qT: 0,
    barkT: 12,
    fires: HOUSES.map(h => ({ x: h[0], y: h[1], on: 1 })),
  };
  for (const n of M.npcs) {
    if (
      ['folk', 'elder', 'trader', 'chicken', 'cat'].includes(n.k) &&
      !SIEGE.allies.includes(n.id) &&
      n.y >= 0
    )
      n.sgHide = 1;
    if (SIEGE.allies.includes(n.id)) {
      n.hx = n.x;
      n.hy = n.y;
      [n.x, n.y] = SIEGE.post[n.id]; // they meet the raiders at the West Road
      n.ally = 1;
      n.atkT = 1;
    }
  }
  for (const t of SIEGE.trapped)
    M.npcs.push(
      NPC({
        id: t.id,
        k: 'trapped',
        n: t.n,
        title: 'Trapped by the fire',
        x: HOUSES[HOUSE_OF[t.id]][0],
        y: HOUSES[HOUSE_OF[t.id]][1] + 26,
        pal: t.pal,
        sz: 12,
        house: HOUSE_OF[t.id],
      })
    );
  pl.target = null;
  pl.auto = false;
  closePanels();
  playCut('siege', () => {
    sfx('bell');
    banner('Hearthmoor is burning', 'Hold the West Road. Rescue the trapped villagers.');
    log(
      "<b>Captain Ysolde yells:</b> They're coming down the West Road! Hold the square! And somebody get those people out of the houses!",
      'yell'
    );
    log(
      "Villagers are trapped in four burning houses. Stand beside one and press the action button to pull them free. Your Return Rune and the waystone won't work until the town is safe.",
      'q'
    );
    qtDirty = 1;
  });
}
const siegeAlive = () => MAPS.over.mobs.filter(m => m.siege && !m.dead).length;
function spawnSiege(k) {
  const g = pick(SIEGE.gate),
    x = g[0] + rnd(-14, 14),
    y = g[1] + rnd(-14, 14),
    m = mkMob(k, x, y);
  m.siege = 1;
  m.hx = x;
  m.hy = y;
  MAPS.over.mobs.push(m);
  if (MAP === MAPS.over) mobs = MAP.mobs;
  if (pl && !pl.dead) engage(m);
  burst(x, y - 10, '#ff8a3d', 12, 70);
  return m;
}
function spawnWave(i) {
  SG.wave = i + 1;
  const L = SIEGE.waves[i],
    h = Math.ceil(L.length / 2);
  for (const k of L.slice(0, h)) spawnSiege(k);
  SG.q = L.slice(h);
  SG.qT = 4;
  banner(
    `Wave ${i + 1} of 3`,
    i === 0
      ? 'The Cinderbound come down the West Road.'
      : i === 1
        ? 'Torchers! Watch for thrown fire.'
        : 'The last of them. Hold!'
  );
  sfx('bell');
  qtDirty = 1;
}
function siegeTick(dt) {
  if (!SG.on) siegeCheck();
  if (!SG.on || !SG.q || cut || !pl || MAP !== MAPS.over) return;
  if (SG.q.length) {
    SG.qT -= dt;
    if (SG.qT <= 0) {
      for (const k of SG.q) spawnSiege(k);
      SG.q = [];
      qtDirty = 1;
    }
  }
  if (SG.phase === 'waves' && !SG.q.length && siegeAlive() <= (SG.wave ? 1 : 0)) {
    SG.waveT -= dt;
    if (SG.waveT <= 0) {
      SG.waveT = 5;
      if (SG.wave < SIEGE.waves.length) spawnWave(SG.wave);
      else if (!siegeAlive()) {
        SG.phase = 'herald';
        SG.herald = spawnSiege('herald');
        banner('Vael, the Cinder Herald', 'The one who leads them has come.');
        qtDirty = 1;
      }
    }
  }
  if (SG.phase === 'herald' && SG.herald && SG.herald.dead) {
    SG.phase = 'rescue';
    qtDirty = 1;
    if (SG.rescued < SIEGE.trapped.length)
      log('The herald is down. Get the last of the villagers out of the fire!', 'q');
  }
  if (SG.phase === 'rescue' && SG.rescued >= SIEGE.trapped.length && !siegeAlive()) endSiege();
  /* allies */
  for (const id of SIEGE.allies) {
    const n = MAPS.over.npcs.find(o => o.id === id);
    if (!n) continue;
    const t = MAPS.over.mobs
      .filter(m => m.siege && !m.dead && m.state === 'chase')
      .sort((a, b) => dist(a, n) - dist(b, n))[0];
    if (!t || dist(t, n) > 700) {
      n.ph = 0;
      continue;
    }
    const side = n.x < t.x ? -1 : 1;
    if (dist(n, t) > t.sz + 26) {
      const mv = step(n, t.x + side * (t.sz + 14), t.y + (id === 'hask' ? 10 : -10), 118, dt, 3);
      n.ph = mv ? (n.ph || 0) + dt * 12 : 0;
    } else {
      n.ph = 0;
      n.f = t.x > n.x ? 1 : -1;
    }
    n.atkT -= dt;
    if (n.atkT <= 0 && dist(n, t) < t.sz + 40) {
      n.atkT = 1.9;
      fx.push({ k: 'slash', x: t.x, y: t.y - 12 * (t.s || 1), f: n.f, t: 0, dur: 0.22 });
      dmgMob(t, pl.pow * 0.3 + 6, { proc: 1, col: '#ffe0a0' });
    }
  }
  SG.barkT -= dt;
  if (SG.barkT <= 0) {
    SG.barkT = rnd(14, 22);
    const B =
      SG.phase === 'waves'
        ? [
            'Hold the line!',
            'Watch the torchers, they throw fire!',
            'Hask, on your left!',
            'Get those villagers out!',
          ]
        : ['That one! Take him down!', 'Hearthmoor stands!'];
    log(`<b>Captain Ysolde yells:</b> ${pick(B)}`, 'yell');
  }
}
function startRescue(n) {
  if (!SG.on) return;
  if (pl.cast) {
    err('Already busy');
    return;
  }
  useAbility({
    id: 'rescue',
    n: 'Pulling them free',
    cast: 1.6,
    self: 1,
    cost: 0,
    off: 1,
    ic: 'heart',
    use: () => rescue(n),
  });
}
function rescue(n) {
  const M = MAPS.over,
    i = M.npcs.indexOf(n);
  if (i < 0) return;
  M.npcs.splice(i, 1);
  if (MAP === M) npcs = M.npcs;
  SG.rescued++;
  if (SG.fires[n.house]) SG.fires[n.house].on = 0;
  sfx('quest');
  ft(n, 'Thank you!', '#9dffa0');
  burst(n.x, n.y - 20, '#bfe8ff', 24, 90);
  log(
    `You pull ${n.n} out of the smoke. ${pick(['They stagger off toward the inn, coughing.', 'They hug you, hard, then run for the inn.', '"I owe you a drink," they wheeze, and run.'])} (${SG.rescued}/${SIEGE.trapped.length})`,
    'q'
  );
  qtDirty = 1;
  if (SG.phase === 'rescue' && SG.rescued >= SIEGE.trapped.length && !siegeAlive()) endSiege();
}
function siegeKill(m) {
  qtDirty = 1;
}
/* Act 2 closes and the Watch lever the rockslide off the West Road */
function openWestRoad() {
  pl.fl.act2end = 1;
  closeAct(2);
  if (MAP.id === 'over') villageRefresh();
}
function endSiege() {
  const M = MAPS.over;
  SG.on = false;
  pl.fl.siege = 1;
  for (const n of M.npcs) {
    n.sgHide = 0;
    if (n.ally) {
      n.x = n.hx;
      n.y = n.hy;
      n.ally = 0;
      n.ph = 0;
    }
  }
  M.npcs = M.npcs.filter(n => n.k !== 'trapped');
  villageRefresh(); /* the Watch rebuild the gate in stone and post more guards */
  for (const m of M.mobs) if (m.siege) m.gone = 1;
  M.mobs = M.mobs.filter(m => !m.gone);
  if (MAP === M) {
    npcs = M.npcs;
    mobs = M.mobs;
  }
  const g = Math.round(150 + PLV() * 10);
  pl.gold += g;
  give(gear(PLV() + 1, lootCap()));
  give(stack('Greater Healing Draught', 3));
  gainXP(Math.round(1200 + PLV() * 80));
  log(
    `<b>Hearthmoor is safe.</b> The village gathers ${g} gold for you, and Brannoc presses a piece of his best work into your hands.`,
    'q'
  );
  sfx('lvl');
  qtDirty = 1;
  save();
  qev('obj', 'siege');
  playCut('siegeEnd', () => {
    banner('Hearthmoor stands', 'The Cinderbound are gone. For now.');
    log(
      'Elder Maren walks up from the old well, lantern in hand, not a hair singed. "I was keeping the light," she says. "Someone has to. Bring me what you carried home, hero."',
      'say'
    );
    later(4, () => {
      log(
        '<b>Captain Ysolde:</b> "They came over the rockslide on the West Road, and their trail runs straight back up into the hills. The marks on their gear are the hill folk\'s. Somebody up there sent them, and I mean to know who."',
        'say'
      );
      /* a save from before the siege moved: the act was already handed in, so it closes here */
      if (pl.fl.act2 && !pl.fl.act2end) openWestRoad();
      save();
    });
  });
}
/* fires, smoke and a red sky while the town burns */
function drawSiege(c) {
  if (!SG.on || !SG.fires || MAP !== MAPS.over) return;
  for (const f of SG.fires) {
    if (!f.on) continue;
    const x = f.x,
      y = f.y - 60;
    glow(c, x, y, 70, '255,120,40', 0.35 + 0.1 * Math.sin(T * 7 + x));
    for (let i = 0; i < 5; i++) {
      const fx_ = x - 34 + i * 17,
        h = 16 + Math.sin(T * 11 + i * 1.7 + x) * 7;
      poly(c, [fx_ - 7, y + 6, fx_, y - h, fx_ + 7, y + 6], i % 2 ? '#ffcf5a' : '#ff6a2a');
    }
    if (SET.motion && Math.random() < 0.35)
      parts.push({
        x: x + rnd(-30, 30),
        y: y - 10,
        vx: rnd(-8, 8),
        vy: rnd(-50, -30),
        life: rnd(1.2, 2),
        t: 0,
        col: pick(['rgba(60,50,50,.55)', 'rgba(90,80,80,.45)', '#ff8a3d']),
        sz: rnd(3, 6),
      });
  }
}
function drawSiegeSky(c, sx, sy) {
  if (!SG.on || !SG.fires || MAP !== MAPS.over) return;
  c.fillStyle = 'rgba(150,40,10,.16)';
  c.fillRect(0, 0, cw, ch);
  for (const f of SG.fires)
    if (f.on) lightAdd((f.x - cam.x) * sc + sx, (f.y - 60 - cam.y) * sc + sy, 130 * sc, '255,130,50', 0.22);
}
function siegeQT() {
  if (!SG.on) return '';
  const n = SIEGE.trapped.length;
  return `<b>Hearthmoor is under attack!</b>${SG.phase === 'waves' ? `<p>Hold the West Road: wave ${Math.max(1, SG.wave)} of 3</p>` : SG.phase === 'herald' ? '<p>Defeat Vael, the Cinder Herald</p>' : '<p class="ok">The herald has fallen</p>'}<p${SG.rescued >= n ? ' class="ok"' : ''}>Villagers rescued: ${SG.rescued}/${n}</p>`;
}
/* cutscenes */
const flames = (c, x, y, s, t) => {
  glow(c, x, y, 60 * s, '255,120,40', 0.5);
  for (let i = 0; i < 5; i++) {
    const fx_ = x - 30 * s + i * 15 * s,
      h = (18 + Math.sin(t * 9 + i * 1.7 + x) * 8) * s;
    poly(c, [fx_ - 7 * s, y, fx_, y - h, fx_ + 7 * s, y], i % 2 ? '#ffcf5a' : '#ff6a2a');
  }
};
