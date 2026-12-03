window.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");

  const ui = {
    startOverlay: document.getElementById("overlay-start"),
    winOverlay: document.getElementById("overlay-win"),
    winSummary: document.getElementById("win-summary"),
    playBtn: document.getElementById("btn-play"),
    playAgainBtn: document.getElementById("btn-play-again"),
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
  ui.playAgainBtn.addEventListener("click", (e) => {
    e.currentTarget.blur();
    game.restartAll();
  });
  ui.menuBtn.addEventListener("click", (e) => {
    e.currentTarget.blur();
    if (game.state === "title") {
      game.startPlay();
    } else {
      game.openMenu();
    }
  });
  ui.restartBtn.addEventListener("click", (e) => {
    e.currentTarget.blur();
    game.restartAll();
  });
  ui.muteBtn.addEventListener("click", (e) => {
    e.currentTarget.blur();
    game.audio.unlock();
    const muted = game.audio.toggleMute();
    ui.muteBtn.textContent = muted ? "Sound: Off" : "Sound: On";
    canvas.focus();
  });

  window.addEventListener("keydown", (e) => {
    if (e.code === "Enter" && game.state !== "playing") {
      game.startPlay();
    }
  });

  game.startLoop();
});
