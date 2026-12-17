'use strict';
let menuPos=0,switchTime=0,touch=matchMedia('(pointer: coarse)').matches,paused='',pauseAge=0,pausePos=0,muted=false;
let seq='',seqTime=0,introSound=false;
const audioCapable=!!(window.AudioContext||window.webkitAudioContext);
const hints=['The engine weaves patterns.','Trust me. I know where that points.','One moth can stop a whole machine.','There should be one obvious way to win.','It works on my kernel.','The guidance computer stays online.'];
const jokes=['UNDEFINED BEHAVIOR','SEGMENTATION FAULT','OUT OF MEMORY','MAX RECURSION DEPTH','MERGE CONFLICT','PRIORITY OVERFLOW'];
function pick(n){selected=n;sfx('cursor');switchTime=time}
function togglePause(){
 if(paused){mode=paused;paused='';age=pauseAge;syncMusic()}
 else if(mode==='fight'||mode==='bonus'){paused=mode;pauseAge=age;change('pause');pausePos=0}
 resetKeys()
}
function leave(){paused='';resetKeys();menuPos=0;change('menu')}
function onKey(k){
 // Use the state shown on the last frame: this very press may have just
 // unlocked a suspended context. Don't immediately mute it again.
 if(k==='mute'&&!introSound&&!muted)return;
 if(k==='mute'){muted=!muted;music.mute(muted);return}
 if(mode==='intro')return;
 if(mode==='settings')return settingsKey(k);
 if(mode==='soundtrack')return jukebox.key(k);
 if(mode==='initials')return;
 if(mode==='lab')return moveLab.key(k);
 if(mode==='showcase')return galleryKey(k);
 if(mode==='menu'){
 if(time-seqTime>2)seq='';seqTime=time;seq=(seq+({up:'u',down:'d',left:'l',right:'r',b:'b',a:'a'})[k]).slice(-10);
 if(seq==='uuddlrlrba'){secret=!secret;trailMode=secret;duckMode=secret;sfx('secret');menuPos=0;return}
 if(k==='up'||k==='down'){menuPos=(menuPos+(k==='up'?menuOpts.length-1:1))%menuOpts.length;sfx('cursor')}
 if(k==='go'||k==='j'){
 if(menuOpts[menuPos]==='SETTINGS'){openSettings();return}
 if(menuOpts[menuPos]==='SOUNDTRACK'){jukebox.open();return}
 if(menuPos===2){openArt();return}
 practice=menuPos===1;change('select');pick(0);sfx('start')
 }
 }else if(mode==='select'){
 if(k==='back')leave();
 else if(practice&&(k==='j'||k==='go'))moveLab.open(selected,true);
 else if(practice&&k==='k')startRun();
 else if(k==='go'||k==='j')startRun();
 else if(['left','right','up','down'].includes(k))pick((selected+(k==='left'?5:k==='right'?1:3))%6)
 }else if(mode==='versus'){if(k==='back')leave();else if(k==='go'||k==='j'){if(loadedPair())startFight();else {retryPages();age=practice?2.24:circuit.travelTime+1.59}}}
 else if(mode==='fight'||mode==='bonus'){
 if(k==='back'||k==='pause'){togglePause();return}
 if(mode==='fight'){
 if(k==='go'&&coaching()&&bell<=0){goLive(true);return}
 fightPress(k)
 }else bonus.key(k)
 }else if(mode==='pause'){
 if(k==='pause'||k==='back')togglePause();
 if(k==='down'||k==='up'){pausePos=1-pausePos;sfx('cursor')}
 if(k==='go'||k==='j'){if(pausePos)leave();else togglePause()}
 }else if(k==='back')finishRun();
 else if(age>.25&&(k==='go'||k==='j')){
 sfx('select');
 if(mode==='win')levelUp();
 else if(mode==='bonusEnd')change('versus');
 else if(mode==='ending')finishRun();
 else if(mode==='lose'){score=checkpoint;matchChain=0;round=1;rounds=[0,0];startFight()}
 }
}
function result(){
 let bonusStage=mode==='bonusEnd',lost=mode==='lose',j=lost?enemy:selected;
 stage(c,bonusStage?6:enemy,time,.2);rect(0,0,W,H,'#110826ae');rush(778,293,.7);
 if(bonusStage&&doneBonus.pass)for(let i=0;i<80;i++)rect(i*569%1280,(i*713+time*158)%720,5,10,color[i%6]);
 poly([0,0,625,0,363,720,0,720],color[j]+'72');
 full(posters[j],234,j===3?377:437,j===3?1070:885,true);
 let title=lost?'CONTINUE?':bonusStage?doneBonus.pass?'FIXED!':'NOT FIXED':'YOU WIN';
 txt(title,842,183,102,gold,'center',756,13);
 txt(bonusStage?'BONUS  +'+doneBonus.points:lost?jokes[selected]:hints[selected],858,283,28,snow,'center',713,6,'mono');
 txt('SCORE   '+pad(score),848,392,43,cyan,'center',538,8,'mono');
 let ranked=scoreRank();
 if(lost&&ranked)txt('NEW HIGH SCORE   #'+ranked,848,450,30,gold,'center',520,6);
 if(!bonusStage&&!lost)txt('BEST CHAIN    × '+matchChain,848,446,24,snow,'center',470,4,'mono');
 let next=lost?'RETRY':!bonusStage&&[0,2].includes(level)?'BONUS STAGE':'NEXT';
 for(let i=0;i<2;i++){
  let y=547+99*i,label=i?(lost&&ranked?'ENTER INITIALS':ranked?'END RUN':'EXIT'):next;
  poly([598,y-36,1130,y-36,1092,y+36,560,y+36],i?lost&&ranked?hot:'#452044':gold);
  if(!touch)keyCap(i?'ESC':'ENTER',664,y,snow);
  txt(label+'  ›',touch?845:904,y,38,i?snow:ink,'center',touch?460:350);
  target(559,y-45,570,90,()=>onKey(i?'back':'go'))
 }
}
function pauseScreen(){
 const deck=targets.length;
 if(paused==='fight')battlefield();else bonus.draw();
 targets.length=deck;
 rect(0,0,W,H,ink+'df');txt('PAUSED',640,107,89,gold);
 let rows=paused==='fight'?['← →   MOVE   /   ↑   JUMP   /   ↓   GUARD','J   '+kits[selected][2]+'    K   '+kits[selected][3]+'    L   '+kits[selected][4],kits[selected][5],'Chain J → K → L at MAX. Rest when the heat line turns red.','Practice → Lessons teaches every move.']:['Timer stopped.'];
 rows.forEach((r,j)=>txt(r,640,220+j*55,27,j===1?cyan:snow,'center',1086,3,'mono'));
 for(let i=0;i<2;i++){let y=522+i*66;txt(i?'EXIT TO MENU':'RESUME',640,y,42,i===pausePos?gold:snow);target(350,y-27,580,55,()=>{pausePos=i;onKey('go')},()=>pausePos=i)}
}
function utility(d,rail){
 if(mode==='intro')return;
 let inPlay=mode==='fight'||mode==='bonus',x=inPlay?1239:1237,y=inPlay?139:35;
 if(mode==='bonus')y=35;
 // In landscape use the spare corner, with tighter limits beside the CPU
 // meter, lesson tabs and bonus timer. Reserve separate space for Pause.
 let scale=rail||1;
 if(rail){x=W-33*scale;y=32*scale-d}
 else{
  if(touch&&innerWidth<1024){
   let limit=mode==='fight'||mode==='lab'?1.14:mode==='bonus'||mode==='menu'?1.4:1.58;
   scale=Math.min(limit,W/innerWidth);
   x=W-27*scale;y=mode==='fight'?137:Math.max(32,25*scale)
  }
  if(mode==='initials'||mode==='settings'||mode==='soundtrack')y-=d
 }
 if(inPlay){
 let xx=mode==='bonus'?rail?1147:x-63*scale-31:1239,yy=mode==='bonus'?rail?35:y:193;
 circle(xx,yy,22,ink);rect(xx-8,yy-9,5,18,snow);rect(xx+3,yy-9,5,18,snow);target(xx-25,yy-25,51,51,togglePause)
 }
 if(prefs.fps)target(x-63*scale,y-24*scale,39*scale,48*scale,()=>{fpsRange=!fpsRange});
 if(audioCapable)target(x-24*scale,y-24*scale,48*scale,48*scale,()=>onKey('mute'));
 c.save();c.translate(x,y);c.scale(scale,scale);x=y=0;
 if(prefs.fps)drawFps(x,y);
 if(!audioCapable){c.restore();return}
 circle(x,y,22,ink);poly([x-12,y-4,x-7,y-4,x,y-11,x,y+11,x-7,y+4,x-12,y+4],snow);
 if(muted||!introSound){line([x+4,y-5,x+13,y+5],hot,3);line([x+4,y+5,x+13,y-5],hot,3)}
 else for(let i=0;i<2;i++)line([x+4+i*4,y-5-i*4,x+6+i*5,y,x+4+i*4,y+5+i*4],gold,2);
 c.restore()
}
const binds={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Enter:'go',NumpadEnter:'go',Space:'go',Escape:'back',KeyP:'pause',KeyM:'mute',KeyJ:'j',KeyK:'k',KeyL:'l',KeyB:'b'};
// Demo directions belong to the playback clock, never to navigation keys.
function press(k){
 if(mode==='fight'||mode==='lab'&&moveLab.interactive&&['left','right','up','down','j','k','l'].includes(k))keys.add(k);
 onKey(k)
}
function releaseKey(k){if(mode!=='lab'||!moveLab.watching)keys.delete(k)}
const pointers=new Map();
let buttonList=[['left','←',65,629],['right','→',227,629],['up','↑',145,573],['down','↓',145,676],['j','J',1005,668],['k','K',1105,641],['l','L',1203,648]];
function drawButtons(){
 // Round results ignore inputs. Clear the deck so the fallen body stays visible.
 if(mode==='fight'&&endTimer)return;
 for(let [k,str,x,y] of buttons()){
 let r=buttonRadius();
 let col=keys.has(k)?gold:'#14112fd6';
 circle(x,y,r,col);ring(x,y,r-2,'#fff5ddbe',3);txt(str,x,y,r*.83,col===gold?ink:snow,'center',70,0,'mono')
 }
}
function pointerKey(x,y){
 if(mode==='fight'&&endTimer)return null;
 if((mode!=='fight'&&!(mode==='lab'&&moveLab.interactive))||!touch&&layout()[3]/layout()[1]<145)return null;
 let closest=null,d=buttonRadius()+7;
 for(let [k,,u,v] of buttons()){
  const r=Math.hypot(x-u,y-v);
  if(r<d){d=r;closest=k}
 }
 return closest
}
function resize(){
 let dpr=Math.min(devicePixelRatio,2,2350/innerWidth);canvas.width=Math.round(innerWidth*dpr);canvas.height=Math.round(innerHeight*dpr);sw=canvas.width;sh=canvas.height
}
resize();window.addEventListener('resize',resize);
function layout(){
 let sx=sw/W,sy=sh/H;
 if(sy>sx*1.12)return [sx,sx*1.12,0,(sh-H*sx*1.12)/2];
 if(sx>sy*1.12)return [sy*1.12,sy,(sw-W*sy*1.12)/2,0];
 return [sx,sy,0,0]
}
function mapped(e){let [sx,sy,ox,oy]=layout();return [(e.clientX*sw/innerWidth-ox)/sx,(e.clientY*sh/innerHeight-oy)/sy]}
function hitAt(x,y){return targets.findLast(t=>x>=t.x&&x<t.x+t.w&&y>=t.y&&y<t.y+t.h)}
canvas.onpointerdown=e=>{
 music.unlock();if(e.pointerType==='touch')touch=true;
 if(mode==='intro')return;
 canvas.setPointerCapture(e.pointerId);let [x,y]=mapped(e),k=pointerKey(x,y);
 if(k){pointers.set(e.pointerId,k);press(k);return}
 let hit=hitAt(x,y);
 if(hit){
  if(mode==='settings')hit.fun(x,y,e.pointerId);else hit.fun()
 }else if(mode==='versus')onKey('go');
 else if(mode==='showcase')arrowClick(x,y)
};
canvas.onpointermove=e=>{
 let [x,y]=mapped(e),t=hitAt(x,y);
 if(volumeDrag?.id===e.pointerId){dragVolume(x);return}
 if(pointers.has(e.pointerId)){
 let old=pointers.get(e.pointerId),k=pointerKey(x,y);
 if(old!==k){releaseKey(old);pointers.set(e.pointerId,k);if(k)press(k)}
 }else if(e.pointerType!=='touch'){canvas.style.cursor=t?'pointer':'default';t?.over?.()}
};
canvas.onpointerup=canvas.onpointercancel=e=>{
 // A tap may grant audio playback only on release, not on touch-down.
 if(e.type==='pointerup'&&e.pointerType!=='mouse'&&!music.running)music.unlock();
 if(volumeDrag?.id===e.pointerId)volumeDrag=null;
 releaseKey(pointers.get(e.pointerId));pointers.delete(e.pointerId)
};
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(mode==='initials'){initialsKey(e);return}
 // Resume on ordinary input, including unbound keys. Never consume the
 // first action or restart the opening just to get audio.
 if(!e.repeat&&!music.running)music.unlock();
 if(!e.repeat&&listen(e))return;
 let k=mode==='lab'?({KeyQ:'prev',KeyE:'next',KeyR:'retry',KeyV:'try',KeyF:'slow',KeyI:'list',KeyC:'cycle'}[e.code]||binds[e.code]):binds[e.code];
 if(!k)return;
 e.preventDefault();if(e.repeat)return;
 // Space and Enter share "go" elsewhere. Only physical Space skips the intro.
 if(mode==='intro'&&e.code==='Space'){change('menu');return}
 if(mode==='menu'&&e.code==='KeyA'&&seq.endsWith('b'))k='a';
 press(k)
});
addEventListener('keyup',e=>releaseKey(binds[e.code]));
addEventListener('blur',()=>{
 volumeDrag=null;
 if(mode==='lab'){if(!moveLab.paused)moveLab.freezePlayback()}
 else if(['fight','bonus'].includes(mode))togglePause();
 else resetKeys()
});
// Measure browser frames, not capped simulation time or half-speed replays.
let fpsStart=null,fpsFrames=0,fps='--',fpsRange=false;
const fpsSamples=[];
addEventListener('visibilitychange',()=>{fpsStart=null;fpsFrames=0;fps='--'});
function sampleFps(now){
 // Keep the same half-second samples whether or not the range is showing.
 while(fpsSamples.length&&fpsSamples[0].at<=now-30000)fpsSamples.shift();
 if(document.hidden)return;
 if(fpsStart===null){fpsStart=now;return}
 fpsFrames++;
 const elapsed=now-fpsStart;
 if(elapsed>=500){
  const rate=Math.round(fpsFrames*1000/elapsed);
  fps=String(rate);
  fpsSamples.push({at:now,rate});
  fpsStart=now;fpsFrames=0
 }
}
function drawFps(x,y){
 rect(x-62,y-22,62,44,ink);
 if(fpsRange){
  let high=0,low=Infinity;
  for(const {rate} of fpsSamples){high=Math.max(high,rate);low=Math.min(low,rate)}
  txt('30s',x-42,y-15,12,snow,'center',34,0,'mono');
  for(const d of [-1,1]){
   const v=y+6+7.5*d,col=d<0?cyan:gold;
   poly([x-59,v-3*d,x-55,v+4*d,x-51,v-3*d],col);
   txt(fpsSamples.length?(d<0?high:low):'--',x-37.5,v,16,col,'center',27,0,'mono')
  }
 }else{
  txt(fps,x-42,y-6,22,snow,'center',36,0,'mono');
  txt('FPS',x-42,y+11,14,gold,'center',33,0,'mono')
 }
}
let before=0;
function frame(now){
 sampleFps(now);
 introSound=music.running===true;
 let dt=Math.min(.066,(now-before)/1000);before=now;time+=dt;age+=dt;targets=[];
 let [sx,sy,ox,oy]=layout();c.setTransform(sx,0,0,sy,ox,oy);
 if(ox||oy){bg('#191139');for(let i=-27;i<40;i++)line([-900,40*i,2200,40*i-440],'#372354',3)}
 // Scale in CSS pixels, not backing pixels. Leave room above even the lesson list.
 let d=oy/sy,rail=mode!=='intro'&&d>=400?clamp(W/innerWidth,1,Math.min(3.8,(d-290)/62)):0;
 let tallPick=mode==='select'&&d-rail*62>=328;
 let operator=tallPick||mode==='settings'||mode==='initials'||mode==='soundtrack',extra=operator?d:0;
 if(!operator||ox)cabinetTrim(sx,sy,ox,oy,rail*62);
 c.save();region(0,-extra,W,H+2*extra);
 switch(mode){
 case 'intro':intro();break;
 case 'menu':menu();break;
 case 'settings':settingsScreen(extra);break;
 case 'soundtrack':jukebox.draw(extra,rail);break;
 case 'initials':initialsScreen(extra);break;
 case 'select':if(tallPick)tallSelect(d,rail*62);else selectScreen();break;
 case 'versus':versus();break;
 case 'fight':
 for(let left=dt;left>0&&mode==='fight';left-=1/120)fightStep(Math.min(left,1/120));
 teach(dt);battlefield();if(touch&&oy/sy<145)drawButtons();break;
 case 'pause':pauseScreen();break;
 case 'bonus':bonus.tick(dt);bonus.draw();break;
 case 'showcase':showcase();break;
 case 'lab':labScreen(dt);break;
 case 'ending':coda();break;
 default:result()
 }
 treat();c.restore();utility(d,rail);
 requestAnimationFrame(frame)
}
change('intro');
music.unlock(); // Start with the first frame if autoplay is allowed. Never wait for it.
requestAnimationFrame(frame);
