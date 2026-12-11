/* ---------- Return quests: each act sends you back to an earlier act's land for something harder ---------- */
/* Act 2: Ranger Sabel's blight has blown south into Thornwood; burn three blooms and Rotgut, the boar it took, comes
   for you. Act 3: Cael's people left a cairn in the Elderwood long ago; sing its song-stones in the order of an old
   verse (a wrong note wakes the thornlings). Act 4: Ashborn have slipped north to the Barrow Downs to wake a barrow;
   douse their braziers while the cult fights you for them, and its Ashwight rises. The foes come at your level, one
   above (match, as the hirelings' quests' foes do: js/game/difficulty.js), so going back is never a stroll. The
   objects show only while their quest is active (show 'q:quest/flag'); js/game/returns.js runs them. */
Object.assign(MT, {
  rotgut: { n: 'Rotgut, the Blighted Boar', lv: [12, 12], hp: [2600, 0], dm: [50, 0], sp: 105, sz: 17, sw: 2, s: 1.65, ag: 260, rare: 1, ai: 'stomp', spr: 'tboar', match: [1150, 118, 38, 4.1], once: 1 },
  thornling: { n: 'Thornling', lv: [12, 12], hp: [500, 0], dm: [20, 0], sp: 110, sz: 11, sw: 1.8, s: 0.9, ag: 400, spr: 'barkling', match: [900, 95, 22, 2.6], once: 1 },
  ashwight: { n: 'The Ashwight of the Downs', lv: [20, 20], hp: [2800, 0], dm: [52, 0], sp: 95, sz: 15, sw: 2.2, s: 1.5, ag: 260, rare: 1, ai: 'torch', rng: 190, pc: '#ff8a3d', match: [1250, 126, 34, 3.7], once: 1 },
});
Object.assign(BLORE, {
  rotgut: "A Thornwood boar that wallowed where the blight came down. It is more rot than boar now, and it remembers the way to the village.",
  thornling: "Saplings of the old wood, woken wrong by a wrong note. The Cairnfolk say the Elderwood was listening long before the settlers came.",
  ashwight: "Whoever lay in that barrow, the Ashborn's fire got into the bones. It throws embers the way it once threw spears.",
});
Object.assign(BWHERE, {
  rotgut: 'Thornwood, when the blight blooms burn',
  thornling: 'The old cairn in the Elderwood, at a wrong note',
  ashwight: 'A barrow on the Barrow Downs, when the braziers go out',
});
/* the places: three blooms in Thornwood; the cairn and its four song-stones in the Elderwood; the barrow and its
   three braziers on the Barrow Downs */
