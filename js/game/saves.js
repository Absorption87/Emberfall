/* ---------- Characters and saves: save slots, new heroes, loading, New Game+, save codes. ---------- */
const serial = () =>
  pl
    ? {
        v: 3,
        cls: pl.cls,
        lvl: pl.lvl,
        xp: pl.xp,
        gold: pl.gold,
        inv: pl.inv,
        eq: pl.eq,
        qs,
        fl: pl.fl,
        map: pl.map,
        x: Math.round(pl.x),
        y: Math.round(pl.y),
        prof: pl.prof,
        pages: pl.pages,
        bag: pl.bag,
        buffs: pl.buffs,
        st: pl.st,
        tal: pl.tal,
        ach: pl.ach,
        curios: pl.curios,
        look: pl.look,
        mods: pl.mods,
        nov: pl.nov,
        tut: pl.tut,
        mount: pl.mount,
        ng: pl.ng,
        visited: pl.visited,
        lore: pl.lore,
        tal2: pl.tal2,
        sub: pl.sub,
        perks: pl.perks,
        home: pl.home,
        best: pl.best,
        lang: pl.lang, // Sevari learned (js/game/lang.js)
        vv: 3,
        lootv: 1,
        hillv: 1,
        mapv: 2,
        learn: pl.learn,
        fog: typeof fogPack === 'function' ? fogPack() : pl.fog,
        name: pl.name,
        seed: pl.seed,
        t: Date.now(),
      }
    : {};
