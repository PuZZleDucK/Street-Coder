// Geometric routing, all clips have a unique address even for shared endpoints.
let joinMeta,poses,refHeight;
const points={N:[469,343],A:[248,146],G:[161,375],C:[690,141],V:[271,529],Y:[418,568],Z:[555,549],H:[685,481],F:[916,491]};
const books={};
function book(index){
 let id=ids[index],rec=joinBooks[id];
 if(!rec)return false;
 warm(index,mode==='showcase'?1:2);
 joinMeta=rec.poses;refHeight=rec.ref;
 // The nine map poses are already in the motion atlases. Resolve each
 // page on demand so visiting the gallery doesn't retain evicted reels.
 if(!books[id]&&(mode==='showcase'||reels[id]?.meta.preview)){
  const r=reels[id],set=books[id]={};
  for(let k in joinMeta){
   const cell=r?.meta.frames[k];
   if(cell)Object.defineProperty(set,k,{enumerable:true,get:()=>r.pages?.[cell.page]});
   else set[k]=load(id+'/'+k+'.'+(joinMeta[k].ext||'png')+'?v='+joinMeta[k].rev)
  }
 }
 if(mode==='showcase'&&mapBook!==rec){
  mapBook=rec;
  routes=allRoutes.filter(r=>joinMeta[r.from]&&joinMeta[r.to]);
  if(route>=routes.length)setRoute(0)
 }
 poses=books[id];motion=reels[id]?.meta||null;pages=reels[id]?.pages||[];
 return true
}
let variant=0;
const allRoutes=[];
let routes=allRoutes,mapBook,route=0,half=false,routeT=0;
function track(key,name,ends,dur,curve,x,y){
 allRoutes.push({key,name,from:ends[0],to:ends[1],dur,curve,x,y,stroke:new Path2D('M'+curve.slice(0,2).join(' ')+' C'+curve.slice(2).join(' '))})
}
track('idle','Idle','NN',1.2,[446,279,417,225,485,223,456,278],427,224);
track('walk','Step','NN',.54,[461,277,474,198,543,242,470,281],496,223);
track('dash','Dash','NN',.15,[472,287,525,228,548,287,480,293],536,252);
track('brace','Brace','NG',.09,[407,333,327,327,273,332,226,351],323,337);
track('uncover','Uncover','GN',.1,[230,394,301,404,340,388,404,367],296,396);
track('cover','Hold','GG',.8,[138,317,101,252,165,256,151,313],133,261);
track('absorb','Absorb','GG',.10,[157,314,168,241,241,283,171,323],200,266);
track('rise','Rise','NA',.33,[417,301,340,283,295,250,260,208],319,266);
track('land','Land','AN',.33,[304,177,363,205,381,269,429,291],375,209);
track('deal','J / K / L','NC',.11,[516,308,583,272,610,234,643,201],624,274);
track('return','Recover','CN',.26,[626,181,573,228,561,248,507,293],567,194);
track('air-deal','Air cast','AC',.11,[308,124,390,100,518,100,605,124],460,100);
track('air-return','Float','CA',.26,[604,157,532,160,368,157,315,152],462,157);
track('chain','Chain','CC',.21,[660,92,594,37,691,13,671,89],635,31);
track('hit','Hit','NH',.07,[529,363,597,381,600,410,640,432],610,395);
track('stand','Reset','HN',.17,[624,462,586,435,554,417,516,405],580,433);
track('cast-hit','Interrupt','CH',.07,[729,199,749,301,744,377,715,418],740,305);
track('air-hit','Air hit','AH',.07,[201,172,-354,540,545,924,727,529],55,510);
track('break','Break','GH',.07,[152,446,68,703,611,729,666,542],150,536);
track('stagger','Recoil','HH',.07,[650,423,568,377,701,339,662,414],663,358);
track('fall','K.O.','HF',.65,[750,490,783,490,806,490,844,490],798,469);
track('victory','Win I','NV',.62,[424,402,378,425,287,420,271,460],347,427);
track('victory2','Win II','NY',.62,[451,405,435,438,423,466,418,500],435,459);
track('victory3','Win III','NZ',.62,[474,406,483,440,519,448,552,479],511,455);
function poseDraw(node,x,y,h){
 let img=poses[node];if(!ready(img))return;
 let [l,t,r,b]=joinMeta[node].bbox;let w=r-l,dh=b-t,z=h/Math.max(w,dh);
 if(motion?.frames[node]){
  const [sx,sy]=joinMeta[node].sourceRoot;
  return atlasDraw(node,x+(sx-(l+r)/2)*z,y+(sy-(t+b)/2)*z,z*refHeight/joinMeta[node].match)
 }
 c.drawImage(img,l-1,t-1,w+2,dh+2,x-w*z/2,y-dh*z/2,(w+2)*z,(dh+2)*z)
}
function setRoute(i){variant=0;route=(i+routes.length)%routes.length;routeT=time;sfx('cursor')}
function setVariant(i){variant=i;routeT=time;sfx('cursor')}
function mapSpeed(){routeT=time-(time-routeT)*(half?.5:2);half=!half}
function joinBench(){
 bg(grad(0,0,0,720,'#1b1539',ink));stripes();
 for(let j=0;j<routes.length;j++){
 let a=routes[j],p=a.curve,sel=j===route,col=sel?gold:j%2?'#88aed4':'#62d2d8';
 c.strokeStyle=col;c.lineWidth=sel?4:2;c.stroke(a.stroke);
 let ang=Math.atan2(p[7]-p[5],p[6]-p[4]);
 c.save();c.translate(p[6],p[7]);c.rotate(ang);poly([0,0,-13,-5,-10,0,-13,5],col);c.restore();
 }
 for(let [node,[x,y]] of Object.entries(points)){
 if(!joinMeta[node])continue;
 // Keep the Y badge above the outer fist of a two-handed celebration.
 let badgeY=y-(node==='Y'?81:'VZ'.includes(node)?67:49);
 poseDraw(node,x,y,125);circle(x+43,badgeY,13,hot);txt(node,x+43,badgeY,18,snow,'center',25,0,'mono')
 }
 routes.forEach((a,j)=>{
 let w=Math.max(44,a.name.length*9.7);
 txt(a.name,a.x,a.y,17,j===route?gold:snow,'center',w,7,'mono');
 target(a.x-w/2-4,a.y-13,w+8,26,()=>setRoute(j))
 });
 let r=routes[route],d=(time-routeT)*(half?.5:1),times=castTimes(r),duration=times[variant]?.[1]||motion?.clips?.[r.key]?.duration||r.dur,p=clamp(d%(duration+.44)/duration);
 if(times.length)times.forEach(([name],i)=>{
   let x=1133+(i-(times.length-1)/2)*73;
   txt(name,x,83,20,i===variant?gold:'#a595b9','center',68,0,'mono');
   target(x-34,61,68,43,()=>setVariant(i))
 });
 rect(992,79,3,551,'#534278');
 txt(r.name.toUpperCase(),1133,142,31,gold,'center',238);
 txt(routeFrom(r)+' → '+r.to+'  '+Math.round(duration*1000)+'ms',1133,184,20,cyan,'center',230,0,'mono');
 if(!showClip(r,d,duration))poseDraw(p<.52?r.from:r.to,1134,352,227);
 let failed=pages.some(missingPage);
 txt(failed?'LOAD FAILED › RETRY':hasTake(r.key)?'MOTION':motion?.clips[r.key]?'LOADING…':'ENDPOINTS',1133,511,17,failed?gold:snow,'center',220,0,'mono');
 if(failed)target(1004,485,259,52,retryPages);
 txt('‹',1030,582,43,gold);txt(half?'½×':'1×',1131,582,29,gold);txt('›',1230,582,43,gold);
 target(994,551,70,64,()=>setRoute(route-1));target(1080,551,104,64,mapSpeed);target(1198,550,81,64,()=>setRoute(route+1));
 txt('‹  ARTWORK',24,42,23,gold,'left');target(0,0,193,88,()=>plate=0);
 txt(times.length?'K  NEXT   L  SPEED':'SELECT AN ARROW',1133,670,18,cyan,'center',241,0,'mono');
 txt('↑ ↓  PLATE',825,670,18,snow,'left',164,0,'mono')
}
function arrowClick(x,y){
 if(mode!=='showcase'||plate!==3)return false;
 c.save();c.resetTransform();c.lineWidth=19;
 let j=routes.findIndex(r=>c.isPointInStroke(r.stroke,x,y));c.restore();
 if(j<0)return false;setRoute(j);return true
}

function routeFrom(r){return variant&&take(followThrough[r.key])?r.to:r.from}
function castTimes(r){
 if(r.key==='idle'&&take('idle3'))return ['I','II','III'].map(name=>[name,law.N.idle]);
 const cycle=take(followThrough[r.key]);
 if(cycle)return [['FULL',take(r.key).duration+cycle.duration],['LOOP',cycle.duration]];
 if(r.key==='chain')return [['J→K',law.C.special[0]],['K→L',law.C.super[0]]];
 if(r.key==='walk'){let t=motion?.clips.walk?.duration||r.dur;return [['IN',t],['OUT',t]]}
 if(!['deal','return','air-deal','air-return'].includes(r.key))return [];
 return roles.map((name,j)=>['JKL'[j],law.C[name][r.to==='C'?0:1]])
}
