/* Original chiptune music and effects, synthesised in the browser (no audio files). */
const GameAudio = (() => {
    const KEY = 'remaster_sound';
    let on = true, ctx = null, master, music, sfxBus, noiseBuf, timer = null, song = null, step = 0, nextAt = 0;
    try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}

    const MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10], DORIAN = [0, 2, 3, 5, 7, 9, 10];
    // lead: eighth notes as scale degrees (1-9, a-e = 10-14), '-' holds, '.' rests. chords: one degree per bar.
    const SONGS = {
        title:       { bpm: 112, root: 60, scale: MAJOR, wave: 'square', chords: '1564', lead: '5-35 8-7-.5-2 5-6-.6-8 a-9-86-5 4---.' },
        lab:         { bpm: 96,  root: 62, scale: MAJOR, wave: 'triangle', chords: '1425', lead: '3.5.3.1.4.6.4.1.2.4.6.8.7.5.2...' },
        garden:      { bpm: 118, root: 67, scale: MAJOR, wave: 'square', chords: '1451', lead: '5.35.8.56.46.a.87.57.9.7' + '8.5.3...' },
        underground: { bpm: 84,  root: 50, scale: MINOR, wave: 'triangle', chords: '1171', lead: '1...3.2.1...5...7...9.8.5...3...' },
        pond:        { bpm: 92,  root: 65, scale: MAJOR, wave: 'triangle', chords: '1645', lead: '3-5-8-5-6-8-a-8-4-6-8-6-5-7-9-7-' },
        desert:      { bpm: 104, root: 57, scale: [0, 1, 4, 5, 7, 8, 10], wave: 'square', chords: '1212', lead: '1-2-3-2-4-32-2-.5-6-54-3-2-1---.' },
        polar:       { bpm: 80,  root: 69, scale: MAJOR, wave: 'sine', chords: '1536', lead: '8---5---9---7---a---7---8-----..' },
        sea:         { bpm: 108, root: 64, scale: MAJOR, wave: 'square', chords: '1465', lead: '5-.5 6-5-8-.8 9-8-6-.6 8-6-5-.4 2---' },
        deepsea:     { bpm: 72,  root: 57, scale: DORIAN, wave: 'sine', chords: '1417', lead: '1-5-9-8-4-8---.1-5-7-5-7-4-2---.' },
        jungle:      { bpm: 122, root: 62, scale: DORIAN, wave: 'square', chords: '1141', lead: '1.13.5.41.13.7.54.46.8.65.3.1...' },
        forest:      { bpm: 100, root: 60, scale: DORIAN, wave: 'triangle', chords: '1743', lead: '5-3-1-3-7-4-2-4-8-6-4-6-7-5-3---' },
        battle:      { bpm: 150, root: 57, scale: MINOR, wave: 'square', chords: '1167', lead: '1.13.15.1.13.18.6.68.6a.7.79.7b.' },
        boss:        { bpm: 164, root: 52, scale: MINOR, wave: 'sawtooth', chords: '1615', lead: '1.18.171.6.6a.686.1.18.1a1.5.7.9.' }
    };
    Object.values(SONGS).forEach(s => { s.lead = s.lead.replace(/ /g, '').padEnd(32, '.').slice(0, 32); });

    function init() {
        if (ctx) return true;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC();
        master = ctx.createGain(); master.gain.value = on ? .5 : 0; master.connect(ctx.destination);
        music = ctx.createGain(); music.gain.value = .32; music.connect(master);
        sfxBus = ctx.createGain(); sfxBus.gain.value = .6; sfxBus.connect(master);
        noiseBuf = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        return true;
    }
    function tone(bus, type, freq, at, len, vol, slideTo) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type; o.frequency.setValueAtTime(freq, at);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, at + len);
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(vol, at + .008);
        g.gain.exponentialRampToValueAtTime(.0008, at + len);
        o.connect(g); g.connect(bus); o.start(at); o.stop(at + len + .02);
    }
    function noise(bus, at, len, vol, cutoff) {
        const n = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
        n.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = cutoff;
        g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.0008, at + len);
        n.connect(f); f.connect(g); g.connect(bus); n.start(at); n.stop(at + len);
    }
    const hz = m => 440 * 2 ** ((m - 69) / 12);
    const degree = (s, n) => s.root + s.scale[(n - 1) % 7] + 12 * Math.floor((n - 1) / 7);

    function schedule() {
        if (!song || !ctx || ctx.state !== 'running') return;
        const s = SONGS[song], eighth = 30 / s.bpm;
        if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + .05;
        while (nextAt < ctx.currentTime + .3) {
            const i = step % 32, bar = Math.floor(i / 8), beat = i % 8, chord = Number(s.chords[bar]);
            const c = s.lead[i];
            if (c !== '.' && c !== '-') {
                let len = 1; while (s.lead[i + len] === '-') len++;
                tone(music, s.wave, hz(degree(s, parseInt(c, 16)) + (s.root < 60 ? 12 : 0)), nextAt, eighth * len * .95, s.wave === 'square' || s.wave === 'sawtooth' ? .16 : .34);
            }
            const fast = song === 'battle' || song === 'boss';
            if (fast || beat % 4 === 0) tone(music, 'triangle', hz(degree(s, chord) - 24 + (fast && beat % 2 ? 12 : 0)), nextAt, eighth * (fast ? .8 : 3), .42);
            if (!fast && beat % 2 === 1) tone(music, 'sine', hz(degree(s, chord + [0, 2, 4, 2][(beat - 1) / 2])), nextAt, eighth * 1.6, .11);
            if (s.bpm > 100) noise(music, nextAt, .035, beat % 4 === 2 ? .2 : .06, beat % 4 === 2 ? 1800 : 7000);
            nextAt += eighth; step++;
        }
    }
    function play(name) {
        name = globalThis.Korea?.regions[name]?.song || name;
        if (song === name) return;
        song = SONGS[name] ? name : null; step = 0; nextAt = 0;
    }

    const FX = {
        select: t => tone(sfxBus, 'square', 880, t, .06, .16),
        open: t => { tone(sfxBus, 'square', 523, t, .06, .16); tone(sfxBus, 'square', 784, t + .06, .09, .16); },
        step: t => noise(sfxBus, t, .045, .1, 900),
        splash: t => noise(sfxBus, t, .12, .14, 1500),
        bump: t => tone(sfxBus, 'triangle', 130, t, .09, .35, 70),
        portal: t => tone(sfxBus, 'sine', 260, t, .45, .3, 1040),
        item: t => [784, 988, 1319].forEach((f, i) => tone(sfxBus, 'square', f, t + i * .07, .12, .14)),
        encounter: t => { for (let i = 0; i < 8; i++) tone(sfxBus, 'square', i % 2 ? 660 : 440, t + i * .055, .055, .18); },
        correct: t => { tone(sfxBus, 'square', 988, t, .09, .18); tone(sfxBus, 'square', 1319, t + .09, .22, .18); },
        wrong: t => { tone(sfxBus, 'sawtooth', 196, t, .16, .16); tone(sfxBus, 'sawtooth', 147, t + .15, .28, .16); },
        hit: t => { noise(sfxBus, t, .16, .5, 700); tone(sfxBus, 'square', 220, t, .14, .2, 60); },
        toss: t => tone(sfxBus, 'triangle', 300, t, .4, .35, 1200),
        shake: t => [0, .5, 1].forEach(d => tone(sfxBus, 'triangle', 330, t + d, .12, .3, 220)),
        caught: t => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(sfxBus, 'square', f, t + i * .1, i === 6 ? .5 : .13, .17)),
        flee: t => tone(sfxBus, 'square', 520, t, .3, .14, 130),
        levelup: t => [392, 523, 659, 784, 1047].forEach((f, i) => tone(sfxBus, 'square', f, t + i * .08, i === 4 ? .5 : .1, .16))
    };
    function sfx(name) {
        if (!on || !ctx || ctx.state !== 'running') return;
        FX[name](ctx.currentTime + .005);
    }
    function unlock() {
        if (!on || !init()) return;
        if (ctx.state !== 'running') ctx.resume().catch(() => {});
        if (!timer) timer = setInterval(schedule, 90);
    }
    function save() { try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {} }
    function toggle() {
        on = !on; save();
        if (on) unlock();
        if (ctx) master.gain.setTargetAtTime(on ? .5 : 0, ctx.currentTime, .03);
        return on;
    }
    // Browsers only allow sound after the first touch or key press.
    ['pointerdown', 'keydown'].forEach(type => window.addEventListener(type, unlock, { capture: true }));
    document.addEventListener('visibilitychange', () => {
        if (!ctx) return;
        if (document.hidden) ctx.suspend(); else if (on) ctx.resume().catch(() => {});
    });
    window.addEventListener('pagehide', save);
    return { play, sfx, toggle, save, isOn: () => on, current: () => song, state: () => ctx ? ctx.state : 'none', songs: SONGS };
})();
