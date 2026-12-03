/* ==========================================================================
   DATE-MINIGAME.JS — "Let's Go on a Date" 16-Bit Interactive Date Adventures
   ========================================================================== */

(function () {
  let canvas = null;
  let ctx = null;
  let rafId = null;
  let tick = 0;

  let currentAdventureId = 'cafe';
  let stepIdx = 0;
  let happyPct = 0;
  let selectedProps = [];
  let latestReaction = 'Choose your date adventure and pick sweet moments together!';
  let cameraFlashAlpha = 0;
  let dateCompleted = false;

  const floatingHearts = [];

  function spawnHappyHearts(count = 10) {
    for (let i = 0; i < count; i++) {
      floatingHearts.push({
        x: 240 + Math.random() * 160,
        y: 165 + Math.random() * 40,
        vx: (Math.random() - 0.5) * 0.9,
        vy: -1.1 - Math.random() * 1.1,
        life: 60 + Math.floor(Math.random() * 35),
        color: i % 2 === 0 ? '#FF4D79' : '#FFD13B'
      });
    }
  }

  function updateHappyBarUI() {
    const fill = document.getElementById('happy-bar-fill');
    const pct = document.getElementById('happy-bar-pct');
    if (fill) fill.style.width = `${Math.min(100, happyPct)}%`;
    if (pct) pct.textContent = `${Math.min(100, happyPct)}%`;
  }

  function getAdventure() {
    const map = window.STORY_CONFIG.DATE_ADVENTURES || {};
    return map[currentAdventureId] || map.cafe;
  }

  function startAdventure(advId) {
    if (advId) currentAdventureId = advId;
    stepIdx = 0;
    happyPct = 0;
    selectedProps = [];
    cameraFlashAlpha = 0;
    dateCompleted = false;
    floatingHearts.length = 0;

    const adv = getAdventure();
    latestReaction = adv
      ? `Welcome to ${adv.title}! Make choices together to fill the HAPPY BAR!`
      : 'Make sweet choices to fill the HAPPY BAR!';

    document.querySelectorAll('.date-loc-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.adv === currentAdventureId);
    });

    const clearBox = document.getElementById('date-mini-clear');
    if (clearBox) clearBox.classList.add('hidden');
    const savedNotice = document.getElementById('date-mini-cal-status');
    if (savedNotice) savedNotice.textContent = '';

    updateHappyBarUI();
    renderStepUI();
  }

  function renderStepUI() {
    const adv = getAdventure();
    const promptEl = document.getElementById('date-mini-prompt');
    const reactEl = document.getElementById('date-mini-reaction');
    const choicesBox = document.getElementById('date-mini-choices');
    if (!adv || !promptEl || !reactEl || !choicesBox) return;

    reactEl.textContent = latestReaction;
    choicesBox.innerHTML = '';

    if (dateCompleted || stepIdx >= adv.steps.length) {
      promptEl.textContent = 'DATE CLEAR! HAPPY BAR FULL ♥';
      return;
    }

    const step = adv.steps[stepIdx];
    promptEl.textContent = step.prompt;

    step.choices.forEach((ch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pixel-btn date-choice-btn';
      btn.textContent = `${ch.label} (+${ch.happyGain}%)`;
      btn.addEventListener('click', () => handleChoice(ch));
      choicesBox.appendChild(btn);
    });
  }

  function handleChoice(choice) {
    if (dateCompleted) return;
    window.AudioSFX.confirm();

    selectedProps.push(choice.prop);
    if (choice.prop === 'photo') {
      cameraFlashAlpha = 1;
      window.AudioSFX.slotWin();
    }

    happyPct = Math.min(100, happyPct + (choice.happyGain || 34));
    latestReaction = choice.reaction;
    spawnHappyHearts(14);
    stepIdx += 1;

    const adv = getAdventure();
    if (stepIdx >= adv.steps.length && happyPct < 100) {
      happyPct = 100;
    }

    updateHappyBarUI();

    if (happyPct >= 100 || stepIdx >= adv.steps.length) {
      happyPct = 100;
      dateCompleted = true;
      updateHappyBarUI();
      showCelebration();
    }

    renderStepUI();
  }

  function showCelebration() {
    window.AudioSFX.victory();
    spawnHappyHearts(28);

    const adv = getAdventure();
    if (window.FirebaseSync) {
      window.FirebaseSync.addCoopXp(75);
      window.FirebaseSync.recordActivityDay();
    }

    const clearBox = document.getElementById('date-mini-clear');
    const subEl = document.getElementById('date-mini-clear-sub');
    const dateInput = document.getElementById('date-mini-cal-input');
    if (dateInput && !dateInput.value) {
      dateInput.value = new Date().toISOString().slice(0, 10);
    }
    if (subEl && adv) {
      subEl.textContent = `${adv.title} cleared together (+75 Coop XP)! Save this memory to our Shared Calendar?`;
    }
    if (clearBox) clearBox.classList.remove('hidden');
  }

  // ---- 16-BIT PIXEL ART SCENE RENDERER FOR DATE LOCATIONS ----
  function drawPixelHeart(x, y, color, s = 2) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 2 * s, 2 * s);
    ctx.fillRect(x + 3 * s, y, 2 * s, 2 * s);
    ctx.fillRect(x, y + 2 * s, 5 * s, 2 * s);
    ctx.fillRect(x + s, y + 4 * s, 3 * s, s);
  }

  function drawCafeScene(W, H) {
    // Warm sunset/amber cafe interior
    ctx.fillStyle = '#24182D';
    ctx.fillRect(0, 0, W, H);

    // Striped cozy wallpaper
    ctx.fillStyle = '#2D1E38';
    for (let x = 0; x < W; x += 24) {
      ctx.fillRect(x, 0, 12, 180);
    }

    // Scenic window looking out to pixel sky
    ctx.fillStyle = '#12101E';
    ctx.fillRect(46, 30, 168, 92);
    const wg = ctx.createLinearGradient(0, 34, 0, 118);
    wg.addColorStop(0, '#B83B5E');
    wg.addColorStop(1, '#F08A5D');
    ctx.fillStyle = wg;
    ctx.fillRect(50, 34, 160, 84);
    ctx.fillStyle = '#18142B';
    ctx.fillRect(62, 74, 24, 44);
    ctx.fillRect(92, 62, 32, 56);
    ctx.fillRect(136, 78, 28, 40);
    ctx.fillRect(172, 68, 26, 50);
    ctx.fillStyle = '#FFE89E';
    ctx.fillRect(98, 72, 6, 6);
    ctx.fillRect(144, 88, 6, 6);
    // Window mullion
    ctx.fillStyle = '#564B8A';
    ctx.fillRect(128, 34, 4, 84);

    // Fairy string lights across top
    for (let x = 16; x < W; x += 32) {
      const blink = ((Math.floor(x / 32) + Math.floor(tick / 18)) % 2 === 0);
      ctx.fillStyle = blink ? '#FFD13B' : '#FFE89E';
      ctx.fillRect(x, 12 + (x % 64 === 16 ? 4 : 0), 5, 5);
    }

    // Menu chalkboard on right
    ctx.fillStyle = '#12101E';
    ctx.fillRect(426, 26, 164, 78);
    ctx.fillStyle = '#1E342E';
    ctx.fillRect(430, 30, 156, 70);
    ctx.fillStyle = '#FFF6E5';
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CAFE MENU', 508, 50);
    ctx.fillStyle = '#FFD13B';
    ctx.fillText('ICED COFFEE ♥', 508, 70);
    ctx.fillText('CROISSANTS ★', 508, 88);

    // Checkered wooden floor
    for (let y = 180; y < H; y += 18) {
      for (let x = 0; x < W; x += 24) {
        ctx.fillStyle = ((x / 24 + y / 18) % 2 === 0) ? '#3A2322' : '#4C2E2B';
        ctx.fillRect(x, y, 24, 18);
      }
    }

    // Cozy Counter & Booth Table
    ctx.fillStyle = '#73442E';
    ctx.fillRect(220, 158, 200, 34);
    ctx.fillStyle = '#9C6242';
    ctx.fillRect(220, 152, 200, 10);

    // Drink & Pastry props unlocked on the table
    if (selectedProps.some((p) => ['iced_coffee', 'cocoa', 'matcha'].includes(p))) {
      const drinkColor = selectedProps.includes('matcha')
        ? '#58D68D'
        : selectedProps.includes('cocoa')
          ? '#8B4513'
          : '#CFE8F5';
      // Two pixel cups
      [285, 342].forEach((cx) => {
        ctx.fillStyle = '#12101E';
        ctx.fillRect(cx - 2, 134, 14, 18);
        ctx.fillStyle = drinkColor;
        ctx.fillRect(cx, 136, 10, 14);
        ctx.fillStyle = '#FFD13B';
        ctx.fillRect(cx + 4, 128, 2, 10); // Straw
      });
    }
    if (selectedProps.some((p) => ['croissant', 'cake', 'swirl'].includes(p))) {
      ctx.fillStyle = '#FFF6E5';
      ctx.fillRect(306, 145, 28, 7);
      ctx.fillStyle = selectedProps.includes('cake') ? '#FF4D79' : '#F08A5D';
      ctx.fillRect(310, 136, 20, 10);
      ctx.fillStyle = '#FFD13B';
      ctx.fillRect(317, 133, 6, 4);
    }
    if (selectedProps.includes('music')) {
      ctx.fillStyle = '#38E8FF';
      ctx.font = '12px monospace';
      ctx.fillText('♪ ♫', 320, 108 - (tick % 12));
    }
    if (selectedProps.includes('doodle')) {
      ctx.fillStyle = '#FFF6E5';
      ctx.fillRect(256, 146, 18, 6);
    }
  }

  function drawMuseumScene(W, H) {
    // Rich museum hall
    ctx.fillStyle = '#1B1732';
    ctx.fillRect(0, 0, W, H);

    // Marble floor tiles
    for (let y = 186; y < H; y += 16) {
      for (let x = 0; x < W; x += 32) {
        ctx.fillStyle = ((x / 32 + y / 16) % 2 === 0) ? '#262142' : '#312B54';
        ctx.fillRect(x, y, 32, 16);
      }
    }

    // 3 Framed Pixel Exhibits along the wall
    const frames = [
      { x: 56, title: 'COSMOS', bg: '#0B0D26', accent: '#38E8FF' },
      { x: 244, title: 'OUR STORY', bg: '#2E1A47', accent: '#FF4D79' },
      { x: 432, title: 'BOTANICAL', bg: '#132A24', accent: '#38e57c' }
    ];
    frames.forEach((f, idx) => {
      ctx.fillStyle = '#FFD13B';
      ctx.fillRect(f.x, 34, 152, 98);
      ctx.fillStyle = '#12101E';
      ctx.fillRect(f.x + 5, 39, 142, 88);
      ctx.fillStyle = f.bg;
      ctx.fillRect(f.x + 9, 43, 134, 80);

      // Exhibit mini art
      if (idx === 0) {
        for (let s = 0; s < 14; s++) {
          ctx.fillStyle = s % 2 === 0 ? '#FFE89E' : '#38E8FF';
          ctx.fillRect(f.x + 18 + (s * 23) % 114, 52 + (s * 17) % 58, 3, 3);
        }
      } else if (idx === 1) {
        drawPixelHeart(f.x + 62, 68, '#FF4D79', 4);
      } else {
        ctx.fillStyle = '#38e57c';
        ctx.fillRect(f.x + 68, 72, 12, 42);
        ctx.fillStyle = '#FF4D79';
        ctx.fillRect(f.x + 56, 56, 36, 22);
      }

      // Placard
      ctx.fillStyle = '#FFF6E5';
      ctx.fillRect(f.x + 48, 138, 56, 12);
    });

    // Velvet ropes
    ctx.fillStyle = '#FFD13B';
    [40, 220, 420, 596].forEach((px) => ctx.fillRect(px, 148, 8, 38));
    ctx.fillStyle = '#E62E45';
    ctx.fillRect(48, 160, 172, 4);
    ctx.fillRect(428, 160, 168, 4);

    // Souvenir Polaroid if photo taken
    if (selectedProps.includes('photo')) {
      ctx.fillStyle = '#12101E';
      ctx.fillRect(470, 156, 132, 96);
      ctx.fillStyle = '#FFF6E5';
      ctx.fillRect(474, 160, 124, 88);
      ctx.fillStyle = '#2E1A47';
      ctx.fillRect(482, 168, 108, 56);
      drawPixelHeart(526, 184, '#FF4D79', 3);
      ctx.fillStyle = '#12101E';
      ctx.font = '7px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('MUSEUM SNAP ♥', 536, 239);
    }

    if (selectedProps.includes('sketch')) {
      ctx.fillStyle = '#FFF6E5';
      ctx.fillRect(62, 166, 54, 42);
      drawPixelHeart(80, 178, '#38E8FF', 3);
    }
  }

  function drawPicnicScene(W, H) {
    const isNight = selectedProps.includes('stargaze');
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 175);
    if (isNight) {
      skyGrad.addColorStop(0, '#0B0D26');
      skyGrad.addColorStop(1, '#1B1F4B');
    } else {
      skyGrad.addColorStop(0, '#2E1A47');
      skyGrad.addColorStop(0.55, '#B83B5E');
      skyGrad.addColorStop(1, '#F08A5D');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, 175);

    // Stars & Heart Constellation when stargazing
    for (let i = 0; i < (isNight ? 48 : 16); i++) {
      const blink = ((tick + i * 7) % 40) < 28;
      if (!blink) continue;
      ctx.fillStyle = isNight ? '#FFE89E' : '#FFF6E5';
      ctx.fillRect((i * 53 + 17) % W, (i * 29 + 11) % 140, 3, 3);
    }
    if (isNight) {
      // Glowing pixel constellation lines forming a heart!
      const pts = [
        [320, 62], [302, 48], [286, 58], [292, 82], [320, 104],
        [348, 82], [354, 58], [338, 48], [320, 62]
      ];
      ctx.strokeStyle = '#38E8FF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.stroke();
      pts.forEach(([px, py]) => {
        ctx.fillStyle = '#FFD13B';
        ctx.fillRect(px - 2, py - 2, 5, 5);
      });
    }

    // Lush rolling pixel park hill
    ctx.fillStyle = isNight ? '#173A2B' : '#245B3A';
    ctx.fillRect(0, 165, W, H - 165);
    ctx.fillStyle = isNight ? '#102A1F' : '#1A452C';
    ctx.fillRect(0, 210, W, H - 210);

    // Trees silhouette on flanks
    ctx.fillStyle = '#12101E';
    ctx.fillRect(28, 128, 14, 42);
    ctx.fillRect(596, 122, 14, 48);
    ctx.fillStyle = isNight ? '#1B3D2D' : '#2E7546';
    ctx.fillRect(10, 92, 50, 44);
    ctx.fillRect(578, 84, 52, 48);

    // Red & cream checkered picnic blanket in center
    const bx = 190;
    const by = 186;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 13; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#FF4D79' : '#FFF6E5';
        ctx.fillRect(bx + c * 20, by + r * 14, 20, 14);
      }
    }

    // Picnic basket
    ctx.fillStyle = '#9C6242';
    ctx.fillRect(204, 174, 34, 22);
    ctx.fillStyle = '#FFD13B';
    ctx.fillRect(204, 174, 34, 5);

    // Snacks & Music props
    if (selectedProps.some((p) => ['berries', 'tacos', 'cookies'].includes(p))) {
      ctx.fillStyle = '#FFF6E5';
      ctx.fillRect(298, 204, 44, 10);
      ctx.fillStyle = selectedProps.includes('berries') ? '#E62E45' : '#FFD13B';
      ctx.fillRect(304, 198, 8, 8);
      ctx.fillRect(318, 196, 10, 9);
      ctx.fillRect(332, 198, 8, 8);
    }
    if (selectedProps.some((p) => ['lofi', 'chiptune', 'acoustic'].includes(p))) {
      ctx.fillStyle = '#12101E';
      ctx.fillRect(402, 182, 26, 16);
      ctx.fillStyle = '#38E8FF';
      ctx.fillRect(406, 186, 6, 6);
      ctx.fillRect(418, 186, 6, 6);
      ctx.font = '11px monospace';
      ctx.fillText('♪ ♫', 415, 168 - (tick % 10));
    }
  }

  function renderCanvas() {
    if (!ctx || !canvas) return;
    const W = canvas.width;
    const H = canvas.height;
    ctx.imageSmoothingEnabled = false;

    if (currentAdventureId === 'museum') {
      drawMuseumScene(W, H);
    } else if (currentAdventureId === 'picnic') {
      drawPicnicScene(W, H);
    } else {
      drawCafeScene(W, H);
    }

    // Draw Boody & Kiddo standing happily together in the scene!
    const bob = Math.sin(tick * 0.08) * 1.5;
    window.PixelSprites.drawTopDownCharacter(
      ctx,
      { id: 'him', x: 266, y: 186 + bob, dir: 'right', expr: 'happy', scale: 3.1 },
      tick
    );
    window.PixelSprites.drawTopDownCharacter(
      ctx,
      { id: 'her', x: 374, y: 186 + bob, dir: 'left', expr: 'happy', scale: 3.1 },
      tick
    );

    // Floating hearts from sweet choices
    for (let i = floatingHearts.length - 1; i >= 0; i--) {
      const h = floatingHearts[i];
      h.x += h.vx;
      h.y += h.vy;
      h.life -= 1;
      if (h.life <= 0) {
        floatingHearts.splice(i, 1);
        continue;
      }
      drawPixelHeart(Math.round(h.x), Math.round(h.y), h.color, 2);
    }

    // Pixel camera flash overlay
    if (cameraFlashAlpha > 0.01) {
      ctx.fillStyle = `rgba(255, 246, 229, ${cameraFlashAlpha})`;
      ctx.fillRect(0, 0, W, H);
      cameraFlashAlpha *= 0.85;
    }
  }

  function loop() {
    tick += 1;
    renderCanvas();
    rafId = requestAnimationFrame(loop);
  }

  function startLoop() {
    if (!rafId) loop();
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function init() {
    canvas = document.getElementById('date-mini-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    document.querySelectorAll('.date-loc-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.AudioSFX.cursor();
        startAdventure(btn.dataset.adv);
      });
    });

    const addCalBtn = document.getElementById('btn-date-mini-add-cal');
    if (addCalBtn) {
      addCalBtn.addEventListener('click', async () => {
        const adv = getAdventure();
        const dateInput = document.getElementById('date-mini-cal-input');
        const statusEl = document.getElementById('date-mini-cal-status');
        const dateKey = (dateInput && dateInput.value) || new Date().toISOString().slice(0, 10);
        const identity = localStorage.getItem('love_fighter_identity') || 'him';

        await window.FirebaseSync.addCalendarEvent({
          dateKey,
          title: adv ? adv.calendarTitle : 'Date Night ♥',
          note: 'Cleared 100% Happy Bar together!',
          icon: adv ? adv.calendarIcon : '♥',
          addedBy: identity
        });
        await window.FirebaseSync.saveAcceptedDate({
          category: 'Cozy',
          title: adv ? adv.calendarTitle : 'Date Night ♥',
          desc: `Scheduled on ${dateKey}`
        });
        window.AudioSFX.confirm();
        if (statusEl) {
          statusEl.textContent = `SAVED TO SHARED CALENDAR (${dateKey}) ♥`;
        }
      });
    }

    const replayBtn = document.getElementById('btn-date-mini-replay');
    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        window.AudioSFX.cursor();
        startAdventure(currentAdventureId);
      });
    }

    startAdventure('cafe');
  }

  window.DateMiniGame = {
    init,
    startAdventure,
    startLoop,
    stopLoop
  };
})();
