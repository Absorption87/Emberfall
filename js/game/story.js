/* ---------- The story between quests: couriers and letters, the late lands, the ending, and Maren beneath the well. ---------- */
/* buff effects for the new cooking and smithing recipes (data/reshape3.js) */

/* ===== the Elder's courier: her next story quest finds you wherever you are ===== */
function courier() {
  if (!pl || pl.dead || cut || MAP.id === 'over' || pl.fl.vanish) return;
  const q = QUESTS.find(q => q.courier && qAvail(q));
  if (!q) return;
  log('A courier from Hearthmoor finds you, out of breath, with a letter sealed in red wax.', 'q');
  log(`<b>Elder Maren writes:</b> ${esc(q.text)}`, 'say');
  accept(q);
}
listen('questDone', q => {
  if (q.letter)
    later(1.2, () => {
      log('A courier brings a letter from Elder Maren.', 'q');
      log(`<b>Elder Maren writes:</b> ${esc(q.letter)}`, 'say');
    });
  later(3, courier);
});
listen('questDone', q => {
  if (q.id === 'roc') pl.fl.vanishReady = 1;
  if (q.id === 'missing') later(2, () => closeAct(4)); // Maren is laid to rest: Saga 1 ends
});
/* every two seconds of game time: once the roc has fallen, the Elder may vanish at nightfall while you are in Hearthmoor */
let vanishT = 0;
listen('tick', dt => {
  if ((vanishT += dt) < 2) return;
  vanishT = 0;
  if (
    pl &&
    !pl.dead &&
    MAP &&
    MAP.id === 'over' &&
    pl.fl.vanishReady &&
    !pl.fl.vanish &&
    nightNow() &&
    !pl.talk
  )
    checkVanish();
});
listen('levelUp', () => later(1.5, courier));
/* ===== the acts: each ends with a warden's aspect carried to Maren (data/acts.js) ===== */
/* an aspect quest's other words, when the aspect was found before anyone asked (data/quests.js textEarly, doneEarly) */
function qTx(q, f) {
  const A = ACTS.find(a => a.quest === q.id);
  return A && pl.fl['early' + A.n] && q[f + 'Early'] ? q[f + 'Early'] : q[f];
}
function takeAspect(n) {
  const A = ACTS.find(a => a.aspect === n.id);
  if (!A || pl.fl[A.aspect]) return;
  const asked = qs[A.quest] && qs[A.quest].st === 'active';
  pl.fl[A.aspect] = 1;
  if (asked) qev('obj', A.aspect);
  else {
    pl.fl['early' + A.n] = 1; // found before anyone asked: the quest, when it comes, is already done
    later(1.2, () => {
      const nm = A.aspect[0].toUpperCase() + A.aspect.slice(1).replace('ward', 'ward');
      banner(`The ${nm}`, 'Take it to Elder Maren, at the well in Hearthmoor.');
      log(`Elder Maren will want to see the <b>${nm}</b>. Take it to her, at the well in Hearthmoor.`, 'q');
    });
  }
  ring(n.x, n.y - 20, 70, `rgb(${n.rgb})`);
  burst(n.x, n.y - 26, `rgb(${n.rgb})`, 36, 120);
  sfx('lvl');
  log(
    A.n === 1
      ? 'You lift the Deepward from the stone. It is cold enough to ache, and it hums, very softly, in a key you almost know.'
      : A.n === 2
        ? 'The Greenward comes away from the roots with a sound like a held breath let go. It is warm, and it hums the same note as the Deepward.'
        : A.n === 3
          ? 'The Stoneward is heavier than it looks, and warm as a hearthstone. When you lift it, every cairn in the hills seems to sigh.'
          : 'The Glassward is cold, and sharp along every edge, and it rings when you lift it. Far to the north, for a moment, three other notes answer.',
    'cb'
  );
  save();
}
/* a quest that asks for what you already did: the warden already dead, the aspect already in your pack */
listen('questAccept', q => {
  const A = ACTS.find(a => a.quest === q.id);
  if (A && pl.fl[A.aspect]) qev('obj', A.aspect);
  if (q.o.some(o => o.o === 'siege') && pl.fl.siege) qev('obj', 'siege');
  for (const o of q.o)
    if (o.t === 'kill' && MT[o.m] && MT[o.m].elite && FLAG[o.m] && pl.fl[FLAG[o.m]]) qev('kill', o.m, o.n);
});
listen('questDone', q => {
  const A = ACTS.find(a => a.quest === q.id);
  if (A) later(1.5, () => endAct(A.n));
});
/* what happens as each act's aspect reaches the well; an act with a last beat closes after it */
const ACT_END = {
  1: {
    set: 'Maren sets the Deepward on the rim of the old well, beside her lantern. Far below, something hums, a little louder than before.',
  },
  4: {
    set: 'Maren sets the Glassward on the rim of the well with the others. Four notes, a whole chord. She holds her hands over them as if they were a fire, and she does not look at you at all.',
    /* the Elder goes missing the next night you spend in Hearthmoor (checkVanish, below) */
    then: () => {
      pl.fl.vanishReady = 1;
      log('<b>All four locks are home.</b> Something about the way Maren smiled stays with you.', 'q');
    },
  },
  3: {
    set: 'Maren sets the Stoneward beside the others on the rim of the well. Three notes now, nearly a chord, and the stones of the well are warm to the touch.',
  },
  2: {
    set: 'Maren sets the Greenward beside the Deepward on the rim of the old well. The hum from below has a second voice now.',
    /* the siege has already come (js/game/siege.js): the act ends, and the West Road opens */
    then: () => openWestRoad(),
  },
};
function endAct(n) {
  if (pl.fl['act' + n]) return;
  pl.fl['act' + n] = 1;
  const E = ACT_END[n] || {};
  if (E.set) log(E.set, 'cb');
  if ((n === 1 || n === 3) && MAPS.over.sol) villageRefresh(); // the North Road's gate opens; the South Road's
  if (E.then) E.then();
  else closeAct(n);
  save();
}
function closeAct(n) {
  const next = ACTS[n];
  if (!next) {
    banner('Saga 1 complete', 'The Ember sleeps');
    log(
      "<b>The end of Saga 1.</b> Saga 2 is still being built, but its road is open: Wenna Tallow's caravan is camped south of Hearthmoor's Training Yard, ready to take you to Mirenhalt, the Crown's city on the Cold Sea. Hearthmoor and every land you have opened are yours to keep exploring.",
      'q'
    );
    return;
  }
  banner(`Act ${n} complete`, next ? `Next: ${next.name}` : '');
  if (next && !next.built)
    log(
      `<b>End of Act ${n}.</b> Act ${n + 1}, ${next.name}, is still being built. Hearthmoor and the lands you have opened are yours to keep exploring.`,
      'q'
    );
  else if (next) log(`<b>Act ${n + 1}: ${next.name}.</b> ${next.open || ''}`, 'q');
}
/* ===== Maren's descent ===== */
/* the Elder goes missing the first time you come home after the last guardian falls */
/* she vanishes the first night after you report Skarnwing's death to her, or the next time you come home */
function checkVanish() {
  if (!pl || MAP.id !== 'over' || pl.fl.vanish || pl.fl.maren || !allDone()) return;
  pl.fl.vanish = 1;
  pl.fl.reveal = 1;
  qtDirty = 1;
  later(1, () => {
    banner('Elder Maren is missing', '');
    log(
      'That night, Hearthmoor wakes to shouting. <b>Elder Maren is gone.</b> Her lantern lies smashed beside the old well, and something has gouged deep scratches into the stone rim.',
      'yell'
    );
    log('Captain Ysolde is organising a search.', 'q');
    save();
  });
}
/* a maze, laid out from your world seed, with Maren's story along the way to the door */
function genDescent(seed) {
  const M = MAPS.descent,
    C = 8,
    R = 6,
    CS = 160,
    r = seedRng(seed, 'maze'),
    cell = (i, j) => [80 + i * CS + CS / 2, 80 + j * CS + CS / 2];
  const seen = new Set(['0,0']),
    st = [[0, 0]],
    links = [];
  while (st.length) {
    const [i, j] = st[st.length - 1];
    const nb = shuffleWith(r, [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      .map(([a, b]) => [i + a, j + b])
      .filter(([a, b]) => a >= 0 && b >= 0 && a < C && b < R && !seen.has(a + ',' + b));
    if (!nb.length) {
      st.pop();
      continue;
    }
    const [a, b] = nb[0];
    seen.add(a + ',' + b);
    links.push([
      [i, j],
      [a, b],
    ]);
    st.push([a, b]);
  }
  /* a few extra openings so it is a maze with choices, not a single corridor */
  for (let k = 0; k < 5; k++) {
    const i = Math.floor(r() * (C - 1)),
      j = Math.floor(r() * R);
    links.push([
      [i, j],
      [i + 1, j],
    ]);
  }
  const rooms = [],
    cor = [];
  for (let i = 0; i < C; i++)
    for (let j = 0; j < R; j++) {
      const [x, y] = cell(i, j);
      rooms.push([x - 50, y - 50, 100, 100]);
    }
  for (const [[i, j], [a, b]] of links) {
    const [x1, y1] = cell(i, j),
      [x2, y2] = cell(a, b);
    cor.push(
      x1 === x2
        ? [x1 - 34, Math.min(y1, y2), 68, Math.abs(y2 - y1)]
        : [Math.min(x1, x2), y1 - 34, Math.abs(x2 - x1), 68]
    );
  }
  M.isl = { e: [], b: [], r: [...rooms, ...cor] };
  M.spawn = cell(0, 0);
  /* the way through, from the rope to the door */
  const adj = {};
  for (const [p, q] of links) {
    const a = p.join(),
      b = q.join();
    (adj[a] = adj[a] || []).push(b);
    (adj[b] = adj[b] || []).push(a);
  }
  const goal = C - 1 + ',' + (R - 1),
    prev = { '0,0': null },
    qu = ['0,0'];
  while (qu.length) {
    const c = qu.shift();
    if (c === goal) break;
    for (const n of adj[c] || [])
      if (!(n in prev)) {
        prev[n] = c;
        qu.push(n);
      }
  }
  const path = [];
  for (let c = goal; c; c = prev[c]) path.unshift(c.split(',').map(Number));
  M.route = path;
  const onPath = new Set(path.map(p => p.join()));
  M.npcs = [
    NPC({
      id: 'rope',
      k: 'portal',
      n: 'The rope',
      title: 'Climb back up to Hearthmoor',
      x: cell(0, 0)[0] - 30,
      y: cell(0, 0)[1] - 20,
      sz: 20,
      to: 'over',
      at: [400, 940],
      rgb: '220,200,160',
    }),
  ];
  MEMORIES.forEach(([n, t], k) => {
    const p =
        path[Math.min(path.length - 2, Math.round(((k + 0.5) * (path.length - 1)) / MEMORIES.length))] ||
        path[0],
      [x, y] = cell(...p);
    M.npcs.push(
      NPC({
        id: 'mem' + k,
        k: 'memory',
        n,
        title: k ? 'A memory, glowing' : 'Something on the ground',
        x: x + (k % 2 ? 22 : -22),
        y: y + 18,
        sz: 12,
        mem: k,
      })
    );
  });
  const [gx, gy] = cell(C - 1, R - 1);
  M.npcs.push(
    NPC({
      id: 'sdoor',
      k: 'portal',
      n: 'An old iron door',
      title: 'Into the Ember Sanctum',
      x: gx + 20,
      y: gy - 10,
      sz: 24,
      to: 'sanc',
      rgb: '255,140,60',
    })
  );
  /* dead ends hold ember wisps, and sometimes something useful */
  const ends = Object.keys(adj).filter(c => adj[c].length === 1 && !onPath.has(c) && c !== '0,0');
  M.groups = [];
  shuffleWith(r, ends)
    .slice(0, 6)
    .forEach((c, k) => {
      const [x, y] = cell(...c.split(',').map(Number));
      if (k < 4) M.groups.push(['ewisp', 2, x - 30, x + 30, y - 30, y + 30]);
      else
        M.npcs.push(
          NPC({
            id: 'dchest' + k,
            k: 'cache',
            n: 'A forgotten offering',
            title: 'Left for the thing in the well',
            x,
            y,
            sz: 12,
            flag: 'dc_' + seed + '_' + k,
          })
        );
    });
}
/* reading the signs along the way */
function readMemory(n) {
  const k = n.mem,
    [t, txt] = MEMORIES[k];
  const first = !pl.fl['mem' + k];
  pl.fl['mem' + k] = 1;
  if (first) {
    qev('obj', 'mem');
    sfx(k ? 'heal' : 'pop');
    burst(n.x, n.y - 14, '#ffcf9a', 18, 60);
    if (k === MEMORIES.length - 1) {
      shake = 0.3;
      banner('The scratches are hers', '');
      yell('A voice below', 'Hurry now. Hurry, like you always do.');
    }
  }
  log(`<b>${esc(t)}.</b> ${esc(txt)}`, 'say');
}
/* the sanctum door: the last line before the fight */

/* the story's say in a conversation: memories, and the sealed door (called from openTalk) */
function storyTalk(n) {
  if (n.k === 'memory') {
    readMemory(n);
    return true;
  }
  if (n.id === 'sdoor' && !pl.fl.maren) {
    log(DOOR_TEXT, 'yell');
  }
  return false;
}
listen('travel', (id, at) => {
  if (!pl) return;
  if (id === 'over' && pl.fl.vanishReady) checkVanish();
  if (id === 'descent') {
    qev('obj', 'descent');
    if (!pl.fl.desc1) {
      pl.fl.desc1 = 1;
      log(
        'The rope ends in a cistern far older than the village. Water drips. Somewhere ahead, someone is humming.',
        'yell'
      );
    }
  }
  later(2, courier);
});
/* bosses of the late lands */

/* travel events for the story */
function lateTravel(id) {
  if (id === 'cinder') qev('obj', 'rift');
  if (id === 'star') qev('obj', 'star');
}
/* the ending: the star goes home */
function starVictory() {
  if (pl.fl.keptfire) {
    keptFireVictory();
    return;
  }
  banner('The Heart is free', '');
  log('<b>The Hollow Star rises.</b>', 'q');
  qtDirty = 1;
  save();
  later(2.8, () =>
    playCut('rise', () => {
      log(
        'Captain Ysolde will want to hear about this. And someone needs to light the lantern at the well again.',
        'q'
      );
    })
  );
}
function lightLantern() {
  playCut('keeper', () => {
    banner('Keeper of the Ember', 'Return to Captain Ysolde.');
  });
}
function onEnterOver() {
  if (qs.trial && qs.trial.st === 'active') spawnChampion();
}
