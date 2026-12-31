const assert=require('node:assert/strict');
const {game,modes,alphabet,words,drawings}=require('../public/rounds.js').discoveryData;
let seed=123;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
assert.equal(alphabet.length,27);
assert.equal(drawings.length,27);
assert.equal(words.map(w=>w[0]).join('').toUpperCase(),alphabet);
for(const mode of Object.keys(modes)){
 const g=game(mode,rand);
 let prior,slots=[];
 for(let level=0;level<3;level++){
   const pool=mode==='numbers'?['123','12345','0123456789'][level]:modes[mode][2];
   let bag=new Set();
   for(let i=0;i<1000;i++){
     const r=g.next(),x=r.goal,a=r.options;
     assert.equal(r.level,level);
     assert.equal(a.length,2+level);
     assert.equal(new Set(a).size,a.length);
     assert(a.includes(x));assert(pool.includes(x[0]));assert.notEqual(prior,x);
     prior=x;bag.add(x[0]);
     if((i+1)%pool.length===0){assert.equal(bag.size,pool.length);bag.clear();}
     slots=[...slots.slice(-2),a.indexOf(x)];
     if(slots.length===3)assert(new Set(slots).size>1);
     if(mode==='forms'){
       assert.equal(a.filter(v=>v[0]===x[0]).length,[1,3,2][level]);
       assert.equal(a.filter(v=>v[1]===x[1]).length,[2,1,2][level]);
     }
   }
   for(let i=0;i<5;i++)g.complete(i<4);
 }
 for(let i=0;i<5;i++)g.complete(i<2);
 assert.equal(g.next().level,2);
 for(let i=0;i<5;i++)g.complete(i<1);
 assert.equal(g.next().level,1);
}
console.log('12000 rounds passed');
