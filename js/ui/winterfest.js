/* ---------- Winterfest: Hearthmoor's midwinter festival, from the 1st of December to Twelfth Night (the 6th of
   January) by the player's own calendar. Settings > Festivals can turn it on all year or off.
   While it's on: snow on the village and its roofs, a lit tree in the square, strings of lights between the lamps,
   snowmen, snowfall; Mother Holly with a gift round (six gifts to six villagers) and a shop of festive finery and
   furniture paid in Frostbells; and the snowball gang's game. Kept in pl.home: bells (Frostbells) and
   wf = {y, gifts, given, done} for this year's gift round. ---------- */
const WF_TREE = [520, 800];
function festOn() {
  const m = SET.fest || 'auto';
  if (m === 'on') return true;
  if (m === 'off') return false;
  const d = new Date();
  return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
}
const festYear = () => {
  const d = new Date();
  return d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear();
};
/* who can get a gift: villagers who are always in Hearthmoor */
const WF_FOLK = ['brannoc', 'wren', 'pell', 'ysolde', 'tam', 'hollis', 'fen', 'ada', 'jory', 'marla', 'odda', 'corin', 'hask', 'pip', 'bram', 'fenwick', 'sella', 'hilde', 'mags'];
const WF_THANKS = {
  brannoc: 'A new apron! Fireproof, too. Well, fire-resistant. Well, it says so on the label.',
  wren: 'Seeds from the far south! I’ll have these up by spring. Thank you, truly.',
  pell: 'For me? At my age, every gift is a surprise. So is every morning.',
  ysolde: 'Wool socks. Practical. I approve. Don’t tell the Watch I smiled.',
  tam: 'A wooden sword! Now I can be a hero too! Watch out, boars!',
  hollis: 'New strings! Gather round, everyone, I feel a song coming on.',
  fen: 'Oh, you dear thing. Come here and let me pinch your cheek.',
  ada: 'Ribbons! Every colour! I’m going to wear them all at once.',
  jory: 'Honey cakes. I won’t share them. I might share one.',
  marla: 'A new kettle for the Kettle! It’s perfect. It’s so shiny.',
  odda: 'A ledger with a gold clasp. You know the way to a banker’s heart.',
  corin: 'Carrots for the ponies, and an apple for me. You’re a kind soul.',
  hask: 'A whetstone. Of course. Thank you, recruit. ...It’s a good whetstone.',
  pip: 'Is it a puppy? It’s not a puppy. It’s mittens! I love mittens!',
  bram: 'Pipe tobacco from the coast. Now that is a proper midwinter.',
  fenwick: 'Dried snowdrops! The rarest of remedies. Or the prettiest. One of those.',
  sella: 'Velvet! Midnight blue! Oh, I know exactly what this will be.',
  hilde: 'Polish for the good blades. You noticed they were dull? Brannoc didn’t.',
  mags: 'A fine chisel. A very fine chisel. I may cry. I won’t. I might.',
};
const wfData = () => {
  const h = homeData();
  h.bells = h.bells || 0;
  if (!h.wf || h.wf.y !== festYear()) h.wf = { y: festYear(), gifts: null, given: [], done: 0 };
  return h.wf;
};
/* the festival's people, only while it's on (showOK 'fest') */
MAPS.over.npcs.push(
  NPC({ id: 'holly', k: 'folk', n: 'Mother Holly', title: 'Winterfest', x: 600, y: 826, f: -1, show: 'fest', pal: P('#2f6a3a', '#e8c0a0', '#e8e8e8', { robe: 1, hat: 'kerchief', ap: '#c0302a' }) }),
  NPC({ id: 'snowkids', k: 'folk', n: 'The Snowball Gang', title: 'Snowball fight!', x: 440, y: 822, f: 1, show: 'fest', game: 'snow', pal: P('#3a5a8a', '#f0c8a0', '#c06030', { hat: 'cap', sc: 0.8 }) })
);
Object.assign(SAY, {
  holly: () =>
    'Happy Winterfest, dear! The longest night is the best night for lights and kindness. I have gifts that want delivering, and finery that wants wearing.',
  snowkids: () => 'Snowball fight! You’re it! Hit us before we duck. Not the grown-ups, they get cross.',
});
Object.assign(GAME_OF, { snowkids: 'snow' });
/* finery and furniture from Mother Holly, paid in Frostbells */
Object.assign(CURIOS, {
  hat_wintercap: { n: 'Winterfest Cap', kind: 'look', slot: 'hat', v: 'wintercap', price: 0, bell: 20, d: 'Red wool with a white trim and a bobble. The warmest hat in Hearthmoor.', secret: 1 },
  hat_antlers: { n: 'Festive Antlers', kind: 'look', slot: 'hat', v: 'antlers', price: 0, bell: 35, d: 'Felt antlers with little bells on. Given to whoever finishes the gift round.', secret: 1 },
  dye_frost: { n: 'Frost Dye', kind: 'look', slot: 'tint', v: '#bfe6ff', price: 0, bell: 15, d: 'The pale blue of a frozen pond at dawn.', secret: 1 },
  dye_holly: { n: 'Holly Dye', kind: 'look', slot: 'tint', v: '#2f7a3a', price: 0, bell: 15, d: 'Deep evergreen, with a berry-red heart.', secret: 1 },
  trail_snow: { n: 'Snowflake Trail', kind: 'look', slot: 'trail', v: 'snow', price: 0, bell: 25, d: 'Snowflakes drift down wherever you walk.', secret: 1 },
});
FURN.light.o.festive = ['Winterfest lights', 0, 0, 20];
FURN.hang.o.wreath = ['Holly wreath', 0, 0, 15];
function wfDlg(n) {
  if (!pl || !festOn()) return '';
  const W = wfData(),
    h = homeData(),
    card = (t, b) => `<div class="qcard"><b class="cz">${t}</b>${b}</div>`,
    bells = `<p class="rw">You have <b style="color:#bfe6ff">${h.bells} Frostbell${h.bells === 1 ? '' : 's'}</b>.</p>`;
  if (n.id === 'holly') {
    let g;
    if (!W.gifts) g = '<p class="rw">Six gifts for six villagers. Each one brings you 3 Frostbells, and Holly has something special for whoever delivers them all.</p><button class="btn" data-x="wf_take">Take the gifts</button>';
    else if (W.done) g = '<p class="rw">All delivered this year. Hearthmoor thanks you.</p>';
    else {
      const left = W.gifts.filter(id => !W.given.includes(id));
      g =
        '<div class="list">' +
        W.gifts.map(id => `<div class="li"><span>${npcName(id)}</span><span class="rw">${W.given.includes(id) ? 'Delivered' : 'Not yet'}</span></div>`).join('') +
        '</div>' +
        (left.length ? '' : '<button class="btn" data-x="wf_done">Tell Holly they’re all delivered</button>');
    }
    const fine = Object.keys(CURIOS).filter(k => CURIOS[k].bell);
    let shop =
      '<div class="list">' +
      fine
        .map(k => {
          const C = CURIOS[k],
            own = pl.curios.includes(k);
          return `<div class="li"><span><b>${C.n}</b><small>${C.d}</small></span>${own ? '<span class="rw">Owned</span>' : `<button class="btn sm" data-x="wf_buy" data-c="${k}" ${h.bells < C.bell ? 'disabled' : ''}>${C.bell} bells</button>`}</div>`;
        })
        .join('');
    for (const [slot, S2] of Object.entries(FURN))
      for (const [id, p] of Object.entries(S2.o)) {
        if (!p[3]) continue;
        const own = h.have.includes(slot + ':' + id);
        shop += `<div class="li"><span><b>${p[0]}</b><small>For your house: ${S2.n}</small></span>${own ? '<span class="rw">Owned</span>' : `<button class="btn sm" data-x="wf_furn" data-s="${slot}" data-o="${id}" ${h.bells < p[3] || !h.own ? 'disabled' : ''}>${p[3]} bells</button>`}</div>`;
      }
    return card('The gift round', g) + card('Winterfest finery', bells + shop + '</div><p class="rw">Frostbells come from the gift round and the snowball gang. They keep from year to year.</p>');
  }
  if (W.gifts && W.gifts.includes(n.id) && !W.given.includes(n.id))
    return card('Winterfest', `<p class="rw">You have a gift from Mother Holly for ${n.n}.</p><button class="btn" data-x="wf_give">Give the gift</button>`);
  if (n.id === 'snowkids') return bells;
  return '';
}
SYS_ACT.wf_take = () => {
  const W = wfData();
  if (W.gifts) return;
  S = 3100 + W.y;
  const pool = [...WF_FOLK];
  W.gifts = [];
  while (W.gifts.length < 6) W.gifts.push(pool.splice(Math.floor(R() * pool.length), 1)[0]);
  log(`Mother Holly hands you six gifts: for ${W.gifts.map(npcName).join(', ')}.`, 'q');
  sfx('quest');
  save();
  renderDlg();
};
SYS_ACT.wf_give = () => {
  const W = wfData(),
    n = pl.talk;
  if (!n || !W.gifts || !W.gifts.includes(n.id) || W.given.includes(n.id)) return;
  W.given.push(n.id);
  homeData().bells += 3;
  sfx('coin');
  burst(n.x, n.y - 30, '#bfe6ff', 18, 90);
  log(`<b>${n.n}:</b> “${WF_THANKS[n.id] || 'For me? Thank you, and a happy Winterfest!'}” <span style="color:#bfe6ff">+3 Frostbells</span> (${W.given.length}/6)`, 'q');
  if (W.given.length === 6) log('That’s every gift. Go and tell Mother Holly.', 'q');
  save();
  renderDlg();
};
SYS_ACT.wf_done = () => {
  const W = wfData(),
    h = homeData();
  if (!W.gifts || W.done || W.given.length < 6) return;
  W.done = 1;
  h.bells += 10;
  sfx('ach');
  banner('Winterfest', 'Every gift delivered');
  if (!pl.curios.includes('hat_antlers')) {
    pl.curios.push('hat_antlers');
    equipCurio('hat_antlers', true);
    log('Mother Holly pops a pair of <b>Festive Antlers</b> on your head, and 10 Frostbells in your hand.', 'loot');
  } else log('Mother Holly gives you 10 Frostbells and a very warm hug.', 'loot');
  save();
  renderDlg();
};
SYS_ACT.wf_buy = d => {
  const h = homeData(),
    C = CURIOS[d.c];
  if (!C || !C.bell || pl.curios.includes(d.c) || h.bells < C.bell) return;
  h.bells -= C.bell;
  pl.curios.push(d.c);
  equipCurio(d.c, true);
  sfx('coin');
  log(`You buy <b>${C.n}</b> for ${C.bell} Frostbells.`, 'loot');
  save();
  renderDlg();
};
SYS_ACT.wf_furn = d => {
  const h = homeData(),
    p = FURN[d.s] && FURN[d.s].o[d.o],
    key = d.s + ':' + d.o;
  if (!p || !p[3] || !h.own || h.have.includes(key) || h.bells < p[3]) return;
  h.bells -= p[3];
  h.have.push(key);
  h.deco[d.s] = d.o;
  homeRepaint();
  sfx('coin');
  log(`<b>${p[0]}</b> will be up in your house when you get home.`, 'loot');
  save();
  renderDlg();
};

