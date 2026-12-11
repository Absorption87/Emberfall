/* ---------- Saga 2's prologue: the caravan to Mirenhalt, the city's Market Gate, and the Sevari tongue ---------- */
/* Mirenhalt is the Crown's city, where the River Ostra meets the Cold Sea: a week's ride north-east of Hearthmoor,
   past the Greenmarch, where the land runs down into frozen fen. Across the river is Sevar, whose people speak
   Sevari, which the hero does not. The city is far bigger than anything in Saga 1; only its Market Gate district,
   between the gate and the port, is open for now (data/lands/capital.js). The ride there is an interlude on the Fen
   Road (data/lands/road.js; js/game/caravan.js), where Cretch the Eelmonger's cutters ambush the caravan for the
   star-glass in the Crown Assayer's strongbox. What the glass really is, and why Sevar wants it, is for later.

   Names in this file and the lands are proposals: Mirenhalt, the Ostra, Sevar and Sevari, Cretch, and the people. */

/* ----- the ambush's creatures (written for Sagas: levels as nl). They only ever come with the ambush, so like a
   boss's helpers they take no Sagas multiplier (scaleMob): their base numbers already carry it. home: the
   bestiary's chapter. ----- */
Object.assign(MT, {
  eelknife: { n: 'Eel-Cutter', nl: [20, 20], hp: [150, 46], dm: [6.5, 3.4], sp: 100, sz: 11, sw: 1.8, s: 1, ag: 600, home: 'road' },
  fenbolt: { n: 'Fen Crossbow', nl: [20, 20], hp: [110, 38], dm: [5.5, 3], sp: 90, sz: 11, sw: 2.4, s: 1, ag: 600, rng: 210, pc: '#d8c49a', ai: 'kite', home: 'road' },
  snatcher: { n: 'Box Snatcher', nl: [20, 20], hp: [100, 34], dm: [4, 2.2], sp: 118, sz: 10, sw: 1.7, s: 1, ag: 600, home: 'road' },
  sevblade: { n: 'Sevari Sellsword', nl: [20, 20], hp: [170, 52], dm: [7, 3.6], sp: 104, sz: 12, sw: 1.9, s: 1.05, ag: 600, ai: 'leap', home: 'road' },
  hesk: { n: "Hesk, Cretch's Hook", nl: [20, 20], hp: [900, 140], dm: [11, 5], sp: 100, sz: 14, sw: 2.1, s: 1.3, ag: 600, ai: 'stomp', duel: 1, home: 'road' },
});
Object.assign(BLORE, {
  eelknife: 'Dock knives from Mirenhalt, paid by the job. The eel tattooed on the wrist says whose job it is.',
  fenbolt: 'Fen-folk crossbows, cheap and slow and very good at waiting in reeds.',
  snatcher: "Light, quick and not paid to fight. A snatcher's whole job is the box, and the run afterwards.",
  sevblade: 'Sellswords from across the Ostra. Nobody on the Fen Road could say who was paying this one, or in which tongue.',
  hesk: "Cretch's Hook: the man the Eelmonger sends when a job matters. He would rather yield than drown for it.",
});

/* ----- Sevari: what Sevari speakers say, in the hero's own tongue. The hero sees it in Sevari (js/game/lang.js)
   until they have learned its words, one word for each new thing a Sevari speaker says to them. tr is what Teodor
   the interpreter says it means, where he does not tell the truth; without tr he translates honestly. ----- */