MAPS.over.npcs.push(
  NPC({ id: 'rb_bloom1', k: 'bloom', n: 'Blight bloom', title: 'Burn it', x: 1660, y: 260, show: 'q:rt2/rb_bloom1', sz: 14 }),
  NPC({ id: 'rb_bloom2', k: 'bloom', n: 'Blight bloom', title: 'Burn it', x: 1940, y: 500, show: 'q:rt2/rb_bloom2', sz: 14 }),
  NPC({ id: 'rb_bloom3', k: 'bloom', n: 'Blight bloom', title: 'Burn it', x: 1660, y: 1060, show: 'q:rt2/rb_bloom3', sz: 14 })
);
MAPS.green.npcs.push(
  NPC({ id: 'rs_cairn', k: 'cairn', n: 'The old cairn', title: 'Cairnfolk stones, older than Fellstead', x: 1560, y: -900, show: 'q:rt3', sz: 16 }),
  NPC({ id: 'rs_wave', k: 'songstone', n: 'Song-stone', title: 'Carved with a wave', x: 1560, y: -990, show: 'q:rt3', mark: 'wave', ord: 3 }),
  NPC({ id: 'rs_moon', k: 'songstone', n: 'Song-stone', title: 'Carved with a moon', x: 1660, y: -900, show: 'q:rt3', mark: 'moon', ord: 4 }),
  NPC({ id: 'rs_sun', k: 'songstone', n: 'Song-stone', title: 'Carved with a rising sun', x: 1560, y: -810, show: 'q:rt3', mark: 'sun', ord: 1 }),
  NPC({ id: 'rs_leaf', k: 'songstone', n: 'Song-stone', title: 'Carved with a leaf', x: 1460, y: -900, show: 'q:rt3', mark: 'leaf', ord: 2 })
);
MAPS.hills.npcs.push(
  NPC({ id: 'ra_barrow', k: 'barrow', n: 'An opened barrow', title: 'Fresh ash on the threshold', x: -2900, y: 2250, show: 'q:rt4', sz: 22 }),
  NPC({ id: 'ra_braz1', k: 'brazier', n: 'Ashborn brazier', title: 'Douse it', x: -2900, y: 2135, show: 'q:rt4/ra_braz1' }),
  NPC({ id: 'ra_braz2', k: 'brazier', n: 'Ashborn brazier', title: 'Douse it', x: -2790, y: 2330, show: 'q:rt4/ra_braz2' }),
  NPC({ id: 'ra_braz3', k: 'brazier', n: 'Ashborn brazier', title: 'Douse it', x: -3010, y: 2330, show: 'q:rt4/ra_braz3' })
);
QUESTS.push(
  {
    id: 'rt2', g: 'sabel', act: 2, nl: 10, req: ['sabel1'], name: 'Spores on the South Wind',
    o: [
      { t: 'obj', o: 'rt_bloom', n: 3, l: 'Blight blooms burned in Thornwood' },
      { t: 'kill', m: 'rotgut', n: 1, l: 'Rotgut, the Blighted Boar' },
    ],
    where: 'back in Thornwood, east of Hearthmoor', xp: 9000, gold: 220, rr: 1, rs: 'legs',
    text: "The Greenheart's rot doesn't stay put. Spores ride the north wind, and last week the wind turned. I found blooms of it in Thornwood, back by your village: three, fat and pulsing. Burn them. And watch for whatever's been eating them. Something in that wood has been rooting in the blight for days, and it won't be pleased to see the fire.",
    done: "Rotgut. The boar the Thornwood hunters never caught. The blight caught it first. The blooms are ash, and so is it. Thank you for going back for that. Most people only ever look forward.",
  },
  {
    id: 'rt3', g: 'cael', act: 3, nl: 14, req: ['cairns'], name: 'The Song in the Elderwood',
    o: [{ t: 'obj', o: 'rt_song', n: 1, l: 'The old cairn in the Elderwood sung awake' }],
    where: 'the old cairn in the Elderwood, in the Greenmarch', xp: 15000, gold: 260, rr: 1, rs: 'head',
    text: "Before the settlers, before Fellstead, my people raised a cairn in the Elderwood: four song-stones round a heap. It has been asleep since the trees grew over it, and a cairn that sleeps forgets who it guards. Wake it. Strike the stones in the order of the old verse, the one every Cairnfolk child knows: 'The sun wakes the leaf. The leaf drinks the wave. The wave carries the moon.' Strike them wrong and the wood will answer, and not kindly.",
    done: "You heard it sing? Then it remembers us. Good. The wood will be a little kinder to the Cairnfolk now, and to you.",
  },
  {
    id: 'rt4', g: 'marek', act: 4, nl: 18, req: ['south3'], name: 'Embers on the Downs',
    o: [
      { t: 'obj', o: 'rt_brazier', n: 3, l: 'Ashborn braziers doused on the Barrow Downs' },
      { t: 'kill', m: 'ashwight', n: 1, l: 'The Ashwight of the Downs' },
    ],
    where: 'back on the Barrow Downs, in the Lost Hills', xp: 22000, gold: 340, rr: 1, rs: 'legs',
    text: "The Ashborn aren't all down here. A cell of them crossed the ravine into the Lost Hills a week ago, and they've opened a barrow on the Downs. Three braziers round the door, burning day and night. I don't know what they're trying to wake. I don't want to find out. Put the fires out. They'll fight you for them. And if something comes out of that barrow anyway, put that out too.",
    done: "An ashwight. In a Cairnfolk barrow. The cult isn't just burning things any more, it's lighting them. I'll tell Ysolde, and Isla will want to know whose grave it was. You keep going back for the hard ones, don't you?",
  }
);
