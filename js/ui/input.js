/* ---------- Input: mouse, touch, keyboard and gamepad; menus and buttons. ---------- */
let ptr = null,
  zoomF = 1;
try {
  zoomF = clamp(+localStorage.getItem('efs-zoom') || 1, 0.7, 1.5);
} catch (_) {}
E.act = $('#act');
E.actl = $('#actl');
E.actn = $('#actn');
const tipEl = $('#tip'),
  stEl = $('#stick'),
  knob = $('#stick i');
const stick = { id: null, ox: 0, oy: 0, dx: 0, dy: 0, t0: 0, moved: false };
function vib(ms) {
  try {
    navigator.vibrate && navigator.vibrate(ms);
  } catch (_) {}
}
const toWorld = e => {
  if (R3 && R3.active) return R3.toWorld(e);
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) / sc + cam.x, y: (e.clientY - r.top) / sc + cam.y };
};
function pickEnt(p, touch) {
  let best = null,
    bd = 1e9;
  for (const e of [...npcs.filter(visNpc), ...nodes.filter(n => !n.dead), ...mobs]) {
    if (e.dead || e.sub > 0 || hidMob(e) || unseen(e)) continue;
    const s = (e.s || 1) * ((e.pal && e.pal.sc) || 1),
      d = Math.hypot(p.x - e.x, (p.y - (e.y - hd(e) * s * 0.45)) * 0.8);
    const r = Math.max(e.k === 'fish' ? 28 : 20, hd(e) * s * 0.55) * (touch ? 1.6 : 1);
    if (d < r && d < bd) {
      bd = d;
      best = e;
    }
  }
  return best;
}
function cycleTarget() {
  if (!pl || pl.dead) return;
  const c = mobs
    .filter(m => !m.dead && !(m.sub > 0) && !hidMob(m) && !unseen(m) && dist(m, pl) < 420)
    .sort((a, b) => dist(a, pl) - dist(b, pl));
  if (!c.length) {
    err('No enemies nearby');
    return;
  }
  pl.target = c[(c.indexOf(pl.target) + 1) % c.length];
}
function tapAt(e, hold) {
  const touch = e.pointerType !== 'mouse',
    p = toWorld(e),
    hit = pickEnt(p, touch);
  if (hit) {
    if (hit.npc || hit.node) interact(hit);
    else {
      if (pl.target === hit || e.button === 2) {
        pl.target = hit;
        pl.auto = true;
        pl.approach = true;
        pl.moveTo = null;
        pl.path = null;
      } else pl.target = hit;
    }
    return;
  }
  if (hold) {
    ptr = e.pointerId;
    try {
      cv.setPointerCapture(e.pointerId);
    } catch (_) {}
  }
  goTo(p.x, p.y);
  pl.approach = false;
  pl.talkTo = null;
  pl.dash = null;
}
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', e => {
  if (!pl || pl.dead || cut) return;
  if ($('#chat').classList.contains('open')) {
    $('#chat').classList.remove('open');
    return;
  }
  if (e.pointerType !== 'mouse' && stick.id == null && e.clientX < cw * 0.5 && e.clientY > ch * 0.26) {
    Object.assign(stick, {
      id: e.pointerId,
      ox: e.clientX,
      oy: e.clientY,
      dx: 0,
      dy: 0,
      t0: performance.now(),
      moved: false,
    });
    try {
      cv.setPointerCapture(e.pointerId);
    } catch (_) {}
    return;
  }
  tapAt(e, true);
});
cv.addEventListener('pointermove', e => {
  if (e.pointerId === stick.id) {
    const dx = e.clientX - stick.ox,
      dy = e.clientY - stick.oy,
      d = Math.hypot(dx, dy);
    if (d > 10 && !stick.moved && pl) {
      stick.moved = true;
      stEl.style.left = stick.ox + 'px';
      stEl.style.top = stick.oy + 'px';
      stEl.classList.add('on');
      pl.moveTo = null;
      pl.path = null;
      pl.approach = false;
      pl.talkTo = null;
    }
    if (stick.moved) {
      const k = Math.min(1, d / 50);
      stick.dx = d ? (dx / d) * k : 0;
      stick.dy = d ? (dy / d) * k : 0;
      knob.style.transform = `translate(${stick.dx * 38}px,${stick.dy * 38}px)`;
    }
    return;
  }
  if (ptr === e.pointerId && pl && !pl.dead) {
    const p = toWorld(e);
    pl.moveTo = p;
    if (T - (pl.pathT || 0) > 0.2) goTo(p.x, p.y);
    return;
  }
  if (e.pointerType === 'mouse') {
    hover = pl ? pickEnt(toWorld(e)) : null;
    cv.style.cursor = hover && hover.k !== 'well' ? 'pointer' : 'crosshair';
  }
});
const cvUp = e => {
  if (e.pointerId === stick.id) {
    const tap = !stick.moved && performance.now() - stick.t0 < 350 && e.type === 'pointerup';
    Object.assign(stick, { id: null, dx: 0, dy: 0, moved: false });
    stEl.classList.remove('on');
    knob.style.transform = '';
    if (tap && pl && !pl.dead) tapAt(e, false);
    return;
  }
  if (e.pointerId === ptr) ptr = null;
};
cv.addEventListener('pointerup', cvUp);
cv.addEventListener('pointercancel', cvUp);
/* ability ring: tap fires, hold shows what it does */
let lp = null,
  tipT = 0;
