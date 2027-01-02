// node docs/korea-v1/check.cjs [path/to/claude-review/animals.json]
const assert=require('node:assert/strict')
const fs=require('node:fs')
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
const p=require('./plan.json'),world=require('../../static/dex-v1/sample.json')
const md=read('README.md'),catalog=read('catalog.md')
const {regions,stories,newEntries,rules,album}=p
const all=[...world,...newEntries]
const ordered=a=>[...a].sort()
const wild=r=>[...r.others,r.leader,...r.alsoAppears]
const primary=regions.flatMap(r=>[...r.others,r.leader])
const encounters=regions.flatMap(wild)
const unique=new Set(encounters)
assert.equal(world.length,62)
assert.deepEqual(all.map(a=>a.id).sort((a,b)=>a-b),Array.from({length:109},(_,i)=>i+1))
assert.equal(new Set(all.map(a=>a.name)).size,109)
assert.equal(rules.collectionGoal,109)
assert.equal(rules.worldCompletion,62)
assert.equal(rules.worldRanking,'worldOnly')
assert.deepEqual(newEntries.slice(-7).map(a=>a.name),['멧돼지','청설모','맛조개','동박새','혹돔','비바리뱀','가물치'])
assert.equal(new Set(regions.map(r=>r.name)).size,10)
assert.equal(primary.length,49)
assert.equal(new Set(primary).size,49)
assert.equal(encounters.length,64)
assert.equal(unique.size,50)
assert.deepEqual(world.filter(a=>unique.has(a.name)).map(({id,name})=>({id,name})),p.reuse)
assert.equal(p.reuse.length,6)
assert.deepEqual(ordered(newEntries.filter(a=>a.type==='wild').map(a=>a.name)),ordered([...unique].filter(n=>!world.some(a=>a.name===n))))
const mark=n=>n+(p.reuse.some(a=>a.name===n)?'★':'')
for(const r of regions){
 assert.equal(new Set(wild(r)).size,wild(r).length)
 assert(md.includes('| '+[r.name,r.others.map(mark).join(', '),mark(r.leader),r.alsoAppears.map(mark).join(', ')||'없음',wild(r).length].join(' | ')+' |'))
}
assert.equal(catalog.split('\n').filter(x=>/^\| \d+ /.test(x)).length,109)
for(const a of all)assert(catalog.includes('| '+a.id+' | '+a.name+' | '))
assert.equal(stories.length,5)
assert.deepEqual(stories.filter(s=>s.memory).map(s=>s.animal),['강치','한국호랑이'])
assert.deepEqual(stories.filter(s=>s.newEntry).map(s=>s.animal),newEntries.filter(a=>a.type==='story').map(a=>a.name))
assert.equal(rules.storyOnly.maxMemoryPerTeam,1)
assert.equal(rules.storyCompletionCountsAsCatch,false)
for(const s of stories){
 assert.equal(s.battleRequires,s.newEntry?'storyComplete':'wildCatch')
 assert.equal(unique.has(s.animal),!s.newEntry)
 if(s.unlock.wonRegion)assert(regions.some(r=>r.name===s.unlock.wonRegion))
}
assert.deepEqual(album.photos.map(x=>x.animal),['칡소','제주마'])
for(const k of ['wild','dex','battle','shiny','countsForProgress'])assert.equal(album[k],false)
for(const n of [...album.photos.map(x=>x.animal),...p.deferred.map(x=>x.name),...p.excluded])assert(!all.some(a=>a.name===n))
if(process.argv[2]){
 const ref=JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
 assert.equal(ref.counts.adoptedPlusRecommended,109)
 assert.equal(ref.regions.length,regions.length)
 for(const r of ref.regions){
  const match=regions.find(z=>z.name===r.name)
  assert.equal(match.leader,r.leader)
  const added=[...r.candidates,...r.reuseCandidates,...r.recommended].filter(x=>x.verdict==='채택').map(x=>x.name)
  assert.deepEqual(ordered(wild(match)),ordered([...wild(r),...added]))
 }
 console.log('Claude: all regions, leaders and adopted placements match')
}
console.log('OK: 62 + 44 + 3 = 109; 64 placements; 2 album photos excluded')
