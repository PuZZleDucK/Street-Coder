// Root at foot contact (local 0,0). Forward x is positive, y is up on this socket profile.
// Art plates face left. Mirror around the root for player one.
const sockets={N:[79,192],G:[54,222],C:[125,216],A:[78,187],H:[18,160],V:[55,345],F:[0,0]};
// The live rehearsal rig. Joint positions are authored in local stage pixels.
// Provisional paper animation only; these locally drawn costumes are not H3 clips.
function shape(points,col,stroke="#130b22",w=3){path(points);c.closePath();c.lineJoin="round";if(w){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}c.fillStyle=col;c.fill()}
const painter=(()=>{
 const edge='#140e21',gold='#ffc646',cream='#fff4bd',{abs,max,min,atan2,hypot,sqrt}=Math;
 const skin=['#6d2923','#d56739','#ffac65','#ffe2a3'],fair=['#71302b','#d78552','#ffd19c','#fff6cd'];
 // Roof shadow, middle, sun-facing fold, rim. Jacket, trousers, shoes.
 const fits=[
  [['#380822','#800721','#d40a30','#ff6246'],['#240a21','#591027','#8e1b3e','#da3852'],['#170a19','#421325','#852934','#eb7845']],
  [['#21150e','#60431a','#987322','#e0a83a'],['#160e17','#2b2227','#514242','#96705a'],['#34151b','#782d17','#b85b1b','#ff9f31']],
  [['#0d091f','#13103d','#232568','#595fc4'],['#070622','#100e36','#191a56','#4044ab'],['#0b0813','#19112b','#352649','#745779']],
  [['#090f20','#0d2040','#173871','#4369b1'],['#090d20','#101e37','#1b365c','#37538d'],['#0f1124','#162a63','#3355ac','#6288e0']],
  [['#1b0b25','#470f42','#74205d','#c94d98'],['#150f20','#2a1d32','#503649','#9c6774'],['#281227','#512133','#a7423d','#ffc688']],
  [['#430c16','#911600','#de3608','#ff7930'],['#0c081d','#201935','#38304b','#5b4e6b'],['#230d25','#43172a','#82231b','#f88125']]
 ];
 // Face silhouettes in the supplied full-height 400 x 600 registration, up to the neckline.
 // Every face has its own outline: a rectangular crop would retain Ada's deck or Guido's rear hand.
 const heads=[
   [218,103,.548,[132,0,303,0,303,74,265,101,245,107,239,112,199,102,195,100,188,111,132,111]],
   [215,111,.592,[133,0,268,0,268,113,238,113,230,111,226,119,206,114,196,105,178,103,164,99,137,98]],
   [214,122,.547,[147,0,283,0,283,126,237,126,235,132,215,126,193,118,187,117,147,117]],
   [205,149,.628,[121,45,249,45,249,125,229,130,219,141,191,161,176,158,160,159,159,149,155,145,155,139,148,124,121,122]],
   [217,133,.56,[138,0,289,0,289,106,270,109,260,122,259,140,222,140,206,136,200,127,190,123,183,114,138,104]],
   [218,113,.544,[117,0,319,0,319,131,268,131,250,126,241,117,220,113,197,103,190,105,185,110,166,105,146,108,117,107]]
 ];
 function local(x,y,a,draw,sx=1,sy=sx){
   c.save();c.translate(x,y);if(a)c.rotate(a);if(sx!==1||sy!==1)c.scale(sx,sy);draw();c.restore()
 }
 function head(i,x,y,a) {
   const [u,v,s,outline]=heads[i],img=posters[i];
   if(!ready(img))return;
   local(x,y,a,()=>{
     c.scale(-s,s);c.translate(-u,-v);path(outline);c.closePath();c.clip();
     c.imageSmoothingEnabled=true;
     // Draw the full plate within the silhouette so no crop edge extends beyond the jaw.
     c.drawImage(img,0,0,400,600)
   })
 }
 function panel(points,col,k=1.55,outline=edge) {
   path(points);c.closePath();c.fillStyle=col;c.fill();
   if(k){c.strokeStyle=outline;c.lineWidth=k;c.stroke()}
 }
 function rivet(x,y,r=2.3){
   circle(x,y,r+.85,edge);circle(x,y,r,'#aa5a19');circle(x-.35,y-.55,r*.83,gold);circle(x-r*.35,y-r*.48,r*.27,cream)
 }
 function hatch(x,y,n=6,w=5,h=6,col='#160f2080'){
   for(let i=0;i<n;i++)line([x+1.65*i,y,x+1.65*i-w,y+h],col,.72)
 }
 function onBone(a,b,draw) {
   let dx=b[0]-a[0],dy=b[1]-a[1],len=hypot(dx,dy);
   local(...a,atan2(-dx,dy),()=>draw(len))
 }
 function sleeve(a,b,w,h,p,side,mode){
   const [lo,shade,color,hi]=p,fore=mode==='fore',boot=mode==='boot',arm=mode==='arm',trouser=mode==='pants';
   onBone(a,b,d=>{
     // Slightly flared edges keep cloth overlaps even in a very folded elbow or knee.
     let L=-w,R=w,A=-h,B=h,D=d*.4,H=d*.71,T=d+3,bunch=fore?2:4;
     c.beginPath();c.moveTo(0,-w*.58);
     c.bezierCurveTo(L*.66,-w*.52,L-1,-w*.19,L,7);
     c.quadraticCurveTo(L-1,D*.72,L+1,D);
     c.lineTo(L+4,D+3);c.lineTo(L+1,D+2);
     c.lineTo(A-bunch,H);c.lineTo(A+1,H+3);c.lineTo(A-2,H+6);c.lineTo(A,T);
     c.quadraticCurveTo(0,T+6,B,T);
     c.lineTo(B+2,H+5);c.lineTo(B-1,H+4);c.lineTo(B+2,H);
     c.lineTo(R-1,D);c.lineTo(R+1,D+2);
     c.quadraticCurveTo(R+4,-w*.55,0,-w*.58);
     c.closePath();c.fillStyle=shade;c.fill();c.strokeStyle=edge;c.lineWidth=2;c.stroke();c.save();c.clip();
     poly([R,-4,w*.4,D*.6,-w*.17,D+6,-w*.08,D+12,B*.76,D+1,-h*.42,H+7,B*.6,H-2,0,T,B+5,T+9,R+7,0],lo);
     poly([L,1,-w*.2,-w*.46,R*.65,-4,-w*.16,D*.82,R*.73,D*.48,A*.75,H+3,A*.9,H+5,A*.3,H+4,A,T-3,L-7,T+4],color);
     poly([L,-4,-w*.15,-w*.3,-w*.8,D*.53,-w*.23,D*.43,L+1,D],hi);
     poly([L-1,D-1,-w*.09,D*.86,-w*.43,D+3,A-3,H],hi);
     poly([A,H+5,h*.65,H-4,A*.72,H+8,A,T],color);
     poly([A,H+4,-h*.2,H,A+2,H+11],hi);
     poly([A,T-3,B*.72,H+6,B*.38,T-3,A*.64,T+2],shade);
     linkGold(L,D,A,H,w);
     hatch(-w*.04,D*.6,Math.ceil(w*.46),w*.44,min(10,D*.42));
     hatch(-h*.52,H+4,Math.ceil(h*.77),h*.6,min(12,d-H-2));
     if(!arm&&!fore){
       line([L+3,3,L+4,D,L+5,D+2,A+3,H,A+4,T],lo,1);
       line([L+2,3,L+3,D,L+4,D+2,A+2,H,A+3,T],hi,.65);
       poly([B*.85,D-2,B*.22,H-6,B*.83,H-3],color)
     }
     if(trouser)line([A+4,T-8,0,T-13,B*.7,T-11],lo,1.5);
     if(boot)for(let j=0;j<4;j++)rivet(B*.5,T-14-j*12,1.8);
     if(side<0)rect(L-6,-w,w*2+18,T+w+8,'#1d072112');
     c.restore();
     function linkGold(L,D,A,H,w){line([0,-w*.52,L*.59,-w*.46,L+1,2,L+2,D-2,L+4,D+2,A-2,H],gold,1.28)}
   })
 }
 function palm(wrist,angle,open,i,flip=false){
   let sk=i===0||i===2?fair:skin;
   local(...wrist,angle,()=>{
     // Four tapered articulated fingers and opposing thumb. Even on recoil, the pose stays open.
     for(let j=3;j>=0;j--) {
       let a=(j-1.35)*(.065+.17*open),v=[16,18,16,12][j],y=j*3.55-5.3,bend=(1-open)*(.08+j*.26);
       let x=11,mid=x+v*.6*cos(a),top=y+v*.62*sin(a);
       let path=[x,y,mid,top,mid+v*.43*cos(a+bend*1.65),top+v*.44*sin(a+bend*1.65)];
       line(path,edge,4.55);line(path,sk[2],2.65);line([x,y-.5,mid,top-.58],sk[3],1.15)
     }
     panel([-4,-6,7,-8,13,-7,15,-4,14,6,10,8,4,8,-5,6],sk[2],1.1);
     poly([-4,2,7,5,10,3,14,4,13,6,8,7,-4,6],sk[1]);line([12,-6,13,-4,13,3],sk[2],2);
     let thumb=[3,0,5,-8,11,-12-open*2];
     line(thumb,edge,6.6);line(thumb,sk[2],4.3);line([3,-3,4,-9,11,-14],sk[3],1.15);
     line([4,-5,8,-2,8,1],sk[1],1);line([1,2,1,4],sk[0],.9)
   },.89,flip?-.89:.89)
 }
 function cuff(a,b,i) {
   onBone(a,b,d=>{
     if(i===1||i===3) {
       let p=fits[i][0];
       panel([-17,0,1,3,17,0,16,14,4,17,-16,14],p[2],1.4);
       line([-16,7,1,10,16,7],p[0],2);line([-16,11,0,14,16,10],p[3],1.8);rivet(-10,8,1.65)
     } else if(i===2){
       for(let j=0;j<4;j++){
         let y=d-7-j*5;
         line([-11,y,0,y+2,11,y],gold,j===2?1:2.8);
         line([-11,y-1,-2,y],cream,.7)
       }
       rivet(0,d-26,2.5)
     } else if(i===0) {
       for(let j=0;j<3;j++){
         let y=d+j*5-11;
         panel([-13,y-3,11,y-3,15,y+4,11,y+3,8,y+7,1,y+4,-3,y+7,-7,y+4,-13,y+7,-16,y+2],j===2?'#ffeaba':'#e4bc78',1.1);
         for(let x=-13;x<=11;x+=4)circle(x,y+2,.65,'#a2673c')
       }
     } else{
       let p=fits[i][0];
       panel([-12,d-9,0,d-8,11,d-11,10,d+1,1,d+3,-11,d+1],p[1],1.4);
       for(let j=-10;j<1;j+=3)line([j,d-8,j+1,d],p[3],1);
       if(i===5)rivet(-7,d-4,1.8)
     }
   })
 }
 function footwear(i,foot,angle,back) {
   let [lo,shade,col,hi]=fits[i][2],sport=i===3||i===4,heel=i===0||i===5;
   local(...foot,angle,()=>{
     if(heel){
       panel([-13,-11,12,-9,12,-4,20,3,35,8,35,12,19,13,2,7,-4,6,-7,16,-12,16,-13,6,-16,1],lo,2);
       poly([-12,-8,10,-6,14,3,34,9,18,8,3,1,-11,4],col);
       poly([-10,-9,5,-7,-1,-4,7,0,-11,1],hi);
       line([9,-6,14,0,19,2,34,7],gold,1.25);
       line([1,3,17,11,33,11],shade,2);
       if(!i){rivet(13,-2);rivet(6,-6)}
     }else {
       panel([-18,-8,11,-10,21,-1,36,5,39,10,38,14,24,16,-18,16,-21,10],lo,2);
       poly([-17,-6,9,-8,18,0,35,7,25,12,10,7,-18,9],col);
       poly([-18,-1,-12,-6,6,-4,-4,7,-18,7],shade);
       poly([-17,-7,-3,-8,-13,-3,-13,8,-17,8],hi);
       if(sport){
         panel([-20,7,-10,7,7,10,23,9,28,4,35,6,38,11,35,14,22,15,-19,14],i===3?'#fbc575':'#ffe7a4',1.3);
         line([-17,12,1,12,23,13,37,10],shade,1);
         for(let j=0;j<3;j++)line([-7+j*6,5,-2+j*6,-2],cream,2.35);
       } else {
         line([-19,11,-11,11,6,12,23,12,34,10],shade,2);
         line([17,3,20,1,29,4],hi,1.4)
       }
       if(i!==2)for(let j=0;j<3;j++){
         let x=10+j*4,y=-6+j*2.7;
         line([x-2,y+5,x+1,y],edge,3.8);line([x-2,y+5,x+1,y],sport?cream:hi,1.65)
       }
       line([12,-7,21,-1,34,5,37,8],gold,1.35)
     }
   },back?-.68:1,1)
 }
 function coat(i,x,y,flutter,lean) {
   let [lo,shade,col,hi]=fits[i][0];
   local(x,y,lean,()=>{
     c.beginPath();c.moveTo(-16,-57);
     c.bezierCurveTo(-51,-37,-52,14,-83,29+flutter);
     c.quadraticCurveTo(-97,35+flutter,-101,53+flutter);
     c.bezierCurveTo(-67,34+flutter,-82,77+flutter,-43,62+flutter);
     c.lineTo(16,27);c.lineTo(30,41);c.lineTo(31,-32);c.closePath();c.fillStyle=shade;c.fill();c.strokeStyle=edge;c.lineWidth=2.8;c.stroke();
     poly([-21,-40,-45,21,-69,42+flutter,-53,37+flutter,-44,46+flutter,-13,14,-17,31,-2,26,6,6,28,30,26,-18],lo);
     poly([-22,-45,-45,11,-86,40+flutter,-76,39+flutter,-52,31+flutter,-26,9,-36,8,-22,-18],col);
     line([-26,-42,-39,-14,-49,6,-68,24+flutter,-85,34+flutter,-96,47+flutter],gold,1.5)
   })
 }
 function bustle(x,y,t,lean,flap) {
   let [[lo,shade,col,hi],[p,q,r,s]]=fits[0];
   local(x,y,lean*.46,()=>{
     // Skirt: scallops and box pleats follow the hips, overskirt follows half a beat later.
     let sw=6*sin(t*4.7)-flap,spin=3*cos(t*6);
     panel([-31,-18,-83+sw,32,-112+sw,78,-90+sw,77,-105+sw,98,-82+sw,94,-74,105,-52,98,-38,109,-9,103,3,109,25,98,45,99,61,83,79,81,72,68,87,63,67,20,26,-9],p,2);
     for(let k=-3;k<4;k++){
       let X=k*25+sw*.45,Y=95-k*k*1.9+spin*(k%2?1:-1);
       poly([k*7,-8,X-24,Y+1,X-12,Y+6,X+10,Y-5,X+16,Y+2,X+6,Y*.56],q);
       poly([k*7,1,X-22,Y-6,X-15,Y+1,X+5,Y-22,X+10,Y-11,X+3,Y-41],r);
       poly([k*7,8,X-19,Y-12,X-9,Y-36,X+7,Y-33,X+1,Y-48],s);
       poly([X-16,Y+5,X-2,Y-11,X+8,Y-13,X+10,Y-5],p);hatch(X-11,Y-18,6,7,11)
     }
     panel([-28,-24,8,-2,-9,15,-41,41,-89+sw,68,-108+sw,91,-113+sw,76,-95+sw,50,-61+sw,24],shade);
     poly([-22,-22,-70+sw,38,-92+sw,48,-107+sw,75,-70+sw,51,-54+sw,35,-15,11],col);
     poly([-39,-3,-89+sw,48,-79+sw,43,-104+sw,75,-86+sw,55,-68+sw,42,-45,14],hi);
     line([2,0,-38,39,-88+sw,66,-107+sw,87],gold,2);
     line([-31,-17,-60+sw,22,-87+sw,45,-107+sw,66],gold,1.7);
     for(let j=0;j<6;j++)rivet(-10-j*14+sw*j/6,5+j*11,1.65);
     panel([15,-2,30,-14,69,19,92,55,87,75,73,53,51,40],shade);
     poly([26,-8,61,17,82,42,54,27,72,44,46,31],col);
     line([21,1,55,40,74,51,85,67],gold,2)
   })
 }
 // At the end of the fall, the floor catches and folds the train under the wearer.
 // Use a separate contour to keep the hem out of the floor and both feet visible.
 function foldedCloth(i,x,y){
   let [lo,shade,col,hi]=fits[i][0];
   local(x,y,0,()=>{
     panel([-27,-18,-35,1,-36,68,-26,79,4,16,23,35,26,-17],shade);
     poly([-29,-18,-33,65,-20,51,-13,32,11,23,-13,0],col);
     line([-31,-11,-35,23,-35,65],gold,1.45);
     if(!i){
       panel([-28,-9,-35,37,-34,102,-24,112,-14,109,0,118,12,107,27,112,33,103,54,99,45,88,59,77,25,-10],'#320923');
       for(let k=-2;k<=2;k++){
         let u=k*17+7,h=105-k*k*5;
         poly([0,-2,u-10,h-9,u-5,h,u+9,h-6,u+3,44],'#871f37');
         poly([4,11,u-7,h-12,u-4,h-47,u+10,h-16,u+3,h-54],'#b52e4d')
       }
       panel([-29,-14,5,-3,-8,42,-33,90,-34,48],col);
       line([5,-2,-11,42,-33,88],gold,2);
       panel([7,0,22,-16,59,67,41,56],shade);
       line([7,-3,40,55,59,68],gold,2)
     }
   })
 }
 function tunic(i) {
   let [lo,shade,col,hi]=fits[i][0],w=[22,32,29,31,36,23][i],hem=[4,12,27,3,8,18][i];
   let open=i===1||i===4||i===5;
   panel([-w-4,hem,-w,-16,-39,-53,-39,-77,-28,-90,-13,-97,19,-97,32,-89,39,-74,41,-54,w,-25,w,-12,w+5,hem,16,hem+3,3,hem+1,-9,hem+4],shade,2.2);
   poly([-w,-1,-w+1,-17,-35,-49,-34,-83,-6,-94,6,-70,-5,-34,-27,-18,-8,-24],col);
   poly([-w,-7,-w,-15,-34,-47,-24,-54,-32,-32,-18,-39,-24,-23,-5,-28],lo);
   poly([-34,-76,-19,-83,-26,-59,-15,-64,-34,-43],hi);
   poly([18,-91,36,-74,40,-57,32,-37,22,-27,31,-29,w+3,hem-6,16,hem,10,-17,23,-39,4,-36],col);
   poly([37,-76,39,-60,29,-49,35,-52,30,-42,24,-44,37,-68],hi);
   poly([30,-7,11,-2,26,-13,21,-16,32,-24],lo);
   line([-34,-80,-27,-90,-12,-97,15,-97],gold,1.5);
   line([31,-88,38,-75,40,-55],gold,1.2);
   hatch(-18,-54,6,7,9);hatch(21,-28,7,7,8);
   panel([-13,-112,16,-111,16,-91,9,-74,-12,-88],i===0||i===2?fair[2]:skin[2]);
   poly([-13,-104,14,-107,7,-96,-6,-91,8,-77,-10,-87],i===0?fair[1]:skin[1]);
   if(open){
     let shirt=['','#b23318','','','#15111f','#ffe4bc'][i],zip=i===4;
     panel([-9,-86,9,-81,20,-89,30,-67,23,-27,25,1,-6,1,-10,-8,-7,-37],shirt,1.7);
     poly([0,-68,18,-55,0,-60,24,-29,6,-32,16,-24,-4,-33],i===5?'#bb7254':'#1008225e');
     poly([-4,-18,17,-9,-3,-12,20,-3,-2,0],i===5?'#cf906b':'#1008226d');
     panel([-12,-97,-34,-81,-25,-73,-32,-66,-10,-27,-9,-43,5,-67],shade);
     poly([-14,-93,-30,-81,-23,-73,-28,-67,-12,-41,-19,-67,-6,-69],col);
     panel([19,-97,32,-90,37,-80,29,-78,36,-74,24,-27,25,-61],shade);
     poly([22,-92,28,-88,33,-81,28,-78,33,-74,27,-48,27,-76],hi);
     line([-12,-96,-29,-84,-21,-72],hi,1.8);
     if(i===1){
       for(let j=0;j<5;j++)rivet(-8,-62+j*15,1.8);
       panel([-24,-54,-11,-55,-10,-47,-21,-46],col,1.2);
       line([-21,-43,-17,-35,-12,-36],lo,.85)
     }
     if(zip){
       line([-5,-77,-7,-46,-6,-9,-10,7],hi,2);
       for(let j=0;j<22;j++)line([-8,-63+j*3,-5,-63+j*3],gold,.88);
       // Tiny, original tuxedoed spectator on a black concert tee.
       local(11,-44,.14,()=>{
         circle(0,-6,8,'#090713');circle(0,3,12,'#090713');circle(0,4,9,cream);
         circle(-3,-7,2.5,cream);circle(3,-7,2.5,cream);
         circle(-2,-7,1.1,edge);circle(3,-7,1.1,edge);
         poly([-6,-4,0,-7,6,-4,0,-1],gold);
         for(let k of [-1,1])panel([7*k,8,12*k,11,6*k,15,1*k,13],gold,.9)
       })
     } else if(i===5) {
       panel([-12,-101,15,-92,19,-78,21,-41,9,-57,1,-73],'#ffecbd');
       for(let j=0;j<5;j++)line([-7+j*3,-88+j*8,17+j*.3,-79+j*8],'#873b30',1.3);
       circle(30,-62,10.5,gold);circle(30,-62,9.3,'#191a4b');
       line([23,-57,34,-68],cream,1.15);circle(28,-63,1.2,gold);circle(34,-61,1.3,gold);
       line([28,-57,35,-57,31,-62],cream,.9)
     }
   } else if(i===0) {
     panel([-28,-79,-4,-94,14,-70,-1,-58,-5,-31,-18,-67],col,1.25,gold);
     line([-23,-25,-4,-5,6,-1,25,-19],gold,2);
     for(let j=0;j<4;j++)rivet(10,-49+j*12,2.2);
     for(let j=0;j<3;j++){
       let y=-97+j*11;
       panel([-16+j*4,y-2,19,y+2,22-j*3,y+11,16,y+8,13,y+13,7,y+10,2,y+14,-2,y+10,-9+j*3,y+10],cream,1.2);
       hatch(-2,y+2,10,1,8,'#80283095')
     }
     circle(5,-81,7,gold);circle(5,-81,5,'#94012d');circle(4,-83,2,'#ffce7a')
   } else {
     let admiral=i===2;
     panel([-15,-97,9,-86,20,-95,27,-80,14,-52,-11,-73],admiral?cream:shade,1.2);
     if(admiral)poly([5,-84,13,-85,17,-72,14,-53,6,-74,9,-79],lo);
     panel([-14,-95,9,-84,-6,-64,-10,-74,-20,-71,-29,-80],shade);
     poly([-15,-91,5,-84,-7,-72,-10,-78,-20,-76],col);
     line([-27,-82,-13,-94,7,-84],hi,1.6);
     if(admiral) {
       panel([20,-94,31,-85,23,-82,28,-74,8,-50],shade);
       for(let n=0;n<3;n++)for(let k=0;k<5;k++)rect(19+2.9*k,-64+n*4,3,3,['#fe4c37',cream,gold,'#e65134','#35daf7'][(k+n*2)%5]);
       for(let j=0;j<4;j++)for(let k of [-7,16])rivet(k,-41+j*16);
       line([-24,-12,-5,-1,5,0],lo,1)
     } else {
       panel([16,-88,21,-92,31,-77,28,-64,22,-73],col);
       for(let j=0;j<4;j++)rivet(8,-61+15*j,1.6);
       line([8,-65,8,-8],lo,.8);
       panel([14,-55,32,-53,30,-39,23,-36,15,-40],col,1.1);
       line([14,-52,21,-48,31,-49],lo,1);
       panel([-32,-10,33,-10,33,1,-32,1],'#592722');
       line([-30,-8,29,-8],'#ab6334',1.4);
       panel([-2,-10,14,-10,14,1,-2,1],gold);rect(1,-8,10,6,lo);line([0,-5,8,-5],gold,1)
     }
   }
 }
 // Shoulder-relative hand targets. Each new gesture is a whole character performance,
 // not an identical elbow path with differently colored particles.
 const gestures=[
 // ready front/rear    quick            special          super
 [[78,8,-.56,-78,18,-1.56],[96,39,.16,-43,-48,-2.28],[78,-52,-1.16,-103,31,-2.7],[36,-87,-1.27,-84,-60,-2.5]],
 [[97,24,-.57,1,41,-.69],[89,34,.04,-80,50,-2.6],[64,44,-.51,36,-22,-1.1],[93,-56,-.88,-109,9,-2.73]],
 [[78,-16,-.64,-103,51,-2.97],[99,44,-.19,-53,49,-.53],[89,28,-.58,42,-11,-.91],[70,-62,-1.01,-83,-42,-2.36]],
 [[80,3,-1.05,22,21,-.75],[94,65,.47,-81,16,-2.41],[65,-10,-1.54,52,36,-.75],[102,-6,-.32,68,-22,-.63]],
 [[97,22,-.61,-59,7,-1.26],[87,16,-.22,33,65,.17],[108,2,-.66,69,24,-.29],[64,-69,-1.26,-85,-50,-1.93]],
 [[81,-4,-.83,5,52,-.56],[93,-39,-.67,-49,74,.09],[22,-82,-1.69,-99,44,-3.18],[70,-61,-1.28,-58,-69,-1.62]]
 ];
 function smooth(a){a=clamp(a);return a*a*(3-2*a)}
 function draw(i,f,t) {
   const [coatPal,pants]=fits[i],a=f.act,spell=a?a.n+1:0;
   let rise=a?a.age/max(.01,a.wind):0,fall=a?max(0,(a.age-a.wind)/max(.01,a.end-a.wind)):0;
   let load=a&&rise<1?sin(Math.PI*rise):0,cast=a?smooth((rise-.28)/.72)*(1-smooth((fall-.19)/.81)):0;
   let walk=f.walkMix??(f.walk?1:0),cycle=f.stride||0,z=f.z||0,jump=smooth(z/147),block=f.guard?1:0,hit=f.stun>0?1:0,dash=f.dash>0?1:0,won=f.pose==='V'?1:0;
   let pulse=t*[4.4,4,3.8,5,4.6,4.3][i]+i*.73,step=sin(cycle)*walk;
   let breathe=(1-walk)*(1-cast)*(1-won),energy=sin(pulse),tip=cos(pulse);
   let bias=[.025,.084,-.014,.15,.11,.04][i],push=[.16,.23,.12,.24,.27,.11][i];
   let X=cast*15-hit*11+dash*28+energy*3*breathe+step*3-load*10;
   let Y=-[155,154,162,142,133,160][i]+energy*[2.5,3,2,4,5,2.6][i]*breathe+block*20+dash*16+abs(step)*7+jump*16+hit*7-won*(i===4?24:10)+load*10;
   let lean=bias+push*cast*(spell===3?-.53:1)-load*.14+step*.074-hit*.41+dash*.42-won*.14+tip*.03*breathe;
   let width=[68,82,71,69,92,73][i],falling=f.pose==='F';
   width-=walk*(width-52);
   if(falling){X=4;Y=-151;lean=.04;width=15;jump=0;walk=0;hit=0;}
   function torso(x,y){return [X+cos(lean)*x-sin(lean)*y,Y+sin(lean)*x+cos(lean)*y]}
   function leg(k) {
     const front=k>0,flare=i===5||i===2,boots=i===0;
     // Travel is matched to the game's 225 px local stride. The planted foot slides
     // backward under the root while the lifted one swings through on a separate arc.
     let u=((cycle/(Math.PI*2)+(front?0:.5))%1+1)%1,fly=max(0,sin((u-.5)*Math.PI*2))*walk;
     let sweep=u<.5?1-u*4:-cos((u-.5)*2*Math.PI);
     let x=k*(width-won*18)+56.25*sweep*walk+dash*(front?20:-24)-k*jump*(front?25:47);
     let foot=[x,-16-30*fly-jump*(front?(i===0?48:78):22)],upper=[X+k*14,Y+6];
     let knee=[(upper[0]+x)*.48+(front?34:-11)+jump*(front?56:21)+block*13+fly*18,(Y+foot[1])*.49-(front?12:0)-jump*12-fly*8];
     if(i===0&&jump){knee[0]-=35*jump;foot[0]+=11*jump*k}
     if(falling){knee[0]=front?45:3;knee[1]=Y+70;foot[0]=front?6:-6;foot[1]=front?-30:-18}
     let ankle=[foot[0],foot[1]-5];
     sleeve(upper,knee,front?27:24,18,pants,k,'pants');
     sleeve(knee,ankle,18,flare?23:boots?12:15,boots?fits[i][2]:pants,k,boots?'boot':'shin');
     footwear(i,foot,jump*(front?.41:-.76)-fly*k*.22,!front);
   }
   c.save();c.lineCap='round';c.lineJoin='round';
   leg(-1);
   if(i===1||i===5){
     if(falling)foldedCloth(i,X,Y);
     else coat(i,X,Y,tip*5+step*14-dash*16-jump*18,lean*.5)
   }
   leg(1);
   if(i===0){
     if(falling)foldedCloth(0,X,Y);
     else bustle(X,Y,t,lean,dash*25+jump*13)
   }
   let [upperX,upperY]=torso(0,-86);
   function arm(k) {
     let front=k>0,n=front?0:3,rest=gestures[i][0],action=gestures[i][spell],phase=sin(pulse+.9*k);
     let S=torso(k*24,-83+phase*1.25);
     let x=lerp(rest[n],action[n],cast)-k*14*load+phase*5*breathe-20*step*k;
     let y=lerp(rest[n+1],action[n+1],cast)+tip*4*breathe+load*(front&&spell===1?-22:17);
     let angle=lerp(rest[n+2],action[n+2],cast)+phase*.12*breathe;
     if(!cast&&!load){x+=jump*(front?-14:-24);y+=jump*(front?-27:5);angle-=jump*.4}
     if(block)[x,y,angle]=front?[57,-21,-1.65]:[47,16,-1.1];
     if(hit)[x,y,angle]=front?[57,46,-.24]:[-87,6,-2.65];
     if(dash)[x,y,angle]=front?[61,52,-1.25]:[-115,33,-3.31];
     if(won)[x,y,angle]=front?[59+5*tip,-83,-1.3]:[1,54,-.67];
     if(falling)[x,y,angle]=front?[35,62,1.2]:[12,58,1.3];
     let W=[upperX+x,upperY+y],dx=W[0]-S[0],dy=W[1]-S[1],dist=max(1,hypot(dx,dy));
     let reach=front?49:53,bend=sqrt(max(0,reach*reach-dist*dist/4));
     let sign=front?1:-1;
     let E=[.5*(S[0]+W[0])-sign*dy/dist*bend,.5*(S[1]+W[1])+sign*dx/dist*bend];
     if(!front){
       // Near elbow arcs outward even when the rear hand crosses the chest.
       let q=smooth((dx+39)/56);
       E[0]=lerp(E[0],S[0]+dx*.4-20,q);
       E[1]=lerp(E[1],S[1]+47+dy*.15,q);
     }
     let rolled=i===1||i===3;
     let forearm=atan2(W[1]-E[1],W[0]-E[0]),offset=atan2(sin(angle-forearm),cos(angle-forearm));
     angle=forearm+clamp(offset,-1.04,1.04);
     sleeve(S,E,i===0?22:i===4?23:19,i===0?18:15,coatPal,k,'arm');
     if(i===0)onBone(S,E,d=>{for(let j=0;j<3;j++){
       let y=2+j*d*.25;
       panel([-20,y,0,y+3,18,y-2,19,y+3,0,y+10,-19,y+6],j===1?'#f29b61':'#ffd687',.85)
     }});
     sleeve(E,W,rolled?13:16,rolled?7:10,rolled?skin:coatPal,k,'fore');
     cuff(E,W,i);
     palm(W,angle,(block?.38:front?.46:.12)+cast*.51,i,!front&&cos(angle)<-.42);
     if(i===0&&!front&&!hit&&!dash&&!block&&!falling) {
       local(...W,angle+1.58,()=>{for(let j=-1;j<2;j++)local(0,-17,j*.47,()=>card(0,-8))})
     }
     return W
   }
   let wrist=arm(1);
   local(X,Y,lean,()=>tunic(i));
   arm(-1);
   head(i,...torso(1,-99),lean*.47-hit*.24+tip*.034-.08*won);
   c.restore();return wrist
 }
 return draw
})();
function rig(i,f,t){return painter(i,f,t)}
function card(x,y){
 // One 20 × 30 punch card, including the ones on the loom and at the pins.
 c.save();c.translate(x,y);
 poly([-10,-15,1,-15,10,-6,10,15,-10,15],ink);
 poly([-8,-13,0,-13,8,-5,8,13,-8,13],grad(-8,10,6,-7,'#e09c4c','#fff1b0',snow));
 for(let u of [-5.4,-.8])circle(u,-9.5,1.65,ink);
 // Staggered Jacquard slots, paired binding holes and a notched corner.
 for(let j=0;j<5;j++)for(let k=0;k<3;k++){
  if([3,6,5,7,2][j]&(1<<k))rect(-6.6+5*k,-5.6+3.7*j,3.6,2.1,ink)
 }
 rect(-8,11,16,1.5,'#bf5929');
 c.restore()
}
