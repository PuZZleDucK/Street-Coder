// An untimed spar inside round one. No points, damage or autonomous CPU here.
const lessons=[['←  →','Move'],['J','Cast'],['J  →  K','Chain'],['↓','Guard'],['↑','Jump'],['L','Super']];
let tutor=0,teachT=0,teachOk=0,demoAt=0,seen=new Set(),liveAt=-99;
const tasks=['move','cast','chain','guard','jump','super'];
function initCoach(){
 tutor=!coached&&!practice&&level===0&&round===1?0:6;
 teachT=teachOk=0;liveAt=-99;demoAt=.42;seen.clear()
}
function coaching(){return tutor<6}
function learn(k){
 if(!coaching()||k==='jump'&&tutor!==4||k==='guard'&&tutor!==3||k==='super'&&tutor!==5)return;
 seen.add(k)
}
function leapCue(){
 if(tutor!==4||seen.has('jump'))return false;
 return shots.some(s=>s.training===4&&!s.cleared&&
  s.delay+Math.abs(heroes[0].x-s.x)/Math.abs(s.v)<.55)
}
function goLive(skip=false){
 if(!coaching()||endTimer)return;
 tutor=6;coached=true;liveAt=skip?-99:clock;
 // Flush training projectiles and status effects, not the player's position.
 shots=[];flashes=[];buffer=[];ai.next=1.12;ai.dir=0;ai.guard=0;
 for(let f of heroes){
  f.meter=36;f.heat=f.cooling=f.combo=f.marks=f.slow=f.except=f.shield=f.repeats=0;
  f.lastN=-1;f.label=0;f.stun=0;f.act=null
 }
 superCut=freeze=shock=0;
 flash('word',640,235,gold,.94,'LIVE!');
 // Enter can skip both the bell and the coach in quick succession.
 // Keep the first "Fight!" intact instead of restarting the same word.
 if(!skip||clock>=1)sfx('go')
}
function teach(dt){
 if(!coaching()||bell>0||endTimer)return;
 teachT+=dt;
 const [a,b]=heroes;
 a.heat=b.heat=0;
 if(tutor===5&&!seen.has('super'))a.meter=100;
 // The training partner demonstrates one attack, then allows another attempt.
 if((tutor===3||tutor===4)&&!seen.has(tasks[tutor])&&teachT>=demoAt&&!b.stun&&!b.act&&!b.z){
  action(b,0);demoAt=teachT+2.35
 }
 if(seen.has(tasks[tutor])&&teachT>.43)teachOk+=dt;
 if(teachOk>(tutor===5?2.55:tutor===2?1.12:.52)){
  if(tutor===5){goLive();return}
  tutor++;teachT=teachOk=0;demoAt=.42;
  if(tutor===5)a.meter=100
 }
}
function lessonHint(t){
 if(t===5&&teachOk)return 'MAX chain: J → K → L';
 if(t===1&&selected===1)return 'Land Pointer to add a * mark';
 if(t===2&&teachOk)return ['Loop Loom repeats pinned cards','K teleports up close or to a *',
 'Debug heals at close range','Time Except to catch a shot','Force Push breaks guard','1202 Alarm launches you'][selected];
 if(t===2&&teachT>3)return 'Tap J then K in one quick roll';
 if(t===0&&teachT>5)return 'Move left or right to begin';
 if(t===4&&!teachOk)return leapCue()?'JUMP NOW!':'Wait for the low signal…';
 return ['Move   •   tap twice to dash','Cast '+kits[selected][2],'Quickly chain into '+kits[selected][3],
 'Hold to guard   •   tap to reflect','Jump over the signal','MAX!   '+kits[selected][4]][t]
}
function lesson(){
 if(endTimer||bell>.4)return;
 const [,scale,,top]=layout();
 if(top/scale>=145)return; // The tall cabinet already has a full-size coaching strip.
 if(!coaching()){
  let t=clock-liveAt;
  if(t<4.5){
   let hint=t<2.2?'MAX   •   Chain J → K → L':'HEAT   •   Guard or move to cool';
   txt(hint,640,657,27,t<2.2?gold:cyan,'center',touch?588:818,8,'mono')
  }
  return
 }
 let t=tutor,col=teachOk?cyan:gold;
 let x=touch?330:64,y=659;
 poly([x-21,y-40,touch?965:1190,y-40,touch?939:1156,y+37,x-41,y+37],ink+'f0');
 keyCap(lessons[t][0],x+67,y-4,col);
 txt(teachOk&&t!==5&&t!==2?'NICE!':lessonHint(t),x+145,y-4,27,teachOk?cyan:snow,'left',touch?362:630);
 for(let i=0;i<6;i++)rect(x+137+45*i,y+19,38,4,i<=t?col:'#484366');
 txt(touch?'SKIP':'ENTER  SKIP',touch?925:1109,y,touch?24:20,gold,'right',touch?89:200,0,'mono');
 target(touch?821:950,622,touch?134:210,72,()=>onKey('go'))
}
