/* ---------- The Hollow Star: five points of a star around a vault, with dream bridges that come and go ---------- */
/* the star's geometry: centre, five tips, and the isles (tips, inner points, then the vault) */
const STC=[1276,1160];
const TIPS=[[1276,232],[2181,873],[1835,1911],[717,1911],[371,873]];
const STAR_E=[[371,873,220,174],[1276,232,174,128],[2181,873,174,128],[1835,1911,174,128],[717,1911,174,128],[1501,850,93,75],[1640,1278,93,75],[1276,1543,93,75],
 [912,1278,93,75],[1051,850,93,75],[1276,1160,232,191]];
const VAULT=STAR_E[10];
MAPS.star={id:'star',n:'The Hollow Star',w:2552,h:2320,spawn:[371,885],prep:prepStar,build:buildStar,dark:0,
 isl:{e:STAR_E,
  b:[[1315,341,1478,786,60],[1582,853,2028,868,60],[2074,954,1701,1233,60],[1660,1342,1801,1801,60],[1721,1835,1340,1585,60],[1212,1585,831,1835,60],
   [751,1801,892,1342,60],[851,1233,512,979,60],[565,867,970,853,60],[1074,786,1237,341,60],[1459,907,1380,1015,50,'dream'],
   [1565,1254,1466,1221,50,'dream'],[1276,1477,1276,1328,50,'dream'],[987,1254,1086,1221,50,'dream'],[1093,907,1172,1015,50,'dream']]},
 zones:[
  {n:"Lantern's Rest",x:0,l:'A camp of echoes',a:'spore'},
  {n:'The Shardfields',x:534,l:'The Hollow Star · Levels 25 to 27',a:'spore'},
  {n:'The Dreaming Vault',x:1102,l:'The Hollow Star · Levels 27 to 29',a:'spore'},
  {n:'The Heart',x:9999,l:'Level 30 elite',a:'ember'}
 ],
 groups:[['starling',5,981,1121,804,897],['comet',5,1172,1380,174,290],['starling',4,1172,1380,174,290],['shardsen',4,1431,1571,804,897],
  ['weaver',4,2076,2285,815,931],['comet',4,2076,2285,815,931],['stalker',4,1571,1710,1232,1325],['seraph',4,1731,1940,1853,1969],
  ['colossus',1,1835,1835,1911,1911],['stalker',2,1206,1346,1496,1589],['colossus',1,717,717,1911,1911],['seraph',2,612,821,1853,1969],
  ['shardsen',3,842,981,1232,1325],['oracle',1,786,786,1876,1876],['heart',1,1276,1276,1160,1160]],
 nodes:[['herb','Starbloom',8,14,174,2378,116,2204],['ore','Starsteel',8,12,174,2378,116,2204]],
 fish:[[371,1082,'Star Carp',135],[1276,394,'Star Carp',135],[2181,1038,'Star Carp',135],[1835,2075,'Star Carp',135],[717,2075,'Star Carp',135]],
 npcs:[
  NPC({id:'way',k:'way',n:'Waystone',title:'Travel',x:220,y:815}),
  NPC({id:'tomas',k:'ghost',n:'Tomas Ashby',title:'Echo of the First Lantern',x:383,y:804,pal:P('#6a7a9a','#d0d8f0','#e8e8f0',{hat:'cap',prop:'lantern'}),f:-1}),
  NPC({id:'quill',k:'ghost',n:'Archivist Quill',title:'Keeper of what was',x:510,y:943,pal:P('#7a6a9a','#d8d0f0','#c0c0d8',{robe:1,prop:'scroll'})}),
  NPC({id:'oona',k:'folk',n:'Starwright Oona',title:'Supplies, somehow',x:255,y:955,vendor:1,shop:[['Superior Healing Draught',132],['Superior Mana Tonic',121],['Starlight Elixir',396],['Flask of the Iron Wall',352],['Star Carp Supper',198]],pal:P('#3a4a8a','#e0c0a0','#f0d070',{robe:1,hat:'feather',prop:'staff'})}),
  NPC({id:'echo_h1',k:'echo',n:'Echo Stone',title:'The Heart of the Fallen Star',x:1051,y:815,echo:'h1',guard:'heart',rgb:'255,232,160'}),
  NPC({id:'echo_h2',k:'echo',n:'Echo Stone',title:'The Heart of the Fallen Star',x:2181,y:804,echo:'h2',guard:'heart',rgb:'255,232,160'}),
  NPC({id:'echo_h3',k:'echo',n:'Echo Stone',title:'The Heart of the Fallen Star',x:1276,y:1578,echo:'h3',guard:'heart',rgb:'255,232,160'}),
  NPC({id:'ech1',k:'ghost',n:'Old Bryn',title:'An echo',x:534,y:827,pal:P('#6a7a5a','#d8d0e0','#c0c0d0')}),
  NPC({id:'ech2',k:'ghost',n:'Sister Ama',title:'An echo',x:383,y:1001,pal:P('#7a6a8a','#d8d0e0','#c0c0d0')}),
  NPC({id:'ech3',k:'ghost',n:'Corwen the Bold',title:'An echo',x:174,y:885,pal:P('#7a5a4a','#d8d0e0','#c0c0d0')}),
  NPC({id:'pz_sky2',k:'pz',n:'Star point',title:'A little star',x:682,y:1887,grp:'sky',ord:2,quest:'constellation',sz:17}),
  NPC({id:'pz_sky4',k:'pz',n:'Star point',title:'A little star',x:1835,y:1887,grp:'sky',ord:4,quest:'constellation',sz:11}),
  NPC({id:'pz_sky1',k:'pz',n:'Star point',title:'A little star',x:2216,y:862,grp:'sky',ord:1,quest:'constellation',sz:20}),
  NPC({id:'pz_sky3',k:'pz',n:'Star point',title:'A little star',x:1276,y:197,grp:'sky',ord:3,quest:'constellation',sz:14})
 ],
 dream:false,pedIsl:[1,2,3,4],
 zoneF:(x,y)=>{if(ellIn(VAULT,x,y,1.15))return 3;if(ellIn(STAR_E[0],x,y))return 0;const a=Math.atan2(y-STC[1],x-STC[0])*180/Math.PI;return a>-162&&a<-40?1:2}};
