/* Villa Sueños: comportamiento de la página. Sin librerías. */
(function(){
  'use strict';
  var NUM='50689182750';
  var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
  var quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var raiz=document.documentElement; raiz.classList.add('js');
  var enlaceWa=function(t){return 'https://wa.me/'+NUM+'?text='+encodeURIComponent(t)};

  /* Enlaces de WhatsApp: cada uno lleva su mensaje en data-wa */
  $$('[data-wa]').forEach(function(a){a.href=enlaceWa(a.dataset.wa);a.target='_blank';a.rel='noopener'});

  /* Menú en celular */
  var menu=$('#menu'), abrir=$('.abrir-menu');
  function ponerMenu(v){menu.hidden=!v;abrir.setAttribute('aria-expanded',v);document.body.style.overflow=v?'hidden':'';$('main').inert=v;$('.pie').inert=v;
    $('use',abrir).setAttribute('href',v?'#i-cerrar':'#i-menu');abrir.lastChild.textContent=v?'Cerrar':'Menú'}
  abrir.addEventListener('click',function(){ponerMenu(menu.hidden)});
  menu.addEventListener('click',function(e){if(e.target.closest('a'))ponerMenu(false)});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden){ponerMenu(false);abrir.focus()}});
  matchMedia('(min-width:1080px)').addEventListener('change',function(m){if(m.matches)ponerMenu(false)});

  /* El lugar: al bajar, el carril avanza de lado */
  var lugar=$('#lugar'), carril=$('#carril'), escena=$('.escena'), indice=$('#indice');
  var paradas=$$('.parada',carril), con=paradas.filter(function(p){return p.dataset.parada});
  var viaje=0, largo=0, barra=0, inicios=[], fijo=false, x=0, meta=0, corriendo=false;
  var botones=con.map(function(p,i){var b=document.createElement('button');b.type='button';b.textContent=p.dataset.parada;
    b.addEventListener('click',function(){irA(i)});indice.appendChild(b);return b});
  function medir(){
    barra=$('#barra').offsetHeight;
    var ancho=raiz.clientWidth;
    viaje=Math.max(0,carril.scrollWidth-ancho);
    largo=viaje*(ancho<700?.9:1);                    /* cuánto hay que bajar para recorrerlo completo */
    if(fijo) lugar.style.height=(escena.offsetHeight+largo)+'px';
    inicios=con.map(function(p){return Math.min(viaje,Math.max(0,p.offsetLeft-ancho*.12))});
  }
  function irA(i){
    if(fijo) scrollTo({top:lugar.offsetTop-barra+largo*(viaje?inicios[i]/viaje:0)+1,behavior:quieto?'auto':'smooth'});
    else carril.scrollTo({left:inicios[i],behavior:quieto?'auto':'smooth'});
  }
  function marcar(pos){
    var act=-1, mitad=raiz.clientWidth*.42;
    con.forEach(function(p,i){
      var ini=p.offsetLeft-mitad, fin=(con[i+1]?con[i+1].offsetLeft-mitad:viaje);
      botones[i].style.setProperty('--llena',Math.max(0,Math.min(1,(pos-ini)/Math.max(1,fin-ini))).toFixed(3));
      if(pos>=ini) act=i;
    });
    botones.forEach(function(b,i){if(i===act)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
  }
  function paso(){
    if(!fijo){corriendo=false;return}
    x+=(meta-x)*.18; if(Math.abs(meta-x)<.4)x=meta;
    carril.style.transform='translate3d('+(-x).toFixed(1)+'px,0,0)'; marcar(x);
    if(x!==meta) requestAnimationFrame(paso); else corriendo=false;
  }
  function avanzar(){
    if(!fijo) return;
    var p=(scrollY-(lugar.offsetTop-barra))/Math.max(1,largo);
    meta=Math.max(0,Math.min(1,p))*viaje;
    if(!corriendo&&meta!==x){corriendo=true;requestAnimationFrame(paso)}
  }
  /* con el celular acostado o con movimiento reducido, el recorrido se desliza con el dedo */
  function modo(){
    fijo=!quieto&&innerHeight>=500; lugar.classList.toggle('fijo',fijo);
    if(!fijo){lugar.style.height='';carril.style.transform='';x=meta=0}
  }
  modo();
  carril.addEventListener('scroll',function(){if(!fijo)marcar(carril.scrollLeft)},{passive:true});
  /* si se navega con teclado o el navegador intenta desplazar la escena, se corrige */
  escena.addEventListener('scroll',function(){if(fijo)escena.scrollLeft=0});

  /* Celebraciones: la foto cambia con el tipo de evento que se está leyendo */
  var tipos=$$('#tipos li'), fotos=$$('#marco img'), actual=0, capa=1, marco=$('#marco');
  function mostrar(i){
    if(i===actual) return;
    var baja=i>actual; tipos[actual].classList.remove('activo'); tipos[i].classList.add('activo'); actual=i;
    var f=fotos[i]; f.style.zIndex=++capa;
    if(!quieto&&f.animate) f.animate([{clipPath:baja?'inset(100% 0 0 0)':'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:700,easing:'cubic-bezier(.16,1,.3,1)'});
  }
  function leerTipos(){
    var linea=innerHeight*.5, mejor=0, d=1e9;
    if(raiz.clientWidth<900) linea=marco.offsetHeight+$('#barra').offsetHeight+tipos[1].offsetHeight*.5+24;   /* bajo la foto fija */
    tipos.forEach(function(t,i){var r=t.firstElementChild.getBoundingClientRect(), k=Math.abs((r.top+r.bottom)/2-linea); if(k<d){d=k;mejor=i}});
    mostrar(mejor);
  }

  /* Imágenes: se adelanta la carga cuando la sección está cerca */
  function adelantar(sec){var o=new IntersectionObserver(function(e){if(e[0].isIntersecting){$$('img[loading=lazy]',sec).forEach(function(i){i.loading='eager'});o.disconnect()}},{rootMargin:'60% 0px'});o.observe(sec)}
  addEventListener('load',function(){adelantar(lugar);adelantar($('#celebraciones'))});

  /* Video del salón: se descarga y corre solo cuando se ve */
  $$('video').forEach(function(v){
    if(quieto) return;
    new IntersectionObserver(function(e){
      if(e[0].isIntersecting){var s=$('source',v); if(s.dataset.src){s.src=s.dataset.src;delete s.dataset.src;v.load()} var p=v.play(); if(p)p.catch(function(){})}
      else v.pause();
    },{threshold:.15}).observe(v);
  });

  /* Botón flotante y sección actual en el menú */
  var flot=$('#flotante'), secciones=['lugar','celebraciones','incluye','galeria','reservar','ubicacion'].map(function(i){return document.getElementById(i)});
  var barraEnl=$$('.enlaces a');
  var textos={celebraciones:function(){return $('.enlace-wa',tipos[actual]).dataset.wa}};
  function estado(){
    var y=scrollY, h=innerHeight, inicio=$('#inicio').offsetHeight, res=$('#reservar'), cie=$('#cierre');
    var tapa=(y+h>res.offsetTop+120&&y<res.offsetTop+res.offsetHeight-h*.4)||(y+h>cie.offsetTop+h*.3);
    var sec=raiz.clientWidth<900?$('#celebraciones'):lugar;            /* ahí taparía el índice o los enlaces de cada evento */
    var enRecorrido=y<sec.offsetTop+sec.offsetHeight-h*.6;
    flot.classList.toggle('ver',y>inicio*.75&&!enRecorrido&&!tapa);
    var id=null; secciones.forEach(function(s){if(s.offsetTop-h*.4<=y)id=s.id});
    if(y>=cie.offsetTop-h*.4) id=null;
    barraEnl.forEach(function(a){a.classList.toggle('aqui',a.hash==='#'+id)});
    var t=id&&textos[id]?textos[id]():flot.dataset.wa; flot.href=enlaceWa(t);
  }
  var pend=false;
  function alBajar(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;avanzar();leerTipos();estado()})}
  addEventListener('scroll',alBajar,{passive:true});
  var tam; addEventListener('resize',function(){clearTimeout(tam);tam=setTimeout(function(){modo();medir();avanzar();alBajar()},120)});
  addEventListener('load',function(){medir();avanzar();alBajar()});
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){medir();avanzar()});
  medir(); alBajar(); marcar(0);

  /* Mensaje para WhatsApp */
  var form=$('#mensaje'), fecha=$('#fecha'), pers=$('#personas'), globo=$('#globo');
  var hoy=new Date(); fecha.min=hoy.getFullYear()+'-'+('0'+(hoy.getMonth()+1)).slice(-2)+'-'+('0'+hoy.getDate()).slice(-2);
  function redactar(){
    var t='Hola, quisiera consultar disponibilidad para '+form.elements.tipo.value;
    if(fecha.value){var d=new Date(fecha.value+'T12:00:00'); if(!isNaN(d)) t+=' el '+d.toLocaleDateString('es-CR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).replace(',','')}
    var n=parseInt(pers.value,10); if(n>0) t+=(fecha.value?', para unas ':', con unas ')+n+' personas'; if(n===1) t=t.replace('unas 1 personas','una persona');
    t+='.'; globo.textContent=t; return t;
  }
  form.addEventListener('input',redactar); form.addEventListener('change',redactar);
  form.addEventListener('submit',function(e){e.preventDefault();window.open(enlaceWa(redactar()),'_blank','noopener')});
  redactar();

  /* Galería en grande */
  var visor=$('#visor'), pista=$('#visor-pista'), texto=$('#visor-texto'), minis=$$('#filas img'), idx=0;
  function armar(){ if(pista.children.length) return;
    minis.forEach(function(m){var f=document.createElement('figure'), i=new Image(); i.loading='lazy'; i.decoding='async'; i.alt=m.alt; i.width=m.getAttribute('width'); i.height=m.getAttribute('height');
      var ss=m.getAttribute('srcset'); if(ss){i.sizes='100vw';i.srcset=ss} i.src=m.getAttribute('src'); f.appendChild(i); pista.appendChild(f)}) }
  function ver(i,suave){idx=(i+minis.length)%minis.length; pista.scrollTo({left:idx*pista.clientWidth,behavior:suave&&!quieto?'smooth':'auto'}); texto.textContent=minis[idx].alt}
  $('#filas').addEventListener('click',function(e){var b=e.target.closest('button'); if(!b)return; armar(); visor.showModal(); document.body.style.overflow='hidden'; ver(minis.indexOf($('img',b)))});
  pista.addEventListener('scroll',function(){var i=Math.round(pista.scrollLeft/Math.max(1,pista.clientWidth)); if(i!==idx&&minis[i]){idx=i;texto.textContent=minis[i].alt}},{passive:true});
  $('.antes').addEventListener('click',function(){ver(idx-1,true)}); $('.despues').addEventListener('click',function(){ver(idx+1,true)});
  $('.cerrar').addEventListener('click',function(){visor.close()});
  visor.addEventListener('close',function(){document.body.style.overflow=''; var b=minis[idx].closest('button'); if(b)b.focus({preventScroll:true})});
  visor.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();ver(idx+1,true)} if(e.key==='ArrowLeft'){e.preventDefault();ver(idx-1,true)}});
  pista.addEventListener('click',function(e){if(e.target.tagName!=='IMG')visor.close()});
})();
