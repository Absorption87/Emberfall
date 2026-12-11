/* ---------- Conversations: what villagers say (SAY), the dialog panel, quest cards, travel destinations. ---------- */
const SAY = {
  elder: () =>
    allDone()
      ? 'You have done everything I needed, hero. Everything. Go and rest. I will be at the old well tonight. I like to listen to it.'
      : 'The lantern burns and the village sleeps. That is all an old woman can ask for. What brings you to me?',
  trader: () =>
    pl.fl.maren
      ? "The Elder's gone. Left her lantern by the well, still warm. Odd. Anyway! Potions?"
      : allDone()
        ? "Odd thing. The Elder goes to the old well every night and talks down into it. Wells don't usually talk back. Potions?"
        : 'Potions, patches and a fair price for whatever you drag out of the wilds. Mostly fair.',
  brannoc: () =>
    pl.prof.mine == null
      ? 'Brannoc, smith. If you can swing a pick I can teach you to turn rock into something worth carrying.'
      : "Bring me ore and coin and I'll reinforce your gear. Three times a piece, no more. Metal has limits. So do I.",
  wren: () =>
    pl.prof.herb == null
      ? 'Wren. I grow, I brew, I complain about the weather. Want to learn the first two?'
      : 'Herbs in, potions out. That is the whole secret of alchemy. Do not tell the alchemists I said so.',
  pell: () =>
    pl.prof.fish == null
      ? "Shh. You'll scare the perch. ...Fine. Want to learn to fish? Cooking comes free with it."
      : 'Patience. The fish can smell hurry. Stand still when the line is out.',
  ysolde: () =>
    pl && pl.fl.vanish && !pl.fl.maren
      ? "Any sign of her? Tam's sitting by the well and won't come away. I can't say I blame him."
      : SG.on
        ? 'No time to talk! Hold the West Road!'
        : pl.fl.siege
          ? pick([
              "You held the West Road when it mattered. Hearthmoor won't forget. I won't let it.",
              "Those things came down out of the west hills, and they knew where to hit us. Somebody sent them. I'd like to know who.",
            ])
          : "Captain Ysolde, Hearthmoor Watch. I pay for trouble that's been dealt with. Permanently.",
  tamsin: () =>
    isDone('south2')
      ? "Water runs clear again. Drink while you can; it's the last for twenty miles."
      : 'Lastwell. The last well on the ash road, and the last people. Mind the husks.',
  gorrin: () =>
    isDone('widow')
      ? "The Widow's gone. My diggers are out on the pans singing. Badly, but singing."
      : "Salt's the only crop that grows down here. We dig it, we sell it, we put it on everything.",
  marek: () =>
    isDone('proof')
      ? "Word came back down on the salt cart: the Captain went up to Stonemoot herself. Never thought I'd see that."
      : isDone('south3')
        ? "Ashborn in Cairnfolk paint. I'd laugh, if they hadn't burned half our town."
        : 'Red cloth on the road south. The Captain was right to send me.',
  sefa: () =>
    isDone('south6')
      ? 'Dark at the crater now. I keep looking for her light.'
      : "Sixty years I've watched her burn. She has never once looked tired.",
  lio: () =>
    isDone('south4')
      ? 'Is the Kindler really gone? Then get me out of here. Please.'
      : "Don't. Not while they're watching.",
  lio2: () => 'Salt in my hair, salt in my boots. Best I have felt in years.',
  isla: () =>
    isDone('proof')
      ? 'Your Captain came up the West Road herself, with no spear and no escort, and said she was wrong. The moot is still talking about it.'
      : isDone('west3')
        ? 'The High Cairn is quiet. I keep listening for her anyway.'
        : isDone('west1')
          ? 'The moot is watching you, lowlander. That is not the same as the moot being against you.'
          : 'Stonemoot. Speak, if you came to speak.',
  cael: () =>
    pick([
      'Every cairn is a sentence. Knock one down and the road stops making sense.',
      'Aldra could sing a stone into place. I use my hands, and swear.',
    ]),
  rhoswen: () =>
    isDone('trial1')
      ? "Greyback. I still can't believe it. Come hunting with me one day, when nobody is testing anybody."
      : 'Watch the rams. They give you one stamp of warning, and then they come.',
  idris: () =>
    isDone('trial2')
      ? 'The ring remembers you now. That is no small thing.'
      : 'In the ring, when they yield, you stop. That is all of it.',
  dunn: () =>
    isDone('proof')
      ? 'Ashborn all along. I wrote down red cloth, and red cloth it was.'
      : pl.fl.spokeforhills
        ? "Captain read it twice. Didn't say a word. That's good, with her."
        : pl.fl.reportedfacts
          ? 'Facts went in the report. The Captain likes facts. Mostly.'
          : "The hill folk look at me like I'm the one who burned their barns. Maybe I'd look the same.",
  jessamy: () =>
    pl.fl.act1
      ? "North Road's open. Fellstead's a day's walk for a cart and an hour for you. Mind the wolves past the treeline."
      : "North gate's barred until the Elder says otherwise. Fellstead can wait. The wolves can't.",
  tolliver: () =>
    pl.fl.oakspared
      ? 'We cut around the Grandfather Oak. Costs us a week. Sabel brought a deer to the cookfire, first time ever.'
      : pl.fl.oakfelled
        ? "The Grandfather Oak's in the woodpile. Burns slow and bright. The crew don't talk about how quiet the woods got."
        : 'Tolliver Crane, foreman. Hearthmoor needs timber, Fellstead needs work, and the forest needs to mind its own business.',
  ines: () =>
    pick([
      'Every glade lines up with the Greenheart. I measured twice. Then I measured again, and it was still true.',
      'Tolliver draws lines on the map and the forest moves them. I just write down where.',
    ]),
  sabel: () =>
    isDone('north4')
      ? 'The old keeper is gone. The barklings lie down where they stand now. I keep waiting for the wood to feel safe.'
      : "Sabel. I walk the Elderwood so it doesn't have to walk to us. Lately it walks anyway.",
  bree: () =>
    pick([
      "Stew's on. It's always on.",
      'If you see Mott, tell him the axe goes on the rack, not in the stew pot.',
    ]),
  mott: () =>
    pick([
      'Swing, chop, stack. Swing, chop, stack.',
      "The stumps sprout overnight. Ines says that's not normal. I say nothing up here is.",
    ]),
  tam: () =>
    pl && pl.fl.vanish && !pl.fl.maren
      ? "She was calling for help! From right down there! Nobody believes me. You believe me, don't you?"
      : isDone('cat')
        ? 'Biscuit says thank you. She bit me, which means she is happy.'
        : "Have you seen Biscuit? She's orange and she bites, but only a little.",
  hollis: () =>
    isDone('journal')
      ? "I keep thinking about that signature. M. Lots of people's names start with M. Lots of them."
      : 'Hollis, bard. Most of the old songs around here are about four monsters and a star. Cheerful stuff.',
  fen: () =>
    'When I was a girl, the Elder already had grey hair. Funny, that. She never seems to get any greyer.',
  ada: () =>
    pick([
      'Turnips will not plant themselves.',
      'Mind the chickens. They bite.',
      'Elder Maren gave my grandmother that same advice. Same words, even.',
    ]),
  jory: () =>
    pick([
      "I'm Brannoc's apprentice. Mostly I sweep.",
      'One day I will go down the barrow stair. Not today. Probably not tomorrow.',
      'Did you know iron sings when it cools? Brannoc says I made that up.',
    ]),
  kessa: () =>
    "Foreman Kessa. This camp used to be forty miners. Now it's me, a kettle and whatever's knocking on the walls.",
  durrik: () =>
    qs.durrik && qs.durrik.st === 'done'
      ? 'Kessa sent the lever. I can feel my toes again. Some of them.'
      : "Is someone there? Thank the stars. My leg's stuck under a crystal. Tell Kessa I'm alive, and to bring a lever.",
  nell: () =>
    "Nell Saltwhistle. My ship sank, my crew drowned and got up again, and now they want my boots. How's your day?",
  aerin: () => 'The wind told me you were coming. It tells me lots of things. Mostly weather.',
  marla: () =>
    pick([
      "Welcome to the Smoldering Kettle. Mind the step, it's older than I am.",
      'Sit, eat, sleep. In that order, ideally.',
      "If you're heading out, take bread. Heroes always forget the bread.",
    ]),
  odda: () =>
    'Odda, keeper of the Lanternhold. Whatever you leave here stays safe, and every hero who lodges with me in this browser can reach it.',
  corin: () =>
    pl.mount
      ? pick([
          'How is the beast treating you? Brush it now and then. It notices.',
          'A good mount is half the journey. The other half is not falling off.',
        ])
      : pl.fl.ponyfriend
        ? "You brought Clover home. I won't forget it. Any mount in my paddock is half price for you."
        : 'Corin, stablemaster. Ponies, striders, and one very opinionated goat.',
  varn: () =>
    isDone('trial')
      ? "Thirty years undefeated, and then you. I'm going to need a new name."
      : lessonNow()
        ? "Ready to lose? Good. That's how you learn."
        : pick([
            "Hask says you're coming along. I'll be the judge of that.",
            'No lesson today, recruit. Go and get some scars first.',
          ]),
  hask: () =>
    pl.tut && pl.tut.done
      ? pick([
          'Still standing, recruit? Good. Come back when you want your habits beaten out of you.',
          'Drill, fight, rest, repeat. That is the whole secret.',
        ])
      : "Recruit! The dummies won't hit back. The things out past the fence will.",
  pip: () =>
    pick([
      "Need a message run? I'm fastest in Hearthmoor. Second fastest. Biscuit is faster.",
      "Did you know there's a door in the Hollow that goes DOWN? Hask says I'm not allowed.",
      'I saw a man with bells on his hat out on the islands once! He sold my uncle a hat that makes you tall.',
    ]),
  bram: () =>
    pick([
      "The wind's good for milling today.",
      'Flour in the morning, ale at night. Simple life. I recommend it.',
      "My father planted those graves' flowers. I keep it up. Somebody should.",
    ]),
  peddler: () =>
    pick([
      "Pim's the name, oddities the game! Everything here does something fun. Nothing here does anything useful. That's the charm!",
      'Ah, a customer! Or a very well-armed browser.',
      'Bought this one off a wizard. Or sold it to one. Hard to remember.',
    ]),
};
function closePanels() {
  if (pl) pl.talk = null;
  E.dlg.hidden = true;
  E.qlog.hidden = true;
  E.prof.hidden = true;
  E.bags.hidden = true;
  $('#msheet').hidden = true;
  for (const k of ['tal', 'ach', 'cur', 'hgr', 'best', 'set', 'lore', 'book', 'tree', 'walk'])
    E[k].hidden = true;
  rebind = null;
  $('#chat').classList.remove('open');
  dlgMode = '';
}
function openTalk(n) {
  if (storyTalk(n) || useTool(n) || mechUse(n) || qkTalk(n) || villageTalk(n) || capTalk(n) || rtTalk(n))
    return; /* the story, land tools, boss mechanics and quest kinds can take a conversation over */
  if (n.node) {
    startGather(n);
    return;
  }
  if (n.k === 'portal') {
    if (!landBuilt(n.to)) {
      err('Not yet');
      log(n.later || 'The way on is not open yet. It belongs to a later act.', 'cb');
      return;
    }
    if (n.need && !pl.fl[n.need]) {
      err('Sealed');
      log(n.lock, 'cb');
      return;
    }
    travel(n.to, n.at);
    return;
  }
  if (n.k === 'well' && qs.ascend && qs.ascend.st === 'active') {
    qev('obj', 'lantern');
    lightLantern();
    return;
  }
  if (n.k === 'well' && !(allDone() && !pl.fl.maren && pl.fl.vanish)) {
    log(
      pl.fl.maren
        ? 'The well water is clear now. You can see all the way to the bottom.'
        : 'The well water is dark and very still.',
      'cb'
    );
    return;
  }
  if (n.k === 'chicken') {
    ft(n, pick(['Bawk.', 'Bawk?', 'BAWK.']), '#fff');
    return;
  }
  if (n.k === 'echo') {
    readEcho(n);
    return;
  }
  if (n.k === 'aspect') {
    takeAspect(n);
    return;
  }
  if (n.k === 'ground') {
    pickUp(n);
    return;
  }
  if (n.k === 'trapped') {
    startRescue(n);
    return;
  }
  if (n.k === 'grave') {
    closePanels();
    pl.talk = n;
    dlgMode = 'page';
    E.dlg.hidden = false;
    E.dlg.innerHTML = `<div class="sh"><h3>Gravestone</h3><button class="x" data-act="close" aria-label="Close">×</button></div><p class="lore">${esc(n.lore)}</p>`;
    return;
  }
  if (n.k === 'mill') {
    log('The windmill creaks round and round. Flour dust drifts on the breeze.', 'cb');
    return;
  }
  if (n.k === 'pony') {
    qev('obj', 'lostpony');
    ft(n, 'Neigh!', '#fff');
    log(
      'Clover nuzzles your hand and follows you a few steps, then trots off toward the stable. Corin will be glad.',
      'say'
    );
    return;
  }
  if (n.k === 'door') {
    if (pl.lvl < LV_CRYPT && !qs.crypt) {
      err('Too dangerous');
      log('Cold air seeps under the crypt door. You should be level 5 or so before you go down there.', 'cb');
      return;
    }
    enterCrypt();
    return;
  }
  if (n.k === 'chest') {
    if (n.opened) {
      log('The chest is empty.', 'cb');
      return;
    }
    const w = MAP.mobs.find(m => m.k === 'warden');
    if (w && !w.dead) {
      err('Locked');
      log('The chest is sealed with a bone lock. The Gravewarden must hold the key.', 'cb');
      return;
    }
    n.opened = 1;
    sfx('coin');
    const g = Math.round(30 + PLV() * 4);
    pl.gold += g;
    log(`You open the Gravewarden's chest and find ${g} gold.`, 'loot');
    give(gear(Math.max(PLV(), 5), 2, pick(['head', 'chest', 'hands', 'legs', 'feet']))); // the Gravewarden's chest: green armour; the first green weapon is Grimmaw's
    give(stack('Greater Healing Draught', 1));
    return;
  }
  if (n.id === 'peddler') pl.fl.metPed = 1;
  if (n.id === 'hask') tut('talk', 'hask');
  if (n.wander && n.k === 'folk') {
    const s = SAY[n.id]();
    ft(n, '...', '#fff');
    log(`<b>${n.n}:</b> ${s}`, 'say');
    return;
  }
  if (n.page) {
    pl.pages.push(n.page);
    pl.pages.sort();
    qtDirty = 1;
    log(`You find a page of the Warden's Journal (${pl.pages.length}/6).`, 'q');
    closePanels();
    pl.talk = n;
    dlgMode = 'page';
    E.dlg.hidden = false;
    E.dlg.innerHTML = `<div class="sh"><h3>Warden's Journal, page ${n.page}</h3><button class="x" data-act="close" aria-label="Close">×</button></div><p class="lore">${esc(PAGES[n.page - 1])}</p><p class="rw">${pl.pages.length} of 6 pages found.</p>`;
    save();
    return;
  }
  if (n.k === 'cat') {
    qev('obj', 'cat');
    log('Biscuit hisses, bites your thumb, then climbs onto your shoulder and starts purring.', 'say');
    return;
  }
  if (n.k === 'beacon') {
    const st = qs.beacon;
    if (st && st.st === 'active' && !st.c[0]) {
      pl.fl.beacon = 1;
      qev('obj', 'beacon');
      burst(n.x, n.y - 70, '#ffe08a', 30, 100);
      log('You pour the oil and light the old beacon. It roars into life.', 'say');
    } else
      log(
        pl.fl.beacon ? 'The beacon burns bright over the water.' : 'An old lighthouse. The lamp is dry.',
        'cb'
      );
    return;
  }
  if (n.k === 'shrine') {
    const st = qs.shrines;
    if (st && st.st === 'active' && !pl.fl[n.id]) {
      pl.fl[n.id] = 1;
      qev('obj', n.id);
      ring(n.x, n.y, 80, '#9fe8ff');
      log(`The ${n.n} stirs. Wind whistles through the stone.`, 'say');
    } else log(pl.fl[n.id] ? 'The shrine hums with wind.' : 'An old shrine, quiet and cold.', 'cb');
    return;
  }
  qev('talk', n.id);
  closePanels();
  pl.talk = n;
  dlgMode = '';
  E.dlg.hidden = false;
  renderDlg();
}
const talkR = n =>
  n.k === 'portal'
    ? 44
    : n.k === 'fish' || n.k === 'dive'
      ? 95
      : n.node ||
          [
            'page',
            'shrine',
            'cat',
            'beacon',
            'echo',
            'aspect',
            'trapped',
            'grave',
            'chest',
            'door',
            'pony',
            'ground',
            'lightwell',
            'spring',
            'crevice',
            'ledge',
            'cache',
            'pz',
            'goal',
            'mech',
            'seal',
            'rift',
            'memory',
          ].includes(n.k)
        ? 60
        : TALK;
