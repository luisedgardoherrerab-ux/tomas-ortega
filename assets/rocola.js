// Los cinco temas de Tom. "v" es el código del video de YouTube.
const TEMAS = [
  { t: 'Bleed It Out', a: 'Linkin Park', v: 'OnuuYcqhzCE' },
  { t: 'Demolición', a: 'Los Saicos', v: 'HGa4DqpK42k' },
  { t: 'La lanza', a: 'Babasónicos', v: 'Lrn8XIU1xqM' },
  { t: 'Puesto', a: 'Babasónicos', v: 'k1_5m8wmodM' },
  { t: 'Amor de contramano', a: 'Los Gardelitos', v: 'VJHV19A2Q_4' },
];
{
  const p = document.getElementById('pantalla'), l = document.getElementById('temas'); let k = -1;
  const marcar = () => { [...l.querySelectorAll('button')].forEach((b, i) => b.setAttribute('aria-pressed', i === k)); if (k >= 0 || SONIDO.suena) document.body.dataset.suena = 1; else delete document.body.dataset.suena; };
  const parar = () => { k = -1; p.innerHTML = '<p>Elegí un tema</p>'; marcar(); };
  const aviso = () => { if (k < 0) return; const x = TEMAS[k]; p.innerHTML = `<p>«${x.t}» no puede sonar en esta vista previa.<br><a href="https://www.youtube.com/watch?v=${x.v}" target="_blank" rel="noopener">Escuchar en YouTube</a></p>`; k = -1; if (!SONIDO.suena) delete document.body.dataset.suena; };
  const poner = (i) => {
    if (i === k) return parar(); if (SONIDO.suena) SONIDO.beat(false); k = i;
    p.innerHTML = `<iframe title="${TEMAS[i].t}, ${TEMAS[i].a}" src="https://www.youtube-nocookie.com/embed/${TEMAS[i].v}?autoplay=1&playsinline=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`; marcar();
  };
  // donde no se permiten videos incrustados, queda el enlace
  document.addEventListener('securitypolicyviolation', (e) => { if (/youtube/.test(e.blockedURI)) aviso(); });
  l.innerHTML = TEMAS.map((x, i) => `<li><button aria-pressed="false"><b>${i + 1}</b><span>${x.t}<small>${x.a}</small></span></button></li>`).join('');
  [...l.querySelectorAll('button')].forEach((b, i) => { b.onclick = () => poner(i); });
  SONIDO.alCambiar((si) => { if (si && k >= 0) parar(); else marcar(); });
}
