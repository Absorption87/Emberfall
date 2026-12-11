/* ---------- classes: base classes, their abilities, paths (subclasses), ascension ---------- */
const CL={knight:{name:'Knight',res:'Fury',rt:'fury',rc:'linear-gradient(#d9583e,#8a2a1a)',range:22,swing:2,auto:'melee',am:1,hp:115,hpL:27,pow:12,powL:4,arm:0.15,
  role:'Plate-armoured melee',desc:'Charges in shield-first. Fury builds as you trade blows and fades when the fight ends.'},
 sorcerer:{name:'Sorcerer',res:'Mana',rt:'mana',rc:'linear-gradient(#5a9cff,#2a5ab8)',range:250,swing:1.8,auto:'wand',am:0.55,hp:82,hpL:19,pow:14,powL:5,arm:0,
  role:'Ranged spellcaster',desc:'Fire for damage, frost for control. Stand still to cast, then freeze anything that gets too close.'},
 ranger:{name:'Ranger',res:'Focus',rt:'energy',rc:'linear-gradient(#f0c64a,#a07a1a)',range:240,swing:2.2,auto:'arrow',am:0.9,hp:95,hpL:22,pow:13,powL:4.5,
  arm:0.07,role:'Bow and poison',desc:'Shoots while the target closes in. Focus refills quickly, so keep the arrows flying.'},
 cleric:{name:'Cleric',res:'Mana',rt:'mana',rc:'linear-gradient(#5a9cff,#2a5ab8)',range:220,swing:2,auto:'holy',am:0.5,hp:104,hpL:24,pow:13,powL:4.6,arm:0.1,
  role:'Holy caster and self-healer',desc:'Smites from range, wraps itself in a shield of light and heals through long fights.'},
 rogue:{name:'Rogue',res:'Energy',rt:'energy',rc:'linear-gradient(#f0d04a,#a08a1a)',range:22,swing:1.4,auto:'melee',am:0.62,hp:100,hpL:23,pow:13,powL:4.7,
  arm:0.08,role:'Melee with combo points',desc:'Quick cuts build combo points; finishers spend them. Steps through shade to reach a target.'},
 stormcaller:{name:'Stormcaller',res:'Mana',rt:'mana',rc:'linear-gradient(#5a9cff,#2a5ab8)',range:230,swing:2,auto:'spark',am:0.5,hp:95,hpL:22,pow:14,powL:4.8,
  arm:0.1,role:'Lightning and totems',desc:'Chains lightning between enemies and plants totems that zap foes or heal you nearby.'}};
