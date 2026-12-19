// Gust lulls: wind drops, a warning shows first, then gears stall for a few seconds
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

    const ANGLE_KEYS = ['angle', 'rotation', 'rot', 'theta'];
    function pick(o, keys) { for (const k of keys) if (typeof o[k] === 'number') return k; return null; }
    function wrap(a) { a = (a + Math.PI) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return a - Math.PI; }
    function rand(a, b) { return a + Math.random() * (b - a); } function LT() { return window.levelTuning || { blow: 1, lull: 1, warn: 1, gear: 1 }; }
    function getMechanisms() {
        return window.mechanisms || (window.game && window.game.mechanisms) || [];
    }

    // phases: blow -> warning -> lull -> recover -> blow ...
    const S = { phase: 'blow', t: 0, dur: rand(6, 10) * LT().blow, wind: 1, clock: 0 };
    function setPhase(p, dur) {
        S.phase = p; S.t = 0; S.dur = dur;
        if (p === 'lull') window.dispatchEvent(new CustomEvent('gustlull', { detail: { start: true } }));
        if (p === 'recover') window.dispatchEvent(new CustomEvent('gustlull', { detail: { start: false } }));
    }

    window.gustLull = {
        get wind() { return S.wind; },
        get inLull() { return S.phase === 'lull'; },
        get phase() { return S.phase; },
        reset() { S.phase = 'blow'; S.t = 0; S.dur = rand(6, 10) * LT().blow; S.wind = 1; S.clock = 0; }
    };

    const prevAngle = new Map();
    let warned = false;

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

        S.clock += dt; S.t += dt;

        // phase timing and wind target
        let target = 1;
        if (S.phase === 'blow') {
            target = 0.85 + 0.15 * Math.sin(S.clock * 0.9);
            if (S.t >= S.dur) setPhase('warning', 1.6 * LT().warn);
        } else if (S.phase === 'warning') {
            target = 0.5 + 0.2 * Math.sin(S.clock * 10);      // flickering wind
            if (S.t >= S.dur) setPhase('lull', rand(2.5, 3.5) * LT().lull);
        } else if (S.phase === 'lull') {
            target = 0.04;
            if (S.t >= S.dur) setPhase('recover', 1.0);
        } else {
            target = 1;
            if (S.t >= S.dur) setPhase('blow', rand(6, 10) * LT().blow);
        }
        S.wind += (target - S.wind) * Math.min(1, dt * 4);

        // slow gears down while the wind is weak (frozen gears are left to freeze.js)
        const G = LT().gear; const factor = S.phase === 'blow' ? G : Math.max(0.03, Math.min(1, S.wind)) * G;
        for (const m of getMechanisms()) {
            const k = pick(m, ANGLE_KEYS);
            if (!k) { if (!warned) { console.warn('lulls.js: no angle field on mechanisms'); warned = true; } continue; }
            const prev = prevAngle.get(m);
            if (prev === undefined || m.frozen) { prevAngle.set(m, m[k]); continue; }
            const d = wrap(m[k] - prev);
            m[k] = prev + d * factor;
            prevAngle.set(m, m[k]);
        }

        // drawing: wind meter under the cooldown bar, plus the warning text
        ctx.clearRect(0, 0, fx.width, fx.height);
        ctx.fillStyle = '#333'; ctx.fillRect(20, 38, 120, 8);
        ctx.fillStyle = S.wind > 0.5 ? '#6ec6ff' : '#ff6b6b';
        ctx.fillRect(20, 38, 120 * Math.max(0, Math.min(1, S.wind)), 8);
        ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#cdd6e4';
        ctx.fillText('WIND', 148, 46);

        ctx.textAlign = 'center'; ctx.font = 'bold 20px sans-serif';
        if (S.phase === 'warning') {
            ctx.globalAlpha = 0.6 + 0.4 * Math.sin(S.clock * 14);
            ctx.fillStyle = '#ffd166';
            ctx.fillText('Gust lull incoming...', fx.width / 2, 70);
        } else if (S.phase === 'lull') {
            ctx.fillStyle = '#ff6b6b';
            ctx.fillText('LULL! Gears stalling', fx.width / 2, 70);
        }
        ctx.globalAlpha = 1;
        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
})();
