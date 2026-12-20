(function(){
  'use strict';
  const root=document.getElementById('washScreen'), view=root.querySelector('canvas');
  const c=view.getContext('2d'), sound=window.pequejuegosSounds;
  const modes=root.querySelectorAll('.washModes button:not(#chooseVehicle)');
  const vehicles=['police','ambulance','roller','patrol','tractor','excavator','crane','fire','garbage','dump','bus','car','locomotive'];
  const names=['Mojar','Enjabonar','Cepillar','Aclarar','Secar'];
  const icons=[
    '<path fill="#48bafa" d="M40 7Q-8 66 40 72Q88 66 40 7Z"/><path stroke="white" d="M26 48q0 9 10 11"/>',
    '<circle cx="49" cy="27" r="20" fill="#ffaddd"/><circle cx="27" cy="47" r="21" fill="#a5f4ff"/><circle cx="57" cy="59" r="12" fill="white"/>',
    '<path fill="#fa8156" d="M12 39Q8 25 31 25V15Q40 3 49 15V25Q72 25 68 39Z"/><path fill="#ffce49" d="M12 39H68V65H12Z"/><path d="M26 65V51M40 65V52M54 65V51"/>',
    '<path fill="#72dccf" d="M13 34Q39-7 67 34Z"/><path d="M40 9V16M10 34H70"/><path stroke="#399cea" stroke-dasharray="6 8" d="M25 43L14 72M40 43V72M55 43L66 72"/>',
    '<path fill="#ff807a" d="M23 45L33 71H45L40 42M32 13L62 22V42L32 51A20 20 0 1 1 32 13Z"/><path stroke="#499edd" d="M69 25h6M69 38h6"/>'
  ];
  let auto=false,index=0,step,state,elapsed,frame,last,point,pointer,previous,nextSound;
  let cells,particles=[],surface,pending,remaining,totalSurface;
  const buttons=names.map((name,i)=>{
    const b=document.createElement('button');
    b.setAttribute('aria-label',name);
    b.innerHTML='<svg viewBox="0 0 80 80" stroke="#343957" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">'+icons[i]+'</svg>';
    b.onclick=()=>{if(auto) run(); else sound.pickup();};
    root.querySelector('.washTools').appendChild(b);
    return b;
  });
  function panel(){
    modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(auto))));
    buttons.forEach((b,i)=>{
      b.disabled=i!==step || state!=='ready';
      b.setAttribute('aria-pressed',String(i===step));
    });
  }
  modes.forEach((b,i)=>b.onclick=()=>{
    auto=!!i;
    if(state==='running') state='ready';
    release(); panel(); sound.tap();
  });
  function sheet(){
    const a=document.createElement('canvas');
    a.width=800; a.height=600;
    return a.getContext('2d');
  }
  const clean=sheet(),current=sheet(),target=sheet(),patch=sheet();
  const rand=Math.random;
  function dot(ctx,x,y,r,color,ratio=1){
    ctx.fillStyle=color;
    ctx.beginPath(); ctx.ellipse(x,y,r,r*ratio,0,0,7); ctx.fill();
  }
  function bubble(ctx,x,y,r){
    dot(ctx,x,y,r,'#88d7fada');
    dot(ctx,x,y,r*.89,'#e5faffde');
    dot(ctx,x-r*.28,y-r*.38,r*.22,'white');
  }
  function prepare(){
    drawings.render(clean.canvas,vehicles[index]);
    const data=clean.getImageData(0,0,800,600).data;
    cells=[];
    // Use the visible silhouette, not the rectangular canvas or a sparse grid.
    surface=new Uint8Array(800*600);
    totalSurface=0;
    for(let i=0;i<surface.length;i++){
      if(data[i*4+3]>128){surface[i]=1;totalSurface++;}
    }
    for(let y=5;y<600;y+=10) for(let x=5;x<800;x+=10){
      if(data[(800*y+x)*4+3]>128) cells.push({x,y});
    }
    current.clearRect(0,0,800,600);
    current.drawImage(clean.canvas,0,0);
    current.globalCompositeOperation='source-atop';
    for(let i=0;i<105;i++){
      const {x,y}=cells[Math.floor(rand()*cells.length)];
      const brown=i%2?'#995638e0':'#b27545ef';
      dot(current,x,y,12+rand()*39,brown,.75);
      for(let j=0;j<9;j++) dot(current,x+rand()*120-60,y+rand()*100-50,rand()*8,brown);
    }
    current.globalCompositeOperation='source-over';
    step=0; state='enter'; elapsed=0; particles=[]; phase();
  }
  function phase(){
    pending=surface.slice(); remaining=totalSurface; previous=null;
    target.clearRect(0,0,800,600);
    target.drawImage(step<2?current.canvas:clean.canvas,0,0);
    target.globalCompositeOperation='source-atop';
    if(step===0){
      target.fillStyle='#37284755'; target.fillRect(0,0,800,600);
    }
    if(step===1 || step===2){
      target.fillStyle=step===1?'#aff0ffba':'#eaffff65';
      target.fillRect(0,0,800,600);
      for(let i=0;i<(step===1?850:170);i++) bubble(target,rand()*800,rand()*600,5+rand()*23);
    }
    if(step===3 || step===0){
      for(let i=0;i<235;i++){
        const x=rand()*800,y=rand()*600;
        dot(target,x,y,5,'#2699d9aa',1.55); dot(target,x-1,y-2,2,'white');
      }
    }
    target.globalCompositeOperation='source-over';
    patch.clearRect(0,0,800,600);
    panel();
  }
  // Reveal a continuous capsule and count exactly the same footprint on the silhouette.
  function stroke(p){
    const a=previous||p, dx=p.x-a.x,dy=p.y-a.y;
    previous=p;
    const r=auto?72:102, length2=dx*dx+dy*dy;
    const left=Math.min(p.x,a.x)-r,right=Math.max(p.x,a.x)+r;
    const top=auto?0:Math.min(p.y,a.y)-r,bottom=auto?600:Math.max(p.y,a.y)+r;
    patch.save(); patch.beginPath();
    if(auto) patch.rect(left,0,right-left,600);
    else if(!length2) patch.arc(p.x,p.y,r,0,Math.PI*2);
    else {
      const angle=Math.atan2(dy,dx);
      patch.arc(a.x,a.y,r,angle+Math.PI/2,angle+3*Math.PI/2);
      patch.arc(p.x,p.y,r,angle-Math.PI/2,angle+Math.PI/2);
      patch.closePath();
    }
    patch.clip(); patch.drawImage(target.canvas,0,0); patch.restore();

    // Track individual visible pixels; repeated passes cannot increase coverage.
    // Only inspect pixels inside the stroke bounds to keep touch input responsive.
    const x0=Math.max(0,Math.floor(left)), x1=Math.min(800,Math.ceil(right));
    const y0=Math.max(0,Math.floor(top)), y1=Math.min(600,Math.ceil(bottom));
    for(let y=y0;y<y1;y++) for(let x=x0;x<x1;x++){
      const i=y*800+x;
      if(!pending[i]) continue;
      const px=x+.5-a.x,py=y+.5-a.y;
      const t=Math.max(0,Math.min(1,(px*dx+py*dy)/(length2||1)));
      if(auto?x+.5>=left&&x+.5<=right:(px-dx*t)**2+(py-dy*t)**2<=r*r){
        pending[i]=0;remaining--;
      }
    }
  }
  function release(){pointer=null;point=previous=null;}
  function run(){
    if(state!=='ready') return;
    state='running';elapsed=0;panel();
  }
  function touch(e){
    const b=view.getBoundingClientRect();
    point={x:(e.clientX-b.left)*960/b.width-80,y:(e.clientY-b.top)*620/b.height-15};
    if(step===1) particles=particles.filter(q=>Math.hypot(q.x-point.x,q.y-point.y)>32);
    stroke(point);
  }
  view.onpointerdown=e=>{
    if(state!=='ready'||pointer!=null) return;
    if(auto){run();return;}
    pointer=e.pointerId;view.setPointerCapture(pointer);touch(e);
  };
  view.onpointermove=e=>{if(pointer===e.pointerId) touch(e);};
  view.onlostpointercapture=view.onpointercancel=view.onpointerup=e=>{if(pointer===e.pointerId) release();};
  buttons.forEach(b=>{
    b.style.touchAction="none";
    b.onpointerdown=e=>{
      if(auto || b.disabled || pointer!=null) return;
      pointer=e.pointerId; b.setPointerCapture(pointer);
    };
    b.onpointermove=e=>{
      if(pointer===e.pointerId && e.clientY<=view.getBoundingClientRect().bottom) touch(e);
    };
    b.onlostpointercapture=b.onpointercancel=b.onpointerup=view.onpointerup;
  });
  window.addEventListener('blur',release);
  function complete(){
    release(); current.clearRect(0,0,800,600); current.drawImage(target.canvas,0,0);
    step++; elapsed=0;
    if(step===5){state='shine';sound.finish();sound.wash(5);panel();}
    else {state='ready'; sound.correct();phase();}
  }
  function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function drawGarage(){
    box(0,0,960,620,'#75bcd6');
    for(let i=0;i<12;i++)for(let j=0;j<7;j++)box(i*80,j*72,77,69,j===4?'#52c9bf':'#bdeef4');
    box(0,473,960,147,'#75adca');box(0,490,960,10,'#a8def1');
    box(0,570,960,28,'#416387');
    for(let x=0;x<960;x+=24)box(x,570,6,28,'#91bacb');
    for(const x of [18,870]){
      box(x,0,72,518,'#37537a');box(x+10,0,52,504,'#558bb1');
      for(let y=340;y<500;y+=46)box(x+10,y,52,22,'#ffcb51');
      for(let y=80;y<300;y+=70)dot(c,x+36,y,19,'#344363');
    }
    box(0,0,960,55,'#37537a');
    for(let i=0;i<5;i++)box(100+i*156,15,133,22,i<step?'#61eabb':i===step?'#ffe375':'#84adc9');
    dot(c,906,state==='shine'||state==='exit'?220:80,15,state==='shine'||state==='exit'?'#65ffa1':'#ff7162');
    dot(c,465,527,370,'#38629866',.09);
    if(step>0)dot(c,520,543,310,'#b3f4ff99',.05);
  }
  function star(x,y,r){
    c.fillStyle='white';c.beginPath();
    for(let i=0;i<8;i++){
      const s=i%2?r*.27:r;
      c.lineTo(x+s*Math.cos(i*Math.PI/4),y+s*Math.sin(i*Math.PI/4));
    }
    c.closePath();c.fill();
  }
  function effect(p,now){
    const x=p.x,y=p.y;
    if(auto){
      box(x-36,20,72,step===2?500:60,'#37456c');
      if(step===2){
        for(let i=0;i<22;i++)box(x-60+8*Math.sin(i+now/60),72+i*20,120,21,i%2?'#ff8b79':'#ffcf51');
      }else{
        box(x-69,50,138,34,'#ff964a');
        for(let i=-2;i<=2;i++)box(x+i*26,84,5,440,step===1?'#ffffff99':'#8adbff99');
      }
    }else if(step===2){
      for(let i=-4;i<=4;i++)box(x+i*16,y+Math.sin(now/45)*9,13,39,'#ffca4c');
      box(x-72,y-24,148,34,'#ed684c');
    }else if(step===4)star(x,y,31);
    for(let i=0;i<4;i++)particles.push({x:x+rand()*110-55,y:auto?rand()*470+60:y+rand()*48-24,
      vx:rand()*6-3,vy:step===1||step===2?-2:4,life:38,type:step});
  }
  function draw(now){
    const dt=Math.min(50,now-last); last=now;elapsed+=dt;
    if(state==='enter'&&elapsed>=850){state='ready';panel();}
    if(state==='shine'&&elapsed>=1400){state='exit';elapsed=0;}
    if(state==='exit'&&elapsed>=900){index=(index+1)%vehicles.length;prepare();}
    if(state==='running'){
      point={x:800*elapsed/2300,y:280};stroke(point);
      if(elapsed>=2300)complete();
    }else if(state==='ready'&&remaining===0)complete();
    drawGarage();
    if((state==="enter" || state==="exit") && now>nextSound){sound.wash(6);nextSound=now+205;}
    c.save();
    c.translate(80+(state==='enter'?-900*(1-elapsed/850)**2:state==='exit'?920*(elapsed/900)**2:0),15);
    c.drawImage(current.canvas,0,0);
    if(step<5)c.drawImage(patch.canvas,0,0);
    if(point){
      effect(point,now);
      if(now>nextSound){sound.wash(step);nextSound=now+205;}
    }
    particles=particles.filter(q=>{
      q.x+=q.vx*dt/17;q.y+=q.vy*dt/17;q.life-=dt/17;
      if(q.life<=0)return false;
      if(q.type===1||q.type===2)bubble(c,q.x,q.y,q.life*.45);
      else dot(c,q.x,q.y,q.life*.13,q.type===4?'white':'#57ceff',2);
      return true;
    });
    if(state==='shine'){
      for(let i=0;i<8;i++) star(110+i*79,180+i*127%250,24+16*Math.sin(now/110+i));
      dot(c,710,386,36,'#fff9a4aa');
    }
    c.restore();frame=requestAnimationFrame(draw);
  }
  const choose=root.querySelector('#chooseVehicle'), garage=root.querySelector('#garage');
  function setPicker(open){
    garage.hidden=!open;
    view.hidden=open;
    root.querySelector('.washTools').hidden=open;
    modes.forEach(b=>b.hidden=open);
    choose.textContent=open?'↩ Volver':'🚙 Elegir';
    choose.setAttribute('aria-expanded',String(open));
  }
  function resume(){
    setPicker(false);
    last=performance.now();
    frame=requestAnimationFrame(draw);
  }
  const vehicleGrid=root.querySelector('#vehicles');
  let showVehicles;
  function buildGarage(){
    vehicles.forEach((id,i)=>{
      const [,label,theme]=drawings.catalog.find(item=>item[0]===id);
      const card=document.createElement('button');
      card.className='picture '+theme;
      card.setAttribute('aria-label',label);
      const preview=document.createElement('canvas');
      preview.width=320;preview.height=240;
      drawings.render(preview,id,'color');
      const caption=document.createElement('span');
      caption.textContent=label;
      card.append(preview,caption);
      card.onclick=()=>{
        if(garage.hidden)return;
        index=i;
        prepare();
        nextSound=0;
        sound.pickup();
        resume();
      };
      vehicleGrid.appendChild(card);
    });
  }
  choose.onclick=()=>{
    sound.tap();
    if(!garage.hidden){resume();return;}
    if(!showVehicles){
      buildGarage();
      showVehicles=window.cardPager(vehicleGrid,6);
    }
    showVehicles('wash');
    cancelAnimationFrame(frame);
    release();
    Array.from(vehicleGrid.children).forEach((b,i)=>b.setAttribute('aria-current',String(i===index)));
    setPicker(true);
  };
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!garage.hidden)resume();
  });
  window.wash={
    start(){prepare();last=performance.now();nextSound=0;frame=requestAnimationFrame(draw);},
    stop(){cancelAnimationFrame(frame);release();setPicker(false);}
  };
})();