const AB={knight:[
  {id:'strike',lv:1,n:'Cleaving Strike',cost:15,cd:0,range:'m',ic:'sword',col:'#b8432f',d:'A heavy weapon strike.',
   use:t=>{slash(t);dmgMob(t,pl.pow*1.4+6,{melee:1})}},
  {id:'charge',lv:1,n:'Charge',cost:0,gen:20,cd:12,range:280,min:50,ic:'charge',col:'#a8662a',
   d:'Rush the target and stun it briefly. Generates 20 Fury.',use:t=>{pl.dash=t;pl.moveTo=null;pl.path=null;pl.approach=false}},
  {id:'rend',lv:2,n:'Rend',cost:10,cd:0,range:'m',ic:'drop',col:'#7a1f2a',d:'Bleeds the target over 12 sec.',
   use:t=>{slash(t);dot(t,'Rend',pl.pow*1.7,12,'#ff8070')}},
  {id:'bash',lv:4,n:'Shield Bash',cost:10,cd:10,range:'m',ic:'shield',col:'#3a5f9a',d:'Light damage and a 3 sec stun.',
   use:t=>{dmgMob(t,pl.pow*.6,{melee:1});stun(t,3)}},
  {id:'wind',lv:3,n:'Second Wind',cost:0,cd:40,self:1,off:1,ic:'heart',col:'#3f8a4a',d:'Instantly heal 35% of your health. Off the global cooldown.',
   use:()=>heal(pl.maxhp*.35)},
  {id:'whirl',lv:8,n:'Whirlwind',cost:25,cd:8,self:1,ic:'whirl',col:'#8a3a2a',d:'Spin and strike every enemy around you.',
   use:()=>{ring(pl.x,pl.y,95,'#ffe0c0');fx.push({k:'spin',x:pl.x,y:pl.y-14,t:0,dur:.35});aoe(pl.x,pl.y,95,m=>dmgMob(m,pl.pow*1.05,{melee:1}))}},
  {id:'bulwark',lv:14,n:'Bulwark',cost:0,cd:60,self:1,off:1,ic:'bulwark',col:'#3a5a7a',d:'Take 50% less damage for 8 sec. Off the global cooldown.',
   use:()=>{pl.dr=8;ft(pl,'Bulwark','#bfe0ff')}}
 ],
 sorcerer:[
  {id:'fire',lv:1,n:'Firebolt',cost:9,cd:0,range:250,cast:1.6,ic:'flame',col:'#c8551f',d:'1.6 sec cast. Hurls a bolt of fire.',
   use:t=>proj(t,'#ff8a3d',520,()=>dmgMob(t,pl.pow*1.8+8,{col:'#ffb070'}),6)},
  {id:'frost',lv:1,n:'Frost Spear',cost:8,cd:5,range:250,ic:'snow',col:'#2f7fb8',d:'Instant. Damages and slows movement by half for 5 sec.',
   use:t=>proj(t,'#8fe0ff',720,()=>{dmgMob(t,pl.pow*.9,{col:'#bdefff'});slow(t,5)},5)},
  {id:'ignite',lv:2,n:'Ignite',cost:10,cd:0,range:250,ic:'burst',col:'#9a3a1f',d:'Instant. Sets the target burning over 12 sec.',
   use:t=>proj(t,'#ffcf5a',620,()=>dot(t,'Ignite',pl.pow*1.9,12,'#ffc070'),4)},
  {id:'nova',lv:4,n:'Rime Burst',cost:12,cd:18,self:1,ic:'nova',col:'#4aa6d8',d:'Freezes nearby enemies in place for 5 sec.',
   use:()=>{ring(pl.x,pl.y,140,'#bdefff');aoe(pl.x,pl.y,140,m=>{dmgMob(m,pl.pow*.4,{col:'#bdefff'});root(m,5)})}},
  {id:'mend',lv:3,n:'Mend Flesh',cost:20,cd:15,self:1,cast:2,ic:'heart',col:'#3f8a4a',d:'2 sec cast. Heals 45% of your health.',
   use:()=>heal(pl.maxhp*.45)},
  {id:'blink',lv:8,n:'Blink',cost:6,cd:12,self:1,off:1,ic:'blink',col:'#5a4aa0',
   d:'Teleport a short distance in the direction you face. Off the global cooldown.',
   use:()=>{const t=pl.target,d=t&&!t.npc&&!t.dead?-(t.x>pl.x?1:-1):pl.f;leap(d,0,170)}},
  {id:'meteor',lv:14,n:'Meteor',cost:22,cd:20,range:250,cast:2.5,ic:'meteor',col:'#a0301a',
   d:'2.5 sec cast. A meteor crashes onto the target, hitting everything near it.',
   use:t=>{const x=t.x,y=t.y;fx.push({k:'meteor',x,y,t:0,dur:.45});later(.42,()=>{ring(x,y,115,'#ffb070');shake=.35;burst(x,y-10,'#ff9a4a',30,180);aoe(x,y,115,m=>dmgMob(m,pl.pow*3,{col:'#ffb070'}))})}}
 ],
 ranger:[
  {id:'steady',lv:1,n:'Aimed Arrow',cost:20,cd:0,range:240,ic:'arrow',col:'#7a5a2a',d:'A well-aimed arrow.',use:t=>arrow(t,()=>dmgMob(t,pl.pow*1.35+4))},
  {id:'sting',lv:1,n:'Viper Arrow',cost:15,cd:0,range:240,ic:'serpent',col:'#4a7a2a',d:'Poisons the target over 15 sec.',
   use:t=>arrow(t,()=>dot(t,'Viper venom',pl.pow*2,15,'#b6f07a'))},
  {id:'cripple',lv:2,n:'Crippling Shot',cost:15,cd:8,range:240,ic:'cripple',col:'#2f6f7a',d:'Damages and slows movement by half for 6 sec.',
   use:t=>arrow(t,()=>{dmgMob(t,pl.pow*.7);slow(t,6)})},
  {id:'volley',lv:4,n:'Volley',cost:35,cd:12,range:240,ic:'volley',col:'#8a4a2a',d:'Arrows rain on the target and every enemy close to it.',
   use:t=>{const x=t.x,y=t.y;fx.push({k:'rain',x,y,r:100,t:0,dur:.6});later(.55,()=>aoe(x,y,100,m=>dmgMob(m,pl.pow*1.05)))}},
  {id:'dress',lv:3,n:'Field Dressing',cost:0,cd:35,self:1,off:1,ic:'heart',col:'#3f8a4a',
   d:'Instantly heal 35% of your health. Off the global cooldown.',use:()=>heal(pl.maxhp*.35)},
  {id:'flip',lv:8,n:'Backflip',cost:0,cd:14,self:1,off:1,ic:'leap',col:'#5a6a3a',d:'Leap away from your target. Off the global cooldown.',
   use:()=>{const t=pl.target;leap(t&&!t.npc?pl.x-t.x:-pl.f,t&&!t.npc?pl.y-t.y:0,150)}},
  {id:'quick',lv:14,n:'Quickdraw',cost:0,cd:45,self:1,off:1,ic:'rapid',col:'#8a7a2a',d:'Shoot 60% faster for 10 sec. Off the global cooldown.',
   use:()=>{pl.rapid=10;ft(pl,'Quickdraw','#ffe27a')}}
 ],
 cleric:[
  {id:'smite',lv:1,n:'Smite',cost:8,cd:0,range:220,cast:1.5,ic:'sun',col:'#b08a2a',d:'1.5 sec cast. A bolt of searing light.',
   use:t=>proj(t,'#ffe08a',560,()=>dmgMob(t,pl.pow*1.7+8,{col:'#fff0b0'}),6)},
  {id:'brand',lv:1,n:'Holy Brand',cost:9,cd:0,range:220,ic:'brand',col:'#8a5a1a',d:'Instant. Burns the target with light over 12 sec.',
   use:t=>{beam(t);dot(t,'Holy Brand',pl.pow*1.8,12,'#ffe08a')}},
  {id:'judge',lv:2,n:'Judgement',cost:10,cd:8,range:220,ic:'judge',col:'#9a7a2a',d:'Instant. Heavy holy damage and a 1.5 sec stun.',
   use:t=>{beam(t);dmgMob(t,pl.pow*1.3+6,{col:'#fff0b0'});stun(t,1.5)}},
  {id:'ward',lv:4,n:'Radiant Shield',cost:18,cd:25,self:1,off:1,ic:'bubble',col:'#c9a24a',
   d:'Absorbs damage equal to 40% of your health for 12 sec. Off the global cooldown.',
   use:()=>{pl.shield={a:Math.round(pl.maxhp*.4),t:12};ft(pl,'Shielded','#ffe08a');ring(pl.x,pl.y,50,'#ffe08a')}},
  {id:'renew',lv:3,n:'Soothing Light',cost:12,cd:10,self:1,ic:'renew',col:'#3f8a4a',d:'Heals 10% now, then 50% more over 10 sec.',
   use:()=>{heal(pl.maxhp*.1);pl.hot={per:pl.maxhp*.5/5,tk:2,left:10}}},
  {id:'burst',lv:8,n:'Radiant Burst',cost:14,cd:10,self:1,ic:'hnova',col:'#b0902a',
   d:'Light bursts from you, burning nearby enemies and healing you 8%.',
   use:()=>{ring(pl.x,pl.y,120,'#fff0b0');aoe(pl.x,pl.y,120,m=>dmgMob(m,pl.pow*.85,{col:'#fff0b0'}));heal(pl.maxhp*.08)}},
  {id:'guard',lv:14,n:'Guardian Light',cost:0,cd:120,self:1,off:1,ic:'guard',col:'#d0b050',
   d:'For 10 sec, a blow that would kill you instead heals you to 40%. Off the global cooldown.',
   use:()=>{pl.guard=10;ft(pl,'Guardian Light','#fff0b0')}}
 ],
 rogue:[
  {id:'cut',lv:1,n:'Quick Cut',cost:40,cd:0,range:'m',cp:1,ic:'dagger',col:'#5a3a7a',d:'A fast strike. Adds 1 combo point.',
   use:t=>{slash(t);dmgMob(t,pl.pow*1.15+5,{melee:1})}},
  {id:'step',lv:3,n:'Shade Step',cost:0,cd:14,range:260,cp:1,ic:'step',col:'#3a2a5a',d:'Step through shade to behind the target. Adds 1 combo point.',
   use:t=>{const bx=t.x-(t.f||1)*(t.sz+pl.r+6),by=t.y+2;burst(pl.x,pl.y-18,'#a07ae0',14,70);if(walk(bx,by)){pl.x=bx;pl.y=by}else if(walk(t.x+(t.f||1)*(t.sz+pl.r+6),by)){pl.x=t.x+(t.f||1)*(t.sz+pl.r+6);pl.y=by}burst(pl.x,pl.y-18,'#a07ae0',14,70);pl.moveTo=null;pl.path=null}},
  {id:'evisc',lv:1,n:'Finishing Cut',cost:30,cd:0,range:'m',fin:1,ic:'evisc',col:'#8a2f3a',d:'Finisher. Damage grows with each combo point spent.',
   use:t=>{const c=pl.cp;pl.cp=0;slash(t);dmgMob(t,pl.pow*(.5+.78*c),{melee:1,col:'#ffb0b0'})}},
  {id:'low',lv:4,n:'Low Blow',cost:25,cd:12,range:'m',fin:1,ic:'star',col:'#7a6a2a',d:'Finisher. Stuns for 1 sec plus 0.6 sec per combo point.',
   use:t=>{const c=pl.cp;pl.cp=0;dmgMob(t,pl.pow*.45,{melee:1});stun(t,1+c*.6)}},
  {id:'evade',lv:2,n:'Evasion',cost:0,cd:40,self:1,off:1,ic:'evade',col:'#2f5a4a',d:'Dodge 60% of attacks for 8 sec. Off the global cooldown.',
   use:()=>{pl.evade=8;ft(pl,'Evasion','#dff')}},
  {id:'storm',lv:8,n:'Knife Storm',cost:45,cd:4,self:1,cp:1,ic:'fan',col:'#4a3a6a',d:'Throw knives at every enemy around you. Adds 1 combo point.',
   use:()=>{fx.push({k:'knives',x:pl.x,y:pl.y-16,t:0,dur:.3});aoe(pl.x,pl.y,100,m=>dmgMob(m,pl.pow*.85,{melee:1}))}},
  {id:'vanish',lv:14,n:'Vanish',cost:0,cd:60,self:1,off:1,ic:'vanish',col:'#2a2a3a',
   d:'Slip out of sight. Enemies lose track of you, and your next hit within 6 sec is critical.',
   use:()=>{for(const m of mobs)if(m.state==='chase'&&!m.temp)m.state='return';pl.lc=-99;pl.auto=false;pl.ambush=6;burst(pl.x,pl.y-18,'#5a4a7a',24,90);ft(pl,'Vanished','#c9b8ff')}}
 ],
 stormcaller:[
  {id:'lbolt',lv:1,n:'Lightning Bolt',cost:8,cd:0,range:230,cast:1.4,ic:'bolt',col:'#2f5a9a',d:'1.4 sec cast. Strikes the target with lightning.',
   use:t=>{const a=tip(t);bolt(pl.x+pl.f*13,pl.y-44,a.x,a.y);dmgMob(t,pl.pow*1.65+8,{col:'#dff6ff'})}},
  {id:'chain',lv:1,n:'Chain Lightning',cost:14,cd:6,range:230,ic:'chain',col:'#3a6aaa',d:'Instant. Arcs from the target to two more enemies nearby.',
   use:t=>{let cur=t,from={x:pl.x+pl.f*13,y:pl.y-44},mul=1.1;const hit=[];for(let i=0;i<3&&cur;i++){const a=tip(cur);bolt(from.x,from.y,a.x,a.y);dmgMob(cur,pl.pow*mul,{col:'#dff6ff'});mul-=.25;from=a;hit.push(cur);cur=nearest(cur,170,hit)}tut('chain',hit.length)}},
  {id:'sear',lv:2,n:'Cinder Totem',cost:12,cd:18,self:1,ic:'totem',col:'#8a4a1a',
   d:'Plants a totem for 12 sec that zaps the nearest enemy every 1.5 sec.',use:()=>totem('sear')},
  {id:'clap',lv:4,n:'Thunder Stomp',cost:12,cd:14,self:1,ic:'clap',col:'#4a7ab0',d:'Damages nearby enemies, knocks them back and slows them for 4 sec.',
   use:()=>{ring(pl.x,pl.y,130,'#bfe6ff');shake=.12;aoe(pl.x,pl.y,130,m=>{dmgMob(m,pl.pow*.7,{col:'#dff6ff'});slow(m,4);if(!m.elite&&!m.dead)push(m,pl.x,pl.y,90)})}},
  {id:'tide',lv:3,n:'Wellspring Totem',cost:18,cd:30,self:1,ic:'tide',col:'#2a7a8a',
   d:'Plants a totem for 12 sec that heals you 5% every 1.5 sec while you stay near it.',use:()=>totem('tide')},
  {id:'grasp',lv:8,n:'Earthen Grasp',cost:12,cd:20,self:1,ic:'grasp',col:'#5a4a2a',d:'Stone hands hold every nearby enemy in place for 4 sec.',
   use:()=>{ring(pl.x,pl.y,150,'#c9a26b');aoe(pl.x,pl.y,150,m=>root(m,4))}},
  {id:'tempest',lv:14,n:'Tempest',cost:30,cd:30,self:1,ic:'tempest',col:'#2a4a8a',
   d:'For 6 sec, lightning strikes a random enemy near you every 0.6 sec.',
   use:()=>{for(let i=0;i<10;i++)later(i*.6,()=>{if(!pl||pl.dead)return;const c=mobs.filter(m=>!m.dead&&!(m.sub>0)&&m.state!=='return'&&dist(m,pl)<240);if(!c.length)return;const m=pick(c),a=tip(m);bolt(a.x+rnd(-20,20),a.y-180,a.x,a.y,'#e8f8ff');dmgMob(m,pl.pow*.8,{col:'#dff6ff'})})}}
 ]};
