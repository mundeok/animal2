'use strict'
const $=id=>document.getElementById(id), cv=document.querySelector('canvas'),g=cv.getContext('2d')
const make=(width,height)=>Object.assign(document.createElement('canvas'),{width,height})
const art=atlasArt(Atlas,make,src=>new Promise((resolve,reject)=>{
 const img=new Image()
 img.onload=()=>resolve(img)
 img.onerror=reject
 img.src=src
}))
async function start(){
 const group=document.querySelector('[data-group]')?.dataset.group
 const names={seocheon:'서천 갯벌',upo:'우포늪',jiri:'지리산',jeju:'제주도',ulleung:'울릉도',dokdo:'독도',baekdu:'백두산',cheorwon:'철원 평야',seorak:'설악산'}
 const groups={south:['seocheon','upo','jiri','jeju'],north:['baekdu','cheorwon','seorak'],islands:['ulleung','dokdo']}
 const areas=groups[group]||['homigot']
 const param=new URLSearchParams(location.search).get('area')
 const id=areas.includes(param)?param:areas[0]
 const r=await (await fetch('static/'+id+'-v1/layout.json')).json()
 if(group){
  document.title=r.name+' · 우리 땅 생태 탐험'
  document.querySelector('h1').textContent=r.name
  const next=areas[(areas.indexOf(id)+1)%areas.length]
  $('other').textContent=names[next]+' →'
  $('other').href='tools/'+group+'.html?area='+next
 }
 const day=await art.terrain(r,false)
 const dark=make(cv.width,cv.height),ctx=dark.getContext('2d')
 ctx.drawImage(day.scene,0,0)
 ctx.fillStyle='#08184299'
 ctx.fillRect(0,0,cv.width,cv.height)
 if(r.lamp){
  const [x,y]=r.lamp.map(n=>n*day.c)
  const light=ctx.createRadialGradient(x,y,0,x,y,day.c*2.2)
  light.addColorStop(0,'#fffad4')
  light.addColorStop(.2,'#ffcd62aa')
  light.addColorStop(1,'#ffb04900')
  ctx.fillStyle=light
  ctx.fillRect(0,0,cv.width,cv.height)
 }
 const dusk={...day,scene:dark},s={pos:r.spawn,dir:3,frame:0,route:[],girl:false,mask:false,guided:true}
 const hint=msg=>$('hint').textContent=msg
 let night=false,step=0,animation,arrival
 const draw=()=>{
  const [x,y]=s.pos, lift=group ? .34 : .34+.38*Math.min(1,Math.max(0,x-11))*Math.max(0,1-Math.abs(y-7))
  art.walkFrame(g,r,night?dusk:day,{...s,pos:[x,y-lift]})
 }
 function stop(){
  cancelAnimationFrame(animation)
  s.pos=s.pos.map(Math.round)
  s.frame=0
  s.phase=null
  s.route=[]
 }
 function walk(){
  if(!s.route.length){
   s.phase=null
   s.frame=0
   draw()
   hint(arrival||'다른 곳을 눌러 더 걸어 볼까요?')
   return
  }
  const [x,y]=s.pos,[u,v]=s.route.shift(),t=performance.now()
  s.dir=x<u?2:x>u?1:y<v?0:3
  function tick(now){
   const f=Math.min(1,Math.max(0,(now-t)/158))
   s.pos=[x+(u-x)*f,y+(v-y)*f]
   s.phase=step+f
   s.frame=1+Math.floor(s.phase*2)%4
   if(f===1){step++;walk();return}
   draw()
   animation=requestAnimationFrame(tick)
  }
  tick(t)
 }
 function go(x,y){
  stop()
  const route=Atlas.paths(r,s.pos,false).route(x,y)
  if(!route){hint('이곳은 걸을 수 없어요. 이동 칸을 눌러 길을 확인해 봐요.');draw();return}
  s.route=route
  arrival=r.stops.find(p=>p.xy[0]===x&&p.xy[1]===y)?.note
  hint('걷는 중이에요. 다른 곳을 누르면 방향을 바꿔요.')
  walk()
 }
 for(const p of r.stops){
  const btn=document.createElement('button')
  btn.textContent=p.name
  btn.onclick=()=>go(...p.xy)
  document.querySelector('nav').append(btn)
 }
 cv.onclick=e=>{
  const box=cv.getBoundingClientRect()
  go(Math.floor((e.clientX-box.left)*24/box.width),Math.floor((e.clientY-box.top)*20/box.height))
 }
 document.addEventListener('keydown',e=>{
  const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
  if(!d)return
  e.preventDefault()
  if(s.phase!=null&&e.repeat)return
  stop()
  go(s.pos[0]+d[0],s.pos[1]+d[1])
 })
 $('back').onclick=()=>{stop();s.pos=r.spawn;s.dir=3;draw();hint('출발점으로 돌아왔어요.')}
 $('hero').onclick=()=>{s.girl=!s.girl;draw()}
 $('night').onclick=()=>{$('night').setAttribute('aria-pressed',night=!night);draw()}
 $('mask').onclick=()=>{$('mask').setAttribute('aria-pressed',s.mask=!s.mask);draw();hint(s.mask?'밝은 칸을 걸을 수 있어요.':'지도를 눌러 걸어 보세요.')}
 draw()
 hint('지도에서 갈 곳을 누르거나 방향키로 걸어 보세요.')
}
start().catch(e=>{$('hint').textContent='지도를 불러오지 못했어요. 새로고침해 주세요.';console.error(e)})
