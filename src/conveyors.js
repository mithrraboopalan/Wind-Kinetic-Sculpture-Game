// Conveyor belts carrying passengers (reversal on every 3rd activation comes next)
(function () {
  const gameCanvas = document.querySelector('canvas');
  if (!gameCanvas) return;

  const fx = document.createElement('canvas');
  const ctx = fx.getContext('2d');
  fx.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9;';
  gameCanvas.parentNode.appendChild(fx);
  function sync() {
    fx.width = gameCanvas.width; fx.height = gameCanvas.height;
  }
  sync(); window.addEventListener('resize', sync);

  const BELT_COUNT = 3, BELT_H = 22, GAP = 14, SPEED = 60; function BS() { return window.levelTuning ? window.levelTuning.beltSpeed : 1; }   // SPEED in pixels per second
  const belts = [];
  function layout() {
    belts.length = 0;
    const W = fx.width, H = fx.height;
    for (let i = 0; i < BELT_COUNT; i++) {
      belts.push({
        x: W * 0.08, w: W * 0.84,
        y: H - 30 - (BELT_COUNT - i) * (BELT_H + GAP),
        dir: i % 2 === 0 ? 1 : -1,         // neighbours run opposite ways
        offset: 0,
        passengers: [],
        spawnTimer: Math.random() * 2
      });
    }
  }
  layout(); window.addEventListener('resize', layout);

  window.conveyorSystem = {
    belts,
    reverseAll() { belts.forEach(b => { b.dir *= -1; }); },
    reverse(i) { if (belts[i]) belts[i].dir *= -1; }
  };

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

    ctx.clearRect(0, 0, fx.width, fx.height);

    for (const b of belts) {
      b.offset = (b.offset + b.dir * SPEED * BS() * dt) % 40;

      // spawn passengers at the belt's entry end
      b.spawnTimer -= dt;
      if (b.spawnTimer <= 0 && b.passengers.length < 6) {
        b.passengers.push({ x: b.dir > 0 ? b.x + 8 : b.x + b.w - 8 });
        b.spawnTimer = 1.6 + Math.random() * 1.4;
      }
      for (const p of b.passengers) p.x += b.dir * SPEED * BS() * dt;
      b.passengers = b.passengers.filter(p => p.x > b.x && p.x < b.x + b.w);

      ctx.fillStyle = 'rgba(40,48,62,0.9)';
      ctx.fillRect(b.x, b.y, b.w, BELT_H);
      ctx.strokeStyle = '#59657a'; ctx.lineWidth = 2;
      ctx.strokeRect(b.x, b.y, b.w, BELT_H);

      ctx.save();
      ctx.beginPath(); ctx.rect(b.x, b.y, b.w, BELT_H); ctx.clip();
      ctx.strokeStyle = '#9fb3d1'; ctx.lineWidth = 2;
      for (let ax = b.x - 40 + b.offset; ax < b.x + b.w + 40; ax += 40) {
        const mid = b.y + BELT_H / 2, s = 6 * b.dir;
        ctx.beginPath();
        ctx.moveTo(ax - s, mid - 6); ctx.lineTo(ax + s, mid); ctx.lineTo(ax - s, mid + 6);
        ctx.stroke();
      }
      ctx.restore();

      ctx.fillStyle = '#ffd166';
      for (const p of b.passengers) {
        ctx.beginPath(); ctx.arc(p.x, b.y - 6, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(p.x - 4, b.y - 2, 8, 4);
      }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
