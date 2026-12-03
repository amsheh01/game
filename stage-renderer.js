/* ==========================================================================
   STAGE-RENDERER.JS — Parallax 16-Bit Stage Backgrounds (Cafe, Pier, Shrine)
   ========================================================================== */

(function () {
  const PETALS = Array.from({ length: 24 }, (_, i) => ({
    x: (i * 37) % 640,
    y: (i * 23) % 320,
    vx: -0.6 - (i % 3) * 0.3,
    vy: 0.55 + (i % 4) * 0.22,
    size: i % 2 === 0 ? 4 : 3
  }));

  const STARS = Array.from({ length: 36 }, (_, i) => ({
    x: (i * 53 + 17) % 640,
    y: (i * 29 + 11) % 150,
    phase: i * 0.7
  }));

  function drawStage(ctx, theme, camOffset, tick, width = 640, height = 360) {
    const floorY = 308;

    if (theme === 'cafe') {
      drawCafeStage(ctx, camOffset, tick, width, height, floorY);
    } else if (theme === 'pier') {
      drawPierStage(ctx, camOffset, tick, width, height, floorY);
    } else {
      drawShrineStage(ctx, camOffset, tick, width, height, floorY);
    }
  }

  // ---- STAGE 1: NEON COFFEE CORNER (HOW WE MET) ----
  function drawCafeStage(ctx, camOffset, tick, w, h, floorY) {
    // Sunset gradient sky
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, '#1e1b4b');
    sky.addColorStop(0.55, '#7c2d56');
    sky.addColorStop(1, '#f97316');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, floorY);

    // Big pixel sun
    ctx.fillStyle = '#fde047';
    ctx.fillRect(460 - camOffset * 0.1, 78, 56, 56);
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(460 - camOffset * 0.1, 114, 56, 20);

    // Distant skyline (parallax 0.25)
    const p1 = -camOffset * 0.25;
    ctx.fillStyle = '#251a47';
    const buildings = [
      [10, 140, 62, 168], [76, 110, 52, 198], [134, 155, 70, 153],
      [212, 95, 58, 213], [280, 135, 74, 173], [362, 118, 60, 190],
      [430, 148, 66, 160], [504, 106, 62, 202], [574, 132, 72, 176]
    ];
    buildings.forEach(([bx, by, bw, bh]) => {
      ctx.fillRect(Math.round(bx + p1), by, bw, bh);
      // Warm pixel windows
      ctx.fillStyle = '#fbbf24';
      for (let wy = by + 12; wy < floorY - 24; wy += 18) {
        for (let wx = bx + 8; wx < bx + bw - 10; wx += 14) {
          if ((wx + wy) % 3 !== 0) {
            ctx.fillRect(Math.round(wx + p1), wy, 6, 8);
          }
        }
      }
      ctx.fillStyle = '#251a47';
    });

    // Mid-ground Coffee Shop Storefront (parallax 0.55)
    const p2 = -camOffset * 0.55;
    const sx = Math.round(160 + p2);
    ctx.fillStyle = '#3b1d2a';
    ctx.fillRect(sx, 144, 320, floorY - 144);
    // Striped awning
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#e6002e' : '#fff5e4';
      ctx.fillRect(sx + i * 20, 178, 20, 18);
    }
    // Glowing Neon "LOVE CAFE" sign
    const glowOn = Math.floor(tick / 20) % 5 !== 0;
    ctx.fillStyle = '#090d22';
    ctx.fillRect(sx + 78, 128, 164, 32);
    ctx.strokeStyle = glowOn ? '#00e5ff' : '#086b7a';
    ctx.lineWidth = 3;
    ctx.strokeRect(sx + 78, 128, 164, 32);
    ctx.fillStyle = glowOn ? '#ff4d8d' : '#8c284d';
    ctx.font = 'bold 14px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('LOVE CAFE', sx + 160, 150);

    // Cozy warm shop windows
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(sx + 24, 210, 112, 72);
    ctx.fillRect(sx + 184, 210, 112, 72);
    // Animated cheering pixel barista silhouette inside
    const bob = Math.floor(tick / 12) % 2 === 0 ? 0 : -3;
    ctx.fillStyle = '#451a03';
    ctx.fillRect(sx + 68, 242 + bob, 22, 40);
    ctx.fillRect(sx + 71, 228 + bob, 16, 14);

    // Sidewalk & Cobblestone Floor (parallax 1.0)
    ctx.fillStyle = '#3b2f4a';
    ctx.fillRect(0, floorY, w, h - floorY);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, floorY, w, 4);

    const p3 = (-camOffset) % 48;
    ctx.fillStyle = '#251d30';
    for (let x = p3 - 48; x < w + 48; x += 48) {
      ctx.fillRect(Math.round(x), floorY + 14, 24, 4);
      ctx.fillRect(Math.round(x + 24), floorY + 32, 24, 4);
    }
  }

  // ---- STAGE 2: STARLIGHT ARCADE PIER (FAVORITE MOMENTS) ----
  function drawPierStage(ctx, camOffset, tick, w, h, floorY) {
    // Night sky
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, '#04071a');
    sky.addColorStop(0.65, '#111b4a');
    sky.addColorStop(1, '#261e5c');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, floorY);

    // Twinkling stars
    STARS.forEach((st) => {
      const bright = Math.sin(tick * 0.08 + st.phase) > 0;
      ctx.fillStyle = bright ? '#ffffff' : '#64748b';
      ctx.fillRect(Math.round(st.x - camOffset * 0.08), st.y, 3, 3);
    });

    // Crescent pixel moon
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(92 - camOffset * 0.1, 44, 34, 34);
    ctx.fillStyle = '#070b24';
    ctx.fillRect(102 - camOffset * 0.1, 40, 28, 28);

    // Ferris Wheel in distance (parallax 0.25)
    const fx = Math.round(470 - camOffset * 0.25);
    const fy = 148;
    const radius = 78;
    ctx.strokeStyle = '#ff4d8d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(fx, fy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating gondolas
    for (let i = 0; i < 8; i++) {
      const ang = tick * 0.012 + (i * Math.PI) / 4;
      const gx = Math.round(fx + Math.cos(ang) * radius);
      const gy = Math.round(fy + Math.sin(ang) * radius);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(gx, gy);
      ctx.stroke();
      ctx.fillStyle = i % 2 === 0 ? '#ffe600' : '#00e5ff';
      ctx.fillRect(gx - 5, gy - 3, 10, 8);
    }

    // Shimmering ocean water
    ctx.fillStyle = '#0c1f4a';
    ctx.fillRect(0, 224, w, floorY - 224);
    for (let i = 0; i < 18; i++) {
      const wx = ((i * 52 + tick * (i % 2 === 0 ? 0.6 : -0.4)) % (w + 40)) - 20;
      const wy = 232 + (i % 5) * 14;
      ctx.fillStyle = i % 3 === 0 ? '#ff4d8d' : '#38bdf8';
      ctx.fillRect(Math.round(wx), wy, 18, 3);
    }

    // String fairy lights across top
    const p2 = -camOffset * 0.55;
    for (let x = -40; x < w + 60; x += 36) {
      const lx = Math.round(x + (p2 % 36));
      const ly = 166 + Math.round(Math.sin(x * 0.04) * 10);
      ctx.fillStyle = ((x / 36 + Math.floor(tick / 15)) % 2 === 0) ? '#ffe600' : '#ff4d8d';
      ctx.fillRect(lx, ly, 6, 6);
    }

    // Wooden Pier Deck (parallax 1.0)
    ctx.fillStyle = '#4a2c1d';
    ctx.fillRect(0, floorY, w, h - floorY);
    ctx.fillStyle = '#925838';
    ctx.fillRect(0, floorY, w, 6);

    const p3 = (-camOffset) % 32;
    ctx.fillStyle = '#2d1a10';
    for (let x = p3 - 32; x < w + 32; x += 32) {
      ctx.fillRect(Math.round(x), floorY, 4, h - floorY);
    }
  }

  // ---- STAGE 3: CHERRY BLOSSOM SHRINE (PEACE-OFFERING FINALE) ----
  function drawShrineStage(ctx, camOffset, tick, w, h, floorY) {
    // Golden-blossom twilight sky
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, '#3b1548');
    sky.addColorStop(0.55, '#9d2c62');
    sky.addColorStop(1, '#fdba74');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, floorY);

    // Distant Mt. Silhouette (parallax 0.2)
    const p1 = -camOffset * 0.2;
    ctx.fillStyle = '#4c1d57';
    ctx.beginPath();
    ctx.moveTo(140 + p1, floorY);
    ctx.lineTo(310 + p1, 130);
    ctx.lineTo(350 + p1, 130);
    ctx.lineTo(520 + p1, floorY);
    ctx.closePath();
    ctx.fill();
    // Snow cap
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.moveTo(276 + p1, 168);
    ctx.lineTo(310 + p1, 130);
    ctx.lineTo(350 + p1, 130);
    ctx.lineTo(384 + p1, 168);
    ctx.closePath();
    ctx.fill();

    // Torii Archway & Stone Lanterns (parallax 0.55)
    const p2 = -camOffset * 0.55;
    const tx = Math.round(215 + p2);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(tx + 24, 150, 18, floorY - 150);
    ctx.fillRect(tx + 168, 150, 18, floorY - 150);
    ctx.fillRect(tx, 138, 210, 16);
    ctx.fillRect(tx + 14, 168, 182, 10);
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(tx - 6, 132, 222, 8);

    // Glowing stone lanterns
    [tx - 58, tx + 244].forEach((lx) => {
      ctx.fillStyle = '#64748b';
      ctx.fillRect(lx, 240, 24, 68);
      ctx.fillRect(lx - 6, 224, 36, 16);
      const flicker = Math.floor(tick / 8) % 2 === 0 ? '#fde047' : '#fb923c';
      ctx.fillStyle = flicker;
      ctx.fillRect(lx + 5, 246, 14, 14);
    });

    // Stone courtyard floor (parallax 1.0)
    ctx.fillStyle = '#33293f';
    ctx.fillRect(0, floorY, w, h - floorY);
    ctx.fillStyle = '#f9a8d4';
    ctx.fillRect(0, floorY, w, 4);
    const p3 = (-camOffset) % 64;
    ctx.fillStyle = '#473a57';
    for (let x = p3 - 64; x < w + 64; x += 64) {
      ctx.fillRect(Math.round(x), floorY + 12, 48, 8);
    }

    // Drifting Sakura Petals
    ctx.fillStyle = '#fbcfe8';
    PETALS.forEach((pt) => {
      const px = ((pt.x + tick * pt.vx) % w + w) % w;
      const py = (pt.y + tick * pt.vy) % (floorY + 20);
      ctx.fillRect(Math.round(px), Math.round(py), pt.size, pt.size);
    });
  }

  window.StageRenderer = {
    drawStage
  };
})();
