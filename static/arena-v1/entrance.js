// Visual only. The caller owns the battle, audio, and turn timing.
window.LeaderEntrance=(()=>{
  'use strict';
  const themes={
    garden:['화단','장수하늘소','#ff749c','#fff4bd','petal'],
    underground:['땅속','맹꽁이','#e48d40','#ffe4a1','stone'],
    pond:['연못','황쏘가리','#39cdaa','#dbffed','drop'],
    desert:['사막','설표범','#ff9837','#ffefa8','sand'],
    polar:['극지','일각고래','#71dcff','#f1feff','snow'],
    sea:['바다','흰수염고래','#329bf9','#ccffff','foam'],
    deepsea:['바닷속','돌고래','#937aff','#a5ffff','bubble'],
    jungle:['열대우림','수마트라 호랑이','#88c73c','#fff792','leaf'],
    forest:['숲','반달가슴곰','#e99e39','#fff799','spark']
  };
  const marks={
    petal:['.aa.a','ahhaa','ahhaa','.aaa.','..a..'],
    stone:['.hhh.','haaaa','aaaaa','.aaa.'],
    drop:['..h..','.hah.','haaaa','haaaa','.aaa.'],
    sand:['...hhh','.aaaa.','aa....'],
    snow:['..h..','.aha.','hhhhh','.aha.','..h..'],
    foam:['..hhh.','.hh..h','ha....','aa..a.','.aaa..'],
    bubble:['..aa..','.ah.a.','ah...a','a....a','.a..h.','..ah..'],
    leaf:['....aa','..aaha','.aaha.','.aha..','ah....'],
    spark:['..a..','..h..','ahhha','..h..','..a..']
  };
  const active=new WeakMap(),reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function signature(g,kind,t,x,y,r,accent,light){
    g.save();g.translate(x,y);g.globalAlpha*=.87;
    const p=clamp((t-.09)*2.6),TAU=2*Math.PI;
    function stroke(points,w,color){
      g.beginPath();g.moveTo(...points[0]);
      for(const [a,b] of points.slice(1))g.lineTo(a,b);
      g.strokeStyle=color;g.lineWidth=w;g.stroke();
    }
    if(kind==='leaf'){
      // Three staggered claw trails.
      for(let i=-1;i<=1;i++){
        const v=clamp((t-.14-.065*i)*3.7);
        if(!v)continue;
        g.beginPath();g.moveTo(r*(.72+i*.28),-r*1.42);
        g.lineTo(r*(.72+i*.28-.65*v),r*(-1.42+1.43*v));
        g.lineTo(r*(.72+i*.28-1.93*v),r*(-1.42+2.24*v));
        g.lineTo(r*(.72+i*.28-.94*v),r*(-1.42+1.2*v));
        g.closePath();g.fillStyle='#fff2a0';g.strokeStyle='#f78429';g.lineWidth=2;g.stroke();g.fill();
      }
    }else if(kind==='snow'){
      for(let i=-240;i<=130;i+=3){
        const v=Math.sin(i*.038+5*t),top=-r*(1.32+.28*v);
        const band=g.createLinearGradient(0,top-49,0,top);
        band.addColorStop(0,'#7847fa00');band.addColorStop(.65,'#7a9aff88');band.addColorStop(1,'#8effca');
        g.fillStyle=band;g.fillRect(i,top-49,3,49);
      }
    }else if(kind==='foam'||kind==='drop'){
      for(let j=0;j<3;j++){
        const a=r*(.36+j*.36+p*.42);
        g.beginPath();g.ellipse(0,r*.54,a,a*.24,0,0,TAU);
        g.strokeStyle=j===1?light:accent;g.lineWidth=3;g.stroke();
      }
    }else if(kind==='stone'){
      for(let i=-3;i<=3;i++){
        const dx=i*r*.54*p;
        stroke([[0,r*.52],[dx*.55,r*.66],[dx*.6-5,r*.75],[dx,r*(.9+.09*(i%2))]],4,'#56301e');
      }
    }else if(kind==='petal'){
      for(let i=0;i<8;i++){
        g.rotate(TAU/8);g.beginPath();g.ellipse(0,r*.72*p,r*.29*p,r*.57*p,0,0,TAU);
        g.strokeStyle='#ffe6ef';g.lineWidth=2;g.stroke();
      }
    }else if(kind==='spark'){
      g.beginPath();g.arc(0,0,r*1.02,-2.8,-2.8+4.7*p);g.strokeStyle='#fff6a4';g.lineWidth=4;g.stroke();
      g.beginPath();g.arc(0,0,r*1.12,-2.8,-2.8+3.4*p);g.strokeStyle=accent;g.lineWidth=2;g.stroke();
    }else if(kind==='sand'){
      for(let i=0;i<3;i++){
        g.beginPath();g.ellipse(0,r*(.54-i*.45),r*(.65+i*.31)*p,r*.23,-.16,5*t+i,5*t+i+4.4);
        g.strokeStyle=i===1?light:accent;g.lineWidth=3;g.stroke();
      }
    }else if(kind==='bubble'){
      for(let i=0;i<9;i++){
        const f=(t+i*.41)%1;
        g.beginPath();g.arc(Math.cos(i*3.8)*r*1.18,r*(1-2.6*f),2+7*f,0,TAU);
        g.strokeStyle=light;g.lineWidth=1.6;g.stroke();
      }
    }
    g.restore();
  }
  const clamp=n=>Math.max(0,Math.min(1,n));
  function play(stage,area,name,rate=1){
    active.get(stage)?.();
    const theme=themes[area],spot=stage.querySelector('.tb-spot[data-side="1"]');
    if(!theme||name!==theme[1]||!spot||spot.parentNode!==stage||!stage.clientHeight)return false;
    const [place,,accent,light,kind]=theme;
    const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
    const W=canvas.width=360,H=canvas.height=Math.round(360*stage.clientHeight/stage.clientWidth);
    const x=(spot.offsetLeft+spot.offsetWidth/2)*W/stage.clientWidth;
    const y=(spot.offsetTop+spot.offsetHeight*.6)*H/stage.clientHeight;
    const R=spot.offsetWidth*W/stage.clientWidth*.63;
    canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated';
    canvas.setAttribute('aria-hidden','true');
    // Keep the title in the empty upper left, away from the incoming animal.
    const banner=document.createElement('div');
    banner.className='leader-ribbon';banner.style.setProperty('--accent',accent);
    banner.setAttribute('aria-hidden','true');
    const label=document.createElement('span'),title=document.createElement('strong');
    label.textContent=place+' 대장';title.textContent=name;
    banner.append(label,title);
    stage.insertBefore(canvas,spot);stage.append(banner);
    const quiet=reduce.matches,ms=900/(rate===.5 ? .5 : 1);
    let frame,timeout;
    function stop(){
      cancelAnimationFrame(frame);clearTimeout(timeout);
      canvas.remove();banner.remove();active.delete(stage);
    }
    active.set(stage,stop);
    function paint(t){
      const progress=1-(1-clamp(t*1.65))**3;
      const fade=clamp((1-t)*4);
      banner.style.opacity=fade;
      banner.style.transform='translateX('+(-110*(1-progress))+'%)';
      g.clearRect(0,0,W,H);
      g.globalAlpha=fade*clamp(t*9);
      const aura=g.createRadialGradient(x,y,0,x,y,R*1.72);
      aura.addColorStop(0,light);aura.addColorStop(.5,accent+'92');aura.addColorStop(1,'#050f2b85');
      g.fillStyle=aura;g.fillRect(0,0,W,H);
      g.save();g.translate(x,y);
      for(let i=0;i<18;i++){
        g.rotate(Math.PI/9);
        const length=R*progress*(i%2?1.25:1.8);
        g.fillStyle=light+'61';g.beginPath();g.moveTo(0,0);
        g.lineTo(length,-3);g.lineTo(length*.77,3);g.fill();
      }
      g.restore();
      signature(g,kind,t,x,y,R,accent,light);
      for(let i=0;i<32;i++){
        const f=clamp((t-(i%5)*.045)/.8),angle=i*2.4;
        const d=R*(.34+(.65+i%4*.17)*(1-(1-f)**2));
        let px=x+d*Math.cos(angle),py=y+d*Math.sin(angle);
        if(['drop','foam','stone'].includes(kind))py=y+R*.53-Math.sin(Math.PI*f)*R*(.75+i%5*.16);
        if(kind==='bubble')py=y+R*(1-2.4*f)+R*.35*Math.sin(angle);
        if(['petal','snow','leaf'].includes(kind)){px+=7*Math.sin(7*f+i);py+=R*.48*f*f}
        if(kind==='sand')px-=f*R*.7;
        const size=i%4===0?2:1;
        g.globalAlpha=fade*clamp(f*6)*clamp((1-f)*4);
        marks[kind].forEach((row,j)=>{
          for(let k=0;k<row.length;k++)if(row[k]!=='.'){
            g.fillStyle=row[k]==='a'?accent:light;
            g.fillRect(Math.round(px)+k*size,Math.round(py)+j*size,size,size);
          }
        });
      }
    }
    if(quiet){canvas.remove();timeout=setTimeout(stop,ms);return true}
    const start=performance.now();
    function tick(now){
      const t=clamp((now-start)/ms);
      if(t===1||!stage.isConnected||reduce.matches){stop();return}
      paint(t);frame=requestAnimationFrame(tick);
    }
    tick(start);timeout=setTimeout(stop,ms);
    return true;
  }
  return {play,stop:stage=>active.get(stage)?.()};
})();
