/* 기술 연출 확인: 62종 124기술에 모두 연출이 있고, 정해진 시간에만 그려지는지 본다. 실행: node tools/check-skills.cjs */
const fs = require('fs'), path = require('path'), assert = require('assert/strict');
const root = path.resolve(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const { ANIMALS } = require(path.join(root, 'static/team-battle/team-data.js')), moves = JSON.parse(read('static/skills-v1/moves.json'));
global.window = {}; global.matchMedia = () => ({ matches: false });
(0, eval)(read('static/skills-v1/fx.js')); (0, eval)(read('static/skills-v1/play.js'));
const { THEMES } = window.SkillFx;
assert.deepEqual(Object.keys(THEMES).sort(), Object.keys(ANIMALS).sort());

// fillRect만 세는 가짜 캔버스. 그린 네모의 수와 위치, 색을 모은다.
function draw(m, t, crit, down) {
    let n = 0, stack = [], alpha = 1; const marks = [];
    const g = { fillStyle: '', save() { stack.push(alpha); }, restore() { alpha = stack.pop(); }, translate() {}, scale() {}, fillRect(...a) { assert(a.every(Number.isFinite)); n++; marks.push(this.fillStyle); },
        set globalAlpha(v) { assert(v >= 0 && v <= 1, `${m.theme}: alpha ${v} at ${t}ms`); alpha = v; }, get globalAlpha() { return alpha; } };
    window.skillPixels(g, [80, 120], [280, 90], m, t, crit, down);
    assert.equal(stack.length, 0);
    return { n, marks };
}
const used = new Set(); let most = 0;
for (const [name, [, , , , ...skills]] of Object.entries(ANIMALS)) skills.forEach(([label, kind], i) => {
    const theme = THEMES[name].split(' ')[i], from = moves.find(a => a.name === name).moves[i];
    assert.deepEqual([label, kind, theme], [from.label, from.kind, from.theme], `${name}: differs from GPT's table`);
    used.add(theme);
    for (const healed of [0, 20]) for (const t of [-190, -100, -1, 0, 90, 200, 400, 700]) most = Math.max(most, draw({ theme, kind, healed }, t, i === 1, false).n);
    for (const t of [-100, 0, 200]) assert(draw({ theme, kind, healed: 0 }, t).n > 10, `${label} draws nothing at ${t}ms`);
    for (const t of [-191, 711]) assert.equal(draw({ theme, kind, healed: 0 }, t).n, 0);
    // 쓰러진 상대에게는 방해 별이 없고, 채운 체력이 없으면 회복 표시가 없다.
    if (kind === 'daze') { assert(draw({ theme, kind, healed: 0 }, 300).marks.includes('#eda3ff')); assert(!draw({ theme, kind, healed: 0 }, 300, false, true).marks.includes('#eda3ff')); }
    if (kind === 'heal') assert(draw({ theme, kind, healed: 9 }, 300).n > draw({ theme, kind, healed: 0 }, 300).n);
});
console.log(`PASS: ${Object.keys(THEMES).length} animals, 124 skills, ${used.size} effects, at most ${most} squares a frame.`);
assert.equal(used.size, 29);
