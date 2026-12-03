window.Aeolian = window.Aeolian || {};

/**
 * Main Game Scene: "The Aeolian Foundry"
 * Connects wind turbines, spinning gears, conveyors, shutter discs, wind streams,
 * lifts, checkpoints, resonance orbs, and the Sanctuary Beacon.
 */
Aeolian.Level = class Level {
  constructor() {
    this.width = 4500;
    this.height = 1050;
    this.spawn = { x: 95, y: 615 };
    this.activeCheckpoint = { x: 95, y: 615 };

    this.platforms = [];
    this.gears = [];
    this.conveyors = [];
    this.shutters = [];
    this.turbines = [];
    this.windStreams = [];
    this.lifts = [];
    this.belts = [];
    this.orbs = [];
    this.checkpoints = [];
    this.signs = [];
    this.beacon = { x: 4280, y: 258, radius: 34, activated: false };

    this.sectors = [
      { maxX: 1180, name: "Lower Gears" },
      { maxX: 2350, name: "Conveyor Span" },
      { maxX: 3380, name: "Shutter Spire" },
      { maxX: 5000, name: "Sanctuary Summit" }
    ];

    this._buildScene();
  }

  _buildScene() {
    const {
      Platform,
      Gear,
      ConveyorBelt,
      ShutterDisc,
      WindTurbine,
      WindLift,
      DriveBelt
    } = Aeolian;
    const WindStream = Aeolian.WindStream;

    // =========================================================================
    // SECTOR 1: LOWER GEARS (x: 0 .. 1180)
    // =========================================================================
    this.platforms.push(
      new Platform({ x: 30, y: 690, width: 320, height: 48 }),
      new Platform({ x: 870, y: 650, width: 220, height: 36 })
    );

    const turbine1 = new WindTurbine({ x: 255, y: 545, radius: 74, mastHeight: 145 });
    this.turbines.push(turbine1);

    // Background decorative meshed gear train
    this.gears.push(
      new Gear({ x: 255, y: 660, radius: 52, style: "slate", solid: false, direction: 1, baseSpeed: 1.45, linkedTurbine: turbine1 }),
      new Gear({ x: 525, y: 740, radius: 56, style: "slate", solid: false, direction: 1, baseSpeed: 1.65 })
    );

    // Rideable spinning gears bridging the first chasm
    const g1 = new Gear({
      x: 445,
      y: 695,
      radius: 82,
      style: "brass",
      direction: 1,
      baseSpeed: 1.5,
      angle: 0.4,
      linkedTurbine: turbine1
    });
    const g2 = new Gear({
      x: 618,
      y: 675,
      radius: 72,
      style: "copper",
      direction: -1,
      baseSpeed: 1.72,
      angle: 1.55,
      linkedTurbine: turbine1
    });
    const g3 = new Gear({
      x: 780,
      y: 662,
      radius: 66,
      style: "brass",
      direction: 1,
      baseSpeed: 1.88,
      angle: 2.3,
      linkedTurbine: turbine1
    });
    this.gears.push(g1, g2, g3);
    this.belts.push(new DriveBelt(turbine1, g1, 12, 16));

    // =========================================================================
    // SECTOR 2: CONVEYOR SPAN & ROTARY SHUTTER WHEEL (x: 1180 .. 2350)
    // =========================================================================
    const turbine2 = new WindTurbine({ x: 1360, y: 470, radius: 82, mastHeight: 175 });
    this.turbines.push(turbine2);

    const conv1 = new ConveyorBelt({
      x: 1125,
      y: 635,
      width: 260,
      height: 26,
      baseSpeed: 120,
      direction: 1,
      linkedTurbine: turbine2
    });
    const conv2 = new ConveyorBelt({
      x: 1440,
      y: 580,
      width: 250,
      height: 26,
      baseSpeed: 110,
      direction: -1,
      linkedTurbine: turbine2
    });
    this.conveyors.push(conv1, conv2);
    this.belts.push(
      new DriveBelt(turbine2, { x: conv1.x + 130, y: conv1.y + 13 }, 12, 10),
      new DriveBelt(turbine2, { x: conv2.x + 125, y: conv2.y + 13 }, 12, 10)
    );

    // Rotary Shutter Wheel Disc (alternating solid louvred blades & open windows)
    const wheel1 = new ShutterDisc({
      x: 1820,
      y: 605,
      radius: 92,
      mode: "wheel",
      sectors: 6,
      baseSpeed: 0.58,
      direction: 1,
      linkedTurbine: turbine2
    });
    this.shutters.push(wheel1);

    this.platforms.push(new Platform({ x: 2010, y: 565, width: 250, height: 36 }));

    // =========================================================================
    // SECTOR 3: SHUTTER SPIRE & WIND UPDRAFTS (x: 2350 .. 3380)
    // =========================================================================
    const turbine3 = new WindTurbine({ x: 2450, y: 390, radius: 78, mastHeight: 165 });
    this.turbines.push(turbine3);

    // Iris Shutter Disc gating a vertical Wind Updraft!
    const iris1 = new ShutterDisc({
      x: 2450,
      y: 555,
      radius: 92,
      mode: "iris",
      baseSpeed: 0.7,
      linkedTurbine: turbine3,
      cyclePhase: 0.6
    });
    this.shutters.push(iris1);

    const updraft1 = new WindStream({
      x: 2378,
      y: 235,
      width: 144,
      height: 315,
      dirX: 0,
      dirY: -1,
      force: 1120,
      linkedShutter: iris1,
      linkedTurbine: turbine3
    });
    this.windStreams.push(updraft1);

    // Upper balcony after updraft
    this.platforms.push(new Platform({ x: 2610, y: 355, width: 230, height: 34 }));

    // Lower safety conveyor leading to Wind Lift if player misses updraft
    this.conveyors.push(
      new ConveyorBelt({
        x: 2590,
        y: 610,
        width: 220,
        height: 24,
        baseSpeed: 105,
        direction: 1,
        linkedTurbine: turbine3
      })
    );

    // Vertical counterweighted Wind Lift
    this.lifts.push(
      new WindLift({
        x: 2880,
        minY: 325,
        maxY: 590,
        width: 116,
        speed: 0.85,
        linkedTurbine: turbine3
      })
    );

    // Second Rotary Shutter Wheel
    const wheel2 = new ShutterDisc({
      x: 3135,
      y: 410,
      radius: 88,
      mode: "wheel",
      sectors: 6,
      baseSpeed: 0.64,
      direction: -1,
      linkedTurbine: turbine3
    });
    this.shutters.push(wheel2);

    this.platforms.push(new Platform({ x: 3270, y: 395, width: 210, height: 36 }));

    // =========================================================================
    // SECTOR 4: SANCTUARY SUMMIT (x: 3380 .. 4500)
    // =========================================================================
    const turbine4 = new WindTurbine({ x: 3768, y: 215, radius: 86, mastHeight: 195 });
    this.turbines.push(turbine4);

    // Crosswind stream + tailwind conveyor
    this.windStreams.push(
      new WindStream({
        x: 3500,
        y: 245,
        width: 280,
        height: 150,
        dirX: 1,
        dirY: -0.28,
        force: 520,
        linkedTurbine: turbine4
      })
    );

    this.gears.push(
      new Gear({
        x: 3610,
        y: 435,
        radius: 76,
        style: "copper",
        direction: 1,
        baseSpeed: 1.68,
        angle: 0.8,
        linkedTurbine: turbine4
      }),
      new Gear({
        x: 3768,
        y: 410,
        radius: 68,
        style: "brass",
        direction: -1,
        baseSpeed: 1.92,
        angle: 1.9,
        linkedTurbine: turbine4
      })
    );

    this.conveyors.push(
      new ConveyorBelt({
        x: 3890,
        y: 380,
        width: 210,
        height: 26,
        baseSpeed: 135,
        direction: 1,
        linkedTurbine: turbine4
      })
    );

    // Sanctuary summit terrace
    this.platforms.push(new Platform({ x: 4145, y: 345, width: 290, height: 46 }));

    // Background decorative gears around summit
    this.gears.push(
      new Gear({ x: 4280, y: 295, radius: 64, style: "slate", solid: false, direction: 1, baseSpeed: 1.45, linkedTurbine: turbine4 }),
      new Gear({ x: 4210, y: 315, radius: 38, style: "copper", solid: false, direction: -1, baseSpeed: 1.9, linkedTurbine: turbine4 })
    );

    // =========================================================================
    // CHECKPOINTS, RESONANCE ORBS & DIEGETIC SIGNPOSTS
    // =========================================================================
    this.checkpoints.push(
      { x: 960, y: 650, reached: false },
      { x: 2110, y: 565, reached: false },
      { x: 3340, y: 395, reached: false }
    );

    const orbCoords = [
      [445, 570],
      [780, 545],
      [1275, 575],
      [1820, 465],
      [2450, 270],
      [2938, 275],
      [3610, 315],
      [4005, 315]
    ];
    this.orbs = orbCoords.map(([x, y], idx) => ({
      x,
      y,
      r: 12,
      collected: false,
      phase: idx * 0.8
    }));

    this.signs = [
      { x: 185, y: 690, text: "Board gears at green gaps" },
      { x: 1200, y: 635, text: "Press E to surge turbines" },
      { x: 2330, y: 565, text: "Hold Space in updrafts" }
    ];
  }

  getSectorName(playerX) {
    for (const s of this.sectors) {
      if (playerX <= s.maxX) return s.name;
    }
    return this.sectors[this.sectors.length - 1].name;
  }

  update(dt, wind, player, audio) {
    for (const t of this.turbines) t.update(dt, wind.strength);
    for (const b of this.belts) b.update(dt);
    for (const g of this.gears) g.update(dt, wind.strength);
    for (const c of this.conveyors) c.update(dt, wind.strength);
    for (const s of this.shutters) s.update(dt, wind.strength);
    for (const l of this.lifts) l.update(dt, wind.strength);
    for (const w of this.windStreams) w.update(dt, wind.strength);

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

    // Sanctuary Beacon goal check
    if (
      !this.beacon.activated &&
      Aeolian.Math.distSq(player.centerX, player.y + 20, this.beacon.x, this.beacon.y) < 56 * 56
    ) {
      this.beacon.activated = true;
      audio.playVictory();
      return { won: true, orbs: collectedCount, totalOrbs: this.orbs.length };
    }

    return { won: false, orbs: collectedCount, totalOrbs: this.orbs.length };
  }

  draw(ctx, time) {
    // Power belts & wind streams behind main structures
    for (const b of this.belts) b.draw(ctx);
    for (const w of this.windStreams) w.draw(ctx, time);

    // Background non-solid gears first, then turbines
    for (const g of this.gears) {
      if (!g.solid) g.draw(ctx);
    }
    for (const t of this.turbines) t.draw(ctx);

    // Solid gears, shutters, lifts, conveyors, platforms
    for (const g of this.gears) {
      if (g.solid) g.draw(ctx);
    }
    for (const s of this.shutters) s.draw(ctx);
    for (const l of this.lifts) l.draw(ctx);
    for (const c of this.conveyors) c.draw(ctx);
    for (const p of this.platforms) p.draw(ctx);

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

    // Grand Sanctuary Beacon
    this._drawBeacon(ctx, time);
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

      ctx.fillStyle = "rgba(24, 34, 46, 0.88)";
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

  _drawBeacon(ctx, time) {
    const b = this.beacon;
    ctx.save();

    // Pedestal arch
    ctx.fillStyle = "#364556";
    ctx.strokeStyle = "#e2b254";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(b.x - 24, b.y + 34, 48, 53, 6);
    ctx.fill();
    ctx.stroke();

    // Rotating sanctuary wind-rose rings
    const glowR = b.activated ? 92 : 66;
    const glow = ctx.createRadialGradient(b.x, b.y, 8, b.x, b.y, glowR);
    glow.addColorStop(0, "rgba(94, 234, 212, 0.85)");
    glow.addColorStop(0.5, "rgba(242, 207, 126, 0.25)");
    glow.addColorStop(1, "rgba(94, 234, 212, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(b.x, b.y, glowR, 0, Aeolian.Math.TAU);
    ctx.fill();

    ctx.translate(b.x, b.y);
    ctx.rotate(time * (b.activated ? 2.4 : 0.9));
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
  }
};
