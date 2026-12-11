/* ---------- achievements, curios (cosmetics, pets, novelties), class tutorials, gravestones ---------- */
const ACH=[['first','First Blood','Defeat your first enemy.',p=>p.st.kills>=1],['hunter','Hunter','Defeat 100 enemies.',p=>p.st.kills>=100],
 ['slayer','Slayer','Defeat 500 enemies.',p=>p.st.kills>=500],
 ['trained','Drilled','Finish your class training with Drillmaster Hask.',p=>p.tut&&p.tut.done===1],
 ['lvl5','Finding Your Feet','Reach level 5.',p=>p.lvl>=5],['lvl10','Seasoned','Reach level 10.',p=>p.lvl>=10],
 ['lvl20','Legend of Hearthmoor','Reach level 20.',p=>p.lvl>=20],
 ['talent','A Choice Made','Choose your first talent.',p=>Object.keys(p.tal||{}).length>0],
 ['crypt','Crypt Delver','Defeat the Gravewarden in Hollowroot Crypt.',p=>p.fl.crypt],
 ['grim','Kingslayer','Defeat Grimmaw, the Hollow King.',p=>p.fl.grim],['vein','Crystal Breaker','Defeat the Vein Mother.',p=>p.fl.vein],
 ['gullet',"Serpent's Bane",'Defeat Old Gullet.',p=>p.fl.gullet],['roc','Stormbreaker','Defeat Skarnwing.',p=>p.fl.roc],
 ['secret','The Last Keeper','Find the secret ending.',p=>p.fl.maren],['pages','Archivist',"Find all six Warden's Journal pages.",p=>p.pages.length>=6],
 ['q10','Helping Hand','Complete 10 quests.',p=>p.st.quests>=10],['q30','Pillar of the Community','Complete 30 quests.',p=>p.st.quests>=30],
 ['craft','Artisan','Craft 10 items.',p=>p.st.crafts>=10],['fish','Angler','Catch 25 fish.',p=>p.st.fish>=25],
 ['herb','Green Thumb','Gather 40 herbs.',p=>p.st.herbs>=40],['ore','Rockbreaker','Mine 40 ore.',p=>p.st.ores>=40],
 ['rein','Master Smith','Reinforce a piece of gear to +3.',p=>Object.values(p.eq).some(i=>i&&i.rein>=3)],
 ['mount','Saddled Up','Buy a mount.',p=>p.mount>0],['peddler','Bells on the Wind','Meet the traveling peddler.',p=>p.fl.metPed],
 ['curio','Collector of Oddities','Buy a curio from the peddler.',p=>(p.curios||[]).length>0],
 ['oops','Learning Experience','Die for the first time.',p=>p.st.deaths>=1],
 ['bigcrit','Big Hitter','Land a critical hit for 300 or more.',p=>p.st.bigcrit>=300],
 ['travel','Wanderer','Visit every land.',p=>['over','deep','sea','sky','crypt'].every(m=>(p.visited||[]).includes(m))],
 ['rich','Deep Pockets','Hold 1,000 gold at once.',p=>p.gold>=1000],['ng','Once More, With Feeling','Begin New Game+.',p=>(p.ng||0)>0],
 ['siege','Defender of Hearthmoor','Drive the Cinderbound out of Hearthmoor.',p=>p.fl.siege],
 ['lore','Keeper of Stories','Learn the full story of every guardian.',p=>GUARD_ORDER.every(k=>GUARD[k].echoes.every(e=>(p.lore||{})[e.id]))],
 ['secrets','Off the Map','Find every hidden cache.',p=>Object.keys(p.fl).filter(k=>k.startsWith('sec_')).length>=SECRETS]];
