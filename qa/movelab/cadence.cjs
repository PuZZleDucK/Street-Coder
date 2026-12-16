// Browser-independent check of scripted playback under varying renderer rates.
// Run from the game project root; use the live attack sockets, not placeholders.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ids=['ada','dennis','grace','guido','linus','margaret'],reels={};
const sources=['combat.js','coach.js','lessons.js','lab.js',...ids.map(id=>'art/'+id+'/motion/motion.js')];
const source=sources.map(name=>fs.readFileSync('dist/'+name,'utf8')).join('\n');
vm.runInNewContext(source+'\n('+suite.toString()+')()',{
 allVictories:process.argv.includes('--all-victories'),
 assert,console,ids,reels,loadReels:meta=>reels[meta.id]={meta,pages:[{complete:true,naturalWidth:1,decoded:true}]},
 music:{scene(){}},warm(){},window:{music:{scene(){}}},localStorage:{},sfx(){},change(){},mode:'lab',selected:0,
 TAU:Math.PI*2,clamp:(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),
 hot:'',cyan:'',gold:'',ink:'',snow:'',color:[]
},{filename:'lab-cadence'});
function suite(){
 const m=moveLab;
 let rate=0,passes=0,problems=[];
 const rates=[60,30,24,144,75,90,120,20,0];
 let seed=1563;
 const step=()=>m.tick(rate?1/rate:.012+.054*((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 for(let hz of rates)for(let half of [false,true]){
  rate=hz;
  for(let i=0;i<6;i++){
   m.open(i,false);
   if(allVictories)assert.deepEqual(m.list.slice(-3).map(r=>r.id),['victory','victory2','victory3']);
   if(half)m.slow();
   m.key('cycle');
   assert(m.playAll&&m.watching);
   assert(m.index===0&&!m.passed);
   for(let j=0;j<m.list.length;j++){
    let passed=false,rolled=false,pose='',didDamage=false;
    const r=m.row;
    assert.equal(m.index,j);
    for(let l=0;l<2000;l++){
     step();
     if(m.index!==j){rolled=true;break}
     passed||=m.passed;
     let [a,b]=heroes;
     if(a.pose==='V')assert.equal(a.victory,r.id,'Theatre must play the requested win');
     didDamage||=b.hp<(r.botHp||100);
     pose=a.pose||a.reaction||pose
    }
    assert(rolled);
    let ok=r.group!=='Reactions'?passed:pose===(r.id.startsWith('victory')?'V':r.id==='fall'?'F':r.id);
    if(!ok||r.events.some(e=>e[1].length===1)&&r.id!=='cast-hit'&&!didDamage)problems.push([i,r.id,hz,half,passed,pose,didDamage]);
    else passes++
   }
   assert.equal(m.index,0);
   assert(!m.done.size&&score===0)
  }
 }
 console.log('Autoplay passes:',passes,'failures:',problems.length,'at',rates,'Hz (0=jitter).');
 if(problems.length)console.log(problems.slice(0,18));
 assert(!problems.length)
}
