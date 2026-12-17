// Original ink-cut display alphabet. Path outlines in a nominal 81×100 pencil box.
const alphabet={
 S:'M-9 94L4 69 12 76 48 72 14 56 4 45 7 21 18 11 61 -1 84 4 76 29 53 23 29 31 72 46 78 58 73 80 57 92 2 105 10 97Z',
 T:'M-10 13L87 -2 77 26 52 29 40 102 11 108 26 32 -10 41 1 32 -16 35Z',
 R:'M1 10L62 0 78 6 84 29 67 50 52 56 82 101 49 97 27 63 24 98 -7 108 4 25 -5 30Z M30 25L29 45 51 34 54 21Z',
 E:'M-6 12L81 0 68 23 32 25 28 41 65 34 57 54 26 61 24 78 71 66 59 96 4 103 -7 97 5 28 -10 32Z',
 C:'M77 -5L74 31 59 23 30 31 23 72 36 77 81 55 64 91 18 104 -3 91 2 33 14 14 45 4 41 11Z',
 O:'M14 13L65 -1 84 8 79 77 64 95 12 106 -2 90 3 32Z M32 31L24 80 51 72 57 23Z',
 D:'M-5 9L47 0 82 16 79 65 58 89 -5 106 5 32 -14 39Z M30 27L24 76 49 64 54 34 43 27Z'
};
function word(s,x,y,sz,fill){
 c.save();c.translate(x,y);c.scale(sz,sz);c.transform(1,0,-.21,1,0,0);c.lineJoin='round';
 for(let [ox,oy,w,col] of [[-3,12,12,ink],[-2,9,7,'#6f1348'],[0,0,8,ink],[0,0,3,snow],[0,0,0,fill]]){
  c.save();c.translate(ox,oy);
  for(let j=0;j<s.length;j++){let ch=s[j],a=new Path2D(alphabet[ch]);c.save();c.rotate(sin(j*15)*.043);
   if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke(a)}c.fillStyle=col;c.fill(a,'evenodd');c.restore();c.translate(ch==='E'?69:81,0)
  }c.restore()
 }c.restore()
}
function logo(x,y,k){
 c.save();c.translate(x,y);c.rotate(-.102);c.scale(k,k);
 poly([-310,52,362,-63,147,5,310,-18,162,42,321,69,-361,125,-154,59],ink);
 poly([-314,104,297,31,261,51,303,56,-370,135,-197,94,-331,111,241,-44],hot);
 poly([-290,143,192,96,73,123,265,112,-104,167,-60,146],cyan);
 word('STREET',-240,-126,1.11,grad(0,0,0,105,'#fffde8','#ffef49','#ffad13','#f66b03'));
 word('CODER',-216,-13,1.23,grad(0,0,0,105,'#ffbf27','#ff621a','#fb133d','#e21260'));
 poly([-310,31,-208,2,-285,35,-248,54,-284,53],gold);
 poly([254,-14,324,4,232,61,286,11],cyan);
 c.restore()
}
function rush(x,y,amt=1,col='#fffed2'){
 c.save();c.translate(x,y);
 for(let i=0;i<63;i++){let a=TAU*(i*.618%1),r=(140+i*13+time*(350+i*2))%860;
  let x=cos(a),y=sin(a);c.globalAlpha=amt*(.15+.58*(i%6)/5)*clamp(r/420);
  poly([x*r,y*r,x*(r+160)-y*4,y*(r+160)+x*4,x*(r+120),y*(r+120)],col)
 }c.restore()
}
function burst(x,y,r,col){
 c.save();c.translate(x,y);
 for(let j=0;j<28;j++){let h=r*(1+.53*cos(j*16));c.rotate(2.4);poly([0,-r*.08,h,0,0,r*.07],col)}
 c.restore()
}
// A slashed wipe through the two layers, not a dissolve: the leaving
// character never shows through the new one's transparent silhouette.
function inkWipe(side,p,previous,incoming){
 if(p>=1){incoming(0);return}
 let x=u=>side?W-u:u,tip=1120*(1-(1-p)**2)-240;
 let cut=[x(tip+144),0,x(tip+16),302,x(tip+70),277,x(tip-154),720];
 function layer(edge,paint){
  c.save();path([x(edge),0,...cut,x(edge),720]);c.clip();paint();c.restore()
 }
 layer(W,previous);
 layer(0,()=>incoming(560*(1-p)**3));
 c.save();region(640*side,0,640,720);
 line(cut,ink,24);line(cut,side?cyan:gold,14);line(cut,snow,5);
 for(let i=0;i<11;i++){
  let y=39+i*61,u=tip+136-y*.4-(i*23%35);
  poly([x(u),y,x(u-140-i%4*40),y+13,x(u-55),y+3],i%2?ink:snow)
 }
 c.restore()
}
// Both sides read down the same bill, half a roster apart.
const bill=[0,3,1,4,2,5];
// Kept warm on the left, cool on the right. Foot heights differ in
// perspective in the supplied plates, so slope the contact shadows to match.
const posterInks=['#c71655','#b71938','#2167be','#dd4624','#4c44ba','#087e92'];
const footSlope=[.067,.096,-.025,-.08,-.11,-.016];
function rollCall(elapsed){
 const beat=.72;
 for(let side=0;side<2;side++){
  let t=elapsed-side*beat;if(t<0)continue;
  let turn=Math.min(2,Math.floor(t/(beat*2))),p=clamp((t-turn*beat*2)/.34);
  let x=side?965:315;
  function poster(n,slide){
   if(n<0)return;
   let j=bill[n+side*3],slope=footSlope[j];
   c.save();
   path(side?[737,0,W,0,W,H,535,H]:[0,0,737,0,535,H,0,H]);c.clip();
   let light=c.createRadialGradient(x,255,52,x,255,534);
   light.addColorStop(0,side?'#94faff':'#ffdf6e');
   light.addColorStop(.47,posterInks[j]);
   light.addColorStop(1,ink);
   rect(0,0,W,H,light);
   burst(x,272,484,'#16073733');rush(x,272,.61);
   rect(0,490,W,230,grad(0,490,0,707,'#09072300',ink));
   c.translate(side?slide:-slide,0);
   // Guido's source has more clear margin above the head and below the boots.
   let h=j===3?670:562;
   c.save();c.transform(1,slope,0,.064,x,568-150*Math.abs(slope));circle(0,0,204,ink);c.restore();
   full(posters[j],x,292,h,!side);
   c.restore()
  }
  inkWipe(side,p,()=>poster(turn-1,0),slide=>poster(turn,slide))
  // Stamp each name in one piece, just behind the slash.
  let a=clamp((p-.24)*2.1);
  c.save();c.translate((side?965:287)+(side?96:-96)*(1-a)**2,0);
  c.globalAlpha=a;
  poly([-280,586,277,571,234,588,282,627,-294,634,-232,613],ink);
  poly([-239,635,261,627,161,636,202,638,-266,641],side?cyan:gold);
  txt(names[bill[turn+side*3]].toUpperCase(),0,606,43,snow,'center',451);
  c.restore()
 }
 poly([714,0,783,0,656,295,751,243,552,720,491,720,607,397,523,443],ink);
 poly([734,0,765,0,633,331,720,281,520,720,635,360,554,407],gold);
 poly([743,0,755,0,620,345,695,308,564,604,646,346,572,390],snow)
}
// Use the same drawability test as full(). On a cold Chromium start, waiting
// for six decode() promises can hang even with every complete bitmap available.
function intro(){
 let count=posters.filter(ready).length;
 let waiting=age>=.86&&age<5.74&&count<posters.length;
 if(waiting){
  // Hold only the scene clock; the background, cursor and input stay live.
  // Bypass the roll call for a broken image or ten seconds of startup.
  let failed=posters.some(image=>image.complete&&!ready(image));
  age=failed||time>=10?5.74:.86
 }
 let t=age;
 if(t>=6.9){change('menu');menu();return}
 stage(c,1,time,clamp(t/4));rect(0,0,W,H,'#0804246c');rush(640,359);
 if(t<1.16){
 c.save();c.translate(640,360);let scale=1+5*clamp(t-.9)**2;c.scale(scale,scale);
 poly([-760,-66,760,-112,760,74,-760,120],ink);
 txt('> '+('run street_coder').slice(0,Math.ceil(t*20))+(time%.6<.34?'_':' '),0,0,62,cyan,'center',1030,0,'mono');
 // Once the prompt has held, keep all six lit through the zoom out.
 if(waiting||time>t+.05)for(let i=0;i<posters.length;i++){
  let x=-345+i*117;
  poly([x,44,x+106,44,x+100,58,x-6,58],i<count?cyan:'#453866');
  if(i===count){
   let a=x+86*(.5-.5*cos(time*7));
   poly([a,44,a+20,44,a+14,58,a-6,58],gold)
  }
 }
 c.restore()
 }else if(t<5.74)rollCall(t-1.16);
 else{let p=t-5.74;burst(640,340,440*p,'#ff17714d');logo(640,330,.15+1.37*(1-(1-clamp(p*3))**4));if(p<.25){c.globalAlpha=1-4*p;rect(0,0,W,H,snow);c.globalAlpha=1}}
 txt('SKIP  ›',1198,677,22,snow,'right',130,5,'mono');target(0,0,W,H,()=>change('menu'));
 poly([47,648,328,648,307,707,26,707],ink);
 poly([40,648,46,648,26,707,20,707],cyan);
 txt(introSound&&!muted?'♪  SOUND ON':touch?'♪  ENABLE SOUND':'M  •  ENABLE SOUND',177,674,23,cyan,'center',244,0,'mono');
 target(20,625,316,95,()=>onKey('mute'))
}
const menuOpts=['NEW GAME','PRACTICE','ARTWORK','SETTINGS'];
function menuPoster(side){
 // Left steps at 10, 30, 50… seconds; right steps at 20, 40, 60…
 let t=age+(side?0:10),turn=Math.floor(t/20);
 function hero(n,slide){
  let j=bill[(n+side*3)%bill.length],h=j===3?1180:1040;
  let x=122+(face[j][0]-.5)*h*2/3-slide;
  let y=66+h*(j===3?.41:.5)+sin(time*2+side*.6)*5;
  full(posters[j],side?W-x:x,y,h,!side)
 }
 if(!turn)hero(0,250*clamp(1-age*2)**3);
 else inkWipe(side,clamp((t%20)/.62),()=>hero(turn-1,0),slide=>hero(turn,slide))
}
function menuTopThree(x,y,scale=1){
 let table=typeof highScores==='undefined'?[]:highScores;
 c.save();c.translate(x,y);c.scale(scale,scale);
 poly([5,5,17,13,24,0,31,13,43,5,38,24,10,24],gold);
 rect(10,27,28,3,gold);
 txt('ALL-TIME TOP 3',60,18,28,gold,'left',231,5);
 poly([0,40,298,35,267,40,288,41,5,43],hot);
 for(let i=0;i<3;i++){
  let row=table[i],v=66+i*37,col=[gold,snow,'#ff9955'][i];
  poly([7,v-14,44,v-14,37,v+14,0,v+14],col);
  txt(String(i+1),22,v,24,ink);
  txt(row?row.initials:'---',66,v,29,row?cyan:'#aa9fc8','left',92,3,'mono');
  txt(row?pad(row.score):'------',289,v,29,row?snow:'#aa9fc8','right',149,3,'mono')
 }
 c.restore()
}
function menu(){
 stage(c,1,time,sin(time*.27)*.5);rect(0,0,W,H,'#10092269');
 poly([0,0,548,0,314,720,0,720],grad(0,120,460,580,'#ed154bd9','#55124fa6','#15083850'));
 poly([796,0,1280,0,1280,720,904,720],grad(900,140,1280,530,'#1437b4aa','#7942b993','#36227344'));
 rush(640,270,.6);
 menuPoster(0);menuPoster(1);
 rect(0,460,W,260,grad(0,460,0,720,'#10062100','#080323c0',ink));
 logo(639,194+5*sin(time*2.2),1.05);
 for(let i=0;i<menuOpts.length;i++){
 let y=410+i*64,active=menuPos===i;
 if(active){
  let dx=sin(time*7)*5;
  poly([433,y-18,861,y-35,810,y-21,867,y+18,410,y+29,460,y+8],hot);
  poly([413,y-19,857,y-25,830,y-8,862,y+17,387,y+25,430,y+6],gold);
  poly([365+dx,y-18,397+dx,y,358+dx,y+20],gold)
 }
 txt(menuOpts[i],640,y,active?48:38,active?ink:snow,'center',420,active?0:7);
 target(350,y-32,533,64,()=>{menuPos=i;onKey('go')},()=>{if(menuPos!==i){menuPos=i;sfx('cursor')}})
 }
 txt(touch?'TAP TO CHOOSE':'↑ ↓  CHOOSE     ENTER  START',640,675,20,'#e3d9ff','center',620,3,'mono');
 if(typeof menuTopOnTrim==='undefined'||!menuTopOnTrim())menuTopThree(34,534);
 if(secret)txt('GOD MODE?  NICE TRY.',1240,675,18,cyan,'right',300,3,'mono')
}
// Oversize character bill on the left; let the casting hand break the ink edge.
function selectHero(j){
 let col=color[j],ease=1-clamp((time-switchTime)*3.6);
 c.save();path([0,0,544,0,393,590,0,590]);c.clip();
 stage(c,j,time,.1);rect(0,0,556,600,grad(0,0,410,483,col+'75',col+'b7',ink));
 burst(205,264,449,'#14103638');rush(198,230,.66);stripes();c.restore();
 poly([531,0,556,0,482,208,523,174,393,594,330,594,468,242,429,282],ink);
 poly([537,0,549,0,464,232,507,193,372,590,449,257,419,287],col);
 let [x,top,h]=[[271,10,960],[233,10,1030],[215,6,1018],[196,-69,1154],[215,0,816],[217,10,1040]][j];
 c.save();path([0,0,582,0,582,329,521,395,469,523,0,562]);c.clip();
 full(posters[j],x-ease**3*196,top+h*.5+sin(time*2.2)*3,h,true);c.restore();
}
function fighterName(j){
 let col=color[j],k=kits[j];
 poly([0,481,474,439,517,464,467,573,0,601],col);
 poly([0,466,526,439,482,486,527,479,486,524,486,579,0,595],ink);
 c.save();c.translate(245,495);c.rotate(-.045);
 txt(names[j].toUpperCase(),3,5,52,hot,'center',451,8);
 txt(names[j].toUpperCase(),0,0,52,snow,'center',451);
 txt(k[0]+'  /  '+k[1].toUpperCase(),-4,55,25,col,'center',444,0,'mono');c.restore();
}
function selectPhoto(n,u,y,scale){
 let active=selected===n,col=color[n];
  c.save();c.translate(u,y);c.scale(scale,scale);c.transform(1,0,-.16,1,0,0);
  rect(-6,-6,122,139,ink);
  rect(-4,-4,118,135,active?gold:'#626093');
  rect(0,0,110,127,active?col:'#422f5e');
  c.transform(1,0,.16,1,0,0);path([0,0,110,0,90,127,-20,127]);c.clip();
  faceAt(n,-20,1,130,127,false,1.09);
  if(!active)rect(-24,0,145,130,'#150c323d');
  c.restore();
  if(active){
   c.save();c.translate(u,y);c.scale(scale,scale);
   poly([7,106,85,106,75,144,-6,144],gold);
   txt('1P',39,125,30,ink);c.restore()
  }
}
// Tall phones get a full-width map above two rows of portraits, rather than
// asking a thumb to pick one of six tiny photos inside the landscape frame.
function tallSelect(d,rail){
 let j=selected,col=color[j],k=kits[j],room=d-rail;
 let h=Math.min(1,d/620),cy=720+d*.5;
 let seam=clamp(654-room,15,125),mapH=Math.min(724,room+seam);
 rect(0,-d,W,H+2*d,grad(0,-d,0,H+d,ink,'#281344',ink));
 circuit.selectionMap(0,seam-mapH,1,mapH/640);
 let titleY=seam-mapH-Math.min(rail*.49,rail-49);
 poly([0,titleY-57,824,titleY-64,710,titleY+45,0,titleY+59],hot);
 poly([0,titleY-65,880,titleY-82,759,titleY+19,0,titleY+44],ink);
 txt(practice?'PRACTICE':'PLAYER SELECT',70,titleY-5,81,gold,'left',720);
 let scale=(732-seam)/593;
 c.save();region(0,seam,679,732-seam);c.translate(0,seam);c.scale(1.23,scale);
 selectHero(j);fighterName(j);c.restore();
 rect(0,seam-7,W,9,cyan);
 for(let i=0;i<6;i++){
  let x=693+i%3*194,y=seam+33+Math.floor(i/3)*206,active=i===j;
  selectPhoto(i,x,y-(active?10:0),1.40);
  target(x-44,y-19,194,206,()=>active?onKey('go'):pick(i))
 }
 let gap=(730-seam-445)/3;
 for(let i=0;i<3;i++){
  let y=seam+438+gap*(i+.5),accent=i===2?gold:snow;
  c.save();c.translate(690,y);c.scale(1.33,1.33);keyCap('JKL'[i],0,0,accent);c.restore();
  txt(k[i+2].toUpperCase(),738,y,42,accent,'left',513)
 }
 rect(0,731,W,5,col);
 k[5].split(/ (?=K )/).forEach((s,i)=>txt(s,640,cy+(-243+66*i)*h,52*h,snow,'center',1160,4));
 for(let n=0;n<3;n++){
  let x=640+(n-1)*354,r=123*h;
  circle(x,cy+11,r,ink);circle(x,cy,r,n===1?gold:hot);ring(x,cy,r-8,snow,3);
  txt(n===1?practice?'LESSONS':'FIGHT':n?'›':'‹',x,cy,(n===1?62:118)*h,ink,'center',189*h);
  target(x-r,cy-r,2*r,2*r,()=>onKey(['left','go','right'][n]))
 }
 if(practice)trimButton(900,cy+218*h,543,140*h,touch?'FREE SPAR':'K  FREE SPAR',()=>onKey('k'));
 trimButton(practice?358:640,cy+218*h,441,140*h,'‹ BACK',()=>onKey('back'))
}
function selectScreen(){
 let j=selected,col=color[j],k=kits[j];
 rect(0,0,W,H,ink);
 circuit.selectionMap();selectHero(j);
 // The map doubles as the selection cursor; the roster stays a single touch row.
 poly([546,0,953,0,906,50,565,66,510,74],ink);
 poly([525,64,933,44,884,54,909,56,510,74],hot);
 txt(practice?'PRACTICE':'PLAYER SELECT',724,29,38,gold,'center',337);
 poly([434,430,1280,399,1280,604,327,604],grad(487,393,547,555,'#190f42',ink));
 line([428,426,1280,400],cyan,5);
 for(let n=0;n<6;n++){
  let active=j===n,u=539+n*119,y=451-(active?15:0);
  selectPhoto(n,u,y,1);
  target(u-16,424,119,163,()=>{if(active)onKey('go');else pick(n)})
 }
 fighterName(j);
 rect(0,594,W,126,ink);rect(0,596,W,3,col);
 for(let n=0;n<3;n++){
  let u=205+n*266;
  keyCap('JKL'[n],u,633,n===2?gold:snow);
  txt(k[n+2].toUpperCase(),u+32,634,27,n===2?gold:snow,'left',206)
 }
 txt(k[5],569,689,22,cyan,'center',812,0,'mono');
 txt('‹ BACK',83,657,30,snow,'center',118);target(0,600,156,120,()=>onKey('back'));
 if(practice){
  poly([985,605,1264,605,1245,654,966,654],'#473060');
  txt(touch?'FREE SPAR':'K  FREE SPAR',1113,631,28,snow,'center',233);
  target(962,600,314,57,()=>onKey('k'))
 }else txt(touch?'TAP TO CHOOSE':'←  →  CHOOSE',1110,621,21,snow,'center',264,0,'mono');
 let y=practice?687:674;
 poly([989,y-28,1260,y-28,1240,y+24,968,y+24],gold);
 txt(practice?(touch?'LESSONS  ›':'ENTER  LESSONS  ›'):touch?'FIGHT  ›':'ENTER  FIGHT  ›',1113,y,practice?27:30,ink,'center',234);
 target(966,practice?657:636,314,practice?63:84,()=>onKey('go'))
}
function keyCap(key,x,y,col=gold){
 let w=Math.max(38,key.length*15+16);
 c.save();c.translate(x,y);c.transform(1,0,-.1,1,0,0);rect(-w/2-2,-20,w+4,43,ink);rect(-w/2,-18,w,36,col);txt(key,0,1,23,ink,'center',w-4,0,'mono');c.restore()
}
const locations=['Engine Tower','Bell After Dark','Compiler Quay','Python Canal','Polar Kernel','Tranquility'];
function versus(){
 let clock=age-(practice?0:circuit.travelTime);
 if(clock<0){
  let from=level?tour[level-1]:selected;
  let p=clamp((age-.34)/1.42);
  if(!tookOff&&p>0){tookOff=true;sfx('depart',circuit.stops[from][0]/800-.8,selected)}
  if(!landed&&p===1){landed=true;sfx('arrive',circuit.stops[enemy][0]/800-.8,enemy)}
  flightMap(from,enemy,p*p*(3-2*p));return
 }
 let t=clamp(clock*2),s=1-(1-t)**4;
 stage(c,enemy,time,0);rect(0,0,W,H,'#10092d8a');
 for(let a of [0,1]){let j=a?enemy:selected,dx=(a?1:-1)*660*(1-s);
 c.save();c.translate(dx,0);
 poly(a?[815,0,1280,0,1280,720,514,720]:[0,0,763,0,468,720,0,720],grad(0,80,0,570,color[j]+'ae',ink));
 full(posters[j],a?1040:248,j===3?608:622,j===3?1350:1108,!a);
 let x=a?980:297;poly([x-313,496,x+339,460,x+298,590,x-349,605],ink);
 txt(names[j].toUpperCase(),x,534,54,snow,'center',512);
 c.restore()}
 rush(640,350,.57);if(clock>.27){
 burst(640,315,144,'#100629');txt('VS',634,321,135,gold,'center',244,13);
 rect(0,608,1280,112,ink);txt((practice?'PRACTICE':'FIGHT '+(level+1))+'  /  '+locations[enemy].toUpperCase(),640,659,35,snow)
 }
 let wait=practice?2.25:1.6;
 if(clock>wait&&loadedPair())startFight();
 else if(clock>wait-.05){
  let pending=[selected,enemy].flatMap(index=>reels[ids[index]]?.pages||[]);
  let progress=pending.filter(img=>img.decoded&&ready(img)).length;
  let status=pending.some(missingPage)?'LOAD FAILED  ›  RETRY':'LOADING  '+progress+' / '+pending.length;
  txt(status,640,701,20,gold,'center',410,0,'mono');
  txt('‹  BACK',32,667,25,snow,'left');target(0,609,207,111,leave)
 }
}
