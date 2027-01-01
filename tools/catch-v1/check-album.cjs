// No browser or network needed. Verify every cross-region comparison and sample isolation.
const assert=require('node:assert/strict');
const M=require('../../static/catch-v1/album')();
const areas=require('../../static/atlas-v1/layout.json'),catalog=require('../../static/catch-v1/catalog.json');
const all=areas.flatMap(r=>r.actors.map(a=>({r,a,data:catalog[a.name]}))).filter(it=>it.data);
const book=new Map();
for(const name of M.sample){
  const item=all.find(x=>x.a.name===name);
  assert.equal(M.entry(item,name,'sample',false).name,name);
}
assert.equal(book.size,0);
let i=0;
for(const item of all){
  const n=item.a.name,gold=!item.data.boss&&i%2===0,night=i%3===0;
  M.record(book,item,gold?'황금 '+n:n,i,night);
  M.record(book,item,n,'again',!night);
  const record=book.get(n);
  assert.equal(record.photo,i++);assert.equal(record.night,night);
  assert.equal(record.gold,gold);assert.equal(record.rare,item.data.boss);
  assert.equal(record.place,item.r.name);
}
assert.equal(book.size,62);assert.equal(M.filter(book,'')[0].photo,61);
for(const r of areas){
  const here=M.filter(book,r.id);
  assert.equal(here.length,all.filter(x=>x.r===r).length);
  assert.ok(here.every(e=>e.area===r.id));
}
const names=[...book.keys()],specific=new Set();
let count=0;
for(let l=0;l<names.length;l++)for(let k=0;k<l;k++){
  const a=names[l],b=names[k],q=M.question(a,b);
  assert.equal(q,M.question(b,a));assert.ok(q.endsWith('?'));count++;specific.add(q);
}
assert.equal(specific.size,13);assert.equal(count,1891);
console.log('OK',book.size,'종 ·',count,'짝 · 12개 맞춤 질문 · 예시 6종 분리');
