/* ---------- What hirelings say (js/game/hirelings.js speaks it in a bubble and the chat log), their personal
   quests from Rook (given after 40 kills shared with you), the foe each quest leads to, and the heirloom it earns. ---------- */
const HTALK = {
  sword: {
    land: {
      over: "Home. Or the nearest thing I've had to one in twenty years.",
      crypt: "Crypts. Low ceilings, no room to swing. I hate crypts.",
      deep: 'Mind the timbers. Mines fall down. That is what mines do.',
      sea: "Salt air. Ruins a good blade in a week. Keep yours oiled.",
      sky: "I'm not looking down. You can't make me look down.",
      sanc: 'Feels like walking into a forge. Stay behind me.',
      cinder: 'Heat like this, you fight short and you drink often.',
      star: "Twenty years a soldier and I've never fought on a star. First time for everything.",
      tavern: "Rook's still cheating at cards, then. Good to know some things don't change.",
      home: "Nice place. You'll want a stronger door.",
    },
    boss: ["That one's mine. Keep its eyes on me.", 'Big. Ugly. Bleeds like anything else.', "Shields up. Here it comes."],
    low: ['Get behind me. Now.', "You're bleeding all over my good boots.", "Back off and breathe. I've got this."],
    lvl: ["Still learning, at my age.", 'Huh. Felt that one.', "Don't tell Rook. He'll raise my rates."],
    idle: [
      'The Red Company used to sing on long marches. Badly.',
      "You fight like you've got somewhere to be.",
      "Sharpen when you can, eat when you can, sleep when you can't do either.",
      "Rook says I'm the best he's got. Rook says that to everyone.",
    ],
    down: 'Just... a scratch...',
    up: "Right. Where were we?",
    ask: 'Got a minute, after all this? Ask Rook about the Red Company. I owe them something.',
  },
  archer: {
    land: {
      over: "Thornwood! I took a stag here from four hundred paces. Ask anyone. Well, ask me.",
      crypt: 'Nothing to aim at in here but bones and bad smells.',
      deep: "Can't see my own arrows in this dark. Can't see the misses either, so that's something.",
      sea: 'Gulls. Easy targets. I would never. Probably.',
      sky: 'Finally, some range!',
      sanc: "Hot. Bowstrings don't like hot.",
      cinder: "If my fletching catches fire, that's on you.",
      star: 'Do you think you could shoot a star from here? I think I could.',
      tavern: "Finn's darts? I'll take his money later.",
      home: 'Bit quiet, isn’t it? Needs a target on the wall.',
    },
    boss: ['Ooh, that one’s big. Easier to hit.', 'Watch this.', "I'll put one right between its... wherever its eyes are."],
    low: ['Pull back! I’ll cover you!', 'Don’t die, I haven’t been paid yet!', 'Move, move, I can’t shoot through you!'],
    lvl: ['Did you see that? Tell me you saw that.', 'Getting good. Better than good.', 'Another notch on the bow.'],
    idle: [
      "My father said I'd never make a living with a bow. Here I am, making a living.",
      'Wind’s from the west. Not that you asked.',
      'Bet you a silver I can hit that crow. ...Fine, I won’t.',
      'The trick is to breathe out. Everyone breathes in. Breathe out.',
    ],
    down: "Ow. Ow. That's going to bruise.",
    up: "I'm fine! Totally fine. Did anyone see that?",
    ask: "Hey. When there's time, ask Rook about Old Squall. I've got a story that needs an ending.",
  },
  mage: {
    land: {
      over: "Lovely soil in Thornwood. You could grow anything. Even manners.",
      crypt: 'Dry rot, damp rot and grave-moss. Three kinds of rot! How exciting.',
      deep: 'Glowcaps. Do not lick the glowcaps. I speak from experience.',
      sea: 'Samphire and sea-lavender. The sea is just a very wet garden.',
      sky: 'The air is thin up here. So is my patience with heights.',
      sanc: 'Something in here is very angry. I do recommend we leave it that way.',
      cinder: 'Nothing grows here. Nothing. It makes my teeth itch.',
      star: 'Oh, it hums. Can you hear it hum? Lovely.',
      tavern: "Gus waters the ale. I've told him the herbs won't help.",
      home: 'You need more plants in here, dear. Plants make a house think it’s a home.',
    },
    boss: ['Oh my. That will want some burning.', 'Stand back, dear, this gets messy.', "I haven't had to do this since the badger incident."],
    low: ['Sit down before you fall down!', 'That colour is not a healthy colour on you.', 'Do try not to die, dear, I’ve only just learned your name.'],
    lvl: ['Oh! A new trick. I wondered where that was.', 'Old dog, new spells.', 'My teacher would be so annoyed.'],
    idle: [
      'Nettles make a fine soup, if you can catch them.',
      "My teacher planted a hedge in Thornwood, round and round, like a ring. I haven't been back in years.",
      'If it rains on Saint Bramble’s Day, it rains for a fortnight. Or it doesn’t.',
      "I've misplaced my good hat again. I'm sure it'll turn up on my head.",
    ],
    down: 'Oh, bother.',
    up: 'Where was I? Oh yes. Fire.',
    ask: "Dear, when you’re passing the tavern, ask Rook about my teacher’s hedge. Something’s wrong with it. I can feel it in my knees.",
  },
  medic: {
    land: {
      over: "Hearthmoor. Clean water, clean bandages, clean hands. Lovely.",
      crypt: "Don't touch anything. I mean it.",
      deep: 'My brother worked these mines. He came home coughing every night.',
      sea: 'Salt water is good for cuts. Not for drowning. Mind the edge.',
      sky: 'If you fall off, I cannot help you. Please do not fall off.',
      sanc: 'Burns. So many burns waiting to happen. Stay close.',
      cinder: 'Drink something. Now. I don’t care if you aren’t thirsty.',
      star: 'Strange place. Stranger wounds, I expect.',
      tavern: "Gus's stew could cure the plague. Or cause it.",
      home: "Somewhere to rest properly. Use the bed, it's not for show.",
    },
    boss: ['Big one. Stay where I can reach you.', "Don't be a hero. Well. Don't be a dead hero.", 'Here we go. Bandages ready.'],
    low: ['Hold still! Hold still!', "I've got you. Breathe.", 'Not on my watch you don’t.'],
    lvl: ['Steadier hands every day.', "The Sisters would be proud. Or at least less disappointed.", 'Learned something. Hope I don’t need it.'],
    idle: [
      'Wash your hands before you eat. Yes, even out here.',
      "My brother Tam used to sing in the mines. You could hear him three shafts down.",
      'Most wounds want three things: clean, closed and left alone.',
      "You're carrying your weight on your left side. Old injury?",
    ],
    down: "Medic... down... how embarrassing.",
    up: "Physician, heal thyself. Done. Moving on.",
    ask: "When you can, ask Rook about my brother's infirmary in the Glimmerdeep. I need to see it. I need to know.",
  },
};
/* personal quests: where the story leads (a landmark of js/world/flavour.js) and who waits there */
const HQ = {
  sword: { map: 'over', lm: 'chapel', foe: 'hq_rask', need: 40 },
  archer: { map: 'sky', lm: 'observ', foe: 'hq_squall', need: 40 },
  mage: { map: 'over', lm: 'fairy', foe: 'hq_briar', need: 40 },
  medic: { map: 'deep', lm: 'collapse', foe: 'hq_matriarch', need: 40 },
};
/* the three Saga 1 foes come at the hero's level, one above (match: hp and damage at level L are a + b * L, in line
   with Saga 1's named rares: js/game/difficulty.js); Old Squall stays a Skyreach foe for Saga 2 */
