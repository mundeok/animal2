/* 실시간 대결의 연결. 화면을 모르고, 서버는 net(claim, set, get, watch, waiting)으로만 다룬다. 학생용 net은 index.html의 _duelNet이다.
   두 기기는 고른 기술만 주고받고 같은 씨앗으로 각자 계산한다. 그래서 모든 난수는 rng에서 같은 순서로 꺼내야 한다.
   문서는 두 개다. 방 주인은 방 번호 문서만, 손님은 match 문서만 써서 서로의 글을 덮지 않는다. */
const TeamLive = (() => {
    const BIG_LIMIT = 3, TURN = 20, LOST = 45000, ANSWER = 12000;
    const fail = why => Object.assign(new Error(why), { why });
    const inTime = (p, ms, why = 'offline') => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(fail(why)), ms); })]).finally(() => clearTimeout(t)); };
    const word = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
    function rng(seed) {
        let s = seed | 0;
        return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    }

    function session(net, card) {
        const my = { room: '', ...card, cid: word(12), match: '', seed: 0, joined: '', round: 0, acts: [], last: [], gone: false };
        let path = '', peer = null, off = null, seat = 0, at = 0, dirty = false, writing = null, closed = false;
        const waiting = new Set();
        const check = () => { for (const w of [...waiting]) w(); };
        // test가 값을 돌려줄 때까지 기다린다. undefined면 계속 기다리고, 시간이 다 되면 null이다.
        const until = (test, ms) => new Promise(done => {
            const end = v => { clearTimeout(t); waiting.delete(look); done(v); };
            const look = () => { const v = test(); if (v !== undefined) end(v); };
            const t = ms && setTimeout(() => end(null), ms);
            waiting.add(look); look();
        });
        const listen = id => { off = net.watch(id, d => { if (closed || !d) return; if (!seat && my.joined && d.cid !== my.joined) return; peer = d; check(); }, e => console.warn('실시간 대결 연결 끊김:', e)); };
        // 한 문서에는 한 번에 하나씩만 쓴다. 쓰는 동안 바뀐 것은 끝난 뒤 한꺼번에 보낸다.
        function flush() {
            dirty = true;
            return writing ||= (async () => {
                let tries = 0;
                while (dirty) {
                    dirty = false;
                    try { await net.set(path, { ...my, acts: [...my.acts], last: [...my.last] }); tries = 0; }
                    catch (e) { if (++tries > 4) { console.warn('실시간 대결 보내기 실패:', e); break; } dirty = true; await new Promise(r => setTimeout(r, 700 * tries)); }
                }
                writing = null;
            })();
        }
        const acts = () => peer.round === my.round ? peer.acts : peer.round === my.round + 1 ? peer.last : [];
        const left = () => closed || peer?.gone;

        return {
            cid: my.cid, get seat() { return seat; }, get peer() { return peer; },
            rng: () => rng(my.seed + my.round * 7919),
            // 방을 만들고 번호를 돌려준다.
            async host() {
                my.match = word(16); my.seed = crypto.getRandomValues(new Int32Array(1))[0];
                for (let n = 0; n < 6; n++) {
                    path = String(1000 + Math.floor(Math.random() * 9000));
                    if (!await inTime(net.claim(path, { ...my }), ANSWER)) continue;    // 누가 쓰고 있는 번호
                    if (closed) { my.gone = true; flush(); throw fail('closed'); }
                    listen(my.match);
                    return path;
                }
                throw fail('offline');
            },
            // 친구가 들어올 때까지 기다린다. 그만두면 null이다.
            async guest() {
                const g = await until(() => left() ? null : peer || undefined);
                if (g) { my.joined = g.cid; flush(); }
                return g;
            },
            async join(code, ms = 15000, known = null) {
                seat = 1; my.room = '';
                const h = known || await inTime(net.get(code), ANSWER);    // 랜덤 대결은 목록에서 이미 읽었다
                if (!h || h.gone || !h.match) throw fail('none');
                if (h.joined) throw fail('full');
                Object.assign(my, { match: h.match, seed: h.seed });
                if (!await inTime(net.claim(h.match, { ...my }), ANSWER)) throw fail('full');
                path = h.match;    // 내가 차지한 뒤에만 쓴다
                if (closed) { my.gone = true; flush(); throw fail('closed'); }
                listen(code);
                const ok = await until(() => left() ? 'none' : peer?.joined ? (peer.joined === my.cid ? 'ok' : 'full') : undefined, ms);
                if (ok !== 'ok') { this.leave(); throw fail(ok || 'none'); }
                return peer;
            },
            send(act) { my.acts.push(act); flush(); },
            // 친구의 다음 선택. 나갔거나 오래 소식이 없으면 null이다.
            async next() {
                const a = await until(() => acts().length > at ? acts()[at] : left() ? null : undefined, LOST);
                if (a !== null) at++;
                return a;
            },
            // 같은 팀으로 한 판 더. 친구도 누르면 true, 나가면 false다.
            async again() {
                my.last = my.acts; my.acts = []; my.round++; at = 0; flush();
                return await until(() => left() ? false : peer.round >= my.round || undefined, 60000) || false;
            },
            leave() {
                if (closed) return;
                closed = true; off?.(); check();
                if (path) { my.gone = true; flush(); }
            }
        };
    }

    /* 랜덤 대결: 같은 반에서 열린 방이 보이면 아무 방에나 들어가고, 없으면 자기 방을 연다. 방만 여럿 열려 있으면 먼저 연 절반은 기다리고, 늦게 연 절반이 방을 닫고 찾아간다.
       목록의 순서로 짝을 정하면 한 반이 동시에 누를 때 순서가 계속 밀려 아무도 못 만난다(30명 시험에서 확인). 그래서 기다리는 쪽 가운데 무작위로 고른다. */
    const SEARCH = 15, STALE = 25000;
    function finder(net, card, room) {
        const tried = new Set(), wakes = new Set();
        let now = null, closed = false, rows = null, broken = null, floor = 0;
        const wake = () => { for (const w of [...wakes]) w(); };
        // 꺼진 기기가 남긴 오래된 방은 뺀다. 기기 시계는 믿지 않고 방끼리 서버 시각을 견준다.
        const open = () => {
            const line = (rows || []).filter(r => r.at > floor && !tried.has(r.cid)), last = Math.max(...line.map(r => r.at));
            return line.filter(r => r.at > last - STALE).sort((a, b) => a.at - b.at);
        };
        // 조건이 맞거나 시간이 다 될 때까지 기다린다.
        const pause = (ms, test = () => false) => new Promise((done, no) => {
            const look = () => { if (broken) end(no, broken); else if (closed || test()) end(done); };
            const end = (f, v) => { clearTimeout(t); wakes.delete(look); f(v); }, t = setTimeout(() => end(done), Math.max(0, ms));
            wakes.add(look); look();
        });
        async function visit() {
            const line = open(), to = line[Math.floor(Math.random() * Math.ceil(line.length / 2))], s = now = session(net, card), from = Date.now();
            tried.add(to.cid);
            try { return { session: s, peer: await s.join(to.id, 4000, to) }; }
            catch (e) {
                s.leave(); if (e.why === 'offline') throw e;
                if (Date.now() - from > 4000) floor = Math.max(floor, to.at);    // 주인이 대답하지 않는 방. 그보다 오래된 방도 마찬가지다.
                return null;
            }
        }
        async function host(end) {
            const s = now = session(net, { ...card, room });
            tried.add(s.cid);
            await s.host();
            let guest; s.guest().then(g => { guest = g; wake(); });    // 들어왔다가 바로 나갔으면 null
            // 먼저 연 친구까지 움직이면 서로 엇갈린다. 그래도 6초가 지나면 남은 방을 찾아간다.
            const from = Date.now(), move = () => { const mine = rows.find(r => r.cid === s.cid)?.at || Infinity, line = open(), older = line.filter(r => r.at < mine).length; return older && older >= (line.length + 1) / 2 || line.length && Date.now() - from > 6000; };
            do await pause(Math.min(end - Date.now(), 1500 + Math.random() * 2000), () => guest !== undefined); while (guest === undefined && !closed && !move() && Date.now() < end);
            // 닫기 직전에 손님이 들어왔으면 그 친구와 겨룬다.
            if (guest === undefined && s.peer) guest = await s.guest();
            if (guest) return { session: s, peer: guest };
            s.leave(); return null;
        }
        return {
            // 15초 동안 찾지 못하면 null이다.
            async find() {
                const end = Date.now() + SEARCH * 1000, off = net.waiting(room, r => { rows = r; wake(); }, e => { broken = e; wake(); });
                try {
                    await pause(SEARCH * 1000, () => rows);
                    while (!closed && Date.now() < end) {
                        // 동시에 누른 친구들이 모두 방을 열지 않게 잠깐 살펴본다.
                        if (!open().length) await pause(Math.random() * 1000, () => open().length);
                        if (closed) break;
                        const hit = open().length ? await visit() : await host(end);
                        if (hit && !closed) return hit;
                    }
                    return null;
                } finally { off(); }
            },
            leave() { closed = true; wake(); now?.leave(); }
        };
    }
    return { BIG_LIMIT, TURN, SEARCH, rng, session, finder };
})();
if (typeof module !== 'undefined') module.exports = TeamLive;
