/* ==========================================================================
   AUDIO-SFX.JS — Web Audio 8-Bit / 16-Bit Arcade Sound Effects Synthesizer
   ========================================================================== */

(function () {
  let ctx = null;
  let muted = localStorage.getItem('love_fighter_muted') === '1';

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, endFreq, duration, type = 'square', gainVal = 0.14, delay = 0) {
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  function noiseBurst(duration = 0.08, gainVal = 0.16, filterFreq = 1200, delay = 0) {
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const sampleCount = Math.max(1, Math.floor(ac.sampleRate * duration));
    const buffer = ac.createBuffer(1, sampleCount, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = ac.createBufferSource();
    src.buffer = buffer;

    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, now);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(now);
  }

  window.AudioSFX = {
    isMuted: () => muted,
    setMuted(val) {
      muted = Boolean(val);
      localStorage.setItem('love_fighter_muted', muted ? '1' : '0');
      return muted;
    },
    toggleMute() {
      return this.setMuted(!muted);
    },

    cursor() {
      tone(660, 880, 0.05, 'square', 0.08);
    },

    confirm() {
      tone(523.25, 523.25, 0.06, 'square', 0.1, 0);
      tone(783.99, 783.99, 0.09, 'square', 0.11, 0.055);
      tone(1046.5, 1046.5, 0.13, 'square', 0.1, 0.11);
    },

    cancel() {
      tone(380, 220, 0.09, 'square', 0.09);
    },

    whiff() {
      noiseBurst(0.05, 0.06, 2000);
      tone(280, 140, 0.05, 'triangle', 0.05);
    },

    hitLight() {
      noiseBurst(0.06, 0.15, 2200);
      tone(320, 110, 0.07, 'square', 0.13);
    },

    hitMedium() {
      noiseBurst(0.09, 0.2, 1600);
      tone(260, 80, 0.1, 'sawtooth', 0.15);
    },

    hitHeavy() {
      noiseBurst(0.14, 0.26, 1100);
      tone(180, 48, 0.16, 'sawtooth', 0.19);
      tone(95, 40, 0.18, 'square', 0.14, 0.02);
    },

    block() {
      tone(980, 620, 0.06, 'square', 0.1);
      noiseBurst(0.04, 0.08, 3200);
    },

    hadouken() {
      tone(240, 780, 0.14, 'sawtooth', 0.13, 0);
      tone(520, 960, 0.14, 'square', 0.1, 0.04);
      noiseBurst(0.12, 0.1, 2400, 0.02);
    },

    superActivate() {
      const notes = [440, 554, 659, 880, 1108, 1318];
      notes.forEach((n, i) => tone(n, n * 1.04, 0.07, 'square', 0.12, i * 0.045));
      noiseBurst(0.22, 0.16, 3000, 0.05);
    },

    roundStart() {
      tone(440, 440, 0.08, 'square', 0.11, 0);
      tone(554, 554, 0.08, 'square', 0.11, 0.1);
      tone(659, 880, 0.18, 'square', 0.13, 0.2);
    },

    ko() {
      noiseBurst(0.28, 0.28, 900);
      tone(220, 45, 0.35, 'sawtooth', 0.2);
      tone(165, 38, 0.38, 'square', 0.16, 0.08);
    },

    victory() {
      const melody = [
        [523.25, 0.09, 0],
        [659.25, 0.09, 0.09],
        [783.99, 0.09, 0.18],
        [1046.5, 0.22, 0.27],
        [783.99, 0.09, 0.5],
        [1046.5, 0.32, 0.6]
      ];
      melody.forEach(([f, d, t]) => tone(f, f, d, 'square', 0.11, t));
    },

    slotTick() {
      tone(740, 520, 0.03, 'square', 0.07);
    },

    slotWin() {
      [587, 740, 880, 1174].forEach((f, i) => tone(f, f, 0.11, 'square', 0.11, i * 0.075));
    },

    secretUnlock() {
      const arp = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093];
      arp.forEach((f, i) => tone(f, f * 1.02, 0.1, 'square', 0.12, i * 0.055));
      tone(1046.5, 1046.5, 0.35, 'triangle', 0.13, 0.42);
    },

    messageSent() {
      tone(659, 880, 0.06, 'triangle', 0.11, 0);
      tone(880, 1174, 0.09, 'triangle', 0.11, 0.06);
    },

    heartbeat() {
      // Warm 16-bit lub-dub + sparkle chime
      tone(196, 110, 0.09, 'sine', 0.18, 0);
      tone(220, 120, 0.11, 'sine', 0.16, 0.13);
      tone(587.33, 880, 0.12, 'triangle', 0.1, 0.22);
      tone(880, 1174.66, 0.16, 'triangle', 0.09, 0.31);
    }
  };
})();
