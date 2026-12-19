// High score saving (stored in the browser with localStorage)
(function () {
    const gameCanvas = document.querySelector('canvas');
    if (!gameCanvas) return;

    const KEY = 'aeolian_best_score';

    function load() {
        try { return parseInt(localStorage.getItem(KEY), 10) || 0; } catch (e) { return 0; }
    }
    function save(v) {
        try { localStorage.setItem(KEY, String(v)); } catch (e) { /* storage blocked: ignore */ }
    }

    let best = load();
    const startBest = best;
    let announced = false;
    let banner = 0;

    function check() {
        const s = window.scoring ? window.scoring.score : 0;
        if (s > best) {
            best = s;
            save(best);
            if (!announced && startBest > 0) { announced = true; banner = 3; }
        }
    }

    window.highScore = {
        get best() { return best; },
        check,
        clear() { best = 0; save(0); }
    };

    const fx = document.createElement('canvas');
    const ctx = fx.getContext('2d');
    fx.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:25;display:none;';
    gameCanvas.parentNode.appendChild(fx);
    function sync() {
        fx.width = gameCanvas.width; fx.height = gameCanvas.height;
    }
    sync(); window.addEventListener('resize', sync);

    ['passengersboarded', 'levelcomplete', 'gameover'].forEach(t => window.addEventListener(t, check));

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

        ctx.textAlign = 'right';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillStyle = '#ffd166';
        ctx.fillText('Best: ' + best, fx.width / 2 + 150, 28);

        if (banner > 0) {
            banner -= dt;
            ctx.globalAlpha = Math.min(1, banner);
            ctx.textAlign = 'center';
            ctx.font = 'bold 30px sans-serif';
            ctx.fillStyle = '#ffd166';
            ctx.fillText('NEW HIGH SCORE!', fx.width / 2, fx.height * 0.22);
            ctx.globalAlpha = 1;
        }
        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
})();
