/* ---------- Secret places: small hidden maps reached with the land tools (see TOOL_OF in data/world.js) ---------- */

/* The Fern Grotto */
MAPS.grotto={id:'grotto',n:'The Fern Grotto',w:900,h:700,spawn:[280,380],prep:prepSecret,build:buildSecret,theme:'grotto',inst:0,secret:1,dark:1,
 isl:{e:[[450,370,300,190]],b:[]},zones:[{n:'The Fern Grotto',x:0,l:'A secret place',a:'spore'}],groups:[],nodes:[],fish:[],
 npcs:[
  NPC({id:'back',k:'portal',n:'The way back',title:'Return',x:200,y:380,to:'over',at:[1981,1180],rgb:'220,220,200',sz:22}),
  NPC({id:'sec_grotto',k:'cache',n:'Something hidden',title:'Hidden',x:640,y:340,flag:'sec_grotto',curio:'dye_abyss'})
 ]};

/* The Lonely Mesa */
MAPS.mesa={id:'mesa',n:'The Lonely Mesa',w:900,h:700,spawn:[280,380],prep:prepSecret,build:buildSecret,theme:'mesa',inst:0,secret:1,dark:0,
 isl:{e:[[450,370,300,190]],b:[]},zones:[{n:'The Lonely Mesa',x:0,l:'A secret place',a:'wind'}],groups:[['wolf',3,520,680,300,440]],nodes:[],fish:[],
 npcs:[
  NPC({id:'back',k:'portal',n:'The way back',title:'Return',x:200,y:380,to:'over',at:[2872,1440],rgb:'220,220,200',sz:22}),
  NPC({id:'sec_mesa',k:'cache',n:'Something hidden',title:'Hidden',x:640,y:340,flag:'sec_mesa',curio:'hat_miner'})
 ]};

/* Smugglers' Grotto */
MAPS.seacave={id:'seacave',n:"Smugglers' Grotto",w:900,h:700,spawn:[280,380],prep:prepSecret,build:buildSecret,theme:'seacave',inst:0,secret:1,dark:1,
 isl:{e:[[450,370,300,190]],b:[]},zones:[{n:"Smugglers' Grotto",x:0,l:'A secret place',a:'spore'}],groups:[['crab',3,520,680,300,440]],nodes:[],fish:[],
 npcs:[
  NPC({id:'back',k:'portal',n:'The way back',title:'Return',x:200,y:380,to:'sea',at:[2111,568],rgb:'220,220,200',sz:22}),
  NPC({id:'sec_cave',k:'cache',n:'Something hidden',title:'Hidden',x:640,y:340,flag:'sec_cave',curio:'pet_gull'})
 ]};

/* Gull Stack */
MAPS.stack={id:'stack',n:'Gull Stack',w:900,h:700,spawn:[280,380],prep:prepSecret,build:buildSecret,theme:'stack',inst:0,secret:1,dark:0,
 isl:{e:[[450,370,300,190]],b:[]},zones:[{n:'Gull Stack',x:0,l:'A secret place',a:'wind'}],groups:[],nodes:[],fish:[],
 npcs:[
  NPC({id:'back',k:'portal',n:'The way back',title:'Return',x:200,y:380,to:'sea',at:[2146,1531],rgb:'220,220,200',sz:22}),
  NPC({id:'sec_stack',k:'cache',n:'Something hidden',title:'Hidden',x:640,y:340,flag:'sec_stack',curio:'dye_sunset'})
 ]};

/* The Sunken Shrine */
MAPS.pond={id:'pond',n:'The Sunken Shrine',w:900,h:700,spawn:[280,380],prep:prepSecret,build:buildSecret,theme:'pond',inst:0,secret:1,dark:0,
 isl:{e:[[450,370,300,190]],b:[]},zones:[{n:'The Sunken Shrine',x:0,l:'A secret place',a:'spore'}],groups:[],nodes:[],fish:[],
 npcs:[
  NPC({id:'back',k:'portal',n:'The way back',title:'Return',x:200,y:380,to:'over',at:[170,775],rgb:'220,220,200',sz:22}),
  NPC({id:'sec_pond',k:'cache',n:'Something hidden',title:'Hidden',x:640,y:340,flag:'sec_pond',curio:'hat_helm'})
 ]};

