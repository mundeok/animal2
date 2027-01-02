/* 목장 사진 수첩. 목장 그림과 문제(farms.json)는 지피티의 원본이고, 사진 찍는 방법은 gpt-art의 farm.js를 게임 화면에 맞게 옮겼다.
   기기의 카메라는 쓰지 않는다. 사진은 그림 파일이 아니라 구도(x, y, 확대율 z)만 지금 플레이어의 저장에 남는다. 목장마다 첫 사진 한 장만 붙는다. */
const KoreaFarm = (() => {
    const view = document.createElement('div');
    view.id = 'farm-view'; view.hidden = true;
    view.setAttribute('role', 'dialog'); view.setAttribute('aria-modal', 'true'); view.setAttribute('aria-labelledby', 'farm-title');
    view.innerHTML = `<section><div id="farm-stage"><canvas width="1200" height="800" tabindex="0"></canvas><div id="farm-hud" aria-hidden="true"><b></b><b></b></div><div id="farm-pages"></div></div>
        <div id="farm-side"><h2 id="farm-title" tabindex="-1"></h2><p id="farm-copy" aria-live="polite"></p>
        <div id="farm-zoom"><button type="button" aria-label="축소">−</button><input type="range" min="100" max="175" step="1" aria-label="사진 확대율"><button type="button" aria-label="확대">＋</button><button type="button">처음 구도</button></div>
        <div id="farm-actions"></div><p id="farm-note"></p><button type="button" id="farm-back"></button></div></section>`;
    document.body.append(view);
    const $ = s => view.querySelector(s), canvas = $('canvas'), stage = $('#farm-stage'), zoom = $('#farm-zoom'), slider = $('#farm-zoom input'), ids = Object.keys(Korea.farms);
    const clamp = (v, max) => Math.min(Math.max(0, v), max), pictures = {};
    let farms = null, now = null, pic = null, shot = null, drag = null, mode = '', turn = 0, after = null, kept = true;
    const load = async () => { if (farms) return; const r = await fetch('static/korea-farm-v1/farms.json'); if (!r.ok) throw new Error(r.status); farms = Object.fromEntries((await r.json()).map(f => [f.id, f])); };
    const picture = id => pictures[id] ||= (async () => { const i = new Image(); i.src = farms[id].src; await i.decode(); return i; })().catch(e => { delete pictures[id]; throw e; });
    const paint = (c, i, { x, y, z }) => c.getContext('2d').drawImage(i, x * i.naturalWidth, y * i.naturalHeight, i.naturalWidth / z, i.naturalHeight / z, 0, 0, c.width, c.height);
    const button = ([label, fn, off]) => Object.assign(document.createElement('button'), { type: 'button', textContent: label, onclick: fn, disabled: !!off });
    function panel(title, copy, ...buttons) {
        $('#farm-title').textContent = title; $('#farm-copy').textContent = copy; $('#farm-note').textContent = '';
        $('#farm-actions').replaceChildren(...buttons.map(button));
    }
    function set(next) {
        mode = next; drag = null;
        $('#farm-hud').hidden = zoom.hidden = mode !== 'shoot'; canvas.hidden = mode === 'album'; $('#farm-pages').hidden = mode !== 'album';
        canvas.tabIndex = mode === 'shoot' ? 0 : -1; stage.classList.toggle('still', mode !== 'shoot'); stage.classList.toggle('flash', mode === 'quiz');
        $('#farm-back').textContent = { album: '지도로', quiz: '다시 찍기' }[mode] || '사진 수첩 보기';
    }
    /* ---------- 사진 찍기 ---------- */
    async function visit(id) {
        const t = ++turn; now = farms[id]; pic = null; set('shoot');
        canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height); canvas.setAttribute('aria-label', now.animal + ' 사진 구도');
        $('#farm-hud b').textContent = now.place; panel(now.animal + ' 사진 찍기', '목장으로 가는 중이에요.');
        try { const i = await picture(id); if (t !== turn) return; pic = i; start(); }
        catch (e) { if (t === turn) panel(now.animal + ' 사진 찍기', '그림을 불러오지 못했어요. 인터넷을 확인하고 다시 해 봐요.', ['다시 가기', () => visit(id)]); }
    }
    function start() { set('shoot'); panel(now.animal + ' 사진 찍기', '', ['📷 사진 찍기', snap]); frame(.04, .04, 1.08); }
    function frame(x, y, z) {
        if (!pic || mode !== 'shoot') return;
        const far = 1 - 1 / z, [l, t, r, b] = now.bounds;
        shot = { x: clamp(x, far), y: clamp(y, far), z }; paint(canvas, pic, shot);
        slider.value = Math.round(z * 100); $('#farm-hud b + b').textContent = z.toFixed(2) + '×';
        const whole = shot.x <= l && shot.y <= t && shot.x + 1 / z >= r && shot.y + 1 / z >= b, tip = !whole ? '몸이 잘렸어요. 사진을 끌거나 축소해서 온몸을 담아 보세요.'
            : Korea.photos[now.id] ? '이미 붙인 사진이 있어요. 다시 찍어도 첫 사진이 남아요.' : '풍경을 끌어서 옮겨 보세요. 사진을 찍고 두 문제를 맞히면 수첩에 붙어요.';
        $('#farm-actions button').disabled = !whole;
        if ($('#farm-copy').textContent !== tip) $('#farm-copy').textContent = tip;
    }
    function scale(v) { if (!shot) return; const z = (clamp(v - 100, 75) + 100) / 100, d = (1 / shot.z - 1 / z) / 2; frame(shot.x + d, shot.y + d, z); }
    slider.oninput = () => scale(+slider.value);
    const [minus, plus, first] = zoom.querySelectorAll('button');
    minus.onclick = () => scale(+slider.value - 5); plus.onclick = () => scale(+slider.value + 5); first.onclick = () => frame(.04, .04, 1.08);
    canvas.onpointerdown = e => { if (!pic || mode !== 'shoot' || drag) return; canvas.setPointerCapture(e.pointerId); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, at: shot }; };
    canvas.onpointermove = e => { if (drag?.id === e.pointerId) frame(drag.at.x + (drag.x - e.clientX) / canvas.clientWidth / drag.at.z, drag.at.y + (drag.y - e.clientY) / canvas.clientHeight / drag.at.z, drag.at.z); };
    canvas.onlostpointercapture = () => { drag = null; };
    function snap() { GameAudio.sfx('select'); set('quiz'); ask(0); }
    /* ---------- 관찰 문제 두 개 ---------- */
    function ask(n) {
        const q = now.questions[n];
        panel(`${now.animal} 관찰 ${n + 1} / 2`, q.text, ...q.choices.map((c, i) => [c, e => {
            if (i !== q.answer) { GameAudio.sfx('wrong'); e.currentTarget.disabled = true; $('#farm-copy').textContent = `${q.text}\n\n💡 ${q.hint}`; return; }
            GameAudio.sfx('correct');
            panel(`${now.animal} 관찰 ${n + 1} / 2`, q.explain, n === 0 ? ['다음 문제', () => ask(1)] : [Korea.photos[now.id] ? '수첩 보기' : '수첩에 붙이기', stick]);
        }]));
    }
    function stick() {
        const id = now.id, fresh = Korea.keepPhoto(id, shot);
        if (fresh) {
            saveGame();
            try { kept = !!JSON.parse(localStorage.getItem('beastGame_korea'))?.photos?.[id]; } catch (e) { kept = false; }
            GameAudio.sfx('caught');
        }
        album(fresh ? id : '');
    }
    /* ---------- 수첩 ---------- */
    function album(fresh) {
        const t = ++turn, count = ids.filter(id => Korea.photos[id]).length;
        set('album');
        $('#farm-pages').replaceChildren(...ids.map(id => {
            const f = farms[id], card = document.createElement('article'), at = Korea.photos[id];
            card.innerHTML = `<div class="empty">${at ? '인화 중…' : '아직 빈자리'}</div><b>${f.animal}</b><small>${f.place}</small>`;
            if (!at) { card.append(button([`${f.region} 목장 가기`, () => visit(id)])); return card; }
            if (id === fresh) card.className = 'fresh';
            picture(id).then(i => {
                if (t !== turn) return;
                const c = Object.assign(document.createElement('canvas'), { width: 1200, height: 800 });
                c.setAttribute('role', 'img'); c.setAttribute('aria-label', f.animal + ' 목장 사진'); paint(c, i, at);
                card.firstChild.replaceWith(c); card.append(button(['그림으로 저장', () => download(c, `${f.region}-${f.animal}.png`)]));
            }).catch(() => { if (t === turn) card.firstChild.textContent = '사진을 불러오지 못했어요'; });
            return card;
        }));
        panel('목장 사진 수첩', fresh ? `${farms[fresh].animal} 사진을 붙였어요!` : count === ids.length ? '두 목장의 사진을 모두 모았어요.' : '울릉도와 제주도 목장에서 사진을 찍어 빈자리를 채워 봐요.');
        $('#farm-note').textContent = kept ? '목장 사진은 도감 109종과 따로 모아요.' : '이 기기에 저장할 수 없어서, 게임을 끄면 사진이 사라져요.';
        $('#farm-back').focus({ preventScroll: true });
    }
    const download = (c, name) => c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); });
    async function open(id, done) {
        const t = ++turn; after = done; view.hidden = false; GameAudio.sfx('open');
        set('album'); $('#farm-pages').replaceChildren(); panel('목장 사진 수첩', '수첩을 펼치는 중이에요.'); $('#farm-back').focus();
        try { await load(); if (t === turn && !view.hidden) id ? visit(id) : album(); }
        catch (e) { if (t === turn) panel('목장 사진 수첩', '수첩을 불러오지 못했어요. 인터넷을 확인하고 다시 해 봐요.', ['다시 열기', () => open(id, done)]); }
    }
    function back() { if (mode === 'quiz') return start(); if (mode === 'shoot') return album(); turn++; view.hidden = true; after?.(); }
    $('#farm-back').onclick = back;
    view.addEventListener('keydown', e => {
        e.stopPropagation();
        const go = e.target === canvas && mode === 'shoot' && { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (go && shot) { e.preventDefault(); frame(shot.x + go[0] * .02, shot.y + go[1] * .02, shot.z); } else if (e.key === 'Escape') back();
    });
    return { open };
})();
