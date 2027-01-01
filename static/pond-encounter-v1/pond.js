(() => {
  'use strict';
  const $=id=>document.getElementById(id), game=$('game'),place=$('place'),actions=$('actions');
  // Three regular-mode questions based on the frog entry in the game.
  const quiz=[
    {line:'개구리는 왜 높이 뛸 수 있을까?',options:['앞다리가 길어서','뒷다리가 길고 튼튼해서','날개가 있어서'],answer:1,
      tip:'땅을 미는 다리를 살펴봐.',why:'개구리는 길고 튼튼한 뒷다리로 땅을 힘껏 밀어 내.'},
    {line:'어린 올챙이는 뭘로 숨을 쉴까?',options:['아가미','허파','꼬리'],answer:0,
      tip:'물고기도 이걸로 숨을 쉬어.',why:'어린 올챙이는 아가미로 물속에 녹아 있는 산소를 받아들여.'},
    {line:'올챙이가 자라면 꼬리는 어떻게 될까?',options:['더 길어져.','그대로 남아.','점점 짧아지다가 사라져.'],answer:2,
      tip:'개구리의 뒷모습을 떠올려 봐.',why:'올챙이의 꼬리는 자라면서 점점 짧아져. 다 자란 개구리에게는 꼬리가 없어.'}
  ];
  const choices=document.querySelectorAll('[data-case]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let mode='normal',gold=false,girl=false,moving=!reduced.matches;
  let page='',index=0,seen=false,removed=new Set(),inputs=[],imageReady=false;
  let cut=false,original,golden,portraits;
  function image(path){
    return new Promise((ok,no)=>{
      const img=new Image();img.onload=()=>ok(img);img.onerror=()=>no(new Error(path));img.src=path;
    });
  }
  // Remap the existing sprite's luminance once. Keep alpha, eyes and dark outlines.
  function prepareFrog(img){
    const c=$('sprite'),ctx=c.getContext('2d');
    c.width=img.width;c.height=img.height;ctx.drawImage(img,0,0);
    original=ctx.getImageData(0,0,c.width,c.height);golden=ctx.getImageData(0,0,c.width,c.height);
    const a=golden.data;
    const ramp=[[0,26,25,17],[42,81,47,16],[88,174,86,10],[127,229,141,15],[169,255,200,24],[207,255,229,100],[242,255,247,191],[255,255,253,230]];
    for(let i=0;i<a.length;i+=4){
      const y=Math.round(.26*a[i]+.64*a[i+1]+.10*a[i+2]);
      if(!a[i+3]||y<26)continue;
      const k=ramp.findIndex(v=>v[0]>=y),lo=ramp[k-1],hi=ramp[k],f=(y-lo[0])/(hi[0]-lo[0]);
      for(let j=0;j<3;j++)a[i+j]=Math.round(lo[j+1]*(1-f)+hi[j+1]*f);
    }
  }
  function paint(){
    if(!imageReady)return;
    const c=$('hero'),g=c.getContext('2d'),w=portraits.width/2,h=portraits.height/2;
    g.clearRect(0,0,51,68);g.imageSmoothingQuality='high';
    g.drawImage(portraits,girl?w:0,h,w,h,0,0,51,68);
    const d=g.getImageData(0,0,51,68),a=d.data,q=n=>Math.round(n/17)*17;
    for(let i=0;i<a.length;i+=4){
      if(a[i+3]<112){a[i+3]=0;continue}
      const edge=a[i+3]<218,f=a[i+1]/255;
      a[i]=edge?51:q(a[i]*.94+f*14);a[i+1]=edge?34:q(a[i+1]*.94+15);
      a[i+2]=edge?34:q(a[i+2]*.89+18-f*12);a[i+3]=255;
    }
    g.putImageData(d,0,0);
    $('sprite').getContext('2d').putImageData(gold?golden:original,0,0);
  }
  for(const [x,y,s,t] of [[1,18,8,-.2],[87,5,11,-.6],[96,57,8,-1.62],[-4,64,11,-1.08],[65,-6,7,-2.35],[86,89,6,-2.05]]){
    const spark=document.createElement('i');
    spark.style.cssText='--x:'+x+'%;--y:'+y+'%;--size:'+s+'%;--delay:'+t+'s';$('sparkles').append(spark);
  }
  function jump(hit=false){
    $('stage').classList.remove('entering');
    place.classList.remove('arrive','hit-on');
    if(!moving)return;
    void place.offsetWidth;
    place.classList.add('arrive');if(hit)place.classList.add('hit-on');
  }
  function motion(){
    $('stage').classList.remove('entering');
    place.classList.remove('arrive','hit-on');
    game.classList.toggle('still',!moving);
    if(!moving)pondDiscovery.hush();
    $('motion').textContent=moving?'움직임 켬':'움직임 끔';
    $('motion').setAttribute('aria-pressed',String(moving));
    $('frog').disabled=!moving;
  }
  function status(hp,exp){
    $('hp').style.width=hp+'%';$('hp').classList.toggle('low',hp<40);
    $('hp').parentElement.setAttribute('aria-label','체력 '+hp+'%');
    $('exp').style.width=exp+'%';
  }
  function view(next,kicker,line,detail='',list=false){
    const focusBack=actions.contains(document.activeElement)&&document.activeElement.matches(':focus-visible');
    page=next;inputs=[];actions.replaceChildren();actions.classList.toggle('list',list);
    pondDiscovery.present(page,gold);
    $('switch').hidden=page==='record';
    $('replay').lastChild.textContent=page==='record'?'도장 다시 찍기':'다시 보기';
    $('kicker').textContent=kicker;$('line').textContent=line;$('detail').textContent=detail;
    if(page==='quiz'){
      for(let i=0;i<quiz.length;i++){
        const d=document.createElement('i');
        d.className=i===index?'current':i<index?'done':'';$('kicker').append(d);
      }
    }
    const active=page==='record'?'record':page==='quiz'||page==='right'?'quiz':gold?'gold':'normal';
    choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.case===active)));
    if(focusBack)queueMicrotask(()=>inputs.find(b=>!b.disabled)?.focus({preventScroll:true}));
  }
  function button(label,kind,icon,fn){
    const b=document.createElement('button');b.className='act '+kind;
    if(typeof icon==='number'){
      const n=document.createElement('b');n.textContent=icon;b.append(n);
    }else if(icon)b.append(pondIcon(icon));
    b.append(document.createTextNode(label));b.onclick=fn;
    inputs.push(b);actions.append(b);return b;
  }
  function menu(){
    const done=index===quiz.length;
    const title=done?'세 문제를 모두 맞혔어!':index?'개구리를 좀 더 살펴볼까?':gold?'황금 개구리가 나타났다!':'야생의 개구리가 나타났다!';
    const sub=done?'가방에서 포충망을 꺼내 보자.':cut?'관찰한 덕분에 다음 문제에서 보기 하나가 줄어들어.':gold?'반짝이는 금빛 무늬가 보여.':'무엇을 할까?';
    view('menu',done?'퀴즈 완료':gold?'특별한 만남':'연못가에서',title,sub);
    button(done?'다시 풀기':index?'이어 풀기':'퀴즈 풀기',done?'':'primary','book',()=>{
      if(done){index=0;status(100,0);removed.clear()}question();
    });
    button('가방',done?'primary':'bag','bag',bag);
    button('관찰하기','see','lens',observe);
    button('돌아가기','leave','boot',leave);
  }
  function observe(){
    if(!seen){seen=true;cut=index<quiz.length}
    view('observe','돋보기를 눌러 비교해 봐.','앞다리보다 뒷다리가 길어.',cut?'관찰 보너스! 다음 문제에서 오답 하나를 지워 줄게.':'뒷다리를 접고 앉아 있어.',true);
    if(index<quiz.length)button('퀴즈 풀기','primary','book',question);
    else button('가방 열기','primary','bag',bag);
    button('메뉴로','leave','boot',menu);jump();
  }
  function bag(){
    const ready=index===quiz.length;
    view('bag','탐험 가방','포충망',ready?'이제 개구리를 도감에 기록해 보자.':'수집 연출을 미리 볼 수 있어. 본판에서는 퀴즈를 맞히면 잡기 쉬워져.',true);
    button(ready?'포충망 쓰기':'수집 연출 보기','primary','net',record);
    button('메뉴로','leave','boot',menu);
  }
  function record(){
    view('record','연못 · 양서류',(gold?'황금 개구리':'개구리')+'를 기록했어!',gold?'금빛은 게임 속 특별한 모습이야.':'개구리는 촉촉한 피부로도 숨을 쉬어.',true);
    share(gold?'gold-record':'record');
    status(0,75);
    button(gold?'일반 개구리 만나기':'황금 개구리 만나기','primary',gold?'lotus':'star',()=>select(gold?'normal':'gold'));
    button('다시 만나기','leave','replay',()=>select(gold?'gold':'normal'));
  }
  function leave(){
    view('leave','탐사 마치기','연못을 떠날까?','탐험 지도로 돌아갈 수 있어.',true);
    button('계속하기','primary','hat',menu);
    button('탐험 지도로','leave','boot',()=>{location.href=new URL('tools/atlas-check.html#mode=walk&a=pond',document.baseURI).href});
  }
  function question(){
    const q=quiz[index];
    if(cut){removed.add((q.answer+1)%3);cut=false}
    view('quiz','퀴즈 '+(index+1)+' / '+quiz.length,q.line,removed.size?'관찰로 오답 하나를 지웠어.':'',true);
    q.options.forEach((s,i)=>{
      const skip=removed.has(i);
      const b=button(skip?'관찰로 지운 보기':s,'answer'+(skip?' cut':''),i+1,()=>answer(i));
      b.disabled=skip;
    });
  }
  function answer(i){
    if(page!=='quiz'||removed.has(i))return;
    const q=quiz[index];
    if(i!==q.answer){
      removed.add(i);
      const b=inputs[i];b.disabled=true;b.classList.add('miss');b.firstChild.textContent='×';
      $('detail').textContent=q.tip;
      $('kicker').firstChild.textContent='다시 생각해 봐 · '+(index+1)+' / 3';
      return;
    }
    inputs.forEach((b,n)=>{b.disabled=true;if(n===i){b.classList.add('right');b.firstChild.textContent='✓'}});
    page='right';index++;removed.clear();jump(true);
    const end=index===quiz.length;
    status(end?30:100-23*index,index*20);
    $('kicker').textContent='정답!  '+index+' / 3';$('line').textContent=q.why;$('detail').textContent='';
    const next=button(end?'가방 열기':'다음 문제','primary',end?'bag':'book',end?bag:question);
    const selected=inputs[i];
    actions.replaceChildren(selected,next);inputs=[selected,next];
    if(document.activeElement===document.body)next.focus({preventScroll:true});
  }
  function share(hash){
    const url=new URL(location.href);url.hash=hash;
    if(location.href!==url.href)history.replaceState(null,'',url.href);
  }
  function select(next){
    const logged=next==='record'||next==='gold-record';
    gold=next==='gold'||next==='gold-record';mode=logged?(gold?'gold':'normal'):next;index=0;removed.clear();seen=false;cut=false;
    game.classList.toggle('gold',gold);
    $('name').textContent=gold?'황금 개구리':'야생의 개구리';
    place.classList.remove('arrive','hit-on');
    status(100,0);paint();
    if(logged){record();return}
    if(next==='quiz')question();
    else{menu();pondDiscovery.enter(gold)}
    share(mode);
  }
  const fromHash=()=>select(['gold','quiz','record','gold-record'].includes(location.hash.slice(1))?location.hash.slice(1):'normal');
  choices.forEach(b=>b.onclick=()=>select(b.dataset.case==='record'&&gold?'gold-record':b.dataset.case));
  $('replay').onclick=()=>page==='record'?record():select(mode);
  $('motion').onclick=()=>{moving=!moving;motion()};
  $('switch').onclick=()=>{girl=!girl;paint()};
  $('frog').onclick=()=>{jump();pondDiscovery.cue('hop')};
  reduced.addEventListener?.('change',e=>{moving=!e.matches;motion()});
  addEventListener('hashchange',fromHash);
  addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
    if(/^[1-4]$/.test(e.key))inputs[Number(e.key)-1]?.click();
    if(e.key==='Escape'){

      if(['bag','observe','quiz','leave','right'].includes(page))menu();
      else if(page==='menu')leave();
      else select(gold?'gold':'normal');
    }
  });
  motion();fromHash();
  const shore=document.querySelector('.shore');
  const error=()=>{$('error').hidden=false};
  shore.addEventListener('error',error);
  if(shore.complete&&!shore.naturalWidth)error();
  const background=new Promise((ok,no)=>{
    if(shore.complete)return shore.naturalWidth?ok():no();
    shore.addEventListener('load',ok,{once:true});shore.addEventListener('error',no,{once:true});
  });
  Promise.all([image('static/frog.png'),image('static/eco-v1/portraits.webp'),background]).then(([frog,hero])=>{
    prepareFrog(frog);portraits=hero;imageReady=true;paint();pondDiscovery.loaded(page,gold);
  }).catch(error);
})();
