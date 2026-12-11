/* ---------- Player settings (keys, volume, motion, difficulty), saved in localStorage. ---------- */
const KEYS_DEF = {
  up: 'w',
  down: 's',
  left: 'a',
  right: 'd',
  ab1: '1',
  ab2: '2',
  ab3: '3',
  ab4: '4',
  ab5: '5',
  ab6: '6',
  ab7: '7',
  ab8: '8',
  ab9: '9',
  ab10: '0',
  nov: 'n',
  pot: 'q',
  ton: 'e',
  act: 'f',
  tgt: 'tab',
  rune: 'r',
  pack: 'b',
  log: 'l',
  prof: 'p',
  tal: 't',
  book: 'k',
  ride: 'm',
  help: 'h',
  photo: 'o',
  best: 'j',
};
const KEY_NAMES = {
  up: 'Move up',
  down: 'Move down',
  left: 'Move left',
  right: 'Move right',
  ab1: 'Ability 1',
  ab2: 'Ability 2',
  ab3: 'Ability 3',
  ab4: 'Ability 4',
  ab5: 'Ability 5',
  ab6: 'Ability 6',
  ab7: 'Ability 7',
  ab8: 'Path ability 1',
  ab9: 'Path ability 2',
  ab10: 'Ember Ascendance',
  nov: 'Novelty ability',
  pot: 'Healing draught',
  ton: 'Mana tonic',
  act: 'Interact',
  tgt: 'Next target',
  rune: 'Return Rune',
  pack: 'Pack',
  log: 'Quest log',
  prof: 'Professions',
  tal: 'Talents',
  book: 'Spellbook',
  ride: 'Mount up / down',
  help: 'Controls',
  photo: 'Photo mode',
  best: 'Bestiary',
};
const SET_DEF = {
  sfx: 0.7,
  music: 0.45,
  diff: 'normal',
  layout: 'auto',
  cb: 0,
  ts: 1,
  motion: 1,
  ride: 1,
  zoom: 1,
  v3d: 0,
  v3angle: 'mid',
  v3blur: 'soft',
  v3q: 'balanced',
  fps: 0,
  fest: 'auto',
};
const DIFF = {
  story: { n: 'Story', hp: 0.7, dm: 0.6, xp: 1 },
  normal: { n: 'Normal', hp: 1, dm: 1, xp: 1 },
  hard: { n: 'Hard', hp: 1.3, dm: 1.35, xp: 1.2 },
};
let SET = Object.assign({}, SET_DEF);
try {
  Object.assign(SET, JSON.parse(localStorage.getItem('efs-settings') || '{}'));
} catch (_) {}
/* older saves used 8 for the novelty ability; it moved to N when path abilities took 8, 9 and 0 */
if (SET.keys && SET.keys.nov === '8' && !SET.keys.ab8) SET.keys.nov = 'n';
SET.keys = Object.assign({}, KEYS_DEF, SET.keys || {});
function saveSet() {
  try {
    localStorage.setItem('efs-settings', JSON.stringify(SET));
  } catch (_) {}
}
const isTouch = () =>
  SET.layout === 'touch' || (SET.layout === 'auto' && matchMedia('(pointer:coarse)').matches);
function applySet() {
  const b = document.body,
    t = isTouch();
  b.classList.toggle('touch', t);
  b.classList.toggle('desk', !t);
  b.classList.toggle('rm', !SET.motion);
  b.classList.toggle('cb', !!SET.cb);
  document.documentElement.style.setProperty('--ts', SET.ts);
  if (typeof audioVol === 'function') audioVol();
  if (typeof view3d === 'function' && (SET.v3d || R3)) view3d(!!SET.v3d);
}
const keyLabel = k =>
  k === ' '
    ? 'Space'
    : k === 'tab'
      ? 'Tab'
      : k === 'escape'
        ? 'Esc'
        : k.length === 1
          ? k.toUpperCase()
          : k[0].toUpperCase() + k.slice(1);
