/**
 * Countdown Collector - Synthesized Web Audio Engine
 * Provides rich soundscapes, dynamic heartbeats, procedural clock chimes, and adaptive tempo changes.
 */

class AudioEngine {
  private ctx: AudioContext | null = null;
  private isEnabled: boolean = false;
  private volume: number = 0.5;

  // Synthesis loops and handles
  private droneOsc: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private heartbeatInterval: any = null;
  private heartbeatActive: boolean = false;
  private lastHeartbeatTime: number = 0;

  constructor() {
    // Lazy initialize when user interacts
  }

  public init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.isEnabled = true;
      this.startDrone();
    } catch (e) {
      console.error("Web Audio API not supported", e);
    }
  }

  public setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
    if (enabled) {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      this.startDrone();
    } else {
      this.stopDrone();
    }
  }

  public setVolume(vol: number) {
    this.volume = vol;
    if (this.droneGain && this.ctx) {
      this.droneGain.gain.setValueAtTime(vol * 0.15, this.ctx.currentTime);
    }
  }

  // A subtle temporal background drone that modulates based on remaining time
  private startDrone() {
    if (!this.isEnabled || !this.ctx) return;
    try {
      this.stopDrone();

      const ctx = this.ctx;
      this.droneOsc = ctx.createOscillator();
      this.droneGain = ctx.createGain();

      this.droneOsc.type = 'sawtooth';
      this.droneOsc.frequency.setValueAtTime(55, ctx.currentTime); // A1 note (subtle low pitch)

      // Add a lowpass filter to make it organic and deep
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(150, ctx.currentTime);

      this.droneOsc.connect(filter);
      filter.connect(this.droneGain);
      this.droneGain.connect(ctx.destination);

      this.droneGain.gain.setValueAtTime(this.volume * 0.12, ctx.currentTime);
      this.droneOsc.start();
    } catch (e) {
      console.warn("Drone failed to start", e);
    }
  }

  private stopDrone() {
    if (this.droneOsc) {
      try {
        this.droneOsc.stop();
      } catch (e) {}
      this.droneOsc.disconnect();
      this.droneOsc = null;
    }
    if (this.droneGain) {
      this.droneGain.disconnect();
      this.droneGain = null;
    }
  }

  // Adapts the drone parameters based on percentage of time remaining (0.0 to 1.0)
  public updateDroneIntensity(timeRatio: number) {
    if (!this.isEnabled || !this.ctx || !this.droneOsc) return;
    try {
      const ctx = this.ctx;
      // As time gets lower, raise the frequency or add vibrato, and open the lowpass somewhat for urgency
      const freq = 55 + (1 - timeRatio) * 45; // range 55Hz (A1) to 100Hz
      this.droneOsc.frequency.setTargetAtTime(freq, ctx.currentTime, 0.5);
    } catch (e) {}
  }

  // Play a beautiful, customized synthesis sound based on collected clock type
  public playCollectionChime(type: string, isStreak: boolean = false, streakMultiplier: number = 1) {
    if (!this.isEnabled || !this.ctx) return;
    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;

      // Base nodes
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2000, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(this.volume * 0.4, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (type === 'GOLDEN' ? 1.2 : 0.6));

      // Dual oscillators for rich chiming harmonics (perfect relative intervals)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();

      let freq1 = 523.25; // C5 (Common)
      let freq2 = 783.99; // G5

      if (type === 'RARE') {
        freq1 = 587.33; // D5
        freq2 = 1174.66; // D6
      } else if (type === 'GOLDEN') {
        freq1 = 659.25; // E5
        freq2 = 1318.51; // E6
      } else if (type === 'DECAYING') {
        freq1 = 440.00; // A4
        freq2 = 880.00; // A5
      } else if (type === 'PHANTOM') {
        freq1 = 698.46; // F5
        freq2 = 1046.50; // C6
      } else if (type === 'CURSED') {
        freq1 = 349.23; // F4
        freq2 = 554.37; // C#5 (slightly tense, minor second/major third vibe)
      }

      // If multiplier is high, step it up!
      if (isStreak && streakMultiplier > 1) {
        const factor = 1 + (streakMultiplier * 0.08);
        freq1 *= factor;
        freq2 *= factor;
      }

      osc1.frequency.setValueAtTime(freq1, now);
      osc2.frequency.setValueAtTime(freq2, now);

      // Unique sweeps for retro sci-fi flair
      if (type === 'GOLDEN') {
        osc1.frequency.exponentialRampToValueAtTime(freq1 * 1.5, now + 0.5);
        osc2.frequency.exponentialRampToValueAtTime(freq2 * 1.5, now + 0.5);
      } else if (type === 'PHANTOM') {
        // Frequency waver
        osc1.frequency.linearRampToValueAtTime(freq1 * 0.9, now + 0.2);
        osc1.frequency.linearRampToValueAtTime(freq1 * 1.1, now + 0.4);
      }

      osc1.type = 'sine';
      osc2.type = 'triangle';

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);

      osc1.stop(now + 1.5);
      osc2.stop(now + 1.5);
    } catch (e) {
      console.warn("Chime failed", e);
    }
  }

  // Urgent heartbeats that trigger at increasing speeds
  public triggerTick(isDanger: boolean = false, volumeFactor: number = 1.0) {
    if (!this.isEnabled || !this.ctx) return;
    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = isDanger ? 'sawtooth' : 'triangle';
      const baseFreq = isDanger ? 90 : 120;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(20, now + 0.08);

      gain.gain.setValueAtTime(this.volume * 0.3 * volumeFactor, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isDanger ? 120 : 80, now);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.1);
    } catch (e) {}
  }

  // Triggered when hitting leeches or freezing traps
  public playHazardHit(type: string) {
    if (!this.isEnabled || !this.ctx) return;
    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(type === 'LEECH' ? 180 : 100, now);
      osc.frequency.linearRampToValueAtTime(type === 'LEECH' ? 60 : 40, now + 0.25);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(300, now);

      gain.gain.setValueAtTime(this.volume * 0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.3);
    } catch (e) {}
  }

  public playGameOver() {
    if (!this.isEnabled || !this.ctx) return;
    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;

      // Dramatically crashing frequency slide
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(40, now + 1.2);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(300, now);
      filter.frequency.exponentialRampToValueAtTime(50, now + 1.0);

      gain.gain.setValueAtTime(this.volume * 0.5, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 1.5);
    } catch (e) {}
  }

  public playDynamicHeartbeat(timeLeft: number) {
    // Keeps track of when to trigger periodic heartbeat thumps depending on remaining seconds.
    // Time < 5s -> rapid double thumps. Time < 15s -> active single thumps.
    if (!this.isEnabled || timeLeft <= 0) return;
    const now = Date.now();
    let speed = 1500; // ms between heartbeat beats

    if (timeLeft <= 5) {
      speed = 350; // extra rapid panic tempo
    } else if (timeLeft <= 10) {
      speed = 550; // rapid warning tempo
    } else if (timeLeft <= 18) {
      speed = 900; // high stakes pacing
    } else {
      // Normal state, no active heartbeat sound necessary unless requested, keep it clean.
      return; 
    }

    if (now - this.lastHeartbeatTime >= speed) {
      this.lastHeartbeatTime = now;
      this.triggerTick(true, timeLeft <= 5 ? 1.0 : 0.6);
      
      // Double beat logic for urgent clinical panic loop
      if (timeLeft <= 10) {
        setTimeout(() => {
          this.triggerTick(true, timeLeft <= 5 ? 0.8 : 0.4);
        }, 120);
      }
    }
  }
}

export const GameAudio = new AudioEngine();
