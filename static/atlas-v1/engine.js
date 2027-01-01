// Pure tile rules for the preview. The real game's state and save functions stay outside this page.
(function(root){
  'use strict';
  const blocked = new Set([3,4,11,16,19,22,31,32,33,34,35,36,38]);
  const exits = new Set([5,10,23,26]);
  const order = ['garden','pond','desert','polar','sea','deepsea','jungle','forest'];
  const tile = (r,x,y)=>parseInt(r.tiles[y]?.[x]||'?',36);
  const free = (id,t,swim)=>Number.isFinite(t)&&!blocked.has(t)&&(t!==6||(swim&&id!=='deepsea'));
  function gate(id,t){
    if(t===23) return ['underground',7,8];
    if(t===26) return ['garden',7,8];
    if(t===5&&id==='garden') return ['lab'];
    const i=order.indexOf(id);
    if(t===5) return [order[i-1],7,i===1?18:12];
    if(t===10) return [order[(i+1)%order.length],7,1];
    return null;
  }
  // A portal can end a walk. It can never be a shortcut through an obstacle.
  function paths(r,start,swim){
    const prev=new Map(), queue=[];
    function add(x,y,from){
      const k=x+','+y,t=tile(r,x,y);
      if(prev.has(k)||!free(r.id,t,swim)) return;
      prev.set(k,from);
      if(!exits.has(t)) queue.push([x,y]);
    }
    add(...start,null);
    for(let i=0;i<queue.length;i++){
      const p=queue[i], [x,y]=p;
      add(x+1,y,p);add(x,y+1,p);add(x-1,y,p);add(x,y-1,p);
    }
    return {prev,route(x,y){
      if(!prev.has(x+','+y))return null;
      const list=[];
      for(let p=[x,y];prev.get(p.join(','));p=prev.get(p.join(','))) list.push(p);
      return list.reverse();
    }};
  }
  function box(a,W,H){
    const [l,t,w,h]=a.visibleRectPx, [u,v]=a.anchor, [px,py]=a.pin||[.5,1];
    const k=Math.min(W*a.maxVisibleWidth/w,H*a.maxVisibleHeight/h);
    return {x:W*u-(a.flipX?1-px:px)*w*k,y:H*v-py*h*k,w:w*k,h:h*k,l,t,k};
  }
  const api={tile,free,gate,paths,box,exits};
  if(typeof module!=='undefined')module.exports=api;else root.Atlas=api;
})(globalThis);
