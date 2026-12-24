// Portada: tomas de Tom trabajando, cuadro por cuadro, con cortes en el pulso de la música.
{
  const cv = document.getElementById('tomas'), c = cv.getContext('2d'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // n: cuántos cuadros; x: hacia qué lado mira el encuadre (0 izquierda, 1 derecha); vel: cuadros por segundo
  const TOMAS = [{ n: 7, x: 0.35, vel: 9 }, { n: 8, x: 0.95, vel: 9 }, { n: 7, x: 0.6, vel: 8 }, { n: 8, x: 0.4, vel: 11 }, { n: 6, x: 0.2, vel: 9 }].map((t, i) => { const im = new Image(); im.src = `assets/toma${i + 1}.webp`; im.onload = () => { t.lista = true; dibujar(performance.now()); }; return { ...t, im, get ok() { return im.complete && im.naturalWidth; } }; });
  // [luces, sombras]
  const TINTAS = [['#FECEA8', '#2A363B'], ['#ffb3ad', '#5a1f33'], ['#d3e3cf', '#2A363B'], ['#ffb79a', '#1f3f45'], ['#ffd9c4', '#2A363B']];
  const CORTE = 60 / 88 * 2; let W = 0, H = 0, ve = true, id = 0, adelanto = 0;
  const medir = () => { const q = Math.min(devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * q; cv.height = H * q; c.setTransform(q, 0, 0, q, 0, 0); };
  function dibujar(ms) {
    if (!W) return; const P = W > 760 ? 3 : 1, w = W / P, base = SONIDO.suena && SONIDO.desde() ? SONIDO.desde() : ms / 1000;
    for (let i = 0; i < P; i++) {
      const s = base + adelanto + i * CORTE / P, k = Math.floor(s / CORTE), T = TOMAS[(k * (P === 3 ? 3 : 1) + i * 4) % 5]; if (!T.ok) continue;
      const f = Math.floor((s % CORTE) * T.vel), v = f % (2 * T.n - 2), j = v < T.n ? v : 2 * T.n - 2 - v, z = 1.03 + (s % CORTE) * 0.035;
      const e = Math.max(w / 512, H / 640) * z, sw = w / e, sh = H / e, sx = (512 - sw) * T.x, sy = (640 - sh) * 0.3, [luz, som] = TINTAS[(k + i) % 5];
      c.save(); c.beginPath(); c.rect(i * w, 0, w + 1, H); c.clip(); c.drawImage(T.im, (j % 4) * 512 + sx, Math.floor(j / 4) * 640 + sy, sw, sh, i * w, 0, w + 1, H);
      c.globalCompositeOperation = 'multiply'; c.fillStyle = luz; c.fillRect(i * w, 0, w + 1, H); c.globalCompositeOperation = 'lighten'; c.fillStyle = som; c.fillRect(i * w, 0, w + 1, H); c.restore();
    }
  }
  const andar = (ms) => { id = 0; dibujar(ms); if (ve && !quieto) id = requestAnimationFrame(andar); };
  const ro3 = new ResizeObserver(() => { medir(); if (!id) id = requestAnimationFrame(andar); }); ro3.observe(cv);
  const io3 = new IntersectionObserver(([e]) => { ve = e.isIntersecting; document.body.classList.toggle('abajo', !ve); if (ve && !id) id = requestAnimationFrame(andar); }); io3.observe(cv);
  cv.onclick = () => { adelanto += CORTE; if (quieto) dibujar(performance.now()); }; // tocar la imagen pasa a la toma siguiente
}
