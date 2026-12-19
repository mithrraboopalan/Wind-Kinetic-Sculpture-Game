window.Aeolian = window.Aeolian || {};

/**
 * Shared brass/copper palettes for kinetic sculpture parts.
 */
const METAL_STYLES = {
  brass: {
    rim: "#e2b254",
    rimDark: "#8f611b",
    face: "#b6832d",
    spoke: "#d7a548",
    hub: "#f2cf7e"
  },
  copper: {
    rim: "#d57d50",
    rimDark: "#7e3a1c",
    face: "#aa5833",
    spoke: "#c96e45",
    hub: "#efb08d"
  },
  slate: {
    rim: "#6f8299",
    rimDark: "#2c3744",
    face: "#475668",
    spoke: "#5d6f85",
    hub: "#9cb0c7"
  }
};

/**
 * Wind-powered canvas-sail turbine that drives connected mechanisms.
 */
Aeolian.WindTurbine = class WindTurbine {
  constructor(cfg) {
    this.x = cfg.x;
    this.y = cfg.y;
    this.radius = cfg.radius || 76;
    this.blades = cfg.blades || 6;
    this.mastHeight = cfg.mastHeight || 110;
    this.angle = cfg.angle || 0;
    this.angularVel = 0;
    this.boostTimer = 0;
    this.power = 1;
  }

  pulseBoost(duration = 3.2) {
    this.boostTimer = Math.max(this.boostTimer, duration);
  }

  update(dt, windStrength) {
    if (this.boostTimer > 0) {
      this.boostTimer = Math.max(0, this.boostTimer - dt);
    }
    const targetPower = windStrength + (this.boostTimer > 0 ? 0.85 : 0);
    this.power = Aeolian.Math.lerp(this.power, targetPower, Math.min(1, dt * 3.5));
    this.angularVel = 1.35 * this.power;
    this.angle = Aeolian.Math.wrapAngle(this.angle + this.angularVel * dt);
  }

  draw(ctx) {
    ctx.save();
    // Supporting mast tower
    const mastW = 12;
    const mastGrad = ctx.createLinearGradient(this.x - mastW, 0, this.x + mastW, 0);
    mastGrad.addColorStop(0, "#3b4754");
    mastGrad.addColorStop(0.5, "#607185");
    mastGrad.addColorStop(1, "#2a333d");
    ctx.fillStyle = mastGrad;
    ctx.beginPath();
    ctx.moveTo(this.x - 5, this.y);
    ctx.lineTo(this.x + 5, this.y);
    ctx.lineTo(this.x + 11, this.y + this.mastHeight);
    ctx.lineTo(this.x - 11, this.y + this.mastHeight);
    ctx.closePath();
    ctx.fill();

    // Boost halo when energized by player Wind Pulse
    if (this.boostTimer > 0) {
      const glow = ctx.createRadialGradient(this.x, this.y, 10, this.x, this.y, this.radius + 16);
      glow.addColorStop(0, "rgba(94, 234, 212, 0.35)");
      glow.addColorStop(1, "rgba(94, 234, 212, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + 16, 0, Aeolian.Math.TAU);
      ctx.fill();
    }

    // Rotating sail blades
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Outer tension ring
    ctx.strokeStyle = "rgba(242, 207, 126, 0.42)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 0.78, 0, Aeolian.Math.TAU);
    ctx.stroke();

    for (let i = 0; i < this.blades; i++) {
      const a = (i / this.blades) * Aeolian.Math.TAU;
      ctx.save();
      ctx.rotate(a);

      // Canvas sail panel
      ctx.fillStyle = this.boostTimer > 0 ? "#e6fbf7" : "#f5ebd6";
      ctx.strokeStyle = "#9b7130";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(14, -3);
      ctx.lineTo(this.radius, -4);
      ctx.quadraticCurveTo(this.radius + 4, 10, this.radius - 10, 22);
      ctx.lineTo(18, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Wooden/brass spar
      ctx.strokeStyle = "#8a5a20";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(this.radius + 3, -3);
      ctx.stroke();

      ctx.restore();
    }

    // Center brass hub
    ctx.fillStyle = "#e2b254";
    ctx.strokeStyle = "#5c3d11";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Aeolian.Math.TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = this.boostTimer > 0 ? "#5eead4" : "#25313d";
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Aeolian.Math.TAU);
    ctx.fill();

    ctx.restore();
  }
};

/**
 * Visible power-transmission belt connecting a turbine/gear to another mechanism.
 */
Aeolian.DriveBelt = class DriveBelt {
  constructor(a, b, rA = 14, rB = 14) {
    this.a = a;
    this.b = b;
    this.rA = rA;
    this.rB = rB;
    this.phase = 0;
  }

  update(dt) {
    const speed = this.a.angularVel || 1;
    this.phase = (this.phase + speed * 26 * dt) % 16;
  }

  draw(ctx) {
    const dx = this.b.x - this.a.x;
    const dy = this.b.y - this.a.y;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;
    const nx = -dy / len;
    const ny = dx / len;

    ctx.save();
    ctx.strokeStyle = "rgba(44, 34, 24, 0.78)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(this.a.x + nx * this.rA, this.a.y + ny * this.rA);
    ctx.lineTo(this.b.x + nx * this.rB, this.b.y + ny * this.rB);
    ctx.moveTo(this.a.x - nx * this.rA, this.a.y - ny * this.rA);
    ctx.lineTo(this.b.x - nx * this.rB, this.b.y - ny * this.rB);
    ctx.stroke();

    ctx.strokeStyle = "rgba(226, 178, 84, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 10]);
    ctx.lineDashOffset = -this.phase;
    ctx.beginPath();
    ctx.moveTo(this.a.x + nx * this.rA, this.a.y + ny * this.rA);
    ctx.lineTo(this.b.x + nx * this.rB, this.b.y + ny * this.rB);
    ctx.stroke();
    ctx.restore();
  }
};

/**
 * Spinning clockwork gear. Rideable when `solid` is true; also supports decorative background gears.
 * Features smooth rotational inertia and clearly marked tooth-free "safe boarding gaps".
 */
Aeolian.Gear = class Gear {
  constructor(cfg) {
    this.x = cfg.x;
    this.y = cfg.y;
    this.radius = cfg.radius || 70;
    this.teeth = cfg.teeth || Math.max(12, Math.round(this.radius / 4.2));
    this.toothDepth = cfg.toothDepth || 9;
    this.baseSpeed = cfg.baseSpeed ?? 1.55; // rad/s (faster, smoother rotation)
    this.direction = cfg.direction ?? 1;
    this.style = cfg.style || "brass";
    this.solid = cfg.solid !== false;
    this.linkedTurbine = cfg.linkedTurbine || null;
    this.angle = cfg.angle || 0;
    this.angularVel = this.baseSpeed * this.direction;
    this.spokes = cfg.spokes || 6;

    // Safe boarding gaps carved into the gear rim
    this.gapCount = cfg.gapCount ?? 2;
    this.gapHalfAngle = cfg.gapHalfAngle ?? 0.42; // ~48 deg total safe arc per gap
    this.frozen = false;
  }

  update(dt, windStrength) {
    if (this.frozen) {
      this.angularVel = 0;
      return;
    }
    const power = this.linkedTurbine ? this.linkedTurbine.power : windStrength;
    const targetVel = this.baseSpeed * this.direction * Aeolian.Math.clamp(power, 0.35, 2.5);
    this.angularVel = Aeolian.Math.lerp(this.angularVel, targetVel, Math.min(1, dt * 5.0));
    this.angle = Aeolian.Math.wrapAngle(this.angle + this.angularVel * dt);
  }

  /**
   * Returns true if `worldAngle` falls inside one of this gear's safe boarding gaps.
   */
  isInBoardingGap(worldAngle) {
    if (this.gapCount <= 0) return false;
    const local = Aeolian.Math.wrapAngle(worldAngle - this.angle);
    const step = Aeolian.Math.TAU / this.gapCount;
    for (let i = 0; i < this.gapCount; i++) {
      const center = i * step;
      if (Math.abs(Aeolian.Math.angleDiff(local, center)) <= this.gapHalfAngle) {
        return true;
      }
    }
    return false;
  }

  /**
   * Returns surface Y at a given world X on the upper hemisphere if within horizontal reach.
   */
  getTopSurfaceAt(px) {
    if (!this.solid) return null;
    const dx = px - this.x;
    const effectiveR = this.radius + 3;
    if (Math.abs(dx) > effectiveR * 0.94) return null;
    const dy = Math.sqrt(Math.max(0, effectiveR * effectiveR - dx * dx));
    const contactAngle = Math.atan2(-dy, dx);
    const inSafeGap = this.isInBoardingGap(contactAngle);
    const fullTangential = this.angularVel * dy;

    return {
      y: this.y - dy + (inSafeGap ? 2 : -1),
      tangentialVx: inSafeGap ? fullTangential * 0.22 : fullTangential
    };
  }

  draw(ctx) {
    const pal = METAL_STYLES[this.style] || METAL_STYLES.brass;
    const outerR = this.radius + this.toothDepth;
    const rootR = this.radius - 2;
    const innerR = this.radius * 0.66;
    const hubR = Math.max(13, this.radius * 0.22);

    ctx.save();
    ctx.translate(this.x, this.y);
    if (!this.solid) {
      ctx.globalAlpha = 0.5;
    }

    ctx.save();
    ctx.rotate(this.angle);

    // Subtle metallic radial gradient for smoother 3D depth
    const faceGrad = ctx.createRadialGradient(0, 0, innerR * 0.7, 0, 0, outerR);
    faceGrad.addColorStop(0, pal.rimDark);
    faceGrad.addColorStop(0.55, pal.face);
    faceGrad.addColorStop(1, pal.rim);

    // Base continuous rim ring (forms the recessed floor of safe boarding gaps)
    ctx.fillStyle = faceGrad;
    ctx.strokeStyle = pal.rimDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, rootR, 0, Aeolian.Math.TAU);
    ctx.fill();
    ctx.stroke();

    // Smooth chamfered teeth drawn only outside safe boarding gaps
    const step = Aeolian.Math.TAU / this.teeth;
    const gapStep = this.gapCount > 0 ? Aeolian.Math.TAU / this.gapCount : 0;
    const isTeethSuppressed = (toothAngle) => {
      if (this.gapCount <= 0) return false;
      for (let g = 0; g < this.gapCount; g++) {
        const gCenter = g * gapStep;
        if (Math.abs(Aeolian.Math.angleDiff(toothAngle, gCenter)) <= this.gapHalfAngle + step * 0.45) {
          return true;
        }
      }
      return false;
    };

    ctx.fillStyle = pal.face;
    ctx.strokeStyle = pal.rimDark;
    ctx.lineWidth = 1.8;
    for (let i = 0; i < this.teeth; i++) {
      const aMid = (i + 0.5) * step;
      if (isTeethSuppressed(aMid)) continue;

      const a0 = i * step + step * 0.14;
      const a1 = i * step + step * 0.30;
      const a2 = i * step + step * 0.70;
      const a3 = i * step + step * 0.86;

      ctx.beginPath();
      ctx.moveTo(Math.cos(a0) * (rootR - 1), Math.sin(a0) * (rootR - 1));
      ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
      ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      ctx.lineTo(Math.cos(a3) * (rootR - 1), Math.sin(a3) * (rootR - 1));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Inner cutout ring (creating spoked wheel look)
    ctx.fillStyle = "#1a2531";
    ctx.beginPath();
    ctx.arc(0, 0, innerR, 0, Aeolian.Math.TAU);
    ctx.fill();

    // Spokes
    ctx.strokeStyle = pal.spoke;
    ctx.lineWidth = Math.max(5, this.radius * 0.11);
    ctx.lineCap = "round";
    for (let s = 0; s < this.spokes; s++) {
      const sa = (s / this.spokes) * Aeolian.Math.TAU;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(sa) * innerR, Math.sin(sa) * innerR);
      ctx.stroke();
    }

    // Outer bevel ring
    ctx.strokeStyle = pal.rim;
    ctx.lineWidth = Math.max(4, this.radius * 0.075);
    ctx.beginPath();
    ctx.arc(0, 0, (rootR + innerR) * 0.5, 0, Aeolian.Math.TAU);
    ctx.stroke();

    // Rivets around rim
    ctx.fillStyle = pal.hub;
    const rivetR = (rootR + innerR) * 0.5;
    for (let s = 0; s < this.spokes; s++) {
      const sa = ((s + 0.5) / this.spokes) * Aeolian.Math.TAU;
      ctx.beginPath();
      ctx.arc(Math.cos(sa) * rivetR, Math.sin(sa) * rivetR, 2.4, 0, Aeolian.Math.TAU);
      ctx.fill();
    }

    // Clearly marked "Safe Boarding Gap" zones
    if (this.gapCount > 0) {
      for (let g = 0; g < this.gapCount; g++) {
        const gCenter = g * gapStep;
        const gStart = gCenter - this.gapHalfAngle;
        const gEnd = gCenter + this.gapHalfAngle;

        // World angle of this gap center to brighten when aligned near top boarding zone (-PI/2)
        const worldGapAngle = this.angle + gCenter;
        const topAlignment = Math.max(0, 1 - Math.abs(Aeolian.Math.angleDiff(worldGapAngle, -Math.PI * 0.5)) / 0.85);

        // Recessed cushioned safe pad arc
        ctx.strokeStyle = "#162530";
        ctx.lineWidth = 9;
        ctx.lineCap = "butt";
        ctx.beginPath();
        ctx.arc(0, 0, rootR - 2, gStart, gEnd);
        ctx.stroke();

        // Luminous emerald-cyan boarding strip
        ctx.strokeStyle = topAlignment > 0.25 ? "#6ee7b7" : "#34d399";
        ctx.lineWidth = 4.5 + topAlignment * 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(0, 0, rootR + 1, gStart + 0.05, gEnd - 0.05);
        ctx.stroke();

        // Dashed outer safety clearance halo
        ctx.strokeStyle = `rgba(94, 234, 212, ${(0.45 + topAlignment * 0.45).toFixed(2)})`;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, rootR + 7, gStart + 0.04, gEnd - 0.04);
        ctx.stroke();
        ctx.setLineDash([]);

        // Brass guard end-brackets flanking the safe boarding gap
        for (const edgeA of [gStart, gEnd]) {
          ctx.fillStyle = "#f2cf7e";
          ctx.strokeStyle = "#3d2a0d";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(Math.cos(edgeA) * rootR, Math.sin(edgeA) * rootR, 4.2, 0, Aeolian.Math.TAU);
          ctx.fill();
          ctx.stroke();
        }

        // Inward boarding chevron marker at center of gap
        if (this.solid) {
          ctx.save();
          ctx.rotate(gCenter);
          ctx.fillStyle = topAlignment > 0.25 ? "#a7f3d0" : "#5eead4";
          ctx.beginPath();
          ctx.moveTo(rootR - 14, 0);
          ctx.lineTo(rootR - 6, -5);
          ctx.lineTo(rootR - 6, 5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
    }

    // Center hub & axle
    ctx.fillStyle = pal.rim;
    ctx.strokeStyle = pal.rimDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, hubR, 0, Aeolian.Math.TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#222d38";
    ctx.beginPath();
    ctx.arc(0, 0, hubR * 0.42, 0, Aeolian.Math.TAU);
    ctx.fill();

    ctx.restore();

    // Soft top-of-gear boarding halo when a Safe Boarding Gap aligns at the top
    if (this.solid && this.gapCount > 0 && this.isInBoardingGap(-Math.PI * 0.5)) {
      ctx.strokeStyle = "rgba(110, 231, 183, 0.42)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, rootR + 10, -Math.PI * 0.5 - 0.38, -Math.PI * 0.5 + 0.38);
      ctx.stroke();
    }

    if (this.frozen) {
      ctx.strokeStyle = "rgba(124, 240, 255, 0.85)";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, outerR + 5, 0, Aeolian.Math.TAU);
      ctx.stroke();
    }

    ctx.restore();
  }
};

/**
 * Wind-driven mechanical conveyor platform with animated slats and rollers.
 */
Aeolian.ConveyorBelt = class ConveyorBelt {
  constructor(cfg) {
    this.x = cfg.x;
    this.y = cfg.y;
    this.width = cfg.width || 220;
    this.height = cfg.height || 26;
    this.baseSpeed = cfg.baseSpeed ?? 125; // px/s
    this.direction = cfg.direction ?? 1; // +1 right, -1 left
    this.linkedTurbine = cfg.linkedTurbine || null;
    this.surfaceVx = this.baseSpeed * this.direction;
    this.treadOffset = 0;
    this.rollerAngle = 0;
  }

  update(dt, windStrength) {
    const power = this.linkedTurbine ? this.linkedTurbine.power : windStrength;
    this.surfaceVx = this.baseSpeed * this.direction * Aeolian.Math.clamp(power, 0.35, 1.9);
    this.treadOffset = (this.treadOffset + this.surfaceVx * dt) % 24;
    if (this.treadOffset < 0) this.treadOffset += 24;
    this.rollerAngle += (this.surfaceVx / (this.height * 0.5)) * dt;
  }

  draw(ctx) {
    const r = this.height * 0.5;
    const leftX = this.x + r;
    const rightX = this.x + this.width - r;
    const cy = this.y + r;

    ctx.save();

    // Belt body
    ctx.fillStyle = "#2d3743";
    ctx.strokeStyle = "#c89236";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(this.x, this.y, this.width, this.height, r);
    ctx.fill();
    ctx.stroke();

    // Moving belt slats clipped inside top/bottom rail
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(this.x + 2, this.y + 2, this.width - 4, this.height - 4, r - 2);
    ctx.clip();

    ctx.strokeStyle = "rgba(242, 207, 126, 0.52)";
    ctx.lineWidth = 3;
    for (let sx = this.x - 24 + this.treadOffset; sx < this.x + this.width + 24; sx += 24) {
      ctx.beginPath();
      ctx.moveTo(sx, this.y + 2);
      ctx.lineTo(sx + this.direction * 6, this.y + 8);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(sx, this.y + this.height - 2);
      ctx.lineTo(sx - this.direction * 6, this.y + this.height - 8);
      ctx.stroke();
    }

    // Center brass beam & direction chevrons
    ctx.fillStyle = "#485668";
    ctx.fillRect(leftX, this.y + 7, rightX - leftX, this.height - 14);

    ctx.strokeStyle = "#5eead4";
    ctx.lineWidth = 1.8;
    const midY = cy;
    for (let ax = leftX + 26; ax < rightX - 20; ax += 44) {
      const tip = ax + this.direction * 7;
      const tail = ax - this.direction * 4;
      ctx.beginPath();
      ctx.moveTo(tail, midY - 4);
      ctx.lineTo(tip, midY);
      ctx.lineTo(tail, midY + 4);
      ctx.stroke();
    }
    ctx.restore();

    // End sprockets
    for (const rx of [leftX, rightX]) {
      ctx.save();
      ctx.translate(rx, cy);
      ctx.rotate(this.rollerAngle);
      ctx.fillStyle = "#d9a441";
      ctx.strokeStyle = "#694511";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r - 2, 0, Aeolian.Math.TAU);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#26313d";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-(r - 5), 0);
      ctx.lineTo(r - 5, 0);
      ctx.moveTo(0, -(r - 5));
      ctx.lineTo(0, r - 5);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }
};

/**
 * Kinetic Shutter Disc:
 * - mode 'wheel': Large rotary disc with alternating solid shutter blades and open windows.
 *   Solid blades along the top rim act as moving platforms; open windows let the player pass through.
 * - mode 'iris': Rotary shutter aperture mounted over a wind stream or bridge gap.
 *   Periodically rotates open/shut, gating linked wind streams and acting as a bridge when closed.
 */
Aeolian.ShutterDisc = class ShutterDisc {
  constructor(cfg) {
    this.x = cfg.x;
    this.y = cfg.y;
    this.radius = cfg.radius || 84;
    this.mode = cfg.mode || "wheel"; // 'wheel' | 'iris'
    this.sectors = cfg.sectors || 6; // must be even for wheel (alternating solid/open)
    this.baseSpeed = cfg.baseSpeed ?? 0.65;
    this.direction = cfg.direction ?? 1;
    this.linkedTurbine = cfg.linkedTurbine || null;
    this.angle = cfg.angle || 0;
    this.angularVel = this.baseSpeed * this.direction;
    this.openFactor = 1; // Used by 'iris' mode (0 = shuttered closed, 1 = wide open)
    this.cyclePhase = cfg.cyclePhase || 0;
    this.frozen = false;
  }

  update(dt, windStrength) {
    if (this.frozen) {
      this.angularVel = 0;
      return;
    }
    const power = this.linkedTurbine ? this.linkedTurbine.power : windStrength;
    const rate = Aeolian.Math.clamp(power, 0.35, 1.9);
    this.angularVel = this.baseSpeed * this.direction * rate;
    this.angle = Aeolian.Math.wrapAngle(this.angle + this.angularVel * dt);

    if (this.mode === "iris") {
      this.cyclePhase += dt * 1.15 * rate;
      // Smooth hold at open & closed states
      const raw = Math.sin(this.cyclePhase);
      this.openFactor = Aeolian.Math.smoothstep(-0.35, 0.35, raw);
    }
  }

  /**
   * Returns true if the world angle at the top of the disc is currently a solid shutter blade.
   */
  isSolidAtAngle(worldAngle) {
    if (this.mode === "iris") {
      return this.openFactor < 0.45;
    }
    const local = Aeolian.Math.wrapAngle(worldAngle - this.angle);
    const sectorSpan = Aeolian.Math.TAU / this.sectors;
    const idx = Math.floor(local / sectorSpan);
    return idx % 2 === 0;
  }

  getTopSurfaceAt(px, playerBottom) {
    if (this.mode === "iris") {
      // Iris shutter disc forms a horizontal shutter bridge across its top edge when closed
      if (this.openFactor >= 0.48) return null;
      const halfW = this.radius * 0.92;
      if (Math.abs(px - this.x) > halfW) return null;
      const topY = this.y - this.radius * 0.25;
      if (playerBottom > topY + 26) return null;
      return { y: topY, tangentialVx: 0 };
    }

    const dx = px - this.x;
    const r = this.radius;
    if (Math.abs(dx) > r * 0.92) return null;
    const dy = Math.sqrt(Math.max(0, r * r - dx * dx));
    const surfaceY = this.y - dy;
    if (playerBottom > surfaceY + 28) return null;

    const contactAngle = Math.atan2(-dy, dx);
    if (!this.isSolidAtAngle(contactAngle)) return null;

    return {
      y: surfaceY,
      tangentialVx: this.angularVel * r * (dy / r)
    };
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    if (this.mode === "iris") {
      this._drawIris(ctx);
    } else {
      this._drawWheel(ctx);
    }

    ctx.restore();
  }

  _drawWheel(ctx) {
    const r = this.radius;
    const innerR = r * 0.26;
    const sectorSpan = Aeolian.Math.TAU / this.sectors;

    // Outer brass guide track ring
    ctx.strokeStyle = "#8a5e1d";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, r - 2, 0, Aeolian.Math.TAU);
    ctx.stroke();

    ctx.save();
    ctx.rotate(this.angle);

    for (let i = 0; i < this.sectors; i++) {
      const a0 = i * sectorSpan;
      const a1 = a0 + sectorSpan;
      const isSolid = i % 2 === 0;

      if (isSolid) {
        // Louvred copper/brass shutter blade
        ctx.fillStyle = "#c97a49";
        ctx.strokeStyle = "#5c3118";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, r - 3, a0 + 0.03, a1 - 0.03);
        ctx.arc(0, 0, innerR, a1 - 0.03, a0 + 0.03, true);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Louver ribs
        const midA = (a0 + a1) * 0.5;
        ctx.strokeStyle = "rgba(255, 224, 178, 0.45)";
        ctx.lineWidth = 1.6;
        for (const frac of [0.48, 0.68, 0.86]) {
          ctx.beginPath();
          ctx.arc(0, 0, r * frac, a0 + 0.09, a1 - 0.09);
          ctx.stroke();
        }
        // Brass rim marker
        ctx.fillStyle = "#f2cf7e";
        ctx.beginPath();
        ctx.arc(Math.cos(midA) * (r - 8), Math.sin(midA) * (r - 8), 3, 0, Aeolian.Math.TAU);
        ctx.fill();
      } else {
        // Open shutter aperture with subtle cyan airflow arc
        ctx.strokeStyle = "rgba(94, 234, 212, 0.45)";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, r - 7, a0 + 0.06, a1 - 0.06);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.restore();

    // Outer highlight ring
    ctx.strokeStyle = "#e2b254";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Aeolian.Math.TAU);
    ctx.stroke();

    // Central axle
    ctx.fillStyle = "#d9a441";
    ctx.strokeStyle = "#4d330c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, innerR, 0, Aeolian.Math.TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#1d2733";
    ctx.beginPath();
    ctx.arc(0, 0, innerR * 0.45, 0, Aeolian.Math.TAU);
    ctx.fill();
  }

  _drawIris(ctx) {
    const r = this.radius;
    const isClosed = this.openFactor < 0.48;

    // Housing bezel
    ctx.fillStyle = "rgba(24, 34, 46, 0.72)";
    ctx.strokeStyle = isClosed ? "#d9a441" : "#5eead4";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.28, 0, 0, Aeolian.Math.TAU);
    ctx.fill();
    ctx.stroke();

    // Sliding shutter blades inside bezel
    const bladeCount = 6;
    const spread = this.openFactor * (r * 0.55);
    for (let i = 0; i < bladeCount; i++) {
      const side = i < bladeCount / 2 ? -1 : 1;
      const idx = i % (bladeCount / 2);
      const bx = side * (spread + idx * 14);
      const bw = Math.max(8, (r * 0.36) * (1 - this.openFactor * 0.78));
      ctx.fillStyle = isClosed ? "#d4864b" : "rgba(94, 234, 212, 0.35)";
      ctx.strokeStyle = "#4a2c15";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx - bw * 0.5, -r * 0.22, bw, r * 0.44, 4);
      ctx.fill();
      ctx.stroke();
    }

    // Status indicator lamps on bezel ends
    for (const sx of [-r + 8, r - 8]) {
      ctx.fillStyle = isClosed ? "#fbbf24" : "#5eead4";
      ctx.beginPath();
      ctx.arc(sx, 0, 4.5, 0, Aeolian.Math.TAU);
      ctx.fill();
    }
  }
};

