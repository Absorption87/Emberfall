/* ---------- Sevari: a tongue the hero learns one word at a time, and an interpreter who is not always there ---------- */
/* What a Sevari speaker says is written in the hero's own tongue (SEV_LINES, data/saga2.js) and shown in Sevari, word
   by word, except the words the hero has learned. Each new thing a Sevari speaker says to the hero (a speaker and a
   line not heard before) teaches one word from it: the commonest one still unknown, so the little words come first
   and lines start to make sense early. Teodor Quist translates when he is about (on some days, for some hours, and
   only when he is near you), and some of what he says is not what was said. Lines heard are kept in the phrasebook
   (the quest log), re-read with what you know now, so a lie can come to light long after it was told.

   Saved in pl.lang: k (words learned, as English keys), s (speaker:line heard), h (lines Teodor translated),
   c (his lies you have caught). */
const lang = () => pl.lang || (pl.lang = { k: [], s: [], h: [], c: [] });
const SEV_C = ['s', 'v', 'l', 'r', 'n', 'm', 't', 'd', 'sh', 'th', 'k', 'z'],
  SEV_V = ['a', 'e', 'i', 'o', 'ai', 'ei', 'ou', 'a', 'e'],
  SEV_END = ['', 'n', 'r', 'sh', 'l', ''];
const SEV_NOSTRIP = [
  'is',
  'was',
  'has',
  'his',
  'this',
  'us',
  'yes',
  'as',
  'its',
  'does',
  'less',
  'across',
  'always',
];
/* the word a learner learns: lower case, plurals folded into their singular (coins: coin) */
function sevKey(w) {
  const k = w.toLowerCase();
  if (k.length > 3 && k.endsWith('s') && !k.endsWith('ss') && !SEV_NOSTRIP.includes(k) && !SEV_LEX[k])
    return k.slice(0, -1);
  return k;
}
/* the Sevari for an English word: the hand-made ones, or one made from the word itself (the same every time) */
function sevWord(w) {
  const lo = w.toLowerCase(),
    k = sevKey(w),
    plural = k !== lo;
  let s = SEV_LEX[k];
  if (!s) {
    let h = 7;
    for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const n = k.length <= 3 ? 1 : k.length <= 6 ? 2 : 3;
    s = '';
    for (let i = 0; i < n; i++) {
      h = (h * 1103515245 + 12345) >>> 0;
      s += SEV_C[h % SEV_C.length] + SEV_V[(h >>> 8) % SEV_V.length];
    }
    h = (h * 1103515245 + 12345) >>> 0;
    s += SEV_END[(h >>> 4) % SEV_END.length];
  }
  if (plural) s += 'i'; // Sevari plurals end in -i
  return w[0] !== w[0].toLowerCase() ? s[0].toUpperCase() + s.slice(1) : s;
}
const sevToks = t => t.match(/[A-Za-zÀ-ſ]+|[^A-Za-zÀ-ſ]+/g) || [];
const sevIsWord = s => /^[A-Za-zÀ-ſ]/.test(s);
const sevKept = w => SEV_KEEP.includes(w.toLowerCase());
/* how often each word turns up in everything said in Sevari: the order words are learned in */
const SEV_FREQ = {};
for (const L of Object.values(SEV_LINES))
  for (const l of L)
    for (const w of sevToks(l.t))
      if (sevIsWord(w) && !sevKept(w)) SEV_FREQ[sevKey(w)] = (SEV_FREQ[sevKey(w)] || 0) + 1;
