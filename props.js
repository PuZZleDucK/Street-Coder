// Arcade prop inking, in world units. Silhouette, enamel, then specular edge.
// Small, repeatable paths are shared by the launch, flight and contact poses.
const cuts=new Map();
function enamel(d,fill,edge=ink,w=3){
 if(!cuts.has(d))cuts.set(d,new Path2D(d));
 const p=cuts.get(d);
 c.lineJoin='round';c.lineCap='round';
 if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}
 if(fill){c.fillStyle=fill;c.fill(p)}
}
function cable(points,col,w){
 c.lineCap='round';c.lineJoin='round';
 line(points,ink,w+5);line(points,col,w)
}
function commit(x,y,r,col){
 circle(x,y,r+2.6,ink);circle(x,y,r,col);circle(x,y,r*.51,ink);
 line([x-r*.65,y-r*.4,x-r*.32,y-r*.73],snow,1.8)
}
const mainline='#ff9166',topic='#69ffec';
function forkHead(){
 // A straight trunk with split rails and upright terminal posts.
 c.translate(15,0);
 cable([0,22,0,3,-17,-9,-17,-20],topic,7);
 cable([17,-20,17,-9,0,3,0,22],mainline,7);
 line([-15,-8,0,3],topic,6);
 commit(-17,-20,8,topic);commit(17,-20,8,mainline);commit(0,22,8.5,snow)
}
function gitHead(superMove){
 c.translate(27,0);
 // Keep the Git insignia readable on either side of the arena.
 if(c.getTransform().a<0)c.scale(-1,1);
 c.save();
 const red=superMove?'#ffd440':'#ff633c';
 shape([-34,0,0,-34,34,0,0,34],ink,ink,3);
 poly([-31,0,0,-31,31,0,0,31],grad(0,-29,0,28,superMove?'#fff07a':'#ff9966',red,superMove?'#fa7c28':'#de2e31'));
 line([-27,-2,0,-29,20,-9],snow,2.5);
 if(superMove){
  // A kernel fault is a warning, not just a recoloured push.
  shape([0,-21,20,14,-20,14],ink,'#fff697',3);
  poly([-3,-11,3,-11,2,3,-2,3],gold);circle(0,8,2.6,gold)
 }else{
  cable([-13,-15,-1,-4,12,8],snow,4);
  cable([-1,-4,-1,14],snow,4);
  for(let [x,y] of [[-1,-4],[12,8],[-1,14]]){circle(x,y,6,ink);circle(x,y,4,snow)}
 }
 c.restore()
}
function historyTrail(points,panic,fork,dir){
 // Branch and rejoin along the *travelled* centreline. Heads stay upright.
 // Keep the last commit clear of the next warning in a panic volley.
 let len=Math.min(points.at(-1)[2],panic?76:122),base=panic?gold:mainline;
 const [a,m,b]=panic?[16,37,74]:[34,64,119];
 if(len<5)return;
 const pos=(d,h=0)=>{
  let [x,y,a]=trailPoint(points,d);return [x-sin(a)*h,y+cos(a)*h]
 };
 let trunk=fork?[points[0][0]+dir*15,points[0][1]+22,points[0][0],points[0][1]+22]:[],branch=[];
 for(let d=0;d<=len;d+=3){
  let [x,y]=pos(d);trunk.push(x,y+(fork?22*clamp(1-d/46):0));
  if(d>=a&&d<=b)branch.push(...pos(d,-dir*22*clamp((d-a)/24)*clamp((b-d)/15)))
 }
 if(trunk.length>=4)cable(trunk,base,5);
 if(branch.length>=4)cable(branch,topic,4);
 for(let d of [a,m,b]){
  if(d>len)break;
  commit(...pos(d),7.5,base);
  if(d===b)commit(...pos(panic?50:92,-dir*22),7,topic)
 }
}
// One compact, directional impact, behind the final held contact drawing.
// Do not hide the next round in a volley with an opaque radial star.
function closeBeat(f){
 // Use the handful of display frames in hit stop to complete very short
 // passes. No simulation timers or collision positions are advanced here.
 return clamp((time-(f.startPaint??=time))/(f.shot.heavy&&!f.shot.super?.06:.034))
}
// Align the jaws (not the back of the skull) with a low strike. Ease
// that offset into the travelled path so contact never jumps backwards.
function pythonSample(s,t){
 return s.z>72?t:t-clamp(t/.245)*Math.min(.085,53/Math.abs(s.v))
}
function impactInk(f){
 if(f.contact&&closeBeat(f)<.8&&!duckMode)return;
 const s=f.shot,p=f.t/f.dur,k=f.r,col=f.col===cyan?cyan:s.super?gold:s.col;
 const snake=s.key==='snake'&&s.flight&&!f.contact;
 const biteAt=snake?pythonSample(s,s.age-s.flight.now):0;
 let dx=f.x,dy=f.y;
 if(snake){
  [dx,dy]=flightPoint(s.flight,biteAt);
  c.translate(dx-f.x,dy-f.y)
 }
 c.save();
 if(s.key==='card'||s.key==='loop'){
  c.globalAlpha*=clamp((.125-f.t)/.07);
  if(s.key==='loop')c.translate(38*s.dir,0);
  c.scale(.68,.58)
 }
 if(s.key==='moth'||s.key==='tape'||s.key==='snake'){
  c.globalAlpha*=clamp((.119-f.t)/.065);
  c.scale(.8,.68)
 }
 if(s.super)c.globalAlpha*=clamp(1-(f.t-.032)/.102);
 if(s.key==="orbit"){c.rotate(PI/2);c.scale(.9,1.22)}
 else c.scale(s.dir,1);
 if(s.key==='snake')c.translate(56,0);
 else if(s.key==='tape')c.translate(45,0);
 else if(s.key==='stack'&&f.contact)c.translate(50,0);
 else if(['git','pulse','*','free','stack','moth'].includes(s.key))c.translate(29,0);
 c.scale(k,k);
 let a=20+p*35,b=72+p*20;
 for(let d of [-1,1]){
  c.save();c.scale(1,d);
  shape([a-18,8,b-9,52-p*11,a+14,12,b+7,15,a,0],col,ink,2);
  poly([a-10,6,b-23,39-p*11,a+11,9,b,14,a+1,3],f.col);
  c.restore()
 }
 c.restore();
 if(f.contact||duckMode||f.t>.126)return;
 c.globalAlpha=clamp((.126-f.t)/.065);
 if(s.flight&&(s.key==='git'||s.key==='fork')){
  c.save();c.translate(-f.x,-f.y);
  historyTrail(flightTrail(s.flight,s.age-s.flight.now,124),s.super,s.key==='fork',s.dir);
  c.restore()
 }
 if(snake){
  c.save();c.translate(-dx,-dy);
  pythonBack(flightTrail(s.flight,biteAt,Math.max(12,(s.super?141:171)-1030*f.t)),s.age,s.dir,s.super);
  c.restore()
 }
 if(s.flight&&s.key==='tape'){
  c.save();c.translate(-f.x,-f.y);
  paperTape(flightTrail(s.flight,s.age-s.flight.now,Math.max(14,162-1200*f.t)),s.age,s.super);
  c.restore()
 }
 c.scale(s.dir,1);
 if(s.key==='loop'&&s.replayed)loom(s.age,clamp((f.t-.013)/.043));
 else packetHead(s.key,s.age,s.super?gold:s.col,s.super,s.crush&&!s.super,f.t)
}

