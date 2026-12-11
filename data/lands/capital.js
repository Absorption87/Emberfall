/* ---------- Mirenhalt: the Market Gate district (Saga 2's prologue) ---------- */
/* The Crown's city, where the River Ostra meets the Cold Sea. This map is one of its nine districts: the Market Gate,
   from the Fenwall's gate to the harbour. The rest of the city stands behind the inner wall and over the canal, and
   its gates are shut to anyone without a writ from the Toll Court; the painter (js/world/lands/capital.js) draws it
   there, roof after roof, so you can see how much of it there is. The Market Guard keep the peace here. */
MAPS.capital={id:'capital',n:'Mirenhalt',w:2800,h:2000,spawn:[560,960],prep:prepCapital,build:buildCapital,
 isl:{e:[],b:CAP_WALK_B,r:CAP_WALK_R},
 zones:[
  {n:'The Market Gate',l:'Mirenhalt · Level 20',a:''},
  {n:'The Tollmarket',l:'Mirenhalt · Level 20',a:''},
  {n:'The Port of Mirenhalt',l:'Mirenhalt · Level 20',a:''},
  {n:'The Eastbank',l:'Mirenhalt · Level 20',a:''},
  {n:'Outside the Fenwall',l:'The Fen Road · Level 20',a:''}
 ],
 zoneF:(x,y)=>x<300?4:x>2010?3:y>1330?2:x<660?0:1,
 groups:[],nodes:[],
 fish:[[880,1530,'Saltglass Snapper',100],[1660,1530,'Saltglass Snapper',100],[2520,1530,'Saltglass Snapper',100],[1250,1800,'Saltglass Snapper',100]],
 npcs:[
  /* the caravan yard, inside the Market Gate */
  NPC({id:'way',k:'way',n:'Waystone',title:'Travel',x:500,y:720}),
  NPC({id:'c_plan',k:'sign',n:'Plan of Mirenhalt',title:'The city, district by district',x:430,y:900}),
  NPC({id:'c_wenna',k:'folk',n:'Wenna Tallow',title:'Caravan master',x:600,y:930,f:-1,pal:P('#6a4a3a','#e0b090','#8a5a3a',{hat:'fur',coat:'#5a3a2a',prop:'whip'})}),
  NPC({id:'c_venn',k:'folk',n:'Assayer Odo Venn',title:'The Crown Assay',x:660,y:850,f:-1,pal:P('#3a3a5a','#e8c8a8','#9a9aa0',{robe:1,hat:'fur',prop:'ledger'})}),
  NPC({id:'c_kell',k:'folk',n:'Sergeant Kell',title:'Market Guard, the Market Gate',x:390,y:880,pal:P('#2f5f6a','#d9a982','#3a2a1a',{hat:'kettle',tab:'#2f6f7a',prop:'halberd',beard:1,bc:'#3a2a1a'})}),
  NPC({id:'c_brecht',k:'folk',n:'Toll-keeper Brecht',title:'The Fen Road toll',x:150,y:780,pal:P('#4a4a3a','#e0b898','#8a8a8a',{hat:'fur',coat:'#3a3a2a',prop:'ledger'})}),
  /* the Market Guard's house, and its captain */
  NPC({id:'c_ingrit',k:'folk',n:'Captain Ingrit Hale',title:'The Market Guard',x:560,y:660,pal:P('#2f5f6a','#e8c0a0','#c9a060',{hat:'kettle',tab:'#2f6f7a',prop:'halberd',coat:'#24464e'})}),
  NPC({id:'c_hesk',k:'folk',n:"Hesk, Cretch's Hook",title:'In irons, outside the guard house',x:470,y:650,show:'cvHesk',pal:P('#2a2a2a','#c9906a','#1a1a1a',{beard:1,bc:'#3a2a1a',scarf:'#1f4a4a',bound:1})}),
  /* the Tollmarket */
  NPC({id:'c_saskia',k:'folk',n:'Weighmaster Saskia Dorn',title:'The Weigh House',x:820,y:650,pal:P('#5a2a2a','#f0d0b0','#e8e0d0',{coat:'#4a1f1f',hat:'coif',prop:'ledger'})}),
  NPC({id:'c_tinne',k:'folk',n:'Tinne the Chandler',title:'Draughts and supplies',x:860,y:1050,vendor:1,pal:P('#4a5a3a','#e0b090','#6a3a1a',{ap:'#c9b48a',hat:'coif'}),
   shop:[['Greater Healing Draught',66],['Superior Healing Draught',132],['Superior Mana Tonic',121],['Swiftness Draught',40],['Flask of the Iron Wall',352]]}),
  NPC({id:'c_selo',k:'folk',n:'Selo Arvain',title:'Spices, from Sevar',x:860,y:810,lang:'sev',pal:P('#c98a2a','#b98a62','#1a1a1a',{hat:'wrap',k:'#c03a2a',coat:'#8a3a1a'})}),
  NPC({id:'c_mira',k:'folk',n:'Mirabé',title:'Silk, from Sevar',x:1420,y:810,lang:'sev',pal:P('#2a5a8a','#c99a72','#2a1a10',{hat:'wrap',k:'#e8b84a',robe:1})}),
  NPC({id:'c_teodor',k:'folk',n:'Teodor Quist',title:'Interpreter, when he is about',x:1210,y:930,show:'teodor',pal:P('#2a3a4a','#d9b08a','#3a2a1a',{coat:'#3a2a3a',hat:'cap',scarf:'#8a2a3a'})}),
  NPC({id:'c_kiro',k:'folk',n:'Kiro',title:'Runs messages',x:1100,y:1000,wander:[1140,960,240],lang:'sev',pal:P('#7a5a2a','#b98a62','#1a1a1a',{sc:0.72,hat:'wrap',k:'#4a8a6a'})}),
  NPC({id:'c_cit1',k:'folk',n:'Burgher Joos',title:'Citizen of Mirenhalt',x:1000,y:880,wander:[1000,880,240],pal:P('#3a3a4a','#f0d0b0','#8a6a4a',{coat:'#2a2a3a',hat:'fur'})}),
  NPC({id:'c_cit2',k:'folk',n:'Goodwife Lieke',title:'Citizen of Mirenhalt',x:1320,y:1060,wander:[1320,1060,220],pal:P('#7a3a3a','#f0d0b0','#c9a060',{robe:1,hat:'coif',prop:'basket'})}),
  NPC({id:'c_guard1',k:'folk',n:'Guard Joris',title:'Market Guard, on patrol',x:1140,y:760,wander:[1140,800,320],pal:P('#2f5f6a','#e0b090','#2a1a10',{hat:'kettle',tab:'#2f6f7a',prop:'halberd'})}),
  /* the inner gates, all shut */
  NPC({id:'c_anneke',k:'folk',n:'Guard Anneke',title:'Market Guard, the Crown Gate',x:1060,y:480,pal:P('#2f5f6a','#f0d0b0','#c9a060',{hat:'kettle',tab:'#2f6f7a',prop:'halberd'})}),
  NPC({id:'c_joost',k:'folk',n:'Guard Joost',title:'Market Guard, the Canal Gate',x:1860,y:480,pal:P('#2f5f6a','#c9906a','#2a1a10',{hat:'kettle',tab:'#2f6f7a',prop:'halberd',beard:1,bc:'#2a1a10'})}),
  NPC({id:'c_maartje',k:'folk',n:'Guard Maartje',title:'Market Guard, the Eastbank Bridge',x:2668,y:1150,f:-1,pal:P('#2f5f6a','#e8c0a0','#3a2a1a',{hat:'kettle',tab:'#2f6f7a',prop:'halberd'})}),
  /* the port */
  NPC({id:'c_fenna',k:'folk',n:'Harbourmaster Fenna Groot',title:'The Port of Mirenhalt',x:1300,y:1400,pal:P('#1f3a5a','#e8c0a0','#d8d0c0',{coat:'#1f2f4a',hat:'tricorn',prop:'scroll'})}),
  NPC({id:'c_wout',k:'folk',n:'Wout',title:'Keeper of the Salt Heron',x:760,y:1370,pal:P('#6a4a2a','#e0b090','#8a6a4a',{ap:'#d8d0c0',beard:1,bc:'#8a6a4a'})}),
  NPC({id:'c_griet',k:'folk',n:'Old Griet',title:'Eels, smoked and stewed',x:600,y:1450,vendor:1,pal:P('#5a5a4a','#e8c8a8','#d8d0c0',{hat:'coif',ap:'#8a9aa0'}),
   shop:[['Hearty Eel Stew',30],['Snapper Fillet',34],['Snapper Platter',48],['Cinderfin Chowder',80]]}),
  NPC({id:'c_dock1',k:'folk',n:'Dockhand Pieter',title:'Citizen of Mirenhalt',x:1500,y:1420,wander:[1500,1420,200],pal:P('#5a4a3a','#c9906a','#3a2a1a',{hat:'cap',prop:'rope'})}),
  NPC({id:'c_ravio',k:'folk',n:'Old Ravio',title:'Mends nets, in Sevari',x:2200,y:1440,lang:'sev',pal:P('#4a5a6a','#b98a62','#e8e8e8',{beard:1,bc:'#e8e8e8',hat:'wrap',k:'#3a5a8a',prop:'rope'})}),
  NPC({id:'c_lusse',k:'folk',n:'Captain Lusse Tarvenne',title:'Of the Swift Heron, from Sevar',x:2285,y:1620,lang:'sev',pal:P('#7a2a3a','#c99a72','#1a1a1a',{coat:'#5a1a2a',hat:'tricorn',prop:'sword'})}),
  /* the Eastbank */
  NPC({id:'c_aurelle',k:'folk',n:'Factor Aurelle Sain',title:'The Sevari Kontor',x:2350,y:950,lang:'sev',pal:P('#e8e0d0','#c99a72','#1a1a1a',{robe:1,hat:'wrap',k:'#2a4a8a',coat:'#2a4a8a'})}),
  NPC({id:'c_porter',k:'folk',n:'Porter Hanne',title:'Citizen of Mirenhalt',x:2300,y:1220,wander:[2300,1220,220],pal:P('#6a5a3a','#e0b090','#6a3a1a',{hat:'fur',prop:'pack'})})
 ]};
