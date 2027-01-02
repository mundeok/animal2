/* 도감 확인: 62종 기록이 그대로 넘어가고, 못 잡은 동물의 정보가 새지 않는지 본다. 실행: node tools/check-dex.cjs */
const fs = require('fs'), path = require('path'), assert = require('assert/strict');
const root = path.resolve(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const part = (a, b) => { const i = html.indexOf(a); assert(i > 0, a); return html.slice(i, html.indexOf(b, i)); };
require(path.join(root, 'static/korea-v1/korea.js'));
const make = Function('localStorage', 'shinyDB', part('const animalDB = {', 'const badgeDB') + part('function dexRows()', 'let dexLoading') + 'return { animalDB, fullFileMap, dexRows };');
const store = { 'wrongQ_개구리_1': '1', 'wrongQ_벌_0': '1' }, game = make({ getItem: k => store[k] ?? null }, { '개구리': true, '벌': true });
const { animalDB, fullFileMap, dexRows } = game, names = Object.keys(animalDB);
const total = 62 + Object.keys(Korea.dex).length;
assert.equal(names.length, total);

// 아무것도 못 잡았을 때: 이름, 설명, 문제, 그림 이름이 하나도 없어야 한다.
let rows = dexRows(), text = JSON.stringify(rows);
assert.equal(rows.length, total);
for (const n of names) {
    const d = animalDB[n], row = rows.find(r => r.id === d.id);
    assert.deepEqual(Object.keys(row).sort(), ['caught', 'file', 'habitat', 'id', 'name', 'quiz']);
    assert.equal(row.name, '???'); assert.equal(row.quiz.length, 0);
    for (const secret of [fullFileMap[n], d.trait, d.look, ...d.q.map(q => q.q)]) assert(!text.includes(secret), `${n}: ${secret}`);
    assert(fs.existsSync(path.join(root, 'static/remaster/thumbs', row.file)), row.file);
}
// 모두 잡았을 때: 기록과 문제, 정답이 게임과 같아야 한다.
names.forEach(n => { animalDB[n].isCaught = true; });
rows = dexRows();
assert.deepEqual(rows.map(r => r.id), rows.map(r => r.id).sort((a, b) => a - b));
let quizzes = 0;
for (const r of rows) {
    const d = animalDB[r.name];
    assert.deepEqual([r.look, r.move, r.trait, r.habitat, r.rare], [d.look, d.move, d.trait, d.habitat, !!d.isBoss]);
    assert.equal(r.gold, ['개구리', '벌'].includes(r.name));
    d.q.forEach((q, i) => { quizzes++; assert.deepEqual(r.quiz[i], [q.q, q.o[q.a], !!store[`wrongQ_${r.name}_${i}`]]); });
    for (const f of ['static/', 'static/remaster/thumbs/']) assert(fs.existsSync(path.join(root, f + r.file)), f + r.file);
}
// 배경 그림이 모두 있고, 도감 파일은 처음 열 때만 불러온다.
const dex = fs.readFileSync(path.join(root, 'static/dex-v1/dex.js'), 'utf8');
const scenes = new Set(dex.match(/'[a-z]+-v\d\/[a-z]+'/g).map(s => s.slice(1, -1)));
for (const s of scenes) assert(fs.existsSync(path.join(root, `static/${s}.webp`)), s);
assert(!/(src|href)="static\/dex-v1/.test(html));
console.log(`OK: ${names.length} animals, ${quizzes} quizzes, ${scenes.size} scenes`);
