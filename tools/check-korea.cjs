/* 한국 지역 확인: 자료가 빠짐없는지, 세계 62종 기준의 완주와 랭킹이 그대로인지, 옛 저장과 서로 오갈 수 있는지 본다. 실행: node tools/check-korea.cjs */
const fs = require('fs'), path = require('path'), assert = require('assert/strict');
const root = path.resolve(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), has = f => assert(fs.existsSync(path.join(root, f)), 'Missing ' + f);
const Korea = require(path.join(root, 'static/korea-v1/korea.js')), D = require(path.join(root, 'static/team-battle/team-data.js'));
const A = require(path.join(root, 'static/atlas-v1/engine.js'));
const part = (a, b) => { const i = html.indexOf(a); assert(i > 0, a); return html.slice(i, html.indexOf(b, i)); };

// 자료: 새 동물마다 번호, 문제, 그림, 그림자, 분류, 기술이 모두 있어야 한다.
const world = Function(part('const animalDB = {', 'const fullFileMap') + 'return animalDB')(), all = { ...world, ...Korea.dex }, ids = Object.values(all).map(d => d.id), labels = new Set(Object.values(D.ANIMALS).flatMap(a => [a[4][0], a[5][0]]));
const effects = new Set([...fs.readFileSync(path.join(root, 'static/skills-v1/play.js'), 'utf8').matchAll(/'([a-z]+) ([a-z]+)'/g)].flatMap(m => [m[1], m[2]]));
assert.equal(Object.keys(world).length, Korea.WORLD_LAST); assert.equal(new Set(ids).size, ids.length);
const DATA = require(path.join(root, 'static/korea-v1/animals.js')), plan = JSON.parse(fs.readFileSync(path.join(__dirname, 'korea-v1-plan.json'), 'utf8'));
// 확정 기획의 번호, 이름, 구분과 같아야 한다. 그림이 없는 동물도 글과 문제는 모두 본다.
assert.deepEqual(Object.entries(DATA.animals).map(([name, a]) => ({ id: a.dex.id, name, type: a.story ? 'story' : 'wild' })), plan.newEntries.slice().sort((a, b) => a.id - b.id));
assert.deepEqual(Object.keys(DATA.animals).filter(k => DATA.animals[k].memory), plan.stories.filter(x => x.memory).map(x => x.animal));
const asked = new Set(), spots = [0, 0, 0]; let long = 0, count = 0;
for (const [name, { dex: d, type, battle, themes }] of Object.entries(DATA.animals)) {
    assert(!world[name] && !d.isBoss && d.isCaught === false && (Korea.PLAN.includes(d.habitat) || ['소백산', '경주 대덕산'].includes(d.habitat)), name);
    assert(d.icon && d.look && d.move && d.trait.endsWith('.') && d.trait.length <= 90 && d.q.length >= 5 && d.q.length <= 7, name);
    for (const q of d.q) {
        assert(q.o.length === 3 && q.o[q.a] && new Set(q.o).size === 3 && q.o.every(o => o.length <= 24) && q.q.length <= 48 && !asked.has(name + q.q), q.q); asked.add(name + q.q);
        spots[q.a]++; count++; if (q.o.every((o, i) => i === q.a || o.length < q.o[q.a].length)) long++;
    }
    assert(new Set(d.q.map(q => q.a)).size > 1, `${name}: answers all in one place`);
    assert(['곤충', '무척추', '양서류', '파충류', '어류', '수중포유류', '조류(어식)', '조류(초식)', '육상포유류'].includes(type), name);
    const [habitat, hp, power, speed, ...skills] = battle;
    assert(D.HABITATS[habitat] && hp >= 80 && hp <= 140 && power >= .9 && power <= 1.15 && speed >= 1 && speed <= 10 && skills.length === 2, name);
    for (const [label, kind, why] of skills) { assert(D.KINDS[kind] && why && label.length <= 12 && !labels.has(label), label); labels.add(label); }
    assert(skills[0][1] !== skills[1][1] && themes.split(' ').length === 2 && themes.split(' ').every(t => effects.has(t)), name);
}
assert(spots.every(n => n > count * .25), 'Answers lean to one place');
console.log(`도감 글 ${Object.keys(DATA.animals).length}개, 문제 ${count}개, 정답 자리 ${spots.join('/')}, 정답이 가장 긴 문제 ${Math.round(long / count * 100)}%`);
// 지역마다 기획의 동물이 빠짐없이 나오고, 대장과 추가 출현은 일반 동물보다 드물다. 이야기 동물은 나오지 않는다.
assert.deepEqual(Object.keys(DATA.places).sort(), [...Korea.PLAN].sort()); assert.deepEqual(Object.keys(DATA.leaders).sort(), [...Korea.PLAN].sort());
for (const r of plan.regions) {
    const sum = {}; for (const p of Object.values(DATA.places[r.name])) { const all = Object.values(p).reduce((a, b) => a + b); for (const k in p) sum[k] = (sum[k] || 0) + p[k] / all; }
    assert.deepEqual(Object.keys(sum).sort(), [...r.others, r.leader, ...r.alsoAppears].sort(), r.name);
    const least = Math.min(...r.others.map(k => sum[k])); for (const k of [r.leader, ...r.alsoAppears]) assert(sum[k] < least, `${r.name} ${k}`);
    const l = DATA.leaders[r.name]; assert(l.leader === r.leader && l.team.length === 3 && l.team[2] === r.leader && l.team.every(k => k in sum) && l.badge && l.hello && l.win && l.lose && l.protect, r.name);
}
assert.equal(new Set(Object.values(DATA.leaders).map(l => l.badge).concat(Object.values(D.LEADERS).map(l => l.badge))).size, 19);
for (const name of Object.keys(Korea.dex)) { has('static/' + Korea.files[name]); has('static/remaster/thumbs/' + Korea.files[name]); has(`static/dex-v1/unknown/${Korea.dex[name].id}.png`); }
for (const key of ['files', 'types', 'battle', 'themes']) assert.deepEqual(Object.keys(Korea[key]).sort(), Object.keys(Korea.dex).sort(), key);
assert.deepEqual(Object.entries(Korea.PLACES).map(([n, p]) => [n, ...p]), JSON.parse(fs.readFileSync(path.join(root, 'static/korea-v1/places.json'), 'utf8')), 'places.json');

