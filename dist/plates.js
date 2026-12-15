// No reference-plate downloads on the way to a bout. Keep the original portraits.
const plates={};
function registerPlates(id){
 let pair=[];
 for(let [i,role] of ['prop','body'].entries()){
  let image;
  Object.defineProperty(pair,i,{get(){return image??=load(id+'-'+role+'.png')}})
 }
 plates[id]=pair
}
registerPlates('ada');
registerPlates('dennis');
registerPlates('grace');
registerPlates('guido');
registerPlates('linus');
registerPlates('margaret');
