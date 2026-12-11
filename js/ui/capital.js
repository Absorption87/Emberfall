/* ---------- Saga 2's prologue in conversation: the caravan's people, Mirenhalt's, the plan of the city ---------- */
/* What the hero's own tongue speakers say (SAY); Sevari speakers' words are js/game/lang.js. capTalk runs first in
   openTalk (a Sevari line is heard, Teodor is met); capDlg adds the buttons: ride with the caravan, question Hesk,
   ride on to Mirenhalt, and the city plan by the yard's waystone. */
const cvAfter = () => pl && pl.fl.cvAmbush;
Object.assign(SAY, {
  cv_wenna: () =>
    qs.cv_road && qs.cv_road.st === 'active'
      ? "Wagons are loaded and the ponies are fed. We go when you say. It's a week to Mirenhalt, the last two days through the fen."
      : "Six wagons, a week of road, and a box the Assayer won't let out of his sight. Mirenhalt's a long way, and the Fen Road's got teeth this winter.",
  cv_wagon1: () =>
    "Bales of Hearthmoor wool and crates of Brannoc's ironwork, sheeted against the weather. Someone has chalked 'MIRENHALT' on the tailboard.",
  cv_wagon2: () =>
    'Sacks of oats and sides of salt pork for a week on the road, and a dog asleep under the tailboard.',
  cv_wagon3: () =>
    'Barrels of Wren\'s cordials and crates of lamp glass, packed in straw. "FRAGILE", in three different hands.',
  cv_wagon4: () =>
    "An iron-bound strongbox under the Crown Assay's red seal, chained to the bed. Something inside it hums, very faintly, if you put your ear to it.",
  cv_wagon5: () => 'Bedrolls, tent poles, spare wheels, and a guard asleep on top of all of it.',
  cv_wagon6: () =>
    "Wenna's own wagon: a ledger, a lantern, a strongbox of her own, and a pony harness hung up to dry. The ponies are hobbled out in the meadow.",
  cv_fire: () =>
    'A pot of something with barley in it, and four mugs warming on the stones. The caravan circles its wagons every night, even inside a walled village.',
  r_wenna: () =>
    pl.fl.cvAsked
      ? 'Bind him tight; the Market Guard can have him. Say the word and we roll. Mirenhalt by dark.'
      : pl.fl.cvHesk
        ? "He's yours. Ask him who sent him, and why. Then we go."
        : cvAfter()
          ? 'Count the wagons. Six. Good.'
          : "Tree across the causeway, and it didn't fall on its own. Doran's having a look. Stretch your legs, but stay near the wagons.",
  r_venn: () =>
    cvAfter()
      ? pl.fl.cvLost
        ? 'They got some of it. I shall have to write a report. I hate writing reports about things I failed to stop.'
        : 'Not a shard missing. Not one. I may write you into my report. Favourably, even.'
      : "Assayer Odo Venn, the Crown Assay. That box holds shards of the star-glass from your crater: catalogued, weighed and sealed. I am to put them into the Assay's hands myself. I do not enjoy travel.",
  r_doran: () =>
    cvAfter()
      ? 'Good work back there. I mostly guard wagons from the weather.'
      : "Doran. I guard wagons, mostly from the weather. Don't like that tree.",
  r_ilse: () =>
    cvAfter()
      ? 'I counted nine crossbows in those reeds. Nobody hires nine crossbows for wool.'
      : "Ilse. If you hear the reeds move and there's no wind, shout.",
  r_teodor: () =>
    cvAfter()
      ? lang().s.includes('sevblade:0')
        ? 'Where was I? Guarding the rear, of course. Someone had to. ...What did the Sevari say, as he died? He cursed you, and your mother. Sevari sellswords are not poets.'
        : 'Where was I? Guarding the rear, of course. Someone had to.'
      : 'Teodor Quist, interpreter. Sevari, Ostric, a little of the hill tongue. Mirenhalt is a city of many tongues, and I speak most of them, for a fee.',
  r_hesk: () =>
    pl.fl.cvAsked
      ? "That's all I know. Cretch doesn't pay us to know things."
      : "Ask, then. I'll tell you what I know. It isn't much.",
  c_wenna: () =>
    isDone('cv_road')
      ? "I'll winter here in the yard and go back to Hearthmoor with the thaw. You've got the waystone, mind; you can go home any time you like."
      : "That's Mirenhalt. Bigger than you thought? You've only seen the gate.",
  c_venn: () =>
    "The Assay is in the Old Town, behind the Crown Gate. My writ gets me through it. It doesn't get a box through it. That's bureaucracy, hero. It's what keeps the world from ending, slowly.",
  c_kell: () =>
    'Sergeant Kell, Market Guard. Welcome to Mirenhalt. Keep your blade sheathed inside the walls; the Guard keeps the peace here, and we are not gentle about it.',
  c_brecht: () =>
    "The Fen Road's toll is paid on the way in, not on the way out. It's a week of frozen fen back to Hearthmoor. Take the waystone in the yard, outlander. It's quicker, and nobody's been robbed by one yet.",
  c_ingrit: () =>
    'Captain Ingrit Hale, the Market Guard. From the Fenwall to the water, the peace is mine to keep. Past the inner gates it belongs to the Watch, or the Crown, or nobody.' +
    (pl.fl.cvHesk
      ? ' Your friend Hesk is in irons by the door. Cretch will have a lawyer here by noon. He always does.'
      : ''),
  c_hesk: () => "Cretch'll have me out by the thaw. You'll see. And when he does, he'll want to meet you.",
  c_saskia: () =>
    "Weighmaster Saskia Dorn. Every barrel, bale and bar sold in the Tollmarket goes on my scales first, and the Crown takes its tenth. Honest weight, hero. It's rarer than you'd think.",
  c_tinne: () =>
    'Draughts, candles, lamp oil, rope. Everything a body needs to get through a Mirenhalt winter, except a warm bed.',
  c_teodor: () =>
    "Teodor Quist, at your service, when I'm about. Sevari, Ostric, the hill tongue, for a small consideration. Mostly accurately.",
  c_cit1: () => 'Mind the ice on the Heron Bridge. Three people went into the canal last week. Two came out.',
  c_cit2: () => "Cabbages are dear and eels are cheap. That's Mirenhalt every winter.",
  c_guard1: () =>
    "Move along, citizen. ...Oh, you're the one who came in with Tallow's wagons. Move along anyway.",
  c_anneke: () =>
    "The Crown Gate's shut to anyone without a writ from the Toll Court. That's the Old Town behind me, and Crown Hill above it. You'll get there. Probably not today.",
  c_joost: () =>
    "Canal Gate's shut. The Canal Quarter's behind it, and the Weavers' Rows past that. You want in, you want a writ. You want a writ, you want the Toll Court. You want the Toll Court? Good luck.",
  c_maartje: () =>
    'The Eastbank Bridge is barred. Over it are the Shipyards and the Sevari Quarter, and past them the river and Sevar itself. Nobody crosses without a writ and a reason. Usually two reasons.',
  c_fenna: () =>
    'Harbourmaster Fenna Groot. Every hull in this harbour is mine until it pays its dues. The ice is coming in early this year. So are the Sevari ships. Funny, that.',
  c_wout: () =>
    "The Salt Heron. Best eel pie on the quay, and the only fire in the port that doesn't smoke. Come in out of the sleet some time.",
  c_griet: () =>
    'Eels! Smoked, stewed, jellied and pied! Nothing goes into a Mirenhalt belly faster than an eel.',
  c_dock1: () =>
    "Sevari ship in on the morning tide, another tonight. They're shipping more than silk, if you ask me. Nobody asks me.",
  c_porter: () =>
    'Bales to the Kontor, bales from the Kontor. The Sevari pay well and on time. More than I can say for the Crown.',
  c_plan: () =>
    'A painted plan of the city, behind glass gone cloudy with frost. Someone has scratched a little star on the Market Gate.',
});
/* openTalk asks here first: Sevari speakers say something (and teach a word); Teodor is met; never takes over */
function capTalk(n) {
  if (n.lang && SEV_LINES[n.id]) {
    langTalk(n);
    if (n.wander) {
      ft(n, '...', '#fff');
      log(`<b>${esc(n.n)}:</b> ${sevRender(SEV_LINES[n.id][n.li].t)}`, 'say');
      return true;
    }
    return false;
  }
  if (n.id === 'c_teodor' && !pl.fl.teodorMet) {
    pl.fl.teodorMet = 1;
    log(
      "Teodor falls in beside you. While he's about, he'll walk with you and put Sevari into words you know. Some of them, anyway.",
      'q'
    );
  }
  /* Teodor's word on the sellsword's last words: he has now told you what they meant */
  if (n.id === 'r_teodor' && cvAfter() && lang().s.includes('sevblade:0') && !lang().h.includes('sevblade:0'))
    lang().h.push('sevblade:0');
  return false;
}
/* buttons and pictures in a conversation */
function capDlg(n) {
  if (!pl) return '';
  if (n.id === 'cv_wenna' && qs.cv_road && qs.cv_road.st === 'active' && !pl.fl.cvArrive)
    return '<div class="row"><button class="btn" data-x="cvRide">Ride with the caravan to Mirenhalt</button></div><p class="rw">A week on the road. There is no coming back until you reach the city.</p>';
  if (n.id === 'r_hesk' && pl.fl.cvHesk && !pl.fl.cvAsked)
    return `<div class="row">${CV_ASK.filter(a => !pl.fl['cvQ' + a[0]])
      .map(a => `<button class="btn" data-x="cvAsk" data-q="${a[0]}">${a[1]}</button>`)
      .join('')}</div>`;
  if (n.id === 'r_wenna' && pl.fl.cvAsked && !pl.fl.cvArrive)
    return '<div class="row"><button class="btn" data-x="cvOn">Ride on to Mirenhalt</button></div>';
  if (n.id === 'c_plan') return capPlan();
  return '';
}
/* the plan of Mirenhalt: nine districts, one of them open, and Hearthmoor's village drawn to the same scale */
function capPlan() {
  const D = [
    ['The Market Gate', '60,130 150,130 150,178 60,178', 1, 105, 156],
    ['The Old Town', '60,62 150,62 150,128 60,128', 0, 105, 98],
    ['Crown Hill', '84,20 156,20 148,60 92,60', 0, 120, 42],
    ['The Canal Quarter', '152,62 205,62 205,128 152,128', 0, 178, 98],
    ["The Weavers' Rows", '158,20 230,20 230,60 152,60', 0, 192, 42],
    ['The Fenward', '22,40 58,40 58,178 22,178', 0, 40, 110],
    ['The Shipyards', '152,130 205,130 205,178 152,178', 0, 178, 156],
    ['The Sevari Quarter', '207,92 247,92 247,178 207,178', 0, 227, 138],
    ['The Saltings', '207,20 247,20 247,90 207,90', 0, 227, 58],
  ];
  const label = (t, x, y, on) =>
    t
      .split(' ')
      .reduce(
        (a, w) =>
          a.length && (a[a.length - 1] + ' ' + w).length < 11
            ? ((a[a.length - 1] += ' ' + w), a)
            : (a.push(w), a),
        []
      )
      .map(
        (l, i, A) =>
          `<text x="${x}" y="${y + (i - (A.length - 1) / 2) * 9}" text-anchor="middle" font-size="7.5" fill="${on ? '#2a1a08' : '#e8e0d0'}" font-family="Georgia,serif">${l}</text>`
      )
      .join('');
  const svg =
    `<svg viewBox="0 0 400 230" style="width:100%;background:#d8ccb0;border-radius:6px" role="img" aria-label="A plan of Mirenhalt's nine districts; only the Market Gate is open">` +
    '<rect x="0" y="186" width="400" height="44" fill="#6a8090"/><text x="140" y="212" font-size="9" fill="#e8f0f4" font-family="Georgia,serif" text-anchor="middle">THE COLD SEA</text>' +
    '<rect x="250" y="0" width="26" height="230" fill="#6a8090"/><text x="263" y="110" font-size="8" fill="#e8f0f4" font-family="Georgia,serif" transform="rotate(90 263 110)" text-anchor="middle">THE OSTRA</text>' +
    '<rect x="276" y="0" width="44" height="186" fill="#b8b090"/><text x="298" y="96" font-size="9" fill="#4a3a2a" font-family="Georgia,serif" text-anchor="middle">SEVAR</text>' +
    '<polygon points="18,36 82,16 234,16 250,30 250,182 18,182" fill="none" stroke="#5a4a3a" stroke-width="3"/>' +
    D.map(
      ([n, p, on, x, y]) =>
        `<polygon points="${p}" fill="${on ? '#e8c050' : '#7a7468'}" stroke="#4a3a2a" stroke-width="1" ${on ? '' : 'fill-opacity=".85"'}/>` +
        label(n, x, y, on)
    ).join('') +
    '<text x="72" y="176" font-size="10" fill="#8a2a2a">&#9733;</text><text x="80" y="176" font-size="6.5" fill="#4a2a1a" font-family="Georgia,serif">you are here</text>' +
    /* Hearthmoor's village, a tenth of the city's ground, at the same scale */
    '<rect x="335" y="40" width="49" height="74" fill="#a8c080" stroke="#4a3a2a"/><text x="360" y="128" font-size="7" fill="#4a3a2a" font-family="Georgia,serif" text-anchor="middle">Hearthmoor,</text><text x="360" y="137" font-size="7" fill="#4a3a2a" font-family="Georgia,serif" text-anchor="middle">to the same scale</text>' +
    '</svg>';
  return `<div class="qcard">${svg}<p class="rw">Nine districts, each behind its own wall. Outlanders keep to the Market Gate until the Toll Court grants them a writ; the gold district is open to you.</p></div>`;
}
