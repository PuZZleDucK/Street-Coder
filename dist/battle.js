function ring(x,y,r,col,width=3){
 c.beginPath();c.arc(x,y,r,0,TAU);c.lineWidth=width;c.strokeStyle=col;c.stroke()
}
function shine(x,y,r,col){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');circle(x,y,r,g)
}
function drawFx(f){
 let {x,y,t,dur,col}=f,p=clamp(t/dur);
 c.save();c.translate(x,y);c.globalAlpha=clamp(1-p*p);
 if(f.type==='strike'){impactInk(f);c.restore();return}
 if(f.type==='pop'){
  // A short course of firewall bricks breaks apart at the blocked packet.
  for(let j=-1;j<=1;j++)for(let side of [-1,1]){
   c.save();c.translate(side*(10+29*p)+(j?4:-4),j*(13+27*p)+14*p*p);
   c.rotate(side*p*(1.2+j));
   rect(-10,-6,20,12,ink);rect(-8,-4,16,8,col);rect(-8,-4,16,2,snow);
   c.restore()
  }
 }
 if(f.type==='dust'){for(let j=-4;j<5;j++)circle(j*25*p,-24*p*(1+sin(j)),(1-p)*14,'#ffffff65')}
 if(f.type==='blink')pageSwap(p,col);
 c.restore()
}
// Reserve the clear gap between the HUD's two move lists. Feedback from a
// previous packet must not cover the response, corner buttons or a heat hint.
function notices(){
 let shown=new Set();
 for(let j=flashes.length-1;j>=0&&shown.size<3;j--){
  let f=flashes[j];if(f.type!=='word'||shown.has(f.word))continue;
  let y=170+shown.size*42,p=f.t/f.dur;
  c.save();c.globalAlpha=clamp((1-p)*4);
  txt(f.word,640,y+6*(1-p)**3,32,f.col,'center',348,7);
  c.restore();shown.add(f.word)
 }
}
// One foot steps in to meet the planted shoe. Move only the contact
// shadow, following the measured footprints of the actual victory cels.
function victoryShadow(i,key,t){
 const id=ids[i],clip=reels[id]?.meta.clips[key];
 const samples=clip&&joinBooks[id]?.poses[clip.to]?.support;
 if(!samples||t<=0)return 0;
 const u=clamp(t/clip.duration*samples.length-.5,0,samples.length-1);
 const j=Math.floor(u);
 return lerp(samples[j],samples[j+1]??samples[j],u-j)
}
function dancer(f){
 let {x,z,i,dir}=f,k=endTimer?clamp(endTimer/(f.floorAt||.62)):0,fall=f.pose==='F';
 // Airborne KOs accelerate into the same ground contact as the drawing.
 if(f.floorAt)z*=1-k*k;
 let y=599-z*(f.floorAt?1:1-k);
 if(fall)x=lerp(x,clamp(x,238,1042),k*(2-k));
 c.save();c.translate(x,599);c.scale(dir,1);
 let foot=f.pose==='V'&&!f.dummy?victoryShadow(i,f.victory,endTimer-(f.finishFrom==='N'?0:.18)):0;
 c.save();c.scale(1,.16);circle(foot,0,122-z*.14-Math.abs(foot)*.5,'#07051492');c.restore();
 if(f.floorAt&&endTimer>=f.floorAt&&endTimer<f.floorAt+.21){
  let t=(endTimer-f.floorAt)/.21;
  c.save();c.globalAlpha=(1-t)**2;
  for(let j=0;j<18;j++){
   let dx=(j%2?1:-1)*(60+j*5+t*(85+j*3));
   rect(dx,-4-t*(54+j*13%48)+64*t*t,5+j%3*6,3+j%4,j%3?color[i]:snow)
  }
  c.restore()
 }
 c.translate(0,y-599);
 let live=!f.dummy&&book(i)&&hasTake("deal")&&hasTake("idle")&&hasTake("return");
 if(fall&&!live&&!f.dummy){c.translate(140*k,-110*sin(k*PI)-30*k);c.rotate(-k*PI*.5)}
 if(f.dash>0){for(let j=0;j<12;j++)rect(-Math.sign(f.dashDir*dir)*155,-j*24,Math.sign(f.dashDir*dir)*150,4,color[i])}
 if(!endTimer&&f.flash>0)shine(0,-152,175,hot);
 let wrist=f.dummy?drawDummy(f):live?liveDraw(f):rig(i,f,clock);
 if(!endTimer&&f.flash>0){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.42;shine(0,-174,99,'#ff9c68');c.restore()}
 if(!endTimer&&f.marks&&heroes[1-f.p].i===0)pinnedSet(f.marks);
 if(!endTimer&&f.marks&&heroes[1-f.p].i===1){
  c.save();c.translate(105,-151);
  cable([-28,16,-18,3,-10,0,27*(f.marks-1),0],gold,3);
  for(let n=0;n<f.marks;n++)addressBit(27*n,0);
  c.restore()
 }
 const [u,v]=wrist;
 if(!endTimer&&f.shield)firewallBadge(f.shield);
 if(!endTimer&&!f.stun&&!f.dummy){
 if(i===3&&f.catchToken)pythonCatch(f,u,v);
 if(f.act&&!f.act.fired){
  c.save();c.globalAlpha=.42;shine(u,v,39,color[i]);c.restore()
 }
 readyProp(f,u,v)
 }
 c.restore();
 return [x+dir*u,y+v]
}
// Use the attacker's move-label slot, never a screen-sized dimmer. Mirror
// the portrait and sweep for player two, but keep the lettering upright.
function superBanner(x,y,scale=1,compact=false){
 const i=heroes[impact].i,col=color[i],side=impact?-1:1;
 const t=clamp(1-superCut/superBeat),fade=clamp(t*10)*clamp((1-t)*5);
 c.save();c.translate(x,y);c.scale(side*scale,scale);
 c.save();
 if(compact)c.scale(1,.55);
 c.globalAlpha=fade;
 poly([-195,-21,198,-26,174,21,-195,26],grad(-195,0,198,0,col+'70',ink+'99',ink+'70',col+'12'));
 if(compact)bars(-176,-16,64,34,col);
 else{
  c.save();
  path([-195,-21,-92,-23,-115,25,-195,26]);c.clip();
  c.globalAlpha=.72*fade;
  // Centre each fighter's eyes in the narrow, diagonal crop.
  faceAt(i,-204-8*t,[-50,-41,-56,-59,-64,-49][i],111,108,true,.85);
  c.restore()
 }
 line([-195,25,-115,24,-92,-22,188,-25],col,3);
 let u=-98+264*t;
 line([u,23-u*.013,u+32,23-(u+32)*.013],snow,3);
 c.restore();c.scale(side,1);
 c.globalAlpha=.7+.26*fade;
 txt(kits[i][4].toUpperCase(),side*38,1,28,gold,'center',277,5);
 c.restore()
}
function hud(){
 const height=Math.max(heroes[0].z,heroes[1].z);
 // A jump or a high projectile can reach the move label. Use the name
 // strip instead for this beat, leaving the action and both bars clear.
 const compact=superCut>0&&(height>60||shots.some(s=>s.z+s.rad>370));
 for(let f of heroes){
 let {p,i,hp,meter}=f;
 c.save();if(p){c.translate(1280,0);c.scale(-1,1)}
 poly([16,23,591,23,569,82,87,82,64,110,15,110],ink);
 rect(91,32,492,39,'#451535');
 rect(91,32,f.bar*4.92,39,hot);
 const red=lowHealth(hp);
 rect(91,32,hp*4.92,39,grad(0,32,0,71,snow,red?hot:gold,red?'#a7114d':'#ff8828'));
 for(let j=1;j<10;j++)rect(91+49.2*j,32,2,38,'#340c2266');
 rect(20,26,77,78,color[i]);faceAt(i,20,26,77,78,true);
 for(let j=0;j<2;j++){circle(545-j*26,102,11,ink);circle(545-j*26,102,7,rounds[p]>j?gold:'#5a426c')}
 poly([116,115,367,115,354,136,103,136],ink);
 let u=meter*2.38;poly([117,119,117+u,119,109+u,132,109,132],meter>=100?sin(time*19)>0?gold:snow:cyan);
 if(f.heat>10){rect(107,138,238,5,ink);rect(107,138,Math.min(238,(f.cooling||f.heat/100)*238),5,f.heat>=67?hot:gold)}
 c.restore();
 const casting=superCut>0&&impact===p;
 if(casting&&compact)superBanner(p?W-295:295,97,.93,true);
 else txt(ids[i].toUpperCase(),p?1170:110,96,30,snow,p?'right':'left',277,6);
 if(meter>=100)txt('MAX',p?896:384,126,19,gold,'center',85,4);
 if(casting&&!compact)superBanner(p?W-250:250,174);
 else if(!casting&&f.label>0&&!endTimer&&height<80)txt(f.action,p?1195:81,175,28,color[i],p?'right':'left',354,7);
 if(f.combo>1&&f.since<.81&&!endTimer&&height<80){txt(f.combo+' HIT',p?1142:138,229,46,gold,'center',231,9)}
 }
 poly([578,16,702,16,688,99,592,99],ink);
 txt(practice?'∞':String(Math.ceil(timer)).padStart(2,'0'),640,57,64,timer<10?hot:snow,'center',99);
 txt(practice?'PRACTICE':pad(score),640,118,21,gold,'center',180,5,'mono')
}
function battlefield(){
 let [a,b]=heroes;
 c.save();if(shock)c.translate(sin(time*670)*shock,cos(time*410)*shock*.52);
 stage(c,enemy,time,(a.x+b.x-1280)/1150);
 rect(0,0,W,720,grad(0,0,0,720,'#0a062c98','#0a082502','#0c081558'));
 if(freeze>.08)rect(0,0,W,H,'#f157293a');
 rain();
 // Follow high jumps without letting a meter hide the airborne character.
 let zoom=1-.145*clamp((Math.max(a.z,b.z)-60)/105)*(1-clamp(endTimer/.5));
 if(b.dummy)zoom=.95-.24*clamp(Math.max(a.z,b.z)/165)*(1-clamp(endTimer/.45));
 c.save();c.translate(640,599);c.scale(zoom,zoom);c.translate(-640,-599);
 const palmB=dancer(b),palmA=dancer(a);
 for(let f of flashes){
  if(f.type!=='word')drawFx(f);
  if(f.contact)contactTrail(f,f.contact.f.p?palmB:palmA)
 }
 for(let s of shots)projectile(s,s.f.p?palmB:palmA);
 c.restore();
 c.restore();
 if(!b.dummy){hud();notices();lesson()}
 if(practice&&!b.dummy){
  txt('ENTER   /   CPU: '+['IDLE','GUARD','SPARRING'][ai.drill||0],640,654,22,gold,'center',500,7,'mono');
  target(390,620,500,75,()=>fightPress('go'))
 }
 if(bell>0){let prompt=bell>fightBanner?'ROUND '+round:'FIGHT!';txt(prompt,640,336,bell>fightBanner?95:143,gold,'center',790,19)}
 if(endTimer>.74){
  // Leave the winner space to spread both arms, even on a mid-stage timeout.
  const x=(win?a:b).x,room=Math.min(686,Math.max(x,W-x)-190);
  txt(timer?'K.O.':'TIME!',x>W/2?room/2:W-room/2,297,145,gold,'center',Math.min(535,room-60),18)
 }
}
