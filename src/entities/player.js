window.Aeolian = window.Aeolian || {};

Aeolian.Player = class Player {
  constructor(x, y) {
    this.width = 28;
    this.height = 42;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;

    this.onGround = false;
    this.gliding = false;
    this.wasInUpdraft = false;
    this.airTime = 0;
    this.coyoteTimer = 0;
    this.jumpBuffer = 0;
    this.surfaceCarryVx = 0;
    this.standingLift = null;

    this.pinwheelAngle = 0;
    this.walkPhase = 0;
    this.squashX = 1;
    this.squashY = 1;

    this.pulseCooldown = 0;
    this.pulseRing = null; // { x, y, r, maxR, alpha }
    this.invulnTimer = 0;
    this.crushed = false;

    // Multi-segment trailing scarf
    this.scarf = Array.from({ length: 6 }, () => ({ x: x + 14, y: y + 14 }));
  }

  get centerX() {
    return this.x + this.width * 0.5;
  }

  get bottom() {
    return this.y + this.height;
  }

  respawn(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.gliding = false;
    this.wasInUpdraft = false;
    this.airTime = 0;
    this.coyoteTimer = 0;
    this.jumpBuffer = 0;
    this.surfaceCarryVx = 0;
    this.standingLift = null;
    this.crushed = false;
    for (const node of this.scarf) {
      node.x = this.centerX;
      node.y = this.y + 14;
    }
  }

  triggerPulse(level, audio) {
    if (this.pulseCooldown > 0) return;
    this.pulseCooldown = 1.1;
    this.pulseRing = {
      x: this.centerX,
      y: this.y + this.height * 0.45,
      r: 12,
      maxR: 250,
      alpha: 1
    };

    // Slight aerial hop if airborne
    if (!this.onGround && this.vy > -180) {
      this.vy = Math.min(this.vy, -190);
    }

    // Energize nearby wind turbines
    for (const t of level.turbines) {
      if (Aeolian.Math.distSq(this.centerX, this.y + 20, t.x, t.y) < 320 * 320) {
        t.pulseBoost(3.4);
      }
    }
    audio.playPulse();
  }

  update(dt, input, level, wind, audio) {
    const prevGround = this.onGround;
    const prevY = this.y;
    const prevBottom = this.bottom;

    if (this.pulseCooldown > 0) {
      this.pulseCooldown = Math.max(0, this.pulseCooldown - dt);
    }
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }
    this.crushed = false;
    if (this.pulseRing) {
      this.pulseRing.r += 560 * dt;
      this.pulseRing.alpha = 1 - this.pulseRing.r / this.pulseRing.maxR;
      if (this.pulseRing.r >= this.pulseRing.maxR) {
        this.pulseRing = null;
      }
    }

    if (input.pulsePressed) {
      this.triggerPulse(level, audio);
    }

    // Horizontal movement
    const moveDir = input.moveX;
    if (moveDir !== 0) this.facing = moveDir;

    const maxSpeed = 265;
    const accel = this.onGround ? 1950 : 1250;
    const friction = this.onGround ? 1650 : 420;

    if (moveDir !== 0) {
      this.vx = Aeolian.Math.clamp(this.vx + moveDir * accel * dt, -maxSpeed, maxSpeed);
    } else {
      if (Math.abs(this.vx) <= friction * dt) {
        this.vx = 0;
      } else {
        this.vx -= Math.sign(this.vx) * friction * dt;
      }
    }

    // Jump buffering & coyote time
    if (input.jumpPressed) {
      this.jumpBuffer = 0.13;
    } else {
      this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
    }

    if (this.onGround) {
      this.coyoteTimer = 0.11;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.jumpBuffer > 0 && this.coyoteTimer > 0) {
      this.vy = -515;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBuffer = 0;
      this.standingLift = null;
      this.squashX = 0.82;
      this.squashY = 1.22;
      audio.playJump();
    }

    // Wind-Sail Glide while holding jump in mid-air (latched so updraft lift won't flicker it off)
    if (this.onGround || !input.jumpHeld) {
      this.gliding = false;
    } else if (this.vy > -40 || this.wasInUpdraft) {
      this.gliding = true;
    }

    // Gravity
    const gravity = this.gliding ? 320 : 1320;
    this.vy += gravity * dt;

    // Localized Wind Streams (updrafts & crosswinds)
    let inUpdraft = false;
    for (const stream of level.windStreams) {
      if (stream.activeRatio < 0.18) continue;
      if (stream.contains(this.x, this.y, this.width, this.height)) {
        const sailBonus = this.gliding ? 1.55 : 0.92;
        this.vx += stream.dirX * stream.force * stream.activeRatio * sailBonus * dt;
        this.vy += stream.dirY * stream.force * stream.activeRatio * sailBonus * dt;
        if (stream.dirY < -0.2) inUpdraft = true;
      }
    }
    this.wasInUpdraft = inUpdraft;

    if (this.gliding && !inUpdraft) {
      this.vy = Math.min(this.vy, 118);
    } else {
      this.vy = Aeolian.Math.clamp(this.vy, -620, 740);
    }

    // Apply motion including carried surface velocity
    const totalVx = this.vx + (this.onGround ? this.surfaceCarryVx : 0);
    this.x += totalVx * dt;
    this.x = Aeolian.Math.clamp(this.x, 12, level.width - this.width - 12);

    // Resolve solid horizontal wall overlaps with static platforms
    for (const p of level.platforms) {
      if (Aeolian.Math.aabbOverlap(this.x, this.y + 4, this.width, this.height - 8, p.x, p.y, p.width, p.height)) {
        if (totalVx > 0) {
          this.x = p.x - this.width;
          this.vx = Math.min(0, this.vx);
        } else if (totalVx < 0) {
          this.x = p.x + p.width;
          this.vx = Math.max(0, this.vx);
        }
      }
    }

    // Vertical step
    if (this.onGround && this.standingLift) {
      this.y += this.standingLift.vy * dt;
    }
    this.y += this.vy * dt;

    // Resolve vertical landings across all ground/mechanism types
    this.onGround = false;
    this.surfaceCarryVx = 0;
    this.standingLift = null;

    let bestFloorY = Infinity;
    let bestCarryVx = 0;
    let bestLift = null;

    const snapDown = prevGround && this.vy >= 0 ? 12 : 2;
    const considerFloor = (surfaceY, carryVx, liftRef = null, tolerance = 14) => {
      if (this.vy < -20) return;
      if (prevBottom <= surfaceY + tolerance && this.bottom >= surfaceY - snapDown) {
        if (surfaceY < bestFloorY) {
          bestFloorY = surfaceY;
          bestCarryVx = carryVx;
          bestLift = liftRef;
        }
      }
    };

    // 1. Static platforms (full top/bottom resolution)
    for (const p of level.platforms) {
      if (this.x + this.width > p.x + 2 && this.x < p.x + p.width - 2) {
        considerFloor(p.y, 0, null, 16);
        // Ceiling bonk
        if (this.vy < 0 && prevY >= p.y + p.height - 10 && this.y <= p.y + p.height) {
          this.y = p.y + p.height;
          this.vy = 0;
        }
      }
    }

    // 2. Conveyors
    for (const c of level.conveyors) {
      if (this.x + this.width > c.x + 4 && this.x < c.x + c.width - 4) {
        considerFloor(c.y, c.surfaceVx, null, 16);
      }
    }

    // 3. Wind Lifts & Moving Platforms
    for (const lift of level.lifts) {
      if (this.x + this.width > lift.x + 2 && this.x < lift.x + lift.width - 2) {
        considerFloor(lift.y, 0, lift, 22);
      }
    }
    if (level.movingPlatforms) {
      for (const mp of level.movingPlatforms) {
        if (this.x + this.width > mp.x + 2 && this.x < mp.x + mp.width - 2) {
          considerFloor(mp.y, mp.vx, mp, 22);
        }
      }
    }

    // 4. Spinning Gears (upper circular arc)
    for (const g of level.gears) {
      if (!g.solid) continue;
      const surf = g.getTopSurfaceAt(this.centerX);
      if (surf) {
        considerFloor(surf.y, surf.tangentialVx, null, 18);
      }
    }

    // 5. Rotary & Iris Shutter Discs
    for (const s of level.shutters) {
      const surf = s.getTopSurfaceAt(this.centerX, prevBottom);
      if (surf) {
        considerFloor(surf.y, surf.tangentialVx, null, 18);
      }
    }

    if (bestFloorY < Infinity) {
      this.y = bestFloorY - this.height;
      this.vy = 0;
      this.onGround = true;
      this.surfaceCarryVx = bestCarryVx;
      this.standingLift = bestLift;
      if (!prevGround && this.airTime > 0.08) {
        this.squashX = 1.18;
        this.squashY = 0.84;
        audio.playLand();
      }
      this.airTime = 0;
    } else {
      this.airTime += dt;
    }

    // Crush detection: pinned deeply inside a solid platform
    for (const p of level.platforms) {
      if (
        Aeolian.Math.aabbOverlap(
          this.x + 6,
          this.y + 8,
          this.width - 12,
          this.height - 14,
          p.x,
          p.y,
          p.width,
          p.height
        )
      ) {
        this.crushed = true;
        break;
      }
    }

    // Visual animations
    this.squashX = Aeolian.Math.lerp(this.squashX, 1, Math.min(1, dt * 14));
    this.squashY = Aeolian.Math.lerp(this.squashY, 1, Math.min(1, dt * 14));

    if (this.onGround && Math.abs(this.vx) > 15) {
      this.walkPhase += Math.abs(this.vx) * 0.05 * dt;
    } else {
      this.walkPhase = Aeolian.Math.lerp(this.walkPhase, 0, Math.min(1, dt * 8));
    }

    const pinSpeed = 3.2 + wind.strength * 4.5 + Math.abs(this.vx) * 0.025 + (this.gliding ? 5 : 0);
    this.pinwheelAngle = Aeolian.Math.wrapAngle(this.pinwheelAngle + pinSpeed * dt);

    // Update fluttering wind-scarf chain
    const anchorX = this.centerX - this.facing * 6;
    const anchorY = this.y + 15;
    this.scarf[0].x = anchorX;
    this.scarf[0].y = anchorY;
    for (let i = 1; i < this.scarf.length; i++) {
      const prev = this.scarf[i - 1];
      const cur = this.scarf[i];
      cur.x += (wind.direction * 70 * wind.strength - this.vx * 0.25) * dt;
      cur.y += (Math.sin(wind.time * 7 + i * 0.9) * 35 + 14) * dt;
      const dx = cur.x - prev.x;
      const dy = cur.y - prev.y;
      const dist = Math.hypot(dx, dy) || 1;
      const segLen = this.gliding ? 8.5 : 6.2;
      if (dist > segLen) {
        cur.x = prev.x + (dx / dist) * segLen;
        cur.y = prev.y + (dy / dist) * segLen;
      }
    }
  }

  draw(ctx) {
    // Wind Pulse shockwave ring
    if (this.pulseRing) {
      ctx.save();
      ctx.strokeStyle = `rgba(94, 234, 212, ${this.pulseRing.alpha * 0.85})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(this.pulseRing.x, this.pulseRing.y, this.pulseRing.r, 0, Aeolian.Math.TAU);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();

    // Blink during post-respawn invulnerability
    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 14) % 2 === 0) {
      ctx.globalAlpha = 0.28;
    }

    // Flowing scarf behind character
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#e06d44";
    ctx.lineWidth = 6;
    ctx.beginPath();
    this.scarf.forEach((n, idx) => {
      if (idx === 0) ctx.moveTo(n.x, n.y);
      else ctx.lineTo(n.x, n.y);
    });
    ctx.stroke();

    ctx.strokeStyle = "#f7c873";
    ctx.lineWidth = 2;
    ctx.beginPath();
    this.scarf.forEach((n, idx) => {
      if (idx === 0) ctx.moveTo(n.x, n.y);
      else ctx.lineTo(n.x, n.y);
    });
    ctx.stroke();

    // Anchor squash/stretch at feet
    ctx.translate(this.centerX, this.bottom);
    ctx.scale(this.squashX, this.squashY);

    // Unfurled Wind Sail Glider when gliding
    if (this.gliding) {
      ctx.save();
      ctx.translate(0, -this.height - 6);
      ctx.fillStyle = "rgba(247, 241, 227, 0.92)";
      ctx.strokeStyle = "#d9a441";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.quadraticCurveTo(-28, -10, -34, 6);
      ctx.quadraticCurveTo(0, -1, 34, 6);
      ctx.quadraticCurveTo(28, -10, 0, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cyan aerodynamic rib glow
      ctx.strokeStyle = "rgba(94, 234, 212, 0.75)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-26, 2);
      ctx.quadraticCurveTo(0, -7, 26, 2);
      ctx.stroke();
      ctx.restore();
    }

    // Back clockwork pinwheel
    ctx.save();
    ctx.translate(-this.facing * 10, -24);
    ctx.rotate(this.pinwheelAngle);
    ctx.strokeStyle = "#d9a441";
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI * 0.5);
      ctx.fillStyle = i % 2 === 0 ? "#5eead4" : "#f2cf7e";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(9, -3);
      ctx.lineTo(8, 3);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Articulated brass legs
    const stride = this.onGround ? Math.sin(this.walkPhase) * 5.5 : 3.5;
    ctx.strokeStyle = "#916322";
    ctx.lineWidth = 4.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-4, -13);
    ctx.lineTo(-4 - stride, -2);
    ctx.moveTo(4, -13);
    ctx.lineTo(4 + stride, -2);
    ctx.stroke();

    // Automaton torso (brass & porcelain)
    ctx.fillStyle = "#f2e9d8";
    ctx.strokeStyle = "#8a5c1c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-10, -30, 20, 18, 6);
    ctx.fill();
    ctx.stroke();

    // Glowing cyan wind-core on chest
    ctx.fillStyle = "#5eead4";
    ctx.beginPath();
    ctx.arc(this.facing * 2, -21, 3.6, 0, Aeolian.Math.TAU);
    ctx.fill();

    // Head / brass helmet
    ctx.fillStyle = "#d9a441";
    ctx.strokeStyle = "#694511";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -35, 9.5, 0, Aeolian.Math.TAU);
    ctx.fill();
    ctx.stroke();

    // Aviator visor eye
    ctx.fillStyle = "#192634";
    ctx.beginPath();
    ctx.roundRect(this.facing > 0 ? 1 : -8, -38, 7, 5.5, 2.5);
    ctx.fill();

    ctx.fillStyle = "#5eead4";
    ctx.beginPath();
    ctx.arc(this.facing > 0 ? 5.2 : -5.2, -35.3, 1.8, 0, Aeolian.Math.TAU);
    ctx.fill();

    ctx.restore();
  }
};
