// Música original de la página (assets/tema.mp3) y efectos del juego.
const SONIDO = (() => {
  const PULSO = 60 / 88; let ac, sale, base = 0, suena = false; const oyen = [];
  const abrir = () => {
    try {
      if (!ac) {
        // en iPhone, que suene como música aunque el modo silencio esté puesto
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* no disponible */ }
        ac = new (window.AudioContext || window.webkitAudioContext)();
        const comp = ac.createDynamicsCompressor(); sale = ac.createGain(); sale.gain.value = 1.2; sale.connect(comp).connect(ac.destination);
      }
      if (ac.state !== 'running') ac.resume();
    } catch (e) { ac = null; }
    return ac;
  };
  // en pantallas táctiles el audio recién se habilita al levantar el dedo
  for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => { if (ac && ac.state !== 'running') ac.resume(); }, { capture: true, passive: true });
  const env = (t, d, v, a = 0.004) => { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + d); g.connect(sale); return g; };
  const nota = (t, f, d, v, tipo, corte) => { const o = ac.createOscillator(), l = ac.createBiquadFilter(); o.type = tipo; o.frequency.value = f; l.frequency.value = corte; o.connect(l).connect(env(t, d, v, 0.012)); o.start(t); o.stop(t + d); };
  // el tema: boom bap de 16 compases con un saxo improvisando. El archivo trae un compás de más al principio para que el bucle no se corte
  const COMPAS = PULSO * 4, LARGO = COMPAS * 16; let datos = null, tema = null, fuente = null, vol = null;
  const bajar = () => (datos = datos || fetch('assets/tema.mp3').then((r) => { if (!r.ok) throw r.status; return r.arrayBuffer(); }));
  const cortar = () => { if (!fuente) return; const t = ac.currentTime; vol.gain.setTargetAtTime(0, t, 0.06); fuente.stop(t + 0.35); fuente = null; base = 0; };
  const tocar = async () => {
    try { if (!tema) { const d = await bajar(); tema = tema || await ac.decodeAudioData(d.slice(0)); } } catch (e) { datos = null; if (suena) beat(false); return; }
    if (!suena || fuente) return;
    fuente = ac.createBufferSource(); vol = ac.createGain(); vol.gain.value = 0.8; fuente.buffer = tema; fuente.loop = true; fuente.loopStart = COMPAS + 0.05; fuente.loopEnd = COMPAS + 0.05 + LARGO;
    fuente.connect(vol).connect(ac.destination); base = ac.currentTime + 0.03; fuente.start(base, COMPAS);
  };
  const beat = (si) => { suena = si; if (si && abrir()) tocar(); else if (ac) cortar(); oyen.forEach((f) => f(si)); };
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (suena) ac.resume(); });
  return {
    beat, abrir, bajar, desde: () => (base ? Math.max(0, ac.currentTime - base) : 0), get suena() { return suena; }, get estado() { return ac ? ac.state : 'cerrado'; }, get ac() { return ac; }, get sale() { return sale; }, alCambiar: (f) => oyen.push(f),
    enPulso: () => { if (!ac || !suena || !base) return false; const r = ((ac.currentTime - base) / PULSO) % 1; return r >= 0 && (r < 0.17 || r > 0.86); },
    toque: (f, d = 0.12, v = 0.2, tipo = 'triangle') => { if (suena && abrir()) nota(ac.currentTime, f, d, v, tipo, 6000); },
  };
})();
{
  const b = document.getElementById('beat'); SONIDO.alCambiar((si) => { b.setAttribute('aria-pressed', si); b.lastElementChild.textContent = si ? 'Parar música' : 'Poner música'; });
  addEventListener('load', () => setTimeout(() => SONIDO.bajar().catch(() => {}), 1500));
  b.onclick = () => SONIDO.beat(!SONIDO.suena);
}
