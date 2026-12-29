/* La portada: el formulario de entrada, la muestra del plano y el botón de WhatsApp */
(function () {
  'use strict';
  const N = NEGOCIO, A = Agenda, $ = s => document.querySelector(s);
  $('#e-t').innerHTML = N.tipos.map(t => `<option value="${t.id}">${t.n}</option>`).join('');
  let o = ''; for (let i = N.minimo; i <= N.capacidad; i += 10) o += `<option${i === 80 ? ' selected' : ''}>${i}</option>`; $('#e-i').innerHTML = o;
  $('#ent').addEventListener('submit', e => { e.preventDefault(); location.href = `arme-su-evento.html?tipo=${$('#e-t').value}&inv=${$('#e-i').value}`; });
  $('#tur').innerHTML = N.turnos.map(t => `${t.n}, ${t.h}`).join('<br>');
  $('#wa').href = `https://wa.me/${N.whatsapp}?text=${encodeURIComponent(`Hola, vi la página de ${N.nombre} y quiero hacerle una consulta.`)}`;
  // el botón de WhatsApp sale después de la portada, para no tapar el de armar el evento
  new IntersectionObserver(([x]) => $('#wa').classList.toggle('no', x.isIntersecting || x.boundingClientRect.top > 0)).observe($('#ent'));
  let ta; document.querySelectorAll('[data-ej]').forEach(b => { b.onclick = () => { const a = $('#aviso'); a.textContent = b.dataset.ej; a.hidden = false; clearTimeout(ta); ta = setTimeout(() => { a.hidden = true; }, 4200); }; });

  // la muestra del plano se arma sola mientras está a la vista
  const pinta = Plano.crea($('#plano')), b = { tipo: 'quince', turno: 'dia', invitados: 60, paquete: 'salon', extras: [] };
  const pasos = [b, { ...b, invitados: 120 }, { ...b, invitados: 120, paquete: 'montaje' }, { ...b, invitados: 120, paquete: 'montaje', extras: ['pista', 'dj'] }, { ...b, invitados: 120, paquete: 'comida', extras: ['pista', 'dj', 'arco', 'dulces'] }, { ...b, turno: 'noche', invitados: 120, paquete: 'comida', extras: ['pista', 'dj', 'arco', 'dulces'] }];
  const dice = ['60 invitados', '120 invitados', 'Con montaje', 'Pista de baile y DJ', 'Comida, arco y mesa de dulces', 'De noche'];
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches; let k = quieto ? 5 : 0, reloj = 0;
  const va = () => { pinta(pasos[k]); $('#m-n').textContent = dice[k]; $('#m-v').textContent = A.plata(A.cuenta(pasos[k]).total); };
  va();
  if (!quieto) new IntersectionObserver(([x]) => { clearInterval(reloj); if (x.isIntersecting) reloj = setInterval(() => { k = (k + 1) % pasos.length; va(); }, 2400); }, { threshold: .35 }).observe($('#plano'));
})();