const RECALL={id:'recall',n:'Return Rune',cost:0,cd:90,self:1,cast:3,
 use:()=>{if(SG.on){err('You are already home');return}if(cvHold()){err('The caravan needs you');log('Not with the caravan halfway to Mirenhalt. Wenna is counting on you.','cb');return}tpArrive=1;loadTravel('over');log('The rune carries you home to Hearthmoor.','cb')},ic:'blink',
 col:'#4a3a6a',lv:1,d:'3 sec cast. Carries you home to Hearthmoor from anywhere.'};
const SUBS={wall:{c:'knight',n:'Warden of the Wall',d:'A living fortress. More health and armor, and tools to soak up punishment.',e:{hp:0.1,arm:0.04},
  ab:[
   {id:'swall',sub:'wall',lv:20,n:'Shield Wall',cost:0,cd:45,self:1,off:1,ic:'bulwark',col:'#3a5a8a',
    d:'Raise a barrier that absorbs damage equal to 30% of your health for 10 sec.',use:()=>shieldUp(.3,10)},
   {id:'split',sub:'wall',lv:25,n:'Earthsplitter',cost:25,cd:18,self:1,ic:'clap',col:'#7a5a3a',
    d:'Slam the ground, damaging and stunning every enemy around you for 2 sec.',
    use:()=>{ring(pl.x,pl.y,120,'#d8c8a0');shake=.2;aoe(pl.x,pl.y,120,m=>{dmgMob(m,pl.pow*1.5,{melee:1});stun(m,2)})}}
  ]},
 berserk:{c:'knight',n:'Ember Berserker',d:'All offense. More power, and your blows heal you.',e:{pow:0.08,ls:0.03},
  ab:[
   {id:'rampage',sub:'berserk',lv:20,n:'Rampage',cost:30,cd:12,range:'m',ic:'sword',col:'#c8401f',d:'Three furious strikes in a row.',
    use:t=>{for(let i=0;i<3;i++)later(i*.18,()=>{if(!t.dead){slash(t);dmgMob(t,pl.pow*.95,{melee:1})}})}},
   {id:'bloodfire',sub:'berserk',lv:25,n:'Bloodfire',cost:0,cd:60,self:1,off:1,ic:'flame',col:'#a8201a',
    d:'For 12 sec your attacks deal 40% more damage and heal you for 4% of the damage dealt. Off the global cooldown.',
    use:()=>{pl.bfire=12;ft(pl,'Bloodfire!','#ff6a3a',1);burst(pl.x,pl.y-20,'#ff6a3a',24,100)}}
  ]},
 pyro:{c:'sorcerer',n:'Pyromancer',d:'Everything burns. Fire spells hit much harder.',e:{dmg:{fire:1.12,ignite:1.12,meteor:1.12}},
  ab:[
   {id:'bomb',sub:'pyro',lv:20,n:'Living Bomb',cost:14,cd:8,range:250,ic:'burst',col:'#e0601f',
    d:'The target burns for 8 sec, then explodes, damaging everything near it.',
    use:t=>{dot(t,'Living Bomb',pl.pow*1.6,8,'#ff9a3a');const tt=t;later(8,()=>{if(!tt.dead){ring(tt.x,tt.y,100,'#ffb050');aoe(tt.x,tt.y,100,m=>dmgMob(m,pl.pow*1.4,{col:'#ffb050'}))}})}},
   {id:'inferno',sub:'pyro',lv:25,n:'Inferno',cost:22,cd:20,range:250,ic:'meteor',col:'#ff4a1a',d:'Engulf the target and everything near it in fire.',
    use:t=>{ring(t.x,t.y,120,'#ff6a2a');burst(t.x,t.y-10,'#ff8a3d',40,180);aoe(t.x,t.y,120,m=>dmgMob(m,pl.pow*2.2,{col:'#ffb050'}))}}
  ]},
 frostb:{c:'sorcerer',n:'Frostbinder',d:'Control and survival. Frost spells are stronger and you are harder to kill.',
  e:{arm:0.05,hp:0.05,dmg:{frost:1.15,nova:1.15}},
  ab:[
   {id:'barrier',sub:'frostb',lv:20,n:'Ice Barrier',cost:12,cd:30,self:1,off:1,ic:'nova',col:'#7ac8f0',
    d:'A shell of ice absorbs damage equal to 25% of your health for 12 sec.',use:()=>shieldUp(.25,12)},
   {id:'spike',sub:'frostb',lv:25,n:'Glacial Spike',cost:18,cd:15,range:250,cast:2,ic:'snow',col:'#4ab0f0',
    d:'2 sec cast. A huge spike of ice that stuns the target for 3 sec.',
    use:t=>proj(t,'#bdefff',600,()=>{dmgMob(t,pl.pow*3.4,{col:'#bdefff'});stun(t,3)},8)}
  ]},
 hawk:{c:'ranger',n:'Hawkeye',d:'Long-range precision. Higher critical strike chance and heavy single shots.',e:{crit:0.05,dmg:{steady:1.1}},
  ab:[
   {id:'aimed',sub:'hawk',lv:20,n:'Piercing Shot',cost:30,cd:10,range:260,cast:2,ic:'arrow',col:'#e0b030',
    d:'2 sec cast. A heavy arrow that hits very hard.',use:t=>arrow(t,()=>dmgMob(t,pl.pow*3.6,{col:'#ffe27a'}))},
   {id:'rain',sub:'hawk',lv:25,n:'Arrow Rain',cost:35,cd:15,range:260,ic:'volley',col:'#c89a20',d:'Arrows fall on the target and every enemy near it.',
    use:t=>{ring(t.x,t.y,110,'#ffe27a');for(let i=0;i<3;i++)later(i*.25,()=>aoe(t.x,t.y,110,m=>dmgMob(m,pl.pow*.6,{col:'#ffe27a'})))}}
  ]},
 trap:{c:'ranger',n:'Trapper',d:'Poisons and snares. Damage over time is stronger and you move faster.',e:{dot:0.2,spd:0.08},
  ab:[
   {id:'snare',sub:'trap',lv:20,n:'Snare Trap',cost:20,cd:16,range:240,ic:'cripple',col:'#5a8a3a',
    d:'Pins the target in place for 4 sec and poisons it.',use:t=>{root(t,4);dot(t,'Snare Venom',pl.pow*1.8,9,'#9ae07a')}},
   {id:'xtrap',sub:'trap',lv:25,n:'Explosive Trap',cost:30,cd:18,range:240,ic:'burst',col:'#c86a2a',
    d:'An explosion at the target damages and slows everything nearby.',
    use:t=>{ring(t.x,t.y,110,'#ffb050');aoe(t.x,t.y,110,m=>{dmgMob(m,pl.pow*1.6,{col:'#ffb050'});slow(m,4)})}}
  ]},
 light:{c:'cleric',n:'Lightbringer',d:'Holy wrath. More power and big radiant strikes.',e:{pow:0.07,dmg:{smite:1.1}},
  ab:[
   {id:'verdict',sub:'light',lv:20,n:'Verdict',cost:15,cd:10,range:220,ic:'judge',col:'#f0c84a',
    d:'Radiant judgement that heals you for 8% of your health.',
    use:t=>{fx.push({k:'bolt',x1:t.x,y1:t.y-200,x2:t.x,y2:t.y-10,col:'#fff2b0',t:0,dur:.3});dmgMob(t,pl.pow*2.8,{col:'#fff2b0'});heal(pl.maxhp*.08,1)}},
   {id:'sunburst',sub:'light',lv:25,n:'Sunburst',cost:25,cd:20,self:1,ic:'sun',col:'#ffd86b',
    d:'A burst of light around you damages and stuns every enemy for 1.5 sec.',
    use:()=>{ring(pl.x,pl.y,130,'#fff2b0');aoe(pl.x,pl.y,130,m=>{dmgMob(m,pl.pow*1.5,{col:'#fff2b0'});stun(m,1.5)})}}
  ]},
 life:{c:'cleric',n:'Lifewarden',d:'Endurance. Your heals are stronger and you have more health.',e:{heal:0.15,hp:0.07},
  ab:[
   {id:'sanct',sub:'life',lv:20,n:'Sanctuary',cost:20,cd:30,self:1,off:1,ic:'renew',col:'#7adf8a',
    d:'Instantly heal 20% of your health, then another 25% over 10 sec.',use:()=>{heal(pl.maxhp*.2);pl.hot={per:pl.maxhp*.05,tk:2,left:10}}},
   {id:'aegis',sub:'life',lv:25,n:'Divine Aegis',cost:0,cd:90,self:1,off:1,ic:'guard',col:'#fff0b0',
    d:'Take 70% less damage for 6 sec. Off the global cooldown.',use:()=>{pl.aegis=6;ft(pl,'Divine Aegis','#fff0b0',1);ring(pl.x,pl.y,60,'#fff0b0')}}
  ]},
 shade:{c:'rogue',n:'Shadowblade',d:'Burst from the dark. More critical strikes and power.',e:{crit:0.05,pow:0.04},
  ab:[
   {id:'sstrike',sub:'shade',lv:20,n:'Shadowstrike',cost:35,cd:14,range:200,ic:'step',col:'#5a3a8a',
    d:'Step behind the target, strike hard and stun it for 1 sec. Adds 2 combo points.',
    use:t=>{burst(pl.x,pl.y-16,'#8a6ac8',14,70);const a=t.f||1;const x=t.x-a*24;if(walk(x,t.y)){pl.x=x;pl.y=t.y}pl.f=a;slash(t);dmgMob(t,pl.pow*2.4,{melee:1});stun(t,1);pl.cp=Math.min(5,(pl.cp||0)+2)}},
   {id:'mark',sub:'shade',lv:25,n:'Death Mark',cost:20,cd:30,range:'m',ic:'evisc',col:'#8a2a5a',
    d:'Mark the target. For 10 sec it takes 25% more damage from you.',use:t=>{t.mark=T+10;ft(t,'Marked','#ff6aa0',1)}}
  ]},
 poison:{c:'rogue',n:'Poisoner',d:'Slow, certain death. Damage over time is much stronger.',e:{dot:0.25,haste:0.04},
  ab:[
   {id:'venom',sub:'poison',lv:20,n:'Venom Blade',cost:30,cd:0,range:'m',ic:'dagger',col:'#4a8a3a',
    d:'A coated cut that poisons the target over 12 sec.',use:t=>{slash(t);dot(t,'Venom',pl.pow*3,12,'#9ae07a')}},
   {id:'cloud',sub:'poison',lv:25,n:'Toxic Cloud',cost:35,cd:18,self:1,ic:'fan',col:'#6aa04a',d:'Poison every enemy around you over 9 sec.',
    use:()=>{ring(pl.x,pl.y,115,'#9ae07a');aoe(pl.x,pl.y,115,m=>dot(m,'Toxic Cloud',pl.pow*2,9,'#9ae07a'))}}
  ]},
 thunder:{c:'stormcaller',n:'Thunderlord',d:'Raw storm power. Lightning hits harder.',e:{dmg:{lbolt:1.15,chain:1.15,tempest:1.15},pow:0.05},
  ab:[
   {id:'tclap',sub:'thunder',lv:20,n:'Thunderclap',cost:16,cd:14,self:1,ic:'clap',col:'#5a8ad8',
    d:'Thunder around you damages enemies and knocks them back.',
    use:()=>{ring(pl.x,pl.y,120,'#dff6ff');aoe(pl.x,pl.y,120,m=>{dmgMob(m,pl.pow*1.6,{col:'#dff6ff'});if(!m.elite)push(m,pl.x,pl.y,70)})}},
   {id:'sfury',sub:'thunder',lv:25,n:'Storm Fury',cost:0,cd:60,self:1,off:1,ic:'tempest',col:'#3a6ad8',
    d:'For 10 sec you cast 30% faster and Chain Lightning has no cooldown. Off the global cooldown.',
    use:()=>{pl.sfury=10;pl.cds.chain=0;ft(pl,'Storm Fury!','#dff6ff',1)}}
  ]},
 earth:{c:'stormcaller',n:'Earthshaper',d:'Stone and patience. More health and armor, and the ground fights for you.',e:{hp:0.08,arm:0.04},
  ab:[
   {id:'eshield',sub:'earth',lv:20,n:'Earthen Shield',cost:15,cd:40,self:1,off:1,ic:'grasp',col:'#8a6a3a',
    d:'Stone plates absorb damage equal to 30% of your health for 10 sec.',use:()=>shieldUp(.3,10)},
   {id:'quake',sub:'earth',lv:25,n:'Quake',cost:25,cd:25,self:1,ic:'clap',col:'#6a5030',
    d:'The ground shakes four times around you, damaging every enemy each time.',
    use:()=>{for(let i=0;i<4;i++)later(i*.9,()=>{const x=pl.x,y=pl.y;ring(x,y,125,'#d8c8a0');shake=.12;aoe(x,y,125,m=>dmgMob(m,pl.pow*.9,{col:'#e8d8b0'}))})}}
  ]}};
