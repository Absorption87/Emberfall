/* ---------- Indoor places in Hearthmoor: the Lucky Lantern tavern and your house. Painted by js/world/lands/interiors.js.
   The floor is the walkable rectangle in isl.r; furniture is solid (sol, set in prep). ---------- */
MAPS.tavern={id:'tavern',n:'The Lucky Lantern',w:1000,h:760,spawn:[500,640],prep:prepTavern,build:buildTavern,inside:1,
 isl:{e:[],b:[],r:[[70,250,860,460]]},zones:[{n:'The Lucky Lantern',x:0,l:'Tavern',a:''}],groups:[],nodes:[],fish:[],
 npcs:[
  NPC({id:'tav_out',k:'entry',n:'Out to the street',title:'Hearthmoor',x:500,y:690,to:'over',at:[1010,840]}),
  NPC({id:'gus',k:'folk',n:'Gus the Tavernkeep',title:'Tokens and prizes',x:300,y:330,pal:P('#6a4a2a','#d9a982','#2a1a10',{ap:'#e8dcc0',beard:1,bc:'#3a2a1a'})}),
  NPC({id:'pete',k:'folk',n:'Old Dicey Pete',title:'Knucklebones',x:200,y:520,f:1,pal:P('#5a5a3a','#e0b090','#9a9a9a',{hat:'cap',beard:1,bc:'#bababa'}),game:'dice'}),
  NPC({id:'vell',k:'folk',n:'Lady Vell',title:'High or Low',x:430,y:470,f:1,pal:P('#6a2a4a','#f0c8a0','#1a1a1a',{robe:1,hat:'feathercap'}),game:'cards'}),
  NPC({id:'finn',k:'folk',n:'Finn Quickeye',title:'Darts',x:800,y:330,f:-1,pal:P('#3a6a4a','#c99a72','#c06030',{hat:'feather'}),game:'darts'}),
  NPC({id:'ulla',k:'folk',n:'Big Ulla',title:'Arm wrestling',x:720,y:540,f:-1,pal:P('#7a3a2a','#c9906a','#e8d070',{sc:1.18,ap:'#5a4a3a'}),game:'arm'}),
  NPC({id:'rook',k:'folk',n:'Rook the Broker',title:'Hirelings for hire',x:860,y:470,f:-1,show:'siege',pal:P('#2a2a3a','#d9a982','#3a2a2a',{hat:'helm',prop:'scroll'})}),
  NPC({id:'patron1',k:'folk',n:'Tired miner',title:'Patron',x:600,y:420,pal:P('#5a5a5a','#c99a72','#3a2a1a',{hat:'miner'})}),
  NPC({id:'patron2',k:'folk',n:'Nessa',title:'Patron',x:140,y:380,f:1,pal:P('#3a5a7a','#f0c8a0','#c0502a',{robe:1})})
 ]};
MAPS.home={id:'home',n:'Your house',w:900,h:700,spawn:[450,600],prep:prepHome,build:buildHome,inside:1,
 isl:{e:[],b:[],r:[[90,240,720,400]]},zones:[{n:'Your house',x:0,l:'Hearthmoor',a:''}],groups:[],nodes:[],fish:[],
 npcs:[
  NPC({id:'home_out',k:'entry',n:'Out to the garden',title:'Hearthmoor',x:450,y:632,to:'over',at:[900,1290]}),
  NPC({id:'ledger',k:'spot',n:'Decorate',title:'Choose what goes where',x:320,y:430}),
  NPC({id:'wardrobe',k:'spot',n:'Wardrobe',title:'Dyes, hats and finery',x:180,y:300}),
  NPC({id:'bed',k:'spot',n:'Your bed',title:'Sleep: rested, free',x:712,y:330}),
  NPC({id:'trophies',k:'spot',n:'Trophy wall',title:'Your victories',x:450,y:270})
 ]};