const sevKnown = w => sevKept(w) || lang().k.includes(sevKey(w));
const sevAll = t => sevToks(t).every(w => !sevIsWord(w) || sevKnown(w));
/* a line as the hero hears it: known words in their own tongue, the rest in Sevari */
function sevRender(t) {
  return sevToks(t)
    .map(w =>
      !sevIsWord(w)
        ? esc(w)
        : sevKnown(w)
          ? `<span class="kn">${esc(w)}</span>`
          : `<i class="sev">${esc(sevWord(w))}</i>`
    )
    .join('');
}
/* learn one word from a line: the commonest one not yet known */
function sevLearn(t) {
  const L = lang(),
    cand = [
      ...new Set(
        sevToks(t)
          .filter(w => sevIsWord(w) && !sevKnown(w))
          .map(sevKey)
      ),
    ];
  if (!cand.length) return null;
  cand.sort((a, b) => (SEV_FREQ[b] || 0) - (SEV_FREQ[a] || 0));
  const k = cand[0];
  L.k.push(k);
  log(
    `You learn a word of Sevari: <i class="sev">${esc(sevWord(k))}</i> means <b>${esc(k)}</b>. (${L.k.length} words)`,
    'q'
  );
  if (pl) ft(pl, 'A new word', '#e8c050');
  qev('obj', 'word');
  return k;
}
/* Teodor keeps his own hours: most days, never at night, and he comes and goes within the day */
function teodorHere() {
  if (!pl || !pl.fl.cvArrive || !MAP || MAP.id !== 'capital') return false;
  const d = Math.floor(dayT / 600),
    p = (dayT % 600) / 600,
    h = (d * 2654435761) >>> 0;
  if (h % 10 >= 7) return false; // not today
  const from = 0.03 + (h % 3) * 0.04,
    to = 0.26 + ((h >>> 4) % 4) * 0.045;
  return p >= from && p <= to;
}
const teodorNpc = () => MAP && MAP.npcs.find(n => n.id === 'c_teodor');
const teodorNear = () => {
  const n = teodorNpc();
  return teodorHere() && n && pl && dist(n, pl) < 320;
};
/* a Sevari speaker talks to the hero: pick the next thing they have not said, learn from it, note Teodor's version */
function langTalk(n) {
  const L = lang(),
    lines = SEV_LINES[n.id];
  if (!lines) return;
  let i = lines.findIndex((l, j) => !L.s.includes(`${n.id}:${j}`));
  if (i < 0) i = Math.floor(Math.random() * lines.length);
  n.li = i;
  sevHeard(n.id, i);
}
/* a Sevari line reaches the hero (in talk, or shouted in a fight): new ones teach a word; check Teodor's word on it */
function sevHeard(id, i) {
  const L = lang(),
    key = `${id}:${i}`,
    l = SEV_LINES[id][i];
  if (!L.s.includes(key)) {
    L.s.push(key);
    sevLearn(l.t);
  }
  if (teodorNear() && !L.h.includes(key)) L.h.push(key);
  sevCatch();
}
/* any line you now understand in full, that Teodor told you otherwise */
function sevCatch() {
  const L = lang();
  for (const key of L.h) {
    if (L.c.includes(key)) continue;
    const [id, i] = key.split(':'),
      l = SEV_LINES[id] && SEV_LINES[id][+i];
    if (!l || !l.tr || !sevAll(l.t)) continue;
    L.c.push(key);
    log(
      `<b>You understand every word of it now:</b> "${esc(l.t)}" That is not what Teodor told you it meant.`,
      'yell'
    );
    pl.fl.teodorLied = 1;
  }
}
/* the dialog's spoken line for a Sevari speaker */
function langSay(n) {
  const l = SEV_LINES[n.id] && SEV_LINES[n.id][n.li || 0];
  if (!l) return '';
  const all = sevAll(l.t);
  let h = `<p class="say">${sevRender(l.t)}</p>`;
  if (all) h += '<p class="rw">You understand every word.</p>';
  else if (teodorNear()) h += `<p class="rw">Teodor leans in: "${esc(l.tr || l.t)}"</p>`;
  else
    h += `<p class="rw">${MAP.id === 'capital' && pl.fl.cvArrive ? 'Teodor is not about to translate. ' : ''}You catch ${sevToks(l.t).filter(w => sevIsWord(w) && sevKnown(w) && !sevKept(w)).length} word(s) of it.</p>`;
  return h;
}
/* the phrasebook, at the foot of the quest log */
function langLog() {
  const L = pl && pl.lang;
  if (!L || !L.s.length) return '';
  const rows = L.s
    .map(key => {
      const [id, i] = key.split(':'),
        l = SEV_LINES[id] && SEV_LINES[id][+i];
      if (!l) return '';
      const who = id === 'sevblade' ? 'The Sevari sellsword, on the Fen Road' : npcName(id),
        said = L.h.includes(key)
          ? `<small>Teodor said: "${esc(l.tr || l.t)}"${L.c.includes(key) ? ' <b style="color:#ff8a7a">He lied.</b>' : ''}</small>`
          : '';
      return `<div class="li"><span><b>${esc(who)}</b><small>${sevRender(l.t)}</small>${said}</span></div>`;
    })
    .join('');
  return `<details class="qcard"><summary><b class="cz">Sevari phrasebook</b> · ${L.k.length} word${L.k.length === 1 ? '' : 's'} known · ${L.s.length} thing${L.s.length === 1 ? '' : 's'} heard</summary><p class="rw">Everything Sevari speakers have said to you, as you understand it now.</p><div class="list">${rows}</div></details>`;
}
/* Teodor walks with you while he is about, once you have met him; he turns up and wanders off on his own time */
let teoWas = null;
listen('tick', dt => {
  if (!pl || !MAP || MAP.id !== 'capital') {
    teoWas = null;
    return;
  }
  const here = teodorHere(),
    n = teodorNpc();
  if (!n) return;
  if (teoWas !== null && here !== teoWas && pl.fl.teodorMet)
    log(
      here
        ? 'Teodor Quist turns up at your elbow, smelling of cloves and river.'
        : 'Teodor tips his cap and slips off into the crowd. He has somewhere to be, it seems.',
      'cb'
    );
  if (here && !teoWas) [n.x, n.y] = [1210, 930];
  teoWas = here;
  if (!here || !pl.fl.teodorMet || pl.talk === n || cut) return;
  const tx = pl.x - (pl.f || 1) * 46,
    ty = pl.y + 14;
  if (Math.hypot(n.x - tx, n.y - ty) > 70) {
    const mv = step(n, tx, ty, 150, dt, 3);
    n.ph = mv ? (n.ph || 0) + dt * 10 : 0;
    if (mv) n.f = tx > n.x ? 1 : -1;
  } else n.ph = 0;
});
