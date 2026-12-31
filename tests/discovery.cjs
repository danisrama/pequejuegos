// Run with node tests/discovery.cjs. Deterministic clock and lightweight DOM doubles.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let time=0,seq=0;
const jobs=new Map(),plays=[];
function tick(ms){
 const end=time+ms;
 for(;;){
   const next=[...jobs.values()].sort((a,b)=>a.t-b.t)[0];
   if(!next||next.t>end)break;
   jobs.delete(next.id);time=next.t;next.fn();
 }
 time=end;
}
class Element{
 constructor(){this.children=[];this.dataset={};this.style={setProperty(){}};this.events={};this.className='';
  this.classList={add:n=>this.className+=' '+n,remove:n=>this.className=this.className.split(' ').filter(x=>x!==n).join(' '),toggle:(n,on)=>on?this.classList.add(n):this.classList.remove(n)};
 }
 set textContent(s){this.children=[];this.text=s;}
 setAttribute(k,v){this[k]=v;}
 addEventListener(k,f){this.events[k]=f;}
 append(...nodes){this.children.push(...nodes)}
 get firstChild(){return this.children[0]}
 querySelectorAll(q){return this.children.filter(n=>n.className.split(' ').includes(q.slice(1)))}
 querySelector(q){return q==='[data-right]'?this.children.find(b=>b.dataset.right===''):this.querySelectorAll(q)[0]}
}
const document=new Element(),toggle=new Element();
document.getElementById=()=>toggle;document.createElement=()=>new Element();
const env={document,performance:{now:()=>time},matchMedia:()=>({matches:true}),addEventListener(){},
 setTimeout(fn,ms){jobs.set(++seq,{id:seq,fn,t:time+ms});return seq;},clearTimeout:id=>jobs.delete(id),
 art:{forms:['Cuadrado','Círculo','Estrella','Corazón','Triángulo','Rombo'].map(x=>[x]),form:()=>'',icon:()=>''},
 pequejuegosSounds:{warm(){},clip(id,voice=true){if(voice)assert(env.voiceBank[id],id);plays.push(id)},accent(){},stopScene(){},isEnabled:()=>true}};
env.window=env;
for(const file of ['voice-bank','rounds','scenes','discover'])vm.runInNewContext(fs.readFileSync('public/'+file+'.js','utf8'),env);
assert.equal(Object.keys(env.voiceBank).length,127);
for(const [file,start,len] of Object.values(env.voiceBank)){
 assert(fs.existsSync('public/discover/'+file+'.mp3'));assert(start>=0&&len>0);
}
const nodes={};for(const id of ['.match','#matchTarget','#matchOptions','#matchMessage'])nodes[id]=new Element();
const screen=new Element();screen.querySelector=q=>nodes[q];
const palette=['Naranja','Magenta','Verde','Azul','Lila','Rosa claro','Rojo','Amarillo'].map(x=>[x,'#333']);
const goal=nodes['#matchTarget'],options=nodes['#matchOptions'];
const game=env.createDiscovery(screen,palette);
const [stage,arrow]=nodes['.match'].children;
for(const key of Object.keys(env.discoveryData.modes)){
 game.start(key);
 const seen=new Set();
 for(let i=0;i<100;i++){
  const right=options.querySelector('[data-right]'),value=goal.dataset.symbol;
  seen.add(value[0]);
  right.onclick();right.onclick();tick(350);
  assert(!arrow.hidden&&!stage.hidden);
  tick(120);
  stage.firstChild.onclick();stage.firstChild.onclick();
  if(key==='numbers'){
    tick(Math.max(2200,Number(value)*630));
    assert.equal(stage.querySelectorAll('.visible').length,+value);
    if(+value){stage.children[1].onclick();assert.equal(stage.children.length,+value+1)}
  }
  arrow.onclick();assert(arrow.hidden);
 }
 assert.equal(seen.size,env.discoveryData.modes[key][2].length);
 const wrong=options.children.find(n=>n.dataset.right===undefined);
 wrong.onclick();wrong.onclick();wrong.onclick();assert(options.className.includes('assist'));
 options.querySelector('[data-right]').onclick();tick(500);
 document.hidden=true;document.events.visibilitychange();tick(8000);
 document.hidden=false;document.events.visibilitychange();assert(!stage.hidden);
 arrow.onclick();tick(12000);assert(goal.className.includes('hint'));
 options.querySelector('[data-right]').onclick();tick(350);game.stop();assert.equal(jobs.size,0);
}
console.log('PASS 400 rounds, double activation, scene replay, 0–9, hints, visibility, cleanup');
