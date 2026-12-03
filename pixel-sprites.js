/* ==========================================================================
   PIXEL-SPRITES.JS — 16-Bit Pixel Art Fighter Sprites, Portraits & Icons
   ========================================================================== */

(function () {
  const OUTLINE = '#101223';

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

  // ---- 3. FIGHTER PORTRAITS (16x16 pixel grid) ----
  function drawPortrait(canvas, fighterId) {
    if (!canvas) return;
    const cfg = window.STORY_CONFIG.CHARACTERS[fighterId] || window.STORY_CONFIG.CHARACTERS.him;
    const p = cfg.palette;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const w = canvas.width;
    const h = canvas.height;

    // Arcade portrait backdrop gradient
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, fighterId === 'him' ? '#0f2f5c' : '#57123b');
    grad.addColorStop(1, '#090c1f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const grid = 16;
    const s = Math.floor(Math.min(w, h) / grid);
    const ox = Math.floor((w - grid * s) / 2);
    const oy = Math.floor((h - grid * s) / 2);

    const px = (gx, gy, gw, gh, col) => block(ctx, ox, oy, s, gx, gy, gw, gh, col);

    if (fighterId === 'him') {
      // Spiky hair + red headband + determined grin + white gi shoulders
      px(3, 1, 10, 4, p.hair);
      px(2, 2, 2, 3, p.hair);
      px(12, 2, 2, 3, p.hair);
      px(4, 0, 2, 2, p.hair);
      px(8, 0, 3, 2, p.hair);

      // Headband
      px(3, 4, 10, 2, p.headband);
      px(13, 5, 2, 1, p.headband);
      px(14, 6, 1, 2, p.headband);

      // Face
      px(4, 6, 8, 6, p.skin);
      px(4, 10, 8, 2, p.skinShade);
      // Eyes & brows
      px(5, 7, 2, 1, OUTLINE);
      px(9, 7, 2, 1, OUTLINE);
      px(5, 8, 2, 1, '#fff');
      px(9, 8, 2, 1, '#fff');
      px(6, 8, 1, 1, OUTLINE);
      px(10, 8, 1, 1, OUTLINE);
      // Grin
      px(6, 10, 4, 1, '#fff');

      // Gi shoulders & collar
      px(2, 12, 12, 4, p.outfit);
      px(2, 14, 12, 2, p.outfitShade);
      px(6, 12, 4, 3, p.skinShade);
      px(5, 12, 2, 4, p.outfitShade);
      px(9, 12, 2, 4, p.outfitShade);
    } else {
      // Twin buns with gold ribbons + bangs + blue qipao collar
      px(1, 2, 3, 4, p.hair);
      px(12, 2, 3, 4, p.hair);
      px(1, 2, 3, 1, p.headband);
      px(12, 2, 3, 1, p.headband);
      px(1, 5, 1, 3, p.headband);
      px(14, 5, 1, 3, p.headband);

      // Top hair & bangs
      px(4, 1, 8, 4, p.hair);
      px(4, 4, 2, 3, p.hair);
      px(10, 4, 2, 3, p.hair);

      // Face
      px(4, 5, 8, 7, p.skin);
      px(4, 11, 8, 1, p.skinShade);
      // Expressive eyes + blush
      px(5, 7, 2, 2, '#fff');
      px(9, 7, 2, 2, '#fff');
      px(6, 7, 1, 2, OUTLINE);
      px(10, 7, 1, 2, OUTLINE);
      px(4, 9, 2, 1, '#ff85a2');
      px(10, 9, 2, 1, '#ff85a2');
      // Smile
      px(7, 10, 2, 1, '#d9486b');

      // Blue outfit + gold trim
      px(2, 12, 12, 4, p.outfit);
      px(5, 12, 6, 1, p.belt);
      px(2, 14, 12, 2, p.outfitShade);
      px(6, 12, 4, 2, p.skinShade);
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
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.fillRect(-shadowW / 2, airDelta - 2, shadowW, 7);

    // Super aura glow
    if (fighter.state === 'super' || fighter.superAura > 0) {
      const pulse = (Math.sin(tick * 0.45) + 1) * 0.5;
      ctx.fillStyle = isHer
        ? `rgba(255, 77, 141, ${0.22 + pulse * 0.25})`
        : `rgba(0, 229, 255, ${0.22 + pulse * 0.25})`;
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
      // Lying horizontally
      px(-13, -6, 24, 5, OUTLINE);
      px(-12, -5, 6, 4, p.hair);
      px(-10, -5, 4, 3, p.skin);
      px(-6, -5, 10, 4, p.outfit);
      px(4, -5, 7, 3, p.outfitShade);
      px(10, -6, 2, 4, p.skin);
      ctx.restore();
      return;
    }

    const isCrouch = st === 'crouch' || st === 'crouchKick' || st === 'kneel_flowers';
    const bodyDrop = isCrouch ? 6 : 0;
    const leanX = st === 'hit' ? -2 : (st === 'hadouken' || st === 'HP' || st === 'MP' || st === 'kneel_flowers') ? 2 : 0;

    // ---- LEGS ----
    if (st === 'LK' || st === 'MK' || st === 'HK' || st === 'crouchKick') {
      // Planted back leg
      px(-5, -10 + bodyDrop, 4, 9 - bodyDrop, OUTLINE);
      px(-4, -10 + bodyDrop, 3, 8 - bodyDrop, p.outfitShade);
      px(-5, -2, 4, 2, p.skin);
      // Extended kicking leg!
      const kickY = st === 'HK' ? -15 : st === 'MK' ? -11 : st === 'crouchKick' ? -4 : -9;
      const kickReach = st === 'HK' ? 14 : st === 'MK' ? 12 : st === 'crouchKick' ? 13 : 10;
      px(0, kickY, kickReach, 4, OUTLINE);
      px(0, kickY + 1, kickReach - 2, 2, p.outfit);
      px(kickReach - 3, kickY, 4, 3, isHer ? '#fff' : p.skin);
      if (st === 'HK') {
        px(kickReach, kickY - 1, 3, 4, p.accent);
      }
    } else if (st === 'jump') {
      // Tucked jump legs
      px(-6, -11, 5, 6, p.outfitShade);
      px(1, -13, 5, 6, p.outfit);
      px(-6, -6, 4, 2, p.skin);
      px(2, -8, 4, 2, p.skin);
    } else if (isCrouch) {
      px(-7, -6, 6, 5, p.outfitShade);
      px(1, -6, 6, 5, p.outfit);
      px(-7, -2, 5, 2, isHer ? '#fff' : p.skin);
      px(2, -2, 5, 2, isHer ? '#fff' : p.skin);
    } else {
      // Standing / Walking legs
      const stride = walkStep === 1 ? 2 : walkStep === 3 ? -2 : 0;
      px(-6 - stride, -10, 5, 9, OUTLINE);
      px(-5 - stride, -10, 3, 8, p.outfitShade);
      px(-6 - stride, -2, 4, 2, isHer ? '#fff' : p.skin);

      px(1 + stride, -10, 5, 9, OUTLINE);
      px(2 + stride, -10, 3, 8, p.outfit);
      px(2 + stride, -2, 4, 2, isHer ? '#fff' : p.skin);
    }

    // ---- TORSO ----
    const ty = -19 + bounce + bodyDrop;
    px(-6 + leanX, ty, 12, 10, OUTLINE);
    px(-5 + leanX, ty + 1, 10, 8, p.outfit);
    px(-5 + leanX, ty + 5, 5, 4, p.outfitShade);
    // Belt / Sash
    px(-5 + leanX, ty + 7, 10, 2, p.belt);
    if (isHer) {
      // Skirt flaps & gold trim
      px(-6 + leanX, ty + 8, 12, 3, p.outfit);
      px(-5 + leanX, ty + 1, 10, 1, p.belt);
    } else {
      // Open V-neck gi chest
      px(-1 + leanX, ty + 1, 3, 3, p.skinShade);
    }

    // ---- HEAD ----
    const hy = ty - 8;
    px(-4 + leanX, hy, 8, 8, OUTLINE);
    px(-3 + leanX, hy + 1, 6, 6, p.skin);
    // Eyes
    px(1 + leanX, hy + 3, 2, 1, '#fff');
    px(2 + leanX, hy + 3, 1, 1, OUTLINE);

    if (isHer) {
      // Twin buns + ribbon tails
      px(-6 + leanX, hy - 1, 3, 3, p.hair);
      px(-4 + leanX, hy - 1, 8, 3, p.hair);
      px(-6 + leanX, hy - 1, 2, 1, p.headband);
      const flutter = Math.floor(tick / 8) % 2;
      px(-7 + leanX, hy + 1 + flutter, 2, 3, p.headband);
    } else {
      // Spiky hair + red headband + fluttering tails
      px(-4 + leanX, hy - 2, 8, 3, p.hair);
      px(-5 + leanX, hy - 1, 2, 2, p.hair);
      px(2 + leanX, hy - 3, 2, 2, p.hair);
      px(-4 + leanX, hy + 1, 8, 2, p.headband);
      const flutter = Math.floor(tick / 7) % 2;
      px(-7 + leanX, hy + 1 + flutter, 3, 1, p.headband);
      px(-8 + leanX, hy + 2 + flutter, 2, 1, p.headband);
    }

    // ---- ARMS / ATTACK POSES ----
    if (st === 'LP' || st === 'MP' || st === 'HP') {
      const reach = st === 'HP' ? 14 : st === 'MP' ? 11 : 9;
      px(-4 + leanX, ty + 2, 4, 4, p.skinShade);
      px(2 + leanX, ty + 1, reach, 4, OUTLINE);
      px(2 + leanX, ty + 2, reach - 2, 2, p.skin);
      px(reach - 1 + leanX, ty + 1, 4, 4, p.gloves);
      if (st === 'HP') {
        px(reach + 3 + leanX, ty, 3, 6, p.accent);
      }
    } else if (st === 'hadouken' || st === 'super') {
      // Two palms thrust forward!
      px(1 + leanX, ty + 1, 10, 5, OUTLINE);
      px(1 + leanX, ty + 2, 8, 3, p.skin);
      px(8 + leanX, ty + 1, 3, 5, p.gloves);
      // Glowing energy orb between hands
      px(11 + leanX, ty, 5, 6, p.accent);
      px(12 + leanX, ty + 1, 3, 4, '#ffffff');
    } else if (st === 'block') {
      // Cross-arm guard
      px(1 + leanX, ty, 4, 8, OUTLINE);
      px(2 + leanX, ty + 1, 2, 6, p.skin);
      px(1 + leanX, ty, 4, 2, p.gloves);
    } else if (st === 'kneel_flowers') {
      // One knee down, holding out pixel flower bouquet!
      px(3 + leanX, ty + 2, 7, 3, p.skin);
      // Stems & green leaves
      px(9 + leanX, ty - 2, 2, 7, '#38e57c');
      px(11 + leanX, ty - 1, 2, 5, '#38e57c');
      // Colorful pixel blossoms (#FF4D79, #FFD13B, #FFF6E5)
      px(8 + leanX, ty - 5, 4, 4, '#FF4D79');
      px(11 + leanX, ty - 4, 4, 4, '#FFD13B');
      px(9 + leanX, ty - 7, 3, 3, '#FFF6E5');
      // Floating heart
      const bob = Math.sin(tick * 0.14) * 2;
      px(-1, hy - 8 + bob * 0.25, 2, 2, '#FF4D79');
      px(2, hy - 8 + bob * 0.25, 2, 2, '#FF4D79');
      px(-1, hy - 6 + bob * 0.25, 5, 2, '#FF4D79');
    } else if (st === 'taunt') {
      // Confident beckon / raised fist taunt
      px(3 + leanX, ty - 4, 3, 6, p.skin);
      px(2 + leanX, ty - 6, 4, 3, p.gloves);
      px(-5 + leanX, ty + 2, 3, 4, p.gloves);
    } else if (st === 'victory') {
      // Raised celebratory fist / peace sign!
      px(2 + leanX, ty - 8, 3, 9, p.skin);
      px(1 + leanX, ty - 10, 4, 3, p.gloves);
      px(-6 + leanX, ty + 2, 3, 4, p.gloves);
      // Floating pixel heart above victory pose
      const bob = Math.sin(tick * 0.15) * 2;
      px(-2, hy - 9 + bob * 0.25, 2, 2, '#ff4d8d');
      px(1, hy - 9 + bob * 0.25, 2, 2, '#ff4d8d');
      px(-2, hy - 7 + bob * 0.25, 5, 2, '#ff4d8d');
      px(-1, hy - 5 + bob * 0.25, 3, 1, '#ff4d8d');
    } else {
      // Standard fighting guard arms
      px(-4 + leanX, ty + 2, 4, 4, p.skinShade);
      px(-4 + leanX, ty + 4, 3, 3, p.gloves);
      px(3 + leanX, ty + 1, 4, 4, p.skin);
      px(5 + leanX, ty + 1, 3, 3, p.gloves);
    }

    ctx.restore();
  }

  // ---- 5. PROJECTILE (HEART HADOUKEN & SUPER BEAM) ----
  function drawProjectile(ctx, proj, tick) {
    ctx.save();
    ctx.translate(Math.round(proj.x), Math.round(proj.y));
    const pulse = (Math.sin(tick * 0.6) + 1) * 0.5;

    if (proj.isSuper) {
      // Giant multi-heart Super Wave
      ctx.fillStyle = proj.color;
      ctx.fillRect(-26, -24, 52, 48);
      ctx.fillStyle = proj.core;
      ctx.fillRect(-18, -16, 36, 32);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-10, -8, 20, 16);
      // Trailing pixel hearts
      for (let i = 1; i <= 3; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#ffe600' : '#ff4d8d';
        ctx.fillRect(-proj.dir * i * 20 - 6, -6 + Math.sin(tick * 0.4 + i) * 6, 12, 12);
      }
    } else {
      // Classic Pixel Heart Hadouken fireball
      const s = 3 + Math.round(pulse);
      ctx.fillStyle = proj.color;
      ctx.fillRect(-s * 4, -s * 3, s * 8, s * 6);

      // Pixel heart shape inside
      const hs = 3;
      ctx.fillStyle = proj.core;
      ctx.fillRect(-hs * 3, -hs * 2, hs * 2, hs * 2);
      ctx.fillRect(hs * 1, -hs * 2, hs * 2, hs * 2);
      ctx.fillRect(-hs * 3, 0, hs * 6, hs * 2);
      ctx.fillRect(-hs * 2, hs * 2, hs * 4, hs * 1);
      ctx.fillRect(-hs * 1, hs * 3, hs * 2, hs * 1);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-3, -2, 6, 4);
    }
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
    const bobY = moving ? (stepFrame % 2 === 1 ? -1 : 0) : (Math.floor(tick / 18) % 2 === 0 ? 0 : -0.5);
    const wobbleX = expr === 'confused' ? Math.round(Math.sin(tick * 0.45) * 1) : 0;

    const px = (gx, gy, gw, gh, col) => block(ctx, wobbleX * scale, bobY * scale, scale, gx, gy, gw, gh, col);

    // Legs / Shoes
    const leftLegY = stepFrame === 1 ? -4 : -3;
    const rightLegY = stepFrame === 3 ? -4 : -3;
    px(-4, leftLegY - 2, 3, 4, p.pants || '#1e1b4b');
    px(1, rightLegY - 2, 3, 4, p.pants || '#1e1b4b');
    px(-4, leftLegY + 1, 3, 2, isHer ? '#FFF6E5' : '#2c2540');
    px(1, rightLegY + 1, 3, 2, isHer ? '#FFF6E5' : '#2c2540');

    // Torso / Jacket
    px(-5, -11, 10, 7, OUTLINE);
    px(-4, -10, 8, 5, p.shirt || p.outfit);
    px(-4, -7, 8, 2, p.shirtShade || p.outfitShade);
    if (isHer) {
      px(-5, -6, 10, 2, '#2B2447'); // skirt hem
      px(-1, -10, 2, 4, '#FFD13B'); // ribbon/collar detail
    } else if (isHim) {
      px(-1, -10, 2, 4, '#FFF6E5'); // tee/zipper stripe
    }

    // Arms (holding glowing phone if 'texting', raised if 'confused')
    const armSwing = moving ? (stepFrame === 1 ? 1 : stepFrame === 3 ? -1 : 0) : 0;
    if (expr === 'texting') {
      px(-6, -10, 2, 4, p.shirt || p.outfit);
      px(4, -10, 2, 4, p.shirt || p.outfit);
      px(-2, -9, 4, 3, p.skin);
      // Glowing pixel smartphone
      px(-2, -10, 4, 3, '#12101E');
      px(-1, -9, 2, 2, '#38E8FF');
    } else if (expr === 'confused') {
      px(-7, -12, 2, 4, p.shirt || p.outfit);
      px(-7, -13, 2, 2, p.skin); // hand up scratching head!
      px(5, -10, 2, 4, p.shirt || p.outfit);
      px(5, -6, 2, 2, p.skin);
    } else {
      px(-6, -10 + armSwing, 2, 4, p.shirt || p.outfit);
      px(-6, -6 + armSwing, 2, 2, p.skin);
      px(4, -10 - armSwing, 2, 4, p.shirt || p.outfit);
      px(4, -6 - armSwing, 2, 2, p.skin);
    }

    // Head
    px(-5, -19, 10, 9, OUTLINE);
    px(-4, -18, 8, 7, p.skin);

    if (dir === 'up') {
      // Back of hair
      px(-4, -18, 8, 7, p.hair);
      if (isHer) {
        px(-6, -18, 2, 3, p.headband);
        px(4, -18, 2, 3, p.headband);
      } else if (isHim) {
        px(-4, -16, 8, 2, p.headband);
      }
    } else {
      // Hair top & bangs
      px(-4, -19, 8, 3, p.hair);
      if (isHer) {
        px(-6, -19, 2, 3, p.hair);
        px(4, -19, 2, 3, p.hair);
        px(-6, -19, 2, 1, p.headband);
        px(4, -19, 2, 1, p.headband);
        px(-4, -17, 2, 2, p.hair);
        px(2, -17, 2, 2, p.hair);
      } else if (isHim) {
        px(-3, -20, 2, 2, p.hair);
        px(1, -20, 3, 2, p.hair);
        px(-4, -17, 8, 1, p.headband);
      }

      // Face / Eyes according to direction & expression
      const eyeShift = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
      if (expr === 'confused') {
        // Weirded-out asymmetrical eyes + wavy mouth
        px(-3 + eyeShift, -15, 2, 2, '#FFF6E5');
        px(1 + eyeShift, -14, 2, 1, OUTLINE);
        px(-2 + eyeShift, -15, 1, 1, OUTLINE);
        px(-1 + eyeShift, -12, 3, 1, OUTLINE);
      } else {
        px(-3 + eyeShift, -15, 2, 2, OUTLINE);
        px(1 + eyeShift, -15, 2, 2, OUTLINE);
        px(-3 + eyeShift, -15, 1, 1, '#FFF6E5');
        px(1 + eyeShift, -15, 1, 1, '#FFF6E5');
        if (expr === 'blush') {
          px(-4 + eyeShift, -13, 2, 1, '#FF4D79');
          px(2 + eyeShift, -13, 2, 1, '#FF4D79');
        }
        if (expr === 'happy') {
          px(-1 + eyeShift, -12, 2, 1, '#b8254f');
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
    drawSpark,
    drawTopDownCharacter,
    drawSpeechBubble,
    drawKeepsake
  };
})();
