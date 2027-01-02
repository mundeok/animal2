/* 업적 증서 두 장(탐험 도감 완성, 한반도 생태 수호자). 연출과 증서 그림은 지피티의 award.js가 그리고, 처음 열 때 불러온다.
   업적 판정은 index.html의 badgeDB가 그대로 하고, 받은 날짜는 beastGame_korea의 awards에 남는다. 기록 창에서 다시 볼 수 있다. */
const KoreaAwards = (() => {
    const NAMES = { dex109: '탐험 도감 완성', koreaguard: '한반도 생태 수호자' }, has = id => Object.hasOwn(NAMES, id);
    const view = document.createElement('div');
    view.id = 'award-view'; view.hidden = true;
    view.setAttribute('role', 'dialog'); view.setAttribute('aria-modal', 'true'); view.setAttribute('aria-label', '업적 증서');
    view.innerHTML = `<section><canvas width="1800" height="1272" role="img"></canvas><p aria-live="polite"></p>
        <div><button type="button">건너뛰기</button><button type="button">그림으로 저장</button><button type="button">인쇄</button><button type="button">닫기</button></div></section>`;
    document.body.append(view);
    const [skip, save, print, shut] = view.querySelectorAll('button'), note = view.querySelector('p'), waiting = [];
    let award = null, loading = null, now = '', turn = 0, held = false, timer = 0, last = null;
    const load = () => loading ||= Promise.all([
        new Promise((done, fail) => { const s = document.createElement('script'); s.src = 'static/korea-awards-v1/award.js'; s.onload = done; s.onerror = () => { s.remove(); fail(new Error('award.js')); }; document.head.append(s); }),
        new FontFace('G', "url('static/remaster/font/Galmuri11-Bold.woff2')", { weight: '700' }).load().then(f => document.fonts.add(f), () => {})
    ]).then(() => { award = createKoreaAward(view.querySelector('canvas'), 'static/'); }).catch(e => { loading = null; throw e; });
    function day(id) {
        if (!Korea.awards[id]) { const d = new Date(), two = n => String(n).padStart(2, '0'); Korea.awards[id] = `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; saveGame(); }
        const [y, m, d] = Korea.awards[id].split('-').map(Number); return `${y}년 ${m}월 ${d}일`;
    }
    // 새로 받은 증서는 차례를 기다렸다가, 지도를 걷고 있거나 이야기를 다 읽고 나왔을 때 하나씩 보여 준다.
    function earned(id) { if (!has(id) || waiting.includes(id) || id === now) return; day(id); waiting.push(id); watch(); }
    function watch() {
        clearTimeout(timer); if (!waiting.length) return;
        timer = setTimeout(() => { if (view.hidden && !locked && !isMoving && document.getElementById('map-view').style.display !== 'none' && !document.getElementById('stats-overlay').classList.contains('active')) next(); else watch(); }, 600);
    }
    function next() { if (view.hidden && waiting.length) show(waiting.shift()); }
    function show(id) {
        const t = ++turn; now = id;
        if (view.hidden) { held = locked; last = document.activeElement; locked = true; stopAllMovement(); }
        view.hidden = false; note.textContent = '증서를 준비하고 있어요.'; skip.hidden = save.hidden = print.hidden = true; shut.focus();
        let ended = false;
        load().then(() => t === turn && award.play({ id, name: (playerName || '').trim().slice(0, 12), date: day(id), onEnd() {
            if (t !== turn) return;
            ended = true; skip.hidden = true; save.hidden = print.hidden = false; note.textContent = `${NAMES[id]}! 📊 기록 창에서 언제든 다시 볼 수 있어요.`;
        } })).then(() => { if (t !== turn) return; GameAudio.sfx('caught'); if (!ended) { skip.hidden = false; note.textContent = '축하합니다!'; } })
            .catch(() => { if (t === turn) note.textContent = '증서를 불러오지 못했어요. 인터넷을 확인하고 기록 창에서 다시 열어 봐요.'; });
    }
    function close() { turn++; award?.stop(); now = ''; view.hidden = true; locked = held; last?.focus?.(); if (waiting.length) show(waiting.shift()); }
    skip.onclick = () => award.finish(); shut.onclick = close; print.onclick = () => window.print();
    save.onclick = () => { const a = document.createElement('a'); a.href = award.png(); a.download = NAMES[now] + '.png'; a.click(); };
    view.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') close(); });
    return { has, earned, next, show };
})();