function showTip(b, anchor) {
  clearTimeout(tipT);
  tipEl.innerHTML = tipFor(b);
  tipEl.hidden = false;
  if (anchor) {
    const r = b.getBoundingClientRect(),
      w = tipEl.offsetWidth,
      z = SET.ts || 1;
    Object.assign(tipEl.style, {
      left: clamp((r.left + r.width / 2) / z - w / 2, 8, innerWidth / z - w - 8) + 'px',
      top: 'auto',
      bottom: (innerHeight - r.top + 10) / z + 'px',
      transform: 'none',
    });
  } else tipEl.removeAttribute('style');
}
function hideTip(ms) {
  clearTimeout(tipT);
  tipT = setTimeout(() => {
    tipEl.hidden = true;
  }, ms || 0);
}
function fire(b) {
  const id = b.dataset.ab;
  vib(8);
  if (id === 'nov') useNov();
  else if (id === 'pot') drink();
  else if (id === 'ton') tonic();
  else if (id === 'tgt') cycleTarget();
  else useAb(+id);
}
E.bar.addEventListener('pointerdown', e => {
  const b = e.target.closest('.ab');
  if (!b) return;
  e.preventDefault();
  b.classList.add('dn');
  if (lp) clearTimeout(lp.t);
  lp = {
    b,
    id: e.pointerId,
    tip: 0,
    t: setTimeout(() => {
      if (lp) {
        lp.tip = 1;
        showTip(b);
        vib(5);
      }
    }, 430),
  };
});
const padUp = e => {
  if (!lp || e.pointerId !== lp.id) return;
  clearTimeout(lp.t);
  const { b, tip } = lp;
  lp = null;
  b.classList.remove('dn');
  if (tip) {
    hideTip(1800);
    return;
  }
  if (e.type === 'pointerup') fire(b);
};
addEventListener('pointerup', padUp);
addEventListener('pointercancel', padUp);
E.bar.addEventListener('contextmenu', e => e.preventDefault());
E.act.addEventListener('pointerup', e => {
  e.preventDefault();
  const n = E.act._n;
  if (n && pl && !pl.dead) {
    vib(8);
    interact(n);
  }
});
/* panels and buttons */
const anyModal = () => !!document.querySelector('.modal.on');
function openMenu() {
  const on = $('#msheet').hidden;
  closePanels();
  $('#msheet').hidden = !on;
}
function setZoom(d) {
  zoomF = clamp(Math.round((zoomF + d) * 10) / 10, 0.7, 1.5);
  try {
    localStorage.setItem('efs-zoom', zoomF);
  } catch (_) {}
  resize();
  err(`Zoom ${Math.round(zoomF * 100)}%`);
}
$('#bBag').onclick = () => toggleBags();
$('#bMenu').onclick = openMenu;
$('#mClose').onclick = closePanels;
$('#mPack').onclick = () => toggleBags(true);
$('#bLog').onclick = toggleLog;
$('#bProf').onclick = toggleProf;
$('#bRune').onclick = () => {
  closePanels();
  useAbility(RECALL);
};
$('#mChat').onclick = () => {
  closePanels();
  $('#chat').classList.add('open');
  E.chat.scrollTop = 1e9;
};
$('#bHelp').onclick = () => {
  closePanels();
  $('#help').classList.add('on');
};
$('#mZo').onclick = () => setZoom(-0.1);
$('#mZi').onclick = () => setZoom(0.1);
if (!document.fullscreenEnabled) $('#mFull').hidden = true;
$('#mFull').onclick = () => {
  try {
    document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
  } catch (_) {}
};
E.qt.onclick = toggleLog;
$('#chat').onclick = () => {
  const c = $('#chat');
  c.classList.toggle('open');
  if (c.classList.contains('open')) c.scrollTop = 1e9;
};
$('#mmw').onclick = () => {
  $('#mmw').classList.toggle('big');
  resize();
};
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());
const ARROWS = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright'],
  MOVES = ['up', 'down', 'left', 'right'];
