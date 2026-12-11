/* ---------- The bestiary: a page for every creature, filled in as you kill them (pl.best = {kind: kills}).
   First kill: its name, picture, level and where it lives. 10 kills: its lore and how it fights.
   30 kills: mastered, and you deal 5% more damage to its kind (dmgMob asks bestMul). Rare creatures and
   bosses tell you everything at the first kill. Words are in data/bestiary.js. ---------- */
const BEST_LORE = 10,
  BEST_MASTER = 30,
  BEST_BONUS = 0.05;
const bestKinds = () => Object.keys(MT).filter(k => !MT[k].dummy && !MT[k].mech);
const bestBig = k => !!(MT[k].elite || MT[k].rare || MT[k].hp[1] === 0);
/* 0 unknown, 1 seen, 2 lore, 3 mastered */
function bestTier(k) {
  const n = (pl && pl.best && pl.best[k]) || 0;
  if (!n) return 0;
  if (bestBig(k)) return 3;
  return n >= BEST_MASTER ? 3 : n >= BEST_LORE ? 2 : 1;
}
const bestMul = m => (m && m.k && pl && pl.best && !bestBig(m.k) && (pl.best[m.k] || 0) >= BEST_MASTER ? 1 + BEST_BONUS : 1);
/* where a creature lives: the lands (and zones) whose monster groups hold it */
let BEST_HOME = null;
function bestHome(k) {
  if (!BEST_HOME) {
    BEST_HOME = {};
    for (const id in MAPS) {
      const M = MAPS[id];
      for (const g of M.groups || []) {
        const z = M.zones && M.zones.length > 1 ? zoneIn(M, (g[2] + g[3]) / 2, (g[4] + g[5]) / 2) : null,
          w = z && z.n !== M.n ? `${M.n}: ${z.n}` : M.n;
        (BEST_HOME[g[0]] = BEST_HOME[g[0]] || new Set()).add(w);
      }
    }
  }
  if (BWHERE[k]) return BWHERE[k];
  const s = BEST_HOME[k];
  return s ? [...s].slice(0, 3).join('; ') : 'Somewhere out there';
}
/* the book's chapters, in the order you meet them */
function bestLand(k) {
  if (MT[k].home) return MT[k].home; // a creature that only comes with an event names its chapter
  for (const id of ['over', 'crypt', 'deep', 'sea', 'sky', 'cinder', 'star', 'sanc'])
    if (MAPS[id] && (MAPS[id].groups || []).some(g => g[0] === k)) return id;
  if (MT[k].siege || k === 'champion' || k === 'risen') return 'over';
  if (k === 'spiderling') return 'deep';
  if (k === 'ewisp' || k === 'maren') return 'sanc';
  return 'over';
}
listen('kill', m => {
  if (!pl || !m || !m.k || !MT[m.k] || MT[m.k].dummy || MT[m.k].mech) return;
  pl.best = pl.best || {};
  const k = m.k,
    before = bestTier(k);
  pl.best[k] = (pl.best[k] || 0) + 1;
  const after = bestTier(k);
  if (after === before) return;
  const nm = MT[k].n;
  if (before === 0) log(`Bestiary: a new page, <b>${nm}</b>.`, 'q');
  if (after === 2) log(`Bestiary: you have learned the ways of the <b>${nm}</b>.`, 'q');
  if (after === 3 && !bestBig(k)) {
    log(`Bestiary: <b>${nm}</b> mastered. You deal ${Math.round(BEST_BONUS * 100)}% more damage to them.`, 'q');
    ft(pl, 'Mastered!', '#f2c14e', 1);
  }
  if (!E.best.hidden) renderBest();
});
let bestTab = 'over';
function renderBest() {
  if (E.best.hidden || !pl) return;
  const all = bestKinds(),
    seen = all.filter(k => bestTier(k)).length,
    mast = all.filter(k => bestTier(k) === 3 && !bestBig(k)).length,
    lands = ['over', 'crypt', 'deep', 'sea', 'sky', 'sanc', 'cinder', 'star', 'road'].filter(id => all.some(k => bestLand(k) === id)),
    name = id => (id === 'over' ? 'Hearthmoor' : MAPS[id] ? MAPS[id].n : id);
  if (!lands.includes(bestTab)) bestTab = lands[0];
  let o = `<div class="sh"><h3>Bestiary</h3><button class="x" data-act="close" aria-label="Close">×</button></div>
   <p class="rw">${seen} of ${all.length} creatures found · ${mast} mastered. Every kill fills in a page: the name at the first, the lore at ${BEST_LORE}, mastery at ${BEST_MASTER} (+${Math.round(BEST_BONUS * 100)}% damage to that kind).</p>
   <div class="seg btabs">${lands.map(id => `<button class="btn sm ${id === bestTab ? '' : 'alt'}" data-bt="${id}">${name(id)}</button>`).join('')}</div><div class="list bestl">`;
  for (const k of all.filter(k => bestLand(k) === bestTab).sort((a, b) => MT[a].lv[0] - MT[b].lv[0])) {
    const d = MT[k],
      t = bestTier(k),
      n = (pl.best && pl.best[k]) || 0,
      big = bestBig(k);
    if (!t) {
      o += `<div class="li bpage unk"><canvas class="bpor" width="96" height="96" data-k="${k}" data-u="1"></canvas><span><b>???</b><small>Not yet met. Level ${d.lv[0]}${d.lv[1] !== d.lv[0] ? '–' + d.lv[1] : ''}.</small></span></div>`;
      continue;
    }
    const next = big ? '' : t === 1 ? `${n} / ${BEST_LORE} for its lore` : t === 2 ? `${n} / ${BEST_MASTER} to master` : `<span class="up">Mastered: +${Math.round(BEST_BONUS * 100)}% damage</span>`,
      pct = big ? 1 : t === 1 ? n / BEST_LORE : t === 2 ? n / BEST_MASTER : 1,
      lore = GUARD[k] ? `Once ${GUARD[k].was}.` : BLORE[k] || '',
      traits = [d.rng ? 'Attacks from range' : '', BTRAIT[d.ai] || '', d.boom ? 'Bursts when it dies' : '', d.elite ? 'Guardian' : d.rare ? 'Rare' : ''].filter(Boolean);
    o += `<div class="li bpage"><canvas class="bpor" width="96" height="96" data-k="${k}"></canvas><span><b>${d.n}</b>
      <small>Level ${lvNew(d.lv[0])}${lvNew(d.lv[1]) !== lvNew(d.lv[0]) ? '–' + lvNew(d.lv[1]) : ''} · ${bestHome(k)} · ${n} defeated</small>
      ${t >= 2 ? `<small class="blore">${lore}${traits.length ? `<br><i>${traits.join(' · ')}</i>` : ''}</small>` : ''}
      ${next ? `<small>${next}</small>` : ''}${big ? '' : `<i class="bbar"><i style="width:${Math.round(pct * 100)}%"></i></i>`}</span></div>`;
  }
  E.best.innerHTML = o + '</div>';
  for (const c of E.best.querySelectorAll('canvas.bpor')) {
    const k = c.dataset.k,
      d = MT[k];
    try {
      portrait(c, d.spr || k, { k, d, s: d.s, sz: d.sz, ph: 0, f: 1 });
    } catch (_) {}
    if (c.dataset.u) {
      /* not yet met: only a silhouette */
      const g = c.getContext('2d');
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = 'rgba(8,8,10,.92)';
      g.fillRect(0, 0, 96, 96);
      g.globalCompositeOperation = 'source-over';
    }
  }
}
E.best.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  sfx('click');
  if (b.dataset.act === 'close') return closePanels();
  if (b.dataset.bt) {
    bestTab = b.dataset.bt;
    renderBest();
  }
});
ACTIONS.best = () => openPanel(E.best, renderBest);
$('#bBest').onclick = () => openPanel(E.best, renderBest);
