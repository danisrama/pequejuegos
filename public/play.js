(function(){
  'use strict';
  const sound=window.pequejuegosSounds;
  const feed=document.getElementById('feedScreen'), music=document.getElementById('musicScreen');
  const pets=['Conejo','Mono','Vaca','Perro','Jirafa','León','Gato','Tigre','Pantera','Elefante'];
  const foods=['Zanahoria','Plátano','Hierba','Hueso','Hojas','Carne','Pescado','Manzana'];
  const meals=[0,1,2,3,4,5,6,5,5,7];
  const colors=['#ff777a','#ffac54','#ffdc56','#88df85','#4fd6c8','#6ebeff','#ab91fc','#fa96cb'];
  const svg=(body,cls='')=>'<svg class="'+cls+'" viewBox="0 0 200 180" aria-hidden="true" fill="#fff" stroke="#413757" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
  const ears=[
    '<ellipse cx="70" cy="50" rx="21" ry="46"/><ellipse cx="70" cy="46" rx="9" ry="29" fill="#ffadc2" stroke="none"/>',
    '<circle cx="32" cy="96" r="28" fill="#b67249"/><circle cx="32" cy="96" r="16" fill="#ffd7a3"/>',
    '<path d="M66 74Q35 59 59 24Q60 47 84 47" fill="#ffd452"/><ellipse cx="35" cy="82" rx="29" ry="18" fill="#665378"/>',
    '<path fill="#98503e" d="M83 64Q34 25 14 95T64 113Z"/>'
  ];
  function wild(i){
    const fur=['#ffce57','#ffbc47','#ffb278','#ff953e','#48445f','#9bcdec'][i-4];
    const mirror=part=>part+'<g transform="translate(200 0) scale(-1 1)">'+part+'</g>';
    const lion=i===5,cat=i===6,tiger=i===7,panther=i===8;
    const mane=lion?'<path fill="#dc672d" d="M66 24Q100-9 134 24Q179 14 178 59Q212 87 181 119Q187 158 143 157Q100 194 57 157Q13 158 19 119Q-12 87 22 59Q21 14 66 24Z"/>':'';
    const ear=i===4?
      '<path fill="#ffce57" d="M67 71Q18 79 11 31Q56 25 67 71M68 57L63 21H77L85 54"/><circle cx="69" cy="17" r="12" fill="#ad6139"/>':
      i===9?'<ellipse cx="46" cy="94" rx="41" ry="66" fill="#81b7e5"/><ellipse cx="45" cy="97" rx="27" ry="45" fill="#f3b1cf" stroke="none"/>':
      cat?'<path fill="#ffb278" d="M33 87L37 19Q41 9 88 54Z"/><path fill="#ff8999" stroke="none" d="M45 67L47 36L69 54Z"/>':
      '<circle cx="46" cy="54" r="26" fill="'+fur+'"/><circle cx="46" cy="54" r="14" stroke="none" fill="#ffadba"/>';
    const marks=i===4?mirror('<path fill="#ba6339" stroke="none" d="M62 64Q76 40 85 60T62 64M51 111Q62 121 51 130Z"/>'):
      tiger||cat?'<path fill="'+(tiger?'#44344c':'#d87644')+'" stroke="none" d="M90 42L100 77L110 42ZM65 49L81 73L79 45ZM135 49L119 73L121 45Z"/>'+
      mirror('<path fill="'+(tiger?'#44344c':'#d87644')+'" stroke="none" d="M36 87L57 97L36 102ZM37 111L56 116L41 127Z"/>'):'';
    const face='<rect x="'+(i===4?46:34)+'" y="41" width="'+(i===4?108:132)+'" height="128" rx="52" fill="'+fur+'"/>';
    const eyes=mirror((panther?'<circle cx="72" cy="94" r="15" fill="#a2f6bc" stroke="none"/>':'')+
      '<circle cx="72" cy="94" r="9" fill="#302b46" stroke="none"/><circle cx="70" cy="91" r="3" stroke="none"/><path d="M55 111h9" stroke="#f78e9d" stroke-width="9"/>');
    const muzzle=i===9?'':'<ellipse cx="100" cy="136" rx="41" ry="30" fill="'+(panther?'#90869f':'#fff1ce')+'" stroke="none"/>'+
      '<path d="M89 118Q100 113 111 118L100 127Z" fill="'+(cat?'pink':'#413757')+'"/>'+
      (i===4?mirror('<circle cx="78" cy="130" r="4" fill="#a66443" stroke="none"/>'):mirror('<path d="M58 125L19 119M59 135L23 143" stroke-width="4"/>'));
    const mouth='<g class="bite"><ellipse cx="100" cy="146" rx="16" ry="12" fill="#612e49"/><path d="M92 151Q100 145 108 151" stroke="#ff8494"/></g>';
    const trunk=i===9?'<g class="trunk"><path fill="#9bcdec" d="M86 111Q79 175 31 164Q9 159 17 141Q21 132 35 140Q72 149 64 115"/><path d="M61 132l15 5M52 142l10 9" stroke-width="4"/></g>':'';
    return mane+mirror(ear)+face+marks+eyes+muzzle+mouth+trunk;
  }
  function animal(i){
    if(i>=10)return window.feedingAnimals.items[i-10][2]();
    if(i>=4)return wild(i);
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
    '<path d="M46 111C-1 110 12 51 49 73C45 26 101 44 82 80L143 111C171 73 207 124 169 135C185 174 124 184 130 142L64 111Q35 153 22 125Q16 110 46 111Z" transform="translate(0 -14)" fill="#fff7df"/>',
    '<path d="M34 152L150 36" stroke="#94573b" stroke-width="13"/><path fill="#7bd94e" d="M66 119Q6 106 26 37Q83 53 66 119M101 84Q90 12 175 15Q177 79 101 84"/><path fill="#46c67d" d="M76 111Q140 67 181 116Q141 176 76 111Z"/><path d="M105 78L149 39M91 111L151 115" stroke="#328c52"/>',
    '<path fill="#df5358" d="M23 90Q34 32 118 26C197 20 206 130 147 130Q113 127 80 153Q12 180 23 90Z"/><path fill="#ff8882" stroke="#ffe8be" stroke-width="10" d="M36 82Q44 34 120 32C181 28 192 113 144 114Q102 110 75 136Q21 156 36 82Z"/><ellipse cx="129" cy="72" rx="21" ry="18" fill="#fff1d2" stroke="none"/><path d="M64 69l18 13M53 93l15 11" stroke="#c84051"/>',
    '<path fill="#46cccf" d="M53 84L15 51V134L53 100Q121 171 186 91Q126 12 53 84Z"/><path d="M132 55Q103 94 134 127" fill="#9ceffc"/><circle cx="151" cy="87" r="7" fill="#393555"/><path d="M100 90L72 78L75 103Z" fill="#fed85b"/>',
    '<path d="M99 62Q105 28 83 14" stroke="#895130" stroke-width="11"/><path fill="#73d85d" d="M102 47Q108 7 162 16Q149 53 102 47Z"/><path fill="#ff626b" d="M100 60C5 6 10 175 80 162Q100 154 120 162C190 175 195 6 100 60Z"/><path d="M51 96Q52 75 71 75" stroke="white" fill="none" stroke-width="12"/>'
  ];
  window.feedingAnimals.items.forEach(([name,meal])=>{
    pets.push(name);
    if(!foods.includes(meal)){
      foods.push(meal);
      food.push(window.feedingAnimals.foods[meal]);
    }
    meals.push(foods.indexOf(meal));
  });
  // Every feeding animal is also available in the drawing and puzzle gallery.
  // Keep the existing dedicated cat/dog cards and use the full-body cow here.
  const animalThemes=['mint','rose','honey','sky','lime','lilac'];
  pets.forEach((name,i)=>{
    const id='animal-'+name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    window.drawings.addAnimal(id,name,animalThemes[i%animalThemes.length],
      i===2?window.feedingAnimals.cow():animal(i));
  });
  function icon(game){
    if(game==='feed') return svg(animal(0)+'<g transform="translate(114 90) scale(.5)">'+food[0]+'</g>','toy');
    return svg('<g transform="rotate(-12 100 90)">'+colors.slice(0,5).map((color,i)=>
      '<rect x="'+(16+i*34)+'" y="'+(23+i*8)+'" width="32" height="'+(140-i*16)+'" rx="12" fill="'+color+'"/>').join('')+
      '<path d="M38 151L133 65" stroke-width="12"/><circle cx="133" cy="65" r="18" fill="#ff7088"/></g>','toy');
  }
  let pet=0, timer, drag, busy=false, picker, showPets;
  function showPicker(){
    clearTimeout(timer);
    cancelDrag();
    busy=false;
    if(!picker){
      picker=document.createElement('div');
      picker.className='pager animalPicker';
      const grid=document.createElement('div');
      grid.id='animalCards';
      grid.setAttribute('role','group');
      grid.setAttribute('aria-label','Elige un animal');
      picker.appendChild(grid);
      pets.forEach((name,i)=>{
        const card=document.createElement('button');
        card.type='button';
        card.className='picture honey';
        card.setAttribute('aria-label',name);
        card.innerHTML=svg(animal(i))+'<span>'+name+'</span>';
        card.onclick=()=>{
          pet=i;
          round();
          sound.pickup();
          sound.animal(pet);
        };
        grid.appendChild(card);
      });
      // The pager needs a parent for its arrows and retains its current page.
      showPets=window.cardPager(grid,6);
    }
    feed.innerHTML='<div class="feedNav"><button type="button" class="feedChoose">Volver a alimentar</button></div>';
    feed.firstElementChild.firstElementChild.onclick=round;
    feed.appendChild(picker);
    showPets('feed');
    Array.from(picker.querySelector('#animalCards').children).forEach((b,i)=>b.setAttribute('aria-current',String(i===pet)));
  }
  function cancelDrag(){
    if(drag) drag.button.style.transform='';
    drag=null;
  }
  function round(){
    busy=false;
    const meal=meals[pet], choices=[meal];
    const others=foods.map((_,i)=>i).filter(i=>i!==meal);
    while(choices.length<3) choices.push(others.splice(Math.floor(Math.random()*others.length),1)[0]);
    for(let i=2;i;i--){
      const j=Math.floor(Math.random()*(i+1));
      [choices[i],choices[j]]=[choices[j],choices[i]];
    }
    feed.innerHTML='<div class="feedNav"><button type="button" class="feedChoose">'+window.art.icon('next')+' Elegir animal</button><button type="button" class="petVoice" aria-label="Escuchar '+pets[pet]+'">'+window.art.icon('sound')+'<span>'+pets[pet]+'</span></button></div>'+
      '<div class="diner" role="img" aria-label="'+pets[pet]+'">'+svg(animal(pet))+
      '<div class="wish" role="img" aria-label="Quiere '+foods[meal]+'">'+svg(food[meal])+'</div></div><div class="tray"></div>';
    const diner=feed.querySelector('.diner');
    feed.querySelector('.feedChoose').onclick=()=>{sound.tap();showPicker();};
    feed.querySelector('.petVoice').onclick=()=>sound.animal(pet);
    choices.forEach(i=>{
      const b=document.createElement('button');
      b.setAttribute('aria-label',foods[i]); b.innerHTML=svg(food[i]);
      feed.lastElementChild.appendChild(b);
      function offer(){
        if(busy)return;
        if(i!==meal){
          sound.tap();
          const wish=diner.lastElementChild;
          wish.classList.remove('remind');
          void wish.offsetWidth;
          wish.classList.add('remind');
          return;
        }
        busy=true; b.style.visibility='hidden'; diner.classList.add('eating'); sound.chew();
        timer=setTimeout(()=>{
          sound.correct();sound.animal(pet);
          timer=setTimeout(()=>{pet=(pet+1)%pets.length;round();},650);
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


