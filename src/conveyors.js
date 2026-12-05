// Conveyor belts carrying passengers (reversal on every 3rd activation comes next)
(function () {
  const gameCanvas = document.querySelector('canvas');
  if (!gameCanvas) return;

  const fx = document.createElement('canvas');
  const ctx = fx.getContext('2d');
  fx.style.cssText = 'position:absolute;pointer-events:none;z-index:9;';
  gameCanvas.parentNode.appendChild(fx);
  function sync() {
    const r = gameCanvas.getBoundingClientRect();
    fx.width = gameCanvas.width; fx.height = gameCanvas.height;
    fx.style.left = (r.left + window.scrollX) + 'px';
    fx.style.top = (r.top + window.scrollY) + 'px';
    fx.style.width = r.width + 'px'; fx.style.height = r.height + 'px';
  }
  sync(); window.addEventListener('resize', sync);

  const BELT_COUNT = 3, BELT_H = 22, GAP = 14, SPEED = 60;   // SPEED in pixels per second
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
    ctx.clearRect(0, 0, fx.width, fx.height);

    for (const b of belts) {
      b.offset = (b.offset + b.dir * SPEED * dt) % 40;

      // spawn passengers at the belt's entry end
      b.spawnTimer -= dt;
