// Every 3rd activation reverses the conveyors, with a 1-2-3 counter
(function () {
    const gameCanvas = document.querySelector('canvas');
    if (!gameCanvas) return;

    const fx = document.createElement('canvas');
    const ctx = fx.getContext('2d');
    fx.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:12;display:none;';
    gameCanvas.parentNode.appendChild(fx);
    function sync() {
        fx.width = gameCanvas.width; fx.height = gameCanvas.height;
    }
    sync(); window.addEventListener('resize', sync);

    let count = 0;          // activations since the last reversal (0, 1, 2)
    let total = 0;          // all activations
    let banner = 0;         // seconds left to show "REVERSE!"

    window.addEventListener('shutterflash', () => {
        if (window.gameState !== 'playing') return;
        total++;
        count++;
        if (count >= 3) {
            count = 0;
            banner = 1.2;
            if (window.conveyorSystem) window.conveyorSystem.reverseAll();
            window.dispatchEvent(new CustomEvent('conveyorsreversed', { detail: { total } }));
        }
    });

    // let other files (new level, restart) reset the counter
    window.activationCounter = { reset() { count = 0; total = 0; banner = 0; } };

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

        if (banner > 0) banner -= dt;

        ctx.clearRect(0, 0, fx.width, fx.height);

        // counter: three lights at the top right
        const cx = fx.width - 110, cy = 24;
        ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'right';
        ctx.fillStyle = '#cdd6e4';
        ctx.fillText('Activation', cx - 14, cy + 5);
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.arc(cx + i * 28, cy, 9, 0, Math.PI * 2);
            const lit = i < count;
            ctx.fillStyle = lit ? (i === 2 ? '#ff6b6b' : '#ffd166') : '#2b3445';
            ctx.fill();
            ctx.strokeStyle = '#59657a'; ctx.lineWidth = 2; ctx.stroke();
        }
        // warning when the next flash will reverse the belts
        if (count === 2) {
            ctx.textAlign = 'center'; ctx.fillStyle = '#ff6b6b';
            ctx.font = 'bold 13px sans-serif';
            ctx.fillText('Next flash reverses belts!', cx + 28, cy + 30);
        }

        // big banner on the reversing flash
        if (banner > 0) {
            ctx.globalAlpha = Math.min(1, banner);
            ctx.fillStyle = '#ff6b6b'; ctx.textAlign = 'center';
            ctx.font = 'bold 36px sans-serif';
            ctx.fillText('REVERSE!', fx.width / 2, fx.height / 2);
            ctx.globalAlpha = 1;
        }
        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
})();
