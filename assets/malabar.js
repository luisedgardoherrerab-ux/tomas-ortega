// Flair: Tom juega solo; al jugar, los vasos los mantiene quien visita.
{
  const $ = (i) => document.getElementById(i), cv = $('juego'), c1 = cv.getContext('2d'), tapa = $('inicio');
  const C = { s: '#99B898', d: '#FECEA8', k: '#FF847C', r: '#E84A5F', n: '#2A363B', b: '#1d272b' };
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let c = c1, W = 0, H = 0, u = 1, suelo = 0, modo = 'solo', cosas = [], trozos = [], puntos = 0, vidas = 3, atajadas = 0, cuenta = {}, shake = 0, barra = 0, antes = null, venia = false, visible = true, avisoT, ult = 0, reloj = 0;
  const manos = [{ x: 0, y: 0 }, { x: 0, y: 0 }];

  const rr = (x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const poli = (f, ...p) => { c.fillStyle = f; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
  const circ = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const botella = (f, e) => { rr(-15, -14, 30, 54, 6, f); poli(f, [-15, -8], [-6, -26], [6, -26], [15, -8]); rr(-6, -44, 12, 22, 2, f); rr(-7, -48, 14, 9, 2, C.r); rr(-15, 2, 30, 22, 0, e); rr(9, -8, 3, 44, 2, '#ffffff55'); };
  const TIPOS = {
    coctelera: () => { poli(C.d, [-21, -8], [21, -8], [15, 44], [-15, 44]); poli(C.b, [8, -8], [21, -8], [15, 44], [7, 44]); poli(C.d, [-17, -12], [-11, -40], [11, -40], [17, -12]); poli(C.b, [6, -12], [4, -40], [11, -40], [17, -12]); rr(-23, -13, 46, 7, 3, C.n); },
    vaso: () => { poli('#ffffff8c', [-20, -26], [20, -26], [15, 28], [-15, 28]); poli(C.r, [-18, -6], [18, -6], [14, 23], [-14, 23]); rr(-9, -14, 15, 15, 3, '#ffffffb8'); c.strokeStyle = C.n; c.lineWidth = 3; c.beginPath(); c.moveTo(-20, -26); c.lineTo(-15, 28); c.lineTo(15, 28); c.lineTo(20, -26); c.stroke(); },
    gin: () => botella(C.k, C.d), fernet: () => botella(C.b, C.d),
    lima: () => { circ(0, 0, 23, '#4f7a5b'); circ(0, 0, 18.5, '#e6f0cf'); for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * Math.PI / 3); poli('#8fb573', [0, -3], [6.5, -15], [-6.5, -15]); c.restore(); } },
    naranja: () => { circ(0, 0, 25, C.r); circ(0, 0, 20.5, C.d); for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4); poli(C.k, [0, -3], [5.5, -17], [-5.5, -17]); c.restore(); } },
  };
  const ORDEN = ['coctelera', 'vaso', 'gin', 'naranja', 'fernet', 'lima'];

  const medir = () => {
    const q = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * q; cv.height = H * q; c.setTransform(q, 0, 0, q, 0, 0);
    suelo = H - 128; u = Math.min(W / 400, H / 720, 1.35);
    if (modo === 'solo') repartir(3);
  };
  const G = () => H * 1.05 * (modo === 'juego' ? Math.min(1.7, 0.95 + atajadas * 0.012) : 2.5);
  const lado = (s) => W / 2 + s * 118 * u;
  const lanzar = (o, x, alto) => { const g = G(), y1 = suelo - 90 * u; o.vy = -Math.sqrt(2 * g * Math.max(40, o.y - alto)); const t = -o.vy / g + Math.sqrt(2 * Math.max(10, y1 - alto) / g); o.vx = (x - o.x) / t; o.vr = (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 6); };
  function repartir(n) {
    cosas = ORDEN.slice(0, n).map((t, i) => ({ t, x: lado(i % 2 ? 1 : -1), y: suelo - 90 * u, a: 0, vx: 0, vy: 0, vr: 0, espera: i * 0.27, s: i % 2 ? 1 : -1 }));
    if (quieto) cosas.forEach((o, i) => { o.x = W / 2 + (i - 1) * 105 * u; o.y = suelo - (i === 1 ? 420 : 300) * u; o.a = (i - 1) * 0.4; });
  }

  const tono = (f, d = 0.12, v = 0.05, tipo) => SONIDO.toque(f, d, v * 4, tipo);
  const enPulso = SONIDO.enPulso;
  const decir = (t, ms = 1300) => { $('aviso').textContent = t; clearTimeout(avisoT); avisoT = setTimeout(() => { $('aviso').textContent = ''; }, ms); };
  const pintar = () => { $('puntos').textContent = puntos; $('vasos').textContent = vidas === 1 ? 'Queda 1 vida' : `Quedan ${vidas} vidas`; };

  const sumar = () => { const t = ORDEN[cosas.length % ORDEN.length], x = W * (0.3 + Math.random() * 0.4); cosas.push({ t, x, y: -40, a: 0, vx: 0, vy: 0, vr: 2, s: 1 }); };
  const atajar = (o) => {
    const limite = o.y > suelo - 95 * u; atajadas++; const ritmo = enPulso(); puntos += limite || ritmo ? 20 : 10; cuenta[o.t] = (cuenta[o.t] || 0) + 1;
    lanzar(o, W * (0.18 + Math.random() * 0.64), H * (0.1 + Math.random() * 0.12)); o.toque = 0.18;
    const m = o.x < W / 2 ? 0 : 1; manos[m].x = o.x; manos[m].y = o.y + 20;
    tono(620 + (atajadas % 8) * 90); if (ritmo) decir('¡A tiempo!', 600); else if (limite) decir('¡Al límite!', 700);
    pintar();
    if (atajadas % 12 === 0) { shake = 3.6; barra = 0; antes = null; decir('¡Shake! Frotá la pantalla', 3400); } else if (atajadas % 7 === 0 && cosas.length < 5) { sumar(); decir(['Va otro', 'Ahí te paso uno más', 'Tomá, experimentá'][cosas.length % 3]); }
  };
  const agitar = (n) => { barra = Math.min(1, barra + n); if (Math.random() < 0.25) tono(180 + Math.random() * 120, 0.05, 0.05, 'square'); };
  const romper = (o) => {
    vidas--; tono(1900, 0.25, 0.05); tono(2600, 0.18, 0.04); pintar();
    for (let i = 0; i < 12; i++) trozos.push({ x: o.x, y: suelo - 6, vx: (Math.random() - 0.5) * 380, vy: -Math.random() * 380, v: 0.8, f: [C.d, C.r, C.k][i % 3] });
    if (vidas <= 0) return terminar();
    decir(vidas === 2 ? 'Tranqui, vasos sobran' : 'Eso era parte del show'); o.x = W * (0.3 + Math.random() * 0.4); o.y = -60; o.vx = 0; o.vy = 0;
  };

  const LLEVA = { gin: 'gin', fernet: 'un chorrito de fernet', lima: 'jugo de lima', naranja: 'piel de naranja', vaso: 'hielo hasta arriba', coctelera: 'un shake larguísimo' };
  const NOMBRES = { gin: ['Callejón', 'Vereda', 'Madrugada'], fernet: ['Fernet', 'Eclipse', 'Medianoche'], lima: ['Rayo Verde', 'Chicharra', 'Limón Ajeno'], naranja: ['Amanecer', 'Incendio', 'Domingo'], vaso: ['Flair', 'Equilibrio', 'Hielo'], coctelera: ['Terremoto', 'Boom Bap', 'Trueno'] };
  const APODOS = ['con Resaca', 'sin Permiso', 'Remix', 'de Contrabando', 'para Dos', 'Desafinado'];
  const CUENTOS = ['Lo pidió alguien que entró solo a esperar que parara la lluvia. No llovía.', 'Salió de un error que nadie quiso confesar. A la tercera ronda ya era receta.', 'Se sirve cuando el DJ dice «la última» y todos saben que faltan cuatro.', 'Alguien lo tiró de la barra sin querer. El que quedó en el fondo del vaso estaba mejor.', 'Se inventó con la mano izquierda, porque la derecha estaba ocupada con otro vaso.'];
  const azar = (a) => a[Math.floor(Math.random() * a.length)];
  function terminar() {
    modo = 'fin'; const top = Object.keys(cuenta).sort((a, b) => cuenta[b] - cuenta[a]).slice(0, 3); if (!top.length) top.push('vaso');
    let mejor = 0; try { mejor = +localStorage.getItem('tom-mejor') || 0; localStorage.setItem('tom-mejor', Math.max(mejor, puntos)); } catch (e) { /* sin memoria */ }
    $('f-puntos').textContent = `${puntos} puntos y ${atajadas} atajadas.${mejor ? (puntos > mejor ? ' Tu mejor ronda.' : ` Tu mejor ronda: ${mejor}.`) : ''}`;
    $('f-nombre').textContent = `${azar(NOMBRES[top[0]])} ${azar(APODOS)}`;
    const l = top.map((t) => LLEVA[t]).join(', '); $('f-lleva').textContent = `Lleva ${l}.`; $('f-cuento').textContent = azar(CUENTOS);
    $('aviso').textContent = ''; $('final').hidden = false; $('marcador').hidden = true; $('f-nombre').focus({ preventScroll: true });
  }
  const empezar = () => {
    modo = 'juego'; puntos = atajadas = shake = 0; vidas = 3; cuenta = {}; trozos = []; tapa.classList.add('jugando'); $('final').hidden = true; $('marcador').hidden = false; tapa.scrollIntoView({ behavior: 'instant' }); pintar();
    cosas = ['coctelera', 'vaso'].map((t, i) => ({ t, x: W * (0.35 + i * 0.3), y: -30 - i * H * 0.42, a: 0, vx: 0, vy: 0, vr: 3, s: 1 })); if (!tapa.dataset.sigue) venia = SONIDO.suena; tapa.dataset.sigue = 1; SONIDO.beat(true); decir('Tocalos antes de que caigan. A tiempo valen doble', 2800); $('jugar').blur(); arrancar();
  };
  const salir = () => { modo = 'solo'; delete tapa.dataset.sigue; if (!venia) SONIDO.beat(false); shake = 0; tapa.classList.remove('jugando'); $('final').hidden = true; $('marcador').hidden = true; $('aviso').textContent = ''; repartir(3); arrancar(); $('jugar').focus({ preventScroll: true }); };
  $('jugar').onclick = $('otra').onclick = empezar; $('cerrar').onclick = $('salir').onclick = salir;
  $('sonido').onclick = () => SONIDO.beat(!SONIDO.suena); SONIDO.alCambiar((si) => { $('sonido').textContent = `Sonido: ${si ? 'sí' : 'no'}`; $('sonido').setAttribute('aria-pressed', si); });
  cv.addEventListener('pointerdown', (e) => {
    if (modo !== 'juego') return; if (shake > 0) { antes = [e.offsetX, e.offsetY]; agitar(0.04); return; }
    const r = 66 * Math.max(u, 0.85); let m = null, d = r;
    cosas.forEach((o) => { const k = Math.hypot(o.x - e.offsetX, o.y - e.offsetY); if (k < d && o.vy > -60) { d = k; m = o; } }); if (m) atajar(m);
  });
  cv.addEventListener('pointermove', (e) => { if (shake <= 0) return; if (antes) agitar(Math.hypot(e.offsetX - antes[0], e.offsetY - antes[1]) / 3800); antes = [e.offsetX, e.offsetY]; });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modo !== 'solo') return salir();
    if (modo !== 'juego' || e.key !== ' ' || e.target.tagName === 'BUTTON') return; e.preventDefault(); if (shake > 0) return agitar(0.06);
    const o = cosas.filter((x) => x.vy > 0 && x.y > H * 0.4).sort((a, b) => b.y - a.y)[0]; if (o) atajar(o);
  });

  const mover = (dt) => {
    reloj += dt; const g = G();
    trozos = trozos.filter((t) => (t.v -= dt) > 0); trozos.forEach((t) => { t.vy += 900 * dt; t.x += t.vx * dt; t.y += t.vy * dt; });
    if (modo === 'fin') return;
    if (shake > 0) { shake -= dt; if (shake <= 0) { const p = Math.round(barra * 10) * 10; puntos += p; pintar(); decir(barra > 0.95 ? `¡Qué espuma! +${p}` : `Shake: +${p}`); cosas.forEach((o) => { o.vy = Math.min(o.vy, 0); }); } return; }
    for (const o of [...cosas]) {
      if (o.espera > 0) { o.espera -= dt; if (o.espera <= 0) lanzar(o, lado(-o.s), suelo - 440 * u); continue; }
      o.vy += g * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.vr * dt; o.toque = Math.max(0, (o.toque || 0) - dt);
      if (o.x < 30 || o.x > W - 30) { o.vx *= -1; o.x = Math.max(30, Math.min(W - 30, o.x)); }
      if (modo === 'solo') { if (o.vy > 0 && o.y >= suelo - 90 * u) { o.y = suelo - 90 * u; o.s = o.x < W / 2 ? -1 : 1; lanzar(o, lado(-o.s), suelo - 440 * u); } } else if (o.y > suelo + 10) { romper(o); if (modo === 'fin') return; }
    }
  };
  // brazos: cada mano sigue al objeto que cae de su lado
  const brazos = () => manos.forEach((m, i) => {
    const s = i ? 1 : -1; let tx = lado(s), ty = suelo - 78 * u;
    if (shake > 0) { tx = W / 2 + s * 30 * u; ty = suelo - 92 * u + Math.sin(reloj * 40) * (8 + barra * 26) * u; } else {
      const o = cosas.filter((q) => (q.x - W / 2) * s > 0 && q.vy > 0 && q.y > suelo - 230 * u).sort((a, b) => b.y - a.y)[0]; if (o && !quieto) { tx = W / 2 + Math.max(-165 * u, Math.min(165 * u, o.x - W / 2)); ty = Math.min(suelo - 60 * u, o.y + 34 * u); }
    }
    const k = quieto || !m.x ? 1 : 0.45; m.x += (tx - m.x) * k; m.y += (ty - m.y) * k;
  });
  // Tom: gorra para atrás, anteojos cuadrados, pelo largo, piercings y tatuajes
  const PIEL = '#FFD3AE', SOMBRA = '#F0A581';
  const trazo = (d, w, f = C.b) => { c.strokeStyle = f; c.lineWidth = w; c.stroke(new Path2D(d)); };
  const persona = () => {
    const b = quieto ? 0 : -Math.abs(Math.sin(reloj * Math.PI * 88 / 60)) * 5; c.save(); c.translate(W / 2, suelo); c.scale(u, u); c.lineCap = c.lineJoin = 'round';
    // capucha caída y buzo
    curva(C.b, 'M-74-96C-78-150-40-164 0-164S78-150 74-96L52-70H-52z'); curva(C.n, 'M-104 12C-112-66-84-104-40-116L0-96 40-116C84-104 112-66 104 12z');
    curva(PIEL, 'M-29-172V-112Q0-74 29-112V-172z'); curva(SOMBRA, 'M-29-150Q0-108 29-150V-128Q0-92-29-128z');
    trazo('M-23-127l8 9M-15-128l-8 10M-21-111l10 4M-12-121l4 9', 3); trazo('M17-129q8 5 5 13-8 3-7-5', 3);
    trazo('M-30-114Q0-66 30-114', 3.5, C.d); curva(C.b, 'M-62-108Q-28-78 0-52 28-78 62-108L42-124Q24-94 0-76-24-94-42-124z');
    trazo('M-26-70Q-30-46-25-24M26-70Q30-46 25-28', 5, C.d); circ(-25, -21, 4.5, C.d); circ(25, -25, 4.5, C.d);
    c.translate(0, -222 + b); c.rotate(quieto ? 0 : Math.sin(reloj * 1.4) * 0.04 - 0.02);
    curva(C.b, 'M-60-46C-80-20-74 14-80 40-86 58-74 66-80 82-62 86-46 82-38 66H38C46 84 60 84 78 88 74 68 88 58 79 38 72 12 80-20 60-46z');
    for (const s of [-1, 1]) { circ(s * 61, 14, 14, C.b); circ(s * 60, 14, 10, SOMBRA); circ(s * 62, 28, 6, C.b); circ(s * 62, 28, 2.6, C.d); }
    const cara = new Path2D('M-57-46C-60 4-56 36-43 58-30 80-14 91 0 91S30 80 43 58C56 36 60 4 57-46 40-76-40-76-57-46z'); c.fillStyle = PIEL; c.fill(cara); c.save(); c.clip(cara); curva(SOMBRA, 'M34-60C48 0 42 50 6 96H70V-60z'); curva('#2a363b2b', 'M-60 26Q-46 52-27 50 0 43 27 50 46 52 60 26V100H-60z'); c.restore(); c.strokeStyle = C.b; c.lineWidth = 5; c.stroke(cara);
    // mechones, cejas y ojos
    curva(C.b, 'M-54-52C-78-22-66 14-76 44-58 30-52 2-45-40z'); curva(C.b, 'M54-52C78-22 66 14 76 44 58 30 52 2 45-40z');
    trazo('M-47-21L-13-19M47-23L13-19', 9.5);
    for (const s of [-1, 1]) { curva('#fff', s < 0 ? 'M-41 5Q-29 0-17 5-29 15-41 5z' : 'M41 5Q29 0 17 5 29 15 41 5z'); circ(s * 28 + 2, 7, 5.6, C.b); trazo(s < 0 ? 'M-41 4Q-29-1-17 4' : 'M41 4Q29-1 17 4', 4); }
    for (const s of [-1, 1]) { const l = new Path2D(s < 0 ? 'M-55-10H-9Q-7 18-19 27-31 33-44 27-55 19-55-10z' : 'M55-10H9Q7 18 19 27 31 33 44 27 55 19 55-10z'); c.fillStyle = '#ff847c3d'; c.fill(l); c.save(); c.clip(l); poli('#ffffff5c', [s * 32 - 16, 32], [s * 32 + 6, -12], [s * 32 + 14, -12], [s * 32 - 8, 32]); c.restore(); c.strokeStyle = C.b; c.lineWidth = 5.5; c.stroke(l); }
    trazo('M-9-4Q0-9 9-4M-9-11H9M-55-8L-64 4M55-8L64 4', 4.5);
    trazo('M-5 14Q-8 30-12 37-10 45 0 44 10 45 12 37', 3.8); trazo('M-25 55Q-11 48 0 51 11 48 26 53', 5, '#2a363bb3');
    trazo('M-22 62Q2 70 30 56', 4.5); trazo('M30 56l4-3', 3.5); trazo('M-8 71Q0 73 9 70', 3, SOMBRA); for (const s of [-1, 1]) { circ(s * 15, 76, 3.8, C.b); circ(s * 15, 76, 2.2, '#fff'); }
    // gorra para atrás
    curva(T, 'M-67-40C-72-134 72-134 67-40Q0-64-67-40z'); trazo('M-67-40C-72-134 72-134 67-40', 5); trazo('M-2-110Q-34-100-42-56M2-110Q34-100 42-56', 2.6, '#1d272b66');
    curva(C.b, 'M-30-53C-25-90 25-90 30-53Q0-60-30-53z'); trazo('M-20-58q4-14 14-18M-6-59q2-10 12-14M8-59q2-7 9-9', 3, '#54443a'); trazo('M-67-40Q0-64 67-40', 9); trazo('M-24-54Q0-58 24-54', 4.5, C.d); circ(0, -110, 5, C.b);
    c.restore();
  };
  const brazoTom = (m, s) => {
    const x0 = W / 2 + s * 80 * u, y0 = suelo - 66 * u, cx = W / 2 + s * 158 * u, cy = suelo - 4 * u, an = Math.atan2(m.y - cy, m.x - cx), p = (t) => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * m.x, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * m.y];
    const tramo = (a, b, w, f) => { c.strokeStyle = f; c.lineWidth = w * u; c.beginPath(); for (let i = 0; i <= 10; i++) c.lineTo(...p(a + (b - a) * i / 10)); c.stroke(); };
    c.lineCap = c.lineJoin = 'round'; tramo(0.4, 1, 34, C.b); tramo(0.4, 1, 26, PIEL); tramo(0, 0.5, 46, C.b); tramo(0, 0.5, 39, C.n);
    for (const t of [0.7, 0.79, 0.88]) { const [x, y] = p(t); c.save(); c.translate(x, y); c.rotate(an + Math.PI / 2); c.scale(u, u); poli(C.n, [-9, 4], [0, -4], [9, 4], [0, 1]); c.restore(); }
    c.save(); c.translate(m.x, m.y); c.rotate(an + Math.PI / 2); c.scale(u, u); const dedos = (w, f) => { c.strokeStyle = f; c.lineWidth = w; [-15, -5, 5, 15].forEach((x, i) => { c.beginPath(); c.moveTo(x, -10); c.lineTo(x * 1.35, -32 - (i === 1 || i === 2 ? 7 : 0)); c.stroke(); }); c.beginPath(); c.moveTo(-s * 12, 4); c.lineTo(-s * 32, -11); c.stroke(); };
    dedos(16, C.b); rr(-23, -19, 46, 40, 16, C.b); dedos(9, PIEL); rr(-19, -16, 38, 33, 13, PIEL); rr(1, -29, 11, 5, 2, C.r); c.restore();
  };
  // el tigre: buzo, cadena, gorra para atrás y anteojos cuadrados
  const curva = (f, d) => { c.fillStyle = f; c.fill(new Path2D(d)); };
  const T = '#FF9468';
  const tigre = () => {
    const b = quieto ? 0 : -Math.abs(Math.sin(reloj * Math.PI * 88 / 60)) * 6; c.save(); c.translate(W / 2, suelo); c.scale(u, u); c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = C.b; c.lineWidth = 28; const cola = new Path2D(`M70 6C165 0 182 -62 ${146 + b} -112`); c.stroke(cola); c.strokeStyle = T; c.lineWidth = 21; c.stroke(cola); c.save(); c.setLineDash([9, 17]); c.lineCap = 'butt'; c.strokeStyle = C.b; c.stroke(cola); c.restore(); circ(146 + b, -112, 13, C.b);
    curva(C.n, 'M-100 12C-108-70-74-122 0-122S108-70 100 12z'); curva(C.b, 'M-62-112C-40-66 40-66 62-112 40-138-40-138-62-112z');
    c.strokeStyle = C.d; c.lineWidth = 8; c.setLineDash([1, 11]); c.stroke(new Path2D('M-42-98Q0 10 42-98')); c.setLineDash([]); circ(0, -34, 19, C.d); poli(C.r, [-9, -45], [9, -45], [0, -20]);
    c.translate(0, -182 + b); c.rotate(quieto ? 0 : Math.sin(reloj * 1.5) * 0.04);
    for (const s of [-1, 1]) { circ(s * 66, -62, 27, C.b); circ(s * 66, -62, 21, T); circ(s * 64, -58, 12, C.d); }
    curva(T, 'M-88-6C-92-66-54-92 0-92S92-66 88-6C96 40 60 76 0 76S-96 40-88-6z');
    curva(C.d, 'M-91 22C-70 18-52 26-40 40-20 20 20 20 40 40 52 26 70 18 91 22 84 58 48 76 0 76S-84 58-91 22z');
    c.fillStyle = C.b; for (const s of [-1, 1]) for (const d of ['M91-14Q70-12 58-2 74-22 91-28z', 'M92 8Q74 6 62 14 76-2 92-4z', 'M89 36Q72 32 58 38 74 22 92 26z', 'M74 57Q62 50 50 52 64 42 82 48z']) { c.save(); c.scale(s, 1); c.fill(new Path2D(d)); c.restore(); }
    curva(C.d, 'M-74-42C-66-116 66-116 74-42Q0-60-74-42z'); c.strokeStyle = C.b; c.lineWidth = 5; c.stroke(new Path2D('M-74-42C-66-116 66-116 74-42')); curva(C.b, 'M-32-51C-27-84 27-84 32-51Q0-56-32-51z'); c.strokeStyle = C.b; c.lineWidth = 8; c.stroke(new Path2D('M-74-41Q0-59 74-41')); circ(0, -98, 5, C.b);
    for (const s of [-1, 1]) { const l = new Path2D(s < 0 ? 'M-66-28H-8Q-8 12-24 14H-48Q-64 12-66-28z' : 'M66-28H8Q8 12 24 14H48Q64 12 66-28z'); c.fillStyle = '#2a363bd9'; c.fill(l); c.save(); c.clip(l); poli('#ffffff4d', [s * 36 - 18, 14], [s * 36 + 4, -28], [s * 36 + 16, -28], [s * 36 - 6, 14]); c.restore(); c.strokeStyle = C.b; c.lineWidth = 7; c.stroke(l); circ(s * 34, -7, 6, C.d); }
    c.stroke(new Path2D('M-9-22H9')); curva(C.r, 'M-15 24Q0 18 15 24 12 38 0 40-12 38-15 24z'); c.strokeStyle = C.b; c.lineWidth = 4.5; c.stroke(new Path2D('M0 40V47Q-14 62-30 50M0 47Q14 62 32 48')); poli('#fff', [-22, 55], [-12, 55], [-17, 67]); poli('#fff', [12, 55], [22, 53], [18, 66]);
    for (const s of [-1, 1]) for (const k of [0, 1, 2]) circ(s * (26 + k * 8), 38 + (k % 2) * 7, 2, C.b);
    c.restore();
  };
  const brazo = (m, s) => {
    const x0 = W / 2 + s * 78 * u, y0 = suelo - 68 * u, cx = W / 2 + s * 150 * u, cy = suelo - 6 * u, d = new Path2D(`M${x0} ${y0}Q${cx} ${cy} ${m.x} ${m.y}`), an = Math.atan2(m.y - cy, m.x - cx);
    c.lineCap = 'round'; c.strokeStyle = C.b; c.lineWidth = 40 * u; c.stroke(d); c.strokeStyle = C.n; c.lineWidth = 34 * u; c.stroke(d);
    c.save(); c.translate(m.x, m.y); c.rotate(an + Math.PI / 2); c.scale(u, u); rr(-20, 4, 40, 32, 5, C.b); rr(-16, -4, 32, 32, 6, T); poli(C.b, [-16, 12], [-2, 16], [-16, 20]); poli(C.b, [16, 10], [2, 14], [16, 18]);
    circ(0, -8, 25, C.b); circ(0, -8, 21, T); circ(0, -3, 8.5, C.d); for (const [x, y] of [[-12, -13], [0, -19], [12, -13]]) circ(x, y, 4.6, C.d); c.restore();
  };
  const cosa = (o) => { c.save(); c.translate(o.x, o.y); c.rotate(o.a); const e = Math.max(u, 0.85) * (1 + (o.toque || 0) * 1.5); c.scale(e, e); TIPOS[o.t](); c.restore(); };
  const dibujar = () => {
    c.clearRect(0, 0, W, H); const cx = W / 2, cy = suelo - 160 * u, R = 205 * u;
    c.save(); c.globalCompositeOperation = 'source-over'; if (W < 760) circ(cx, cy, R, C.d); c.restore(); persona(); brazos();
    if (shake > 0) { brazoTom(manos[0], -1); cosa({ t: 'coctelera', x: cx, y: manos[0].y - 16 * u, a: 0.15, toque: 0.5 }); brazoTom(manos[1], 1); rr(cx - 110, H * 0.3, 220, 20, 4, C.n); rr(cx - 106, H * 0.3 + 4, 212 * barra, 12, 2, C.d); } else { manos.forEach((m, i) => brazoTom(m, i ? 1 : -1)); cosas.forEach(cosa); }
    c.fillStyle = C.n; c.fillRect(0, suelo, W, H); c.fillStyle = C.r; c.fillRect(0, suelo, W, 7);
    trozos.forEach((t) => { c.save(); c.translate(t.x, t.y); c.rotate(t.v * 9); poli(t.f, [-7, 5], [0, -8], [8, 4]); c.restore(); });
  };
  let cuadroId = 0;
  const cuadro = (t) => { cuadroId = 0; const dt = Math.min(0.033, (t - ult) / 1000 || 0); ult = t; mover(dt); dibujar(); if (visible && (!quieto || modo === 'juego')) cuadroId = requestAnimationFrame(cuadro); };
  function arrancar() { if (!cuadroId) { ult = performance.now(); cuadroId = requestAnimationFrame(cuadro); } }
  const ro = new ResizeObserver(() => { medir(); arrancar(); }); ro.observe(cv);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) arrancar(); }); io.observe(cv);
  medir(); arrancar();
  // el tigre acompaña en la rocola y baila cuando suena algo
  const tv = $('tigre'), c2 = tv.getContext('2d'); let tvOk = false, tvT = 0;
  const bailar = (t) => {
    if (!tvOk) return; const q = Math.min(devicePixelRatio || 1, 2), w = tv.clientWidth, h = tv.clientHeight; if (tv.width !== Math.round(w * q)) { tv.width = Math.round(w * q); tv.height = Math.round(h * q); }
    const dt = Math.min(0.05, (t - tvT) / 1000 || 0); tvT = t; const g = [c, W, suelo, u, reloj]; relojT += dt * (document.body.dataset.suena ? 1 : 0.25);
    c = c2; W = w; suelo = h; u = Math.min(w / 380, h / 300); reloj = relojT; c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, w, h); tigre();
    const o = document.body.dataset.suena ? Math.sin(relojT * Math.PI * 88 / 60) * 26 : 0; brazo({ x: w / 2 - 118 * u, y: h - (96 + o) * u }, -1); brazo({ x: w / 2 + 118 * u, y: h - (96 - o) * u }, 1);
    [c, W, suelo, u, reloj] = g; if (!quieto) requestAnimationFrame(bailar);
  };
  let relojT = 0; const io2 = new IntersectionObserver(([e]) => { const a = tvOk; tvOk = e.isIntersecting; if (tvOk && !a) requestAnimationFrame(bailar); }); io2.observe(tv);
  window.__juego = { agitar: () => agitar(0.3), estado: () => ({ modo, puntos, atajadas, vidas, shake, n: cosas.length }) };
}
