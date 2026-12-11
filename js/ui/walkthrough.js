/* ---------- The walkthrough panel (text in data/walkthrough.js). ---------- */
const walkFmt = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
function renderWalk() {
  if (E.walk.hidden) return;
  let h = `<div class="sh"><h3>Walkthrough</h3><button class="x" data-act="close" aria-label="Close">×</button></div><p class="rw">A guide through Saga 1, Acts 1 to 4, chapter by chapter. Chapters marked as spoilers are folded away until you open them.</p>`;
  WALK.forEach((c, i) => {
    if (c.later) return; // chapters for acts not built yet (data/acts.js)
    let body = '',
      list = false;
    const mir = c.land && MAPS[c.land].mir;
    for (const l0 of c.l) {
      const l = mir ? swapEW(l0) : l0;
      if (l.startsWith('- ')) {
        if (!list) {
          body += '<ul class="wl">';
          list = true;
        }
        body += `<li>${walkFmt(l.slice(2))}</li>`;
      } else {
        if (list) {
          body += '</ul>';
          list = false;
        }
        body += `<p>${walkFmt(l)}</p>`;
      }
    }
    if (list) body += '</ul>';
    h += `<details class="wk"${i === walkOpen ? ' open' : ''} data-wi="${i}"><summary><b>${esc(c.t)}</b><span>${esc(c.lv)}${c.s ? ' · spoiler' : ''}</span></summary>${body}</details>`;
  });
  E.walk.innerHTML = h;
}
let walkOpen = 0;
