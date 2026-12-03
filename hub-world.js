/* ==========================================================================
   HUB-WORLD.JS — Walkable 16-Bit Rooftop Hub Plaza on Homepage
   ========================================================================== */

(function () {
  const W = 640;
  const H = 200;

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let running = false;
  let tick = 0;
  let protagonistId = 'him';
  let onNavigateCallback = null;

  const avatar = {
    x: 320,
    y: 152,
    dir: 'down',
    moving: false,
    speed: 2.6
  };

  let partnerGreeting = '';
  let greetingTimer = 0;

  const keysDown = new Set();
  const touchDirs = { up: false, down: false, left: false, right: false };

  const STATIONS = [
    { id: 'story-select', label: 'STORYLINE', sub: 'ACTS I-IV', x: 86, y: 112, color: '#FFD13B', icon: '★' },
    { id: 'daily', label: 'DAILY BOARD', sub: 'MOOD', x: 184, y: 112, color: '#38E8FF', icon: '📋' },
    { id: 'dates', label: 'DATES', sub: 'ROULETTE', x: 282, y: 112, color: '#FF4D79', icon: '🎰' },
    { id: 'inbox', label: 'LOVE INBOX', sub: '2P CHAT', x: 380, y: 112, color: '#FF4D79', icon: '✉' },
    { id: 'memories', label: 'TROPHIES', sub: 'GALLERY', x: 478, y: 112, color: '#FFD13B', icon: '🏆' },
    { id: 'select', label: 'SPAR BONUS', sub: 'SF2 VS', x: 568, y: 112, color: '#E62E45', icon: '⚡' }
  ];

  const PARTNER_SPOT = { x: 320, y: 184 };

  function init({ initialPlayer, onNavigate }) {
    canvas = document.getElementById('hub-world-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    protagonistId = initialPlayer === 'her' ? 'her' : 'him';
    onNavigateCallback = onNavigate;
    bindInputs();
    start();
  }

  function setProtagonist(id) {
    protagonistId = id === 'her' ? 'her' : 'him';
    partnerGreeting = '';
    greetingTimer = 0;
  }

  function start() {
    if (running || !canvas) return;
    running = true;
    loop();
  }

  function stop() {
    running = false;
    keysDown.clear();
    Object.keys(touchDirs).forEach((k) => { touchDirs[k] = false; });
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function getNearestTarget() {
    let best = null;
    let bestDist = Infinity;

    STATIONS.forEach((st) => {
      const d = Math.hypot(avatar.x - st.x, avatar.y - (st.y + 22));
      if (d < 46 && d < bestDist) {
        bestDist = d;
        best = { type: 'station', station: st };
      }
    });

    const dp = Math.hypot(avatar.x - PARTNER_SPOT.x, avatar.y - PARTNER_SPOT.y);
    if (dp < 44 && dp < bestDist) {
      best = { type: 'partner' };
    }
    return best;
  }

  function interactNearest() {
    if (!running) return;
    const near = getNearestTarget();
    if (!near) return;

    if (near.type === 'station') {
      if (window.AudioSFX) window.AudioSFX.confirm();
      if (onNavigateCallback) onNavigateCallback(near.station.id);
    } else if (near.type === 'partner') {
      if (window.AudioSFX) window.AudioSFX.messageSent();
      const lines = protagonistId === 'him'
        ? ['Hey Prez! Ready to replay our story?', 'Walk to STORYLINE or any booth!']
        : ['Hey bestie ;) Pick any arcade booth!', 'Still thinking about Nov 7 ♥'];
      partnerGreeting = lines[Math.floor(Math.random() * lines.length)];
      greetingTimer = 150;
    }
  }

  function step() {
    tick += 1;
    if (greetingTimer > 0) {
      greetingTimer -= 1;
      if (greetingTimer === 0) partnerGreeting = '';
    }

    let dx = 0;
    let dy = 0;
    if (keysDown.has('ArrowLeft') || keysDown.has('KeyA') || touchDirs.left) dx -= 1;
    if (keysDown.has('ArrowRight') || keysDown.has('KeyD') || touchDirs.right) dx += 1;
    if (keysDown.has('ArrowUp') || keysDown.has('KeyW') || touchDirs.up) dy -= 1;
    if (keysDown.has('ArrowDown') || keysDown.has('KeyS') || touchDirs.down) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      avatar.x += (dx / len) * avatar.speed;
      avatar.y += (dy / len) * avatar.speed;
      avatar.moving = true;
      avatar.dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    } else {
      avatar.moving = false;
    }

    avatar.x = Math.max(32, Math.min(W - 32, avatar.x));
    avatar.y = Math.max(122, Math.min(H - 12, avatar.y));
  }

  function render() {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    // Rooftop Plaza Floor (semi-transparent dark frame so skyline shows behind upper edge)
    ctx.fillStyle = 'rgba(18, 16, 30, 0.72)';
    ctx.fillRect(0, 0, W, 84);

    ctx.fillStyle = '#1d1833';
    ctx.fillRect(0, 84, W, H - 84);
    ctx.fillStyle = '#4f447a';
    ctx.fillRect(0, 84, W, 4);

    // Checkerboard rooftop arcade tiles
    for (let y = 92; y < H; y += 20) {
      for (let x = 0; x < W; x += 28) {
        if (((x / 28) + (y / 20)) % 2 === 0) {
          ctx.fillStyle = '#251e40';
          ctx.fillRect(x, y, 28, 20);
        }
      }
    }

    // Draw Arcade Booths
    const near = getNearestTarget();
    STATIONS.forEach((st) => {
      const isNear = near && near.type === 'station' && near.station.id === st.id;
      ctx.fillStyle = '#12101E';
      ctx.fillRect(st.x - 32, st.y - 36, 64, 44);
      ctx.strokeStyle = isNear ? '#FFF6E5' : st.color;
      ctx.lineWidth = isNear ? 3 : 2;
      ctx.strokeRect(st.x - 32, st.y - 36, 64, 44);

      ctx.fillStyle = st.color;
      ctx.font = '11px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(st.icon, st.x, st.y - 16);

      ctx.fillStyle = '#FFF6E5';
      ctx.font = '6px "Press Start 2P", monospace';
      ctx.fillText(st.label, st.x, st.y - 4);
      ctx.fillStyle = st.color;
      ctx.fillText(st.sub, st.x, st.y + 6);
    });

    // Draw Partner NPC + Player Protagonist sorted by Y
    const partnerId = protagonistId === 'him' ? 'her' : 'him';
    const actors = [
      { kind: 'player', y: avatar.y },
      { kind: 'partner', y: PARTNER_SPOT.y }
    ].sort((a, b) => a.y - b.y);

    actors.forEach((a) => {
      if (a.kind === 'player') {
        window.PixelSprites.drawTopDownCharacter(ctx, { ...avatar, id: protagonistId, scale: 2.5 }, tick);
      } else {
        window.PixelSprites.drawTopDownCharacter(
          ctx,
          { id: partnerId, x: PARTNER_SPOT.x, y: PARTNER_SPOT.y, dir: 'up', expr: partnerGreeting ? 'happy' : 'normal', scale: 2.5 },
          tick
        );
      }
    });

    // Partner greeting bubble
    if (partnerGreeting) {
      window.PixelSprites.drawSpeechBubble(ctx, PARTNER_SPOT.x, PARTNER_SPOT.y - 58, partnerGreeting, '#FF4D79');
    } else if (near) {
      const txt = near.type === 'station'
        ? `[E / ACT] OPEN ${near.station.label}`
        : `[E / ACT] TALK TO ${partnerId === 'him' ? 'HIM' : 'HER'}`;
      window.PixelSprites.drawSpeechBubble(ctx, avatar.x, avatar.y - 56, txt, '#FFD13B');
    }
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
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const modalOpen = !document.getElementById('arcade-modal').classList.contains('hidden');
      if (modalOpen) return;

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
        keysDown.add(e.code);
      } else if (['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
        keysDown.add(e.code);
      } else if (!e.repeat && (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter')) {
        if (getNearestTarget()) {
          e.preventDefault();
          interactNearest();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      keysDown.delete(e.code);
    });

    // Allow clicking directly on a booth in the canvas
    if (canvas) {
      canvas.addEventListener('click', (e) => {
        const rect = canvas.getBoundingClientRect();
        const cx = ((e.clientX - rect.left) / rect.width) * W;
        const cy = ((e.clientY - rect.top) / rect.height) * H;
        const hit = STATIONS.find((st) => Math.abs(cx - st.x) < 38 && Math.abs(cy - (st.y - 12)) < 32);
        if (hit && onNavigateCallback) {
          if (window.AudioSFX) window.AudioSFX.confirm();
          onNavigateCallback(hit.id);
        }
      });
    }

    // Mobile hub pad
    const dpad = document.getElementById('hub-touch-dpad');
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

    const actBtn = document.getElementById('hub-touch-act');
    if (actBtn) {
      actBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        interactNearest();
      });
    }
  }

  window.HubWorld = {
    init,
    start,
    stop,
    setProtagonist
  };
})();