// Apollo telemetry. The spacecraft keep their own attitude; the DSKY
// annunciator is always readable, including when sent from the right.
function satellite(t){
 c.translate(27*clamp(1-t/.14),-20*clamp(1-t/.14));
 c.rotate(-.38+.16*sin(t*12));
 cable([-30,0,30,0],snow,4);
 for(let d of [-1,1]){
  c.save();c.scale(d,1);
  shape([18,-13,47,-13,47,13,18,13],ink,ink,4);
  rect(19,-12,27,24,'#9cfbff');
  for(let j=0;j<3;j++)for(let k=0;k<2;k++)rect(21+8*j,-10+11*k,7,9,'#1547ac');
  poly([19,-12,35,-12,22,12,19,12],'#cdfbff73');
  c.restore()
 }
 shape([-13,-13,7,-13,13,-6,13,12,7,16,-12,13],grad(-10,3,8,-4,'#be6221',gold,snow,'#ffa925'),ink,5);
 rect(-10,1,20,8,ink);circle(5,5,2.6,topic);rect(-7,3,6,3,snow);
 cable([0,-8,0,-17],gold,4);
 enamel('M-17 -24 Q0 1 17 -24Z',snow,ink,4);
 enamel('M-16 -24 Q0 -30 16 -24 Q0 -18 -16 -24','#5976ac',ink,2);
 line([0,-23,0,-33],ink,3);circle(0,-33,4,ink);circle(0,-33,2.5,hot);
 for(let i=0;i<2;i++){
  c.save();c.globalAlpha*=.72+.26*sin(22*t-i*1.5);
  c.translate(0,-41-7*i);
  enamel('M-9 2Q0 -4 9 2',null,ink,6);enamel('M-9 2Q0 -4 9 2',null,topic,3);c.restore()
 }
}
function lander(t){
 c.translate(23*clamp(1-t/.13),-12*clamp(1-t/.13));
 c.rotate(.08*sin(t*16));
 // Foil descent stage, paired outriggers, ascent cabin and docking mast.
 for(let d of [-1,1]){
  c.save();c.scale(d,1);
  cable([14,5,32,30,24,26,8,12],'#ffbf38',3);
  cable([24,31,38,31],gold,4);
  c.restore()
 }
 shape([-10,24,-6,13,6,13,10,24],'#8092a9',ink,4);
 shape([-19,1,19,1,19,17,-19,17],'#ed8e1b',ink,5);
 for(let j=-18;j<18;j+=12){
  poly([j,2,j+12,2,j+9,8,j+1,16],gold);
  poly([j+1,2,j+9,4,j+3,9],snow)
 }
 cable([11,-16,11,-34],snow,2);
 circle(11,-34,5,ink);circle(11,-34,3,hot);
 shape([-21,-12,-11,-25,8,-25,21,-12,21,0,10,5,-11,5,-21,0],grad(0,-18,0,3,snow,'#95b2ce'),ink,5);
 for(let d of [-1,1]){
  shape([3*d,-17,10*d,-17,16*d,-7,3*d,-7],ink,ink,2);
  line([6*d,-15,10*d,-10],topic,2)
 }
 rect(-4,-2,8,5,'#ff5833');rect(-8,-29,15,4,snow)
}
function alarm1202(t){
 c.translate(37*clamp(1-t/.13),-20*clamp(1-t/.13));
 if(c.getTransform().a<0)c.scale(-1,1);
 // Apollo DSKY: inset electroluminescent panel, status lamps, keys.
 shape([-47,-27,44,-27,49,-21,49,29,-45,29,-49,23,-49,-25],grad(0,-26,0,28,snow,'#a8b4af','#697387'),ink,5);
 rect(-45,-23,90,48,'#364053');
 poly([-20,-22,44,-22,39,-17,-16,-17,-16,10,-20,14],'#131521');
 rect(-17,-19,57,29,'#071522');
 rect(-17,9,57,2,'#8494a8');
 txt('1202',10,-4,25,'#86ffa8','center',55,0,'mono');
 for(let j=0;j<4;j++)for(let k=0;k<2;k++){
  let x=-43+k*10,y=-20+j*11;
  rect(x,y,10,11,ink);rect(x+1,y+1,8,9,j===1&&k===1?'#ff5d21':j===0||j===2?'#ffcb51':'#bcc7be')
 }
 rect(-17,12,24,11,ink);
 txt('PROG',-5,18,9,'#94f6ab','center',23,0,'mono');
 for(let j=0;j<2;j++){
  rect(10+j*16,12,15,11,ink);
  rect(11+j*16,13,13,7,j?topic:'#a8bac2')
 }
 rect(-36,-30,21,6,ink);rect(-34,-30,17,5,sin(t*29)>0?'#fc411b':gold)
}
function telemetry(points,key){
 if(key==='orbit'){
  c.save();c.setLineDash([14,9]);packetRibbon(points,ink,5);packetRibbon(points,snow,2.5);c.restore()
 }else{
  const pts=[];
  for(let [d,z] of [[39,0],[53,0],[53,-14],[68,-14],[68,7],[86,7],[86,-14],[98,-14],[98,0],[108,0]]){
   if(points.at(-1)[2]<d)break;
   const [x,y,a]=trailPoint(points,d);pts.push(x-z*sin(a),y+z*cos(a))
  }
  if(pts.length>=4)cable(pts,topic,3)
 }
}
function landingSite(x,delay){
 c.save();c.translate(x,552);
 c.setLineDash([10,10]);line([0,-300,0,-64],'#ff767d9e',3);c.setLineDash([]);
 // Ground reference and four radial locator ticks.
 c.save();c.scale(1,.42);
 let r=37+clamp(delay/.26)*17;
 ring(0,0,r,ink,9);ring(0,0,r,hot,5);
 for(let j=0;j<4;j++){c.rotate(PI/2);cable([r-9,0,r+9,0],snow,4)}
 c.restore();
 shape([-15,-55,15,-55,0,-32],hot,ink,5);line([-8,-50,0,-40,8,-50],snow,3);
 c.restore()
}

