/* ---------- Hollowroot Crypt: the dungeon beneath the Ashen Hollow, an instance ---------- */
MAPS.crypt={id:'crypt',n:'Hollowroot Crypt',w:1640,h:1000,spawn:[165,520],prep:prepCrypt,build:buildCrypt,dark:1,inst:1,
 isl:{e:[],b:[[318,520,452,500,64],[758,420,886,300,64],[758,600,886,730,64],[1176,290,1306,430,64],[1176,750,1306,620,64]],
  r:[[60,410,260,220],[440,330,320,320],[880,150,300,280],[880,610,300,280],[1300,330,300,370]]},
 zones:[{n:'Hollowroot Crypt',x:0,l:'Dungeon · levels 2 to 3',a:'spore'},{n:"The Gravewarden's Hall",x:1290,l:'Level 3 elite',a:'ember'}],
 groups:[['skel',4,470,730,360,620],['cbat',3,910,1150,180,400],['skel',2,910,1150,640,860],['cbat',2,910,1150,640,860],['warden',1,1430,1430,515,515]],
 nodes:[],fish:[],
 npcs:[
  NPC({id:'p5',k:'portal',n:'Crypt stairs',title:'Back up to Ashen Hollow',x:100,y:470,to:'over',at:[2271,262],rgb:'200,180,255',sz:24}),
  NPC({id:'chest',k:'chest',n:"The Gravewarden's Chest",title:'Treasure',x:1545,y:520,sz:14}),
  NPC({id:'echo_w1',k:'echo',n:'Echo Stone',title:'The Gravewarden',x:600,y:380,echo:'w1',guard:'warden',rgb:'200,180,255'}),
  NPC({id:'echo_w2',k:'echo',n:'Echo Stone',title:'The Gravewarden',x:1030,y:840,echo:'w2',guard:'warden',rgb:'200,180,255'}),
  NPC({id:'bell0',k:'mech',mk:'bell',n:'Grave bell',title:'Ring it during the fight',x:1340,y:420,boss:'warden'}),
  NPC({id:'bell1',k:'mech',mk:'bell',n:'Grave bell',title:'Ring it during the fight',x:1540,y:420,boss:'warden'}),
  NPC({id:'bell2',k:'mech',mk:'bell',n:'Grave bell',title:'Ring it during the fight',x:1440,y:640,boss:'warden'})
 ]};