const SEV_LINES = {
  c_aurelle: [
    { t: 'Welcome to the house of Sevar. Here we buy and sell, and we do not ask questions.' },
    { t: 'The glass from the south is not for sale in this city. Not yet.', tr: 'She says the Kontor is closed to new buyers this season.' },
    { t: 'Your interpreter owes money to the Eelmonger. Ask him how much.', tr: 'She asks if you have come far, and wishes you a warm bed.' },
    { t: 'The river is cold, but the people on the other bank are colder. Be careful who you trust.' },
  ],
  c_selo: [
    { t: 'Pepper, salt and saffron! Good prices for good friends.' },
    { t: 'You are new. New people pay double. That is the rule of the market.', tr: 'He says for you, a special price. Very low.' },
    { t: 'The guards take one coin from every stall. The Eelmonger takes two.', tr: 'He says the guards keep the market safe.' },
    { t: 'My mother was born across the river. My children were born here. We are both, and we are neither.' },
  ],
  c_mira: [
    { t: 'Silk from the south of Sevar, warm as a summer night.' },
    { t: 'Do not buy glass from the man with the eel on his ring. His glass is stolen.', tr: 'She says the glass sellers here are all honest people.' },
    { t: 'When the wind comes over the river, the star glass sings. Do you hear it?', tr: 'She says it will snow tonight.' },
    { t: 'Good silk is like a good friend. It is warm, and it does not lie to you.' },
  ],
  c_ravio: [
    { t: 'The sea gives fish and takes men. It has always been so.' },
    { t: 'I saw a boat go out at night with no lights. It went across the river.', tr: 'He says the fishing has been poor this winter.' },
    { t: 'Long ago a star fell in the north of Sevar too. My mother told me. The old ones do not speak of it.', tr: 'He tells an old story about the sea. Nothing important.' },
    { t: 'Mend your nets before the storm, not after.' },
  ],
  c_lusse: [
    { t: 'My ship is the Swift Heron. She is fast, and she is mine.' },
    { t: 'The Crown and Sevar both want the same thing. When two dogs want one bone, a third dog eats it.', tr: 'She says trade between the two banks is good this year.' },
    { t: 'I carry silk to the city and glass back to Sevar. Who pays for the glass? Ask the ambassador.', tr: 'She carries silk and fish. An honest trade.' },
    { t: 'Come back when you speak our tongue, and I will tell you a better story.' },
  ],
  c_kiro: [
    { t: 'A coin for a message! Fast as a fish!' },
    { t: 'The tall man with the eel ring gives good coin. I do not ask why.', tr: 'He says he runs messages for the merchants.' },
    { t: 'Teodor! Teodor owes me three coins!', tr: 'He says hello.' },
  ],
  /* the Sevari sellsword's last words on the Fen Road; Teodor tells you afterwards what they meant */
  sevblade: [{ t: 'The Eelmonger pays for the glass. Teodor, your share is waiting.', tr: 'He cursed you, and your mother. Sevari sellswords are not poets.' }],
};
/* hand-made Sevari words; every other word is made from its English by lang.js, the same way every time */
const SEV_LEX = {
  the: 'na', a: 'e', an: 'e', and: 'sa', of: 'di', to: 've', is: 'es', are: 'ese', not: 'nai', no: 'nai', yes: 'ai',
  you: 'tu', your: 'tuo', i: 'mi', my: 'mio', me: 'mi', we: 'nos', he: 'il', she: 'ela', his: 'ilo', her: 'elo', it: 'lo',
  in: 'en', on: 'sur', for: 'pe', with: 'cun', but: 'ma', who: 'ki', how: 'kome', what: 'ke', do: 'fa', at: 'ad',
  welcome: 'selavi', friend: 'amaro', glass: 'vitresh', star: 'astrel', river: 'ostrai', sea: 'mara', coin: 'solin',
  fish: 'peshka', ship: 'navel', night: 'notte', cold: 'frisa', warm: 'calde', silk: 'seyra', salt: 'salve', mother: 'mairen',
  house: 'casa', money: 'dinar', city: 'vila', trust: 'fidra', lie: 'mensa', sing: 'canta', sings: 'canta', wind: 'vento',
};
/* names kept as they are, in any tongue */
const SEV_KEEP = ['sevar', 'teodor', 'eelmonger', 'crown', 'kontor', 'swift', 'heron', 'ostra', 'mirenhalt'];

/* ----- the prologue's quests: Saga 2 is not built, but its prologue is (pro: qBuilt in data/acts.js lets them
   through). Levels stay at Saga 1's top (20) until Saga 2's own acts exist. ----- */
