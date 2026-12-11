/* ---------- Quests: objectives, accepting and completing, markers over villagers, quest hooks. ---------- */
function objVal(q, i) {
  const o = q.o[i],
    st = qs[q.id];
  if (o.t === 'have') return Math.min(o.n, countItem(o.i));
  if (o.t === 'pages') return Math.min(o.n, pl.pages.length);
  if (o.t === 'lore') return Math.min(o.n, echoCount(o.g));
  if (o.t === 'sub') return pl.sub ? 1 : 0;
  return st ? st.c[i] || 0 : 0;
}
const qComplete = q => q.o.every((o, i) => objVal(q, i) >= o.n);
const qAvail = q =>
  !qs[q.id] &&
  (!q.lvgate || pl.lvl >= q.lvl) && // Sagas: a quest's level is a recommendation; only Varn's lessons wait for a level

  qBuilt(q) &&
  (!q.flag || pl.fl[q.flag]) &&
  (q.req || []).every(isDone) &&
  (!q.main || q.pro || !pl.fl.reveal); // Saga 1's story goes quiet after the reveal; Saga 2's prologue comes after it
function checkQ(q) {
  if (qs[q.id] && qs[q.id].st === 'active' && qComplete(q) && !qs[q.id].told) {
    qs[q.id].told = 1;
    const giver = npcName(qTo(q));
    log(`${q.name} is complete. Return to ${giver}.`, 'q');
    banner('Quest complete', `Return to ${giver}.`);
  }
}
function qev(t, k, n = 1) {
  for (const q of QUESTS) {
    const st = qs[q.id];
    if (!st || st.st !== 'active') continue;
    let hit = false;
    q.o.forEach((o, i) => {
      if (o.t !== t || st.c[i] >= o.n) return;
      if (
        (t === 'kill' && o.m !== k) ||
        ((t === 'gather' || t === 'craft') && o.i !== k) ||
        (t === 'talk' && o.npc !== k) ||
        (t === 'obj' && o.o !== k)
      )
        return;
      st.c[i] = Math.min(o.n, st.c[i] + n);
      hit = true;
      log(`${o.l}: ${st.c[i]}/${o.n}`, 'q');
    });
    if (hit) {
      checkQ(q);
      qtDirty = 1;
    }
  }
}
/* A quest's gear reward is fixed, not drawn when you hand it in: the loot ladder's tier at that point in the story
   (a quest that kills a ladder boss gives the tier that boss unlocks), one level above the quest, and the same piece
   every time for a class (its rolls are seeded by the quest and the class), so the quest card can show it before you
   take the quest, and an old quest finished late still gives what it always gave. */
const QTIER_LV = { grim: 3, vein: 5, thornheart: 10, glasssaint: 19 }; // the level of each ladder boss's quest
function qRewardTier(q) {
  let t = 1;
  for (const [f, r] of LADDER)
    if (QTIER_LV[f] < q.lvl || q.o.some(o => o.t === 'kill' && LADDER_BOSS[o.m] === f)) t = Math.max(t, r);
  return t;
}
function qRewardItem(q) {
  if (!q.rr || !pl) return null;
  let h = 2166136261;
  for (const ch of q.id + ':' + pl.cls) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const r0 = Math.random;
  Math.random = () => (h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296;
  try {
    return gear((q.pw || q.lvl) + 1, qRewardTier(q), q.rs);
  } finally {
    Math.random = r0;
  }
}
const NPCN = {};
for (const M of Object.values(MAPS)) for (const n of M.npcs) NPCN[n.id] = n.n;
const npcName = id => NPCN[id] || id;
function accept(q) {
  qs[q.id] = { st: 'active', c: q.o.map(() => 0) };
  onAccept(q);
  log(`Quest accepted: <b>${q.name}</b>`, 'q');
  if (q.learn) for (const p of q.learn) learn(p);
  if (q.ch) banner(q.ch[0], q.ch[1]);
  if (q.id === 'beacon') log('Nell hands you a flask of lamp oil.', 'cb');
  qtDirty = 1;
  checkQ(q);
  save();
}
function complete(q) {
  for (const [i, o] of q.o.entries()) if (o.t === 'have') takeItem(o.i, o.n);
  qs[q.id].st = 'done';
  pl.st.quests++;
  sfx('quest');
  if (q.setFlag) pl.fl[q.setFlag] = 1;
  log(`Quest completed: <b>${q.name}</b>`, 'q');
  if (q.gold) {
    pl.gold += q.gold;
    log(`You receive ${q.gold} gold.`, 'cb');
  }
  if (q.rr) give(qRewardItem(q)); // fixed: the quest's own tier and level (qRewardItem)
  for (const [n, c] of q.give || []) give(stack(n, c));
  gainXP(q.xp);
  burst(pl.x, pl.y - 20, '#f2c14e', 24, 100);
  onQuestDone(q);
  qtDirty = 1;
  save();
}
const qTo = q => q.ti || q.g;
/* npcMark is asked for every villager every frame, so answers are kept for the current frame only. */
const NM = { t: -1, m: new Map() };
function npcMark(id) {
  if (NM.t !== T) {
    NM.t = T;
    NM.m.clear();
  }
  let v = NM.m.get(id);
  if (v === undefined) {
    v = npcMark0(id);
    NM.m.set(id, v);
  }
  return v;
}
function npcMark0(id) {
  let m = '';
  for (const q of QUESTS) {
    const st = qs[q.id];
    if (qTo(q) === id && st && st.st === 'active' && qComplete(q)) return '?';
    if (q.g === id && !st && qAvail(q)) m = '!';
  }
  return m;
}
/* the level 10 trial: Varn appears in the Training Yard when the quest is taken */
function spawnChampion() {
  const M = MAPS.over;
  if (M.mobs.some(m => m.k === 'champion' && !m.dead)) return;
  const m = mkMob('champion', 300, 1325);
  m.hx = 300;
  m.hy = 1325;
  M.mobs.push(m);
  if (MAP === M) mobs = M.mobs;
  pl.fl.trialfight = 1; // the Varn who gives lessons steps into the yard (data/lands/over.js)
  yell('Varn the Undefeated', 'No more lessons, recruit. This time I am trying. Show me everything.');
}
function onAccept(q) {
  if (q.id === 'trial') spawnChampion();
  emit('questAccept', q);
}
function onQuestDone(q) {
  if (q.id === 'trial') {
    TE = null;
    stats();
    log('<b>Your path is open.</b> Talk to Hask in the Training Yard to choose it, and your level 20 talent.', 'q');
  }
  if (q.id === 'ascend') {
    pl.fl.keeper = 1;
    banner('Keeper of the Ember', 'Hearthmoor has a Keeper again.');
    sfx('ach');
  }
  emit('questDone', q);
}