/**
 * Counterweighted vertical wind-powered lift carriage.
 */
Aeolian.WindLift = class WindLift {
  constructor(cfg) {
    this.x = cfg.x;
    this.minY = cfg.minY;
    this.maxY = cfg.maxY;
    this.width = cfg.width || 110;
    this.height = cfg.height || 20;
    this.phase = cfg.phase || 0;
    this.speed = cfg.speed || 0.72;
    this.linkedTurbine = cfg.linkedTurbine || null;
    this.y = (this.minY + this.maxY) * 0.5;
    this.prevY = this.y;
    this.vy = 0;
  }

  update(dt, windStrength) {
    this.prevY = this.y;
    const power = this.linkedTurbine ? this.linkedTurbine.power : windStrength;
    this.phase += dt * this.speed * Aeolian.Math.clamp(power, 0.4, 1.8);
    const t = 0.5 - 0.5 * Math.cos(this.phase);
    this.y = Aeolian.Math.lerp(this.maxY, this.minY, t);
    this.vy = dt > 0 ? (this.y - this.prevY) / dt : 0;
  }

  draw(ctx) {
    const cx = this.x + this.width * 0.5;
    ctx.save();

    // Guide cables
    ctx.strokeStyle = "rgba(180, 200, 220, 0.32)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.x + 12, this.minY - 36);
    ctx.lineTo(this.x + 12, this.maxY + 26);
    ctx.moveTo(this.x + this.width - 12, this.minY - 36);
    ctx.lineTo(this.x + this.width - 12, this.maxY + 26);
    ctx.stroke();

    // Top pulley wheel
    ctx.fillStyle = "#b8862d";
    ctx.strokeStyle = "#4d330c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, this.minY - 36, 12, 0, Aeolian.Math.TAU);
    ctx.fill();
    ctx.stroke();

    // Brass carriage deck
    ctx.fillStyle = "#2f3d4d";
    ctx.strokeStyle = "#e2b254";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(this.x, this.y, this.width, this.height, 6);
    ctx.fill();
    ctx.stroke();

    // Underside counterweight & wind indicator lamp
    ctx.fillStyle = "#5eead4";
    ctx.beginPath();
    ctx.arc(cx, this.y + this.height * 0.5, 4, 0, Aeolian.Math.TAU);
    ctx.fill();

    ctx.restore();
  }
};

