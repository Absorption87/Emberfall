/* ---------- The Burnt South: Act 4, south of Hearthmoor ---------- */
/* The end of the Greywood, the burnt ravine and its bridge, Lastwell, the Ashfall Barrens, the Glass Flats, the
   Ashborn camp and Starfall Crater. You come in from the Greywood at the top edge (y 1600); the painter is
   js/world/lands/south.js. */
MAPS.south={id:'south',n:'The Burnt South',w:5028,h:1700,x0:-1400,y0:1600,spawn:[870,2070],prep:prepSouthMap,build:buildSouthMap,isl:null,
 edges:[{side:'n',to:'over',a:[-1400,3628]}],
 zones:[
  {n:'Lastwell',l:'Level 16',a:''},
  {n:'The Ashfall Barrens',l:'Levels 16 to 17',a:'ash'},
  {n:'The Glass Flats',l:'Levels 17 to 18',a:''},
  {n:'The Ashborn Camp',l:'Level 18',a:'ash'},
  {n:'Starfall Crater',l:'Level 19 elite',a:'ash'},
  {n:'The Greywood',l:'Level 16',a:''}
 ],
 zoneF:(x,y)=>y<1830?5:((x-1500)/440)**2+((y-2850)/340)**2<1?4:Math.hypot(x-2650,y-2250)<330?3:Math.hypot(x-800,y-2100)<330?0:y>2380&&x>820&&x<2480?2:1,
 groups:[['ashhound',10,-1250,420,1950,3150],['ashhound',4,1050,2300,1960,2280],['husk',10,-900,700,2460,3180],['glassback',5,880,1060,2420,3180],['glassback',5,1960,2420,2420,3180],
  ['starglass',4,1120,1260,2660,3040],['starglass',4,1740,1880,2660,3040],['ashscout',5,1300,2300,1960,2260],['acolyte',5,2500,2800,2130,2380],['zealot',5,2500,2800,2130,2380],
  ['kindler',1,2650,2650,2190,2190],['widow',1,2260,2260,3080,3080],['glasssaint',1,1500,1500,2880,2880]],
 nodes:[['herb','Ashthistle',6,10,-1300,2300,1920,3180],['ore','Starfall Iron',6,8,880,2420,2400,3200]],
 fish:[[1022,2260,'Glassfin',55],[1095,2272,'Glassfin',55],[1000,2232,'Glassfin',55],[262,2570,'Glassfin',55],[335,2582,'Glassfin',55],
  [240,2542,'Glassfin',55]],
 npcs:[
  NPC({id:'way',k:'way',n:'Waystone',title:'Travel',x:870,y:2030}),
  /* the Warden's Journal's last page, Maren's own, out by the crater road */
  NPC({id:'pg6',k:'page',n:"Warden's Journal",title:'Page',x:1950,y:2440,page:6}),
  NPC({id:'tamsin',k:'folk',n:'Tamsin Rook',title:'Keeper of Lastwell',x:740,y:2060,pal:P('#5a4a3a','#d9a982','#3a2a1a',{hat:'kerchief',prop:'staff'})}),
  NPC({id:'gorrin',k:'folk',n:'Gorrin',title:'Salt-digger foreman',x:930,y:2170,pal:P('#6a6050','#c9906a','#2a2a2a',{beard:1,bc:'#8a8070',prop:'hammer'})}),
  NPC({id:'marek',k:'folk',n:'Scout Marek',title:'The Watch',x:640,y:2180,pal:P('#3a5a7a','#e0b090','#6a4a2a',{hat:'helm',prop:'spear'})}),
  NPC({id:'sefa',k:'folk',n:'Old Sefa',title:'Hermit of the crater road',x:1120,y:2480,pal:P('#8a8070','#c9906a','#d8d0c0',{robe:1,hat:'hood',prop:'staff'})}),
  NPC({id:'lio',k:'folk',n:'Lio',title:'Caged in the Ashborn camp',x:2562,y:2330,show:'!liolastwell|liowatch',pal:P('#7a2a24','#e0b090','#2a1a10',{robe:1})}),
  NPC({id:'lio2',k:'folk',n:'Lio',title:'Salt-digger',x:720,y:2150,show:'liolastwell',pal:P('#8a7a6a','#e0b090','#2a1a10',{prop:'hammer'})}),
  NPC({id:'echo_a1',k:'echo',n:'Lamp Stone',title:'The Glass Saint',x:-700,y:2330,echo:'a1',guard:'glasssaint',rgb:'200,230,255'}),
  NPC({id:'echo_a2',k:'echo',n:'Lamp Stone',title:'The Glass Saint',x:1230,y:2330,echo:'a2',guard:'glasssaint',rgb:'200,230,255'}),
  NPC({id:'echo_a3',k:'echo',n:'Lamp Stone',title:'The Glass Saint',x:2060,y:2700,echo:'a3',guard:'glasssaint',rgb:'200,230,255'}),
  NPC({id:'glassward',k:'aspect',n:'The Glassward',title:"A warden's aspect",x:1500,y:2800,show:'aspect4',rgb:'200,235,255',sz:16})
 ]};