const CURIOS={dye_tide:{n:'Tidewalker Dye',kind:'look',slot:'tint',v:'#2aa0c8',price:300,d:'Washes your clothes in sea-green and blue.'},
 dye_ember:{n:'Emberglow Dye',kind:'look',slot:'tint',v:'#e8582a',price:300,d:'Dyes your clothes the colour of banked coals.'},
 dye_gold:{n:'Gilded Dye',kind:'look',slot:'tint',v:'#e8c040',price:400,d:'A dye with real gold in it. Probably.'},
 dye_night:{n:'Midnight Dye',kind:'look',slot:'tint',v:'#5a4ab8',price:300,d:'The deep violet of the sky past midnight.'},
 hat_crown:{n:'Paper Crown',kind:'look',slot:'hat',v:'crown',price:225,d:'Folded from a very old map. Grants no authority whatsoever.'},
 hat_tall:{n:'Very Tall Hat',kind:'look',slot:'hat',v:'tall',price:275,d:'Taller than strictly necessary.'},
 hat_garland:{n:'Flower Garland',kind:'look',slot:'hat',v:'garland',price:200,d:'Fresh flowers that never seem to wilt.'},
 size_big:{n:"Giant's Gulp",kind:'look',slot:'size',v:1.22,price:375,d:'You grow a head taller. Enemies are not impressed.'},
 size_small:{n:'Pixie Salts',kind:'look',slot:'size',v:0.8,price:375,d:'You shrink to a more portable size.'},
 pet_firefly:{n:'Jarred Firefly',kind:'look',slot:'pet',v:'firefly',price:350,d:'A firefly that follows you everywhere and lights the way at night.'},
 pet_crab:{n:'Pocket Crab',kind:'look',slot:'pet',v:'crab',price:350,d:'A tiny crab with big opinions. It follows you sideways.'},
 trail_petals:{n:'Petal Pouch',kind:'look',slot:'trail',v:'petals',price:250,d:'You leave a little trail of petals as you walk.'},
 trail_sparks:{n:'Sparkler Boots',kind:'look',slot:'trail',v:'sparks',price:250,d:'Your footsteps throw harmless sparks.'},
 echo:{n:'Echo Charm',kind:'mod',price:550,d:'Your first ability has a 10% chance to echo for 30% extra damage.'},
 prism:{n:'Prism Lens',kind:'mod',price:400,d:'Your damage numbers shine in every colour, and critical hits throw confetti.'},
 chroma:{n:'Chromatic Ink',kind:'mod',price:350,d:'Your spells and projectiles take on the colour of your dye.'},
 bubble:{n:'Bubble Bounce',kind:'nov',cd:30,price:500,d:'Float inside a bubble for 4 sec, moving 50% faster. You cannot attack while bubbled.'},
 confetti:{n:'Confetti Popper',kind:'nov',cd:45,price:550,d:'A burst of confetti makes nearby enemies stop and dance for a moment.'},
 sheep:{n:'Pocket Sheep',kind:'nov',cd:90,price:600,d:'Summons a sheep for 15 sec. One nearby enemy would rather fight the sheep.'},
 gulls:{n:'Gull Whistle',kind:'nov',cd:40,price:450,d:'A flock of gulls swoops in and pecks your target for a little damage.'},
 pet_moth:{n:'Glowmoth',kind:'look',slot:'pet',v:'moth',d:'A soft violet moth that lights your way.',price:0,secret:1},
 trail_cloud:{n:'Cloudstep Charm',kind:'look',slot:'trail',v:'clouds',d:'Little clouds puff from your footsteps.',price:0,secret:1},
 hat_wing:{n:'Winged Helm',kind:'look',slot:'hat',v:'wing',d:'A helm with silver wings. Very dashing.',price:0,secret:1},
 dye_abyss:{n:'Abyss Dye',kind:'look',slot:'tint',v:'#2a6a7a',d:'Deep teal, like a grotto pool.',price:0,secret:1},
 hat_miner:{n:"Miner's Lamp Hat",kind:'look',slot:'hat',v:'miner',d:'A hard hat with a little lamp on the front.',price:0,secret:1},
 pet_gull:{n:'Pet Gull',kind:'look',slot:'pet',v:'gull',d:'A gull that follows you everywhere and judges you.',price:0,secret:1},
 dye_sunset:{n:'Sunset Dye',kind:'look',slot:'tint',v:'#e8745a',d:'The colour of the sky over Gull Stack.',price:0,secret:1},
 hat_helm:{n:'Brass Diving Helm',kind:'look',slot:'hat',v:'helm',d:'A round brass helmet with a little window. Breathing optional.',price:0,secret:1},
 dye_pearl:{n:'Pearl Dye',kind:'look',slot:'tint',v:'#e8e2f4',d:'The soft white of a river pearl.',price:0,secret:1},
 pet_salamander:{n:'Ember Salamander',kind:'look',slot:'pet',v:'salamander',d:'A little lizard of living coal. Warm to hold.',price:0,secret:1},
 trail_stars:{n:'Starfall Trail',kind:'look',slot:'trail',v:'stars',d:'Tiny stars fall from your footsteps and fade.',price:0,secret:1},
 pet_wish:{n:'Wishling',kind:'look',slot:'pet',v:'wish',d:'A small, sleepy star that follows you home.',price:0,secret:1},
 hat_ember:{n:'Ember Crown',kind:'look',slot:'hat',v:'embercrown',d:'A circlet of black iron with a coal set in the front.',price:0,secret:1},
 dye_molten:{n:'Molten Gold Dye',kind:'look',slot:'tint',v:'#f0a830',price:3000,d:'Real gold, melted down. Definitely real this time.',fine:'ilsa'},
 trail_embers:{n:'Ember Trail',kind:'look',slot:'trail',v:'embers',price:5000,d:'Glowing embers drift from your footsteps.',fine:'ilsa'},
 pet_phoenix:{n:'Phoenix Chick',kind:'look',slot:'pet',v:'phoenix',price:8500,d:'A fledgling firebird. It will grow into a legend. Not soon.',fine:'ilsa'},
 dye_void:{n:'Void Dye',kind:'look',slot:'tint',v:'#1a1430',price:3500,d:'The colour of the space between stars.',fine:'oona'},
 dye_starlight:{n:'Starlight Dye',kind:'look',slot:'tint',v:'#bfe0ff',price:4500,d:'Pale and shining, like the Hollow Star at dawn.',fine:'oona'},
 hat_halo:{n:'Star Halo',kind:'look',slot:'hat',v:'halo',price:7000,d:'A ring of starlight that floats above your head.',fine:'oona'},
 /* Sella the tailor, Hearthmoor */
 dye_heather:{n:'Heather Dye',kind:'look',slot:'tint',v:'#9a6ab8',price:350,d:'The soft purple of the moor in late summer.',fine:'sella',secret:1},
 dye_moss:{n:'Moss Dye',kind:'look',slot:'tint',v:'#5a8a3a',price:350,d:'Thornwood green. Hides grass stains beautifully.',fine:'sella',secret:1},
 dye_rose:{n:'Rosehip Dye',kind:'look',slot:'tint',v:'#c04a5a',price:350,d:'A deep berry red.',fine:'sella',secret:1},
 dye_linen:{n:'Bleached Linen',kind:'look',slot:'tint',v:'#e8dcc0',price:350,d:'Clean and pale. It will not stay that way.',fine:'sella',secret:1},
 dye_charcoal:{n:'Charcoal Dye',kind:'look',slot:'tint',v:'#3a3a40',price:450,d:'Smart, sombre and very slimming.',fine:'sella',secret:1},
 hat_beret:{n:'Velvet Beret',kind:'look',slot:'hat',v:'beret',price:500,d:'Worn at a jaunty angle, as Sella insists.',fine:'sella',secret:1},
 hat_tricorn:{n:'Tricorn Hat',kind:'look',slot:'hat',v:'tricorn',price:600,d:'Three corners, all of them pointing somewhere important.',fine:'sella',secret:1},
 hat_hood:{n:"Wayfarer's Hood",kind:'look',slot:'hat',v:'hood',price:650,d:'A deep hood for looking mysterious in taverns.',fine:'sella',secret:1},
 /* prizes at the Lucky Lantern, bought with tavern tokens */
 dye_clover:{n:'Lucky Clover Dye',kind:'look',slot:'tint',v:'#3aa870',price:0,tok:20,d:'Four-leaf green. Gus swears it helps at dice.',secret:1},
 trail_coins:{n:'Jingling Pockets',kind:'look',slot:'trail',v:'coins',price:0,tok:30,d:'Little gold coins tumble from your pockets. They are not real. Probably.',secret:1},
 hat_lantern:{n:'Lucky Lantern Cap',kind:'look',slot:'hat',v:'lanterncap',price:0,tok:40,d:'A cap with a tiny lit lantern on top. The tavern\'s highest honour.',secret:1}};
