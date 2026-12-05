// Sound effects for game events (Web Audio, no files needed). Press M to mute.
(function () {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    let ac = null, master = null, muted = false;

    function ensure() {
        if (!ac) {
            ac = new AC();
            master = ac.createGain();
            master.gain.value = 0.35;
            master.connect(ac.destination);
        }
        if (ac.state === 'suspended') ac.resume();
        return ac;
    }
    // browsers only allow sound after a click or key press
    ['keydown', 'pointerdown'].forEach(t => window.addEventListener(t, ensure, { passive: true }));

    function tone(freq, dur, type, vol, slideTo, delay) {
        if (muted || !ac) return;
        const t0 = ac.currentTime + (delay || 0);
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = type || 'sine';
        o.frequency.setValueAtTime(freq, t0);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(vol || 0.5, t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g); g.connect(master);
        o.start(t0); o.stop(t0 + dur + 0.05);
    }

    function whoosh(dur, fromHz, toHz, vol, delay) {
        if (muted || !ac) return;
        const t0 = ac.currentTime + (delay || 0);
        const len = Math.floor(ac.sampleRate * dur);
        const buf = ac.createBuffer(1, len, ac.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        const src = ac.createBufferSource(); src.buffer = buf;
        const f = ac.createBiquadFilter(); f.type = 'bandpass';
        f.frequency.setValueAtTime(fromHz, t0);
        f.frequency.exponentialRampToValueAtTime(toHz, t0 + dur);
        const g = ac.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(vol || 0.5, t0 + dur * 0.2);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        src.connect(f); f.connect(g); g.connect(master);
        src.start(t0); src.stop(t0 + dur + 0.05);
    }

    const SFX = {
        flash() { tone(1200, 0.12, 'square', 0.25, 500); },
        freeze() { tone(660, 0.18, 'sine', 0.5); tone(990, 0.28, 'sine', 0.5, null, 0.09); },
        miss() { tone(180, 0.30, 'sawtooth', 0.35, 90); },
        board() { [523, 659, 784].forEach((f, i) => tone(f, 0.12, 'triangle', 0.4, null, i * 0.07)); },
        reverse() { tone(300, 0.22, 'square', 0.25, 120); tone(120, 0.22, 'square', 0.25, 300, 0.22); },
        lullStart() { whoosh(1.4, 900, 120, 0.6); tone(140, 0.9, 'sine', 0.3, 60); },
        lullEnd() { whoosh(0.9, 150, 1200, 0.45); },
        levelStart() { tone(440, 0.10, 'triangle', 0.4); tone(660, 0.16, 'triangle', 0.4, null, 0.10); },
        levelDone() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.45, null, i * 0.13)); },
        gameOver() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.32, 'sawtooth', 0.3, null, i * 0.22)); }
    };
    window.sfx = SFX;

    window.addEventListener('shutterflash', () => SFX.flash());
    window.addEventListener('gearfrozen', () => SFX.freeze());
    window.addEventListener('gearmiss', () => SFX.miss());
    window.addEventListener('passengersboarded', () => SFX.board());
    window.addEventListener('conveyorsreversed', () => SFX.reverse());
    window.addEventListener('gustlull', (e) => {
        if (e.detail && e.detail.start) SFX.lullStart(); else SFX.lullEnd();
    });
    window.addEventListener('levelstart', () => SFX.levelStart());
    window.addEventListener('levelcomplete', () => SFX.levelDone());
    window.addEventListener('gameover', () => SFX.gameOver());

    // mute toggle
    const tag = document.createElement('div');
    tag.style.cssText = 'position:fixed;right:10px;bottom:8px;z-index:30;font:bold 12px sans-serif;' +
        'color:#cdd6e4;background:rgba(14,18,28,0.72);padding:3px 9px;border-radius:8px;' +
        'border:1px solid rgba(120,140,170,0.45);pointer-events:none;';
    function label() { tag.textContent = 'Sound: ' + (muted ? 'OFF' : 'ON') + '  (M)'; }
    label(); document.body.appendChild(tag);
    window.addEventListener('keydown', (e) => {
        if (e.code === 'KeyM') { muted = !muted; label(); }
    });
})();