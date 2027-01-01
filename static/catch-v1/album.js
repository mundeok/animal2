// A photo is a snapshot of the encounter, not another encounter or a save record.
function albumModel(){
  const pairs=[
    ['사막여우','북극여우','얼굴에 비해 귀가 더 큰 쪽은 누구일까?'],
    ['개구리','도롱뇽','다 자란 뒤에도 긴 꼬리가 남아 있는 쪽은 누구일까?'],
    ['배추흰나비','벌','날개의 모양과 몸의 무늬가 어떻게 다를까?'],
    ['잠자리','배추흰나비','날개의 폭과 몸의 길이를 비교해 볼까?'],
    ['사마귀','메뚜기','앞다리와 뒷다리 중 어느 쪽이 더 눈에 띌까?'],
    ['거미','개미','다리가 몇 개인지 세어 볼까?'],
    ['고슴도치','두더지','등과 앞발을 보면 어떤 차이가 보일까?'],
    ['붕어','미꾸라지','입 주변을 살펴봐. 몸이 더 길쭉한 쪽은 누구일까?'],
    ['펭귄','갈매기','날개와 발 모양이 어떻게 다를까?'],
    ['문어','오징어','몸통 모양과 다리 길이를 비교해 볼까?'],
    ['일각고래','흰수염고래','머리 앞에 길게 뻗은 부분이 보이는 쪽은 누구일까?'],
    ['다람쥐','토끼','귀와 꼬리가 각각 어떻게 생겼을까?']
  ];
  const sample=pairs.slice(0,3).flatMap(([a,b])=>[a,b]);
  function question(a,b){
    const pair=pairs.find(([x,y])=>x===a&&y===b||x===b&&y===a);
    return pair?pair[2]:'닮은 점 하나와 다른 점 하나를 찾아볼까?';
  }
  function entry(item,label,photo,night){
    const name=item.a.name;
    return {name,label,photo,night,area:item.r.id,place:item.r.name,
      rare:item.data.boss,gold:name!==label,look:item.data.look};
  }
  function record(book,item,label,photo,night){
    if(!book.has(item.a.name))book.set(item.a.name,entry(item,label,photo,night));
  }
  function filter(book,id){
    return Array.from(book.values()).reverse().filter(e=>!id||e.area===id);
  }
  return {entry,record,filter,question,sample};
}
if(typeof module!=='undefined')module.exports=albumModel;

