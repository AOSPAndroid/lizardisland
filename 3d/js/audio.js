// ============================================================================
// THE RABBIT HOLE: synthesized sound (WebAudio). No audio files = no package size.
// Sfx.unlock() must run from a tap. Sfx.mood(name) crossfades a quiet ambient bed
// (night street, apartment hum, the station's electric buzz, a boss pulse).
// ============================================================================
(function (root) {
  'use strict';
  const GAP = { swing: 0.05, hit: 0.03, chip: 0.05, step: 0.08, coin: 0.04, type: 0.03, clank: 0.06, ring: 0.1, shot: 0.04 };
  const Sfx = {
    ctx: null, master: null, music: null, noiseBuf: null, last: {}, muted: false, bed: null, bedName: null,
    unlock() {
      if (!this.ctx) {
        try {
          const AC = root.AudioContext || root.webkitAudioContext;
          this.ctx = new AC();
          this.master = this.ctx.createGain(); this.master.gain.value = this.muted ? 0 : 0.34;
          const comp = this.ctx.createDynamicsCompressor();
          this.master.connect(comp); comp.connect(this.ctx.destination);
          this.music = this.ctx.createGain(); this.music.gain.value = 0.5; this.music.connect(this.master);
          const len = this.ctx.sampleRate * 2;
          this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const d = this.noiseBuf.getChannelData(0);
          for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
          if (this.wantBed) this.mood(this.wantBed);
        } catch (e) { this.ctx = null; }
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    },
    suspend() { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend(); },
    setMuted(m) { this.muted = m; if (this.master) this.master.gain.value = m ? 0 : 0.34; },
    tone(type, f0, f1, dur, vol, delay, dest) {
      const c = this.ctx, t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t);
      if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(dest || this.master); o.start(t); o.stop(t + dur + 0.02);
    },
    noise(dur, vol, freq, q, delay, type, f1) {
      const c = this.ctx, t = c.currentTime + (delay || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = this.noiseBuf; f.type = type || 'bandpass'; f.frequency.setValueAtTime(freq, t); f.Q.value = q || 1;
      if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(this.master); s.start(t, Math.random()); s.stop(t + dur + 0.02);
    },
    notes(list, type, vol, gap, dur) { list.forEach((f, i) => this.tone(type || 'square', f, f, dur || 0.12, vol || 0.06, i * (gap || 0.08))); },
    play(name, v) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime, k = v == null ? 1 : v;
      if (GAP[name]) { if (this.last[name] && now - this.last[name] < GAP[name]) return; this.last[name] = now; }
      const r = Math.random();
      switch (name) {
        case 'swing': this.noise(0.12, 0.16 * k, 900, 0.9, 0, 'bandpass', 2600); break;
        case 'splash': this.noise(0.4, 0.24 * k, 1400, 0.8, 0, 'lowpass', 240); this.tone('sine', 320, 110, 0.14, 0.05 * k); break;
        case 'spin': this.noise(0.32, 0.22, 600, 0.8, 0, 'bandpass', 3000); this.tone('triangle', 300, 900, 0.3, 0.05); break;
        case 'charged': this.tone('square', 880, 1320, 0.08, 0.05); break;
        case 'hit': this.noise(0.08, 0.32 * k, 1200, 1, 0, 'lowpass', 300); this.tone('square', 220 + r * 40, 70, 0.09, 0.1 * k); break;
        case 'bosshit': this.noise(0.14, 0.4, 900, 0.8, 0, 'lowpass', 160); this.tone('sawtooth', 160, 50, 0.16, 0.12); break;
        case 'kill': this.noise(0.25, 0.3, 1600, 0.7, 0, 'lowpass', 200); [660, 440, 330].forEach((f, i) => this.tone('square', f, f * 0.98, 0.06, 0.05, i * 0.04)); break;
        case 'hurt': this.tone('sawtooth', 300, 90, 0.22, 0.14); this.noise(0.15, 0.25, 700, 1, 0, 'lowpass', 150); break;
        case 'roll': this.noise(0.16, 0.12, 500, 0.8, 0, 'bandpass', 1800); break;
        case 'coin': this.tone('square', 1320, 1320, 0.04, 0.05); this.tone('square', 1760, 1760, 0.08, 0.05, 0.04); break;
        case 'heal': this.notes([660, 880, 1100], 'triangle', 0.07, 0.05); break;
        case 'item': this.notes([523, 659, 784, 1047, 784, 1047, 1319], 'square', 0.06, 0.09, 0.14); break;
        case 'clue': this.notes([392, 466, 587, 740], 'triangle', 0.08, 0.11, 0.3); this.tone('sine', 1480, 1480, 0.6, 0.03, 0.4); break;
        case 'hyp': this.notes([294, 370, 440, 587, 740], 'sine', 0.1, 0.07, 0.4); this.noise(0.4, 0.06, 4000, 1, 0, 'highpass'); break;
        case 'falsehyp': this.notes([330, 311, 294, 277], 'sawtooth', 0.05, 0.12, 0.4); break;
        case 'wrong': this.tone('square', 200, 150, 0.15, 0.06); break;
        case 'pin': this.tone('square', 1100, 1100, 0.03, 0.05); this.noise(0.05, 0.15, 3000, 2); break;
        case 'string': this.tone('triangle', 220, 440, 0.18, 0.06); break;
        case 'flash': this.noise(0.05, 0.5, 5000, 0.7, 0, 'highpass'); this.tone('sine', 2400, 6000, 0.5, 0.04, 0.03); this.tone('square', 90, 90, 0.04, 0.08); break;
        case 'unlock': this.noise(0.05, 0.3, 3000, 3); this.tone('square', 600, 600, 0.05, 0.05, 0.08); this.tone('square', 900, 900, 0.08, 0.05, 0.14); break;
        case 'door': this.noise(0.4, 0.25, 300, 0.7, 0, 'lowpass', 80); this.tone('sawtooth', 80, 60, 0.35, 0.06); break;
        case 'chest': this.notes([392, 494, 587, 784], 'triangle', 0.08, 0.07); break;
        case 'nope': this.tone('square', 180, 140, 0.15, 0.06); break;
        case 'buzz': this.tone('sawtooth', 110, 100, 0.35, 0.1); break;
        case 'beep': this.tone('square', 1200 + r * 200, 1200, 0.05, 0.05); break;
        case 'type': this.noise(0.02, 0.1, 4000, 2); break;
        case 'tap': this.tone('sine', 700, 900, 0.04, 0.06); break;
        case 'hum': this.tone('sawtooth', 60, 58, 0.6, 0.1); this.tone('sawtooth', 120, 118, 0.6, 0.05); this.noise(0.6, 0.1, 200, 4); break;
        case 'reveal': this.noise(0.5, 0.25, 4000, 1.5, 0, 'highpass', 900); this.tone('sawtooth', 400, 120, 0.4, 0.06); break;
        case 'hey': this.tone('square', 500, 700, 0.08, 0.05); break;
        case 'boss': this.notes([110, 116, 110, 104], 'sawtooth', 0.09, 0.18, 0.4); this.noise(1.2, 0.2, 120, 0.5, 0, 'lowpass', 60); break;
        case 'phase': this.noise(0.8, 0.35, 800, 0.6, 0, 'lowpass', 80); this.notes([220, 207, 196, 185, 175], 'sawtooth', 0.07, 0.1, 0.3); break;
        case 'bossdead': this.noise(1.2, 0.4, 1200, 0.5, 0, 'lowpass', 60); this.notes([392, 523, 659, 784, 1047, 1319, 1568], 'square', 0.06, 0.11, 0.18); break;
        case 'solved': this.notes([523, 784, 1047, 1568], 'triangle', 0.08, 0.08, 0.25); break;
        case 'secret': this.notes([392, 370, 349, 523, 659, 784, 1047], 'triangle', 0.07, 0.09, 0.2); break;
        case 'clank': this.tone('square', 1800, 1700, 0.06, 0.06); this.tone('triangle', 2600, 2500, 0.1, 0.04); this.noise(0.05, 0.2, 5000, 2); break;
        case 'honk': this.tone('square', 392, 386, 0.11, 0.035 * k); this.tone('square', 494, 488, 0.16, 0.03 * k, 0.13); break;
        case 'flap': this.noise(0.35, 0.12 * k, 2600, 1.2, 0, 'bandpass', 900); break;
        case 'horn': this.tone('square', 330, 322, 0.7, 0.07); this.tone('square', 392, 386, 0.7, 0.05); this.noise(1.2, 0.18, 200, 0.6, 0, 'lowpass', 70); break;
        case 'thud': this.noise(0.35, 0.4, 300, 0.7, 0, 'lowpass', 50); this.tone('sine', 80, 40, 0.3, 0.25); break;
        case 'ring': this.noise(0.3, 0.16 * k, 2400, 3, 0, 'bandpass', 600); break;
        case 'shot': this.tone('square', 1500, 600, 0.07, 0.04 * k); break;
        case 'card': this.noise(0.1, 0.12 * k, 2400, 1.5, 0, 'bandpass', 5000); break;
        case 'tele': this.tone('square', 980, 980, 0.04, 0.03 * k); break;
        case 'down': this.notes([392, 349, 311, 262, 196], 'sawtooth', 0.07, 0.18, 0.35); break;
        case 'drink': this.noise(0.3, 0.2, 800, 1, 0, 'bandpass', 2000); this.notes([523, 659, 784], 'square', 0.05, 0.06); break;
        case 'break': this.noise(0.18, 0.3 * k, 1000, 0.8, 0, 'bandpass', 250); for (let i = 0; i < 3; i++) this.tone('square', 300 + r * 200, 120, 0.04, 0.04 * k, i * 0.03); break;
        case 'step': this.noise(0.03, 0.04 * k, 600, 1); break;
        case 'save': this.notes([523, 659, 784, 1047], 'sine', 0.08, 0.1, 0.3); break;
        case 'phantom': this.tone('sine', 1200, 600, 0.8, 0.04); this.tone('sine', 1210, 610, 0.8, 0.03); break;
        case 'door2': this.notes([300, 200], 'square', 0.04, 0.08); break;
        case 'page': this.noise(0.08, 0.08, 2400, 0.8, 0, 'highpass'); break;
        case 'push': this.noise(0.25, 0.25, 200, 0.8, 0, 'lowpass', 90); this.tone('sine', 70, 55, 0.25, 0.12); break;
      }
    },
    // ambient beds: [drone freqs, noise filter freq, noise vol, lfo rate, arp notes or null]
    BEDS: {
      night: { drone: [55, 82.4], dv: 0.025, nf: 500, nv: 0.035, arp: [220, 261.6, 329.6, 293.7], arpEvery: 1.6, av: 0.012 },
      day: { drone: [98, 146.8], dv: 0.012, nf: 1200, nv: 0.02, arp: [392, 493.9, 587.3, 523.3], arpEvery: 1.2, av: 0.012 },
      home: { drone: [60, 120], dv: 0.02, nf: 300, nv: 0.015, arp: null },
      shop: { drone: [120, 240], dv: 0.012, nf: 3000, nv: 0.006, arp: [523.3, 659.3, 784, 659.3], arpEvery: 0.9, av: 0.01 },
      tense: { drone: [46.2, 69.3], dv: 0.03, nf: 260, nv: 0.03, arp: [185, 196], arpEvery: 2.2, av: 0.015 },
      dungeon: { drone: [50, 100.9], dv: 0.03, nf: 180, nv: 0.04, arp: [146.8, 155.6, 174.6, 146.8], arpEvery: 1.4, av: 0.014 },
      boss: { drone: [41.2, 61.7], dv: 0.05, nf: 140, nv: 0.05, arp: [82.4, 82.4, 98, 92.5], arpEvery: 0.36, av: 0.03 },
      title: { drone: [55, 65.4], dv: 0.025, nf: 400, nv: 0.03, arp: [220, 261.6, 246.9, 196], arpEvery: 1.1, av: 0.016 },
      library: { drone: [65.4, 98], dv: 0.012, nf: 800, nv: 0.008, arp: [392, 329.6, 261.6, 293.7, 329.6], arpEvery: 1.8, av: 0.01 },
    },
    mood(name) {
      this.wantBed = name;
      if (!this.ctx || this.bedName === name) return;
      const c = this.ctx, t = c.currentTime;
      if (this.bed) { const old = this.bed; old.g.gain.setTargetAtTime(0.0001, t, 0.4); setTimeout(() => { try { old.nodes.forEach(n => n.stop()); } catch (e) { /* stopped */ } clearInterval(old.timer); }, 2000); }
      this.bedName = name; const B = this.BEDS[name]; if (!B) { this.bed = null; return; }
      const g = c.createGain(); g.gain.value = 0.0001; g.gain.setTargetAtTime(1, t, 0.8); g.connect(this.music);
      const nodes = [];
      for (const f of B.drone) { const o = c.createOscillator(), og = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = f * 3; og.gain.value = B.dv; o.connect(lp); lp.connect(og); og.connect(g); o.start(); nodes.push(o); }
      const s = c.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true; const nf = c.createBiquadFilter(); nf.type = 'lowpass'; nf.frequency.value = B.nf; const ng = c.createGain(); ng.gain.value = B.nv; s.connect(nf); nf.connect(ng); ng.connect(g); s.start(); nodes.push(s);
      let i = 0;
      const timer = B.arp ? setInterval(() => { if (!this.ctx || this.muted || this.bedName !== name) return; const f = B.arp[i++ % B.arp.length]; this.tone('triangle', f, f, B.arpEvery * 0.9, B.av, 0, g); }, B.arpEvery * 1000) : null;
      this.bed = { g, nodes, timer };
    },
  };
  root.Sfx = Sfx;
  document.addEventListener('visibilitychange', () => { if (document.hidden) Sfx.suspend(); else if (Sfx.ctx) Sfx.ctx.resume(); });
})(window);
