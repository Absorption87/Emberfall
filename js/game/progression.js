/* ---------- Progression: talents (TE), paths, combo talents, level milestones and titles. ---------- */
/* talents: a tree for each class (data/progress.js), plus the passive of the chosen path */
function talEff() {
  const o = { dmg: {}, cd: {}, cost: {} };
  if (!pl) return o;
  const add = (e, r) => {
    for (const k in e) {
      if (k === 'dmg' || k === 'cd' || k === 'cost') {
        for (const a in e[k]) o[k][a] = (o[k][a] ?? 1) * Math.pow(e[k][a], r);
      } else if (k === 'all') o.all = (o.all || 1) * Math.pow(e.all, r);
      else if (k === 'cb') (o.cbs = o.cbs || []).push(e.cb);
      else o[k] = (o[k] || 0) + e[k] * r;
    }
  };
  for (const lv of TIER_LV) {
    const i = (pl.tal2 || {})[lv];
    if (i != null && TIERS[pl.cls][TIER_LV.indexOf(lv)][i]) add(TIERS[pl.cls][TIER_LV.indexOf(lv)][i].e, 1);
  }
  if (pl.sub && SUBS[pl.sub]) add(SUBS[pl.sub].e, 1);
  add(profSt(), 1);
  return o;
}
let TE = null;
const te = () => TE || (TE = talEff());
const abMul = id => te().dmg[id] ?? 1;
const cdMul = id => (te().cd[id] ?? 1) * (1 - (te().cdAll || 0));
const costMul = id => (te().cost[id] ?? 1) * (te().all || 1);
function pickTal(lv, i) {
  if (!pl || !tierKnown(lv)) {
    err(pl && pl.lvl >= lv ? (lv >= 20 ? 'Beat Varn in the Trial of the Yard first' : 'Varn has not taught you this yet') : `Unlocks at level ${lv}`);
    return;
  }
  pl.tal2 = pl.tal2 || {};
  if (pl.tal2[lv] != null) {
    err('Already chosen. Hask can reset your talents.');
    return;
  }
  pl.tal2[lv] = i;
  TE = null;
  stats();
  sfx('quest');
  log(`Talent chosen: <b>${TIERS[pl.cls][TIER_LV.indexOf(lv)][i].n}</b>.`, 'q');
  renderTal();
  save();
}
function respec() {
  const c = respecCost();
  if (pl.gold < c) {
    err('Not enough gold');
    return;
  }
  pl.gold -= c;
  pl.tal2 = {};
  TE = null;
  stats();
  log('Hask drills the old habits out of you. Choose your talents again.', 'q');
  renderDlg();
  save();
}
const respecCost = () => Math.round(PRICE.respec(PLV()));
function renderTal() {
  if (E.tal.hidden || !pl) return;
  const L = TIERS[pl.cls];
  let h = `<div class="sh"><h3>Talents</h3><button class="x" data-act="close" aria-label="Close">×</button></div><p class="rw">At levels 5, 10, 15, 20, 25 and 30 you choose one of four, once Varn has taught you the tier. The fourth, marked Combo, rewards using two abilities together. Mix and match to build toward staying alive, hitting hard, or something in between. Hask resets them for ${respecCost()} gold.</p>`;
  TIER_LV.forEach((lv, ti) => {
    const ch = (pl.tal2 || {})[lv];
    h +=
      `<div class="ph">Level ${lv}<span>${pl.lvl < lv ? 'Locked' : !tierKnown(lv) ? (lv >= 20 ? 'After the Trial of the Yard' : 'Lesson from Varn first') : ch != null ? 'Chosen' : 'Choose one'}</span></div><div class="tals t4">` +
      L[ti]
        .map((t, i) => {
          const on = ch === i,
            can = tierKnown(lv) && ch == null;
          return `<button class="tal${on ? ' on full' : ''}${t.combo ? ' cbt' : ''}" data-tl="${lv}:${i}" ${can || on ? '' : 'aria-disabled="true"'}><b>${esc(t.n)}${t.combo ? '<i class="cbtag">Combo</i>' : ''}</b><small>${esc(t.d)}</small></button>`;
        })
        .join('') +
      '</div>';
  });
  E.tal.innerHTML = h;
}
const talReady = () => pl && tiersOpen() > 0;
/* milestone celebrations at 10, 20 and 30 */
function milestone(lv) {
  const M = MILESTONE[lv];
  if (!M) return;
  setTimeout(() => {
    banner(`Milestone: ${M.t}`, M.s);
    toast(`Level ${lv} milestone`, M.t);
    sfx('ach');
    ring(pl.x, pl.y, 160, '#ffcf5a');
    burst(pl.x, pl.y - 30, '#ffcf5a', 60, 200);
  }, 2600);
  log(`<b>Milestone reached: ${M.t}.</b> ${M.s}`, 'q');
  if (lv === 30) {
    log('<b>Ember Ascendance</b> is on your action bar. Look it up in your spellbook.', 'q');
  }
}
const titleOf = () =>
  pl.fl.keeper
    ? 'Keeper of the Ember'
    : pl.lvl >= 30
      ? 'Emberborn'
      : pl.sub
        ? SUBS[pl.sub].n
        : pl.lvl >= LV_TRIAL && isDone('trial')
          ? 'Veteran'
          : '';
