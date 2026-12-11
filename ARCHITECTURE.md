# How Emberfall Sagas is put together

This is the map for anyone changing or extending the game. [README.md](README.md) covers playing, hosting and tuning.

## The shape of it

Emberfall is one web page (`index.html`) and about 75 plain JavaScript files. There is no build step and no framework. Each file is a classic script, and every top-level name (`function`, `const`, `let`) is shared by all of them. That keeps things simple, with one rule to remember: **a file can only use, while it loads, what files above it have already defined.** Inside functions, which run later, anything can use anything.

`index.html` loads the files in five phases:

1. **Foundations** (`js/engine/core.js`, `settings.js`, `audio.js`, `js/gfx/shapes.js`, `sprites.js`): helpers, settings, sound, drawing primitives.
2. **The world** (`js/world/nav.js`, `terrain.js`, `js/world/lands/*.js`): walking and path finding, terrain painting, and one builder per land.
3. **Data** (`data/`): every table of content, each defined exactly once. The land files refer to the builders from phase 2 by name.
4. **The running game**: shared state (`js/engine/state.js`), effects, every game system (`js/game/`), travel and time (`js/world/`), rendering (`js/gfx/`) and the interface (`js/ui/`).
5. **Last**: world seeds (`js/world/seeds.js`, which snapshot the finished tables), saves (`js/game/saves.js`) and the main loop (`js/main.js`), which starts the game once everything exists.

Each file opens with a one-line comment saying what it holds.

## Folders

| Folder | Holds | Knows about |
|---|---|---|
| `data/` | Content: lands, items, crafting, classes and talents, creatures, quests, achievements and curios, the walkthrough. No logic beyond small formulas (prices, achievement tests, ability effects). | Function names only |
| `js/engine/` | Helpers, events, settings, sound, shared state | Nothing game-specific, except `state.js` |
| `js/world/` | Navigation, terrain, land builders, travel, time and weather, seeds | Lands |
| `js/game/` | The rules of play | Everything in data |
| `js/gfx/` | Drawing on the 2D canvas | Game state, read-only |
| `js/ui/` | HTML panels, the HUD and input | Game state; calls game functions |

## One frame

`loop` in `js/main.js` runs every animation frame:

1. Work out `dt` (seconds since the last frame, at most 0.05). A brief **hit-stop** slows it after heavy blows.
2. Advance game time `T`.
3. Read the controller (`pollPad`).
4. If a cutscene is playing, draw it. Otherwise:
   - update the hero (`updPl`: glide or move, use abilities, then footsteps)
   - update every creature (`updMob`, which runs its AI from `BAI` or a boss mechanic from `MECH`)
   - update effects (`updFx`: projectiles, delayed actions from `later()`, particles, numbers)
   - update world systems (`updSystems` in `js/world/time.js`: day and night, music, the siege, boss warnings, buffs, then `emit('tick', dt)`)
   - housekeeping (`updWorld`: remove despawned creatures, regrow nodes, let villagers wander).
5. Draw the frame (`render`).
6. Refresh the minimap, HUD, quest tracker and pack when they are due or marked dirty (`qtDirty`, `bagDirty`), and autosave every six seconds.

Game time `T` only moves inside the loop. Timed game events use `later(seconds, fn)` or the `tick` event, never `setTimeout`, so they pause and replay correctly. `later` callbacks are cleared when you travel.

## How systems talk to each other

**Events** (`listen` and `emit`, in `js/engine/core.js`) are for "this happened, react if you care". Listeners run in the order they were added, which is the script order.

| Event | Sent by | Arguments | Listened to by |
|---|---|---|---|
| `travel` | `travel` in `js/world/travel.js`, after arriving | `id, at` | land rules (light, heat), quest kinds, the story (courier, the Elder's disappearance, the descent) |
| `questAccept` | `onAccept` in `js/game/quests.js` | `q` | quest kinds |
| `questDone` | `onQuestDone` in `js/game/quests.js` | `q` | quest kinds (tools), the story (letters, courier) |
| `levelUp` | `gainXP` in `js/game/combat.js` | `lvl` | the story (courier) |
| `kill` | `kill` in `js/game/combat.js` | `m` | combo talents |
| `tick` | `updSystems` in `js/world/time.js` | `dt` | land rules, boss mechanics, quest kinds, the story |

**Direct calls** are used where one place needs to ask several systems and the order matters. Each one is a single line you can read:

- `dmgMod` (damage dealt) ends with `landDmgMod` (land rules) and `comboDmgMod` (combo window).
- `hurtPl` (damage taken) checks gliding, applies `landHurtMod`, then `applyHurt`, then hit feedback.
- `openTalk` first offers the conversation to `storyTalk`, `useTool`, `mechUse` and `qkTalk`; the first that handles it wins.
- The dialog panel adds `extraDlg(n)`, `qkDlg(n)` and `lateShop(n)` to what a villager offers.
- `travel` calls `rulesLeave` before moving, then `enterMap`, then emits `travel`.
- `buildMap` hands mirrored lands to `buildMirrored` (seeds).

**Dialog buttons** carry `data-x="name"`. `sysAct` looks up `SYS_ACT[name]` first. To add an action, write `SYS_ACT.myAction = d => { ... }` in your system's file; `d` is the button's dataset.

The one rule that keeps this working: **never replace another file's function** (`foo = function(){...}` outside `foo`'s file). `tools/check` reports it if it happens. Add an event, or a direct call, instead.

## Data formats

### A land (`data/lands/<id>.js`)

```js
MAPS.deep = {
  id: 'deep', n: 'Glimmerdeep', w: 1900, h: 2000, spawn: [250, 340],
  prep: prepDeep, build: buildDeep,   // the builder in js/world/lands/deep.js
  dark: 1,                             // lit only around the hero and lamps
  vert: 1,                             // zones change by height (y) instead of x
  isl: { e: [[x, y, rx, ry], ...],     // walkable ellipses
         b: [[x1, y1, x2, y2, width, tag], ...] },  // bridges; tag 'low' floods at high tide, 'dream' only in dreams, 'crust' needs the cloak
  zones: [{ n: 'The Upper Galleries', x: 0, l: 'Glimmerdeep · Levels 4 to 5', a: 'spore' }, ...],
  groups: [['crawler', 6, x0, x1, y0, y1], ...],     // creature kind (MT), count, spawn box
  nodes: [['herb', 'Glowcap', tier, count, x0, x1, y0, y1], ...],
  fish: [[x, y, 'River Eel', skill], ...],
  npcs: [NPC({ id: 'kessa', k: 'folk', n: 'Foreman Kessa', title: 'Miners of Glimmerdeep', x: 330, y: 300, pal: P(body, skin, hair, { hat: 'miner' }), f: -1 }), ...],
};
```

