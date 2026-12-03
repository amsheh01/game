/* ==========================================================================
   FIREBASE-SYNC.JS — Real-Time Firestore v13.4.0 Sync + localStorage Fallback
   ==========================================================================
   Uses Firebase SDK v13.4.0 Modular CDN imports (no npm/build step required)
   with automatic localStorage + BroadcastChannel fallback if offline.
   ========================================================================== */

(function () {
  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyAiLcQbMyhLxpbohHB7MUB5mfHc4mxvePE",
    authDomain: "bit-site-6e69c.firebaseapp.com",
    projectId: "bit-site-6e69c",
    storageBucket: "bit-site-6e69c.firebasestorage.app",
    messagingSenderId: "346134993129",
    appId: "1:346134993129:web:0aa368e3edfdd85ab63878"
  };

  // Namespace prefix for Firestore collections & localStorage keys
  const ROOM_PREFIX = 'love_fighter_v1';

  const KEYS = {
    daily: `${ROOM_PREFIX}_daily_updates`,
    messages: `${ROOM_PREFIX}_love_messages`,
    savedDates: `${ROOM_PREFIX}_saved_dates`,
    customIdeas: `${ROOM_PREFIX}_custom_date_ideas`,
    memories: `${ROOM_PREFIX}_unlocked_memories`,
    coopMeta: `${ROOM_PREFIX}_coop_meta`,
    calendarEvents: `${ROOM_PREFIX}_calendar_events`
  };

  const listeners = {
    daily: new Set(),
    messages: new Set(),
    savedDates: new Set(),
    customIdeas: new Set(),
    memories: new Set(),
    coopMeta: new Set(),
    calendarEvents: new Set(),
    mode: new Set()
  };

  let db = null;
  let fs = null;
  let isLiveFirebase = false;
  let unsubs = [];
  let bc = null;

  try {
    if ('BroadcastChannel' in window) {
      bc = new BroadcastChannel(ROOM_PREFIX);
      bc.onmessage = (ev) => {
        if (!ev || !ev.data || !ev.data.channel) return;
        emitLocal(ev.data.channel);
      };
    }
  } catch (_) {
    // Ignore BroadcastChannel restriction in some contexts
  }

  window.addEventListener('storage', (ev) => {
    Object.entries(KEYS).forEach(([channel, storageKey]) => {
      if (ev.key === storageKey) emitLocal(channel);
    });
  });

  function hasValidFirebaseConfig() {
    return Boolean(FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);
  }

  function seedInitialLocalData() {
    const now = Date.now();
    if (!localStorage.getItem(KEYS.daily)) {
      const seedDaily = [
        {
          id: 'seed-d1',
          player: 'him',
          mood: 'in_love',
          text: 'Ready for a coffee run together whenever you are!',
          createdAt: now - 1000 * 60 * 35
        },
        {
          id: 'seed-d2',
          player: 'her',
          mood: 'happy',
          text: 'Saving my Super Meter just to send you a giant hug later.',
          createdAt: now - 1000 * 60 * 14
        }
      ];
      localStorage.setItem(KEYS.daily, JSON.stringify(seedDaily));
    }

    if (!localStorage.getItem(KEYS.messages)) {
      const seedMsgs = [
        {
          id: 'seed-m1',
          player: 'him',
          text: 'Boody has entered the arena! How is your day going?',
          createdAt: now - 1000 * 60 * 20
        },
        {
          id: 'seed-m2',
          player: 'her',
          text: 'Kiddo is ready! Miss you. Pick a Mystery Date for this weekend ♥',
          createdAt: now - 1000 * 60 * 8
        }
      ];
      localStorage.setItem(KEYS.messages, JSON.stringify(seedMsgs));
    }

    if (!localStorage.getItem(KEYS.savedDates)) {
      const seedDates = [
        {
          id: 'seed-date-1',
          category: 'Cozy',
          title: 'Sunset Blanket Fort & Hot Cocoa',
          done: false,
          createdAt: now - 1000 * 60 * 60
        }
      ];
      localStorage.setItem(KEYS.savedDates, JSON.stringify(seedDates));
    }

    if (!localStorage.getItem(KEYS.customIdeas)) {
      localStorage.setItem(KEYS.customIdeas, JSON.stringify([]));
    }

    if (!localStorage.getItem(KEYS.memories)) {
      localStorage.setItem(KEYS.memories, JSON.stringify([]));
    }

    if (!localStorage.getItem(KEYS.coopMeta)) {
      const todayKey = new Date().toISOString().slice(0, 10);
      localStorage.setItem(KEYS.coopMeta, JSON.stringify({
        streakCount: 1,
        lastActiveDay: todayKey,
        secretUnlocked: false,
        bonusXp: 0
      }));
    }

    if (!localStorage.getItem(KEYS.calendarEvents)) {
      localStorage.setItem(KEYS.calendarEvents, JSON.stringify([]));
    }
  }

  function readLocal(channel) {
    try {
      const raw = localStorage.getItem(KEYS[channel]);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function writeLocal(channel, list) {
    try {
      localStorage.setItem(KEYS[channel], JSON.stringify(list));
      if (bc) bc.postMessage({ channel });
    } catch (_) {
      // Storage quota fallback
    }
    emitLocal(channel);
  }

  function emitLocal(channel) {
    const data = readLocal(channel);
    listeners[channel].forEach((cb) => {
      try { cb(data); } catch (e) { console.error(e); }
    });
  }

  function notifyModeListeners() {
    listeners.mode.forEach((cb) => {
      try { cb(isLiveFirebase); } catch (_) {}
    });
  }

  function clearFirestoreListeners() {
    unsubs.forEach((fn) => {
      try { if (typeof fn === 'function') fn(); } catch (_) {}
    });
    unsubs = [];
  }

  function switchToLocalFallback(reason) {
    if (reason) {
      console.warn('[FirebaseSync] Falling back to localStorage:', reason);
    }
    clearFirestoreListeners();
    isLiveFirebase = false;
    db = null;
    notifyModeListeners();
    ['daily', 'messages', 'savedDates', 'customIdeas', 'memories', 'coopMeta', 'calendarEvents'].forEach(emitLocal);
  }

  async function initFirebaseModular() {
    if (!hasValidFirebaseConfig()) {
      switchToLocalFallback();
      return;
    }

    try {
      const [appMod, fsMod] = await Promise.all([
        import('https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js')
      ]);

      const apps = appMod.getApps();
      const app = apps.length ? apps[0] : appMod.initializeApp(FIREBASE_CONFIG);
      db = fsMod.getFirestore(app);
      fs = fsMod;
      isLiveFirebase = true;
      setupFirestoreListeners();
      notifyModeListeners();
    } catch (err) {
      switchToLocalFallback(err);
    }
  }

  function init() {
    seedInitialLocalData();
    // Emit initial local cache immediately while Firebase CDN module loads
    notifyModeListeners();
    ['daily', 'messages', 'savedDates', 'customIdeas', 'memories', 'coopMeta', 'calendarEvents'].forEach(emitLocal);
    initFirebaseModular();
  }

  function setupFirestoreListeners() {
    if (!db || !fs) return;
    clearFirestoreListeners();

    const colRef = (name) => fs.collection(db, `${ROOM_PREFIX}_${name}`);

    unsubs.push(
      fs.onSnapshot(
        fs.query(colRef('daily_updates'), fs.orderBy('createdAt', 'desc'), fs.limit(30)),
        (snap) => {
          const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          listeners.daily.forEach((cb) => cb(items));
        },
        (err) => switchToLocalFallback(err)
      )
    );

    unsubs.push(
      fs.onSnapshot(
        fs.query(colRef('love_messages'), fs.orderBy('createdAt', 'asc'), fs.limit(100)),
        (snap) => {
          const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          listeners.messages.forEach((cb) => cb(items));
        },
        (err) => switchToLocalFallback(err)
      )
    );

    unsubs.push(
      fs.onSnapshot(
        fs.query(colRef('saved_dates'), fs.orderBy('createdAt', 'desc')),
        (snap) => {
          const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          listeners.savedDates.forEach((cb) => cb(items));
        },
        (err) => switchToLocalFallback(err)
      )
    );

    unsubs.push(
      fs.onSnapshot(
        fs.query(colRef('custom_date_ideas'), fs.orderBy('createdAt', 'desc')),
        (snap) => {
          const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          listeners.customIdeas.forEach((cb) => cb(items));
        },
        (err) => switchToLocalFallback(err)
      )
    );

    unsubs.push(
      fs.onSnapshot(
        colRef('unlocked_memories'),
        (snap) => {
          const ids = snap.docs.map((d) => d.id);
          listeners.memories.forEach((cb) => cb(ids));
        },
        (err) => switchToLocalFallback(err)
      )
    );

    unsubs.push(
      fs.onSnapshot(
        fs.doc(db, `${ROOM_PREFIX}_coop_meta`, 'shared'),
        (snap) => {
          const data = snap.exists()
            ? snap.data()
            : { streakCount: 1, lastActiveDay: '', secretUnlocked: false, bonusXp: 0 };
          listeners.coopMeta.forEach((cb) => cb(data));
        },
        (err) => switchToLocalFallback(err)
      )
    );

    unsubs.push(
      fs.onSnapshot(
        fs.query(colRef('calendar_events'), fs.orderBy('createdAt', 'asc')),
        (snap) => {
          const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          listeners.calendarEvents.forEach((cb) => cb(items));
        },
        (err) => switchToLocalFallback(err)
      )
    );
  }

  function uid() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  // ---- PUBLIC API ----
  window.FirebaseSync = {
    init,
    isLive: () => isLiveFirebase,

    onModeChange(cb) {
      listeners.mode.add(cb);
      cb(isLiveFirebase);
      return () => listeners.mode.delete(cb);
    },

    subscribeDailyUpdates(cb) {
      listeners.daily.add(cb);
      if (!isLiveFirebase) cb(readLocal('daily'));
      return () => listeners.daily.delete(cb);
    },

    subscribeMessages(cb) {
      listeners.messages.add(cb);
      if (!isLiveFirebase) cb(readLocal('messages'));
      return () => listeners.messages.delete(cb);
    },

    subscribeSavedDates(cb) {
      listeners.savedDates.add(cb);
      if (!isLiveFirebase) cb(readLocal('savedDates'));
      return () => listeners.savedDates.delete(cb);
    },

    subscribeCustomIdeas(cb) {
      listeners.customIdeas.add(cb);
      if (!isLiveFirebase) cb(readLocal('customIdeas'));
      return () => listeners.customIdeas.delete(cb);
    },

    subscribeMemories(cb) {
      listeners.memories.add(cb);
      if (!isLiveFirebase) cb(readLocal('memories'));
      return () => listeners.memories.delete(cb);
    },

    subscribeCoopMeta(cb) {
      listeners.coopMeta.add(cb);
      if (!isLiveFirebase) cb(readLocal('coopMeta'));
      return () => listeners.coopMeta.delete(cb);
    },

    subscribeCalendarEvents(cb) {
      listeners.calendarEvents.add(cb);
      if (!isLiveFirebase) cb(readLocal('calendarEvents'));
      return () => listeners.calendarEvents.delete(cb);
    },

    async addCalendarEvent({ dateKey, title, note, icon, addedBy }) {
      const entry = {
        dateKey,
        title: (title || '').trim().slice(0, 60),
        note: (note || '').trim().slice(0, 120),
        icon: icon || '♥',
        addedBy: addedBy || 'him',
        createdAt: Date.now()
      };
      if (isLiveFirebase && db && fs) {
        try {
          const ref = await fs.addDoc(fs.collection(db, `${ROOM_PREFIX}_calendar_events`), entry);
          this.recordActivityDay();
          return { id: ref.id, ...entry };
        } catch (err) {
          switchToLocalFallback(err);
        }
      }
      const localEntry = { id: uid(), ...entry };
      const list = [...readLocal('calendarEvents'), localEntry];
      writeLocal('calendarEvents', list);
      this.recordActivityDay();
      return localEntry;
    },

    async deleteCalendarEvent(id) {
      if (isLiveFirebase && db && fs) {
        try {
          await fs.deleteDoc(fs.doc(db, `${ROOM_PREFIX}_calendar_events`, id));
          return;
        } catch (err) {
          switchToLocalFallback(err);
        }
      }
      const list = readLocal('calendarEvents').filter((ev) => ev.id !== id);
      writeLocal('calendarEvents', list);
    },

    async recordActivityDay() {
      const today = new Date().toISOString().slice(0, 10);
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      if (isLiveFirebase && db && fs) {
        try {
          const ref = fs.doc(db, `${ROOM_PREFIX}_coop_meta`, 'shared');
          const snap = await fs.getDoc(ref);
          const cur = snap.exists() ? snap.data() : { streakCount: 0, lastActiveDay: '', secretUnlocked: false, bonusXp: 0 };
          if (cur.lastActiveDay !== today) {
            const nextStreak = cur.lastActiveDay === yesterday ? (cur.streakCount || 0) + 1 : Math.max(1, cur.streakCount || 1);
            await fs.setDoc(ref, { ...cur, streakCount: nextStreak, lastActiveDay: today }, { merge: true });
          }
          return;
        } catch (err) {
          switchToLocalFallback(err);
        }
      }
      const cur = readLocal('coopMeta') || { streakCount: 1, lastActiveDay: '', secretUnlocked: false, bonusXp: 0 };
      if (cur.lastActiveDay !== today) {
        const nextStreak = cur.lastActiveDay === yesterday ? (cur.streakCount || 0) + 1 : Math.max(1, cur.streakCount || 1);
        writeLocal('coopMeta', { ...cur, streakCount: nextStreak, lastActiveDay: today });
      }
    },

    async unlockSecretCheat() {
      if (isLiveFirebase && db && fs) {
        try {
          await fs.setDoc(
            fs.doc(db, `${ROOM_PREFIX}_coop_meta`, 'shared'),
            { secretUnlocked: true },
            { merge: true }
          );
          return;
        } catch (err) {
          switchToLocalFallback(err);
        }
      }
      const cur = readLocal('coopMeta') || { streakCount: 1, lastActiveDay: '', secretUnlocked: false, bonusXp: 0 };
      writeLocal('coopMeta', { ...cur, secretUnlocked: true });
    },

    async addCoopXp(amount = 25) {
      const delta = Math.max(0, Number(amount) || 0);
      if (!delta) return;
      if (isLiveFirebase && db && fs) {
        try {
          const ref = fs.doc(db, `${ROOM_PREFIX}_coop_meta`, 'shared');
          const snap = await fs.getDoc(ref);
          const cur = snap.exists() ? snap.data() : { streakCount: 1, lastActiveDay: '', secretUnlocked: false, bonusXp: 0 };
          await fs.setDoc(ref, { ...cur, bonusXp: (cur.bonusXp || 0) + delta }, { merge: true });
          return;
        } catch (err) {
          switchToLocalFallback(err);
        }
      }
      const cur = readLocal('coopMeta') || { streakCount: 1, lastActiveDay: '', secretUnlocked: false, bonusXp: 0 };
      writeLocal('coopMeta', { ...cur, bonusXp: (cur.bonusXp || 0) + delta });
    },

    async postDailyUpdate({ player, mood, text }) {
      const entry = {
        player,
        mood,
        text: text.trim().slice(0, 140),
        createdAt: Date.now()
      };
      if (isLiveFirebase && db && fs) {
        try {
          const ref = await fs.addDoc(fs.collection(db, `${ROOM_PREFIX}_daily_updates`), entry);
          this.recordActivityDay();
          return { id: ref.id, ...entry };
        } catch (err) {
          switchToLocalFallback(err);
        }
      }
      const localEntry = { id: uid(), ...entry };
      const list = [localEntry, ...readLocal('daily')].slice(0, 30);
      writeLocal('daily', list);
      this.recordActivityDay();
      return localEntry;
    },

    async sendLoveMessage({ player, text }) {
      const entry = {
        player,
        text: text.trim().slice(0, 240),
        createdAt: Date.now()
      };
      if (isLiveFirebase && db && fs) {
        try {
          const ref = await fs.addDoc(fs.collection(db, `${ROOM_PREFIX}_love_messages`), entry);
          this.recordActivityDay();
          return { id: ref.id, ...entry };
        } catch (err) {
          switchToLocalFallback(err);
        }
      }
      const localEntry = { id: uid(), ...entry };
      const list = [...readLocal('messages'), localEntry].slice(-100);
      writeLocal('messages', list);
      this.recordActivityDay();
      return localEntry;
    },

    async saveAcceptedDate({ category, title, desc }) {
      const entry = {
        category,
        title: title.trim().slice(0, 80),
        desc: desc || '',
        done: false,
        createdAt: Date.now()
      };
      if (isLiveFirebase && db && fs) {
        try {
          const ref = await fs.addDoc(fs.collection(db, `${ROOM_PREFIX}_saved_dates`), entry);
          return { id: ref.id, ...entry };
        } catch (err) {
          switchToLocalFallback(err);
        }
      }
      const localEntry = { id: uid(), ...entry };
      const list = [localEntry, ...readLocal('savedDates')];
      writeLocal('savedDates', list);
      return localEntry;
    },

    async toggleSavedDateDone(id, currentDone) {
      const nextDone = !currentDone;
      const completedAt = nextDone ? Date.now() : null;
      if (isLiveFirebase && db && fs) {
        try {
          await fs.updateDoc(fs.doc(db, `${ROOM_PREFIX}_saved_dates`, id), { done: nextDone, completedAt });
          return;
        } catch (err) {
          switchToLocalFallback(err);
        }
      }
      const list = readLocal('savedDates').map((d) =>
        d.id === id ? { ...d, done: nextDone, completedAt } : d
      );
      writeLocal('savedDates', list);
    },

    async deleteSavedDate(id) {
      if (isLiveFirebase && db && fs) {
        try {
          await fs.deleteDoc(fs.doc(db, `${ROOM_PREFIX}_saved_dates`, id));
          return;
        } catch (err) {
          switchToLocalFallback(err);
        }
      }
      const list = readLocal('savedDates').filter((d) => d.id !== id);
      writeLocal('savedDates', list);
    },

    async addCustomDateIdea({ category, title }) {
      const entry = {
        category,
        title: title.trim().slice(0, 80),
        desc: 'Custom date idea added by you two ♥',
        createdAt: Date.now()
      };
      if (isLiveFirebase && db && fs) {
        try {
          const ref = await fs.addDoc(fs.collection(db, `${ROOM_PREFIX}_custom_date_ideas`), entry);
          return { id: ref.id, ...entry };
        } catch (err) {
          switchToLocalFallback(err);
        }
      }
      const localEntry = { id: uid(), ...entry };
      const list = [localEntry, ...readLocal('customIdeas')];
      writeLocal('customIdeas', list);
      return localEntry;
    },

    async unlockMemoryCard(memoryId) {
      if (isLiveFirebase && db && fs) {
        try {
          await fs.setDoc(fs.doc(db, `${ROOM_PREFIX}_unlocked_memories`, memoryId), {
            unlockedAt: Date.now()
          });
          this.recordActivityDay();
          return;
        } catch (err) {
          switchToLocalFallback(err);
        }
      }
      const list = readLocal('memories');
      if (!list.includes(memoryId)) {
        writeLocal('memories', [...list, memoryId]);
      }
      this.recordActivityDay();
    }
  };
})();
