/* A short, replayable celebration for each original puzzle illustration.
   Keep the static source (including the child's painting) intact. */
(function(){
  'use strict';
  const tau=Math.PI*2, duration=2800, W=480, H=360;
  const drivers=['car','bus','garbage','fire','police','ambulance','patrol','tractor','roller','locomotive'];
  const flyers=['plane','helicopter','ptero'];
  const machines=['excavator','crane','dump'];
  const jumpers=['animal-conejo','animal-rana','animal-canguro','animal-ardilla','animal-raton'];
  const slow=['animal-tortuga','animal-vaca','animal-oveja','animal-caballo','bronto'];
  const wind=['flower','tree'];
  const hasParts=['cat','dog','fish','robot','sun','cloud','helicopter','ptero','dump','crane','excavator'].concat(drivers);
  const reduce=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp=x=>Math.max(0,Math.min(1,x));

  function transform(id,m) {
    const {progress:p,strength:g,time:t}=m;
    const wave=f=>Math.sin(tau*f*t);
    let x=0,y=0,angle=0,scale=1,squash=1;
    if(drivers.includes(id)){
      x=40*wave(.5)*g; y=-4*Math.abs(wave(3))*g; scale=1-.12*g;
    }else if(flyers.includes(id)){
      x=60*Math.sin(tau*p)*g; y=-44*Math.sin(Math.PI*p)*g;
      angle=.11*wave(.5)*g; scale=1-.15*g;
    }else if(id==='boat'||id==='fish'){
      x=38*wave(.58)*g; y=12*wave(1.05)*g; angle=.09*wave(.85)*g; scale=1-.1*g;
    }else if(machines.includes(id)){
      scale=1-.16*g;
      angle=.04*wave(.85)*g; y=-8*Math.abs(wave(1))*g;
    }else if(jumpers.includes(id)){
      const hop=Math.abs(wave(1.25)); y=-52*hop*g;
      squash=1+.1*(hop-.45)*g; scale=1-.13*g;
    }else if(slow.includes(id)){
      x=22*wave(.7)*g; y=-8*Math.abs(wave(1.4))*g; angle=.035*wave(1)*g; scale=1-.06*g;
    }else if(id==='animal-pinguino'){
      x=23*wave(1)*g; angle=.13*wave(1)*g; scale=1-.08*g;
    }else if(wind.includes(id)){
      angle=.095*wave(.85)*g; scale=1-.09*g;
    }else if(id==='sun'){
      scale=1+.025*wave(.9)*g-.05*g;
    }else if(id==='cloud'){
      x=35*wave(.55)*g; scale=1-.1*g;
    }else if(id==='mountain'||id==='house'){
      scale=1-.06*g+.025*wave(1.2)*g; y=-5*Math.abs(wave(1.2))*g;
    }else {
      y=-18*Math.abs(wave(1.4))*g; angle=.065*wave(1.4)*g; scale=1-.06*g;
      if(id==='cat'||id==='dog')y=-24*Math.abs(wave(1.4))*g;
    }
    return {x:x*W/800,y:y*H/600,angle,scale,squash};
  }
  function effects(c,id,m){
    const {time:t,strength:g}=m;
    if(!g)return;
    const puff=(x,y,r,a)=>{
      c.globalAlpha=a*g; c.fillStyle='#b9ccdc'; c.beginPath(); c.arc(x,y,r,0,tau); c.fill();
    };
    c.save();
    if(id==='locomotive'||id==='boat'){
      const x=id==='boat'?337:575, y=id==='boat'?57:101;
      for(let i=0;i<4;i++){
        const f=(t*1.35+i/4)%1;
        puff(x-f*103,y-f*89,12+f*20,(1-f)*.72);
      }
    }
    if(id==='boat'){
      c.globalAlpha=.7*g; c.strokeStyle='#6fc9f7'; c.lineCap='round'; c.lineWidth=7;
      for(let j=0;j<2;j++){
        c.beginPath();
        for(let x=45;x<=755;x+=5){
          const y=540+j*23+8*Math.sin(x/35-t*8+j);
          if(x===45)c.moveTo(x,y); else c.lineTo(x,y);
        }
        c.stroke();
      }
    }
    if(drivers.includes(id)){
      for(let i=0;i<3;i++){
        const f=(t*1.8+i/3)%1;
        puff(110-f*75,500-f*15,8+f*11,.38*(1-f));
      }
    }
    if(['fire','police','ambulance','patrol'].includes(id)){
      const lights={fire:[570,151],police:[374,80],ambulance:[521,124],patrol:[398,48]};
      const [x,y]=lights[id];
      c.globalAlpha=g*(.25+.35*(.5+.5*Math.sin(tau*2.6*t)));
      c.strokeStyle='#5bbafb'; c.lineWidth=8; c.lineCap='round';
      c.beginPath(); c.moveTo(x-54,y-17); c.lineTo(x-76,y-28);
      c.moveTo(x+54,y-17); c.lineTo(x+76,y-28); c.stroke();
    }
    c.restore();
  }

  window.puzzleMotion={
    create(canvas,id,source,painted){
      canvas.width=W;canvas.height=H;
      const c=canvas.getContext('2d');
      const moving=document.createElement('canvas');
      moving.width=W;moving.height=H;
      const articulated=!painted&&(hasParts.includes(id)||id.indexOf('animal-')===0);
      let raf=0,started=null,last=-Infinity;
      function still(){
        c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
        c.fillStyle='white';c.fillRect(0,0,W,H);c.drawImage(source,0,0,W,H);
      }
      function draw(ms){
        const p=clamp(ms/duration);
        const m={progress:p,time:ms/1000,strength:Math.min(clamp(p*6),clamp((1-p)*6))};
        const tr=transform(id,m);
        if(articulated)window.drawings.render(moving,id,'color',m);
        c.setTransform(1,0,0,1,0,0);
        c.fillStyle='white';c.fillRect(0,0,W,H);
        c.save();c.translate(W/2+tr.x,H/2+tr.y);
        c.rotate(tr.angle);c.scale(tr.scale,tr.scale*tr.squash);
        c.translate(-W/2,-H/2);
        // Keep a painted puzzle's original pixels; only the whole illustration moves.
        c.drawImage(articulated?moving:source,0,0,W,H);
        c.save();c.scale(W/800,H/600);effects(c,id,m);c.restore();
        c.restore();
      }
      function frame(now){
        if(started===null)started=now;
        const elapsed=now-started;
        if(elapsed>=duration){raf=0;still();return;}
        // Limit canvas work on old iPads while keeping the motion smooth.
        if(now-last>=1000/24){draw(elapsed);last=now;}
        raf=requestAnimationFrame(frame);
      }
      function stop(){
        if(raf)cancelAnimationFrame(raf);
        raf=0;still();
      }
      function play(){
        stop();
        if(reduce())return;
        started=null;last=-Infinity;
        raf=requestAnimationFrame(frame);
      }
      still();
      return {play,stop};
    },
    reduced:reduce
  };
})();
