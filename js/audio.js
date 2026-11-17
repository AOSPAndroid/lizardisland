// ============================================================================
// FLAT EARTH: synthesized sound (WebAudio). No audio files = no package size.
// Sfx.unlock() must run from a tap. Sound is suspended when the page is hidden.
// ============================================================================
(function (root) {
  'use strict';
  const GAP = { bolt: 0.03, pellet: 0.05, hit: 0.03, chip: 0.05, crumble: 0.12, roll: 0.05, rockLand: 0.05, step: 0.08 };
  const Sfx = {
    ctx: null, master: null, noiseBuf: null, last: {}, muted: false,
    unlock() {
      if (!this.ctx) {
        try {
          const AC = root.AudioContext || root.webkitAudioContext;
          this.ctx = new AC();
          this.master = this.ctx.createGain(); this.master.gain.value = this.muted ? 0 : 0.32;
          const comp = this.ctx.createDynamicsCompressor();
          this.master.connect(comp); comp.connect(this.ctx.destination);
          const len = this.ctx.sampleRate;
          this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const d = this.noiseBuf.getChannelData(0);
          for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        } catch (e) { this.ctx = null; }
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    },
    suspend() { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend(); },
    setMuted(m) { this.muted = m; if (this.master) this.master.gain.value = m ? 0 : 0.32; },
    tone(type, f0, f1, dur, vol, delay) {
      const c = this.ctx, t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t);
      if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.02);
    },
    noise(dur, vol, freq, q, delay, type, f1) {
      const c = this.ctx, t = c.currentTime + (delay || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = this.noiseBuf; f.type = type || 'bandpass'; f.frequency.setValueAtTime(freq, t); f.Q.value = q || 1;
      if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(this.master); s.start(t); s.stop(t + dur + 0.02);
    },
    // v: 0..1 loudness (distance from the camera)
    play(name, e, v) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime, k = v == null ? 1 : v;
      if (k < 0.05) return;
      if (GAP[name]) { if (this.last[name] && now - this.last[name] < GAP[name]) return; this.last[name] = now; }
      const r = Math.random(), p = e && e.pct != null ? Math.min(1, e.pct / 180) : 0;
      switch (name) {
        case 'bolt': this.tone('square', 1100 + r * 120, 520, 0.07, 0.05 * k); break;
        case 'pellet': this.noise(0.14, 0.32 * k, 1600, 0.7, 0, 'lowpass', 300); this.tone('square', 160, 60, 0.1, 0.08 * k); break;
        case 'probe': this.tone('sawtooth', 1500 + (e && e.ch ? e.ch * 900 : 0), 180, 0.22, 0.07 * k); this.noise(0.1, 0.12 * k, 4000, 1, 0, 'highpass'); break;
        case 'rock': this.noise(0.18, 0.12 * k, 500, 1, 0, 'bandpass', 1400); break;
        case 'rockLand': this.noise(0.2, 0.3 * k, 400, 0.8, 0, 'lowpass', 90); this.tone('sine', 120, 50, 0.18, 0.12 * k); break;
        case 'hit': this.tone('square', 260 + p * 300, 90, 0.08, 0.1 * k); this.noise(0.06, 0.2 * k, 1200 + p * 1500, 1, 0, 'bandpass', 400); break;
        case 'smash': this.noise(0.3, 0.4 * k, 2500, 0.6, 0, 'lowpass', 120); this.tone('sawtooth', 500, 60, 0.3, 0.12 * k); this.tone('sine', 90, 40, 0.35, 0.25 * k); break;
        case 'roll': this.noise(0.18, 0.12 * k, 700, 0.8, 0, 'bandpass', 2400); break;
        case 'teeter': this.tone('triangle', 500, 1200, 0.3, 0.08 * k); this.tone('triangle', 520, 1250, 0.3, 0.05 * k, 0.12); break;
        case 'save': this.tone('triangle', 600, 900, 0.1, 0.08 * k); this.tone('triangle', 900, 1350, 0.12, 0.08 * k, 0.09); break;
        case 'fall': this.tone('sine', 1500, 140, 1.2, 0.1 * k); this.tone('sine', 1520, 150, 1.2, 0.05 * k); break;
        case 'ko': [880, 1320, 1760].forEach((f, i) => this.tone('square', f, f, 0.09, 0.07, i * 0.07)); break;
        case 'crumble': this.noise(0.6, 0.22 * k, 220, 0.6, 0, 'lowpass', 60); break;
        case 'warn': this.noise(1.6, 0.35, 160, 0.5, 0, 'lowpass', 50); this.tone('sawtooth', 70, 40, 1.4, 0.08); break;
        case 'break': this.noise(0.22, 0.3 * k, 900, 0.8, 0, 'bandpass', 200); for (let i = 0; i < 3; i++) this.tone('square', 300 + r * 200, 120, 0.05, 0.05 * k, i * 0.04); break;
        case 'chip': this.noise(0.04, 0.08 * k, 3000, 1.5, 0, 'bandpass'); break;
        case 'dome': [523, 659, 784, 1047].forEach((f, i) => this.tone('sine', f, f * 1.01, 0.5, 0.05, i * 0.03)); this.noise(0.4, 0.08, 6000, 1, 0, 'highpass'); break;
        case 'deflect': this.tone('triangle', 2400, 2600, 0.12, 0.08 * k); this.tone('sine', 3600, 3600, 0.08, 0.04 * k); break;
        case 'flash': this.noise(0.05, 0.4 * k, 5000, 0.7, 0, 'highpass'); this.tone('sine', 3200, 6000, 0.6, 0.04 * k, 0.03); break;
        case 'dazed': [1320, 1568, 1320, 1568].forEach((f, i) => this.tone('sine', f, f, 0.08, 0.04 * k, i * 0.09)); break;
        case 'wellThrow': this.tone('sine', 300, 900, 0.3, 0.06 * k); break;
        case 'wellOn': this.tone('sawtooth', 90, 45, 1.6, 0.08 * k); this.noise(1.6, 0.12 * k, 300, 2, 0, 'bandpass', 1200); break;
        case 'jump': this.tone('triangle', 200, 700, 0.3, 0.1 * k); break;
        case 'stomp': this.noise(0.5, 0.45 * k, 600, 0.6, 0, 'lowpass', 50); this.tone('sine', 80, 30, 0.5, 0.35 * k); break;
        case 'donut': [784, 988, 1175].forEach((f, i) => this.tone('triangle', f, f, 0.08, 0.08, i * 0.06)); break;
        case 'battery': this.tone('square', 300, 1200, 0.3, 0.05); break;
        case 'superReady': [659, 880, 1319].forEach((f, i) => this.tone('square', f, f, 0.08, 0.05, i * 0.07)); break;
        case 'go': this.tone('square', 784, 784, 0.12, 0.08); this.tone('square', 1175, 1175, 0.3, 0.08, 0.14); break;
        case 'tick': this.tone('square', 660, 660, 0.06, 0.06); break;
        case 'land': this.noise(0.15, 0.15 * k, 500, 0.8, 0, 'lowpass', 120); break;
        case 'win': [392, 523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this.tone('square', f, f, 0.14, 0.06, i * 0.1)); break;
        case 'lost': [392, 370, 349, 330].forEach((f, i) => this.tone('sawtooth', f, f * 0.98, 0.3, 0.06, i * 0.28)); break;
        case 'revive': [392, 523, 659, 784].forEach((f, i) => this.tone('sine', f, f, 0.16, 0.12, i * 0.07)); break;
        case 'tap': this.tone('sine', 700, 900, 0.05, 0.08); break;
        case 'buy': [784, 988, 1175, 1568].forEach((f, i) => this.tone('triangle', f, f, 0.1, 0.1, i * 0.05)); break;
        case 'nope': this.tone('square', 180, 140, 0.15, 0.06); break;
        case 'coin': this.tone('sine', 1320, 1320, 0.05, 0.1); this.tone('sine', 1760, 1760, 0.09, 0.1, 0.05); break;
      }
    },
  };
  root.Sfx = Sfx;
  document.addEventListener('visibilitychange', () => { if (document.hidden) Sfx.suspend(); else if (Sfx.ctx) Sfx.ctx.resume(); });
})(window);
