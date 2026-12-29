/* ==========================================================================
   HUB-MODES.JS — Daily Update Board, Mystery Date Roulette & 16-Bit Love Inbox
   ========================================================================== */

(function () {
  const PAGE_BOOT_TS = Date.now();
  let activeIdentity = localStorage.getItem('love_fighter_identity') || 'him';
  let selectedMood = 'in_love';
  let selectedDateCategory = 'All';
  let customIdeas = [];
  let lastMessageCount = -1;
  let knownMessageIds = new Set();
  let popupTimer = null;
  let calendarEventsList = [];
  let calYear = new Date().getFullYear();
  let calMonth = new Date().getMonth();
  let selectedDateKey = formatDateKey(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
  let lastSleepYesIdx = -1;
  let lastSleepNoIdx = -1;

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function formatDateKey(y, mZero, d) {
    return `${y}-${pad2(mZero + 1)}-${pad2(d)}`;
  }

  function formatTimeAgo(ts) {
    if (!ts) return 'NONE YET';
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
    ['btn-home-msg-him', 'btn-inbox-him'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('active', activeIdentity === 'him');
    });
    ['btn-home-msg-her', 'btn-inbox-her'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('active', activeIdentity === 'her');
    });

    const cfg = window.STORY_CONFIG.CHARACTERS[activeIdentity];
    const pNum = activeIdentity === 'him' ? 'P1' : 'P2';
    document.getElementById('daily-posting-as').textContent = `${pNum} ${cfg.label}`;

    const inboxTag = document.getElementById('inbox-sending-as');
    inboxTag.textContent = `${pNum === 'P1' ? 'PLAYER 1' : 'PLAYER 2'} (${cfg.label})`;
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
      who.textContent = item.player === 'him' ? 'P1 BOODY:' : 'P2 KIDDO:';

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

  // ---- 2. 16-BIT LOVE INBOX & LIVE MESSAGE POPUP ----
  function showLiveMessagePopup(msg) {
    const popup = document.getElementById('live-msg-popup');
    if (!popup || !msg) return;

    const cfg = window.STORY_CONFIG.CHARACTERS[msg.player] || window.STORY_CONFIG.CHARACTERS.him;
    const senderEl = document.getElementById('live-msg-sender');
    const timeEl = document.getElementById('live-msg-time');
    const textEl = document.getElementById('live-msg-text');

    if (senderEl) {
      senderEl.textContent = `NEW MESSAGE FROM ${cfg.label} ♥`;
      senderEl.style.color = msg.player === 'her' ? '#FF4D79' : '#38E8FF';
    }
    if (timeEl) timeEl.textContent = formatClock(msg.createdAt) || 'JUST NOW';
    if (textEl) textEl.textContent = msg.text;

    popup.classList.remove('hidden');
    if (popupTimer) clearTimeout(popupTimer);
    popupTimer = setTimeout(() => {
      popup.classList.add('hidden');
    }, 7000);
  }

  function renderHomeRecentMessages(sorted) {
    const box = document.getElementById('home-msg-recent');
    if (!box) return;
    box.innerHTML = '';
    const recent = sorted.slice(-3);
    if (!recent.length) {
      box.innerHTML = '<div class="home-msg-empty">No messages yet. Say hi!</div>';
      return;
    }
    recent.forEach((m) => {
      const row = document.createElement('div');
      row.className = `home-msg-row from-${m.player}`;
      const cfg = window.STORY_CONFIG.CHARACTERS[m.player] || window.STORY_CONFIG.CHARACTERS.him;
      const who = document.createElement('strong');
      who.textContent = `${cfg.label}: `;
      who.style.color = m.player === 'her' ? '#FF4D79' : '#38E8FF';
      const txt = document.createElement('span');
      txt.textContent = m.text;
      const tm = document.createElement('small');
      tm.textContent = ` ${formatClock(m.createdAt)}`;
      tm.className = 'home-msg-tm';
      row.appendChild(who);
      row.appendChild(txt);
      row.appendChild(tm);
      box.appendChild(row);
    });
  }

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

    const homeMsgForm = document.getElementById('home-msg-form');
    if (homeMsgForm) {
      homeMsgForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = document.getElementById('home-msg-input');
        const text = input.value.trim();
        if (!text) return;
        await window.FirebaseSync.sendLoveMessage({ player: activeIdentity, text });
        window.AudioSFX.messageSent();
        input.value = '';
      });
    }

    ['btn-home-msg-him', 'btn-inbox-him'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('click', () => {
          window.AudioSFX.cursor();
          setIdentity('him');
        });
      }
    });
    ['btn-home-msg-her', 'btn-inbox-her'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('click', () => {
          window.AudioSFX.cursor();
          setIdentity('her');
        });
      }
    });

    const openInboxBtn = document.getElementById('btn-open-full-inbox');
    if (openInboxBtn) {
      openInboxBtn.addEventListener('click', () => {
        window.AudioSFX.confirm();
        if (window.ArcadeRouter) window.ArcadeRouter.showScreen('inbox');
      });
    }

    const popOpen = document.getElementById('btn-live-msg-open');
    const popClose = document.getElementById('btn-live-msg-close');
    const popBox = document.getElementById('live-msg-popup');
    if (popOpen) {
      popOpen.addEventListener('click', () => {
        window.AudioSFX.confirm();
        if (popBox) popBox.classList.add('hidden');
        if (window.ArcadeRouter) window.ArcadeRouter.showScreen('inbox');
      });
    }
    if (popClose) {
      popClose.addEventListener('click', () => {
        window.AudioSFX.cursor();
        if (popBox) popBox.classList.add('hidden');
      });
    }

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

    if (lastMessageCount >= 0) {
      const incoming = sorted.filter((m) => m && m.id && !knownMessageIds.has(m.id));
      const partnerMsg = incoming
        .reverse()
        .find((m) => m.player !== activeIdentity && (m.createdAt || 0) >= PAGE_BOOT_TS - 3000);
      if (partnerMsg) {
        window.AudioSFX.messageSent();
        showLiveMessagePopup(partnerMsg);
      }
    }
    knownMessageIds = new Set(sorted.map((m) => m.id).filter(Boolean));
    lastMessageCount = sorted.length;

    renderHomeRecentMessages(sorted);

    container.innerHTML = '';
    sorted.forEach((m) => {
      const bubble = document.createElement('div');
      bubble.className = `chat-msg from-${m.player}`;

      const meta = document.createElement('div');
      meta.className = 'chat-meta';

      const sender = document.createElement('span');
      sender.className = `chat-sender-${m.player}`;
      const cfg = window.STORY_CONFIG.CHARACTERS[m.player] || window.STORY_CONFIG.CHARACTERS.him;
      sender.textContent = cfg.label;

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
    initLoveInbox();
    initSharedCalendar();
    initSleepWidget();
    initLovedNoticedLog();
    initHeartbeatTap();
    initDoodleFridge();
  }

  // ---- 4. HOMEPAGE SHARED CALENDAR ----
  function renderCalendar() {
    const grid = document.getElementById('cal-grid');
    const monthLbl = document.getElementById('cal-month-label');
    if (!grid || !monthLbl) return;

    const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    monthLbl.textContent = `${monthNames[calMonth]} ${calYear}`;

    const specials = window.STORY_CONFIG.SPECIAL_CALENDAR_DATES || {};
    const firstDow = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const now = new Date();
    const todayKey = formatDateKey(now.getFullYear(), now.getMonth(), now.getDate());

    grid.innerHTML = '';
    for (let i = 0; i < firstDow; i++) {
      const pad = document.createElement('div');
      pad.className = 'cal-cell cal-pad';
      grid.appendChild(pad);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const key = formatDateKey(calYear, calMonth, day);
      const mmdd = `${pad2(calMonth + 1)}-${pad2(day)}`;
      const special = specials[mmdd];
      const dayEvents = calendarEventsList.filter((ev) => ev.dateKey === key);

      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'cal-cell';
      if (key === todayKey) cell.classList.add('is-today');
      if (key === selectedDateKey) cell.classList.add('is-selected');
      if (mmdd === '09-11') cell.classList.add('is-special-anniv');
      if (dayEvents.length > 0) cell.classList.add('has-events');

      const num = document.createElement('span');
      num.className = 'cal-day-num';
      num.textContent = String(day);
      cell.appendChild(num);

      const badgeRow = document.createElement('span');
      badgeRow.className = 'cal-day-badges';
      if (special) badgeRow.textContent += special.icon;
      if (dayEvents.length > 0) badgeRow.textContent += dayEvents[0].icon || '•';
      cell.appendChild(badgeRow);

      cell.addEventListener('click', () => {
        window.AudioSFX.cursor();
        selectedDateKey = key;
        renderCalendar();
      });

      grid.appendChild(cell);
    }

    renderSelectedCalendarDay();
  }

  function renderSelectedCalendarDay() {
    const labelEl = document.getElementById('cal-selected-date-label');
    const listEl = document.getElementById('cal-day-events-list');
    if (!labelEl || !listEl) return;

    const parts = selectedDateKey.split('-');
    const mmdd = `${parts[1]}-${parts[2]}`;
    const specials = window.STORY_CONFIG.SPECIAL_CALENDAR_DATES || {};
    const special = specials[mmdd];
    const dayEvents = calendarEventsList.filter((ev) => ev.dateKey === selectedDateKey);

    labelEl.textContent = `DATE: ${selectedDateKey}`;
    listEl.innerHTML = '';

    if (special) {
      const li = document.createElement('li');
      li.className = 'cal-ev-item is-special';
      li.innerHTML = `<span>${special.icon} <strong>${special.title}</strong> · ${special.note}</span>`;
      listEl.appendChild(li);
    }

    dayEvents.forEach((ev) => {
      const li = document.createElement('li');
      li.className = 'cal-ev-item';
      const txt = document.createElement('span');
      txt.textContent = `${ev.icon || '♥'} ${ev.title}${ev.note ? ' · ' + ev.note : ''}`;

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'pixel-btn pixel-btn-sm cal-ev-del';
      del.textContent = '✕';
      del.addEventListener('click', () => {
        window.AudioSFX.cancel();
        window.FirebaseSync.deleteCalendarEvent(ev.id);
      });

      li.appendChild(txt);
      li.appendChild(del);
      listEl.appendChild(li);
    });

    if (!special && dayEvents.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'cal-ev-empty';
      empty.textContent = 'No plans on this day yet. Add one below!';
      listEl.appendChild(empty);
    }
  }

  function initSharedCalendar() {
    const prevBtn = document.getElementById('btn-cal-prev');
    const nextBtn = document.getElementById('btn-cal-next');
    const todayBtn = document.getElementById('btn-cal-today');
    const form = document.getElementById('cal-event-form');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        window.AudioSFX.cursor();
        calMonth -= 1;
        if (calMonth < 0) {
          calMonth = 11;
          calYear -= 1;
        }
        renderCalendar();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        window.AudioSFX.cursor();
        calMonth += 1;
        if (calMonth > 11) {
          calMonth = 0;
          calYear += 1;
        }
        renderCalendar();
      });
    }
    if (todayBtn) {
      todayBtn.addEventListener('click', () => {
        window.AudioSFX.cursor();
        const now = new Date();
        calYear = now.getFullYear();
        calMonth = now.getMonth();
        selectedDateKey = formatDateKey(calYear, calMonth, now.getDate());
        renderCalendar();
      });
    }
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const titleEl = document.getElementById('cal-event-title');
        const noteEl = document.getElementById('cal-event-note');
        const iconEl = document.getElementById('cal-event-icon');
        const title = titleEl ? titleEl.value.trim() : '';
        if (!title) return;

        await window.FirebaseSync.addCalendarEvent({
          dateKey: selectedDateKey,
          title,
          note: noteEl ? noteEl.value.trim() : '',
          icon: iconEl ? iconEl.value : '♥',
          addedBy: activeIdentity
        });
        window.AudioSFX.confirm();
        if (titleEl) titleEl.value = '';
        if (noteEl) noteEl.value = '';
      });
    }

    window.FirebaseSync.subscribeCalendarEvents((list) => {
      calendarEventsList = list || [];
      renderCalendar();
    });
    renderCalendar();
  }

  // ---- 5. TOP CORNER "IS KIDDO SLEEPING?" WIDGET ----
  function pickRandomNonRepeat(arr, lastIdx) {
    if (!arr || !arr.length) return { idx: 0, text: '' };
    if (arr.length === 1) return { idx: 0, text: arr[0] };
    let idx = Math.floor(Math.random() * arr.length);
    if (idx === lastIdx) idx = (idx + 1) % arr.length;
    return { idx, text: arr[idx] };
  }

  function initSleepWidget() {
    const yesBtn = document.getElementById('btn-sleep-yes');
    const noBtn = document.getElementById('btn-sleep-no');
    const replyEl = document.getElementById('sleep-widget-reply');
    if (!yesBtn || !noBtn || !replyEl) return;

    const showReply = (text, tone) => {
      replyEl.textContent = text;
      replyEl.classList.remove('is-yes', 'is-no', 'pop');
      void replyEl.offsetWidth;
      replyEl.classList.add(tone, 'pop');
    };

    yesBtn.addEventListener('click', () => {
      const cfg = window.STORY_CONFIG.SLEEP_WIDGET || {};
      const pick = pickRandomNonRepeat(cfg.yesMessages, lastSleepYesIdx);
      lastSleepYesIdx = pick.idx;
      window.AudioSFX.cursor();
      showReply(pick.text, 'is-yes');
    });

    noBtn.addEventListener('click', () => {
      const cfg = window.STORY_CONFIG.SLEEP_WIDGET || {};
      const pick = pickRandomNonRepeat(cfg.noMessages, lastSleepNoIdx);
      lastSleepNoIdx = pick.idx;
      window.AudioSFX.confirm();
      showReply(pick.text, 'is-no');
    });
  }

  // ---- 6. "THINGS I LOVED & NOTICED TODAY" LOG ----
  let lovedNoticedAuthor = 'her';

  function formatPrettyDate(dateStr, createdAt) {
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    if (dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      const [y, m, d] = dateStr.split('-').map(Number);
      if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
        return `${months[m - 1]} ${d}, ${y}`;
      }
    }
    if (createdAt) {
      const dt = new Date(createdAt);
      return `${months[dt.getMonth()]} ${dt.getDate()}, ${dt.getFullYear()}`;
    }
    return 'TODAY';
  }

  function getTodayLocalDateStr() {
    const now = new Date();
    return formatDateKey(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function initLovedNoticedLog() {
    const btnHer = document.getElementById('btn-loved-her');
    const btnHim = document.getElementById('btn-loved-him');
    const form = document.getElementById('loved-noticed-form');
    const dateInput = document.getElementById('loved-noticed-date');

    if (dateInput) {
      dateInput.value = getTodayLocalDateStr();
    }

    const updateAuthorUI = () => {
      if (btnHer) btnHer.classList.toggle('active', lovedNoticedAuthor === 'her');
      if (btnHim) btnHim.classList.toggle('active', lovedNoticedAuthor === 'him');
    };
    updateAuthorUI();

    if (btnHer) {
      btnHer.addEventListener('click', () => {
        window.AudioSFX.cursor();
        lovedNoticedAuthor = 'her';
        updateAuthorUI();
      });
    }
    if (btnHim) {
      btnHim.addEventListener('click', () => {
        window.AudioSFX.cursor();
        lovedNoticedAuthor = 'him';
        updateAuthorUI();
      });
    }

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const textInput = document.getElementById('loved-noticed-input');
        const text = textInput ? textInput.value.trim() : '';
        if (!text) return;
        const dateVal = (dateInput && dateInput.value) ? dateInput.value : getTodayLocalDateStr();
        await window.FirebaseSync.addLovedNoticed({
          player: lovedNoticedAuthor,
          date: dateVal,
          text
        });
        window.AudioSFX.confirm();
        if (textInput) textInput.value = '';
      });
    }

    if (window.FirebaseSync && window.FirebaseSync.subscribeLovedNoticed) {
      window.FirebaseSync.subscribeLovedNoticed(renderLovedNoticed);
    }
  }

  function renderLovedNoticed(syncedItems) {
    const latestBox = document.getElementById('loved-noticed-latest');
    const archiveList = document.getElementById('loved-noticed-archive');
    const countEl = document.getElementById('loved-noticed-count');
    if (!latestBox || !archiveList) return;

    const liveList = Array.isArray(syncedItems) ? syncedItems : [];
    const seenIds = new Set(liveList.map((item) => item && item.id).filter(Boolean));

    // When connected to live Firestore, merge any story-config.js seed entries not yet in Firestore
    // so editing LOVED_NOTICED_SEEDS in story-config.js always appears cleanly.
    const merged = [...liveList];
    if (window.FirebaseSync && window.FirebaseSync.isLive()) {
      const seeds = (window.STORY_CONFIG && Array.isArray(window.STORY_CONFIG.LOVED_NOTICED_SEEDS))
        ? window.STORY_CONFIG.LOVED_NOTICED_SEEDS
        : [];
      seeds.forEach((s, idx) => {
        const sid = s.id || `seed-loved-${idx + 1}`;
        if (!seenIds.has(sid) && s.text) {
          const parsed = s.date ? Date.parse(`${s.date}T12:00:00`) : 0;
          merged.push({
            id: sid,
            player: s.player === 'him' ? 'him' : 'her',
            date: s.date || '',
            text: s.text,
            createdAt: Number.isNaN(parsed) ? 0 : parsed,
            isConfigSeed: true
          });
        }
      });
    }

    const sorted = merged
      .filter((item) => item && item.text)
      .sort((a, b) => {
        const dateCmp = String(b.date || '').localeCompare(String(a.date || ''));
        if (dateCmp !== 0) return dateCmp;
        return (b.createdAt || 0) - (a.createdAt || 0);
      });

    if (countEl) {
      countEl.textContent = `${sorted.length} TOTAL`;
    }

    latestBox.innerHTML = '';
    archiveList.innerHTML = '';

    if (sorted.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'loved-empty';
      empty.textContent = 'No notes yet. Add the first thing you noticed & loved today ♥';
      latestBox.appendChild(empty);
      return;
    }

    // 1. Prominent Latest Entry Spotlight
    const latest = sorted[0];
    const latestWho = latest.player === 'him' ? 'BOODY' : 'KIDDO';
    const latestHead = document.createElement('div');
    latestHead.className = 'loved-latest-head';

    const badge = document.createElement('span');
    badge.className = 'loved-latest-badge';
    badge.textContent = '★ LATEST';

    const meta = document.createElement('span');
    meta.className = `loved-author-tag is-${latest.player}`;
    meta.textContent = `${latestWho} · ${formatPrettyDate(latest.date, latest.createdAt)}`;

    latestHead.appendChild(badge);
    latestHead.appendChild(meta);

    const latestText = document.createElement('p');
    latestText.className = 'loved-latest-text';
    latestText.textContent = `“${latest.text}”`;

    latestBox.className = `loved-latest-card is-${latest.player}`;
    latestBox.appendChild(latestHead);
    latestBox.appendChild(latestText);

    // 2. Scrollable Archive Below
    const older = sorted.slice(1);
    if (older.length === 0) {
      const li = document.createElement('li');
      li.className = 'loved-archive-empty';
      li.textContent = 'Post more moments to build your shared archive ♥';
      archiveList.appendChild(li);
      return;
    }

    older.forEach((entry) => {
      const li = document.createElement('li');
      li.className = `loved-archive-item is-${entry.player}`;

      const topRow = document.createElement('div');
      topRow.className = 'loved-archive-meta';

      const who = document.createElement('span');
      who.className = `loved-author-pill is-${entry.player}`;
      who.textContent = entry.player === 'him' ? 'BOODY' : 'KIDDO';

      const dt = document.createElement('span');
      dt.className = 'loved-archive-date';
      dt.textContent = formatPrettyDate(entry.date, entry.createdAt);

      topRow.appendChild(who);
      topRow.appendChild(dt);

      if (!entry.isConfigSeed && entry.id) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'loved-del-btn';
        delBtn.title = 'Remove entry';
        delBtn.textContent = '✕';
        delBtn.addEventListener('click', () => {
          window.AudioSFX.cancel();
          window.FirebaseSync.deleteLovedNoticed(entry.id);
        });
        topRow.appendChild(delBtn);
      }

      const body = document.createElement('div');
      body.className = 'loved-archive-text';
      body.textContent = entry.text;

      li.appendChild(topRow);
      li.appendChild(body);
      archiveList.appendChild(li);
    });
  }

  // ---- 7. LIVE HEARTBEAT TAP ("THINKING OF YOU" REAL-TIME PULSE) ----
  let lastHeartbeatSeenId = null;
  let heartbeatInitialized = false;
  let heartbeatToastTimer = null;

  function triggerHeartbeatShower(senderId, isRemote) {
    const layer = document.getElementById('heartbeat-burst-layer');
    if (layer) {
      const colors = senderId === 'her'
        ? ['#FF4D79', '#FFD13B', '#FF8FB1', '#FFF6E5']
        : ['#38E8FF', '#FF4D79', '#FFD13B', '#FFF6E5'];
      for (let i = 0; i < 18; i++) {
        const heart = document.createElement('span');
        heart.className = 'hb-float-heart';
        heart.textContent = i % 4 === 0 ? '★' : '♥';
        heart.style.left = `${8 + Math.random() * 84}%`;
        heart.style.color = colors[i % colors.length];
        heart.style.fontSize = `${14 + Math.floor(Math.random() * 14)}px`;
        heart.style.animationDelay = `${(Math.random() * 0.45).toFixed(2)}s`;
        heart.style.animationDuration = `${(1.8 + Math.random() * 1.1).toFixed(2)}s`;
        layer.appendChild(heart);
        setTimeout(() => heart.remove(), 3200);
      }
    }

    if (window.AudioSFX && window.AudioSFX.heartbeat) {
      window.AudioSFX.heartbeat();
    }

    try {
      if (navigator.vibrate) {
        navigator.vibrate(isRemote ? [90, 70, 140, 70, 90] : [65, 55, 110]);
      }
    } catch (_) {}

    const toast = document.getElementById('heartbeat-toast');
    if (toast) {
      const who = senderId === 'her' ? 'KIDDO' : 'BOODY';
      toast.textContent = isRemote
        ? `♥ ${who} SENT A HEARTBEAT · THINKING OF YOU! ♥`
        : `♥ HEARTBEAT SENT FROM ${who}! ♥`;
      toast.classList.remove('hidden', 'from-him', 'from-her');
      toast.classList.add(senderId === 'her' ? 'from-her' : 'from-him');
      if (heartbeatToastTimer) clearTimeout(heartbeatToastTimer);
      heartbeatToastTimer = setTimeout(() => {
        toast.classList.add('hidden');
      }, 4200);
    }
  }

  function initHeartbeatTap() {
    const btn = document.getElementById('btn-heartbeat-tap');
    const statusEl = document.getElementById('heartbeat-status');
    if (!btn) return;

    btn.addEventListener('click', async () => {
      btn.classList.remove('pulsing');
      void btn.offsetWidth;
      btn.classList.add('pulsing');
      triggerHeartbeatShower(activeIdentity, false);
      if (window.FirebaseSync && window.FirebaseSync.sendHeartbeat) {
        const res = await window.FirebaseSync.sendHeartbeat({ player: activeIdentity });
        if (res && res.id) lastHeartbeatSeenId = res.id;
      }
    });

    if (window.FirebaseSync && window.FirebaseSync.subscribeHeartbeats) {
      window.FirebaseSync.subscribeHeartbeats((list) => {
        const sorted = [...(list || [])].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        const latest = sorted[0];

        if (statusEl) {
          if (latest) {
            const who = latest.player === 'her' ? 'KIDDO' : 'BOODY';
            statusEl.textContent = `LAST: ${who} · ${formatTimeAgo(latest.createdAt)}`;
          } else {
            statusEl.textContent = 'TAP TO SEND A LIVE PULSE ♥';
          }
        }

        if (latest && latest.id) {
          if (
            heartbeatInitialized &&
            latest.id !== lastHeartbeatSeenId &&
            latest.player !== activeIdentity &&
            (latest.createdAt || 0) >= PAGE_BOOT_TS - 3000
          ) {
            triggerHeartbeatShower(latest.player, true);
          }
          lastHeartbeatSeenId = latest.id;
        }
        heartbeatInitialized = true;
      });
    }
  }

  // ---- 8. PIXEL FRIDGE-MAGNET DOODLE PAD (16x16 REAL-TIME CANVAS) ----
  const DOODLE_GRID = 16;
  const DOODLE_PALETTE = [
    { key: '1', name: 'Hot Pink', color: '#FF4D79' },
    { key: '2', name: 'Cyan', color: '#38E8FF' },
    { key: '3', name: 'Gold', color: '#FFD13B' },
    { key: '4', name: 'Cream', color: '#FFF6E5' },
    { key: '5', name: 'Coral', color: '#F08A5D' },
    { key: '6', name: 'Mint', color: '#38e57c' },
    { key: '7', name: 'Lavender', color: '#a29bfe' },
    { key: '8', name: 'Coffee', color: '#8B5A3C' },
    { key: '9', name: 'Ink', color: '#12101E' },
    { key: '.', name: 'Eraser', color: '' }
  ];
  const DOODLE_COLOR_MAP = Object.fromEntries(DOODLE_PALETTE.map((c) => [c.key, c.color]));

  let doodleBuffer = new Array(DOODLE_GRID * DOODLE_GRID).fill('.');
  let selectedDoodleColor = '1';
  let doodleDrawing = false;

  function renderPixelGridToCanvas(canvas, pixelStr, showGridLines) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const w = canvas.width;
    const h = canvas.height;
    const cell = w / DOODLE_GRID;

    ctx.fillStyle = '#0D0B1A';
    ctx.fillRect(0, 0, w, h);

    if (showGridLines) {
      ctx.fillStyle = 'rgba(86, 75, 138, 0.22)';
      for (let i = 1; i < DOODLE_GRID; i++) {
        ctx.fillRect(Math.round(i * cell), 0, 1, h);
        ctx.fillRect(0, Math.round(i * cell), w, 1);
      }
    }

    if (!pixelStr) return;
    for (let i = 0; i < DOODLE_GRID * DOODLE_GRID && i < pixelStr.length; i++) {
      const ch = pixelStr[i];
      const col = DOODLE_COLOR_MAP[ch];
      if (!col) continue;
      const gx = i % DOODLE_GRID;
      const gy = Math.floor(i / DOODLE_GRID);
      ctx.fillStyle = col;
      ctx.fillRect(Math.floor(gx * cell), Math.floor(gy * cell), Math.ceil(cell), Math.ceil(cell));
    }
  }

  function initDoodleFridge() {
    const drawCanvas = document.getElementById('doodle-draw-canvas');
    const paletteBox = document.getElementById('doodle-palette');
    const clearBtn = document.getElementById('btn-doodle-clear');
    const form = document.getElementById('doodle-pin-form');
    if (!drawCanvas || !paletteBox) return;

    const repaintEditor = () => {
      renderPixelGridToCanvas(drawCanvas, doodleBuffer.join(''), true);
    };

    // Build palette swatches
    paletteBox.innerHTML = '';
    DOODLE_PALETTE.forEach((sw) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `doodle-swatch ${sw.key === selectedDoodleColor ? 'active' : ''} ${sw.key === '.' ? 'is-eraser' : ''}`;
      b.title = sw.name;
      b.dataset.key = sw.key;
      if (sw.color) {
        b.style.background = sw.color;
      } else {
        b.textContent = '✕';
      }
      b.addEventListener('click', () => {
        window.AudioSFX.cursor();
        selectedDoodleColor = sw.key;
        paletteBox.querySelectorAll('.doodle-swatch').forEach((el) =>
          el.classList.toggle('active', el.dataset.key === selectedDoodleColor)
        );
      });
      paletteBox.appendChild(b);
    });

    const paintFromPointer = (ev) => {
      const rect = drawCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const gx = Math.floor(((ev.clientX - rect.left) / rect.width) * DOODLE_GRID);
      const gy = Math.floor(((ev.clientY - rect.top) / rect.height) * DOODLE_GRID);
      if (gx < 0 || gx >= DOODLE_GRID || gy < 0 || gy >= DOODLE_GRID) return;
      const idx = gy * DOODLE_GRID + gx;
      if (doodleBuffer[idx] !== selectedDoodleColor) {
        doodleBuffer[idx] = selectedDoodleColor;
        repaintEditor();
      }
    };

    drawCanvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      doodleDrawing = true;
      try { drawCanvas.setPointerCapture(e.pointerId); } catch (_) {}
      paintFromPointer(e);
    });
    drawCanvas.addEventListener('pointermove', (e) => {
      if (!doodleDrawing) return;
      e.preventDefault();
      paintFromPointer(e);
    });
    const stopDrawing = () => { doodleDrawing = false; };
    drawCanvas.addEventListener('pointerup', stopDrawing);
    drawCanvas.addEventListener('pointercancel', stopDrawing);
    drawCanvas.addEventListener('pointerleave', stopDrawing);

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        window.AudioSFX.cancel();
        doodleBuffer.fill('.');
        repaintEditor();
      });
    }

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const pixels = doodleBuffer.join('');
        if (!/[^.]/.test(pixels)) {
          window.AudioSFX.cancel();
          return;
        }
        const captionInput = document.getElementById('doodle-caption-input');
        const caption = captionInput ? captionInput.value.trim() : '';
        if (window.FirebaseSync && window.FirebaseSync.pinDoodle) {
          await window.FirebaseSync.pinDoodle({
            player: activeIdentity,
            caption,
            pixels
          });
        }
        window.AudioSFX.confirm();
        if (captionInput) captionInput.value = '';
      });
    }

    repaintEditor();

    if (window.FirebaseSync && window.FirebaseSync.subscribeDoodles) {
      window.FirebaseSync.subscribeDoodles((list) => {
        renderPinnedDoodles(list, repaintEditor);
      });
    }
  }

  function renderPinnedDoodles(list, repaintEditor) {
    const featuredCanvas = document.getElementById('doodle-featured-canvas');
    const featuredMeta = document.getElementById('doodle-featured-meta');
    const featuredCaption = document.getElementById('doodle-featured-caption');
    const gallery = document.getElementById('doodle-mini-gallery');
    if (!featuredCanvas || !gallery) return;

    const sorted = [...(list || [])].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const latest = sorted[0];

    if (!latest) {
      renderPixelGridToCanvas(featuredCanvas, '', true);
      if (featuredMeta) featuredMeta.textContent = 'FRIDGE EMPTY · DRAW ONE!';
      if (featuredCaption) featuredCaption.textContent = 'Pin your first 16-bit magnet ♥';
      gallery.innerHTML = '';
      return;
    }

    const who = latest.player === 'her' ? 'KIDDO' : 'BOODY';
    renderPixelGridToCanvas(featuredCanvas, latest.pixels, false);
    if (featuredMeta) {
      featuredMeta.textContent = `BY ${who} · ${formatTimeAgo(latest.createdAt)}`;
      featuredMeta.className = `doodle-featured-meta is-${latest.player}`;
    }
    if (featuredCaption) {
      featuredCaption.textContent = latest.caption ? `“${latest.caption}”` : 'Pinned on our fridge ♥';
    }

    gallery.innerHTML = '';
    sorted.slice(0, 8).forEach((item) => {
      const wrap = document.createElement('div');
      wrap.className = `doodle-thumb-wrap is-${item.player}`;
      wrap.title = `${item.player === 'her' ? 'KIDDO' : 'BOODY'}${item.caption ? ': ' + item.caption : ''} (click to load into editor)`;

      const thumb = document.createElement('canvas');
      thumb.width = 48;
      thumb.height = 48;
      thumb.className = 'doodle-thumb-canvas';
      renderPixelGridToCanvas(thumb, item.pixels, false);

      thumb.addEventListener('click', () => {
        window.AudioSFX.cursor();
        if (item.pixels && item.pixels.length === DOODLE_GRID * DOODLE_GRID) {
          doodleBuffer = item.pixels.split('');
          if (repaintEditor) repaintEditor();
        }
      });

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'doodle-thumb-del';
      del.title = 'Remove magnet';
      del.textContent = '✕';
      del.addEventListener('click', (ev) => {
        ev.stopPropagation();
        window.AudioSFX.cancel();
        if (window.FirebaseSync && window.FirebaseSync.deleteDoodle) {
          window.FirebaseSync.deleteDoodle(item.id);
        }
      });

      wrap.appendChild(thumb);
      wrap.appendChild(del);
      gallery.appendChild(wrap);
    });
  }

  window.HubModes = {
    init,
    setIdentity
  };
})();
