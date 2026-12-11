/* ---------- The Lost Hills: Act 3, west of Hearthmoor ---------- */
/* The Greyback Crags, the Heather Moors with Stonemoot deep in them, and the Barrow Downs down to the High Cairn. You
   come in from the Hill-Foot at the east edge (x -1400); the painter is js/world/lands/west.js. */
MAPS.hills={id:'hills',n:'The Lost Hills',w:2400,h:4900,x0:-3800,y0:-1600,spawn:[-2890,880],prep:prepHills,build:buildHills,isl:null,
 edges:[{side:'e',to:'over',a:[60,1780]}],
 zones:[
  {n:'Stonemoot',l:'Levels 12 to 13',a:''},
  {n:'The Heather Moors',l:'Levels 12 to 13',a:''},
  {n:'The Greyback Crags',l:'Levels 13 to 15',a:''},
  {n:'The Barrow Downs',l:'Levels 13 to 15',a:''},
  {n:'The High Cairn',l:'Level 15 elite',a:''}
 ],
 calm:[[-3000,740,380]],
 zoneF:(x,y)=>Math.hypot(x+3000,y-740)<380?0:Math.hypot(x+3300,y-2800)<320?4:y<250?2:y>1520?3:1,
 groups:[['ram',9,-3650,-1500,-1350,240],['clynx',6,-3650,-1500,-1350,240],['ckite',5,-3650,-1500,-1000,240],['cragbear',6,-3650,-1500,-1380,-520],['greyback',1,-3000,-3000,-1050,-1050],
  ['ram',5,-3650,-1500,320,1500],['ckite',5,-3650,-1500,320,1500],['clynx',4,-3650,-1500,320,1500],['rubble',14,-3650,-1500,1560,3150],['ckite',5,-3650,-1500,1560,3150],
  ['cragbear',4,-3650,-1500,2200,3150],['duelist',3,-2820,-2740,950,1010],['garrow',1,-2780,-2780,980,980],['stonesong',1,-3300,-3300,2800,2800]],
 nodes:[['herb','Moorsage',5,10,-3650,-1500,300,3150],['ore','Cairnsilver',5,8,-3650,-1500,-1350,300]],
 fish:[[-2638,-250,'Tarn Char',40],[-2565,-238,'Tarn Char',40],[-2660,-278,'Tarn Char',40],[-3338,-890,'Tarn Char',40],[-3265,-878,'Tarn Char',40],
  [-3360,-918,'Tarn Char',40],[-2218,1300,'Tarn Char',40],[-2145,1312,'Tarn Char',40],[-2240,1272,'Tarn Char',40]],
 npcs:[
  NPC({id:'way',k:'way',n:'Waystone',title:'Travel',x:-2890,y:840}),
  /* the Warden's Journal's fifth page, among the barrows (the journal is finished in Saga 1) */
  NPC({id:'pg5',k:'page',n:"Warden's Journal",title:'Page',x:-2620,y:2660,page:5}),
  NPC({id:'isla',k:'folk',n:'Moot-Mother Isla',title:'Stonemoot',x:-3020,y:675,pal:P('#6a3a3a','#d9a982','#d8d0c0',{robe:1,hat:'hood',prop:'staff'})}),
  NPC({id:'cael',k:'folk',n:'Cael the Cairnwright',title:'Keeper of the cairns',x:-3210,y:730,pal:P('#5a6a3a','#c99a72','#8a5a2a',{beard:1,bc:'#8a5a2a',prop:'hammer'})}),
  NPC({id:'rhoswen',k:'folk',n:'Rhoswen',title:'Huntress of the crags',x:-2790,y:580,f:-1,pal:P('#4a5a3a','#c99a72','#2a1a10',{hat:'feathercap',prop:'bow'})}),
  NPC({id:'idris',k:'folk',n:'Idris',title:'Keeper of the moot ring',x:-2910,y:980,pal:P('#7a4a2a','#e0b090','#c06030',{prop:'spear'})}),
  NPC({id:'echo_s1',k:'echo',n:'Cairn Stone',title:'Stonesong',x:-2350,y:-650,echo:'s1',guard:'stonesong',rgb:'220,200,150'}),
  NPC({id:'echo_s2',k:'echo',n:'Cairn Stone',title:'Stonesong',x:-2050,y:2350,echo:'s2',guard:'stonesong',rgb:'220,200,150'}),
  NPC({id:'echo_s3',k:'echo',n:'Cairn Stone',title:'Stonesong',x:-3550,y:1250,echo:'s3',guard:'stonesong',rgb:'220,200,150'}),
  NPC({id:'stoneward',k:'aspect',n:'The Stoneward',title:"A warden's aspect",x:-3300,y:2710,show:'aspect3',rgb:'240,220,160',sz:16})
 ]};
