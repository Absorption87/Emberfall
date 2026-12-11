/* Balance check. 'hp lost' is the lowest point your health reached during the fight. The simulated player sidesteps danger zones a little late, like a reasonably attentive person; pass {noDodge:1} to simFight for a worst case. Open the game, start any character, then paste this into the browser console,
   or load the page as index.html?sim and it runs automatically. It fights simulated battles for
   every class at several levels, with fair gear, and prints a table. Nothing is saved. */
function simFight(cls,L,k,opt={}){
 const keep={pl,qs,MAP};
 newCharSilent(cls,L,opt);
 const M=MAPS[Object.keys(MAPS).find(id=>MAPS[id].groups.some(g=>g[0]===k))];travel(M.id);
 const g=M.groups.find(g=>g[0]===k);pl.x=g[2];pl.y=g[4];
 let n=opt.n||1,t=0,dead=false,lost=0,start=pl.hp,low=pl.hp;mobs.forEach(m=>{m.dead=true;m.respawn=1e9});
 const foes=[];for(let i=0;i<n;i++){let x=pl.x+90+i*20,y=pl.y+i*14;if(!walk(x,y)){x=pl.x;y=pl.y}const m=mkMob(k,x,y);mobs.push(m);foes.push(m)}
 pl.target=foes[0];pl.auto=true;pl.approach=true;engage(foes[0]);
 const dt=1/30;
 while(t<120){
  T+=dt;t+=dt;
  if(Math.floor(t)!==Math.floor(t-dt)){const adds=mobs.filter(m=>!m.dead&&!m.elite&&m.state==='chase'&&dist(m,pl)<90).sort((a,b)=>a.hp-b.hp);if(adds.length&&(!pl.target||pl.target.elite)){pl.target=adds[0];pl.auto=true}const wb=mobs.find(m=>!m.dead&&m.mech&&(m.mech.ward||m.mech.prisms));if(wb){const st=mobs.filter(o=>!o.dead&&o.owner===wb).sort((a,b)=>dist(a,pl)-dist(b,pl))[0];if(st&&pl.target!==st){pl.target=st;pl.auto=true;pl.approach=true}}}
  if(!pl.target||pl.target.dead){pl.target=mobs.filter(m=>!m.dead&&m.state==='chase').sort((a,b)=>dist(a,pl)-dist(b,pl))[0]||foes.find(f=>!f.dead)||null;if(pl.target){pl.auto=true;pl.approach=true}}
  if(!pl.target)break;
  if(pl.hp<pl.maxhp*.35)drink();
  if(!pl.cast&&pl.gcd<=0){const A=myAB();for(let i=A.length-1;i>=0;i--){const a=A[i];if(!abKnown(a)||(pl.cds[a.id]||0)>0||pl.res<costOf(a)||(a.fin&&pl.cp<4))continue;if(a.heal&&pl.hp>pl.maxhp*.6)continue;useAb(i);if(pl.cast||pl.gcd>0)break}}
  /* a warded boss whose ward breaks by ringing bells (the Gravewarden): run to each unrung bell and ring it, as a player would */
  {const bw=mobs.find(m=>!m.dead&&m.mech&&m.mech.ward&&m.mech.bells);const b=bw&&npcs.filter(n=>n.mk==='bell'&&n.boss===bw.k&&!bw.mech.bells[n.id]).sort((p,q)=>dist(p,pl)-dist(q,pl))[0];
   if(b){if(dist(b,pl)<45)mechUse(b);else{const a=Math.atan2(b.y-pl.y,b.x-pl.x);if(walk(pl.x+Math.cos(a)*SPD*dt,pl.y+Math.sin(a)*SPD*dt)){pl.x+=Math.cos(a)*SPD*dt;pl.y+=Math.sin(a)*SPD*dt}pl.auto=false;pl.belling=1}}
   else if(pl.belling){pl.belling=0;pl.auto=true}}
  if(!opt.noDodge)for(const g of tgs){if(g.t>g.dur*.55&&Math.hypot((pl.x-g.x)/g.r,(pl.y-g.y)/(g.r*.62))<1.05){const a=Math.atan2(pl.y-g.y,pl.x-g.x)||1;for(const d of [0,1,-1,2,-2]){const x=g.x+Math.cos(a+d)*(g.r+16),y=g.y+Math.sin(a+d)*(g.r*.62+12);if(walk(x,y)){pl.x=x;pl.y=y;pl.cast=null;break}}}}
  updPl(dt);for(const m of mobs)updMob(m,dt);updFx(dt);low=Math.min(low,pl.hp);
  if(pl.dead){dead=true;break}
 }
 const r={t:+t.toFixed(1),hp:Math.round(100*(start-Math.max(0,low))/pl.maxhp),dead,pots:(opt.pots||3)-countItem('Healing Draught')-countItem('Greater Healing Draught')-countItem('Superior Healing Draught')};
 pl=keep.pl;qs=keep.qs;if(keep.MAP)travel(keep.MAP.id);return r;
}
/* the loot ladder's tier by level along Saga 1's road: white until Grimmaw (level 3 to 4), green until the Vein
   Mother (5 to 6), blue until Thornheart (11), purple until the Glass Saint (19), then orange */
