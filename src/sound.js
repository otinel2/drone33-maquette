export function Sound(btn) { // hélices synthétisées, coupées par défaut
  let c, g, o = [], f, on = false; const E = ['Activer le son', 'Couper le son'];
  const init = () => { c = new (window.AudioContext || window.webkitAudioContext)(); g = c.createGain(); g.gain.value = 0; f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; f.connect(g); g.connect(c.destination);
    for (const [t, d, v] of [['sawtooth', 1, .3], ['sawtooth', 1.013, .3], ['triangle', 2.02, .25]]) { const x = c.createOscillator(), y = c.createGain(); x.type = t; y.gain.value = v; x.connect(y); y.connect(f); x.start(); o.push([x, d]); }
    const b = c.createBuffer(1, c.sampleRate, c.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const n = c.createBufferSource(); n.buffer = b; n.loop = true; const k = c.createGain(); k.gain.value = .16; n.connect(k); k.connect(f); n.start(); };
  btn.onclick = () => { if (!c) init(); on = !on; c.resume(); btn.textContent = E[+on]; btn.setAttribute('aria-pressed', on); if (!on) g.gain.setTargetAtTime(0, c.currentTime, .1); };
  document.addEventListener('visibilitychange', () => c && (document.hidden ? c.suspend() : on && c.resume()));
  return { set(s, v) { if (!on) return; const t = c.currentTime; g.gain.setTargetAtTime(.05 * s, t, .15); f.frequency.setTargetAtTime(500 + 900 * s + 500 * v, t, .15); o.forEach(([x, d]) => x.frequency.setTargetAtTime((60 + 95 * s + 40 * Math.min(1, v)) * d, t, .12)); },
    click() { if (!on) return; const x = c.createOscillator(), y = c.createGain(); x.frequency.value = 1400; y.gain.setValueAtTime(.12, c.currentTime); y.gain.exponentialRampToValueAtTime(.001, c.currentTime + .07); x.connect(y); y.connect(c.destination); x.start(); x.stop(c.currentTime + .08); } };
}
