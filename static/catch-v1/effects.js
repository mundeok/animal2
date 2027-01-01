// The atlas supplies the habitat, waterline, hero, and animal bounds.
// All props use the same 384 x 256 coordinate space as the pond net.
function catchArt(make,art,net){
  'use strict';
  const unit=v=>Math.max(0,Math.min(1,v)),ease=v=>v*v*(3-2*v),pi=Math.PI;
  const names=['포충망','낚싯대','물고기 떡밥','특제 영양식','마스터 포충망'];
  function rate({boss},hp,master){
    if(master)return boss ? .8 : 1;
    return (boss?(hp<40?62:12):(hp<40?92:22))/100;
  }
  function glow(g,x,y,s){
    const u=Math.ceil(s/3);g.fillStyle='#ffb121';g.fillRect(x-u,y-s,u*2,s*2);g.fillRect(x-s,y-u,s*2,u*2);
    g.fillStyle='#ffffde';g.fillRect(x-.7,y-s,1.4,s*2);g.fillRect(x-s,y-.7,s*2,1.4);
  }
  function line(g,pts,color,width){
    g.beginPath();g.moveTo(...pts[0]);for(let j=1;j<pts.length;j++)g.lineTo(...pts[j]);
    g.strokeStyle=color;g.lineWidth=width;g.stroke();
  }
  function oval(g,x,y,w,h,fill,stroke){
    g.beginPath();g.ellipse(x,y,w,h,0,0,2*pi);
    if(fill){g.fillStyle=fill;g.fill()}
    if(stroke){g.lineWidth=1;g.strokeStyle=stroke;g.stroke()}
  }
  function rod(g,tx,ty,fall,swing,under){
    const tipX=98+55*fall,tipY=130-84*fall+9*swing,ink='#212f30';
    g.beginPath();g.moveTo(tipX,tipY);g.quadraticCurveTo((tipX+tx)/2,ty-8,tx,ty-10);
    g.lineWidth=2;g.strokeStyle='#223d42bb';g.stroke();g.lineWidth=.9;g.strokeStyle='#efffff';g.stroke();
    const pole=[[99,192],[tipX-24,tipY+32],[tipX-11,tipY+10],[tipX,tipY]];
    line(g,pole,ink,4);line(g,pole,'#ffbc55',1.85);line(g,[pole[0],[105,174]],ink,6);
    oval(g,110,176,5,5,'#afebde',ink);oval(g,110,176,2,2,ink);
    if(!under&&fall===1)oval(g,tx,ty,16+3*swing,3,null,'#e6ffff');
    g.save();g.translate(tx,ty);g.rotate(.45*swing);
    line(g,[[0,3],[0,-24]],ink,3);line(g,[[0,3],[0,-24]],'#ffdd80',1.2);
    oval(g,0,-9,6,10,ink);oval(g,0,-9,4.5,8.4,'#fff5cf');
    oval(g,0,-13,4.5,4.5,'#fb4a35');g.fillStyle='white';g.fillRect(-2.5,-15,2,3);
    g.restore();
  }
  function food(g,x,y,fish,swing){
    const ink='#352c21';
    g.save();g.translate(x,y);g.rotate(swing*.19);
    oval(g,0,2,17,3,'#30282166');
    oval(g,0,-5,16,8,ink);oval(g,0,-5,14,6.4,fish?'#409aa8':'#e78c39');
    oval(g,0,-8,15,5,'#ffebad',ink);oval(g,0,-8,12.5,3,'#694029');
    if(fish){
      for(const [color,w] of [[ink,3],['#65bcd6',1]]){
        line(g,[[-5,-13],[-13,-19],[-12,-9],[-5,-13]],color,w);
      }
      oval(g,1,-14,10,5.7,'#7ad9eb',ink);oval(g,1,-12,8,2.8,'#e4fcf9');
      g.fillStyle=ink;g.fillRect(5,-16,2,2);g.fillRect(-3,-17,1.2,4);g.fillRect(0,-17,1.2,4);
    }else{
      for(const [dx,dy,c] of [[-6,-13,'#ff8050'],[5,-13,'#ffb533'],[-1,-10,'#e25235']]){
        oval(g,dx,dy,5.8,5.5,c,ink);g.fillStyle='#fff3a7';g.fillRect(dx-3,dy-3,2,2);
      }
      line(g,[[-5,-20],[0,-16],[5,-22]],ink,4);line(g,[[-5,-20],[0,-16],[5,-22]],'#89d561',2);
    }
    g.restore();
  }
  function tint(sprite){
    const g=sprite.getContext('2d'),pixels=g.getImageData(0,0,sprite.width,sprite.height),d=pixels.data;
    for(let i=0;i<d.length;i+=4){
      const l=.27*d[i]+.63*d[i+1]+.1*d[i+2];
      if(!d[i+3]||l<25)continue;
      d[i]=l*1.59+10;d[i+1]=l*1.12-9;d[i+2]=Math.max(16,l*.15,(l-180)*2.5);
    }
    g.putImageData(pixels,0,0);
  }
  async function prepare(region,actor,girl,night,gold){
    const {base,bg,img,b,wet,sy,level,dive,key}=await art.encounter(region,actor,girl,night,true);
    const sprite=make(Math.round(b.w),Math.round(b.h)),g=sprite.getContext('2d');
    const [l,t,w,h]=actor.visibleRectPx;
    if(actor.flipX){g.translate(sprite.width,0);g.scale(-1,1)}
    g.imageSmoothingQuality='high';g.drawImage(img,l,t,w,h,0,0,sprite.width,sprite.height);
    if(gold)tint(sprite);
    const water=!!level||wet||dive||actor.type==='swim',air=actor.type==='air'||['제비','갈매기','참새','부엉이','펠리컨','독수리','앵무새'].includes(actor.name);
    const ground=actor.type==='ground',burrow=region.id==='underground'&&!air;
    return {base,bg,sprite,wet,level,dive,key,water,air,ground,burrow,sy:sy*.4,gold,night,
      frog:actor.name==='개구리',type:actor.type,x:(b.x+b.w/2)*.4,y:(b.y+b.h)*.4,w:b.w*.4,h:b.h*.4};
  }
  // Draw behind the animal so its markings and the waterline stay readable.
  function arrival(g,{x,y,w,h,gold},t){
    const cy=y-h/2,r=Math.max(w,h)*.52+9;
    const strength=ease(unit(t*7))*ease(unit((1-t)*3));
    g.save();
    g.translate(x,cy);
    g.globalAlpha=strength;
    const light=g.createRadialGradient(0,0,0,0,0,r*2.3);
    light.addColorStop(0,gold?'#fffcac':'#afffff');
    light.addColorStop(.45,gold?'#ffbd4566':'#3673d15e');
    light.addColorStop(1,gold?'#53211245':'#100f42a8');
    g.fillStyle=light;g.fillRect(-x,-cy,384,256);
    if(gold){
      g.save();
      g.rotate(.4*t);
      for(let i=0;i<18;i++){
        g.rotate(pi/9);
        const len=r*(i%2?1.65:2.5),width=len*.085;
        const ray=g.createLinearGradient(0,0,len,0);
        ray.addColorStop(0,'#fffaccaa');ray.addColorStop(1,'#ffe07600');g.fillStyle=ray;
        g.beginPath();g.moveTo(0,0);g.lineTo(len,-width);g.lineTo(len,width);g.fill();
      }
      g.restore();
    }else{
      for(const delay of [0,.22]){
        const f=unit((t-delay)/.64);
        g.globalAlpha=strength*Math.sin(pi*f);
        const size=r*(.65+.94*(1-(1-f)**2));
        for(let k=0;k<4;k++){
          const a=k*pi/2+f*.55;
          g.beginPath();g.arc(0,0,size,a,a+1.32);
          g.strokeStyle='#544bb6';g.lineWidth=4;g.stroke();
          g.strokeStyle='#adfffc';g.lineWidth=1.8;g.stroke();
        }
      }
    }
    for(let i=0;i<18;i++){
      const f=unit((t-(i*7%11)*.036)/.59);
      if(f===0||f===1)continue;
      const a=i*pi/9+(gold?0:.32*f),pulse=Math.sin(pi*f);
      const dist=r*(.72+(gold ? .68 : .90)*Math.sqrt(f));
      const px=Math.round(Math.cos(a)*dist),py=Math.round(Math.sin(a)*dist-(gold?f*17:0));
      g.globalAlpha=strength*pulse;
      const s=Math.ceil((i%3?4:7)*pulse);
      if(gold)glow(g,px,py,s);
      else{
        for(let j=-s;j<=s;j++){
          const half=Math.floor((s-Math.abs(j))*.66);
          g.fillStyle='#553990';g.fillRect(px-half-1,py+j,half*2+3,1);
          g.fillStyle=j<0?'#f5f8ff':'#b88bff';g.fillRect(px-half,py+j,half*2+1,1);
        }
      }
    }
    g.restore();
  }
  function render(canvas,p,tool,success,at=-1,intro=null){
    const {base,bg,sprite,wet,level,dive,water,air,ground,burrow,sy,gold,night,x,y,w,h}=p;
    const g=canvas.getContext('2d'),{beats,reveal}=net.timing(gold),live=at>=0;
    const time=at-reveal,lose=live&&!success&&time>=0,escaped=lose?unit((time-70)/760):0;
    const vanish=lose?ease(unit((escaped-.42)/.51)):0,won=success?unit(time/565):0;
    const fall=unit(at/485),impact=Math.sin(pi*unit((at-485)/190));
    const catching=tool===0||tool===4,rodUse=tool===1;
    const focus=ease(unit((at-200)/520))*(1-ease(unit((time-45)/(lose?650:480))));
    const zoom=1+focus*Math.min(.55,68/w),clamp=(a,lo,hi)=>Math.max(lo,Math.min(hi,a));
    const mx=clamp(212-x*zoom,384*(1-zoom),0),my=clamp(112-(y-h*.5)*zoom,256*(1-zoom),0);
    g.save();g.setTransform(canvas.width/384,0,0,canvas.height/256,0,0);
    g.translate(mx,my);g.scale(zoom,zoom);g.lineCap=g.lineJoin='round';
    g.drawImage(base,0,0,384,256);
    if(intro!==null)arrival(g,p,intro);
    let swing=0,count=0;
    for(let i=0;i<3;i++){
      const f=unit((at-beats[i])/328);
      count+=ease(f);
      if(f>0&&f<1)swing=Math.sin(f*pi*2)*Math.sin(pi*f)**.55*(i===1?-1:1);
    }
    const rock=Math.abs(swing),lift=lose?Math.sin(pi*unit(time/540)):0;
    const radius=Math.min(91,Math.max(w*.6+4,h*.53,24)),baseY=(level||wet)?sy:y;
    const top=y-h,nx=x-161*(1-fall)+swing*5+lift*33;
    const ny=baseY+106*(1-fall)-39*4*fall*(1-fall)-impact*2-rock*3-lift*Math.min(12,top*.25);
    const rim={nx,ny,angle:.18*swing-.58*(1-fall)+.29*lift,fall,swim:vanish,
      radius,crown:-(baseY-top)-6+impact*5+rock*2+(lose?ease(unit(time/450))*h*.32:0),lean:swing*3+lift*6,master:tool===4};
    const step=catching?0:count*Math.min(5,w*.064);
    const ax=x+(catching?4:-4)*swing-step-escaped*(water?43:burrow?11:air?93:53);
    const hop=air?Math.sin(pi*escaped)*Math.min(26,top*.6):ground?Math.abs(Math.sin(2*pi*escaped))*6:0;
    const ay=y-(catching?3:1)*rock+(water?vanish*h*.4:burrow?vanish*h*.85:0)-hop;
    const startX=clamp(x-w*.52-20,143,243),startY=clamp(baseY-3,65,192);
    const tx=93+(startX-93)*fall+swing*3,ty=180+(startY-180)*fall-4*fall*(1-fall)*50+rock*(rodUse?8:2);
    if(live&&catching&&vanish<1){net.hoop(g,false,rim);if(escaped>0)net.hoop(g,true,rim)}
    g.save();g.globalAlpha=1-vanish;
    if(ground||p.type==='air')oval(g,ax,sy,w*.455,Math.min(w*.075,5.4),'#19271750');
    if(wet||burrow){g.beginPath();g.rect(0,0,384,wet?sy:baseY+2);g.clip()}
    g.imageSmoothingEnabled=false;g.drawImage(sprite,ax-w/2,ay-h,w,h);
    g.restore();
    if(level&&vanish<1){
      g.save();g.scale(.4,.4);
      art.surface(g,{x:(ax-w/2)*2.5,y:(y-h)*2.5,w:w*2.5,h:h*2.5},bg,level);g.restore();
    }
    if((wet||level)&&vanish<1)art.ripple(g,ax,sy,w*(1-vanish));
    if(night){g.fillStyle=p.key==='night'?'#283e771e':'#13235b6b';g.fillRect(0,0,384,256)}
    if(live&&vanish<1){
      g.save();g.globalAlpha=1-vanish;
      if(catching){if(!escaped)net.hoop(g,true,rim)}
      else if(rodUse)rod(g,tx,ty,fall,swing,dive);
      else food(g,tx,ty,tool===2,swing);
      g.restore();
    }
    if(rock>.26){
      const px=catching?x:tx,py=catching?Math.max(19,baseY+rim.crown*.5):ty-16;
      for(const s of [-1,1])for(const dy of [0,6]){
        const edge=px+s*((catching?radius:18)+4*rock);
        const marks=[[edge,py+dy],[edge+6*s,py+dy-5]];
        line(g,marks,'#382518',3);line(g,marks,'#ffffcc',1.5);
      }
    }
    if(gold&&!lose){
      const pause=at>beats[1]+328&&at<beats[2];
      for(let i=0;i<4;i++)glow(g,ax+(i%2?1:-1)*w*.53,top+h*(i<2?.19:.79),pause?5:2.8);
    }
    if(won>0){
      const radius=1-(1-won)**3;g.globalAlpha=1-won**3;
      for(let i=0;i<14;i++){
        const a=i*pi/7+.15,d=(i%2 ? .84 : 1)*radius;
        glow(g,ax+Math.cos(a)*d*(w*.53+17),ay-h*.5+Math.sin(a)*d*(h*.55+12),i%2?3:5);
      }
      g.globalAlpha=1;
    }
    if(lose&&time>=290){
      const f=unit((time-290)/760);g.globalAlpha=Math.sin(f*pi);
      const cx=x-(air?58:water?30:17),cy=water?baseY:air?y-h/2:y;
      if(water&&!dive)oval(g,cx,cy,4+33*f,1+6*f,null,'#d8ffff');
      for(let k=-4;k<=4;k++){
        const dx=cx+k*7*f,dy=cy-Math.sin(pi*f)*(8+(k*k)%17);
        if(water)oval(g,dx,dy,2,2,'#79ccd590','#e0ffff');
        else {g.fillStyle=air?'#fffaca':'#dba963';g.fillRect(dx,dy,3,2)}
      }
    }
    g.restore();
  }
  function photo(out,frame,p){
    const crop=Math.min(248,Math.max(99,p.w*1.28,p.h*1.74)),height=crop*190/248;
    const left=Math.max(0,Math.min(p.x-crop/2,384-crop)),top=Math.max(0,Math.min(p.y-p.h/2-height/2,256-height));
    out.getContext('2d').drawImage(frame,left*2.5,top*2.5,crop*2.5,height*2.5,0,0,248,190);
  }
  return {names,rate,prepare,render,photo};
}
if(typeof module!=='undefined')module.exports=catchArt;
