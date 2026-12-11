/* ---------- Panels: quest tracker and log, professions; opening and closing panels. ---------- */
function renderQT() {
  const act = QUESTS.filter(q => qs[q.id] && qs[q.id].st === 'active').sort(
    (a, b) => (b.main || 0) - (a.main || 0)
  );
  let h = siegeQT() + cvQT();
  if (pl.fl.star)
    h += pl.fl.keeper
      ? '<b>Keeper of the Ember</b><p>The star is home. Every land still holds loot for the taking.</p>'
      : '';
  else if (pl.fl.maren && !qs.rift && !qBuilt(qById('rift'))) {
    if (!qs.cv_road && isDone('missing'))
      h += "<b>Saga 2: The Capital Road</b><p>Wenna Tallow's caravan is camped south of Hearthmoor's Training Yard, bound for Mirenhalt.</p>";
    else if (!act.length)
      h += '<b>Saga 1 is complete</b><p>The Ember sleeps. Hearthmoor and every land you have opened are yours to explore.</p>';
  }
  else if (pl.fl.maren && !qs.rift)
    h += '<b>The ground is shaking</b><p>Captain Ysolde in Hearthmoor wants to see you.</p>';
  else if (pl.fl.vanish && !qs.missing)
    h += '<b>Elder Maren is missing</b><p>Captain Ysolde is organising a search.</p>';
  else if (pl.fl.reveal && !qs.missing)
    h += '<b>The light below</b><p>Something waits beneath the old well.</p>';
  else if (allDone() && !qs.missing)
    h +=
      '<b>The story is done?</b><p>Hearthmoor sleeps easy. Though the old well hums at night, if you listen.</p>';
  for (const q of act.slice(0, 2)) {
    const d = qComplete(q);
    h +=
      `<b class="${q.main ? '' : 'sq'}">${q.name}</b>` +
      (d
        ? `<p class="ok">Return to ${npcName(qTo(q))}</p>`
        : q.o.map((o, i) => (objVal(q, i) < o.n ? `<p>${o.l}: ${objVal(q, i)}/${o.n}</p>` : '')).join(''));
  }
  if (act.length > 2) h += `<p style="color:var(--dim)">+${act.length - 2} more · tap to open</p>`;
  if (!act.length && !allDone()) {
    const nx = QUESTS.find(q => q.main && qBuilt(q) && !qs[q.id]);
    h +=
      nx && pl.lvl >= nx.lvl
        ? '<b>New quest</b><p>Speak with Elder Maren in the village square.</p>'
        : `<b>Next story quest at level ${nx ? nx.lvl : ''}</b><p>Look for people with a gold ! above them.</p>`;
  }
  html(E.qt, h ? '<div class="sh qsh"><h3>Quests</h3></div>' + h : '');
  if (!E.qlog.hidden) renderLog();
}
/* where a quest came from: the land its giver stands in (Hearthmoor's houses count as Hearthmoor), and the place */
function qFrom(q) {
  for (const M of Object.values(MAPS)) {
    const n = M.npcs.find(o => o.id === q.g);
    if (!n) continue;
    const land = M.inside ? 'Hearthmoor' : M.id === 'over' ? 'Hearthmoor and its wilds' : M.n,
      z = M.inside ? M.n : M.zones && M.zones.length ? zoneIn(M, n.x, n.y).n : '';
    return { land, place: z && z !== land ? z : '' };
  }
  return { land: 'Elsewhere', place: '' };
}
function renderLog() {
  const act = QUESTS.filter(q => qs[q.id] && qs[q.id].st === 'active'),
    done = QUESTS.filter(q => isDone(q.id)).length;
  let h = `<div class="sh"><h3>Quest log</h3><button class="x" data-act="close" aria-label="Close">×</button></div><p class="rw">${act.length} active · ${done} of ${QUESTS.length} complete · Warden's Journal ${pl.pages.length}/6</p>`;
  if (!act.length)
    h += '<p class="say">No active quests. Look for people with a gold ! above their heads.</p>';
  /* grouped by the land each quest came from, in story order */
  const groups = new Map();
  for (const q of act) {
    const f = qFrom(q);
    if (!groups.has(f.land)) groups.set(f.land, []);
    groups.get(f.land).push([q, f]);
  }
  for (const [land, L] of groups) {
    h += `<h4 class="qgrp">${esc(land)} <small>${L.length}</small></h4>`;
    for (const [q, f] of L)
      h += `<div class="qcard"><b class="cz" style="color:${q.main ? 'var(--gold)' : 'var(--ink)'}">${q.name}</b>${objList(q)}<p class="rw">${qComplete(q) ? `Return to ${npcName(qTo(q))}.` : q.where} · from ${npcName(q.g)}${f.place ? `, ${esc(f.place)}` : ''}</p>${q.main ? '' : `<button class="btn alt sm" data-abandon="${q.id}">Abandon</button>`}</div>`;
  }
  E.qlog.innerHTML = h + langLog(); // the Sevari phrasebook (js/game/lang.js)
}
E.qlog.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.act === 'close') closePanels();
  if (b.dataset.abandon) {
    delete qs[b.dataset.abandon];
    qtDirty = 1;
    renderLog();
  }
});
function toggleLog() {
  const on = E.qlog.hidden;
  closePanels();
  if (on) {
    E.qlog.hidden = false;
    renderLog();
  }
}
function toggleProf() {
  const on = E.prof.hidden;
  closePanels();
  if (on) {
    E.prof.hidden = false;
    renderProf();
  }
}
function renderProf() {
  if (E.prof.hidden) return;
  let h =
    '<div class="sh"><h3>Professions</h3><button class="x" data-act="close" aria-label="Close">×</button></div><p class="rw">Skill goes to 150. Every 25 skill earns a mastery point for that profession\'s perk tree. You can craft from anywhere.</p>';
  const tab = profTab || 'all';
  h +=
    '<div class="seg">' +
    [
      ['all', 'All'],
      ...Object.entries(PROFS)
        .filter(([p]) => pl.prof[p] != null)
        .map(([p, d]) => [p, d.n]),
    ]
      .map(([k, l]) => `<button class="btn sm ${tab === k ? '' : 'alt'}" data-ptab="${k}">${l}</button>`)
      .join('') +
    '</div>';
  for (const [tr, ps] of Object.entries(TRAIN)) {
    for (const p of ps) {
      const s = pl.prof[p];
      if (tab !== 'all' && tab !== p) continue;
      h += `<div class="ph">${PROFS[p].n}<span>${s == null ? `Learn from ${npcName(tr)}` : Math.floor(s) + ' / ' + PCAP}</span></div>`;
      if (s == null) continue;
      h += `<div class="pb"><i style="width:${(s / PCAP) * 100}%"></i></div>`;
      const left = mPts(p) - perksOf(p).length;
      h +=
        `<details class="perks"${tab === p ? ' open' : ''}><summary>Perks · ${left} mastery point${left === 1 ? '' : 's'} to spend</summary><div class="ptree">` +
        [...new Set(PERKS[p].map(k => k.skill))]
          .sort((a, b) => a - b)
          .map(
            sk =>
              `<div class="prow"><em>${sk}</em>` +
              PERKS[p]
                .filter(k => k.skill === sk)
                .map(k => {
                  const own = perksOf(p).includes(k.id),
                    can = !own && s >= k.skill && (!k.need || perksOf(p).includes(k.need)) && left > 0;
                  return `<button class="perk${own ? ' on' : ''}" data-perk="${p}:${k.id}" ${can || own ? '' : 'aria-disabled="true"'}><b>${esc(k.n)}</b><small>${esc(k.d)}${k.need ? ` Needs ${esc(PERKS[p].find(x => x.id === k.need).n)}.` : ''}</small></button>`;
                })
                .join('') +
              '</div>'
          )
          .join('') +
        '</div></details>';
      if (RECIPES[p])
        h +=
          '<div class="list">' +
          RECIPES[p]
            .map(([out, req, mats, key], i) => {
              if (key && !hasRecipe(p, key)) return '';
              const can = Object.entries(mats).reduce(
                  (a, [m, c]) => Math.min(a, Math.floor(countItem(m) / c)),
                  99
                ),
                ok = s >= req && can > 0;
              return `<div class="li"><span><b style="color:${s >= req ? RAR[ITEMS[out].r].c : '#777'}">${out}</b><small>${Object.entries(
                mats
              )
                .map(
                  ([m, c]) =>
                    `<span class="${countItem(m) >= c ? 'have' : 'need'}">${countItem(m)}/${c} ${m}</span>`
                )
                .join(
                  ', '
                )}${s < req ? ` · needs ${req} skill` : ''}</small></span><span class="crow"><button class="btn sm" data-craft="${p}:${i}:1" ${ok ? '' : 'disabled'}>Craft</button>${ok && can > 1 ? `<button class="btn sm alt" data-craft="${p}:${i}:${can}">All ${can}</button>` : ''}</span></div>`;
            })
            .join('') +
          '</div>';
      if (p === 'smith')
        h += `<p class="rw">Brannoc can reinforce your equipped gear with ore at his forge${pe('smith').rein ? ', up to rank 4' : ''}.</p>`;
      if (PROFS[p].g)
        h += `<p class="rw">Gather by clicking ${p === 'fish' ? 'fishing ripples in water' : p === 'herb' ? 'glowing herbs' : 'ore veins'}. Each land needs more skill: ${p === 'fish' ? '0, 10, 20, 30, 60, 90' : '0, 10, 20, 30, 40, 60, 90'}.</p>`;
    }
  }
  E.prof.innerHTML = h;
}
let profTab = 'all';
E.prof.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.act === 'close') closePanels();
  if (b.dataset.craft) {
    const [p, i, n] = b.dataset.craft.split(':');
    craft(p, +i, +n || 1);
  }
  if (b.dataset.perk) {
    const [p, id] = b.dataset.perk.split(':');
    buyPerk(p, id);
  }
  if (b.dataset.ptab) {
    profTab = b.dataset.ptab;
    renderProf();
  }
});
function openPanel(el, fn) {
  const on = el.hidden;
  closePanels();
  if (on) {
    el.hidden = false;
    fn();
  }
}
