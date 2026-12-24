// Los cinco temas de Tom. "s" es el fragmento oficial de Apple Music (30 segundos) y "m", el enlace al tema completo;
// "b", los golpes por minuto por si no se puede leer el audio; "c", el color de las ondas.
const FRAGMENTOS = 'https://audio-ssl.itunes.apple.com/itunes-assets/', DISCOS = 'https://music.apple.com/ar/album/';
const TEMAS = [
  { t: 'Bleed It Out', a: 'Linkin Park', s: 'AudioPreview221/v4/a1/89/a1/a189a115-e0b2-e2c9-5ab0-78a589d2ba3a/mzaf_15241073222732707744', m: 'bleed-it-out/1622310678?i=1622311179', b: 140, c: '#E84A5F' },
  { t: 'Demolición', a: 'Los Saicos', s: 'AudioPreview125/v4/88/82/7c/88827c1f-a92b-5415-963f-93947440b53f/mzaf_4522280079202316526', m: 'demolici%C3%B3n/361049542?i=361049926', b: 160, c: '#FF9468' },
  { t: 'La lanza', a: 'Babasónicos', s: 'AudioPreview221/v4/7b/41/d1/7b41d13d-a173-264b-9fef-9c6489991fec/mzaf_17032817035686297645', m: 'la-lanza/697183315?i=697184370', b: 91, c: '#99B898' },
  { t: 'Puesto', a: 'Babasónicos', s: 'AudioPreview211/v4/8f/dd/a8/8fdda87a-2bf0-affe-d61c-406746571419/mzaf_10518587824783510957', m: 'puesto/1443459458?i=1443460192', b: 120, c: '#FF847C' },
  { t: 'Amor de contramano', a: 'Los Gardelitos', s: 'AudioPreview211/v4/14/4c/ea/144cea7f-b11b-17cb-4f5c-5c4978e1ab82/mzaf_5992010137795679869', m: 'amor-de-contramano/1821281974?i=1821281980', b: 100, c: '#FECEA8' },
];
{
  const $ = (i) => document.getElementById(i), l = $('temas'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = 27, FPS = 30, audio = new Audio(); audio.preload = 'none'; let k = -1, sonando = false; const espectros = {};
  const estado = () => { [...l.querySelectorAll('button')].forEach((b, i) => b.setAttribute('aria-pressed', i === k)); if (sonando || SONIDO.suena) document.body.dataset.suena = 1; else delete document.body.dataset.suena; };
  // lee el tema y calcula qué frecuencias suenan en cada instante, para que las ondas lo sigan
  const leerTema = async (i) => {
    if (espectros[i]) return; espectros[i] = 'leyendo';
    try {
      const R = 11025, M = 512, d = await (await fetch(`${FRAGMENTOS}${TEMAS[i].s}.plus.aac.p.m4a`)).arrayBuffer(), x = (await new OfflineAudioContext(1, 1, R).decodeAudioData(d)).getChannelData(0), n = Math.floor((x.length - M) / R * FPS), S = new Float32Array(n * N);
      const re = new Float32Array(M), im = new Float32Array(M), borde = Array.from({ length: N + 1 }, (_, j) => Math.max(j + 2, Math.round(2 * Math.pow(100, j / N))));
      for (let f = 0; f < n; f++) {
        if (f % 60 === 59) await new Promise((r) => setTimeout(r));
        const o = Math.floor(f * R / FPS); for (let j = 0; j < M; j++) { let r = 0; for (let b = 0, y = j; b < 9; b++, y >>= 1) r = (r << 1) | (y & 1); re[r] = x[o + j] * (0.5 - 0.5 * Math.cos(2 * Math.PI * j / M)); im[r] = 0; }
        for (let h = 1; h < M; h *= 2) for (let a = 0; a < h; a++) { const w = -Math.PI * a / h, cr = Math.cos(w), ci = Math.sin(w); for (let p = a; p < M; p += h * 2) { const q = p + h, tr = re[q] * cr - im[q] * ci, ti = re[q] * ci + im[q] * cr; re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti; } }
        for (let b = 0; b < N; b++) { let e = 0; const A = borde[b], B = Math.max(A + 1, borde[b + 1]); for (let j = A; j < B; j++) e += re[j] * re[j] + im[j] * im[j]; S[f * N + b] = Math.log10(1e-4 + e / (B - A)); }
      }
      for (let b = 0; b < N; b++) { const v = Array.from({ length: n }, (_, f) => S[f * N + b]).sort((p, q) => p - q), lo = v[Math.floor(n * 0.08)], hi = v[Math.floor(n * 0.985)]; for (let f = 0; f < n; f++) S[f * N + b] = Math.max(0, Math.min(1, (S[f * N + b] - lo) / (hi - lo + 1e-6))); }
      espectros[i] = { S, n };
    } catch (e) { espectros[i] = null; }
  };
  const poner = (i) => {
    if (i === k) { if (audio.paused) audio.play().catch(() => {}); else audio.pause(); return; }
    k = i; if (SONIDO.suena) SONIDO.beat(false); const x = TEMAS[i];
    audio.src = `${FRAGMENTOS}${x.s}.plus.aac.p.m4a`; audio.play().catch(() => {}); leerTema(i);
    $('suena').innerHTML = `${x.t}, ${x.a}<br><a href="${DISCOS}${x.m}" target="_blank" rel="noopener">Tema completo en Apple Music</a>`; estado();
  };
  for (const e of ['play', 'playing', 'pause', 'ended', 'error']) audio.addEventListener(e, () => { sonando = !audio.paused && !audio.ended && !audio.error; if (sonando && SONIDO.suena) SONIDO.beat(false); estado(); });
  audio.addEventListener('ended', () => poner((k + 1) % TEMAS.length));
  l.innerHTML = TEMAS.map((x, i) => `<li><button aria-pressed="false"><b>${i + 1}</b><span>${x.t}<small>${x.a}</small></span></button></li>`).join('');
  [...l.querySelectorAll('button')].forEach((b, i) => { b.onclick = () => poner(i); });
  SONIDO.alCambiar((si) => { if (si) audio.pause(); estado(); });
  window.__rocola = { audio, espectros };

  // ondas: barras en espejo, los graves al centro
  const cv = $('ondas'), c = cv.getContext('2d'), alto = new Float32Array(N); let W = 0, H = 0, ve = false, id = 0, fase = 0, antes = 0;
  const dibujar = (ms) => {
    id = 0; const dt = Math.min(0.05, (ms - antes) / 1000 || 0), x = TEMAS[Math.max(0, k)], anda = sonando; antes = ms; fase += dt * x.b / 60;
    const golpe = Math.pow(1 - (fase % 1), 2.2), m = H * 0.43, paso = (W - 28) / N; c.clearRect(0, 0, W, H);
    const E = espectros[k], real = anda && E && E.S, cuadro = real ? Math.min(E.n - 1, Math.floor(audio.currentTime * FPS)) * N : 0;
    for (let i = 0; i < N; i++) {
      const d = Math.abs(i - (N - 1) / 2) / (N / 2), r = 0.5 + 0.5 * Math.sin(fase * (2.1 + (i * 7 % 5) * 0.7) + i * 1.9), lugar = Math.abs(i - 13) * 2 - (i < 13 ? 1 : 0), meta = real ? 0.05 + 1.12 * Math.pow(E.S[cuadro + Math.max(0, lugar)], 1.25) * (1 - d * 0.25) : anda ? (0.16 + 0.5 * r + 0.42 * golpe * (1 - d * 0.7)) * (1 - d * 0.35) : 0.07 + 0.1 * (1 - d) * (0.6 + 0.4 * Math.sin(ms / 900 + i * 0.5));
      alto[i] += (meta - alto[i]) * (quieto ? 1 : meta > alto[i] ? 0.6 : 0.2); const h = Math.max(5, alto[i] * H * 0.66), px = 14 + i * paso;
      c.fillStyle = k < 0 ? '#FECEA8' : i % 3 === 1 ? '#FECEA8' : x.c; c.beginPath(); c.roundRect(px + paso * 0.16, m - h / 2, paso * 0.68, h, paso * 0.34); c.fill();
    }
    if (ve && !quieto) id = requestAnimationFrame(dibujar);
  };
  const ro4 = new ResizeObserver(() => { const q = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * q; cv.height = H * q; c.setTransform(q, 0, 0, q, 0, 0); if (!id) id = requestAnimationFrame(dibujar); }); ro4.observe(cv);
  const io4 = new IntersectionObserver(([e]) => { ve = e.isIntersecting; if (ve && !id) id = requestAnimationFrame(dibujar); }, { rootMargin: '600px 0px' }); io4.observe(cv);
}