function interact(n) {
  if (!n.node && n.k !== 'well' && n.k !== 'chicken') pl.target = n;
  if (n.node) pl.target = n;
  const r = talkR(n);
  if (dist(pl, n) < r) openTalk(n);
  else {
    pl.talkTo = n;
    goTo(n.x, n.y + (n.k === 'portal' || n.node ? 0 : 18));
    pl.approach = false;
  }
}
/* where a waystone can take you: the third entry is the flag that opens it; the acts' hubs open once you have walked there */
/* where a waystone can send you: Mirenhalt's stone (Saga 2) answers only to Hearthmoor, and only Hearthmoor's lists it */
const wayList = () =>
  DEST.filter(([id]) => landBuilt(id)).filter(([id]) =>
    MAP.id === 'capital' ? id === 'over' || id === 'capital' : id !== 'capital' || MAP.id === 'over'
  );
const DEST = [
  ['over', 'Hearthmoor', null],
  ['green', 'Fellstead', 'v:green'],
  ['hills', 'Stonemoot', 'v:hills'],
  ['south', 'Lastwell', 'v:south'],
  ['capital', 'Mirenhalt', 'v:capital'], // Saga 2: only Hearthmoor's stone and Mirenhalt's own list it (wayList)
  ['deep', 'Glimmerdeep', 'grim'],
  ['sea', 'Saltglass Reach', 'vein'],
  ['sky', 'Skyreach Isles', 'gullet'],
  ['cinder', 'Cinderreach', 'maren'],
  ['star', 'The Hollow Star', 'pyrrhax'],
];
/* a quest's level is a recommendation (Sagas): shown in red when it is above you */
const qLvLine = q =>
  `<p class="rw">Recommended level ${q.lvl}${q.lvl > pl.lvl ? ` · <span style="color:#ff8a7a">you are level ${pl.lvl}: ${q.lvl - pl.lvl > 1 ? 'this will be very dangerous' : 'this will be dangerous'}</span>` : ''}</p>`;