const SUB_OF={knight:['wall','berserk'],sorcerer:['pyro','frostb'],ranger:['hawk','trap'],cleric:['light','life'],rogue:['shade','poison'],
 stormcaller:['thunder','earth']};
const ASC={id:'asc',lv:30,n:'Ember Ascendance',cost:0,cd:180,self:1,off:1,ic:'sun',col:'#e8662a',
 d:'For 15 sec you burn with the Ember: +25% damage, +25% haste, and you heal 2% of your health every second. Off the global cooldown.',
 use:()=>{pl.asc=15;ring(pl.x,pl.y,140,'#ffcf5a');burst(pl.x,pl.y-24,'#ff8a3d',40,160);ft(pl,'Ascendance!','#ffcf5a',1);shake=.25}};

/* ---------- talents: tiers by level (the fourth option is the combo talent), combos, milestones ---------- */
const TIER_LV=[5,10,15,20,25,30];
const TIERS={knight:[
  [
   {n:'Veteran Guard',d:'Bulwark recharges 30% faster.',e:{cd:{bulwark:0.7}}},
   {n:'Deep Cuts',d:'Rend deals 35% more damage.',e:{dmg:{rend:1.35}}},
   {n:'Momentum',d:'Charge recharges 40% faster.',e:{cd:{charge:0.6}}},
   {n:'Shield Slam',d:'Shield Bash primes your next Cleaving Strike within 5 sec: +60% damage.',e:{cb:'kn5'},combo:1}
  ],
  [
   {n:'Thick Skin',d:'Take 6% less damage.',e:{dr:0.06}},
   {n:'Brutal Strikes',d:'Cleaving Strike deals 20% more damage.',e:{dmg:{strike:1.2}}},
   {n:'Whirling Steel',d:'Whirlwind deals 30% more damage and recharges 20% faster.',e:{dmg:{whirl:1.3},cd:{whirl:0.8}}},
   {n:'Rolling Charge',d:'Charge makes Whirlwind ready, and your next Whirlwind within 4 sec deals +40%.',e:{cb:'kn10'},combo:1}
  ],
  [
   {n:'Spiked Armor',d:'Enemies that hit you take 25% of the damage back.',e:{thorns:0.25}},
   {n:'Bloodlust',d:'Critical hits heal you for 30% of the damage.',e:{critHeal:0.3}},
   {n:'Executioner',d:'+25% damage to enemies below 30% health.',e:{execute:0.25}},
   {n:'Open Wounds',d:'Each Rend adds a Wound (up to 3). Cleaving Strike uses them all: +20% damage per Wound.',e:{cb:'kn15'},combo:1}
  ],
  [
   {n:'Last Stand',d:'Once a minute, dropping below 25% health gives you a shield worth 30% of your health.',e:{aegisLow:0.3}},
   {n:'Opening Assault',d:'+30% damage to enemies above 90% health.',e:{opener:0.3}},
   {n:'Field Rations',d:'Draughts heal 25% more and recharge 20% faster.',e:{potion:0.25,potionCd:0.2}},
   {n:'Relentless',d:'A killing blow makes Charge ready again. Charge from one enemy to the next.',e:{cb:'kn20'},combo:1}
  ],
  [
   {n:'Unyielding',d:'+8% health and +4% armor.',e:{hp:0.08,arm:0.04}},
   {n:'Berserk Rage',d:'+20% damage while you are below 40% health.',e:{lowHp:0.2}},
   {n:'Second Breath',d:'Second Wind recharges 40% faster.',e:{cd:{wind:0.6}}},
   {n:'Ringing Blow',d:'Shield Bash has a 50% chance to make Whirlwind ready.',e:{cb:'kn25'},combo:1}
  ],
  [
   {n:'Juggernaut',d:'Start each fight with a shield worth 15% of your health.',e:{shieldStart:0.15}},
   {n:'Warlord',d:'+8% damage.',e:{dmgAll:0.08}},
   {n:'Stunning Blow',d:'Shield Bash recharges 40% faster.',e:{cd:{bash:0.6}}},
   {n:'Unstoppable',d:'After Charge, all your damage is +20% for 6 sec.',e:{cb:'kn30'},combo:1}
  ]
 ],
 sorcerer:[
  [
   {n:'Kindling',d:'Firebolt deals 20% more damage.',e:{dmg:{fire:1.2}}},
   {n:'Bitter Cold',d:'Frost Spear deals 20% more damage.',e:{dmg:{frost:1.2}}},
   {n:'Mana Flow',d:'Spells cost 12% less.',e:{all:0.88}},
   {n:'Frostfire',d:'Frost Spear primes your next Firebolt within 6 sec: +50% damage.',e:{cb:'so5'},combo:1}
  ],
  [
   {n:'Wildfire',d:'Burns deal 30% more damage.',e:{dot:0.3}},
   {n:'Shatter',d:'Rime Burst deals 40% more damage and recharges 20% faster.',e:{dmg:{nova:1.4},cd:{nova:0.8}}},
   {n:'Shimmer',d:'Blink recharges 40% faster.',e:{cd:{blink:0.6}}},
   {n:'Thermal Shock',d:'Ignite primes Rime Burst within 6 sec: +60% damage.',e:{cb:'so10'},combo:1}
  ],
  [
   {n:'Ignition',d:'Ignite costs 40% less and deals 20% more damage.',e:{cost:{ignite:0.6},dmg:{ignite:1.2}}},
   {n:'Glacial Ward',d:'Take 8% less damage.',e:{dr:0.08}},
   {n:'Arcane Siphon',d:'Kills restore 15% of your mana.',e:{killRes:0.15}},
   {n:'Fire Starter',d:'Each Firebolt adds Heat (up to 4). Meteor uses it all: +15% damage per Heat.',e:{cb:'so15'},combo:1}
  ],
  [
   {n:'Pyroclasm',d:'+6% critical strike.',e:{crit:0.06}},
   {n:'Cold Snap',d:'Rime Burst recharges 30% faster.',e:{cd:{nova:0.7}}},
   {n:'Self-Repair',d:'Your heals are 30% stronger.',e:{heal:0.3}},
   {n:'Blink Strike',d:'After Blink, your next damaging spell within 4 sec deals +50%.',e:{cb:'so20'},combo:1}
  ],
  [
   {n:'Meteor Storm',d:'Meteor deals 35% more damage and recharges 20% faster.',e:{dmg:{meteor:1.35},cd:{meteor:0.8}}},
   {n:'Hypothermia',d:'+25% damage to enemies below 30% health.',e:{execute:0.25}},
   {n:'Emergency Ward',d:'Once a minute, dropping below 25% health gives you a shield worth 30% of your health.',e:{aegisLow:0.3}},
   {n:'Chain Reaction',d:'A killing blow makes Rime Burst ready again.',e:{cb:'so25'},combo:1}
  ],
  [
   {n:'Inferno Heart',d:'+8% damage.',e:{dmgAll:0.08}},
   {n:'Mirror Ice',d:'Start each fight with a shield worth 15% of your health.',e:{shieldStart:0.15}},
   {n:'Quickening',d:'+8% haste.',e:{haste:0.08}},
   {n:'Spellweave',d:'Firebolt and Frost Spear each prime the other: +25% if you alternate them.',e:{cb:'so30'},combo:1}
  ]
 ],
 ranger:[
  [
   {n:'Steady Hands',d:'Aimed Arrow deals 20% more damage.',e:{dmg:{steady:1.2}}},
   {n:"Viper's Kiss",d:'Viper Arrow deals 30% more damage.',e:{dmg:{sting:1.3}}},
   {n:'Fleet Foot',d:'+8% movement speed.',e:{spd:0.08}},
   {n:'Pin and Pierce',d:'Crippling Shot primes your next Aimed Arrow within 5 sec: +60% damage.',e:{cb:'ra5'},combo:1}
  ],
  [
   {n:'Barrage',d:'Volley deals 30% more damage and recharges 15% faster.',e:{dmg:{volley:1.3},cd:{volley:0.85}}},
   {n:"Hunter's Mark",d:'+30% damage to enemies above 90% health.',e:{opener:0.3}},
   {n:'Thick Hide',d:'Take 6% less damage.',e:{dr:0.06}},
   {n:'Venom Volley',d:'Viper Arrow primes Volley within 6 sec: +50% damage.',e:{cb:'ra10'},combo:1}
  ],
  [
   {n:'Toxicology',d:'Poisons deal 30% more damage.',e:{dot:0.3}},
   {n:'Quickdraw Master',d:'Quickdraw recharges 40% faster.',e:{cd:{quick:0.6}}},
   {n:'Field Medic',d:'Your heals are 30% stronger.',e:{heal:0.3}},
   {n:'Tumble Shot',d:'After Backflip, your next shot within 4 sec deals +70%.',e:{cb:'ra15'},combo:1}
  ],
  [
   {n:'Kill Shot',d:'+25% damage to enemies below 30% health.',e:{execute:0.25}},
   {n:'Survivalist',d:'Kills restore 20% of your focus.',e:{killRes:0.2}},
   {n:'Hair Trigger',d:'+6% critical strike.',e:{crit:0.06}},
   {n:'Focus',d:'Each Aimed Arrow adds Focus (up to 3). Volley uses it all: +20% damage per Focus.',e:{cb:'ra20'},combo:1}
  ],
  [
   {n:'Acrobat',d:'Backflip recharges 40% faster and you take 4% less damage.',e:{cd:{flip:0.6},dr:0.04}},
   {n:'Deadeye',d:'Aimed Arrow deals another 25% more damage.',e:{dmg:{steady:1.25}}},
   {n:'Trail Rations',d:'Draughts heal 25% more and recharge 20% faster.',e:{potion:0.25,potionCd:0.2}},
   {n:"Hunter's Instinct",d:'A killing blow makes Crippling Shot and Backflip ready again.',e:{cb:'ra25'},combo:1}
  ],
  [
   {n:'Apex Predator',d:'+8% damage.',e:{dmgAll:0.08}},
   {n:'Camouflage',d:'Start each fight with a shield worth 15% of your health.',e:{shieldStart:0.15}},
   {n:'Rapid Fire',d:'+8% haste.',e:{haste:0.08}},
   {n:'Lock and Load',d:'Crippling Shot has a 40% chance to make Volley ready.',e:{cb:'ra30'},combo:1}
  ]
 ],
 cleric:[
  [
   {n:'Zeal',d:'Smite deals 20% more damage.',e:{dmg:{smite:1.2}}},
   {n:'Searing Brand',d:'Holy Brand deals 30% more damage.',e:{dmg:{brand:1.3}}},
   {n:'Grace',d:'Your heals are 15% stronger.',e:{heal:0.15}},
   {n:'Branded Smite',d:'Holy Brand primes your next Smite within 6 sec: +50% damage.',e:{cb:'cl5'},combo:1}
  ],
  [
   {n:'Righteousness',d:'Judgement deals 30% more damage and recharges 15% faster.',e:{dmg:{judge:1.3},cd:{judge:0.85}}},
   {n:'Bulwark of Faith',d:'Radiant Shield recharges 30% faster.',e:{cd:{ward:0.7}}},
   {n:'Dawnlight',d:'Radiant Burst deals 30% more damage.',e:{dmg:{burst:1.3}}},
   {n:'Judgement Day',d:'Judgement primes Radiant Burst within 6 sec: +60% damage.',e:{cb:'cl10'},combo:1}
  ],
  [
   {n:'Martyr',d:'Enemies that hit you take 25% of the damage back.',e:{thorns:0.25}},
   {n:'Holy Fervor',d:'Critical hits heal you for 30% of the damage.',e:{critHeal:0.3}},
   {n:'Penance',d:'+25% damage to enemies below 30% health.',e:{execute:0.25}},
   {n:'Sanctuary',d:'After Soothing Light, your next damaging spell within 6 sec deals +40%.',e:{cb:'cl15'},combo:1}
  ],
  [
   {n:'Blessed Mail',d:'Take 7% less damage.',e:{dr:0.07}},
   {n:'Divine Spark',d:'+6% critical strike.',e:{crit:0.06}},
   {n:'Holy Water',d:'Draughts heal 25% more and recharge 20% faster.',e:{potion:0.25,potionCd:0.2}},
   {n:'Zealous Fire',d:'Each Smite adds Zeal (up to 4). Judgement uses it all: +20% damage per Zeal.',e:{cb:'cl20'},combo:1}
  ],
  [
   {n:'Guardian Angel',d:'Once a minute, dropping below 25% health gives you a shield worth 35% of your health.',e:{aegisLow:0.35}},
   {n:'Wrath',d:'+30% damage to enemies above 90% health.',e:{opener:0.3}},
   {n:'Renewal',d:'Your heals are 25% stronger.',e:{heal:0.25}},
   {n:'Absolution',d:'A killing blow makes Judgement ready again.',e:{cb:'cl25'},combo:1}
  ],
  [
   {n:'Avatar of Light',d:'+8% damage.',e:{dmgAll:0.08}},
   {n:'Sanctified',d:'Start each fight with a shield worth 15% of your health.',e:{shieldStart:0.15}},
   {n:'Saint',d:'Your heals are 30% stronger.',e:{heal:0.3}},
   {n:'Shielded Wrath',d:'After Radiant Shield, all your damage is +25% for 8 sec.',e:{cb:'cl30'},combo:1}
  ]
 ],
 rogue:[
  [
   {n:'Serrated Blade',d:'Quick Cut deals 20% more damage.',e:{dmg:{cut:1.2}}},
   {n:'Lethality',d:'Finishing Cut deals 25% more damage.',e:{dmg:{evisc:1.25}}},
   {n:'Efficiency',d:'Abilities cost 12% less energy.',e:{all:0.88}},
   {n:'Shadow Strike',d:'Shade Step primes your next Finishing Cut within 5 sec: +50% damage.',e:{cb:'ro5'},combo:1}
  ],
  [
   {n:'Ambush',d:'+35% damage to enemies above 90% health.',e:{opener:0.35}},
   {n:'Whirling Knives',d:'Knife Storm deals 30% more damage.',e:{dmg:{storm:1.3}}},
   {n:'Light Feet',d:'Take 6% less damage.',e:{dr:0.06}},
   {n:'Opening Gambit',d:'Low Blow primes Knife Storm within 5 sec: +60% damage.',e:{cb:'ro10'},combo:1}
  ],
  [
   {n:'Hemorrhage',d:'Bleeds and poisons deal 30% more damage.',e:{dot:0.3}},
   {n:'Shadow Walk',d:'Shade Step recharges 40% faster.',e:{cd:{step:0.6}}},
   {n:'Adrenaline',d:'Kills restore 25% of your energy.',e:{killRes:0.25}},
   {n:'Relentless Cuts',d:'Finishing Cut has a 40% chance to make Shade Step ready.',e:{cb:'ro15'},combo:1}
  ],
  [
   {n:'Cut Throat',d:'+25% damage to enemies below 30% health.',e:{execute:0.25}},
   {n:'Elusive',d:'Evasion recharges 40% faster.',e:{cd:{evade:0.6}}},
   {n:'Keen Edge',d:'+6% critical strike.',e:{crit:0.06}},
   {n:'Killing Spree',d:'A killing blow makes Shade Step ready again. Step from one enemy to the next.',e:{cb:'ro20'},combo:1}
  ],
  [
   {n:'Leech Blade',d:'Critical hits heal you for 25% of the damage.',e:{critHeal:0.25}},
   {n:'Dirty Tricks',d:'Low Blow recharges 40% faster.',e:{cd:{low:0.6}}},
   {n:'Hip Flask',d:'Draughts heal 25% more and recharge 20% faster.',e:{potion:0.25,potionCd:0.2}},
   {n:'From the Shadows',d:'After Vanish or Shade Step, all your damage is +25% for 5 sec.',e:{cb:'ro25'},combo:1}
  ],
  [
   {n:'Assassin',d:'+8% damage.',e:{dmgAll:0.08}},
   {n:'Ghost',d:'Vanish recharges 40% faster and each fight starts with a small shield.',e:{cd:{vanish:0.6},shieldStart:0.08}},
   {n:'Bloodthirst',d:'+20% damage while you are below 40% health.',e:{lowHp:0.2}},
   {n:'Bladestorm',d:'Each Quick Cut adds an Edge (up to 5). Knife Storm uses them all: +12% damage per Edge.',e:{cb:'ro30'},combo:1}
  ]
 ],
 stormcaller:[
  [
   {n:'Overcharge',d:'Lightning Bolt deals 20% more damage.',e:{dmg:{lbolt:1.2}}},
   {n:'Forked Path',d:'Chain Lightning deals 25% more damage.',e:{dmg:{chain:1.25}}},
   {n:'Deep Wells',d:'Your heals are 15% stronger.',e:{heal:0.15}},
   {n:'Static Charge',d:'Chain Lightning primes your next Lightning Bolt within 6 sec: +60% damage.',e:{cb:'st5'},combo:1}
  ],
  [
   {n:'Cinder Spirits',d:'Cinder Totem deals 35% more damage.',e:{dmg:{sear:1.35}}},
   {n:'Rolling Thunder',d:'Thunder Stomp recharges 30% faster.',e:{cd:{clap:0.7}}},
   {n:'Static Skin',d:'Enemies that hit you take 20% of the damage back.',e:{thorns:0.2}},
   {n:'Totemic Focus',d:'Placing a Cinder Totem primes Thunder Stomp within 6 sec: +60% damage.',e:{cb:'st10'},combo:1}
  ],
  [
   {n:'Galeforce',d:'+7% haste.',e:{haste:0.07}},
   {n:'Rooted Earth',d:'Earthen Grasp recharges 35% faster.',e:{cd:{grasp:0.65}}},
   {n:'Spirit Siphon',d:'Kills restore 20% of your mana.',e:{killRes:0.2}},
   {n:'Ground Current',d:'Earthen Grasp primes Chain Lightning within 6 sec: +70% damage.',e:{cb:'st15'},combo:1}
  ],
  [
   {n:'Eye of the Storm',d:'Tempest deals 30% more damage and recharges 20% faster.',e:{dmg:{tempest:1.3},cd:{tempest:0.8}}},
   {n:'Bedrock',d:'Take 7% less damage.',e:{dr:0.07}},
   {n:'Spring Water',d:'Draughts heal 25% more and recharge 20% faster.',e:{potion:0.25,potionCd:0.2}},
   {n:'Conduit',d:'Each Lightning Bolt adds Charge (up to 4). Tempest uses it all: +15% damage per Charge.',e:{cb:'st20'},combo:1}
  ],
  [
   {n:'Storm Surge',d:'+30% damage to enemies above 90% health.',e:{opener:0.3}},
   {n:'Conductor',d:'+6% critical strike.',e:{crit:0.06}},
   {n:'Earthen Ward',d:'Once a minute, dropping below 25% health gives you a shield worth 30% of your health.',e:{aegisLow:0.3}},
   {n:'Storm Front',d:'Thunder Stomp has a 40% chance to make Chain Lightning ready.',e:{cb:'st25'},combo:1}
  ],
  [
   {n:"Thunderlord's Wrath",d:'+8% damage.',e:{dmgAll:0.08}},
   {n:'Stoneform',d:'Start each fight with a shield worth 15% of your health.',e:{shieldStart:0.15}},
   {n:'Ancestral Tide',d:'Your heals are 30% stronger.',e:{heal:0.3}},
   {n:'Eye of Calm',d:'A killing blow makes Earthen Grasp and Thunder Stomp ready again.',e:{cb:'st30'},combo:1}
  ]
 ]};
