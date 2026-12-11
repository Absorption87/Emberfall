/* ---------- Shared interface pieces: tooltips, the ability book, cooldown sweeps, minimising panels, warnings. ---------- */
/* ability details, shared by the hover tooltip and the spellbook */
function abEst(ab) {
  const src = ab.use ? ab.use.toString() : '',
    m = src.match(/pl\.pow\*([\d.]+)(?:\+(\d+))?/),
    h = src.match(/heal\(pl\.maxhp\*([\d.]+)\)/),
    o = [];
  if (m && pl) {
    const v = Math.round((pl.pow * +m[1] + (+m[2] || 0)) * abMul(ab.id) * (1 + (te().dmgAll || 0))),
      hits = (src.match(/for\(let i=0;i<(\d)/) || [])[1];
    const dotOnly = /dot\(/.test(src) && !/dmgMob\(/.test(src);
    o.push(
      `About <b>${v}</b> damage${hits ? ` per hit, ${hits} hits` : ''}${dotOnly ? ' over time' : ''}${/aoe\(/.test(src) ? ' to each enemy hit' : ''}`
    );
  }
  if (h) o.push(`Heals <b>${Math.round(+h[1] * 100 * (1 + (te().heal || 0)))}%</b> of your health`);
  return o.join('. ');
}
function abInfo(ab, full) {
  const c = CL[pl.cls],
    rn = c.res.toLowerCase(),
    lock = pl.lvl < (ab.lv || 1),
    cd = ab.cd ? ab.cd * cdMul(ab.id) : 0;
  const row = [
    ab.cast ? `${(ab.cast / hasteF()).toFixed(1)} sec cast` : 'Instant',
    ab.self ? 'Self' : ab.range === 'm' ? 'Melee range' : ab.range ? `${ab.range} range` : '',
    ab.cost ? `${costOf(ab)} ${rn}` : ab.gen ? `Generates ${ab.gen} ${rn}` : 'No cost',
    cd ? `${cd < 10 ? cd.toFixed(1) : Math.round(cd)} sec cooldown` : 'No cooldown',
    ab.off ? 'Off the global cooldown' : '',
  ].filter(Boolean);
  const mods = [];
  const dm = abMul(ab.id),
    cm = cdMul(ab.id),
    km = costMul(ab.id);
  if (Math.abs(dm - 1) > 0.001) mods.push(`${dm > 1 ? '+' : ''}${Math.round((dm - 1) * 100)}% damage`);
  if (Math.abs(cm - 1) > 0.001) mods.push(`${Math.round((1 - cm) * 100)}% faster cooldown`);
  if (Math.abs(km - 1) > 0.001) mods.push(`${Math.round((1 - km) * 100)}% cheaper`);
  const est = abEst(ab);
  return `<b>${esc(ab.n)}</b>${ab.sub ? `<i class="tg">${esc(SUBS[ab.sub].n)}</i>` : ''}<span class="tr">${row.join(' · ')}</span>${esc(ab.d)}${est ? `<span class="te">${est}.</span>` : ''}${mods.length ? `<span class="tt2">From talents: ${mods.join(', ')}.</span>` : ''}${lock ? `<span class="tl">Unlocks at level ${ab.lv}.</span>` : ''}${full && ab.lv ? `<span class="tr">Learned at level ${ab.lv}</span>` : ''}`;
}
function tipFor(b) {
  const id = b.dataset.ab,
    L = myAB();
  if (/^\d+$/.test(id) && L[+id]) return abInfo(L[+id]);
  if (id === 'asc' && pl.lvl >= 30) return abInfo(ASC);
  return `<b>${esc(b.getAttribute('aria-label'))}</b>${esc(b.dataset.tip || '')}`;
}
E.bar.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse') return;
  const b = e.target.closest('.ab');
  if (b) showTip(b, 1);
});
E.bar.addEventListener('pointerout', e => {
  if (e.pointerType !== 'mouse') return;
  const b = e.target.closest('.ab');
  if (b && !b.contains(e.relatedTarget)) hideTip(0);
});
/* spellbook */
function renderBook() {
  if (E.book.hidden || !pl) return;
  const L = fullAB();
  const card = (ab, i) =>
    `<div class="sb${pl.lvl < (ab.lv || 1) ? ' lockd' : ''}"><span class="sbi" style="--c:${ab.col}">${svg(ab.ic)}</span><div class="tipc">${abInfo(ab, 1)}</div></div>`;
  let h = `<div class="sh"><h3>Spellbook</h3><button class="x" data-act="close" aria-label="Close">×</button></div><p class="rw">${esc(CL[pl.cls].name)}${pl.sub ? ' · ' + esc(SUBS[pl.sub].n) : ''}. Numbers update with your gear and talents.</p>`;
  h += '<div class="ph">Class abilities</div>' + AB[pl.cls].map(card).join('');
  h +=
    '<div class="ph">Path abilities</div>' +
    (pl.sub
      ? SUBS[pl.sub].ab.map(card).join('')
      : `<p class="rw">At level 20 you choose one of two paths: ${SUB_OF[pl.cls].map(k => `<b>${esc(SUBS[k].n)}</b>`).join(' or ')}. Each adds two abilities.</p>`);
  h +=
    '<div class="ph">Everyone</div>' +
    card(RECALL) +
    card(ASC) +
    (pl.nov
      ? card({
          n: CURIOS[pl.nov].n,
          ic: 'star',
          col: '#6a3a8a',
          cd: CURIOS[pl.nov].cd,
          self: 1,
          off: 1,
          d: CURIOS[pl.nov].d,
          lv: 1,
        })
      : '');
  E.book.innerHTML = h;
}
/* cooldowns: a strip of abilities that are recharging, a sweep on each button, and a flash when one is ready */
const cdPrev = {};
let cdFrame = 0;
function uiTick() {
  if (!pl) return;
  const L = myAB();
  L.forEach((ab, i) => {
    const b = bars[i];
    if (!b) return;
    const cdr = pl.cds[ab.id] || 0;
    if (cdPrev[ab.id] > 0.05 && cdr === 0 && ab.cd >= 4) {
      b.el.classList.remove('rdy');
      void b.el.offsetWidth;
      b.el.classList.add('rdy');
    }
    cdPrev[ab.id] = cdr;
    if (cdr > 0 && cdr < 3) txt(b.cd, cdr.toFixed(1));
  });
  if (++cdFrame % 4) return;
  const on = L.filter(ab => ab.cd >= 4 && (pl.cds[ab.id] || 0) > 0.3).map(ab => [
    ab.n,
    ab.ic,
    ab.col,
    pl.cds[ab.id],
    ab.cd * cdMul(ab.id),
  ]);
  if ((pl.cds.pot || 0) > 0.3) on.push(['Draught', 'potion', '#6a2a2a', pl.cds.pot, 45]);
  if ((pl.cds.recall || 0) > 0.3) on.push(['Return Rune', RECALL.ic || 'star', '#4a3a6a', pl.cds.recall, 90]);
  E.cds.innerHTML = on
    .map(
      ([n, ic, col, r, m]) =>
        `<span class="cdc" title="${esc(n)}" style="--c:${col}"><i>${svg(ic)}</i><b>${r < 10 ? r.toFixed(1) : Math.ceil(r)}</b><em style="transform:scaleX(${Math.max(0, Math.min(1, r / m)).toFixed(3)})"></em></span>`
    )
    .join('');
  const r = E.chat.getBoundingClientRect();
  if (r.width && !E.chat.classList.contains('min')) {
    Object.assign($('#chatMin').style, { left: r.right + 4 + 'px', top: r.top + 'px' });
  }
}
/* every window can be minimized to its title bar */
function addMin(p) {
  if (p.id === 'warn') return;
  const sh = p.querySelector(':scope > .sh');
  if (!sh || sh.querySelector('.mn')) return;
  const x = sh.querySelector('.x');
  const b = document.createElement('button');
  b.className = 'mn';
  b.setAttribute('aria-label', 'Minimize');
  b.textContent = '–';
  sh.insertBefore(b, x);
}
for (const p of document.querySelectorAll('.panel')) {
  addMin(p);
  new MutationObserver(() => addMin(p)).observe(p, { childList: true });
}
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('.mn');
    if (b) {
      e.stopPropagation();
      const p = b.closest('.panel');
      p.classList.toggle('min');
      b.textContent = p.classList.contains('min') ? '+' : '–';
      b.setAttribute('aria-label', p.classList.contains('min') ? 'Restore' : 'Minimize');
      return;
    }
    const h = e.target.closest('.panel.min > .sh h3');
    if (h) {
      const p = h.closest('.panel');
      p.classList.remove('min');
      const m = p.querySelector('.mn');
      if (m) m.textContent = '–';
    }
  },
  true
);
$('#chatMin').onclick = e => {
  e.stopPropagation();
  const m = E.chat.classList.toggle('min');
  const b = $('#chatMin');
  b.textContent = m ? 'Chat' : '–';
  b.classList.toggle('pill', m);
  if (m) Object.assign(b.style, { left: '', top: '' });
};
let warnCb = null;
function confirmBox2(title, text, ok, onOk, cancel) {
  const w = $('#warn');
  w.innerHTML = `<div class="sh"><h3>${esc(title)}</h3></div><p>${text}</p><div class="row"><button class="btn" data-w="ok">${esc(ok)}</button><button class="btn alt" data-w="no">${esc(cancel || 'Cancel')}</button></div>`;
  w.hidden = false;
  warnCb = onOk;
}
$('#warn').addEventListener('click', e => {
  const b = e.target.closest('[data-w]');
  if (!b) return;
  $('#warn').hidden = true;
  if (b.dataset.w === 'ok' && warnCb) warnCb();
  warnCb = null;
});
