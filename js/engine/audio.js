/* ---------- Sound: a small Web Audio synth for effects and the generated music of each land. ---------- */
let AC = null,
  master = null,
  sfxG = null,
  musG = null;
function audioInit() {
  if (AC) return;
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain();
    master.connect(AC.destination);
    sfxG = AC.createGain();
    musG = AC.createGain();
    sfxG.connect(master);
    musG.connect(master);
    audioVol();
  } catch (_) {
    AC = null;
  }
}
function audioVol() {
  if (!AC) return;
  sfxG.gain.value = SET.sfx;
  musG.gain.value = SET.music * 0.35;
}
const unlockAudio = () => {
  audioInit();
  if (AC && AC.state === 'suspended') AC.resume().catch(() => {});
};
addEventListener('pointerdown', unlockAudio, true);
addEventListener('keydown', unlockAudio, true);
function tone(f, d, type = 'sine', vol = 0.15, slide = 0, delay = 0, dest) {
  if (!AC) return;
  const t = AC.currentTime + delay,
    o = AC.createOscillator(),
    g = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0005, t + d);
  o.connect(g);
  g.connect(dest || sfxG);
  o.start(t);
  o.stop(t + d + 0.05);
}
let noiseBuf = null;
function noise(d, vol = 0.2, fc = 1500, delay = 0, type = 'lowpass') {
  if (!AC) return;
  if (!noiseBuf) {
    noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    const a = noiseBuf.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  }
  const t = AC.currentTime + delay,
    s = AC.createBufferSource(),
    f = AC.createBiquadFilter(),
    g = AC.createGain();
  s.buffer = noiseBuf;
  f.type = type;
  f.frequency.value = fc;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0005, t + d);
  s.connect(f);
  f.connect(g);
  g.connect(sfxG);
  s.start(t);
  s.stop(t + d + 0.05);
}
const SFX = {
  hit: () => {
    noise(0.07, 0.22, 1600);
    tone(150, 0.07, 'square', 0.05, -60);
  },
  crit: () => {
    noise(0.12, 0.3, 2600);
    tone(260, 0.12, 'square', 0.07, -140);
    tone(520, 0.1, 'triangle', 0.05, 0, 0.03);
  },
  hurt: () => {
    noise(0.1, 0.25, 700);
    tone(110, 0.12, 'sawtooth', 0.06, -40);
  },
  cast: () => tone(320, 0.3, 'sine', 0.06, 420),
  fire: () => {
    noise(0.25, 0.2, 900);
    tone(200, 0.2, 'sawtooth', 0.04, -80);
  },
  frost: () => {
    tone(1200, 0.18, 'triangle', 0.05, -500);
    noise(0.12, 0.1, 4000, 0, 'highpass');
  },
  zap: () => {
    noise(0.12, 0.18, 5000, 0, 'highpass');
    tone(900, 0.1, 'square', 0.04, -600);
  },
  swing: () => noise(0.06, 0.12, 3000, 0, 'bandpass'),
  heal: () => [523, 659, 784].forEach((f, i) => tone(f, 0.25, 'sine', 0.06, 0, i * 0.07)),
  lvl: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.4, 'triangle', 0.08, 0, i * 0.09)),
  loot: () => {
    tone(880, 0.12, 'triangle', 0.06);
    tone(1320, 0.15, 'triangle', 0.05, 0, 0.06);
  },
  coin: () => {
    tone(1400, 0.08, 'square', 0.04);
    tone(1900, 0.12, 'square', 0.035, 0, 0.05);
  },
  quest: () => [523, 784, 1047].forEach((f, i) => tone(f, 0.35, 'triangle', 0.07, 0, i * 0.12)),
  death: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'sine', 0.08, 0, i * 0.22)),
  click: () => tone(700, 0.04, 'square', 0.03),
  gather: () => {
    noise(0.08, 0.12, 2200, 0, 'bandpass');
    tone(600, 0.08, 'triangle', 0.04, 200, 0.05);
  },
  splash: () => {
    noise(0.3, 0.2, 1200);
    tone(300, 0.2, 'sine', 0.04, -150);
  },
  boss: () => {
    tone(70, 0.8, 'sawtooth', 0.12, -30);
    noise(0.6, 0.2, 300);
  },
  ach: () => [659, 880, 1175, 1568].forEach((f, i) => tone(f, 0.3, 'triangle', 0.07, 0, i * 0.08)),
  pop: () => {
    tone(500, 0.08, 'square', 0.05, 600);
    noise(0.1, 0.15, 3000, 0.02);
  },
  baa: () => {
    tone(330, 0.35, 'sawtooth', 0.05, -60);
    tone(334, 0.35, 'sawtooth', 0.04, -60);
  },
  bell: () => [1568, 1568, 1760].forEach((f, i) => tone(f, 0.25, 'triangle', 0.05, 0, i * 0.14)),
};
function sfx(n) {
  if (!AC || !SET.sfx) return;
  try {
    SFX[n] && SFX[n]();
  } catch (_) {}
}
/* ambient music: a soft drone plus sparse plucked notes, with a different scale for each land */
const MUSIC = {
  over: { root: 196, sc: [0, 2, 4, 7, 9, 12, 14], bpm: 84 },
  deep: { root: 147, sc: [0, 3, 5, 7, 10, 12], bpm: 66 },
  sea: { root: 220, sc: [0, 2, 5, 7, 9, 12, 14], bpm: 76 },
  sky: { root: 262, sc: [0, 4, 7, 9, 11, 12, 16], bpm: 92 },
  sanc: { root: 110, sc: [0, 1, 5, 7, 8, 12], bpm: 58 },
  crypt: { root: 131, sc: [0, 1, 3, 7, 8, 12], bpm: 60 },
  cinder: { root: 123, sc: [0, 1, 4, 5, 7, 8, 12], bpm: 70 },
  star: { root: 294, sc: [0, 2, 4, 7, 9, 11, 14], bpm: 60 },
  road: { root: 147, sc: [0, 2, 3, 7, 10, 12], bpm: 70 },
  capital: { root: 175, sc: [0, 2, 3, 5, 7, 9, 10, 12], bpm: 80 },
};
let mus = { id: null, beat: 0, pad: null, bar: 0 };
function musicTick(dt) {
  if (!AC || !SET.music || !MAP) return;
  const M = MUSIC[MAP.id] || MUSIC.over;
  if (mus.id !== MAP.id) {
    mus.id = MAP.id;
    mus.bar = 0;
    newPad(M);
  }
  mus.beat -= dt;
  if (mus.beat > 0) return;
  mus.beat = 60 / M.bpm;
  mus.bar++;
  if (mus.bar % 16 === 0) newPad(M);
  if (Math.random() < 0.42) {
    const n = pick(M.sc),
      f = M.root * 2 * Math.pow(2, n / 12);
    tone(f, 1.6, 'triangle', 0.045, 0, 0, musG);
    if (Math.random() < 0.3) tone(f * 1.5, 1.2, 'sine', 0.02, 0, 0.15, musG);
  }
}
function newPad(M) {
  if (!AC) return;
  const t = AC.currentTime;
  if (mus.pad) {
    const p = mus.pad;
    p.g.gain.cancelScheduledValues(t);
    p.g.gain.setValueAtTime(p.g.gain.value, t);
    p.g.gain.linearRampToValueAtTime(0, t + 3);
    p.o.forEach(o => o.stop(t + 3.2));
  }
  const g = AC.createGain(),
    f = AC.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 700;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.05, t + 3);
  g.connect(musG);
  f.connect(g);
  const deg = pick([0, M.sc[2] || 4, M.sc[3] || 5]),
    base = M.root * Math.pow(2, deg / 12),
    o = [base, base * 1.5, base * 2.005].map((fr, i) => {
      const x = AC.createOscillator();
      x.type = i ? 'sine' : 'triangle';
      x.frequency.value = fr;
      x.connect(f);
      x.start(t);
      return x;
    });
  mus.pad = { g, o };
}
