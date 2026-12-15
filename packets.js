// A move's collision lane (s.x, s.z, s.rad) does not describe its artwork.
// Take the palm from the *displayed* cel on the first visible beat of EACH
// projectile, including late volley members. Never drag it along after release.
function launchPath(s,hand){
 const orbit=s.key==='orbit',v=s.v,w=-s.vy;
 const [x,y]=s.relay||hand,now=s.age-Math.max(0,s.delay);
 const laneX=s.x,laneY=599-s.z;
 let span;
 if(orbit){
  // The uplink leaves the raised hand, crests over the locked coordinate
  // and joins the downward strike. The warning and impact stay world-fixed.
  span=(s.super?.16:.11)-now
 }else if(s.relay){
  // Loop Loom splits at the struck pins, not back at Ada's new position.
  span=Math.max(.01,-now)
 }else{
  // Join high/low lanes before reaching the opponent, even at short range.
  let gap=(heroes[1-s.f.p].x-s.x)*s.dir-45-s.rad;
  span=clamp(.105+Math.abs(laneY-y)*.00048,.105,.22);
  // A very close miss may still need to clear the extended forearm.
  let clear=(x-laneX)/v;
  span=Math.max(clear+.01,Math.min(span,Math.max(.032,gap/Math.abs(v))))
 }
 const endX=laneX+v*(s.relay?0:span),endY=laneY+w*(orbit?span+Math.min(0,now):span);
 // Fan the middle and upper Python lanes during the handoff only.
 const bend=s.key==='snake'&&s.super?(s.z>185?-24:s.z>89?29:0):0;
 return {x,y,now,span,endX,endY,v,w,orbit,bend,roof:heroes[1].dummy?249:147}
}
function flightPoint(p,t){
 const {x,y,span,endX,endY,v,w}=p;
 if(t<=0)return [x,y];
 if(t>=span)return [endX+v*(t-span),endY+w*(t-span)];
 let q=t/span,h=q*q*(3-2*q);
 if(p.orbit){
  // Cubic arc with a vertical tangent at the start of descent.
  let a=1-q,up=Math.max(y-66,p.roof),down=Math.max(endY-w*span/3,p.roof);
  return [lerp(x,endX,h),a*a*a*y+3*q*a*(a*up+q*down)+q*q*q*endY]
 }
 // Limit the tangent when an outstretched hand is already close to
 // contact. A short throw must not double back through its caster.
 let run=endX-x,speed=Math.min(Math.abs(v*span),Math.abs(run)*1.5)*Math.sign(run);
 return [x+run*h+speed*(q-h),lerp(y,endY,h)+p.bend*16*q*q*(1-q)*(1-q)]
}
// Points run from the head back along its travelled path. No segment exists
// before it has actually left the hand. Sample by distance for even spacing
// around bends in a tape or snake, independent of frame rate and speed.
function flightTrail(p,t,length){
 let [x,y]=flightPoint(p,t),out=[[x,y,0]],d=0;
 for(let k=1;k<=40&&d<length&&t>0;k++){
  t=Math.max(0,t-.009);
  let [u,v]=flightPoint(p,t),step=Math.hypot(u-x,v-y);
  if(step>0){
   let s=Math.min(1,(length-d)/step);
   d+=step*s;out.push([lerp(x,u,s),lerp(y,v,s),d])
  }
  x=u;y=v
 }
 return out
}
function trailPoint(points,d){
 for(let i=1;i<points.length;i++){
  const [x,y,s]=points[i],[u,v,r]=points[i-1];
  if(s>=d){
   let a=(d-r)/(s-r);
   return [lerp(u,x,a),lerp(v,y,a),Math.atan2(v-y,u-x)]
  }
 }
}
function packetRibbon(points,col,width){
 if(points.length<2)return;
 let [x,y]=points[0],[u,v]=points.at(-1);
 let g=grad(u,v,x,y,col+'00',col+'89',col);
 c.beginPath();c.moveTo(x,y);
 for(let j=1;j<points.length;j++)c.lineTo(points[j][0],points[j][1]);
 c.lineWidth=width;c.strokeStyle=g;c.stroke()
}
function chevron(fill){
 poly([-17,-25,17,0,-17,25,-7,0],fill);
 line([-17,-25,17,0,-17,25],cyan,3)
}
// One set of physical prop dimensions for windup, ordinary shots, repeats,
// counters and supers. Express power with light, colour and multiplicity.
function packetHead(key,t,col,superMove=false,bite=false,snap=0){
 if(key==='card'||key==='loop'){
  // Let the already-painted finger show over the near edge during grip.
  c.translate(17*clamp(1-t/.08),-3*clamp(1-t/.08));
  if(t<.009){
   path([-18,-19,19,-19,19,19,-18,19,-18,6,-6,3,-6,0,-18,1]);c.clip()
  }
  if(key==='loop')loom(t);
  else{c.rotate(.30*sin(16*t)+.12);card(0,0)}
 }
 else if(key==='snake')pythonFace(t,superMove,bite,snap);
 else if(key==='tape')tapeRoll(superMove,t);
 else if(key==='moth')debugMoth(t);
 else if(key==='git')gitHead(superMove);
 else if(key==='fork')forkHead();
 else if(key==='echo')chevron(snow);
 else if(key==='pulse')alarm1202(t);
 else if(key==='orbit')superMove?lander(t):satellite(t);
 else if(key==='*')cPointer();
 else if(key==='free')memoryChip(t);
 else if(key==='stack')overflowStack(t);
}
const charges=[
 ['card','loop','card'],['*','free','stack'],['tape','moth','tape'],
 ['snake',null,'snake'],['fork','git','git'],['orbit','pulse','orbit']
];
function readyProp(f,x,y){
 const a=f.act;
 if(!a||a.fired||duckMode)return;
 const key=charges[f.i][a.n],opacity=clamp((a.age-a.wind+.09)/.05);
 if(!key||!opacity)return;
 c.save();c.globalAlpha=opacity;c.translate(x,y);packetHead(key,0,a.n===2?gold:color[f.i],a.n===2);c.restore()
}
// A point-blank packet may already have left the simulation by the first
// paint. Retain its launch during hit stop, then fade into the contact spark.
function contactTrail(f,hand){
 if(f.t>=.115||duckMode)return;
 const s=f.contact,col=s.super?gold:s.col;
 const [x,y]=f.origin??=s.lastPaint||hand;
 const q=closeBeat(f),dx=(f.x-x)*s.dir,dy=f.y-y;
 const u=dx*q,v=dy*q*q*(3-2*q);
 c.save();c.translate(x,y);c.scale(s.dir,1);c.globalAlpha=clamp((.115-f.t)/.07);
 if(Math.hypot(u,v)>28){
  if(s.key==='card'||s.key==='loop'){
   silk(shortBend(u,v,90),s.age,s.super)
  }else if(s.key==='snake'){
   if(u>31||Math.abs(v)>55)pythonBack(shortBend(u,v,131,24),s.age,1,s.super)
  }else if(s.key==='tape'){
   // The final fold of the paper feeds into the horizontal spindle.
   if(u>31||Math.abs(v)>55)paperTape(shortBend(u,v,123),s.age,s.super)
  }else if(s.key==='stack'||s.key==='*'||s.key==='free'){
   let z=Math.hypot(u,v),w=Math.min(z,s.key==='stack'?67:97);
   c.save();c.translate(u,v);c.rotate(Math.atan2(v,u));
   c.globalAlpha*=1-q*.24;
   addressBus([[0,0,0],[-w,0,w]],s.key);
   c.restore()
  }else if(s.key==='pulse'){
   let r=clamp(Math.abs(v)/150)*16;
   c.save();
   c.globalAlpha*=.25*(1-q);
   cable([0,0,0,v*.18,r,v*.18,r,v*.32,-r,v*.32,-r,v*.54],topic,1);
   c.restore();
   c.save();c.globalAlpha*=.82-q*.52;
   cable([-r,v*.54,r,v*.54,r,v*.71],topic,2);
   c.restore();
   cable([r,v*.71,u,v*.71,u,v],topic,3)
  }else if(s.key==='git'||s.key==='fork'){
   cable([0,0,u*.4,v*.22,u*.6,v*.75,u,v],s.super?gold:mainline,5);
   if(Math.abs(v)>98){
    cable([u*.4,v*.22,u*.4-22,v*.37,u*.6-22,v*.61,u*.6,v*.75],topic,4);
    commit(u*.5-22,v*.49,7,topic);
    commit(u*.6,v*.75,7,s.super?gold:mainline)
   }
   commit(u*.4,v*.22,7,topic)
  }else{
   c.beginPath();c.moveTo(0,0);
   c.bezierCurveTo(u*.45,0,u*.6,v,u,v);
   c.lineWidth=5;c.strokeStyle=col;c.stroke();
   c.lineWidth=2;c.strokeStyle=snow;c.stroke()
  }
 }
 c.translate(u,v);
 if(s.key==='loop'&&q>0){
  // The close loom has no airborne frame in which to open. Let it unfold
  // during hit stop so the rim still meets the point of impact.
  loom(s.age+.106*q,s.replayed?clamp((f.t-.014)/.045):0)
 }else packetHead(s.key,s.key==='pulse'||s.key==='free'?s.age+q*.13:s.age,col,s.super,s.crush&&!s.super,q>=1?f.t:0);
 c.restore()
}
function projectile(s,hand){
 const {key,dir}=s,orbit=key==='orbit',col=s.super?gold:s.col;
 if(orbit&&s.delay>0&&(!s.super||s.delay<=.1)){
  landingSite(s.x,s.delay)
 }
 // The single uplink travels during the lock-on delay. Each Lunar Module
 // round waits for its own launch beat so the first two never overlap.
 if(s.delay>0&&!s.relay&&(!orbit||s.super))return;
 const p=s.flight??=launchPath(s,hand);
 const t=Math.max(0,s.age-Math.max(0,s.delay)-p.now);
 const stream=key==='snake'||key==='tape',history=key==='git'||key==='fork',push=key==='echo';
 const points=flightTrail(p,key==='snake'?pythonSample(s,t):t,key==='snake'&&s.super?141:stream?171:orbit?205:history?122:110);
 const [x,y]=points[0],len=points.at(-1)[2],angle=len?trailPoint(points,0)[2]:dir===1?0:PI;
 s.lastPaint=[x,y];
 c.save();c.lineCap='round';c.lineJoin='round';
 if(!duckMode){
  if(key==='card'||key==='loop')silk(points,t,s.super);
  else if(key==='*'||key==='free'||key==='stack')addressBus(points,key);
  else if(orbit||key==='pulse')telemetry(points,key);
  else if(history)historyTrail(points,s.super,key==='fork',dir);
  else if(key==='tape')paperTape(points,t,s.super);
  else if(key==='moth'){c.setLineDash([4,10]);packetRibbon(points,gold,3);c.setLineDash([])}
  else if(key==='snake')pythonBack(points,t,dir,s.super);
  else{
   packetRibbon(points,col,s.super?12:7);
   packetRibbon(points,snow,2);
   if(push)for(let d of [48,24]){
    if(len<d)continue;
    let [u,v,a]=trailPoint(points,d);
    c.save();c.translate(u,v);c.rotate(a);chevron(col);c.restore()
   }
  }
 }
 c.translate(x,y);c.globalCompositeOperation='lighter';c.globalAlpha=.32;shine(0,0,s.super?51:34,col);c.globalAlpha=1;
 c.globalCompositeOperation='source-over';
 if(duckMode){c.scale(dir,1);duck(0,0,1)}
 else{
  if(push||stream){c.rotate(angle);c.scale(1,dir)}else c.scale(dir,1);
  if(s.relay)c.globalAlpha=clamp(t/.028);
  packetHead(key,t,col,s.super,s.crush&&!s.super)
 }
 c.restore()
}
