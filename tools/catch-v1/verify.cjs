// Extract just the existing animal names, observation clues, and three short quiz items.
// Run without arguments to ensure the preview still agrees with this checkout.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../..'),src=fs.readFileSync(path.join(root,'index.html'),'utf8');
const layout=require('../../static/atlas-v1/layout.json');
const items=['포충망','낚싯대','물고기 떡밥','특제 영양식'];
const [db,works]=vm.runInNewContext(src.slice(src.indexOf('const animalDB = {'),src.indexOf('const fullFileMap = {'))+
  src.slice(src.indexOf('function getAnimalType('),src.indexOf('function openBag('))+';[animalDB,checkItemEffective]',{},{timeout:1000});
const catalog={},counts=[0,0,0,0];
for(const region of layout)for(const actor of region.actors){
 if(['rival','pilot'].includes(actor.type))continue;
 const name=actor.name,row=db[name];assert.ok(row&&!catalog[name],name);
 const tools=items.filter(s=>works(s,name));assert.equal(tools.length,1,name);assert.ok(works('마스터 포충망',name));
 const tool=items.indexOf(tools[0]);counts[tool]++;
 const questions=row.q.filter(q=>q.o.length===3&&q.o[q.a]&&!/몇 급|등급|멸종위기|문화재/.test(q.q))
   .sort((a,b)=>a.q.length-b.q.length).slice(0,3);
 assert.equal(questions.length,3,name);
 catalog[name]={tool,boss:!!row.isBoss,look:row.look,questions};
}
assert.equal(Object.keys(db).length,Object.keys(catalog).length);
const file=path.join(root,'static/catch-v1/catalog.json'),out=JSON.stringify(catalog,null,1)+'\n';
if(process.argv.includes('--write'))fs.writeFileSync(file,out);
assert.equal(fs.readFileSync(file,'utf8'),out);
console.log('OK',Object.keys(catalog).length,'animals,',Object.values(catalog).filter(a=>a.boss).length,'special,',counts);
const fx=require('../../static/catch-v1/effects')();
for(const entry of Object.values(catalog)){
  for(const hp of [100,40,39,30]){
    assert.equal(fx.rate(entry,hp,false),entry.boss?(hp<40 ? .62 : .12):(hp<40 ? .92 : .22));
    assert.equal(fx.rate(entry,hp,true),entry.boss ? .8 : 1);
  }
}
