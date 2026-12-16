// User interface lives outside the simulation. All positions are in the same
// 1280 × 720 space as combat. Tall screens put the controls on the backglass.
function labButton(x,y,w,h,label,run,fill=ink,fg=snow,size=23){
 if(touch)label=label.replace(/^(?:[FICRV]|ENTER)  +|  +[PR]$/g,'');
 if(touch&&h===47)h=59;
 let l=x-w*.5,r=x+w*.5,t=y-h*.5,b=y+h*.5;
 poly([l+11,t,r,t,r-11,b,l,b],fill);
 txt(label,x,y+1,size,fg,'center',w-28);
 target(l,t,w,h,run)
}
function labMeter(f,left){
 c.save();
 if(!left){c.translate(W,0);c.scale(-1,1)}
 let col=left?color[f.i]:gold;
 poly([0,112,344,112,310,171,0,171],ink);
 rect(11,118,53,48,col);
 if(left)faceAt(f.i,11,118,53,48,true);
 else drawDummy.face(11,118,53,48,false);
 rect(72,125,246,12,'#531535');rect(72,125,f.bar*2.46,12,hot);
 rect(72,125,Math.max(0,f.hp)*2.46,12,grad(0,125,0,137,snow,gold,'#ff892c'));
 for(let j=1;j<10;j++)rect(72+j*24.6,125,2,12,ink+'88');
 if(left){
  rect(72,143,162,8,'#332356');rect(72,143,f.meter*1.62,8,cyan);
  rect(72,155,162,5,'#332356');rect(72,155,Math.min(f.heat,100)*1.62,5,f.heat>67?hot:gold);
  txt(f.meter>=100?'MAX':Math.floor(f.meter)+'%',267,153,18,cyan,'center',58)
 }
 c.restore();
 if(!left){
  let msg=f.pose==='F'?'OFFLINE':f.shield?'FIREWALL':f.slow?'SLOWED':f.marks&&selected===1?'* MARKED':f.marks?f.marks+' PINNED':f.guard?'GUARDING':'TEST BOT';
  txt(msg,1100,154,18,f.marks||f.slow||f.shield?gold:snow,'center',220,0,'mono')
 }
}
function labTop(){
 const m=moveLab,r=m.row,watch=m.watching,accent=color[selected];
 // Leave the winning silhouette clear, including hands raised above the head.
 const celebrating=endTimer&&r.victory,shade=celebrating?166:262;
 rect(0,0,W,shade,grad(0,0,0,shade,'#0a0725','#0b082acc','#09072000'));
 rect(0,0,W,65,ink);
 bars(180,6,380,51,accent+'42');
 txt(m.backLabel,23,33,24,snow,'left',171);
 target(0,0,190,65,m.close);
 poly([237,0,658,0,629,64,208,64],accent+'36');
 for(let j of [-1,1]){
  let x=j<0?230:631;
  txt(j<0?'‹':'›',x,32,43,gold);target(x-33,0,66,65,()=>m.shift(j))
 }
 txt(names[selected].toUpperCase(),430,33,32,snow,'center',316,5);
 labButton(watch?767:750,32,watch?195:168,47,'I  MOVE LIST',()=>m.key('list'),'#382d63',snow,22);
 labButton(watch?928:889,32,watch?120:108,47,m.half?'F  ½×':'F  1×',m.slow,m.half?gold:'#382d63',m.half?ink:snow);
 if(!watch)labButton(1001,32,111,47,'R  RETRY',()=>m.choose(m.index),'#382d63',snow,22);
 labButton(watch?1081:1115,32,watch?176:111,47,watch?(r.group==='Reactions'?'V  LESSONS':'V  TRY IT'):'V  WATCH',m.swap,watch?gold:cyan,ink,24);
 let groups=[...new Set(m.list.map(v=>v.group))],w=W/groups.length;
 rect(0,65,W,46,'#21173df9');
 groups.forEach((name,j)=>{
  let hot=r.group===name,l=j*w,rs=m.list.filter(v=>v.group===name);
  if(hot)poly([l+10,65,l+w+10,65,l+w-9,111,l-8,111],accent);
  else line([l+7,71,l-6,105],'#5a4676',2);
  txt(name.toUpperCase(),l+w/2,86,23,hot?ink:'#d6d0e4','center',w-20);
  let k=(w-48)/rs.length;
  rs.forEach((v,i)=>rect(l+20+i*k,105,k-5,4,r===v?gold:!watch&&m.done.has(v.id)?cyan:hot?ink+'68':'#59437a'));
  target(l,65,w,46,()=>m.group(name))
 });
 labMeter(heroes[0],true);labMeter(heroes[1],false);
 if(superCut>0)superBanner(640,143,1.13);
 else txt(r.name.toUpperCase(),640,144,42,gold,'center',581,8);
 if(celebrating)return;
 txt(r.hint,640,194,26,snow,'center',1192,7);
 let feed=m.focus();
 let ok=m.passed,sign=feed.endsWith('NOW!'),input=r.input;
 // Leave the space above Margaret's raised hand clear for the orbital arc.
 let uplink=selected===5&&r.events.some(e=>e[1]==='j'||e[1]==='l');
 let cap=Math.max(76,input.length*14+32),wide=Math.min(uplink?336:615,Math.max(295,cap+feed.length*12+62));
 let x=uplink?24:640-wide*.5;
 poly([x,217,x+wide+12,217,x+wide,260,x-12,260],ink+'eb');
 poly([x,217,x+cap,217,x+cap-11,260,x-12,260],ok?cyan:sign?hot:gold);
 txt(input,x+cap/2-6,239,22,ink,'center',cap-15,0,'mono');
 txt(feed,x+cap+(wide-cap)/2-2,239,21,ok?cyan:sign?gold:snow,'center',wide-cap-20,0,'mono')
}
function labRail(){
 const m=moveLab,w=m.watching,row=m.row,ls=m.list,n=m.index,count=ls.length;
 const phone=touch&&layout()[3]/layout()[1]<145&&!w;
 rect(0,610,W,110,grad(0,610,0,720,'#0a0727d9',ink));
 // Physical controls occupy the ends of this rail only on landscape touch.
 const left=phone?285:16,right=phone?940:1264,mid=(left+right)*.5;
 const width=right-left,button=phone?128:309;
 for(let j of [-1,1]){
  let x=(j<0?left+button/2:right-button/2),l=ls[(n+j+count)%count];
  let label=w||touch?(j<0?'←  PREV':'NEXT  →'):(j<0?'Q  PREV':'NEXT  E');
  txt(label,x,phone?661:645,phone?24:22,gold,'center',button-14);
  if(!phone)txt(l.name.toUpperCase(),x,680,21,snow,'center',button-20);
  target(x-button/2,618,button,90,()=>m.choose(n+j))
 }
 let avail=width-2*button;
 let start=mid-avail/2,unit=avail/count;
 for(let i=0;i<count;i++){
  let active=n===i,fill=active?gold:!w&&m.done.has(ls[i].id)?cyan:'#4b3a6c';
  let x=start+i*unit;rect(x,active?617:621,unit-4,active?11:6,fill);
  target(x-2,610,unit,25,()=>m.choose(i))
 }
 const status=w?String(n+1).padStart(2,'0')+' / '+count:'CLEARED  '+m.doneCount+' / '+m.total;
 if(w){
  labButton(mid-192,665,176,47,m.paused?'▶  PLAY   P':'Ⅱ  PAUSE   P',m.freezePlayback,'#392756',snow,22);
  labButton(mid,665,196,47,m.playAll?'C  LOOP ONE':'C  PLAY ALL',()=>m.key('cycle'),m.playAll?cyan:'#392756',m.playAll?ink:snow,22);
  labButton(mid+192,665,176,47,'↺  REPLAY   R',()=>m.choose(n),'#392756',snow,22);
  txt((touch?'':'↑ ↓  FIGHTER    •    ')+status,mid,703,17,cyan,'center',400,0,'mono')
 }else{
  let label=m.paused?'RESUME':m.passed?(m.graduate?'FREE SPAR  ›':'NEXT MOVE  ›'):'WATCH DEMO';
  labButton(mid,664,Math.min(400,avail-12),49,(phone?'':'ENTER   ')+label,()=>m.key('go'),m.passed?gold:'#352855',m.passed?ink:snow,24);
  txt(status,mid,704,18,cyan,'center',300,0,'mono')
 }
 if(phone){
  drawButtons();
  for(let [k,,x,y] of buttons())if(row.events.some(e=>e[1]===k)&&!m.passed)ring(x,y,buttonRadius()-4,keys.has(k)?gold:cyan,4)
 }
}
function moveIndex(m){
 const cut=Math.ceil(m.list.length/2),step=543/cut,r=m.list[m.cursor],col=color[selected];
 bg(grad(0,0,W,H,'#140e30',ink,'#291742'));stripes();
 poly([0,0,840,0,789,78,0,78],col+'32');
 bars(672,14,172,43,col+'69');
 txt('‹  BACK',32,40,26,gold,'left');target(0,0,165,78,()=>m.key('back'));
 txt(names[selected].toUpperCase(),200,40,42,snow,'left',465);
 txt(m.watching?'MOVE THEATRE':'PRACTICE',1004,41,33,col,'center',306);
 if(touch){
  // Finger-friendly command roll: one category instead of 26 small targets.
  const groups=[...new Set(m.list.map(v=>v.group))],w=W/groups.length;
  groups.forEach((group,i)=>{
   let active=r.group===group;
   rect(i*w,82,w-3,77,active?col:'#332858');
   txt(group.toUpperCase(),(i+.5)*w,121,33,active?ink:snow,'center',w-20);
   target(i*w,82,w,77,()=>m.cursor=m.list.findIndex(v=>v.group===group))
  });
  let start=m.list.findIndex(v=>v.group===r.group);
  let rows=m.list.filter(v=>v.group===r.group),gap=Math.min(104,539/rows.length);
  rows.forEach((row,i)=>{
   let j=start+i,y=437+(i-(rows.length-1)/2)*gap;
   let active=m.cursor===j,passed=!m.watching&&m.done.has(row.id);
   if(active)poly([52,y-gap/2+2,1250,y-gap/2+2,1228,y+gap/2-2,30,y+gap/2-2],gold);
   else rect(63,y+gap/2-1,1153,2,col+'4d');
   txt(passed?'✓':String(j+1).padStart(2,'0'),100,y,38,active?ink:passed?cyan:col,'center',68,0,'mono');
   txt(row.name.toUpperCase(),173,y,43,active?ink:snow,'left',758);
   txt(row.input,1176,y,37,active?ink:gold,'right',211,0,'mono');
   target(10,y-gap/2,1260,gap,()=>m.choose(j))
  });
  return
 }
 rect(635,99,2,530,'#65547d');
 m.list.forEach((row,j)=>{
  let x=j<cut?20:658,y=94+(j%cut+.5)*step;
  let active=m.cursor===j,passed=!m.watching&&m.done.has(row.id);
  if(active)poly([x+10,y-step/2+1,x+601,y-step/2+1,x+586,y+step/2-1,x-3,y+step/2-1],gold);
  else if(j%cut&&row.group!==m.list[j-1].group)rect(x+10,y-step/2-1,573,2,col+'94');
  txt(passed?'✓':String(j+1).padStart(2,'0'),x+31,y+1,23,active?ink:passed?cyan:col,'center',38,0,'mono');
  txt(row.name.toUpperCase(),x+66,y+1,26,active?ink:snow,'left',398);
  txt(row.input,x+569,y+1,22,active?ink:gold,'right',102,0,'mono');
  target(x,y-step/2,596,step,()=>m.choose(j),()=>m.cursor=j)
 });
 rect(0,651,W,69,ink);
 txt(r.group.toUpperCase(),40,686,29,col,'left',300);
 txt('↑ ↓  MOVE      ← →  COLUMN',613,686,22,snow,'center',460,0,'mono');
 labButton(1061,684,336,51,m.watching?'ENTER  PLAY  ›':'ENTER  TRY IT  ›',()=>m.key('go'),gold,ink,25)
}
function labScreen(dt){
 const m=moveLab;
 if(!m.ready()){
  bg(ink);stripes();let p=m.readyPages(),fail=p.some(missingPage);
  txt(names[selected].toUpperCase(),640,320,53,gold);
  txt(fail?'LOAD FAILED  /  RETRY':'LOADING   '+p.filter(im=>im.decoded&&im.naturalWidth).length+' / '+p.length,640,407,29,snow);
  target(360,350,560,140,retryPages);
  labButton(113,40,190,54,'‹  BACK',m.close);return
 }
 if(m.cursor>=0)return moveIndex(m);
 m.tick(dt);battlefield();
 // Keep input and hit feedback visible even on the super beat.
 if(!endTimer){
   let [a,b]=heroes;
   if(clock<m.pulse){circle(64,276,30,ink);txt(m.input,64,276,30,gold)}
   if(a.combo>=2&&a.since<.8)txt(a.combo+' HIT',70,335,37,gold,'center',126,7);
   if(b.combo>=2&&b.since<.8)txt(b.combo+' HIT',1208,335,37,gold,'center',126,7)
   const badge=flashes.findLast(f=>f.type==='word');
   if(badge){
    c.save();c.globalAlpha=clamp((1-badge.t/badge.dur)*4);
    txt(badge.word,640,294,28,badge.col,'center',320,7);c.restore()
   }
 }
 labTop();labRail();
 if(m.paused){
  rect(0,272,W,320,ink+'75');txt('PAUSED',640,426,75,gold,'center',490,12);
  target(0,270,W,325,m.freezePlayback)
 }
}
function labTrim(d,cy,h){
 let m=moveLab,browse=m.cursor>=0,r=browse?m.list[m.cursor]:m.row;
 const compact=!browse&&!m.watching&&d<800&&d>=290;
 let room=compact?d*.74:d,u=Math.min(1,room/460),y=-room*.5;
 if(d>700)trimLogo(d,534);
 if(d>700)y=-273;
 let words=r.hint.split(' '),lines=[''];
 for(let word of words){
  if(lines.at(-1).length+word.length>38)lines.push('');
  lines[lines.length-1]+=(lines.at(-1)?' ':'')+word
 }
 txt(r.name.toUpperCase(),640,y-163*u,72*u,gold,'center',1155,8*u);
 lines.forEach((s,i)=>txt(s,640,y+(-81+61*i)*u,50*u,snow,'center',1140,6*u));
 txt(r.input+'   /   '+(browse?r.group.toUpperCase():m.ready()?m.focus():'LOADING…'),640,y+153*u,49*u,cyan,'center',1140,5*u,'mono');
 if(browse){
  trimButton(252,cy,424,193*h,'↑',()=>m.key('up'));
  trimButton(640,cy,347,193*h,m.watching?'PLAY':'TRY IT',()=>m.key('go'),true);
  trimButton(1028,cy,424,193*h,'↓',()=>m.key('down'));
  trimButton(640,cy-209*h,415,140*h,'‹  BACK',()=>m.key('back'));
  return
 }
 if(!m.watching){
  drawButtons();
  for(let [k,,x,y] of buttons())if(r.events.some(e=>e[1]===k)&&!m.passed)ring(x,y,buttonRadius()-7,cyan,6)
 }else{
  trimButton(252,cy,424,193*h,'‹  PREV',()=>m.key('prev'));
  trimButton(640,cy,347,193*h,m.paused?'PLAY':'PAUSE',m.freezePlayback,true);
  trimButton(1028,cy,424,193*h,'NEXT  ›',()=>m.key('next'))
 }
 if(d>=290){
  // On a shallow deck move the row above the glass, clear of ↑ and ↓.
  let dy=m.watching?211*h:Math.min(360,d/2-77),row=compact?-d*.87:cy-dy;
  trimButton(200,row,353,125*h,'‹ BACK',m.close);
  trimButton(640,row,481,125*h,m.watching?r.group==='Reactions'?'LESSONS':'TRY IT':'WATCH',m.swap,true);
  trimButton(1080,row,353,125*h,'RETRY',()=>m.choose(m.index));
  if(!compact){
   trimButton(640,cy+dy,396,121*h,'MOVE LIST',()=>m.key('list'));
   if(m.watching){
    trimButton(209,cy+dy,382,121*h,m.half?'½×':'1×',m.slow);
    trimButton(1061,cy+dy,391,121*h,m.playAll?'LOOP ONE':'PLAY ALL',()=>m.key('cycle'),m.playAll)
   }else{
    trimButton(210,cy+dy,363,121*h,'‹ PREV',()=>m.key('prev'));
    trimButton(1061,cy+dy,391,121*h,'NEXT ›',()=>m.key('next'),m.passed)
   }
  }
 }
}
