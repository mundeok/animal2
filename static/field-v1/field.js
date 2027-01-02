// GPT's painted habitats in the real game: maps, walking, wild encounters and catching.
// Only what is seen changes. Encounter chances, quizzes, catch rolls and saves stay in index.html.
// Drawing comes from static/atlas-v1/art.js and static/catch-v1/effects.js; positions come from layout.js.
const FieldView = (() => {
    const areas = Object.fromEntries(FieldLayout.map(r => [r.id, r]));
    const TRAIL = ['garden', 'pond', 'desert', 'polar', 'sea', 'deepsea', 'jungle', 'forest'];
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

    /* ---------- Pictures ---------- */
    const pictures = new Map();
    function load(src) {
        let task = pictures.get(src);
        if (!task) {
            task = new Promise((done, fail) => {
                const img = new Image();
                img.onload = () => done(img);
                img.onerror = () => { pictures.delete(src); fail(new Error('Picture failed: ' + src)); };
                img.src = src;
            });
            task.catch(() => {});
        }
        pictures.delete(src); pictures.set(src, task);   // newest last
        if (pictures.size > 14) pictures.delete(pictures.keys().next().value);
        return task;
    }
    const timing = gold => { const beats = [720, 1200, gold ? 2010 : 1680]; return { beats, reveal: beats[2] + 430 }; };
    const art = atlasArt(Atlas, make, load), fx = catchArt(make, art, { timing });

    /* ---------- Map ----------
       The painting and its walking grid are only ever used together. Until the painting has loaded,
       index.html keeps the original tiles and obstacles. The garden map stays with GardenView. */
    const maps = {};
    function preload(name) {
        const r = areas[name];
        if (!r) return Promise.resolve();
        if (maps[name]) return ArtQueue.settle(maps[name]);
        const img = maps[name] = name === 'garden' ? GardenView.load() : new Image();
        if (name !== 'garden') { img.alt = ''; img.className = 'field-landscape'; }
        img.addEventListener('load', () => arrived(name));
        img.addEventListener('error', () => { delete maps[name]; if (name === 'garden') img.removeAttribute('src'); });
        if (name !== 'garden') img.src = r.map;
        return ArtQueue.settle(img);
    }
    // A slow network can finish after the map has opened. Redraw at the first moment nothing else is going on.
    function arrived(name) {
        if (mapName !== name || curMap.painted) return;
        const title = document.getElementById('title-view').style, onTitle = title.display !== 'none' && title.opacity !== '0';
        if (!onTitle && !locked && !isMoving && document.getElementById('map-view').style.display !== 'none') draw();
        else setTimeout(() => arrived(name), 200);
    }
    function prepare(name, map) {
        preload(name);
        const at = TRAIL.indexOf(name), r = areas[name];
        const next = name === 'lab' ? ['garden'] : name === 'garden' ? ['underground', 'pond'] : at > 0 ? [TRAIL[at - 1], TRAIL[(at + 1) % TRAIL.length]] : [];
        // This map first, then its encounter scenes, and the neighbours last.
        ArtQueue.plan([() => preload(name), ...Object.values(r?.scenes || {}).map(src => () => load(src)), ...next.map(n => () => preload(n))]);
        if (name === 'garden' || !maps[name] || map.painted) return;
        if (!maps[name].complete || !maps[name].naturalWidth) return;
        r.tiles.forEach((row, y) => [...row].forEach((c, x) => { map[y][x] = parseInt(c, 36); }));
        map.painted = true;
    }
    function paint(grid, name, map) {
        if (name === 'garden' || !maps[name] || !map.painted) return false;
        PondView.prepareExplorers();
        grid.appendChild(maps[name]);
        map.forEach((row, y) => row.forEach((tile, x) => {
            if (![5, 10, 26].includes(tile)) return;
            const exit = document.createElement('div');
            exit.className = tile === 26 ? 'field-ladder' : 'pond-exit';
            exit.style.gridArea = `${y + 1} / ${x + 1}`;
            if (tile !== 26) exit.style.backgroundImage = `url('static/garden-gpt-v2/portal-${tile === 5 ? 0 : 1}.png')`;
            grid.appendChild(exit);
        }));
        return true;
    }
    // Trees and big leaves, traced on a 768 by 640 view: [base line, x, y, x, y, ...]. Drawn again in front of the explorer.
    const covers = {};
    function scenery(name) {
        if (!covers[name]) covers[name] = (art.foreground[name] || []).map(([base, ...p]) => {
            const points = []; for (let i = 0; i < p.length; i += 2) points.push([p[i] / 32, p[i + 1] / 32]);
            const xs = points.map(q => q[0]), ys = points.map(q => q[1]);
            const left = Math.min(...xs), top = Math.min(...ys), w = Math.max(...xs) - left, h = Math.max(...ys) - top;
            return { left, top, w, h, foot: base / 32 + .06, base: base / 32, points, image: areas[name].map, style: {
                clipPath: `polygon(${points.map(([x, y]) => `${((x - left) / w * 100).toFixed(2)}% ${((y - top) / h * 100).toFixed(2)}%`).join(',')})`,
                backgroundSize: `${24 / w * 100}% ${20 / h * 100}%`,
                backgroundPosition: `${left / (24 - w) * 100}% ${top / (20 - h) * 100}%`, imageRendering: 'auto'
            } };
        });
        return covers[name].slice();
    }
    function inside(points, x, y) {
        let hit = false;
        for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
            const [a, b] = points[i], [c, d] = points[j];
            if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) hit = !hit;
        }
        return hit;
    }
    const marker = document.createElement('i');
    marker.id = 'field-marker';
    function place(name, map, x, y) {
        const player = document.getElementById('player'), list = map.painted && covers[name] || [];
        let face = false, body = false;
        for (const c of list) {
            const foot = y + .84;
            if (foot > c.base || c.base - foot > 6.3) continue;
            if (inside(c.points, x + .5, foot - .875)) face = true;
            if (inside(c.points, x + .5, foot - .417)) body = true;
        }
        const state = face ? 'face' : body ? 'body' : '';
        if ((player.dataset.behind || '') !== state) { if (state) player.dataset.behind = state; else delete player.dataset.behind; }
        if (state && !marker.isConnected) document.getElementById('map-bg').appendChild(marker);
        marker.hidden = !state;
        const sub = name === 'deepsea' && map.painted;
        if (sub !== (player.dataset.ride === 'sub')) { if (sub) player.dataset.ride = 'sub'; else delete player.dataset.ride; }
        if (sub) rideSub(player);
    }
    let hull = null, rider = '';
    async function rideSub(player) {
        if (rider === playerChar) return;
        rider = playerChar;
        if (!hull) { hull = make(288, 192); hull.id = 'field-sub'; player.appendChild(hull); }
        try {
            const [img, face] = await Promise.all([load('static/deepsea-v1/sub.webp'), art.sheet('static/eco-v1/portraits.webp')]);
            const g = hull.getContext('2d'); g.clearRect(0, 0, 288, 192); g.imageSmoothingEnabled = false;
            art.pod(g, img, face, 144, 96, 288, playerChar === 'girl', false);
        } catch (_) { rider = ''; }
    }

    /* ---------- Walking: alternate feet, a light bob, and dust, ripples or bubbles behind ---------- */
    let trail = null, strides = 0;
    function step(ratio, dir, tile) {
        const player = document.getElementById('player');
        const phase = strides + ratio, sub = player.dataset.ride === 'sub';
        const wet = tile === 6 && mapName !== 'deepsea' || tile === 7 || (mapName === 'sea' || Korea.regions[mapName]) && (tile === 28 || tile === 29);
        const beat = Math.sin(Math.PI * phase), swim = player.dataset.pondFoot === 'swim';
        player.style.setProperty('--bob', sub || swim ? beat * 3 / 48 : -4 / 48 * beat * beat);
        if (dir === 1 || dir === 2) player.style.setProperty('--flip', dir === 1 ? -1 : 1);
        if (!trail) { trail = make(192, 192); trail.id = 'field-trail'; }
        if (trail.parentNode !== player) player.prepend(trail);
        const g = trail.getContext('2d'), c = 48, X = 96, Y = 72 + c * .84, dx = [0, -1, 1, 0][dir], dy = [1, 0, 0, -1][dir];
        g.clearRect(0, 0, 192, 192);
        if (sub) for (let i = 0; i < 4; i++) {
            const f = (phase * .53 + i * .25) % 1;
            g.beginPath(); g.arc(X - dx * (38 + 35 * f) + 5 * Math.sin(8 * f), Y - 19 - dy * (24 + 29 * f) - 20 * f, 4 - 3 * f, 0, 7); g.fillStyle = '#cbffffba'; g.fill();
        } else {
            const f = phase % 1, side = Math.floor(phase) % 2 ? 1 : -1;
            g.globalAlpha = 1 - f;
            if (wet) art.ripple(g, X - dx * 32 * f, Y - dy * 32 * f, 52 * (.64 + .84 * f));
            else if (mapName !== 'lab') for (let i = 0; i < 3; i++) {
                const d = 12 + f * (22 + i * 7), spread = side * (9 + i * 5), size = 6 - 3 * f;
                g.fillStyle = i ? '#fff7db' : '#ffefaf';
                g.fillRect(Math.round(X - dx * d + dy * spread), Math.round(Y - dy * d - dx * spread - 12 * f), size, size);
            }
            g.globalAlpha = 1;
        }
        return 1 + Math.floor(phase * 2 + .001) % 4;
    }
    const stepped = () => { strides = (strides + 1) % 200; };
    function rest() {
        document.getElementById('player').style.removeProperty('--bob');
        if (trail) trail.getContext('2d').clearRect(0, 0, 192, 192);
    }

    /* ---------- Encounters ---------- */
    const INTRO = 1450, ROLL = 2500;     // index.html decides the catch 2.5 seconds after the throw
    const canvas = make(960, 640);
    canvas.id = 'field-scene'; canvas.setAttribute('aria-hidden', 'true');
    let session = 0, now = null, raf = 0;
    const live = () => !!now;
    function find(name) {
        const korea = Korea.regions[mapName];      // 한국 지역에는 선 자리에 따라 장면이 달라지는 곳이 있다
        if (korea?.at && korea.animals.includes(name)) return [areas[mapName], korea.at(name, curMap[py][px])];
        for (const r of [areas[mapName], ...FieldLayout]) { const a = r?.actors.find(a => a.name === name); if (a) return [r, a]; }
        return null;
    }
    const shape = field => Math.round(Math.max(.75, Math.min(3.6, field.clientWidth / field.clientHeight)) * 640);
    // Returns a promise that settles when the scene can be seen. The old sprites stay if a picture is missing.
    async function stage(field, name, { gold = false, rare = false, intro = true } = {}) {
        leave(field);
        const id = ++session, hit = find(name);
        if (!hit) return;
        const [r, a] = hit, girl = playerChar === 'girl', night = isNightTime() && !['underground', 'deepsea'].includes(r.id);
        try {
            const width = shape(field), p = await fx.prepare(r, a, girl, night, gold, width);
            if (id !== session) return;
            canvas.width = width;
            if (canvas.parentNode !== field) field.prepend(canvas);
            now = { field, p, r, a, girl, night, gold, width, special: (gold || rare) && intro && !calm.matches, start: 0, tool: -1, jolt: 0 };
            field.classList.add('field-live'); measure();
            render(performance.now());
            loop();
        } catch (e) { console.warn(e.message); }
    }
    // The invisible sprite box keeps its jobs: tapping to run away, sparks and damage numbers.
    function measure() {
        const { field, p } = now, foe = document.getElementById('enemy-sprite');
        const box = { left: (p.x - p.w / 2) / p.S, top: (p.y - p.h) / 256, width: p.w / p.S, height: p.h / 256 };
        for (const k in box) foe.style[k] = box[k] * 100 + '%';
        foe.style.right = foe.style.bottom = 'auto';
        field.style.setProperty('--field-x', p.x / p.S * 100 + '%');
        field.style.setProperty('--field-top', Math.max(14, (p.y - p.h) / 256 * 100) + '%');
    }
    function render(t) {
        const s = now, { reveal } = timing(s.gold);
        if (!s.start) s.start = t;
        if (s.tool >= 0) {
            let at = s.done === undefined ? Math.min(reveal - 1, (t - s.thrown) * reveal / ROLL) : reveal + t - s.done;
            if (calm.matches) at = s.done === undefined ? 600 : reveal + 1200;
            at = Math.min(at, reveal + 1200);
            fx.render(canvas, s.p, s.tool, !!s.won, at);
            return !calm.matches && (s.done === undefined || at < reveal + 1200);
        }
        const time = t - s.start, x = s.p.x, hurt = t - s.jolt;
        if (s.jolt && hurt < 420 && !calm.matches) s.p.x += 7 * Math.sin(hurt / 24) * (1 - hurt / 420);
        fx.render(canvas, s.p, 0, false, -1, s.special && time < INTRO ? time / INTRO : null, calm.matches ? null : time);
        s.p.x = x;
        return !calm.matches;
    }
    function loop() {
        cancelAnimationFrame(raf);
        let last = 0;
        raf = requestAnimationFrame(function frame(t) {
            if (!now) return;
            const fast = now.tool >= 0 || now.special && t - now.start < INTRO || t - now.jolt < 420;
            if (t - last >= (fast ? 15 : 45)) { last = t; if (!render(t)) return; }
            raf = requestAnimationFrame(frame);
        });
    }
    const TOOLS = ['포충망', '낚싯대', '물고기 떡밥', '특제 영양식', '마스터 포충망'];
    function toss(item) {
        if (!now) return;
        Object.assign(now, { tool: TOOLS.indexOf(item), thrown: performance.now(), done: undefined });
        loop();
    }
    // When the thrown tool shakes, in milliseconds after the throw.
    function beats() {
        if (!now || now.tool < 0) return null;
        const { beats, reveal } = timing(now.gold);
        return beats.map(b => b * ROLL / reveal);
    }
    function outcome(won) {
        if (!now) return 0;
        Object.assign(now, { won, done: performance.now() });
        loop();
        return calm.matches ? 0 : 620;      // time to show the stars before the result card
    }
    function hit() { if (now) { now.jolt = performance.now(); loop(); } }
    function leave(field = now?.field) {
        session++; now = null; cancelAnimationFrame(raf);
        if (!field) return;
        field.classList.remove('field-live');
        const foe = document.getElementById('enemy-sprite');
        ['left', 'top', 'width', 'height', 'right', 'bottom'].forEach(k => { foe.style[k] = ''; });
    }
    let turning = 0;
    const watcher = new ResizeObserver(() => {
        clearTimeout(turning);
        turning = setTimeout(async () => {
            const s = now; if (!s || !s.field.clientHeight) return;
            const width = shape(s.field); if (width === s.width) return;
            try {
                const p = await fx.prepare(s.r, s.a, s.girl, s.night, s.gold, width);
                if (now !== s) return;
                s.p = p; s.width = canvas.width = width; measure(); render(performance.now());
            } catch (_) { /* keep the stretched scene */ }
        }, 120);
    });
    addEventListener('DOMContentLoaded', () => watcher.observe(document.querySelector('.battle-field')));
    const icon = item => fx.icon(TOOLS.indexOf(item));

    return { areas, preload, prepare, paint, scenery, place, step, stepped, rest, stage, toss, beats, outcome, hit, leave, live, icon };
})();
