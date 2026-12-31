/* The underground painting, its exit and its actors must agree with the real map. Run: node tools/check-underground.cjs */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const plan=JSON.parse(read('tools/underground-v1/layout-proposal.json'));
const picture={complete:true,naturalWidth:1},exits=[];
const box={Image:function(){return picture;},PondView:{prepareExplorers(){}},document:{createElement:()=>({style:{}})}};vm.createContext(box);
vm.runInContext(read('static/world-art.js')+';this.world=WorldArt;'+read('static/garden-v3/garden.js')+read('static/underground-v1/underground.js')+';this.view=UndergroundView;',box);
const map=Array.from({length:16},()=>Array(16).fill(24));box.world.prepare('underground',map);
assert.deepEqual(JSON.parse(JSON.stringify(map)),plan.gameGrid,'The painting was made for this exact map');
assert.equal(map[plan.exit[1]][plan.exit[0]],26);assert.equal(map[plan.arrival[1]][plan.arrival[0]],24);
const before=JSON.stringify(map);
assert.equal(box.view.paint({appendChild:e=>{if(e.className==='underground-exit')exits.push(e.style.gridArea);}},map),true);
assert.deepEqual(exits,[`${plan.exit[1]+1} / ${plan.exit[0]+1}`],'The exit is drawn once, on its tile');
assert.equal(JSON.stringify(map),before,'Painting must not change where players can walk');
for(const a of plan.actors){
    const b=box.view.actors[a.name];assert(b,`Missing ${a.name}`);
    assert.deepEqual(JSON.parse(JSON.stringify([b.scene,b.size,b.box,b.at,b.ground,b.max,b.type])),
        [a.scene,a.sourcePx,a.visibleRectPx,a.anchor,a.shadowY,[a.maxVisibleWidth,a.maxVisibleHeight],a.type],a.name);
    assert(fs.existsSync(path.join(root,a.file)),`Missing ${a.file}`);
    assert(fs.existsSync(path.join(root,'static/underground-v1',a.scene+'.webp')));
}
picture.complete=false;assert.equal(box.view.paint({appendChild(){throw Error('Nothing to draw');}},map),false,'Without the painting the original tiles stay');
console.log(`PASS: underground map unchanged, 1 exit, ${plan.actors.length} actors, fallback.`);