// 지역: 목록의 동물이 모두 걸어갈 수 있는 칸에서 나오고, 대장 곁까지 갈 수 있고, 나가는 문은 과학실 쪽뿐이다.
for (const [id, r] of Object.entries(Korea.regions)) {
    assert(Korea.PLAN.includes(r.name) && r.tiles.length === 20 && r.tiles.every(t => t.length === 24), id); has(r.map); Object.values(r.scenes).forEach(has); has(`static/${r.scene}.webp`);
    const here = [...r.animals, ...(r.also || [])].sort(), row = plan.regions.find(x => x.name === r.name);
    assert.deepEqual([r.animals, r.also || []].map(a => [...a].sort()), [[...row.others, row.leader], row.alsoAppears].map(a => a.sort()), id);
    assert.deepEqual(r.actors.map(a => a.name).sort(), here); r.actors.forEach(a => { has(a.file); assert(all[a.name] && r.scenes[a.scene]); });
    const area = { id, tiles: r.tiles }, reach = A.paths(area, r.spawn, false).prev, seen = new Set([...reach.keys()].map(k => A.tile(area, ...k.split(',').map(Number))));
    assert(seen.has(5)); assert(![10, 23, 26].some(t => r.tiles.join('').includes(t.toString(36))), 'Only one way out');
    const met = new Set(); for (const t of seen) for (let i = 0; i < 400; i++) { const k = Korea.encounter(id, t, i / 400); if (k) met.add(k); }
    assert.deepEqual([...met].sort(), here, `${id}: every animal can be met without swimming`);
    // 지피티가 준 이동 좌표와 걸을 수 있는 칸이 같아야 한다.
    const given = path.join(root, `static/${id}-v1/layout.json`);
    if (fs.existsSync(given)) JSON.parse(fs.readFileSync(given, 'utf8')).tiles.forEach((row, y) => [...row].forEach((c, x) => assert.equal(A.free(id, parseInt(c, 36), false), A.free(id, parseInt(r.tiles[y][x], 36), false), `${id} ${x},${y}`)));
    for (const [x, y, name, note] of r.stops) assert(reach.has(`${x},${y}`) && A.tile(area, x, y) !== 5 && name && note, `${id} ${name}`);
    assert(A.tile(area, ...r.spawn) !== 5);
    const l = Korea.leaders[id]; assert(l && l.team.length === 3 && l.team.every(k => here.includes(k))); has(l.art); has(l.medal);
    assert([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([x, y]) => reach.has(`${l.at[0] + x},${l.at[1] + y}`)), `${id}: leader out of reach`);
}
assert.equal(Object.keys(Korea.regions).length, 10); assert.equal(Object.keys(Korea.dex).length, 47); assert.equal(Object.keys(Korea.dex).filter(k => !Korea.isStory(k)).length, 44);
assert.equal(Korea.encounter('garden', 1, .5), '');

