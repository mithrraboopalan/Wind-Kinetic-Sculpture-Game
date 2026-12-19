// Shutter disc flash: Space / tap flashes toward nearest stroboscope mechanism
(function () {
  const gameCanvas = document.querySelector('canvas');
  if (!gameCanvas) { console.warn('flash.js: no canvas found'); return; }

  // transparent overlay canvas drawn above the game
  const fx = document.createElement('canvas');
  const ctx = fx.getContext('2d');
  fx.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:10;display:none;';
  gameCanvas.parentNode.appendChild(fx);
  function sync() {
    fx.width = gameCanvas.width; fx.height = gameCanvas.height;
  }
  sync(); window.addEventListener('resize', sync);

  const flash = { active: false, t: 0, duration: 0.25, cooldown: 0.8, cooldownLeft: 0, target: null, ox: 0, oy: 0 };

  function getPlayer() {
    const g = window.__aeolianGame;
    if (g && g.player) {
      return { x: g.player.centerX - g.camX, y: g.player.y + g.player.height * 0.5 - g.camY };
    }
    return window.player || { x: gameCanvas.width / 2, y: gameCanvas.height - 40 };
  }
  function getMechanisms() {
    return window.mechanisms || (window.game && window.game.mechanisms) || [];
  }
  function nearest(px, py) {
    let best = null, bd = Infinity;
    for (const m of getMechanisms()) {
      const d = Math.hypot(m.x - px, m.y - py);
      if (d < bd) { bd = d; best = m; }
    }
    return best || { x: gameCanvas.width / 2, y: gameCanvas.height / 2 };
  }

  function trigger() {
    if (window.gameState !== 'playing') return;
    if (flash.active || flash.cooldownLeft > 0) return;
    const p = getPlayer();
    flash.target = nearest(p.x, p.y);
    flash.ox = p.x; flash.oy = p.y;
    flash.active = true; flash.t = 0; flash.cooldownLeft = flash.cooldown;
    window.dispatchEvent(new CustomEvent('shutterflash', { detail: { target: flash.target } }));
  }

  window.addEventListener('keydown', (e) => {
    if (window.gameState === 'playing' && e.code === 'Space' && !e.repeat) {
      e.preventDefault();
      trigger();
    }
  });
  gameCanvas.addEventListener('pointerdown', trigger);

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;

    if (window.gameState !== 'playing') {
      if (fx.style.display !== 'none') {
        ctx.clearRect(0, 0, fx.width, fx.height);
        fx.style.display = 'none';
      }
      requestAnimationFrame(loop);
      return;
    }
    if (fx.style.display !== 'block') fx.style.display = 'block';

    if (flash.cooldownLeft > 0) flash.cooldownLeft = Math.max(0, flash.cooldownLeft - dt);
    if (flash.active) { flash.t += dt / flash.duration; if (flash.t >= 1) flash.active = false; }

    ctx.clearRect(0, 0, fx.width, fx.height);
    if (flash.active) {
      const k = flash.t, tx = flash.target.x, ty = flash.target.y;
      ctx.save();
      ctx.globalAlpha = 1 - k * 0.6;
      ctx.strokeStyle = '#fff6b0';
      ctx.lineWidth = 6 * (1 - k) + 2;
      ctx.beginPath(); ctx.moveTo(flash.ox, flash.oy);
      ctx.lineTo(flash.ox + (tx - flash.ox) * k, flash.oy + (ty - flash.oy) * k); ctx.stroke();
      ctx.beginPath(); ctx.arc(tx, ty, 10 + 40 * k, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,200,' + (0.5 * (1 - k)) + ')'; ctx.fill();
      ctx.restore();
    }
    // cooldown bar
    const ratio = 1 - flash.cooldownLeft / flash.cooldown;
    ctx.fillStyle = '#333'; ctx.fillRect(20, 20, 120, 8);
    ctx.fillStyle = ratio >= 1 ? '#7CFC9A' : '#f0b429'; ctx.fillRect(20, 20, 120 * ratio, 8);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
