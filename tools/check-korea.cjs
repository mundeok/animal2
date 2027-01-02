/* 한국 지역 확인: 자료가 빠짐없는지, 세계 62종 기준의 완주와 랭킹이 그대로인지, 옛 저장과 서로 오갈 수 있는지 본다. 실행: node tools/check-korea.cjs */
const fs = require('fs'), path = require('path'), assert = require('assert/strict');
const root = path.resolve(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), has = f => assert(fs.existsSync(path.join(root, f)), 'Missing ' + f);
const Korea = require(path.join(root, 'static/korea-v1/korea.js')), D = require(path.join(root, 'static/team-battle/team-data.js'));
const A = require(path.join(root, 'static/atlas-v1/engine.js'));
const part = (a, b) => { const i = html.indexOf(a); assert(i > 0, a); return html.slice(i, html.indexOf(b, i)); };

// 자료: 새 동물마다 번호, 문제, 그림, 그림자, 분류, 기술이 모두 있어야 한다.
const world = Function(part('const animalDB = {', 'const fullFileMap') + 'return animalDB')(), all = { ...world, ...Korea.dex }, ids = Object.values(all).map(d => d.id), labels = new Set(Object.values(D.ANIMALS).flatMap(a => [a[4][0], a[5][0]]));
assert.equal(Object.keys(world).length, Korea.WORLD_LAST); assert.equal(new Set(ids).size, ids.length);
for (const [name, d] of Object.entries(Korea.dex)) {
    assert(!world[name] && d.id > Korea.WORLD_LAST && d.id <= 109 && !d.isBoss && Korea.PLAN.includes(d.habitat), name);
    assert(d.look && d.move && d.trait && d.q.length >= 5 && d.q.length <= 7, name);
    for (const q of d.q) assert(q.o.length === 3 && q.o[q.a] && new Set(q.o).size === 3, q.q);
    assert(new Set(d.q.map(q => q.a)).size > 1, `${name}: answers all in one place`);
    has('static/' + Korea.files[name]); has('static/remaster/thumbs/' + Korea.files[name]); has(`static/dex-v1/unknown/${d.id}.png`);
    assert(['곤충', '무척추', '양서류', '파충류', '어류', '수중포유류', '조류(어식)', '조류(초식)', '육상포유류'].includes(Korea.types[name]), name);
    const [habitat, hp, power, speed, ...skills] = Korea.battle[name];
    assert(D.HABITATS[habitat] && hp >= 80 && hp <= 140 && power >= .9 && power <= 1.15 && speed >= 1 && speed <= 10 && skills.length === 2, name);
    for (const [label, kind, why] of skills) { assert(D.KINDS[kind] && why && label.length <= 12 && !labels.has(label), label); labels.add(label); }
    assert.equal(Korea.themes[name].split(' ').length, 2);
}
assert.deepEqual(Object.entries(Korea.PLACES).map(([n, p]) => [n, ...p]), JSON.parse(fs.readFileSync(path.join(root, 'static/korea-v1/places.json'), 'utf8')), 'places.json');
for (const key of ['files', 'types', 'battle', 'themes']) assert.deepEqual(Object.keys(Korea[key]).sort(), Object.keys(Korea.dex).sort(), key);

// 지역: 목록의 동물이 모두 걸어갈 수 있는 칸에서 나오고, 대장 곁까지 갈 수 있고, 나가는 문은 과학실 쪽뿐이다.
for (const [id, r] of Object.entries(Korea.regions)) {
    assert(Korea.PLAN.includes(r.name) && r.tiles.length === 20 && r.tiles.every(t => t.length === 24), id); has(r.map); Object.values(r.scenes).forEach(has); has(`static/${r.scene}.webp`);
    assert.deepEqual(r.actors.map(a => a.name).sort(), [...r.animals].sort()); r.actors.forEach(a => { has(a.file); assert(all[a.name] && r.scenes[a.scene]); });
    const area = { id, tiles: r.tiles }, reach = A.paths(area, r.spawn, false).prev, seen = new Set([...reach.keys()].map(k => A.tile(area, ...k.split(',').map(Number))));
    assert(seen.has(5)); assert(![10, 23, 26].some(t => r.tiles.join('').includes(t.toString(36))), 'Only one way out');
    const met = new Set(); for (const t of seen) for (let i = 0; i < 400; i++) { const k = Korea.encounter(id, t, i / 400); if (k) met.add(k); }
    assert.deepEqual([...met].sort(), [...r.animals].sort(), `${id}: every animal can be met without swimming`);
    // 지피티가 준 이동 좌표와 걸을 수 있는 칸이 같아야 한다.
    const given = path.join(root, `static/${id}-v1/layout.json`);
    if (fs.existsSync(given)) JSON.parse(fs.readFileSync(given, 'utf8')).tiles.forEach((row, y) => [...row].forEach((c, x) => assert.equal(A.free(id, parseInt(c, 36), false), A.free(id, parseInt(r.tiles[y][x], 36), false), `${id} ${x},${y}`)));
    const l = Korea.leaders[id]; assert(l && l.team.length === 3 && l.team.every(k => r.animals.includes(k))); has(l.art); has(l.medal);
    assert([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([x, y]) => reach.has(`${l.at[0] + x},${l.at[1] + y}`)), `${id}: leader out of reach`);
}
assert.equal(Korea.encounter('garden', 1, .5), '');