// Each crest uses a 13 pixel motif on an enamel pin.
function fieldPin(id){
  const designs={
    garden:['216952','ff7790','fff1c4','ffbf38','9ad544',
      '.....aaa...../....ababa..../....aaaaa..../..aaacccaaa../.abacbbbcaba./.aaacbbbcaaa./..aaacccaaa../....aaaaa..../..dd.aaa.dd../..ddd.d.ddd../...ddddddd.../.....ddd...../......d......'],
    underground:['673e38','ed8850','ffe5a4','fff0d9','9bd343',
      '...dd...dd.../....dd.dd..../......d....../....bbbb...../...baaaba..../...bbaaaa..../...baaaa...../....bbaa...../....baa...cc./.....ba..cc../..cc.b......./...c........./.............'],
    pond:['176782','77c951','c4f186','ff95b3','fff8c7',
      '............./......d....../...c.ddd.c.../...ccdcdcc.../....ccccc..../..bbbbdbbbb../.baaaaaaaab../baaaaaa....../aaaaa...aaaaa/.aaaaaaaaaaa./...aaaaaaa.../..ddd...ddd../.............'],
    desert:['de7046','ffbe44','ffef99','a04b38','fff6cf',
      '............./.......bbb.../......bbbbb../......bbbbb../.......bbb.../....aa......./...daaaa....a/..ddaaaaa..aa/.dddaaaacccca/dddaacccaaaaa/daaccaaaaaaac/acccaaaaacccc/ccaaaaccccccc'],
    polar:['36559a','8dcfea','f5fffb','5596ce','76ffdf',
      '.........d.../..d...b.ddd../.....bbb.d.../....bbbb...../...bbbacb..../..babcaccb.../..baaaaacb.../.baaaaaaccb../bbaaaaaacccb./aaaaaaaaacccb/dddcccccccddd/...bbbbbbb.../.............'],
    sea:['1175a0','45cddd','fffad8','1196c3','b2f5ff',
      '............./.......bbbb../.....bbdaabb./....bbaabb.b./...bdaab...../...baacb...../..baaccab..d./.bdaacccbbaa./bdaaccccccaaa/aaacccddcccca/ccddddddddddd/..ddd....ddd./.............'],
    deepsea:['21396b','ff7376','ffbd94','db4981','77f4ef',
      '.........dd../.....b...dd../..a..a....../..a..a...ba../.ba..aa..aa../..aa.ca.aa.../...aaaacaa.b./.d..caa..aa../....caaaaa.../..baaca....d./...ccca....../..ccccaa...../.............'],
    jungle:['115448','6dcf42','d5f871','34a55a','ffbc40',
      '......aaaa.../....aaaabaa../...aaaabaaa../..aa..baaa.a./.aaaabaa..aa./.a..baaaaaa../.aaba..aaa.../.abaaaaa..a../.b..aaaaaa.../.baaa..aa..d./b.aaaa....dd./....aa.....d./.............'],
    forest:['295260','56b764','c2eb76','2d8857','f7b55a',
      '......b....../.....bba...../....bbaaa..../...bbaaccc.../.....baa...../....bbaaa..../...bbaaccc.../..bbaaccccc../....baaaa..../...bbaaacc.../..bbaaacccc../.bbaaacccccc./.....ddd.....']
  };
  const [bg,...colors]=designs[id],rows=colors.pop().split('/');
  const pin=document.createElement('canvas');pin.width=28;pin.height=32;
  pin.setAttribute('aria-hidden','true');
  const ctx=pin.getContext('2d'),ink='#412635';
  function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  for(let i=0;i<10;i++){
    for(const left of [true,false]){
      const x=left?6-Math.floor(i/3):14+Math.floor(i/3);
      rect(x,22+i,8,1,ink);
      if(i<9)rect(x+1,22+i,6,1,'#c74340');
      if(i<8)rect(x+(left?2:5),22+i,1,1,'#ffb452');
    }
  }
  for(let y=0;y<26;y++)for(let x=1;x<27;x++){
    const d=Math.hypot(x-13.5,y-12.5),lit=x+y<27;
    if(d<13)rect(x,y,1,1,d>12?ink:d>11?(lit?'#fff6b1':'#a95824'):d>9.8?'#ffc14b':d>9?ink:'#'+bg);
  }
  rows.forEach((row,y)=>[...row].forEach((v,x)=>{
    if(v!=='.')rect(x+7,y+6,1,1,'#'+colors['abcd'.indexOf(v)]);
  }));
  rect(5,5,5,1,'white');rect(7,3,1,5,'white');
  return pin;
}

