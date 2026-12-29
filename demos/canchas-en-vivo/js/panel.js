/* Lo que ve el dueño: el día, lo que falta confirmar y las horas libres para compartir */
(function () {
  'use strict';
  if (/[?&]dos\b/.test(location.search)) document.documentElement.classList.add('dentro');
  const A = Agenda, $ = (s, e = document) => e.querySelector(s);
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const x = '<svg class="i"><use href="#i-x"/></svg>', may = t => t[0].toUpperCase() + t.slice(1);
  const DE = { web: 'Por la página', chat: 'Por el asistente', tel: 'Por teléfono', fijo: 'Fija cada semana' };
  // los contactos inventados no abren llamadas ni mensajes
  const tel = r => (!r.tel ? 'Sin número' : r.ej ? A.telV(r.tel) : `<a href="tel:+506${r.tel}">${A.telV(r.tel)}</a>`);
  let fecha = A.hoy(), d = null; const v = $('#v');
  if (A.ahora().getHours() >= A.CFG.cierra - 1) fecha = A.mas(fecha, 1);

  const MAL = { ocupada: 'Esa hora ya está ocupada.', red: 'No hay conexión. No se guardó el cambio.', clave: 'La sesión se venció. Entre de nuevo.', datos: 'No se pudo hacer el cambio. Actualice y vuelva a intentar.' };
  // hace el cambio, espera la respuesta y avisa cómo quedó
  async function haz(b, p, bien) { if (b) b.disabled = true; const x = await p; if (b) b.disabled = false; if (x.ok) { if (v.open) v.close(); avisa(typeof bien === 'function' ? bien(x) : bien); } else avisa(MAL[x.error] || 'Algo falló. Intente otra vez.'); return x.ok; }
  function todo() {
    const h = A.hoy(), t = A.fechaL(fecha);
    $('#t-dia').textContent = fecha === h ? 'Hoy, ' + t : fecha === A.mas(h, 1) ? 'Mañana, ' + t : may(t);
    $('#ant').disabled = fecha <= h; $('#sig').disabled = fecha >= A.mas(h, A.CFG.dias - 1);
    const del = A.dia(fecha).filter(r => r.estado !== 'cerr'), pl = NEGOCIO.precioDia ? del.reduce((s, r) => s + A.precio(r.ini, r.dur), 0) : null, hs = del.reduce((s, r) => s + r.dur, 0), lib = A.CFG.canchas.reduce((s, c) => s + A.horasLibres(fecha, 1, c.id).length, 0), pd = A.pendientes();
    $('#num').innerHTML = `<div><b>${hs}</b><span>${hs === 1 ? 'hora apartada' : 'horas apartadas'}</span></div><div><b>${lib}</b><span>${lib === 1 ? 'hora libre' : 'horas libres'}</span></div><div><b>${pd.length}</b><span>por confirmar</span></div>${pl == null ? '' : `<div><b>${A.plata(pl)}</b><span>en reservas del día</span></div>`}`;
    A.pinta($('#canchas-pn'), { fecha, dueno: true });
    $('#pd').innerHTML = `<h2>Por confirmar</h2>` + (pd.length ? `<ul class="pd">${pd.map(r => `<li><b>${esc(r.nombre)}</b> <p>${may(A.fechaR(r.fecha))}, ${A.rango(r.ini, r.dur)}, Cancha\u00a0${r.cancha}</p><p class="dq">${DE[r.origen]}, ${tel(r)}${r.quiereFija ? '. La quiere fija cada semana' : ''}</p><div class="bs"><button type="button" class="bt si" data-si="${r.id}">Confirmar</button><button type="button" class="bt" data-no="${r.id}">Rechazar</button></div></li>`).join('')}</ul>` : '<p>No hay solicitudes pendientes. Cuando alguien aparte, aparece aquí.</p>');
    const f = A.horasLibres(fecha), no = f.filter(k => k >= 16), usa = no.length ? no : f, dd = fecha === h ? 'hoy' : fecha === A.mas(h, 1) ? 'mañana' : A.fechaR(fecha);
    $('#lib').textContent = usa.length ? `${may(dd)} ${usa.length === 1 ? 'queda' : 'quedan'} ${usa.map(k => A.h12(k)).join(', ')} ${usa.length === 1 ? 'Mándela' : 'Mándelas'} a sus grupos con un toque.` : `${may(dd)} está lleno.`;
    $('#lib-b').hidden = !usa.length;
    $('#lib-b').href = A.wa(`Horas libres ${dd} en ${NEGOCIO.nombre}:\n${usa.map(k => '- ' + A.h12(k)).join('\n')}\n\nAparte la suya aquí: ${new URL('index.html', location.href).href}#agenda`);
  }

  // ---- ventana
  const cab = t => `<div class="vt-c"><h2 id="v-t">${t}</h2><button type="button" class="cie" data-x aria-label="Cerrar">${x}</button></div>`;
  function anota(c, h) {
    const libres = A.CFG.canchas.flatMap(k => A.horasLibres(fecha, 1, k.id).map(q => ({ c: k.id, h: q })));
    if (!libres.length) return avisa('Ese día ya no tiene horas libres.');
    const u = libres.find(k => k.c === c && k.h === h) || libres.find(k => k.h >= 18) || libres[0]; d = { fecha, cancha: u.c, ini: u.h, dur: 1, nombre: '', tel: '' }; forma(libres);
    if (!v.open) v.showModal();
  }
  function forma() {
    const op = A.CFG.canchas.flatMap(k => A.horasLibres(fecha, 1, k.id).map(q => `<option value="${k.id}-${q}"${k.id === d.cancha && q === d.ini ? ' selected' : ''}>${k.n}, ${A.h12(q)}</option>`)).join('');
    v.innerHTML = `<form class="vt" novalidate>${cab('Anotar reserva')}<p class="vt-n">${may(A.fechaL(fecha))}. Para cuando le llaman o le escriben.</p>
      <div class="cam"><label for="v-h">Cancha y hora</label><select id="v-h" name="ch" style="width:100%;min-height:52px;padding:8px 12px;border:1.5px solid #8a998e;border-radius:4px;background:#fff">${op}</select></div>
      <fieldset class="cam"><legend>¿Cuánto tiempo?</legend><div class="seg">${[1, 2, 3].map(n => `<button type="button" data-d="${n}" aria-pressed="${n === d.dur}"${A.libre(d.fecha, d.cancha, d.ini, n) ? '' : ' disabled'}>${A.horas(n)}</button>`).join('')}</div></fieldset>
      <div class="cam"><label for="v-n">Nombre o equipo</label><input id="v-n" name="nombre" maxlength="40" value="${esc(d.nombre)}" aria-describedby="e-n"><p class="err" id="e-n"></p></div>
      <div class="cam"><label for="v-c">Celular (opcional)</label><input id="v-c" name="tel" type="tel" inputmode="tel" maxlength="16" value="${esc(d.tel)}"></div>
      <button class="btn" type="submit">Guardar</button><button class="btn btn-l" type="button" data-cerrar>Cerrar esta hora por mantenimiento</button></form>`;
  }
  function detalle(r) {
    const cerr = r.estado === 'cerr';
    const wa = r.tel ? `https://wa.me/506${r.tel}?text=${encodeURIComponent(`Hola, ${r.nombre}. Le confirmo la Cancha ${r.cancha} ${A.fechaR(r.fecha)}, de ${A.rango(r.ini, r.dur)}. Lo esperamos en ${NEGOCIO.nombre}.`)}` : '';
    v.innerHTML = `<div class="vt">${cab(cerr ? 'Hora cerrada' : esc(r.nombre))}<p class="vt-q"><b>${A.rango(r.ini, r.dur)}</b>${esc(may(A.fechaL(r.fecha)))}, Cancha\u00a0${r.cancha}</p>
      ${cerr ? '' : `<dl class="det"><div><dt>Celular</dt><dd>${r.tel ? tel(r) : 'Sin número'}</dd></div>${A.precioV(r.ini, r.dur) ? `<div><dt>Precio</dt><dd>${A.precioV(r.ini, r.dur)}</dd></div>` : ''}<div><dt>Cómo llegó</dt><dd>${DE[r.origen]}</dd></div><div><dt>Estado</dt><dd>${r.estado === 'pend' ? 'Por confirmar' : 'Confirmada'}</dd></div></dl>`}
      <div class="ap">${r.estado === 'pend' ? `<button type="button" class="bt si" data-si="${r.id}">Confirmar</button>` : ''}
      ${cerr || !wa ? '' : r.ej ? '<button type="button" class="bt" data-ej>Escribirle por WhatsApp</button>' : `<a class="bt" href="${wa}" target="_blank" rel="noopener">Escribirle por WhatsApp</a>`}
      ${cerr || r.fijo ? '' : `<button type="button" class="bt" data-fi="${r.id}">Dejarla fija todas las semanas</button>`}
      <button type="button" class="bt rojo" data-qu="${r.id}"${r.fijo ? ` data-fe="${r.fecha}"` : ''}>${cerr ? 'Volver a abrirla' : r.fijo ? 'Liberar solo este día' : 'Cancelar la reserva'}</button>
      ${r.fijo ? `<button type="button" class="bt rojo" data-qu="${r.id}">Quitar la hora fija</button>` : ''}</div></div>`;
    v.showModal();
  }
  v.addEventListener('click', e => {
    if (e.target === v || e.target.closest('[data-x]')) return v.close();
    const b = e.target.closest('button'); if (!b) return; const q = b.dataset;
    if (q.d) { d.nombre = $('#v-n').value; d.tel = $('#v-c').value; d.dur = +q.d; forma(); $(`[data-d="${d.dur}"]`, v).focus(); }
    if ('cerrar' in q) haz(b, A.aparta({ fecha: d.fecha, cancha: d.cancha, ini: d.ini, dur: d.dur, nombre: '', tel: '', estado: 'cerr', origen: 'tel' }), 'La hora quedó cerrada. Nadie la puede apartar.');
    if ('ej' in q) { v.close(); avisa('Es un contacto de ejemplo. Con uno real, aquí se abre WhatsApp con la confirmación escrita.'); }
    if (q.fi) haz(b, A.fija(q.fi), x => { const n = x.choques; return n ? `Quedó fija. ${n === 1 ? 'Hay 1 semana' : `Hay ${n} semanas`} en que esa hora ya estaba apartada.` : 'Quedó fija todas las semanas.'; });
    if (q.qu) haz(b, A.quita(q.qu, q.fe), 'Listo, la hora quedó libre.');
    if (q.si) haz(b, A.confirma(q.si), 'Confirmada.');
  });
  v.addEventListener('change', e => { if (e.target.id !== 'v-h') return; const [c, h] = e.target.value.split('-').map(Number); d.nombre = $('#v-n').value; d.tel = $('#v-c').value; Object.assign(d, { cancha: c, ini: h }); if (!A.libre(d.fecha, c, h, d.dur)) d.dur = 1; forma(); $('#v-h').focus(); });
  v.addEventListener('submit', e => {
    e.preventDefault(); const n = $('#v-n').value.trim(); if (n.length < 2) { $('#v-n').setAttribute('aria-invalid', 'true'); $('#e-n').textContent = 'Escriba un nombre para reconocerla.'; return $('#v-n').focus(); }
    haz($('button[type=submit]', v), A.aparta({ fecha: d.fecha, cancha: d.cancha, ini: d.ini, dur: d.dur, nombre: n, tel: A.telOk($('#v-c').value), estado: 'ok', origen: 'tel' }), 'Anotada. Ya nadie más la puede apartar.');
  });

  $('#canchas-pn').onclick = e => { const b = e.target.closest('.fr'); if (!b) return; const c = +b.dataset.c, h = +b.dataset.h, r = A.en(fecha, c, h); if (r) detalle(r); else anota(c, h); };
  $('#pd').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.si) haz(b, A.confirma(b.dataset.si), 'Confirmada.'); if (b.dataset.no) haz(b, A.quita(b.dataset.no), 'Rechazada. La hora quedó libre.'); };
  $('#nueva').onclick = () => anota();
  const ve = n => { fecha = A.mas(fecha, n); todo(); };
  $('#ant').onclick = () => ve(-1); $('#sig').onclick = () => ve(1); $('#hy').onclick = () => { fecha = A.hoy(); todo(); };
  $('#rei').onclick = () => { A.reinicia(); avisa('La demostración empezó de nuevo.'); };
  let ta; function avisa(t) { const a = $('#aviso'); a.textContent = t.replace(/m\.\.$/, 'm.'); a.hidden = false; clearTimeout(ta); ta = setTimeout(() => { a.hidden = true; }, 4600); }
  A.oye((q, otra) => { if (q && q.t === 'salio') return puerta(); if (otra && q && q.t === 'nueva') { if (!v.open) fecha = q.r.fecha; avisa(`Nueva reserva: ${q.r.nombre}, ${A.fechaR(q.r.fecha)}, ${A.rango(q.r.ini, q.r.dur)}.`); } todo(); });

  // ---- la clave, solo en el sistema de verdad. El enlace para crearla trae un código de un solo uso después del #
  let codigo = A.real ? (location.hash.match(/^#activar=([0-9a-f]{32})$/) || [])[1] : '';
  function puerta() { const dentro = !codigo && (!A.real || A.dentro()); $('#entra').hidden = dentro || !!codigo; $('#crea').hidden = !codigo; $('#todo').hidden = !dentro; $('#nueva').hidden = !dentro; $('#act').hidden = $('#sal').hidden = !(A.real && dentro); if (!dentro && v.open) v.close(); }
  const NO = { clave: 'Esa no es la clave. Revísela.', espere: 'Hubo muchos intentos. Espere 10 minutos.', sinclave: 'Este panel todavía no tiene clave. Ábralo con el enlace que le dieron para crearla.', codigo: 'Ese enlace ya se usó o se venció. Pida uno nuevo.', corta: 'La clave tiene que llevar al menos 8 caracteres.', red: 'No hay conexión. Intente otra vez.' };
  $('#ent').addEventListener('submit', async e => {
    e.preventDefault(); const b = $('#ent-b'), c = $('#cl').value; if (!c) return; b.disabled = true; b.textContent = 'Entrando…';
    const x = await A.entra(c); b.disabled = false; b.textContent = 'Entrar'; $('#e-cl').textContent = x.ok ? '' : NO[x.error] || 'Algo falló. Intente otra vez.';
    if (x.ok) { $('#cl').value = ''; puerta(); todo(); }
  });
  $('#cre').addEventListener('submit', async e => {
    e.preventDefault(); const b = $('#cre-b'), c = $('#cl1').value, mal = t => { $('#e-cre').textContent = t; };
    if (c.length < 8) return mal(NO.corta);
    if (c !== $('#cl2').value) return mal('Las dos claves no son iguales.');
    mal(''); b.disabled = true; b.textContent = 'Guardando…';
    const x = await A.activa(codigo, c); b.disabled = false; b.textContent = 'Guardar mi clave';
    if (!x.ok) return mal(NO[x.error] || 'Algo falló. Intente otra vez.');
    codigo = ''; history.replaceState(null, '', location.pathname + location.search); $('#cl1').value = $('#cl2').value = ''; puerta(); todo(); avisa('Listo, su clave quedó guardada.');
  });
  $('#sal').onclick = async () => { await A.sale(); puerta(); };
  $('#act').onclick = async e => { const b = e.target; b.disabled = true; const x = await A.lista(); b.disabled = false; avisa(x.ok ? 'Ya está al día.' : MAL[x.error] || 'Algo falló. Intente otra vez.'); };
  puerta(); todo();
  if (A.real) {
    const va = () => { if (A.dentro() && !document.hidden) A.lista(); };
    if (A.dentro() && !codigo) A.lista().then(x => { if (x.error === 'red') avisa(MAL.red); });
    setInterval(va, 45000); document.addEventListener('visibilitychange', va);
  } else setInterval(todo, 60000);
})();
