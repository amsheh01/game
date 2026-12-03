/* ==========================================================================
   HOMEPAGE-SCENE.JS — Full-Screen Dynamic Time-of-Day 16-Bit Skyline & Rooftop
   ========================================================================== */

(function () {
  let canvas = null;
  let ctx = null;
  let rafId = null;
  let tick = 0;
  let previewMode = localStorage.getItem('love_fighter_sky_mode') || 'live'; // 'live'|'dawn'|'day'|'sunset'|'night'
  let pointerNormX = 0; // -1 to 1
  let pointerNormY = 0;

  // Celebration particles for the 6-button cheat code Easter egg
  const secretParticles = [];

  const STARS = Array.from({ length: 72 }, (_, i) => ({
    rx: ((i * 73 + 19) % 1000) / 1000,
    ry: ((i * 41 + 7) % 620) / 1000,
    phase: i * 0.65,
    size: i % 5 === 0 ? 2 : 1
  }));

  const CLOUDS = Array.from({ length: 7 }, (_, i) => ({
    x: i * 95,
    y: 26 + (i % 4) * 22,
    w: 38 + (i % 3) * 16,
    speed: 0.06 + (i % 3) * 0.03
  }));

  // Midground city skyline template (tiled cleanly across width)
  const BUILDINGS = [
    { w: 34, h: 92, roof: 'flat', windows: 3, neon: null },
    { w: 42, h: 128, roof: 'spire', windows: 4, neon: '#FF4D79' },
    { w: 28, h: 74, roof: 'watertower', windows: 2, neon: null },
    { w: 48, h: 146, roof: 'step', windows: 5, neon: '#38E8FF' },
    { w: 36, h: 104, roof: 'flat', windows: 3, neon: null },
    { w: 44, h: 118, roof: 'beacon', windows: 4, neon: '#FFD13B' },
    { w: 32, h: 86, roof: 'watertower', windows: 3, neon: null },
    { w: 50, h: 138, roof: 'spire', windows: 5, neon: null }
  ];

  // ---- COLOR HELPERS ----
  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function lerpColor(hexA, hexB, t) {
    const clamped = Math.max(0, Math.min(1, t));
    const [r1, g1, b1] = hexToRgb(hexA);
    const [r2, g2, b2] = hexToRgb(hexB);
    const r = Math.round(r1 + (r2 - r1) * clamped);
    const g = Math.round(g1 + (g2 - g1) * clamped);
    const b = Math.round(b1 + (b2 - b1) * clamped);
    return `rgb(${r},${g},${b})`;
  }

  function getEffectiveHour() {
    if (previewMode === 'dawn') return 6.45;
    if (previewMode === 'day') return 12.5;
    if (previewMode === 'sunset') return 17.55;
    if (previewMode === 'night') return 22.5;
    const now = new Date();
    return now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
  }

  function getSkyState(hour) {
    // Exact user-specified palette keyframes:
    // Day: #3B8BEB -> #8ED6FF
    // Sunset / Dawn: #2E1A47, #B83B5E, #F08A5D, #F9ED69
    // Night: #0B0D26 -> #1B1F4B (with #FFE89E window/moon glow)
    let stops;
    let starAlpha = 0;
    let windowGlow = 0;
    let cloudTint = '#FFF6E5';
    let buildingColor = '#1C2248';
    let farColor = '#283666';

    if (hour >= 5.5 && hour < 7.5) {
      // Dawn transition (Night -> Sunset/Dawn -> Day)
      const p = (hour - 5.5) / 2;
      if (p < 0.5) {
        const k = p * 2;
        stops = [
          lerpColor('#0B0D26', '#2E1A47', k),
          lerpColor('#131638', '#B83B5E', k),
          lerpColor('#1B1F4B', '#F08A5D', k),
          lerpColor('#1B1F4B', '#F9ED69', k)
        ];
        starAlpha = 1 - k * 0.85;
        windowGlow = 1 - k * 0.6;
      } else {
        const k = (p - 0.5) * 2;
        stops = [
          lerpColor('#2E1A47', '#3B8BEB', k),
          lerpColor('#B83B5E', '#5EB2F5', k),
          lerpColor('#F08A5D', '#76C7FA', k),
          lerpColor('#F9ED69', '#8ED6FF', k)
        ];
        starAlpha = 0.15 * (1 - k);
        windowGlow = 0.4 * (1 - k);
      }
      cloudTint = '#FFD1B8';
      buildingColor = '#21193B';
      farColor = '#322654';
    } else if (hour >= 7.5 && hour < 16.5) {
      // Crisp Day
      stops = ['#3B8BEB', '#56A4F2', '#73BFF9', '#8ED6FF'];
      starAlpha = 0;
      windowGlow = 0;
      cloudTint = '#FFF6E5';
      buildingColor = '#273866';
      farColor = '#3C5994';
    } else if (hour >= 16.5 && hour < 19.0) {
      // Sunset transition (Day -> Sunset -> Night)
      const p = (hour - 16.5) / 2.5;
      if (p < 0.55) {
        const k = p / 0.55;
        stops = [
          lerpColor('#3B8BEB', '#2E1A47', k),
          lerpColor('#56A4F2', '#B83B5E', k),
          lerpColor('#73BFF9', '#F08A5D', k),
          lerpColor('#8ED6FF', '#F9ED69', k)
        ];
        starAlpha = k * 0.25;
        windowGlow = k * 0.7;
      } else {
        const k = (p - 0.55) / 0.45;
        stops = [
          lerpColor('#2E1A47', '#0B0D26', k),
          lerpColor('#B83B5E', '#111536', k),
          lerpColor('#F08A5D', '#161A40', k),
          lerpColor('#F9ED69', '#1B1F4B', k)
        ];
        starAlpha = 0.25 + k * 0.75;
        windowGlow = 0.7 + k * 0.3;
      }
      cloudTint = '#F08A5D';
      buildingColor = '#1C1433';
      farColor = '#2D1D4A';
    } else {
      // Night (19:00 -> 5:30)
      stops = ['#0B0D26', '#101332', '#15193F', '#1B1F4B'];
      starAlpha = 1;
      windowGlow = 1;
      cloudTint = '#262C63';
      buildingColor = '#12101E';
      farColor = '#191D42';
    }

    return { stops, starAlpha, windowGlow, cloudTint, buildingColor, farColor };
  }

  function resizeCanvas() {
    if (!canvas) return;
    const h = 270;
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    const w = Math.max(320, Math.min(720, Math.round(h * aspect)));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      ctx.imageSmoothingEnabled = false;
    }
  }

  function drawScene() {
    if (!canvas || !ctx) return;
    resizeCanvas();

    const w = canvas.width;
    const h = canvas.height;
    const hour = getEffectiveHour();
    const sky = getSkyState(hour);
    const horizonY = Math.round(h * 0.8);

    // 1. Multi-stop 16-bit Sky Gradient (quantized bands for authentic SNES look)
    const grad = ctx.createLinearGradient(0, 0, 0, horizonY);
    grad.addColorStop(0, sky.stops[0]);
    grad.addColorStop(0.38, sky.stops[1]);
    grad.addColorStop(0.72, sky.stops[2]);
    grad.addColorStop(1, sky.stops[3]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 2. Twinkling Stars (6:00 PM - 6:00 AM / dusk & dawn)
    if (sky.starAlpha > 0.02) {
      STARS.forEach((st) => {
        const twinkle = (Math.sin(tick * 0.06 + st.phase) + 1) * 0.5;
        const alpha = sky.starAlpha * (0.35 + twinkle * 0.65);
        ctx.fillStyle = st.phase % 3 < 0.8 ? `rgba(255,232,158,${alpha.toFixed(2)})` : `rgba(255,246,229,${alpha.toFixed(2)})`;
        const sx = Math.round(st.rx * w - pointerNormX * 4);
        const sy = Math.round(st.ry * horizonY);
        ctx.fillRect(sx, sy, st.size, st.size);
      });
    }

    // 3. Pixel Sun (6:00 AM - 6:00 PM) OR Pixel Moon (6:00 PM - 6:00 AM)
    const isDayArc = hour >= 6 && hour < 18;
    const arcT = isDayArc
      ? (hour - 6) / 12
      : (hour >= 18 ? hour - 18 : hour + 6) / 12;

    const bodyX = Math.round(w * (0.1 + arcT * 0.8) - pointerNormX * 6);
    const bodyY = Math.round(horizonY - 22 - Math.sin(arcT * Math.PI) * (horizonY - 56) - pointerNormY * 4);

    if (isDayArc) {
      // Pixel Sun with warm aura
      const sunPulse = Math.floor(tick / 18) % 2;
      ctx.fillStyle = 'rgba(249, 237, 105, 0.22)';
      ctx.fillRect(bodyX - 15 - sunPulse, bodyY - 15 - sunPulse, 30 + sunPulse * 2, 30 + sunPulse * 2);
      ctx.fillStyle = '#F9ED69';
      ctx.fillRect(bodyX - 10, bodyY - 10, 20, 20);
      ctx.fillStyle = '#FFD13B';
      ctx.fillRect(bodyX - 12, bodyY - 6, 24, 12);
      ctx.fillRect(bodyX - 6, bodyY - 12, 12, 24);
      ctx.fillStyle = '#FFF6E5';
      ctx.fillRect(bodyX - 6, bodyY - 6, 12, 12);
    } else {
      // Pixel Moon (#FFE89E glow)
      ctx.fillStyle = 'rgba(255, 232, 158, 0.16)';
      ctx.fillRect(bodyX - 16, bodyY - 16, 32, 32);
      ctx.fillStyle = 'rgba(255, 232, 158, 0.30)';
      ctx.fillRect(bodyX - 12, bodyY - 12, 24, 24);
      ctx.fillStyle = '#FFE89E';
      ctx.fillRect(bodyX - 9, bodyY - 9, 18, 18);
      ctx.fillStyle = '#FFF6E5';
      ctx.fillRect(bodyX - 7, bodyY - 7, 12, 12);
      // Crescent cutout matching sky color
      ctx.fillStyle = sky.stops[0];
      ctx.fillRect(bodyX + 1, bodyY - 9, 9, 14);
    }

    // 4. Drifting Pixel Clouds (parallax 0.18)
    ctx.fillStyle = sky.cloudTint;
    CLOUDS.forEach((cl) => {
      const cx = Math.round(((cl.x + tick * cl.speed) % (w + 90)) - 45 - pointerNormX * 8);
      const cy = Math.round(cl.y - pointerNormY * 3);
      ctx.fillRect(cx, cy, cl.w, 8);
      ctx.fillRect(cx + 6, cy - 5, cl.w - 14, 5);
      ctx.fillRect(cx + 12, cy - 8, Math.max(8, cl.w - 26), 4);
    });

    // 5. Far Silhouette Skyline (parallax 0.35)
    ctx.fillStyle = sky.farColor;
    const farShift = Math.round(-pointerNormX * 11);
    for (let x = -40; x < w + 60; x += 38) {
      const bh = 42 + ((x * 17) % 58);
      ctx.fillRect(x + farShift, horizonY - bh, 34, bh + 30);
    }

    // 6. Midground Detailed City Skyline (parallax 0.65)
    const midShift = Math.round(-pointerNormX * 18);
    let bx = -30 + midShift;
    let bIdx = 0;
    while (bx < w + 60) {
      const b = BUILDINGS[bIdx % BUILDINGS.length];
      const by = horizonY - b.h + 14;

      // Building body
      ctx.fillStyle = sky.buildingColor;
      ctx.fillRect(bx, by, b.w, b.h + 30);
      // Subtle highlight edge
      ctx.fillStyle = 'rgba(255,246,229,0.06)';
      ctx.fillRect(bx, by, 2, b.h);

      // Rooftop features
      if (b.roof === 'spire') {
        ctx.fillStyle = sky.buildingColor;
        ctx.fillRect(bx + Math.floor(b.w / 2) - 4, by - 10, 8, 10);
        ctx.fillRect(bx + Math.floor(b.w / 2) - 1, by - 22, 2, 12);
        // Blinking red aviation beacon (#E62E45)
        if (Math.floor(tick / 24) % 2 === 0) {
          ctx.fillStyle = '#E62E45';
          ctx.fillRect(bx + Math.floor(b.w / 2) - 1, by - 24, 3, 3);
        }
      } else if (b.roof === 'watertower') {
        ctx.fillStyle = '#2A2440';
        ctx.fillRect(bx + 7, by - 14, 2, 14);
        ctx.fillRect(bx + b.w - 11, by - 14, 2, 14);
        ctx.fillStyle = '#4B3D6B';
        ctx.fillRect(bx + 5, by - 22, b.w - 12, 9);
      } else if (b.roof === 'step') {
        ctx.fillStyle = sky.buildingColor;
        ctx.fillRect(bx + 6, by - 10, b.w - 12, 10);
      }

      // Neon rooftop billboard on select towers
      if (b.neon) {
        const signOn = sky.windowGlow > 0.2 || Math.floor(tick / 30) % 3 !== 0;
        ctx.fillStyle = '#12101E';
        ctx.fillRect(bx + 5, by - 15, b.w - 10, 11);
        ctx.fillStyle = signOn ? b.neon : '#352D52';
        ctx.fillRect(bx + 7, by - 13, b.w - 14, 7);
      }

      // Building Windows (light up #FFE89E at night!)
      const cols = b.windows;
      const spacingX = Math.floor((b.w - 8) / cols);
      for (let wy = by + 8; wy < horizonY - 8; wy += 10) {
        for (let c = 0; c < cols; c++) {
          const wx = bx + 5 + c * spacingX;
          const seed = (bIdx * 13 + wy * 7 + c * 3) % 11;
          if (sky.windowGlow > 0.25) {
            // Night/Sunset lit windows (#FFE89E)
            if (seed > 2) {
              ctx.fillStyle = seed === 9 ? '#38E8FF' : seed === 10 ? '#FF4D79' : '#FFE89E';
              ctx.globalAlpha = Math.min(1, 0.35 + sky.windowGlow * 0.65);
              ctx.fillRect(wx, wy, 4, 5);
              ctx.globalAlpha = 1;
            } else {
              ctx.fillStyle = '#1E224A';
              ctx.fillRect(wx, wy, 4, 5);
            }
          } else {
            // Daytime reflective glass
            ctx.fillStyle = '#6FB5F7';
            ctx.fillRect(wx, wy, 4, 5);
          }
        }
      }

      bx += b.w + 4;
      bIdx += 1;
    }

    // 7. Foreground Rooftop Ledge & String Lights (parallax 1.0)
    const fgShift = Math.round(-pointerNormX * 26);
    const roofTop = horizonY + 4;
    ctx.fillStyle = '#12101E';
    ctx.fillRect(0, roofTop, w, h - roofTop);
    ctx.fillStyle = '#2B2447';
    ctx.fillRect(0, roofTop, w, 4);

    // Brick parapet texture
    ctx.fillStyle = '#1D1833';
    for (let x = (fgShift % 28) - 28; x < w + 28; x += 28) {
      ctx.fillRect(x, roofTop + 10, 14, 5);
      ctx.fillRect(x + 14, roofTop + 19, 14, 5);
    }

    // Cozy Rooftop String Lights
    for (let x = (fgShift % 24) - 24; x < w + 24; x += 24) {
      const sag = Math.round(Math.sin((x - fgShift) * 0.13) * 3);
      const isLit = sky.windowGlow > 0.2 || previewMode === 'sunset';
      const blink = ((Math.floor(x / 24) + Math.floor(tick / 20)) % 2 === 0);
      ctx.fillStyle = isLit
        ? (blink ? '#FFD13B' : '#FF4D79')
        : '#4A436B';
      ctx.fillRect(x, roofTop - 4 + sag, 3, 3);
    }

    // 8. Secret Celebration Heart & Gold Star Rain (if triggered)
    for (let i = secretParticles.length - 1; i >= 0; i--) {
      const sp = secretParticles[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      if (sp.y > h + 16) {
        secretParticles.splice(i, 1);
        continue;
      }
      if (sp.kind === 'heart') {
        ctx.fillStyle = '#FF4D79';
        ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 2, 2);
        ctx.fillRect(Math.round(sp.x + 3), Math.round(sp.y), 2, 2);
        ctx.fillRect(Math.round(sp.x), Math.round(sp.y + 2), 5, 2);
        ctx.fillRect(Math.round(sp.x + 1), Math.round(sp.y + 4), 3, 1);
      } else {
        const confettiMap = {
          gold: '#FFD13B',
          cyan: '#38E8FF',
          mint: '#38e57c',
          cream: '#FFF6E5'
        };
        ctx.fillStyle = confettiMap[sp.kind] || '#FFD13B';
        ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 3, 2);
      }
    }

    updateClockLabel();
  }

  function updateClockLabel() {
    const el = document.getElementById('sky-clock-readout');
    if (!el) return;
    if (previewMode === 'live') {
      const now = new Date();
      el.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      el.textContent = previewMode.toUpperCase();
    }
  }

  function loop() {
    tick += 1;
    drawScene();
    rafId = requestAnimationFrame(loop);
  }

  function setPreviewMode(mode) {
    previewMode = ['live', 'dawn', 'day', 'sunset', 'night'].includes(mode) ? mode : 'live';
    localStorage.setItem('love_fighter_sky_mode', previewMode);
    document.querySelectorAll('.sky-mode-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.sky === previewMode);
    });
    drawScene();
  }

  function triggerSecretCelebration() {
    if (!canvas) return;
    const w = canvas.width;
    const kinds = ['heart', 'gold', 'cyan', 'heart', 'mint', 'cream'];
    for (let i = 0; i < 140; i++) {
      secretParticles.push({
        x: Math.random() * w,
        y: -Math.random() * 160,
        vx: (Math.random() - 0.5) * 0.55,
        vy: 0.9 + Math.random() * 1.5,
        kind: kinds[i % kinds.length]
      });
    }
  }

  function init() {
    canvas = document.getElementById('homepage-sky-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    window.addEventListener('pointermove', (e) => {
      pointerNormX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerNormY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    });

    document.querySelectorAll('.sky-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (window.AudioSFX) window.AudioSFX.cursor();
        setPreviewMode(btn.dataset.sky);
      });
    });

    setPreviewMode(previewMode);
    if (!rafId) loop();
  }

  window.HomepageScene = {
    init,
    setPreviewMode,
    triggerSecretCelebration
  };
})();
