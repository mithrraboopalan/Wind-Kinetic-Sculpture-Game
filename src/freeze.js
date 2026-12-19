// Gear freeze logic: a flash freezes a gear if its safe gap is aligned at the top
(function () {
  const BOARD_ANGLE = -Math.PI / 2;  // boarding spot (top of the gear)

  const frozen = new Set();
  const popups = [];
  const freezeList = [];

  const gameCanvas = document.querySelector('canvas');
  if (!gameCanvas) return;
  const fx = document.createElement('canvas');
  const ctx = fx.getContext('2d');
  fx.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:11;display:none;';
  gameCanvas.parentNode.appendChild(fx);
  function sync() {
    fx.width = gameCanvas.width; fx.height = gameCanvas.height;
  }
  sync(); window.addEventListener('resize', sync);

  function getGame() { return window.__aeolianGame || null; }

  function getLevelTuning() {
    const g = getGame();
    if (g && g.level && g.level.tuning) return g.level.tuning;
    return { freezeDuration: 1.5, freezeTolerance: 0.45 };
  }

  function popup(x, y, text, color) { popups.push({ x, y, text, color, life: 1 }); }

  function isAligned(m, stroboscopeBonus) {
    const tuning = getLevelTuning();
    const tol = (tuning.freezeTolerance || 0.45) + (stroboscopeBonus ? 0.22 : 0);

    if (window.Aeolian && Aeolian.Gear && m instanceof Aeolian.Gear) {
      if (m.gapCount <= 0) return true;
      const local = Aeolian.Math.wrapAngle(BOARD_ANGLE - m.angle);
      const step = Aeolian.Math.TAU / m.gapCount;
      for (let i = 0; i < m.gapCount; i++) {
        const center = i * step;
        if (Math.abs(Aeolian.Math.angleDiff(local, center)) <= m.gapHalfAngle + tol * 0.35) {
          return true;
        }
      }
      return false;
    }

    if (window.Aeolian && Aeolian.ShutterDisc && m instanceof Aeolian.ShutterDisc) {
      return m.isSolidAtAngle(BOARD_ANGLE);
    }

    return true;
  }

  function resetAll() {
    for (const r of freezeList) {
      if (r.m) {
        r.m.frozen = false;
      }
    }
    freezeList.length = 0;
    frozen.clear();
    popups.length = 0;
  }

  window.freezeSystem = {
    reset: resetAll
  };

  window.addEventListener('shutterflash', (e) => {
    if (window.gameState !== 'playing') return;
    const detail = e.detail || {};
    const m = detail.target;
    if (!m) return;

    // Flashing directly near a conveyor belt only advances the 1-2-3 reversal counter
    if (detail.kind === 'conveyor') return;
    if (frozen.has(m)) return;

    if (!isAligned(m, detail.stroboscopeBonus)) {
      popup(m.x, m.y - (m.radius || 40) - 18, 'MISS', '#ff6b6b');
      window.dispatchEvent(new CustomEvent('gearmiss', { detail: { mechanism: m } }));
      return;
    }

    const freezeDuration = getLevelTuning().freezeDuration || 1.5;
    frozen.add(m);
    m.frozen = true;
    m.angularVel = 0;
    freezeList.push({ m, left: freezeDuration });
    popup(m.x, m.y - (m.radius || 40) - 18, 'FROZEN!', '#7CFC9A');
    window.dispatchEvent(new CustomEvent('gearfrozen', { detail: { mechanism: m } }));
  });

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

    for (let i = freezeList.length - 1; i >= 0; i--) {
      const r = freezeList[i];
      r.left -= dt;
      if (r.left > 0) {
        r.m.frozen = true;
        r.m.angularVel = 0;
      } else {
        r.m.frozen = false;
        frozen.delete(r.m);
        freezeList.splice(i, 1);
      }
    }

    const g = getGame();
    const camX = g ? g.camX : 0;
    const camY = g ? g.camY : 0;

    ctx.clearRect(0, 0, fx.width, fx.height);
    ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i]; p.life -= dt;
      if (p.life <= 0) { popups.splice(i, 1); continue; }
      ctx.globalAlpha = p.life; ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x - camX, p.y - camY - (1 - p.life) * 30);
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
