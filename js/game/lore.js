/* ---------- Echo stones and the lore book; last words of the guardians. ---------- */
/* echo stones and Warden's Insight */
const lore = () => pl.lore || (pl.lore = {});
const echoCount = k => GUARD[k].echoes.filter(e => lore()[e.id]).length;
const hasInsight = k => !!(GUARD[k] && pl && echoCount(k) === GUARD[k].echoes.length);
function readEcho(n) {
  const g = GUARD[n.guard],
    e = g.echoes.find(x => x.id === n.echo),
    fresh = !lore()[e.id];
  if (fresh) {
    lore()[e.id] = 1;
    sfx('quest');
    ring(n.x, n.y, 70, `rgb(${n.rgb})`);
    burst(n.x, n.y - 30, `rgb(${n.rgb})`, 20, 70);
  }
  closePanels();
  pl.talk = n;
  dlgMode = 'page';
  E.dlg.hidden = false;
  const c = echoCount(n.guard),
    all = c === g.echoes.length;
  E.dlg.innerHTML =
    `<div class="sh"><h3>${esc(e.t)}</h3><button class="x" data-act="close" aria-label="Close">×</button></div><p class="rw">An echo of ${esc(g.n.split(',')[0])}</p><p class="lore">${esc(e.txt)}</p>` +
    `<p class="rw">${c} of ${g.echoes.length} echoes of this guardian found.${all ? ` <b style="color:var(--gold)">Warden's Insight:</b> knowing their story, you deal 10% more damage to ${esc(g.n.split(',')[0])} and take 10% less from them.` : ''}</p>` +
    `<div class="row"><button class="btn alt sm" data-act="lorebook">Open the Guardians book</button></div>`;
  if (fresh) {
    if (all) log(`<b>Warden's Insight:</b> you know the story of ${g.n.split(',')[0]} now.`, 'q');
    for (const q of QUESTS) checkQ(q);
    qtDirty = 1;
    save();
  }
}
function renderLore() {
  if (E.lore.hidden || !pl) return;
  let h = `<div class="sh"><h3>The Guardians</h3><button class="x" data-act="close" aria-label="Close">×</button></div><p class="rw">Echo stones in each land remember the wardens who held the Ember. Read them all to gain Warden's Insight against that guardian.</p>`;
  for (const k of GUARD_ORDER) {
    const g = GUARD[k],
      c = echoCount(k);
    lore();
    h += `<div class="ph">${esc(g.n)}<span>${c}/${g.echoes.length}${c === g.echoes.length ? ' · Insight' : ''}</span></div>`;
    h += c ? `<p class="rw">Once ${esc(g.was)}.</p>` : '<p class="rw">Nothing known yet.</p>';
    for (const e of g.echoes)
      h += lore()[e.id]
        ? `<p class="lore"><b>${esc(e.t)}.</b> ${esc(e.txt)}</p>`
        : `<p class="rw">An echo stone in ${esc(MAPS[g.map].n)} still waits to be read.</p>`;
    const L = lastWords(k);
    if (pl.lore['last_' + k] && L) h += `<p class="lore"><b>Last memory.</b> ${esc(L)}</p>`;
  }
  E.lore.innerHTML = h;
}
const lastWords = k =>
  k === 'gullet'
    ? pl.fl.beacon || isDone('beacon')
      ? "The serpent's great eye finds yours. 'The light,' she says. 'Is the light lit?' You tell her yes, the beacon burns on the northern isle. Gulla closes her eye, and the lagoon goes still."
      : "The serpent's great eye finds yours. 'The light,' she says. 'Is the light lit?' You don't know what to tell her. She sinks before you can decide."
    : GUARD[k].last;
