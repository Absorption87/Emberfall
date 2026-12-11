# Emberfall Sagas

**Emberfall Sagas** is the rebuild of Emberfall in acts. Saga 1 is four acts around Hearthmoor (home, the north, the Lost Hills to the west, and the burnt south to Ember's crater); Saga 2 moves to a capital. This build holds all of **Saga 1, Acts 1 to 4**, and the opening of Saga 2: the caravan to **Mirenhalt**, the Crown's city on the Cold Sea (see *Saga 2's prologue* below). Act 1 is Hearthmoor, its wilds, Hollowroot Crypt and Glimmerdeep (levels 1 to 6, about half an hour), and ends when the hero carries the Deepward, the first warden's aspect, to Elder Maren at the well. That opens the gate on the North Road, and Hearthmoor's land grows north into **the Greenmarch** (levels 7 to 11, about forty minutes): settlers at Fellstead cutting into the old Elderwood, and Thornheart, the warden of the green road, in the Greenheart grove. Act 2 ends with the Greenward at the well and the siege of Hearthmoor, after which the town looks west. After the siege the Watch clear the rockslide off the West Road, and the land grows west into **the Lost Hills** (levels 12 to 15): the Cairnfolk of Stonemoot, the valley's first people, who make the hero earn a hearing through three trials (the hunt, honour duels in the moot ring, and the memory of their cairns) before asking them to lay Stonesong, the Cairnwarden, to rest. Act 3 ends with the Stoneward at the well. Then the burnt bridge over the ravine below the fields is mended, and the land grows south into **the Burnt South** (levels 16 to 20): Lastwell, the last waystation on the ash road; the Ashborn cult's camp, where the hero finds out who really burned Hearthmoor; and Starfall Crater, where the star first struck and the Glass Saint still stands. Act 4 ends with the Glassward, the fourth lock, in Maren's hands. The next night she is gone, and the classic finale beneath the well ends Saga 1. The original game is archived unchanged as Emberfall Classic (tag `classic-final`); this build keeps its own saves and offline cache, so the two never collide. The lands meet along natural borders, not walls: the old forest's edge, a hill-foot of boulders and gorse, and a burnt ravine.

A small, original browser MMO-style RPG. It runs entirely in the browser as static files, so it can be hosted free on GitHub Pages. One game works on desktop (mouse, keyboard or a game controller) and on phones (touch). It switches automatically, and you can force either layout in Settings.

New to the game? Read [WALKTHROUGH.md](WALKTHROUGH.md).

## Play it locally

Double-click `index.html`. Everything works except "install as an app" and offline play, which need a web server. For those, run this in the folder and open http://localhost:8000:

```
python3 -m http.server 8000
```

## Put it on GitHub Pages

1. Create a new public repository on GitHub.
2. Upload everything in this folder, keeping the folders (`css`, `js`, `data`, `icons`, `tools`).
3. In the repository, open Settings › Pages. Under "Build and deployment", choose "Deploy from a branch", pick `main` and `/ (root)`, and save.
4. After a minute or two your game is live at `https://YOUR-NAME.github.io/REPO-NAME/`.

When you change files later, run `python3 tools/update_sw.py`. It refreshes the offline file list in `sw.js` and bumps its version, so players who installed the game get the update.

## Where things live

The game is plain JavaScript files loaded in order by `index.html`, with no build step. [ARCHITECTURE.md](ARCHITECTURE.md) explains how they fit together and how to add things.

| Folder | What it holds |
|---|---|
| `data/` | Content: every table defined once. `data/lands/` has one file per land (its people, enemies, nodes, fishing spots, portals). Saga 1 is Hearthmoor's map (`over.js`, with the start of each act's way) and one map per later act (`green.js`, `hills.js`, `south.js`); walking off an intro's far edge loads the act's map (`js/world/edges.js`). `items.js`, `crafting.js`, `classes.js` (classes, abilities, paths, talents, combos), `mobs.js`, `quests.js`, `meta.js` (achievements, curios, tutorials), `walkthrough.js` |
| `js/engine/` | Helpers and game events, settings, sound, shared game state |
| `js/world/` | Walking and path finding, terrain painting, `lands/` (one builder per land), travel, time and weather, world seeds |
| `js/game/` | The rules of play: combat, creatures, the hero, items, quests and quest kinds, professions, progression, land rules, boss mechanics, the story, the siege, saves |
| `js/gfx/` | Drawing: shapes, sprites, icons, effects, sight lines underground, the renderer, cutscenes |
| `js/gfx3d/` | The experimental 3D view (every land), kept as a backup; switched on in Settings or with `?3d` |
| `js/ui/` | The interface: HUD, input, dialog, villagers' services, panels, the pack, settings, the walkthrough |
| `tools/` | Developer tools: code checks, the golden-master test, the balance simulator, the single-file builder, the offline-cache updater |

## Tuning the difficulty

Enemy toughness is set by a few numbers at the top of `js/game/difficulty.js`:

- `HPC` and `DMC`: how much extra health and damage ordinary enemies gain per level (currently 11% and 9%).
- `BOSS_HP`, `BOSS_DM`: multipliers for bosses (2.5 and 1.25).
- `RARE_HP`, `RARE_DM`: multipliers for rare named enemies (2 and 1.2).
- `LATE_HP`, `LATE_DM`: extra health and damage per level above 18 (6% and 10%). This is what makes draughts, food and flasks matter from level 20.
- `SAGA_HP`, `SAGA_DM` (Sagas): ordinary creatures have 1.8 times the health and about 1.6 times the damage (easing by 0.025 a level), because gear on the loot ladder is much smaller than the classic game's. Creatures that only ever come as a boss's helpers keep the boss's tuning. Rares are hunts: `RARE_HP` 3, `RARE_DM` 2.8.
- Marked circles (`tg` in `js/game/effects.js`) hit for at least a share of your health after armour: 30% from a boss, 24% from a rare, 20% from anything else (18% for a glint beetle's blast), less for small circles. An ambusher's opening blow is at least 32%.

Targets for Saga 1, measured with gear on the loot ladder (`simTier` in `tools/balance.js`): one ordinary creature costs 2 to 12% of your health, a pack of three 40 to 70% with the odd death, a named rare 35 to 60%, an act boss 55 to 75% over about 65 to 85 seconds with up to a third of careless heroes dying.

Gear armor, critical strike, haste and lifesteal are scaled down at higher levels by `armF` in `js/game/items.js`, so they can't max out.

Players also pick Story, Normal or Hard in Settings, which multiplies on top.

To see the effect of a change, open the game with `?sim` on the end of the address (for example `index.html?sim` on a local server), then open the browser console. It simulates fights for every class at several levels. `runLate()` in the console compares level 20 to 30 fights with no draughts against fights with draughts, a flask and food, against single enemies, groups of three, and each boss, and prints tables of fight length, health lost and deaths. The simulated player uses every ability as soon as it's ready and sidesteps danger zones a little late. Real players are less efficient, so treat the numbers as a floor on difficulty, not a prediction.

## Story hand-offs

Each land is a round trip. A quest can be handed in to someone other than the person who gave it: set `ti` on the quest. The quest that sends you into a new land is handed in to someone there, so that land's quests open at once, and the Elder's words reach you as a courier's letter (`letter`). The next story step arrives by courier too (quests marked `courier`), as soon as you are high enough level. The quest to kill each land's guardian is handed in back home, and the next chapter is given in person, so you return to Hearthmoor once per land. After Elder Maren is gone, Captain Ysolde takes that role: Pyrrhax is reported to her, and she sends you into the Hollow Star.

## Combo talents

Every class has a fourth choice at each talent level, marked Combo. They are described in `COMBOS` in `data/classes.js` (the engine is in `js/game/progression.js`) in five kinds: `combo` (ability A primes ability B), `stack` (A builds stacks that B spends), `reset` (A may make B ready), `kill` (a killing blow makes A ready) and `after` (A boosts all damage for a few seconds). Primed abilities glow gold on the action bar with their bonus (+60%), and pulse faster in the last second and a half; an ability that spends stacks shows ×n, the one that builds them shows pips, and an after-window warms every damaging button. Tooltips name the combos that touch each ability. The chips under your health bar show the same with timers.

## Prices

`PRICE` in `data/items.js` sets the inn, talent resets, path changes, mounts, packs, reinforcing and gear for sale. Gear for sale costs its value times (4 + 2.5 per rarity step above common), times (1 + item level / 25), so a level 28 epic costs close to 10,000 gold. Supplies cost twice what they did; supplies in the late lands 2.2 times; Pim's curios 2.5 times. Requisitions (epic gear) and Finery (cosmetics from 3,000 to 8,500 gold) are sold by Quartermaster Ilsa and Starwright Oona.

## World seeds

Each new character gets one of eight world seeds; seed 0 is the original world, which older saves keep. New Game+ rolls a new seed, or the player picks one in Settings. A seed can mirror Glimmerdeep, the Saltglass Reach, Skyreach, Cinderreach and the Hollow Star left to right (`MIRRORS` in `js/world/seeds.js` lists which), and it shuffles:

- which enemies live where, swapping only between groups within a level and a half of each other
- the order of the crystal and star-point puzzles
- sentry patrols (direction and speed) and the Skyreach race course
- which ring bridge of the Reach floods, which sandbars cross the lagoon (the tide race follows them), and where each secret cache hides

Mirrored lands are painted from the original layout and the picture is flipped, so the art code never needs to know about seeds. Quest hints, the walkthrough and spoken lines swap east and west to match. To test every seed's layout for unreachable people, enemies and quest routes, run `applySeed(n)` in the console for n from 0 to 8.

## Loot and experience

**Sagas: the loot ladder** (`LADDER` in `data/acts.js`). The best rarity anything but a boss gives rises one tier with each act's boss: Common (white) until Grimmaw, Uncommon (green) after him, Rare (blue) after the Vein Mother, Epic (purple) after Thornheart, Legendary (orange) after the Glass Saint. Quest rewards are fixed (`qRewardItem` in `js/game/quests.js`): the tier on the ladder at that point in the story (a quest that kills a ladder boss gives the tier the boss unlocks), a level above the quest, the same piece every time for a class, shown on the quest card; an old quest finished late gives what it always gave; each boss gives its unique (the only gear with special abilities, with named rares' uniques) and a piece of the tier it unlocks. Tiers are steady steps (`RAR[].m`: 1, 1.15, 1.3, 1.45, 1.6) and affixes are about half the classic size (lifesteal a quarter, and gear lifesteal stops at 10%). Old saves are re-forged once to their tier (`lootv` in `js/game/saves.js`).

Ordinary enemies drop gear 12% of the time, junk 30%, potions 4% and tonics 3% (`LOOT` in `data/items.js`). Experience from ordinary kills is multiplied by `XP_KILL` (0.82); bosses and rare enemies are not. Each quest's experience is listed on the quest. The experience each level costs is set in `XPN` in `data/quests.js`, tuned so that doing everything in a land finishes it at about: Hearthmoor 9, Glimmerdeep 12, Saltglass 15, Skyreach 19, Cinderreach 25, the Hollow Star 30.

## Land rules, boss mechanics and quest kinds

Each land's rule is tuned at the top of `js/game/rules.js` and in `HAZ` in `data/world.js` (light drain per tier, lamp and spring recharge times, heat per second, the lava multiplier, damage taken in the dark and when overheating): `TIDE_LEN` (seconds of low and high tide), `PHASE_LEN` (waking and dreaming), and the drain and cooling numbers inside `rulesTick`. Boss mechanics live in `MECH` in `js/game/bossmech.js`; the objects players use in those fights (bells, harpoons, shrines, pillars) are NPCs with `k:'mech'` in the land's file in `data/lands/`, so moving one is a matter of changing its x and y.

To add a quest of a new kind, add it to `QUESTS` with an `obj` objective named after its kind (`esc_<id>`, `def_<id>`, `run_<id>`, `pz_<group>`), then give it an entry in `QK` describing the route, waves or sentries. Investigation quests use an `ask` objective and an `inv` block; any quest can end in a choice by giving it `ask` and `choice`.

## Look and feel
`js/gfx/render.js` opens with the camera, overlays and shadows; hit reactions and footsteps are in `js/gfx/fx.js`. Each is a small, separate system so it carries over to a 3D build:
- **Camera** (`camFollow`): eases toward the hero and leans a little ahead of the way they are moving. It snaps on travel or teleports. Turning off Screen motion in Settings makes it a fixed follow.
- **Contact shadows** (`softShadow`, `SUN`): one soft blob drawn from a single light direction. Shadows shrink and drift as something rises (`lift`) and fade at night.
- **Hit reactions** (`hitT`, `hitSq`): a short squash, flash and nudge on whatever was struck, and a brief hit-stop on kills and heavy blows (`hitStop`).
- **Footsteps** (`DUST`): puffs coloured by the ground of each land.
- **Screen overlays** (`overlayTick`, `GRADE`): the vignette, low-health pulse, hurt flash, per-land colour grade and dusk light are page layers above the canvas (`#ovig`, `#ohurt`, `#ovg`, `#odusk` in `index.html`, styled at the end of `css/game.css`).
- **Interface**: names of far-off villagers fade out (quest givers, portals and waystones stay), damage numbers pop and drift, side panels fade in, and achievement toasts sit higher, clear of the fight.

## World size and flavour
- The six regions were enlarged for about 35% more ground: the Glimmerdeep, Saltglass Reach, Skyreach, Cinderreach and the Hollow Star by 1.16 each way (isles and caverns grow; bridges, mineshafts and roads keep their width), and Hearthmoor's wilds (east of the palisade at x 1206) by 1.35 eastward only, so the village keeps its layout. Rooms, dungeons, secret places and interiors are unchanged. Old saves are moved to match on load (save version `vv` 3).
- Every roaming monster group in those regions has a quarter more monsters (bosses and elites are single and unchanged); gathering spots rose 35% to keep their density.
- `js/world/flavour.js` paints ground detail and landmarks into each region (a woodcutter's camp, a fairy ring and great oaks in Thornwood; a burnt chapel, watchtower and wagon in the Ashen Hollow; barrow mounds; geodes, dwarf statues and glowing pools below ground; whale bones, tide pools, sunken masts and a statue head at sea; nests, chimes, an observatory and drifting islets in the sky; a giant skull, an obsidian arch and altars in Cinderreach; an orrery, monoliths and void rocks in the Star). Landmarks on the ground are solid. Change counts and places in `flavourPlan`.
- `js/gfx/ambience.js` adds what moves, per region (`AMBC`): butterflies by day and fireflies by night, falling leaves, bird flocks with shadows, crows, wisps, bats, cave drips, leaping fish, feathers, shooting stars and motes; and sun shafts, cloud shadows, fog, glints on the sea, heat haze and an aurora. Turning off Screen motion in Settings turns all of it off.

## Photo mode, the bestiary, hireling stories and Winterfest
- **Photo mode** (O, or Menu › Photo mode, `js/ui/photo.js`): the game holds still and the interface goes away. Drag or WASD to look around, the wheel or + and − to zoom, H hides the hero, L shows names, Space saves a PNG, O or Esc returns.
- **Bestiary** (J, or Menu › Bestiary, `js/ui/bestiary.js`, words in `data/bestiary.js`): a page per creature. The first kill shows it, 10 kills (`BEST_LORE`) its lore and how it fights, 30 (`BEST_MASTER`) masters it for +5% damage to its kind (`BEST_BONUS`). Rare creatures and guardians complete at the first kill.
- **Hireling talk and personal quests** (`data/hirelings.js`): hirelings speak on arriving somewhere, when a great foe appears, when you're badly hurt, on levelling and now and then. After 40 kills shared with you (`HQ[k].need`), Rook offers their personal quest: go with them to a landmark, beat the foe waiting there, and they earn an heirloom, a fourth slot with a signature tactic (Oath of the Company, Eagle Eye, Hedge Circle, Triage) that doesn't replace the weapon or charm choice.
- **Winterfest** (`js/ui/winterfest.js`): from the 1st of December to the 6th of January by the player's calendar (Settings › Festivals: in season, always or off). Hearthmoor gets snow, a lit tree, lights, snowmen and snowfall; Mother Holly runs a gift round (6 gifts × 3 Frostbells, then 10 more and the Festive Antlers) and sells finery and house decorations for Frostbells; the snowball gang's game pays a Frostbell per 3 hits, up to 12 a game.
- **Arm wrestling**: your side of the bar is green and on the left; Space or Enter pushes (and throws darts).

## Performance notes
Measured in Chrome at 1280×800 on a 2× screen. Most of a frame is spent filling pixels, not running game logic (about 1–2 ms of script per frame), so the savings come from drawing less:
- **Glows** (`glow` in `js/gfx/shapes.js`) stamp a cached texture per colour instead of building a gradient for every glow every frame. `lightAdd` in `js/gfx/render.js` is the additive version for lamps and fires.
- **Full-screen passes**: the vignette, hurt flash, colour grade and dusk light are page overlays the browser blends for free. The screen is only cleared when the land doesn't cover it. In the mines the lamp's reach and the land's vignette are one gradient.
- **Action bar**: rebuilt only when level, class, path, novelty or title changes (`barKey` in `js/ui/hud.js`). It used to rebuild several times a second, which also wiped potion counts and the "not enough resource" dimming.
- **Quest markers** (`npcMark`) are worked out once per villager per frame.
- **Navigation grids** are cached per tide, dream-bridge, helm and cloak state (`navKey` in `js/world/nav.js`), and the other tide and dream grids are built in idle moments, so those switches no longer stall a frame. Clear `M.navC` if you change a land's shape at runtime.
- **Depth sorting** reuses one array each frame (`ENTS`).

## The siege of Hearthmoor

The siege ends Act 2. When the hero carries the Greenward home from Thornheart's grove, Hearthmoor is already burning: the first step inside the village (`HOME_RECT` in `js/game/siege.js`, checked every frame by `siegeCheck()`, and on arrival by rune or waystone) starts it. The Cinderbound come down the West Road out of the hills (`SIEGE.gate` in `data/mobs.js`), and Ysolde and Hask meet them there (`SIEGE.post`). Holding the town is the last objective of Act 2's aspect quest (`{t:'obj', o:'siege'}`); handing the Greenward to Maren afterwards ends the act and clears the rockslide off the West Road (`openWestRoad()`). It runs once per playthrough.

## Hearthmoor: shops, the tavern, the house and hirelings

The village was widened 600 points to the east (old saves are moved over on load: `vv` in the save). After the siege it gets a stone wall, gate towers and four guards (NPCs with `show:'siege'`). Prices and payouts to tune:

- The house: `HOUSE_PRICE` (6,000 gold) in `js/ui/village.js`; furniture prices and token costs in `FURN` (`js/world/lands/interiors.js`); token prizes are `CURIOS` with a `tok` cost, and `TOK_GOODS` for potions.
- Tavern games (`js/ui/minigames.js`): a 10 gold stake (`MG_STAKE`). Knucklebones pays 4 tokens a win; High or Low pays `HL_PAY` by streak; darts pays 1, 3 or 6 tokens at 40, 70 and 100 points; arm wrestling tiers are in `ARM`.
- Hirelings (`js/game/hirelings.js`): Rook arrives after the siege (`show:'siege'`). 500 gold for each first contract (`HIRE_FEE`); they join at your level minus 4, need 60% of your experience per level (`hireNeed`) and stop at your level. Stats per kind are in `HIRES`, on the classic scale, multiplied by `HIRE_SAGA` (2.7 health, 3.2 power) to stand up to Saga 1's creatures: against a geared hero at levels 10 to 18 the Sellsword has about the hero's health and a third of their damage. The personal quests' foes come at the hero's level plus one (`match` in `data/hirelings.js`, `scaleMob` in `js/game/difficulty.js`).
- Hireling gear (`js/game/hirelings.js`): a weapon, armour and a charm, dropped only by monsters a hireling helps kill (6% a kill, 50–60% for rares and elites). Every weapon and charm carries one tactic, and each slot is a choice between two (`HTAC`): Sellsword Challenge or Dread, Shield Wall or Cleave; Archer Pinning Shot or Piercing Arrows, Volley or Hunter's Mark; Hedge Mage Frost Bolt or Kindling, Chain Spark or Frost Nova; Field Medic Ward or Rally, Second Wind or Smite. Rarer pieces make the tactic stronger (`HSTR`). Click the hireling's frame beside yours to equip.

## Going back: the return quests

Acts 2, 3 and 4 each have a quest that sends the hero back to an earlier act's land (`data/returns.js`, `js/game/returns.js`): burning blight blooms in Thornwood until Rotgut comes for you (Act 2), striking the Elderwood cairn's song-stones in the order of a verse (Act 3; a wrong note wakes thornlings), and dousing Ashborn braziers on the Barrow Downs, each with two keepers, until the Ashwight rises (Act 4). The foes come at the hero's level, one above (`match`), tuned against the hirelings' quest foes. The objects show only while their quest is active (`show: 'q:quest/flag'`).

The **quest log** groups active quests by the land each came from (the giver's land, and the place there).

After the siege the Watch put a **watch post** on the North, West and South roads as well as rebuilding the east gate (`watchPosts()` in `js/world/lands/village.js`): two stone towers, stake barricades and a brazier, with a guard at the West and South posts.

## Saga 2's prologue: Mirenhalt

When Saga 1 ends, Wenna Tallow's caravan circles its wagons in the meadow south of Hearthmoor's Training Yard. Riding with it plays the journey and puts the hero on **the Fen Road** (`data/lands/road.js`), where Cretch the Eelmonger's cutters ambush the caravan for the Crown Assayer's box of star-glass: three waves (the second sends Box Snatchers for the strongbox), then Hesk, Cretch's Hook, who yields and can be questioned. That lays out Saga 2's stakes as the people on the road understand them: a crime lord after the glass for its price, the Crown's Assay and the Sevari envoy both claiming it, and shards that hum louder the nearer they get to Sevar. Then the caravan rolls into **Mirenhalt** (`data/lands/capital.js`), the Crown's city where the Ostra meets the Cold Sea. Only its Market Gate district is open: the caravan yard, the Tollmarket, the port and the Eastbank. The rest of the city is painted beyond the inner wall, and its gates need a writ from the Toll Court. The yard's waystone answers only to Hearthmoor, and only Hearthmoor's waystone lists the city.

Mirenhalt was built by fen-folk and looks it: tall narrow fronts of oxblood brick, tarred boards or grey stone on flood plinths, stepped, bell and neck gables with hoist beams, copper roofs, frost on every ledge (`cbld()` in `js/world/lands/capital.js`). The Sevari Kontor is the one building in another style.

**Sevari** (`js/game/lang.js`): Sevari speakers' lines are written in English in `SEV_LINES` (`data/saga2.js`) and shown word by word in Sevari, except words the hero knows. Each new line a Sevari speaker says teaches one word, the commonest unknown one first. Teodor Quist translates when he is about (a hash of the day decides; never at night), and some of his translations (`tr`) are not what was said; once the hero knows every word of a line he mistranslated, the lie comes to light. The quest log's phrasebook re-reads every line heard with what the hero knows now. Names in the prologue (Mirenhalt, the Ostra, Sevar, Cretch and the people) are proposals; change them in `data/saga2.js`, the two lands and `js/ui/capital.js`.

Levels stay capped at 20: the prologue's quests are built (`pro: 1`, `qBuilt` in `data/acts.js`) but Saga 2's acts are not, so `capNow()` is unchanged.

## Saves

Saves are stored in the browser (three slots). A hero saved before the world grew is moved to the same spot in the larger land when loaded, and a hero saved out in Act 2, 3 or 4's land, from before each act became its own map, is moved onto that act's map with the ground they had explored. The bank vault is shared by all slots in the same browser. Settings › Save code copies a hero as text, which you can paste into another browser or device.
