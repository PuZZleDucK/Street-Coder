// An arcade backglass and a separate control deck on tall screens.
function menuTopOnTrim(){
 let [,sy,,oy]=layout();return oy/sy>=260
}
function cabinetTrim(sx,sy,ox,oy,rail=0){
 if(!ox&&!oy)return;
 let dy=oy/sy,dx=ox/sx;
 c.save();c.translate(640,360);let k=Math.max(sw/sx/1280,sh/sy/720);c.scale(k,k);c.translate(-640,-360);
 stage(c,mode==='fight'?enemy:1,time,0);rect(0,0,1280,720,'#0c0523cc');stripes();c.restore();
 if(dx>0){for(let x of [0,1280]){rect(x-6,0,12,720,ink);rect(x-1,0,2,720,hot)}return}
 for(let y of [-10,720])rect(0,y,W,10,grad(0,0,W,0,cyan,ink,hot));
 if(dy<145)return;
 let h=Math.min(1,dy/620),cy=720+dy*.5;
 // Reserve the top edge for the enlarged utilities, never shrink the thumb deck.
 dy-=rail;
 if(mode==='lab')return labTrim(dy,cy,h);
 if(mode==='fight')return fightTrim(dy,cy,h);
 if(mode==='showcase')artTrim(dy,cy,h);
 else if(mode==='versus'&&!practice){
  let u=Math.min(1,dy/415);
  trimLogo(dy,377*u);
  txt(circuit.stops[level?tour[level-1]:selected][5]+'   ›   '+circuit.stops[enemy][5],640,-308*u,68*u,gold,'center',1144,6);
  for(let i=0;i<tour.length;i++){
   let x=640+(i-2)*229,y=-146*u;
   if(i!==4)line([x,y,x+229,y],i<level?gold:'#595471',10);
   c.save();c.translate(x,y);c.scale(u,u);
   circle(0,0,104,i===level?gold:ink);circle(0,0,93,color[tour[i]]);
   c.beginPath();c.arc(0,0,93,0,TAU);c.clip();faceAt(tour[i],-92,-92,184,184,false,1.07);
   if(i!==level)rect(-100,-100,200,200,ink+'9d');
   if(i<level)line([-59,0,-15,40,61,-46],cyan,19);
   c.restore()
  }
  txt(names[enemy].toUpperCase(),640,cy-217*h,61*h,color[enemy],'center',1088,6)
 }
 else if(mode==='select'||mode==='pause'&&paused==='fight')playerTrim(dy,cy,h);
 else if(mode!=='menu'&&mode!=='intro')trimLogo(dy);
 else if(mode==='menu'&&menuTopOnTrim()){
  let scale=Math.min(3.25,(dy-46)/160);
  menuTopThree(640-150*scale,-dy*.5-80*scale,scale)
 }else {bars(135,-dy*.54,1010,40,hot);circle(640,-dy*.5,100,ink);txt('</>',640,-dy*.49,65,gold)}

 let game=mode==='bonus',menu=mode==='menu'||mode==='pause',enter=mode==='select'?'FIGHT':mode==='pause'?'RESUME':mode==='intro'?'SKIP':'START';
 let opts;
 if(game)opts=level===3?[['k','↺'],['j','↻'],['pause','II']]:[['j','J'],['k','K'],['l','L']];
 else if(mode==='showcase')opts=[['left','‹'],['go',plate===3?'ART':'NEXT'],['right','›']];
 else if(menu)opts=[['up','↑'],['go',mode==='pause'&&pausePos?'EXIT':enter],['down','↓']];
 else if(mode==='select')opts=[['left','‹'],['go',practice?'LESSONS':enter],['right','›']];
 else if(mode==='versus')opts=[['back','BACK'],['go',!practice&&age<circuit.travelTime?'SKIP':'FIGHT'],['mute',muted?'SOUND':'MUTE']];
 else if(mode==='intro')opts=[['mute',introSound&&!muted?'MUTE':'SOUND'],['go',enter],['go','»']];
 else opts=[['back',mode==='lose'&&scoreRank()?'SCORE':'EXIT'],['go',mode==='lose'?'RETRY':mode==='ending'?scoreRank()?'SCORE':'MENU':'NEXT'],['mute',muted?'SOUND':'MUTE']];
 opts.forEach(([key,title],j)=>{
  let x=640+(j-1)*354,r=119*h;
  circle(x,cy+12,r,ink);circle(x,cy,r,j===1?gold:hot);ring(x,cy,r-8,snow,3);
  txt(title,x,cy,(title.length===1&&mode!=='menu'&&mode!=='intro'?104:67)*h,ink,'center',174*h);
  target(x-r,cy-r,2*r,2*r,()=>onKey(key))
 });
 if(mode==='bonus'){
  txt(level===3?'Tap a joint to turn it':'Squash bugs. Spare the ducks!',640,cy-217*h,53*Math.sqrt(h),snow,'center',1110,6);
  if(level!==3)trimButton(640,cy+213*h,330,130*h,'PAUSE',()=>onKey('pause'))
 }else if(dy>330&&!['showcase','select','pause'].includes(mode))txt('●  ●  ●',640,cy+210*h,31,cyan)
}
function trimLogo(d,reserve=0){
 let room=d-reserve;
 if(room>125)logo(640,-d+room*.5,Math.min(1.15,room/405))
}
function trimButton(x,y,w,h,label,fn,active=false){
 let u=w*.5-12,v=h*.42,t=h*.13,col=active?gold:cyan;
 poly([x-u+t,y-v,x+u+t,y-v,x+u-t,y+v,x-u-t,y+v],active?gold:'#221b49');
 line([x-u-t,y+v,x+u-t,y+v],col,5);
 txt(label,x,y,Math.min(50,h*.55),active?ink:snow,'center',w-68);
 target(x-w*.5,y-h*.5,w,h,fn)
}
function fightTrim(d,cy,h){
 // Keep the full cue immediately above the action, clear of both thumbs.
 let t=tutor,u=Math.min(1,d/300);
 drawButtons();
 if(coaching()){
  trimLogo(d,290*u);
  let col=teachOk?cyan:gold,y=-273*u;
  rect(0,y,W,251*u,ink+'d8');
  for(let i=0;i<lessons.length;i++)rect(72+137*i,y+14*u,124,10*u,i<=t?col:'#484366');
  let z=y+97*u;
  poly([85,z-46*u,385,z-46*u,353,z+46*u,53,z+46*u],col);
  txt(lessons[t][0],218,z,62*u,ink,'center',261,0,'mono');
  txt(teachOk&&t!==5?'NICE!':lessons[t][1].toUpperCase(),433,z,73*u,col,'left',431);
  if(bell<=0)trimButton(1080,z-15*u,287,137*u,'SKIP ›',()=>onKey('go'));
  txt(lessonHint(t),640,y+201*u,53*u,snow,'center',1157);
  let focus=[['left','right'],['j'],['j','k'],['down'],teachOk||leapCue()?['up']:[],['l']][t];
  for(let [k,,x,y] of buttons())if(focus.includes(k))ring(x,y,buttonRadius()-6,col,8+2.5*sin(time*8))
 }else{
  let elapsed=clock-liveAt;
  if(practice){
   trimLogo(d,180*u);
   trimButton(640,-99*u,637,134*u,'CPU: '+['IDLE','GUARD','SPARRING'][ai.drill||0]+'  ›',()=>onKey('go'))
  }else if(elapsed<4.5){
   trimLogo(d,151*u);
   txt(elapsed<2.2?'MAX   •   Chain J → K → L':'HEAT   •   Guard or move to cool',640,-81*u,56*u,elapsed<2.2?gold:cyan,'center',1140,6)
  }else trimLogo(d);
  if(d>=260)txt('•  '+ids[selected].toUpperCase()+'  •',672,cy-226*h,44*Math.sqrt(h),gold,'center',427)
 }
 // A shallow rail has no clearance below K/L. Use the centre gap instead.
 if(d<260)trimButton(612,cy,118,93,'II',()=>onKey('pause'));
 else trimButton(1091,cy+218*h,310,150*h,'PAUSE',()=>onKey('pause'))
}
function playerTrim(d,cy,h){
 let select=mode==='select',k=kits[selected],u=Math.min(1,d/336);
 trimLogo(d,318*u);
 trimButton(196,-232*u,291,138*u,select?'‹ BACK':muted?'SOUND':'MUTE',()=>onKey(select?'back':'mute'));
 txt(names[selected].toUpperCase(),380,-232*u,59*u,color[selected],'left',850,6);
 k[5].split(/ (?=K )/).forEach((s,i)=>txt(s,640,(-131+65*i)*u,50*u,snow,'center',1160,5));
 if(select){
  txt(k[0]+'   •   '+k[1].toUpperCase(),640,cy-216*h,48*Math.sqrt(h),gold,'center',1110,5);
  if(practice)trimButton(640,cy+216*h,605,134*h,touch?'FREE SPAR':'K   FREE SPAR',()=>onKey('k'));
  else txt('L   •   '+k[4].toUpperCase(),640,cy+216*h,46*Math.sqrt(h),cyan,'center',1090,5)
 }else{
  txt('At MAX, chain J → K → L',640,cy-216*h,53*Math.sqrt(h),gold,'center',1090,5);
  txt('Guard or move to cool',640,cy+216*h,49*Math.sqrt(h),cyan,'center',1090,5)
 }
}
function artTrim(d,cy,h){
 if(plate!==3){
  let u=Math.min(1,d/193);
  if(d>361){
   trimLogo(d,348);
   trimButton(640,-255,895,132,touch?'MOVE THEATRE  ›':'J   MOVE THEATRE  ›',()=>galleryKey('j'),true)
  }else trimLogo(d,190*u);
  trimButton(190,-103*u,292,134*u,'‹ MENU',()=>onKey('back'));
  txt(names[selected].toUpperCase(),389,-103*u,60*u,color[selected],'left',829,6);
  galleryTabs().forEach((s,i)=>trimButton(351+i%2*578,cy+(i<2?-216:216)*h,550,132*h,s,
    ()=>{plate=i;sfx('cursor')},plate===i));
  return
 }
 // The graph remains a full hit map. Mirror the selected edge at thumb scale;
 // its enlarged preview uses exactly the same clip and playback clock.
 book(selected);
 let r=routes[route],times=castTimes(r),duration=times[variant]?.[1]||motion?.clips?.[r.key]?.duration||r.dur;
 let elapsed=(time-routeT)*(half?.5:1),u=Math.min(1,d/460),y=-d*.5;
 // Frame bounds relative to the map player are within ±120 × ±138.
 let zoom=Math.min(2.22,(d-28)/300);
 poly([0,-d,613,-d,425,-12,0,-12],color[selected]+'33');
 c.save();region(0,-d,556,d-12);c.translate(274,y);c.scale(zoom,zoom);c.translate(-1136,-351);
 if(!showClip(r,elapsed,duration))poseDraw(elapsed%(duration+.44)<.52*duration?r.from:r.to,1136,351,226);
 c.restore();
 txt('ROUTE  '+String(route+1).padStart(2,'0')+' / '+routes.length,883,y-148*u,45*u,cyan,'center',638,4,'mono');
 txt(r.name.toUpperCase(),883,y-48*u,81*u,gold,'center',656,8);
 let pose={N:'Neutral',A:'Air',G:'Guard',C:'Cast',V:'Victory I',Y:'Victory II',Z:'Victory III',H:'Hit',F:'Fallen'};
 txt(pose[routeFrom(r)]+' → '+pose[r.to],883,y+48*u,53*u,snow,'center',637,5);
 let status=hasTake(r.key)?'MOTION':motion?.clips[r.key]?'LOADING…':'ENDPOINTS';
 txt(Math.round(duration*1000)+' ms  •  '+status,883,y+139*u,42*u,cyan,'center',648,4,'mono');
 let row=cy-216*h,n=times.length;
 times.forEach(([name],i)=>trimButton(62+(i+.5)*767/n,row,767/n-18,132*h,name,()=>setVariant(i),variant===i));
 if(!n)txt(names[selected].toUpperCase(),442,row,48*Math.sqrt(h),color[selected],'center',750,5);
 trimButton(1037,row,375,132*h,half?'SPEED  ½×':'SPEED  1×',mapSpeed);
 for(let step of [-1,1]){
  let next=routes[(route+step+routes.length)%routes.length],x=640+step*354;
  txt(next.name.toUpperCase(),x,cy+198*h,45*Math.sqrt(h),snow,'center',478,5);
  target(x-240,cy+134*h,480,128*h,()=>setRoute(route+step))
 }
}
function buttons(){
 let [,sy,,oy]=layout(),d=oy/sy,h=Math.min(1,d/620),y=720+d*.5;
 if(d<145)return buttonList;
 // Keep guard under its usual thumb. As the rail shrinks, spread jump
 // and left horizontally just enough to clear both 7-unit touch margins.
 let r=buttonRadius(),gap=2*(r+8),above=d*.5-r-17,below=d*.5-r-9;
 let up=Math.min(142*h,above),down=Math.min(145*h,below);
 let spread=dy=>Math.sqrt(Math.max(0,gap*gap-dy*dy));
 let jumpX=307-spread(up+down),leftX=Math.min(125,jumpX-spread(up));
 return [['left','←',leftX,y],['right','→',490,y],['up','↑',jumpX,y-up],['down','↓',307,y+down],
  ['j','J',734,y+Math.min(82*h,below)],['k','K',930,y],['l','L',1125,y-Math.min(80*h,above)]]
}
// Even at full scale the closest pair (K/L) is only 209–211 units apart.
function buttonRadius(){let [,sy,,oy]=layout();return oy/sy>=145?clamp(oy/sy*.17,49,97):43}