function save() {
  if (!pl) return;
  try {
    localStorage.setItem(slotKey(slot), JSON.stringify(serial()));
  } catch (_) {}
}
window.claude?.hot?.snapshot?.(() => serial());
function migrate(sv) {
  /* Act 3's "Kites over the Flock" first shipped under the id of a classic sky quest; Saga 2 is not built, so
     any 'kites' in a Sagas save is the Act 3 one */
  if (sv.qs && sv.qs.kites && !sv.qs.flock && !sv.qs.harpies) {
    sv.qs.flock = sv.qs.kites;
    delete sv.qs.kites;
  }
  /* the loot ladder (data/acts.js) came after the first Sagas saves: once, re-forge gear above the hero's tier down
     to it and shrink the old, oversized affixes (and any random special ability) */
  if (!sv.lootv) {
    sv.lootv = 1;
    let cap = 1;
    for (const [f, r] of LADDER) if (sv.fl && sv.fl[f]) cap = r;
    const nA = [0, 0, 1, 2, 2, 3];
    const reforge = it => {
      if (!it || !it.st || !it.slot) return;
      if (it.st.ls) it.st.ls = +(it.st.ls * 0.25).toFixed(3);
      if (it.st.crit) it.st.crit = +(it.st.crit * 0.57).toFixed(3);
      if (it.st.haste) it.st.haste = +(it.st.haste * 0.56).toFixed(3);
      if (it.uniq || !(it.r > cap)) return;
      const k = RAR[cap].m / RAR[it.r].m;
      for (const s of ['pow', 'sta']) if (it.st[s]) it.st[s] = Math.max(1, Math.round(it.st[s] * k));
      if (it.st.arm) it.st.arm = +(it.st.arm * k).toFixed(4);
      const aff = ['crit', 'haste', 'ls', 'spd'].filter(s => it.st[s]);
      for (const s of aff.slice(nA[cap])) delete it.st[s];
      delete it.proc;
      it.n = it.n.replace(/^\S+('s)?\s/, pick(PRE[cap]) + ' ');
      it.r = cap;
      it.val = Math.round((it.val || 1) * k);
    };
    for (const it of sv.inv || []) reforge(it);
    for (const k in sv.eq || {}) reforge(sv.eq[k]);
  }
  const inv = [];
  for (const it of sv.inv || []) {
    if (it.type === 'pot') {
      inv.push({ id: it.id, n: 'Healing Draught', count: it.count || 1, t: 'cons', r: 1, val: 4 });
      continue;
    }
    if (it.slot === 'junk') {
      inv.push({ id: it.id, n: it.n, count: it.count || 1, t: 'junk', r: 0, val: it.val || 1 });
      continue;
    }
    if (it.slot && !it.st)
      it.st = { pow: it.pow || 0, sta: it.sta || 0, crit: it.crit || 0, arm: it.arm || 0 };
    inv.push(it);
  }
  for (const k in sv.eq || {}) {
    const it = sv.eq[k];
    if (it && !it.st) it.st = { pow: it.pow || 0, sta: it.sta || 0, crit: it.crit || 0, arm: it.arm || 0 };
  }
  const q = {};
  for (const id in sv.qs || {}) {
    const s = sv.qs[id],
      Q = qById(id);
    if (!Q) continue;
    q[id] = {
      st: s.st,
      c: Array.isArray(s.c)
        ? s.c
        : Q.o.map((o, i) => (i === Q.o.length - 1 ? s.c || 0 : s.st === 'done' ? o.n : 0)),
      told: s.told,
    };
  }
  return Object.assign(sv, { inv, qs: q });
}
function newChar(cls, sv) {
  fogReset();
  /* world seed: keep the saved one, or roll a new one for a new hero */
  const seed = sv && sv.cls === cls ? sv.seed | 0 : 1 + Math.floor(Math.random() * SEEDS);
  applySeed(seed);
  pl = {
    cls,
    lvl: 1,
    xp: 0,
    gold: 0,
    inv: [],
    eq: {},
    fl: {},
    prof: {},
    pages: [],
    buffs: {},
    bag: 16,
    learn: {},
    procs: [],
    map: 'over',
    x: 410,
    y: 975,
    r: 11,
    f: 1,
    ph: 0,
    hp: 1,
    res: 0,
    cds: {},
    gcd: 0,
    swing: 0,
    lc: -99,
    auto: false,
    target: null,
    k: cls,
    s: 1,
    sz: 11,
    cp: 0,
    st: { kills: 0, quests: 0, crafts: 0, fish: 0, herbs: 0, ores: 0, deaths: 0, bigcrit: 0 },
    tal: {},
    ach: {},
    curios: [],
    look: {},
    mods: {},
    nov: null,
    tut: { i: 0 },
    mount: 0,
    ng: 0,
    visited: [],
    lore: {},
    tal2: {},
    sub: null,
    perks: {},
  };
  TE = null;
  sheep = null;
  let at = null,
    map = 'over';
  if (sv && sv.cls === cls) {
    sv = migrate(sv);
    Object.assign(pl, {
      lvl: sv.lvl || 1,
      xp: sv.xp || 0,
      gold: sv.gold || 0,
      inv: sv.inv,
      eq: sv.eq || {},
      fl: sv.fl || {},
      prof: sv.prof || {},
      pages: sv.pages || [],
      bag: sv.bag || 16,
      buffs: sv.buffs || {},
    });
    for (const k of ['ach', 'look', 'mods', 'visited', 'lore', 'tal2', 'perks', 'home', 'best', 'lang'])
      if (sv[k]) pl[k] = sv[k];
    pl.learn = sv.learn || null; // null: a hero from before Varn's lessons keeps what their level gave (lessonsInit)
    pl.fog = sv.fog || {};
    pl.fl.sparring = pl.fl.trialfight = 0;
    pl.sub = sv.sub && SUBS[sv.sub] && SUBS[sv.sub].c === cls ? sv.sub : null;
    if (((sv.tree && Object.keys(sv.tree).length) || (sv.tal && Object.keys(sv.tal).length)) && !sv.tal2)
      setTimeout(
        () =>
          log(
            '<b>Talents have been redesigned:</b> a choice of three at levels 5, 10, 15, 20, 25 and 30. Open Talents to choose.',
            'q'
          ),
        3000
      );
    Object.assign(pl.st, sv.st || {});
    pl.curios = sv.curios || [];
    pl.nov = sv.nov || null;
    pl.mount = sv.mount || 0;
    pl.ng = sv.ng || 0;
    pl.tut = sv.tut || { i: null, done: 1 };
    if (pl.tut.i != null) pl.tut.i = 0;
    TE = null;
    qs = sv.qs || {};
    lessonsInit();
    if (qs.boss && (qs.boss.st === 'done' || (qs.boss.c && qs.boss.c[0] >= 1))) pl.fl.grim = 1;
    map = MAPS[sv.map] ? sv.map : 'over';
    if (sv.x) at = [sv.x, sv.y];
    /* the Lost Hills grew west (js/world/lands/west.js): a hero saved out in the old hills strip goes to the Watch's
       camp by the hill gate, or, from past the camp, to the road just short of Stonemoot, which moved deep into the moors */
    if (!sv.hillv && map === 'over' && at && at[0] < -150 && at[1] > 0 && at[1] < 1840)
      at = at[0] < -400 ? [WROAD[WROAD.length - 2][0], WROAD[WROAD.length - 2][1]] : [-260, 912];
    /* Hearthmoor grew 600 wide (version 2): everything east of the old palisade moved over */
    if (at && map === 'over' && !sv.vv && at[0] >= 606) at[0] += 600;
    /* version 3: the five regions grew 1.16 each way, and the wilds east of Hearthmoor stretched 1.35 */
    if (at && (sv.vv || 0) < 3) {
      if (['deep', 'sea', 'sky', 'cinder', 'star'].includes(map))
        at = [Math.round(at[0] * 1.16), Math.round(at[1] * 1.16)];
      if (map === 'over' && at[0] >= 1206) at[0] = Math.round(1206 + (at[0] - 1206) * 1.35);
    }
    /* each later act became its own map in the same coordinates (data/lands/green.js, hills.js, south.js): a hero saved
       out in one is moved onto its map, and the act maps take their explored ground from the old Hearthmoor fog */
    if (!sv.mapv) {
      if (map === 'over' && at)
        map = at[0] < -1400 ? 'hills' : at[1] < -450 ? 'green' : at[1] > 1800 ? 'south' : 'over';
      if (pl.fog.over)
        for (const k of ['green', 'hills', 'south'])
          if (!pl.fog[k]) {
            pl.fog[k] = pl.fog.over;
            pl.fog['@' + k] = pl.fog['@over'] || '126,-1400,-1600';
          }
      if (pl.fog.over && !pl.fog['@over']) pl.fog['@over'] = '126,-1400,-1600';
      /* a hero who has already reached an act's hub keeps its waystone */
      for (const [q, k] of [
        ['north1', 'green'],
        ['west1', 'hills'],
        ['south1', 'south'],
      ])
        if (qs[q] && qs[q].st === 'done' && !pl.visited.includes(k)) pl.visited.push(k);
    }
    /* the intros were trimmed to 700 deep and the village's width (js/world/lands/intros.js): ground that was cut from
       Hearthmoor's map belongs to the act it led into */
    if ((sv.mapv || 0) < 2 && map === 'over' && at) {
      if (at[1] < 0 && at[0] > INTRO.x1) map = 'green';
      else if (at[1] > 1800 && at[0] > INTRO.x1) {
        map = 'south';
        at = [at[0], 1700];
      } else if (at[0] < -INTRO.d) {
        map = 'hills';
        at = [-1520, at[1]];
      }
    }
    /* a hero saved on ground that is no longer open comes out at the nearest open spot, or at the land's start */
    if (at && MAPS[map] && !walkExact(MAPS[map], at[0], at[1])) at = openNear(MAPS[map], at[0], at[1]);
    if (map === 'sanc' && pl.fl.maren) {
      map = 'over';
      at = null;
    }
    IID = 1 + Math.max(0, ...pl.inv.map(i => i.id || 0), ...Object.values(pl.eq).map(i => (i && i.id) || 0));
  } else {
    qs = {};
    at = [330, 1365];
    const w = gear(1, 1, 'weapon');
    w.n = 'Worn ' + w.n.split(' ').slice(1).join(' ');
    pl.eq.weapon = w;
    give(stack('Healing Draught', 3), 1);
    give(stack('Mana Tonic', 1), 1);
  }
  if (pl.ng) rescaleAll();
  stats();
  pl.hp = pl.maxhp;
  pl.res = cls === 'knight' ? 0 : pl.maxres;
  if (pl.fl.maren) {
    const m = MAPS.sanc.mobs.find(m => m.k === 'maren');
    if (m) {
      m.dead = true;
      m.respawn = 1e9;
    }
  }
  buildBar();
  E.hud.hidden = false;
  $('#start').classList.remove('on');
  qtDirty = 1;
  bagDirty = 1;
  travel(map, at && walkIn(MAPS[map], at[0], at[1]) ? at : null);
  if (!sv) {
    playCut('intro', () => {
      log(`Welcome to Emberfall, ${CL[cls].name.toLowerCase()}.`, 'sys');
      banner('The Training Yard', 'Hearthmoor');
      log(
        'Drillmaster Hask: "New blood! Before you go anywhere, show me you can hold that thing properly."',
        'say'
      );
      renderTut();
    });
  } else {
    log(`Welcome back to Emberfall, ${CL[cls].name.toLowerCase()}.`, 'sys');
    renderTut();
  }
  pl.seed = seed;
  save();
  if (!sv || sv.cls !== cls)
    log(
      `Your world seed is <b>${seed}: ${SEED_NAME[seed]}</b>. Some lands may be mirrored, and enemies, puzzles and patrols are shuffled. New Game+ rolls a new seed.`,
      'sys'
    );
  later(2, lessonsStart); // a lesson whose level was reached while it could not start (or in another version) starts now
  /* fixes for saves from older versions */
  if (pl.fl.reveal && !pl.fl.vanish && !pl.fl.maren) pl.fl.vanish = 1;
  if (pl.fl.sec_forge && !pl.curios.includes('hat_ember')) pl.curios.push('hat_ember');
}
function setupStart() {
  $('#start').classList.add('on');
  $('#pickCls').hidden = true;
  $('#slots').hidden = false;
  renderSlots();
  $('#classes').innerHTML = Object.entries(CL)
    .map(
      ([k, c]) =>
        `<button class="cc" data-cls="${k}"><canvas width="168" height="168" data-por="${k}"></canvas><h3>${c.name}</h3><span class="role">${c.role} · ${c.res}</span><p>${c.desc}</p><span class="go">Play as ${c.name} ›</span></button>`
    )
    .join('');
  document.querySelectorAll('[data-por]').forEach(c => portrait(c, c.dataset.por));
  $('#classes').onclick = e => {
    const b = e.target.closest('[data-cls]');
    if (b) {
      sfx('click');
      newChar(b.dataset.cls, null);
    }
  };
}
function renderSlots() {
  const h = [1, 2, 3]
    .map(n => {
      const sv = readSlot(n);
      if (!sv || !sv.cls || !CL[sv.cls])
        return `<div class="slot"><span><b>Slot ${n}</b><small>Empty</small></span><button class="btn" data-slot="${n}" data-new="1">New hero</button></div>`;
      const ago = sv.t ? Math.max(1, Math.round((Date.now() - sv.t) / 60000)) : 0,
        when = !ago
          ? ''
          : ago < 60
            ? ago + ' min ago'
            : ago < 1440
              ? Math.round(ago / 60) + ' h ago'
              : Math.round(ago / 1440) + ' days ago';
      return `<div class="slot"><canvas width="84" height="84" data-spor="${sv.cls}"></canvas><span><b>Level ${sv.lvl} ${CL[sv.cls].name}${sv.ng ? ' · NG+' + sv.ng : ''}</b><small>${MAPS[sv.map] ? MAPS[sv.map].name || '' : ''} ${when ? '· ' + when : ''}</small></span><button class="btn" data-slot="${n}">Continue</button><button class="btn alt sm" data-slot="${n}" data-del="1" aria-label="Delete slot ${n}">Delete</button></div>`;
    })
    .join('');
  $('#slots').innerHTML =
    `<h3>Choose a save</h3>${h}<p class="rw">Saves live in this browser. Use Settings › Save code to move a hero between devices. Your bank vault is shared by all three slots.</p>`;
  document.querySelectorAll('[data-spor]').forEach(c => portrait(c, c.dataset.spor));
}
let delArm = 0;
$('#slots').addEventListener('click', e => {
  const b = e.target.closest('[data-slot]');
  if (!b) return;
  sfx('click');
  slot = +b.dataset.slot;
  if (b.dataset.del) {
    if (delArm !== slot) {
      delArm = slot;
      b.textContent = 'Really delete?';
      return;
    }
    try {
      localStorage.removeItem(slotKey(slot));
    } catch (_) {}
    delArm = 0;
    renderSlots();
    return;
  }
  const sv = readSlot(slot);
  if (sv && sv.cls && !b.dataset.new) {
    newChar(sv.cls, sv);
    return;
  }
  $('#slots').hidden = true;
  $('#pickCls').hidden = false;
});
$('#backSlots').onclick = () => {
  $('#slots').hidden = false;
  $('#pickCls').hidden = true;
};
/* New Game+ */
function beginNG() {
  if (!pl || !pl.fl.star) return;
  /* a new world seed: the one typed in, or a random different one */
  let s = +(($('#ngSeed') || {}).value || 0);
  if (!s) {
    do s = 1 + Math.floor(Math.random() * SEEDS);
    while (s === pl.seed);
  }
  pl.seed = s;
  applySeed(s);
  pl.ng = (pl.ng || 0) + 1;
  qs = {};
  const keep = {};
  pl.fl = keep;
  pl.pages = [];
  for (const M of Object.values(MAPS)) {
    spawnMap(M);
  }
  closePanels();
  travel('over');
  banner(`New Game+ ${pl.ng}`, 'The Ember stirs again. Everything hits harder, and so do you.');
  log(
    `<b>New Game+ ${pl.ng}.</b> Quests and the story begin again. You keep your level, gear, professions, talents and curios. Enemies are stronger and drop better loot.`,
    'q'
  );
  save();
  log(`New world seed: <b>${s}: ${SEED_NAME[s]}</b>.`, 'q');
  save();
}
/* save slots, codes */
let slot = 1;
const slotKey = n => 'efs-slot-' + n;
/* Sagas renamed four gathering materials (and what is made from them) to fit the lands where they are now found */
const MAT_RENAME = [
  ['Forge: Skyiron Plate', 'Forge: Starfall Plate'],
  ['Tideglass Plating', 'Cairnsilver Plating'],
  ['Skyiron Spurs', 'Starfall Spurs'],
  ['Skyiron Edge', 'Starfall Edge'],
  ['Saltwort', 'Moorsage'],
  ['Tideglass', 'Cairnsilver'],
  ['Cloudthistle', 'Ashthistle'],
  ['Skyiron', 'Starfall Iron'],
];
const matRename = s => {
  if (!s) return s;
  for (const [a, b] of MAT_RENAME) s = s.split(`"${a}"`).join(`"${b}"`);
  return s;
};
function readSlot(n) {
  try {
    return JSON.parse(matRename(localStorage.getItem(slotKey(n))) || 'null');
  } catch (_) {
    return null;
  }
}
(function migrateOld() {
  try {
    const old = null;
    if (old && !localStorage.getItem(slotKey(1))) {
      localStorage.setItem(slotKey(1), old);
    }
  } catch (_) {}
})();
const toCode = o => btoa(unescape(encodeURIComponent(JSON.stringify(o))));
const fromCode = s => JSON.parse(matRename(decodeURIComponent(escape(atob(s.trim())))));
function quitToTitle() {
  save();
  closePanels();
  pl = null;
  E.hud.hidden = true;
  $('#tut').hidden = true;
  E.chat.innerHTML = '';
  cv.classList.remove('dead');
  setupStart();
}
