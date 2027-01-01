// Visual and audio cues for the isolated pond demo. No save or encounter logic.
const pondDiscovery=(()=>{
  'use strict';
  const $=id=>document.getElementById(id), stage=$('stage'), journal=$('journal');
  const sound=$('sound'),motion=$('motion'), lens=$('magnifier');
  const shore=stage.querySelector('.shore');
  const ctx=canvas=>{const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;return g};
  let front=false, ready=false, audio, channel;
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio) sound.hidden=true;

  // One short sound at a time. Closing the gain also silences scheduled sounds
  // when a child jumps straight from the intro to the quiz or changes tabs.
  function hush(){
    if(!channel)return;
    channel.disconnect();channel=null;
  }
  function cue(kind,delay=0){
    hush();
    if(!audio||sound.getAttribute('aria-pressed')!=='true'||document.hidden)return;
    const t=audio.currentTime+delay;
    const out=channel=audio.createGain();
    out.gain.value=.32;out.connect(audio.destination);
    function chirp(at,lo,hi,duration,gain){
      const start=t+at,o=audio.createOscillator(),v=audio.createGain();
      o.frequency.setValueAtTime(lo,start);
      o.frequency.exponentialRampToValueAtTime(hi,start+duration*.7);
      v.gain.setValueAtTime(0,start);v.gain.linearRampToValueAtTime(gain,start+.006);
      v.gain.exponentialRampToValueAtTime(.0001,start+duration);
      o.connect(v);v.connect(out);o.start(start);o.stop(start+duration+.01);
    }
    if(kind==='cast')chirp(0,185,650,.25,.19);
    else if(kind==='land')chirp(0,170,52,.105,.52);
    else if(kind==='shake'){
      chirp(0,345,132,.086,.39);chirp(.152,276,91,.105,.23);
    }else if(kind==='win'){
      for(const f of [1173,1764,2841])chirp(0,f,f*1.01,.54,195/f);
    }else if(kind==='stamp'){
      chirp(0,154,43,.12,.64);chirp(.027,460,104,.055,.19);
    }else if(kind==='glass')chirp(0,670,1060,.065,.16);
    else if(kind==='hop')chirp(0,260,710,.12,.28);
    else{
      chirp(0,396,1072,.17,.39);chirp(.084,613,1510,.12,.2);
      if(kind==='gold'){
        const land=motion.getAttribute('aria-pressed')==='true'?.51:.08;
        for(const f of [1260,1889,2531,3353])chirp(land,f,f*.992,.65,126/f);
      }
    }
  }
  sound.onclick=()=>{
    const on=sound.getAttribute('aria-pressed')!=='true';
    if(on){
      try{
        audio ||= new Audio();
        if(audio.state!=='running')audio.resume().catch(()=>{sound.hidden=true;hush()});
      }catch{sound.hidden=true;return}
    }
    sound.setAttribute('aria-pressed',String(on));
    sound.textContent=on?'소리 켬':'소리 끔';
    if(on)cue('glass');else hush();
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});

  function pixel(parent,style){
    const i=document.createElement('i');i.style.cssText=style;
    stage.querySelector(parent).append(i);
  }
  for(const [i,dx] of [-13,-9,-5,2,7,11].entries()){
    pixel('.drops','--dx:'+dx+'cqw;--dy:'+(-4-i%3*2)+'cqw;--wait:'+(168+i%3*19)+'ms');
  }
  for(let k=0;k<12;k++){
    const a=k*Math.PI/6+.17,d=k%2?64:75;
    pixel('.rays','--x:'+(50+Math.cos(a)*d)+'%;--y:'+(50+Math.sin(a)*d*.87)+'%;--wait:'+(485+55*(k%3))+'ms');
  }
  for(const [k,[x,y,w]] of [[30,44,4],[38,52,8],[46,50,4],[57,56,6],[68,55,2],[76,61,4],[25,36,3],[54,45,2]].entries()){
    pixel('.ripples','left:'+x+'%;top:'+y+'%;width:'+w+'%;animation-delay:'+(-.61*k)+'s');
  }

  function drawLens(){
    const g=ctx($('closeup'));
    lens.classList.toggle("front",front);
    g.fillStyle='#ffedaf';g.fillRect(0,0,76,76);
    g.fillStyle='#efd68e';for(let y=5;y<76;y+=7)g.fillRect(0,y,76,1);
    // Source pixels on the 149 x 102 game sprite. Center the folded knee or forefoot.
    g.drawImage($('sprite'),front?49:84,front?47:37,60,60,0,0,76,76);
    g.fillStyle='#4e331e';g.strokeStyle='#4e331e';g.lineWidth=2;
    const x=front?13:61,y=front?52:16;
    const s=front?1:-1;
    g.save();g.translate(x,y);g.scale(s,1);
    const arrow=new Path2D('M-5 -3H2V-7L10 0L2 7V3H-5Z');
    g.stroke(arrow);g.fillStyle='#ff8c38';g.fill(arrow);g.restore();
    $('part').textContent=front?'앞다리':'뒷다리';
    lens.setAttribute('aria-label',(front?'앞다리 확대, 뒷다리 보기':'뒷다리 확대, 앞다리 보기'));
  }
  lens.onclick=()=>{front=!front;drawLens();cue('glass')};
  function snapshot(){
    if(!ready||journal.hidden)return;
    const g=ctx($('photo'));
    // Include the reeds above the bank and a narrow strip of water below it.
    g.drawImage(shore,849,30,496,380,0,0,248,190);
    g.fillStyle='#263e295c';g.beginPath();g.ellipse(124,147,79,10,0,0,Math.PI*2);g.fill();
    g.drawImage($('sprite'),26,15,196,134);
    if($('game').classList.contains('gold')){
      for(const [x,y] of [[35,73],[203,33],[222,52],[29,116],[193,134]]){
        g.fillStyle='#f3a623';g.fillRect(x-3,y-9,6,18);g.fillRect(x-8,y-3,16,6);
        g.fillStyle='#fffec9';g.fillRect(x-1,y-8,2,16);g.fillRect(x-7,y-1,14,2);
      }
    }
  }
  function present(next,gold){
    stage.classList.remove('entering');
    const logged=next==='record';
    stage.classList.toggle('logged',logged);
    stage.querySelector('.land').inert=logged;
    stage.querySelectorAll('.hud').forEach(h=>h.hidden=logged);
    journal.hidden=!logged;
    lens.hidden=next!=='observe';
    if(!lens.hidden){front=false;drawLens()}
    if(logged){
      $('species').textContent=gold?'황금 개구리':'개구리';
      $('photo').setAttribute('aria-label','연못에서 만난 '+$('species').textContent);
      snapshot();
      if(ready)seal();
    }else hush();
  }
  function seal(){
    journal.classList.remove('open');
    void journal.offsetWidth;
    journal.classList.add('open');
    cue('stamp',motion.getAttribute('aria-pressed')==='true'?.48:0);
  }
  function enter(gold){
    if(!ready)return;
    if(motion.getAttribute('aria-pressed')==='true'){
      void stage.offsetWidth;
      stage.classList.add('entering');
    }
    cue(gold?'gold':'water');
  }
  function loaded(page,gold){
    ready=true;stage.classList.remove('loading');
    if(page==='menu')enter(gold);
    if(page==='observe')drawLens();
    if(page==='record'){snapshot();seal()}
  }
  return {loaded,present,enter,cue,hush};
})();
