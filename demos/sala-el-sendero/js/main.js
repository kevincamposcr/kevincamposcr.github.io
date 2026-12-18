/* ==========================================================================
   Sala de Eventos El Sendero · propuesta demostrativa
   Diseñado por Kevin Campos Vega
   JS plano, sin librerías. Cada bloque es independiente para poder editarlo.
   ========================================================================== */
(() => {
  'use strict';

  // Número de WhatsApp de PRUEBA. Cambiar por el del salón en la versión final
  // (formato internacional sin "+", por ejemplo 50683884374).
  const WA_NUMBER = '50670323812';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const safe = (fn) => { try { return fn(); } catch (e) { return null; } };

  /* ---------- Aviso de demo: altura para que la barra y el menú no se pisen ---------- */
  const demo = $('#demo');
  const setDemoH = () => root.style.setProperty('--demo-h', demo && demo.isConnected ? demo.offsetHeight + 'px' : '0px');
  if (demo) {
    setDemoH();
    if ('ResizeObserver' in window) new ResizeObserver(setDemoH).observe(demo);
    addEventListener('resize', setDemoH);
    const more = $('.demo__more', demo);
    more.addEventListener('click', () => {
      const open = demo.classList.toggle('open');
      more.setAttribute('aria-expanded', open);
      more.textContent = open ? 'Ocultar' : 'Más información';
      setDemoH();
    });
    $('.demo__x', demo).addEventListener('click', () => { demo.remove(); setDemoH(); });
  }

  /* ---------- Pantalla de carga ---------- */
  const start = performance.now();
  const reveal = () => {
    if (root.classList.contains('ready')) return;
    const wait = Math.max(0, (reduce ? 0 : 1500) - (performance.now() - start));
    setTimeout(() => root.classList.add('ready'), wait);
  };
  if (document.readyState === 'complete') reveal(); else addEventListener('load', reveal);
  setTimeout(reveal, 4000); // por si una imagen tarda demasiado

  /* ---------- Imágenes: aparecen con fundido cuando cargan ---------- */
  $$('img.lz').forEach((img) => {
    const ok = () => img.classList.add('ok');
    if (img.complete && img.naturalWidth) ok();
    else { img.addEventListener('load', ok, { once: true }); img.addEventListener('error', ok, { once: true }); }
  });

  /* ---------- Menú móvil ---------- */
  const burger = $('.burger');
  const menu = $('#menu');
  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    document.body.classList.toggle('lock', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  };
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  matchMedia('(min-width:1040px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  /* ---------- Revelado al entrar en pantalla ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('[data-reveal],[data-words]').forEach((el) => io.observe(el));

  /* ---------- Contadores ---------- */
  const fmt = (n, dec) => n.toFixed(dec).replace('.', ',');
  const counters = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      counters.unobserve(en.target);
      const el = en.target;
      const target = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.dec || '0', 10);
      const suf = el.dataset.suf || '';
      const draw = (v) => { el.innerHTML = fmt(v, dec) + (suf ? `<small>${suf}</small>` : ''); };
      if (reduce) return draw(target);
      const t0 = performance.now(), dur = 1800;
      const tick = (t) => {
        const p = clamp((t - t0) / dur, 0, 1);
        draw(target * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach((el) => counters.observe(el));

  /* ---------- Efectos ligados al scroll (un solo bucle) ---------- */
  const nav = $('#nav');
  const heroMedia = $('.hero__media');
  const hero = $('.hero');
  const lit = $('[data-lit]');
  const litWords = lit ? $$('.lw', lit) : [];
  const parFrames = $$('.frame--par');
  const nightBg = $('.night__bg img');
  const night = $('.night');
  const panels = $$('[data-panel]');

  let lastY = scrollY, ticking = false;

  const update = () => {
    ticking = false;
    const y = scrollY, vh = innerHeight;

    // Menú superior: se oculta al bajar, vuelve al subir
    nav.classList.toggle('scrolled', y > 40);
    if (!document.body.classList.contains('menu-open')) {
      if (y > lastY + 4 && y > 500) nav.classList.add('hide');
      else if (y < lastY - 4 || y <= 500) nav.classList.remove('hide');
    }
    lastY = y;

    if (reduce) return;

    // Hero: la foto sube más lento que la página
    if (hero && y < vh * 1.2) heroMedia.style.transform = `translate3d(0,${(y * 0.22).toFixed(1)}px,0)`;

    // Manifiesto: las palabras se encienden de a poco
    if (lit) {
      const r = lit.getBoundingClientRect();
      const t = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.28), 0, 1);
      const n = Math.round(t * litWords.length * 1.12);
      litWords.forEach((w, i) => w.classList.toggle('on', i < n));
    }

    // Fotos con paralaje interno
    parFrames.forEach((f) => {
      const r = f.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      const im = f.firstElementChild;
      if (!im) return;
      const extra = im.offsetHeight - f.offsetHeight;
      const p = clamp((vh - r.top) / (vh + r.height), 0, 1);
      im.style.transform = `translate3d(0,${(-extra * p).toFixed(1)}px,0)`;
    });

    // Paneles de celebraciones: el de abajo cubre al anterior
    panels.forEach((p, i) => {
      const next = panels[i + 1];
      if (!next) return;
      const top = next.getBoundingClientRect().top;
      p.style.setProperty('--p', clamp(1 - top / vh, 0, 1).toFixed(3));
    });

    // Noche: paralaje de fondo
    if (night) {
      const r = night.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const extra = nightBg.offsetHeight - night.offsetHeight;
        const p = clamp((vh - r.top) / (vh + r.height), 0, 1);
        nightBg.style.transform = `translate3d(0,${(-extra * p).toFixed(1)}px,0)`;
      }
    }
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();

  /* ---------- Enlace activo en el menú ---------- */
  const links = $$('.nav__links a');
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((a) => { const s = $(a.getAttribute('href')); if (s) spy.observe(s); });

  /* ---------- Carrusel arrastrable (ratón; en celular es scroll táctil nativo) ---------- */
  $$('.rail').forEach((rail) => {
    let down = false, sx = 0, sl = 0;
    rail.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      down = true; sx = e.clientX; sl = rail.scrollLeft; rail.classList.add('dragging');
    });
    addEventListener('pointermove', (e) => { if (down) rail.scrollLeft = sl - (e.clientX - sx); });
    addEventListener('pointerup', () => { down = false; rail.classList.remove('dragging'); });
    rail.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') rail.scrollBy({ left: 320, behavior: 'smooth' });
      if (e.key === 'ArrowLeft') rail.scrollBy({ left: -320, behavior: 'smooth' });
    });
  });

  /* ---------- Cursor personalizado ("Ver" / "Arrastrar") ---------- */
  const cursor = $('#cursor');
  if (finePointer && cursor && !reduce) {
    let cx = 0, cy = 0, tx = 0, ty = 0, raf = null;
    const loop = () => {
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
      cursor.style.setProperty('--x', cx.toFixed(1) + 'px');
      cursor.style.setProperty('--y', cy.toFixed(1) + 'px');
      raf = requestAnimationFrame(loop);
    };
    addEventListener('pointermove', (e) => {
      tx = e.clientX; ty = e.clientY;
      const host = e.target.closest && e.target.closest('[data-cursor]');
      const on = host && (host.classList.contains('rail') || e.target.closest('.g'));
      if (on) {
        cursor.textContent = host.dataset.cursor;
        if (!cursor.classList.contains('on')) { cx = tx; cy = ty; cursor.classList.add('on'); if (!raf) loop(); }
      } else cursor.classList.remove('on');
    }, { passive: true });
    document.addEventListener('pointerleave', () => cursor.classList.remove('on'));
  }

  /* ---------- Botones magnéticos ---------- */
  if (finePointer && !reduce) {
    $$('[data-mag]').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.18;
        const y = (e.clientY - (r.top + r.height / 2)) * 0.28;
        b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- Galería: filtros ---------- */
  const items = $$('.g');
  $$('.filters button').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('.filters button').forEach((b) => b.setAttribute('aria-pressed', b === btn));
      const f = btn.dataset.f;
      items.forEach((g) => g.classList.toggle('off', f !== 'all' && g.dataset.cat !== f));
    });
  });

  /* ---------- Galería: visor ---------- */
  const lb = $('#lb');
  const lbImg = $('img', lb), lbCap = $('figcaption span', lb), lbNum = $('figcaption small', lb);
  let cur = 0, list = [], opener = null;
  const show = (i) => {
    cur = (i + list.length) % list.length;
    const g = list[cur];
    lbImg.src = g.dataset.full;
    lbImg.alt = g.querySelector('img').alt;
    lbCap.textContent = g.dataset.cap;
    lbNum.textContent = String(cur + 1).padStart(2, '0') + ' / ' + String(list.length).padStart(2, '0');
  };
  const openLb = (g) => {
    list = items.filter((x) => !x.classList.contains('off'));
    opener = g;
    lb.hidden = false; lb.classList.add('open');
    root.classList.add('lb-open'); document.body.classList.add('lock');
    show(list.indexOf(g));
    $('.x', lb).focus();
  };
  const closeLb = () => {
    lb.classList.remove('open'); lb.hidden = true;
    root.classList.remove('lb-open'); document.body.classList.remove('lock');
    if (opener) opener.focus();
  };
  items.forEach((g) => g.addEventListener('click', () => openLb(g)));
  $('.x', lb).addEventListener('click', closeLb);
  $('.pv', lb).addEventListener('click', () => show(cur - 1));
  $('.nx', lb).addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
  addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowRight') show(cur + 1);
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'Tab') { // el foco se queda dentro del visor
      const f = $$('button', lb);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  let tx0 = 0;
  lb.addEventListener('touchstart', (e) => { tx0 = e.changedTouches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    const d = e.changedTouches[0].clientX - tx0;
    if (Math.abs(d) > 50) show(cur + (d < 0 ? 1 : -1));
  }, { passive: true });

  /* ---------- Formulario → mensaje de WhatsApp ---------- */
  const form = $('#wa-form');
  if (form) {
    const fecha = $('#f-fecha');
    const today = new Date();
    fecha.min = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nombre = $('#f-nombre').value.trim();
      const tipo = $('#f-tipo').value;
      const inv = $('#f-inv').value.trim();
      let cuando = '';
      if (fecha.value) {
        const [y, m, d] = fecha.value.split('-').map(Number);
        cuando = new Date(y, m - 1, d).toLocaleDateString('es-CR', { day: 'numeric', month: 'long', year: 'numeric' });
      }
      let msg = 'Hola, les escribo desde la página de Sala de Eventos El Sendero.';
      const que = {
        'Boda': 'una boda', 'Quinceaños': 'una fiesta de quinceaños', 'Cumpleaños': 'un cumpleaños',
        'Baby shower': 'un baby shower', 'Aniversario': 'un aniversario',
        'Reunión familiar': 'una reunión familiar', 'Evento de empresa': 'un evento de empresa'
      }[tipo] || 'un evento';
      msg += ` Quisiera consultar disponibilidad para ${que}`;
      if (cuando) msg += ` para el ${cuando}`;
      if (inv) msg += `, con unos ${inv} invitados`;
      msg += '.';
      if (nombre) msg += ` Mi nombre es ${nombre}.`;
      window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    });
  }

  /* ---------- Hash inicial: baja suave a la sección ---------- */
  safe(() => { if (location.hash && $(location.hash)) setTimeout(() => $(location.hash).scrollIntoView(), 50); });
})();
