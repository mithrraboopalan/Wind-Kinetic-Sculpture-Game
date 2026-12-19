window.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");

  const ui = {
    startOverlay: document.getElementById("overlay-start"),
    winOverlay: document.getElementById("overlay-win"),
    winSummary: document.getElementById("win-summary"),
    gameOverOverlay: document.getElementById("overlay-gameover"),
    gameOverScore: document.getElementById("gameover-score"),
    gameOverBest: document.getElementById("gameover-best"),
    playBtn: document.getElementById("btn-play"),
    menuRestartBtn: document.getElementById("btn-menu-restart"),
    playAgainBtn: document.getElementById("btn-play-again"),
    retryLevelBtn: document.getElementById("btn-retry-level"),
    gameOverMenuBtn: document.getElementById("btn-gameover-menu"),
    menuBtn: document.getElementById("btn-menu"),
    restartBtn: document.getElementById("btn-restart"),
    muteBtn: document.getElementById("btn-mute"),
    windText: document.getElementById("hud-wind"),
    windBar: document.querySelector("#hud-wind-bar i"),
    orbsText: document.getElementById("hud-orbs"),
    sectorText: document.getElementById("hud-sector")
  };

  const game = new Aeolian.Game(canvas, ui);
  window.__aeolianGame = game;

  ui.playBtn.addEventListener("click", (e) => {
    e.currentTarget.blur();
    game.startPlay();
  });

  if (ui.menuRestartBtn) {
    ui.menuRestartBtn.addEventListener("click", (e) => {
      e.currentTarget.blur();
      if (window.levelFlow && typeof window.levelFlow.retryLevel === "function") {
        window.levelFlow.retryLevel();
      }
      game.restartCurrentLevel();
    });
  }

  ui.playAgainBtn.addEventListener("click", (e) => {
    e.currentTarget.blur();
    if (window.levelFlow && typeof window.levelFlow.resetAll === "function") {
      window.levelFlow.resetAll();
    }
    game.restartAll();
  });

  if (ui.retryLevelBtn) {
    ui.retryLevelBtn.addEventListener("click", (e) => {
      e.currentTarget.blur();
      if (window.levelFlow && typeof window.levelFlow.retryLevel === "function") {
        window.levelFlow.retryLevel();
      }
      game.restartCurrentLevel();
    });
  }

  if (ui.gameOverMenuBtn) {
    ui.gameOverMenuBtn.addEventListener("click", (e) => {
      e.currentTarget.blur();
      if (window.levelFlow && typeof window.levelFlow.resetAll === "function") {
        window.levelFlow.resetAll();
      }
      game.goToMainMenu();
    });
  }

  ui.menuBtn.addEventListener("click", (e) => {
    e.currentTarget.blur();
    if (game.state === "paused") {
      game.startPlay();
    } else if (game.state === "playing") {
      game.openMenu();
    } else if (game.state === "gameOver" || game.state === "levelComplete") {
      if (window.levelFlow && typeof window.levelFlow.resetAll === "function") {
        window.levelFlow.resetAll();
      }
      game.goToMainMenu();
    }
  });

  ui.restartBtn.addEventListener("click", (e) => {
    e.currentTarget.blur();
    if (window.levelFlow && typeof window.levelFlow.retryLevel === "function") {
      window.levelFlow.retryLevel();
    }
    game.restartCurrentLevel();
  });

  ui.muteBtn.addEventListener("click", (e) => {
    e.currentTarget.blur();
    game.audio.unlock();
    const muted = game.audio.toggleMute();
    ui.muteBtn.textContent = muted ? "Sound: Off" : "Sound: On";
    if (window.sfx && typeof window.sfx.setMuted === "function") {
      window.sfx.setMuted(muted);
    }
    canvas.focus();
  });

  window.addEventListener("keydown", (e) => {
    if (
      e.code === "Enter" &&
      (game.state === "menu" || game.state === "paused") &&
      !(document.activeElement && document.activeElement.tagName === "BUTTON")
    ) {
      game.startPlay();
    }
  });

  game.startLoop();
});
