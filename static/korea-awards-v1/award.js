'use strict'
// Visuals only. The host owns the achievement checks, award date and save state.
function createKoreaAward(canvas,root='static/'){
 const W=1800,H=1272,ink='#153c44',gold='#c58732',paper='#fff3cd'
 const assets=new Map()
 function load(src){
  if(!assets.has(src)){
   const i=new Image()
   i.src=root+src
   assets.set(src,i.decode().then(()=>i).catch(e=>{assets.delete(src);throw e}))
  }
  return assets.get(src)
 }
 const ctx=canvas.getContext('2d')
 const cert=document.createElement('canvas')
 cert.width=canvas.width=W;cert.height=canvas.height=H
 let frame,seq=0,finish=()=>{},render,ready=false
 const txt=(g,t,x,y,n,color=ink,w=1560)=>{
  g.textAlign='center';g.textBaseline='middle';g.font='bold '+n+'px G, sans-serif';g.fillStyle=color;g.fillText(t,x,y,w)
 }
 const box=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 function star(g,x,y,r,c){
  box(g,x-r,y-r*.16,r*2,r*.32,c);box(g,x-r*.16,y-r,r*.32,r*2,c)
  box(g,x-r*.44,y-r*.44,r*.88,r*.88,c)
 }
 function tile(g,atlas,i,x,y,n){
  g.drawImage(atlas,i%14*88,Math.floor(i/14)*88,88,88,x-n/2,y-n/2,n,n)
 }
 function border(g,color){
  for(const [d,line] of [[14,8],[30,3],[45,4]]){
   g.lineWidth=line;g.strokeStyle=color;g.strokeRect(d,d,W-d*2,H-d*2)
  }
  for(const x of [48,W-48])for(const y of [48,H-48]){
   box(g,x-27,y-27,54,54,ink);box(g,x-22,y-22,44,44,color)
   box(g,x-15,y-15,30,30,ink);star(g,x,y,11,paper)
  }
 }
 function ribbon(g,t,c){
  box(g,555,116,690,77,c);box(g,566,106,668,97,c)
  box(g,574,113,652,3,'#f3c878');box(g,574,193,652,3,'#f3c878')
  txt(g,t,900,155,38,paper)
  for(const x of [511,1289])star(g,x,155,19,gold)
 }
 function certificate({title,guard,atlas,land,hero,friend,date},name){
  const g=cert.getContext('2d'),c=guard?'#126156':'#204b78'
  box(g,0,0,W,H,ink);box(g,23,23,W-46,H-46,paper)
  g.save()
  g.beginPath();g.rect(48,48,W-96,H-96);g.clip()
  g.drawImage(land,0,0,land.width,land.height,W*.02,250,W*.96,1030)
  const grad=g.createLinearGradient(0,680,0,1100)
  grad.addColorStop(0,'#fff5d9');grad.addColorStop(.42,'#fff5d9ee');grad.addColorStop(1,'#fff5d900')
  g.fillStyle=grad;g.fillRect(0,0,W,H)
  g.restore()
  border(g,'#c89945')
  ribbon(g,'동물의 세계  ·  탐험 증서',c)
  txt(g,title,900,329,117,c)
  for(const x of [293,1507])star(g,x,325,30,gold)
  box(g,400,425,1000,3,gold)
  star(g,900,425,15,gold)
  txt(g,name||'우리 반 탐험가',900,535,88,ink,1200)
  txt(g,guard?'한국 배지 10개를 모으고 경주 호랑이 이야기를 마쳤어요.':'세계 62종과 한국 야생 동물 44종, 이야기 동물 3종을',900,656,46,ink,1470)
  txt(g,guard?'우리 땅 동물의 이야기를 기억하는 생태 수호자입니다.':'모두 만나 109종의 탐험 도감을 완성했어요.',900,732,46,ink,1470)
  if(guard){
   for(let i=0;i<10;i++)tile(g,atlas,109+i,477+i*94,848,90)
  }else{
   for(let i=0;i<9;i++)tile(g,atlas,[0,8,20,28,41,54,66,86,96][i],484+104*i,850,98)
  }
  g.drawImage(friend,98,834,352,352)
  g.drawImage(hero,1350,805,365,365)
  box(g,553,991,694,139,c);box(g,561,999,678,123,'#f7cd79');box(g,568,1006,664,109,c)
  txt(g,date,900,1061,48,paper,620)
 }
 function ceremony(data,done){
  const {guard,atlas,title,hero}=data,g=ctx
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  let ended=false,last=-100
  const start=performance.now()
  finish=()=>{
   if(ended)return
   ended=true;cancelAnimationFrame(frame);g.drawImage(cert,0,0);done()
  }
  if(reduced){finish();return}
  const unit=t=>Math.min(1,Math.max(0,t))
  function tick(now){
   if(ended)return
   const t=(now-start)/1000
   if(t>=4.5){finish();return}
   frame=requestAnimationFrame(tick)
   if(now-last<32)return
   last=now
   g.save()
   box(g,0,0,W,H,'#0c283c')
   const glow=g.createRadialGradient(900,630,20,900,630,920)
   glow.addColorStop(0,guard?'#288679':'#2f5c94');glow.addColorStop(1,'#0c283c')
   g.fillStyle=glow;g.fillRect(0,0,W,H)
   border(g,'#d5ac60')
   const f=unit(t/2.45),count=Math.floor(f*109)
   if(guard){
    for(let i=0;i<10;i++){
     const a=(i/10)*Math.PI*2-Math.PI/2,r=unit((t-i*.13)*3)
     if(r)tile(g,atlas,109+i,900+500*Math.cos(a),503+361*Math.sin(a),150*r)
    }
    const a=unit((t-1.25)*1.8)
    g.globalAlpha=a;g.drawImage(hero,665,270,470,470);g.globalAlpha=1
    txt(g,title,900,1050,100,'#ffe19a')
   }else{
    for(let i=0;i<count;i++){
     const row=Math.floor(i/14),n=unit((109*f-i)/6)
     tile(g,atlas,i,146+116*(i%14)+(row===7?174:0),125+105*row,99*(.4+.6*n))
    }
    txt(g,count+' / 109',900,973,94,'#ffe08a')
    txt(g,count===109?title:'우리의 탐험 기록',900,1123,78,paper)
   }
   for(let i=0;i<110;i++){
    const x=(i*149)%W,y=(i*217)%H
    g.globalAlpha=.55+.4*Math.sin(i+t*4)
    if(x<100||x>1700||guard)star(g,x,y,5+i%8,'#ffffbf')
   }
   g.globalAlpha=unit((t-3.05)*1.8)
   if(g.globalAlpha)g.drawImage(cert,0,0)
   for(let i=0;i<170;i++){
    const a=t-2.32-(i%7)*.055
    if(a<=0)continue
    const x=i%2?W:0,v=400+(i*263)%960
    const y=H*.84-(900+i*127%920)*a+960*a*a
    g.save();g.globalAlpha=unit((4.5-t)*1.3)
    g.translate(x+(i%2?-1:1)*v*a,y);g.rotate(i+a*6)
    box(g,-9,-5,21,10,['#ffb753','#fff7ac','#55efc7','#ff987b','#87cfff'][i%5]);g.restore()
   }
   g.restore()
  }
  tick(start)
 }
 async function play({id,name='',date='',onEnd=()=>{}}){
  stop()
  const token=seq,guard=id==='koreaguard'
  if(!guard&&id!=='dex109')throw Error('Unknown award')
  const title=guard?'한반도 생태 수호자':'탐험 도감 완성'
  const [atlas,land,hero,friend]=await Promise.all([
   load('korea-awards-v1/collection.webp'),
   load(guard?'korea-stories-v1/tiger.webp':'korea-v1/scene-jeju.webp'),
   load(guard?'korea-stories-v1/tiger.png':'korea-v1/redsquirrel.png'),
   load(guard?'korea-stories-v1/fox.png':'korea-v1/pitta.png'),
   document.fonts.load('bold 48px G','한반도 생태 수호자')
  ])
  if(token!==seq)return
  const data={guard,title,atlas,land,hero,friend,date}
  render=value=>certificate(data,value)
  render(name);ready=true
  canvas.setAttribute('aria-label',title+' 증서')
  ceremony(data,onEnd)
 }
 function stop(){seq++;cancelAnimationFrame(frame);finish=()=>{};ready=false}
 return {play,stop,finish:()=>finish(),rename(name){if(ready){finish();render(name);ctx.drawImage(cert,0,0)}},png(){return ready?cert.toDataURL('image/png'):null}}
}
