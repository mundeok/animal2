/* The garden painting, its walking grid and its front layers must agree. Run: node tools/check-garden.cjs */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..');
const picture={complete:true,naturalWidth:1};
const box={Image:function(){return picture;},PondView:{prepareExplorers(){}}};vm.createContext(box);
vm.runInContext(fs.readFileSync(path.join(root,'static/garden-v3/garden.js'),'utf8')+';this.view=GardenView;',box);
const {view}=box,grid=JSON.parse(JSON.stringify(view.layout)),walk=t=>[0,1,2].includes(t);
assert.deepEqual(grid,JSON.parse(fs.readFileSync(path.join(root,'tools/garden-v3/layout-proposal.json'),'utf8')).grid,'Preview and game must share one grid');
assert(grid.length===20&&grid.every(r=>r.length===24));
for(const [x,y] of [[7,1],[7,8],[7,18]])assert.equal(grid[y][x],0,'Arrival points stay on the path');
for(const [x,y,t] of [[7,0,5],[8,0,5],[7,19,10],[8,19,10],[6,10,23]])assert.equal(grid[y][x],t,'Exits keep their places');
const seen=new Set(['7,1']),queue=[[7,1]],exits=new Set();
for(const [x,y] of queue)for(const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0]]){
    const t=grid[y+dy]?.[x+dx],k=`${x+dx},${y+dy}`;
    if([5,10,23].includes(t))exits.add(k);
    if(walk(t)&&!seen.has(k)){seen.add(k);queue.push([x+dx,y+dy]);}
}
assert.equal(seen.size,grid.flat().filter(walk).length,'No walkable tile may be cut off');assert.equal(exits.size,5);
for(let y=0;y<20;y++)for(let x=0;x<24;x++){
    const [nx,ny]=view.safePosition(grid,x,y);
    assert(walk(grid[ny][nx]),'Restored saves must land on ordinary ground');
    if(walk(grid[y][x]))assert(nx===x&&ny===y,'Valid saves must not move');
}
picture.complete=false;const old=[[3]];assert.equal(view.prepare(old),false);assert.deepEqual(old,[[3]],'Without the painting the original obstacles stay');
for(const f of ['map.webp','encounter.webp',...view.props.map(p=>`front/${p.name}.webp`)])assert(fs.existsSync(path.join(root,'static/garden-v3',f)),`Missing ${f}`);
console.log(`PASS: garden grid, ${seen.size} connected tiles, ${exits.size} exits, restored saves, fallback, front layers.`);