const COMBOS={kn5:{t:'combo',a:['bash'],b:['strike'],win:5,x:0.6},kn10:{t:'combo',a:['charge'],b:['whirl'],win:4,x:0.4,reset:1},
 kn15:{t:'stack',a:['rend'],b:['strike'],max:3,x:0.2,s:'Wounds'},kn20:{t:'kill',a:['charge']},kn25:{t:'reset',a:['bash'],b:['whirl'],ch:0.5},
 kn30:{t:'after',a:['charge'],win:6,x:0.2,s:'Unstoppable'},so5:{t:'combo',a:['frost'],b:['fire'],win:6,x:0.5},
 so10:{t:'combo',a:['ignite'],b:['nova'],win:6,x:0.6},so15:{t:'stack',a:['fire'],b:['meteor'],max:4,x:0.15,s:'Heat'},
 so20:{t:'combo',a:['blink'],b:['any'],win:4,x:0.5},so25:{t:'kill',a:['nova']},
 so30:{t:'combo',a:['frost','fire'],b:['fire','frost'],win:6,x:0.25,alt:1},ra5:{t:'combo',a:['cripple'],b:['steady'],win:5,x:0.6},
 ra10:{t:'combo',a:['sting'],b:['volley'],win:6,x:0.5},ra15:{t:'combo',a:['flip'],b:['any'],win:4,x:0.7},
 ra20:{t:'stack',a:['steady'],b:['volley'],max:3,x:0.2,s:'Focus'},ra25:{t:'kill',a:['cripple','flip']},
 ra30:{t:'reset',a:['cripple'],b:['volley'],ch:0.4},cl5:{t:'combo',a:['brand'],b:['smite'],win:6,x:0.5},
 cl10:{t:'combo',a:['judge'],b:['burst'],win:6,x:0.6},cl15:{t:'combo',a:['renew'],b:['any'],win:6,x:0.4},
 cl20:{t:'stack',a:['smite'],b:['judge'],max:4,x:0.2,s:'Zeal'},cl25:{t:'kill',a:['judge']},cl30:{t:'after',a:['ward'],win:8,x:0.25,s:'Shielded Wrath'},
 ro5:{t:'combo',a:['step'],b:['evisc'],win:5,x:0.5},ro10:{t:'combo',a:['low'],b:['storm'],win:5,x:0.6},ro15:{t:'reset',a:['evisc'],b:['step'],ch:0.4},
 ro20:{t:'kill',a:['step']},ro25:{t:'after',a:['vanish','step'],win:5,x:0.25,s:'From the Shadows'},
 ro30:{t:'stack',a:['cut'],b:['storm'],max:5,x:0.12,s:'Edges'},st5:{t:'combo',a:['chain'],b:['lbolt'],win:6,x:0.6},
 st10:{t:'combo',a:['sear'],b:['clap'],win:6,x:0.6},st15:{t:'combo',a:['grasp'],b:['chain'],win:6,x:0.7},
 st20:{t:'stack',a:['lbolt'],b:['tempest'],max:4,x:0.15,s:'Charge'},st25:{t:'reset',a:['clap'],b:['chain'],ch:0.4},st30:{t:'kill',a:['grasp','clap']}};
const MILESTONE={20:{t:'Pathfinder',s:'Varn has nothing left to teach you. Beat him in the Trial of the Yard, then Hask will show you the paths.'},
 30:{t:'Emberborn',s:'The Ember answers you now. Ember Ascendance is yours (key 0).'}};
