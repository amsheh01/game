/* ==========================================================================
   APP.JS — Main Arcade Controller, Screen Router, Character Select & Modals
   ========================================================================== */

(function () {
  let currentScreen = 'menu';
  let chosenFighter = 'him';
  let chosenStageIdx = 0;
  let unlockedMemoryIds = [];
  let previewAnimId = null;
  let previewTick = 0;
  let touchPadMode = 'auto'; // 'auto' | 'on' | 'off'

  const SCREENS = ['menu', 'select', 'vs', 'fight', 'memories', 'daily', 'dates', 'inbox'];

  function showScreen(name) {
    if (currentScreen === 'fight' && name !== 'fight') {
      window.FighterEngine.stop();
    }
    if (currentScreen === 'select' && name !== 'select') {
      stopSelectPreviews();
    }

    currentScreen = name;
    SCREENS.forEach((s) => {
      const el = document.getElementById(`screen-${s}`);
      if (el) el.classList.toggle('active', s === name);
    });

    const homeBtn = document.getElementById('btn-home');
    homeBtn.classList.toggle('hidden', name === 'menu');

    if (name === 'select') {
      startSelectPreviews();
      updateCharacterDossier();
    } else if (name === 'memories') {
      renderMemoriesGallery();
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

  // ---- MEMORY CARDS GALLERY ----
  function renderMemoriesGallery() {
    const grid = document.getElementById('memories-grid');
    grid.innerHTML = '';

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
          <p class="memory-desc">Win Stage ${st.number} in Storyline Arcade Mode to unlock this Memory Card!</p>
        `;
      }
      grid.appendChild(card);
    });
  }

  // ---- CONTROLS / MOVE LIST MODAL ----
  function openControlsModal() {
    const body = document.getElementById('modal-body');
    body.innerHTML = `
      <p>Authentic 6-button Street Fighter II controls (Keyboard &amp; Touch Pad):</p>
      <table class="move-table">
        <tr><td>MOVE / JUMP / CROUCH</td><td>Arrow Keys or W A S D</td></tr>
        <tr><td>BLOCK ATTACKS</td><td>Hold BACK (away from opponent)</td></tr>
        <tr><td>LIGHT / MED / HEAVY PUNCH</td><td>U / I / O</td></tr>
        <tr><td>LIGHT / MED / HEAVY KICK</td><td>J / K / L</td></tr>
        <tr><td>CROUCH SWEEP</td><td>Down + J / K / L</td></tr>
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
    initHeaderToggles();
    initMainMenu();
    initCharacterSelect();
    window.HubModes.init();

    window.FirebaseSync.subscribeMemories((ids) => {
      unlockedMemoryIds = ids || [];
      const total = window.STORY_CONFIG.STORY_STAGES.length;
      document.getElementById('menu-memory-count').textContent = `${unlockedMemoryIds.length}/${total}`;
      if (currentScreen === 'memories') renderMemoriesGallery();
    });
  });
})();
