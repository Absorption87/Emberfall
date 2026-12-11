/* ---------- Quest kinds: escort, defend, run, stealth, investigation and choices. ---------- */
let ESC = null,
  DEF = null,
  RUN = null,
  STL = null;
const PZS = {};
const qkEl = document.createElement('div');
qkEl.id = 'qk';
qkEl.hidden = true;
document.getElementById('hud').appendChild(qkEl);
let qkHTML = '';
function setQk(h) {
  if (h === qkHTML) return;
  qkHTML = h;
  qkEl.hidden = !h;
  qkEl.innerHTML = h;
}
const qPending = id => {
  const st = qs[id],
    q = qById(id);
  return st && st.st === 'active' && q && !qComplete(q);
};
function qkEnter(id) {
  for (const qid in QK) {
    const K = QK[qid];
    if (!qPending(qid)) continue;
    if (K.esc && K.esc.map === id && !ESC) {
      const n = NPC({
        id: 'esc_' + qid,
        k: 'folk',
        n: K.esc.n,
        title: 'Walk with them',
        x: K.esc.from[0],
        y: K.esc.from[1],
        pal: K.esc.pal,
        esc: 1,
      });
      n.ph = 0;
      MAP.npcs.push(n);
      ESC = { q: qid, K: K.esc, n, i: 0, hp: 100, go: 0, amb: [], waitT: 0 };
    }
    if (K.def && K.def.map === id && !DEF) DEF = { q: qid, K: K.def, t: 0, out: 0, sp: 2, on: 0, adds: [] };
    if (K.stealth && K.stealth.map === id && !STL)
      STL = {
        q: qid,
        K: K.stealth,
        cd: 0,
        s: K.stealth.sentries.map(s => ({
          x: s.path[0][0],
          y: s.path[0][1],
          path: s.path,
          i: 1,
          sp: s.sp,
          dx: 1,
          dy: 0,
          wait: 0,
          ph: 0,
        })),
      };
  }
}
function ESC_leave(id) {
  if (ESC) {
    const i = MAP.npcs.indexOf(ESC.n);
    if (i >= 0) MAP.npcs.splice(i, 1);
    ESC = null;
  }
  DEF = null;
  STL = null;
  if (RUN && id !== RUN.K.map) {
    log('You left the course. The run is off.', 'cb');
    RUN = null;
  }
}
listen('travel', () => {
  if (pl) qkEnter(MAP.id);
});
listen('questAccept', q => {
  if (QK[q.id]) later(0.05, () => qkEnter(MAP.id));
  if (q.inv)
    log(
      `Talk to ${Object.values(q.inv.who).join(', ')}. Look for the <b>Ask</b> button when you talk to them.`,
      'q'
    );
});
listen('questDone', q => {
  const t = TOOL_OF[q.id];
  if (t && !pl.fl['tool_' + t]) {
    pl.fl['tool_' + t] = 1;
    toolsSync();
    toast('Tool: ' + TOOLS[t].n, TOOLS[t].d);
    log(`<b>New tool: ${TOOLS[t].n}.</b> ${TOOLS[t].d}`, 'q');
  }
});
function qkTick(dt) {
  if (!pl || pl.dead || cut) {
    setQk('');
    return;
  }
  let hud = '';
  if (ESC) {
    const E2 = ESC,
      n = E2.n,
      K = E2.K;
    if (!qPending(E2.q)) {
      const i = MAP.npcs.indexOf(n);
      if (i >= 0) MAP.npcs.splice(i, 1);
      ESC = null;
    } else {
      E2.amb = E2.amb.filter(a => !a.dead && !a.gone);
      if (!E2.go) {
        if (dist(pl, n) < 90) {
          E2.go = 1;
          ft(n, "Let's go!", '#fff');
          log(`<b>${esc(K.n)}:</b> Stay close to me!`, 'say');
        }
        hud = `<b>Escort ${esc(K.n)}</b><small>Walk up to them to set off.</small>`;
      } else {
        let mv = false;
        for (const a of E2.amb)
          if (dist(a, n) < 60) {
            a.escT = (a.escT == null ? 0.8 : a.escT) - dt;
            if (a.escT <= 0) {
              a.escT = 1.6;
              E2.hp -= 8;
              ft(n, '-8', '#ff6b5a');
              burst(n.x, n.y - 20, '#ff6b5a', 4, 50);
            }
          }
        if (E2.hp <= 0) {
          log(
            `<b>${esc(K.n)}</b> panics and runs all the way back. Find them where you started to try again.`,
            'yell'
          );
          for (const a of E2.amb) a.gone = 1;
          Object.assign(E2, { i: 0, hp: 100, go: 0, amb: [] });
          n.x = K.from[0];
          n.y = K.from[1];
          n.path = null;
        } else if (E2.amb.length) {
          E2.waitT -= dt;
          if (E2.waitT <= 0) {
            E2.waitT = 4;
            ft(n, 'Help!', '#ffcf5a');
          }
        } else if (dist(pl, n) > 170) {
          E2.waitT -= dt;
          if (E2.waitT <= 0) {
            E2.waitT = 4;
            ft(n, 'Wait for me!', '#fff');
          }
        } else {
          const w = K.path[E2.i];
          mv = chaseTo(n, w[0], w[1], 72, dt, 6);
          if (Math.hypot(n.x - w[0], n.y - w[1]) < 14) {
            const am = K.amb && K.amb[E2.i];
            if (am) {
              for (const k of am) {
                const p = spotNear(n.x, n.y, 120, 180);
                if (p) {
                  addTemp(k, p[0], p[1]);
                  const a = mobs[mobs.length - 1];
                  E2.amb.push(a);
                }
              }
              log('Ambush!', 'yell');
            }
            E2.i++;
            if (E2.i >= K.path.length) {
              qev('obj', 'esc_' + E2.q);
              ft(n, 'We made it!', '#8dff8a', 1);
              later(1.5, () => {
                const i = MAP.npcs.indexOf(n);
                if (i >= 0) MAP.npcs.splice(i, 1);
              });
              ESC = null;
            }
          }
        }
        n.ph = mv ? (n.ph || 0) + dt * 10 : 0;
        if (ESC)
          hud = `<b>Escort ${esc(K.n)}</b><span class="rbar"><i style="width:${Math.max(0, E2.hp)}%;background:#7dff8a"></i></span><small>${E2.amb.length ? 'Protect them!' : 'Stay close, and keep enemies off them.'}</small>`;
      }
    }
  }
  if (DEF) {
    const D = DEF,
      K = D.K;
    if (!qPending(D.q)) DEF = null;
    else {
      const inside = Math.hypot(pl.x - K.x, (pl.y - K.y) / 0.7) < K.r;
      if (!D.on) {
        if (inside) {
          D.on = 1;
          banner('Hold your ground!', `Stay inside the circle for ${K.dur} seconds.`);
        }
      } else {
        if (inside) {
          D.t += dt;
          D.out = 0;
        } else {
          D.out += dt;
          if (D.out > 6) {
            log('You left your post. The enemies scatter. Step back into the circle to start again.', 'yell');
            for (const a of D.adds) a.gone = 1;
            Object.assign(D, { t: 0, out: 0, on: 0, sp: 2, adds: [] });
          }
        }
        D.sp -= dt;
        if (D.on && D.sp <= 0) {
          D.sp = K.every;
          for (const k of K.kinds) {
            const p = spotNear(K.x, K.y, K.r + 40, K.r + 140);
            if (p) {
              addTemp(k, p[0], p[1]);
              D.adds.push(mobs[mobs.length - 1]);
            }
          }
        }
        if (D.t >= K.dur) {
          qev('obj', 'def_' + D.q);
          banner('Held!', '');
          for (const a of D.adds) if (!a.dead) a.state = 'chase';
          DEF = null;
        }
      }
      if (DEF)
        hud = D.on
          ? `<b>Hold for ${Math.ceil(K.dur - D.t)}s</b>${D.out > 0 ? `<small>Get back inside! ${Math.ceil(6 - D.out)}s</small>` : '<small>Stay inside the circle.</small>'}`
          : '<b>Defend</b><small>Step into the marked circle to begin.</small>';
    }
  }
  if (RUN) {
    const R = RUN;
    R.t -= dt;
    const w = R.K.rings[R.i];
    if (w && Math.hypot(pl.x - w[0], pl.y - w[1]) < 48) {
      R.i++;
      sfx('coin');
      ring(w[0], w[1], 60, '#9fe8ff');
      if (R.i >= R.K.rings.length) {
        qev('obj', 'run_' + R.q);
        banner('Made it!', `${Math.ceil(R.t)} seconds to spare.`);
        RUN = null;
      }
    }
    if (RUN && R.t <= 0) {
      log(`Out of time. Talk to ${npcName(R.K.start)} to try again.`, 'yell');
      RUN = null;
    }
    if (RUN) hud = `<b>${Math.ceil(R.t)}s</b><small>Marker ${R.i + 1} of ${R.K.rings.length}</small>`;
  }
  if (STL) {
    const S = STL;
    if (!qPending(S.q)) STL = null;
    else {
      S.cd -= dt;
      for (const s of S.s) {
        if (s.wait > 0) {
          s.wait -= dt;
          const a = Math.atan2(s.dy, s.dx) + dt * 1.6;
          s.dx = Math.cos(a);
          s.dy = Math.sin(a);
        } else {
          const w = s.path[s.i],
            dx = w[0] - s.x,
            dy = w[1] - s.y,
            d = Math.hypot(dx, dy);
          if (d < 3) {
            s.i = (s.i + 1) % s.path.length;
            s.wait = 1.6;
          } else {
            const st = Math.min(d, s.sp * dt);
            s.x += (dx / d) * st;
            s.y += (dy / d) * st;
            s.dx = dx / d;
            s.dy = dy / d;
            s.ph += dt * 10;
          }
        }
        if (S.cd <= 0 && seen(s)) {
          S.cd = 2;
          ft(s, '!', '#ff5a4a', 1);
          sfx('hurt');
          shake = 0.2;
          log('Spotted! You scramble back to where you started.', 'yell');
          pl.x = S.K.start[0];
          pl.y = S.K.start[1];
          pl.path = null;
          pl.moveTo = null;
          pl.target = null;
          pl.auto = false;
          burst(pl.x, pl.y - 10, '#ffcf5a', 14, 60);
          break;
        }
      }
      if (STL && Math.hypot(pl.x - S.s[0].x, pl.y - S.s[0].y) < 500)
        hud = `<b>Stay unseen</b><small>Keep out of the watchers' sight cones.${pl.cls === 'rogue' ? ' Stealth shrinks them.' : ''}</small>`;
    }
  }
  setQk(hud);
}
const SEE_R = 140,
  SEE_A = 0.62;