// 저장: 게임의 saveGame, loadGame을 그대로 돌린다.
const make = korean => Function('localStorage', 'console', 'Korea', `let pLevel=1,pExp=0,maxExp=100,inventory={},earnedBadges=[],playerName='a',isTutorialDone=true,hardMode=false,reEncounterMode=true,finalQuizBestScore=9,shinyDB={},mapName='lab',px=7,py=12,charDir=0,playerChar='boy',curMap;const lab=1,garden=1,pond=1,desert=1,polar=1,sea=1,underground=1,jungle=1,deepsea=1,forest=1;
    ${part('const animalDB = {', 'const fullFileMap')} const fullFileMap={}; const MAP_LABELS={};
    ${part('Object.assign(animalDB, Korea.dex)', 'const badgeDB')}
    let sent; const window={_fbSaveRanking:e=>{sent=e}}, hasBadWord=()=>false;
    ${part('function calcTotalScore()', 'function renderRankingList')} ${part('let strangers = [];', 'function resetGame()')}
    return { animalDB, shinyDB, saveGame, loadGame, gold: k => { shinyDB[k] = true; }, rank: () => sent, all: () => worldAnimals().every(d => d.isCaught), map: () => mapName, go: m => { mapName = m; } }`)(make.store, { warn() {} }, { ...Korea, dex: korean ? structuredClone(Korea.dex) : {} });
const store = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), m }; };
make.store = store(); let g = make(true);
for (const d of Object.values(g.animalDB)) if (d.id <= 62) d.isCaught = true;
g.saveGame(); const before = g.rank(); assert(before.allCaught && before.caught === 62 && g.all());
g.animalDB['성게'].isCaught = true; g.gold('성게'); g.go('homigot'); g.saveGame();
assert.deepEqual(g.rank(), before, 'Korean catches must not change the world ranking');
assert(!make.store.getItem('beastGame_animals').includes('성게'));
// 한국을 모르는 판에서 열고 저장한 뒤 다시 열어도 기록이 남는다.
const saved = k => JSON.parse(make.store.getItem(k));
let old = make(false); old.loadGame(); old.saveGame(); assert.equal(saved('beastGame_animals').includes('성게'), true, 'Names an older copy does not know are kept');
g = make(true); g.loadGame(); assert(g.animalDB['성게'].isCaught && !g.animalDB['전복'].isCaught && g.all());
// 이 수정이 없던 더 옛날 판은 모르는 이름을 지운다. 그래도 한국 칸에서 되살아난다.
make.store.setItem('beastGame_animals', JSON.stringify(['붕어'])); g = make(true); g.loadGame(); assert(g.animalDB['성게'].isCaught && g.animalDB['붕어'].isCaught);
// 한국 칸이 없는 옛 저장과 깨진 한국 칸
make.store = store(); make.store.setItem('beastGame_animals', '["붕어"]'); g = make(true); g.loadGame(); g.saveGame(); assert(g.animalDB['붕어'].isCaught && make.store.getItem('beastGame_korea') === null);
make.store.setItem('beastGame_korea', '{oops'); g = make(true); g.loadGame(); assert(g.animalDB['붕어'].isCaught && make.store.getItem('beastGame_korea_broken') === '{oops');

// 대장전: 상성을 맞추면 이기기 쉬워야 한다.
Object.assign(D.ANIMALS, Korea.battle);
const R = require(path.join(root, 'static/team-battle/team-rules.js'));
function wins(right, smart, l) {
    let n = 0; const names = Object.keys(world).filter(k => !world[k].isBoss);
    for (let i = 0; i < 1000; i++) {
        const good = k => l.team.reduce((t, f) => t + R.matchup(D.ANIMALS[k][0], D.ANIMALS[f][0]) / R.matchup(D.ANIMALS[f][0], D.ANIMALS[k][0]), 0);
        let mine = names.sort(() => Math.random() - .5).slice(0, 15); if (smart) mine.sort((a, b) => good(b) - good(a));
        const s = [R.side(mine.slice(0, 3), 1), R.side(l.team, l.boost)];
        game: for (let turn = 0; turn < 100; turn++) {
            const acts = [R.choose(s, 0, smart ? { swap: .5, big: 1 } : { swap: .05, big: .5 }), R.choose(s, 1, { swap: 0, big: .7 })];
            for (const who of R.order(s, acts)) {
                if (acts[who].down) continue;
                if (acts[who].swap !== undefined) { R.swap(s[who], acts[who].swap); continue; }
                const big = acts[who].skill === 1, r = R.use(s, who, acts[who].skill, big && Math.random() < (who ? .35 : right));
                if (r.down) { if (R.beaten(s[1 - who])) { n += who === 0; break game; } acts[1 - who].down = true; R.swap(s[1 - who], who ? R.bestNext(s, 0) : R.nextInLine(s[1])); }
            }
        }
    }
    return n / 1000;
}
for (const [id, l] of Object.entries(Korea.leaders)) {
    const plain = wins(.5, false, l), ready = wins(.8, true, l); console.log(`${id} 대장: 아무 팀 ${Math.round(plain * 100)}%, 상성을 맞춘 팀 ${Math.round(ready * 100)}%`);
    assert(plain > .12 && ready > .5 && ready > plain + .1, id);
}
console.log(`PASS: ${Object.keys(Korea.regions).length} region, ${Object.keys(Korea.dex).length} new animals, saves and ranking unchanged.`);
