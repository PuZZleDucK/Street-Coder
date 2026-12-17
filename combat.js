'use strict';
// Data shared by combat, selection, training and animation routing. All times seconds.
const kits=[
 ['ANALYTICAL ENGINE','Card dealer','Note G','Loop Loom','Bernoulli Cascade','Pin gold cards with J. K repeats every pin.'],
 ['C','Memory thief','Pointer','Free( )','Stack Overflow','J marks on hit. K teleports up close or to a * mark.'],
 ['COBOL','Control','Read Tape','Debug','Grand Compiler','J slows the target. K steals health up close.'],
 ['PYTHON','Trickster','Yield','Except','Infinite Generator','J skims low. Time K just before impact to counter.'],
 ['LINUX','Pressure','Fork','Force Push','Kernel Panic','J forks in two. K breaks guard and sends them flying.'],
 ['APOLLO','Orbital','Uplink','1202 Alarm','Lunar Module','J aims from above. K launches you over incoming code.']
];
const law={
 N:{idle:1.2,walk:.54,dash:.15},G:{in:.09,out:.1,hold:.8},A:{up:.33,down:.33},
 C:{quick:[.11,.26],special:[.21,.42],super:[.32,.62],chain:.32},H:{in:.07,out:.17},F:.65,V:.62
};
const roles=['quick','special','super'];
const victoryKeys=['victory','victory2','victory3'];
const idleKeys=['idle','idle2','idle3'];
// Cosmetic randomness must not advance the AI or the round winner's RNG.
// Start anywhere, then draw uniformly from the other two at each seam.
let idleSeed=globalThis.crypto?.getRandomValues?.(new Uint32Array(1))[0]||(Date.now()|1);
function chooseIdle(previous){
 idleSeed^=idleSeed<<13;idleSeed^=idleSeed>>>17;idleSeed^=idleSeed<<5;
 let u=(idleSeed>>>0)/4294967296;
 return previous==null?Math.floor(u*3):(previous+1+Math.floor(u*2))%3
}
function stepIdle(f,dt){
 if(f.dummy)return;
 if(f.act||f.guard||f.stun||f.walk||f.z||f.dash||clock-f.guardOff<law.G.out){
  f.idleT=-1;return
 }
 if(f.idleT<0){f.idleT=0;f.idlePick=chooseIdle(f.idlePick);return}
 f.idleT+=dt;
 while(f.idleT>=law.N.idle-1e-9){
  f.idleT=Math.max(0,f.idleT-law.N.idle);
  f.idlePick=chooseIdle(f.idlePick)
 }
}
function victoryOptions(i){
 const clips=typeof reels!=='undefined'&&reels[ids[i]]?.meta.clips;
 return victoryKeys.filter((key,n)=>!n||clips?.[key])
}
const superBeat=.48,fightBanner=.78;
const pad=n=>String(Math.floor(n)).padStart(6,'0');
let coached=false,runChain=0,matchChain=0,checkpoint=0;
let practice=false,level=0,enemy=1,tour=[],score=0,secret=false;
let heroes,shots,flashes,bell,timer,shock,freeze,endTimer,win,clock,chain,ai,impact,superCut,doneBonus;
let keys=new Set(),buffer=[],lastMove=['',-1],held=new Set(),rounds=[0,0],round=1;
function player(i,p){
 return {i,p,guardOff:-1,lastAbsorb:-1,idleT:0,idlePick:chooseIdle(),x:p?975:305,z:0,vel:0,speed:0,dir:p?-1:1,hp:100,bar:100,meter:practice?100:36,act:null,stun:0,guard:false,parry:0,reGuard:0,flash:0,dash:0,delay:0,dashDir:0,heat:0,shield:0,repeats:0,lastN:-1,stride:0,walkMix:0,power:0,marks:0,drag:0,slow:0,walk:false,combo:0,since:1,pose:null,action:'',label:0,except:0,pulse:0}
}
function startRun(){
 coached=typeof prefs!=='undefined'&&!prefs.tutorial;
 runChain=matchChain=checkpoint=score=0;level=0;rounds=[0,0];round=1;
 tour=[1,3,2,0,4,5].filter(j=>j!==selected);
 if(practice)tour=[(selected+1)%6];
 enemy=tour[0];change('versus');sfx('select')
}
function resetKeys(){keys.clear();buffer=[];lastMove=['',-1];held.clear()}
// Follow either red life bar, including recovery from Debug or Free Spar.
const lowHealth=hp=>hp<26;
let roundLow=false;
function fightMusic(){window.music?.scene('fight',enemy,round,roundLow)}
function startFight(){
 roundLow=false;change('fight');
 setupBout();sfx(practice?'go':'round')
}
function setupBout(){
 resetKeys();
 heroes=[player(selected,0),player(enemy,1)];timer=80;shock=freeze=endTimer=clock=chain=impact=superCut=0;
 ai={guard:0,next:1,dir:0,step:0,chain:-4,read:0,tip:false,recent:[],
     lastHop:-10,hopX:0,hops:0,watchUntil:-1};
 shots=[];flashes=[];bell=practice?.45:1.7;initCoach()
}
function levelUp(){
 level++;checkpoint=score;matchChain=0;rounds=[0,0];round=1;
 if(level===5){change('ending');sfx('clear');return}
 enemy=tour[level];
 if([1,3].includes(level)){resetKeys();change('bonus');bonus.init(level===1?0:1,selected)}
 else change('versus')
}
function finishBonus(points,pass){
 if(mode!=='bonus')return;award(points);checkpoint=score;doneBonus={points,pass};change('bonusEnd');sfx(pass?'clear':'back')
}
// Ranking is settled when the player ends the run, not on every hit or retry.
function award(n){if(!practice)score+=Math.round(n)}
function flash(type,x,y,col,dur=.4,word='',r=1){
 flashes.push({type,x,y,col,t:0,dur,word,r,seed:Math.random()*91})
}
function call(f,msg){
 f.label=.79;f.action=msg
}
function action(f,n){
 if(f.stun>0||(f.heat>=100&&n!==2)||f.dash>0||f.pose||f.guard)return false;
 let link=f.act;
 if(link&&(!link.fired||n<=link.n||link.age-link.wind>.32))return false;
 if(n===2&&f.meter<100){
  if(!f.p){call(f,'CHARGE '+Math.floor(f.meter)+'%');sfx('back')}
  return true
 }
 f.repeats=f.lastN===n?f.repeats+1:1;f.lastN=n;
 if(n===2){f.heat=0;f.cooling=0}
 else {f.heat=Math.min(122,f.heat+(n===0?29:36)+(f.repeats>2?10:0))}
 let [wind,dur]=law.C[roles[n]];
 f.act={n,age:0,wind,end:wind+dur,fired:false,chain:!!link};
 if(heroes[1-f.p].dummy)f.act.sequence=(link?.sequence||'')+'jkl'[n];
 if(link){flash('word',f.x,257,cyan,.53,'CHAIN!');sfx('combo',f.p*.6-.3);if(!f.p)learn('chain')}
 if(n===2){f.meter=0;superCut=superBeat;impact=f.p;sfx('super',f.p*.6-.3,f.i)}
 if(!f.p)learn(['cast','skill','super'][n]);
 call(f,kits[f.i][n+2].toUpperCase());return true
}
// Facing belongs to the pair, not to the current move. At exact overlap
// (typically mid-jump), keep the last side until someone actually crosses.
function facePair(f,o){
 f.dir=Math.sign(o.x-f.x)||f.dir;o.dir=-f.dir
}
function aimLaunch(s){
 let f=s.f,gap=Math.abs(heroes[1-f.p].x-f.x);
 s.dir=f.dir;s.v=Math.abs(s.v)*s.dir;
 s.x=f.x+s.dir*Math.min(s.muzzle,gap*.76)
}
function addShot(f,key,dx,z,vx,dmg,rad=24,extra={}){
 if(f.p&&coaching()){
  z=52;vx=570;extra.training=tutor;
  // Even at the wall allow time to read the jump prompt before contact.
  extra.delay=Math.max(0,.74-(Math.abs(f.x-heroes[0].x)-dx)/vx)
 }
 let s={f,key,x:f.x+f.dir*dx,z,v:vx*f.dir,dmg,rad,age:0,ttl:1.9,delay:0,vy:0,dir:f.dir,heavy:false,col:color[f.i],...extra};
 // A falling target marker or a pinned repeat has a fixed world origin.
 if(s.v&&extra.x===undefined){s.muzzle=dx;aimLaunch(s)}
 shots.push(s)
}
function release(f,o,n){
 facePair(f,o);
 if(!f.p&&!coaching()&&!practice&&n!==2){
  // A second identical pair from the same spot is a tell. Moving to
  // a different range, getting airborne, or breaking rhythm resets it.
  let h=ai.recent;
  if(f.z||h.length&&(Math.abs(h[0].gait-f.stride)*225/TAU>104||clock-h.at(-1).t>1.85)){
   h.length=0;ai.read=0
  }
  h.push({n,gait:f.stride,t:clock});if(h.length>5)h.shift();
  if(h.length>=3){
   let same=h.slice(-3).every(a=>a.n===n);
   let pair=h.length>=4&&n===h.at(-3).n&&h.at(-2).n===h.at(-4).n;
   ai.read=same||pair?Math.min(3,ai.read+1):0
  }
 }
 let i=f.i,u=f.z+196,dx=Math.min(108,Math.abs(o.x-f.x)*.56);
 if(typeof reels!=='undefined'){
  const m=reels[ids[i]]?.meta;
  if(m?.frames.C){
   let [px,py]=m.frames.C.palm,[rx,ry]=m.root;
   dx=Math.min((rx-px)*316/m.referenceHeight,Math.abs(o.x-f.x)*.76);
   u=f.z+(ry-py)*316/m.referenceHeight
  }
 }
 if(f.dummy){dx=106;u=f.z+195}
 // Delayed effects can survive into a cancel. Keep the handoff on this
 // activation, not on an earlier cast or a reflected code packet.
 function send(...args){addShot(f,...args);shots.at(-1).actor=f.act}
 if(n!==2)sfx(n?'special':'cast',f.p*.8-.4,i);
 if(f.dummy){
  // One reproducible incoming line, on the same collision path as a real cast.
  let type=f.packet;
  for(let j=0;j<(type==='burst'?5:1);j++)
   send('echo',dx,type==='low'?25:type==='high'?270:138,740,9,type==='low'?15:24,
    {delay:j*.135,heavy:type==='break',crush:type==='break',probe:true});
  return
 }
 if(n===0){
 f.meter=Math.min(100,f.meter+4);
 switch(i){
 case 0:send('card',dx,u,865,8,19,{mark:1});break;
 case 1:send('*',dx,u,1030,9,23,{mark:1});break;
 case 2:send('tape',dx,u,752,10,29,{slow:1.3});break;
 case 3:send('snake',dx,46,726,10,24);break;
 case 4:for(let j=0;j<2;j++)send('fork',dx,u-58*j,820,5,17,{delay:j*.125});break;
 case 5:send('orbit',dx,470,0,12,40,{x:o.x,delay:.26,vy:-1080});break
 }
 }else if(n===1){
 switch(i){
 case 0:
 send('loop',dx,u,706,11,42,{repeat:true,heavy:true});break;
 case 1:{
 let prev=f.x;if(!o.marks&&Math.abs(f.x-o.x)>444){call(f,'FREE( )  •  PACKET');send('free',48,u,705,11,46,{ttl:.55,heavy:true});break}
 call(f,o.marks?'* MARK  •  TELEPORT':'CLOSE  •  TELEPORT');
 f.x=clamp(o.x+f.dir*160,164,1116);
 // Make room on the intended side even against a wall. A zero gap left
 // the outcome to player order and could point Free out of the arena.
 if((f.x-o.x)*f.dir<144)o.x=f.x-f.dir*144;
 facePair(f,o);
 flash('blink',prev,400,color[i]);flash('blink',f.x,400,color[i]);
 send('free',48,u,490,o.marks?16:8,67,{consume:true,marked:!!o.marks,ttl:.28,heavy:true});break}
 case 2:send('moth',65,u,600,15,63,{ttl:.68,heal:7,heavy:true});break;
 case 3:f.except=.28;f.catchToken=f.act;send('snake',45,97,476,6,21,{delay:.46});break;
 case 4:send('git',dx,128+f.z,1060,16,94,{ttl:.6,crush:true,heavy:true,push:680});break;
 case 5:if(!f.z)f.takeoff='alarm';f.vel=720;send('pulse',dx,65,774,14,51,{heavy:true});break
 }
 }else{
 let opt={heavy:true,crush:true,super:true};
 for(let j=0;j<[6,4,3,7,5,4][i];j++){
 let delay=j*.098;
 switch(i){
 case 0:send('card',65,65+j*41,980,5.5,35,{...opt,delay});break;
 case 1:send('stack',88,69+j*60,850,8,49,{...opt,delay});break;
 case 2:send('tape',80,70+j*95,1050,10,76,{...opt,delay});break;
 case 3:send('snake',86,39+(j%3)*88,986,4.5,40,{...opt,delay});break;
 case 4:send('git',88,48+j*51,1200,6,52,{...opt,delay});break;
 case 5:send('orbit',32,522,0,8,65,{...opt,delay,x:clamp(o.x+(j-1)*48,50,1230),vy:-1000});break
 }
 }
 }
}
function collide(s,o){
 let f=s.f;
 if(o.shield>0&&!s.super){flash('pop',s.x,599-s.z,cyan,.18,'',.55);sfx('block');return}
 if(o.except>0){
 o.except=0;sfx('parry');flash('word',o.x,233,cyan,.73,'EXCEPT!');
 if(o.catchToken)o.catchToken.caught=true;
 addShot(o,'snake',50,159,1150,19,62,{heavy:true,crush:true});
 if(typeof moveLab!=='undefined'&&mode==='lab')moveLab.contact(s,o,'counter');
 return
 }
 let parry=o.guard&&o.parry>0,blocked=o.guard&&!s.crush;
 let col=parry||blocked?cyan:snow;
 if(blocked||parry)o.lastAbsorb=clock;
 if(parry){
  sfx('parry');flash('word',o.x,212,cyan,.81,'PERFECT!');o.meter=Math.min(100,o.meter+25);o.parry=0;
  let watchAir=o.p&&clock<ai.watchUntil&&Math.abs(f.x-ai.hopX)<112;
  addShot(o,'echo',48,watchAir?218:clamp(s.z,55,225),910,8,29);
  if(!o.p){learn('guard');ai.recent.length=0;ai.read=ai.hops=0;ai.watchUntil=-1}
  else if(ai.read&&!practice){
   ai.next=.17;ai.guard=.11;
   if(!ai.tip){flash('word',640,212,gold,1.45,'PREDICTED!   MOVE OR JUMP');ai.tip=true}
  }
 }else if(blocked){
 o.speed=s.dir*80;sfx('block');o.meter=Math.min(100,o.meter+8);if(!o.p)learn('guard')
 }else{
  if(o.guard)flash('word',o.x,212,hot,.7,'GUARD BREAK');
  o.reaction=o.stun?'stagger':o.guard?'break':o.act?'cast-hit':o.z?'air-hit':'hit';o.lastImpact=clock;
  o.guard=false;o.act=null;o.dash=0;o.stun=s.heavy?.29:.19;o.flash=.105;o.speed=s.dir*(s.push|| (s.super?68:s.heavy?280:118));
  if(s.mark)o.marks=Math.min(3,o.marks+1);
  if(s.repeat){
   // A card can land between the Loop release and its impact.
   s.replayed=o.marks;
   for(let j=0;j<o.marks;j++)addShot(f,'card',0,100+44*j,680,4,30,
    {x:o.x-f.dir*116,bonus:true,delay:.06+j*.09,relay:[s.x-s.dir*34,599-s.z]});
   o.marks=0
  }
  if(s.consume)o.marks=0;
  if(s.heal)f.hp=Math.min(100,f.hp+s.heal);
  if(s.slow)o.slow=s.slow;
  if(!coaching())o.hp=Math.max(practice&&!o.dummy&&!f.dummy?1:0,o.hp-s.dmg*(s.super?.91:s.heavy?.8:.69));
  o.meter=clamp(o.meter+s.dmg*.86,0,100);
  // A split Fork or repeated card earns one charge, not one per branch.
  if(!s.super&&!s.actor?.charged&&!s.bonus){
   f.meter=clamp(f.meter+13,0,100);if(s.actor)s.actor.charged=true
  }
  f.combo=f.since<.8?f.combo+1:1;f.since=0;
  if(f.combo===3&&!f.p&&secret)flash("word",640,280,gold,.95,"hello, world!");
  if(f.combo>=4&&!s.super){o.shield=.71;o.stun=.082;call(o,'FIREWALL');o.meter=Math.min(100,o.meter+9)}
  if(!f.p&&!coaching()&&!o.dummy){if(o.hp<=0&&f.combo>=3)flash('word',o.x,200,gold,.8,'STACK TRACE');award(s.dmg*18+f.combo*30);chain=Math.max(f.combo,chain);matchChain=Math.max(matchChain,chain);runChain=Math.max(runChain,chain)}
  shock=s.heavy?12:6;sfx(s.heavy?'heavy':'hit',o.p*.7-.35,f.i)
 }
 if(typeof moveLab!=='undefined'&&mode==='lab')moveLab.contact(s,o,parry?'parry':blocked?'block':'hit');
 freeze=blocked?.031:s.super?.041:s.heavy?.096:.058;
 // A point-blank cast (notably Free after the swap) can connect before
 // its very first draw. Leave room for the handoff during hit stop.
 const close=s.age<.07&&!s.bonus&&!s.probe;
 const hitX=close&&s.v?o.x-s.dir*45:s.x;
 // A close swap or Debug aims the graphic below the defender's face.
 const hitY=close&&(s.key==='free'||s.key==='moth')?Math.max(599-s.z,599-o.z-188):599-s.z;
 flash('strike',hitX,hitY,col,.27,'',close?.68:s.heavy?1.2:1);
 flashes.at(-1).shot=s;
 if(close)flashes.at(-1).contact=s
}
function brain(dt,f,o){
 let diff=level*.12+(round-1)*.04,dx=o.x-f.x;
 ai.next-=dt;ai.guard-=dt;ai.step-=dt;ai.chain-=dt;
 if(practice&&ai.drill!==2){ai.guard=ai.drill===1?.3:0;return 0}
 if(coaching()){
  ai.next=Math.max(ai.next,.1);
  return (tutor===3||tutor===4)&&Math.abs(dx)<540?-Math.sign(dx):0
 }
 // Judge danger by arrival time, not pixel distance: a falling Uplink, a
 // fast Force Push and a delayed second fork need different responses.
 let sky=clock<ai.watchUntil&&Math.abs(o.x-ai.hopX)<112;
 let read=sky||ai.read&&clock-ai.recent.at(-1).t<2&&!practice&&!o.z;
 let ready=!f.stun&&!f.z&&!f.act&&!f.dash;
 // A recurring Free swap lands immediately on a mark. On a read,
 // brace in the wind-up instead of trying to block after the swap.
 if(read&&level>0&&ready&&ai.guard<=0&&!f.reGuard&&o.i===1&&f.marks&&
    o.act?.n===1&&!o.act.fired&&o.act.age>.105)ai.guard=.28;
 let incoming=Infinity,threat;
 for(let s of shots)if(s.f===o){
  let gap=Math.abs(f.x-s.x)-45-s.rad,eta=Infinity;
  if(s.v&&(s.x-f.x)*s.v<=0)eta=s.delay+Math.max(0,gap)/Math.abs(s.v);
  else if(s.vy<0&&gap<0)eta=s.delay+(s.z-285-s.rad)/(-s.vy);
  if(eta<incoming){incoming=eta;threat=s}
 }
 if(read&&ready&&ai.guard<=0&&incoming<.31&&!f.reGuard&&incoming>.115)return 0;
 if(ai.chain<=0&&ai.chain>-1){action(f,1);ai.chain=-4}
 if(incoming<.13&&!threat.responded&&ready&&!f.act&&ai.guard<=0){
  threat.responded=true;
  let chance=read?.18+diff*1.17+(sky?.22:ai.read*.079):.09+diff*.92+Math.min(.28,.09*(o.repeats-1));
  if(Math.random()<chance){ai.guard=.28;ai.chain=-4}
 }
 if(ai.next<=0&&f.stun<=0&&!f.act&&ai.guard<=0){
 let hazard=incoming<.33;
 let u=Math.random();
 if(read&&o.except>.09&&!hazard)return -Math.sign(dx);
 if(read&&level>1&&!hazard&&o.act&&!o.act.fired&&f.meter<100&&f.reGuard<=0)return -Math.sign(dx);
 if(f.meter>=100&&!hazard)action(f,2);
 else if(hazard&&u<.43+diff*.65){if(f.i===3&&incoming>.19)action(f,1);else if(Math.random()<.67)ai.guard=.44;else jump(f)}
 else if(o.cooling||sky||read&&u<.32+diff){
  if(action(f,0))ai.chain=.17
 }
 else if(u<.18){jump(f)}
 else if(u<.3&&!hazard)ai.guard=.38;
 else if(f.meter>=100)action(f,2);
 else {
 let special=[o.marks>0,o.marks>0,Math.abs(dx)<476,hazard,Math.abs(dx)<655,Math.abs(dx)<320][f.i];
 let choice=Math.random();
 if(action(f,choice<(special?.53:.81)?0:1)&&choice<.15+diff*.64)ai.chain=.21
 }
 ai.next=.95+Math.random()*.38-diff*1.1+(level===0?.36:0);
 }
 if(ai.step<=0){
  let range=[450,310,266,510,365,680][f.i];
  ai.step=.23+Math.random()*.57;ai.dir=Math.abs(dx)>range+130?1:Math.abs(dx)<range-80?-1:Math.floor(Math.random()*3)-1
 }
 return ai.dir*Math.sign(dx)
}
function jump(f){
 if(f.z||f.act||f.stun||f.guard||f.dash)return false;
 f.vel=1035;f.takeoff='jump';sfx('jump');
 if(!f.p){
  ai.read=0;ai.recent.length=0;
  // Repeated take-offs from the same spot give late rivals a tell. The
  // player can steer in midair to change the landing, or wait out the read.
  if(level>=2&&!practice){
   ai.hops=clock-ai.lastHop<2.15&&Math.abs(f.x-ai.hopX)<112?ai.hops+1:1;
   ai.lastHop=clock;ai.hopX=f.x;
   if(ai.hops===2)flash('word',640,211,gold,1.08,'AIR READ • MOVE SIDEWAYS');
   if(ai.hops>=3){
    ai.watchUntil=clock+1.29;
    ai.next=.19;ai.chain=-4;
    flash('word',640,211,hot,.74,'LANDING TRACED')
   }
  }
 }
 return true
}
function fightPress(k){
 if(endTimer)return;
 if(k==='go'&&practice){ai.drill=((ai.drill||0)+1)%3;call(heroes[1],['IDLE','GUARD','SPARRING'][ai.drill]);return}
 if(k==='go'&&bell>0){if(bell>fightBanner)sfx('go');bell=.01;return}
 if(k==='left'||k==='right'){
  if(lastMove[0]===k&&clock-lastMove[1]<.27){
   let f=heroes[0];if(f.z===0&&!f.stun&&!f.act&&!f.delay){f.dash=.15;f.delay=.48;f.dashDir=k==='left'?-1:1;ai.read=0;ai.recent.length=0;sfx('dash')}
  }
  lastMove=[k,clock];learn('move')
 }
 if(['j','k','l','up'].includes(k))buffer.push({k,until:clock+.3})
}
function tickFighter(f,o,dt){
 for(let k of ['shield','flash','stun','parry','reGuard','dash','delay','slow','label','except'])f[k]=Math.max(0,f[k]-dt);
 if(f.heat>=100){
 if(!f.cooling){call(f,'OVERHEAT');sfx('back');f.cooling=.88;
 if(!f.p&&!f.heatTip){f.heatTip=true;flash('word',640,208,gold,1.58,'COOL DOWN  •  HOLD ↓')}}
 f.cooling-=dt;if(f.cooling<=0){f.cooling=0;f.heat=0}
 }else f.heat=Math.max(0,f.heat-dt*(f.act?10:54));
 f.since+=dt;f.bar=Math.max(f.hp,f.bar-dt*27);
 facePair(f,o);
 let dx=f.p?brain(dt,f,o):Number(keys.has('right'))-Number(keys.has('left'));
 let guard=(f.p?ai.guard>0:keys.has('down'))&&!f.z&&!f.act&&!f.dash&&!f.stun;
 if(guard&&!f.guard&&!f.reGuard){f.parry=.164;f.reGuard=.44}
 if(guard!==f.guard){if(guard)f.guardOn=clock;else f.guardOff=clock}
 f.guard=guard;
 if(!f.p){
 if(dx)learn('move');
 if(buffer.length){
 let {k,until}=buffer[0];
 if(until<clock||(k==='up'?jump(f):action(f,'jkl'.indexOf(k))))buffer.shift()
 }
 }
 if(f.act){
 let a=f.act;a.age+=dt;
 if(a.age>=a.wind&&!a.fired){
  a.fired=true;release(f,o,a.n);
  if(o.dummy)moveLab.released(f,o,a)
 }
 if(a.age>=a.end)f.act=null
 }
 let stride=dx*dt*(f.z>0?745:f.slow?142:313);
 f.walk=!!(dx&&!f.guard&&!f.z&&!f.act&&!f.dash&&!f.stun);
 f.stepStart=f.x;f.stepDelta=stride;
 f.x+=dt*(f.speed+(f.dash?f.dashDir*1160:0))+((f.walk||f.z>0&&!f.stun)?stride:0);
 f.x=clamp(f.x,164,1116);f.speed*=Math.exp(-8*dt);
 if(f.vel||f.z){
 f.vel-=dt*3140;f.z=Math.max(0,f.z+f.vel*dt);
 if(!f.z){f.vel=0;f.takeoff=null;flash('dust',f.x,588,snow,.32)}
 }
 if(practice&&!f.dummy&&!o.dummy){if(!f.p)f.meter=100;f.heat=0;if(o.since>1.72)f.hp=100}
}
function fightStep(dt){
 if(bell>0){
  for(let f of heroes)stepIdle(f,dt);
  if(bell>fightBanner&&bell-dt<=fightBanner)sfx('go');
  bell-=dt;return
 }
 if(endTimer){
 let loser=heroes[win?1:0];
 if(endTimer<loser.floorAt&&endTimer+dt>=loser.floorAt)sfx('landed',loser.x/640-1,loser.i);
 // The name follows K.O. during the pose, before the next round at 2.25s.
 if(!practice&&endTimer<1&&endTimer+dt>=1)sfx('win',0,heroes[win?0:1].i);
 endTimer+=dt;
 if(endTimer>2.25){
 if(!win&&rounds[1]===2)change('lose');
 else if(win&&rounds[0]===2){award(1000+Math.floor(heroes[0].hp)*10+Math.floor(timer)*20);change('win')}
 else {round++;startFight()}
 }
 return
 }
 if(superCut>0){superCut-=dt;return}
 if(freeze>0){freeze-=dt;return}
 clock+=dt;if(!practice&&!coaching())timer=Math.max(0,timer-dt);
 shock=Math.max(0,shock-dt*65);
 let inFlight=shots.length;
 for(let f of heroes)tickFighter(f,heroes[1-f.p],dt);
 let [a,b]=heroes,gap=b.x-a.x;
 if(Math.abs(gap)<144&&Math.abs(a.z-b.z)<82){
  let mid=clamp((a.x+b.x)/2,164+72,1116-72),side=Math.sign(gap)||a.dir;
  a.x=mid-side*72;b.x=mid+side*72
 }
 facePair(a,b);
 // Advance planted feet only by the ground actually covered after body and wall contact.
 for(let f of heroes){
  if(f.walk){
   let sign=Math.sign(f.stepDelta),travel=clamp((f.x-f.stepStart)*sign,0,Math.abs(f.stepDelta));
   f.walk=travel>.0001;
   f.stride+=TAU*travel*sign*f.dir/225
  }
  f.walkMix=clamp(f.walkMix+(f.walk?dt:-dt)/.08);
  // Blocked travel is idle, even when a direction is still held.
  stepIdle(f,dt)
 }
 let flying=shots;shots=[];
 const keep=flying.filter((s,j)=>{
 if(s.actor?.caught)return false;
 // Both fighters have moved now. The second fighter can have swapped
 // sides on the very tick the first released. Only align new launches
 // and still-hidden volley members; never steer a packet in flight.
 if(s.muzzle!==undefined&&(s.delay>0||j>=inFlight&&s.dir!==s.f.dir))aimLaunch(s);
 if(s.delay>0){s.delay-=dt;return true}
 s.age+=dt;s.x+=s.v*dt;s.z+=s.vy*dt;
 let o=heroes[1-s.f.p];
 if(!s.cleared&&Math.abs(o.x-s.x)<s.rad+45&&s.z>o.z+9-s.rad&&s.z<o.z+285+s.rad&&o.hp>0){collide(s,o);return false}
 if(s.training===4&&!s.cleared&&(s.x-o.x)*s.dir>=0&&o.z+9>=s.z+s.rad){
  s.cleared=true;learn('jump')
 }
 return s.age<s.ttl&&s.x>-130&&s.x<1410&&s.z>-50
 });
 shots.unshift(...keep);
 for(let f of flashes)f.t+=dt;flashes=flashes.filter(f=>f.t<f.dur);
 // Resolve all hits first. Don't start a new variation on the knockout itself.
 if(!b.dummy&&a.hp&&b.hp&&timer){
  const low=lowHealth(a.hp)||lowHealth(b.hp);
  if(low!==roundLow){roundLow=low;fightMusic()}
 }
 if((!a.hp||!b.hp||timer===0)&&(!practice||b.dummy)){
  win=a.hp>b.hp;rounds[win?0:1]++;endTimer=.001;shots=[];flashes=[];sfx(timer?'ko':'timeout');shock=freeze=0;
  for(let f of heroes){
   f.flash=f.dash=0;f.finishFrom=f.stun?'H':f.act?'C':f.z?'A':f.guard?'G':'N';
   f.act=null;f.guard=false;f.stun=0;f.pose=f.p===Number(!win)?'V':'F';f.walk=false;
   if(f.dummy){if(f.pose==='F')f.floorAt=.56;continue}
   // Both KO and timeout resolve here, once per round. Theatre pins a take.
   if(f.pose==='V'&&!f.victory){
    const options=victoryOptions(f.i);
    f.victory=options[Math.floor(Math.random()*options.length)]
   }
   if(f.pose==='F'&&typeof reels!=='undefined'){
    let contact=reels[ids[f.i]]?.meta.clips.fall?.contactTime;
    if(contact)f.floorAt=law.H.in+contact
   }
   if(f.pose==='F'&&f.hp>0)f.reaction=({C:'cast-hit',N:'hit',H:'stagger',A:'air-hit',G:'break'})[f.finishFrom]
  }
 }
}