const actOf = k => {
  for (const a in SET.keys) if (SET.keys[a] === k) return a;
  return null;
};
const ACTIONS = {
  ab1: () => useAb(0),
  ab2: () => useAb(1),
  ab3: () => useAb(2),
  ab4: () => useAb(3),
  ab5: () => useAb(4),
  ab6: () => useAb(5),
  ab7: () => useAb(6),
  ab8: () => useAb(7),
  ab9: () => useAb(8),
  ab10: () => useAb(9),
  nov: () => useNov(),
  pot: drink,
  ton: tonic,
  act: () => actNearest(),
  tgt: cycleTarget,
  rune: () => useAbility(RECALL),
  pack: () => toggleBags(),
  log: toggleLog,
  prof: toggleProf,
  tal: () => openPanel(E.tal, renderTal),
  book: () => openPanel(E.book, renderBook),
  ride: () => toggleRide(),
  help: () => $('#help').classList.add('on'),
};
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (rebind) {
    e.preventDefault();
    if (k !== 'escape') {
      for (const a in SET.keys) if (SET.keys[a] === k) SET.keys[a] = SET.keys[rebind];
      SET.keys[rebind] = k;
      saveSet();
      if (pl) buildBar();
    }
    rebind = null;
    renderSet();
    return;
  }
  if (e.target.matches && e.target.matches('input,textarea')) return;
  if (cut) {
    if (k === ' ' || k === 'enter') {
      e.preventDefault();
      nextCut();
    }
    if (k === 'escape') endCut();
    return;
  }
  if (k === 'escape') {
    if ($('#help').classList.contains('on')) {
      $('#help').classList.remove('on');
      return;
    }
    closePanels();
    if (pl) {
      pl.target = null;
      pl.auto = false;
    }
    return;
  }
  if (!pl || anyModal()) return;
  const a = ARROWS.includes(k) ? null : actOf(k);
  if (ARROWS.includes(k) || MOVES.includes(a)) {
    keys[a || k] = 1;
    e.preventDefault();
    return;
  }
  if (e.repeat || !a) return;
  if (a === 'tgt') e.preventDefault();
  if (pl.dead && a !== 'help' && a !== 'pack' && a !== 'log') return;
  ACTIONS[a]();
});
addEventListener('keyup', e => {
  const k = e.key.toLowerCase();
  keys[k] = 0;
  const a = actOf(k);
  if (a) keys[a] = 0;
});
addEventListener('blur', () => {
  keys = {};
  Object.assign(stick, { id: null, dx: 0, dy: 0, moved: false });
  stEl.classList.remove('on');
});
document
  .querySelectorAll('[data-close]')
  .forEach(b => (b.onclick = () => $('#' + b.dataset.close).classList.remove('on')));