function seen(s) {
  const dx = pl.x - s.x,
    dy = pl.y - s.y,
    d = Math.hypot(dx, dy),
    R = pl.ambush > 0 || pl.evade > 0 ? SEE_R * 0.45 : SEE_R;
  if (d > R) return false;
  if (d < 26) return true;
  const a = Math.acos(clamp((dx * s.dx + dy * s.dy) / d, -1, 1));
  return a < SEE_A && lineWalk(MAP, s.x, s.y, pl.x, pl.y);
}
/* talking to quest objects */
function qkTalk(n) {
  if (
    n.wander &&
    n.k === 'folk' &&
    (npcMark(n.id) ||
      QUESTS.some(q => q.g === n.id && qs[q.id] && qs[q.id].st === 'active') ||
      QUESTS.some(q => q.inv && q.inv.who[n.id] && qs[q.id] && qs[q.id].st === 'active'))
  ) {
    qev('talk', n.id);
    closePanels();
    pl.talk = n;
    dlgMode = '';
    E.dlg.hidden = false;
    renderDlg();
    return true;
  }
  if (n.esc) {
    const E2 = ESC;
    ft(
      n,
      E2 && E2.go ? pick(['Lead on!', 'Right behind you.', 'Is it much further?']) : 'Ready when you are.',
      '#fff'
    );
    return true;
  }
  if (n.k === 'pz') {
    const g = n.grp,
      lit = PZS[g] || (PZS[g] = []);
    if (lit.includes(n.ord)) {
      log('Already lit.', 'cb');
      return true;
    }
    const all = npcs.filter(o => o.k === 'pz' && o.grp === g).length;
    if (n.ord === lit.length + 1) {
      lit.push(n.ord);
      sfx('heal');
      ring(n.x, n.y, 50, '#9fe8ff');
      burst(n.x, n.y - 14, '#dff6ff', 14, 60);
      log(`It lights up. (${lit.length}/${all})`, 'say');
      if (lit.length >= all) {
        qev('obj', 'pz_' + g);
        banner(g === 'sky' ? 'The sky is read' : 'The galleries sing', '');
        ring(pl.x, pl.y, 200, '#9fe8ff');
      }
    } else {
      PZS[g] = [];
      sfx('hurt');
      log(
        g === 'sky'
          ? 'The star points flicker out. That was the wrong order.'
          : 'The crystals go dark with a sour hum. Wrong order: start again from one.',
        'cb'
      );
      shake = 0.1;
    }
    return true;
  }
  if (n.k === 'goal') {
    qev('obj', n.o);
    sfx('loot');
    burst(n.x, n.y - 10, '#ffd86b', 16, 70);
    log(
      n.o === 'pick'
        ? "You ease Durrik's pick out of the rubble without a sound."
        : 'You lift the storm egg out of the nest. It is warm, and it hums.',
      'say'
    );
    return true;
  }
  return false;
}
/* dialog additions: Ask buttons, Start buttons, choices */

