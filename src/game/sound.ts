// Lightweight Web Audio API retro arcade sound synthesizer (zero external audio files)

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'triangle',
  volume = 0.08,
  delay = 0,
  freqEnd?: number,
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (freqEnd !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playClickSound(enabled: boolean) {
  if (!enabled) return;
  playTone(520, 0.06, 'sine', 0.06, 0, 720);
}

export function playClashSound(enabled: boolean) {
  if (!enabled) return;
  playTone(220, 0.08, 'square', 0.035, 0, 140);
  playTone(440, 0.08, 'triangle', 0.04, 0.07, 660);
}

export function playWinSound(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0.14, 'triangle', 0.09, 0);
  playTone(659.25, 0.14, 'triangle', 0.09, 0.09);
  playTone(783.99, 0.16, 'triangle', 0.09, 0.18);
  playTone(1046.5, 0.32, 'triangle', 0.1, 0.27);
}

export function playLoseSound(enabled: boolean) {
  if (!enabled) return;
  playTone(330, 0.16, 'sawtooth', 0.045, 0, 290);
  playTone(260, 0.22, 'sawtooth', 0.045, 0.12, 180);
}

export function playDrawSound(enabled: boolean) {
  if (!enabled) return;
  playTone(440, 0.12, 'triangle', 0.06, 0);
  playTone(440, 0.16, 'triangle', 0.06, 0.12);
}
