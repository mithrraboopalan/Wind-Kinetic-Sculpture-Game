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

    window.highScore = {
        get best() { return best; },
        clear() { best = 0; save(0); }
    };

    const fx = document.createElement('canvas');
    const ctx = fx.getContext('2d');
    fx.style.cssText = 'position:absolute;pointer-events:none;z-index:25;';
    gameCanvas.parentNode.appendChild(fx);
    function sync() {
        const r = gameCanvas.getBoundingClientRect();
        fx.width = gameCanvas.width; fx.height = gameCanvas.height;
        fx.style.left = (r.left + window.scrollX) + 'px';
        fx.style.top = (r.top + window.scrollY) + 'px';
        fx.style.width = r.width + 'px'; fx.style.height = r.height + 'px';
    }
    sync(); window.addEventListener('resize', sync);

    function check() {
        const s = window.scoring ? window.scoring.score : 0;
        if (s > best) {
            best = s;
            save(best);
            if (!announced && startBest > 0) { announced = true; banner = 3; }
        }
    }
    ['passengersboarded', 'levelcomplete', 'gameover'].forEach(t => window.addEventListener(t, check));

    let last = performance.now();
    function loop(now) {
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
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