// Level flow: level progress badge & level-complete screen
(function () {
    const gameCanvas = document.querySelector('canvas');
    if (!gameCanvas) return;

    const MAX_LEVEL = 5;
    const GOAL = 12;                 // passengers to board in each level

    let level = 1, startTotal = 0, boardedTotal = 0;

    // container positioned directly over the game canvas
    const box = document.createElement('div');
    box.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:20;pointer-events:none;font-family:"Segoe UI",sans-serif;overflow:hidden;';
    gameCanvas.parentNode.appendChild(box);

    const badge = document.createElement('div');
    badge.id = 'level-flow-badge';
    badge.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);color:#cdd6e4;' +
        'font-weight:bold;font-size:13px;background:rgba(14,18,28,0.78);padding:3px 12px;border-radius:10px;' +
        'border:1px solid rgba(120,140,170,0.45);white-space:nowrap;display:none;';
    box.appendChild(badge);

    const screen = document.createElement('div');
    screen.style.cssText = 'position:absolute;inset:0;display:none;flex-direction:column;align-items:center;' +
        'justify-content:center;gap:10px;background:rgba(8,13,21,0.88);backdrop-filter:blur(5px);pointer-events:auto;text-align:center;color:#f4ecdc;z-index:40;';
    box.appendChild(screen);

    function sync() {
        const r = gameCanvas.getBoundingClientRect();
        const ch = gameCanvas.height || 720;
        badge.style.top = (70 * (r.height || ch) / ch) + 'px';
    }
    sync(); window.addEventListener('resize', sync);

    function updateBadge() {
        const done = Math.min(GOAL, Math.max(0, boardedTotal - startTotal));
        badge.textContent = 'Level ' + level + ' / ' + MAX_LEVEL + '   \u2022   Boarded ' + done + ' / ' + GOAL;
    }
    updateBadge();

    // Keep badge visibility strictly synced to window.gameState === 'playing'
    function syncBadgeVisibility() {
        const playing = window.gameState === 'playing';
        const show = playing && screen.style.display === 'none';
        badge.style.display = show ? 'block' : 'none';
        requestAnimationFrame(syncBadgeVisibility);
    }
    requestAnimationFrame(syncBadgeVisibility);

    function show(title, color, lines, buttonText, onClick) {
        screen.innerHTML = '';
        const h = document.createElement('div');
        h.textContent = title;
        h.style.cssText = 'font-size:38px;font-weight:bold;color:' + color + ';';
        screen.appendChild(h);
        for (const t of lines) {
            const p = document.createElement('div');
            p.textContent = t; p.style.cssText = 'font-size:18px;color:#d6dfea;';
            screen.appendChild(p);
        }
        const b = document.createElement('button');
        b.textContent = buttonText;
        b.style.cssText = 'margin-top:12px;padding:11px 26px;font-size:16px;font-weight:bold;border:none;' +
            'border-radius:10px;background:linear-gradient(180deg,#ecc26c,#c88d2c);color:#19130a;cursor:pointer;';
        b.addEventListener('click', onClick);
        screen.appendChild(b);
        screen.style.display = 'flex';
        badge.style.display = 'none';
        b.focus();
    }
    function hide() { screen.style.display = 'none'; }

    function scoreText() { return 'Score: ' + (window.scoring ? window.scoring.score : 0); }

    function restart() {
        hide();
        level = 1;
        startTotal = 0;
        boardedTotal = 0;
        updateBadge();
        if (window.__aeolianGame) {
            window.__aeolianGame.restartAll();
        }
        window.dispatchEvent(new CustomEvent('levelstart', { detail: { level } }));
    }

    function nextLevel() {
        level++;
        startTotal = boardedTotal;
        hide();
        updateBadge();
        if (window.activationCounter) window.activationCounter.reset();
        if (window.__aeolianGame) {
            window.__aeolianGame.setState('playing');
            window.__aeolianGame.canvas.focus();
        } else {
            window.gameState = 'playing';
        }
        window.dispatchEvent(new CustomEvent('levelstart', { detail: { level } }));
    }

    function levelComplete() {
        if (window.__aeolianGame) {
            window.__aeolianGame.setState('levelComplete');
        } else {
            window.gameState = 'levelComplete';
        }
        if (level >= MAX_LEVEL) {
            show('YOU WIN!', '#f2cf7e', ['All ' + MAX_LEVEL + ' levels cleared', scoreText()], 'Play Again', restart);
        } else {
            show('LEVEL ' + level + ' COMPLETE', '#5eead4', [scoreText(), 'Next: Level ' + (level + 1)],
                'Start Level ' + (level + 1), nextLevel);
        }
        window.dispatchEvent(new CustomEvent('levelcomplete', { detail: { level } }));
    }

    window.addEventListener('passengersboarded', (e) => {
        const d = e.detail || {};
        if (typeof d.total === 'number') boardedTotal = d.total;
        if (window.gameState !== 'playing') return;
        updateBadge();
        if (boardedTotal - startTotal >= GOAL) levelComplete();
    });

    // block flashing while level-complete screen is showing
    window.addEventListener('keydown', (e) => {
        if (window.gameState !== 'levelComplete') return;
        if (e.code === 'Space') { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);

    window.levelFlow = {
        get level() { return level; },
        get maxLevel() { return MAX_LEVEL; },
        get goal() { return GOAL; },
        get state() { return window.gameState; },
        retryLevel() {
            hide();
            startTotal = 0;
            boardedTotal = 0;
            updateBadge();
        },
        resetAll() {
            hide();
            level = 1;
            startTotal = 0;
            boardedTotal = 0;
            updateBadge();
        }
    };
    window.dispatchEvent(new CustomEvent('levelstart', { detail: { level } }));
})();
