/* ---------- Achievements. ---------- */
/* achievements */
let achT = 0;
function checkAch() {
  if (!pl) return;
  for (const [id, n, d, f] of ACH) {
    if (pl.ach[id]) continue;
    let ok = false;
    try {
      ok = f(pl);
    } catch (_) {}
    if (ok) {
      pl.ach[id] = 1;
      toast(`Achievement: ${n}`, d);
      sfx('ach');
      log(`<b>Achievement unlocked:</b> ${n}`, 'q');
      if (!E.ach.hidden) renderAch();
    }
  }
}
function renderAch() {
  if (E.ach.hidden || !pl) return;
  const n = ACH.filter(a => pl.ach[a[0]]).length;
  E.ach.innerHTML =
    `<div class="sh"><h3>Achievements</h3><button class="x" data-act="close" aria-label="Close">×</button></div><p class="rw">${n} of ${ACH.length} unlocked</p><div class="list">` +
    ACH.map(
      ([id, nm, d]) =>
        `<div class="li ach${pl.ach[id] ? ' got' : ''}"><span><b>${nm}</b><small>${d}</small></span><span class="badge">${pl.ach[id] ? '✓' : ''}</span></div>`
    ).join('') +
    '</div>';
}
