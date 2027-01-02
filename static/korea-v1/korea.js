/* 우리 땅 생태 탐험 자료. 기획은 gpt-art의 docs/korea-v1/plan.json (도감 109개)이다.
   세계 62종(1~62번)의 완주, 랭킹, 시험, 챔피언전은 이 파일과 상관없이 그대로다.
   지역은 동물 목록을 갖는다. 그래서 문어처럼 번호 하나인 동물이 바닷속과 호미곶에 함께 나올 수 있다.
   지역을 더할 때: regions, dex, files, types, battle, themes, leaders를 채우고 node tools/check-korea.cjs 를 돌린다. */
globalThis.Korea = (() => {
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
            // 걷는 칸 번호마다 나오는 동물과 비율. 27(r) 바위 곁 모래밭, 12(c) 바다 전망대. 0은 동물이 나오지 않는 길과 잔디
            find: { 27: { 성게: 4, 전복: 3, 해삼: 3, 문어: 1 }, 12: { 해삼: 3, 전복: 3, 문어: 2, 성게: 2 } },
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
    /* 내용 근거: 한국민족문화대백과 성게(E0029170), 해삼(E0062606), 글로벌 세계 대백과 극피동물과 복족류, 영국 자연사박물관 성게,
       한국수산과학회지 49(3) 해삼의 여름잠. 오답은 동물 이름과 문제 순서로 저장되므로 문제는 뒤에만 더한다. */
    const dex = {
        '성게': { id: 84, icon: '🟣', isCaught: false, habitat: '포항 호미곶', look: '밤송이처럼 둥근 몸, 온몸의 긴 가시', move: '가시와 관족으로 천천히 기기', trait: '바위에 붙은 바닷말을 갉아 먹는 극피동물입니다. 입은 몸 아래쪽에 있고 이빨이 5개입니다.', q: [
            { q: '성게의 몸을 덮고 있는 것은?', o: ['부드러운 털', '긴 가시', '비늘'], a: 1 }, { q: '성게의 입은 어디에 있을까?', o: ['몸 아래쪽', '몸 위쪽', '가시 끝'], a: 0 },
            { q: '성게는 주로 무엇을 먹을까?', o: ['나뭇잎', '바위에 붙은 바닷말', '모래알'], a: 1 }, { q: '성게와 같은 무리(극피동물)에 속하는 동물은?', o: ['게', '물고기', '불가사리'], a: 2 },
            { q: '성게는 어떻게 움직일까?', o: ['가시와 관족으로 기어서', '지느러미로 헤엄쳐서', '날개로 날아서'], a: 0 }] },
        '전복': { id: 85, icon: '🐚', isCaught: false, habitat: '포항 호미곶', look: '납작하고 둥근 껍데기 한 장, 한 줄로 난 구멍', move: '넓은 발로 바위에 붙어 기기', trait: '넓고 튼튼한 발로 바위에 꽉 붙어 사는 연체동물입니다. 혀에 난 작은 이(치설)로 바닷말을 갉아 먹습니다.', q: [
            { q: '전복의 껍데기는 몇 장일까?', o: ['1장', '2장', '4장'], a: 0 }, { q: '전복이 바위에 꽉 붙을 수 있는 까닭은?', o: ['집게발이 있어서', '몸에 가시가 있어서', '넓고 튼튼한 발이 있어서'], a: 2 },
            { q: '전복은 무엇을 먹고 살까?', o: ['바닷말', '작은 새', '조개껍데기'], a: 0 }, { q: '전복과 껍데기 수가 같은 동물은?', o: ['조개', '달팽이', '게'], a: 1 },
            { q: '전복은 어떤 곳에서 살까?', o: ['바닷속 바위', '민물 연못', '모래사막'], a: 0 }] },
        '해삼': { id: 86, icon: '🥒', isCaught: false, habitat: '포항 호미곶', look: '오이처럼 길쭉한 몸, 등에 난 여러 줄의 혹', move: '배 쪽의 관족으로 느리게 기기', trait: '바다 바닥의 모래와 진흙 속에서 먹이를 걸러 먹는 극피동물입니다. 물이 따뜻한 여름에는 여름잠을 잡니다.', q: [
            { q: '해삼의 몸은 무엇을 닮았을까?', o: ['별', '오이', '부채'], a: 1 }, { q: '해삼은 먹이를 어디에서 찾을까?', o: ['나무 위', '바닷물 위', '바닥의 모래와 진흙'], a: 2 },
            { q: '물이 따뜻한 여름에 해삼은 무엇을 할까?', o: ['여름잠을 잔다', '땅으로 올라온다', '껍데기를 만든다'], a: 0 }, { q: '위험할 때 해삼은 몸속의 장을 내보내기도 해요. 그다음에는 어떻게 될까?', o: ['장이 없이 산다', '장이 다시 생긴다', '불가사리가 된다'], a: 1 },
            { q: '해삼이 바닥을 기어갈 때 쓰는 것은?', o: ['배 쪽의 관족', '집게발', '꼬리지느러미'], a: 0 }] }
    };
    const files = { '성게': 'korea-v1/urchin.png', '전복': 'korea-v1/abalone.png', '해삼': 'korea-v1/cucumber.png' };
    const types = { '성게': '무척추', '전복': '무척추', '해삼': '무척추' };
    // 형식은 team-data.js의 ANIMALS와 같다.
    const battle = {
        '성게': ['water', 108, 1.04, 2, ['가시 세우기', 'guard', '긴 가시가 온몸을 지켜 줘요'], ['다섯 이빨 갉기', 'hit', '몸 아래쪽 입에 이빨이 5개 있어요']],
        '전복': ['water', 124, .94, 1, ['바위에 꽉 붙기', 'guard', '넓은 발로 바위에 단단히 붙어요'], ['바닷말 갉아 먹기', 'heal', '작은 이로 바닷말을 갉아 먹어요']],
        '해삼': ['water', 116, .98, 1, ['모래 걸러 먹기', 'heal', '모래와 진흙 속의 먹이를 먹어요'], ['장 내보내기', 'daze', '위험하면 장을 내보내고, 장은 다시 생겨요']]
    };
    const themes = { '성게': 'shell bite', '전복': 'shell leaf', '해삼': 'dust goo' };
    // 형식은 team-data.js의 LEADERS와 같다. 대장이라고 해서 멸종위기종은 아니다. 배지는 세계 배지 9개와 따로 센다.
    const leaders = {
        homigot: { at: [12, 14], shape: [1.3, 1.3, .9], swim: true, team: ['성게', '전복', '문어'], boost: 1, badge: '해돋이 배지', arena: 'deepsea',
            hello: '바위인 줄 알았지? 여덟 팔로 상대해 줄게!', win: '먹물이 쏙 들어갈 만큼 멋진 승부였어. 배지를 줄게!', lose: '바위틈에서 기다릴게. 다시 찾아와!',
            crown: [.5, .03, .34], protect: '깨끗한 바위틈이 내 집이야. 바닷가에서 생긴 쓰레기는 꼭 가져가 줘!',
            art: 'static/korea-v1/leader-homigot.png', medal: 'static/korea-v1/badge-homigot.png' }
    };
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
