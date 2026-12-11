/* ---------- Hearthmoor's newer trades: the house for sale, the tailor, the armourer, the joiner, the Lucky Lantern's
   tokens and prizes, and what the villagers say. Games are in js/ui/minigames.js, hirelings in js/game/hirelings.js.
   Everything is kept in pl.home (saved): own, deco {slot: piece}, have ['slot:piece'], tok, hires, hire, arms. ---------- */
const HOUSE_PRICE = 6000;
function homeData() {
  if (!pl.home) pl.home = {};
  const h = pl.home;
  h.deco = h.deco || {};
  h.have = h.have || [];
  h.hires = h.hires || {};
  h.tok = h.tok || 0;
  return h;
}
/* n.show on an NPC: who appears when */
function showOK(k) {
  if (!pl) return false;
  const h = pl.home || {};
  if (k === 'siege') return !!pl.fl.siege;
  if (k === 'home') return !!h.own;
  if (k === '!home') return !h.own;
  if (k === 'maren') return !!(pl.fl.maren || h.met);
  /* Rook (and so the hirelings) arrives with the swords looking for work after the siege: his show is 'siege' */
  if (k === 'fest') return festOn();
  if (k === 'cvHome') return isDone('missing') && !pl.fl.cvArrive; // Wenna's caravan, until it has gone to Mirenhalt
  if (k === 'teodor') return teodorHere(); // Teodor keeps his own hours (js/game/lang.js)
  if (k.startsWith('q:')) return rtShow(k); // a return quest's objects (js/game/returns.js)
  if (k.startsWith('aspect')) {
    /* an aspect lies where its warden fell, from the moment it falls, whether or not anyone has asked for it yet */
    const A = ACTS.find(a => a.quest === k);
    return !!(A && (pl.fl[A.boss] || (qs[k] && qs[k].st === 'active')) && !pl.fl[A.aspect]);
  }
  if (k[0] === '!') return !k.slice(1).split('|').some(f => pl.fl[f]); // none of these flags
  return !!pl.fl[k];
}
/* repaint the village when the siege has ended or the house has been bought (called on the way into Hearthmoor) */
let vilState = '';
const vilKey = () => `${secured() ? 1 : 0}${pl && pl.home && pl.home.own ? 1 : 0}${festOn() ? 1 : 0}${pl && pl.fl.act1 ? 1 : 0}${pl && pl.fl.act2end ? 1 : 0}${pl && pl.fl.act3 ? 1 : 0}`;
function villageSync() {
  const s = vilKey();
  if (s === vilState) return;
  vilState = s;
  villageRefresh();
}

/* ---------- talking to doors, the wardrobe and the bed ---------- */
function villageTalk(n) {
  if (n.k === 'entry') {
    sfx('click');
    travel(n.to, n.at);
    return true;
  }
  if (n.id === 'wardrobe') {
    openPanel(E.cur, renderCur);
    return true;
  }
  if (n.id === 'bed') {
    const t = { straw: 1200, cot: 1500, oak: 1800, four: 2400 }[decoOf('bed')];
    pl.buffs.rest = { n: 'Rested', t, col: '#c9a6ff', xp: 0.15 };
    stats();
    pl.hp = pl.maxhp;
    if (pl.k !== 'knight') pl.res = pl.maxres;
    sfx('heal');
    log(`You sleep in your own bed. You feel rested: more experience for ${t / 60} minutes.`, 'q');
    return true;
  }
  return false;
}

