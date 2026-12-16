// Exact endpoints must never depend on which direction a decimal weight rounded.
const fs=require('fs'),assert=require('node:assert/strict');
const code=['dist/combat.js','dist/coach.js','dist/motion.js',...fs.readdirSync('dist/art').map(id=>'dist/art/'+id+'/motion/motion.js').filter(x=>fs.existsSync(x))].map(f=>fs.readFileSync(f,'utf8')).join('\n');
eval(code+`
for(let {meta} of Object.values(reels)){
 motion=meta;
 for(let [k,clip] of Object.entries(meta.clips)){
   assert.equal(expose(k,clip.duration),clip.to);
   assert.equal(expose(k,clip.duration+.5),clip.to);
   assert.equal(expose(k,-.1),clip.from);
   let pos=0;
   clip.times.forEach((d,i)=>{
     if(d>0)assert.equal(expose(k,pos+d*.5),clip.frames[i]);
     pos+=d;
   });
 }
 console.log(meta.id,Object.keys(meta.clips).length,'joins / weights correct');
}

// Set up actual round resolution, including timeouts and a cast settling
// before a win. Stub only presentation, the random draw and the CPU's intent.
const ids=['ada','dennis','grace','guido','linus','margaret'];
const localStorage={},window={music:{scene(){}}},sfx=()=>{},change=()=>{},ready=()=>true;
const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x));
const wins={victory:'V',victory2:'Y',victory3:'Z'};
let selected,tag,checks=0;
atlasDraw=cell=>tag=cell;pages=[{decoded:true}];
coached=true;
const random=Math.random;
for(let i=0;i<ids.length;i++){
 motion=reels[ids[i]].meta;
 const options=Object.keys(wins).filter(k=>motion.clips[k]);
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
  for(let tick=0;tick<120;tick++){
   liveDraw(w);
   if(tick>=48)assert.equal(tag,wins[key],ids[i]+' must hold '+key);
   fightStep(1/60)
  }
  Math.random=random;
  assert.equal(rolls,1,'exactly one choice per round');checks++
 }
}
console.log(checks,'one-roll player/CPU KO and timeout wins; held through 120 redraws');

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
