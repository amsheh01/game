/* ==========================================================================
   FIGHTER-ENGINE.JS — 16-Bit Street Fighter II Combat, AI & Storyline Engine
   ========================================================================== */

(function () {
  const CANVAS_W = 640;
  const CANVAS_H = 360;
  const GROUND_Y = 308;
  const GRAVITY = 0.48;
  const STAGE_LEFT = 42;
  const STAGE_RIGHT = 598;

  const MOVE_DATA = {
    LP: { startup: 3, active: 4, recovery: 6, dmg: 6, range: 52, knock: 3, spark: 'hit', hitstop: 2, meter: 8 },
    MP: { startup: 5, active: 5, recovery: 9, dmg: 11, range: 60, knock: 5, spark: 'hit', hitstop: 3, meter: 12 },
    HP: { startup: 8, active: 6, recovery: 13, dmg: 17, range: 68, knock: 8, spark: 'hit', hitstop: 5, meter: 16 },
    LK: { startup: 4, active: 4, recovery: 7, dmg: 7, range: 58, knock: 4, spark: 'hit', hitstop: 2, meter: 9 },
    MK: { startup: 6, active: 5, recovery: 10, dmg: 12, range: 68, knock: 6, spark: 'hit', hitstop: 4, meter: 13 },
    HK: { startup: 9, active: 6, recovery: 14, dmg: 18, range: 76, knock: 10, spark: 'hit', hitstop: 6, meter: 18 },
    crouchKick: { startup: 6, active: 6, recovery: 12, dmg: 13, range: 70, knock: 7, spark: 'hit', hitstop: 4, meter: 14 },
    hadouken: { startup: 9, active: 6, recovery: 15, dmg: 16, range: 0, knock: 6, spark: 'hit', hitstop: 4, meter: 14 },
    super: { startup: 10, active: 10, recovery: 18, dmg: 34, range: 0, knock: 14, spark: 'super', hitstop: 8, meter: 0 },
    taunt: { startup: 4, active: 16, recovery: 8, dmg: 0, range: 0, knock: 0, spark: 'hit', hitstop: 0, meter: 6 }
  };

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let running = false;
  let tick = 0;

  // Match state
  let playerId = 'him';
  let opponentId = 'her';
  let stageIndex = 0;
  let stageData = null;

  let p1 = null;
  let p2 = null;
  let projectiles = [];
  let beams = [];
  let sparks = [];
  let floatingTexts = [];
  let keepsakes = [];
  let collectedKeepsakes = 0;
  let tauntBubbles = []; // { fighter, text, age, maxAge }
  let skyClearProgress = 0;
  let skyClearing = false;
  let continueTimer = 9;
  let continueIntervalId = null;

  let roundNum = 1;
  let timerSeconds = 99;
  let timerFrames = 0;
  let phase = 'idle'; // 'preDialogue' | 'intro' | 'fight' | 'ko' | 'postDialogue' | 'continue' | 'ended'
  let phaseFrames = 0;
  let hitstop = 0;
  let shakeFrames = 0;
  let bannerText = '';
  let bannerSub = '';

  // Input state (keyboard + touch combined)
  const keysDown = new Set();
  const touchDirs = { left: false, right: false, up: false, down: false };
  const dirHistory = []; // [{ dir: '2'|'3'|'6'|..., frame }]

  // Dialogue state
  let dialogueQueue = [];
  let dialogueIdx = 0;
  let dialogueMode = 'pre'; // 'pre' | 'post'

  // Callbacks to app
  let onMatchCompleteCallback = null;

  // Live 2P VS real-time sync state
  let liveStateMap = { him: null, her: null };
  let liveSubscribed = false;
  let lastLivePublishAt = 0;
  let lastLocalActionAt = 0;
  let lastLocalActionName = '';
  let lastRemoteActionAt = 0;
  let isLive2PVS = false;

  function ensureFightLiveSub() {
    if (liveSubscribed || !window.FirebaseSync || !window.FirebaseSync.subscribeLiveState) return;
    liveSubscribed = true;
    window.FirebaseSync.subscribeLiveState((map) => {
      liveStateMap = map || { him: null, her: null };
    });
  }

  function publishFightLiveState(force = false) {
    if (!running || !p1 || !window.FirebaseSync || !window.FirebaseSync.publishLiveState) return;
    const now = Date.now();
    if (!force && now - lastLivePublishAt < 85) return;
    lastLivePublishAt = now;
    window.FirebaseSync.publishLiveState(playerId, {
      mode: 'fight',
      stageIdx: stageIndex,
      x: Math.round(p1.x),
      y: Math.round(p1.y),
      facing: p1.facing,
      state: p1.state,
      actionAt: lastLocalActionAt,
      actionName: lastLocalActionName
    });
  }

  function createFighter(id, x, facing, isAI) {
    const cfg = window.STORY_CONFIG.CHARACTERS[id];
    return {
      id,
      name: cfg.displayName,
      isAI,
      x,
      y: GROUND_Y,
      groundY: GROUND_Y,
      vx: 0,
      vy: 0,
      facing,
      hp: 100,
      trailHp: 100,
      loveMeter: 0,
      roundsWon: 0,
      state: 'idle',
      stateFrame: 0,
      hitConnected: false,
      hitstun: 0,
      comboCount: 0,
      comboTimer: 0,
      superAura: 0,
      jumpBuffer: 0,
      aiCooldown: 18,
      combat: cfg.combat
    };
  }

  function initDom() {
    canvas = document.getElementById('fight-canvas');
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
  }

  function startMatch({ chosenPlayerId, startStageIdx = 0, onComplete }) {
    if (!canvas) initDom();
    stop();
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
    if (canvas) canvas.focus();

    playerId = chosenPlayerId;
    opponentId = playerId === 'him' ? 'her' : 'him';
    stageIndex = startStageIdx;
    stageData = window.STORY_CONFIG.STORY_STAGES[stageIndex] || window.STORY_CONFIG.STORY_STAGES[0];
    onMatchCompleteCallback = onComplete;

    document.getElementById('fight-stage-label').textContent =
      `STAGE ${stageData.number}: ${stageData.title} · ${stageData.location}`;

    roundNum = 1;
    collectedKeepsakes = 0;
    skyClearProgress = 0;
    skyClearing = false;
    stopContinueCountdown();
    document.getElementById('continue-overlay').classList.add('hidden');
    document.getElementById('appreciation-gift-overlay').classList.add('hidden');

    p1 = createFighter(playerId, 170, 1, false);
    p2 = createFighter(opponentId, 470, -1, true);
    resetRoundObjects();

    document.getElementById('match-result-overlay').classList.add('hidden');

    // Start with pre-fight dialogue
    dialogueMode = 'pre';
    dialogueQueue = stageData.preDialogue[playerId] || [];
    dialogueIdx = 0;
    if (dialogueQueue.length > 0) {
      phase = 'preDialogue';
      showCurrentDialogue();
    } else {
      beginRoundIntro();
    }

    running = true;
    loop();
  }

  function resetRoundObjects() {
    p1.x = 170;
    p1.y = GROUND_Y;
    p1.vx = 0;
    p1.vy = 0;
    p1.facing = 1;
    p1.hp = 100;
    p1.trailHp = 100;
    p1.state = 'idle';
    p1.stateFrame = 0;
    p1.hitstun = 0;
    p1.comboCount = 0;
    p1.jumpBuffer = 0;

    p2.x = 470;
    p2.y = GROUND_Y;
    p2.vx = 0;
    p2.vy = 0;
    p2.facing = -1;
    p2.hp = 100;
    p2.trailHp = 100;
    p2.state = 'idle';
    p2.stateFrame = 0;
    p2.hitstun = 0;
    p2.comboCount = 0;

    projectiles = [];
    beams = [];
    sparks = [];
    floatingTexts = [];
    keepsakes = [];
    tauntBubbles = [];
    timerSeconds = 99;
    timerFrames = 0;
    hitstop = 0;
    shakeFrames = 0;
  }

  function showCurrentDialogue() {
    const overlay = document.getElementById('dialogue-overlay');
    const item = dialogueQueue[dialogueIdx];
    if (!item) {
      overlay.classList.add('hidden');
      if (dialogueMode === 'pre') {
        beginRoundIntro();
      } else if (stageData.isFinale && p1.roundsWon >= (stageData.roundsToWin || 2)) {
        startContinueCountdown();
      } else {
        showMatchResultOverlay(p1.roundsWon >= stageData.roundsToWin);
      }
      return;
    }

    const speakerCfg = window.STORY_CONFIG.CHARACTERS[item.speaker];
    const portraitCanvas = document.getElementById('dialogue-portrait');
    window.PixelSprites.drawPortrait(portraitCanvas, item.speaker);
    document.getElementById('dialogue-speaker').textContent = speakerCfg.label;
    document.getElementById('dialogue-text').textContent = item.text;
    overlay.classList.remove('hidden');
  }

  function advanceDialogue() {
    if (phase !== 'preDialogue' && phase !== 'postDialogue') return;
    window.AudioSFX.cursor();
    dialogueIdx += 1;
    showCurrentDialogue();
  }

  function beginRoundIntro() {
    phase = 'intro';
    phaseFrames = 36;
    bannerText = `ROUND ${roundNum}`;
    bannerSub = stageData.isBoss
      ? (stageData.bossTitle || 'BOSS ROUND!')
      : stageData.isFinale
        ? 'RAINY ROOFTOP FINALE'
        : 'READY...';
    window.AudioSFX.roundStart();
  }

  function stopContinueCountdown() {
    if (continueIntervalId) {
      clearInterval(continueIntervalId);
      continueIntervalId = null;
    }
  }

  function startContinueCountdown() {
    phase = 'continue';
    stopContinueCountdown();
    continueTimer = 9;
    const countEl = document.getElementById('continue-countdown');
    const overlay = document.getElementById('continue-overlay');
    countEl.textContent = String(continueTimer);
    overlay.classList.remove('hidden');
    window.AudioSFX.cursor();

    continueIntervalId = setInterval(() => {
      continueTimer -= 1;
      if (continueTimer < 0) continueTimer = 9;
      countEl.textContent = String(continueTimer);
      window.AudioSFX.slotTick();
    }, 900);
  }

  function acceptContinueAndRevealGift() {
    stopContinueCountdown();
    document.getElementById('continue-overlay').classList.add('hidden');
    window.AudioSFX.victory();

    const gift = window.STORY_CONFIG.APPRECIATION_LETTER_AND_GIFT || window.STORY_CONFIG.APOLOGY_LETTER_AND_GIFT;
    document.getElementById('appreciation-heading').textContent = gift.heading;
    document.getElementById('appreciation-letter-body').textContent = gift.letter;
    document.getElementById('appreciation-gift-title').textContent = gift.giftTitle;
    document.getElementById('appreciation-gift-desc').textContent = gift.giftDescription;
    document.getElementById('appreciation-coop-banner').textContent =
      gift.finaleBanner || 'BOODY & KIDDO: CO-OP FOR LIFE';
    document.getElementById('appreciation-gift-overlay').classList.remove('hidden');
  }

  function stop() {
    running = false;
    stopContinueCountdown();
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    keysDown.clear();
    Object.keys(touchDirs).forEach((k) => { touchDirs[k] = false; });
    document.getElementById('dialogue-overlay').classList.add('hidden');
    document.getElementById('match-result-overlay').classList.add('hidden');
    document.getElementById('continue-overlay').classList.add('hidden');
    document.getElementById('appreciation-gift-overlay').classList.add('hidden');
  }

  // ---- INPUT READING & MOTION BUFFER ----
  function isDirHeld(dir) {
    if (dir === 'left') return keysDown.has('ArrowLeft') || keysDown.has('KeyA') || touchDirs.left;
    if (dir === 'right') return keysDown.has('ArrowRight') || keysDown.has('KeyD') || touchDirs.right;
    if (dir === 'up') return keysDown.has('ArrowUp') || keysDown.has('KeyW') || keysDown.has('Space') || touchDirs.up;
    if (dir === 'down') return keysDown.has('ArrowDown') || keysDown.has('KeyS') || touchDirs.down;
    return false;
  }

  function getFacingRelativeNumpad(fighter) {
    const left = isDirHeld('left');
    const right = isDirHeld('right');
    const down = isDirHeld('down');
    const up = isDirHeld('up');
    const fwd = fighter.facing === 1 ? right : left;
    const back = fighter.facing === 1 ? left : right;

    if (down && fwd) return '3';
    if (down && back) return '1';
    if (down) return '2';
    if (fwd) return '6';
    if (back) return '4';
    if (up) return '8';
    return '5';
  }

  function recordDirection() {
    if (!p1) return;
    const num = getFacingRelativeNumpad(p1);
    const last = dirHistory[dirHistory.length - 1];
    if (!last || last.dir !== num) {
      dirHistory.push({ dir: num, frame: tick });
      if (dirHistory.length > 14) dirHistory.shift();
    }
  }

  function hasQuarterCircleForward() {
    // Checks if Down ('2') followed by Down-Forward ('3') or Forward ('6') occurred within 20 frames
    const cutoff = tick - 22;
    const recent = dirHistory.filter((d) => d.frame >= cutoff);
    let sawDown = false;
    let sawForward = false;
    for (let i = 0; i < recent.length; i++) {
      const d = recent[i].dir;
      if (d === '2' || d === '3') sawDown = true;
      if (sawDown && (d === '3' || d === '6')) sawForward = true;
    }
    // Also accept holding Down + pressing Forward at same time or right before punch
    const currentlyFwd = (p1.facing === 1 ? isDirHeld('right') : isDirHeld('left'));
    return sawDown && (sawForward || currentlyFwd);
  }

  function triggerPlayerAttack(action) {
    if (!running || phase !== 'fight' || !p1) return;
    if (p1.hitstun > 0 || p1.state === 'ko') return;

    const curMove = MOVE_DATA[p1.state];
    const inCancelableRecovery = curMove && p1.stateFrame >= curMove.startup + curMove.active;
    const canAct =
      p1.state === 'idle' ||
      p1.state === 'walk' ||
      p1.state === 'crouch' ||
      p1.state === 'jump' ||
      p1.state === 'block' ||
      inCancelableRecovery;
    if (!canAct) return;

    // Super Combo shortcut ('SUPER' / Q)
    if (action === 'SUPER') {
      if (p1.loveMeter >= 100 && p1.y >= GROUND_Y - 2) {
        startMove(p1, 'super');
      } else {
        window.AudioSFX.cancel();
      }
      return;
    }

    // Explicit Special / Fireball (BOODY) or Cyan Kamehameha Beam (KIDDO)
    if (action === 'HADOUKEN') {
      startMove(p1, 'hadouken');
      return;
    }

    if (action === 'TAUNT') {
      if (p1.y >= GROUND_Y - 2) {
        startMove(p1, 'taunt');
      }
      return;
    }

    const isPunch = action === 'LP' || action === 'MP' || action === 'HP';
    const isKick = action === 'LK' || action === 'MK' || action === 'HK';

    // Quarter-circle forward + Punch -> Heart Hadouken!
    if (isPunch && p1.y >= GROUND_Y - 2 && hasQuarterCircleForward()) {
      startMove(p1, 'hadouken');
      return;
    }

    // Quarter-circle forward + Kick at 100% Love Meter -> Super Combo!
    if (isKick && p1.loveMeter >= 100 && p1.y >= GROUND_Y - 2 && hasQuarterCircleForward()) {
      startMove(p1, 'super');
      return;
    }

    // Crouching Kick -> Sweep
    if (isKick && isDirHeld('down') && p1.y >= GROUND_Y - 2) {
      startMove(p1, 'crouchKick');
      return;
    }

    startMove(p1, action);
  }

  function startMove(fighter, moveName) {
    fighter.state = moveName;
    fighter.stateFrame = 0;
    fighter.hitConnected = false;

    if (fighter === p1) {
      lastLocalActionAt = Date.now();
      lastLocalActionName = moveName;
      publishFightLiveState(true);
    }

    if (moveName === 'hadouken') {
      window.AudioSFX.hadouken();
      floatingTexts.push({
        x: fighter.x,
        y: fighter.y - 105,
        text: window.STORY_CONFIG.CHARACTERS[fighter.id].hadoukenName,
        color: fighter.combat.projectileColor,
        age: 0,
        maxAge: 34
      });
    } else if (moveName === 'super') {
      fighter.loveMeter = 0;
      fighter.superAura = 38;
      hitstop = 10;
      shakeFrames = 14;
      window.AudioSFX.superActivate();
      floatingTexts.push({
        x: CANVAS_W / 2,
        y: 120,
        text: window.STORY_CONFIG.CHARACTERS[fighter.id].superName + '!!',
        color: '#ffe600',
        age: 0,
        maxAge: 52,
        big: true
      });
    } else if (moveName === 'taunt') {
      fighter.loveMeter = Math.min(100, fighter.loveMeter + 6);
      window.AudioSFX.cursor();
      const pool = (stageData.isBoss && fighter.isAI && stageData.bossQuote)
        ? [stageData.bossQuote]
        : (window.STORY_CONFIG.CHARACTERS[fighter.id].taunts || ['"Don\'t question the lore!"']);
      const line = pool[Math.floor(Math.random() * pool.length)];
      tauntBubbles.push({
        fighter,
        text: line,
        color: fighter.id === 'him' ? '#38E8FF' : '#FF4D79',
        age: 0,
        maxAge: 95
      });
    } else {
      window.AudioSFX.whiff();
    }
  }

  // ---- AI OPPONENT LOGIC ----
  function updateAI(ai, target) {
    if (ai.hitstun > 0 || ai.state === 'ko') return;
    const isAttacking = Boolean(MOVE_DATA[ai.state]);
    if (isAttacking) return;

    ai.aiCooldown -= 1;
    const dist = Math.abs(ai.x - target.x);
    const aggr = stageData.aiAggression || 0.45;

    // Face target when grounded
    if (ai.y >= GROUND_Y - 2) {
      ai.facing = target.x >= ai.x ? 1 : -1;
    }

    // Occasional block when player attacks nearby
    if (MOVE_DATA[target.state] && dist < 96 && Math.random() < aggr * 0.45 && ai.y >= GROUND_Y - 2) {
      ai.state = 'block';
      ai.vx = 0;
      return;
    }

    if (ai.aiCooldown > 0) {
      // Spacing movement
      if (dist > 110) {
        ai.vx = ai.facing * ai.combat.walkSpeed * 0.78;
        if (ai.y >= GROUND_Y - 2) ai.state = 'walk';
      } else if (dist < 44) {
        ai.vx = -ai.facing * ai.combat.walkSpeed * 0.6;
        if (ai.y >= GROUND_Y - 2) ai.state = 'walk';
      } else {
        ai.vx = 0;
        if (ai.y >= GROUND_Y - 2) ai.state = 'idle';
      }
      return;
    }

    // Choose an AI action
    ai.aiCooldown = Math.max(14, Math.round(42 - aggr * 26 + Math.random() * 20));
    ai.vx = 0;

    if (ai.loveMeter >= 100 && dist > 90 && Math.random() < 0.75) {
      startMove(ai, 'super');
      return;
    }

    if (dist > 140) {
      if (Math.random() < aggr * 0.65) {
        startMove(ai, 'hadouken');
      } else if (stageData.isBoss && Math.random() < 0.22) {
        startMove(ai, 'taunt');
      } else if (Math.random() < 0.28 && ai.y >= GROUND_Y - 2) {
        ai.vy = ai.combat.jumpForce;
        ai.vx = ai.facing * ai.combat.walkSpeed * 1.1;
        ai.state = 'jump';
      }
    } else if (dist <= 82) {
      const pool = ['LP', 'MP', 'LK', 'MK', 'HP', 'HK', 'crouchKick'];
      const pick = pool[Math.floor(Math.random() * pool.length)];
      startMove(ai, pick);
    }
  }

  // ---- PHYSICS & COMBAT STEP ----
  function updateFighter(f, opp, isPlayer) {
    if (f.superAura > 0) f.superAura -= 1;
    if (f.comboTimer > 0) {
      f.comboTimer -= 1;
      if (f.comboTimer === 0) f.comboCount = 0;
    }

    // Smooth red trailing HP bar
    if (f.trailHp > f.hp) {
      f.trailHp = Math.max(f.hp, f.trailHp - 0.55);
    }

    // Hitstun
    if (f.hitstun > 0) {
      f.hitstun -= 1;
      f.x += f.vx;
      f.vx *= 0.82;
      if (f.y < GROUND_Y) {
        f.vy += GRAVITY;
        f.y += f.vy;
        if (f.y >= GROUND_Y) {
          f.y = GROUND_Y;
          f.vy = 0;
        }
      }
      if (f.hitstun === 0 && f.hp > 0) {
        f.state = 'idle';
      }
      clampFighterX(f);
      return;
    }

    // Attack state progression
    const move = MOVE_DATA[f.state];
    if (move) {
      f.stateFrame += 1;
      if (f.y < GROUND_Y) {
        f.vy += GRAVITY;
        f.y += f.vy;
        f.x += f.vx;
        if (f.y >= GROUND_Y) {
          f.y = GROUND_Y;
          f.vy = 0;
          f.vx = 0;
        }
      } else {
        f.vx = 0;
      }

      // Spawn Fireball (HIM) or Cyan Kamehameha Beam (HER) on active frame
      if ((f.state === 'hadouken' || f.state === 'super') && f.stateFrame === move.startup) {
        const isSup = f.state === 'super';
        if (f.id === 'her' && !isSup) {
          beams.push({
            owner: f,
            x: f.x + f.facing * 26,
            y: f.y - 52,
            dir: f.facing,
            age: 0,
            maxAge: 22,
            hitConnected: false,
            dmg: move.dmg + 3,
            knock: move.knock + 4
          });
          shakeFrames = 12;
          window.AudioSFX.superActivate();
        } else {
          projectiles.push({
            owner: f,
            x: f.x + f.facing * 42,
            y: f.y - 52,
            dir: f.facing,
            speed: isSup ? f.combat.projectileSpeed * 1.35 : f.combat.projectileSpeed,
            dmg: move.dmg,
            knock: move.knock,
            color: f.combat.projectileColor,
            core: f.combat.projectileCore,
            isSuper: isSup
          });
        }
      }

      // Melee hitbox check during active frames
      if (
        move.range > 0 &&
        !f.hitConnected &&
        f.stateFrame >= move.startup &&
        f.stateFrame < move.startup + move.active
      ) {
        const reachX = f.x + f.facing * move.range;
        const dx = Math.abs(reachX - opp.x);
        const dy = Math.abs((f.y - 44) - (opp.y - 44));
        const bodyOverlap = Math.abs(f.x - opp.x) <= move.range + 18;
        if ((dx < 44 || bodyOverlap) && dy < 66 && opp.state !== 'ko') {
          f.hitConnected = true;
          applyHit(f, opp, move.dmg, move.knock, move.hitstop, move.meter, false);
        }
      }

      if (f.stateFrame >= move.startup + move.active + move.recovery) {
        f.state = f.y < GROUND_Y ? 'jump' : 'idle';
        f.stateFrame = 0;
      }
      clampFighterX(f);
      return;
    }

    // Standard movement
    if (isPlayer) {
      if (f.jumpBuffer > 0) f.jumpBuffer -= 1;
      if (f.y >= GROUND_Y - 2) {
        f.facing = opp.x >= f.x ? 1 : -1;
        const left = isDirHeld('left');
        const right = isDirHeld('right');
        const down = isDirHeld('down');
        const up = isDirHeld('up') || f.jumpBuffer > 0;
        const holdingBack = (f.facing === 1 && left) || (f.facing === -1 && right);

        if (up) {
          f.jumpBuffer = 0;
          f.vy = f.combat.jumpForce;
          f.vx = left ? -f.combat.walkSpeed * 1.05 : right ? f.combat.walkSpeed * 1.05 : 0;
          f.state = 'jump';
        } else if (down) {
          f.vx = 0;
          f.state = 'crouch';
        } else if (holdingBack && MOVE_DATA[opp.state] && Math.abs(f.x - opp.x) < 130) {
          f.vx = -f.facing * f.combat.walkSpeed * 0.65;
          f.state = 'block';
        } else if (left && !right) {
          f.vx = -f.combat.walkSpeed;
          f.state = 'walk';
        } else if (right && !left) {
          f.vx = f.combat.walkSpeed;
          f.state = 'walk';
        } else {
          f.vx = 0;
          f.state = 'idle';
        }
      }
    }

    // Apply velocity & gravity
    f.x += f.vx;
    if (f.y < GROUND_Y || f.vy < 0) {
      f.vy += GRAVITY;
      f.y += f.vy;
      if (f.y >= GROUND_Y) {
        f.y = GROUND_Y;
        f.vy = 0;
        f.vx = 0;
        if (f.state === 'jump') f.state = 'idle';
      }
    }

    clampFighterX(f);
  }

  function clampFighterX(f) {
    f.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT, f.x));
  }

  function pushApartFighters() {
    if (p1.state === 'ko' || p2.state === 'ko') return;
    const minDist = 36;
    const dx = p2.x - p1.x;
    if (Math.abs(dx) < minDist && Math.abs(p1.y - p2.y) < 60) {
      const push = (minDist - Math.abs(dx)) * 0.5;
      if (dx >= 0) {
        p1.x -= push;
        p2.x += push;
      } else {
        p1.x += push;
        p2.x -= push;
      }
      clampFighterX(p1);
      clampFighterX(p2);
    }
  }

  function isDefenderBlocking(defender, attacker) {
    if (defender.y < GROUND_Y - 4 || defender.hitstun > 0) return false;
    if (defender.state === 'block') return true;
    if (!defender.isAI) {
      const left = isDirHeld('left');
      const right = isDirHeld('right');
      return (defender.facing === 1 && left) || (defender.facing === -1 && right);
    }
    return false;
  }

  function applyHit(attacker, defender, baseDmg, knock, freezeFrames, meterGain, isProjectile, isSuperProj = false) {
    const blocked = isDefenderBlocking(defender, attacker);
    const scaledDmg = Math.round(baseDmg * attacker.combat.damageScale);
    const finalDmg = blocked ? (isProjectile ? Math.max(2, Math.round(scaledDmg * 0.2)) : 1) : scaledDmg;

    defender.hp = Math.max(0, defender.hp - finalDmg);
    defender.vx = attacker.facing * (blocked ? knock * 0.55 : knock);
    hitstop = blocked ? 2 : freezeFrames;

    if (blocked) {
      defender.state = 'block';
      defender.hitstun = 8;
      attacker.loveMeter = Math.min(100, attacker.loveMeter + 4);
      defender.loveMeter = Math.min(100, defender.loveMeter + 7);
      window.AudioSFX.block();
      sparks.push({
        x: (attacker.x + defender.x) / 2,
        y: defender.y - 54,
        size: 16,
        type: 'block',
        age: 0,
        maxAge: 10
      });
    } else {
      defender.state = 'hit';
      defender.hitstun = isSuperProj ? 22 : 14;
      attacker.comboCount += 1;
      attacker.comboTimer = 85;
      attacker.loveMeter = Math.min(100, attacker.loveMeter + meterGain);
      defender.loveMeter = Math.min(100, defender.loveMeter + 9);

      if (baseDmg >= 16 || isSuperProj) {
        shakeFrames = isSuperProj ? 14 : 7;
        window.AudioSFX.hitHeavy();
      } else if (baseDmg >= 10) {
        window.AudioSFX.hitMedium();
      } else {
        window.AudioSFX.hitLight();
      }

      sparks.push({
        x: defender.x - defender.facing * 8,
        y: defender.y - 52,
        size: isSuperProj ? 30 : baseDmg >= 15 ? 24 : 16,
        type: isSuperProj ? 'super' : 'hit',
        age: 0,
        maxAge: 12
      });

      // Stage 2: Drop collectible pixel keepsake on 2+ hit combos!
      if (stageData.dropKeepsakes && !attacker.isAI && attacker.comboCount >= 2 && keepsakes.length < 4) {
        const pool = stageData.keepsakesPool || ['BOBA CUP', 'POLAROID', 'TICKET'];
        const label = pool[Math.floor(Math.random() * pool.length)];
        keepsakes.push({
          x: Math.max(64, Math.min(CANVAS_W - 64, defender.x + (Math.random() - 0.5) * 40)),
          y: GROUND_Y,
          label,
          age: 0
        });
      }
    }

    if (defender.hp <= 0) {
      triggerKO(attacker, defender);
    }
  }

  function updateProjectiles() {
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      pr.x += pr.dir * pr.speed;

      // Projectile clash!
      let clashed = false;
      for (let j = i - 1; j >= 0; j--) {
        const other = projectiles[j];
        if (other.owner !== pr.owner && Math.abs(other.x - pr.x) < 28) {
          sparks.push({ x: pr.x, y: pr.y, size: 22, type: 'block', age: 0, maxAge: 12 });
          window.AudioSFX.block();
          if (!pr.isSuper) projectiles.splice(i, 1);
          if (!other.isSuper) projectiles.splice(j, 1);
          clashed = true;
          break;
        }
      }
      if (clashed) continue;

      const target = pr.owner === p1 ? p2 : p1;
      if (
        target.state !== 'ko' &&
        Math.abs(pr.x - target.x) < (pr.isSuper ? 36 : 26) &&
        pr.y >= target.y - 88 &&
        pr.y <= target.y - 10
      ) {
        applyHit(pr.owner, target, pr.dmg, pr.knock, pr.isSuper ? 8 : 4, 10, true, pr.isSuper);
        projectiles.splice(i, 1);
        continue;
      }

      if (pr.x < -40 || pr.x > CANVAS_W + 40) {
        projectiles.splice(i, 1);
      }
    }

    // Active Kamehameha energy beams
    for (let i = beams.length - 1; i >= 0; i--) {
      const b = beams[i];
      b.age += 1;
      const target = b.owner === p1 ? p2 : p1;
      const inBeamPath = b.dir > 0 ? target.x >= b.x - 10 : target.x <= b.x + 10;
      if (
        !b.hitConnected &&
        target.state !== 'ko' &&
        inBeamPath &&
        Math.abs((target.y - 46) - b.y) < 54
      ) {
        b.hitConnected = true;
        applyHit(b.owner, target, b.dmg, b.knock, 6, 12, true, true);
      }
      if (b.age >= b.maxAge) {
        beams.splice(i, 1);
      }
    }
  }

  function triggerKO(winner, loser, timeUp = false) {
    phase = 'ko';
    phaseFrames = 118;
    const isFinalWin = stageData.isFinale && winner === p1 && (winner.roundsWon + 1 >= (stageData.roundsToWin || 2));

    if (!timeUp) {
      loser.state = 'ko';
      loser.hp = 0;
      shakeFrames = 18;
      window.AudioSFX.ko();
      bannerText = isFinalWin ? 'SKIES CLEARED ♥' : 'K.O.!';
    } else {
      bannerText = 'TIME OVER!';
      window.AudioSFX.ko();
    }

    winner.roundsWon += 1;
    winner.state = 'victory';

    if (isFinalWin) {
      skyClearing = true;
      const herFighter = p1.id === 'her' ? p1 : p2;
      const himFighter = p1.id === 'him' ? p1 : p2;
      herFighter.state = 'offer_gift';
      himFighter.state = 'victory';
      bannerSub = 'ALWAYS IN YOUR CORNER: FLOWERS & ICED COFFEE!';
    } else {
      bannerSub = `${winner.name} WINS ROUND ${roundNum}!`;
    }
  }

  // ---- MAIN GAME LOOP ----
  function loop() {
    if (!running) return;
    tick += 1;

    if (hitstop > 0) {
      hitstop -= 1;
    } else {
      stepSimulation();
    }

    renderFrame();
    rafId = requestAnimationFrame(loop);
  }

  function stepSimulation() {
    if (shakeFrames > 0) shakeFrames -= 1;

    // Smoothly clear rainy rooftop sky into starry night on Stage 4 finale K.O.
    if (skyClearing && skyClearProgress < 1) {
      skyClearProgress = Math.min(1, skyClearProgress + 0.015);
    }

    // Update sparks, taunt bubbles & floating texts
    for (let i = sparks.length - 1; i >= 0; i--) {
      sparks[i].age += 1;
      if (sparks[i].age >= sparks[i].maxAge) sparks.splice(i, 1);
    }
    for (let i = tauntBubbles.length - 1; i >= 0; i--) {
      tauntBubbles[i].age += 1;
      if (tauntBubbles[i].age >= tauntBubbles[i].maxAge) tauntBubbles.splice(i, 1);
    }
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      floatingTexts[i].age += 1;
      floatingTexts[i].y -= 0.45;
      if (floatingTexts[i].age >= floatingTexts[i].maxAge) floatingTexts.splice(i, 1);
    }

    // Collectible keepsakes pickup check (Stage 2)
    for (let i = keepsakes.length - 1; i >= 0; i--) {
      const ks = keepsakes[i];
      ks.age += 1;
      if (p1 && Math.abs(p1.x - ks.x) < 34 && Math.abs(p1.y - ks.y) < 36) {
        collectedKeepsakes += 1;
        window.AudioSFX.slotWin();
        window.FirebaseSync.addCoopXp(15);
        floatingTexts.push({
          x: ks.x,
          y: ks.y - 36,
          text: `+15 XP · ${ks.label}`,
          color: '#FFD13B',
          age: 0,
          maxAge: 44
        });
        keepsakes.splice(i, 1);
      } else if (ks.age > 420) {
        keepsakes.splice(i, 1);
      }
    }

    if (phase === 'intro') {
      phaseFrames -= 1;
      if (phaseFrames === 28) {
        bannerText = 'FIGHT!';
        bannerSub = '';
      }
      if (phaseFrames <= 0) {
        phase = 'fight';
        bannerText = '';
      }
      return;
    }

    if (phase === 'fight') {
      recordDirection();

      // Match timer
      timerFrames += 1;
      if (timerFrames >= 60) {
        timerFrames = 0;
        timerSeconds = Math.max(0, timerSeconds - 1);
        if (timerSeconds === 0) {
          const winner = p1.hp >= p2.hp ? p1 : p2;
          const loser = winner === p1 ? p2 : p1;
          triggerKO(winner, loser, true);
          return;
        }
      }

      ensureFightLiveSub();
      publishFightLiveState(false);

      const remote = liveStateMap[opponentId];
      const partnerInFight =
        remote &&
        window.FirebaseSync &&
        window.FirebaseSync.isFresh(remote, 10000) &&
        remote.mode === 'fight' &&
        remote.stageIdx === stageIndex;

      if (partnerInFight) {
        if (!isLive2PVS) {
          isLive2PVS = true;
          const lbl = document.getElementById('fight-stage-label');
          if (lbl && stageData) {
            lbl.textContent = `★ 2P LIVE VS ★ STAGE ${stageData.number}: ${stageData.title}`;
          }
        }
        p2.isAI = false;
        const targetX = Math.max(50, Math.min(CANVAS_W - 50, CANVAS_W - (remote.x || 170)));
        const targetY = Math.max(80, Math.min(GROUND_Y, remote.y || GROUND_Y));
        p2.x += (targetX - p2.x) * 0.35;
        p2.y += (targetY - p2.y) * 0.35;
        p2.facing = -(remote.facing || 1);

        if (remote.actionAt && remote.actionAt > lastRemoteActionAt && remote.actionName) {
          lastRemoteActionAt = remote.actionAt;
          if (p2.hitstun <= 0 && p2.state !== 'ko') {
            startMove(p2, remote.actionName);
          }
        } else if (
          p2.hitstun <= 0 &&
          p2.state !== 'ko' &&
          !MOVE_DATA[p2.state] &&
          ['idle', 'walk', 'crouch', 'jump', 'block'].includes(remote.state)
        ) {
          p2.state = remote.state;
        }
      } else {
        if (isLive2PVS) {
          isLive2PVS = false;
          const lbl = document.getElementById('fight-stage-label');
          if (lbl && stageData) {
            lbl.textContent = `STAGE ${stageData.number}: ${stageData.title} · ${stageData.location}`;
          }
        }
        p2.isAI = true;
        updateAI(p2, p1);
      }

      updateFighter(p1, p2, true);
      updateFighter(p2, p1, false);
      pushApartFighters();
      updateProjectiles();
    } else if (phase === 'ko') {
      if (p1.trailHp > p1.hp) p1.trailHp = Math.max(p1.hp, p1.trailHp - 1);
      if (p2.trailHp > p2.hp) p2.trailHp = Math.max(p2.hp, p2.trailHp - 1);
      phaseFrames -= 1;

      if (phaseFrames <= 0) {
        const needed = stageData.roundsToWin || 2;
        if (p1.roundsWon >= needed || p2.roundsWon >= needed) {
          // Mandatory Victory Condition: losing character receives a mandatory virtual kiss cutscene!
          const winner = p1.roundsWon >= needed ? p1 : p2;
          const loser = winner === p1 ? p2 : p1;
          phase = 'virtualKiss';
          phaseFrames = 135;
          winner.x = 282;
          winner.y = GROUND_Y;
          winner.facing = 1;
          winner.state = 'kiss_giver';
          loser.x = 358;
          loser.y = GROUND_Y;
          loser.facing = -1;
          loser.state = 'kiss_receiver';
          bannerText = '♥ MANDATORY VIRTUAL KISS ♥';
          bannerSub = `${winner.name} SENDS ${loser.name} A VIRTUAL KISS!`;
          window.AudioSFX.messageSent();
        } else {
          roundNum += 1;
          resetRoundObjects();
          beginRoundIntro();
        }
      }
    } else if (phase === 'virtualKiss') {
      phaseFrames -= 1;
      if (phaseFrames % 18 === 0) {
        window.AudioSFX.messageSent();
        floatingTexts.push({
          x: 320 + (Math.random() - 0.5) * 32,
          y: GROUND_Y - 82,
          text: '♥ KISS ♥',
          color: '#FF4D79',
          age: 0,
          maxAge: 34
        });
      }
      if (phaseFrames <= 0) {
        bannerText = '';
        bannerSub = '';
        const needed = stageData.roundsToWin || 2;
        const playerWon = p1.roundsWon >= needed;
        if (playerWon) {
          if (stageData.isFinale) {
            const herFighter = p1.id === 'her' ? p1 : p2;
            const himFighter = p1.id === 'him' ? p1 : p2;
            herFighter.state = 'offer_gift';
            himFighter.state = 'victory';
          }
          window.AudioSFX.victory();
          window.FirebaseSync.unlockMemoryCard(stageData.memoryCard.id);
          dialogueMode = 'post';
          dialogueQueue = stageData.postDialogue[playerId] || [];
          dialogueIdx = 0;
          if (dialogueQueue.length > 0) {
            phase = 'postDialogue';
            showCurrentDialogue();
          } else if (stageData.isFinale) {
            startContinueCountdown();
          } else {
            phase = 'ended';
            showMatchResultOverlay(true);
          }
        } else {
          phase = 'ended';
          showMatchResultOverlay(false);
        }
      }
    }

    // Sync touch SUPER button glow
    const superBtn = document.getElementById('touch-super');
    if (superBtn && p1) {
      superBtn.classList.toggle('super-ready', p1.loveMeter >= 100);
    }
  }

  function showMatchResultOverlay(playerWon) {
    const overlay = document.getElementById('match-result-overlay');
    const badge = document.getElementById('result-badge');
    const title = document.getElementById('result-title');
    const memBox = document.getElementById('result-memory-preview');
    const nextBtn = document.getElementById('btn-next-stage');

    if (playerWon) {
      const mem = stageData.memoryCard;
      badge.textContent = stageData.isFinale ? 'CO-OP FOR LIFE ♥' : mem.stageLabel;
      title.textContent = `MEMORY UNLOCKED: ${mem.title}`;
      memBox.innerHTML = `
        <div style="color:#00e5ff;font-family:'Press Start 2P',monospace;font-size:8px;margin-bottom:4px;">${mem.dateTag}</div>
        <div>${mem.description}</div>
        <div style="color:#ff4d8d;margin-top:6px;">${mem.quote}</div>
      `;
      const hasNext = stageIndex < window.STORY_CONFIG.STORY_STAGES.length - 1;
      nextBtn.classList.toggle('hidden', !hasNext);
    } else {
      badge.textContent = 'DEFEAT...';
      title.textContent = 'CONTINUE? GIVE IT ANOTHER SHOT!';
      memBox.innerHTML = `<div>Tip: Block with <strong>BACK</strong> and unleash <strong>↓ ↘ → + PUNCH</strong> for a Heart Hadouken!</div>`;
      nextBtn.classList.add('hidden');
    }

    overlay.classList.remove('hidden');
    if (onMatchCompleteCallback) onMatchCompleteCallback(playerWon);
  }

  // ---- RENDERING ----
  function renderFrame() {
    ctx.save();
    if (shakeFrames > 0) {
      const sx = Math.round((Math.random() - 0.5) * 8);
      const sy = Math.round((Math.random() - 0.5) * 6);
      ctx.translate(sx, sy);
    }

    const camOffset = ((p1.x + p2.x) * 0.5 - CANVAS_W * 0.5) * 0.45;
    window.StageRenderer.drawStage(ctx, stageData.theme, camOffset, tick, CANVAS_W, CANVAS_H, { skyClearProgress });

    // Draw collectible keepsakes on ground (Stage 2)
    keepsakes.forEach((ks) => window.PixelSprites.drawKeepsake(ctx, ks, tick));

    // Draw fighters (attacker on top)
    if (MOVE_DATA[p1.state]) {
      window.PixelSprites.drawFighterSprite(ctx, p2, tick);
      window.PixelSprites.drawFighterSprite(ctx, p1, tick);
    } else {
      window.PixelSprites.drawFighterSprite(ctx, p1, tick);
      window.PixelSprites.drawFighterSprite(ctx, p2, tick);
    }

    // Draw projectiles, Kamehameha beams & sparks
    projectiles.forEach((pr) => window.PixelSprites.drawProjectile(ctx, pr, tick));
    beams.forEach((b) => {
      const reach = b.dir > 0 ? CANVAS_W - b.x + 20 : b.x + 20;
      window.PixelSprites.drawKamehamehaBeam(ctx, b.x, b.y, b.dir, reach, tick);
    });
    sparks.forEach((sp) => window.PixelSprites.drawSpark(ctx, sp));

    // Draw taunt speech bubbles
    tauntBubbles.forEach((tb) => {
      window.PixelSprites.drawSpeechBubble(ctx, tb.fighter.x, tb.fighter.y - 108, tb.text, tb.color);
    });

    // Floating move callouts
    floatingTexts.forEach((ft) => {
      ctx.save();
      ctx.font = ft.big ? '12px "Press Start 2P", monospace' : '9px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000';
      ctx.fillText(ft.text, Math.round(ft.x) + 2, Math.round(ft.y) + 2);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
      ctx.restore();
    });

    ctx.restore();

    drawHUD();
  }

  function drawHUD() {
    // Classic SF2 Yellow & Red Health Bars + 99s Timer
    const barW = 236;
    const barH = 16;
    const leftX = 32;
    const rightX = CANVAS_W - 32 - barW;
    const barY = 20;

    // Timer Box
    ctx.fillStyle = '#12101E';
    ctx.fillRect(CANVAS_W / 2 - 24, 14, 48, 28);
    ctx.strokeStyle = '#FFD13B';
    ctx.lineWidth = 2;
    ctx.strokeRect(CANVAS_W / 2 - 24, 14, 48, 28);
    ctx.fillStyle = timerSeconds <= 15 ? '#E62E45' : '#FFD13B';
    ctx.font = '14px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(timerSeconds).padStart(2, '0'), CANVAS_W / 2, 35);

    // P1 Bar & P2 Bar
    drawHealthBar(leftX, barY, barW, barH, p1.hp, p1.trailHp, true);
    drawHealthBar(rightX, barY, barW, barH, p2.hp, p2.trailHp, false);

    // Fighter Names & Round Win Stars
    ctx.font = '9px "Press Start 2P", monospace';
    ctx.fillStyle = '#FFF6E5';
    ctx.textAlign = 'left';
    ctx.fillText(`P1 ${p1.name}`, leftX, 50);
    ctx.textAlign = 'right';
    const rightLabel = stageData.isBoss ? `BOSS · ${p2.name}` : `${p2.name} CPU`;
    ctx.fillText(rightLabel, rightX + barW, 50);

    // Stage 2 Keepsake Counter
    if (stageData.dropKeepsakes) {
      ctx.font = '7px "Press Start 2P", monospace';
      ctx.fillStyle = '#FFD13B';
      ctx.textAlign = 'center';
      ctx.fillText(`KEEPSAKES: ${collectedKeepsakes}`, CANVAS_W / 2, 54);
    }

    // Round Win Stars
    for (let i = 0; i < (stageData.roundsToWin || 2); i++) {
      drawWinBadge(leftX + 95 + i * 16, 42, i < p1.roundsWon, '#38E8FF');
      drawWinBadge(rightX + barW - 108 - i * 16, 42, i < p2.roundsWon, '#FF4D79');
    }

    // Combo Counter!
    if (p1.comboCount >= 2) {
      ctx.save();
      ctx.font = '12px "Press Start 2P", monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#000';
      ctx.fillText(`${p1.comboCount} HIT COMBO!`, 26, 86);
      ctx.fillStyle = '#ffe600';
      ctx.fillText(`${p1.comboCount} HIT COMBO!`, 24, 84);
      ctx.restore();
    }
    if (p2.comboCount >= 2) {
      ctx.save();
      ctx.font = '12px "Press Start 2P", monospace';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#000';
      ctx.fillText(`${p2.comboCount} HIT COMBO!`, CANVAS_W - 22, 86);
      ctx.fillStyle = '#ff4d8d';
      ctx.fillText(`${p2.comboCount} HIT COMBO!`, CANVAS_W - 24, 84);
      ctx.restore();
    }

    // Bottom LOVE METER Gauges
    drawLoveMeter(28, CANVAS_H - 22, 180, p1.loveMeter, true, 'LOVE METER');
    drawLoveMeter(CANVAS_W - 208, CANVAS_H - 22, 180, p2.loveMeter, false, 'CPU LOVE');

    // Center Round / KO Banner
    if (bannerText) {
      ctx.save();
      ctx.fillStyle = 'rgba(7, 9, 24, 0.72)';
      ctx.fillRect(0, 126, CANVAS_W, 74);
      ctx.font = '26px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000';
      ctx.fillText(bannerText, CANVAS_W / 2 + 3, 166 + 3);
      ctx.fillStyle = '#ffe600';
      ctx.fillText(bannerText, CANVAS_W / 2, 166);
      if (bannerSub) {
        ctx.font = '10px "Press Start 2P", monospace';
        ctx.fillStyle = '#00e5ff';
        ctx.fillText(bannerSub, CANVAS_W / 2, 188);
      }
      ctx.restore();
    }
  }

  function drawHealthBar(x, y, w, h, hp, trailHp, alignRightToCenter) {
    ctx.fillStyle = '#12101E';
    ctx.fillRect(x, y, w, h);

    const trailW = Math.round((trailHp / 100) * w);
    const hpW = Math.round((hp / 100) * w);

    // Red trailing damage bar (#E62E45)
    ctx.fillStyle = '#E62E45';
    if (alignRightToCenter) {
      ctx.fillRect(x + (w - trailW), y, trailW, h);
    } else {
      ctx.fillRect(x, y, trailW, h);
    }

    // Yellow active health bar (#FFD13B)
    ctx.fillStyle = hp <= 25 && Math.floor(tick / 6) % 2 === 0 ? '#FF4D79' : '#FFD13B';
    if (alignRightToCenter) {
      ctx.fillRect(x + (w - hpW), y, hpW, h);
    } else {
      ctx.fillRect(x, y, hpW, h);
    }

    ctx.strokeStyle = '#FFF6E5';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
  }

  function drawWinBadge(x, y, won, color) {
    ctx.fillStyle = won ? color : '#12101E';
    ctx.fillRect(x, y, 10, 10);
    ctx.strokeStyle = '#FFF6E5';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, 10, 10);
  }

  function drawLoveMeter(x, y, w, val, isPlayer, label) {
    ctx.fillStyle = '#12101E';
    ctx.fillRect(x, y, w, 12);

    const fillW = Math.round((Math.min(100, val) / 100) * w);
    const isMax = val >= 100;
    // Cyan LOVE METER (#38E8FF) flashes gold/pink at 100%!
    ctx.fillStyle = isMax
      ? (Math.floor(tick / 5) % 2 === 0 ? '#38E8FF' : '#FFD13B')
      : '#38E8FF';
    ctx.fillRect(x, y, fillW, 12);

    ctx.strokeStyle = isMax ? '#FFD13B' : '#38E8FF';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, 12);

    ctx.font = '7px "Press Start 2P", monospace';
    ctx.fillStyle = '#FFF6E5';
    ctx.textAlign = isPlayer ? 'left' : 'right';
    const text = isMax && isPlayer ? 'LOVE MAX! [Q / SUPER]' : `${label} ${Math.floor(val)}%`;
    ctx.fillText(text, isPlayer ? x : x + w, y - 4);
  }

  // ---- GLOBAL KEYBOARD, MOUSE & TOUCH BINDINGS ----
  function bindInputs() {
    window.addEventListener('keydown', (ev) => {
      if (!running) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(ev.code)) {
        ev.preventDefault();
        ev.stopPropagation();
        if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
          document.activeElement.blur();
        }
      }

      if (phase === 'preDialogue' || phase === 'postDialogue') {
        if (!ev.repeat && (ev.code === 'Enter' || ev.code === 'Space' || ev.code === 'KeyE')) {
          advanceDialogue();
        }
        return;
      }

      if (phase === 'continue') {
        if (!ev.repeat && (ev.code === 'Enter' || ev.code === 'Space')) {
          acceptContinueAndRevealGift();
        }
        return;
      }

      keysDown.add(ev.code);
      if (ev.repeat) return;

      if (ev.code === 'Space' && p1) {
        p1.jumpBuffer = 10;
        return;
      }

      if (ev.code === 'KeyQ') {
        triggerPlayerAttack('SUPER');
      } else if (ev.code === 'KeyT') {
        triggerPlayerAttack('TAUNT');
      }
    });

    window.addEventListener('keyup', (ev) => {
      if (ev.code === 'Space') {
        ev.preventDefault();
      }
      keysDown.delete(ev.code);
    });

    const fightCanvas = document.getElementById('fight-canvas');
    const fightArena = fightCanvas ? fightCanvas.closest('.arena-frame') : null;
    [fightCanvas, fightArena].filter(Boolean).forEach((targetEl) => {
      targetEl.addEventListener('contextmenu', (e) => {
        if (running) e.preventDefault();
      });
    });

    const handleArenaMouseDown = (e) => {
      if (!running) return;
      if (e.target && e.target.closest('button, a, input, select, .dialogue-box, .result-card')) return;
      if (phase === 'preDialogue' || phase === 'postDialogue') {
        advanceDialogue();
        return;
      }
      if (phase !== 'fight') return;
      if (fightCanvas) fightCanvas.focus();
      if (e.button === 2 || (e.button === 0 && e.ctrlKey)) {
        e.preventDefault();
        triggerPlayerAttack('HADOUKEN');
      } else if (e.button === 0) {
        e.preventDefault();
        triggerPlayerAttack('MP');
      }
    };

    if (fightArena) {
      fightArena.addEventListener('mousedown', handleArenaMouseDown);
    } else if (fightCanvas) {
      fightCanvas.addEventListener('mousedown', handleArenaMouseDown);
    }

    // Touch D-Pad (supports dragging thumb smoothly for quarter-circle!)
    const dpad = document.getElementById('touch-dpad');
    if (dpad) {
      const updateDpadFromPoint = (clientX, clientY) => {
        const rect = dpad.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = clientX - cx;
        const dy = clientY - cy;
        const dead = rect.width * 0.14;

        touchDirs.left = dx < -dead;
        touchDirs.right = dx > dead;
        touchDirs.up = dy < -dead;
        touchDirs.down = dy > dead;

        dpad.querySelectorAll('.dpad-btn').forEach((btn) => {
          const d = btn.dataset.dir;
          btn.classList.toggle('active', Boolean(touchDirs[d]));
        });
      };

      const clearDpad = () => {
        touchDirs.left = touchDirs.right = touchDirs.up = touchDirs.down = false;
        dpad.querySelectorAll('.dpad-btn').forEach((b) => b.classList.remove('active'));
      };

      dpad.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        dpad.setPointerCapture(e.pointerId);
        updateDpadFromPoint(e.clientX, e.clientY);
      });
      dpad.addEventListener('pointermove', (e) => {
        if (e.buttons === 0 && e.pointerType === 'mouse') return;
        updateDpadFromPoint(e.clientX, e.clientY);
      });
      dpad.addEventListener('pointerup', clearDpad);
      dpad.addEventListener('pointercancel', clearDpad);
    }

    // 6-button pad & quick special buttons
    document.querySelectorAll('.arc-btn').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        triggerPlayerAttack(btn.dataset.act);
      });
    });

    const hadouBtn = document.getElementById('touch-hadouken');
    if (hadouBtn) {
      hadouBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        triggerPlayerAttack('HADOUKEN');
      });
    }

    const superBtn = document.getElementById('touch-super');
    if (superBtn) {
      superBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        triggerPlayerAttack('SUPER');
      });
    }

    const tauntBtn = document.getElementById('touch-taunt');
    if (tauntBtn) {
      tauntBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        triggerPlayerAttack('TAUNT');
      });
    }

    const acceptContBtn = document.getElementById('btn-accept-continue');
    if (acceptContBtn) {
      acceptContBtn.addEventListener('click', acceptContinueAndRevealGift);
    }

    const giftDoneBtn = document.getElementById('btn-gift-close');
    if (giftDoneBtn) {
      giftDoneBtn.addEventListener('click', () => {
        document.getElementById('appreciation-gift-overlay').classList.add('hidden');
        showMatchResultOverlay(true);
      });
    }

    document.getElementById('btn-dialogue-next').addEventListener('click', advanceDialogue);
  }

  bindInputs();

  window.FighterEngine = {
    startMatch,
    stop,
    getStageIndex: () => stageIndex,
    getPlayerId: () => playerId
  };
})();
