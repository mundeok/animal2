// Validate travel and animal habitats against the actual game map data.
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sandbox={}; vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root,'static/world-art.js'),'utf8')+';this.art=WorldArt;',sandbox);
const names=['pond','desert','polar','sea','deepsea','jungle','forest','underground'];
const habitats={pond:[9,7,6],desert:[12,13],polar:[14,15,17],sea:[27,28,29],deepsea:[28,29],jungle:[30],forest:[1,2],underground:[24,25]};
const blocked=new Set([3,4,11,16,19,22,31,32,33,34,35,36,38]);
function walk(map,sx,sy,swim,name){
    const queue=[[sx,sy]],seen=new Set([`${sx},${sy}`]);
    for(let i=0;i<queue.length;i++){
        const [x,y]=queue[i];
        for(const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0]]){
            const nx=x+dx,ny=y+dy,t=map[ny]?.[nx],k=`${nx},${ny}`;
            if(t===undefined||blocked.has(t)||t===6&&(!swim||name==='deepsea')||seen.has(k))continue;
            seen.add(k);queue.push([nx,ny]);
        }
    }
    return {seen,tiles:new Set(queue.map(([x,y])=>map[y][x]))};
}
let assets=new Set();
for(const name of names){
    const match=html.match(new RegExp(`const ${name} = (\\[[\\s\\S]*?\\]);`));
    assert(match,`Missing map ${name}`);
    const map=JSON.parse(match[1].replace(/,\s*]/g,']'));
    sandbox.art.prepare(name,map);
    const copy=JSON.stringify(map);sandbox.art.prepare(name,map);assert.equal(JSON.stringify(map),copy,'layout must be stable');
    const starts=name==='underground'?[[7,8]]:[[7,1],[7,12]];
    for(const swim of [false,true])for(const [sx,sy] of starts){
        const {seen,tiles}=walk(map,sx,sy,swim,name);
        if(name==='underground')assert(seen.has('6,7'),'ladder inaccessible');
        else for(const y of [0,map.length-1])for(const x of [7,8])assert(seen.has(`${x},${y}`),`${name}: portal inaccessible`);
        for(const t of habitats[name])if(t!==6||swim)assert(tiles.has(t),`${name}: habitat ${t} inaccessible`);
    }
    // Old saved positions in newly placed obstacles recover to walkable ground.
    for(let y=0;y<map.length;y++)for(let x=0;x<map[y].length;x++){
        const [nx,ny]=sandbox.art.safePosition(map,x,y,false,name);
        assert(!blocked.has(map[ny][nx])&&map[ny][nx]!==6,`${name}: unsafe restored position`);
        const el={style:{},classList:{add(){}},appendChild(child){assets.add(child.style.backgroundImage);}};
        sandbox.document={createElement(){return {style:{}};}};
        sandbox.art.paintTile(el,name,map,x,y);assets.add(el.style.backgroundImage);
    }
    for(const p of sandbox.art.scenery(name,map))assets.add(`url('${p.image}')`);
    if(['pond','deepsea','desert','jungle'].includes(name)){
        for(let i=0;i<4;i++)assets.add(`url('static/habitat-gpt-v2/${name}-ground-${i}.png')`);
        for(let y=0;y<map.length;y++)for(let x=0;x<map[y].length;x++){
            const weights=sandbox.art.coastPixelWeights(map,x+.25,y+.75,name);
            assert(weights.every(v=>Number.isFinite(v)&&v>=0));
            assert(Math.abs(weights.reduce((a,b)=>a+b,0)-1)<1e-8,'Ground weights must not leave gaps');
        }
        for(const p of sandbox.art.scenery(name,map)){
            assert(p.left>=0&&p.top>=0&&p.left+p.w<=map[0].length&&p.top+p.h<=map.length,`${name}: prop outside map`);
            for(const y of [0,map.length-1])for(const x of [7,8])
                assert(!(x+.5>p.left&&x+.5<p.left+p.w&&y+.5>p.top&&y+.5<p.top+p.h),`${name}: portal covered by scenery`);
        }
    }
    if(name==='pond'){
        assert.equal(map.flat().filter(t=>t===8).length,5,'Footbridge must stay short');
        assert.equal(map[17][1],9,'West bridge landing must be dry land');
        assert.equal(map[17][7],0,'East bridge landing must connect to trail');
        assert.equal(sandbox.art.groundMaterial('pond',map,4,17),2,'Bridge must retain water below');
        for(let x=11;x<=21;x++)assert.notEqual(map[7][x],8,'Old main-pond bridge must be removed');
        const [rx,ry]=sandbox.art.safePosition(map,13,7,false,'pond');
        assert(walk(map,rx,ry,false,'pond').seen.has('7,0'),'Old bridge saves must not get stranded');
        for(const p of sandbox.art.scenery(name,map).filter(p=>p.image.endsWith('pond-prop-0.png')))
            assert.equal(map[Math.floor(p.foot)][Math.floor(p.left+p.w/2)],9,'Reeds belong on banks');
    }
    console.log(`${name}: travel, habitats, restore positions OK`);
}
for(const css of assets)for(const m of css.matchAll(/url\('([^']+)'\)/g))assert(fs.existsSync(path.join(root,m[1])),`Missing asset: ${m[1]}`);
for(const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){
    if(m[1].includes('type="module"'))continue;
    new vm.Script(m[2]);
}
console.log('All rendered assets exist; inline game scripts parse.');
