/* ---------- Acts, and the bridge between the level a player sees and the power the numbers were tuned for ---------- */
/* Saga 1 is four acts around Hearthmoor: home (Act 1), the north, the Lost Hills to the west, and the burnt
   south to Ember's crater. Each act ends with the hero carrying Maren an aspect that one of the old wardens
   left behind to keep Ember asleep. Only the acts marked built can be reached; the rest are stubs. */
const ACTS = [
  { n: 1, name: 'Hearthmoor', lv: [1, 6], built: 1, aspect: 'deepward', quest: 'aspect1', boss: 'vein', bossN: 'the Vein Mother' },
  { n: 2, name: 'The Greenmarch', lv: [7, 11], built: 1, aspect: 'greenward', quest: 'aspect2', boss: 'thornheart', bossN: 'Thornheart', open: 'The North Road out of the market is open. Elder Maren has news from Fellstead.' },
  { n: 3, name: 'The Lost Hills', lv: [12, 15], built: 1, aspect: 'stoneward', quest: 'aspect3', boss: 'stonesong', bossN: 'Stonesong', open: 'The West Road out of the village is open. Captain Ysolde wants answers from the hills.' },
  { n: 4, name: 'The Burnt South', lv: [16, 20], built: 1, aspect: 'glassward', quest: 'aspect4', boss: 'glasssaint', bossN: 'the Glass Saint', open: 'The South Road\'s gate at the bottom of the fields is unbarred, and the bridge over the ravine beyond the Greywood is mended. Elder Maren wants one more thing from you.' },
];
const ACT_BUILT = ACTS.filter(a => a.built).length;
/* the highest level this build lets a hero reach: the first level of the first act not yet built */
/* the first level of the next act, or the last act's top level while the next saga is unbuilt */
const capNow = () => Math.min(CAP, ACTS[ACT_BUILT - 1].lv[1] + (ACT_BUILT < ACTS.length ? 1 : 0));
/* lands of acts not built yet: a portal into one stays shut */
const LANDS_LATER = ['sea', 'sky', 'cinder', 'star']; // the descent and Maren's sanctum, under the well, end Saga 1
const landBuilt = id => !LANDS_LATER.includes(id);

/* Power levels. Every monster, quest, item, price and stat formula in the game was tuned on the classic
   30-level scale, where Act 1 ran from Lv 1 to 12. Sagas levels are fewer and each one is a bigger step, so those
   numbers keep their classic meaning as a power level, and what the player sees is the new level.
   PW_BAND[n] is the power at which level n begins; level n covers PW_BAND[n] up to PW_BAND[n + 1].
   Act 1's bands come from the middle pacing curve (each level takes 8% longer than the one before, 4.3 minutes
   for the first) laid over Act 1's own XP; past Act 1 they are a straight placeholder until each act is built. */
const PW_BAND = [0, 1, 4.52, 6.5, 8.13, 9.46, 10.78];
/* Acts 2 to 4 (levels 7 to 20) carry power from 12.5 to 20, where Ember was tuned: smaller steps than Act 1's, so
   later levels add more through talents, abilities and gear than through raw stats. Saga 2 (21 to 30) runs 20 to 30. */
for (let n = 7; n <= 20; n++) PW_BAND[n] = 12.5 + ((n - 7) * 7.5) / 13;
for (let n = 21; n <= 31; n++) PW_BAND[n] = 20 + (n - 20);
/* the power a hero of level n fights with: the middle of the level's band, so the hero is a little ahead of the
   classic hero at the start of a band and a little behind at its end */
const PW = PW_BAND.map((b, n) => (n >= CAP ? CAP : n ? (b + PW_BAND[n + 1]) / 2 : 0));
const PLV = () => PW[pl.lvl] || 1;
/* the level a player sees for something tuned at classic power p */
function lvNew(p) {
  let n = 1;
  while (n < CAP && PW_BAND[n + 1] <= p + 1e-9) n++;
  return n;
}
/* XP to go from level n to n + 1: the classic XP between the two band edges, so the same quests and kills
   carry a hero to each level at the same point in the story */
