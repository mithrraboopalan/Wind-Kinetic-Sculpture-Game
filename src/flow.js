// Level flow: level complete, win and game over screens
(function () {
    const gameCanvas = document.querySelector('canvas');
    if (!gameCanvas) return;

    const MAX_LEVEL = 5;
    const GOAL = 12;                 // passengers to board in each level

    let level = 1, startTotal = 0, boardedTotal = 0;
    let state = 'playing';           // playing | levelcomplete | gameover | win

    // container positioned exactly over the game canvas
    const box = document.createElement('div');
    box.style.cssText = 'position:absolute;z-index:20;pointer-events:none;font-family:sans-serif;overflow:hidden;';
    gameCanvas.parentNode.appendChild(box);

    const badge = document.createElement('div');
    badge.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);color:#cdd6e4;' +
        'font-weight:bold;font-size:13px;background:rgba(14,18,28,0.72);padding:3px 12px;border-radius:10px;' +
        'border:1px solid rgba(120,140,170,0.45);white-space:nowrap;';
    box.appendChild(badge);

    const screen = document.createElement('div');
    screen.style.cssText = 'position:absolute;inset:0;display:none;flex-direction:column;align-items:center;' +
        'justify-content:center;gap:10px;background:rgba(5,8,14,0.85);pointer-events:auto;text-align:center;color:#fff;';
    box.appendChild(screen);

    function sync() {
        const r = gameCanvas.getBoundingClientRect();
        box.style.left = (r.left + window.scrollX) + 'px';
        box.style.top = (r.top + window.scrollY) + 'px';
        box.style.width = r.width + 'px';
        box.style.height = r.height + 'px';
        badge.style.top = (70 * r.height / (gameCanvas.height || r.height)) + 'px';
    }
    sync(); window.addEventListener('resize', sync);

    function updateBadge() {
        const done = Math.min(GOAL, boardedTotal - startTotal);
        badge.textContent = 'Level ' + level + ' / ' + MAX_LEVEL + '   \u2022   Boarded ' + done + ' / ' + GOAL;
    }
    updateBadge();

    function show(title, color, lines, buttonText, onClick) {
        screen.innerHTML = '';
        const h = document.createElement('div');
        h.textContent = title;
        h.style.cssText = 'font-size:40px;font-weight:bold;color:' + color + ';';
        screen.appendChild(h);
        for (const t of lines) {
            const p = document.createElement('div');
            p.textContent = t; p.style.cssText = 'font-size:18px;color:#cdd6e4;';
            screen.appendChild(p);
        }
        const b = document.createElement('button');
        b.textContent = buttonText;
        b.style.cssText = 'margin-top:12px;padding:10px 26px;font-size:18px;font-weight:bold;border:none;' +
            'border-radius:8px;background:#7CFC9A;color:#10202a;cursor:pointer;';
        b.addEventListener('click', onClick);
        screen.appendChild(b);
        screen.style.display = 'flex';
        badge.style.display = 'none';
        b.focus();
    }
    function hide() { screen.style.display = 'none'; badge.style.display = 'block'; }

    function scoreText() { return 'Score: ' + (window.scoring ? window.scoring.score : 0); }

    function restart() { window.location.reload(); }

    function nextLevel() {
        level++;
        startTotal = boardedTotal;
        state = 'playing';
        hide(); updateBadge();
        if (window.activationCounter) window.activationCounter.reset();
        if (window.game && typeof window.game.nextLevel === 'function') window.game.nextLevel();
        window.dispatchEvent(new CustomEvent('levelstart', { detail: { level } }));
    }

    function levelComplete() {
        if (level >= MAX_LEVEL) {
            state = 'win';
            show('YOU WIN!', '#ffd166', ['All ' + MAX_LEVEL + ' levels cleared', scoreText()], 'Play again', restart);
        } else {
            state = 'levelcomplete';
            show('LEVEL ' + level + ' COMPLETE', '#7CFC9A', [scoreText(), 'Next: level ' + (level + 1)],
                'Start level ' + (level + 1), nextLevel);
        }
        window.dispatchEvent(new CustomEvent('levelcomplete', { detail: { level } }));
    }

    window.addEventListener('passengersboarded', (e) => {
        const d = e.detail || {};
        if (typeof d.total === 'number') boardedTotal = d.total;
        if (state !== 'playing') return;
        updateBadge();
        if (boardedTotal - startTotal >= GOAL) levelComplete();
    });

    window.addEventListener('gameover', () => {
        if (state === 'gameover') return;
        state = 'gameover';
        show('GAME OVER', '#ff6b6b', [scoreText(), 'Reached level ' + level + ' of ' + MAX_LEVEL],
            'Play again', restart);
    });

    // block flashing while a screen is showing (capture phase runs before the game's own listeners)
    window.addEventListener('keydown', (e) => {
        if (state === 'playing') return;
        if (e.code === 'Space') { e.preventDefault(); e.stopImmediatePropagation(); }
        if (e.code === 'KeyR' && state === 'gameover') restart();
    }, true);

    window.levelFlow = {
        get level() { return level; },
        get maxLevel() { return MAX_LEVEL; },
        get goal() { return GOAL; },
        get state() { return state; }
    };
    window.dispatchEvent(new CustomEvent('levelstart', { detail: { level } }));
})();