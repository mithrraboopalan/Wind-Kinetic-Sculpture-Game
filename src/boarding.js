// Boarding: when a gear freezes at a safe gap, nearby passengers on the belts board it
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
    const FLY_TIME = 0.6;      // seconds for a passenger to fly to the gear

    let boarded = 0;
    const flyers = [];         // passengers in flight
    const popups = [];

    window.boarding = {
        get count() { return boarded; },
        reset() { boarded = 0; flyers.length = 0; popups.length = 0; }
    };

    window.addEventListener('gearfrozen', (e) => {
        if (window.gameState !== 'playing') return;
        const m = e.detail && e.detail.mechanism;
        const sys = window.conveyorSystem;
        if (!m || !sys) return;

        // collect every passenger on every belt, closest to the gear first
        const all = [];
        for (const b of sys.belts) {
            for (const p of b.passengers) all.push({ b, p, d: Math.abs(p.x - m.x) });
        }
        all.sort((a, b) => a.d - b.d);
        const chosen = all.slice(0, MAX_BOARD);

        for (const c of chosen) {
            const i = c.b.passengers.indexOf(c.p);
            if (i >= 0) c.b.passengers.splice(i, 1);
            flyers.push({ x0: c.p.x, y0: c.b.y - 6, x1: m.x, y1: m.y, t: 0 });
        }

        if (chosen.length > 0) {
            boarded += chosen.length;
            popups.push({ x: m.x, y: m.y - 80, text: '+' + chosen.length + ' boarded', life: 1.2 });
            window.dispatchEvent(new CustomEvent('passengersboarded', {
                detail: { count: chosen.length, total: boarded, mechanism: m }
            }));
        } else {
            popups.push({ x: m.x, y: m.y - 80, text: 'No passengers!', life: 1.0, miss: true });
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

        ctx.clearRect(0, 0, fx.width, fx.height);

        // passengers flying to the gear
        ctx.fillStyle = '#ffd166';
        for (let i = flyers.length - 1; i >= 0; i--) {
            const f = flyers[i]; f.t += dt / FLY_TIME;
            if (f.t >= 1) { flyers.splice(i, 1); continue; }
            const x = f.x0 + (f.x1 - f.x0) * f.t;
            const y = f.y0 + (f.y1 - f.y0) * f.t - Math.sin(f.t * Math.PI) * 40;   // little arc
            ctx.beginPath(); ctx.arc(x, y, 6 * (1 - f.t * 0.4), 0, Math.PI * 2); ctx.fill();
        }

        // popups
        ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center';
        for (let i = popups.length - 1; i >= 0; i--) {
            const p = popups[i]; p.life -= dt;
            if (p.life <= 0) { popups.splice(i, 1); continue; }
            ctx.globalAlpha = Math.min(1, p.life);
            ctx.fillStyle = p.miss ? '#ff6b6b' : '#7CFC9A';
            ctx.fillText(p.text, p.x, p.y - (1.2 - p.life) * 25);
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
