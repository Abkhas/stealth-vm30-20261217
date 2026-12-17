// All sound is synthesized: eclipse hush, brass-scale clink (the audio cue
// that tells you a warden moved), footsteps on clay, and the near-miss bell.
let ctx = null;
function tone(freq, dur, gain = 0.05, type = 'sine') {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
  } catch { /* audio is garnish; the game must never crash for it */ }
}
export const sfx = {
  footstep: () => tone(90, 0.08, 0.03, 'triangle'),
  clink: () => tone(1560, 0.18, 0.04),
  nearMissBell: () => { tone(880, 0.5, 0.06); setTimeout(() => tone(660, 0.6, 0.05), 160); },
  eclipseHush: () => tone(220, 0.8, 0.025),
  coin: () => tone(1320, 0.25, 0.05),
  caught: () => tone(160, 0.7, 0.08, 'sawtooth'),
};
