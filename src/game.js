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

    this.currentLevel = 1;
    this.levelStartScore = 0;

    this.lastTime = 0;
    this.rafId = null;

    this.camX = 0;
    this.camY = 0;
    this.respawnFlash = 0;
    this.damageFlash = 0;

    this.loadLevel(1, { resetScore: true, resetLives: true, emitStart: false });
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

  get totalLevels() {
    return Aeolian.LEVELS ? Aeolian.LEVELS.length : 5;
  }

  loadLevel(levelNum, { resetScore = false, restoreStartScore = false, resetLives = true, emitStart = true } = {}) {
    const levels = Aeolian.LEVELS || [];
    const idx = Aeolian.Math.clamp((levelNum || 1) - 1, 0, Math.max(0, levels.length - 1));
    const cfg = levels[idx];
    this.currentLevel = cfg ? cfg.id : 1;

    if (resetScore) {
      this.levelStartScore = 0;
      if (window.scoring && typeof window.scoring.reset === "function") {
        window.scoring.reset();
      }
    } else if (restoreStartScore) {
      if (window.scoring && typeof window.scoring.setScore === "function") {
        window.scoring.setScore(this.levelStartScore);
      }
    } else {
      this.levelStartScore = window.scoring ? window.scoring.score : 0;
    }

    this.wind = new Aeolian.WindSystem(cfg ? cfg.windConfig : {});
    this.level = new Aeolian.Level(cfg);
    this.player = new Aeolian.Player(this.level.spawn.x, this.level.spawn.y);

    this.camX = Aeolian.Math.clamp(
      this.player.centerX - this.viewW * 0.36,
      0,
      Math.max(0, this.level.width - this.viewW)
    );
    this.camY = Aeolian.Math.clamp(
      this.player.y - this.viewH * 0.56,
      0,
      Math.max(0, this.level.height - this.viewH)
    );

    this.respawnFlash = 0;
    this.damageFlash = 0;
    this.isDead = false;
    this.outCooldown = 0;

    if (resetLives) {
      this.lives = this.maxLives;
      if (window.scoring && typeof window.scoring.setLives === "function") {
        window.scoring.setLives(this.maxLives);
      }
    }

    if (window.boarding && typeof window.boarding.reset === "function") {
      window.boarding.reset();
    }
    if (window.flashSystem && typeof window.flashSystem.reset === "function") {
      window.flashSystem.reset();
    }
    if (window.freezeSystem && typeof window.freezeSystem.reset === "function") {
      window.freezeSystem.reset();
    }
    if (window.activationCounter && typeof window.activationCounter.reset === "function") {
      window.activationCounter.reset();
    }
    if (window.gustLull && typeof window.gustLull.reset === "function") {
      window.gustLull.reset();
    }

    this._syncHud(0, this.level.requiredOrbs);

    if (emitStart) {
      window.dispatchEvent(
        new CustomEvent("levelstart", {
          detail: {
            level: this.currentLevel,
            name: this.level.name,
            difficulty: this.level.difficulty,
            requiredOrbs: this.level.requiredOrbs,
            requiredBoarded: this.level.requiredBoarded
          }
        })
      );
    }
  }

  startPlay() {
    this.audio.unlock();
    const wasMenu = this.state === "menu";
    if (this.state === "levelComplete" || this.state === "gameOver") {
      this.loadLevel(1, { resetScore: true, resetLives: true, emitStart: true });
    }
    this.state = "playing";
    this.ui.playBtn.textContent = "Resume";
    this.ui.startOverlay.classList.remove("visible");
    this.ui.winOverlay.classList.remove("visible");
    if (this.ui.gameOverOverlay) {
      this.ui.gameOverOverlay.classList.remove("visible");
    }
    if (wasMenu) {
      window.dispatchEvent(
        new CustomEvent("levelstart", {
          detail: {
            level: this.currentLevel,
            name: this.level.name,
            difficulty: this.level.difficulty,
            requiredOrbs: this.level.requiredOrbs,
            requiredBoarded: this.level.requiredBoarded
          }
        })
      );
    }
    this.canvas.focus();
  }

  openMenu() {
    if (this.state === "playing") {
      this.state = "paused";
      this.ui.playBtn.textContent = "Resume";
    } else {
      if (this.state === "levelComplete" || this.state === "gameOver") {
        this.loadLevel(1, { resetScore: true, resetLives: true, emitStart: false });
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
    this.loadLevel(1, { resetScore: true, resetLives: true, emitStart: false });
    this.state = "menu";
    this.ui.playBtn.textContent = "Start Game";
    this.ui.winOverlay.classList.remove("visible");
    if (this.ui.gameOverOverlay) {
      this.ui.gameOverOverlay.classList.remove("visible");
    }
    this.ui.startOverlay.classList.add("visible");
  }

  restartCurrentLevel() {
    this.audio.unlock();
    this.loadLevel(this.currentLevel, {
      resetScore: false,
      restoreStartScore: true,
      resetLives: true,
      emitStart: true
    });
    this.state = "playing";
    this.ui.playBtn.textContent = "Resume";
    this.ui.startOverlay.classList.remove("visible");
    this.ui.winOverlay.classList.remove("visible");
    if (this.ui.gameOverOverlay) {
      this.ui.gameOverOverlay.classList.remove("visible");
    }
    this.canvas.focus();
  }

  restartAll() {
    this.audio.unlock();
    this.loadLevel(1, { resetScore: true, resetLives: true, emitStart: true });
    this.state = "playing";
    this.ui.playBtn.textContent = "Resume";
    this.ui.startOverlay.classList.remove("visible");
    this.ui.winOverlay.classList.remove("visible");
    if (this.ui.gameOverOverlay) {
      this.ui.gameOverOverlay.classList.remove("visible");
    }
    this.canvas.focus();
  }

  nextLevel() {
    this.audio.unlock();
    if (this.currentLevel >= this.totalLevels) {
      this.restartAll();
      return;
    }
    this.loadLevel(this.currentLevel + 1, {
      resetScore: false,
      restoreStartScore: false,
      resetLives: true,
      emitStart: true
    });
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
      if (this.state === "menu") {
        this.wind.update(dt, this.viewW, this.viewH);
        this.level.updateAmbient(dt, this.wind.strength);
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
    let levelResult = {
      won: false,
      orbs: 0,
      totalOrbs: this.level.requiredOrbs,
      boarded: 0,
      requiredBoarded: this.level.requiredBoarded
    };
    let won = false;
    for (let i = 0; i < subSteps; i++) {
      this.player.update(subDt, this.input, this.level, this.wind, this.audio);
      levelResult = this.level.update(subDt, this.wind, this.player, this.audio);
      if (levelResult.won) {
        won = true;
        break;
      }
    }
    levelResult.won = won;

    // Check "out" conditions: pit fall, crushed, hazard, or carried off-screen
    if (
      this.player.y > 880 ||
      this.player.y > this.level.height - 30 ||
      this.player.y > this.camY + this.viewH + 140
    ) {
      this.handlePlayerOut("fall");
    } else if (this.player.crushed && this.player.invulnTimer <= 0) {
      this.handlePlayerOut("crushed");
    } else if (
      this.player.invulnTimer <= 0 &&
      (this.player.x < -20 || this.player.x + this.player.width > this.level.width + 20)
    ) {
      this.handlePlayerOut("offscreen");
    } else if (this.level.hazards && this.player.invulnTimer <= 0) {
      for (const h of this.level.hazards) {
        if (
          Aeolian.Math.aabbOverlap(
            this.player.x + 4,
            this.player.y + 4,
            this.player.width - 8,
            this.player.height - 6,
            h.x + 4,
            h.y + 4,
            h.width - 8,
            h.height - 4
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
      Math.max(0, this.level.width - this.viewW)
    );
    const targetCamY = Aeolian.Math.clamp(
      this.player.y - this.viewH * 0.56,
      0,
      Math.max(0, this.level.height - this.viewH)
    );

    const camLerp = Math.min(1, dt * 6.5);
    this.camX = Aeolian.Math.lerp(this.camX, targetCamX, camLerp);
    this.camY = Aeolian.Math.lerp(this.camY, targetCamY, camLerp);

    this._syncHud(levelResult.orbs, levelResult.totalOrbs);

    if (levelResult.won) {
      this.state = "levelComplete";
      const score = window.scoring ? window.scoring.score : 0;
      if (window.highScore && typeof window.highScore.check === "function") {
        window.highScore.check();
      }
      window.dispatchEvent(
        new CustomEvent("levelcomplete", {
          detail: {
            level: this.currentLevel,
            totalLevels: this.totalLevels,
            name: this.level.name,
            difficulty: this.level.difficulty,
            score,
            orbs: levelResult.orbs,
            totalOrbs: levelResult.totalOrbs,
            boarded: levelResult.boarded,
            requiredBoarded: levelResult.requiredBoarded
          }
        })
      );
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
    const boardedCount = window.boarding ? window.boarding.count : 0;
    ctx.save();
    ctx.translate(-Math.round(this.camX), -Math.round(this.camY));
    this.level.draw(ctx, this.wind.time, boardedCount);
    this.player.draw(ctx);
    ctx.restore();

    // 4. Diegetic Canvas Wind-Vane Compass & Lock Notice (only while playing)
    if (this.state === "playing") {
      this._drawWindVane(ctx);
      if (this.level.lockNoticeTimer > 0) {
        this._drawLockNotice(ctx, boardedCount);
      }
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

  _drawLockNotice(ctx, boardedCount) {
    const orbs = this.level.orbs.reduce((acc, o) => acc + (o.collected ? 1 : 0), 0);
    const msg = `Collect ${this.level.requiredOrbs} orbs and board ${this.level.requiredBoarded} passengers to unlock the summit`;
    const sub = `Progress: Orbs ${orbs}/${this.level.requiredOrbs}  •  Boarded ${boardedCount}/${this.level.requiredBoarded}`;

    ctx.save();
    const alpha = Math.min(1, this.level.lockNoticeTimer);
    ctx.globalAlpha = alpha;
    const boxW = 660;
    const boxH = 56;
    const bx = (this.viewW - boxW) * 0.5;
    const by = 112;

    ctx.fillStyle = "rgba(12, 19, 30, 0.9)";
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 10);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.font = '700 15px "Segoe UI", sans-serif';
    ctx.fillStyle = "#ffd166";
    ctx.fillText(msg, this.viewW * 0.5, by + 24);

    ctx.font = '600 13px "Segoe UI", sans-serif';
    ctx.fillStyle = "#d6dfea";
    ctx.fillText(sub, this.viewW * 0.5, by + 44);
    ctx.restore();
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
