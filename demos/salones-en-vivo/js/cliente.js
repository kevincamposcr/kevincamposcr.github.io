/* Lo que ve el cliente: escoge, el plano se arma, el estimado se suma y manda la solicitud */
(function () {
  'use strict';
  if (/[?&]dos\b/.test(location.search)) document.documentElement.classList.add('dentro');
  const N = NEGOCIO, A = Agenda, $ = (s, e = document) => e.querySelector(s), esc = A.esc, G = 'veranera-armando';
  const cierra = '<svg class="i"><use href="#i-x"/></svg>', campos = ['f-n', 'f-t', 'f-o'];
  // empieza sin nada agregado: el cliente es quien suma
  let p = { tipo: 'boda', invitados: 80, fecha: '', turno: '', paquete: 'salon', extras: [] };
  try { const g = JSON.parse(sessionStorage.getItem(G)); if (g) { p = { ...p, ...g.p }; campos.forEach(c => { $('#' + c).value = g[c] || ''; }); } } catch (e) { /* sin almacenamiento */ }
  // lo que ya escogió en la portada
  const q0 = new URLSearchParams(location.search), i0 = Math.round(+q0.get('inv') / 10) * 10;
  if (A.de(N.tipos, q0.get('tipo'))) p.tipo = q0.get('tipo'); if (i0 >= N.minimo && i0 <= N.capacidad) p.invitados = i0;
  if (p.fecha && !(p.turno ? A.libre(p.fecha, p.turno) : A.turnosLibres(p.fecha).length)) p.fecha = p.turno = '';
  const ini = A.deIso(p.fecha || A.mas(A.hoy(), 14)); let mes = { a: ini.getFullYear(), m: ini.getMonth() };
  const pinta = Plano.crea($('#plano'));

  $('#ade').textContent = A.plata(N.adelanto);
  $('#inv').min = N.minimo; $('#inv').max = N.capacidad;

  function todo() {
    const c = A.cuenta(p), foco = document.activeElement && document.activeElement.dataset ? { ...document.activeElement.dataset } : {};
    $('#tipos').innerHTML = N.tipos.map(t => `<button type="button" class="op" data-t="${t.id}" aria-pressed="${t.id === p.tipo}">${t.n}</button>`).join('');
    $('#inv').value = p.invitados; $('#inv').style.setProperty('--p', (p.invitados - N.minimo) / (N.capacidad - N.minimo) * 100 + '%'); $('#inv').setAttribute('aria-valuetext', p.invitados + ' invitados');
    $('#inv-n').textContent = p.invitados; $('#inv-m').textContent = `${Math.ceil(p.invitados / 10)} mesas de 10`;
    calendario();
    $('#pq').innerHTML = N.paquetes.map(q => `<button type="button" data-p="${q.id}" aria-pressed="${q.id === p.paquete}"><b>${q.n}</b><em>${q.porPersona ? '+ ' + A.plata(q.porPersona) + ' c/u' : 'Incluido'}</em><small>${q.d}</small></button>`).join('');
    $('#xs').innerHTML = N.extras.map(x => `<button type="button" data-x="${x.id}" aria-pressed="${p.extras.includes(x.id)}"><b>${x.n}</b><span class="m"><svg class="i a"><use href="#i-mas"/></svg><svg class="i b"><use href="#i-ok"/></svg></span><em>${A.plata(x.precio)}</em></button>`).join('');
    $('#lin').innerHTML = c.lineas.map(l => `<div><dt>${l.n}</dt><dd>${A.plata(l.v)}</dd></div>`).join('') + `<div class="t"><dt>Total estimado</dt><dd>${A.plata(c.total)}</dd></div>`;
    $('#tot-v').textContent = A.plata(c.total);
    $('#tot-n').textContent = p.fecha && p.turno ? `${A.may(A.fechaC(p.fecha))}, ${A.de(N.turnos, p.turno).n.toLowerCase()}` : p.fecha ? A.may(A.fechaC(p.fecha)) : 'Estimado, fin de semana';
    pinta(p); mias(); guarda();
    const k = Object.keys(foco)[0]; if (k && foco[k]) { const b = document.querySelector(`.pasos [data-${k}="${foco[k]}"]`); if (b) b.focus({ preventScroll: true }); }
  }
  const guarda = () => { try { sessionStorage.setItem(G, JSON.stringify({ p, ...Object.fromEntries(campos.map(c => [c, $('#' + c).value])) })); } catch (e) { /* nada */ } };

  function calendario() {
    const h = A.deIso(A.hoy()), u = A.deIso(A.ultimo()), n = mes.a * 12 + mes.m;
    $('#ca-t').textContent = `${A.may(A.MES[mes.m])} ${mes.a}`;
    $('#ca-a').disabled = n <= h.getFullYear() * 12 + h.getMonth(); $('#ca-s').disabled = n >= u.getFullYear() * 12 + u.getMonth();
    A.mes($('#ca'), { ...mes, sel: p.fecha });
    $('#avi-f').textContent = A.carga() === 'espera' ? 'Buscando las fechas libres…' : A.carga() === 'falla' ? 'Ahora no se pueden ver las fechas ocupadas. Escoja la que quiere y el salón le confirma si está libre.' : '';
    $('#tu').innerHTML = p.fecha ? `<p>${A.may(A.fechaL(p.fecha))}</p><div class="ops">${N.turnos.map(t => { const l = A.libre(p.fecha, t.id); return `<button type="button" class="op" data-u="${t.id}" aria-pressed="${p.turno === t.id}"${l ? '' : ' disabled'}><b>${t.n}</b><small>${l ? t.h : 'Ya está ocupado'}</small></button>`; }).join('')}</div>` : '';
  }
  function mias() {
    const m = A.mias(), c = $('#mias'); c.hidden = !m.length;
    c.innerHTML = m.length ? `<h2>${m.length === 1 ? 'Su solicitud' : 'Sus solicitudes'}</h2><ul class="mias">${m.map(r => `<li><b>${A.de(N.tipos, r.tipo).n}, ${A.fechaL(r.fecha)}</b><span class="est ${r.estado}">${r.estado === 'rechazado' || r.estado === 'cancelado' ? 'El salón no pudo apartar esta fecha. Puede escoger otra.' : r.estado !== 'ok' ? 'Esperando la respuesta del salón' : r.adelanto ? 'Fecha apartada. El adelanto ya fue recibido.' : `Confirmada. Se aparta con ${A.plata(N.adelanto)}.`}</span>${A.real && r.estado === 'ok' ? '' : `<button type="button" class="lk" data-q="${r.id}">${r.estado === 'pend' || r.estado === 'ok' ? 'Cancelar' : 'Quitar'}</button>`}</li>`).join('')}</ul>` : '';
  }

  // ---- escoger
  const limpiaF = () => { $('#e-f').textContent = ''; };
  $('.pasos').addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.t) p.tipo = d.t; else if (d.p) p.paquete = d.p; else if (d.u) { p.turno = d.u; limpiaF(); }
    else if (d.x) p.extras = p.extras.includes(d.x) ? p.extras.filter(x => x !== d.x) : [...p.extras, d.x];
    else if (d.f) { p.fecha = d.f; const l = A.turnosLibres(d.f); if (!l.some(t => t.id === p.turno)) p.turno = l.length === 1 ? l[0].id : ''; limpiaF(); }
    else if (d.q) {
      if (['rechazado', 'cancelado'].includes((A.busca(d.q) || {}).estado)) return A.olvida(d.q);
      b.setAttribute('aria-busy', 'true'); const x = await A.cancela(d.q); b.removeAttribute('aria-busy');
      return avisa(x.ok ? 'Se canceló la solicitud.' : 'No se pudo cancelar. Revise su conexión o escríbale al salón.');
    }
    else if (b.id === 'ca-a' || b.id === 'ca-s') { const n = mes.a * 12 + mes.m + (b.id === 'ca-s' ? 1 : -1); mes = { a: Math.floor(n / 12), m: n % 12 }; return calendario(); }
    else return;
    todo();
  });
  $('#inv').addEventListener('input', e => { p.invitados = +e.target.value; todo(); });
  campos.forEach(c => $('#' + c).addEventListener('input', guarda));
  $('#ejemplo').onclick = () => {
    let f = A.mas(A.hoy(), 20); while (!(A.deIso(f).getDay() === 6 && A.libre(f, 'noche')) && f < A.ultimo()) f = A.mas(f, 1);
    p = { tipo: 'quince', invitados: 120, fecha: A.libre(f, 'noche') ? f : '', turno: 'noche', paquete: 'comida', extras: ['pista', 'dj', 'arco', 'dulces'] };
    const d = A.deIso(f); mes = { a: d.getFullYear(), m: d.getMonth() }; limpiaF(); todo();
  };

  // ---- mandar la solicitud
  const v = $('#v'); v.addEventListener('click', e => { if (e.target === v || e.target.closest('[data-c]')) v.close(); });
  function mensaje(r) {
    const c = A.cuenta(r), xs = N.extras.filter(x => r.extras.includes(x.id)).map(x => x.n), t = A.de(N.turnos, r.turno);
    return [`Hola, quiero consultar una fecha en ${N.nombre}.`, '', `Evento: ${A.de(N.tipos, r.tipo).n}`, `Fecha: ${A.fechaL(r.fecha)}`, `Turno: ${t.n.toLowerCase()}, ${t.h}`, `Invitados: ${r.invitados}`, `Paquete: ${A.de(N.paquetes, r.paquete).n}`, ...(xs.length ? [`Extras: ${xs.join(', ')}`] : []), `Estimado de la página: ${A.plata(c.total)}`, ...(r.nota ? ['', r.nota] : []), '', `${r.nombre}, ${A.telV(r.tel)}`].join('\n');
  }
  const NO = { ocupada: 'Esa fecha se acaba de ocupar. Escoja otra.', muchas: 'Hay muchas solicitudes en este momento. Intente en unos minutos.', espere: 'El sistema está ocupado. Intente otra vez.', datos: 'Falta algún dato. Revise la fecha, su nombre y su celular.' };
  let va = false;
  $('#f').addEventListener('submit', async e => {
    e.preventDefault(); if (va) return; $('#e-g').textContent = '';
    const n = $('#f-n').value.trim(), t = A.telOk($('#f-t').value), mal = (c, er, tx) => { $(c).setAttribute('aria-invalid', !!tx); $(er).textContent = tx; };
    mal('#f-n', '#e-n', n.length < 2 ? 'Escriba su nombre.' : ''); mal('#f-t', '#e-t', t ? '' : 'Escriba un número de 8 dígitos, por ejemplo 8888 8888.');
    if (!p.fecha || !p.turno || !A.libre(p.fecha, p.turno)) { $('#e-f').textContent = !p.fecha ? 'Escoja la fecha para mandar la solicitud.' : !p.turno ? 'Escoja si es de día o de noche.' : 'Esa fecha se acaba de ocupar. Escoja otra.'; return $('#fecha').scrollIntoView(); }
    if (n.length < 2) return $('#f-n').focus(); if (!t) return $('#f-t').focus();
    const s = { ...p, extras: [...p.extras], nombre: n, tel: t, nota: $('#f-o').value.trim(), estado: 'pend', mia: true }, m = mensaje(s), bt = $('#f-b');
    va = true; bt.textContent = 'Enviando…'; bt.setAttribute('aria-busy', 'true');
    const x = await A.pide(A.real ? { ...s, web: $('#f-w').value } : s);
    va = false; bt.textContent = 'Enviar la solicitud'; bt.removeAttribute('aria-busy');
    if (!x.ok && NO[x.error]) { if (x.error === 'ocupada') { await A.refresca(); $('#e-f').textContent = NO.ocupada; $('#fecha').scrollIntoView(); } else $('#e-g').textContent = NO[x.error]; return; }
    const llego = x.ok; if (llego) { $('#f-o').value = ''; p.fecha = p.turno = ''; todo(); }
    v.innerHTML = `<div class="vt"><div class="vt-c"><h2 id="v-t">${llego ? 'Solicitud enviada' : 'Mándela por WhatsApp'}</h2><button type="button" class="cie" data-c aria-label="Cerrar">${cierra}</button></div><p>${!llego ? 'No se pudo enviar desde la página. Mándela por WhatsApp y el salón la recibe igual:' : A.real ? 'El salón ya la recibió y le va a responder. Si gusta, mándela también por WhatsApp:' : 'El salón ya la tiene en su panel. Así le llega también por WhatsApp:'}</p><div class="men">${esc(m)}</div><a class="btn" href="https://wa.me/${N.whatsapp}?text=${encodeURIComponent(m)}" target="_blank" rel="noopener">Abrirla en WhatsApp</a>${A.real && !N.muestra ? '' : '<p class="nt">En esta demostración, el mensaje le llega a Kodeva.</p>'}</div>`;
    v.showModal();
  });

  let ta; function avisa(t) { const a = $('#aviso'); a.textContent = t; a.hidden = false; clearTimeout(ta); ta = setTimeout(() => { a.hidden = true; }, 4600); }
  A.oye((q, otra) => {
    if (p.fecha && p.turno && !A.libre(p.fecha, p.turno)) { p.turno = ''; if (!A.turnosLibres(p.fecha).length) p.fecha = ''; }
    todo();
    if (otra && q && q.t === 'cambia' && q.r.mia && q.r.estado === 'ok') avisa(q.r.adelanto ? 'El salón recibió su adelanto. La fecha es suya.' : `El salón confirmó su fecha: ${A.fechaC(q.r.fecha)}.`);
  });
  // en celular, la barra del total se esconde cuando ya se ve el formulario o se sale de esta parte
  const vis = new Map(), mira = new IntersectionObserver(xs => { xs.forEach(x => vis.set(x.target.id, x.isIntersecting)); $('#tot').classList.toggle('no', !vis.get('armar') || !!vis.get('solicitud')); }, { rootMargin: '0px 0px -80px' });
  mira.observe($('#armar')); mira.observe($('#solicitud'));
  todo();
  if (A.real) {
    A.refresca();
    setInterval(() => { if (!document.hidden && !va) A.refresca(); }, 90000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !va) A.refresca(); });
  }
})();