/* quest-kind buttons in a conversation: sell non-upgrades, ask, start a run */
function qkDlg(n) {
  let h = '';
  if ((n.k === 'trader' || n.vendor) && pl) {
    const sc = sellable();
    if (sc.length) {
      const g = sc.reduce((a, i) => a + i.val * (i.count || 1), 0);
      h += `<div class="row"><button class="btn alt" data-x="qk_sellnu" title="Junk, and gear no better than what you wear. Keeps potions, food, materials, quest items, boss uniques and gear for empty slots.">Sell ${sc.length} non-upgrade${sc.length > 1 ? 's' : ''} for ${g} gold</button></div>`;
    }
  }
  for (const q of QUESTS) {
    const st = qs[q.id];
    if (!q.inv || !st || st.st !== 'active') continue;
    const w = q.inv.who[n.id];
    if (!w) continue;
    const asked = (st.asked || {})[n.id];
    h += asked
      ? `<div class="qcard"><b class="cz">${esc(q.name)}</b><p class="say lore">${esc(q.inv.clue[n.id])}</p></div>`
      : `<div class="row"><button class="btn" data-x="qk_ask" data-q="${q.id}" data-w="${n.id}">Ask about ${esc(q.name)}</button></div>`;
  }
  for (const qid in QK) {
    const K = QK[qid].run;
    if (!K || K.start !== n.id || !qPending(qid)) continue;
    h +=
      RUN && RUN.q === qid
        ? '<p class="rw">Go, go, go!</p>'
        : `<div class="row"><button class="btn" data-x="qk_run" data-q="${qid}">${qid === 'relay' ? 'Start the tide run' : 'Start the run'}</button></div>` +
          (K.low
            ? `<p class="rw">${RU.tide === 'low' ? `Low tide: ${Math.ceil(RU.tideT)}s left.` : `High tide. Low tide in ${Math.ceil(RU.tideT)}s.`}</p>`
            : '');
  }
  return h;
}
const choiceCard = q =>
  `<div class="qcard"><b class="cz">${esc(q.name)}</b><p class="say lore">${esc(q.ask)}</p><div class="dest">${q.choice.map((c, i) => `<button class="btn" data-x="qk_choose" data-q="${q.id}" data-c="${i}">${esc(c.label)}</button>`).join('')}</div><p class="rw">Reward: ${q.xp} XP, and whatever your choice brings.</p></div>`;
