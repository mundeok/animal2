/* 팀 배틀 기술 연출. 그리는 일은 지피티의 fx.js(skillPixels)가 맡고, 여기서는 무대 위 캔버스와 시간만 맡는다.
   규칙, 난수, 소리, 대기 시간은 건드리지 않는다. 그래서 실시간 대결의 두 기기가 어긋나지 않는다. */
window.SkillFx = (() => {
    // 동물마다 작은 기술과 큰 기술의 연출 이름. 지피티의 moves.json에서 옮겼고 tools/check-skills.cjs가 견준다.
    const THEMES = {
        '배추흰나비': 'wind leaf', '달팽이': 'shell goo', '벌': 'wind sting', '메뚜기': 'leaf kick', '무당벌레': 'shell goo', '사마귀': 'claw leaf', '거미': 'web claw',
        '장수하늘소': 'bite feeler', '참새': 'wind seed', '제비': 'wind bite', '개미': 'bite swarm', '지렁이': 'water dust', '땅강아지': 'claw sound', '매미 애벌레': 'leaf shell',
        '두더지': 'dust dust', '맹꽁이': 'dust rain', '개구리': 'jump tongue', '소금쟁이': 'water sound', '붕어': 'water bubble', '수달': 'water water', '미꾸라지': 'goo bubble',
        '다슬기': 'shell leaf', '잠자리': 'wind aim', '물방개': 'water bubble', '도롱뇽': 'water water', '황쏘가리': 'water sting', '낙타': 'sun dust', '사막여우': 'dust sound',
        '이집트 땅거북': 'sun shell', '전갈': 'bite sting', '도마뱀': 'dust wind', '설표범': 'snow tail', '펭귄': 'water sun', '북극곰': 'kick sun', '순록': 'sting leaf',
        '북극여우': 'snow tail', '바다표범': 'shell snow', '일각고래': 'sting sonar', '게': 'shell bite', '짱뚱어': 'dust bubble', '조개': 'shell dust', '상어': 'water bite',
        '갈매기': 'sting water', '펠리컨': 'wind bubble', '흰수염고래': 'water krill', '불가사리': 'sun grip', '해파리': 'sting bubble', '문어': 'shell grip', '오징어': 'water ink',
        '돌고래': 'water sonar', '고릴라': 'kick sound', '앵무새': 'bite sound', '카멜레온': 'leaf tongue', '나무늘보': 'sleep claw', '피라냐': 'bite swarm', '수마트라 호랑이': 'leaf tiger',
        '다람쥐': 'leaf seed', '토끼': 'jump dust', '고슴도치': 'shell sting', '독수리': 'wind claw', '부엉이': 'claw wind', '반달가슴곰': 'claw sleep'
    };
    const LEAD = 190, END = 710, BODY = 85;      // 돌진부터 타격까지, 타격 뒤 남는 시간(ms), 동물 한 마리의 너비(캔버스 점)
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    let now = null;      // 지금 그리는 기술 하나
    function stop() {
        if (!now) return;
        cancelAnimationFrame(now.frame); clearTimeout(now.timer); now.canvas.remove(); now = null;
    }
    // 돌진을 시작할 때 부른다. 타격 순간에 돌려받은 함수를 부르면 그때를 0으로 맞춘다. 그릴 수 없으면 null이다.
    function start(stage, who, name, index, kind) {
        stop();
        const theme = (THEMES[name] || globalThis.Korea?.themes[name])?.split(' ')[index], spots = [0, 1].map(i => stage.querySelector(`.tb-spot[data-side="${i}"]`));
        if (!theme || !window.skillPixels || !stage.clientHeight) return null;
        // 화면 크기가 달라도 연출이 동물과 같은 비율로 보이게, 동물 너비를 기준으로 점 크기를 정한다.
        const size = BODY / spots[0].offsetWidth, canvas = document.createElement('canvas'), g = canvas.getContext('2d');
        canvas.width = Math.round(stage.clientWidth * size); canvas.height = Math.round(stage.clientHeight * size);
        canvas.className = 'tb-skill'; canvas.setAttribute('aria-hidden', 'true');
        const at = spots.map(s => [(s.offsetLeft + s.offsetWidth / 2) * size, (s.offsetTop + s.offsetHeight * .58) * size]);
        at[who][0] += who ? -18 : 18;      // 기술은 몸 앞쪽에서 나간다
        const move = { theme, kind, healed: 0 }, me = now = { canvas, frame: 0, timer: 0 };
        const began = performance.now(); let zero = 0, crit = false, down = false;
        const paint = t => { g.clearRect(0, 0, canvas.width, canvas.height); skillPixels(g, at[who], at[1 - who], move, t, crit, down); };
        function tick() {
            if (now !== me) return;
            const t = performance.now(), ms = zero ? t - zero : Math.min(-1, t - began - LEAD);
            if (ms > END) return stop();
            paint(ms); me.frame = requestAnimationFrame(tick);
        }
        stage.append(canvas);
        if (!calm.matches) tick();
        return r => {
            if (now !== me) return;
            zero = performance.now(); crit = r.crit; down = r.down; move.healed = r.healed;
            // 움직임 줄이기에서는 맞은 뒤의 한 장면만 멈춘 그림으로 보여 준다.
            if (calm.matches) paint(200);
            me.timer = setTimeout(() => { if (now === me) stop(); }, END + 40);     // 화면이 가려져 그리기가 멈춰도 지운다
        };
    }
    return { THEMES, start, stop };
})();