`prep(M)` works out solid shapes, lights and anything else the land needs before it is drawn. `build(ctx, M)` paints the land into an image once, on the first visit. Coordinates are world pixels on the ground plane: x to the east, y to the south.

Villager kinds (`k`): `folk` (people who talk), `trader`, `elder`, `way` (waystone), `portal` (`to`, `at`, and optionally `need` with a `lock` message), `page` (a journal page), `echo` (an echo stone), `shrine`, `beacon`, `well`, `grave`, `door`, `mill`, animals (`cat`, `chicken`, `pony`), quest goals (`goal`), land-tool spots (`lightwell`, `spring`, `crevice`, `ledge`, `dive`, `seal`, `rift`, `cache`), boss-fight objects (`mech`, `bell`, `harpoon`, `pillar`) and puzzle pieces (`pz`). What each villager says lives in `SAY` in `js/ui/dialog.js`, by `id`.

### A quest (`data/quests.js`)

```js
{ id: 'pelts', g: 'elder', lvl: 2, req: ['boars'], name: 'Prowlers at Dusk',
  o: [{ t: 'collect', m: 'wolf', i: 'Prowler Pelt', ch: 0.7, n: 5, l: 'Prowler Pelts' }],
  where: 'eastern Thornwood', xp: 270, gold: 25, rr: 2, rs: 'chest',
  text: 'What the giver says.', done: 'What they say when you hand it in.' }
```

`g` is the giver and `ti` an optional different person to hand it in to. `req` lists quests that must be done first. `rr` and `rs` are the reward's rarity and slot. Optional extras: `main` (story quest), `ch` (a chapter banner), `letter` and `courier` (story hand-offs), `learn` (professions taught), `setFlag`, `give` (items), `choice` and `inv` (investigation and choice endings).

Objective kinds (`t`): `kill`, `collect` (drops from a creature, with chance `ch`), `have` (carry items), `gather`, `craft`, `rein` (reinforce gear), `talk`, `explore`, `pages`, `lore`, `sub` (choose a path), `ask` (investigation), and `obj` (anything a system reports with `qev('obj', name)`: escorts, defences, runs, puzzles, places).

### Other tables

- `ITEMS` (`data/items.js`): `t` (`cons` usable, `mat` material, `junk`), `ic` (icon), `col`, `r` (rarity: an index into `RAR`, 0 poor to 5 legendary), `val` (sell value), `d` (description). Gear is generated from `BASES`, `PRE` and `AFX`; named gear is in `UNIQ`. What a consumable does is in `BUFF` (`js/game/items.js`).
- `MT` (`data/mobs.js`): `n`, `lv` [min, max], `hp` and `dm` [base, per level], `sp` speed, `sz` size, `sw` swing time, `ag` aggro range, and optionally `elite`, `rare`, `ai` (a behaviour in `BAI`), `once`. Each creature also needs a drawing: a function in `SPR2` (`js/gfx/sprites.js`) and a head height in `HEAD`.
- `AB` (`data/classes.js`): abilities by class. `use: t => {...}` is what happens, using the helpers in `js/game/abilities.js` and `js/game/effects.js`. `SUBS` are the paths, `TIERS` the talents (the fourth option of each tier is the combo talent from `COMBOS`).
- `RECIPES` (`data/crafting.js`): by profession, `[output, skill needed, {material: count}, perk key]`. `PERKS` are the mastery trees; `FORGE` turns a forging recipe into gear (`[item level, rarity, slot]`).
- **Profession tempo.** `TREQ` (`data/crafting.js`) is the skill a node tier needs: Act 1's tiers 0, 8 and 16, then 25, 40 and 55 for Acts 2 to 4, and 100 and 125 for Saga 2. `skillUp()` (`js/game/professions.js`) gives +2 up to 12 past a node's or recipe's requirement, +1 up to 30 past it, a 35% chance of +1 up to 45 past it, then nothing. So Saga 1's gathering stops at 100 (55 + 45), and its highest recipes (63) at about 108. A light gatherer ends Saga 1 near 75, a steady one near 90, a keen one near 100.
- `ACH`, `CURIOS`, `TUT` (`data/meta.js`): achievements are `[id, name, text, p => test]`.

## Adding things

- **An item**: add it to `ITEMS`. If it can be used, add its effect to `BUFF` or a case in `useItem`. To sell it, add it to a vendor list (`SHOP`, or `vendorDlg` in `js/ui/services.js`).
- **A creature**: add it to `MT`, draw it in `SPR2` with a `HEAD` entry, and place it with a `groups` entry in a land.
- **A villager**: add an `NPC({...})` to the land's `npcs`, and a line in `SAY` under the same `id`.
- **A quest**: add it to `QUESTS` (story order), with the giver's `id` in `g`. Kill, collect and gather objectives work on their own. For anything else, call `qev('obj', name)` where it happens.
- **A land**: create `data/lands/<id>.js` (`MAPS.<id> = {...}`) and `js/world/lands/<id>.js` (`prep<Id>` and `build<Id>`), and add both to `index.html` in their phases. Then reach it with a portal NPC or a `DEST` entry (`js/ui/dialog.js`), and optionally give it music (`MUSIC`), a colour grade (`GRADE`) and footstep dust (`DUST`).
- **A system reacting to the game**: `listen('questDone', q => ...)` and similar in your own file.
- **Anything**: run the checks below before and after.

## Hearthmoor, the tavern and the house

