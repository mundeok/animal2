(async function(){
  'use strict';
  const $=id=>document.getElementById(id),press=(el,b)=>el.setAttribute('aria-pressed',String(b));
  const cache=new Map();
  function load(src){
    if(cache.has(src))return cache.get(src);
    const img=new Image(),done=new Promise((resolve,reject)=>{
      img.onload=()=>resolve(img);img.onerror=()=>{cache.delete(src);reject(new Error(src))};
    });
    cache.set(src,done);img.src=src;
    if(cache.size>14)cache.delete(cache.keys().next().value);
    return done;
  }
  const art=atlasArt(Atlas,(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}),load);
  const resp=await fetch('static/atlas-v1/layout.json');
  if(!resp.ok)throw Error('layout');
  const regions=await resp.json(),byId=id=>regions.find(r=>r.id===id);
  const friend=a=>['rival','pilot'].includes(a.type);
  const panels=[0,1].map(i=>{
    const el=$('panel').content.firstElementChild.cloneNode(true),q=s=>el.querySelector(s);
    $('pages').append(el);
    const zone=q('.zone'),who=q('.who');
    for(const r of regions)zone.add(new Option(r.name,r.id));
    zone.onchange=()=>choose(i,byId(zone.value));
    who.onchange=()=>pick(i,+who.value);
    q('.prev').onclick=()=>pick(i,+who.value-1);
    q('.next').onclick=()=>pick(i,+who.value+1);
    return {el,zone,who,bar:q('.switch'),cv:q('canvas'),caption:q('.caption'),busy:q('.busy')};
  });
  const areaButtons=regions.map(r=>{
    const b=document.createElement('button'),img=new Image();
    img.src=r.map;img.alt='';img.loading='lazy';b.append(img,r.name);b.onclick=()=>choose(0,r);
    $('areas').append(b);return b;
  });
  let mode,girl,night,swim,mask,version=0,walking=null,motion=0,notice=0;
  function announce(s){
    clearTimeout(notice);$('message').textContent=s;
    notice=setTimeout(()=>$('message').textContent='',3000);
  }
  function save(){
    const u=new URL(location.href),p=new URLSearchParams();
    p.set('mode',mode);
    for(const [i,v] of panels.entries()){
      if(i&&mode!=='pair')continue;
      p.set(i?'b':'a',v.r.id);p.set(i?'j':'i',v.n);
    }
    if(girl)p.set('girl',1);
    if(night)p.set('night',1);
    if(mode==='walk'){
      if(swim)p.set('swim',1);
      if(mask)p.set('mask',1);
      p.set('xy',panels[0].pos.join('-'));
    }
    u.hash=p.toString();history.replaceState(null,'',u.href);$('share').hidden=true;
  }
  function reset(p){p.pos=p.r.spawn.slice();p.dir=0}
  function read(){
    const q=new URLSearchParams(location.hash.slice(1));
    mode=['walk','pair'].includes(q.get('mode'))?q.get('mode'):'meet';
    girl=q.has('girl');night=q.has('night');swim=q.has('swim');mask=q.has('mask');
    panels.forEach((p,i)=>{
      p.r=byId(q.get(i?'b':'a'))||byId(i?'jungle':'pond');
      const n=Number(q.get(i?'j':'i'));p.n=Number.isInteger(n)&&p.r.actors[n]?n:0;
      reset(p);
    });
    const pos=(q.get('xy')||'').split('-').map(Number),p=panels[0];
    if(pos.length===2&&Atlas.paths(p.r,p.pos,swim).prev.has(pos.join(','))&&!Atlas.gate(p.r.id,Atlas.tile(p.r,...pos)))p.pos=pos;
    render();
  }
  function choose(i,r,arrival){
    const p=panels[i],a=p.r.actors[p.n];
    p.n=friend(a)?Math.max(0,r.actors.findIndex(b=>b.name===a.name)):0;
    p.r=r;reset(p);
    if(arrival)p.pos=arrival;
    render();
  }
  function pick(i,n){
    const p=panels[i],len=p.r.actors.length;p.n=(n+len)%len;render();
  }
  function hint(s){$('hint').textContent=s}
  function drawWalk(pos,frame,route=[]){
    const p=panels[0];
    art.walkFrame(p.cv.getContext('2d'),p.r,walking,{pos,dir:p.dir,frame,girl,swim,mask,route});
  }
  function walkTo(x,y){
    const p=panels[0],r=p.r;
    if(!walking||mode!=='walk')return;
    const route=Atlas.paths(r,p.pos,swim).route(x,y),t=Atlas.tile(r,x,y);
    if(!route)return hint(t===6&&!swim&&r.id!=='deepsea'?'개구리 수집 후에 헤엄쳐 건널 수 있어요.':'이쪽은 길이 막혀 있어요.');
    const id=++motion;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let k=0,start;
    function step(time){
      if(motion!==id)return;
      if(k===route.length||reduced){
        const gate=Atlas.gate(r.id,t);
        if(gate&&gate[0]!=='lab')return choose(0,byId(gate[0]),gate.slice(1));
        if(!gate)p.pos=[x,y];
        else if(k>1)p.pos=route[k-2];
        drawWalk(p.pos,0);save();
        hint(gate?'과학실 문이에요. 탐험 수첩에는 동물이 사는 아홉 곳만 담았어요.':tip());
        return;
      }
      if(start===undefined)start=time;
      const [u,v]=p.pos,[a,b]=route[k],f=Math.min(1,(time-start)/125);
      p.dir=a>u?2:a<u?1:b>v?0:3;
      drawWalk([u+(a-u)*f,v+(b-v)*f],[0,1,2,1,0][Math.floor(f*4)]+(f>.24&&f<1&&k%2?2:0),route.slice(k+1));
      if(f===1){
        if(!Atlas.gate(r.id,Atlas.tile(r,a,b)))p.pos=[a,b];
        k++;start=time;
      }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  const tip=()=>mask?'노란 칸은 출입구, 어두운 칸은 지나갈 수 없는 곳이에요.':'지도를 누르거나 방향키로 걸어 보세요. 아래 버튼을 누르면 출입구로 걸어가요.';
  function trail(p){
    const r=p.r,ports=$('ports'),seen=new Set();ports.replaceChildren();
    $('swim').hidden=!['sea','pond'].includes(r.id);
    $('swim').textContent='개구리 수집 '+(swim?'후':'전');press($('swim'),swim);press($('mask'),mask);
    $('beginTrail').onclick=()=>{
      const url=new URL('tools/animal-catch.html',document.baseURI);
      url.hash=new URLSearchParams({walk:1,a:r.id,...(girl?{girl:1}:{}),...(night?{night:1}:{})});
      location.href=url.href;
    };
    hint(tip());
    const reach=Atlas.paths(r,p.pos,swim);
    r.tiles.forEach((row,y)=>[...row].forEach((_,x)=>{
      const gate=Atlas.gate(r.id,Atlas.tile(r,x,y));
      if(!gate||seen.has(gate[0])||!reach.route(x,y))return;
      seen.add(gate[0]);const b=document.createElement('button');
      b.textContent=(y===0?'↑ ':y===r.tiles.length-1?'↓ ':'↗ ')+(byId(gate[0])?.name||'과학실 문');
      b.onclick=()=>walkTo(x,y);ports.append(b);
    }));
  }
  async function show(p,i,token){
    const {r,n,cv}=p,a=r.actors[n],isMap=mode==='walk';
    p.zone.value=r.id;p.busy.hidden=false;p.busy.textContent='그림을 펼치는 중…';
    p.bar.hidden=isMap;
    p.who.replaceChildren(...r.actors.map((o,k)=>new Option(o.name,k)));p.who.value=n;
    const key=art.scene(r,a,night),tint=night&&(isMap||key!=='night');
    const alt=r.name+' · '+(isMap?'탐험 지도':a.name)+(night?(tint?' · 밤 색상 미리보기':' · 밤 전용 배경'):'');
    cv.setAttribute('aria-label',alt);p.caption.textContent=alt;p.caption.hidden=!night;
    try{
      if(isMap){
        trail(p);
        const map=await art.terrain(r,night);
        if(version!==token)return;
        walking=map;cv.width=map.scene.width;cv.height=map.scene.height;drawWalk(p.pos,0);
      }else{
        const image=await art.encounter(r,a,girl,night);
        if(version!==token)return;
        cv.width=image.width;cv.height=image.height;cv.getContext('2d').drawImage(image,0,0);
      }
      p.busy.hidden=true;
    }catch(e){
      if(version!==token)return;
      p.busy.textContent='그림을 못 불러왔어요. 다시 눌러 주세요.';console.error(e);
    }
  }
  function render(){
    version++;motion++;walking=null;
    const duo=mode==='pair',map=mode==='walk',p=panels[0];
    document.querySelector('main').className=mode;
    $('book').hidden=false;panels[1].el.hidden=!duo;$('trail').hidden=!map;$('duo').hidden=!duo;
    $('areas').hidden=duo;$('subjects').hidden=mode!=='meet';
    $('note').textContent=map?'‘흔적 따라 동물 만나기’를 누르면 이 지역 출발점에서 탐험을 시작해요.':
      duo?'각 그림 위에서 지역과 동물을 바꿀 수 있어요. 휴대폰에서는 위아래로 보여요.':'지역을 바꿔도 선택한 친구는 함께 이동해요.';
    for(const [id,on] of Object.entries({meet:mode==='meet',walk:map,pair:duo,boy:!girl,girl,day:!night,night}))press($(id),on);
    for(const [id,name] of [['minsu','민수'],['sujin','수진'],['wild','']])press($(id),panels.every(v=>name?v.r.actors[v.n].name===name:!friend(v.r.actors[v.n])));
    areaButtons.forEach((b,i)=>press(b,p.r===regions[i]));
    const actor=p.r.actors[p.n];
    $('try').hidden=mode!=='meet'||friend(actor);
    if(!$('try').hidden){
      $('tryCatch').textContent=actor.name+' · 포획 체험';
      $('tryCatch').onclick=()=>{
        const url=new URL('tools/animal-catch.html',document.baseURI);
        url.hash=new URLSearchParams({a:p.r.id,i:p.n,...(girl?{girl:1}:{}),...(night?{night:1}:{})});
        location.href=url.href;
      };
    }
    $('subjects').replaceChildren(...p.r.actors.map((a,i)=>{
      const b=document.createElement('button');b.textContent=a.name;b.onclick=()=>pick(0,i);press(b,i===p.n);if(friend(a))b.className='friend';return b;
    }));
    panels.forEach((v,i)=>{if(!i||duo)show(v,i,version)});
    save();
  }
  for(const id of ['walk','meet','pair'])$(id).onclick=()=>{mode=id;render()};
  for(const id of ['girl','boy'])$(id).onclick=()=>{girl=id==='girl';render()};
  for(const id of ['day','night'])$(id).onclick=()=>{night=id==='night';render()};
  for(const [id,name] of [['minsu','민수'],['sujin','수진'],['wild','']])$(id).onclick=()=>{
    for(const p of panels)p.n=Math.max(0,p.r.actors.findIndex(a=>a.name===name));
    render();
  };
  $('swim').onclick=()=>{
    swim=!swim;const p=panels[0];
    if(!Atlas.paths(p.r,p.r.spawn,swim).prev.has(p.pos.join(',')))reset(p);
    render();
  };
  $('mask').onclick=()=>{mask=!mask;render()};
  $('back').onclick=()=>{reset(panels[0]);render()};
  for(const p of panels)p.busy.onclick=render;
  panels[0].cv.onclick=e=>{
    if(!walking)return;
    const b=panels[0].cv.getBoundingClientRect(),r=panels[0].r;
    walkTo(Math.floor((e.clientX-b.left)/b.width*r.tiles[0].length),Math.floor((e.clientY-b.top)/b.height*r.tiles.length));
  };
  document.addEventListener('keydown',e=>{
    const move={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if(mode!=='walk'||!move||['SELECT','INPUT'].includes(e.target.tagName)||e.altKey||e.ctrlKey||e.metaKey)return;
    e.preventDefault();const [x,y]=panels[0].pos;
    if(!e.repeat)walkTo(x+move[0],y+move[1]);
  });
  $('copy').onclick=async()=>{
    if(walking){motion++;drawWalk(panels[0].pos,0);save()}
    try{await navigator.clipboard.writeText(location.href);announce('이 장면의 주소를 복사했어요.')}
    catch{const s=$('share');s.hidden=false;s.value=location.href;s.select();announce('선택된 주소를 복사해 주세요.')}
  };
  addEventListener('hashchange',read);
  read();
})().catch(e=>{document.getElementById('message').textContent='탐험 수첩을 열지 못했어요. 새로고침해 주세요.';console.error(e)});
