/* ==========================================================================
   APP.JS — Main Arcade Controller, Screen Router, Character Select & Modals
   ========================================================================== */

(function () {
  let currentScreen = 'protagonist';
  let chosenFighter = localStorage.getItem('love_fighter_identity') || 'him';
  let chosenStageIdx = 0;
  let chosenActIdx = 0;
  let unlockedMemoryIds = [];
  let savedDatesList = [];
  let dailyUpdatesList = [];
  let messagesList = [];
  let coopMeta = { streakCount: 1, secretUnlocked: false };
  let previewAnimId = null;
  let protagAnimId = null;
  let previewTick = 0;
  let touchPadMode = 'auto'; // 'auto' | 'on' | 'off'

  const SECRET_CODE = ['KeyU', 'KeyI', 'KeyO', 'KeyJ', 'KeyK', 'KeyL'];
  let secretBuffer = [];

  const SCREENS = ['protagonist', 'menu', 'story', 'select', 'vs', 'fight', 'memories', 'daily', 'dates', 'inbox'];

  function showScreen(name) {
    if (name === 'story-select') name = 'story';
    if (currentScreen === 'fight' && name !== 'fight') {
      window.FighterEngine.stop();
    }
    if (currentScreen === 'story' && name !== 'story') {
      window.StoryEngine.stop();
    }
    if (currentScreen === 'menu' && name !== 'menu') {
      window.HubWorld.stop();
    }
    if (currentScreen === 'select' && name !== 'select') {
      stopSelectPreviews();
    }
    if (currentScreen === 'protagonist' && name !== 'protagonist') {
      stopProtagonistPreviews();
    }

    currentScreen = name;
    SCREENS.forEach((s) => {
      const el = document.getElementById(`screen-${s}`);
      if (el) el.classList.toggle('active', s === name);
    });

    const homeBtn = document.getElementById('btn-home');
    homeBtn.classList.toggle('hidden', name === 'menu' || name === 'protagonist');

    if (name === 'protagonist') {
      startProtagonistPreviews();
    } else if (name === 'menu') {
      window.HubWorld.setProtagonist(chosenFighter);
      window.HubWorld.start();
    } else if (name === 'story') {
      window.StoryEngine.startAct({ chosenPlayerId: chosenFighter, startActIdx: chosenActIdx });
    } else if (name === 'select') {
      startSelectPreviews();
      updateCharacterDossier();
    } else if (name === 'memories') {
      renderTrophyRoom();
    }
  }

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

    document.getElementById('btn-open-memories').addEventListener('click', () => {
      window.AudioSFX.confirm();
      showScreen('memories');
    });

    document.getElementById('btn-open-spar').addEventListener('click', () => {
      window.AudioSFX.confirm();
      showScreen('select');
    });

    document.getElementById('btn-switch-protagonist').addEventListener('click', () => {
      window.AudioSFX.cursor();
      showScreen('protagonist');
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

    initSecretTitleCheat();
    initStorylineUI();
    initProtagonistScreen();
  }

  function selectProtagonist(id) {
    chosenFighter = id === 'her' ? 'her' : 'him';
    window.HubModes.setIdentity(chosenFighter);
    window.HubWorld.setProtagonist(chosenFighter);
    if (currentScreen === 'story') {
      window.StoryEngine.startAct({ chosenPlayerId: chosenFighter, startActIdx: chosenActIdx });
    }
  }

  function initProtagonistScreen() {
    const cfg = window.STORY_CONFIG;
    document.getElementById('protag-name-him').textContent = `${cfg.CHARACTERS.him.label} (${cfg.CHARACTERS.him.displayName})`;
    document.getElementById('protag-name-her').textContent = `${cfg.CHARACTERS.her.label} (${cfg.CHARACTERS.her.displayName})`;

    document.getElementById('start-choose-him').addEventListener('click', () => {
      window.AudioSFX.confirm();
      selectProtagonist('him');
      showScreen('menu');
    });

    document.getElementById('start-choose-her').addEventListener('click', () => {
      window.AudioSFX.confirm();
      selectProtagonist('her');
      showScreen('menu');
    });

    // Keep top header P1/P2 pills synchronized with active protagonist
    document.getElementById('btn-identity-him').addEventListener('click', () => selectProtagonist('him'));
    document.getElementById('btn-identity-her').addEventListener('click', () => selectProtagonist('her'));

    startProtagonistPreviews();
  }

  function startProtagonistPreviews() {
    stopProtagonistPreviews();
    const cHim = document.getElementById('protag-canvas-him');
    const cHer = document.getElementById('protag-canvas-her');
    if (!cHim || !cHer) return;
    const ctxHim = cHim.getContext('2d');
    const ctxHer = cHer.getContext('2d');
    ctxHim.imageSmoothingEnabled = false;
    ctxHer.imageSmoothingEnabled = false;

    const tickLoop = () => {
      previewTick += 1;
      ctxHim.clearRect(0, 0, cHim.width, cHim.height);
      ctxHer.clearRect(0, 0, cHer.width, cHer.height);
      window.PixelSprites.drawTopDownCharacter(
        ctxHim,
        { id: 'him', x: 55, y: 96, dir: 'down', expr: 'happy', scale: 3.6 },
        previewTick
      );
      window.PixelSprites.drawTopDownCharacter(
        ctxHer,
        { id: 'her', x: 55, y: 96, dir: 'down', expr: 'blush', scale: 3.6 },
        previewTick
      );
      protagAnimId = requestAnimationFrame(tickLoop);
    };
    tickLoop();
  }

  function stopProtagonistPreviews() {
    if (protagAnimId) {
      cancelAnimationFrame(protagAnimId);
      protagAnimId = null;
    }
  }

  function initStorylineUI() {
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

  // ---- SECRET 6-BUTTON TITLE CHEAT CODE (U -> I -> O -> J -> K -> L) ----
  function handleSecretKey(code) {
    if (currentScreen !== 'menu') return;
    if (SECRET_CODE[secretBuffer.length] === code) {
      secretBuffer.push(code);
      if (window.AudioSFX) window.AudioSFX.cursor();
      if (secretBuffer.length === SECRET_CODE.length) {
        secretBuffer = [];
        activateSecretOverdrive();
      }
    } else {
      secretBuffer = code === SECRET_CODE[0] ? [code] : [];
    }
  }

  function activateSecretOverdrive() {
    window.AudioSFX.secretUnlock();
    window.HomepageScene.triggerSecretCelebration();
    window.FirebaseSync.unlockSecretCheat();
    document.getElementById('arcade-logo').classList.add('overdrive');
    document.getElementById('secret-toast').classList.remove('hidden');
  }

  function initSecretTitleCheat() {
    window.addEventListener('keydown', (e) => {
      if (currentScreen !== 'menu' || e.repeat) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (['KeyU', 'KeyI', 'KeyO', 'KeyJ', 'KeyK', 'KeyL'].includes(e.code)) {
        handleSecretKey(e.code);
      }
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
  }

  // ---- CHARACTER SELECT & VS SCREEN ----
  function initCharacterSelect() {
    const cfg = window.STORY_CONFIG;
    document.getElementById('pick-him-name').textContent = `${cfg.CHARACTERS.him.label} (${cfg.CHARACTERS.him.displayName})`;
    document.getElementById('pick-him-title').textContent = cfg.CHARACTERS.him.title;
    document.getElementById('pick-her-name').textContent = `${cfg.CHARACTERS.her.label} (${cfg.CHARACTERS.her.displayName})`;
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
    document.getElementById('dossier-name').textContent = `${ch.label} — ${ch.displayName}`;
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
        ctxHim,
        { id: 'him', x: 60, y: 112, groundY: 112, facing: 1, state: chosenFighter === 'him' ? 'idle' : 'block', superAura: 0 },
        previewTick
      );
      window.PixelSprites.drawFighterSprite(
        ctxHer,
        { id: 'her', x: 60, y: 112, groundY: 112, facing: -1, state: chosenFighter === 'her' ? 'idle' : 'block', superAura: 0 },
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
    document.getElementById('vs-name-left').textContent = `${leftCfg.label} · ${leftCfg.displayName}`;
    document.getElementById('vs-name-right').textContent = `${rightCfg.label} · ${rightCfg.displayName}`;
    document.getElementById('vs-opponent-tag').textContent = st.isPeaceStage ? 'PEACE PARTNER' : 'CPU RIVAL';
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
  function getDaysTogether() {
    const raw = window.STORY_CONFIG.ANNIVERSARY_DATE || '2024-06-15';
    const start = new Date(`${raw}T00:00:00`);
    if (Number.isNaN(start.getTime())) return 1;
    return Math.max(1, Math.floor((Date.now() - start.getTime()) / 86400000));
  }

  function computeCoopProgress() {
    const completedDates = savedDatesList.filter((d) => d.done);
    const totalXP =
      unlockedMemoryIds.length * 100 +
      completedDates.length * 50 +
      savedDatesList.length * 20 +
      dailyUpdatesList.length * 15 +
      messagesList.length * 10 +
      (coopMeta.secretUnlocked ? 250 : 0);

    const level = Math.floor(totalXP / 100) + 1;
    const levelProgress = totalXP % 100;
    const streak = Math.max(1, coopMeta.streakCount || 1);
    return { totalXP, level, levelProgress, streak, completedDates };
  }

  function updateHomepageHUD() {
    const { totalXP, level, levelProgress, streak, completedDates } = computeCoopProgress();
    const daysTogether = getDaysTogether();
    const nextDate = savedDatesList.find((d) => !d.done);
    const nextDateLabel = nextDate ? nextDate.title.toUpperCase() : 'SPIN MYSTERY STAGE FOR NEXT DATE!';

    document.getElementById('coop-level').textContent = `LVL ${level}`;
    document.getElementById('coop-xp-text').textContent = `${levelProgress} / 100 XP (${totalXP} TOTAL)`;
    document.getElementById('coop-xp-fill').style.width = `${levelProgress}%`;
    document.getElementById('coop-streak').textContent = `${streak} ${streak === 1 ? 'DAY' : 'DAYS'}`;

    const trophyTotal = unlockedMemoryIds.length + completedDates.length;
    document.getElementById('menu-memory-count').textContent = String(trophyTotal);

    const marqueeEl = document.getElementById('milestone-marquee-track');
    marqueeEl.textContent =
      `★ ${daysTogether} DAYS TOGETHER ★ NEXT DATE: ${nextDateLabel} ★ CO-OP LEVEL ${level} (${totalXP} XP) ★ ${window.STORY_CONFIG.COUPLE_TAGLINE || 'PLAYER 1 & PLAYER 2'} ★`;

    if (coopMeta.secretUnlocked) {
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

    // 1. Storyline Acts + Bonus Spar Memory Cards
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
          <p class="memory-desc">${act.title} — ${act.location}</p>
        `;
      } else {
        card.innerHTML = `
          <div class="memory-stage-tag">LOCKED · ACT ${act.actNumber}</div>
          <h3 class="memory-title">??? (${act.title})</h3>
          <p class="memory-desc">Complete Act ${act.actNumber} in Storyline Mode to unlock this trophy!</p>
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
          <div class="memory-stage-tag">LOCKED · SPAR STAGE ${st.number}</div>
          <h3 class="memory-title">??? (${st.title})</h3>
          <p class="memory-desc">Win Stage ${st.number} in Bonus SF2 Spar Arena to unlock this Memory Card!</p>
        `;
      }
      grid.appendChild(card);
    });

    // 2. Completed Date Trophies
    const datesGrid = document.getElementById('completed-dates-grid');
    datesGrid.innerHTML = '';
    if (completedDates.length === 0) {
      const emptyCard = document.createElement('article');
      emptyCard.className = 'pixel-panel memory-card locked';
      emptyCard.innerHTML = `
        <div class="memory-stage-tag">NO DATE TROPHIES YET</div>
        <h3 class="memory-title">COMPLETE A MYSTERY DATE</h3>
        <p class="memory-desc">Accept a date in Mystery Dates and mark it ✓ completed to earn a Date Trophy (+50 Co-Op XP)!</p>
      `;
      datesGrid.appendChild(emptyCard);
    } else {
      completedDates.forEach((d) => {
        const card = document.createElement('article');
        card.className = 'pixel-panel memory-card';
        const dateStr = d.completedAt
          ? new Date(d.completedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
          : 'COMPLETED ♥';

        const tag = document.createElement('div');
        tag.className = 'memory-stage-tag';
        tag.textContent = `🏆 ${d.category.toUpperCase()} · ${dateStr}`;

        const title = document.createElement('h3');
        title.className = 'memory-title';
        title.textContent = d.title;

        const desc = document.createElement('p');
        desc.className = 'memory-desc';
        desc.textContent = d.desc || 'Completed together (+50 Co-Op XP)!';

        card.appendChild(tag);
        card.appendChild(title);
        card.appendChild(desc);
        datesGrid.appendChild(card);
      });
    }

    // 3. Co-Op Arcade Badges
    const badges = [
      { name: 'TEAM DYNAMIC', desc: 'Complete Act I on University Campus', ok: unlockedMemoryIds.includes('act-mem-1') },
      { name: 'HI BESTIE', desc: 'Complete Act II Summer Spark & Montage', ok: unlockedMemoryIds.includes('act-mem-2') },
      { name: 'NOV 7 · VENOM', desc: 'Complete Act III Cinema & Walk Home', ok: unlockedMemoryIds.includes('act-mem-3') },
      { name: 'TRUE CONFESSION', desc: 'Complete Act IV Moonlit Confession', ok: unlockedMemoryIds.includes('act-mem-4') },
      { name: 'PEACE MAKER', desc: 'Clear Stage 3 in Bonus SF2 Spar Arena', ok: unlockedMemoryIds.includes('mem-3') },
      { name: 'DATE NIGHT PRO', desc: 'Complete at least 1 saved Mystery Date', ok: completedDates.length >= 1 },
      { name: 'LOVE SCRIBE', desc: 'Exchange 5+ messages in Love Inbox', ok: messagesList.length >= 5 },
      { name: '6-BTN MASTER', desc: 'Enter the secret 6-button title code', ok: Boolean(coopMeta.secretUnlocked) }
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
      <p><strong>HUB PLAZA &amp; 4-ACT STORYLINE:</strong></p>
      <table class="move-table">
        <tr><td>WALK AROUND</td><td>WASD / Arrow Keys (or On-Screen D-Pad)</td></tr>
        <tr><td>INTERACT / TALK / ADVANCE</td><td>E / Space / Enter (or ACT button)</td></tr>
      </table>
      <p style="margin-top:10px;"><strong>BONUS SF2 SPAR ARENA (6-BUTTON):</strong></p>
      <table class="move-table">
        <tr><td>MOVE / JUMP / CROUCH</td><td>Arrow Keys or W A S D</td></tr>
        <tr><td>BLOCK ATTACKS</td><td>Hold BACK (away from opponent)</td></tr>
        <tr><td>LIGHT / MED / HEAVY PUNCH</td><td>U / I / O</td></tr>
        <tr><td>LIGHT / MED / HEAVY KICK</td><td>J / K / L</td></tr>
        <tr><td>HEART HADOUKEN</td><td>↓ ↘ → + Punch (U/I/O)</td></tr>
        <tr><td>SUPER COMBO (100% LOVE)</td><td>Q / Space (or ↓ ↘ → + Kick)</td></tr>
      </table>
    `;
    document.getElementById('arcade-modal').classList.remove('hidden');
  }

  function closeModal() {
    window.AudioSFX.cancel();
    document.getElementById('arcade-modal').classList.add('hidden');
  }

  // ---- BOOT ----
  document.addEventListener('DOMContentLoaded', () => {
    window.FirebaseSync.init();
    window.HomepageScene.init();
    initHeaderToggles();
    initMainMenu();
    initCharacterSelect();
    window.HubModes.init();
    window.HubWorld.init({
      initialPlayer: chosenFighter,
      onNavigate: (targetScreen) => showScreen(targetScreen)
    });
    window.HubWorld.stop(); // Start on protagonist chooser first
    showScreen('protagonist');

    window.FirebaseSync.subscribeMemories((ids) => {
      unlockedMemoryIds = ids || [];
      updateHomepageHUD();
    });
    window.FirebaseSync.subscribeSavedDates((list) => {
      savedDatesList = list || [];
      updateHomepageHUD();
    });
    window.FirebaseSync.subscribeDailyUpdates((list) => {
      dailyUpdatesList = list || [];
      updateHomepageHUD();
    });
    window.FirebaseSync.subscribeMessages((list) => {
      messagesList = list || [];
      updateHomepageHUD();
    });
    window.FirebaseSync.subscribeCoopMeta((meta) => {
      coopMeta = meta || { streakCount: 1, secretUnlocked: false };
      updateHomepageHUD();
    });
  });
})();
