'use strict'
const el=id=>document.getElementById(id), modal=el('zoom')
async function start(){
 const m=await (await fetch('static/korea-animals-v1/manifest.json?v=7')).json()
 const imgs=await Promise.all(m.sheets.map(async src=>{
  const img=new Image()
  img.src=src
  await img.decode()
  return img
 }))
 const {size,animals}=m
 let items,index
 function paint(cv,a){
  cv.width=cv.height=size
  cv.getContext('2d').drawImage(imgs[a.sheet],...a.rect,0,0,size,size)
 }
 function show(i){
  index=(i+items.length)%items.length
  const a=items[index]
  el('who').textContent='#'+a.no+' '+a.name
  paint(el('big'),a)
  el('where').textContent=(a.story?'특별 이야기 · ':'')+a.places.join(' · ')+(a.leader?' / '+a.leader+' 대장':'')
  el('save').href=el('big').toDataURL()
  el('save').download=a.no+'-'+a.name+'.png'
  if(!modal.open)modal.showModal()
 }
 function render(){
  const area=el('area').value,q=el('search').value.trim().replace(/^#/,'')
  items=animals.filter(a=>(!area||(area==='story'?a.story:a.places.includes(area)))&&(a.name.includes(q)||String(a.no).includes(q)))
  el('n').textContent=items.length+' / '+animals.length+'종'
  el('list').replaceChildren(...items.map((a,i)=>{
   const b=document.createElement('button'),cv=document.createElement('canvas')
   b.className='card'
   b.innerHTML='<span>#'+a.no+'<b>'+(a.story?'이야기':a.leader?'★ 대장':'')+'</b></span>'
   paint(cv,a)
   b.append(cv,a.name)
   b.onclick=()=>show(i)
   return b
  }))
  if(!items.length)el('list').textContent='다른 이름이나 번호로 찾아보세요.'
 }
 for(const name of m.regions)el('area').add(new Option(name,name))
 el('area').onchange=el('search').oninput=render
 el('prev').onclick=()=>show(index-1)
 el('next').onclick=()=>show(index+1)
 el('bg').onclick=el('big').onclick=()=>el('big').classList.toggle('dark')
 el('quit').onclick=()=>modal.close()
 modal.onkeydown=e=>{
  if(e.key==='ArrowLeft')show(index-1)
  if(e.key==='ArrowRight')show(index+1)
 }
 const examples=[['다람쥐','squirrel',104],['참새','sparrow',89],['사막여우','fox',98],['갈매기','seagull',93],['설표범','snowleopard',100],['바다표범','seal',99],['황쏘가리','hwangsogari',73]]
 function compare(){
  const pairs=el('pairs')
  if(pairs.childElementCount)return
  pairs.innerHTML='<p>왼쪽은 기존 그림, 오른쪽은 새 그림이에요. 닮은 동물끼리 긴 쪽 길이를 맞췄어요.</p>'
  for(const [name,file,no] of examples){
   const a=animals.find(t=>t.no===no)
   const block=document.createElement('section')
   block.innerHTML='<figure><canvas></canvas><figcaption>기존 · '+name+'</figcaption></figure><figure><canvas></canvas><figcaption>신규 · '+a.name+'</figcaption></figure>'
   const [old,newer]=block.querySelectorAll('canvas')
   pairs.append(block)
   paint(newer,a)
   old.width=old.height=size
   const img=new Image()
   img.onload=()=>{
    const t=document.createElement('canvas'),w=t.width=img.naturalWidth,h=t.height=img.naturalHeight
    const ctx=t.getContext('2d')
    ctx.drawImage(img,0,0)
    const pixels=ctx.getImageData(0,0,w,h).data
    let l=w,r=0,u=h,b=0
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(pixels[(y*w+x)*4+3]>64){
     l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);b=Math.max(b,y)
    }
    const dx=r-l+1,dy=b-u+1,k=(size-20)/Math.max(dx,dy)
    old.getContext('2d').drawImage(img,l,u,dx,dy,(size-dx*k)/2,(size-dy*k)/2,dx*k,dy*k)
   }
   img.src='static/'+file+'.png'
  }
 }
 function revisions(fix){
  const root=el('sixList')
  const key=fix?'preReview':'previous'
  root.innerHTML='<p>왼쪽은 수정 전, 오른쪽은 수정 후예요.</p>'
  for(const a of animals.filter(a=>a[key]).map(a=>!fix&&a.preReview?{...a,...a.preReview}:a).sort((a,b)=>a.rect[1]-b.rect[1]||a.rect[0]-b.rect[0])){
   const block=document.createElement('section')
   block.innerHTML='<figure><canvas></canvas><figcaption>'+a.name+' · 처음</figcaption></figure><figure><canvas></canvas><figcaption>'+a.name+' · 수정</figcaption></figure>'
   const [before,after]=block.querySelectorAll('canvas')
   paint(before,a[key])
   paint(after,a)
   root.append(block)
  }
 }
 function tab(){
  const fix=location.hash==='#fix',pair=location.hash==='#compare',six=fix||location.hash==='#six'
  el('pairs').hidden=!pair
  el('sixList').hidden=!six
  el('filters').hidden=el('list').hidden=pair||six
  el('compare').setAttribute('aria-pressed',pair)
  el('sixTab').setAttribute('aria-pressed',six&&!fix)
  el('fixTab').setAttribute('aria-pressed',fix)
  el('all').setAttribute('aria-pressed',!pair&&!six)
  if(pair)compare()
  if(six)revisions(fix)
 }
 el('fixTab').onclick=()=>location.hash='fix'
 el('sixTab').onclick=()=>location.hash='six'
 el('compare').onclick=()=>location.hash='compare'
 el('all').onclick=()=>location.hash='all'
 window.addEventListener('hashchange',tab)
 render()
 tab()
}
start().catch(e=>{el('n').textContent='그림을 불러오지 못했어요. 새로고침해 주세요.';console.error(e)})
