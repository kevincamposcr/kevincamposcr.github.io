/* Tintun Party Playground — comportamiento de la página.
   Diseñado por Kevin Campos Vega. Sin dependencias.
   El número de WhatsApp del negocio se cambia en una sola línea (WA). */
(function () {
  "use strict";
  var WA = "50671246728"; // WhatsApp de Tintun Party: 7124-6728
  var doc = document, root = doc.documentElement;
  var still = /[?&]static\b/.test(location.search);
  if (!still) root.classList.add("js"); else root.classList.add("static");

  /* ---------- Menú móvil ---------- */
  var toggle = doc.querySelector(".nav__toggle"), menu = doc.getElementById("menu");
  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    toggle.querySelector("use").setAttribute("href", open ? "#i-x" : "#i-list");
    doc.body.style.overflow = open ? "hidden" : "";
  }
  toggle.addEventListener("click", function () { setMenu(!menu.classList.contains("is-open")); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("is-open")) { setMenu(false); toggle.focus(); } });
  window.matchMedia("(min-width:1000px)").addEventListener("change", function (m) { if (m.matches) setMenu(false); });

  /* ---------- Entrada al hacer scroll ---------- */
  var reveals = [].slice.call(doc.querySelectorAll(".reveal"));
  if (still || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (items) {
      items.forEach(function (it) { if (it.isIntersecting) { it.target.classList.add("in"); io.unobserve(it.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Botón flotante de WhatsApp: aparece al salir de la portada ---------- */
  var fab = doc.querySelector(".fab"), hero = doc.getElementById("inicio");
  if (fab && hero && "IntersectionObserver" in window) {
    new IntersectionObserver(function (items) { fab.classList.toggle("is-on", !items[0].isIntersecting); }, { threshold: 0.08 }).observe(hero);
  } else if (fab) { fab.classList.add("is-on"); }

  /* ---------- Enlace activo en el menú ---------- */
  var links = [].slice.call(doc.querySelectorAll(".nav__links a"));
  if ("IntersectionObserver" in window && !still) {
    var spy = new IntersectionObserver(function (items) {
      items.forEach(function (it) {
        if (!it.isIntersecting) return;
        links.forEach(function (a) { a.toggleAttribute("aria-current", a.getAttribute("href") === "#" + it.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["lugar", "paquetes", "galeria", "horarios", "ubicacion"].forEach(function (id) { var s = doc.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- Galería con filtro ---------- */
  var tiles = [].slice.call(doc.querySelectorAll(".tile"));
  var chips = [].slice.call(doc.querySelectorAll(".chip"));
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var f = chip.getAttribute("data-filter");
      chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c === chip)); });
      tiles.forEach(function (t) { t.hidden = !(f === "todo" || t.getAttribute("data-cat") === f); });
    });
  });

  /* ---------- Visor de fotos ---------- */
  var lb = doc.getElementById("lightbox"), lbSlot = doc.getElementById("lb-slot"), lbCap = doc.getElementById("lb-cap");
  var lbImg = doc.createElement("img"); lbImg.id = "lb-img"; lbSlot.replaceWith(lbImg);
  var list = [], idx = 0;
  function show(i) {
    idx = (i + list.length) % list.length;
    var t = list[idx], img = t.querySelector("img");
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = t.querySelector(".tile__label").textContent;
  }
  tiles.forEach(function (t) {
    t.addEventListener("click", function () {
      list = tiles.filter(function (x) { return !x.hidden; });
      if (typeof lb.showModal !== "function") return;
      show(list.indexOf(t)); lb.showModal();
    });
  });
  lb.querySelector(".lightbox__close").addEventListener("click", function () { lb.close(); });
  lb.querySelector(".lightbox__prev").addEventListener("click", function () { show(idx - 1); });
  lb.querySelector(".lightbox__next").addEventListener("click", function () { show(idx + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lightbox__in")) lb.close(); });
  lb.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") show(idx - 1); if (e.key === "ArrowRight") show(idx + 1); });
  var x0 = null;
  lb.addEventListener("touchstart", function (e) { x0 = e.changedTouches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
  });

  /* ---------- Formulario: arma el mensaje y abre WhatsApp ---------- */
  var form = doc.getElementById("book-form");
  var fecha = doc.getElementById("f-fecha");
  var hoy = new Date(); hoy.setMinutes(hoy.getMinutes() - hoy.getTimezoneOffset());
  fecha.min = hoy.toISOString().slice(0, 10);
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var paquete = doc.getElementById("f-paquete").value;
    var ninos = doc.getElementById("f-ninos").value.trim();
    var adultos = doc.getElementById("f-adultos").value.trim();
    var lines = ["Hola, quisiera reservar una fiesta en Tintun Party.", ""];
    if (fecha.value) {
      var d = new Date(fecha.value + "T12:00:00");
      lines.push("Fecha: " + d.toLocaleDateString("es-CR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }));
    }
    if (paquete) lines.push("Paquete: " + paquete);
    if (ninos) lines.push("Niños: " + ninos);
    if (adultos) lines.push("Adultos: " + adultos);
    lines.push("", "¿Tienen disponibilidad?");
    window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener");
  });
})();
