/* ---------- Building a land on first visit, and travelling between lands. ---------- */
function buildMap(M) {
  if (M.mir) {
    buildMirrored(M);
    return;
  }
  M.wc = document.createElement('canvas');
  M.wc.width = M.w;
  M.wc.height = M.h;
  const g = M.wc.getContext('2d');
  g.translate(-(M.x0 || 0), -(M.y0 || 0)); // painters draw in world coordinates
  M.build(g, M);
  M.mm = document.createElement('canvas');
  M.mm.width = 320;
  M.mm.height = Math.round((320 * M.h) / M.w);
  M.mm.getContext('2d').drawImage(M.wc, 0, 0, M.mm.width, M.mm.height);
}
let tpArrive = 0;
/* travel: the land being left tidies up (rulesLeave), the hero moves, then systems react (listen('travel')) */
function travel(id, at) {
  rulesLeave(id);
  if (id === 'over') villageSync();
  enterMap(id, at);
  emit('travel', id, at);
}
function enterMap(id, at) {
  if (cvHold() && id !== 'road' && id !== 'capital') {
    err('The caravan needs you'); // riding to Mirenhalt (js/game/caravan.js)
    return;
  }
  if (SG.on && id !== 'over') {
    tpArrive = 0;
    err('Hearthmoor needs you');
    log("You can't leave while Hearthmoor burns.", 'cb');
    return;
  }
  if (MAP && MAP !== MAPS[id])
    for (const m of MAP.mobs) {
      if (m.temp) {
        m.gone = 1;
        continue;
      }
      if (m.state === 'chase' || m.state === 'return') {
        m.state = 'idle';
        m.x = m.hx;
        m.y = m.hy;
        m.hp = m.maxhp;
        m.sub = 0;
        m.dots = {};
        m.path = null;
        m.addT = m.novaT = m.gT = null;
        m.p2 = m.p3 = 0;
      }
    }
  if (MAP) MAP.mobs = MAP.mobs.filter(m => !m.gone);
  const M = MAPS[id];
  if (!M.wc) buildMap(M);
  MAP = M;
  WW = M.w;
  WH = M.h;
  WX0 = M.x0 || 0;
  WY0 = M.y0 || 0;
  wc = M.wc;
  mmBase = M.mm;
  mobs = M.mobs;
  npcs = M.npcs;
  nodes = M.nodes;
  projs = [];
  tgs = [];
  fx = [];
  parts = [];
  fts = [];
  totems = [];
  amb = [];
  curZone = null;
  if (pl) {
    if (id === 'sea') pl.fl.seaSeen = 1;
    if (id === 'sky') pl.fl.skySeen = 1;
  }
  if (pl) {
    if (!pl.visited.includes) pl.visited = [];
    if (!pl.visited.includes(id)) pl.visited.push(id);
    peddlerRoll(id);
    if (sheep) sheep = null;
  }
  if (pl) {
    const p = at || M.spawn;
    pl.x = p[0];
    pl.y = p[1];
    pl.map = id;
    pl.target = null;
    pl.auto = false;
    pl.moveTo = null;
    pl.path = null;
    pl.approach = false;
    pl.dash = null;
    pl.cast = null;
    pl.talkTo = null;
    closePanels();
    qtDirty = 1;
    save();
  }
  if (pl && id === 'over') onEnterOver();
  if (pl) lateTravel(id);
  const tp = tpArrive;
  tpArrive = 0;
  if (pl && id === 'over' && tp) siegeCheck();
}
function enterCrypt() {
  const M = MAPS.crypt;
  spawnMap(M);
  for (const n of M.npcs) if (n.k === 'chest') n.opened = 0;
  travel('crypt');
  banner('Hollowroot Crypt', 'Dungeon');
  log(
    'The crypt door grinds shut behind you. Somewhere below, a bell tolls. Enemies here stay dead until you leave.',
    'yell'
  );
}