// C: a dereference cursor and its destination, a freed memory chip,
// a stack of call frames. The copper bus is common to all three.
function addressBit(x,y){
 c.save();c.translate(x,y);
 shape([-11,-7,-6,-12,7,-12,12,-7,12,7,7,12,-7,12,-12,7],ink,ink,3);
 ring(0,0,11,gold,2);
 for(let j=0;j<3;j++){line([0,-7,0,7],snow,3.6);c.rotate(PI/3)}
 c.restore()
}
function cPointer(){
 c.translate(23,-5);
 // Highlight, ivory face and deep orange bevel.
 shape([-10,-24,29,-18,10,20,5,5,-13,23,-24,11,-6,-6],mainline,ink,5);
 poly([-9,-22,26,-16,11,11,7,-1,-14,16,-20,10,-1,-6],snow);
 poly([2,-18,21,-15,5,0,9,-10],'#ffcc50');
 addressBit(-13,11)
}
function memoryChip(t){
 c.translate(16+28*clamp(1-t/.12),-7*clamp(1-t/.12));
 for(let d of [-1,1]){
  c.save();c.scale(d,1);c.translate(4+3*sin(t*15),0);
  for(let j of [-12,0,12])shape([21,j-3,33,j-3,33,j+3,21,j+3],gold,ink,3);
  enamel('M3 -23H21L25 -18V17L20 23H-3L4 9L-4 1L3 -9L-2 -16Z','#587286',ink,5);
  poly([3,-19,20,-19,20,17,5,17,11,8,2,0,10,-9],ink);
  line([7,-22,20,-22,23,-18],snow,2);
  line([0,-16,6,-9,-1,1,7,8,1,20],hot,3);
  c.restore()
 }
 c.save();if(c.getTransform().a<0)c.scale(-1,1);
 shape([-25,-10,25,-10,25,10,-25,10],'#631733',ink,3);
 txt('free()',0,0,14,snow,'center',48,0,'mono');c.restore()
}
function overflowStack(t){
 c.translate(29,-5);
 if(c.getTransform().a<0)c.scale(-1,1);
 for(let j=2;j>=0;j--){
  c.save();c.translate(0,(j-1)*(14+2*sin(t*25)));
  let hue=['#ffbd23','#ff7634','#d94647'][j];
  shape([-31,-2,-1,-14,31,-3,31,5,1,17,-31,6],ink,ink,4);
  poly([-30,0,1,10,1,15,-30,5],hue);
  poly([3,10,30,0,30,4,3,15],'#a54432');
  poly([-28,-2,0,-13,28,-3,1,8],grad(-17,-9,7,9,snow,hue));
  for(let d of [-1,1]){
   c.save();c.scale(d,1);
   for(let n=0;n<4;n++){
    let x=6+n*6,y=10-n*2;
    shape([x,y,x+4,y-1,x+6,y+5,x+2,y+7],gold,ink,1.8)
   }
   c.restore()
  }
  c.restore()
 }
 c.save();c.translate(0,-16-2*sin(t*25));
 shape([-21,-6,16,-8,24,0,14,9,-17,7,-24,0],ink,ink,2);
 txt('RET',0,1,16,snow,'center',34,0,'mono');c.restore()
}
function addressBus(points,key){
 let len=points.at(-1)[2];
 for(let side of [-1,1]){
  const rail=[];
  for(let d=6;d<=len;d+=4){
   let [x,y,a]=trailPoint(points,d);
   let z=side*(5+5*clamp((d-40)/14));
   rail.push(x-z*sin(a),y+z*cos(a))
  }
  if(rail.length<4)continue;
  cable(rail,side>0?mainline:gold,2.5);
  let [u,v]=rail.slice(-2);
  circle(u,v,5,ink);circle(u,v,3.5,gold)
 }
}
function pageSwap(p,col){
 // Memory-page brackets, open in the middle to reveal the destination.
 for(let d of [-1,1]){
  c.save();c.scale(d,1);c.translate(67+p*64,0);
  for(let e of [-1,1]){
   c.save();c.scale(1,e);
   cable([-25,151,0,151,0,88],col,5);
   for(let j=0;j<4;j++)rect(-3,69-j*18,6,11,j===Math.floor(p*4)?snow:gold);
   c.restore()
  }
  c.restore()
 }
}

