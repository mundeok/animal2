// Same renderer for the browser and for off-screen visual checks.
function atlasArt(A,canvas,load){
  const portraits='static/eco-v1/portraits.webp',walk='static/eco-v1/walk.webp',sub='static/deepsea-v1/sub.webp';
  const sheets={};
  async function sheet(src){
    if(sheets[src])return sheets[src];
    const srcImg=await load(src),s=src===walk?canvas(180,384):canvas(102,136),g=s.getContext('2d',{willReadFrequently:true});
    g.imageSmoothingQuality='high';
    g.drawImage(srcImg,0,0,s.width,s.height);
    let rgba;
    try{rgba=g.getImageData(0,0,s.width,s.height)}catch(_){return sheets[src]=s} // some viewers do not let a page read pixels back
    const p=rgba.data,q=n=>Math.round(n/17)*17;
    for(let i=0;i<p.length;i+=4){
      if(p[i+3]<112){p[i+3]=0;continue}
      const edge=p[i+3]<218,f=p[i+1]/255;
      p[i]=edge?51:q(p[i]*.94+f*14);
      p[i+1]=edge?34:q(p[i+1]*.94+15);
      p[i+2]=edge?34:q(p[i+2]*.89+18-f*12);
      p[i+3]=255;
    }
    g.putImageData(rgba,0,0);
    return sheets[src]=s;
  }
  function oval(g,x,y,w,h,color){
    g.beginPath();g.ellipse(x,y,w/2,h/2,0,0,Math.PI*2);g.fillStyle=color;g.fill();
  }
  function ripple(g,x,y,w){
    g.beginPath();g.ellipse(x,y,w*.54,w*.066,0,0,Math.PI*2);
    g.strokeStyle='#defbf8b5';g.lineWidth=w*.012;g.stroke();
  }
  function pod(g,hull,img,x,y,w,girl,rival){
    g.save();g.translate(x,y);if(rival)g.scale(-1,1);g.translate(-w/2,-w/3);
    g.drawImage(hull,0,0,w,w/1.5);
    const d=w*.343;g.translate(w*.595,w*.511/1.5);g.beginPath();g.arc(0,0,d/2,0,Math.PI*2);g.clip();
    if(rival)g.drawImage(img,-d*.63,-d*.60,d*1.26,d*1.575);
    else g.drawImage(img,girl?51:0,0,51,68,-d*.45,-d*.48,d*.91,d*.91*4/3);
    g.restore();
  }
  // Front edges traced on a 768 x 640 view of the original paintings.
  // Each row starts with the y of the trunk base. Objects disappear behind us
  // as soon as our feet cross that depth. Paths only repaint the local overlap.
  const foreground={
    forest:[
      [446,9,396,29,387,44,380,57,381,68,376,83,384,106,396,88,404,98,415,71,409,63,425,42,413,27,419],
      [615,665,590,678,559,702,544,700,533,726,523,746,536,762,550,750,579,729,574,716,596,691,583],
      [171,342,163,348,136,364,116,397,109,425,122,438,165,413,164,388,179,365,166],
      [72,310,40,328,14,350,0,395,0,415,30,393,45,369,43,367,71,359,71,358,44,340,48],
      [185,32,131,49,110,29,103,55,84,40,75,85,44,125,36,145,41,161,53,177,53,208,88,184,95,205,123,176,120,197,145,155,133,137,154,117,142,120,175,136,183,97,176,83,184,105,159,109,130,80,147,73,132,50,148],
      [149,479,96,501,72,514,72,542,35,567,39,582,22,615,42,637,34,662,62,617,64,600,82,577,95,577,132,586,147,560,141,544,152,557,125,560,102,533,87,525,106,514,89],
      [322,572,247,607,216,636,215,674,169,703,201,722,187,753,219,736,224,762,252,731,255,740,274,702,264,683,278,685,301,701,322,676,312,651,323,667,293,663,276,637,267,612,286,619,260,591,271,601,249],
      [390,374,331,407,311,397,302,434,280,428,271,468,253,502,274,509,269,542,299,515,306,548,333,504,324,468,352,483,388,463,384,440,393,458,368,448,347,420,337,411,350,406,334],
      [550,329,490,354,466,342,457,399,422,431,439,420,447,467,471,450,478,477,513,429,500,410,496,393,516,393,536,420,550,380,543,355,551,380,527,384,500,365,490,345,506],
      [545,533,484,554,458,575,449,602,426,580,432,621,402,660,427,631,427,627,441,684,454,667,464,690,488,645,479,620,482,615,510,624,538,599,537,604,513,606,487,578,506,565,493,606,475,571,469],
      [180,338,170,350,135,370,116,400,109,433,127,446,176],
      [315,71,286,90,266,156,289,167,311,152,324]
    ],
    jungle:[
      [261,454,236,486,221,503,202,520,197,548,204,564,219,540,242,520,235,505,244,496,233],
      [544,594,468,602,432,609,402,643,387,677,413,650,442,619,453],
      [214,18,95,39,66,65,65,71,41,135,29,181,53,192,47,220,83,204,97,171,94,142,108,129,134,143,173,183,206,128,188,116,210,92,187,48,213,92,154,95,121,62,95],
      [152,482,90,512,62,527,51,550,56,582,28,644,22,680,57,648,69,611,69,675,96,694,143,657,151,661,119,624,94,591,89,561,79,556,104,542,128,527,108,507,96],
      [286,377,209,399,190,424,188,446,159,470,168,481,191,464,205,445,205,433,241,469,228,492,231,511,211,539,201,569,223,533,251,503,233,474,240,441,249,430,272,445,287,397,282,422,255,412,218,388,229],
      [541,509,515,516,493,535,479,561,474,579,468,564,443,540,440,549,417,582,407,604,418,612,407,646,390,680,403,666,447,710,450,686,486,633,508,628,537,599,540,591,506,556,486],
      [160,335,156,362,114,403,108,430,142,424,157],
      [504,35,472,65,445,135,463,161,487,132,513]
    ]
  };
  function depth(g,id,X,Y,scene,scale=1){
    const list=foreground[id];if(!list)return;
    const x=X/1.5,y=Y/1.5;let hidden=false,face=false;
    g.save();g.scale(1.5,1.5);
    g.beginPath();g.rect(x-20*scale,y-48*scale,40*scale,54*scale);g.clip();
    for(const p of list){
      if(y>p[0]||p[0]-y>202)continue;
      g.save();g.beginPath();g.moveTo(p[1],p[2]);
      for(let i=3;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
      g.closePath();
      // Hide detached clothing when the face is behind the canopy.
      face ||= g.isPointInPath(X,Y-42*scale);
      hidden ||= face||g.isPointInPath(X,Y-20*scale);
      g.clip();g.drawImage(scene,0,0,768,640);g.restore();
    }
    if(face)g.drawImage(scene,0,0,768,640);
    g.restore();
    if(hidden){
      // A small tracker stays visible even when the entire sprite is behind leaves.
      const cy=Math.max(12,Y-80*scale);
      for(const [size,color] of [[11,'#173835'],[7,'#ffe381']]){
        g.fillStyle=color;g.beginPath();g.moveTo(X-size,cy-size);g.lineTo(X+size,cy-size);g.lineTo(X,cy+size*.5);g.fill();
      }
    }
  }
  // Cover the lower body with the actual water from this scene and two broken
  // crests. No dark ground shadow or dry oval under a swimming animal.
  function surface(g,b,water,level,W=960){
    const x=b.x,w=b.w,y=b.y+b.h*level,dy=Math.max(3,b.h*.036);
    const profile=[[-.04,0],[.05,-.4],[.16,.55],[.28,-.5],[.39,.45],[.46,.4],[.59,-.55],[.72,.06],[.85,-.36],[.94,.45],[1.06,0]];
    const path=()=>{g.beginPath();profile.forEach(([u,v],i)=>g[i?'lineTo':'moveTo'](x+u*w,y+v*dy))};
    g.save();path();g.lineTo(x+w*1.08,y+b.h);g.lineTo(x-.08*w,y+b.h);g.closePath();g.clip();
    for(const [from,to,alpha] of [[-1,.045,.58],[.045,.13,.76],[.13,.23,.91],[.23,1,1]]){
      g.save();g.beginPath();g.rect(x-.08*w,y+from*b.h,1.16*w,(to-from)*b.h+.5);g.clip();
      g.globalAlpha=alpha;g.drawImage(water,0,0,W,640);g.restore();
    }
    g.restore();
    g.save();path();g.strokeStyle='#ceffffbf';g.lineWidth=2.8;g.stroke();
    for(const [u,v,length] of [[.05,1,.13],[.17,-.13,.065],[.32,1.7,.13],[.55,.45,.1],[.65,2,.08],[.78,.97,.1],[.94,-.36,.1]]){
      g.fillStyle='#deffffbc';g.fillRect(x+u*w,y+v*dy,w*length,2.6);
    }
    g.restore();
  }
  function shade(g,W,H,night){
    if(night){g.fillStyle='rgba(19,35,91,.42)';g.fillRect(0,0,W,H)}
  }
  function scene(r,a,night){return a.scene||(night&&r.scenes.night?'night':Object.keys(r.scenes)[0])}
  // W follows the shape of the battle screen. Painted scenes stretch to it; animals and the explorer keep their shape.
  async function encounter(r,a,girl,night,layers=false,W=960){
    const key=scene(r,a,night),dive=key==='under'||r.id==='deepsea';
    const [bg,img,hero,hull]=await Promise.all([load(r.scenes[key]),load(a.file),sheet(portraits),dive?load(sub):null]);
    const H=640,out=canvas(W,H),g=out.getContext('2d');
    g.imageSmoothingQuality='high';g.drawImage(bg,0,0,W,H);g.imageSmoothingEnabled=false;
    if(dive)pod(g,hull,hero,.236*W,.737*H,.305*Math.min(W,960),girl,false);
    else {
      const x=r.feet[0]*W,y=r.feet[1]*H,h=Math.min(H*.4,W*.42),w=h*.75;
      oval(g,x,y,w*.82,h*.085,'#21332355');
      g.drawImage(hero,girl?51:0,68,51,68,x-w/2,y-h*.96,w,h);
    }
    const [u,v]=a.anchor,sy=H*(a.shadowY||v);
    if(a.type==='pilot')pod(g,hull,img,u*W,v*H,a.maxVisibleWidth*W,false,true);
    else {
      const b=A.box(a,W,H),[iw,ih]=a.sourcePx;
      const wet=!dive&&a.type==='surface';
      const level=({narwhal:.56,shark:.62,bluewhale:.60,piranha:.60})[a.file.split('/').pop().split('.')[0]];
      if(level)b.y=sy-b.h*level;
      // The capture preview animates the subject independently over the same scene.
      if(layers)return {base:out,bg,img,b,wet,level,sy,dive,key,W};
      if(wet||!['swim','branch'].includes(a.type)){
        oval(g,W*u,sy,b.w*(a.type==='rival'?.85:.91),Math.min(b.w*.15,H*.043),a.type==='air'?'#20311b35':'#1b2a245c');
      }
      if(wet)ripple(g,u*W,sy,b.w);
      g.save();
      if(wet){g.beginPath();g.rect(0,0,W,sy);g.clip()}
      g.translate(b.x+(a.flipX?b.w:0),b.y);if(a.flipX)g.scale(-1,1);
      if(a.type==='rival')g.filter='saturate(78%) contrast(91%)';
      g.drawImage(img,-b.l*b.k,-b.t*b.k,iw*b.k,ih*b.k);g.restore();
      if(level)surface(g,b,bg,level,W);
    }
    if(night&&key==='night'){g.fillStyle='#283e771e';g.fillRect(0,0,W,H)}
    shade(g,W,H,night&&key!=='night');
    return out;
  }
  async function terrain(r,night){
    const [bg,hero,hull]=await Promise.all([load(r.map),sheet(walk),r.id==='deepsea'?load(sub):null]);
    const c=48,W=r.tiles[0].length*c,H=r.tiles.length*c;
    const scene=canvas(W,H),g=scene.getContext('2d');
    g.imageSmoothingQuality='high';g.drawImage(bg,0,0,W,H);shade(g,W,H,night);
    return {scene,hero,hull,c};
  }
  function walkFrame(g,r,art,s){
    const {scene,hero,hull,c}=art,{pos,dir,frame,girl,swim,mask,route}=s;
    const [x,y]=pos,X=(x+.5)*c,Y=(y+.84)*c;
    g.drawImage(scene,0,0);
    if(mask)r.tiles.forEach((row,j)=>[...row].forEach((_,i)=>{
      const t=A.tile(r,i,j);
      g.fillStyle=A.exits.has(t)?'#ffda3880':A.free(r.id,t,swim)?'#92ffcd24':'#3d132888';
      g.fillRect(i*c,j*c,c-1,c-1);
    }));
    for(const [a,b] of route)oval(g,(a+.5)*c,(b+.5)*c,9,9,'#fff8d9e8');
    const moving=s.phase!=null,beat=moving?Math.sin(Math.PI*s.phase):0;
    const dx=[0,-1,1,0][dir],dy=[1,0,0,-1][dir];
    if(hull){
      const size=s.guided?c*1.25:c;
      if(moving)for(let i=0;i<4;i++){
        const f=(s.phase*.53+i*.25)%1;
        oval(g,X-dx*(38+35*f)+5*Math.sin(8*f),Y-19-dy*(24+29*f)-20*f,8-6*f,8-6*f,'#cbffffba');
      }
      g.drawImage(hull,X-size*.86,Y-size*.95+beat*3,size*1.72,size*1.1467);return;
    }
    const water=A.tile(r,Math.round(x),Math.round(y))===6;
    // The field trip shows a whole area on phones. Keep the feet anchored on the same tile.
    const scale=s.guided?Math.min(r.tiles[0].length===16?1.42:1.78,Y/(c*1.28)):1;
    const w=c*1.08*scale,h=w*4/3;
    if(s.guided&&!water){
      g.save();g.beginPath();g.ellipse(X,Y-1,c*.67,c*.235,0,0,Math.PI*2);
      g.lineWidth=8;g.strokeStyle='#12322b99';g.stroke();
      g.lineWidth=4;g.strokeStyle='#fff8a4';g.stroke();g.restore();
    }
    if(moving){
      const f=s.phase%1,side=Math.floor(s.phase)%2?1:-1;
      g.save();g.globalAlpha=1-f;
      if(water)ripple(g,X-dx*32*f,Y-dy*32*f,w*(.64+.84*f));
      else for(let i=0;i<3;i++){
        const d=12+f*(22+i*7),spread=side*(9+i*5),size=6-3*f;
        g.fillStyle=i===0?'#ffefaf':'#fff7db';
        g.fillRect(Math.round(X-dx*d+dy*spread),Math.round(Y-dy*d-dx*spread-12*f),size,size);
      }
      g.restore();
    }
    g.save();g.imageSmoothingEnabled=false;
    if(water){ripple(g,X,Y,w);g.beginPath();g.rect(0,0,scene.width,Y);g.clip()}
    else oval(g,X,Y,w*.74,c*.23,'#11211c61');
    g.drawImage(hero,frame*36,(dir+(girl?4:0))*48,36,48,X-w/2,Y-h*(water?.675:.94)+(water?beat*3:-4*beat*beat),w,h);g.restore();
    depth(g,r.id,X,Y,scene,scale);
  }
  return {terrain,walkFrame,encounter,scene,surface,ripple,foreground,pod,sheet};
}
if(typeof module!=='undefined')module.exports=atlasArt;
