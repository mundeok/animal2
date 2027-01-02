'use strict'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas')
const storeKey='animal2.farm.preview.v1'
const clamp=(v,max)=>Math.min(Math.max(0,v),max)
const cache=new Map()
function image(src){
 if(!cache.has(src)){
  const img=new Image()
  img.src=src
  cache.set(src,img.decode().then(()=>img).catch(e=>{cache.delete(src);throw e}))
 }
 return cache.get(src)
}
function draw(c,img,{z,x,y}){
 const w=img.naturalWidth,h=img.naturalHeight
 c.getContext('2d').drawImage(img,x*w,y*h,w/z,h/z,0,0,c.width,c.height)
}
function loadRecords(farms){
 const result={}
 try{
  const saved=JSON.parse(localStorage.getItem(storeKey)||'{}')
  for(const {id} of farms){
   const f=saved?.[id]
   if(!f||![f.x,f.y,f.z].every(Number.isFinite)||f.z<1||f.z>1.75)continue
   const d=1-1/f.z
   if(f.x>=0&&f.x<=d&&f.y>=0&&f.y<=d)result[id]={x:f.x,y:f.y,z:f.z}
  }
 }catch{}
 return result
}
async function start(){
 const farms=await (await fetch('static/korea-farm-v1/farms.json')).json()
 const saved=loadRecords(farms),count=()=>Object.keys(saved).length
 let active,img,view,drag,version=0,q,canSave=true,valid=false
 function frame(x,y,z){
  if(!img||$('controls').hidden)return
  const d=1-1/z
  view={x:clamp(x,d),y:clamp(y,d),z}
  draw(canvas,img,view)
  $('scale').value=Math.round(z*100)
  $('ratio').textContent=z.toFixed(2)+'×'
  const [l,t,r,b]=active.bounds
  valid=view.x<=l&&view.y<=t&&view.x+1/z>=r&&view.y+1/z>=b
  $('snap').disabled=!valid
  $('tip').textContent=!valid?'몸이 잘렸어요. 사진을 끌거나 축소해서 온몸을 담아 보세요.':saved[active.id]?'이미 수첩에 붙인 사진이 있어요. 다시 찍어도 첫 사진은 남아요.':'풍경을 끌거나 방향키로 옮겨 보세요. 사진을 찍고 두 문제를 맞히면 수첩에 붙어요.'
 }
 function reset(){frame(.04,.04,1.08)}
 function scale(value){
  if(!img)return
  const z=(clamp(value-100,75)+100)/100,d=(1/view.z-1/z)/2
  frame(view.x+d,view.y+d,z)
 }
 $('scale').oninput=e=>scale(Number(e.target.value))
 $('plus').onclick=()=>scale(Number($('scale').value)+5)
 $('minus').onclick=()=>scale(Number($('scale').value)-5)
 $('reset').onclick=reset
 canvas.onpointerdown=e=>{
  if(!img||$('controls').hidden||drag)return
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,v:view}
 }
 canvas.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const {x,y,v}=drag
  frame(v.x+(x-e.clientX)/canvas.clientWidth/v.z,v.y+(y-e.clientY)/canvas.clientHeight/v.z,v.z)
 }
 canvas.onlostpointercapture=()=>{drag=null}
 canvas.onkeydown=e=>{
  if(!img||$('controls').hidden)return
  const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
  if(dir){e.preventDefault();frame(view.x+dir[0]*.02,view.y+dir[1]*.02,view.z)}
 }
 function question(){
  const item=active.questions[q]
  $('number').textContent=active.animal+' · '+(q+1)+' / 2'
  $('ask').textContent=item.text
  $('feedback').textContent=''
  $('continue').hidden=true
  $('answers').replaceChildren(...item.choices.map((text,i)=>{
   const btn=document.createElement('button')
   btn.textContent=text
   btn.onclick=()=>{
    btn.disabled=true
    if(i!==item.answer){$('feedback').textContent=item.hint;return}
    btn.classList.add('right')
    for(const b of $('answers').children)b.disabled=true
    $('feedback').textContent=item.explain
    $('continue').hidden=false
    $('continue').textContent=q===0?'다음 문제':saved[active.id]?'수첩 보기':'수첩에 붙이기'
   }
   return btn
  }))
  $('ask').focus({preventScroll:true})
 }
 function quiz(on){
  $('controls').hidden=$('hud').hidden=on
  $('quiz').hidden=!on
  canvas.tabIndex=on?-1:0
  $('lens').classList.toggle('flash',on)
 }
 $('snap').onclick=()=>{
  if(!valid||!img||$('controls').hidden)return
  q=0;drag=null;quiz(true);question()
 }
 $('retry').onclick=()=>{quiz(false);$('snap').focus()}
 $('continue').onclick=()=>{
  if(q===0){q=1;question();return}
  const fresh=!saved[active.id]
  if(fresh){
   saved[active.id]={...view}
   try{localStorage.setItem(storeKey,JSON.stringify(saved))}catch{canSave=false}
  }
  open('album',fresh?active.id:null)
 }
 async function album(fresh){
  $('score').textContent=count()+' / 2'
  $('message').textContent=fresh?farms.find(f=>f.id===fresh).animal+' 사진을 붙였어요!':count()===2?'두 목장의 사진을 모두 모았어요.':'빈자리를 눌러 목장을 찾아가세요.'
  $('note').textContent=canSave?'이 브라우저에 첫 사진의 구도를 기억해요.':'저장 공간을 쓸 수 없어 지금 화면에서만 사진을 볼 수 있어요.'
  const cards=farms.map(f=>{
   const card=document.createElement('article')
   const visit=document.createElement('button')
   visit.textContent=f.region+' 목장 가기'
   visit.onclick=()=>open(f.id)
   card.innerHTML='<div class="empty">?</div><h3>'+f.animal+'</h3><small>'+f.place+'</small>'
   if(!saved[f.id])card.append(visit)
   else{
    card.firstChild.textContent='인화 중…'
    image(f.src).then(pic=>{
     const c=document.createElement('canvas')
     c.width=1200;c.height=800;draw(c,pic,saved[f.id])
     const photo=new Image()
     photo.alt=f.animal+' 목장 사진';photo.src=c.toDataURL()
     card.firstChild.replaceWith(photo)
     const link=document.createElement('a')
     link.href=photo.src;link.download=f.region+'-'+f.animal+'.png';link.textContent='사진 저장 ↓'
     card.append(link)
     if(f.id===fresh)card.className='fresh'
    }).catch(()=>{card.firstChild.textContent='사진을 불러오지 못했어요.';card.append(visit)})
   }
   return card
  })
  $('pages').replaceChildren(...cards)
 }
 async function open(id,fresh){
  const v=++version
  img=null;drag=null;valid=false
  $('count').textContent='수첩 '+count()+'/2'
  document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===id))
  history.replaceState(null,'',location.pathname+location.search+'#'+id)
  $('shoot').hidden=id==='album'
  $('album').hidden=id!=='album'
  quiz(false)
  if(id==='album'){album(fresh);return}
  active=farms.find(f=>f.id===id)
  $('site').textContent=active.place
  canvas.setAttribute('aria-label',active.animal+' 사진 구도 조절')
  canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height)
  $('snap').disabled=true
  $('tip').textContent='목장으로 가는 중이에요.'
  try{
   const pic=await image(active.src)
   if(v!==version)return
   img=pic;reset()
  }catch{if(v===version)$('tip').textContent='그림을 불러오지 못했어요. 목장을 다시 눌러 주세요.'}
 }
 const tabs=[...document.querySelectorAll('[data-tab]')]
 tabs.forEach(b=>b.onclick=()=>open(b.dataset.tab))
 window.addEventListener('hashchange',()=>{
  const id=location.hash.slice(1)
  if(tabs.some(b=>b.dataset.tab===id))open(id)
 })
 const id=location.hash.slice(1)
 open(tabs.some(b=>b.dataset.tab===id)?id:farms[0].id)
}
start().catch(()=>{$('tip').textContent='수첩을 불러오지 못했어요. 새로고침해 주세요.'})