// Grace: a continuous ribbon made from two rails, not a chain of stamps.
// Sample the path at arc distances. Taper the wave where paper leaves the
// reel; retain the real release and bend rather than extending the tail.
function flowingSpine(points,t,tape){
 const len=points.at(-1)[2],spine=[];
 for(let d=0;d<len;d+=3){
  let [x,y,a]=trailPoint(points,d);
  let bend=(tape?1:clamp((d-7)/24))*sin(d*(tape?.045:.051)-t*(tape?13:18))*clamp(d/35)*clamp((len-d)/24)*(tape?10:15);
  spine.push([x-sin(a)*bend,y+cos(a)*bend,d])
 }
 if(spine.length){
  spine.push(points.at(-1));
  for(let i=0;i<spine.length;i++){
   const [x,y]=spine[Math.max(i-2,0)],[u,v]=spine[Math.min(i+2,spine.length-1)];
   spine[i].push(Math.atan2(y-v,x-u))
  }
 }
 return spine
}
function railAt([x,y,d,a],r){
 return [x-sin(a)*r,y+cos(a)*r]
}
function webBand(spine,upper,lower,fill,edge=null,width=0){
 const l=[],r=[];
 for(const node of spine)l.push(...railAt(node,upper(node[2])));
 for(let i=spine.length-1;i>=0;i--)r.push(...railAt(spine[i],lower(spine[i][2])));
 shape(l.concat(r),fill,edge,width)
}
function paperTape(points,t,superMove){
 const path=flowingSpine(points,t,true);
 if(path.length<3)return;
 const [x,y]=path[0],[u,v]=path.at(-1),trim=superMove?'#e97623':'#3192ac';
 webBand(path,()=>-19,()=>19,grad(x,y,u,v,'#c18352','#fff5c5','#fffae8','#e4a768','#fff4be','#fffce1'),ink,5);
 webBand(path,()=>-19,()=>-15,trim);
 webBand(path,()=>15,()=>18,'#b57544');
 webBand(path,()=>-16,()=>-14,snow);
 // Five-level code, with the narrow sprocket row after the second bit.
 for(let j=2;j<path.length-2;j+=3){
  let [x,y,d,a]=path[j],code=[11,3,19,8,31,6,10,7,23,24,14,16][(j-2)/3%12];
  c.save();c.translate(x,y);c.rotate(a);
  for(let k=0;k<5;k++)if(code&(1<<k)){
   let v=[-11,-5,3,8,13][k];
   circle(0,v+.8,2.6,snow);circle(0,v,2.35,'#281d32')
  }
  circle(0,-1,1.4,'#502b27');
  c.restore()
 }
}
function tapeRoll(superMove,t){
 c.translate(9*clamp(1-t/.075),-4*clamp(1-t/.075));
 // The free end is visible even before a length of tape has unreeled.
 enamel('M-3 -18Q13 -14 32 -18L34 18Q15 13 -3 18Z',grad(4,0,33,0,'#ffeaae',snow,'#dbad72'),ink,4);
 if(t>.015)rect(-6,-14,11,28,'#ffe8ae');
 line([0,-15,26,-16],superMove?'#d85517':'#257a93',3);
 for(let j=0;j<3;j++){
  let x=4+j*8;
  for(let v of [-10,-5,4,10])if((j*3+v)%4)circle(x,v,2.25,ink);
  circle(x,0,1.4,ink)
 }
 c.translate(39,0);
 enamel('M-14 -18H6Q22 -18 22 0Q22 18 8 18H-14Z',grad(0,-18,0,18,snow,'#fcdc88','#bc6f3c'),ink,4);
 enamel('M7 -18C-6 -14 -5 11 7 18C29 18 29 -18 7 -18Z','#fff4bf',ink,3.5);
 enamel('M12 14C-1 14 0 -13 11 -13C21 -13 21 10 12 10C5 10 5 -7 11 -7C15 -7 15 4 11 4',null,'#774537',2);
 rect(-12,-15,10,5,superMove?'#d85517':'#257a93');
 for(let j=-1;j<=2;j++)rect(-11,5*j-2,6,3,'#502b27')
}
function debugMoth(t){
 c.translate(26+11*clamp(1-t/.12),-13-13*clamp(1-t/.12));c.rotate(.36+.16*sin(17*t));
 const flutter=.79+.21*cos(28*t);
 for(let d of [-1,1]){
  c.save();c.scale(d*(flutter+d*.14*sin(28*t)),1);c.rotate(.16*d*sin(28*t));
  // Broad forewings with a torn scalloped edge, hooked hindwings,
  // navy eyespots, cream bands and warm vermilion ocelli.
  enamel('M1 4Q27 -3 34 13Q36 24 27 24Q27 32 19 28Q14 38 5 21Z','#329aae',ink,5);
  enamel('M5 9Q20 3 28 13L24 20L17 18L13 25Z','#ffcf67',null);
  enamel('M1 0Q20 -23 55 -22Q54 -10 44 -6Q44 3 36 5Q35 13 25 10Q15 16 3 9Z',grad(2,8,43,-26,'#f9e8b0','#ffb24d','#914247'),ink,5);
  enamel('M9 4Q19 -17 47 -19L39 -13Q28 -12 23 7Z',snow,null);
  enamel('M23 8Q26 -9 39 -13L35 -6L29 -5L29 2Z','#246997',null);
  circle(21,-7,8,ink);circle(21,-7,5.5,cyan);circle(21,-7,3,ink);circle(19,-9,1.5,snow);
  c.restore();
  c.save();c.scale(d,1);
  cable([0,-12,7,-27,18,-36],'#ffe896',2);
  for(let j=0;j<4;j++){
   let x=6+j*3,y=-25-j*3;
   line([x-2,y-6,x,y,x+5,y+2],ink,2)
  }
  c.restore()
 }
 enamel('M-5 -9Q0 -14 5 -9Q9 10 0 24Q-8 11 -5 -9Z','#ed8530',ink,4);
 shape([-7,-10,-11,-4,-7,-4,-11,4,-7,3,-6,10,0,7,6,10,8,4,11,4,7,-4,10,-5,6,-11],gold,ink,3);
 line([-5,-4,-6,0,-3,-1,-2,4],snow,2);
 circle(0,-10,7,ink);circle(-3,-11,2,snow);circle(3,-11,2,snow)
}
// Cubic to a hand-local endpoint. Space samples by distance so a tight
// turn or a short throw cannot reverse the order of the arc samples.
function shortBend(u,v,maxLength,neck=0){
 let length=neck,path=[[u,v,0]];
 if(neck){u-=neck;path.push([u,v,neck])}
 const span=Math.min(61,Math.hypot(u,v)*.42);
 for(let i=1;i<=16;i++){
  const t=i/16,h=1-t, [x,y]=path.at(-1);
  let a=u*h*h*(1+2*t)-3*span*h*t,b=v*h*h*(1+2*t);
  const step=Math.hypot(x-a,y-b);
  if(step<.001)continue;
  const q=Math.min(1,(maxLength-length)/step);
  length+=step*q;
  path.push([lerp(x,a,q),lerp(y,b,q),length]);
  if(q<1)break
 }
 return path
}

