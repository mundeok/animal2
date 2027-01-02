// play loads only the active pair. Replacing a scene invalidates its pending decode.
function storyScene(canvas){
 const g=canvas.getContext('2d'),W=768,H=512
 let serial=0,frame,finish=()=>{}
 const clamp=x=>Math.max(0,Math.min(1,x))
 const smooth=x=>clamp(x)**2*(3-2*clamp(x))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 async function load(src){
  const img=new Image()
  img.src=src
  await img.decode()
  return img
 }
 async function play(s,done,error){
  const key=++serial
  cancelAnimationFrame(frame)
  g.clearRect(0,0,W,H)
  canvas.setAttribute('aria-label',s.title)
  let skip=reduced.matches
  finish=()=>{skip=true}
  let bg,animal
  try{[bg,animal]=await Promise.all([load(s.background),load(s.sprite)])}
  catch(e){if(key===serial)error(e);return}
  if(key!==serial)return
  const {id,crop}=s,X=s.foot[0]*W,Y=s.foot[1]*H
  const k=H*s.size/Math.max(crop[2],crop[3]),w=crop[2]*k,h=crop[3]*k
  const snow=id==='tiger',water=id==='ibis'||id==='sealion'
  function oval(x,y,rx,ry,color){
   g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()
  }
  function spark(x,y,r,color){
   g.fillStyle=color
   g.fillRect(x-1,y-r,3,2*r+1);g.fillRect(x-r,y-1,2*r+1,3)
  }
  function paint(t){
   const p=smooth((t-1.15)/1.65),glow=Math.sin(p*Math.PI)
   g.save()
   const zoom=1+.045*(1-smooth(t/3.5))
   g.drawImage(bg,(1-zoom)*X,(1-zoom)*Y,W*zoom,H*zoom)
   g.fillStyle='rgba(10,30,53,'+(.34*(1-p))+')';g.fillRect(0,0,W,H)
   if(snow||id==='bear'){
    for(let j=0;j<6;j++){
     const u=j/5,x=105+u*252,y=493-u*91+(j%2?-10:4)
     g.globalAlpha=.55*smooth((t-j*.21)/.23)
     oval(x,y,10,7,'#463b3e')
     const toes=snow?1.5:2;for(let m=-toes;m<=toes;m++)oval(x+6+m*4,y-7+m*4,2.8,3.4,'#463b3e')
    }
   }
   if(water){
    for(let j=0;j<4;j++){
     const u=(t*.62+j/4)%1
     g.globalAlpha=(1-u)*.85
     g.strokeStyle='#fff5d9';g.lineWidth=2
     g.beginPath();g.ellipse(X,Y,26+160*u,6+27*u,0,0,Math.PI*2);g.stroke()
    }
   }
   g.globalAlpha=1
   const light=g.createRadialGradient(X,Y-h*.52,0,X,Y-h*.52,225)
   light.addColorStop(0,s.memory?'#c3faff':'#fff8c9');light.addColorStop(1,'transparent')
   g.globalAlpha=glow*.78;g.fillStyle=light;g.fillRect(0,0,W,H)
   if(s.memory){
    g.save();g.globalAlpha=smooth(t/.55)*(1-p)
    g.translate(X,Y-h*.5-16*Math.sin(t*2))
    g.fillStyle='#9fefff';g.strokeStyle='white';g.lineWidth=3
    g.beginPath();g.moveTo(0,-36);g.lineTo(21,0);g.lineTo(0,36);g.lineTo(-21,0);g.closePath();g.fill();g.stroke()
    g.fillStyle='#477aca';g.beginPath();g.moveTo(0,-33);g.lineTo(19,0);g.lineTo(0,33);g.fill()
    g.restore()
   }
   g.globalAlpha=p
   oval(X,Y,w*.45,11,'#10263055')
   if(id==='ibis'){
    g.save();g.translate(0,2*Y);g.scale(1,-1);g.globalAlpha=.17*p
    g.drawImage(animal,...crop,X-w/2,Y-h,w,h);g.restore()
   }
   g.imageSmoothingEnabled=false
   g.drawImage(animal,...crop,X-w/2,Y-h,w,h)
   for(let j=0;j<76;j++){
    const v=(j*.61803)%1,u=(v+t*(.08+.02*(j%4)))%1
    const x=((j*149)%W)+12*Math.sin(t+j),y=u*H
    g.globalAlpha=.38+.32*Math.sin(j+t*3)
    if(snow)g.fillStyle='#fff',g.fillRect(x,y,2+j%4,2+j%4)
    else if(id==='fox'&&j%3===0){
     g.save();g.translate(x,y);g.rotate(t+j);g.fillStyle='#ffd1df';g.fillRect(-5,-2,10,5);g.restore()
    }else if(id==='bear'||j%3===0)spark(x,H-y,2+j%3,water?'#dcfbff':'#ffef90')
    if(j<38){
     const a=j*2.4,r=32+p*(130+j%6*15)
     g.globalAlpha=glow*.92
     spark(X+r*Math.cos(a),Y-h*.5+r*.84*Math.sin(a),3+j%5,s.memory?'#b9faff':'#fff9cd')
    }
   }
   g.restore()
  }
  const start=performance.now()
  let ended=false
  function end(){
   if(ended||key!==serial)return
   ended=true;cancelAnimationFrame(frame);paint(3.6);done()
  }
  finish=end
  function tick(now){
   if(key!==serial||ended)return
   const t=(now-start)/1000
   if(skip||t>=3.6)return end()
   paint(t)
   frame=requestAnimationFrame(tick)
  }
  tick(start)
 }
 return {play,finish:()=>finish(),stop(){serial++;cancelAnimationFrame(frame)}}
}
