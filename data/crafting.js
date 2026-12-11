/* ---------- professions: trainers, tool tiers, recipes, mastery perks, forge gear ---------- */
const PROFS={herb:{n:'Herbalism',g:1,tr:'wren'},alch:{n:'Alchemy',tr:'wren'},mine:{n:'Mining',g:1,tr:'brannoc'},smith:{n:'Smithing',tr:'brannoc'},
 fish:{n:'Fishing',g:1,tr:'pell'},cook:{n:'Cooking',tr:'pell'}};
const TRAIN={wren:['herb','alch'],brannoc:['mine','smith'],pell:['fish','cook']};
/* Sagas: each act's materials sit a little below the skill a light gatherer has by then (Act 1 0, 8 and 16; Act 2 25;
   Act 3 40; Act 4 55), and Saga 2's start at 100. Skill gains fade 45 points past a node's or recipe's requirement
   (skillUp in js/game/professions.js), so gathering Saga 1's lands levels off at 100 and Saga 1's recipes, the
   highest at 63, at about 110: a steady gatherer ends Saga 1 near 90, a keen one near 100. */
const TREQ=[0,0,8,16,25,40,55,100,125];
const RECIPES={alch:[['Healing Draught',0,{Sunpetal:2}],['Mana Tonic',4,{Sunpetal:1,Ashbloom:1}],['Elixir of Might',10,{Ashbloom:2}],
  ['Elixir of Stoneskin',16,{Glowcap:2,Ashbloom:1}],['Swiftness Draught',25,{Heartmoss:2}],['Greater Healing Draught',28,{Heartmoss:2,Glowcap:1}],
  ['Superior Mana Tonic',40,{Moorsage:2,Heartmoss:1}],['Superior Healing Draught',45,{Moorsage:2,Heartmoss:1}],
  ['Flask of Fury',55,{Ashthistle:2,Moorsage:1}],['Flask of the Iron Wall',62,{Ashthistle:2,Glowcap:2}],
  ['Frost Tonic',102,{Glowcap:2,Moorsage:1}],['Starlight Elixir',110,{Starbloom:3}],['Ember Feather',130,{Emberroot:3,Starbloom:2},'phoenix']],
 smith:[['Sharpening Stone',0,{'Copper Ore':2}],['Weighted Grip',5,{'Copper Ore':2,'Ashen Iron':1}],['Armor Plating',9,{'Ashen Iron':2}],
  ['Glimmersteel Edge',16,{Glimmersteel:2,'Ashen Iron':1}],['Lantern Reflector',18,{Glimmersteel:2,'Copper Ore':1}],
  ['Forge: Glimmersteel Arms',21,{Glimmersteel:4,'Ashen Iron':2}],['Bog Iron Plating',25,{'Bog Iron':3}],['Forge: Bog Iron Mail',32,{'Bog Iron':5,Glimmersteel:2}],
  ['Cairnsilver Plating',40,{Cairnsilver:3}],['Forge: Cairnsilver Helm',47,{Cairnsilver:5,'Bog Iron':2}],['Starfall Spurs',55,{'Starfall Iron':2}],
  ['Starfall Edge',58,{'Starfall Iron':2,Glimmersteel:1}],['Forge: Starfall Plate',63,{'Starfall Iron':5,Cairnsilver:2}],
  ['Obsidian Edge',100,{Obsidian:3}],['Heatsink Bracers',104,{Obsidian:2,Cairnsilver:2}],['Obsidian Plating',108,{Obsidian:3,'Starfall Iron':1}],
  ['Forge: Obsidian Greaves',114,{Obsidian:5,'Starfall Iron':2}],['Starsteel Plating',120,{Starsteel:3}],['Starsteel Edge',125,{Starsteel:3}],
  ['Whetstone of the Star',130,{Starsteel:2,Obsidian:2},'starwhet'],['Forge: Starsteel Masterwork',140,{Starsteel:6,Obsidian:3}]],
 cook:[['Perch Skewer',0,{'Pond Perch':1}],['Spiced Perch',4,{'Pond Perch':1,Sunpetal:1}],["Traveler's Rations",8,{'Pond Perch':1,'River Eel':1}],
  ['Hearty Eel Stew',12,{'River Eel':1,Glowcap:1}],['Glowcap Stew',16,{'River Eel':1,Glowcap:2}],["Miner's Pasty",18,{'River Eel':1,Ashbloom:1}],
  ['Brook Trout Supper',25,{'Brook Trout':1,Heartmoss:1}],["Forester's Pie",30,{'Brook Trout':1,Sunpetal:1,Ashbloom:1}],
  ['Hearthstone Char',40,{'Tarn Char':1}],['Moorland Broth',46,{'Tarn Char':1,Moorsage:1}],
  ['Salt-Baked Glassfin',55,{Glassfin:1}],['Lastwell Feast',63,{Glassfin:1,'Tarn Char':1,'Brook Trout':1}],
  ['Snapper Fillet',100,{'Saltglass Snapper':1}],['Snapper Platter',104,{'Saltglass Snapper':2,Moorsage:1}],['Cloud Koi Broth',110,{'Cloud Koi':1,Ashthistle:1}],
  ['Koi Dumplings',112,{'Cloud Koi':1,Ashthistle:1,Sunpetal:1}],['Chilled Koi Soup',115,{'Cloud Koi':1,Moorsage:1}],['Cinderfin Chowder',120,{Cinderfin:1,Emberroot:1}],
  ['Smoked Cinderfin',125,{Cinderfin:2}],['Star Carp Supper',130,{'Star Carp':1,Starbloom:1}],['Starlit Sashimi',135,{'Star Carp':2}],
  ['Hearthmoor Feast',140,{'Star Carp':1,Cinderfin:1,'Cloud Koi':1},'feast'],["Angler's Banquet",145,{'Star Carp':1,Cinderfin:1,'Saltglass Snapper':1,'River Eel':1}]]};
