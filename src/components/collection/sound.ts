// Short filtered noise bursts and damped resonances. Nothing plays on page load.
export function createSound() {
  const ctx = new AudioContext();
  let master = ctx.createGain();
  master.gain.value = 0.27;
  master.connect(ctx.destination);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  function hit(
    delay: number,
    time: number,
    hz: number,
    level: number,
    hiss = false,
    attack = 0.008,
  ) {
    const start = ctx.currentTime + delay;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(level, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + time);
    gain.connect(master);
    if (hiss) {
      const src = ctx.createBufferSource();
      src.buffer = noise;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = hz;
      src.connect(filter).connect(gain);
      src.start(start);
      src.stop(start + time);
    } else {
      const src = ctx.createOscillator();
      src.frequency.setValueAtTime(hz, start);
      src.frequency.exponentialRampToValueAtTime(hz * 0.52, start + time);
      src.connect(gain);
      src.start(start);
      src.stop(start + time);
    }
  }
  return {
    click() {
      hit(0, 0.13, 1700, 0.34, true);
      hit(0, 0.15, 182, 0.16);
    },
    travel(door: boolean) {
      hit(0, 0.34, 380, 0.58, true);
      hit(0.04, 0.52, 86, 0.48);
      hit(0.12, 1.1, door ? 650 : 145, 0.52, true, 0.38);
      if (door) {
        hit(0.78, 0.38, 99, 0.7);
        hit(0.8, 0.24, 440, 0.42, true);
      }
    },
    engage() {
      for (const n of [0, 0.45, 1.09, 3.18]) {
        hit(n, 0.65, 92, 0.7);
        hit(n, 0.25, 490, 0.84, true);
        hit(n + 0.05, 0.3, 1380, 0.28, true);
      }
      hit(0.23, 1.12, 2300, 0.17, true, 0.3);
      hit(1.12, 2.8, 132, 0.72, true, 0.79);
      hit(1.14, 2.5, 62, 0.46, false, 0.7);
      for (let i = 0; i < 23; i++)
        hit(1.36 + Math.acos(1 - i / 11) * 0.52, 0.13, 300, 0.24, true);
    },
    quiet() {
      // Disconnect the envelope bus when a visitor skips a running sequence.
      master.disconnect();
      master = ctx.createGain();
      master.gain.value = 0.27;
      master.connect(ctx.destination);
    },
    stop() {
      void ctx.close();
    },
  };
}
