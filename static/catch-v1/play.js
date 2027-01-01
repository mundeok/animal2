(async()=>{
  'use strict';
  const $=id=>document.getElementById(id),field=$('habitat'),actions=$('actions'),journal=$('journal');
  const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const cache=new Map();
  function load(src){
    if(cache.has(src))return cache.get(src);
    const image=new Image(),ready=new Promise((resolve,reject)=>{
      image.onload=()=>resolve(image);image.onerror=()=>{cache.delete(src);reject(new Error(src))};
    });
    image.src=src;cache.set(src,ready);if(cache.size>10)cache.delete(cache.keys().next().value);
    return ready;
  }
  async function json(src){const r=await fetch(src);if(!r.ok)throw Error(src);return r.json()}
  const [areas,catalog]=await Promise.all([json('static/atlas-v1/layout.json'),json('static/catch-v1/catalog.json')]);
  const art=atlasArt(Atlas,make,load),fx=catchArt(make,art,pondNet),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const all=areas.flatMap(r=>r.actors.map((a,i)=>({r,a,i,data:catalog[a.name]}))).filter(t=>t.data);
  const active=(id,on)=>$(id).setAttribute('aria-pressed',String(on));
  let current,scene,version=0,playing=null,mode='',girl=false,night=false,gold=false,motion=!reduced.matches;
  let hp=100,index=0,master=false,buttons=[],missed=new Set();
  let trip=false;
  function showMap(region){
    version++;stop();scene=null;buttons=[];mode='walk';
    for(const [id,state] of Object.entries({girl,night}))active(id,state);
    trail.show(region);
  }
  const trail=fieldTrip({areas,all,art,visit:showMap,settings:()=>({girl,night,motion}),
    day:()=>{night=false;showMap()},
    async makeSample(item){
      const pic=make(248,190),frame=make(960,640);
      const still=await fx.prepare(item.r,item.a,false,false,false);
      fx.render(frame,still,item.data.tool,true);fx.photo(pic,frame,still);
      pic.setAttribute('aria-label',item.a.name);pic.setAttribute('role','img');
      return pic;
    },
    meet:item=>{
      gold=!item.data.boss&&Math.random()<.02;
      choose(item);
    }
  });
  const tool=()=>master?4:current.data.tool;
  const label=()=>gold?'황금 '+current.a.name:current.a.name;
  const roll=()=>Math.random()<fx.rate(current.data,hp,master);
  let animation=0;
  function clearMotion(){
    if(!animation)return;
    cancelAnimationFrame(animation);animation=0;
    if(scene)fx.render(field,scene,tool(),false);
  }
  function animateAnimal(intro=false){
    const special=intro&&(current.data.boss||gold);
    if(!motion||animation||(!special&&scene.motion==='still'))return;
    const start=performance.now();
    let last=-Infinity;
    function frame(now){
      const elapsed=Math.max(0,now-start),t=special?elapsed/1450:1;
      if(t>=1&&scene.motion==='still'){clearMotion();return}
      if(now-last>=(t<1?25:50)){
        last=now;
        fx.render(field,scene,tool(),false,-1,t<1?t:null,elapsed);
      }
      animation=requestAnimationFrame(frame);
    }
    animation=requestAnimationFrame(frame);
  }
  function stop(){
    clearMotion();
    playing?.cancel();playing=null;fieldSound.hush();
  }
  function url(){
    if(trip)return;
    const p=new URLSearchParams({a:current.r.id,i:current.i});
    if(girl)p.set('girl',1);if(night)p.set('night',1);
    $('atlas').href=new URL('tools/atlas-check.html#mode=meet&'+p,document.baseURI).href;
    if(gold)p.set('gold',1);if(master)p.set('master',1);
    const here=new URL(location.href);here.hash=String(p);history.replaceState(null,'',here);
    p.delete('gold');p.delete('master');p.set('walk',1);
    here.hash=String(p);$('switchView').href=here.href;
  }
  function view(kind,kicker,line,detail='',list=false){
    clearMotion();
    const focus=actions.contains(document.activeElement)&&document.activeElement.matches(':focus-visible');
    mode=kind;buttons=[];actions.replaceChildren();actions.classList.toggle('list',list);
    $('kicker').textContent=kicker;$('line').textContent=line;$('detail').textContent=detail;
    $('wild').hidden=kind!=='menu'&&kind!=='quiz';
    $('hp').style.width=hp+'%';$('hp').classList.toggle('low',hp<40);
    $('title').textContent=label();
    $('hp').parentElement.setAttribute('aria-label','체력 '+hp+'%');
    journal.hidden=kind!=='record';journal.classList.remove('open');
    $('master').disabled=kind==='throw'||kind==='loading';
    $('gold').disabled=current.data.boss;
    for(const [id,state] of Object.entries({girl,night,gold,master,motion}))active(id,state);
    if(focus)queueMicrotask(()=>buttons.find(b=>!b.disabled)?.focus({preventScroll:true}));
  }
  function add(text,style,icon,fn){
    const b=document.createElement('button');b.className='act '+style;
    if(typeof icon==='number'){const num=document.createElement('b');num.textContent=icon;b.append(num)}
    else if(icon)b.append(typeof icon==='string'?pondIcon(icon):icon);
    b.append(text);b.onclick=fn;actions.append(b);buttons.push(b);return b;
  }
  function menu(intro=false){
    fx.render(field,scene,tool(),false);
    const done=index===3;
    view('menu',current.r.name+' · '+(current.data.boss?'희귀 동물':gold?'황금 동물':'야생 동물'),
      done?'세 문제를 모두 맞혔어!':label(),
      done?'이제 도구를 써 보자.':current.data.look);
    animateAnimal(intro===true);
    add(fx.names[tool()],'use primary'+(master?' master':''),fx.icon(tool()),()=>toss(roll(),false));
    add(done?'다시 풀기':index?'이어 풀기':'퀴즈 풀기','bag','book',()=>{
      if(done){index=0;hp=100;missed.clear()}quiz()
    });
    if(trip){
      add('지도로 돌아가기','map-link leave','boot',()=>showMap());
      return;
    }
    add('성공 예시','try-scene','star',()=>toss(true,true));
    add('탈출 예시','try-scene','replay',()=>toss(false,true));
  }
  function quiz(){
    const item=current.data.questions[index];
    view('quiz','퀴즈 '+(index+1)+' / 3',item.q,'',true);
    item.o.forEach((option,i)=>{
      const b=add(option,'answer',i+1,()=>{
        if(mode!=='quiz'||missed.has(i))return;
        if(i!==item.a){
          missed.add(i);b.disabled=true;b.classList.add('miss');b.firstChild.textContent='×';
          $('kicker').textContent='다시 생각해 봐 · '+(index+1)+' / 3';return;
        }
        missed.clear();index++;hp=[100,77,54,30][index];
        fieldSound.cue('glass');
        view('right','정답!  '+index+' / 3',option,'',true);
        if(index<3)add('다음 문제','primary','book',quiz);
        add(index===3?'도구 쓰러 가기':'메뉴로',index===3?'primary':'leave','bag',menu);
      });
      if(missed.has(i)){b.classList.add('miss');b.disabled=true}
    });
    add('메뉴로','leave','boot',menu);
  }
  function result(success){
    playing=null;
    const k=tool(),end=pondNet.timing(gold).reveal+1060;
    if(success){
      fx.render(field,scene,k,true);
      fx.photo($('photo'),field,scene);
      if(trip)trail.record(current,label(),$('photo'),night);
      $('photo').setAttribute('aria-label','관찰한 '+label());
      $('species').textContent=label();$('site').textContent=current.r.name;
      $('trait').textContent=current.data.look;
      const subject=current.a.name,last=subject.charCodeAt(subject.length-1);
      view('record','발견 완료',label()+((last-44032)%28?'을':'를')+' 기록했어!',
        trip&&subject==='개구리'?'이제 연못과 바다에서 헤엄칠 수 있어!':gold?'금빛은 게임 속 특별한 모습이야.':current.r.name+' · '+fx.names[k],true);
      void journal.offsetWidth;journal.classList.add('open');fieldSound.cue('stamp',motion ? .48 : 0);
    }else{
      fx.render(field,scene,k,false,end);
      view('escaped',fx.names[k],scene.water?'물속으로 사라졌어!':scene.air?'멀리 날아갔어!':scene.burrow?'땅속으로 숨었어!':'아쉽게 놓쳤어!',
        hp>=40?'퀴즈로 체력을 낮추고 다시 해 보자.':'다시 한 번 도전해 볼까?',true);
    }
    if(trip){
      if(!success)add('다시 도전','primary','replay',menu);
      add('탐험 계속하기',success?'primary':'leave','boot',()=>showMap());
      if(success)add('내 수첩 보기','bag','book',trail.album);
      return;
    }
    add('다시 만나기','primary','hat',menu);
    add('포획 다시 보기','leave','replay',()=>toss(success,true));
  }
  function toss(success,example){
    if(playing||!scene)return;
    const k=tool(),bait=k===2||k===3;
    view('throw',fx.names[k]+(example?' · 예시':' · 도전'),
      bait?'먹이를 내밀었어.':k===1?'낚싯줄을 드리웠어.':'포충망을 던졌어!',
      '쉿, 조용히 지켜보자.',true);
    if(!motion){result(success);return}
    const steps=document.createElement('div');steps.className='catch-steps';steps.setAttribute('aria-hidden','true');
    for(let i=1;i<=3;i++){const dot=document.createElement('i');dot.textContent=i;steps.append(dot)}
    actions.append(steps);
    add('결과 보기','leave',null,()=>playing?.finish());
    const update=(n,event)=>{
      for(let i=0;i<3;i++)steps.children[i].classList.toggle('full',i<n);
      const txt={
        shake:bait?['','살금…','조금 더 가까이…','바로 앞이야!'][n]:(k===1?'쏙… ':'흔들… ').repeat(n).trim(),
        pause:'잠깐, 조용해졌어…',win:'발견 성공!',hop:'앗, 잠깐!',water:scene.dive?'보글보글…':'첨벙!'
      }[event];
      if(txt)$('line').textContent=txt;
      if(['win','hop','water'].includes(event))$('detail').textContent='';
    };
    playing=pondNet.sequence({gold,success,update,cue:fieldSound.cue,tail:scene.water?'water':null,
      paint:at=>fx.render(field,scene,k,success,at),done:()=>result(success)});
  }
  async function choose(item,example='',reset=true,showIntro=reset){
    const id=++version;stop();scene=null;current=item;
    if(reset){hp=100;index=0;missed.clear()}
    const {r,a,data}=item;
    if(data.boss)gold=false;
    $('game').classList.toggle('gold',gold);
    $('stage').dataset.encounter=data.boss?'rare':gold?'gold':'normal';
    $('area').value=r.id;
    $('animal').replaceChildren(...all.filter(t=>t.r===r).map(t=>new Option(t.a.name,t.i)));
    $('animal').value=item.i;
    field.setAttribute('aria-label',r.name+' · '+label());
    view('loading',r.name,label());$('loading').hidden=false;
    $('loading').textContent='그림을 불러오고 있어.';
    if(!example)url();
    try{
      const next=await fx.prepare(r,a,girl,night,gold);
      if(id!==version)return;
      scene=next;$('loading').hidden=true;
      if(example==='catch'||example==='escape'){
        url();toss(example==='catch',true);
      }else menu(showIntro);
    }catch(error){
      if(id!==version)return;
      console.error(error);$('loading').textContent='그림을 불러오지 못했어.';
      add('다시 시도','primary','replay',()=>choose(item,example));
      if(trip)add('지도로 돌아가기','leave','boot',()=>showMap());
    }
  }
  function read(){
    const p=new URLSearchParams(location.hash.slice(1));
    girl=p.has('girl');night=p.has('night');gold=p.has('gold');master=p.has('master');
    trip=p.get('walk')==='1';
    $('game').classList.toggle('trip',trip);
    $('switchView').textContent=trip?'동물별 체험':'흔적 탐험';
    if(trip){
      master=gold=false;
      showMap(areas.find(r=>r.id===p.get('a'))||areas[0]);
      if(p.get('album')==='guide')trail.guide();
      else if(p.get('album')==='fox')trail.demo();
      else if(p.get('album')==='badge')trail.preview(areas.find(r=>r.id===p.get('a'))||areas[0]);
      return;
    }
    trail.leave();
    const region=all.filter(t=>t.r.id===p.get('a'));
    choose(region.find(t=>t.i===Number(p.get('i')))||region[0]||all[0],p.get('show'));
  }
  function setMotion(on){
    motion=on;active('motion',motion);$('motion').textContent='움직임 '+(motion?'켬':'끔');
    $('game').classList.toggle('still',!motion);
    if(!motion){clearMotion();playing?.finish()}
    else if(scene&&mode==='menu')animateAnimal();
  }
  $('area').replaceChildren(...areas.map(r=>new Option(r.name,r.id)));
  $('area').onchange=()=>choose(all.find(t=>t.r.id===$('area').value));
  $('animal').onchange=()=>choose(all.find(t=>t.r===current.r&&t.i===Number($('animal').value)));
  for(const [id,d] of [['prior',-1],['following',1]])$(id).onclick=()=>choose(all[(all.indexOf(current)+all.length+d)%all.length]);
  $('master').onclick=()=>{master=!master;url();active('master',master);if(scene&&mode!=='quiz'&&mode!=='right')menu()};
  $('girl').onclick=()=>{girl=!girl;if(trail.open)showMap();else choose(current,'',false)};
  $('night').onclick=()=>{night=!night;if(trail.open)showMap();else choose(current,'',false)};
  $('gold').onclick=()=>{gold=!gold;choose(current,'',false,gold)};
  $('motion').onclick=()=>setMotion(!motion);
  reduced.addEventListener?.('change',e=>setMotion(!e.matches));
  addEventListener('hashchange',read);
  addEventListener('keydown',e=>{
    if($('ledger').open||e.repeat||e.altKey||e.metaKey||e.ctrlKey||e.target.tagName==='SELECT')return;
    if(trail.open){trail.keys(e);return}
    if(e.key==='Escape'&&scene){
      if(playing)playing.finish();
      else if(trip&&['record','escaped','menu'].includes(mode))showMap();
      else menu();
    }
    if(/^[1-4]$/.test(e.key))buttons[+e.key-1]?.click();
  });
  setMotion(motion);read();
})().catch(e=>{console.error(e);document.getElementById('loading').textContent='새로고침해서 다시 열어 줘.'});
