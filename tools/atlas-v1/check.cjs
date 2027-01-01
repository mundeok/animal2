// Run from a gpt-art checkout. Only built-in Node modules are required.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const A=require('../../static/atlas-v1/engine.js'),areas=require('../../static/atlas-v1/layout.json');
const game=read('index.html');
const db=game.slice(game.indexOf('const animalDB = {'),game.indexOf('const fullFileMap = {'));
const habitat=new Map([...db.matchAll(/"([^"]+)": \{ id: .*?habitat: "([^"]+)"/g)].map(m=>[m[1],m[2]]));
const files=new Set(['static/remaster/font/Galmuri11-Bold.woff2','static/eco-v1/walk.webp','static/eco-v1/portraits.webp','static/deepsea-v1/sub.webp']);
const start=game.indexOf('const garden = [['),end=game.indexOf('let curMap = lab;',start);
assert(start>=0&&end>start,'기준 지도의 선언 위치를 확인하세요.');
const {base,safePosition}=vm.runInNewContext([
  read('static/world-art.js'),read('static/garden-v3/garden.js'),game.slice(start,end),
  ';({safePosition:WorldArt.safePosition,base:{garden:GardenView.layout,pond,underground,desert,polar,sea,deepsea,jungle,forest}})'
].join('\n'),{Image:class{}},{timeout:3000});
const animals=new Set(),risks={},arrivals=new Set(),counts=[];
let entries=0,restores=0;
const checks={
  desert:{open:[[12,11],[13,11]],blocked:[[13,12],[10,6]]},
  polar:{open:[],blocked:[[11,12],[11,16],[16,2]]},
  forest:{open:[[1,12],[22,17],[4,2]],blocked:[]},
  jungle:{open:[[15,6]],blocked:[]}
};
const proposals=JSON.parse(read('tools/atlas-v1/rival-spots.json')).suggestions;
assert.equal(areas.length,9);assert.equal(habitat.size,62);
for(const r of areas){
  files.add(r.map);Object.values(r.scenes).forEach(f=>files.add(f));
  const original=base[r.id],actors=r.actors;
  const expected=r.id==='pond'?original:(()=>{
    const dir=r.map.split('/')[1],l=JSON.parse(read('tools/'+dir+'/layout-proposal.json'));
    return l.grid||l.gameGrid.map((row,y)=>row.map((t,x)=>l.previewWalkMask[y][x]||t===26?t:11));
  })();
  assert.equal(r.tiles.length,original.length);
  assert.deepEqual(actors.filter(a=>a.type==='rival'||a.type==='pilot').map(a=>a.name).sort(),['민수','수진']);
  for(const a of actors){
    files.add(a.file);
    if(a.scene)assert(r.scenes[a.scene],a.name);
    if(!['rival','pilot'].includes(a.type)){
      assert.equal(habitat.get(a.name),r.name,a.name);
      assert(!animals.has(a.name),a.name);animals.add(a.name);
    }
    const [l,t,w,h]=a.visibleRectPx,[iw,ih]=a.sourcePx;
    assert(l>=0&&t>=0&&w>0&&h>0&&l+w<=iw&&t+h<=ih,a.name);
    const b=A.box(a,960,640);
    assert(b.x>=0&&b.y>=0&&b.x+b.w<=960&&b.y+b.h<=640,a.name);
    entries++;
  }
  for(const swim of [false,true]){
    const K=r.id+(swim?'-after':'-before'),{prev,route}=A.paths(r,r.spawn,swim);
    if(checks[r.id]){
      for(const p of checks[r.id].open)assert(prev.has(p.join(',')),K+' 열려야 하는 칸 '+p);
      for(const p of checks[r.id].blocked)assert(!A.free(r.id,A.tile(r,...p),swim),K+' 장애물 '+p);
    }
    for(const {area,to:[x,y]} of proposals)if(area===r.id){
      for(let i=x-1;i<=x+1;i++)for(let j=y-1;j<=y+1;j++){
        assert(prev.has(i+','+j)&&!A.exits.has(A.tile(r,i,j)),K+' 라이벌 주변 '+[i,j]);
      }
    }
    // Position recovery only. Never call the live game or write save data.
    if(['sea','desert','polar'].includes(r.id)&&(!swim||r.id==='sea')){
      // Read the original numeric grid directly: shore props 36–42 need two
      // base-36 characters and cannot be packed into one cell.
      const grid=r.tiles.map(row=>[...row].map(c=>parseInt(c,36)));
      let local=0;
      for(let y=0;y<original.length;y++)for(let x=0;x<original[y].length;x++){
        const t=original[y][x],k=x+','+y;
        if(!A.free(r.id,t,swim)||A.exits.has(t))continue;
        local++;
        const restored=safePosition(grid,x,y,swim,r.id);
        assert(prev.has(restored.join(','))&&!A.exits.has(A.tile(r,...restored)),K+' 복원 실패 '+k+' → '+restored);
        restores++;
      }
      assert.equal(local,original.flat().filter(t=>A.free(r.id,t,swim)&&!A.exits.has(t)).length);
    }
    let old=0,ok=0,off=0;const lost=[];
    r.tiles.forEach((row,y)=>{
      assert.equal(row.length,original[y].length);
      [...row].forEach((_,x)=>{
        const t=A.tile(r,x,y),pass=A.free(r.id,t,swim),gate=A.gate(r.id,t);
        assert.equal(t,expected[y][x],K+' '+x+','+y);
        if(A.free(r.id,original[y][x],swim)){
          old++;if(!pass)lost.push([x,y]);
        }
        if(pass){ok++;if(!prev.has(x+','+y)){
          assert(r.id==='pond'&&t===7&&!swim,'도달 불가 '+K+' '+x+','+y);off++;
        }}
        if(r.id==='deepsea'&&t===6)assert(!pass);
        if(!gate)return;
        const steps=route(x,y);assert(steps&&steps.length,K+' 출구');
        for(const p of steps.slice(0,-1))assert(!A.exits.has(A.tile(r,...p)));
        if(gate[0]==='lab')return;
        const next=areas.find(s=>s.id===gate[0]),to=gate.slice(1);
        assert(A.paths(next,next.spawn,swim).prev.has(to.join(',')),K+' 도착 '+gate);
        assert(!A.exits.has(A.tile(next,...to)));
        arrivals.add(r.id+' → '+gate[0]);
      });
    });
    if(r.id==='pond'&&!swim)assert.equal(off,4);
    if(lost.length)risks[K]=lost;
    if(!swim||['pond','sea'].includes(r.id))counts.push([K,old,ok,prev.size,lost.length]);
  }
}
for(const f of files)assert(fs.statSync(path.join(root,f)).size>0,f);
assert.equal(animals.size,62);assert.equal(entries,80);assert.equal(arrivals.size,17);
if(process.argv.includes('--coords'))console.log(JSON.stringify(risks,null,1));
else {
  console.log('지역 / 기존 통과 / 시안 통과 / 출발점에서 도달 / 옛 위치 재확인');
  counts.forEach(row=>console.log(...row));
  console.log('사막·극지·바다 이전 좌표 복원',restores,'건, 두 라이벌 주변 3×3 확인');
  console.log('OK',areas.length,'지역',animals.size,'종',entries,'장면',arrivals.size,'방향',files.size,'파일');
}
