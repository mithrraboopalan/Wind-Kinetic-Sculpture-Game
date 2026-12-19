window.Aeolian = window.Aeolian || {};

Aeolian.Audio = class SoundEngine {
  constructor() {
    this.muted = false;
    this.ctx = null;
    this.master = null;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.22;
      this.master.connect(this.ctx.destination);
    } catch (_) {
      this.ctx = null;
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.22, this.ctx.currentTime, 0.03);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  _tone(freq, duration, type = "sine", gainPeak = 0.25, slideTo = null) {
    if (this.muted || !this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playJump() {
    this._tone(260, 0.14, "triangle", 0.18, 490);
  }

  playLand() {
    this._tone(130, 0.07, "sine", 0.12, 85);
  }

  playPulse() {
    this._tone(420, 0.22, "sine", 0.16, 780);
    this._tone(630, 0.24, "triangle", 0.1, 980);
  }

  playShutterFlash() {
    // Crisp mechanical shutter click + luminous stroboscope chime
    this._tone(180, 0.05, "square", 0.11, 95);
    this._tone(740, 0.16, "sine", 0.18, 1320);
    setTimeout(() => this._tone(1046.5, 0.2, "triangle", 0.12, 1480), 35);
  }

  playOrb(count = 1) {
    const base = 520 + (count % 5) * 65;
    this._tone(base, 0.18, "sine", 0.2, base * 1.25);
    setTimeout(() => this._tone(base * 1.5, 0.22, "triangle", 0.14), 55);
  }

  playCheckpoint() {
    [440, 554.37, 659.25].forEach((f, idx) => {
      setTimeout(() => this._tone(f, 0.26, "sine", 0.15), idx * 75);
    });
  }

  playHeartBreak() {
    this._tone(240, 0.12, "sawtooth", 0.22, 110);
    setTimeout(() => this._tone(135, 0.18, "triangle", 0.2, 68), 60);
  }

  playVictory() {
    [392, 493.88, 587.33, 783.99].forEach((f, idx) => {
      setTimeout(() => this._tone(f, 0.45, "triangle", 0.18), idx * 105);
    });
  }
};
