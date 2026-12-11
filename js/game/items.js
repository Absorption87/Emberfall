/* ---------- Items: gear and uniques, stacks, the bag, stats from gear and buffs, using items and draughts, ground items, selling. ---------- */
function gear(lvl, r, slot) {
  lvl = Math.round(lvl * 10) / 10; // classic power (data/acts.js); the item level shown is lvNew(lvl)
  slot = slot || pick(SLOTS);
  r = Math.min(r, RAR.length - 1);
  const base = slot === 'weapon' ? pick(BASES.weapon[pl.cls]) : pick(BASES[slot]),
    b = (2 + lvl * 1.6) * RAR[r].m,
    st = {};
  if (slot === 'weapon') {
    st.pow = b * 1.3;
    st.sta = b * 0.3;
  } else if (slot === 'ring' || slot === 'trinket') {
    st.pow = b * 0.55;
    st.sta = b * 0.3;
  } else {
    st.sta = b * 0.7;
    st.pow = b * 0.35;
    st.arm = b * 0.0025 * (slot === 'chest' ? 1.4 : slot === 'legs' ? 1.1 : 0.8);
  }
  const nA = [0, 0, 1, 2, 2, 3][r],
    pool = ['crit', 'haste', 'ls'];
  if (slot === 'feet') pool.push('spd', 'spd');
  let top = null;
  for (let i = 0; i < nA; i++) {
    const a = pick(pool);
    /* Sagas: affixes are about half the classic size, lifesteal about a quarter (a blue set gave ~25% lifesteal) */
    const v = { crit: b * 0.0008, haste: b * 0.0009, ls: b * 0.00028, spd: 0.03 + r * 0.012 }[a];
    st[a] = (st[a] || 0) + v;
    top = top || a;
  }
  for (const k in st) st[k] = k === 'pow' || k === 'sta' ? Math.max(1, Math.round(st[k])) : +st[k].toFixed(3);
  const it = {
    id: IID++,
    slot,
    r,
    lvl,
    st,
    rein: 0,
    base,
    n: pick(PRE[r]) + ' ' + base + (top && Math.random() < 0.7 ? ' ' + AFX[top] : ''),
  };
  /* Sagas: special abilities (procs) come only on boss and rare uniques */
  it.val = Math.round(b * 3 + lvl * 2);
  return it;
}
function unique(k) {
  const u = UNIQ[k];
  const it = gear(u.lvl, u.r, u.slot);
  it.n = u.n.replace('{base}', it.base);
  it.proc = u.proc;
  it.uniq = 1;
  Object.assign(it.st, u.st || {});
  it.val *= 2;
  return it;
}
function stack(n, c = 1) {
  const d = ITEMS[n] || {};
  return { id: IID++, n, count: c, t: d.t || 'quest', r: d.r || 1, val: d.val || 1 };
}
const countItem = n => pl.inv.filter(i => i.n === n && i.count).reduce((a, i) => a + i.count, 0);
function takeItem(n, c) {
  for (const i of pl.inv)
    if (i.n === n && i.count) {
      const k = Math.min(c, i.count);
      i.count -= k;
      c -= k;
      if (!c) break;
    }
  pl.inv = pl.inv.filter(i => !(i.count === 0));
  bagDirty = 1;
  qtDirty = 1;
}
const score = i => {
  if (!i || !i.st) return 0;
  const s = i.st,
    f = 1 + 0.12 * (i.rein || 0);
  return (
    ((s.pow || 0) * 2 +
      (s.sta || 0) * 1.3 +
      (s.crit || 0) * 300 +
      (s.arm || 0) * 500 +
      (s.haste || 0) * 260 +
      (s.ls || 0) * 300 +
      (s.spd || 0) * 150) *
      f +
    (i.proc ? 20 : 0)
  );
};
/* strict: refuse when the pack is full (purchases, the bank). Otherwise a full pack drops the item at your feet. */
function give(it, quiet, strict) {
  if (it.count) {
    if (pl.inv.includes(it)) return true;
    const p = pl.inv.find(i => i.count && i.n === it.n);
    if (p) {
      p.count += it.count;
      bagDirty = 1;
      qtDirty = 1;
      if (!quiet) log(`You receive: ${link(it)}${it.count > 1 ? ' ×' + it.count : ''}`, 'loot');
      return true;
    }
  }
  if (pl.inv.length >= pl.bag) {
    err('Your pack is full');
    if (strict) return false;
    dropGround(it);
    return true;
  }
  pl.inv.push(it);
  bagDirty = 1;
  qtDirty = 1;
  if (!quiet) sfx('loot');
  if (!quiet)
    log(
      `You receive: ${link(it)}${it.count > 1 ? ' ×' + it.count : ''}${it.slot && score(it) > score(pl.eq[it.slot]) ? ' <span class="up">(upgrade)</span>' : ''}`,
      'loot'
    );
  return true;
}
/* armor, critical strike, haste and lifesteal on gear grow with item level, so they are scaled down at higher levels to keep them from maxing out */
const armF = () => Math.min(1, 16 / (PLV() + 6));
function stats() {
  const t = { pow: 0, sta: 0, crit: 0, arm: 0, haste: 0, ls: 0, spd: 0 };
  pl.procs = [];
  for (const k in pl.eq) {
    const i = pl.eq[k];
    if (!i) continue;
    const f = 1 + 0.12 * (i.rein || 0);
    for (const s in i.st) t[s] = (t[s] || 0) + i.st[s] * f;
    if (i.proc) pl.procs.push(i.proc);
  }
  let pm = 1,
    hm = 1,
    aa = 0,
    sa = 0,
    ca = 0,
    ha = 0;
  for (const g in pl.buffs) {
    const b = pl.buffs[g];
    pm += b.pow || 0;
    hm += b.hp || 0;
    aa += b.arm || 0;
    sa += b.spd || 0;
    ca += b.crit || 0;
    ha += b.haste || 0;
  }
  const c = CL[pl.cls];
  pl.pow = Math.round((c.pow + (PLV() - 1) * c.powL + t.pow) * pm);
  pl.maxhp = Math.round((c.hp + (PLV() - 1) * c.hpL + t.sta * 8) * hm);
  pl.crit = Math.min(0.6, 0.06 + t.crit * armF() + ca);
  pl.arm = Math.min(0.65, c.arm + t.arm * armF() + aa);
  pl.haste = t.haste * armF() + ha;
  pl.ls = Math.min(0.1, t.ls * armF()); // lifesteal from gear tops out at 10%
  pl.spd = t.spd + sa;
  {
    const te = talEff();
    pl.pow = Math.round(pl.pow * (1 + (te.pow || 0)));
    pl.maxhp = Math.round(pl.maxhp * (1 + (te.hp || 0)));
    pl.crit += te.crit || 0;
    pl.arm = Math.min(0.65, pl.arm + (te.arm || 0));
    pl.haste += te.haste || 0;
    pl.ls += te.ls || 0;
    pl.spd += te.spd || 0;
  }
  pl.maxres = c.rt === 'mana' ? Math.round(100 + (PLV() - 1) * 20) : 100;
  pl.hp = Math.min(pl.hp, pl.maxhp);
  pl.res = Math.min(pl.res, pl.maxres);
  bagDirty = 1;
}
const BUFF = {
  'Elixir of Might': ['elixir', 'Might', { pow: 0.15 }, 600, '#ff9a3a'],
  'Elixir of Stoneskin': ['elixir', 'Stoneskin', { arm: 0.1 }, 600, '#b0b0c0'],
  'Swiftness Draught': ['swift', 'Swiftness', { spd: 0.3 }, 120, '#7fe07a'],
  'Sharpening Stone': ['whet', 'Sharpened', { pow: 0.08 }, 900, '#c0c8d0'],
  'Glimmersteel Edge': ['whet', 'Glimmer edge', { pow: 0.15 }, 900, '#9fe8ff'],
  'Armor Plating': ['plate', 'Plated', { arm: 0.06 }, 900, '#a8a8b8'],
  'Honey Bread': ['food', 'Well Fed', { hp: 0.06, pow: 0.03 }, 600, '#e8b85a'],
  'Perch Skewer': ['food', 'Well Fed', { hp: 0.08 }, 600, '#e0a060'],
  'Hearth Stew': ['food', 'Well Fed', { hp: 0.1 }, 600, '#c07040'],
  'Hearty Eel Stew': ['food', 'Well Fed', { hp: 0.12, pow: 0.05 }, 600, '#8ab070'],
  'Snapper Fillet': ['food', 'Well Fed', { hp: 0.15 }, 600, '#e07050'],
  'Cloud Koi Broth': ['food', 'Well Fed', { hp: 0.18, pow: 0.08 }, 600, '#e8e8ff'],
  'Flask of Fury': ['elixir', 'Flask of Fury', { pow: 0.22 }, 1800, '#ff6a2a'],
  'Flask of the Iron Wall': ['elixir', 'Iron Wall', { arm: 0.12, hp: 0.1 }, 1800, '#9a9ab8'],
  'Starlight Elixir': ['elixir', 'Starlight', { crit: 0.08, haste: 0.08 }, 1800, '#dff6ff'],
  'Obsidian Edge': ['weapon', 'Obsidian Edge', { pow: 0.2 }, 1800, '#6a4a8a'],
  'Whetstone of the Star': ['weapon', 'Star Whetstone', { pow: 0.28 }, 1800, '#fff2b0'],
  'Hearthmoor Feast': ['food', 'Well Fed', { hp: 0.22, pow: 0.12, crit: 0.05, haste: 0.05 }, 1800, '#ffb070'],
  'Starsteel Plating': ['armor', 'Starsteel Plating', { arm: 0.12 }, 1800, '#e8f0ff'],
  'Cinderfin Chowder': ['food', 'Well Fed', { hp: 0.2, pow: 0.08 }, 1200, '#e07040'],
  'Star Carp Supper': ['food', 'Well Fed', { hp: 0.25, pow: 0.1, crit: 0.04 }, 1200, '#c8e0ff'],
  'Spiced Perch': ['food', 'Well Fed', { hp: 0.06, haste: 0.04 }, 600, '#e09050'],
  'Glowcap Stew': ['food', 'Well Fed', { hp: 0.08, lightRes: 0.3 }, 900, '#7fd8a0'],
  "Miner's Pasty": ['food', 'Well Fed', { hp: 0.12, arm: 0.04 }, 600, '#c8945a'],
  "Traveler's Rations": ['food', 'Well Fed', { hp: 0.08, spd: 0.08 }, 900, '#b8a070'],
  'Snapper Platter': ['food', 'Well Fed', { hp: 0.14, pow: 0.06 }, 600, '#ff9a6a'],
  'Koi Dumplings': ['food', 'Well Fed', { hp: 0.14, crit: 0.05 }, 600, '#ffd0e0'],
  'Chilled Koi Soup': ['food', 'Well Fed', { hp: 0.1, heatRes: 0.35 }, 900, '#9fe8ff'],
  'Smoked Cinderfin': ['food', 'Well Fed', { hp: 0.18, pow: 0.08 }, 900, '#ff7a3a'],
  'Starlit Sashimi': ['food', 'Well Fed', { hp: 0.18, crit: 0.06, haste: 0.06 }, 900, '#c8dcff'],
  "Angler's Banquet": ['food', 'Well Fed', { hp: 0.25, pow: 0.14, arm: 0.06 }, 1800, '#ffcf5a'],
  'Weighted Grip': ['whet', 'Weighted', { crit: 0.05 }, 900, '#b0a090'],
  'Starfall Edge': ['whet', 'Starfall edge', { pow: 0.18 }, 900, '#dfe8ff'],
  'Starsteel Edge': ['whet', 'Starsteel edge', { pow: 0.24, crit: 0.03 }, 900, '#c8dcff'],
  'Cairnsilver Plating': ['plate', 'Cairnsilver plated', { arm: 0.09 }, 900, '#7fd0e0'],
  'Obsidian Plating': ['plate', 'Obsidian plated', { arm: 0.12 }, 900, '#6a5a8a'],
  'Lantern Reflector': ['kit', 'Reflector', { lightRes: 0.4 }, 1800, '#bff0ff'],
  'Starfall Spurs': ['kit', 'Spurs', { spd: 0.1 }, 1800, '#dfe8ff'],
  'Heatsink Bracers': ['kit', 'Heatsink', { heatRes: 0.4 }, 1800, '#ff9a6a'],
  'Bog Iron Plating': ['plate', 'Bog iron plated', { arm: 0.08 }, 900, '#b8703a'],
  'Brook Trout Supper': ['food', 'Well Fed', { hp: 0.13, pow: 0.05 }, 600, '#8ab0a0'],
  "Forester's Pie": ['food', 'Well Fed', { hp: 0.12, haste: 0.05 }, 600, '#c89a5a'],
  'Hearthstone Char': ['food', 'Well Fed', { hp: 0.15 }, 900, '#d0705a'],
  'Moorland Broth': ['food', 'Well Fed', { hp: 0.15, pow: 0.07 }, 600, '#9a7ab0'],
  'Salt-Baked Glassfin': ['food', 'Well Fed', { hp: 0.17, arm: 0.04 }, 900, '#c8e8f0'],
  'Lastwell Feast': ['food', 'Well Fed', { hp: 0.2, pow: 0.1, crit: 0.03 }, 1200, '#ffcf8a'],
};
function useItem(it) {
  if (it && it.n === 'Frost Tonic') {
    takeItem('Frost Tonic', 1);
    pl.heat = 0;
    burst(pl.x, pl.y - 20, '#9fe8ff', 20, 80);
    log(
      MAP.id === 'cinder'
        ? 'Ice runs through your veins. You are cool again.'
        : 'You feel pleasantly chilly. It would help more in Cinderreach.',
      'cb'
    );
    bagDirty = 1;
    return;
  }
  const n = it.n;
  if (DRAUGHTS.some(d => d[0] === n)) {
    if (!useDraught(n)) return;
  } else if (n === 'Mana Tonic' || n === 'Superior Mana Tonic') {
    if ((pl.cds.tonic || 0) > 0) {
      err('Tonic not ready yet');
      return;
    }
    pl.res = Math.min(pl.maxres, pl.res + pl.maxres * (n === 'Mana Tonic' ? 0.5 : 0.75));
    pl.cds.tonic = 45;
    ft(pl, '+' + CL[pl.cls].res, '#9fd0ff');
  } else if (n === 'Message in a Bottle') {
    const g = 30 + Math.floor(Math.random() * 90);
    pl.gold += g;
    log(`Inside the bottle: a treasure map, mostly. You dig where it says and find ${g} gold.`, 'loot');
    sfx('coin');
    if (Math.random() < 0.25) give(gear(PLV(), lootCap()));
  } else if (BUFF[n]) {
    const [g, lab, eff0, dur0, col] = BUFF[n];
    if (g === 'food' && pl.inC) {
      err("You can't eat in combat");
      return;
    }
    const pp = profOfItem(n),
      E2 = pp && pl.prof[pp] != null ? pe(pp) : {},
      eff = {},
      dur = dur0 * (1 + (E2.dur || 0));
    for (const k in eff0) eff[k] = eff0[k] * (1 + (E2.potency || 0));
    if (g === 'food' && E2.foodpow) eff.pow = (eff.pow || 0) + E2.foodpow;
    pl.buffs[g] = Object.assign({ n: lab, t: dur, col }, eff);
    stats();
    if (g === 'food') pl.hp = Math.min(pl.maxhp, pl.hp + pl.maxhp * 0.2);
    log(`You use ${link(it)}: ${lab}.`, 'cb');
    ft(pl, lab, col);
  } else if (n === 'Ember Feather') {
    err('It works on its own, from your pack');
    return;
  } else {
    err("That can't be used");
    return;
  }
  takeItem(n, 1);
}
function drink() {
  if (!pl || pl.dead) return;
  for (const [n] of DRAUGHTS) {
    const it = pl.inv.find(i => i.n === n);
    if (it) {
      useItem(it);
      return;
    }
  }
  err('You have no healing draughts');
}
function tonic() {
  if (!pl || pl.dead) return;
  const it = pl.inv.find(i => i.n === 'Superior Mana Tonic') || pl.inv.find(i => i.n === 'Mana Tonic');
  if (!it) {
    err('You have no tonics');
    return;
  }
  useItem(it);
}
/* draughts: the strongest you carry is used first. Talents can make them stronger. */
const DRAUGHTS = [
  ['Superior Healing Draught', 0.6, 0.25],
  ['Greater Healing Draught', 0.7, 0],
  ['Healing Draught', 0.45, 0],
];
const potMul = () => 1 + (te().potion || 0) + (pl.prof.alch != null ? pe('alch').potency || 0 : 0);
function useDraught(n) {
  const d = DRAUGHTS.find(x => x[0] === n);
  if ((pl.cds.pot || 0) > 0) {
    err('Draught not ready yet');
    return false;
  }
  heal(pl.maxhp * d[1] * potMul());
  if (d[2]) pl.hot = { per: (pl.maxhp * d[2] * potMul()) / 4, tk: 2, left: 8 };
  pl.cds.pot = 45 * (1 - (te().potionCd || 0));
  tut('potion');
  return true;
}
/* items on the ground: a full pack drops loot at your feet instead of losing it */
function dropGround(it) {
  const a = Math.random() * 6.283,
    x = pl.x + Math.cos(a) * 22,
    y = pl.y + Math.sin(a) * 12 + 6;
  const n = NPC({
    id: 'gnd' + ++gndId,
    k: 'ground',
    n: dispName(it) + (it.count > 1 ? ' ×' + it.count : ''),
    title: 'On the ground',
    x: walk(x, y) ? x : pl.x,
    y: walk(x, y) ? y : pl.y,
    item: it,
    sz: 9,
  });
  MAP.npcs.push(n);
  if (npcs !== MAP.npcs) npcs = MAP.npcs;
  log(
    `Your pack is full. ${link(it)}${it.count > 1 ? ' ×' + it.count : ''} drops at your feet. Make room, then pick it up.`,
    'cb'
  );
}
let gndId = 0;
/* an item can only be picked up once: it is taken off the ground before it goes in the bag, and a stale click on it does nothing */
function pickUp(n) {
  if (n.taken || !MAP.npcs.includes(n)) return;
  const it = n.item;
  n.taken = 1;
  const i = MAP.npcs.indexOf(n);
  MAP.npcs.splice(i, 1);
  if (npcs !== MAP.npcs) {
    const j = npcs.indexOf(n);
    if (j >= 0) npcs.splice(j, 1);
  }
  if (pl.target === n) pl.target = null;
  if (hover === n) hover = null;
  if (!give(it, 0, 1)) {
    n.taken = 0;
    MAP.npcs.push(n);
  }
}
/* inventory helpers */
const freeSlots = () => pl.bag - pl.inv.length;
function rewardSlots(q) {
  let n = q.rr ? 1 : 0;
  for (const [nm, c] of q.give || []) if (!pl.inv.find(i => i.count && i.n === nm)) n++;
  return n;
}
let destroyArm = null;
function destroyItem(it) {
  if (destroyArm !== it.id) {
    destroyArm = it.id;
    bagDirty = 1;
    err('Press Destroy again to confirm');
    return;
  }
  const i = pl.inv.indexOf(it);
  if (i < 0) return;
  pl.inv.splice(i, 1);
  sel = null;
  destroyArm = null;
  log(`You destroy ${link(it)}${it.count > 1 ? ' ×' + it.count : ''}.`, 'cb');
  sfx('click');
  bagDirty = 1;
  qtDirty = 1;
  save();
}
function sellItem(it, all) {
  if (!nearTrader()) {
    err('Find a trader to sell');
    return;
  }
  const n = it.count ? (all ? it.count : 1) : 1,
    g = it.val * n;
  if (it.count && !all && it.count > 1) it.count--;
  else {
    pl.inv.splice(pl.inv.indexOf(it), 1);
    sel = null;
  }
  pl.gold += g;
  sfx('coin');
  log(`Sold ${link(it)}${n > 1 ? ' ×' + n : ''} for ${g} gold.`, 'cb');
  qtDirty = 1;
  bagDirty = 1;
  if (pl.talk) renderDlg();
  save();
}
function sellJunk() {
  if (!nearTrader()) return;
  let g = 0,
    n = 0;
  pl.inv = pl.inv.filter(it => {
    if (it.t === 'junk') {
      g += it.val * (it.count || 1);
      n += it.count || 1;
      return false;
    }
    return true;
  });
  if (!n) {
    err('No junk to sell');
    return;
  }
  pl.gold += g;
  sfx('coin');
  log(`Sold ${n} junk item${n > 1 ? 's' : ''} for ${g} gold.`, 'cb');
  sel = null;
  bagDirty = 1;
  qtDirty = 1;
  if (pl.talk) renderDlg();
  save();
}
