/* =====================================================================
   KODEVA. Comportamiento de la web
   Para cambiar el número de WhatsApp, cambie solo esta línea:       */
const WHATSAPP = '50670323812';
/* ===================================================================== */

(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const acota = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const raiz = document.documentElement;

  /* ---------- enlaces de WhatsApp: el mensaje va en data-wa ---------- */
  const liga = t => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;
  $$('[data-wa]').forEach(a => { a.href = liga(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

  /* al abrir los archivos desde la computadora (sin internet) las carpetas necesitan el nombre completo */
  if (location.protocol === 'file:') $$('a[href$="/"],button[data-src$="/"]').forEach(e => { if (e.dataset.src) e.dataset.src += 'index.html'; else if (e.protocol === 'file:') e.href += 'index.html'; });

  /* ---------- menú del celular ---------- */
  const menu = $('#menu');
  if (menu) {
    $('.nav-abre').addEventListener('click', () => { menu.showModal(); raiz.style.overflow = 'hidden'; });
    menu.addEventListener('close', () => { raiz.style.overflow = ''; });
    $$('[data-cierra]', menu).forEach(b => b.addEventListener('click', () => menu.close()));
  }

  /* ---------- tareas que dependen del scroll ---------- */
  const tareas = [];
  let pedido = false;
  const corre = () => { pedido = false; tareas.forEach(f => f()); };
  const pide = () => { if (!pedido) { pedido = true; requestAnimationFrame(corre); } };
  addEventListener('scroll', pide, { passive: true });
  addEventListener('resize', pide);

  /* ---------- la K de la marca: se dibuja al abrir y cada vez que se vuelve arriba ---------- */
  const laK = $('.ini-k');
  if (laK && !quieto) new IntersectionObserver(([e]) => laK.classList.toggle('traza', e.isIntersecting)).observe(laK);

  /* ---------- portada: las webs de los clientes pasan una por una y se recorren solas ---------- */
  const pista = $('.ini-pista');
  if (pista) {
    const webs = $$('.ini-web[data-web]', pista), nombres = $$('.ini-nombres button'), pausa = $('.ini-pausa');
    const DURA = 8200;                       /* milisegundos que se queda cada web */
    let activa = 0, lleva = 0, antes = 0, visible = true, encima = false, parada = quieto, dedo = 0;
    const lugar = n => webs[n].offsetLeft - parseFloat(getComputedStyle(pista).paddingLeft);
    const marca = n => { activa = n; lleva = 0; nombres.forEach((b, i) => { b.setAttribute('aria-current', String(i === n)); b.style.setProperty('--p', parada && i === n ? 1 : 0); }); };
    const va = n => { marca(n); dedo = performance.now() + 900; pista.scrollTo({ left: lugar(n), behavior: quieto ? 'instant' : 'smooth' }); };
    /* cada web baja por su propia página mientras está de turno, y vuelve arriba al salir */
    const recorre = (w, k) => {
      const v = $('.marco-vista', w), im = $('img', w), [pc, cel] = w.dataset.baja.split(','), chico = innerWidth < 761;
      /* data-baja: hasta dónde baja, en píxeles de la web original (computadora, celular) */
      const y = Math.min(im.offsetHeight - v.offsetHeight, (chico ? cel : pc) * im.offsetWidth / (chico ? 390 : 1440));
      im.style.transform = `translate3d(0,${(-Math.max(0, y) * k).toFixed(1)}px,0)`;
    };
    const suave = t => t * t * (3 - 2 * t);
    const cuadro = t => {
      const dt = Math.min(60, t - antes); antes = t;
      if (visible && !parada && !encima && !document.hidden) {
        lleva += dt;
        nombres[activa].style.setProperty('--p', acota(lleva / DURA).toFixed(4));
        recorre(webs[activa], suave(acota((lleva - 2600) / (DURA - 5000))));
        if (lleva >= DURA) { const s = activa; setTimeout(() => recorre(webs[s], 0), 700); va((activa + 1) % webs.length); }
      }
      requestAnimationFrame(cuadro);
    };
    const detiene = si => { parada = si; pausa.setAttribute('aria-pressed', String(si)); pausa.setAttribute('aria-label', si ? 'Reanudar el recorrido' : 'Pausar el recorrido'); if (!si) lleva = 0; nombres[activa].style.setProperty('--p', si ? 1 : 0); };
    nombres.forEach((b, i) => b.addEventListener('click', () => { const s = activa; if (s !== i) setTimeout(() => recorre(webs[s], 0), 700); va(i); }));
    pausa.addEventListener('click', () => detiene(!parada));
    /* si la persona desliza con el dedo, el nombre de arriba la sigue */
    pista.addEventListener('scroll', () => {
      if (performance.now() < dedo) return;
      const n = webs.reduce((m, w, i) => Math.abs(lugar(i) - pista.scrollLeft) < Math.abs(lugar(m) - pista.scrollLeft) ? i : m, 0);
      if (n !== activa) { const s = activa; setTimeout(() => recorre(webs[s], 0), 500); marca(n); }
    }, { passive: true });
    if (matchMedia('(hover:hover)').matches) { pista.addEventListener('pointerenter', () => { encima = true; }); pista.addEventListener('pointerleave', () => { encima = false; }); }
    pista.addEventListener('touchstart', () => { encima = true; }, { passive: true });
    ['touchend', 'touchcancel'].forEach(e => pista.addEventListener(e, () => { encima = false; lleva = Math.min(lleva, 1500); }, { passive: true }));
    pista.addEventListener('focusin', () => { encima = true; }); pista.addEventListener('focusout', () => { encima = false; });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: .15 }).observe(pista);
    if (quieto) detiene(true); else marca(0);
    addEventListener('resize', () => pista.scrollTo({ left: lugar(activa), behavior: 'instant' }));
    requestAnimationFrame(t => { antes = t; cuadro(t); });
  }

  /* ---------- las capturas largas se recorren solas al bajar ---------- */
  if (!quieto) $$('[data-recorre]').forEach(vista => {
    const im = $('img', vista);
    tareas.push(() => {
      const r = vista.getBoundingClientRect();
      if (r.bottom < -80 || r.top > innerHeight + 80) return;
      const p = acota((innerHeight * .72 - r.top) / (innerHeight * .72 + r.height * .55));
      im.style.transform = `translate3d(0,${(-(im.offsetHeight - r.height) * p).toFixed(1)}px,0)`;
    });
  });

  /* ---------- barra del pago ---------- */
  const pago = $('.pago-barra');
  if (pago && !quieto) tareas.push(() => {
    const r = pago.getBoundingClientRect();
    pago.style.setProperty('--p', acota((innerHeight * .92 - r.top) / (innerHeight * .5)).toFixed(3));
  });

  /* ---------- videos: solo se reproducen mientras se ven ---------- */
  const videos = $$('video[data-auto]');
  if (videos.length && !quieto) {
    const ojo = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: ve }) => { if (ve) { const j = v.play(); if (j) j.catch(() => {}); } else v.pause(); }), { threshold: .2 });
    videos.forEach(v => ojo.observe(v));
  }

  /* ---------- servicios: uno abierto a la vez ---------- */
  const botones = $$('.serv-btn');
  botones.forEach(b => {
    const panel = document.getElementById(b.getAttribute('aria-controls'));
    b.addEventListener('click', () => {
      const abre = b.getAttribute('aria-expanded') !== 'true', antes = b.getBoundingClientRect().top;
      botones.forEach(o => { o.setAttribute('aria-expanded', 'false'); document.getElementById(o.getAttribute('aria-controls')).hidden = true; });
      b.setAttribute('aria-expanded', String(abre)); panel.hidden = !abre;
      /* que el servicio tocado no se mueva de lugar al cerrarse el de arriba */
      scrollBy({ top: b.getBoundingClientRect().top - antes, behavior: 'instant' });
      if (abre && b.getBoundingClientRect().top < 70) scrollBy({ top: b.getBoundingClientRect().top - 90, behavior: 'instant' });
    });
  });

  /* ---------- calendario de ejemplo ---------- */
  const cal = $('#cal');
  if (cal) {
    const hoy = new Date(), mes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 1);
    const dias = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate(), antes = (mes.getDay() + 6) % 7;
    const nm = mes.toLocaleDateString('es-CR', { month: 'long' });
    $('.cal-mes').textContent = `${nm} ${mes.getFullYear()}`;
    const ocupados = [2, 9, 10, 15, 23, 24];
    const elige = d => {
      $$('button', cal).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.d === d)));
      const f = new Date(mes.getFullYear(), mes.getMonth(), d);
      $('#calMsj').textContent = `Hola, quisiera reservar para el ${f.toLocaleDateString('es-CR', { weekday: 'long' })} ${d} de ${nm}. Somos 4 personas.`;
    };
    for (let i = 0; i < antes; i++) cal.append(document.createElement('span'));
    let primero = 0;
    for (let d = 1; d <= dias; d++) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = d; b.dataset.d = d;
      if (ocupados.includes(d)) { b.disabled = true; b.setAttribute('aria-label', `${d}, ocupado`); }
      else { b.addEventListener('click', () => elige(d)); if (!primero && d > 11 && new Date(mes.getFullYear(), mes.getMonth(), d).getDay() === 6) primero = d; }
      cal.append(b);
    }
    elige(primero || 16);
  }

  /* ---------- Bruma Café: la muestra se carga hasta que la persona la pide ---------- */
  $$('.probar').forEach(b => b.addEventListener('click', () => {
    const caja = b.parentElement, m = document.createElement('iframe');
    m.src = b.dataset.src; m.title = b.dataset.titulo;
    const ajusta = () => { m.style.transform = `scale(${caja.clientWidth / 390})`; };
    m.addEventListener('load', () => { $('img', caja).style.visibility = 'hidden'; });
    caja.append(m); ajusta(); addEventListener('resize', ajusta); b.remove(); m.focus();
  }));

  /* ---------- la frase del contacto arma el mensaje ---------- */
  const frase = $('#frase');
  if (frase) {
    const boton = $('#frase-envia'), v = id => $(id, frase).value.trim().replace(/\s+/g, ' ');
    const arma = () => {
      const neg = v('#f-neg'), lug = v('#f-lug'), que = v('#f-que');
      boton.href = liga(`Hola Kodeva, tengo ${neg || 'un negocio'}${lug ? ` en ${lug}` : ''} y me interesa ${que}. Quisiera ver una muestra.`);
    };
    frase.addEventListener('input', arma); arma();
    frase.addEventListener('submit', e => { e.preventDefault(); boton.click(); });
  }

  /* ---------- botón fijo de WhatsApp en celular ---------- */
  const fijo = $('.fijo');
  if (fijo) {
    const fin = $('#contacto');
    tareas.push(() => {
      const tapa = fin && fin.getBoundingClientRect().top < innerHeight * .92;
      fijo.classList.toggle('ve', scrollY > innerHeight * .7 && !tapa);
    });
  }

  $$('[data-anio]').forEach(x => { x.textContent = new Date().getFullYear(); });
  corre();
})();
