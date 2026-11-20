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
    console.log(`${name}: travel, habitats, restore positions OK`);
}
for(const css of assets)for(const m of css.matchAll(/url\('([^']+)'\)/g))assert(fs.existsSync(path.join(root,m[1])),`Missing asset: ${m[1]}`);
for(const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){
    if(m[1].includes('type="module"'))continue;
    new vm.Script(m[2]);
}
console.log('All rendered assets exist; inline game scripts parse.');
