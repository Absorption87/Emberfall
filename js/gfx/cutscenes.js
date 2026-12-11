/* ---------- Cutscenes: painted slides with text. ---------- */
const sky = (c, a, b) => {
  const g = c.createLinearGradient(0, 0, 0, 540);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  c.fillStyle = g;
  c.fillRect(0, 0, 960, 540);
};
const stars = (c, n, seed) => {
  S = seed;
  for (let i = 0; i < n; i++)
    circ(c, R() * 960, R() * 330, R() * 1.4 + 0.3, `rgba(255,255,255,${0.3 + R() * 0.6})`);
};
const hills = (c, y, col, amp, seed) => {
  S = seed;
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(0, 540);
  for (let x = 0; x <= 960; x += 40) c.lineTo(x, y - Math.sin(x * 0.008 + seed) * amp - R() * 12);
  c.lineTo(960, 540);
  c.fill();
};
const vhouse = (c, x, y, s, lit) => {
  rrect(c, x, y - 40 * s, 70 * s, 40 * s, 2, '#1a1420');
  poly(c, [x - 8 * s, y - 38 * s, x + 78 * s, y - 38 * s, x + 35 * s, y - 70 * s], '#140f1a');
  if (lit) {
    rrect(c, x + 10 * s, y - 30 * s, 12 * s, 12 * s, 2, '#ffcf6b');
    glow(c, x + 16 * s, y - 24 * s, 26 * s, '255,200,110', 0.35);
  }
};
const CUT = {
  /* Saga 2's prologue: the caravan to Mirenhalt (js/game/caravan.js paints the scenes) */
  caravan: [
    {
      t: "Wenna Tallow's caravan leaves Hearthmoor at first light: six wagons, two guards, a Crown assayer with a locked box, and a quiet man who says he is an interpreter.",
      d: (c, t) => cutRoadScene(c, t, {}),
    },
    {
      t: 'North-east, past the Greenmarch, the land runs down and goes wet. The days get shorter. By the sixth day the frost stays on the reeds all afternoon, and nobody talks much.',
      d: (c, t) => cutRoadScene(c, t, { fen: 1 }),
      btn: 'Ride on',
    },
  ],
  capital: [
    {
      t: "Mirenhalt. The Crown's city, where the Ostra meets the Cold Sea: built on mounds and piles out of the fen, a thousand years of it, roof after roof after roof.",
      d: (c, t) => cutCity(c, t, {}),
    },
    {
      t: 'Nine districts behind their own walls, a hundred bridges, and a market that never closes. Across the river, the lamps of Sevar. The caravan goes in by the Market Gate, by the port, which is as far as an outlander gets without a writ.',
      d: (c, t) => cutCity(c, t + 6, {}),
      btn: 'Enter the city',
    },
  ],
  intro: [
    {
      t: 'Long ago, a falling star struck the hills where Hearthmoor now stands. The fire it carried did not go out. It only went to sleep.',
      d: (c, t) => {
        sky(c, '#060818', '#2a1a3a');
        stars(c, 140, 11);
        const p = Math.min(1, t / 2.2),
          x = 860 - p * 390,
          y = -20 + p * 400;
        if (p < 1) {
          c.strokeStyle = 'rgba(255,210,150,.5)';
          c.lineWidth = 6;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + 120, y - 120);
          c.stroke();
          glow(c, x, y, 40, '255,190,120', 0.9);
          circ(c, x, y, 7, '#fff4d0');
        } else {
          const q = Math.min(1, (t - 2.2) / 1.5);
          glow(c, 470, 390, 60 + 200 * q, '255,120,40', 0.7 * (1 - q * 0.4));
        }
        hills(c, 430, '#160f1e', 40, 3);
        hills(c, 470, '#0c0812', 30, 7);
      },
    },
    {
      t: 'Four wardens were bound to keep the Ember sleeping: a mother in the mine, a tree in the old wood, a singer in the hills and a saint in the burnt south.',
      d: (c, t) => {
        sky(c, '#0a0810', '#1a1020');
        glow(c, 480, 560, 260, '255,110,40', 0.35 + 0.1 * Math.sin(t * 2));
        const W = [
          ['boss', 150, '196,140,255', 2.4],
          ['vein', 370, '255,120,224', 2.6],
          ['gullet', 590, '120,220,230', 2.5],
          ['roc', 810, '170,220,255', 2.4],
        ];
        W.forEach(([k, x, rgb, s], i) => {
          const a = Math.min(1, Math.max(0, (t - i * 0.5) / 0.6));
          c.globalAlpha = a;
          glow(c, x, 420, 90, rgb, 0.45);
          ell(c, x, 430, 60, 14, '#1e1626');
          sprite(c, k, x, 430, 1, 0, s, t);
          line(c, x, 430, 480, 560, `rgba(${rgb},.35)`, 2);
          c.globalAlpha = 1;
        });
      },
    },
    {
      t: 'Generations passed. The wardens became stories, and nobody tells those stories better than Elder Maren, keeper of the village lantern.',
      d: (c, t) => {
        sky(c, '#2a1e3e', '#d07858');
        stars(c, 30, 5);
        for (const [x, s] of [
          [40, 1.4],
          [190, 1.1],
          [690, 1.3],
          [830, 1.5],
        ])
          vhouse(c, x, 470, s, 1);
        hills(c, 500, '#2a1e22', 8, 2);
        ell(c, 480, 470, 40, 12, '#3a3036');
        ell(c, 480, 462, 34, 10, '#5a5258');
        ell(c, 480, 460, 26, 7, '#141c22');
        sprite(c, 'elder', 400, 500, 1, 0, 3.4, t);
        glow(c, 360, 360, 60 + 6 * Math.sin(t * 3), '255,210,120', 0.35);
        sprite(c, 'chicken', 600, 500, -1, t * 6, 2.2, t);
      },
    },
    {
      t: 'You come up the east road at dawn with a borrowed weapon and nothing much to lose. Hearthmoor needs help. It always does.',
      d: (c, t, o) => {
        sky(c, '#f2b06a', '#9ac0e8');
        glow(c, 700, 300, 140, '255,240,190', 0.8);
        circ(c, 700, 300, 38, '#fff2c8');
        hills(c, 360, '#5a7a4a', 30, 4);
        hills(c, 420, '#3f6034', 22, 9);
        poly(c, [440, 540, 520, 540, 500, 360, 486, 360], '#b89a6a');
        S = 8;
        for (let i = 0; i < 9; i++) {
          const x = R() * 960,
            y = 380 + R() * 120;
          if (Math.abs(x - 480) < 80) continue;
          tree(c, x, y, 0.9 + R() * 0.6);
        }
        sprite(c, o.cls, 480, 500, 1, t * 9, 3.6, t);
      },
    },
  ],
  end: [
    {
      t: 'The last memory flickers out of the Ember as it dims: a girl of nine, alone by the well with a lantern far too big for her. "Don\'t be scared," she whispers into the dark. "I\'ll keep you company." She meant it. She always meant it.',
      d: (c, t) => {
        sky(c, '#0a0c1c', '#1a1630');
        stars(c, 90, 12);
        hills(c, 440, '#121020', 10, 3);
        ell(c, 480, 460, 90, 24, '#3a3a44');
        ell(c, 480, 452, 72, 18, '#0c0c12');
        sprite(c, 'folk', 420, 450, 1, 0, 0.72, t, { pal: P('#7a4a3a', '#f0c8a0', '#8a5a2a', { sc: 0.72 }) });
        line(c, 436, 420, 452, 410, '#5a3d22', 2);
        glow(c, 456, 412, 40 + Math.sin(t * 3) * 4, '255,200,120', 0.7);
        circ(c, 456, 414, 5, '#ffe0a0');
      },
    },
    {
      t: 'With no keeper to feed it, the Ember dims beneath Hearthmoor. It does not die. It goes back to sleep, and this time no one is listening.',
      d: (c, t) => {
        sky(c, '#0b0710', '#160c14');
        const q = Math.min(1, t / 3.5);
        for (let r = 1; r <= 4; r++) {
          c.strokeStyle = `rgba(255,140,60,${(0.5 - r * 0.08) * (1 - q * 0.7)})`;
          c.lineWidth = 2;
          c.beginPath();
          c.ellipse(480, 330, r * 90, r * 36, 0, 0, 7);
          c.stroke();
        }
        glow(c, 480, 330, 200 * (1 - q * 0.75), '255,110,40', 0.85 * (1 - q * 0.5));
        circ(c, 480, 330, 30 * (1 - q * 0.6), '#ffd8a0');
      },
    },
    {
      t: "At dawn the villagers find Maren's lantern beside the old well, cold for the first time in forty years. Nobody can say where she went.",
      d: (c, t) => {
        sky(c, '#c8b8d8', '#f0d8b8');
        hills(c, 430, '#8a9a7a', 10, 2);
        rrect(c, 0, 430, 960, 110, 0, '#a09478');
        ell(c, 480, 440, 90, 26, '#6a645c');
        ell(c, 480, 430, 80, 22, '#8a847a');
        ell(c, 480, 426, 62, 16, '#1c242a');
        line(c, 410, 430, 410, 300, '#5a3d22', 8);
        line(c, 550, 430, 550, 300, '#5a3d22', 8);
        poly(c, [390, 305, 570, 305, 530, 260, 430, 260], '#8a3a2a');
        rrect(c, 600, 440, 26, 34, 4, '#5a5a62');
        rrect(c, 604, 446, 18, 22, 3, '#9a9aa2');
        line(c, 613, 440, 613, 428, '#3a3a40', 3);
        const b = Math.sin(t * 2) * 4;
        line(c, 250 + t * 40, 180 + b, 262 + t * 40, 186 + b, '#3a3440', 3);
        line(c, 262 + t * 40, 186 + b, 274 + t * 40, 180 + b, '#3a3440', 3);
      },
    },
    {
      t: 'Tobb sells the lantern to a passing tinker for three gold. He feels a little bad about it. Not very bad.',
      d: (c, t) => {
        sky(c, '#9ac0e8', '#e8d8b0');
        hills(c, 420, '#6a9a5a', 14, 5);
        rrect(c, 0, 440, 960, 100, 0, '#a8946a');
        rrect(c, 300, 300, 360, 24, 4, '#8a3a2a');
        for (let i = 0; i < 9; i++) rrect(c, 300 + i * 40, 300, 20, 24, 0, '#e8dcc0');
        rrect(c, 310, 324, 10, 140, 2, '#5a3d22');
        rrect(c, 640, 324, 10, 140, 2, '#5a3d22');
        rrect(c, 300, 400, 360, 20, 3, '#6a4a2a');
        for (let i = 0; i < 5; i++)
          rrect(c, 330 + i * 60, 380, 20, 22, 4, ['#ff5a48', '#5aa0ff', '#ff9a3a', '#7fe07a', '#c9a26b'][i]);
        sprite(c, 'trader', 470, 500, 1, 0, 3.3, t);
        sprite(c, 'folk', 640, 500, -1, t * 4, 3, t, {
          pal: P('#6a5a4a', '#d9a982', '#3a2a1a', { hat: 'straw' }),
        });
        glow(c, 700, 400, 20, '255,210,120', 0.2);
      },
    },
    {
      t: 'The wardens are gone. If the Ember ever stirs again, someone will need to be listening. For now, that someone is you.',
      btn: 'Keep exploring',
      d: (c, t, o) => {
        sky(c, '#050816', '#1a1838');
        stars(c, 180, 21);
        hills(c, 430, '#0e0c18', 20, 6);
        S = 3;
        for (let i = 0; i < 16; i++) {
          const x = 180 + R() * 600,
            y = 470 + R() * 40;
          circ(c, x, y, 2, '#ffcf6b');
          glow(c, x, y, 10, '255,200,110', 0.4);
        }
        poly(c, [280, 540, 560, 330, 720, 360, 960, 540], '#141020');
        sprite(c, o.cls, 580, 346, -1, 0, 2.8, t);
      },
    },
  ],
  siege: [
    {
      t: 'The journey home ends in smoke. Hearthmoor is burning.',
      d: (c, t) => {
        sky(c, '#2a0e0a', '#a03a1a');
        hills(c, 470, '#2a140e', 10, 4);
        for (const [x, s] of [
          [40, 1.4],
          [190, 1.1],
          [420, 1.2],
          [690, 1.3],
          [830, 1.5],
        ]) {
          vhouse(c, x, 480, s, 1);
          flames(c, x + 35 * s, 480 - 60 * s, s, t);
        }
        S = 4;
        for (let i = 0; i < 30; i++) {
          const p = (t * 0.2 + R()) % 1;
          circ(c, R() * 960, 480 - p * 400, 6 + p * 14, `rgba(60,50,50,${0.4 * (1 - p)})`);
        }
      },
    },
    {
      t: 'Figures with cracked, glowing skin pour down the West Road out of the hills. Cinderbound: ash given shape by a fire that is waking up.',
      d: (c, t) => {
        sky(c, '#1a0a08', '#6a2410');
        hills(c, 420, '#1a0e0a', 20, 6);
        poly(c, [0, 540, 0, 470, 960, 430, 960, 540], '#2a1a12');
        for (let i = 0; i < 6; i++) {
          const x = 980 - ((t * 60 + i * 170) % 1100);
          sprite(
            c,
            i % 3 === 2 ? 'hound' : i % 3 === 1 ? 'torcher' : 'thrall',
            x,
            470 + (i % 2) * 30,
            -1,
            t * 9,
            2.4,
            t
          );
        }
        glow(c, 120, 400, 160, '255,110,40', 0.35);
      },
    },
    {
      t: "Captain Ysolde's voice cuts through the alarm bells. 'You! Hold the West Road, and get our people out of those houses!'",
      btn: 'Defend Hearthmoor',
      d: (c, t) => {
        sky(c, '#2a0e0a', '#8a3018');
        hills(c, 480, '#2a140e', 8, 2);
        vhouse(c, 640, 480, 1.6, 1);
        flames(c, 696, 384, 1.6, t);
        sprite(c, 'folk', 380, 500, 1, 0, 3.4, t, {
          pal: P('#3a6a7a', '#e0b090', '#e8d070', { hat: 'helm', prop: 'spear' }),
        });
        sprite(c, 'folk', 520, 505, -1, 0, 3.2, t, {
          pal: P('#7a2a2a', '#c9906a', '#2a2a2a', { hat: 'helm', beard: 1, bc: '#5a4a3a', prop: 'sword' }),
        });
      },
    },
  ],
  siegeEnd: [
    {
      t: 'By dawn the fires are out. Hearthmoor is scorched, but it is standing, and everyone in it is alive.',
      d: (c, t) => {
        sky(c, '#e8b080', '#9ac0e8');
        hills(c, 470, '#5a6a4a', 10, 4);
        for (const [x, s] of [
          [60, 1.3],
          [300, 1.1],
          [620, 1.2],
          [820, 1.4],
        ]) {
          vhouse(c, x, 480, s, 0);
          S = x;
          for (let i = 0; i < 6; i++) {
            const p = (t * 0.15 + R()) % 1;
            circ(
              c,
              x + 35 * s + R() * 20,
              480 - 60 * s - p * 120,
              4 + p * 10,
              `rgba(90,90,90,${0.35 * (1 - p)})`
            );
          }
        }
        sprite(c, 'chicken', 480, 500, 1, t * 6, 2.2, t);
      },
    },
    {
      t: "Elder Maren walks up from the old well with her lantern, not a hair singed. 'I was keeping the light,' she says. 'Someone has to.'",
      btn: 'Continue',
      d: (c, t) => {
        sky(c, '#c8a0a0', '#e8d0b0');
        hills(c, 470, '#6a6a5a', 8, 2);
        ell(c, 600, 470, 60, 16, '#3a3036');
        ell(c, 600, 462, 52, 13, '#5a5258');
        ell(c, 600, 460, 40, 9, '#141c22');
        sprite(c, 'elder', 460, 500, 1, 0, 3.4, t);
        glow(c, 420, 360, 50 + 6 * Math.sin(t * 3), '255,210,120', 0.45);
      },
    },
  ],
  rise: [
    {
      t: 'The Heart cracks open, and what spills out is not fire. It is light: slow, warm, and enormous.',
      d: (c, t) => {
        sky(c, '#06040f', '#1a1440');
        stars(c, 200, 31);
        const q = Math.min(1, t / 3);
        glow(c, 480, 330, 120 + 200 * q, '255,232,160', 0.7);
        circ(c, 480, 330, 30 + 40 * q, '#fff8e0');
      },
    },
    {
      t: 'It rises through the Hollow Star, through the caldera, past the smoke and the clouds. Somewhere above Cinderreach, a drake made of ash watches it go, and finally rests.',
      d: (c, t) => {
        sky(c, '#1a0a20', '#6a2a3a');
        hills(c, 450, '#2a1410', 16, 5);
        const y = 460 - Math.min(360, t * 80);
        glow(c, 480, y, 80, '255,232,160', 0.8);
        circ(c, 480, y, 16, '#fff8e0');
      },
    },
    {
      t: 'That night everyone in Hearthmoor stands in the square and looks up. There is a new star, small and warm and stubborn, right where the sky used to have a gap.',
      btn: 'Continue',
      d: (c, t) => {
        sky(c, '#050816', '#1a1838');
        stars(c, 160, 41);
        glow(c, 620, 120, 40 + 6 * Math.sin(t * 2), '255,232,160', 0.8);
        circ(c, 620, 120, 4, '#fff8e0');
        hills(c, 450, '#0e0c18', 14, 4);
        for (let i = 0; i < 7; i++)
          sprite(c, 'folk', 260 + i * 70, 500, 1, 0, 2.2, t, {
            pal: P(
              ['#4a5a7a', '#7a4a3a', '#5a7a4a', '#6a5a7a', '#8a6a4a', '#3a6a7a', '#7a6a3a'][i],
              '#d9a982',
              '#3a2a1a',
              {}
            ),
          });
      },
    },
  ],
  keeper: [
    {
      t: "You strike a match and light Maren's lantern. The flame catches, and then it catches you: warmth runs up your arm and settles somewhere behind your ribs.",
      d: (c, t) => {
        sky(c, '#0b0710', '#1a1020');
        ell(c, 480, 440, 90, 26, '#3a3036');
        ell(c, 480, 430, 80, 22, '#5a5258');
        ell(c, 480, 426, 62, 16, '#141c22');
        rrect(c, 560, 380, 26, 34, 4, '#5a5a62');
        glow(c, 573, 397, 40 + 30 * Math.min(1, t / 2), '255,210,120', 0.8);
        circ(c, 573, 397, 4, '#ffe8b0');
      },
    },
    {
      t: 'The star is gone home, but a spark of it stayed behind, in you. Hearthmoor has a Keeper again. This time, the Keeper is listening.',
      btn: 'Continue',
      d: (c, t, o) => {
        sky(c, '#050816', '#1a1838');
        stars(c, 160, 51);
        glow(c, 620, 120, 30, '255,232,160', 0.7);
        hills(c, 450, '#0e0c18', 14, 4);
        sprite(c, o.cls, 480, 470, 1, 0, 3, t);
        glow(c, 480, 420, 60, '255,200,110', 0.35);
      },
    },
  ],
  kept: [
    {
      t: 'The Heart gutters out in your hands, and the light that was in it runs up your arms like warm water. The Hollow Star goes quiet and grey.',
      d: (c, t) => {
        sky(c, '#06040f', '#1a1440');
        stars(c, 120, 31);
        const q = Math.max(0, 1 - t / 3);
        glow(c, 480, 330, 60 + 120 * q, '255,232,160', 0.6 * q + 0.1);
        circ(c, 480, 330, 10 + 20 * q, '#fff8e0');
      },
    },
    {
      t: 'That night in Hearthmoor, nobody sees a new star. But the hearths burn a little brighter, and yours brightest of all. Whether that was right is yours to carry.',
      btn: 'Continue',
      d: (c, t, o) => {
        sky(c, '#050816', '#1a1838');
        stars(c, 160, 41);
        hills(c, 450, '#0e0c18', 14, 4);
        sprite(c, o.cls, 480, 470, 1, 0, 3, t);
        glow(c, 480, 420, 70, '255,160,80', 0.45);
      },
    },
  ],
};
function playCut(name, end) {
  cut = { list: CUT[name], i: 0, t: 0, end };
  $('#cut').classList.add('on');
  showCut();
}
function showCut() {
  const p = cut.list[cut.i];
  $('#cutt').textContent = p.t;
  $('#cutNext').textContent = cut.i === cut.list.length - 1 ? p.btn || 'Begin' : 'Next';
  $('#cutn').textContent = `${cut.i + 1} / ${cut.list.length}`;
  cut.t = 0;
}
function nextCut() {
  if (!cut) return;
  cut.i++;
  if (cut.i >= cut.list.length) endCut();
  else showCut();
}
function endCut() {
  if (!cut) return;
  $('#cut').classList.remove('on');
  const f = cut.end;
  cut = null;
  if (f) f();
}
function drawCut(dt) {
  const cc = $('#cutc'),
    r = cc.getBoundingClientRect(),
    W = Math.round(r.width * dpr),
    H = Math.round(r.height * dpr);
  if (!W) return;
  if (cc.width !== W) {
    cc.width = W;
    cc.height = H;
  }
  const c = cc.getContext('2d');
  cut.t += dt;
  c.setTransform(W / 960, 0, 0, H / 540, 0, 0);
  c.clearRect(0, 0, 960, 540);
  c.save();
  c.beginPath();
  c.rect(0, 0, 960, 540);
  c.clip();
  cut.list[cut.i].d(c, cut.t, { cls: pl ? pl.cls : 'knight' });
  c.restore();
  const a = Math.max(0, 1 - cut.t / 0.6);
  if (a > 0) {
    c.fillStyle = `rgba(0,0,0,${a})`;
    c.fillRect(0, 0, 960, 540);
  }
}
$('#cutNext').onclick = nextCut;
$('#cutSkip').onclick = endCut;
$('#cutc').onclick = nextCut;
