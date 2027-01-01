/* 팀 배틀 규칙. 화면과 저장을 전혀 모르므로 node에서도 그대로 돌려 볼 수 있다 (tools/check-team-battle.cjs). */
const TeamRules = (data => {
    const SMALL = { hit: 22, swift: 18, guard: 15, heal: 15, daze: 16 };
    const BIG   = { hit: 42, swift: 36, guard: 30, heal: 28, daze: 32 };
    const HEAL = [12, 30], BIG_COST = 2, MAX_ENERGY = 3, CRIT = 1.5;

    // 1.5 유리, .7 불리, 1 보통
    function matchup(from, to) {
        const n = data.RING.length, i = data.RING.indexOf(from), j = data.RING.indexOf(to);
        return (i + 1) % n === j ? 1.5 : (j + 1) % n === i ? .7 : 1;
    }
    function fighter(name, boost = 1) {
        const [habitat, hp, power, speed, small, big] = data.ANIMALS[name];
        const skill = ([label, kind, why], isBig) => ({ label, kind, why, big: isBig });
        return { name, habitat, hp, max: hp, power: power * boost, speed, energy: 1, guard: false, daze: false, skills: [skill(small, false), skill(big, true)] };
    }
    const side = (names, boost) => ({ team: names.map(n => fighter(n, boost)), at: 0 });
    const active = s => s.team[s.at];
    const beaten = s => s.team.every(f => f.hp <= 0);
    const canUse = (f, i) => !f.skills[i].big || f.energy >= BIG_COST;

    // act: {skill: 0|1} 또는 {swap: 자리}. 교체가 먼저, 그다음 선제 기술, 그다음 빠르기.
    function order(sides, acts, rnd = Math.random) {
        const rank = i => {
            const a = acts[i], f = active(sides[i]);
            return a.swap !== undefined ? 1000 : (f.skills[a.skill].kind === 'swift' ? 100 : 0) + f.speed;
        };
        const d = rank(0) - rank(1);
        return d > 0 || d === 0 && rnd() < .5 ? [0, 1] : [1, 0];
    }
    function swap(s, i) { s.at = i; active(s).guard = active(s).daze = false; }

    function use(sides, who, index, crit = false, rnd = Math.random) {
        const me = active(sides[who]), foe = active(sides[1 - who]), skill = me.skills[index], { kind, big } = skill;
        const edge = matchup(me.habitat, foe.habitat), dazed = me.daze, guarded = foe.guard;
        let dmg = (big ? BIG : SMALL)[kind] * me.power * edge * (.94 + rnd() * .12);
        if (crit) dmg *= CRIT;
        if (dazed) dmg *= .6;
        if (guarded) dmg *= .5;
        dmg = Math.max(1, Math.round(dmg));
        me.daze = foe.guard = false;
        me.energy = big ? me.energy - BIG_COST : Math.min(MAX_ENERGY, me.energy + 1);
        foe.hp = Math.max(0, foe.hp - dmg);
        let healed = 0;
        if (kind === 'heal') { healed = Math.min(me.max - me.hp, HEAL[+big]); me.hp += healed; }
        if (kind === 'guard') me.guard = true;
        if (kind === 'daze' && foe.hp > 0) foe.daze = true;
        return { skill, dmg, edge, crit, dazed, guarded, healed, down: foe.hp === 0 };
    }

    // 쓰러진 자리를 채울 때와 교체를 고민할 때 쓰는 점수
    const score = (f, foe) => matchup(f.habitat, foe.habitat) / matchup(foe.habitat, f.habitat) + f.hp / f.max * .6;
    function bestNext(sides, who) {
        const foe = active(sides[1 - who]);
        return sides[who].team.map((f, i) => [f.hp > 0 && i !== sides[who].at ? score(f, foe) : -1, i]).sort((a, b) => b[0] - a[0])[0][1];
    }
    // 대장 팀은 적힌 순서대로 나오고 대장이 맨 끝에 나온다.
    const nextInLine = s => s.team.findIndex((f, i) => i !== s.at && f.hp > 0);
    // 챔피언의 팀: 서식지가 서로 다른 대장 셋
    function championTeam(rnd = Math.random) {
        const mix = Object.values(data.LEADERS).map(l => [rnd(), l.team[2]]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
        return mix.filter((k, i) => mix.findIndex(m => data.ANIMALS[m][0] === data.ANIMALS[k][0]) === i).slice(0, 3);
    }
    // style.swap: 불리할 때 교체할 확률, style.big: 큰 기술을 아끼지 않을 확률
    function choose(sides, who, style, rnd = Math.random) {
        const me = active(sides[who]), foe = active(sides[1 - who]);
        const bench = sides[who].team.some((f, i) => i !== sides[who].at && f.hp > 0);
        if (bench && !style.justSwapped && matchup(me.habitat, foe.habitat) < matchup(foe.habitat, me.habitat) && me.hp > me.max * .35 && rnd() < style.swap) {
            const i = bestNext(sides, who);
            if (score(sides[who].team[i], foe) > score(me, foe) + .3) return { swap: i };
        }
        if (canUse(me, 1)) {
            const wasted = me.skills[1].kind === 'heal' && me.hp > me.max * .8 && me.energy < MAX_ENERGY;
            if (!wasted && (me.energy === MAX_ENERGY || rnd() < style.big)) return { skill: 1 };
        }
        return { skill: 0 };
    }
    // 대결장에 등록된 팀은 다른 기기에서 온 자료다. 이름의 특수 기호를 빼고, 모르는 동물이나 겹치는 동물이 있으면 버린다.
    function friendCard(raw) {
        const name = String(raw?.name ?? '').replace(/[<>&"'`]/g, '').trim().slice(0, 8), team = raw?.team;
        if (!raw?.id || !name || !Array.isArray(team) || team.length !== 3 || new Set(team).size !== 3) return null;
        if (!team.every(k => typeof k === 'string' && Object.hasOwn(data.ANIMALS, k))) return null;
        return { id: String(raw.id), name, team: [...team], explorer: raw.explorer === 'girl' ? 'girl' : 'boy',
            cheer: data.CHEERS[raw.cheer] ? raw.cheer : 0, level: Number.isInteger(raw.level) && raw.level > 0 ? Math.min(raw.level, 999) : 1 };
    }
    // 반 코드: 띄어쓰기나 대소문자가 달라도 같은 반으로 본다. 두 글자가 안 되면 빈 글자를 돌려준다.
    function roomCode(text) {
        const code = String(text ?? '').normalize('NFC').toLowerCase().replace(/[^가-힣a-z0-9-]/g, '').slice(0, 12);
        return code.length < 2 ? '' : code;
    }
    return { friendCard, roomCode, matchup, side, active, beaten, canUse, order, swap, use, bestNext, nextInLine, championTeam, choose, BIG_COST, MAX_ENERGY };
})(typeof TeamData !== 'undefined' ? TeamData : require('./team-data.js'));
if (typeof module !== 'undefined') module.exports = TeamRules;
