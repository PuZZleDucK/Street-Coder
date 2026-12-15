// The cabinet listens even without a text box.
let command='',at=0,fortune='',until=0,duckMode=false,trailMode=false,typed=[];
function listen(e){
 if(!['menu','select'].includes(mode)||!e.code.startsWith('Key')){
  typed=[];command='';return false
 }
 if(time-at>2){command='';typed=[]}
 at=time;command=(command+e.key.toLowerCase()).slice(-12);
 typed.push({menuPos,selected,muted});if(typed.length>12)typed.shift();
 let msg='';
 if(command.endsWith('sudo'))msg='YOU ARE NOT IN THE SUDOERS FILE.';
 if(command.endsWith('vim'))msg='EXIT?   :q!   // OR JUST ESC';
 if(command.endsWith('xyzzy'))msg='NOTHING HAPPENS.';
 if(command.endsWith('duck')){duckMode=!duckMode;msg=duckMode?'RUBBER DUCK DEBUGGING ON':'DUCKS OFF DUTY'}
 if(command.endsWith('matrix')){trailMode=!trailMode;msg=trailMode?'FOLLOW THE WHITE RABBIT.':'BACK TO REALITY.'}
 if(!msg)return false;
 // WASD and M still work instantly. A completed cheat rolls their side effects back.
 let code=['sudo','vim','xyzzy','duck','matrix'].find(s=>command.endsWith(s));
 let prior=typed.at(-code.length);
 menuPos=prior.menuPos;selected=prior.selected;
 if(muted!==prior.muted){muted=prior.muted;music.mute(muted)}
 fortune=msg;until=time+3;typed=[];command=seq='';sfx('secret');return true
}
function treat(){
 if(!['menu','select'].includes(mode)||time>until)return;
 poly([216,589,1086,589,1058,649,189,649],ink);txt(fortune,640,619,26,cyan,'center',812,0,'mono')
}
function rain(){
 if(!trailMode)return;
 for(let j=0;j<43;j++){
 let x=25+j*30,y=(time*(110+j%5*12)+j*73)%905;
 for(let a=0;a<5;a++)txt(String((j+a)%2),x,y-a*19,18,a===0?'#c1ffdc':'#48ff8e64','center',18,0,'mono')
 }
}
function duck(x,y,k=1){
 c.save();c.translate(x,y);c.scale(k,k);
 shape([-27,-6,-17,1,9,-5,21,7,14,14,-10,15,-21,10],gold);
 circle(10,-8,14,ink);circle(10,-8,12,gold);circle(14,-11,3,ink);poly([19,-7,35,-5,30,-1,19,-1],'#ff7710');
 shape([-19,2,-5,5,2,4,-6,12,-15,9],'#ff9a18','#9d4611',1.5);c.restore()
}
