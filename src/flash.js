// Shutter disc flash: Space / F / tap near a mechanism flashes toward nearest gear or stroboscope
(function () {
  const gameCanvas = document.querySelector('canvas');
  if (!gameCanvas) { console.warn('flash.js: no canvas found'); return; }

  const fx = document.createElement('canvas');
  const ctx = fx.getContext('2d');
  fx.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:10;display:none;';
  gameCanvas.parentNode.appendChild(fx);
  function sync() {
    fx.width = gameCanvas.width; fx.height = gameCanvas.height;
  }
  sync(); window.addEventListener('resize', sync);

  const MAX_RANGE = 340;
  const flash = { active: false, t: 0, duration: 0.25, cooldown: 0.72, cooldownLeft: 0, target: null, ox: 0, oy: 0 };

  function getGame() { return window.__aeolianGame || null; }

  function getCooldown() {
    const g = getGame();
    if (g && g.level && g.level.tuning && typeof g.level.tuning.flashCooldown === 'number') {
      return g.level.tuning.flashCooldown;
    }
    return 0.72;
  }

  function getPlayerWorld() {
    const g = getGame();
    if (g && g.player) {
      return { x: g.player.centerX, y: g.player.y + g.player.height * 0.5 };
    }
    return { x: gameCanvas.width / 2, y: gameCanvas.height - 40 };
  }

  function findNearestTarget(wx, wy) {
    const g = getGame();
    if (!g || !g.level) return null;

    let best = null;
    let bestDist = Infinity;

    // 1. Check Stroboscopes first (priority if within range)
    for (const st of g.level.stroboscopes || []) {
      const d = Math.hypot(st.x - wx, st.lensY - wy);
      if (d <= MAX_RANGE && d < bestDist) {
        bestDist = d;
        best = { kind: 'stroboscope', obj: st, x: st.x, y: st.lensY };
      }
    }

    // 2. Check solid Gears
    for (const gear of g.level.gears || []) {
      if (!gear.solid) continue;
      const d = Math.hypot(gear.x - wx, gear.y - wy);
      if (d <= MAX_RANGE && d < bestDist) {
        bestDist = d;
        best = { kind: 'gear', obj: gear, x: gear.x, y: gear.y };
      }
    }

    // 3. Check ShutterDisc wheels
    for (const sh of g.level.shutters || []) {
      if (sh.mode !== 'wheel') continue;
      const d = Math.hypot(sh.x - wx, sh.y - wy);
      if (d <= MAX_RANGE && d < bestDist) {
        bestDist = d;
        best = { kind: 'shutter', obj: sh, x: sh.x, y: sh.y };
      }
    }

    // 4. If none in range, check if near a conveyor (allows 3rd-flash conveyor reversals)
    if (!best) {
      for (const conv of g.level.conveyors || []) {
        const cx = Math.max(conv.x, Math.min(wx, conv.x + conv.width));
        const cy = conv.y + conv.height * 0.5;
        const d = Math.hypot(cx - wx, cy - wy);
        if (d <= MAX_RANGE) {
          best = { kind: 'conveyor', obj: conv, x: cx, y: cy };
          break;
        }
      }
    }

    return best;
  }

  function trigger(pointerWorld) {
    if (window.gameState !== 'playing') return;
    if (flash.active || flash.cooldownLeft > 0) return;

    const p = getPlayerWorld();
    const searchX = pointerWorld ? pointerWorld.x : p.x;
    const searchY = pointerWorld ? pointerWorld.y : p.y;

    let hit = findNearestTarget(searchX, searchY);
    if (!hit && pointerWorld) {
      hit = findNearestTarget(p.x, p.y);
    }
    if (!hit) return; // Don't waste flash or misfire when jumping far away from mechanisms

    let mechanismTarget = hit.obj;
    let stroboscopeBonus = false;
    if (hit.kind === 'stroboscope') {
      hit.obj.triggerPulse();
      stroboscopeBonus = true;
      const linked = hit.obj.linkedGears || [];
      if (linked.length > 0) {
        // Pick the linked gear whose gap is closest to top (-PI/2), or first unfrozen
        let picked = linked.find((lg) => !lg.frozen && lg.isInBoardingGap(-Math.PI * 0.5));
        if (!picked) picked = linked.find((lg) => !lg.frozen) || linked[0];
        mechanismTarget = picked;
      }
    }

    flash.cooldown = getCooldown();
    flash.target = mechanismTarget;
    flash.ox = p.x;
    flash.oy = p.y;
    flash.active = true;
    flash.t = 0;
    flash.cooldownLeft = flash.cooldown;

    window.dispatchEvent(
      new CustomEvent('shutterflash', {
        detail: {
          target: mechanismTarget,
          kind: hit.kind,
          stroboscopeBonus
        }
      })
    );
  }

  window.flashSystem = {
    get cooldownLeft() { return flash.cooldownLeft; },
    get cooldown() { return getCooldown(); },
    reset() {
      flash.active = false;
      flash.t = 0;
      flash.cooldown = getCooldown();
      flash.cooldownLeft = 0;
      flash.target = null;
    }
  };

  window.addEventListener('keydown', (e) => {
    if (window.gameState === 'playing' && (e.code === 'Space' || e.code === 'KeyF') && !e.repeat) {
      if (e.code === 'Space') e.preventDefault();
      trigger(null);
    }
  });

  gameCanvas.addEventListener('pointerdown', (e) => {
    const g = getGame();
    if (!g) { trigger(null); return; }
    const rect = gameCanvas.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / (rect.width || 1)) * gameCanvas.width;
    const sy = ((e.clientY - rect.top) / (rect.height || 1)) * gameCanvas.height;
    trigger({ x: sx + g.camX, y: sy + g.camY });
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

    if (flash.cooldownLeft > 0) flash.cooldownLeft = Math.max(0, flash.cooldownLeft - dt);
    if (flash.active) { flash.t += dt / flash.duration; if (flash.t >= 1) flash.active = false; }

    ctx.clearRect(0, 0, fx.width, fx.height);
    const g = getGame();
    const camX = g ? g.camX : 0;
    const camY = g ? g.camY : 0;

    if (flash.active && flash.target) {
      const k = flash.t;
      const ox = flash.ox - camX;
      const oy = flash.oy - camY;
      const tx = (flash.target.x ?? 0) - camX;
      const ty = (flash.target.y ?? flash.target.lensY ?? 0) - camY;
      ctx.save();
      ctx.globalAlpha = 1 - k * 0.6;
      ctx.strokeStyle = '#fff6b0';
      ctx.lineWidth = 6 * (1 - k) + 2;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + (tx - ox) * k, oy + (ty - oy) * k);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(tx, ty, 10 + 40 * k, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,200,' + (0.5 * (1 - k)) + ')';
      ctx.fill();
      ctx.restore();
    }

    // cooldown bar
    const cd = flash.cooldown || getCooldown();
    const ratio = cd > 0 ? Math.max(0, Math.min(1, 1 - flash.cooldownLeft / cd)) : 1;
    ctx.fillStyle = '#333'; ctx.fillRect(20, 20, 120, 8);
    ctx.fillStyle = ratio >= 1 ? '#7CFC9A' : '#f0b429'; ctx.fillRect(20, 20, 120 * ratio, 8);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
