/* Lo que ve el dueño: el mes, lo que falta confirmar, los adelantos y las fechas libres para compartir */
(function () {
  'use strict';
  if (/[?&]dos\b/.test(location.search)) document.documentElement.classList.add('dentro');
  const N = NEGOCIO, A = Agenda, $ = (s, e = document) => e.querySelector(s), esc = A.esc, may = A.may;
  let mes; const alMes = () => { const p0 = A.pendientes()[0], d0 = A.deIso(p0 ? p0.fecha : A.mas(A.hoy(), A.real ? 0 : 10)); mes = { a: d0.getFullYear(), m: d0.getMonth() }; }; alMes();
  const v = $('#v'), tp = r => A.de(N.tipos, r.tipo).n, tu = r => A.de(N.turnos, r.turno);

  function todo() {
    const h = A.deIso(A.hoy()), u = A.deIso(A.ultimo()), n = mes.a * 12 + mes.m, del = A.delMes(mes.a, mes.m).filter(x => x.estado === 'ok'), pd = A.pendientes();
    $('#ca-t').textContent = `${may(A.MES[mes.m])} ${mes.a}`;
    $('#ca-a').disabled = n <= h.getFullYear() * 12 + h.getMonth(); $('#ca-s').disabled = n >= u.getFullYear() * 12 + u.getMonth();
    const sin = del.filter(x => !x.adelanto).length;
    $('#num').innerHTML = `<div><b>${del.length}</b><span>${del.length === 1 ? 'evento apartado' : 'eventos apartados'}</span></div><div><b>${sin}</b><span>${sin === 1 ? 'adelanto pendiente' : 'adelantos pendientes'}</span></div><div><b>${A.plata(del.reduce((s, x) => s + A.cuenta(x).total, 0))}</b><span>en eventos del mes</span></div>`;
    A.mes($('#ca'), { ...mes, dueno: true });
    $('#pd').innerHTML = `<h2>Por confirmar</h2>` + (pd.length ? `<ul class="pd">${pd.map(r => {
      const oc = A.ocupado(r.fecha, r.turno), otra = pd.some(x => x.id !== r.id && x.fecha === r.fecha && x.turno === r.turno);
      return `<li><b>${esc(r.nombre)}</b><p>${tp(r)}, ${r.invitados} invitados<br>${may(A.fechaL(r.fecha))}, ${tu(r).n.toLowerCase()}</p><p class="pl">${A.plata(A.cuenta(r).total)}</p>${oc ? '<p class="ojo">Esa fecha ya se apartó.</p>' : otra ? '<p class="ojo">Hay otra solicitud para esta misma fecha.</p>' : ''}<div class="bs">${oc ? '' : `<button type="button" class="bt si" data-si="${r.id}">Confirmar</button>`}<button type="button" class="bt" data-ve="${r.id}">Ver detalle</button></div></li>`; }).join('')}</ul>` : '<p>No hay solicitudes pendientes. Cuando alguien mande una desde la página, aparece aquí.</p>');
    const l = libres();
    $('#lib').textContent = l.length ? `En ${A.MES[mes.m]} ${l.length === 1 ? 'queda 1 turno libre' : `quedan ${l.length} turnos libres`} de viernes a domingo. Mándelos a sus grupos con un toque.` : `En ${A.MES[mes.m]} ya no quedan fines de semana libres.`;
    $('#lib-b').hidden = !l.length;
    const dias = [...new Set(l.map(x => x.f))].map(f => { const t = l.filter(x => x.f === f); return `- ${may(A.fechaC(f))}${t.length === N.turnos.length ? '' : ', ' + t[0].t.n.toLowerCase()}`; });
    $('#lib-b').href = 'https://wa.me/?text=' + encodeURIComponent(`Fechas libres de ${A.MES[mes.m]} en ${N.nombre}:\n${dias.join('\n')}\n\nArme su evento y vea cuánto le sale: ${new URL('arme-su-evento.html', location.href).href}`);
  }
  function libres() { const o = [], k = new Date(mes.a, mes.m + 1, 0).getDate(); for (let d = 1; d <= k; d++) { const f = A.iso(new Date(mes.a, mes.m, d)); if (A.finde(f)) A.turnosLibres(f).forEach(t => o.push({ f, t })); } return o; }

  // ---- ventanas
  const cab = t => `<div class="vt-c"><h2 id="v-t">${t}</h2><button type="button" class="cie" data-c aria-label="Cerrar"><svg class="i"><use href="#i-x"/></svg></button></div>`;
  const abre = () => { if (!v.open) v.showModal(); v.scrollTop = 0; };
  function detalle(id) {
    const r = A.busca(id); if (!r) return; const c = A.cuenta(r), oc = r.estado === 'pend' && A.ocupado(r.fecha, r.turno);
    const txt = r.estado === 'pend' ? `Hola, ${r.nombre}. Recibimos su solicitud para el ${A.fechaL(r.fecha)}, ${tu(r).n.toLowerCase()}. La fecha está libre y el estimado es de ${A.plata(c.total)}. Se aparta con ${A.plata(N.adelanto)}. ¿Le parece si la dejamos a su nombre?` : `Hola, ${r.nombre}. Le confirmamos su evento en ${N.nombre}: ${A.fechaL(r.fecha)}, ${tu(r).h}.${r.adelanto ? '' : ` Para dejar la fecha a su nombre falta el adelanto de ${A.plata(N.adelanto)}.`}`;
    v.innerHTML = `<div class="vt">${cab(esc(r.nombre))}<p>${tp(r)}, ${A.fechaL(r.fecha)}, ${tu(r).h}</p>
      <div class="mini" id="mini"></div>
      <dl class="lin">${c.lineas.map(l => `<div><dt>${l.n}</dt><dd>${A.plata(l.v)}</dd></div>`).join('')}<div class="t"><dt>Estimado</dt><dd>${A.plata(c.total)}</dd></div></dl>
      <dl class="det"><div><dt>Invitados</dt><dd>${r.invitados}</dd></div><div><dt>Celular</dt><dd>${!r.tel ? 'Sin número' : r.ej ? A.telV(r.tel) : `<a href="tel:+506${r.tel}">${A.telV(r.tel)}</a>`}</dd></div><div><dt>Estado</dt><dd>${r.estado === 'pend' ? 'Por confirmar' : r.adelanto ? 'Apartado, con adelanto' : 'Confirmado, falta el adelanto'}</dd></div></dl>${r.estimado && r.estimado !== c.total ? `<p class="nt">Cuando la pidió, el estimado era de ${A.plata(r.estimado)}. Los precios cambiaron después.</p>` : ''}${r.nota ? `<p><b>Nota del cliente:</b> ${esc(r.nota)}</p>` : ''}${oc ? '<p class="err">Esa fecha ya se apartó para otro evento.</p>' : ''}
      <div class="ap">${r.estado === 'pend' ? (oc ? '' : `<button type="button" class="bt si" data-si="${r.id}">Confirmar la fecha</button>`) : `<button type="button" class="bt${r.adelanto ? '' : ' si'}" data-ad="${r.id}">${r.adelanto ? 'Quitar la marca del adelanto' : 'Ya recibí el adelanto'}</button>`}
      ${!r.tel ? '' : r.ej ? '<button type="button" class="bt" data-ej>Escribirle por WhatsApp</button>' : `<a class="bt" href="https://wa.me/506${r.tel}?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">Escribirle por WhatsApp</a>`}
      <button type="button" class="bt" data-qu="${r.id}">${r.estado === 'pend' ? 'Rechazar la solicitud' : 'Cancelar el evento'}</button></div></div>`;
    abre(); Plano.crea($('#mini'))(r);
  }
  function dia(f) {
    const ev = A.del(f), fut = f > A.hoy();
    v.innerHTML = `<div class="vt">${cab(may(A.fechaC(f)))}${N.turnos.map(t => {
      const x = ev.find(k => k.turno === t.id && k.estado !== 'pend'), ps = ev.filter(k => k.turno === t.id && k.estado === 'pend');
      return `<div class="tn"><h3>${t.n}, ${t.h}</h3>${x && x.estado === 'cerr' ? `<div class="bs"><button type="button" class="bt" data-qu="${x.id}">Volver a abrirlo</button></div>` : x ? `<div class="bs"><button type="button" class="bt" data-ve="${x.id}">${esc(x.nombre)}, ${tp(x).toLowerCase()}</button></div>` : `${ps.length ? `<div class="bs">${ps.map(k => `<button type="button" class="bt" data-ve="${k.id}">Solicitud de ${esc(k.nombre)}</button>`).join('')}</div>` : ''}${fut ? `<div class="bs"><button type="button" class="bt si" data-an="${t.id}" data-f="${f}">Anotar un evento</button><button type="button" class="bt" data-ce="${t.id}" data-f="${f}">Cerrar este turno</button></div>` : '<p class="chico">Sin evento</p>'}`}</div>`; }).join('')}</div>`;
    abre();
  }
  function anota(f, t) {
    const op = (l, s) => l.map(x => `<option value="${x.id}"${x.id === s ? ' selected' : ''}>${x.n}</option>`).join(''), inv = []; for (let i = N.minimo; i <= N.capacidad; i += 10) inv.push({ id: i, n: i });
    v.innerHTML = `<form class="vt" novalidate data-f="${f}" data-t="${t}">${cab('Anotar un evento')}<p>${may(A.fechaL(f))}, ${A.de(N.turnos, t).n.toLowerCase()}. Para cuando le llaman o le escriben.</p>
      <div class="cam"><label for="a-n">Nombre</label><input id="a-n" maxlength="50" aria-describedby="e-a"><p class="err" id="e-a"></p></div><div class="cam"><label for="a-c">Celular (opcional)</label><input id="a-c" type="tel" inputmode="tel" maxlength="16"></div>
      <div class="cam"><label for="a-t">Tipo de evento</label><select id="a-t">${op(N.tipos)}</select></div><div class="cam"><label for="a-i">Invitados</label><select id="a-i">${op(inv, 80)}</select></div><div class="cam"><label for="a-p">Paquete</label><select id="a-p">${op(N.paquetes)}</select></div>
      <fieldset class="cam"><legend><b>Extras</b></legend>${N.extras.map(x => `<label class="chk"><input type="checkbox" name="ex" value="${x.id}"> ${x.n}</label>`).join('')}</fieldset>
      <button class="btn" type="submit">Guardar</button></form>`;
    abre(); $('#a-n').focus();
  }
  const NO = { ocupada: 'Esa fecha ya está apartada para otro evento.', red: 'No hay conexión. No se guardó el cambio.', espere: 'El sistema está ocupado. Intente otra vez.', clave: 'La sesión se venció. Entre de nuevo.', datos: 'No se pudo hacer el cambio. Actualice y vuelva a intentar.' };
  // hace el cambio, espera la respuesta y avisa cómo quedó
  async function haz(b, f, bien) { if (b) b.setAttribute('aria-busy', 'true'); const x = await f; if (b) b.removeAttribute('aria-busy'); if (x.ok) { v.close(); avisa(bien); } else avisa(NO[x.error] || 'Algo falló. Intente otra vez.'); return x.ok; }
  document.addEventListener('click', async e => {
    if (e.target === v) return v.close();
    const b = e.target.closest('button'); if (!b) return; const q = b.dataset;
    if ('c' in q) return v.close();
    if (q.ve) return detalle(q.ve);
    if (q.si) { const r = A.busca(q.si); return haz(b, A.confirma(q.si), `Fecha confirmada para ${r.nombre}. Ya nadie más la puede pedir.`); }
    if (q.ad) { const si = !A.busca(q.ad).adelanto; if (await haz(b, A.adelanto(q.ad, si), si ? 'Adelanto anotado.' : 'Quedó sin adelanto.')) detalle(q.ad); return; }
    if (q.qu) return haz(b, A.quita(q.qu), A.busca(q.qu).estado === 'pend' ? 'Solicitud rechazada.' : 'Listo, ese turno quedó libre.');
    if ('ej' in q) { v.close(); return avisa('Es un contacto de ejemplo. Con uno real, aquí se abre WhatsApp con el mensaje escrito.'); }
    if (q.ce) return haz(b, A.pide({ fecha: q.f, turno: q.ce, estado: 'cerr', nombre: '', tel: '', tipo: N.tipos[0].id, invitados: 0, paquete: N.paquetes[0].id }), 'El turno quedó cerrado. En la página sale ocupado.');
    if (q.an) return anota(q.f, q.an);
    if (q.f) return dia(q.f);
    if (b.id === 'ca-a' || b.id === 'ca-s') { const n = mes.a * 12 + mes.m + (b.id === 'ca-s' ? 1 : -1); mes = { a: Math.floor(n / 12), m: n % 12 }; todo(); }
    if (b.id === 'rei') { A.reinicia(); avisa('La demostración empezó de nuevo.'); }
  });
  v.addEventListener('submit', async e => {
    e.preventDefault(); const f = e.target, n = $('#a-n').value.trim(); if (n.length < 2) { $('#e-a').textContent = 'Escriba un nombre para reconocerlo.'; return $('#a-n').focus(); }
    haz($('button[type=submit]', f), A.pide({ fecha: f.dataset.f, turno: f.dataset.t, estado: 'ok', adelanto: false, nombre: n, tel: A.telOk($('#a-c').value), tipo: $('#a-t').value, invitados: +$('#a-i').value, paquete: $('#a-p').value, extras: [...f.querySelectorAll('[name=ex]:checked')].map(x => x.value) }), 'Anotado. En la página ya sale ocupado.');
  });
  let ta; function avisa(t) { const a = $('#aviso'); a.textContent = t; a.hidden = false; clearTimeout(ta); ta = setTimeout(() => { a.hidden = true; }, 4600); }
  A.oye((q, otra) => { if (otra && q && q.t === 'nueva') { const d = A.deIso(q.r.fecha); if (!v.open) mes = { a: d.getFullYear(), m: d.getMonth() }; avisa(`Nueva solicitud: ${q.r.nombre}, ${tp(q.r).toLowerCase()}, ${A.fechaC(q.r.fecha)}.`); } if (q && q.t === 'salio') return puerta(); todo(); });

  // ---- la clave, solo en el sistema de verdad
  // el enlace para crear la clave trae un código de un solo uso después del #
  let codigo = A.real ? (location.hash.match(/^#activar=([0-9a-f]{32})$/) || [])[1] : '';
  function puerta() { const d = !codigo && (!A.real || A.dentro()); $('#entra').hidden = d || !!codigo; $('#crea').hidden = !codigo; $('#todo').hidden = !d; $('#act').hidden = $('#sal').hidden = !(A.real && d); if (!d && v.open) v.close(); }
  const MAL = { clave: 'Esa no es la clave. Revísela.', espere: 'Hubo muchos intentos. Espere 10 minutos.', sinclave: 'Este panel todavía no tiene clave. Ábralo con el enlace que le dieron para crearla.', codigo: 'Ese enlace ya se usó o se venció. Pida uno nuevo.', corta: 'La clave tiene que llevar al menos 8 caracteres.', red: 'No hay conexión. Intente otra vez.' };
  $('#ent').addEventListener('submit', async e => {
    e.preventDefault(); const b = $('#ent-b'), c = $('#cl').value; if (!c) return; b.textContent = 'Entrando…'; b.setAttribute('aria-busy', 'true');
    const x = await A.entra(c); b.textContent = 'Entrar'; b.removeAttribute('aria-busy'); $('#e-cl').textContent = x.ok ? '' : MAL[x.error] || 'Algo falló. Intente otra vez.';
    if (x.ok) { $('#cl').value = ''; alMes(); puerta(); todo(); }
  });
  $('#cre').addEventListener('submit', async e => {
    e.preventDefault(); const b = $('#cre-b'), c = $('#cl1').value, mal = t => { $('#e-cre').textContent = t; };
    if (c.length < 8) return mal(MAL.corta);
    if (c !== $('#cl2').value) return mal('Las dos claves no son iguales.');
    mal(''); b.textContent = 'Guardando…'; b.setAttribute('aria-busy', 'true');
    const x = await A.activa(codigo, c); b.textContent = 'Guardar mi clave'; b.removeAttribute('aria-busy');
    if (!x.ok) return mal(MAL[x.error] || 'Algo falló. Intente otra vez.');
    codigo = ''; history.replaceState(null, '', location.pathname + location.search); $('#cl1').value = $('#cl2').value = ''; alMes(); puerta(); todo(); avisa('Listo, su clave quedó guardada.');
  });
  $('#sal').onclick = async () => { await A.sale(); puerta(); };
  $('#act').onclick = async e => { const b = e.target; b.setAttribute('aria-busy', 'true'); const x = await A.lista(); b.removeAttribute('aria-busy'); avisa(x.ok ? 'Ya está al día.' : NO[x.error] || 'Algo falló. Intente otra vez.'); };
  puerta();
  if (A.real) {
    const va = () => { if (A.dentro() && !document.hidden) A.lista(); };
    if (A.dentro() && !codigo) A.lista().then(x => { if (x.ok) { alMes(); todo(); } else if (x.error === 'red') avisa(NO.red); });
    setInterval(va, 60000); document.addEventListener('visibilitychange', va);
  }
  todo();
})();
