/* ---------- Saltglass Reach: a ring of isles joined by bridges; one floods at high tide ---------- */
/* the eight isles, in ring order (js/seeds.js shuffles bridges between them) */
const SEA_I=[[441,1044,232,174],[719,552,191,133],[1392,348,244,145],[2065,552,191,133],[2343,1044,232,186],[2065,1536,191,133],[1392,1740,244,145],
 [719,1536,191,133],[1392,1044,278,209]];
MAPS.sea={id:'sea',n:'Saltglass Reach',w:2784,h:2088,spawn:[452,1056],prep:prepSea,build:buildSea,
 isl:{e:SEA_I,
  b:[[521,902,658,661,42],[873,506,1201,406,42],[1583,406,1911,506,42,'low'],[2126,661,2259,896,42],[2259,1192,2126,1427,42],[1911,1582,1583,1682,42],
   [1201,1682,873,1582,42],[658,1427,521,1186,42],[1392,1612,1392,1227,42]]},
 zones:[
  {n:'The Landing Isles',x:0,l:'Saltglass Reach · Levels 12 to 13',a:'spark'},
  {n:'Beacon and Wreck',x:1044,l:'Saltglass Reach · Levels 13 to 14',a:'spark'},
  {n:'Corsair Cove',x:1740,l:'Saltglass Reach · Level 14',a:'spark'},
  {n:"Gullet's Maw",x:9999,l:'Level 15 elite',a:'spark'}
 ],
 groups:[['crab',6,603,835,499,615],['crab',5,603,835,1485,1601],['shellback',4,603,835,1485,1601],['witch',5,1253,1531,290,406],['siren',2,1253,1531,290,406],
  ['shellback',5,1253,1531,1682,1798],['saltmarrow',1,1508,1508,1740,1740],['siren',4,1949,2181,499,615],['corsair',8,2204,2482,963,1137],
  ['corsair',5,1949,2181,1485,1601],['witch',2,1949,2181,1485,1601],['gullet',1,1392,1392,1067,1067]],
 nodes:[['herb','Moorsage',7,12,93,2726,406,1508],['ore','Cairnsilver',7,9,93,2726,406,1508]],
 fish:[[441,1264,'Saltglass Snapper',100],[1543,510,'Saltglass Snapper',100],[2343,1276,'Saltglass Snapper',100],[719,1711,'Saltglass Snapper',100],
  [1392,1288,'Saltglass Snapper',100],[2065,719,'Saltglass Snapper',100]],
 npcs:[
  NPC({id:'way',k:'way',n:'Waystone',title:'Travel',x:348,y:998}),
  NPC({id:'nell',k:'folk',n:'Nell Saltwhistle',title:'Castaway',x:510,y:1009,pal:P('#a09070','#c98a6a','#2a1a10',{hat:'straw'}),f:-1}),
  NPC({id:'beacon',k:'beacon',n:'Old Beacon',title:'Lighthouse',x:1438,y:304,sz:16}),
  NPC({id:'p3',k:'portal',n:'Waterspout',title:'Up to the Skyreach Isles',x:1392,y:882,to:'sky',need:'gullet',rgb:'210,240,255',lock:"The waterspout won't rise while Old Gullet churns the lagoon.",sz:24}),
  NPC({id:'echo_u1',k:'echo',n:'Echo Stone',title:'Old Gullet',x:742,y:522,echo:'u1',guard:'gullet',rgb:'120,220,230'}),
  NPC({id:'echo_u2',k:'echo',n:'Echo Stone',title:'Old Gullet',x:1334,y:383,echo:'u2',guard:'gullet',rgb:'120,220,230'}),
  NPC({id:'echo_u3',k:'echo',n:'Echo Stone',title:'Old Gullet',x:1264,y:1172,echo:'u3',guard:'gullet',rgb:'120,220,230'}),
  NPC({id:'cv_cave',k:'crevice',n:'Narrow crevice',title:'Only lamplight shows it',x:2111,y:528,to:'seacave'}),
  NPC({id:'lg_stack',k:'ledge',n:'Glide ledge',title:'A sea stack, just within gliding distance',x:2158,y:1566,to:'stack'}),
  NPC({id:'harp0',k:'mech',mk:'harpoon',n:'Harpoon launcher',title:'Fire when Gullet surfaces',x:1172,y:1114,boss:'gullet',sz:14}),
  NPC({id:'harp1',k:'mech',mk:'harpoon',n:'Harpoon launcher',title:'Fire when Gullet surfaces',x:1612,y:1114,boss:'gullet',sz:14})
 ],
 sand:[[645,1044,1147,1044,54],[1637,1044,2139,1044,54],[1392,476,1392,861,54]],pedIsl:[1,2,3,5,6,7],
 zoneF:(x,y)=>ellIn(SEA_I[8],x,y,1.25)?3:x<1044?0:x<1740?1:2,floodName:'the bridge between the Beacon Isle and the north-east isle'};
