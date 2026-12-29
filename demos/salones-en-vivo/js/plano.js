/* El plano del salón visto desde arriba. Se arma según lo que escoja el cliente:
   Plano.crea(elemento) lo dibuja y devuelve pinta({ tipo, turno, invitados, paquete, extras }). */
(function () {
  'use strict';
  let num = 0;
  const azar = (() => { let s = 7; return r => { if (r) s = r; s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

  // dónde va cada mesa. Con pista de baile, las mesas le abren campo
  function lugares(n, pista) {
    if (pista) {
      const C = [92, 196, 300, 404, 508], o = [[0, 200], [4, 200], [0, 300], [4, 300], ...[402, 502].flatMap(y => [2, 1, 3, 0, 4].map(c => [c, y])), [1, 602], [3, 602]];
      return o.slice(0, n).map(([c, y]) => [C[c], y]);
    }
    const f = n <= 4 ? 1 : n <= 8 ? 2 : 3, Y = [[380], [300, 480], [238, 398, 558]][f - 1], P = { 1: 0, 2: 170, 3: 150, 4: 126, 5: 104 }, out = [];
    let q = n; for (let i = 0; i < f; i++) { const k = Math.ceil(q / (f - i)); q -= k; for (let j = 0; j < k; j++) out.push([300 + (j - (k - 1) / 2) * P[k], Y[i]]); }
    return out;
  }

  const flores = (u, x, y, n, ax, ay, s, semilla) => {
    azar(semilla); let h = '', b = '';
    for (let i = 0; i < n; i++) { const a = azar() * 6.283, r = Math.sqrt(azar()), px = x + Math.cos(a) * r * ax, py = y + Math.sin(a) * r * ay;
      h += `<circle cx="${(px + 4).toFixed(1)}" cy="${(py + 5).toFixed(1)}" r="${(7 * s + azar() * 5).toFixed(1)}" fill="${azar() > .5 ? '#2f6a45' : '#3d8156'}"/>`;
      b += `<use href="#${u}br" transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${Math.round(azar() * 360)}) scale(${(s * (.75 + azar() * .6)).toFixed(2)})" fill="${['#d42a6c', '#e8508b', '#b0134e', '#f277a6'][Math.floor(azar() * 4)]}"/>`; }
    return `<g>${h}${b}</g>`;
  };
  const arbol = (x, y, r) => `<g><circle cx="${x + 7}" cy="${y + 9}" r="${r}" fill="#1c3f2b" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="#2f6a45"/><circle cx="${x - r * .22}" cy="${y - r * .2}" r="${r * .7}" fill="#3d8156"/><circle cx="${x - r * .32}" cy="${y - r * .34}" r="${r * .36}" fill="#559b6c"/></g>`;
  const maceta = (x, y) => `<g><circle cx="${x}" cy="${y}" r="13" fill="#a8583a"/><circle cx="${x}" cy="${y}" r="9.500" fill="#2f6a45"/><circle cx="${x - 2}" cy="${y - 2}" r="5" fill="#559b6c"/></g>`;

  function dibujo(u) {
    const silla = rep(10, i => `<rect x="-6" y="-42" width="12" height="11" rx="3.500" transform="rotate(${i * 36})"/>`);
    const plato = rep(10, i => `<g transform="rotate(${i * 36})"><circle cy="-18.500" r="4.600" fill="#fff" stroke="#b9a5ac" stroke-width=".8"/><circle cy="-18.500" r="2" fill="#e8c27a"/></g>`);
    const foco = []; for (let i = 0; i <= 6; i++) foco.push([580 + (i % 2) * 180, 88 + i * 36]);
    const bombi = foco.slice(0, -1).flatMap(([x, y], i) => { const [X, Y] = foco[i + 1]; return [.1, .3, .5, .7, .9].map(t => [x + (X - x) * t, y + (Y - y) * t]); });
    return `<defs>
      <g id="${u}br"><ellipse cy="-5.500" rx="4.800" ry="6.500"/><ellipse cy="-5.500" rx="4.800" ry="6.500" transform="rotate(120)"/><ellipse cy="-5.500" rx="4.800" ry="6.500" transform="rotate(240)"/><circle r="1.700" fill="#fff3c4"/></g>
      <g id="${u}si" fill="#8d6a75">${silla}</g><g id="${u}pl">${plato}</g>
      <pattern id="${u}pi" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="translate(46 56)"><rect width="40" height="40" fill="#f3eaee"/><path d="M0 0H40V40" fill="none" stroke="#e2d0d8" stroke-width="1.500"/><path d="M20 7l13 13-13 13L7 20z" fill="#eadbe2"/></pattern>
      <pattern id="${u}de" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#b98357"/><path d="M0 21H22" stroke="#99663e" stroke-width="2"/></pattern>
      <pattern id="${u}za" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="#5da173"/><rect width="40" height="80" fill="#66ab7c"/></pattern>
      <radialGradient id="${u}lu"><stop offset="0" stop-color="#ffd98a" stop-opacity=".95"/><stop offset=".3" stop-color="#ffb84d" stop-opacity=".45"/><stop offset="1" stop-color="#ff9a3d" stop-opacity="0"/></radialGradient>
      <radialGradient id="${u}lr"><stop offset="0" stop-color="#ff7ac0" stop-opacity=".9"/><stop offset="1" stop-color="#b0134e" stop-opacity="0"/></radialGradient>
      <clipPath id="${u}cl"><rect width="800" height="720" rx="14"/></clipPath></defs>
    <g clip-path="url(#${u}cl)">
      <rect width="800" height="720" fill="url(#${u}za)"/>
      <g class="p-am">${rep(5, i => `<ellipse cx="${640 + (i % 2) * 16}" cy="${346 + i * 32}" rx="17" ry="11" fill="#d9ccd1"/>`)}</g>
      <rect x="54" y="66" width="526" height="626" rx="4" fill="#1c3f2b" opacity=".34"/>
      <path d="M262 720V664h76v56z" fill="#d9ccd1"/><path d="M262 690h76M300 664v26M282 690v30M320 690v30" stroke="#bfaab3" stroke-width="2"/>
      <rect x="40" y="50" width="520" height="620" fill="url(#${u}pi)"/>
      <g class="p-te"><rect x="560" y="70" width="216" height="250" fill="#1c3f2b" opacity=".3" transform="translate(7 9)"/><rect x="560" y="70" width="216" height="250" fill="url(#${u}de)"/></g>
      <g fill="none" stroke="#fff" stroke-width="13" stroke-linecap="square"><path d="M262 670H40V50H560V150M560 250V670H338"/></g>
      <g fill="none" stroke="#d8c3cc" stroke-width="2"><path d="M262 676.500H33.500V43.500H566.500V150M566.500 250V676.500H338"/></g>
      <g class="p-te">${maceta(596, 296)}${maceta(752, 296)}${maceta(752, 96)}</g>
      <g class="cab cab-boda"><rect x="232" y="92" width="136" height="28" rx="3" fill="#fff" stroke="#cdb8c1"/><g fill="#8d6a75"><rect x="278" y="76" width="16" height="13" rx="4"/><rect x="306" y="76" width="16" height="13" rx="4"/></g><g fill="#7fa37f"><circle cx="300" cy="106" r="7"/><circle cx="288" cy="107" r="5"/><circle cx="312" cy="107" r="5"/></g><circle cx="300" cy="105" r="3.500" fill="#fff"/></g>
      <g class="cab cab-quince"><circle cx="300" cy="108" r="37" fill="#e9b7d3"/><circle cx="300" cy="108" r="29" fill="#f6dbe9"/><rect x="286" y="92" width="28" height="26" rx="8" fill="#b0134e"/><rect x="291" y="99" width="18" height="17" rx="4" fill="#e0417f"/></g>
      <g class="cab cab-cumple"><rect x="246" y="92" width="108" height="30" rx="3" fill="#ffd15c"/><circle cx="300" cy="107" r="13" fill="#fff"/><circle cx="300" cy="107" r="9" fill="#f7a7c5"/><circle cx="300" cy="107" r="3" fill="#b0134e"/><g><circle cx="222" cy="98" r="12" fill="#e0417f"/><circle cx="234" cy="112" r="11" fill="#5aa7d6"/><circle cx="218" cy="116" r="10" fill="#ffc941"/><circle cx="378" cy="98" r="12" fill="#5aa7d6"/><circle cx="366" cy="112" r="11" fill="#ffc941"/><circle cx="382" cy="116" r="10" fill="#e0417f"/></g></g>
      <g class="cab cab-baby"><rect x="240" y="94" width="120" height="28" rx="3" fill="#bfe0ea"/><g><rect x="250" y="98" width="20" height="20" rx="2" fill="#fff"/><path d="M260 98v20M250 108h20" stroke="#5aa7d6" stroke-width="3"/><rect x="278" y="96" width="24" height="24" rx="2" fill="#f7c9da"/><path d="M290 96v24M278 108h24" stroke="#fff" stroke-width="3"/><rect x="310" y="99" width="17" height="17" rx="2" fill="#ffe08a"/><path d="M318.500 99v17M310 107.500h17" stroke="#fff" stroke-width="3"/><rect x="334" y="98" width="18" height="20" rx="2" fill="#fff"/><path d="M343 98v20M334 108h18" stroke="#e0417f" stroke-width="3"/></g></g>
      <g class="cab cab-empresa"><rect x="226" y="68" width="148" height="9" rx="2" fill="#3b0b1f"/><path d="M230 78h140l-22 34H252z" fill="#fff" opacity=".55"/><rect x="386" y="86" width="26" height="22" rx="3" fill="#33476b"/></g>
      <g class="ex" data-x="arco" style="transform-origin:300px 74px"><path d="M214 118C214 40 386 40 386 118" fill="none" stroke="#3d8156" stroke-width="11"/>${rep(17, i => { const t = i / 16, k = 1 - t, x = k * k * k * 214 + 3 * k * k * t * 214 + 3 * k * t * t * 386 + t * t * t * 386, y = k * k * k * 118 + 3 * k * k * t * 40 + 3 * k * t * t * 40 + t * t * t * 118; return `<use href="#${u}br" transform="translate(${x.toFixed(1)} ${(y + (i % 2 ? 3 : -3)).toFixed(1)}) rotate(${i * 47}) scale(1.05)" fill="${['#fff', '#f277a6', '#d42a6c'][i % 3]}"/>`; })}</g>
      <g class="ex" data-x="pista" style="transform-origin:300px 248px"><rect x="156" y="160" width="288" height="180" rx="4" fill="#3b0b1f"/>${rep(40, i => `<rect class="lz l${(i * 7 + (i >> 3) * 3) % 4}" x="${161 + (i % 8) * 34.900}" y="${165 + (i >> 3) * 34.200}" width="32.500" height="32" rx="2"/>`)}</g>
      <g class="ex" data-x="dj" style="transform-origin:108px 100px"><rect x="58" y="70" width="24" height="30" rx="3" fill="#2a1420"/><circle cx="70" cy="86" r="8" fill="#5b3a4a"/><rect x="142" y="70" width="24" height="30" rx="3" fill="#2a1420"/><circle cx="154" cy="86" r="8" fill="#5b3a4a"/><rect x="86" y="88" width="52" height="30" rx="4" fill="#2a1420"/><circle cx="99" cy="103" r="9" fill="#e0417f"/><circle cx="99" cy="103" r="2.500" fill="#fff"/><circle cx="125" cy="103" r="9" fill="#ffc941"/><circle cx="125" cy="103" r="2.500" fill="#2a1420"/><rect x="104" y="72" width="16" height="13" rx="4" fill="#8d6a75"/></g>
      <g class="ex" data-x="dulces" style="transform-origin:488px 100px"><rect x="428" y="78" width="118" height="42" rx="4" fill="#fff" stroke="#cdb8c1"/><circle cx="487" cy="99" r="15" fill="#f7c9da"/><circle cx="487" cy="99" r="10" fill="#fff"/><circle cx="487" cy="99" r="4" fill="#d42a6c"/>${rep(12, i => `<circle cx="${(i < 6 ? 440 : 512) + (i % 3) * 11}" cy="${90 + ((i % 6) / 3 | 0) * 17}" r="4.200" fill="${['#e0417f', '#ffc941', '#8b5a3c'][i % 3]}"/>`)}</g>
      <g class="ex" data-x="barra" style="transform-origin:664px 190px"><path d="M612 146h104v96h-30v-66h-74z" fill="#3b0b1f"/><path d="M617 151h94v86h-20v-66h-74z" fill="#7a3a24"/>${rep(5, i => `<circle cx="${626 + i * 17}" cy="161" r="4.500" fill="${['#7fb58d', '#ffc941', '#e0417f', '#9ed0e6', '#fff'][i]}"/>`)}${rep(3, i => `<circle cx="${626 + i * 24}" cy="194" r="8.500" fill="#d9ccd1"/>`)}<circle cx="668" cy="222" r="8.500" fill="#d9ccd1"/></g>
      <g class="p-ja">${arbol(610, 640, 36)}${arbol(752, 392, 34)}${arbol(748, 676, 30)}</g>
      <g class="ex" data-x="inflable" style="transform-origin:694px 540px"><rect x="636" y="480" width="130" height="126" rx="16" fill="#1c3f2b" opacity=".3"/><rect x="628" y="472" width="130" height="126" rx="16" fill="#ffc941"/>${rep(3, i => `<rect x="${642 + i * 37}" y="488" width="28" height="94" rx="9" fill="${['#e0417f', '#5aa7d6', '#e0417f'][i]}"/>`)}${[[634, 478], [752, 478], [634, 592], [752, 592]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="#5aa7d6"/><circle cx="${x}" cy="${y}" r="8" fill="#fff"/>`).join('')}</g>
      ${rep(15, i => `<g class="mesa" data-i="${i}"><ellipse cx="4" cy="6" rx="42" ry="42" fill="#3b0b1f" opacity=".1"/><use href="#${u}si"/><circle class="tela" r="26"/><use class="pla" href="#${u}pl"/><g class="cen"><circle r="8" fill="#3d8156"/><use href="#${u}br" fill="var(--flor)" transform="scale(.95)"/></g></g>`)}
      ${flores(u, 566, 470, 34, 17, 92, 1, 11)}${flores(u, 566, 352, 10, 13, 40, .85, 23)}${flores(u, 74, 672, 18, 52, 13, .95, 31)}${flores(u, 160, 678, 8, 40, 9, .75, 47)}${flores(u, 776, 330, 9, 16, 20, .8, 59)}
      <g class="p-te"><path d="M${foco.map(p => p.map(v => v.toFixed(0)).join(' ')).filter((_, i) => i % 2 === 0 || i % 2).join('L')}" fill="none" stroke="#3b0b1f" stroke-width="1.200" opacity=".55"/>
      ${bombi.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.200" fill="#fff0b8"/>`).join('')}</g>
      <rect class="oscuro" width="800" height="720" fill="#4a3f8f"/>
      <g class="luces"><g class="p-te">${bombi.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="30" fill="url(#${u}lu)"/>`).join('')}${bombi.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.800" fill="#fff6d8"/>`).join('')}</g>
        <circle cx="300" cy="102" r="120" fill="url(#${u}lu)" opacity=".7"/><circle cx="300" cy="690" r="70" fill="url(#${u}lu)" opacity=".8"/><circle cx="566" cy="470" r="80" fill="url(#${u}lu)" opacity=".5"/>
        <g class="ex" data-x="pista" style="transform-origin:300px 248px"><ellipse cx="300" cy="250" rx="230" ry="160" fill="url(#${u}lr)" opacity=".75"/>${rep(40, i => `<rect class="lz l${(i * 7 + (i >> 3) * 3) % 4}" x="${161 + (i % 8) * 34.900}" y="${165 + (i >> 3) * 34.200}" width="32.500" height="32" rx="2" opacity=".85"/>`)}</g>
        ${rep(15, i => `<g class="mesa vela" data-i="${i}"><circle r="64" fill="url(#${u}lu)" opacity=".26"/></g>`)}</g>
      <g class="rot"><text class="p-te" x="668" y="312">Terraza</text><text class="p-ja" x="664" y="456">Jardín</text><text x="300" y="712">Entrada</text></g>
    </g>`;
  }

  window.Plano = {
    crea(el) {
      const O = { mostrar: true, terraza: true, jardin: true, ...(NEGOCIO.plano || {}) };
      if (!O.mostrar) { const i = new Image(); i.src = O.foto; i.alt = 'El salón'; i.className = 'plano-foto'; el.append(i); return () => {}; }
      const u = 'pl' + (++num), s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('viewBox', O.terraza || O.jardin ? '0 0 800 720' : '0 0 604 720'); if (!O.terraza) s.classList.add('sin-te'); if (!O.jardin) s.classList.add('sin-ja'); s.setAttribute('role', 'img'); s.classList.add('plano'); s.innerHTML = dibujo(u); el.append(s);
      const mesas = [...s.querySelectorAll('.mesa')], ex = [...s.querySelectorAll('.ex')];
      return p => {
        const t = Agenda.de(NEGOCIO.tipos, p.tipo), n = Math.ceil(p.invitados / 10), L = lugares(n, p.extras.includes('pista'));
        s.dataset.tipo = p.tipo; s.dataset.paq = p.paquete; s.classList.toggle('noche', p.turno === 'noche');
        s.style.setProperty('--tela', t.tela); s.style.setProperty('--flor', t.flor);
        mesas.forEach(m => { const i = +m.dataset.i, q = L[i]; if (q) { m.style.transform = `translate(${q[0].toFixed(1)}px,${q[1]}px) scale(1)`; m.classList.add('si'); } else { m.style.transform = (m.style.transform || 'translate(300px,400px) scale(0)').replace(/scale\(.*\)/, 'scale(0)'); m.classList.remove('si'); } });
        ex.forEach(g => g.classList.toggle('si', p.extras.includes(g.dataset.x)));
        const xs = NEGOCIO.extras.filter(x => p.extras.includes(x.id)).map(x => x.n.toLowerCase());
        s.setAttribute('aria-label', `Plano del salón con ${n} mesas para ${p.invitados} invitados${xs.length ? ', ' + xs.join(', ') : ''}`);
      };
    }
  };
})();
