/* ---------- Cinderreach: a spiral road around the caldera, with lava crust that only the salamander cloak can cross ---------- */
/* the land's isles; its zone test (zoneF) refers to them by name */
const CIND_E=[[278,1496,244,174],[2088,1508,151,128],[2088,267,151,116],[302,267,162,116],[302,1148,139,104],[1682,1148,139,104],[1682,603,139,104],[719,603,139,104],
 [1160,870,244,151]];
MAPS.cinder={id:'cinder',n:'Cinderreach',w:2320,h:1740,spawn:[290,1508],prep:prepCinder,build:buildCinder,lava:1,
 isl:{e:CIND_E,
  b:[[278,1508,2088,1508,110],[2088,1508,2088,255,110],[2088,255,302,255,110],[302,255,302,1148,110],[302,1148,1682,1148,110],[1682,1148,1682,603,110],
   [1682,603,719,603,110],[719,603,719,870,110],[719,870,963,870,110],[812,1444,812,1212,50,'crust'],[2024,812,1746,812,50,'crust'],
   [1160,667,1160,733,50,'crust']]},
 zones:[
  {n:'Rift Camp',x:0,l:'Hearthmoor Watch outpost',a:'ash'},
  {n:'The Ashfall Road',x:557,l:'Cinderreach · Levels 20 to 22',a:'ember'},
  {n:'The Obsidian Wastes',x:1230,l:'Cinderreach · Levels 22 to 24',a:'ember'},
  {n:"Pyrrhax's Caldera",x:9999,l:'Level 25 elite',a:'ember'}
 ],
 groups:[['ashwolf',6,580,1160,1462,1554],['emberling',5,1276,1914,1462,1554],['ashwolf',4,2042,2134,870,1334],['emberling',4,2042,2134,406,812],
  ['magmaw',5,1276,1914,209,302],['cultist',4,580,1160,209,302],['obsid',4,255,348,464,986],['cultist',4,580,1044,1108,1189],
  ['slag',4,1160,1601,1108,1189],['drake',4,1636,1728,719,1044],['drake',3,928,1566,563,644],['slag',2,742,812,650,812],['magmaw',2,1230,1578,1108,1189],
  ['ignis',1,1682,1682,603,603],['pyrrhax',1,1160,1160,870,870]],
 nodes:[['herb','Emberroot',7,14,174,2204,174,1624],['ore','Obsidian',7,12,174,2204,174,1624]],
 fish:[[1044,1612,'Cinderfin',120],[1160,1253,'Cinderfin',120],[2192,812,'Cinderfin',120],[1276,694,'Cinderfin',120],[400,812,'Cinderfin',120]],
 npcs:[
  NPC({id:'way',k:'way',n:'Waystone',title:'Travel',x:174,y:1438}),
  NPC({id:'brask',k:'folk',n:'Sergeant Brask',title:'Hearthmoor Watch',x:383,y:1450,pal:P('#3a5a6a','#b07850','#2a1a10',{hat:'helm',beard:1,bc:'#3a2a1a',prop:'spear'}),f:-1}),
  NPC({id:'venn',k:'folk',n:'Pyrologist Venn',title:'Scholar of fire',x:360,y:1589,pal:P('#7a3a2a','#e0b090','#e8e8e8',{robe:1,prop:'scroll',hat:'cap'})}),
  NPC({id:'ilsa',k:'folk',n:'Quartermaster Ilsa',title:'Supplies',x:186,y:1566,vendor:1,shop:[['Frost Tonic',26],['Superior Healing Draught',132],['Superior Mana Tonic',121],['Greater Healing Draught',66],['Flask of Fury',352],
    ['Cinderfin Chowder',154]],pal:P('#5a6a3a','#c98a6a','#6a3a1a',{hat:'kerchief',prop:'pack'})}),
  NPC({id:'p7',k:'portal',n:'Path of Starlight',title:'Down into the Hollow Star',x:1334,y:893,to:'star',need:'pyrrhax',rgb:'220,230,255',lock:'The caldera floor is solid stone while Pyrrhax lives.',sz:24}),
  NPC({id:'echo_p1',k:'echo',n:'Echo Stone',title:'Pyrrhax',x:1044,y:1508,echo:'p1',guard:'pyrrhax',rgb:'255,140,70'}),
  NPC({id:'echo_p2',k:'echo',n:'Echo Stone',title:'Pyrrhax',x:2088,y:812,echo:'p2',guard:'pyrrhax',rgb:'255,140,70'}),
  NPC({id:'echo_p3',k:'echo',n:'Echo Stone',title:'Pyrrhax',x:1218,y:1148,echo:'p3',guard:'pyrrhax',rgb:'255,140,70'}),
  NPC({id:'pillar1960',k:'mech',n:'Cooling pillar',title:'Shelter from the Inferno',x:1021,y:812,mk:'pillar',boss:'pyrrhax',sz:14}),
  NPC({id:'pillar2200',k:'mech',n:'Cooling pillar',title:'Shelter from the Inferno',x:1299,y:812,mk:'pillar',boss:'pyrrhax',sz:14}),
  NPC({id:'pillar2080',k:'mech',n:'Cooling pillar',title:'Shelter from the Inferno',x:1160,y:986,mk:'pillar',boss:'pyrrhax',sz:14}),
  NPC({id:'sp18001300',k:'spring',n:'Frost spring',title:'Cools you down',x:2134,y:1531,sz:14}),
  NPC({id:'sp260230',k:'spring',n:'Frost spring',title:'Cools you down',x:348,y:290,sz:14}),
  NPC({id:'sp620520',k:'spring',n:'Frost spring',title:'Cools you down',x:766,y:626,sz:14})
 ],
 camp:[278,1496,232],zoneF:(x,y)=>ellIn(CIND_E[8],x,y,1.1)?3:ellIn(CIND_E[0],x,y)?0:(y>1334||y<406||x>1914||x<441)?1:2};
