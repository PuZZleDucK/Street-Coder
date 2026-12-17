let plate=0;
function openArt(){selected=0;plate=0;change('showcase')}
function galleryTabs(){const id=ids[selected];return plates[id]?[id==='ada'?'CARDS':'SIGNATURE','EMPTY HAND','PORTRAIT',...(joinBooks[id]?['ANCHOR MAP']:[])]:['PORTRAIT']}
function galleryKey(k){
 if(k==='j'){moveLab.open(selected,false);return}
 if(plate===3){
  if(k==='back'){plate=0;return}
  if(k==='left'||k==='right')return setRoute(route+(k==='right'?1:-1));
  if(k==='l')return mapSpeed();
  if(k==='k'){let n=castTimes(routes[route]).length;if(n)return setVariant((variant+1)%n)}
 }
 if(k==='back'){change('menu');return}
 if(k==='left'||k==='right'){selected=(selected+(k==='left'?5:1))%6;plate=0}
 if(k==='go'||k==='up'||k==='down'){let n=galleryTabs().length;plate=(plate+(k==='up'?n-1:1))%n}
 sfx('cursor')
}
function showcase(){
 if(plate===3){book(selected);return joinBench()}
 let col=color[selected];bg(grad(0,0,850,720,ink,'#231843',ink));stripes();
 poly([580,0,1080,0,811,720,311,720],col+'49'); bars(123,39,188,17,col);
 txt('‹  BACK',55,90,24,gold,'left');target(0,20,205,100,()=>galleryKey('back'));
 txt('ARTWORK',55,174,57,snow,'left',332);txt(names[selected].toUpperCase(),57,230,30,col,'left',360);
 galleryTabs().forEach((s,i)=>{
 let y=320+66*i;if(plate===i)poly([42,y-28,360,y-28,338,y+28,22,y+28],col);
 txt((plate===i?'▸ ':'')+s,59,y,28,plate===i?ink:snow,'left',280);target(26,y-30,323,60,()=>{plate=i;sfx('cursor')})
 });
 let img=plates[ids[selected]]?.[plate]||posters[selected];
 if(ready(img))full(img,802,358,selected===0&&plate!==2?816:688);
 else txt(img.complete?'UNAVAILABLE':'LOADING…',802,358,26,snow,'center',356,4,'mono');
 txt('‹',482,361,72,gold);txt('›',1154,361,72,gold);
 target(410,100,160,520,()=>galleryKey('left'));target(1060,100,200,520,()=>galleryKey('right'));
 poly([48,557,419,557,393,613,23,613],gold);
 keyCap('J',70,585,ink);txt('J',70,585,24,gold);
 txt('MOVE THEATRE  ›',103,586,31,ink,'left',283);
 target(20,545,409,82,()=>galleryKey('j'));
 txt('← →  FIGHTER    ↑ ↓  ART',48,660,21,snow,'left',361,0,'mono')
}
