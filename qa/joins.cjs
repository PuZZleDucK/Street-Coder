// Exact endpoints must never depend on which direction a decimal weight rounded.
const fs=require('fs'),assert=require('node:assert/strict');
const code=['dist/motion.js',...fs.readdirSync('dist/art').map(id=>'dist/art/'+id+'/motion/motion.js').filter(x=>fs.existsSync(x))].map(f=>fs.readFileSync(f,'utf8')).join('\n');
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
`)