- `js/world/lands/village.js` paints the village (houses, named buildings, lamps, the palisade or the stone wall) and sets its walls. `secured()` (the siege is over) and whether the house is owned change the land; `villageSync()` runs on the way into Hearthmoor and `villageRefresh()` rebuilds the walls and repaints.
- The village's look is one vernacular, `VP` in `village.js`: four wall materials and four roof families, so new buildings should pick from it and make themselves distinct by shape and accent (shutters, flowers, signs). The street plan is data there too: `VPLAZA` (the square and the market), `VSTREET` (cobbled Market Street; the High Street is the main road `RD` inside the palisade, which now starts at the square) and `VLANES` (earth lanes as `[width, points]`, doorstep paths included). Every front door should reach a lane, and lanes should join up rather than stop in the grass. `villageWalks()` draws all of them as one path, which Winterfest uses to clear the snow off the streets.
- An NPC with `show` is only there when `showOK(show)` says so (`js/ui/village.js`): `'siege'`, `'home'`, `'!home'`, `'maren'`, or any flag.
- Indoor places are ordinary lands (`data/lands/interiors.js`, painted by `js/world/lands/interiors.js`) with a floor rectangle in `isl.r`. NPCs of kind `entry` are doors (`to`, `at`); kind `spot` is something to use in a room. `villageTalk` handles doors, the wardrobe and the bed; `villageDlg` adds the cards for the new trades to the dialog.
- The house is painted from `pl.home.deco`; `homeRepaint()` redraws it after a change.
- Tavern games play in the dialog panel with `dlgMode = 'game'` (`renderDlg` leaves it alone).
- Hirelings: one entity, `hire`, updated on `listen('tick')`, drawn with the other entities and labelled by `drawHireText`. Monsters ask `hireAggro(m)` (the Sellsword's taunt, `m.htaunt`) whether to swing at it instead of the hero. Kills shared with it give it experience and sometimes gear (`listen('kill')`). Gear tactics are looked up with `hireTac(id)` (strength, or 0) and `hireReady(id)` (for tactics on a cooldown); `hireTactics` runs the ones that fire on their own. Fear is `m.fear` (the monster runs from the hero) and Hunter's Mark is `m.markT`/`m.markX` in `dmgMob`. The party frame and gear panel are in `js/ui/hireling.js`.
- Combo talents on the action bar: `comboBadge(id)` in `js/game/progression.js` says what one button should show; `comboShow` and `comboTip` in `js/ui/hud.js` draw it.
- Everything is saved in `pl.home`: `own, deco, have, tok, hires (each with its own eq), hire, hbag, arms`.

## Region size, flavour and ambience

- Positions in the land data are the real ones: the resize was applied to the source (`data/lands/*.js`, quests, the painters' fixed points), not at load time. Painters scale their scatter counts with the land's area.
- `prepFlavour(M)` runs at the end of each region's prep: it picks spots (seeded, so a repaint matches), makes ground landmarks solid, and leaves off-path landmarks (lava, sea, sky) non-solid. `paintFlavour(w, M, props)` draws them from `M.flav` and adds their lights once. Because prep and paint both see the land in its original orientation, mirrored seeds need nothing extra.
- `drawAmbience(ctx, vw, vh)` is called from `render` after the gulls, in world space. It keeps its own small state (`AMBS`), resets when the region or Hearthmoor zone changes, and draws nothing with Screen motion off or during cutscenes. Soft blobs come from cached sprites (`softImg`), not per-frame gradients.

## Photo mode, bestiary, hireling stories, Winterfest

- Photo mode sets `PHOTO`: the main loop skips updates, `render` follows `PHOTO.x/y` instead of the hero, and it can leave out the hero and the world text. Its key and pointer listeners run in the capture phase and stop the game's own.
- The bestiary counts kills in `pl.best` (saved); `bestMul(m)` multiplies damage in `dmgMob`.
- Hireling talk (`hireSay`) draws a bubble in `drawHireText`. 'travel' is emitted before the land changes, so arrival lines wait (`hire.pend`) until the hero is there. Personal quests are ordinary quests from Rook (`QUESTS.push` in `data/hirelings.js`) with 'obj' objectives sent by `hireQuestTick`; `lmPos` finds the landmark (allowing for mirrored lands); the 'questDone' event gives the heirloom.
- Winterfest: `festOn()`; NPCs with `show:'fest'`; `prepWinter`/`paintWinterGround`/`paintWinterProps` are called by the over land's prep and painter; `vilKey()` includes the festival, so the village repaints when it starts, ends or is switched in Settings. Frostbells and the gift round live in `pl.home` (`bells`, `wf`).

## Acts and power levels (`data/acts.js`)

- `ACTS` lists Saga 1's four acts with their level bands; only acts marked `built` can be reached. `capNow()` is the highest level the build allows: the next act's first level, or 20 while Saga 2 is unbuilt. `landBuilt()` shuts portals into Saga 2's lands (`LANDS_LATER`: sea, sky, Cinderreach, the star; they carry a `later` line to say why), and `qBuilt()` hides quests of later acts. `allDone()` counts only built main quests. A quest names its act with `act`, or takes it from its classic level (Act 1 is everything below the sea's Lv 12). Each act's first quest sits one level below the act's band (6, 11, 15): the act flag is the real gate, so a hero who ends an act a little short is never stuck.
- **Power levels.** Every monster, quest, item, price and stat formula was tuned on the classic 30-level scale, where Act 1 ran to Lv 12. Sagas levels are fewer and each is a bigger step, so those numbers keep their classic meaning as *power*, and the player sees the new level. `PW_BAND[n]` is the power where level n begins; `PW[n]` (the middle of the band) is the power a hero of level n fights with, read through `PLV()`. Monsters roll their classic power as `m.pw` and show `m.lvl = lvNew(m.pw)`; quests keep `q.pw` and show `q.lvl`; items store power in `it.lvl` and show `lvNew(it.lvl)`. Stats, XP, gold, prices and loot all use power; level gates and unlocks use the shown level. Data files keep their classic numbers, so they still diff cleanly against the archive.
- **Pacing.** Act 1's bands come from the middle curve: each level takes 8% longer than the one before, 4.3 minutes for the first, about 32 minutes to Lv 7. `XPN[n]` is the classic XP between two band edges, so the same quests and kills carry a hero to each level at the same point in the story. `XPN_OLD` is the classic table (hirelings still use it). Acts 2 and 3 use the bands set below; Act 4's are a placeholder until it is built.
- **The aspect thread.** Each act's last quest (`ACTS[n].quest`) has the hero carry Maren a warden's aspect; finishing it calls `endAct()` (`js/game/story.js`). The aspect is an `aspect` object shown only while its quest is active (`showOK`), taken with `takeAspect()`. `ACT_END[n]` holds what happens at the well: Act 1 reopens the village (the North Road's gate); Act 2 starts the siege, and the siege's end calls `closeAct(2)` and reopens the village again (the West Road's gate); Act 3 reopens it once more (the South Road's gate); Act 4 sets `vanishReady`, so Maren goes missing the next night the hero spends in Hearthmoor (`checkVanish()`). The classic finale follows unchanged: Ysolde's "Down the Well" (now `act: 4`, level 20), the descent maze, Maren in her sanctum, `victory()` and the `end` cutscene. Handing "Down the Well" in calls `closeAct(4)`, which ends Saga 1. `closeAct()` names the next act, says it is still being built, or, past the last act, ends the saga.
- **Content written for Sagas** gives its level directly: a creature's `nl: [lo, hi]` (its power is the middle of each level's band) and a quest's `nl`. Classic data keeps classic levels as power. From level 7 the XP table is set directly (each level 14.5% more than the one before, from Act 1's last); Acts 2 to 4 carry power from 12.5 to 20 (smaller steps than Act 1's), and Saga 2 from 20 to 30.
- **Unlocks.** A level gives one talent or one ability, or a plain buff; 20 and 30 may give more. Abilities unlock at 2, 3, 4, 8 and 14 and talent tiers at 5, 10 and 15, each through one of **Varn's lessons** (`data/lessons.js` makes a quest per unlock level, `lesson2` to `lesson15`, which starts on its own at that level; `js/game/lessons.js` runs the spar). `abKnown(a)` and `tierKnown(lv)` replace the old level checks: an ability or tier below 20 is known once `pl.learn[lv]` is set. In a spar Varn (`champion` with `m.spar`) takes 3% of what you deal and dodges 45%, hits for about 7% of your health, and talks; `sparGuard` ends the spar instead of any blow that would take you under a sixth of your health. The Trial of the Yard is the last lesson, at 20, with every lesson as its `req`: Varn fights for real, and winning opens the level 20 talent and the path. Heroes from before the lessons keep what their level gave (`lessonsInit`). The lesson quests' names and texts are getters, written for the hero's class.
- **No level gates on quests.** A quest's level is a recommendation, shown in red when it is above you; only Varn's lessons (`lvgate`) wait for a level.
- **Aspects lie where their warden falls** (`ACTS[].boss`; `showOK` in `village.js`), whether or not anyone has asked for them. Taken early (`pl.fl.earlyN`), the aspect quest's other words (`textEarly`, `doneEarly`, chosen by `qTx`) greet it, and any quest asking you to kill a boss already dead is credited when you take it.
- **Fog of war** (`js/gfx/fog.js`): Saga 1's lands start dark. A 40 px grid per land (`pl.fog`, saved as bits) records where you have been: above ground a radius round you, underground only what your light shows. Mapped ground shows dimmed, with its people and landmarks; creatures show only near you (`fogHide`, also used by `unseen`, so you cannot click or auto-target them either). The village is mapped from the start. The minimap is fogged the same way. The 3D view is not.
- `tools/balance.js` rings a warded boss's bells the way a player would (the Gravewarden's ward breaks only that way; before, the simulator fought it warded throughout). Fights on Hearthmoor's map need open ground: the harness puts them at (900, 1500) in the fields.
- `tools/balance.js` builds its simulated heroes' gear and draughts from power. To compare fights with the archive, simulate a classic fight at level L and a Sagas fight at `lvNew(L)`.

