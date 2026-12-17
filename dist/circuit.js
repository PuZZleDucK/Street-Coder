'use strict';
// The six stops are game arenas, not birthplaces. North Atlantic arcade chart:
// open up the Channel and Chesapeake so even the short hops have room to fly.
const circuit=(()=>{
 const stops=[
  // beacon, flag centre, width, place
  [819,338,657,304,183,'LONDON'],
  [254,389,422,375,245,'NEW JERSEY'],
  [217,499,368,507,202,'NORFOLK'],
  [925,324,1100,370,250,'AMSTERDAM'],
  [1116,182,957,145,211,'HELSINKI'],
  [408,188,551,184,159,'MOON']
 ];
 const travelTime=2.42;
 let chart;
 // Draw once at the large map's native resolution. All terrain is hand-plotted
 // here; only the lights, route, map pins and markers move.
 function paintChart(){
  const tile=document.createElement('canvas');tile.width=1280;tile.height=640;
  const g=tile.getContext('2d'),coast=new Path2D([
   // Canadian shield, Labrador, the Maritimes and the US Atlantic seaboard.
   'M-10 -10H109L140 27 170 41 166 63 206 94 207 127 230 134 224 105 242 87 250 56 277 79 298 76 301 114 327 131 342 177 365 185 390 216 378 243 359 235 336 248 328 266 300 275 286 296 261 302 244 316 300 299 302 311 318 302 322 312 307 329 334 323 349 312 361 321 348 334 308 348 302 341 312 332 290 339 275 355 276 366 291 366 287 374 271 371 250 379 252 388 266 387 251 396 249 411 230 440 219 428 219 444 227 454 219 469 209 447 209 471 218 480 218 497 231 513 222 532 204 536 199 550 170 561 144 590 147 605 162 625 165 655H-10Z',
   'M362 286L381 261 386 250 397 260 397 273 417 268 417 279 437 280 446 297 440 309 433 296 421 312 401 297 391 302 382 299 366 302Z',
   'M307 102L327 76 319 50 330 40 350 67 378 75 389 106 381 130 363 109 344 123Z',
   // Southern Greenland and Iceland.
   'M397 -9L665 -9 650 27 604 35 615 45 589 52 571 85 551 80 566 96 543 109 533 142 518 155 505 138 495 111 476 93 474 59 482 45 458 41 449 25 412 14Z',
   'M654 157L669 152 659 143 670 139 685 145 703 136 709 143 723 141 735 152 727 167 709 169 683 181 662 173 671 166Z',
   // Great Britain, Ireland.
   'M816 212L783 211 765 227 772 234 758 251 767 267 778 250 778 266 794 284 787 296 774 291 782 304 771 315 792 314 777 331 760 345 769 349 794 340 821 347 842 341 827 329 844 321 842 308 828 306 825 286 806 274 798 255 810 243 794 241Z',
   'M744 265L726 273 727 283 713 285 718 293 706 304 712 317 732 313 749 304 748 287 759 277Z',
   // Continental Europe, Scandinavia and northwest Africa.
   'M974 246L965 212 978 181 1001 163 997 152 1023 133 1031 110 1055 107 1064 82 1111 62 1150 71 1139 86 1179 96 1205 87 1246 100 1262 85 1290 74V656H705L731 610 761 588 775 560 819 555 849 544 920 546 965 528 982 536 981 553 1004 568 1045 574 1058 562 1083 568 1086 586 1144 595 1184 584 1233 599 1260 586 1266 548 1254 504 1217 499 1198 514 1169 506 1154 487 1103 482 1083 495 1092 507 1076 514 1070 501 1058 497 1065 484 1055 474 1071 462 1056 437 1017 414 1016 429 1043 469 1007 450 988 431 995 458 1031 483 1021 489 1003 480 1016 501 1006 514 984 486 966 479 944 444 922 445 908 455 882 445 868 459 870 477 837 494 823 516 818 538 784 546 768 531 750 524 761 492 755 486 761 452 802 453 840 462 854 449 855 420 835 396 815 394 801 381 822 378 840 384 833 366 849 369 871 364 916 333 932 303 950 305 969 305 967 275 978 261 986 274 982 300 1002 314 1027 303 1048 309 1063 299 1082 296 1086 274 1108 281 1105 250 1114 226 1145 220 1154 205 1119 209 1095 185 1096 160 1116 138 1119 115 1093 117 1071 155 1052 175 1076 204 1052 222 1044 248 1033 257 1010 253 997 231 1001 213Z',
   'M956 468L966 461 966 475 957 485 967 493 962 510 952 507Z M968 522L999 516 991 530Z M988 293L1000 284 1006 294 999 303Z M1046 511L1068 514 1058 521Z M1148 529L1177 526 1164 536Z',
   // Negative space for the Great Lakes, Hudson Bay and the Black Sea.
   'M54 271L75 264 113 271 119 282 84 282 69 291Z M98 302L103 287 119 290 110 332 101 349 92 344Z M126 290L142 299 144 311 156 319 149 332 135 322Z M143 349L170 330 176 337 159 348Z M174 321L206 313 208 317 190 327Z M14 42L53 22 123 85 159 89 120 110 131 155 112 144 94 113 59 99Z M1136 414L1155 391 1187 392 1171 408 1208 404 1247 428 1232 446 1205 438 1188 442 1151 432Z'
  ].join(' '));
  let sea=g.createRadialGradient(644,329,1,624,298,760);
  sea.addColorStop(0,'#15468b');sea.addColorStop(.57,'#0d2963');sea.addColorStop(1,'#0b123d');
  g.fillStyle=sea;g.fillRect(0,0,W,640);g.lineJoin='round';
  for(let [w,paint] of [[33,'#2ec8ff14'],[19,'#218bc853'],[13,'#060e43'],[8,'#1676af'],[4,'#9dfbec']]){
   g.strokeStyle=paint;g.lineWidth=w;g.stroke(coast)
  }
  let land=g.createLinearGradient(0,0,130,586);
  land.addColorStop(0,'#17678b');land.addColorStop(.53,'#39bdba');land.addColorStop(1,'#258b9a');
  g.fillStyle=land;g.fill(coast,'evenodd');
  g.save();g.clip(coast,'evenodd');
  // Stippled relief and flecks of light along the shore.
  for(let i=0;i<170;i++){
   let x=i*373%1381-30,y=i*983%719-20;
   g.fillStyle=i%2?'#094c7632':'#b4ffdc24';g.beginPath();g.moveTo(x,y);
   for(let k=0;k<10;k++)g.lineTo(x+k*14,y-6*k+16*sin(k*13+i*3));
   g.lineTo(x+124,y+19);g.closePath();g.fill()
  }
  for(let y=0;y<640;y+=6)for(let x=y%12?0:3;x<1280;x+=6){
   g.fillStyle='#0b325760';g.fillRect(x,y,2,2)
  }
  g.strokeStyle='#06395a85';g.lineWidth=10;g.stroke(coast);
  g.strokeStyle='#a6ffe2';g.lineWidth=4;g.stroke(coast);g.restore();
  // Longitude lines converge towards the top, mimicking a curved monitor.
  g.strokeStyle='#8edcf32b';g.lineWidth=1.45;
  for(let n=-10;n<=10;n++){
   g.beginPath();g.moveTo(640+n*72,0);g.lineTo(640+n*117,640);g.stroke()
  }
  for(let y=-49;y<=698;y+=80){
   g.beginPath();g.moveTo(0,y-28);g.quadraticCurveTo(640,y+51,1280,y-28);g.stroke()
  }
  for(let i=0;i<7;i++){
   let x=341+i*88,y=257+sin(i*11)*37;
   g.fillStyle='#b2f5ff54';g.fillRect(x-5,y,11,1);g.fillRect(x,y-5,1,11)
  }
  // Tranquility is on a separate, cratered orbital inset.
  g.save();g.translate(0,35);
  let shade=g.createRadialGradient(396,144,48,396,144,155);
  shade.addColorStop(0,'#08062b');shade.addColorStop(1,'#08042a00');
  g.fillStyle=shade;g.fillRect(232,-8,326,326);
  g.beginPath();g.ellipse(400,142,115,50,-.48,0,TAU);g.strokeStyle='#9ddfff';g.lineWidth=2;g.stroke();
  const bed=g.createRadialGradient(374,107,8,381,120,94);
  bed.addColorStop(0,'#fff7de');bed.addColorStop(.58,'#d5dbff');bed.addColorStop(.63,'#8389cd');bed.addColorStop(1,'#373286');
  g.beginPath();g.arc(400,142,73,0,TAU);g.fillStyle=bed;g.fill();g.strokeStyle=snow;g.stroke();
  for(let [x,y,r] of [[360,114,13],[389,90,6],[349,140,5],[391,176,16],[416,98,10],[390,116,4],[413,184,4],[376,132,7],[367,156,4],[427,172,6]]){
   g.fillStyle='#39357390';g.beginPath();g.ellipse(x,y,r,r*.84,-.4,0,TAU);g.fill();
   g.fillStyle='#fffee634';g.beginPath();g.arc(x+2,y+2,r*.74,0,TAU);g.fill()
  }
  g.beginPath();g.ellipse(400,142,115,50,-.48,.3,PI-.3);g.strokeStyle='#abd7ffb0';g.stroke();
  for(let i=0;i<12;i++){
   g.fillStyle=snow;g.fillRect(400+cos(i*2)*95,141+sin(i*2)*86,3,3)
  }
  g.restore();return tile
 }
 function ocean(){
  if(!chart)chart=paintChart();
  c.drawImage(chart,0,0);
  let a=(time*63)%1540-160;
  rect(a-126,0,127,640,grad(a-126,0,a,0,'#35e4ff00','#35e4ff19'));
  rect(a,0,2,640,'#83ffff4a');
  for(let i=0;i<51;i++){
   let x=(i*419%1270),y=(i*89%605);
   if(x>312&&x<867)continue;
   c.globalAlpha=.38+.37*sin(time*3+i*7);
   rect(x,y,4,4,'#fff6a1')
  }
  c.globalAlpha=1
 }
 // Cloth colours echo the venues. Each marker and its name are a single pick.
 function pennant(j,x,y){
  c.save();c.translate(x,y);c.transform(1,0,-.11,1,0,0);
  rect(-2,-2,45,31,ink);rect(0,0,41,27,snow);
  if(j===0){
   rect(0,0,41,27,'#213ca2');
   for(let w of [6,2])for(let v of [0,27])line([0,v,41,27-v],w===6?snow:hot,w);
   rect(15,0,11,27,snow);rect(0,8,41,11,snow);rect(17,0,7,27,hot);rect(0,10,41,7,hot)
  }else if(j===3){rect(0,0,41,9,'#f13149');rect(0,18,41,9,'#364cf0')}
  else if(j===4){rect(0,10,41,7,'#133c9f');rect(12,0,7,27,'#133c9f')}
  else if(j===5){
   rect(0,0,41,27,'#393278');circle(18,13,10,gold);circle(22,10,9,'#393278');
   poly([28,5,30,10,35,11,30,13,28,18,26,13,21,11,26,10],snow)
  }else{
   for(let i=0;i<5;i++)rect(0,6*i,41,3,'#e31b48');
   rect(0,0,19,15,'#20328d');
   for(let i=0;i<6;i++)rect(3+i%3*6,3+Math.floor(i/3)*6,2.6,2.6,snow)
  }
  c.restore()
 }
 function beacon(j,col,on,checked){
  let [x,y]=stops[j];
  if(on){
   let k=(time*1.32)%1;
   c.save();c.globalAlpha=1-k;ring(x,y,22+25*k,col,4);c.restore();
   ring(x,y,20,ink,5);ring(x,y,20,col,3)
  }
  circle(x,y,14,ink);circle(x,y,10,col);
  if(checked)line([x-6,y,x-1,y+5,x+7,y-6],ink,4);
  else circle(x,y,on?5:3,on?snow:ink)
 }
 function callout(j,col,active,offset){
  let [x,y,u,v,w,place]=stops[j];
  if(offset)[u,v]=offset;
  let s=u>x?1:-1,lead=Math.abs(u-x)<w/2+10?
   [x,y,x,v]:[x,y,u-s*(w/2+14),v+3,u-s*(w/2-5),v+3];
  line(lead,ink,8);line(lead,col,3);
  let l=u-w/2,r=u+w/2;
  poly([l+1,v-25,r+14,v-25,r+2,v+24,l-12,v+24],ink);
  if(active)poly([l+5,v-21,r+8,v-21,r-3,v+19,l-7,v+19],col);
  pennant(j,l+9,v-14);
  txt(place,u+26,v,32,active?ink:col,'center',w-65)
 }
 function playerMark(x,y,below){
  let dy=sin(time*5)*4;
  c.save();c.translate(x,y+dy);
  if(below)c.scale(1,-1);
  poly([-33,-90,51,-90,36,-40,13,-40,0,-22,-11,-40,-48,-40],ink);
  poly([-29,-85,44,-85,32,-45,9,-45,0,-30,-8,-45,-41,-45],gold);
  if(below)c.scale(1,-1);
  txt('1P',0,below?64:-64,36,ink);c.restore()
 }
 function selectionMap(X=448,Y=0,k=.65,ky=k){
  c.save();c.translate(X,Y);c.scale(k,ky);ocean();
  for(let j=0;j<6;j++){
   let [x,y,u,v,w]=stops[j],on=selected===j,col=on?gold:snow;
   callout(j,col,on);beacon(j,col,on,false);
   let choose=()=>{if(selected!==j)pick(j)};
   target(X+(u-w/2-8)*k,Y+(v-40)*ky,(w+16)*k,80*ky,choose);
   target(X+(x-37)*k,Y+(y-37)*ky,74*k,74*ky,choose)
  }
  let [x,y]=stops[selected];
  playerMark(x,y,selected===4||selected===5);
  c.restore()
 }
 // Quadratic arcs. For two nearly vertical coastal stops, bow out over
 // the Atlantic rather than retracing the same thin strip of coastline.
 function leg(a,b){
  let [x,y]=stops[a],[X,Y]=stops[b];
  let dx=X-x,dy=Y-y,wide=Math.abs(dx),rise=clamp(96+.17*wide,138,220);
  let u=(x+X)*.5,v=(y+Y)*.5;
  if(wide<90){u+=270;v-=44}
  else if(wide<180){v-=292;u-=34}
  else{
   v=Math.max(49,Math.min(y,Y)-rise);
   // Keep the carrier overhead on the longest northbound leg. There is
   // no clearance for a portrait below the Norfolk beacon.
   if((a===2&&b===4)||(a===4&&b===2))v=125;
   if(a===5||b===5)u+=(x+X<970?-132:48)
  }
  return t=>{
   let f=1-t;
   return [x*f*f+2*u*f*t+X*t*t,y*f*f+2*v*f*t+Y*t*t,Math.atan2((v-y)*f+(Y-v)*t,(u-x)*f+(X-u)*t)]
  }
 }
 function trail(route,p){
  let pts=[];
  for(let i=0;i<=50;i++)pts.push(...route(i*p/50).slice(0,2));
  return pts
 }
 // A swept-wing packet courier. Draw both wings, cockpit, twin engines and
 // tail fins as a single turning silhouette, with a pulsing exhaust.
 function jet(x,y,angle,scale){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
  let flame=9*sin(time*37);
  poly([-32,-9,-75-flame,0,-33,8],hot);
  poly([-30,-6,-67-flame,0,-30,6],gold);
  poly([-29,-3,-52-flame,0,-29,3],snow);
  for(let s of [-1,1]){
   c.save();c.scale(1,s);
   let wing=[42,0,26,-9,13,-10,-16,-36,-26,-37,-14,-11,-26,-10,-39,-20,-45,-20,-39,-6,-42,0];
   line([...wing,42,0],ink,8);poly(wing,s<0?'#d8ebff':'#83a4ee');
   poly([6,-8,-15,-30,-5,-10],snow);
   poly([-16,-36,-25,-37,-22,-30,-10,-30],hot);
   poly([-11,-15,0,-15,-6,-20,-14,-20],ink);
   poly([-28,-9,-42,-19,-37,-9],hot);
   c.restore()
  }
  poly([-39,-4,5,-8,27,-6,45,0,26,6,5,7,-39,4],snow);
  poly([-37,4,18,0,36,2,22,6,-35,8],'#5191db');
  poly([6,-5,18,-6,28,0,18,5,6,4,10,0],ink);
  poly([13,-3,19,-3,23,0,14,0],cyan);rect(-37,-4,19,7,hot);rect(-20,-3,15,4,gold);
  c.restore()
 }
 function pilot(x,y,dx,dy){
  let v=y+dy;
  let lead=[x+dx*.31,y+dy*.31,x+dx,v];line(lead,ink,7);line(lead,gold,3);
  x+=dx;
  circle(x,v,44,ink);circle(x,v,40,gold);circle(x,v,36,color[selected]);
  c.save();c.beginPath();c.arc(x,v,35,0,TAU);c.clip();
  faceAt(selected,x-36,v-36,72,72,true,1.02);c.restore();
  poly([x+34,v-21,x+99,v-21,x+87,v+17,x+26,v+17],ink);
  txt('1P',x+61,v-1,30,gold)
 }
 function flight(from,to,p){
  let route=leg(from,to),[x,y,angle]=route(p);
  // Keep the passenger on one side of the path through the entire hop.
  let low=Math.min(...[0,.25,.5,.75,1].map(t=>route(t)[1]))<171;
  let lunarCoast=(from===5&&to===1)||(from===1&&to===5);
  ocean();
  for(let i=0;i<level;i++){
   let past=leg(i?tour[i-1]:selected,tour[i]);
   c.setLineDash([5,9]);line(trail(past,1),'#b5ffff68',4);c.setLineDash([])
  }
  let guide=trail(route,1);
  c.setLineDash([9,10]);line(guide,ink,6);line(guide,snow,3);c.setLineDash([]);
  for(let j=0;j<6;j++){
   if(j===from||j===to)continue;
   let visited=tour.slice(0,level).includes(j);
   c.save();c.globalAlpha=.6;beacon(j,visited?cyan:'#aac8ea',false,visited);c.restore()
  }
  let dest=p<1?'#ff5369':gold;
  if(p>0){
   let path=trail(route,p);
   line(path,ink,13);line(path,'#f95234',9);line(path,gold,5);
   for(let i=.06;i<p-.05;i+=.09){
    let [a,b]=route(i);circle(a,b,4,snow)
   }
  }
  // Anchor the flight labels outside the corridor instead of drawing the
  // plane or its wake through the compact selection labels.
  let labels=[[630,414],[148,low&&!lunarCoast?293:458],[372,539],[1097,410],low?[994,43]:[1000,275],[477,45]];
  if(from===2||to===2)labels[1]=[146,224];
  callout(from,snow,false,labels[from]);callout(to,dest,true,labels[to]);
  beacon(from,gold,p===0,level>0);beacon(to,dest,true,false);
  if(p===1){
   let f=clamp((age-1.76)/.51);
   c.save();c.globalAlpha=1-f;ring(x,y,21+f*85,snow,6*(1-f));burst(x,y,f*71,'#ffde554a');c.restore()
  }
  let size=clamp(Math.min(p,1-p)*12);
  if(size)jet(x,y,angle,size*1.09);
  if(lunarCoast)pilot(x,y,98,24);
  else pilot(x,y,0,low?89:-89)
 }
 return {stops,travelTime,selectionMap,flight,leg}
})();

