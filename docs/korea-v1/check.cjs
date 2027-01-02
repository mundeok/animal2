// node docs/korea-v1/check.cjs [path/to/claude-review/animals.json]
const assert = require('node:assert/strict')
const fs = require('node:fs')
const plan = require('./plan.json')
const world = require('../../static/dex-v1/sample.json')
const md = fs.readFileSync(__dirname+'/README.md','utf8')
const {regions,reuse,stories} = plan
const main = regions.flatMap(r=>[...r.others,r.leader])
const extra = regions.flatMap(r=>r.alsoAppears)
const newStory = stories.filter(s=>s.newEntry).map(s=>s.animal)
assert.equal(new Set(regions.map(r=>r.name)).size,10)
assert.equal(new Set(main).size,40)
assert.equal(extra.length,9)
assert.equal(world.length,62)
assert.deepEqual(world.filter(a=>main.includes(a.name)).map(({id,name})=>({id,name})),reuse)
assert.equal(reuse.length,5)
assert.equal(new Set([...world.map(a=>a.name),...main,...newStory]).size,plan.rules.collectionGoal)
const mark=n=>n+(reuse.some(a=>a.name===n)?'★':'')
for(const r of regions){
 assert.equal(r.others.length,3)
 const all=[...r.others,r.leader,...r.alsoAppears]
 assert.equal(new Set(all).size,all.length)
 assert(all.every(x=>main.includes(x)))
 assert(md.includes('| '+[r.name,r.others.map(mark).join(', '),mark(r.leader),r.alsoAppears.map(mark).join(', ')||'없음'].join(' | ')+' |'))
}
assert.deepEqual(newStory,['토종여우','강치','한국호랑이'])
assert.deepEqual(stories.filter(s=>s.memory).map(s=>s.animal),['강치','한국호랑이'])
assert.equal(plan.rules.storyOnly.maxMemoryPerTeam,1)
assert.equal(stories.length,5)
for(const s of stories){
 assert.equal(s.battleRequires,s.newEntry?'storyComplete':'wildCatch')
 assert.equal(main.includes(s.animal),!s.newEntry)
 if(s.unlock.wonRegion) assert(regions.some(r=>r.name===s.unlock.wonRegion))
}
if(process.argv[2]){
 const ref=JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
 assert.deepEqual(ref.regions,regions)
 assert.deepEqual(ref.reuse,reuse)
 console.log('Claude animals.json matches')
}
console.log('OK: 10 regions, 40 primary + 9 shared placements, 62 + 35 + 3 = 100')