/* choosing a path at level 20, from Hask */
const pathCost = () => Math.round(PRICE.path(PLV()));
function pathDlg() {
  if (pl.lvl < 20)
    return `<p class="rw">At level 20 you'll choose a path. ${SUB_OF[pl.cls].map(k => esc(SUBS[k].n)).join(' or ')}.</p>`;
  if (pl.sub)
    return `<div class="qcard"><b class="cz">Your path: ${esc(SUBS[pl.sub].n)}</b><p class="rw">${esc(SUBS[pl.sub].d)}</p><div class="row"><button class="btn alt sm" data-x="unsub" ${pl.gold >= pathCost() ? '' : 'disabled'}>Change path, ${pathCost()} gold</button></div></div>`;
  return (
    `<div class="qcard"><b class="cz">Choose your path</b><p class="rw">This adds a passive bonus and two abilities, one now and one at level 25.</p><div class="paths">` +
    SUB_OF[pl.cls]
      .map(k => {
        const S = SUBS[k];
        return `<div class="pathc"><b>${esc(S.n)}</b><p>${esc(S.d)}</p>${S.ab.map(a => `<p class="rw"><span class="sbi sm" style="--c:${a.col}">${svg(a.ic)}</span> <b>${esc(a.n)}</b> (level ${a.lv}): ${esc(a.d)}</p>`).join('')}<button class="btn" data-x="sub" data-k="${k}">Walk this path</button></div>`;
      })
      .join('') +
    '</div></div>'
  );
}
function chooseSub(k) {
  if (!SUBS[k] || SUBS[k].c !== pl.cls || pl.lvl < 20 || pl.sub) return;
  pl.sub = k;
  TE = null;
  stats();
  buildBar();
  sfx('lvl');
  ring(pl.x, pl.y, 150, '#ffcf5a');
  burst(pl.x, pl.y - 30, '#ffcf5a', 50, 180);
  banner(SUBS[k].n, 'Your path is chosen.');
  log(
    `You walk the path of the <b>${SUBS[k].n}</b>. You learn ${SUBS[k].ab
      .filter(a => a.lv <= pl.lvl)
      .map(a => `<b>${a.n}</b>`)
      .join(' and ')}.`,
    'q'
  );
  for (const q of QUESTS) if (qs[q.id] && qs[q.id].st === 'active') checkQ(q);
  qtDirty = 1;
  renderDlg();
  save();
}
function unSub() {
  const c = pathCost();
  if (pl.gold < c) {
    err('Not enough gold');
    return;
  }
  pl.gold -= c;
  pl.sub = null;
  TE = null;
  stats();
  buildBar();
  log('You set your path aside. Choose again whenever you are ready.', 'q');
  renderDlg();
  save();
}
/* ===== combo talents ===== */
const NODMG = new Set([
  'wind',
  'bulwark',
  'mend',
  'blink',
  'dress',
  'flip',
  'quick',
  'ward',
  'renew',
  'guard',
  'evade',
  'vanish',
  'tide',
  'recall',
  'asc',
]);
const myCombos = () => (te().cbs || []).map(k => COMBOS[k]).filter(Boolean);
function cbState() {
  return pl.cb || (pl.cb = { p: {}, s: {}, w: null });
}
const abName = id => {
  const a = fullAB().find(a => a.id === id);
  return a ? a.n : id;
};
/* called as an ability fires: returns the damage multiplier for this cast, and sets up primes and stacks for later */
function comboTake(ab) {
  if (!pl) return 1;
  const C = myCombos();
  if (!C.length) return 1;
  const S = cbState(),
    id = ab.id;
  let m = 1;
  const pr = S.p[id] || (!NODMG.has(id) && S.p.any);
  if (pr && pr.until > T) {
    m *= 1 + pr.x;
    ft(pl, 'Combo!', '#ffcf5a');
    delete S.p[pr === S.p.any ? 'any' : id];
  }
  for (const c of C)
    if (c.t === 'stack' && c.b.includes(id)) {
      const k = c.s,
        st = S.s[k];
      if (st && st.n && st.until > T) {
        m *= 1 + c.x * st.n;
        ft(pl, `${k} ×${st.n}`, '#ffcf5a');
      }
      delete S.s[k];
    }
  for (const c of C) {
    const i = c.a.indexOf(id);
    if (i < 0) continue;
    if (c.t === 'combo') {
      const b = c.alt ? c.b[i] : null,
        targets = b ? [b] : c.b;
      for (const t of targets) {
        /* two talents can prime the same ability (Frostfire and Spellweave): the stronger bonus wins */
        const old = S.p[t],
          keep = old && old.until > T && old.x > c.x;
        S.p[t] = { x: keep ? old.x : c.x, until: Math.max(T + c.win, keep ? old.until : 0), from: id };
        if (c.reset && t !== 'any') pl.cds[t] = 0;
      }
    } else if (c.t === 'stack') {
      const st = S.s[c.s] || (S.s[c.s] = { n: 0 });
      st.n = Math.min(c.max, st.n + 1);
      st.until = T + 10;
    } else if (c.t === 'reset') {
      if (Math.random() < c.ch)
        for (const b of c.b)
          if ((pl.cds[b] || 0) > 0) {
            pl.cds[b] = 0;
            ft(pl, `${abName(b)} ready!`, '#9fe8ff');
          }
    } else if (c.t === 'after') {
      S.w = { x: c.x, until: T + c.win, s: c.s };
      ft(pl, c.s, '#ffb070');
    }
  }
  return m;
}
function comboKill() {
  if (!pl) return;
  for (const c of myCombos())
    if (c.t === 'kill')
      for (const a of c.a)
        if ((pl.cds[a] || 0) > 0) {
          pl.cds[a] = 0;
          ft(pl, `${abName(a)} ready!`, '#9fe8ff');
        }
}
listen('kill', m => {
  if (!m.ally) comboKill();
});
/* the combo window's damage bonus (called from dmgMod) */
function comboDmgMod(a) {
  const w = pl && pl.cb && pl.cb.w;
  if (w && w.until > T) a = Math.round(a * (1 + w.x));
  return a;
}
/* what the action bar shows on one ability button: primed (+%, seconds left), stacks it spends or builds, and the
   damage window of an 'after' combo. Returns null when there is nothing to show. */
