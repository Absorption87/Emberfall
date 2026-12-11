/* ---------- Game state shared by every system: the hero (pl), the current land, entity lists, the camera, DOM references (E), the dialog action registry (SYS_ACT). ---------- */
let pl = null,
  MAP = null,
  WW = 2400,
  WH = 1800,
  WX0 = 0, // the open land's left and top edges: a land that grew north or west reaches into negative coordinates
  WY0 = 0,
  wc = null,
  mmBase = null,
  mobs = [],
  npcs = [],
  nodes = [],
  fx = [],
  parts = [],
  fts = [],
  projs = [],
  tgs = [],
  amb = [],
  totems = [],
  T = 0,
  cam = { x: 300, y: 500 },
  sc = 1,
  dpr = 1,
  cw = 0,
  ch = 0,
  shake = 0,
  qs = {},
  keys = {},
  hover = null,
  curZone = null,
  qtDirty = 1,
  bagDirty = 1,
  sel = null,
  IID = 1,
  bars = [],
  lastSave = 0,
  pathBudget = 3,
  exT = 0,
  cut = null,
  dlgMode = '';
const E = {
  walk: $('#walk'),
  book: $('#book'),
  tree: $('#tree'),
  cds: $('#cds'),
  lore: $('#lore'),
  tal: $('#tal'),
  ach: $('#ach'),
  cur: $('#cur'),
  hgr: $('#hgr'),
  best: $('#best'),
  hf: $('#hf'),
  set: $('#set'),
  hud: $('#hud'),
  ppor: $('#ppor'),
  pn: $('#pn'),
  plv: $('#plv'),
  tf: $('#tf'),
  tpor: $('#tpor'),
  tn: $('#tn'),
  tlv: $('#tlv'),
  ttag: $('#ttag'),
  zn: $('#zn'),
  mm: $('#mm'),
  qt: $('#qt'),
  err: $('#err'),
  bn: $('#banner'),
  bt: $('#bt'),
  bs: $('#bs'),
  chat: $('#chat'),
  cast: $('#cast'),
  castf: $('#castf'),
  castn: $('#castn'),
  bar: $('#bar'),
  bags: $('#bags'),
  dlg: $('#dlg'),
  qlog: $('#qlog'),
  prof: $('#prof'),
  buffs: $('#buffs'),
  rune: $('#bRune .cd'),
};
const mkBar = id => ({ i: $(id + ' i'), s: $(id + ' span'), el: $(id) });
E.php = mkBar('#php');
E.pres = mkBar('#pres');
E.thp = mkBar('#thp');
E.xp = mkBar('#xpb');
const mmc = E.mm.getContext('2d');
const txt = (el, v) => {
  v = String(v);
  if (el._v !== v) {
    el._v = v;
    el.textContent = v;
  }
};
const html = (el, v) => {
  if (el._h !== v) {
    el._h = v;
    el.innerHTML = v;
  }
};
const setBar = (b, p, s) => {
  const v = `scaleX(${clamp(p || 0, 0, 1).toFixed(3)})`;
  if (b.i._w !== v) {
    b.i._w = v;
    b.i.style.transform = v;
  }
  txt(b.s, s);
};
const hd = e => HEAD[e.spr || e.k] || 30;
const walk = (x, y) => walkIn(MAP, x, y);
const zoneAt = (x, y) => zoneIn(MAP, x, y == null ? (pl ? pl.y : 0) : y);
const fl = () => (pl ? pl.fl : {});
const qById = id => QUESTS.find(q => q.id === id);
const isDone = id => qs[id] && qs[id].st === 'done';
/* Saga 1's story is done: every built main quest, not counting Saga 2's prologue (pro), which only opens after it */
const allDone = () => pl && QUESTS.filter(q => q.main && !q.pro && (typeof qBuilt !== 'function' || qBuilt(q))).every(q => isDone(q.id));
const visNpc = n => {
  if (typeof npcVis2 === 'function') {
    const r = npcVis2(n);
    if (r != null) return r;
  }
  if (n.show && !(typeof showOK === 'function' && showOK(n.show))) return false;
  if (SG.on && n.sgHide) return false;
  if (n.k === 'trapped' && !SG.on) return false;
  if (n.id === 'elder' && pl && pl.fl.reveal) return false;
  if (n.page && pl && pl.pages.includes(n.page)) return false;
  if (n.quest) {
    const st = qs[n.quest];
    return !!(st && st.st === 'active' && !st.c[0]);
  }
  if (n.id === 'crypt' && pl && pl.lvl < LV_CRYPT && !qs.crypt) return true;
  return true;
};
/* actions behind dialog buttons (data-x). Other files add their own: SYS_ACT.name=d=>{...} */
/* the 3D view, when it is on (js/gfx3d/view3d.js sets it); the main loop and pointer input ask it first */
let R3 = null;
const SYS_ACT = {};
