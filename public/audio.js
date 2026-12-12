'use strict';
// Shared Web Audio engine for all Pequejuegos activities.
(function installSounds(window,document,navigator){
  'use strict';
  var key='pequejuegos.sound.enabled',enabled=true,context=null,master=null,noise=null,scrape=null,scrapeToken=0,epoch=0,lastError=-Infinity,warned={};
  var toggle=document.getElementById('soundToggle');
  try{enabled=window.localStorage.getItem(key)!=='0';}catch(e){}
  function warn(where,e){if(!warned[where]){warned[where]=true;if(window.console&&window.console.warn)window.console.warn('[Pequejuegos audio] '+where,e);}}
  function session(type){
    try{if(navigator.audioSession&&navigator.audioSession.type!==type)navigator.audioSession.type=type;}catch(e){warn('audioSession',e);}
  }
  function updateToggle(){
    if(!toggle)return;
    toggle.textContent=enabled?'🔊 Sonido':'🔇 Sonido';
    toggle.setAttribute('aria-pressed',String(enabled));
    toggle.setAttribute('title',enabled?'Desactivar sonido':'Activar sonido');
  }
  function getContext(){
    if(!enabled||document.hidden)return null;
    session('playback');
    if(context&&context.state!=='closed')return context;
    var AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return null;
    try{
      context=new AC();master=context.createGain();master.gain.value=1;master.connect(context.destination);noise=null;
      return context;
    }catch(e){context=null;master=null;warn('AudioContext',e);return null;}
  }
  function resume(a,ready){
    if(!a)return;
    var start=Date.now(),generation=epoch;
    function done(){
      if(ready&&enabled&&!document.hidden&&context===a&&epoch===generation&&a.state==='running'&&Date.now()-start<500){
        try{ready(a);}catch(e){warn('reproducción',e);}
      }
    }
    if(a.state==='running'){done();return;}
    try{a.resume().then(done,function(e){warn('resume',e);});}catch(e){warn('resume',e);}
  }
  function unlock(e){
    if(!enabled||document.hidden||(e&&e.target===toggle))return;
    resume(getContext());
  }
  function recover(){
    if(!document.hidden&&enabled&&context)resume(getContext());
  }
  function play(fn){resume(getContext(),fn);}
  function tone(a,start,end,duration,type,volume,cutoff,delay,attack){
    var t=a.currentTime+(delay||0),o=a.createOscillator(),g=a.createGain(),filter;
    o.type=type;o.frequency.setValueAtTime(start,t);
    if(start!==end)o.frequency.exponentialRampToValueAtTime(end,t+duration);
    g.gain.setValueAtTime(.0001,t);
    g.gain.exponentialRampToValueAtTime(volume,t+(attack||.025));
    g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    if(cutoff){filter=a.createBiquadFilter();filter.type='lowpass';filter.frequency.value=cutoff;o.connect(filter);filter.connect(g);}else{o.connect(g);}
    g.connect(master);
    o.onended=function(){try{o.disconnect();g.disconnect();if(filter)filter.disconnect();}catch(e){}};
    o.start(t);o.stop(t+duration+.02);
  }
  function correct(){
    play(function(a){[1046.5,1568,2093].forEach(function(h,i){tone(a,h,h,.52,'sine',i===0?.11:.045,0,i*.025,.012);});});
  }
  function wrongAnswer(){play(function(a){tone(a,190,105,.48,'sawtooth',.10,650);});}
  function backgroundError(){
    if(!enabled)return;
    var now=Date.now();if(now-lastError<250)return;lastError=now;
    play(function(a){tone(a,760,430,.22,'square',.07,1800);});
  }
  function startScrape(){
    if(!enabled||scrape)return;
    var token=++scrapeToken;
    play(function(a){
      if(token!==scrapeToken||scrape)return;
      if(!noise){noise=a.createBuffer(1,a.sampleRate,a.sampleRate);var data=noise.getChannelData(0);for(var i=0;i<data.length;i++)data[i]=Math.random()*2-1;}
      var source=a.createBufferSource(),filter=a.createBiquadFilter(),gain=a.createGain();
      source.buffer=noise;source.loop=true;filter.type='bandpass';filter.frequency.value=950;filter.Q.value=.7;
      gain.gain.setValueAtTime(.0001,a.currentTime);gain.gain.exponentialRampToValueAtTime(.018,a.currentTime+.06);
      source.connect(filter);filter.connect(gain);gain.connect(master);
      source.onended=function(){try{source.disconnect();filter.disconnect();gain.disconnect();}catch(e){}};
      source.start();scrape={source:source,gain:gain,context:a};
    });
  }
  function stopScrape(immediate){
    ++scrapeToken;
    if(!scrape)return;
    var s=scrape;scrape=null;
    try{var t=s.context.currentTime;s.gain.gain.cancelScheduledValues(t);if(immediate){s.gain.gain.setValueAtTime(.0001,t);s.source.stop(t);}else{s.gain.gain.setTargetAtTime(.0001,t,.035);s.source.stop(t+.16);}}catch(e){warn('stopScrape',e);}
  }
  function setEnabled(value){
    enabled=!!value;++epoch;lastError=-Infinity;
    try{window.localStorage.setItem(key,enabled?'1':'0');}catch(e){}
    updateToggle();
    if(!enabled){
      stopScrape(true);if(master&&context){master.gain.cancelScheduledValues(context.currentTime);master.gain.setValueAtTime(0,context.currentTime);}
      session('auto');return;
    }
    var a=getContext();
    if(a&&master)master.gain.setValueAtTime(1,a.currentTime);
    resume(a);
  }
  if(toggle)toggle.addEventListener('click',function(){setEnabled(!enabled);});
  updateToggle();
  ['click','touchend','pointerup','keydown'].forEach(function(type){document.addEventListener(type,unlock,true);});
  document.addEventListener('visibilitychange',function(){
    if(document.hidden){++epoch;stopScrape(true);}
    else recover();
  });
  window.addEventListener('pageshow',recover);
  window.addEventListener('focus',recover);
  window.addEventListener('pagehide',function(){++epoch;stopScrape(true);});
  window.pequejuegosSounds={correct:correct,wrongAnswer:wrongAnswer,backgroundError:backgroundError,startScrape:startScrape,stopScrape:stopScrape,setEnabled:setEnabled,isEnabled:function(){return enabled;}};
})(window,document,navigator);
