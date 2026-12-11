/* ---------- The Lucky Lantern's games, played in the dialog panel (dlgMode 'game'). Each costs a little gold and pays
   tavern tokens (pl.home.tok), which Gus trades for prizes (js/ui/village.js).
   Knucklebones and High or Low are turn by turn; Darts and Arm wrestling are timing games animated on a small canvas. ---------- */
const GAME_OF = { pete: 'dice', vell: 'cards', finn: 'darts', ulla: 'arm' };
const MG_STAKE = 10;
/* High or Low: tokens for cashing out after a streak of n right guesses */
const HL_PAY = [0, 0, 1, 2, 4, 6, 9, 13, 18, 25];
/* Arm wrestling: [name, stake, tokens, opponent strength per second, zone width, needle speed] */
const ARM = [
  ['Cousin Dunn', 10, 2, 0.05, 0.26, 1.2],
  ['Cousin Brea', 25, 5, 0.08, 0.2, 1.6],
  ['Big Ulla', 50, 10, 0.11, 0.15, 2.1],
];
let MG = null;
function gameCard(id) {
  const k = GAME_OF[id],
    poor = s => (pl.gold < s ? 'disabled' : '');
  const rules = {
    dice: 'Roll five bones, hold any you like and reroll the rest once. Pete does the same. Best hand wins: five of a kind, four, full house, a run, three, two pairs, a pair. Win and you get your stake back and 4 tokens.',
    cards: 'Lady Vell turns a card. Guess whether the next is higher or lower. Cash out whenever you like: the longer your streak, the more tokens (2 right: 1 token, 5 right: 6, 9 right: 25). One wrong guess and the streak is lost.',
    darts: 'Three darts at a moving mark (Throw, or Space). Bullseye 50, outer bull 25, then 15, 10 and 5 for the rings. 40 points pays 1 token, 70 pays 3, 100 pays 6.',
    snow: 'Thirty seconds. Kids pop up from behind the snow forts: hit them (click or tap) before they duck. Hit a grown-up and you lose two. Every 3 hits pays a Frostbell, up to 12. Free to play.',
    arm: 'Hit Push (or Space) when the needle is in the green. Each good push drives their arm down; misses let them back in. Pin them to win tokens.',
  }[k];
  let btns;
  if (k === 'arm')
    btns = ARM.map(
      (a, i) => `<button class="btn sm" data-x="mg_go" data-g="arm" data-t="${i}" ${poor(a[1])}>${a[0]}: ${a[1]} gold, wins ${a[2]} tokens</button>`
    ).join(' ');
  else if (k === 'snow') btns = '<button class="btn" data-x="mg_go" data-g="snow">Play</button>';
  else btns = `<button class="btn" data-x="mg_go" data-g="${k}" ${poor(MG_STAKE)}>Play for ${MG_STAKE} gold</button>`;
  return `<div class="qcard"><b class="cz">${{ dice: 'Knucklebones', cards: 'High or Low', darts: 'Darts', arm: 'Arm wrestling', snow: 'Snowball fight' }[k]}</b><p class="rw">${rules}</p><div class="seg mgplay">${btns}</div></div>`;
}
function mgPay(tok, msg) {
  homeData().tok += tok;
  if (tok) {
    sfx('quest');
    log(`${msg} You win <b style="color:#f2c14e">${tokTxt(tok)}</b>.`, 'loot');
  }
  save();
}
const d6 = () => 1 + Math.floor(Math.random() * 6);
const DIE = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const CARD = v => ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'][v];
function diceHand(d) {
  const c = [0, 0, 0, 0, 0, 0, 0];
  for (const v of d) c[v]++;
  const g = c.filter(x => x).sort((a, b) => b - a),
    s = [...d].sort().join('');
  let r = 0,
    n = 'Nothing';
  if (g[0] === 5) [r, n] = [7, 'Five of a kind'];
  else if (g[0] === 4) [r, n] = [6, 'Four of a kind'];
  else if (g[0] === 3 && g[1] === 2) [r, n] = [5, 'Full house'];
  else if (s === '12345' || s === '23456') [r, n] = [4, 'A run'];
  else if (g[0] === 3) [r, n] = [3, 'Three of a kind'];
  else if (g[0] === 2 && g[1] === 2) [r, n] = [2, 'Two pairs'];
  else if (g[0] === 2) [r, n] = [1, 'A pair'];
  return { r, n, s: d.reduce((a, b) => a + b, 0) };
}
/* Pete keeps his biggest group (or a near-run) and rerolls the rest */
function peteRoll() {
  let d = [d6(), d6(), d6(), d6(), d6()];
  const h = diceHand(d);
  if (h.r < 4) {
    const c = [0, 0, 0, 0, 0, 0, 0];
    for (const v of d) c[v]++;
    const best = c.indexOf(Math.max(...c));
    d = d.map(v => (v === best && c[best] > 1 ? v : d6()));
  }
  return d;
}
function mgOpen(k, t) {
  const stake = k === 'arm' ? ARM[t][1] : k === 'snow' ? 0 : MG_STAKE;
  if (!pl.talk) return;
  if (pl.gold < stake) return;
  pl.gold -= stake;
  sfx('coin');
  MG = { k, t, stake, n: pl.talk };
  if (k === 'dice') Object.assign(MG, { d: [d6(), d6(), d6(), d6(), d6()], hold: [0, 0, 0, 0, 0], ph: 'roll' });
  if (k === 'cards') Object.assign(MG, { c: 1 + Math.floor(Math.random() * 13), st: 0, ph: 'guess', msg: '' });
  if (k === 'darts') Object.assign(MG, { th: [], tm: 0, ph: 'aim' });
  if (k === 'arm') Object.assign(MG, { pos: 0.5, nd: 0, dir: 1, z: 0.3 + Math.random() * 0.4, ph: 'go', tm: 0 });
  if (k === 'snow') {
    Object.assign(MG, { ph: 'go', tm: 0 });
    snowStart();
  }
  dlgMode = 'game';
  mgRender();
  if (k === 'darts' || k === 'arm' || k === 'snow') {
    MG.last = performance.now();
    requestAnimationFrame(mgTick);
  }
}
function mgRender() {
  if (!MG || dlgMode !== 'game') return;
  const n = MG.n,
    again = `<button class="btn" data-x="mg_go" data-g="${MG.k}" data-t="${MG.t || 0}" ${pl.gold < MG.stake ? 'disabled' : ''}>Again${MG.stake ? ` (${MG.stake} gold)` : ''}</button>`,
    back = '<button class="btn alt" data-x="mg_back">Back</button>';
  let b = '';
  if (MG.k === 'dice') {
    const die = (v, i, mine) =>
      `<button class="mgdie ${mine && MG.hold[i] ? 'held' : ''}" ${mine && MG.ph === 'roll' ? `data-x="mg_hold" data-i="${i}"` : 'disabled'}>${DIE[v]}</button>`;
    b += `<p class="rw">Your bones${MG.ph === 'roll' ? ': tap to hold, then reroll the rest once' : ''}</p><div class="mgrow">${MG.d.map((v, i) => die(v, i, 1)).join('')}</div><p class="rw"><b>${diceHand(MG.d).n}</b></p>`;
    if (MG.ph === 'roll')
      b += `<div class="seg"><button class="btn" data-x="mg_roll">Reroll</button><button class="btn alt" data-x="mg_stand">Stand</button></div>`;
    else {
      b += `<p class="rw">Pete's bones</p><div class="mgrow">${MG.p.map(v => die(v, 0, 0)).join('')}</div><p class="rw"><b>${diceHand(MG.p).n}</b></p><p class="say">${MG.msg}</p><div class="seg">${again}${back}</div>`;
    }
  } else if (MG.k === 'cards') {
    b += `<div class="mgrow">${MG.prev ? `<span class="mgcard old">${CARD(MG.prev)}</span>` : ''}<span class="mgcard">${CARD(MG.c)}</span></div><p class="rw">Streak: <b>${MG.st}</b> · cash out now for <b style="color:#f2c14e">${tokTxt(HL_PAY[MG.st])}</b></p><p class="say">${MG.msg}</p>`;
    if (MG.ph === 'guess')
      b += `<div class="seg"><button class="btn" data-x="mg_hl" data-v="1">Higher</button><button class="btn" data-x="mg_hl" data-v="-1">Lower</button><button class="btn alt" data-x="mg_cash" ${HL_PAY[MG.st] ? '' : 'disabled'}>Cash out</button></div>`;
    else b += `<div class="seg">${again}${back}</div>`;
  } else {
    const done = MG.ph === 'done';
    b += `<canvas id="mgc" width="280" height="${MG.k === 'darts' ? 260 : MG.k === 'snow' ? 200 : 150}" class="mgcv"></canvas><p class="say" id="mgmsg">${MG.msg || ''}</p>`;
    if (MG.k === 'snow') {
      if (done) b += `<div class="seg">${again}${back}</div>`;
    } else if (!done)
      b += `<div class="seg"><button class="btn" data-x="${MG.k === 'darts' ? 'mg_throw' : 'mg_push'}">${MG.k === 'darts' ? 'Throw' : 'Push!'} <small>(Space)</small></button></div>`;
    else b += `<div class="seg">${again}${back}</div>`;
  }
  E.dlg.innerHTML = `<div class="sh"><h3>${n.n}</h3><button class="x" data-act="close" aria-label="Close">×</button></div>${b}${MG.k === 'snow' ? '' : tokLine()}`;
  if (MG.k === 'snow' && MG.ph !== 'done') {
    const cv2 = $('#mgc');
    cv2.style.cursor = 'crosshair';
    cv2.addEventListener('pointerdown', e => {
      const r = cv2.getBoundingClientRect();
      snowHit(((e.clientX - r.left) * 280) / r.width, ((e.clientY - r.top) * 200) / r.height);
    });
  }
  if (MG.k === 'darts' || MG.k === 'arm' || MG.k === 'snow') mgDrawCanvas();
}
/* ---------- the timing games ---------- */
function dartAt(t, k) {
  const s = 1 + k * 0.25;
  return [140 + 100 * Math.sin(t * 1.7 * s), 130 + 100 * Math.sin(t * 2.3 * s + 1.1)];
}
function dartScore(x, y) {
  const d = Math.hypot(x - 140, y - 130);
  return d < 7 ? 50 : d < 16 ? 25 : d < 45 ? 15 : d < 75 ? 10 : d < 105 ? 5 : 0;
}
function mgTick(now) {
  if (!MG || dlgMode !== 'game' || E.dlg.hidden || MG.ph === 'done') return;
  const dt = Math.min(0.05, (now - MG.last) / 1000);
  MG.last = now;
  MG.tm += dt;
  if (MG.k === 'snow') snowTick(dt);
  if (MG.k === 'arm') {
    MG.nd += MG.dir * ARM[MG.t][5] * dt;
    if (MG.nd > 1) [MG.nd, MG.dir] = [1, -1];
    if (MG.nd < 0) [MG.nd, MG.dir] = [0, 1];
    MG.pos -= ARM[MG.t][3] * dt;
    if (MG.pos <= 0) mgArmEnd(false);
  }
  mgDrawCanvas();
  requestAnimationFrame(mgTick);
}
function mgDrawCanvas() {
  const cv = $('#mgc');
  if (!cv) return;
  const c = cv.getContext('2d');
  c.clearRect(0, 0, cv.width, cv.height);
  if (MG.k === 'snow') snowDraw(c);
  else if (MG.k === 'darts') {
    for (const [r, col] of [
      [118, '#2a1a10'],
      [105, '#e8dcc0'],
      [75, '#2a2a2a'],
      [45, '#e8dcc0'],
      [16, '#2f7a4a'],
      [7, '#c03a2a'],
    ])
      circ(c, 140, 130, r, col);
    for (const [x, y] of MG.th) {
      line(c, x, y, x + 10, y - 14, '#c9a040', 3);
      circ(c, x, y, 3, '#ffe08a');
    }
    if (MG.ph !== 'done') {
      const [x, y] = dartAt(MG.tm, MG.th.length);
      c.strokeStyle = '#ff5a4a';
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(x, y, 9, 0, 7);
      c.moveTo(x - 14, y);
      c.lineTo(x + 14, y);
      c.moveTo(x, y - 14);
      c.lineTo(x, y + 14);
      c.stroke();
    }
  } else {
    const a = ARM[MG.t],
      W = 260,
      x0 = 10;
    /* the tug of arms: your side (green, left) grows with every good push; theirs (red, right) with time */
    rrect(c, x0, 20, W, 26, 8, '#3a2414');
    rrect(c, x0, 20, W * MG.pos, 26, 8, '#3a9a5a');
    rrect(c, x0 + W * MG.pos, 20, W * (1 - MG.pos), 26, 8, '#c0503a');
    line(c, x0 + W / 2, 16, x0 + W / 2, 50, 'rgba(255,255,255,.35)', 1.5); // where you started
    const hx = x0 + W * MG.pos;
    circ(c, hx, 33, 9, '#e8c49a'); // the locked hands
    line(c, hx - 5, 30, hx + 5, 30, 'rgba(120,80,50,.6)', 1.5);
    c.font = '700 13px "Alegreya Sans",sans-serif';
    c.fillStyle = '#9fe8a0';
    c.textAlign = 'left';
    c.fillText('You', x0 + 4, 14);
    c.fillStyle = '#ffb0a0';
    c.textAlign = 'right';
    c.fillText(a[0], x0 + W - 4, 14);
    /* the needle and its target */
    rrect(c, x0, 80, W, 30, 6, '#2a1a10');
    rrect(c, x0 + W * (MG.z - a[4] / 2), 80, W * a[4], 30, 4, '#5ac06a');
    const nx = x0 + W * MG.nd;
    line(c, nx, 72, nx, 118, '#ffe08a', 4);
    c.textAlign = 'center';
    c.fillStyle = '#c9b48a';
    c.fillText('Push when the needle is in the green', 140, 138);
  }
}
function mgArmEnd(win) {
  const a = ARM[MG.t];
  MG.ph = 'done';
  if (win) {
    pl.gold += a[1];
    MG.msg = `${a[0]}'s arm slams to the table. The tavern roars!`;
    mgPay(a[2], `You beat ${a[0]} at arm wrestling.`);
  } else {
    MG.msg = `${a[0]} pins you with a grin. "Again?"`;
    sfx('hurt');
  }
  mgRender();
}
/* ---------- buttons ---------- */
SYS_ACT.mg_go = d => mgOpen(d.g, +d.t || 0);
SYS_ACT.mg_back = () => {
  MG = null;
  dlgMode = '';
  renderDlg();
};
SYS_ACT.mg_hold = d => {
  if (MG && MG.ph === 'roll') MG.hold[+d.i] ^= 1;
  sfx('click');
  mgRender();
};
function diceEnd() {
  MG.ph = 'done';
  MG.p = peteRoll();
  const a = diceHand(MG.d),
    b = diceHand(MG.p),
    cmp = a.r - b.r || a.s - b.s;
  if (cmp > 0) {
    pl.gold += MG.stake;
    MG.msg = '"Bah! Beginner\'s luck." Pete slides your stake back with a handful of tokens.';
    mgPay(4, 'You beat Old Dicey Pete at knucklebones.');
  } else if (cmp === 0) {
    pl.gold += MG.stake;
    MG.msg = '"A draw. Take your coin back, then."';
  } else MG.msg = '"Ha! The bones love me tonight." Pete pockets your stake.';
  mgRender();
}
SYS_ACT.mg_roll = () => {
  if (!MG || MG.ph !== 'roll') return;
  MG.d = MG.d.map((v, i) => (MG.hold[i] ? v : d6()));
  sfx('click');
  diceEnd();
};
SYS_ACT.mg_stand = () => MG && MG.ph === 'roll' && diceEnd();
SYS_ACT.mg_hl = d => {
  if (!MG || MG.ph !== 'guess') return;
  let nx = 1 + Math.floor(Math.random() * 13);
  MG.prev = MG.c;
  if (nx === MG.c) {
    MG.msg = 'The same card. Nothing changes; guess again.';
    MG.c = nx;
    mgRender();
    return;
  }
  const right = (nx > MG.c) === (+d.v > 0);
  MG.c = nx;
  if (right) {
    MG.st++;
    MG.msg = 'Right!';
    sfx('click');
    if (MG.st >= HL_PAY.length - 1) return SYS_ACT.mg_cash();
  } else {
    MG.ph = 'done';
    MG.msg = `Wrong. "Such a shame, darling," says Lady Vell, and sweeps up your coin.`;
    MG.st = 0;
    sfx('hurt');
  }
  mgRender();
};
SYS_ACT.mg_cash = () => {
  if (!MG || MG.ph !== 'guess' || !HL_PAY[MG.st]) return;
  MG.ph = 'done';
  MG.msg = `You cash out on a streak of ${MG.st}.`;
  mgPay(HL_PAY[MG.st], `You cash out at High or Low after ${MG.st} right guesses.`);
  mgRender();
};
SYS_ACT.mg_throw = () => {
  if (!MG || MG.k !== 'darts' || MG.ph === 'done') return;
  MG.th.push(dartAt(MG.tm, MG.th.length));
  const sc = MG.th.map(([x, y]) => dartScore(x, y));
  sfx('swing');
  MG.msg = `Darts: ${sc.join(' + ')} = ${sc.reduce((a, b) => a + b, 0)}`;
  if (MG.th.length >= 3) {
    MG.ph = 'done';
    const tot = sc.reduce((a, b) => a + b, 0),
      tok = tot >= 100 ? 6 : tot >= 70 ? 3 : tot >= 40 ? 1 : 0;
    MG.msg += tok ? ` · "Not bad at all!" says Finn.` : ' · "Keep practising," says Finn kindly.';
    mgPay(tok, `You score ${tot} at darts.`);
  }
  mgRender();
};
SYS_ACT.mg_push = () => {
  if (!MG || MG.k !== 'arm' || MG.ph === 'done') return;
  const a = ARM[MG.t];
  if (Math.abs(MG.nd - MG.z) <= a[4] / 2) {
    MG.pos += 0.12;
    MG.z = 0.15 + Math.random() * 0.7;
    sfx('hit');
  } else {
    MG.pos -= 0.06;
    sfx('click');
  }
  if (MG.pos >= 1) mgArmEnd(true);
  else if (MG.pos <= 0) mgArmEnd(false);
};
/* Space or Enter throws a dart or pushes, while those games are open (before the game's own keys see it) */
document.addEventListener(
  'keydown',
  e => {
    if (!MG || dlgMode !== 'game' || E.dlg.hidden || MG.ph === 'done' || !(MG.k === 'darts' || MG.k === 'arm')) return;
    if (e.code !== 'Space' && e.key !== 'Enter') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.repeat) return;
    SYS_ACT[MG.k === 'darts' ? 'mg_throw' : 'mg_push']();
  },
  true
);
