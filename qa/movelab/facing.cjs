// Run from the project root: node qa/movelab/facing.cjs
// Actual combat, coach and all six release sockets. No browser, game edits or assets to generate.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ids=['ada','dennis','grace','guido','linus','margaret'],reels={};
const sources=['combat.js','coach.js',...ids.map(id=>'art/'+id+'/motion/motion.js')];
const source=sources.map(name=>fs.readFileSync('dist/'+name,'utf8')).join('\n');
vm.runInNewContext(source+'\n('+suite.toString()+')()',{
 assert,console,ids,reels,loadReels:meta=>reels[meta.id]={meta},
 window:{music:{scene(){}}},localStorage:{},sfx(){},change(){},mode:'lab',selected:0,
 TAU:Math.PI*2,clamp:(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),
 hot:'',cyan:'',gold:'',ink:'',snow:'',color:[]
},{filename:'combat-facing'});

function suite(){
 let seed=0xface,frames=0,cases=0,contacts=[];
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 // The same read-only contact signal as the move demonstrations, including
 // shots which hit on the very step they are emitted.
 globalThis.moveLab={released(){},contact:(s,o,result)=>contacts.push({s,o,result})};
 const observed=()=>[...shots,...contacts.map(c=>c.s)];
 const guard=o=>{if(o.p)ai.drill=1;else keys.add('down')};
 function pair(p,d,i,j,gap=335,wall=false){
  cases++;contacts=[];mode='lab';practice=true;
  selected=p?j:i;enemy=p?i:j;round=1;rounds=[0,0];level=0;startFight();bell=0;
  let f=heroes[p],o=heroes[1-p];
  o.x=wall?(d>0?1116:164):640+d*gap/2;f.x=o.x-d*gap;
  f.dir=d;o.dir=-d;
  return [f,o]
 }
 const launched=new WeakMap();
 function step(count=1,dt=1/120){
  while(count--){
   fightStep(dt);frames++;
   let [a,b]=heroes;
   assert.equal(a.dir,-b.dir,'pair headings must be opposite');
   if(a.x!==b.x)assert.equal(a.dir,Math.sign(b.x-a.x),'must face rival at t='+clock);
   for(const f of heroes)assert(f.x>=164&&f.x<=1116&&f.z>=0);
   for(const s of shots)if(s.delay<=0){
    if(launched.has(s))assert.equal(s.v,launched.get(s),'packet steered after launch');
    else launched.set(s,s.v);
    if(s.v)assert.equal(Math.sign(s.v),s.dir)
   }
  }
 }
 function until(ok,label='condition',limit=420){
  while(!ok()&&limit-->0)step();
  assert(ok(),'timed out awaiting '+label)
 }
 for(const p of [0,1])for(const d of [-1,1]){
  for(const wall of [false,true]){
   // Free crosses during Fork windup. Firewall keeps the windup live.
   let [f,o]=pair(p,d,1,4,335,wall);
   o.shield=1;action(f,1);step(13);action(o,0);step(14);
   assert.equal(f.dir,-d);assert.equal((f.x-o.x)*d,wall?144:160);
   if(wall)assert.equal(f.x,d>0?1116:164);
   const forks=observed().filter(s=>s.f===o);
   assert.equal(forks.length,2);for(const s of forks)assert.equal(s.v,820*d);
   // Two live K emissions on exactly the same tick, in both tick orders.
   [f,o]=pair(p,d,1,2,335,wall);action(f,1);action(o,1);step(26);
   assert.equal(contacts.length,2);
   for(const {s} of contacts)assert.equal(s.dir,s.f.dir,'simultaneous K aimed behind caster');
   assert.equal(f.hp,88);assert(o.stun>0); // Debug may heal Free's damage in the same tick.
   // Do not defer the turn until recovery from existing hitstun.
   [f,o]=pair(p,d,1,0,335,wall);o.stun=.55;o.shield=.8;action(f,1);step(26);
   assert(o.stun>0&&o.dir===d);
   for(const response of ['block','parry','counter']){
    [f,o]=pair(p,d,1,3,335,wall);o.marks=1;
    if(response==='block'){guard(o);step(25)}
    if(response==='counter')action(o,1);
    action(f,1);
    if(response==='parry'){step(13);guard(o)}
    until(()=>contacts.length,response);
    assert.equal(contacts[0].result,response);assert.equal(o.hp,100);assert.equal(o.marks,1);
    if(response==='block'){assert.equal(Math.sign(o.speed),-d);continue}
    const back=shots.find(s=>s.f===o&&s.delay===0);
    assert.equal(back.key,response==='counter'?'snake':'echo');assert.equal(back.dir,d);
    step(115);assert(f.hp<100);
    assert.equal(contacts.length,2,'no extra consolation snake after catch')
   }
  }
  // Boundary at RELEASE, not a guaranteed teleport on every press.
  for(const [gap,mark,swap,damage] of [[444,0,true,8],[445,0,false,11],[525,0,false,11],
                                     [540,0,false,0],[880,0,false,0],[880,3,true,16]]){
   const [f,o]=pair(p,d,1,0,gap);o.marks=mark;
   action(f,1);step(115);
   assert.equal(f.dir,swap?-d:d);assert.equal(contacts[0]?.s.dmg||0,damage);
   assert.equal(o.marks,0)
  }
  // Both players cancel J into K together. Their two old packets keep course;
  // newly emitted Debug and Free must use their new sides.
  {
   const [f,o]=pair(p,d,1,2,760);o.marks=1;
   action(f,0);action(o,0);step(14);
   const old=shots.slice();assert.equal(old.length,2);
   action(f,1);action(o,1);assert(f.act.chain&&o.act.chain);step(26);
   assert.equal(contacts.length,2);
   for(const {s} of contacts){assert(s.actor.chain);assert.equal(s.dir,s.f.dir)}
   for(const s of old)assert.equal(s.dir,-s.f.dir)
  }
  // Make a side change between launches, never during an already-visible
  // packet. The Dennis mirror is an intentional engine stress case.
  for(const [i,n] of [[4,0],[0,2],[1,2],[2,2],[3,2],[4,2]]){
   const [f,o]=pair(p,d,i,1,390);f.shield=2;
   action(f,n);until(()=>f.act.fired,'first launch');
   const [first,...waiting]=shots;assert(waiting.length>0);
   const x=first.x;assert.equal(first.dir,d);
   release(o,f,1);
   for(const next of waiting){
    until(()=>next.delay<=0,'next launch');
    assert.equal(next.dir,-d);assert.equal(Math.sign(next.x-f.x),-d)
   }
   assert.equal(first.dir,d);assert((first.x-x)*d>0)
  }
  {
   const [f,o]=pair(p,d,3,1,390);f.shield=2;
   action(f,1);step(65);assert.equal(f.except,0);
   const fallback=shots[0];assert(fallback.delay>0);
   release(o,f,1);until(()=>fallback.delay<=0);assert.equal(fallback.dir,-d)
  }
  for(const n of [0,2]){
   const [f,o]=pair(p,d,5,1,390);f.shield=2;
   action(f,n);until(()=>f.act.fired);
   const markers=shots.map(s=>[s,s.x]);release(o,f,1);step(135);
   for(const [s,x] of markers){assert.equal(s.x,x);assert(s.v===0)}
   assert.equal(o.hp,100,'dodged airstrike must miss')
  }
  {
   // Synthetic crossing just before an old Loop connects. Repeats must
   // originate on the correct side of the pins, not fire away from them.
   const [f,o]=pair(p,d,0,1);o.marks=3;
   release(f,o,1);until(()=>Math.abs(o.x-shots[0].x)<94);
   f.x=o.x+d*160;until(()=>contacts.length);
   assert.equal(shots.length,3);assert.equal(o.marks,0);
   for(const s of shots)assert((o.x-s.x)*s.v>0);
   until(()=>contacts.length===4,'three repeated cards')
  }
 }
 console.log('PASS: both slots & directions; walls, swaps, windups, chains, defenses, volleys, marks');
 // One-based 120 Hz steps, including hit stop. Positions use the real 1280-wide
 // arena. These are simulation fixtures, not required render frame numbers.
 for(const [gap,hit] of [[444,26],[445,78],[525,91],[527,0]]){
  const [a]=pair(0,1,1,0,gap);
  fightPress('k');step(25);assert(!a.act.fired);assert.equal(a.dir,1);
  step();assert(a.act.fired);assert.equal(a.dir,gap===444?-1:1);
  if(hit!==26){
   assert.equal(shots[0].v,705);step((hit||91)-27);
   assert.equal(contacts.length,0);assert.equal(shots.length,1);step()
  }
  assert.equal(contacts.length,hit?1:0);assert.equal(shots.length,0)
 }
 for(const immediate of [false,true]){
  const [a,b]=pair(0,1,1,0,670);
  fightPress('j');if(immediate)fightPress('k');
  step(13);assert(!a.act.fired);step();assert(a.act.fired);
  step(25);if(immediate)assert(!a.act.fired);
  step();if(immediate)assert(a.act.chain&&a.act.fired);
  assert.equal(a.dir,1);step(34);assert.equal(b.marks,0);step();assert.equal(b.marks,1);
  if(immediate){
   assert(!shots[0].consume);step(36);assert.equal(shots.length,1);step();
   assert.equal(shots.length,0);assert.equal(a.dir,1);assert.equal(b.marks,1)
  }else{
   fightPress('k');step(32);assert.equal(a.dir,1);step();
   assert.equal(a.dir,-1);assert.equal(b.marks,0);assert.equal(a.x,1116);assert.equal(b.x,972)
  }
 }
 for(const p of [0,1])for(const toward of [false,true]){
  const [f,o]=pair(p,1,1,2,toward?455:435);
  o.speed=toward?-180:180;action(f,1);step(25);
  assert.equal(o.x-f.x<=444,toward);step();assert.equal(f.dir,toward?-1:1)
 }
 console.log('PASS: 120 Hz timing; moving across the 444 threshold; fast vs marked J/K from opening range');
 for(const d of [-1,1]){
  const key=d>0?'right':'left';
  let [a,b]=pair(0,d,1,0,180);
  action(b,2);keys.add(key);fightPress('up');
  until(()=>a.dir===-d,'jump crossing');assert(a.z>82&&b.act&&!b.act.fired);
  until(()=>b.act.fired);assert.equal(shots[0].dir,d);
  [a,b]=pair(0,d,1,0,145);jump(b);step(18);
  fightPress(key);fightPress(key);until(()=>a.dir===-d,'dash beneath jumper');assert(a.dash>0);
  [a,b]=pair(0,d,1,0);a.x=b.x;a.z=110;step();assert.equal(a.dir,d);step(25);
  assert.equal((b.x-a.x)*d,144,'tie should retain previous side');
  [a,b]=pair(0,d,3,4,390);action(a,0);step(14);jump(b);step(100);assert.equal(b.hp,100,'jump cleared Yield');
  [a,b]=pair(0,d,1,0,840);
  fightPress('j');until(()=>b.marks);fightPress('k');until(()=>b.marks===0);
  assert.equal(a.dir,-d,'real pointer mark permits distant swap')
 }
 console.log('PASS: jump, dash, ties, legit misses, real Pointer → long-range Free');
 {
  const [a,b]=pair(0,1,1,2,390);b.dummy=true;b.packet='burst';
  action(b,0);step(14);
  const [sent,...queue]=shots;assert.equal(queue.length,4);
  a.shield=1;release(a,b,1);assert.equal(b.dir,1);
  until(()=>queue.at(-1).delay<=0);assert.equal(sent.dir,-1);
  for(const s of queue)assert.equal(s.dir,1)
 }
 {
  const [a,b]=pair(0,1,2,0);b.dummy=true;
  a.meter=22;a.heat=55;b.hp=2;const before=[score,matchChain,runChain];
  action(a,0);step();assert(a.heat>0&&a.meter===22);until(()=>endTimer>0,'lab KO');
  assert.equal(b.hp,0);assert.equal(b.pose,'F');assert.deepEqual([score,matchChain,runChain],before)
 }
 {
  mode='fight';practice=false;coached=false;selected=0;enemy=1;round=1;level=0;
  startFight();bell=0;tutor=4;
  const [a,b]=heroes;a.x=400;b.x=800;action(b,0);until(()=>shots.length);
  assert.equal(shots[0].training,4);assert.equal(shots[0].z,52);assert.equal(shots[0].v,-570);
  until(leapCue,'trainer cue');fightPress('up');until(()=>seen.has('jump'),'jump learned');
  assert.equal(a.hp,100);assert.equal(timer,80)
 }
 console.log('PASS: lab KO with no campaign progress; coach cue, signal and jump credit');
 let bouts=0;
 for(let i=0;i<6;i++){
  selected=i;practice=false;startRun();coached=true;
  for(let l=0;l<5;l++){
   enemy=tour[l];level=l;round=2;rounds=[0,0];startFight();bell=0;
   for(let t=0;!endTimer&&t<120*160;t++){
    if(t%24===0){
     keys.clear();
     const k=['left','right','down','up','j','j','k','k','l'][Math.floor(Math.random()*9)];
     if(['left','right','down'].includes(k))keys.add(k);
     fightPress(k)
    }
    step(1,[1/120,1/120,1/240][t%3])
   }
   assert(endTimer>0,'seeded CPU round should finish');bouts++
  }
 }
 console.log('PASS:',cases,'targeted cases,',bouts,'seeded CPU rounds,',frames,'simulation steps')
}