/* ---------- the village dressed for midwinter (called from js/world/lands/over.js while festOn()) ---------- */
function prepWinter(M) {
  M.sol.c.push([WF_TREE[0], WF_TREE[1] - 4, 24]);
  for (const [x, y] of WF_SNOWMEN) M.sol.c.push([x, y - 3, 10]);
  M.lights.push([WF_TREE[0], WF_TREE[1] - 60, 170]);
}
const WF_SNOWMEN = [
  [300, 1000],
  [700, 1060],
  [180, 760],
];
function paintWinterGround(w, M) {
  S = 6100;
  /* a frost over the whole village and soft drifts on the grass, painted apart and then cleared off the
     streets and lanes (where feet and carts keep them to slush), so the street plan still reads in the snow */
  const c = document.createElement('canvas');
  c.width = VX;
  c.height = (M.fh || M.h);
  const s = c.getContext('2d');
  s.fillStyle = 'rgba(244,248,255,.16)';
  s.fillRect(0, 0, VX, (M.fh || M.h));
  for (let i = 0; i < 3200; i++) {
    const x = R() * VX,
      y = R() * (M.fh || M.h),
      r = rs(8, 26);
    ell(s, x, y, r, r * 0.5, `rgba(250,252,255,${rs(0.06, 0.15)})`);
  }
  for (let i = 0; i < 2500; i++) circ(s, R() * VX, R() * (M.fh || M.h), rs(0.8, 1.8), 'rgba(255,255,255,.65)');
  s.globalCompositeOperation = 'destination-out';
  s.strokeStyle = s.fillStyle = 'rgba(0,0,0,.8)';
  villageWalks(s, 0.9);
  w.drawImage(c, 0, 0);
}
function paintWinterProps(w, M) {
  S = 6200;
  /* snow on every roof, with icicles at the eaves */
  const items = [...HOUSES.map(h => h.o), ...Object.entries(VB).filter(([k]) => k !== 'home' || (pl && pl.home && pl.home.own)).map(e => e[1])];
  for (const b of items) {
    const top = b.y - b.h,
      RL = b.x - b.w / 2 - 10,
      RW = b.w + 20;
    if (b.roof === 'flat') {
      rrect(w, RL + 4, top - 12, RW - 8, 7, 3, '#f8fbff');
      continue;
    }
    const rise = Math.round(30 + b.w * 0.14),
      k = 0.45,
      yb = top - rise + rise * k,
      xl = RL + 18 * (1 - k),
      xr = RL + RW - 18 * (1 - k);
    const pts = [RL + 18, top - rise - 3, RL + RW - 18, top - rise - 3, xr + 2, yb];
    for (let x = xr; x > xl; x -= 9) pts.push(x, yb + (Math.sin(x * 0.7) * 2.5 + 2.5));
    pts.push(xl - 2, yb);
    poly(w, pts, '#f8fbff');
    poly(w, [b.x, top - rise - 3, RL + RW - 18, top - rise - 3, xr + 2, yb, b.x, yb + 3], 'rgba(180,200,230,.35)');
    for (let x = RL + 6; x < RL + RW - 6; x += rs(9, 16)) poly(w, [x - 2, top + 2, x + 2, top + 2, x, top + 2 + rs(5, 11)], 'rgba(220,240,255,.9)');
  }
  /* strings of lights between neighbouring lamps, where no building is in the way */
  const cols = ['#ff5a4a', '#f2c14e', '#5ac06a', '#4aa0e0', '#ffffff'],
    blocked = (ax, ay, bx, by) => {
      for (let t = 0.1; t < 1; t += 0.1) {
        const x = ax + (bx - ax) * t,
          y = ay - 40 + (by - ay) * t;
        if (items.some(b => x > b.x - b.w / 2 - 14 && x < b.x + b.w / 2 + 14 && y > b.y - b.h - 70 && y < b.y + 6)) return true;
      }
      return false;
    };
  for (let i = 0; i < TOWN_LIGHTS.length; i++)
    for (let j = i + 1; j < TOWN_LIGHTS.length; j++) {
      const [ax, ay] = TOWN_LIGHTS[i],
        [bx, by] = TOWN_LIGHTS[j],
        d = Math.hypot(ax - bx, ay - by);
      if (d > 280 || d < 80 || blocked(ax, ay, bx, by)) continue;
      const sag = d * 0.12;
      w.strokeStyle = 'rgba(40,30,20,.6)';
      w.lineWidth = 1;
      w.beginPath();
      w.moveTo(ax, ay - 40);
      w.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 - 40 + sag * 2, bx, by - 40);
      w.stroke();
      for (let t = 0.06, c = 0; t < 1; t += 18 / d, c++) {
        const x = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * ((ax + bx) / 2) + t * t * bx,
          y = (1 - t) * (1 - t) * (ay - 40) + 2 * (1 - t) * t * ((ay + by) / 2 - 40 + sag * 2) + t * t * (by - 40);
        circ(w, x, y + 2, 2.2, cols[c % cols.length]);
        glow(w, x, y + 2, 6, '255,230,180', 0.25);
      }
    }
  /* snowmen */
  for (const [x, y] of WF_SNOWMEN) {
    ell(w, x + 6, y + 2, 16, 5, 'rgba(0,0,0,.2)');
    circ(w, x, y - 10, 13, '#f8fbff');
    circ(w, x, y - 30, 10, '#f8fbff');
    circ(w, x, y - 45, 7.5, '#f8fbff');
    circ(w, x - 2.5, y - 47, 1.2, '#2a2420');
    circ(w, x + 2.5, y - 47, 1.2, '#2a2420');
    poly(w, [x, y - 45, x + 8, y - 44, x, y - 43], '#e8803a');
    for (const dy of [-34, -28, -22]) circ(w, x, y + dy, 1.4, '#2a2420');
    rrect(w, x - 8, y - 40, 16, 4, 2, '#c0302a');
    line(w, x + 9, y - 30, x + 20, y - 40, '#5a3d24', 2);
    line(w, x - 9, y - 30, x - 20, y - 38, '#5a3d24', 2);
    rrect(w, x - 6, y - 58, 12, 8, 1, '#2a2228');
    rrect(w, x - 9, y - 51, 18, 3, 1, '#2a2228');
  }
  /* the Winterfest tree */
  const [tx, ty] = WF_TREE;
  ell(w, tx + 14, ty + 4, 44, 12, 'rgba(0,0,0,.3)');
  rrect(w, tx - 6, ty - 18, 12, 20, 2, '#5a3d24');
  rrect(w, tx - 16, ty - 6, 32, 10, 2, '#8a2a2a');
  for (let i = 0; i < 5; i++) {
    const yy = ty - 14 - i * 26,
      ww = 46 - i * 8;
    poly(w, [tx - ww, yy, tx, yy - 42, tx + ww, yy], i % 2 ? '#2a6a3a' : '#2f7a3f');
    poly(w, [tx - ww, yy, tx - ww * 0.4, yy - 6, tx + ww * 0.3, yy - 3, tx + ww, yy, tx + ww * 0.7, yy + 3, tx - ww * 0.5, yy + 4], 'rgba(248,251,255,.85)');
  }
  for (let i = 0; i < 34; i++) {
    const f = R(),
      yy = ty - 18 - f * 120,
      half = 44 * (1 - f * 0.85);
    const x = tx + rs(-half, half);
    circ(w, x, yy, R() < 0.5 ? 3 : 2.2, cols[i % cols.length]);
  }
  for (let i = 0; i < 18; i++) glow(w, tx + rs(-36, 36), ty - 20 - R() * 110, 12, '255,220,150', 0.3);
  const sy = ty - 152;
  const star = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5,
      r = i % 2 ? 5 : 12;
    star.push(tx + Math.cos(a) * r, sy + Math.sin(a) * r);
  }
  poly(w, star, '#ffe08a');
  glow(w, tx, sy, 36, '255,230,150', 0.7);
  /* presents under the tree */
  for (const [dx, c, s] of [
    [-30, '#c0302a', 12],
    [24, '#2f6a9a', 10],
    [-14, '#e8c040', 9],
    [34, '#6a3a8a', 8],
  ]) {
    rrect(w, tx + dx - s / 2, ty + 2 - s, s, s, 1, c);
    line(w, tx + dx, ty + 2 - s, tx + dx, ty + 2, '#f8fbff', 2);
    line(w, tx + dx - s / 2, ty + 2 - s / 2, tx + dx + s / 2, ty + 2 - s / 2, '#f8fbff', 2);
  }
}