// 특별 이야기: 기획과 지피티 자료, 게임의 여는 조건이 같고, 그림에서 동물이 그려진 자리가 맞아야 한다.
const tales = JSON.parse(fs.readFileSync(path.join(root, 'static/korea-stories-v1/stories.json'), 'utf8')), art = require(path.join(root, 'static/korea-v1/art.js')), id = name => Object.keys(Korea.regions).find(k => Korea.regions[k].name === name);
assert.deepEqual(tales.map(t => t.id), Object.keys(Korea.stories));
tales.forEach((t, i) => {
    for (const k in plan.stories[i]) assert.deepEqual(t[k], plan.stories[i][k], `${t.id} ${k}`);
    const s = Korea.stories[t.id]; assert.equal(s.place, t.place); assert.equal(s.win, t.unlock.wonRegion && id(t.unlock.wonRegion)); assert.equal(s.badges, t.unlock.minKoreaBadges);
    assert.equal(s.gift, t.newEntry ? t.animal : undefined); assert.equal(Korea.isMemory(t.animal), t.memory); assert.equal(Korea.isStory(t.animal), t.newEntry);
    assert(t.choices[t.answer] && t.question && t.lesson && t.reward); has(t.sprite); has(t.background); assert(art[t.sprite.replace('static/', '')].slice(2).every((v, n) => Math.abs(v - t.crop[n]) <= 2), t.id);
});
// 목장 사진 수첩: 기획의 두 동물이고, 도감과 대결 자료에는 없어야 한다.
const farms = JSON.parse(fs.readFileSync(path.join(root, 'static/korea-farm-v1/farms.json'), 'utf8'));
assert.deepEqual(farms.map(f => ({ region: f.region, animal: f.animal })), plan.album.photos); assert.deepEqual(Object.fromEntries(farms.map(f => [f.id, f.animal])), Korea.farms);
for (const f of farms) { has(f.src); assert(Korea.regions[f.id].name === f.region && !all[f.animal] && !DATA.animals[f.animal] && !D.ANIMALS[f.animal]); assert(f.questions.length === plan.album.correctAnswersPerPhoto && f.questions.every(q => q.choices[q.answer] && q.hint && q.explain)); }
// 배지 수마다 열리는 이야기. 어떤 순서로 받아도 같다.
const won = (...ids) => Object.fromEntries(ids.map(k => [k, 1])), list = Object.keys(Korea.leaders), opens = (...ids) => Korea.openStories(won(...ids)).join();
assert.equal(opens(), ''); assert.equal(opens('jeju', 'baekdu'), ''); assert.equal(opens('jeju', 'upo'), 'ibis'); assert.equal(opens('jeju', 'baekdu', 'dokdo'), 'fox,sealion'); assert.equal(opens('dokdo', 'baekdu', 'jeju'), 'fox,sealion');
assert.equal(opens('garden', 'pond', 'sea', 'forest'), '', 'World badges do not count'); assert.equal(opens(...list.slice(0, 9)).includes('tiger'), false); assert.equal(opens(...list), 'ibis,bear,fox,sealion,tiger');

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