/**
 * Static stone/brass foundry platform.
 */
Aeolian.Platform = class Platform {
  constructor(cfg) {
    this.x = cfg.x;
    this.y = cfg.y;
    this.width = cfg.width;
    this.height = cfg.height || 34;
    this.style = cfg.style || "brass";
  }

  draw(ctx) {
    ctx.save();
    const grad = ctx.createLinearGradient(0, this.y, 0, this.y + this.height);
    grad.addColorStop(0, "#465668");
    grad.addColorStop(0.25, "#323e4d");
    grad.addColorStop(1, "#1e2732");

    ctx.fillStyle = grad;
    ctx.strokeStyle = "#c9963b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(this.x, this.y, this.width, this.height, 6);
    ctx.fill();
    ctx.stroke();

    // Top brass trim strip
    ctx.fillStyle = "#d9a441";
    ctx.fillRect(this.x + 4, this.y + 2, this.width - 8, 4);

    // Decorative rivets
    ctx.fillStyle = "#f2cf7e";
    for (let rx = this.x + 18; rx < this.x + this.width - 12; rx += 42) {
      ctx.beginPath();
      ctx.arc(rx, this.y + 15, 2.2, 0, Aeolian.Math.TAU);
      ctx.fill();
    }
    ctx.restore();
  }
};

