// Procedural Web Audio API Music-Box Melody ("Happy Birthday")
// Zero external audio files, only plays when explicitly triggered by a user gesture.

const NOTES: Array<{ freq: number; duration: number; delay: number }> = [
  // "Happy birthday to you"
  { freq: 392.0, duration: 0.32, delay: 0.0 },
  { freq: 392.0, duration: 0.22, delay: 0.35 },
  { freq: 440.0, duration: 0.5, delay: 0.6 },
  { freq: 392.0, duration: 0.5, delay: 1.15 },
  { freq: 523.25, duration: 0.5, delay: 1.7 },
  { freq: 493.88, duration: 0.9, delay: 2.25 },

  // "Happy birthday to you"
  { freq: 392.0, duration: 0.32, delay: 3.3 },
  { freq: 392.0, duration: 0.22, delay: 3.65 },
  { freq: 440.0, duration: 0.5, delay: 3.9 },
  { freq: 392.0, duration: 0.5, delay: 4.45 },
  { freq: 587.33, duration: 0.5, delay: 5.0 },
  { freq: 523.25, duration: 0.9, delay: 5.55 },

  // "Happy birthday dear Wife"
  { freq: 392.0, duration: 0.32, delay: 6.6 },
  { freq: 392.0, duration: 0.22, delay: 6.95 },
  { freq: 783.99, duration: 0.5, delay: 7.2 },
  { freq: 659.25, duration: 0.5, delay: 7.75 },
  { freq: 523.25, duration: 0.5, delay: 8.3 },
  { freq: 493.88, duration: 0.5, delay: 8.85 },
  { freq: 440.0, duration: 0.95, delay: 9.4 },

  // "Happy birthday to you"
  { freq: 698.46, duration: 0.32, delay: 10.5 },
  { freq: 698.46, duration: 0.22, delay: 10.85 },
  { freq: 659.25, duration: 0.5, delay: 11.1 },
  { freq: 523.25, duration: 0.5, delay: 11.65 },
  { freq: 587.33, duration: 0.5, delay: 12.2 },
  { freq: 523.25, duration: 1.2, delay: 12.75 },
];

export class MusicBoxPlayer {
  private ctx: AudioContext | null = null;
  private stopTimer: number | null = null;
  private isPlaying = false;
  private shouldLoop = false;

  public play(onEnd?: () => void, options?: { loop?: boolean; volume?: number }): void {
    this.stop();
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    this.shouldLoop = !!options?.loop;
    const peakGain = options?.volume ?? 0.13;

    const ctx = new AudioCtx();
    this.ctx = ctx;
    this.isPlaying = true;

    const schedulePhrase = () => {
      if (!this.ctx || !this.isPlaying) return;
      const now = this.ctx.currentTime + 0.06;

      NOTES.forEach(({ freq, duration, delay }) => {
        if (!this.ctx) return;
        const start = now + delay;

        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const harmonicGain = this.ctx.createGain();

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(freq, start);

        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(freq * 2, start);

        harmonicGain.gain.setValueAtTime(0.11, start);

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(peakGain, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration + 0.55);

        osc1.connect(gain);
        osc2.connect(harmonicGain);
        harmonicGain.connect(gain);
        gain.connect(this.ctx.destination);

        osc1.start(start);
        osc2.start(start);
        osc1.stop(start + duration + 0.6);
        osc2.stop(start + duration + 0.6);
      });

      this.stopTimer = window.setTimeout(() => {
        if (this.shouldLoop && this.isPlaying) {
          schedulePhrase();
        } else {
          this.stop();
          onEnd?.();
        }
      }, 14800);
    };

    schedulePhrase();
  }

  public stop(): void {
    this.shouldLoop = false;
    if (this.stopTimer !== null) {
      window.clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }
    if (this.ctx) {
      try {
        this.ctx.close();
      } catch {
        // Ignore already-closed AudioContext
      }
      this.ctx = null;
    }
    this.isPlaying = false;
  }

  public get active(): boolean {
    return this.isPlaying;
  }
}
