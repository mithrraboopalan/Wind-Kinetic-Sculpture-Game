window.Aeolian = window.Aeolian || {};

Aeolian.BackgroundRenderer = class BackgroundRenderer {
  constructor() {
    const rng = Aeolian.Math.mulberry32(40921);

    this.clouds = Array.from({ length: 11 }, (_, i) => ({
      x: i * 240 + rng() * 120,
      y: 65 + rng() * 210,
      w: 130 + rng() * 130,
      h: 28 + rng() * 22,
      speed: 8 + rng() * 14,
      alpha: 0.25 + rng() * 0.22
    }));

    this.towers = Array.from({ length: 14 }, (_, i) => ({
      x: i * 320 + rng() * 90,
      w: 70 + rng() * 90,
      h: 190 + rng() * 260,
      hasRotor: i % 2 === 0,
      rotorR: 42 + rng() * 44,
      rotorSpeed: (0.28 + rng() * 0.35) * (i % 3 === 0 ? -1 : 1)
    }));
  }

  draw(ctx, camX, camY, viewW, viewH, wind) {
    // 1. Atmospheric Golden-Hour Cerulean Sky
    const sky = ctx.createLinearGradient(0, 0, 0, viewH);
    sky.addColorStop(0, "#1c3857");
    sky.addColorStop(0.45, "#427392");
    sky.addColorStop(0.78, "#cfa982");
    sky.addColorStop(1, "#f2d9b4");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, viewW, viewH);

    // 2. Warm Sun Glow & Volumetric Rays
    const sunX = viewW * 0.78 - camX * 0.03;
    const sunY = viewH * 0.24;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, 270);
    sunGlow.addColorStop(0, "rgba(255, 246, 214, 0.92)");
    sunGlow.addColorStop(0.22, "rgba(255, 223, 165, 0.42)");
    sunGlow.addColorStop(1, "rgba(255, 223, 165, 0)");
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 270, 0, Aeolian.Math.TAU);
    ctx.fill();

    // Diagonal sunbeams
    ctx.save();
    ctx.fillStyle = "rgba(255, 241, 208, 0.045)";
    for (let i = 0; i < 4; i++) {
      const bx = sunX - 240 + i * 110;
      ctx.beginPath();
      ctx.moveTo(sunX, sunY);
      ctx.lineTo(bx - 130, viewH);
      ctx.lineTo(bx - 40, viewH);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 3. Drifting Clouds
    ctx.save();
    for (const c of this.clouds) {
      const span = 2640;
      const cx =
        (((c.x + wind.time * c.speed * wind.strength - camX * 0.12) % span) + span) % span - 240;
      const cy = c.y - camY * 0.06;

      ctx.fillStyle = `rgba(255, 246, 232, ${c.alpha})`;
      ctx.beginPath();
      ctx.ellipse(cx, cy, c.w * 0.5, c.h * 0.5, 0, 0, Aeolian.Math.TAU);
      ctx.ellipse(cx - c.w * 0.25, cy + 5, c.w * 0.3, c.h * 0.4, 0, 0, Aeolian.Math.TAU);
      ctx.ellipse(cx + c.w * 0.26, cy + 6, c.w * 0.32, c.h * 0.42, 0, 0, Aeolian.Math.TAU);
      ctx.fill();
    }
    ctx.restore();

    // 4. Distant Kinetic Silhouette Towers & Giant Windmills
    ctx.save();
    for (const t of this.towers) {
      const parallax = 0.26;
      const tx = t.x - camX * parallax;
      if (tx + t.w < -180 || tx > viewW + 180) continue;
      const baseY = viewH + 30 - camY * 0.14;
      const topY = baseY - t.h;

      ctx.fillStyle = "rgba(35, 51, 68, 0.46)";
      ctx.beginPath();
      ctx.moveTo(tx, baseY);
      ctx.lineTo(tx + t.w * 0.18, topY);
      ctx.lineTo(tx + t.w * 0.82, topY);
      ctx.lineTo(tx + t.w, baseY);
      ctx.closePath();
      ctx.fill();

      // Tower cross-bracing spire tip
      ctx.fillRect(tx + t.w * 0.46, topY - 38, t.w * 0.08, 38);

      if (t.hasRotor) {
        const rx = tx + t.w * 0.5;
        const ry = topY - 20;
        const rot = wind.time * t.rotorSpeed * wind.strength;
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(rot);
        ctx.strokeStyle = "rgba(35, 51, 68, 0.45)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, t.rotorR * 0.72, 0, Aeolian.Math.TAU);
        ctx.stroke();

        for (let b = 0; b < 6; b++) {
          ctx.rotate(Aeolian.Math.TAU / 6);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(t.rotorR, 0);
          ctx.stroke();
          ctx.fillStyle = "rgba(255, 240, 210, 0.16)";
          ctx.fillRect(t.rotorR * 0.3, 1, t.rotorR * 0.65, 11);
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }
};