/* ---------- the snowball gang's game: hit the kids when they pop up from their forts (not the grown-ups) ---------- */
const SNOW_HOLES = [
  [50, 80],
  [140, 70],
  [230, 80],
  [60, 160],
  [140, 150],
  [220, 160],
];
function snowStart() {
  Object.assign(MG, { pops: [], next: 0.6, score: 0, miss: 0, left: 30, splats: [] });
}
function snowTick(dt) {
  MG.left -= dt;
  MG.next -= dt;
  const speed = 1 + (30 - MG.left) / 30;
  if (MG.next <= 0 && MG.left > 0.8) {
    const free = SNOW_HOLES.map((_, i) => i).filter(i => !MG.pops.some(p => p.i === i));
    if (free.length) MG.pops.push({ i: pick(free), t: 0, dur: rnd(0.75, 1.1) / speed, adult: Math.random() < 0.18, hit: 0 });
    MG.next = rnd(0.35, 0.75) / speed;
  }
  for (const p of MG.pops) p.t += dt;
  MG.pops = MG.pops.filter(p => p.t < p.dur && !(p.hit && p.t > p.hitT + 0.35));
  for (const s of MG.splats) s.t += dt;
  MG.splats = MG.splats.filter(s => s.t < 0.5);
  if (MG.left <= 0) snowEnd();
}
function snowEnd() {
  MG.ph = 'done';
  const b = Math.min(12, Math.floor(MG.score / 3));
  homeData().bells += b;
  MG.msg = `${MG.score} hit${MG.score === 1 ? '' : 's'}${MG.miss ? `, ${MG.miss} grown-up${MG.miss === 1 ? '' : 's'} hit by mistake` : ''}. ${b ? `The gang pays up: ${b} Frostbell${b === 1 ? '' : 's'}.` : '"Again! Again!"'}`;
  if (b) sfx('quest');
  save();
  mgRender();
}
function snowHit(x, y) {
  if (!MG || MG.k !== 'snow' || MG.ph === 'done') return;
  MG.splats.push({ x, y, t: 0 });
  for (const p of MG.pops) {
    if (p.hit) continue;
    const [hx, hy] = SNOW_HOLES[p.i],
      up = Math.min(1, p.t / 0.15, (p.dur - p.t) / 0.15);
    if (up > 0.4 && Math.hypot(x - hx, y - (hy - 20)) < 20) {
      p.hit = 1;
      p.hitT = p.t;
      if (p.adult) {
        MG.score = Math.max(0, MG.score - 2);
        MG.miss++;
        sfx('hurt');
      } else {
        MG.score++;
        sfx('hit');
      }
      return;
    }
  }
}
function snowDraw(c) {
  c.fillStyle = '#dfeaf4';
  c.fillRect(0, 0, 280, 200);
  for (let i = 0; i < 40; i++) circ(c, (i * 73) % 280, (i * 41) % 200, 1.5, 'rgba(255,255,255,.9)');
  for (const p of MG.pops) {
    const [hx, hy] = SNOW_HOLES[p.i],
      up = Math.max(0, Math.min(1, p.t / 0.15, (p.dur - p.t) / 0.15)),
      y = hy - 6 - 18 * up;
    if (p.adult) {
      circ(c, hx, y - 4, 11, '#e8c0a0');
      rrect(c, hx - 11, y - 18, 22, 7, 3, '#5a4a3a');
      circ(c, hx - 4, y - 5, 1.5, '#2a2420');
      circ(c, hx + 4, y - 5, 1.5, '#2a2420');
      line(c, hx - 4, y + 2, hx + 4, y + 2, '#7a3a2a', 1.5);
    } else {
      circ(c, hx, y, 9, '#f0c8a0');
      ell(c, hx, y - 7, 10, 5, ['#c0302a', '#2f6a9a', '#3a8a5a', '#e8c040', '#8a3a8a', '#c06030'][p.i]);
      circ(c, hx - 3, y, 1.4, '#2a2420');
      circ(c, hx + 3, y, 1.4, '#2a2420');
      if (p.hit) circ(c, hx + 2, y + 1, 6, 'rgba(255,255,255,.95)');
    }
  }
  for (const [hx, hy] of SNOW_HOLES) {
    /* the snow fort in front of each hole */
    ell(c, hx, hy, 30, 12, '#f8fbff');
    ell(c, hx, hy - 4, 26, 9, '#ffffff');
    line(c, hx - 24, hy + 2, hx + 24, hy + 2, 'rgba(150,170,200,.5)', 1.5);
  }
  for (const s of MG.splats) {
    c.globalAlpha = 1 - s.t / 0.5;
    for (let i = 0; i < 6; i++) circ(c, s.x + Math.cos(i) * (4 + s.t * 20), s.y + Math.sin(i) * (4 + s.t * 20), 2.5, '#ffffff');
    c.globalAlpha = 1;
  }
  c.font = '700 14px "Alegreya Sans",sans-serif';
  c.fillStyle = '#2a3a5a';
  c.textAlign = 'left';
  c.fillText(`Hits: ${MG.score}`, 8, 18);
  c.textAlign = 'right';
  c.fillText(`${Math.max(0, Math.ceil(MG.left))} s`, 272, 18);
}