// The trip shares the pre-fight loading window. The actual campaign itinerary
// supplies the endpoints, even when a bonus room sits between the two fights.
function flightMap(from,to,progress){
 rect(0,0,W,H,ink);
 circuit.flight(from,to,progress);
 poly([0,0,343,0,298,69,0,79],ink);
 txt('FIGHT  '+(level+1),104,39,39,gold,'center',173);
 for(let i=0;i<5;i++){
  let x=211+i*19;
  poly([x,22,x+14,22,x+4,52,x-10,52],i===level?gold:i<level?cyan:'#463977')
 }
 poly([0,601,1280,568,1280,720,0,720],ink);
 line([0,599,W,567],gold,5);
 for(let side=0;side<2;side++){
  const j=side?to:selected,city=circuit.stops[side?to:from][5];
  let x=side?965:177;
  c.save();c.translate(x,604);c.transform(1,0,-.15,1,0,0);
  rect(-4,-4,108,108,side?hot:gold);rect(0,0,100,100,color[j]);
  c.transform(1,0,.15,1,0,0);path([0,0,100,0,85,100,-15,100]);c.clip();
  faceAt(j,-14,0,115,100,!side);c.restore();
  let u=side?801:427;
  txt(city,u,633,39,side?progress===1?gold:hot:snow,'center',266);
  txt(names[j].toUpperCase(),u,680,22,side?color[j]:gold,'center',269,0,'mono')
 }
 for(let i=0;i<3;i++){
  let x=586+i*23;
  poly([x,629,x+14,629,x+31,649,x+10,669,x-4,669,x+12,649],progress*3>=i?gold:'#545385')
 }
 txt('‹ BACK',74,665,24,snow,'center',126);
 target(0,609,148,111,leave);
 txt('SKIP ›',1187,665,26,gold,'center',132)
}
