/* 3대3 팀 배틀: 팀 고르기, 배틀 화면, 지도 위 라이벌과 서식지 대장, 친구 대결장.
   규칙은 team-rules.js, 동물 자료는 team-data.js에 있다. 포획, 도감, 기존 저장(beastGame_*)은 건드리지 않는다. */
const TeamBattle = (() => {
    const { HABITATS, KINDS, RING, ANIMALS, CHEERS, LEADERS, GUARDIAN, CHAMPION } = TeamData, R = TeamRules;
    // 한국 지역 대장. 세계 배지 9개와 챔피언전(AREAS, LEADERS)에는 넣지 않고 따로 센다.
    const BOSS = { ...LEADERS, ...Korea.leaders }, portrait = area => BOSS[area].art || GUARDIAN.animal(area);
    const KEY = 'teamBattle_v1';
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const RIVALS = {
        minsu: { name: '민수', sprite: 'static/remaster/rival-a.png', style: { swap: .25, big: .85 },
            hello: '기다렸어! 네가 모은 동물들, 얼마나 센지 보자!', win: '으악, 졌다! 다음엔 더 센 팀으로 올게!', lose: '좋았어! 내 팀 멋지지? 언제든 다시 덤벼!' },
        sujin: { name: '수진', sprite: 'static/remaster/rival-b.png', style: { swap: .6, big: .6 },
            hello: '서식지 상성은 공부해 왔어? 실력을 보여 줘.', win: '제법인데? 동물을 정말 잘 아는구나.', lose: '상성을 잘 살펴봐. 다시 하면 달라질 거야.' }
    };
    // 지도마다 기다리는 라이벌과 자리. 둘레 여덟 칸이 비어 있어 길을 막지 않는 자리만 쓴다 (tools/check-team-battle.cjs).
    const SPOTS = {
        garden: ['minsu', 10, 3], underground: ['sujin', 10, 8], pond: ['sujin', 10, 2], desert: ['minsu', 12, 4], polar: ['sujin', 10, 8],
        sea: ['minsu', 11, 5], deepsea: ['sujin', 9, 5], jungle: ['minsu', 8, 6], forest: ['sujin', 8, 6]
    };
    const FACES_RIGHT = new Set(['카멜레온', '흰수염고래', '낙타', '고릴라', '황쏘가리', '일각고래', '앵무새', '돌고래', '설표범', '수마트라 호랑이', '장수하늘소', '맹꽁이']);
    const FLOATS = new Set(['배추흰나비', '벌', '잠자리', '앵무새', '해파리']);

    /* ---------- 화면 뼈대 ---------- */
    const view = document.createElement('div');
    view.id = 'team-view';
    view.innerHTML = `
        <section id="tb-arena">
            <header><div><h2>⚔️ 대결장</h2><p>친구가 등록한 팀에 도전해요. 친구 팀은 컴퓨터가 움직여요.</p></div><button type="button" class="tb-ring-open">🧭 상성표</button></header>
            <form id="tb-room"></form>
            <div id="tb-mine"></div>
            <div id="tb-friends"></div>
            <footer><button type="button" id="tb-leave">탐험으로 돌아가기</button><button type="button" id="tb-reload">🔄 새로고침</button></footer>
        </section>
        <section id="tb-live">
            <header><div><h2>⚡ 실시간 대결</h2><p>친구와 동시에 기술을 골라 바로 겨뤄요. 퀴즈는 나오지 않아요.</p></div><button type="button" class="tb-ring-open">🧭 상성표</button></header>
            <div id="tb-live-body"></div>
            <footer><button type="button" id="tb-live-back">대결장으로</button></footer>
        </section>
        <section id="tb-leaders">
            <header><div><h2>🎖️ 서식지 대장전</h2><p>지역마다 기다리는 대장을 이기고 배지를 모아요.</p></div><button type="button" class="tb-ring-open">🧭 상성표</button></header>
            <div id="tb-champ"></div>
            <div id="tb-badges"></div>
            <div id="tb-leader-info" aria-live="polite"></div>
            <footer><button type="button" id="tb-leaders-leave">탐험으로 돌아가기</button></footer>
        </section>
        <section id="tb-pick">
            <header><div><h2 id="tb-pick-title"></h2><p id="tb-pick-sub"></p></div><button type="button" class="tb-ring-open">🧭 상성표</button></header>
            <div id="tb-foe-preview"></div>
            <div id="tb-slots"></div>
            <div id="tb-info"></div>
            <div id="tb-tabs"></div>
            <div id="tb-list"></div>
            <footer><button type="button" id="tb-cancel"></button><button type="button" id="tb-go"></button></footer>
        </section>
        <section id="tb-fight">
            <div id="tb-top"><div class="tb-side" data-side="0"></div><div id="tb-turn"></div><div class="tb-side" data-side="1"></div></div>
            <div id="tb-stage">
                <div class="tb-spot" data-side="0"><i class="tb-shadow"></i><div class="tb-body"><img alt=""></div></div>
                <div class="tb-spot" data-side="1"><i class="tb-shadow"></i><div class="tb-body"><img alt=""></div></div>
                <img id="tb-rival" alt="">
                <div id="tb-call"></div>
            </div>
            <div id="tb-show" class="arena-preview" data-arena="leader" hidden></div>
            <div id="tb-panel"><div id="tb-say" aria-live="polite"></div><div id="tb-choices"></div></div>
        </section>
        <div id="tb-ring" hidden></div>
        <div id="tb-result" hidden></div>`;
    document.body.appendChild(view);
    const $ = s => view.querySelector(s), $$ = s => [...view.querySelectorAll(s)];
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
    const sfx = name => GameAudio.sfx(name);
    const img = name => `static/${fullFileMap[name]}`, thumb = name => `static/remaster/thumbs/${fullFileMap[name]}`;
    const josa = (word, a, b) => { const c = word.charCodeAt(word.length - 1) - 44032; return word + (c >= 0 && c % 28 ? a : b); };
    const tag = h => `<span class="tb-tag" data-h="${h}">${HABITATS[h].icon} ${HABITATS[h].name}</span>`;

    /* ---------- 기록: 마지막 팀과 라이벌전 승리 ---------- */
    function record() {
        let r; try { r = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
        return { team: Array.isArray(r?.team) ? r.team : [], wins: r?.wins || 0, regions: r?.regions || {},
            room: r?.room || '', mine: r?.mine || null, beaten: r?.beaten || {}, liveWins: r?.liveWins || 0,
            badges: r?.badges || {}, champion: r?.champion || 0 };   // badges: 이긴 지역 대장, champion: 챔피언전 승리 횟수, room: 반 코드, mine: 대결장에 등록한 내 팀, beaten: 이긴 친구와 그때 친구의 팀
    }
    const keep = r => { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch (e) {} };
    const caught = () => Object.keys(animalDB).filter(k => animalDB[k].isCaught && ANIMALS[k]);
    // 친구와 겨룰 때는 아직 세계 동물만 쓴다. 한국 동물을 모르는 예전 판의 친구에게는 그 팀이 보이지 않기 때문이다.
    // 한 팀에 기억의 동물(강치, 한국호랑이)은 한 마리만 들어간다. 그래서 내보낼 수 있는 수를 따로 센다.
    const memory = k => Korea.isMemory(k), teamMax = roster => Math.min(3, roster.filter(k => !memory(k)).length + (roster.some(memory) ? 1 : 0));
    const shared = () => caught().filter(k => Korea.isWorld(animalDB[k]));

    /* ---------- 라이벌 팀: 두 마리는 그 지역에서, 한 마리는 다른 곳에서 ---------- */
    function rivalTeam(area, size, strong) {
        const mix = a => [...a].sort(() => Math.random() - .5), label = MAP_LABELS[area];
        const region = Korea.regions[area], local = k => region ? region.animals.includes(k) : animalDB[k].habitat === label;
        // 한국 동물은 그 동물이 사는 한국 지역에서만 라이벌 팀에 나온다.
        const pool = mix(Object.keys(ANIMALS).filter(k => (strong || !animalDB[k].isBoss) && (Korea.isWorld(animalDB[k]) || region && local(k))));
        const home = pool.filter(local).slice(0, 2);
        const away = pool.filter(k => !local(k) && !home.some(h => ANIMALS[h][0] === ANIMALS[k][0]));
        return mix([...home, ...away.slice(0, 3 - home.length)]).slice(0, size);
    }

    /* ---------- 팀 고르기 ---------- */
    let job = null, picked = [], tab = 'all', shown = null;
    // 기술 연출은 첫 화면을 늦추지 않게 팀을 고를 때 불러온다. 못 불러오면 예전 불꽃(effect)으로 보여 준다.
    const loadSkills = () => ['fx', 'play'].forEach(f => {
        if (document.querySelector(`script[src="static/skills-v1/${f}.js"]`)) return;
        const s = el('script'); s.src = `static/skills-v1/${f}.js`; s.onerror = () => s.remove(); document.head.append(s);
    });
    function openPick(next) {
        loadSkills();
        job = next;
        const saved = job.demo ? job.roster.slice(0, 3) : record().team.filter(k => job.roster.includes(k));
        picked = [];
        for (const k of [...saved, ...job.roster]) if (picked.length < job.size && !picked.includes(k) && !(memory(k) && picked.some(memory))) picked.push(k);
        tab = 'all'; shown = picked[0] || null;
        $('#tb-pick-title').textContent = job.rival ? title(job) : job.mode ? '실시간 대결에 나갈 팀' : job.register ? '대결장에 등록할 팀' : '내 동물 팀';
        $('#tb-pick-sub').textContent = job.rival
            ? `“${job.rival.hello}”` + (job.size < 3 ? ` (동물을 3마리 잡으면 3대3으로 겨뤄요)` : '')
            : job.mode ? '친구에게는 대결이 시작될 때 보여요.' : job.register ? '친구들이 도전할 3마리를 골라요. 언제든 바꿀 수 있어요.' : '라이벌과 겨룰 동물 3마리를 골라 두세요.';
        $('#tb-foe-preview').innerHTML = job.foes ? `<b>${job.rival.name}의 팀</b>` + job.foes.map(k => `<span><img src="${thumb(k)}" alt="">${k}${tag(ANIMALS[k][0])}</span>`).join('') : '';
        $('#tb-foe-preview').hidden = !job.foes;
        $('#tb-cancel').textContent = job.arena ? '대결장으로' : job.rival ? (job.ambush ? '도망치기' : '나중에') : '닫기';
        show('pick'); drawPick();
    }
    function drawPick() {
        const slots = $('#tb-slots'), list = $('#tb-list'), tabs = $('#tb-tabs');
        slots.replaceChildren(...Array.from({ length: job.size }, (_, i) => {
            const k = picked[i], b = el('button', 'tb-slot' + (k ? '' : ' empty')); b.type = 'button';
            b.innerHTML = k ? `<img src="${thumb(k)}" alt=""><b>${k}</b>${tag(ANIMALS[k][0])}` : '<b>비어 있어요</b>';
            b.onclick = () => { if (k) { picked.splice(i, 1); shown = k; drawPick(); } };
            return b;
        }));
        tabs.replaceChildren(...['all', ...RING].map(h => {
            const n = job.roster.filter(k => h === 'all' || ANIMALS[k][0] === h).length;
            const b = el('button', h === tab ? 'on' : '', h === 'all' ? `전체 ${n}` : `${HABITATS[h].icon} ${HABITATS[h].name} ${n}`);
            b.type = 'button'; b.onclick = () => { tab = h; drawPick(); };
            return b;
        }));
        const top = list.scrollTop;
        list.replaceChildren(...job.roster.filter(k => tab === 'all' || ANIMALS[k][0] === tab).map(k => {
            const b = el('button', 'tb-card' + (picked.includes(k) ? ' on' : '')); b.type = 'button'; b.dataset.name = k;
            b.innerHTML = `<img src="${thumb(k)}" alt="" loading="lazy"><b>${k}</b>${tag(ANIMALS[k][0])}`;
            b.onclick = () => {
                shown = k;
                if (picked.includes(k)) picked = picked.filter(x => x !== k);
                else if (memory(k) && picked.some(memory)) picked[picked.findIndex(memory)] = k;      // 기억의 동물끼리는 자리를 바꾼다
                else if (picked.length < job.size) picked.push(k);
                else picked[job.size - 1] = k;      // 자리가 차 있으면 마지막 자리를 바꾼다
                drawPick();
            };
            return b;
        }));
        list.scrollTop = top;
        const info = $('#tb-info');
        if (shown) {
            const [h, hp, power, speed, small, big] = ANIMALS[shown], bar = (n, v) => `<span>${n}<i><u style="width:${Math.round(v * 100)}%"></u></i></span>`;
            info.innerHTML = (memory(shown) ? '<p><b>💎 기억의 동물</b> <em>한 팀에 한 마리만 들어가요</em></p>' : '') + `<div class="tb-stats"><b>${shown}</b>${tag(h)}${bar('체력', (hp - 70) / 70)}${bar('힘', (power - .85) / .3)}${bar('빠르기', speed / 10)}</div>`
                + [small, big].map(([label, kind, why], i) => `<p><b>${i ? '★ ' : ''}${label}</b> <em>${KINDS[kind].name}: ${KINDS[kind].note}</em><br><small>${why}.</small></p>`).join('');
        } else info.innerHTML = '<p>동물을 누르면 기술을 볼 수 있어요.</p>';
        const go = $('#tb-go');
        go.disabled = picked.length < job.size;
        go.textContent = picked.length < job.size ? `${job.size - picked.length}마리 더 골라요` : job.rival ? '⚔️ 승부 시작!' : job.mode ? { host: '이 팀으로 방 만들기', join: '이 팀으로 들어가기', random: '이 팀으로 친구 찾기', solo: '⚡ 연습 시작!' }[job.mode] : job.register ? '이 팀 등록하기' : '이 팀으로 정하기';
    }
    $('#tb-cancel').onclick = () => { const j = job; if (j?.ambush) sfx('flee'); close(); };
    $('#tb-go').onclick = () => {
        if (picked.length < job.size) return;
        if (job.register) return register(picked.slice());
        if (!job.demo) { const r = record(); r.team = picked.slice(); keep(r); }
        if (job.mode) return enterLive(job, picked.slice());
        if (!job.rival) return close();
        fight(picked.slice());
    };

    /* ---------- 상성표 ---------- */
    function openRing() {
        const box = $('#tb-ring'), pos = RING.map((h, i) => { const a = -Math.PI / 2 + i / 5 * Math.PI * 2; return [50 + Math.cos(a) * 37, 50 + Math.sin(a) * 37]; });
        const arrows = pos.map((p, i) => { const q = pos[(i + 1) % 5], at = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; return `<line x1="${at(.31)[0]}" y1="${at(.31)[1]}" x2="${at(.66)[0]}" y2="${at(.66)[1]}" marker-end="url(#tb-arrow)"/>`; }).join('');
        box.innerHTML = `<div><h3>서식지 상성</h3><div class="tb-wheel"><svg viewBox="0 0 100 100" aria-hidden="true"><defs><marker id="tb-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs>${arrows}</svg>`
            + RING.map((h, i) => `<span class="tb-tag" data-h="${h}" style="left:${pos[i][0]}%;top:${pos[i][1]}%">${HABITATS[h].icon} ${HABITATS[h].name}</span>`).join('') + '</div>'
            + `<ul>${RING.map((h, i) => `<li>${tag(h)} ▶ ${tag(RING[(i + 1) % 5])}<small>${HABITATS[h].why}</small></li>`).join('')}</ul>`
            + '<p>화살표 쪽으로 공격하면 피해가 1.5배, 거꾸로 공격하면 0.7배예요.</p><button type="button">닫기</button></div>';
        box.hidden = false;
        box.onclick = e => { if (e.target === box || e.target.closest('button')) box.hidden = true; };
    }
    $$('.tb-ring-open').forEach(b => { b.onclick = openRing; });

    /* ---------- 배틀 진행 ---------- */
    let sides, names, skip = null, run = 0, deck, quiz = null, turnNo;
    let live = null, stars = null, dice = Math.random;     // 실시간 대결에서만: 연결, 양쪽의 남은 큰 기술 횟수, 친구와 같은 순서로 나오는 난수
    // 화면을 누르면 다음 장면으로 바로 넘어간다
    const wait = ms => new Promise(done => { const t = setTimeout(end, ms); function end() { clearTimeout(t); skip = null; done(); } skip = end; });
    $('#tb-fight').addEventListener('click', e => { if (skip && !e.target.closest('button')) skip(); });
    const say = html => { $('#tb-say').innerHTML = html; };
    const spot = i => $(`.tb-spot[data-side="${i}"]`);

    // 그림마다 여백이 달라서, 실제로 그려진 부분을 재어 발끝을 땅에 맞춘다.
    const boxes = {};
    function measure(src) {
        return boxes[src] ||= new Promise(done => {
            const m = new Image();
            m.onerror = () => done(null);
            m.onload = () => {
                try {
                    const s = 96 / Math.max(m.naturalWidth, m.naturalHeight), c = document.createElement('canvas');
                    const w = c.width = Math.max(1, Math.round(m.naturalWidth * s)), h = c.height = Math.max(1, Math.round(m.naturalHeight * s)), g = c.getContext('2d');
                    g.drawImage(m, 0, 0, w, h);
                    const d = g.getImageData(0, 0, w, h).data; let l = w, r = 0, t = h, b = 0;
                    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 60) { l = Math.min(l, x); r = Math.max(r, x + 1); t = Math.min(t, y); b = Math.max(b, y + 1); }
                    done(r > l ? { l, t, w: r - l, h: b - t, fw: w, fh: h } : null);
                } catch (e) { done(null); }
            };
            m.src = src;
        });
    }
    const isBoss = i => i === 1 && !!job?.leader && sides[1].at === 2;
    function crownMark() {
        const c = el('b', 'tb-crown'); c.setAttribute('aria-hidden', 'true');
        c.style.backgroundImage = `url('${GUARDIAN.crown}')`;
        return c;
    }
    /* 대장이 화면 가득 나오는 장면. come 등장, gift 배지를 건넴, again 다시 이김, lose 짐. 누르면 바로 넘어간다. */
    async function leaderShow(area, mode) {
        const l = BOSS[area], src = portrait(area), box = $('#tb-show'), id = run, gift = mode === 'gift';
        const b = await measure(src) || { l: 0, t: 0, w: 1, h: 1, fw: 1, fh: 1 }, [cx, cy, size] = l.crown;
        if (id !== run) return;
        box.dataset.area = l.arena || area; box.className = 'arena-preview ' + mode;
        box.innerHTML = `<div class="tb-hero" style="--ar:${b.w / b.h}"><img src="${src}" alt="${ace(area)}" style="width:${b.fw / b.w * 100}%;left:${-b.l / b.w * 100}%;top:${-b.t / b.h * 100}%"></div>${gift ? medal(area, true) : ''}
            <div class="tb-title"><small>${gift ? l.badge : MAP_LABELS[area] + '의 대장'}</small><strong>${ace(area)}</strong></div>
            <p>“${mode === 'come' ? l.hello : mode === 'lose' ? l.lose : mode === 'again' ? '또 겨뤄 줘서 고마워! 역시 강하구나.' : l.win}”${gift ? `<br><b>“${l.protect}”</b>` : ''}</p><em>누르면 넘어가요 ▶</em>`;
        const c = crownMark(); c.style.cssText += `;left:${cx * 100}%;bottom:${(1 - cy) * 100}%;width:${size * 100}%`; box.firstChild.append(c);
        box.hidden = false;
        if (mode === 'come') setTimeout(() => { if (id === run && !box.hidden) sfx('encounter'); }, 850); else sfx(mode === 'lose' ? 'wrong' : 'caught');
        await wait(gift ? 9000 : 3600);
        box.hidden = true;
    }
    async function enter(i) {
        const f = R.active(sides[i]), s = spot(i), body = s.querySelector('.tb-body'), pic = body.querySelector('img');
        s.classList.remove('in', 'down'); s.style.visibility = 'hidden';
        const boss = isBoss(i), src = boss ? portrait(job.leader) : img(f.name);
        const b = await measure(src) || { l: 0, t: 0, w: 1, h: 1, fw: 1, fh: 1 }, k = 100 / Math.max(b.w, b.h * 1.06);
        // 대장은 부하보다 크게 나온다. 키가 큰 그림은 무대 위로 넘치지 않게 덜 키운다.
        s.classList.toggle('boss', boss); s.classList.toggle('tall', boss && b.h / b.w >= .8); s.style.setProperty('--big', boss ? (b.h / b.w < .8 ? 1.4 : 1.18) : 1);
        body.querySelector('.tb-crown')?.remove();
        if (boss) {
            const c = crownMark(), [cx, cy, size] = BOSS[job.leader].crown; body.append(c);
            c.style.cssText += `;left:${50 + (cx - .5) * b.w * k}%;bottom:${(1 - cy) * b.h * k}%;width:${size * b.w * k}%`;
        }
        pic.src = src; pic.alt = f.name;
        pic.style.cssText = `width:${b.fw * k}%;left:${50 - (b.l + b.w / 2) * k}%;bottom:${-(b.fh - b.t - b.h) * k}%`;
        s.dataset.h = f.habitat; s.classList.toggle('float', FLOATS.has(f.name));
        s.classList.toggle('flip', !boss && FACES_RIGHT.has(f.name) === (i === 1));     // 대장 그림은 이미 왼쪽을 본다
        s.style.visibility = ''; void s.offsetWidth; s.classList.add('in');
    }
    function drawTop() {
        $$('.tb-side').forEach((box, i) => {
            const f = R.active(sides[i]), pct = f.hp / f.max * 100;
            box.innerHTML = `<div class="tb-name"><small>${names[i]}</small><b>${isBoss(i) ? '👑 ' : ''}${f.name}</b>${tag(f.habitat)}</div>
                <div class="tb-hp" data-low="${pct <= 25 ? 2 : pct <= 55 ? 1 : 0}"><u style="width:${box.dataset.pct || pct}%"></u><span>${f.hp} / ${f.max}</span></div>
                <div class="tb-row"><div class="tb-chips">${sides[i].team.map((m, n) => `<span class="${n === sides[i].at ? 'on' : ''}${m.hp <= 0 ? ' out' : ''}"><img src="${thumb(m.name)}" alt="${m.name}"><u style="width:${m.hp / m.max * 100}%"></u></span>`).join('')}</div>
                ${stars ? `<div class="tb-stars" title="남은 큰 기술">${'★'.repeat(stars[i])}<i>${'★'.repeat(TeamLive.BIG_LIMIT - stars[i])}</i></div>` : ''}<div class="tb-energy" title="기운"${stars ? ' hidden' : ''}>${Array.from({ length: R.MAX_ENERGY }, (_, n) => `<i class="${n < f.energy ? 'on' : ''}"></i>`).join('')}</div>
                <div class="tb-state">${f.guard ? '🛡️' : ''}${f.daze ? '💫' : ''}</div></div>`;
            const u = box.querySelector('.tb-hp u'); void u.offsetWidth; u.style.width = pct + '%'; box.dataset.pct = pct;
        });
        $('#tb-turn').textContent = turnNo ? `${turnNo}턴` : 'VS';
    }
    function float(i, text, cls) { const d = el('div', 'tb-pop ' + cls, text); spot(i).appendChild(d); setTimeout(() => d.remove(), 1100); }
    function effect(i, kind) {
        const box = el('div', 'tb-fx ' + kind);
        for (let n = 0; n < (calm ? 0 : 10); n++) { const s = el('i'), a = n / 10 * Math.PI * 2; s.style.cssText = `--dx:${Math.cos(a) * 90}%;--dy:${Math.sin(a) * 90}%;animation-delay:${n % 3 * 40}ms`; box.appendChild(s); }
        spot(i).appendChild(box); setTimeout(() => box.remove(), 900);
    }
    const pulse = (node, cls, ms) => { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); setTimeout(() => node.classList.remove(cls), ms); };

    function choices(items) {
        const box = $('#tb-choices');
        box.className = items.length > 3 ? 'four' : '';
        return new Promise(done => box.replaceChildren(...items.map((it, n) => {
            const b = el('button', it.cls || ''); b.type = 'button'; b.disabled = !!it.off; b.innerHTML = it.html;
            b.onclick = () => { if (it.keep) return it.keep(); box.replaceChildren(); done(it.value); };
            return b;
        })));
    }
    const edgeNote = e => e > 1 ? '<em class="good">▲ 유리</em>' : e < 1 ? '<em class="bad">▼ 불리</em>' : '';
    async function command() {
        const me = R.active(sides[0]), foe = R.active(sides[1]), edge = R.matchup(me.habitat, foe.habitat);
        const bench = sides[0].team.some((f, i) => i !== sides[0].at && f.hp > 0);
        for (;;) {
            say(`<b>${josa(me.name, '은', '는')}</b> 무엇을 할까요?` + (me.daze ? '<br><small>💫 방해를 받아 이번 기술이 약해져요.</small>' : `<br><small>${stars ? `★ 큰 기술은 한 판에 ${TeamLive.BIG_LIMIT}번만 쓸 수 있어요.` : '작은 기술로 기운을 모아 ★ 큰 기술을 쓰세요.'}</small>`));
            const skills = me.skills.map((s, i) => ({ value: { skill: i }, cls: s.big ? 'big' : 'small', off: stars ? s.big && !stars[0] : !R.canUse(me, i),
                html: `<b>${s.big ? '★ ' : ''}${s.label}</b><small>${KINDS[s.kind].name} ${edgeNote(edge)}<span>${stars ? (s.big ? `${stars[0]}번 남음` : '') : s.big ? (R.canUse(me, i) ? '문제 맞히면 결정타!' : '기운 ●● 필요') : '기운 +1'}</span></small>` }));
            const act = await choices([...skills,
                { value: 'swap', cls: 'swap', off: !bench, html: '<b>교체하기</b><small>이번 턴을 써요</small>' },
                { keep: openRing, cls: 'ring', html: '<b>상성표</b><small>누가 유리할까?</small>' }]);
            if (act !== 'swap') return act;
            const to = await chooseBench(true);
            if (to !== null) return { swap: to };
        }
    }
    function chooseBench(canCancel) {
        const foe = R.active(sides[1]);
        say(canCancel ? '누구와 바꿀까요?' : '다음은 누가 나갈까요?');
        const list = sides[0].team.map((f, i) => ({ f, i })).filter(({ f, i }) => i !== sides[0].at && f.hp > 0).map(({ f, i }) => ({ value: i, cls: 'mate',
            html: `<img src="${thumb(f.name)}" alt=""><span><b>${f.name}</b><small>${HABITATS[f.habitat].icon} ${HABITATS[f.habitat].name} · 체력 ${f.hp} ${edgeNote(R.matchup(f.habitat, foe.habitat))}</small></span>` }));
        return choices(canCancel ? [...list, { value: null, cls: 'ring', html: '<b>돌아가기</b>' }] : list);
    }

    // 큰 기술을 쓸 때만 문제가 나온다. 틀려도 기술은 그대로 나간다.
    async function ask(name, skill) {
        const pile = deck[name] ||= [];
        if (!pile.length) pile.push(...[...animalDB[name].q].sort(() => Math.random() - .5));
        const q = pile.pop(), right = q.o[q.a];
        let options = [...q.o];
        if (hardMode) {
            const extra = Object.values(animalDB).flatMap(a => a.q.flatMap(x => x.o.filter((_, i) => i !== x.a))).filter(o => !options.includes(o));
            options.push(extra[Math.floor(Math.random() * extra.length)]);
        }
        options.sort(() => Math.random() - .5);
        const id = quiz = {}, timer = hardMode && setTimeout(() => { if (quiz === id) $('#tb-choices [data-late]')?.click(); }, 15000);
        say(`<small class="tb-quiz">결정타 찬스! <b>${name}</b> 문제${hardMode ? ' · 15초' : ''}</small><br>${q.q}`);
        const wait4 = choices(options.map(o => ({ value: o, cls: 'answer', html: `<b></b>` })));
        const buttons = $$('#tb-choices button');
        buttons.forEach((b, i) => { b.firstChild.textContent = options[i]; });
        const late = el('button'); late.type = 'button'; late.dataset.late = ''; late.hidden = true;
        const answer = await Promise.race([wait4, new Promise(done => { late.onclick = () => { $('#tb-choices').replaceChildren(); done(null); }; $('#tb-choices').appendChild(late); })]);
        clearTimeout(timer); quiz = null;
        const ok = answer === right;
        if (!job.demo) try {
            if (ok) localStorage.setItem('quizCorrect', String(parseInt(localStorage.getItem('quizCorrect') || '0') + 1));
            else localStorage.setItem('wrongQ_' + name + '_' + animalDB[name].q.indexOf(q), '1');
        } catch (e) {}
        sfx(ok ? 'correct' : 'wrong');
        const note = el('span'); note.textContent = right;
        say(ok ? `<b class="good">정답! 결정타!</b><br>${skill.label}의 힘이 세져요!` : `<b class="bad">${answer === null ? '시간이 다 됐어요.' : '아쉬워요.'}</b><br>정답은 <b>${note.innerHTML}</b>. 기술은 그대로 나가요!`);
        await wait(ok ? 900 : 2200);
        return ok;
    }

    async function perform(who, index) {
        const me = R.active(sides[who]), foeSide = 1 - who, skill = me.skills[index];
        let crit = false;
        if (skill.big && !live) crit = who === 0 ? await ask(me.name, skill) : Math.random() < .35;
        const foeName = R.active(sides[foeSide]).name;
        const call = $('#tb-call'); call.textContent = (skill.big ? '★ ' : '') + skill.label; call.dataset.side = who; pulse(call, 'show', 1300);
        say(`<b>${me.name}</b>의 <b>${skill.label}</b>!<br><small>${skill.why}.</small>`);
        sfx(skill.kind === 'swift' ? 'portal' : 'toss');
        await wait(620);
        pulse(spot(who), skill.kind === 'swift' ? 'dash' : 'lunge', 460);
        const strike = window.SkillFx?.start($('#tb-stage'), who, me.name, index, skill.kind);
        await wait(190);
        const r = R.use(sides, who, index, crit, dice);
        if (stars && skill.big) stars[who]--;
        sfx('hit'); pulse(spot(foeSide), 'hurt', 450); if (strike) strike(r); else effect(foeSide, crit ? 'crit' : 'hit');
        if (crit) pulse($('#tb-stage'), 'shake', 420);
        float(foeSide, '-' + r.dmg, crit ? 'crit' : '');
        if (r.healed) { float(who, '+' + r.healed, 'heal'); if (!strike) effect(who, 'heal'); setTimeout(() => sfx('item'), 200); }
        if (!strike && skill.kind === 'guard') effect(who, 'guard');
        if (!strike && skill.kind === 'daze' && !r.down) effect(foeSide, 'daze');
        drawTop();
        const notes = [];
        if (crit) notes.push('<b class="good">결정타!</b>');
        if (r.edge > 1) notes.push('<b class="good">서식지 상성이 유리해요!</b>');
        if (r.edge < 1) notes.push('<b class="bad">상성이 불리해서 피해가 적어요.</b>');
        if (r.guarded) notes.push(`${josa(foeName, '이', '가')} 막아 냈어요!`);
        if (r.healed) notes.push(`${josa(me.name, '이', '가')} 체력을 채웠어요.`);
        if (skill.kind === 'guard') notes.push(`${josa(me.name, '은', '는')} 다음 공격에 대비해요.`);
        if (skill.kind === 'daze' && !r.down) notes.push(`${foeName}의 다음 기술이 약해져요.`);
        if (notes.length) say(`<b>${me.name}</b>의 <b>${skill.label}</b>!<br>${notes.slice(0, 3).join(' ')}`);
        await wait(notes.length ? 1350 : 750);
        return r.down;
    }
    async function change(i, to, first) {
        window.SkillFx?.stop();
        R.swap(sides[i], to); delete $$('.tb-side')[i].dataset.pct;
        drawTop(); sfx('open'); await enter(i);
        const f = R.active(sides[i]);
        const boss = isBoss(i), stage = $('#tb-stage');
        if (boss) { sfx('encounter'); if (!window.LeaderEntrance?.play(stage, job.area, f.name)) pulse(stage, 'shake', 420); }
        say(boss ? `드디어 대장 <b>${josa(f.name, '이', '가')}</b> 직접 나섰어요!` : i ? `${josa(names[1], '이', '가')} <b>${josa(f.name, '을', '를')}</b> 내보냈어요!` : `가자, <b>${f.name}</b>!`);
        await wait(first ? 700 : 950);
    }

    async function fight(mine) {
        const id = ++run, boost = job.boost ? job.boost : job.demo || job.arena || pLevel >= 6 ? 1 : pLevel < 3 ? .88 : .95;
        sides = [R.side(mine, 1), R.side(job.foes, boost)]; names = [job.demo ? '나' : playerName, job.rival.name];
        deck = {}; turnNo = 0; live = job.live || null; stars = live ? [TeamLive.BIG_LIMIT, TeamLive.BIG_LIMIT] : null; dice = live ? live.rng() : Math.random;
        $$('.tb-side').forEach(b => delete b.dataset.pct); window.LeaderEntrance?.stop($('#tb-stage')); window.SkillFx?.stop(); $('#tb-show').hidden = true;
        $('#tb-stage').dataset.area = Korea.regions[job.area] ? Korea.leaders[job.area].arena : job.area; $('#tb-stage').dataset.arena = job.leader ? 'leader' : job.champion ? 'champion' : 'team'; $('#tb-stage').dataset.rival = job.rival === RIVALS.sujin ? 'sujin' : '';
        $('#tb-choices').replaceChildren(); $$('.tb-spot').forEach(s => { s.classList.remove('in', 'down'); s.style.visibility = 'hidden'; });
        const rival = $('#tb-rival'); rival.src = job.rival.sprite; rival.className = 'in';
        show('fight'); drawTop(); GameAudio.play('boss');
        say(`${title(job, true)}: “${job.rival.hello}”`);
        if (job.leader) { rival.className = ''; await leaderShow(job.leader, 'come'); } else await wait(1900);
        if (id !== run) return;
        rival.className = '';
        await change(1, 0, true); await change(0, 0, true);
        const style = { ...job.rival.style };
        for (;;) {
            turnNo++; drawTop();
            const acts = live ? await liveTurn(style) : [await command(), R.choose(sides, 1, style)], foeAct = acts[1];
            style.justSwapped = foeAct.swap !== undefined;
            for (const who of (live ? liveOrder(acts) : R.order(sides, acts))) {
                if (acts[who].down) continue;   // 쓰러진 자리에 새로 나온 동물은 다음 턴부터 움직인다
                if (acts[who].swap !== undefined) { await change(who, acts[who].swap); continue; }
                if (!await perform(who, acts[who].skill)) continue;
                const lost = 1 - who;
                acts[lost].down = true;
                spot(lost).classList.add('down'); sfx('flee');
                say(`<b>${josa(R.active(sides[lost]).name, '이', '가')}</b> 지쳐서 쉬러 갔어요.`);
                await wait(1100);
                if (R.beaten(sides[lost])) return finish(who === 0);
                await change(lost, live ? await liveBench(lost) : lost ? (job.leader ? R.nextInLine(sides[1]) : R.bestNext(sides, 1)) : await chooseBench(false));
            }
        }
    }

    /* ---------- 결과와 보상 ---------- */
    async function finish(won) {
        const j = job, rival = $('#tb-rival');
        const gift = won && j.leader && !record().badges[j.leader];     // 처음 이겼을 때만 배지를 건넨다
        window.LeaderEntrance?.stop($('#tb-stage')); window.SkillFx?.stop();
        rival.className = j.leader ? '' : 'in'; spot(1).style.visibility = 'hidden';
        say(`${title(j, true)}: “${won ? j.rival.win : j.rival.lose}”`);
        if (j.leader) await leaderShow(j.leader, gift ? 'gift' : won ? 'again' : 'lose');
        else { sfx(won ? 'caught' : 'wrong'); await wait(1900); }
        const lines = [];
        if (j.demo) lines.push('체험판이라 보상과 기록은 남지 않아요.');
        else if (j.live) {
            if (j.live.lost) lines.push('친구와 연결이 끊겨 컴퓨터와 마무리했어요.', '이번 판은 기록에 남지 않아요.');
            else if (j.live.practice) lines.push(won ? '연습 끝! 이제 친구와 겨뤄 보세요.' : hint()[1]);
            else if (won) { const r = record(); r.liveWins++; keep(r); lines.push(`⚡ 실시간 대결 ${r.liveWins}번째 승리`); }
            else lines.push(...hint());
        } else if (j.arena) {
            if (won && j.friend) { const r = record(); r.beaten[j.friend.id] = j.friend.team.join(); keep(r); lines.push(`🏅 이긴 친구 ${Object.keys(r.beaten).length}명`); }
            else if (won) lines.push('연습 끝! 이제 친구 팀에 도전해 보세요.');
            else lines.push(...hint());
        } else if (j.leader || j.champion) {
            if (won) lines.push(...(j.leader ? [...earnBadge(j), `🌏 “${BOSS[j.leader].protect}”`] : crown())); else lines.push(...hint());
        } else if (won) {
            // 지도에서 다시 겨루는 라이벌로 보상을 계속 받지 않도록, 큰 보상은 지역마다 처음 한 번만 준다. 우연히 만난 승부는 예전 보상 그대로다.
            const r = record(), full = j.ambush || !r.regions[j.area], exp = full ? 150 : 30, before = pLevel;
            r.wins++; if (!j.ambush) r.regions[j.area] = 1; keep(r);
            if (full) { inventory['마스터 포충망'] += 1; lines.push('🎁 마스터 포충망 1개'); }
            gainExp(exp);
            lines.push(`✨ 경험치 +${exp}`);
            if (pLevel > before) lines.push(`🎉 레벨 업! Lv.${pLevel}`);
            lines.push(`라이벌전 ${r.wins}번째 승리`);
        } else {
            lines.push(...hint());
        }
        function hint() {
            const f = R.active(sides[1]).habitat, best = RING[(RING.indexOf(f) + RING.length - 1) % RING.length];
            return ['잃은 것은 없어요. 다시 도전할 수 있어요!', `💡 마지막 상대는 ${HABITATS[f].name} 동물이었어요. ${HABITATS[best].name} 동물이 유리해요.`];
        }
        const box = $('#tb-result'), card = el('div');
        card.innerHTML = `<h3>${won ? (j.champion ? '👑 챔피언 탄생!' : j.fresh ? `${BOSS[j.leader].badge}를 얻었어요!` : '승리!') : '다음에 또 겨뤄요'}</h3>${won && j.leader ? `<div class="tb-award">${medal(j.leader, true)}</div>` : won && j.champion ? `<div class="tb-award all">${Object.keys(LEADERS).map(a => medal(a, true)).join('')}</div>` : ''}<div class="tb-podium">${sides[0].team.map(f => `<img class="${f.hp > 0 ? '' : 'out'}" src="${img(f.name)}" alt="${f.name}">`).join('')}</div>`;
        lines.forEach(t => card.appendChild(el('p', '', t)));
        const row = el('footer'), again = el('button', '', '다시 겨루기'), done = el('button', 'main', j.demo ? '처음 화면으로' : j.arena ? '대결장으로' : j.champion ? '배지 보기' : '탐험 계속하기');
        again.type = done.type = 'button';
        again.onclick = () => { if (j.live) return rematch(j, again); box.hidden = true; if (j.demo) demo(); else if (j.arena || j.leader) openPick(j); else if (j.champion) challengeChampion(); else { const rival = j.rival; openPick({ ...j, ambush: false, foes: rivalTeam(j.area, j.size, caught().length >= 20), rival }); } };
        done.onclick = () => { box.hidden = true; close(); };
        if (won && j.leader) { const see = el('button', '', '배지 보기'); see.type = 'button'; see.onclick = () => { box.hidden = true; toLeaders = true; close(); }; row.append(see); }
        if (j.live?.lost || won && !j.demo && !j.live) row.append(done); else row.append(again, done);
        card.appendChild(row); box.replaceChildren(card); box.hidden = false;
    }

    /* ---------- 열고 닫기 ---------- */
    const curtain = () => document.getElementById('battle-curtain');
    function behind(fn) {
        const c = curtain(); if (!c) return fn();
        c.className = 'close';
        setTimeout(() => { fn(); c.className = 'open'; setTimeout(() => { c.className = ''; }, 420); }, 430);
    }
    function show(name) { view.style.display = 'block'; view.dataset.show = name; $('#tb-result').hidden = $('#tb-ring').hidden = true; }
    let toLeaders = false;      // 닫은 뒤 배지 화면으로 돌아갈지
    function close() {
        const j = job, badges = toLeaders || j?.champion; toLeaders = false; run++; job = null; quiz = null; j?.live?.leave();
        behind(() => {
            if (j?.arena) { GameAudio.play(mapName); return lobby(); }
            if (badges) { GameAudio.play(mapName); return leaders(); }
            view.style.display = 'none';
            if (j?.demo) { GameAudio.play('title'); return; }
            document.getElementById('map-view').style.display = 'grid';
            stopAllMovement(); locked = false; draw(); GameAudio.play(mapName);
        });
    }
    function open(next) {
        locked = true; stopAllMovement();
        if (next.rival) { GameAudio.play('boss'); sfx('encounter'); } else sfx('open');
        behind(() => { document.getElementById('map-view').style.display = 'none'; openPick(next); });
    }
    function challenge(who, ambush) {
        const roster = caught(), size = teamMax(roster);
        open({ rival: RIVALS[who], area: mapName, ambush, roster, size, foes: rivalTeam(mapName, size, roster.length >= 20) });
    }
    const canBattle = () => caught().length > 0;
    const ambush = () => challenge(Math.random() < .5 ? 'minsu' : 'sujin', true);
    function openTeam() {
        if (locked || isMoving) return;
        const roster = caught();
        if (!roster.length) return msg('🐾 아직 팀을 만들 동물이 없어요. 풀밭에서 동물을 먼저 잡아 보세요!');
        open({ roster, size: teamMax(roster) });
    }
    function demo() {
        const roster = ['개구리', '벌', '두더지', '북극여우', '고슴도치', '독수리', '상어', '반달가슴곰', '전갈', '게', '문어', '카멜레온'];
        const area = ['garden', 'pond', 'desert', 'forest', 'sea'][Math.floor(Math.random() * 5)];
        const start = () => openPick({ demo: true, rival: RIVALS[Math.random() < .5 ? 'minsu' : 'sujin'], area, roster, size: 3, foes: rivalTeam(area, 3, false) });
        if (view.style.display === 'block') start(); else { GameAudio.play('boss'); behind(start); }
    }

    /* ---------- 서식지 대장전 ----------
       대장은 지도에서 만나 겨룬다. 배지는 teamBattle_v1에만 남고, 경험치와 랭킹은 바뀌지 않는다. 배지가 없어도 모든 지역에 갈 수 있다. */
    const AREAS = Object.keys(LEADERS), ace = area => BOSS[area].team[2];
    const badgeCount = () => { const got = record().badges; return AREAS.filter(a => got[a]).length; };
    const KOREA = Object.keys(Korea.leaders), koreaBadgeCount = () => { const got = record().badges; return KOREA.filter(a => got[a]).length; };
    const medal = (area, got) => `<img class="tb-badge${got ? ' got' : ''}" src="${BOSS[area].medal || GUARDIAN.badge(area)}" alt="">`;
    const canMeet = area => area === mapName;          // 대장은 그 지역에서만 도전을 받는다
    const champReady = () => badgeCount() === AREAS.length;
    let chosen = null;
    function leaderJob(area) {
        const l = BOSS[area];
        return { leader: area, area, boost: l.boost, roster: caught(), size: 3, foes: l.team,
            rival: { name: ace(area), sprite: portrait(area), style: { swap: 0, big: .7 }, hello: l.hello, win: l.win, lose: l.lose } };
    }
    const champJob = () => ({ champion: true, area: 'garden', boost: CHAMPION.boost, roster: caught(), size: 3, foes: R.championTeam(),
        rival: { name: '박사님', sprite: 'static/lab-gpt-v1/professor.png', style: { swap: .45, big: .8 }, hello: CHAMPION.hello, win: CHAMPION.win, lose: CHAMPION.lose } });
    const challengeChampion = () => { GameAudio.play('boss'); sfx('encounter'); openPick(champJob()); };
    function meetLeader(area) {
        const n = teamMax(caught());
        if (n < 3) return msg(`👑 ${MAP_LABELS[area]} 대장 <b>${ace(area)}</b>: 동물 친구를 3마리 데려오면 도전을 받아 주지! (지금 ${n}마리)`);
        open(leaderJob(area));
    }
    function earnBadge(j) {
        const r = record(); j.fresh = !r.badges[j.leader];
        if (!j.fresh) return ['이미 받은 배지예요. 대장이 또 겨뤄 줘서 고맙대요!'];
        const before = Korea.openStories(r.badges).length;
        r.badges[j.leader] = 1; keep(r);
        const opened = Korea.openStories(r.badges).length > before;
        inventory['특제 영양식'] += 3; inventory['물고기 떡밥'] += 3; saveGame();
        if (Korea.leaders[j.leader]) return ['🎁 특제 영양식 3개, 물고기 떡밥 3개', `🗺️ 모은 한국 배지 ${koreaBadgeCount()} / ${Korea.PLAN.length}`, ...(opened ? ['📖 새 특별 이야기가 열렸어요! 과학실의 한국 지도에서 만나요.'] : [])];
        const n = badgeCount();
        return ['🎁 특제 영양식 3개, 물고기 떡밥 3개', n === AREAS.length ? '👑 배지를 모두 모았어요! 챔피언전이 열렸어요!' : `🎖️ 모은 배지 ${n} / ${AREAS.length}`];
    }
    function crown() {
        const r = record(); r.champion++; keep(r);
        if (r.champion > 1) return [`챔피언전 ${r.champion}번째 승리`];
        inventory['마스터 포충망'] += 3; saveGame();
        return [`${playerName} 탐험가가 아홉 서식지의 챔피언이 됐어요!`, '🎁 마스터 포충망 3개'];
    }
    function leaders() {
        const got = record().badges;
        job = null; chosen = BOSS[mapName] && (Korea.leaders[mapName] || !got[mapName]) ? mapName : AREAS.find(a => !got[a]) || (LEADERS[mapName] ? mapName : AREAS[0]);
        show('leaders'); drawLeaders();
    }
    function drawLeaders() {
        const r = record(), n = badgeCount(), box = $('#tb-champ'), info = $('#tb-leader-info'), team = teamMax(caught()) >= 3;
        box.innerHTML = `<img src="static/lab-gpt-v1/professor.png" alt=""><span><b>${r.champion ? `👑 챔피언 ${'<u></u>'}` : '챔피언전'}</b><small>${champReady() ? '대장 셋을 이끄는 박사님과 겨뤄요. 상대 팀은 매번 바뀌어요.' : `배지 9개를 모으면 박사님과 겨룰 수 있어요. 지금 ${n}개예요.`}</small></span>`;
        if (r.champion) box.querySelector('u').textContent = playerName;
        const go = el('button', '', r.champion ? '다시 도전' : '도전하기'); go.type = 'button'; go.disabled = !champReady() || !team; go.onclick = challengeChampion; box.append(go);
        const abroad = !Korea.leaders[mapName];     // 한국 지역에 있을 때는 한국 배지를 보여 준다
        box.hidden = !abroad;
        $('#tb-badges').replaceChildren(...(abroad ? AREAS : KOREA).map(a => {
            const b = el('button', a === chosen ? 'on' : ''); b.type = 'button'; b.dataset.area = a;
            b.innerHTML = `${medal(a, r.badges[a])}<b>${MAP_LABELS[a]}</b>${a === mapName ? '<em>지금 여기</em>' : ''}`;
            b.setAttribute('aria-label', `${MAP_LABELS[a]} ${BOSS[a].badge}, ${r.badges[a] ? '받음' : '아직 없음'}`); b.setAttribute('aria-pressed', a === chosen);
            b.onclick = () => { chosen = a; drawLeaders(); };
            return b;
        }));
        const l = BOSS[chosen], near = canMeet(chosen);
        info.innerHTML = `<p><b>${MAP_LABELS[chosen]} 대장 ${ace(chosen)}</b> <span>${r.badges[chosen] ? `✔ ${l.badge} 받음` : l.badge}</span></p>${trio(l.team)}`;
        const row = el('div', 'tb-go-row');
        if (near) {
            const b = el('button', '', r.badges[chosen] ? '다시 겨루기' : '⚔️ 도전하기'); b.type = 'button'; b.disabled = !team;
            b.onclick = () => { GameAudio.play('boss'); sfx('encounter'); openPick(leaderJob(chosen)); };
            row.append(b);
        }
        row.append(el('small', '', !team ? '동물을 3마리 이상 잡으면 도전할 수 있어요.' : near ? '지도에서 👑 표시를 찾아가도 만날 수 있어요.' : `${MAP_LABELS[chosen]}에 가서 👑 표시를 찾아보세요.`));
        info.append(row);
    }
    function openLeaders() {
        if (locked || isMoving) return;
        locked = true; stopAllMovement(); sfx('open');
        behind(() => { document.getElementById('map-view').style.display = 'none'; leaders(); });
    }

    /* ---------- 친구 대결장 ----------
       친구 팀을 읽고 쓰는 일은 index.html의 _fbLoadTeams, _fbSaveTeam이 맡는다. 결과는 내 기기에만 남고 경험치와 랭킹에는 영향이 없다. */
    let friends = null, loadedAt = 0, trouble = false, notice = '', editRoom = false;
    const title = (j, bold) => { if (j.leader || j.champion) return (j.champion ? '챔피언 ' : `${MAP_LABELS[j.leader]} 대장 `) + (bold ? `<b>${j.rival.name}</b>` : j.rival.name); const n = bold ? `<b>${j.rival.name}</b>` : j.rival.name; return j.friend || j.live && !j.live.practice ? n + ' 탐험가' : '라이벌 ' + n; };
    const inTime = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
    const inLobby = () => view.style.display === 'block' && view.dataset.show === 'arena';
    const trio = team => `<span class="tb-trio">${team.map(k => `<span><img src="${thumb(k)}" alt=""><b>${k}</b>${tag(ANIMALS[k][0])}</span>`).join('')}</span>`;

    async function loadFriends(force) {
        const room = record().room;
        if (!room || !force && friends && Date.now() - loadedAt < 30000) return;
        try {
            const raw = await inTime(window._fbLoadTeams(room, playerName), 12000);
            if (room !== record().room) return;     // 기다리는 사이에 반을 바꿨다
            friends = raw.map(R.friendCard).filter(c => c && !hasBadWord(c.name)); loadedAt = Date.now(); trouble = false;
        } catch (e) { console.warn('대결장 불러오기 실패:', e); if (room !== record().room) return; trouble = true; }
        if (inLobby()) drawFriends();
    }
    function drawRoom() {
        const box = $('#tb-room'), room = record().room;
        if (room && !editRoom) {
            const b = el('button', '', '반 바꾸기'); b.type = 'button';
            b.onclick = () => { editRoom = true; drawRoom(); $('#tb-room input').focus(); };
            box.replaceChildren(el('span', '', '🏫 우리 반'), el('b', '', room), b);
            return;
        }
        const input = el('input'), ok = el('button', '', room ? '바꾸기' : '들어가기'); ok.type = 'submit';
        input.id = 'tb-room-code'; input.maxLength = 12; input.autocomplete = 'off'; input.placeholder = '예: 햇살3-2'; input.value = room;
        const label = el('label', '', '🏫 선생님이 알려 준 반 코드'); label.htmlFor = input.id;
        box.replaceChildren(label, input, ok);
        box.onsubmit = e => {
            e.preventDefault();
            const code = R.roomCode(input.value);
            if (!code) { notice = '반 코드는 한글, 영어, 숫자로 두 글자 이상 적어 주세요.'; return drawMine(); }
            input.blur(); editRoom = false; notice = '';
            const r = record(), moved = code !== r.room; r.room = code; keep(r);
            if (moved) { friends = null; trouble = false; }
            drawRoom(); drawMine(); drawFriends(); loadFriends();
            if (moved && r.mine) send(r.mine.team, r.mine.cheer);    // 등록한 팀도 새 반으로 함께 옮긴다
        };
    }
    function lobby() { job = null; editRoom = false; show('arena'); drawRoom(); drawMine(); drawFriends(); loadFriends(); }
    function drawMine() {
        const r = record(), box = $('#tb-mine'), n = shared().length, mine = r.mine && r.mine.room === r.room ? r.mine.team : null;
        box.innerHTML = `<div class="tb-mine-top"><b>내 등록 팀</b><span>🏅 이긴 친구 ${Object.keys(r.beaten).length}명</span></div>`
            + (mine ? trio(mine) : `<p>${n < 3 ? `동물을 ${3 - n}마리 더 잡으면 내 팀을 등록할 수 있어요.` : !r.room ? '반 코드를 적으면 내 팀을 등록할 수 있어요.' : '아직 등록한 팀이 없어요. 팀을 등록하면 친구들이 도전할 수 있어요!'}</p>`);
        const row = el('div', 'tb-mine-row');
        if (mine) {
            const pick = el('select'); pick.setAttribute('aria-label', '친구에게 보일 한마디');
            CHEERS.forEach((c, i) => { const o = el('option', '', '💬 ' + c); o.value = i; o.selected = i === r.mine.cheer; pick.append(o); });
            pick.onchange = () => send(mine, +pick.value);
            row.append(pick);
        }
        const go = el('button', '', mine ? '팀 바꾸기' : '내 팀 등록하기'); go.type = 'button'; go.disabled = n < 3 || !r.room;
        go.onclick = () => { notice = ''; openPick({ arena: true, register: true, roster: shared(), size: 3 }); };
        row.append(go); box.append(row);
        const note = el('p', 'tb-notice', notice); note.setAttribute('aria-live', 'polite'); note.hidden = !notice; box.append(note);
    }
    async function send(team, cheer) {
        const tell = t => { notice = t; if (inLobby()) drawMine(); };
        const room = record().room;
        if (hasBadWord(playerName)) return tell('이 이름으로는 팀을 등록할 수 없어요.');
        tell('⏳ 등록하고 있어요...');
        try {
            await inTime(window._fbSaveTeam({ name: playerName, explorer: playerChar, team, cheer, level: pLevel, room }), 12000);
            const r = record(); r.mine = { team, cheer, room }; keep(r); sfx('item');
            tell('✅ 등록했어요! 이제 친구들이 이 팀에 도전할 수 있어요.');
        } catch (e) { console.warn('대결장 등록 실패:', e); tell('지금은 등록하지 못했어요. 인터넷을 확인하고 다시 해 보세요.'); }
    }
    function register(team) { lobby(); send(team, record().mine?.cheer || 0); }
    function drawFriends() {
        const box = $('#tb-friends'), r = record(), top = box.scrollTop, rows = [];
        const row = (rival, team, state, go) => {
            const b = el('button', 'tb-friend' + (state === 'won' ? ' won' : '')); b.type = 'button';
            b.innerHTML = `<img class="tb-face" src="${rival.sprite}" alt=""><span class="tb-who"><b>${rival.name}</b><small>${rival.level ? `Lv.${rival.level} · ` : ''}“${rival.hello}”</small></span>`
                + (team ? trio(team) : '<span class="tb-trio"><small>겨룰 때마다 팀이 바뀌어요.</small></span>') + `<em>${{ won: '✔ 이겼어요', again: '새 팀!', fresh: '도전' }[state]}</em>`;
            b.onclick = go; return b;
        };
        if (friends?.length) rows.push(...friends.map(c => {
            const rival = { name: c.name, level: c.level, sprite: `static/team-battle/friend-${c.explorer}.webp`, style: { swap: .45, big: .75 }, hello: CHEERS[c.cheer], win: '내 팀을 이기다니, 대단해! 팀을 바꿔서 다시 기다릴게.', lose: '우리 팀이 지켜 냈어! 또 도전해 줘!' };
            const was = r.beaten[c.id], state = !was ? 'fresh' : was === c.team.join() ? 'won' : 'again';
            return row(rival, c.team, state, () => duel(rival, c.team, c));
        }));
        if (!r.room) rows.push(el('p', 'tb-empty', '위에 반 코드를 적으면 우리 반 친구들의 팀이 나와요.'));
        else if (trouble) rows.unshift(el('p', 'tb-empty', '친구 팀을 불러오지 못했어요. 인터넷을 확인하고 새로고침을 눌러 주세요.'));
        else if (!friends) rows.push(el('p', 'tb-empty', '⏳ 친구 팀을 불러오고 있어요...'));
        else if (!friends.length) rows.push(el('p', 'tb-empty', '이 반에는 아직 등록한 친구가 없어요. 반 코드가 맞는지 보고, 첫 번째로 팀을 등록해 보세요!'));
        rows.push(el('h3', '', '연습 상대'), ...Object.values(RIVALS).map(v => row(v, null, 'fresh', () => duel(v, null))));
        const quick = el('button', 'tb-quick'), wins = r.liveWins; quick.type = 'button';
        quick.innerHTML = `<b>⚡ 친구와 실시간 대결</b><small>랜덤으로, 또는 방 번호로 만나요${wins ? ` · ${wins}번 이겼어요` : ''}</small>`;
        quick.onclick = () => { notice = ''; liveMenu(); };
        box.replaceChildren(quick, ...rows); box.scrollTop = top;
    }
    function duel(rival, team, friend) {
        const areas = Object.keys(SPOTS), roster = caught(), size = teamMax(roster);
        // 친구의 첫 동물이 사는 곳에서 겨룬다.
        const area = team && areas.find(a => MAP_LABELS[a] === animalDB[team[0]].habitat) || areas[Math.floor(Math.random() * areas.length)];
        notice = ''; sfx('encounter');
        openPick({ arena: true, friend, rival, area, roster, size, foes: (team || rivalTeam(area, 3, roster.length >= 20)).slice(0, size) });
    }
    function openArena() {
        if (locked || isMoving) return;
        if (!canBattle()) return msg('⚔️ 대결장에 가려면 동물이 필요해요. 풀밭에서 동물을 먼저 잡아 보세요!');
        locked = true; stopAllMovement(); sfx('open'); notice = '';
        behind(() => { document.getElementById('map-view').style.display = 'none'; lobby(); });
    }

    /* ---------- 실시간 대결 ----------
       연결은 team-live.js가 맡는다. 퀴즈가 없는 대신 큰 기술은 한 판에 정한 횟수만 쓰고, 기운은 쓰지 않는다. */
    let pending = null;     // 친구를 기다리는 연결
    const WHY = { none: '그 번호의 방이 없어요. 번호를 다시 확인해 주세요.', full: '이미 다른 친구가 들어간 방이에요.', offline: '지금은 연결할 수 없어요. 인터넷을 확인하고 다시 해 보세요.', name: '이 이름으로는 실시간 대결을 할 수 없어요.' };
    function liveMenu(note = '') {
        const body = $('#tb-live-body'), ready = shared().length >= 3;
        job = null; show('live');
        const room = record().room, any = el('button', 'tb-make'); any.type = 'button'; any.innerHTML = `<b>⚡ 랜덤 대결</b><small>${room ? `우리 반(${room})에서 기다리는 친구와 바로 만나요` : '반 코드를 적으면 우리 반 친구와 바로 만나요'}</small>`;
        any.onclick = () => {
            if (room) return pick('random');
            notice = '랜덤 대결을 하려면 반 코드를 먼저 적어 주세요.'; lobby(); $('#tb-room-code')?.focus();
        };
        const make = el('button', 'tb-host', '방 만들기'); make.type = 'button';
        const form = el('form'), label = el('label', '', '원하는 친구와는 방 번호로 만나요'), input = el('input'), go = el('button', '', '들어가기'), solo = el('button', 'tb-solo', '혼자 연습하기');
        input.id = 'tb-duel-code'; label.htmlFor = input.id; input.inputMode = 'numeric'; input.maxLength = 4; input.autocomplete = 'off'; input.placeholder = '숫자 4개'; go.type = 'submit'; solo.type = 'button';
        form.append(label, input, go);
        const pick = (mode, code) => openPick({ arena: true, mode, code, roster: shared(), size: 3 });
        make.onclick = () => pick('host'); solo.onclick = () => pick('solo');
        form.onsubmit = e => {
            e.preventDefault(); const code = input.value.replace(/\D/g, '');
            if (code.length !== 4) return tell('방 번호는 숫자 4개예요.');
            input.blur(); pick('join', code);
        };
        const say = el('p', 'tb-notice', note); say.setAttribute('aria-live', 'polite'); say.hidden = !note;
        const tell = t => { say.textContent = t; say.hidden = false; };
        if (!ready) { tell(`동물을 ${3 - shared().length}마리 더 잡으면 실시간 대결을 할 수 있어요.`); any.disabled = make.disabled = go.disabled = solo.disabled = true; }
        const rules = el('ul'); rules.innerHTML = `<li>한 턴에 ${TeamLive.TURN}초 안에 골라요. 시간이 지나면 저절로 골라져요.</li><li>★ 큰 기술은 한 판에 ${TeamLive.BIG_LIMIT}번만 쓸 수 있어요.</li><li>${TeamLive.SEARCH}초 동안 찾는 친구가 없으면 컴퓨터와 겨뤄요.</li><li>친구가 나가면 컴퓨터가 이어서 겨뤄요.</li>`;
        body.replaceChildren(say, any, form, make, rules, solo);
    }
    function liveWait(text, code) {
        job = null; show('live');
        const box = el('div', 'tb-wait'); if (code) box.append(el('p', '', '친구에게 이 번호를 알려 주세요'), el('strong', '', code));
        box.append(el('p', '', text)); $('#tb-live-body').replaceChildren(box);
    }
    async function enterLive({ mode, code }, team) {
        const stop = why => { pending?.leave(); pending = null; liveMenu(WHY[why] || WHY.offline); };
        if (mode === 'solo') {
            const area = Object.keys(SPOTS)[Math.floor(Math.random() * 9)], rival = Math.random() < .5 ? RIVALS.minsu : RIVALS.sujin, seed = Math.floor(Math.random() * 1e9);
            job = { arena: true, live: { practice: true, seat: 0, rng: () => TeamLive.rng(seed), send() {}, leave() {} }, rival, area, size: 3, team, foes: rivalTeam(area, 3, true) };
            return fight(team);
        }
        if (hasBadWord(playerName)) return stop('name');
        if (!window._duelNet) return stop('offline');
        const card = { name: playerName, explorer: playerChar, team, cheer: record().mine?.cheer || 0, level: pLevel };
        if (mode === 'random') return findFriend(card, stop);
        const s = pending = TeamLive.session(window._duelNet, card);
        try {
            liveWait(mode === 'host' ? '방을 만들고 있어요...' : '방에 들어가고 있어요...');
            let peer;
            if (mode === 'host') {
                const number = await s.host(); if (pending !== s) return;
                liveWait('⏳ 친구를 기다리고 있어요...', number);
                peer = await s.guest();
            } else peer = await s.join(code);
            if (pending !== s) return;
            if (!begin(s, peer, team)) stop('offline');
        } catch (e) { if (pending === s) { if (!e.why) console.warn('실시간 대결 시작 실패:', e); stop(e.why); } }
    }
    async function findFriend(card, stop) {
        const f = pending = TeamLive.finder(window._duelNet, card, record().room), end = Date.now() + TeamLive.SEARCH * 1000;
        const tick = () => { if (pending === f) liveWait(`⏳ 우리 반 친구를 찾고 있어요... ${Math.max(0, Math.ceil((end - Date.now()) / 1000))}`); };
        const t = setInterval(tick, 1000); tick();
        try {
            const hit = await f.find(); clearInterval(t);
            if (pending !== f) return;
            if (hit) { if (!begin(hit.session, hit.peer, card.team)) stop('offline'); return; }
            f.leave(); liveWait('지금 기다리는 친구가 없어요. 컴퓨터와 겨룰게요!');
            await new Promise(r => setTimeout(r, 1800));
            if (pending !== f) return;
            pending = null; enterLive({ mode: 'solo' }, card.team);
        } catch (e) { if (pending === f) { if (!e.why) console.warn('랜덤 대결 실패:', e); stop(e.why); } } finally { clearInterval(t); }
    }
    function begin(s, peer, team) {
        const c = peer && R.friendCard({ ...peer, id: peer.cid });
        if (!c) return false;
        pending = null;
        const areas = Object.keys(SPOTS), name = hasBadWord(c.name) ? '친구' : c.name;
        const rival = { name, sprite: `static/team-battle/friend-${c.explorer}.webp`, style: { swap: .45, big: .6 }, hello: CHEERS[c.cheer], win: '와, 졌다! 정말 잘하는데?', lose: '내가 이겼다! 한 판 더 할래?' };
        job = { arena: true, live: s, rival, area: areas[Math.floor(s.rng()() * areas.length)], size: 3, team, foes: c.team };
        sfx('encounter'); fight(team);
        return true;
    }
    $('#tb-live-back').onclick = () => { pending?.leave(); pending = null; lobby(); };
    window.addEventListener('pagehide', () => { pending?.leave(); job?.live?.leave(); });

    // 정해진 시간 안에 고르지 않으면 auto가 대신 고른다.
    function timed(ask, auto) {
        return new Promise(done => {
            const end = Date.now() + TeamLive.TURN * 1000, board = $('#tb-turn');
            const tick = () => {
                const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
                board.innerHTML = `${turnNo}턴<small data-hurry="${s <= 5 ? 1 : 0}">${s}초</small>`;
                if (!s) { $('#tb-choices').replaceChildren(); $('#tb-ring').hidden = true; finish(auto()); }
            };
            const t = setInterval(tick, 250), finish = v => { clearInterval(t); board.textContent = `${turnNo}턴`; done(v); };
            tick(); ask().then(finish);
        });
    }
    const code = a => a.swap !== undefined ? 'w' + a.swap : 's' + a.skill;
    // 컴퓨터의 선택: 큰 기술 횟수가 남았을 때만 큰 기술을 쓴다. 기운 규칙은 실시간 대결에 없어서 늘 채워 둔다.
    function pickFor(who, style) {
        R.active(sides[who]).energy = stars[who] ? R.MAX_ENERGY - 1 : 0;
        return R.choose(sides, who, style);
    }
    const canEnter = i => Number.isInteger(i) && i !== sides[1].at && sides[1].team[i]?.hp > 0;
    async function hear() {
        if (live.practice || live.lost) return null;
        say('<b>친구가 고르고 있어요...</b>');
        const a = await live.next();
        if (a === null) { live.lost = true; live.leave(); say('<b>친구와 연결이 끊겼어요.</b><br>여기서부터는 컴퓨터가 이어서 겨뤄요.'); await wait(2000); }
        return a;
    }
    async function liveTurn(style) {
        const mine = await timed(command, () => pickFor(0, { swap: 0, big: .5 }));
        live.send(code(mine));
        const a = await hear(), n = a && +a.slice(1);
        if (a === null) return [mine, pickFor(1, style)];
        return [mine, a[0] === 'w' && canEnter(n) ? { swap: n } : { skill: a === 's1' && stars[1] ? 1 : 0 }];
    }
    // 두 기기가 같은 순서를 얻도록 늘 방 주인 쪽에서 본다.
    const liveOrder = acts => live.seat ? R.order([sides[1], sides[0]], [acts[1], acts[0]], dice).map(i => 1 - i) : R.order(sides, acts, dice);
    async function liveBench(who) {
        if (!who) { const i = await timed(() => chooseBench(false), () => R.bestNext(sides, 0)); live.send('b' + i); return i; }
        const a = await hear(), i = a && +a.slice(1);
        return a && canEnter(i) ? i : R.bestNext(sides, 1);
    }
    async function rematch(j, button) {
        if (j.live.practice) return enterLive({ mode: 'solo' }, j.team);
        button.disabled = true; button.textContent = '친구를 기다려요...';
        const ok = await j.live.again();
        if (job !== j) return;
        if (ok) return fight(j.team);
        j.live.leave(); button.textContent = '친구가 나갔어요';
    }

    $('#tb-leave').onclick = $('#tb-leaders-leave').onclick = close;
    $('#tb-reload').onclick = () => { friends = null; trouble = false; drawFriends(); loadFriends(true); };

    /* ---------- 지도 위 라이벌 ---------- */
    const here = () => isTutorialDone && SPOTS[mapName];
    function placeRival(grid, w, h) {
        placeLeader(grid, w, h);
        const s = here(); if (!s) return;
        const [who, x, y] = s, prop = { left: x + .04, top: y - .28, w: .92, h: 1.15, foot: y + .87, image: RIVALS[who].sprite };
        _mapScenery = [..._mapScenery, prop];
        const e = sceneryElement(prop, w, h); e.classList.add('tb-npc');
        if (canBattle() && !record().regions[mapName]) e.appendChild(el('b', '', '!'));
        grid.appendChild(e);
    }
    function placeLeader(grid, w, h) {
        const l = isTutorialDone && BOSS[mapName]; if (!l) return;
        const [x, y] = l.at, [pw, ph, shift = 0] = l.shape, left = x + .5 - pw / 2 + shift, bottom = y + .92;
        if (l.swim && mapName !== 'deepsea') {
            const pool = el('i', 'tb-pool' + (mapName === 'polar' ? ' ice' : ''));
            pool.style.cssText = `left:${(left - .1) / w * 100}%;top:${(bottom - .42) / h * 100}%;width:${(pw + .2) / w * 100}%;height:${.62 / h * 100}%`;
            grid.appendChild(pool);
        }
        // shape는 몸이 그려진 크기다. 그림은 그보다 조금 큰 정사각형이라 가운데를 맞춰 놓는다.
        const side = Math.max(pw, ph) * GUARDIAN.scale, prop = { left: left + (pw - side) / 2, top: bottom - (ph + side) / 2, w: side, h: side, foot: y + .87, image: portrait(mapName) };
        _mapScenery = [..._mapScenery, prop];
        const e = sceneryElement(prop, w, h); e.classList.add('tb-npc', 'tb-boss');
        const c = el('b', record().badges[mapName] ? 'done' : '');
        c.style.cssText = `background-image:url('${GUARDIAN.crown}');bottom:${(side + ph) / 2 / side * 100}%`;
        if (Korea.leaders[mapName]) { c.style.left = `${((side - pw) / 2 + l.crown[0] * pw) / side * 100}%`; c.style.bottom = `${((side - ph) / 2 + (1 - l.crown[1]) * ph) / side * 100}%`; }     // 한국 대장은 머리 위에 맞춘다
        e.appendChild(c);
        grid.appendChild(e);
    }
    // 라이벌이나 대장이 선 칸으로 걸어가면 말을 건다. 걸음을 막았으면 true.
    function meet(x, y) {
        const l = isTutorialDone && BOSS[mapName];
        if (l && l.at[0] === x && l.at[1] === y) { stopAllMovement(); meetLeader(mapName); return true; }
        const s = here(); if (!s || s[1] !== x || s[2] !== y) return false;
        stopAllMovement();
        if (canBattle()) challenge(s[0], false);
        else msg(`라이벌 <b>${RIVALS[s[0]].name}</b>: 아직 동물이 없네? 한 마리라도 잡아 오면 상대해 줄게!`);
        return true;
    }

    window.addEventListener('keydown', e => {
        if (view.style.display !== 'block') return;
        if (/^Arrow|^Key[WASD]$/.test(e.code)) { e.stopImmediatePropagation(); return; }
        if (view.dataset.show !== 'fight' || !$('#tb-ring').hidden || !$('#tb-result').hidden) return;
        if (/^[1-5]$/.test(e.key)) $$('#tb-choices button:not([hidden])')[e.key - 1]?.click();
        else if ((e.key === ' ' || e.key === 'Enter') && skip) { e.preventDefault(); skip(); }
    }, true);

    return { SPOTS, ambush, canBattle, badgeCount, koreaBadgeCount, badges: () => record().badges, hasBadge: area => !!record().badges[area], demo, meet, openArena, openLeaders, openTeam, placeRival };
})();
