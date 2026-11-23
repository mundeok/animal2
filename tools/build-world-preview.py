"""Playable local preview with isolated saves and no Firebase connection."""
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
html = (root / 'index.html').read_text(encoding='utf-8')
html = re.sub(r'<script type="module">.*?</script>', '', html, flags=re.S)
# All game persistence (including quests and wrong answers) uses its own prefix.
# Keep this adapter outside the replacement so it alone touches native storage.
html = re.sub(r'\blocalStorage\b', 'previewStorage', html)
storage = '''<script>
const previewStorage = {
    prefix: 'animal2_preview_v2:',
    getItem(key) { return localStorage.getItem(this.prefix + key); },
    setItem(key,value) { localStorage.setItem(this.prefix + key,value); },
    clear() {
        Object.keys(localStorage).filter(key=>key.startsWith(this.prefix)).forEach(key=>localStorage.removeItem(key));
    }
};
</script>'''
html = re.sub(r'(<script src="static/world-art\.js[^\"]*"></script>)', lambda m: storage+'\n'+m[1], html, count=1)
start = '''
            const previewMaps={lab,garden,pond,desert,polar,sea,deepsea,jungle,forest,underground};
            const previewNames=MAP_LABELS;
            const params=new URLSearchParams(location.search);
            const overview=params.get('overview')==='1';
            mapName=previewMaps[params.get('room')]?params.get('room'):'garden';
            curMap=previewMaps[mapName];
            const positions={lab:[8,4],garden:[7,5],pond:[9,10],desert:[15,7],polar:[13,7],sea:[12,8],deepsea:[14,9],jungle:[14,6],forest:[13,7],underground:[7,8]};
            [px,py]=positions[mapName];
            isTutorialDone=true;locked=false;
            if(!previewStorage.getItem('beastGame_player')) {
                playerName='미리보기 탐험가';
                inventory={'포충망':10,'낚싯대':5,'물고기 떡밥':10,'특제 영양식':10,'마스터 포충망':1};
                reEncounterMode=true;
            }
            document.getElementById('opening-screen').remove();
            document.getElementById('title-view').style.display='none';
            document.getElementById('map-view').style.display='flex';
            // Use the real encounter, quiz, capture and save code during preview.
            const toolbar=document.createElement('details');
            toolbar.setAttribute('aria-label','맵 미리보기');
            toolbar.style.cssText='position:fixed;top:8px;right:8px;z-index:2000;width:min(210px,45vw);padding:8px;background:#263c30ef;color:white;border-radius:12px;font-size:12px';
            const summary=document.createElement('summary');summary.textContent='맵 선택 · 플레이 미리보기';summary.style.cursor='pointer';toolbar.appendChild(summary);
            const note=document.createElement('p');note.textContent='조우 켜짐 · 본게임과 별도 저장';note.style.cssText='font-size:11px;margin:8px 0';toolbar.appendChild(note);
            const links=document.createElement('nav');links.style.cssText='display:flex;gap:4px;flex-wrap:wrap';toolbar.appendChild(links);
            for(const [key,label] of Object.entries(previewNames)){
                const button=document.createElement('button');button.textContent=label;
                button.dataset.map=key;
                button.style.cssText='padding:7px 10px;border:0;border-radius:6px;background:#d6e4d7;color:#20392a;cursor:pointer';
                button.onclick=()=>location.href='?room='+key+(overview?'&overview=1':'');
                links.appendChild(button);
            }
            document.addEventListener('game-map-change',()=>{
                links.querySelectorAll('button').forEach(button=>{
                    const active=button.dataset.map===mapName;
                    button.style.background=active?'#e5d7a6':'#d6e4d7';
                    button.setAttribute('aria-pressed',String(active));
                });
                summary.textContent=MAP_LABELS[mapName]+' · 맵 선택';
                overviewLink.href='?room='+mapName+(overview?'':'&overview=1');
            });
            document.body.appendChild(toolbar);
            const overviewLink=document.createElement('a');
            overviewLink.href='?room='+mapName+(overview?'':'&overview=1');
            overviewLink.textContent=overview?'플레이 화면 보기':'전체 지도 보기';
            overviewLink.style.cssText='display:block;color:#fff;margin-top:10px';
            toolbar.appendChild(overviewLink);
            if(overview) {
                const style=document.createElement('style');
                style.textContent=`
                    .game-container { width:100vw!important;height:100dvh!important;max-width:none!important;border:0!important;background:#233f3b!important; }
                    #map-view { padding:0!important;align-items:center;justify-content:center;height:100%!important; }
                    #map-view > :not(.map-wrapper), #dpad { display:none!important; }
                    .map-wrapper { width:min(768px,96vw,115dvh)!important;max-width:none!important;height:auto!important;aspect-ratio:${curMap[0].length}/${curMap.length};flex:none!important;margin:0!important;padding:0!important;border:0!important;box-shadow:none!important; }
                    #map-bg { width:100%!important;height:100%!important;border:0!important; }
                    #map-grid { width:100%!important;height:100%!important;transform:none!important; }
                    #map-bg > :not(#map-grid) { display:none!important; }
                `;
                document.head.appendChild(style);
            }
            draw();updatePlayerUI();saveGame();msg('플레이 미리보기 — '+MAP_SEARCH_HINTS[mapName]+' 본게임과 별도로 저장돼요.');
            if(overview) locked=true; // Review only: no hidden character movement.
            //'''
assert 'initOpeningScreen();   //' in html
html = html.replace('initOpeningScreen();   //', start, 1)
(root / 'preview-garden.html').write_text(html, encoding='utf-8')
