/* ---------- The HUD: action bar, unit frames, the interact button. ---------- */
/* The action bar is rebuilt only when level, class, path or novelty changes (barKey). */
let barKey = '';
function buildBar() {
  const L = myAB(),
    c = CL[pl.cls],
    rn = c.res.toLowerCase();
  const tipOf = a =>
    `${a.d}${a.cost ? ` Costs ${a.cost}${c.rt === 'mana' ? '% of max mana' : ' ' + rn}.` : ''}${a.cd ? ` ${a.cd} sec cooldown.` : ''}${!abKnown(a) ? (pl.lvl < a.lv ? ` Unlocks at level ${a.lv}, in a lesson from Varn.` : ' Learn it in a lesson from Varn, in the Training Yard.') : ''}${comboTip(a.id)}`;
  E.bar.innerHTML =
    L.map(
      (a, i) =>
        `<button class="ab${!abKnown(a) ? ' lock' : ''}" data-ab="${i}" style="--c:${a.col}" data-tip="${esc(tipOf(a))}" aria-label="${a.n}">${svg(a.ic)}<span class="cd"></span><span class="cbt"></span><span class="pip"></span>${!abKnown(a) ? `<span class="lk">${pl.lvl < a.lv ? `Lv ${a.lv}` : 'Varn'}</span>` : ''}</button>`
    ).join('') +
    `<button class="ab" data-ab="pot" style="--c:#6a2a2a" data-tip="Restores 45% health, or 70% with a greater draught. 45 sec cooldown." aria-label="Healing draught">${svg('potion')}<span class="n"></span><span class="cd"></span></button>` +
    `<button class="ab" data-ab="ton" style="--c:#2a3a6a" data-tip="Restores 50% of your ${rn}. 45 sec cooldown." aria-label="Mana Tonic">${svg('tonic')}<span class="n"></span><span class="cd"></span></button>` +
    `<button class="ab" data-ab="tgt" style="--c:#5a2a2a" data-tip="Target the next enemy near you." aria-label="Next target">${svg('target')}</button>` +
    (pl.nov
      ? `<button class="ab nov" data-ab="nov" style="--c:#6a3a8a" data-tip="${esc(CURIOS[pl.nov].d)} ${CURIOS[pl.nov].cd} sec cooldown." aria-label="${esc(CURIOS[pl.nov].n)}">${svg('star')}<span class="cd"></span></button>`
      : '');
  const KB = { pot: 'pot', ton: 'ton', tgt: 'tgt', nov: 'nov' };
  E.bar.querySelectorAll('.ab').forEach(b => {
    const id = b.dataset.ab,
      k = KB[id] || 'ab' + (+id + 1);
    b.insertAdjacentHTML('beforeend', `<kbd>${keyLabel(SET.keys[k] || '')}</kbd>`);
  });
  bars = [...E.bar.querySelectorAll('.ab')].map(el => ({
    el,
    cd: el.querySelector('.cd'),
    n: el.querySelector('.n'),
    cbt: el.querySelector('.cbt'),
    pip: el.querySelector('.pip'),
    ck: '',
    id: el.dataset.ab,
    css: el.style.cssText,
  }));
  layoutPad();
  $('#pres').style.setProperty('--c', c.rc);
  portrait(E.ppor, pl.cls);
  txt(E.pn, titleOf() || c.name);
}
function layoutPad() {
  if (!bars.length) return;
  if (document.body.classList.contains('desk')) {
    for (const b of bars) b.el.style.cssText = b.css;
    if (E.act) E.act.style.cssText = '';
    return;
  }
  const land = cw > ch,
    rA = land ? 82 : 96,
    rB = land ? 138 : 162,
    bs = land ? 50 : 56,
    pb = land ? 66 : 76,
    pc = land ? 52 : 62,
    rC = rB + 58,
    more = myAB().length > 7;
  const at = (r, d) => [-pc + r * Math.cos((d * Math.PI) / 180), -pc + r * Math.sin((d * Math.PI) / 180)],
    row = r => [-pc - r, -pc - 64];
  const P = {
    0: [-pc, -pc],
    1: at(rA, 180),
    2: at(rA, 225),
    3: at(rA, 270),
    pot: at(rB, 180),
    4: at(rB, 202.5),
    5: at(rB, 225),
    6: at(rB, 247.5),
    ton: at(rB, 270),
    tgt: land ? at(rB + 66, 180) : at(rB + (more ? 118 : 80), 270),
    nov: land ? at(rB + 122, 180) : at(rB + 62, 200),
    7: land ? row(rB + 66) : at(rC, 208),
    8: land ? row(rB + 122) : at(rC, 236),
    9: land ? row(rB + 178) : at(rC, 262),
  };
  for (const b of bars) {
    const p = P[b.id];
    if (!p) continue;
    const s = b.id === '0' ? pb : b.id === 'tgt' || b.id === 'nov' || +b.id >= 7 ? 46 : bs;
    Object.assign(b.el.style, {
      left: p[0] - s / 2 + 'px',
      top: p[1] - s / 2 + 'px',
      width: s + 'px',
      height: s + 'px',
    });
  }
  if (E.act) {
    const ia = more ? (land ? at(rB + 226, 180) : at(rC + 117, 225)) : at(rB + (land ? 48 : 68), 225),
      aw = E.act.offsetWidth || 130;
    Object.assign(E.act.style, { left: ia[0] - aw / 2 + 'px', top: ia[1] - 25 + 'px' });
  }
}
/* ---------- combo talents on the action bar: a primed ability glows gold and shows its bonus, an ability that spends
   stacks shows how many, one that builds them shows pips, and an 'after' window warms every damaging button ---------- */
