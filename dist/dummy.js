'use strict';
// Move lab equipment. Draw in the dancer's local frame: +x to opponent,
// floor at zero. The two optical terminals pivot independently of the arms.
var drawDummy=(()=>{
 const k='#110f26',navy='#25234a',rim='#6974a0',steel='#9abad2',ice='#d1ffff',
       red='#ac3626',rust='#db5420',amber='#ff9823',sun='#ffca28',pale='#fff188',
       white='#fffbd7',led='#4dffff',fault='#ff525c';
 const curves=new Map(),track=new WeakMap();
 function panel(d,fill,width=2.6,edge=k){
  let p=curves.get(d);
  if(!p){p=new Path2D(d);curves.set(d,p)}
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(width){c.lineWidth=width;c.strokeStyle=edge;c.stroke(p)}
 }
 function plate(coords,col,w=2.6,edge=k){
  path(coords);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=w;c.strokeStyle=edge;c.stroke()
 }
 function place(x,y,a=0){c.save();c.translate(x,y);if(a)c.rotate(a)}
 function point([x,y],a,u,v){return [x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)]}
 function enamel(l,r,far){
  return far?grad(l,0,r,0,'#6e2531',red,rust,amber,sun):grad(l,0,r,0,red,rust,amber,sun,pale)
 }
 function link([x,y],[X,Y],h){
  place(x,y,Math.atan2(x-X,Y-y));c.scale(1,Math.hypot(X-x,Y-y)/h)
 }
 function bolt(x,y,r=2.7){
  circle(x,y,r,k);circle(x,y-.4,r*.65,rim);circle(x-.42*r,y-.44*r,.32*r,white)
 }
 function disk(x,y,r){
  circle(x,y,r,k);circle(x,y,r-2.3,navy);
  panelArc(x,y,r-3,-2.9,-.4,rim,1.8);
  circle(x,y,r*.53,k);circle(x,y,r*.34,steel);circle(x,y,r*.21,navy)
 }
 function panelArc(x,y,r,a,b,color,w){
  c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=w;c.strokeStyle=color;c.stroke()
 }
 function target(x,y,r){
  place(x,y);c.scale(r/12,r/12);
  circle(0,0,14,k);circle(0,0,12,sun);
  panel('M0 0V-12A12 12 0 0 1 12 0ZM0 0V12A12 12 0 0 1 -12 0Z',k,0);
  ring(0,0,12,pale,1.1);c.restore()
 }
 function helmet(t,state,light){
  // Ceramic shell, chin vent, glass with a reflected strip light.
  panel('M-34 6Q-39-25 -19-32Q-7-37 17-33Q36-30 37-13L35 11L28 24L13 30L-14 27L-30 18Z',
    grad(-17,-29,2,28,pale,sun,amber,rust,red),3.5);
  panel('M-32-6L-27-19Q-21-31 -3-31L19-29L27-24L4-26L-16-20Z',white,0);
  poly([-14,-15,-6,-29,9,-30,2,-24,-1,-16],sun);
  panel('M-29-18Q-20-29-8-30L3-31L-7-23L-12-17L-17-17L-13-24Z',amber,0);
  line([-7,-17,-2,-25,6,-29],red,1.5);
  line([9,-28,3,-24,-1,-17],k,2);
  panel('M-8 9L30 11L27 21L18 27L4 26L-5 21Z',amber,1.8);
  line([1,17,5,22,21,22,25,18],pale,2);
  for(let i=0;i<3;i++)line([7+5*i,17,9+5*i,20],k,2.4);
  panel('M-22-11Q-17-18 12-19L32-18Q42-16 39-1L35 11L28 15L1 15Q-17 12-21 6Z',k,2);
  panel('M-17-10Q-11-16 29-16L35-14L37-8L34 7L29 11L2 11L-12 6Z',
   grad(0,-16,0,12,'#314869','#090f26','#092034'),0);
  panel('M-17-9Q-10-15 10-15L0-6L-15-3ZM16-15H22L15-9H10Z','#b3f4ff40',0);
  line([-11,-13,1,-15,22,-16,32,-16],steel,1.4);
  line([32,11,27,13,8,13],rim,1.2);
  for(let x of [5,26]){
   place(x,-2);if(x===26)c.scale(-.86,1);
   let col=state==='hit'||state==='out'?fault:light;
   shine(0,1,14,col); // soft halo under the LED matrix
   if(state==='out'||state==='hit'){
    line([-4,-4,4,5],col,3.5);line([-4,5,4,-4],col,3.5)
   }else if(state==='win'){
    line([-5,3,0,-3,5,3],col,3.5)
   }else if(state==='guard'||state==='send'){
    poly([-6,-4,6,-1,6,3,-1,5,-5,3],col);rect(-3,-1,6,2,ice)
   }else if((t+.2)%3.4<.093)rect(-4,0,9,3,col);
   else{
    rect(-4,-4,9,10,col);rect(-2,-6,5,14,col);
    rect(-2,-4,5,9,ice);rect(-4,4,9,1,'#11b4ca')
   }
   c.restore()
  }
  disk(-23,2,15);target(-23,2,10);
  line([-36,0,-34,-6,-31,-9],white,2);
  line([-24,19,-17,23,-9,24],amber,2.2);
  bolt(-9,17,2.3)
 }
 function core(t,root,tilt,dir,light,state){
  place(...root,tilt);
  // Expansion bellows and split hip casting.
  plate([-28,-59,23,-62,28,-16,16,3,-26,1],navy,4);
  for(let i=0;i<3;i++){
   let y=-41+i*10;
   line([-24,y,4,y+4,24,y],k,5);
   line([-17,y+2,2,y+5,21,y+1],rim,2);
   rect(-13,y-3,10,3,steel)
  }
  plate([-33,-17,-10,-18,1,-14,24,-17,34,-7,27,9,14,19,-11,16,-34,3],navy,3);
  poly([-28,-14,-9,-15,0,-11,23,-15,28,-10,1,-5,-15,-9],rim);
  plate([-6,-13,24,-16,27,-8,15,9,3,10,-9,-5],amber);
  poly([-4,-10,21,-13,19,-9,0,-5],pale);
  line([0,-3,16,-5],red,2);
  // Collar and crash plate.
  panel('M-43-82L-34-101L-16-110L21-108L41-98L49-75L39-57L26-48L-11-43L-32-51Z',
    grad(-15,-101,7,-44,pale,sun,amber,rust,red),3.5);
  poly([-41,-83,-30,-100,-8,-107,14,-100,-15,-86,-17,-66,-32,-59],rust);
  poly([-34,-86,-16,-93,-4,-82,-10,-53,-16,-51,-29,-57],red);
  poly([-12,-84,-4,-95,15,-100,36,-96,43,-86,17,-90],pale);
  line([-13,-86,-4,-96,12,-101,35,-98],white,2.5);
  line([43,-90,46,-77,39,-61,32,-55],pale,2.4);
  plate([-6,-80,34,-84,39,-77,34,-59,24,-54,1,-52,-6,-62],k,3,red);
  line([-5,-80,34,-84,39,-77],pale,1.8);
  line([-4,-61,2,-54,25,-56,32,-61],rim,2);
  place(15,-68,-.084);c.scale(dir,1);
  if(state==='win')line([-8,0,-3,5,8,-6],led,4);
  else{
   line([-10,-5,-3,0,-10,5],light,3.6);
   if(state==='out'||state==='hit'){
    line([3,-4,11,4],fault,3);line([3,4,11,-4],fault,3)
   }else if(t%.76<.52||state==='send')rect(1,3,11,3,light)
  }
  c.restore();
  bolt(38,-89);bolt(-6,-90);bolt(-13,-54);
  c.restore()
 }
 function leg(hip,knee,foot,angle,far){
  link(hip,knee,65);
  plate([-17,0,16,0,12,68,-11,68],navy,3);
  rect(-6,35,12,25,rim);rect(0,40,5,22,steel);
  panel('M-16 4L10 0L18 13L14 42L8 47L-15 43L-19 17Z',
   enamel(-17,17,far));
  poly([-14,8,4,7,-5,16,-8,37,-14,39],far?rust:amber);
  line([13,13,11,35],white,2);
  for(let j=0;j<3;j++)poly([-14+j*7,39,-10+j*7,39,-5+j*7,32,-9+j*7,32],k);
  c.restore();disk(...hip,15);
  link(knee,foot,68);
  plate([-13,3,12,3,9,72,-10,72],navy,3);
  rect(-4,17,9,48,steel);rect(-1,17,3,48,ice);
  for(let i=0;i<3;i++)rect(-8,46+i*6,17,3,k);
  panel('M-15 8L1 2L16 9L18 28L12 52L-4 56L-13 49L-17 21Z',
    enamel(-14,18,far),3);
  poly([-12,11,-4,16,-2,50,-10,46],far?rust:amber);
  line([5,17,6,45,12,43],red,1.7);
  line([14,17,15,27,11,39],white,2.3);
  bolt(-6,44);
  c.restore();
  disk(...knee,17);
  place(...knee);
  plate([-9,-8,5,-14,17,-7,17,5,7,12,-8,8],far?amber:sun,2);
  poly([-7,1,5,5,15,2,14,5,6,10,-6,7],rust);
  line([-5,-8,5,-12,13,-8],white,1.8);bolt(2,-2,4);
  c.restore();
  place(...foot,angle);
  // Weighted rubber feet: two different toe angles, flat tread on contact.
  if(!far)c.scale(-.9,1);
  plate([-17,-5,-8,-11,12,-10,21,0,32,3,37,10,35,18,-15,18,-18,12],navy,3);
  plate([-15,-5,-7,-10,10,-9,21,-1,31,3,34,10,5,11,-14,8],
   grad(0,-12,0,12,pale,sun,amber,rust),2);
  line([4,-7,15,-3,19,1,29,4],white,2);
  line([6,-5,11,3,5,10],red,2);
  line([-13,10,5,13,33,12],rim,1.5);
  for(let i=0;i<5;i++)rect(-11+i*9,14,4,5,k);
  disk(-5,0,9);c.restore()
 }
 function arm(shoulder,elbow,wrist,far,light,guard){
  link(shoulder,elbow,64);
  plate([-12,-6,13,-3,11,67,-12,68],navy,3);
  rect(-6,22,12,32,rim);rect(0,28,5,26,steel);
  for(let j=0;j<3;j++)rect(-10,27+7*j,20,3,k);
  c.restore();
  link(elbow,wrist,61);
  plate([-10,0,11,0,10,61,-11,61],steel,3);
  panel('M-13 5L9 5L16 13L15 39L10 48L-10 48L-17 37L-17 15Z',
   enamel(-16,17,far),3);
  line([-12,15,-12,33,-6,39],far?rust:amber,3);
  line([11,17,11,36],white,2);
  plate([-8,16,3,16,3,35,-8,35],k,1.5);
  for(let j=0;j<3;j++)rect(-6,18+6*j,7,3,guard||!j?light:rim);
  rect(-10,45,21,4,k);
  c.restore();
  disk(...elbow,14);
  place(...shoulder);
  panel('M-24 5Q-24-17 -11-22Q7-28 18-15L23 2L14 19L-7 23L-22 15Z',
   grad(-7,-22,9,21,pale,sun,amber,rust,red),3);
  panel('M-20-3Q-15-23 5-20L11-17Q-5-18-20-3Z',white,0);
  line([-20,10,-13,16,-5,17],amber,2);
  target(-2,-1,12);bolt(15,4,2.2);
  c.restore()
 }
 function terminal(p,a,light,send){
  place(...p,a);
  // Two jaws around a luminous data port, not a closed hand.
  disk(-3,0,14);
  for(let s of [1,-1]){
   c.save();c.scale(1,s);c.rotate(send*.16);
   plate([-9,9,0,3,13,8,17,4,21,6,17,15,7,17,-5,16],amber,2.4);
   poly([-5,10,0,6,10,10,7,13,-4,13],pale);c.restore()
  }
  plate([0,-6,11,-6,14,0,11,6,0,6],light,2);
  shine(12,0,13+send*9,light);rect(9,-3,5,6,ice);
  c.restore()
 }
 function draw(f){
  let t=clock+endTimer,down=f.pose==='F',won=f.pose==='V',finish=down||won,
   contact=f.floorAt||.62,u=down?clamp(endTimer/contact):0,after=endTimer-contact,
   jump=clamp(f.z/119)*(1-u),rise=clamp(f.vel/1000,-1,1);
  // Visual-only suspension; keep gameplay and collision state untouched.
  let m=track.get(f);
  if(!m||clock<m.clock){m={land:-1};track.set(f,m)}
  if(!f.z&&m.air)m.land=clock;
  m.air=f.z>0;m.clock=clock;
  const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
  // Lift the optic before the quick cast. Brackets mark the real packet
  // origin, never a guess about the player's position.
  const low=f.packet==='low',high=f.packet==='high',burst=f.packet==='burst',
   lane=low?-25:high?-270:-138,
   lead=f.packetAt!=null ? .29 : 0,until=f.packetAt-clock,a=f.act;
  if(a?.fired&&burst)m.burstAt=clock-a.age+a.wind;
  const age=burst&&m.burstAt!=null?clock-m.burstAt:a?.fired?a.age-a.wind:-1,
   hold=burst?.56:.07,
   charge=finish||f.stun?0:age>=0?1:a?smooth((a.age+lead)/Math.max(a.wind+lead,.001)):
    until>=0?smooth((lead-until)/(lead+law.C.quick[0])):0,
   send=charge*(1-smooth((age-hold)/.19)),
   recoil=age<0?0:sin(PI*clamp((burst&&age<.675?age%.135:age)/.13))*send;
  let land=sin(PI*clamp((clock-m.land)/.19))*(finish?0:1),
   guard=finish||f.stun?0:f.guard?smooth((clock-(f.guardOn??clock-.1)+.01)/.09):1-smooth((clock-(f.guardOff??-1))/.11),
   block=guard*(1-clamp((clock-(f.lastAbsorb??-1))/.17))**2,
   hit=down?1-smooth(u/.65):f.stun?clamp(f.stun/.13)*(.68+.32*sin(clamp((clock-(f.lastImpact??clock))/.13)*PI)):0,
   walk=finish?0:f.walkMix||0,step=f.stride||0,dash=f.dash?1:0,
   win=won?smooth(endTimer/.43):0,bob=sin(t*5.5);
  const mix=([x,y],[X,Y],v)=>[lerp(x,X,v),lerp(y,Y,v)];
  const bounce=down?sin(PI*clamp(after/.14)):0,splay=sin(PI*u),
   flop=smooth(u),fall=u**1.42,
   sway=2.6*sin(t*5.5-.6)-7*guard-12*block-11*hit+5*send-6*recoil,
   lift=bob*3.4+guard*19+land*24+hit*6+dash*14-6*win+walk*5*cos(2*step)+send*(low?29:high?-5:4),
   root=[lerp(sway,-9,flop)-19*splay,lerp(-139+lift,-47,u*u)-30*splay-7*bounce],
   tilt=lerp(.033+.016*bob+.08*guard-.15*block-.29*hit+.14*land+.23*dash+(low?.14:high?-.07:.045)*send-.06*recoil-.09*win,-PI/2,fall)+.04*bounce,
   state=down?'out':won?'win':hit?'hit':guard>.2?'guard':send>.2?'send':'idle',
   light=down||hit?fault:send>.2?'#fff87b':guard>.2?'#9cffff':led,
   neck=point(root,tilt,5-15*flop,-107),
   head=point(root,tilt,8-18*flop,-141+guard*5+land*6+sin(t*5.5-.55)*1.8*(1-flop)),
   shoulder1=point(root,tilt,33-15*flop,-82),
   shoulder2=point(root,tilt,-39+20*flop,-80);
  c.save();c.lineJoin='round';c.lineCap='round';

  // Triangular ground stroke: the planted foot travels opposite the chassis.
  for(let j of [1,-1]){
   let far=j===1,phase=step+(far?0:PI),
    stride=walk*56.25*Math.asin(sin(phase))*2/PI,
    up=walk*27*Math.max(0,cos(phase))**2,
    hip=point(root,tilt,j*19,-1),
    foot=[j*(69+guard*4)+stride,-19-up],
    knee=[j*(far?67:45)+land*15+guard*8+stride*.62+up*.48+sway*.4,-80+lift*.54-up*.63];
   foot=mix(foot,far?[30+26*rise,-88+12*rise]:[-86-10*rise,-46+15*rise],jump);
   knee=mix(knee,far?[64,-160+15*rise]:[-28,-98+12*rise],jump);
   foot=mix(foot,far?[131,-24]:[106,-24],smooth((u-(far?.1:.19))/(far?.9:.81)));
   knee=mix(knee,far?[66,-74]:[46,-26],flop);
   foot[1]-=(far?35:24)*splay+(far?14:6)*bounce;
   knee[0]+=(far?-14:54*(1-flop))*splay;
   knee[1]-=(far?29:53)*splay+4*bounce;
   let angle=jump*(far?.43:-.71)+up*.01*j-flop*(far?1.24:-1.12)-splay*(far?.27:-.14);
   leg(hip,knee,foot,angle,far)
  }
  let farElbow=[54+sway+walk*13*sin(step),-160+lift+sin(t*5.5-.8)*3],
   port=[95+sway+walk*16*sin(step),-201+lift+4*sin(t*5.5-1)],
   nearElbow=[-82+sway-walk*15*sin(step),-168+lift+3*sin(t*5.5-.35)],
   jack=[-41+sway-walk*20*sin(step),-135+lift+4*sin(t*5.5-.3)];
  farElbow=mix(farElbow,[62,-177+lift],jump);port=mix(port,[94,-235+rise*24],jump);
  nearElbow=mix(nearElbow,[-94,-192+lift],jump);jack=mix(jack,[-132,-150-28*rise],jump);
  farElbow=mix(farElbow,[73-13*block,-161],guard);port=mix(port,[68-17*block,-227],guard);
  nearElbow=mix(nearElbow,[-9-12*block,-151],guard);jack=mix(jack,[24-19*block,-211+8*block],guard);
  farElbow=mix(farElbow,low?[94,-154]:high?[87,-179]:[99,-206],send);
  port=mix(port,low?[98,-98]:high?[84,-238]:[78,-154],send);
  // Swing wide while changing direction, clear of the elbow hinge.
  if(!high){let arc=sin(PI*send);port[0]+=21*arc;farElbow[0]-=13*arc}
  port[0]-=recoil*6;port[1]+=recoil*(low?-7:high?6:0);
  nearElbow=mix(nearElbow,[-59,-154+lift],send);jack=mix(jack,[2,-166+lift],send);
  farElbow=mix(farElbow,[57,-188],hit);port=mix(port,[104,-150],hit);
  nearElbow=mix(nearElbow,[-111,-166],hit);jack=mix(jack,[-139,-121],hit);
  farElbow=mix(farElbow,[78,-258],win);port=mix(port,[83,-311+bob*6],win);
  nearElbow=mix(nearElbow,[-89,-260],win);jack=mix(jack,[-101,-314-bob*6],win);
  nearElbow[0]-=29*sin(PI*win);jack[0]+=5*sin(PI*win);
  let farAngle=lerp(-.64-.45*jump-.9*guard+.94*hit-.68*win,Math.atan2(lane-port[1],106-port[0]),send),
   nearAngle=lerp(-.56-.72*guard+2.61*jump+3.15*hit-1.25*win,-.14,send);
  if(down){
   // Head leads, wrists trail. Rotate around the pins instead of letting
   // the articulated links collapse as they sweep through the torso.
   const lag=smooth((u-.12)/.88);
   farElbow=point(shoulder1,.57-1.05*flop-.47*splay,64,0);
   port=point(farElbow,.61-.59*lag-.84*splay-.18*bounce,60,0);
   nearElbow=point(shoulder2,2.40-2.24*flop,63,0);
   jack=point(nearElbow,2.03-2.05*lag-.24*bounce,60,0);
   farAngle=.3*(1-flop)-1.13*splay;nearAngle=2.46*(1-flop)
  }
  arm(shoulder1,farElbow,port,true,light,guard);terminal(port,farAngle,light,send);
  link(neck,head,34);
  rect(-14,-8,29,43,k);rect(-10,-8,21,41,rim);rect(2,-8,7,41,steel);
  for(let j=0;j<4;j++)rect(-13,j*7,26,3,navy);
  c.restore();
  core(t,root,tilt,f.dir||1,light,state);
  place(...head,tilt+(.03*bob+.08*guard-.15*hit-.14*win)*(1-flop)-.16*splay+(low?.22:high?-.17:.06)*send);
  helmet(t,state,light);c.restore();
  arm(shoulder2,nearElbow,jack,false,light,guard);terminal(jack,nearAngle,light,0);
  let out=point(port,farAngle,14,0);
  if(send>0){
   place(106,lane);
   let pulse=1+sin(32*t)*.11;
   c.globalAlpha*=send;
   if(age<0){
    for(let j=0;j<4;j++){
     let d=(j/4+t*3)%1;
     rect((out[0]-106)*d-1,(out[1]-lane)*d-1,3,3,pale)
    }
   }
   shine(0,0,39*pulse,amber);
   for(let s of [1,-1]){
    let u=14*s*pulse;
    line([u-s*6,-12,u,-12,u,12,u-s*6,12],white,3)
   }
   rect(-5,-5,10,10,white);c.restore()
  }
  if(win>.72){
   for(let p of [port,jack])for(let j=0;j<3;j++){
    let k=t*5+j*TAU/3,s=cos(k)*2+4;
    place(p[0]+sin(k)*35,p[1]+cos(k)*23-13);
    poly([0,-s*1.6,2,-2,s,0,2,2,0,s*1.6,-2,2,-s,0,-2,-2],white);c.restore()
   }
  }
  c.restore();return out
 }
 draw.face=(x,y,w,h,flip=false)=>{
  c.save();region(x,y,w,h);
  rect(x,y,w,h,grad(x,y,x,y+h,navy,rim));
  c.translate(x+w*.5,y+h*.52);c.scale((flip?-1:1)*w/75,h/75);
  c.lineJoin='round';c.lineCap='round';c.rotate(-.065);helmet(0,'idle',led);c.restore()
 };
 return draw
})();
