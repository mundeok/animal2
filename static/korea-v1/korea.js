/* 우리 땅 생태 탐험 자료. 기획은 gpt-art의 docs/korea-v1/plan.json (도감 109개)이다.
   세계 62종(1~62번)의 완주, 랭킹, 시험, 챔피언전은 이 파일과 상관없이 그대로다.
   지역은 동물 목록을 갖는다. 그래서 문어처럼 번호 하나인 동물이 바닷속과 호미곶에 함께 나올 수 있다.
   지역을 더할 때: regions, files, stands를 채우고 node tools/check-korea.cjs 를 돌린다. 동물 자료는 animals.js에 모두 있다. */
globalThis.Korea = (() => {
    const DATA = globalThis.KoreaData || require('./animals.js'), ART = globalThis.KoreaArt || require('./art.js');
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
    // 그림이 준비된 동물. 여기에 적힌 동물만 도감과 탐험에 나온다. 토종여우, 강치, 한국호랑이는 특별 이야기에서만 만난다.
    const files = { '성게': 'korea-v1/urchin.png', '전복': 'korea-v1/abalone.png', '해삼': 'korea-v1/cucumber.png',
        '우는토끼': 'korea-v1/pika.png', '검은담비': 'korea-v1/sable.png', '오색딱따구리': 'korea-v1/woodpecker.png', '호사비오리': 'korea-v1/merganser.png',
        '청둥오리': 'korea-v1/mallard.png', '큰기러기': 'korea-v1/beangoose.png', '재두루미': 'korea-v1/napedcrane.png', '두루미': 'korea-v1/redcrane.png',
        '담비': 'korea-v1/marten.png', '오소리': 'korea-v1/badger.png', '열목어': 'korea-v1/lenok.png', '산양': 'korea-v1/goral.png',
        '칠게': 'korea-v1/mudcrab.png', '흰발농게': 'korea-v1/fiddler.png', '검은머리물떼새': 'korea-v1/oystercatcher.png', '저어새': 'korea-v1/spoonbill.png',
        '물닭': 'korea-v1/coot.png', '논병아리': 'korea-v1/grebe.png', '따오기': 'korea-v1/ibis.png', '삵': 'korea-v1/leopardcat.png',
        '하늘다람쥐': 'korea-v1/flyingsquirrel.png', '울도하늘소': 'korea-v1/longhorn.png', '울릉도달팽이': 'korea-v1/ulleungsnail.png', '섬참새': 'korea-v1/russetsparrow.png',
        '흑비둘기': 'korea-v1/woodpigeon.png', '바다제비': 'korea-v1/stormpetrel.png', '슴새': 'korea-v1/shearwater.png', '괭이갈매기': 'korea-v1/gull.png',
        '노루': 'korea-v1/roedeer.png', '제주도롱뇽': 'korea-v1/jejusalamander.png', '운문산반딧불이': 'korea-v1/firefly.png', '팔색조': 'korea-v1/pitta.png',
        '고라니': 'korea-v1/waterdeer.png', '뿔쇠오리': 'korea-v1/murrelet.png', '멧돼지': 'korea-v1/boar.png', '청설모': 'korea-v1/redsquirrel.png',
        '맛조개': 'korea-v1/razorclam.png', '동박새': 'korea-v1/whiteeye.png', '혹돔': 'korea-v1/wrasse.png', '비바리뱀': 'korea-v1/blackheadsnake.png',
        '가물치': 'korea-v1/snakehead.png',
        '토종여우': 'korea-stories-v1/fox.png', '강치': 'korea-stories-v1/sealion.png', '한국호랑이': 'korea-stories-v1/tiger.png' };
    // 세계 도감과 함께 쓰는 동물의 그림
    const shared = { '붕어': 'carp.png', '수달': 'otter.png', '오징어': 'squid.png', '다람쥐': 'squirrel.png', '문어': 'octopus.png', '반달가슴곰': 'asiatic_bear.png' };
    // 지피티 지도 위에서 걷고 만나는 지역. 걷는 칸은 지피티의 layout.json과 같고, 그 안에서 길(0), 과학실로 가는 문(5), 장소 번호를 나누었다.
    // animals는 지역 완주에 드는 동물과 대장, also는 가끔 나타나는 다른 지역 동물이다. wet에 적힌 동물은 물 장면에서 만난다.
    const field = (id, r) => ({ map: `static/${id}-v1/map.webp`, scene: `korea-v1/scene-${id}`, feet: [.233, .859], lift: () => .34, items: ['포충망', '낚싯대', '물고기 떡밥', '특제 영양식'], ...r,
        actors: [...r.animals, ...r.also].map(name => actor(name, r.wet[name])) });
    // 만나는 장면에서 가장 클 때의 너비와 높이(화면 비율). 적지 않은 동물은 보통 크기다.
    const SIZE = { '운문산반딧불이': [.13, .14], '울도하늘소': [.17, .2], '울릉도달팽이': [.15, .15], '동박새': [.17, .18], '섬참새': [.17, .18], '우는토끼': [.17, .18], '칠게': [.18, .18], '흰발농게': [.17, .18], '맛조개': [.19, .14],
        '제주도롱뇽': [.19, .14], '논병아리': [.18, .19], '하늘다람쥐': [.19, .19], '청설모': [.19, .23], '오색딱따구리': [.2, .32], '바다제비': [.19, .2], '뿔쇠오리': [.18, .2], '팔색조': [.19, .21], '비바리뱀': [.22, .2],
        '두루미': [.26, .4], '재두루미': [.26, .39], '저어새': [.25, .33], '산양': [.27, .33], '노루': [.25, .36], '고라니': [.24, .33], '멧돼지': [.3, .32], '반달가슴곰': [.283, .34], '혹돔': [.28, .32], '다람쥐': [.16, .18],
        '성게': [.17, .2], '전복': [.19, .18], '해삼': [.21, .15], '문어': [.23, .29] };
    // 그림의 크기와 그려진 자리는 art.js에 재어 두었다. 그림을 바꾸면 tools/build-korea-art.py를 다시 돌린다.
    function actor(name, wet) {
        const file = files[name] || shared[name], [w, h, ...rect] = ART[file], [mw, mh] = SIZE[name] || [.23, .25], air = ['운문산반딧불이', '하늘다람쥐', '바다제비'].includes(name), sink = { '호사비오리': .05, '물닭': .05, '청둥오리': .05, '논병아리': .02 }[name] || 0;      // 물에 뜬 새는 다리가 잠긴다
        return { name, file: 'static/' + file, scene: wet || 'field', type: wet === 'under' ? 'swim' : wet ? 'surface' : air ? 'air' : 'ground', sourcePx: [w, h], visibleRectPx: rect,
            anchor: wet ? [.67, wet === 'water' ? .5 + sink : .5] : air ? [.68, name === '운문산반딧불이' ? .5 : .42] : [.68, .56], shadowY: wet ? .5 : .56, maxVisibleWidth: mw, maxVisibleHeight: mh, flipX: false };
    }
    const regions = {
        homigot: {
            name: '포항 호미곶', song: 'sea', color: '#b49d70', scene: 'korea-v1/scene-homigot',
            animals: ['성게', '전복', '해삼', '문어'],
            hint: '바위 가까이와 바다 전망대를 걸으면 동물을 만날 수 있어요.',
            hello: '🌅 포항 호미곶에 왔다! 바위 사이를 잘 살펴보자.',
            // 걷는 칸 번호와 장소. 장소마다 나오는 동물과 비율은 animals.js에 있다. 0은 동물이 나오지 않는 길과 잔디
            places: { 27: '바위 곁 모래밭', 12: '바다 전망대' },
            items: ['포충망', '포충망', '특제 영양식'],
            // 지도와 걷는 칸은 지피티의 static/homigot-v1/layout.json이다. 걷는 칸 안에서만 번호를 나누었다. lift는 발을 칸 가운데와 전망대 바닥에 맞춘다.
            stops: [[3, 6, '등대', '등대에 도착했어요. 밤에 다시 오면 불빛이 켜져요.'], [20, 7, '상생의 손', '전망대에서 바다 위로 솟은 상생의 손과 갈매기를 찾아봐요.'], [11, 14, '조수 웅덩이', '바닷물이 빠진 뒤 바위 사이에 남은 물에는 어떤 동물이 있을까요?']],
            spawn: [8, 18], map: 'static/homigot-v1/map.webp', lamp: [3.4, 1.45],
            lift: (x, y) => .34 + .38 * Math.min(1, Math.max(0, x - 11)) * Math.max(0, 1 - Math.abs(y - 7)),
scenes: { field: 'static/korea-v1/scene-homigot.webp', under: 'static/deepsea-v1/reef.webp' }, feet: [.233, .859],
            tiles: ['333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '3333333rr333333333333333',
                '3333300rrr33333333333333', '33000000rrr3333333333333', '300000000000ccccccccc333', '300000000rrr333333333333', '300000000rrr333333333333',
                '000000000rrr333333333333', '0000000000rrr33333333333', '33000000000rrr3333333333', '3330000000rrr33333333333', '333300000rrr333333333333',
                '333330000rrr333333333333', '33333300000rrr3333333333', '333330000r33333333333333', '3333330000r3333333333333', '333333055033333333333333'],
            // 같은 동물도 만난 자리에 따라 장면이 다르다. 바위 곁에서는 바닷물이 고인 해안, 전망대에서는 물속이다.
            at: (name, tile) => tile === 12 ? { ...actor(name, 'under'), type: 'ground' } : { ...actor(name), type: 'surface' },
            actors: ['성게', '전복', '해삼', '문어'].map(name => actor(name))
        },
        baekdu: field('baekdu', {
            name: '백두산', song: 'pond', color: '#8fa36a', hello: '⛰️ 백두산에 왔다! 꼭대기 호수를 보러 가자.',
            hint: '호수 곁, 바위 언덕, 풀밭마다 만나는 동물이 달라요.', animals: ['우는토끼', '검은담비', '오색딱따구리', '멧돼지', '청설모', '호사비오리'], also: [],
            places: { 1: '숲 바닥', 2: '나무 아래', 27: '바위밭', 12: '물가' }, scenes: { field: 'static/korea-v1/scene-baekdu.webp', water: 'static/pond-v1/surface.webp' }, wet: { '호사비오리': 'water' },
            spawn: [10, 18], lamp: null,
            stops: [[10, 7, '천지', '산꼭대기에 커다란 호수가 보여요. 호수를 둘러싼 바위의 모양을 살펴봐요.'], [5, 9, '꽃밭', '키가 작은 풀 사이에 분홍 꽃이 피었어요. 작은 동물은 어디에 숨을까요?'], [20, 7, '바위 언덕', '바위와 풀밭을 비교해 봐요. 우는토끼가 몸을 숨길 만한 틈이 보이나요?']],
            tiles: ['333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '333333333c0c3333333r0333', '333333cccc0cccccc3330333', '333cc0ccc00ccc3ccr000333', '3222222110111111000rrr33', '33332221100110000r33rrr3', '33322221110000111rrrrr33', '332222211110111111111333', '322222211100111111133333', '322222211101111111111333', '333222211101111111113333', '333322211101133331113333', '333333311101133331133333', '333333335555533333333333']
        }),
        cheorwon: field('cheorwon', {
            name: '철원 평야', song: 'forest', color: '#c9a25e', hello: '🌾 겨울 철원 평야에 왔다! 넓은 논을 걸어 보자.',
            hint: '논과 갈대 물가를 걸으면 겨울새를 만날 수 있어요.', animals: ['청둥오리', '큰기러기', '재두루미', '고라니', '두루미'], also: ['삵'],
            places: { 1: '논', 2: '풀숲', 27: '물가' }, scenes: { field: 'static/korea-v1/scene-cheorwon.webp' }, wet: {},
            spawn: [11, 18], lamp: [5.3, 2.5],
            stops: [[5, 5, '마을 어귀', '집 앞에서 들판을 바라봐요. 논을 가로지르는 길은 어디로 이어질까요?'], [17, 6, '갈대 물가', '두루미의 긴 다리는 얕은 물에서 걸을 때 어떻게 도움이 될까요?'], [19, 16, '추수한 논', '벼를 베고 난 논에 떨어진 낟알을 먹으러 어떤 새가 찾아올까요?']],
            tiles: ['333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '333220222223333333333333', '332220022222rrrrr0333333', '332222000022rr0000rrrrr3', '332222222002r00rrrrrrrr3', '331111111100001111111113', '331111111110111111111113', '331111111110111111111113', '331111111110111111111113', '331111111110111111111113', '331111111110111111111113', '331111111110111111111113', '332222222220222222202333', '333322222220222222223333', '333332222220222222233333', '333333333355533333333333']
        }),
        seorak: field('seorak', {
            name: '설악산', song: 'forest', color: '#8fa04e', hello: '🍁 단풍 든 설악산에 왔다! 나무다리까지 가 보자.',
            hint: '바위산 아래와 물가, 단풍나무 아래를 모두 걸어 봐요.', animals: ['담비', '오소리', '열목어', '산양'], also: ['삵', '하늘다람쥐', '멧돼지', '청설모', '다람쥐'],
            places: { 1: '숲 바닥', 2: '나무 아래', 27: '골짜기 물가', 12: '바위밭' }, scenes: { field: 'static/korea-v1/scene-seorak.webp', under: 'static/pond-v1/under.webp' }, wet: { '열목어': 'under' },
            spawn: [9, 18], lamp: null,
            stops: [[6, 5, '바위산', '가파른 바위에서 산양은 어떻게 미끄러지지 않고 걸을까요?'], [20, 8, '나무다리', '다리 아래로 물이 흘러요. 물살이 느려지는 바위 뒤를 살펴봐요.'], [4, 14, '단풍 숲', '단풍이 든 나무와 초록 잎이 남은 소나무를 찾아봐요.']],
            tiles: ['333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '333333003333333333333333', '333333300cccc33333333333', '333333cc0ccccc3333333333', '333333cc000ccc3000000003', '333333211100000033333333', '33332221110111rrr3333333', '33322221100111rr33333333', '33322221101111rrr3333333', '33322221003311rrrr333333', '33330221011111rrr3333333', '33333331011111rrr3333333', '33333221011111rr33333333', '33333331001111r333333333', '333333331011133333333333', '333333335555533333333333']
        }),
        seocheon: field('seocheon', {
            name: '서천 갯벌', song: 'sea', color: '#a08674', hello: '🦀 서천 갯벌에 왔다! 작은 구멍을 찾아보자.',
            hint: '개흙과 모래 섞인 갯벌에 사는 동물이 달라요.', animals: ['칠게', '흰발농게', '검은머리물떼새', '맛조개', '저어새'], also: [],
            places: { 1: '개흙', 2: '모래 섞인 갯벌', 27: '물가' }, scenes: { field: 'static/korea-v1/scene-seocheon.webp' }, wet: {},
            spawn: [11, 18], lamp: null,
            stops: [[11, 5, '갯골', '바닷물이 빠질 때 물이 흐르는 길을 갯골이라고 해요. 물길이 어디에서 만나나요?'], [5, 6, '작은 굴', '구멍 옆에 작은 흙덩이가 모여 있어요. 어떤 동물이 남긴 흔적일까요?'], [5, 11, '조개껍데기', '길쭉한 조개껍데기를 찾아봐요. 맛조개가 모래 속에 숨으면 무엇이 보일까요?']],
            tiles: ['333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '331111333rr3333333333333', '31111113rrr0rr3333333333', '3111101rrrr0rrrrrrrr3333', '322222211110111111rr3333', '322222211110111111rr3333', '322233211110111111rr3333', '322222211110111111r33333', '332220211110111111rrr333', '332222211110111111rrr333', '333222211110111111333333', '333322222220222223333333', '333222222220222223333333', '333332222220222222333333', '333333332220323333333333', '333333333220333333333333', '333333333355333333333333']
        }),
        upo: field('upo', {
            name: '우포늪', song: 'pond', color: '#79a54a', hello: '🌿 우포늪에 왔다! 물가 전망대까지 가 보자.',
            hint: '물가와 물풀 사이, 풀숲을 천천히 걸어 봐요.', animals: ['붕어', '물닭', '논병아리', '가물치', '따오기'], also: ['수달', '삵', '청둥오리', '큰기러기'],
            places: { 1: '물가', 2: '물풀 사이', 27: '풀숲' }, scenes: { field: 'static/korea-v1/scene-upo.webp', water: 'static/pond-v1/surface.webp', under: 'static/pond-v1/under.webp' }, wet: { '물닭': 'water', '논병아리': 'water', '청둥오리': 'water', '수달': 'water', '붕어': 'under', '가물치': 'under' },
            spawn: [10, 18], lamp: null,
            stops: [[20, 3, '전망대', '물 위로 올라온 풀과 물에 뜬 잎을 찾아봐요. 물새가 숨기 좋은 곳은 어디일까요?'], [5, 6, '버드나무', '물가에 늘어진 나뭇가지 아래를 살펴봐요. 햇빛이 드는 곳과 무엇이 다른가요?'], [19, 12, '풀숲', '물가의 풀숲을 살펴봐요. 물속에 사는 가물치가 몸을 숨길 곳을 찾아봐요.']],
            tiles: ['333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '333333333333333333310133', '333333333333333333311133', '333333333333333333113333', '333310133333333333133333', '333310003333333333133333', '333311100113333331133333', '33333rrr00rrrr2220333333', '33333rrrr00rrr2000133333', '333rrrrrrr00rr0022113333', '33rrrrrrrrr0000222103333', '3rrrrrrrrrrr0r2222111333', '3rrrrrrrrrrr0r2222113333', '33rrrrrrrrr00r2222113333', '33rrrrrrrrr0rr2222113333', '333rrrrrrrr0rr2222113333', '33333rrrrr00rr2222113333', '333333355555555555533333']
        }),
        jiri: field('jiri', {
            name: '지리산', song: 'jungle', color: '#6f9a45', hello: '🌳 지리산에 왔다! 폭포와 큰 나무를 찾아보자.',
            hint: '폭포 가까이와 큰 나무 아래를 살펴봐요.', animals: ['삵', '하늘다람쥐', '수달', '반달가슴곰'], also: ['담비', '멧돼지'],
            places: { 1: '숲 바닥', 2: '나무 아래', 27: '골짜기 물가' }, scenes: { field: 'static/korea-v1/scene-jiri.webp', water: 'static/pond-v1/surface.webp' }, wet: { '수달': 'water' },
            spawn: [10, 18], lamp: null,
            stops: [[7, 6, '폭포', '흐르는 물과 물가의 바위를 살펴봐요. 헤엄치는 수달이 쉴 만한 곳이 보이나요?'], [15, 6, '큰 나무', '나무와 나무 사이를 건너는 하늘다람쥐에게 큰 나무가 왜 필요할까요?'], [20, 3, '숲길', '숲길에서 동물의 발자국을 찾는다면 풀밭과 흙길 중 어디를 먼저 살펴볼까요?']],
            tiles: ['333333333333333333333333', '333333333333333333333033', '333333333333333333333033', '333333333333333333330033', '333333333333333333330333', '333333333333333333200333', '33333330r222333022003333', '333333300222222220033333', '33333rrr0002222003333333', '333rrrrrr200000022233333', '333rrrrrr111011111133333', '333rrrrrr111011111111333', '333311111110011111111333', '333111111110111111111333', '333111111110111111111333', '333111111110111111113333', '333111111110111113313333', '333311111110111133333333', '333333311100111333333333', '333333355555553333333333']
        }),
        ulleung: field('ulleung', {
            name: '울릉도', song: 'sea', color: '#79a54a', hello: '🏝️ 울릉도에 왔다! 숲을 지나 바다 전망대로 가 보자.',
            hint: '숲과 마을 길, 바닷가에서 만나는 동물이 달라요.', animals: ['울도하늘소', '울릉도달팽이', '섬참새', '동박새', '흑비둘기'], also: ['슴새', '괭이갈매기'],
            places: { 1: '숲', 2: '마을 길', 27: '바닷가' }, scenes: { field: 'static/korea-v1/scene-ulleung.webp' }, wet: {},
            spawn: [10, 18], lamp: [2.6, 4],
            stops: [[3, 5, '숲속 집', '나무 울타리 안쪽을 살펴봐요. 섬의 집은 무엇으로 지붕을 이었을까요?'], [11, 6, '폭포', '폭포 아래 촉촉한 풀밭에서 작은 달팽이가 숨을 곳을 찾아봐요.'], [21, 7, '바다 전망대', '숲을 지나 바다에 왔어요. 숲과 바닷가에서 볼 수 있는 새를 비교해 봐요.']],
            tiles: ['333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '333022333333333033333333', '333033333110100r33333333', '333002333111100rr3rr0033', '333300011111110000033333', '333222011111111rr3333333', '333222211111111rrrr33333', '333332211111111rr3333333', '333322211111111rrr333333', '333222211111111rr3333333', '333322331111011rrr333333', '333332211110011rrr333333', '333333211100111r33333333', '333333311101311333333333', '333333333103333333333333', '333333333553333333333333']
        }),
        dokdo: field('dokdo', {
            name: '독도', song: 'sea', color: '#b0926b', hello: '🌊 독도의 동도에 왔다! 등대까지 올라가 보자.',
            hint: '바위틈에서는 바닷새를, 선착장 둘레에서는 바닷속 동물을 만나요.', animals: ['바다제비', '슴새', '오징어', '뿔쇠오리', '혹돔', '괭이갈매기'], also: [],
            places: { 1: '바위틈', 2: '바닷가', 27: '바위 둘레 바다' }, scenes: { field: 'static/korea-v1/scene-dokdo.webp', under: 'static/deepsea-v1/reef.webp' }, wet: { '오징어': 'under', '혹돔': 'under' },
            spawn: [4, 15], lamp: [21.25, 1.35],
            stops: [[19, 4, '동도 등대', '등대에 도착했어요. 바위 위에 앉은 새를 찾아봐요.'], [8, 7, '서도 전망', '바다 건너 왼쪽에 솟은 섬이 서도예요. 두 섬의 모양을 비교해 봐요.'], [5, 10, '바위 아치', '왼쪽 바위에 문처럼 뚫린 구멍이 보여요. 파도가 어디로 지나갈까요?']],
            tiles: ['333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '333333333333333333333333', '333333333333333333202333', '333333333333332222033333', '333333333331113220033333', '333333310111132200233333', '333333311100000002233333', '333333311001112222233333', '333330000011112222333333', '333300011111112222233333', '333303311111112333333333', '3333033rr331112333333333', '33350rrrrr33112233333333', '33350r3rrr33112223333333', '333333333333332223333333', '333333333333333333333333', '333333333333333333333333', '333333333333333333333333']
        }),
        jeju: field('jeju', {
            name: '제주도', song: 'jungle', color: '#7fae45', hello: '🍊 제주도에 왔다! 오름과 숲을 걸어 보자.',
            hint: '풀밭과 숲, 물웅덩이 곁을 모두 걸어 봐요.', animals: ['노루', '제주도롱뇽', '운문산반딧불이', '비바리뱀', '팔색조'], also: ['동박새'],
            places: { 1: '숲', 2: '물웅덩이 곁', 27: '풀밭과 돌담' }, scenes: { field: 'static/korea-v1/scene-jeju.webp' }, wet: {},
            spawn: [9, 18], lamp: null,
            stops: [[5, 5, '돌하르방', '돌하르방과 돌담을 살펴봐요. 돌 사이의 작은 틈에는 어떤 동물이 숨을 수 있을까요?'], [12, 2, '오름길', '풀밭과 숲을 내려다봐요. 노루가 풀을 먹다가 몸을 숨기려면 어디로 갈까요?'], [18, 8, '숲속 물가', '물가의 축축한 돌과 햇빛이 드는 풀밭 중 제주도롱뇽은 어디에 숨기 좋을까요?']],
            tiles: ['333333333333333333333333', '333333333333rr3333333333', '3333333333330r3333333333', '333333333333003333333333', '3333rr333rr3r01133333333', '333330rrrrrr001123333333', '3333r000rrr00r1123333333', '33333rr00000rr1122333333', '3333rrrrrr00rr1122033333', '333rrrrrrrr0000000023333', '333333rrrrr0rr1122223333', '3333rrrrrr00rr1122223333', '3333rrrrrr00rr1111133333', '3333rrrrrrr0rr1111113333', '3333rrrrrr00rr1111111333', '333rrrrrr00rrr1113331333', '333rr3rrr00rrr1111111333', '333rrrrrr00rrr1111113333', '333333rrr0rrrr1331113333', '333335555555533333333333']
        })
    };
    // 도감 글, 퀴즈, 기술, 대장의 팀과 말은 animals.js에서 온다.
    const pick = key => Object.fromEntries(Object.keys(files).map(k => [k, DATA.animals[k][key]]));
    const dex = pick('dex'), types = pick('type'), battle = pick('battle'), themes = pick('themes');
    for (const r of Object.values(regions)) r.find = Object.fromEntries(Object.entries(r.places).map(([tile, place]) => [tile, DATA.places[r.name][place]]));
    // 지도 위의 자리와 그림. 나머지는 team-data.js의 LEADERS와 같은 형식이다. 배지는 세계 배지 9개와 따로 센다.
    const stands = {
        homigot: { at: [12, 14], big: 1.35, boost: 1, crown: [.7, .05, .22] },
        baekdu: { at: [13, 10], big: 1.2, crown: [.27, .05, .2] },
        cheorwon: { at: [15, 9], big: 1.6, crown: [.35, .04, .15] },
        seorak: { at: [11, 7], big: 1.45, crown: [.25, .04, .17] },
        seocheon: { at: [13, 8], big: 1.35, crown: [.31, .07, .17] },
        upo: { at: [13, 10], big: 1.3, crown: [.32, .07, .17] },
        jiri: { at: [14, 10], big: 1.55, crown: [.25, .08, .2] },
        ulleung: { at: [11, 9], big: 1.1, crown: [.2, .03, .2] },
        dokdo: { at: [15, 9], big: 1.15, crown: [.25, .03, .19] },
        jeju: { at: [14, 7], big: 1, crown: [.33, .04, .22] }
    };
    // 그리는 크기는 그림의 모양에 맞추고, 그림 파일은 지역 id로 찾는다.
    for (const [id, x] of Object.entries(stands)) {
        const art = `korea-v1/leader-${id}.png`, [, , , , w, h] = ART[art], k = x.big / Math.max(w, h);
        Object.assign(x, { arena: id, shape: [w * k, h * k], art: 'static/' + art, medal: `static/korea-v1/badge-${id}.png` });
    }
    const leaders = Object.fromEntries(Object.entries(stands).map(([id, x]) => [id, { ...DATA.leaders[regions[id].name], ...x }]));
    const isWorld = d => d.id <= WORLD_LAST;
    // 특별 이야기 5편. 글과 그림은 static/korea-stories-v1/stories.json에 있고, 여기에는 여는 조건만 둔다.
    // win은 그 지역 대장을 이겨야, badges는 한국 배지를 그만큼 모아야 열린다. gift는 이야기를 마치면 도감에 들어오는 동물이다.
    const stories = { ibis: { place: '우포늪', win: 'upo' }, bear: { place: '지리산', win: 'jiri' }, fox: { place: '소백산', badges: 3, gift: '토종여우' },
        sealion: { place: '독도', win: 'dokdo', gift: '강치' }, tiger: { place: '경주 대덕산', badges: 10, gift: '한국호랑이' } };
    const told = new Set();     // 끝까지 본 이야기. beastGame_korea의 stories에 저장하고, 이야기 동물의 도감과 팀 자격은 늘 여기서 되살린다.
    // 목장 사진 수첩. 도감 109개, 포획, 대결, 배지, 랭킹과 상관없다. photos에는 처음 붙인 사진의 구도만 두고 beastGame_korea에 함께 저장한다.
    const farms = { ulleung: '칡소', jeju: '제주마' }, photos = {};
    function readPhotos(saved) {
        for (const id in photos) delete photos[id];
        for (const id in farms) {
            const p = saved?.[id], far = p && 1 - 1 / p.z + 1e-9;
            if (p && [p.x, p.y, p.z].every(Number.isFinite) && p.z >= 1 && p.z <= 1.75 && p.x >= 0 && p.x <= far && p.y >= 0 && p.y <= far) photos[id] = { x: p.x, y: p.y, z: p.z };
        }
    }
    // 이미 사진이 있는 목장은 바꾸지 않는다. 새로 붙였을 때만 참이다.
    const keepPhoto = (id, { x, y, z }) => !photos[id] && !!farms[id] && !!(photos[id] = { x, y, z });
    // 증서가 있는 업적을 받은 날(YYYY-MM-DD). 업적 판정은 index.html의 badgeDB가 하고, 여기에는 증서에 적을 날짜만 둔다.
    const awards = {};
    function readAwards(saved) { for (const id in awards) delete awards[id]; for (const id of ['dex109', 'koreaguard']) if (/^\d{4}-\d\d-\d\d$/.test(saved?.[id])) awards[id] = saved[id]; }
    const isStory = name => !!DATA.animals[name]?.story, isMemory = name => !!DATA.animals[name]?.memory;     // 기억의 동물(강치, 한국호랑이)은 한 팀에 한 마리만
    const openStories = won => { const n = Object.keys(leaders).filter(id => won[id]).length; return Object.keys(stories).filter(id => stories[id].win ? won[stories[id].win] : n >= stories[id].badges); };
    // 비율에 맞추어 한 마리를 고른다. ran은 0 이상 1 미만이다.
    function encounter(area, tile, ran) {
        const list = Object.entries(regions[area]?.find[tile] || {}); let left = ran * list.reduce((t, x) => t + x[1], 0);
        for (const [name, n] of list) if ((left -= n) < 0) return name;
        return '';
    }
    const layouts = () => Object.entries(regions).map(([id, r]) => ({ id, name: r.name, map: r.map, tiles: r.tiles, spawn: r.spawn, scenes: r.scenes, feet: r.feet, actors: r.actors }));
    const maps = Object.fromEntries(Object.entries(regions).map(([id, r]) => [id, r.tiles.map(row => [...row].map(c => parseInt(c, 36)))]));
    return { PLACES, PLAN, WORLD_LAST, regions, dex, files, types, battle, themes, leaders, maps, isWorld, stories, told, isStory, isMemory, openStories, farms, photos, readPhotos, keepPhoto, awards, readAwards, encounter, layouts };
})();
if (typeof module !== 'undefined') module.exports = globalThis.Korea;
// 지도와 장면 목록에 한국 지역을 더한다. layout.js 다음, field.js 앞에서 불러온다.
if (typeof FieldLayout !== 'undefined') FieldLayout.push(...Korea.layouts());
