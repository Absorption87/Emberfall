/* ---------- The caravan to Mirenhalt (Saga 2's prologue): leaving Hearthmoor, the Fen Road ambush, arriving ---------- */
/* After Saga 1, Wenna Tallow's caravan circles its wagons south of Hearthmoor's Training Yard (show 'cvHome'). Riding with it plays the
   journey (CUT.caravan) and puts you on the Fen Road (data/lands/road.js) on the last morning, halted at a tree
   felled across the causeway. Walk up to the tree, or wait, and Cretch's cutters come out of the reeds: three waves
   and then Hesk, his Hook, who yields rather than drown for it. Snatchers make for the Assayer's strongbox; one that
   gets there and back to the reeds gets away with a fistful of glass (pl.fl.cvLost). Ask Hesk who sent him, why the
   glass and who is buying, and the stakes are laid out, then Wenna takes you on to Mirenhalt (CUT.capital).
   You cannot leave the road until the caravan arrives; a fall on the road starts the ambush over. */
let CV = { on: false };
const CVR = {
  spawn: { n: [1260, 290], s: [1060, 880], e: [1820, 380] },
  waves: [
    [
      ['eelknife', 'n'],
      ['eelknife', 's'],
      ['fenbolt', 'n'],
      ['eelknife', 'e'],
    ],
    [
      ['eelknife', 'e'],
      ['fenbolt', 'n'],
      ['snatcher', 's'],
      ['fenbolt', 's'],
      ['snatcher', 's'],
      ['eelknife', 'n'],
    ],
    [
      ['sevblade', 'e'],
      ['eelknife', 'n'],
      ['fenbolt', 's'],
      ['eelknife', 's'],
    ],
  ],
  allies: ['r_doran', 'r_ilse'],
  barks: [
    'Keep them off the wagons!',
    'Watch the box wagon!',
    'Doran, on your left!',
    'Ilse, the crossbows!',
    'Nobody touches that box!',
  ],
};
const cvBox = () => [FEN_WAGONS[FEN_BOX], fenRoadY(FEN_WAGONS[FEN_BOX]) + 22];
const cvAlive = () => (MAPS.road.mobs || []).filter(m => m.cv && !m.dead && !m.gone).length;
/* you are riding with the caravan: no rune home, no waystone, until Mirenhalt */
const cvHold = () => !!(pl && MAP && MAP.id === 'road' && !pl.fl.cvArrive);
function cvReset() {
  const M = MAPS.road;
  for (const m of M.mobs) if (m.cv) m.gone = 1;
  M.mobs = M.mobs.filter(m => !m.gone);
  if (MAP === M) mobs = M.mobs;
  for (const id of CVR.allies) {
    const n = M.npcs.find(o => o.id === id);
    if (n && n.hx != null) [n.x, n.y] = [n.hx, n.hy];
  }
  CV = { on: false, armed: !pl.fl.cvAmbush, wait: 40 };
  pl.fl.cvAmbOn = 0;
}
listen('travel', id => {
  if (id === 'road' && pl) cvReset();
});
function cvSpawn(k, side) {
  const [sx, sy] = CVR.spawn[side],
    m = mkMob(k, sx + rnd(-30, 30), sy + rnd(-20, 20));
  m.cv = 1;
  m.siege = 1; // always comes for you, never strays home, never respawns (js/game/mobs.js)
  m.hx = m.x;
  m.hy = m.y;
  if (k === 'snatcher') {
    m.snatch = 1;
    m.state = 'snatch';
    m.pry = 0;
  }
  MAPS.road.mobs.push(m);
  if (MAP === MAPS.road) mobs = MAP.mobs;
  burst(m.x, m.y - 10, '#b7a77a', 14, 70);
  return m;
}
function cvStart() {
  CV = { on: true, armed: false, wave: 0, q: [], qT: 0, waveT: 1.5, phase: 'waves', barkT: 8, lost: 0 };
  pl.fl.cvAmbOn = 1;
  const M = MAPS.road;
  for (const id of CVR.allies) {
    const n = M.npcs.find(o => o.id === id);
    if (!n) continue;
    if (n.hx == null) [n.hx, n.hy] = [n.x, n.y];
    n.ally = 1;
    n.atkT = 1;
  }
  sfx('bell');
  banner('Ambush!', 'Cutters in the reeds. Keep them off the wagons.');
  log(
    '<b>Wenna Tallow yells:</b> That tree was cut! Cutters in the reeds, both sides! Doran, Ilse, to the box wagon!',
    'yell'
  );
  qtDirty = 1;
}
function cvWave(i) {
  CV.wave = i + 1;
  const L = CVR.waves[i],
    h = Math.ceil(L.length / 2);
  for (const [k, s] of L.slice(0, h)) cvSpawn(k, s);
  CV.q = L.slice(h);
  CV.qT = 4;
  banner(
    `Wave ${i + 1} of 3`,
    [
      'Eel-Cutters, out of the reeds.',
      'Snatchers! They are going for the strongbox.',
      'A Sevari sellsword is with them.',
    ][i]
  );
  if (i === 1)
    log(
      '<b>Assayer Venn:</b> The box! They are after the box! Stop the little ones, the ones running for the wagon!',
      'yell'
    );
  qtDirty = 1;
}
function cvTick(dt) {
  if (!pl || !MAP || MAP.id !== 'road' || cut || pl.dead) return;
  const M = MAPS.road;
  if (CV.armed) {
    CV.wait -= dt;
    if (Math.hypot(pl.x - FEN_TREE, pl.y - fenRoadY(FEN_TREE)) < 280 || CV.wait <= 0) cvStart();
    return;
  }
  if (!CV.on) return;
  if (CV.q && CV.q.length) {
    CV.qT -= dt;
    if (CV.qT <= 0) {
      for (const [k, s] of CV.q) cvSpawn(k, s);
      CV.q = [];
      qtDirty = 1;
    }
  }
  if (CV.phase === 'waves' && !CV.q.length && cvAlive() === 0) {
    CV.waveT -= dt;
    if (CV.waveT <= 0) {
      CV.waveT = 4;
      if (CV.wave < CVR.waves.length) cvWave(CV.wave);
      else {
        CV.phase = 'hesk';
        CV.hesk = cvSpawn('hesk', 'e');
        banner("Hesk, Cretch's Hook", 'The one they answer to has come out of the reeds.');
        log(
          "<b>Hesk:</b> Wenna Tallow! Give us the box and you can all keep walking. No? Then I'll take it off you.",
          'yell'
        );
        qtDirty = 1;
      }
    }
  }
  if (CV.phase === 'hesk' && CV.hesk && CV.hesk.dead) {
    CV.phase = 'mop';
    qtDirty = 1;
  }
  if (CV.phase === 'mop' && cvAlive() === 0) cvWon();
  /* snatchers: straight for the strongbox, prise it, and run for the reeds with what they got */
  const [bx, by] = cvBox();
  for (const m of M.mobs) {
    if (!m.snatch || m.dead || m.gone) continue;
    if (m.state === 'snatch') {
      if (Math.hypot(m.x - bx, m.y - by) > 22) {
        const mv = step(m, bx, by, m.d.sp, dt, 3);
        m.ph = mv ? m.ph + dt * 14 : 0;
        m.f = bx > m.x ? 1 : -1;
      } else {
        m.ph = 0;
        m.pry += dt;
        if (Math.floor(m.pry) !== Math.floor(m.pry - dt)) ft(m, 'Prising the box...', '#ffcf5a');
        if (m.pry >= 6) {
          m.state = 'flee';
          m.loot = 1;
          ft(m, 'Got it!', '#ffcf5a');
          log('<b>Assayer Venn:</b> He has some of it! Stop him before he reaches the reeds!', 'yell');
        }
      }
    } else if (m.state === 'flee') {
      const [sx, sy] = CVR.spawn.s;
      const mv = step(m, sx, sy + 60, m.d.sp * 1.05, dt, 3);
      m.ph = mv ? m.ph + dt * 14 : 0;
      m.f = sx > m.x ? 1 : -1;
      if (Math.hypot(m.x - sx, m.y - sy - 60) < 40 || !mv) {
        m.gone = 1;
        CV.lost++;
        pl.fl.cvLost = (pl.fl.cvLost || 0) + 1;
        log('A snatcher vanishes into the reeds with a fistful of star-glass.', 'cb');
        qtDirty = 1;
      }
    }
  }
  /* the caravan's guards fight beside you */
  for (const id of CVR.allies) {
    const n = M.npcs.find(o => o.id === id);
    if (!n) continue;
    const t = M.mobs
      .filter(m => m.cv && !m.dead && !m.gone && m.state === 'chase')
      .sort((a, b) => dist(a, n) - dist(b, n))[0];
    if (!t || dist(t, n) > 650) {
      n.ph = 0;
      continue;
    }
    const reach = id === 'r_ilse' ? 200 : t.sz + 30;
    if (dist(n, t) > reach) {
      const side = n.x < t.x ? -1 : 1,
        mv = step(n, t.x + side * (reach - 10), t.y + (id === 'r_ilse' ? 20 : -10), 118, dt, 3);
      n.ph = mv ? (n.ph || 0) + dt * 12 : 0;
    } else {
      n.ph = 0;
      n.f = t.x > n.x ? 1 : -1;
    }
    n.atkT -= dt;
    if (n.atkT <= 0 && dist(n, t) < reach + 14) {
      n.atkT = id === 'r_ilse' ? 2.2 : 1.9;
      fx.push({ k: 'slash', x: t.x, y: t.y - 12 * (t.s || 1), f: n.f, t: 0, dur: 0.22 });
      dmgMob(t, pl.pow * 0.3 + 6, { proc: 1, col: '#ffe0a0' });
    }
  }
  CV.barkT -= dt;
  if (CV.barkT <= 0) {
    CV.barkT = rnd(12, 20);
    log(`<b>Wenna Tallow yells:</b> ${pick(CVR.barks)}`, 'yell');
  }
}
listen('tick', cvTick);
listen('kill', m => {
  if (!m || !m.cv) return;
  if (m.snatch && m.loot)
    log(
      'The snatcher drops a twist of oilcloth full of glinting shards. You take it back to the Assayer.',
      'q'
    );
  /* the sellsword's last words are Sevari; you will want them again later (the phrasebook) */
  if (m.k === 'sevblade') {
    log(`<b>The Sevari sellsword gasps:</b> ${sevRender(SEV_LINES.sevblade[0].t)}`, 'yell');
    sevHeard('sevblade', 0);
  }
  if (m.k === 'hesk') {
    pl.fl.cvHesk = 1;
    log(
      'Hesk drops his hook and goes down on his knees in the frost. Doran ties his hands. <b>Ask him who sent him.</b>',
      'q'
    );
  }
  qtDirty = 1;
});
function cvWon() {
  CV.on = false;
  CV.phase = 'won';
  pl.fl.cvAmbOn = 0;
  pl.fl.cvAmbush = 1;
  const M = MAPS.road;
  for (const id of CVR.allies) {
    const n = M.npcs.find(o => o.id === id);
    if (n && n.hx != null) {
      [n.x, n.y] = [n.hx, n.hy];
      n.ally = 0;
      n.ph = 0;
    }
  }
  banner(
    'The road is clear',
    CV.lost
      ? `The cutters got away with ${CV.lost} handful${CV.lost > 1 ? 's' : ''} of glass.`
      : 'Not a shard of the glass lost.'
  );
  sfx('quest');
  gainXP(Math.round(900 + PLV() * 60));
  qtDirty = 1;
  save();
}
/* Hesk, questioned: three things to ask, then the Assayer and Wenna say what it means */
const CV_ASK = [
  [
    'who',
    'Who sent you?',
    "Cretch. The Eelmonger. Half the docks in Mirenhalt pay him to stay dry, and the other half are in the river. He wanted that box before it got to the Assay. Don't ask me how he knew your road. I don't ask him things.",
  ],
  [
    'why',
    'Why the glass?',
    "Why does anyone want anything? It's worth its weight in silver, that glass. More, since the summer. Cretch doesn't care what it is. He cares what it fetches.",
  ],
  [
    'buy',
    'Who is buying it?',
    "Ask the Sevari. Their ambassador's been asking after star-glass by name, and their merchants pay three times what the Crown does. Funny, that. Glass is glass. Unless it isn't.",
  ],
];
SYS_ACT.cvAsk = d => {
  const A = CV_ASK.find(a => a[0] === d.q);
  if (!A || !pl.fl.cvHesk || pl.fl['cvQ' + A[0]]) return;
  pl.fl['cvQ' + A[0]] = 1;
  log(`<b>Hesk:</b> ${A[2]}`, 'say');
  if (CV_ASK.every(a => pl.fl['cvQ' + a[0]]) && !pl.fl.cvAsked) {
    pl.fl.cvAsked = 1;
    later(2.5, () =>
      log(
        "<b>Assayer Venn:</b> The Crown's Assay sent for these shards a month ago. Two days later the Sevari envoy lodged a claim to them under the Treaty of the Two Banks. Now a crime lord knows our road. Somebody in Mirenhalt talks too much.",
        'say'
      )
    );
    later(8, () =>
      log(
        "<b>Assayer Venn:</b> And there is this. They hum. They never did in Hearthmoor. They started on the road, and they're louder every mile north-east. Towards the river. Towards Sevar. I would very much like to know why.",
        'say'
      )
    );
    later(14, () => {
      log(
        '<b>Wenna Tallow:</b> Bind him tight. The Market Guard can have him. Mount up, everyone. Mirenhalt by dark.',
        'say'
      );
      qev('obj', 'ambush');
      qtDirty = 1;
      save();
    });
  }
  renderDlg();
};
SYS_ACT.cvRide = () => {
  if (!qs.cv_road || qs.cv_road.st !== 'active') return;
  closePanels();
  pl.fl.cvGo = 1;
  playCut('caravan', () => {
    tpArrive = 1;
    loadTravel('road', MAPS.road.spawn);
  });
};
SYS_ACT.cvOn = () => {
  if (!pl.fl.cvAsked || pl.fl.cvArrive) return;
  closePanels();
  playCut('capital', () => {
    pl.fl.cvArrive = 1;
    loadTravel('capital', MAPS.capital.spawn);
  });
};
/* in through the Market Gate (timers set before a journey are cleared by it, so arrival waits for the travel event) */
listen('travel', id => {
  if (id !== 'capital' || !pl || !pl.fl.cvArrive || pl.fl.cvIn) return;
  pl.fl.cvIn = 1;
  qev('obj', 'arrive');
  banner('Mirenhalt', 'The Market Gate');
  log(
    'The caravan rolls through the Market Gate into the yard. The waystone here answers to Hearthmoor, and to nowhere else.',
    'q'
  );
  qtDirty = 1;
});
/* the quest tracker's line while the ambush is on */
function cvQT() {
  if (!CV.on || !MAP || MAP.id !== 'road') return '';
  return `<b>Ambush on the Fen Road!</b>${CV.phase === 'waves' ? `<p>Keep the cutters off the wagons: wave ${Math.max(1, CV.wave)} of 3</p>` : CV.phase === 'hesk' ? "<p>Bring down Hesk, Cretch's Hook</p>" : '<p>Finish off the last of them</p>'}`;
}
/* ----- the two journeys, painted ----- */
function cutRoadScene(c, t, o) {
  const fen = o.fen;
  sky(c, fen ? '#8a96a2' : '#e8b88a', fen ? '#c8ccd0' : '#f2dcb8');
  if (!fen) glow(c, 760, 360, 160, '255,220,170', 0.6);
  hills(c, 380, fen ? '#7a8288' : '#7a8a5a', fen ? 8 : 30, fen ? 5 : 2);
  if (!fen) {
    for (const [x, lit] of [
      [90, 1],
      [180, 0],
      [260, 1],
    ])
      vhouse(c, x, 400, 1.1, lit);
  }
  c.fillStyle = fen ? '#4a5048' : '#5a6a3a';
  c.fillRect(0, 400, 960, 140);
  if (fen) {
    S = 77;
    for (let i = 0; i < 400; i++) {
      const x = R() * 960,
        y = 400 + R() * 140;
      line(c, x, y, x + rs(-2, 2), y - rs(8, 22), R() < 0.5 ? '#b7a77a' : '#9a8b62', 1.2);
    }
    for (let i = 0; i < 8; i++)
      ell(c, R() * 960, 420 + R() * 110, rs(30, 80), rs(6, 12), 'rgba(200,220,230,.4)');
  }
  c.fillStyle = fen ? '#5a4c36' : '#8a7550';
  c.beginPath();
  c.moveTo(0, 470);
  c.lineTo(960, 440);
  c.lineTo(960, 476);
  c.lineTo(0, 510);
  c.fill();
  const off = (t * 26) % 960;
  for (let i = 0; i < 4; i++) {
    const x = 220 + i * 150 + (fen ? off * 0.15 : off * 0.1);
    drawWagon(c, x, 470 - (x / 960) * 30, {
      frost: fen,
      box: i === 2,
      hood: ['#d8ccb0', '#c8b890', '#9a8a7a', '#d0c4a8'][i],
    });
  }
  if (fen)
    for (let i = 0; i < 12; i++)
      glow(c, (i * 97 + t * 20) % 1000, 380 + (i % 3) * 30, 90, '230,236,240', 0.18);
}
function cutCity(c, t, o) {
  /* Mirenhalt from the causeway at dusk: the city on its mounds across the delta, Sevar's lamps on the far bank */
  sky(c, '#3a4658', '#c8a8a0');
  glow(c, 820, 330, 140, '255,200,160', 0.35);
  c.fillStyle = '#5a6068';
  c.fillRect(0, 330, 960, 210);
  S = 4040;
  const row = (y0, s, n, col) => {
    for (let x = 30; x < 780;) {
      const bw = rs(16, 34) * s,
        bh = rs(26, 60) * s * (1 + Math.max(0, 1 - Math.abs(x - 320) / 260) * 0.7);
      poly(c, [x, y0, x, y0 - bh, x + bw / 2, y0 - bh - bw * 0.5, x + bw, y0 - bh, x + bw, y0], col);
      if (R() < 0.35) rrect(c, x + bw * 0.3, y0 - bh * 0.6, 3 * s, 4 * s, 0, '#ffd27a');
      if (R() < 0.06) {
        rrect(c, x + bw / 2 - 5 * s, y0 - bh - 70 * s, 10 * s, 70 * s, 0, col);
        poly(
          c,
          [
            x + bw / 2 - 7 * s,
            y0 - bh - 70 * s,
            x + bw / 2 + 7 * s,
            y0 - bh - 70 * s,
            x + bw / 2,
            y0 - bh - 100 * s,
          ],
          '#4a6a64'
        );
      }
      x += bw + 1;
    }
  };
  row(330, 0.8, 0, '#4a4e58');
  /* Crown Hill and the palace */
  c.fillStyle = '#3e424c';
  c.beginPath();
  c.moveTo(200, 340);
  c.quadraticCurveTo(320, 190, 450, 340);
  c.fill();
  for (const tx of [270, 310, 350, 390]) {
    rrect(c, tx - 8, 215 + Math.abs(tx - 330) * 0.6, 16, 70, 0, '#5a5e68');
    poly(
      c,
      [
        tx - 10,
        215 + Math.abs(tx - 330) * 0.6,
        tx + 10,
        215 + Math.abs(tx - 330) * 0.6,
        tx,
        180 + Math.abs(tx - 330) * 0.6,
      ],
      '#4f7f74'
    );
  }
  row(380, 1, 0, '#3a3e48');
  row(420, 1.2, 0, '#30343c');
  /* the wall and the Market Gate, lanterns lit */
  rrect(c, 0, 420, 800, 34, 0, '#4a4c50');
  for (let x = 0; x < 800; x += 16) rrect(c, x, 412, 9, 8, 0, '#4a4c50');
  rrect(c, 330, 390, 70, 64, 0, '#56585c');
  rrect(c, 348, 418, 34, 36, 10, '#ffcf6b');
  glow(c, 365, 430, 50, '255,200,110', 0.5);
  /* the river, and Sevar's lamps on the far bank */
  c.fillStyle = '#4a5866';
  c.fillRect(780, 330, 180, 210);
  for (let i = 0; i < 18; i++) {
    const x = 820 + (i % 6) * 22,
      y = 345 + Math.floor(i / 6) * 10;
    circ(c, x, y, 2, '#ffe0a0');
    glow(c, x, y, 10, '255,220,150', 0.4);
  }
  for (let i = 0; i < 12; i++)
    line(c, 790 + R() * 160, 380 + R() * 150, 810 + R() * 160, 380 + R() * 150, 'rgba(220,230,240,.25)', 1.5);
  /* the causeway and the caravan coming in */
  c.fillStyle = '#4a4236';
  c.beginPath();
  c.moveTo(0, 540);
  c.lineTo(340, 454);
  c.lineTo(390, 454);
  c.lineTo(260, 540);
  c.fill();
  drawWagon(c, 160 + Math.min(40, t * 8), 520, { frost: 1, box: 1 });
  for (let i = 0; i < 30; i++)
    circ(c, (i * 131 + t * 30) % 960, (i * 53 + t * 40) % 540, 1.6, 'rgba(255,255,255,.7)');
}
