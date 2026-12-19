// Gust lulls: wind drops on levels with lulls enabled, warning first, then stalling turbines & gears
(function () {
    const gameCanvas = document.querySelector('canvas');
    if (!gameCanvas) return;

    const fx = document.createElement('canvas');
    const ctx = fx.getContext('2d');
    fx.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:13;display:none;';
    gameCanvas.parentNode.appendChild(fx);
    function sync() {
        fx.width = gameCanvas.width; fx.height = gameCanvas.height;
    }
    sync(); window.addEventListener('resize', sync);

    function rand(a, b) { return a + Math.random() * (b - a); }
    function getGame() { return window.__aeolianGame || null; }
    function getTuning() {
        const g = getGame();
        return g && g.level && g.level.tuning ? g.level.tuning : { lullEnabled: false, lullConfig: { blow: 1, warn: 1, lull: 1 } };
    }
    function LT() {
        const t = getTuning();
        return t.lullConfig || { blow: 1, warn: 1, lull: 1 };
    }

    // phases: blow -> warning -> lull -> recover -> blow ...
    const S = { phase: 'blow', t: 0, dur: rand(7, 11), wind: 1, clock: 0 };
    function setPhase(p, dur) {
        S.phase = p; S.t = 0; S.dur = dur;
        if (p === 'lull') window.dispatchEvent(new CustomEvent('gustlull', { detail: { start: true } }));
        if (p === 'recover') window.dispatchEvent(new CustomEvent('gustlull', { detail: { start: false } }));
    }

    window.gustLull = {
        get wind() { return S.wind; },
        get inLull() { return S.phase === 'lull'; },
        get phase() { return S.phase; },
        reset() {
            S.phase = 'blow';
            S.t = 0;
            S.dur = rand(7, 11) * (LT().blow || 1);
            S.wind = 1;
            S.clock = 0;
        }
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

        const tuning = getTuning();
        const lt = LT();
        S.clock += dt;

        if (!tuning.lullEnabled) {
            S.phase = 'blow';
            S.wind += (1 - S.wind) * Math.min(1, dt * 6);
        } else {
            S.t += dt;
            let target = 1;
            if (S.phase === 'blow') {
                target = 0.88 + 0.12 * Math.sin(S.clock * 0.9);
                if (S.t >= S.dur) setPhase('warning', 1.6 * (lt.warn || 1));
            } else if (S.phase === 'warning') {
                target = 0.55 + 0.18 * Math.sin(S.clock * 10);
                if (S.t >= S.dur) setPhase('lull', rand(2.4, 3.4) * (lt.lull || 1));
            } else if (S.phase === 'lull') {
                target = 0.14;
                if (S.t >= S.dur) setPhase('recover', 1.0);
            } else {
                target = 1;
                if (S.t >= S.dur) setPhase('blow', rand(6.5, 10) * (lt.blow || 1));
            }
            S.wind += (target - S.wind) * Math.min(1, dt * 4);
        }

        const g = getGame();
        const displayWind = g && g.wind ? Math.min(1, g.wind.strength / 1.35) : S.wind;

        // drawing: wind meter under the cooldown bar, plus warning text
        ctx.clearRect(0, 0, fx.width, fx.height);
        ctx.fillStyle = '#333'; ctx.fillRect(20, 38, 120, 8);
        ctx.fillStyle = S.wind > 0.5 ? '#6ec6ff' : '#ff6b6b';
        ctx.fillRect(20, 38, 120 * Math.max(0.08, Math.min(1, displayWind)), 8);
        ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#cdd6e4';
        ctx.fillText('WIND', 148, 46);

        ctx.textAlign = 'center'; ctx.font = 'bold 20px sans-serif';
        if (S.phase === 'warning') {
            ctx.globalAlpha = 0.6 + 0.4 * Math.sin(S.clock * 14);
            ctx.fillStyle = '#ffd166';
            ctx.fillText('Gust lull incoming...', fx.width / 2, 70);
        } else if (S.phase === 'lull') {
            ctx.fillStyle = '#ff6b6b';
            ctx.fillText('LULL! Gears stalling — press E to surge!', fx.width / 2, 70);
        }
        ctx.globalAlpha = 1;
        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
})();
