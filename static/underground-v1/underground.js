// Underground, painted by GPT. Only the drawing changes: walking, encounters, exits and saves keep using the
// existing 16 by 16 underground array. If the painting has not loaded, index.html keeps the original tiles.
const UndergroundView = (() => {
    const landscape = new Image();
    landscape.alt = '';
    landscape.className = 'underground-landscape';
    landscape.src = 'static/underground-v1/map.webp';

    // Same as tools/underground-v1/layout-proposal.json. Check: node tools/check-underground.cjs
    const actors = {
        '개미': { scene: 'roots', size: [202, 109], box: [8, 0, 183, 104], at: [0.696, 0.445], ground: 0.445, max: [0.226, 0.205], type: 'ground' },
        '지렁이': { scene: 'leaves', size: [162, 169], box: [5, 0, 153, 161], at: [0.696, 0.428], ground: 0.428, max: [0.255, 0.225], type: 'ground' },
        '매미 애벌레': { scene: 'roots', size: [258, 253], box: [15, 22, 243, 212], at: [0.696, 0.445], ground: 0.445, max: [0.23, 0.232], type: 'ground' },
        '땅강아지': { scene: 'leaves', size: [353, 331], box: [4, 4, 349, 316], at: [0.696, 0.428], ground: 0.428, max: [0.237, 0.21], type: 'ground' },
        '두더지': { scene: 'roots', size: [353, 331], box: [17, 46, 333, 239], at: [0.696, 0.445], ground: 0.445, max: [0.255, 0.257], type: 'ground' },
        '맹꽁이': { scene: 'leaves', size: [677, 369], box: [122, 96, 425, 233], at: [0.696, 0.428], ground: 0.428, max: [0.235, 0.245], type: 'ground' },
        '민수': { scene: 'roots', size: [64, 80], box: [10, 10, 44, 68], at: [0.696, 0.459], ground: 0.459, max: [0.17, 0.27], type: 'rival' },
        '수진': { scene: 'leaves', size: [64, 80], box: [10, 10, 44, 68], at: [0.696, 0.459], ground: 0.459, max: [0.17, 0.27], type: 'rival' }
    };
    const other = { ...actors['개미'] };

    function paint(grid, map) {
        if (map.length !== 16 || map[0].length !== 16 || !landscape.complete || !landscape.naturalWidth) return false;
        PondView.prepareExplorers();
        ['roots', 'leaves'].forEach(scene => { new Image().src = `static/underground-v1/${scene}.webp`; });
        grid.appendChild(landscape);
        map.forEach((row, y) => row.forEach((tile, x) => {
            if (tile !== 26) return;
            const exit = document.createElement('div');
            exit.className = 'underground-exit';
            exit.style.gridArea = `${y + 1} / ${x + 1}`;
            grid.appendChild(exit);
        }));
        return true;
    }

    function stage(field, animal) {
        const actor = actors[animal] || other;
        field.dataset.undergroundScene = actor.scene;
        GardenView.place(field, actor);
    }

    return { actors, paint, stage };
})();