/* ---------- what the new villagers say ---------- */
Object.assign(SAY, {
  wenric: () =>
    "This is where they came in: over the rockslide and down the West Road, while we were looking east. Two towers and a brazier now, and somebody awake all night. Me, mostly.",
  tilda: () =>
    "Ysolde wanted a tower on every road after the siege, not just the east gate. South Road's mine. Quiet, mostly. I'd like it to stay that way.",
  fenwick: () => 'Remedies for every ache! And a few for aches you have not had yet. Those are the expensive ones.',
  sella: () =>
    'A hero should look the part. Mud is not a colour, dear. Let me show you some that are.',
  hilde: () =>
    'Brannoc makes it, I sell it. Fresh stock whenever you have grown enough to swing something heavier.',
  mags: () =>
    pl.home && pl.home.own
      ? 'How is the house? Bare, I expect. Let me fix that.'
      : 'Tables, beds, rugs. I build for people with houses. You should get one; the plot by the fields is for sale.',
  plot: () =>
    pl.fl.siege
      ? 'A tidy plot by the fields with a house half built. A notice reads: "For sale to anyone Hearthmoor trusts."'
      : 'A tidy plot by the fields. A notice reads: "Not for sale while the village is in danger."',
  gus: () =>
    'Welcome to the Lucky Lantern! Win tokens at the tables, spend them here. Prizes you can\'t buy for gold anywhere.',
  pete: () => 'Five bones, one reroll, best hand wins. Ten gold says you can\'t beat an old man.',
  vell: () => 'Higher or lower, darling. Stop whenever you like. Most people don\'t.',
  finn: () => 'Three darts. Hit the middle. That\'s the whole secret, and nobody believes me.',
  ulla: () => 'You want to wrestle Ulla? Ha! Start with my cousins. Then we talk.',
  rook: () => {
    homeData().met = 1;
    return 'Raiders at the gates last month, and every sword in the valley looking for work since. I keep a list of the good ones, looking for a hero to follow. They learn as they go.';
  },
  patron1: () => 'Long shift in the Glimmerdeep. Don\'t ask about the noises.',
  patron2: () => 'Finn has never missed a bullseye sober. Nobody has ever seen him sober.',
  orla: () => 'Nothing gets through this gate now without me seeing it first.',
  benn: () => 'Stone walls, a proper gate. Should have built them years ago.',
  garret: () => 'Walking the lanes. Quiet tonight. I like quiet.',
  wim: () => 'From up here I can see all the way to the Barrow. Nothing moving. Good.',
  ledger: () => 'Your plans for the house. What goes where?',
  trophies: () => 'Keepsakes from the great foes you have beaten.',
});

