/* ---------- The Fen Road: the caravan's last morning before Mirenhalt (Saga 2's prologue) ---------- */
/* A causeway through frozen fen, where Wenna Tallow's six wagons have halted at a tree across the road. The firm
   ground either side is where Cretch's cutters come out of the reeds (js/game/caravan.js). Painted by
   js/world/lands/road.js. You only come here once, with the caravan; there is no waystone. */
MAPS.road={id:'road',n:'The Fen Road',w:2600,h:1100,spawn:[560,620],prep:prepRoad,build:buildRoad,
 isl:{e:FEN_FIRM,b:FEN_CAUSE,r:[]},
 zones:[{n:'The Fen Road',x:0,l:'A week north-east of Hearthmoor · Level 20',a:''}],
 groups:[],nodes:[],fish:[],
 npcs:[
  NPC({id:'r_wenna',k:'folk',n:'Wenna Tallow',title:'Caravan master',x:1560,y:640,f:-1,pal:P('#6a4a3a','#e0b090','#8a5a3a',{hat:'fur',coat:'#5a3a2a',prop:'whip'})}),
  NPC({id:'r_venn',k:'folk',n:'Assayer Odo Venn',title:'The Crown Assay',x:1200,y:640,pal:P('#3a3a5a','#e8c8a8','#9a9aa0',{robe:1,hat:'fur',prop:'ledger'})}),
  NPC({id:'r_doran',k:'folk',n:'Doran',title:'Caravan guard',x:1400,y:640,pal:P('#4a5a4a','#c9906a','#2a1a10',{hat:'helm',prop:'spear',beard:1,bc:'#2a1a10'})}),
  NPC({id:'r_ilse',k:'folk',n:'Ilse',title:'Caravan guard',x:960,y:640,f:-1,pal:P('#5a4a3a','#e8c0a0','#c9a060',{hat:'fur',prop:'bow'})}),
  NPC({id:'r_teodor',k:'folk',n:'Teodor Quist',title:'Interpreter',x:700,y:640,show:'!cvAmbOn',pal:P('#2a3a4a','#d9b08a','#3a2a1a',{coat:'#3a2a3a',hat:'cap',scarf:'#8a2a3a'})}),
  NPC({id:'r_hesk',k:'folk',n:"Hesk, Cretch's Hook",title:'Bound, on his knees',x:1640,y:560,show:'cvHesk',sz:13,pal:P('#2a2a2a','#c9906a','#1a1a1a',{beard:1,bc:'#3a2a1a',scarf:'#1f4a4a',bound:1})})
 ]};