function comboShow(b, o) {
  if (!b.cbt) return;
  const k = o ? `${o.prm || ''}|${o.left < 1.5 ? 1 : 0}|${o.spend ? o.spend[1] : ''}|${o.build ? o.build.join('/') : ''}|${o.aft || ''}` : '';
  if (k === b.ck) return;
  b.ck = k;
  const cl = b.el.classList;
  cl.toggle('prm', !!(o && o.prm));
  cl.toggle('prme', !!(o && o.prm && o.left < 1.5));
  cl.toggle('spd', !!(o && o.spend));
  cl.toggle('aft', !!(o && o.aft && !o.prm));
  txt(b.cbt, o ? (o.prm ? `+${o.prm}%` : o.spend ? `×${o.spend[1]}` : '') : '');
  b.cbt.title = o && o.spend ? `${o.spend[0]}: +${o.spend[2]}%` : '';
  b.pip.innerHTML = o && o.build ? Array.from({ length: o.build[1] }, (_, i) => `<i${i < o.build[0] ? ' class="on"' : ''}></i>`).join('') : '';
}
/* a line for the button's tooltip naming the combo talents that touch this ability */
function comboTip(id) {
  if (typeof myCombos !== 'function') return '';
  const nm = ids => ids.map(x => (x === 'any' ? 'your next damaging ability' : abName(x))).join(' or '),
    out = [];
  for (const c of myCombos()) {
    const a = c.a.includes(id),
      b = c.b && c.b.includes(id);
    if (c.t === 'combo' && a) out.push(`primes ${nm(c.alt ? [c.b[c.a.indexOf(id)]] : c.b)} for ${c.win} sec (+${Math.round(c.x * 100)}%)`);
    if (c.t === 'combo' && b) out.push(`primed by ${nm(c.alt ? [c.a[c.b.indexOf(id)]] : c.a)} (+${Math.round(c.x * 100)}%)`);
    if (c.t === 'stack' && a) out.push(`builds ${c.s} (up to ${c.max})`);
    if (c.t === 'stack' && b) out.push(`spends ${c.s}: +${Math.round(c.x * 100)}% each`);
    if (c.t === 'reset' && a) out.push(`${Math.round(c.ch * 100)}% chance to make ${nm(c.b)} ready`);
    if (c.t === 'kill' && a) out.push('a killing blow makes this ready');
    if (c.t === 'after' && a) out.push(`then all your damage +${Math.round(c.x * 100)}% for ${c.win} sec`);
  }
  return out.length ? ` Combo: ${out.join('; ')}.` : '';
}
const ACT = {
  echo: 'Read',
  trapped: 'Rescue',
  door: 'Enter',
  chest: 'Open',
  grave: 'Read',
  pony: 'Calm',
  herb: 'Gather',
  ore: 'Mine',
  fish: 'Fish',
  portal: 'Enter',
  way: 'Travel',
  page: 'Read',
  beacon: 'Light',
  shrine: 'Touch',
  cat: 'Pick up',
  well: 'Look',
};
function nearInteract() {
  let best = null,
    bd = 1e9;
  for (const n of [...npcs.filter(visNpc), ...nodes.filter(n => !n.dead)]) {
    if (n.k === 'chicken') continue;
    const r = n.k === 'fish' ? 105 : n.k === 'portal' ? 70 : 90,
      d = dist(pl, n);
    if (d < r && d < bd) {
      bd = d;
      best = n;
    }
  }
  return best;
}
function hudTick() {
  {
    const k = `${pl.lvl}|${Object.keys(pl.learn || {}).join()}|${pl.cls}|${pl.sub || ''}|${pl.nov || ''}|${titleOf()}|${(te().cbs || []).join()}`;
    if (barKey !== k) {
      barKey = k;
      buildBar();
    }
  }
  setBar(
    E.php,
    pl.hp / pl.maxhp,
    `${Math.ceil(pl.hp)} / ${pl.maxhp}${pl.shield ? ` (+${pl.shield.a})` : ''}`
  );
  setBar(
    E.pres,
    pl.res / pl.maxres,
    `${Math.floor(pl.res)} / ${pl.maxres}${pl.cls === 'rogue' ? ` · ${pl.cp || 0} combo` : ''}`
  );
  txt(E.plv, pl.lvl);
  const t = pl.target;
  if (t) {
    E.tf.hidden = false;
    if (E.tf._t !== t) {
      E.tf._t = t;
      portrait(E.tpor, t.spr || t.k, t);
    }
    txt(E.tn, t.n);
    E.tn.style.color =
      t.npc || t.node ? (t.k === 'portal' || t.k === 'way' || t.node ? '#9fe8ff' : '#8dff8a') : '';
    if (t.npc || t.node) {
      txt(E.tlv, '');
      setBar(
        E.thp,
        1,
        t.node
          ? t.dead
            ? 'Depleted'
            : `Needs ${PROFS[GSKILL[t.k]].n} ${t.req}`
          : t.k === 'portal'
            ? t.need && !pl.fl[t.need]
              ? 'Sealed'
              : 'Open'
            : 'Friendly'
      );
      txt(E.ttag, t.title || '');
    } else {
      txt(E.tlv, `Lv ${t.lvl}${t.elite ? '+' : ''}`);
      E.tlv.style.color = lvlCol(t.lvl, t.pw);
      setBar(E.thp, t.hp / t.maxhp, t.dead ? 'Dead' : `${Math.ceil(t.hp)} / ${t.maxhp}`);
      txt(
        E.ttag,
        [
          t.elite && 'Elite',
          t.rare && 'Rare',
          t.sub > 0 && 'Submerged',
          t.stun > 0 && 'Stunned',
          t.root > 0 && 'Held',
          t.slow > 0 && !t.root && 'Slowed',
          ...Object.keys(t.dots || {}),
          t.state === 'return' && 'Evading',
        ]
          .filter(Boolean)
          .join(' · ')
      );
    }
  } else E.tf.hidden = true;
  setBar(
    E.xp,
    pl.lvl >= capNow() ? 1 : pl.xp / XPN[pl.lvl],
    pl.lvl >= CAP
      ? `Level ${CAP} · max level`
      : pl.lvl >= capNow()
        ? `Level ${pl.lvl} · ${ACT_BUILT < ACTS.length ? `the road on opens in Act ${ACT_BUILT + 1}` : 'the highest level until Saga 2 is built'}`
        : `Level ${pl.lvl} · ${pl.xp} / ${XPN[pl.lvl]} XP`
  );
  if (pl.cast) {
    E.cast.hidden = false;
    E.castf.style.transform = `scaleX(${(pl.cast.el / (pl.cast.tot || pl.cast.ab.cast)).toFixed(3)})`;
    txt(E.castn, pl.cast.ab.n);
  } else E.cast.hidden = true;
  myAB().forEach((ab, i) => {
    const b = bars[i];
    if (!b) return;
    const cdr = pl.cds[ab.id] || 0,
      g = ab.off ? 0 : pl.gcd,
      p = cdr >= g ? (cdr ? cdr / ab.cd : 0) : g / GCD;
    b.cd.style.setProperty('--p', p.toFixed(3));
    txt(b.cd, cdr > 1.5 ? Math.ceil(cdr) : '');
    /* force a real true/false: toggle(name, undefined) would flip the class on every tick */
    b.el.classList.toggle('nr', !!(pl.res < costOf(ab) || (ab.fin && !pl.cp)));
    b.el.classList.toggle('oor', !ab.self && !!t && !t.dead && !t.npc && !t.node && gap(t) > rangeOf(ab));
    comboShow(b, comboBadge(ab.id));
  });
  for (const [id, cdk, names] of [
    ['pot', 'pot', ['Healing Draught', 'Greater Healing Draught', 'Superior Healing Draught']],
    ['ton', 'tonic', ['Mana Tonic', 'Superior Mana Tonic']],
  ]) {
    const b = bars.find(x => x.id === id);
    if (!b) continue;
    const cdr = pl.cds[cdk] || 0,
      n = names.reduce((a, x) => a + countItem(x), 0);
    b.cd.style.setProperty('--p', (cdr / 45).toFixed(3));
    txt(b.cd, cdr > 1.5 ? Math.ceil(cdr) : '');
    txt(b.n, n);
    b.el.classList.toggle('nr', !n);
  }
  {
    const nb = bars.find(x => x.id === 'nov');
    if (nb && pl.nov) {
      const cdr = pl.cds['nov_' + pl.nov] || 0;
      nb.cd.style.setProperty('--p', (cdr / CURIOS[pl.nov].cd).toFixed(3));
      txt(nb.cd, cdr > 1.5 ? Math.ceil(cdr) : '');
    }
  }
  {
    const tr = talReady();
    $('#bTal').classList.toggle('dot', tr);
    $('#bMenu').classList.toggle('dot', tr);
  }
  const rc_ = pl.cds.recall || 0;
  E.rune.style.setProperty('--p', (rc_ / 90).toFixed(3));
  txt(E.rune, rc_ > 1.5 ? Math.ceil(rc_) : '');
  const bf = Object.values(pl.buffs).map(
    b => `<span class="bf" style="--c:${b.col}">${b.n} ${Math.ceil(b.t / 60)}m</span>`
  );
  for (const [k, n, c] of [
    ['dr', 'Bulwark', '#bfe0ff'],
    ['evade', 'Evasion', '#dff'],
    ['rapid', 'Quickdraw', '#ffe27a'],
    ['guard', 'Guardian', '#fff0b0'],
    ['ambush', 'Hidden', '#c9b8ff'],
  ])
    if (pl[k] > 0) bf.push(`<span class="bf" style="--c:${c}">${n} ${Math.ceil(pl[k])}s</span>`);
  for (const [k, n, c] of buffList())
    bf.push(`<span class="bf" style="--c:${c}">${n} ${Math.ceil(pl[k])}s</span>`);
  if (typeof comboChips === 'function')
    for (const [n, t] of comboChips())
      bf.push(`<span class="bf" style="--c:#ffcf5a">${esc(n)} ${Math.ceil(t)}s</span>`);
  if (pl.shield) bf.push(`<span class="bf" style="--c:#ffe08a">Shield ${pl.shield.a}</span>`);
  if (countItem('Ember Feather')) bf.push('<span class="bf" style="--c:#ff8a3d">Ember Feather</span>');
  html(E.buffs, bf.join(''));
  const ia = pl.dead ? null : nearInteract();
  if (ia) {
    E.act.hidden = false;
    if (E.act._n !== ia) {
      E.act._n = ia;
      txt(E.actl, ACT[ia.k] || 'Talk');
      txt(E.actn, ia.n);
      layoutPad();
    }
  } else {
    E.act.hidden = true;
    E.act._n = null;
  }
  uiTick();
  if (!E.bags.hidden) txt($('#gold'), `${pl.gold} gold · ${pl.inv.length}/${pl.bag} slots`);
}

