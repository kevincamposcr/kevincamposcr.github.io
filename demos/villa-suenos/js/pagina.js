/* Villa Sueños: comportamiento de la página. Sin librerías. */
(function(){
  'use strict';
  var NUM='50689182750', d=document, raiz=d.documentElement;
  var $=function(s,c){return (c||d).querySelector(s)}, $$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))};
  var quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ancho=matchMedia('(min-width:900px)');
  raiz.classList.add('js');
  var enlaceWa=function(t){return 'https://wa.me/'+NUM+'?text='+encodeURIComponent(t)};
  $$('[data-wa]').forEach(function(a){a.href=enlaceWa(a.dataset.wa);a.target='_blank';a.rel='noopener'});

  /* Menú */
  var menu=$('#menu'), abrir=$('.abrir');
  function ponerMenu(v){menu.hidden=!v;abrir.setAttribute('aria-expanded',v);d.body.style.overflow=v?'hidden':'';d.body.classList.toggle('con-menu',v);
    $('main').inert=v;$('.pie').inert=v;$('span',abrir).textContent=v?'Cerrar':'Menú'}
  abrir.addEventListener('click',function(){ponerMenu(menu.hidden)});
  menu.addEventListener('click',function(e){if(e.target.closest('a'))ponerMenu(false)});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden){ponerMenu(false);abrir.focus()}});
  ancho.addEventListener('change',function(m){if(m.matches)ponerMenu(false)});

  /* Portada en celular: los cuatro lugares pasan uno tras otro */
  var vent=$$('.ventana'), turnos=$('#turnos'), act=0, DUR=5000, reloj, enPortada=true;
  var bot=vent.map(function(v,i){var b=d.createElement('button');b.type='button';b.textContent=$('span',v).textContent;b.addEventListener('click',function(){pasar(i)});turnos.appendChild(b);return b});
  turnos.style.setProperty('--dur',DUR+'ms');
  function pasar(i){
    if(i!==act){vent.forEach(function(v){v.classList.remove('sale')});vent[act].classList.replace('activa','sale');void vent[i].offsetWidth;vent[i].classList.add('activa');act=i}
    bot.forEach(function(b,k){if(k===i)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
    correr();
  }
  function correr(){
    clearTimeout(reloj); turnos.classList.remove('corre');
    if(quieto||ancho.matches||!enPortada||d.hidden) return;
    void turnos.offsetWidth; turnos.classList.add('corre'); reloj=setTimeout(function(){pasar((act+1)%vent.length)},DUR);
  }
  new IntersectionObserver(function(e){enPortada=e[0].isIntersecting;correr()},{threshold:.4}).observe($('#inicio'));
  d.addEventListener('visibilitychange',correr); ancho.addEventListener('change',correr);
  pasar(0);

  /* Videos: se descargan y corren solo cuando se ven */
  if(!quieto) $$('video').forEach(function(v){
    var o=new IntersectionObserver(function(e){
      if(e[0].isIntersecting){var s=$('source',v);if(s.dataset.src){s.src=s.dataset.src;delete s.dataset.src;v.load()}var p=v.play();if(p)p.catch(function(){})}else v.pause();
    },{threshold:.1});
    if(v.closest('.portada')) addEventListener('load',function(){setTimeout(function(){o.observe(v)},400)}); else o.observe(v);
  });

  /* Movimiento con el desplazamiento */
  var abre=$$('[data-abre]'), par=quieto?[]:$$('[data-par]'), dentro=quieto?[]:$$('[data-par-in]');
  var barra=$('#barra'), flot=$('#flotante'), portada=$('#inicio');
  var enl=$$('.barra nav a[href^="#"]'), sec=['lugar','celebraciones','incluye','galeria','reservar','ubicacion','cierre'].map(function(i){return d.getElementById(i)});
  var suave=function(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2}, lim=function(v){return Math.max(0,Math.min(1,v))};
  function modo(){raiz.classList.toggle('quieto',quieto||innerHeight<520)}
  function cuadro(){
    var y=scrollY, h=innerHeight;
    if(!raiz.classList.contains('quieto')) abre.forEach(function(s){
      var r=s.getBoundingClientRect(); if(r.bottom<-50||r.top>h+50) return;
      var t=lim((-r.top+h*.12)/(r.height-h));
      s.style.setProperty('--p',suave(lim(t/.72)).toFixed(4)); s.style.setProperty('--q',lim((t-.68)/.2).toFixed(3));
    });
    var k=ancho.matches?1:.45;
    par.forEach(function(el){var r=el.getBoundingClientRect(); if(r.bottom<-200||r.top>h+200) return; el.style.transform='translate3d(0,'+((r.top+r.height/2-h/2)*el.dataset.par*k).toFixed(1)+'px,0)'});
    dentro.forEach(function(el){var r=el.parentNode.getBoundingClientRect(); if(r.bottom<0||r.top>h) return; el.style.transform='translate3d(0,'+((r.top+r.height/2-h/2)*-.075).toFixed(1)+'px,0)'});
    barra.classList.toggle('baja',y>portada.offsetHeight*.16);
    var id=null; sec.forEach(function(s){if(s.offsetTop-h*.4<=y)id=s.id});
    enl.forEach(function(a){a.classList.toggle('aqui',a.hash==='#'+id)});
    var cel=$('#celebraciones'), res=$('#reservar'), cie=$('#cierre'), en=function(s,a,b){return y+h>s.offsetTop+a&&y<s.offsetTop+s.offsetHeight-b};
    flot.classList.toggle('ver',y>portada.offsetHeight*.8&&!en(cel,h*.5,h*.6)&&!en(res,160,h*.4)&&y+h<cie.offsetTop+h*.3);
  }
  var pend=false; function mover(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;cuadro()})}
  addEventListener('scroll',mover,{passive:true}); addEventListener('resize',function(){modo();mover()}); addEventListener('load',mover);
  modo(); cuadro();

  /* Galería */
  var tira=$('#tira'), av=$('#avance'), ga=$('#g-antes'), gd=$('#g-despues');
  function verTira(){var m=tira.scrollWidth-tira.clientWidth, t=m?tira.scrollLeft/m:0; av.style.transform='translateX('+(t*(100/16-1)*100).toFixed(2)+'%)'; ga.disabled=t<.01; gd.disabled=t>.99}
  tira.addEventListener('scroll',function(){requestAnimationFrame(verTira)},{passive:true}); addEventListener('resize',verTira); verTira();
  function mueve(s){tira.scrollBy({left:s*tira.clientWidth*.7,behavior:quieto?'auto':'smooth'})}
  ga.addEventListener('click',function(){mueve(-1)}); gd.addEventListener('click',function(){mueve(1)});

  /* Fotos en grande */
  var visor=$('#visor'), pista=$('#visor-pista'), texto=$('#visor-texto'), minis=$$('img',tira), idx=0;
  function armar(){if(pista.children.length)return; minis.forEach(function(m){var f=d.createElement('figure'), i=new Image(); i.loading='lazy'; i.decoding='async'; i.alt=m.alt; i.width=m.getAttribute('width'); i.height=m.getAttribute('height'); i.sizes='100vw'; i.srcset=m.getAttribute('srcset'); i.src=m.getAttribute('src'); f.appendChild(i); pista.appendChild(f)})}
  function ver(i,s){idx=(i+minis.length)%minis.length; pista.scrollTo({left:idx*pista.clientWidth,behavior:s&&!quieto?'smooth':'auto'}); texto.textContent=minis[idx].alt}
  tira.addEventListener('click',function(e){var b=e.target.closest('button'); if(!b)return; armar(); visor.showModal(); d.body.style.overflow='hidden'; ver(minis.indexOf($('img',b)))});
  pista.addEventListener('scroll',function(){var i=Math.round(pista.scrollLeft/Math.max(1,pista.clientWidth)); if(i!==idx&&minis[i]){idx=i;texto.textContent=minis[i].alt}},{passive:true});
  $('.antes').addEventListener('click',function(){ver(idx-1,true)}); $('.despues').addEventListener('click',function(){ver(idx+1,true)}); $('.cerrar').addEventListener('click',function(){visor.close()});
  visor.addEventListener('close',function(){d.body.style.overflow='';minis[idx].closest('button').focus({preventScroll:true})});
  visor.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();ver(idx+1,true)}if(e.key==='ArrowLeft'){e.preventDefault();ver(idx-1,true)}});
  pista.addEventListener('click',function(e){if(e.target.tagName!=='IMG')visor.close()});

  /* Mensaje para WhatsApp */
  var form=$('#mensaje'), fecha=$('#fecha'), pers=$('#personas'), globo=$('#globo'), hoy=new Date(), dos=function(n){return ('0'+n).slice(-2)};
  fecha.min=hoy.getFullYear()+'-'+dos(hoy.getMonth()+1)+'-'+dos(hoy.getDate());
  function redactar(){
    var t='Hola, quisiera consultar disponibilidad para '+form.elements.tipo.value, n=parseInt(pers.value,10);
    if(fecha.value){var f=new Date(fecha.value+'T12:00:00');if(!isNaN(f))t+=' el '+f.toLocaleDateString('es-CR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).replace(',','')}
    if(n>0) t+=(fecha.value?', para ':', con ')+(n===1?'una persona':'unas '+n+' personas');
    t+='.'; globo.textContent=t; return t;
  }
  form.addEventListener('input',redactar); form.addEventListener('change',redactar);
  form.addEventListener('submit',function(e){e.preventDefault();window.open(enlaceWa(redactar()),'_blank','noopener')});
  redactar();
})();