const XPN = PW_BAND.map((b, n) => {
  if (!n || n >= CAP) return 0;
  /* from Act 2 on, the content is new: each level asks 14.5% more than the one before (8% more time, at a rate
     that rises with the hero's power), carrying on from Act 1's last level */
  if (n >= 7) return Math.round((15480 * 1.145 ** (n - 6)) / 10) * 10;
  const C = x => {
    const o = Math.floor(x);
    let s = 0;
    for (let i = 1; i < o; i++) s += XPN_OLD[i];
    return s + (x - o) * XPN_OLD[Math.min(o, CAP - 1)];
  };
  return Math.round((C(PW_BAND[n + 1]) - C(b)) / 10) * 10;
});

/* Quests: keep the classic level as power (q.pw), show the new one (q.lvl). A quest belongs to an act by its
   classic level (Act 1 runs below the sea's Lv 12) unless it names its act. */
for (const q of QUESTS) {
  /* quests written for Sagas give their level as nl; classic ones keep their classic level as power */
  q.pw = q.nl ? PW_BAND[q.nl] : q.lvl;
  q.lvl = q.nl || lvNew(q.pw);
  if (q.id.startsWith('hq_')) q.act = q.id === 'hq_archer' ? 5 : 2; // hirelings come after the siege (Act 2); Wil's quest is in Skyreach (Saga 2)
}
/* a classic quest above Act 1 belongs to lands that move to Saga 2 */
const qAct = q => q.act || (q.pw <= 11 ? 1 : 5);
/* creatures written for Sagas give their levels as nl: their power is the middle of each level's band */
for (const d of Object.values(MT)) if (d.nl) d.lv = d.nl.map(n => PW[n]);
/* Saga 2's prologue (pro: the caravan to Mirenhalt, data/saga2.js) is built before Saga 2's acts are */
const qBuilt = q => !!q.pro || qAct(q) <= ACT_BUILT;
for (const q of QUESTS)
  if (q.nl && q.nl <= 20 && !q.act && qAct(q) > 4 && !q.id.startsWith('hq_'))
    console.warn(`Quest ${q.id} is a Saga 1 quest (nl ${q.nl}) with no act: it counts as Saga 2 and is never offered`);
/* text that names an item level */
for (const it of Object.values(ITEMS)) if (it.d) it.d = it.d.replace(/item level (\d+)/, (_, l) => `item level ${lvNew(+l)}`);
/* ----- the loot ladder -----
   The best rarity anything but a boss can give rises one tier with each act's boss: white (Common) until Grimmaw,
   green after him, blue after the Vein Mother, purple after Thornheart, orange after the Glass Saint. Quests give the
   current tier at a higher item level (an upgrade); a boss gives the tier it unlocks and the only gear with special
   abilities (procs). Named rares give the current tier. */
const LADDER = [
  ['grim', 2],
  ['vein', 3],
  ['thornheart', 4],
  ['glasssaint', 5],
];
const LADDER_BOSS = { boss: 'grim', vein: 'vein', thornheart: 'thornheart', glasssaint: 'glasssaint' };
function lootCap() {
  let c = 1;
  if (pl) for (const [f, r] of LADDER) if (pl.fl[f]) c = r;
  return c;
}
/* what a boss's extra piece of gear is: the tier it unlocks, or the current tier */
const bossTier = k => (LADDER_BOSS[k] ? LADDER.find(l => l[0] === LADDER_BOSS[k])[1] : lootCap());
const capR = r => Math.max(1, Math.min(r, lootCap()));
/* classic level gates, as new levels */
const LV_PONY = lvNew(5),
  LV_STRIDER = lvNew(15),
  LV_COURSER = lvNew(25),
  LV_PACK3 = lvNew(22),
  LV_CRYPT = lvNew(5),
  LV_TRIAL = QUESTS.find(q => q.id === 'trial').lvl;
/* Hask's trial is now the last of Varn's lessons, at 20 (data/lessons.js); "Veteran" comes with winning it */
