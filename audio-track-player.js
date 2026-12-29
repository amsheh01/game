/* ==========================================================================
   AUDIO-TRACK-PLAYER.JS — "TODAY'S AUDIO TRACK" Retro Boombox / Sound Test
   ==========================================================================
   - Reads track metadata (title, artist, note, audioUrl, externalLink, bpm)
     from window.STORY_CONFIG.TODAYS_AUDIO_TRACK.
   - Supports local .mp3 / direct audio URLs via HTML5 Audio, plus a graceful
     externalLink button and a built-in 16-bit cozy chiptune loop when
     audioUrl is left empty.
   - Completely independent from window.AudioSFX mute state & AudioContext
     so music playback never glitches out the arcade sound effects.
   - Renders a 16-bit pixel stage with a pulsing retro boombox flanked by
     Kiddo (taupe-grey hijab, white zip-up jacket) and Boody (short dark hair,
     neat beard, black high-collar fleece — no wristband), idle when paused
     and happily dancing to the beat with floating pixel notes & hearts while
     playing!
   ========================================================================== */

(function () {
  const W = 420;
  const H = 156;
  const OUTLINE = '#12101E';
  const CHIPTUNE_DURATION = 32; // seconds per cycle for built-in Sound Test loop

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let isPlaying = false;
  let isMusicMuted = false;
  let usingExternalFile = false;
  let fileErrored = false;

  // HTML5 Audio element (completely independent from AudioSFX)
  let audioEl = null;

  // Built-in 16-bit Sound Test chiptune synth (own AudioContext, independent from AudioSFX)
  let musicCtx = null;
  let masterGain = null;
  let synthTimerId = null;
  let synthStep = 0;
  let synthElapsed = 0;
  let synthLastTs = 0;

  // Animation & beat state
  let tick = 0;
  let playSeconds = 0;
  let lastFrameTs = 0;
  let lastBeatInt = -1;
  const particles = [];

  // Stars for the Sound Test backdrop
  const STAGE_STARS = Array.from({ length: 28 }, (_, i) => ({
    x: (i * 53 + 17) % W,
    y: (i * 29 + 9) % 76,
    phase: i * 0.85,
    size: i % 4 === 0 ? 3 : 2
  }));

  // Warm 16-bit SNES-inspired melody & bassline (in Hz, 0 = rest, 32 eighth-note steps)
  const MELODY_NOTES = [
    523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 523.25,
    440.00, 0, 523.25, 659.25, 587.33, 0, 0, 0,
    523.25, 0, 659.25, 783.99, 880.00, 0, 783.99, 659.25,
    587.33, 659.25, 523.25, 0, 523.25, 0, 0, 0
  ];
  const BASS_NOTES = [
    130.81, 0, 196.00, 0, 146.83, 0, 196.00, 0,
    174.61, 0, 220.00, 0, 196.00, 0, 146.83, 0,
    130.81, 0, 196.00, 0, 174.61, 0, 220.00, 0,
    196.00, 0, 146.83, 0, 130.81, 0, 196.00, 0
  ];
  const ARP_CHORDS = [
    [261.63, 329.63, 392.00], // C
    [220.00, 261.63, 329.63], // Am
    [174.61, 220.00, 261.63], // F
    [196.00, 246.94, 293.66]  // G
  ];

  function getTrackCfg() {
    const raw = (window.STORY_CONFIG && window.STORY_CONFIG.TODAYS_AUDIO_TRACK) || {};
    return {
      title: raw.title || 'STARLIGHT CO-OP (SOUND TEST 01)',
      artist: raw.artist || 'SKYLINE 911 · DAILY PICK',
      note: raw.note || 'Put this on whenever you want a reminder of how much my heart appreciates you.',
      audioUrl: (raw.audioUrl || '').trim(),
      externalLink: (raw.externalLink || '').trim(),
      bpm: Number(raw.bpm) > 40 && Number(raw.bpm) < 220 ? Number(raw.bpm) : 112
    };
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const whole = Math.floor(sec);
    const m = Math.floor(whole / 60);
    const s = whole % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  // ---- INDEPENDENT BUILT-IN 16-BIT SYNTH (USED WHEN audioUrl IS EMPTY) ----
  function ensureMusicCtx() {
    if (!musicCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      musicCtx = new AudioCtx();
      masterGain = musicCtx.createGain();
      masterGain.gain.setValueAtTime(isMusicMuted ? 0 : 0.24, musicCtx.currentTime);
      masterGain.connect(musicCtx.destination);
    }
    if (musicCtx.state === 'suspended') {
      musicCtx.resume().catch(() => {});
    }
    return musicCtx;
  }

  function scheduleSynthStep() {
    if (!isPlaying || usingExternalFile) return;
    const ac = ensureMusicCtx();
    if (!ac || !masterGain) return;

    const cfg = getTrackCfg();
    const eighthDur = 60 / cfg.bpm / 2;
    const now = ac.currentTime;
    const idx = synthStep % MELODY_NOTES.length;

    const playNote = (freq, dur, type, vol) => {
      if (!freq) return;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    };

    // Lead melody
    const mel = MELODY_NOTES[idx];
    if (mel) playNote(mel, eighthDur * 1.45, 'square', 0.16);

    // Warm triangle bass
    const bass = BASS_NOTES[idx];
    if (bass) playNote(bass, eighthDur * 1.6, 'triangle', 0.28);

    // Soft arpeggio shimmer
    const chord = ARP_CHORDS[Math.floor(idx / 8) % ARP_CHORDS.length];
    const arpFreq = chord[idx % chord.length] * 2;
    playNote(arpFreq, eighthDur * 0.75, 'triangle', 0.08);

    // Gentle beat pulse kick on quarter beats
    if (idx % 2 === 0) {
      const kickOsc = ac.createOscillator();
      const kickGain = ac.createGain();
      kickOsc.type = 'sine';
      kickOsc.frequency.setValueAtTime(115, now);
      kickOsc.frequency.exponentialRampToValueAtTime(42, now + 0.09);
      kickGain.gain.setValueAtTime(0.22, now);
      kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      kickOsc.connect(kickGain);
      kickGain.connect(masterGain);
      kickOsc.start(now);
      kickOsc.stop(now + 0.11);
    }

    synthStep = (synthStep + 1) % MELODY_NOTES.length;
  }

  function startSynthLoop() {
    stopSynthLoop();
    const cfg = getTrackCfg();
    const stepMs = Math.round((60 / cfg.bpm / 2) * 1000);
    ensureMusicCtx();
    synthLastTs = performance.now();
    scheduleSynthStep();
    synthTimerId = setInterval(() => {
      if (!isPlaying || usingExternalFile) return;
      const now = performance.now();
      synthElapsed = (synthElapsed + (now - synthLastTs) / 1000) % CHIPTUNE_DURATION;
      synthLastTs = now;
      scheduleSynthStep();
      updateProgressUI();
    }, stepMs);
  }

  function stopSynthLoop() {
    if (synthTimerId) {
      clearInterval(synthTimerId);
      synthTimerId = null;
    }
  }

  // ---- PLAYBACK CONTROLS ----
  function setStatusMessage(msg, isWarn = false) {
    const el = document.getElementById('audio-track-status');
    if (!el) return;
    if (!msg) {
      el.classList.add('hidden');
      el.textContent = '';
      return;
    }
    el.textContent = msg;
    el.classList.toggle('is-warn', isWarn);
    el.classList.remove('hidden');
  }

  function updateControlsUI() {
    const playBtn = document.getElementById('btn-track-play');
    const muteBtn = document.getElementById('btn-track-mute');
    const badgeEl = document.getElementById('audio-deck-led');

    if (playBtn) {
      playBtn.textContent = isPlaying ? '❚❚ PAUSE' : '► PLAY';
      playBtn.classList.toggle('is-playing', isPlaying);
      playBtn.setAttribute('aria-pressed', String(isPlaying));
    }
    if (muteBtn) {
      muteBtn.textContent = isMusicMuted ? '🔇' : '🔊';
      muteBtn.title = isMusicMuted ? 'Unmute Track' : 'Mute Track (independent of SFX)';
      muteBtn.classList.toggle('is-muted', isMusicMuted);
    }
    if (badgeEl) {
      badgeEl.textContent = isPlaying ? '● PLAYING' : '● PAUSED';
      badgeEl.classList.toggle('is-playing', isPlaying);
    }
  }

  function updateProgressUI() {
    const seekEl = document.getElementById('audio-track-seek');
    const curEl = document.getElementById('audio-track-current');
    const durEl = document.getElementById('audio-track-duration');
    if (!seekEl || !curEl || !durEl) return;

    if (usingExternalFile && audioEl) {
      const dur = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : 0;
      const cur = Number.isFinite(audioEl.currentTime) ? audioEl.currentTime : 0;
      curEl.textContent = formatTime(cur);
      durEl.textContent = dur > 0 ? formatTime(dur) : '--:--';
      seekEl.value = dur > 0 ? String(Math.min(1000, Math.round((cur / dur) * 1000))) : '0';
    } else {
      curEl.textContent = formatTime(synthElapsed);
      durEl.textContent = formatTime(CHIPTUNE_DURATION);
      seekEl.value = String(Math.min(1000, Math.round((synthElapsed / CHIPTUNE_DURATION) * 1000)));
    }
  }

  async function togglePlay() {
    const cfg = getTrackCfg();

    if (isPlaying) {
      pauseTrack();
      return;
    }

    if (cfg.audioUrl && audioEl && !fileErrored) {
      usingExternalFile = true;
      audioEl.muted = isMusicMuted;
      try {
        await audioEl.play();
        isPlaying = true;
        setStatusMessage('');
        updateControlsUI();
      } catch (_) {
        // Fallback smoothly if browser blocks or file cannot play
        fileErrored = true;
        usingExternalFile = false;
        isPlaying = true;
        startSynthLoop();
        setStatusMessage(
          cfg.externalLink
            ? 'Direct audio unavailable — playing 16-bit Sound Test loop (or open link below) ♪'
            : 'Direct audio unavailable — playing built-in 16-bit Sound Test loop ♪',
          true
        );
        updateControlsUI();
      }
    } else {
      usingExternalFile = false;
      isPlaying = true;
      startSynthLoop();
      setStatusMessage('');
      updateControlsUI();
    }
  }

  function pauseTrack() {
    isPlaying = false;
    if (audioEl && !audioEl.paused) {
      audioEl.pause();
    }
    stopSynthLoop();
    updateControlsUI();
  }

  function toggleMusicMute() {
    isMusicMuted = !isMusicMuted;
    if (audioEl) {
      audioEl.muted = isMusicMuted;
    }
    if (masterGain && musicCtx) {
      masterGain.gain.setValueAtTime(isMusicMuted ? 0 : 0.24, musicCtx.currentTime);
    }
    updateControlsUI();
  }

  function seekToRatio(ratio) {
    const clamped = Math.max(0, Math.min(1, ratio));
    if (usingExternalFile && audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
      audioEl.currentTime = clamped * audioEl.duration;
    } else {
      synthElapsed = clamped * CHIPTUNE_DURATION;
      synthStep = Math.floor(clamped * MELODY_NOTES.length) % MELODY_NOTES.length;
    }
    updateProgressUI();
  }

  // ---- FLOATING PIXEL MUSIC NOTES & HEARTS ----
  function spawnMusicParticle(x, y, kind) {
    const palette = ['#FF4D79', '#38E8FF', '#FFD13B', '#38e57c'];
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 0.45,
      vy: -0.45 - Math.random() * 0.45,
      swayPhase: Math.random() * Math.PI * 2,
      life: 75 + Math.floor(Math.random() * 35),
      maxLife: 110,
      color: palette[Math.floor(Math.random() * palette.length)],
      kind // 'note1' | 'note2' | 'heart'
    });
  }

  function drawPixelParticle(p) {
    const alpha = Math.min(1, p.life / 24);
    ctx.save();
    ctx.globalAlpha = alpha;
    const x = Math.round(p.x + Math.sin(tick * 0.08 + p.swayPhase) * 4);
    const y = Math.round(p.y);
    ctx.fillStyle = p.color;

    if (p.kind === 'heart') {
      ctx.fillRect(x, y, 3, 3);
      ctx.fillRect(x + 4, y, 3, 3);
      ctx.fillRect(x, y + 2, 7, 3);
      ctx.fillRect(x + 1, y + 5, 5, 2);
      ctx.fillRect(x + 2, y + 7, 3, 1);
    } else if (p.kind === 'note2') {
      // Pixel beamed double eighth note ♫
      ctx.fillRect(x + 2, y, 8, 2);
      ctx.fillRect(x + 2, y + 2, 2, 7);
      ctx.fillRect(x + 8, y + 2, 2, 7);
      ctx.fillRect(x, y + 7, 4, 3);
      ctx.fillRect(x + 6, y + 7, 4, 3);
    } else {
      // Pixel single eighth note ♪
      ctx.fillRect(x + 2, y, 2, 8);
      ctx.fillRect(x + 4, y, 3, 2);
      ctx.fillRect(x + 5, y + 2, 2, 2);
      ctx.fillRect(x, y + 6, 4, 3);
    }
    ctx.restore();
  }

  // ---- 16-BIT STAGE, BOOMBOX & DANCING SPRITE RENDERING ----
  function drawStageBackdrop(beatPulse) {
    const sky = ctx.createLinearGradient(0, 0, 0, 118);
    sky.addColorStop(0, '#0C0A1E');
    sky.addColorStop(0.65, '#19143A');
    sky.addColorStop(1, '#291947');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 118);

    // Twinkling pixel stars
    STAGE_STARS.forEach((s) => {
      const a = 0.35 + 0.65 * ((Math.sin(tick * 0.07 + s.phase) + 1) * 0.5);
      ctx.fillStyle = `rgba(255, 232, 158, ${a.toFixed(2)})`;
      ctx.fillRect(s.x, s.y, s.size, s.size);
    });

    // Subtle arcade horizon neon bar
    ctx.fillStyle = isPlaying
      ? `rgba(255, 77, 121, ${(0.28 + beatPulse * 0.35).toFixed(2)})`
      : 'rgba(86, 75, 138, 0.35)';
    ctx.fillRect(0, 114, W, 4);

    // Retro dancefloor stage
    ctx.fillStyle = '#141029';
    ctx.fillRect(0, 118, W, H - 118);

    // Dancefloor neon grid tiles
    ctx.fillStyle = isPlaying
      ? `rgba(56, 232, 255, ${(0.12 + beatPulse * 0.14).toFixed(2)})`
      : 'rgba(86, 75, 138, 0.16)';
    for (let gx = 0; gx <= W; gx += 28) {
      ctx.fillRect(gx, 118, 2, H - 118);
    }
    ctx.fillRect(0, 134, W, 2);
    ctx.fillRect(0, 148, W, 2);

    // Beat floor glow beneath the boombox
    if (isPlaying) {
      const glowW = 110 + Math.round(beatPulse * 24);
      ctx.fillStyle = `rgba(255, 209, 59, ${(0.12 + beatPulse * 0.16).toFixed(2)})`;
      ctx.fillRect(Math.round(W / 2 - glowW / 2), 120, glowW, 24);
    }
  }

  function drawBoombox(cx, baseY, beatPulse) {
    const bounce = isPlaying ? Math.round(beatPulse * 2) : 0;
    const y = baseY - bounce;
    const x = Math.round(cx);

    // Ground shadow
    ctx.fillStyle = 'rgba(7, 5, 14, 0.65)';
    ctx.fillRect(x - 48, baseY - 2, 96, 8);

    // Sound-wave arcs radiating from speakers when playing
    if (isPlaying && beatPulse > 0.25) {
      const waveOffset = Math.round((1 - beatPulse) * 10);
      ctx.fillStyle = '#38E8FF';
      ctx.fillRect(x - 54 - waveOffset, y - 34, 3, 16);
      ctx.fillRect(x - 58 - waveOffset, y - 30, 2, 8);
      ctx.fillRect(x + 51 + waveOffset, y - 34, 3, 16);
      ctx.fillRect(x + 56 + waveOffset, y - 30, 2, 8);
    }

    // Telescoping retro antenna
    ctx.fillStyle = '#B8C0CC';
    ctx.fillRect(x + 30, y - 58, 2, 16);
    ctx.fillStyle = '#FFD13B';
    ctx.fillRect(x + 29, y - 61, 4, 4);

    // Top carry handle
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 28, y - 54, 56, 10);
    ctx.fillStyle = '#564B8A';
    ctx.fillRect(x - 26, y - 52, 52, 4);
    ctx.fillStyle = '#19143A';
    ctx.fillRect(x - 20, y - 48, 40, 4);

    // Main boombox chassis
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 46, y - 44, 92, 44);
    ctx.fillStyle = '#2B2548';
    ctx.fillRect(x - 44, y - 42, 88, 40);
    // Metallic top trim
    ctx.fillStyle = '#4B4178';
    ctx.fillRect(x - 44, y - 42, 88, 7);

    // Top-left LED status indicator
    ctx.fillStyle = isPlaying ? '#38e57c' : '#FFD13B';
    ctx.fillRect(x - 40, y - 40, 4, 3);

    // Top VU Equalizer LED bars
    const barCount = 8;
    for (let i = 0; i < barCount; i++) {
      const bx = x - 20 + i * 5;
      const lvl = isPlaying
        ? Math.max(1, Math.round(1 + ((Math.sin(tick * 0.28 + i * 1.1) + 1) * 0.5) * 4 + beatPulse * 2))
        : 1;
      const col = i < 3 ? '#38E8FF' : i < 6 ? '#FFD13B' : '#FF4D79';
      ctx.fillStyle = col;
      ctx.fillRect(bx, y - 36 - lvl, 3, lvl);
    }

    // Dual pixel speakers (Left & Right)
    const drawSpeaker = (sx) => {
      const pulsePad = isPlaying && beatPulse > 0.45 ? 1 : 0;
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(sx - 12 - pulsePad, y - 31 - pulsePad, 24 + pulsePad * 2, 24 + pulsePad * 2);
      ctx.fillStyle = '#181529';
      ctx.fillRect(sx - 10, y - 29, 20, 20);
      // Speaker cone ring
      ctx.fillStyle = isPlaying ? '#564B8A' : '#3A3261';
      ctx.fillRect(sx - 8, y - 27, 16, 16);
      ctx.fillStyle = '#12101E';
      ctx.fillRect(sx - 6, y - 25, 12, 12);
      // Center tweeter cap
      ctx.fillStyle = isPlaying && beatPulse > 0.5 ? '#FFD13B' : '#FF4D79';
      ctx.fillRect(sx - 3, y - 22, 6, 6);
    };
    drawSpeaker(x - 28);
    drawSpeaker(x + 28);

    // Center cassette tape deck window
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 13, y - 30, 26, 18);
    ctx.fillStyle = '#12101E';
    ctx.fillRect(x - 11, y - 28, 22, 14);
    // Warm cassette label stripe
    ctx.fillStyle = '#FFD13B';
    ctx.fillRect(x - 9, y - 26, 18, 3);
    // Spinning twin cassette reels
    const spin = isPlaying ? Math.floor(tick / 5) % 2 : 0;
    ctx.fillStyle = '#FFF6E5';
    ctx.fillRect(x - 8, y - 21, 5, 5);
    ctx.fillRect(x + 3, y - 21, 5, 5);
    ctx.fillStyle = '#12101E';
    ctx.fillRect(x - 7 + spin, y - 20, 2, 2);
    ctx.fillRect(x + 4 + (1 - spin), y - 20, 2, 2);

    // Bottom deck buttons (Play / Stop / FF / RW)
    const btnColors = ['#38E8FF', '#FF4D79', '#FFD13B', '#B8C0CC'];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = btnColors[i];
      ctx.fillRect(x - 11 + i * 6, y - 9, 4, 4);
    }
  }

  // Draw Kiddo (taupe-grey hijab, white zip-up jacket) or Boody (short dark hair, neat beard, black high-collar fleece — NO wristband)
  function drawDancingSprite(who, baseX, baseY, facing, beatPhase, beatPulse) {
    const ch = (window.STORY_CONFIG && window.STORY_CONFIG.CHARACTERS && window.STORY_CONFIG.CHARACTERS[who]) || {};
    const p = ch.palette || {};
    const isHer = who === 'her';
    const s = 3; // Crisp 16-bit pixel block size

    const beatStep = Math.floor(beatPhase) % 4;
    const altStep = (beatStep + (isHer ? 0 : 2)) % 4;

    // Idle vs Dancing motion
    const swayX = isPlaying ? Math.round(Math.sin(beatPhase * Math.PI + (isHer ? 0 : 0.7)) * 3.5) : 0;
    const hopY = isPlaying ? Math.round(beatPulse * 7) : 0;
    const idleBob = !isPlaying ? (Math.floor(tick / 26) % 2 === 0 ? 0 : -1) : 0;

    const drawX = Math.round(baseX + swayX);
    const drawY = Math.round(baseY - hopY);

    // Ground shadow stays anchored on the floor
    ctx.fillStyle = 'rgba(7, 5, 14, 0.55)';
    const shadowW = isPlaying ? Math.max(26, 38 - hopY) : 38;
    ctx.fillRect(Math.round(drawX - shadowW / 2), baseY - 2, shadowW, 6);

    ctx.save();
    ctx.translate(drawX, drawY);
    ctx.scale(facing, 1);

    const px = (gx, gy, gw, gh, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(gx * s), Math.round(gy * s), Math.round(gw * s), Math.round(gh * s));
    };

    const pantsCol = p.pants || (isHer ? '#1F222E' : '#1E202B');
    const shoeCol = p.sneakers || (isHer ? '#F5F6FA' : '#181920');
    const soleCol = p.sneakerSole || (isHer ? '#B8C0CC' : '#4A4E60');

    // ---- LEGS & SNEAKERS ----
    const leftLift = isPlaying && altStep === 1 ? -2 : 0;
    const rightLift = isPlaying && altStep === 3 ? -2 : 0;
    const stanceSpread = isPlaying && (altStep === 0 || altStep === 2) ? 1 : 0;

    // Back leg
    px(-5 - stanceSpread, -9 + leftLift, 4, 9, OUTLINE);
    px(-4 - stanceSpread, -9 + leftLift, 2, 6, pantsCol);
    px(-5 - stanceSpread, -3 + leftLift, 3, 2, shoeCol);
    px(-5 - stanceSpread, -1 + leftLift, 3, 1, soleCol);

    // Front leg
    px(1 + stanceSpread, -9 + rightLift, 4, 9, OUTLINE);
    px(2 + stanceSpread, -9 + rightLift, 2, 6, pantsCol);
    px(2 + stanceSpread, -3 + rightLift, 3, 2, shoeCol);
    px(2 + stanceSpread, -1 + rightLift, 3, 1, soleCol);

    // ---- TORSO ----
    const ty = -19 + idleBob;
    px(-6, ty, 12, 10, OUTLINE);
    if (isHer) {
      // Crisp white zip-up jacket (#F5F6FA) + silver zipper (#B8C0CC)
      px(-5, ty + 1, 10, 8, p.jacket || '#F5F6FA');
      px(-5, ty + 6, 4, 3, p.jacketShade || '#D5D9E4');
      px(0, ty + 1, 1, 8, p.zipper || '#B8C0CC');
    } else {
      // Black high-collar fleece (#181920) + collar rim + subtle white chest crest
      px(-5, ty + 1, 10, 8, p.jacket || '#181920');
      px(-5, ty + 1, 10, 2, p.jacketShade || '#2A2C38'); // high collar rim
      px(0, ty + 2, 1, 7, '#2f3242'); // zipper seam
      px(2, ty + 3, 2, 2, p.crest || '#EAEAEA'); // small chest crest
    }

    // ---- ARMS (Idle vs Happy Beat-Synced Dancing — NO WRISTBAND ON BOODY!) ----
    const sleeveBack = isHer ? (p.jacketShade || '#D5D9E4') : (p.jacket || '#181920');
    const sleeveFront = isHer ? (p.jacket || '#F5F6FA') : (p.jacketShade || '#2A2C38');
    const skinCol = p.skin || (isHer ? '#E4B490' : '#E2AE86');

    if (!isPlaying) {
      // Relaxed idle arms
      px(-7, ty + 2, 2, 5, sleeveBack);
      px(-7, ty + 7, 2, 2, skinCol);
      px(5, ty + 2, 2, 5, sleeveFront);
      px(5, ty + 7, 2, 2, skinCol);
    } else if (altStep === 0) {
      // Both arms happily up!
      px(-8, ty - 3, 3, 5, sleeveBack);
      px(-8, ty - 5, 2, 2, skinCol);
      px(5, ty - 3, 3, 5, sleeveFront);
      px(6, ty - 5, 2, 2, skinCol);
    } else if (altStep === 1) {
      // Front arm up, back arm grooving out
      px(-8, ty + 2, 3, 4, sleeveBack);
      px(-9, ty + 5, 2, 2, skinCol);
      px(5, ty - 3, 3, 5, sleeveFront);
      px(6, ty - 5, 2, 2, skinCol);
    } else if (altStep === 2) {
      // Arms out wide cheering!
      px(-9, ty + 1, 4, 3, sleeveBack);
      px(-10, ty + 1, 2, 2, skinCol);
      px(5, ty + 1, 4, 3, sleeveFront);
      px(8, ty + 1, 2, 2, skinCol);
    } else {
      // Back arm up, front arm grooving
      px(-8, ty - 3, 3, 5, sleeveBack);
      px(-8, ty - 5, 2, 2, skinCol);
      px(5, ty + 2, 3, 4, sleeveFront);
      px(7, ty + 5, 2, 2, skinCol);
    }

    // ---- HEAD ----
    const headBob = isPlaying && beatPulse > 0.55 ? -1 : 0;
    const hy = ty - 8 + headBob;
    if (isHer) {
      // Taupe-grey hijab (#8D847E) over black inner layer (#16161C)
      px(-5, hy - 1, 10, 10, OUTLINE);
      px(-4, hy, 8, 8, p.hijab || '#8D847E');
      px(-3, hy, 5, 1, p.hijabLight || '#A89F98');
      px(-4, hy + 7, 8, 2, p.hijabShade || '#706863');
      px(-2, hy + 1, 6, 6, p.innerLayer || '#16161C');
      px(-1, hy + 2, 5, 5, skinCol);
      // Dark brown eyes
      if (isPlaying && beatPulse > 0.65) {
        // Joyful smiling eyes ^_^
        px(2, hy + 3, 2, 1, p.eyes || '#2E1A12');
      } else {
        px(2, hy + 3, 2, 1, '#FFF6E5');
        px(3, hy + 3, 1, 1, p.eyes || '#2E1A12');
      }
      // Rosy blush when dancing
      if (isPlaying) {
        px(0, hy + 4, 1, 1, '#FF4D79');
      }
      // Happy smile
      px(2, hy + 5, 2, 1, '#FF4D79');
    } else {
      // Short dark hair (#1C1B22), neat full beard (#1C1B22), friendly grin
      px(-4, hy - 1, 8, 9, OUTLINE);
      px(-3, hy, 6, 3, p.hair || '#1C1B22');
      px(-2, hy, 4, 1, '#2f2e3b');
      px(-3, hy + 2, 6, 5, skinCol);
      if (isPlaying && beatPulse > 0.65) {
        px(1, hy + 3, 2, 1, p.eyes || '#1C1B22');
      } else {
        px(1, hy + 3, 2, 1, '#FFF6E5');
        px(2, hy + 3, 1, 1, p.eyes || '#1C1B22');
      }
      // Neat full beard + happy grin
      px(-2, hy + 5, 6, 3, p.beard || '#1C1B22');
      px(1, hy + 6, isPlaying ? 3 : 2, 1, '#FFF6E5');
    }

    ctx.restore();
  }

  function renderFrame(ts) {
    if (!ctx) return;

    const dt = lastFrameTs ? Math.min(0.05, (ts - lastFrameTs) / 1000) : 0.016;
    lastFrameTs = ts;
    tick += 1;

    const cfg = getTrackCfg();
    let beatPhase = 0;
    let beatPulse = 0;

    if (isPlaying) {
      playSeconds += dt;
      beatPhase = playSeconds * (cfg.bpm / 60);
      beatPulse = Math.pow(Math.max(0, Math.sin(beatPhase * Math.PI)), 3);

      const curBeatInt = Math.floor(beatPhase);
      if (curBeatInt !== lastBeatInt) {
        lastBeatInt = curBeatInt;
        // Spawn floating pixel music notes & hearts around boombox and sprites!
        const roll = curBeatInt % 3;
        if (roll === 0) {
          spawnMusicParticle(210 + (Math.random() - 0.5) * 44, 68, 'note1');
          spawnMusicParticle(100 + (Math.random() - 0.5) * 20, 48, 'heart');
        } else if (roll === 1) {
          spawnMusicParticle(210 + (Math.random() - 0.5) * 44, 68, 'note2');
          spawnMusicParticle(320 + (Math.random() - 0.5) * 20, 48, 'heart');
        } else {
          spawnMusicParticle(165, 72, 'note1');
          spawnMusicParticle(255, 72, 'note2');
        }
      }
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.life -= 1;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    // Only paint when the menu screen is visible (keeps CPU light while audio keeps playing!)
    const menuEl = document.getElementById('screen-menu');
    const isMenuVisible = !menuEl || menuEl.classList.contains('active');
    if (isMenuVisible) {
      ctx.imageSmoothingEnabled = false;
      drawStageBackdrop(beatPulse);
      drawDancingSprite('her', 100, 134, 1, beatPhase, beatPulse);
      drawBoombox(210, 134, beatPulse);
      drawDancingSprite('him', 320, 134, -1, beatPhase, beatPulse);
      particles.forEach(drawPixelParticle);
    }

    rafId = requestAnimationFrame(renderFrame);
  }

  // ---- INIT ----
  function init() {
    canvas = document.getElementById('audio-track-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    const cfg = getTrackCfg();

    const titleEl = document.getElementById('audio-track-title');
    const artistEl = document.getElementById('audio-track-artist');
    const noteEl = document.getElementById('audio-track-note');
    const extBtn = document.getElementById('btn-track-external');

    if (titleEl) titleEl.textContent = cfg.title;
    if (artistEl) artistEl.textContent = cfg.artist;
    if (noteEl) noteEl.textContent = cfg.note;

    if (extBtn) {
      if (cfg.externalLink) {
        extBtn.href = cfg.externalLink;
        extBtn.classList.remove('hidden');
      } else {
        extBtn.classList.add('hidden');
      }
    }

    // Prepare dedicated HTML5 Audio if audioUrl is provided
    if (cfg.audioUrl) {
      usingExternalFile = true;
      audioEl = new Audio();
      audioEl.preload = 'metadata';
      audioEl.src = cfg.audioUrl;

      audioEl.addEventListener('loadedmetadata', updateProgressUI);
      audioEl.addEventListener('timeupdate', updateProgressUI);
      audioEl.addEventListener('ended', () => {
        isPlaying = false;
        updateControlsUI();
        updateProgressUI();
      });
      audioEl.addEventListener('error', () => {
        fileErrored = true;
        if (isPlaying) {
          usingExternalFile = false;
          startSynthLoop();
          setStatusMessage(
            cfg.externalLink
              ? 'Could not load audio URL — playing 16-bit Sound Test loop (or open link) ♪'
              : 'Could not load audio URL — playing built-in 16-bit Sound Test loop ♪',
            true
          );
        }
      });
    }

    const playBtn = document.getElementById('btn-track-play');
    const muteBtn = document.getElementById('btn-track-mute');
    const seekEl = document.getElementById('audio-track-seek');

    if (playBtn) {
      playBtn.addEventListener('click', () => {
        togglePlay();
      });
    }
    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        toggleMusicMute();
      });
    }
    if (seekEl) {
      seekEl.addEventListener('input', () => {
        const val = Number(seekEl.value) || 0;
        seekToRatio(val / 1000);
      });
    }

    updateControlsUI();
    updateProgressUI();

    if (rafId) cancelAnimationFrame(rafId);
    lastFrameTs = 0;
    rafId = requestAnimationFrame(renderFrame);
  }

  window.AudioTrackPlayer = {
    init,
    togglePlay,
    pause: pauseTrack,
    isPlaying: () => isPlaying
  };
})();
