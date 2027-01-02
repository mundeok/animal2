/* Presentation layer of the remaster: lighting, weather, transitions, battle staging, sound cues.
   Game rules stay in index.html; this file only wraps those functions and adds what is seen and heard. */
(() => {
    const $ = id => document.getElementById(id);
    const OUTDOOR = new Set(['garden', 'pond', 'desert', 'polar', 'sea', 'jungle', 'forest', ...Object.keys(Korea.regions)]);
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wrap = (name, make) => { window[name] = make(window[name]); };

    /* ---------- Sound ---------- */
    const showSound = () => {
        $('sound-btn').textContent = GameAudio.isOn() ? '🔊 소리' : '🔇 소리';
        $('sound-btn').classList.toggle('off', !GameAudio.isOn());
        titleSound.textContent = GameAudio.isOn() ? '🔊 소리 켜짐' : '🔇 소리 꺼짐';
    };
    const titleSound = document.createElement('button');
    titleSound.id = 'title-sound';
    titleSound.onclick = () => toggleSound();
    $('title-view').appendChild(titleSound);
    window.toggleSound = () => { GameAudio.toggle(); showSound(); GameAudio.sfx('select'); };
    showSound();
    GameAudio.play('title');
    document.addEventListener('click', e => {
        if (e.target.closest('.btn-ui, .t-btn, .menu-item, .fq-option, button, .dex-item')) GameAudio.sfx('select');
    }, true);

    /* ---------- Title: slow crossfade through the habitats ---------- */
    const backdrop = document.createElement('div');
    backdrop.id = 'title-backdrop';
    // index.html fills in each picture when the opening has received it.
    ['garden', 'pond', 'desert', 'polar', 'sea'].forEach((n, i) => {
        const d = document.createElement('div');
        d.style.animationDelay = `${i * 7 - 1.5}s`;
        backdrop.appendChild(d);
    });
    $('title-view').prepend(backdrop);

    /* ---------- Light ---------- */
    // hour, r, g, b, alpha
    const SKY = [[0, 12, 20, 66, .6], [4.5, 20, 26, 80, .55], [6, 255, 150, 96, .2], [8, 255, 220, 170, 0], [16, 255, 200, 120, 0], [18, 255, 116, 54, .28], [19.2, 52, 40, 112, .44], [21, 12, 20, 66, .6], [24, 12, 20, 66, .6]];
    function light() {
        const el = $('night-overlay');
        el.classList.remove('dusk', 'night');
        let c = [0, 0, 0, 0], lamp = false;
        if (mapName === 'underground') { c = [14, 7, 4, .66]; lamp = true; }
        else if (mapName === 'deepsea') { c = [0, 34, 110, .4]; lamp = true; }
        else if (OUTDOOR.has(mapName)) {
            const h = gameTimeMin / 60, i = SKY.findIndex((k, n) => n && h <= k[0]);
            const a = SKY[i - 1], b = SKY[i], t = (h - a[0]) / (b[0] - a[0]);
            c = [1, 2, 3, 4].map(n => a[n] + (b[n] - a[n]) * t);
            if (currentWeather === 'rain' || currentWeather === 'cloudy') {
                const dim = currentWeather === 'rain' ? .24 : .13;
                c = c[3] > dim ? c : [40, 54, 84, dim];
            }
            lamp = isNightTime();
        }
        const rgb = c.slice(0, 3).map(Math.round).join(','), a = c[3];
        el.style.background = lamp
            ? `radial-gradient(circle at var(--px) var(--py), rgba(255,214,140,.1) 0, rgba(${rgb},${(a * .3).toFixed(3)}) calc(var(--tile) * 1.6), rgba(${rgb},${a.toFixed(3)}) calc(var(--tile) * 4.6))`
            : `rgba(${rgb},${a.toFixed(3)})`;
        // 등대 불빛처럼 지도에 켜지는 빛 (한국 지역의 lamp)
        if (lamp && Korea.regions[mapName]?.lamp && curMap.painted) el.style.background = 'radial-gradient(circle at var(--lx) var(--ly), rgba(255,250,212,.9) 0, rgba(255,205,98,.55) calc(var(--tile) * .45), rgba(255,176,73,0) calc(var(--tile) * 2.2)), ' + el.style.background;
    }
    wrap('updateTimeOfDay', f => function () { f(); light(); });
    wrap('applyWeatherVisual', f => function () { f(); light(); });

    /* ---------- Particles: one low resolution canvas over the map ---------- */
    const cv = $('map-fx'), g = cv.getContext('2d'), PX = 3;
    let ambient = [], raf = 0, last = 0, camera = [0, 0];
    const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
    function ambientKind() {
        const night = isNightTime(), wet = currentWeather === 'rain', windy = currentWeather === 'windy';
        if (mapName === 'lab') return null;
        if (mapName === 'underground') return { n: 16, c: ['#caa27a', '#8f6a4a'], vy: 3, vx: 2, sway: 3, a: .5 };
        if (mapName === 'deepsea') return { n: 26, c: ['#d8f6ff', '#9fe0f2'], vy: -16, vx: 0, sway: 5, a: .7, ring: true };
        if (mapName === 'polar') return { n: wet || windy ? 90 : 46, c: ['#ffffff', '#dff0ff'], vy: windy ? 26 : 18, vx: windy ? -50 : -6, sway: 6, a: .95, big: true };
        if (wet) return { n: 80, c: ['#b9d8ff', '#8fb8ec'], vy: 210, vx: -40, streak: 5, a: .6 };
        if (mapName === 'desert') return { n: windy ? 50 : 18, c: ['#f7dca4', '#e9bf7c'], vy: 3, vx: windy ? 120 : 34, streak: 0, wide: windy ? 5 : 2, a: .6 };
        const coast = mapName === 'sea' || Korea.regions[mapName]?.song === 'sea';
        if (night) return coast ? null : { n: 18, c: ['#fff6a0', '#d8ff8a'], vy: 0, vx: 0, sway: 9, blink: true, a: 1, big: true };
        if (coast) return windy ? { n: 20, c: ['#ffffff'], vy: 2, vx: -90, wide: 6, a: .4 } : null;
        const leaf = { garden: ['#ffc4dc', '#fff0f6', '#ffe08a'], pond: ['#d6f0a4', '#ffffff'], jungle: ['#a7d957', '#5f9f3c'], forest: ['#e6a23c', '#c96f2e', '#a8c454'] }[mapName] || ['#a8c454', '#d6f0a4'];
        return { n: windy ? 34 : 12, c: leaf, vy: 11, vx: windy ? -80 : -9, sway: 8, a: .9, big: true };
    }
    let kind = null;
    function resetFx() {
        kind = ambientKind();
        const box = $('map-bg');
        if (box.clientWidth) { cv.width = Math.ceil(box.clientWidth / PX); cv.height = Math.ceil(box.clientHeight / PX); }
        ambient = kind ? Array.from({ length: calm ? Math.ceil(kind.n / 4) : kind.n }, () => ({ x: rnd(0, cv.width), y: rnd(0, cv.height), p: rnd(0, 6.3), k: rnd(.6, 1.3), c: pick(kind.c) })) : [];
        camera = [view.camX, view.camY];
    }
    function frame(now) {
        raf = requestAnimationFrame(frame);
        if (!cv.offsetParent) { last = now; return; }
        const dt = Math.min(.05, (now - last) / 1000), u = view.tile / PX; last = now;
        g.clearRect(0, 0, cv.width, cv.height);
        const dx = (view.camX - camera[0]) * u, dy = (view.camY - camera[1]) * u;
        camera = [view.camX, view.camY];
        const W = cv.width, H = cv.height;
        if (kind) for (const b of ambient) {
            b.p += dt * 2 * b.k;
            b.x += (kind.vx * b.k + (kind.sway ? Math.sin(b.p) * kind.sway : 0)) * dt - dx;
            b.y += (kind.vy * b.k + (kind.blink ? Math.cos(b.p * .7) * 6 : 0)) * dt - dy;
            b.x = ((b.x % W) + W) % W; b.y = ((b.y % H) + H) % H;
            g.globalAlpha = kind.a * (kind.blink ? Math.max(0, Math.sin(b.p * 1.4)) : 1);
            g.fillStyle = b.c;
            const x = Math.round(b.x), y = Math.round(b.y), s = kind.big && b.k > .9 ? 2 : 1;
            if (kind.streak) for (let i = 0; i < kind.streak; i++) g.fillRect(x - Math.round(i * .2), y + i, 1, 1);
            else if (kind.ring && b.k > .95) { g.fillRect(x, y - 1, 1, 1); g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1); g.fillRect(x, y + 1, 1, 1); }
            else g.fillRect(x, y, kind.wide || s, s);
        }
        g.globalAlpha = 1;
    }
    raf = requestAnimationFrame(frame);
    wrap('applyWeatherVisual', f => function () { f(); resetFx(); });
    let wasNight = null;
    wrap('updateTimeOfDay', f => function () { f(); if (wasNight !== isNightTime()) { wasNight = isNightTime(); resetFx(); } });

    /* ---------- Map: name sign, footsteps, bumps ---------- */
    const sign = document.createElement('div');
    sign.id = 'map-sign';
    $('map-bg').appendChild(sign);
    let shownMap = null;
    document.addEventListener('game-map-change', e => {
        resetFx(); light();
        if ($('title-view').style.display !== 'none' && shownMap === null) return;
        if (shownMap !== e.detail) {
            sign.textContent = MAP_LABELS[e.detail];
            sign.classList.remove('show'); void sign.offsetWidth; sign.classList.add('show');
        }
        shownMap = e.detail;
        GameAudio.play(e.detail);
    });
    wrap('check', f => function (t) {
        const water = t === 6 || t === 7 || ((mapName === 'sea' || Korea.regions[mapName]) && (t === 28 || t === 29));
        GameAudio.sfx(water ? 'splash' : 'step');
        f(t);
    });
    wrap('doMove', f => function (dx, dy) {
        if (locked || isMoving) return f(dx, dy);
        f(dx, dy);
        if (locked) GameAudio.sfx('portal');
        else if (!isMoving) GameAudio.sfx('bump');
    });
    new ResizeObserver(() => { measureView(); updateVisualPos(); resetFx(); }).observe($('map-bg'));

    /* ---------- Battle: curtain, music, hits, capture ---------- */
    const curtain = document.createElement('div');
    curtain.id = 'battle-curtain';
    curtain.innerHTML = '<i></i>'.repeat(9);
    document.body.appendChild(curtain);
    const behindCurtain = track => f => function (...args) {
        locked = true; stopAllMovement();
        GameAudio.play(track(args)); GameAudio.sfx('encounter');
        curtain.className = 'close';
        setTimeout(async () => {
            f(...args);
            if (mapName === 'pond') PondView.stage(field, args[0]);
            if (mapName === 'garden') GardenView.stage(field, curA);
            // Give the painted scene a moment to load, then open the curtain either way.
            await Promise.race([FieldView.stage(field, curA, { gold: isShinyBattle, rare: isBossEncounter }), new Promise(ok => setTimeout(ok, 900))]);
            curtain.className = 'open';
            setTimeout(() => { curtain.className = ''; }, 420);
        }, 430);
    };
    wrap('battle', behindCurtain(([name]) => animalDB[name]?.isBoss ? 'boss' : 'battle'));
    wrap('startWrongReview', f => function () {
        f();
        if ($('battle-view').style.display === 'flex') {
            // The review can be opened from the map, so it needs the same staging as a normal battle.
            document.querySelector('.battle-field').className = 'battle-field ' + (mapName === 'lab' ? 'garden' : mapName);
            if (mapName === 'pond') PondView.stage(field, curA);
            if (mapName === 'lab' || mapName === 'garden') GardenView.stage(field, curA);
            FieldView.stage(field, curA, { intro: false });
            $('msg-box-battle').classList.add('split');
            $('quiz-box').style.display = 'grid';
            $('enemy-hp-panel').style.display = $('player-hp-panel').style.display = 'block';
            GameAudio.play('battle');
        }
    });
    wrap('exitB', f => function () { f(); GameAudio.play(mapName); });

    const field = document.querySelector('.battle-field');
    function popText(text, cls) {
        const d = document.createElement('div');
        d.className = 'pop-text ' + cls; d.textContent = text;
        field.appendChild(d); setTimeout(() => d.remove(), 900);
    }
    function sparks(cls, n) {
        const box = $('enemy-sprite').getBoundingClientRect(), base = field.getBoundingClientRect();
        for (let i = 0; i < n; i++) {
            const d = document.createElement('i'), a = i / n * Math.PI * 2, r = box.width * rnd(.45, .8);
            d.className = 'spark ' + cls;
            d.style.cssText = `left:${box.left - base.left + box.width / 2}px;top:${box.top - base.top + box.height / 2}px;--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r}px`;
            field.appendChild(d); setTimeout(() => d.remove(), 700);
        }
    }
    wrap('ans', f => function (i) {
        const before = hp, right = i === currentBattleQuizzes[stg]?.a;
        f(i);
        GameAudio.sfx(right ? 'correct' : 'wrong');
        if (right) {
            setTimeout(() => GameAudio.sfx('hit'), 120);
            popText('-' + (before - hp), 'damage'); sparks('hit', 10); FieldView.hit();
        } else {
            field.classList.remove('recoil'); void field.offsetWidth; field.classList.add('recoil');
        }
    });
    wrap('useItem', f => function (item) {
        const works = checkItemEffective(item, curA);
        f(item);
        GameAudio.sfx(works ? 'toss' : 'wrong');
        if (works) (FieldView.beats() || [1050]).forEach(ms => setTimeout(() => GameAudio.sfx('shake'), ms));
    });
    wrap('res', f => function (won) {
        f(won);
        GameAudio.sfx(won ? 'caught' : 'flee');
        if (!won) return;
        const img = document.createElement('img');
        img.className = 'result-animal' + (isShinyBattle ? ' shiny-enemy' : '');
        img.src = `static/${fullFileMap[curA]}`; img.alt = curA;
        $('result-msg').prepend(img);
    });
    wrap('runAway', f => function (e) { f(e); GameAudio.sfx('flee'); });
    wrap('gainExp', f => function (n) { const lv = pLevel; f(n); if (pLevel > lv) setTimeout(() => GameAudio.sfx('levelup'), 750); });
    wrap('openPokedex', f => function () { f(); GameAudio.sfx('open'); });
    wrap('showEnding', f => function (...a) { f(...a); GameAudio.play('title'); });
    wrap('closeEnding', f => function (...a) { f(...a); GameAudio.play(mapName); });
    // A new game clears storage; keep the player's sound choice.
    wrap('_startFromTitle', f => function (isNew) { f(isNew); GameAudio.save(); shownMap = null; setTimeout(() => document.dispatchEvent(new CustomEvent('game-map-change', { detail: mapName })), 600); });

    // Item pickups share the message box, so listen for them there.
    wrap('msg', f => function (t) { f(t); if (/주웠다|주겠네|드리지|가져가게/.test(t)) GameAudio.sfx('item'); });
})();
