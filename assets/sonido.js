// Beat original y efectos. Todo se genera en el momento: no hay archivos de audio.
const SONIDO = (() => {
  const PULSO = 60 / 88; let ac, sale, ruido, sig = 0, paso = 0, base = 0, reloj = 0, suena = false; const oyen = [];
  const abrir = () => {
    try {
      if (!ac) {
        // en iPhone, que suene como música aunque el modo silencio esté puesto
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* no disponible */ }
        ac = new (window.AudioContext || window.webkitAudioContext)();
        const comp = ac.createDynamicsCompressor(); sale = ac.createGain(); sale.gain.value = 1.2; sale.connect(comp).connect(ac.destination);
        ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ac.state !== 'running') ac.resume();
    } catch (e) { ac = null; }
    return ac;
  };
  // en pantallas táctiles el audio recién se habilita al levantar el dedo
  for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => { if (ac && ac.state !== 'running') ac.resume(); }, { capture: true, passive: true });
  const env = (t, d, v, a = 0.004) => { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + d); g.connect(sale); return g; };
  const nota = (t, f, d, v, tipo, corte) => { const o = ac.createOscillator(), l = ac.createBiquadFilter(); o.type = tipo; o.frequency.value = f; l.frequency.value = corte; o.connect(l).connect(env(t, d, v, 0.012)); o.start(t); o.stop(t + d); };
  const bombo = (t) => { const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(62, t + 0.09); o.connect(env(t, 0.3, 0.75, 0.002)); o.start(t); o.stop(t + 0.3); };
  const soplo = (t, d, v, hz) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = ruido; f.type = 'highpass'; f.frequency.value = hz; s.connect(f).connect(env(t, d, v, 0.001)); s.start(t, Math.random() * 0.5); s.stop(t + d); };
  const ACORDES = [[220, 261.6, 329.6, 392], [146.8 * 2, 349.2, 440, 523.3], [174.6, 261.6, 329.6, 440], [164.8 * 2, 415.3, 493.9, 587.3]], BAJOS = [110, 146.8, 87.3, 82.4];
  const programar = () => {
    if (!suena || !ac || ac.state !== 'running') return;
    if (sig < ac.currentTime - 0.25) { sig = ac.currentTime + 0.06; base = sig; paso = 0; }
    while (sig < ac.currentTime + 0.25) {
      const p = paso % 16, k = Math.floor(paso / 16) % 4, t = sig;
      if ([0, 7, 10].includes(p)) bombo(t);
      if (p === 4 || p === 12) { soplo(t, 0.17, 0.42, 1300); nota(t, 190, 0.1, 0.25, 'triangle', 900); }
      if (p % 2 === 0) soplo(t, p === 14 ? 0.13 : 0.04, 0.12, 7000);
      if (p === 0 || p === 6) ACORDES[k].forEach((f) => nota(t, f, p ? 0.5 : 0.9, 0.085, 'triangle', 1500));
      if ([0, 3, 7, 10].includes(p)) nota(t, BAJOS[k] * (p === 10 ? 1.5 : 1), 0.32, 0.34, 'sawtooth', 420);
      paso++; sig += PULSO / 4 * (paso % 2 ? 1.16 : 0.84);
    }
  };
  const beat = (si) => { suena = si; clearInterval(reloj); if (si && abrir()) { sig = 0; reloj = setInterval(programar, 60); setTimeout(programar, 40); } else base = 0; oyen.forEach((f) => f(si)); };
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (suena) ac.resume(); });
  return {
    beat, abrir, get suena() { return suena; }, get estado() { return ac ? ac.state : 'cerrado'; }, get ac() { return ac; }, get sale() { return sale; }, alCambiar: (f) => oyen.push(f),
    enPulso: () => { if (!ac || !suena || !base) return false; const r = ((ac.currentTime - base) / PULSO) % 1; return r >= 0 && (r < 0.17 || r > 0.86); },
    toque: (f, d = 0.12, v = 0.2, tipo = 'triangle') => { if (abrir() && suena) nota(ac.currentTime, f, d, v, tipo, 6000); },
  };
})();
{
  const b = document.getElementById('beat'); SONIDO.alCambiar((si) => { b.setAttribute('aria-pressed', si); b.lastElementChild.textContent = si ? 'Parar el beat' : 'Poner el beat'; });
  b.onclick = () => SONIDO.beat(!SONIDO.suena);
}
