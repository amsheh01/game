/* ==========================================================================
   DATE-MINIGAME.JS — "Let's Go on a Date" 16-Bit Interactive Date Adventures
   Supports full free WASD movement, Spacebar Jump, Crouch, Left-Click Punch,
   Right-Click Fireball (HIM) / Cyan Kamehameha Beam (KIDDO), plus Mobile Pad.
   ========================================================================== */

(function () {
  const W = 640;
  const H = 270;

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let running = false;
  let tick = 0;

  let currentAdventureId = 'cafe';
  let stepIdx = 0;
  let happyPct = 0;
  let selectedProps = [];
  let latestReaction = 'Choose your date adventure and pick sweet moments together!';
  let cameraFlashAlpha = 0;
  let dateCompleted = false;

  const floatingHearts = [];
  const projectiles = [];
  const beams = [];
  const sparks = [];
  let shakeFrames = 0;

  const keysDown = new Set();
  const touchDirs = { left: false, right: false, up: false, down: false };

  const playerActor = {
    x: 245,
    y: 196,
    z: 0,
    vz: 0,
    dir: 'right',
    facingX: 1,
    moving: false,
    crouching: false,
    punchTimer: 0,
    chargeTimer: 0,
    speed: 2.6
  };

  const partnerActor = {
    x: 392,
    y: 196,
    z: 0,
    dir: 'left',
    facingX: -1,
    moving: false,
    crouching: false,
    punching: false,
    charging: false,
    isLiveRemote: false
  };

  let liveStateMap = { him: null, her: null };
  let liveSubscribed = false;
  let lastLivePublishAt = 0;
  let lastLocalBlastAt = 0;
  let lastRemoteBlastAt = 0;

  function getActiveIds() {
    const pid = localStorage.getItem('love_fighter_identity') === 'her' ? 'her' : 'him';
    return { pid, partnerId: pid === 'him' ? 'her' : 'him' };
  }

  function ensureDateLiveSub() {
    if (liveSubscribed || !window.FirebaseSync || !window.FirebaseSync.subscribeLiveState) return;
    liveSubscribed = true;
    window.FirebaseSync.subscribeLiveState((map) => {
      liveStateMap = map || { him: null, her: null };
    });
  }

  function publishDateLiveState(force = false) {
    if (!running || !window.FirebaseSync || !window.FirebaseSync.publishLiveState) return;
    const now = Date.now();
    if (!force && now - lastLivePublishAt < 95) return;
    lastLivePublishAt = now;
    const { pid } = getActiveIds();
    window.FirebaseSync.publishLiveState(pid, {
      mode: 'date',
      advId: currentAdventureId,
      x: Math.round(playerActor.x),
      y: Math.round(playerActor.y),
      z: Math.round(playerActor.z),
      dir: playerActor.dir,
      facingX: playerActor.facingX,
      moving: playerActor.moving,
      crouching: playerActor.crouching,
      punching: playerActor.punchTimer > 0,
      charging: playerActor.chargeTimer > 0,
      blastAt: lastLocalBlastAt
    });
  }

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

  function resetPlayerActor() {
    playerActor.x = 245;
    playerActor.y = 196;
    playerActor.z = 0;
    playerActor.vz = 0;
    playerActor.dir = 'right';
    playerActor.facingX = 1;
    playerActor.moving = false;
    playerActor.crouching = false;
    playerActor.punchTimer = 0;
    playerActor.chargeTimer = 0;
    projectiles.length = 0;
    beams.length = 0;
    sparks.length = 0;
    shakeFrames = 0;
  }

  function startAdventure(advId) {
    if (advId) currentAdventureId = advId;
    stepIdx = 0;
    happyPct = 0;
    selectedProps = [];
    cameraFlashAlpha = 0;
    dateCompleted = false;
    floatingHearts.length = 0;
    resetPlayerActor();

    const adv = getAdventure();
    latestReaction = adv
      ? `Welcome to ${adv.title}! Walk around & make sweet choices to fill the HAPPY BAR!`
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

  // ---- UNIFIED MOVEMENT & COMBAT ACTIONS ----
  function triggerDateJump() {
    if (!running) return;
    if (playerActor.z <= 0) {
      playerActor.vz = 7.2;
      window.AudioSFX.cursor();
    }
  }

  function triggerDatePunch() {
    if (!running) return;
    playerActor.punchTimer = 14;
    sparks.push({
      x: playerActor.x + playerActor.facingX * 34,
      y: playerActor.y - 30 - playerActor.z,
      size: 16,
      type: 'hit',
      age: 0,
      maxAge: 11
    });
    window.AudioSFX.hitLight();
  }

  function triggerDateSpecial() {
    if (!running) return;
    const { pid } = getActiveIds();
    lastLocalBlastAt = Date.now();
    if (pid === 'her') {
      if (playerActor.chargeTimer <= 0) {
        playerActor.chargeTimer = 10;
        window.AudioSFX.cursor();
      }
    } else {
      projectiles.push({
        owner: { id: 'him' },
        x: playerActor.x + playerActor.facingX * 26,
        y: playerActor.y - 30 - playerActor.z,
        dir: playerActor.facingX,
        speed: 6.2,
        color: '#FFD13B',
        core: '#FFF6E5',
        isSuper: false
      });
      window.AudioSFX.hadouken();
    }
    publishDateLiveState(true);
  }

  function stepPhysics() {
    if (jumpBuffer > 0) {
      jumpBuffer -= 1;
      if (playerActor.z <= 0) {
        jumpBuffer = 0;
        playerActor.vz = 7.2;
        window.AudioSFX.cursor();
      }
    }

    if (playerActor.z > 0 || playerActor.vz > 0) {
      playerActor.z += playerActor.vz;
      playerActor.vz -= 0.56;
      if (playerActor.z <= 0) {
        playerActor.z = 0;
        playerActor.vz = 0;
      }
    }

    if (playerActor.punchTimer > 0) playerActor.punchTimer -= 1;
    if (playerActor.chargeTimer > 0) {
      playerActor.chargeTimer -= 1;
      if (playerActor.chargeTimer === 0) {
        beams.push({
          x: playerActor.x + playerActor.facingX * 20,
          y: playerActor.y - 30 - playerActor.z,
          dir: playerActor.facingX,
          age: 0,
          maxAge: 22
        });
        shakeFrames = 12;
        window.AudioSFX.superActivate();
      }
    }

    let dx = 0;
    let dy = 0;
    if (keysDown.has('ArrowLeft') || keysDown.has('KeyA') || touchDirs.left) dx -= 1;
    if (keysDown.has('ArrowRight') || keysDown.has('KeyD') || touchDirs.right) dx += 1;
    if (keysDown.has('ArrowUp') || keysDown.has('KeyW') || touchDirs.up) dy -= 1;
    if (keysDown.has('ArrowDown') || keysDown.has('KeyS') || touchDirs.down) dy += 1;

    playerActor.crouching = keysDown.has('ControlLeft') || keysDown.has('KeyC') || (dy > 0 && playerActor.y >= 246);

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      playerActor.x += (dx / len) * playerActor.speed;
      playerActor.y += (dy / len) * playerActor.speed;
      playerActor.moving = true;
      if (dx !== 0) playerActor.facingX = dx > 0 ? 1 : -1;
      playerActor.dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    } else {
      playerActor.moving = false;
    }

    playerActor.x = Math.max(40, Math.min(W - 40, playerActor.x));
    playerActor.y = Math.max(166, Math.min(H - 20, playerActor.y));

    // ---- LIVE 2P CO-OP PARTNER SYNC ----
    ensureDateLiveSub();
    publishDateLiveState(false);

    const { partnerId } = getActiveIds();
    const remote = liveStateMap[partnerId];
    const isPartnerLiveHere =
      remote &&
      window.FirebaseSync &&
      window.FirebaseSync.isFresh(remote, 12000) &&
      remote.mode === 'date' &&
      remote.advId === currentAdventureId;

    if (isPartnerLiveHere) {
      partnerActor.isLiveRemote = true;
      partnerActor.x += (remote.x - partnerActor.x) * 0.3;
      partnerActor.y += (remote.y - partnerActor.y) * 0.3;
      partnerActor.z += ((remote.z || 0) - partnerActor.z) * 0.35;
      partnerActor.dir = remote.dir || 'left';
      partnerActor.facingX = remote.facingX || -1;
      partnerActor.moving = Boolean(remote.moving);
      partnerActor.crouching = Boolean(remote.crouching);
      partnerActor.punching = Boolean(remote.punching);
      partnerActor.charging = Boolean(remote.charging);

      if (remote.blastAt && remote.blastAt > lastRemoteBlastAt) {
        lastRemoteBlastAt = remote.blastAt;
        if (partnerId === 'her') {
          beams.push({
            x: partnerActor.x + partnerActor.facingX * 20,
            y: partnerActor.y - 30 - partnerActor.z,
            dir: partnerActor.facingX,
            age: 0,
            maxAge: 22
          });
          window.AudioSFX.superActivate();
        } else {
          projectiles.push({
            owner: { id: 'him' },
            x: partnerActor.x + partnerActor.facingX * 26,
            y: partnerActor.y - 30 - partnerActor.z,
            dir: partnerActor.facingX,
            speed: 6.2,
            color: '#FFD13B',
            core: '#FFF6E5',
            isSuper: false
          });
          window.AudioSFX.hadouken();
        }
      }
    } else {
      partnerActor.isLiveRemote = false;
      partnerActor.x += (392 - partnerActor.x) * 0.12;
      partnerActor.y += (196 - partnerActor.y) * 0.12;
      partnerActor.z = 0;
      partnerActor.dir = 'left';
      partnerActor.moving = false;
      partnerActor.crouching = false;
      partnerActor.punching = false;
      partnerActor.charging = false;
    }

    for (let i = projectiles.length - 1; i >= 0; i--) {
      projectiles[i].x += projectiles[i].dir * projectiles[i].speed;
      if (projectiles[i].x < -40 || projectiles[i].x > W + 40) projectiles.splice(i, 1);
    }
    for (let i = beams.length - 1; i >= 0; i--) {
      beams[i].age += 1;
      if (beams[i].age >= beams[i].maxAge) beams.splice(i, 1);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      sparks[i].age += 1;
      if (sparks[i].age >= sparks[i].maxAge) sparks.splice(i, 1);
    }
    if (shakeFrames > 0) shakeFrames -= 1;
  }

  // ---- 16-BIT PIXEL ART SCENE RENDERERS ----
  function drawPixelHeart(x, y, color, s = 2) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 2 * s, 2 * s);
    ctx.fillRect(x + 3 * s, y, 2 * s, 2 * s);
    ctx.fillRect(x, y + 2 * s, 5 * s, 2 * s);
    ctx.fillRect(x + s, y + 4 * s, 3 * s, s);
  }

  function drawCafeScene() {
    ctx.fillStyle = '#24182D';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#2D1E38';
    for (let x = 0; x < W; x += 24) ctx.fillRect(x, 0, 12, 180);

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
    ctx.fillStyle = '#564B8A';
    ctx.fillRect(128, 34, 4, 84);

    for (let x = 16; x < W; x += 32) {
      const blink = ((Math.floor(x / 32) + Math.floor(tick / 18)) % 2 === 0);
      ctx.fillStyle = blink ? '#FFD13B' : '#FFE89E';
      ctx.fillRect(x, 12 + (x % 64 === 16 ? 4 : 0), 5, 5);
    }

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

    for (let y = 180; y < H; y += 18) {
      for (let x = 0; x < W; x += 24) {
        ctx.fillStyle = ((x / 24 + y / 18) % 2 === 0) ? '#3A2322' : '#4C2E2B';
        ctx.fillRect(x, y, 24, 18);
      }
    }

    ctx.fillStyle = '#73442E';
    ctx.fillRect(220, 158, 200, 34);
    ctx.fillStyle = '#9C6242';
    ctx.fillRect(220, 152, 200, 10);

    if (selectedProps.some((p) => ['iced_coffee', 'cocoa', 'matcha'].includes(p))) {
      const drinkColor = selectedProps.includes('matcha')
        ? '#58D68D'
        : selectedProps.includes('cocoa')
          ? '#8B4513'
          : '#CFE8F5';
      [285, 342].forEach((cx) => {
        ctx.fillStyle = '#12101E';
        ctx.fillRect(cx - 2, 134, 14, 18);
        ctx.fillStyle = drinkColor;
        ctx.fillRect(cx, 136, 10, 14);
        ctx.fillStyle = '#FFD13B';
        ctx.fillRect(cx + 4, 128, 2, 10);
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

  function drawMuseumScene() {
    ctx.fillStyle = '#1B1732';
    ctx.fillRect(0, 0, W, H);

    for (let y = 186; y < H; y += 16) {
      for (let x = 0; x < W; x += 32) {
        ctx.fillStyle = ((x / 32 + y / 16) % 2 === 0) ? '#262142' : '#312B54';
        ctx.fillRect(x, y, 32, 16);
      }
    }

    const frames = [
      { x: 56, bg: '#0B0D26' },
      { x: 244, bg: '#2E1A47' },
      { x: 432, bg: '#132A24' }
    ];
    frames.forEach((f, idx) => {
      ctx.fillStyle = '#FFD13B';
      ctx.fillRect(f.x, 34, 152, 98);
      ctx.fillStyle = '#12101E';
      ctx.fillRect(f.x + 5, 39, 142, 88);
      ctx.fillStyle = f.bg;
      ctx.fillRect(f.x + 9, 43, 134, 80);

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

      ctx.fillStyle = '#FFF6E5';
      ctx.fillRect(f.x + 48, 138, 56, 12);
    });

    ctx.fillStyle = '#FFD13B';
    [40, 220, 420, 596].forEach((px) => ctx.fillRect(px, 148, 8, 38));
    ctx.fillStyle = '#E62E45';
    ctx.fillRect(48, 160, 172, 4);
    ctx.fillRect(428, 160, 168, 4);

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

  function drawPicnicScene() {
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

    for (let i = 0; i < (isNight ? 48 : 16); i++) {
      const blink = ((tick + i * 7) % 40) < 28;
      if (!blink) continue;
      ctx.fillStyle = isNight ? '#FFE89E' : '#FFF6E5';
      ctx.fillRect((i * 53 + 17) % W, (i * 29 + 11) % 140, 3, 3);
    }
    if (isNight) {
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

    ctx.fillStyle = isNight ? '#173A2B' : '#245B3A';
    ctx.fillRect(0, 165, W, H - 165);
    ctx.fillStyle = isNight ? '#102A1F' : '#1A452C';
    ctx.fillRect(0, 210, W, H - 210);

    ctx.fillStyle = '#12101E';
    ctx.fillRect(28, 128, 14, 42);
    ctx.fillRect(596, 122, 14, 48);
    ctx.fillStyle = isNight ? '#1B3D2D' : '#2E7546';
    ctx.fillRect(10, 92, 50, 44);
    ctx.fillRect(578, 84, 52, 48);

    const bx = 190;
    const by = 186;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 13; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#FF4D79' : '#FFF6E5';
        ctx.fillRect(bx + c * 20, by + r * 14, 20, 14);
      }
    }

    ctx.fillStyle = '#9C6242';
    ctx.fillRect(204, 174, 34, 22);
    ctx.fillStyle = '#FFD13B';
    ctx.fillRect(204, 174, 34, 5);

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
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    if (shakeFrames > 0) {
      ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
    }

    if (currentAdventureId === 'museum') {
      drawMuseumScene();
    } else if (currentAdventureId === 'picnic') {
      drawPicnicScene();
    } else {
      drawCafeScene();
    }

    const { pid, partnerId } = getActiveIds();
    const partnerPos = {
      ...partnerActor,
      id: partnerId,
      expr: 'happy',
      scale: 3
    };
    const actorPos = {
      ...playerActor,
      id: pid,
      expr: 'happy',
      punching: playerActor.punchTimer > 0,
      charging: playerActor.chargeTimer > 0,
      scale: 3
    };

    const drawPartnerWithTag = () => {
      window.PixelSprites.drawTopDownCharacter(ctx, partnerPos, tick);
      if (partnerActor.isLiveRemote) {
        const tag = partnerId === 'her' ? '★ P2 KIDDO' : '★ P1 BOODY';
        const col = partnerId === 'her' ? '#FF4D79' : '#38E8FF';
        ctx.fillStyle = 'rgba(18, 16, 30, 0.85)';
        ctx.fillRect(Math.round(partnerPos.x - 40), Math.round(partnerPos.y - 74 - (partnerPos.z || 0)), 80, 13);
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(Math.round(partnerPos.x - 40), Math.round(partnerPos.y - 74 - (partnerPos.z || 0)), 80, 13);
        ctx.fillStyle = col;
        ctx.font = '6px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(tag, Math.round(partnerPos.x), Math.round(partnerPos.y - 65 - (partnerPos.z || 0)));
      }
    };

    if (actorPos.y <= partnerPos.y) {
      window.PixelSprites.drawTopDownCharacter(ctx, actorPos, tick);
      drawPartnerWithTag();
    } else {
      drawPartnerWithTag();
      window.PixelSprites.drawTopDownCharacter(ctx, actorPos, tick);
    }

    projectiles.forEach((pr) => window.PixelSprites.drawProjectile(ctx, pr, tick));
    beams.forEach((b) => {
      const reach = b.dir > 0 ? W - b.x + 20 : b.x + 20;
      window.PixelSprites.drawKamehamehaBeam(ctx, b.x, b.y, b.dir, reach, tick);
    });
    sparks.forEach((sp) => window.PixelSprites.drawSpark(ctx, sp));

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

    if (cameraFlashAlpha > 0.01) {
      ctx.fillStyle = `rgba(255, 246, 229, ${cameraFlashAlpha})`;
      ctx.fillRect(0, 0, W, H);
      cameraFlashAlpha *= 0.85;
    }

    ctx.restore();
  }

  function loop() {
    if (!running) return;
    tick += 1;
    stepPhysics();
    renderCanvas();
    rafId = requestAnimationFrame(loop);
  }

  let jumpBuffer = 0;

  function startLoop() {
    running = true;
    if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
      document.activeElement.blur();
    }
    if (canvas) canvas.focus();
    if (!rafId) loop();
  }

  function stopLoop() {
    running = false;
    keysDown.clear();
    Object.keys(touchDirs).forEach((k) => { touchDirs[k] = false; });
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function bindInputs() {
    window.addEventListener('keydown', (e) => {
      if (!running) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
        e.stopPropagation();
        if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
          document.activeElement.blur();
        }
      }
      if (!e.repeat && e.code === 'Space') {
        jumpBuffer = 8;
        triggerDateJump();
        return;
      }
      keysDown.add(e.code);
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space') e.preventDefault();
      keysDown.delete(e.code);
    });

    const dateArena = canvas ? canvas.closest('.arena-frame') : null;
    [canvas, dateArena].filter(Boolean).forEach((el) => {
      el.addEventListener('contextmenu', (e) => {
        if (running) e.preventDefault();
      });
    });

    if (dateArena) {
      dateArena.addEventListener('mousedown', (e) => {
        if (!running) return;
        if (e.target && e.target.closest('button, a, input, select, .result-card')) return;
        if (canvas) canvas.focus();
        if (e.button === 2 || (e.button === 0 && e.ctrlKey)) {
          e.preventDefault();
          triggerDateSpecial();
        } else if (e.button === 0) {
          e.preventDefault();
          triggerDatePunch();
        }
      });
    }

    const dpad = document.getElementById('date-touch-dpad');
    if (dpad) {
      const updateFromPoint = (cx, cy) => {
        const rect = dpad.getBoundingClientRect();
        const dx = cx - (rect.left + rect.width / 2);
        const dy = cy - (rect.top + rect.height / 2);
        const dead = rect.width * 0.14;
        touchDirs.left = dx < -dead;
        touchDirs.right = dx > dead;
        touchDirs.up = dy < -dead;
        touchDirs.down = dy > dead;
        dpad.querySelectorAll('.dpad-btn').forEach((b) => {
          b.classList.toggle('active', Boolean(touchDirs[b.dataset.dir]));
        });
      };
      const clear = () => {
        touchDirs.left = touchDirs.right = touchDirs.up = touchDirs.down = false;
        dpad.querySelectorAll('.dpad-btn').forEach((b) => b.classList.remove('active'));
      };
      dpad.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        dpad.setPointerCapture(e.pointerId);
        updateFromPoint(e.clientX, e.clientY);
      });
      dpad.addEventListener('pointermove', (e) => {
        if (e.buttons === 0 && e.pointerType === 'mouse') return;
        updateFromPoint(e.clientX, e.clientY);
      });
      dpad.addEventListener('pointerup', clear);
      dpad.addEventListener('pointercancel', clear);
    }

    const jBtn = document.getElementById('date-touch-jump');
    if (jBtn) jBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); triggerDateJump(); });

    const pBtn = document.getElementById('date-touch-punch');
    if (pBtn) pBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); triggerDatePunch(); });

    const bBtn = document.getElementById('date-touch-blast');
    if (bBtn) bBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); triggerDateSpecial(); });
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

    bindInputs();
    startAdventure('cafe');
  }

  window.DateMiniGame = {
    init,
    startAdventure,
    startLoop,
    stopLoop
  };
})();
