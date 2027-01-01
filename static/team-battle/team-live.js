/* 실시간 대결의 연결. 화면을 모르고, 서버는 net(claim, set, get, watch)으로만 다룬다. 학생용 net은 index.html의 _duelNet이다.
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
        const my = { ...card, cid: word(12), match: '', seed: 0, joined: '', round: 0, acts: [], last: [], gone: false };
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
            get seat() { return seat; }, get peer() { return peer; },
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
            async join(code) {
                seat = 1;
                const h = await inTime(net.get(code), ANSWER);
                if (!h || h.gone || !h.match) throw fail('none');
                if (h.joined) throw fail('full');
                Object.assign(my, { match: h.match, seed: h.seed }); path = h.match;
                if (!await inTime(net.claim(path, { ...my }), ANSWER)) throw fail('full');
                listen(code);
                const ok = await until(() => left() ? 'none' : peer?.joined ? (peer.joined === my.cid ? 'ok' : 'full') : undefined, 15000);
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
    return { BIG_LIMIT, TURN, rng, session };
})();
if (typeof module !== 'undefined') module.exports = TeamLive;
