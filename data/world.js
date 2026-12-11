/* ---------- the world: constructors, the land table, hazards and tools ----------
   Every land's layout, people and spawns live in data/lands/, one file per land, in the order
   they were first added to the game (Object.keys(MAPS) follows it). */
const NPC=o=>Object.assign({npc:1,f:1,s:1,sz:12},o);
const P=(b,s,h,x)=>Object.assign({b,s,h},x||{});
const zoneIn=(M,x,y)=>{if(M.mir)x=M.w-x;if(M.zoneF&&y!=null)return M.zones[M.zoneF(x,y)]||M.zones[0];let z=M.zones[0];const v=M.vert?y:x;for(const q of M.zones)if(v>=q.x)z=q;return z};
const MAPS={};

/* land hazards: darkness in the mines, heat in the Cinder Wastes (see js/rules.js) */
const HAZ={drain:[1.25,1.9,2.7],darkHurt:0.03,darkRamp:0.0075,darkMax:0.12,lampCd:120,heat:1.6,crust:10,hotHurt:0.05,hotPow:0.75,springCd:75};
/* tools given by quests, and which tool opens which kind of secret */
const TOOLS={lantern:{n:"Kessa's Glowlamp",d:'Your light lasts much longer in the dark, and it shows narrow crevices that lead to hidden places, even back in Hearthmoor.'},
 glider:{n:"Aerin's Glider",d:'Lets you jump from glide ledges across gaps and down to lower isles, even in lands you have already explored.'},
 helm:{n:"Nell's Diving Helm",
  d:'You can wade the flooded bridges and sandbars of the Reach at high tide, and dive at bubbling spots, even in the lands you have already explored.'},
 cloak:{n:"Brask's Salamander Cloak",
  d:'Heat builds half as fast. You can walk on cooled lava crusts, which cut across the spiral road, and pass through flame seals in earlier lands.'},
 glass:{n:"Quill's Starglass",
  d:'Faded enemies of the Hollow Star take only half damage instead of a fifth. It also shows dream rifts, tears in the air left behind when the star fell, back in earlier lands.'}};
const TOOL_OF={lamp:'lantern',wings:'glider',relay:'helm',nightwatch:'cloak',constellation:'glass'};

/* geometry helpers for island layouts */
const edgePt=(e,tx,ty,k=.88)=>{const dx=tx-e[0],dy=ty-e[1],t=1/Math.sqrt((dx/e[2])**2+(dy/e[3])**2);return[Math.round(e[0]+dx*t*k),Math.round(e[1]+dy*t*k)]};
const linkE=(A,B,w,tag)=>{const s=[...edgePt(A,B[0],B[1]),...edgePt(B,A[0],A[1]),w];if(tag)s.push(tag);return s};
const ellIn=(e,x,y,k=1)=>((x-e[0])/(e[2]*k))**2+((y-e[1])/(e[3]*k))**2<=1;
