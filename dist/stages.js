// Street Coder — hand-built scenic cycloramas.
// Each theatre paints at 640 x 360: sky, distant scenery, animation, the apron and atmosphere.
(() => {
 'use strict';
 let g, seed;
 const TAU=Math.PI*2, {sin,cos,round:R,floor:F,min,max,abs,pow}=Math, cache=[];
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const roll=n=>F(rng()*n);
 const mod=(n,m)=>(n%m+m)%m;
 const each=(n,f)=>{for(let i=0;i<n;i++)f(i)};
 function paper(w,h) { let a=document.createElement('canvas');a.width=w;a.height=h;return a }
 const board=paper(640,360),brush=board.getContext('2d',{alpha:false});
 function tile(w,h,paint) {
   let a=paper(w,h),p=g;g=a.getContext('2d');g.imageSmoothingEnabled=false;paint();g=p;return a;
 }
 function plate(paint) {return tile(768,360,()=>{g.translate(64,0);paint()})}
 function stamp(a,x=0,y=0) {g.drawImage(a,R(x),R(y))}
 function layer(a,p=0) {stamp(a,-64-p,0)}
 function obj(x,y,f,s=1,a=0) {g.save();g.translate(R(x),R(y));if(s!==1)g.scale(s,s);if(a)g.rotate(a);f();g.restore()}
 function mix(opacity,f,style='source-over') {g.save();g.globalAlpha*=opacity; g.globalCompositeOperation=style; f();g.restore()}
 function box(c,x,y,w,h) {
   if(!w||!h)return;
   g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h));
 }
 function gradient(x,y,a,b,c) {let l=g.createLinearGradient(x,y,a,b);c.forEach((s,i)=>l.addColorStop(i/(c.length-1),s));return l}
 function band(y,h,...c) {box(gradient(0,y,0,y+h,c),-65,y,770,h)}
 function glow(c,x,y,r,scale=1) {
   g.save();g.translate(x,y);g.scale(1,scale);
   let l=g.createRadialGradient(0,0,0,0,0,r);l.addColorStop(0,c);l.addColorStop(1,c.slice(0,7)+'00');
   box(l,-r,-r,r*2,r*2);g.restore();
 }
 function dot(c,x,y,r,w=r) {g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,w,0,0,TAU);g.fill()}
 function path(c,w,pts) {
   g.beginPath();g.moveTo(R(pts[0]),R(pts[1]));
   for(let i=2;i<pts.length;i+=2)g.lineTo(R(pts[i]),R(pts[i+1]));
   if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()} else {g.fillStyle=c;g.fill()}
 }
 function link(c,w,...pts){path(c,w,pts)}
 function shape(c,...pts){path(c,0,pts)}
 function ring(c,x,y,r,w=1,a=0,b=TAU){g.beginPath();g.arc(x,y,r,a,b);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
 function cable(c,w,x,y,X,Y,d) {let p=[];each(30,i=>{let u=i/29;p.push(x+(X-x)*u,y+(Y-y)*u+4*u*(1-u)*d)});path(c,w,p)}
 function sign(c,x,y,txt,size,shear=0) {
   obj(x,y,()=>{g.transform(1,0,shear,1,0,0);g.fillStyle=c;g.font='900 '+size+'px monospace';g.textAlign='center';g.fillText(txt,0,0)})
 }
 // Antique handrail with alternating supports.
 function rail(y,clr,trim,rods=4) {
   for(let i=0;i<rods;i++){let yy=y+(256-y)*i/(rods-1);box(clr,-64,yy,768,i===0?4:2);box(trim,-64,yy,768,1)}
   for(let x=-45;x<706;x+=61) {
     box(clr,x,y-3,6,263-y);box(clr,x-2,y-4,10,4);box(trim,x-2,y-4,10,1);box(trim,x,y+1,1,258-y);
     box(clr,x-3,254,12,7);box(trim,x-3,254,12,2)
   }
 }
 function stars(n,hi,col) {
   each(n,()=>{let x=roll(770)-65,y=roll(hi);box(col,x,y,1,1);
     if(roll(27)===0){box(col,x-1,y,3,1);box(col,x,y-1,1,3);glow('#a4e7ff55',x,y,6)}})
 }
 function glints(t,px,n=10) {
   each(n,i=>{let k=pow(max(0,sin(t*2.2+i*8)),6),x=mod(i*1993.3-px,640),y=23+mod(i*354.7,122);
     if(k>.2)mix(k*.85,()=>{box('#fffad7',x-2,y,5,1);box('#ffffff',x,y-2,1,5)})})
 }
 function streaks(n,y,h,c,l=100) {
   each(n,()=>{let x=roll(810)-80,Y=y+roll(h),w=roll(l);shape(c,x,Y,x+w,Y-2,x+w*.69,Y+1,x+2,Y+1)})
 }
 // Inked metal panel floor; projected courses get larger towards the near edge.
 function deck(colors,split,style='line') {
   let [back,front,edge,lit,accent]=colors;
   band(258,102,back,front);box(edge,-64,258,768,7);box(lit,-64,259,768,1);box(accent,-64,264,768,1);
   for(let row=0;row<6;row++) {
     let d1=pow(1.42,row),d2=d1*1.42,yy=249+15*d1,Y=249+15*d2;
     box(edge,-64,Y,768,1);box(lit,-64,Y+1,768,1);
     for(let i=-16;i<=16;i++){
       let h=split*(i+(style==='brick'&&row%2?.5:0)),x=320+(1+d1*.58)*h,X=320+(1+d2*.58)*h;
       if(max(x,X)<-70||min(x,X)>708)continue;
       if(roll(3)===0)shape(roll(2)?'#00031c1a':'#efefff0c',x,yy+2,x+(1+d1*.58)*split,yy+2,X+(1+d2*.58)*split,Y,X,Y);
       link(lit,1,x+1,yy+1,X+1,Y);link(edge,1.3,x,yy+1,X,Y);
       if(style==='line')for(let j of [-4,3]) {box(edge,x+j,yy+3,2,2);box(lit,x+j,yy+4,2,1)}
       if(style==='wood') {
         each(8,()=>{let u=rng(),Yw=yy+1+u*(Y-yy-3),x1=x+u*(X-x);
           box(roll(2)?'#28255842':'#9091fb38',x1+2+rng()*split*1.2,Yw,roll(split),1)});
       }
     }
   }
   each(340,()=>{let x=roll(768)-64,y=roll(100)+260;box(roll(2)?'#08041435':'#d9f0ff18',x,y,2+roll(8),1)});
 }
 function medallion(light,dark,star) {
   obj(320,302,()=>{
     g.scale(1,.245);
     for(let r of [83,108,118])ring(dark,0,0,r,7);
     for(let r of [81,106,120])ring(light,0,0,r,3);
     each(32,i=>obj(0,0,()=>{
       box(light,-2,-116,4,7);
       if(!star){box(light,-5,-102,10,12);box(dark,-2,-98,4,6)}
     },1,TAU*i/32));
     if(star)each(8,i=>obj(0,0,()=>{
       shape(light,-21,-21,0,-97+i%2*29,0,0);shape(dark,21,-21,0,-97+i%2*29,0,0)
     },1,TAU*i/8));
     else {
       ring(light,0,0,49,4);ring(dark,0,0,45,5);
       each(12,i=>obj(0,0,()=>{
         ring(light,0,-68,16,4);dot(dark,0,-68,6)
       },1,TAU*i/12));
       sign(light,0,20,'∑',60)
     }
   })
 }
 function hazard(y,h,bg,ink) {
   box(bg,-64,y,768,h);for(let x=-80;x<715;x+=20)shape(ink,x,y,x+10,y,x+4,y+h,x-6,y+h);
   box('#ffffff61',-64,y,768,1);box('#080535a0',-64,y+h-1,768,2)
 }
 // A distant gallery of spectators with 3 different cheering cycles.
 function audience(clr,shine,x0,x1,y,n) {
   let folks=Array.from({length:n},(_,i)=>[x0+(x1-x0)*(i+.2)/n+roll(5),y+roll(8),roll(3),rng()*6]);
   return Array.from({length:8},(_,k)=>tile(x1-x0+40,86,()=>{
     g.translate(-x0+20,65-y);
     for(let [x,z,kind,start] of folks) {
       let b=sin(k*TAU/8+start),Y=z-28+2*b;
       link(clr,6,x-3,Y+2,x-4,z+10);link(clr,6,x+3,Y+2,x+4,z+10);
       box(clr,x-6,Y-12,13,21);box(clr,x-2,Y-17,5,7);
       dot(clr,x,Y-18,5,6);box(shine,x-3,Y-24,6,1);box(shine,x-4,Y-23,2,2);
       for(let i of [-1,1]) {
         let f=(kind===0||kind===(i>0?1:2)),xx=x+i*(f?12+b:9),yy=Y-(f?25+b*4:3);
         link(clr,4,x,Y-10,x+8*i,Y-(f?14:2),xx,yy);
         box(clr,xx-2,yy-3,4,5);box(shine,xx-2,yy-3,4,1);
         link(shine,.85,x+i*3,Y-12,x+i*7,Y-(f?14:11))
       }
       if(kind===0)box(clr,x-5,Y-22,12,2)
     }
   })).map(a=>[a,x0-20,y-65])
 }
 function cheer(frames,t,p){let [a,x,y]=frames[F(t*7)%8];stamp(a,x-p,y)}
 // Cast-iron mechanism, seen through the stained glass of the engine room.
 function cog(r,n,c,h,edge) {
   let z=r+6;return tile(2*z,2*z,()=>obj(z,z,()=>{
     each(n,i=>obj(0,0,()=>{
       box(c,-4,-r-2,8,9);box(edge,-4,-r-2,8,2)
     },1,TAU*i/n));
     for(let j=0;j<6;j++)obj(0,0,()=>{box(c,-4,-r+5,8,r);box(h,1,-r+5,2,r)},1,j*TAU/6);
     for(let [a,b,w] of [[c,r-5,10],[edge,r-2,2],[h,r-8,1],[c,10,8],[edge,12,2],[h,6,3]])ring(a,0,0,b,w);
     dot(c,0,0,6);dot(edge,0,-1,3)
   }))
 }
 function spin(a,x,y,t) {obj(x,y,()=>stamp(a,-a.width/2,-a.height/2),1,t)}
 function gas(x,y) {
   let ink='#211328',edge='#e38a46';
   box(ink,x-2,y,5,260-y);box(edge,x-2,y,1,258-y);
   box(ink,x-4,y+14,9,7);box(ink,x-5,235,11,25);box(ink,x-7,251,15,9);box(edge,x-4,235,4,22);
   box(ink,x-10,y+10,20,3);shape(ink,x-9,y+10,x-12,y-10,x+12,y-10,x+9,y+11);
   shape(ink,x-15,y-9,x,y-21,x+15,y-9);box(ink,x-1,y-24,3,10);box(edge,x-13,y-10,26,1);
   shape('#fff4b6',x-9,y-8,x+9,y-8,x+6,y+8,x-6,y+8);box('#bd4d2f',x-1,y-8,2,16);
   glow('#ff882c80',x,y,39);glow('#ffed8877',x,y,17)
 }
 function london() {
   const sky=plate(()=>{
     band(0,252,'#382150','#ac3b61','#f57d53','#ffcf75','#e17668');glow('#fff2a678',426,129,122);
     streaks(65,64,82,'#ffba7155',160);streaks(36,0,112,'#64235042',210);
     dot('#fff7a6',426,134,34);glow('#ffda7494',426,134,80);
     each(10,i=>box('#f4865882',384,137+i*3.5,84,1+i*.2));
     each(2,k=>{
       let c=k?'#7a3551':'#bc5059',y=k?184:168;
       for(let x=-64;x<705;){let w=9+roll(15),Y=y+roll(26);box(c,x,Y,w,62);
         shape(c,x,Y,x+w*.35,Y-5,x+w*.9,Y-5,x+w,Y,x+w,Y+1,x,Y+1);
         box(c,x+4,Y-10,4,12);box(c,x+2,Y-11,8,3);
         for(let j=0;j<4;j++)if(roll(3)===1)box('#ef976a',x+4*j,Y+4,2,4);
         x+=w+1
       }
     });
     let c='#843857';
     box(c,315,163,77,68);dot(c,354,161,25);
     box(c,350,128,8,14);dot(c,354,128,5);box(c,353,117,2,16);
     each(12,i=>box('#ffb062',329+i*4,160,2,12));box(c,323,157,62,3);
     each(2,j=>obj(447+j*29,175,()=>{
       box(c,-12,-23,24,57);box(c,-15,-29,30,10);shape(c,-11,-26,-6,-40,0,-51,6,-40,11,-26);
       for(let a of [-12,11]){box(c,a-1,-37,3,28);shape(c,a-2,-37,a,-43,a+2,-37)}
       each(5,i=>box('#ef8f65',i*4-9,-14,2,21))
     },1-j*.27));
     band(182,64,'#ed845d25','#ef7759aa');
   });
   const balloon=tile(90,36,()=>{
     let c='#63294b';shape(c,20,10,5,1,1,1,5,10,1,20,5,20,19,11);dot(c,43,10,33,10);
     dot('#a94852',43,8.5,31,7.5);dot('#da6f56',46,6,27,5);box('#ffb45d',29,4,31,1);
     for(let j of [24,40,63])link(c,1,j,3,j-2,12,j,19);
     box(c,36,20,17,5);box('#ffc86c',38,21,11,1);box(c,38,25,8,2);
     link(c,1,33,18,34,22,37,23);link(c,1,59,17,55,21,52,23);
   });
   const facade=plate(()=>{
     // Graduated brass dial and cut-glass tracery.
     obj(223,112,()=>{
       let d='#32172e',e='#d67341',brass='#ffb950';
       dot(d,0,0,100);dot('#ef8b4f',0,0,91);
       glow('#ffe982',0,0,90);
       for(let r of [94,82,64,55,24,18]){ring(brass,0,-1,r,4);ring(d,0,0,r,3)}
       each(60,i=>obj(0,0,()=>{
         box(d,-1,-90,2,5);
         if(i%5===0){box(d,-2,-81,4,16);box(e,-1,-80,2,13);box(d,-1,-64,2,46);dot(d,0,-59,4);dot(brass,0,-59,2)}
         else box(d,-.5,-79,1,4)
       },1,TAU*i/60));
       each(12,i=>obj(0,0,()=>{ring(d,0,-44,11,1.5);dot(d,0,-38,3)},1,TAU*(i+.5)/12));
       link(d,5,-32,-29,0,0,31,-60);shape(d,0,6,28,-58,38,-69,34,-54,7,5);
       dot(d,0,0,10);dot(brass,0,0,6);dot(d,0,0,3);
       glow('#ffb43755',0,0,125);
     });
     let d='#441932';
     for(let x=-15;x<=710;x+=110){
       link(d,4,x,7,x+55,42,x+110,7);link('#ed8840',1,x,10,x+55,45,x+110,10)
     }
     for(let x of [95,552]){
       ring(d,x+(x<320?255:-255),245,255,18,Math.PI,TAU);
       ring('#e36d42',x+(x<320?255:-255),244,247,3,Math.PI,TAU);
       box(d,x-13,-1,26,227);box('#812b3e',x-8,-1,6,215);box('#c76240',x+9,0,3,213);
       for(let y of [40,135,174]){box(d,x-20,y,40,10);box('#ec8947',x-20,y,40,2)}
     }
     band(154,98,'#39122800','#451836d5','#2c1231');
   });
   let wheels=[cog(50,19,'#30132d','#bc5236','#ee8e40'),cog(32,12,'#442030','#cf5335','#ffab4b'),cog(78,28,'#24152d','#aa4838','#e27644')];
   let crowd=audience('#30142c','#ffad55',145,511,253,26);
   const front=plate(()=>{
     rail(218,'#241328','#b46043',3);
     for(let x of [111,528])gas(x,172);
     for(let x of [19,620]) {
       let d='#1c1324';box(d,x-13,-1,26,261);box('#883247',x+4,0,6,260);
       for(let y of [18,82,192,231]){box(d,x-21,y,42,20);box('#a94c3c',x-20,y+2,40,3);box('#ff9a4c',x-15,y+2,14,1)}
     }
     deck(['#482139','#2a1b31','#150f26','#804034','#e48845'],46);
     for(let y of [268,333]){box('#1d1126',-64,y,768,6);box('#a75b34',-64,y,768,2);box('#e88143',-64,y,768,1);
       for(let x=-64;x<707;x+=23){box('#eea141',x,y+2,4,2);box('#592532',x+2,y+2,1,2)}
     }
     medallion('#ba733d8e','#170817aa',false);
     glow('#ed874333',319,288,192,.24);
     for(let x of [111,528])glow('#ff78442f',x,298,43,1.3)
   });
   return (t,p)=>{
     layer(sky,p*5);stamp(balloon,mod(409+t*5,800)-80-p*9,78+sin(t*.64)*3);
     layer(facade,p*17);
     for(let [id,x,y,d] of [[2,19,160,1],[0,116,230,-1],[1,167,175,1],[1,519,209,-1],[2,608,155,1],[0,646,267,-1]])spin(wheels[id],x-p*25,y,t*d*(id===1?.36:.2));
     cheer(crowd,t,p*26);layer(front,p*31);
     each(19,i=>{let x=mod(i*291-t*(12+i%6)-p*33,706)-33,y=mod(47*i+t*(13+i%9),334)-38;
       obj(x+sin(t+i*9)*21,y,()=>{let h=3*cos(t*3+i);box('#ffdd8c',-4,-h,8,h*2);box('#923d36',-3,-h*.6,3,1)},1,.6*sin(t*2+i))})
   }
 }
 // Bell after dark. Pixel windows are lit in broken bands, like punched data.
 function alley(){
   const far=plate(()=>{
     band(0,261,'#19163d','#234a72','#1fa5b5','#02678b','#10132f');
     glow('#61fdec60',325,138,175);
     streaks(28,53,67,'#39195655',138);
     for(let i=0;i<3;i++) {
       let c=['#347394','#17406a','#101f43'][i];
       for(let x=-68;x<705;){
         let w=18+roll(42),y=47+roll(72)+i*23;
         box(c,x,y,w,174);box(c,x+2,y-5,w*.6,8);box(c,x+8,y-10,1,11);
         box('#aefaff40',x,y,2,140);box('#04082136',x+w*.65,y,w*.35,153);
         for(let a=y+4;a<205;a+=6){
           let col=roll(7)?'#69fbff56':'#ffa5779c';
           if(roll(5))for(let u=x+4;u<x+w-4;u+=5)if(roll(3))box(col,u,a,3,2)
         }
         if(roll(2))box('#f74b6f',x+7,y-11,2,1);x+=w+3;
       }
       if(i<2)band(72,101,'#2bd7dd00','#17cbdc80')
     }
     let c='#13204a';
     shape(c,376,193,401,54,404,54,428,193);box(c,400,17,4,56);
     box('#fb346f',401,24,2,60);
     for(let y of [62,70,103]) {
       box(c,389,y,26,7);box('#f63378',392,y+1,20,1);box('#ffbc68',395,y+3,14,1)
     }
     box('#53e1fb',389,78,3,5);band(126,87,'#05bada00','#1d6591');
     box('#061e39',-64,211,768,38)
   });
   let train=tile(166,44,()=>{
     box('#121033',1,1,164,42);box('#423965',0,4,166,32);box('#241f46',0,9,166,26);
     box('#9eddf4',1,1,164,1);box('#ed3872',0,33,166,3);
     each(9,i=>{let x=4+18*i;
       if(i%4===0)box('#464473',x,6,15,33);
       box('#53c7dc',x+1,10,13,13);box('#efe8da',x+1,11,13,3);
       dot('#205379',x+4,21,3);box('#205379',x+6,20,8,3)
     });
   });
   const mid=plate(()=>{
     let steel='#0c0e29',edge='#43588b';
     box(steel,-64,197,768,46);box(edge,-64,198,768,4);
     for(let x=-66;x<710;x+=44) {link(edge,3,x,218,x+22,203,x+44,218);box('#f6a450',x,202,4,2)}
     box('#128fbd',-64,219,768,1);band(223,42,'#042b4800','#0d619a');
     for(let side of [0,1])obj(side?640:0,0,()=>{
       if(side)g.scale(-1,1);
       let c=side?'#ed3462':'#18ecea';
       shape('#0d1435',-75,0,81,0,133,48,133,247,-75,264);box('#131638',132,49,12,176);
       for(let y=12;y<245;y+=38){
         box('#333566',-65,y,154,26);box('#10264b',-65,y+2,152,24);
         for(let x=-53;x<83;x+=23) {
           if(roll(5))box(roll(2)?'#13507a':'#2e2944',x,y+2,19,21);
           box('#0b1127',x,y+1,19,7);box('#020927',x,y+13,19,1)
         }
         box('#020923',-64,y+27,160,9);box('#1e7ca0',-64,y+27,160,2);
         link('#20315c',2,95,y+28,143,y+37)
       }
       for(let x of [78,84,89,119]){box(steel,x,0,4,226);box(edge,x,0,1,226)}
       for(let y=71;y<=177;y+=31){box(steel,106,y,31,28);box('#0f394b',106,y,31,1);box(c,111,y+4,18,2)}
       box('#060823',-60,195,180,67);box('#41618a',-50,195,170,1);
       for(let x of [0,48,96]){
         box(edge,x-24,207,43,33);box('#192447',x-23,209,41,31);
         dot(steel,x-7,224,14);ring('#325383',x-7,224,12,2);
         each(6,j=>obj(x-7,224,()=>box('#243d70',-2,-11,4,9),1,j*TAU/6));
         for(let k=0;k<9;k++)box(steel,x+8,212+k*3,8,1)
       }
       link(steel,5,173,229,173,92,205,92);
       box('#151635',186,86,33,10);box('#aafffc',188,94,29,2);glow('#49ffff80',201,96,31);glow('#5effff91',201,97,36,.17)
     });
     for(let y of [9,14,20,51])cable(steel,1,119,y,562,y-22,y>21?26:49);
     for(let p of [112,522]){
       box(steel,p,0,6,213);
       for(let yy of [25,32,67])box(steel,p-25,yy,56,3);
       box('#301b45',p-16,18,43,12)
     }
     const pink='#ff377a',blue='#11efdf';
     function neon(x,y,w,h,c) {
       box('#070928',x-4,y-4,w+8,h+8);
       box(c,x,y,w,h);box('#160d2c',x+2,y+2,w-4,h-4);
       glow(c+'52',x+w/2,y+h/2,w*1.4,h/w)
     }
     neon(98,36,52,125,pink);
     for(let i=0;i<4;i++)sign('#ffcfb4',124,63+29*i,'UNIX'[i],30);
     neon(475,42,70,68,blue);sign('#b3ffee',510,99,'C',64,-.15);
     neon(485,117,50,17,'#ff9d3b');sign('#ffe9b9',510,129,'STDIO',12);
     neon(-8,164,83,23,blue);sign('#bcffef',33,181,'#include',14);
     neon(550,159,125,29,pink);sign('#ffd1bc',611,180,'/dev/null',20);
     glow('#fa00642f',122,115,104);glow('#00fff432',490,102,111);
     band(188,75,'#08164100','#1119394f','#19224b96');
   });
   let front=plate(()=>{
     rail(211,'#060820','#725f9d',4);
     for(let x=-64;x<700;x+=122) {
       box('#0b0927',x-17,227,34,8);box('#ee9965',x-12,229,24,2);glow('#ff393c4d',x,231,23)
     }
     deck(['#151139','#080e29','#0a0a22','#324574','#19bfd4'],37);
     for(let [x,c] of [[126,'#ff1859'],[40,'#14daff'],[320,'#2275e2'],[510,'#18ffdf'],[594,'#fb135c']]){
       glow(c+'45',x,308,49,1.8);
       each(116,()=>{let z=roll(96);box(c+(roll(5)?'2a':'61'),x+roll(74)-54,265+z,roll(48),1)})
     }
     for(let y of [274,331]){
       box('#090823ce',-64,y,768,4);
       for(let x=-64;x<710;x+=6)box('#35385a',x,y,1,4)
     }
   });
   return (t,p)=>{
     layer(far,p*6);let x=mod(t*145,2280)-1440;
     for(let i=0;i<5;i++)stamp(train,x+i*166-p*14,157);
     if(x<685)glow('#73fffe8c',x+830-p*14,179,41,.6);
     if(sin(t*5)>0)glow('#ff286d',402-p*6,17,10);
     layer(mid,p*24);layer(front,p*29);
     mix(.28+.15*cos(8*t),()=>glow('#ff1570',124-p*24,104,54,1.65),'screen');
     each(110,i=>{let y=mod(i*17+t*(216+i%14*13),378)-22,x=mod(i*131.4-t*64-y*.17-p*22,651);
       link(i%3===1?'#76dfff36':'#fbefff32',.78,x,y,x-2,y+10+i%7)});
     each(48,i=>{let k=mod(i*15.4+t*(1.4+i%3),1);if(k<.5)mix(.45-.8*k,()=>{
       let x=mod(i*473-p*29,670),y=268+i*47%92;
       ring('#8cceff',x,y,k*13,.75,0,.16*TAU);box('#9eeefd',x-k*14,y,k*23,1)
     })})
   }
 }
 function cloud(x,y,s,color='#daf8f2',shade='#98d5ed',lit='#fff8e0') {
   obj(x,y,()=>{
     each(21,i=>{
       let z=i*7-68,r=8+roll(20)*(1-abs(z)/77),b=sin(i*.31)*8;
       dot(shade,z,-b,r*1.2,r*.7);dot(color,z,-b-r*.3,r*1.15,r*.72);
       dot(lit,z+2,-b-r*.6,r*.86,r*.52)
     });
     each(14,i=>box(color,roll(148)-73,roll(14),roll(41),1))
   },s)
 }
 function flags(x,y,w,bow,t) {
   let col=['#ec4338','#fff5c7','#ffa932','#1375aa'];
   cable('#352f4a',1,x,y,x+w,y,bow);
   each(19,i=>{
     let u=(i+.5)/19,X=x+w*u,Y=y+4*u*(1-u)*bow;
     let a=sin(t*5-i*1.7),xx=X+5+a*4;
     shape(col[(i*3)%4],X-6,Y,X+6,Y,xx,Y+14+a*3);
     shape('#171c4c48',X,Y,X+6,Y,xx,Y+14+a*3)
   })
 }
 function waves(t,y,h) {
   each(50,i=>{let l=max(0,sin(3*t+i*76))*14;if(l>1)box('#dbfffa9f',mod(i*337+t*7,650)-5,y+(i*71%h),l,1)})
 }
 function harbor(){
   const sky=plate(()=>{
     band(0,240,'#1455ac','#1997db','#5ee1ff','#b4fdf6','#d8f2fc');streaks(37,54,75,'#ffffff44',200);
     cloud(59,81,1.7);cloud(133,56,1.35);cloud(232,98,1.2);cloud(463,102,1.42);cloud(568,71,2.2);cloud(658,42,1.15);
     streaks(50,91,66,'#ffffff4b',131);
     for(let k=0;k<2;k++)for(let x=-67;x<710;x+=10){
       let h=12+sin(x*.029+k*5)*7+roll(13),c=k?'#468ebc':'#62aecf';
       box(c,x,166-h+k*8,11,h+2);box(c,x+3,162-h+k*8,2,6)
     }
     // Cable-stayed bridge.
     for(let x of [95,306,517]){
       let c='#4f81ae',h='#deebed';
       for(let k of [0,7]){box(c,x+k,75,5,95);box(h,x+k,75,1,95)}
       for(let y of [78,88,112])box(c,x+2,y,9,4);
       cable(c,2,x-204,77,x+7,77,44);
       each(17,j=>{let u=(j+1)/18;box(c,x-204+211*u,76+176*u*(1-u),1,54-176*u*(1-u))});
     }
     box('#407198',-65,127,770,6);box('#eeeffa',-65,127,770,2);
     band(168,91,'#0e9dcb','#0092b1','#124e88');
     each(720,()=>box(roll(3)?'#4ac2d2':'#177fa8',roll(769)-64,roll(84)+169,roll(19),1))
   });
   let ship=tile(358,149,()=>{
     let ink='#1a3862',mid='#5983a2',white='#fff6da',red='#d33639';
     box(ink,44,120,278,21);
     for(let x of [59,272]){box(ink,x,27,2,63);box(ink,x-6,40,14,2);box(ink,x+1,32,10,5);box(red,x+1,32,10,3)}
     cable(ink,.85,21,79,60,31,5);cable(ink,.85,60,32,274,32,25);cable(ink,.85,274,32,333,71,6);
     for(let x of [128,187]) {
       shape(red,x,51,x+5,21,x+31,21,x+26,51);shape('#822643',x,51,x+5,21,x+12,21,x+8,51);
       shape(ink,x+4,27,x+6,18,x+32,18,x+30,27);
       box('#ffbd63',x+4,34,24,3)
     }
     for(let i=0;i<4;i++){
       let x=93-i*16,y=49+10*i,w=155+i*29;
       box(white,x,y,w,11);box(mid,x,y,w,2);
       box('#c4e4df',x,y+3,w,6);
       for(let u=x+4;u<x+w-3;u+=8)box(ink,u,y+3,6,5)
     }
     for(let x=70;x<275;x+=34){dot(red,x+12,76,13,4);box('#fdab51',x,72,24,4)}
     shape(ink,5,80,269,80,286,72,353,72,328,104,308,119,38,119);
     shape('#205486',7,80,269,80,286,72,353,72,341,89,307,91,64,91);
     shape(red,23,104,328,104,308,119,38,119);
     shape('#182e55',10,83,230,83,274,111,37,111);
     shape('#151e44',190,112,313,112,308,119,170,119);
     box(white,7,80,262,2);box(white,286,72,66,2);
     each(36,j=>box('#afcddd',24+j*8,87,3,2));
     sign(white,288,99,'COBOL',10,-.27);
     for(let x=7;x<325;x+=8)dot('#dbf4ef',x,119,roll(6)+3,roll(4)+1);
   });
   let dock=plate(()=>{
     for(let side of [0,1])obj(side?640:0,0,()=>{
       if(side)g.scale(-1,1);
       let c='#25456d',h='#db7050';
       box(c,-67,205,213,51);
       for(let x of [33,95])obj(x,210,()=>{
         link(c,6,-22,0,-6,-55,6,-55,24,0);link(h,3,-20,0,-4,-55,8,-55,26,0);
         link(c,5,0,-55,-20,-128);link(c,5,-30,-64,81,-140);
         link(h,3,-30,-66,81,-142);link(c,1,-42,-58,-19,-130,81,-143,81,-85);
         box(c,78,-86,6,7);box(c,-29,-78,39,19);box(h,-29,-80,39,14);box('#9e383b',-27,-80,12,14);box('#ffcb7e',-4,-80,14,8)
       },x===33?1.16:.8);
       for(let i=0;i<3;i++)for(let j=0;j<2;j++){
         let x=i*47-8*side,y=185+j*20,c=['#b74039','#1c527c','#923948'][(i+j+side)%3];
         box(c,x,y,45,19);box('#ffc07d',x,y,45,1);
         each(8,k=>box('#23184571',x+3+k*5,y+2,2,16))
       }
     });
     band(162,101,'#16588a00','#1528657b')
   });
   let left=audience('#153257','#f4cc85',61,187,256,8),right=audience('#153257','#f4cc85',458,582,256,8);
   let front=plate(()=>{
     rail(217,'#193456','#f2f3d4',3);
     for(let x of [30,600]){
       box('#1c304a',x-7,0,14,260);box('#d2d9ac',x-2,0,3,260);
       box('#23385c',x-10,37,20,8);box('#ee9663',x-10,38,20,2);
       ring('#162341',x,229,20,11);ring('#d63724',x,227,20,9);
       each(4,j=>ring('#fff8e2',x,227,20,9,j*TAU/4-.24,j*TAU/4+.24))
     }
     deck(['#587795','#263259','#243051','#93a6b4','#f2d698'],33);
     medallion("#aacbce60","#19255680",true);
     hazard(268,6,'#2b334a','#b48445');
     box('#fdf5d78a',-64,333,768,2);
     each(13,i=>box('#f9d19099',i*61-63,338,37,4))
   });
   return (t,p)=>{
     layer(sky,p*5);
     let x=147+sin(t*.14)*10-p*13,y=82+sin(t)*1.25;
     each(12,i=>{let k=mod(i+t*1.4,6);
       dot('#7a88a766',x+(i<6?147:202)-k*9,y+16-k*5,k*1.5+4,k+3)});
     stamp(ship,x,y);waves(t,203,53);
     each(7,i=>{let X=mod(89*i+t*15,710)-30,Y=51+sin(13*i+t*.76)*5+i*3,k=sin(t*3+i)*4;
       link('#1b436a',1,X-6,Y-k,X-2,Y-1,X,Y+1,X+3,Y-1,X+7,Y-k)});
     layer(dock,p*17);flags(30-p*29,27,570,36,t);cheer(left,t,p*24);cheer(right,t,p*24);layer(front,p*29)
   }
 }
 function foliage(x,y,r,n,lo,mi,hi) {
   each(n,()=>{
     let a=x+sin(rng()*TAU)*rng()*r,b=y+cos(rng()*TAU)*rng()*r,k=r*(.11+rng()*.35);
     dot(lo,a,b,k,k*.75);dot(mi,a-1,b-k*.38,k*.95,k*.66);dot(hi,a-k*.21,b-k*.8,k*.63,k*.38);
     each(10,()=>box(roll(3)?mi:hi,a+roll(k*2)-k,b+roll(k)-k,roll(4)+1,2))
   })
 }
 function tulips(x,y){
   box('#432339',x-24,y,48,12);box('#9e3d32',x-22,y+3,39,8);
   for(let i=0;i<25;i++) {
     let X=x+roll(42)-21,Y=y-2-roll(12),pink=roll(2);
     link('#315043',1,X,Y,X+1,y+4);box('#687c37',X+2,Y+4,2,5);
     box(pink?'#d51d4c':'#f46f2c',X-2,Y-2,5,6);box(pink?'#ff6772':'#ffe58a',X-2,Y-2,4,3);box('#fff3a0',X+1,Y-3,1,2)
   }
   box('#432339',x-24,y,48,3);box('#ffb052',x-24,y,48,1)
 }
 function canal(){
   let sky=plate(()=>{
     band(0,237,'#504e93','#e57781','#ffb56d','#fff098','#f6c57e');
     streaks(110,0,120,'#ffd9924a',138);streaks(38,12,90,'#c0596950',160);
     dot('#fffcd7',275,123,33);glow('#fff9b7a3',275,122,118);
     for(let x=-60;x<706;x+=25){
       let y=132+roll(32);
       box('#b5685d',x,y,23,70);
       shape('#b5685d',x-2,y,x+12,y-21,x+25,y);
       box('#b5685d',x+4,y-18,3,14)
     }
     box('#784458',260,119,19,64);dot('#784458',269,115,10);box('#784458',268,88,3,30);
     each(4,i=>box('#ffb966',261+i*5,117,2,9));
     band(148,58,'#ffd86910','#f69f64');
     for(let x=-61;x<715;x+=40)foliage(x,179+roll(8),20+roll(12),15,'#925156','#a55c4e','#bf8733');
     band(187,77,'#d55f53','#744357','#432f56');
     each(450,()=>box(roll(3)?'#cd6553':'#f4af6e',roll(768)-64,roll(53)+187,roll(24),1));
     glow('#ffd1578e',279,203,51,1);
   });
   let bridge=plate(()=>{
     // Brick bridge with cycle commuters.
     for(let x of [159,282,405]) {
       ring('#793942',x,226,69,14,Math.PI,TAU);
       ring('#e8794e',x,226,74,3,Math.PI,TAU);
       ring('#472a40',x,226,60,5,Math.PI,TAU);
       for(let dir of [-1,1])shape('#793942',x+65*dir,219,x+65*dir,151,x,151,x+38*dir,165,x+49*dir,179);
       for(let i=0;i<20;i++)obj(x,226,()=>{box('#4f273a',0,-73,2,9)},1,(i-10)*Math.PI/21)
     }
     box('#532338',64,149,441,5);box('#ffc270',64,149,441,1);box('#54233a',64,141,441,2);
     for(let x=68;x<508;x+=10)box('#54233a',x,141,2,10)
   });
   let town=plate(()=>{
     // Upright gabled canal houses.
     for(let x of [-68,-5,55,114,414,474,534,594,654]) {
       let c=['#a5423c','#68314a','#c86740','#88343d'][roll(4)],y=86+roll(48),w=58;
       box(c,x,y,w,188-y);box('#56283f',x,y,7,188-y);box('#f59958',x+w-3,y,3,188-y);
       for(let k=0;k<4;k++){
         let X=x+7*k,Y=y-9*k-9;
         box(c,X,Y,w-14*k,11);box('#ffd08a',X-1,Y,w-14*k+2,2);
         box('#541e3a',X,Y+2,2,9)
       }
       box('#53233b',x+25,y-18,8,12);box('#feba66',x+26,y-16,4,7);
       for(let u=x+9;u<x+w-7;u+=16)
         for(let v=y+6;v<173;v+=22) {
           box('#ffbe64',u-2,v-1,14,18);box('#482342',u,v,10,16);
           let col=roll(2)?'#e08148':'#733042';
           box(col,u,v+1,9,7);box(col,u+1,v+9,8,6);box('#49223c',u+4,v,1,16);
           box('#823a40',u-2,v+17,14,2)
         }
       box('#3c1f37',x,179,w,11)
     }
     // Sails stand above the street.
     let c='#422338';
     shape(c,320,193,339,93,367,93,390,193);
     shape('#a44938',332,193,348,96,368,96,388,193);
     shape('#e49143',355,97,366,96,383,193,368,193);
     shape(c,331,98,335,85,354,71,372,85,377,98);
     box('#fdbc59',343,111,5,11);box(c,355,111,8,11);
     box(c,320,135,70,6);box(c,320,124,70,2);each(9,i=>box(c,321+8*i,125,2,10));
     link(c,3,321,141,336,153,345,140,370,140,379,153,390,140);
     box("#472338",-64,180,250,14);box("#472338",320,180,391,14);
     for(let x of [31,82,155,421,498,620])foliage(x,180,23,24,'#44303d','#6d5236','#ab7c27');
     for(let x of [98,404,521]){
       shape('#432239',x-21,208,x+100,208,x+84,222,x,222);box('#a94832',x-11,205,104,5);
       box('#512f42',x,191,69,14);box('#ffd076',x+3,194,63,10);for(let i=0;i<7;i++)box('#723448',x+4+i*9,194,2,10);
       box('#392239',x-3,188,74,4)
     }
     band(172,89,'#782a4700','#3d173ccc')
   });
   let vane=tile(160,160,()=>obj(80,80,()=>{
     for(let a=0;a<4;a++)obj(0,0,()=>{
       box('#43233c',-3,2,5,75);box('#ffb964',1,2,1,75);box('#ab4b37',-16,24,13,52);
       box('#e58047',-14,26,10,48);box('#58223b',-16,23,2,54);
       each(8,i=>box('#73313c',-16,24+i*7,15,1))
     },1,a*TAU/4);
     dot('#482537',0,0,8);dot('#ff9053',1,-1,5);dot('#fcd17f',2,-2,3)
   }));
   let front=plate(()=>{
     rail(225,'#2f1d36','#ff8e52',2);
     for(let x=-26;x<705;x+=61)ring('#2f1d36',x+14,241,13,2);
     for(let x of [4,620]){
       let c='#332037';
       link(c,12,x,260,x-5,180,x+8,81,x,35);link(c,7,x-5,188,x+25,131,x+43,59);
       link('#793338',3,x+2,249,x+3,177,x+16,131);
       for(let a=0;a<6;a++)foliage(x+roll(59)-31,roll(91)+24,53,40,c,'#55393b','#9b6628');
       foliage(x,228,35,45,c,'#435638','#8e8233')
     }
     for(let x of [57,560])gas(x,152);
     for(let x of [3,91,143,468,520,605,663])tulips(x,240);
     deck(['#85453f','#38233d','#381a32','#b25e42','#f79d4d'],19,'brick');
     glow('#ff924f30',273,297,154,.31)
   });
   return (t,p)=>{
     layer(sky,p*4);waves(t,193,44);layer(bridge,p*12);
     let x=180+mod(t*17,271);
     obj(x-p*12,143,()=>{
       let c='#462640';
       ring(c,-6,0,5,1.5);ring(c,7,0,5,1.5);
       link(c,2,-6,0,-2,-6,6,-6,7,0);link(c,4,4,-14,-2,-8,2,-1+2*sin(t*9));
       link(c,2,4,-12,8,-7,6,-6);dot(c,4,-18,3)
     });
     layer(town,p*19);spin(vane,354-p*19,92,t*.29);
     layer(front,p*32);
     each(18,i=>{let u=t+i*100;box(i%2?'#ff9c52':'#ffdc7a',mod(u*(13+i%5)-p*31,682)-21+15*sin(u*2),mod(u*(15+i%8),332),3,1+sin(u*3))})
   }
 }
 // 64° North.
 function spruce(x,y,s,shade,ice){
   obj(x,y,()=>{
     box(shade,-2,-69,4,71);
     each(6,i=>{
       let y=-66+i*12,w=6+i*3;
       shape(shade,0,y-21,-w,y+1,-w*.5,y-1,-w*.76,y+3,w*.15,y,w*.9,y+3,w*.45,y-1,w,y);
       if(ice){
         shape(ice,0,y-21,-w,y,-w*.4,y-3,-w*.6,y,w*.1,y-5,w*.77,y,w*.34,y-4,w,y);
         box('#d7f3ff70',-w*.73,y-5,3,2)
       }
     })
   },s)
 }
 function aurora(h,c,base,offset) {
   return tile(960,160,()=>{
     for(let x=0;x<960;x++) {
       let z=base+sin(.017*x+offset)*14+cos(x*.03)*6+4*cos(.094*x+offset),d=h+sin(x*.03)*9+roll(9);
       let s=gradient(0,z-d,0,z,c);
       box(s,x,z-d,1,d);
       if(!roll(4))box('#e7ffff1f',x,z-d*.41,1,d*.4+1)
     }
   })
 }
 function chalet(x,y,s) {
   obj(x,y,()=>{
     let c='#1a1643',hi='#9fe8f9';
     box(c,21,-69,9,36);box(hi,20,-70,11,3);box('#472545',-42,-32,84,32);
     for(let i=0;i<6;i++)box(c,-44,-29+i*5,88,2);
     shape(c,-49,-30,-8,-70,11,-70,51,-30);
     shape('#7872b9',-49,-30,-9,-70,11,-70,43,-35,24,-43,-4,-59);
     shape(hi,-48,-30,-9,-70,11,-70,34,-46,20,-57,-7,-63);
     for(let i of [-30,2,19]){
       box('#ed704a',i,-22,14,16);box('#ffde84',i+2,-21,4,14);box('#ffca61',i+8,-20,4,13);
       box(c,i,-16,14,2);box(c,i+6,-21,2,14);box('#a78ae0',i-1,-6,16,2);
       glow('#ff7b3877',i+6,-14,21)
     }
     box(c,-12,-22,11,22);dot('#ffd875',-6,-40,5);glow('#ff693955',-6,-40,13)
   },s)
 }
 function penguin(x,y,t,hat){
   obj(x,y,()=>{
     let d='#0f1435',w='#a4ccdf',c='#ff913b',h=hat?'#d63260':'#2676a6',b=sin(t*5);
     for(let j of [-1,1])dot(c,5*j,-1,6,2.6);
     obj(0,0,()=>{
       dot(d,0,-14,12,15);dot(d,0,-26,10,11);dot(w,0,-12,9,10);
       for(let j of [-1,1]){
         dot('#e5fdff',4*j,-26,4.6,6);dot(d,5*j,-27,1.4,2.5);
         link(d,5,9*j,-16,16*j,-20+b*j*8);
       }
       box(c,-4,-24,8,3);shape(c,-3,-21,0,-19,3,-21);box(h,-11,-19,22,4);box(h,6,-15,4,10);
       dot(h,0,-34,10,7);box('#ecfbff',-11,-35,22,3);dot('#ecfbff',3,-41,3)
     },1,b*.062)
   })
 }
 function north(){
   let sky=plate(()=>{
     band(0,228,'#090c31','#2f245d','#4f49a2','#d26ed2','#5be4f9');stars(320,156,'#a6eaf2a1')
   });
   let a=aurora(73,['#d162ff00','#ee9fff19','#e16aff5c','#4cffd79c','#0cf3cd00'],76,1.25);
   let b=aurora(68,['#32fffc00','#8ae1ff38','#02ffc795','#90ffd8e7','#5ef6f800'],103,.15);
   let lake=plate(()=>{
     glow('#8adffbae',421,83,84);dot('#f4feff',421,83,28);
     for(let [x,y,r] of [[-6,3,7],[4,8,9],[11,4,4],[-13,-12,7],[-13,-3,4],[6,-11,5],[18,-7,4]])dot('#cdeefb',421+x,83+y,r);
     for(let j=0;j<2;j++){
       for(let x=-64;x<735;x+=45){
         let y=93+j*22+roll(29),w=65+roll(35),c=j?'#332762':'#5859ac';
         shape(c,x-w,179,x,y,x+w,179);
         shape(j?'#707acc':'#b7ddf2',x-w,179,x,y,x-17,y+41,x-13,y+30,x-28,166);
         shape(j?'#8b83d5':'#cee8ff',x,y,x-16,y+23,x-8,y+16,x+11,y+14,x+8,y+10,x+26,y+19);
       }
     }
     for(let x=-63;x<712;x+=5)spruce(x,176,.13+rng()*.28,'#1e2259');
     band(173,65,'#22316a','#236d8e','#364280','#282052');
     each(480,()=>box(roll(2)?'#82f9ff39':'#11185250',roll(763)-64,roll(57)+174,roll(19),1));
     for(let [x,c] of [[115,'#fc846c49'],[226,'#119fff61'],[421,'#93e7ffae'],[523,'#ed546f76']]){
       glow(c,x,189,36);each(44,()=>box(c,x+roll(37)-27,roll(44)+178,roll(21),1))
     }
   });
   let bank=plate(()=>{
     for(let x of [99,548]){
       dot('#21224f',x,184,134,16);dot('#6777bd',x,179,136,14);
       for(let i=0;i<23;i++)spruce(x+roll(227)-114,175,rng()*.64+.42,'#111848','#454595')
     }
     chalet(149,181,.84);chalet(493,181,.77);chalet(57,203,1.2);chalet(591,206,1.17);
     glow('#ef5b5d52',135,173,81,.66);glow('#eb605453',544,171,99,.55);
     for(let x of [-20,13,67,571,650])spruce(x,257,1.79+rng()*.93,'#151840','#677fc0');
     dot('#374470',315,248,494,30);dot('#979cdd',312,238,468,19);
     each(48,()=>dot('#8186cb',roll(780)-64,235+roll(18),roll(47),roll(4)+1));
     box('#21234f',-65,247,770,13);
     for(let x=-16;x<710;x+=172){box('#151339',x-4,162,8,96);box('#725b9f',x-3,162,2,95);dot('#c4eeff',x,162,6,3)}
     for(let x=-16;x<680;x+=172){
       cable('#151339',1.5,x,169,x+172,169,31);
       each(11,i=>{let u=(i+.5)/11,X=x+172*u,Y=169+124*u*(1-u);
         box('#151339',X-1,Y,3,6);dot('#ffab6b',X,Y+8,3,4);dot('#fff6ba',X,Y+8,2,3);
         glow('#ff9f5999',X,Y+8,14)
       })
     }
   });
   let front=plate(()=>{
     deck(['#515ba4','#162147','#171842','#7084ca','#657abf'],21,'wood');
     box('#abbbe9',-64,259,768,4);box('#8186d6',-64,263,768,3);
     each(45,()=>dot('#a4bce3',roll(768)-64,260+roll(4),roll(29),roll(5)+1));
     each(35,()=>dot('#677cc0',roll(768)-64,360,roll(55),roll(14)+1));
     each(27,()=>dot('#9daee7',roll(768)-64,361,roll(39),roll(10)+1))
   });
   return (t,p)=>{
     layer(sky,p*3);mix(.71,()=>stamp(a,-155-p*3+98*cos(t*.22),0),'screen');mix(.66,()=>stamp(b,-155-p*3+137*sin(t*.13),0),'screen');
     glints(t,p*4);layer(lake,p*6);waves(t,179,34);layer(bank,p*18);
     for(let x of [105,133,191,225,396,430,462,526,556])penguin(x-p*23,257,t+x,x%2===0);
     layer(front,p*29);
     each(75,i=>{let x=mod(i*673-t*(5+i%7)-p*26,660)-8+8*sin(t*.8+i),y=mod(i*205+t*(15+i%17),366)-4;
       box(i%5?'#d4f7ffee':'#eaffff87',x,y,1+i%2,1+i%2)})
   }
 }
 // Tranquility. The continents and cloud bands are painted into a single disc.
 function earth(){
   let r=84;
   glow('#398affaa',0,0,135);glow('#9eeffe77',0,0,99);dot('#4cbdfa',0,0,r+1);dot('#d4ffff',0,0,r);
   g.save();g.beginPath();g.arc(0,0,r-2,0,TAU);g.clip();
   band(-r,2*r,'#81f9ff','#2885ec','#1359ca','#192da7','#061450');
   let c='#4dbfad',d='#51cfd6';
   shape(c,-83,-47,-65,-41,-56,-56,-40,-46,-26,-45,-9,-33,-26,-26,-25,-15,-36,-13,-46,-1,-43,13,-52,9,-56,2,-61,-4,-64,-19,-76,-22);
   shape(c,-41,12,-23,14,0,29,-4,35,-21,44,-25,58,-40,67,-37,51,-42,37,-51,28);
   shape(c,12,-17,24,-26,50,-23,58,-10,72,-3,64,7,63,20,49,38,40,35,35,20,31,4,23,5,8,-3);
   shape(c,17,-26,20,-37,33,-41,38,-51,57,-58,72,-47,86,-43,84,-18,73,-7,55,-23,48,-29,41,-26,31,-34);
   for(let [x,y] of [[-20,-68],[20,-32],[-22,24],[34,-7],[37,-51],[-52,-32]])each(19,()=>dot(d,x+roll(20)-10,y+roll(15)-7,roll(6)+1,roll(4)+1));
   for(let j=0;j<32;j++) {
     let x=roll(182)-91,y=roll(178)-91;
     obj(x,y,()=>{each(30,i=>{let a=i*2-29,b=sin(i*.24)*3+roll(6)-3;
       dot(i<14?'#e9fff390':'#b2f5ff9b',a,b,roll(8)+2,roll(4)+.3)})},1,cos(y)*.53)
   }
   for(let k of [1,-1])each(28,i=>dot('#efffff',70*cos(i*.18),k*(69+roll(16)),roll(24)+5,roll(12)+2));
   let shade=g.createRadialGradient(-46,-42,22,-46,-42,137);
   shade.addColorStop(0,'#ceffff00');shade.addColorStop(.58,'#1439a658');shade.addColorStop(.66,'#102478ce');shade.addColorStop(1,'#08133c');
   dot(shade,0,0,84);ring('#83e9ff',0,0,81,2,Math.PI,.12);g.restore()
 }
 function lander(){
   let dark='#19162e',black='#100b23',gold='#b95b31',sun='#ffb338',edge='#fff4ad',metal='#7086ad',lit='#d2ecff';
   for(let d of [-1,1]){
     link(dark,7,32*d,-69,46*d,-49,68*d,-3);link(sun,4,28*d,-66,46*d,-49,68*d,-3);
     link(dark,4,39*d,-28,57*d,-38,29*d,-39);link(edge,2,46*d,-48,68*d,-3);
     box(dark,68*d-11,-4,22,4);dot(sun,68*d,-3,10,3);dot(gold,68*d,-4,6,2)
   }
   shape(black,-9,-36,-20,-15,20,-15,9,-36);
   box(dark,-43,-81,86,50);box(gold,-43,-78,86,44);box(sun,-40,-78,44,41);box('#7c3434',23,-78,17,41);
   each(121,()=>{let x=roll(78)-39,y=-76+roll(35);shape([gold,'#f68336','#f6cd69','#71302f'][roll(4)],x,y,x+roll(8),y-2,x-5,y+roll(9))});
   for(let x of [-39,-22,13,32])box(dark,x,-78,3,43);
   box(dark,-47,-82,94,7);box(edge,-45,-81,90,2);
   box('#d77637',17,-116,29,35);box(black,17,-109,29,25);
   shape(metal,-42,-83,-42,-108,-25,-122,11,-122,28,-111,28,-82);
   shape(lit,-42,-83,-42,-108,-25,-122,-17,-122,-26,-88);
   shape('#324467',2,-121,13,-119,27,-110,27,-84,3,-84);
   box(black,-21,-110,26,24);box(metal,-18,-107,20,18);box(lit,-16,-106,17,3);
   shape(black,-38,-106,-23,-117,-25,-98);shape(black,8,-115,23,-107,9,-98);
   box(lit,-39,-86,63,3);box(gold,-22,-85,26,3);
   for(let x of [-17,-4]){link(dark,4,x,-78,x-12,-6);link(lit,2,x,-78,x-12,-6)}
   each(10,i=>box(metal,-17-i*1.2,-77+i*7,13,2));
   link(metal,2,4,-119,4,-145,15,-145);dot(lit,4,-144,4);
   box(dark,16,-63,14,12);box(lit,18,-62,9,8);
   box(dark,22,-128,1,48);obj(24,-130,()=>{
     shape(metal,-15,0,15,0,0,11);
     dot(lit,0,0,15,5);dot('#364468',1,-1,13,3);link(lit,1,-9,0,0,-11,9,0);dot(metal,0,-11,2)
   },1,.5)
 }
 function astronaut(x,y) {
   obj(x,y,()=>{
     let a='#98a9ca',b='#39375f',w='#eefcff';
     for(let k of [-1,1]){box(b,k*6-4,-26,8,26);box(a,k*6-4,-25,6,19);box(a,k*5-5,-6,10,5)}
     box(b,-14,-43,25,21);box(w,-11,-42,21,18);box(a,-7,-37,13,8);box(b,-4,-36,7,4);
     dot(w,0,-48,12);dot('#182032',2,-48,10,9);dot('#9a4624',2,-49,9,6);dot('#ffb03d',3,-51,8,3);
     box(w,-2,-54,6,2);link(a,7,-10,-39,-15,-28,-8,-22);link(w,7,9,-37,16,-41,19,-55);dot(a,20,-57,4)
   })
 }
 function moon(){
   let sky=plate(()=>{
     band(0,245,'#07081f','#150e34','#262068','#604799');
     stars(460,192,'#c2e5ffb5');obj(366,102,earth,1,-.31)
   });
   let land=plate(()=>{
     for(let j=0;j<3;j++){
       let y=146+j*18;
       for(let x=-94;x<720;x+=33){
         let z=y+roll(27)-23,w=23+roll(77);
         shape(['#57487c','#3d3b76','#242143'][j],x-w,212,x-w*.63,z+28,x,z,x+w*.48,z+26,x+w,212);
         shape(['#f68889','#ba8fb1','#8381b0'][j],x-w*.9,202,x-w*.45,z+18,x,z,x-6,z+15,x+6,z+2,x-2,z+20,x+2,z+19,x-11,z+22,x-13,z+31,x-18,z+28)
       }
     }
     band(194,71,'#b1a4cc','#80779e','#5c518c','#322f5b');
     each(175,()=>{let x=roll(768)-64,y=roll(56)+196,r=roll(15);
       dot('#bca8d3',x,y,r+2,r*.22);dot('#4c4776',x+2,y-1,r,r*.21)})
   });
   let crew=plate(()=>{
     dot('#212042',156,222,109,8);obj(162,224,lander);
     link('#dfdcff',2,250,218,250,119);box('#bd3f4e',251,120,42,24);
     for(let y=122;y<144;y+=4)box('#ffc19b',251,y,42,2);
     box('#253674',251,120,20,13);
     each(9,i=>box('#ddeeff',254+i%3*6,122+F(i/3)*4,2,1));
     dot('#201f43',256,222,34,3);astronaut(243,222);astronaut(579,222);
     obj(501,235,()=>{
       for(let k of [-1,1]){link('#14203e',8,0,-83,k*31,-2);link('#8da8df',3,0,-83,k*31,-2)}
       box('#2e2b59',-37,-10,74,9);box('#ffd18f',-37,-10,74,2)
     });
     band(208,55,'#21214d00','#1c143d')
   });
   let dish=tile(146,156,()=>obj(73,76,()=>{
     shape('#717195',-61,0,-35,29,-9,44,14,43,42,25,61,0);
     each(7,i=>link('#404066',3,-54+i*18,0,0,39));
     dot('#d2efff',0,0,62,18);dot('#929dd6',0,-1,58,15);dot('#5a6aa6',0,-3,52,11);
     link('#172958',2,-43,6,0,-50,43,6);link('#eefcff',1,-45,6,0,-50,41,6);box('#d09a35',-7,-52,14,7);box('#fff2bb',-7,-52,14,2)
   }));
   let front=plate(()=>{
     for(let x=-55;x<704;x+=124){
       box('#181932',x,225,8,34);box('#a2aade',x,225,8,3);box('#ff4131',x+2,222,4,3);
       for(let y of [228,231,235])cable('#141837',2,x+4,y,x+128,y,14);
       box('#242342',x-5,246,18,12);box('#da663a',x-5,248,18,4)
     }
     deck(['#5f618c','#2c2854','#201d39','#9b97bb','#423c78'],42);
     for(let y of [268,336]){
       box('#18162d',-64,y,768,6);
       for(let x=-60;x<708;x+=71){
         box('#ff923f',x,y+1,50,3);box('#ffeba6',x+2,y+1,46,1);glow('#ff7a4155',x+25,y+2,39,.36)
       }
     }
   });
   return (t,p)=>{
     layer(sky,p*4);glints(t,p*4);
     let x=mod(t*298,1600)-140;
     if(x<670)link('#9dd9ffbf',1,x,40+x*.165,x+53,49+x*.165);
     layer(land,p*12);layer(crew,p*18);
     let a=-.27-.35*cos(t*.72);obj(501-p*18,152,()=>stamp(dish,-73,-115),1,a);
     layer(front,p*29);
     if(sin(t*4)>0)for(let u=-51;u<704;u+=124)glow('#ff5051df',u-p*29,222,10)
   }
 }
 // A cold aisle. The vanishing point and depth spacing are shared by ceiling, racks and lights.
 function core(){
   let leds=[];
   const far=plate(()=>{
     band(0,259,'#080616','#16163d','#1c3a73','#31529d','#0a0e25');
     glow('#4178ff78',320,120,95);box('#07102e',279,99,82,102);
     box('#114384',283,103,74,94);box('#190e32',288,106,64,89);box('#3073b0',319,106,2,90);
     box('#1c2558',288,116,63,38);sign('#3a7bba',320,142,'404',22);
     for(let k of [-1,1]){
       for(let off of [43,57,70,78,102]) {
         link('#304879',4,320+off*k,107,320+off*3.5*k,0);
         link('#080415',2,321+off*k,107,321+off*3.5*k,0)
       }
       for(let j=0;j<5;j++) {
         let d=pow(1.47,j);
         let x=320+46*k*d,y=143-47*d;
         box('#101331',x-2,y,5,85*d);
         shape('#121537',x,y,x+29*d*k,y-24*d,x+29*d*k,143+70*d,x,143+51*d);
         for(let a=0;a<16;a++) {
           let Y=y+6*a*d;
           link('#050b1e',2,x,Y,x+k*24*d,Y-(143-Y)*.49);
           link(a%3?'#224183':'#2488bf',1,x,Y+1,x+k*24*d,Y+1-(143-Y)*.49);
           box(a%3?'#367bec':'#41ffd6',x+k*d*4,Y+3,1,d)
         }
         link('#3083cc',2,x,y,x,y+98*d)
       }
     }
     for(let j=0;j<5;j++){
       let k=pow(1.36,j),y=142-42*k;
       box('#00102b',320-48*k,y,96*k,8*k);box('#1cb5ff',320-29*k,y,58*k,3*k);box('#a3f9ff',320-28*k,y,56*k,2*k);
       glow('#17b1ff66',320,y,74*k,.33)
     }
     band(177,88,'#2047a800','#181644')
   });
   let near=plate(()=>{
     for(let x of [-73,9,91,173,386,468,550,632]) {
       let y=x===173||x===386?66:34;
       box('#07091f',x,y,82,252-y);
       box('#232357',x+3,y,76,12);box('#080815',x+6,y+4,69,5);
       box('#493473',x+4,y+12,2,243-y);box('#333574',x+76,y+12,3,243-y);
       for(let i=0;i<15;i++){
         let Y=y+16+i*13;
         box('#191935',x+8,Y,65,10);box('#383258',x+8,Y,66,1);box('#373868',x+8,Y+4,2,3);box('#373868',x+71,Y+4,2,3);
         for(let k=0;k<11;k++)box('#080825',x+16+k*3,Y+3,2,5);
         for(let k=0;k<3;k++){
           let X=x+54+k*5;
           if(roll(4))box(roll(3)?'#0bb1e7':'#2d4f9b',X,Y+4,3,2);
           if(!roll(5)&&Y<196)leds.push([X,Y+4,roll(4)])
         }
       }
       for(let x0 of [6,67]){box('#604589',x+x0,y+27,9,16);box('#141827',x+x0+2,y+29,5,12)}
       box('#152249',x+12,y+4,57,5);box('#00b9e6',x+15,y+5,45,2)
     }
     for(let i of [-1,1])obj(320,0,()=>{
       if(i===1)g.scale(-1,1);
       for(let a of [3,18,45])cable('#07071c',4,-307,0,-117,70,a);
       for(let a of [8,37])cable('#211439',4,-302,-5,-122,60,a);
       cable('#561541',3,-326,0,-103,57,45);
       for(let x of [-281,-160,-99]){
         box('#0d0b1c',x,0,15,39);box('#653868',x,36,17,12);
         box('#ff3462',x+2,44,13,6);box('#ffd3ae',x+4,44,9,3)
       }
     });
     band(115,146,'#06082200','#08133042','#0e1d48','#141034');
     glow('#000620ad',321,205,294,.42)
   });
   let floor=plate(()=>{
     deck(['#272361','#0c0e2a','#0a0a26','#473774','#432374'],39);
     for(let y of [267,341]){
       box('#040317',-64,y,768,6);box('#10adf7',-64,y+1,768,2);box('#72efff',-64,y+1,768,1);
       for(let x=-56;x<710;x+=47)box('#090d28',x,y,15,5)
     }
     for(let x of [96,481]){
       hazardLocal(x,252);
       glow('#7a36f44c',x+28,292,90,.5)
     }
     function hazardLocal(x,y){
       box('#0d0817',x,y,59,7);for(let i=0;i<5;i++)shape('#dc5548',x+i*12+4,y,x+i*12+10,y,x+i*12+6,y+7,x+i*12,y+7)
     }
   });
   return (t,p)=>{
     layer(far,p*8);layer(near,p*19);
     let k=sin(t*4)*.42+.42;
     for(let [x,y,n] of leds)if(sin(t*(6+n)+x+y)>.2)box(n?'#4cfff2':'#ff5c65',x-19*p,y,3,2);
     for(let x of [47,168,229,411,472,593]) {
       glow('#fc115933',x-p*19,51,49);
       mix(k,()=>glow('#ff155982',x-p*19,51,64),'screen')
     }
     layer(floor,p*26)
   }
 }
 const vignette=tile(640,360,()=>{
   g.save();g.scale(1,.65);
   let grad=g.createRadialGradient(320,264,148,320,264,398);
   grad.addColorStop(0,'#11081f00');grad.addColorStop(.65,'#11081f19');grad.addColorStop(1,'#090216a8');
   box(grad,0,0,640,570);g.restore();
   band(312,48,'#0c052000','#09042071')
 });
 window.stage=(ctx,index,t=0,pan=0)=>{
   g=brush;
   if(!cache[index]){seed=283713+index;cache[index]=[london,alley,harbor,canal,north,moon,core][index]()}
   cache[index](t,min(1,max(-1,pan)));
   stamp(vignette);
   ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(board,0,0,1280,720);ctx.restore();
 }
})();
