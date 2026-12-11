/* ---------- Return quests (data/returns.js): the blight blooms, the cairn's song, the Ashborn braziers ---------- */
/* Each act sends you back to an earlier act's land. The objects there show only while their quest is active and
   until they are used (showOK 'q:quest/flag'); the foes come at your level (MT match). A foe already summoned comes
   back when you return to its land, if you left (or loaded a save) before it fell. */
const rtActive = id => !!(qs[id] && qs[id].st === 'active');
const rtShow = k => {
  const [q, f] = k.slice(2).split('/');
  return rtActive(q) && !(f && pl.fl[f]);
};
const RT_SUMMON = [
  /* quest, land, foe, where it rises (an NPC), the flag set when it is called, its kill objective's index */
  ['rt2', 'over', 'rotgut', 'rb_bloom3', 'rt2sum', 1],
  ['rt4', 'hills', 'ashwight', 'ra_barrow', 'rt4sum', 1],
];
let rtSong = []; // the song-stones struck so far, in order
let rtNoteT = -99; // a wrong note wakes thornlings, but not every second
function rtSummon(q) {
  const S = RT_SUMMON.find(s => s[0] === q),
    M = MAPS[S[1]],
    at = M.npcs.find(n => n.id === S[3]);
  if (!at || M.mobs.some(m => m.k === S[2] && !m.dead && !m.gone)) return;
  const x = at.x + (S[2] === 'rotgut' ? 70 : 0),
    y = at.y + (S[2] === 'rotgut' ? 0 : 50),
    m = mkMob(S[2], x, y);
  m.hx = x;
  m.hy = y;
  m.rt = 1;
  M.mobs.push(m);
  if (MAP === M) {
    mobs = M.mobs;
    burst(x, y - 16, S[2] === 'rotgut' ? '#a0d070' : '#ff8a3d', 26, 120);
    engage(m);
  }
}
listen('travel', id => {
  if (!pl) return;
  /* half-sung songs and half-fought braziers start over when you come back */
  rtSong = [];
  for (const M of [MAPS.green, MAPS.hills])
    for (const n of M.npcs) {
      if (n.k === 'songstone') n.lit = 0;
      if (n.k === 'brazier' && !pl.fl[n.id]) n.keepers = null;
    }
  for (const [q, land, k, , flag, oi] of RT_SUMMON)
    if (id === land && rtActive(q) && pl.fl[flag] && (qs[q].c[oi] || 0) < 1) rtSummon(q);
});
/* a cast at an object: burn a bloom, douse a brazier */
function rtCast(n, name, secs, ic, done) {
  if (pl.cast) {
    err('Already busy');
    return;
  }
  useAbility({ id: 'rt_' + n.id, n: name, cast: secs, self: 1, cost: 0, off: 1, ic, use: () => done(n) });
}
function rtBurn(n) {
  if (pl.fl[n.id]) return;
  pl.fl[n.id] = 1;
  qev('obj', 'rt_bloom');
  sfx('hit');
  burst(n.x, n.y - 10, '#ff8a3d', 22, 90);
  burst(n.x, n.y - 10, '#b0d080', 14, 60);
  const left = ['rb_bloom1', 'rb_bloom2', 'rb_bloom3'].filter(id => !pl.fl[id]).length;
  log(
    left
      ? `The bloom shrivels in the fire and bursts in a puff of grey spores. (${3 - left}/3)`
      : 'The last bloom goes up in green smoke.',
    'q'
  );
  if (!left && !pl.fl.rt2sum) {
    pl.fl.rt2sum = 1;
    yell('Rotgut', 'SKREEEEE!');
    log(
      'Something huge comes crashing through the brush, steaming with rot. It was feeding on that bloom.',
      'yell'
    );
    banner('Rotgut, the Blighted Boar', 'The thing that has been eating the blight');
    rtSummon('rt2');
  }
  qtDirty = 1;
  save();
}
function rtDouse(n) {
  if (pl.fl[n.id]) return;
  pl.fl[n.id] = 1;
  qev('obj', 'rt_brazier');
  sfx('heal');
  burst(n.x, n.y - 20, '#bfe8ff', 18, 80);
  const left = ['ra_braz1', 'ra_braz2', 'ra_braz3'].filter(id => !pl.fl[id]).length;
  log(
    left
      ? `The brazier hisses out. (${3 - left}/3)`
      : 'The last brazier hisses out. For a moment the Downs are very quiet.',
    'q'
  );
  if (!left && !pl.fl.rt4sum) {
    pl.fl.rt4sum = 1;
    later(1.5, () => {
      log(
        'The barrow door cracks. Something climbs out of it, wrapped in ash, with embers where its eyes were.',
        'yell'
      );
      banner('The Ashwight of the Downs', 'Whatever the Ashborn were waking is awake');
      rtSummon('rt4');
    });
  }
  qtDirty = 1;
  save();
}
/* the braziers' keepers: two Ashborn each, who come out the first time you reach for the fire */
function rtKeepers(n) {
  const M = MAPS.hills;
  if (n.keepers && n.keepers.some(m => !m.dead && !m.gone)) return true;
  if (n.keepers) return false;
  n.keepers = [];
  for (const [dx, k] of [
    [-50, 'zealot'],
    [50, 'acolyte'],
  ]) {
    const m = mkMob(k, n.x + dx, n.y + 40);
    m.temp = 1;
    m.hx = m.x;
    m.hy = m.y;
    M.mobs.push(m);
    n.keepers.push(m);
    engage(m);
  }
  mobs = M.mobs;
  log(
    'Ashborn rise out of the heather round the brazier. They were waiting for someone to try that.',
    'yell'
  );
  return true;
}
/* a song-stone: in the verse's order it rings; out of order the cairn goes quiet and the wood wakes */
function rtSing(n) {
  const all = MAP.npcs.filter(o => o.k === 'songstone');
  if (n.lit) {
    log('That stone is still ringing.', 'cb');
    return;
  }
  if (n.ord === rtSong.length + 1) {
    rtSong.push(n.ord);
    n.lit = 1;
    sfx('heal');
    ring(n.x, n.y, 60, '#ffe8a0');
    log(
      [
        'A clear note, like a bell under water.',
        'A second note joins the first.',
        'Three notes, and the cairn hums with them.',
        '',
      ][rtSong.length - 1] || 'The fourth note.',
      'say'
    );
    if (rtSong.length >= all.length) {
      qev('obj', 'rt_song');
      banner('The cairn sings', 'The Elderwood remembers the Cairnfolk');
      ring(n.x, n.y, 220, '#ffe8a0');
      log(
        'All four stones ring together, and the cairn answers with a fifth note of its own. Somewhere in the trees, something that was holding its breath lets it out.',
        'q'
      );
    }
    return;
  }
  rtSong = [];
  for (const o of all) o.lit = 0;
  sfx('hurt');
  shake = 0.12;
  log(
    'A sour note. The stones fall silent, and the trees around the cairn begin to creak. Start again with the first line of the verse.',
    'cb'
  );
  if (T - rtNoteT > 12 && MAP.mobs.filter(m => m.k === 'thornling' && !m.dead && !m.gone).length < 4) {
    rtNoteT = T;
    const c = MAP.npcs.find(o => o.id === 'rs_cairn');
    for (const dx of [-130, 130]) {
      const m = mkMob('thornling', c.x + dx, c.y + 60);
      m.temp = 1;
      m.hx = m.x;
      m.hy = m.y;
      MAP.mobs.push(m);
      engage(m);
    }
    mobs = MAP.mobs;
  }
}
/* openTalk asks here first */
function rtTalk(n) {
  if (n.k === 'bloom') {
    rtCast(n, 'Burning the bloom', 2, 'flame', rtBurn);
    return true;
  }
  if (n.k === 'songstone') {
    rtSing(n);
    return true;
  }
  if (n.k === 'brazier') {
    if (rtKeepers(n)) return true;
    rtCast(n, 'Dousing the brazier', 2.5, 'tide', rtDouse);
    return true;
  }
  if (n.k === 'cairn') {
    log(
      rtSong.length
        ? `The cairn hums with ${rtSong.length} note${rtSong.length > 1 ? 's' : ''}.`
        : "A heap of grey stones under the moss, ringed by four carved song-stones. Cael's verse: the sun wakes the leaf, the leaf drinks the wave, the wave carries the moon.",
      'say'
    );
    return true;
  }
  if (n.k === 'barrow') {
    log(
      pl.fl.rt4sum
        ? 'The barrow is open and empty now, and cold.'
        : 'Fresh ash on the threshold, and the door has been levered open. Something in there is very warm.',
      'say'
    );
    return true;
  }
  return false;
}