const ORE_T=[[6,'Copper Ore'],[9,'Ashen Iron'],[12,'Glimmersteel'],[15.6,'Bog Iron'],[18,'Cairnsilver'],[21.5,'Starfall Iron'],[25,'Obsidian'],[99,'Starsteel']];
const PCAP=150;
const PERKS={herb:[
  {id:'h_quick',n:'Nimble Fingers',skill:25,d:'Gather herbs 30% faster.',e:{speed:0.3}},
  {id:'h_more',n:'Green Thumb',skill:25,d:'25% chance of an extra herb.',e:{yield:0.25}},
  {id:'h_rare',n:'Collector',skill:50,need:'h_more',d:'5% chance to find a Rare Bloom worth 35 gold.',e:{find:0.05}},
  {id:'h_learn',n:'Field Notes',skill:50,d:'Gain Herbalism skill twice as fast.',e:{skill:1}},
  {id:'h_salve',n:'Herbal Remedy',skill:75,need:'h_quick',d:'Your heals are 6% stronger, permanently.',e:{st:{heal:0.06}}},
  {id:'h_bounty',n:'Bountiful',skill:100,need:'h_more',d:'Another 25% chance of an extra herb.',e:{yield:0.25}},
  {id:'h_master',n:'Master Herbalist',skill:125,need:'h_rare',d:'+5% maximum health, permanently.',e:{st:{hp:0.05}}}
 ],
 mine:[
  {id:'m_quick',n:'Strong Swing',skill:25,d:'Mine 30% faster.',e:{speed:0.3}},
  {id:'m_more',n:'Rich Veins',skill:25,d:'25% chance of extra ore.',e:{yield:0.25}},
  {id:'m_gem',n:"Gemcutter's Eye",skill:50,need:'m_more',d:'5% chance to find an Uncut Gem worth 40 gold.',e:{find:0.05}},
  {id:'m_learn',n:'Prospector',skill:50,d:'Gain Mining skill twice as fast.',e:{skill:1}},
  {id:'m_brawn',n:"Miner's Brawn",skill:75,need:'m_quick',d:'+3% armor, permanently.',e:{st:{arm:0.03}}},
  {id:'m_bounty',n:'Motherlode',skill:100,need:'m_more',d:'Another 25% chance of extra ore.',e:{yield:0.25}},
  {id:'m_master',n:'Master Miner',skill:125,need:'m_brawn',d:'+4% power, permanently.',e:{st:{pow:0.04}}}
 ],
 fish:[
  {id:'f_quick',n:'Quick Cast',skill:25,d:'Fish 35% faster.',e:{speed:0.35}},
  {id:'f_more',n:'Double Hook',skill:25,d:'25% chance to catch two.',e:{yield:0.25}},
  {id:'f_bottle',n:'Beachcomber',skill:50,need:'f_more',d:'6% chance to hook a Message in a Bottle.',e:{find:0.06}},
  {id:'f_learn',n:'Patient Angler',skill:50,d:'Gain Fishing skill twice as fast.',e:{skill:1}},
  {id:'f_legs',n:'Sea Legs',skill:75,need:'f_quick',d:'+5% movement speed, permanently.',e:{st:{spd:0.05}}},
  {id:'f_bounty',n:'Shoal Finder',skill:100,need:'f_more',d:'Another 25% chance to catch two.',e:{yield:0.25}},
  {id:'f_master',n:'Master Angler',skill:125,need:'f_bottle',d:'+3% critical strike, permanently.',e:{st:{crit:0.03}}}
 ],
 alch:[
  {id:'a_pot',n:'Potent Brews',skill:25,d:'Draughts and elixirs are 10% stronger.',e:{potency:0.1}},
  {id:'a_batch',n:'Double Batch',skill:25,d:'25% chance to brew one extra.',e:{batch:0.25}},
  {id:'a_dur',n:'Slow Release',skill:50,need:'a_pot',d:'Elixirs and flasks last 50% longer.',e:{dur:0.5}},
  {id:'a_save',n:'Thrifty',skill:50,need:'a_batch',d:'20% chance to keep your herbs.',e:{save:0.2}},
  {id:'a_pot2',n:'Master Brewer',skill:100,need:'a_dur',d:'Draughts and elixirs are another 15% stronger.',e:{potency:0.15}},
  {id:'a_phoenix',n:'Phoenix Recipe',skill:125,need:'a_pot',d:'Learn to brew Ember Feathers.',e:{recipe:'phoenix'}},
  {id:'a_body',n:'Iron Constitution',skill:75,d:'+5% maximum health, permanently.',e:{st:{hp:0.05}}}
 ],
 smith:[
  {id:'s_edge',n:'Honed Edges',skill:25,d:'Weapon treatments and platings are 15% stronger.',e:{potency:0.15}},
  {id:'s_batch',n:'Efficient Forge',skill:25,d:'25% chance to make one extra.',e:{batch:0.25}},
  {id:'s_rein',n:'Master Reinforcer',skill:50,need:'s_edge',d:'Reinforcing costs 30% less and can go to rank 4.',e:{rein:1}},
  {id:'s_save',n:'Scrap Saver',skill:50,need:'s_batch',d:'20% chance to keep your ore.',e:{save:0.2}},
  {id:'s_dur',n:'Lasting Temper',skill:75,need:'s_edge',d:'Treatments and platings last 50% longer.',e:{dur:0.5}},
  {id:'s_star',n:'Starforging',skill:125,need:'s_rein',d:'Learn to make Whetstones of the Star.',e:{recipe:'starwhet'}},
  {id:'s_body',n:"Smith's Arms",skill:100,d:'+3% armor, permanently.',e:{st:{arm:0.03}}}
 ],
 cook:[
  {id:'c_feast',n:'Hearty Portions',skill:25,d:'Food buffs are 15% stronger.',e:{potency:0.15}},
  {id:'c_batch',n:'Second Helping',skill:25,d:'25% chance to cook one extra.',e:{batch:0.25}},
  {id:'c_dur',n:'Slow Cooked',skill:50,need:'c_feast',d:'Food buffs last twice as long.',e:{dur:1}},
  {id:'c_save',n:'Waste Not',skill:50,need:'c_batch',d:'20% chance to keep your ingredients.',e:{save:0.2}},
  {id:'c_spice',n:'Fire Spice',skill:75,need:'c_feast',d:'Food also gives +4% power.',e:{foodpow:0.04}},
  {id:'c_grand',n:'Grand Feast',skill:120,need:'c_dur',d:'Learn to cook the Hearthmoor Feast.',e:{recipe:'feast'}},
  {id:'c_body',n:'Well Nourished',skill:100,d:'+4% maximum health, permanently.',e:{st:{hp:0.04}}}
 ]};
const FORGE={'Forge: Glimmersteel Arms':[11,3,'weapon'],'Forge: Bog Iron Mail':[14.5,3,'chest'],'Forge: Cairnsilver Helm':[17,3,'head'],'Forge: Starfall Plate':[19.5,3,'chest'],'Forge: Obsidian Greaves':[23,3,'legs'],
 'Forge: Starsteel Masterwork':[29,4,'weapon']};
