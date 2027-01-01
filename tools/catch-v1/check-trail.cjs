// A guided path is a preview, not a simulation of encounter rates in the live game.
const assert=require('node:assert/strict');
const A=require('../../static/atlas-v1/engine'),T=require('../../static/catch-v1/tracks')(A);
const regions=require('../../static/atlas-v1/layout.json'),catalog=require('../../static/catch-v1/catalog.json');
const entries=r=>r.actors.map(a=>({a,data:catalog[a.name]})).filter(e=>e.data);
const pond=regions.find(r=>r.id==='pond');
let seed=28197;
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
let total=0,emptyNight=0,special=0;
for(let run=0;run<20;run++){
  const book=new Set();
  for(const r of regions){
    const animals=entries(r);
    let pos=T.entry(r),night=run%2===1;
    assert.ok(A.paths(r,r.spawn,false).route(...pos));
    for(let i=0;i<animals.length;i++){
      let plan=T.plan(r,pos,night,animals,book,rand);
      if(!plan.signals.length&&night){
        night=false;emptyNight++;plan=T.plan(r,pos,night,animals,book,rand);
      }
      if(r===pond&&!i)assert.equal(plan.signals[0]?.item.a.name,'개구리');
      assert.equal(plan.remaining,animals.length-i);
      assert.ok(plan.signals.length>0&&plan.signals.length<=3,r.id+' '+i);
      const offered=new Set();
      for(const {xy,item,distance} of plan.signals){
        const n=item.a.name;
        assert.ok(!book.has(n)&&!offered.has(n),n);offered.add(n);
        const t=A.tile(r,...xy),path=A.paths(r,pos,book.has('개구리')).route(...xy);
        assert.ok(distance>0&&path?.length===distance&&T.same(xy,path.at(-1)));
        assert.ok(path.every(p=>!A.gate(r.id,A.tile(r,...p))));
        assert.equal(!!item.data.boss,i===animals.length-1);
        if(!item.data.boss)assert.ok(T.eligible(r.id,t,night).includes(n),n);
        if(r===pond&&t===6)assert.ok(book.has('개구리'));
      }
      const pick=plan.signals[Math.floor(rand()*plan.signals.length)];
      pos=pick.xy;book.add(pick.item.a.name);
      if(plan.special)special++;
      total++;
    }
    const done=T.plan(r,pos,false,animals,book,rand);
    assert.equal(done.signals.length,0);assert.equal(done.remaining,0);
  }
  assert.equal(book.size,62);
}
assert.ok(emptyNight>0);assert.equal(special,180);
assert.ok(!A.paths(pond,pond.spawn,false).route(13,3));
assert.ok(A.paths(pond,pond.spawn,true).route(13,3));
assert.ok(T.eligible('garden',2,true).length===0);
console.log('OK',total,'기록 경로, 희귀',special,'건, 낮 전환',emptyNight,'회, 중복 없음');
