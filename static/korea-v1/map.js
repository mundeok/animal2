/* 과학실에서 여는 한국 지도. 그림(peninsula.png)과 이름표 자리는 지피티의 한반도 지도 1판이다.
   시험용 배지 단추는 옮기지 않았고, 아직 못 잡은 동물은 이름을 감춘다. */
const KoreaMap = (() => {
    const view = document.createElement('div');
    view.id = 'korea-view'; view.hidden = true;
    view.setAttribute('role', 'dialog'); view.setAttribute('aria-modal', 'true'); view.setAttribute('aria-labelledby', 'korea-title');
    view.innerHTML = `<section><div id="korea-map"><svg viewBox="0 0 512 600" aria-hidden="true"></svg></div><div id="korea-side">
        <h2 id="korea-title">우리 땅 생태 탐험</h2><p id="korea-count"></p>
        <nav><button type="button" aria-label="이전 지역">◀</button><h3 aria-live="polite"></h3><button type="button" aria-label="다음 지역">▶</button></nav>
        <p id="korea-quest"></p><p id="korea-animals"></p>
        <div id="korea-extra"><button type="button" id="korea-tales"></button><button type="button" id="korea-farm"></button></div>
        <footer><button type="button" id="korea-go"></button><button type="button" id="korea-close">닫기</button></footer></div></section>`;
    document.body.append(view);
    const $ = s => view.querySelector(s), names = Korea.PLAN, svg = $('svg');
    const idOf = name => Object.keys(Korea.regions).find(id => Korea.regions[id].name === name);
    const pins = names.map((name, i) => {
        const [x, y, a, b] = Korea.PLACES[name], d = Math.hypot(x - a, y - b), u = x + (a - x) * 9 / d, v = y + (b - y) * 9 / d;
        svg.insertAdjacentHTML('beforeend', `<g><path d="M${a} ${b} L${u} ${v}" stroke="#153343" stroke-width="5"/><path d="M${a} ${b} L${u} ${v}" stroke="#ffe7ac" stroke-width="2"/><circle cx="${x}" cy="${y}" r="9"/></g>`);
        svg.lastElementChild.onclick = () => show(i);
        const pin = Object.assign(document.createElement('button'), { type: 'button', textContent: name, onclick: () => show(i) });
        pin.style.left = a / 5.12 + '%'; pin.style.top = b / 6 + '%';
        $('#korea-map').append(pin);
        return pin;
    });
    let at = names.findIndex(idOf);
    const button = () => { document.getElementById('korea-btn').style.display = mapName === 'lab' && isTutorialDone ? 'block' : 'none'; };
    function show(i) {
        at = (i + names.length) % names.length;
        const id = idOf(names[at]), list = id ? Korea.regions[id].animals : [], go = $('#korea-go');
        $('h3').textContent = names[at];
        $('#korea-quest').textContent = Korea.PLACES[names[at]][4];
        $('#korea-animals').textContent = !id ? '아직 길을 만들고 있어요.' : `만난 동물 ${list.filter(k => animalDB[k].isCaught).length} / ${list.length}: ${list.map(k => animalDB[k].isCaught ? k : '???').join(', ')}`;
        go.textContent = id ? '탐험하러 가기' : '준비 중'; go.disabled = !id;
        pins.forEach((p, n) => { p.setAttribute('aria-pressed', n === at); svg.children[n].classList.toggle('on', n === at); });
        tales();
    }
    function open() {
        if (locked || isMoving || mapName !== 'lab' || !isTutorialDone) return;
        locked = true; stopAllMovement(); GameAudio.sfx('open');
        $('#korea-map').style.backgroundImage = "url('static/korea-v1/peninsula.png')";    // 처음 열 때 불러온다
        $('#korea-count').textContent = `모은 한국 배지 ${TeamBattle.koreaBadgeCount()} / ${names.length}`;
        pins.forEach((p, n) => { const id = idOf(names[n]); p.classList.toggle('soon', !id); p.classList.toggle('won', !!id && TeamBattle.hasBadge(id)); });
        show(at); view.hidden = false; $('#korea-go').focus();
    }
    // 이야기와 사진 단추: 아직 안 본 열린 이야기가 있거나, 고른 지역에 사진을 안 찍은 목장이 있으면 알려 준다.
    function tales() {
        const fresh = Korea.openStories(TeamBattle.badges()).filter(id => !Korea.told.has(id)).length, all = Object.keys(Korea.stories);
        $('#korea-tales').textContent = fresh ? `📖 새 이야기 ${fresh}편` : `📖 이야기 ${all.filter(id => Korea.told.has(id)).length}/${all.length}`;
        $('#korea-tales').classList.toggle('new', fresh > 0);
        const farm = farmHere();
        $('#korea-farm').textContent = farm ? `📷 ${Korea.farms[farm]} 사진 찍기` : `📷 사진 ${Object.keys(Korea.photos).length}/${Object.keys(Korea.farms).length}`;
        $('#korea-farm').classList.toggle('new', !!farm);
    }
    const farmHere = () => { const id = idOf(names[at]); return Korea.farms[id] && !Korea.photos[id] ? id : ''; };
    function close() { view.hidden = true; locked = false; }
    function enter(id) {
        if (view.hidden || !id) return;
        const r = Korea.regions[id], fade = document.getElementById('fade-overlay');
        view.hidden = true; isMoving = true; fade.style.opacity = 1; GameAudio.sfx('portal');
        // 처음 가는 곳은 지도 그림이 올 때까지 조금 기다린다. 늦으면 그냥 들어가고, 그림이 오면 다시 그린다.
        const wait = ms => new Promise(done => setTimeout(done, ms));
        Promise.all([wait(400), Promise.race([FieldView.preload(id), wait(6000)])]).then(() => {
            mapName = id; curMap = Korea.maps[id]; [px, py] = r.spawn;
            msg(r.hello); draw(); saveGame(); fade.style.opacity = 0;
            setTimeout(() => { locked = false; isMoving = false; }, 400);
        });
    }
    $('#korea-go').onclick = () => enter(idOf(names[at]));
    $('#korea-close').onclick = close;
    $('#korea-tales').onclick = () => KoreaStories.open(() => { show(at); $('#korea-tales').focus(); });
    $('#korea-farm').onclick = () => KoreaFarm.open(farmHere(), () => { show(at); $('#korea-farm').focus(); });
    $('nav button').onclick = () => show(at - 1); $('nav button:last-child').onclick = () => show(at + 1);
    view.onclick = e => { if (e.target === view) close(); };
    view.addEventListener('keydown', e => {
        e.stopPropagation();
        if (e.key === 'Escape') close();
        else if (e.key === 'ArrowLeft') show(at - 1);
        else if (e.key === 'ArrowRight') show(at + 1);
    });
    return { open, button };
})();
