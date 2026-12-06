// Procedural Web Audio API tactile sound engine (muted by default)
class KissaAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.ambienceGain = null;
    this.ambienceNodes = [];
    this.lastTickAt = 0;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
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

  setEnabled(next) {
    this.enabled = Boolean(next);
    if (this.enabled) {
      this.startAmbience();
      this.playCeramicTap();
    } else {
      this.stopAmbience();
    }
    return this.enabled;
  }

  isEnabled() {
    return this.enabled;
  }

  playCeramicTap() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.085);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(2360, now);
    harmonic.frequency.exponentialRampToValueAtTime(1520, now + 0.06);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(gain);
    harmonic.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 0.13);
    harmonic.stop(now + 0.13);
  }

  playDialTick() {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastTickAt < 38) return;
    this.lastTickAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(540, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.028);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.032, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.035);
  }

  playTicketChime() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const notes = [660, 880, 1320];
    notes.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.04, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.26);
    });
  }

  startAmbience() {
    const ctx = this.ensureContext();
    if (!ctx || this.ambienceNodes.length > 0) return;

    // Gentle filtered kettle-steam pink noise + low warm cedar drone
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.04;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 680;
    filter.Q.value = 0.65;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.055, ctx.currentTime + 0.6);

    noise.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);
    noise.start();

    this.ambienceGain = masterGain;
    this.ambienceNodes = [noise];
  }

  stopAmbience() {
    if (!this.ctx || !this.ambienceGain) return;
    const now = this.ctx.currentTime;
    try {
      this.ambienceGain.gain.cancelScheduledValues(now);
      this.ambienceGain.gain.linearRampToValueAtTime(0.0001, now + 0.25);
    } catch {
      // Ignore audio state errors on teardown
    }
    const nodes = this.ambienceNodes;
    this.ambienceNodes = [];
    this.ambienceGain = null;
    setTimeout(() => {
      nodes.forEach((n) => {
        try {
          n.stop();
          n.disconnect();
        } catch {
          // Ignore already stopped nodes
        }
      });
    }, 280);
  }
}

export const kissaAudio = new KissaAudioEngine();