function fieldAlbum(options){
  'use strict';
  const {all,areas,book,makeSample}=options,M=albumModel();
  const $=id=>document.getElementById(id),dialog=$('ledger'),content=$('prints');
  const samples=new Map();
  let page=book,area='',turn=0;
  function el(tag,style,text){
    const e=document.createElement(tag);e.className=style;
    if(text)e.textContent=text;
    return e;
  }
  function button(text,fn,style=''){
    const b=el('button',style,text);b.type='button';b.onclick=fn;return b;
  }
  function begin(title,style){
    $('ledgerTitle').textContent=title;content.replaceChildren();content.className=style;
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    $('ledgerTitle').focus({preventScroll:true});
  }
  const numbers=new Map(all.map(({a},i)=>[a.name,'No.'+String(i+1).padStart(2,'0')]));
  function panorama(r){
    const image=el('span','guide-view');
    // regions.webp stacks nine equal-height crops in layout order.
    image.style.backgroundPosition='center '+areas.indexOf(r)*100/(areas.length-1)+'%';
    return image;
  }
  function tabs(active){
    const nav=el('div','guide-tabs');
    for(const [name,fn,icon] of [['지역 도감',guide,'book'],['내 사진',open,'lens'],['배지',shelf,'star']]){
      const tab=button(name,fn);
      tab.prepend(pondIcon(icon));
      if(active===fn)tab.setAttribute('aria-current','page');
      nav.append(tab);
    }
    content.append(nav);
  }
  function guide(){
    turn++;page=book;area='';
    begin('동물 도감 · '+book.size+'/'+all.length,'guide-grid');
    tabs(guide);
    for(const r of areas){
      const {n,total,earned}=progress(r);
      const tile=button('',()=>habitat(r),'guide-place');
      const bar=el('span','guide-meter');
      bar.style.setProperty('--done',100*n/total+'%');
      tile.append(panorama(r),el('strong','',r.name),el('span','',n+' / '+total),bar);
      if(earned)tile.append(fieldPin(r.id));
      content.append(tile);
    }
    content.append(el('p','book-tip','지역을 눌러 어떤 동물이 숨어 있는지 살펴봐.'));
    if(book.size<2)content.append(button('두 여우 비교 예시',demo,'book-wide'));
  }
  function habitat(r){
    area=r.id;
    const {n,total}=progress(r);
    begin(r.name+' 도감 · '+n+'/'+total,'book-grid habitat-grid');
    const row=el('div','book-row');
    row.append(button('‹ 지역 도감',guide),button('여기서 탐험',()=>{
      dialog.close();options.visit(r);
    }));
    content.append(row);
    for(const item of all.filter(t=>t.r===r)){
      const a=item.a,entry=book.get(a.name);
      if(entry){
        content.append(card(entry,()=>single(entry,r),'크게 보기'));
        continue;
      }
      const tile=el('div','instant unknown'),scene=el('span','guide-shadow');
      const img=el('img','shadow-animal');
      img.alt='';img.src=a.file;
      if(a.flipX)img.style.transform='scaleX(-1)';
      scene.append(panorama(r),img,el('span','serial',numbers.get(a.name)));
      tile.append(scene,el('strong','','???'),el('span','book-meta',item.data.boss?'희귀 동물':'아직 못 만났어'));
      content.append(tile);
    }
  }
  function facts(e){
    const p=el('p','book-fact',e.look);
    if(e.gold)p.append(el('small','','금빛은 게임 속 모습이야.'));
    return p;
  }
  function card(e,action,caption){
    const frame=action?button('',action,'instant'):el('div','instant');
    if(action)frame.setAttribute('aria-label',e.label+' '+caption);
    const meta=el('span','book-meta',e.place+' · '+(e.night?'밤':'낮'));
    if(e.rare||e.gold)meta.append(el('span',e.rare?'rare-mark':'gold-mark',e.rare?'희귀':'황금'));
    const scene=el('span','guide-shot');
    scene.append(e.photo,el('span','serial',numbers.get(e.name)));
    if(e.gold||e.rare)frame.classList.add(e.gold?'gilded':'special');
    frame.append(scene,el('strong','',e.label),meta);
    return frame;
  }
  function progress(r){
    const total=all.filter(t=>t.r===r).length,n=M.filter(book,r.id).length;
    return {n,total,earned:n===total};
  }
  function shelf(){
    const completed=areas.filter(r=>progress(r).earned).length;
    begin('탐험 배지 · '+completed+'/'+areas.length,'pin-grid');
    tabs(shelf);
    for(const r of areas){
      const {n,total,earned}=progress(r);
      const tile=button('',()=>{area=r.id;list()},'pin-tile'+(earned?' earned':''));
      tile.append(fieldPin(r.id),el('strong','',r.name),el('span','',earned?'획득 완료':n+' / '+total));
      content.append(tile);
    }
    content.append(button('전체 사진 보기',open,'book-wide'));
  }
  function award(r,example=false){
    const {total}=progress(r),complete=!example&&book.size===all.length;
    begin(example?'배지 미리 보기':complete?'아홉 곳 탐험 완료!':'새 배지 획득!','pin-award');
    const spotlight=el('div','spotlight');
    spotlight.append(fieldPin(r.id));
    for(let i=0;i<16;i++){
      const star=el('i',''),a=i*Math.PI/8;
      star.style.setProperty('--x',Math.round(Math.cos(a)*110)+'px');
      star.style.setProperty('--y',Math.round(Math.sin(a)*80)+'px');
      star.style.animationDelay=(.28+i%3*.1)+'s';
      spotlight.append(star);
    }
    content.append(spotlight,el('h3','',r.name+' 탐험 배지'),
      el('p','',example?r.name+' 동물 '+total+'종을 기록하면 받을 수 있어.':
        complete?'배지 9개와 동물 사진 62종을 모두 모았어!':r.name+' 동물 '+total+'종을 모두 기록했어!'),
      button('배지 모음 보기',shelf,'book-wide'));
  }
  function list(first=null){
    const example=page===samples,entries=M.filter(page,first?'':area);
    begin(first?'비교할 동물 고르기':example?'수첩 예시':'내 수첩 · '+book.size+'종','book-grid');
    if(first){
      const row=el('div','book-row');
      row.append(el('strong','',first.label+' 옆에 놓을 사진은?'),button('취소',()=>single(first)));
      content.append(row);
    }else if(!example){
      const region=el('select','book-region');region.setAttribute('aria-label','수첩 지역');
      for(const r of [{id:'',name:'전체 지역'},...areas]){
        const n=M.filter(book,r.id).length,total=all.filter(t=>!r.id||t.r===r).length;
        region.add(new Option(r.name+'  '+n+'/'+total+(n===total?' ✓':''),r.id));
      }
      region.value=area;
      region.onchange=()=>{area=region.value;list();$('prints').querySelector('select').focus()};
      tabs(open);content.append(region);
    }
    if(!entries.length){
      const p=el('div','empty-note');p.append(pondIcon('lens'),
        el('p','',area?'이곳에서 기록한 동물이 아직 없어.':'첫 사진을 찍으러 가 볼까?'),
        el('small','','지도에서 돋보기를 누르고 동물을 만나 봐.'));
      content.append(p);
    }else if(!first){
      content.append(el('p','book-tip',example?'예시 사진은 내 수첩에 남지 않아.':'사진을 누르면 크게 볼 수 있어.'));
    }
    for(const e of entries){
      if(e===first)continue;
      content.append(card(e,()=>first?compare(first,e):single(e),first?'비교하기':'크게 보기'));
    }
    if(!example&&!first&&book.size<2)content.append(button('두 여우 비교 예시',demo,'book-wide'));
  }
  function single(e,origin=null){
    if(area&&e.area!==area)area='';
    begin(page===samples?'사진 예시':'관찰 사진','book-detail');
    const entries=M.filter(page,area),index=entries.indexOf(e);
    const bar=el('div','book-row');
    bar.append(button(origin?'‹ 지역 목록':'‹ 목록',()=>origin?habitat(origin):list()),el('span','',index+1+' / '+entries.length));
    const note=facts(e);
    const heading=el('strong','fact-heading','관찰할 특징');
    heading.prepend(pondIcon('lens'));
    note.prepend(heading);
    content.append(bar,card(e),note);
    if(page.size>1)content.append(button('다른 동물과 비교',()=>list(e),'book-wide'));
    if(entries.length>1){
      const nav=el('div','book-row');
      nav.append(button('◀ 이전',()=>single(entries[(index-1+entries.length)%entries.length],origin)),
        button('다음 ▶',()=>single(entries[(index+1)%entries.length],origin)));
      content.append(nav);
    }
  }
  function compare(a,b){
    if(a===b)return;
    begin(page===samples?'비교 예시':'나란히 관찰','book-pair');
    const q=el('div','book-question');
    q.append(pondIcon('lens'),el('h3','',M.question(a.name,b.name)));
    const left=card(a,()=>single(a),'크게 보기'),right=card(b,()=>single(b),'크게 보기');
    const note=el('div','two-facts');note.append(facts(a),facts(b));note.hidden=true;
    const reveal=button('특징 펼치기',()=>{
      note.hidden=!note.hidden;
      reveal.setAttribute('aria-expanded',String(!note.hidden));
      reveal.textContent=note.hidden?'특징 펼치기':'특징 접기';
    },'book-wide');
    reveal.setAttribute('aria-expanded','false');
    const bar=el('div','book-row');
    bar.append(button('‹ 목록',()=>list()),button('다른 짝 고르기',()=>list(a)));
    content.append(q,left,right,reveal,note,bar);
    content.append(el('p','book-tip',page===samples?'예시 사진은 내 수첩에 남지 않아.':'사진 속 크기는 실제 크기와 달라.'));
  }
  async function demo(){
    const id=++turn;page=samples;area='';
    begin('비교 예시','book-detail');
    content.append(el('p','book-tip','관찰 사진을 펼치는 중…'));
    try{
      const entries=await Promise.all(M.sample.map(async name=>{
        if(samples.has(name))return samples.get(name);
        const item=all.find(t=>t.a.name===name),photo=await makeSample(item);
        return M.entry(item,name,photo,false);
      }));
      if(id!==turn||!dialog.open)return;
      for(const e of entries)samples.set(e.name,e);
      compare(entries[0],entries[1]);
    }catch(error){
      if(id!==turn||!dialog.open)return;
      content.replaceChildren(el('p','book-tip','사진을 불러오지 못했어.'),button('다시 열기',demo,'book-wide'));
    }
  }
  function open(){
    turn++;page=book;area='';list();
  }
  function record(item,label,photo,night){
    if(book.has(item.a.name))return;
    const print=el('canvas','book-photo');
    print.width=photo.width;print.height=photo.height;
    print.getContext('2d').drawImage(photo,0,0);
    print.setAttribute('aria-label',label);print.setAttribute('role','img');
    M.record(book,item,label,print,night);
    if(progress(item.r).earned)award(item.r);
  }
  $('closeBook').onclick=()=>dialog.close();
  dialog.onclose=()=>{turn++;page=book;area='';content.replaceChildren()};
  return {record,open,guide,demo,preview:r=>award(r,true)};
}
