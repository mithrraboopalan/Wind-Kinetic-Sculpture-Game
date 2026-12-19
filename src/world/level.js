window.Aeolian = window.Aeolian || {};

/**
 * Data-driven Scene Builder & Runtime for any Aeolian Foundry level config.
 */
Aeolian.Level = class Level {
  constructor(cfg = null) {
    const config = cfg || (Aeolian.LEVELS && Aeolian.LEVELS[0]);
    if (!config) {
      throw new Error("Aeolian.Level requires a level config from Aeolian.LEVELS");
    }

    this.config = config;
    this.id = config.id;
    this.name = config.name;
    this.subtitle = config.subtitle || "";
    this.difficulty = config.difficulty || "Easy";
    this.tuning = Object.assign(
      {
        gearSpeedMult: 1,
        gapHalfAngle: 0.42,
        flashCooldown: 0.75,
        freezeDuration: 1.5,
        freezeTolerance: 0.45,
        beltSpeed: 1,
        lullEnabled: false
      },
      config.tuning || {}
    );

    this.width = config.width || 4800;
    this.height = config.height || 1050;
    this.spawn = { x: config.spawn.x, y: config.spawn.y };
    this.activeCheckpoint = { x: config.spawn.x, y: config.spawn.y };

    this.requiredOrbs = config.requiredOrbs ?? config.orbs.length;
    this.requiredBoarded = config.requiredBoarded ?? 12;

    this.platforms = [];
    this.gears = [];
    this.conveyors = [];
    this.shutters = [];
    this.movingPlatforms = [];
    this.turbines = [];
    this.windStreams = [];
    this.lifts = [];
    this.belts = [];
    this.hazards = [];
    this.stroboscopes = [];
    this.passengerDocks = [];
    this.orbs = [];
    this.checkpoints = [];
    this.signs = [];
    this.beacon = {
      x: config.beacon.x,
      y: config.beacon.y,
      radius: 34,
      activated: false
    };

    this.sectors = config.sectors || [{ maxX: this.width, name: this.name }];
    this.lockNoticeTimer = 0;

    this._buildScene(config);
  }

  _buildScene(cfg) {
    const {
      Platform,
      Gear,
      ConveyorBelt,
      ShutterDisc,
      WindTurbine,
      WindLift,
      DriveBelt,
      MovingPlatform,
      Hazard,
      Stroboscope,
      PassengerDock,
      WindStream
    } = Aeolian;

    for (const p of cfg.platforms || []) {
      this.platforms.push(new Platform(p));
    }

    for (const t of cfg.turbines || []) {
      this.turbines.push(new WindTurbine(t));
    }

    const gearMult = this.tuning.gearSpeedMult ?? 1;
    const defaultGapHalf = this.tuning.gapHalfAngle ?? 0.42;
    for (const g of cfg.gears || []) {
      const turbine = typeof g.turbineIndex === "number" ? this.turbines[g.turbineIndex] : null;
      this.gears.push(
        new Gear({
          ...g,
          baseSpeed: (g.baseSpeed ?? 1.4) * gearMult,
          gapHalfAngle: g.gapHalfAngle ?? defaultGapHalf,
          linkedTurbine: turbine || null
        })
      );
    }

    for (const c of cfg.conveyors || []) {
      const turbine = typeof c.turbineIndex === "number" ? this.turbines[c.turbineIndex] : null;
      const conv = new ConveyorBelt({
        ...c,
        linkedTurbine: turbine || null
      });
      conv.reversible = c.reversible !== false;
      this.conveyors.push(conv);
    }

    for (const s of cfg.shutters || []) {
      const turbine = typeof s.turbineIndex === "number" ? this.turbines[s.turbineIndex] : null;
      this.shutters.push(
        new ShutterDisc({
          ...s,
          linkedTurbine: turbine || null
        })
      );
    }

    for (const mp of cfg.movingPlatforms || []) {
      const turbine = typeof mp.turbineIndex === "number" ? this.turbines[mp.turbineIndex] : null;
      this.movingPlatforms.push(
        new MovingPlatform({
          ...mp,
          linkedTurbine: turbine || null
        })
      );
    }

    for (const l of cfg.lifts || []) {
      const turbine = typeof l.turbineIndex === "number" ? this.turbines[l.turbineIndex] : null;
      this.lifts.push(
        new WindLift({
          ...l,
          linkedTurbine: turbine || null
        })
      );
    }

    for (const w of cfg.windStreams || []) {
      const turbine = typeof w.turbineIndex === "number" ? this.turbines[w.turbineIndex] : null;
      const shutter = typeof w.shutterIndex === "number" ? this.shutters[w.shutterIndex] : null;
      this.windStreams.push(
        new WindStream({
          ...w,
          linkedTurbine: turbine || null,
          linkedShutter: shutter || null
        })
      );
    }

    for (const h of cfg.hazards || []) {
      this.hazards.push(new Hazard(h));
    }

    for (const st of cfg.stroboscopes || []) {
      const linkedGears = (st.linkedGearIndices || [])
        .map((idx) => this.gears[idx])
        .filter(Boolean);
      this.stroboscopes.push(new Stroboscope({ x: st.x, y: st.y, linkedGears }));
    }

    for (const d of cfg.passengerDocks || []) {
      this.passengerDocks.push(new PassengerDock(d));
    }

    // Visual drive belts linking turbines to their nearest solid gear
    for (const t of this.turbines) {
      let bestGear = null;
      let bestDist = Infinity;
      for (const g of this.gears) {
        if (!g.solid) continue;
        const d = Aeolian.Math.distSq(t.x, t.y, g.x, g.y);
        if (d < bestDist && d < 360 * 360) {
          bestDist = d;
          bestGear = g;
        }
      }
      if (bestGear) {
        this.belts.push(new DriveBelt(t, bestGear, 12, 16));
      }
    }

    this.checkpoints = (cfg.checkpoints || []).map((cp) => ({
      x: cp.x,
      y: cp.y,
      reached: false
    }));

    this.orbs = (cfg.orbs || []).map(([x, y], idx) => ({
      x,
      y,
      r: 12,
      collected: false,
      phase: idx * 0.8
    }));

    this.signs = (cfg.signs || []).map((s) => ({ ...s }));
  }

  getSectorName(playerX) {
    for (const s of this.sectors) {
      if (playerX <= s.maxX) return s.name;
    }
    return this.sectors[this.sectors.length - 1].name;
  }

  reverseConveyors() {
    for (const c of this.conveyors) {
      if (c.reversible) {
        c.direction *= -1;
      }
    }
  }

  isSummitUnlocked(orbsCollected, boardedCount) {
    return orbsCollected >= this.requiredOrbs && boardedCount >= this.requiredBoarded;
  }

  updateAmbient(dt, windStrength) {
    for (const t of this.turbines) t.update(dt, windStrength);
    for (const b of this.belts) b.update(dt);
    for (const g of this.gears) g.update(dt, windStrength);
    for (const c of this.conveyors) c.update(dt, windStrength);
    for (const s of this.shutters) s.update(dt, windStrength);
    for (const mp of this.movingPlatforms) mp.update(dt, windStrength);
    for (const l of this.lifts) l.update(dt, windStrength);
    for (const w of this.windStreams) w.update(dt, windStrength);
    for (const st of this.stroboscopes) st.update(dt, windStrength);
    for (const h of this.hazards) h.update(dt);
    for (const d of this.passengerDocks) d.update(dt);
  }

  update(dt, wind, player, audio) {
    this.updateAmbient(dt, wind.strength);

    if (this.lockNoticeTimer > 0) {
      this.lockNoticeTimer = Math.max(0, this.lockNoticeTimer - dt);
    }

    // Checkpoints
    for (const cp of this.checkpoints) {
      if (!cp.reached && Math.abs(player.centerX - cp.x) < 42 && Math.abs(player.bottom - cp.y) < 90) {
        cp.reached = true;
        this.activeCheckpoint = { x: cp.x - 14, y: cp.y - 54 };
        audio.playCheckpoint();
      }
    }

    // Orbs
    let collectedCount = 0;
    for (const o of this.orbs) {
      if (o.collected) {
        collectedCount++;
        continue;
      }
      o.phase += dt * 3.2;
      const oy = o.y + Math.sin(o.phase) * 6;
      if (Aeolian.Math.distSq(player.centerX, player.y + 20, o.x, oy) < 30 * 30) {
        o.collected = true;
        collectedCount++;
        audio.playOrb(collectedCount);
      }
    }

    const boardedCount = window.boarding ? window.boarding.count : 0;
    const unlocked = this.isSummitUnlocked(collectedCount, boardedCount);
    const dxBeacon = Math.abs(player.centerX - this.beacon.x);
    const nearBeaconVert = player.bottom >= this.beacon.y - 45 && player.y <= this.beacon.y + 100;

    if (dxBeacon < 130 && nearBeaconVert && !unlocked) {
      this.lockNoticeTimer = 2.0;
    }

    // Sanctuary Beacon goal check: ONLY completes when orbs & boarded targets are BOTH met
    if (!this.beacon.activated && unlocked && dxBeacon < 54 && nearBeaconVert) {
      this.beacon.activated = true;
      audio.playVictory();
      return {
        won: true,
        orbs: collectedCount,
        totalOrbs: this.requiredOrbs,
        boarded: boardedCount,
        requiredBoarded: this.requiredBoarded,
        unlocked: true
      };
    }

    return {
      won: false,
      orbs: collectedCount,
      totalOrbs: this.requiredOrbs,
      boarded: boardedCount,
      requiredBoarded: this.requiredBoarded,
      unlocked
    };
  }

  draw(ctx, time, boardedCount = 0) {
    // Power belts & wind streams behind main structures
    for (const b of this.belts) b.draw(ctx);
    for (const w of this.windStreams) w.draw(ctx, time);

    // Background non-solid gears first, then turbines
    for (const g of this.gears) {
      if (!g.solid) g.draw(ctx);
    }
    for (const t of this.turbines) t.draw(ctx);

    // Solid gears, shutters, lifts, moving platforms, conveyors, platforms
    for (const g of this.gears) {
      if (g.solid) g.draw(ctx);
    }
    for (const s of this.shutters) s.draw(ctx);
    for (const l of this.lifts) l.draw(ctx);
    for (const mp of this.movingPlatforms) mp.draw(ctx);
    for (const c of this.conveyors) c.draw(ctx);
    for (const p of this.platforms) p.draw(ctx);
    for (const h of this.hazards) h.draw(ctx);
    for (const st of this.stroboscopes) st.draw(ctx);
    for (const d of this.passengerDocks) d.draw(ctx);

    // Brass signposts
    this._drawSigns(ctx);

    // Checkpoints
    for (const cp of this.checkpoints) {
      this._drawCheckpoint(ctx, cp, time);
    }

    // Resonance Orbs
    for (const o of this.orbs) {
      if (!o.collected) this._drawOrb(ctx, o);
    }

    // Grand Sanctuary Beacon (locked/unlocked state)
    const collectedCount = this.orbs.reduce((acc, o) => acc + (o.collected ? 1 : 0), 0);
    const unlocked = this.isSummitUnlocked(collectedCount, boardedCount);
    this._drawBeacon(ctx, time, unlocked, collectedCount, boardedCount);
  }

  _drawSigns(ctx) {
    ctx.save();
    ctx.font = '600 12px "Segoe UI", sans-serif';
    ctx.textAlign = "center";
    for (const s of this.signs) {
      const w = ctx.measureText(s.text).width + 20;
      ctx.strokeStyle = "#8a5a20";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x, s.y - 36);
      ctx.stroke();

      ctx.fillStyle = "rgba(24, 34, 46, 0.9)";
      ctx.strokeStyle = "#d9a441";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(s.x - w * 0.5, s.y - 58, w, 24, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f4ecdc";
      ctx.fillText(s.text, s.x, s.y - 42);
    }
    ctx.restore();
  }

  _drawCheckpoint(ctx, cp, time) {
    ctx.save();
    ctx.strokeStyle = "#916322";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cp.x, cp.y);
    ctx.lineTo(cp.x, cp.y - 48);
    ctx.stroke();

    const lanternY = cp.y - 52 + Math.sin(time * 3 + cp.x) * 2;
    if (cp.reached) {
      const glow = ctx.createRadialGradient(cp.x, lanternY, 3, cp.x, lanternY, 26);
      glow.addColorStop(0, "rgba(94, 234, 212, 0.7)");
      glow.addColorStop(1, "rgba(94, 234, 212, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cp.x, lanternY, 26, 0, Aeolian.Math.TAU);
      ctx.fill();
    }

    ctx.fillStyle = cp.reached ? "#5eead4" : "#5a6b7d";
    ctx.strokeStyle = "#e2b254";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cp.x, lanternY, 8, 0, Aeolian.Math.TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _drawOrb(ctx, o) {
    const oy = o.y + Math.sin(o.phase) * 6;
    ctx.save();
    const glow = ctx.createRadialGradient(o.x, oy, 2, o.x, oy, 24);
    glow.addColorStop(0, "rgba(94, 234, 212, 0.75)");
    glow.addColorStop(1, "rgba(94, 234, 212, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(o.x, oy, 24, 0, Aeolian.Math.TAU);
    ctx.fill();

    ctx.strokeStyle = "#f2cf7e";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(o.x, oy, 13, 6, o.phase * 0.5, 0, Aeolian.Math.TAU);
    ctx.stroke();

    ctx.fillStyle = "#baf7ee";
    ctx.beginPath();
    ctx.arc(o.x, oy, 7, 0, Aeolian.Math.TAU);
    ctx.fill();
    ctx.restore();
  }

  _drawBeacon(ctx, time, unlocked, collectedCount, boardedCount) {
    const b = this.beacon;
    ctx.save();

    // Pedestal arch
    ctx.fillStyle = "#364556";
    ctx.strokeStyle = unlocked ? "#5eead4" : "#e2b254";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(b.x - 24, b.y + 34, 48, 53, 6);
    ctx.fill();
    ctx.stroke();

    if (unlocked) {
      // Unlocked radiant beacon
      const glowR = b.activated ? 92 : 70;
      const glow = ctx.createRadialGradient(b.x, b.y, 8, b.x, b.y, glowR);
      glow.addColorStop(0, "rgba(94, 234, 212, 0.88)");
      glow.addColorStop(0.5, "rgba(242, 207, 126, 0.3)");
      glow.addColorStop(1, "rgba(94, 234, 212, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(b.x, b.y, glowR, 0, Aeolian.Math.TAU);
      ctx.fill();

      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(time * (b.activated ? 2.4 : 1.1));
      ctx.strokeStyle = "#f2cf7e";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius, 0, Aeolian.Math.TAU);
      ctx.stroke();

      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI * 0.5);
        ctx.fillStyle = "#5eead4";
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(b.radius + 10, 0);
        ctx.lineTo(0, 6);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Aeolian.Math.TAU);
      ctx.fill();
      ctx.restore();

      ctx.font = '700 12px "Segoe UI", sans-serif';
      ctx.textAlign = "center";
      ctx.fillStyle = "#7CFC9A";
      ctx.fillText("SUMMIT UNLOCKED", b.x, b.y - 52);
    } else {
      // Locked summit barrier
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.strokeStyle = "rgba(255, 107, 107, 0.72)";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, b.radius + 8, 0, Aeolian.Math.TAU);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = "#7b8ba0";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius, 0, Aeolian.Math.TAU);
      ctx.stroke();

      // Padlock emblem
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -4, 7, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = "#d9a441";
      ctx.beginPath();
      ctx.roundRect(-9, -3, 18, 14, 3);
      ctx.fill();
      ctx.restore();

      ctx.font = '700 12px "Segoe UI", sans-serif';
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffd166";
      ctx.fillText(
        `LOCKED (${collectedCount}/${this.requiredOrbs} Orbs • ${boardedCount}/${this.requiredBoarded} Boarded)`,
        b.x,
        b.y - 52
      );
    }

    ctx.restore();
  }
};
