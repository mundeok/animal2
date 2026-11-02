/* GPT-generated artwork, with deterministic habitat layouts. Tile IDs retain
   their encounter/collision meaning in the main game. */
const WorldArt = (() => {
    const root = 'static/world-gpt-v1/';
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
        pond: [[3,3],[18,3],[20,9],[3,12],[16,16]],
        sea: [[3,4],[18,3],[21,12],[4,15],[15,16]],
        deepsea: [[3,3],[16,3],[20,8],[3,12],[16,14]],
        jungle: [[3,4],[12,3],[19,4],[16,8],[3,10],[20,13],[12,15],[4,17]],
        desert: [[3,4],[16,3],[20,7],[4,10],[14,12],[19,16],[3,16]],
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
            for(let x=10;x<=20;x++) map[7][x]=8;
        } else if(name==='sea') {
            patch(18,9,6.5,8,29); patch(20,8,4,6,6);
            patch(13,8,2.6,4,28); patch(5,14,3,2.5,28);
            for(let x=9;x<=20;x++) map[10][x]=8;
        } else if(name==='deepsea') {
            patch(5,6,3.5,3,28); patch(17,11,4,4,28);
        } else if(name==='jungle') {
            patch(5,6,3,2,2); patch(17,13,4,3,2);
            // Jungle encounters use tile 30 even in leafy clearings.
            map.forEach(row=>row.forEach((t,x)=>{if(t===2)row[x]=30;}));
        } else if(name==='desert') {
            [[14,4],[18,5],[12,7],[16,9],[19,8],[4,13],[5,16]].forEach(([x,y])=>map[y][x]=13);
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
        const obstacle={pond:3,sea:11,deepsea:28,jungle:31,desert:11,polar:16,underground:25,forest:3}[name];
        for(const [x,y] of spots[name]) map[y][x]=obstacle;
        if(name==='underground') {
            map[7][6]=26; map[8][7]=24; map[7][7]=24;
        } else {
            map[0][7]=5; map[0][8]=5;
            map[h-1][7]=10; map[h-1][8]=10;
        }
        map.worldArtReady=true;
    }
    const terrain=(theme,col)=>`${root}${theme.group}-${theme.row}-${col}.png`;
    function surface(name,t,x,y) {
        const th=themes[name];
        let col=0;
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
            el.style.backgroundImage=`url('static/garden-gpt-v2/portal-${t===5?0:1}.png'), ${el.style.backgroundImage}`;
            el.style.backgroundSize='78% 78%,100% 100%';
        }
    }
    function scenery(name,map) {
        const th=themes[name],h=map.length,w=map[0].length,props=[];
        const add=(x,y,col,width,height)=>props.push({
            left:x+.5-width/2,top:y+.94-height,w:width,h:height,foot:y+.94,
            image:`${root}${th.group}-prop-${th.row}-${col}.png`
        });
        for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
            const t=map[y][x],border=x===0||y===0||x===w-1||y===h-1;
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
        const pass=(x,y)=>map[y]?.[x]!==undefined && ![3,4,11,16,19,22,31,32].includes(map[y][x]) && (map[y][x]!==6||(canSwim&&name!=='deepsea'));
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
    return {themes,prepare,paintTile,scenery,safePosition};
})();
