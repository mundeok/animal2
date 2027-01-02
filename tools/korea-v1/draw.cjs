// Rebuild from the repository root with NODE_PATH pointing to world-atlas@2 and topojson-client@3.
const topo=require('topojson-client'),atlas=require('world-atlas/countries-10m.json')
const fs=require('fs'),zlib=require('zlib')
const W=512,H=600,N=W*H,land=new Uint8Array(N),pixels=new Uint8Array(N),colors=[]
const pos=([a,b])=>[Math.round((a-122.2)*42),Math.round((44.05-b)*53)]
let state=1526
const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296),int=n=>Math.floor(n*rand())
function color(c){let i=colors.indexOf(c);if(i<0)i=colors.push(c)-1;return i}
function dot(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&x<W&&y>=0&&y<H)pixels[y*W+x]=color(c)}
function rect(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)dot(x+i,y+j,c)}
function oval(x,y,w,h,c){for(let j=-h;j<=h;j++){let r=Math.round(w*Math.sqrt(1-j*j/h/h));rect(x-r,y+j,2*r+1,1,c)}}
function line(x,y,u,v,c,w=1){let n=Math.max(1,Math.abs(x-u),Math.abs(y-v));for(let i=0;i<=n;i++)rect(x+(u-x)*i/n,y+(v-y)*i/n,w,w,c)}
function fill(poly,paint){
 let lo=Math.max(0,Math.min(...poly.map(p=>p[1]))),hi=Math.min(H,Math.max(...poly.map(p=>p[1])))
 for(let y=lo;y<hi;y++){
  let xs=[]
  for(let i=0;i<poly.length;i++){
   let [x1,y1]=poly[i],[x2,y2]=poly[(i+1)%poly.length]
   if((y1>y)!==(y2>y))xs.push(Math.round(x1+(x2-x1)*(y-y1)/(y2-y1)))
  }
  xs.sort((a,b)=>a-b)
  for(let i=0;i<xs.length;i+=2)for(let x=Math.max(0,xs[i]);x<Math.min(W,xs[i+1]);x++)paint(x,y)
 }
}
function shape(points,c){fill(points,(x,y)=>dot(x,y,c))}
const countries=atlas.objects.countries.geometries
const polygons=topo.merge(atlas,countries.filter(g=>['408','410'].includes(g.id))).coordinates
for(const [ring] of polygons)fill(ring.map(pos),(x,y)=>land[y*W+x]=1)
// Soft continuation of terrain across the northern edge.
for(const code of ['156','643']){
 const g=topo.feature(atlas,countries.find(g=>g.id===code)).geometry
 for(const [ring] of g.coordinates){
  if(!ring.some(([x,y])=>x>123&&x<135&&y>=40&&y<=45))continue
  const pts=ring.map(pos)
  fill(pts,(x,y)=>{if(!land[y*W+x])land[y*W+x]=2})
 }
}
function island(lon,lat,w,h){
 const [x,y]=pos([lon,lat]);for(let j=-h;j<=h;j++)for(let i=-w;i<=w;i++)
 if(i*i/w/w+j*j/h/h<1+rand()*.3)land[(y+j)*W+x+i]=1
}
island(130.86,37.5,9,6);island(131.82,37.24,4,3);island(131.99,37.22,2,2)
const dist=new Int16Array(N).fill(900)
for(let i=0;i<N;i++)if(land[i]===1)dist[i]=0
for(const step of [1,-1])for(let i=step>0?W:N-W-1;i>=W&&i<N-W;i+=step)dist[i]=Math.min(dist[i],dist[i-step]+3,dist[i-step*W]+3,dist[i-step*(W-1)]+4,dist[i-step*(W+1)]+4)
const sea=['c2ffe0','78e4ce','48caca','30b6c1','249eba','1d8db2','207fac','2172a3','206699']
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const k=y*W+x,d=dist[k]/3,v=5*Math.sin(x*.036+y*.024)+3*Math.cos(y*.09+x*.022)+rand()
 let a=d<2?0:d<4?1:d<7?2:d<11?3:d<20+v*.5?4:d<36+v?5:d<65+v?6:d<100+v?7:8
 dot(x,y,sea[a])
}
for(let i=0;i<4900;i++){
 let x=int(W),y=int(H),d=dist[y*W+x]/3
 if(d<4)continue
 let c=rand()<.08?'b4ffef':d<22?'53c8d1':d<54?'38acc7':'288cb2'
 rect(x,y,2+int(6),1,c);if(i%4===0)rect(x+4,y-1,3,1,c)
}
for(let i=0;i<950;i++){
 const x=int(W),y=int(H)
 if(dist[y*W+x]<8)continue
 if(i%13===0){rect(x-2,y,5,1,'c3f8ed');rect(x,y-2,1,5,'fffadc')}
 else rect(x,y,1+int(3),1,'7cdae1')
}
for(let y=H-5;y>=0;y--)for(let x=0;x<W;x++){
 let k=y*W+x;if(land[k]!==1)continue
 let cut=1+int(3)
 rect(x,y+1,1,4,'156585');rect(x,y,1,cut+1,'a4744e');dot(x,y,'f6d584')
}
const greens=['459458','63ad55','82c452','a4d75c','c0de68','d6e786']
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 let k=y*W+x;if(!land[k])continue
 if(land[k]===2){dot(x,y,(x+y)%8<2?'589792':'55948f');continue}
 let q=2.65+Math.sin(x*.082+y*.056)*.9+Math.cos(y*.14-x*.08)*.55+Math.sin(x*.21-y*.13)*.4+rand()*.8-(y<190?.9:0)
 const edge=[1,-1,W,-W].some(d=>land[k+d]!==1)
 dot(x,y,edge?'f3d780':greens[Math.max(0,Math.min(5,Math.floor(q)))])
}
function route(coords,fn){
 let points=coords.map(pos)
 for(let i=1;i<points.length;i++){let [x,y]=points[i-1],[u,v]=points[i],n=Math.hypot(x-u,y-v);for(let j=0;j<n;j++)fn(Math.round(x+(u-x)*j/n),Math.round(y+(v-y)*j/n))}
}
const rivers=[
 [[128.06,41.95],[128.29,41.41],[127.55,41.46],[126.92,41.78],[126.45,41.36],[125.84,40.9],[125,40.48],[124.36,40.06],[124.31,39.83]],
 [[128.16,42],[128.89,42.01],[129.56,42.42],[129.8,42.99],[130.22,42.91],[130.54,42.45],[130.67,42.3]],
 [[126.94,40.15],[126.49,39.82],[126.13,39.77],[125.77,39.05],[125.58,38.91],[125.58,38.68],[125.15,38.7]],
 [[128.94,37.2],[128.44,37.19],[128.22,37.01],[127.88,37.24],[127.64,37.3],[127.31,37.52],[127.04,37.53],[126.83,37.56],[126.52,37.75]],
 [[127.87,38.22],[127.72,37.91],[127.43,37.84],[127.31,37.52]],
 [[127.54,35.7],[127.73,36.12],[127.47,36.48],[127.15,36.46],[126.92,36.28],[126.73,36.02]],
 [[128.93,37.08],[128.87,36.55],[128.31,36.46],[128.33,35.92],[128.46,35.78],[128.41,35.45],[128.87,35.37],[129,35.08]],
 [[127.4,35.58],[127.23,35.35],[127.61,35.18],[127.75,34.93]]
]
const water=new Set()
for(const r of rivers)route(r,(x,y)=>{
 let k=y*W+x;if(!land[k])return
 water.add(k);rect(x-1,y-1,3,3,'43998b')
})
for(let k of water){let x=k%W,y=k/W|0;dot(x,y,'72e7ed');dot(x,y+1,'38b6d1')}
for(let n=0;n<72;n++){
 let x=126+int(116),y=190+int(280)
 if(land[y*W+x]!==1||land[(y+5)*W+x+8]!==1)continue
 for(let j=0;j<3;j++)rect(x,y+2*j,5+int(4),1,j%2?'e8d456':'faf08d')
}
function tree(x,y,s,pine,cold){
 const pal=cold?['386f70','438576','70a47f','96c49a']:pine?['195956','1c7958','39a35b','91cf55']:['246849','41994b','77c649','cae865']
 oval(x+1,y,s,1,pal[0]);dot(x,y,'805036')
 if(pine){
  for(let j=0;j<2*s;j++){let r=(j%s)*.6|0;if(j>=s)r++
   rect(x-r,y-2*s+j,2*r+1,1,pal[0]);rect(x-r,y-2*s+j,r+1,1,pal[j%3?2:3])
  }
 }else{
  oval(x,y-s,s,s,pal[0]);oval(x,y-s-1,s-1,s-1,pal[1]);oval(x-1,y-s-1,s-2,s-2,pal[2]);rect(x-1,y-2*s+1,2,1,pal[3])
 }
}
function mountain(x,y,s,snow,cold=false){
 let colors=cold?['406c76','538384','6c9991','83b099','aed3b2']:['27565a','3b7570','649683','96ba78','c6d67f']
 oval(x+1,y-1,s,3,colors[0])
 for(let j=0;j<s;j++){
  const r=Math.floor(j*.94+rand()*1.6),split=Math.round(Math.sin(j*.62)*1.3-j*.2)
  for(let k=-r;k<=r;k++){
   let bright=k<split,idx=bright?3:1
   if(Math.abs(k)===r)idx=0
   else if((Math.floor(Math.abs(k)*1.6-j*.82)+60)%6<2)idx+=bright?1:1
   if(j>s*.78&&rand()<.3)idx=2
   let cap=snow?j<s*(.26+.14*Math.sin(k*1.3))||j<2:j<2
   dot(x+k,y-s+j,cap?(bright?'fffbea':'abd7cd'):colors[idx])
  }
 }
}
let objects=[]
for(let i=0;i<3800;i++){
 let x=int(W),y=int(H),k=y*W+x
 if(!land[k]||land[k]===2&&i%3||water.has(k)||water.has(k-W)||land[k+2]!==land[k]||land[k-2]!==land[k])continue
 if(land[k]===1&&x<190&&y>170&&rand()<.6)continue
 objects.push([x,y,2+int(3),0,land[k]===2])
}
let ridges=[
 [[130.27,42.66],[129.54,42.18],[128.03,42],[127.73,41.38],[127.16,40.76],[127.54,40.3],[126.95,39.75],[127.27,39.08],[127.51,38.74],[128.13,38.63],[128.45,38.12],[128.63,37.74],[128.96,37.18],[128.53,36.87],[128.06,36.79],[127.8,36.52],[127.96,36.12],[127.65,35.91],[127.73,35.34]],
 [[127.43,40.42],[128.36,40.71],[129.32,41.14],[129.38,41.91]],
 [[126.94,40.85],[126.1,40.57],[125.43,40.22],[125.25,39.84]],
 [[126.89,39.6],[126.31,39.32],[126.32,38.83],[126.55,38.55]],
 [[128.85,36.97],[129.12,36.5],[129.05,36.17],[129.02,35.58]],
 [[128.55,37.55],[128.03,37.55],[127.78,37.66]],
 [[127.39,35.66],[127.05,35.23],[126.79,34.88]]
]
for(let [i,r] of ridges.entries()){
 let tick=0;route(r,(x,y)=>{if(tick-->0)return;tick=5+int(6)
 for(let j=0;j<2;j++){
  let a=x+int(16)-8,b=y+int(10)-4
  if(land[b*W+a]===1)objects.push([a,b,(i?7:10)+int(7),1,false])
 }})
}
for(let [x,y,s,m,c] of objects.sort((a,b)=>a[1]-b[1]))m?mountain(x,y,s,y<147||s>13,c):tree(x,y,s,y<194||rand()<.4,c)
function crater(x,y,s){
 mountain(x,y,s,true)
 oval(x,y-s+5,s*.67|0,5,'526e71');oval(x,y-s+4,s*.62|0,5,'eef5dc');oval(x,y-s+4,s*.51|0,3,'247ba0');oval(x,y-s+5,s*.46|0,2,'42cbd1')
 rect(x-4,y-s+5,7,1,'aefdfa')
}
crater(...pos([128.06,41.85]),22)
mountain(...pos([126.53,33.32]),11,false)
mountain(...pos([130.86,37.46]),9,false)
for(let [x,y] of [pos([131.82,37.24]),pos([131.98,37.22])])mountain(x,y,5,false)
function cloud(x,y,s){
 for(let [a,b,r] of [[0,0,8],[13,-3,11],[28,-9,15],[42,-3,9],[53,0,6],[62,2,3]]){
  for(let [off,c] of [[5,'2986ac'],[2,'9fd7e0'],[0,'ddf5f1'],[-2,'fffde3']]){
   if(off===-2)oval(x+Math.round((a-2)*s),y+Math.round(b*s)+off,Math.round(r*s*.69),Math.round(r*s*.48),c)
   else oval(x+Math.round(a*s),y+Math.round(b*s)+off,Math.round(r*s),Math.round(r*s*.67),c)
  }
 }
}
for(let a of [[17,42,1.3],[80,79,.6],[365,202,.76],[464,176,1.24],[-29,287,1],[19,304,.45],[410,476,1.3],[379,500,.54],[26,568,.85],[270,563,.75]])cloud(...a)
function boat(x,y){
 oval(x,y+2,14,2,'97eeee');oval(x,y+1,10,2,'185e89')
 for(let j=0;j<5;j++)rect(x-12+j,y-4+j,24-2*j,1,j===1?'eeb858':'784541')
 rect(x-1,y-25,2,21,'633947');rect(x+1,y-26,8,3,'eb5742')
 for(let j=0;j<15;j++){let w=2+Math.floor(j*.55);rect(x-w-1,y-21+j,w,1,j%4?'fff9cd':'ffd789');rect(x+2,y-19+j,1+Math.floor(j*.44),1,'efe5b1')}
}
boat(79,372);boat(419,262);boat(277,528)
for(let [x,y] of [[86,341],[97,346],[72,336],[451,393],[440,401],[415,239],[319,563],[329,567]]){
 for(let k of [-1,1]){line(x,y,x+3*k,y-3,'fffdda',2);line(x+3*k,y-3,x+6*k,y-3,'fffdda')}
}
if(colors.length>256)throw Error('palette')
function chunk(type,b){
 let buf=Buffer.alloc(b.length+12);buf.writeUInt32BE(b.length);buf.write(type,4);b.copy(buf,8)
 let crc=-1;for(let byte of buf.subarray(4,-4)){crc^=byte;for(let j=0;j<8;j++)crc=crc&1?(crc>>>1)^0xedb88320:crc>>>1}
 buf.writeUInt32BE((~crc)>>>0,buf.length-4);return buf
}
let h=Buffer.alloc(13);h.writeUInt32BE(W);h.writeUInt32BE(H,4);h[8]=8;h[9]=3
let raster=Buffer.alloc((W+1)*H)
for(let j=0;j<H;j++)raster.set(pixels.subarray(j*W,(j+1)*W),j*(W+1)+1)
fs.writeFileSync('static/korea-v1/peninsula.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',h),chunk('PLTE',Buffer.from(colors.join(''),'hex')),chunk('IDAT',zlib.deflateSync(raster,{level:9})),chunk('IEND',Buffer.alloc(0))]))
