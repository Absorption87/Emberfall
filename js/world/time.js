/* ---------- Time of day, weather and the sky; the per-frame world update (updSystems, updWorld). ---------- */
/* day and night, weather, timers */
let dayT = 150,
  WX = { k: null, t: 0, next: 90 };
const outdoors = () =>
  MAP && ['over', 'green', 'hills', 'south', 'sea', 'sky', 'road', 'capital'].includes(MAP.id);
const nightF = () => {
  if (!outdoors()) return 0;
  const p = (dayT % 600) / 600;
  return p < 0.45 ? 0 : p < 0.55 ? (p - 0.45) / 0.1 : p < 0.88 ? 1 : p < 0.98 ? 1 - (p - 0.88) / 0.1 : 0;
};
function updSystems(dt) {
  dayT += dt;
  musicTick(dt);
  if (!pl) return;
  siegeTick(dt);
  bossWatch(dt);
  buffTick(dt);
  emit('tick', dt);
  achT -= dt;
  if (achT <= 0) {
    achT = 1;
    checkAch();
  }
  pl.bubble = Math.max(0, (pl.bubble || 0) - dt);
  if (pl.target && pl.target.d && pl.target.d.dummy) tut('target');
  if (sheep) {
    sheep.t -= dt;
    const d = dist(sheep, pl);
    if (d > 60) {
      step(sheep, pl.x - pl.f * 30, pl.y + 8, 140, dt, 4);
      sheep.ph += dt * 10;
    } else sheep.ph = 0;
    if (sheep.t <= 0) {
      burst(sheep.x, sheep.y - 10, '#fff', 14, 60);
      ft(sheep, 'Baa...', '#fff');
      sheep = null;
    }
  }
  if (pl.look && pl.look.pet) {
    const p = pl.pet || (pl.pet = { x: pl.x, y: pl.y });
    const tx = pl.x - pl.f * 24,
      ty =
        pl.y -
        (pl.look.pet === 'firefly' ||
        pl.look.pet === 'moth' ||
        pl.look.pet === 'wish' ||
        pl.look.pet === 'phoenix'
          ? 30
          : -2);
    p.x += (tx - p.x) * Math.min(1, dt * 3);
    p.y += (ty - p.y) * Math.min(1, dt * 3);
  }
  for (const n of npcs)
    if (n.id === 'peddler') {
      n.left -= dt;
      if (n.left <= 0) {
        npcs.splice(npcs.indexOf(n), 1);
        log('Pim the peddler packs up and wanders off, bells jingling.', 'cb');
        if (pl.talk === n) closePanels();
        break;
      }
    }
  if (outdoors()) {
    WX.next -= dt;
    if (WX.k) {
      WX.t -= dt;
      if (WX.t <= 0) {
        WX.k = null;
        WX.next = rnd(90, 200);
      }
    } else if (WX.next <= 0) {
      const z = zoneAt(pl.x).n,
        opt =
          MAP.id === 'sea'
            ? ['rain', 'fog']
            : MAP.id === 'road' || MAP.id === 'capital'
              ? ['snow', 'fog', 'rain'] // the cold coast
              : MAP.id === 'sky'
                ? ['gale', 'snow']
                : z === 'Ashen Hollow' || z === "Grimmaw's Barrow"
                  ? ['ashfall']
                  : ['rain'];
      WX = { k: Math.random() < 0.55 ? pick(opt) : null, t: rnd(60, 120), next: rnd(90, 200) };
      if (WX.k)
        log(
          {
            rain: 'Rain begins to fall.',
            fog: 'A sea fog rolls in.',
            gale: 'The wind picks up.',
            snow: 'Snow drifts down from a clear sky.',
            ashfall: 'Ash begins to fall like grey snow.',
          }[WX.k],
          'cb'
        );
    }
  } else WX.k = null;
}
let wxp = [];
function drawSky(c, sx, sy) {
  const n = MAP.dark ? 0.9 : nightF();
  if (n > 0) {
    if (!MAP.dark) {
      c.fillStyle = `rgba(10,16,48,${0.5 * n})`;
      c.fillRect(0, 0, cw, ch);
    }
    for (const [x, y, r] of MAP.lights || [])
      lightAdd((x - cam.x) * sc + sx, (y - cam.y) * sc + sy, r * sc, '255,190,110', 0.32 * n);
    if (pl) {
      lightAdd((pl.x - cam.x) * sc + sx, (pl.y - 30 - cam.y) * sc + sy, 90 * sc, '255,220,170', 0.16 * n);
      if (pl.look && pl.look.pet === 'firefly' && pl.pet)
        lightAdd(
          (pl.pet.x - cam.x) * sc + sx,
          (pl.pet.y - cam.y) * sc + sy,
          70 * sc,
          '230,255,140',
          0.35 * n
        );
    }
  }
  drawSiegeSky(c, sx, sy);
  drawWeather(c);
}
/* rain, fog, gales, snow and ash: drawn in screen space, so the 3D view uses it too */
function drawWeather(c) {
  if (!WX.k) return;
  const lite = !SET.motion;
  if (WX.k === 'fog') {
    const g = c.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, 'rgba(220,230,235,.32)');
    g.addColorStop(1, 'rgba(220,230,235,.12)');
    c.fillStyle = g;
    c.fillRect(0, 0, cw, ch);
    return;
  }
  const want = lite ? 30 : WX.k === 'rain' ? 140 : 80;
  while (wxp.length < want) wxp.push({ x: Math.random() * cw, y: Math.random() * ch, v: rnd(0.7, 1.3) });
  wxp.length = want;
  if (WX.k === 'rain') {
    c.fillStyle = 'rgba(30,40,60,.12)';
    c.fillRect(0, 0, cw, ch);
    c.strokeStyle = 'rgba(190,210,240,.45)';
    c.lineWidth = 1.2;
    c.beginPath();
    for (const p of wxp) {
      p.x -= 2 * p.v;
      p.y += 14 * p.v;
      if (p.y > ch) {
        p.y = -10;
        p.x = Math.random() * (cw + 100);
      }
      c.moveTo(p.x, p.y);
      c.lineTo(p.x - 3, p.y + 12);
    }
    c.stroke();
  } else if (WX.k === 'gale') {
    c.strokeStyle = 'rgba(255,255,255,.4)';
    c.lineWidth = 1.5;
    c.beginPath();
    for (const p of wxp) {
      p.x += 16 * p.v;
      if (p.x > cw) {
        p.x = -40;
        p.y = Math.random() * ch;
      }
      c.moveTo(p.x, p.y);
      c.lineTo(p.x - 36 * p.v, p.y);
    }
    c.stroke();
  } else {
    const col = WX.k === 'snow' ? 'rgba(255,255,255,.85)' : 'rgba(170,165,175,.8)';
    c.fillStyle = col;
    for (const p of wxp) {
      p.y += 1.6 * p.v;
      p.x += Math.sin(T * 2 + p.v * 9) * 0.6;
      if (p.y > ch) {
        p.y = -6;
        p.x = Math.random() * cw;
      }
      c.fillRect(p.x, p.y, 2.4, 2.4);
    }
  }
}
/* each frame, after the systems: clear away despawned creatures, regrow gathering nodes, let villagers wander */
function updWorld(dt) {
  if (mobs.some(m => m.gone)) {
    MAP.mobs = mobs = mobs.filter(m => !m.gone);
    if (pl && pl.target && pl.target.gone) pl.target = null;
  }
  for (const n of nodes)
    if (n.dead) {
      n.resp -= dt;
      if (n.resp <= 0) n.dead = 0;
    }
  for (const n of npcs)
    if (n.wander) {
      n.wt = (n.wt || rnd(1, 4)) - dt;
      if (n.wt <= 0) {
        n.wt = rnd(2, 6);
        n.tx = n.wander[0] + rnd(-n.wander[2], n.wander[2]);
        n.ty = n.wander[1] + rnd(-n.wander[2] * 0.6, n.wander[2] * 0.6);
      }
      if (n.tx != null && !(pl && pl.talk === n)) {
        const mv = step(n, n.tx, n.ty, n.k === 'chicken' ? 40 : 30, dt, 3);
        n.ph = mv ? (n.ph || 0) + dt * 10 : 0;
        if (!mv) n.tx = null;
      }
    }
}
