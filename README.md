# LOVE FIGHTER II' — 16-Bit Relationship Arcade & Hub

A SNES / CPS-2 *Street Fighter II*-inspired relationship web game and shared couple's hub built in plain HTML5 Canvas, CSS, and JavaScript. Zero build step—ready for GitHub Pages or Vercel.

## Features
- **Storyline Arcade Mode**: Play as **BOODY** or **KIDDO** across parallax stages (*The 7/11 Incident*, *The Highlight Reel*, *The Inside Joke Boss*, and *Always in Your Corner Finale*) with VS screens, pre/post-fight dialogue, 6-button SF2 combat (`WASD`/Arrows + `U/I/O` Punches + `J/K/L` Kicks + `↓ ↘ → + Punch` Heart Hadouken + Super Combo), mobile touch pad, and unlockable Memory Cards.
- **Daily Update Board**: Post daily status check-ins with custom 16-bit pixel mood icons.
- **Mystery Stage Date Roulette**: Spin an arcade slot machine across *Cozy*, *Foodie*, *Adventure*, and *Stay-In* categories, add custom ideas, and save accepted plans to *Upcoming Saved Dates*.
- **16-Bit Love Inbox**: Real-time two-way chat tagged with `Player 1` / `Player 2` and quick arcade emotes.
- **16-Bit Visuals & Audio**: Parallax backgrounds, yellow/red SF2 health bars, combo counter, hit sparks, CRT scanlines toggle, and Web Audio 8-bit sound effects with mute toggle.

## Customization & Real-Time Sync
1. **Personalize your story**: Edit `story-config.js` to change your names (`displayName`), dialogue, memory cards, and date ideas.
2. **Enable live Firebase Firestore sync**:
   - Create a free project at [Firebase Console](https://console.firebase.google.com/) and enable **Cloud Firestore**.
   - Paste your Firebase Web App keys into `FIREBASE_CONFIG` inside `firebase-sync.js`.
   - Before you paste keys (or when offline), the app automatically uses `localStorage` + `BroadcastChannel`.
3. **Deploy**: Push this folder to GitHub and enable **GitHub Pages**, or import the repo into **Vercel**.