// A tapering python: continuous belly, dorsal light and broken saddles.
// Build every marking in the local tangent frame; the left-facing snake
// has its belly underneath too.
function pythonBack(points,t,dir,royal){
 const p=flowingSpine(points,t,false);
 if(p.length<3)return;
 const len=p.at(-1)[2];
 const radius=d=>dir*(1+(10+2*clamp(d/20))*clamp((len-d)/85)**.67);
 const top=d=>-radius(d);
 const base=royal?'#ef9416':'#2c76c3',light=royal?'#fff37d':'#5ccdef';
 webBand(p,top,radius,base,ink,5);
 webBand(p,top,d=>-.65*radius(d),light);
 webBand(p,d=>.42*radius(d),radius,'#ffde81');
 webBand(p,d=>.42*radius(d),d=>.56*radius(d),'#582744');
 for(let j=6;j<p.length-5;j+=8){
  const [x,y,d,a]=p[j];
  let r=Math.abs(radius(d))/13;
  c.save();c.translate(x,y);c.rotate(a);c.scale(r,r*dir);
  enamel('M-9 -9L-4 -10L3 -10L8 -7L6 -5L5 1L0 4L-6 0L-6 -5Z',royal?'#204596':'#172e6b',ink,1.6);
  poly([-4,-7,0,-8,4,-6,2,-1,-2,-2],royal?'#74dafa':'#ffcf4b');
  line([-9,6,-7,11],'#ba6641',1.6);
  c.restore()
 }
}
function pythonFace(t,royal,bite,snap=0){
 const base=royal?'#ffc235':'#398ce4',light=royal?'#fff4a8':'#7dedff';
 c.translate(25+(snap?0:12*clamp(1-t/.055)),snap?0:-13*clamp(1-t/.06));
 // A curved, tapering section rests just above the fingers, then unfurls
 // into the belly band. No vertical rule between neck and head.
 const body=grad(0,-18,0,10,light,base,royal?'#ef8013':'#284690');
 const emerging=t<.047&&!snap;
 if(emerging){
  enamel('M-9 -9C-28 -10 -14 22 -41 12C-28 35 -8 20 -6 6Z',body,ink,4);
  enamel('M-38 15Q-19 26 -12 6L-8 12Q-20 34 -38 15','#ffe49c',null);
  poly([-21,3,-15,2,-12,7,-17,11,-22,9],ink);
  circle(-17,6,2.7,royal?cyan:gold);
  enamel('M-11 -12Q-2 -23 13 -15L28 -10Q37 -8 35 0L29 9L11 14Q-4 16 -13 12',body,ink,4)
 }else{
  enamel('M-30 -10Q-20 -9 -12 -12Q-1 -23 13 -15L28 -10Q37 -8 35 0L29 9L11 14Q-4 17 -15 13L-29 11',body,ink,4);
  enamel('M-32 -7L-11 -5L3 -11L19 -2L6 4L-12 3Z','#231936',null);
  enamel('M-35 5Q-21 6 -12 7L-9 13L-33 10','#ffde81',null)
 }
 enamel('M-15 7Q3 10 34 -1Q34 14 12 15Q0 16 -14 13','#ffe49c',ink,2.5);
 circle(26,-5,2.2,ink);
 circle(6,-6,8.5,ink);circle(6,-6,6,royal?'#62ffff':'#ffe155');
 enamel('M6 -12Q11 -6 6 0Q2 -6 6 -12Z',ink,null);
 circle(3,-9,1.8,snow);line([-9,-12,2,-15,11,-13],light,2.3);
 if(bite||snap>0){
  c.save();c.translate(0,3);c.scale(1,snap?1.3-1.17*clamp(snap/.065):1);c.translate(0,-3);
  enamel('M4 5L32 0L28 18L12 15Z','#a1254a',ink,2.5);
  shape([19,2,24,10,25,1],snow,ink,1.5);
  shape([27,1,31,9,32,0],snow,ink,1.5);c.restore()
 }
 if(snap)return;
 c.save();c.translate(29,bite?11:4);
 c.rotate(.22*sin(t*30));
 enamel('M0 -2Q12 -4 20 -1L31 -5L23 1L30 8L19 3Q11 0 0 2Z','#ff4055',ink,2.2);
 c.restore()
}
// Keep the catcher at the actual casting hand. The open jaw and try:
// countdown end with the counter window, even if a fallback is pending.
function pythonCatch(f,u,v){
 if(f.catchToken.caught)return;
 if(!f.except&&!shots.some(s=>s.actor===f.catchToken&&s.delay>0))return;
 if(f.except){
  c.save();c.translate(-105,-250);c.scale(f.dir,1);
  txt('try:',0,0,27,gold,'center',72,6,'mono');
  rect(-31,16,62,6,ink);rect(-30,17,60*clamp(f.except/.28),4,gold);
  c.restore()
 }
 if(!duckMode){
  c.save();c.translate(u,v);c.rotate(-.12*sin(19*f.except));
  pythonFace(0,false,f.except>0);c.restore()
 }
}
// Status, not a collision boundary: a little masonry crest off the rear hip.
function firewallBadge(remaining){
 c.save();c.translate(-109,-139);c.globalAlpha=clamp(remaining/.09);
 enamel('M-26 -23H26V-1Q26 18 0 31Q-26 18 -26 -1Z',cyan,ink,5);
 enamel('M-22 -19H22V-1Q22 15 0 26Q-22 15 -22 -1Z',ink,null);
 const brick=grad(0,-16,0,24,snow,cyan,'#3686d1');
 rect(-19,-16,17,9,brick);rect(2,-16,17,9,brick);
 rect(-19,-4,8,9,brick);rect(-8,-4,16,9,brick);rect(11,-4,8,9,brick);
 for(const d of [-1,1])poly([2*d,8,17*d,8,12*d,15,2*d,21],brick);
 c.restore()
}
function pythonEnding(t){
 c.save();c.translate(-124+8*sin(t*2),7);
 if(duckMode)duck(0,0,1);
 else{
  pythonBack([[0,0,0],[-183,0,183]],t*.37,1,false);
  pythonFace(t*.37,false,false)
 }
 c.restore()
}

