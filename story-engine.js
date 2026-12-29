/* ==========================================================================
   STORY-ENGINE.JS — 4-Act Walkable 16-Bit Narrative Storyline Mode
   ========================================================================== */

(function () {
  const W = 640;
  const H = 360;

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let running = false;
  let tick = 0;

  let playerId = 'her';
  let partnerId = 'him';
  let actIndex = 0;
  let actData = null;

  const player = {
    x: 92,
    y: 248,
    z: 0,
    vz: 0,
    dir: 'right',
    facingX: 1,
    moving: false,
    crouching: false,
    punchTimer: 0,
    chargeTimer: 0,
    expr: 'normal',
    speed: 2.6
  };

  const partner = {
    x: 492,
    y: 210,
    z: 0,
    dir: 'left',
    facingX: -1,
    moving: false,
    crouching: false,
    punching: false,
    charging: false,
    expr: 'normal',
    visible: true,
    isLiveRemote: false
  };

  let liveStateMap = { him: null, her: null };
  let liveSubscribed = false;
  let lastLivePublishAt = 0;
  let lastLocalBlastAt = 0;
  let lastRemoteBlastAt = 0;

  let cinemaDiscussed = false;
  let activeBubble = null;
  let showBusBedScene = false;

  // 'explore' | 'dialogue' | 'montage' | 'actClear'
  let mode = 'explore';
  let dialogueQueue = [];
  let dialogueIdx = 0;
  let afterDialogueAction = null;

  let montageFrames = 0;
  let montageStep = 0;
  let finaleHearts = [];
  let projectiles = [];
  let beams = [];
  let sparks = [];
  let shakeFrames = 0;
  let jumpBuffer = 0;

  const keysDown = new Set();
  const touchDirs = { up: false, down: false, left: false, right: false };

  function ensureLiveSubscription() {
    if (liveSubscribed || !window.FirebaseSync || !window.FirebaseSync.subscribeLiveState) return;
    liveSubscribed = true;
    window.FirebaseSync.subscribeLiveState((map) => {
      liveStateMap = map || { him: null, her: null };
    });
  }

  function publishStoryLiveState(force = false) {
    if (!running || !window.FirebaseSync || !window.FirebaseSync.publishLiveState) return;
    const now = Date.now();
    if (!force && now - lastLivePublishAt < 95) return;
    lastLivePublishAt = now;
    window.FirebaseSync.publishLiveState(playerId, {
      mode: 'story',
      actIdx: actIndex,
      x: Math.round(player.x),
      y: Math.round(player.y),
      z: Math.round(player.z),
      dir: player.dir,
      facingX: player.facingX,
      moving: player.moving,
      crouching: player.crouching,
      punching: player.punchTimer > 0,
      charging: player.chargeTimer > 0,
      blastAt: lastLocalBlastAt
    });
  }

  function initDom() {
    canvas = document.getElementById('story-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
  }

  function startAct({ chosenPlayerId, startActIdx = 0 }) {
    if (!canvas) initDom();
    stop();
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
    if (canvas) canvas.focus();

    playerId = chosenPlayerId === 'him' ? 'him' : 'her';
    partnerId = playerId === 'him' ? 'her' : 'him';
    actIndex = Math.max(0, Math.min(window.STORY_CONFIG.STORY_ACTS.length - 1, startActIdx));
    actData = window.STORY_CONFIG.STORY_ACTS[actIndex];

    document.getElementById('story-act-title').textContent =
      `${actData.title} · ${actData.dateStamp}`;
    document.getElementById('story-objective-text').textContent =
      actData.objective[playerId] || '';

    document.querySelectorAll('.act-pill').forEach((btn, idx) => {
      btn.classList.toggle('active', idx === actIndex);
    });

    player.x = 92;
    player.y = 248;
    player.z = 0;
    player.vz = 0;
    player.dir = 'right';
    player.facingX = 1;
    player.moving = false;
    player.crouching = false;
    player.punchTimer = 0;
    player.chargeTimer = 0;
    player.expr = 'normal';

    partner.visible = actData.theme !== 'summer';
    partner.moving = false;
    partner.expr = 'normal';
    if (actData.theme === 'campus') {
      partner.x = 492;
      partner.y = 210;
      partner.dir = 'left';
    } else if (actData.theme === 'cinema') {
      partner.x = 335;
      partner.y = 225;
      partner.dir = 'left';
    } else if (actData.theme === 'overlook') {
      partner.x = 505;
      partner.y = 205;
      partner.dir = 'left';
    }

    cinemaDiscussed = false;
    showBusBedScene = false;
    activeBubble = null;
    finaleHearts = [];
    projectiles = [];
    beams = [];
    sparks = [];
    shakeFrames = 0;
    document.getElementById('story-clear-overlay').classList.add('hidden');

    const intro = actData.introBanner && actData.introBanner[playerId];
    if (intro) {
      openDialogue(
        [{ speaker: 'narrator', text: `[${actData.dateStamp} · ${actData.location}] ${intro}` }],
        () => { mode = 'explore'; }
      );
    } else {
      mode = 'explore';
    }

    running = true;
    loop();
  }

  function stop() {
    running = false;
    showBusBedScene = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    keysDown.clear();
    Object.keys(touchDirs).forEach((k) => { touchDirs[k] = false; });
    const dOverlay = document.getElementById('story-dialogue-overlay');
    if (dOverlay) dOverlay.classList.add('hidden');
    const cOverlay = document.getElementById('story-clear-overlay');
    if (cOverlay) cOverlay.classList.add('hidden');
  }

  function openDialogue(lines, onFinish) {
    dialogueQueue = lines || [];
    dialogueIdx = 0;
    afterDialogueAction = onFinish || null;
    mode = 'dialogue';
    renderDialogueLine();
  }

  function renderDialogueLine() {
    const overlay = document.getElementById('story-dialogue-overlay');
    const box = document.getElementById('story-dialogue-box');
    const line = dialogueQueue[dialogueIdx];
    if (!line) {
      overlay.classList.add('hidden');
      activeBubble = null;
      showBusBedScene = false;
      player.expr = 'normal';
      partner.expr = 'normal';
      if (afterDialogueAction) {
        const fn = afterDialogueAction;
        afterDialogueAction = null;
        fn();
      } else {
        mode = 'explore';
      }
      return;
    }

    const portrait = document.getElementById('story-dialogue-portrait');
    const speakerEl = document.getElementById('story-dialogue-speaker');
    const textEl = document.getElementById('story-dialogue-text');
    box.classList.remove('inner-monologue');

    if (line.speaker === 'him' || line.speaker === 'her') {
      const targetActor = line.speaker === playerId ? player : partner;
      targetActor.expr = line.expr || 'normal';
      if (line.bubble) {
        activeBubble = {
          target: line.speaker,
          text: line.bubble,
          color: line.speaker === 'him' ? '#38E8FF' : '#FF4D79'
        };
      } else {
        activeBubble = null;
      }
    } else {
      activeBubble = null;
    }

    if (line.speaker === 'her-thought') {
      box.classList.add('inner-monologue');
      window.PixelSprites.drawPortrait(portrait, 'her');
      speakerEl.textContent = `KIDDO'S INNER MONOLOGUE`;
      if (playerId === 'her') player.expr = line.expr || 'blush';
      else partner.expr = line.expr || 'blush';
    } else if (line.speaker === 'him' || line.speaker === 'her') {
      const cfg = window.STORY_CONFIG.CHARACTERS[line.speaker];
      window.PixelSprites.drawPortrait(portrait, line.speaker);
      speakerEl.textContent = `${cfg.label} · ${cfg.role}`;
    } else if (line.speaker === 'npc') {
      const ctxP = portrait.getContext('2d');
      ctxP.fillStyle = '#12101E';
      ctxP.fillRect(0, 0, portrait.width, portrait.height);
      window.PixelSprites.drawTopDownCharacter(
        ctxP,
        { id: 'npc', x: portrait.width / 2, y: portrait.height - 6, dir: 'down', scale: 2.5 },
        tick
      );
      speakerEl.textContent = line.name || 'CAMPUS TEAMMATE';
    } else {
      const ctxP = portrait.getContext('2d');
      ctxP.fillStyle = '#12101E';
      ctxP.fillRect(0, 0, portrait.width, portrait.height);
      ctxP.fillStyle = '#FFD13B';
      ctxP.font = '24px "Press Start 2P", monospace';
      ctxP.textAlign = 'center';
      ctxP.fillText('★', portrait.width / 2, portrait.height / 2 + 10);
      speakerEl.textContent = actData.dateStamp || 'STORY NARRATOR';
    }

    textEl.textContent = line.text;
    overlay.classList.remove('hidden');
  }

  function advanceDialogue() {
    if (mode !== 'dialogue') return;
    window.AudioSFX.cursor();
    dialogueIdx += 1;
    renderDialogueLine();
  }

  function getNearestInteractable() {
    if (!actData || mode !== 'explore') return null;
    const all = [...(actData.hotspots || [])];

    if (actData.mainTrigger) {
      if (!(actData.theme === 'cinema' && cinemaDiscussed)) {
        all.push({ ...actData.mainTrigger, isMain: true });
      }
    }

    if (actData.theme === 'cinema' && cinemaDiscussed && actData.walkHomeTrigger) {
      all.push({ ...actData.walkHomeTrigger, isWalkHome: true });
    }

    let closest = null;
    let bestDist = Infinity;
    all.forEach((spot) => {
      const d = Math.hypot(player.x - spot.x, player.y - spot.y);
      if (d <= (spot.radius || 48) && d < bestDist) {
        bestDist = d;
        closest = spot;
      }
    });
    return closest;
  }

  function triggerInteract() {
    if (!running) return;
    if (mode === 'dialogue') {
      advanceDialogue();
      return;
    }
    if (mode !== 'explore') return;

    const spot = getNearestInteractable();
    if (!spot) return;

    window.AudioSFX.confirm();

    if (spot.isWalkHome) {
      showBusBedScene = true;
      openDialogue(spot.dialogue[playerId], () => {
        showBusBedScene = false;
        completeCurrentAct();
      });
      return;
    }

    if (spot.isMain) {
      if (spot.cutsceneType === 'hi_bestie_montage') {
        partner.visible = true;
        partner.x = player.x + (player.x > 340 ? -64 : 64);
        partner.y = player.y;
        partner.dir = partner.x > player.x ? 'left' : 'right';
        player.dir = partner.x > player.x ? 'right' : 'left';

        openDialogue(spot.dialoguePre[playerId], () => {
          startTextingMontage(spot);
        });
        return;
      }

      if (actData.theme === 'cinema' && spot.requiresSecondStep) {
        openDialogue(spot.dialogue[playerId], () => {
          cinemaDiscussed = true;
          mode = 'explore';
          document.getElementById('story-objective-text').textContent =
            'Walk RIGHT to the Night Bus / Home stop for Kiddo\'s inner monologue!';
        });
        return;
      }

      if (spot.isFinale) {
        openDialogue(spot.dialogue[playerId], () => {
          spawnFinaleHearts();
          completeCurrentAct();
        });
        return;
      }

      openDialogue(spot.dialogue[playerId], completeCurrentAct);
      return;
    }

    if (spot.dialogue) {
      openDialogue(spot.dialogue[playerId], () => { mode = 'explore'; });
    }
  }

  function startTextingMontage(spot) {
    mode = 'montage';
    montageFrames = 0;
    montageStep = 0;
    window.AudioSFX.messageSent();

    setTimeout(() => {
      if (!running || mode !== 'montage') return;
      openDialogue(spot.dialoguePost[playerId], completeCurrentAct);
    }, 5200);
  }

  function spawnFinaleHearts() {
    for (let i = 0; i < 40; i++) {
      finaleHearts.push({
        x: 340 + Math.random() * 240,
        y: 230 - Math.random() * 40,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -0.9 - Math.random() * 1.3
      });
    }
  }

  function completeCurrentAct() {
    mode = 'actClear';
    window.AudioSFX.victory();
    window.FirebaseSync.unlockMemoryCard(actData.trophyId);

    const overlay = document.getElementById('story-clear-overlay');
    const title = document.getElementById('story-clear-title');
    const desc = document.getElementById('story-clear-desc');
    const nextBtn = document.getElementById('btn-story-next-act');

    const hasNext = actIndex < window.STORY_CONFIG.STORY_ACTS.length - 1;
    if (hasNext) {
      title.textContent = `${actData.title} COMPLETE!`;
      desc.textContent = `Unlocked Trophy: "${actData.trophyTitle}" (+100 Coop XP). Ready for the next chapter?`;
    } else {
      const gift = window.STORY_CONFIG.APPRECIATION_LETTER_AND_GIFT || window.STORY_CONFIG.APOLOGY_LETTER_AND_GIFT;
      title.textContent = gift.finaleBanner || 'BOODY & KIDDO: CO-OP FOR LIFE';
      desc.innerHTML = `
        <div style="color:#FFD13B;margin-bottom:6px;">${gift.giftTitle}</div>
        <div>${gift.giftDescription}</div>
      `;
    }

    nextBtn.classList.toggle('hidden', !hasNext);
    overlay.classList.remove('hidden');
  }

  function step() {
    tick += 1;

    finaleHearts.forEach((h) => {
      h.x += h.vx;
      h.y += h.vy;
    });

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      pr.x += pr.dir * pr.speed;
      if (pr.x < -40 || pr.x > W + 40) projectiles.splice(i, 1);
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

    if (mode === 'montage') {
      montageFrames += 1;
      const list = actData.mainTrigger.montage || [];
      const nextStep = Math.min(list.length - 1, Math.floor(montageFrames / 78));
      if (nextStep !== montageStep) {
        montageStep = nextStep;
        window.AudioSFX.messageSent();
      }
      return;
    }

    if (mode !== 'explore') {
      player.moving = false;
      return;
    }

    if (jumpBuffer > 0) {
      jumpBuffer -= 1;
      if (player.z <= 0) {
        jumpBuffer = 0;
        player.vz = 7.2;
        window.AudioSFX.cursor();
      }
    }

    // Jump physics
    if (player.z > 0 || player.vz > 0) {
      player.z += player.vz;
      player.vz -= 0.56;
      if (player.z <= 0) {
        player.z = 0;
        player.vz = 0;
      }
    }

    if (player.punchTimer > 0) player.punchTimer -= 1;
    if (player.chargeTimer > 0) {
      player.chargeTimer -= 1;
      if (player.chargeTimer === 0) {
        beams.push({
          x: player.x + player.facingX * 20,
          y: player.y - 32 - player.z,
          dir: player.facingX,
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

    player.crouching = keysDown.has('ControlLeft') || keysDown.has('KeyC') || (dy > 0 && player.y >= H - 30);

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      player.x += (dx / len) * player.speed;
      player.y += (dy / len) * player.speed;
      player.moving = true;
      if (dx !== 0) player.facingX = dx > 0 ? 1 : -1;
      player.dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    } else {
      player.moving = false;
    }

    player.x = Math.max(36, Math.min(W - 36, player.x));
    player.y = Math.max(158, Math.min(H - 28, player.y));

    // ---- LIVE 2P CO-OP PARTNER SYNC ----
    ensureLiveSubscription();
    publishStoryLiveState(false);

    const remote = liveStateMap[partnerId];
    const isPartnerLiveHere =
      remote &&
      window.FirebaseSync &&
      window.FirebaseSync.isFresh(remote, 12000) &&
      remote.mode === 'story' &&
      remote.actIdx === actIndex;

    if (isPartnerLiveHere) {
      partner.visible = true;
      partner.isLiveRemote = true;
      partner.x += (remote.x - partner.x) * 0.3;
      partner.y += (remote.y - partner.y) * 0.3;
      partner.z += ((remote.z || 0) - partner.z) * 0.35;
      partner.dir = remote.dir || 'left';
      partner.facingX = remote.facingX || -1;
      partner.moving = Boolean(remote.moving);
      partner.crouching = Boolean(remote.crouching);
      partner.punching = Boolean(remote.punching);
      partner.charging = Boolean(remote.charging);

      if (remote.blastAt && remote.blastAt > lastRemoteBlastAt) {
        lastRemoteBlastAt = remote.blastAt;
        if (partnerId === 'her') {
          beams.push({
            x: partner.x + partner.facingX * 20,
            y: partner.y - 30 - partner.z,
            dir: partner.facingX,
            age: 0,
            maxAge: 22
          });
          window.AudioSFX.superActivate();
        } else {
          projectiles.push({
            owner: { id: 'him' },
            x: partner.x + partner.facingX * 26,
            y: partner.y - 30 - partner.z,
            dir: partner.facingX,
            speed: 6.2,
            color: '#FFD13B',
            core: '#FFF6E5',
            isSuper: false
          });
          window.AudioSFX.hadouken();
        }
      }
    } else {
      partner.isLiveRemote = false;
      partner.z = 0;
      partner.crouching = false;
      partner.punching = false;
      partner.charging = false;
    }
  }

  function triggerStoryJump() {
    if (!running || mode !== 'explore') return;
    if (player.z <= 0) {
      player.vz = 7.2;
      window.AudioSFX.cursor();
    }
  }

  function triggerStoryPunch() {
    if (!running || mode !== 'explore') return;
    player.punchTimer = 14;
    sparks.push({
      x: player.x + player.facingX * 34,
      y: player.y - 30 - player.z,
      size: 16,
      type: 'hit',
      age: 0,
      maxAge: 11
    });
    window.AudioSFX.hitLight();
    publishStoryLiveState(true);
  }

  function triggerStorySpecial() {
    if (!running || mode !== 'explore') return;
    lastLocalBlastAt = Date.now();
    if (playerId === 'her') {
      if (player.chargeTimer <= 0) {
        player.chargeTimer = 10;
        window.AudioSFX.cursor();
      }
    } else {
      projectiles.push({
        owner: { id: 'him' },
        x: player.x + player.facingX * 26,
        y: player.y - 30 - player.z,
        dir: player.facingX,
        speed: 6.2,
        color: '#FFD13B',
        core: '#FFF6E5',
        isSuper: false
      });
      window.AudioSFX.hadouken();
    }
    publishStoryLiveState(true);
  }

  function renderEnvironment() {
    const theme = actData.theme;
    if (theme === 'campus') renderCampusEnv();
    else if (theme === 'summer') renderSummerEnv();
    else if (theme === 'cinema') renderCinemaEnv();
    else renderOverlookEnv();
  }

  function renderCampusEnv() {
    const sky = ctx.createLinearGradient(0, 0, 0, 140);
    sky.addColorStop(0, '#3B8BEB');
    sky.addColorStop(1, '#8ED6FF');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 140);

    ctx.fillStyle = '#7c2d3b';
    ctx.fillRect(40, 32, W - 80, 108);
    ctx.fillStyle = '#5a1e29';
    ctx.fillRect(34, 24, W - 68, 12);
    ctx.fillStyle = '#7c2d3b';
    ctx.fillRect(W / 2 - 44, 6, 88, 32);
    ctx.fillStyle = '#FFF6E5';
    ctx.fillRect(W / 2 - 12, 12, 24, 20);
    ctx.fillStyle = '#12101E';
    ctx.fillRect(W / 2 - 2, 16, 4, 8);
    ctx.fillRect(W / 2 - 2, 22, 7, 3);

    for (let wx = 70; wx < W - 80; wx += 48) {
      if (Math.abs(wx - W / 2) < 55) continue;
      ctx.fillStyle = '#FFE89E';
      ctx.fillRect(wx, 54, 24, 34);
      ctx.fillStyle = '#12101E';
      ctx.fillRect(wx + 11, 54, 2, 34);
    }
    ctx.fillStyle = '#12101E';
    ctx.fillRect(W / 2 - 74, 52, 148, 22);
    ctx.strokeStyle = '#FFD13B';
    ctx.lineWidth = 2;
    ctx.strokeRect(W / 2 - 74, 52, 148, 22);
    ctx.fillStyle = '#FFD13B';
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('UNI TEAM HQ', W / 2, 67);

    ctx.fillStyle = '#2d7a47';
    ctx.fillRect(0, 140, W, H - 140);
    ctx.fillStyle = '#c8c2b8';
    ctx.fillRect(42, 175, W - 84, H - 195);
    ctx.fillStyle = '#a39d94';
    for (let x = 50; x < W - 50; x += 44) {
      ctx.fillRect(x, 220, 22, 3);
      ctx.fillRect(x + 22, 280, 22, 3);
    }

    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(136, 118, 38, 36);
    ctx.fillStyle = '#FFF6E5';
    ctx.fillRect(140, 122, 30, 24);
    ctx.fillStyle = '#FF4D79';
    ctx.fillRect(144, 126, 10, 6);
    ctx.fillStyle = '#3B8BEB';
    ctx.fillRect(157, 128, 10, 8);

    [62, 578].forEach((tx) => {
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(tx - 6, 118, 12, 32);
      ctx.fillStyle = '#1e5c35';
      ctx.fillRect(tx - 24, 84, 48, 38);
      ctx.fillStyle = '#38a159';
      ctx.fillRect(tx - 18, 76, 36, 30);
    });

    ctx.fillStyle = '#6b4226';
    ctx.fillRect(272, 244, 48, 14);
    window.PixelSprites.drawTopDownCharacter(ctx, { id: 'npc', x: 295, y: 266, dir: 'down', scale: 2.8 }, tick);
  }

  function renderSummerEnv() {
    const sky = ctx.createLinearGradient(0, 0, 0, 130);
    sky.addColorStop(0, '#3B8BEB');
    sky.addColorStop(1, '#8ED6FF');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 130);

    ctx.fillStyle = '#F9ED69';
    ctx.fillRect(520, 24, 34, 34);
    ctx.fillStyle = '#FFD13B';
    ctx.fillRect(524, 28, 26, 26);

    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 110, W, 46);
    for (let i = 0; i < 16; i++) {
      const wx = (i * 48 + Math.floor(tick * 0.6)) % W;
      ctx.fillStyle = '#8ED6FF';
      ctx.fillRect(wx, 122 + (i % 3) * 10, 18, 3);
    }

    ctx.fillStyle = '#9a6338';
    ctx.fillRect(0, 152, W, H - 152);
    ctx.fillStyle = '#734624';
    for (let x = 0; x < W; x += 28) {
      ctx.fillRect(x, 152, 3, H - 152);
    }

    ctx.fillStyle = '#FFF6E5';
    ctx.fillRect(116, 122, 68, 52);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#FF4D79' : '#FFF6E5';
      ctx.fillRect(112 + i * 13, 112, 13, 14);
    }
    ctx.fillStyle = '#38E8FF';
    ctx.font = '7px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('COFFEE', 150, 148);

    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(442, 182, 56, 16);
    const pingBob = Math.round(Math.sin(tick * 0.2) * 3);
    ctx.fillStyle = '#12101E';
    ctx.fillRect(460, 144 + pingBob, 22, 22);
    ctx.strokeStyle = '#38E8FF';
    ctx.lineWidth = 2;
    ctx.strokeRect(460, 144 + pingBob, 22, 22);
    ctx.fillStyle = '#FF4D79';
    ctx.font = '10px "Press Start 2P", monospace';
    ctx.fillText('✉', 471, 160 + pingBob);
  }

  function renderCinemaEnv() {
    const sky = ctx.createLinearGradient(0, 0, 0, 150);
    sky.addColorStop(0, '#0B0D26');
    sky.addColorStop(0.6, '#2E1A47');
    sky.addColorStop(1, '#B83B5E');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 150);

    ctx.fillStyle = '#12101E';
    ctx.fillRect(46, 36, 310, 124);
    ctx.fillStyle = '#E62E45';
    ctx.fillRect(62, 46, 278, 36);
    ctx.strokeStyle = '#FFD13B';
    ctx.lineWidth = 3;
    ctx.strokeRect(62, 46, 278, 36);

    ctx.fillStyle = '#FFF6E5';
    ctx.font = '10px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('VENOM · TOM HARDY', 201, 68);
    ctx.font = '7px "Press Start 2P", monospace';
    ctx.fillStyle = '#FFD13B';
    ctx.fillText('NOVEMBER 7, 2024', 201, 80);

    ctx.fillStyle = '#1a142e';
    ctx.fillRect(142, 96, 46, 56);
    ctx.strokeStyle = '#38E8FF';
    ctx.lineWidth = 2;
    ctx.strokeRect(142, 96, 46, 56);
    ctx.fillStyle = '#FFF6E5';
    ctx.fillRect(154, 108, 22, 24);
    ctx.fillStyle = '#12101E';
    ctx.fillRect(158, 114, 5, 5);
    ctx.fillRect(167, 114, 5, 5);

    ctx.fillStyle = '#FFE89E';
    ctx.fillRect(220, 104, 72, 56);
    ctx.fillStyle = '#12101E';
    ctx.fillRect(255, 104, 2, 56);

    ctx.fillStyle = '#25213d';
    ctx.fillRect(0, 160, W, H - 160);
    ctx.fillStyle = '#3b345e';
    ctx.fillRect(0, 160, W, 6);

    [390, 540].forEach((lx) => {
      ctx.fillStyle = '#12101E';
      ctx.fillRect(lx - 3, 86, 6, 82);
      ctx.fillStyle = '#FFE89E';
      ctx.fillRect(lx - 8, 76, 16, 12);
      ctx.fillStyle = 'rgba(255, 232, 158, 0.14)';
      ctx.fillRect(lx - 34, 88, 68, 160);
    });

    if (cinemaDiscussed) {
      const pulse = Math.floor(tick / 16) % 2;
      ctx.fillStyle = pulse ? '#FF4D79' : '#FFD13B';
      ctx.font = '8px "Press Start 2P", monospace';
      ctx.fillText('NIGHT BUS ►', 556, 195);
    }
  }

  function renderBusBedOverlay() {
    // Split 16-bit Bus Window + Bedroom Night Reflection backdrop
    ctx.fillStyle = '#0B0D26';
    ctx.fillRect(0, 0, W, H);

    // Left Half: Night Bus Interior & Passing Streetlights
    ctx.fillStyle = '#1B1F4B';
    ctx.fillRect(24, 24, 280, 170);
    ctx.strokeStyle = '#FFD13B';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, 280, 170);
    for (let i = 0; i < 4; i++) {
      const lx = 40 + ((i * 80 - tick * 2) % 260 + 260) % 260;
      ctx.fillStyle = '#FFE89E';
      ctx.fillRect(lx, 56, 14, 14);
      ctx.fillStyle = 'rgba(255, 232, 158, 0.16)';
      ctx.fillRect(lx - 8, 70, 30, 100);
    }
    window.PixelSprites.drawTopDownCharacter(ctx, { id: 'her', x: 160, y: 185, dir: 'left', expr: 'blush', scale: 3 }, tick);

    // Right Half: Bedroom Starry Window & Pillow
    ctx.fillStyle = '#12101E';
    ctx.fillRect(336, 24, 280, 170);
    ctx.strokeStyle = '#FF4D79';
    ctx.strokeRect(336, 24, 280, 170);
    ctx.fillStyle = '#1B1F4B';
    ctx.fillRect(426, 36, 100, 74);
    ctx.fillStyle = '#FFE89E';
    ctx.fillRect(496, 46, 16, 16);
    // Cozy Bed
    ctx.fillStyle = '#B83B5E';
    ctx.fillRect(380, 144, 192, 40);
    ctx.fillStyle = '#FFF6E5';
    ctx.fillRect(386, 134, 48, 16);
    window.PixelSprites.drawTopDownCharacter(ctx, { id: 'her', x: 476, y: 180, dir: 'down', expr: 'determined', scale: 2.8 }, tick);
  }

  function renderOverlookEnv() {
    const sky = ctx.createLinearGradient(0, 0, 0, 165);
    sky.addColorStop(0, '#0B0D26');
    sky.addColorStop(1, '#1B1F4B');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 165);

    for (let i = 0; i < 38; i++) {
      const sx = (i * 67 + 19) % W;
      const sy = (i * 29 + 9) % 130;
      ctx.fillStyle = Math.sin(tick * 0.08 + i) > 0 ? '#FFE89E' : '#64748b';
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.fillStyle = 'rgba(255,232,158,0.22)';
    ctx.fillRect(88, 22, 36, 36);
    ctx.fillStyle = '#FFE89E';
    ctx.fillRect(94, 28, 24, 24);

    ctx.fillStyle = '#12101E';
    ctx.fillRect(0, 125, W, 42);
    for (let x = 16; x < W; x += 28) {
      const bh = 18 + ((x * 13) % 22);
      ctx.fillStyle = '#191630';
      ctx.fillRect(x, 165 - bh, 22, bh);
      ctx.fillStyle = x % 3 === 0 ? '#FF4D79' : '#FFE89E';
      ctx.fillRect(x + 6, 165 - bh + 5, 3, 3);
      ctx.fillRect(x + 13, 165 - bh + 9, 3, 3);
    }

    ctx.fillStyle = '#241e3d';
    ctx.fillRect(0, 165, W, H - 165);
    ctx.fillStyle = '#4f447a';
    ctx.fillRect(0, 160, W, 6);
    for (let x = 20; x < W; x += 48) {
      ctx.fillRect(x, 146, 6, 20);
    }
    ctx.fillRect(0, 146, W, 4);

    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(220, 186, 10, 26);
    ctx.fillStyle = '#FFD13B';
    ctx.fillRect(216, 174, 18, 14);

    const pulse = (Math.sin(tick * 0.12) + 1) * 0.5;
    ctx.fillStyle = `rgba(255, 77, 121, ${0.2 + pulse * 0.3})`;
    ctx.fillRect(478, 188, 54, 28);
    ctx.strokeStyle = '#FFD13B';
    ctx.lineWidth = 2;
    ctx.strokeRect(478, 188, 54, 28);
  }

  function renderMontageOverlay() {
    const list = actData.mainTrigger.montage || [];
    const cur = list[montageStep] || list[0];

    ctx.fillStyle = 'rgba(18, 16, 30, 0.92)';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#FFD13B';
    ctx.font = '11px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(cur.tag, W / 2, 46);

    ctx.fillStyle = '#E62E45';
    ctx.fillRect(W / 2 - 74, 62, 148, 34);
    ctx.strokeStyle = '#FFF6E5';
    ctx.lineWidth = 2;
    ctx.strokeRect(W / 2 - 74, 62, 148, 34);
    ctx.fillStyle = '#FFF6E5';
    ctx.font = '13px "Press Start 2P", monospace';
    ctx.fillText(cur.day, W / 2, 86);

    window.PixelSprites.drawTopDownCharacter(ctx, { id: 'him', x: 205, y: 245, dir: 'right', expr: 'texting', scale: 4 }, tick);
    window.PixelSprites.drawTopDownCharacter(ctx, { id: 'her', x: 435, y: 245, dir: 'left', expr: 'texting', scale: 4 }, tick);

    window.PixelSprites.drawSpeechBubble(ctx, 205, 142, cur.himText, '#38E8FF');
    window.PixelSprites.drawSpeechBubble(ctx, 435, 142, cur.herText, '#FF4D79');

    for (let i = 0; i < 4; i++) {
      const hx = 260 + ((tick * 1.4 + i * 32) % 120);
      const hy = 195 + Math.sin(tick * 0.15 + i) * 10;
      ctx.fillStyle = '#FF4D79';
      ctx.fillRect(Math.round(hx), Math.round(hy), 8, 8);
    }

    ctx.fillStyle = '#38E8FF';
    ctx.font = '9px "Press Start 2P", monospace';
    ctx.fillText('RETURNING TO UNIVERSITY AS ULTRA CLOSE FRIENDS...', W / 2, 314);
  }

  function render() {
    if (!ctx || !actData) return;

    if (mode === 'montage') {
      renderMontageOverlay();
      return;
    }

    if (showBusBedScene) {
      renderBusBedOverlay();
      return;
    }

    ctx.save();
    if (shakeFrames > 0) {
      ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
    }

    renderEnvironment();

    (actData.hotspots || []).forEach((sp) => {
      ctx.fillStyle = 'rgba(18, 16, 30, 0.8)';
      ctx.fillRect(sp.x - 42, sp.y - 36, 84, 14);
      ctx.fillStyle = '#38E8FF';
      ctx.font = '6px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(sp.label, sp.x, sp.y - 26);
    });

    const actors = [{ isPlayer: true, y: player.y }];
    if (partner.visible) actors.push({ isPlayer: false, y: partner.y });
    actors.sort((a, b) => a.y - b.y);

    actors.forEach((a) => {
      if (a.isPlayer) {
        window.PixelSprites.drawTopDownCharacter(
          ctx,
          {
            ...player,
            id: playerId,
            punching: player.punchTimer > 0,
            charging: player.chargeTimer > 0,
            scale: 3
          },
          tick
        );
      } else {
        window.PixelSprites.drawTopDownCharacter(ctx, { ...partner, id: partnerId, scale: 3 }, tick);
        if (partner.isLiveRemote) {
          const tag = partnerId === 'her' ? '★ P2 KIDDO' : '★ P1 BOODY';
          const col = partnerId === 'her' ? '#FF4D79' : '#38E8FF';
          ctx.fillStyle = 'rgba(18, 16, 30, 0.85)';
          ctx.fillRect(Math.round(partner.x - 40), Math.round(partner.y - 74 - (partner.z || 0)), 80, 13);
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(Math.round(partner.x - 40), Math.round(partner.y - 74 - (partner.z || 0)), 80, 13);
          ctx.fillStyle = col;
          ctx.font = '6px "Press Start 2P", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(tag, Math.round(partner.x), Math.round(partner.y - 65 - (partner.z || 0)));
        }
      }
    });

    projectiles.forEach((pr) => window.PixelSprites.drawProjectile(ctx, pr, tick));
    beams.forEach((b) => {
      const reach = b.dir > 0 ? W - b.x + 20 : b.x + 20;
      window.PixelSprites.drawKamehamehaBeam(ctx, b.x, b.y, b.dir, reach, tick);
    });
    sparks.forEach((sp) => window.PixelSprites.drawSpark(ctx, sp));

    if (activeBubble) {
      const actor = activeBubble.target === playerId ? player : partner;
      window.PixelSprites.drawSpeechBubble(ctx, actor.x, actor.y - 68, activeBubble.text, activeBubble.color);
    }

    finaleHearts.forEach((h) => {
      ctx.fillStyle = '#FF4D79';
      ctx.fillRect(Math.round(h.x), Math.round(h.y), 6, 6);
    });

    const near = getNearestInteractable();
    if (near && mode === 'explore') {
      const px = Math.round(near.x);
      const py = Math.round(near.y - 54);
      ctx.fillStyle = '#12101E';
      ctx.fillRect(px - 76, py - 14, 152, 20);
      ctx.strokeStyle = '#FFD13B';
      ctx.lineWidth = 2;
      ctx.strokeRect(px - 76, py - 14, 152, 20);
      ctx.fillStyle = '#FFD13B';
      ctx.font = '7px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`[E / ACT] ${near.label}`, px, py - 1);
    }

    ctx.fillStyle = 'rgba(18, 16, 30, 0.85)';
    ctx.fillRect(W - 186, 10, 174, 22);
    ctx.strokeStyle = '#FFD13B';
    ctx.lineWidth = 2;
    ctx.strokeRect(W - 186, 10, 174, 22);
    ctx.fillStyle = '#FFD13B';
    ctx.font = '7px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(actData.dateStamp, W - 99, 25);

    ctx.restore();
  }

  function loop() {
    if (!running) return;
    step();
    render();
    rafId = requestAnimationFrame(loop);
  }

  function bindInputs() {
    window.addEventListener('keydown', (e) => {
      if (!running) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
        e.stopPropagation();
        if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
          document.activeElement.blur();
        }
      }
      if (!e.repeat && e.code === 'Space') {
        if (mode === 'dialogue') {
          triggerInteract();
        } else {
          jumpBuffer = 8;
          triggerStoryJump();
        }
        return;
      }
      if (!e.repeat && (e.code === 'KeyE' || e.code === 'Enter')) {
        triggerInteract();
        return;
      }
      keysDown.add(e.code);
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space') e.preventDefault();
      keysDown.delete(e.code);
    });

    const storyCanvas = document.getElementById('story-canvas');
    const storyArena = storyCanvas ? storyCanvas.closest('.arena-frame') : null;
    [storyCanvas, storyArena].filter(Boolean).forEach((el) => {
      el.addEventListener('contextmenu', (e) => {
        if (running) e.preventDefault();
      });
    });

    if (storyArena) {
      storyArena.addEventListener('mousedown', (e) => {
        if (!running) return;
        if (e.target && e.target.closest('button, a, input, select, .dialogue-box, .result-card')) return;
        if (mode === 'dialogue') {
          advanceDialogue();
          return;
        }
        if (mode !== 'explore') return;
        if (storyCanvas) storyCanvas.focus();
        if (e.button === 2 || (e.button === 0 && e.ctrlKey)) {
          e.preventDefault();
          triggerStorySpecial();
        } else if (e.button === 0) {
          e.preventDefault();
          triggerStoryPunch();
        }
      });
    }

    const dpad = document.getElementById('story-touch-dpad');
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

    const actBtn = document.getElementById('story-touch-act');
    if (actBtn) {
      actBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        triggerInteract();
      });
    }

    const jumpBtn = document.getElementById('story-touch-jump');
    if (jumpBtn) {
      jumpBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        triggerStoryJump();
      });
    }

    const punchBtn = document.getElementById('story-touch-punch');
    if (punchBtn) {
      punchBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        triggerStoryPunch();
      });
    }

    const blastBtn = document.getElementById('story-touch-blast');
    if (blastBtn) {
      blastBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        triggerStorySpecial();
      });
    }

    const nextBtn = document.getElementById('btn-story-dialogue-next');
    if (nextBtn) nextBtn.addEventListener('click', advanceDialogue);
  }

  bindInputs();

  window.StoryEngine = {
    startAct,
    stop,
    getActIndex: () => actIndex,
    getPlayerId: () => playerId
  };
})();
