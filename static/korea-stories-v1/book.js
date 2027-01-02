/* 한국 지도에서 여는 특별 이야기 5편. 글(stories.json)과 등장 연출(scene.js), 그림은 지피티의 원본 그대로이고 처음 열 때 불러온다.
   여는 조건과 본 기록은 korea.js의 stories, told에 있다. 이야기를 끝까지 보아야 기록되고, 다시 보아도 보상은 늘지 않는다. */
const KoreaStories = (() => {
    const view = document.createElement('div');
    view.id = 'story-view'; view.hidden = true;
    view.setAttribute('role', 'dialog'); view.setAttribute('aria-modal', 'true'); view.setAttribute('aria-labelledby', 'story-title');
    view.innerHTML = `<section><div id="story-stage"><canvas width="768" height="512" role="img"></canvas><div id="story-list"></div><span id="story-label"></span><button type="button" id="story-skip">건너뛰기</button></div>
        <div id="story-side"><h2 id="story-title"></h2><p id="story-copy" aria-live="polite"></p><div id="story-actions"></div><button type="button" id="story-back"></button></div></section>`;
    document.body.append(view);
    const $ = s => view.querySelector(s), ids = Object.keys(Korea.stories);
    let tales = null, loading = null, player = null, now = null, after = null;
    function load() {
        return loading ||= Promise.all([
            fetch('static/korea-stories-v1/stories.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }),
            new Promise((done, fail) => { if (window.storyScene) return done(); const s = document.createElement('script'); s.src = 'static/korea-stories-v1/scene.js'; s.onload = done; s.onerror = () => { s.remove(); fail(new Error('scene.js')); }; document.head.append(s); })
        ]).then(([list]) => { tales = Object.fromEntries(list.map(s => [s.id, s])); player = storyScene($('canvas')); }).catch(e => { loading = null; throw e; });
    }
    function panel(title, copy, ...buttons) {
        $('#story-title').textContent = title; $('#story-copy').textContent = copy;
        $('#story-actions').replaceChildren(...buttons.map(([label, fn]) => Object.assign(document.createElement('button'), { type: 'button', textContent: label, onclick: fn })));
    }
    const rule = s => s.win ? `${s.place} 대장을 이기면 열려요` : `한국 배지 ${s.badges}개를 모으면 열려요 (지금 ${TeamBattle.koreaBadgeCount()}개)`;
    function list() {
        now = null; player?.stop();
        const open = Korea.openStories(TeamBattle.badges()), seen = ids.filter(id => Korea.told.has(id));
        $('canvas').hidden = $('#story-label').hidden = $('#story-skip').hidden = true; $('#story-list').hidden = false;
        $('#story-list').replaceChildren(...ids.map(id => {
            // 본 이야기는 배지 기록이 없어져도 다시 볼 수 있다. 잠긴 이야기는 장소와 조건만 보인다.
            const s = Korea.stories[id], done = Korea.told.has(id), ready = done || open.includes(id), b = document.createElement('button');
            b.type = 'button'; b.disabled = !ready; b.className = done ? 'done' : ready ? 'new' : '';
            b.innerHTML = `<b>${done ? '✔' : ready ? '📖' : '🔒'} ${ready ? tales[id].title : s.place}</b><small>${done ? tales[id].reward : ready ? '지금 만나러 가요' : rule(s)}</small>`;
            b.onclick = () => play(id);
            return b;
        }));
        panel('우리 땅 특별 이야기', seen.length === ids.length ? '이야기 5편을 모두 만났어요. 언제든 다시 볼 수 있어요.' : '우리 땅에 돌아온 동물과 사라진 동물의 이야기예요. 대장을 이기고 한국 배지를 모으면 하나씩 열려요.');
        $('#story-back').textContent = '지도로';
        KoreaAwards.next();     // 이야기를 다 읽고 나온 뒤에 증서를 보여 준다
    }
    function play(id) {
        const s = tales[id]; now = id; GameAudio.sfx('open');
        $('canvas').hidden = $('#story-label').hidden = $('#story-skip').hidden = false; $('#story-list').hidden = true;
        $('#story-label').textContent = `${s.place} · ${s.memory ? '기억의 동물' : '우리 곁으로'}`;
        $('#story-back').textContent = '이야기 목록';
        panel(s.title, s.intro);
        player.play(s, () => {
            if (now !== id) return;
            $('#story-skip').hidden = true;
            panel(s.title, (id === 'sealion' ? '오래전 이곳에 살던 모습을 만나 봐요. ' : '') + s.body, ['생각해 보기', () => ask(id)]);
        }, () => {
            if (now !== id) return;
            $('#story-skip').hidden = true;
            panel(s.title, '그림을 불러오지 못했어요. 인터넷을 확인하고 다시 해 봐요.', ['다시 보기', () => play(id)]);
        });
    }
    function ask(id) {
        const s = tales[id];
        panel('생각해 봐요', s.question, ...s.choices.map((c, n) => [c, e => {
            if (now !== id) return;
            if (n !== s.answer) { GameAudio.sfx('wrong'); e.currentTarget.disabled = true; $('#story-copy').textContent = `${s.question} 다시 생각해 봐요.`; return; }
            finish(id);
        }]));
    }
    function finish(id) {
        const s = tales[id], gift = Korea.stories[id].gift, fresh = !Korea.told.has(id);
        if (fresh) {
            Korea.told.add(id);
            if (gift) animalDB[gift].isCaught = true;
            saveGame(); checkBadges();
        }
        GameAudio.sfx(fresh ? 'caught' : 'correct');
        const got = !fresh ? '이미 받은 기록이에요.'
            : gift ? `🎁 ${s.reward}! ${gift}도 도감에 들어왔고, 팀 대결에 함께 나갈 수 있어요.${s.memory ? ' 기억의 동물은 한 팀에 한 마리만 들어가요.' : ''}${id === 'tiger' ? ' ★ 한반도 생태 수호자가 되었어요!' : ''}`
            : `🎁 ${s.reward}!${animalDB[s.animal].isCaught ? '' : ' 도감과 팀에는 탐험에서 직접 만나 잡아야 들어와요.'}`;
        panel(s.place, `${s.lesson}\n\n${got}`);
        $('#story-back').focus();
    }
    function open(done) {
        after = done; view.hidden = false; $('#story-list').replaceChildren(); $('#story-back').textContent = '지도로';
        $('canvas').hidden = $('#story-label').hidden = $('#story-skip').hidden = true;
        panel('우리 땅 특별 이야기', '이야기를 펼치는 중이에요.'); GameAudio.sfx('open'); $('#story-back').focus();
        load().then(() => { if (!view.hidden && !now) list(); }).catch(() => { if (!view.hidden) panel('우리 땅 특별 이야기', '이야기를 불러오지 못했어요. 인터넷을 확인하고 다시 해 봐요.', ['다시 열기', () => open(done)]); });
    }
    function back() {
        if (now) return list();
        player?.stop(); view.hidden = true; after?.();
    }
    $('#story-skip').onclick = () => player.finish();
    $('#story-back').onclick = back;
    view.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') back(); });
    return { open };
})();