/* The Drowned Gallery */
MAPS.drowned={id:'drowned',n:'The Drowned Gallery',w:900,h:700,spawn:[280,380],prep:prepSecret,build:buildSecret,theme:'drowned',inst:0,secret:1,dark:1,
 isl:{e:[[450,370,300,190]],b:[]},zones:[{n:'The Drowned Gallery',x:0,l:'A secret place',a:'spore'}],groups:[['lurker',2,520,700,300,440]],nodes:[],
 fish:[],
 npcs:[
  NPC({id:'back',k:'portal',n:'The way back',title:'Return',x:200,y:380,to:'deep',at:[2076,1833],rgb:'220,220,200',sz:22}),
  NPC({id:'sec_drowned',k:'cache',n:'Something hidden',title:'Hidden',x:640,y:340,flag:'sec_drowned',curio:'dye_pearl'})
 ]};

/* The Ashborn Vault */
MAPS.ashvault={id:'ashvault',n:'The Ashborn Vault',w:900,h:700,spawn:[280,380],prep:prepSecret,build:buildSecret,theme:'ashvault',inst:0,secret:1,dark:1,
 isl:{e:[[450,370,300,190]],b:[]},zones:[{n:'The Ashborn Vault',x:0,l:'A secret place',a:'spore'}],groups:[['cultist',2,520,700,300,440]],nodes:[],
 fish:[],
 npcs:[
  NPC({id:'back',k:'portal',n:'The way back',title:'Return',x:200,y:380,to:'over',at:[3068,1510],rgb:'220,220,200',sz:22}),
  NPC({id:'sec_ash',k:'cache',n:'Something hidden',title:'Hidden',x:640,y:340,flag:'sec_ash',curio:'pet_salamander',lore:'A ledger of the Ashborn cult: names, dates, and a sketch of a crack in the barrow floor marked "the door".'})
 ]};

/* The Old Dwarf Forge */
MAPS.forge={id:'forge',n:'The Old Dwarf Forge',w:900,h:700,spawn:[280,380],prep:prepSecret,build:buildSecret,theme:'forge',inst:0,secret:1,dark:1,
 isl:{e:[[450,370,300,190]],b:[]},zones:[{n:'The Old Dwarf Forge',x:0,l:'A secret place',a:'spore'}],groups:[['slag',2,520,700,300,440]],nodes:[],
 fish:[],
 npcs:[
  NPC({id:'back',k:'portal',n:'The way back',title:'Return',x:200,y:380,to:'deep',at:[383,1705],rgb:'220,220,200',sz:22}),
  NPC({id:'sec_forge',k:'cache',n:'Something hidden',title:'Hidden',x:640,y:340,flag:'sec_forge',curio:'hat_ember',lore:'The forge is cold, but the anvil is still warm. Someone kept it lit for a very long time.'})
 ]};

/* Maren's Roof */
MAPS.roof={id:'roof',n:"Maren's Roof",w:900,h:700,spawn:[280,380],prep:prepSecret,build:buildSecret,theme:'roof',inst:0,secret:1,dark:0,
 isl:{e:[[450,370,300,190]],b:[]},zones:[{n:"Maren's Roof",x:0,l:'A secret place',a:'spore'}],groups:[],nodes:[],fish:[],
 npcs:[
  NPC({id:'back',k:'portal',n:'The way back',title:'Return',x:200,y:380,to:'over',at:[1333,1080],rgb:'220,220,200',sz:22}),
  NPC({id:'sec_roof',k:'cache',n:'Something hidden',title:'Hidden',x:640,y:340,flag:'sec_roof',curio:'trail_stars',lore:"Two names are scratched into the chimney stone: MAREN and TOMAS. Under them, in a child's hand, a list of stars, and the words: the brightest one is ours."})
 ]};

/* The Cloud Dream */
MAPS.cloudrift={id:'cloudrift',n:'The Cloud Dream',w:900,h:700,spawn:[280,380],prep:prepSecret,build:buildSecret,theme:'cloudrift',inst:0,secret:1,dark:0,
 isl:{e:[[450,370,300,190]],b:[]},zones:[{n:'The Cloud Dream',x:0,l:'A secret place',a:'spore'}],groups:[],nodes:[],fish:[],
 npcs:[
  NPC({id:'back',k:'portal',n:'The way back',title:'Return',x:200,y:380,to:'sky',at:[418,1578],rgb:'220,220,200',sz:22}),
  NPC({id:'sec_cloud',k:'cache',n:'Something hidden',title:'Hidden',x:640,y:340,flag:'sec_cloud',curio:'pet_wish'})
 ]};
