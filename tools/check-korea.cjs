const fs=require('fs'),A=require('../static/atlas-v1/engine.js')
const plan=require('../docs/korea-v1/plan.json')
const assert=require('node:assert/strict')
const groups={north:['baekdu','cheorwon','seorak'],south:['seocheon','upo','jiri','jeju'],islands:['ulleung','dokdo'],homigot:['homigot']}
const list=[]
for(const [group,ids] of Object.entries(groups))for(const id of ids){
 const manifest='static/'+id+'-v1/layout.json'
 const r=JSON.parse(fs.readFileSync(manifest))
 assert.equal(r.id,id)
 assert.equal(r.cellPx,56)
 assert.deepEqual(r.dimensions,[24,20])
 assert.equal(r.tiles.length,20)
 r.tiles.forEach(row=>assert.match(row,/^[03]{24}$/))
 assert(fs.existsSync(r.map))
 const p=A.paths(r,r.spawn,false)
 const count=r.tiles.join('').split('0').length-1
 assert(count>0)
 assert.equal(p.prev.size,count,id)
 assert.equal(r.stops.length,3)
 for(const stop of r.stops)assert(p.route(...stop.xy)?.length>0,stop.name)
 list.push({id,name:r.name,map:r.map,manifest,walkable:count,preview:'https://gpt-art.animal2.pages.dev/tools/'+group+(group==='homigot'?'':'?area='+id)})
}
const ordered=plan.regions.map(r=>list.find(v=>v.name===r.name))
assert.equal(ordered.length,10)
assert.equal(new Set(ordered.filter(Boolean)).size,10)
const file='static/korea-v1/maps.json'
if(process.argv.includes('--write'))fs.writeFileSync(file,JSON.stringify(ordered,null,2)+'\n')
assert.deepEqual(JSON.parse(fs.readFileSync(file)),ordered)
console.log('10 regions, 30 stops,',ordered.reduce((s,r)=>s+r.walkable,0),'reachable cells')
