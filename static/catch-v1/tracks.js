// Guided preview only. Keep eligible habitats separate from the live game's spawn rolls.
function animalTracks(A){
  'use strict';
  const soil='개미 지렁이 매미_애벌레 땅강아지 두더지',sand='낙타 사막여우 도마뱀 전갈 이집트_땅거북';
  const reefs='불가사리 해파리 오징어 문어';
  const habitats={
    garden:{1:'달팽이 메뚜기 무당벌레 사마귀 참새 제비 거미',2:'배추흰나비 벌'},
    underground:{24:soil,25:soil},
    pond:{9:'개구리',7:'소금쟁이 잠자리 물방개',6:'붕어 미꾸라지 수달 다슬기 도롱뇽'},
    desert:{12:sand,13:sand},
    polar:{14:'순록 북극여우 펭귄',15:'펭귄 순록 북극여우 북극곰',17:'바다표범 펭귄'},
    sea:{27:'게 짱뚱어 조개 상어 갈매기 펠리컨',28:'조개 상어',29:'조개 상어'},
    deepsea:{28:reefs,29:reefs},
    jungle:{30:'고릴라 앵무새 카멜레온 나무늘보 피라냐'},
    forest:{1:'다람쥐 토끼 고슴도치 독수리',2:'독수리 다람쥐 토끼 부엉이'}
  };
  const dark={garden:{1:'달팽이 사마귀 거미',2:''},pond:{7:'물방개'},sea:{27:'게 짱뚱어 조개 상어'},
    forest:{1:'고슴도치 다람쥐 토끼',2:'부엉이 고슴도치 다람쥐'}};
  function eligible(id,t,night){
    const pool=(night?dark[id]?.[t]:undefined)??habitats[id][t];
    return pool?pool.split(' ').map(k=>k.replaceAll('_',' ')):[];
  }
  const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
  // A little room above the hat when entering from the top edge.
  function entry(r,from=r.spawn){
    const [x,y]=from;
    if(y===1&&A.paths(r,from,false).route(x,3)?.length===2&&!A.exits.has(A.tile(r,x,3)))return [x,3];
    return from.slice();
  }
  function plan(r,pos,night,entries,book,rand=Math.random){
    const swim=book.has('개구리'),paths=A.paths(r,pos,swim);
    const left=entries.filter(e=>!book.has(e.a.name)),ordinary=left.filter(e=>!e.data.boss);
    const special=left.length===1&&!ordinary.length;
    const pool=new Map((special?left:ordinary).map(e=>[e.a.name,e]));
    const candidates=[],byTile=new Map(),rareTile=({sea:[28,29],pond:[6],polar:[17]})[r.id];
    // Nearest signals are a short walk away. Keep their touch targets apart.
    for(const key of paths.prev.keys()){
      const xy=key.split(',').map(Number),[x,y]=xy,t=A.tile(r,x,y);
      if(!byTile.has(t)){
        const names=eligible(r.id,t,night);
        byTile.set(t,special&&names.length&&(!rareTile||rareTile.includes(t))?left:names.map(n=>pool.get(n)).filter(Boolean));
      }
      const options=byTile.get(t);
      if(!options.length||same(xy,pos))continue;
      const distance=paths.route(x,y).length;
      const edge=Math.min(x,y,r.tiles[0].length-1-x,r.tiles.length-1-y);
      const near=Math.hypot(x-pos[0],y-pos[1]);
      const score=Math.abs(distance-6)+Math.max(0,2-edge)*3+Math.max(0,3.5-near)*6+rand()*3;
      candidates.push({xy,options,score,distance});
    }
    candidates.sort((a,b)=>a.score-b.score);
    const signals=[],used=new Set();
    for(const spot of candidates){
      const [x,y]=spot.xy;
      if(signals.some(s=>Math.hypot(s.xy[0]-x,s.xy[1]-y)<4))continue;
      const choices=spot.options.filter(e=>!used.has(e));
      if(!choices.length)continue;
      const item=choices[Math.floor(rand()*choices.length)];
      used.add(item);signals.push({xy:spot.xy,item,distance:spot.distance});
      if(signals.length===3)break;
    }
    signals.sort((a,b)=>Number(b.item.a.name==='개구리')-Number(a.item.a.name==='개구리')||a.distance-b.distance);
    return {signals,remaining:left.length,special};
  }
  return {plan,eligible,same,entry};
}
if(typeof module!=='undefined')module.exports=animalTracks;
