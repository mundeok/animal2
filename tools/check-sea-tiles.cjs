// Verify shore invariants, new collision rules, and the actual movement handler.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const game={};vm.createContext(game);
vm.runInContext(fs.readFileSync(path.join(root,'static/world-art.js'),'utf8')+';this.WorldArt=WorldArt;',game);
const art=game.WorldArt;
const map=JSON.parse(html.match(/const sea = (\[[\s\S]*?\]);/)[1]);
art.prepare('sea',map);
assert.equal(map.length,20);assert.equal(map[0].length,24);
// The former pier cells now retain their natural water. All other ground stays
// identical to the original snapshot, including the tide pool and sand path.
const previousGround=map.groundTiles.map(row=>row.slice());
for(let x=11;x<=20;x++)previousGround[10][x]=8;
assert.equal(crypto.createHash('sha256').update(JSON.stringify(previousGround)).digest('hex'),
    '889fd9a862a097e70134a95e670db2e7e15d2f7863fe5442de531b2774176b54');
for(let y=0;y<20;y++)for(let x=0;x<24;x++){
    const t=map[y][x],g=map.groundTiles[y][x];
    if(g===12)assert.equal(t,12,`Sand path changed at ${x},${y}`);
    if([6,28,29].includes(g))assert([g,33,34,35,38,41].includes(t),`Water changed at ${x},${y}`);
    if(x===0||x===23||y===0||y===19){
        if((y===0||y===19)&&[7,8].includes(x))assert.equal(t,y===0?5:10);
        else assert(art.isBlocked(t),`Border gap ${x},${y}`);
    }
}
assert(!map.flat().some(t=>[8,37,38].includes(t)),'Sea must have no pier or moored boat');
for(let x=11;x<=21;x++)assert([6,28,29].includes(map[10][x]),'Former pier must be water');
for(let y=0;y<20;y++)assert.equal(map[y][23],36);
for(const [x,y] of [[3,4],[18,3],[21,12],[4,15],[15,16]])assert(map[y][x]>=33);
assert.deepEqual(Array.from(art.safePosition(map,12,8,false,'sea')),[12,8]);
assert.deepEqual(Array.from(art.safePosition(map,7,1,false,'sea')),[7,1]);
assert.deepEqual(Array.from(art.safePosition(map,7,12,false,'sea')),[7,12]);
for(const [x,y] of [[3,2],[5,5],[2,8],[5,10],[2,17],[5,18],[4,15],[15,16]])
    assert.equal(art.encounterTile('sea',map,x,y),map.groundTiles[y][x],'Decoration must retain encounters');
const props=art.scenery('sea',map);
assert.equal(props.length,map.flat().filter(t=>t>=33&&t<=42&&t!==37).length,'Exactly one sprite per prop');
assert(props.every(p=>p.left>=0&&p.top>=0&&p.left+p.w<=24&&p.top+p.h<=20));
assert(props.some(p=>p.top===19),'Bottom border must be filled');
for(const p of props)assert(fs.existsSync(path.join(root,p.image)));
// Execute doMove rather than merely checking its source for collision IDs.
const start=html.indexOf('        function doMove('),end=html.indexOf('        function check(t)',start);
vm.runInContext(html.slice(start,end),game);
let encounters=[],frameTime=1;
Object.assign(game,{mapName:'sea',locked:false,isMoving:false,animalDB:{'개구리':{isCaught:false}},
    heldDir:null,walkStartedAt:null,charFrame:0,charDir:0,TILE_MOVE_MS:100,
    updateVisualPos(){},setPlayerFrame(){},check(t){encounters.push(t)},msg(){},
    requestAnimationFrame(fn){frameTime+=100;fn(frameTime);}});
for(let t=33;t<=42;t++){
    game.curMap=Array.from({length:3},()=>[27,27,27]);game.curMap[1][2]=t;
    game.curMap.groundTiles=Array.from({length:3},()=>[27,27,27]);
    Object.assign(game,{px:1,py:1,visualX:1,visualY:1,isMoving:false});encounters=[];
    game.doMove(1,0);
    const blocked=[33,34,35,36,38].includes(t);
    assert.equal(game.px,blocked?1:2,`Tile ${t} movement`);
    assert.equal(encounters.length,blocked?0:1);
    if(!blocked)assert.equal(encounters[0],t===37?8:27);
    const restored=art.safePosition(game.curMap,2,1,false,'sea');
    assert.equal(restored[0]===2&&restored[1]===1,!blocked,`Tile ${t} restore safety`);
}
const classes=html.match(/const cls = (\[[^;]+\]);/)[1];
const names=vm.runInNewContext(classes);
assert.equal(names.length,43);
for(let t=33;t<=42;t++)assert(html.includes('.'+names[t]+' {'),`Missing CSS for ${t}`);
const preview=fs.readFileSync(path.join(root,'preview-garden.html'),'utf8');
assert(preview.includes('WorldArt.isBlocked(t)'));assert(preview.includes(classes));
console.log('PASS: pier/boat removed, remaining terrain/portals/spawns preserved, border, sprites, encounters and movement for IDs 33–42.');
