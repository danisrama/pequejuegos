/* Extra characters are local to the discovery stage. */
(function(){
  'use strict';
  const svg=body=>'<svg viewBox="0 0 240 180" aria-hidden="true" fill="#fff" stroke="#36365c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
  const circle=(x,y,r,color)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>';
  const face=(x,y)=>'<g transform="translate('+x+' '+y+')">'+circle(-22,0,4,'#36365c')+circle(22,0,4,'#36365c')+'<path d="M-7 9q7 10 14 0" fill="none"/><path d="M-33 10h6m54 0h6" stroke="#ff9399" stroke-width="7"/></g>';
  const path=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
  const leaf='#5ac881',gold='#ffd057',red='#ff6467',ink='#36365c';
  const parts={
    apple:path('M118 66Q127 40 104 22','none')+path('M121 47Q127 12 168 20Q156 51 121 47',leaf)+
      path('M120 63C42 17 26 162 95 161Q120 154 144 161C214 161 198 19 120 63Z',red)+'<path d="M74 94q4-16 17-17" stroke="white" fill="none" stroke-width="10"/>',
    island:path('M24 144Q31 103 124 105Q205 102 215 145Q128 166 24 144Z',gold)+
      path('M92 124Q136 69 113 40L128 38Q152 83 126 124Z','#cc8853')+
      path('M120 48Q74 66 52 85Q50 41 93 39Q68 25 54 28Q90 2 119 28Q141 1 184 24L148 36Q199 32 195 74Q161 54 120 48Z',leaf)+
      circle(112,49,10,'#b97548')+circle(133,50,10,'#b97548')+
      '<path class="detail" d="M14 145q22 25 53 0q28 25 54 0q28 25 54 0q24 25 52 0" stroke="#39afe6" stroke-width="13" fill="none"/>',
    koala:circle(57,56,39,'#9babc7')+circle(183,56,39,'#9babc7')+circle(57,56,23,'#ffc1b8')+circle(183,56,23,'#ffc1b8')+
      path('M51 92Q54 26 120 26Q192 26 189 98C194 163 42 160 51 92Z','#cad4e3')+face(120,76)+
      '<ellipse cx="120" cy="96" rx="14" ry="19" fill="#47455b"/>'+path('M23 139L211 119L216 140L26 162Z','#bb7950')+circle(79,142,15,'#afbdd1')+circle(161,134,15,'#afbdd1'),
    gnu:path('M88 51Q45 57 33 16Q17 66 75 78M152 51Q195 57 207 16Q223 66 165 78','#ffdca4')+
      path('M53 62Q20 125 86 136L120 168L164 132Q219 105 182 56L145 27L105 12L114 31Z','#56465b')+
      path('M65 85Q49 31 119 35Q189 31 175 85L160 134H80Z','#b18d78')+face(120,76)+
      '<ellipse cx="120" cy="120" rx="49" ry="28" fill="#e1b599"/>'+circle(99,114,4,ink)+circle(141,114,4,ink)+path('M111 128Q120 136 129 128','none'),
    grapes:path('M120 58Q111 10 171 12Q161 48 120 47',leaf)+path('M121 52L103 14','none')+
      [[120,148],[98,118],[142,118],[76,89],[120,89],[164,89],[56,57],[99,57],[142,57],[185,57]].map(([x,y],i)=>'<g class="berry" style="--i:'+i+'">'+circle(x,y,21,'#aa8bed')+circle(x-6,y-7,3,'#fff')+'</g>').join(''),
    wok:'<g class="detail">'+circle(84,69,18,leaf)+circle(128,55,14,red)+path('M142 76L170 38L181 52Z','#ff953e')+'</g>'+
      path('M178 83L222 43Q237 41 233 59L190 102Z','#b27a4d')+path('M25 81H203Q194 159 118 159Q39 159 25 81Z','#969dc4')+face(116,109),
    xylo:path('M41 55H199V120H41Z','#cf8352')+['#ff6467','#ff9f3c',gold,leaf,'#5bbafb','#a88aec'].map((col,i)=>'<rect x="'+(22+33*i)+'" y="'+(22+6*i)+'" width="31" height="'+(140-12*i)+'" rx="10" fill="'+col+'"/>').join('')+
      '<g class="detail">'+path('M104 85L189 12','none')+circle(102,86,14,gold)+'</g>',
    yoyo:path('M111 12Q74 2 101 26L120 16V108','none')+circle(120,104,57,'#ad89ff')+circle(128,104,51,red)+circle(128,104,36,gold)+face(128,100),
    cheese:path('M34 87L130 25Q193 29 209 70V135L34 160Z',gold)+path('M34 87L209 70V135L34 160Z','#ffac38')+circle(128,55,9,'#ffd989')+circle(68,120,14,gold)+circle(171,96,10,gold),
    carrot:path('M127 53Q105 1 143 15L155 36Q174-3 192 14L179 43Q227 30 203 61L166 76',leaf)+path('M39 163Q51 76 112 46C149 25 199 78 158 109Q111 145 39 163Z','#ff963c')+path('M84 67l19 18M129 126l-17-16M57 109l12 11','none')
  };
  const cues={plane:'flight',boat:'bubbles',car:'/sfx/car.mp3','animal-elefante':'elephant',cat:'cat',
    helicopter:'flight',island:'bubbles',locomotive:'/sfx/train.mp3',cloud:'/sfx/rain.mp3',
    'animal-oveja':'sheep',fish:'bubbles','animal-rana':'frog',tractor:'/sfx/tractor.mp3','animal-vaca':'cow',
    koala:'/sfx/forest.mp3',flower:'/sfx/forest.mp3'};
  function picture(id){
    if(parts[id])return svg(parts[id]);
    return '<canvas width="480" height="360" aria-hidden="true"></canvas>';
  }
  function animate(stage,id,repeat,duration){
    const actor=stage.querySelector('.actor'),canvas=stage.querySelector('canvas');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf=0,last=-100,start;
    if(canvas)window.drawings.render(canvas,id,'color');
    if(!repeat||!actor)return ()=>{};
    actor.classList.remove('act');void actor.offsetWidth;actor.classList.add('act');
    if(canvas&&!reduced){
      function draw(t){
        if(start===undefined)start=t;
        const ms=t-start,p=ms/duration;
        if(p>=1){window.drawings.render(canvas,id,'color');return;}
        if(ms-last>=40){
          window.drawings.render(canvas,id,'color',{time:ms/1000,progress:p,strength:Math.min(1,p*6,(1-p)*6)});
          last=ms;
        }
        raf=requestAnimationFrame(draw);
      }
      raf=requestAnimationFrame(draw);
    }
    return ()=>{cancelAnimationFrame(raf);actor.classList.remove('act');if(canvas)window.drawings.render(canvas,id,'color');};
  }
  // Overlays stay inside the moving character's coordinate system.
  function extras(id){
    const drops=(x,y,n)=>Array.from({length:n},(_,i)=>
      '<g class="spray" style="--i:'+i+'">'+circle(x+i*15,y,6+i*1.6,'#82e1fa')+'</g>').join('');
    if(id==='fish')return drops(179,87,3);
    if(id==='animal-elefante')return drops(48,137,3);
    if(id==='locomotive')return drops(155,30,3);
    if(id==='cloud')return drops(84,127,5);
    if(id==='boat')return path('M17 150q17 17 34 0t34 0t34 0t34 0t34 0t34 0','#75dafa');
    if(id==='animal-jirafa')return '<g class="nibble">'+path('M121 133Q147 95 183 122Q168 162 121 133',leaf)+path('M119 137L164 122','none')+'</g>';
    if(id==='cheese')return '<g class="nibble">'+circle(196,99,15,'#fff')+circle(208,115,18,'#fff')+'</g>';
    if(id==='star')return [[120,28],[184,69],[162,143],[78,143],[56,69]].map(([x,y],i)=>
      '<g class="spark" style="--i:'+i+';transform-origin:'+x+'px '+y+'px">'+path('M'+x+' '+(y-14)+'l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z','#fffbe0')+'</g>').join('');
    return '';
  }
  function layer(id){
    const body=extras(id);
    return body?'<span class="overprint">'+svg(body)+'</span>':'';
  }
  window.sceneArt={picture,animate,cues,layer};
})();