/**
 * Moving brass foundry platform oscillating smoothly along X and/or Y.
 */
Aeolian.MovingPlatform = class MovingPlatform {
  constructor(cfg) {
    this.baseX = cfg.x;
    this.baseY = cfg.y;
    this.dx = cfg.dx || 0;
    this.dy = cfg.dy || 0;
    this.width = cfg.width || 130;
    this.height = cfg.height || 24;
    this.speed = cfg.speed || 1.1;
    this.phase = cfg.phase || 0;
    this.linkedTurbine = cfg.linkedTurbine || null;
    this.x = this.baseX;
    this.y = this.baseY;
    this.vx = 0;
    this.vy = 0;
  }

  update(dt, windStrength) {
    const prevX = this.x;
    const prevY = this.y;
    const power = this.linkedTurbine ? this.linkedTurbine.power : windStrength;
    this.phase += dt * this.speed * Aeolian.Math.clamp(power, 0.4, 1.8);
    const t = 0.5 - 0.5 * Math.cos(this.phase);
    this.x = this.baseX + this.dx * t;
    this.y = this.baseY + this.dy * t;
    if (dt > 0) {
      this.vx = (this.x - prevX) / dt;
      this.vy = (this.y - prevY) / dt;
    }
  }

  draw(ctx) {
    ctx.save();
    // Subtle track rail behind platform
    ctx.strokeStyle = "rgba(94, 234, 212, 0.22)";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(this.baseX + this.width * 0.5, this.baseY + this.height * 0.5);
    ctx.lineTo(this.baseX + this.dx + this.width * 0.5, this.baseY + this.dy + this.height * 0.5);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "#2b3949";
    ctx.strokeStyle = "#5eead4";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(this.x, this.y, this.width, this.height, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f2cf7e";
    ctx.fillRect(this.x + 6, this.y + 3, this.width - 12, 3);
    ctx.restore();
  }
};

/**
 * Foundry hazard (arc coil or steam vent) that triggers a heart loss on contact.
 */
Aeolian.Hazard = class Hazard {
  constructor(cfg) {
    this.x = cfg.x;
    this.y = cfg.y;
    this.width = cfg.width || 44;
    this.height = cfg.height || 26;
    this.kind = cfg.kind || "coil"; // 'coil' | 'steam'
    this.phase = cfg.phase || 0;
  }

  update(dt) {
    this.phase += dt * 4.5;
  }

  draw(ctx) {
    ctx.save();
    const pulse = 0.65 + 0.35 * Math.sin(this.phase * 2);

    // Brass danger base
    ctx.fillStyle = "#3a1d24";
    ctx.strokeStyle = "#ff6b6b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(this.x, this.y + this.height - 10, this.width, 10, 3);
    ctx.fill();
    ctx.stroke();

    // Glowing red/amber hazard spikes or arc
    ctx.fillStyle = `rgba(255, 107, 107, ${pulse.toFixed(2)})`;
    const count = Math.max(3, Math.floor(this.width / 12));
    const step = this.width / count;
    for (let i = 0; i < count; i++) {
      const sx = this.x + i * step;
      ctx.beginPath();
      ctx.moveTo(sx + 2, this.y + this.height - 10);
      ctx.lineTo(sx + step * 0.5, this.y + (i % 2 === 0 ? 0 : 4));
      ctx.lineTo(sx + step - 2, this.y + this.height - 10);
      ctx.closePath();
      ctx.fill();
    }

    // Subtle warning aura
    ctx.strokeStyle = `rgba(255, 160, 120, ${(0.35 * pulse).toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(this.x + 1, this.y + 1, this.width - 2, this.height - 2);
    ctx.restore();
  }
};

/**
 * Stroboscope shutter-lamp tower that links to one or more gears for precision freezing.
 */
Aeolian.Stroboscope = class Stroboscope {
  constructor(cfg) {
    this.x = cfg.x;
    this.y = cfg.y; // ground Y where pedestal sits
    this.lensY = this.y - 54;
    this.linkedGears = cfg.linkedGears || [];
    this.angle = cfg.angle || 0;
    this.pulseAlpha = 0;
  }

  triggerPulse() {
    this.pulseAlpha = 1;
  }

  update(dt, windStrength) {
    this.angle = Aeolian.Math.wrapAngle(this.angle + dt * (1.8 + windStrength * 1.2));
    if (this.pulseAlpha > 0) {
      this.pulseAlpha = Math.max(0, this.pulseAlpha - dt * 2.4);
    }
  }

  draw(ctx) {
    ctx.save();

    // Subtle beam guides toward linked gears
    for (const g of this.linkedGears) {
      ctx.strokeStyle =
        this.pulseAlpha > 0
          ? `rgba(124, 240, 255, ${(0.25 + this.pulseAlpha * 0.6).toFixed(2)})`
          : "rgba(94, 234, 212, 0.14)";
      ctx.lineWidth = this.pulseAlpha > 0 ? 3 : 1.2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(this.x, this.lensY);
      ctx.lineTo(g.x, g.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Pedestal tripod
    ctx.strokeStyle = "#8f611b";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(this.x - 14, this.y);
    ctx.lineTo(this.x, this.lensY + 6);
    ctx.lineTo(this.x + 14, this.y);
    ctx.stroke();

    // Strobe housing
    ctx.translate(this.x, this.lensY);
    ctx.fillStyle = "#1e2c3b";
    ctx.strokeStyle = "#e2b254";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Aeolian.Math.TAU);
    ctx.fill();
    ctx.stroke();

    // Rotating shutter aperture disc
    ctx.save();
    ctx.rotate(this.angle);
    ctx.strokeStyle = "#5eead4";
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI * 0.5);
      ctx.beginPath();
      ctx.moveTo(5, 0);
      ctx.lineTo(13, 0);
      ctx.stroke();
    }
    ctx.restore();

    // Center lens
    ctx.fillStyle = this.pulseAlpha > 0 ? "#ffffff" : "#7cf0ff";
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Aeolian.Math.TAU);
    ctx.fill();

    if (this.pulseAlpha > 0) {
      ctx.strokeStyle = `rgba(255, 246, 176, ${this.pulseAlpha.toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 18 + (1 - this.pulseAlpha) * 28, 0, Aeolian.Math.TAU);
      ctx.stroke();
    }

    ctx.restore();
  }
};

/**
 * Waiting passenger dock placed along platforms/conveyors near gear mechanisms.
 */
Aeolian.PassengerDock = class PassengerDock {
  constructor(cfg) {
    this.x = cfg.x;
    this.y = cfg.y;
    this.maxCount = cfg.count || 3;
    this.count = this.maxCount;
    this.replenishTimer = 0;
    this.replenishInterval = cfg.replenishInterval || 7.5;
    this.phase = Math.random() * Aeolian.Math.TAU;
  }

  takeUpTo(n) {
    const taken = Math.min(n, this.count);
    this.count -= taken;
    return taken;
  }

  update(dt) {
    this.phase += dt * 3.2;
    if (this.count < this.maxCount) {
      this.replenishTimer += dt;
      if (this.replenishTimer >= this.replenishInterval) {
        this.replenishTimer = 0;
        this.count++;
      }
    } else {
      this.replenishTimer = 0;
    }
  }

  draw(ctx) {
    ctx.save();
    // Small brass boarding deck plate
    ctx.fillStyle = "#263342";
    ctx.strokeStyle = "#d9a441";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(this.x - 28, this.y - 6, 56, 6, 3);
    ctx.fill();
    ctx.stroke();

    // Waiting passengers
    for (let i = 0; i < this.count; i++) {
      const px = this.x - 16 + i * 16;
      const py = this.y - 12 + Math.sin(this.phase + i * 0.9) * 1.5;

      // Body cloak
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.roundRect(px - 4.5, py - 5, 9, 10, 3);
      ctx.fill();

      // Brass helmet head
      ctx.fillStyle = "#ffd166";
      ctx.strokeStyle = "#7a541b";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(px, py - 9, 4.5, 0, Aeolian.Math.TAU);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
};
