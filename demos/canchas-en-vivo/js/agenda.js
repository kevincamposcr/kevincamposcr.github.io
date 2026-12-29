/* Agenda de la cancha. La página, el panel y el asistente leen y escriben aquí.
   Sin NEGOCIO.conexion (demo) se guarda en el navegador; con conexión, en el servicio en línea del negocio. */
(function () {
  'use strict';
  const N = NEGOCIO, CFG = {
    nombre: N.nombre, telV: N.telefono, abre: N.abre, cierra: N.cierra, dias: 14, maxDur: 3,
    canchas: [{ id: 1, n: 'Cancha 1' }, { id: 2, n: 'Cancha 2' }]
  };
  const LLAVE = 'medio-tiempo-demo-1';
  const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  // ---- fechas y textos
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const p2 = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const deIso = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
  const mas = (s, n) => { const d = deIso(s); d.setDate(d.getDate() + n); return iso(d); };
  const ahora = () => window.__ahora ? new Date(window.__ahora) : new Date();
  const hoy = () => iso(ahora());
  const diaSem = s => deIso(s).getDay();
  const h12 = h => { h = h % 24; return `${h % 12 || 12}:00\u00a0${h < 12 ? 'a.' : 'p.'}\u00a0m.`; };
  const rango = (i, d) => { const f = i + d; return (i < 12) === (f % 24 < 12) ? `${i % 12 || 12}:00 a ${h12(f)}` : `${h12(i)} a ${h12(f)}`; };
  const fechaL = s => { const d = deIso(s); return `${DIA[d.getDay()]} ${d.getDate()} de ${MES[d.getMonth()]}`; };
  const fechaR = s => s === hoy() ? 'hoy' : s === mas(hoy(), 1) ? 'mañana' : `el ${DIA[diaSem(s)]} ${deIso(s).getDate()}`;
  const horas = n => n === 1 ? '1 hora' : `${n} horas`;
  const telV = t => t.replace(/(\d{4})(\d{4})/, '$1 $2');
  const plata = n => '₡' + String(n).replace(/(\d)(?=(\d{3})+$)/g, '$1\u00a0');
  const precio = (ini, d) => { let s = 0; for (let h = ini; h < ini + d; h++) s += h >= N.nocheDesde ? N.precioNoche : N.precioDia; return s; };
  const precioV = (ini, d) => (N.precioDia ? plata(precio(ini, d)) : '');

  // ---- guardar y avisar
  let mem = null; const oyen = new Set();
  let canal = null; try { canal = new BroadcastChannel(LLAVE); } catch (e) { /* sin canal */ }
  // el aviso entre ventanas puede llegar antes que lo guardado: manda siempre lo más reciente
  const lee = () => { let g = null; try { const t = localStorage.getItem(LLAVE); if (t) g = JSON.parse(t); } catch (e) { /* sin almacenamiento */ } return g && (!mem || (g.v || 0) >= (mem.v || 0)) ? g : mem; };
  const guarda = (e, que) => {
    e.v = Math.max(Date.now(), (e.v || 0) + 1); mem = e; try { localStorage.setItem(LLAVE, JSON.stringify(e)); } catch (x) { /* queda en memoria */ }
    if (canal) canal.postMessage({ e, que }); oyen.forEach(f => f(que));
  };
  if (canal) canal.onmessage = m => { mem = m.data.e; oyen.forEach(f => f(m.data.que, true)); };
  else addEventListener('storage', x => { if (x.key === LLAVE) oyen.forEach(f => f(null, true)); });

  // ---- reservas de ejemplo: siempre iguales para un mismo día
  const EQ = ['Los Primos', 'Oficina', 'Los del barrio', 'Compañeros del cole', 'Mejenga de Diego', 'Las Griegas', 'Los Vecinos', 'Grupo de Andrea', 'Los Tíos', 'Mejenga de Mario', 'Turno de noche', 'Grupo de Sofía'];
  const azar = t => { let h = 2166136261; for (const c of t) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 1000) / 1000; };
  function ejemplo() {
    const h0 = hoy(), res = [], fijos = [
      { id: 'f1', dow: 3, ini: 20, dur: 1, cancha: 1, nombre: 'Los Primos', tel: '80000011', ej: true, salvo: [] },
      { id: 'f2', dow: 2, ini: 19, dur: 2, cancha: 2, nombre: 'Oficina', tel: '80000012', ej: true, salvo: [] },
      { id: 'f3', dow: 5, ini: 20, dur: 1, cancha: 2, nombre: 'Los Vecinos', tel: '80000013', ej: true, salvo: [] },
      { id: 'f4', dow: 6, ini: 9, dur: 2, cancha: 1, nombre: 'Escuela de fútbol', tel: '80000014', ej: true, salvo: [] }];
    for (let n = 0; n < CFG.dias; n++) {
      const f = mas(h0, n), dw = diaSem(f), fin = dw === 0 || dw === 6;
      for (const c of CFG.canchas) for (let h = CFG.abre; h < CFG.cierra; h++) {
        const a = azar(f + c.id + h), prob = (h >= 18 && h <= 21 ? (dw === 5 ? .72 : .56) : fin && h >= 9 && h <= 17 ? .4 : h >= 16 ? .22 : .07) * (n < 3 ? 1 : n < 7 ? .72 : .35);
        if (a >= prob) continue;
        const dur = a < prob * .2 && h + 2 <= CFG.cierra ? 2 : 1, k = Math.floor(azar('n' + f + c.id + h) * EQ.length);
        const r = { id: `e${f}${c.id}${h}`, cancha: c.id, fecha: f, ini: h, dur, nombre: EQ[k], tel: '800000' + p2(20 + k), estado: 'ok', ej: true, origen: a < prob * .5 ? 'web' : 'tel' };
        if (cabe({ res, fijos }, r)) res.push(r);
      }
    }
    // dos solicitudes esperando respuesta
    const e = { dia: h0, res, fijos }; let puestas = 0;
    for (let n = 0; n < 4 && puestas < 2; n++) for (const h of [19, 18, 17, 20]) {
      const f = mas(h0, n), r = { id: 'p' + n + h, cancha: 1 + (puestas % 2), fecha: f, ini: h, dur: 1, nombre: puestas ? 'Grupo de Andrea' : 'Mejenga de Diego', tel: puestas ? '80000027' : '80000024', estado: 'pend', ej: true, origen: puestas ? 'chat' : 'web' };
      if (puestas < 2 && !pasada(f, h) && cabe(e, r)) { res.push(r); puestas++; break; }
    }
    return e;
  }

  // ---- la conexión con el servicio en línea
  const API = N.conexion || '', L_MIAS = 'mis-horas', L_SES = 'panel-sesion-canchas';
  const saca = (k, x) => { try { return JSON.parse(localStorage.getItem(k)) || x; } catch (e) { return x; } };
  const mete = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } };
  let token = API ? saca(L_SES, '') : '', carga = API ? 'espera' : 'lista', delPanel = false, visto = false;   // carga: espera, lista o falla
  async function pide(url, op) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 20000);
    try { const x = await fetch(url, { ...op, signal: c.signal }); if (!x.ok) throw 0; return await x.json(); } catch (e) { return { ok: false, error: 'red' }; } finally { clearTimeout(t); }
  }
  // va como texto simple: así llega sin pasos extra del navegador
  const manda = d => pide(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) });
  const avisa = (que, otra) => oyen.forEach(f => f(que, otra));
  const pone = (e, que) => { e.v = Date.now(); mem = e; carga = 'lista'; avisa(que || { t: 'todo' }, false); };
  const vigente = r => !pasada(r.fecha, r.ini + r.dur - 1);
  /* La página del jugador: qué horas están ocupadas y cómo van las suyas */
  async function refresca() {
    let mis = saca(L_MIAS, []).filter(vigente);
    const d = await pide(`${API}?ids=${mis.map(x => x.id).join(',')}&t=${Date.now()}`);
    if (!d.ok) { if (carga !== 'lista') { carga = 'falla'; mem = mem || { res: [], fijos: [], v: 0 }; avisa({ t: 'todo' }, false); } return false; }
    let que = null;
    mis = mis.filter(x => {
      const n = d.mias[x.id]; if (!n || n === x.estado) return true;
      if (n === 'rechazada' || n === 'cancelada') { que = { t: 'rechazada', r: x }; return false; }
      x.estado = n; que = { t: 'cambia', r: { ...x, mia: true } }; return true;
    });
    mete(L_MIAS, mis);
    const res = d.ocupados.map(([fecha, cancha, ini, dur, estado]) => ({ id: '', fecha, cancha, ini, dur, estado, nombre: '', tel: '' }));
    for (const m of mis) { const i = res.findIndex(r => r.fecha === m.fecha && r.cancha === m.cancha && r.ini === m.ini); if (i >= 0) res[i] = { ...res[i], ...m, mia: true }; }
    pone({ res, fijos: [] });
    if (que) avisa(que, true);
    return true;
  }
  /* El panel: cada acción devuelve la agenda completa ya al día */
  async function panel(d) {
    delPanel = true;
    const antes = new Set(mem ? mem.res.map(x => x.id) : []), x = await manda({ ...d, token });
    if (x.ok && x.reservas) {
      const n = !visto || d.a !== 'lista' ? null : x.reservas.find(k => k.estado === 'pend' && !antes.has(k.id));
      visto = true; pone({ res: x.reservas, fijos: x.fijos }); if (n) avisa({ t: 'nueva', r: n }, true);
    } else if (x.error === 'clave' && d.a !== 'entrar' && d.a !== 'activar') { token = ''; mete(L_SES, null); avisa({ t: 'salio' }, false); }
    else if (x.error === 'ocupada' && d.a !== 'lista') await panel({ a: 'lista' });
    return x;
  }
  const si = extra => Promise.resolve({ ok: true, ...extra }), no = error => Promise.resolve({ ok: false, error });

  // ---- reglas
  const pasada = (f, h) => f < hoy() || (f === hoy() && h <= ahora().getHours());
  const deDia = (e, f) => [
    ...e.res.filter(r => r.fecha === f),
    ...e.fijos.filter(x => x.dow === diaSem(f) && !(x.salvo || []).includes(f) && f >= (x.desde || '')).map(x => ({ ...x, fijo: true, fecha: f, estado: 'ok', origen: 'fijo' }))];
  const choca = (r, c, h) => r.cancha === c && h >= r.ini && h < r.ini + r.dur;
  function cabe(e, r) {
    if (r.ini < CFG.abre || r.ini + r.dur > CFG.cierra) return false;
    const d = deDia(e, r.fecha);
    for (let h = r.ini; h < r.ini + r.dur; h++) if (d.some(x => x.id !== r.id && choca(x, r.cancha, h))) return false;
    return true;
  }
  function estado() { if (API) return mem || { res: [], fijos: [] }; let e = lee(); if (!e || e.dia !== hoy()) { const viejo = e; e = ejemplo(); if (viejo) for (const r of viejo.res.filter(r => r.mia && r.fecha >= hoy())) if (cabe(e, r)) e.res.push(r); mem = e; try { localStorage.setItem(LLAVE, JSON.stringify(e)); } catch (x) { /* en memoria */ } } return e; }

  const A = {
    CFG, DIA, MES, iso, deIso, mas, hoy, ahora, diaSem, h12, rango, fechaL, fechaR, horas, telV, plata, precio, precioV, pasada,
    dia: f => deDia(estado(), f),
    en: (f, c, h) => deDia(estado(), f).find(r => choca(r, c, h)) || null,
    libre: (f, c, i, d = 1) => carga === 'lista' && !pasada(f, i) && cabe(estado(), { cancha: c, fecha: f, ini: i, dur: d }),
    canchaLibre: (f, i, d = 1, c = 0) => { const x = CFG.canchas.filter(k => !c || k.id === c).find(k => A.libre(f, k.id, i, d)); return x ? x.id : 0; },
    horasLibres: (f, d = 1, c = 0) => { const o = []; for (let h = CFG.abre; h + d <= CFG.cierra; h++) if (A.canchaLibre(f, h, d, c)) o.push(h); return o; },
    pendientes: () => estado().res.filter(r => r.estado === 'pend' && !pasada(r.fecha, r.ini)).sort((a, b) => (a.fecha + p2(a.ini)).localeCompare(b.fecha + p2(b.ini))),
    mias: () => estado().res.filter(r => r.mia && !pasada(r.fecha, r.ini + r.dur - 1)).sort((a, b) => (a.fecha + p2(a.ini)).localeCompare(b.fecha + p2(b.ini))),
    real: !!API, carga: () => carga, refresca, dentro: () => !!token,
    async entra(clave) { const x = await panel({ a: 'entrar', clave }); if (x.ok) { token = x.token; mete(L_SES, token); } return x; },
    async activa(codigo, clave) { const x = await panel({ a: 'activar', codigo, clave }); if (x.ok) { token = x.token; mete(L_SES, token); } return x; },
    async sale() { const t = token; token = ''; mem = null; visto = false; mete(L_SES, null); await manda({ a: 'salir', token: t }); },
    lista: () => panel({ a: 'lista' }),
    /* Todas las acciones responden { ok } o { ok: false, error }. error: ocupada, red, clave, espere, muchas, tope, datos */
    async aparta(x) {
      if (API && x.mia) {
        const d = await manda({ a: 'pedir', web: x.web || '', fecha: x.fecha, cancha: x.cancha, ini: x.ini, dur: x.dur || 1, nombre: x.nombre, tel: x.tel, quiereFija: !!x.quiereFija, origen: x.origen });
        if (!d.ok) { if (d.error === 'ocupada') await refresca(); return d; }
        const r = { dur: 1, ...x, id: d.id, estado: 'pend' }; delete r.web;
        mete(L_MIAS, [...saca(L_MIAS, []), r]); const e = estado(); pone({ res: [...e.res, r], fijos: e.fijos }, { t: 'nueva', r }); return { ok: true, r };
      }
      if (API) return panel({ a: x.estado === 'cerr' ? 'cerrar' : 'anotar', fecha: x.fecha, cancha: x.cancha, ini: x.ini, dur: x.dur, nombre: x.nombre, tel: x.tel });
      const e = estado(), r = { estado: 'pend', dur: 1, origen: 'web', ...x, id: 'r' + Date.now().toString(36) + Math.floor(Math.random() * 1e4) };
      if (pasada(r.fecha, r.ini) || !cabe(e, r)) return { ok: false, error: 'ocupada' };
      e.res.push(r); guarda(e, { t: 'nueva', r }); return { ok: true, r };
    },
    confirma(id) { if (API) return panel({ a: 'confirmar', id }); const e = estado(), r = e.res.find(k => k.id === id); if (!r) return no('datos'); r.estado = 'ok'; guarda(e, { t: 'cambia', r }); return si(); },
    quita(id, fecha) {
      if (API) return panel({ a: 'quitar', id, fecha });
      const e = estado(), f = e.fijos.find(k => k.id === id);
      if (f && fecha) (f.salvo = f.salvo || []).push(fecha); else if (f) e.fijos = e.fijos.filter(k => k.id !== id); else e.res = e.res.filter(k => k.id !== id);
      guarda(e, { t: 'quita', id }); return si();
    },
    /* El jugador cancela la suya */
    async cancela(id) {
      if (!API) return A.quita(id);
      const d = await manda({ a: 'cancelar', id });
      if (d.ok) { mete(L_MIAS, saca(L_MIAS, []).filter(x => x.id !== id)); const e = estado(); pone({ res: e.res.filter(x => x.id !== id), fijos: e.fijos }); }
      return d;
    },
    /* Deja la hora fija cada semana. Responde en cuántas de las próximas semanas ya había alguien. */
    fija(id) {
      if (API) return panel({ a: 'fijar', id });
      const e = estado(), r = e.res.find(k => k.id === id); if (!r) return no('datos');
      const salvo = []; for (let n = 1; n <= 8; n++) { const f = mas(r.fecha, 7 * n); if (!cabe(e, { cancha: r.cancha, fecha: f, ini: r.ini, dur: r.dur })) salvo.push(f); }
      e.res = e.res.filter(k => k.id !== id); e.fijos.push({ id: 'f' + r.id, dow: diaSem(r.fecha), desde: r.fecha, ini: r.ini, dur: r.dur, cancha: r.cancha, nombre: r.nombre, tel: r.tel, ej: r.ej, mia: r.mia, salvo });
      guarda(e, { t: 'fija' }); return si({ choques: salvo.length });
    },
    reinicia() { try { localStorage.removeItem(LLAVE); } catch (x) { /* nada */ } mem = null; guarda(ejemplo(), { t: 'todo' }); },
    oye: f => { oyen.add(f); },
    telOk: t => { const d = String(t).replace(/\D/g, '').replace(/^506(?=\d{8}$)/, ''); return /^[245678]\d{7}$/.test(d) ? d : ''; },
    wa: t => 'https://wa.me/?text=' + encodeURIComponent(t),
    /* Dibuja las dos canchas. Cada franja de zacate es una hora. */
    pinta(el, { fecha, sel, dueno }) {
      const o = [], T = CFG.cierra - CFG.abre;
      // las horas que ya pasaron van en franjas delgadas; la raya del medio cae siempre entre dos horas
      let n = 0; while (n < T && pasada(fecha, CFG.abre + n)) n++;
      const alto = i => (i < n ? .6 : 1), tot = n * .6 + (T - n); let m = 1, ac = 0; while (ac + alto(m - 1) / 2 < tot / 2) ac += alto(m++ - 1);
      const est = `--m:${m};--mh:${Math.ceil(T / 2) + 1};--filas:${n ? `repeat(${n},var(--ya)) ` : ''}${n < T ? `repeat(${T - n},var(--fila))` : ''}`;
      for (const c of CFG.canchas) {
        let fr = '';
        for (let h = CFG.abre; h < CFG.cierra; h++) {
          const r = A.en(fecha, c.id, h), ya = pasada(fecha, h), va = sel && sel.cancha === c.id && h >= sel.ini && h < sel.ini + sel.dur, sigue = r && r.ini < h;
          const k = va ? 'va' : r ? (r.estado === 'pend' ? 'oc pend' : r.estado === 'cerr' ? 'oc cerr' : 'oc') + (r.mia && !dueno ? ' mia' : '') + (sigue ? ' sigue' : '') : ya ? 'ya' : 'li';
          const t = va ? 'Suya' : r ? (dueno ? (sigue ? '' : esc(r.nombre || 'Cerrada')) : r.mia ? 'Suya' : r.estado === 'cerr' ? 'Cerrada' : 'Ocupada') : ya ? '' : 'Libre';
          const espera = !dueno && carga !== 'lista' && !ya, off = !dueno && (espera || (k !== 'li' && k !== 'va'));
          fr += `<button type="button" class="fr ${espera ? 'ya' : k}${ya ? ' fue' : ''}" data-c="${c.id}" data-h="${h}"${off || (ya && !r) ? ' disabled' : ''}><span class="sv">${c.n}, </span><span class="fr-h">${h % 12 || 12}<small> ${h < 12 ? 'a. m.' : 'p. m.'}</small></span> <span class="fr-t">${espera ? '…' : t}</span>${t ? '' : `<span class="sv">${sigue ? 'sigue ' + esc(r.nombre || 'cerrada') : 'ya pasó'}</span>`}${dueno && r && !sigue && r.fijo ? '<span class="fr-f">Fija</span>' : ''}</button>`;
        }
        o.push(`<div class="cancha"><h${dueno ? 2 : 3} class="c-n">${c.n}</h${dueno ? 2 : 3}><div class="pasto" style="${est}"><i class="ln ln-m"></i><i class="ln ln-c"></i><i class="ln ln-a"></i><i class="ln ln-b"></i>${fr}</div></div>`);
      }
      const f = document.activeElement && el.contains(document.activeElement) ? document.activeElement.dataset : null;
      el.innerHTML = o.join('');
      if (f && f.h) { const b = el.querySelector(`[data-c="${f.c}"][data-h="${f.h}"]`); if (b) b.focus({ preventScroll: true }); }
    }
  };
  window.Agenda = A;
})();
