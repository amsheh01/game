/* ==========================================================================
   GOODLUCK-CUTSCENE.JS — "GOOD LUCK TOMORROW" 3-Scene 16-Bit Cutscene
   Scene 1: Quiet evening sky, Boody upset & Kiddo gently reassuring (6 lines)
   Scene 2: Untangling the knitted scarf/blanket & wrapping up side by side
   Scene 3: Colorful 16 bit bouquet, relieved smile & final bubble reflection
   ========================================================================== */

(function () {
  const W = 640;
  const H = 360;

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let running = false;
  let tick = 0;

  // States:
  // 's1_walk' -> 's1_line' (0..5) -> 's2_untangle' -> 's2_wrap' -> 's3_bouquet' -> 's3_quote' -> 'end_card'
  let stage = 's1_walk';
  let lineIdx = 0;
  let stageTick = 0;
  let autoPlay = true;

  let kiddoX = 115;
  let boodyX = 435;
  let scarfProgress = 0; // 0 = tangled knots, 1 = smooth wrapped together
  let bouquetProgress = 0; // 0..1 handoff
  let bubbleShrink = 1; // 1 -> 0.35 in scene 3
  const warmParticles = [];

  const STARS = Array.from({ length: 54 }, (_, i) => ({
    x: (i * 89 + 23) % W,
    y: (i * 43 + 11) % 165,
    phase: i * 0.7,
    size: i % 4 === 0 ? 3 : 2
  }));

  function getCfg() {
    return window.STORY_CONFIG.GOOD_LUCK_CUTSCENE || {};
  }

  function spawnWarmSparks(x, y, count = 8) {
    for (let i = 0; i < count; i++) {
      warmParticles.push({
        x: x + (Math.random() - 0.5) * 44,
        y: y + (Math.random() - 0.5) * 16,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -0.55 - Math.random() * 0.7,
        life: 65 + Math.floor(Math.random() * 30),
        color: i % 3 === 0 ? '#FF4D79' : i % 3 === 1 ? '#FFD13B' : '#38E8FF',
        heart: i % 2 === 0
      });
    }
  }

  function start() {
    if (!canvas) {
      canvas = document.getElementById('goodluck-canvas');
      if (!canvas) return;
      ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
    }

    stop();
    stage = 's1_walk';
    lineIdx = 0;
    stageTick = 0;
    kiddoX = 115;
    boodyX = 435;
    scarfProgress = 0;
    bouquetProgress = 0;
    bubbleShrink = 1;
    warmParticles.length = 0;

    const endOverlay = document.getElementById('goodluck-end-overlay');
    if (endOverlay) endOverlay.classList.add('hidden');

    updateDialogueHUD();
    running = true;
    loop();
  }

  function stop() {
    running = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function advanceScene() {
    if (!running) return;
    const cfg = getCfg();
    const lines = cfg.scene1Lines || [];

    if (stage === 's1_walk') {
      kiddoX = 250;
      stage = 's1_line';
      lineIdx = 0;
      stageTick = 0;
      window.AudioSFX.cursor();
    } else if (stage === 's1_line') {
      if (lineIdx < lines.length - 1) {
        lineIdx += 1;
        stageTick = 0;
        window.AudioSFX.cursor();
      } else {
        stage = 's2_untangle';
        stageTick = 0;
        scarfProgress = 0;
        window.AudioSFX.messageSent();
      }
    } else if (stage === 's2_untangle') {
      scarfProgress = 1;
      stage = 's2_wrap';
      stageTick = 0;
      kiddoX = 294;
      boodyX = 346;
      spawnWarmSparks(320, 210, 14);
      window.AudioSFX.confirm();
    } else if (stage === 's2_wrap') {
      stage = 's3_bouquet';
      stageTick = 0;
      bouquetProgress = 0;
      window.AudioSFX.cursor();
    } else if (stage === 's3_bouquet') {
      bouquetProgress = 1;
      stage = 's3_quote';
      stageTick = 0;
      bubbleShrink = 1;
      spawnWarmSparks(330, 195, 18);
      window.AudioSFX.confirm();
    } else if (stage === 's3_quote') {
      stage = 'end_card';
      stageTick = 0;
      showEndCard();
    }

    updateDialogueHUD();
  }

  function showEndCard() {
    window.AudioSFX.victory();
    spawnWarmSparks(320, 180, 24);
    const cfg = getCfg();
    const endOverlay = document.getElementById('goodluck-end-overlay');
    const titleEl = document.getElementById('goodluck-end-title');
    const subEl = document.getElementById('goodluck-end-sub');
    if (titleEl && cfg.endCardTitle) titleEl.textContent = cfg.endCardTitle;
    if (subEl && cfg.endCardSub) subEl.textContent = cfg.endCardSub;
    if (endOverlay) endOverlay.classList.remove('hidden');
  }

  function updateDialogueHUD() {
    const cfg = getCfg();
    const lines = cfg.scene1Lines || [];
    const box = document.getElementById('goodluck-dialogue-bar');
    const speakerEl = document.getElementById('goodluck-speaker');
    const textEl = document.getElementById('goodluck-text');
    const stepBadge = document.getElementById('goodluck-scene-badge');
    const nextBtn = document.getElementById('btn-goodluck-next');
    if (!box || !speakerEl || !textEl) return;

    if (stage === 'end_card') {
      box.classList.add('hidden');
      if (stepBadge) stepBadge.textContent = 'FINALE ♥';
      return;
    }

    box.classList.remove('hidden');

    if (stage === 's1_walk') {
      if (stepBadge) stepBadge.textContent = 'SCENE 1 · QUIET EVENING';
      speakerEl.textContent = 'QUIET EVENING';
      speakerEl.style.color = '#38E8FF';
      textEl.textContent = 'Kiddo walks gently up to Boody...';
      if (nextBtn) nextBtn.textContent = 'NEXT ►';
    } else if (stage === 's1_line') {
      if (stepBadge) stepBadge.textContent = `SCENE 1 · ${lineIdx + 1} / ${lines.length}`;
      speakerEl.textContent = 'KIDDO (CONCERNED & GENTLE)';
      speakerEl.style.color = '#FF4D79';
      textEl.textContent = `"${lines[lineIdx] || ''}"`;
      if (nextBtn) nextBtn.textContent = 'NEXT ►';
    } else if (stage === 's2_untangle') {
      if (stepBadge) stepBadge.textContent = 'SCENE 2 · UNTANGLING TOGETHER';
      speakerEl.textContent = 'KIDDO & BOODY';
      speakerEl.style.color = '#FFD13B';
      textEl.textContent = 'A tangled knitted scarf sits between them. Gently untangling it together...';
      if (nextBtn) nextBtn.textContent = 'NEXT ►';
    } else if (stage === 's2_wrap') {
      if (stepBadge) stepBadge.textContent = 'SCENE 2 · WARM SIDE BY SIDE';
      speakerEl.textContent = 'KIDDO & BOODY';
      speakerEl.style.color = '#FFD13B';
      textEl.textContent = cfg.scene2Caption || 'Wrapped warmly in the scarf side by side ♥';
      if (nextBtn) nextBtn.textContent = 'NEXT ►';
    } else if (stage === 's3_bouquet') {
      if (stepBadge) stepBadge.textContent = 'SCENE 3 · THE BOUQUET';
      speakerEl.textContent = 'KIDDO → BOODY';
      speakerEl.style.color = '#FF4D79';
      textEl.textContent = 'Kiddo smiles softly and hands Boody a colorful flower bouquet...';
      if (nextBtn) nextBtn.textContent = 'NEXT ►';
    } else if (stage === 's3_quote') {
      if (stepBadge) stepBadge.textContent = 'SCENE 3 · REFLECTION';
      speakerEl.textContent = 'QUIET REFLECTION ♥';
      speakerEl.style.color = '#38E8FF';
      textEl.textContent = `"${cfg.scene3Line || ''}"`;
      if (nextBtn) nextBtn.textContent = 'FINISH ♥';
    }
  }

  function step() {
    tick += 1;
    stageTick += 1;

    for (let i = warmParticles.length - 1; i >= 0; i--) {
      const p = warmParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 1;
      if (p.life <= 0) warmParticles.splice(i, 1);
    }

    if (stage === 's1_walk') {
      if (kiddoX < 250) {
        kiddoX += 1.45;
      } else if (stageTick > 22) {
        stage = 's1_line';
        lineIdx = 0;
        stageTick = 0;
        window.AudioSFX.cursor();
        updateDialogueHUD();
      }
    } else if (stage === 's1_line') {
      if (autoPlay) {
        const currentLine = ((getCfg().scene1Lines || [])[lineIdx]) || '';
        const readFrames = Math.max(185, currentLine.length * 3.1);
        if (stageTick >= readFrames) {
          advanceScene();
        }
      }
    } else if (stage === 's2_untangle') {
      scarfProgress = Math.min(1, scarfProgress + 0.007);
      // Both gradually step slightly closer while untangling
      kiddoX += (278 - kiddoX) * 0.025;
      boodyX += (364 - boodyX) * 0.025;
      if (tick % 24 === 0) spawnWarmSparks(320, 224, 2);
      if (scarfProgress >= 1 && stageTick > 165) {
        advanceScene();
      }
    } else if (stage === 's2_wrap') {
      kiddoX += (294 - kiddoX) * 0.08;
      boodyX += (346 - boodyX) * 0.08;
      if (tick % 28 === 0) spawnWarmSparks(320, 198, 2);
      if (autoPlay && stageTick >= 170) {
        advanceScene();
      }
    } else if (stage === 's3_bouquet') {
      bouquetProgress = Math.min(1, bouquetProgress + 0.015);
      if (bouquetProgress >= 1 && stageTick >= 115) {
        advanceScene();
      }
    } else if (stage === 's3_quote') {
      bubbleShrink = Math.max(0.32, 1 - stageTick * 0.0042);
      if (tick % 26 === 0) spawnWarmSparks(320, 194, 2);
      if (autoPlay && stageTick >= 260) {
        advanceScene();
      }
    }
  }

  // ---- 16-BIT SCENE & CHARACTER DRAWING ----
  function drawEveningBackground() {
    // Quiet evening gradient sky
    const sky = ctx.createLinearGradient(0, 0, 0, 235);
    sky.addColorStop(0, '#0B0D26');
    sky.addColorStop(0.55, '#1B1F4B');
    sky.addColorStop(1, '#2E1A47');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 235);

    // Twinkling evening stars
    STARS.forEach((s) => {
      const alpha = 0.4 + 0.6 * ((Math.sin(tick * 0.06 + s.phase) + 1) * 0.5);
      ctx.fillStyle = `rgba(255, 232, 158, ${alpha.toFixed(2)})`;
      ctx.fillRect(s.x, s.y, s.size, s.size);
    });

    // Soft pixel moon glow
    ctx.fillStyle = 'rgba(255, 232, 158, 0.14)';
    ctx.fillRect(492, 22, 54, 54);
    ctx.fillStyle = '#FFE89E';
    ctx.fillRect(505, 34, 28, 28);
    ctx.fillStyle = '#0B0D26';
    ctx.fillRect(516, 36, 18, 20);

    // Distant quiet evening skyline silhouettes + warm windows
    const blds = [
      { x: 18, w: 54, h: 90 },
      { x: 80, w: 66, h: 120 },
      { x: 158, w: 48, h: 78 },
      { x: 430, w: 58, h: 102 },
      { x: 498, w: 72, h: 126 },
      { x: 576, w: 52, h: 86 }
    ];
    blds.forEach((b) => {
      ctx.fillStyle = '#12101E';
      ctx.fillRect(b.x, 225 - b.h, b.w, b.h);
      ctx.fillStyle = '#FFE89E';
      for (let wy = 225 - b.h + 12; wy < 210; wy += 16) {
        for (let wx = b.x + 8; wx < b.x + b.w - 10; wx += 14) {
          if (((wx + wy) % 3) !== 0) ctx.fillRect(wx, wy, 5, 6);
        }
      }
    });

    // Rooftop terrace floor & cozy low wall
    ctx.fillStyle = '#1D1833';
    ctx.fillRect(0, 225, W, 135);
    ctx.fillStyle = '#2B234A';
    ctx.fillRect(0, 225, W, 10);
    ctx.fillStyle = '#12101E';
    ctx.fillRect(0, 235, W, 4);

    // Warm pixel streetlamp on left
    ctx.fillStyle = '#12101E';
    ctx.fillRect(58, 128, 8, 97);
    ctx.fillStyle = '#FFD13B';
    ctx.fillRect(50, 114, 24, 14);
    ctx.fillStyle = 'rgba(255, 209, 59, 0.14)';
    ctx.fillRect(28, 102, 68, 44);

    // Cozy bench on right behind them
    ctx.fillStyle = '#4B3227';
    ctx.fillRect(465, 212, 88, 10);
    ctx.fillRect(475, 222, 8, 18);
    ctx.fillRect(535, 222, 8, 18);
  }

  function drawActor(who, x, y, facing, mood, opts = {}) {
    // Detailed 16 bit character sprite with exact look + scene expressions
    const ch = window.STORY_CONFIG.CHARACTERS[who].palette;
    const isHer = who === 'her';
    const s = 4; // crispy 16 bit pixel scale

    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(facing, 1);

    const px = (gx, gy, gw, gh, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(gx * s), Math.round(gy * s), Math.round(gw * s), Math.round(gh * s));
    };

    // Soft shadow
    ctx.fillStyle = 'rgba(18, 16, 30, 0.55)';
    ctx.fillRect(-7 * s, -1 * s, 14 * s, 3 * s);

    const walking = Boolean(opts.walking);
    const step = walking ? Math.floor(tick / 7) % 4 : 0;
    const bob = walking ? (step % 2 === 1 ? -1 : 0) : (Math.floor(tick / 22) % 2 === 0 ? 0 : -0.4);
    const ty = -19 + bob;
    const slump = mood === 'upset' ? 1 : 0;

    // Legs & sneakers
    const legStride = walking ? (step === 1 ? 2 : step === 3 ? -2 : 0) : 0;
    px(-5 - legStride, -9, 4, 9, '#12101E');
    px(-4 - legStride, -9, 2, 7, ch.pants);
    px(-5 - legStride, -2, 3, 2, isHer ? ch.sneakers : ch.sneakers);

    px(1 + legStride, -9, 4, 9, '#12101E');
    px(2 + legStride, -9, 2, 7, ch.pants);
    px(2 + legStride, -2, 3, 2, isHer ? ch.sneakers : ch.sneakers);

    // Torso
    px(-6, ty + slump, 12, 10, '#12101E');
    if (isHer) {
      px(-5, ty + 1 + slump, 10, 8, ch.jacket);
      px(-5, ty + 6 + slump, 4, 3, ch.jacketShade);
      px(0, ty + 1 + slump, 1, 8, ch.zipper);
    } else {
      px(-5, ty + 1 + slump, 10, 8, ch.jacket);
      px(-5, ty + 1 + slump, 10, 2, ch.jacketShade);
      px(0, ty + 2 + slump, 1, 7, '#2f3242');
      px(2, ty + 3 + slump, 2, 2, ch.crest); // white chest emblem
    }

    // Arms / Holding props
    if (opts.holdBouquet) {
      px(2, ty + 1, 6, 3, ch.jacketShade);
      px(6, ty + 1, 2, 2, ch.skin);
      drawBouquetAt(9 * s, (ty - 2) * s);
    } else if (opts.offerBouquet) {
      px(2, ty + 1, 7, 3, ch.jacket);
      px(8, ty + 1, 2, 2, ch.skin);
      drawBouquetAt((9 + opts.bouquetSlide * 5) * s, (ty - 3) * s);
    } else if (opts.untangleHands) {
      const tug = Math.round(Math.sin(tick * 0.25));
      px(2, ty + 1 + tug, 6, 3, isHer ? ch.jacket : ch.jacketShade);
      px(7, ty + 1 + tug, 2, 2, ch.skin);
    } else {
      px(-5, ty + 2 + slump, 3, 5, isHer ? ch.jacketShade : ch.jacket);
      px(3, ty + 2 + slump, 3, 5, isHer ? ch.jacket : ch.jacketShade);
      px(3, ty + 6 + slump, 2, 2, ch.skin);
    }

    // Head + Expressions
    const hy = ty - 8 + slump;
    if (isHer) {
      px(-5, hy - 1, 10, 10, '#12101E');
      px(-4, hy, 8, 8, ch.hijab); // taupe-grey hijab
      px(-4, hy + 7, 8, 2, ch.hijabShade);
      px(-2, hy + 1, 6, 6, ch.innerLayer); // black inner layer
      px(-1, hy + 2, 5, 5, ch.skin);
      // Dark brown eyes
      px(2, hy + 3, 2, 1, '#FFF6E5');
      px(3, hy + 3, 1, 1, ch.eyes);
      if (mood === 'concerned') {
        px(2, hy + 2, 2, 1, ch.eyes); // gentle concerned brow
        px(2, hy + 5, 2, 1, '#a85a68'); // soft gentle mouth
      } else {
        // Warm soft smile
        px(2, hy + 5, 2, 1, '#FF4D79');
      }
    } else {
      px(-4, hy - 1, 8, 9, '#12101E');
      px(-3, hy, 6, 3, ch.hair); // short dark hair
      px(-3, hy + 2, 6, 5, ch.skin);
      px(1, hy + 3, 2, 1, '#FFF6E5');
      px(2, hy + 3, 1, 1, ch.eyes);
      px(-2, hy + 5, 6, 3, ch.beard); // neat beard
      if (mood === 'upset') {
        // Furrowed worried brow & muted frown
        px(1, hy + 2, 2, 1, ch.hair);
        px(1, hy + 6, 2, 1, ch.skinShade);
      } else if (mood === 'relieved') {
        // Soft calm relieved smile!
        px(1, hy + 6, 3, 1, '#FFF6E5');
        px(-1, hy + 5, 1, 1, '#FF4D79');
      } else {
        px(1, hy + 6, 2, 1, '#e8d7c5');
      }
    }

    ctx.restore();
  }

  function drawBouquetAt(bx, by) {
    ctx.save();
    ctx.translate(Math.round(bx), Math.round(by));
    // Craft paper wrap
    ctx.fillStyle = '#D9B08C';
    ctx.fillRect(-5, 4, 10, 12);
    ctx.fillStyle = '#FF4D79';
    ctx.fillRect(-4, 10, 8, 3); // ribbon
    // Leafy green stems
    ctx.fillStyle = '#38e57c';
    ctx.fillRect(-9, -4, 18, 10);
    // Colorful 16 bit blooms!
    ctx.fillStyle = '#FF4D79';
    ctx.fillRect(-10, -10, 7, 7);
    ctx.fillStyle = '#FFD13B';
    ctx.fillRect(-2, -13, 8, 8);
    ctx.fillStyle = '#38E8FF';
    ctx.fillRect(4, -8, 7, 7);
    ctx.fillStyle = '#FFF6E5';
    ctx.fillRect(-5, -6, 5, 5);
    ctx.fillRect(1, -5, 4, 4);
    ctx.restore();
  }

  function drawTangledScarf(tangleProgress) {
    // tangleProgress 0 = messy tangled loops, 1 = untangled smooth ribbon
    const midX = (kiddoX + boodyX) / 2;
    const baseY = 216;
    const messAmp = (1 - tangleProgress) * 18;
    const span = 52 + tangleProgress * 18;

    const colors = ['#FF4D79', '#FFD13B', '#38E8FF'];
    for (let i = 0; i < 24; i++) {
      const t = i / 23;
      const lx = midX - span / 2 + t * span + Math.sin(t * 14 + tick * 0.12) * messAmp * 0.45;
      const ly = baseY + Math.cos(t * 18 + tick * 0.1) * messAmp * 0.55;
      ctx.fillStyle = '#12101E';
      ctx.fillRect(Math.round(lx - 5), Math.round(ly - 5), 10, 10);
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(Math.round(lx - 3), Math.round(ly - 3), 6, 6);
    }
  }

  function drawSharedWrappedScarf() {
    // Cozy knitted scarf draped snugly around both Kiddo & Boody side-by-side!
    const leftX = Math.round(kiddoX - 18);
    const rightX = Math.round(boodyX + 18);
    const y = 186;
    ctx.fillStyle = '#12101E';
    ctx.fillRect(leftX - 2, y - 2, rightX - leftX + 4, 18);
    for (let x = leftX; x < rightX; x += 8) {
      const idx = Math.floor((x - leftX) / 8) % 3;
      ctx.fillStyle = idx === 0 ? '#FF4D79' : idx === 1 ? '#FFD13B' : '#38E8FF';
      ctx.fillRect(x, y, 8, 14);
    }
    // Cozy fringed ends hanging down on outer sides
    ctx.fillStyle = '#FF4D79';
    ctx.fillRect(leftX, y + 14, 10, 18);
    ctx.fillStyle = '#FFD13B';
    ctx.fillRect(rightX - 10, y + 14, 10, 18);
  }

  function drawFloatingThoughtBubble(scaleFactor) {
    // Visual metaphor in Scene 3 ("how small the bubble is from the outside")
    const cx = 320;
    const cy = 78;
    const r = Math.max(12, Math.round(44 * scaleFactor));
    ctx.save();
    ctx.strokeStyle = '#38E8FF';
    ctx.lineWidth = 3;
    ctx.fillStyle = 'rgba(56, 232, 255, 0.12)';
    ctx.fillRect(cx - r, cy - Math.round(r * 0.7), r * 2, Math.round(r * 1.4));
    ctx.strokeRect(cx - r, cy - Math.round(r * 0.7), r * 2, Math.round(r * 1.4));
    ctx.fillStyle = '#FFF6E5';
    ctx.fillRect(cx - r + 4, cy - Math.round(r * 0.7) + 4, 5, 4);
    ctx.restore();
  }

  function render() {
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    drawEveningBackground();

    if (stage === 's1_walk' || stage === 's1_line') {
      drawActor('her', kiddoX, 248, 1, 'concerned', { walking: stage === 's1_walk' });
      drawActor('him', boodyX, 248, -1, 'upset');
      if (stage === 's1_line') {
        // Gentle pixel speech pointer above Kiddo
        ctx.fillStyle = '#12101E';
        ctx.fillRect(kiddoX - 24, 128, 48, 22);
        ctx.strokeStyle = '#FF4D79';
        ctx.lineWidth = 2;
        ctx.strokeRect(kiddoX - 24, 128, 48, 22);
        ctx.fillStyle = '#FF4D79';
        ctx.font = '8px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('♥ ...', kiddoX, 143);
      }
    } else if (stage === 's2_untangle') {
      drawActor('her', kiddoX, 248, 1, 'gentle', { untangleHands: true });
      drawActor('him', boodyX, 248, -1, 'normal', { untangleHands: true });
      drawTangledScarf(scarfProgress);
    } else if (stage === 's2_wrap') {
      drawActor('her', kiddoX, 248, 1, 'gentle');
      drawActor('him', boodyX, 248, -1, 'normal');
      drawSharedWrappedScarf();
    } else if (stage === 's3_bouquet') {
      drawActor('her', kiddoX, 248, 1, 'gentle', {
        offerBouquet: bouquetProgress < 0.85,
        bouquetSlide: bouquetProgress
      });
      drawActor('him', boodyX, 248, -1, bouquetProgress >= 0.75 ? 'relieved' : 'normal', {
        holdBouquet: bouquetProgress >= 0.85
      });
      drawSharedWrappedScarf();
    } else if (stage === 's3_quote' || stage === 'end_card') {
      drawActor('her', kiddoX, 248, 1, 'gentle');
      drawActor('him', boodyX, 248, -1, 'relieved', { holdBouquet: true });
      drawSharedWrappedScarf();
      drawFloatingThoughtBubble(bubbleShrink);
    }

    // Warm particles (pixel hearts & golden sparks)
    warmParticles.forEach((p) => {
      ctx.fillStyle = p.color;
      if (p.heart) {
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 3, 3);
        ctx.fillRect(Math.round(p.x + 4), Math.round(p.y), 3, 3);
        ctx.fillRect(Math.round(p.x), Math.round(p.y + 3), 7, 3);
        ctx.fillRect(Math.round(p.x + 2), Math.round(p.y + 6), 3, 2);
      } else {
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 4, 4);
      }
    });
  }

  function loop() {
    if (!running) return;
    step();
    render();
    rafId = requestAnimationFrame(loop);
  }

  function init() {
    const nextBtn = document.getElementById('btn-goodluck-next');
    const replayBtn = document.getElementById('btn-goodluck-replay');
    const replayEndBtn = document.getElementById('btn-goodluck-end-replay');
    const autoBtn = document.getElementById('btn-goodluck-auto');
    const c = document.getElementById('goodluck-canvas');

    if (nextBtn) {
      nextBtn.addEventListener('click', () => advanceScene());
    }
    if (c) {
      c.addEventListener('click', () => advanceScene());
    }
    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        window.AudioSFX.confirm();
        start();
      });
    }
    if (replayEndBtn) {
      replayEndBtn.addEventListener('click', () => {
        window.AudioSFX.confirm();
        start();
      });
    }
    if (autoBtn) {
      autoBtn.addEventListener('click', () => {
        autoPlay = !autoPlay;
        window.AudioSFX.cursor();
        autoBtn.textContent = autoPlay ? 'AUTO: ON' : 'AUTO: OFF';
        autoBtn.classList.toggle('active', autoPlay);
      });
    }

    window.addEventListener('keydown', (e) => {
      if (!running || e.repeat) return;
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        if (stage === 'end_card') {
          window.AudioSFX.confirm();
          if (window.ArcadeRouter) window.ArcadeRouter.showScreen('menu');
        } else {
          advanceScene();
        }
      }
    });
  }

  window.GoodLuckCutscene = {
    init,
    start,
    stop
  };
})();
