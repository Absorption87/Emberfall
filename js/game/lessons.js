/* ---------- Varn's lessons (data/lessons.js): what is learned, and the spar itself. ---------- */
/* an ability or talent tier is known once its lesson is learned; Saga 2's (level 20 and up) come with the level */
const abKnown = a => a.lv <= 1 || (a.lv < 20 ? !!(pl.learn || {})[a.lv] : pl.lvl >= a.lv);
const tierKnown = lv => (lv < 20 ? !!(pl.learn || {})[lv] : lv === 20 ? pl.lvl >= 20 && isDone('trial') : pl.lvl >= lv);
const YARD = [300, 1325];
let SPAR = null;
/* a hero from before the lessons keeps what their level already gave them */
function lessonsInit() {
  if (pl.learn) return;
  pl.learn = {};
  for (const L of LESSON_LV)
    if (pl.lvl >= L) {
      pl.learn[L] = 1;
      qs['lesson' + L] = { st: 'done', c: [1] };
    }
}
/* on reaching a level with a lesson, the lesson starts by itself */
function lessonsStart() {
  if (!pl || !pl.learn) return;
  for (const L of LESSON_LV) {
    const q = qById('lesson' + L);
    if (pl.lvl >= L && qAvail(q)) {
      accept(q);
      banner('A lesson from Varn', `${lessonWhat(L).join(' and ')}: lose to Varn in the Training Yard to learn it.`);
    }
  }
}
listen('levelUp', lessonsStart);
listen('tick', dt => sparTick(dt));
listen('kill', m => {
  if (m.k === 'champion' && !m.spar) pl.fl.trialfight = 0;
});
const lessonNow = () => QUESTS.find(q => q.lesson && qs[q.id] && qs[q.id].st === 'active');
function startSpar() {
  const q = lessonNow();
  if (!q || SPAR) return;
  closePanels();
  const M = MAPS.over;
  const m = mkMob('champion', YARD[0], YARD[1]);
  m.hx = YARD[0];
  m.hy = YARD[1];
  m.spar = q.lesson;
  m.temp = 1;
  m.respawn = 1e9;
  /* each of Varn's blows takes about a fourteenth of your health, whatever your gear */
  m.dmg = (0.07 * pl.maxhp) / Math.max(0.35, 1 - pl.arm);
  M.mobs.push(m);
  if (MAP === M) mobs = M.mobs;
  SPAR = { m, q, sayT: 3 };
  pl.fl.sparring = 1;
  pl.target = m;
  engage(m);
  yell('Varn the Undefeated', pick(LESSON_SAY.intro));
}
/* Varn takes almost nothing from you, and slips half of what you throw */
function sparHit(m, a) {
  if (Math.random() < 0.45) {
    ft(m, pick(['Dodged!', 'Too fast!', 'Missed!']), '#ffe08a');
    return 0;
  }
  return a * 0.03;
}
/* every blow that would take you under a sixth of your health ends the spar instead: you have learned the lesson */
function sparGuard(a) {
  if (!SPAR || !pl) return false;
  if (pl.hp - a * (1 - pl.arm) > pl.maxhp * 0.16) return false;
  pl.hp = Math.max(1, Math.round(pl.maxhp * 0.16));
  endSpar(true);
  return true;
}
function endSpar(learned) {
  if (!SPAR) return;
  const { m, q } = SPAR;
  SPAR = null;
  pl.fl.sparring = 0;
  m.dead = true;
  m.state = 'dead';
  mobs = MAP.mobs;
  MAPS.over.mobs = MAPS.over.mobs.filter(o => o !== m);
  if (MAP === MAPS.over) mobs = MAP.mobs;
  if (pl.target === m) pl.target = null;
  pl.auto = false;
  if (!learned) {
    yell('Varn the Undefeated', "Leaving already? Come back when you're ready to lose properly.");
    return;
  }
  const L = q.lesson;
  yell('Varn the Undefeated', `Down you go. Watch how I did that, recruit: that was ${lessonWhat(L).join(' and ')}.`);
  pl.hp = pl.maxhp;
  pl.learn[L] = 1;
  qs[q.id].told = 1; // no "return to Hask": the lesson completes here
  qev('obj', 'lesson' + L);
  complete(q);
  log(`<b>Lesson learned:</b> ${lessonWhat(L).join(' and ')}. ${TIER_LV.includes(L) ? 'Open your talents to choose one.' : 'It is on your action bar.'}`, 'q');
  if (L === LESSON_LV[0]) {
    pl.bag += 4;
    bagDirty = 1;
    log('Hask throws you his old campaign satchel. "You\'ll be carrying more than bruises out there." <b>+4 pack slots.</b>', 'q');
  }
  buildBar();
  TE = null;
  stats();
  later(1.5, lessonsStart);
}
/* the spar runs in the yard only: walk away, or leave the village, and it is over */
function sparTick(dt) {
  if (!SPAR) return;
  const { m } = SPAR;
  if (MAP !== MAPS.over || Math.hypot(pl.x - YARD[0], pl.y - YARD[1]) > 520 || pl.dead) return endSpar(false);
  if ((SPAR.sayT -= dt) <= 0) {
    SPAR.sayT = rnd(3.5, 5.5);
    yell('Varn the Undefeated', pick(LESSON_SAY.taunt));
  }
  if (m.hp < m.maxhp * 0.6) m.hp = m.maxhp; // never mind how: Varn does not lose lessons
}
