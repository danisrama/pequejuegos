/* Local synthesis and bundled puzzle effects. No autoplay or microphone. */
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
    piano:[[1,.88,.34],[2.001,.33,.23],[3.005,.19,.16],[4.012,.09,.11]],
    xylo:[[1,1,.17],[3.98,.33,.045],[9.2,.09,.023]],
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
  function source(buffer,level,speed,delay=0,loop=false,offset=0,duration) {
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
    if(duration!==undefined)node.start(a.currentTime+delay,offset,duration);
    else node.start(a.currentTime+delay,loop ? Math.random()*buffer.duration : 0);
    return {node,gain:gain.gain};
  }
  function strike(voice,hz,level,delay=0,variation=.009) {
    source(hit(voice,hz),level,1+variation*(Math.random()-.5),delay);
  }
  // Render each pitch once. Independent sources let notes overlap on a chord.
  function instrument(kind,semitone){
    play(()=>{
      const hz=261.625565*Math.pow(2,semitone/12);
      if(kind==='piano'||kind==='xylo'){
        strike(kind,kind==='xylo'?hz*2:hz,.16,0,0);
        return;
      }
      const drums=kind==='drums';
      const buffer=sample(kind+semitone,drums ? .6:.8,data=>{
        let prev=0;
        for(let i=0;i<data.length;i++){
          const t=i/rate, k=2*Math.PI;
          let value;
          if(drums){
            const noise=Math.random()*2-1;
            const tone=Math.sin(k*([58,170,130,320][semitone]*t-2*Math.exp(-40*t)));
            value=[tone,noise*.66+tone*.36,tone,(noise-prev)*.42][semitone];
            prev=noise;
            value*=Math.exp(-t*[9,16,11,8][semitone]);
          }else{
            const phase=k*hz*(t+.002*Math.exp(-t*48)+.00013*Math.sin(32*t));
            value=(Math.sin(phase)+.35*Math.sin(2*phase)+.17*Math.sin(3*phase))*
              Math.exp(-3.8*t)*Math.min(1,t*45);
          }
          data[i]=value*Math.min(1,i/20,(data.length-i)/300);
        }
      });
      source(buffer,drums ? .34:.17,1);
    });
  }
  // Short, playful synthesized calls, using different pitches, contours and pulses.
  // Some quiet animals use a soft signature rather than a literal field recording.
  const calls=[
    [730,.13,2,1.3,.03],[480,.18,4,1.5,.18],[112,.7,1,.65,.1],[177,.24,2,.75,.32],
    [180,.38,1,.88,.13],[85,.66,1,.62,.65],[470,.48,1,.62,.07],[105,.55,2,.57,.45],
    [125,.48,1,.64,.42],[240,.65,1,1.8,.22],
    [1450,.11,3,1.24,.04],[570,.12,4,.72,.15],[430,.7,1,.52,.24],[245,.83,1,1.35,.04],
    [1050,.1,4,.79,.09],[205,.33,2,.8,.25],[390,.25,3,1.1,.28],[290,.18,2,.72,.25],
    [190,.3,1,.76,.14],[105,.18,3,.68,.22],
    [255,.65,1,.68,.16] // Oveja: balido estilizado
  ];
  function animal(index){
    const call=calls[index];
    if(!call)return;
    const [hz,length,count,glide,noise]=call;
    play(()=>{
      const buf=sample('animal'+index,length,data=>{
        let phase=0,filtered=0;
        for(let i=0;i<data.length;i++){
          const t=i/rate, u=t/length;
          const bend=index===13 ? Math.sin(Math.PI*u) : u;
          phase+=2*Math.PI*hz*(1+(glide-1)*bend)* (1+.045*Math.sin(t*35))/rate;
          filtered=.72*filtered+.28*(Math.random()*2-1);
          const tone=Math.sin(phase)+.22*Math.sin(2*phase)+.09*Math.sin(3*phase);
          data[i]=(tone*(1-noise)+filtered*noise)*Math.sin(Math.PI*u)*(.83+.17*Math.sin(t*44));
        }
      });
      for(let i=0;i<count;i++)source(buf,.12,1+(i%2)*.08,i*(length+.035));
    });
  }
  function chew(){
    play(()=>{
      const crunch=sample('crunch',.14,data=>{
        for(let i=0;i<data.length;i++) data[i]=(Math.random()*2-1)*Math.exp(-32*i/rate);
      });
      [0,.17,.34].forEach((delay,i)=>source(crunch,.15,.65+i*.12,delay));
    });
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
  // Decode just the selected puzzle sound while its four pieces are being placed.
  const puzzleEffects={
    car:['car',1], police:['car',1.06], patrol:['patrol',1], ambulance:['car',.96],
    tractor:['tractor',1], roller:['tractor',.96], excavator:['tractor',1.04],
    locomotive:['train',1], cloud:['rain',1], mountain:['forest',1]
  };
  let puzzleVoice=null, puzzleToken=0;
  function preparePuzzle(id){
    if(!puzzleEffects[id])return;
    const [name]=puzzleEffects[id];
    play(a=>{
      const cache=samples, key='sfx-'+name;
      if(cache.has(key))return;
      cache.set(key,null);
      fetch('/sfx/'+name+'.mp3').then(response=>{
        if(!response.ok)throw Error('HTTP '+response.status);
        return response.arrayBuffer();
      }).then(bytes=>new Promise((resolve,reject)=>a.decodeAudioData(bytes,resolve,reject)))
        .then(buffer=>cache.set(key,buffer))
        .catch(error=>{cache.delete(key);warnOnce(key,error);});
    });
  }
  function stopPuzzle(){
    ++puzzleToken;
    if(!puzzleVoice)return;
    const {node,gain}=puzzleVoice;
    puzzleVoice=null;
    const now=node.context.currentTime;
    gain.setTargetAtTime(0,now,.006);
    node.stop(now+.035);
  }
  function puzzleSound(id,replay=false){
    stopPuzzle();
    const token=puzzleToken;
    const [name,speed]=puzzleEffects[id]||[];
    const buffer=name && samples && samples.get('sfx-'+name);
    if(!buffer){
      if(replay)tap();else finish();
      if(name)preparePuzzle(id);
      return;
    }
    play(()=>{
      if(token!==puzzleToken)return;
      puzzleVoice=source(buffer,name==='train' ? .39 : .58,speed,replay?0:.1);
      const voice=puzzleVoice, cleanup=voice.node.onended;
      voice.node.onended=()=>{
        if(puzzleVoice===voice)puzzleVoice=null;
        cleanup();
      };
    });
  }
  // Short indexed recordings share small MP3 banks. Limit decoded memory on older tablets.
  const recordings=new Map(), playing=new Set();
  let sceneGeneration=0, voiceGeneration=0;
  function recording(id){
    if(window.voiceBank[id])return window.voiceBank[id];
    return [id,0,1.9];
  }
  function loadClip(id,a){
    const [file]=recording(id);
    if(recordings.has(file)){
      const item=recordings.get(file);
      recordings.delete(file);recordings.set(file,item);return item;
    }
    const url=file.startsWith('/')?file:'/discover/'+file+'.mp3';
    const item=fetch(url).then(r=>{
      if(!r.ok)throw Error('HTTP '+r.status);
      return r.arrayBuffer();
    }).then(data=>new Promise((resolve,reject)=>a.decodeAudioData(data,resolve,reject)))
      .catch(error=>{recordings.delete(file);warnOnce(file,error);return null;});
    recordings.set(file,item);
    if(recordings.size>5)recordings.delete(recordings.keys().next().value);
    return item;
  }
  function warm(ids){play(a=>ids.filter(Boolean).forEach(id=>loadClip(id,a)));}
  function stopScene(voiceOnly=false){
    voiceGeneration++;
    if(!voiceOnly)sceneGeneration++;
    for(const entry of playing){
      if(voiceOnly&&!entry.voice)continue;
      const t=entry.node.context.currentTime;
      entry.gain.cancelScheduledValues(t);
      entry.gain.setTargetAtTime(0,t,.006);
      entry.node.stop(t+.03);playing.delete(entry);
    }
  }
  function track(entry,voice){
    entry.voice=voice;playing.add(entry);
    const cleanup=entry.node.onended;
    entry.node.onended=()=>{playing.delete(entry);cleanup();};
    return entry;
  }
  function clip(id,voice=true,speed=1,level=voice ? .82 : .22){
    if(!id)return;
    if(voice)stopScene(true);
    const generation=sceneGeneration,v=voiceGeneration,stamp=epoch,at=Date.now();
    play(a=>loadClip(id,a).then(buffer=>{
      if(!buffer||generation!==sceneGeneration||(voice&&v!==voiceGeneration)||stamp!==epoch||
        !enabled||document.hidden||context!==a||a.state!=='running'||Date.now()-at>320)return;
      const [,start,length]=recording(id);
      const entry=track(source(buffer,level,speed,0,false,start,Math.min(length,buffer.duration-start)),voice);
      if(!voice){
        const end=a.currentTime+Math.min(length,buffer.duration-start)/speed;
        entry.gain.setValueAtTime(level,end-.16);
        entry.gain.linearRampToValueAtTime(0,end);
      }
    }).catch(e=>warnOnce(id,e)));
  }
  function accent(hz,voice='wood',level=.10){
    play(()=>track(source(hit(voice,hz),level,1),false));
  }
  function silence() {
    stopScene();
    stopPuzzle();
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
    warm,clip,accent,stopScene,preparePuzzle,puzzleSound,stopPuzzle,
    instrument,animal,chew,wash,tap,pickup,snap,correct,finish,wrongAnswer:()=>miss(true),backgroundError:()=>miss(false),
    startScrape,moveScrape,stopScrape,setEnabled,isEnabled:()=>enabled
  };
})(window,document,navigator);