## Hearthmoor and the acts' own maps (`x0`, `y0`, `M.edges`)

Saga 1's world is one set of coordinates cut into four maps, so no one picture holds it all (it was one 7428 by 4900 canvas, about 146 MB, too big for a phone):

| Map | Data | Extent (x, y) | Size | Holds |
|---|---|---|---|---|
| `over` | `data/lands/over.js` | -700 to 3628, -700 to 2500 | 4328 by 3200, about 53 MB | the village and Act 1's lands, and the start of each later act's way, each 700 deep (`INTRO`): the Northwood (y -700 to 0) and the Greywood (y 1800 to 2500), both only as wide as the village (x 0 to 1252), and the Hill-Foot (x -700 to 0) |
| `green` | `data/lands/green.js` | 0 to 3628, -1600 to 30 | 3628 by 1630, about 23 MB | Act 2: Fellstead, the Elderwood with the Clearcutters' burnt ground, the Greenheart; the old forest's treeline along its bottom, with the North Road's gap |
| `hills` | `data/lands/hills.js` | -3800 to -1400, -1600 to 3300 | 2400 by 4900, about 45 MB | Act 3: the crags, the moors and Stonemoot, the downs and the High Cairn |
| `south` | `data/lands/south.js` | -1400 to 3628, 1600 to 3300 | 5028 by 1700, about 33 MB | Act 4: the Greywood's grey end, the burnt ravine and its bridge, Lastwell, the barrens, the flats, the camp, the crater |

Everything in the acts keeps its world coordinates, so a person, a quest's `explore` spot or a guardian's echo stone moved maps only by changing its map id (`map:` in `data/quests.js`, `GUARD[k].map`). The intros are their own ground, painted for Hearthmoor's map, so they overlap the act maps' coordinates: the Northwood (y -700 to 0) lies where the Greenmarch's south band does, and the Greywood (y 1800 to 2500) where Lastwell does. Crossing an edge keeps your place along it and puts you just inside the other map's facing edge, so the two need not line up. The Greywood's grey end is also the south map's top band (y 1600 to 1800, above the ravine; `GW_T` in `js/world/lands/greywood.js` gives each band its share).

