window.Aeolian = window.Aeolian || {};
window.gameState = "menu";

Aeolian.Game = class Game {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ui = ui;

    this.viewW = 1280;
    this.viewH = 720;

    this.input = new Aeolian.Input(window, canvas);
    this.audio = new Aeolian.Audio();
    this.background = new Aeolian.BackgroundRenderer();

    this._state = "menu"; // 'menu' | 'playing' | 'paused' | 'levelComplete' | 'gameOver'
    window.gameState = "menu";

    this.maxLives = 3;
    this.lives = this.maxLives;
    this.isDead = false;
    this.outCooldown = 0;

    this.lastTime = 0;
    this.rafId = null;

    this.camX = 0;
    this.camY = 0;
    this.respawnFlash = 0;
    this.damageFlash = 0;

    this.resetWorld({ resetLives: true });
  }

  get state() {
    return this._state;
  }

  set state(value) {
    this._state = value;
    window.gameState = value;
  }

  setState(value) {
    this.state = value;
  }

  resetWorld({ resetLives = true } = {}) {
    this.wind = new Aeolian.WindSystem();
    this.level = new Aeolian.Level();
    this.player = new Aeolian.Player(this.level.spawn.x, this.level.spawn.y);
    this.camX = 0;
    this.camY = 120;
    this.respawnFlash = 0;
    this.damageFlash = 0;
    this.isDead = false;
    this.outCooldown = 0;

    if (resetLives) {
      this.lives = this.maxLives;
      if (window.scoring && typeof window.scoring.reset === "function") {
        window.scoring.reset();
      }
      if (window.boarding && typeof window.boarding.reset === "function") {
        window.boarding.reset();
      }
      if (window.activationCounter && typeof window.activationCounter.reset === "function") {
        window.activationCounter.reset();
      }
      if (window.gustLull && typeof window.gustLull.reset === "function") {
        window.gustLull.reset();
      }
    }

    this._syncHud(0, this.level.orbs.length);
  }

  startPlay() {
    this.audio.unlock();
    if (this.state === "levelComplete" || this.state === "gameOver") {
      this.resetWorld({ resetLives: true });
    }
    this.state = "playing";
    this.ui.playBtn.textContent = "Resume";
    this.ui.startOverlay.classList.remove("visible");
    this.ui.winOverlay.classList.remove("visible");
    if (this.ui.gameOverOverlay) {
      this.ui.gameOverOverlay.classList.remove("visible");
    }
    this.canvas.focus();
  }

  openMenu() {
    if (this.state === "playing") {
      this.state = "paused";
      this.ui.playBtn.textContent = "Resume";
    } else {
      if (this.state === "levelComplete" || this.state === "gameOver") {
        this.resetWorld({ resetLives: true });
      }
      this.state = "menu";
      this.ui.playBtn.textContent = "Start Game";
    }
    this.ui.winOverlay.classList.remove("visible");
    if (this.ui.gameOverOverlay) {
      this.ui.gameOverOverlay.classList.remove("visible");
    }
    this.ui.startOverlay.classList.add("visible");
  }

  goToMainMenu() {
    this.resetWorld({ resetLives: true });
    this.state = "menu";
    this.ui.playBtn.textContent = "Start Game";
    this.ui.winOverlay.classList.remove("visible");
    if (this.ui.gameOverOverlay) {
      this.ui.gameOverOverlay.classList.remove("visible");
    }
    this.ui.startOverlay.classList.add("visible");
  }

  restartAll() {
    this.audio.unlock();
    this.resetWorld({ resetLives: true });
    this.state = "playing";
    this.ui.playBtn.textContent = "Resume";
    this.ui.startOverlay.classList.remove("visible");
    this.ui.winOverlay.classList.remove("visible");
    if (this.ui.gameOverOverlay) {
      this.ui.gameOverOverlay.classList.remove("visible");
    }
    this.canvas.focus();
  }

  respawnAtCheckpoint() {
    const cp = this.level.activeCheckpoint;
    this.player.respawn(cp.x, cp.y);
    this.respawnFlash = 0.55;
  }

  handlePlayerOut(reason = "fall") {
    if (this.state !== "playing" || this.isDead || this.outCooldown > 0) return;

    this.isDead = true;
    this.outCooldown = 0.65;
    this.lives = Math.max(0, this.lives - 1);

    if (window.scoring && typeof window.scoring.onPlayerOut === "function") {
      window.scoring.onPlayerOut(this.lives);
    }

    this.audio.playHeartBreak();
    this.damageFlash = 0.85;
    window.dispatchEvent(
      new CustomEvent("playerout", { detail: { lives: this.lives, reason } })
    );

    if (this.lives <= 0) {
      this.triggerGameOver();
    } else {
      this.respawnAtCheckpoint();
      this.player.invulnTimer = 1.5;
      this.isDead = false;
    }
  }

  triggerGameOver() {
    this.state = "gameOver";
    this.isDead = true;

    const score = window.scoring ? window.scoring.score : 0;
    if (window.highScore && typeof window.highScore.check === "function") {
      window.highScore.check();
    }
    const best = window.highScore ? window.highScore.best : score;

    if (this.ui.gameOverScore) {
      this.ui.gameOverScore.textContent = String(score);
    }
    if (this.ui.gameOverBest) {
      this.ui.gameOverBest.textContent = String(best);
    }
    if (this.ui.gameOverOverlay) {
      this.ui.gameOverOverlay.classList.add("visible");
    }

    window.dispatchEvent(new CustomEvent("gameover", { detail: { score, best } }));
  }

  startLoop() {
    this.lastTime = performance.now();
    const tick = (now) => {
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const dt = Math.min(rawDt, 0.05);

      this.update(dt);
      this.render();
      this.input.endFrame();

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  update(dt) {
    if (this.input.wasPressed("Escape")) {
      if (this.state === "playing") {
        this.openMenu();
        return;
      } else if (this.state === "paused") {
        this.startPlay();
        return;
      }
    }

    if (this.input.wasPressed("KeyM")) {
      const muted = this.audio.toggleMute();
      this.ui.muteBtn.textContent = muted ? "Sound: Off" : "Sound: On";
      if (window.sfx && typeof window.sfx.setMuted === "function") {
        window.sfx.setMuted(muted);
      }
    }

    if (this.damageFlash > 0) {
      this.damageFlash = Math.max(0, this.damageFlash - dt * 2.1);
    }
    if (this.outCooldown > 0) {
      this.outCooldown = Math.max(0, this.outCooldown - dt);
    }

    if (this.state !== "playing") {
      // Keep background wind & kinetic sculptures gently animated on the title menu
      if (this.state === "menu") {
        this.wind.update(dt, this.viewW, this.viewH);
        for (const t of this.level.turbines) t.update(dt, this.wind.strength);
        for (const b of this.level.belts) b.update(dt);
        for (const g of this.level.gears) g.update(dt, this.wind.strength);
        for (const c of this.level.conveyors) c.update(dt, this.wind.strength);
        for (const s of this.level.shutters) s.update(dt, this.wind.strength);
        for (const l of this.level.lifts) l.update(dt, this.wind.strength);
        for (const w of this.level.windStreams) w.update(dt, this.wind.strength);
      }
      return;
    }

    this.wind.update(dt, this.viewW, this.viewH);

    if (this.input.wasPressed("KeyR")) {
      this.respawnAtCheckpoint();
    }

    if (this.respawnFlash > 0) {
      this.respawnFlash = Math.max(0, this.respawnFlash - dt * 1.8);
    }

    // Fixed sub-steps for crisp collision stability
    const subSteps = 2;
    const subDt = dt / subSteps;
    let levelResult = { won: false, orbs: 0, totalOrbs: this.level.orbs.length };
    for (let i = 0; i < subSteps; i++) {
      this.player.update(subDt, this.input, this.level, this.wind, this.audio);
      levelResult = this.level.update(subDt, this.wind, this.player, this.audio);
    }

    // Check "out" conditions: pit fall, crushed, hazard, or carried off-screen
    if (this.player.y > 880 || this.player.y > this.level.height - 30) {
      this.handlePlayerOut("fall");
    } else if (this.player.crushed && this.player.invulnTimer <= 0) {
      this.handlePlayerOut("crushed");
    } else if (
      this.player.invulnTimer <= 0 &&
      (this.player.x + this.player.width < this.camX - 40 ||
        this.player.x > this.camX + this.viewW + 40)
    ) {
      this.handlePlayerOut("offscreen");
    } else if (this.level.hazards && this.player.invulnTimer <= 0) {
      for (const h of this.level.hazards) {
        if (
          Aeolian.Math.aabbOverlap(
            this.player.x,
            this.player.y,
            this.player.width,
            this.player.height,
            h.x,
            h.y,
            h.width,
            h.height
          )
        ) {
          this.handlePlayerOut("hazard");
          break;
        }
      }
    }

    // Smooth camera follow with subtle look-ahead
    const targetCamX = Aeolian.Math.clamp(
      this.player.centerX - this.viewW * 0.36 + this.player.facing * 55,
      0,
      this.level.width - this.viewW
    );
    const targetCamY = Aeolian.Math.clamp(
      this.player.y - this.viewH * 0.56,
      0,
      this.level.height - this.viewH
    );

    const camLerp = Math.min(1, dt * 6.5);
    this.camX = Aeolian.Math.lerp(this.camX, targetCamX, camLerp);
    this.camY = Aeolian.Math.lerp(this.camY, targetCamY, camLerp);

    this._syncHud(levelResult.orbs, levelResult.totalOrbs);

    if (levelResult.won) {
      this.state = "levelComplete";
      this.ui.winSummary.textContent = `You harmonized the Grand Sanctuary Beacon with ${levelResult.orbs} of ${levelResult.totalOrbs} Resonance Orbs collected.`;
      this.ui.winOverlay.classList.add("visible");
    }
  }

  _syncHud(orbs, totalOrbs) {
    this.ui.windText.textContent = `${this.wind.knots} kt`;
    const pct = Aeolian.Math.clamp((this.wind.strength / 1.5) * 100, 12, 100);
    this.ui.windBar.style.width = `${pct.toFixed(0)}%`;
    this.ui.orbsText.textContent = `${orbs} / ${totalOrbs}`;
    this.ui.sectorText.textContent = this.level.getSectorName(this.player.centerX);
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.viewW, this.viewH);

    // 1. Parallax Sky & Distant Kinetic Towers
    this.background.draw(ctx, this.camX, this.camY, this.viewW, this.viewH, this.wind);

    // 2. Ambient Sky Wind Ribbons & Motes
    this.wind.drawAmbientParticles(ctx, this.camX, this.camY, this.viewW, this.viewH);

    // 3. World-space Scene & Player
    ctx.save();
    ctx.translate(-Math.round(this.camX), -Math.round(this.camY));
    this.level.draw(ctx, this.wind.time);
    this.player.draw(ctx);
    ctx.restore();

    // 4. Diegetic Canvas Wind-Vane Compass (only while playing)
    if (this.state === "playing") {
      this._drawWindVane(ctx);
    }

    // 5. Soft cyan respawn flash
    if (this.respawnFlash > 0) {
      ctx.fillStyle = `rgba(94, 234, 212, ${(this.respawnFlash * 0.35).toFixed(3)})`;
      ctx.fillRect(0, 0, this.viewW, this.viewH);
    }

    // 6. Brief red damage flash on "out"
    if (this.damageFlash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${(this.damageFlash * 0.45).toFixed(3)})`;
      ctx.fillRect(0, 0, this.viewW, this.viewH);
    }
  }

  _drawWindVane(ctx) {
    const vx = 48;
    const vy = 48;
    ctx.save();
    ctx.translate(vx, vy);

    ctx.fillStyle = "rgba(18, 27, 37, 0.72)";
    ctx.strokeStyle = "rgba(217, 164, 65, 0.65)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Aeolian.Math.TAU);
    ctx.fill();
    ctx.stroke();

    // Pulsing cyan arc proportional to wind strength
    const sweep = Aeolian.Math.clamp(this.wind.strength / 1.45, 0.2, 1) * Aeolian.Math.TAU;
    ctx.strokeStyle = "#5eead4";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 20, -Math.PI * 0.5, -Math.PI * 0.5 + sweep);
    ctx.stroke();

    // Spinning wind-vane needle
    const flutter = Math.sin(this.wind.time * 5.2) * 0.14;
    ctx.rotate(flutter);
    ctx.fillStyle = "#f2cf7e";
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(-10, -5);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-10, 5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
};
