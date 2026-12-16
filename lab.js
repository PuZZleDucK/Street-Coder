// A private bout. Replay drives the same input buffer, fighters, releases,
// collisions and renderer as practice. No separate approximation of the moves.
const moveLab=(()=>{
 const lab={open,close,choose,ready,tick,key,contact,released,focus,group,shift,swap,freezePlayback,slow,readyPages,
   get row(){return lab.list[lab.index]},get elapsed(){return clock},
   get backLabel(){return fromArt?'‹  ARTWORK':'‹  FIGHTERS'},
   get graduate(){return lab.doneCount===lab.total&&lab.index===lab.total-1},
   get interactive(){return lab.cursor<0&&!lab.watching&&!lab.paused&&ready()}};
 let fromArt,done,events,trial,first=true;
 const saveKey=()=>'sc.drills.1.'+ids[selected];
 function open(i,guided){
  fromArt=!guided;lab.half=lab.playAll=false;first=true;
  practice=true;level=0;round=1;change('lab');
  load(i,!guided);
 }
 function load(i,watch,id){
  selected=(i+6)%6;enemy=selected;
  warm(selected,1);music.scene('fight',selected);
  try{done=new Set(JSON.parse(localStorage.getItem(saveKey())||'[]'))}catch{done=new Set()}
  lab.done=done;
  lab.watching=watch;
  lab.list=moveBook(selected,watch);
  lab.total=lab.list.filter(x=>x.group!=='Reactions').length;
  choose(Math.max(0,lab.list.findIndex(r=>r.id===id)));
 }
 function readyPages(){return reels[ids[selected]]?.pages||[]}
 function ready(){let pages=readyPages();return pages.length&&pages.every(p=>readyImage(p)&&p.decoded)}
 function readyImage(p){return p.complete&&p.naturalWidth}
 function close(){
  resetKeys();lab.paused=false;
  if(fromArt){plate=0;practice=false;change('showcase')}
  else{practice=true;change('select');switchTime=time}
 }
 function swap(){
  if(lab.row.group==='Reactions'){load(selected,false);return}
  load(selected,!lab.watching,lab.row.id)
 }
 function choose(n){
  lab.index=(n+lab.list.length)%lab.list.length;
  lab.cursor=-1;lab.paused=false;lab.passed=false;
  lab.notice='';lab.noticeUntil=0;lab.input='';lab.pulse=0;
  lab.doneCount=lab.list.filter(r=>done.has(r.id)).length;
  setupBout();rounds=[0,0];bell=0;
  const [a,b]=heroes,r=lab.row;
  a.x=640-r.gap/2;b.x=640+r.gap/2;
  a.hp=a.bar=r.hp||100;a.meter=r.meter??100;
  a.victory=r.victory;
  b.i=2;b.dummy=true;b.packet=r.incoming;
  b.hp=b.bar=r.botHp||100;
  ai.drill=r.guard?1:0;
  events=[];
  if(lab.watching)for(let [t,k,d] of r.events){
   events.push({t,k});if(d)events.push({t:t+d,k,up:true})
  }
  if(r.incoming){b.packetAt=.84;events.push({t:b.packetAt,dummy:true})}
  events.sort((a,b)=>a.t-b.t);
  trial={reset:Infinity,charged:false,advanced:false,releaseAt:-10};
  if(!first)sfx('cursor');
  first=false;
 }
 function shift(n){load(selected+n,lab.watching,lab.row.id)}
 function group(name){choose(lab.list.findIndex(r=>r.group===name))}
 function freezePlayback(){lab.paused=!lab.paused;if(!lab.watching)resetKeys()}
 function slow(){lab.half=!lab.half}
 function say(text,d=1.35){lab.notice=text;lab.noticeUntil=clock+d}
 function pass(text){
  if(lab.passed)return;
  lab.passed=true;
  lab.outcome=text;
  if(!lab.watching){
   sfx('repair');done.add(lab.row.id);lab.doneCount=lab.list.filter(r=>done.has(r.id)).length;
   try{localStorage.setItem(saveKey(),JSON.stringify([...done]))}catch{}
  }
 }
 function retry(text,delay=1.5){
  if(lab.watching||lab.passed)return;
  say(text,delay);trial.reset=clock+delay
 }
 function input(k){
  const name=({left:'←',right:'→',up:'↑',down:'↓'})[k]||k.toUpperCase();
  lab.input=name;lab.pulse=clock+.34;
  fightPress(k)
 }
 function key(k){
  if(lab.cursor>=0){
   const n=lab.list.length,h=Math.ceil(n/2);
   if(k==='back'||k==='list')lab.cursor=-1;
   else if(k==='go'||k==='j')choose(lab.cursor);
   else if(k==='up'||k==='down')lab.cursor=(lab.cursor+(k==='up'?-1:1)+n)%n;
   else if(k==='left'||k==='right')lab.cursor=lab.cursor>=h?lab.cursor-h:Math.min(n-1,lab.cursor+h);
   return
  }
  if(k==='back'){close();return}
  if(k==='list'&&ready()){
   if(!lab.watching)resetKeys();
   lab.cursor=lab.index;return
  }
  if(k==='retry'){choose(lab.index);return}
  if(k==='try'){swap();return}
  if(k==='pause'){freezePlayback();return}
  if(k==='slow'){slow();return}
  if(k==='prev'||k==='next'){choose(lab.index+(k==='prev'?-1:1));return}
  if(!ready()){if(k==='go')retryPages();return}
  if(lab.watching){
   if(k==='left'||k==='right')choose(lab.index+(k==='right'?1:-1));
   else if(k==='up'||k==='down')shift(k==='down'?1:-1);
   else if(k==='go')freezePlayback();
   else if(k==='cycle')lab.playAll=!lab.playAll;
   return
  }
  if(k==='go'){
   if(lab.paused)freezePlayback();
   else if(lab.passed&&lab.graduate)startRun();
   else if(lab.passed)choose(lab.index+1);
   else swap();
   return
  }
  if(!lab.paused&&['left','right','up','down','j','k','l'].includes(k))input(k)
 }
 function released(a,b,act){
  const r=lab.row,id=r.id,n=act.n;
  if(lab.passed)return;
  trial.releaseAt=clock;
  if(!lab.watching&&!r.incoming&&!r.events.some(e=>e[1]==='jkl'[n])){
   retry('Try '+r.input+' instead. Resetting…');return
  }
  if(r.group==='Chains'){
   if(act.sequence===id)pass(act.sequence.toUpperCase().split('').join(' → ')+'  LINKED');
   else if(id.startsWith(act.sequence))say('NOW  '+id[act.sequence.length].toUpperCase(),.34);
   else retry('Start with '+id[0].toUpperCase()+' and roll into the next key.');
  }
  if(id==='air'+n){
   if(a.z>0&&a.takeoff==='jump')pass('AIR CAST');
   else retry('Jump first. Cast sooner, while rising.')
  }
  if(n===1){
   if(id==='alarm'&&!a.z){trial.hop=act;trial.pulse=false}
   if(id==='marked'&&!b.marks)retry('Too soon. Let J land before pressing K.');
   if(id==='except'&&clock<.92)retry('Too early. Watch for the incoming shot.',1.95)
  }
  if(id==='meter'&&n===2&&trial.charged)pass('MAX SPENT');
 }
 function contact(s,o,result){
  const id=lab.row.id;
  if(lab.passed)return;
  if(!s.f.p){
   if(result!=='hit')return;
   if(id==='quick'&&s.actor?.n===0){
    if(selected!==4||trial.branch===s.actor)
     pass(['CARD PINNED','* TARGET MARKED','SLOW APPLIED','LOW HIT','BOTH BRANCHES HIT','ORBITAL HIT'][selected]);
    trial.branch=s.actor
   }
   if(s.mark){
    if(id==='marked'&&trial.reset===Infinity)say('MARKED  •  K TO TELEPORT',3);
    if(id==='loop')say('PINNED  •  K TO REPLAY',2);
    if(id==='pins')say(o.marks===3?'3 PINNED  •  WAIT':o.marks+' PINNED',.43)
   }
   if(id==='meter'&&s.actor?.n===0&&s.f.meter===100){trial.charged=true;say('MAX  •  L NOW',3)}
   if(id==='max'&&s.super)pass('GUARD BROKEN');
   if(s.actor?.n!==1)return;
   if(id==='blink'&&s.consume&&!s.marked)pass('CLOSE TELEPORT');
   if(id==='marked'&&s.consume&&s.marked)pass('TELEPORT  •  MARK CLEARED');
   if(id==='packet'&&s.key==='free'&&!s.consume)pass('RANGED PACKET');
   if(id==='loop'&&s.repeat){
    if(s.replayed)pass('CARD REPLAY');else retry('Land J first to pin a card.')
   }
   if(id==='pins'&&s.repeat){
    if(s.replayed!==3)retry('Wait for three gold pins, then cast K.');
    else if(o.shield)retry('Firewall! Pause after the third card before K.');
    else pass('THREE REPLAYS')
   }
   if(id==='bare'&&s.repeat&&!s.replayed)pass('LOOP HIT');
   if(id==='drain'&&s.heal)pass('+7 HEALTH');
   if(id==='fallback'&&s.key==='snake')pass('FALLBACK HIT');
   if(id==='crush'&&o.reaction==='break')pass('GUARD BROKEN');
   if(id==='alarm'&&s.actor===trial.hop)trial.pulse=true;
   return
  }
  if(result==='hit')trial.failed=true;
  if(result==='counter'&&id==='except')pass('EXCEPTION CAUGHT');
  else if(result==='parry'&&id==='parry')pass('REFLECTED  •  +25');
  else if(result==='block'&&id==='guard'){trial.blocked=true;say('BLOCKED  •  RELEASE ↓',4)}
  else if(result==='parry'&&id==='guard'){trial.blocked=true;say('PERFECT  •  RELEASE ↓',4)}
  else if(!lab.watching&&lab.row.incoming)
   retry(result==='block'&&id==='parry'?'Too early. Guard just before contact.':id==='except'?'Press K as the packet approaches.':'Missed the timing. F slows the drill.')
 }
 function check(a,b){
  if(lab.passed)return;
  const r=lab.row,id=r.id;
  if(a.walk&&a.stepDelta>0)trial.advanced=true;
  if(id==='walk'&&trial.advanced&&a.walk&&a.stepDelta<0)pass('FOOTWORK');
  if(id==='dash'&&a.dash)pass('DASH');
  if(id==='guard'&&trial.blocked&&!a.guard)pass('GUARD RELEASED');
  if(id==='heat'){
   if(a.cooling){trial.hot=true;say('OVERHEAT  •  WAIT',.18)}
   else if(trial.hot&&a.heat===0)pass('BACK ONLINE')
  }
  if(id==='leap'||id==='alarm'){
   let s=shots.find(s=>s.probe);
   if(s){
    // Don't award a dodge if the player lands on the trailing edge.
    let delta=(s.x-a.x)*s.dir;
    if(delta>=0&&delta<s.rad+45&&a.z+9>s.z+s.rad)
     trial.over=a.takeoff===(id==='leap'?'jump':'alarm');
    if(trial.over&&delta>=s.rad+45){
     trial.cleared=true;
     if(id==='leap')pass('CLEARED')
    }
   }
   if(id==='alarm'&&trial.cleared&&!trial.failed&&trial.pulse)pass('EVADE + PULSE')
  }
  if(lab.watching)return;
  if(r.incoming&&clock>2.65&&trial.reset===Infinity&&!trial.blocked)
   retry('Resetting the incoming shot…',.8);
  if(r.group==='Chains'&&clock-trial.releaseAt>.5&&trial.releaseAt>0&&!a.act&&trial.reset===Infinity)
   retry('Too slow. Press the next key just as the first one fires.');
  if(!r.incoming&&trial.releaseAt>0&&clock-trial.releaseAt>1.9&&!a.act&&trial.reset===Infinity&&!['heat','loop','pins','marked','meter'].includes(id))
   retry('Resetting distance. Try the highlighted input.',.9);
  if(endTimer>0&&trial.reset===Infinity)trial.reset=clock+.8;
 }
 function focus(){
  const id=lab.row.id,a=heroes[0],b=heroes[1];
  if(lab.paused)return 'PAUSED';
  if(lab.passed)return lab.outcome;
  if(lab.noticeUntil>clock)return lab.notice;
  if(id==='guard')return 'HOLD ↓';
  if(['parry','except','leap','alarm'].includes(id)){
   let s=shots.find(s=>s.probe),eta=s?Math.abs(a.x-s.x)/740-.09:Infinity;
   // The cue leads the input window by a human reaction beat.
   if(eta<({parry:lab.half?.21:.28,except:.48,leap:.41,alarm:lab.half?.47:.55})[id])
    return (id==='parry'?'↓':id==='leap'?'↑':'K')+'  NOW!';
   return s||b.act?'GET READY…':'WAIT FOR THE SHOT'
  }
  if(id==='walk')return trial.advanced?'←  BACK':'→  FORWARD';
  if(id==='marked'&&b.marks)return 'K  •  TELEPORT';
  if(id==='meter'&&a.meter===100)return 'L  •  SPEND MAX';
  if(id==='pins')return b.marks===3?'K  NOW!':b.marks+' / 3  PINNED';
  if(id==='heat')return 'HEAT  '+Math.floor(Math.min(100,a.heat))+'%  •  KEEP TAPPING K';
  if(id==='blink'||id==='packet')return 'GAP '+Math.round(Math.abs(a.x-b.x))+'  •  '+(b.marks||Math.abs(a.x-b.x)<=444?'TELEPORT':'PACKET');
  if(!lab.watching&&a.action.startsWith('CHARGE ')&&a.label)return 'NEED MAX  •  BUILD WITH J';
  return lab.watching?(endTimer?'K.O.':a.action&&a.label?a.action.toUpperCase():'DEMONSTRATION'):'YOUR TURN'
 }
 function tick(dt){
  if(!ready()||lab.paused||lab.cursor>=0)return;
  if(lab.half)dt*=.5;
  for(let left=dt;left>1e-8;left-=1/120){
   const [a,b]=heroes;
   if(endTimer>1.68||lab.watching&&!endTimer&&clock>=lab.row.span||!lab.passed&&clock>=trial.reset){
    first=true;choose(lab.index+(lab.watching&&lab.playAll?1:0));return
   }
   if(!endTimer&&freeze<=0&&superCut<=0)while(events.length&&events[0].t<=clock+.00001){
    const e=events.shift();
    if(e.dummy)action(b,0);
    else if(e.up)keys.delete(e.k);
    else{if(e.k.length>1)keys.add(e.k);input(e.k)}
   }
   fightStep(Math.min(left,1/120));
   check(a,b)
  }
 }
 return lab
})();