const objList = q => `<ul>${q.o.map((o, i) => `<li>${o.l}: ${objVal(q, i)}/${o.n}</li>`).join('')}</ul>`;
const rewardLine = q => {
  if (q.lesson) return `<p class="rw">Reward: ${lessonWhat(q.lesson).join(' and ')}</p>`;
  const r = [`${q.xp} XP`];
  if (q.gold) r.push(`${q.gold} gold`);
  if (q.rr) {
    const it = qRewardItem(q);
    r.push(
      `<b style="color:${rc(it)}">${esc(it.n)}</b> <small>(${RAR[it.r].n.toLowerCase()} ${SLN[it.slot].toLowerCase()}, item level ${lvNew(it.lvl)}: ${statLine(it)})</small>`
    );
  }
  for (const [n, c] of q.give || []) r.push(`${c} × ${n}`);
  if (q.learn) r.push(`learn ${q.learn.map(p => PROFS[p].n).join(' and ')}`);
  return `<p class="rw">Reward: ${r.join(', ')}</p>`;
};
function renderDlg() {
  const n = pl.talk;
  if (!n || dlgMode === 'page' || dlgMode === 'game') return;
  let h = `<div class="sh"><h3>${n.n}</h3><button class="x" data-act="close" aria-label="Close">×</button></div>`;
  if (n.lang)
    h += langSay(n); // Sevari (js/game/lang.js)
  else if (SAY[n.id]) h += `<p class="say">${esc(SAY[n.id]())}</p>`;
  if (n.id === 'hask' && pl.lvl >= 20 && !pl.sub && isDone('trial')) h += pathDlg();
  const mine = QUESTS.filter(q => q.g === n.id),
    handIn = QUESTS.filter(q => qTo(q) === n.id);
  for (const q of handIn) {
    const st = qs[q.id];
    if (st && st.st === 'active' && qComplete(q))
      h += q.choice
        ? choiceCard(q)
        : `<div class="qcard"><b class="cz">${q.name}</b><p class="say lore">${esc(qTx(q, 'done'))}</p>${rewardLine(q)}<button class="btn" data-q="${q.id}" data-act="complete">Complete quest</button></div>`;
  }
  for (const q of mine) {
    if (qAvail(q))
      h += `<div class="qcard"><b class="cz">${q.main ? '' : 'Side quest: '}${q.name}</b>${qLvLine(q)}<p class="say">${esc(qTx(q, 'text'))}</p>${objList(q)}<p class="rw">Where: ${q.where}</p>${rewardLine(q)}<button class="btn" data-q="${q.id}" data-act="accept">Accept quest</button></div>`;
  }
  for (const q of mine) {
    const st = qs[q.id];
    if (st && st.st === 'active' && !(qComplete(q) && qTo(q) !== n.id) && !qComplete(q))
      h += `<div class="qcard"><b class="cz">${q.name}</b>${objList(q)}<p class="rw">${q.where}</p></div>`;
  }

  if (TRAIN[n.id]) {
    const ps = TRAIN[n.id];
    if (ps.some(p => pl.prof[p] == null))
      h += `<div class="row"><button class="btn" data-act="learn">Learn ${ps.map(p => PROFS[p].n).join(' and ')}</button></div>`;
    else
      h += `<p class="rw">${ps.map(p => `${PROFS[p].n} ${pl.prof[p]}/100`).join(' · ')}. Press P to craft.</p>`;
  }
  if (n.id === 'brannoc' && pl.prof.smith != null) {
    h +=
      '<div class="qcard"><b class="cz">Reinforce gear</b><div class="list">' +
      SLOTS.filter(s => pl.eq[s])
        .map(s => {
          const it = pl.eq[s],
            c = reinCost(it),
            full = (it.rein || 0) >= reinMax();
          return `<div class="li"><span><b style="color:${rc(it)}">${esc(dispName(it))}</b><small>${full ? 'Fully reinforced' : `${c.n} ${c.ore} (have ${countItem(c.ore)}) + ${c.g} gold · +12% stats`}</small></span><button class="btn sm" data-rein="${s}" ${full || countItem(c.ore) < c.n || pl.gold < c.g ? 'disabled' : ''}>Reinforce</button></div>`;
        })
        .join('') +
      '</div></div>';
  }
  if (n.id === 'trader') {
    if (pl.stockL !== pl.lvl) {
      pl.stock = [
        gear(PLV(), capR(lootCap() - 1)),
        gear(PLV(), capR(lootCap() - 1)),
        gear(PLV() + 1, lootCap()),
      ];
      pl.stockL = pl.lvl;
    }
    const jv = pl.inv.filter(i => i.t === 'junk').reduce((a, i) => a + i.val * (i.count || 1), 0);
    h +=
      '<div class="qcard"><b class="cz">Supplies</b><div class="list">' +
      SHOP.map(
        ([nm, p]) =>
          `<div class="li"><span><b style="color:${RAR[ITEMS[nm].r].c}">${nm}</b><small>${ITEMS[nm].d}</small></span><button class="btn sm" data-buy="${nm}" ${pl.gold < p ? 'disabled' : ''}>${p} gold</button></div>`
      ).join('') +
      (pt =>
        pt < 3
          ? `<div class="li"><span><b style="color:${pt === 2 ? '#c06cf5' : '#4fe05a'}">${PRICE.packName[pt]}</b><small>Eight more pack slots, for good.${pt === 2 ? ' Requires level 22.' : ''}</small></span><button class="btn sm" data-act="pack" ${pl.gold < PRICE.pack[pt] || (pt === 2 && pl.lvl < 22) ? 'disabled' : ''}>${PRICE.pack[pt]} gold</button></div>`
          : '')(PRICE.packTier(pl.bag)) +
      '</div></div>' +
      '<div class="qcard"><b class="cz">Wares</b><div class="list">' +
      pl.stock
        .map((it, i) =>
          it
            ? `<div class="li"><span><b style="color:${rc(it)}">${esc(it.n)}</b><small>${SLN[it.slot]}, item level ${lvNew(it.lvl)} · ${statLine(it)}${score(it) > score(pl.eq[it.slot]) ? ' · <span class="up">upgrade</span>' : ''}</small></span><button class="btn sm" data-ware="${i}" ${pl.gold < PRICE.ware(it) ? 'disabled' : ''}>${it.val * 4} gold</button></div>`
            : ''
        )
        .join('') +
      '</div><p class="rw">New wares every time you gain a level.</p></div>' +
      `<div class="row"><button class="btn alt" data-act="junk" ${jv ? '' : 'disabled'}>Sell junk${jv ? `, +${jv} gold` : ''}</button><button class="btn alt" data-act="bags">Open pack to sell</button></div><p class="rw">You have ${pl.gold} gold.</p>`;
  }
  if (n.id === 'way')
    h +=
      '<p class="say">The runes warm under your hand. Where to?</p><div class="dest">' +
      wayList()
        .map(([id, nm, need]) => {
          const ok = !need || (need.startsWith('v:') ? pl.visited.includes(id) : pl.fl[need]),
            here = MAP.id === id;
          return `<button class="btn ${here ? 'alt' : ''}" data-go="${id}" ${ok && !here ? '' : 'disabled'}>${nm}${here ? ' (you are here)' : ok ? '' : ' (sealed)'}</button>`;
        })
        .join('') +
      '</div>';
  if (n.id === 'varn' && lessonNow())
    h += `<div class="qcard"><b class="cz">${esc(lessonNow().name)}</b><p class="rw">Varn will beat you; that is the lesson. The spar ends when he has knocked you down to a sixth of your health.</p><div class="row"><button class="btn" data-act="spar">Spar with Varn</button></div></div>`;
  h += extraDlg(n) + qkDlg(n) + lateShop(n) + villageDlg(n) + wfDlg(n) + capDlg(n);
  if (n.id === 'well')
    h +=
      qs.missing && qs.missing.st === 'active'
        ? '<p class="say">A rope hangs down into the dark, knotted to the winch. Fresh scratches run down the stone below the rim. Far down, something is humming.</p><div class="row"><button class="btn" data-act="descend">Climb down after her</button></div>'
        : '<p class="say">The Elder\'s smashed lantern lies in the dust. Deep scratches run over the rim and down into the dark. Captain Ysolde is organising a search.</p>';
  E.dlg.innerHTML = h;
}
E.dlg.addEventListener('click', e => {
  const a = e.target.closest('button');
  if (!a || !pl) return;
  const d = a.dataset;
  if (d.go) {
    if (SG.on) {
      err('Hearthmoor needs you');
      return;
    }
    tpArrive = 1;
    loadTravel(d.go);
    return;
  }
  if (d.x) {
    sysAct(d.x, d);
    return;
  }
  if (d.rein) {
    reinforce(d.rein);
    return;
  }
  if (d.buy) {
    const p = SHOP.find(s => s[0] === d.buy)[1];
    if (pl.gold >= p && give(stack(d.buy), 0, 1)) {
      pl.gold -= p;
      renderDlg();
    }
    return;
  }
  if (d.ware != null) {
    const it = pl.stock[+d.ware];
    if (it && pl.gold >= PRICE.ware(it) && give(it, 0, 1)) {
      pl.gold -= PRICE.ware(it);
      pl.stock[+d.ware] = null;
      renderDlg();
    }
    return;
  }
  const act = d.act,
    q = d.q && qById(d.q);
  if (act === 'close') closePanels();
  else if (act === 'lorebook') openPanel(E.lore, renderLore);
  else if (act === 'accept' && q) {
    accept(q);
    renderDlg();
  } else if (act === 'complete' && q) {
    const need = rewardSlots(q);
    if (freeSlots() < need) {
      err('Make room in your pack');
      log(
        `You need ${need} free pack slot${need > 1 ? 's' : ''} for the reward from <b>${esc(q.name)}</b>. Sell, bank or destroy something first.`,
        'cb'
      );
      return;
    }
    complete(q);
    renderDlg();
  } else if (act === 'learn') {
    for (const p of TRAIN[pl.talk.id]) learn(p);
    renderDlg();
    save();
  } else if (act === 'pack') {
    const pt = PRICE.packTier(pl.bag),
      p = PRICE.pack[pt];
    if (p && pl.gold >= p && !(pt === 2 && pl.lvl < LV_PACK3)) {
      pl.gold -= p;
      pl.bag += 8;
      log(`Your pack now holds ${pl.bag} items.`, 'loot');
      bagDirty = 1;
      renderDlg();
    }
  } else if (act === 'junk') {
    let g = 0;
    pl.inv = pl.inv.filter(i => {
      if (i.t === 'junk') {
        g += i.val * (i.count || 1);
        return false;
      }
      return true;
    });
    pl.gold += g;
    log(`You sell your junk for ${g} gold.`, 'cb');
    bagDirty = 1;
    renderDlg();
  } else if (act === 'bags') toggleBags(true);
  else if (act === 'spar') startSpar();
  else if (act === 'descend') {
    pl.fl.reveal = 1;
    closePanels();
    log('You take hold of the rope and climb down into the dark.', 'yell');
    travel('descent');
  }
});
