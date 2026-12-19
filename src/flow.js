// Level flow: HUD level/boarding badge, Level Complete screen, and Level 5 Game Complete screen
(function () {
    const gameCanvas = document.querySelector('canvas');
    if (!gameCanvas) return;

    const box = document.createElement('div');
    box.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:20;pointer-events:none;font-family:"Segoe UI",sans-serif;overflow:hidden;';
    gameCanvas.parentNode.appendChild(box);

    const badge = document.createElement('div');
    badge.id = 'level-flow-badge';
    badge.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);color:#cdd6e4;' +
        'font-weight:bold;font-size:13px;background:rgba(14,18,28,0.82);padding:4px 14px;border-radius:10px;' +
        'border:1px solid rgba(217,164,65,0.42);white-space:nowrap;display:none;';
    box.appendChild(badge);

    const screen = document.createElement('div');
    screen.id = 'level-flow-screen';
    screen.style.cssText = 'position:absolute;inset:0;display:none;flex-direction:column;align-items:center;' +
        'justify-content:center;gap:10px;background:rgba(8,13,21,0.88);backdrop-filter:blur(6px);pointer-events:auto;text-align:center;color:#f4ecdc;z-index:45;padding:24px;';
    box.appendChild(screen);

    function getGame() { return window.__aeolianGame || null; }

    function sync() {
        const r = gameCanvas.getBoundingClientRect();
        const ch = gameCanvas.height || 720;
        badge.style.top = (70 * (r.height || ch) / ch) + 'px';
    }
    sync(); window.addEventListener('resize', sync);

    function updateBadge() {
        const g = getGame();
        const lvl = g ? g.currentLevel : 1;
        const maxLvl = g ? g.totalLevels : 5;
        const reqBoarded = g && g.level ? g.level.requiredBoarded : 12;
        const reqOrbs = g && g.level ? g.level.requiredOrbs : 8;
        const boarded = window.boarding ? window.boarding.count : 0;
        const orbs = g && g.level ? g.level.orbs.reduce((a, o) => a + (o.collected ? 1 : 0), 0) : 0;
        badge.textContent = 'Level ' + lvl + ' / ' + maxLvl + '   \u2022   Orbs ' + orbs + ' / ' + reqOrbs + '   \u2022   Boarded ' + boarded + ' / ' + reqBoarded;
    }

    function syncBadgeVisibility() {
        const playing = window.gameState === 'playing';
        const show = playing && screen.style.display === 'none';
        if (show) updateBadge();
        badge.style.display = show ? 'block' : 'none';
        requestAnimationFrame(syncBadgeVisibility);
    }
    requestAnimationFrame(syncBadgeVisibility);

    function showScreen(title, titleColor, diffLabel, lines, buttonText, onClick) {
        screen.innerHTML = '';

        const card = document.createElement('div');
        card.style.cssText = 'max-width:480px;width:100%;padding:26px 28px;border-radius:16px;' +
            'background:linear-gradient(180deg,rgba(24,34,48,0.97),rgba(14,21,31,0.98));' +
            'border:1px solid rgba(217,164,65,0.45);box-shadow:0 20px 50px rgba(0,0,0,0.6);' +
            'display:flex;flex-direction:column;align-items:center;gap:10px;';

        if (diffLabel) {
            const pill = document.createElement('div');
            pill.textContent = diffLabel;
            pill.style.cssText = 'font-size:12px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;' +
                'color:#5eead4;background:rgba(94,234,212,0.1);border:1px solid rgba(94,234,212,0.3);' +
                'padding:3px 12px;border-radius:999px;';
            card.appendChild(pill);
        }

        const h = document.createElement('div');
        h.textContent = title;
        h.style.cssText = 'font-size:32px;font-weight:800;color:' + titleColor + ';line-height:1.15;';
        card.appendChild(h);

        for (const t of lines) {
            const p = document.createElement('div');
            p.textContent = t;
            p.style.cssText = 'font-size:16px;color:#d6dfea;line-height:1.45;';
            card.appendChild(p);
        }

        const b = document.createElement('button');
        b.id = 'btn-flow-action';
        b.textContent = buttonText;
        b.style.cssText = 'margin-top:10px;padding:11px 28px;font-size:16px;font-weight:700;border:none;' +
            'border-radius:10px;background:linear-gradient(180deg,#ecc26c,#c88d2c);color:#19130a;cursor:pointer;' +
            'box-shadow:0 8px 20px rgba(200,141,44,0.32);';
        b.addEventListener('click', onClick);
        card.appendChild(b);

        screen.appendChild(card);
        screen.style.display = 'flex';
        badge.style.display = 'none';
        b.focus();
    }

    function hide() {
        screen.style.display = 'none';
    }

    window.addEventListener('levelstart', () => {
        hide();
        updateBadge();
    });

    window.addEventListener('levelcomplete', (e) => {
        const d = e.detail || {};
        const lvl = d.level || 1;
        const maxLvl = d.totalLevels || 5;
        const diff = d.difficulty || 'Easy';
        const name = d.name || '';
        const score = typeof d.score === 'number' ? d.score : (window.scoring ? window.scoring.score : 0);
        const best = window.highScore ? window.highScore.best : score;

        if (lvl >= maxLvl) {
            showScreen(
                'Game Complete',
                '#f2cf7e',
                'All ' + maxLvl + ' Levels Cleared • ' + diff,
                [
                    'You mastered every kinetic wind sculpture in Aeolian Foundry!',
                    'Final Score: ' + score + '   •   Best: ' + best
                ],
                'Play Again',
                () => {
                    hide();
                    const g = getGame();
                    if (g) g.restartAll();
                }
            );
        } else {
            const nextLvl = lvl + 1;
            const nextCfg = window.Aeolian && Aeolian.LEVELS ? Aeolian.LEVELS[nextLvl - 1] : null;
            const nextLabel = nextCfg ? ('Next: Level ' + nextLvl + ' — ' + nextCfg.name + ' (' + nextCfg.difficulty + ')') : ('Next: Level ' + nextLvl);
            showScreen(
                'LEVEL ' + lvl + ' COMPLETE',
                '#5eead4',
                name + ' • Difficulty: ' + diff,
                [
                    'Score: ' + score + '   •   Orbs: ' + (d.orbs || 0) + '/' + (d.totalOrbs || 0) + '   •   Boarded: ' + (d.boarded || 0) + '/' + (d.requiredBoarded || 0),
                    nextLabel
                ],
                'Start Level ' + nextLvl,
                () => {
                    hide();
                    const g = getGame();
                    if (g) g.nextLevel();
                }
            );
        }
    });

    window.addEventListener('keydown', (e) => {
        if (window.gameState !== 'levelComplete') return;
        if (e.code === 'Space') { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);

    window.levelFlow = {
        get level() { const g = getGame(); return g ? g.currentLevel : 1; },
        get maxLevel() { const g = getGame(); return g ? g.totalLevels : 5; },
        get goal() { const g = getGame(); return g && g.level ? g.level.requiredBoarded : 12; },
        get state() { return window.gameState; },
        hide,
        retryLevel() { hide(); updateBadge(); },
        resetAll() { hide(); updateBadge(); }
    };
})();