- **The Greenmarch's corruption** (`js/gfx/blight.js`): `blightAt(x, y)` (0 to 1) falls off from the Greenheart grove (`NGROVE`), with two runners west (`BLIGHT_RUN`) and a noisy edge. `paintBlight` puts rot, veins and pustules on the ground under the trees (called from `paintNorth`), `blightWash` multiplies a small smoothed mask of it over the whole picture so the trees sicken too, and `paintBlightTop` adds thorn growth in the worst of it. Ambient motes become spores there (`blightMote`, `render.js`) and the screen takes a faint tint (`blightTint`). When Thornheart dies the picture is repainted with only grey scars (`BLIGHT_SCAR`).
- **The Burnt South's steam** (`js/gfx/steam.js`): `steamAt(x, y)` (0 to 1) is thin on the barrens, thick on the Glass Flats, thickest at the crater and light at Lastwell, rolling in and out over time (`steamBreath`). Vents are painted on the ground (`paintSteamVents`), their plumes and drifting banks are drawn in the world (`steamWorld`), and a pale haze closes in round the hero (`steamDraw`). It is only a picture: creatures see as before.
- **The intros** (`js/world/lands/intros.js`): `INTRO` sets their depth (700) and the village's width (x 0 to 1252). The Northwood has its own trees and road (`M.itrees`, `nwRoadX`); the corridors' open sides are walls of trees, dead trees or rock (`INWALL`), and the ground beyond them (above and below Act 1's lands, and below the Hill-Foot) is solid thicket and rock. The Hill-Foot is the hills' own painter, clipped at x -700.

- **Walking between maps** (`js/world/edges.js`). `M.edges` lists the edges you can walk off: a side (`n`, `s`, `w`, `e`), the stretch along it and the map it leads to. Walking off one shows a loading screen with the place's name (`loadScreen()`), builds the next map if it needs to, and puts you at the matching spot just inside the facing edge (`edgeArrive()`, on open ground). The edge zones (`EDGE_HIT`) sit inside the hero's movement limits (`player.js` holds the hero 50 from the top edge and 20 from the others). Only one of the four big maps keeps its picture at a time (`BIG_MAPS`): the others are let go before the next is built, so a phone holds one. The Return Rune and the waystones go through the same loading screen (`loadTravel()`).
- **The acts' gates stay at the village.** The North Road's fallen oak, the West Road's rockslide and the South Road's gate in the hedgerow at the bottom of the fields (`BORD.field`, shut until Act 3 ends, flag `act3`) are all on Hearthmoor's map (`BORDERS` in `border.js` says which borders each map has), so an act's map is reached only once its intro is open. On an act's own map a border is always open (`bOpen`): the Greenmarch has the same treeline at its bottom, with the oak already sawn.
- **Waystones at each act's hub** (Fellstead, Stonemoot, Lastwell): each act map has its own `way` stone, listed in `DEST` (`js/ui/dialog.js`) with `v:<map>`, which opens once you have been to that map (`pl.visited`).
- **One painter per land, used by every map that shows it.** `west.js` paints the hills both for their map and for the Hill-Foot; `greywood.js` paints the Greywood for both maps that show it. Each painter draws in world coordinates over its own extent (`HX0`, `HY0`, `HYE`, `SXE`), and the map's canvas keeps only what falls inside it. Each map's preparation does the same and then `clipSol()` drops the walls beyond its edges. The builders are `prepOver`/`buildOver`, `prepGreen`/`buildGreen`, `prepHills`/`buildHills` and `prepSouthMap`/`buildSouthMap`.
- `M.fw` and `M.fh` on Hearthmoor are the classic land's width and height, which its own painter, flavour, Winterfest snow and spawn seeds keep using, so the old ground paints exactly as before. The open land's left and top edges are `WX0` and `WY0`; the camera, the world image, the minimap, the player's bounds, photo mode, the walk test and the nav grids (`fg`/`ng` carry `ox`/`oy`) all count from them.
- **Old saves.** A hero saved in an act's land is moved onto its map, the act maps take their explored ground from the old Hearthmoor fog, and an act whose first quest is done keeps its hub's waystone (`mapv`, `js/game/saves.js`). Ground trimmed from the intros (`mapv` 2) belongs to the act it led into, and a hero saved anywhere no longer open comes out at the nearest open spot (`openNear()` in `nav.js`). Saved fog records its grid's size and corner (`'@' + id`), so a grid saved at another size is moved across cell by cell (`fogOf()`).
- The 3D view has no builders for the three act maps yet, so they show in 2D.

- `js/world/lands/north.js` paints and prepares the Greenmarch (its border with the old forest, and the North Road's fallen oak, are `border.js`; the oak lies there until Act 1 ends: `vilKey()` includes it, so the village repaints when it goes), Fellstead's camp, the Elderwood with the Clearcutters' burnt ground, and the Greenheart grove. Its trees are its own (`M.ntrees`: pines, oaks, giants). Its zones come from `zoneF` in `data/lands/green.js` and carry no `x`.
- Thornheart's fight: `BAI.rootward` (roots in three marked circles) and `MECH.rootward` (rootlings at two thirds and one third that heal it while they stand).
- `js/world/lands/west.js` paints and prepares the Lost Hills (its border, and the West Road's rockslide until Act 2 ends, flag `act2end`, are `border.js`). The Hill-Foot (x -1400 to 0, on Hearthmoor's map) is the way in, with the Watch's camp by the gate; west of `HILLX`, on the hills' own map, the hills run its full height in three bands by y: the **Greyback Crags** (snow, scree, grey rock and tarns, y below 250), the **Heather Moors** (Stonemoot deep in them) and the **Barrow Downs** (barrows, down to the High Cairn). Stonemoot kept its old layout and moved as a whole (`WDX`, `WDY`, `wAt()`). Roads: the West Road to Stonemoot, its north and south roads, and two drovers' tracks off the West Road (`WROAD_C`, `WROAD_D`) to the crags' and the downs' far cairn stones; waymark cairns stand at each bend. The hills' outer edges are peaks (`WEDGE`), and the north-west mountain gets a western foot above the crags. `M.calm` (data) keeps ordinary creatures out of Stonemoot and the Watch's camp (`spawnMap`). Its rocks are `M.wrocks`; the tarns are `WTARNS`. It reuses `trail()` from north.js for its roads and defines `wander()`, which `border.js` uses too.
- **Fishing pools.** `POOLS` (`js/world/lands/over.js`) puts a pool in Thornwood, one in the Elderwood and two brine pools by Lastwell, painted by the land they are in (`paintPools(w, kind)`), solid, with trees kept off them; the hills have their tarns. The fish in them are in each map's data, each on its act's rung of `TREQ`; each map lays walls only for the pools on its own ground (`prepPools()`).
- **Gathering nodes** are drawn per material (`NODE_LOOK` in `js/gfx/sprites.js`), so each act's herbs and ore look like the land they grow in; Saga 2's materials keep the plain drawing.
- **Honour duels.** A creature with `duel: 1` yields at 15% health (`combat.js`): it leaves the fight as a kill for quests, says it yields, and drops no loot. The Trial of Hands uses them.
- Stonesong's fight: `BAI.cairn` (stones fall in marked circles, one big and two small) and `MECH.cairn` (at two thirds and one third she is warded and sings up three Singing Stones that do not move; break them to open her again). `tools/balance.js` sends its simulated hero after a warded boss's adds, as a player following the banner would.
- `js/world/lands/south.js` paints and prepares the Burnt South (its north border, a ravine with a standing bridge, is `border.js`; Act 4's gate is the South Road's gate on Hearthmoor's map): Lastwell's well and huts, the Ashfall Barrens' dead trees (`M.strees`), the Saint's chapel, the Glass Flats, the Ashborn camp's palisade and Lio's cage, Starfall Crater with its boulder rim (`M.srim`, open on the road side and the east), the red mesas to the east and broken rock to the south.
- `js/world/lands/border.js` makes the borders natural instead of walls. Each runs along a wandering line (`BORD`, `wander()`, straightened near its road); `BORDERS` says which each map has. On Hearthmoor's map: the old forest's treeline into the Northwood, a hill-foot of boulders and gorse along x 0, and a hedgerow along the bottom of the fields (`BORD.field`). In the south map, a burnt ravine along y 1800 with its bridge; in the hills and south maps, the ravine down x -1400 between the Barrow Downs and the ash (`BORD.downs`, no crossing). Each act's block on Hearthmoor's map (`bBlock`) is a fallen oak, a rockslide or a barred gate, gone once the act before is done. The north-west mountain gets foothills over both its straight edges (`MFOOT`). The ground of each side is feathered across the seam. Solids are rows of overlapping circles, not rectangles: rectangles test strictly, so rows of them leave one-pixel seams.
- The Glass Saint's fight: `BAI.prism` (fans of three light beams, and every third time a nova round her feet) and `MECH.prism` (three Burning Prisms at two thirds and one third, each firing its own beam until broken; breaking them all exposes her). A beam is `lightBeam()` in `mobs.js`: a line of small marked circles. `tools/balance.js` breaks prisms the way it breaks wards.
- `showOK()` also takes `'!a|b'`: shown while none of those flags is set (Lio's cage, before you decide his fate).
- **Renames.** Four gathering materials took names that fit where they are now found: Moorsage and Cairnsilver (the Lost Hills), Ashthistle and Starfall Iron (the Burnt South), with the things made from them. `MAT_RENAME` in `saves.js` rewrites old names in saves, the bank and save codes as they are read. Act 3's "Kites over the Flock" is now `flock` and Act 4's "Lamp Glass" is `lampglass` (both first shared an id with a classic quest); `migrate()` moves an old `kites` entry across.
- `ashZone()` (`rules.js`) names the Ashen Hollow and Grimmaw's Barrow exactly, so the Hollow's day-and-night rule stays out of the Barrow Downs.

## Return quests, fixed rewards, the quest log's groups

- **Return quests** (`data/returns.js`, `js/game/returns.js`): `rt2`, `rt3` and `rt4`, one per act from Act 2, each in an earlier act's land. Their objects are NPCs pushed into those lands' `npcs` (kinds `bloom`, `songstone`, `cairn`, `brazier`, `barrow`; `rtTalk`, in `openTalk`, handles them) and shown by `showOK('q:quest/flag')` (`rtShow`). The summoned foes (`rotgut`, `ashwight`) carry `match`, so they come at the hero's level, and `RT_SUMMON` brings one back on the `travel` event if the hero left before it fell. Half-sung songs and half-fought braziers reset on travel.
- **Fixed quest rewards** (`qRewardTier`, `qRewardItem` in `js/game/quests.js`): a quest's tier is the loot ladder's at its point in the story (`QTIER_LV`, the level of each ladder boss's quest; a quest that kills the boss gives the tier it unlocks), its item level one above the quest, and its rolls seeded by the quest and the class, so the dialog shows the very item.
- **The quest log** groups active quests by `qFrom(q)`: the land the giver stands in (indoor places count as Hearthmoor) and the zone there.

## Saga 2's prologue: the Fen Road and Mirenhalt

| Map | Data | Painter | Size | Holds |
|---|---|---|---|---|
| `road` | `data/lands/road.js` | `js/world/lands/road.js` | 2600 by 1100 | the Fen Road: a causeway (`FEN_CAUSE`, walkable segments) through frozen fen, firm ground (`FEN_FIRM`, walkable ellipses), the six wagons and the felled alder |
| `capital` | `data/lands/capital.js` | `js/world/lands/capital.js` | 2800 by 2000 | Mirenhalt's Market Gate district: walkable rectangles (`CAP_WALK_R`) for the district, the gate, the bridges and the piers, and the Fen Road's causeway outside the gate (`CAP_WALK_B`); everything north of the inner wall (`CAP_IN`) is the rest of the city, painted |

- **The journey** (`js/game/caravan.js`): `showOK('cvHome')` puts Wenna, five wagons in a ring (kind `wagon`, drawn by `drawWagon`) and a cookfire in the meadow south of Hearthmoor's Training Yard once `missing` is done. `SYS_ACT.cvRide` plays `CUT.caravan` and loads the road. On arrival `cvReset` arms the ambush (`CV`); walking near the tree or waiting 40 seconds starts it. Ambush creatures (`eelknife`, `fenbolt`, `snatcher`, `sevblade`, `hesk`, in `data/saga2.js`) are marked `m.cv` and `m.siege` (always engage, never leash or respawn) and live in no land's groups, so they take no Sagas multiplier (their base numbers carry it; `home: 'road'` gives them the bestiary's Fen Road chapter). Snatchers use their own state (`snatch`, then `flee`) until hit. The guards fight like the siege's allies. Hesk is a duel creature: he yields, `pl.fl.cvHesk` shows him bound, and `SYS_ACT.cvAsk` takes the three questions; `SYS_ACT.cvOn` plays `CUT.capital` and loads the city. Arrival is handled on the `travel` event, because `later()` timers are cleared by travel. `cvHold()` keeps the Return Rune and any other travel shut while the hero is on the road.
- **Waystones**: `wayList()` (`js/ui/dialog.js`) lists only Hearthmoor from Mirenhalt's stone, and only Hearthmoor's stone lists Mirenhalt.
- **Sevari** (`js/game/lang.js`): `langTalk(n)` (called from `capTalk`, first in `openTalk`) picks the speaker's next unheard line and `sevHeard` learns one word from it (`sevLearn`: the most frequent unknown word, by `SEV_FREQ`); `langSay(n)` renders it in the dialog (`sevRender`), with Teodor's version when `teodorNear()`. `sevCatch()` exposes a mistranslation once every word of the line is known. A Sevari speaker is any NPC with `lang: 'sev'` and lines in `SEV_LINES`. Saved in `pl.lang`.
- **Quests**: the prologue's quests carry `pro: 1`. `qBuilt` lets them through although their act (5) is not built, and `allDone()` ignores them, so Saga 1's ending (which waits for every main quest) is unchanged.
- Both maps are in `outdoors()` (day, night and weather: snow, fog or rain), `BIG_MAPS` (only one big picture at a time), `GRADE`, `MUSIC` and `DUST`. Neither is fogged.

## Saves

`serial` in `js/game/saves.js` decides what is saved. Saves are versioned (`v`), and `migrate` upgrades old ones. Story progress is a set of flags in `pl.fl`, and quest state is in `qs`. Fixes for saves from older versions run at the end of `newChar`. When you add saved state, give it a default for old saves.

## Checks and tests

- **Code checks**: `cd tools/check && npm install && npm run check`. Reports names used but never defined, top-level names nothing uses, and functions replaced from another file. `npm run format` formats the code (Prettier; the `data/` files keep their packed one-entry-per-line layout).
- **Golden master**: `tools/golden/record.py` plays a long scripted game that comes out the same every time: every class, every quest, every land and seed, bosses, the siege, crafting, saving and loading, and the phone layout. It records the state and a screenshot at about 420 points. Record before a change and after it, then run `tools/golden/compare.py before after`. For a pure clean-up, nothing should differ. For a deliberate change, the report shows exactly what changed. Instructions are at the top of `record.py`.
- **Balance**: open `index.html?sim` and read the console (see README).
- **Shipping**: `python3 tools/update_sw.py` refreshes the offline cache list, and `python3 tools/build_single.py` makes a one-file copy.

## Toward a 3D version

The simulation and the picture are already mostly apart:

- **Simulation, reusable as is**: `data/`, `js/game/`, `js/world/nav.js`, `travel.js`, `time.js` and `seeds.js`. Positions are on a flat ground plane (x, y), with height carried separately where it matters: `lift` while gliding, and `vert` lands whose zones run up and down.
- **Presentation, to replace**: `js/gfx/`, `js/world/terrain.js` and the `build` half of each land builder. The `prep` half (walkable shapes and lights) is shared.
- **The seams**: game code calls a small set of effect helpers by name: `ft` (floating text), `burst`, `ring`, `beam`, `slash`, `bolt`, `glowFx`, `sfx`, `banner` and `log`. A 3D renderer can keep those names and draw them its own way. Hit reactions are data (`hitT`, `hurtT`), the camera is one function (`camFollow`), shadows assume one sun (`SUN`), and the per-land colour grade (`GRADE`) maps to post-processing.

### Sight lines underground (`js/gfx/sight.js`)

In every dark land (`MAP.dark`: the Glimmerdeep, the Crypt, Beneath the Well, the Ember Sanctum and the cave secrets) the hero sees only what their light reaches and what no wall hides. 240 rays are cast from the hero through the walk grid (`M.fg`), stopping a little past the first wall so wall faces show; solid props (pit-props, pillars, outcrops) stop them too. Each of the land's lights (`MAP.lights`) has its own patch, worked out once per land shape. The darkness is drawn into a quarter-size canvas and scaled up, which softens the edges. `unseen(e)` hides monsters (and their labels, health bars and minimap dots) from clicking, Tab-targeting and abilities' automatic targeting; portals, waystones and glimmer lamps always show. In the Glimmerdeep the reach follows the Light meter (`sightR`).

The dark itself (`rules.js`, `HAZ.darkHurt/darkRamp/darkMax` in `data/world.js`): at zero light the bite starts at 3% of max health a second and grows by 0.75% each second to 12%; natural healing stops (it counts as being in a fight) and you move 15% slower (`inDark`, `moveMul`).

### The 3D view, experimental (`js/gfx3d/`)

Kept as a backup for future work (git tag `3d-backup`); the 2D game is the one being developed. It predates the wider Hearthmoor and the larger regions: its hand-placed props (`hearthmoor3d.js`, the column and spire lists in the other land modules) still sit at the old positions, and it draws none of the new flavour or ambience.

Settings > 3D view (experimental) (or `?3d` at the end of the address) switches every land to a 3D view in an "HD-2D" style. It is a second way of drawing the same game, and it changes nothing in the game itself:

- `view3d.js` holds the camera, sun and moon, the light pool, the hero's lantern, the frame, and click picking. The main loop asks `R3.frame()` first, and it returns `false` in lands it can't draw yet, so the 2D view draws those. Pointer input asks `R3.toWorld()`. The 3D camera shares `camFollow` with the 2D view for depth, but works out its own left and right limit: the lens sees less ground across than the flat view, so it follows the hero up to `EDGE` (70 units) past a land's side edges instead of stopping where the flat view would. The mouse wheel zooms; Settings has the camera angle (`SET.v3angle`) and the blur (`SET.v3blur`).
- Each land module returns `{ group, update, lamps, glows, props, smoke, fires, picks, water, hide, env }`. `fires` are flames to draw, `picks` pair a 3D-built object with the character it stands in for (so clicking the windmill or the lighthouse still reaches them), `water` is the water's height (for fishing ripples), and `env` can set the fog and ground-light colours. Lamps are data (`{x, h, y, col, dist, base, always, k}`), not lights: the view gives its five real lights to the lit lamps nearest the camera each frame. `env.dark` marks an underground land: no sky, black fog, and the hero's lantern reach follows the game's Light meter.
- `hearthmoor3d.js` paints the ground with `buildOver(..., { ground: true })` and builds the houses (tiled roofs in several colours, chimneys that smoke), the inn, bank, stalls, well, forge, windmill, lamps, fences, stones and trees where the 2D painter puts them.
- `deep3d.js` paints the ground with `buildDeep(..., { ground: true, out })`, which also reports where the lamps, crates, carts and ore go. It raises rock walls from the same shapes the game walks on (`M.isl`), so walls stand exactly where you can't walk, and adds timber supports, lamps, carts, the camp fire, the river and glowing ore.
- `sea3d.js` paints the ground with `buildSea(..., { ground: true, out })` (which also reports where the sea rocks and Gullet's teeth go). The isles are flat where you walk and shelve into a seabed under the water; bridges are plank decks on posts, the sandbars rise at low tide and the low bridge sinks at high tide (`MAP.tide`), and there are palms, the wreck, the lighthouse (lamp and sweeping beam once lit) and Gullet's Maw.
- `terrain3d.js` holds the shared building blocks the later lands are made of: `paintGround` (the land's 2D painter in its `{ ground: true, out }` mode), `field` (where you can walk, on a grid, with distance to the floor), `caveHeights` (walls rise round the floor, kept low on the south side of a room so you can see into it) and `isleHeights` (the edge falls away), `heightMesh` (the grid as one mesh; steep faces take a brick, block, rock or layered-cliff texture by world position), `topDisc` and `underside` (a floating isle's top and the rock hanging under it, a cliff column, or a mound), `lava`, `dome` (a starry sky sphere) and `Kit` (wall torches, crates, barrels, pillars, mine lamps, braziers, glowing crystals, each registering its light).
- `dungeons3d.js` (Hollowroot Crypt, Beneath the Well, the Ember Sanctum), `sky3d.js` (floating isles, cloud bridges, a cloud sea below), `cinder3d.js` (rock and road in a lava sea, crust paths, spires, vents, the Rift Camp), `star3d.js` (crystal isles in a starry void, glass bridges, dream bridges that turn solid while you dream) and `secrets3d.js` (all ten secret places, by theme) are built from those blocks. Every 2D painter they use has the same `{ ground: true, out }` option; in the 2D game nothing about the painting changes (tests/landhash checks every land's drawing commands).
- `water3d.js` is one water shader for the pond, the cave river and the sea. Each surface has a depth map (0 means no water there); depth sets the colour, how see-through it is and where foam laps the shore, and a few moving ripples catch the sun.
- `util3d.js` has the shared material (`std`), painted textures, the glow texture, and the **cutaway**: every prop's shader drops the pixels that stand between the camera and the hero, so roofs, the windmill and cave walls open around them.
- `actors3d.js` paints each character the camera can see with its own 2D sprite, at 192 px, into a cell of one atlas, and stands it up as a card that casts a shadow and has a soft round shadow under it. Only changed cells are sent to the graphics card. The card shader adds the HD-2D finish from the sprite's shape (a dark outline, and a rim of light on the sun side tinted by the land's light). Moving characters near the hero are repainted about 24 times a second, idle or distant ones about 6, at most 14 cells a frame; between repaints the cards still move, breathe, flip when they turn and lunge. Glows a sprite stamps are recorded and drawn by `fx3d.js` as soft halos. A land's `hide` set skips characters it builds in 3D itself (the windmill).
- `fx3d.js` shows the game's effect lists in the scene: danger zones, rings, arcs and ripples as ground decals (one small shader); projectiles, lamp glows, portals, smoke and flames as sprites; particles and zone motes (ash, spores, fireflies) as points. Lightning, shields, stun stars, combo pips, gulls, the escort's health bar and race-ring numbers stay flat on the 2D canvas, placed at their 3D positions.
- Quest and boss markings (defend zones, run rings, stealth cones, boss threads) are drawn by their own 2D functions into a texture laid on the ground (`drawGroundLayer`), so new ones appear in 3D without extra work.
- `post3d.js` adds the tilt-shift blur, which only the soft top and bottom bands pay for.
- **Speed**: Settings > 3D quality picks a level from `QUALITY` in `view3d.js`: High (1536 shadow map, edge smoothing, five lamp lights, up to 1.5 pixels per screen point), Balanced, the default (1024 shadows, no edge smoothing, four lights, 1.25 px) and Fast (no shadows or blur, two lights, 1 px). The sun's shadows are drawn only when the view's centre crosses a 96-unit grid line or the land changes (nothing that moves casts a sun shadow), so most frames skip the shadow pass. The render scale steps down after two slow seconds and back up only after five smooth ones, never straight back to a level it just left (each change rebuilds buffers, itself a hitch). Character repaints are capped at eight a frame and go straight from a memory-backed canvas to their cell on the graphics card.
- **Measuring**: Settings > Show frame rate (or `?fps` in the address) shows frames per second, the slowest frame of the last second, and in 3D the milliseconds spent on characters, effects, sending the scene and the 2D overlay. The graphics card's own time isn't included: if those numbers are small but the frame rate is low, the graphics card is the limit and a lower quality level helps.
- Names, health bars and numbers come from the 2D view's `drawWorldText`, given a 3D projection instead of the 2D one. Weather comes from `drawWeather`, which is screen-space in both views.

Three.js is loaded from a CDN, pinned to one version (`three.js`), and only once the view is switched on. Each land is built once per world seed (seeds move bridges and props). To add a land, write its builder next to `deep3d.js` (give its 2D builder a `ground` option first, as `buildOver` and `buildDeep` have) and add it to `LANDS` in `view3d.js`.
