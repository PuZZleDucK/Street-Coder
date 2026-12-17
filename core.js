'use strict';
const canvas=document.querySelector('#cabinet'), c=canvas.getContext('2d',{alpha:false});
const W=1280,H=720,PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos;
const clamp=(a,min=0,max=1)=>Math.min(max,Math.max(min,a)),lerp=(a,b,t)=>a+(b-a)*t;
const gold='#ffdb54',ink='#090723',snow='#fffae5',cyan='#3ff6ff',hot='#ff325b';
let time=0,mode='menu',age=0,selected=0,targets=[],hover=null,sw=1280,sh=720;
const ids=['ada','dennis','grace','guido','linus','margaret'];
const names=['Ada Lovelace','Dennis Ritchie','Grace Hopper','Guido van Rossum','Linus Torvalds','Margaret Hamilton'];
const color=['#ff5078','#ff963b','#53cfff','#ffc632','#c988ff','#68fbe1'];
const face=[[.525,.093,.35],[.51,.11,.41],[.52,.101,.35],[.44,.175,.38],[.52,.092,.36],[.50,.093,.36]];
function load(src){let i=new Image;i.src='art/'+src;return i}
const posters=ids.map(id=>load(id+'.webp'));
const ready=i=>i&&i.complete&&i.naturalWidth;
function bg(col){c.fillStyle=col;c.fillRect(-2000,-2000,6000,6000)}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function path(points){c.beginPath();c.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])}
function poly(points,col){path(points);c.closePath();c.fillStyle=col;c.fill()}
function line(points,col,w=2){path(points);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.fill()}
function grad(x,y,X,Y,...cols){let g=c.createLinearGradient(x,y,X,Y);cols.forEach((co,i)=>g.addColorStop(i/(cols.length-1),co));return g}
function txt(s,x,y,size,col=snow,align='center',max=1500,edge=0,type='big'){
 c.save();c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';c.translate(x,y);
 if(type==='big')c.transform(1,0,-.18,1,0,0);
 c.font=type==='mono'?'bold '+size+'px monospace':'1000 '+size+'px Arial, sans-serif';
 if(edge){c.strokeStyle=ink;c.lineWidth=edge;c.strokeText(s,0,1,max)}
 c.fillStyle=col;c.fillText(s,0,0,max);c.restore()
}
function target(x,y,w,h,fun,over){targets.push({x,y,w,h,fun,over})}
function region(x,y,w,h){c.beginPath();c.rect(x,y,w,h);c.clip()}
function full(i,x,y,h,flip=false){if(!ready(i))return;c.save();c.translate(x,y);if(flip)c.scale(-1,1);let w=h*i.width/i.height;c.drawImage(i,-w/2,-h/2,w,h);c.restore()}
function faceAt(j,x,y,w,h,flip=false,zoom=1){
 let i=posters[j];if(!ready(i))return;
 let [u,v,r]=face[j],s=Math.max(w,h)/(i.width*r*zoom);
 c.save();region(x,y,w,h);c.translate(x+w*.5,y+h*.48);if(flip)c.scale(-1,1);
 c.drawImage(i,-i.width*u*s,-i.height*v*s,i.width*s,i.height*s);c.restore()
}
let tookOff=false,landed=false;
function syncMusic(){
 if(mode==='fight')fightMusic();
 else window.music?.scene(mode,selected)
}
function change(m){if(m==='versus'){tookOff=landed=false;warm(selected);warm(enemy)}mode=m;age=0;hover=null;targets=[];syncMusic()}
function sfx(type,pan=0,index=selected){window.music?.fx(type,pan,index)}
function bars(x,y,w,h,col){for(let i=0;i<w;i+=16)poly([x+i,y,x+i+8,y,x+i+8-h*.38,y+h,x+i-h*.38,y+h],col)}
function stripes(){for(let i=-10;i<40;i++)line([i*60+time*45%60,0,i*60-350+time*45%60,720],'#969aff13',1)}