Object.assign(MT, {
  hq_rask: { n: 'Rask the Turncoat', lv: [22, 22], hp: [2400, 0], dm: [46, 0], sp: 100, sz: 13, sw: 1.8, s: 1.35, ag: 220, rare: 1, spr: 'bandit', match: [1000, 105, 30, 3.3], once: 1 },
  hq_squall: { n: 'Old Squall', lv: [22, 22], hp: [2200, 0], dm: [44, 0], sp: 125, sz: 13, sw: 1.7, s: 1.4, ag: 240, rare: 1, spr: 'harpy', ai: 'dive', once: 1 },
  hq_briar: { n: 'The Blighted Briar Queen', lv: [22, 22], hp: [2200, 0], dm: [42, 0], sp: 100, sz: 12, sw: 2.2, s: 1.5, ag: 220, rare: 1, spr: 'briar', rng: 180, pc: '#9ae07a', ai: 'kite', match: [900, 100, 28, 3.1], once: 1 },
  hq_matriarch: { n: 'The Rockmaw Matriarch', lv: [22, 22], hp: [2600, 0], dm: [48, 0], sp: 85, sz: 17, sw: 2.2, s: 1.5, ag: 200, rare: 1, spr: 'burrower', match: [1100, 110, 32, 3.4], once: 1 },
});
Object.assign(BLORE, {
  hq_rask: 'He sold the Red Company out for a purse and a promise. The purse was real.',
  hq_squall: 'The harpy that took Wil’s first arrow and flew off with it. She has been telling the story ever since.',
  hq_briar: 'Ottoline’s teacher planted a ring of hedge to keep the wood kind. Something blighted it, and it woke angry.',
  hq_matriarch: 'She dug the collapse that sealed the miners’ infirmary, and she has guarded it ever since.',
});
Object.assign(BWHERE, {
  hq_rask: 'The burnt chapel, Ashen Hollow',
  hq_squall: 'The old observatory, Skyreach',
  hq_briar: 'The fairy ring, Thornwood',
  hq_matriarch: 'A collapsed shaft, Glimmerdeep',
});
QUESTS.push(
  {
    id: 'hq_sword', g: 'rook', lvl: 1, flag: 'hq_sword', name: 'The Last of the Red Company',
    o: [{ t: 'obj', o: 'hq_sword_1', n: 1, l: 'Find the Red Company’s banner with Bryn' }, { t: 'obj', o: 'hq_sword_2', n: 1, l: 'Rask the Turncoat defeated' }],
    where: 'The burnt chapel in the Ashen Hollow. Bryn must be with you.', xp: 3000, gold: 300,
    text: "Bryn's old outfit, the Red Company, held the chapel in the Ashen Hollow the night the Hollow burned. Someone opened the doors from the inside. Bryn thinks she knows who. She wants to plant their banner there again, and she wants you watching her back when he shows up.",
    done: 'Bryn hasn’t said much since. She asked me to give you this, for her. "Tell them it was the Company’s," she said. "Now it’s ours."',
  },
  {
    id: 'hq_archer', g: 'rook', lvl: 1, flag: 'hq_archer', name: 'A Shot Worth Telling',
    o: [{ t: 'obj', o: 'hq_archer_1', n: 1, l: 'Reach the old observatory in Skyreach with Wil' }, { t: 'obj', o: 'hq_archer_2', n: 1, l: 'Old Squall brought down' }],
    where: 'The broken observatory on the Skyreach Isles. Wil must be with you.', xp: 3000, gold: 300,
    text: 'Wil tells everyone about the harpy that stole his first arrow. Out of the air. In front of his whole village. She nests by the old windkeepers’ observatory in Skyreach, and he wants it back. The arrow, I mean. Mostly the pride.',
    done: 'He came back grinning with a feather the size of his arm. He made you something out of it. Don’t tell him I said it was nice.',
  },
  {
    id: 'hq_mage', g: 'rook', lvl: 1, flag: 'hq_mage', name: 'Roots of the Hedge',
    o: [{ t: 'obj', o: 'hq_mage_1', n: 1, l: 'Visit the fairy ring in Thornwood with Ottoline' }, { t: 'obj', o: 'hq_mage_2', n: 1, l: 'The Blighted Briar Queen put to rest' }],
    where: 'The fairy ring in Thornwood. Ottoline must be with you.', xp: 3000, gold: 300,
    text: "Ottoline's teacher planted a hedge-ring in Thornwood to keep the wood friendly. Ottoline says it has gone sour. She says her knees told her. Humour her. Her knees are usually right.",
    done: 'The ring is mended, Ottoline says, and the wood remembers its manners. She wove you a circlet from the cuttings.',
  },
  {
    id: 'hq_medic', g: 'rook', lvl: 1, flag: 'hq_medic', name: 'The Miners’ Infirmary',
    o: [{ t: 'obj', o: 'hq_medic_1', n: 1, l: 'Reach the collapsed shaft in the Glimmerdeep with Mabry' }, { t: 'obj', o: 'hq_medic_2', n: 1, l: 'The Rockmaw Matriarch defeated' }],
    where: 'A collapsed shaft in the Glimmerdeep. Sister Mabry must be with you.', xp: 3000, gold: 300,
    text: "Mabry's brother Tam ran the miners' infirmary in the Glimmerdeep. When the shaft came down, it took the infirmary with it, and nobody ever went back. She wants to. She wants to know what happened.",
    done: 'She found his lamp. Still had oil in it. She wants you to carry it. "He’d have liked you," she said.',
  }
);
/* the heirlooms: a fourth slot, each with its owner's signature tactic */
const HEIR = {
  sword: { n: 'Red Company Banner', tac: 'oath' },
  archer: { n: 'Squall-Feather Fletching', tac: 'eagle' },
  mage: { n: "Hedge-Witch's Circlet", tac: 'circle' },
  medic: { n: "Tam's Lamp", tac: 'triage' },
};
