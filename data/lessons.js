/* ---------- Varn's lessons (Sagas). Abilities and talent tiers are not given away by levelling: each level that
   unlocks one starts a lesson. Varn the Undefeated, Hask's old friend, spars with you in the Training Yard. He is far
   too good for you (almost nothing you do gets through), and when he has knocked you down to a sixth of your health the
   spar ends and you have learned the thing he beat you with. At level 20, with every lesson learned, the Trial of the
   Yard is the one fight you can win; winning it opens your path. js/game/lessons.js runs the spar. ---------- */
const LESSON_LV = [...new Set([...Object.values(AB).flatMap(A => A.map(a => a.lv)), ...TIER_LV])]
  .filter(l => l > 1 && l < 20)
  .sort((a, b) => a - b);
/* what a lesson teaches the current hero: ability names, and "a talent" for a talent tier */
function lessonWhat(L) {
  const c = typeof pl !== 'undefined' && pl ? pl.cls : 'knight';
  const w = AB[c].filter(a => a.lv === L).map(a => a.n);
  if (TIER_LV.includes(L)) w.push('a new talent');
  return w;
}
const lessonName = L => `Lesson: ${lessonWhat(L).join(' and ')}`;
const LESSON_SAY = {
  intro: [
    "Ha! Hask's recruit again. Come on, then. Hit me. Hit me if you can.",
    "Back for more? Good. Don't hold back; you won't touch me anyway.",
    'Same rules as always, recruit. You swing, I dodge, you learn something.',
  ],
  taunt: [
    'Too slow!',
    'I saw that coming from the tavern.',
    'You telegraph everything, recruit.',
    'Faster. Faster!',
    'Is that your best? Hask said you were good.',
    'Your feet, recruit. Watch your feet.',
    'Again!',
  ],
};
if (LESSON_LV.join() !== LESSON_IDS.map(i => +i.slice(6)).join()) console.warn('Varn: LESSON_IDS in data/quests.js does not match the unlock levels', LESSON_LV);
for (const L of LESSON_LV) {
  const q = {
    id: 'lesson' + L,
    g: 'hask',
    ti: 'hask',
    lesson: L,
    lvgate: 1,
    nl: L,
    /* the act whose levels the lesson falls in. It must be named: a quest with no act counts by its level, and anything
       above Act 1's levels would count as Saga 2 and never be offered (qAct in data/acts.js) */
    act: L < 7 ? 1 : L < 12 ? 2 : L < 16 ? 3 : 4,
    o: [{ t: 'obj', o: 'lesson' + L, n: 1, l: 'Spar with Varn in the Training Yard (you will lose)' }],
    where: 'the Training Yard, in the south-west of the village',
    hunt: 'Hearthmoor',
    xp: 0,
    gold: 0,
  };
  Object.defineProperties(q, {
    name: { get: () => lessonName(L), set() {}, enumerable: true }, // written for the hero's class; js/world/seeds.js may assign, harmlessly
    text: {
      get: () =>
        `Level ${L}, is it? Then Varn has something to teach you: ${lessonWhat(L).join(' and ')}. He won't explain it. He'll beat you with it until you understand. Go and lose to him in the yard. That's the lesson.`,
      set() {},
      enumerable: true,
    },
    done: {
      get: () =>
        `Flat on your back again. Good. Now you know ${lessonWhat(L).join(' and ')}, because you've had it done to you. Go and use it on something that deserves it.`,
      set() {},
      enumerable: true,
    },
  });
  QUESTS.push(q);
}
