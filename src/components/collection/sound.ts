// Short filtered noise bursts and damped resonances. Nothing plays on page load.
export function createSound() {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value=.27;
  master.connect(ctx.destination);
  const noise = ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
  const samples=noise.getChannelData(0);
  for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
  function hit(delay:number, time:number, hz:number, level:number, hiss=false, attack=.008) {
    const start=ctx.currentTime+delay;
    const gain=ctx.createGain();
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(level,start+attack);
    gain.gain.exponentialRampToValueAtTime(.0001,start+time);
    gain.connect(master);
    if(hiss) {
      const src=ctx.createBufferSource();
      src.buffer=noise;
      const filter=ctx.createBiquadFilter();
      filter.type="bandpass";
      filter.frequency.value=hz;
      src.connect(filter).connect(gain);
      src.start(start);
      src.stop(start+time);
    } else {
      const src=ctx.createOscillator();
      src.frequency.setValueAtTime(hz,start);
      src.frequency.exponentialRampToValueAtTime(hz*.52,start+time);
      src.connect(gain);
      src.start(start);
      src.stop(start+time);
    }
  }
  return {
    click(){hit(0,.13,1700,.34,true);hit(0,.15,182,.16);},
    engage(){
      for(const n of [0,.45,1.09,3.18]){
        hit(n,.65,92,.7); hit(n,.25,490,.84,true);hit(n+.05,.3,1380,.28,true);
      }
      hit(.23,1.12,2300,.17,true,.3);
      hit(1.12,2.8,132,.72,true,.79);
      hit(1.14,2.5,62,.46,false,.7);
      for(let i=0;i<23;i++) hit(1.36+Math.acos(1-i/11)*.52,.13,300,.24,true);
    },
    stop(){void ctx.close();}
  };
}
