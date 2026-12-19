/* Vidrios y remodelaciones Universal — demo de catálogo.
   El número de WhatsApp sale de window.WA_NUMBER (se cambia en index.html, al final).
   En esta propuesta es un número de PRUEBA. */
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Botones "Cotizar": cada uno abre WhatsApp con su mensaje ---- */
  function waLink(que) {
    var texto = "Hola, vi el catálogo de " + (window.NEGOCIO || "Vidrios Universal") + " y quiero cotizar " +
      (que || "un trabajo en vidrio") + ".\n\nMedidas aproximadas (ancho x alto): \nLugar de la obra: ";
    return "https://wa.me/" + window.WA_NUMBER + "?text=" + encodeURIComponent(texto);
  }
  var qs = document.querySelectorAll("[data-q]");
  for (var i = 0; i < qs.length; i++) {
    qs[i].setAttribute("href", waLink(qs[i].getAttribute("data-q")));
    qs[i].setAttribute("target", "_blank");
    qs[i].setAttribute("rel", "noopener");
  }

  /* ---- Hojas corredizas del hero: se abren una sola vez ---- */
  var panes = document.querySelector(".panes");
  if (panes) {
    if (reduce) {
      panes.classList.add("is-done");
    } else {
      var open = function () {
        panes.classList.add("is-open");
        setTimeout(function () { panes.classList.add("is-done"); }, 2000);
      };
      var img = document.querySelector(".hero__media > img");
      var go = function () { setTimeout(open, 450); };
      if (img && !img.complete) { img.addEventListener("load", go); img.addEventListener("error", go); } else { go(); }
    }
  }

  /* ---- Índice activo en la barra del catálogo ---- */
  var chips = document.querySelectorAll(".catnav a.chip");
  var map = {};
  for (var c = 0; c < chips.length; c++) { map[chips[c].getAttribute("href").slice(1)] = chips[c]; }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        for (var k in map) { map[k].removeAttribute("aria-current"); }
        var chip = map[en.target.id];
        if (chip) {
          chip.setAttribute("aria-current", "true");
          var list = chip.parentNode;
          list.scrollTo({ left: chip.offsetLeft - 24, behavior: reduce ? "auto" : "smooth" });
        }
      });
    }, { rootMargin: "-35% 0px -60% 0px" });
    for (var id in map) { var sec = document.getElementById(id); if (sec) io.observe(sec); }
  }

  /* ---- Botón flotante: aparece al pasar el hero y se esconde donde ya hay botones grandes ---- */
  var fab = document.getElementById("fab");
  if (fab) {
    var onScroll = function () { fab.classList.toggle("is-on", window.scrollY > 520); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    if ("IntersectionObserver" in window) {
      var seen = 0;
      var fo = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { seen += en.isIntersecting ? 1 : -1; });
        fab.classList.toggle("is-off", seen > 0);
      });
      var how = document.getElementById("cotizar"), foot = document.querySelector(".foot");
      if (how) fo.observe(how);
      if (foot) fo.observe(foot);
    }
  }

  /* ---- Visor de fotos ---- */
  var lb = document.getElementById("lb");
  if (!lb || typeof lb.showModal !== "function") return;
  var lbImg = document.getElementById("lbImg"), lbAlt = document.getElementById("lbAlt"), lbCount = document.getElementById("lbCount");
  var set = [], idx = 0, lastBtn = null;

  function show(n) {
    idx = (n + set.length) % set.length;
    var b = set[idx];
    lbImg.src = b.getAttribute("data-full");
    lbImg.alt = b.getAttribute("data-alt");
    lbAlt.textContent = b.getAttribute("data-alt");
    lbCount.textContent = (idx + 1) + " de " + set.length;
  }
  function openLb(btn) {
    set = Array.prototype.slice.call(btn.parentNode.querySelectorAll(".shot"));
    lastBtn = btn;
    show(set.indexOf(btn));
    lb.showModal();
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".shot") : null;
    if (b) openLb(b);
  });
  document.getElementById("lbClose").addEventListener("click", function () { lb.close(); });
  document.getElementById("lbPrev").addEventListener("click", function () { show(idx - 1); });
  document.getElementById("lbNext").addEventListener("click", function () { show(idx + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
  lb.addEventListener("close", function () { if (lastBtn) lastBtn.focus(); lbImg.removeAttribute("src"); });
  lb.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { show(idx - 1); }
    else if (e.key === "ArrowRight") { show(idx + 1); }
  });
  var x0 = null;
  lb.addEventListener("touchstart", function (e) { x0 = e.changedTouches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) { show(idx + (dx < 0 ? 1 : -1)); }
    x0 = null;
  }, { passive: true });
})();
