/* ---------- Land rules: tides, darkness and light wells, heat, dream phases, gusts; land tools and secret caches; gliding. ---------- */
const RU = {
  tide: 'low',
  tideT: 60,
  tideWarn: 0,
  gust: null,
  gustT: 16,
  wake: 22,
  dream: false,
  riseT: 8,
  dkT: 0,
  dark: 0, // seconds spent in the dark without a break: the longer, the harder the dark bites
  hotT: 0,
  fadeT: 0,
};
const TIDE_LEN = { low: 60, high: 40 },
  PHASE_LEN = { wake: 22, dream: 14 };
const UNDEAD = new Set(['ghoul', 'skel', 'risen', 'boss', 'wraith']),
  DREAMERS = new Set(['starling', 'weaver', 'comet', 'oracle', 'heart']),
  WAKERS = new Set(['shardsen', 'stalker', 'seraph', 'colossus']);
const cap = s => (s ? s[0].toUpperCase() + s.slice(1) : '');
const bsum = k => Object.values((pl && pl.buffs) || {}).reduce((a, b) => a + ((b && b[k]) || 0), 0);
const lampReady = (n, cd) => !n.used || T - n.used > cd;
/* lost in the dark in Glimmerdeep: no natural healing, slower feet, and the bite grows */
const inDark = () => !!(MAP && MAP.id === 'deep' && pl && pl.light != null && pl.light <= 0);
function useLamp(n) {
  n.used = T;
  pl.light = 100;
  ring(n.x, n.y, 60, '#9fe8ff');
  ft(pl, 'Light restored', '#9fe8ff');
  log('You fill your lamp from the glimmer lamp. It dims behind you.', 'cb');
}
function useSpring(n) {
  n.used = T;
  pl.heat = 0;
  ring(n.x, n.y, 60, '#9fe8ff');
  burst(pl.x, pl.y - 20, '#dff6ff', 14, 60);
  log('You plunge your hands into the frost spring. It hisses and starts to refreeze.', 'cb');
}
const hasTool = t => !!(pl && pl.fl['tool_' + t]);
const ruleEl = document.createElement('div');
ruleEl.id = 'rule';
ruleEl.hidden = true;
document.getElementById('hud').appendChild(ruleEl);
let ruleHTML = '';
function setRule(h) {
  if (h === ruleHTML) return;
  ruleHTML = h;
  ruleEl.hidden = !h;
  ruleEl.innerHTML = h;
}
const meter = (lab, v, col, note) =>
  `<b>${lab}</b><span class="rbar"><i style="width:${Math.round(clamp(v, 0, 100))}%;background:${col}"></i></span>${note ? `<small>${note}</small>` : ''}`;
