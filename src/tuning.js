// Per-level difficulty banner on level start
(function () {
    const gameCanvas = document.querySelector('canvas');
    if (!gameCanvas) return;

    const fx = document.createElement('canvas');
    const ctx = fx.getContext('2d');
    fx.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:16;display:none;';
    gameCanvas.parentNode.appendChild(fx);
    function sync() {
        fx.width = gameCanvas.width; fx.height = gameCanvas.height;
    }
    sync(); window.addEventListener('resize', sync);

    let bannerLevel = 1;
    let bannerName = '';
    let bannerDiff = 'Easy';
    let bannerTargets = '';
    let bannerLeft = 0;

    function apply(detail) {
        const d = detail || {};
        bannerLevel = d.level || 1;
        bannerName = d.name || '';
        bannerDiff = d.difficulty || 'Easy';
        bannerTargets = 'Collect ' + (d.requiredOrbs || 8) + ' Orbs  •  Board ' + (d.requiredBoarded || 12) + ' Passengers';
        bannerLeft = 2.8;

        const g = window.__aeolianGame;
        if (g && g.level && g.level.tuning) {
            window.levelTuning = Object.assign({}, g.level.tuning);
        }
    }

    window.addEventListener('levelstart', (e) => apply(e.detail));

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
        if (bannerLeft > 0) {
            bannerLeft -= dt;
            ctx.save();
            ctx.globalAlpha = Math.min(1, bannerLeft);
            ctx.textAlign = 'center';

            ctx.fillStyle = '#f2cf7e';
            ctx.font = 'bold 38px "Segoe UI", sans-serif';
            ctx.fillText('LEVEL ' + bannerLevel + (bannerName ? ' — ' + bannerName : ''), fx.width / 2, fx.height * 0.36);

            ctx.fillStyle = '#5eead4';
            ctx.font = 'bold 18px "Segoe UI", sans-serif';
            ctx.fillText('Difficulty: ' + bannerDiff, fx.width / 2, fx.height * 0.36 + 32);

            ctx.fillStyle = '#e2e8f0';
            ctx.font = '600 15px "Segoe UI", sans-serif';
            ctx.fillText(bannerTargets, fx.width / 2, fx.height * 0.36 + 58);
            ctx.restore();
        }
        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
})();
