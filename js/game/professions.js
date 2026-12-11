/* ---------- Professions: gathering, fishing, crafting, mastery perks, reinforcing gear. ---------- */
function learn(p) {
  if (pl.prof[p] == null) {
    pl.prof[p] = 1;
    log(`You learn <b>${PROFS[p].n}</b>.`, 'prof');
  }
}
function skillUp(p, req) {
  const s = pl.prof[p];
  if (s == null || s >= PCAP) return;
  /* Sagas: full gains to 30 past the requirement (double to 12), a 35% chance to 45, then nothing (data/crafting.js) */
  if (s < req + 30 || (s < req + 45 && Math.random() < 0.35)) {
    const g = (s < req + 12 ? 2 : 1) * (1 + (pe(p).skill || 0));
    pl.prof[p] = Math.min(PCAP, s + g);
    ft(pl, `+${g} ${PROFS[p].n}`, '#9fe8ff');
    if (Math.floor(pl.prof[p] / 25) > Math.floor(s / 25))
      log(`<b>${PROFS[p].n} mastery point earned.</b> Spend it in the Professions window.`, 'prof');
  }
}
/* profession perks */
const perksOf = p => (pl.perks || {})[p] || [];
function pe(p) {
  const o = {};
  for (const id of perksOf(p)) {
    const k = PERKS[p].find(x => x.id === id);
    if (!k) continue;
    for (const [a, v] of Object.entries(k.e)) if (a !== 'st' && a !== 'recipe') o[a] = (o[a] || 0) + v;
  }
  return o;
}
function profSt() {
  const o = {};
  if (!pl || !pl.perks) return o;
  for (const p in pl.perks)
    for (const id of pl.perks[p]) {
      const k = (PERKS[p] || []).find(x => x.id === id);
      if (k && k.e.st) for (const [a, v] of Object.entries(k.e.st)) o[a] = (o[a] || 0) + v;
    }
  return o;
}
const hasRecipe = (p, key) =>
  !key ||
  perksOf(p).some(id => {
    const k = PERKS[p].find(x => x.id === id);
    return k && k.e.recipe === key;
  });
