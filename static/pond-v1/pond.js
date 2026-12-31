// Only the rendering changes. Movement, encounters and saved coordinates all use the existing pond array.
const PondView = (() => {
    const landscape = new Image();
    landscape.alt = '';
    landscape.className = 'pond-landscape';
    landscape.src = 'static/pond-v1/map.webp';

    function paint(grid, map) {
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

    function stage(field, animal) {
        let scene = 'shore';
        if (['소금쟁이', '잠자리', '수달'].includes(animal)) scene = 'surface';
        if (['붕어', '황쏘가리', '미꾸라지', '물방개', '다슬기'].includes(animal)) scene = 'under';
        field.dataset.pondScene = scene;
        field.dataset.pondPosition = ['다슬기', '미꾸라지'].includes(animal) ? 'bottom'
            : animal === '잠자리' ? 'air' : 'normal';
    }
    return { paint, footing, stage };
})();