// 이야기 기록: 이야기 동물은 본 기록으로만 되살아나고, 랭킹과 포획 기록에는 들지 않는다.
make.store = store(); g = make(true); g.animalDB['붕어'].isCaught = true; g.saveGame(); const plainRank = g.rank();
Korea.told.add('sealion'); Korea.told.add('ibis'); g.animalDB['강치'].isCaught = true; g.saveGame();
assert.deepEqual(saved('beastGame_korea'), { caught: [], stories: ['sealion', 'ibis'], photos: {}, awards: {} }); assert.deepEqual(g.rank(), plainRank, 'Stories must not change the world ranking');
Korea.told.clear(); g = make(true); g.loadGame(); assert(g.animalDB['강치'].isCaught && !g.animalDB['따오기'].isCaught && !g.animalDB['토종여우'].isCaught && Korea.told.has('ibis'));
make.store.setItem('beastGame_korea', '{"caught":["성게","강치"],"stories":["later"]}'); g = make(true); g.loadGame(); assert(g.animalDB['성게'].isCaught && !g.animalDB['강치'].isCaught); g.saveGame(); assert.deepEqual(saved('beastGame_korea'), { caught: ['성게'], stories: ['later'], photos: {}, awards: {} });
make.store = store(); g = make(true); g.loadGame(); assert.equal(Korea.told.size, 0);
// 목장 사진: 첫 사진만 남고, 다시 열어도 그대로이고, 다른 플레이어의 저장으로 넘어가지 않고, 랭킹이 바뀌지 않는다.
g.saveGame(); const noPhoto = g.rank(), mine = make.store;
assert(Korea.keepPhoto('ulleung', { x: .04, y: .05, z: 1.1 }) && !Korea.keepPhoto('ulleung', { x: 0, y: 0, z: 1 }) && !Korea.keepPhoto('seorak', { x: 0, y: 0, z: 1 })); g.saveGame();
assert.deepEqual(saved('beastGame_korea').photos, { ulleung: { x: .04, y: .05, z: 1.1 } }); assert.deepEqual(g.rank(), noPhoto);
make.store = store(); g = make(true); g.loadGame(); assert.deepEqual(Korea.photos, {}); g.saveGame(); assert.equal(make.store.getItem('beastGame_korea'), null);
make.store = mine; g = make(true); g.loadGame(); assert.deepEqual(Korea.photos, { ulleung: { x: .04, y: .05, z: 1.1 } });
// 증서 날짜도 그 플레이어의 저장에만 남는다.
Korea.awards.koreaguard = '2027-01-02'; g.saveGame(); g = make(true); g.loadGame(); assert.deepEqual(Korea.awards, { koreaguard: '2027-01-02' });
make.store = store(); g = make(true); g.loadGame(); assert.deepEqual(Korea.awards, {}); make.store = mine;
make.store.setItem('beastGame_korea', '{"photos":{"ulleung":{"x":9,"y":0,"z":1.1},"jeju":{"x":0,"y":0,"z":"2"},"x":1}}'); g = make(true); g.loadGame(); assert.deepEqual(Korea.photos, {});

// 대장전: 상성을 맞추면 이기기 쉬워야 한다.
for (const k in DATA.animals) D.ANIMALS[k] = DATA.animals[k].battle;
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
for (const [name, l] of Object.entries(DATA.leaders)) {
    const ready = Object.keys(Korea.regions).find(id => Korea.regions[id].name === name), x = { ...l, boost: Korea.leaders[ready] ? Korea.leaders[ready].boost : l.boost };
    const plain = wins(.5, false, x), good = wins(.8, true, x); console.log(`${name} 대장 ${l.leader}: 아무 팀 ${Math.round(plain * 100)}%, 상성을 맞춘 팀 ${Math.round(good * 100)}%`);
    assert(plain > .12 && plain < .6 && good > .5 && good > plain + .1, name);
}
console.log(`PASS: ${Object.keys(Korea.regions).length} regions, ${Object.keys(Korea.dex).length} Korean entries (44 wild, 3 from stories), 5 stories, 2 farm photos, saves and ranking unchanged.`);
