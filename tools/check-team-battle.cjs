/* 팀 배틀 자료와 규칙 확인. 실행: node tools/check-team-battle.cjs */
const fs = require('fs'), path = require('path'), assert = require('assert/strict');
const root = path.resolve(__dirname, '..');
const D = require(path.join(root, 'static/team-battle/team-data.js')), R = require(path.join(root, 'static/team-battle/team-rules.js'));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const db = Function('return ' + html.slice(html.indexOf('const animalDB = {') + 17, html.indexOf('const fullFileMap')).trim().replace(/;$/, ''))();

assert.deepEqual(Object.keys(D.ANIMALS).sort(), Object.keys(db).sort(), 'Every animal in the book needs battle data, and no others');
const labels = new Set();
for (const [name, [habitat, hp, power, speed, ...skills]] of Object.entries(D.ANIMALS)) {
    assert(D.HABITATS[habitat] && hp >= 80 && hp <= 140 && power >= .9 && power <= 1.15 && speed >= 1 && speed <= 10, name);
    assert.equal(skills.length, 2);
    for (const [label, kind, why] of skills) {
        assert(D.KINDS[kind] && why, name);
        assert(label.length <= 12, `Too long for a phone button: ${label}`);
        assert(!labels.has(label), `Skill used twice: ${label}`); labels.add(label);
    }
}
for (const a of D.RING) {
    const to = D.RING.map(b => R.matchup(a, b));
    assert.deepEqual([to.filter(x => x > 1).length, to.filter(x => x < 1).length], [1, 1], 'One strength and one weakness each');
}

// 대결장: 이름에 섞인 태그는 빼고, 잘못된 팀은 버린다.
const raw = { id: 'a', name: '<b>개굴</b>', team: ['개구리', '벌', '게'], cheer: 99, explorer: 'x', level: 'x' };
assert.deepEqual(R.friendCard(raw), { id: 'a', name: 'b개굴/b', team: raw.team, explorer: 'boy', cheer: 0, level: 1 });
for (const bad of [null, {}, { ...raw, name: ' ' }, { ...raw, team: ['개구리', '벌'] }, { ...raw, team: ['벌', '벌', '게'] }, { ...raw, team: ['개구리', '벌', 'constructor'] }]) assert.equal(R.friendCard(bad), null);
assert.deepEqual(['햇살 3-2', ' ABC1 ', '가', '<b>', null].map(R.roomCode), ['햇살3-2', 'abc1', '', '', '']);

// 지도 위 라이벌은 둘레 여덟 칸이 모두 걸을 수 있는 땅이어야 길을 막지 않는다.
const vm = require('vm'), box = { Image: function () { return {}; }, PondView: { prepareExplorers() {} }, document: { createElement: () => ({ style: {} }) } }; vm.createContext(box);
for (const f of ['static/world-art.js', 'static/garden-v3/garden.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), box);
vm.runInContext('this.art = WorldArt; this.gardenLayout = GardenView.layout;', box);
const near = {}, painted = JSON.parse(fs.readFileSync(path.join(root, 'static/atlas-v1/layout.json'), 'utf8'));
// 새 지도와, 그림을 못 불러왔을 때 쓰는 예전 지도에서 모두 확인한다.
const clear = (area, x, y, who, water) => {
    const map = area === 'garden' ? box.gardenLayout : Function('return ' + html.match(new RegExp(`const ${area} = (\\[[\\s\\S]*?\\]);`))[1])();
    if (area !== 'garden') box.art.prepare(area, map);
    clearOn(map, area, x, y, who, water);
    clearOn(painted.find(r => r.id === area).tiles.map(row => [...row].map(c => parseInt(c, 36))), area, x, y, who, water);
};
const clearOn = (map, area, x, y, who, water) => {
    const open = (x, y) => { const t = map[y]?.[x]; return t !== undefined && !box.art.isBlocked(t) && ![5, 6, 10, 23, 26].includes(t); };
    if (water) return assert(map[y][x] === 6 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => open(x + dx, y + dy)), `${area}: ${who} at ${x},${y} must float beside walkable ground`);
    for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) assert(open(x + dx, y + dy), `${area}: ${who} at ${x},${y} blocks the way`);
};
const source = fs.readFileSync(path.join(root, 'static/team-battle/team-battle.js'), 'utf8');
const spots = Function('return ' + source.match(/const SPOTS = (\{[\s\S]*?\});/)[1])();
for (const [area, [, x, y]] of Object.entries(spots)) { clear(area, x, y, 'rival'); near[area] = [x, y]; }

