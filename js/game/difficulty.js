/* ---------- Difficulty and level scaling of creatures, and the XP multiplier. ---------- */
/* scaling: difficulty, New Game+, rested */
const DF = () => DIFF[SET.diff] || DIFF.normal;
const dmgScale = () => DF().dm * (1 + 0.5 * ((pl && pl.ng) || 0));
const xpMul = () => DF().xp * (1 + ((pl && pl.buffs.rest && pl.buffs.rest.xp) || 0));
/* tuned with tools/balance.js: ordinary enemies gain 11% health and 9% damage per level; bosses and rares get flat multipliers */
let HPC = 0.11,
  DMC = 0.09,
  BOSS_HP = 2.5,
  BOSS_DM = 1.25,
  RARE_HP = 3,
  RARE_DM = 2.8, // Sagas: a named rare is a hunt (classic 2 and 1.2)
  LATE_HP = 0.06,
  LATE_DM = 0.1,
  /* Sagas: ordinary creatures were tuned against gear of the classic game's size; with the loot ladder's steadier
     gear they would fold in one shot, so they are tougher and hit harder (tools/balance.js, bal.py) */
  SAGA_HP = 1.8,
  SAGA_DM = 1.6;
const ADD_ONLY = {};
function scaleMob(m) {
  const d = m.d,
    ng = (pl && pl.ng) || 0,
    D = d.dummy ? DIFF.normal : DF();
  /* m.pw is the classic power the monster was tuned at; m.lvl is the level the player sees (data/acts.js) */
  m.pw = d.nl
    ? PW[d.nl[0] + Math.floor(Math.random() * (d.nl[1] - d.nl[0] + 1))]
    : d.lv[0] + Math.floor(Math.random() * (d.lv[1] - d.lv[0] + 1));
  if (ng && !d.dummy) m.pw = Math.min(34, 24 + Math.round(m.pw * 0.25) + 2 * (ng - 1));
  if (d.siege && SG.lv) m.pw = SG.lv + (d.elite ? 1 : Math.random() < 0.5 ? -1 : 0);
  if (d.match && pl) m.pw = PW[Math.min(20, pl.lvl + 1)]; // a foe that comes at the hero's level (the hirelings' quests)
  const fixed = d.hp[1] === 0;
  /* player power grows with level and with gear, so ordinary enemies get a level curve on top of their base stats */
  const hc = d.dummy ? 1 : fixed ? (d.elite ? BOSS_HP : d.rare ? RARE_HP : 1) : 1 + HPC * (m.pw - 1),
    dc = d.dummy ? 1 : d.dm[1] === 0 ? (d.elite ? BOSS_DM : d.rare ? RARE_DM : 1) : 1 + DMC * (m.pw - 1);
  /* creatures that only ever come as a boss's helpers (threads, rootlings, stones, prisms) keep the boss's tuning */
  const helper = (ADD_ONLY[m.k] ??= !Object.values(MAPS).some(M => (M.groups || []).some(g => g[0] === m.k)));
  const sh = d.dummy || fixed || d.siege || helper ? 1 : SAGA_HP,
    sd = d.dummy || d.dm[1] === 0 || d.siege || helper ? 1 : SAGA_DM - 0.025 * (lvNew(m.pw) - 1); // eases off a little as the hero's kit grows
  /* past level 18 enemies get tougher faster, so draughts, food and flasks matter */
  const late = d.dummy || d.siege ? 0 : Math.max(0, m.pw - 18),
    lh = 1 + LATE_HP * late,
    ld = 1 + LATE_DM * late;
  const mL = d.match && lvNew(m.pw),
    hp0 = d.match ? d.match[0] + d.match[1] * mL : d.hp[0],
    dm0 = d.match ? d.match[2] + d.match[3] * mL : d.dm[0];
  m.maxhp = Math.round((hp0 + m.pw * d.hp[1]) * hc * sh * lh * D.hp * (fixed && ng ? 1 + 0.6 * ng : 1));
  m.hp = m.maxhp;
  m.dmg = (dm0 + m.pw * d.dm[1]) * dc * sd * ld * D.dm * (d.dm[1] === 0 && ng ? 1 + 0.5 * ng : 1);
  m.lvl = lvNew(m.pw);
}
function rescaleAll() {
  for (const M of Object.values(MAPS))
    for (const m of M.mobs || [])
      if (!m.dead && m.state !== 'chase') {
        scaleMob(m);
      }
}
