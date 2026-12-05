// Score, combo multiplier and lives
(function () {
    const gameCanvas = document.querySelector('canvas');
    if (!gameCanvas) return;

    const fx = document.createElement('canvas');
    const ctx = fx.getContext('2d');
    fx.style.cssText = 'position:absolute;pointer-events:none;z-index:15;';
    gameCanvas.parentNode.appendChild(fx);
    function sync() {
        const r = gameCanvas.getBoundingClientRect();
        fx.width = gameCanvas.width; fx.height = gameCanvas.height;
        fx.style.left = (r.left + window.scrollX) + 'px';
        fx.style.top = (r.top + window.scrollY) + 'px';
        fx.style.width = r.width + 'px'; fx.style.height = r.height + 'px';
    }
    sync(); window.addEventListener('resize', sync);

    const START_LIVES = 3, POINTS_PER_PASSENGER = 100, MAX_MULT = 5;

    let score = 0, combo = 0, lives = START_LIVES, over = false;
    let bump = 0;                 // short pulse on the score when it changes
    const popups = [];

    function mult() { return Math.min(MAX_MULT, 1 + Math.floor(combo / 3)); }

    window.scoring = {
        get score() { return score; },
        get combo() { return combo; },
        get lives() { return lives; },
        get over() { return over; },
        reset() { score = 0; combo = 0; lives = START_LIVES; over = false; popups.length = 0; }
    };

    window.addEventListener('passengersboarded', (e) => {
        if (over) return;
        const d = e.detail || {};
        combo++;
        const gained = (d.count || 0) * POINTS_PER_PASSENGER * mult();
        score += gained;
        bump = 0.3;
        const m = d.mechanism;
        if (m) popups.push({ x: m.x, y: m.y - 110, text: '+' + gained + (mult() > 1 ? '  x' + mult() : ''), life: 1.2, color: '#ffd166' });
    });

    window.addEventListener('gearmiss', (e) => {
        if (over) return;
        combo = 0;
        lives--;
        const m = e.detail && e.detail.mechanism;
        if (m) popups.push({ x: m.x, y: m.y - 110, text: '-1 life', life: 1.2, color: '#ff6b6b' });
        if (lives <= 0) {
            lives = 0; over = true;
            window.dispatchEvent(new CustomEvent('gameover', { detail: { score } }));
        }
    });

    // press R after game over to start again
    window.addEventListener('keydown', (e) => {
        if (over && e.code === 'KeyR') window.scoring.reset();
    });

    let last = performance.now();
    function loop(now) {
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        if (bump > 0) bump -= dt;
        ctx.clearRect(0, 0, fx.width, fx.height);

        // score, top centre
        ctx.textAlign = 'center';
        ctx.font = 'bold ' + (24 + (bump > 0 ? 6 : 0)) + 'px sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.fillText('Score: ' + score, fx.width / 2, 30);

        // combo
        ctx.font = 'bold 14px sans-serif';
        ctx.fillStyle = combo > 0 ? '#ffd166' : '#8a94a6';
        ctx.fillText('Combo: ' + combo + '   Multiplier x' + mult(), fx.width / 2, 50);

        // lives as hearts, left side under the boarded counter
        ctx.textAlign = 'left'; ctx.font = 'bold 18px sans-serif';
        for (let i = 0; i < START_LIVES; i++) {
            ctx.fillStyle = i < lives ? '#ff6b6b' : '#3a4150';
            ctx.fillText('\u2665', 20 + i * 24, 92);
        }

        // popups
        ctx.textAlign = 'center'; ctx.font = 'bold 18px sans-serif';
        for (let i = popups.length - 1; i >= 0; i--) {
            const p = popups[i]; p.life -= dt;
            if (p.life <= 0) { popups.splice(i, 1); continue; }
            ctx.globalAlpha = Math.min(1, p.life);
            ctx.fillStyle = p.color;
            ctx.fillText(p.text, p.x, p.y - (1.2 - p.life) * 25);
        }
        ctx.globalAlpha = 1;

        // simple game over overlay (a proper screen comes in a later commit)
        if (over) {
            ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, fx.width, fx.height);
            ctx.fillStyle = '#ff6b6b'; ctx.font = 'bold 44px sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('GAME OVER', fx.width / 2, fx.height / 2 - 10);
            ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px sans-serif';
            ctx.fillText('Final score: ' + score, fx.width / 2, fx.height / 2 + 28);
            ctx.fillStyle = '#cdd6e4'; ctx.font = '16px sans-serif';
            ctx.fillText('Press R to restart', fx.width / 2, fx.height / 2 + 58);
        }
        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
})();