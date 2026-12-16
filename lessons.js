// Input scores are measured in fight-clock seconds. Hit stop and the super
// cut-in stop this clock, so the input roll stays the same at either speed.
function moveBook(i,watch){
 const [,,j,k,l]=kits[i],list=[];
 const add=(id,name,input,hint,options={})=>{
  list.push({id,name,input,hint,group,events:[],gap:610,span:2.55,...options})
 };
 let group='Signature';
 const quick=[
  'Pin a card on hit. Stack up to three before using K.',
  'Land J to mark the target with a *. A mark lets K teleport at any range.',
  'A clean tape hit slows their walk for 1.3 seconds.',
  'Send a low snake under their guard line. They can still block it.',
  'One cast branches into two shots. Land both on the dummy.',
  'Lock onto their position. The reticle marks where the strike will fall.'
 ];
 const big=[
  'Six cards climb in a staircase. Spend a full bar to break guard.',
  'Four stack frames fire in rising order. Spend a full bar to break guard.',
  'Three huge tape blasts cover low to high. Spend a full bar to break guard.',
  'Seven snakes sweep three heights. Spend a full bar to break guard.',
  'Five waves push through a held guard. Spend a full bar to compile.',
  'Four strikes rain down on the locked area. Spend a full bar to break guard.'
 ];
 add('quick',j,'J',quick[i],{events:[[.5,'j']],span:3});
 switch(i){
 case 0:
  add('loop',k,'J … K','Hit with J. Once a gold card sticks, use K to replay it.',{events:[[.4,'j'],[1.32,'k']],span:3.6});
  add('pins','Triple loop','J J J K','Pin three cards, then cash them in with K. Space out the casts.',{events:[[.32,'j'],[.94,'j'],[1.56,'j'],[2.59,'k']],gap:460,span:4.85});
  add('bare','Unpinned loop','K','No cards pinned? The spinning loop still hits, but nothing repeats.',{events:[[.5,'k']]});break;
 case 1:
  add('blink','Free( )  /  Close teleport','K','At a gap of 444 or less, K teleports behind them even without a * mark.',{gap:320,events:[[.52,'k']]});
  add('marked','Free( )  /  Marked teleport','J … K','Land J. Wait for the * beside them, then press K to teleport behind them.',{gap:754,events:[[.4,'j'],[1.36,'k']],span:3.35});
  add('packet','Free( )  /  No teleport','K','Gap above 444 and no * mark? K fires a short-range packet instead.',{gap:486,events:[[.5,'k']]});break;
 case 2:
  add('drain',k,'K','The moth has short reach. Hit up close to restore 7 HP.',{gap:388,hp:62,events:[[.52,'k']]});break;
 case 3:
  add('except',k,'K','Press K as the packet approaches. After startup, catch it for a strong counter.',{incoming:'mid',events:[[1.225,'k']],span:3.6});
  add('fallback','Except  /  Fallback','K','Without a catch, the exception sends a weaker delayed snake.',{events:[[.42,'k']],span:3.2});break;
 case 4:
  add('crush',k,'K','Break a held guard and drive them back. A perfectly timed guard can reflect.',{gap:385,guard:true,events:[[.58,'k']]});break;
 case 5:
  add('alarm',k,'K','Time K to hop over the low packet and fire a ground pulse.',{incoming:'low',events:[[1.20,'k']],span:3.35});break
 }
 add('max',l,'L',big[i],{events:[[.5,'l']],guard:true,span:3.4});
 group='Chains';
 const chain=(id,name,input,hint,events,gap=368)=>add(id,name,input,hint,{events,gap,hp:i===2?70:100,span:3.45});
 chain('jk','Quick cancel','J → K',
   ['Link into Loop Loom. The loop repeats a card that has already landed.',
    'Roll J into K up close. K checks range or a * when it fires, not when pressed.',
    'Roll J into K to recover health while the target is slowed.',
    'Link Yield into Except. A late catch turns the second snake into a counter.',
    'Cancel the first cast with K and launch the dummy alongside both branches.',
    'Call the strike, then link K to jump and pulse while it drops.'][i],[[.41,'j'],[.58,'k']]);
 chain('jl','Quick to super','J → L','At MAX, tap L just as J releases. Skip K and go straight to the super.',[[.41,'j'],[.59,'l']]);
 chain('kl','Skill to super','K → L','At MAX, tap L as K releases. The super cancels the recovery.',[[.42,'k'],[.69,'l']]);
 chain('jkl','Full compile','J → K → L','At MAX, roll J into K, then L. Press each key as the previous cast fires.',[[.4,'j'],[.58,'k'],[.84,'l']]);
 group='Footwork';
 add('walk','Advance & retreat','→  ←','Walk toward the dummy, then back away. You turn automatically.',{events:[[.4,'right',.58],[1.2,'left',.58]],span:2.8});
 add('dash','Dash','→ →','Double-tap left or right within 0.27 seconds for a burst of speed.',{events:[[.4,'right',.07],[.56,'right',.16],[1.25,'left',.07],[1.41,'left',.16]]});
 add('leap','Jump clear','↑','Jump over the incoming low packet. Steer with left or right in the air.',{events:[[1.33,'up']],incoming:'low',span:3.1});
 for(let n=0;n<3;n++){
  let code='JKL'[n];
  add('air'+n,'Air / '+kits[i][n+2],'↑ + '+code,
   ['Jump, then cast in the air. A high release can sail over a grounded target.',
    'Jump first, then start your skill in midair. Aim for a clean airborne release.',
    'At MAX, jump and quickly press L before landing.'][n],
   {events:[[.4,'up'],[n===0?.905:n===1?.81:.54,code.toLowerCase()]],gap:390,span:3.45})
 }
 group='Defence';
 add('guard','Block & release','↓','Hold Down early to absorb the shot. Release once it lands.',{incoming:'mid',events:[[.51,'down',1.32]],span:3.18});
 add('parry','Perfect guard','↓','Start guarding just before contact to reflect the packet and earn 25 charge.',{incoming:'mid',events:[[1.495,'down',.24]],span:3.38,meter:48});
 add('meter','Build charge','J → L','At 83%, land J to fill the bar. Wait for MAX before you tap L.',{meter:83,events:[[.4,'j'],[1.54,'l']],span:4.2});
 add('heat','Cool down','K K K …','Tap K about twice a second until you overheat. Wait for the bar to clear.',{gap:525,events:[[.32,'k'],[.98,'k'],[1.64,'k']],span:3.65});
 if(watch){
  group='Reactions';
  add('hit','Damage & recovery','HIT','An open hit interrupts movement. Control returns as the stance resets.',{incoming:'mid',span:3});
  add('cast-hit','Cast interrupted','J','A hit before release cancels the cast. No packet comes out.',{incoming:'mid',events:[[1.482,'j']],span:3});
  add('air-hit','Air hit','↑','A high packet catches the jump and knocks the fighter out of the air.',{incoming:'high',events:[[1.32,'up']],span:3});
  add('break','Guard break','↓','A heavy breaker defeats an early guard. Only a perfect guard sends it back.',{incoming:'break',events:[[.46,'down',1.4]],span:3.2});
  add('stagger','Stagger & firewall','×4','Rapid hits extend recoil. Four hits raise a brief shield against ordinary shots.',{incoming:'burst',span:4});
  add('fall','Knockout','K.O.','At zero health the last hit sends the fighter down for the count.',{incoming:'mid',hp:1});
  for(const key of victoryOptions(i)){
   const name=['Victory I','Victory II','Victory III'][victoryKeys.indexOf(key)];
   add(key,name,'J','The finishing cast wins the round. In a fight, the winning pose is random.',{events:[[.42,'j']],botHp:1,victory:key})
  }
 }
 return list
}