const simTier=L=>L<=3?1:L<=6?2:L<=11?3:L<=19?4:5;
function newCharSilent(cls,L,opt={}){
 pl={cls,lvl:L,xp:0,gold:0,inv:[],eq:{},fl:{},learn:Object.fromEntries(LESSON_LV.map(l=>[l,1])),prof:{},pages:[],buffs:{},bag:20,procs:[],map:'over',x:0,y:0,r:11,f:1,ph:0,hp:1,res:0,cds:{},gcd:0,swing:0,lc:-99,auto:false,target:null,k:cls,s:1,sz:11,cp:0,st:{kills:0,quests:0,crafts:0,fish:0,herbs:0,ores:0,deaths:0,bigcrit:0},tal:{},ach:{},curios:[],look:{},mods:{},nov:null,tut:{i:null,done:1},mount:0,ng:0,visited:[],lore:{},tree:{},sub:L>=20?SUB_OF[cls][opt.sub||0]:null,perks:{}};
 /* gear as a player has it (Sagas): the loot ladder's tier at that point in the story (opt.tier overrides; a boss
    is fought in the tier before its own), at the hero's item level: drops come at it, quest rewards one above */
 const P=PW[L]||L,tier=opt.tier||simTier(L);
 TE=null;for(const s of SLOTS){if(s==='trinket'&&P<9)continue;pl.eq[s]=gear(P,tier,s)}
 /* talents: opt.build picks the same column at every tier (0 = first option); otherwise a mix */
 pl.tal2={};TIER_LV.forEach((lv,i)=>{if(L>=lv)pl.tal2[lv]=opt.build!=null?opt.build:i%3});TE=null;
 const pot=P>=22?'Superior Healing Draught':P>=12?'Greater Healing Draught':'Healing Draught';if(!opt.noPots)pl.inv.push(stack(pot,opt.pots||3));
 if(opt.buffs){pl.buffs.elixir={n:'Flask',t:1800,col:'#f00',pow:.22};pl.buffs.food={n:'Well Fed',t:1800,col:'#f00',hp:.2,pow:.08}}
 TE=null;stats();pl.hp=pl.maxhp;pl.res=cls==='knight'?0:pl.maxres;
}
function runBalance(opt_plan){
 const plan=opt_plan||[[3,'wolf'],[3,'briar'],[6,'ghoul'],[6,'shaman'],[10,'shardling'],[10,'beetle'],[11,'lurker'],[13,'corsair'],[13,'shellback'],[14,'siren'],[16,'sentinel'],[16,'kite'],[17,'golem'],[18,'harpy']];
 const rows=[];
 for(const cls of Object.keys(CL))for(const [L,k] of plan){
  let a={t:0,hp:0,dead:0},b={t:0,hp:0,dead:0};const N=4;
  for(let i=0;i<N;i++){const r=simFight(cls,L,k);a.t+=r.t/N;a.hp+=r.hp/N;a.dead+=r.dead?1:0;const r2=simFight(cls,L,k,{n:3});b.t+=r2.t/N;b.hp+=r2.hp/N;b.dead+=r2.dead?1:0}
  rows.push({cls,L,mob:k,'1 foe secs':+a.t.toFixed(1),'1 foe hp lost %':Math.round(a.hp),'3 foes secs':+b.t.toFixed(1),'3 foes hp lost %':Math.round(b.hp),'3 foes deaths of 4':b.dead});
 }
 console.table(rows);return rows;
}
function runBosses(opt_plan){
 const plan=opt_plan||[[8,'warden'],[10,'boss'],[12,'vein'],[15,'gullet'],[18,'roc'],[20,'maren']],rows=[];
 for(const cls of Object.keys(CL))for(const [L,k] of plan){let t=0,hp=0,d=0;const N=3;for(let i=0;i<N;i++){const r=simFight(cls,L,k);t+=r.t/N;hp+=r.hp/N;d+=r.dead?1:0}rows.push({cls,L,boss:k,secs:+t.toFixed(1),'hp lost %':Math.round(hp),'deaths of 3':d})}
 console.table(rows);return rows;
}

/* late game: the same fights with and without draughts and buffs */
function runLate(plan,N=3){
 plan=plan||[[21,'ashwolf',1],[23,'obsid',1],[24,'slag',1],[26,'shardsen',1],[28,'stalker',1],[29,'colossus',1],[21,'ashwolf',3],[26,'comet',3],[28,'seraph',3],[25,'pyrrhax',1],[30,'heart',1]];
 const rows=[];
 for(const cls of (window.ONLY||Object.keys(CL)))for(const [L,k,n] of plan){const res={};
  for(const [lab,o] of [['bare',{noPots:1}],['kit',{pots:5,buffs:1}]]){let t=0,hp=0,d=0,p=0;for(let i=0;i<N;i++){const r=simFight(cls,L,k,{...o,n});t+=r.t/N;hp+=r.hp/N;d+=r.dead?1:0;p+=r.pots/N}res[lab]={t:+t.toFixed(0),hp:Math.round(hp),dead:d,pots:+p.toFixed(1)}}
  rows.push({cls,L,k,n,...res})}
 return rows;
}
