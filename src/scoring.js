// Score, combo multiplier, and animated hearts / lives HUD
(function () {
    const gameCanvas = document.querySelector('canvas');
    if (!gameCanvas) return;

    const fx = document.createElement('canvas');
    const ctx = fx.getContext('2d');
    fx.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:15;display:none;';
    gameCanvas.parentNode.appendChild(fx);
    function sync() {
        fx.width = gameCanvas.width; fx.height = gameCanvas.height;
    }
    sync(); window.addEventListener('resize', sync);

    const START_LIVES = 3, POINTS_PER_PASSENGER = 100, MAX_MULT = 5;
    const BREAK_DUR = 0.65;

    let score = 0, combo = 0, lives = START_LIVES, over = false;
    let bump = 0;                 // short pulse on the score when it changes
    const popups = [];            // { x, y, text, life, color, screenSpace }
    const heartAnims = Array.from({ length: START_LIVES }, () => ({ breaking: 0 }));

    function mult() { return Math.min(MAX_MULT, 1 + Math.floor(combo / 3)); }
    function getGame() { return window.__aeolianGame || null; }

    function setLives(newLives) {
        const clamped = Math.max(0, Math.min(START_LIVES, newLives));
        if (clamped < lives) {
            for (let i = clamped; i < lives; i++) {
                if (heartAnims[i]) heartAnims[i].breaking = BREAK_DUR;
            }
            popups.push({ x: 156, y: 94, text: '-1 heart', life: 0.95, color: '#ff6b6b', screenSpace: true });
        } else if (clamped > lives) {
            for (const h of heartAnims) h.breaking = 0;
        }
        lives = clamped;
        over = lives <= 0;
    }

    window.scoring = {
        get score() { return score; },
        get combo() { return combo; },
        get lives() { return lives; },
        get over() { return over; },
        setScore(val) {
            score = Math.max(0, Number(val) || 0);
            combo = 0;
            popups.length = 0;
        },
        setLives(val) {
            setLives(val);
        },
        onPlayerOut(newLives) {
            combo = 0;
            setLives(typeof newLives === 'number' ? newLives : lives - 1);
        },
        reset() {
            score = 0;
            combo = 0;
            lives = START_LIVES;
            over = false;
            popups.length = 0;
            for (const h of heartAnims) h.breaking = 0;
        }
    };

    window.addEventListener('passengersboarded', (e) => {
        if (over || window.gameState !== 'playing') return;
        const d = e.detail || {};
        combo++;
        const gained = (d.count || 0) * POINTS_PER_PASSENGER * mult();
        score += gained;
        bump = 0.3;
        const m = d.mechanism;
        if (m) {
            popups.push({
                x: m.x,
                y: m.y - (m.radius || 60) - 70,
                text: '+' + gained + (mult() > 1 ? '  x' + mult() : ''),
                life: 1.2,
                color: '#ffd166',
                screenSpace: false
            });
        }
    });

    window.addEventListener('gearmiss', () => {
        if (over || window.gameState !== 'playing') return;
        combo = 0;
    });

    window.addEventListener('levelstart', () => {
        popups.length = 0;
        bump = 0;
    });

    function drawHeartShape(c, cx, cy, size, fillStyle, strokeStyle) {
        c.save();
        c.translate(cx, cy);
        c.scale(size, size);
        c.beginPath();
        c.moveTo(0, 0.35);
        c.bezierCurveTo(-0.55, -0.05, -0.55, -0.55, 0, -0.25);
        c.bezierCurveTo(0.55, -0.55, 0.55, -0.05, 0, 0.35);
        c.closePath();
        if (fillStyle) {
            c.fillStyle = fillStyle;
            c.fill();
        }
        if (strokeStyle) {
            c.strokeStyle = strokeStyle;
            c.lineWidth = 0.09;
            c.stroke();
        }
        c.restore();
    }

    function drawBrokenHeartAnim(c, cx, cy, progress) {
        const shrink = 1.15 - progress * 0.4;
        const alpha = Math.max(0.18, 1 - progress * 0.78);
        const spread = progress * 5.5;
        const tilt = progress * 0.42;

        c.save();
        c.globalAlpha = alpha;

        c.save();
        c.translate(cx - spread, cy + progress * 4);
        c.rotate(-tilt);
        c.beginPath();
        c.rect(-14, -14, 14, 28);
        c.clip();
        drawHeartShape(c, 0, 0, 17 * shrink, progress < 0.35 ? '#ff5c6c' : '#6b7280', '#9ca3af');
        c.restore();

        c.save();
        c.translate(cx + spread, cy + progress * 4);
        c.rotate(tilt);
        c.beginPath();
        c.rect(0, -14, 14, 28);
        c.clip();
        drawHeartShape(c, 0, 0, 17 * shrink, progress < 0.35 ? '#ff5c6c' : '#6b7280', '#9ca3af');
        c.restore();

        if (progress < 0.55) {
            c.strokeStyle = '#ffffff';
            c.lineWidth = 1.8;
            c.beginPath();
            c.moveTo(cx - 2, cy - 8);
            c.lineTo(cx + 2, cy - 2);
            c.lineTo(cx - 2, cy + 3);
            c.lineTo(cx + 1, cy + 8);
            c.stroke();
        }

        c.restore();
    }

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

        if (bump > 0) bump -= dt;
        for (const h of heartAnims) {
            if (h.breaking > 0) h.breaking = Math.max(0, h.breaking - dt);
        }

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
        const g = getGame();
        const currentLives = g ? g.lives : lives;
        if (currentLives !== lives) {
            setLives(currentLives);
        }

        for (let i = 0; i < START_LIVES; i++) {
            const hx = 28 + i * 26;
            const hy = 88;
            if (i < lives) {
                drawHeartShape(ctx, hx, hy, 18, '#ff5c6c', '#ffd1d9');
            } else if (heartAnims[i].breaking > 0) {
                const progress = 1 - heartAnims[i].breaking / BREAK_DUR;
                drawBrokenHeartAnim(ctx, hx, hy, progress);
            } else {
                drawHeartShape(ctx, hx, hy, 16, 'rgba(58, 65, 80, 0.35)', '#5a6578');
                ctx.save();
                ctx.strokeStyle = '#6c788a';
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.moveTo(hx - 2, hy - 5);
                ctx.lineTo(hx + 2, hy);
                ctx.lineTo(hx - 1, hy + 5);
                ctx.stroke();
                ctx.restore();
            }
        }

        const camX = g ? g.camX : 0;
        const camY = g ? g.camY : 0;

        // popups
        ctx.textAlign = 'center'; ctx.font = 'bold 16px sans-serif';
        for (let i = popups.length - 1; i >= 0; i--) {
            const p = popups[i]; p.life -= dt;
            if (p.life <= 0) { popups.splice(i, 1); continue; }
            const sx = p.screenSpace ? p.x : p.x - camX;
            const sy = p.screenSpace ? p.y : p.y - camY;
            ctx.globalAlpha = Math.min(1, p.life);
            ctx.fillStyle = p.color;
            ctx.fillText(p.text, sx, sy - (1.2 - p.life) * 25);
        }
        ctx.globalAlpha = 1;

        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
})();
