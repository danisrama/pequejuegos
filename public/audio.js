/* Short, locally synthesized sounds. No downloads, autoplay or microphone. */
(function installSounds(window,document,navigator) {
  'use strict';
  const key='pequejuegos.sound.enabled', toggle=document.getElementById('soundToggle');
  let enabled=true, context, master, samples, friction, epoch=0, brushToken=0;
  let lastMiss=-Infinity, lastTap=-Infinity;
  const active=new Set(), warned=new Set();
  try { enabled=window.localStorage.getItem(key)!=='0'; } catch (_) {}

  function warnOnce(where,error) {
    if(!warned.has(where)){
      warned.add(where);
      console.warn('Pequejuegos audio · '+where,error);
    }
  }
  function session(type) {
    try {
      if(navigator.audioSession && navigator.audioSession.type!==type) navigator.audioSession.type=type;
    } catch (e) { warnOnce('audioSession',e); }
  }
  function updateToggle() {
    toggle.setAttribute('aria-pressed',String(enabled));
    toggle.title=enabled?'Desactivar sonido':'Activar sonido';
    toggle.setAttribute('aria-label',toggle.title);
  }
  function play(ready) {
    if(!enabled || document.hidden) return;
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC) return;
    try {
      session('playback');
      if(!context || context.state==='closed'){
        context=new AC();
        samples=new Map();
        master=context.createGain();
        master.gain.value=.78;
        master.connect(context.destination);
      }
      const a=context, generation=epoch, start=Date.now();
      function run(){
        if(ready && enabled && !document.hidden && context===a && epoch===generation &&
           a.state==='running' && Date.now()-start<500){
          try { ready(a); } catch (e) { warnOnce('reproducción',e); }
        }
      }
      if(a.state==='running') run();
      else a.resume().then(run,e=>warnOnce('resume',e));
    } catch(e) { warnOnce('AudioContext',e); }
  }

  // Model the resonances of struck objects. Each mode has a different decay time.
  // [frequency ratio, relative amplitude, time to decay by 1/e in seconds]
  const voices={
    wood: [[1,1,.024],[1.53,.39,.014],[2.12,.24,.011],[3.56,.31,.007],[5.3,.14,.006]],
    bar: [[1,1,.083],[2,.09,.037],[3.98,.32,.022],[9.1,.08,.012]],
    bell: [[1,.82,.18],[2.003,.24,.105],[2.76,.18,.069],[4.09,.12,.045],[5.42,.065,.028]]
  };
  const rate=24000;
  function sample(name,length,generate) {
    if(!samples.has(name)){
      const buffer=context.createBuffer(1,Math.ceil(rate*length),rate);
      const data=buffer.getChannelData(0);
      generate(data);
      samples.set(name,buffer);
    }
    return samples.get(name);
  }
  function hit(voice,note) {
    const modes=voices[voice], duration=modes[0][2]*6;
    return sample(voice+note,duration,data=>{
      let felt=0;
      for(let i=0;i<data.length;i++){
        const t=i/rate;
        felt=.54*felt+.46*(2*Math.random()-1);
        let value=felt*(voice==='wood' ? .65 : .19)*Math.exp(-t/.004);
        for(let j=0;j<modes.length;j++){
          const [ratio,amp,decay]=modes[j];
          const hz=ratio*note;
          if(hz<rate*.44) value+=amp*Math.sin(2*Math.PI*hz*t)*Math.exp(-t/decay);
        }
        // Soft mallet attack and a click-free tail.
        data[i]=value*Math.min(1,t/(voice==='bell' ? .004 : .0016),(duration-t)/.01);
      }
    });
  }
  function source(buffer,level,speed,delay=0,loop=false) {
    const a=context, node=a.createBufferSource(), gain=a.createGain();
    node.buffer=buffer; node.loop=loop;
    node.playbackRate.value=speed;
    gain.gain.value=level;
    node.connect(gain); gain.connect(master);
    active.add(node);
    node.onended=()=>{
      active.delete(node);
      node.disconnect(); gain.disconnect();
    };
    node.start(a.currentTime+delay,loop ? Math.random()*buffer.duration : 0);
    return {node,gain:gain.gain};
  }
  function strike(voice,hz,level,delay=0,variation=.009) {
    source(hit(voice,hz),level,1+variation*(Math.random()-.5),delay);
  }
  function wash(step){
    play(()=>source(sample("wash"+step,.32,data=>{
      let low=0;
      data.forEach((_,i)=>{
        const t=i/rate, p=i/data.length;
        low+=([.32,.12,.08,.65,.035,0,.06][step])*(Math.random()*2-1-low);
        const wave=step===6 ? low+.18*Math.sin(t*510+18*t*t) : step===5 ? .32*(Math.sin(t*1980)+Math.sin(t*2490)) :
          low*(step===2 ? 1+Math.sin(42*t) : 1)+(step===1 ? .13*Math.sin(3500*t+3000*t*t) : 0);
        data[i]=wave*Math.sin(Math.PI*p);
      });
    }),.26,1));
  }
  function tap() {
    const now=Date.now();
    if(now-lastTap<65) return;
    lastTap=now;
    play(()=>strike('wood',579,.115,0,.12));
  }
  function pickup() { play(()=>strike('wood',442,.14,0,.065)); }
  function snap() {
    play(()=>{
      strike('wood',324,.18);
      strike('wood',757,.115,.024);
    });
  }
  function correct() {
    play(()=>{
      strike('bar',659.26,.15);
      strike('bell',987.77,.165,.105);
    });
  }
  function finish() {
    play(()=>{
      [523.25,659.26,783.99,1174.66].forEach((hz,i)=>
        strike(i===3?'bell':'bar',hz,.16,.09+.105*i));
    });
  }
  function miss(onAnswer) {
    const now=Date.now();
    if(!enabled || now-lastMiss<230) return;
    lastMiss=now;
    play(()=>{
      if(onAnswer) {
        strike('bar',392,.114);
        strike('bar',293.66,.125,.11);
      }else strike('wood',245,.128,0,.08);
    });
  }

  // Crayon on paper. Short, uneven grains rub against a band of fine paper noise.
  function paper() {
    return sample('paper',1.7,data=>{
      let low=0,mid=0,grain=0,rough=0;
      for(let i=0;i<data.length;i++){
        const n=Math.random()*2-1;
        low+=.115*(n-low);
        mid+=.56*(n-mid);
        if(Math.random()<.028) grain+=Math.random()*.95;
        grain*=.953;
        rough=.984*rough+.016*n;
        data[i]=(mid-low)*(.36+grain+Math.abs(rough)*1.8);
      }
      // Smooth the loop seam.
      for(let i=0;i<96;i++){
        data[i]*=i/96;
        data[data.length-1-i]*=i/96;
      }
    });
  }
  function moveScrape(speed) {
    if(!friction) return;
    const {gain,node}=friction, t=context.currentTime;
    const velocity=Math.min(1,Math.sqrt(Math.max(0,speed)*.32));
    node.playbackRate.setTargetAtTime(.62+.67*velocity,t,.035);
    gain.cancelScheduledValues(t);
    gain.setTargetAtTime(.045+.135*velocity,t,.012);
    // Pause the rubbing sound when the finger comes to rest.
    gain.setTargetAtTime(0,t+.047,.028);
  }
  function startScrape() {
    if(!enabled || friction) return;
    const token=++brushToken;
    play(()=>{
      if(token!==brushToken || friction) return;
      strike('wood',722,.056,0,.12);
      friction=source(paper(),0,.9,0,true);
      moveScrape(.65);
    });
  }
  function stopScrape() {
    ++brushToken;
    if(!friction) return;
    const {node,gain}=friction, t=context.currentTime;
    friction=null;
    gain.cancelScheduledValues(t);
    gain.setTargetAtTime(0,t,.014);
    node.stop(t+.075);
  }
  function silence() {
    ++epoch;
    stopScrape();
    if(context && master){
      const t=context.currentTime;
      master.gain.setValueAtTime(0,t);
      active.forEach(node=>{try {node.stop(t);}catch (_){}});
    }
    session('auto');
  }
  function recover() {
    if(document.hidden || !enabled || !context) return;
    if(master) master.gain.setValueAtTime(.78,context.currentTime);
    play();
  }
  function setEnabled(value) {
    enabled=!!value;
    try { window.localStorage.setItem(key,enabled?'1':'0'); } catch (_) {}
    updateToggle();
    if(!enabled) { silence(); return; }
    recover();
    lastTap=-Infinity;
    tap();
  }
  toggle.addEventListener('click',()=>setEnabled(!enabled));
  updateToggle();
  function unlock(e) {
    if(!toggle.contains(e.target) && (!context || context.state!=='running')) play();
  }
  ['pointerdown','touchend','click','keydown'].forEach(name=>document.addEventListener(name,unlock,true));
  document.addEventListener('visibilitychange',()=>document.hidden?silence():recover());
  window.addEventListener('pagehide',silence);
  window.addEventListener('pageshow',recover);
  window.addEventListener('focus',recover);
  window.pequejuegosSounds={
    wash,tap,pickup,snap,correct,finish,wrongAnswer:()=>miss(true),backgroundError:()=>miss(false),
    startScrape,moveScrape,stopScrape,setEnabled,isEnabled:()=>enabled
  };
})(window,document,navigator);
