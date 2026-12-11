/* ---------- The hireling on screen: a party frame beside the hero's (health, level), and the hireling panel it opens,
   where gear is equipped and the tactics it carries are explained. Gear itself is in js/game/hirelings.js. ---------- */
const hStat = st =>
  [st.hp && `+${st.hp} health`, st.pow && `+${st.pow} power`, st.arm && `${pc(st.arm)} armour`, st.haste && `${pc(st.haste)} speed`]
    .filter(Boolean)
    .join(', ');
const hItem = it => `<b style="color:${RAR[it.r].c}">${esc(it.n)}</b>`;
const hTac = it => (it.tac ? `<br><span class="htac">${HTAC[it.tac].n}:</span> ${HTAC[it.tac].d(HSTR[it.r])}` : '');
function renderHgr() {
  if (E.hgr.hidden || !pl) return;
  const h = homeData(),
    r = hireRec(),
    k = h.hire,
    bag = h.hbag || [];
  let o = `<div class="sh"><h3>${hire ? esc(hire.n) : 'Hireling'}</h3><button class="x" data-act="close" aria-label="Close">×</button></div>`;
  if (!r) o += '<p class="say">No hireling with you. Once Maren has fallen, Rook in the Lucky Lantern hires them out.</p>';
  else {
    const A = HIRES[k];
    o += `<p class="rw">${A.n}, level ${r.lvl}${r.lvl < pl.lvl ? ` · ${Math.floor((100 * r.xp) / hireNeed(r.lvl))}% to the next level` : ' · as experienced as you, for now'}</p>`;
    if (hire)
      o += `<p class="rw">Health <b>${hire.maxhp}</b> · Power <b>${Math.round(hire.pow)}</b> · Armour <b>${pc(hire.arm)}</b> · Speed <b>+${pc(hire.haste)}</b></p>`;
    o += '<div class="ph">Equipped</div><div class="list">';
    for (const s of r.eq && r.eq.heirloom ? [...HSLOTS, 'heirloom'] : HSLOTS) {
      const it = r.eq && r.eq[s];
      const choices = Object.keys(HTAC)
        .filter(id => HTAC[id].k === k && HTAC[id].s === s)
        .map(id => HTAC[id].n);
      o += it
        ? `<div class="li"><span>${HSLN[s]}: ${hItem(it)}<small>${hStat(it.st)}${hTac(it)}</small></span></div>`
        : `<div class="li"><span>${HSLN[s]}: <i>nothing</i><small>${s === 'armour' ? 'Armour adds health and armour.' : `Carries one tactic: ${choices.join(' or ')}.`}</small></span></div>`;
    }
    o += '</div>';
  }
  o += `<div class="ph">Carried (${bag.length}/40)</div>`;
  if (!bag.length)
    o += '<p class="rw">Monsters your hireling helps you kill sometimes drop gear for it: weapons and charms for its kind, and armour for any.</p>';
  else {
    const rows = bag
      .map((it, i) => [it, i, !it.hk || it.hk === k])
      .sort((a, b) => b[2] - a[2] || b[0].r - a[0].r || b[0].lvl - a[0].lvl);
    o +=
      '<div class="list">' +
      rows
        .map(([it, i, ok]) => {
          const cur = r && r.eq && r.eq[it.hs],
            up = ok && r && hgearScore(it) > hgearScore(cur);
          return `<div class="li${ok ? '' : ' dim'}"><span>${hItem(it)}<small>${HSLN[it.hs]}, level ${it.lvl}${it.hk ? `, for a ${HIRES[it.hk].n}` : ''} · ${hStat(it.st)}${up ? ' · <span class="up">upgrade</span>' : ''}${hTac(it)}</small></span><span class="seg">${ok && r ? `<button class="btn sm" data-hq="${i}">Equip</button>` : ''}<button class="btn sm alt" data-hx="${i}">${it.val} gold</button></span></div>`;
        })
        .join('') +
      '</div>';
  }
  E.hgr.innerHTML = o;
}
function hgrRefresh() {
  if (!E.hgr.hidden) renderHgr();
}
E.hgr.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  sfx('click');
  const d = b.dataset;
  if (d.act === 'close') return closePanels();
  if (d.hq != null) hgearEquip(+d.hq);
  if (d.hx != null) hgearScrap(+d.hx);
  renderHgr();
});
/* the party frame: shown while a hireling is with you; tap it for the panel */
const HF = { hp: mkBar('#hfhp'), n: $('#hfn'), lv: $('#hflv'), por: $('#hfpor') };
E.hf.addEventListener('click', () => openPanel(E.hgr, renderHgr));
listen('tick', () => {
  const on = !!(hire && pl && !cut);
  if (E.hf.hidden === on) E.hf.hidden = !on;
  if (!on) return;
  if (E.hf._h !== hire) {
    E.hf._h = hire;
    portrait(HF.por, 'folk', hire);
  }
  txt(HF.n, hire.n);
  txt(HF.lv, `Lv ${hire.lvl}`);
  setBar(HF.hp, hire.hp / hire.maxhp, hire.dead ? `Down ${Math.ceil(hire.rv)}s` : `${Math.ceil(hire.hp)} / ${hire.maxhp}`);
});
