'use strict'
const el=id=>document.getElementById(id),award=createKoreaAward(document.querySelector('canvas'))
const day=new Date(),date=day.getFullYear()+'년 '+(day.getMonth()+1)+'월 '+day.getDate()+'일'
const goals={dex109:'도감 109종 수집 · 목장 사진은 따로 모아요.',koreaguard:'한국 배지 10개를 모은 뒤 경주 호랑이 이야기를 마치면 받아요.'}
let selected,run=0
const nameValue=()=>el('name').value.trim()
function show(id){
 const n=++run
 selected=id
 history.replaceState(null,'',location.pathname+location.search+'#'+id)
 for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-pressed',b.id===id)
 el('info').textContent='축하 장면을 준비하고 있어요.'
 el('skip').hidden=true
 el('print').disabled=el('name').disabled=true
 el('save').setAttribute('aria-disabled','true')
 el('save').removeAttribute('href')
 let done=false
 award.play({id,name:nameValue(),date,onEnd(){
  done=true
  el('skip').hidden=true
  el('info').textContent=goals[id]
  el('print').disabled=false
  el('save').setAttribute('aria-disabled','false')
  el('save').href='#'
  el('save').download=el(id).textContent+'.png'
 }}).then(()=>{
  if(n!==run)return
  el('name').disabled=false
  el('skip').hidden=done
  if(!done)el('info').textContent='축하합니다! 이름을 입력하면 증서에 바로 반영돼요.'
 }).catch(()=>{if(n===run)el('info').textContent='그림을 불러오지 못했어요. 다시 보기를 눌러 주세요.'})
}
for(const id of Object.keys(goals))el(id).onclick=()=>show(id)
el('name').oninput=()=>award.rename(nameValue())
el('skip').onclick=()=>award.finish()
el('replay').onclick=()=>show(selected)
el('save').onclick=e=>{
 if(el('save').getAttribute('aria-disabled')==='true')e.preventDefault()
 else el('save').href=award.png()
}
el('print').onclick=()=>window.print()
const requested=location.hash.slice(1)
show(Object.hasOwn(goals,requested)?requested:'dex109')
