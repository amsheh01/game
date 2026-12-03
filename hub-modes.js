/* ==========================================================================
   HUB-MODES.JS — Daily Update Board, Mystery Date Roulette & 16-Bit Love Inbox
   ========================================================================== */

(function () {
  let activeIdentity = localStorage.getItem('love_fighter_identity') || 'him';
  let selectedMood = 'in_love';
  let selectedDateCategory = 'All';
  let customIdeas = [];
  let currentRolledDate = null;
  let spinning = false;
  let lastMessageCount = -1;

  function formatTimeAgo(ts) {
    if (!ts) return '—';
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return 'JUST NOW';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}M AGO`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}H AGO`;
    const d = new Date(ts);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  function formatClock(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function setIdentity(player) {
    activeIdentity = player === 'her' ? 'her' : 'him';
    localStorage.setItem('love_fighter_identity', activeIdentity);

    document.getElementById('btn-identity-him').classList.toggle('active', activeIdentity === 'him');
    document.getElementById('btn-identity-her').classList.toggle('active', activeIdentity === 'her');

    const cfg = window.STORY_CONFIG.CHARACTERS[activeIdentity];
    const pNum = activeIdentity === 'him' ? 'P1' : 'P2';
    document.getElementById('daily-posting-as').textContent = `${pNum} ${cfg.label} (${cfg.displayName})`;

    const inboxTag = document.getElementById('inbox-sending-as');
    inboxTag.textContent = `${pNum === 'P1' ? 'PLAYER 1' : 'PLAYER 2'} (${cfg.label} · ${cfg.displayName})`;
    inboxTag.className = activeIdentity === 'him' ? 'tag-p1' : 'tag-p2';
  }

  // ---- 1. DAILY UPDATE BOARD ----
  function initDailyBoard() {
    window.PixelSprites.drawPortrait(document.getElementById('daily-portrait-him'), 'him');
    window.PixelSprites.drawPortrait(document.getElementById('daily-portrait-her'), 'her');

    document.getElementById('daily-name-him').textContent = window.STORY_CONFIG.CHARACTERS.him.displayName;
    document.getElementById('daily-name-her').textContent = window.STORY_CONFIG.CHARACTERS.her.displayName;

    // Build Mood Picker
    const picker = document.getElementById('mood-picker');
    picker.innerHTML = '';
    window.STORY_CONFIG.MOOD_ICONS.forEach((m) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `mood-option ${m.id === selectedMood ? 'selected' : ''}`;
      btn.dataset.mood = m.id;

      const c = document.createElement('canvas');
      c.width = 24;
      c.height = 24;
      c.className = 'mood-pixel-canvas';
      window.PixelSprites.drawMoodIcon(c, m.id);

      const lbl = document.createElement('span');
      lbl.textContent = m.label;

      btn.appendChild(c);
      btn.appendChild(lbl);
      btn.addEventListener('click', () => {
        window.AudioSFX.cursor();
        selectedMood = m.id;
        picker.querySelectorAll('.mood-option').forEach((b) =>
          b.classList.toggle('selected', b.dataset.mood === selectedMood)
        );
      });
      picker.appendChild(btn);
    });

    document.getElementById('daily-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('daily-input');
      const text = input.value.trim();
      if (!text) return;
      await window.FirebaseSync.postDailyUpdate({
        player: activeIdentity,
        mood: selectedMood,
        text
      });
      window.AudioSFX.confirm();
      input.value = '';
    });

    window.FirebaseSync.subscribeDailyUpdates(renderDailyUpdates);
  }

  function renderDailyUpdates(updates) {
    const sorted = [...updates].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const latestHim = sorted.find((u) => u.player === 'him');
    const latestHer = sorted.find((u) => u.player === 'her');

    renderPlayerCard('him', latestHim);
    renderPlayerCard('her', latestHer);

    const hist = document.getElementById('daily-history-list');
    hist.innerHTML = '';
    sorted.slice(0, 10).forEach((item) => {
      const li = document.createElement('li');
      li.className = `daily-history-item is-${item.player}`;

      const moodObj = window.STORY_CONFIG.MOOD_ICONS.find((m) => m.id === item.mood) || window.STORY_CONFIG.MOOD_ICONS[0];
      const c = document.createElement('canvas');
      c.width = 24;
      c.height = 24;
      c.className = 'mood-pixel-canvas';
      window.PixelSprites.drawMoodIcon(c, moodObj.id);

      const who = document.createElement('span');
      who.className = 'hist-who';
      who.textContent = item.player === 'him' ? 'P1 HIM:' : 'P2 HER:';

      const msg = document.createElement('span');
      msg.textContent = item.text;

      const tm = document.createElement('span');
      tm.className = 'hist-time';
      tm.textContent = formatTimeAgo(item.createdAt);

      li.appendChild(c);
      li.appendChild(who);
      li.appendChild(msg);
      li.appendChild(tm);
      hist.appendChild(li);
    });
  }

  function renderPlayerCard(who, entry) {
    const moodBox = document.getElementById(`daily-mood-${who}`);
    const textEl = document.getElementById(`daily-text-${who}`);
    const timeEl = document.getElementById(`daily-time-${who}`);
    moodBox.innerHTML = '';

    if (!entry) {
      textEl.textContent = 'No status posted yet!';
      timeEl.textContent = 'WAITING...';
      return;
    }

    const moodObj = window.STORY_CONFIG.MOOD_ICONS.find((m) => m.id === entry.mood) || window.STORY_CONFIG.MOOD_ICONS[0];
    const c = document.createElement('canvas');
    c.width = 24;
    c.height = 24;
    c.className = 'mood-pixel-canvas';
    window.PixelSprites.drawMoodIcon(c, moodObj.id);

    const lbl = document.createElement('span');
    lbl.textContent = moodObj.label;

    moodBox.appendChild(c);
    moodBox.appendChild(lbl);
    textEl.textContent = entry.text;
    timeEl.textContent = formatTimeAgo(entry.createdAt);
  }

  // ---- 2. RANDOM DATES GENERATOR ----
  function initDatesGenerator() {
    const tabs = document.getElementById('date-category-tabs');
    tabs.querySelectorAll('.cat-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.AudioSFX.cursor();
        selectedDateCategory = btn.dataset.cat;
        tabs.querySelectorAll('.cat-tab').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    document.getElementById('btn-spin-date').addEventListener('click', spinDateRoulette);

    document.getElementById('btn-accept-date').addEventListener('click', async () => {
      if (!currentRolledDate) return;
      await window.FirebaseSync.saveAcceptedDate(currentRolledDate);
      window.AudioSFX.confirm();
      document.getElementById('btn-accept-date').classList.add('hidden');
      document.getElementById('slot-desc').textContent = '★ SAVED TO UPCOMING DATES! ★';
    });

    document.getElementById('custom-date-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const cat = document.getElementById('custom-date-cat').value;
      const input = document.getElementById('custom-date-input');
      const title = input.value.trim();
      if (!title) return;
      await window.FirebaseSync.addCustomDateIdea({ category: cat, title });
      window.AudioSFX.confirm();
      input.value = '';
      document.getElementById('slot-desc').textContent = `Added "${title}" (${cat}) to the Roulette pool!`;
    });

    window.FirebaseSync.subscribeCustomIdeas((ideas) => {
      customIdeas = ideas || [];
    });
    window.FirebaseSync.subscribeSavedDates(renderSavedDates);
  }

  function getDatePool() {
    const combined = [...customIdeas, ...window.STORY_CONFIG.DEFAULT_DATE_IDEAS];
    if (selectedDateCategory === 'All') return combined;
    return combined.filter((d) => d.category === selectedDateCategory);
  }

  function spinDateRoulette() {
    if (spinning) return;
    const pool = getDatePool();
    if (!pool.length) return;

    spinning = true;
    const slotWindow = document.getElementById('slot-window');
    const reelCat = document.getElementById('slot-reel-cat');
    const reelTitle = document.getElementById('slot-reel-title');
    const descEl = document.getElementById('slot-desc');
    const acceptBtn = document.getElementById('btn-accept-date');

    acceptBtn.classList.add('hidden');
    slotWindow.classList.add('spinning');
    descEl.textContent = 'ROLLING MYSTERY STAGE...';

    let step = 0;
    const totalSteps = 16;

    function tickRoll() {
      const sample = pool[Math.floor(Math.random() * pool.length)];
      reelCat.textContent = sample.category.toUpperCase();
      reelTitle.textContent = sample.title;
      window.AudioSFX.slotTick();
      step += 1;

      if (step < totalSteps) {
        const delay = 55 + step * 14;
        setTimeout(tickRoll, delay);
      } else {
        const winner = pool[Math.floor(Math.random() * pool.length)];
        currentRolledDate = winner;
        reelCat.textContent = `★ ${winner.category.toUpperCase()} ★`;
        reelTitle.textContent = winner.title;
        descEl.textContent = winner.desc || 'Custom date idea!';
        slotWindow.classList.remove('spinning');
        acceptBtn.classList.remove('hidden');
        window.AudioSFX.slotWin();
        spinning = false;
      }
    }

    tickRoll();
  }

  function renderSavedDates(list) {
    const ul = document.getElementById('saved-dates-list');
    document.getElementById('saved-dates-count').textContent = String(list.length);
    ul.innerHTML = '';

    if (list.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'saved-date-item';
      empty.textContent = 'No upcoming dates saved yet. Spin the Mystery Wheel!';
      ul.appendChild(empty);
      return;
    }

    list.forEach((item) => {
      const li = document.createElement('li');
      li.className = `saved-date-item ${item.done ? 'done' : ''}`;

      const info = document.createElement('div');
      const cat = document.createElement('span');
      cat.className = 'saved-date-cat';
      cat.textContent = item.category.toUpperCase();

      const title = document.createElement('div');
      title.className = 'saved-date-title';
      title.textContent = item.title;

      info.appendChild(cat);
      info.appendChild(title);

      const btns = document.createElement('div');
      btns.className = 'saved-date-btns';

      const doneBtn = document.createElement('button');
      doneBtn.type = 'button';
      doneBtn.className = 'pixel-btn pixel-btn-xs';
      doneBtn.textContent = item.done ? 'UNDO' : '✓';
      doneBtn.title = item.done ? 'Mark incomplete' : 'Mark date completed';
      doneBtn.addEventListener('click', () => {
        window.AudioSFX.confirm();
        window.FirebaseSync.toggleSavedDateDone(item.id, item.done);
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'pixel-btn pixel-btn-xs';
      delBtn.textContent = '✕';
      delBtn.title = 'Remove date';
      delBtn.addEventListener('click', () => {
        window.AudioSFX.cancel();
        window.FirebaseSync.deleteSavedDate(item.id);
      });

      btns.appendChild(doneBtn);
      btns.appendChild(delBtn);

      li.appendChild(info);
      li.appendChild(btns);
      ul.appendChild(li);
    });
  }

  // ---- 3. 16-BIT LOVE INBOX ----
  function initLoveInbox() {
    document.getElementById('inbox-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('inbox-input');
      const text = input.value.trim();
      if (!text) return;
      await window.FirebaseSync.sendLoveMessage({ player: activeIdentity, text });
      window.AudioSFX.messageSent();
      input.value = '';
    });

    document.querySelectorAll('.emote-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const text = btn.dataset.emote;
        await window.FirebaseSync.sendLoveMessage({ player: activeIdentity, text });
        window.AudioSFX.messageSent();
      });
    });

    window.FirebaseSync.subscribeMessages(renderMessages);
  }

  function renderMessages(messages) {
    const container = document.getElementById('inbox-messages');
    const sorted = [...messages].sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));

    if (lastMessageCount >= 0 && sorted.length > lastMessageCount) {
      const newest = sorted[sorted.length - 1];
      if (newest && newest.player !== activeIdentity) {
        window.AudioSFX.messageSent();
      }
    }
    lastMessageCount = sorted.length;

    container.innerHTML = '';
    sorted.forEach((m) => {
      const bubble = document.createElement('div');
      bubble.className = `chat-msg from-${m.player}`;

      const meta = document.createElement('div');
      meta.className = 'chat-meta';

      const sender = document.createElement('span');
      sender.className = `chat-sender-${m.player}`;
      const cfg = window.STORY_CONFIG.CHARACTERS[m.player] || window.STORY_CONFIG.CHARACTERS.him;
      sender.textContent = m.player === 'him'
        ? `PLAYER 1 · ${cfg.displayName}`
        : `PLAYER 2 · ${cfg.displayName}`;

      const tm = document.createElement('span');
      tm.className = 'chat-time';
      tm.textContent = formatClock(m.createdAt);

      meta.appendChild(sender);
      meta.appendChild(tm);

      const txt = document.createElement('div');
      txt.className = 'chat-text';
      txt.textContent = m.text;

      bubble.appendChild(meta);
      bubble.appendChild(txt);
      container.appendChild(bubble);
    });

    container.scrollTop = container.scrollHeight;
  }

  function init() {
    setIdentity(activeIdentity);
    document.getElementById('btn-identity-him').addEventListener('click', () => {
      window.AudioSFX.cursor();
      setIdentity('him');
    });
    document.getElementById('btn-identity-her').addEventListener('click', () => {
      window.AudioSFX.cursor();
      setIdentity('her');
    });

    initDailyBoard();
    initDatesGenerator();
    initLoveInbox();
  }

  window.HubModes = {
    init,
    setIdentity
  };
})();
