const fs=require('fs'),assert=require('node:assert/strict');
const code=['combat','coach'].map(k=>fs.readFileSync('dist/'+k+'.js','utf8')).join('\n');
eval(code+`
const hot='',snow='',ink='',gold='',cyan='',color=[],TAU=Math.PI*2,clamp=(v,l=0,h=1)=>Math.min(h,Math.max(l,v));
const window={music:{scene(){}}},change=()=>{},sfx=()=>{};let selected=0;
function reset(i){selected=i;practice=true;startFight();bell=0;heroes[0].x=500;heroes[1].x=740;return heroes}
function advance(frames=1){while(frames--)fightStep(1/120)}
function shoot(i){let [a,b]=heroes;addShot(a,'probe',240,90,0,10);advance()}
let [a,b]=reset(0);b.marks=3;addShot(a,'loop',240,90,0,11,42,{repeat:true});advance();
assert.equal(shots.length,3);assert.equal(b.marks,0);console.log('Ada loop consumed 3 marks and queued 3 repeats');
reset(1);ai.drill=1;shoot();assert.equal(shots[0].key,'echo');assert.equal(heroes[1].hp,100);console.log('parry reflected');
reset(3);heroes[1].except=.4;shoot();assert.equal(shots[0].key,'snake');assert.equal(heroes[1].hp,100);console.log('except counter fired');
reset(2);heroes[0].hp=60;release(...heroes,1);advance(65);assert(heroes[0].hp>60);console.log('debug drain');
reset(4);ai.drill=1;advance(45);release(...heroes,1);advance(40);assert(heroes[1].hp<100);console.log('force push breaks guard');
reset(5);release(...heroes,1);advance(15);assert(heroes[0].z>10);console.log('alarm launch');
reset(1);heroes[1].marks=1;release(...heroes,1);assert(heroes[0].x>heroes[1].x);console.log('free swaps sides');
[a,b]=reset(3);keys.add('left');advance(240);
assert.equal(a.x,164);assert(!a.walk);assert(Math.abs(a.stride/TAU*225+336)<1e-6);
keys.clear();keys.add('right');advance(520);
assert.equal(b.x,1116);assert.equal(a.x,972);assert(!a.walk);assert(Math.abs(a.stride/TAU*225-472)<1e-6);
console.log('stride stops when pinned, keeps pace on contact');
[a,b]=reset(5);action(a,0);advance(15);action(a,1);advance(26);
assert.equal(shots[0].key,'orbit');assert.notEqual(shots[0].actor,a.act);
assert.equal(shots.find(s=>s.actor===a.act).key,'pulse');console.log('chained handoff tracks current action');
`)
