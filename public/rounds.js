/* Pure round generation. Each menu entry owns its bag and progress. */
(function(root){
  'use strict';
  const alphabet='ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
  const modes={
    vowels:['Vocales','Busca la misma vocal','AEIOU'],
    alphabet:['Abecedario','Busca la misma letra',alphabet],
    numbers:['Números','Busca el mismo número','0123456789'],
    forms:['Formas','¿Cuál es igual?','012345']
  };
  const words='avión barco coche dinosaurio elefante flor gato helicóptero isla jirafa koala locomotora mono nube ñu oveja pez queso rana sol tractor uvas vaca wok xilófono yoyó zanahoria'.split(' ');
  const drawings='plane boat car trex animal-elefante flower cat helicopter island animal-jirafa koala locomotive animal-mono cloud gnu animal-oveja fish cheese animal-rana sun tractor grapes animal-vaca wok xylo yoyo carrot'.split(' ');
  function game(mode,random=Math.random){
    let level=0,bag=[],colors=[],last='',positions=[],block=[];
    function shuffle(list){
      const a=Array.from(list);
      for(let i=a.length-1;i>0;i--){
        const j=Math.floor(random()*(i+1));
        [a[i],a[j]]=[a[j],a[i]];
      }
      return a;
    }
    function next(){
      const pool=mode==='numbers'?['123','12345',modes.numbers[2]][level]:modes[mode][2];
      if(!bag.length){
        bag=shuffle(pool);
        if(bag[0]===last)bag.push(bag.shift());
      }
      const symbol=last=bag.shift();
      let goal=symbol, wrong=[];
      if(mode==='forms'){
        if(!colors.length)colors=shuffle('01234567');
        const color=colors.shift();
        goal+=color;
        const shapes=shuffle(pool).filter(f=>f!==symbol);
        const tones=shuffle('01234567').filter(c=>c!==color &&
          (level!==1||!['06','15','16'].includes([c,color].sort().join(''))));
        wrong=[[shapes[0]+color],[symbol+tones[0],symbol+tones[1]],
          [symbol+tones[0],shapes[0]+color,shapes[1]+tones[1]]][level];
      }else{
        wrong=shuffle(pool).filter(s=>s!==symbol && (level!==0||
          !['MW','PR','OQ','EF'].includes([s,symbol].sort().join('')))).slice(0,level+1);
      }
      const options=shuffle([goal,...wrong]);
      if(positions.length===2 && positions.every(p=>options[p]===goal)){
        const i=positions[0],j=(i+1)%options.length;
        [options[i],options[j]]=[options[j],options[i]];
      }
      positions=[...positions.slice(-1),options.indexOf(goal)];
      return {mode,goal,options,level};
    }
    function complete(clean){
      block.push(clean);
      if(block.length<5)return;
      const score=block.filter(Boolean).length;
      const updated=Math.max(0,Math.min(2,level+(score>=4?1:score<=1?-1:0)));
      if(level!==updated)bag=[];
      level=updated;block=[];
    }
    return {next,complete};
  }
  root.discoveryData={game,modes,alphabet,words,drawings};
})(typeof window==='undefined'?module.exports:window);
