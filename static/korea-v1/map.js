/* 과학실에서 여는 한국 지도. 지금은 지역 이름 단추이고, 지피티의 한반도 지도가 오면 그 위에 단추를 놓는다. */
const KoreaMap = (() => {
    const view = document.createElement('div');
    view.id = 'korea-view'; view.hidden = true;
    view.setAttribute('role', 'dialog'); view.setAttribute('aria-modal', 'true'); view.setAttribute('aria-labelledby', 'korea-title');
    view.innerHTML = '<section><h2 id="korea-title">🗺️ 우리 땅 생태 탐험</h2><p></p><div id="korea-list"></div><footer><button type="button">닫기</button></footer></section>';
    document.body.append(view);
    const idOf = name => Object.keys(Korea.regions).find(id => Korea.regions[id].name === name);
    const button = () => { document.getElementById('korea-btn').style.display = mapName === 'lab' && isTutorialDone ? 'block' : 'none'; };
    function open() {
        if (locked || isMoving || mapName !== 'lab' || !isTutorialDone) return;
        locked = true; stopAllMovement(); GameAudio.sfx('open');
        view.querySelector('p').textContent = `가고 싶은 곳을 골라요. 모은 한국 배지 ${TeamBattle.koreaBadgeCount()} / ${Korea.PLAN.length}`;
        document.getElementById('korea-list').replaceChildren(...Korea.PLAN.map(name => {
            const id = idOf(name), b = document.createElement('button'), list = id ? Korea.regions[id].animals : [];
            b.type = 'button'; b.disabled = !id;
            b.append(Object.assign(document.createElement('b'), { textContent: name }), Object.assign(document.createElement('small'), { textContent: id ? `동물 ${list.filter(k => animalDB[k].isCaught).length} / ${list.length}` : '준비 중' }));
            b.onclick = () => enter(id);
            return b;
        }));
        view.hidden = false; view.querySelector('#korea-list button:enabled')?.focus();
    }
    function close() { view.hidden = true; locked = false; }
    function enter(id) {
        if (view.hidden) return;
        const r = Korea.regions[id], fade = document.getElementById('fade-overlay');
        view.hidden = true; isMoving = true; fade.style.opacity = 1; GameAudio.sfx('portal');
        setTimeout(() => {
            mapName = id; curMap = Korea.maps[id]; [px, py] = r.spawn;
            msg(r.hello); draw(); saveGame(); fade.style.opacity = 0;
            setTimeout(() => { locked = false; isMoving = false; }, 400);
        }, 400);
    }
    view.querySelector('footer button').onclick = close;
    view.onclick = e => { if (e.target === view) close(); };
    view.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') close(); });
    return { open, button };
})();
