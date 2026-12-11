/* ---------- What villagers offer: vendors, the bank, the inn, rumours, requisitions and finery; and sysAct, which runs the action behind a dialog button (handlers in SYS_ACT, js/engine/state.js). ---------- */
/* bank: one vault shared by every save slot in this browser */
let bank = [];
try {
  bank = JSON.parse(matRename(localStorage.getItem('efs-bank')) || '[]');
} catch (_) {
  bank = [];
}
const BANK_SIZE = 24;
function saveBank() {
  try {
    localStorage.setItem('efs-bank', JSON.stringify(bank));
  } catch (_) {}
}
function deposit(i) {
  const it = pl.inv[i];
  if (!it) return;
  if (it.count) {
    const b = bank.find(x => x.count && x.n === it.n);
    if (b) {
      b.count += it.count;
      pl.inv.splice(i, 1);
    } else if (bank.length < BANK_SIZE) {
      bank.push(it);
      pl.inv.splice(i, 1);
    } else {
      err('The vault is full');
      return;
    }
  } else if (bank.length < BANK_SIZE) {
    bank.push(it);
    pl.inv.splice(i, 1);
  } else {
    err('The vault is full');
    return;
  }
  sfx('click');
  saveBank();
  bagDirty = 1;
  qtDirty = 1;
  renderDlg();
  save();
}
function withdraw(i) {
  const it = bank[i];
  if (!it) return;
  if (give(it, 1, 1)) {
    bank.splice(i, 1);
    sfx('click');
    saveBank();
    renderDlg();
    save();
  }
}
/* services shown inside NPC dialogs */
function extraDlg(n) {
  let h = vendorDlg(n);
  const cell = (it, attr) => {
    const d = it && ITEMS[it.n];
    return it
      ? `<button class="cell" ${attr} style="--rc:${rc(it)};${d ? `--ic:${d.col}` : ''}" title="${esc(it.n)}" aria-label="${esc(it.n)}">${svg(itIc(it))}${it.count > 1 ? `<em>${it.count}</em>` : ''}</button>`
      : '';
  };
  if (n.id === 'odda') {
    h += `<div class="qcard"><b class="cz">Your vault</b><p class="rw">Tap an item to move it. The vault is shared by every character in this browser. ${bank.length}/${BANK_SIZE} slots.</p><div class="bgrid">${bank.map((it, i) => cell(it, `data-x="wd" data-i="${i}"`)).join('') || '<p class="rw">Empty.</p>'}</div><b class="cz" style="display:block;margin-top:10px">Your pack</b><div class="bgrid">${pl.inv.map((it, i) => cell(it, `data-x="dep" data-i="${i}"`)).join('') || '<p class="rw">Empty.</p>'}</div></div>`;
  }
  if (n.id === 'marla') {
    h +=
      `<div class="qcard"><b class="cz">The Smoldering Kettle</b><div class="list">` +
      [
        ['Honey Bread', 12],
        ['Hearth Stew', 20],
      ]
        .map(
          ([nm, p]) =>
            `<div class="li"><span><b>${nm}</b><small>${ITEMS[nm].d}</small></span><button class="btn sm" data-x="buy" data-n="${nm}" data-p="${p}" ${pl.gold < p ? 'disabled' : ''}>${p} gold</button></div>`
        )
        .join('') +
      `<div class="li"><span><b>Rent a room</b><small>A night's sleep. Rested: +15% experience for 20 min.</small></span><button class="btn sm" data-x="rest" ${pl.gold < PRICE.inn(pl.lvl) ? 'disabled' : ''}>${PRICE.inn(pl.lvl)} gold</button></div></div><p class="rw">"${esc(pick(RUMORS))}"</p></div>`;
  }
  if (n.id === 'corin') {
    const half = pl.fl.ponyfriend ? 0.5 : 1,
      p1 = Math.round(PRICE.mount[1] * half),
      p2 = Math.round(PRICE.mount[2] * half),
      p3 = PRICE.mount[3];
    h +=
      `<div class="qcard"><b class="cz">Mounts</b><p class="rw">Once you own a mount, you ride automatically when you travel out of combat, and hop off when a fight starts. Press ${keyLabel(SET.keys.ride)} to mount or dismount by hand.</p><div class="list">` +
      `<div class="li"><span><b>Dusthoof Pony</b><small>+40% speed while riding. Requires level ${LV_PONY}.</small></span>${pl.mount >= 1 ? '<span class="rw">Owned</span>' : `<button class="btn sm" data-x="mount" data-m="1" data-p="${p1}" ${pl.gold < p1 || pl.lvl < LV_PONY ? 'disabled' : ''}>${p1} gold</button>`}</div>` +
      `<div class="li"><span><b>Ember Strider</b><small>+70% speed while riding, with smouldering hooves. Requires level ${LV_STRIDER} and a pony.</small></span>${pl.mount >= 2 ? '<span class="rw">Owned</span>' : `<button class="btn sm" data-x="mount" data-m="2" data-p="${p2}" ${pl.gold < p2 || pl.lvl < LV_STRIDER || pl.mount < 1 ? 'disabled' : ''}>${p2} gold</button>`}</div>` +
      `<div class="li"><span><b style="color:#bfe0ff">Starlit Courser</b><small>+100% speed while riding, trailing starlight. Requires level ${LV_COURSER} and an Ember Strider.</small></span>${pl.mount >= 3 ? '<span class="rw">Owned</span>' : `<button class="btn sm" data-x="mount" data-m="3" data-p="${p3}" ${pl.gold < p3 || pl.lvl < LV_COURSER || pl.mount < 2 ? 'disabled' : ''}>${p3} gold</button>`}</div></div></div>`;
  }
  if (n.id === 'hask') {
    h +=
      `<div class="row"><button class="btn alt" data-x="tut">Run the ${CL[pl.cls].name} training again</button><button class="btn alt" data-x="talents">Talents</button><button class="btn alt" data-x="respec" ${Object.keys(pl.tal2 || {}).length && pl.gold >= respecCost() ? '' : 'disabled'}>Reset talents, ${respecCost()} gold</button></div>` +
      (pl.lvl >= 20 && !pl.sub ? '' : pathDlg());
  }
  if (n.id === 'peddler') {
    h +=
      `<div class="qcard"><b class="cz">Curios for sale</b><p class="rw">One of each, and once they're gone, they're gone. Pim packs up in ${Math.max(1, Math.ceil(n.left / 60))} min.</p><div class="list">` +
      n.stock
        .map(id => {
          const C = CURIOS[id],
            own = pl.curios.includes(id);
          return `<div class="li"><span><b>${C.n}</b><small>${C.d} <i>${C.kind === 'look' ? 'Appearance' : C.kind === 'mod' ? 'Ability charm' : 'Novelty ability'}</i></small></span>${own ? '<span class="rw">Bought</span>' : `<button class="btn sm" data-x="curio" data-id="${id}" ${pl.gold < C.price ? 'disabled' : ''}>${C.price} gold</button>`}</div>`;
        })
        .join('') +
      '</div></div>';
  }
  return h;
}
const RUMORS = [
  'They say the Elder never misses a night at the well.',
  'A peddler with bells on his hat turns up on the islands sometimes. Never in the same place twice.',
  'Corin swears his ponies can smell rain coming.',
  'Hask was the best sword in the valley, once. Still is, if you ask him.',
  'The crypt under Ashen Hollow rings at midnight. I keep my door locked.',
  "Somebody left flowers on Tomas Ashby's grave again. Forty years, and still fresh flowers.",
];
function sysAct(x, d) {
  if (SYS_ACT[x]) {
    SYS_ACT[x](d);
    return;
  }
  if (x === 'dep') deposit(+d.i);
  else if (x === 'wd') withdraw(+d.i);
  else if (x === 'buy') {
    const p = +d.p;
    if (pl.gold >= p && give(stack(d.n), 0, 1)) {
      pl.gold -= p;
      sfx('coin');
      renderDlg();
    }
  } else if (x === 'rest') {
    const ip = Math.round(PRICE.inn(PLV()));
    if (pl.gold >= ip) {
      pl.gold -= ip;
      pl.buffs.rest = { n: 'Rested', t: 1200, col: '#c9a6ff', xp: 0.15 };
      stats();
      sfx('heal');
      pl.hp = pl.maxhp;
      log('You sleep soundly at the Smoldering Kettle. You feel rested.', 'q');
      renderDlg();
    }
  } else if (x === 'mount') {
    const p = +d.p,
      m = +d.m;
    if (pl.gold >= p) {
      pl.gold -= p;
      pl.mount = m;
      sfx('coin');
      log(
        `You buy a ${['', 'Dusthoof Pony', 'Ember Strider', 'Starlit Courser'][m]}. You'll ride automatically when you travel out of combat.`,
        'q'
      );
      renderDlg();
      save();
    }
  } else if (x === 'tut') {
    closePanels();
    startTutorial();
  } else if (x === 'talents') openPanel(E.tal, renderTal);
  else if (x === 'respec') respec();
  else if (x === 'curio') buyCurio(d.id);
  else if (x === 'sub') chooseSub(d.k);
  else if (x === 'unsub') unSub();
}
/* vendors in the late lands */
function vendorDlg(n) {
  if (!n.vendor || !n.shop) return '';
  return (
    `<div class="qcard"><b class="cz">Wares</b><p class="rw">Selling works here too: open your pack and pick an item.</p><div class="list">` +
    n.shop
      .map(
        ([nm, p]) =>
          `<div class="li"><span><b>${esc(nm)}</b><small>${esc(ITEMS[nm].d)}</small></span><button class="btn sm" data-x="buy" data-n="${esc(nm)}" data-p="${p}" ${pl.gold < p ? 'disabled' : ''}>${p} gold</button></div>`
      )
      .join('') +
    '</div></div>'
  );
}
/* ===== late-game shops: requisition gear and finery ===== */
function lateShop(n) {
  if (!pl || !(n.id === 'ilsa' || n.id === 'oona')) return '';
  const L = Math.min(CAP, PLV() + 1);
  if (!pl.req || pl.req.l !== pl.lvl || pl.req.v !== n.id)
    pl.req = { l: pl.lvl, v: n.id, items: [gear(L, lootCap()), gear(L, lootCap()), gear(L, capR(lootCap() - 1))] };
  let h =
    '<div class="qcard"><b class="cz">Requisitions</b><p class="rw">The best the Watch can find. New stock when you next gain a level.</p><div class="list">' +
    pl.req.items
      .map((it, i) =>
        it
          ? `<div class="li"><span><b style="color:${rc(it)}">${esc(it.n)}</b><small>${SLN[it.slot]}, item level ${lvNew(it.lvl)} · ${statLine(it)}${score(it) > score(pl.eq[it.slot]) ? ' · <span class="up">upgrade</span>' : ''}</small></span><button class="btn sm" data-x="qk_req" data-i="${i}" ${pl.gold < PRICE.ware(it) ? 'disabled' : ''}>${PRICE.ware(it)} gold</button></div>`
          : ''
      )
      .join('') +
    '</div></div>';
  const fine = Object.keys(CURIOS).filter(k => CURIOS[k].fine === n.id);
  h +=
    '<div class="qcard"><b class="cz">Finery</b><p class="rw">Expensive, useless, and very much admired.</p><div class="list">' +
    fine
      .map(k => {
        const C = CURIOS[k],
          own = pl.curios.includes(k);
        return `<div class="li"><span><b>${C.n}</b><small>${C.d} <i>Appearance</i></small></span>${own ? '<span class="rw">Owned</span>' : `<button class="btn sm" data-x="qk_fine" data-c="${k}" ${pl.gold < C.price ? 'disabled' : ''}>${C.price} gold</button>`}</div>`;
      })
      .join('') +
    '</div></div>';
  return h;
}
SYS_ACT.qk_req = d => {
  const it = pl.req && pl.req.items[+d.i];
  if (it && pl.gold >= PRICE.ware(it) && give(it, 0, 1)) {
    pl.gold -= PRICE.ware(it);
    pl.req.items[+d.i] = null;
    sfx('coin');
    log(`You buy ${esc(it.n)} for ${PRICE.ware(it)} gold.`, 'loot');
    bagDirty = 1;
    save();
  }
  renderDlg();
};
SYS_ACT.qk_fine = d => {
  const C = CURIOS[d.c];
  if (C && !pl.curios.includes(d.c) && pl.gold >= C.price) {
    pl.gold -= C.price;
    pl.curios.push(d.c);
    sfx('coin');
    equipCurio(d.c, true);
    log(`You buy <b>${C.n}</b>.`, 'loot');
    save();
  }
  renderDlg();
};
