'use strict';
// One cabinet per browser. A restricted storage context still works in memory.
function readCabinet(key){
 try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
function writeCabinet(key,value){
 try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}
}
const prefs={tutorial:true,fps:false,music:1,effects:1};
function loadPrefs(){
 let saved=readCabinet('sc.settings.1');
 for(let key in prefs){
  let v=saved?.[key];
  if(typeof prefs[key]==='boolean'?typeof v==='boolean':Number.isFinite(v)&&v>=0&&v<=1)prefs[key]=v
 }
 window.music.setLevels(prefs.music,prefs.effects)
}
loadPrefs();
let highScores=[],scoresInMemory=false;
function saveScores(){
 // Retire the legacy best only after a successful write, including a reset.
 scoresInMemory=!writeCabinet('sc.scores.1',highScores);
 if(!scoresInMemory)try{localStorage.removeItem('sc64')}catch{}
}
function validScore(n){return Number.isSafeInteger(n)&&n>0}
function refreshScores(){
 if(scoresInMemory)return;
 let rows=readCabinet('sc.scores.1');
 if(Array.isArray(rows)){
  highScores=rows.filter(r=>validScore(r?.score)&&typeof r.initials==='string'&&/^(?:[A-Z]{3}|---)$/.test(r.initials))
   .sort((a,b)=>b.score-a.score).slice(0,3)
 }else{
  let old=readCabinet('sc64');
  if(validScore(old)){highScores=[{score:old,initials:'---'}];saveScores()}
 }
}
refreshScores();
// A second cabinet tab can finish a run or reset the board while this one plays.
addEventListener('storage',e=>{
 if(e.key==='sc.settings.1')loadPrefs();
 if((e.key==='sc.scores.1'||e.key===null)&&!scoresInMemory){
  if(e.newValue===null)highScores=[];
  refreshScores();
  if(mode==='initials')rank=scoreRank()
 }
});
// Ties go after the older entry. The same run can retry arbitrarily often;
// only leaving a completed result or finishing the tournament calls this.
function scoreRank(){
 if(practice||!validScore(score))return 0;
 let place=1+highScores.filter(r=>r.score>=score).length;
 return place<=3?place:0
}
let rank=0,tag='',letterPos=0;
function finishRun(){
 refreshScores();rank=scoreRank();
 if(!rank){leave();return}
 resetKeys();tag='';letterPos=0;change('initials');sfx('secret')
}
function saveTag(skip=false){
 if(mode!=='initials')return;
 refreshScores();rank=scoreRank();
 if(!rank){leave();return}
 if(!skip&&tag.length!==3)return;
 highScores.splice(rank-1,0,{score,initials:skip?'---':tag});
 highScores.length=Math.min(3,highScores.length);saveScores();
 leave();sfx(skip?'back':'clear')
}
function typeTag(i){
 if(i===26){
  if(tag)letterPos=tag.charCodeAt(tag.length-1)-65;
  tag=tag.slice(0,-1);sfx('back')
 }else if(tag.length<3){
  tag+=String.fromCharCode(65+i);letterPos=i;sfx(tag.length===3?'select':'cursor')
 }
}
function initialsKey(e){
 // A–Z are literal here, including M, J and the cabinet's secret codes.
 let ch=e.key||e.code.replace(/^Key/,'');
 if(!/^[a-z]$/i.test(ch)&&!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Backspace','Delete','Escape','Space','Enter','NumpadEnter'].includes(e.code))return;
 e.preventDefault();if(e.repeat)return;music.unlock();
 if(/^[a-z]$/i.test(ch)){typeTag(ch.toUpperCase().charCodeAt(0)-65);return}
 switch(e.code){
 case 'Escape':saveTag(true);return;
 case 'Backspace':case 'Delete':typeTag(26);return;
 case 'Enter':case 'NumpadEnter':case 'Space':
  if(!rank||tag.length===3)saveTag();else typeTag(letterPos);
  return;
 default:
  letterPos=(letterPos+27+{ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[e.code])%27;
  sfx('cursor')
 }
}

let settingPos=0,confirmReset=false,erase=false,clearedUntil=0,volumeDrag=null;
const settingKeys=['tutorial','fps','music','effects'];
function openSettings(){
 settingPos=0;confirmReset=erase=false;clearedUntil=0;change('settings');sfx('select')
}
function setOption(i,v){
 let key=settingKeys[i];if(prefs[key]===v)return;
 prefs[key]=v;writeCabinet('sc.settings.1',prefs);
 if(i>=2)music.setLevels(prefs.music,prefs.effects);
 sfx('cursor')
}
function dragVolume(x){
 let {i,start,width}=volumeDrag;
 setOption(i,Math.round(clamp((x-start)/width)*10)/10)
}
function resetChoice(yes){
 if(yes){highScores=[];saveScores();clearedUntil=time+2}
 confirmReset=erase=false;targets=[];sfx(yes?'clear':'back')
}
function settingsKey(k){
 volumeDrag=null;
 let accept=k==='go'||k==='j',dir=k==='right'?1:k==='left'?-1:0;
 if(confirmReset){
  if(k==='back')resetChoice(false);
  else if(accept)resetChoice(erase);
  else if(dir||k==='up'||k==='down'){erase=!erase;sfx('cursor')}
  return
 }
 if(k==='back'||accept&&settingPos===5){leave();menuPos=menuOpts.indexOf('SETTINGS');sfx('back');return}
 if(k==='up'||k==='down'){settingPos=(settingPos+(k==='up'?5:1))%6;sfx('cursor');return}
 if(!accept&&!dir)return;
 let i=settingPos,v=prefs[settingKeys[i]];
 if(i<2)setOption(i,dir?dir===1:!v);
 else if(i<4)setOption(i,clamp(Math.round(v*10)+(dir||1),0,10)/10);
 else if(i===4&&accept){
  refreshScores();
  if(!highScores.length){clearedUntil=time+1.5;sfx('back');return}
  confirmReset=true;erase=false;targets=[];sfx('select')
 }
}

// Extend the same ink-cut lettering used by the marquees on the title screen.
Object.assign(alphabet,{
 I:'M8 10L79 0 72 23 51 28 42 75 71 69 60 95 -8 106 -1 82 17 78 26 30 -4 34Z',
 N:'M-6 102L10 11 36 3 53 53 61 4 86 -2 71 94 44 104 28 51 19 98 -10 108Z',
 G:'M78 -4L75 28 55 21 32 33 24 77 48 70 51 57 35 60 44 40 86 34 73 87 22 105 -4 92 4 32 17 16Z',
 H:'M-5 103L8 9 36 0 30 42 54 36 61 4 85 -1 71 94 44 104 51 59 25 67 19 97 -9 108Z'
});
function cabinetArt(d,u,j,title){
 let col=color[j],top=-d,bottom=720+d;
 c.save();c.translate(640,360);c.scale(1+d/360,1+d/360);c.translate(-640,-360);
 stage(c,j,time,.24);rect(0,0,W,H,'#10052dc9');stripes();c.restore();
 let tall=clamp((d-322)/365);
 let fx=1060-94*tall,fy=top+171+175*tall,r=1210+510*tall;
 if(d>=400)fy+=60*clamp(W/(innerWidth*3)); // Leave hair and hats below the speaker.
 if(j===3)r*=1.13;
 poly([811,top,W,top,W,bottom,491,bottom],grad(900,top,1050,bottom,col,'#523092',ink));
 shine(fx,fy,492,'#fffadc');burst(fx,fy,519,ink+'34');rush(fx,fy,.57);
 let img=posters[j],w=ready(img)?r*img.width/img.height:0;
 full(img,fx+(.5-face[j][0])*w+200*clamp(1-age*3)**3,fy+(.5-face[j][1])*r+sin(time*2.4)*5,r);
 rect(0,top,W,720+2*d,grad(0,fy+128,0,bottom,ink+'00',ink+'5e',ink));
 for(let i=0;i<29;i++){
  let y=top+(time*(25+i%5*7)+i*139)%(bottom-top);
  let x=(i*263-y*.25+1280)%1280;
  poly([x,y,x+8,y-4,x+4,y+10],i%2?gold:col)
 }
 // The top and bottom rails open out into a single continuous playfield on phones.
 let k=(title==='SETTINGS'?.88:.80)*(1+.25*u);
 c.save();c.translate(112+35*u-139*clamp(1-age*4)**3,59-.34*Math.min(d,930));c.rotate(-.064);c.scale(k,k);
 poly([-132,75,702,33,573,72,675,62,-132,150],hot);
 poly([-98,159,630,90,392,129,528,119,-98,167],cyan);
 if(title==='SETTINGS')word(title,0,0,1,grad(0,0,0,105,snow,gold,'#ff9916','#ff5c18'));
 else{
  word('HIGH',0,0,1,grad(0,0,0,105,snow,gold,'#ff9c16','#f66b03'));
  word('SCORE',356,0,1,grad(0,0,0,105,'#ffce44','#ff7926','#ff253f','#e21260'))
 }
 c.restore()
}
function cabinetBrush(x,y,w,h,col){
 c.save();c.translate(x,y);c.scale(w/400,h/60);
 poly([-176,-20,219,-29,190,-3,205,27,-213,36,-174,16],ink);
 poly([-189,-20,216,-26,185,-8,207,27,-201,33,-161,21],hot);
 poly([-195,-26,206,-32,190,-12,201,21,-214,29,-192,10],col);
 c.restore()
}
function cabinetButton(x,y,w,h,label,active,fn,over){
 if(active)cabinetBrush(x,y,w,h,gold);
 else{
  poly([x-w*.5+18,y-h*.47,x+w*.5+13,y-h*.47,x+w*.5-15,y+h*.47,x-w*.5-10,y+h*.47],'#231741');
  line([x-w*.5-11,y+h*.47,x+w*.5-15,y+h*.47],cyan,4)
 }
 txt(label,x,y,Math.min(h*.56,68),active?ink:snow,'center',w*.79);
 if(fn)target(x-w*.55,y-h*.59,w*1.1,h*1.18,fn,over)
}
function settingIcon(i,x,y,k,col){
 c.save();c.translate(x,y);c.scale(k,k);c.lineJoin='round';c.lineCap='round';
 if(i===0){
  poly([-24,-8,0,-20,25,-8,0,4],col);
  poly([-15,1,0,9,15,1,15,12,0,19,-15,12],col);
  line([22,-6,22,10],col,4)
 }else if(i===1){
  line([-16,14,-16,3,-4,3,-4,14,-4,-5,6,-5,6,14,6,-15,17,-15,17,14,-16,14],col,5)
 }else if(i===2){
  poly([-10,12,-10,-14,17,-20,17,8,12,8,12,-10,-5,-6,-5,12],col);
  for(let [a,b] of [[-13,12],[9,7]]){c.beginPath();c.ellipse(a,b,8,6,-.4,0,TAU);c.fill()}
 }else if(i===3){
  poly([-20,-7,-12,-7,0,-17,0,17,-12,7,-20,7],col);
  for(let s of [8,17]){c.beginPath();c.arc(-2,0,s+4,-.85,.85);c.strokeStyle=col;c.lineWidth=4;c.stroke()}
 }else{
  line([-14,-6,-11,17,11,17,14,-6,-14,-6],col,4);
  line([-17,-13,17,-13,-7,-13,-4,-19,4,-19,7,-13],col,4);
  for(let a of [-4,4])rect(a-1.5,-2,3,13,col)
 }
 c.restore()
}
function settingsScreen(extra){
 let d=Math.min(930,extra),u=Math.min(1,d/620),x=70,r=812+322*u,w=r-x;
 cabinetArt(extra,u,2,'SETTINGS');
 if(confirmReset){
  let mid=(r+x)/2;
  poly([0,176-.18*d,r+62,151-.18*d,r+25,698+.8*d,0,707+.8*d],ink+'ef');
  txt('ERASE ALL SCORES?',mid,231-.105*d,54+31*u,gold,'center',w-30,6);
  let scale=1.68+1.48*u;
  menuTopThree(mid-150*scale,293-.015*d,scale);
  // Neither action reuses the hit area of the reset row. A double tap is safe.
  for(let i=0;i<2;i++){
   let yes=i===1;
   cabinetButton(mid+(i-.5)*w*.51,648+.69*d,w*.44,70+66*u,yes?'ERASE':'KEEP',erase===yes,()=>resetChoice(yes),()=>erase=yes)
  }
  return
 }
 let first=207-.17*d,step=86+.15*d,h=step*.77;
 let labels=['TUTORIAL','FPS DISPLAY','MUSIC','EFFECTS',time<clearedUntil?'SCORES CLEARED':'RESET HIGH SCORES'];
 for(let i=0;i<5;i++){
  let y=first+i*step,active=settingPos===i,v=prefs[settingKeys[i]];
  let col=active?ink:snow,accent=active?ink:cyan;
  if(active){
   cabinetBrush((x+r)*.5,y,w+48,h,gold);
   let a=28+sin(time*7)*5;
   poly([a-15,y-18,a+17,y,a-22,y+18],gold)
  }else{
   poly([0,y-h*.48,r+51,y-h*.48,r+17,y+h*.48,0,y+h*.48],ink+'db');
   line([x+76,y+h*.48,r+17,y+h*.48],'#4e4983',2)
  }
  settingIcon(i,x+33,y,1+.6*u,active?ink:i===4?hot:gold);
  txt(labels[i],x+84+28*u,y,37+21*u,col,'left',(i===4?w-175:w*.43)-18*u);
  let width=w*.34,start=r-width-125-58*u;
  if(i<2){
   let q=r-210-60*u,a=1+.48*u;
   txt(v?'ON':'OFF',r-59-26*u,y,42+22*u,active?ink:v?cyan:'#b5a6d7','center',118+42*u);
   c.save();c.translate(q,y);c.scale(a,a);
   poly([-43,-15,46,-15,38,15,-51,15],active?'#b58b35':v?'#137082':'#4c416d');
   let b=v?19:-19;
   poly([b-15,-19,b+24,-19,b+14,19,b-25,19],active?ink:v?cyan:snow);c.restore()
  }else if(i<4){
   for(let b=0;b<10;b++){
    let a=start+b*width/10,n=a+width/10-5,z=h*.27;
    poly([a+5,y-z,n+5,y-z,n-5,y+z,a-5,y+z],b<Math.round(10*v)?accent:active?'#b08b3c':'#433462')
   }
   txt(Math.round(v*100)+'%',r-24,y,34+18*u,accent,'right',119+58*u,0,'mono')
  }else txt('›',r-41,y,57+28*u,active?ink:hot);
  target(5,y-step/2,r+31,step,(px,py,id)=>{
   settingPos=i;
   if(i===2||i===3){
    if(px>=start-40){volumeDrag={id,i,start,width};dragVolume(px)}
   }else settingsKey('go')
  },()=>settingPos=i)
 }
 let b=641+.69*d;
 cabinetButton(200+73*u,b,274+123*u,65+73*u,'‹  BACK',settingPos===5,()=>settingsKey('back'),()=>settingPos=5);
 if(muted)txt(touch?'TAP SPEAKER TO UNMUTE':'M  •  UNMUTE',r,b,27+21*u,gold,'right',w*.58,4,'mono');
 else if(!touch)txt('↑ ↓  SELECT   ← →  CHANGE',r,b,24+14*u,snow,'right',w*.6,5,'mono')
}
function initialsScreen(extra){
 let d=Math.min(930,extra),u=Math.min(1,d/620);
 if(!rank){
  cabinetArt(extra,u,selected,'HIGH SCORE');
  txt('OUT OF THE TOP 3',450,249,54,gold,'center',749,9);
  menuTopThree(225,298,1.5);
  cabinetButton(450,620,523,76,'MAIN MENU  ›',true,()=>saveTag(true));
  return
 }
 cabinetArt(extra,u,selected,'HIGH SCORE');
 let width=744+396*u,mid=74+width*.5,dx=width/9,dy=73+.122*d;
 let y=245-.13*d,first=401+.08*d;
 poly([0,y-82-40*u,mid+width*.5+40,y-84-40*u,mid+width*.5+7,first+dy*2.58,0,first+dy*2.65],ink+'e8');
 let a=mid-width*.25,b=mid+width*.23;
 txt('RANK   #'+rank,a,y-37-23*u,37+25*u,gold,'center',width*.38);
 txt(pad(score),a,y+22+12*u,63+38*u,snow,'center',width*.41,0,'mono');
 txt('ENTER INITIALS',b,y-57-33*u,30+21*u,cyan,'center',width*.45);
 for(let n=0;n<3;n++){
  let x=b+(n-1)*dx*1.22,v=y+7+3*u,s=1+.57*u;
  if(tag[n])txt(tag[n],x,v,78*s,gold);
  else if(tag.length===n)rect(x-3*s,v-29*s,6*s,52*s,sin(time*7)>0?cyan:'#1b8eb6');
  poly([x-35*s,v+37*s,x+35*s,v+37*s,x+31*s,v+45*s,x-39*s,v+45*s],n===tag.length?cyan:tag[n]?gold:'#695585')
 }
 line([44,first-dy*.58,mid+width*.5+38,first-dy*.6],'#685593',3);
 for(let i=0;i<27;i++){
  let x=mid+(i%9-4)*dx,y=first+Math.floor(i/9)*dy,del=i===26;
  let active=i===letterPos&&tag.length<3;
  if(active)cabinetBrush(x,y,dx*.87,Math.min(dy*.82,119),gold);
  if(del){
   c.save();c.translate(x,y);c.scale(1+u*.63,1+u*.63);
   let col=active?ink:hot;
   line([-26,0,-14,-16,22,-16,22,16,-14,16,-26,0],col,4);
   for(let j of [-1,1])line([-4,-7*j,11,7*j],col,4);
   c.restore()
  }else txt(String.fromCharCode(65+i),x,y,44+36*u,active?ink:tag.length===3?'#a297bf':snow);
  target(x-dx*.5,y-dy*.5,dx,dy,()=>typeTag(i),()=>letterPos=i)
 }
 let t=641+.61*d;
 cabinetButton(mid-width*.269,t,width*.39,65+76*u,touch?'SKIP':'ESC  SKIP',false,()=>saveTag(true));
 let done=tag.length===3;
 if(!done&&touch)c.globalAlpha=.45;
 let action=done?()=>saveTag():touch?null:()=>typeTag(letterPos);
 let label=touch?'SAVE  ›':done?'ENTER  SAVE':letterPos===26?'ENTER  DELETE':'ENTER  PICK';
 cabinetButton(mid+width*.22,t,width*.48,65+76*u,label,done,action);
 c.globalAlpha=1
}
