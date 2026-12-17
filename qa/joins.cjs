// Exact endpoints must never depend on which direction a decimal weight rounded.
const fs=require('fs'),assert=require('node:assert/strict');
const code=['dist/combat.js','dist/coach.js','dist/motion.js',...fs.readdirSync('dist/art').map(id=>'dist/art/'+id+'/motion/motion.js').filter(x=>fs.existsSync(x))].map(f=>fs.readFileSync(f,'utf8')).join('\n');
eval(code+`
for(let {meta} of Object.values(reels)){
 motion=meta;
 if(process.argv.includes('--all-loops')){
  assert.deepEqual(Object.keys(meta.loops).sort(),['down','idle2','idle3','win','win2','win3']);
  for(const [key,node] of Object.entries({idle2:'N',idle3:'N',down:'F',win:'V',win2:'Y',win3:'Z'})){
   const c=meta.loops[key];
   assert(c.loop&&c.from===node&&c.to===node&&c.duration===1.2&&c.times.at(-1)===0);
   assert(c.frames[0]===node&&c.frames.at(-1)===node&&c.frames.length>=10);
   assert(Math.abs(c.times.reduce((a,b)=>a+b)-c.duration)<1e-7);
   for(const t of c.frames.slice(1,-1))assert(meta.frames[t]?.crop&&t.startsWith(key+':'))
  }
 }
 for(let [k,clip] of Object.entries({...meta.clips,...meta.loops})){
   assert.equal(expose(k,clip.duration),clip.to);
   assert.equal(expose(k,clip.duration+.5),clip.to);
   assert.equal(expose(k,-.1),clip.from);
   let pos=0;
   clip.times.forEach((d,i)=>{
     if(d>0)assert.equal(expose(k,pos+d*.5),clip.frames[i]);
     pos+=d;
   });
 }
 console.log(meta.id,Object.keys(meta.clips).length,'joins +',Object.keys(meta.loops||{}).length,'loops / weights correct');
}

// Set up actual round resolution, including timeouts and a cast settling
// before a win. Stub only presentation, the random draw and the CPU's intent.
const ids=['ada','dennis','grace','guido','linus','margaret'];
const localStorage={},window={music:{scene(){}}},sfx=()=>{},change=()=>{},ready=()=>true;
const TAU=2*Math.PI,clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x));
const wins={victory:'V',victory2:'Y',victory3:'Z'};
let selected,tag,checks=0;
atlasDraw=cell=>tag=cell;pages=[{decoded:true}];
coached=true;
const random=Math.random;
for(let i=0;i<ids.length;i++){
 motion=reels[ids[i]].meta;
 const options=Object.keys(wins).filter(k=>motion.clips[k]);
 if(motion.loops){
  idleSeed=47;
  const f=player(i,0),played=new Set();
  clock=0;
  for(let n=0;n<16;n++){
   const pick=f.idlePick,clip=take(idleKeys[pick]),frames=new Set();
   played.add(pick);
   for(let tick=0;tick<72;tick++){
    liveDraw(f);frames.add(tag);liveDraw(f);
    assert.equal(f.idlePick,pick);
    stepIdle(f,1/60)
   }
   assert.deepEqual(frames,new Set(clip.frames));
   assert.notEqual(f.idlePick,pick)
  }
  assert.equal(played.size,3);
  f.pose='F';
  const fallen=new Set();
  for(let tick=0;tick<72;tick++){
   endTimer=law.H.in+law.F+(tick+.5)/60;
   liveDraw(f);fallen.add(tag)
  }
  assert.deepEqual(fallen,new Set(motion.loops.down.frames));
  // A held direction with no actual travel must not keep resetting N.
  selected=i;enemy=(i+1)%ids.length;practice=true;
  startFight();bell=0;heroes[0].x=164;keys.add('left');
  const atWall=new Set();
  for(let n=0;n<180;n++){
   fightStep(1/60);
   assert(!heroes[0].walk&&heroes[0].idleT>=0);
   atWall.add(heroes[0].idlePick)
  }
  assert(atWall.size>=2);
  keys.clear();practice=false;
 }
 if(process.argv.includes('--all-victories'))assert.equal(options.length,3,ids[i]+' missing victory');
 assert.deepEqual(victoryOptions(i),options);
 for(let p of [0,1])for(let timed of [false,true])for(let u of [0,.33,.34,.5,.66,.67,.999]){
  selected=p?(i+1)%6:i;enemy=p?i:(i+1)%6;
  rounds=[0,0];startFight();bell=0;ai.step=1;
  let w=heroes[p],l=heroes[1-p],rolls=0;
  assert.equal(w.victory,undefined);
  if(timed){timer=.001;l.hp=51}else{l.hp=0;action(w,0)}
  Math.random=()=>{rolls++;return u};
  fightStep(1/120);
  let key=options[Math.floor(u*options.length)];
  assert.equal(w.pose,'V');assert.equal(l.pose,'F');
  assert.equal(w.victory,key);assert.equal(l.victory,undefined);
  const seen=new Set(),cycle=motion.loops?.[followThrough[key]];
  for(let tick=0;tick<132;tick++){
   liveDraw(w);
   if(tick>=48){
    if(cycle)assert(cycle.frames.includes(tag),ids[i]+' wrong follow-through for '+key);
    else assert.equal(tag,wins[key]);
    seen.add(tag)
   }
   fightStep(1/60)
  }
  if(cycle)assert.deepEqual(seen,new Set(cycle.frames),'must complete all of '+key);
  Math.random=random;
  assert.equal(rolls,1,'exactly one choice per round');checks++
 }
}
console.log(checks,'one-roll player/CPU KO and timeout wins; follow-through checked over 132 redraws');

// Going directly from a solo lesson into Free Spar asks for both fighters
// while the outgoing mode is still 'lab'. Releasing either blocks VS.
const mode='lab';
queuePage=()=>({decoded:true,complete:true,naturalWidth:1});
for(let i=0;i<ids.length;i++){
 selected=i;enemy=(i+1)%ids.length;
 warm(selected,1);
 assert.equal(Object.values(reels).filter(r=>r.pages).length,1);
 warm(selected);warm(enemy);
 assert(loadedPair(),ids[i]+' graduation must retain both fighters');
 assert.equal(Object.values(reels).filter(r=>r.pages).length,2)
}
console.log('All solo-to-sparring atlas handoffs retain the pair');
`)
