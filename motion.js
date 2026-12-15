// Per-clip development playback never promotes an incomplete fighter to published.
let motion=null,pages=[],reels={};
function loadReels(meta){
 reels[meta.id]={meta,pages:null}
}
// Decode before the first exposure, not on its 16 ms presentation deadline.
// Retain the most recent pair only: four 4096 x 4096 RGBA pages can cost 256 MiB.
let stamp=0;
async function prepareAtlas(img){
 try{
  if(!img.complete)await new Promise((ok,fail)=>{img.onload=ok;img.onerror=fail});
  if(img.discarded)return;
  if(window.createImageBitmap){
   const b=await createImageBitmap(img);
   if(img.discarded){b.close();return}
   img.pixels=b
  }else if(img.decode){try{await img.decode()}catch{}}
  let tile=document.createElement('canvas');tile.width=tile.height=1;
  let ctx=tile.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(img.pixels||img,0,0,1,1);
  if(location.protocol!=='file:')ctx.getImageData(0,0,1,1)
 }catch(e){/* The ordinary HTML image is usable even when bitmap creation isn't. */}
 img.decoded=true
}
function warm(index){
 let id=ids[index],r=reels[id];if(!r)return;
 r.used=++stamp;if(r.pages)return;
 let active=Object.values(reels).filter(x=>x.pages).sort((a,b)=>a.used-b.used);
 if(active.length>=2){
  let old=active[0];for(let img of old.pages){img.discarded=true;img.pixels?.close();img.pixels=null}
  old.pages=null
 }
 r.pages=r.meta.pages.map(p=>queuePage(id,p))
}
function queuePage(id,p){
 let img=load(id+'/motion/'+p.file+'?v='+p.pageRev);prepareAtlas(img);return img
}
function missingPage(i){return i.complete&&!i.naturalWidth}
function retryPages(){
 for(let id of [ids[selected],ids[enemy]]){
  let r=reels[id];
  r?.pages?.forEach((img,j)=>{if(missingPage(img))r.pages[j]=queuePage(id,r.meta.pages[j])})
 }
}
function loadedPair(){
 for(let index of [selected,enemy]){
  let r=reels[ids[index]];if(r&&!r.pages?.every(i=>ready(i)&&i.decoded))return false
 }
 return true
}
function hasTake(k){return !!motion?.clips[k] && pages.length>0 && pages.every(i=>i.decoded&&ready(i))}
function expose(key,t){
 let clip=motion.clips[key],last=clip.frames.at(-1);if(t<0)return clip.from;
 // Exposure weights are rounded. At the exact end always hold the actual join.
 if(t>=clip.duration)return last;
 if(clip.koTicks){
  // Use exact 60 Hz exposures even when one drawing lasts only a tick.
  let tick=Math.floor(t*60+1e-7);
  for(let j=0;j<clip.koTicks.length;j++)if((tick-=clip.koTicks[j])<0)return clip.frames[j];
  return last
 }
 for(let j=0;j<clip.frames.length;j++){t-=clip.times[j];if(t<0)return clip.frames[j]}
 return last
}
function atlasDraw(tag,x,y,height,flip=false){
 let cell=motion.frames[tag],img=pages[cell.page],sz=height/motion.referenceHeight,[rx,ry]=motion.root,[w,h]=motion.cell;
 c.save();c.translate(x,y);c.scale(flip?-sz:sz,sz);c.drawImage(img.pixels||img,cell.x,cell.y,w,h,-rx,-ry,w,h);c.restore();
 return [(cell.palm[0]-rx)*sz*(flip?-1:1),(cell.palm[1]-ry)*sz]
}
function showClip(r,d,duration){
 if(!hasTake(r.key))return false;
 let clip=motion.clips[r.key],loop=['walk','idle','cover'].includes(r.key);
 let t=(d%(duration+(loop?0:.44)))*clip.duration/duration;
 if(r.key==='walk'&&variant)t=clip.duration-Math.max(.000001,t);
 let high=['victory','hit','stand','cast-hit','air-hit','stagger','break','fall'].includes(r.key);
 let h=high?164:193;
 atlasDraw(expose(r.key,t),1136,456,h);return true
}
// Animation selection is separate from the simulation. Use only accepted full
// clips; where not yet filmed, hold a registered approved join, not a fake tween.
function nativePose(node,height=316){
 let m=joinMeta[node],im=poses[node];if(!ready(im))return [0,0];
 let [x,y]=m.sourceRoot,s=height*m.match/refHeight;
 c.save();c.scale(-s,s);c.drawImage(im,-x,-y);c.restore();return [(x-m.palm[0])*s,(m.palm[1]-y)*s]
}
function atBeat(key,p,fallback){
 if(hasTake(key)){
  let clip=motion.clips[key],tag=expose(key,p*clip.duration);
  return atlasDraw(tag,0,0,316,true)
 }
 return nativePose(fallback)
}
function liveDraw(f){
 let t=clock;
 if(f.pose==='V'){
  let via=({C:'return',G:'uncover',A:'land',H:'stand'})[f.finishFrom],settle=via?.18:0;
  if(endTimer<settle)return atBeat(via,endTimer/settle,'N');
  return atBeat('victory',clamp((endTimer-settle)/.62),endTimer<.17?'N':'V')
 }
 if(f.pose==='F'&&endTimer<law.H.in)return atBeat(f.reaction||'hit',endTimer/law.H.in,'H');
 if(f.pose==='F')return atBeat('fall',clamp((endTimer-law.H.in)/law.F),endTimer<.35?'H':'F');
 if(f.stun>0){
  let elapsed=clock-f.lastImpact;
  if(elapsed<.07)return atBeat(f.reaction,elapsed/.07,'H');
  return atBeat('stand',clamp(1-f.stun/.17),'H')
 }
 if(f.guard){
  if(clock-f.lastAbsorb<.1)return atBeat('absorb',(clock-f.lastAbsorb)/.10,'G');
  if(clock-f.guardOn<.09)return atBeat('brace',(clock-f.guardOn)/.09,'G');
  return atBeat('cover',((clock-f.guardOn-.09)/.8)%1,'G')
 }
 let a=f.act;
 if(a){
  if(!a.fired){
   let p=a.age/a.wind;return atBeat(a.chain?'chain':f.z?'air-deal':'deal',p,p>=.72||a.chain?'C':f.z?'A':'N')
  }
  if(!a.seenRelease){a.seenRelease=true;return atlasDraw('C',0,0,316,true)}
  let p=(a.age-a.wind)/(a.end-a.wind);
  return atBeat(f.z?'air-return':'return',p,p<.73?'C':f.z?'A':'N')
 }
 if(f.z>0)return f.vel>0?atBeat('rise',clamp(1-f.vel/1035),'A'):atBeat('land',clamp(-f.vel/1035),'A');
 if(f.dash)return atBeat('dash',1-f.dash/.15,'N');
 if(clock-f.guardOff<.1)return atBeat('uncover',(clock-f.guardOff)/.1,'N');
 if(f.walk&&hasTake('walk')){
  let stride=(motion.roles?.stride?.advance||145)*316/motion.referenceHeight;
  return atBeat('walk',((f.stride/TAU*225/stride)%1+1)%1,'N')
 }
 if(f.walk){
  // During rehearsal, display a code-skate with no attempted synthesized gait.
  c.save();c.translate(0,-8-3*sin(f.stride));
  for(let i=-4;i<=4;i++)rect(i*24-13,-1,22,3,cyan);
  let wrist=nativePose('N');c.restore();return wrist
 }
 return atBeat('idle',((t-f.idleAt)/1.2)%1,'N')
}
