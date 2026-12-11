/* ---------- Ambience: the moving life and weather of each region, drawn in world space over the land and its people.
   Creatures (butterflies, fireflies, falling leaves, bird flocks, crows, wisps, bats, drips, leaping fish, feathers,
   shooting stars, motes) live near the camera only and are forgotten when it moves on. Atmosphere (sun shafts, cloud
   shadows, fog, glints on the sea, heat haze, aurora) is a handful of large soft shapes. Nothing here touches the game.
   With "reduce motion" on (SET.motion off), none of it is drawn. ---------- */
const AMBC = {
  village: { c: { fly: 5, ff: 6, bird: 1 }, a: ['shafts', 'clouds'] },
  thorn: { c: { fly: 8, ff: 18, leaf: 7, bird: 1 }, a: ['shafts', 'clouds'] },
  ash: { c: { crow: 3, wisp: 1 }, a: ['fog'] },
  barrow: { c: { wisp: 7, crow: 2 }, a: ['fog'] },
  deep: { c: { bat: 3, drip: 7 }, a: ['fog'] },
  sea: { c: { jump: 3, bird: 1 }, a: ['glints', 'clouds'] },
  sky: { c: { bird: 2, fly: 4, feather: 6 }, a: ['shafts', 'clouds'] },
  cinder: { c: { mote: 6 }, a: ['haze'] },
  star: { c: { shoot: 1, mote: 12 }, a: ['aurora'] },
};
let AMBS = { key: '', cr: [], at: {}, last: 0, flockT: 0 };
/* soft round sprites, one per colour, so fog and glows don't build a gradient every frame */
const SOFT = new Map();
function softImg(rgb) {
  let c = SOFT.get(rgb);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'),
    r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, `rgba(${rgb},1)`);
  r.addColorStop(0.5, `rgba(${rgb},.45)`);
  r.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  SOFT.set(rgb, c);
  return c;
}
function soft(c, x, y, rx, ry, rgb, a) {
  if (a <= 0.003) return;
  c.globalAlpha = Math.min(1, a);
  c.drawImage(softImg(rgb), x - rx, y - ry, rx * 2, ry * 2);
  c.globalAlpha = 1;
}
function ambKey(vw, vh) {
  if (!MAP) return '';
  if (MAP.id === 'over') {
    const n = zoneAt(cam.x + vw / 2, cam.y + vh / 2).n;
    return n === 'Hearthmoor' || n === 'The Hill-Foot'
      ? 'village'
      : n === 'Thornwood' || n === 'The Northwood' || n === 'The Greywood'
        ? 'thorn'
        : n === 'Ashen Hollow'
          ? 'ash'
          : 'barrow';
  }
  /* the acts' own maps: the Greenmarch's woods, the open hills, the ash */
  if (MAP.id === 'green') return 'thorn';
  if (MAP.id === 'hills') return 'village';
  if (MAP.id === 'south') return 'ash';
  return AMBC[MAP.id] ? MAP.id : '';
}
/* a critter of kind k somewhere in (or just outside) the view */
function ambSpawn(k, vw, vh) {
  const x0 = cam.x,
    y0 = cam.y,
    o = { k, t: 0, ph: Math.random() * 6.28, v: Math.random() };
  const inView = () => [x0 + Math.random() * vw, y0 + Math.random() * vh];
  if (k === 'leaf' || k === 'feather') [o.x, o.y] = [x0 + Math.random() * vw, y0 - 20];
  else if (k === 'snow')
    [o.x, o.y] = [x0 + Math.random() * vw, y0 + (AMBS.cr.length < 10 ? Math.random() * vh : -10)];
  else if (k === 'jump') {
    for (let i = 0; i < 20; i++) {
      [o.x, o.y] = inView();
      if (!walk(o.x, o.y) && !walk(o.x, o.y + 30)) break;
    }
    o.dur = 0.9;
    o.dir = Math.random() < 0.5 ? -1 : 1;
  } else if (k === 'drip' || k === 'wisp') {
    for (let i = 0; i < 20; i++) {
      [o.x, o.y] = inView();
      if (walk(o.x, o.y)) break;
    }
    o.dur = k === 'drip' ? 1.2 + Math.random() * 1.6 : 9 + Math.random() * 6;
  } else if (k === 'shoot') {
    o.x = x0 + Math.random() * vw;
    o.y = y0 + Math.random() * vh * 0.5;
    o.dx = (Math.random() < 0.5 ? -1 : 1) * rnd(380, 560);
    o.dy = rnd(140, 240);
    o.dur = 0.9;
  } else if (k === 'bat') {
    o.dir = Math.random() < 0.5 ? -1 : 1;
    o.x = o.dir > 0 ? x0 - 30 : x0 + vw + 30;
    o.y = y0 + Math.random() * vh;
    o.dur = (vw + 60) / 220;
  } else if (k === 'crow') {
    o.cx = x0 + vw * rnd(0.25, 0.75);
    o.cy = y0 + vh * rnd(0.2, 0.6);
    o.r = rnd(60, 130);
  } else [o.x, o.y] = inView();
  if (k === 'fly') o.col = pick(['#f4e58a', '#f0a0b8', '#ffffff', '#8ab0f0', '#ffb070']);
  if (k === 'leaf') o.col = pick(['#c9a040', '#a8642a', '#6a9a3a', '#d8b050']);
  if (k === 'mote')
    o.col = MAP.id === 'cinder' ? '255,170,70' : pick(['180,210,255', '255,230,170', '210,180,255']);
  return o;
}
/* bird flocks cross the view now and then */
function ambFlock(vw, vh) {
  const dir = Math.random() < 0.5 ? -1 : 1,
    n = 3 + Math.floor(Math.random() * 3),
    y = cam.y + vh * rnd(0.15, 0.7),
    x = dir > 0 ? cam.x - 60 : cam.x + vw + 60,
    white = MAP.id === 'sky' || MAP.id === 'sea';
  for (let i = 0; i < n; i++)
    AMBS.cr.push({
      k: 'bird',
      x: x - dir * (i * 26),
      y: y + (i % 2 ? 1 : -1) * i * 12,
      dir,
      t: 0,
      ph: i,
      dur: (vw + 260) / 140,
      white,
    });
}
function drawAmbience(c, vw, vh) {
  if (!MAP || !SET.motion || cut) return;
  const now = performance.now() / 1000,
    dt = Math.min(0.05, now - (AMBS.last || now));
  AMBS.last = now;
  const key = ambKey(vw, vh);
  if (key !== AMBS.key) AMBS = { key, cr: [], at: {}, last: now, flockT: 4 };
  const C = AMBC[key];
  if (!C) return;
  const nf = nightF(),
    day = 1 - nf;
  /* atmosphere first: it sits under the creatures */
  for (const a of C.a) ambAtmos(c, a, vw, vh, dt, day, nf);
  /* keep each kind topped up to its share for the time of day */
  const kinds = Object.entries(C.c);
  if ((key === 'village' || key === 'thorn') && festOn()) kinds.push(['snow', 50]);
  for (const [k, n0] of kinds) {
    if (k === 'bird') continue;
    const n = Math.round(k === 'fly' ? n0 * day : k === 'ff' ? n0 * nf : n0);
    let have = 0;
    for (const o of AMBS.cr) if (o.k === k) have++;
    if (have < n && Math.random() < (k === 'shoot' ? 0.01 : k === 'bat' ? 0.02 : k === 'snow' ? 0.8 : 0.2))
      AMBS.cr.push(ambSpawn(k, vw, vh));
  }
  if (C.c.bird && day > 0.4) {
    AMBS.flockT -= dt;
    if (AMBS.flockT <= 0) {
      ambFlock(vw, vh);
      AMBS.flockT = rnd(10, 22) / C.c.bird;
    }
  }
  const out = [];
  for (const o of AMBS.cr) {
    o.t += dt;
    if (ambStep(c, o, dt, vw, vh, day, nf)) out.push(o);
  }
  AMBS.cr = out;
}
/* move and draw one creature; false when it's done */
function ambStep(c, o, dt, vw, vh, day, nf) {
  const far = (x, y, m = 220) => x < cam.x - m || x > cam.x + vw + m || y < cam.y - m || y > cam.y + vh + m;
  const k = o.k;
  if (k === 'fly') {
    if (!o.tx || Math.hypot(o.tx - o.x, o.ty - o.y) < 10)
      [o.tx, o.ty] = [o.x + rnd(-120, 120), o.y + rnd(-80, 80)];
    const a = Math.atan2(o.ty - o.y, o.tx - o.x);
    o.x += Math.cos(a) * 30 * dt;
    o.y += Math.sin(a) * 30 * dt + Math.sin(o.t * 7 + o.ph) * 0.6;
    const f = Math.abs(Math.sin(o.t * 16 + o.ph)),
      y = o.y - 18;
    ell(c, o.x - 2.5 * f, y, 3 * f + 0.5, 2.4, o.col);
    ell(c, o.x + 2.5 * f, y, 3 * f + 0.5, 2.4, o.col);
    line(c, o.x, y - 2, o.x, y + 2, '#2a1a10', 1);
    return !far(o.x, o.y) && o.t < 30 && day > 0.2;
  }
  if (k === 'ff') {
    o.x += Math.sin(o.t * 0.7 + o.ph) * 12 * dt;
    o.y += Math.cos(o.t * 0.5 + o.ph) * 9 * dt;
    const a = (0.5 + 0.5 * Math.sin(o.t * 2.2 + o.ph)) * nf;
    soft(c, o.x, o.y - 16, 10, 10, '220,255,120', a * 0.55);
    circ(c, o.x, o.y - 16, 1.3, `rgba(240,255,170,${a})`);
    return !far(o.x, o.y) && o.t < 40 && nf > 0.1;
  }
  if (k === 'snow') {
    o.y += (22 + o.v * 26) * dt;
    o.x += Math.sin(o.t * 1.2 + o.ph) * 14 * dt;
    circ(c, o.x, o.y, 1.2 + o.v * 1.4, 'rgba(255,255,255,.9)');
    return o.y < cam.y + vh + 20;
  }
  if (k === 'leaf' || k === 'feather') {
    o.y += (k === 'leaf' ? 34 : 18) * dt;
    o.x += Math.sin(o.t * 1.6 + o.ph) * 22 * dt + (k === 'feather' ? 6 * dt : 0);
    c.save();
    c.translate(o.x, o.y);
    c.rotate(Math.sin(o.t * 2 + o.ph) * 0.8);
    if (k === 'leaf') ell(c, 0, 0, 4, 2, o.col);
    else {
      line(c, -5, 0, 5, 0, 'rgba(244,240,248,.9)', 2.6);
      line(c, -5, 0, 5, 0, 'rgba(160,160,190,.8)', 0.7);
    }
    c.restore();
    return o.y < cam.y + vh + 30;
  }
  if (k === 'bird') {
    o.x += o.dir * 140 * dt;
    o.y += Math.sin(o.t * 1.3 + o.ph) * 6 * dt;
    const w = Math.sin(o.t * 9 + o.ph) * 5,
      col = o.white ? 'rgba(250,250,255,.95)' : 'rgba(30,26,34,.85)';
    /* its shadow far below on the ground */
    soft(c, o.x + 50, o.y + 150, 8, 3, '0,0,0', 0.18);
    c.strokeStyle = col;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(o.x - 9, o.y - w);
    c.quadraticCurveTo(o.x - 4, o.y - 5, o.x, o.y);
    c.quadraticCurveTo(o.x + 4, o.y - 5, o.x + 9, o.y - w);
    c.stroke();
    return o.t < o.dur;
  }
  if (k === 'crow') {
    const a = o.t * 0.6 + o.ph,
      x = o.cx + Math.cos(a) * o.r,
      y = o.cy + Math.sin(a) * o.r * 0.45,
      w = Math.sin(o.t * 7 + o.ph) * 4;
    c.strokeStyle = 'rgba(16,12,20,.9)';
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(x - 8, y - w);
    c.quadraticCurveTo(x - 3, y - 4, x, y);
    c.quadraticCurveTo(x + 3, y - 4, x + 8, y - w);
    c.stroke();
    return !far(o.cx, o.cy, 400) && o.t < 40;
  }
  if (k === 'wisp') {
    o.x += Math.sin(o.t * 0.4 + o.ph) * 14 * dt;
    o.y += Math.cos(o.t * 0.3 + o.ph) * 8 * dt;
    const a = Math.sin((o.t / o.dur) * Math.PI) * (0.6 + 0.4 * Math.sin(o.t * 3 + o.ph)),
      y = o.y - 24 + Math.sin(o.t * 1.5) * 5;
    soft(c, o.x, y, 18, 18, '120,255,210', a * 0.5);
    circ(c, o.x, y, 2.2, `rgba(210,255,240,${a})`);
    return o.t < o.dur;
  }
  if (k === 'bat') {
    o.x += o.dir * 220 * dt;
    const y = o.y + Math.sin(o.t * 9 + o.ph) * 14 + Math.sin(o.t * 2.3) * 30,
      w = Math.sin(o.t * 22) * 5;
    poly(
      c,
      [o.x - 9, y - w, o.x - 3, y - 2, o.x, y + 2, o.x + 3, y - 2, o.x + 9, y - w, o.x, y - 3],
      'rgba(20,14,18,.95)'
    );
    return o.t < o.dur;
  }
  if (k === 'drip') {
    const p = o.t / o.dur;
    if (p < 0.7) {
      const q = p / 0.7;
      circ(c, o.x, o.y - 70 + 70 * q * q, 1.6, 'rgba(170,230,255,.85)');
    } else {
      const q = (p - 0.7) / 0.3;
      c.strokeStyle = `rgba(170,230,255,${0.6 * (1 - q)})`;
      c.lineWidth = 1.2;
      c.beginPath();
      c.ellipse(o.x, o.y, 3 + q * 12, 1 + q * 4, 0, 0, 6.3);
      c.stroke();
    }
    return p < 1;
  }
  if (k === 'jump') {
    const p = o.t / o.dur;
    if (p < 1) {
      const x = o.x + o.dir * 40 * p,
        y = o.y - Math.sin(p * Math.PI) * 34;
      c.save();
      c.translate(x, y);
      c.rotate(o.dir * (p - 0.5) * 2.2);
      ell(c, 0, 0, 7, 2.6, '#c8dde8');
      poly(c, [-o.dir * 6, 0, -o.dir * 10, -3, -o.dir * 10, 3], '#a8c0d0');
      c.restore();
    }
    for (const [sx, t0] of [
      [o.x, 0],
      [o.x + o.dir * 40, 1],
    ]) {
      const q = (p - t0) / 0.6;
      if (q < 0 || q > 1) continue;
      c.strokeStyle = `rgba(220,245,255,${0.7 * (1 - q)})`;
      c.lineWidth = 1.5;
      c.beginPath();
      c.ellipse(sx, o.y, 4 + q * 16, 1.5 + q * 5, 0, 0, 6.3);
      c.stroke();
    }
    return p < 1.6;
  }
  if (k === 'shoot') {
    const p = o.t / o.dur,
      x = o.x + o.dx * p,
      y = o.y + o.dy * p,
      tx = x - o.dx * 0.25,
      ty = y - o.dy * 0.25,
      g = c.createLinearGradient(tx, ty, x, y);
    g.addColorStop(0, 'rgba(200,220,255,0)');
    g.addColorStop(1, `rgba(240,245,255,${0.9 * (1 - p)})`);
    c.strokeStyle = g;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(tx, ty);
    c.lineTo(x, y);
    c.stroke();
    soft(c, x, y, 8, 8, '220,235,255', 0.7 * (1 - p));
    return p < 1;
  }
  if (k === 'mote') {
    o.y -= 12 * dt;
    o.x += Math.sin(o.t + o.ph) * 8 * dt;
    const a = Math.sin(Math.min(1, o.t / 8) * Math.PI) * 0.8;
    soft(c, o.x, o.y, 7, 7, o.col, a * 0.5);
    circ(c, o.x, o.y, 1.1, `rgba(${o.col},${a})`);
    return o.t < 8;
  }
  return false;
}
/* the big soft shapes */
function ambAtmos(c, a, vw, vh, dt, day, nf) {
  const S = AMBS.at;
  if (a === 'shafts') {
    if (day < 0.05) return;
    S.sh = S.sh || [0.1, 0.35, 0.6, 0.85].map(f => ({ f, w: rnd(40, 90), ph: Math.random() * 6 }));
    for (const b of S.sh) {
      b.ph += dt * 0.1;
      const x = cam.x + vw * b.f + Math.sin(b.ph) * 40,
        al = (0.05 + 0.03 * Math.sin(b.ph * 1.7)) * day,
        g = c.createLinearGradient(0, cam.y, 0, cam.y + vh);
      g.addColorStop(0, `rgba(255,245,200,${al})`);
      g.addColorStop(1, 'rgba(255,245,200,0)');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x, cam.y);
      c.lineTo(x + b.w, cam.y);
      c.lineTo(x + b.w - vh * 0.45, cam.y + vh);
      c.lineTo(x - vh * 0.45, cam.y + vh);
      c.fill();
    }
  } else if (a === 'clouds') {
    S.cl = S.cl || [0, 1, 2].map(i => ({ x: cam.x + rnd(0, vw), y: cam.y + rnd(0, vh), r: rnd(180, 300) }));
    for (const q of S.cl) {
      q.x += 14 * dt;
      if (q.x - q.r > cam.x + vw) [q.x, q.y] = [cam.x - q.r, cam.y + rnd(0, vh)];
      if (q.x + q.r < cam.x - 400 || q.y < cam.y - 600 || q.y > cam.y + vh + 600)
        [q.x, q.y] = [cam.x + rnd(0, vw), cam.y + rnd(0, vh)];
      soft(c, q.x, q.y, q.r, q.r * 0.6, '20,30,40', 0.14 * (0.4 + 0.6 * day));
    }
  } else if (a === 'fog') {
    const rgb = MAP.id === 'deep' ? '120,140,150' : '200,195,210',
      base = MAP.id === 'deep' ? 0.1 : 0.2;
    S.fg =
      S.fg ||
      Array.from({ length: 7 }, () => ({
        x: cam.x + rnd(-100, vw + 100),
        y: cam.y + rnd(-60, vh + 60),
        r: rnd(160, 300),
        ph: Math.random() * 6,
      }));
    for (const q of S.fg) {
      q.x += 10 * dt;
      q.ph += dt * 0.3;
      if (q.x - q.r > cam.x + vw || q.x + q.r < cam.x - 300 || q.y < cam.y - 400 || q.y > cam.y + vh + 400)
        [q.x, q.y] = [
          q.x - q.r > cam.x + vw ? cam.x - q.r : cam.x + rnd(-100, vw + 100),
          cam.y + rnd(-60, vh + 60),
        ];
      soft(c, q.x, q.y, q.r, q.r * 0.45, rgb, base * (0.7 + 0.3 * Math.sin(q.ph)));
    }
  } else if (a === 'glints') {
    if (day < 0.1) return;
    S.gl = S.gl || [];
    while (S.gl.length < 26) {
      const x = cam.x + rnd(0, vw),
        y = cam.y + rnd(0, vh);
      S.gl.push({ x, y, t: 0, d: rnd(0.8, 1.8), ok: !walk(x, y) });
    }
    S.gl = S.gl.filter(g => {
      g.t += dt;
      if (g.ok) {
        const al = Math.sin((g.t / g.d) * Math.PI) * day;
        line(c, g.x - 4, g.y, g.x + 4, g.y, `rgba(255,255,255,${al * 0.8})`, 1.4);
        line(c, g.x, g.y - 2, g.x, g.y + 2, `rgba(255,255,255,${al * 0.5})`, 1);
      }
      return (
        g.t < g.d && !(g.x < cam.x - 50 || g.x > cam.x + vw + 50 || g.y < cam.y - 50 || g.y > cam.y + vh + 50)
      );
    });
  } else if (a === 'haze') {
    /* rising heat: faint wavering bands and a slow pulse of orange */
    S.hz = (S.hz || 0) + dt;
    c.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const y = cam.y + vh - ((S.hz * 18 + i * vh * 0.22) % (vh + 60)),
        al = 0.05 + 0.02 * Math.sin(S.hz + i);
      c.strokeStyle = `rgba(255,200,140,${al})`;
      c.beginPath();
      for (let x = 0; x <= vw + 40; x += 40) {
        const yy = y + Math.sin(x * 0.02 + S.hz * 2 + i) * 6;
        x ? c.lineTo(cam.x + x, yy) : c.moveTo(cam.x + x, yy);
      }
      c.stroke();
    }
    c.fillStyle = `rgba(255,120,40,${0.03 + 0.02 * Math.sin(S.hz * 0.8)})`;
    c.fillRect(cam.x, cam.y, vw, vh);
  } else if (a === 'aurora') {
    S.au = (S.au || 0) + dt;
    for (const [i, rgb] of [
      [0, '120,255,200'],
      [1, '170,130,255'],
      [2, '120,180,255'],
    ]) {
      const g = c.createLinearGradient(0, cam.y, 0, cam.y + vh * 0.45);
      g.addColorStop(0, `rgba(${rgb},0)`);
      g.addColorStop(0.5, `rgba(${rgb},${0.07 + 0.03 * Math.sin(S.au * 0.7 + i)})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g;
      c.beginPath();
      const top = cam.y + vh * (0.05 + i * 0.06);
      c.moveTo(cam.x, top);
      for (let x = 0; x <= vw; x += 30)
        c.lineTo(cam.x + x, top + Math.sin(x * 0.006 + S.au * 0.4 + i * 2) * 40);
      for (let x = vw; x >= 0; x -= 30)
        c.lineTo(cam.x + x, top + vh * 0.3 + Math.sin(x * 0.008 + S.au * 0.5 + i) * 50);
      c.fill();
    }
  }
}
