/* ---------- Curios: cosmetics, pets and novelties, and the travelling peddler. ---------- */
const chroma = col =>
  pl && pl.mods && pl.mods.chroma ? (pl.look && pl.look.tint) || `hsl(${(T * 90) % 360},85%,65%)` : col;
/* novelty abilities from the peddler */
let sheep = null,
  gp = { dx: 0, dy: 0 },
  gpPrev = [];
function useNov() {
  if (!pl || pl.dead) return;
  const id = pl.nov;
  if (!id) {
    err('No novelty ability. Find the traveling peddler.');
    return;
  }
  const C = CURIOS[id],
    k = 'nov_' + id;
  if ((pl.cds[k] || 0) > 0) {
    err('Not ready yet');
    return;
  }
  if (id === 'bubble') {
    pl.bubble = 4;
    pl.auto = false;
    sfx('pop');
    ft(pl, 'Bloop!', '#bfe8ff');
  } else if (id === 'confetti') {
    sfx('pop');
    confetti(pl.x, pl.y - 24, 60);
    aoe(pl.x, pl.y, 115, m => {
      if (!m.d.dummy) {
        stun(m, 1.5);
        m.dance = T + 1.5;
        ft(m, '♪', '#ffd86b');
      }
    });
  } else if (id === 'sheep') {
    sheep = { x: pl.x + pl.f * 30, y: pl.y + 6, t: 15, k: 'sheep', s: 1, sz: 10, r: 10, f: pl.f, ph: 0 };
    if (!walk(sheep.x, sheep.y)) {
      sheep.x = pl.x;
      sheep.y = pl.y + 4;
    }
    sfx('baa');
    ft(sheep, 'Baa.', '#fff');
    const m = mobs
      .filter(q => !q.dead && !q.elite && !q.d.dummy && dist(q, pl) < 260)
      .sort((a, b) => dist(a, pl) - dist(b, pl))[0];
    if (m) {
      m.taunt = T + 12;
      engage(m);
      ft(m, '?!', '#ffd86b');
    }
  } else if (id === 'gulls') {
    let t = pl.target;
    if (!t || t.dead || t.npc || t.node) t = nearest(pl, 320);
    if (!t) {
      err('No enemy nearby');
      return;
    }
    pl.target = t;
    for (let i = 0; i < 5; i++) {
      const tt = t;
      fx.push({ k: 'gull', x: tt.x, y: tt.y, t: -i * 0.15, dur: 0.7, sx: rnd(-1, 1) });
      later(0.45 + i * 0.15, () => {
        if (!tt.dead) {
          sfx('click');
          dmgMob(tt, pl.pow * 0.16, { proc: 1, col: '#f4f0e6' });
        }
      });
    }
    sfx('bell');
  }
  pl.cds[k] = C.cd;
}
function sheepHit(m) {
  if (!sheep) return;
  if (Math.random() < 0.4) {
    ft(sheep, 'Baa!', '#fff');
    sfx('baa');
  }
}
/* traveling peddler: sometimes appears in the Saltglass Reach or the Skyreach Isles */
const PED_LANDS = ['sea', 'sky'];
function peddlerRoll(id) {
  for (const M of PED_LANDS.map(k => MAPS[k])) M.npcs = M.npcs.filter(n => n.id !== 'peddler');
  if (!pl || !PED_LANDS.includes(id)) return;
  const left = Object.keys(CURIOS).filter(k => !pl.curios.includes(k) && !CURIOS[k].secret);
  if (Math.random() > 0.35 || !left.length) return;
  const M = MAPS[id],
    isl = M.pedIsl ? M.pedIsl.map(i => M.isl.e[i]) : M.isl.e.slice(1, -1);
  let x = 0,
    y = 0;
  for (let i = 0; i < 60; i++) {
    const e = pick(isl);
    x = e[0] + rnd(-0.6, 0.6) * e[2];
    y = e[1] + rnd(-0.5, 0.5) * e[3];
    if (
      walkIn(M, x, y) &&
      walkIn(M, x, y + 14) &&
      !M.npcs.some(n => Math.hypot(n.x - x, n.y - y) < 60) &&
      !M.mobs.some(m => Math.hypot(m.hx - x, m.hy - y) < 170)
    )
      break;
  }
  const stock = [];
  const pool = [...left];
  while (stock.length < 4 && pool.length)
    stock.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  M.npcs.push(
    NPC({
      id: 'peddler',
      k: 'peddler',
      n: 'Pim the Peddler',
      title: 'Curios and oddities',
      x,
      y,
      f: -1,
      stock,
      left: 420,
    })
  );
  npcs = M.npcs;
  later(1.2, () => {
    sfx('bell');
    log(
      "Bells jingle somewhere on the isles. <b>Pim the traveling peddler</b> has set up shop nearby. Look for the gold dot on your map. Pim won't stay long.",
      'q'
    );
    banner('A peddler appears', 'Somewhere on these isles. Not for long.');
  });
}
function buyCurio(id) {
  const C = CURIOS[id];
  if (!C || pl.curios.includes(id)) return;
  if (pl.gold < C.price) {
    err('Not enough gold');
    return;
  }
  pl.gold -= C.price;
  pl.curios.push(id);
  sfx('coin');
  equipCurio(id, true);
  log(`You buy <b>${C.n}</b> from Pim.`, 'loot');
  renderDlg();
  save();
}
function equipCurio(id, on) {
  const C = CURIOS[id];
  if (!C) return;
  if (C.kind === 'look') {
    pl.look[C.slot] = on ? C.v : null;
  } else if (C.kind === 'mod') {
    pl.mods[id] = on ? 1 : 0;
  } else if (C.kind === 'nov') {
    pl.nov = on ? id : null;
    buildBar();
  }
  TE = null;
  if (!E.cur.hidden) renderCur();
}
function renderCur() {
  if (E.cur.hidden || !pl) return;
  let h = `<div class="sh"><h3>Curios</h3><button class="x" data-act="close" aria-label="Close">×</button></div>`;
  if (!pl.curios.length)
    h +=
      '<p class="say">You have no curios yet. Pim the traveling peddler sometimes sets up shop in the Saltglass Reach or the Skyreach Isles.</p>';
  const on = id => {
    const C = CURIOS[id];
    return C.kind === 'look' ? pl.look[C.slot] === C.v : C.kind === 'mod' ? !!pl.mods[id] : pl.nov === id;
  };
  for (const [kind, lab] of [
    ['look', 'Appearance'],
    ['mod', 'Ability charms'],
    ['nov', 'Novelty ability'],
  ]) {
    const own = pl.curios.filter(id => CURIOS[id].kind === kind);
    if (!own.length) continue;
    h +=
      `<div class="ph">${lab}</div><div class="list">` +
      own
        .map(
          id =>
            `<div class="li"><span><b>${CURIOS[id].n}</b><small>${CURIOS[id].d}</small></span><button class="btn sm ${on(id) ? '' : 'alt'}" data-cur="${id}">${on(id) ? 'On' : 'Off'}</button></div>`
        )
        .join('') +
      '</div>';
  }
  E.cur.innerHTML = h;
}
