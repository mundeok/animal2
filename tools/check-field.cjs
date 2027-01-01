/* New maps, encounter actors, rival spots and old saves must agree. Run: node tools/check-field.cjs  (--write rebuilds layout.js) */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),has=f=>assert(fs.existsSync(path.join(root,f)),'Missing '+f);
const regions=JSON.parse(read('static/atlas-v1/layout.json'));
const js='// Made from static/atlas-v1/layout.json by: node tools/check-field.cjs --write\nconst FieldLayout = '+JSON.stringify(regions)+';\n';
if(process.argv.includes('--write'))fs.writeFileSync(path.join(root,'static/field-v1/layout.js'),js);
assert.equal(read('static/field-v1/layout.js'),js,'layout.js is out of date');
const html=read('index.html'),A=require(path.join(root,'static/atlas-v1/engine.js'));
const box={Image:function(){return {};},PondView:{prepareExplorers(){}},document:{createElement:()=>({style:{}})}};vm.createContext(box);
vm.runInContext(read('static/world-art.js')+read('static/garden-v3/garden.js')+';this.art=WorldArt;this.garden=GardenView.layout;',box);
const animals=vm.runInNewContext(html.slice(html.indexOf('const animalDB = {'),html.indexOf('const fullFileMap = {'))+';animalDB');
const files=vm.runInNewContext(html.slice(html.indexOf('const fullFileMap = {')).match(/const fullFileMap = \{[\s\S]*?\};/)[0]+';fullFileMap');
const seen=new Set();let saves=0,moved=0;
for(const r of regions){
    has(r.map);Object.values(r.scenes).forEach(has);
    for(const a of r.actors){has(a.file);if(a.scene)assert(r.scenes[a.scene],a.name);if(animals[a.name]){seen.add(a.name);assert.equal(a.file,'static/'+files[a.name],a.name);}}
    const grid=r.tiles.map(row=>[...row].map(c=>parseInt(c,36)));
    if(r.id==='garden'){assert.deepEqual(grid,JSON.parse(JSON.stringify(box.garden)),'Garden grid must stay the same');continue;}
    const old=Function('return '+html.match(new RegExp(`const ${r.id} = (\\[[\\s\\S]*?\\]);`))[1])();box.art.prepare(r.id,old);
    assert.deepEqual([grid.length,grid[0].length],[old.length,old[0].length]);
    // Arrivals in doMove must stand on open ground, and every exit must stay on its old tile.
    for(const [x,y] of r.id==='underground'?[[7,8]]:[[7,1],[7,12]])assert(A.free(r.id,grid[y][x],false)&&!A.exits.has(grid[y][x]),`${r.id} arrival ${x},${y}`);
    old.forEach((row,y)=>row.forEach((t,x)=>assert.equal(A.exits.has(t),A.exits.has(grid[y][x]),`${r.id} exit ${x},${y}`)));
    for(const frog of [false,true]){
        const reach=A.paths(r,r.spawn,frog).prev;
        old.forEach((row,y)=>row.forEach((t,x)=>{
            if(!A.free(r.id,t,frog)||A.exits.has(t))return;
            const [u,v]=box.art.safePosition(grid,x,y,frog,r.id);saves++;if(u!==x||v!==y)moved++;
            assert(reach.has(u+','+v)&&!A.exits.has(grid[v][u]),`${r.id} save ${x},${y} -> ${u},${v}`);
        }));
    }
}
assert.equal(seen.size,Object.keys(animals).length,'Every animal needs a place in a scene');
console.log(`PASS: ${regions.length} maps, ${seen.size} animals, ${saves} old save positions (${moved} moved to a near tile).`);
