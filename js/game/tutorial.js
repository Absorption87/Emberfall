/* ---------- The class tutorial. ---------- */
/* class tutorial at the Training Yard */
const keyName = k => {
  if (isTouch()) {
    if (k === 'Q') return 'the red potion button';
    return [
      'your big attack button',
      'the button just left of it',
      'the button up and to the left',
      'the button above it',
      'the next ring out',
      'the next ring out',
      'the next ring out',
    ][k];
  }
  return k === 'Q' ? 'key ' + keyLabel(SET.keys.pot) : 'key ' + keyLabel(SET.keys['ab' + (+k + 1)]);
};
const tutSteps = () => [...TUT_START, ...TUT[pl.cls].map(s => ({ ...s, d: s.t, m: s.t })), ...TUT_END];
function startTutorial() {
  if (MAP.id !== 'over') travel('over');
  pl.x = 330;
  pl.y = 1365;
  pl.tut = { i: 0, done: pl.tut && pl.tut.done };
  pl.walked = 0;
  pl.tutAuto = 0;
  renderTut();
  log('Drillmaster Hask: "Right, recruit. Show me what you can do."', 'say');
}
function tut(ev, v) {
  if (!pl || !pl.tut || pl.tut.i == null || pl.tut.i >= tutSteps().length) return;
  const s = tutSteps()[pl.tut.i];
  if (s.ev !== ev) return;
  if (s.v != null && s.v !== v) return;
  if (s.min != null && !(v >= s.min)) return;
  pl.tut.i++;
  sfx('quest');
  if (pl.tut.i >= tutSteps().length) finishTut();
  else renderTut();
}
function renderTut() {
  const el = $('#tut');
  if (!pl || !pl.tut || pl.tut.i == null || pl.tut.i >= tutSteps().length) {
    el.hidden = true;
    return;
  }
  const L = tutSteps(),
    s = L[pl.tut.i],
    txt = (isTouch() ? s.m : s.d).replace(/\{(\d|Q)\}/g, (_, k) => keyName(k === 'Q' ? 'Q' : +k));
  el.hidden = false;
  el.innerHTML = `<div class="tt"><b>Training · ${pl.tut.i + 1} of ${L.length}</b><button class="btn alt sm" id="tutSkip">Skip</button></div><p>${esc(txt)}</p>`;
  $('#tutSkip').onclick = skipTut;
}
function skipTut() {
  pl.tut.i = null;
  pl.tut.done = pl.tut.done || 2;
  $('#tut').hidden = true;
  log('Training skipped. Elder Maren waits by the well in the village square.', 'q');
  save();
}
function finishTut() {
  pl.tut = { i: null, done: 1 };
  $('#tut').hidden = true;
  give(stack('Healing Draught', 2));
  sfx('quest');
  banner('Training complete', 'Elder Maren waits by the well in the village square.');
  log(
    'New here? The <b>Walkthrough</b> in the menu guides you through the whole game, chapter by chapter.',
    'q'
  );
  save();
}