QUESTS.push(
  {
    id: 'cv_road', g: 'cv_wenna', ti: 'c_wenna', pro: 1, act: 5, main: 1, nl: 20, req: ['missing'],
    ch: ['Saga 2', 'The Capital Road'], name: 'The Capital Road',
    o: [
      { t: 'obj', o: 'ambush', n: 1, l: 'The ambush on the Fen Road beaten off' },
      { t: 'obj', o: 'arrive', n: 1, l: 'Ride into Mirenhalt' },
    ],
    where: "with the caravan, camped south of Hearthmoor's Training Yard", xp: 12000, gold: 300, rr: 4, rs: 'feet',
    text: "Wenna Tallow, caravan master. I'm taking six wagons to Mirenhalt, the Crown's city on the coast, and one of them carries a box the Crown's Assayer won't let out of his sight. Glass from your crater, he says. The Fen Road's been bad this winter. I'd sleep better with you riding along, and the city could use a look at you.",
    done: "That's Mirenhalt. Bigger than you thought? It's bigger than that. You've only seen the gate. Welcome to the Crown's city, hero, and thank you. Six wagons in, six wagons out. That doesn't happen on the Fen Road much any more.",
  },
  {
    id: 'cv_box', g: 'c_venn', ti: 'c_ingrit', pro: 1, act: 5, main: 1, nl: 20, req: ['cv_road'], name: 'Under Lock and Key',
    o: [{ t: 'talk', npc: 'c_ingrit', n: 1, l: 'Ask Captain Ingrit Hale to hold the strongbox' }],
    where: 'the Market Guard house, north of the caravan yard', xp: 6000, gold: 120,
    text: "The Assay's in the Old Town, and the Old Town's behind the Crown Gate, and the Crown Gate is shut to anyone without a writ. Mine is for me, not for a box. Until the Assay sends for it, the strongbox goes to the Market Guard. Captain Hale keeps the strongroom. Tell her it's the glass from Hearthmoor. She'll know.",
    done: "The glass from Hearthmoor. Yes, I know about it. Half the port knows about it, which is the problem. It'll sit in my strongroom with two of my people on the door, and if anyone comes asking for it, they'll ask me first. Welcome to the Market Gate. Keep your purse close and your temper closer.",
  },
  {
    id: 'cv_feet', g: 'c_ingrit', pro: 1, act: 5, nl: 20, req: ['cv_box'], name: 'Find Your Feet',
    o: [
      { t: 'explore', map: 'capital', x: 1140, y: 900, r: 120, n: 1, l: 'The Heron Column, in the Tollmarket' },
      { t: 'explore', map: 'capital', x: 820, y: 620, r: 120, n: 1, l: 'The Weigh House' },
      { t: 'explore', map: 'capital', x: 1300, y: 1420, r: 140, n: 1, l: 'The Harbourmaster, on the quay' },
      { t: 'explore', map: 'capital', x: 2350, y: 960, r: 130, n: 1, l: 'The Sevari Kontor, over the Heron Bridge' },
      { t: 'explore', map: 'capital', x: 1140, y: 480, r: 120, n: 1, l: 'The Crown Gate' },
    ],
    where: 'the Market Gate district: the market, the port and the Eastbank', xp: 8000, gold: 150, rr: 4, rs: 'hands',
    text: "Everyone who comes through the Market Gate gets lost by noon. Let's not have you be everyone. Walk it: the Heron Column in the middle of the market, the Weigh House, the Harbourmaster on the quay, the Sevari Kontor over the Heron Bridge, and the Crown Gate, so you know what a closed door in this city looks like. The Market Guard keeps the peace from the gate to the water. Past the inner gates, it's someone else's problem.",
    done: "Good. Now you know more of Mirenhalt than most of the Crown's own clerks do. The rest of the city's behind gates that need a writ, and writs are the Toll Court's business. Earn some trust here first. This district has plenty of trouble to go round.",
  },
  {
    id: 'cv_words', g: 'c_teodor', pro: 1, act: 5, nl: 20, req: ['cv_road'], name: 'A Few Words of Sevari',
    o: [{ t: 'obj', o: 'word', n: 5, l: 'Sevari words learned' }],
    where: 'the Sevari speakers of the market, the port and the Kontor', xp: 6000, gold: 100,
    text: "Half this market speaks Sevari and the other half pretends not to. I'll translate when I'm about, for a small consideration, but a hero should have a few words of their own. Talk to the Sevari. Every new thing one of them says to you, you'll catch a word of it. Slowly, mind. It's a hard tongue.",
    done: "Five words! At this rate you'll be haggling with Selo by spring and putting me out of work. ...That was a joke. Mostly.",
  }
);