SYS_ACT.qk_sellnu = d => {
  sellNonUp();
  renderDlg();
};
SYS_ACT.qk_ask = d => {
  const q = qById(d.q),
    st = qs[q.id];
  st.asked = st.asked || {};
  if (!st.asked[d.w]) {
    st.asked[d.w] = 1;
    const i = q.o.findIndex(o => o.t === 'ask');
    st.c[i] = Object.keys(st.asked).length;
    log(`<b>${esc(q.inv.who[d.w])}:</b> ${esc(q.inv.clue[d.w])}`, 'say');
    log(`${q.o[i].l}: ${st.c[i]}/${q.o[i].n}`, 'q');
    checkQ(q);
    qtDirty = 1;
    save();
  }
  renderDlg();
};
SYS_ACT.qk_run = d => {
  const K = QK[d.q].run;
  const sp = SPD * (1 + (pl.spd || 0)) * (pl.mount ? 1 + MOUNT_SP[pl.mount] : 1);
  let len = 0,
    px = pl.x,
    py = pl.y;
  for (const [x2, y2] of K.rings) {
    len += Math.hypot(x2 - px, y2 - py);
    px = x2;
    py = y2;
  }
  const time = Math.round((len / sp) * 1.35 + 5);
  if (K.low && (RU.tide !== 'low' || RU.tideT < time + 2)) {
    err(RU.tide === 'low' ? 'The tide turns too soon' : 'Wait for low tide');
    log(
      RU.tide === 'low'
        ? `Not enough low tide left. Next low tide in ${Math.ceil(RU.tideT + TIDE_LEN.high)}s.`
        : `The sandbars are under water. Low tide in ${Math.ceil(RU.tideT)}s.`,
      'cb'
    );
    return;
  }
  RUN = { q: d.q, K, i: 0, t: time };
  closePanels();
  banner('Go!', `${time} seconds. Touch every marker in order.`);
  sfx('bell');
};
SYS_ACT.qk_choose = d => {
  const q = qById(d.q),
    c = q.choice[+d.c];
  complete(q);
  if (c.gold) {
    pl.gold += c.gold;
    log(`You receive ${c.gold} gold.`, 'cb');
  }
  for (const [nm, k] of c.give || []) give(stack(nm, k));
  if (c.gear) give(gear(Math.max(PLV(), q.pw || q.lvl) + 1, lootCap(), c.gear[1]));
  if (c.flag) pl.fl[c.flag] = 1;
  log(c.text, 'say');
  if (q.inv) banner(c.right ? 'Solved' : 'Not quite', c.right ? 'You found the truth.' : '');
  renderDlg();
  save();
};
/* drawing */
function drawQkGround() {
  const c = ctx;
  if (DEF && MAP.id === DEF.K.map) {
    const K = DEF.K;
    c.save();
    c.globalAlpha = DEF.on ? 0.5 : 0.35 + 0.15 * Math.sin(T * 3);
    c.strokeStyle = '#ffcf5a';
    c.setLineDash([10, 8]);
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(K.x, K.y, K.r, K.r * 0.7, 0, 0, 7);
    c.stroke();
    c.globalAlpha = 0.08;
    c.fillStyle = '#ffcf5a';
    c.fill();
    c.restore();
  }
  if (RUN && MAP.id === RUN.K.map)
    RUN.K.rings.forEach(([x, y], i) => {
      if (i < RUN.i) return;
      const nx = i === RUN.i;
      c.save();
      c.globalAlpha = nx ? 0.9 : 0.4;
      c.strokeStyle = nx ? '#9fe8ff' : '#dff6ff';
      c.lineWidth = nx ? 4 : 2;
      c.beginPath();
      c.ellipse(x, y, 30 + (nx ? Math.sin(T * 5) * 4 : 0), 18, 0, 0, 7);
      c.stroke();
      c.restore();
    });
  if (STL)
    for (const s of STL.s) {
      const R = pl && (pl.ambush > 0 || pl.evade > 0) ? SEE_R * 0.45 : SEE_R,
        a = Math.atan2(s.dy, s.dx);
      c.save();
      c.fillStyle = 'rgba(255,90,70,.16)';
      c.strokeStyle = 'rgba(255,120,90,.45)';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(s.x, s.y);
      for (let k = -SEE_A; k <= SEE_A + 0.01; k += SEE_A / 6)
        c.lineTo(s.x + Math.cos(a + k) * R, s.y + Math.sin(a + k) * R);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
    }
}
/* in3d: the 3D view draws the sentries (as cards), the escort's bar and the ring numbers itself, standing up */
function drawQkTop(in3d) {
  const c = ctx;
  if (ESC && ESC.go && !in3d) {
    const n = ESC.n,
      y = n.y - hd(n) - 26;
    rrect(c, n.x - 20, y, 40, 5, 2, 'rgba(0,0,0,.6)');
    rrect(c, n.x - 19, y + 1, (38 * Math.max(0, ESC.hp)) / 100, 3, 1, '#7dff8a');
    if (ESC.i < ESC.K.path.length) {
      const w = ESC.K.path[ESC.i];
      c.save();
      c.globalAlpha = 0.5;
      c.setLineDash([4, 6]);
      line(c, n.x, n.y, w[0], w[1], '#8dff8a', 2);
      c.restore();
    }
  }
  if (STL && !in3d) {
    const k = STL.K.map === 'deep' ? 'shardling' : 'harpy';
    for (const s of STL.s) {
      sprite(c, MT[k].spr || k, s.x, s.y, s.dx >= 0 ? 1 : -1, s.ph, 1, T, {});
    }
  }
  for (const g in PZS)
    for (const n of npcs)
      if (n.k === 'pz' && n.grp === g && PZS[g].includes(n.ord))
        glow(c, n.x, n.y - 14, 30, g === 'sky' ? '255,240,180' : '150,230,255', 0.7);
  if (RUN && MAP.id === RUN.K.map && !in3d) {
    const w = RUN.K.rings[RUN.i];
    if (w) {
      c.save();
      c.font = '800 16px Cinzel,serif';
      c.textAlign = 'center';
      c.lineWidth = 3;
      c.strokeStyle = '#000';
      c.fillStyle = '#9fe8ff';
      c.strokeText(String(RUN.i + 1), w[0], w[1] - 24);
      c.fillText(String(RUN.i + 1), w[0], w[1] - 24);
      c.restore();
    }
  }
}
listen('tick', qkTick);
