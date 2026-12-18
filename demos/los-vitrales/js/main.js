/* Los Vitrales — comportamiento de la página (sin dependencias).
   Diseñado por Kevin Campos Vega. */
(function () {
  'use strict';

  // Número de WhatsApp del salón (sin +, con código de país). Cambiar aquí si hace falta.
  var WA_NUMBER = '50683399518';

  /* 1. Enlaces de WhatsApp con mensaje predefinido: <a data-wa="mensaje"> */
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(a.getAttribute('data-wa'));
    a.target = '_blank';
    a.rel = 'noopener';
  });

  /* 2. Encabezado: sombra al bajar + menú móvil */
  var header = document.querySelector('.site-header');
  var onScroll = function () { header.classList.toggle('is-stuck', window.scrollY > 8); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  var menuBtn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    nav.classList.toggle('is-open', open);
  }
  menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* 2b. WhatsApp flotante: se oculta mientras el botón de la portada está a la vista */
  var float = document.querySelector('.wa-float');
  var heroCta = document.querySelector('.hero__actions');
  if (float && heroCta && 'IntersectionObserver' in window) {
    float.classList.add('is-hidden');
    new IntersectionObserver(function (entries) {
      float.classList.toggle('is-hidden', entries[0].isIntersecting);
    }, { threshold: 0.6 }).observe(heroCta);
  }

  /* 3. La glorieta: de día / de noche (tabs con flechas) */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.toggle__btn'));
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      panel.classList.toggle('is-on', on);
      panel.setAttribute('aria-hidden', String(!on));
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        selectTab(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length], true);
      }
    });
  });

  /* 4. Galería: los vidrios se encienden al entrar en pantalla */
  var figs = Array.prototype.slice.call(document.querySelectorAll('.mosaic figure'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var img = en.target.querySelector('img');
          var show = function () { en.target.classList.add('is-lit'); };
          if (img.complete) show(); else { img.addEventListener('load', show, { once: true }); img.addEventListener('error', show, { once: true }); }
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    figs.forEach(function (f) { io.observe(f); });
  } else {
    figs.forEach(function (f) { f.classList.add('is-lit'); });
  }

  /* 5. Visor de fotografías */
  var box = document.getElementById('lightbox');
  var boxImg = document.getElementById('lightbox-img');
  var boxCap = document.getElementById('lightbox-cap');
  var current = 0;
  function show(i) {
    current = (i + figs.length) % figs.length;
    var img = figs[current].querySelector('img');
    boxImg.src = img.currentSrc || img.src;
    boxImg.alt = img.alt;
    boxCap.textContent = img.alt;
  }
  figs.forEach(function (f, i) {
    f.querySelector('button').addEventListener('click', function () {
      show(i);
      if (box.showModal) box.showModal(); else box.setAttribute('open', '');
    });
  });
  box.querySelector('.lightbox__close').addEventListener('click', function () { box.close(); });
  box.querySelector('.lightbox__nav--prev').addEventListener('click', function () { show(current - 1); });
  box.querySelector('.lightbox__nav--next').addEventListener('click', function () { show(current + 1); });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
  box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
})();
