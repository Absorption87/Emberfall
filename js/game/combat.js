/* ---------- Combat: damage dealt (dmgMob, dmgMod) and taken (hurtPl), XP and levels, kills and loot, death and release. ---------- */
function dmgMob(m, base, o = {}) {
  if (m.dead) return 0;
  if (m.spar) base = sparHit(m, base); // Varn's lessons (js/game/lessons.js)
  if (m.state === 'return') {
    ft(m, 'Evade', '#ddd');
    return 0;
  }
  if (m.sub > 0) {
    ft(m, m.aloft ? 'Out of reach' : 'Submerged', '#bfe8ff');
    return 0;
  }
  const diff = m.pw - PLV();
  if (!o.dot && !o.proc && !(pl.ambush > 0) && Math.random() < 0.04 + Math.max(0, diff) * 0.03) {
    ft(m, 'Miss', '#ddd');
    engage(m);
    return 0;
  }
  const abId = o.ab || curAb;
  if (!o.proc && abId) base *= abMul(abId) * (o.emp || (o.ab ? 1 : curEmp) || 1);
  let a = base * rnd(0.9, 1.1) * clamp(1 - diff * 0.05, 0.6, 1.3);
  let crit = !o.dot && Math.random() < pl.crit;
  if (pl.ambush > 0 && !o.dot && !o.proc) {
    crit = true;
    pl.ambush = 0;
  }
  if (crit) a *= 1.8;
  a = Math.max(1, Math.round(a));
  a = dmgMod(m, a);
  if (m.markT > T) a = Math.round(a * (1 + m.markX)); // a hireling's Hunter's Mark
  a = Math.round(a * bestMul(m)); // a mastered bestiary page
  m.hp -= a;
  const pc = pl.mods && pl.mods.prism ? `hsl(${(T * 200 + a * 7) % 360},90%,70%)` : null;
  ft(m, crit ? a + '!' : a, pc || o.col || (o.dot ? '#ffd08a' : '#fff'), crit);
  burst(m.x, m.y - 12 * m.s, o.col || '#ffd27a', crit ? 10 : 4);
  if (!o.dot) sfx(crit ? 'crit' : 'hit');
  if (crit) {
    if (te().critHeal && !o.proc) pl.hp = Math.min(pl.maxhp, pl.hp + a * te().critHeal);
    if (a > pl.st.bigcrit) pl.st.bigcrit = a;
    if (pc) confetti(m.x, m.y - 20, 14);
  }
  if (m.d.dummy) {
    m.hitT = T;
    if (m.hp < 1) m.hp = m.maxhp;
    if (o.auto && pl.cls === 'knight') pl.res = Math.min(100, pl.res + 12 * (1 + (te().brawler || 0)));
    hitFeedback(m, a, o);
    return a;
  }
  if (o.auto && pl.cls === 'knight') pl.res = Math.min(100, pl.res + 12 * (1 + (te().brawler || 0)));
  if (pl.ls && !o.proc) {
    pl.lsA = (pl.lsA || 0) + a * pl.ls;
    if (pl.lsA >= 1) {
      const h = Math.floor(pl.lsA);
      pl.lsA -= h;
      pl.hp = Math.min(pl.maxhp, pl.hp + h);
    }
  }
  if (!o.dot && !o.proc && pl.procs.length) {
    if (pl.procs.includes('chain') && Math.random() < 0.15) {
      const t = tip(m);
      bolt(t.x, t.y - 120, t.x, t.y);
      later(0.05, () => dmgMob(m, pl.pow * 0.6, { proc: 1, col: '#dff6ff' }));
    }
    if (pl.procs.includes('ignite') && crit && m.hp > 0) dot(m, 'Smolder', pl.pow * 0.8, 6, '#ffb070');
    if (pl.procs.includes('stunner') && Math.random() < 0.08) stun(m, 1);
    if (pl.procs.includes('nova') && crit && T > (pl.novaT || 0)) {
      pl.novaT = T + 4;
      const x = m.x,
        y = m.y;
      ring(x, y, 90, '#ff9a4a');
      later(0.05, () => aoe(x, y, 90, q => dmgMob(q, pl.pow, { proc: 1, col: '#ffb070' })));
    }
  }
  /* an honour duel ends when the duellist yields (the Lost Hills' Trial of Hands) */
  if (m.d.duel && m.hp > 0 && m.hp <= m.maxhp * 0.15) {
    m.yielded = 1;
    ft(m, 'Yields!', '#ffe08a');
    m.hp = 0;
  }
  if (m.hp <= 0) kill(m);
  else engage(m);
  hitFeedback(m, a, o);
  return a;
}
/* the hero takes a hit: out of reach while gliding, land rules adjust it, then it lands (applyHurt) */
function hurtPl(a, unavoid, src) {
  if (pl && pl.glide) return;
  a = landHurtMod(a, src);
  if (sparGuard(a)) return; // a lesson ends before it hurts (js/game/lessons.js)
  const h0 = pl && pl.hp;
  applyHurt(a, unavoid, src);
  if (pl && h0 != null && pl.hp < h0) {
    pl.hitT = T;
    pl.hurtT = T;
    pl.hurtA = Math.min(1, ((h0 - pl.hp) / pl.maxhp) * 5);
  }
}
function applyHurt(a, unavoid, src) {
  if (!pl || pl.dead || cut) return;
  if (!unavoid && Math.random() < 0.05 + (pl.evade > 0 ? 0.6 : 0)) {
    ft(pl, 'Dodge', '#ddd');
    return;
  }
  a = Math.max(1, Math.round(a * rnd(0.85, 1.15) * (1 - pl.arm) * (pl.dr > 0 ? 0.5 : 1) * takenMul()));
  if (src && pl.procs.includes('thorns') && !src.dead) dmgMob(src, a * 0.25, { proc: 1, col: '#e8d0a0' });
  if (src && src.hp != null && te().thorns && !src.dead)
    dmgMob(src, a * te().thorns, { proc: 1, col: '#e8d0a0' });
  if (pl.shield && pl.shield.a > 0) {
    const ab = Math.min(a, pl.shield.a);
    pl.shield.a -= ab;
    a -= ab;
    if (ab) ft(pl, `Absorb ${ab}`, '#ffe08a');
    if (pl.shield.a <= 0) pl.shield = null;
  }
  pl.lc = T;
  dismount();
  if (!a) return;
  sfx('hurt');
  pl.hp -= a;
  if (te().aegisLow && pl.hp > 0 && pl.hp < pl.maxhp * 0.25 && T > (pl.alT || 0)) {
    pl.alT = T + 60;
    pl.shield = { a: Math.round(pl.maxhp * te().aegisLow), t: 10 };
    ft(pl, 'Last Stand!', '#ffe08a', 1);
    ring(pl.x, pl.y, 60, '#ffe08a');
  }
  if (a > pl.maxhp * 0.12) vib(25);
  ft(pl, '-' + a, '#ff6b5a');
  burst(pl.x, pl.y - 20, '#ff6b5a', 4, 60);
  if (pl.cls === 'knight') pl.res = Math.min(100, pl.res + Math.round(a * 0.4) + 3);
  if (pl.hp <= 0) {
    if (pl.guard > 0) {
      pl.guard = 0;
      pl.hp = Math.round(pl.maxhp * 0.4);
      ft(pl, 'Guardian Light!', '#fff0b0', 1);
      burst(pl.x, pl.y - 20, '#fff0b0', 30, 120);
      return;
    }
    if (countItem('Ember Feather')) {
      takeItem('Ember Feather', 1);
      pl.hp = Math.round(pl.maxhp * 0.4);
      ft(pl, 'Ember Feather!', '#ff9a4a', 1);
      burst(pl.x, pl.y - 20, '#ff9a4a', 30, 120);
      log('The Ember Feather flares and burns away. You live.', 'q');
      return;
    }
    die();
  }
}
function mobXP(m) {
  if (m.elite) return 650 + (m.pw - 9) * 230;
  const d = m.pw - PLV();
  if (d <= -4) return 0;
  const base =
    (28 + m.pw * 12) * (m.pw > 9 ? 1 + (m.pw - 9) * 0.15 : 1) * (m.temp ? 0.3 : 1) * (m.rare ? 4 : 1);
  return Math.round(base * clamp(1 + d * 0.12, 0.3, 1.5));
}
function gainXP(n) {
  if (pl.lvl >= capNow() || !n) return;
  const l0 = pl.lvl;
  n = Math.round(n * xpMul());
  pl.xp += n;
  ft(pl, `+${n} XP`, '#c9a6ff');
  while (pl.lvl < capNow() && pl.xp >= XPN[pl.lvl]) {
    pl.xp -= XPN[pl.lvl];
    pl.lvl++;
    stats();
    pl.hp = pl.maxhp;
    if (pl.cls !== 'knight') pl.res = pl.maxres;
    const nu = myAB().filter(a => a.lv === pl.lvl);
    banner(
      `Level ${pl.lvl}`,
      nu.length ? `New ability: ${nu.map(a => a.n).join(', ')}` : 'Health and power increased.'
    );
    log(`You have reached level ${pl.lvl}!`, 'q');
    for (const a of nu) log(`You learn <b>${a.n}</b>: ${a.d}`, 'q');
    if (TIER_LV.includes(pl.lvl))
      log(
        `<b>A talent choice is ready.</b> Open Talents from the menu, or press ${keyLabel(SET.keys.tal)}.`,
        'q'
      );
    if (MILESTONE[pl.lvl]) milestone(pl.lvl);
    sfx('lvl');
    vib(60);
    ring(pl.x, pl.y, 90, '#f2c14e');
    burst(pl.x, pl.y - 20, '#f2c14e', 40, 140);
    qtDirty = 1;
    buildBar();
    save();
  }
  if (pl.lvl >= capNow()) pl.xp = 0;
  if (pl.lvl !== l0) emit('levelUp', pl.lvl);
}
const FLAG = {
  thornheart: 'thornheart',
  stonesong: 'stonesong',
  glasssaint: 'glasssaint',
  warden: 'crypt',
  boss: 'grim',
  vein: 'vein',
  gullet: 'gullet',
  roc: 'roc',
  maren: 'maren',
  pyrrhax: 'pyrrhax',
  heart: 'star',
};
const UNLOCK = {
  grim: 'A stair has opened in the barrow floor, leading down into Glimmerdeep.',
  vein: 'Where she fell, something glows in the stone: the Deepward. Take it, then take it to Elder Maren.',
  thornheart: 'Among the roots where it stood, something warm is glowing: the Greenward.',
  stonesong: 'In the heart of the cairn, something hums: the Stoneward.',
  glasssaint: 'On the crater floor, something cold and bright: the Glassward.',
  gullet: 'The lagoon stills, and a great waterspout rises toward the sky.',
  roc: '',
  pyrrhax: "The caldera's heart splits open. A path of starlight leads down into the Hollow Star.",
  star: '',
};
function kill(m) {
  const was = m.dead;
  m.dead = true;
  m.hp = 0;
  m.state = 'dead';
  m.respawn = m.d.once || MAP.inst || m.siege ? 1e9 : m.elite ? 120 : m.rare ? 180 : 20;
  pl.st.kills++;
  if (te().killRes && pl.maxres) pl.res = Math.min(pl.maxres, pl.res + pl.maxres * te().killRes);
  m.dots = {};
  m.stun = m.root = m.slow = m.fear = 0;
  m.sub = 0;
  m.path = null;
  log(m.yielded ? `${m.n} yields, and bows to you.` : `${m.n} dies.`, 'cb');
  m.yielded = 0;
  gainXP(Math.round(mobXP(m) * (m.elite ? 1 : XP_KILL)));
  if (!m.temp && !m.d.duel) loot(m);
  onKill(m);
  if (pl.procs.includes('leech')) heal(pl.maxhp * 0.06, 1);
  if (m.elite) {
    despawnTemps();
    const f = FLAG[m.k];
    if (DEATH[m.k]) yell(m.n.split(',')[0], DEATH[m.k]);
    if (f && !pl.fl[f]) {
      pl.fl[f] = 1;
      if (UNLOCK[f]) log(UNLOCK[f], 'q');
    }
    if (m.k === 'maren') later(1.2, victory);
    else if (m.k === 'heart') later(1.2, starVictory);
    else banner(`${m.n.split(',')[0]} has fallen`, UNLOCK[f] || '');
    save();
  }
  qev('kill', m.k);
  for (const q of QUESTS) {
    const st = qs[q.id];
    if (!st || st.st !== 'active') continue;
    q.o.forEach((o, i) => {
      if (o.t === 'collect' && o.m === m.k && st.c[i] < o.n && Math.random() < o.ch) {
        st.c[i]++;
        log(`You receive: <span style="color:#f1ede4">[${o.i}]</span> (${st.c[i]}/${o.n})`, 'q');
        checkQ(q);
        qtDirty = 1;
      }
    });
  }
  if (pl.target === m) pl.auto = false;
  if (!was && m.dead && pl) emit('kill', m);
}
function loot(m) {
  const g = Math.max(1, Math.round(m.pw * rnd(1.5, 3.5) * (m.elite ? 12 : m.rare ? 5 : 1)));
  pl.gold += g;
  log(`You loot ${g} gold.`, 'cb');
  /* the loot ladder (data/acts.js): bosses give the tier they unlock, rares the current one */
  if (m.elite) {
    if (UNIQ[m.k]) give(unique(m.k));
    give(gear(m.pw + 1, m.k === 'maren' ? 5 : bossTier(m.k)));
    return;
  }
  if (m.rare) {
    if (UNIQ[m.k] && Math.random() < 0.5) give(unique(m.k));
    else give(gear(m.pw + 1, lootCap()));
    if (Math.random() < 0.5) give(stack('Ember Feather'));
    return;
  }
  if (Math.random() < LOOT.junk && JUNK[m.k]) {
    const it = stack(JUNK[m.k]);
    it.t = 'junk';
    it.r = 0;
    it.val = m.pw * 3;
    give(it);
  }
  const r = Math.random();
  if (r < LOOT.gear) give(gear(m.pw, r < 0.012 ? lootCap() : r < 0.045 ? capR(lootCap() - 1) : 1));
  if (Math.random() < LOOT.potion)
    give(
      stack(
        m.pw > 22 ? 'Superior Healing Draught' : m.pw > 12 ? 'Greater Healing Draught' : 'Healing Draught'
      )
    );
  if (Math.random() < LOOT.tonic) give(stack('Mana Tonic'));
}
function victory() {
  banner('Maren, the Ember Unbound falls', '');
  yell('Maren', 'I only wanted... to be warm...');
  log('The lantern gutters out. Go and tell Captain Ysolde.', 'q');
  qtDirty = 1;
  save();
  later(2.8, () => playCut('end'));
}
function die() {
  vib(150);
  sfx('death');
  pl.st.deaths++;
  pl.dead = true;
  pl.hp = 0;
  pl.cast = null;
  pl.auto = false;
  pl.dash = null;
  pl.moveTo = null;
  pl.path = null;
  pl.shield = null;
  pl.hot = null;
  cv.classList.add('dead');
  $('#death').classList.add('on');
  log('You have died.', 'yell');
  closePanels();
}
function release() {
  pl.dead = false;
  pl.hp = Math.round(pl.maxhp * 0.5);
  pl.res = pl.cls === 'knight' ? 0 : pl.maxres * 0.5;
  cv.classList.remove('dead');
  $('#death').classList.remove('on');
  travel(MAP.id);
}
/* hooks used by combat */
function dmgMod(m, a) {
  if (m.elite && hasInsight(m.k)) a *= 1.1;
  const t = te();
  a *= 1 + (t.dmgAll || 0);
  if (t.opener && m.hp > m.maxhp * 0.9) a *= 1 + t.opener;
  if (t.lowHp && pl.hp < pl.maxhp * 0.4) a *= 1 + t.lowHp;
  if (t.execute && m.hp < m.maxhp * 0.3) a *= 1 + t.execute;
  if (pl.asc > 0) a *= 1.25;
  if (m.mark > T) a *= 1.25;
  if (pl.bfire > 0) {
    a *= 1.4;
    pl.hp = Math.min(pl.maxhp, pl.hp + a * 0.04);
  }
  if (m.shell > T) {
    a *= 0.3;
    if (T - (m.shT2 || 0) > 0.8) {
      m.shT2 = T;
      ft(m, 'Shelled', '#c9d6e0');
    }
  }
  return comboDmgMod(landDmgMod(m, Math.max(1, Math.round(a))));
}
const takenMul = () =>
  (mobs.some(m => m.elite && !m.dead && m.state === 'chase' && hasInsight(m.k)) ? 0.9 : 1) *
  (1 - Math.min(0.4, te().dr || 0)) *
  (pl.aegis > 0 ? 0.3 : 1);
