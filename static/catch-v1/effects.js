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
  // One texel per stitch. Keep the moving gear separate from the full-size habitat.
  const palette={x:'#262338',D:'#49355e',v:'#8155c7',V:'#c49bff',y:'#ffef92',a:'#ffb83d',
    o:'#c56324',r:'#ed4935',p:'#ff9375',w:'#fff9df',s:'#ffdf9b',b:'#85e1ec',B:'#3693ba',
    t:'#1d5967',T:'#30ab95',l:'#b8ef59',g:'#519333',m:'#78412e'};
  const bowl=['..xxxxxxxxxxxxxxx..','.xwssssssssssssswx.','xwsmmmmmmmmmmmmmswx',
    'xsyyyyyyyyyyyyyyysx','.xxaaaaaaaaaaaaaxx.','..xwbbbbbbbbbbBBx..','...xBTtttttttTBx...',
    '....xtBBBBBBBtx....','.....xxxxxxxxx.....'];
  const stamps=[
    ['......xxxxxxx....','....xxwwwwwwwxx..','...xwbxbxbxbxbwx.','...xbwbbbbbbbwbx.',
     '...xwwxbxbxbxwwx.','....xbwbbbbbwbx..','.....xxwwwwwxx...','......xrrrrxx....','.....xayxxx......',
     '....xayx.........','...xayx..........','..xTtx...........','.xTtx............','..xx.............'],
    ['.........xxxx....','.......xxayxx....','......xayx.wx....','.....xayx..wx....','....xayx...wx....',
     '....xyx....wx....','...xax....xxx....','...xyx...xprrx...','..xax....xrrrx...','..xyxxx..xwwwx...',
     '.xaxwbx...xxx....','.xtxBtx....a.....','xTtxxx...........','xxx..............'],
    ['.........xxx.......','........xBBxx......','.xx...xxbbbbbxx....','.xBx.xBwwbbbbbbx...',
     '.xbbxBbbBbbBbxbbx..','..xBbbbbBbbBbwwwx..','.xBBxwwwwwwwwwwx...','.xxx.xxbbbbbbxx....',
     '.......xxxxxx......'],
    ['.........xxxx......','.....xx.xglgx......','....xlggxggx.......','.....xxgx.xx.......',
     '...xxxx.xxxxxx.....','..xwprrxxwyyaax....','..xprrxxxxyaaox....','..xrrxwprrxoox.....',
     '...xxxprrrxxx......','.....xrrrox........','......xxxx.........'],
  ];
  const stampCache=new Map();
  function stamp(k){
    if(stampCache.has(k))return stampCache.get(k);
    const rows=stamps[k===4?0:k],dish=k===2||k===3;
    const image=make(dish?19:17,dish?rows.length+5:14),c=image.getContext('2d');
    function paint(lines,y0,swap){
      lines.forEach((row,y)=>[...row].forEach((key,x)=>{
        if(key==='.')return;
        c.fillStyle=palette[swap[key]||key];c.fillRect(x,y+y0,1,1);
      }));
    }
    if(dish)paint(bowl,rows.length-4,k===3?{b:'a',B:'o',t:'m',T:'y'}:{});
    paint(rows,0,k===4?{b:'V',w:'y',r:'v',T:'v',t:'D'}:{});
    stampCache.set(k,image);return image;
  }
  function icon(k){
    const image=stamp(k),c=make(19,19);
    c.getContext('2d').drawImage(image,(19-image.width)>>1,(19-image.height)>>1);
    c.style.cssText='width:1.55em;height:1.55em;image-rendering:pixelated;flex:none';
    c.setAttribute('aria-hidden','true');return c;
  }
  function thread(c,x,y,u,v,color,width=1){
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
    c.fillStyle=palette[color]||color;
    for(let i=0;i<=n;i++)c.fillRect(Math.round(x+(u-x)*i/n)-(width>>1),Math.round(y+(v-y)*i/n)-(width>>1),width,width);
  }
  // Cache the woven dome during the shake. Its tilt follows the existing rim physics.
  let fabric,pattern;
  function mesh(r,h,master){
    const key=[r,h,master].join('/');
    if(key===pattern)return fabric;
    pattern=key;fabric=make(2*r+5,h+9);
    const c=fabric.getContext('2d'),light=master?'#ffe78fbd':'#d3fff8b5';
    c.translate(r+2,h+2);
    for(let y=-h;y<=4;y++){
      const half=Math.round(r*Math.sqrt(1-(y/(y<0?h:4))**2));
      c.fillStyle=master?'#8f59dc22':'#41d4c01c';c.fillRect(-half,y,2*half+1,1);
      for(let x=-half;x<=half;x++){
        const dx=Math.round(x*(1-.22*y/h)),dy=Math.round(y*.8);
        if((dx+dy)%13&&(dx-dy)%13)continue;
        c.fillStyle=master?'#41225277':'#0a394775';c.fillRect(x,y+1,1,1);
        c.fillStyle=light;c.fillRect(x,y,1,1);
      }
    }
    for(const [size,color] of [[3,'x'],[1,master?'y':'b']]){
      let x=-r,y=0;
      for(let i=1;i<=96;i++){
        const u=-r*Math.cos(pi*i/96),v=-h*Math.sin(pi*i/96);
        thread(c,x,y,u,v,color,size);x=u;y=v;
      }
    }
    return fabric;
  }
  function hoop(g,front,{nx,ny,radius,crown,angle,fall,swim,master,lean}){
    const r=Math.round(radius/1.5),h=Math.round(-crown/1.5),scale=(.52+.48*fall)*1.5;
    g.save();g.translate(nx,ny);g.rotate(angle);g.scale(scale,scale);
    g.imageSmoothingEnabled=false;g.globalAlpha=1-.92*swim;
    if(front){
      g.save();g.transform(1,0,-lean/(h*1.5),1,0,0);
      g.drawImage(mesh(r,h,master),-r-2,-h-2);g.restore();
    }
    for(const [width,color,offset] of [[4,'x',0],[2,master?'v':'o',0],[1,master?'y':'s',-1]]){
      for(let x=-r;x<=r;x++){
        const y=Math.round((front?4:-4)*Math.sqrt(1-(x/r)**2));
        g.fillStyle=palette[color];g.fillRect(x-(width>>1),y+offset-(width>>1),width,width);
      }
    }
    if(front){
      g.translate(-Math.round(r*.8),3);g.rotate(-.56);
      const block=(x,y,w,h,k)=>{g.fillStyle=palette[k];g.fillRect(x,y,w,h)};
      block(-50,-3,52,6,'x');block(-48,-2,47,4,master?'v':'o');
      block(-46,-2,45,2,master?'V':'a');block(-46,-2,45,1,master?'y':'s');
      block(-51,-4,17,8,'x');block(-50,-3,15,6,master?'D':'t');
      for(let i=-49;i<-35;i+=4)thread(g,i,-2,i+2,2,master?'V':'T',2);
      for(const x of [-36,-10,-4]){
        block(x,-3,3,6,'m');block(x,-3,2,5,'a');block(x,-3,2,1,'w');
      }
      block(-6,-4,9,8,'x');block(-5,-3,7,6,master?'v':'r');block(-5,-3,7,2,master?'V':'p');
      block(-3,-2,3,4,'a');block(-3,-2,3,2,'w');
      if(master){block(-2,-6,1,12,'y');block(-7,-1,11,2,'y');block(-3,-1,3,2,'w')}
    }
    g.restore();
  }
  let poleLayer;
  function rod(g,tx,ty,fall,swing,under,S){
    const pw=Math.ceil(Math.max(S,384)/1.5);
    if(poleLayer?.width!==pw)poleLayer=make(pw,171);
    const c=poleLayer.getContext('2d'),x=(98+55*fall)/1.5,y=(130-84*fall+9*swing)/1.5;
    c.clearRect(0,0,pw,171);
    for(const [color,size] of [['#173343aa',2],['w',1]]){
      let u=x,v=y;
      for(let i=1;i<=20;i++){
        const f=i/20,a=x+(tx/1.5-x)*f,b=y+(ty/1.5-8-y)*f*(2-f);
        thread(c,u,v,a,b,color,size);u=a;v=b;
      }
    }
    for(const [color,size] of [['x',4],['a',2],['y',1]]){
      thread(c,69,117,x-12,y+15,color,size);thread(c,x-12,y+15,x,y,color,size);
    }
    thread(c,66,128,69,117,'x',6);thread(c,66,128,69,117,'t',3);
    for(const [k,n] of [['x',9],['B',7],['b',5],['x',3]]){
      c.fillStyle=palette[k];c.fillRect(73-(n>>1),117-(n>>1),n,n);
    }
    if(!under&&fall===1)oval(g,tx,ty,16+3*swing,3,null,'#e6ffff');
    g.save();g.imageSmoothingEnabled=false;g.drawImage(poleLayer,0,0,pw*1.5,256.5);
    g.translate(tx,ty);g.rotate(.45*swing);g.scale(1.5,1.5);
    thread(g,0,-17,0,2,'x',3);thread(g,0,-17,0,2,'a');
    for(let j=-5;j<=5;j++){
      const n=Math.min(4,6-Math.abs(j));
      g.fillStyle=palette.x;g.fillRect(-n,-7+j,n*2+1,1);
      g.fillStyle=palette[j<0?'r':j===0?'o':j<4?'w':'s'];g.fillRect(1-n,-7+j,n*2-1,1);
    }
    g.fillStyle='white';g.fillRect(-2,-10,2,2);g.restore();
  }
  function food(g,x,y,k,swing){
    const dish=stamp(k);
    g.save();g.translate(x,y);g.rotate(swing*.19);
    oval(g,0,2,18,3,'#30282166');
    g.imageSmoothingEnabled=false;g.scale(2,2);g.drawImage(dish,-9,1-dish.height);g.restore();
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
  // width 960 is the original 3 by 2 scene; the game passes the shape of its battle screen.
  async function prepare(region,actor,girl,night,gold,width=960){
    const {base,bg,img,b,wet,sy,level,dive,key,W}=await art.encounter(region,actor,girl,night,true,width);
    const sprite=make(Math.round(b.w),Math.round(b.h)),g=sprite.getContext('2d');
    const [l,t,w,h]=actor.visibleRectPx;
    if(actor.flipX){g.translate(sprite.width,0);g.scale(-1,1)}
    g.imageSmoothingQuality='high';g.drawImage(img,l,t,w,h,0,0,sprite.width,sprite.height);
    if(gold)try{tint(sprite)}catch(_){ // some viewers do not let a page read pixels back
      g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='#ffb121aa';g.fillRect(0,0,sprite.width,sprite.height);
    }
    const water=!!level||wet||dive||actor.type==='swim',air=actor.type==='air'||['제비','갈매기','참새','부엉이','펠리컨','독수리','앵무새'].includes(actor.name);
    const ground=actor.type==='ground',burrow=region.id==='underground'&&!air;
    return {S:W*.4,hand:region.feet[0]*W*.4+14,base,bg,sprite,wet,level,dive,key,water,air,ground,burrow,sy:sy*.4,gold,night,
      name:actor.name,motion:behavior(actor.name,actor.type),frog:actor.name==='개구리',type:actor.type,x:(b.x+b.w/2)*.4,y:(b.y+b.h)*.4,w:b.w*.4,h:b.h*.4};
  }
  // Draw behind the animal so its markings and the waterline stay readable.
  function arrival(g,{x,y,w,h,gold,S},t){
    const cy=y-h/2,r=Math.max(w,h)*.52+9;
    const strength=ease(unit(t*7))*ease(unit((1-t)*3));
    g.save();
    g.translate(x,cy);
    g.globalAlpha=strength;
    const light=g.createRadialGradient(0,0,0,0,0,r*2.3);
    light.addColorStop(0,gold?'#fffcac':'#afffff');
    light.addColorStop(.45,gold?'#ffbd4566':'#3673d15e');
    light.addColorStop(1,gold?'#53211245':'#100f42a8');
    g.fillStyle=light;g.fillRect(-x,-cy,S,256);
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
  function behavior(name,type){
    if(type==='air')return 'fly';
    if(type==='surface')return 'float';
    if(['개구리','맹꽁이','토끼','메뚜기','참새','짱뚱어'].includes(name))return 'jump';
    if(['조개','불가사리','다슬기'].includes(name))return 'still';
    if(['해파리','오징어'].includes(name))return 'pulse';
    if(['붕어','피라냐','황쏘가리','미꾸라지'].includes(name))return 'fish';
    if(type==='swim')return 'swim';
    if(['게','개미','무당벌레','거미','달팽이','지렁이','땅강아지'].includes(name))return 'crawl';
    return type==='branch'?'perch':'rest';
  }
  // The reference point is the feet on land and the waterline for surface animals.
  function pose(p,time){
    const {motion,name,w,h,x,y,level,S}=p;
    const t=time/1000,beat=Math.sin(t*2.8),room=Math.max(0,Math.min(S-x-w/2,x-w/2)-2);
    let dx=0,dy=0,stretch=1,width=1;
    switch(motion){
      case 'fly':
        dx=Math.min(room,11)*Math.sin(t*2.4);
        dy=5*Math.sin(t*4.3)+2*Math.sin(t*7);

        break;
      case 'jump':{
        const f=(t+.68)%(name==='참새'?2.3:3.9),u=unit((f-1)/.49);
        const squat=Math.sin(pi*unit((f-.78)/.22))+Math.sin(pi*unit((f-1.49)/.19));
        dy=-Math.min(22,h*.34)*4*u*(1-u);
        stretch=1-.085*squat+.013*beat;
        break;
      }
      case 'fish':case 'float':case 'swim':
        dx=Math.min(room,motion==='float'?5:12)*Math.sin(t*1.36);
        dy=(p.wet||level?1.6:4)*Math.sin(t*2.7);
        break;
      case 'pulse':
        dx=Math.min(room,5)*Math.sin(t*1.4);
        dy=-6*beat;width=1-.07*beat;stretch=1+.045*beat;
        break;
      case 'crawl':
        dx=Math.min(room,6)*Math.sin(t*(name==='달팽이' ? .42 : 1.9));
        break;
      case 'perch':stretch=1+.012*Math.sin(t*1.7);break;
      case 'rest':stretch=1+.022*beat;break;
    }
    const height=h*stretch;
    dy=Math.max(height-y+1,Math.min(255-y,dy));
    return {dx,dy,width:w*width,height};
  }
  function drawAnimal(g,p,x,y,w,h,time){
    const {sprite,motion,name}=p;
    g.imageSmoothingEnabled=false;
    if(time!==null&&name==='배추흰나비'){
      // Fold the two wings around the diagonal thorax. The body stays at full width.
      const fold=.64+.36*Math.cos(time*.015);
      const layer=p.wings||(p.wings=make(sprite.width,sprite.height));
      const c=layer.getContext('2d');c.imageSmoothingEnabled=false;
      c.clearRect(0,0,layer.width,layer.height);
      for(let row=0;row<layer.height;row+=3){
        const mid=Math.round(layer.width*(.28+.30*row/layer.height));
        const left=mid-Math.round(.055*layer.width),right=2*mid-left;
        const span=Math.round(left*fold);
        c.drawImage(sprite,0,row,left,3,left-span,row,span,3);
        c.drawImage(sprite,left,row,right-left,3,left,row,right-left,3);
        c.drawImage(sprite,right,row,layer.width-right,3,right,row,Math.round((layer.width-right)*fold),3);
      }
      g.drawImage(layer,x-w/2,y-h,w,h);return;
    }
    if(time===null||motion!=='fish'){
      g.drawImage(sprite,x-w/2,y-h,w,h);return;
    }
    // Shift adjacent source columns together so the tail flexes without splitting the body.
    const left=name==='황쏘가리',wave=time*.006;
    const layer=p.flex||(p.flex=make(sprite.width,sprite.height+32));
    const c=layer.getContext('2d');c.clearRect(0,0,layer.width,layer.height);
    for(let i=0;i<36;i++){
      const from=Math.round(i*layer.width/36),to=Math.round((i+1)*layer.width/36);
      const f=unit(((left?35-i:i)/35-.42)/.58);
      const offset=Math.round(14*f*f*Math.sin(wave-f*2.3));
      c.drawImage(sprite,from,0,to-from,sprite.height,from,16+offset,to-from,sprite.height);
    }
    const pad=16*h/sprite.height;
    g.drawImage(layer,x-w/2,y-h-pad,w,h+2*pad);
  }
  function render(canvas,p,tool,success,at=-1,intro=null,idle=null){
    const {base,bg,sprite,wet,level,dive,water,air,ground,burrow,sy,gold,night,x,y,w,h,S,hand}=p;
    const g=canvas.getContext('2d'),{beats,reveal}=net.timing(gold),live=at>=0;
    const time=at-reveal,lose=live&&!success&&time>=0,escaped=lose?unit((time-70)/760):0;
    const vanish=lose?ease(unit((escaped-.42)/.51)):0,won=success?unit(time/565):0;
    const fall=unit(at/485),impact=Math.sin(pi*unit((at-485)/190));
    const catching=tool===0||tool===4,rodUse=tool===1;
    const focus=ease(unit((at-200)/520))*(1-ease(unit((time-45)/(lose?650:480))));
    const zoom=1+focus*Math.min(.55,68/w),clamp=(a,lo,hi)=>Math.max(lo,Math.min(hi,a));
    const mx=clamp(S*.552-x*zoom,S*(1-zoom),0),my=clamp(112-(y-h*.5)*zoom,256*(1-zoom),0);
    g.save();g.setTransform(canvas.width/S,0,0,canvas.height/256,0,0);
    g.translate(mx,my);g.scale(zoom,zoom);g.lineCap=g.lineJoin='round';
    g.drawImage(base,0,0,S,256);
    if(intro!==null)arrival(g,p,intro);
    let swing=0,count=0;
    for(let i=0;i<3;i++){
      const f=unit((at-beats[i])/328);
      count+=ease(f);
      if(f>0&&f<1)swing=Math.sin(f*pi*2)*Math.sin(pi*f)**.55*(i===1?-1:1);
    }
    const rock=Math.abs(swing),lift=lose?Math.sin(pi*unit(time/540)):0;
    const radius=Math.min(91,Math.max(w*.6+4,h*.53,24)),baseY=(level||wet)?sy:y;
    const top=y-h,nx=x-(x-hand)*(1-fall)+swing*5+lift*33;
    const ny=baseY+106*(1-fall)-39*4*fall*(1-fall)-impact*2-rock*3-lift*Math.min(12,top*.25);
    const rim={nx,ny,angle:.18*swing-.58*(1-fall)+.29*lift,fall,swim:vanish,
      radius,crown:-(baseY-top)-6+impact*5+rock*2+(lose?ease(unit(time/450))*h*.32:0),lean:swing*3+lift*6,master:tool===4};
    const step=catching?0:count*Math.min(5,w*.064);
    const body=idle===null?{dx:0,dy:0,width:w,height:h}:pose(p,idle);
    const ax=x+body.dx+(catching?4:-4)*swing-step-escaped*(water?43:burrow?11:air?93:53);
    const hop=air?Math.sin(pi*escaped)*Math.min(26,top*.6):ground?Math.abs(Math.sin(2*pi*escaped))*6:0;
    const ay=y+body.dy-(catching?3:1)*rock+(water?vanish*h*.4:burrow?vanish*h*.85:0)-hop;
    const startX=clamp(x-w*.52-20,Math.min(hand+40,x-10),S-141),startY=clamp(baseY-3,65,192);
    const tx=hand-10+(startX-hand+10)*fall+swing*3,ty=180+(startY-180)*fall-4*fall*(1-fall)*50+rock*(rodUse?8:2);
    if(live&&catching&&vanish<1){hoop(g,false,rim);if(escaped>0)hoop(g,true,rim)}
    g.save();g.globalAlpha=1-vanish;
    if(ground||p.type==='air')oval(g,ax,sy,w*.455,Math.min(w*.075,5.4),'#19271750');
    // The water patch below would cover the arrival light, so cut at the waterline until the light is gone.
    const cut=level&&intro!==null;
    if(wet||burrow||cut){g.beginPath();g.rect(0,0,S,wet||cut?sy:baseY+2);g.clip()}
    drawAnimal(g,p,ax,ay,body.width,body.height,idle);
    g.restore();
    if(level&&!cut&&vanish<1){
      g.save();g.scale(.4,.4);
      art.surface(g,{x:(ax-w/2)*2.5,y:(y-h)*2.5,w:w*2.5,h:h*2.5},bg,level,S*2.5);g.restore();
    }
    if((wet||level)&&vanish<1)art.ripple(g,ax,sy,w*(1-vanish)*(idle===null?1:1+.07*Math.sin(idle*.004)));
    if(night){g.fillStyle=p.key==='night'?'#283e771e':'#13235b6b';g.fillRect(0,0,S,256)}
    if(live&&vanish<1){
      g.save();g.globalAlpha=1-vanish;
      if(catching){if(!escaped)hoop(g,true,rim)}
      else if(rodUse){g.save();g.translate(hand-103,0);rod(g,tx-hand+103,ty,fall,swing,dive,S);g.restore()}
      else food(g,tx,ty,tool,swing);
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
  return {names,icon,rate,prepare,render,photo};
}
if(typeof module!=='undefined')module.exports=catchArt;