const TUT_START=[
 {ev:'move',d:'Walk around: use WASD or the arrow keys, or click the ground.',
  m:'Walk around: drag your thumb on the left half of the screen, or tap the ground.'},
 {ev:'target',d:'Click a training dummy to target it, or press Tab.',m:'Tap a training dummy to target it, or press the crosshair button.'}
];
const TUT_END=[
 {ev:'potion',d:'Drink a healing draught ({Q}). In a real fight, drink one before your health gets low.',
  m:'Drink a healing draught ({Q}). In a real fight, drink one before your health gets low.'},
 {ev:'talk',v:'hask',d:'Training done. Talk to Drillmaster Hask to finish.',m:'Training done. Talk to Drillmaster Hask to finish.'}
];
const TUT={knight:[
  {ev:'ab',v:'charge',t:'Rush a dummy with Charge ({1}). It needs a little distance, stuns, and gives you 20 Fury.'},
  {ev:'fury',min:30,t:'Fury is your resource. Keep attacking until your red Fury bar reaches 30. It drains away when a fight ends.'},
  {ev:'ab',v:'strike',t:'Spend Fury on Cleaving Strike ({0}), your main attack.'}
 ],
 sorcerer:[
  {ev:'ab',v:'fire',t:'Cast Firebolt ({0}) at a dummy. Stand still while casting: moving cancels the spell.'},
  {ev:'ab',v:'frost',t:'Hit a dummy with Frost Spear ({1}). It slows enemies so you can keep your distance.'},
  {ev:'range',min:160,t:'Sorcerers fight from range. Step back and hit a dummy with any spell from a few paces away.'}
 ],
 ranger:[
  {ev:'ab',v:'steady',t:'Fire an Aimed Arrow ({0}).'},
  {ev:'ab',v:'sting',t:'Poison a dummy with Viper Arrow ({1}). The poison keeps working while you reposition.'},
  {ev:'range',min:160,t:'Rangers win by keeping their distance. Shoot a dummy from far away.'}
 ],
 cleric:[
  {ev:'ab',v:'smite',t:'Cast Smite ({0}). Stand still while casting.'},
  {ev:'ab',v:'brand',t:'Burn a dummy with Holy Brand ({1}). It keeps burning on its own.'},
  {ev:'auto',min:3,t:'Between spells, your staff fires on its own. Stay on a target and let it fire three times.'}
 ],
 rogue:[
  {ev:'cp',min:3,t:'Use Quick Cut ({0}) until you have 3 combo points. They show as gold dots over your head.'},
  {ev:'ab',v:'evisc',t:'Spend your combo points with Finishing Cut ({2}). More points, more damage.'},
  {ev:'cp',min:5,t:'Now build all 5 combo points before you finish. Energy refills quickly.'}
 ],
 stormcaller:[
  {ev:'ab',v:'lbolt',t:'Cast Lightning Bolt ({0}). Stand still while casting.'},
  {ev:'chain',min:2,t:'Use Chain Lightning ({1}) near two dummies so it jumps between them.'},
  {ev:'range',min:160,t:'Stormcallers fight from range. Strike a dummy from a few paces away.'}
 ]};
const GRAVES=['Here lies Tomas Ashby, keeper of the lantern. His wife Maren tends the light now.','Old Wil Dunley. He kept sheep. The sheep kept him.',
 'Name worn away. Someone still leaves flowers.','Brenna Hask. She taught half of Hearthmoor to hold a sword.'];
