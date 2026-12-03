/* ==========================================================================
   STAGE-RENDERER.JS — 4 Distinct 16-Bit Parallax SF2 Stages
   ========================================================================== */

(function () {
  const STARS = Array.from({ length: 48 }, (_, i) => ({
    x: (i * 53 + 17) % 640,
    y: (i * 29 + 11) % 175,
    phase: i * 0.7
  }));

  const RAINDROPS = Array.from({ length: 56 }, (_, i) => ({
    x: (i * 37) % 660,
    y: (i * 23) % 320,
    speed: 6 + (i % 4) * 1.5,
    len: 8 + (i % 3) * 3
  }));

  function drawStage(ctx, theme, camOffset, tick, width = 640, height = 360, stageState = {}) {
    const floorY = 308;
    if (theme === 'seven_eleven') {
      drawSevenElevenStage(ctx, camOffset, tick, width, height, floorY);
    } else if (theme === 'highlight_reel') {
      drawHighlightReelStage(ctx, camOffset, tick, width, height, floorY);
    } else if (theme === 'boss_arena') {
      drawBossArenaStage(ctx, camOffset, tick, width, height, floorY);
    } else {
      drawRainyRooftopStage(ctx, camOffset, tick, width, height, floorY, stageState.skyClearProgress || 0);
    }
  }

  // ---- STAGE 1: THE 7/11 INCIDENT (SUNSET STREET + GLITCHING 7/11 <-> 9/11 SIGN) ----
  function drawSevenElevenStage(ctx, camOffset, tick, w, h, floorY) {
    // Sunset Sky (#2E1A47, #B83B5E, #F08A5D, #F9ED69)
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, '#2E1A47');
    sky.addColorStop(0.4, '#B83B5E');
    sky.addColorStop(0.75, '#F08A5D');
    sky.addColorStop(1, '#F9ED69');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, floorY);

    // Setting pixel sun
    ctx.fillStyle = '#F9ED69';
    ctx.fillRect(480 - camOffset * 0.1, 130, 56, 56);
    ctx.fillStyle = '#F08A5D';
    ctx.fillRect(480 - camOffset * 0.1, 166, 56, 20);

    // Distant skyline (parallax 0.25)
    const p1 = -camOffset * 0.25;
    ctx.fillStyle = '#2E1A47';
    [
      [10, 150, 60, 158], [78, 120, 56, 188], [142, 165, 68, 143],
      [220, 108, 62, 200], [292, 145, 74, 163], [376, 124, 62, 184],
      [448, 154, 64, 154], [520, 114, 66, 194], [592, 142, 70, 166]
    ].forEach(([bx, by, bw, bh]) => {
      ctx.fillRect(Math.round(bx + p1), by, bw, bh);
      ctx.fillStyle = '#FFE89E';
      for (let wy = by + 12; wy < floorY - 30; wy += 18) {
        for (let wx = bx + 8; wx < bx + bw - 10; wx += 14) {
          if ((wx + wy) % 3 !== 0) ctx.fillRect(Math.round(wx + p1), wy, 5, 7);
        }
      }
      ctx.fillStyle = '#2E1A47';
    });

    // Mid-ground Convenience Storefront (parallax 0.55)
    const p2 = -camOffset * 0.55;
    const sx = Math.round(150 + p2);
    ctx.fillStyle = '#12101E';
    ctx.fillRect(sx, 148, 340, floorY - 148);

    // Classic 3-color convenience awning stripe
    ctx.fillStyle = '#F08A5D';
    ctx.fillRect(sx, 162, 340, 8);
    ctx.fillStyle = '#38e57c';
    ctx.fillRect(sx, 170, 340, 8);
    ctx.fillStyle = '#E62E45';
    ctx.fillRect(sx, 178, 340, 8);

    // Warm store interior windows
    ctx.fillStyle = '#FFE89E';
    ctx.fillRect(sx + 20, 204, 126, 82);
    ctx.fillRect(sx + 194, 204, 126, 82);
    ctx.fillStyle = '#12101E';
    ctx.fillRect(sx + 154, 208, 32, 98);

    // FLICKERING NEON SIGN GLITCHING BETWEEN "7/11" AND "9/11"
    const glitchBurst = Math.floor(tick / 45) % 3 === 1 && (tick % 7 < 4);
    const show911 = Math.floor(tick / 55) % 2 === 1 || glitchBurst;
    const jx = glitchBurst ? (tick % 3 === 0 ? -3 : 3) : 0;
    const neonCol = show911 ? '#FF4D79' : '#38E8FF';

    ctx.fillStyle = '#12101E';
    ctx.fillRect(sx + 84 + jx, 108, 172, 42);
    ctx.strokeStyle = neonCol;
    ctx.lineWidth = 3;
    ctx.strokeRect(sx + 84 + jx, 108, 172, 42);
    ctx.fillStyle = neonCol;
    ctx.font = 'bold 16px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(show911 ? '9/11 ♥' : '7/11 ★', sx + 170 + jx, 137);

    // Street & Sidewalk Floor
    ctx.fillStyle = '#1d1833';
    ctx.fillRect(0, floorY, w, h - floorY);
    ctx.fillStyle = '#FFD13B';
    ctx.fillRect(0, floorY, w, 4);
    const p3 = (-camOffset) % 48;
    ctx.fillStyle = '#12101E';
    for (let x = p3 - 48; x < w + 48; x += 48) {
      ctx.fillRect(Math.round(x), floorY + 14, 24, 4);
    }
  }

  // ---- STAGE 2: THE HIGHLIGHT REEL (HANGOUT PIER & FERRIS WHEEL) ----
  function drawHighlightReelStage(ctx, camOffset, tick, w, h, floorY) {
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, '#1B1F4B');
    sky.addColorStop(0.55, '#2E1A47');
    sky.addColorStop(1, '#B83B5E');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, floorY);

    STARS.slice(0, 26).forEach((st) => {
      ctx.fillStyle = Math.sin(tick * 0.08 + st.phase) > 0 ? '#FFE89E' : '#8ED6FF';
      ctx.fillRect(Math.round(st.x - camOffset * 0.08), st.y, 2, 2);
    });

    // Ferris Wheel (parallax 0.25)
    const fx = Math.round(470 - camOffset * 0.25);
    const fy = 148;
    const radius = 78;
    ctx.strokeStyle = '#FF4D79';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(fx, fy, radius, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 8; i++) {
      const ang = tick * 0.014 + (i * Math.PI) / 4;
      const gx = Math.round(fx + Math.cos(ang) * radius);
      const gy = Math.round(fy + Math.sin(ang) * radius);
      ctx.strokeStyle = '#38E8FF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(gx, gy);
      ctx.stroke();
      ctx.fillStyle = i % 2 === 0 ? '#FFD13B' : '#38E8FF';
      ctx.fillRect(gx - 5, gy - 3, 10, 8);
    }

    // Shimmering Bay Water
    ctx.fillStyle = '#0B0D26';
    ctx.fillRect(0, 224, w, floorY - 224);
    for (let i = 0; i < 18; i++) {
      const wx = ((i * 52 + tick * (i % 2 === 0 ? 0.6 : -0.4)) % (w + 40)) - 20;
      const wy = 232 + (i % 5) * 14;
      ctx.fillStyle = i % 3 === 0 ? '#FF4D79' : '#38E8FF';
      ctx.fillRect(Math.round(wx), wy, 18, 3);
    }

    // String fairy lights
    const p2 = -camOffset * 0.55;
    for (let x = -40; x < w + 60; x += 36) {
      const lx = Math.round(x + (p2 % 36));
      const ly = 166 + Math.round(Math.sin(x * 0.04) * 10);
      ctx.fillStyle = ((x / 36 + Math.floor(tick / 15)) % 2 === 0) ? '#FFD13B' : '#FF4D79';
      ctx.fillRect(lx, ly, 6, 6);
    }

    // Pier Deck Floor
    ctx.fillStyle = '#4a2c1d';
    ctx.fillRect(0, floorY, w, h - floorY);
    ctx.fillStyle = '#F08A5D';
    ctx.fillRect(0, floorY, w, 5);
    const p3 = (-camOffset) % 32;
    ctx.fillStyle = '#12101E';
    for (let x = p3 - 32; x < w + 32; x += 32) {
      ctx.fillRect(Math.round(x), floorY, 4, h - floorY);
    }
  }

  // ---- STAGE 3: THE INSIDE JOKE BOSS (NEON BOSS ARENA) ----
  function drawBossArenaStage(ctx, camOffset, tick, w, h, floorY) {
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, '#12101E');
    sky.addColorStop(0.6, '#2E1A47');
    sky.addColorStop(1, '#4c1d57');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, floorY);

    // Sweeping Concert / Boss Spotlights
    const beamOffset = Math.sin(tick * 0.04) * 40;
    ctx.fillStyle = 'rgba(255, 77, 121, 0.14)';
    ctx.beginPath();
    ctx.moveTo(140, 0);
    ctx.lineTo(240 + beamOffset, floorY);
    ctx.lineTo(120 + beamOffset, floorY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(56, 232, 255, 0.14)';
    ctx.beginPath();
    ctx.moveTo(500, 0);
    ctx.lineTo(520 - beamOffset, floorY);
    ctx.lineTo(400 - beamOffset, floorY);
    ctx.closePath();
    ctx.fill();

    // Giant Pixel Boss Banner in background (parallax 0.5)
    const bx = Math.round(180 - camOffset * 0.5);
    ctx.fillStyle = '#12101E';
    ctx.fillRect(bx, 90, 280, 120);
    ctx.strokeStyle = Math.floor(tick / 12) % 2 === 0 ? '#E62E45' : '#FFD13B';
    ctx.lineWidth = 4;
    ctx.strokeRect(bx, 90, 280, 120);

    ctx.fillStyle = '#FFD13B';
    ctx.font = '11px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BOSS STAGE', bx + 140, 134);
    ctx.fillStyle = '#FF4D79';
    ctx.font = '9px "Press Start 2P", monospace';
    ctx.fillText('INSIDE JOKE HQ', bx + 140, 162);

    // Arena Floor with glowing neon grid lines
    ctx.fillStyle = '#12101E';
    ctx.fillRect(0, floorY, w, h - floorY);
    ctx.fillStyle = '#38E8FF';
    ctx.fillRect(0, floorY, w, 4);
    const p3 = (-camOffset) % 44;
    ctx.fillStyle = '#FF4D79';
    for (let x = p3 - 44; x < w + 44; x += 44) {
      ctx.fillRect(Math.round(x), floorY + 12, 20, 3);
    }
  }

  // ---- STAGE 4 FINALE: RAINY ROOFTOP -> CLEARS INTO STARRY SKY ON K.O. ----
  function drawRainyRooftopStage(ctx, camOffset, tick, w, h, floorY, skyClear) {
    // Interpolate from dark storm (#12101E) to Starry Night (#0B0D26 -> #1B1F4B)
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, skyClear > 0.5 ? '#0B0D26' : '#12101E');
    sky.addColorStop(1, skyClear > 0.5 ? '#1B1F4B' : '#25213d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, floorY);

    // Twinkling stars & #FFE89E Moon appear as skyClear -> 1
    if (skyClear > 0.05) {
      STARS.forEach((st) => {
        const twinkle = (Math.sin(tick * 0.08 + st.phase) + 1) * 0.5;
        ctx.fillStyle = `rgba(255, 232, 158, ${(skyClear * (0.4 + twinkle * 0.6)).toFixed(2)})`;
        ctx.fillRect(Math.round(st.x - camOffset * 0.08), st.y, 2, 2);
      });

      // Glowing Moon (#FFE89E)
      ctx.globalAlpha = skyClear;
      ctx.fillStyle = 'rgba(255, 232, 158, 0.25)';
      ctx.fillRect(466 - camOffset * 0.1, 46, 46, 46);
      ctx.fillStyle = '#FFE89E';
      ctx.fillRect(474 - camOffset * 0.1, 54, 30, 30);
      ctx.fillStyle = '#0B0D26';
      ctx.fillRect(488 - camOffset * 0.1, 54, 16, 22);
      ctx.globalAlpha = 1;
    }

    // Distant City Skyline with #FFE89E lit windows
    const p1 = -camOffset * 0.3;
    for (let x = 0; x < w + 80; x += 52) {
      const bh = 68 + ((x * 17) % 66);
      const bx = Math.round(x + p1);
      const by = floorY - bh;
      ctx.fillStyle = '#12101E';
      ctx.fillRect(bx, by, 44, bh);
      ctx.fillStyle = '#FFE89E';
      for (let wy = by + 10; wy < floorY - 12; wy += 14) {
        for (let wx = bx + 7; wx < bx + 36; wx += 12) {
          if ((wx + wy) % 3 !== 0) ctx.fillRect(wx, wy, 4, 5);
        }
      }
    }

    // Rooftop Railing & Floor
    ctx.fillStyle = '#2b2447';
    ctx.fillRect(0, floorY - 22, w, 4);
    for (let x = (-camOffset % 48) - 48; x < w + 48; x += 48) {
      ctx.fillRect(Math.round(x), floorY - 22, 4, 22);
    }

    ctx.fillStyle = '#19152b';
    ctx.fillRect(0, floorY, w, h - floorY);
    ctx.fillStyle = skyClear > 0.5 ? '#FFD13B' : '#38E8FF';
    ctx.fillRect(0, floorY, w, 4);

    // Raindrops fade out as skyClear -> 1
    const rainAlpha = Math.max(0, 1 - skyClear * 1.25);
    if (rainAlpha > 0.02) {
      ctx.strokeStyle = `rgba(142, 214, 255, ${(rainAlpha * 0.55).toFixed(2)})`;
      ctx.lineWidth = 2;
      RAINDROPS.forEach((rd) => {
        const rx = ((rd.x - tick * 1.8) % w + w) % w;
        const ry = (rd.y + tick * rd.speed) % floorY;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 3, ry + rd.len);
        ctx.stroke();
      });

      // Occasional soft storm flash before K.O.
      if (skyClear === 0 && tick % 240 < 4) {
        ctx.fillStyle = 'rgba(255, 246, 229, 0.14)';
        ctx.fillRect(0, 0, w, h);
      }
    }
  }

  window.StageRenderer = {
    drawStage
  };
})();
