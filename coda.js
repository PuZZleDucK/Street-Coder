'use strict';
// Cut the missing letters in the same 81 x 100 box as arcade.js.
Object.assign(alphabet,{
 H:'M4 12L35 0 30 40 49 35 54 8 81 -3 66 99 39 106 46 61 26 67 22 96 -5 106 9 18 1 25Z',
 A:'M-6 106L31 9 75 -4 64 9 70 101 45 97 44 78 27 83 20 99Z M32 60L45 55 45 27Z',
 M:'M1 10L27 -1 40 38 60 4 77 0 70 100 45 106 52 57 34 79 24 55 22 99 3 105 9 16Z',
 P:'M5 6L60 -1 76 13 72 51 55 65 27 71 22 96 -3 107 12 19 5 25Z M32 24L29 48 50 41 54 21Z',
 I:'M4 9L81 -5 74 20 57 24 50 73 73 65 63 97 -5 105 1 81 19 78 28 28 1 37 9 17 1 21Z',
 N:'M-2 10L22 -1 49 45 54 6 85 -1 69 107 49 98 24 59 19 95 -3 105 9 18Z'
});

// The ending theme is 102 bpm. Punch the title, light the five wins, then let
// the winner's last trick play out. age drives the entire sequence; no timers.
function coda(){
 const j=selected,col=color[j],beat=age*102/60,phase=beat*TAU;
 const stories=[
  ['Ada punched a waltz into the cards.','By midnight, even the gears danced.'],
  ['Dennis returned the trophy by value.','Now everyone has a copy.'],
  ['Grace set the last moth free.','It moved into the high score sign.'],
  duckMode?['Guido tried duck typing.','Nobody spotted the python.']:
           ['Guido taught his python to yield.','The ducks got across the road.'],
  ['Linus merged the last two branches.','The whole colony made it home.'],
  ['Margaret put the prize in orbit.','First trophy on the Moon.']
 ];
 const rise=t=>1-clamp(1-t)**3;
 function star(x,y,r,fill){
  let p=[];
  for(let i=0;i<10;i++){let a=i*PI/5,d=i%2?r*.47:r;p.push(x+sin(a)*d,y-cos(a)*d)}
  shape(p,fill,ink,4)
 }
 function cup(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);
  for(let d of [-1,1]){
   let pts=[26*d,-30,50*d,-30,44*d,-6,18*d,9];
   line(pts,ink,14);line(pts,gold,7)
  }
  shape([-38,-43,38,-43,27,2,8,18,8,32,26,38,26,47,-26,47,-26,38,-8,32,-8,18,-27,2],grad(-34,0,33,0,'#ff9017',snow,gold,'#ff7d0d',gold),ink,5);
  rect(-36,-42,72,6,snow);star(0,-12,16,hot);c.restore()
 }
 // Each miniature plays in the space between the title and the captions.
 function show(){
  let t=beat;
  if(j===0){
   for(let n=-2;n<=2;n++){
    let pts=[];
    for(let a=-320;a<=320;a+=10)pts.push(a,n*17+sin(a*.016+t*2)*15);
    line(pts,'#fcd690ab',2)
   }
   for(let n=0;n<7;n++){
    let x=310-((n*90+t*90)%630),y=sin(x*.016+t*2)*15-17*Math.round(1.6*sin(x*.025+t));
    c.save();c.translate(x,y);c.rotate(.22*sin(t*3+n));
    if(x>0)card(0,0);
    else {circle(-6,10,11,gold);line([2,9,2,-26,15,-18,15,-9],gold,6)}
    c.restore()
   }
   shine(0,0,54+12*cos(phase),col);txt('G',0,0,57,snow,'center',50,8)
  }else if(j===1){
   for(let i of [-2,2,-1,1,0]){
    let p=rise((t-.55)*.55),y=-13*sin(p*PI)-5*sin(phase*.5+i);
    cup(i*122*p,y,1.2-.2*Math.abs(i));
   }
  }else if(j===2){
   let x=sin(t*1.3)*269,y=61*cos(t*1.3);
   txt('HIGH SCORE',0,0,65,cyan,'center',444,12,'mono');
   for(let d of [-1,1])for(let n=-5;n<=5;n++)circle(n*45,d*46,4,n*45<x?gold:snow);
   c.save();c.translate(x-23,y);c.rotate(.43*cos(t*1.3));debugMoth(age);c.restore()
  }else if(j===3){
   for(let n=-6;n<=6;n++)poly([n*47-13,41,n*47+18,41,n*47+1,58,n*47-30,58],'#fff4d577');
   pythonEnding(t);
   for(let n=0;n<3;n++){
    let p=(n/3+t/6)%1;
    duck(-52+p*370,12*cos(phase+n)+12,1.38*rise(8*Math.min(p,1-p)))
   }
  }else if(j===4){
   for(let d of [-1,1]){
    cable([d*300,-39,d*185,-39,d*117,28,0,28],d<0?mainline:topic,7);
    commit(d*184,-39,11,d<0?mainline:topic);
   }
   for(let n=-2;n<=2;n++){
    let a=rise((t-.3)*.42),x=n*(137-62*a),y=21-60*(1-a)-20*Math.abs(sin(t*PI+n));
    c.save();c.translate(x,y);c.rotate(.18*sin(t*PI+n));
    for(let d of [-1,1]){circle(12*d,28,8,'#ff913b');line([16*d,4,32*d,12*sin(phase+n)],ink,10)}
    circle(0,8,24,ink);circle(0,10,17,snow);circle(0,-17,21,ink);
    for(let d of [-1,1]){circle(7*d,-16,7,snow);circle(7*d,-16,3,ink)}
    poly([-8,-11,8,-11,0,-3],gold);rect(-20,-2,40,7,color[n+2]);c.restore()
   }
  }else{
   let p=rise((t-.4)*.28),x=(p-1)*245,y=-42+53*p;
   poly([-315,68,-125,40,60,39,130,32,190,51,305,68],grad(0,32,0,66,snow,'#7879bb','#363368'));
   for(let n=0;n<9;n++)rect(193*cos(n*22),51+8*sin(n*7),21,4,'#484178');
   for(let n=-10;n<=10;n++)circle(x+n*15,47-24*Math.abs(sin(n*74+phase*.28)),5*(1-p),snow);
   if(p<1)shine(x,y+28,59*(1-p),cyan);
   cup(x,y,.77);
   let r=15*clamp(cos(phase*.5))*p;
   poly([x+23,y-32-r,x+25,y-30,x+23+r,y-28,x+25,y-26,x+23,y-25+r,x+21,y-26,x+23-r,y-28,x+21,y-30],snow);
   let h=rise((t-2.35)*1.6);line([108,37,108,37-h*108],snow,4);
   poly([108,37-h*108,183,37-h*102+4*sin(phase),183,37-h*62+4*sin(phase),108,37-h*67],hot);
   if(h>.9)txt('</>',145,-47,28,snow,'center',59,0,'mono')
  }
 }
 stage(c,j,time,.35*sin(age*.4));rect(0,0,W,H,grad(0,0,1060,0,ink+'dc',ink+'97',col+'66'));
 let x=1010,y=218;
 shine(x,y,494,col);burst(x,y,447,'#ffcf673f');rush(x,y,.48);
 for(let i=0;i<115;i++){
  let X=(973*i+40*sin(age+i))%1360,Y=(655*i+age*(114+i%5*16))%755;
  if(X<720&&Y>180)continue;
  c.save();c.translate(X,Y);c.rotate(age*3+i);rect(-4,-7,8*cos(age*5+i),14,i%3?gold:col);c.restore()
 }
 let h=[1340,1340,1190,1590,1340,1340][j],dx=255*(1-rise(beat*1.4));
 let headY=[143,159,150,161,143,143][j];
 full(posters[j],x+dx+(j===2?87:0),h*(.5-face[j][1])+headY+5*sin(phase*.25),h);
 // Rising marquee and the five opponents of the tour.
 c.save();c.translate(372,133);c.rotate(-.064);
 let z=1+.35*(1-rise(beat*2));c.scale(z,z);
 poly([-402,15,336,-16,302,10,418,0,226,53,350,55,-365,86,-264,51,-429,67],hot);
 poly([-411,100,-181,63,310,66,24,90,81,72],cyan);
 word('CHAMPION',-319,-53,1.035,grad(0,0,0,108,snow,gold,'#ffb723','#ff6525'));
 for(let i=-2;i<=2;i++){
  let p=clamp((beat-.2*(i+2))*3),r=i===0?30:24;
  star(i*80,-90,r*(.62+p*.38+.42*sin(p*PI)),p?gold:ink);
  if(p>0&&p<1)shine(i*80,-90,48*sin(p*PI),snow)
 }
 c.restore();
 c.save();c.translate(358,328);c.globalAlpha=rise(beat*1.7);show();c.restore();
 poly([0,439,780,404,702,585,0,595],ink+'ea');
 for(let n=0;n<2;n++){
  let p=rise((beat-.66-2.05*n)*1.7);
  c.save();c.globalAlpha=p;
  txt(stories[j][n],358-66*(1-p),469+n*58,35,n?gold:snow,'center',665,0,'mono');c.restore()
 }
 c.save();c.translate(1005,499);c.rotate(-.064);
 poly([-304,-26,337,-53,307,21,-298,52,-231,10],col);
 poly([-292,-35,304,-34,322,32,-306,34,-243,7],ink);
 txt(names[j].toUpperCase(),-11,1,49,snow,'center',497);c.restore();
 poly([0,583,W,572,W,H,0,H],ink);line([0,582,W,571],gold,5);
 for(let [X,label,value] of [[190,'SCORE',pad(score)],[501,'BEST CHAIN','× '+runChain]]){
  txt(label,X,616,25,snow,'center',272,0,'mono');txt(value,X,668,55,cyan,'center',282,0,'mono')
 }
 poly([752,612,1234,597,1195,678,713,694],hot);
 poly([744,604,1226,590,1187,670,705,686],gold);
 if(!touch)keyCap('ENTER',805,642,snow);
 txt(scoreRank()?'ENTER INITIALS  ›':'MAIN MENU   ›',touch?966:1028,639,42,ink,'center',touch?390:302);
 target(690,581,565,136,()=>onKey('go'))
}
