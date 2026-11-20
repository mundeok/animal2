// Regression tests run the actual encounter and HUD functions from index.html.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
function fn(name){
    const start=html.indexOf(`        function ${name}(`);
    assert(start>=0,`Missing ${name}`);
    const next=html.indexOf('\n        function ',start+20);
    return html.slice(start,next);
}
const nodes=new Map();
function node(id){if(!nodes.has(id))nodes.set(id,{style:{},parentElement:{style:{}},appendChild(child){nodes.set(child.id,child);}});return nodes.get(id);}
let encountered=[];
const game={
    Math:Object.assign(Object.create(Math),{random:()=>.05}),
    document:{getElementById:node,createElement:()=>({style:{}})},
    mapName:'garden',px:7,py:5,isTutorialDone:true,reEncounterMode:true,currentWeather:'clear',
    isNightTime:()=>false,getDynamicEncounterRate:()=>0,showTrophyCabinetButton(){},
    battle:name=>encountered.push(name),rivalBattle(){throw Error('Unexpected rival');},msg(){},
};
vm.createContext(game);
const db=html.match(/const animalDB = (\{[\s\S]*?\n        \});/)[1];
vm.runInContext('this.animalDB='+db,game);
for(const name of ['MAP_LABELS','MAP_SEARCH_HINTS'])vm.runInContext(html.match(new RegExp(`const ${name} = [^\\n]+`))[0]+`;this.${name}=${name};`,game);
for(const name of ['isSafeExplorationTile','check','updateMapProgress'])vm.runInContext(fn(name),game);
for(const x of [7,8,9,12]){
    game.px=x;encountered=[];game.check(1);
    assert.equal(encountered[0],'달팽이',`Grass at column ${x} must allow encounters`);
    for(const tile of [0,5,8,10,23,26]){
        encountered=[];game.check(tile);assert.equal(encountered.length,0,`Safe terrain ${tile} at ${x}`);
    }
}
const cases={garden:[1,'달팽이'],pond:[9,'개구리'],desert:[12,'낙타'],polar:[14,'순록'],sea:[27,'게'],deepsea:[29,'불가사리'],jungle:[30,'고릴라'],forest:[1,'다람쥐'],underground:[24,'개미']};
for(const [name,[tile,expected]] of Object.entries(cases)){
    game.mapName=name;game.px=7;encountered=[];game.check(tile);
    assert.equal(encountered[0],expected,`${name} actual encounter`);
    game.updateMapProgress();
    assert(node('prog-label').innerText.startsWith(game.MAP_LABELS[name]+' '),`${name} HUD`);
    assert(!node('prog-label').innerText.includes('/0마리'),`${name} habitat count`);
}
game.mapName='garden';game.animalDB['달팽이'].isCaught=true;game.reEncounterMode=false;
encountered=[];game.check(1);assert.equal(encountered.length,0,'Caught animals stay skipped in safe mode');
game.reEncounterMode=true;game.check(1);assert.equal(encountered[0],'달팽이');
// The same refresh must replace every label, including the non-habitat lab.
for(const name of ['pond','lab','garden','forest']){
    game.mapName=name;game.updateMapProgress();
    assert(node('prog-label').innerText.startsWith(game.MAP_LABELS[name]));
}
assert.equal(node('prog-label').innerText.startsWith('숲 0/5마리'),true);
assert(fn('draw').includes('updateMapProgress();'));
assert(fn('draw').includes('renderQuestPanel();'));
const preview=fs.readFileSync(path.join(root,'preview-garden.html'),'utf8');
assert(!/check\s*=\s*function/.test(preview),'Preview must use real encounters');
assert(!/saveGame\s*=\s*function/.test(preview),'Preview must exercise saving');
assert(!preview.includes('www.gstatic.com/firebasejs'),'Preview must not connect to production Firebase');
// Exercise the generated preview storage adapter against existing main-game data.
const data=new Map([['beastGame_player','real-save'],['animalQuests','real-quests']]);
const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
const storageProxy=new Proxy(storage,{ownKeys:()=>[...data.keys()],getOwnPropertyDescriptor:()=>({enumerable:true,configurable:true})});
const storageContext={localStorage:storageProxy};vm.createContext(storageContext);
vm.runInContext(preview.match(/const previewStorage = [\s\S]*?\n};/)[0]+';this.store=previewStorage;',storageContext);
const store=storageContext.store;
store.setItem('beastGame_player','preview-save');assert.equal(store.getItem('beastGame_player'),'preview-save');
store.clear();assert.equal(data.get('beastGame_player'),'real-save');assert.equal(data.get('animalQuests'),'real-quests');
assert.equal(store.getItem('beastGame_player'),null);
console.log('PASS: real encounters in 9 habitats, terrain safety, re-encounter mode, HUD transitions, isolated playable preview.');