const nightNow = () => nightF() > 0.45;
const ashZone = () => MAP.id === 'over' && /^(Ashen Hollow|Grimmaw's Barrow)$/.test(zoneAt(pl.x, pl.y).n); // not the Lost Hills' Barrow Downs
function spotNear(x, y, r0, r1) {
  for (let i = 0; i < 40; i++) {
    const a = Math.random() * 6.283,
      r = rnd(r0, r1),
      px = x + Math.cos(a) * r,
      py = y + Math.sin(a) * r * 0.75;
    if (walk(px, py) && walk(px + 10, py) && walk(px - 10, py)) return [px, py];
  }
  return null;
}
function nearestWalk(x, y) {
  if (walk(x, y)) return [x, y];
  for (let r = 8; r < 400; r += 8)
    for (let a = 0; a < 6.28; a += 0.4) {
      const px = x + Math.cos(a) * r,
        py = y + Math.sin(a) * r;
      if (walk(px, py)) return [px, py];
    }
  return [MAP.spawn[0], MAP.spawn[1]];
}
listen('tick', dt => rulesTick(dt));
function rulesTick(dt) {
  if (!pl || !MAP) return;
  /* tides keep running everywhere, so the Reach is never frozen in time */
  RU.tideT -= dt;
  if (RU.tide === 'low' && RU.tideT < 8 && !RU.tideWarn && MAP.id === 'sea') {
    RU.tideWarn = 1;
    log('The tide is turning. ' + cap(MAPS.sea.floodName) + ' and the sandbars will flood soon.', 'yell');
  }
  if (RU.tideT <= 0) setTide(RU.tide === 'low' ? 'high' : 'low');
  /* waking and dreaming */
  RU.wake -= dt;
  if (RU.wake <= 0) {
    RU.dream = !RU.dream;
    RU.wake = PHASE_LEN[RU.dream ? 'dream' : 'wake'];
    MAPS.star.dream = RU.dream;
    buildNav(MAPS.star);
    if (MAP.id === 'star')
      displace('The dream bridge fades under your feet, and you stumble back onto solid starlight.');
    if (MAP.id === 'star') {
      banner(
        RU.dream ? 'The Dreaming' : 'The Waking',
        RU.dream
          ? 'Starlings, weavers and comets grow solid. The Heart can be hurt.'
          : 'Sentinels, stalkers and seraphs grow solid.'
      );
      sfx('bell');
    }
  }
  if (pl.dead || cut) {
    setRule('');
    return;
  }
  const id = MAP.id;
  if (id === 'over') {
    if (ashZone()) {
      const n = nightNow();
      if (n) {
        RU.riseT -= dt;
        if (RU.riseT <= 0) {
          RU.riseT = rnd(9, 15);
          const alive = mobs.filter(m => m.k === 'risen' && !m.dead).length;
          if (alive < 3 && !SG.on) {
            const p = spotNear(pl.x, pl.y, 150, 220);
            if (p) {
              addTemp('risen', p[0], p[1]);
              burst(p[0], p[1], '#9a8a70', 16, 60);
              if (Math.random() < 0.4) log('The ground splits. Something climbs out.', 'yell');
            }
          }
        }
      }
      setRule(
        n
          ? '<b>Night in the Hollow</b><small>The dead rise, and undead hit 20% harder. The Hollow King too.</small>'
          : '<b>Day in the Hollow</b><small>The dead sleep. At night they rise, and hit harder.</small>'
      );
    } else setRule('');
    if (!nightNow())
      for (const m of mobs)
        if (m.k === 'risen' && !m.dead && !m.gone) {
          m.gone = 1;
          burst(m.x, m.y - 10, '#c9b48a', 12, 50);
        }
  } else if (id === 'deep') {
    if (pl.light == null) pl.light = 100;
    const tier = pl.y < 742 ? 0 : pl.y < 1462 ? 1 : 2;
    let gain = 0;
    for (const n of npcs)
      if (n.k === 'lightwell' && dist(pl, n) < 75 && lampReady(n, HAZ.lampCd)) {
        useLamp(n);
        break;
      }
    {
      const cp = MAP.camp;
      if (cp && Math.hypot(pl.x - cp[0], pl.y - cp[1]) < cp[2]) gain = 45;
    }
    if (gain) {
      const was = pl.light;
      pl.light = Math.min(100, pl.light + gain * dt);
      if (was < 60 && pl.light >= 60) ft(pl, 'Light restored', '#9fe8ff');
    } else
      pl.light = Math.max(
        0,
        pl.light -
          HAZ.drain[tier] * (hasTool('lantern') ? 0.5 : 1) * (1 - Math.min(0.7, bsum('lightRes'))) * dt
      );
    if (pl.light > 0) RU.dark = 0;
    if (pl.light <= 0) {
      /* the bite grows the longer you stay: from darkHurt of your health a second up to darkMax. Natural healing
         stops in the dark (see player.js) and you stumble (moveMul), so lingering is deadly */
      RU.dark += dt;
      pl.hp -= pl.maxhp * Math.min(HAZ.darkMax, HAZ.darkHurt + HAZ.darkRamp * RU.dark) * dt;
      pl.lc = T; // counts as a fight: no mounting, no resting
      RU.dkT -= dt;
      if (RU.dkT <= 0) {
        RU.dkT = 1.5;
        const st = 1 + Math.floor(RU.dark / 3);
        ft(pl, st > 1 ? `The dark bites ×${st}` : 'The dark bites', st > 2 ? '#ff6a5a' : '#9a9ab8');
        shake = Math.max(shake, 0.12 + 0.04 * Math.min(st, 5));
      }
      if (pl.hp <= 0) {
        pl.hp = 0;
        die();
      }
    }
    setRule(
      meter(
        'Light',
        pl.light,
        pl.light > 30 ? '#9fe8ff' : pl.light > 0 ? '#ffb050' : '#ff5a4a',
        pl.light <= 0
          ? 'The dark bites, harder every moment, and you cannot heal. Find a glimmer lamp!'
          : hasTool('lantern')
            ? 'Your glowlamp makes it last.'
            : 'Each glimmer lamp refills it once, then needs two minutes to glow again. Deeper is darker.'
      )
    );
  } else if (id === 'sea') {
    setRule(
      `<b>${RU.tide === 'low' ? 'Low tide' : 'High tide'}</b><small>${RU.tide === 'low' ? 'Sandbars cross the lagoon. They flood' : cap(MAPS.sea.floodName) + ' and the sandbars are under water. Low tide'} in ${Math.ceil(RU.tideT)}s.${hasTool('helm') ? ' Your diving helm lets you wade them anyway.' : ''}</small>`
    );
  } else if (id === 'sky') {
    RU.gustT -= dt;
    if (RU.gust) {
      RU.gust.t -= dt;
      const [dx, dy] = RU.gust.d,
        f = 90 * dt;
      if (!hasTool('glider') && !pl.glide) moveEnt(pl, dx * f, dy * f);
      for (const m of mobs)
        if (!m.dead && !m.elite && m.state !== 'idle') moveEnt(m, dx * f * 0.7, dy * f * 0.7);
      if (RU.gust.t <= 0) {
        RU.gust = null;
        RU.gustT = rnd(15, 21);
      }
    } else if (RU.gustT <= 0) {
      RU.gust = {
        t: 4,
        d: pick([
          [1, 0],
          [-1, 0],
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]),
      };
    }
    const ar = d => ({ '1,0': '→', '-1,0': '←', '0,1': '↓', '0,-1': '↑' })[d.join()];
    setRule(
      RU.gust
        ? `<b>Gust ${ar(RU.gust.d)}</b><small>${hasTool('glider') ? 'Your glider rides it out.' : 'It pushes you along. Brace near the middle of an isle.'}</small>`
        : RU.gustT < 2.5
          ? '<b>The wind is rising...</b>'
          : '<b>Skyreach winds</b><small>Gusts come every so often and push everyone around.</small>'
    );
  } else if (id === 'cinder') {
    if (pl.heat == null) pl.heat = 0;
    let cool = 0;
    const cp = MAP.camp;
    if (cp && Math.hypot(pl.x - cp[0], pl.y - cp[1]) < cp[2]) cool = 22;
    for (const n of npcs)
      if (n.k === 'spring' && dist(pl, n) < 75 && lampReady(n, HAZ.springCd)) {
        useSpring(n);
        break;
      } else if (n.mk === 'pillar' && dist(pl, n) < 60) cool = Math.max(cool, 12);
    const lava = MAP.isl.b.some(s => s[5] === 'crust' && segD(pl.x, pl.y, s) <= s[4] / 2);
    if (lava) {
      RU.lavaT = (RU.lavaT || 0) - dt;
      if (RU.lavaT <= 0) {
        RU.lavaT = 0.8;
        ft(pl, 'Searing!', '#ff8a3d');
      }
    }
    pl.heat = cool
      ? Math.max(0, pl.heat - cool * dt)
      : Math.min(
          100,
          pl.heat +
            HAZ.heat *
              (pl.inC ? 2 : 1) *
              (lava ? HAZ.crust : 1) *
              (hasTool('cloak') ? 0.5 : 1) *
              (1 - Math.min(0.7, bsum('heatRes'))) *
              dt
        );
    if (pl.heat >= 100) {
      pl.hp -= pl.maxhp * HAZ.hotHurt * dt;
      RU.hotT -= dt;
      if (RU.hotT <= 0) {
        RU.hotT = 2;
        ft(pl, 'Overheating', '#ff8a3d');
      }
      if (pl.hp <= 0) {
        pl.hp = 0;
        die();
      }
    }
    setRule(
      meter(
        'Heat',
        pl.heat,
        pl.heat < 60 ? '#ffb050' : pl.heat < 100 ? '#ff7a3d' : '#ff3a2a',
        pl.heat >= 100
          ? 'You burn, and deal 25% less damage. Cool off!'
          : hasTool('cloak')
            ? 'Your Salamander Cloak slows the heat. Lava crusts are safe for you.'
            : 'Frost springs cool you once, then need time to refreeze. The camp and Frost Tonics always work. Lava crusts scorch.'
      )
    );
  } else if (id === 'star') {
    setRule(
      `<b>${RU.dream ? 'Dreaming' : 'Waking'}</b><small>${RU.dream ? 'Starlings, weavers, comets and the Heart are solid, and the dream bridges to the Vault hold. You deal 15% more.' : 'Sentinels, stalkers, seraphs and the colossus are solid. The dream bridges are gone.'} Faded enemies take ${hasTool('glass') ? '50' : '80'}% less and deal half. Shifts in ${Math.ceil(RU.wake)}s.</small>`
    );
  } else setRule('');
}
function displace(msg) {
  if (!walk(pl.x, pl.y) && !pl.glide) {
    const p = nearestWalk(pl.x, pl.y);
    pl.x = p[0];
    pl.y = p[1];
    burst(pl.x, pl.y - 10, '#bfe8ff', 20, 80);
    log(msg, 'cb');
  }
  pl.path = null;
  if (pl.moveTo && !walk(pl.moveTo[0] ?? pl.moveTo.x, pl.moveTo[1] ?? pl.moveTo.y)) pl.moveTo = null;
  for (const m of mobs)
    if (!m.dead && !walk(m.x, m.y)) {
      const p = walk(m.hx, m.hy) ? [m.hx, m.hy] : nearestWalk(m.x, m.y);
      m.x = p[0];
      m.y = p[1];
      m.path = null;
    }
}
/* tools change where you can walk, so the maps they affect are re-measured when you get one */
function toolsSync() {
  if (!pl) return;
  for (const [id, k, t] of [
    ['sea', 'helm', 'helm'],
    ['cinder', 'cloak', 'cloak'],
  ]) {
    const M = MAPS[id],
      v = hasTool(t);
    if (!!M[k] !== v) {
      M[k] = v;
      buildNav(M);
    }
  }
}
function setTide(t) {
  RU.tide = t;
  RU.tideT = TIDE_LEN[t];
  RU.tideWarn = 0;
  const M = MAPS.sea;
  M.tide = t;
  buildNav(M);
  if (MAP.id !== 'sea') return;
  log(
    t === 'high'
      ? 'The tide rolls in. ' + cap(MAPS.sea.floodName) + ' and the sandbars are under water.'
      : 'The tide goes out. Sandbars rise out of the lagoon.',
    'yell'
  );
  banner(
    t === 'high' ? 'High tide' : 'Low tide',
    t === 'high'
      ? hasTool('helm')
        ? 'Your helm lets you wade the flooded paths.'
        : cap(MAPS.sea.floodName) + ' and the sandbars are flooded.'
      : 'Sandbars cross the lagoon.'
  );
  displace('The water sweeps you off your feet and dumps you on dry ground.');
}
/* damage changes from the land rules (and the boss mechanics in bossmech.js) */

/* land rules on damage dealt (called from dmgMod) */
function landDmgMod(m, a) {
  if (MAP.id === 'cinder' && pl.heat >= 100) a *= HAZ.hotPow;
  if (MAP.id === 'star') {
    const off = RU.dream ? WAKERS.has(m.k) : DREAMERS.has(m.k);
    if (off) {
      a *= hasTool('glass') ? 0.5 : 0.2;
      if (T - (m.fadeT || 0) > 1) {
        m.fadeT = T;
        ft(m, RU.dream ? 'Faded: it is waking' : 'Faded: it is dreaming', '#c9a6ff');
      }
    }
    if (RU.dream) a *= 1.15;
  }
  if (pl.fl.keptfire) a *= 1.05;
  a = mechDmg(m, a);
  return Math.max(m.mech && m.mech.wait ? 0 : 1, Math.round(a));
}
/* land rules on damage taken (called from hurtPl) */
function landHurtMod(a, src) {
  if (src && UNDEAD.has(src.k) && MAP.id === 'over' && nightNow()) a *= 1.2;
  if (src && MAP.id === 'star' && (RU.dream ? WAKERS.has(src.k) : DREAMERS.has(src.k))) a *= 0.5;
  return a;
}
/* tools, crevices, glide ledges and hidden caches */
function npcVis2(n) {
  if (n.k === 'crevice') return hasTool('lantern');
  if (n.k === 'dive') return hasTool('helm');
  if (n.k === 'rift') return hasTool('glass');
  if (n.k === 'cache') return !pl || !pl.fl[n.flag];
  if (n.k === 'mech') return n.mk === 'pillar' || !!bossOn(n.boss);
  if (n.id === 'wren' && MAP.id === 'over' && ESC && ESC.q === 'grove') return false;
  return null;
}
function useTool(n) {
  if (n.k === 'lightwell') {
    if (lampReady(n, HAZ.lampCd)) useLamp(n);
    else
      log(`This lamp is dim. It will glow again in ${Math.ceil(HAZ.lampCd - (T - n.used))} seconds.`, 'cb');
    return true;
  }
  if (n.k === 'spring') {
    if (lampReady(n, HAZ.springCd)) useSpring(n);
    else log(`The spring is still refreezing. ${Math.ceil(HAZ.springCd - (T - n.used))} seconds.`, 'cb');
    return true;
  }
  if (n.k === 'crevice') {
    sfx('pop');
    if (n.to === MAP.id) {
      pl.x = n.at[0];
      pl.y = n.at[1];
      pl.path = null;
      pl.moveTo = null;
      burst(pl.x, pl.y - 10, '#9fe8ff', 14, 60);
      log('You squeeze through the crevice. Your glowlamp shows the way.', 'cb');
    } else {
      log('You squeeze through the crevice, lamp first.', 'cb');
      travel(n.to);
    }
    return true;
  }
  if (n.k === 'ledge') {
    if (!hasTool('glider')) {
      log(
        MAP.id === 'sky'
          ? 'A glide ledge. The winds here could carry you, if you had something to glide on. Aerin might know.'
          : 'The wind up here is strong. With a glider, you could reach that far shore.',
        'cb'
      );
      err('You need a glider');
      return true;
    }
    startGlide(n);
    return true;
  }
  if (n.k === 'cache') {
    openCache(n);
    return true;
  }
  if (n.k === 'dive') {
    sfx('pop');
    burst(pl.x, pl.y - 10, '#bfe8ff', 24, 80);
    log('You pull the brass helm down tight and dive.', 'cb');
    travel(n.to);
    return true;
  }
  if (n.k === 'seal') {
    if (!hasTool('cloak')) {
      log(
        'A door of living fire, sealed by the Ashborn. Walking through would cook you. Something fireproof might help.',
        'cb'
      );
      err('You would burn');
      return true;
    }
    burst(pl.x, pl.y - 20, '#ff8a3d', 30, 90);
    log('You pull the Salamander Cloak tight and walk through the flames. They tickle.', 'cb');
    travel(n.to);
    return true;
  }
  if (n.k === 'rift') {
    burst(pl.x, pl.y - 20, '#c9a6ff', 30, 90);
    log('You step into the tear. The world folds like paper.', 'cb');
    travel(n.to);
    return true;
  }
  return false;
}
function openCache(n) {
  pl.fl[n.flag] = 1;
  sfx('coin');
  const g = Math.round(40 + PLV() * 6);
  pl.gold += g;
  burst(n.x, n.y - 10, '#ffd86b', 30, 100);
  log(`You find ${esc(n.n.toLowerCase())}: ${g} gold.`, 'loot');
  if (n.lore) log(n.lore, 'say');
  give(gear(Math.max(PLV(), 10), lootCap()));
  const C = CURIOS[n.curio];
  if (C && !pl.curios.includes(n.curio)) {
    pl.curios.push(n.curio);
    log(`Inside, wrapped in cloth: <b>${C.n}</b>. ${C.d} (Find it under Curios.)`, 'q');
    toast(`Secret curio: ${C.n}`, C.d);
  }
  const found = Object.keys(pl.fl).filter(k => k.startsWith('sec_')).length;
  log(`Secret places found: ${found} of ${SECRETS}.`, 'q');
  save();
}
const SECRETS = Object.values(MAPS).reduce((a, M) => a + M.npcs.filter(n => n.k === 'cache').length, 0);
function startGlide(n) {
  let x1,
    y1,
    to = n.to,
    at = n.at;
  if (to === MAP.id) {
    x1 = at[0];
    y1 = at[1];
  } else {
    x1 = n.x + (n.x > MAP.w / 2 ? 240 : -240);
    y1 = n.y + 60;
  }
  const d = Math.hypot(x1 - pl.x, y1 - pl.y);
  dismount();
  pl.path = null;
  pl.moveTo = null;
  pl.auto = false;
  pl.cast = null;
  pl.glide = { x0: pl.x, y0: pl.y, x1, y1, t: 0, dur: clamp(d / 420, 0.9, 2.6), to, at };
  sfx('cast');
  log('You leap from the ledge and the glider snaps open.', 'cb');
}
function glideTick(dt) {
  const g = pl.glide;
  g.t += dt;
  const p = Math.min(1, g.t / g.dur);
  pl.x = g.x0 + (g.x1 - g.x0) * p;
  pl.y = g.y0 + (g.y1 - g.y0) * p;
  pl.lift = Math.sin(Math.PI * p) * 70;
  if (Math.abs(g.x1 - g.x0) > 2) pl.f = g.x1 > g.x0 ? 1 : -1;
  if (Math.random() < 0.5)
    parts.push({
      x: pl.x + rnd(-14, 14),
      y: pl.y - pl.lift - 30,
      vx: rnd(-10, 10),
      vy: rnd(5, 20),
      life: 0.5,
      t: 0,
      col: 'rgba(255,255,255,.8)',
      sz: 3,
    });
  if (p >= 1) {
    pl.glide = null;
    pl.lift = 0;
    if (g.to !== MAP.id) {
      travel(g.to, g.at);
    } else {
      const q = nearestWalk(pl.x, pl.y);
      pl.x = q[0];
      pl.y = q[1];
    }
    burst(pl.x, pl.y, '#e8f4ff', 14, 60);
  }
}
function rulesLeave(id) {
  RU.gust = null;
  {
    const w = $('#warn');
    if (w && !w.hidden && !w.querySelector('[data-hc]')) w.hidden = true;
  }
  ESC_leave(id);
  toolsSync();
}
listen('travel', id => {
  if (pl) {
    if (id === 'deep' && pl.light == null) pl.light = 100;
    if (id !== 'cinder') pl.heat = 0;
    if (id === 'deep') pl.light = Math.max(pl.light, 60);
  }
});
/* Frost Tonic */

/* drawing: tides on the ground, wind and dreams over everything */
function drawRulesGround() {
  const c = ctx;
  if (MAP.id === 'sea') {
    const M = MAP;
    if (M.tide === 'high') {
      for (const s of M.isl.b)
        if (s[5] === 'low') {
          line(c, s[0], s[1], s[2], s[3], 'rgba(30,110,140,.92)', s[4] + 6);
          for (let k = 0; k < 5; k++) {
            const t = (k + 0.5) / 5,
              x = s[0] + (s[2] - s[0]) * t,
              y = s[1] + (s[3] - s[1]) * t + Math.sin(T * 2 + k) * 3;
            line(c, x - 8, y, x + 8, y, 'rgba(200,240,255,.5)', 2);
          }
        }
    } else
      for (const s of M.sand) {
        line(c, s[0], s[1] + 4, s[2], s[3] + 4, 'rgba(60,50,30,.35)', s[4] + 4);
        line(c, s[0], s[1], s[2], s[3], '#c9b48a', s[4]);
        line(c, s[0], s[1] - 4, s[2], s[3] - 4, '#e2cfa2', s[4] * 0.55);
        for (let k = 0; k < 10; k++) {
          const t = (k + 0.5) / 10;
          circ(
            c,
            s[0] + (s[2] - s[0]) * t + (((k * 37) % 14) - 7),
            s[1] + (s[3] - s[1]) * t + (((k * 53) % 20) - 10),
            1.6,
            '#a8946a'
          );
        }
      }
  }
  if (MAP.id === 'star')
    for (const s of MAP.isl.b)
      if (s[5] === 'dream') {
        c.save();
        if (RU.dream) {
          line(c, s[0], s[1], s[2], s[3], 'rgba(200,170,255,.35)', s[4] + 12);
          line(c, s[0], s[1], s[2], s[3], 'rgba(210,190,255,.9)', s[4]);
          line(c, s[0], s[1], s[2], s[3], '#ffffff', 3);
        } else {
          c.globalAlpha = 0.35 + 0.15 * Math.sin(T * 3);
          c.setLineDash([8, 10]);
          line(c, s[0], s[1], s[2], s[3], '#c9a6ff', 3);
        }
        c.restore();
      }
  drawMechGround();
  drawQkGround();
}
function drawRulesTop() {
  const c = ctx;
  if (pl && pl.glide) {
    const x = pl.x,
      y = pl.y - pl.lift - 58;
    ell(c, pl.x, pl.y + pl.lift * 0.3, 14, 5, 'rgba(0,0,0,.25)');
    poly(c, [x - 34, y + 8, x, y - 6, x + 34, y + 8, x, y + 2], '#e8d8b0');
    line(c, x - 34, y + 8, x + 34, y + 8, '#8a6a3a', 2);
    line(c, x, y + 2, x, y + 30, '#6a5030', 1.5);
  }
  if (MAP.id === 'star')
    for (const m of mobs) {
      if (m.dead || !(RU.dream ? WAKERS.has(m.k) : DREAMERS.has(m.k))) continue;
      c.save();
      c.globalAlpha = 0.5 + 0.2 * Math.sin(T * 3);
      c.strokeStyle = '#c9a6ff';
      c.setLineDash([4, 5]);
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(
        m.x,
        m.y - hd(m) * (m.s || 1) * 0.5,
        m.sz * (m.s || 1) + 8,
        hd(m) * (m.s || 1) * 0.6,
        0,
        0,
        7
      );
      c.stroke();
      c.restore();
    }
  drawMechTop();
  drawQkTop();
}
let gustP = [];
function drawRulesSky(c, sx, sy) {
  if (!pl) return;
  if (MAP.id === 'deep' && pl.light != null && pl.light < 100 && !sightOn()) {
    const X = (pl.x - cam.x) * sc + sx,
      Y = (pl.y - 20 - cam.y) * sc + sy,
      L = pl.light / 100,
      fl = L < 0.25 ? Math.sin(T * 23) * Math.sin(T * 7.3) * 0.06 : 0,
      k = 1 - L;
    /* one gradient for both the land's dark vignette and the lamp's reach: the two curves are multiplied into one set of stops */
    const r0 = (26 + L * 240) * sc * (1 + fl),
      i2 = r0 * 0.35,
      o2 = r0 + (60 + L * 200) * sc,
      A = Math.min(0.97, 0.3 + 0.67 * k + fl),
      i1 = 120 * sc,
      o1 = Math.max(cw, ch) * 0.7,
      R0 = Math.min(i1, i2),
      R1 = Math.max(o1, o2);
    const g = c.createRadialGradient(X, Y, R0, X, Y, R1),
      cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
    for (let q = 0; q <= 10; q++) {
      const r = R0 + ((R1 - R0) * q) / 10,
        a1 = MAP.dark ? 0.6 * cl((r - i1) / (o1 - i1)) : 0,
        a2 = A * cl((r - i2) / (o2 - i2));
      g.addColorStop(q / 10, `rgba(0,0,0,${(1 - (1 - a1) * (1 - a2)).toFixed(3)})`);
    }
    c.fillStyle = g;
    c.fillRect(0, 0, cw, ch);
  }
  if (MAP.id === 'deep')
    for (const n of npcs)
      if (n.k === 'lightwell' && lampReady(n, HAZ.lampCd))
        lightAdd((n.x - cam.x) * sc + sx, (n.y - 28 - cam.y) * sc + sy, 46 * sc, '120,200,255', 0.55);
  if (MAP.id === 'star' && RU.dream) {
    c.fillStyle = 'rgba(110,60,190,.16)';
    c.fillRect(0, 0, cw, ch);
  }
  if (MAP.id === 'cinder' && pl.heat > 70) {
    c.fillStyle = `rgba(255,90,30,${((pl.heat - 70) / 30) * 0.16})`;
    c.fillRect(0, 0, cw, ch);
  }
  if (MAP.id === 'sky' && RU.gust) {
    const [dx, dy] = RU.gust.d;
    while (gustP.length < 40) gustP.push({ x: Math.random() * cw, y: Math.random() * ch, v: rnd(0.6, 1.4) });
    c.strokeStyle = 'rgba(255,255,255,.55)';
    c.lineWidth = 1.5;
    c.beginPath();
    for (const p of gustP) {
      p.x += dx * 18 * p.v;
      p.y += dy * 18 * p.v;
      if (p.x < -40 || p.x > cw + 40 || p.y < -40 || p.y > ch + 40) {
        p.x = dx > 0 ? -30 : dx < 0 ? cw + 30 : Math.random() * cw;
        p.y = dy > 0 ? -30 : dy < 0 ? ch + 30 : Math.random() * ch;
      }
      c.moveTo(p.x, p.y);
      c.lineTo(p.x - dx * 40, p.y - dy * 40);
    }
    c.stroke();
  }
}
