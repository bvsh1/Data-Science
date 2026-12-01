// =============================================================================
// SISTEMA DE AUDIO Y ALERTAS SONORAS (Web Audio API)
// =============================================================================

let soundAlertEnabled = false;
let audioCtx = null;

function playAlertBeep(freq = 660, duration = 0.15) {
    if (!soundAlertEnabled) return;
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    } catch(e) {}
}

function initSoundControls() {
    const btn = document.getElementById('sound-toggle-btn');
    if (!btn) return;
    btn.addEventListener('click', () => {
        soundAlertEnabled = !soundAlertEnabled;
        const icon = document.getElementById('sound-icon');
        const label = document.getElementById('sound-label');
        if (soundAlertEnabled) {
            icon.setAttribute('data-lucide', 'volume-2');
            icon.className = 'w-3.5 h-3.5 text-cyan-400';
            label.innerText = 'Sonido ON';
            playAlertBeep(440, 0.1);
        } else {
            icon.setAttribute('data-lucide', 'volume-x');
            icon.className = 'w-3.5 h-3.5 text-slate-500';
            label.innerText = 'Sonido OFF';
        }
        if (window.lucide) lucide.createIcons();
    });
}
