// Visual effects: particle bursts, confetti and screen shake
(function () {
    const gameCanvas = document.querySelector('canvas');
    if (!gameCanvas) return;

    const fx = document.createElement('canvas');
    const ctx = fx.getContext('2d');
    fx.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:17;';
    gameCanvas.parentNode.appendChild(fx);
    function sync() {
        fx.width = gameCanvas.width; fx.height = gameCanvas.height;
    }
    sync(); window.addEventListener('resize', sync);

    const parts = [];
    let shake = 0;

    function toScreen(m) {
        const g = window.__aeolianGame;
        const camX = g ? g.camX : 0;
        const camY = g ? g.camY : 0;
        return { x: (m.x ?? 0) - camX, y: (m.y ?? m.lensY ?? 0) - camY };
    }

    function burst(x, y, n, colors, speed, life, gravity) {
        for (let i = 0; i < n; i++) {
            const a = Math.random() * Math.PI * 2;
            const s = speed * (0.3 + Math.random() * 0.7);
            parts.push({
                x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
                life: life * (0.6 + Math.random() * 0.6), max: life,
                size: 2 + Math.random() * 3, g: gravity || 0,
                color: colors[Math.floor(Math.random() * colors.length)]
            });
        }
    }
    function addShake(amount) { shake = Math.max(shake, amount); }

    window.addEventListener('gearfrozen', (e) => {
        const m = e.detail && e.detail.mechanism; if (!m) return;
        const pt = toScreen(m);
        burst(pt.x, pt.y, 36, ['#bff6ff', '#7cf0ff', '#ffffff'], 220, 0.7, 0);
    });
    window.addEventListener('passengersboarded', (e) => {
        const m = e.detail && e.detail.mechanism; if (!m) return;
        const pt = toScreen(m);
        burst(pt.x, pt.y, 26, ['#ffd166', '#fff3b0', '#7CFC9A'], 180, 0.9, 120);
    });
    window.addEventListener('gearmiss', (e) => {
        const m = e.detail && e.detail.mechanism;
        if (m) {
            const pt = toScreen(m);
            burst(pt.x, pt.y, 24, ['#ff6b6b', '#ff9e9e', '#c0392b'], 200, 0.7, 60);
        }
        addShake(10);
    });
    window.addEventListener('playerout', () => {
        addShake(11);
    });
    window.addEventListener('conveyorsreversed', () => addShake(5));
    window.addEventListener('gameover', () => addShake(16));
    window.addEventListener('levelcomplete', () => {
        for (let i = 0; i < 8; i++) {
            burst(fx.width * (0.1 + Math.random() * 0.8), fx.height * (0.15 + Math.random() * 0.3), 14,
                ['#ff6b6b', '#ffd166', '#7CFC9A', '#6ec6ff', '#c792ea'], 240, 1.4, 220);
        }
    });

    function shakeTargets() { return gameCanvas.parentNode.querySelectorAll('canvas'); }

    let last = performance.now();
    function loop(now) {
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        ctx.clearRect(0, 0, fx.width, fx.height);

        for (let i = parts.length - 1; i >= 0; i--) {
            const p = parts[i];
            p.life -= dt;
            if (p.life <= 0) { parts.splice(i, 1); continue; }
            p.vy += p.g * dt;
            p.vx *= (1 - 1.5 * dt); p.vy *= (1 - 1.5 * dt);
            p.x += p.vx * dt; p.y += p.vy * dt;
            ctx.globalAlpha = Math.max(0, p.life / p.max);
            ctx.fillStyle = p.color;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.size * ctx.globalAlpha + 0.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;

        if (shake > 0) {
            shake = Math.max(0, shake - dt * 40);
            const dx = (Math.random() * 2 - 1) * shake, dy = (Math.random() * 2 - 1) * shake;
            shakeTargets().forEach(c => { c.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)'; });
            if (shake === 0) { shakeTargets().forEach(c => { c.style.transform = ''; }); }
        }
        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
})();
