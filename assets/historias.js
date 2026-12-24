// Para sumar un trago: copiá un bloque y cambiá los datos. vol va de 1 a 11.
// vaso: alto, bajo o copa. pasos: qué se sirve con cada parte de la historia: [ml, color, nombre].
// mezcla: color final. toque: con qué se termina (limon o naranja).
const HISTORIAS = [
  // --- De Tom (de: 'tom'), con sus relatos
  { n: 'Cadenas rotas', de: 'tom', vaso: 'copa', mezcla: '#9a6132', toque: '', pasos: [[[60, '#f3dda6', 'tequila Espolòn reposado, 3 meses']], [[22.5, '#f6cf58', 'shrub de banana con vinagre de vino']], [[22.5, '#3b2117', 'cold brew salino al 10%'], [7.5, '#f4f0c4', 'solución cítrica']]], o: 'Segundo puesto en Brukbar',
    t: ['Nació de las etiquetas de Espolòn, inspiradas en los grabados de José Guadalupe Posada. Y de algo que comparten México y Argentina: pueblos que se levantaron contra la opresión europea.', 'El shrub de banana es la parte ácida de la revolución.', 'El cold brew son las largas cabalgadas de los guerrilleros, de provincia en provincia, para levantarlas.'],
    r: ['Arte e historia para que permanezcan,', 'con un laburo bien ancestral.'],
    h: 'Refrescado. Se sirve en copa presidente.' },
  { n: 'Rockgroni', de: 'tom', r: ['El clásico de siempre,', 'con la rebeldía de hoy.'], vaso: 'bajo', mezcla: '#e4543f', toque: '', pasos: [[[30, '#d92f3f', 'Campari']], [[22.5, '#ffd0a1', 'soju de durazno con naranja y hongo shiitake']], [[15, '#fff0dc', 'espumante']]], o: 'Un Negroni en clave de rock',
    t: ['Quise armar una banda de rock adentro de un cóctel. El Campari es el vocalista: sin él no hay banda.', 'El vermouth se bajó de la banda. En el bajo entró el soju de durazno y hongo, con esa profundidad que hace falta para que te atrape.', 'El espumante es el baterista: va marcando el tiempo.'],
    h: 'Refrescado. Se sirve en vaso corto.' },
  { n: 'Reinvento', de: 'tom', vaso: 'copa', mezcla: '#74301f', toque: '', pasos: [[[45, '#8f2338', 'vermouth rosso Ajenjo']], [[45, '#c98a45', 'jerez Néctar clarificado con queso azul']], [[3, '#FF847C', '3 dashes de bitter de naranja']]], o: 'Mewtwo contra Mew',
    t: ['El vermouth es la historia. El desafío era una película taquillera de los 90 y, fanático de Pokémon, elegí la obvia: un científico investiga la clonación para recuperar a su hija, que murió.', 'El jerez con queso azul son Mewtwo y la niña, que se encuentran en un espacio creado por ellos.', 'Es el comienzo de la película, el que en muchos países no se vio. Tres dashes de bitter de naranja, y a la copa.'],
    r: ['No es un cóctel para cualquiera:', 'hay que estar listo para escuchar y comprender.'],
    h: 'Refrescado. Se sirve en copa cocktail.' },
  // --- Clásicos
  { n: 'Tom Collins', vaso: 'alto', mezcla: '#f7efc9', toque: 'limon', pasos: [[[45, "#dfe9dd", "gin Old Tom"]], [[30, "#f6e39a", "jugo de limón"], [15, "#fdf3dc", "almíbar"]], [[60, "#ffffff", "soda"]]], r: ['Te dijeron que Tom hablaba mal de vos:', 'entraste por bronca y pediste dos.'], o: 'Nueva York, 1874', vol: 4, txt: 'Entra suave y se queda charlando.',
    t: ['Un amigo te frena por la calle: «¿Conocés a Tom Collins? Está en el bar de la esquina hablando pestes de vos».', 'Vas, furioso. En la barra nadie lo vio, pero alguien jura que recién se fue al bar de al lado. Y allá vas. Tom Collins no existía: era una broma, y media ciudad cayó.', 'Con tanta gente entrando a los gritos a pedir por Tom Collins, el final más lindo es que un bartender les haya servido uno.'],
    h: 'Directo en vaso alto con hielo. Se completa con soda y se revuelve apenas. Limón y cereza.' },
  { n: 'Martinez', vaso: 'copa', mezcla: '#c4483f', toque: 'limon', pasos: [[[45, "#dfe9dd", "gin Old Tom"]], [[45, "#8f2338", "vermouth rojo"]], [[5, "#FECEA8", "marrasquino"], [2, "#FF847C", "2 dashes de bitter de naranja"]]], r: ['Dos pueblos discuten quién lo vio nacer;', 'él sirve otra copa y los deja perder.'], o: 'California, siglo XIX', vol: 9, txt: 'Terciopelo con filo.',
    t: ['Hay un pueblo en California que se llama Martinez y asegura que el trago nació ahí. San Francisco dice que no, que fue en su barra, para un tipo que iba camino a Martinez.', 'Nadie pudo probarlo. Lo que casi todos aceptan es el parentesco: de esta familia, más dulce y más oscura, viene el Dry Martini.', 'O sea que estás por tomarte al abuelo. Y el abuelo salía de noche.'],
    h: 'Refrescado con hielo y colado en copa fría. Piel de limón.' },
  { n: 'Hanky Panky', vaso: 'copa', mezcla: '#8a2f2c', toque: 'naranja', pasos: [[[45, "#dfe9dd", "gin"], [45, "#8f2338", "vermouth rojo"]], [[7.5, "#1d272b", "fernet"]], []], r: ['Ada en el Savoy mandaba de verdad:', 'fernet en la copa y calló a la ciudad.'], o: 'Londres, comienzos del siglo XX', vol: 9, txt: 'Un bajo de fernet que no te suelta.',
    t: ['Ada Coleman manejaba la barra del hotel Savoy cuando casi ninguna mujer manejaba una barra. Un actor, Charles Hawtrey, llegaba fundido del teatro y le pedía algo con pegada.', 'Ada probó y probó hasta que le puso un chorrito de fernet. Hawtrey lo bajó de un trago y gritó que eso sí que era hanky panky.', 'Fernet en un cóctel del Savoy. En la Argentina no hace falta explicar nada más.'],
    h: 'Refrescado con hielo y colado en copa fría. Piel de naranja.' },
  { n: 'Negroni', vaso: 'bajo', mezcla: '#d93a45', toque: 'naranja', pasos: [[[30, "#E84A5F", "bitter rojo"], [30, "#8f2338", "vermouth rojo"]], [[30, "#dfe9dd", "gin"]], []], r: ['Treinta, treinta y treinta, la cuenta es exacta:', 'el conde pidió fuerte y firmaron el acta.'], o: 'Florencia, 1919', vol: 8, txt: 'Simple y pega siempre.',
    t: ['Cuentan que el conde Camillo Negroni volvió a Florencia después de haber andado entre cowboys. Se sentó en su café de siempre y pidió un Americano, pero más fuerte.', 'El bartender, Fosco Scarselli, sacó la soda y puso gin. Para que nadie confundiera los vasos, cambió el limón por naranja.', 'Partes iguales de todo. Parece fácil. Por eso se nota tanto cuando está bien hecho.'],
    h: 'Directo en vaso bajo con mucho hielo. Media rodaja de naranja.' },
  { n: 'Last Word', vaso: 'copa', mezcla: '#cddf9f', toque: '', pasos: [[[22.5, "#dfe9dd", "gin"]], [[22.5, "#99B898", "Chartreuse verde"]], [[22.5, "#FECEA8", "marrasquino"], [22.5, "#cfe08c", "jugo de lima"]]], r: ['Décadas callado, guardado en un cajón;', 'volvió sin avisar y se quedó con la reunión.'], o: 'Detroit, década de 1910', vol: 10, txt: 'La última palabra la tiene él.',
    t: ['Nació en un club de Detroit, tuvo su momento y después nada. Silencio durante décadas, como el que tira la mejor rima de la noche y se va sin saludar.', 'Hasta que en los 2000 un bartender de Seattle, Murray Stenson, lo encontró en un libro viejo y lo puso en su carta. De ahí dio la vuelta al mundo.', 'Cuatro ingredientes que en los papeles se pelean. En la copa, no.'],
    h: 'Batido fuerte con hielo y colado en copa fría.' },
  { n: 'Ramos Gin Fizz', vaso: 'alto', mezcla: '#fff4e2', toque: '', pasos: [[[45, "#dfe9dd", "gin"], [15, "#f6e39a", "jugo de limón"], [15, "#cfe08c", "jugo de lima"]], [[30, "#fdf3dc", "almíbar"], [60, "#fff6e8", "crema"], [30, "#FECEA8", "clara de huevo pasteurizada"], [2, "#FF847C", "3 dashes de agua de azahar"]], [[40, "#ffffff", "soda"]]], r: ['Doce minutos batiendo, el brazo no da más:', 'pasala al de al lado y no pierdas el compás.'], o: 'Nueva Orleans, 1888', vol: 3, txt: 'Suave para vos. Al que lo bate, no.',
    t: ['Henry Ramos inventó un trago que era una nube, con un detalle: había que batirlo unos doce minutos. Cada uno.', 'En Carnaval no daba abasto, así que puso una fila de muchachos detrás de la barra. Cuando a uno se le dormían los brazos, le pasaba la coctelera al siguiente.', 'El shake más largo de la historia. Si se lo pedís a un bartender un sábado a la noche, pedíselo con cariño.'],
    h: 'Batido sin hielo, batido otra vez con hielo y colado en vaso alto. Se termina con soda hasta que la espuma asome.' },
];
{
  const $ = (i) => document.getElementById(i);
  const VASOS = {
    alto: { f: 'M92 50 104 318q1 12 13 12h66q12 0 13-12L208 50z', y0: 331, h: 243, hielo: [[128, 270, 12], [172, 225, -18], [130, 180, 22], [170, 135, 8]] },
    bajo: { f: 'M62 140 76 314q1 14 15 14h118q14 0 15-14l14-174z', y0: 329, h: 153, hielo: [[118, 282, 14], [180, 272, -20], [150, 218, 6]] },
    copa: { f: 'M52 96C54 176 104 204 150 204s96-28 98-108z', y0: 204, h: 88, pie: 1, hielo: [] },
  };
  const TOQUES = { limon: '<path d="M196 58c34-26 58 2 34 22-22 18-40-6-20-16" fill="none" stroke="#f0cf5a" stroke-width="13" stroke-linecap="round"/>', naranja: '<circle cx="222" cy="104" r="36" fill="#FF847C"/><circle cx="222" cy="104" r="29" fill="#FECEA8"/><path d="M222 78v52M196 104h52M204 86l36 36M240 86l-36 36" stroke="#FF847C" stroke-width="4"/>' };
  let k = 0, paso = 0;
  const armar = () => {
    const d = HISTORIAS[k], v = VASOS[d.vaso], todo = d.pasos.flat(), total = todo.reduce((s, x) => s + x[0], 0); let y = v.y0;
    const capas = d.pasos.map((p, i) => p.map((x) => { const h = x[0] / total * v.h; y -= h; return `<rect class="capa" data-p="${i}" data-y="${y}" data-h="${h + 0.6}" width="300" height="1" fill="${x[1]}"/>`; }).join('')).join('');
    $('vaso').innerHTML = `<defs><clipPath id="corte"><path d="${v.f}"/></clipPath></defs>${v.pie ? '<path d="M150 204v112M98 324q52-16 104 0z" stroke="#2A363B" stroke-width="7" fill="#2A363B" stroke-linejoin="round"/>' : ''}
      <path d="${v.f}" fill="#ffffff4d"/><rect id="chorro" x="146" width="8" y="-40" height="${v.y0 + 30}" fill="#fff"/><g clip-path="url(#corte)">${capas}<rect id="mezcla" y="${v.y0 - v.h}" width="300" height="${v.h + 20}" fill="${d.mezcla}"/>${v.hielo.map(([a, b, r]) => `<rect x="${a - 20}" y="${b - 20}" width="40" height="40" rx="6" fill="#ffffff80" stroke="#ffffffb0" stroke-width="2" transform="rotate(${r} ${a} ${b})"/>`).join('')}</g>
      <path d="${v.f}" fill="none" stroke="#2A363B" stroke-width="7" stroke-linejoin="round"/><g id="toque">${TOQUES[d.toque] || ''}</g>`;
    $('van').innerHTML = d.pasos.map((p, i) => p.map((x) => `<li data-p="${i}">${/dash/.test(x[2]) ? x[2] : `${/soda/.test(x[2]) && d.n === 'Ramos Gin Fizz' ? '' : String(x[0]).replace('.', ',') + ' ml '}${x[2]}`}</li>`).join('')).join('');
    botones.forEach((b) => b.setAttribute('aria-pressed', +b.dataset.i === k)); const B = botones.find((b) => +b.dataset.i === k), L = B.parentNode; L.scrollTo({ left: B.offsetLeft - L.clientWidth / 3 });
    $('c-nombre').textContent = d.n;
    $('c-origen').textContent = d.o; $('vaso').getBoundingClientRect();
  };
  const contar = (sirve) => {
    const d = HISTORIAS[k], fin = paso === 3, p = Math.min(paso, 2);
    $('vaso').querySelectorAll('.capa').forEach((r) => { const si = +r.dataset.p <= p; r.style.transform = si ? `translateY(${r.dataset.y}px) scaleY(${r.dataset.h})` : `translateY(${VASOS[d.vaso].y0}px) scaleY(0)`; });
    $('van').querySelectorAll('li').forEach((l) => l.classList.toggle('si', +l.dataset.p <= p));
    $('mezcla').style.opacity = fin ? 1 : 0; $('toque').style.opacity = fin ? 1 : 0;
    if (sirve && !fin && d.pasos[p].length) { const c = $('chorro'); c.setAttribute('fill', d.pasos[p][0][1]); c.classList.remove('cae'); c.getBoundingClientRect(); c.classList.add('cae'); }
    $('relato').innerHTML = fin ? `${d.r ? `<p class="barras">${d.r.map((x) => `<span>${x}</span>`).join('')}</p>` : ''}<dl><dt>Se hace</dt><dd>${d.h}</dd>${d.vol ? `<dt>Fuerza</dt><dd>${d.vol} de 11. ${d.txt}</dd>` : ''}</dl>` : `<p>${d.t[paso]}</p>`;
    $('mas').textContent = ['¿Y después?', '¿Y después?', 'Probarlo', 'Contame otra'][paso]; $('antes').disabled = !paso;
    $('avance').style.width = `${(paso + 1) * 25}%`;
  };
  const elegir = (i) => { k = (i + HISTORIAS.length) % HISTORIAS.length; paso = 0; armar(); contar(true); };
  const fila = (nombre, f) => `<div class="fila"><span>${nombre}</span>${HISTORIAS.map((d, i) => (f(d) ? `<button data-i="${i}">${d.n}</button>` : '')).join('')}</div>`;
  $('lista').innerHTML = fila('De Tom', (d) => d.de === 'tom') + fila('Clásicos', (d) => !d.de);
  const botones = [...$('lista').querySelectorAll('button')]; botones.forEach((b) => { b.onclick = () => elegir(+b.dataset.i); });
  const seguir = () => { if (paso === 3) return elegir(k + 1); paso++; contar(true); };
  $('mas').onclick = seguir; $('escena').onclick = seguir; $('antes').onclick = () => { if (paso) { paso--; contar(false); } };
  elegir(0);
}
