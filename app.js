/* ==========================================================================
   APP.JS — Main Arcade Controller, Screen Router, Character Select & Modals
   ========================================================================== */

(function () {
  let currentScreen = 'prologue';
  let chosenFighter = localStorage.getItem('love_fighter_identity') || 'him';
  let chosenStageIdx = 0;
  let chosenActIdx = 0;
  let unlockedMemoryIds = [];
  let calendarEventsList = [];
  let dailyUpdatesList = [];
  let messagesList = [];
  let lovedNoticedList = [];
  let coopMeta = { streakCount: 1, secretUnlocked: false, bonusXp: 0 };
  let durationDisplayMode = localStorage.getItem('love_fighter_dur_mode') === 'ymd' ? 'ymd' : 'days';
  let previewAnimId = null;
  let previewTick = 0;
  let touchPadMode = 'auto'; // 'auto' | 'on' | 'off'
  let deferredInstallPrompt = null;

  // Secret 6-button cheat codes on homepage:
  // Sequence A: U, I, O, J, K, L
  // Sequence B: Up, Up, Down, Down, U, J
  const SECRET_CODES = [
    ['KeyU', 'KeyI', 'KeyO', 'KeyJ', 'KeyK', 'KeyL'],
    ['UP', 'UP', 'DOWN', 'DOWN', 'KeyU', 'KeyJ']
  ];
  let secretBuffer = [];

  const SCREENS = ['prologue', 'menu', 'story', 'select', 'vs', 'fight', 'date-game', 'memories', 'daily', 'inbox'];

  function showScreen(name) {
    if (currentScreen === 'fight' && name !== 'fight') {
      window.FighterEngine.stop();
    }
    if (currentScreen === 'story' && name !== 'story') {
      window.StoryEngine.stop();
    }
    if (currentScreen === 'select' && name !== 'select') {
      stopSelectPreviews();
    }
    if (currentScreen === 'date-game' && name !== 'date-game' && window.DateMiniGame) {
      window.DateMiniGame.stopLoop();
    }

    currentScreen = name;
    SCREENS.forEach((s) => {
      const el = document.getElementById(`screen-${s}`);
      if (el) {
        el.classList.remove('prologue-leaving');
        el.classList.toggle('active', s === name);
      }
    });

    const homeBtn = document.getElementById('btn-home');
    homeBtn.classList.toggle('hidden', name === 'menu' || name === 'prologue');

    const rereadBtn = document.getElementById('btn-reread-note');
    if (rereadBtn) rereadBtn.classList.toggle('hidden', name === 'prologue');

    if (name === 'story') {
      window.StoryEngine.startAct({ chosenPlayerId: chosenFighter, startActIdx: chosenActIdx });
    } else if (name === 'select') {
      startSelectPreviews();
      updateCharacterDossier();
    } else if (name === 'memories') {
      renderTrophyRoom();
    } else if (name === 'date-game' && window.DateMiniGame) {
      window.DateMiniGame.startLoop();
    }

    if (typeof broadcastPresence === 'function') {
      broadcastPresence();
    }
  }

  window.ArcadeRouter = { showScreen };

  // ---- CABINET HEADER CONTROLS ----
  function initHeaderToggles() {
    const crtOverlay = document.getElementById('crt-overlay');
    const crtBtn = document.getElementById('btn-crt-toggle');
    let crtOn = localStorage.getItem('love_fighter_crt') !== '0';

    const applyCRT = () => {
      crtOverlay.classList.toggle('crt-off', !crtOn);
      crtBtn.textContent = crtOn ? 'CRT: ON' : 'CRT: OFF';
      crtBtn.setAttribute('aria-pressed', String(crtOn));
    };
    applyCRT();

    crtBtn.addEventListener('click', () => {
      crtOn = !crtOn;
      localStorage.setItem('love_fighter_crt', crtOn ? '1' : '0');
      window.AudioSFX.cursor();
      applyCRT();
    });

    const sfxBtn = document.getElementById('btn-sfx-toggle');
    const applySFX = () => {
      const muted = window.AudioSFX.isMuted();
      sfxBtn.textContent = muted ? 'SFX: OFF' : 'SFX: ON';
      sfxBtn.setAttribute('aria-pressed', String(!muted));
    };
    applySFX();

    sfxBtn.addEventListener('click', () => {
      window.AudioSFX.toggleMute();
      applySFX();
      if (!window.AudioSFX.isMuted()) window.AudioSFX.confirm();
    });

    document.getElementById('btn-home').addEventListener('click', () => {
      window.AudioSFX.cancel();
      showScreen('menu');
    });

    document.getElementById('btn-reread-note').addEventListener('click', () => {
      window.AudioSFX.cursor();
      showScreen('prologue');
    });

    // Touch pad visibility toggle
    const padBtn = document.getElementById('btn-toggle-touchpad');
    const padEl = document.getElementById('touch-arcade-pad');
    padBtn.addEventListener('click', () => {
      window.AudioSFX.cursor();
      if (touchPadMode === 'auto') touchPadMode = 'on';
      else if (touchPadMode === 'on') touchPadMode = 'off';
      else touchPadMode = 'auto';

      padEl.classList.toggle('pad-visible', touchPadMode === 'on');
      padEl.classList.toggle('pad-forced-off', touchPadMode === 'off');
      padBtn.textContent = `PAD: ${touchPadMode.toUpperCase()}`;
    });

    // Firebase vs Local badge
    window.FirebaseSync.onModeChange((isLive) => {
      const badge = document.getElementById('sync-badge');
      if (isLive) {
        badge.textContent = '● FIRESTORE LIVE';
        badge.className = 'sync-badge sync-live';
      } else {
        badge.textContent = '● LOCAL MODE';
        badge.className = 'sync-badge sync-local';
      }
    });
  }

  // ---- MAIN MENU ----
  function initMainMenu() {
    document.querySelectorAll('.menu-sprite-icon').forEach((canvas) => {
      window.PixelSprites.drawMenuIcon(canvas, canvas.dataset.icon);
    });

    document.querySelectorAll('.mode-card').forEach((card) => {
      card.addEventListener('click', () => {
        window.AudioSFX.confirm();
        showScreen(card.dataset.nav);
      });
    });

    document.getElementById('btn-open-controls').addEventListener('click', () => {
      window.AudioSFX.confirm();
      openControlsModal();
    });

    document.getElementById('btn-move-list').addEventListener('click', () => {
      window.AudioSFX.confirm();
      openControlsModal();
    });

    document.getElementById('btn-close-modal').addEventListener('click', closeModal);
    document.getElementById('arcade-modal').addEventListener('click', (e) => {
      if (e.target.id === 'arcade-modal') closeModal();
    });

    // Keep Storyline Act POV synced if top header identity switches mid-act
    document.getElementById('btn-identity-him').addEventListener('click', () => {
      chosenFighter = 'him';
      if (currentScreen === 'story') {
        window.StoryEngine.startAct({ chosenPlayerId: 'him', startActIdx: chosenActIdx });
      }
    });
    document.getElementById('btn-identity-her').addEventListener('click', () => {
      chosenFighter = 'her';
      if (currentScreen === 'story') {
        window.StoryEngine.startAct({ chosenPlayerId: 'her', startActIdx: chosenActIdx });
      }
    });

    initSecretTitleCheat();
    initOpeningPrologue();
    initStorylineControls();
    initQuotableMarquee();
  }

  function initQuotableMarquee() {
    const quotes = window.STORY_CONFIG.DAILY_QUOTES || [];
    const track = document.getElementById('quotable-marquee-track');
    if (!track || !quotes.length) return;
    track.textContent = quotes.join('   ♥   ');
  }

  function initStorylineControls() {
    document.querySelectorAll('.act-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.AudioSFX.cursor();
        chosenActIdx = Number(btn.dataset.act) || 0;
        window.StoryEngine.startAct({ chosenPlayerId: chosenFighter, startActIdx: chosenActIdx });
      });
    });

    document.getElementById('btn-story-next-act').addEventListener('click', () => {
      window.AudioSFX.confirm();
      if (chosenActIdx < window.STORY_CONFIG.STORY_ACTS.length - 1) {
        chosenActIdx += 1;
        window.StoryEngine.startAct({ chosenPlayerId: chosenFighter, startActIdx: chosenActIdx });
      }
    });

    document.getElementById('btn-story-replay').addEventListener('click', () => {
      window.AudioSFX.confirm();
      window.StoryEngine.startAct({ chosenPlayerId: chosenFighter, startActIdx: chosenActIdx });
    });

    document.getElementById('btn-story-menu').addEventListener('click', () => {
      window.AudioSFX.cancel();
      showScreen('menu');
    });
  }

  // ---- OPENING APPRECIATION PROLOGUE ----
  function initOpeningPrologue() {
    const cfg = window.STORY_CONFIG.OPENING_PROLOGUE;
    if (cfg) {
      const sealEl = document.getElementById('prologue-seal');
      if (sealEl && cfg.seal) sealEl.textContent = cfg.seal;
      document.getElementById('prologue-title').textContent = cfg.title;
      document.getElementById('prologue-body').textContent = cfg.body;
      document.getElementById('btn-enter-world').textContent = cfg.buttonText;
    }

    const enterWorld = () => {
      if (currentScreen !== 'prologue') return;
      const sec = document.getElementById('screen-prologue');
      if (sec.classList.contains('prologue-leaving')) return;
      window.AudioSFX.confirm();
      sec.classList.add('prologue-leaving');
      setTimeout(() => {
        showScreen('menu');
      }, 420);
    };

    document.getElementById('btn-enter-world').addEventListener('click', enterWorld);
    window.addEventListener('keydown', (e) => {
      if (currentScreen !== 'prologue' || e.repeat) return;
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        enterWorld();
      }
    });
  }

  // ---- SECRET 6 BUTTON CHEAT CODES ON HOMEPAGE (U I O J K L or Up Up Down Down U J) ----
  function mapKeyToSecretToken(code) {
    if (code === 'ArrowUp' || code === 'KeyW' || code === 'UP') return 'UP';
    if (code === 'ArrowDown' || code === 'KeyS' || code === 'DOWN') return 'DOWN';
    if (['KeyU', 'KeyI', 'KeyO', 'KeyJ', 'KeyK', 'KeyL'].includes(code)) return code;
    return null;
  }

  function handleSecretKey(rawCode) {
    if (currentScreen !== 'menu') return;
    const token = mapKeyToSecretToken(rawCode);
    if (!token) {
      secretBuffer = [];
      return;
    }
    secretBuffer.push(token);
    if (secretBuffer.length > 6) {
      secretBuffer = secretBuffer.slice(-6);
    }
    if (window.AudioSFX) window.AudioSFX.cursor();

    const matched = SECRET_CODES.some(
      (code) =>
        secretBuffer.length === code.length &&
        code.every((k, idx) => secretBuffer[idx] === k)
    );
    if (matched) {
      secretBuffer = [];
      activateSecretOverdrive();
    }
  }

  function openSecretBonusModal() {
    const note = window.STORY_CONFIG.SECRET_CHEAT_LOVE_NOTE;
    const titleEl = document.getElementById('secret-modal-title');
    const bodyEl = document.getElementById('secret-modal-body');
    const modal = document.getElementById('secret-note-modal');
    if (titleEl) titleEl.textContent = note.title;
    if (bodyEl) bodyEl.textContent = note.message;
    if (modal) modal.classList.remove('hidden');
  }

  function closeSecretBonusModal() {
    window.AudioSFX.cancel();
    const modal = document.getElementById('secret-note-modal');
    if (modal) modal.classList.add('hidden');
  }

  function activateSecretOverdrive() {
    window.AudioSFX.secretUnlock();
    window.HomepageScene.triggerSecretCelebration();
    window.FirebaseSync.unlockSecretCheat();

    const note = window.STORY_CONFIG.SECRET_CHEAT_LOVE_NOTE;
    document.getElementById('secret-note-title').textContent = note.title;
    document.getElementById('secret-note-body').textContent = note.message;
    document.getElementById('arcade-logo').classList.add('overdrive');
    document.getElementById('secret-toast').classList.remove('hidden');
    openSecretBonusModal();
  }

  function initSecretTitleCheat() {
    window.addEventListener('keydown', (e) => {
      if (currentScreen !== 'menu' || e.repeat) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(e.code)) {
        e.preventDefault();
      }
      handleSecretKey(e.code);
    });

    const toggleBtn = document.getElementById('btn-secret-pad-toggle');
    const pad = document.getElementById('secret-touch-pad');
    if (toggleBtn && pad) {
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.AudioSFX.cursor();
        pad.classList.toggle('hidden');
      });
      pad.querySelectorAll('.secret-key-btn').forEach((btn) => {
        btn.addEventListener('click', () => handleSecretKey(btn.dataset.key));
      });
    }

    const closeBtn = document.getElementById('btn-close-secret-modal');
    const okBtn = document.getElementById('btn-secret-modal-ok');
    const againBtn = document.getElementById('btn-secret-celebrate-again');
    const modal = document.getElementById('secret-note-modal');
    if (closeBtn) closeBtn.addEventListener('click', closeSecretBonusModal);
    if (okBtn) okBtn.addEventListener('click', closeSecretBonusModal);
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target.id === 'secret-note-modal') closeSecretBonusModal();
      });
    }
    if (againBtn) {
      againBtn.addEventListener('click', () => {
        window.AudioSFX.secretUnlock();
        window.HomepageScene.triggerSecretCelebration();
      });
    }
  }

  // ---- CHARACTER SELECT & VS SCREEN ----
  function initCharacterSelect() {
    const cfg = window.STORY_CONFIG;
    document.getElementById('pick-him-name').textContent = cfg.CHARACTERS.him.label;
    document.getElementById('pick-him-title').textContent = cfg.CHARACTERS.him.title;
    document.getElementById('pick-her-name').textContent = cfg.CHARACTERS.her.label;
    document.getElementById('pick-her-title').textContent = cfg.CHARACTERS.her.title;

    document.querySelectorAll('.fighter-pick-card').forEach((card) => {
      card.addEventListener('click', () => {
        window.AudioSFX.cursor();
        chosenFighter = card.dataset.fighter;
        document.querySelectorAll('.fighter-pick-card').forEach((c) =>
          c.classList.toggle('selected', c.dataset.fighter === chosenFighter)
        );
        updateCharacterDossier();
      });
    });

    // Stage picker pills
    const stageList = document.getElementById('stage-select-list');
    stageList.innerHTML = '';
    cfg.STORY_STAGES.forEach((st, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `stage-pill ${idx === chosenStageIdx ? 'active' : ''}`;
      btn.textContent = `ST.${st.number}: ${st.title}`;
      btn.addEventListener('click', () => {
        window.AudioSFX.cursor();
        chosenStageIdx = idx;
        stageList.querySelectorAll('.stage-pill').forEach((b, i) =>
          b.classList.toggle('active', i === chosenStageIdx)
        );
      });
      stageList.appendChild(btn);
    });

    document.getElementById('btn-start-arcade').addEventListener('click', () => {
      window.AudioSFX.confirm();
      const disc = window.STORY_CONFIG.SAFETY_DISCLAIMER;
      document.getElementById('safety-modal-title').textContent = disc.title;
      document.getElementById('safety-modal-body').textContent = disc.body;
      document.getElementById('safety-disclaimer-modal').classList.remove('hidden');
    });

    document.getElementById('btn-safety-cancel').addEventListener('click', () => {
      window.AudioSFX.cancel();
      document.getElementById('safety-disclaimer-modal').classList.add('hidden');
    });

    document.getElementById('btn-safety-confirm').addEventListener('click', () => {
      window.AudioSFX.confirm();
      document.getElementById('safety-disclaimer-modal').classList.add('hidden');
      openVSScreen();
    });

    document.getElementById('btn-vs-proceed').addEventListener('click', () => {
      window.AudioSFX.confirm();
      launchStageFight();
    });

    document.getElementById('btn-restart-stage').addEventListener('click', () => {
      window.AudioSFX.confirm();
      launchStageFight();
    });
    document.getElementById('btn-retry-stage').addEventListener('click', () => {
      window.AudioSFX.confirm();
      launchStageFight();
    });
    document.getElementById('btn-next-stage').addEventListener('click', () => {
      window.AudioSFX.confirm();
      if (chosenStageIdx < cfg.STORY_STAGES.length - 1) {
        chosenStageIdx += 1;
        openVSScreen();
      }
    });
    document.getElementById('btn-result-menu').addEventListener('click', () => {
      window.AudioSFX.cancel();
      showScreen('menu');
    });
  }

  function updateCharacterDossier() {
    const ch = window.STORY_CONFIG.CHARACTERS[chosenFighter];
    document.getElementById('dossier-name').textContent = ch.label;
    document.getElementById('dossier-style').textContent = ch.style;
    document.getElementById('dossier-bio').textContent = ch.bio;
    document.getElementById('dossier-hadouken').textContent = ch.hadoukenName;
    document.getElementById('dossier-super').textContent = ch.superName;

    const statsBox = document.getElementById('dossier-stats');
    statsBox.innerHTML = '';
    Object.entries(ch.stats).forEach(([k, val]) => {
      const row = document.createElement('div');
      row.className = 'stat-row';
      row.innerHTML = `
        <span>${k}</span>
        <div class="stat-bar-track"><div class="stat-bar-fill" style="width:${val}%"></div></div>
        <span>${val}</span>
      `;
      statsBox.appendChild(row);
    });
  }

  function startSelectPreviews() {
    stopSelectPreviews();
    window.PixelSprites.drawPortrait(document.getElementById('select-portrait-her'), 'her');
    window.PixelSprites.drawPortrait(document.getElementById('select-portrait-him'), 'him');

    const cHim = document.getElementById('preview-him');
    const cHer = document.getElementById('preview-her');
    const ctxHim = cHim.getContext('2d');
    const ctxHer = cHer.getContext('2d');
    ctxHim.imageSmoothingEnabled = false;
    ctxHer.imageSmoothingEnabled = false;

    const renderLoop = () => {
      previewTick += 1;
      ctxHim.clearRect(0, 0, cHim.width, cHim.height);
      ctxHer.clearRect(0, 0, cHer.width, cHer.height);

      window.PixelSprites.drawFighterSprite(
        ctxHer,
        { id: 'her', x: 56, y: 112, groundY: 112, facing: 1, state: chosenFighter === 'her' ? 'idle' : 'block', superAura: 0 },
        previewTick
      );
      window.PixelSprites.drawFighterSprite(
        ctxHim,
        { id: 'him', x: 64, y: 112, groundY: 112, facing: -1, state: chosenFighter === 'him' ? 'idle' : 'block', superAura: 0 },
        previewTick
      );
      previewAnimId = requestAnimationFrame(renderLoop);
    };
    renderLoop();
  }

  function stopSelectPreviews() {
    if (previewAnimId) {
      cancelAnimationFrame(previewAnimId);
      previewAnimId = null;
    }
  }

  function openVSScreen() {
    const st = window.STORY_CONFIG.STORY_STAGES[chosenStageIdx];
    const oppId = chosenFighter === 'him' ? 'her' : 'him';
    const leftCfg = window.STORY_CONFIG.CHARACTERS[chosenFighter];
    const rightCfg = window.STORY_CONFIG.CHARACTERS[oppId];

    document.getElementById('vs-stage-num').textContent = `STAGE ${st.number}`;
    document.getElementById('vs-stage-name').textContent = `${st.title} (${st.location})`;
    document.getElementById('vs-name-left').textContent = leftCfg.label;
    document.getElementById('vs-name-right').textContent = rightCfg.label;
    document.getElementById('vs-opponent-tag').textContent = st.isFinale ? 'CO-OP PARTNER' : 'CPU RIVAL';
    document.getElementById('vs-quote-text').textContent = st.vsQuote[chosenFighter] || '';

    window.PixelSprites.drawPortrait(document.getElementById('vs-portrait-left'), chosenFighter);
    window.PixelSprites.drawPortrait(document.getElementById('vs-portrait-right'), oppId);

    showScreen('vs');
  }

  function launchStageFight() {
    showScreen('fight');
    window.FighterEngine.startMatch({
      chosenPlayerId: chosenFighter,
      startStageIdx: chosenStageIdx
    });
  }

  // ---- CO-OP XP, MILESTONE MARQUEE & TROPHY ROOM ----
  function getDurationBreakdown() {
    const raw = window.STORY_CONFIG.DATING_START_DATE || '2024-09-11';
    const start = new Date(`${raw}T00:00:00`);
    const now = new Date();
    if (Number.isNaN(start.getTime()) || now < start) {
      return { totalDays: 1, years: 0, months: 0, days: 1 };
    }
    const totalDays = Math.max(1, Math.floor((now.getTime() - start.getTime()) / 86400000));
    let years = now.getFullYear() - start.getFullYear();
    let months = now.getMonth() - start.getMonth();
    let days = now.getDate() - start.getDate();
    if (days < 0) {
      months -= 1;
      const prevMonthDays = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
      days += prevMonthDays;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    return {
      totalDays,
      years: Math.max(0, years),
      months: Math.max(0, months),
      days: Math.max(0, days)
    };
  }

  function formatDurationLabel() {
    const d = getDurationBreakdown();
    if (durationDisplayMode === 'ymd') {
      return `${d.years} YRS, ${d.months} MOS, ${d.days} DAYS`;
    }
    return `${d.totalDays} DAYS`;
  }

  function getAnniversaryCountdownText() {
    const now = new Date();
    const mmdd = window.STORY_CONFIG.ANNIVERSARY_MONTH_DAY || '09-11';
    const [m, d] = mmdd.split('-').map(Number);
    if (!m || !d) return '9/11 SOON';

    if (now.getMonth() + 1 === m && now.getDate() === d) {
      return 'HAPPY 9/11 ANNIVERSARY TODAY!!';
    }
    let next = new Date(now.getFullYear(), m - 1, d, 0, 0, 0);
    if (next <= now) {
      next = new Date(now.getFullYear() + 1, m - 1, d, 0, 0, 0);
    }
    const days = Math.ceil((next.getTime() - now.getTime()) / 86400000);
    return `${days} ${days === 1 ? 'DAY' : 'DAYS'} TO 9/11`;
  }

  function computeCoopProgress() {
    const scheduledDates = calendarEventsList || [];
    const totalXP =
      unlockedMemoryIds.length * 100 +
      scheduledDates.length * 35 +
      dailyUpdatesList.length * 15 +
      lovedNoticedList.length * 15 +
      messagesList.length * 10 +
      (coopMeta.bonusXp || 0) +
      (coopMeta.secretUnlocked ? 250 : 0);

    const level = Math.floor(totalXP / 100) + 1;
    const levelProgress = totalXP % 100;
    const streak = Math.max(1, coopMeta.streakCount || 1);
    return { totalXP, level, levelProgress, streak, completedDates: scheduledDates };
  }

  function updateHomepageHUD() {
    const { totalXP, level, levelProgress, streak, completedDates } = computeCoopProgress();
    const durationText = formatDurationLabel();
    const countdown = getAnniversaryCountdownText();

    document.getElementById('coop-level').textContent = `LVL ${level}`;
    document.getElementById('coop-xp-text').textContent = `${levelProgress} / 100 XP (${totalXP} TOTAL)`;
    document.getElementById('coop-xp-fill').style.width = `${levelProgress}%`;
    document.getElementById('coop-streak').textContent = `${streak} ${streak === 1 ? 'DAY' : 'DAYS'}`;

    const durBtn = document.getElementById('btn-duration-toggle');
    if (durBtn) {
      durBtn.textContent = `${durationText} ↻`;
    }

    const trophyTotal = unlockedMemoryIds.length + completedDates.length;
    document.getElementById('menu-memory-count').textContent = String(trophyTotal);

    const marqueeEl = document.getElementById('milestone-marquee-track');
    marqueeEl.textContent =
      `★ ${durationText} TOGETHER (OFFICIAL 9/11) ★ ${countdown} ★ COOP RANK LVL ${level} (${totalXP} XP) · ${streak} DAY STREAK ★`;

    if (coopMeta.secretUnlocked) {
      const note = window.STORY_CONFIG.SECRET_CHEAT_LOVE_NOTE;
      document.getElementById('secret-note-title').textContent = note.title;
      document.getElementById('secret-note-body').textContent = note.message;
      document.getElementById('arcade-logo').classList.add('overdrive');
    }

    if (currentScreen === 'memories') {
      renderTrophyRoom();
    }
  }

  function renderTrophyRoom() {
    const { totalXP, level, streak, completedDates } = computeCoopProgress();
    const totalMemories = window.STORY_CONFIG.STORY_ACTS.length + window.STORY_CONFIG.STORY_STAGES.length;

    document.getElementById('trophy-mem-count').textContent = `${unlockedMemoryIds.length} / ${totalMemories}`;
    document.getElementById('trophy-date-count').textContent = String(completedDates.length);
    document.getElementById('trophy-coop-level').textContent = `LVL ${level} (${totalXP} XP)`;

    // 1. 4-Act Storyline + 4-Stage SF2 Battle Trophies
    const grid = document.getElementById('memories-grid');
    grid.innerHTML = '';

    window.STORY_CONFIG.STORY_ACTS.forEach((act) => {
      const unlocked = unlockedMemoryIds.includes(act.trophyId);
      const card = document.createElement('article');
      card.className = `pixel-panel memory-card ${unlocked ? '' : 'locked'}`;
      if (unlocked) {
        card.innerHTML = `
          <div class="memory-stage-tag">★ ${act.dateStamp} · STORYLINE</div>
          <h3 class="memory-title">${act.trophyTitle}</h3>
          <p class="memory-desc">${act.title} · ${act.location}</p>
        `;
      } else {
        card.innerHTML = `
          <div class="memory-stage-tag">LOCKED · ACT ${act.actNumber}</div>
          <h3 class="memory-title">??? (${act.title})</h3>
          <p class="memory-desc">Complete Act ${act.actNumber} in Storyline Mode to unlock this Trophy!</p>
        `;
      }
      grid.appendChild(card);
    });

    window.STORY_CONFIG.STORY_STAGES.forEach((st) => {
      const mem = st.memoryCard;
      const unlocked = unlockedMemoryIds.includes(mem.id);
      const card = document.createElement('article');
      card.className = `pixel-panel memory-card ${unlocked ? '' : 'locked'}`;

      if (unlocked) {
        card.innerHTML = `
          <div class="memory-stage-tag">★ ${mem.dateTag}</div>
          <h3 class="memory-title">${mem.title}</h3>
          <p class="memory-desc">${mem.description}</p>
          <blockquote class="memory-quote">${mem.quote}</blockquote>
        `;
      } else {
        card.innerHTML = `
          <div class="memory-stage-tag">LOCKED · STAGE ${st.number}</div>
          <h3 class="memory-title">??? (${st.title})</h3>
          <p class="memory-desc">Win Stage ${st.number} in Storyline Arcade Mode to unlock this Trophy!</p>
        `;
      }
      grid.appendChild(card);
    });

    // 2. Saved Calendar Date Trophies
    const datesGrid = document.getElementById('completed-dates-grid');
    datesGrid.innerHTML = '';
    if (completedDates.length === 0) {
      const emptyCard = document.createElement('article');
      emptyCard.className = 'pixel-panel memory-card locked';
      emptyCard.innerHTML = `
        <div class="memory-stage-tag">NO DATE PLANS SAVED YET</div>
        <h3 class="memory-title">GO ON A DATE OR ADD TO CALENDAR</h3>
        <p class="memory-desc">Clear a mini game in Let's Go on a Date or add a date on the Shared Calendar (+35 Coop XP)!</p>
      `;
      datesGrid.appendChild(emptyCard);
    } else {
      completedDates.forEach((d) => {
        const card = document.createElement('article');
        card.className = 'pixel-panel memory-card';

        const tag = document.createElement('div');
        tag.className = 'memory-stage-tag';
        tag.textContent = `${d.icon || '♥'} ${d.dateKey || 'SCHEDULED DATE'}`;

        const title = document.createElement('h3');
        title.className = 'memory-title';
        title.textContent = d.title;

        const desc = document.createElement('p');
        desc.className = 'memory-desc';
        desc.textContent = d.note || 'Scheduled together on our Shared Calendar (+35 Coop XP)!';

        card.appendChild(tag);
        card.appendChild(title);
        card.appendChild(desc);
        datesGrid.appendChild(card);
      });
    }

    // 3. Co-Op Arcade Badges
    const badges = [
      { name: 'STAGE 1 CLEAR', desc: 'Clear Stage 1: The 7/11 Incident', ok: unlockedMemoryIds.includes('mem-1') },
      { name: 'HIGHLIGHT KEEPER', desc: 'Clear Stage 2: The Highlight Reel', ok: unlockedMemoryIds.includes('mem-2') },
      { name: 'BOSS SLAYER', desc: 'Defeat Stage 3: The Inside Joke Boss', ok: unlockedMemoryIds.includes('mem-3') },
      { name: 'ALWAYS IN YOUR CORNER', desc: 'Clear Stage 4 & Open Appreciation Gift', ok: unlockedMemoryIds.includes('mem-4') },
      { name: 'DATE PLANNER', desc: 'Save at least 1 date to our Calendar', ok: completedDates.length >= 1 },
      { name: 'LOVE SCRIBE', desc: 'Exchange 5+ messages in Love Inbox', ok: messagesList.length >= 5 },
      { name: 'STREAK KEEPER', desc: 'Reach a 3+ day Coop Streak', ok: streak >= 3 },
      { name: 'SECRET CHEAT', desc: 'Enter U I O J K L or ↑ ↑ ↓ ↓ U J on homepage', ok: Boolean(coopMeta.secretUnlocked) }
    ];

    const achGrid = document.getElementById('achievements-grid');
    achGrid.innerHTML = '';
    badges.forEach((b) => {
      const el = document.createElement('div');
      el.className = `pixel-panel achievement-badge ${b.ok ? '' : 'locked'}`;
      el.innerHTML = `
        <div class="achievement-name">${b.ok ? '★ ' : '🔒 '}${b.name}</div>
        <div class="achievement-desc">${b.desc}</div>
      `;
      achGrid.appendChild(el);
    });
  }

  // ---- CONTROLS / MOVE LIST MODAL ----
  function openControlsModal() {
    const body = document.getElementById('modal-body');
    body.innerHTML = `
      <p>Unified controls across Storyline, Dates, and Arcade Battle:</p>
      <table class="move-table">
        <tr><td>MOVE / CROUCH</td><td>W A S D or Arrow Keys</td></tr>
        <tr><td>JUMP</td><td>Spacebar (or W / Up in Battle)</td></tr>
        <tr><td>PUNCH ATTACK</td><td>Left Mouse Click on canvas (or U / I / O)</td></tr>
        <tr><td>BOODY SPECIAL</td><td>Right Click on canvas: Glowing Fireball</td></tr>
        <tr><td>KIDDO SPECIAL</td><td>Right Click on canvas: Cyan Kamehameha Beam</td></tr>
        <tr><td>KICK / SUPER / TAUNT</td><td>J K L / Q / T (in Arcade Battle)</td></tr>
      </table>
    `;
    document.getElementById('arcade-modal').classList.remove('hidden');
  }

  function closeModal() {
    window.AudioSFX.cancel();
    document.getElementById('arcade-modal').classList.add('hidden');
  }

  function initPWA() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker
        .register('sw.js', { updateViaCache: 'none' })
        .then((reg) => reg.update().catch(() => {}))
        .catch(() => {});
    }

    const installBtn = document.getElementById('btn-install-pwa');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (installBtn) installBtn.classList.remove('hidden');
    });

    if (installBtn) {
      installBtn.addEventListener('click', async () => {
        if (!deferredInstallPrompt) return;
        window.AudioSFX.confirm();
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        installBtn.classList.add('hidden');
      });
    }
  }

  // ---- BOOT ----
  document.addEventListener('DOMContentLoaded', () => {
    window.FirebaseSync.init();
    window.HomepageScene.init();
    initPWA();
    initHeaderToggles();
    initMainMenu();
    initCharacterSelect();
    if (window.DateMiniGame) window.DateMiniGame.init();
    if (window.AudioTrackPlayer) window.AudioTrackPlayer.init();
    const miniMenuBtn = document.getElementById('btn-date-mini-menu');
    if (miniMenuBtn) {
      miniMenuBtn.addEventListener('click', () => {
        window.AudioSFX.cancel();
        showScreen('menu');
      });
    }
    window.HubModes.init();
    const durBtn = document.getElementById('btn-duration-toggle');
    if (durBtn) {
      durBtn.addEventListener('click', () => {
        window.AudioSFX.cursor();
        durationDisplayMode = durationDisplayMode === 'days' ? 'ymd' : 'days';
        localStorage.setItem('love_fighter_dur_mode', durationDisplayMode);
        updateHomepageHUD();
      });
    }
    showScreen('prologue');

    window.FirebaseSync.subscribeMemories((ids) => {
      unlockedMemoryIds = ids || [];
      updateHomepageHUD();
    });
    window.FirebaseSync.subscribeCalendarEvents((list) => {
      calendarEventsList = list || [];
      updateHomepageHUD();
    });
    window.FirebaseSync.subscribeDailyUpdates((list) => {
      dailyUpdatesList = list || [];
      updateHomepageHUD();
    });
    if (window.FirebaseSync.subscribeLovedNoticed) {
      window.FirebaseSync.subscribeLovedNoticed((list) => {
        lovedNoticedList = list || [];
        updateHomepageHUD();
      });
    }
    window.FirebaseSync.subscribeMessages((list) => {
      messagesList = list || [];
      updateHomepageHUD();
    });
    if (window.FirebaseSync.subscribeCoopMeta) {
      window.FirebaseSync.subscribeCoopMeta((meta) => {
        coopMeta = meta || { streakCount: 1, secretUnlocked: false, bonusXp: 0 };
        updateHomepageHUD();
      });
    }

    initLiveCoopPresence();
  });

  // ---- LIVE 2P CO-OP PRESENCE ----
  let latestPresenceMap = { him: null, her: null };

  function broadcastPresence() {
    if (!window.FirebaseSync || !window.FirebaseSync.updatePresence) return;
    const myId = localStorage.getItem('love_fighter_identity') === 'her' ? 'her' : 'him';
    let subMode = '';
    if (currentScreen === 'story') subMode = `act-${chosenActIdx}`;
    else if (currentScreen === 'fight') subMode = `stage-${chosenStageIdx}`;
    window.FirebaseSync.updatePresence({
      player: myId,
      screen: currentScreen,
      subMode
    });
  }

  function renderPresenceBadge() {
    const badge = document.getElementById('coop-presence-badge');
    if (!badge || !window.FirebaseSync) return;
    const myId = localStorage.getItem('love_fighter_identity') === 'her' ? 'her' : 'him';
    const partnerId = myId === 'him' ? 'her' : 'him';
    const partnerName = partnerId === 'her' ? 'KIDDO' : 'BOODY';
    const partnerPresence = latestPresenceMap[partnerId];
    const partnerOnline = window.FirebaseSync.isFresh(partnerPresence, 18000);

    if (partnerOnline) {
      const screenLabels = {
        menu: 'HUB',
        story: 'STORYLINE',
        'date-game': 'DATE',
        fight: 'BATTLE',
        select: 'BATTLE',
        vs: 'BATTLE',
        daily: 'BOARD',
        inbox: 'INBOX',
        memories: 'TROPHIES'
      };
      const where = screenLabels[partnerPresence.screen] || 'ARCADE';
      badge.textContent = `★ 2P LIVE · ${partnerName} IN ${where}`;
      badge.className = 'sync-badge coop-presence-live';
      badge.title = `Click to join ${partnerName} in ${where}!`;
    } else {
      badge.textContent = '● 1P SOLO';
      badge.className = 'sync-badge coop-presence-solo';
      badge.title = `Waiting for ${partnerName} to log in for 2P Co-Op`;
    }
  }

  function initLiveCoopPresence() {
    const badge = document.getElementById('coop-presence-badge');
    if (badge) {
      badge.addEventListener('click', () => {
        const myId = localStorage.getItem('love_fighter_identity') === 'her' ? 'her' : 'him';
        const partnerId = myId === 'him' ? 'her' : 'him';
        const p = latestPresenceMap[partnerId];
        if (!p || !window.FirebaseSync.isFresh(p, 18000)) return;
        window.AudioSFX.confirm();
        if (p.screen === 'story') {
          const m = String(p.subMode || '').match(/^act-(\d+)$/);
          if (m) chosenActIdx = Number(m[1]) || 0;
          showScreen('story');
        } else if (p.screen === 'date-game') {
          showScreen('date-game');
        } else if (p.screen === 'fight' || p.screen === 'vs' || p.screen === 'select') {
          const m = String(p.subMode || '').match(/^stage-(\d+)$/);
          if (m) chosenStageIdx = Number(m[1]) || 0;
          launchStageFight();
        } else if (['menu', 'daily', 'inbox', 'memories'].includes(p.screen)) {
          showScreen(p.screen);
        }
      });
    }

    if (window.FirebaseSync && window.FirebaseSync.subscribePresence) {
      window.FirebaseSync.subscribePresence((map) => {
        latestPresenceMap = map || { him: null, her: null };
        renderPresenceBadge();
      });
    }

    // Broadcast immediately and heartbeat every 5s
    broadcastPresence();
    setInterval(() => {
      broadcastPresence();
      renderPresenceBadge();
    }, 5000);

    // Also broadcast whenever identity switches
    ['btn-identity-him', 'btn-identity-her'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', () => setTimeout(() => { broadcastPresence(); renderPresenceBadge(); }, 40));
    });

    // Expose helper so engines/router can refresh presence on screen/mode change
    window.CoopPresence = {
      broadcast: broadcastPresence,
      getMap: () => latestPresenceMap,
      isPartnerOnline: (myId) => {
        const partnerId = myId === 'him' ? 'her' : 'him';
        return window.FirebaseSync && window.FirebaseSync.isFresh(latestPresenceMap[partnerId], 18000);
      }
    };
  }
})();