function comboBadge(id) {
  if (!pl || !pl.cb) return null;
  const S = pl.cb,
    o = {},
    pr = S.p[id] || (!NODMG.has(id) && S.p.any);
  if (pr && pr.until > T) {
    o.prm = Math.round(pr.x * 100);
    o.left = pr.until - T;
  }
  for (const c of myCombos())
    if (c.t === 'stack') {
      const st = S.s[c.s],
        n = st && st.until > T ? st.n : 0;
      if (c.b.includes(id) && n) o.spend = [c.s, n, Math.round(c.x * n * 100)];
      if (c.a.includes(id)) o.build = [n, c.max];
    }
  if (S.w && S.w.until > T && !NODMG.has(id)) o.aft = 1;
  return o.prm || o.spend || o.build || o.aft ? o : null;
}
function comboChips() {
  if (!pl || !pl.cb) return [];
  const S = pl.cb,
    o = [];
  for (const k in S.p) {
    const p = S.p[k];
    if (p.until > T)
      o.push([`${k === 'any' ? 'Next hit' : abName(k)} +${Math.round(p.x * 100)}%`, p.until - T]);
  }
  for (const k in S.s) {
    const s = S.s[k];
    if (s.n && s.until > T) o.push([`${k} ×${s.n}`, s.until - T]);
  }
  if (S.w && S.w.until > T) o.push([S.w.s, S.w.until - T]);
  return o;
}
