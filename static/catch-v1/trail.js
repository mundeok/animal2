// In-memory field trip. No game save, inventory, network rankings or rival actions.
function fieldTrip(options){
  'use strict';
  const {areas,all,art,settings,meet,day}=options;
  const $=id=>document.getElementById(id),cv=$('terrain'),T=animalTracks(Atlas),book=new Map();
  const photos=fieldAlbum({areas,all,book,visit:options.visit,makeSample:options.makeSample}),album=photos.open;
  const zone=id=>areas.find(r=>r.id===id),canSwim=()=>book.has('개구리');
  const routeFrom=()=>Atlas.paths(r,pos,canSwim());
  let between=null,stride=0;
  let r,pos,dir,land,plan,version=0,stepId=0,open=false;
  function leave(){
    version++;stepId++;open=false;land=null;
    $('trail').hidden=true;$('encounter').hidden=false;$('game').classList.remove('on-map');
    $('ledger').close();
  }
  function draw(at=pos,frame=0,route=[],phase=null){
    art.walkFrame(cv.getContext('2d'),r,land,{pos:at,dir,frame,route,phase,guided:true,girl:settings().girl,swim:canSwim()});
  }
  function note(title,tip=''){
    $('hint').textContent=title;$('stepTip').textContent=tip;
  }
  function doors(){
    const reach=routeFrom(),seen=new Set(),list=$('exits');
    list.hidden=true;list.replaceChildren();$('doors').setAttribute('aria-expanded','false');
    for(const key of reach.prev.keys()){
      const xy=key.split(',').map(Number),dest=Atlas.gate(r.id,Atlas.tile(r,...xy));
      if(!dest||seen.has(dest[0])||!zone(dest[0]))continue;
      seen.add(dest[0]);
      const b=document.createElement('button');b.textContent=zone(dest[0]).name+' 가기';
      b.onclick=()=>walk(xy);list.append(b);
    }
  }
  function signals(){
    const holder=$('signals'),follow=$('follow'),entries=all.filter(t=>t.r===r);
    plan=T.plan(r,pos,settings().night,entries,book);
    const {signals:marks,remaining,special}=plan;
    holder.replaceChildren();follow.replaceChildren();
    $('localCount').textContent='이곳 '+(entries.length-remaining)+'/'+entries.length;
    $('count').textContent=book.size+'/'+all.length;
    $('album').setAttribute('aria-label','동물 도감 '+book.size+'종');
    marks.forEach(({xy},i)=>{
      const b=document.createElement('button'),pin=document.createElement('i');
      b.className='signal'+(special?' rare':'');
      b.setAttribute('aria-label',(special?'희귀 동물':'동물')+' 흔적 '+(i+1));
      b.style.left=(xy[0]+.5)*100/r.tiles[0].length+'%';
      b.style.top=(xy[1]+.5)*100/r.tiles.length+'%';
      pin.append(pondIcon(special?'star':'lens'));b.append(pin);b.onclick=()=>walk(xy);holder.append(b);
    });
    if(marks.length){
      const water=r.id==='pond'&&canSwim()&&entries.length-remaining===1;
      note(special?'희귀 동물의 흔적이야!':water?'이제 물에서도 탐험할 수 있어!':'누가 다녀갔을까?',
        special?'보라색 별을 눌러서 만나 봐.':r.id==='pond'&&!canSwim()?'돋보기를 눌러 개구리를 찾아봐.':'돋보기를 누르면 동물의 흔적을 따라가.');
      follow.append(pondIcon('lens'),'흔적 따라가기');follow.onclick=()=>walk(marks[0].xy);
    }else if(remaining&&settings().night){
      note('남은 동물은 낮에 찾아보자.','밤에는 쉬는 동물도 있어.');follow.append('낮으로 바꾸기');follow.onclick=day;
    }else if(remaining){
      note('다른 곳에서도 찾아보자.','지도를 눌러 한 칸 이동해 봐.');follow.append('한 걸음 이동');
      follow.onclick=()=>{
        const next=[...routeFrom().prev.keys()].map(s=>s.split(',').map(Number)).find(xy=>!T.same(pos,xy)&&!Atlas.exits.has(Atlas.tile(r,...xy)));
        if(next)walk(next,true);
      };
    }else{
      const next=areas.find(area=>all.some(e=>e.r===area&&!book.has(e.a.name)));
      note(next?r.name+' 탐험 완료!':'아홉 곳의 동물을 다 만났어!',next?'이곳의 동물을 모두 수첩에 담았어.':'62종의 사진을 모았어. 내 수첩을 펼쳐 봐.');
      follow.append(pondIcon(next?'boot':'book'),next?next.name+' 탐험':'내 수첩 보기');
      follow.onclick=next?()=>show(next):album;
    }
    follow.disabled=false;
  }
  async function show(region=r,arrival){
    const id=++version;stepId++;between=null;stride=0;
    if(region!==r||arrival){r=region;pos=T.entry(r,arrival);dir=0}
    open=true;land=null;plan=null;
    $('game').classList.add('on-map');$('game').classList.remove('gold');
    $('encounter').hidden=true;$('trail').hidden=false;$('region').value=r.id;
    $('signals').replaceChildren();$('follow').disabled=true;$('doors').disabled=true;
    $('follow').textContent='흔적 찾는 중';$('localCount').textContent='';$('count').textContent=book.size+'/'+all.length;
    const busy=$('mapBusy');busy.hidden=false;busy.textContent='지도를 펼치는 중…';
    cv.width=48*r.tiles[0].length;cv.height=48*r.tiles.length;
    cv.setAttribute('aria-label',r.name+' 탐험 지도');doors();note(r.name+' 탐험');
    const {night,girl}=settings(),params=new URLSearchParams({walk:1,a:r.id,...(night?{night:1}:{}),...(girl?{girl:1}:{})});
    const here=new URL(location.href);here.hash=String(params);history.replaceState(null,'',here);
    params.delete('walk');
    $('atlas').href='tools/atlas-check.html#mode=walk&'+params;
    here.hash=String(params);$('switchView').href=here.href;
    try{
      const terrain=await art.terrain(r,night);
      if(id!==version)return;
      land=terrain;draw();signals();busy.hidden=true;$('doors').disabled=false;
    }catch(error){
      if(id!==version)return;
      console.error(error);busy.textContent='지도를 불러오지 못했어.';
      $('follow').textContent='다시 시도';$('follow').onclick=()=>show();$('follow').disabled=false;
    }
  }
  function walk(xy,refresh=false){
    if(!land||!open)return;
    const path=routeFrom().route(...xy),tile=Atlas.tile(r,...xy);
    if(!path){
      note(tile===6&&!canSwim()&&r.id!=='deepsea'?'개구리를 만나면 헤엄칠 수 있어.':'이쪽은 길이 막혔어.','다른 곳을 눌러 봐.');return;
    }
    if(!path.length&&!between)return;
    const id=++stepId,marks=plan.signals,goal=marks.findIndex(m=>T.same(m.xy,xy));
    const gate=Atlas.gate(r.id,tile);
    for(const [i,b] of Array.from($('signals').children).entries())b.classList.toggle('target',i===goal);
    $('exits').hidden=true;$('doors').setAttribute('aria-expanded','false');
    note(goal>=0?'흔적을 따라가는 중…':gate?'길을 따라가는 중…':'주변을 살펴보는 중…');
    // Count elapsed time, not rendered frames. Old devices can skip intermediate steps.
    const origin=pos,start=performance.now(),first=between||pos,initial=stride;
    // A new destination can arrive mid-step. Finish that partial edge or retrace it.
    const continuing=between&&path.length&&T.same(path[0],between.target);
    const distance=between?Math.hypot(first[0]-origin[0],first[1]-origin[1]):0;
    const offset=continuing?distance:-distance;
    const ms=Math.max(94,Math.min(158,2300/Math.max(1,path.length)));
    function step(time){
      if(id!==stepId)return;
      const elapsed=Math.max(0,(time-start)/ms),progress=elapsed+offset,k=Math.floor(progress);
      stride=initial+Math.min(elapsed,path.length-offset);
      if(k>=path.length||!settings().motion){
        between=null;
        if(path.length) {
          const [a,b]=path[path.length-2]||origin;
          dir=xy[0]>a?2:xy[0]<a?1:xy[1]>b?0:3;
        }
        if(gate&&zone(gate[0]))return show(zone(gate[0]),gate.slice(1));
        if(!gate)pos=xy;else if(path.length>1)pos=path[path.length-2];
        draw();
        if(goal>=0){
          const item=marks[goal].item;
          leave();meet(item);return;
        }
        if(refresh){signals();return}
        if(gate)note('과학실 문이야.','이번 탐험은 동물이 사는 아홉 곳에서만 할 수 있어.');
        else note(r.name+' 탐험 중',marks.length?'돋보기를 누르면 동물을 만날 수 있어.':'다른 지역이나 시간대도 살펴봐.');
        return;
      }
      pos=k>0?path[k-1]:origin;
      const [x,y]=k<0?first:pos,[u,v]=k<0?origin:path[k],f=k<0?elapsed/distance:progress-k;
      dir=u>x?2:u<x?1:v>y?0:3;
      between=[x+(u-x)*f,y+(v-y)*f];
      between.target=k<0?first.target:path[k];
      draw(between,1+Math.floor(stride*2)%4,path.slice(k+1),stride);
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  $('album').onclick=photos.guide;
  $('region').replaceChildren(...areas.map(o=>new Option(o.name,o.id)));
  $('region').onchange=()=>show(zone($('region').value));
  $('doors').onclick=()=>{const list=$('exits');list.hidden=!list.hidden;$('doors').setAttribute('aria-expanded',String(!list.hidden))};
  cv.onclick=e=>{
    const b=cv.getBoundingClientRect();
    walk([Math.floor((e.clientX-b.left)*r.tiles[0].length/b.width),Math.floor((e.clientY-b.top)*r.tiles.length/b.height)]);
  };
  function keys(e){
    if(!open||$('ledger').open||e.target.tagName==='SELECT')return;
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(d){e.preventDefault();walk([pos[0]+d[0],pos[1]+d[1]])}
  }
  return {show,leave,record:photos.record,album,guide:photos.guide,preview:photos.preview,demo:photos.demo,keys,get open(){return open}};
}
