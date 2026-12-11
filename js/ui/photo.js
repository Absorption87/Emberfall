/* ---------- Photo mode: the game holds still, the interface goes away, and the camera is yours.
   Drag, WASD or the arrow keys to look around (it stays within the land); the wheel or + and - to zoom.
   H hides or shows the hero, L shows or hides names and health bars, Space or S saves a picture,
   O or Esc goes back to the game. The world keeps breathing (water, fireflies, fog), but nothing moves on. ---------- */
let PHOTO = null;
const PB = (() => {
  const d = document.createElement('div');
  d.id = 'photo';
  d.hidden = true;
  d.innerHTML = `<div class="pbar panel"><b>Photo mode</b><span class="ph-hint">Drag or WASD to look around · wheel to zoom</span>
   <button class="btn sm" data-p="hero">Hero <small>H</small></button><button class="btn sm" data-p="lab">Names <small>L</small></button>
   <button class="btn sm" data-p="zo">−</button><button class="btn sm" data-p="zi">+</button>
   <button class="btn sm" data-p="save">Save picture <small>Space</small></button><button class="btn sm alt" data-p="exit">Back to game <small>O</small></button></div>
   <div class="pshot panel" hidden><img alt="Your picture"><p>Saved. If no download started, right-click (or long-press) the picture to keep it.</p></div>`;
  document.body.appendChild(d);
  return d;
})();
function photoToggle(on = !PHOTO) {
  if (on && (!pl || cut || pl.dead)) return;
  if (on) {
    closePanels();
    PHOTO = { x: pl.x, y: pl.y - 20, hero: 1, lab: 0, keys: {}, z0: zoomF, drag: null, last: performance.now() };
    document.body.classList.add('photo');
    PB.hidden = false;
    PB.querySelector('.pshot').hidden = true;
    photoBtns();
    requestAnimationFrame(photoTick);
  } else if (PHOTO) {
    zoomF = PHOTO.z0;
    PHOTO = null;
    document.body.classList.remove('photo');
    PB.hidden = true;
    resize();
  }
}
function photoBtns() {
  PB.querySelector('[data-p=hero]').classList.toggle('alt', !PHOTO.hero);
  PB.querySelector('[data-p=lab]').classList.toggle('alt', !PHOTO.lab);
}
function photoZoom(d) {
  zoomF = clamp(Math.round((zoomF + d) * 20) / 20, 0.5, 2.2);
  resize();
}
function photoTick(now) {
  if (!PHOTO) return;
  const dt = Math.min(0.05, (now - PHOTO.last) / 1000),
    K = PHOTO.keys,
    sp = 520 / sc;
  PHOTO.last = now;
  const vx = (K.right || K.d ? 1 : 0) - (K.left || K.a ? 1 : 0),
    vy = (K.down || K.s ? 1 : 0) - (K.up || K.w ? 1 : 0);
  PHOTO.x = clamp(PHOTO.x + vx * sp * dt, WX0, WX0 + MAP.w);
  PHOTO.y = clamp(PHOTO.y + vy * sp * dt, WY0, WY0 + MAP.h);
  requestAnimationFrame(photoTick);
}
function photoSave() {
  let url;
  try {
    url = cv.toDataURL('image/png');
  } catch (_) {
    err("This picture can't be saved here.");
    return;
  }
  const a = document.createElement('a'),
    d = new Date();
  a.href = url;
  a.download = `emberfall-${(MAP.n || MAP.id).replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}${String(d.getSeconds()).padStart(2, '0')}.png`;
  document.body.appendChild(a);
  try {
    a.click();
  } catch (_) {}
  a.remove();
  const s = PB.querySelector('.pshot');
  s.querySelector('img').src = url;
  s.hidden = false;
  clearTimeout(PHOTO && PHOTO.st);
  if (PHOTO) PHOTO.st = setTimeout(() => (s.hidden = true), 7000);
  sfx('click');
}
PB.addEventListener('click', e => {
  const b = e.target.closest('[data-p]');
  if (!b || !PHOTO) return;
  const p = b.dataset.p;
  if (p === 'exit') return photoToggle(false);
  if (p === 'save') return photoSave();
  if (p === 'zi') photoZoom(0.1);
  if (p === 'zo') photoZoom(-0.1);
  if (p === 'hero') PHOTO.hero ^= 1;
  if (p === 'lab') PHOTO.lab ^= 1;
  photoBtns();
});
/* while in photo mode, keys and the pointer belong to the camera, not the game */
document.addEventListener(
  'keydown',
  e => {
    if (!PHOTO) return;
    const k = e.key.toLowerCase();
    e.preventDefault();
    e.stopImmediatePropagation();
    const mv = { arrowup: 'up', arrowdown: 'down', arrowleft: 'left', arrowright: 'right', w: 'w', a: 'a', s: 's', d: 'd' }[k];
    if (mv) {
      PHOTO.keys[mv] = 1;
      return;
    }
    if (e.repeat) return;
    if (k === 'escape' || k === 'o' || k === SET.keys.photo) photoToggle(false);
    else if (k === ' ' || k === 'enter') photoSave();
    else if (k === 'h') PHOTO.hero ^= 1;
    else if (k === 'l') PHOTO.lab ^= 1;
    else if (k === '+' || k === '=') photoZoom(0.1);
    else if (k === '-' || k === '_') photoZoom(-0.1);
    if (PHOTO) photoBtns();
  },
  true
);
document.addEventListener(
  'keyup',
  e => {
    if (!PHOTO) return;
    const k = e.key.toLowerCase(),
      mv = { arrowup: 'up', arrowdown: 'down', arrowleft: 'left', arrowright: 'right', w: 'w', a: 'a', s: 's', d: 'd' }[k];
    if (mv) PHOTO.keys[mv] = 0;
    e.stopImmediatePropagation();
  },
  true
);
for (const ev of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'click', 'contextmenu', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend'])
  cv.addEventListener(
    ev,
    e => {
      if (!PHOTO) return;
      e.stopImmediatePropagation();
      if (ev === 'contextmenu') e.preventDefault();
      if (ev === 'pointerdown') {
        PHOTO.drag = [e.clientX, e.clientY, PHOTO.x, PHOTO.y];
        try {
          cv.setPointerCapture(e.pointerId);
        } catch (_) {}
      } else if (ev === 'pointermove' && PHOTO.drag) {
        const [x0, y0, px, py] = PHOTO.drag;
        PHOTO.x = clamp(px - (e.clientX - x0) / sc, WX0, WX0 + MAP.w);
        PHOTO.y = clamp(py - (e.clientY - y0) / sc, WY0, WY0 + MAP.h);
      } else if (ev === 'pointerup' || ev === 'pointercancel') PHOTO.drag = null;
    },
    true
  );
cv.addEventListener(
  'wheel',
  e => {
    if (!PHOTO) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    photoZoom(e.deltaY < 0 ? 0.1 : -0.1);
  },
  { capture: true, passive: false }
);
ACTIONS.photo = () => photoToggle(true);
$('#bPhoto').onclick = () => photoToggle(true);
