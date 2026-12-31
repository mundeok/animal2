/* GPT-generated artwork, with deterministic habitat layouts. Tile IDs retain
   their encounter/collision meaning in the main game. */
const WorldArt = (() => {
    const root = 'static/world-gpt-v1/';
    const habitatRoot='static/habitat-gpt-v2/';
    const refreshed=new Set(['pond','deepsea','desert','jungle']);
    // These two keep their first-generation tiles but share the blended ground,
    // so trails and ice no longer end in square cells.
    const blendedTerrain={forest:'dry-3',polar:'dry-1'};
    // Tile IDs 33–42 follow the atlas order; underlying terrain stays separate.
    const seaTileNames=['rock-1','rock-2','rock-3','foam-rock','pier-end','boat','shell','starfish','seaweed','crab-hole'];
    const isSeaProp=t=>Number.isInteger(t)&&t>=33&&t<=42;
    const seaImage=t=>`static/sea-tiles-v1/${seaTileNames[t-33]}.png`;
    const blockedTiles=new Set([3,4,11,16,19,22,31,32,33,34,35,36,38]);
    const isBlocked=t=>blockedTiles.has(t);
    function decorateSea(map) {
        const h=map.length,w=map[0].length;
        for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
            if(x!==0&&y!==0&&x!==w-1&&y!==h-1) continue;
            if([5,10].includes(map[y][x])) continue;
            const sx=Math.max(1,Math.min(w-2,x)),sy=Math.max(1,Math.min(h-2,y));
            const seaSide=x===w-1 || [6,28,29].includes(map.groundTiles[sy][sx]);
            const hash=(x*374761393+y*668265263)>>>0;
            map[y][x]=seaSide?36:33+((hash^(hash>>>13))>>>0)%3;
        }
        // Preserve every existing internal prop position, including the tide pool.
        spots.sea.forEach(([x,y],i)=>{map[y][x]=[33,34,35,41,41][i];});
        for(const [x,y,t] of [[3,2,39],[5,5,42],[2,8,40],[5,10,41],[2,17,39],[5,18,42]]) {
            if(map[y][x]===27) map[y][x]=t;
        }
    }
    function encounterTile(name,map,x,y) {
        const t=map[y][x];
        return name==='sea'&&isSeaProp(t)?(t===37?8:map.groundTiles[y][x]):t;
    }
    const themes = {
        pond: {group:'wet',row:0,base:9,border:3,path:0,color:'#779854'},
        sea: {group:'wet',row:1,base:27,border:11,path:12,color:'#b49d70'},
        deepsea: {group:'wet',row:2,base:29,border:6,path:29,color:'#246778'},
        jungle: {group:'wet',row:3,base:30,border:31,path:0,color:'#426b37'},
        desert: {group:'dry',row:0,base:12,border:11,path:0,color:'#d9ae6c'},
        polar: {group:'dry',row:1,base:14,border:16,path:0,color:'#d8eaf0'},
        underground: {group:'dry',row:2,base:24,border:11,path:24,color:'#6b4b34'},
        forest: {group:'dry',row:3,base:1,border:3,path:0,color:'#7d9a4e'}
    };
    const spots = {
        pond: [[3,3],[4,3],[21,3],[21,4],[2,11],[17,15],[18,16]],
        sea: [[3,4],[18,3],[21,12],[4,15],[15,16]],
        deepsea: [[4,5],[6,5],[5,7],[3,7],[7,8],[16,10],[18,10],[17,12],[19,13],[16,14]],
        jungle: [[2,3],[4,3],[3,5],[2,6],[18,3],[20,3],[21,5],[19,6],[20,6],[3,12],[2,14],[4,14],[3,16],[5,17],[19,11],[21,12],[19,14],[21,15],[18,16],[14,5],[15,6],[14,8],[16,8],[14,12],[15,13]],
        desert: [[3,4],[4,4],[20,3],[21,4],[3,15],[4,16],[18,16]],
        polar: [[3,3],[17,4],[20,8],[3,11],[14,14],[19,16]],
        underground: [[3,3],[11,3],[12,10],[3,11]],
        forest: [[3,3],[12,4],[18,3],[20,8],[3,9],[15,10],[4,15],[12,16],[19,16]]
    };
    function prepare(name,map) {
        const theme=themes[name];
        if(!theme || map.worldArtReady) return;
        const h=map.length,w=map[0].length;
        for(let y=0;y<h;y++) for(let x=0;x<w;x++)
            map[y][x]=(x===0||y===0||x===w-1||y===h-1)?theme.border:theme.base;
        const patch=(cx,cy,rx,ry,t)=>{
            for(let y=1;y<h-1;y++) for(let x=1;x<w-1;x++) {
                const edge=1+Math.sin(x*1.7+y*.8)*.11;
                if(((x-cx)/rx)**2+((y-cy)/ry)**2<edge) map[y][x]=t;
            }
        };
        if(name==='pond') {
            patch(15,6,5.5,3.7,6); patch(4,15,3,2.6,6);
            [[12,4],[16,4],[19,6],[13,8],[4,14],[5,16]].forEach(([x,y])=>map[y][x]=7);
            // A short footbridge crosses the narrow end of the smaller pool.
            // Keep the main pond open and connect directly to the walking trail.
            map.bridgeGround=map.map(row=>row.slice());
            for(let x=2;x<=6;x++) map[17][x]=8;
        } else if(name==='sea') {
            patch(18,9,6.5,8,29); patch(20,8,4,6,6);
            patch(13,8,2.6,4,28); patch(5,14,3,2.5,28);
        } else if(name==='deepsea') {
            patch(5,6,3.1,2.5,28); patch(6,8,2.6,2.2,28);
            patch(17,11,3.2,3,28); patch(19,14,2.4,2.2,28);
        } else if(name==='jungle') {
            patch(5,6,3,2,2); patch(17,13,4,3,2);
            // Jungle encounters use tile 30 even in leafy clearings.
            map.forEach(row=>row.forEach((t,x)=>{if(t===2)row[x]=30;}));
        } else if(name==='desert') {
            [[15,4],[16,4],[15,5],[19,11],[20,11],[20,12],[4,10],[5,11],[5,12]].forEach(([x,y])=>map[y][x]=13);
        } else if(name==='polar') {
            patch(16,6,5,3.5,17); patch(4,15,3,2.5,17);
            patch(4,5,2.5,2,15); patch(16,14,3,2,15);
        } else if(name==='underground') {
            patch(4,4,2.5,2.4,25); patch(11,11,2.6,3,25);
        } else if(name==='forest') {
            patch(5,5,3,2.8,2); patch(16,8,4,3,2); patch(6,15,3,2,2);
        }
        // A two-tile winding route, with stable arrival/exit coordinates.
        for(let y=1;y<h-1;y++) {
            const center=y<3||y>h-4?7:7+Math.round(Math.sin((y-2)*Math.PI/(h-5))*2);
            for(let x=center;x<=center+1;x++) map[y][x]=theme.path;
        }
        // Old saves and both directions of travel share these arrival points.
        for(const y of [1,12]) if(y<h-1) for(let x=7;x<=10;x++) map[y][x]=theme.path;
        // Preserve the surface under rocks and vegetation for shore compositing.
        map.groundTiles=map.map(row=>row.slice());
        const obstacle={pond:3,sea:11,deepsea:28,jungle:31,desert:11,polar:16,underground:25,forest:3}[name];
        for(const [x,y] of spots[name]) map[y][x]=obstacle;
        if(name==='underground') {
            map[7][6]=26; map[8][7]=24; map[7][7]=24;
        } else {
            map[0][7]=5; map[0][8]=5;
            map[h-1][7]=10; map[h-1][8]=10;
        }
        if(name==='sea') decorateSea(map);
        map.worldArtReady=true;
    }
    const terrain=(theme,col)=>`${root}${theme.group}-${theme.row}-${col}.png`;
    function surface(name,t,x,y) {
        const th=themes[name];
        let col=0;
        if(name==='pond'&&t===8)return `${habitatRoot}pond-bridge-${x===2?'west':x===6?'east':'middle'}.png`;
        if(refreshed.has(name)&&t!==8) {
            if(name==='pond')col=[6,7].includes(t)?2:[0,5,10].includes(t)?3:0;
            if(name==='deepsea')col=t===6?2:t===28?1:0;
            if(name==='desert')col=[0,5,10].includes(t)?3:0;
            if(name==='jungle')col=[0,5,10].includes(t)?2:0;
            return `${habitatRoot}${name}-ground-${col}.png`;
        }
        if(name==='pond') col=[6,7].includes(t)?1:t===8?3:t===0?2:0;
        if(name==='sea') {
            if(t===6)return `${root}wet-2-3.png`;
            if(t===28)return `${root}wet-2-1.png`;
            col=t===29?1:t===12?2:0;
        }
        if(name==='deepsea') col=t===6?3:t===28?1:0;
        if(name==='jungle') col=t===0?2:(Math.floor(x/3)+Math.floor(y/3))%3===0?1:0;
        if(name==='desert') col=t===0?2:Math.sin(x*.42)+Math.cos(y*.53)>.9?1:0;
        if(name==='polar') col=t===17?1:t===0?2:0;
        if(name==='underground') col=t===25?1:t===11?3:0;
        if(name==='forest') col=t===0?2:t===2?1:0;
        if(t===5||t===10) col=name==='deepsea'?0:2;
        if(t===8) return `${root}wet-0-3.png`;
        return terrain(th,col);
    }
    function paintTile(el,name,map,x,y) {
        const t=map[y][x],th=themes[name];
        el.classList.add('world-ground');
        if(name==='sea'&&isSeaProp(t)) {
            // Props are drawn by scenery above the coast canvas, never erased by
            // blended-coast's background suppression. The pier remains walkable.
            el.style.backgroundImage=`url('${surface(name,map.groundTiles[y][x],x,y)}')`;
            if(t===37) {
                el.classList.add('world-structure');
                el.style.backgroundImage=`url('${seaImage(t)}'), ${el.style.backgroundImage}`;
            }
            return;
        }
        if([5,8,10].includes(t)) el.classList.add('world-structure');
        el.style.backgroundImage=`url('${surface(name,t,x,y)}')`;
        if(t===0) {
            el.style.backgroundImage=`url('${terrain(th,0)}')`;
            const layer=document.createElement('span');
            layer.className='world-water';
            layer.style.backgroundImage=`url('${surface(name,t,x,y)}')`;
            const isPath=(v)=>[0,5,10,8].includes(v);
            const left=isPath(map[y][x-1])?0:6,right=isPath(map[y][x+1])?100:94;
            // Composite the generated trail over its ground with small pixel-like
            // irregularities; adjacent trail tiles remain joined without seams.
            layer.style.clipPath=`polygon(${left}% 0,${right}% 0,${right}% 18%,${Math.min(100,right+3)}% 18%,${Math.min(100,right+3)}% 46%,${right}% 46%,${right}% 73%,${Math.min(100,right+2)}% 73%,${Math.min(100,right+2)}% 100%,${left}% 100%,${left}% 65%,${Math.max(0,left-3)}% 65%,${Math.max(0,left-3)}% 32%,${left}% 32%)`;
            el.appendChild(layer);
        }
        const water=(v)=>name==='pond'?[6,7].includes(v):name==='sea'?[6,28,29].includes(v):name==='polar'?v===17:name==='deepsea'?v===28:false;
        if(water(t)) {
            el.style.backgroundImage=`url('${terrain(th,0)}')`;
            const layer=document.createElement('span');
            layer.className='world-water';
            layer.style.backgroundImage=`url('${surface(name,t,x,y)}')`;
            const n=water(map[y-1]?.[x]),s=water(map[y+1]?.[x]),w=water(map[y]?.[x-1]),e=water(map[y]?.[x+1]);
            layer.style.borderRadius=`${!n&&!w?35:0}% ${!n&&!e?35:0}% ${!s&&!e?35:0}% ${!s&&!w?35:0}%`;
            el.appendChild(layer);
        }
        if(t===5||t===10) {
            const portal=`url('static/garden-gpt-v2/portal-${t===5?0:1}.png')`;
            el.style.backgroundImage=name==='sea'||refreshed.has(name)?portal:`${portal}, ${el.style.backgroundImage}`;
            el.style.backgroundSize=name==='sea'||refreshed.has(name)?'78% 78%':'78% 78%,100% 100%';
        }
    }
    const coastTextures = new Map();
    const coastCanvases = new WeakMap();
    function loadCoastTexture(url) {
        if(!coastTextures.has(url)) {
            const task=new Promise((resolve,reject)=>{
                const img=new Image();
                img.onload=()=>resolve(img);
                img.onerror=()=>reject(new Error(`Coast texture failed: ${url}`));
                img.src=url;
            });
            coastTextures.set(url,task);
            task.catch(()=>coastTextures.delete(url));
        }
        return coastTextures.get(url);
    }
    function coastMaterial(map,x,y) {
        const h=map.length,w=map[0].length;
        x=Math.max(1,Math.min(w-2,x)); y=Math.max(1,Math.min(h-2,y));
        const ground=map.groundTiles || map;
        let t=ground[y][x];
        if(t===8) t=ground[y-1]?.[x] ?? 29;
        return t===6?3:[28,29].includes(t)?2:[0,12,5,10].includes(t)?0:1;
    }
    function groundMaterial(name,map,x,y) {
        if(name==='sea')return coastMaterial(map,x,y);
        const h=map.length,w=map[0].length,inset=name==='deepsea'?0:1;
        x=Math.max(inset,Math.min(w-1-inset,x));y=Math.max(inset,Math.min(h-1-inset,y));
        const ground=map.groundTiles||map;
        let t=name==='deepsea'?map[y][x]:ground[y][x];
        if(t===8)t=map.bridgeGround?.[y]?.[x]??6;
        if(name==='pond') {
            if([0,5,10].includes(t))return 3;
            if([6,7].includes(t))return 2;
            const wet=(x,y)=>[6,7].includes((map.bridgeGround||ground)[y]?.[x]);
            return wet(x-1,y)||wet(x+1,y)||wet(x,y-1)||wet(x,y+1)?1:0;
        }
        if(name==='deepsea')return t===6?2:t===28?1:0;
        if([0,5,10].includes(t))return name==='desert'?3:2;
        if(name==='forest')return t===2?1:0;
        if(name==='polar')return t===17?1:0;
        if(name==='desert')return Math.sin(x*.32)+Math.cos(y*.39)>.7?1:0;
        if(name==='jungle') {
            if(x<3||x>w-4||y<2||y>h-3)return 3;
            return Math.sin(x*.41)+Math.cos(y*.36)>.65?1:0;
        }
        return 0;
    }
    function coastPixelWeights(map,wx,wy,name='sea') {
        const gx=wx-.5,gy=wy-.5,x=Math.floor(gx),y=Math.floor(gy),u=gx-x,v=gy-y;
        const weights=[0,0,0,0];
        for(const [dx,dy,weight] of [[0,0,(1-u)*(1-v)],[1,0,u*(1-v)],[0,1,(1-u)*v],[1,1,u*v]])
            weights[groundMaterial(name,map,x+dx,y+dy)]+=weight;
        // Sampling at tile centers keeps each playable cell recognizable, while
        // the shared interpolation rounds corners across adjacent cells.
        return weights;
    }
    async function buildCoastCanvas(map,name='sea') {
        const size=32,w=map[0].length,h=map.length;
        const urls=name==='sea'
            ?Array.from({length:8},(_,i)=>`static/coast-gpt-v2/terrain-${i%4}-${Math.floor(i/4)}.png`)
            :Array.from({length:4},(_,i)=>blendedTerrain[name]?`${root}${blendedTerrain[name]}-${i}.png`:`${habitatRoot}${name}-ground-${i}.png`);
        const images=await Promise.all(urls.map(loadCoastTexture));
        const textures=images.map(img=>{
            const tile=document.createElement('canvas');tile.width=tile.height=size;
            const ctx=tile.getContext('2d');ctx.imageSmoothingEnabled=false;
            ctx.drawImage(img,0,0,size,size);
            return ctx.getImageData(0,0,size,size).data;
        });
        const canvas=document.createElement('canvas');canvas.width=w*size;canvas.height=h*size;
        const ctx=canvas.getContext('2d'),output=ctx.createImageData(canvas.width,canvas.height);
        for(let py=0;py<canvas.height;py++) for(let px=0;px<canvas.width;px++) {
            const weights=coastPixelWeights(map,(px+.5)/size,(py+.5)/size,name);
            // A tiny irregular dither gives the blended PNG textures a pixel edge
            // instead of a blurred seam. The pixel colors all come from GPT art.
            const hash=((Math.floor(px/2)*374761393) ^ (Math.floor(py/2)*668265263))>>>0;
            const jitter=(((hash ^ (hash>>>13))>>>0)%101/100-.5)*.12;
            let sum=0;
            for(let i=0;i<4;i++) {
                const blend=Math.max(0,Math.min(1,(weights[i]-.12)/.76 + (weights[i]>0&&weights[i]<1?jitter:0)));
                weights[i]=Math.round(blend*8)/8;sum+=weights[i];
            }
            // Keep one variant across the field: alternating subtly different
            // atlas lighting per cell would reintroduce a checkerboard seam.
            const variant=0;
            const src=((py%size)*size+(px%size))*4,dst=(py*canvas.width+px)*4;
            for(let channel=0;channel<3;channel++) {
                let color=0;
                for(let i=0;i<4;i++)color+=textures[i+variant*4][src+channel]*weights[i]/sum;
                output.data[dst+channel]=Math.round(color);
            }
            output.data[dst+3]=255;
        }
        ctx.putImageData(output,0,0);
        return canvas;
    }
    function appendGround(grid,name,map) {
        if(name!=='sea'&&!refreshed.has(name)&&!blendedTerrain[name]) return;
        const canvas=document.createElement('canvas');
        canvas.className='world-composite';canvas.setAttribute('aria-hidden','true');
        grid.appendChild(canvas);
        if(!coastCanvases.has(map)) {
            const task=buildCoastCanvas(map,name);
            coastCanvases.set(map,task);
            task.catch(()=>coastCanvases.delete(map));
        }
        coastCanvases.get(map).then(source=>{
            // A map transition can remove this canvas while its images load.
            if(!canvas.isConnected) return;
            canvas.width=source.width;canvas.height=source.height;
            canvas.getContext('2d').drawImage(source,0,0);
            grid.classList.add('blended-ground');
            if(name==='sea')grid.classList.add('blended-coast');
            grid.dataset.groundReady='true';
        }).catch(error=>{
            // Keep the ordinary tile renderer as a usable fallback.
            canvas.remove();console.warn(error.message);
        });
    }
    function habitatScenery(name,map) {
        const h=map.length,w=map[0].length,props=[];
        const add=(x,y,col,width=1,height=1)=>props.push({
            left:x+.5-width/2,top:y+.94-height,w:width,h:height,foot:y+.94,
            image:`${habitatRoot}${name}-prop-${col}.png`
        });
        for(let y=0;y<h;y++)for(let x=0;x<w;x++) {
            const t=map[y][x],border=x===0||y===0||x===w-1||y===h-1;
            const seed=(x*374761393+y*668265263)>>>0;
            const hash=(seed^(seed>>>13)^(x*y*31))>>>0;
            if(t===5||t===10)continue;
            if(border) {
                const col=name==='pond'?(hash%4===0?2:3):name==='deepsea'?hash%4:name==='desert'?3:hash%3;
                // Every boundary sprite stays inside one tile; exits stay open.
                add(x,y,col,.86+(hash%3)*.05,.74+(hash%4)*.045);
                continue;
            }
            if(name==='pond') {
                if(t===3)add(x,y,2,1.05,.85);
                if(t===7)add(x,y,1,.85,.7);
                const wet=(x,y)=>[6,7].includes(map[y]?.[x]);
                if(t===9&&(wet(x-1,y)||wet(x+1,y)||wet(x,y-1)||wet(x,y+1))&&hash%3===0)
                    add(x,y,0,.6,.8);
                if(t===9&&[[3,5],[4,5],[19,16],[20,16],[2,10]].some(([a,b])=>a===x&&b===y))add(x,y,3,.7,.55);
            } else if(name==='deepsea') {
                if(spots.deepsea.some(([a,b])=>a===x&&b===y))add(x,y,hash%4,.8+(hash%3)*.1,.8+(hash%2)*.2);
                if(t===28&&hash%11===0&&!spots.deepsea.some(([a,b])=>a===x&&b===y))add(x,y,2,.55,.7);
            } else if(name==='desert') {
                if(t===11)add(x,y,3,1.1,.8);
                if(t===13)add(x,y,hash%2,hash%2?.9:.65,hash%2?.65:1.1);
                if(t===12&&[[2,7],[6,14],[17,5],[21,14],[13,16]].some(([a,b])=>a===x&&b===y))add(x,y,2,.5,.42);
            } else if(name==='jungle') {
                if(t===31) {
                    if(hash%5===0) add(x,y,3,1.1,.6);
                    else if(hash%3===0) add(x,y,0,1.05,.95);
                    else props.push({left:x-.2,top:y-.55,w:1.4,h:1.5,foot:y+.94,image:`${root}wet-prop-3-0.png`});
                }
                if(t===30&&[[4,5],[5,4],[18,4],[19,6],[4,13],[18,14],[20,16],[5,16]].some(([a,b])=>a===x&&b===y))add(x,y,1+(hash%2),.65,.55);
            }
        }
        return props;
    }
    function scenery(name,map) {
        if(refreshed.has(name))return habitatScenery(name,map);
        const th=themes[name],h=map.length,w=map[0].length,props=[];
        const add=(x,y,col,width,height)=>props.push({
            left:x+.5-width/2,top:y+.94-height,w:width,h:height,foot:y+.94,
            image:`${root}${th.group}-prop-${th.row}-${col}.png`
        });
        for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
            const t=map[y][x],border=x===0||y===0||x===w-1||y===h-1;
            if(name==='sea'&&isSeaProp(t)) {
                if(t!==37) props.push({left:x,top:y,w:1,h:1,foot:y+.85,image:seaImage(t),
                    rotation:border&&y>0&&y<h-1&&(x===0||x===w-1)?90:0});
                continue;
            }
            if(border) {
                if(t===5||t===10||name==='deepsea'||name==='underground') continue;
                // Boundary objects sit inside their cells so openings stay legible.
                add(x,y,name==='jungle'||name==='forest'?0:1,.98,1.0);
                continue;
            }
            if(name==='pond') {
                if(t===3)add(x,y,1,1.35,1.2);
                if(t===7 || t===9&&(x*13+y*7)%31===0)add(x,y,0,.62,.85);
            } else if(name==='sea') {
                if(t===11)add(x,y,(x+y)%2,1.25,.8);
            } else if(name==='deepsea') {
                if(t===28&&(x*3+y*5)%7===0)add(x,y,(x+y)%2,.95,1.15);
            } else if(name==='jungle') {
                if(t===31)add(x,y,0,1.9,1.5);
                if(t===30&&(x*5+y*7)%37===0)add(x,y,1,.75,.6);
            } else if(name==='desert') {
                if(t===11)add(x,y,1,1.3,.9);
                if(t===13)add(x,y,0,.65,.9);
            } else if(name==='polar') {
                if(t===16)add(x,y,1,1.3,1.05);
                if(t===15&&(x+y)%3===0)add(x,y,0,.9,.55);
            } else if(name==='underground') {
                if(t===25&&(x+y)%3===0)add(x,y,0,1.1,.7);
                if(t===26)add(x,y,1,.9,1);
            } else if(name==='forest') {
                if(t===3)add(x,y,0,1.75,1.95);
                if(t===2&&(x*5+y*7)%29===0)add(x,y,1,.65,.55);
            }
        }
        return props;
    }
    function safePosition(map,x,y,canSwim,name) {
        x=Math.max(0,Math.min(map[0].length-1,Math.round(Number(x)||0)));
        y=Math.max(0,Math.min(map.length-1,Math.round(Number(y)||0)));
        const pass=(x,y)=>{
            const t=map[y]?.[x];
            if(t===undefined||isBlocked(t)||t===6&&(!canSwim||name==='deepsea'))return false;
            // With no swimming ability, restoring onto an isolated lily pad
            // would trap a player whose save used to be on the removed bridge.
            if(name==='pond'&&t===7&&!canSwim)return [[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{
                const next=map[y+dy]?.[x+dx];
                return next!==undefined&&!isBlocked(next)&&![6,7].includes(next);
            });
            return true;
        };
        const queue=[[x,y]],seen=new Set([`${x},${y}`]);
        for(let i=0;i<queue.length;i++) {
            const [cx,cy]=queue[i];
            if(pass(cx,cy))return [cx,cy];
            for(const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0]]) {
                const nx=cx+dx,ny=cy+dy,k=`${nx},${ny}`;
                if(map[ny]?.[nx]!==undefined&&!seen.has(k)){seen.add(k);queue.push([nx,ny]);}
            }
        }
        return [7,1];
    }
    return {themes,prepare,paintTile,scenery,safePosition,appendGround,coastMaterial,coastPixelWeights,groundMaterial,isBlocked,encounterTile};
})();
