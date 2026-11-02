"""Local art review page; excluded from Git and disconnected from Firebase."""
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
html = (root / 'index.html').read_text(encoding='utf-8')
html = re.sub(r'<script type="module">.*?</script>', '', html, flags=re.S)
start = '''
            const previewMaps={lab,garden,pond,desert,polar,sea,deepsea,jungle,forest,underground};
            const previewNames={lab:'과학실',garden:'화단',pond:'연못',desert:'사막',polar:'극지',sea:'해안',deepsea:'바닷속',jungle:'정글',forest:'숲',underground:'땅속'};
            const params=new URLSearchParams(location.search);
            mapName=previewMaps[params.get('room')]?params.get('room'):'pond';
            curMap=previewMaps[mapName];
            const positions={lab:[8,4],garden:[7,5],pond:[12,6],desert:[15,7],polar:[13,7],sea:[12,8],deepsea:[14,9],jungle:[14,6],forest:[13,7],underground:[7,8]};
            [px,py]=positions[mapName];
            isTutorialDone=true;locked=false;
            document.getElementById('opening-screen').remove();
            document.getElementById('title-view').style.display='none';
            document.getElementById('map-view').style.display='flex';
            // Walking and transitions work normally; encounters/saving are muted for art review.
            const gameplayCheck=check;
            check=function(t){if(mapName==='lab')gameplayCheck(t);};
            saveGame=function(){};
            const toolbar=document.createElement('nav');
            toolbar.setAttribute('aria-label','맵 미리보기');
            toolbar.style.cssText='position:fixed;top:8px;left:8px;z-index:99999;display:flex;gap:4px;flex-wrap:wrap;max-width:360px;padding:8px;background:#263c30ef;border-radius:12px';
            for(const [key,label] of Object.entries(previewNames)){
                const button=document.createElement('button');button.textContent=label;
                button.style.cssText='padding:7px 10px;border:0;border-radius:6px;background:'+(key===mapName?'#e5d7a6':'#d6e4d7')+';color:#20392a;cursor:pointer';
                button.onclick=()=>location.href='?room='+key;
                toolbar.appendChild(button);
            }
            document.body.appendChild(toolbar);
            draw();updateMapProgress();msg(previewNames[mapName]+' 미리보기 — 방향키로 걸어보세요.');
            //'''
assert 'initOpeningScreen();   //' in html
html = html.replace('initOpeningScreen();   //', start, 1)
(root / 'preview-garden.html').write_text(html, encoding='utf-8')
