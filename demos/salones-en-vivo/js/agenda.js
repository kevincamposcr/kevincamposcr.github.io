/* Agenda del salón. La página del cliente y el panel del dueño leen y escriben aquí.
   Sin conexión (demo) se guarda en el navegador. Con NEGOCIO.conexion se guarda en el servicio en línea del salón. */
(function () {
  'use strict';
  const N = NEGOCIO, LLAVE = 'veranera-demo-1', MESES = 10;
  const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  // ---- fechas y textos
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const p2 = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const deIso = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
  const mas = (s, n) => { const d = deIso(s); d.setDate(d.getDate() + n); return iso(d); };
  const hoy = () => iso(window.__ahora ? new Date(window.__ahora) : new Date());
  const may = t => t[0].toUpperCase() + t.slice(1);
  const fechaL = s => { const d = deIso(s); return `${DIA[d.getDay()]} ${d.getDate()} de ${MES[d.getMonth()]}${d.getFullYear() === deIso(hoy()).getFullYear() ? '' : ' de ' + d.getFullYear()}`; };
  const fechaC = s => { const d = deIso(s); return `${DIA[d.getDay()]} ${d.getDate()} de ${MES[d.getMonth()]}`; };
  const plata = n => '₡' + String(n).replace(/(\d)(?=(\d{3})+$)/g, '$1\u00a0');
  const telV = t => String(t).replace(/(\d{4})(\d{4})/, '$1 $2');
  const de = (lista, id) => lista.find(x => x.id === id);
  const finde = f => [0, 5, 6].includes(deIso(f).getDay());

  // ---- el estimado, línea por línea
  function cuenta(p) {
    const fd = p.fecha ? finde(p.fecha) : true, pq = de(N.paquetes, p.paquete), l = [];
    l.push({ n: `Salón, ${fd ? 'viernes a domingo' : 'lunes a jueves'}`, v: fd ? N.salon.finde : N.salon.semana });
    if (pq.porPersona) l.push({ n: `${pq.n}, ${p.invitados} personas`, v: pq.porPersona * p.invitados });
    N.extras.filter(x => (p.extras || []).includes(x.id)).forEach(x => l.push({ n: x.n, v: x.precio }));
    return { lineas: l, total: l.reduce((s, x) => s + x.v, 0) };
  }

  // ---- guardar y avisar a la otra pantalla
  let mem = null; const oyen = new Set();
  let canal = null; try { canal = new BroadcastChannel(LLAVE); } catch (e) { /* sin canal */ }
  const lee = () => { let g = null; try { const t = localStorage.getItem(LLAVE); if (t) g = JSON.parse(t); } catch (e) { /* sin almacenamiento */ } return g && (!mem || (g.v || 0) >= (mem.v || 0)) ? g : mem; };
  const guarda = (e, que) => {
    e.v = Math.max(Date.now(), (e.v || 0) + 1); mem = e;
    try { localStorage.setItem(LLAVE, JSON.stringify(e)); } catch (x) { /* queda en memoria */ }
    const m = { [LLAVE]: 1, e, que };
    if (canal) canal.postMessage(m);
    if (/[?&]dos\b/.test(location.search)) window.parent.postMessage(m, '*');
    oyen.forEach(f => f(que, false));
  };
  const llega = m => { if (!m || !m[LLAVE] || (mem && m.e.v <= mem.v)) return; mem = m.e; oyen.forEach(f => f(m.que, true)); };
  if (canal) canal.onmessage = m => llega(m.data);
  addEventListener('message', m => { if (m.source === window.parent) llega(m.data); });

  // ---- la conexión con el servicio en línea
  const API = N.conexion || '', L_MIAS = 'mis-solicitudes', L_SES = 'panel-sesion';
  const saca = (k, x) => { try { return JSON.parse(localStorage.getItem(k)) || x; } catch (e) { return x; } };
  const mete = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } };
  let token = API ? saca(L_SES, '') : '', carga = API ? 'espera' : 'lista';     // espera, lista o falla
  async function pide(url, op) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 25000);
    try { const x = await fetch(url, { ...op, signal: c.signal }); if (!x.ok) throw 0; return await x.json(); } catch (e) { return { ok: false, error: 'red' }; } finally { clearTimeout(t); }
  }
  // va como texto simple: así llega sin pasos extra del navegador
  const manda = d => pide(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) });
  const pone = (ev, que) => { mem = { ev, v: Date.now() }; carga = 'lista'; oyen.forEach(f => f(que || { t: 'todo' }, false)); };
  /* La página del cliente: qué fechas están ocupadas y cómo van sus solicitudes */
  async function refresca() {
    const mis = saca(L_MIAS, []).filter(x => x.fecha > hoy()), d = await pide(`${API}?ids=${mis.map(x => x.id).join(',')}&t=${Date.now()}`);
    if (!d.ok) { if (carga !== 'lista') { carga = 'falla'; mem = mem || { ev: [], v: 0 }; oyen.forEach(f => f({ t: 'todo' }, false)); } return false; }
    let que = null;
    mis.forEach(x => { const n = d.mias[x.id]; if (n && (n.estado !== x.estado || n.adelanto !== x.adelanto)) { Object.assign(x, n); que = { t: 'cambia', r: { ...x, mia: true } }; } });
    mete(L_MIAS, mis);
    pone([...d.ocupados.map(([fecha, turno]) => ({ id: '', fecha, turno, estado: 'ok' })), ...mis.filter(x => x.estado !== 'ok').map(x => ({ ...x, mia: true }))].concat(mis.filter(x => x.estado === 'ok').map(x => ({ ...x, mia: true }))), que);
    if (que) oyen.forEach(f => f(que, true));
    return true;
  }
  /* El panel: todas las acciones devuelven la lista completa ya al día */
  async function panel(d) {
    const antes = new Set(mem ? mem.ev.map(x => x.id) : []), primera = !mem, x = await manda({ ...d, token });
    if (x.ok && x.eventos) { const n = primera || d.a !== 'lista' ? null : x.eventos.find(k => k.estado === 'pend' && !antes.has(k.id)); pone(x.eventos); if (n) oyen.forEach(f => f({ t: 'nueva', r: n }, true)); }
    else if (x.error === 'clave' && d.a !== 'entrar' && d.a !== 'activar') { token = ''; mete(L_SES, null); oyen.forEach(f => f({ t: 'salio' }, false)); }
    return x;
  }

  // ---- eventos de ejemplo: siempre iguales para un mismo día
  const GENTE = {
    boda: ['Mariela y Esteban', 'Andrea y Josué', 'Sofía y Marco', 'Paola y Luis', 'Karen y Adrián', 'Melisa y Jorge'], quince: ['Valeria', 'Daniela', 'Camila', 'Nicole', 'Fiorella'],
    cumple: ['Familia Rojas', 'Don Álvaro', 'Familia Chaves', 'Familia Murillo', 'Emma, 5 años'], baby: ['Karla', 'Familia Quesada', 'Laura', 'Tatiana'], empresa: ['Cooperativa', 'Grupo Alfaro', 'Ferretería', 'Escuela'] };
  const azar = t => { let h = 2166136261; for (const c of t) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return ((h >>> 0) % 10000) / 10000; };
  function ejemplo() {
    const h0 = hoy(), ev = [], T = N.tipos, X = N.extras;
    for (let n = 2; n < MESES * 30; n++) {
      const f = mas(h0, n), dw = deIso(f).getDay(), lejos = Math.max(.28, 1 - n / 210);
      for (const t of N.turnos) {
        const base = dw === 6 ? (t.id === 'noche' ? .9 : .6) : dw === 0 ? (t.id === 'dia' ? .58 : .12) : dw === 5 ? (t.id === 'noche' ? .55 : .08) : .05;
        const a = azar(f + t.id); if (a >= base * lejos) continue;
        const k = azar('k' + f + t.id), tp = T[Math.floor(k * T.length)];
        ev.push({ id: `e${f}${t.id}`, fecha: f, turno: t.id, tipo: tp.id, invitados: 40 + 10 * Math.floor(azar('i' + f + t.id) * 11), paquete: N.paquetes[Math.floor(azar('p' + f + t.id) * 3)].id,
          extras: X.filter(x => azar(x.id + f + t.id) < .4).map(x => x.id), nombre: GENTE[tp.id][ev.filter(x => x.tipo === tp.id).length % GENTE[tp.id].length], tel: '800000' + p2(10 + Math.floor(k * 80)), estado: 'ok', adelanto: a < base * lejos * .75, ej: true });
      }
    }
    // tres solicitudes esperando respuesta: dos de ellas quieren la misma fecha
    const e = { dia: h0, ev }, libres = [];
    for (let n = 12; n < 200 && libres.length < 2; n++) { const f = mas(h0, n); if (deIso(f).getDay() === 6 && !ocupa(e, f, 'noche')) { libres.push(f); n += 20; } }
    const s = (id, f, x) => f && ev.push({ id, fecha: f, turno: 'noche', estado: 'pend', ej: true, ...x });
    s('p1', libres[0], { tipo: 'boda', invitados: 120, paquete: 'comida', extras: ['pista', 'dj', 'arco'], nombre: 'Natalia y Diego', tel: '80000041', nota: '¿Se puede hacer la ceremonia en el jardín?' });
    s('p2', libres[0], { tipo: 'quince', invitados: 90, paquete: 'montaje', extras: ['pista', 'dulces'], nombre: 'Familia Solano', tel: '80000042', nota: '' });
    s('p3', libres[1], { tipo: 'cumple', invitados: 60, paquete: 'montaje', extras: ['inflable', 'dulces'], nombre: 'Gabriela', tel: '80000043', nota: 'Es para una niña de 5 años.' });
    return e;
  }

  // ---- reglas. Una solicitud no aparta la fecha: la aparta el salón cuando la confirma
  const ocupa = (e, f, t) => e.ev.find(x => x.fecha === f && x.turno === t && (x.estado === 'ok' || x.estado === 'cerr')) || null;
  function estado() {
    if (API) return mem || { ev: [] };
    let e = lee();
    if (!e || e.dia !== hoy()) { const v = e; e = ejemplo(); if (v) e.ev.push(...v.ev.filter(x => x.mia && x.fecha > hoy() && !ocupa(e, x.fecha, x.turno))); e.v = v ? v.v || 0 : 0; mem = e; try { localStorage.setItem(LLAVE, JSON.stringify(e)); } catch (x) { /* en memoria */ } }
    return e;
  }

  window.Agenda = {
    real: !!API, carga: () => carga, refresca, dentro: () => !!token,
    async entra(clave) { const x = await panel({ a: 'entrar', clave }); if (x.ok) { token = x.token; mete(L_SES, token); } return x; },
    /* El dueño crea su clave con el enlace de un solo uso */
    async activa(codigo, clave) { const x = await panel({ a: 'activar', codigo, clave }); if (x.ok) { token = x.token; mete(L_SES, token); } return x; },
    async sale() { const t = token; token = ''; mem = null; mete(L_SES, null); await manda({ a: 'salir', token: t }); },
    lista: () => panel({ a: 'lista' }),
    DIA, MES, MESES, esc, iso, deIso, mas, hoy, may, fechaL, fechaC, plata, telV, de, finde, cuenta,
    ultimo: () => { const d = deIso(hoy()); return iso(new Date(d.getFullYear(), d.getMonth() + MESES, 0)); },
    ocupado: (f, t) => ocupa(estado(), f, t),
    libre: (f, t) => f > hoy() && f <= Agenda.ultimo() && !ocupa(estado(), f, t),
    turnosLibres: f => N.turnos.filter(t => Agenda.libre(f, t.id)),
    del: f => estado().ev.filter(x => x.fecha === f),
    busca: id => estado().ev.find(x => x.id === id),
    pendientes: () => estado().ev.filter(x => x.estado === 'pend' && x.fecha > hoy()).sort((a, b) => (a.mia ? 0 : 1) - (b.mia ? 0 : 1) || a.fecha.localeCompare(b.fecha)),
    delMes: (a, m) => estado().ev.filter(x => x.fecha.startsWith(`${a}-${p2(m + 1)}`)),
    mias: () => estado().ev.filter(x => x.mia && x.fecha > hoy()),
    /* Todas responden { ok } o { ok: false, error }. error: ocupada, red, clave, espere, muchas, datos */
    async pide(x) {
      if (API && x.mia) {
        const d = await manda({ a: 'pedir', web: x.web || '', fecha: x.fecha, turno: x.turno, tipo: x.tipo, invitados: x.invitados, paquete: x.paquete, extras: x.extras, nombre: x.nombre, tel: x.tel, nota: x.nota, estimado: cuenta(x).total });
        if (!d.ok) return d; const r = { ...x, id: d.id, estado: 'pend', adelanto: false }; delete r.web;
        mete(L_MIAS, [...saca(L_MIAS, []), r]); estado().ev.push(r); pone(estado().ev); return { ok: true, r };
      }
      if (API) return panel({ a: x.estado === 'cerr' ? 'cerrar' : 'anotar', ...x, estimado: x.estado === 'cerr' ? 0 : cuenta(x).total });
      const e = estado(); if (x.estado !== 'pend' && ocupa(e, x.fecha, x.turno)) return { ok: false, error: 'ocupada' };
      const r = { extras: [], nota: '', ...x, id: 'r' + Date.now().toString(36) + Math.floor(Math.random() * 1e4) }; e.ev.push(r); guarda(e, { t: 'nueva', r }); return { ok: true, r };
    },
    /* Aparta la fecha. Revisa antes, para que no queden dos eventos el mismo día y turno. */
    async confirma(id) { if (API) return panel({ a: 'confirmar', id }); const e = estado(), r = e.ev.find(x => x.id === id); if (!r || ocupa(e, r.fecha, r.turno)) return { ok: false, error: 'ocupada' }; r.estado = 'ok'; r.adelanto = false; guarda(e, { t: 'cambia', r }); return { ok: true }; },
    async adelanto(id, si) { if (API) return panel({ a: 'adelanto', id, si }); const e = estado(), r = e.ev.find(x => x.id === id); if (r) { r.adelanto = si; guarda(e, { t: 'cambia', r }); } return { ok: true }; },
    async quita(id) { if (API) return panel({ a: 'quitar', id }); const e = estado(); e.ev = e.ev.filter(x => x.id !== id); guarda(e, { t: 'quita', id }); return { ok: true }; },
    /* El cliente cancela la suya */
    async cancela(id) { if (!API) return Agenda.quita(id); const d = await manda({ a: 'cancelar', id }); if (d.ok) { mete(L_MIAS, saca(L_MIAS, []).filter(x => x.id !== id)); pone(estado().ev.filter(x => x.id !== id)); } return d; },
    olvida(id) { mete(L_MIAS, saca(L_MIAS, []).filter(x => x.id !== id)); pone(estado().ev.filter(x => x.id !== id)); },
    reinicia() { mem = null; const v = Date.now(); const e = ejemplo(); e.v = v; guarda(e, { t: 'todo' }); },
    oye: f => { oyen.add(f); },
    telOk: t => { const d = String(t).replace(/\D/g, '').replace(/^506(?=\d{8}$)/, ''); return /^[245678]\d{7}$/.test(d) ? d : ''; },

    /* Dibuja el mes. dueno: con nombres; si no, solo lo libre. */
    mes(el, { a, m, sel, dueno }) {
      const n = new Date(a, m + 1, 0).getDate(), corre = (new Date(a, m, 1).getDay() + 6) % 7;
      let o = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(d => `<span class="ca-d" aria-hidden="true">${d}</span>`).join('') + '<i></i>'.repeat(corre);
      for (let d = 1; d <= n; d++) {
        const f = `${a}-${p2(m + 1)}-${p2(d)}`, lb = Agenda.turnosLibres(f), fuera = f <= hoy() || f > Agenda.ultimo();
        if (dueno) {
          const ev = Agenda.del(f), tira = N.turnos.map(t => { const x = ev.find(k => k.turno === t.id && (k.estado === 'ok' || k.estado === 'cerr')), p = ev.filter(k => k.turno === t.id && k.estado === 'pend').length;
            return x ? `<span class="ev ${x.estado}${x.estado === 'ok' && !x.adelanto ? ' sin' : ''}">${x.estado === 'cerr' ? 'Cerrado' : esc(x.nombre)}</span>` : p ? `<span class="ev pend">${p === 1 ? '1 solicitud' : p + ' solicitudes'}</span>` : '<span class="ev nada"></span>'; }).join('');
          o += `<button type="button" data-f="${f}" class="${fuera ? 'fue' : ''}${f === hoy() ? ' hoy' : ''}"${fuera && !ev.length ? ' disabled' : ''} aria-label="${fechaC(f)}, ${ev.filter(k => k.estado === 'ok').length} eventos"><b>${d}</b>${tira}</button>`;
        } else {
          const k = fuera || carga === 'espera' ? 'fue' : !lb.length ? 'lleno' : lb.length < N.turnos.length ? 'medio' : 'li';
          const dice = fuera ? 'no disponible' : !lb.length ? 'ocupado' : lb.length < N.turnos.length ? `libre solo ${lb[0].n.toLowerCase()}` : 'libre de día y de noche';
          o += `<button type="button" data-f="${f}" class="${k}${k === 'medio' ? ' q-' + lb[0].id : ''}" aria-pressed="${f === sel}"${k === 'fue' || k === 'lleno' ? ' disabled' : ''} aria-label="${fechaC(f)}, ${dice}"><b>${d}</b></button>`;
        }
      }
      el.innerHTML = o;
    }
  };
})();
