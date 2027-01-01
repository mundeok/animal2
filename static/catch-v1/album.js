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
    frame.append(e.photo,el('strong','',e.label),meta);
    return frame;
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
      content.append(region);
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
  function single(e){
    if(area&&e.area!==area)area='';
    begin(page===samples?'사진 예시':'관찰 사진','book-detail');
    const entries=M.filter(page,area),index=entries.indexOf(e);
    const bar=el('div','book-row');
    bar.append(button('‹ 목록',()=>list()),el('span','',index+1+' / '+entries.length));
    content.append(bar,card(e),facts(e));
    if(page.size>1)content.append(button('다른 동물과 비교',()=>list(e),'book-wide'));
    if(entries.length>1){
      const nav=el('div','book-row');
      nav.append(button('◀ 이전',()=>single(entries[(index-1+entries.length)%entries.length])),
        button('다음 ▶',()=>single(entries[(index+1)%entries.length])));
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
  }
  $('closeBook').onclick=()=>dialog.close();
  dialog.onclose=()=>{turn++;page=book;area='';content.replaceChildren()};
  return {record,open,demo};
}
