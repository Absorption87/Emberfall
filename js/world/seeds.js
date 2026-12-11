/* ---------- World seeds: mirrored lands and shuffled spawns, puzzles and patrols. ---------- */
const SEEDS = 8,
  SEED_LANDS = ['deep', 'sea', 'sky', 'cinder', 'star'];
const seedRng = (seed, key) => {
  let h = 2166136261 ^ seed;
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const shuffleWith = (r, a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
/* which lands each seed mirrors: every land is mirrored in three or four of the eight seeds */
const MIRRORS = [
  [],
  ['deep', 'sea'],
  ['sky', 'cinder'],
  ['star', 'deep'],
  ['sea', 'sky', 'star'],
  ['cinder', 'deep', 'sky'],
  ['sea', 'star'],
  ['deep', 'sea', 'sky', 'cinder', 'star'],
  [],
];
const SEED_NAME = [
  'Original',
  'Emberglow',
  'Saltwind',
  'Deepvein',
  'Stormcrest',
  'Ashfall',
  'Starwake',
  'Thornmoss',
  'Lanternlight',
];
const clone = o => JSON.parse(JSON.stringify(o));
const swapEW = s =>
  typeof s === 'string'
    ? s.replace(
        /\b(east|west|East|West|eastern|western|Eastern|Western)\b/g,
        w =>
          ({
            east: 'west',
            west: 'east',
            East: 'West',
            West: 'East',
            eastern: 'western',
            western: 'eastern',
            Eastern: 'Western',
            Western: 'Eastern',
          })[w]
      )
    : s;
let SNAP = null;
function seedSnapshot() {
  if (SNAP) return;
  SNAP = {
    maps: {},
    npcs: [],
    qk: clone(QK),
    quests: QUESTS.map(q => ({ q, where: q.where, text: q.text, done: q.done, ask: q.ask })),
    say: { ...SAY },
  };
  for (const id of SEED_LANDS) {
    const M = MAPS[id];
    SNAP.maps[id] = clone({
      spawn: M.spawn,
      isl: M.isl,
      sand: M.sand || null,
      groups: M.groups,
      nodes0: M.nodes0,
      fish: M.fish,
      camp: M.camp || null,
    });
  }
  for (const id in MAPS)
    for (const n of MAPS[id].npcs)
      SNAP.npcs.push({
        n,
        map: id,
        x: n.x,
        y: n.y,
        f: n.f,
        at: n.at ? [...n.at] : null,
        ord: n.ord,
        sz: n.sz,
        title: n.title,
      });
}
function landOfQuest(q) {
  for (const id of SEED_LANDS) if (MAPS[id].npcs.some(n => n.id === q.g)) return id;
  return null;
}
function applySeed(seed) {
  seedSnapshot();
  seed = seed | 0;
  /* back to the original world */
  for (const id of SEED_LANDS) {
    const M = MAPS[id],
      o = clone(SNAP.maps[id]);
    Object.assign(M, {
      spawn: o.spawn,
      isl: o.isl,
      groups: o.groups,
      nodes0: o.nodes0,
      fish: o.fish,
      mir: 0,
      seedV: seed * 977,
    });
    if (o.sand) M.sand = o.sand;
    if (o.camp) M.camp = o.camp;
  }
  for (const s of SNAP.npcs) {
    Object.assign(s.n, { x: s.x, y: s.y, f: s.f, ord: s.ord, sz: s.sz, title: s.title });
    if (s.at) s.n.at = [...s.at];
  }
  for (const k in SNAP.qk) QK[k] = clone(SNAP.qk[k]);
  for (const s of SNAP.quests) Object.assign(s.q, { where: s.where, text: s.text, done: s.done, ask: s.ask });
  for (const k in SNAP.say) SAY[k] = SNAP.say[k];
  for (const k in PZS) delete PZS[k];
  if (seed) {
    /* content shuffles inside each land */
    for (const id of SEED_LANDS) {
      const M = MAPS[id],
        r = seedRng(seed, 'mix' + id);
      const G = M.groups.filter(g => {
          const d = MT[g[0]];
          return d && !d.elite && !d.rare && !d.boss && !d.once;
        }),
        lv = g => (MT[g[0]].lv[0] + MT[g[0]].lv[1]) / 2;
      for (const g of G) {
        const pals = G.filter(h => h !== g && Math.abs(lv(h) - lv(g)) <= 1.5);
        if (!pals.length || r() < 0.35) continue;
        const h = pals[Math.floor(r() * pals.length)];
        [g[0], h[0]] = [h[0], g[0]];
        [g[1], h[1]] = [h[1], g[1]];
      }
    }
    const rp = seedRng(seed, 'puzzle');
    for (const grp of ['lamp', 'sky']) {
      const P = [];
      for (const id in MAPS) for (const n of MAPS[id].npcs) if (n.k === 'pz' && n.grp === grp) P.push(n);
      const ords = shuffleWith(
        rp,
        P.map(n => n.ord)
      );
      P.forEach((n, i) => {
        n.ord = ords[i];
        if (grp === 'lamp') n.title = `${'I'.repeat(n.ord)} carved on its base`;
        else n.sz = 8 + (5 - n.ord) * 3;
      });
    }
    for (const k in QK) {
      const S = QK[k].stealth;
      if (!S) continue;
      const r = seedRng(seed, 'stl' + k);
      for (const s of S.sentries) {
        if (r() < 0.5) s.path.reverse();
        s.sp = Math.round(s.sp * (0.85 + r() * 0.3));
      }
    }
    {
      const r = seedRng(seed, 'wings'),
        R = QK.wings.run.rings,
        home = R.pop();
      shuffleWith(r, R);
      R.push(home);
    }
    /* the Reach: which ring bridge floods, which sandbars cross the lagoon */
    {
      const M = MAPS.sea,
        r = seedRng(seed, 'tide');
      const fl = 1 + Math.floor(r() * 6);
      M.isl.b.forEach((b, i) => {
        if (i < 8) {
          b.length = 5;
          if (i === fl) b.push('low');
        }
      });
      const two = shuffleWith(r, [2, 3, 4, 5])
        .slice(0, 2)
        .sort((a, b) => a - b);
      M.sand = [linkE(SEA_I[0], SEA_I[8], 54), ...two.map(i => linkE(SEA_I[i], SEA_I[8], 54))];
    }
    /* secret caches move */
    for (const id in MAPS) {
      const M = MAPS[id];
      if (!M.secret) continue;
      const c = M.npcs.find(n => n.k === 'cache');
      if (!c) continue;
      const r = seedRng(seed, 'cache' + id),
        spots = [
          [640, 340],
          [620, 470],
          [300, 280],
          [380, 500],
        ];
      [c.x, c.y] = spots[Math.floor(r() * spots.length)];
    }
    /* mirrors */
    for (const id of MIRRORS[seed] || []) mirrorLand(id);
  }
  MAPS.sea.floodName = floodName();
  QK.relay.run.rings = relayRings();
  for (const k in GUARD)
    for (const e of GUARD[k].echoes || []) {
      const M = MAPS[GUARD[k].map],
        n = M && M.npcs.find(o => o.id === 'echo_' + e.id);
      if (n) {
        e.x = n.x;
        e.y = n.y;
      }
    }
  /* rebuild the lands: walls, paths, enemies, herbs and ore. Pictures are redrawn when you next visit */
  for (const id of SEED_LANDS) {
    const M = MAPS[id];
    M.wc = null;
    M.mm = null;
    M.navC = null;
    seedPrep(M);
    bucketSol(M);
    buildNav(M);
    spawnMap(M);
    genNodes(M);
  }
  for (const id of ['sea', 'cinder']) {
    const M = MAPS[id];
    M.helm = M.cloak = undefined;
  }
  if (typeof toolsSync === 'function') toolsSync();
  MAPS.star.dream = RU.dream;
  buildNav(MAPS.star);
  if (typeof genDescent === 'function') {
    genDescent(seed);
    const M = MAPS.descent;
    M.wc = null;
    M.mm = null;
    M.navC = null;
    M.prep(M);
    bucketSol(M);
    buildNav(M);
    spawnMap(M);
    genNodes(M);
  }
}
function mirrorLand(id) {
  const M = MAPS[id],
    W = M.w,
    X = x => W - x;
  M.mir = 1;
  M.spawn[0] = X(M.spawn[0]);
  for (const e of M.isl.e) e[0] = X(e[0]);
  for (const s of M.isl.b) {
    s[0] = X(s[0]);
    s[2] = X(s[2]);
  }
  for (const r of M.isl.r || []) r[0] = W - r[0] - r[2];
  for (const s of M.sand || []) {
    s[0] = X(s[0]);
    s[2] = X(s[2]);
  }
  if (M.camp) M.camp[0] = X(M.camp[0]);
  for (const g of M.groups) [g[2], g[3]] = [X(g[3]), X(g[2])];
  for (const n of M.nodes0 || []) [n[4], n[5]] = [X(n[5]), X(n[4])];
  for (const f of M.fish) f[0] = X(f[0]);
  for (const n of M.npcs) {
    n.x = X(n.x);
    if (n.f) n.f = -n.f;
  }
  for (const mid in MAPS)
    for (const n of MAPS[mid].npcs) if (n.at && (n.to === id || (mid === id && !n.to))) n.at[0] = X(n.at[0]);
  for (const k in QK) {
    const K = QK[k];
    for (const t of ['esc', 'def', 'stealth', 'run']) {
      const S = K[t];
      if (!S || S.map !== id) continue;
      if (S.from) S.from[0] = X(S.from[0]);
      if (S.path) for (const p of S.path) p[0] = X(p[0]);
      if (S.x != null) S.x = X(S.x);
      if (S.start && Array.isArray(S.start)) S.start[0] = X(S.start[0]);
      if (S.sentries) for (const s of S.sentries) for (const p of s.path) p[0] = X(p[0]);
      if (S.rings) for (const p of S.rings) p[0] = X(p[0]);
    }
  }
  for (const q of QUESTS)
    if (landOfQuest(q) === id)
      Object.assign(q, {
        where: swapEW(q.where),
        text: swapEW(q.text),
        done: swapEW(q.done),
        ask: swapEW(q.ask),
      });
  for (const n of M.npcs)
    if (SAY[n.id]) {
      const f = SAY[n.id];
      SAY[n.id] = () => swapEW(f());
    }
}
/* the land is prepared and painted from the original layout, then flipped */
function origView(M) {
  const o = SNAP.maps[M.id];
  if (!M.mir) return M;
  const O = Object.create(M);
  Object.assign(O, { spawn: [M.w - M.spawn[0], M.spawn[1]], fg: null, sb: null, mir: 0 });
  if (M.sand)
    O.sand = M.sand.map(s => {
      const t = [...s];
      t[0] = M.w - t[0];
      t[2] = M.w - t[2];
      return t;
    });
  O.isl = clone(M.isl);
  for (const e of O.isl.e) e[0] = M.w - e[0];
  for (const s of O.isl.b) {
    s[0] = M.w - s[0];
    s[2] = M.w - s[2];
  }
  O.npcs = M.npcs.map(n => ({ x: M.w - n.x, y: n.y, k: n.k, id: n.id }));
  return O;
}
function seedPrep(M) {
  if (!M.mir) {
    M.prep(M);
    return;
  }
  const O = origView(M);
  M.prep(O);
  bucketSol(O);
  M._O = O;
  const X = x => M.w - x;
  M.sol = {
    c: O.sol.c.map(c => [X(c[0]), c[1], c[2]]),
    r: O.sol.r.map(r => [M.w - r[0] - r[2], r[1], r[2], r[3]]),
    e: O.sol.e.map(e => [X(e[0]), e[1], e[2], e[3]]),
  };
  M.lights = (O.lights || []).map(l => [X(l[0]), l[1], l[2]]);
}
/* a mirrored land is drawn in its original orientation, then flipped (called from buildMap) */
function buildMirrored(M) {
  const O = M._O || origView(M),
    t = document.createElement('canvas');
  t.width = M.w;
  t.height = M.h;
  M.build(t.getContext('2d'), O);
  M.wc = document.createElement('canvas');
  M.wc.width = M.w;
  M.wc.height = M.h;
  const c = M.wc.getContext('2d');
  c.translate(M.w, 0);
  c.scale(-1, 1);
  c.drawImage(t, 0, 0);
  M.lights = (O.lights || []).map(l => [M.w - l[0], l[1], l[2]]);
  M.mm = document.createElement('canvas');
  M.mm.width = 320;
  M.mm.height = Math.round((320 * M.h) / M.w);
  M.mm.getContext('2d').drawImage(M.wc, 0, 0, M.mm.width, M.mm.height);
}
/* names for the Reach's flooding bridge, worked out from where the isles actually are */
function isleName(i) {
  const M = MAPS.sea,
    e = M.isl.e[i];
  if (i === 0) return "Nell's landing";
  if (i === 2) return 'the Beacon Isle';
  if (i === 4) return 'Corsair Cove';
  if (i === 6) return 'the Wreck Isle';
  const c = M.isl.e[8];
  return `the ${e[1] < c[1] ? 'north' : 'south'}-${e[0] < c[0] ? 'west' : 'east'} isle`;
}
function floodName() {
  const i = MAPS.sea.isl.b.findIndex(b => b[5] === 'low');
  return `the bridge between ${isleName(i)} and ${isleName((i + 1) % 8)}`;
}
function relayRings() {
  const M = MAPS.sea,
    mid = s => [Math.round((s[0] + s[2]) / 2), Math.round((s[1] + s[3]) / 2)],
    home = MAPS.sea.npcs.find(n => n.id === 'nell');
  return [...M.sand.map(mid), mid(M.sand[0]), [home.x - 20, home.y + 10]];
}
