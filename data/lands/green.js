/* ---------- The Greenmarch: Act 2, north of Hearthmoor ---------- */
/* Fellstead's logging camp, the Elderwood and the Greenheart grove. You come in from the Northwood at the bottom edge
   (the treeline at y 0, where the North Road comes up from the Northwood), a short walk below Fellstead's clearing; the painter is js/world/lands/north.js. Same world coordinates as Hearthmoor. */
MAPS.green={id:'green',n:'The Greenmarch',w:3628,h:1630,x0:0,y0:-1600,spawn:[470,-560],prep:prepGreen,build:buildGreen,isl:null,
 /* back to the Northwood through the treeline's gap on the North Road (js/world/lands/intros.js) */
 edges:[{side:'s',to:'over',a:[0,1252]}],
 zones:[
  {n:'Fellstead',l:'Levels 7 to 8',a:'ff'},
  {n:'The Elderwood',l:'Levels 8 to 10',a:'ff'},
  {n:'The Greenheart',l:'Level 11 elite',a:'ff'}
 ],
 zoneF:(x,y)=>x<1206?0:x<2400?1:2,
 groups:[['tboar',8,200,1150,-1500,-1150],['gwolf',5,250,1150,-430,-110],['barkling',12,1300,2350,-1450,-150],['bramble',8,1300,2300,-1450,-150],['cutter',7,1680,2320,-560,-170],['mossbear',6,2450,2850,-1500,-150],['mossbear',3,3000,3550,-1550,-1250],
  ['hollowhorn',1,1880,1880,-1250,-1250],['thornheart',1,3200,3200,-860,-860]],
 nodes:[['herb','Heartmoss',4,10,1250,3550,-1500,-150],['ore','Bog Iron',4,7,1250,3550,-1500,-150]],
 fish:[[1202,-550,'Brook Trout',25],[1275,-538,'Brook Trout',25],[1180,-578,'Brook Trout',25],[1302,-574,'Brook Trout',25]],
 npcs:[
  NPC({id:'way',k:'way',n:'Waystone',title:'Travel',x:470,y:-600}),
  NPC({id:'tolliver',k:'folk',n:'Foreman Tolliver',title:'Fellstead logging camp',x:660,y:-700,f:-1,pal:P('#7a4a2a','#d9a982','#5a3a1a',{beard:1,bc:'#6a4a2a',hat:'cap',prop:'hammer'})}),
  NPC({id:'ines',k:'folk',n:'Surveyor Ines',title:'Maps and markers',x:470,y:-820,pal:P('#3a5a7a','#f0c8a0','#2a2a2a',{robe:1,prop:'scroll'})}),
  NPC({id:'sabel',k:'folk',n:'Ranger Sabel',title:'Keeper of the Elderwood',x:1240,y:-780,f:-1,pal:P('#3a5a2a','#c99a72','#1a1a1a',{hat:'feathercap',prop:'spear'})}),
  NPC({id:'bree',k:'folk',n:'Bree',title:'Camp cook',x:575,y:-705,wander:[590,-700,60],pal:P('#8a5a3a','#e0b090','#c06030',{ap:'#e8dcc0',robe:1,hat:'kerchief'})}),
  NPC({id:'mott',k:'folk',n:'Mott',title:'Woodcutter',x:880,y:-640,wander:[860,-650,90],pal:P('#5a3a2a','#c99a72','#2a1a10',{beard:1,prop:'hammer'})}),
  NPC({id:'echo_t1',k:'echo',n:'Echo Stone',title:'Thornheart',x:1420,y:-1180,echo:'t1',guard:'thornheart',rgb:'150,230,120'}),
  NPC({id:'echo_t2',k:'echo',n:'Echo Stone',title:'Thornheart',x:2240,y:-640,echo:'t2',guard:'thornheart',rgb:'150,230,120'}),
  NPC({id:'echo_t3',k:'echo',n:'Echo Stone',title:'Thornheart',x:2980,y:-1300,echo:'t3',guard:'thornheart',rgb:'150,230,120'}),
  NPC({id:'greenward',k:'aspect',n:'The Greenward',title:"A warden's aspect",x:3200,y:-940,show:'aspect2',rgb:'150,240,130',sz:16})
 ]};
