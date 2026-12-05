// HUD: backing panels and labels behind the score, bars, hearts and activation lights
(function () {
    const gameCanvas = document.querySelector('canvas');
    if (!gameCanvas) return;

    // sits below the other overlays (flash 10, lulls 13, boarding 14, scoring 15)
    const fx = document.createElement('canvas');
    const ctx = fx.getContext('2d');
    fx.style.cssText = 'position:absolute;pointer-events:none;z-index:8;';
    gameCanvas.parentNode.appendChild(fx);
    function sync() {
        const r = gameCanvas.getBoundingClientRect();
        fx.width = gameCanvas.width; fx.height = gameCanvas.height;
        fx.style.left = (r.left + window.scrollX) + 'px';
        fx.style.top = (r.top + window.scrollY) + 'px';
        fx.style.width = r.width + 'px'; fx.style.height = r.height + 'px';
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