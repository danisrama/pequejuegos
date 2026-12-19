// Keep the original cards and their handlers. Only the current page occupies grid cells.
window.cardPager=function(grid,size){
  const host=grid.parentElement;
  const cards=Array.from(grid.children);
  const count=Math.ceil(cards.length/size);
  const pages=new Map();
  let section;
  const status=document.createElement('span');
  status.className='pageCount';
  status.setAttribute('role','status');
  function show(key){
    section=key;
    const page=pages.get(key)||0;
    cards.forEach((card,i)=>{card.hidden=Math.floor(i/size)!==page;});
    status.textContent=(page+1)+' / '+count;
    status.setAttribute('aria-label','Página '+(page+1)+' de '+count);
  }
  function arrow(delta){
    const b=document.createElement('button');
    b.type='button';
    b.className='pageArrow '+(delta<0?'prevPage':'nextPage');
    b.setAttribute('aria-label',delta<0?'Página anterior':'Página siguiente');
    b.setAttribute('aria-controls',grid.id);
    b.innerHTML=window.art.icon(delta<0?'back':'next');
    b.onclick=()=>{
      pages.set(section,((pages.get(section)||0)+delta+count)%count);
      show(section);
      window.pequejuegosSounds.tap();
    };
    return b;
  }
  host.insertBefore(arrow(-1),grid);
  host.append(status,arrow(1));
  return show;
};