/* ---------- the dialog cards ---------- */
const tokTxt = n => `${n} token${n === 1 ? '' : 's'}`;
const tokLine = () => `<p class="rw">You have <b style="color:#f2c14e">${tokTxt(homeData().tok)}</b>.</p>`;
function villageDlg(n) {
  if (!pl) return '';
  const h = homeData(),
    card = (t, body) => `<div class="qcard"><b class="cz">${t}</b>${body}</div>`;
  if (n.id === 'plot' && !h.own)
    return pl.fl.siege
      ? card(
          'Buy the house',
          `<p class="rw">Yours to live in and decorate. Mags the joiner sells furniture; the Lucky Lantern has prizes too.</p><button class="btn" data-x="vh_buy" ${pl.gold < HOUSE_PRICE ? 'disabled' : ''}>Buy for ${HOUSE_PRICE.toLocaleString()} gold</button>`
        )
      : '';
  if (n.id === 'sella') {
    const fine = Object.keys(CURIOS).filter(k => CURIOS[k].fine === 'sella');
    return card(
      'Finery',
      `<p class="rw">Put on what you own at the wardrobe in your house, or in Curios.</p><div class="list">` +
        fine
          .map(k => {
            const C = CURIOS[k],
              own = pl.curios.includes(k);
            return `<div class="li"><span><b>${C.n}</b><small>${C.d}</small></span>${own ? '<span class="rw">Owned</span>' : `<button class="btn sm" data-x="qk_fine" data-c="${k}" ${pl.gold < C.price ? 'disabled' : ''}>${C.price} gold</button>`}</div>`;
          })
          .join('') +
        '</div>'
    );
  }
  if (n.id === 'hilde') {
    if (!h.arms || h.arms.l !== pl.lvl)
      h.arms = { l: pl.lvl, items: ['weapon', 'chest', 'head', 'legs', 'hands', 'feet'].map(s => gear(PLV(), pick([capR(lootCap() - 1), lootCap()]), s)) };
    return card(
      'Anvil Arms',
      '<p class="rw">Made for your level. New stock when you next gain one.</p><div class="list">' +
        h.arms.items
          .map((it, i) =>
            it
              ? `<div class="li"><span><b style="color:${rc(it)}">${esc(it.n)}</b><small>${SLN[it.slot]}, item level ${lvNew(it.lvl)} · ${statLine(it)}${score(it) > score(pl.eq[it.slot]) ? ' · <span class="up">upgrade</span>' : ''}</small></span><button class="btn sm" data-x="vh_arms" data-i="${i}" ${pl.gold < PRICE.ware(it) ? 'disabled' : ''}>${PRICE.ware(it)} gold</button></div>`
              : ''
          )
          .join('') +
        '</div>'
    );
  }
  if (n.id === 'mags')
    return card(
      'Furniture',
      (h.own ? '<p class="rw">Delivered to your house and put in place straight away.</p>' : '<p class="rw">You will need a house first. The plot by the fields is for sale.</p>') +
        furnList(p => !p[2] && p[1] > 0, 'gold')
    );
  if (n.id === 'gus') {
    const prizes = Object.keys(CURIOS).filter(k => CURIOS[k].tok);
    return card(
      'Prize shelf',
      tokLine() +
        '<div class="list">' +
        prizes
          .map(k => {
            const C = CURIOS[k],
              own = pl.curios.includes(k);
            return `<div class="li"><span><b>${C.n}</b><small>${C.d}</small></span>${own ? '<span class="rw">Owned</span>' : `<button class="btn sm" data-x="vh_tokc" data-c="${k}" ${h.tok < C.tok ? 'disabled' : ''}>${tokTxt(C.tok)}</button>`}</div>`;
          })
          .join('') +
        TOK_GOODS.map(
          ([nm, c], i) =>
            `<div class="li"><span><b>${nm}</b><small>${esc(ITEMS[nm].d)}</small></span><button class="btn sm" data-x="vh_tokg" data-i="${i}" ${h.tok < c ? 'disabled' : ''}>${tokTxt(c)}</button></div>`
        ).join('') +
        '</div>'
    ) + card('Furniture prizes', h.own ? furnList(p => p[2], 'tok') : '<p class="rw">For your house, once you have one.</p>');
  }
  if (GAME_OF[n.id]) return gameCard(n.id) + card('Tokens', tokLine());
  if (n.id === 'rook') return hireDlg();
  if (n.id === 'ledger') return decoDlg();
  if (n.id === 'trophies')
    return card(
      'Trophy wall',
      '<div class="list">' +
        TROPHIES.map(
          ([f, nm]) => `<div class="li"><span><b>${pl.fl[f] ? nm : '???'}</b></span><span class="rw">${pl.fl[f] ? 'Defeated' : 'Not yet'}</span></div>`
        ).join('') +
        '</div>'
    );
  return '';
}
/* furniture for sale: f filters FURN pieces ([name, gold, tokens]) */
function furnList(f, cur) {
  const h = homeData();
  let out = '<div class="list">';
  for (const [slot, S2] of Object.entries(FURN))
    for (const [id, p] of Object.entries(S2.o)) {
      if (!f(p)) continue;
      const own = h.have.includes(slot + ':' + id),
        cost = cur === 'tok' ? p[2] : p[1],
        poor = cur === 'tok' ? h.tok < cost : pl.gold < cost;
      out += `<div class="li"><span><b>${p[0]}</b><small>${S2.n}</small></span>${own ? '<span class="rw">Owned</span>' : `<button class="btn sm" data-x="vh_furn" data-s="${slot}" data-o="${id}" ${poor || !h.own ? 'disabled' : ''}>${cur === 'tok' ? tokTxt(cost) : cost + ' gold'}</button>`}</div>`;
    }
  return out + '</div>';
}
/* the desk in the house: choose what goes where */
function decoDlg() {
  const h = homeData();
  let out = '';
  for (const [slot, S2] of Object.entries(FURN)) {
    const opts = Object.entries(S2.o).filter(([id]) => id === S2.def || (id === 'none' && S2.o.none) || h.have.includes(slot + ':' + id));
    out += `<p class="rw" style="margin:8px 0 4px"><b>${S2.n}</b></p><div class="seg">${opts
      .map(([id, p]) => `<button class="btn sm ${decoOf(slot) === id ? '' : 'alt'}" data-x="vh_deco" data-s="${slot}" data-o="${id}">${p[0]}</button>`)
      .join('')}</div>`;
  }
  return `<div class="qcard"><b class="cz">Decorate</b><p class="rw">Buy more from Mags the joiner, or win pieces at the Lucky Lantern.</p>${out}</div>`;
}
/* things Gus sells for tokens besides finery */
const TOK_GOODS = [
  ['Greater Healing Draught', 2],
  ['Superior Mana Tonic', 3],
  ['Elixir of Might', 5],
  ['Elixir of Stoneskin', 5],
];
SYS_ACT.vh_buy = () => {
  const h = homeData();
  if (h.own || !pl.fl.siege || pl.gold < HOUSE_PRICE) return;
  pl.gold -= HOUSE_PRICE;
  h.own = 1;
  sfx('quest');
  banner('Home', 'The house by the fields is yours');
  log('You buy the house by the fields. The key is heavy and warm from Mags\'s pocket. Step inside to decorate.', 'q');
  villageSync();
  closePanels();
  save();
};
SYS_ACT.vh_arms = d => {
  const h = homeData(),
    it = h.arms && h.arms.items[+d.i];
  if (it && pl.gold >= PRICE.ware(it) && give(it, 0, 1)) {
    pl.gold -= PRICE.ware(it);
    h.arms.items[+d.i] = null;
    sfx('coin');
    log(`You buy ${esc(it.n)} for ${PRICE.ware(it)} gold.`, 'loot');
    bagDirty = 1;
    save();
  }
  renderDlg();
};
SYS_ACT.vh_furn = d => {
  const h = homeData(),
    p = FURN[d.s] && FURN[d.s].o[d.o],
    key = d.s + ':' + d.o;
  if (!p || !h.own || h.have.includes(key)) return;
  if (p[2]) {
    if (h.tok < p[2]) return;
    h.tok -= p[2];
  } else {
    if (pl.gold < p[1]) return;
    pl.gold -= p[1];
  }
  h.have.push(key);
  h.deco[d.s] = d.o;
  sfx('coin');
  log(`<b>${p[0]}</b> will be in your house when you get home.`, 'loot');
  homeRepaint();
  save();
  renderDlg();
};
SYS_ACT.vh_deco = d => {
  const h = homeData();
  h.deco[d.s] = d.o;
  sfx('click');
  homeRepaint();
  save();
  renderDlg();
};
SYS_ACT.vh_tokc = d => {
  const h = homeData(),
    C = CURIOS[d.c];
  if (!C || !C.tok || pl.curios.includes(d.c) || h.tok < C.tok) return;
  h.tok -= C.tok;
  pl.curios.push(d.c);
  equipCurio(d.c, true);
  sfx('coin');
  log(`You trade ${tokTxt(C.tok)} for <b>${C.n}</b>.`, 'loot');
  save();
  renderDlg();
};
SYS_ACT.vh_tokg = d => {
  const h = homeData(),
    g = TOK_GOODS[+d.i];
  if (!g || h.tok < g[1] || !give(stack(g[0]), 0, 1)) return;
  h.tok -= g[1];
  sfx('coin');
  bagDirty = 1;
  save();
  renderDlg();
};
