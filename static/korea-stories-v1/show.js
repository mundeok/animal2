'use strict'
const el=id=>document.getElementById(id)
async function init(){
 const stories=await (await fetch('static/korea-stories-v1/stories.json')).json()
 const menu=el('menu'),scene=storyScene(document.querySelector('canvas'))
 for(const a of stories)menu.add(new Option(a.title,a.id))
 let i,s
 function button(label,fn){
  const b=document.createElement('button')
  b.textContent=label;b.onclick=fn;el('actions').append(b)
 }
 function panel(page,title,copy){
  el('title').textContent=title
  el('page').textContent=page+' / 3'
  el('copy').textContent=copy
  el('actions').replaceChildren()
 }
 function quiz(){
  scene.finish()
  panel(2,'생각해 봐요',s.question)
  s.choices.forEach((c,n)=>button(c,e=>{
   if(n!==s.answer){
    e.currentTarget.disabled=true
    el('copy').textContent=s.question+' 다시 생각해 봐요.'
    return
   }
   panel(3,s.reward,s.lesson)
   if(i===4)el('copy').textContent+='  ★ 한반도 생태 수호자'
   button('처음부터',()=>select(i))
   button(i===4?'첫 이야기로':'다음 이야기',()=>select(i+1))
  }))
 }
 function select(n){
  i=(n+stories.length)%stories.length;s=stories[i]
  menu.selectedIndex=i
  history.replaceState(null,'','#'+s.id)
  el('label').textContent=s.place+' · '+(s.memory?'기억의 동물':'우리 곁으로')
  const u=s.unlock
  el('rule').textContent='입장 조건 · '+(u.wonRegion?u.wonRegion+' 대장전 승리':'한국 배지 '+u.minKoreaBadges+'개 이상')
  panel(1,s.title,s.intro)
  el('skip').hidden=false
  scene.play(s,()=>{
   el('skip').hidden=true
   panel(1,s.title,s.body)
   button('생각해 보기',quiz)
  },()=>{
   el('skip').hidden=true
   el('copy').textContent='그림을 불러오지 못했어요. 다시 보기를 눌러 주세요.'
  })
 }
 el('skip').onclick=()=>scene.finish()
 el('prev').onclick=()=>select(i-1)
 el('next').onclick=()=>select(i+1)
 el('again').onclick=()=>select(i)
 menu.onchange=()=>select(menu.selectedIndex)
 select(Math.max(0,stories.findIndex(a=>a.id===location.hash.slice(1))))
}
init().catch(()=>el('title').textContent='새로고침해 주세요.')
