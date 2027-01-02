// Draw in logical pixels. Time zero is the damage event. No timers, RNG or game state.
window.skillPixels = function(g,from,to,m,t,crit=false,down=false){
 if(t < -190 || t > 710)return
 const tau=Math.PI*2, {cos,sin,round}=Math, f=m.theme
 const p=Math.min(1,(t+190)/190), q=Math.max(t,0)/710
 const cream='#fffbd2',gold='#ffca37',blue='#53f4ff',pink='#ff6989',green='#70ff90',dark='#202341'
 const hue=({dust:'#ffba54',leaf:green,snow:'#d4faff',rain:blue,water:blue,bubble:blue,sonar:blue,goo:'#c4f53f',grip:'#ff8b69',tongue:pink,krill:pink,tiger:'#ff922b',ink:'#aa83ff',sleep:'#a4caff'})[f]||gold
 const box=(x,y,c,w=3,h=w)=>{g.fillStyle=c;g.fillRect(round(x-w/2),round(y-h/2),w,h)}
 function line(x,y,u,v,c,w=2){
  const n=Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v)))||1
  for(let i=0;i<=n;i++)box(x+(u-x)*i/n,y+(v-y)*i/n,c,w)
 }
 function ring(x,y,r,c,s=1,w=2){
  for(let a=0;a<tau;a+=1/Math.max(1,r))box(x+cos(a)*r*s,y+sin(a)*r,c,w)
 }
 function star(x,y,c,r){box(x,y,dark,r+2,4);box(x,y,dark,4,r+2);box(x,y,c,r,2);box(x,y,c,2,r)}
 g.save()
 g.translate(...from)
 const dir=Math.sign(to[0]-from[0])||1
 g.scale(dir,1)
 const X=Math.abs(to[0]-from[0]),Y=to[1]-from[1]
 const x=X*p,y=Y*p
 g.globalAlpha=Math.min(1,(1-q)*4)
 if(q<.52&&(f!=='ink'||t<55)){
  // Leave the defender readable after contact.
  g.globalAlpha=Math.min(1,(.52-q)*6)
  if(['tongue','feeler','tail','grip'].includes(f)){
   const n={tongue:1,feeler:2,tail:1,grip:8}[f]
   for(let j=0;j<n;j++){
    let a=0,b=0
    const end=p*(1-Math.max(0,q-.18)*2.94)
    for(let i=1;i<=32;i++){
     const u=end*i/32,l=X*u,base=Y*u
     let bend=sin(u*3.14)*(j-(n-1)/2)*17+sin(8*u+j)*({tail:29,grip:10,feeler:6,tongue:2}[f])
     if(f==='grip'){
      // Use the space on each side of the curved path, including the tip radius.
      const center=from[1]+base, room=bend<0?center:g.canvas.height-center
      bend*=Math.min(1,Math.max(0,room-5)/70)
     }
     const h=base+bend
     line(a,b,l,h,dark,n>1?5:9);line(a,b,l,h,j%2?cream:hue,n>1?3:6)
     if(f==='grip'&&i%4===0)box(l,h+2,cream,2)
     a=l;b=h
    }
    box(a,b,hue,n>1?6:11)
   }
  }else if(['sound','sonar','rain'].includes(f)){
   for(let j=0;j<4;j++){
    const u=p-j*.15+q*.55
    if(u>=0&&u<1.12)ring(u*X,u*Y,10+u*26,j%2?cream:hue,.42,3)
   }
   if(f==='rain')for(let j=0;j<26;j++){
    const a=(j*43)%X,b=(j*23+t*.19+200)%113-82
    line(a,b,a-4,b+11,blue)
   }
  }else{
   for(let j=0;j<8;j++){
    const u=p*(.42+j*.08),a=X*u,b=Y*u+sin(j*17)*14-(f==='jump'?sin(u*3.14)*48:0)
    line(a-23,b+4,a,b,j%2?hue:cream,j%3+1)
   }
   star(x,y-(f==='jump'?sin(p*3.14)*48:0),cream,15)
  }
 }
 if(t>=0){
  g.globalAlpha=Math.min(1,(1-q)*3)
  g.translate(X,Y)
  if(q<.34&&(f!=='ink'||t<90)){
   const r=(crit?42:27)*(1-q*2)
   for(let j=0;j<12;j++){
    let a=j*tau/12
    line(0,0,cos(a)*r,sin(a)*r,j%2?cream:crit?gold:hue,4)
   }
   box(0,0,cream,round(r*.53))
  }
  if(crit)ring(0,0,18+q*56,gold,1,3)
  if(f==='ink'){
   g.save()
   g.globalAlpha*=.68
   for(let j=0;j<16;j++){
    // Expand around the face, leaving the center visible.
    const a=j*2.4,r=(32+6*(j%4))*(.82+.18*Math.min(1,q*5)),b=cos(a)*r,d=sin(a)*r*.79+q*9
    let s=round((j%3+1)*7*(1-q*.65))
    box(b,d,dark,s,s*.65|0);box(b,d,dark,s*.65|0,s);box(b-3,d-4,'#594779',5,3)
   }
   g.restore()
  }else if(['claw','tiger','kick','sting','bite'].includes(f)){
   for(let j=-1;j<=1;j++)for(let i=0;i<28;i++){
    const a=i-14,b=a*1.45+j*12+q*12
    if(f==='bite'){
     for(let k of [-1,1])box(j*19+a,k*(q*37+Math.abs(a)*1.3),cream,3,5)
    }else{
     box(a-j*9,b,dark,6);box(a-j*9,b,f==='tiger'?'#ff8632':cream,4)
     if(f==='tiger')box(a-j*9-1,b,cream,2)
    }
   }
  }else if(['web','aim','shell','sun'].includes(f)){
   for(let i=1;i<=3;i++)ring(0,0,10*i+q*20,i%2?cream:hue)
   for(let j=0;j<8;j++){
    let a=j*tau/8,r=30+q*20
    line(cos(a)*(f==='web'?0:r-5),sin(a)*(f==='web'?0:r-5),cos(a)*(r+8),sin(a)*(r+8),cream)
   }
  }else{
   for(let j=0;j<16;j++){
    const a=j*2.4,r=(25+j%5*10)*Math.min(1,q*4),u=cos(a)*r,v=sin(a)*r*.74+q*q*27
    if(f==='bubble'||f==='water')ring(u,v,3+j%6,j%2?hue:cream)
    else if(['leaf','krill','seed','swarm'].includes(f)){
     line(u-4,v+3,u+4,v-3,dark,6);line(u-4,v+3,u+4,v-3,hue,4);box(u+2,v-3,cream,2)
     if(f==='krill')box(u+4,v-3,dark,2)
    }else if(['dust','snow','goo'].includes(f))box(u,v,j%3?hue:cream,4+j%9)
    else star(u,v,j%2?hue:cream,5+j%7)
   }
  }
  if(q>.12){
   if(m.kind==='daze'&&!down){
    for(let i=0;i<3;i++)star(25*cos(i*tau/3+q*6),-41+6*sin(i*tau/3+q*6),'#eda3ff',13)
   }
   g.translate(-X,-Y)
   if(m.healed>0)for(let j=0;j<5;j++)star(j*17-34,-45*q+12*sin(j*5),green,14)
   if(m.kind==='guard'){
    const pts=[[0,-34],[27,-25],[23,8],[15,21],[0,31],[-15,21],[-23,8],[-27,-25],[0,-34]]
    for(let i=1;i<pts.length;i++){line(...pts[i-1],...pts[i],dark,6);line(...pts[i-1],...pts[i],blue,4)}
    star(0,-5,cream,23)
   }
   if(f==='sleep')for(let j=0;j<3;j++){
    const a=j*13,b=-23-j*11-q*12
    line(a,b,a+8,b,cream);line(a+8,b,a,b+7,cream);line(a,b+7,a+8,b+7,cream)
   }
  }
 }
 g.restore()
}