const mPts = p => Math.min(6, Math.floor((pl.prof[p] || 0) / 25));
function buyPerk(p, id) {
  const k = PERKS[p].find(x => x.id === id);
  if (!k || perksOf(p).includes(id)) return;
  if ((pl.prof[p] || 0) < k.skill) {
    err(`Needs ${k.skill} skill`);
    return;
  }
  if (k.need && !perksOf(p).includes(k.need)) {
    err('Unlock the perk before it first');
    return;
  }
  if (perksOf(p).length >= mPts(p)) {
    err('No mastery points left');
    return;
  }
  pl.perks = pl.perks || {};
  (pl.perks[p] = pl.perks[p] || []).push(id);
  TE = null;
  stats();
  sfx('quest');
  log(`Perk learned: <b>${k.n}</b>.`, 'prof');
  renderProf();
  save();
}
const profOfItem = n => {
  for (const p in RECIPES) if (RECIPES[p].some(r => r[0] === n)) return p;
  return null;
};
const GSKILL = { herb: 'herb', ore: 'mine', fish: 'fish' };
function startGather(n) {
  const p = GSKILL[n.k];
  if (n.dead) {
    err('Nothing left here yet');
    return;
  }
  if (pl.prof[p] == null) {
    err(`You don't know ${PROFS[p].n}`);
    log(`Learn ${PROFS[p].n} from ${npcName(PROFS[p].tr)} in Hearthmoor.`, 'prof');
    return;
  }
  if (pl.prof[p] < n.req) {
    err(`Requires ${PROFS[p].n} ${n.req}`);
    return;
  }
  if (pl.inC && n.k === 'fish') {
    err("You can't fish in combat");
    return;
  }
  pl.cast = {
    ab: {
      n: n.k === 'fish' ? 'Fishing' : n.k === 'herb' ? 'Gathering' : 'Mining',
      cast: (n.k === 'fish' ? 3 : 1.6) * (1 - (pe(p).speed || 0)),
      self: 1,
      off: 1,
      cost: 0,
      cd: 0,
      use: () => gather(n),
    },
    t: null,
    el: 0,
  };
  pl.moveTo = null;
  pl.path = null;
  pl.f = n.x > pl.x ? 1 : -1;
}
function gather(n) {
  if (n.dead) return;
  const p = GSKILL[n.k],
    E2 = pe(p);
  n.dead = 1;
  n.resp = n.k === 'fish' ? 20 : 45;
  let c = n.k === 'fish' ? 1 : Math.random() < 0.4 ? 2 : 1;
  if (Math.random() < (E2.yield || 0)) c++;
  if (Math.random() < (E2.find || 0)) {
    const f = p === 'herb' ? 'Rare Bloom' : p === 'mine' ? 'Uncut Gem' : 'Message in a Bottle';
    give(stack(f));
    ft(pl, 'Lucky find!', '#ffd86b');
  }
  if (give(stack(n.item, c))) {
    skillUp(p, n.req);
    qev('gather', n.item, c);
    pl.st[n.k === 'fish' ? 'fish' : n.k === 'herb' ? 'herbs' : 'ores'] += c;
    sfx(n.k === 'fish' ? 'splash' : 'gather');
  }
  burst(n.x, n.y - 10, n.col, 10, 60);
}
function craft(p, i, times) {
  const r = RECIPES[p][i],
    [out, req, mats, key] = r,
    E2 = pe(p);
  let made = 0;
  times = times || 1;
  if ((pl.prof[p] || 0) < req) {
    err('Skill too low');
    return;
  }
  if (!hasRecipe(p, key)) {
    err('Learn this recipe from a perk first');
    return;
  }
  for (let k = 0; k < times; k++) {
    if (Object.entries(mats).some(([m, c]) => countItem(m) < c)) {
      if (!made) err('Not enough materials');
      break;
    }
    if (pl.inv.length >= pl.bag && !pl.inv.find(x => x.n === out && x.count)) {
      err('Your pack is full');
      break;
    }
    if (!(Math.random() < (E2.save || 0))) for (const m in mats) takeItem(m, mats[m]);
    else ft(pl, 'Materials saved', '#9fe8ff');
    const F = FORGE[out],
      n = F ? 1 : 1 + (Math.random() < (E2.batch || 0) ? 1 : 0);
    give(F ? gear(F[0], capR(F[1]), F[2]) : stack(out, n), 1);
    made += n;
    skillUp(p, req);
    qev('craft', out);
    pl.st.crafts++;
  }
  if (made) {
    log(
      FORGE[out]
        ? `You forge a new piece of gear. Check your bags.`
        : `You craft ${link(stack(out))}${made > 1 ? ' ×' + made : ''}.`,
      'prof'
    );
    sfx('gather');
  }
  renderProf();
}
const oreFor = lvl => ORE_T.find(o => lvl <= o[0])[1];
function reinCost(it) {
  const r = it.rein || 0,
    f = pl && pe('smith').rein ? 0.7 : 1;
  return {
    ore: oreFor(it.lvl),
    n: Math.ceil((2 + r * 2) * f),
    g: Math.round(5 * it.lvl * (1 + r * 0.5) * f * PRICE.reinG),
  };
}
const reinMax = () => (pe('smith').rein ? 4 : 3);
function reinforce(slot) {
  const it = pl.eq[slot];
  if (!it) return;
  if (pl.prof.smith == null) {
    err("You don't know Smithing");
    return;
  }
  if ((it.rein || 0) >= reinMax()) {
    err('Already fully reinforced');
    return;
  }
  const c = reinCost(it);
  if (countItem(c.ore) < c.n) {
    err(`Need ${c.n} ${c.ore}`);
    return;
  }
  if (pl.gold < c.g) {
    err('Not enough gold');
    return;
  }
  takeItem(c.ore, c.n);
  pl.gold -= c.g;
  it.rein = (it.rein || 0) + 1;
  stats();
  log(`Brannoc reinforces ${link(it)}.`, 'prof');
  burst(pl.x, pl.y - 20, '#ffb070', 16, 80);
  skillUp('smith', (it.rein - 1) * 15);
  qev('rein', 'any');
  renderDlg();
  save();
}
