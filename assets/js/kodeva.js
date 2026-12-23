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
  if (quieto) raiz.classList.add('quieto');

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

  /* ---------- portada: la K del logo es la ventana a los trabajos ---------- */
  const ventana = $('.ventana');
  if (ventana) {
    const media = $('.v-media'), fotos = $('.v-fotos'), trazo = $('.v-trazo'), linea = $('path', trazo);
    const hueco = $('.v-hueco'), copia = $('.v-copia'), pie = $('.v-pie'), intro = $('.v-intro'), esc = $('.escenario');
    /* contorno de la K en las medidas del logo original (viewBox 640 x 630) */
    const K = [[42,42],[215,42],[215,270],[372,42],[582,42],[378,312],[582,590],[380,590],[215,348],[215,590],[42,590]];
    const centro = [128.5, 316];          /* centro del palo de la K: por ahí se entra */
    const imgs = $$('img', fotos), nombres = $$('[data-foto]', pie);
    let foto = 0, reloj = 0, adentro = false;

    const muestra = n => {
      if (n === foto) return;
      imgs.forEach((im, i) => { im.classList.toggle('antes', i === foto); im.classList.remove('ve'); im.style.zIndex = i === n ? 2 : i === foto ? 1 : 0; });
      void imgs[n].offsetWidth;
      imgs[n].classList.remove('antes'); imgs[n].classList.add('ve');
      nombres.forEach((b, i) => { b.hidden = i !== n; });
      foto = n;
    };

    const pinta = () => {
      const W = esc.clientWidth, H = quieto ? innerHeight : esc.clientHeight;
      const e = esc.getBoundingClientRect(), h = hueco.getBoundingClientRect(), v = ventana.getBoundingClientRect();
      const p = quieto ? 0 : acota(-v.top / (v.height - H));
      const s0 = h.width / 580, x0 = h.left - e.left, y0 = h.top - e.top;
      const c0 = [x0 + (centro[0] - 22) * s0, y0 + (centro[1] - 22) * s0], c1 = [W / 2, H / 2];
      const s1 = Math.max(W / 2 / 68, H / 2 / 245) * 1.1, r = s1 / s0;
      const t = acota((p - .03) / .6), av = t * t * (3 - 2 * t);
      const g = Math.pow(r, av), s = s0 * g;
      /* zoom puro alrededor de un punto fijo: arranca en el logo y termina llenando la pantalla */
      const F = c0.map((c, i) => (c1[i] - r * c) / (1 - r));
      const c = c0.map((q, i) => F[i] + g * (q - F[i]));
      const ox = c[0] - centro[0] * s, oy = c[1] - centro[1] * s;
      media.style.clipPath = av >= 1 ? 'none' : `polygon(${K.map(([x, y]) => `${(ox + x * s).toFixed(1)}px ${(oy + y * s).toFixed(1)}px`).join(',')})`;
      linea.setAttribute('transform', `translate(${ox.toFixed(2)} ${oy.toFixed(2)}) scale(${s.toFixed(4)})`);
      trazo.style.visibility = av >= 1 ? 'hidden' : '';
      const k0 = W < 761 ? 1 : .92, q = acota((g - 1) / .6), kcx = x0 + h.width / 2 - W / 2, kcy = y0 + h.height / 2 - H / 2;
      fotos.style.setProperty('--k', `${(h.width / k0).toFixed(1)}px`);
      fotos.style.transform = `translate(${(kcx * (1 - q)).toFixed(1)}px,${(kcy * (1 - q)).toFixed(1)}px) scale(${(k0 + (1 - k0) * q).toFixed(4)})`;
      if (!quieto) {
        const sale = acota(p / .2);
        copia.style.opacity = 1 - sale; copia.style.transform = `translateX(${(-6 * sale).toFixed(2)}vw)`;
        copia.classList.toggle('va', sale >= 1);
        pie.style.opacity = 1 - acota(p / .08);
        const ent = acota((p - .62) / .2), ef = 1 - Math.pow(1 - ent, 3);
        media.style.setProperty('--velo', acota((p - .5) / .22).toFixed(3));
        intro.classList.toggle('ve', ent > 0);
        intro.style.clipPath = `inset(${((1 - ef) * 100).toFixed(1)}% 0 0 0)`;
        intro.style.transform = `translateY(${((1 - ef) * 60).toFixed(1)}px)`;
      }
      if ((p > .02) !== adentro) { adentro = p > .02; if (adentro) muestra(0); }
    };
    /* al enfocar un enlace del título con el teclado, llevar la página hasta ahí */
    intro.addEventListener('focusin', () => { if (!quieto && !intro.classList.contains('ve')) $('#trabajos').scrollIntoView(); });

    tareas.push(pinta);
    raiz.classList.add('listo');
    pinta();
    if (document.fonts) document.fonts.ready.then(pide);

    if (!quieto) {
      /* el logo se dibuja y después se abre la ventana */
      if (scrollY < 40 && linea.animate) {
        linea.setAttribute('pathLength', '1');
        linea.style.strokeDasharray = '1 1';
        const a = linea.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1300, easing: 'cubic-bezier(.6,0,.2,1)' });
        a.onfinish = () => { linea.removeAttribute('pathLength'); linea.style.strokeDasharray = 'none'; };
        imgs[0].animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 1200, delay: 500, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
      } else linea.style.strokeDasharray = 'none';
      /* mientras nadie baja, la K va mostrando a los tres clientes */
      reloj = setInterval(() => { if (!adentro && !document.hidden) muestra((foto + 1) % imgs.length); }, 4600);
    } else linea.style.strokeDasharray = 'none';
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
      fijo.classList.toggle('ve', scrollY > innerHeight * .5 && !tapa);
    });
  }

  $$('[data-anio]').forEach(x => { x.textContent = new Date().getFullYear(); });
  corre();
})();
