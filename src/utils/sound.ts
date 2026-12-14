class SoundEngine {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(freq: number, startTimeOffset: number, duration: number, type: OscillatorType = 'sine', volume = 0.08) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + startTimeOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playCorrect(enabled: boolean) {
    if (!enabled) return;
    this.playTone(523.25, 0, 0.14, 'triangle', 0.08);
    this.playTone(659.25, 0.08, 0.18, 'triangle', 0.09);
    this.playTone(783.99, 0.16, 0.24, 'triangle', 0.08);
  }

  playFlagged(enabled: boolean) {
    if (!enabled) return;
    this.playTone(330, 0, 0.16, 'sine', 0.06);
    this.playTone(261.63, 0.1, 0.22, 'sine', 0.06);
  }

  playResolved(enabled: boolean) {
    if (!enabled) return;
    this.playTone(440, 0, 0.12, 'triangle', 0.08);
    this.playTone(554.37, 0.08, 0.12, 'triangle', 0.08);
    this.playTone(659.25, 0.16, 0.14, 'triangle', 0.09);
    this.playTone(880, 0.24, 0.28, 'triangle', 0.09);
  }

  playMasteryFanfare(enabled: boolean) {
    if (!enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, idx * 0.11, 0.35, 'triangle', 0.1);
    });
  }
}

export const soundEngine = new SoundEngine();