$('#bRel').onclick = release;
$('#bIntro').onclick = () => {
  $('#help').classList.remove('on');
  playCut('intro');
};
$('#bNew').onclick = () => {
  $('#help').classList.remove('on');
  quitToTitle();
};
$('#bTal').onclick = () => openPanel(E.tal, renderTal);
$('#bAch').onclick = () => openPanel(E.ach, renderAch);
$('#bCur').onclick = () => openPanel(E.cur, renderCur);
$('#bSet').onclick = () => openPanel(E.set, renderSet);
$('#bRide').onclick = () => {
  closePanels();
  toggleRide();
};
$('#bTut').onclick = () => {
  closePanels();
  startTutorial();
};
$('#bLore').onclick = () => openPanel(E.lore, renderLore);
$('#bWalk').onclick = () => openPanel(E.walk, renderWalk);
$('#bWalk2').onclick = () => {
  $('#help').classList.remove('on');
  openPanel(E.walk, renderWalk);
};
E.walk.addEventListener('click', e => {
  const b = e.target.closest('[data-act=close]');
  if (b) {
    sfx('click');
    closePanels();
  }
});
E.walk.addEventListener(
  'toggle',
  e => {
    const d = e.target;
    if (d.open && d.dataset.wi != null) walkOpen = +d.dataset.wi;
  },
  true
);
$('#bBook').onclick = () => openPanel(E.book, renderBook);
for (const el of [E.tal, E.ach, E.cur, E.set, E.lore, E.book, E.tree])
  el.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    sfx('click');
    const d = b.dataset;
    if (d.act === 'close') {
      closePanels();
      return;
    }
    if (d.tl) {
      const [lv, i] = d.tl.split(':');
      pickTal(+lv, +i);
      return;
    }
    if (d.cur) {
      const C = CURIOS[d.cur],
        on =
          C.kind === 'look'
            ? pl.look[C.slot] === C.v
            : C.kind === 'mod'
              ? !!pl.mods[d.cur]
              : pl.nov === d.cur;
      equipCurio(d.cur, !on);
      renderCur();
      save();
      return;
    }
    if (el === E.set) setAct(b);
  });
E.set.addEventListener('input', e => {
  const r = e.target.closest('[data-rng]');
  if (!r) return;
  SET[r.dataset.rng] = +r.value;
  saveSet();
  audioVol();
});
/* gamepad: left stick moves, face buttons are abilities 1 to 4, bumpers 5 and 6, triggers 7 and target */
/* Some embedded viewers forbid reading controllers, and getGamepads then throws. Stop asking after the first refusal. */
let padOK = !!navigator.getGamepads;
function pollPad() {
  let gps = [];
  if (padOK)
    try {
      gps = navigator.getGamepads() || [];
    } catch (e) {
      padOK = false;
    }
  let g = null;
  for (const x of gps)
    if (x) {
      g = x;
      break;
    }
  if (!g) {
    gp.dx = gp.dy = 0;
    return;
  }
  const ax = g.axes[0] || 0,
    ay = g.axes[1] || 0;
  gp.dx = Math.abs(ax) > 0.2 ? ax : 0;
  gp.dy = Math.abs(ay) > 0.2 ? ay : 0;
  if (cut) {
    const p = g.buttons[0] && g.buttons[0].pressed;
    if (p && !gpPrev[0]) nextCut();
    gpPrev[0] = p;
    return;
  }
  const map = {
    0: () => useAb(0),
    1: () => useAb(1),
    2: () => useAb(2),
    3: () => useAb(3),
    4: () => useAb(4),
    5: () => useAb(5),
    6: () => useAb(6),
    7: cycleTarget,
    8: () => toggleBags(),
    9: openMenu,
    12: drink,
    13: tonic,
    14: actNearest,
    15: useNov,
  };
  for (const i in map) {
    const b = g.buttons[+i],
      p = !!(b && b.pressed);
    if (p && !gpPrev[i] && pl && !pl.dead && !anyModal()) map[i]();
    gpPrev[i] = p;
  }
}
function actNearest() {
  const n = nearInteract();
  if (n) interact(n);
  else err('Nothing to interact with nearby');
}
