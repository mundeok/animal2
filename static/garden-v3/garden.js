// School garden, second design. The painting and its walking grid are only ever used together:
// until the painting has loaded, index.html keeps the original garden tiles and their obstacles.
const GardenView = (() => {
    const landscape = new Image();
    landscape.alt = '';
    landscape.className = 'garden-landscape';
    // Starts the download once. FieldView asks for it when the garden is next.
    const load = () => { if (!landscape.src) landscape.src = 'static/garden-v3/map.webp'; return landscape; };

    // [y][x]: 0 path, 1 grass, 2 flowers, 3 blocked, 5 lab, 10 pond, 23 burrow. Same as tools/garden-v3/layout-proposal.json.
    const layout = [
        [3,3,3,3,3,3,3,5,5,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],
        [3,3,3,3,3,3,3,0,0,1,1,3,2,2,2,2,2,2,2,2,1,1,3,3],
        [3,3,3,3,3,3,3,0,0,1,2,2,2,2,2,2,2,2,2,1,1,1,3,3],
        [3,3,3,3,3,3,3,0,0,2,2,2,2,2,2,2,1,1,1,1,1,1,1,3],
        [3,2,2,2,2,0,0,0,0,2,2,2,2,2,2,2,1,1,2,2,2,2,2,3],
        [3,1,1,2,2,2,1,0,0,1,2,2,2,2,2,3,1,3,2,2,2,2,2,3],
        [3,3,2,2,2,2,2,0,0,1,1,1,1,1,1,1,1,3,2,2,2,2,2,3],
        [3,3,1,2,2,2,2,0,0,1,1,1,1,1,1,2,1,1,1,1,1,1,1,3],
        [3,3,1,1,1,1,0,0,0,0,0,1,1,1,2,2,2,1,1,1,1,1,3,3],
        [3,3,1,1,1,1,0,0,3,3,0,1,1,1,1,2,1,1,1,1,1,1,1,3],
        [3,3,3,3,1,3,23,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,3],
        [3,2,2,2,2,1,1,0,0,1,1,1,1,1,1,1,1,2,2,2,2,2,2,3],
        [3,2,2,2,1,1,1,0,0,1,1,1,1,1,1,1,3,3,3,3,1,3,3,3],
        [3,2,2,2,2,1,1,0,0,2,2,1,1,2,2,1,3,3,3,3,1,3,3,3],
        [3,3,2,2,2,2,1,0,0,2,2,2,2,2,2,2,2,1,1,3,3,3,1,3],
        [3,3,2,2,2,2,2,0,0,2,2,2,1,3,3,3,3,3,3,3,3,3,1,3],
        [3,3,2,2,2,2,2,0,0,1,1,1,1,3,3,3,3,1,1,1,1,1,1,3],
        [3,3,2,2,2,2,2,0,0,2,2,2,1,1,1,1,1,1,1,1,1,1,3,3],
        [3,2,2,2,2,2,2,0,0,2,2,2,2,1,1,1,1,1,1,1,1,1,3,3],
        [3,3,3,3,3,3,3,10,10,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3]
    ];
    // Cut from the painting by tools/build-garden-front.py. An explorer standing above a prop's
    // foot line walks behind it; large foliage turns see-through so they never disappear.
    const props = [
        { name: 'shade-tree', left: 0.0, top: 4.518, w: 6.625, h: 6.893, foot: 11.2, fade: true },
        { name: 'bench', left: 2.643, top: 9.911, w: 1.607, h: 1.232, foot: 10.85 },
        { name: 'burrow', left: 5.0, top: 9.625, w: 1.482, h: 1.214, foot: 10.7 },
        { name: 'planter', left: 7.554, top: 8.5, w: 2.893, h: 1.714, foot: 10.2 },
        { name: 'arch', left: 14.946, top: 3.232, w: 3.214, h: 3.304, foot: 6.45 },
        { name: 'tree-top', left: 9.643, top: 0.0, w: 3.393, h: 1.946, foot: 1.95, fade: true },
        { name: 'tree-top-right', left: 20.5, top: 0.0, w: 3.339, h: 3.0, foot: 2.95, fade: true },
        { name: 'tree-right', left: 21.625, top: 5.518, w: 2.375, h: 3.75, foot: 9.4, fade: true },
        { name: 'tree-low-right', left: 20.5, top: 15.911, w: 3.054, h: 3.161, foot: 18.9, fade: true },
        { name: 'tomatoes', left: 15.571, top: 11.518, w: 4.589, h: 3.125, foot: 14.6 },
        { name: 'cabbages', left: 12.875, top: 14.286, w: 4.268, h: 2.821, foot: 17.1 },
        { name: 'can', left: 16.696, top: 14.714, w: 1.232, h: 0.946, foot: 15.75 },
        { name: 'lettuces', left: 18.089, top: 14.196, w: 4.321, h: 2.429, foot: 16.65 },
        { name: 'greenhouse', left: 20.393, top: 11.232, w: 2.661, h: 3.143, foot: 14.4 }
    ].map(p => ({ ...p, image: `static/garden-v3/front/${p.name}.webp` }));

    // Where each animal or rival stands, as shares of the battle field. box is the opaque part of the picture.
    const actors = {
        '벌': { size: [159, 158], box: [14, 26, 116, 118], at: [0.717, 0.35], ground: 0.405, max: [0.24, 0.2], type: 'air' },
        '배추흰나비': { size: [178, 123], box: [22, 10, 139, 105], at: [0.717, 0.35], ground: 0.405, max: [0.24, 0.2], type: 'air' },
        '메뚜기': { size: [328, 201], box: [4, 4, 324, 195], at: [0.717, 0.405], ground: 0.405, max: [0.24, 0.216], type: 'ground' },
        '장수하늘소': { size: [735, 534], box: [18, 18, 700, 500], at: [0.717, 0.405], ground: 0.405, max: [0.29, 0.245], type: 'ground' },
        '무당벌레': { size: [328, 201], box: [70, 21, 221, 165], at: [0.717, 0.405], ground: 0.405, max: [0.24, 0.216], type: 'ground' },
        '사마귀': { size: [258, 253], box: [11, 10, 243, 238], at: [0.717, 0.405], ground: 0.405, max: [0.24, 0.216], type: 'ground' },
        '민수': { size: [64, 80], box: [10, 10, 44, 68], at: [0.717, 0.405], ground: 0.405, max: [0.19, 0.265], type: 'rival' },
        '수진': { size: [64, 80], box: [10, 10, 44, 68], at: [0.717, 0.405], ground: 0.405, max: [0.19, 0.265], type: 'rival' },
        '달팽이': { size: [150, 138], box: [6, 22, 139, 102], at: [0.717, 0.405], ground: 0.405, max: [0.24, 0.216], type: 'ground' },
        '참새': { size: [482, 518], box: [0, 1, 481, 508], at: [0.717, 0.405], ground: 0.405, max: [0.24, 0.216], type: 'ground' },
        '거미': { size: [489, 510], box: [0, 0, 489, 510], at: [0.717, 0.405], ground: 0.405, max: [0.24, 0.216], type: 'ground' },
        '제비': { size: [482, 518], box: [0, 3, 478, 510], at: [0.717, 0.35], ground: 0.405, max: [0.24, 0.2], type: 'air' }
    };
    const other = { size: [100, 100], box: [0, 0, 100, 100], at: [.717, .405], ground: .405, max: [.24, .216], type: 'ground' };

    const ready = () => landscape.complete && landscape.naturalWidth > 0;

    // Copies the new layout into the shared garden array, so portals and encounters keep reading the same map.
    function prepare(map) {
        if (map.painted) return true;
        if (!load() || !ready()) return false;
        layout.forEach((row, y) => row.forEach((tile, x) => { map[y][x] = tile; }));
        map.painted = true;
        props.forEach(p => { new Image().src = p.image; });
        return true;
    }

    function paint(grid, map) {
        if (!map.painted) return false;
        PondView.prepareExplorers();
        grid.appendChild(landscape);
        const mark = (x, y, cls, image) => {
            const el = document.createElement('div');
            el.className = cls;
            el.style.gridArea = `${y + 1} / ${x + 1}`;
            if (image) el.style.backgroundImage = `url('${image}')`;
            grid.appendChild(el);
        };
        map.forEach((row, y) => row.forEach((tile, x) => {
            if (tile === 5 || tile === 10) mark(x, y, 'garden-exit', `static/garden-gpt-v2/portal-${tile === 5 ? 0 : 1}.png`);
            if (tile === 23) mark(x, y, 'garden-burrow');
        }));
        return true;
    }

    // Saves made on the old layout may stand inside something new. Only then, move to the nearest ordinary tile, never a portal.
    function safePosition(map, x, y) {
        x = Math.round(Number(x) || 0); y = Math.round(Number(y) || 0);
        const walkable = tile => tile === 0 || tile === 1 || tile === 2;
        if (walkable(map[y]?.[x])) return [x, y];
        let best = [7, 1], far = Infinity;
        map.forEach((row, j) => row.forEach((tile, i) => {
            const d = (i - x) ** 2 + (j - y) ** 2;
            if (walkable(tile) && d < far) { far = d; best = [i, j]; }
        }));
        return best;
    }

    function stage(field, subject) {
        place(field, actors[/민수|수진/.exec(subject)?.[0] || subject] || other);
    }

    // Puts one actor's feet and shadow on the painted ground.
    function place(field, a) {
        PondView.prepareExplorers();
        const [left, top, w, h] = a.box;
        field.dataset.gardenSubject = a.type;
        const set = (key, value) => field.style.setProperty('--g-' + key, value);
        set('w', w); set('h', h); set('iw', a.size[0]); set('ih', a.size[1]);
        set('mw', a.max[0] * 100); set('mh', a.max[1] * 100);
        set('cx', left + w / 2); set('foot', top + h);
        set('x', a.at[0] * 100 + '%'); set('y', a.at[1] * 100 + '%'); set('ground', a.ground * 100 + '%');
        set('shadow', a.type === 'air' ? .57 : .82);
    }

    return { load, layout, props, prepare, paint, safePosition, stage, place };
})();
