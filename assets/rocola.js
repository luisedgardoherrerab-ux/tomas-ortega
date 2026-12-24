// Los cinco temas de Tom. "s" es el código del tema en Spotify; "b", los golpes por minuto para las ondas; "c", el color.
const TEMAS = [
  { t: 'Bleed It Out', a: 'Linkin Park', s: '0UFDKFqW2oGspYeYqo9wjA', b: 140, c: '#E84A5F' },
  { t: 'Demolición', a: 'Los Saicos', s: '3dTcwy3L3fOP0vm4Lz0zdD', b: 160, c: '#FF9468' },
  { t: 'La lanza', a: 'Babasónicos', s: '40PFDsokiYouQUg4oBY1WQ', b: 91, c: '#99B898' },
  { t: 'Puesto', a: 'Babasónicos', s: '5zpZUFF7YyPG90nkR88RYd', b: 120, c: '#FF847C' },
  { t: 'Amor de contramano', a: 'Los Gardelitos', s: '7JgwIV9KCu0CdpfBxPmjjV', b: 100, c: '#FECEA8' },
];
{
  const $ = (i) => document.getElementById(i), l = $('temas'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let k = -1, control = null, sonando = false, arranco = false, pedido = 0;
  const escribir = (h) => { $('suena').innerHTML = h; };
  const estado = () => { [...l.querySelectorAll('button')].forEach((b, i) => b.setAttribute('aria-pressed', i === k)); if (sonando || SONIDO.suena) document.body.dataset.suena = 1; else delete document.body.dataset.suena; };
  const enlace = () => { $('lector').hidden = true; if (k >= 0) escribir(`${TEMAS[k].t}<br><a href="https://open.spotify.com/track/${TEMAS[k].s}" target="_blank" rel="noopener">Escuchar en Spotify</a>`); };
  // el lector de Spotify se carga recién cuando alguien elige un tema
  const lector = () => new Promise((si, no) => {
    if (control) return si(control);
    window.onSpotifyIframeApiReady = (api) => api.createController($('spotify'), { uri: `spotify:track:${TEMAS[Math.max(0, k)].s}`, width: '100%', height: 80 }, (ct) => {
      ct.addListener('ready', () => { control = ct; si(ct); });
      ct.addListener('playback_update', (e) => {
        const { isPaused, position, duration } = e.data; sonando = !isPaused; if (sonando) { arranco = true; if (SONIDO.suena) SONIDO.beat(false); } estado();
        if (arranco && isPaused && duration && position >= duration - 600) { arranco = false; poner((k + 1) % TEMAS.length); }
      });
    });
    const s = document.createElement('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.onerror = no; document.body.append(s); setTimeout(no, 9000);
  });
  async function poner(i) {
    if (i === k && control) { control.togglePlay(); return; }
    const yo = ++pedido, nuevo = !control; k = i; arranco = false; if (SONIDO.suena) SONIDO.beat(false); escribir(`${TEMAS[i].t}, ${TEMAS[i].a}`); $('lector').hidden = false; estado();
    try { const ct = await lector(); if (yo !== pedido) return; if (!nuevo) ct.loadUri(`spotify:track:${TEMAS[i].s}`); ct.play(); } catch (e) { if (yo === pedido) enlace(); }
  }
  l.innerHTML = TEMAS.map((x, i) => `<li><button aria-pressed="false"><b>${i + 1}</b><span>${x.t}<small>${x.a}</small></span></button></li>`).join('');
  [...l.querySelectorAll('button')].forEach((b, i) => { b.onclick = () => poner(i); });
  SONIDO.alCambiar((si) => { if (si && control && sonando) control.pause(); estado(); });

  // ondas ilustradas: barras en espejo que laten con el tempo de cada tema
  const cv = $('ondas'), c = cv.getContext('2d'), N = 27, alto = new Float32Array(N); let W = 0, H = 0, ve = false, id = 0, fase = 0, antes = 0;
  const dibujar = (ms) => {
    id = 0; const dt = Math.min(0.05, (ms - antes) / 1000 || 0), x = TEMAS[Math.max(0, k)], anda = sonando; antes = ms; fase += dt * x.b / 60;
    const golpe = Math.pow(1 - (fase % 1), 2.2), m = H * 0.43, paso = (W - 28) / N; c.clearRect(0, 0, W, H);
    for (let i = 0; i < N; i++) {
      const d = Math.abs(i - (N - 1) / 2) / (N / 2), r = 0.5 + 0.5 * Math.sin(fase * (2.1 + (i * 7 % 5) * 0.7) + i * 1.9), meta = anda ? (0.16 + 0.5 * r + 0.42 * golpe * (1 - d * 0.7)) * (1 - d * 0.35) : 0.07 + 0.1 * (1 - d) * (0.6 + 0.4 * Math.sin(ms / 900 + i * 0.5));
      alto[i] += (meta - alto[i]) * (quieto ? 1 : 0.28); const h = Math.max(5, alto[i] * H * 0.66), px = 14 + i * paso;
      c.fillStyle = k < 0 ? '#FECEA8' : i % 3 === 1 ? '#FECEA8' : x.c; c.beginPath(); c.roundRect(px + paso * 0.16, m - h / 2, paso * 0.68, h, paso * 0.34); c.fill();
    }
    if (ve && !quieto) id = requestAnimationFrame(dibujar);
  };
  const ro4 = new ResizeObserver(() => { const q = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * q; cv.height = H * q; c.setTransform(q, 0, 0, q, 0, 0); if (!id) id = requestAnimationFrame(dibujar); }); ro4.observe(cv);
  const io4 = new IntersectionObserver(([e]) => { ve = e.isIntersecting; if (ve && !id) id = requestAnimationFrame(dibujar); }); io4.observe(cv);
}
