// Tiny WebAudio synth: every sound is generated, no audio files.
// Starts lazily on the first user interaction; M toggles mute.
let context = null;
let muted = false;

export function ensureAudio() {
  if (!context && typeof window !== 'undefined' && window.AudioContext) {
    context = new window.AudioContext();
  }
  if (context && context.state === 'suspended') context.resume();
  return context;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(frequency, seconds, { type = 'sine', gain = 0.16, delay = 0, slideTo = null } = {}) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const envelope = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(gain, start + 0.015);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  oscillator.connect(envelope).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + seconds + 0.05);
}

export function playFoundChime(combo = 1) {
  const base = 660 * Math.pow(2, Math.min(4, combo - 1) * 2 / 12);
  tone(base, 0.22, { type: 'triangle', gain: 0.2 });
  tone(base * 1.5, 0.3, { type: 'sine', gain: 0.16, delay: 0.07 });
  tone(base * 2, 0.36, { type: 'sine', gain: 0.1, delay: 0.14 });
}

export function playWrongBuzz() {
  tone(180, 0.28, { type: 'sawtooth', gain: 0.1, slideTo: 110 });
}

export function playHintSparkle() {
  for (let i = 0; i < 4; i++) tone(1180 + i * 260, 0.18, { type: 'sine', gain: 0.1, delay: i * 0.07 });
}

export function playTick() {
  tone(980, 0.07, { type: 'square', gain: 0.045 });
}

export function playUiClick() {
  tone(520, 0.09, { type: 'triangle', gain: 0.1 });
}

export function playWinFanfare() {
  [523, 659, 784, 1046].forEach((note, i) => tone(note, 0.42, { type: 'triangle', gain: 0.16, delay: i * 0.13 }));
  tone(1318, 0.7, { type: 'sine', gain: 0.12, delay: 0.55 });
}

export function playLoseTone() {
  [392, 330, 262].forEach((note, i) => tone(note, 0.4, { type: 'triangle', gain: 0.13, delay: i * 0.18 }));
}
