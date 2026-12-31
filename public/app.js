(function () {
  'use strict';
  const byId = id => document.getElementById(id);
  const sounds = window.pequejuegosSounds;
  const {art,drawings} = window;
  const menu=byId('menuScreen'), gallery=byId('homeScreen'), match=byId('shapesScreen');
  const studio=byId('paintScreen'), painting=studio.querySelector('.paint'), puzzle=byId('puzzle');
  const title=byId('pageTitle'), back=byId('back');
  const palette=[
    ['Naranja','#ff963c'],['Magenta','#ec509f'],['Verde','#42c990'],['Azul','#47a8fa'],
    ['Lila','#aa83fa'],['Rosa claro','#ffbfd2'],['Rojo','#fc504e'],['Amarillo','#ffd33f']
  ];
  const sample = list=>list[Math.floor(Math.random()*list.length)];
  function shuffled(list) {
    const copy=list.slice();
    for(let i=copy.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [copy[i],copy[j]]=[copy[j],copy[i]];
    }
    return copy;
  }
  function button(className,label) {
    const b=document.createElement('button');
    b.type='button'; b.className=className; b.setAttribute('aria-label',label);
    return b;
  }
  function surface(w,h) {
    const el=document.createElement('canvas');
    el.width=w; el.height=h;
    return el;
  }

  byId('landscape').innerHTML=art.landscape();
  byId('soundToggle').innerHTML=art.icon('sound')+art.icon('mute');
  byId('undo').innerHTML=art.icon('undo');
  byId('reset').innerHTML=art.icon('reset');
  byId('done').insertAdjacentHTML('afterbegin',art.icon('piece'));
  byId('celebrate').insertAdjacentHTML('afterbegin',art.icon('next'));
  let timer=0, galleryMode='draw', subject, fromPaper=false;
  function show(screen,label,goBack,backLabel='Inicio') {
    stopDrawing();
    cancelDrag();
    stopPuzzleMotion();
    clearTimeout(timer);
    window.wash.stop();
    window.playroom.stop();
    [menu,gallery,match,studio,byId('washScreen'),byId('feedScreen'),byId('musicScreen')].forEach(el=>el.classList.toggle('active',el===screen));
    document.body.dataset.page=screen===menu?'menu':screen.id;
    title.setAttribute('aria-label',label);
    if(screen===menu) title.innerHTML=art.wordmark();
    else title.textContent=label;
    back.hidden=!goBack;
    back.innerHTML=art.icon(backLabel==='Inicio'?'home':'back');
    back.setAttribute('aria-label',backLabel);
    back.onclick=goBack || null;
    window.scrollTo(0,0);
  }
  function home() { show(menu,'Pequejuegos'); }
  let showGallery;
  function choose() {
    show(gallery,galleryMode==='draw'?'¿Qué pintamos?':'Elige un puzle',home);
    if(showGallery)return showGallery(galleryMode);
    drawings.catalog.forEach(item=>{
      const [id,name,theme]=item;
      const card=button('picture '+theme,name);
      card.dataset.shape=id;
      const preview=surface(400,300);
      drawings.render(preview,id,'color');
      const text=document.createElement('span');
      text.textContent=name;
      card.append(preview,text);
      card.onclick=()=>{
        subject=item;
        if(galleryMode==='draw') openDrawing();
        else startPuzzle(false);
      };
      byId('gallery').appendChild(card);
    });
    showGallery=window.cardPager(byId('gallery'),9);
    showGallery(galleryMode);
  }
  document.querySelectorAll('.game').forEach(b=>{
    const game=b.dataset.game;
    if(game==='feed'||game==='music'){
      const label=b.textContent;
      b.insertAdjacentHTML('afterbegin',window.playroom.icon(game));
      b.onclick=()=>{show(byId(game+'Screen'),label,home);window.playroom.start(game);};
      return;
    }
    if(game==='wash'){
      drawings.render(b.querySelector('canvas'),'fire');
      b.onclick=()=>{show(byId('washScreen'),'Lavadero',home); window.wash.start();};
      return;
    }
    b.insertAdjacentHTML('afterbegin',art.tile(game));
    b.onclick=()=>{
      if(game==='draw'||game==='puzzle'){
        galleryMode=game;
        choose();
      }else startActivity(game);
    };
  });

  // Match shapes or symbols. After two runs of five, mix both colour and shape.
  const activities={
    forms:{title:'Formas',prompt:'¿Cuál es igual?'},
    vowels:{title:'Vocales',symbols:'AEIOU',prompt:'Busca la misma vocal',label:'Letra '},
    alphabet:{title:'Abecedario',symbols:'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ',prompt:'Busca la misma letra',label:'Letra '},
    numbers:{title:'Números',symbols:'0123456789',prompt:'Busca el mismo número',label:'Número '}
  };
  const target=byId('matchTarget'), options=byId('matchOptions'), msg=byId('matchMessage');
  let activity, streak, level, locked, last;
  function startActivity(name) {
    activity=activities[name];
    streak=level=0;
    last='';
    match.dataset.activity=name;
    show(match,activity.title,home);
    round();
  }
  function formChoices() {
    const shapes=art.forms.map((_,i)=>i), colors=palette.map((_,i)=>i);
    let f,c;
    do { f=sample(shapes); c=sample(colors); } while (last===f+'-'+c);
    last=f+'-'+c;
    const fs=shuffled(shapes.filter(i=>i!==f)), cs=shuffled(colors.filter(i=>i!==c));
    const wrong=[
      [[fs[0],c],[fs[1],c],[fs[2],c]],
      [[f,cs[0]],[f,cs[1]],[f,cs[2]]],
      [[f,cs[0]],[fs[0],c],[fs[1],cs[1]]]
    ];
    return [[f,c]].concat(wrong[level]).map(([i,k])=>({
      html:art.form(i,palette[k][1]), label:art.forms[i][0]+', '+palette[k][0]
    }));
  }
  function symbolChoices() {
    const symbols=activity.symbols.split('');
    last=sample(symbols.filter(item=>item!==last));
    return [last].concat(shuffled(symbols.filter(s=>s!==last)).slice(0,3)).map(s=>({
      html:'<span class="match-letter">'+s+'</span>',label:activity.label+s
    }));
  }
  function round() {
    locked=false;
    const choices=activity.symbols ? symbolChoices() : formChoices();
    const correct=choices[0];
    target.innerHTML=correct.html;
    target.setAttribute('aria-label',correct.label);
    options.textContent='';
    msg.textContent=activity.prompt;
    shuffled(choices).forEach(item=>{
      const b=button('match-option',item.label);
      b.innerHTML=item.html;
      b.onclick=()=>{
        if(locked) return;
        if(item!==correct){
          streak=0; msg.textContent='¡Prueba otra vez!';
          retry(b); return;
        }
        locked=true;
        b.classList.add('good');
        msg.textContent='¡Muy bien!';
        sounds.correct();
        if(++streak===5){ level=Math.min(level+1,2); streak=0; }
        timer=setTimeout(round,950);
      };
      options.appendChild(b);
    });
  }
  function retry(b) {
    sounds.wrongAnswer();
    b.classList.remove('retry');
    void b.offsetWidth;
    b.classList.add('retry');
  }

  // The drawing is rebuilt from the tinted paper, a history of strokes and one overlay.
  // Only the brush's dirty rectangle needs to be composited on each pointer event.
  const canvas=byId('canvas'), ctx=canvas.getContext('2d');
  const w=canvas.width, h=canvas.height, brush=63;
  const paintLayer=surface(w,h), paintCtx=paintLayer.getContext('2d'), overlay=surface(w,h);
  const undo=byId('undo'), reset=byId('reset');
  let color=palette[0][1], coverage, history=[], pointer=null, previous=null;
  palette.forEach(([name,hex],i)=>{
    const swatch=button('color',name);
    swatch.dataset.color=hex;
    swatch.style.setProperty('--paint',hex);
    swatch.innerHTML=art.icon('check');
    swatch.onclick=()=>{
      color=hex;
      document.querySelectorAll('.color').forEach(el=>{
        const isCurrent=el===swatch;
        el.classList.toggle('selected',isCurrent);
        el.setAttribute('aria-pressed',String(isCurrent));
      });
    };
    byId('palette').appendChild(swatch);
    if(i===0) swatch.onclick();
  });
  function paintView() {
    painting.hidden=false; puzzle.hidden=true;
    show(studio,subject[1],choose,'Dibujos');
  }
  function openDrawing() {
    paintView();
    history=[];
    // A small hit map avoids GPU readbacks during drawing, including on older iPads.
    const mask=surface(400,300);
    drawings.render(mask,subject[0],'mask');
    coverage=mask.getContext('2d').getImageData(0,0,400,300).data;
    drawings.render(overlay,subject[0],'overlay');
    repaint();
  }
  function composite(x=0,y=0,width=w,height=h) {
    ctx.drawImage(paintLayer,x,y,width,height,x,y,width,height);
    ctx.drawImage(overlay,x,y,width,height,x,y,width,height);
  }
  function mark(stroke,current,prior) {
    paintCtx.strokeStyle=paintCtx.fillStyle=stroke.color;
    paintCtx.lineWidth=brush*2;
    paintCtx.lineCap='round';
    paintCtx.globalAlpha=.76;
    paintCtx.beginPath();
    if(prior) {
      paintCtx.moveTo(prior.x,prior.y);
      paintCtx.lineTo(current.x,current.y);
      paintCtx.stroke();
    }else{
      paintCtx.arc(current.x,current.y,brush,0,Math.PI*2);
      paintCtx.fill();
    }
    paintCtx.globalAlpha=1;
  }
  function repaint() {
    drawings.render(paintLayer,subject[0],'paper');
    let empty=true;
    const begin=history.lastIndexOf(null)+1;
    for(let i=begin;i<history.length;i++){
      const stroke=history[i];
      stroke.points.forEach((point,j)=>{
        if(point) mark(stroke,point,stroke.points[j-1]);
      });
      empty=false;
    }
    composite();
    undo.disabled=!history.length;
    reset.disabled=empty;
  }
  undo.onclick=()=>{stopDrawing(); history.pop(); repaint();};
  reset.onclick=()=>{stopDrawing(); history.push(null); repaint();};

  function point(e) {
    const r=canvas.getBoundingClientRect();
    const x=(e.clientX-r.left)*w/r.width, y=(e.clientY-r.top)*h/r.height;
    if(x<0 || y<0 || x>=w || y>=h || !coverage[4*(Math.floor(y/3)*400+Math.floor(x/3))+3]) return null;
    return {x:Math.round(x),y:Math.round(y),time:e.timeStamp};
  }
  function dab(p) {
    const stroke=history[history.length-1];
    if(!p) {
      if(previous) { stroke.points.push(null); sounds.stopScrape(); }
      previous=null;
      return;
    }
    const start=previous||p;
    const dx=Math.abs(p.x-start.x),dy=Math.abs(p.y-start.y);
    if(previous && dx+dy<2) return;
    if(!previous) sounds.startScrape();
    else sounds.moveScrape(Math.hypot(dx,dy)/Math.max(4,p.time-previous.time));
    mark(stroke,p,previous);
    stroke.points.push(p);
    const r=brush+2;
    composite(Math.min(p.x,start.x)-r,Math.min(p.y,start.y)-r,dx+r*2,dy+r*2);
    previous=p;
  }
  canvas.addEventListener('pointerdown',e=>{
    if(pointer!==null || !e.isPrimary || e.button!==0) return;
    const p=point(e);
    if(!p) { sounds.backgroundError(); return; }
    pointer=e.pointerId;
    canvas.setPointerCapture(pointer);
    history.push({color,points:[]});
    undo.disabled=reset.disabled=false;
    dab(p);
  });
  canvas.addEventListener('pointermove',e=>{ if(pointer===e.pointerId) dab(point(e)); });
  function stopDrawing() {
    if(pointer!==null) sounds.stopScrape();
    pointer=previous=null;
  }
  ['pointercancel','pointerup','lostpointercapture'].forEach(name=>
    canvas.addEventListener(name,e=>{if(pointer===e.pointerId) stopDrawing();}));
  byId('done').onclick=()=>startPuzzle(true);

  // A puzzle can start with the actual painting, or with a coloured illustration.
  const board=byId('board'),tray=byId('tray'),message=byId('message'),next=byId('celebrate');
  let selected=null, drag=null, placed=0, puzzleSource=null, motion=null;
  function stopPuzzleMotion(){
    sounds.stopPuzzle();
    if(motion){motion.stop();motion=null;}
  }
  function startPuzzle(useDrawing) {
    fromPaper=useDrawing;
    show(studio,subject[1],useDrawing ? paintView : choose,useDrawing ? 'Volver a pintar' : 'Puzles');
    painting.hidden=true; puzzle.hidden=false;
    sounds.preparePuzzle(subject[0]);
    puzzle.classList.remove('solved');
    board.textContent=tray.textContent='';
    selected=null; placed=0;
    message.textContent='Coloca cada pieza en su sitio';
    next.hidden=true;
    const source=surface(w,h);
    if(useDrawing) source.getContext('2d').drawImage(canvas,0,0);
    else {
      drawings.render(source,subject[0],'color');
      const c=source.getContext('2d');
      c.globalCompositeOperation='destination-over';
      c.fillStyle='white'; c.fillRect(0,0,w,h);
    }
    puzzleSource=source;
    const preview=surface(400,300);
    preview.getContext('2d').drawImage(source,0,0,400,300);
    board.appendChild(preview);
    ['Arriba a la izquierda','Arriba a la derecha','Abajo a la izquierda','Abajo a la derecha'].forEach((label,i)=>{
      const slot=button('target',label);
      slot.dataset.index=i;
      slot.onclick=()=>{
        if(selected) place(selected,slot);
        else sounds.backgroundError();
      };
      board.appendChild(slot);
    });
    const order=shuffled([0,1,2,3]);
    if(order.every((index,i)=>index===i)) order.reverse();
    order.forEach((index,pos)=>{
      const piece=button('puzzle-piece','Pieza '+(pos+1));
      piece.dataset.index=index;
      piece.setAttribute('aria-pressed','false');
      // Keep other pieces stationary while one leaves the tray.
      piece.style.gridArea=(1+Math.floor(pos/2))+' / '+(1+pos%2);
      const image=surface(w/2,h/2);
      image.getContext('2d').drawImage(source,(index%2)*w/2,Math.floor(index/2)*h/2,w/2,h/2,0,0,w/2,h/2);
      piece.appendChild(image);
      piece.onclick=()=>{ if(!drag) selectPiece(piece); };
      piece.addEventListener('pointerdown',e=>{
        if(!e.isPrimary || e.button!==0 || drag) return;
        selectPiece(piece);
        drag={id:e.pointerId,x:e.clientX,y:e.clientY,piece,moved:false};
        piece.setPointerCapture(e.pointerId);
      });
      piece.addEventListener('pointermove',e=>{
        if(!drag || drag.id!==e.pointerId) return;
        const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
        if(!drag.moved && Math.abs(dx)+Math.abs(dy)<8) return;
        drag.moved=true;
        piece.classList.add('dragging');
        piece.style.transform='translate('+dx+'px,'+dy+'px)';
      });
      piece.addEventListener('pointerup',e=>{
        if(!drag || drag.id!==e.pointerId) return;
        const moved=drag.moved;
        cancelDrag();
        if(!moved) return;
        const slot=Array.from(board.querySelectorAll('.target')).find(b=>{
          const r=b.getBoundingClientRect();
          return r.left<=e.clientX && e.clientX<=r.right && r.top<=e.clientY && e.clientY<=r.bottom;
        });
        if(slot) place(piece,slot);
        else sounds.backgroundError();
      });
      ['pointercancel','lostpointercapture'].forEach(name=>
        piece.addEventListener(name,e=>{if(drag && e.pointerId===drag.id) cancelDrag();}));
      tray.appendChild(piece);
    });
  }
  function selectPiece(piece) {
    if(selected===piece || !tray.contains(piece)) return;
    if(selected) selected.setAttribute('aria-pressed','false');
    selected=piece;
    piece.setAttribute('aria-pressed','true');
    message.textContent='¿Dónde va esta pieza?';
    sounds.pickup();
  }
  function cancelDrag() {
    if(!drag) return;
    drag.piece.style.transform='';
    drag.piece.classList.remove('dragging');
    drag=null;
  }
  function place(piece,slot) {
    if(slot.disabled || piece.dataset.index!==slot.dataset.index){
      retry(piece);
      message.textContent='¡Prueba otro sitio!';
      return;
    }
    slot.appendChild(piece.firstChild);
    slot.disabled=true;
    piece.remove();
    selected=null;
    sounds.snap();
    if(++placed<4){
      message.textContent='¡Bien! Sigue así';
      return;
    }
    sounds.puzzleSound(subject[0]);
    message.textContent='¡Lo has conseguido!';
    puzzle.classList.add('solved');
    // Replace the four tiles with one seamless, replayable picture.
    const replay=button('puzzle-replay','Volver a animar '+subject[1]);
    const image=surface(480,360);
    replay.appendChild(image);
    const reduced=window.puzzleMotion.reduced();
    if(!reduced){
      const icon=document.createElement('span');
      icon.className='puzzle-replay-icon';icon.setAttribute('aria-hidden','true');
      icon.innerHTML=art.icon('reset');
      replay.appendChild(icon);
    }else{
      replay.disabled=true;
      replay.setAttribute('aria-label',subject[1]);
    }
    board.textContent='';
    board.appendChild(replay);
    motion=window.puzzleMotion.create(image,subject[0],puzzleSource,fromPaper);
    replay.onclick=()=>{if(motion){sounds.puzzleSound(subject[0],true);motion.play();}};
    motion.play();
    next.hidden=false;
    next.innerHTML=art.icon(fromPaper?'back':'next')+(fromPaper?'Seguir pintando':'Otro puzle');
  }
  next.onclick=()=>fromPaper ? paintView() : choose();

  // Shared navigation and iOS gesture guards.
  ['contextmenu','selectstart','dragstart'].forEach(type=>
    document.addEventListener(type,e=>e.preventDefault(),true));
  document.addEventListener('click',e=>{
    if(e.target.closest('.round,.game,.picture,.color,#done,#celebrate') && !e.target.closest('#soundToggle')){
      sounds.tap();
    }else if(!e.target.closest('button,canvas') &&
      (match.classList.contains('active') || studio.classList.contains('active'))){
      sounds.backgroundError();
    }
  },true);
  function interrupt() { stopDrawing(); cancelDrag(); sounds.stopPuzzle(); if(motion)motion.stop(); }
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) interrupt(); });
  window.addEventListener('pagehide',interrupt);
  window.addEventListener('blur',interrupt);
  if(!CSS.supports('height','100dvh')) {
    const viewport=()=>document.documentElement.style.setProperty('--screen',window.innerHeight+'px');
    window.addEventListener('resize',viewport);
    viewport();
  }
  home();
  if('serviceWorker' in navigator){
    window.addEventListener('load',()=>{
      navigator.serviceWorker.register('/sw.js').catch(error=>console.warn('Pequejuegos sin conexión',error));
    });
  }
})();

