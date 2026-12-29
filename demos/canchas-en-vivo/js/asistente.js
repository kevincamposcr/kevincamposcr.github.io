/* Asistente de la cancha. En la demo entiende con reglas y corre en el navegador.
   En la versión final contesta en WhatsApp, con inteligencia artificial y la misma agenda. */
(function () {
  'use strict';
  const A = Agenda, C = A.CFG;
  const llano = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  const NUM = { una: 1, un: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12 };
  const nums = Object.keys(NUM).join('|'), aNum = x => NUM[x] || +x;
  const DS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'], MS = A.MES.map(llano);
  const h12 = A.h12, lista = xs => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1];
  const alas = h => (h % 12 === 1 ? 'a la ' : 'a las ') + h12(h);
  /* "a las 6:00, 9:00 y 10:00 p. m." sin repetir la parte del día */
  const horasT = hs => { const g = [hs.filter(h => h < 12), hs.filter(h => h >= 12)].filter(x => x.length).map(x => (x[0] % 12 === 1 ? 'a la ' : 'a las ') + lista(x.map(h => `${h % 12 || 12}:00`)) + `\u00a0${x[0] < 12 ? 'a.' : 'p.'}\u00a0m.`); return g.join(' y '); };

  /* Saca día, parte del día, hora, tiempo y cancha de una frase */
  function entiende(tx) {
    let t = ' ' + llano(tx).replace(/[¿?¡!;]/g, ' ') + ' '; const o = {}, h0 = A.hoy(); let m;
    if (/hora y media/.test(t)) { o.dur = 2; o.media = true; t = t.replace(/(una |1 )?hora y media/, ' '); }
    // cuánto tiempo (antes que la hora, para no confundir "dos horas" con "a las dos")
    if ((m = t.match(new RegExp(`(?<!a las? )\\b(${nums}|\\d)\\s*(?:horas?|hrs?|h)\\b(?!\\s*(?:de la|del))`)))) { o.dur = Math.min(Math.max(aNum(m[1]), 1), C.maxDur); o.durPide = aNum(m[1]); t = t.replace(m[0], ' '); }
    if ((m = t.match(/cancha (1|2|uno|dos)\b/))) { o.cancha = aNum(m[1]); t = t.replace(m[0], ' '); }
    // parte del día
    if (/\b(noche|nochecita)\b/.test(t)) o.parte = 'noche'; else if (/\btarde\b/.test(t)) o.parte = 'tarde'; else if (/(de|en|por) la manana|tempranito|temprano/.test(t)) o.parte = 'manana'; else if (/mediodia/.test(t)) { o.hora = 12; }
    const t2 = t.replace(/(de|en|por) la manana/g, ' ');
    // día
    if (/pasado manana/.test(t2)) o.fecha = A.mas(h0, 2);
    else if (/\bmanana\b/.test(t2)) o.fecha = A.mas(h0, 1);
    else if (/\b(hoy|ahora|ahorita|esta noche|esta tarde)\b/.test(t2)) o.fecha = h0;
    else if ((m = t2.match(new RegExp(`\\b(\\d{1,2}) de (${MS.join('|')})\\b`)))) { const hy = A.deIso(h0), d = new Date(hy.getFullYear(), MS.indexOf(m[2]), +m[1]); if (A.iso(d) < h0) d.setFullYear(d.getFullYear() + 1); o.fecha = A.iso(d); }
    else if ((m = t2.match(new RegExp(`\\b(${DS.join('|')})(?: (\\d{1,2})\\b(?!\\s*(?::|am|pm|a\\.?\\s?m|p\\.?\\s?m|de la)))?`)))) {
      const w = DS.indexOf(m[1]); let n = (w - A.diaSem(h0) + 7) % 7; if (n === 0 && !A.horasLibres(h0).length) n = 7; if (/(proximo|siguiente|que viene)/.test(t2) && n === 0) n = 7; o.fecha = A.mas(h0, n);
      // "sábado 27" cuando el 27 es domingo: mejor preguntar
      if (m[2]) for (let x = 0; x < 31; x++) { const f = A.mas(h0, x); if (A.deIso(f).getDate() === +m[2]) { if (A.diaSem(f) !== w) o.duda = [o.fecha, f]; else o.fecha = f; break; } }
    }
    else if ((m = t2.match(/\bel (\d{1,2})\b(?!\s*(?::|am|pm|horas))/)) && +m[1] >= 1 && +m[1] <= 31) { for (let n = 0; n < 31; n++) { const f = A.mas(h0, n); if (A.deIso(f).getDate() === +m[1]) { o.fecha = f; break; } } }
    // hora
    const suf = '(?::(\\d\\d)|\\s*y\\s*(media|cuarto))?\\s*(am|pm|a\\.?\\s?m\\b\\.?|p\\.?\\s?m\\b\\.?|de la noche|de la tarde|de la manana|en la noche|en la tarde|en la manana)?';
    m = t.match(new RegExp(`\\b(?:a las?|alas|tipo|como a|desde las?|para las?|las)\\s+(\\d{1,2}|${nums})\\b${suf}`)) || t.match(/\b(\d{1,2})(?::(\d\d))?()\s*(am|pm|a\.?\s?m\b\.?|p\.?\s?m\b\.?|de la noche|de la tarde|de la manana)/) || t.match(/\b(\d{1,2}):(\d\d)()()/) || (o.fecha || o.parte ? null : t.match(/^\s*(\d{1,2})\s*$/));
    if (m) {
      let h = aNum(m[1]); const s = (m[4] || '').replace(/[.\s]/g, ''); o.fraccion = !!(m[3] || (m[2] && m[2] !== '00'));
      if (h <= 24 && h >= 0) {
        if (h < 13) { const pm = /pm|noche|tarde/.test(s) || (!s && (o.parte === 'noche' || o.parte === 'tarde')), am = /am|manana/.test(s) || (!s && o.parte === 'manana'); if (pm && h < 12) h += 12; else if (am && h === 12) h = 0; else if (!pm && !am && h < 12) { h += 12; if (h > 22) h -= 12; else o.supuse = true; } }
        o.hora = h; delete o.parte;
      }
    }
    return o;
  }
  const enParte = (p, hs) => hs.filter(h => p === 'noche' ? h >= 18 : p === 'tarde' ? h >= 12 && h < 18 : h < 12);
  const PN = { noche: 'en la noche', tarde: 'en la tarde', manana: 'en la mañana' };

  function Asistente() {
    let k = {}; // lo que ya sabe: fecha, hora, dur, cancha, nombre, paso
    const cap = t => t[0].toUpperCase() + t.slice(1);
    const quita = f => f === A.hoy() ? 'hoy' : A.fechaR(f);
    const ultima = A.mas(A.hoy(), C.dias - 1);

    function busca() {
      const d = k.dur || 1;
      if (k.fecha < A.hoy()) { k.fecha = null; return { t: 'Ese día ya pasó. ¿Para qué día la ocupa?', o: ['Hoy', 'Mañana'] }; }
      if (k.fecha > ultima) { k.fecha = null; return { t: `Por ahora puedo apartar hasta ${A.fechaR(ultima)}. ¿Le sirve otro día?`, o: ['Mañana', A.DIA[A.diaSem(A.mas(A.hoy(), 3))].replace(/^./, c => c.toUpperCase())] }; }
      if (k.hora == null) {
        let hs = A.horasLibres(k.fecha, d, k.cancha); const p = k.parte; if (p) hs = enParte(p, hs);
        if (!hs.length) { const otras = A.horasLibres(k.fecha, d, k.cancha); if (otras.length) { k.parte = null; return { t: `${cap(quita(k.fecha))} ${p ? PN[p] : ''} ya está lleno${d > 1 ? ' para ' + A.horas(d) + ' seguidas' : ''}. Ese día queda ${horasT(otras.slice(-4))}. ¿Le sirve alguna?`.replace(/ +/g, ' '), o: otras.slice(-4).map(h12) }; } const f = sigDia(d); const q = k.fecha; k.fecha = f; return f ? { t: `${cap(quita(q))} ya no queda campo${d > 1 ? ' para ' + A.horas(d) + ' seguidas' : ''}. Lo más cercano es ${A.fechaR(f)}. ¿Le muestro las horas?`, o: ['Sí', 'Otro día'], paso: 'ver' } : { t: 'No encontré campo en estos días. Le conviene llamar a la cancha: ' + C.telV + '.' }; }
        const ver = p ? hs : hs.slice(-6);
        return { t: `${cap(quita(k.fecha))}${p ? ' ' + PN[p] : ''} hay campo${d > 1 ? ' para ' + A.horas(d) + ' seguidas, empezando' : ''} ${horasT(ver)}. ¿Cuál le aparto?`, o: ver.slice(0, 6).map(h12) };
      }
      if (k.hora < C.abre || k.hora >= C.cierra) { k.hora = null; return { t: `A esa hora no se alquila. Las canchas están de ${h12(C.abre)} a ${h12(C.cierra)}. ¿Qué hora le sirve?`, o: A.horasLibres(k.fecha, d).slice(-3).map(h12) }; }
      if (A.pasada(k.fecha, k.hora)) { const hs = A.horasLibres(k.fecha, d); k.hora = null; if (hs.length) return { t: `Esa hora ya pasó. Hoy todavía hay ${horasT(hs.slice(0, 4))}. ¿Cuál le aparto?`, o: hs.slice(0, 4).map(h12) }; k.fecha = A.mas(A.hoy(), 1); const r = busca(); return { ...r, t: 'Hoy ya no queda campo. ' + r.t }; }
      const c = A.canchaLibre(k.fecha, k.hora, d, k.cancha);
      if (c) {
        k.va = c; k.paso = 'nombre';
        const dos = !k.cancha && C.canchas.every(x => A.libre(k.fecha, x.id, k.hora, d));
        return { t: `Sí hay. ${dos ? 'Las dos canchas están libres' : `La Cancha ${c} está libre`} ${A.fechaR(k.fecha)}, de ${A.rango(k.hora, d)}.${A.precioV(k.hora, d) ? ' Son ' + A.precioV(k.hora, d) + '.' : ''} ¿A nombre de quién la aparto?`, o: [...(d === 1 && A.canchaLibre(k.fecha, k.hora, 2, k.cancha) ? ['Mejor 2 horas'] : []), 'Otra hora'], paso: 'nombre' };
      }
      // ocupada: ofrece lo más parecido
      const h = k.hora, f = k.fecha, otraC = k.cancha && A.canchaLibre(f, h, d);
      if (otraC) { k.cancha = 0; k.va = otraC; k.paso = 'nombre'; return { t: `Esa cancha está ocupada, pero a la misma hora está libre la Cancha ${otraC}. ¿A nombre de quién la aparto?`, o: ['Otra hora'], paso: 'nombre' }; }
      const cerca = A.horasLibres(f, d).sort((a, b) => Math.abs(a - h) - Math.abs(b - h)).slice(0, 2).sort((a, b) => a - b);
      let g = null; for (let n = 1; n < 7 && !g; n++) { const x = A.mas(f, n); if (x <= ultima && A.canchaLibre(x, h, d)) g = x; }
      k.ult = h; k.hora = null; const una1 = d > 1 && A.canchaLibre(f, h, 1);
      const op = [...(una1 ? ['Solo 1 hora'] : []), ...cerca.map(h12), ...(g ? [cap(A.DIA[A.diaSem(g)]) + ' ' + h12(h)] : [])];
      if (!op.length) return { t: `${cap(quita(f))} ya no queda campo. ¿Quiere que busque otro día?`, o: ['Mañana', 'Sábado'] };
      const o1 = cerca.length ? `Ese mismo día hay ${horasT(cerca)}` : '', o2 = g ? `${A.fechaR(g)} ${alas(h)}` : '';
      return { t: `${una1 ? cap(alas(h)) + ' solo queda 1 hora libre' : cap(A.fechaR(f)) + ' ' + alas(h) + ' las dos canchas están ocupadas'}. ${o1 && o2 ? o1 + ', o ' + o2 : o1 || 'Hay campo ' + o2}. ¿Cuál le sirve?`, o: op };
    }
    function sigDia(d) { for (let n = 1; n < 10; n++) { const f = A.mas(k.fecha, n); if (f <= ultima && A.horasLibres(f, d).length) return f; } return null; }

    function datos(t) {
      if (/(precio|cuanto (cuesta|vale|cobran|sale|es)|cuesta|cobran|tarifa|vale la hora)/.test(t)) return NEGOCIO.precioDia ? `De día la hora cuesta ${A.plata(NEGOCIO.precioDia)}, y desde las ${h12(NEGOCIO.nocheDesde)}, ${A.plata(NEGOCIO.precioNoche)}.` : `El precio se lo confirma la cancha al ${C.telV}. Si quiere, de una vez le reviso qué hay libre.`;
      if (/(donde|ubicaci|direccion|como llego|llegar|waze|mapa)/.test(t) || /parqueo|parquear|estaciona/.test(t)) return `Estamos ${NEGOCIO.donde}, y hay parqueo.`;
      if (/(vestidor|ducha|bano|camerino)/.test(t)) return 'Sí, hay vestidores.';
      if (/(cumple|fiesta|evento|actividad|inflable)/.test(t)) return `Sí, la cancha también se alquila para fiestas infantiles y actividades. Eso lo coordina una persona al ${C.telV}.`;
      if (/(techad|techo|llueve|lluvia)/.test(t)) return 'Las canchas son al aire libre. Si llueve fuerte, la cancha le ayuda a mover la hora.';
      if (/(cuantos (jugadores|caben|juegan)|jugadores|6 ?vs ?6|cuantas canchas)/.test(t)) return 'Son dos canchas de zacate sintético, para 5 o 6 por equipo.';
      if (/(horario|abren|cierran|atienden|hasta que hora)/.test(t)) return `Puede apartar de ${h12(C.abre)} a ${h12(C.cierra)}, todos los días.`;
      if (/(persona|humano|dueno|llamar|telefono|encargad)/.test(t)) return `Claro. El teléfono de la cancha es ${C.telV}.`;
      return '';
    }
    const algo = o => o.fecha || o.hora != null || o.parte || o.dur || o.cancha;

    const limpio = r => { r.t = r.t.replace(/(m\.)\./g, '$1').replace(/ {2,}/g, ' '); return r; };
    const sinDoble = f => tx => { const r = f(tx); return r.then ? r.then(limpio) : limpio(r); };
    return sinDoble(function responde(tx) {
      const t = llano(tx), o = entiende(tx); let pre = '';
      if (/^(cancelar|cancele|quiero cancelar)/.test(t) || /cancelar (la|mi)/.test(t)) { const m = A.mias(); if (!m.length) return { t: 'No veo reservas suyas en este celular. Si apartó por teléfono, llame al ' + C.telV + '.' }; const r = m[0]; if (r.estado === 'fija') return { t: `Esa es una hora fija. Para soltarla, hable con la cancha al ${C.telV}.` }; k = { paso: 'cancela', id: r.id }; return { t: `Tiene apartada ${A.fechaR(r.fecha)}, de ${A.rango(r.ini, r.dur)}. ¿La cancelo?`, o: ['Sí, cancelar', 'No'] }; }
      if (A.real && A.carga() !== 'lista') return { t: A.carga() === 'falla' ? `No pude cargar la agenda. Llame a la cancha al ${C.telV}.` : 'Un momento, estoy cargando la agenda. Pregúnteme otra vez en unos segundos.' };
      if (k.paso === 'cancela') { const id = k.id; k = {}; if (/^s[i]?\b/.test(t)) return A.cancela(id).then(x => ({ t: x.ok ? 'Listo, quedó cancelada y la hora ya está libre para otra persona.' : `No pude cancelarla. Llame a la cancha al ${C.telV}.` })); return { t: 'Está bien, la dejo como está. ¿Le ayudo con algo más?' }; }
      if (k.paso === 'ver' && /^(si|dale|ok|claro|bueno)\b/.test(t)) { k.paso = null; k.hora = null; k.parte = null; return paso(busca()); }
      if (/^(otro dia|otra fecha)/.test(t)) { k = { dur: k.dur, cancha: k.cancha }; return { t: '¿Para qué día la busca?', o: ['Mañana', 'Sábado', 'Domingo'] }; }
      if (/^otra hora|otras horas/.test(t) && k.fecha) { k.hora = null; k.parte = null; k.paso = null; return paso(busca()); }

      const info = k.paso === 'tel' ? '' : datos(t);
      if (info && !(o.fecha || o.hora != null || o.parte)) return { t: info + (k.paso === 'nombre' ? '\n¿A nombre de quién le aparto la hora?' : ''), o: k.paso ? [] : ['¿Qué hay libre hoy?', 'Mañana en la noche'] };

      // celular
      if (k.paso === 'tel') {
        const n = A.telOk(tx);
        if (!n) { if (algo(o) && !/\d{4}/.test(t)) { k.paso = null; } else return { t: 'Ese número no me calza. Escríbame los 8 dígitos de su celular, por ejemplo 8888 8888.' }; }
        else {
          const pedido = { fecha: k.fecha, cancha: k.va, ini: k.hora, dur: k.dur || 1, nombre: k.nombre, tel: n, mia: true, origen: 'chat' };
          return A.aparta(pedido).then(x => {
            if (!x.ok) {
              if (x.error !== 'ocupada') return { t: x.error === 'tope' ? `Ese celular ya tiene varias horas apartadas. Llame a la cancha al ${C.telV}.` : `No pude apartarla. Inténtelo otra vez o llame al ${C.telV}.` };
              k.paso = null; const b = busca(); return paso({ ...b, t: 'Uy, alguien la acaba de apartar. ' + b.t });
            }
            const f = x.r; k = {}; return { t: `Listo, ${f.nombre}. Le aparté la Cancha ${f.cancha} ${A.fechaR(f.fecha)}, de ${A.rango(f.ini, f.dur)}. La cancha se la confirma al ${A.telV(n)}.`, o: ['¿Dónde queda?', 'Cancelar'], fin: f };
          });
        }
      }
      // nombre
      if (k.paso === 'nombre' && !(o.fecha || o.hora != null || o.dur || o.parte || o.cancha)) {
        if (/^(si|dale|ok|okay|claro|bueno|perfecto|de una)\.?$/.test(t)) return { t: '¿A nombre de quién la aparto?' };
        const n = tx.replace(/^\s*(a nombre de|me llamo|mi nombre es|soy|es para|para|de|a)\s+/i, '').replace(/[.!,]+$/, '').trim();
        if (/^[\p{L}][\p{L}\d .'-]{1,38}$/u.test(n)) { k.nombre = n.replace(/^\p{Ll}/u, c => c.toUpperCase()); k.paso = 'tel'; return { t: `Gracias, ${k.nombre}. ¿A qué celular se la confirman?` }; }
        return { t: 'Escríbame solo el nombre, por favor. Puede ser el suyo o el del equipo.' };
      }
      if (algo(o)) {
        const antes = k.fecha;
        if (o.durPide > C.maxDur) pre = `Por aquí aparto hasta ${A.horas(C.maxDur)} seguidas. `;
        if (o.media) pre = 'Las reservas van por horas completas, así que busco 2 horas. ';
        if (o.duda) { const [a, b] = o.duda; k.hora = o.hora != null ? o.hora : k.hora; k.dur = o.dur || k.dur; return { t: `El ${A.deIso(b).getDate()} cae ${A.DIA[A.diaSem(b)]}. ¿La ocupa ${A.fechaR(a)} o ${A.fechaR(b)}?`, o: [a, b].map(f => cap(A.DIA[A.diaSem(f)])) }; }
        if (o.dur && !o.fecha && o.hora == null && k.hora == null && k.ult != null && k.fecha) k.hora = k.ult;
        if (o.dur) k.dur = o.dur; if (o.cancha) k.cancha = o.cancha;
        if (o.fecha) { k.fecha = o.fecha; if (o.hora == null && antes && o.fecha !== antes) { k.hora = null; } }
        if (o.parte) { k.parte = o.parte; k.hora = null; }
        if (o.hora != null) { k.hora = o.hora; k.parte = null; if (o.fraccion) pre += 'Las horas empiezan en punto. '; }
        k.paso = null;
        if (!k.fecha) {
          if (k.hora == null && !k.parte) return { t: pre + `¿Para qué día ocupa ${A.horas(k.dur || 1)}?`, o: ['Hoy', 'Mañana', 'Sábado'] };
          k.fecha = k.hora != null ? (A.pasada(A.hoy(), k.hora) ? A.mas(A.hoy(), 1) : A.hoy()) : (enParte(k.parte, A.horasLibres(A.hoy())).length ? A.hoy() : A.mas(A.hoy(), 1));
        }
        const r = busca(); return paso({ ...r, t: pre + (info ? info + '\n' : '') + r.t });
      }
      if (/(libre|disponib|campo|espacio|hay cancha|apartar|reserv|alquil|jugar)/.test(t)) return { t: '¿Para qué día y a qué hora la ocupa?', o: ['Hoy en la noche', 'Mañana en la noche', 'Sábado en la tarde'] };
      if (/^(hola|buenas|buenos|que tal|pura vida|diay|hey)/.test(t)) return { t: '¡Hola! ¿Para qué día y a qué hora ocupa la cancha?', o: ['Hoy en la noche', 'Mañana en la noche', 'Sábado en la tarde'] };
      if (/(gracias|listo|perfecto|pura vida|tuanis)/.test(t)) return { t: 'Con gusto. Que la pasen bien en la mejenga.' };
      if (/^(no|nada)\b/.test(t)) return { t: 'Está bien. Si después ocupa cancha, me escribe.' };
      return { t: `Eso no lo sé, y prefiero no inventarle. Lo puede consultar al ${C.telV}. Si ocupa cancha, dígame el día y la hora y le reviso.`, o: ['Hoy en la noche', 'Mañana en la noche'] };
    });
    function paso(r) { if (r.paso) k.paso = r.paso; return r; }
    
  }
  window.Asistente = Asistente; window.Asistente.entiende = entiende;

  // ---- la conversación en la página
  if (typeof document === 'undefined' || !document.querySelector || !document.querySelector('#chat-m')) return;
  const $ = s => document.querySelector(s), log = $('#chat-m'), op = $('#chat-o'), en = $('#chat-t'), resp = Asistente(); let cola = Promise.resolve();
  const espera = ms => new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion:reduce)').matches ? 60 : ms));
  function globo(t, yo) {
    const d = document.createElement('div'); d.className = 'm' + (yo ? ' yo' : '');
    t.split(/(https?:\/\/\S+)/).forEach(p => { if (/^https?:/.test(p)) { const a = document.createElement('a'); a.href = p; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'ver el enlace'; d.append(a); } else d.append(p); });
    log.append(d); log.scrollTop = log.scrollHeight;
  }
  const opciones = xs => { op.replaceChildren(...(xs || []).map(t => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; return b; })); log.scrollTop = log.scrollHeight; };
  function escribe(t) {
    t = t.trim(); if (!t) return;
    cola = cola.then(async () => {
      globo(t, true); opciones([]);
      const p = document.createElement('div'); p.className = 'm pun'; p.innerHTML = '<i></i><i></i><i></i>'; await espera(220); log.append(p); log.scrollTop = log.scrollHeight;
      await espera(620); const r = await resp(t); p.remove(); globo(r.t); opciones(r.o);
    });
  }
  $('#chat-f').addEventListener('submit', e => { e.preventDefault(); escribe(en.value); en.value = ''; });
  op.onclick = e => { const b = e.target.closest('button'); if (b) { escribe(b.textContent); en.focus({ preventScroll: true }); } };
  $('#as-p').onclick = e => { const b = e.target.closest('button'); if (!b) return; escribe(b.textContent); if (innerWidth <= 1000) $('#chat').scrollIntoView({ block: 'center' }); };
  globo(`Hola, soy el asistente de ${NEGOCIO.corto}. Le digo qué horas hay libres y le aparto la cancha. ¿Para qué día la ocupa?`); opciones(['Hoy en la noche', 'Mañana en la noche', 'Sábado en la tarde']);
})();
