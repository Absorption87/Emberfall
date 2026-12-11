/* ---------- Walking from one map into the next: Hearthmoor and the acts' own maps. ---------- */
/* Each act's land is its own map (data/lands/green.js, hills.js, south.js), sharing Hearthmoor's world coordinates.
   A map lists the edges you can walk off (M.edges: side n, s, w or e, the stretch a along that side, and the map it
   leads to). Walking off one shows a loading screen, then you come out at the matching spot just inside the other
   map's facing edge. Only one of these big outdoor maps keeps its picture at a time (BIG_MAPS), so a phone never
   holds more than one. */
/* how close to an edge counts as walking off it: the hero is held 50 from the top edge and 20 from the others
   (js/game/player.js), and walkExact keeps 16 to 30 clear */
const EDGE_HIT = { n: 66, s: 46, w: 46, e: 46 };
const EDGE_IN = 110; // how far inside the next map you come out
const BIG_MAPS = ['over', 'green', 'hills', 'south', 'road', 'capital']; // Saga 2's maps too, so a phone holds one
const EDGE_TITLE = {
  over: ['Hearthmoor', 'Home'],
  green: ['The Greenmarch', 'Act 2'],
  hills: ['The Lost Hills', 'Act 3'],
  south: ['The Burnt South', 'Act 4'],
};
let edgeBusy = 0;
function edgeAt(M, x, y) {
  for (const E of M.edges || []) {
    const along = E.side === 'n' || E.side === 's' ? x : y;
    if (along < E.a[0] || along > E.a[1]) continue;
    if (
      (E.side === 'n' && y < M.y0 + EDGE_HIT.n) ||
      (E.side === 's' && y > M.y0 + M.h - EDGE_HIT.s) ||
      (E.side === 'w' && x < M.x0 + EDGE_HIT.w) ||
      (E.side === 'e' && x > M.x0 + M.w - EDGE_HIT.e)
    )
      return E;
  }
  return null;
}
/* where you come out: the matching spot inside the other map's facing edge, or the nearest open ground to it,
   looking further in first and then to either side */
function edgeArrive(E, x, y) {
  const T = MAPS[E.to],
    [ix, iy] = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }[E.side];
  const bx = ix ? (ix < 0 ? T.x0 + T.w - EDGE_IN : T.x0 + EDGE_IN) : x,
    by = iy ? (iy < 0 ? T.y0 + T.h - EDGE_IN : T.y0 + EDGE_IN) : y;
  for (let d = 0; d <= 360; d += 12)
    for (let o = 0; o <= 600; o += 12)
      for (const s of o ? [1, -1] : [1]) {
        const px = bx + ix * d + (ix ? 0 : s * o),
          py = by + iy * d + (iy ? 0 : s * o);
        if (walkExact(T, px, py) && walkExact(T, px + 12, py) && walkExact(T, px - 12, py)) return [px, py];
      }
  return T.spawn;
}
/* a plain screen while a map is built or swapped: the place's name over the dark */
function loadScreen(on, id) {
  let el = document.getElementById('loadscr');
  if (!el) {
    el = document.createElement('div');
    el.id = 'loadscr';
    el.style.cssText =
      'position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;' +
      'background:#0c0a0e;color:#f4e2b8;font-family:Georgia,serif;transition:opacity .35s;pointer-events:none;opacity:0';
    document.body.appendChild(el);
  }
  if (on) {
    const [t, s] = EDGE_TITLE[id] || [MAPS[id].n, ''];
    el.innerHTML = `<b style="font-size:34px;letter-spacing:.5px">${t}</b><span style="margin-top:8px;font:14px sans-serif;opacity:.7">${s}</span>`;
    el.style.transition = 'none';
    el.style.opacity = 1;
  } else {
    el.style.transition = 'opacity .35s';
    el.style.opacity = 0;
  }
}
/* travel with the loading screen up while the next map is built, letting go of the last big map's picture */
function loadTravel(id, at) {
  edgeBusy = 1;
  loadScreen(1, id);
  setTimeout(() => {
    /* let go of every big picture but the one being entered before building it, so two are never held at once */
    if (BIG_MAPS.includes(id)) {
      for (const k of BIG_MAPS) if (k !== id) MAPS[k].wc = null;
      if (MAP && MAP.id !== id && BIG_MAPS.includes(MAP.id)) wc = null;
    }
    travel(id, at);
    if (!MAP.wc) buildMap(MAP); // the way was refused (the siege): the map you are still in needs its picture back
    wc = MAP.wc;
    mmBase = MAP.mm;
    setTimeout(() => {
      loadScreen(0);
      edgeBusy = 0;
    }, 250);
  }, 40);
}
listen('tick', () => {
  if (edgeBusy || !pl || pl.dead || cut || !MAP || !MAP.edges || (typeof SG !== 'undefined' && SG.on)) return;
  const E = edgeAt(MAP, pl.x, pl.y);
  if (!E) return;
  loadTravel(E.to, edgeArrive(E, pl.x, pl.y));
});
