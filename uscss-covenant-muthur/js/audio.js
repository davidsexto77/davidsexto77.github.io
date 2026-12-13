import { state } from './state.js';

class SynthAudioEngine {
  constructor() {
    this.ctx = null;
  }

  ensureContext() {
    if (!state.audioEnabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  tone(freq, duration = 0.08, type = 'square', volume = 0.05, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  click() {
    this.tone(760, 0.04, 'triangle', 0.04);
  }

  key() {
    this.tone(520 + Math.random() * 140, 0.028, 'square', 0.025);
  }

  bootBeep() {
    this.tone(440, 0.05, 'sine', 0.035);
    this.tone(880, 0.07, 'triangle', 0.035, 0.06);
  }

  success() {
    this.tone(523.25, 0.08, 'triangle', 0.05, 0);
    this.tone(659.25, 0.08, 'triangle', 0.05, 0.09);
    this.tone(783.99, 0.14, 'triangle', 0.055, 0.18);
  }

  error() {
    this.tone(190, 0.14, 'sawtooth', 0.06, 0);
    this.tone(140, 0.18, 'sawtooth', 0.06, 0.14);
  }

  alertSiren() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.linearRampToValueAtTime(780, now + 0.28);
    osc.frequency.linearRampToValueAtTime(420, now + 0.56);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.6);
  }

  sonarPing(proximityRatio = 0.2) {
    // proximityRatio: 0 (far) -> 1 (very close)
    const freq = 620 + proximityRatio * 560;
    const vol = 0.035 + proximityRatio * 0.045;
    this.tone(freq, 0.09, 'sine', vol);
    this.tone(freq * 1.5, 0.05, 'triangle', vol * 0.45, 0.035);
  }

  playFluteMotif() {
    // Atmospheric pentatonic flute-like melody inspired by Planeta 4
    const notes = [
      { f: 392.0, d: 0.45, t: 0.0 },
      { f: 440.0, d: 0.45, t: 0.5 },
      { f: 523.25, d: 0.65, t: 1.0 },
      { f: 493.88, d: 0.4, t: 1.72 },
      { f: 392.0, d: 0.55, t: 2.18 },
      { f: 329.63, d: 0.85, t: 2.8 },
    ];
    for (const n of notes) {
      this.tone(n.f, n.d, 'sine', 0.06, n.t);
      this.tone(n.f * 2, n.d * 0.8, 'triangle', 0.015, n.t + 0.02);
    }
  }
}

export const audio = new SynthAudioEngine();
