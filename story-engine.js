/* ==========================================================================
   STORY-ENGINE.JS — 4-Act Walkable 16-Bit Narrative Adventure Engine
   ========================================================================== */

(function () {
  const W = 640;
  const H = 360;

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let running = false;
  let tick = 0;

  // State
  let playerId = 'him';
  let partnerId = 'her';
  let actIndex = 0;
  let actData = null;

  const player = {
    x: 110,
    y: 245,
    dir: 'down',
    moving: false,
    expr: 'normal',
    speed: 2.5
  };

  const partner = {
    x: 492,
    y: 210,
    dir: 'left',
    moving: false,
    expr: 'normal',
    visible: true
  };

  // Progression within Act III (cinema -> walk home)
  let cinemaDiscussed = false;
  let activeBubble = null; // { target: 'him'|'her', text, color }

  // Modes: 'explore' | 'dialogue' | 'montage' | 'actClear'
  let mode = 'explore';
  let dialogueQueue = [];
  let dialogueIdx = 0;
  let afterDialogueAction = null;

  // Montage state (Act II)
  let montageFrames = 0;
  let montageStep = 0;
  let finaleHearts = [];

  // Input state
  const keysDown = new Set();
  const touchDirs = { up: false, down: false, left: false, right: false };

  function initDom() {
    canvas = document.getElementById('story-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
  }

  function startAct({ chosenPlayerId, startActIdx = 0 }) {
    if (!canvas) initDom();
    stop();

    playerId = chosenPlayerId === 'her' ? 'her' : 'him';
    partnerId = playerId === 'him' ? 'her' : 'him';
    actIndex = Math.max(0, Math.min(window.STORY_CONFIG.STORY_ACTS.length - 1, startActIdx));
    actData = window.STORY_CONFIG.STORY_ACTS[actIndex];

    // Update top bar labels
    document.getElementById('story-act-title').textContent =
      `${actData.title} · ${actData.dateStamp}`;
    document.getElementById('story-objective-text').textContent =
      actData.objective[playerId] || '';

    // Highlight active act pills
    document.querySelectorAll('.act-pill').forEach((btn, idx) => {
      btn.classList.toggle('active', idx === actIndex);
    });

    // Reset actors
    player.x = 92;
    player.y = 248;
    player.dir = 'right';
    player.moving = false;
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
    activeBubble = null;
    finaleHearts = [];
    document.getElementById('story-clear-overlay').classList.add('hidden');

    // Opening narrator beat for the Act
    const intro = actData.introBanner && actData.introBanner[playerId];
    if (intro) {
      openDialogue(
        [{ speaker: 'narrator', text: `[${actData.dateStamp} — ${actData.location}] ${intro}` }],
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

  // ---- DIALOGUE ENGINE ----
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

    // Apply expression & speech bubble if specified on this line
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
      speakerEl.textContent = `HER INNER MONOLOGUE · ${window.STORY_CONFIG.CHARACTERS.her.displayName}`;
      if (playerId === 'her') player.expr = line.expr || 'blush';
      else partner.expr = line.expr || 'blush';
    } else if (line.speaker === 'him' || line.speaker === 'her') {
      const cfg = window.STORY_CONFIG.CHARACTERS[line.speaker];
      window.PixelSprites.drawPortrait(portrait, line.speaker);
      speakerEl.textContent = `${cfg.label} (${cfg.displayName}) · ${cfg.role}`;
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

  // ---- INTERACTION HOTSPOTS ----
  function getNearestInteractable() {
    if (!actData || mode !== 'explore') return null;

    // Check secondary hotspots first
    const all = [...(actData.hotspots || [])];

    // Main trigger
    if (actData.mainTrigger) {
      if (!(actData.theme === 'cinema' && cinemaDiscussed)) {
        all.push({ ...actData.mainTrigger, isMain: true });
      }
    }

    // Walk Home trigger in Act III (unlocks after discussing Venom)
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
      // Move partner next to player for walking-home side-by-side monologue
      partner.x = Math.max(40, player.x - 38);
      partner.y = player.y;
      partner.dir = 'right';
      openDialogue(spot.dialogue[playerId], completeCurrentAct);
      return;
    }

    if (spot.isMain) {
      if (spot.cutsceneType === 'hi_bestie_montage') {
        // Show both protagonists during the summer phone cutscene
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
            'Now walk RIGHT along the lantern-lit sidewalk to walk home together!';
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

    // Secondary hotspot
    if (spot.dialogue) {
      openDialogue(spot.dialogue[playerId], () => { mode = 'explore'; });
    }
  }

  function startTextingMontage(spot) {
    mode = 'montage';
    montageFrames = 0;
    montageStep = 0;
    window.AudioSFX.messageSent();

    // After 2 weeks montage, complete with post-montage dialogue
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
    title.textContent = hasNext
      ? `${actData.title} COMPLETE!`
      : '★ TRUE CO-OP CONFESSION COMPLETE! ★';
    desc.textContent = hasNext
      ? `Unlocked Trophy: "${actData.trophyTitle}" (+100 Co-Op XP). Ready for the next chapter?`
      : `You experienced all 4 Acts from ${playerId === 'him' ? 'HIS' : 'HER'} perspective and unlocked "${actData.trophyTitle}"! Try replaying as ${playerId === 'him' ? 'HER' : 'HIM'} to see the other POV!`;

    nextBtn.classList.toggle('hidden', !hasNext);
    overlay.classList.remove('hidden');
  }

  // ---- MOVEMENT & UPDATE ----
  function step() {
    tick += 1;

    finaleHearts.forEach((h) => {
      h.x += h.vx;
      h.y += h.vy;
    });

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

    let dx = 0;
    let dy = 0;
    if (keysDown.has('ArrowLeft') || keysDown.has('KeyA') || touchDirs.left) dx -= 1;
    if (keysDown.has('ArrowRight') || keysDown.has('KeyD') || touchDirs.right) dx += 1;
    if (keysDown.has('ArrowUp') || keysDown.has('KeyW') || touchDirs.up) dy -= 1;
    if (keysDown.has('ArrowDown') || keysDown.has('KeyS') || touchDirs.down) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      player.x += (dx / len) * player.speed;
      player.y += (dy / len) * player.speed;
      player.moving = true;

      if (Math.abs(dx) >= Math.abs(dy)) {
        player.dir = dx > 0 ? 'right' : 'left';
      } else {
        player.dir = dy > 0 ? 'down' : 'up';
      }
    } else {
      player.moving = false;
    }

    // Keep within walkable ground bounds
    player.x = Math.max(36, Math.min(W - 36, player.x));
    player.y = Math.max(158, Math.min(H - 28, player.y));

    // In Act III after cinema discussion, partner follows slightly behind player while walking home
    if (actData.theme === 'cinema' && cinemaDiscussed) {
      const targetX = player.x - 34;
      const targetY = player.y + 4;
      const pdx = targetX - partner.x;
      const pdy = targetY - partner.y;
      if (Math.hypot(pdx, pdy) > 4) {
        partner.x += pdx * 0.08;
        partner.y += pdy * 0.08;
        partner.moving = true;
        partner.dir = pdx >= 0 ? 'right' : 'left';
      } else {
        partner.moving = false;
      }
    }
  }

  // ---- 16-BIT SCENE BACKGROUNDS ----
  function renderEnvironment() {
    const theme = actData.theme;
    if (theme === 'campus') renderCampusEnv();
    else if (theme === 'summer') renderSummerEnv();
    else if (theme === 'cinema') renderCinemaEnv();
    else renderOverlookEnv();
  }

  function renderCampusEnv() {
    // Crisp Daytime Campus Sky (#3B8BEB -> #8ED6FF)
    const sky = ctx.createLinearGradient(0, 0, 0, 140);
    sky.addColorStop(0, '#3B8BEB');
    sky.addColorStop(1, '#8ED6FF');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 140);

    // Academic Brick Hall
    ctx.fillStyle = '#7c2d3b';
    ctx.fillRect(40, 32, W - 80, 108);
    ctx.fillStyle = '#5a1e29';
    ctx.fillRect(34, 24, W - 68, 12);
    // Clock Tower peak
    ctx.fillStyle = '#7c2d3b';
    ctx.fillRect(W / 2 - 44, 6, 88, 32);
    ctx.fillStyle = '#FFF6E5';
    ctx.fillRect(W / 2 - 12, 12, 24, 20);
    ctx.fillStyle = '#12101E';
    ctx.fillRect(W / 2 - 2, 16, 4, 8);
    ctx.fillRect(W / 2 - 2, 22, 7, 3);

    // Campus Windows & Banner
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

    // Campus Grass & Stone Quad Walkway
    ctx.fillStyle = '#2d7a47';
    ctx.fillRect(0, 140, W, H - 140);
    ctx.fillStyle = '#c8c2b8';
    ctx.fillRect(42, 175, W - 84, H - 195);
    ctx.fillStyle = '#a39d94';
    for (let x = 50; x < W - 50; x += 44) {
      ctx.fillRect(x, 220, 22, 3);
      ctx.fillRect(x + 22, 280, 22, 3);
    }

    // Notice Board (hotspot 1)
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(136, 118, 38, 36);
    ctx.fillStyle = '#FFF6E5';
    ctx.fillRect(140, 122, 30, 24);
    ctx.fillStyle = '#FF4D79';
    ctx.fillRect(144, 126, 10, 6);
    ctx.fillStyle = '#3B8BEB';
    ctx.fillRect(157, 128, 10, 8);

    // Campus Trees
    [62, 578].forEach((tx) => {
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(tx - 6, 118, 12, 32);
      ctx.fillStyle = '#1e5c35';
      ctx.fillRect(tx - 24, 84, 48, 38);
      ctx.fillStyle = '#38a159';
      ctx.fillRect(tx - 18, 76, 36, 30);
    });

    // Teammate NPC at bench
    ctx.fillStyle = '#6b4226';
    ctx.fillRect(272, 244, 48, 14);
    window.PixelSprites.drawTopDownCharacter(ctx, { id: 'npc', x: 295, y: 266, dir: 'down', scale: 2.8 }, tick);
  }

  function renderSummerEnv() {
    // Sunny Summer Sky (#3B8BEB -> #8ED6FF)
    const sky = ctx.createLinearGradient(0, 0, 0, 130);
    sky.addColorStop(0, '#3B8BEB');
    sky.addColorStop(1, '#8ED6FF');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 130);

    // Bright Pixel Sun
    ctx.fillStyle = '#F9ED69';
    ctx.fillRect(520, 24, 34, 34);
    ctx.fillStyle = '#FFD13B';
    ctx.fillRect(524, 28, 26, 26);

    // Sparkling Ocean Horizon
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 110, W, 46);
    for (let i = 0; i < 16; i++) {
      const wx = (i * 48 + Math.floor(tick * 0.6)) % W;
      ctx.fillStyle = '#8ED6FF';
      ctx.fillRect(wx, 122 + (i % 3) * 10, 18, 3);
    }

    // Wooden Summer Boardwalk
    ctx.fillStyle = '#9a6338';
    ctx.fillRect(0, 152, W, H - 152);
    ctx.fillStyle = '#734624';
    for (let x = 0; x < W; x += 28) {
      ctx.fillRect(x, 152, 3, H - 152);
    }

    // Gelato Stand (left hotspot)
    ctx.fillStyle = '#FFF6E5';
    ctx.fillRect(116, 122, 68, 52);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#FF4D79' : '#FFF6E5';
      ctx.fillRect(112 + i * 13, 112, 13, 14);
    }
    ctx.fillStyle = '#38E8FF';
    ctx.font = '7px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GELATO', 150, 148);

    // Sparkling Phone Bench (main trigger)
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
    // Evening Sky (#2E1A47 -> #1B1F4B)
    const sky = ctx.createLinearGradient(0, 0, 0, 150);
    sky.addColorStop(0, '#0B0D26');
    sky.addColorStop(0.6, '#2E1A47');
    sky.addColorStop(1, '#B83B5E');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 150);

    // Starlight Cinema Building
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

    // Cinema Poster Case (hotspot)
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

    // Cinema Entrance Doors
    ctx.fillStyle = '#FFE89E';
    ctx.fillRect(220, 104, 72, 56);
    ctx.fillStyle = '#12101E';
    ctx.fillRect(255, 104, 2, 56);

    // Sidewalk & Evening Street
    ctx.fillStyle = '#25213d';
    ctx.fillRect(0, 160, W, H - 160);
    ctx.fillStyle = '#3b345e';
    ctx.fillRect(0, 160, W, 6);

    // Streetlamps lighting the Walk Home path!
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
      ctx.fillText('WALK HOME ►', 556, 195);
    }
  }

  function renderOverlookEnv() {
    // Deep Night Starry Sky (#0B0D26 -> #1B1F4B)
    const sky = ctx.createLinearGradient(0, 0, 0, 165);
    sky.addColorStop(0, '#0B0D26');
    sky.addColorStop(1, '#1B1F4B');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 165);

    // Twinkling stars & Moon (#FFE89E)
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

    // Distant City Lights in Valley below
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

    // Scenic Overlook Stone Terrace & Railing
    ctx.fillStyle = '#241e3d';
    ctx.fillRect(0, 165, W, H - 165);
    ctx.fillStyle = '#4f447a';
    ctx.fillRect(0, 160, W, 6);
    for (let x = 20; x < W; x += 48) {
      ctx.fillRect(x, 146, 6, 20);
    }
    ctx.fillRect(0, 146, W, 4);

    // Memory Lantern (hotspot)
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(220, 186, 10, 26);
    ctx.fillStyle = '#FFD13B';
    ctx.fillRect(216, 174, 18, 14);

    // Glowing Confession Heart Spot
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

    // Top Montage Header
    ctx.fillStyle = '#FFD13B';
    ctx.font = '11px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(cur.tag, W / 2, 46);

    // Flip Calendar Badge
    ctx.fillStyle = '#E62E45';
    ctx.fillRect(W / 2 - 74, 62, 148, 34);
    ctx.strokeStyle = '#FFF6E5';
    ctx.lineWidth = 2;
    ctx.strokeRect(W / 2 - 74, 62, 148, 34);
    ctx.fillStyle = '#FFF6E5';
    ctx.font = '13px "Press Start 2P", monospace';
    ctx.fillText(cur.day, W / 2, 86);

    // Both Characters side-by-side texting on glowing phones!
    window.PixelSprites.drawTopDownCharacter(ctx, { id: 'him', x: 205, y: 245, dir: 'right', expr: 'texting', scale: 4 }, tick);
    window.PixelSprites.drawTopDownCharacter(ctx, { id: 'her', x: 435, y: 245, dir: 'left', expr: 'texting', scale: 4 }, tick);

    window.PixelSprites.drawSpeechBubble(ctx, 205, 142, cur.himText, '#38E8FF');
    window.PixelSprites.drawSpeechBubble(ctx, 435, 142, cur.herText, '#FF4D79');

    // Floating hearts traveling between them!
    for (let i = 0; i < 4; i++) {
      const hx = 260 + ((tick * 1.4 + i * 32) % 120);
      const hy = 195 + Math.sin(tick * 0.15 + i) * 10;
      ctx.fillStyle = '#FF4D79';
      ctx.fillRect(Math.round(hx), Math.round(hy), 8, 8);
    }

    ctx.fillStyle = '#38E8FF';
    ctx.font = '9px "Press Start 2P", monospace';
    ctx.fillText('RETURNING TO UNIVERSITY AS ULTRA-CLOSE FRIENDS...', W / 2, 314);
  }

  function render() {
    if (!ctx || !actData) return;

    if (mode === 'montage') {
      renderMontageOverlay();
      return;
    }

    renderEnvironment();

    // Draw hotspots labels
    (actData.hotspots || []).forEach((sp) => {
      ctx.fillStyle = 'rgba(18, 16, 30, 0.8)';
      ctx.fillRect(sp.x - 42, sp.y - 36, 84, 14);
      ctx.fillStyle = '#38E8FF';
      ctx.font = '6px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(sp.label, sp.x, sp.y - 26);
    });

    // Depth-sort player and partner by Y
    const actors = [{ isPlayer: true, y: player.y }];
    if (partner.visible) actors.push({ isPlayer: false, y: partner.y });
    actors.sort((a, b) => a.y - b.y);

    actors.forEach((a) => {
      if (a.isPlayer) {
        window.PixelSprites.drawTopDownCharacter(ctx, { ...player, id: playerId, scale: 3 }, tick);
      } else {
        window.PixelSprites.drawTopDownCharacter(ctx, { ...partner, id: partnerId, scale: 3 }, tick);
      }
    });

    // Speech bubble above speaking character
    if (activeBubble) {
      const actor = activeBubble.target === playerId ? player : partner;
      window.PixelSprites.drawSpeechBubble(ctx, actor.x, actor.y - 68, activeBubble.text, activeBubble.color);
    }

    // Finale pixel hearts
    finaleHearts.forEach((h) => {
      ctx.fillStyle = '#FF4D79';
      ctx.fillRect(Math.round(h.x), Math.round(h.y), 6, 6);
    });

    // Proximity Interact Prompt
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

    // Top-right Act Date Stamp on canvas
    ctx.fillStyle = 'rgba(18, 16, 30, 0.85)';
    ctx.fillRect(W - 186, 10, 174, 22);
    ctx.strokeStyle = '#FFD13B';
    ctx.lineWidth = 2;
    ctx.strokeRect(W - 186, 10, 174, 22);
    ctx.fillStyle = '#FFD13B';
    ctx.font = '7px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(actData.dateStamp, W - 99, 25);
  }

  function loop() {
    if (!running) return;
    step();
    render();
    rafId = requestAnimationFrame(loop);
  }

  // ---- INPUTS ----
  function bindInputs() {
    window.addEventListener('keydown', (e) => {
      if (!running) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (!e.repeat && (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter')) {
        triggerInteract();
        return;
      }
      keysDown.add(e.code);
    });

    window.addEventListener('keyup', (e) => {
      keysDown.delete(e.code);
    });

    // Mobile D-pad for Storyline Mode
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
