window.Aeolian = window.Aeolian || {};

Aeolian.WindStream = class WindStream {
  /**
   * Localized directional wind current (e.g. updraft vent or crosswind tunnel).
   * Can optionally be gated by a ShutterDisc (`linkedShutter`).
   */
  constructor(cfg) {
    this.x = cfg.x;
    this.y = cfg.y;
    this.width = cfg.width;
    this.height = cfg.height;
    this.dirX = cfg.dirX || 0;
    this.dirY = cfg.dirY ?? -1;
    this.force = cfg.force || 980;
    this.linkedShutter = cfg.linkedShutter || null;
    this.linkedTurbine = cfg.linkedTurbine || null;
    this.activeRatio = 1;

    this.streaks = [];
    const count = Math.max(8, Math.floor((this.width * this.height) / 5500));
    for (let i = 0; i < count; i++) {
      this.streaks.push({
        t: Math.random(),
        lane: Math.random(),
        len: 26 + Math.random() * 34,
        speed: 0.55 + Math.random() * 0.55
      });
    }
  }

  update(dt, windStrength) {
    let gate = 1;
    if (this.linkedShutter) {
      gate = this.linkedShutter.openFactor;
    }
    let power = 1;
    if (this.linkedTurbine) {
      power = Aeolian.Math.clamp(this.linkedTurbine.power, 0.25, 1.8);
    }
    this.activeRatio = gate * power * Aeolian.Math.clamp(0.65 + windStrength * 0.4, 0.5, 1.4);

    for (const s of this.streaks) {
      s.t += dt * s.speed * (0.4 + this.activeRatio * 0.9);
      if (s.t > 1) s.t -= 1;
    }
  }

  contains(px, py, pw, ph) {
    return Aeolian.Math.aabbOverlap(px, py, pw, ph, this.x, this.y, this.width, this.height);
  }

  draw(ctx, time) {
    const alphaBase = Aeolian.Math.clamp(this.activeRatio, 0, 1.2);
    if (alphaBase < 0.08) return;

    ctx.save();
    // Subtle translucent column tint
    const grad =
      Math.abs(this.dirY) >= Math.abs(this.dirX)
        ? ctx.createLinearGradient(this.x, this.y + this.height, this.x, this.y)
        : ctx.createLinearGradient(this.x, this.y, this.x + this.width, this.y);

    grad.addColorStop(0, `rgba(94, 234, 212, ${0.14 * alphaBase})`);
    grad.addColorStop(0.5, `rgba(56, 189, 248, ${0.08 * alphaBase})`);
    grad.addColorStop(1, "rgba(94, 234, 212, 0)");

    ctx.fillStyle = grad;
    ctx.fillRect(this.x, this.y, this.width, this.height);

    // Animated airflow ribbons
    ctx.lineCap = "round";
    for (const s of this.streaks) {
      const fade = Math.sin(s.t * Math.PI);
      const a = 0.52 * fade * Math.min(1, alphaBase);
      if (a <= 0.02) continue;

      ctx.strokeStyle = `rgba(186, 246, 255, ${a.toFixed(3)})`;
      ctx.lineWidth = 1.6 + fade * 1.1;

      if (Math.abs(this.dirY) >= Math.abs(this.dirX)) {
        const travel = this.dirY < 0 ? 1 - s.t : s.t;
        const px =
          this.x + 10 + s.lane * (this.width - 20) + Math.sin(time * 3.5 + s.lane * 10) * 5;
        const py = this.y + travel * this.height;
        const tailY = py - Math.sign(this.dirY) * s.len;

        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.quadraticCurveTo(px + Math.cos(time * 4 + s.t * 6) * 4, (py + tailY) * 0.5, px, tailY);
        ctx.stroke();
      } else {
        const travel = this.dirX >= 0 ? s.t : 1 - s.t;
        const px = this.x + travel * this.width;
        const py =
          this.y + 10 + s.lane * (this.height - 20) + Math.sin(time * 3.5 + s.lane * 10) * 4;
        const tailX = px - Math.sign(this.dirX) * s.len;

        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(tailX, py);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
};

Aeolian.WindSystem = class WindSystem {
  constructor(cfg = {}) {
    this.time = 0;
    this.baseStrength = cfg.baseStrength ?? 0.9;
    this.minStrength = cfg.minStrength ?? 0.42;
    this.maxStrength = cfg.maxStrength ?? 1.45;
    this.strength = this.baseStrength;
    this.direction = 1; // +1 rightward breeze
    this.knots = Math.round(6 + this.strength * 14);
    this.motes = [];

    for (let i = 0; i < 42; i++) {
      this.motes.push({
        x: Math.random() * 1280,
        y: Math.random() * 720,
        speed: 45 + Math.random() * 90,
        size: 1.2 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
        isRibbon: i % 5 === 0
      });
    }
  }

  update(dt, viewW, viewH) {
    this.time += dt;
    // Smooth rhythmic sky swells: gentle breeze -> brisk gust -> gentle breeze
    const swell =
      this.baseStrength +
      0.24 * Math.sin(this.time * 0.42) +
      0.12 * Math.sin(this.time * 1.15 + 1.2);
    const lullFactor = window.gustLull ? Aeolian.Math.clamp(window.gustLull.wind, 0.08, 1) : 1;
    this.strength = Aeolian.Math.clamp(swell, this.minStrength, this.maxStrength) * lullFactor;
    this.knots = Math.round(4 + this.strength * 14);

    for (const m of this.motes) {
      m.x += m.speed * this.strength * this.direction * dt;
      m.y += Math.sin(this.time * 1.8 + m.phase) * 14 * dt;

      if (m.x > viewW + 40) {
        m.x = -40;
        m.y = Math.random() * viewH;
      } else if (m.x < -40) {
        m.x = viewW + 40;
        m.y = Math.random() * viewH;
      }
    }
  }

  drawAmbientParticles(ctx, camX, camY, viewW, viewH) {
    ctx.save();
    for (const m of this.motes) {
      const sx = ((m.x - camX * 0.35) % (viewW + 80) + (viewW + 80)) % (viewW + 80) - 40;
      const sy = ((m.y - camY * 0.25) % (viewH + 40) + (viewH + 40)) % (viewH + 40) - 20;

      if (m.isRibbon) {
        const len = 18 + this.strength * 24;
        ctx.strokeStyle = "rgba(255, 248, 232, 0.22)";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(
          sx - len * 0.5,
          sy + Math.sin(this.time * 4 + m.phase) * 5,
          sx - len,
          sy + 1.5
        );
        ctx.stroke();
      } else {
        ctx.fillStyle = "rgba(255, 245, 224, 0.32)";
        ctx.beginPath();
        ctx.arc(sx, sy, m.size, 0, Aeolian.Math.TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }
};
