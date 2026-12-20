/* ==========================================================
   La Quinta de las Flores · comportamiento de la página
   ========================================================== */
(function () {
  'use strict';

  /* ---------- CONFIGURACIÓN (lo único que se cambia) ----------
     Número oficial de WhatsApp del negocio (8920 7038), en formato
     internacional, sin "+" ni espacios. */
  var WA_NUMBER = '50689207038';

  /* Mensajes predefinidos según el botón (data-wa="...") */
  var WA_MSG = {
    general: 'Hola, quiero consultar disponibilidad en La Quinta de las Flores.',
    hospedaje: 'Hola, me interesa el hospedaje en La Quinta de las Flores. Quiero consultar disponibilidad para ___ personas.',
    cabanas: 'Hola, me interesa hospedarme en las cabañas de La Quinta de las Flores. Quiero consultar disponibilidad para ___ personas.',
    casa: 'Hola, me interesa la casa grande de La Quinta de las Flores. Quiero consultar disponibilidad para ___ personas.',
    'parejas-hospedaje': 'Hola, quiero consultar el hospedaje para parejas en La Quinta de las Flores.',
    'parejas-pase': 'Hola, quiero consultar el pase del día para parejas en La Quinta de las Flores.',
    catering: 'Hola, quiero cotizar el servicio de catering para un evento en La Quinta de las Flores.',
    salon: 'Hola, quiero cotizar el salón de eventos de La Quinta de las Flores para una actividad.',
    pase: 'Hola, quiero consultar por el pase del día en La Quinta de las Flores.',
    alimentacion: 'Hola, quiero consultar las opciones de alimentación para mi estadía en La Quinta de las Flores.'
  };

  var d = document;
  var root = d.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }

  /* ---------- Enlaces de WhatsApp ---------- */
  $$('.wa').forEach(function (a) {
    var m = WA_MSG[a.getAttribute('data-wa')] || WA_MSG.general;
    a.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(m);
  });

  /* ---------- Pantalla de entrada ---------- */
  var intro = $('#intro');
  function endIntro() {
    if (!intro) return;
    intro.classList.add('done');
    root.classList.add('ready');
    startHero();
  }
  var seen = false;
  try { seen = sessionStorage.getItem('qf-intro') === '1'; } catch (e) {}
  if (intro && !reduce && !seen) {
    setTimeout(endIntro, 1500);
    try { sessionStorage.setItem('qf-intro', '1'); } catch (e) {}
  } else {
    if (intro) intro.style.display = 'none';
    root.classList.add('ready');
    requestAnimationFrame(startHero);
  }

  /* ---------- Título principal: palabra por palabra ---------- */
  function splitWords(el) {
    var n = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = d.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(d.createTextNode(' ')); return; }
            var w = d.createElement('span'); w.className = 'w';
            var wi = d.createElement('span'); wi.className = 'wi';
            wi.style.setProperty('--i', n++); wi.textContent = t;
            w.appendChild(wi); frag.appendChild(w);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1) { walk(c); }
      });
    })(el);
  }
  var h1 = $('h1.split');
  if (h1) { h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim()); splitWords(h1); }
  function startHero() { if (h1) requestAnimationFrame(function () { h1.classList.add('in'); }); }

  /* ---------- Aviso de demo ---------- */
  var notice = $('#notice');
  if ($('#noticeX')) $('#noticeX').addEventListener('click', function () { notice.classList.add('gone'); });

  /* ---------- Encabezado y botón flotante ---------- */
  var header = $('#header');
  var fab = $('.fab');
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    header.classList.toggle('scrolled', y > 40);
    if (fab) fab.classList.toggle('on', y > 480);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menú móvil ---------- */
  var menu = $('#menu'), burger = $('#burger');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', String(!open));
    burger.setAttribute('aria-expanded', String(open));
    d.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function () { setMenu(true); });
  $('#menuX').addEventListener('click', function () { setMenu(false); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- Revelado al hacer scroll ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' }) : null;
  $$('.reveal, .reveal-img').forEach(function (el) { io ? io.observe(el) : el.classList.add('in'); });

  /* ---------- Contadores ---------- */
  var cio = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      var el = e.target, to = +el.getAttribute('data-count'), t0 = null;
      if (reduce) { el.textContent = to; return; }
      (function step(t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / 1400, 1), k = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(to * k);
        if (p < 1) requestAnimationFrame(step);
      })(performance.now());
    });
  }, { threshold: 0.6 }) : null;
  $$('[data-count]').forEach(function (el) { if (cio && !reduce) { el.textContent = '0'; cio.observe(el); } });

  /* ---------- Paralaje suave ---------- */
  var par = $$('[data-parallax]');
  var ticking = false;
  function parallax() {
    ticking = false;
    var vh = window.innerHeight;
    par.forEach(function (el) {
      var r = el.parentNode.getBoundingClientRect();
      if (r.bottom < -400 || r.top > vh + 400) return;
      var c = (r.top + r.height / 2 - vh / 2);
      var lim = Math.max((el.offsetHeight - el.parentNode.offsetHeight) / 2 - 2, 0); /* no pasar del sobrante */
      var v = Math.max(-lim, Math.min(lim, c * -parseFloat(el.getAttribute('data-parallax'))));
      el.style.translate = '0 ' + v.toFixed(1) + 'px';
    });
  }
  if (!reduce && par.length) {
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } }, { passive: true });
    window.addEventListener('resize', parallax);
    parallax();
  }

  /* ---------- Carrusel del salón ---------- */
  var rail = $('#rail'), bar = $('#railBar');
  if (rail) {
    function step() { var f = rail.querySelector('figure'); return f ? f.getBoundingClientRect().width + 22 : 300; }
    $('#railPrev').addEventListener('click', function () { rail.scrollBy({ left: -step(), behavior: 'smooth' }); });
    $('#railNext').addEventListener('click', function () { rail.scrollBy({ left: step(), behavior: 'smooth' }); });
    function prog() {
      var max = rail.scrollWidth - rail.clientWidth;
      var vis = rail.clientWidth / rail.scrollWidth;
      bar.style.width = Math.max(vis * 100, 12) + '%';
      var track = bar.parentNode.clientWidth - bar.clientWidth;
      bar.style.transform = 'translateX(' + (max > 0 ? (rail.scrollLeft / max) * track : 0) + 'px)';
    }
    rail.addEventListener('scroll', prog, { passive: true });
    window.addEventListener('resize', prog);
    prog();
    /* arrastrar con el mouse */
    var down = false, sx = 0, sl = 0, moved = false;
    rail.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 4) { moved = true; rail.classList.add('drag'); }
      rail.scrollLeft = sl - dx;
    });
    window.addEventListener('pointerup', function () { down = false; rail.classList.remove('drag'); });
  }

  /* ---------- Galería: filtros ---------- */
  var items = $$('.gal__i');
  var lbItems = $$('.gal__i, .cab-gal__i');
  $$('.filters button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.filters button').forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-selected', 'false'); });
      b.classList.add('on'); b.setAttribute('aria-selected', 'true');
      var f = b.getAttribute('data-f');
      items.forEach(function (a, i) {
        var ok = f === 'all' || a.getAttribute('data-cat') === f;
        a.hidden = !ok;
        a.classList.remove('show');
        if (ok) { void a.offsetWidth; a.style.animationDelay = (i % 8) * 40 + 'ms'; a.classList.add('show'); }
      });
    });
  });

  /* ---------- Visor de fotos ---------- */
  var lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap'), lbCount = $('#lbCount');
  var cur = 0, list = [], lastFocus = null;
  /* La lista del visor es la del grupo (galería general o cabañas) de la foto abierta */
  function visible(a) {
    var g = a.closest('[data-lbgroup]');
    return lbItems.filter(function (x) { return x.closest('[data-lbgroup]') === g && !x.hidden; });
  }
  function show(i) {
    cur = (i + list.length) % list.length;
    var a = list[cur];
    lbImg.style.opacity = 0;
    var src = a.getAttribute('href');
    var im = new Image();
    im.onload = function () { lbImg.src = src; lbImg.alt = a.getAttribute('data-cap'); lbImg.style.opacity = 1; };
    im.src = src;
    lbCap.textContent = a.getAttribute('data-cap');
    lbCount.textContent = (cur + 1) + ' / ' + list.length;
  }
  function openLb(a) {
    list = visible(a); lastFocus = d.activeElement;
    lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
    d.body.style.overflow = 'hidden';
    show(list.indexOf(a));
    $('#lbX').focus();
  }
  function closeLb() {
    lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true');
    d.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  lbItems.forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); openLb(a); }); });
  $('#lbX').addEventListener('click', closeLb);
  $('#lbP').addEventListener('click', function () { show(cur - 1); });
  $('#lbN').addEventListener('click', function () { show(cur + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb__fig')) closeLb(); });
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (lb.classList.contains('open')) closeLb(); else if (menu.classList.contains('open')) setMenu(false); }
    if (!lb.classList.contains('open')) return;
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (tx === null) return;
    var dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
  });
})();