/* ---------- The frame-rate display (Settings > Show frame rate, or ?fps in the address). Shows frames per second,
   the slowest frame of the last second (what you feel as a stutter), and in 3D where the time went: characters,
   effects, sending the scene to the graphics card, the 2D overlay; plus the 3D quality level and pixels per point.
   The graphics card's own work isn't timed here: if every number is small but the frame rate is low, the
   graphics card is the limit, and a lower 3D quality is the cure. ---------- */
const FPS = { el: null, t0: 0, n: 0, worst: 0, last: 0, acc: null };
function perfHud(now) {
  const on = SET.fps || /[?&]fps\b/.test(location.search);
  if (!on) {
    if (FPS.el) FPS.el.hidden = true;
    return;
  }
  if (!FPS.el) {
    FPS.el = document.createElement('div');
    FPS.el.id = 'fpsHud';
    document.body.appendChild(FPS.el);
  }
  FPS.el.hidden = false;
  const dt = FPS.last ? now - FPS.last : 0;
  FPS.last = now;
  FPS.n++;
  FPS.worst = Math.max(FPS.worst, dt);
  const st = R3 && R3.drawing && R3.stats;
  if (st) {
    const a = FPS.acc || (FPS.acc = { chars: 0, fx: 0, draw: 0, over: 0 });
    for (const k in a) a[k] += st[k];
  }
  if (now - FPS.t0 < 1000) return;
  const fps = Math.round((FPS.n * 1000) / (now - FPS.t0)),
    f = v => (v / FPS.n).toFixed(1);
  let h = `<b>${fps} fps</b> · slowest frame ${Math.round(FPS.worst)} ms`;
  if (st && FPS.acc)
    h += `<br>3D ${st.q} · ${st.scale.toFixed(2)} px/pt · characters ${f(FPS.acc.chars)} · effects ${f(FPS.acc.fx)} · scene ${f(FPS.acc.draw)} · overlay ${f(FPS.acc.over)} ms`;
  else h += '<br>2D view';
  FPS.el.innerHTML = h;
  FPS.t0 = now;
  FPS.n = 0;
  FPS.worst = 0;
  FPS.acc = null;
}
