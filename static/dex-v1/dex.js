// Pass a snapshot, never mutate the game or its saves.
window.mountAnimalBook=function(host,rows,options={}){
 const root=host.shadowRoot||host.attachShadow({mode:'open'})
 const areas={'화단':'garden-v3/encounter','땅속':'underground-v1/roots','연못':'pond-v1/shore','사막':'desert-v1/day','극지':'polar-v1/day','바다':'sea-v1/beach','바닷속':'deepsea-v1/reef','열대우림':'jungle-v1/floor','숲':'forest-v1/day'}
 // Added for Korea: a region lists its animals by number, so one animal can appear under two tabs.
 const regions=options.regions||[];for(const r of regions)areas[r.name]=r.scene
 const scenes={'설표범':'desert-v1/alpine','피라냐':'jungle-v1/river','짱뚱어':'sea-v1/mudflat','조개':'sea-v1/mudflat'}
 for(const n of ['붕어','다슬기','미꾸라지','황쏘가리','물방개'])scenes[n]='pond-v1/under'
 for(const n of ['상어','흰수염고래'])scenes[n]='sea-v1/channel'
 for(const n of ['일각고래','바다표범'])scenes[n]='polar-v1/channel'
 const $=q=>root.querySelector(q),html=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
 const count=rows.filter(a=>a.caught).length
 const stamps={
  paw:['00100100','01100110','01100110','10011001','10111101','01111110','01111110','00100100'],
  eye:['00000000','00111100','01000010','10011001','10011001','01000010','00111100','00000000'],
  leaf:['00000001','00011111','01111011','01110111','11101110','11011100','01110000','10000000'],
  star:['00011000','00011000','11111111','01111110','00111100','01111110','01100110','01000010'],
  book:['00000000','11100111','11111111','11100111','11100111','11100111','11111111','00011000']
 }
 const icon=k=>'<svg aria-hidden="true" viewBox="0 0 8 8" fill="currentColor">'+stamps[k].map((line,y)=>[...line].map((p,x)=>p==='1'?'<rect width="1" height="1" x="'+x+'" y="'+y+'"/>':'').join('')).join('')+'</svg>'
 root.innerHTML=`<link rel="stylesheet" href="static/dex-v1/dex.css">
 <main hidden><header><h1>${icon('book')} 탐험 도감</h1><div class="meter"><b>발견 ${count} / ${rows.length}종</b><progress value="${count}" max="${rows.length}"></progress></div>
 ${options.change?'<button id="sample">'+(options.sample?'전체 공개':'수집 예시')+'</button>':''}
 ${options.close?'<button id="close">닫기</button>':''}</header>
 <nav aria-label="서식지"><button aria-pressed="true">전체</button>${Object.keys(areas).map(n=>'<button aria-pressed="false">'+n+'</button>').join('')}</nav>
 <div class="spread">
 <section id="index"><div class="filters"><input type="search" placeholder="동물 이름 찾기" aria-label="동물 이름 찾기"><select aria-label="보기 설정"><option>모두</option><option>발견</option><option>미발견</option><option>희귀</option><option>황금</option></select></div>
 <div class="info"><span id="status"></span><button id="reset">초기화</button></div><div id="cards"></div></section>
 <section id="detail"></section></div>
 <footer>${options.change?'미리보기 · 수집 예시는 저장되지 않아요. ':''}그림 크기는 실제 크기와 달라요.</footer></main>
 <dialog><div class="bar"><strong></strong><button id="exit">닫기</button></div><div id="modal"></div></dialog>`
 $('link').onload=()=>{$("main").hidden=false;select(active,true)}
 $('link').onerror=()=>{$("main").hidden=false;select(active,true)}
 let area='전체',active=rows.find(a=>a.name===options.start)||rows[0],filtered=[]
 const id=a=>'No. '+String(a.id).padStart(3,'0')
 const tags=a=>a.caught?(a.rare?'<em>희귀</em>':'')+(a.gold?'<em class="gold">황금</em>':''):''
 function portrait(a){
  if(!a.caught)return '<div class="locked"><img alt="" src="static/remaster/thumbs/'+a.file+'"><b>?</b></div>'
  const art=scenes[a.name]||areas[a.habitat]
  return `<div class="photo" style="background-image:url('static/${art}.webp')"><img alt="${html(a.name)}" src="static/${a.file}"><span>${html(a.habitat)}</span></div>`
 }
 function facts(a){
  return [['eye','생김새',a.look],['paw','움직임',a.move],['leaf','특징',a.trait]].map(([key,title,body])=>`<div class="fact"><b>${icon(key)} ${title}</b><span>${html(body)}</span></div>`).join('')
 }
 function show(title,body){
  $('dialog strong').textContent=title;$('#modal').innerHTML=body
  $('dialog').showModal();$('dialog').scrollTop=0
 }
 function compare(a){
  const others=rows.filter(x=>x.caught&&x!==a)
  const pairs=[['사막여우','북극여우'],['개구리','도롱뇽'],['문어','오징어'],['배추흰나비','벌'],['다람쥐','토끼'],['상어','돌고래'],['사마귀','메뚜기'],['거미','개미']]
  const match=pairs.find(p=>p.includes(a.name))
  const b=others.find(x=>match?.includes(x.name))||others.find(x=>x.habitat===a.habitat)||others[0]
  show('나란히 관찰',`<label>비교할 동물 <select id="partner">${others.map(x=>'<option '+(x===b?'selected':'')+'>'+html(x.name)+'</option>').join('')}</select></label><div id="pair"></div>`)
  function update(){
   const v=others[$('#partner').selectedIndex]
   const question=match?.includes(v.name)&&match.includes('사막여우')?'얼굴에 비해 귀가 더 큰 쪽은 누구일까요?':'닮은 점과 다른 점을 하나씩 찾아볼까요?'
   $('#pair').innerHTML='<p>'+question+'</p><div class="duo">'+[a,v].map(x=>'<div><h3>'+html(x.name)+'</h3>'+portrait(x)+'</div>').join('')+'</div>'+
    ['look','move','trait'].map((k,i)=>'<h4>'+['생김새','움직임','특징'][i]+'</h4><div class="duo"><div>'+html(a[k])+'</div><div>'+html(v[k])+'</div></div>').join('')
  }
  $('#partner').onchange=update;update()
 }
 function detail(){
  const a=active
  if(!a){$('#detail').innerHTML='<p>다른 동물이나 지역을 찾아보세요.</p>';return}
  $('#detail').innerHTML=`<div class="heading"><small>${id(a)}</small><h2>${a.caught?html(a.name):'???'}</h2>${tags(a)}</div>
   ${a.caught?`<button id="zoom" aria-label="그림 확대">${portrait(a)}<b>＋ 확대</b></button>${facts(a)}
   <div class="actions"><button id="compare" ${count<2?'disabled':''}>두 동물 비교</button><button id="quiz">학습 문제 ${a.quiz.length}개</button></div>`:portrait(a)+'<p>아직 만나지 못한 동물이에요.<br>탐험에서 포획하면 관찰 기록이 열려요.</p>'}
   <div class="turn"><button id="back">◀ 이전</button><span>${filtered.indexOf(a)+1} / ${filtered.length}</span><button id="next">다음 ▶</button></div>`
  for(const [key,step] of [['back',-1],['next',1]])$('#'+key).onclick=()=>{
   select(filtered[(filtered.indexOf(a)+step+filtered.length)%filtered.length],true)
   $('#'+key).focus({preventScroll:true})
  }
  if(!a.caught)return
  $('#zoom').onclick=()=>show(a.name,'<div class="large">'+portrait(a)+'</div>'+facts(a))
  $('#compare').onclick=()=>compare(a)
  $('#quiz').onclick=()=>show(a.name+' · 학습 문제',a.quiz.map(([q,answer,wrong],i)=>`<details><summary>${wrong?'다시 풀기 · ':''}${i+1}. ${html(q)}</summary><p>정답 · ${html(answer)}</p></details>`).join(''))
 }
 function select(a,scroll){
  active=a
  const box=$('#cards')
  Array.from(box.children).forEach((btn,i)=>{
   btn.setAttribute('aria-pressed',String(filtered[i]===active))
   if(scroll&&filtered[i]===active){box.scrollTop=Math.max(0,btn.offsetTop-(btn.clientHeight+9)*Math.floor(box.clientHeight/(btn.clientHeight+9)/2)-2);box.scrollLeft=btn.offsetLeft-box.clientWidth/2+btn.clientWidth/2}
  })
  detail()
 }
 function list(reset=false){
  const q=$('input').value.trim().replaceAll(' ','')
  const f=$('select').selectedIndex
  filtered=rows.filter(a=>(area==='전체'||a.habitat===area||regions.some(r=>r.name===area&&r.ids.includes(a.id)))&&[true,a.caught,!a.caught,a.caught&&a.rare,a.caught&&a.gold][f]&&(!q||a.caught&&a.name.replaceAll(' ','').includes(q)))
  $('#status').textContent=area+' · '+filtered.length+'종'
  const cards=$('#cards')
  cards.innerHTML=filtered.map(a=>`<button class="card ${a.caught?'':'unknown'}"><small>${id(a)}</small>${a.caught&&(a.rare||a.gold)?icon('star'):''}<img alt="" loading="lazy" src="static/remaster/thumbs/${a.file}"><span>${a.caught?html(a.name):'???'}</span></button>`).join('')||'<p>검색 결과가 없어요.</p>'
  Array.from(cards.querySelectorAll('button')).forEach((btn,i)=>btn.onclick=()=>select(filtered[i],false))
  cards.scrollTop=0
  select(!reset&&filtered.includes(active)?active:filtered[0],true)
 }
 function region(btn){
  area=btn.textContent
  root.querySelectorAll('nav button').forEach(x=>x.setAttribute('aria-pressed',String(x===btn)))
  list(true)
 }
 root.querySelectorAll('nav button').forEach(btn=>btn.onclick=()=>region(btn))
 $('input').oninput=()=>list(true);$('select').onchange=()=>list(true)
 $('#reset').onclick=()=>{$('input').value='';$('select').selectedIndex=0;region($('nav button'))}
 $('#exit').onclick=()=>$('dialog').close()
 if(options.change)$('#sample').onclick=options.change
 if(options.close)$('#close').onclick=options.close
 list()
 requestAnimationFrame(()=>select(active,true))
}
