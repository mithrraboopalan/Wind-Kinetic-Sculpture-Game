// HUD: backing panels and labels behind the score, bars, hearts and activation lights
(function () {
    const gameCanvas = document.querySelector('canvas');
    if (!gameCanvas) return;

    // sits below the other overlays (flash 10, lulls 13, boarding 14, scoring 15)
    const fx = document.createElement('canvas');
    const ctx = fx.getContext('2d');
    fx.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:8;display:none;';
    gameCanvas.parentNode.appendChild(fx);
    function sync() {
        fx.width = gameCanvas.width; fx.height = gameCanvas.height;
    }
    sync(); window.addEventListener('resize', sync);

    function panel(x, y, w, h) {
        ctx.fillStyle = 'rgba(14,18,28,0.72)';
        ctx.strokeStyle = 'rgba(120,140,170,0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, y, w, h, 8); else ctx.rect(x, y, w, h);
        ctx.fill(); ctx.stroke();
    }

    function loop() {
        if (window.gameState !== 'playing') {
            if (fx.style.display !== 'none') {
                ctx.clearRect(0, 0, fx.width, fx.height);
                fx.style.display = 'none';
            }
            requestAnimationFrame(loop);
            return;
        }
        if (fx.style.display !== 'block') fx.style.display = 'block';

        const W = fx.width;
        ctx.clearRect(0, 0, W, fx.height);

        // left panel: flash cooldown, wind, boarded, lives, controls hint
        panel(10, 8, 210, 124);
        ctx.textAlign = 'left';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillStyle = '#cdd6e4';
        ctx.fillText('FLASH', 148, 28);
        ctx.font = '11px sans-serif';
        ctx.fillStyle = '#8a94a6';
        ctx.fillText('Space / tap = flash', 20, 120);

        // top centre panel: score and combo
        panel(W / 2 - 160, 4, 320, 60);

        // top right panel: activation lights and warning
        panel(W - 232, 6, 222, 62);

        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
})();
