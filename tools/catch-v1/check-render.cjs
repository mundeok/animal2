// Optional off-screen smoke test. Requires @napi-rs/canvas in the test environment.
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const assert=require('node:assert/strict'),path=require('node:path');
const base=path.resolve(__dirname,'../..');
const net=require('../../static/pond-encounter-v1/capture');
const art=require('../../static/atlas-v1/art')(require('../../static/atlas-v1/engine'),createCanvas,src=>loadImage(path.join(base,src)));
const fx=require('../../static/catch-v1/effects')(createCanvas,art,net);
const all=require('../../static/atlas-v1/layout.json'),data=require('../../static/catch-v1/catalog.json');
(async()=>{
 const frame=createCanvas(960,640),photo=createCanvas(248,190);let count=0;
 for(const r of all)for(const a of r.actors){
   const d=data[a.name];if(!d)continue;
   for(const alternate of [false,true]){
     const p=await fx.prepare(r,a,alternate,alternate,alternate&&!d.boss);
     assert.ok(p.x-p.w/2>0&&p.x+p.w/2<384&&p.y-p.h>0&&p.y<256,a.name);
     // Exercise idle poses without modifying the underlying capture sprite.
     const original=p.sprite.toBuffer('image/png');
     for(const ms of [0,218,568,1240])fx.render(frame,p,d.tool,false,-1,null,ms);
     assert.deepEqual(p.sprite.toBuffer('image/png'),original,a.name);
     fx.render(frame,p,d.tool,true);fx.photo(photo,frame,p);
     for(const tool of [d.tool,4])for(const success of [false,true]){
       const {beats,reveal}=net.timing(p.gold);
       for(const t of [0,476,...beats.map(t=>t+81),reveal+237,reveal+530,reveal+920])fx.render(frame,p,tool,success,t);
       count++;
     }
   }
 }
 assert.equal(count,496);
 console.log('OK',count,'장면 조합');
})().catch(e=>{console.error(e);process.exitCode=1});
