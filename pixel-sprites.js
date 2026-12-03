/* ==========================================================================
   PIXEL-SPRITES.JS — 16-Bit Pixel Art Fighter Sprites, Portraits & Icons
   ========================================================================== */

(function () {
  const OUTLINE = '#12101E';

  // Helper: draw pixel-aligned grid block
  function block(ctx, ox, oy, scale, gx, gy, gw, gh, color) {
    ctx.fillStyle = color;
    ctx.fillRect(
      Math.round(ox + gx * scale),
      Math.round(oy + gy * scale),
      Math.round(gw * scale),
      Math.round(gh * scale)
    );
  }

  // Draw an ASCII pixel matrix centered in a canvas
  function drawMatrix(ctx, matrix, palette, ox, oy, scale) {
    for (let y = 0; y < matrix.length; y++) {
      const row = matrix[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.' || !palette[ch]) continue;
        ctx.fillStyle = palette[ch];
        ctx.fillRect(Math.round(ox + x * scale), Math.round(oy + y * scale), scale, scale);
      }
    }
  }

  // ---- 1. PIXEL MOOD ICONS (12x12 matrices) ----
  const MOOD_MATRICES = {
    in_love: [
      '..rr....rr..',
      '.rPPr..rPPr.',
      'rPPPPrrPPPPr',
      'rPPPWWPPPPPr',
      'rPPPWPPPPPP.',
      '.rPPPPPPPPr.',
      '..rPPPPPPr..',
      '...rPPPPr...',
      '....rPPr....',
      '.....rr.....'
    ],
    happy: [
      '...oooooo...',
      '..oYYYYYYo..',
      '.oYYYYYYYYo.',
      'oYYkYYYYkYYo',
      'oYYkYYYYkYYo',
      'oYYYYYYYYYYo',
      'oYYrYYYYrYYo',
      '.oYYrrrrYYo.',
      '..oYYYYYYo..',
      '...oooooo...'
    ],
    cozy: [
      '....s..s....',
      '...s....s...',
      '..oooooooo..',
      '.oCCCCCCCCo.',
      '.oCCCCCCCCoo',
      '.oCCWWWWCCCo',
      '.oCCCCCCCCoo',
      '.oCCCCCCCCo.',
      '..oooooooo..',
      '.oooooooooo.'
    ],
    miss_u: [
      '....oooo....',
      '..ooBBBBoo..',
      '.oBBBBBBBBo.',
      'oBBWBBBBWBBo',
      'oBBBBBBBBBB.',
      '.oBBBBBBBBo.',
      '..ooBBBBoo..',
      '...oBBo.....',
      '..oBo.......',
      '.oo.........'
    ],
    hungry: [
      '....oooo....',
      '..ooYYYYoo..',
      '.oYYrrrrYYo.',
      'oYYrrYYrrYYo',
      'oYYYYYYYYYYo',
      '.oYYrrrrYYo.',
      '..oYYYYYYo..',
      '..oBBBBBBoo.',
      '...oooooo...',
      '............'
    ],
    sleepy: [
      '..oooooo....',
      '.oPPPPPPo...',
      'oPPPPPoo....',
      'oPPPPo..zz..',
      'oPPPPo.z..z.',
      'oPPPPPo.....',
      '.oPPPPPPo...',
      '..oooooo..Z.',
      '.........Z..',
      '........ZZZ.'
    ],
    hyped: [
      '.....YY.....',
      '....YYYY....',
      '...YYWWYY...',
      '..YYWWWWYY..',
      '.oYYYYYYYYo.',
      '....oYYo....',
      '...oYYYYo...',
      '..oYYooYYo..',
      '.oYY....YYo.',
      '............'
    ],
    sorry: [
      '...oooooo...',
      '..oPPPPPPo..',
      '.oPPWWWWPPo.',
      'oPPWWPPWWPPo',
      'oPPPPPPPPPPo',
      'oPPBBBBBBPPo',
      '.oPBBBBBBPo.',
      '..oPPPPPPo..',
      '...oo..oo...',
      '............'
    ]
  };

  const MOOD_PALETTE = {
    r: '#9d0225',
    P: '#ff4d8d',
    W: '#ffffff',
    o: '#1b1f3b',
    Y: '#ffe600',
    k: '#101223',
    s: '#cbd5f5',
    C: '#d97706',
    B: '#00e5ff',
    z: '#a29bfe',
    Z: '#ffe600'
  };

  function drawMoodIcon(canvas, moodId) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const matrix = MOOD_MATRICES[moodId] || MOOD_MATRICES.happy;
    const scale = Math.max(1, Math.floor(Math.min(canvas.width, canvas.height) / 12));
    const ox = Math.floor((canvas.width - 12 * scale) / 2);
    const oy = Math.floor((canvas.height - matrix.length * scale) / 2);
    drawMatrix(ctx, matrix, MOOD_PALETTE, ox, oy, scale);
  }

  // ---- 2. MENU ICONS (12x12) ----
  const MENU_MATRICES = {
    story: [
      '.....YY.....',
      '....YYYY....',
      '...YYWWYY...',
      '..ooRRRRoo..',
      '.oRRRRRRRRo.',
      'oRRWWWRRRRRo',
      'oRRRRRRRRRRo',
      '.oRRRRRRRRo.',
      '..ooRRRRoo..',
      '....oooo....'
    ],
    daily: [
      '.oooooooooo.',
      'oWWWWWWWWWWo',
      'oWBBWWWWBBWo',
      'oWWWWrrWWWWo',
      'oWWrrrrrrWWo',
      'oWWWWrrWWWWo',
      'oWCCCCCCCCWo',
      'oWWWWWWWWWWo',
      '.oooooooooo.',
      '............'
    ],
    dates: [
      '.oooooooooo.',
      'oYYYYYYYYYYo',
      'oYoYYooYYoYo',
      'oYRoYRRoYRo.',
      'oYYYYYYYYYYo',
      'oBBBBBBBBBB.',
      '.oooooooooo.',
      '...oo..oo...',
      '..oooooooo..',
      '............'
    ],
    inbox: [
      '.oooooooooo.',
      'oWWWWWWWWWWo',
      'oWoWWWWWWoWo',
      'oWWoWWWWoWWo',
      'oWWWoPPoWWWo',
      'oWWWWPPWWWWo',
      'oWWWWWWWWWWo',
      'oWWWWWWWWWWo',
      '.oooooooooo.',
      '............'
    ]
  };

  const MENU_PALETTE = {
    o: '#0c1026',
    Y: '#ffe600',
    W: '#ffffff',
    R: '#e6002e',
    r: '#ff4d8d',
    B: '#00e5ff',
    C: '#ff9f43',
    P: '#ff4d8d'
  };

  function drawMenuIcon(canvas, iconType) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const matrix = MENU_MATRICES[iconType] || MENU_MATRICES.story;
    const scale = Math.max(2, Math.floor(Math.min(canvas.width, canvas.height) / 12));
    const ox = Math.floor((canvas.width - 12 * scale) / 2);
    const oy = Math.floor((canvas.height - matrix.length * scale) / 2);
    drawMatrix(ctx, matrix, MENU_PALETTE, ox, oy, scale);
  }

  // ---- 3. FIGHTER PORTRAITS (20x20 pixel grid) ----
  function drawPortrait(canvas, fighterId) {
    if (!canvas) return;
    const cfg = window.STORY_CONFIG.CHARACTERS[fighterId] || window.STORY_CONFIG.CHARACTERS.him;
    const p = cfg.palette;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const w = canvas.width;
    const h = canvas.height;

    // Arcade portrait backdrop gradient with subtle rim contrast
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, fighterId === 'him' ? '#1c3b6b' : '#631d47');
    grad.addColorStop(1, '#12101E');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const grid = 20;
    const s = Math.max(2, Math.floor(Math.min(w, h) / grid));
    const ox = Math.floor((w - grid * s) / 2);
    const oy = Math.floor((h - grid * s) / 2);

    const px = (gx, gy, gw, gh, col) => block(ctx, ox, oy, s, gx, gy, gw, gh, col);

    if (fighterId === 'him') {
      // Dark outline silhouette for head + hair
      px(5, 1, 10, 12, OUTLINE);
      // Short dark hair (#1C1B22) with subtle top sheen
      px(6, 2, 8, 4, p.hair);
      px(5, 3, 10, 3, p.hair);
      px(7, 2, 5, 1, '#2f2e3b');

      // Face (warm skin tone)
      px(6, 5, 8, 7, p.skin);
      px(6, 10, 8, 2, p.skinShade);

      // Eyes & brows
      px(7, 7, 2, 1, p.hair);
      px(11, 7, 2, 1, p.hair);
      px(7, 8, 2, 1, '#FFF6E5');
      px(11, 8, 2, 1, '#FFF6E5');
      px(8, 8, 1, 1, p.hair);
      px(12, 8, 1, 1, p.hair);

      // Neat full beard & mustache (#1C1B22) + friendly grin
      px(6, 9, 8, 4, p.beard);
      px(8, 9, 4, 1, p.skin); // upper cheeks / nose bridge
      px(7, 10, 6, 1, p.beard); // mustache
      px(8, 11, 4, 1, '#FFF6E5'); // friendly grin!
      px(7, 12, 6, 2, p.beard);

      // Neck
      px(8, 13, 4, 2, p.skinShade);

      // Black high-collar zip-up fleece jacket (#181920) with crisp outline & collar highlight
      px(2, 14, 16, 6, OUTLINE);
      px(3, 15, 14, 5, p.jacket);
      // High collar + zipper seam
      px(6, 14, 8, 2, p.jacketShade);
      px(9, 15, 2, 5, '#2f3242');
      // Subtle shoulder rim for contrast on dark backgrounds
      px(3, 15, 3, 1, p.jacketShade);
      px(14, 15, 3, 1, p.jacketShade);
      // Small white Viking-style crest on his LEFT chest (viewer's right: x=12..14)
      px(12, 17, 3, 2, p.crest);
      px(13, 16, 1, 1, p.crest);
      px(13, 18, 1, 1, p.jacket);
    } else {
      // Soft taupe-grey hijab (#8D847E) outer silhouette
      px(4, 1, 12, 14, OUTLINE);
      px(5, 2, 10, 12, p.hijab);
      px(6, 2, 8, 2, p.hijabLight); // soft top fold highlight
      px(4, 4, 2, 9, p.hijabShade);
      px(14, 4, 2, 9, p.hijabShade);
      // Hijab drape across neck/collar
      px(5, 12, 10, 3, p.hijabShade);
      px(6, 12, 8, 2, p.hijab);

      // Black inner layer (#16161C) neatly framing face
      px(6, 4, 8, 8, p.innerLayer);

      // Face (warm light-medium skin #E4B490)
      px(7, 5, 6, 7, p.skin);
      px(7, 11, 6, 1, p.skinShade);

      // Dark brown eyes (#2E1A12) + catchlight + expressive smile
      px(7, 7, 2, 2, '#FFF6E5');
      px(11, 7, 2, 2, '#FFF6E5');
      px(8, 7, 1, 2, p.eyes);
      px(12, 7, 1, 2, p.eyes);
      px(7, 9, 1, 1, '#f095a8'); // soft cheek tint
      px(12, 9, 1, 1, '#f095a8');
      px(9, 10, 2, 1, '#b84a5e'); // warm smile

      // Crisp white zip-up jacket (#F5F6FA) + silver zipper (#B8C0CC)
      px(2, 14, 16, 6, OUTLINE);
      px(3, 15, 14, 5, p.jacket);
      px(3, 17, 14, 3, p.jacketShade);
      // High collar flaps & silver zipper line
      px(6, 14, 8, 2, p.jacket);
      px(9, 15, 2, 5, p.zipper);
    }
  }

  // ---- 4. FULL ANIMATED FIGHTER SPRITE RENDERER ----
  // Draws relative to fighter's bottom-center (x, y) facing `facing` (1 or -1)
  function drawFighterSprite(ctx, fighter, tick) {
    const cfg = window.STORY_CONFIG.CHARACTERS[fighter.id];
    const p = cfg.palette;
    const isHer = fighter.id === 'her';
    const scale = 4; // 1 pixel unit = 4px on 640x360 canvas

    ctx.save();
    ctx.translate(Math.round(fighter.x), Math.round(fighter.y));
    ctx.scale(fighter.facing, 1);

    // Shadow on floor (when near ground)
    const groundY = fighter.groundY || 308;
    const airDelta = Math.max(0, groundY - fighter.y);
    const shadowW = Math.max(24, 62 - airDelta * 0.28);
    ctx.fillStyle = 'rgba(18, 16, 30, 0.45)';
    ctx.fillRect(-shadowW / 2, airDelta - 2, shadowW, 7);

    // Super aura glow
    if (fighter.state === 'super' || fighter.superAura > 0) {
      const pulse = (Math.sin(tick * 0.45) + 1) * 0.5;
      ctx.fillStyle = isHer
        ? `rgba(255, 77, 121, ${0.24 + pulse * 0.25})`
        : `rgba(56, 232, 255, ${0.24 + pulse * 0.25})`;
      ctx.fillRect(-44, -104, 88, 106);
    }

    const st = fighter.state;
    const bounce = st === 'idle' ? (Math.floor(tick / 10) % 2 === 0 ? 0 : -1) : 0;
    const walkStep = st === 'walk' ? Math.floor(tick / 6) % 4 : 0;

    // Origin in pixel-grid space: (0, 0) is bottom center, negative y goes UP
    const px = (gx, gy, gw, gh, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(
        Math.round(gx * scale),
        Math.round(gy * scale),
        Math.round(gw * scale),
        Math.round(gh * scale)
      );
    };

    // Knocked down pose
    if (st === 'ko') {
      px(-13, -6, 24, 5, OUTLINE);
      px(-12, -5, 6, 4, isHer ? p.hijab : p.hair);
      px(-10, -5, 4, 3, p.skin);
      px(-6, -5, 10, 4, isHer ? p.jacket : p.jacket);
      px(4, -5, 7, 3, p.pants);
      px(10, -6, 2, 4, p.sneakers);
      ctx.restore();
      return;
    }

    const isCrouch = st === 'crouch' || st === 'crouchKick' || st === 'kneel_flowers' || st === 'offer_peace_gift';
    const bodyDrop = isCrouch ? 6 : 0;
    const leanX = st === 'hit' ? -2 : (st === 'hadouken' || st === 'HP' || st === 'MP' || st === 'kneel_flowers' || st === 'offer_peace_gift') ? 2 : 0;

    // ---- LEGS & SNEAKERS ----
    const pantsCol = p.pants || '#1F222E';
    const shoeCol = p.sneakers || (isHer ? '#F5F6FA' : '#181920');
    const soleCol = p.sneakerSole || (isHer ? '#B8C0CC' : '#4A4E60');

    if (st === 'LK' || st === 'MK' || st === 'HK' || st === 'crouchKick') {
      // Planted back leg
      px(-5, -10 + bodyDrop, 4, 9 - bodyDrop, OUTLINE);
      px(-4, -10 + bodyDrop, 3, 7 - bodyDrop, pantsCol);
      px(-5, -3, 4, 3, OUTLINE);
      px(-4, -2, 3, 1, shoeCol);
      px(-4, -1, 3, 1, soleCol);

      // Extended kicking leg!
      const kickY = st === 'HK' ? -15 : st === 'MK' ? -11 : st === 'crouchKick' ? -4 : -9;
      const kickReach = st === 'HK' ? 14 : st === 'MK' ? 12 : st === 'crouchKick' ? 13 : 10;
      px(0, kickY, kickReach, 4, OUTLINE);
      px(0, kickY + 1, kickReach - 3, 2, pantsCol);
      px(kickReach - 3, kickY + 1, 3, 2, shoeCol);
      if (st === 'HK') {
        px(kickReach, kickY - 1, 3, 4, p.accent);
      }
    } else if (st === 'jump') {
      // Tucked jump legs
      px(-6, -11, 5, 6, OUTLINE);
      px(-5, -10, 3, 4, pantsCol);
      px(-6, -6, 4, 2, shoeCol);
      px(1, -13, 5, 6, OUTLINE);
      px(2, -12, 3, 4, pantsCol);
      px(2, -8, 4, 2, shoeCol);
    } else if (isCrouch) {
      px(-7, -6, 6, 5, OUTLINE);
      px(-6, -5, 4, 3, pantsCol);
      px(-7, -2, 5, 2, shoeCol);
      px(1, -6, 6, 5, OUTLINE);
      px(2, -5, 4, 3, pantsCol);
      px(2, -2, 5, 2, shoeCol);
    } else {
      // Standing / Walking legs
      const stride = walkStep === 1 ? 2 : walkStep === 3 ? -2 : 0;
      px(-6 - stride, -10, 5, 10, OUTLINE);
      px(-5 - stride, -10, 3, 7, pantsCol);
      px(-6 - stride, -3, 4, 2, shoeCol);
      px(-6 - stride, -1, 4, 1, soleCol);

      px(1 + stride, -10, 5, 10, OUTLINE);
      px(2 + stride, -10, 3, 7, pantsCol);
      px(2 + stride, -3, 4, 2, shoeCol);
      px(2 + stride, -1, 4, 1, soleCol);
    }

    // ---- TORSO ----
    const ty = -19 + bounce + bodyDrop;
    px(-6 + leanX, ty, 12, 10, OUTLINE);
    if (isHer) {
      // Crisp white zip-up jacket (#F5F6FA) + silver zipper (#B8C0CC)
      px(-5 + leanX, ty + 1, 10, 8, p.jacket);
      px(-5 + leanX, ty + 6, 4, 3, p.jacketShade);
      px(1 + leanX, ty + 1, 1, 8, p.zipper);
      px(-5 + leanX, ty + 8, 10, 1, p.jacketShade);
    } else {
      // Black high-collar zip-up fleece (#181920) + white Viking chest crest (#EAEAEA)
      px(-5 + leanX, ty + 1, 10, 8, p.jacket);
      px(-5 + leanX, ty + 1, 10, 2, p.jacketShade); // high collar rim
      px(0 + leanX, ty + 2, 1, 7, '#2f3242'); // zipper seam
      // White Viking-style crest on his left chest
      px(2 + leanX, ty + 3, 2, 2, p.crest);
      px(1 + leanX, ty + 3, 1, 1, p.crest);
    }

    // ---- HEAD ----
    const hy = ty - 8;
    if (isHer) {
      // Taupe-grey hijab (#8D847E) neatly draped over black inner layer (#16161C)
      px(-5 + leanX, hy - 1, 10, 10, OUTLINE);
      px(-4 + leanX, hy, 8, 8, p.hijab);
      px(-4 + leanX, hy + 7, 8, 2, p.hijabShade);
      // Black inner layer framing face
      px(-2 + leanX, hy + 1, 6, 6, p.innerLayer);
      // Face & dark brown eyes
      px(-1 + leanX, hy + 2, 5, 5, p.skin);
      px(2 + leanX, hy + 3, 2, 1, '#FFF6E5');
      px(3 + leanX, hy + 3, 1, 1, p.eyes);
      px(2 + leanX, hy + 5, 2, 1, '#b84a5e'); // smile
    } else {
      // Short dark hair (#1C1B22), neat full beard & mustache (#1C1B22), friendly grin
      px(-4 + leanX, hy - 1, 8, 9, OUTLINE);
      px(-3 + leanX, hy, 6, 3, p.hair);
      px(-2 + leanX, hy, 4, 1, '#2f2e3b');
      px(-3 + leanX, hy + 2, 6, 5, p.skin);
      // Eyes
      px(1 + leanX, hy + 3, 2, 1, '#FFF6E5');
      px(2 + leanX, hy + 3, 1, 1, p.eyes);
      // Full beard & mustache + grin
      px(-2 + leanX, hy + 5, 6, 3, p.beard);
      px(1 + leanX, hy + 6, 2, 1, '#FFF6E5');
    }

    // Helper: draw clear iced drink cup with golden-tan straw (#E2B66D)
    const drawIcedCup = (cx, cy) => {
      px(cx, cy, 4, 6, OUTLINE);
      px(cx + 1, cy + 1, 2, 4, p.cup);
      px(cx + 1, cy + 2, 2, 3, p.coffee);
      px(cx + 1, cy + 2, 1, 1, '#FFF6E5'); // ice glint
      px(cx + 2, cy - 2, 1, 3, p.straw); // golden-tan straw
    };

    // ---- ARMS / SIGNATURE POSES ----
    const wristCol = isHer ? p.jacket : p.skin;
    if (st === 'LP' || st === 'MP' || st === 'HP') {
      const reach = st === 'HP' ? 14 : st === 'MP' ? 11 : 9;
      px(-4 + leanX, ty + 2, 4, 4, isHer ? p.jacketShade : p.jacket);
      px(2 + leanX, ty + 1, reach, 4, OUTLINE);
      px(2 + leanX, ty + 2, reach - 3, 2, isHer ? p.jacket : p.jacketShade);
      // Blue wristband on HIM's extended right wrist
      if (!isHer) px(reach - 3 + leanX, ty + 2, 2, 2, p.wristband);
      px(reach - 1 + leanX, ty + 2, 3, 2, p.skin);
      if (st === 'HP') px(reach + 3 + leanX, ty, 3, 6, p.accent);
    } else if (st === 'hadouken' || st === 'super') {
      px(1 + leanX, ty + 1, 10, 5, OUTLINE);
      px(1 + leanX, ty + 2, 7, 3, isHer ? p.jacket : p.jacketShade);
      if (!isHer) px(6 + leanX, ty + 2, 2, 3, p.wristband);
      px(8 + leanX, ty + 2, 3, 3, p.skin);
      px(11 + leanX, ty, 5, 6, p.accent);
      px(12 + leanX, ty + 1, 3, 4, '#FFF6E5');
    } else if (st === 'block') {
      px(1 + leanX, ty, 4, 8, OUTLINE);
      px(2 + leanX, ty + 1, 2, 6, isHer ? p.jacket : p.jacketShade);
      if (!isHer) px(2 + leanX, ty + 2, 2, 1, p.wristband);
    } else if (st === 'kiss_giver') {
      // Lean forward blowing/giving a mandatory virtual kiss!
      px(3 + leanX, ty + 1, 5, 3, isHer ? p.jacket : p.jacketShade);
      if (!isHer) px(6 + leanX, ty + 1, 2, 2, p.wristband);
      const floatX = 11 + Math.round((tick % 24) * 0.45);
      const floatY = hy + 1 - Math.round(Math.sin(tick * 0.25) * 2);
      px(floatX, floatY, 2, 2, '#FF4D79');
      px(floatX + 3, floatY, 2, 2, '#FF4D79');
      px(floatX, floatY + 2, 5, 2, '#FF4D79');
      px(floatX + 1, floatY + 4, 3, 1, '#FF4D79');
    } else if (st === 'kiss_receiver') {
      // Shy blushing pose receiving the mandatory virtual kiss!
      px(-4 + leanX, ty + 2, 3, 4, isHer ? p.jacketShade : p.jacket);
      px(3 + leanX, ty + 2, 3, 4, isHer ? p.jacket : p.jacketShade);
      px(2 + leanX, hy + 5, 2, 1, '#FF4D79');
      const bob = Math.sin(tick * 0.2) * 2;
      px(-2, hy - 8 + bob * 0.25, 2, 2, '#FF4D79');
      px(1, hy - 8 + bob * 0.25, 2, 2, '#FF4D79');
      px(-2, hy - 6 + bob * 0.25, 5, 2, '#FF4D79');
    } else if (st === 'offer_peace_gift' || st === 'kneel_flowers') {
      // Offering pixel flowers AND (for HER) an iced coffee cup!
      px(3 + leanX, ty + 2, 7, 3, isHer ? p.jacket : p.jacketShade);
      if (!isHer) px(7 + leanX, ty + 2, 2, 3, p.wristband);
      // Pixel flowers bouquet
      px(9 + leanX, ty - 2, 2, 7, '#38e57c');
      px(11 + leanX, ty - 1, 2, 5, '#38e57c');
      px(8 + leanX, ty - 5, 4, 4, '#FF4D79');
      px(11 + leanX, ty - 4, 4, 4, '#FFD13B');
      px(9 + leanX, ty - 7, 3, 3, '#FFF6E5');
      // Back hand holding iced coffee cup for HER's peace offering!
      if (isHer) {
        px(-5 + leanX, ty + 2, 3, 4, p.jacketShade);
        drawIcedCup(-8 + leanX, ty - 3);
      }
      const bob = Math.sin(tick * 0.14) * 2;
      px(-1, hy - 8 + bob * 0.25, 2, 2, '#FF4D79');
      px(2, hy - 8 + bob * 0.25, 2, 2, '#FF4D79');
      px(-1, hy - 6 + bob * 0.25, 5, 2, '#FF4D79');
    } else if (st === 'taunt') {
      px(3 + leanX, ty - 3, 3, 5, isHer ? p.jacket : p.jacketShade);
      if (isHer) {
        drawIcedCup(4 + leanX, ty - 8);
      } else {
        px(3 + leanX, ty - 3, 2, 1, p.wristband);
        // Glowing pixel phone held up in taunt!
        px(4 + leanX, ty - 7, 3, 4, OUTLINE);
        px(5 + leanX, ty - 6, 1, 2, '#38E8FF');
      }
    } else if (st === 'victory') {
      px(2 + leanX, ty - 7, 3, 8, isHer ? p.jacket : p.jacketShade);
      if (isHer) {
        // Raised clear iced drink cup in victory pose!
        drawIcedCup(2 + leanX, ty - 12);
      } else {
        px(2 + leanX, ty - 6, 3, 1, p.wristband);
        // Holding out pixel flowers in victory!
        px(4 + leanX, ty - 10, 2, 5, '#38e57c');
        px(3 + leanX, ty - 13, 4, 3, '#FF4D79');
        px(5 + leanX, ty - 12, 3, 2, '#FFD13B');
      }
      const bob = Math.sin(tick * 0.15) * 2;
      px(-2, hy - 9 + bob * 0.25, 2, 2, '#FF4D79');
      px(1, hy - 9 + bob * 0.25, 2, 2, '#FF4D79');
      px(-2, hy - 7 + bob * 0.25, 5, 2, '#FF4D79');
      px(-1, hy - 5 + bob * 0.25, 3, 1, '#FF4D79');
    } else {
      // Idle / Walk guard arms
      px(-4 + leanX, ty + 2, 4, 4, isHer ? p.jacketShade : p.jacket);
      px(-4 + leanX, ty + 5, 2, 2, p.skin);
      px(3 + leanX, ty + 1, 4, 4, isHer ? p.jacket : p.jacketShade);
      if (!isHer) {
        // Blue wristband (#2D6CDF) on his right wrist!
        px(5 + leanX, ty + 2, 2, 2, p.wristband);
        px(6 + leanX, ty + 2, 2, 2, p.skin);
      } else {
        // Signature iced drink cup in HER idle pose!
        px(5 + leanX, ty + 2, 2, 2, wristCol);
        drawIcedCup(6 + leanX, ty - 2);
      }
    }

    ctx.restore();
  }

  // ---- 5. PROJECTILE (ICED-COFFEE SPLASH / HEART HADOUKEN & SUPER) ----
  function drawProjectile(ctx, proj, tick) {
    ctx.save();
    ctx.translate(Math.round(proj.x), Math.round(proj.y));
    const pulse = (Math.sin(tick * 0.6) + 1) * 0.5;
    const isHerProj = proj.owner && proj.owner.id === 'her';

    if (proj.isSuper) {
      ctx.fillStyle = proj.color;
      ctx.fillRect(-26, -24, 52, 48);
      ctx.fillStyle = proj.core;
      ctx.fillRect(-18, -16, 36, 32);
      ctx.fillStyle = '#FFF6E5';
      ctx.fillRect(-10, -8, 20, 16);
      for (let i = 1; i <= 3; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#FFD13B' : '#FF4D79';
        ctx.fillRect(-proj.dir * i * 20 - 6, -6 + Math.sin(tick * 0.4 + i) * 6, 12, 12);
      }
    } else if (isHerProj) {
      // HER Signature: Iced-Coffee Splash + Heart Burst!
      ctx.fillStyle = '#CFE8F5';
      ctx.fillRect(-13, -10, 26, 20);
      ctx.fillStyle = '#6E472B';
      ctx.fillRect(-10, -7, 20, 14);
      // Coffee splash droplets
      ctx.fillStyle = '#E2B66D';
      ctx.fillRect(-proj.dir * 16, -9 + Math.round(pulse * 4), 5, 5);
      ctx.fillRect(-proj.dir * 14, 5 - Math.round(pulse * 3), 4, 4);
      // Heart burst center
      ctx.fillStyle = '#FF4D79';
      ctx.fillRect(-6, -4, 5, 5);
      ctx.fillRect(1, -4, 5, 5);
      ctx.fillRect(-6, 0, 12, 4);
      ctx.fillRect(-3, 4, 6, 2);
      ctx.fillStyle = '#FFF6E5';
      ctx.fillRect(-2, -2, 4, 3);
    } else {
      // HIM Signature: Glowing 16-Bit Fireball Projectile
      const s = 3 + Math.round(pulse);
      ctx.fillStyle = '#E62E45';
      ctx.fillRect(-s * 4, -s * 3, s * 8, s * 6);
      ctx.fillStyle = '#F08A5D';
      ctx.fillRect(-s * 3, -s * 2, s * 6, s * 4);
      // Trailing flame tail behind fireball
      ctx.fillStyle = '#E62E45';
      ctx.fillRect(-proj.dir * (s * 5) - 4, -s * 2 + Math.round(pulse * 3), 10, 6);
      ctx.fillStyle = '#FFD13B';
      ctx.fillRect(-proj.dir * (s * 4) - 2, -2, 8, 5);
      ctx.fillRect(-6, -4, 12, 8);
      ctx.fillStyle = '#FFF6E5';
      ctx.fillRect(-3, -2, 6, 4);
    }
    ctx.restore();
  }

  // ---- 5B. KIDDO GOKU-STYLE CYAN BLUE KAMEHAMEHA BEAM ----
  function drawKamehamehaBeam(ctx, originX, originY, dir, beamLen, tick) {
    ctx.save();
    const ox = Math.round(originX);
    const oy = Math.round(originY);
    const len = Math.max(24, Math.round(beamLen));
    const xStart = dir > 0 ? ox : ox - len;
    const pulse = Math.sin(tick * 0.9) * 3;
    const outerH = Math.round(28 + pulse);
    const midH = Math.round(18 + pulse * 0.6);
    const coreH = 8;

    // Outer electric blue energy halo
    ctx.fillStyle = 'rgba(11, 108, 255, 0.55)';
    ctx.fillRect(xStart, oy - Math.floor(outerH / 2), len, outerH);

    // Bright cyan-blue Dragon Ball Z aura
    ctx.fillStyle = '#38E8FF';
    ctx.fillRect(xStart, oy - Math.floor(midH / 2), len, midH);

    // Origin palm energy sphere + concentric shock rings
    const sphereR = 16 + Math.round(pulse);
    ctx.fillStyle = '#0B6CFF';
    ctx.fillRect(ox - sphereR, oy - sphereR, sphereR * 2, sphereR * 2);
    ctx.fillStyle = '#38E8FF';
    ctx.fillRect(ox - sphereR + 4, oy - sphereR + 4, (sphereR - 4) * 2, (sphereR - 4) * 2);

    // Traveling shock rings down the beam
    for (let i = 0; i < 4; i++) {
      const rx = ox + dir * ((tick * 16 + i * 78) % len);
      ctx.fillStyle = '#0B6CFF';
      ctx.fillRect(Math.round(rx - 3), oy - Math.floor(outerH / 2) - 4, 6, outerH + 8);
      ctx.fillStyle = '#FFF6E5';
      ctx.fillRect(Math.round(rx - 1), oy - Math.floor(midH / 2) - 2, 3, midH + 4);
    }

    // White-hot inner core
    ctx.fillStyle = '#FFF6E5';
    ctx.fillRect(xStart, oy - Math.floor(coreH / 2), len, coreH);
    ctx.fillRect(ox - 8, oy - 8, 16, 16);

    ctx.restore();
  }

  // ---- 6. HIT / BLOCK / HEART SPARKS ----
  function drawSpark(ctx, sp) {
    ctx.save();
    ctx.translate(Math.round(sp.x), Math.round(sp.y));
    const ratio = 1 - sp.age / sp.maxAge;
    const size = Math.max(4, Math.round(sp.size * (0.6 + ratio * 0.8)));

    if (sp.type === 'block') {
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(-size, -3, size * 2, 6);
      ctx.fillRect(-3, -size, 6, size * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-4, -4, 8, 8);
    } else {
      // Starburst hit spark
      ctx.fillStyle = sp.type === 'super' ? '#ff4d8d' : '#ff7b00';
      ctx.fillRect(-size, -4, size * 2, 8);
      ctx.fillRect(-4, -size, 8, size * 2);
      ctx.fillStyle = '#ffe600';
      ctx.fillRect(-size * 0.65, -size * 0.65, size * 1.3, size * 1.3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-4, -4, 8, 8);
    }
    ctx.restore();
  }

  // ---- 7. WALKABLE 16-BIT TOP-DOWN CHARACTER SPRITES (STORYLINE & HUB) ----
  // Renders crisp RPG-style pixel character centered horizontally at (x, y) bottom feet
  function drawTopDownCharacter(ctx, opts, tick) {
    const id = opts.id || 'him';
    const dir = opts.dir || 'down'; // 'down' | 'up' | 'left' | 'right'
    const moving = Boolean(opts.moving);
    const expr = opts.expr || 'normal'; // 'normal' | 'confused' | 'texting' | 'blush' | 'happy' | 'determined'
    const scale = opts.scale || 3;

    const cfg = window.STORY_CONFIG.CHARACTERS[id] || {
      palette: {
        skin: '#f5c29b',
        skinShade: '#d4956a',
        hair: '#3d312a',
        headband: '#38e57c',
        shirt: '#64748b',
        shirtShade: '#475569',
        pants: '#1e293b',
        accent: '#FFD13B'
      }
    };
    const p = cfg.palette;
    const isHer = id === 'her';
    const isHim = id === 'him';

    ctx.save();
    ctx.translate(Math.round(opts.x), Math.round(opts.y));

    // Soft pixel shadow under feet
    ctx.fillStyle = 'rgba(18, 16, 30, 0.45)';
    ctx.fillRect(-6 * scale, -1 * scale, 12 * scale, 3 * scale);

    const stepFrame = moving ? Math.floor(tick / 7) % 4 : 0;
    const zLift = Math.max(0, Math.round(opts.z || 0));
    const isCrouch = Boolean(opts.crouching);
    const isPunch = Boolean(opts.punching);
    const isCharging = Boolean(opts.charging);
    const bobY = (moving ? (stepFrame % 2 === 1 ? -1 : 0) : (Math.floor(tick / 18) % 2 === 0 ? 0 : -0.5)) - zLift / scale + (isCrouch ? 3 : 0);
    const wobbleX = expr === 'confused' ? Math.round(Math.sin(tick * 0.45) * 1) : 0;

    const px = (gx, gy, gw, gh, col) => block(ctx, wobbleX * scale, bobY * scale, scale, gx, gy, gw, gh, col);

    // Legs / Shoes
    const leftLegY = isCrouch ? -2 : (stepFrame === 1 ? -4 : -3);
    const rightLegY = isCrouch ? -2 : (stepFrame === 3 ? -4 : -3);
    px(-4, leftLegY - (isCrouch ? 1 : 2), 3, isCrouch ? 3 : 4, p.pants || '#1F222E');
    px(1, rightLegY - (isCrouch ? 1 : 2), 3, isCrouch ? 3 : 4, p.pants || '#1F222E');
    px(-4, leftLegY + 1, 3, 2, isHer ? (p.sneakers || '#F5F6FA') : (p.sneakers || '#181920'));
    px(1, rightLegY + 1, 3, 2, isHer ? (p.sneakers || '#F5F6FA') : (p.sneakers || '#181920'));

    // Torso / Jacket
    px(-5, -11, 10, 7, OUTLINE);
    if (isHer) {
      px(-4, -10, 8, 5, p.jacket || '#F5F6FA');
      px(-4, -7, 8, 2, p.jacketShade || '#D5D9E4');
      px(0, -10, 1, 5, p.zipper || '#B8C0CC'); // silver zipper
    } else if (isHim) {
      px(-4, -10, 8, 5, p.jacket || '#181920');
      px(-4, -10, 8, 1, p.jacketShade || '#2A2C38'); // high collar rim
      px(0, -10, 1, 5, '#2f3242');
      px(1, -9, 2, 2, p.crest || '#EAEAEA'); // white Viking crest on left chest
    } else {
      px(-4, -10, 8, 5, p.shirt || '#64748b');
      px(-4, -7, 8, 2, p.shirtShade || '#475569');
    }

    // Arms
    const armSwing = moving ? (stepFrame === 1 ? 1 : stepFrame === 3 ? -1 : 0) : 0;
    const armCol = isHer ? (p.jacket || '#F5F6FA') : isHim ? (p.jacket || '#181920') : (p.shirt || '#64748b');
    if (expr === 'texting') {
      px(-6, -10, 2, 4, armCol);
      px(4, -10, 2, 4, armCol);
      px(-2, -9, 4, 3, p.skin);
      px(-2, -10, 4, 3, OUTLINE);
      px(-1, -9, 2, 2, '#38E8FF');
    } else if (expr === 'crying') {
      // Holding phone to ear while crying on call!
      px(-6, -10, 2, 4, armCol);
      px(4, -13, 2, 4, armCol);
      px(4, -15, 2, 3, OUTLINE); // phone at ear
      px(5, -14, 1, 2, '#38E8FF');
    } else if (expr === 'offer_peace_gift') {
      // HER holding flowers + iced coffee cup!
      px(-6, -10, 2, 4, armCol);
      px(-8, -13, 2, 4, p.cup || '#CFE8F5');
      px(-8, -12, 2, 3, p.coffee || '#6E472B');
      px(-7, -15, 1, 3, p.straw || '#E2B66D');
      px(4, -10, 2, 4, armCol);
      px(5, -13, 2, 4, '#38e57c');
      px(4, -16, 3, 3, '#FF4D79');
      px(6, -15, 2, 2, '#FFD13B');
    } else if (isPunch) {
      const punchDir = dir === 'left' ? -1 : 1;
      px(punchDir > 0 ? -6 : 4, ty + 2, 2, 4, armCol);
      px(punchDir > 0 ? 4 : -10, ty + 1, 6, 3, armCol);
      px(punchDir > 0 ? 10 : -12, ty + 1, 2, 3, isHer ? '#FF4D79' : '#FFD13B');
    } else if (isCharging) {
      const aimDir = dir === 'left' ? -1 : 1;
      px(aimDir * 4 - 2, ty + 1, 5, 4, armCol);
      px(aimDir * 7 - 2, ty, 4, 4, '#0B6CFF');
      px(aimDir * 7 - 1, ty + 1, 2, 2, '#FFF6E5');
    } else if (expr === 'confused') {
      px(-7, -12, 2, 4, armCol);
      px(-7, -13, 2, 2, p.skin);
      px(5, -10, 2, 4, armCol);
      px(5, -6, 2, 2, p.skin);
    } else {
      px(-6, -10 + armSwing, 2, 4, armCol);
      if (isHim) px(-6, -7 + armSwing, 2, 1, p.wristband || '#2D6CDF'); // blue wristband on right wrist!
      px(-6, -6 + armSwing, 2, 2, p.skin);
      px(4, -10 - armSwing, 2, 4, armCol);
      px(4, -6 - armSwing, 2, 2, p.skin);
      if (isHer && !moving) {
        // Clear iced coffee cup in HER idle stance
        px(5, -11, 3, 4, OUTLINE);
        px(6, -10, 1, 2, p.coffee || '#6E472B');
        px(6, -12, 1, 2, p.straw || '#E2B66D');
      }
    }

    // Head
    px(-5, -19, 10, 9, OUTLINE);
    if (isHer) {
      // Soft taupe-grey hijab (#8D847E) over black inner layer (#16161C)
      px(-4, -18, 8, 8, p.hijab || '#8D847E');
      px(-3, -17, 6, 6, p.innerLayer || '#16161C');
      px(-3, -16, 6, 5, p.skin);
    } else {
      px(-4, -18, 8, 7, p.skin);
    }

    if (dir === 'up') {
      if (isHer) {
        px(-4, -18, 8, 8, p.hijab || '#8D847E');
      } else {
        px(-4, -18, 8, 7, p.hair || '#1C1B22');
      }
    } else {
      if (!isHer) {
        px(-4, -19, 8, 3, p.hair || '#1C1B22');
        px(-2, -19, 4, 1, '#2f2e3b');
      }

      const eyeShift = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
      if (expr === 'confused') {
        px(-3 + eyeShift, -15, 2, 2, '#FFF6E5');
        px(1 + eyeShift, -14, 2, 1, OUTLINE);
        px(-2 + eyeShift, -15, 1, 1, OUTLINE);
        px(-1 + eyeShift, -12, 3, 1, OUTLINE);
      } else {
        const eyeCol = isHer ? (p.eyes || '#2E1A12') : OUTLINE;
        px(-3 + eyeShift, -15, 2, 2, '#FFF6E5');
        px(1 + eyeShift, -15, 2, 2, '#FFF6E5');
        px(-2 + eyeShift, -15, 1, 2, eyeCol);
        px(2 + eyeShift, -15, 1, 2, eyeCol);

        if (isHim) {
          // Full neat beard & mustache (#1C1B22) + friendly grin
          px(-3 + eyeShift, -13, 6, 3, p.beard || '#1C1B22');
          px(-1 + eyeShift, -12, 2, 1, '#FFF6E5');
        }
        if (expr === 'crying') {
          // Animated pixel tears streaming down!
          const tearOffset = Math.floor(tick / 6) % 2;
          px(-3 + eyeShift, -13 + tearOffset, 1, 2, '#38E8FF');
          px(2 + eyeShift, -13 + ((tearOffset + 1) % 2), 1, 2, '#38E8FF');
        } else if (expr === 'blush') {
          px(-4 + eyeShift, -13, 2, 1, '#FF4D79');
          px(2 + eyeShift, -13, 2, 1, '#FF4D79');
        } else if (expr === 'happy' && isHer) {
          px(-1 + eyeShift, -12, 2, 1, '#b84a5e');
        }
      }
    }

    // Floating expression indicator above head
    if (expr === 'confused') {
      const bounceQ = Math.round(Math.sin(tick * 0.3) * 2);
      ctx.fillStyle = '#12101E';
      ctx.fillRect(-14, -24 * scale + bounceQ - 10, 28, 16);
      ctx.strokeStyle = '#FFD13B';
      ctx.lineWidth = 2;
      ctx.strokeRect(-14, -24 * scale + bounceQ - 10, 28, 16);
      ctx.fillStyle = '#FF4D79';
      ctx.font = 'bold 10px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('?!', 0, -24 * scale + bounceQ + 3);
    } else if (expr === 'blush') {
      const bobH = Math.round(Math.sin(tick * 0.14) * 2);
      px(-2, -24 + bobH * 0.3, 2, 2, '#FF4D79');
      px(1, -24 + bobH * 0.3, 2, 2, '#FF4D79');
      px(-2, -22 + bobH * 0.3, 5, 2, '#FF4D79');
      px(-1, -20 + bobH * 0.3, 3, 1, '#FF4D79');
    }

    ctx.restore();
  }

  function drawSpeechBubble(ctx, x, y, text, borderColor = '#FFD13B') {
    ctx.save();
    ctx.font = '9px "Press Start 2P", monospace';
    const paddingX = 10;
    const textW = ctx.measureText(text).width;
    const boxW = Math.min(340, Math.max(80, textW + paddingX * 2));
    const boxH = 26;
    const bx = Math.round(Math.max(10, Math.min(640 - boxW - 10, x - boxW / 2)));
    const by = Math.round(Math.max(8, y - boxH));

    ctx.fillStyle = '#12101E';
    ctx.fillRect(bx, by, boxW, boxH);
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, boxW, boxH);

    // Bubble pointer
    ctx.fillStyle = borderColor;
    ctx.fillRect(Math.round(x - 3), by + boxH, 6, 4);

    ctx.fillStyle = '#FFF6E5';
    ctx.textAlign = 'center';
    ctx.fillText(text, bx + boxW / 2, by + 17);
    ctx.restore();
  }

  // ---- 8. COLLECTIBLE PIXEL KEEPSAKES (STAGE 2 COMBO DROPS) ----
  function drawKeepsake(ctx, item, tick) {
    ctx.save();
    const bob = Math.round(Math.sin(tick * 0.16) * 3);
    ctx.translate(Math.round(item.x), Math.round(item.y + bob));

    // Glowing gold pedestal aura
    ctx.fillStyle = 'rgba(255, 209, 59, 0.25)';
    ctx.fillRect(-14, -22, 28, 24);

    // Pixel keepsake icon box
    ctx.fillStyle = '#12101E';
    ctx.fillRect(-10, -20, 20, 20);
    ctx.strokeStyle = '#FFD13B';
    ctx.lineWidth = 2;
    ctx.strokeRect(-10, -20, 20, 20);

    // Mini pixel art heart / gift inside
    ctx.fillStyle = '#FF4D79';
    ctx.fillRect(-5, -15, 4, 4);
    ctx.fillRect(1, -15, 4, 4);
    ctx.fillRect(-5, -11, 10, 4);
    ctx.fillRect(-3, -7, 6, 2);
    ctx.fillStyle = '#38E8FF';
    ctx.fillRect(-2, -14, 2, 2);

    ctx.fillStyle = '#FFF6E5';
    ctx.font = '6px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(item.label, 0, -24);
    ctx.restore();
  }

  window.PixelSprites = {
    drawMoodIcon,
    drawMenuIcon,
    drawPortrait,
    drawFighterSprite,
    drawProjectile,
    drawKamehamehaBeam,
    drawSpark,
    drawTopDownCharacter,
    drawSpeechBubble,
    drawKeepsake
  };
})();
