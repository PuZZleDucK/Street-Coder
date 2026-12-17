// One turntable, nine cuts. Navigating the sleeve never changes fighter selection.
'use strict';
const jukebox=(()=>{
 let row=0,version=0,angle=0,last=0;
 const spectrum=new Uint8Array(512);
 const cuts=music.album;
 const stamp=i=>String(i+1).padStart(2,'0');
 function open(){
  row=version=0;angle=last=0;change('soundtrack')
 }
 function choose(n,v=0){
  row=(n+cuts.length)%cuts.length;
  version=row<3?0:(v+6)%6;
  music.audition(row,version)
 }
 function key(k){
  if(k==='back'){leave();menuPos=menuOpts.indexOf('SOUNDTRACK');return}
  if(k==='up'||k==='down')choose(row+(k==='up'?-1:1));
  if(row>=3&&(k==='left'||k==='right'))choose(row,version+(k==='left'?-1:1));
  if(k==='go'||k==='j')choose(row,version)
 }
 function platter(x,y,k,col){
  c.save();c.translate(x,y);c.scale(k,k);
  // Groove highlights stay fixed to the lamp. The index marks rotate below it.
  circle(0,9,183,ink);circle(0,0,182,col);circle(0,0,177,'#070419');
  for(let r=95;r<175;r+=3)ring(0,0,r,r%4===0?'#4e4573':'#27223e',1.1);
  c.save();c.rotate(angle);
  c.setLineDash([2,8]);ring(0,0,171,col,4);c.setLineDash([]);
  line([0,-165,0,-147],snow,5);line([7,-165,7,-147],hot,3);c.restore();
  for(let i=0;i<2;i++){
   c.rotate(PI);
   for(let j=0;j<6;j++){
    c.beginPath();c.moveTo(0,0);c.arc(0,0,175,-1.18+j*.059,-.41-j*.046);
    c.fillStyle='#a3c9ff10';c.fill()
   }
  }
  ring(0,0,93,ink,9);circle(0,0,90,grad(0,-90,0,90,col,ink));ring(0,0,90,col,4);
  c.save();c.beginPath();c.arc(0,0,88,0,TAU);c.clip();
  if(row>=3)faceAt(row-3,-94,-92,188,188,false,.84);
  else if(row===1)logo(0,0,.245);
  else if(row===2){
   c.translate(0,13);c.scale(1.25,1.25);bonus.rubberDuck(angle)
  }
  else{
   // Two offset quavers cut into the label.
   poly([-38,40,-38,-40,42,-57,42,19,30,19,30,-31,-26,-19,-26,40],ink);
   for(const x of [-47,21]){
    c.save();c.translate(x,x<0?39:19);c.rotate(-.43);circle(0,0,17,ink);c.restore()
   }
  }
  c.restore();
  // Pivot, counterweight, bent arm and cartridge.
  // Clear the larger touch FPS/mute rail, including in landscape.
  let pivot=touch&&prefs.fps?-98:-157;
  let arm=[209,pivot,205,-12,174,40,149,59];
  circle(211,pivot,29,ink);circle(211,pivot,23,'#686397');
  line(arm,ink,21);line(arm,'#b9b8ec',12);line(arm,snow,3);
  circle(210,pivot,14,ink);circle(210,pivot,8,col);
  poly([163,36,180,59,142,82,126,58],ink);
  poly([162,42,173,57,142,76,132,60],gold);c.restore()
 }
 function analyser(x,y,w,k,col){
  music.meter(spectrum);
  // Non-linear spacing gives the bass octaves more real estate.
  const n=54;
  for(let j=0;j<n;j++){
   let a=Math.floor(2**(j*8.5/n)),b=Math.floor(2**((j+1)*8.5/n)),peak=0;
   for(let i=a;i<=b;i++)peak=Math.max(peak,spectrum[i]);
   let h=k*(3+48*(peak/255)**2);
   rect(x+j*w/n,y-h,w/n*.7,h,col);
   if(h>16*k)rect(x+j*w/n,y-h,w/n*.7,3*k,snow)
  }
 }
 function button(x,y,w,h,label,action,col=cyan){
  let a=w/2-12,b=h*.42;
  poly([x-a+10,y-b,x+a+10,y-b,x+a-10,y+b,x-a-10,y+b],ink);
  line([x-a-10,y+b,x+a-10,y+b],col,4);
  txt(label,x,y,h*.48,snow,'center',w-43);
  target(x-w/2,y-h/2,w,h,action)
 }
 function listing(x,y,w,h,size){
  for(let i=0;i<cuts.length;i++){
   let a=x+14,b=x+w-14,v=y+h*(i+.5),sel=row===i;
   if(sel){
    poly([a,v-.35*h,b+12,v-.49*h,b-17,v+.53*h,a+4,v+.38*h],hot);
    poly([a+6,v-.4*h,b+7,v-.43*h,b-9,v+.39*h,a-9,v+.43*h],gold);
    for(let j=0;j<4;j++){
     let z=h*(.15+.25*spectrum[3+j*6]/255);
     rect(b-size*(1.6-.26*j),v-z/2,size*.16,z,ink)
    }
   }else if(i!==row-1)line([a+9,v+h/2,b-12,v+h/2],'#9a92da45',2);
   txt(stamp(i),a+size*1.13,v,size*.69,sel?ink:i<3?cyan:color[i-3],'center',size*1.7,0,'mono');
   txt((i<3?cuts[i].title:names[i-3]).toUpperCase(),a+size*2.4,v,size,sel?ink:snow,'left',w-size*4.6-32,sel?0:3);
   target(x,y+i*h,w,h,()=>choose(i,i===row?version:0))
  }
 }
 function draw(d,rail){
  const firstTarget=targets.length;
  let h=720+d*2,tall=h>=1380,hero=row-3,col=hero<0?[cyan,hot,gold][row]:color[hero];
  let cut=cuts[row],bgIndex=hero>=0?hero:row===2?6:1;
  let status=!audioCapable?'NO WEB AUDIO':!cut.original&&!cut.play?'TRACK UNAVAILABLE':muted?'MUTED':!prefs.music?'MUSIC AT 0%':!music.running?'TAP FOR SOUND':'';
  if(!status)angle+=Math.min(.08,time-last)*3.49;
  last=time;
  c.save();c.translate(0,-d);
  c.save();c.translate(640,tall?h*.26:h/2);let z=Math.max(1,(tall?h*.57:h)/720);
  c.scale(z,z);c.translate(-640,-360);stage(c,bgIndex,time,.16*sin(time*.3));c.restore();
  rect(0,0,W,h,'#09052666');
  let head=Math.max(126,rail*52);
  let deck=tall?Math.min(1.78,h/1540):Math.min(1.45,h/720);
  // On short phones, reclaim sleeve space for the nine tap targets.
  // Keep the mix controls and song text at full size.
  let compact=touch&&!tall&&innerHeight<520;
  let squeeze=touch&&tall ? .23*clamp((820-innerHeight)/160) : 0;
  let top=tall?head-deck*380*squeeze:(h-720*deck)/2;
  let end=tall?top+deck*620:h;
  if(tall)rect(0,end-10,W,h-end+10,ink);
  else poly([0,0,641,0,568,h,0,h],grad(0,0,600,h,'#120c32f7','#090522ed'));
  let x=tall?640:932,st=tall?deck:1,scale=tall?deck:Math.sqrt(deck);
  let centre=top+(211+190*squeeze)*deck;
  c.save();c.translate(x,centre);rush(0,0,.39);c.restore();
  platter(x,centre,st*(1-squeeze),col);
  rect(tall?0:591,top+336*deck,tall?W:690,Math.max(0,end-top-336*deck),grad(0,top+336*deck,0,top+460*deck,'#0b062500',ink));
  let width=tall?Math.min(1120,550*deck+280):555;
  analyser(x-width/2,top+432*deck,width,st,col);
  let sz=tall?Math.max(1.18,deck*1.15):scale;
  txt(cut.title.toUpperCase(),x,top+474*deck,45*sz,gold,'center',tall?1150:611,6);
  let desc=hero<0?['D   C   A   F   A','MAIN MENU','CHALLENGE STAGES'][row]:
   circuit.stops[hero][5]+' / '+locations[hero].toUpperCase();
  txt(desc+'  •  '+cut.bpm+' BPM',x,top+518*deck,(tall?26:22)*sz,snow,'center',tall?1110:606,2,'mono');
  let mixY=top+576*deck;
  if(hero>=0){
   let gap=tall?408:194,w=tall?200:92,bh=(tall?84:72)*deck;
   for(let dir of [-1,1])button(x+dir*gap,mixY,w,bh,dir<0?'◀':'▶',()=>key(dir<0?'left':'right'),col);
   let {round,low}=music.mixes[version];
   txt((low?'LOW HEALTH ':'ROUND ')+round,x,mixY-7*deck,32*sz,low?'#ff5573':cyan,'center',gap*1.5);
   music.mixes.forEach((mix,i)=>{
    let dx=(mix.round-2)*74+(mix.low?2:-30);
    rect(x+dx*sz,mixY+16*deck,28*sz,5*deck,i===version?gold:mix.low?'#863551':'#37577a')
   })
  }else txt(['FIVE-NOTE SIGNATURE','ORIGINAL MIX','ORIGINAL MIX'][row],x,mixY,26*sz,col,'center',width,0,'mono');
  if(status){
   rect(x-width/2,top+383*deck,width,50*deck,ink);
   txt(status,x,top+408*deck,28*sz,gold,'center',width-20)
  }
  let mainW=tall?1190:535,left=tall?45:36;
  let titleY=tall?head*.48:compact?39:55*scale;
  txt('SOUNDTRACK',left+6,titleY,tall?84:compact?54:67,gold,'left',tall?860:545,9);
  let underline=titleY+(tall?51:compact?31:40);
  line([left,underline,left+mainW,underline-7],hot,7);
  let bottom=tall?Math.min(168,h*.077):81*scale;
  let listY=tall?end+6:compact?78:113*scale,lh=(h-listY-bottom-14)/9;
  listing(left,listY,mainW,lh,Math.min(lh*.56,tall?64:36));
  let by=h-bottom*.54;
  button(left+mainW*.23,by,mainW*.44,bottom*.86,'‹ BACK',()=>key('back'));
  button(left+mainW*.73,by,mainW*.5,bottom*.86,'REPLAY',()=>key('go'),gold);
  if(!tall){
   let hint=hero<0?'↑ ↓ TRACK    ENTER REPLAY    ESC BACK':'↑ ↓ TRACK    ← → MIX    ENTER REPLAY';
   txt(touch?'TAP TRACK  /  TAP AGAIN TO REPLAY':hint,x,by,21,'#e4ddfa','center',605,2,'mono')
  }
  c.restore();
  // The artwork starts at the top of the extended cabinet. Input uses
  // the game's 720-unit centre strip, not the translated canvas origin.
  for(let i=firstTarget;i<targets.length;i++)targets[i].y-=d
 }
 return {open,key,draw,get row(){return row},get version(){return version}}
})();