// The Analytical Engine. A single cut-corner card design in art.js is used
// everywhere; the super adds braided thread, never a bigger rectangle.
function ruby(x,y,r){
 circle(x,y,r+1.8,ink);circle(x,y,r,gold);
 circle(x,y,r*.72,'#cf2454');circle(x-r*.21,y-r*.22,r*.28,snow)
}
function loom(t,shed=0){
 const q=clamp(t/.126),r=39*(1-(1-q)**2);
 if(r<12){card(0,0);return}
 c.rotate(5.5*t);
 c.save();c.globalAlpha*=1-shed;
 ring(0,0,r,ink,8);ring(0,0,r,'#d48431',5);ring(0,0,r-1,snow,2);
 for(let j=0;j<5;j++){
  c.rotate(TAU/5);cable([0,0,r,0],'#ffc058',3);
  c.save();c.rotate(PI/5);ruby(r,0,4.3);c.restore()
 }
 c.restore();
 circle(0,0,12,ink);
 for(let j=0;j<10;j++){c.rotate(PI/5);rect(-2,8,4,6,gold)}
 ruby(0,0,9);
 c.globalAlpha*=1-shed;
 for(let j=0;j<5;j++){c.rotate(TAU/5);card(r,0)}
}
function silk(points,t,superMove){
 if(points.length<2)return;
 // A silver shuttle laid over the red warp, picking out the loop's path.
 const weave=[];
 for(let d=0;d<=points.at(-1)[2];d+=4){
  const [x,y,a]=trailPoint(points,d);
  let h=(superMove?8:5)*sin(d*.11-t*19)*clamp(d/24);
  weave.push(x-h*sin(a),y+h*cos(a))
 }
 if(weave.length<4)return;
 packetRibbon(points,ink,6);packetRibbon(points,superMove?gold:'#fe4165',3);
 line(weave,ink,3.6);line(weave,superMove?'#ff8580':snow,2);
 if(superMove&&points.at(-1)[2]>36)ruby(...trailPoint(points,34).slice(0,2),4)
}
function pinnedSet(count){
 c.save();c.translate(61,-141);
 cable([-19,0,0,0,10,-11,25*(count-1)+10,-11],gold,3);
 ruby(-19,0,5);
 for(let j=0;j<count;j++){
  let x=9+25*j;
  c.save();c.translate(x,4);c.rotate(-.14+.09*j);card(0,0);ruby(0,-14,4);c.restore()
 }
 c.restore()
}
