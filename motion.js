// Per-clip development playback never promotes an incomplete fighter to published.
let motion=null,pages=[],reels={};
function loadReels(meta){
 reels[meta.id]={meta,pages:null}
}
// Decode before the first exposure, not on its 16 ms presentation deadline.
// A single 4096 x 4096 RGBA page can cost 64 MiB. Keep a pair only for fights.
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
function warm(index,keep=2){
 let id=ids[index],r=reels[id];if(!r)return;
 r.used=++stamp;
 if(r.pages&&keep===2)return;
 // VS can preload a pair before leaving a lesson. Use the caller's
 // requested working set, never the outgoing screen's mode.
 let active=Object.values(reels).filter(x=>x!==r&&x.pages).sort((a,b)=>a.used-b.used);
 while(active.length>=keep){
  let old=active.shift();for(let img of old.pages){img.discarded=true;img.pixels?.close();img.pixels=null}
  old.pages=null
 }
 if(!r.pages)r.pages=r.meta.pages.map(p=>queuePage(id,p))
}
function queuePage(id,p,attempt=0){
 let img=load(id+'/motion/'+p.file+'?v='+p.pageRev);
 prepareAtlas(img).then(()=>{
  if(img.discarded||!missingPage(img)||mode!=='showcase'||attempt>=2)return;
  setTimeout(()=>{
   const list=reels[id].pages,slot=list?.indexOf(img);
   if(slot>=0&&mode==='showcase')list[slot]=queuePage(id,p,attempt+1)
  },500*(attempt+1))
 });
 return img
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
function take(k){return motion?.clips[k]||motion?.loops?.[k]}
function hasTake(k){return !!take(k) && pages.length>0 && pages.every(i=>i.decoded&&ready(i))}
function expose(key,t){
 let clip=take(key),last=clip.frames.at(-1);if(t<0)return clip.from;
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
 // The loop sheet stores only the inked area. Root and palm coordinates
 // are still measured in the same full cell as the shared anchor.
 let dx=0,dy=0;
 if(cell.crop)[dx,dy,w,h]=cell.crop;
 c.save();c.translate(x,y);c.scale(flip?-sz:sz,sz);c.drawImage(img.pixels||img,cell.x,cell.y,w,h,dx-rx,dy-ry,w,h);c.restore();
 return [(cell.palm[0]-rx)*sz*(flip?-1:1),(cell.palm[1]-ry)*sz]
}
const followThrough={fall:'down',victory:'win',victory2:'win2',victory3:'win3'};
function finishTag(key,t){
 const clip=take(key),tail=followThrough[key],cycle=take(tail);
 if(!cycle||t<clip.duration)return expose(key,t);
 return expose(tail,(t-clip.duration)%cycle.duration)
}
function showClip(r,d,duration){
 if(!hasTake(r.key))return false;
 let clip=motion.clips[r.key],loop=['walk','idle','cover'].includes(r.key);
 let t=(d%(duration+(loop?0:.44)))*clip.duration/duration;
 if(r.key==='walk'&&variant)t=clip.duration-Math.max(.000001,t);
 let high=victoryKeys.includes(r.key)||['hit','stand','cast-hit','air-hit','stagger','break','fall'].includes(r.key);
 let h=high?164:193,tail=followThrough[r.key],tag;
 if(take(tail))tag=variant?expose(tail,d%duration):finishTag(r.key,d%duration);
 else if(r.key==='idle'&&take(idleKeys[variant]))tag=expose(idleKeys[variant],t);
 else tag=expose(r.key,t);
 atlasDraw(tag,1136,456,h);return true
}
// Animation selection is separate from the simulation. Use only accepted full
// clips; where not yet filmed, hold a registered approved join, not a fake tween.
function nativePose(node,height=316){
 if(motion?.frames[node])return atlasDraw(node,0,0,height,true);
 let m=joinMeta[node],im=poses[node];if(!ready(im))return [0,0];
 let [x,y]=m.sourceRoot,s=height*m.match/refHeight;
 c.save();c.scale(-s,s);c.drawImage(im,-x,-y);c.restore();return [(x-m.palm[0])*s,(m.palm[1]-y)*s]
}
function atBeat(key,p,fallback){
 if(hasTake(key)){
  let clip=take(key),tag=expose(key,p*clip.duration);
  return atlasDraw(tag,0,0,316,true)
 }
 return nativePose(fallback)
}
function liveDraw(f){
 if(f.pose==='V'){
  let via=({C:'return',G:'uncover',A:'land',H:'stand'})[f.finishFrom],settle=via?.18:0;
  if(endTimer<settle)return atBeat(via,endTimer/settle,'N');
  let key=f.victory||'victory';
  if(hasTake(key))return atlasDraw(finishTag(key,endTimer-settle),0,0,316,true);
  return nativePose(endTimer<.17?'N':'V')
 }
 if(f.pose==='F'&&endTimer<law.H.in)return atBeat(f.reaction||'hit',endTimer/law.H.in,'H');
 if(f.pose==='F')return hasTake('fall')?atlasDraw(finishTag('fall',endTimer-law.H.in),0,0,316,true):nativePose(endTimer<.35?'H':'F');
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
 let key=idleKeys[f.idlePick];
 return atBeat(take(key)?key:'idle',Math.max(0,f.idleT)/law.N.idle,'N')
}
