// Exposure of first-time players to ordinary encounter rolls, with no gameplay writes.
// Per-tile checks use the game's daytime species selection. The last roll is
// inspected separately so that a rare lucky streak cannot bias the comparison.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const A=require('../../static/atlas-v1/engine.js'),areas=require('../../static/atlas-v1/layout.json');
const game=read('index.html');
const cut=(a,b)=>{const i=game.indexOf(a),j=game.indexOf(b,i);assert(i>=0&&j>i);return game.slice(i,j)};
const source=[read('static/world-art.js'),read('static/garden-v3/garden.js'),cut('const garden = [[','let curMap = lab;'),
  cut('function isSafeExplorationTile(t)','function updateMapProgress()'),
  cut('function check(t)','function msg(t)'),
  ';({maps:{garden:GardenView.layout,underground,pond,desert,polar,sea,deepsea,jungle,forest},tile:WorldArt.encounterTile,check})'].join('\n');
const env={Image:class{},isTutorialDone:true,reEncounterMode:true,currentWeather:'clear',isNightTime:()=>false,
  msg(){},showTrophyCabinetButton(){},getDynamicEncounterRate:()=>.02,animalDB:{},Math:Object.create(Math)};
const logic=vm.runInNewContext(source,env,{timeout:3000});
for(const r of areas)for(const a of r.actors)env.animalDB[a.name]={isCaught:false};
assert.match(game,/!animalDB\[a\]\.isCaught\) && Math.random\(\) < 0\.08\) battle\(a\)/);
const chance=(1-.04)*(1-.01)*(1-.02)*.08;
function run(r,base,swim,report=false){
  env.mapName=r.id;env.animalDB['개구리'].isCaught=swim;
  const grid=base?logic.maps[r.id]:r.tiles.map(row=>[...row].map(c=>parseInt(c,36)));
  let eligible=0,open=0,seed=79231;
  const nodes=new Map(),rolls=new Map();
  for(let y=0;y<grid.length;y++)for(let x=0;x<grid[y].length;x++){
    const t=grid[y][x];
    if(!A.free(r.id,t,swim)||A.exits.has(t))continue;
    const k=logic.tile(r.id,grid,x,y);
    if(!rolls.has(k)){
      // Select a representative species, skip item/rival/boss, force the last roll.
      const seq=[.513,.5,.5,.5];let yes=false;
      env.Math.random=()=>seq.shift()??0;env.battle=()=>{yes=true};
      logic.check(k);rolls.set(k,yes);
    }
    nodes.set(y*100+x,{ok:rolls.get(k),tile:k});open++;if(rolls.get(k))eligible++;
  }
  for(const [key,n] of nodes)n.next=[1,-1,100,-100].map(d=>nodes.get(key+d)).filter(Boolean);
  let hits=0;const visits=new Map();
  for(let i=0;i<1000;i++){
    let n=nodes.get(r.spawn[1]*100+r.spawn[0]);
    for(let j=0;j<100;j++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      n=n.next[Math.floor(seed/4294967296*n.next.length)];
      if(n.ok){hits++;if(report)visits.set(n.tile,(visits.get(n.tile)||0)+1)}
    }
  }
  if(report){
    // The sea selector has integer percentage boundaries. Evaluate each interval midpoint.
    const expected={},wet=[...nodes.values()].filter(n=>n.tile===27).length;
    for(const [k,steps] of visits){
      for(let i=0;i<100;i++){
        const seq=[(i+.5)/100,.5,.5,.5];
        env.Math.random=()=>seq.shift()??0;
        env.battle=name=>{expected[name]=(expected[name]||0)+steps*chance/100000};
        logic.check(k);
      }
    }
    assert(Math.abs(Object.values(expected).reduce((x,y)=>x+y,0)-hits*chance/1000)<1e-6);
    return {wet,expected};
  }
  return eligible+'/'+open+' | '+(hits/1000*chance).toFixed(2);
}
console.log('기존 → 시안, 일반 조우 가능 칸 / 이동 칸 | 100걸음당 일반 조우 기댓값');
for(const r of areas)for(const swim of ['pond','sea'].includes(r.id)?[false,true]:[false]){
 console.log(r.name+(swim?'(수영)':''),run(r,true,swim),'→',run(r,false,swim));
}

const sea=areas.find(r=>r.id==='sea');
for(const swim of [false,true]){
  const a=run(sea,true,swim,true),b=run(sea,false,swim,true);
  console.log('바다',swim?'수영 후':'수영 전','27번 칸',a.wet,'→',b.wet);
  for(const name of ['게','짱뚱어','갈매기','펠리컨','조개','상어']){
    console.log(name,a.expected[name].toFixed(3),'→',b.expected[name].toFixed(3));
  }
}