// 서식지 대장: 아홉 지역에 하나씩, 팀은 모두 그 지역 동물이고 마지막이 그 지역 멸종위기종이다.
const LABEL = { garden: '화단', underground: '땅속', pond: '연못', desert: '사막', polar: '극지', sea: '바다', deepsea: '바닷속', jungle: '열대우림', forest: '숲' };
assert.deepEqual(Object.keys(D.LEADERS), Object.keys(spots));
for (const [area, l] of Object.entries(D.LEADERS)) {
    assert(l.team.length === 3 && new Set(l.team).size === 3 && l.team.every(k => db[k].habitat === LABEL[area]), area);
    assert(db[l.team[2]].isBoss && l.badge && l.hello && l.win && l.lose && l.protect, area);
    assert([D.GUARDIAN.animal(area), D.GUARDIAN.badge(area), D.GUARDIAN.crown].every(f => fs.existsSync(path.join(root, f))) && l.crown.length === 3, `${area}: leader art`);
    const [x, y] = l.at;
    clear(area, x, y, 'leader', ['pond', 'sea'].includes(area));
    assert(Math.hypot(x - near[area][0], y - near[area][1]) > 2.5, `${area}: leader stands too close to the rival`);
}
for (let i = 0; i < 200; i++) { const t = R.championTeam(); assert(t.length === 3 && new Set(t.map(k => D.ANIMALS[k][0])).size === 3); }

// 모의 대전: 정답률에 따라 승률이 달라져야 하고, 한 판이 끝없이 길어지면 안 된다.
const names = Object.keys(D.ANIMALS), pick = () => [...names].sort(() => Math.random() - .5).slice(0, 3);
// 상대 팀을 보고 상성이 좋은 동물을 고른다. 대장을 이길 때 희귀 동물은 필요 없어야 한다.
function counter(foes) {
    const good = k => foes.reduce((t, f) => t + R.matchup(D.ANIMALS[k][0], D.ANIMALS[f][0]) / R.matchup(D.ANIMALS[f][0], D.ANIMALS[k][0]), 0);
    return names.filter(k => !db[k].isBoss).sort(() => Math.random() - .5).slice(0, 15).sort((a, b) => good(b) - good(a)).slice(0, 3);
}
function play(right, smart, foeBoost, team) {
    const foes = typeof team === 'function' ? team() : team;
    const s = [R.side(foes && smart ? counter(foes) : pick(), 1), R.side(foes || pick(), foeBoost)];
    let turns = 0, quizzes = 0;
    const foe = { swap: foes ? 0 : .4, big: .7 }, mine = smart ? { swap: .5, big: 1 } : { swap: .05, big: .5 };
    while (++turns < 100) {
        const acts = [R.choose(s, 0, mine), R.choose(s, 1, foe)];
        mine.justSwapped = acts[0].swap !== undefined; foe.justSwapped = acts[1].swap !== undefined;
        for (const who of R.order(s, acts)) {
            if (acts[who].down) continue;   // 쓰러진 자리에 새로 나온 동물은 다음 턴부터 움직인다
            if (acts[who].swap !== undefined) { R.swap(s[who], acts[who].swap); continue; }
            const big = acts[who].skill === 1;
            if (big && !who) quizzes++;
            const r = R.use(s, who, acts[who].skill, big && Math.random() < (who ? .35 : right));
            for (const side of s) for (const f of side.team) assert(f.hp >= 0 && f.hp <= f.max && f.energy >= 0 && f.energy <= 3);
            if (r.down) {
                if (R.beaten(s[1 - who])) return { won: who === 0, turns, quizzes };
                acts[1 - who].down = true;
                R.swap(s[1 - who], foes && !who ? R.nextInLine(s[1]) : R.bestNext(s, 1 - who));
            }
        }
    }
    assert.fail('Battle never ends');
}
const rate = (...a) => { const g = Array.from({ length: 1500 }, () => play(...a)), avg = k => g.reduce((t, x) => t + x[k], 0) / g.length; return { win: avg('won'), turns: avg('turns'), quizzes: avg('quizzes') }; };
const rows = { '처음, 정답 50%': rate(.5, false, .88), '정답 40%': rate(.4, false, 1), '정답 70%': rate(.7, false, 1), '정답 90%와 상성': rate(.9, true, 1) };
for (const [k, r] of Object.entries(rows)) console.log(`${k}: 승률 ${(r.win * 100).toFixed(0)}%, ${r.turns.toFixed(1)}턴, 문제 ${r.quizzes.toFixed(1)}개`);
assert(rows['정답 90%와 상성'].win > rows['정답 40%'].win + .1, 'Knowledge and strategy must matter');
for (const [area, l] of Object.entries({ ...D.LEADERS, champion: null })) {
    const foes = l ? l.team : () => R.championTeam(), boost = l ? l.boost : D.CHAMPION.boost, plain = rate(.5, false, boost, foes).win, ready = rate(.8, true, boost, foes).win;
    console.log(`${area} 대장: 아무 팀 ${(plain * 100).toFixed(0)}%, 상성을 맞춘 팀 ${(ready * 100).toFixed(0)}%`);
    assert(plain > .12 && ready > .5 && ready > plain + .1, `${area}: strategy must decide the leader battle`);
}
console.log(`PASS: ${names.length} animals, ${labels.size} skills.`);
