'use strict'
const el=id=>document.getElementById(id)
async function read(url){
 const res=await fetch(url)
 if(!res.ok)throw Error(url)
 return res.json()
}
function start([plan,places]){
 const {regions,stories,album}=plan,won=new Set(),pins=[],medals=[]
 let selected=regions.findIndex(r=>r.name==='포항 호미곶')
 const move=i=>{selected=(i+regions.length)%regions.length;render()}
 for(const [i,r] of regions.entries()){
  const [,x,y,a,b,hint]=places.find(p=>p[0]===r.name)
  const d=Math.hypot(x-a,y-b),u=x+(a-x)*9/d,v=y+(b-y)*9/d
  el('paths').insertAdjacentHTML('beforeend',`<g><path d="M${a} ${b} L${u} ${v}" stroke="#153343" stroke-width="5"/><path d="M${a} ${b} L${u} ${v}" stroke="#ffe7ac" stroke-width="2"/><circle cx="${x}" cy="${y}" r="9"/></g>`)
  el("paths").lastElementChild.onclick=()=>move(i)
  const pin=document.createElement('button')
  pin.textContent=r.name
  pin.style.left=a/512*100+'%'
  pin.style.top=b/600*100+'%'
  pin.onclick=()=>move(i)
  el('pins').append(pin)
  pins.push({pin,hint})
  const medal=document.createElement('button')
  medal.title=r.name
  medal.setAttribute('aria-label',r.name+' 배지 전환')
  medal.onclick=()=>{selected=i;toggle()}
  el('badges').append(medal)
  medals.push(medal)
 }
 function toggle(){
  const name=regions[selected].name
  if(!won.delete(name))won.add(name)
  render()
 }
 function render(){
  const r=regions[selected],photo=album.photos.find(p=>p.region===r.name)
  el('place').textContent=r.name
  const url={'서천 갯벌':'south.html?area=seocheon','우포늪':'south.html?area=upo','지리산':'south.html?area=jiri','제주도':'south.html?area=jeju','백두산':'north.html?area=baekdu','철원 평야':'north.html?area=cheorwon','설악산':'north.html?area=seorak','포항 호미곶':'homigot.html','울릉도':'islands.html?area=ulleung','독도':'islands.html?area=dokdo'}[r.name]
  const farm=el('farm')
  farm.hidden=!photo
  if(photo){
   farm.style.display='block'
   farm.href='tools/korea-farm.html#'+(r.name==='울릉도'?'ulleung':'jeju')
   farm.textContent=photo.animal+' 사진 찍기 →'
  }else farm.style.display='none'
  el('trip').style.display=url?'block':'none'
  if(url){
   el('trip').href='tools/'+url
   el('trip').textContent=r.name+' 걸어보기 →'
  }
  el('quest').textContent=pins[selected].hint
  const row=(label,values)=>'<div><b>'+label+'</b><span>'+values.join(' · ')+'</span></div>'
  el('species').innerHTML=row('대장',[r.leader])+row('동물',r.others)+(r.alsoAppears.length?row('추가',r.alsoAppears)+'<small>추가 동물은 지역 완주에 필요 없어요.</small>':'')+(photo?row('목장',[photo.animal+' 사진 수첩']):'')
  el('earn').textContent=won.has(r.name)?'✓ '+r.name+' 배지 되돌리기':r.name+' 배지 받기'
  el('total').textContent=won.size+' / '+regions.length
  pins.forEach(({pin},i)=>{
   const has=won.has(regions[i].name)
   pin.classList.toggle('won',has)
   pin.setAttribute('aria-pressed',i===selected)
   el('paths').children[i].classList.toggle('active',i===selected)
   medals[i].setAttribute('aria-pressed',has)
   medals[i].textContent=has?'★':i+1
  })
  let count=0
  el('stories').innerHTML=stories.map(({animal,place,unlock,memory,battleRequires})=>{
   const {wonRegion,minKoreaBadges}=unlock
   const open=wonRegion?won.has(wonRegion):won.size>=minKoreaBadges
   const rule=wonRegion?wonRegion+' 대장 승리':'한국 배지 '+minKoreaBadges+'개'
   if(open)count++
   return `<details><summary><span>${animal}</span><span class="${open?'open':''}">${open?'✓ 열림':rule}</span></summary><p>${place} · ${rule}<br>${memory?'오래전 이곳에 살던 모습을 만나 봐요. 기억의 동물은 한 팀에 한 마리까지 넣어요. ':''}${battleRequires==='wildCatch'?'야생에서 포획해야 대결에 나갈 수 있어요.':'이야기를 마치면 대결에 나갈 수 있어요.'}</p></details>`
  }).join('')
  el('opened').textContent=count+' / '+stories.length+' 열림'
 }
 el('prev').onclick=()=>move(selected-1)
 el('next').onclick=()=>move(selected+1)
 el('earn').onclick=toggle
 el('reset').onclick=()=>{won.clear();render()}
 el('toggle').onclick=()=>{
  const hide=el('map').classList.toggle('hide')
  el('toggle').setAttribute('aria-pressed',hide)
  el('toggle').textContent=hide?'이름 보기':'이름 숨기기'
 }
 render()
}
Promise.all(['docs/korea-v1/plan.json','static/korea-v1/places.json'].map(read)).then(start).catch(e=>{
 el('quest').textContent='지도를 불러오지 못했어요. 새로고침해 주세요.'
 console.error(e)
})
