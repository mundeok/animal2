/* 우리 땅 생태 탐험 자료. 기획은 gpt-art의 docs/korea-v1/plan.json (도감 109개)이다.
   세계 62종(1~62번)의 완주, 랭킹, 시험, 챔피언전은 이 파일과 상관없이 그대로다.
   지역은 동물 목록을 갖는다. 그래서 문어처럼 번호 하나인 동물이 바닷속과 호미곶에 함께 나올 수 있다.
   지역을 더할 때: regions, files, stands를 채우고 node tools/check-korea.cjs 를 돌린다. 동물 자료는 animals.js에 모두 있다. */
globalThis.Korea = (() => {
    const DATA = globalThis.KoreaData || require('./animals.js');
    // 기획서 순서. ready가 없는 지역은 지도에서 '준비 중'으로만 보인다.
    // 한국 지도에서의 표시점 x, y, 이름표 x, y, 관찰 질문. 지피티의 places.json과 같다.
    const PLACES = {
        '백두산': [246, 102, 154, 95, '높은 산의 숲과 물가에서 사는 동물을 찾아봐요.'],
        '철원 평야': [211, 311, 136, 275, '넓은 들판에서 두루미와 재두루미의 생김새를 비교해 봐요.'],
        '설악산': [263, 313, 296, 260, '가파른 바위산을 오르는 산양의 발을 살펴봐요.'],
        '서천 갯벌': [183, 424, 90, 418, '물이 빠진 갯벌에서 게가 남긴 흔적을 찾아봐요.'],
        '우포늪': [260, 449, 281, 493, '물 위에 뜬 새와 물속을 헤엄치는 물고기를 찾아봐요.'],
        '지리산': [232, 461, 144, 497, '깊은 숲에서 나무 사이를 날아가는 듯한 동물을 찾아봐요.'],
        '포항 호미곶': [311, 423, 411, 426, '파도가 치는 바위틈에서 문어는 어떻게 몸을 숨길까요?'],
        '울릉도': [364, 347, 365, 307, '섬의 숲과 바닷가에서 만나는 새를 비교해 봐요.'],
        '독도': [407, 361, 454, 375, '바위섬에 둥지를 짓는 새들은 어디에서 먹이를 구할까요?'],
        '제주도': [181, 565, 98, 554, '제주의 숲에서 노루와 팔색조가 움직이는 모습을 비교해 봐요.']
    };
    const PLAN = Object.keys(PLACES);
    const WORLD_LAST = 62;
    const regions = {
        homigot: {
            name: '포항 호미곶', song: 'sea', color: '#b49d70', scene: 'deepsea-v1/reef',
            animals: ['성게', '전복', '해삼', '문어'],
            hint: '바위 가까이와 바다 전망대를 걸으면 동물을 만날 수 있어요.',
            hello: '🌅 포항 호미곶에 왔다! 바위 사이를 잘 살펴보자.',
            // 걷는 칸 번호와 장소. 장소마다 나오는 동물과 비율은 animals.js에 있다. 0은 동물이 나오지 않는 길과 잔디
            places: { 27: '바위 곁 모래밭', 12: '바다 전망대' },
            items: ['포충망', '포충망', '특제 영양식'],
            // 지도와 걷는 칸은 지피티의 static/homigot-v1/layout.json이다. 걷는 칸 안에서만 번호를 나누었다. lift는 발을 칸 가운데와 전망대 바닥에 맞춘다.
            spawn: [8, 18], map: 'static/homigot-v1/map.webp', lamp: [3.4, 1.45],
            lift: (x, y) => .34 + .38 * Math.min(1, Math.max(0, x - 11)) * Math.max(0, 1 - Math.abs(y - 7)),
            scenes: { under: 'static/deepsea-v1/reef.webp' }, feet: [.233, .859],    // 장면은 바닷속 그림을 빌려 쓴다
            tiles: ['333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '3333333rr333333333333333',
                '3333300rrr33333333333333', '33000000rrr3333333333333', '300000000000ccccccccc333', '300000000rrr333333333333', '300000000rrr333333333333',
                '000000000rrr333333333333', '0000000000rrr33333333333', '33000000000rrr3333333333', '3330000000rrr33333333333', '333300000rrr333333333333',
                '333330000rrr333333333333', '33333300000rrr3333333333', '333330000r33333333333333', '3333330000r3333333333333', '333333055033333333333333'],
            actors: [
                { name: '성게', file: 'static/korea-v1/urchin.png', scene: 'under', type: 'ground', sourcePx: [384, 384], visibleRectPx: [40, 56, 304, 312], anchor: [.67, .564], maxVisibleWidth: .2, maxVisibleHeight: .25, flipX: false },
                { name: '전복', file: 'static/korea-v1/abalone.png', scene: 'under', type: 'ground', sourcePx: [384, 384], visibleRectPx: [24, 96, 336, 240], anchor: [.67, .564], maxVisibleWidth: .22, maxVisibleHeight: .22, flipX: false },
                { name: '해삼', file: 'static/korea-v1/cucumber.png', scene: 'under', type: 'ground', sourcePx: [384, 384], visibleRectPx: [24, 136, 352, 176], anchor: [.67, .564], maxVisibleWidth: .25, maxVisibleHeight: .2, flipX: false },
                { name: '문어', file: 'static/octopus.png', scene: 'under', type: 'ground', sourcePx: [489, 510], visibleRectPx: [1, 0, 480, 510], anchor: [.67, .564], maxVisibleWidth: .228, maxVisibleHeight: .286, flipX: false }
            ]
        }
    };
    // 그림이 준비된 동물. 여기에 적힌 동물만 도감과 탐험에 나온다.
    const files = { '성게': 'korea-v1/urchin.png', '전복': 'korea-v1/abalone.png', '해삼': 'korea-v1/cucumber.png' };
    // 도감 글, 퀴즈, 기술, 대장의 팀과 말은 animals.js에서 온다.
    const pick = key => Object.fromEntries(Object.keys(files).map(k => [k, DATA.animals[k][key]]));
    const dex = pick('dex'), types = pick('type'), battle = pick('battle'), themes = pick('themes');
    for (const r of Object.values(regions)) r.find = Object.fromEntries(Object.entries(r.places).map(([tile, place]) => [tile, DATA.places[r.name][place]]));
    // 지도 위의 자리와 그림. 나머지는 team-data.js의 LEADERS와 같은 형식이다. 배지는 세계 배지 9개와 따로 센다.
    const stands = {
        homigot: { at: [12, 14], shape: [1.3, 1.3, .9], swim: true, boost: 1, arena: 'deepsea', crown: [.5, .03, .34],
            art: 'static/korea-v1/leader-homigot.png', medal: 'static/korea-v1/badge-homigot.png' }
    };
    const leaders = Object.fromEntries(Object.entries(stands).map(([id, x]) => [id, { ...DATA.leaders[regions[id].name], ...x }]));
    const isWorld = d => d.id <= WORLD_LAST;
    // 비율에 맞추어 한 마리를 고른다. ran은 0 이상 1 미만이다.
    function encounter(area, tile, ran) {
        const list = Object.entries(regions[area]?.find[tile] || {}); let left = ran * list.reduce((t, x) => t + x[1], 0);
        for (const [name, n] of list) if ((left -= n) < 0) return name;
        return '';
    }
    const layouts = () => Object.entries(regions).map(([id, r]) => ({ id, name: r.name, map: r.map, tiles: r.tiles, spawn: r.spawn, scenes: r.scenes, feet: r.feet, actors: r.actors }));
    const maps = Object.fromEntries(Object.entries(regions).map(([id, r]) => [id, r.tiles.map(row => [...row].map(c => parseInt(c, 36)))]));
    return { PLACES, PLAN, WORLD_LAST, regions, dex, files, types, battle, themes, leaders, maps, isWorld, encounter, layouts };
})();
if (typeof module !== 'undefined') module.exports = globalThis.Korea;
// 지도와 장면 목록에 한국 지역을 더한다. layout.js 다음, field.js 앞에서 불러온다.
if (typeof FieldLayout !== 'undefined') FieldLayout.push(...Korea.layouts());
