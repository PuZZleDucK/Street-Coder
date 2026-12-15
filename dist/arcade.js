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
function intro(){
 let t=age;
 if(t>5.5){change('menu');return}
 stage(c,1,time,clamp(t/4));rect(0,0,W,H,'#0804246c');rush(640,359);
 if(t<1.28){
 c.save();c.translate(640,360);let scale=1+4*clamp(t-1)**2;c.scale(scale,scale);
 poly([-760,-66,760,-112,760,74,-760,120],ink);
 txt('> '+('run street_coder').slice(0,Math.ceil(t*20))+(t%.35<.2?'_':''),0,0,62,cyan,'center',1030,0,'mono');c.restore()
 }else if(t<3.9){
 let j=Math.floor((t-1.28)/.865);j=Math.min(j,2);
 let p=(t-1.28)/.865-j, z=440*Math.pow(1-clamp(p*3),4);
 for(let n=0;n<2;n++){c.save();let dir=n?1:-1,ix=[[0,4],[3,2],[1,5]][j][n];
 c.translate(640,360);if(!n)c.scale(-1,1);
 path([-138,360,85,-330,700,-360,700,360]);c.clip();
 rect(-155,-360,840,720,grad(0,-360,500,350,color[ix],ink));rush(100,-20,.6);
 faceAt(ix,-156+z, -285-50*p,960,825,false,1.29);c.restore()}
 line([732,0,507,720],gold,14);
 if(p>.58)burst(618,330,130*(p-.58)*2,snow)
 }else{let p=t-3.9;burst(640,340,440*p,'#ff17714d');logo(640,330,.15+1.37*(1-(1-clamp(p*3))**4));if(p<.25){c.globalAlpha=1-4*p;rect(0,0,W,H,snow);c.globalAlpha=1}}
 txt('SKIP  ›',1198,677,22,snow,'right',130,5,'mono');target(0,0,W,H,()=>change('menu'));
 poly([47,639,328,639,307,707,26,707],ink);
 txt(introSound&&!muted?'♪  SOUND ON':touch?'♪  ENABLE SOUND':'M  •  ENABLE SOUND',177,674,23,cyan,'center',244,0,'mono');
 target(25,625,311,95,()=>onKey('mute'))
}
const menuOpts=['NEW GAME','PRACTICE','ARTWORK'];
function menu(){
 stage(c,1,time,sin(time*.27)*.5);rect(0,0,W,H,'#10092269');
 poly([0,0,548,0,314,720,0,720],grad(0,120,460,580,'#ed154bd9','#55124fa6','#15083850'));
 poly([796,0,1280,0,1280,720,904,720],grad(900,140,1280,530,'#1437b4aa','#7942b993','#36227344'));
 rush(640,270,.6);
 let sl=clamp(1-age*2)**3*250;
 full(posters[0],103-sl,565+sin(time*2)*5,1134,true);
 full(posters[4],1203+sl,563+sin(time*2+.6)*5,1127);
 rect(0,460,W,260,grad(0,460,0,720,'#10062100','#080323c0',ink));
 logo(639,218+6*sin(time*2.2),1.17);
 for(let i=0;i<menuOpts.length;i++){
 let y=450+i*63,active=menuPos===i;
 if(active){
  let dx=sin(time*7)*5;
  poly([433,y-18,861,y-35,810,y-21,867,y+18,410,y+29,460,y+8],hot);
  poly([413,y-19,857,y-25,830,y-8,862,y+17,387,y+25,430,y+6],gold);
  poly([365+dx,y-18,397+dx,y,358+dx,y+20],gold)
 }
 txt(menuOpts[i],640,y,active?48:38,active?ink:snow,'center',420,active?0:7);
 target(392,y-31,491,62,()=>{menuPos=i;onKey('go')},()=>{if(menuPos!==i){menuPos=i;sfx('cursor')}})
 }
 txt('↑ ↓  CHOOSE     ENTER  START',640,675,20,'#e3d9ff','center',620,3,'mono');
 if(best)txt('HI   '+pad(best),43,671,22,gold,'left',255,4,'mono');
 if(secret)txt('GOD MODE?  NICE TRY.',1240,675,18,cyan,'right',300,3,'mono')
}
function selectScreen(){
 let j=selected,col=color[j],k=kits[j],d=clamp((time-switchTime)*3);
 stage(c,j,time,.1);rect(0,0,W,H,'#0c0826b5');
 poly([0,0,710,0,430,720,0,720],grad(290,0,368,700,ink,col,ink));stripes();rush(293,256,.48);
 let h=(j===3?665:594)+sin(time*3)*6;
 full(posters[j],313-(1-d)**4*155,j===3?365:369,h,true);
 txt(practice?'PRACTICE':'PLAYER SELECT',59,58,57,gold,'left',583,10);
 poly([585,89,1280,58,1280,180,562,181],ink);
 txt(names[j].toUpperCase(),629,129,63,snow,'left',591);
 txt(k[0],629,209,26,col,'left',325,5,'mono');txt(k[1].toUpperCase(),1222,209,24,gold,'right',236,5);
 for(let n=0;n<3;n++){
  let y=276+n*50;keyCap('JKL'[n],649,y,n===2?gold:snow);
  txt(k[n+2].toUpperCase(),694,y,32,snow,'left',463,6)
 }
 txt(k[5],627,435,23,snow,'left',611,5,'mono');
 for(let n=0;n<6;n++){
  let x=569+n*108,y=507-(j===n?17:0);
  c.save();c.translate(x,y);c.transform(1,0,-.19,1,0,0);
  rect(-4,-4,106,121,j===n?gold:ink);
  rect(0,0,98,113,j===n?col:'#422f5e');
  c.transform(1,0,.19,1,0,0);path([0,0,98,0,77,113,-21,113]);c.clip();faceAt(n,-20,1,118,119,false,1.11);
  if(j!==n)rect(-25,0,145,115,'#150c323d');
  c.restore();
  if(j===n)txt('1P',x+36,y+112,25,gold,'center',62,6)
  target(x-20,481,108,150,()=>{if(j===n)onKey('go');else pick(n)})
 }
 txt('‹  BACK',60,672,23,snow,'left',180,5,'mono');target(12,633,200,87,()=>onKey('back'));
 if(practice){
  poly([565,645,909,645,882,699,540,699],ink);txt(touch?'FREE SPAR':'K   FREE SPAR',723,672,27,cyan,'center',292);
  target(526,638,359,79,()=>onKey('k'))
 }else txt('←  →  CHOOSE',587,672,22,snow,'left',240,6,'mono');
 poly([916,645,1227,645,1200,699,891,699],gold);
 txt(practice?(touch?'LESSONS  ›':'ENTER   LESSONS  ›'):'FIGHT   ›',1056,673,practice&&!touch?27:36,ink,'center',282);target(889,637,358,78,()=>onKey('go'))
}
function keyCap(key,x,y,col=gold){
 let w=Math.max(38,key.length*15+16);
 c.save();c.translate(x,y);c.transform(1,0,-.1,1,0,0);rect(-w/2-2,-20,w+4,43,ink);rect(-w/2,-18,w,36,col);txt(key,0,1,23,ink,'center',w-4,0,'mono');c.restore()
}
const locations=['Engine Tower','Bell After Dark','Compiler Quay','Python Canal','Polar Kernel','Tranquility'];
function versus(){
 let t=clamp(age*2),s=1-(1-t)**4;
 stage(c,enemy,time,0);rect(0,0,W,H,'#10092d8a');
 for(let a of [0,1]){let j=a?enemy:selected,dx=(a?1:-1)*660*(1-s);
 c.save();c.translate(dx,0);
 poly(a?[815,0,1280,0,1280,720,514,720]:[0,0,763,0,468,720,0,720],grad(0,80,0,570,color[j]+'ae',ink));
 full(posters[j],a?1040:248,j===3?608:622,j===3?1350:1108,!a);
 let x=a?980:297;poly([x-313,496,x+339,460,x+298,590,x-349,605],ink);
 txt(names[j].toUpperCase(),x,534,54,snow,'center',512);
 c.restore()}
 rush(640,350,.57);if(age>.27){
 burst(640,315,144,'#100629');txt('VS',634,321,135,gold,'center',244,13);
 rect(0,608,1280,112,ink);txt((practice?'PRACTICE':'FIGHT '+(level+1))+'  /  '+locations[enemy].toUpperCase(),640,659,35,snow)
 }
 if(age>2.25&&loadedPair())startFight();
 else if(age>2.2){
  let pending=[selected,enemy].flatMap(index=>reels[ids[index]]?.pages||[]);
  let progress=pending.filter(img=>img.decoded&&ready(img)).length;
  let status=pending.some(missingPage)?'LOAD FAILED  ›  RETRY':'LOADING  '+progress+' / '+pending.length;
  txt(status,640,701,20,gold,'center',410,0,'mono');
  txt('‹  BACK',32,667,25,snow,'left');target(0,609,207,111,leave)
 }
}
