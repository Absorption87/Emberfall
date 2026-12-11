/* ---------- The pack (bags) panel. ---------- */
const nearTrader = () =>
  pl && npcs.some(n => (n.k === 'trader' || n.vendor) && visNpc(n) && dist(pl, n) < TALK * 1.6);
/* everything that is not an upgrade: junk, and gear no better than what is worn in that slot */
let sellArm = 0;
const sellable = () =>
  pl.inv.filter(
    it => it.t === 'junk' || (it.slot && !it.uniq && pl.eq[it.slot] && score(it) <= score(pl.eq[it.slot]))
  );
function sellNonUp() {
  if (!nearTrader()) return;
  const sc = sellable();
  if (!sc.length) {
    err('Nothing to sell');
    return;
  }
  let g = 0,
    n = 0;
  for (const it of sc) {
    g += it.val * (it.count || 1);
    n += it.count || 1;
  }
  pl.inv = pl.inv.filter(it => !sc.includes(it));
  pl.gold += g;
  sfx('coin');
  log(`Sold ${n} item${n > 1 ? 's' : ''} that weren't upgrades, for ${g} gold.`, 'cb');
  sel = null;
  bagDirty = 1;
  qtDirty = 1;
  if (pl.talk) renderDlg();
  save();
}
function toggleBags(on) {
  const show = on === undefined ? E.bags.hidden : on;
  closePanels();
  E.bags.hidden = !show;
  bagDirty = 1;
}
function statLine(i) {
  if (!i.st) return '';
  const f = 1 + 0.12 * (i.rein || 0);
  return Object.entries(i.st)
    .map(
      ([k, v]) =>
        `+${k === 'pow' || k === 'sta' ? Math.round(v * f) : (v * f * 100).toFixed(1) + '%'} ${STN[k]}`
    )
    .join(', ');
}
function renderBags() {
  if (E.bags.hidden || !pl) return;
  $('#eq').innerHTML = SLOTS.map(s => {
    const it = pl.eq[s];
    return `<button class="eqs" data-eq="${s}" title="${it ? 'Click to unequip' : ''}"><span class="ico" style="color:${it ? rc(it) : '#4a5248'}">${svg(s === 'weapon' ? 'wpn' : s)}</span><span><small>${SLN[s]}${it ? ' · ' + statLine(it) : ''}</small><b style="color:${it ? rc(it) : 'var(--dim)'}">${it ? esc(dispName(it)) : 'Empty'}</b></span></button>`;
  }).join('');
  $('#st').innerHTML =
    `<span>Health <b>${pl.maxhp}</b></span><span>Power <b>${pl.pow}</b></span><span>Crit <b>${(pl.crit * 100).toFixed(1)}%</b></span><span>Armor <b>${Math.round(pl.arm * 100)}%</b></span>${pl.haste ? `<span>Haste <b>${(pl.haste * 100).toFixed(1)}%</b></span>` : ''}${pl.ls ? `<span>Lifesteal <b>${(pl.ls * 100).toFixed(1)}%</b></span>` : ''}${pl.spd ? `<span>Speed <b>+${Math.round(pl.spd * 100)}%</b></span>` : ''}`;
  let c = '';
  for (let i = 0; i < pl.bag; i++) {
    const it = pl.inv[i];
    const d = it && ITEMS[it.n];
    c += it
      ? `<button class="cell${sel === it.id ? ' on' : ''}" data-i="${i}" style="--rc:${rc(it)};${d ? `--ic:${d.col}` : ''}" aria-label="${esc(it.n)}">${svg(itIc(it))}${it.count > 1 ? `<em>${it.count}</em>` : ''}</button>`
      : `<button class="cell" disabled style="--rc:#2a332c" aria-label="Empty slot"></button>`;
  }
  $('#bg').innerHTML = c;
  const it = pl.inv.find(i => i.id === sel);
  let d = '<p class="rw">Select an item to see its details. Visit Tobb the Trader in Hearthmoor to sell.</p>';
  if (it) {
    const nt = nearTrader(),
      def = ITEMS[it.n];
    d = `<p><b style="color:${rc(it)}">${esc(dispName(it))}</b>${it.count > 1 ? ` ×${it.count}` : ''}</p>`;
    if (it.slot) {
      const cur = pl.eq[it.slot],
        dv = score(it) - score(cur);
      d += `<p class="rw">${RAR[it.r].n} ${SLN[it.slot].toLowerCase()} · item level ${lvNew(it.lvl)}${it.uniq ? ' · unique' : ''}</p><p>${statLine(it)}</p>${it.proc ? `<p class="proc">${PROC[it.proc]}</p>` : ''}<p class="${dv >= 0 ? 'up' : 'dn'}">${cur ? (dv >= 0 ? 'Upgrade over ' : 'Weaker than ') + esc(dispName(cur)) : 'Fills an empty slot'}</p><div class="row"><button class="btn" data-act="equip">Equip</button><button class="btn alt" data-act="sell" ${nt ? '' : 'disabled'}>Sell, ${it.val} gold</button><button class="btn alt danger" data-act="destroy">${destroyArm === it.id ? 'Really destroy?' : 'Destroy'}</button></div>`;
    } else {
      d += `<p class="rw">${def ? esc(def.d) : it.t === 'junk' ? `Poor quality. Worth ${it.val} gold each to a trader.` : 'A quest item.'}</p><div class="row">${it.t === 'cons' ? '<button class="btn" data-act="use">Use</button>' : ''}${it.t !== 'quest' ? `<button class="btn alt" data-act="sell" ${nt ? '' : 'disabled'}>Sell one, ${it.val} gold</button>${it.count > 1 ? `<button class="btn alt" data-act="sellall" ${nt ? '' : 'disabled'}>Sell all ${it.count}, ${it.val * it.count} gold</button>` : ''}` : ''}<button class="btn alt danger" data-act="destroy">${destroyArm === it.id ? 'Really destroy?' : 'Destroy'}</button></div>`;
    }
    if (!nt) d += '<p class="rw">Selling needs Tobb the Trader nearby.</p>';
  }
  if (nearTrader()) {
    const sc = sellable(),
      g = sc.reduce((a, i) => a + i.val * (i.count || 1), 0);
    if (sc.length || pl.inv.some(i => i.t === 'junk'))
      d += `<div class="row">${pl.inv.some(i => i.t === 'junk') ? '<button class="btn alt" data-act="selljunk">Sell all junk</button>' : ''}${sc.length ? `<button class="btn" data-act="sellnonup" title="Sells junk and every piece of gear that is no better than what you wear. Keeps potions, food, materials, quest items, boss uniques, and gear for empty slots.">${sellArm ? `Really sell ${sc.length} for ${g} gold?` : `Sell all non-upgrades (${sc.length}, ${g} gold)`}</button>` : ''}</div>`;
  }
  $('#sel').innerHTML = d;
  $('#gold').textContent = `${pl.gold} gold · ${pl.inv.length}/${pl.bag} slots`;
}
E.bags.addEventListener('click', e => {
  if (!pl) return;
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.act === 'closebags') {
    toggleBags(false);
    return;
  }
  if (b.dataset.i != null) {
    const it = pl.inv[+b.dataset.i];
    sel = it ? it.id : null;
    destroyArm = null;
    bagDirty = 1;
    return;
  }
  if (b.dataset.eq) {
    const s = b.dataset.eq,
      it = pl.eq[s];
    if (!it) return;
    if (pl.inv.length >= pl.bag) {
      err('Your pack is full');
      return;
    }
    delete pl.eq[s];
    pl.inv.push(it);
    stats();
    return;
  }
  if (b.dataset.act === 'selljunk') {
    sellJunk();
    return;
  }
  if (b.dataset.act === 'sellnonup') {
    if (!sellArm) {
      sellArm = 1;
      bagDirty = 1;
      later(4, () => {
        sellArm = 0;
        bagDirty = 1;
      });
      return;
    }
    sellArm = 0;
    sellNonUp();
    return;
  }
  const it = pl.inv.find(i => i.id === sel);
  if (!it) return;
  const a = b.dataset.act;
  if (a !== 'destroy') destroyArm = null;
  if (a === 'equip') {
    const old = pl.eq[it.slot];
    pl.eq[it.slot] = it;
    pl.inv.splice(pl.inv.indexOf(it), 1, ...(old ? [old] : []));
    sel = old ? old.id : null;
    stats();
    log(`Equipped ${link(it)}.`, 'cb');
    save();
  } else if (a === 'use') useItem(it);
  else if (a === 'sell') sellItem(it, 0);
  else if (a === 'sellall') sellItem(it, 1);
  else if (a === 'destroy') {
    destroyItem(it);
    return;
  }
  bagDirty = 1;
});
