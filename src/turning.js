// Per-level difficulty tuning for levels 1-5
(function () {
    const gameCanvas = document.querySelector('canvas');
    if (!gameCanvas) return;

    // beltSpeed: conveyor speed, gear: gear spin speed,
    // blow: time between lulls (smaller = more lulls), lull: lull length, warn: warning time
    const TABLE = [
        { beltSpeed: 1.00, gear: 1.00, blow: 1.00, lull: 1.00, warn: 1.00 },   // level 1
        { beltSpeed: 1.15, gear: 1.10, blow: 0.90, lull: 1.10, warn: 0.90 },   // level 2
        { beltSpeed: 1.30, gear: 1.20, blow: 0.80, lull: 1.25, warn: 0.80 },   // level 3
        { beltSpeed: 1.50, gear: 1.35, blow: 0.70, lull: 1.40, warn: 0.70 },   // level 4
        { beltSpeed: 1.70, gear: 1.50, blow: 0.60, lull: 1.60, warn: 0.60 }    // level 5
    ];

    window.levelTuning = Object.assign({}, TABLE[0]);

    // small banner at the start of each level
    const fx = document.createElement('canvas');
    const ctx = fx.getContext('2d');
    fx.style.cssText = 'position:absolute;pointer-events:none;z-index:16;';
    gameCanvas.parentNode.appendChild(fx);
    function sync() {
        const r = gameCanvas.getBoundingClientRect();
        fx.width = gameCanvas.width; fx.height = gameCanvas.height;
        fx.style.left = (r.left + window.scrollX) + 'px';
        fx.style.top = (r.top + window.scrollY) + 'px';
        fx.style.width = r.width + 'px'; fx.style.height = r.height + 'px';
    }
    sync(); window.addEventListener('resize', sync);

    let bannerLevel = 0, bannerLeft = 0;

    function apply(level) {
        const i = Math.max(0, Math.min(TABLE.length - 1, level - 1));
        window.levelTuning = Object.assign({}, TABLE[i]);
        bannerLevel = level; bannerLeft = 2.5;
        console.log('tuning.js level', level, window.levelTuning);
    }

    window.addEventListener('levelstart', (e) => apply((e.detail && e.detail.level) || 1));
    if (window.levelFlow) apply(window.levelFlow.level);

    let last = performance.now();
    function loop(now) {
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        ctx.clearRect(0, 0, fx.width, fx.height);
        if (bannerLeft > 0) {
            bannerLeft -= dt;
            ctx.globalAlpha = Math.min(1, bannerLeft);
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffffff'; ctx.font = 'bold 42px sans-serif';
            ctx.fillText('LEVEL ' + bannerLevel, fx.width / 2, fx.height / 2 - 20);
            ctx.fillStyle = '#ffd166'; ctx.font = 'bold 16px sans-serif';
            const t = window.levelTuning;
            ctx.fillText('Belts x' + t.beltSpeed.toFixed(2) + '   Gears x' + t.gear.toFixed(2) +
                '   Lulls x' + t.lull.toFixed(2), fx.width / 2, fx.height / 2 + 10);
            ctx.globalAlpha = 1;
        }
        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
})();