// Input, state and persistence checks without a browser. The Canvas isn't drawn.
const fs=require('node:fs'),assert=require('node:assert/strict');
const source=['core','combat','coach','circuit','arcade','secrets','cabinet','app']
 .map(s=>fs.readFileSync('dist/'+s+'.js','utf8')).join('\n');
function boot(localStorage,checks,audio='allowed'){
 const events={},addEventListener=(s,f)=>events[s]=f;
 const music={running:audio==='allowed',attempts:0,unlock(){this.attempts++},mute(){},fx(){},scene(){},setLevels(...levels){this.levels=levels}};
 const window={music,addEventListener,AudioContext:audio!=='missing'},document={querySelector:()=>({style:{},getContext(){}})};
 const Image=class {},devicePixelRatio=1,innerWidth=1280,innerHeight=720;
 const matchMedia=()=>({matches:false}),requestAnimationFrame=()=>{},warm=()=>{};
 const key=code=>events.keydown({code,key:code.replace(/^Key/,''),preventDefault(){}});
 eval(source+'\n'+checks)
}
for(const audio of ['allowed','blocked','missing'])boot(null,`
 assert.equal(music.attempts,1);
 assert.equal(mode,'intro');
 age=time=2.5;key('KeyZ');
 assert.equal(mode,'intro');assert.equal(age,2.5);assert.equal(time,2.5);
 if(!music.running)assert.equal(music.attempts,2);
 for(const pointerType of ['mouse','touch']){
  canvas.onpointerdown({pointerType});
  assert.equal(mode,'intro');assert.equal(age,2.5);assert(!muted);
 }
 for(const code of ['Enter','NumpadEnter','Escape','KeyJ','KeyK','KeyL','ArrowLeft','ArrowUp','KeyP']){
  key(code);assert.equal(mode,'intro');assert.equal(age,2.5)
 }
 key('Space');assert.equal(mode,'menu');
 key('NumpadEnter');assert.equal(mode,'select');
`,audio);
boot(null,"age=3;key('KeyM');assert.equal(mode,'intro');assert.equal(age,3);assert(!muted)",'blocked');
const store={
 sc64:'4000',drill:'untouched',getItem(k){return this[k]??null},
 setItem(k,v){this[k]=v},removeItem(k){delete this[k]}
};
boot(store,`
 assert.deepEqual(prefs,{tutorial:true,fps:false,music:1,effects:1});
 assert.deepEqual(highScores,[{initials:'---',score:4000}]);
 key('Space');key('ArrowUp');key('Enter');
 assert.equal(mode,'settings');
 key('Enter');key('ArrowDown');key('Enter');
 key('ArrowDown');key('ArrowLeft');key('ArrowDown');key('ArrowLeft');key('ArrowLeft');
 assert.deepEqual(music.levels,[.9,.8]);
 key('Escape');assert.equal(mode,'menu');
`);
assert.equal(store.sc64,undefined);
boot(store,`
 assert.deepEqual(prefs,{tutorial:false,fps:true,music:.9,effects:.8});
 assert.deepEqual(music.levels,[.9,.8]);
 startRun();startFight();assert(!coaching());
 award(1500);change('lose');age=1;key('Enter');
 assert.equal(mode,'fight');assert.equal(score,0);assert.equal(highScores.length,1);
 award(2000);change('lose');key('Escape');
 assert.equal(mode,'initials');assert.equal(rank,2);
 ['KeyM','KeyJ','Backspace','KeyW','KeyP','Enter'].forEach(key);
 assert.equal(mode,'menu');assert(!muted);
 for(const s of [4500,6000]){
   score=s;change('ending');age=2;key('Enter');
   assert.equal(mode,'initials');
   ['KeyA','KeyD','KeyA','Enter'].forEach(key);
 }
 assert.deepEqual(highScores.map(r=>r.score),[6000,4500,4000]);
 score=4000;change('lose');key('Escape');assert.equal(mode,'menu');
 practice=true;score=7000;assert.equal(scoreRank(),0);
`);
boot(store,`
 assert.equal(highScores.length,3);
 openSettings();key('ArrowUp');key('ArrowUp');key('Enter');key('Enter');
 assert.equal(highScores.length,3);
 key('Enter');key('ArrowRight');key('Enter');
 assert.equal(highScores.length,0);
`);
boot(store,`
 assert.equal(highScores.length,0);assert(prefs.fps);assert.equal(localStorage.drill,'untouched');
 score=3000;change('lose');key('Escape');['KeyZ','KeyZ','KeyZ'].forEach(key);
 // A newer result from a second tab arrives before this one presses Save.
 localStorage.setItem('sc.scores.1','[{"initials":"ACE","score":10000}]');
 key('Enter');
 assert.deepEqual(highScores.map(r=>r.initials),['ACE','ZZZ']);
 localStorage.setItem('sc.scores.1','[]');
 events.storage({key:'sc.scores.1',newValue:'[]'});
 assert.equal(highScores.length,0);
 score=100;change('lose');key('Escape');
 ['KeyA','KeyB','Backspace','Enter'].forEach(key);assert.equal(tag,'AB');
`);
boot(null,`
 startRun();startFight();assert(coaching());
 openSettings();key('Enter');assert(!prefs.tutorial);
 score=10;change('lose');key('Escape');key('Escape');assert.equal(highScores[0].score,10);
`);
boot(null,`
 // Exercise the real pre-fight clock without rendering the map or playing a match.
 let trip;
 flightMap=(from,to,t)=>{trip=[from,to,t]};
 const bonus={init(){}};
 for(selected=0;selected<6;selected++){
  startRun();
  let origin=selected;
  assert.equal(new Set([selected,...tour]).size,6);
  for(const stop of tour){
   assert.equal(mode,'versus');
   for(age of [0,1,circuit.travelTime-.01]){
    versus();assert.equal(trip[0],origin);assert.equal(trip[1],stop);
    if(age===0)assert.equal(trip[2],0);
    else if(age===1)assert(trip[2]>0&&trip[2]<1);
    else assert.equal(trip[2],1)
   }
   const path=circuit.leg(origin,stop);
   for(const [t,j] of [[0,origin],[1,stop]])
    assert.deepEqual(path(t).slice(0,2),circuit.stops[j].slice(0,2));
   origin=stop;change('win');age=1;key('Enter');
   if(mode==='bonus'){finishBonus(10,true);age=1;key('Enter')}
  }
  assert.equal(mode,'ending')
 }
`);
console.log('PASS: cabinet controls, storage, mix, coach, initials, reset and all 30 campaign routes');
