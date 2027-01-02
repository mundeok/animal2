// Only the rendering changes. Movement, encounters and saved coordinates all use the existing pond array.
const PondView = (() => {
    const landscape = new Image();
    landscape.alt = '';
    landscape.className = 'pond-landscape';

    // Keep the original high-resolution sheets for the picker. Build a small,
    // fixed pixel grid once for the pond, never while stepping or animating.
    let prepared = false;
    function prepareExplorers() {
        if (prepared) return;
        prepared = true;
        function sheet(name, cols, rows, size) {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = cols * size * 3;
                canvas.height = rows * size * 4;
                const ctx = canvas.getContext('2d');
                if (!ctx) return;
                ctx.imageSmoothingQuality = 'high';
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                try {
                    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
                    const p = pixels.data;
                    // Crisp silhouettes, four bits per channel and cool forest shadows.
                    const shade = value => Math.round(value / 17) * 17;
                    for (let i = 0; i < p.length; i += 4) {
                        if (p[i+3] < 112) { p[i+3] = 0; continue; }
                        const edge = p[i+3] < 218;
                        const light = p[i+1] / 255;
                        p[i]   = edge ? 51 : shade(p[i] * .94 + light * 14);
                        p[i+1] = edge ? 34 : shade(p[i+1] * .94 + 15);
                        p[i+2] = edge ? 34 : shade(p[i+2] * .89 + 18 - light * 12);
                        p[i+3] = 255;
                    }
                    ctx.putImageData(pixels, 0, 0);
                    document.documentElement.style.setProperty('--pond-' + name, 'url("' + canvas.toDataURL() + '")');
                } catch (_) { /* Local files may restrict canvas export. The original CSS sheet stays active. */ }
            };
            img.src = 'static/eco-v1/' + name + '.webp';
        }
        sheet('walk', 5, 8, 12);
        sheet('portraits', 2, 2, 17);
    }

    function paint(grid, map) {
        prepareExplorers();
        if (!landscape.src) landscape.src = 'static/pond-v1/map.webp';
        // Keep the normal tile renderer available if the sheet cannot be loaded.
        if (map.length !== 20 || map[0].length !== 24 || !landscape.complete || !landscape.naturalWidth) return false;
        grid.appendChild(landscape);
        for (const y of [0, map.length - 1]) {
            map[y].forEach((tile, x) => {
                if (tile !== 5 && tile !== 10) return;
                const portal = document.createElement('div');
                portal.className = 'pond-exit';
                portal.style.gridArea = (y + 1) + ' / ' + (x + 1);
                portal.style.backgroundImage = "url('static/garden-gpt-v2/portal-" + (tile === 5 ? 0 : 1) + ".png')";
                grid.appendChild(portal);
            });
        }
        return true;
    }

    function footing(player, map, x, y) {
        const tile = map[Math.round(y)]?.[Math.round(x)];
        const next = tile === 6 ? 'swim' : tile === 8 ? 'bridge' : 'land';
        if (player.dataset.pondFoot !== next) player.dataset.pondFoot = next;
    }

    function stage(field, animal, rival = false) {
        prepareExplorers();
        let scene = 'shore';
        if (['소금쟁이', '잠자리', '수달'].includes(animal)) scene = 'surface';
        if (['붕어', '황쏘가리', '미꾸라지', '물방개', '다슬기'].includes(animal)) scene = 'under';
        field.dataset.pondScene = scene;
        field.dataset.pondSubject = rival ? 'rival' : animal === '개구리' ? 'frog' : 'wild';
        field.dataset.pondPosition = ['다슬기', '미꾸라지'].includes(animal) ? 'bottom'
            : animal === '잠자리' ? 'air' : 'normal';
    }
    return { paint, footing, stage, prepareExplorers };
})();
