// Boarding: when a gear freezes at a safe gap, nearby waiting passengers board it
(function () {
    const gameCanvas = document.querySelector('canvas');
    if (!gameCanvas) return;

    const fx = document.createElement('canvas');
    const ctx = fx.getContext('2d');
    fx.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:14;display:none;';
    gameCanvas.parentNode.appendChild(fx);
    function sync() {
        fx.width = gameCanvas.width; fx.height = gameCanvas.height;
    }
    sync(); window.addEventListener('resize', sync);

    const MAX_BOARD = 3;       // passengers that can board per freeze
    const DOCK_RANGE = 560;    // world px reach from dock to frozen gear
    const FLY_TIME = 0.6;      // seconds for a passenger to fly to the gear

    let boarded = 0;
    const flyers = [];         // passengers in flight (world coords)
    const popups = [];         // world coords

    function getGame() { return window.__aeolianGame || null; }

    window.boarding = {
        get count() { return boarded; },
        reset() { boarded = 0; flyers.length = 0; popups.length = 0; }
    };

    window.addEventListener('gearfrozen', (e) => {
        if (window.gameState !== 'playing') return;
        const m = e.detail && e.detail.mechanism;
        const g = getGame();
        if (!m || !g || !g.level) return;

        const docks = (g.level.passengerDocks || [])
            .map((d) => ({ dock: d, dist: Math.hypot(d.x - m.x, d.y - m.y) }))
            .filter((entry) => entry.dock.count > 0 && entry.dist <= DOCK_RANGE)
            .sort((a, b) => a.dist - b.dist);

        let remaining = MAX_BOARD;
        let takenTotal = 0;
        for (const entry of docks) {
            if (remaining <= 0) break;
            const taken = entry.dock.takeUpTo(remaining);
            for (let k = 0; k < taken; k++) {
                flyers.push({
                    x0: entry.dock.x - 10 + k * 10,
                    y0: entry.dock.y - 12,
                    x1: m.x,
                    y1: m.y,
                    t: 0
                });
            }
            remaining -= taken;
            takenTotal += taken;
        }

        const topY = m.y - (m.radius || 60) - 44;
        if (takenTotal > 0) {
            boarded += takenTotal;
            popups.push({ x: m.x, y: topY, text: '+' + takenTotal + ' boarded', life: 1.2 });
            window.dispatchEvent(new CustomEvent('passengersboarded', {
                detail: { count: takenTotal, total: boarded, mechanism: m }
            }));
        } else {
            popups.push({ x: m.x, y: topY, text: 'No passengers nearby!', life: 1.0, miss: true });
        }
    });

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

        const g = getGame();
        const camX = g ? g.camX : 0;
        const camY = g ? g.camY : 0;

        ctx.clearRect(0, 0, fx.width, fx.height);

        // passengers flying to the gear
        ctx.fillStyle = '#ffd166';
        for (let i = flyers.length - 1; i >= 0; i--) {
            const f = flyers[i]; f.t += dt / FLY_TIME;
            if (f.t >= 1) { flyers.splice(i, 1); continue; }
            const wx = f.x0 + (f.x1 - f.x0) * f.t;
            const wy = f.y0 + (f.y1 - f.y0) * f.t - Math.sin(f.t * Math.PI) * 44;
            ctx.beginPath();
            ctx.arc(wx - camX, wy - camY, 6 * (1 - f.t * 0.4), 0, Math.PI * 2);
            ctx.fill();
        }

        // popups
        ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center';
        for (let i = popups.length - 1; i >= 0; i--) {
            const p = popups[i]; p.life -= dt;
            if (p.life <= 0) { popups.splice(i, 1); continue; }
            ctx.globalAlpha = Math.min(1, p.life);
            ctx.fillStyle = p.miss ? '#ff6b6b' : '#7CFC9A';
            ctx.fillText(p.text, p.x - camX, p.y - camY - (1.2 - p.life) * 25);
        }
        ctx.globalAlpha = 1;

        // counter, top left under the wind bar
        ctx.textAlign = 'left'; ctx.font = 'bold 14px sans-serif';
        ctx.fillStyle = '#cdd6e4';
        ctx.fillText('Boarded: ' + boarded, 20, 66);

        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
})();
