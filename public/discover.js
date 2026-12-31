(function(){
  'use strict';
  const {game,modes,alphabet,words,drawings}=window.discoveryData;
  const {picture,animate,cues}=window.sceneArt;
  const audio=window.pequejuegosSounds, art=window.art;
  const times={entry:350,guard:450,action:2400,again:1450,wait:1300,count:520};
  const shapeIds=['square','circle','star','heart','triangle','kite'];
  const duration=id=>Math.ceil((window.voiceBank[id]||[0,0,0])[2]*1000);
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function button(label,cls,body){
    const b=document.createElement('button');b.type='button';b.className=cls;
    b.setAttribute('aria-label',label);b.innerHTML=body;return b;
  }
  window.createDiscovery=function(screen,palette){
    const area=screen.querySelector('.match'), target=screen.querySelector('#matchTarget');
    const options=screen.querySelector('#matchOptions'), message=screen.querySelector('#matchMessage');
    const games={}, jobs=new Map();
    const stage=document.createElement('div');stage.className='discover-stage';
    const arrow=button('Siguiente','discover-next',art.icon('next'));
    area.append(stage,arrow);
    let mode,r,phase='off',misses,hint,clean,scene,queued,entered,paused=false;
    let stopArt=()=>{},flight=null,lastName=-Infinity;
    function cancel(key){clearTimeout(jobs.get(key));jobs.delete(key);}
    function later(key,ms,fn){
      cancel(key);jobs.set(key,setTimeout(()=>{jobs.delete(key);fn();},ms));
    }
    function clear(){
      for(const key of jobs.keys())cancel(key);
      if(flight)flight.remove();flight=null;
      stopArt();stopArt=()=>{};audio.stopScene();queued=null;
    }
    function label(value){
      if(mode==='forms'){
        const color=palette[value[1]][0].toLowerCase();
        return art.forms[value[0]][0]+' '+(value[0]==='2'?color.replace(/^(roj|amarill)o$/,'$1a'):color);
      }
      return (mode==='numbers'?'Número ':'Letra ')+value;
    }
    function tile(value){
      return mode==='forms'?art.form(+value[0],palette[value[1]][1]):
        '<span class="match-letter">'+value+'</span>';
    }
    function describe(){
      const v=r.goal;
      if(mode==='numbers')return {id:'count',name:'n'+v,result:v==='0'?'zero':'n'+v};
      if(mode==='forms'){
        const name=['f'+v[0],'c'+v[1],'s'+v][r.level];
        return {id:shapeIds[v[0]],name,result:name};
      }
      const i=alphabet.indexOf(v), id=drawings[i];
      return {id,name:'l'+i,result:'p'+i,word:words[i],sound:cues[id]};
    }
    function pulse(el,cls){
      el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);
    }
    function help(n){
      if(n<=hint||phase!=='ask')return;
      hint=n;clean=false;
      if(n<=2)pulse(target,'hint');
      if(n===2)pulse(options.querySelector('[data-right]'),'hint');
      later('unhint',740,()=>{
        target.classList.remove('hint');
        options.querySelector('[data-right]').classList.remove('hint');
      });
      if(n>=3)options.classList.add('assist');
    }
    function idle(){
      later('hint1',6000,()=>help(1));later('hint2',12000,()=>help(2));
    }
    function ask(){
      clear();paused=false;phase='ask';misses=hint=0;clean=true;
      r=games[mode].next();scene=describe();lastName=-Infinity;
      area.classList.remove('discovered');stage.hidden=arrow.hidden=true;
      stage.textContent='';options.hidden=false;options.className='';
      options.dataset.size=r.options.length;options.textContent='';
      target.innerHTML=tile(r.goal);target.className='';
      target.setAttribute('aria-label','Repetir: '+label(r.goal));
      target.dataset.symbol=r.goal;
      message.textContent=modes[mode][1];
      r.options.forEach(value=>{
        const b=button(label(value),'match-option',tile(value));
        b.dataset.symbol=value;
        if(value===r.goal)b.dataset.right='';
        b.onclick=()=>{
          if(phase!=='ask'||paused)return;
          if(value!==r.goal){
            message.textContent='Prueba otra vez';clean=false;help(++misses);
            pulse(b,'soft-miss');audio.accent(240,'wood',.08);idle();return;
          }
          win(b);
        };
        options.append(b);
      });
      audio.warm([scene.name,scene.result,scene.sound]);audio.clip(scene.name);idle();
    }
    function win(b){
      clear();target.classList.remove('hint');phase='fit';entered=performance.now();games[mode].complete(clean);
      audio.accent(570);message.textContent='¡Muy bien!';
      options.className='fitted';b.classList.add('good');
      if(!reduced()){
        const a=b.getBoundingClientRect(),z=target.getBoundingClientRect();
        flight=b.cloneNode(true);flight.className='match-option flying';flight.disabled=true;
        flight.setAttribute('aria-hidden','true');flight.removeAttribute('data-right');
        Object.assign(flight.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px'});
        area.append(flight);void flight.offsetWidth;
        flight.style.transform='translate('+(z.left+z.width/2-a.left-a.width/2)+'px,'+
          (z.top+z.height/2-a.top-a.height/2)+'px) scale('+z.width/a.width+')';
      }
      later('fit',times.entry,()=>{if(flight)flight.remove();flight=null;build();action('first');});
    }
    function build(){
      area.classList.add('discovered');options.hidden=true;stage.hidden=arrow.hidden=false;
      stage.className='discover-stage '+scene.id;stage.textContent='';
      message.textContent=scene.word?r.goal+' de '+scene.word:mode==='forms'?label(r.goal):
        r.goal==='0'?'No hay manzanas':r.goal==='1'?'1 manzana':r.goal+' manzanas';
      if(mode==='numbers'){
        const tray=button('Volver a contar','count-tray','');
        for(let i=0;i<10;i++)tray.append(document.createElement('span'));
        tray.onclick=()=>request('again');stage.append(tray);
        for(let i=0;i<+r.goal;i++){
          const apple=button('Manzana '+(i+1),'count-apple',picture('apple'));
          apple.style.gridArea=(1+Math.floor(i/5))+' / '+(i%5+1);
          apple.onclick=()=>request(i);stage.append(apple);
        }
      }else{
        const body=mode==='forms'?tile(r.goal):picture(scene.id);
        const actor=button('Repetir: '+message.textContent,'theatre',
          '<span class="actor">'+body+window.sceneArt.layer(scene.id)+'</span><span class="echo">'+art.icon('reset')+'</span>');
        actor.onclick=()=>request('again');stage.append(actor);
        animate(stage,scene.id,false,0);
      }
    }
    function ready(){
      phase='rest';
      if(queued!==null){const q=queued;queued=null;action(q);return;}
      later('next',times.wait,ask);
    }
    function count(first){
      const apples=Array.from(stage.querySelectorAll('.count-apple'));
      if(!apples.length){
        audio.clip('zero');pulse(stage.firstChild,'shine');
        return Math.max(times.action,duration('zero')+300);
      }
      let at=0;
      apples.forEach((apple,i)=>{
        const id='n'+(i+1),speed=1.14;
        later('fruit'+i,at,()=>{
          apple.classList.add('visible');pulse(apple,'jump');
          audio.accent(420+i*38,'wood',.05);audio.clip(id,true,speed);
        });
        at+=audio.isEnabled()?Math.max(times.count,Math.ceil(duration(id)/speed)+15):times.count;
      });
      return Math.max(first?times.action:0,at+300);
    }
    function action(kind){
      clear();phase='acting';
      const first=kind==='first';
      let ms=first?times.action:times.again;
      if(kind==='name'){
        audio.clip(scene.name);ms=duration(scene.name)+150;
      }else if(typeof kind==='number'){
        pulse(stage.querySelectorAll('.count-apple')[kind],'jump');audio.accent(650);ms=480;
      }else if(mode==='numbers')ms=count(first);
      else{
        if(first){audio.clip(scene.result);ms=Math.max(ms,duration(scene.result)+160);}
        stage.classList.toggle('again',!first);
        stage.style.setProperty('--act',ms+'ms');
        stopArt=animate(stage,scene.id,true,ms);
        const delay=first?340:0;
        if(!first&&scene.id==='boat'){
          audio.accent(255,'bar',.17);later('horn',180,()=>audio.accent(220,'bar',.17));
        }else if(!first&&scene.id==='animal-elefante'){
          audio.clip('bubbles',false,1.35,.42);
        }else if(scene.sound){
          later('effect',delay,()=>audio.clip(scene.sound,false,first?1:1.32,first ? .20:.45));
        }else{
          const notes={square:[280],circle:[350,410,470],heart:[155,170],star:[710,930,1170,1320,1550],
            triangle:[320,480],trex:[125,145],xylo:[560,810],grapes:[530,690,850],gnu:[180,160],
            cheese:[375],carrot:[720],yoyo:[610,420,610],wok:[460,560,780]};
          const tones=notes[scene.id]||[440,650];
          tones.forEach((hz,i)=>later('tone'+i,delay+i*(tones.length>3?180:290),
            ()=>audio.accent(hz,['star','xylo','sun'].includes(scene.id)?'bar':'wood',first ? .075:.14)));
        }
      }
      later('end',ms,ready);
    }
    function allowed(){return !paused&&performance.now()-entered>=times.guard;}
    function request(kind){
      if(!allowed())return;
      if(phase==='acting'){if(queued===null)queued=kind;pulse(stage,'glow');}
      else if(phase==='rest')action(kind);
    }
    target.onclick=()=>{
      if(paused||performance.now()-lastName<350)return;
      lastName=performance.now();
      if(phase==='ask'){audio.clip(scene.name);pulse(target,'hint');later('modelReset',740,()=>target.classList.remove('hint'));idle();}
      else request('name');
    };
    arrow.onclick=()=>{if(allowed()&&['rest','acting'].includes(phase))ask();};
    function suspend(){
      if(phase==='off'||paused)return;
      paused=true;clear();
      if(phase!=='ask'){
        build();phase='rest';stage.querySelectorAll('.count-apple').forEach(el=>el.classList.add('visible'));
      }
    }
    function resume(){
      if(!paused||document.hidden)return;
      paused=false;if(phase==='ask')idle();
    }
    document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume());
    window.addEventListener('pagehide',suspend);window.addEventListener('pageshow',resume);
    window.addEventListener('blur',suspend);window.addEventListener('focus',resume);
    document.getElementById('soundToggle').addEventListener('click',()=>{
      if(!audio.isEnabled()){
        queued=null;cancel('effect');
        for(const key of jobs.keys())if(key.startsWith('tone')||key==='horn')cancel(key);
      }
    });
    screen.addEventListener('pointerdown',e=>{if(!e.isPrimary)e.preventDefault();});
    screen.addEventListener('click',e=>{if(e.isPrimary===false&&e.pointerType)e.stopPropagation();},true);
    return {
      start(key){mode=key;screen.dataset.activity=mode;if(!games[key])games[key]=game(key);ask();},
      stop(){clear();phase='off';paused=false;stage.textContent='';}
    };
  };
})();
