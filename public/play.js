(function(){
  'use strict';
  const sound=window.pequejuegosSounds;
  const feed=document.getElementById('feedScreen'), music=document.getElementById('musicScreen');
  const pets=['Conejo','Mono','Vaca','Perro'], foods=['Zanahoria','Plátano','Hierba','Hueso'];
  const colors=['#ff777a','#ffac54','#ffdc56','#88df85','#4fd6c8','#6ebeff','#ab91fc','#fa96cb'];
  const svg=(body,cls='')=>'<svg class="'+cls+'" viewBox="0 0 200 180" aria-hidden="true" fill="#fff" stroke="#413757" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
  const ears=[
    '<ellipse cx="70" cy="50" rx="21" ry="46"/><ellipse cx="70" cy="46" rx="9" ry="29" fill="#ffadc2" stroke="none"/>',
    '<circle cx="32" cy="96" r="28" fill="#b67249"/><circle cx="32" cy="96" r="16" fill="#ffd7a3"/>',
    '<path d="M66 74Q35 59 59 24Q60 47 84 47" fill="#ffd452"/><ellipse cx="35" cy="82" rx="29" ry="18" fill="#665378"/>',
    '<path fill="#98503e" d="M83 64Q34 25 14 95T64 113Z"/>'
  ];
  function animal(i){
    const ear=ears[i];
    return ear+'<g transform="translate(200 0) scale(-1 1)">'+ear+'</g>'+
      '<rect x="37" y="51" width="126" height="119" rx="55" fill="'+['white','#b87243','#fff','#ffc675'][i]+'"/>'+
      (i===1?'<path fill="#ffe2b7" stroke="none" d="M100 88C55 53 24 134 100 164C176 134 145 53 100 88"/>':'')+
      (i===2?'<path fill="#665378" d="M55 69Q90 50 107 52Q112 87 69 83Z"/><ellipse cx="100" cy="137" rx="48" ry="30" fill="#ffb5bd"/>':'')+
      '<g fill="#382e4c" stroke="none"><circle cx="73" cy="104" r="9"/><circle cx="127" cy="104" r="9"/></g>'+
      '<circle cx="71" cy="101" r="3" stroke="none"/><circle cx="125" cy="101" r="3" stroke="none"/>'+
      '<path stroke="#ff98a8" stroke-width="10" d="M55 122h9M136 122h9"/>'+
      (i===2?'<path d="M85 123v3M115 123v3"/>':'<path d="M91 120Q100 116 109 120L100 127Z" fill="'+(i===0?'pink':'#413757')+'"/>')+
      '<g class="bite"><ellipse cx="100" cy="146" rx="18" ry="13" fill="#592e44"/><path d="M90 151Q100 144 110 151" stroke="#ff8494"/></g>';
  }
  const food=[
    '<path d="M126 61Q107 9 134 10L145 37Q170 1 178 23L160 47Q207 40 177 69L141 81" fill="#63cf64"/><path d="M25 154Q47 75 97 42C131 20 164 72 143 96Q104 136 25 154Z" fill="#ff9139"/><path d="M73 64l17 15M113 118l-12-15M49 105l14 11" stroke="#c7572f"/>',
    '<path d="M18 127Q127 141 134 40L127 18L150 12L159 36C219 130 81 206 18 127Z" fill="#ffce36"/><path d="M53 144Q141 151 155 67" stroke="#fff9aa" fill="none" stroke-width="10"/>',
    '<path d="M64 158Q51 76 16 59Q60 55 80 94L64 25Q103 41 109 98Q121 32 165 17L136 94Q165 68 188 77L139 158Z" fill="#65d76e"/><path d="M98 154L100 113M120 149L142 118" stroke="#269965"/>',
    '<path d="M46 111C-1 110 12 51 49 73C45 26 101 44 82 80L143 111C171 73 207 124 169 135C185 174 124 184 130 142L64 111Q35 153 22 125Q16 110 46 111Z" transform="translate(0 -14)" fill="#fff7df"/>'
  ];
  function icon(game){
    if(game==='feed') return svg(animal(0)+'<g transform="translate(114 90) scale(.5)">'+food[0]+'</g>','toy');
    return svg('<g transform="rotate(-12 100 90)">'+colors.slice(0,5).map((color,i)=>
      '<rect x="'+(16+i*34)+'" y="'+(23+i*8)+'" width="32" height="'+(140-i*16)+'" rx="12" fill="'+color+'"/>').join('')+
      '<path d="M38 151L133 65" stroke-width="12"/><circle cx="133" cy="65" r="18" fill="#ff7088"/></g>','toy');
  }
  let pet=0, timer, drag, busy=false;
  function cancelDrag(){
    if(drag) drag.button.style.transform='';
    drag=null;
  }
  function round(){
    busy=false;
    const choices=[pet,(pet+1)%4,(pet+2+Math.floor(Math.random()*2))%4];
    for(let i=2;i;i--){
      const j=Math.floor(Math.random()*(i+1));
      [choices[i],choices[j]]=[choices[j],choices[i]];
    }
    feed.innerHTML='<div class="diner" role="img" aria-label="'+pets[pet]+'">'+svg(animal(pet))+
      '<div class="wish">'+svg(food[pet])+'</div></div><div class="tray"></div>';
    const diner=feed.firstElementChild;
    choices.forEach(i=>{
      const b=document.createElement('button');
      b.setAttribute('aria-label',foods[i]); b.innerHTML=svg(food[i]);
      feed.lastElementChild.appendChild(b);
      function offer(){
        if(busy)return;
        if(i!==pet){
          sound.tap();
          diner.lastElementChild.animate([{transform:'scale(1)'},{transform:'scale(1.2)'},{transform:'scale(1)'}],450);
          return;
        }
        busy=true; b.style.visibility='hidden'; diner.classList.add('eating'); sound.chew();
        timer=setTimeout(()=>{
          sound.correct();pet=(pet+1)%4;
          timer=setTimeout(round,550);
        },500);
      }
      b.onpointerdown=e=>{
        if(busy||drag)return;
        b.setPointerCapture(e.pointerId);
        drag={id:e.pointerId,x:e.clientX,y:e.clientY,button:b};
        sound.pickup();
      };
      b.onpointermove=e=>{
        if(!drag||drag.id!==e.pointerId)return;
        b.style.transform='translate('+(e.clientX-drag.x)+'px,'+(e.clientY-drag.y)+'px)';
      };
      b.onpointerup=e=>{
        if(!drag||drag.id!==e.pointerId)return;
        const r=diner.getBoundingClientRect();
        const tap=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<18;
        cancelDrag();
        if(tap||(e.clientX>=r.left-32&&e.clientX<=r.right+32&&e.clientY<=r.bottom+32&&e.clientY>=r.top-32))offer();
      };
      b.onpointercancel=b.onlostpointercapture=e=>{if(drag&&drag.id===e.pointerId)cancelDrag();};
      b.onclick=e=>{if(e.detail===0)offer();};
    });
  }
  const instruments=['piano','xylo','drums','choir'];
  const labels=['Piano','Xilófono','Batería','Animales'];
  const notes=['Do','Re','Mi','Fa','Sol','La','Si','Do'];
  const pitches=[0,2,4,5,7,9,11,12];
  const fingers=new Map();
  let selected=0;
  function release(id){
    const old=fingers.get(id);
    fingers.delete(id);
    if(old&&![...fingers.values()].includes(old))old.classList.remove('held');
  }
  function lift(){for(const id of fingers.keys()) release(id);}
  function keyboard(){
    lift();
    const kind=instruments[selected];
    music.innerHTML='<div class="instruments"></div><div class="keys '+kind+'"></div>';
    const board=music.lastElementChild;
    labels.forEach((label,i)=>{
      const b=document.createElement('button');
      b.textContent=label;b.setAttribute('aria-pressed',String(selected===i));
      b.onclick=()=>{selected=i;keyboard();sound.tap();};
      music.firstElementChild.appendChild(b);
    });
    function key(i,pitch,name,black=false){
      const b=document.createElement('button');
      b.dataset.pitch=pitch;b.setAttribute('aria-label',name);
      b.style.setProperty('--tone',colors[i]);
      if(black){
        b.className='sharp'; b.style.left=((i+1)*12.5)+'%';
      }else if(kind==='choir'){
        b.innerHTML=svg(animal(i%4));
      }else if(kind==='xylo'){
        b.style.height=(100-i*6)+'%';
      }else if(kind==='drums'){
        b.style.setProperty('--tone',colors[i*2]);
      }
      b.insertAdjacentHTML('beforeend','<span>'+name+'</span>');
      b.onclick=e=>{if(e.detail===0)sound.instrument(kind,pitch);};
      board.appendChild(b);
    }
    if(kind==='drums') ['Bombo','Caja','Tom','Plato'].forEach((name,i)=>key(i,i,name));
    else pitches.forEach((pitch,i)=>key(i,pitch,notes[i]));
    if(kind==='piano') [0,1,3,4,5].forEach(i=>key(i,pitches[i]+1,notes[i]+'♯',true));
    function playAt(e){
      const id=e.pointerId, el=document.elementFromPoint(e.clientX,e.clientY);
      const b=el&&el.closest('button');
      if(fingers.get(id)===b)return;
      release(id);
      if(!b||!board.contains(b)){fingers.set(id,null);return;}
      fingers.set(id,b);b.classList.add('held');
      sound.instrument(kind,Number(b.dataset.pitch));
    }
    board.onpointerdown=e=>{board.setPointerCapture(e.pointerId);playAt(e);};
    board.onpointermove=e=>{if(fingers.has(e.pointerId))playAt(e);};
    board.onpointerup=board.onpointercancel=board.onlostpointercapture=e=>release(e.pointerId);
  }
  function reset(){cancelDrag();lift();}
  window.addEventListener('blur',reset);
  document.addEventListener('visibilitychange',reset);
  window.playroom={
    icon,
    start(game){if(game==='feed')round();else keyboard();},
    stop(){clearTimeout(timer);reset();}
  };
})();
