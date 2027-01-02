// Fetches pictures before they are needed, one after another, so they never compete with the picture
// the player is waiting for. Anything on screen right now is requested directly, not through this list.
const ArtQueue = (() => {
    let waiting = [], busy = false;
    const settle = img => new Promise(done => { if (img.complete) done(); else { img.addEventListener('load', done); img.addEventListener('error', done); } });
    const picture = src => { const img = new Image(); img.src = src; return settle(img).then(() => img); };
    async function run() {
        if (busy) return;
        busy = true;
        while (waiting.length) { try { await waiting.shift()(); } catch (_) { /* It is asked for again when it is shown. */ } }
        busy = false;
    }
    // Each job is a function that starts one download and returns its promise. A new list replaces what has not started yet.
    const plan = jobs => { waiting = jobs.slice(); run(); };
    return { plan, settle, picture };
})();
