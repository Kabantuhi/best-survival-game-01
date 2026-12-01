// Sound from nothing: every effect is a short oscillator phrase through one
// WebAudio context, made on the first gesture. No audio files, no network.
// M toggles it off; a missing AudioContext is silence, never an error.

export function createSfx() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context) return context;
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      context = new Ctor();
    } catch {
      return null;
    }
    return context;
  }

  function tone(freq, dur, type, gain, slideTo) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') void ctx.resume();
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
      amp.gain.setValueAtTime(gain, ctx.currentTime);
      amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(amp);
      amp.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur + 0.02);
    } catch {
      // Sound is garnish: a failure here never stops the game.
    }
  }

  function unlock() {
    ensure();
  }

  return {
    unlock,
    chop() { tone(180, 0.07, 'square', 0.08, 90); },
    swing() { tone(320, 0.09, 'sawtooth', 0.05, 140); },
    pickup() { tone(660, 0.09, 'sine', 0.09, 990); },
    craft() { tone(520, 0.1, 'sine', 0.09); setTimeout(() => tone(780, 0.14, 'sine', 0.09), 90); },
    build() { tone(220, 0.12, 'triangle', 0.1, 330); setTimeout(() => tone(440, 0.16, 'triangle', 0.08), 110); },
    hurt() { tone(160, 0.22, 'sawtooth', 0.12, 60); },
    wolfDown() { tone(300, 0.16, 'square', 0.07, 90); },
    howl() { tone(420, 0.7, 'sine', 0.05, 180); },
    nightfall() { tone(196, 0.5, 'triangle', 0.07, 98); },
    dawn() { tone(392, 0.3, 'sine', 0.07, 587); },
    win() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'sine', 0.09), i * 130)); },
    toggleMute() {
      muted = !muted;
      return muted;
    },
  };
}
