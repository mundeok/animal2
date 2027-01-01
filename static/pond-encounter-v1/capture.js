// The caller owns the outcome. Animation time and skipped frames never roll for a catch.
const pondNet=(()=>{
  'use strict';
  const clamp=v=>Math.max(0,Math.min(1,v)), ease=v=>v*v*(3-2*v), pi=Math.PI;
  function timing(gold){
    const beats=[720,1200,gold?2010:1680];
    return {beats,reveal:beats[2]+430};
  }
  function brush(g){
    function ellipse(x,y,rx,ry,fill,stroke,width=1){
      g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*pi);
      if(fill){g.fillStyle=fill;g.fill()}
      if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
    }
    function line(points,color,width){
      g.beginPath();g.moveTo(...points[0]);for(let j=1;j<points.length;j++)g.lineTo(...points[j]);
      g.strokeStyle=color;g.lineWidth=width;g.stroke();
    }
    return {ellipse,line};
  }
  // Logical pond coordinates, 384 x 256. All the mesh strands attach to the moving rim.
  function hoop(g,front,{nx,ny,angle,fall,swim,radius,crown,lean,master}){

      const {ellipse,line}=brush(g);
      g.save();g.translate(nx,ny);g.rotate(angle);
      const size=.52+.48*fall;g.scale(size,size);
      g.globalAlpha=1-.92*swim;
      const wood='#994b23',ink='#283931',shine=master?'#ffffb5':'#ffdf8e';
      if(!front){
        ellipse(0,0,radius,6,'#14463725',ink,4);
        ellipse(0,0,radius,6,null,'#e3a14b',2);
        g.restore();return;
      }
      g.beginPath();g.moveTo(-radius,0);
      g.bezierCurveTo(-radius+1,crown*.5,-radius*.72+lean,crown,lean,crown);
      g.bezierCurveTo(radius*.72+lean,crown,radius-1,crown*.5,radius,0);
      g.ellipse(0,0,radius,6,0,0,pi);g.closePath();
      g.fillStyle=master?'#ffd32536':'#55d5bb26';g.fill();g.lineWidth=3;g.strokeStyle=ink;g.stroke();
      g.lineWidth=1.5;g.strokeStyle=master?'#ffe16b':'#dcffdc';g.stroke();
      g.save();g.clip();
      // Crossing cords gather at the top and fan out as they meet the ground.
      for(const d of [-1,1])for(let j=-9;j<=9;j++){
        g.beginPath();g.moveTo(j*9+lean,crown-4);
        g.quadraticCurveTo(j*10+lean+d*10,crown*.52,j*12+d*52,8);
        g.lineWidth=1.9;g.strokeStyle='#15454383';g.stroke();
        g.lineWidth=.86;g.strokeStyle='#eeffe6ce';g.stroke();
      }
      g.restore();
      for(const [color,width,up] of [[ink,5,0],[wood,3,0],[shine,1.5,-1]]){
        g.beginPath();g.ellipse(0,up,radius,6,0,0,pi);g.strokeStyle=color;g.lineWidth=width;g.stroke();
      }
      // Bamboo handle, wrapped grip, and the two red ties at the socket.
      const tx=-radius*.8,ty=4;
      g.save();g.translate(tx,ty);g.rotate(-.56);
      for(const [color,width,up] of [[ink,8,0],['#a75322',5.5,0],['#f0a747',3,-1],[shine,1,-2]])
        line([[1,up],[-73,up]],color,width);
      line([[-55,0],[-74,0]],ink,10);line([[-55,0],[-74,0]],'#37746b',6.6);
      for(let k=0;k<4;k++)line([[-57-4*k,-2],[-59-4*k,2]],'#83c9a7',1.5);
      g.fillStyle='#3e2c1f';g.fillRect(-8,-5,12,10);g.fillStyle='#e55e37';g.fillRect(-7,-4,10,8);
      g.fillStyle='#ffbd6c';g.fillRect(-6,-3,8,2);g.fillRect(-4,-4,1,8);g.restore();
      g.restore();
    }
  function draw(g,sprite,at,state){
    const {gold,success,beats,reveal,x,y,w,h}=state;
    const result=at-reveal,free=!success&&result>=0;
    const fall=clamp(at/485),land=clamp((at-485)/190);
    const waterX=207,waterY=132;
    const flight=free?clamp((result-90)/460):0,swim=free?clamp((result-550)/510):0;
    const celebrate=success?clamp(result/565):0;
    const focus=ease(clamp((at-210)/510))*(1-ease(clamp((result-45)/(free?640:490))));
    g.clearRect(0,0,384,256);
    const {ellipse,line}=brush(g);
    function star(cx,cy,r){
      const u=Math.max(1,Math.round(r/3));
      g.fillStyle=gold?'#ffac23':'#ffd557';
      g.fillRect(cx-u,cy-r,u*2,r*2);g.fillRect(cx-r,cy-u,r*2,u*2);
      g.fillStyle='#fffed9';g.fillRect(cx-1,cy-r,2,r*2);g.fillRect(cx-r,cy-1,r*2,2);
      g.fillRect(cx-u,cy-u,2*u,2*u);
    }
    let swing=0,rock=0;
    for(const [k,t] of beats.entries()){
      const f=clamp((at-t)/328),sign=k===1?-1:1;
      if(f>0&&f<1){
        swing=Math.sin(f*2*pi)*Math.sin(f*pi)**.55*sign;
        rock=Math.abs(swing);
        g.save();g.globalAlpha=1-f;
        for(const s of [-1,1])for(let i=0;i<2;i++){
          const px=x+s*(46+f*8),py=y-32+i*10;
          const marks=[[px,py],[px+s*(7+i),py-6+i*5]];
          line(marks,'#473315',3.5);line(marks,'#fffbd5',2);
        }
        g.restore();
      }
    }
    // The rim rolls onto one side. The cloth apex lags the rigid handle.
    const lift=free?Math.sin(pi*clamp(result/540)):0;
    const nx=x-161*(1-fall)+swing*5+lift*39;
    const ny=y+106*(1-fall)-39*4*fall*(1-fall)-Math.sin(pi*land)*2-rock*3-lift*12;
    const angle=.18*swing-.58*(1-fall)+.29*lift;
    const radius=w*.55, crown=-h-5+Math.sin(pi*land)*8+rock*3+(free?25*ease(clamp((result-85)/390)):0);
    const lean=3*swing+lift*6;
    g.lineCap='round';g.lineJoin='round';
    const fx=x+(waterX-x)*flight+4*swing,fy=y+(waterY-y)*flight*flight-4*flight*(1-flight)*17-rock*3;
    if(flight<1)ellipse(fx,y+(waterY-y)*flight,w*.38*(1-flight*.55),3.7,'#1c3c2585');
    if(fall>.8)ellipse(x+lift*31,y+1,radius,6,'#1e331934');
    const net=front=>hoop(g,front,{nx,ny,angle,fall,swim,radius,crown,lean});
    net(false);
    if(flight>0&&swim<1)net(true);
    if(flight<1){
      g.save();
      if(flight>.84){g.beginPath();g.rect(0,0,384,waterY+2-h*clamp((flight-.84)/.16));g.clip()}
      g.translate(Math.round(fx),Math.round(fy));
      if(flight>0)g.rotate(.23*Math.sin(2*pi*flight));
      g.imageSmoothingEnabled=false;g.drawImage(sprite,-w/2,-h,w,h);g.restore();
    }
    if(flight===0)net(true);
    if(fall<1){
      for(let i=0;i<3;i++){
        const px=nx-25-i*6,py=ny-21+i*6;
        line([[px-14,py+4-8*fall],[px,py]],'#fff6c79e',1.4);
      }
    }
    if(land>0&&land<1){
      g.fillStyle='#ffe69d';for(const s of [-1,1])for(let i=0;i<4;i++)
        g.fillRect(x+s*(radius-4+land*(6+i*4)),y-2-Math.sin(land*pi)*(4+i*2),2,2);
    }
    if(gold&&at>beats[1]+360&&at<beats[2]){
      const f=(at-beats[1]-360)/(beats[2]-beats[1]-360);
      g.globalAlpha=Math.sin(pi*f);
      star(x-radius-2,y-h*.53,4);star(x+radius-7,y-h*.83,3);g.globalAlpha=1;
    }
    if(celebrate>0){
      const r=1-(1-celebrate)**3;
      g.globalAlpha=1-celebrate**3;
      ellipse(x,y-h/2,59*r,31*r,null,'#fffed2',2.3*(1-celebrate));
      for(let i=0;i<14;i++){
        const a=i*pi/7+.08,dist=(i%2?57:71)*r;
        star(Math.round(x+Math.cos(a)*dist),Math.round(y-h/2+Math.sin(a)*dist*.44+celebrate**3*10),i%2?3:5);
      }
      g.globalAlpha=1;
    }
    if(free&&flight>.8){
      const f=clamp((result-457)/525);
      g.globalAlpha=1-f**3;
      for(let n=0;n<2;n++){
        const r=clamp(f*1.24-n*.2);
        ellipse(waterX,waterY,4+39*r,1+7*r,null,n?'#88f1d1':'#dcfff3',1.5);
      }
      for(let k=-5;k<=5;k++){
        const px=waterX+k*f*7,py=waterY-Math.sin(f*pi)*(28-(k*k)%19);
        g.fillStyle='#57dfd7';g.fillRect(px,py,3,4);g.fillStyle='#efffff';g.fillRect(px,py,3,2);
      }
      g.globalAlpha=1;
    }
    return 1+.57*focus;
  }

  // A single cancellable clock drives sound, UI, camera and sprite poses.
  function play({stage,gold,success,update,cue,done}){
    const canvas=stage.querySelector('#net-scene'),ctx=canvas.getContext('2d');
    const land=stage.querySelector('.land'),place=stage.querySelector('#place'),sprite=stage.querySelector('#sprite');
    const state={...timing(gold),gold,success};
    function measure(){
      const a=land.getBoundingClientRect(),b=place.getBoundingClientRect();
      state.x=(b.left+b.width/2-a.left)*384/a.width;state.y=(b.bottom-a.top)*256/a.height;
      state.w=Math.round(b.width*384/a.width);state.h=Math.round(b.height*256/a.height);
    }
    stage.classList.add('casting');measure();window.addEventListener('resize',measure);
    return sequence({gold,success,update,cue,done,
      paint:at=>land.style.setProperty('--zoom',draw(ctx,sprite,at,state)),
      cleanup(){
        stage.classList.remove('casting');land.style.removeProperty('--zoom');
        window.removeEventListener('resize',measure);
      }
    });
  }
  function sequence({gold,success,update,cue,done,paint,cleanup=()=>{},tail='water'}){
    const {beats,reveal}=timing(gold);
    const events=[[0,0,'cast'],[485,0,'land'],...beats.map((at,i)=>[at,i+1,'shake'])];
    if(gold)events.splice(4,0,[beats[1]+350,2,'pause']);
    events.push([reveal,3,success?'win':'hop']);
    if(!success&&tail)events.push([reveal+481,3,tail]);
    const end=reveal+(success?565:1060);
    let start=null,frame=0,closed=false;
    function cancel(){
      if(closed)return;
      closed=true;cancelAnimationFrame(frame);
      cleanup();
    }
    function finish(){if(!closed){cancel();done()}}
    function tick(now){
      if(closed)return;
      if(start===null)start=now;
      const at=Math.max(0,now-start);
      if(at>=end)return finish();
      let e;
      while(events.length&&events[0][0]<=at)e=events.shift();
      if(e){update(e[1],e[2]);if(e[2]!=='pause')cue(e[2])}
      paint(at);
      frame=requestAnimationFrame(tick);
    }
    tick(performance.now());
    return {cancel,finish};
  }
  return {draw,play,timing,hoop,sequence};
})();
if(typeof module!=='undefined')module.exports=pondNet;
