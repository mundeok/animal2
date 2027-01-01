// Short synthesized effects. Sound starts only when enabled on this page.
const fieldSound=(()=>{
  'use strict';
  const sound=document.getElementById('sound'),motion=document.getElementById('motion');
  let audio, channel;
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

  return {hush,cue};
})();
