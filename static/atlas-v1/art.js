// Same renderer for the browser and for off-screen visual checks.
function atlasArt(A,canvas,load){
  const portraits='static/eco-v1/portraits.webp',walk='static/eco-v1/walk.webp',sub='static/deepsea-v1/sub.webp';
  const sheets={};
  async function sheet(src){
    if(sheets[src])return sheets[src];
    const srcImg=await load(src),s=src===walk?canvas(180,384):canvas(102,136),g=s.getContext('2d',{willReadFrequently:true});
    g.imageSmoothingQuality='high';
    g.drawImage(srcImg,0,0,s.width,s.height);
    const rgba=g.getImageData(0,0,s.width,s.height),p=rgba.data,q=n=>Math.round(n/17)*17;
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
  function shade(g,W,H,night){
    if(night){g.fillStyle='rgba(19,35,91,.42)';g.fillRect(0,0,W,H)}
  }
  function scene(r,a,night){return a.scene||(night&&r.scenes.night?'night':Object.keys(r.scenes)[0])}
  async function encounter(r,a,girl,night){
    const key=scene(r,a,night),dive=key==='under'||r.id==='deepsea';
    const [bg,img,hero,hull]=await Promise.all([load(r.scenes[key]),load(a.file),sheet(portraits),dive?load(sub):null]);
    const W=960,H=640,out=canvas(W,H),g=out.getContext('2d');
    g.imageSmoothingQuality='high';g.drawImage(bg,0,0,W,H);g.imageSmoothingEnabled=false;
    if(dive)pod(g,hull,hero,.236*W,.737*H,.305*W,girl,false);
    else {
      const x=r.feet[0]*W,y=r.feet[1]*H,h=H*.4,w=h*.75;
      oval(g,x,y,w*.82,h*.085,'#21332355');
      g.drawImage(hero,girl?51:0,68,51,68,x-w/2,y-h*.96,w,h);
    }
    const [u,v]=a.anchor,sy=H*(a.shadowY||v);
    if(a.type==='pilot')pod(g,hull,img,u*W,v*H,a.maxVisibleWidth*W,false,true);
    else {
      const b=A.box(a,W,H),[iw,ih]=a.sourcePx;
      const wet=!dive&&['surface','swim'].includes(a.type);
      if(wet||!['swim','branch'].includes(a.type)){
        oval(g,W*u,sy,b.w*(a.type==='rival'?.85:.91),Math.min(b.w*.15,H*.043),a.type==='air'?'#20311b35':'#1b2a245c');
      }
      if(wet)ripple(g,u*W,sy,b.w);
      g.save();
      if(wet){g.beginPath();g.rect(0,0,W,sy);g.clip()}
      g.translate(b.x+(a.flipX?b.w:0),b.y);if(a.flipX)g.scale(-1,1);
      if(a.type==='rival')g.filter='saturate(78%) contrast(91%)';
      g.drawImage(img,-b.l*b.k,-b.t*b.k,iw*b.k,ih*b.k);g.restore();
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
    if(hull){g.drawImage(hull,X-c*.86,Y-c*.95,c*1.72,c*1.1467);return}
    const water=A.tile(r,Math.round(x),Math.round(y))===6;
    const w=c*1.08,h=w*4/3;
    g.save();g.imageSmoothingEnabled=false;
    if(water){ripple(g,X,Y,w);g.beginPath();g.rect(0,0,scene.width,Y);g.clip()}
    else oval(g,X,Y,w*.74,c*.23,'#11211c61');
    g.drawImage(hero,frame*36,(dir+(girl?4:0))*48,36,48,X-w/2,Y-h*(water?.675:.94),w,h);g.restore();
  }
  return {terrain,walkFrame,encounter,scene};
}
if(typeof module!=='undefined')module.exports=atlasArt;
