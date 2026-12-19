// Gear freeze logic: a flash freezes a gear if its safe gap is aligned
(function () {
  const FREEZE_TIME = 1.5;           // seconds a gear stays frozen
  const TOLERANCE = 0.45;            // radians; how close the gap must be to the boarding spot
  const BOARD_ANGLE = -Math.PI / 2;  // boarding spot (top of the gear)

  const ANGLE_KEYS = ['angle', 'rotation', 'rot', 'theta'];
  const SPEED_KEYS = ['speed', 'omega', 'spin', 'angularSpeed', 'rotSpeed'];
  const GAP_KEYS = ['gapAngle', 'gapOffset', 'gap', 'safeGap', 'gapPos'];

  function pick(o, keys) { for (const k of keys) if (typeof o[k] === 'number') return k; return null; }
  function wrap(a) { a = (a + Math.PI) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return a - Math.PI; }

  const frozen = new Set();
  const popups = [];

  // text popups drawn on their own overlay canvas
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

  function popup(x, y, text, color) { popups.push({ x, y, text, color, life: 1 }); }

  function isAligned(m, aKey, gKey) {
    if (!aKey || !gKey) return true;                 // unknown fields: always freeze (test mode)
    const gapWorld = m[aKey] + m[gKey];              // gap position after the gear has rotated
    return Math.abs(wrap(gapWorld - BOARD_ANGLE)) <= TOLERANCE;
  }

  window.addEventListener('shutterflash', (e) => {
    if (window.gameState !== 'playing') return;
    const m = e.detail && e.detail.target;
    if (!m || frozen.has(m)) return;
    const aKey = pick(m, ANGLE_KEYS), sKey = pick(m, SPEED_KEYS), gKey = pick(m, GAP_KEYS);

    if (!isAligned(m, aKey, gKey)) { popup(m.x, m.y - 50, 'MISS', '#ff6b6b'); window.dispatchEvent(new CustomEvent('gearmiss', { detail: { mechanism: m } })); return; }

    frozen.add(m);
    m.frozen = true;
    const savedSpeed = sKey ? m[sKey] : null;
    const holdAngle = aKey ? m[aKey] : null;
    const rec = { m, aKey, sKey, savedSpeed, holdAngle, left: FREEZE_TIME };
    freezeList.push(rec);
    popup(m.x, m.y - 50, 'FROZEN!', '#7CFC9A');
    window.dispatchEvent(new CustomEvent('gearfrozen', { detail: { mechanism: m } }));
  });

  const freezeList = [];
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
      if (r.left > 0) {                              // hold the gear still
        if (r.sKey) r.m[r.sKey] = 0;
        if (r.aKey) r.m[r.aKey] = r.holdAngle;
      } else {                                       // release
        if (r.sKey) r.m[r.sKey] = r.savedSpeed;
        r.m.frozen = false; frozen.delete(r.m);
        freezeList.splice(i, 1);
      }
    }

    ctx.clearRect(0, 0, fx.width, fx.height);
    ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i]; p.life -= dt;
      if (p.life <= 0) { popups.splice(i, 1); continue; }
      ctx.globalAlpha = p.life; ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y - (1 - p.life) * 30);
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
