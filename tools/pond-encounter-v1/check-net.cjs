// Run with Node. Exercise the actual timeline with a manual frame clock, no browser required.
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../../static/pond-encounter-v1/capture.js'),'utf8');
function trial(gold,success,mode){
  let now=0,raf=null,resize=null,zoom,active=false,ended=0,images=0;
  const events=[],sounds=[],frog={};
  const env={module:{},performance:{now:()=>now},
    requestAnimationFrame:f=>{assert.equal(raf,null);raf=f;return 1},
    cancelAnimationFrame:()=>{raf=null},
    window:{
      addEventListener:(type,f)=>{assert.equal(type,'resize');resize=f},
      removeEventListener:(type,f)=>{assert.equal(f,resize);resize=null}
    }};
  vm.runInNewContext(src,env);
  const net=env.module.exports;
  const g=new Proxy({drawImage(s){assert.equal(s,frog);images++}},{
    get(obj,k){return obj[k]||((...args)=>{assert.ok(args.every(Number.isFinite),k)})}
  });
  const box=(left,top,width,height)=>({left,top,width,height,bottom:top+height});
  const elements={
    '#sprite':frog,'#net-scene':{getContext:()=>g},
    '#place':{getBoundingClientRect:()=>box(234,28,79,54)},
    '.land':{getBoundingClientRect:()=>box(0,0,384,256),style:{
      setProperty(k,v){zoom=v;assert.ok(v>=1&&v<=1.571)},removeProperty(){zoom=undefined}
    }}
  };
  const stage={querySelector:k=>elements[k],classList:{add(){active=true},remove(){active=false}}};
  const play=net.play({stage,gold,success,done(){ended++},cue:k=>sounds.push(k),update:(n,k)=>events.push([n,k])});
  function next(t){
    now=t;
    if(!raf)return;
    const cb=raf;raf=null;images=0;cb(now);
    if(active){
      const visible=success||t<net.timing(gold).reveal+550;
      assert.equal(images,visible?1:0,'frog at '+t+'ms');
    }
  }
  assert.ok(active);resize();
  if(mode==='through'){
    for(let t=10;t<=3700;t+=10)next(t);
    assert.deepEqual(events.filter(e=>e[1]==='shake').map(e=>e[0]),[1,2,3]);
    assert.equal(events.some(e=>e[1]==='pause'),gold);
    assert.deepEqual(sounds,['cast','land','shake','shake','shake',...(success?['win']:['hop','water'])]);
  }else if(mode==='cancel'){next(800);play.cancel()}
  else if(mode==='skip'){next(1350);play.finish()}
  else next(5000);
  play.finish();play.cancel();next(6000);
  assert.equal(ended,mode==='cancel'?0:1);assert.equal(active,false);
  assert.equal(raf,null);assert.equal(resize,null);assert.equal(zoom,undefined);
}
for(const gold of [false,true])for(const success of [false,true])
  for(const mode of ['through','skip','cancel','late'])trial(gold,success,mode);
console.log('OK · 일반/황금 × 성공/탈출 × 재생/건너뛰기/취소/지연 = 16건');
