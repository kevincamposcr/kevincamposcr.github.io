/* Lo que ve el jugador: portada, agenda y ventana para apartar */
(function () {
  'use strict';
  if (/[?&]dos\b/.test(location.search)) document.documentElement.classList.add('dentro');
  const A = Agenda, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const x = '<svg class="i"><use href="#i-x"/></svg>';
  const may = t => t[0].toUpperCase() + t.slice(1);
  let fecha = A.hoy(), sel = null;
  if (!A.horasLibres(fecha).length) fecha = A.mas(fecha, 1);
  document.querySelectorAll('[data-ej]').forEach(b => { b.onclick = () => avisa(b.dataset.ej); });
  $('#pr').textContent = NEGOCIO.precioDia ? `${A.plata(NEGOCIO.precioDia)} de día y ${A.plata(NEGOCIO.precioNoche)} desde las ${A.h12(NEGOCIO.nocheDesde)}` : 'Consúltelo por teléfono';
  $('#ho').textContent = `De ${A.h12(NEGOCIO.abre)} a ${A.h12(NEGOCIO.cierra)}, todos los días`;

  const MAL = { ocupada: 'Esa hora se acaba de ocupar. Escoja otra.', red: 'No hay conexión. Intente otra vez o llame a la cancha.', muchas: 'Se han pedido muchas horas seguidas. Espere un rato o llame a la cancha.', tope: 'Ese celular ya tiene varias horas apartadas. Llame a la cancha.' };
  function portada() {
    if (A.carga() !== 'lista') {
      $('#t-ini').textContent = '¿Hay cancha hoy?';
      $('#ini-r').textContent = A.carga() === 'falla' ? `No pudimos cargar la agenda. Llame a la cancha al ${NEGOCIO.telefono}.` : 'Cargando las horas libres…';
      $('#ini-h').innerHTML = ''; return;
    }
    const h = A.hoy(), hn = A.ahora().getHours(), noche = f => A.horasLibres(f).filter(k => k >= 18);
    // después de las 9 de la noche ya casi nadie busca para hoy
    const f = hn < 21 && A.horasLibres(h).length ? h : A.mas(h, 1), cuando = f === h ? 'hoy' : 'mañana';
    let hs = noche(f), parte = 'en la noche'; if (!hs.length) { hs = A.horasLibres(f); parte = ''; }
    $('#t-ini').textContent = `¿Hay cancha ${cuando}${parte ? ' en la noche' : ''}?`;
    $('#ini-r').innerHTML = hs.length ? `<b>Sí, ${hs.length === 1 ? 'queda 1 hora' : `quedan ${hs.length} horas`}.</b> Toque la suya y apártela con su nombre y su celular.` : 'Ya no queda campo. Vea los otros días y aparte con tiempo.';
    $('#ini-h').innerHTML = hs.slice(0, 4).map(k => `<button type="button" data-f="${f}" data-h="${k}"><b>${A.h12(k)}</b> <span>${A.CFG.canchas.filter(c => A.libre(f, c.id, k)).length === 2 ? 'Las dos canchas' : 'Cancha ' + A.canchaLibre(f, k)}</span></button>`).join('');
  }
  function dias() {
    const pos = $('#dias').scrollLeft;
    $('#dias').innerHTML = Array.from({ length: A.CFG.dias }, (_, n) => {
      const f = A.mas(A.hoy(), n), n2 = A.horasLibres(f).length, d = A.deIso(f);
      return `<button type="button" data-f="${f}" aria-pressed="${f === fecha}"><span>${n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : A.DIA[d.getDay()].slice(0, 3)}</span> <b>${d.getDate()}</b> <small>${A.carga() !== 'lista' ? '…' : n2 ? n2 + (n2 === 1 ? ' libre' : ' libres') : 'Lleno'}</small></button>`;
    }).join('');
    $('#dias').scrollLeft = pos;
  }
  function agenda() {
    const t = A.fechaL(fecha); $('#ag-dia').textContent = t[0].toUpperCase() + t.slice(1);
    A.pinta($('#canchas-ag'), { fecha, sel });
  }
  function mias() {
    const m = A.mias(), c = $('#mias'); c.hidden = !m.length;
    c.innerHTML = m.length ? '<h3>Sus reservas</h3><ul style="display:grid;gap:10px">' + m.map(r => `<li><b>${may(A.fechaL(r.fecha))}, ${A.rango(r.ini, r.dur)}, Cancha\u00a0${r.cancha}</b><span class="est ${r.estado === 'pend' ? 'pend' : 'ok'}">${r.estado === 'ok' ? 'Confirmada' : r.estado === 'fija' ? 'Fija cada semana. Para soltarla, hable con la cancha' : 'Por confirmar'}</span>${r.estado === 'fija' ? '' : `<button type="button" data-q="${r.id}">Cancelar</button>`}</li>`).join('') + '</ul>' : '';
  }
  const todo = () => { portada(); dias(); agenda(); mias(); };

  // ---- ventana para apartar
  const v = $('#v'); let d = null;
  const cabeza = t => `<div class="vt-c"><h2 id="v-t">${t}</h2><button type="button" class="cie" data-x aria-label="Cerrar">${x}</button></div>`;
  function abre(f, c, h) {
    if (A.carga() !== 'lista') return;
    if (!A.libre(f, c, h)) { avisa(MAL.ocupada); todo(); return; }
    d = { fecha: f, cancha: c, ini: h, dur: 1, nombre: (d && d.nombre) || '', tel: (d && d.tel) || '' }; fecha = f; sel = d; dias(); agenda(); forma(); v.showModal();
  }
  function forma() {
    const p = A.precioV(d.ini, d.dur);
    v.innerHTML = `<form class="vt" novalidate>${cabeza('Aparte su hora')}
      <p class="vt-q"><b>${A.rango(d.ini, d.dur)}</b>${may(A.fechaL(d.fecha))}, Cancha\u00a0${d.cancha}${p ? `<br><strong>${p}</strong>` : ''}</p>
      <fieldset class="cam"><legend>¿Cuánto tiempo?</legend><div class="seg">${[1, 2, 3].map(n => `<button type="button" data-d="${n}" aria-pressed="${n === d.dur}"${A.libre(d.fecha, d.cancha, d.ini, n) ? '' : ' disabled'}>${A.horas(n)}</button>`).join('')}</div></fieldset>
      <div class="cam"><label for="v-n">Su nombre o el del equipo</label><input id="v-n" name="nombre" autocomplete="name" maxlength="40" value="${esc(d.nombre)}" aria-describedby="e-n"><p class="err" id="e-n"></p></div>
      <div class="cam"><label for="v-c">Celular</label><input id="v-c" name="tel" type="tel" inputmode="tel" autocomplete="tel-national" maxlength="16" placeholder="8888 8888" value="${esc(d.tel)}" aria-describedby="e-c"><p class="err" id="e-c"></p></div>
      <input class="oculto" name="web" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="err" id="e-g" role="alert"></p>
      <label class="chk"><input type="checkbox" name="fijo"${d.fijo ? ' checked' : ''}><span>Queremos esta hora fija todas las semanas</span></label>
      <button class="btn" type="submit">Apartar la hora</button>
      <p class="vt-n">La cancha recibe la solicitud y la confirma a su celular.</p></form>`;
  }
  function lista(r) {
    const jugamos = `Jugamos ${A.fechaL(r.fecha)}, de ${A.rango(r.ini, r.dur)}, en ${NEGOCIO.nombre} (Cancha ${r.cancha}).\nQueda ${NEGOCIO.donde}.`;
    const g = n => A.iso(A.deIso(r.fecha)).replace(/-/g, '') + 'T' + String(n).padStart(2, '0') + '0000';
    const cal = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Mejenga en ' + NEGOCIO.nombre) + `&dates=${g(r.ini)}/${g(r.ini + r.dur)}&ctz=America/Costa_Rica&location=` + encodeURIComponent(NEGOCIO.nombre + ', ' + NEGOCIO.donde);
    v.innerHTML = `<div class="vt">${cabeza('Ya quedó apartada')}<p class="vt-q"><b>${A.rango(r.ini, r.dur)}</b>${may(A.fechaL(r.fecha))}, Cancha\u00a0${r.cancha}<br>A nombre de ${esc(r.nombre)}${A.precioV(r.ini, r.dur) ? `<br><strong>${A.precioV(r.ini, r.dur)}</strong>, se paga en la cancha` : ''}</p>
      <p class="vt-n">Nadie más puede tomar esa hora. La cancha se la confirma al ${A.telV(r.tel)}${r.quiereFija ? ' y le dice si puede quedar fija cada semana' : ''}.</p>
      <a class="btn" href="${A.wa(jugamos)}" target="_blank" rel="noopener">Avisarle al equipo por WhatsApp</a>
      <a class="btn btn-l" href="${cal}" target="_blank" rel="noopener">Ponerla en mi calendario</a></div>`;
    $('.btn', v).focus();
  }
  v.addEventListener('click', e => {
    if (e.target === v || e.target.closest('[data-x]')) return v.close();
    const b = e.target.closest('[data-d]'); if (!b) return;
    guardaCampos(); d.dur = +b.dataset.d; forma(); agenda(); $(`[data-d="${d.dur}"]`, v).focus();
  });
  const guardaCampos = () => { const f = $('form', v); if (f) { d.nombre = f.nombre.value; d.tel = f.tel.value; d.fijo = f.fijo.checked; } };
  v.addEventListener('submit', async e => {
    e.preventDefault(); guardaCampos();
    const n = d.nombre.trim(), t = A.telOk(d.tel), mal = (id, er, tx) => { $(id, v).setAttribute('aria-invalid', !!tx); $(er, v).textContent = tx; };
    mal('#v-n', '#e-n', n.length < 2 ? 'Escriba su nombre o el del equipo.' : ''); mal('#v-c', '#e-c', t ? '' : 'Escriba un número de 8 dígitos, por ejemplo 8888 8888.');
    if (n.length < 2) return $('#v-n', v).focus(); if (!t) return $('#v-c', v).focus();
    const b = $('button[type=submit]', v), web = $('[name=web]', v).value; if (b.disabled) return; b.disabled = true; b.textContent = 'Apartando…';
    const x = await A.aparta({ fecha: d.fecha, cancha: d.cancha, ini: d.ini, dur: d.dur, nombre: n, tel: t, quiereFija: d.fijo, mia: true, origen: 'web', web });
    if (!x.ok) {
      if (x.error === 'ocupada') { v.close(); avisa(MAL.ocupada); return todo(); }
      b.disabled = false; b.textContent = 'Apartar la hora'; $('#e-g', v).textContent = MAL[x.error] || 'No se pudo apartar. Intente otra vez o llame a la cancha.'; return;
    }
    sel = null; todo(); lista(x.r);
  });
  v.addEventListener('close', () => { sel = null; agenda(); });

  // ---- toques
  $('#dias').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; fecha = b.dataset.f; dias(); agenda(); $(`[data-f="${fecha}"]`, $('#dias')).focus({ preventScroll: true }); };
  $('#canchas-ag').onclick = e => { const b = e.target.closest('.fr.li'); if (b) abre(fecha, +b.dataset.c, +b.dataset.h); };
  $('#ini-h').onclick = e => { const b = e.target.closest('[data-h]'); if (b) abre(b.dataset.f, A.canchaLibre(b.dataset.f, +b.dataset.h), +b.dataset.h); };
  $('#mias').onclick = async e => { const b = e.target.closest('[data-q]'); if (!b) return; b.disabled = true; const x = await A.cancela(b.dataset.q); b.disabled = false; avisa(x.ok ? 'Se canceló y la hora quedó libre.' : MAL[x.error] || 'No se pudo cancelar. Llame a la cancha.'); };
  let ta; function avisa(t) { const a = $('#aviso'); a.textContent = t.replace(/m\.\.$/, 'm.'); a.hidden = false; clearTimeout(ta); ta = setTimeout(() => { a.hidden = true; }, 4200); }
  A.oye((q, otra) => { todo(); if (otra && q && q.t === 'rechazada') avisa(`La cancha no pudo dejarle la hora de ${A.rango(q.r.ini, q.r.dur)}. Escoja otra.`); if (otra && q && q.t === 'cambia' && q.r.mia && q.r.estado === 'ok') avisa(`La cancha confirmó su hora de ${A.rango(q.r.ini, q.r.dur)}.`); });
  // el botón flotante no tapa la portada, el chat ni el pie
  const tapa = new Set(); const mira = new IntersectionObserver(xs => { xs.forEach(x => (x.isIntersecting ? tapa.add(x.target) : tapa.delete(x.target))); $('#flota').classList.toggle('no', tapa.size > 0); });
  ['.ini', '#asistente', '.pie'].forEach(q => $(q) && mira.observe($(q)));
  setInterval(() => { portada(); dias(); if (!v.open) agenda(); }, 60000);
  todo();
  if (A.real) {
    const va = () => { if (!document.hidden && !v.open) A.refresca(); };
    A.refresca(); setInterval(va, 45000); document.addEventListener('visibilitychange', va);
  }
})();
