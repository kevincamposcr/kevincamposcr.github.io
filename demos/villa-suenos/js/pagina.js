/* Villa Sueños: comportamiento de la página. Sin librerías. */
(function(){
  'use strict';
  var NUM='50689182750';   // WhatsApp del negocio: cambiarlo aquí y en index.html
  var d=document, raiz=d.documentElement;
  var $=function(s,c){return (c||d).querySelector(s)};
  var $$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))};
  var quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var enlaceWa=function(t){return 'https://wa.me/'+NUM+'?text='+encodeURIComponent(t)};
  raiz.classList.add('js');
  $$('[data-wa]').forEach(function(a){a.href=enlaceWa(a.dataset.wa);a.target='_blank';a.rel='noopener'});

  /* Menú en celular */
  var menu=$('#menu'), abrir=$('.abrir');
  function ponerMenu(v){
    menu.hidden=!v; abrir.setAttribute('aria-expanded',v); d.body.style.overflow=v?'hidden':'';
    $('main').inert=v; $('.pie').inert=v; $('span',abrir).textContent=v?'Cerrar':'Menú';
  }
  abrir.addEventListener('click',function(){ponerMenu(menu.hidden)});
  menu.addEventListener('click',function(e){if(e.target.closest('a'))ponerMenu(false)});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden){ponerMenu(false);abrir.focus()}});
  $('#barra').addEventListener('click',function(e){if(!menu.hidden&&e.target.closest('a'))ponerMenu(false)});
  matchMedia('(min-width:1025px)').addEventListener('change',function(m){if(m.matches)ponerMenu(false)});

  /* Encabezado, botón flotante y cambio de día a tarde según el desplazamiento */
  var barra=$('#barra'), flota=$('.wa-flota'), portada=$('.portada'), aviso=$('.aviso');
  var seccion=$('.atardecer'), pista=$('.pista-scroll'), tapan=[$('#reservar'),$('.cierre'),$('.pie')];
  var pedido=false;
  function pintar(){
    pedido=false;
    var y=scrollY, h=innerHeight;
    barra.classList.toggle('fija',y>aviso.offsetHeight+8);
    var oculto=y<portada.offsetHeight*.6 || tapan.some(function(s){var r=s.getBoundingClientRect();return r.top<h*.8&&r.bottom>h*.2});
    flota.classList.toggle('oculto',oculto);
    var r=pista.getBoundingClientRect(), total=r.height-h;
    var p=total>0?Math.min(1,Math.max(0,-r.top/total)):0;
    p=Math.min(1,Math.max(0,(p-.18)/.58));          // pausa al inicio y al final
    seccion.style.setProperty('--p',p.toFixed(3));
  }
  function pedir(){if(!pedido){pedido=true;requestAnimationFrame(pintar)}}
  addEventListener('scroll',pedir,{passive:true});
  addEventListener('resize',pedir);
  d.documentElement.style.setProperty('--top-barra',aviso.offsetHeight+'px');
  pintar();

  /* Guirnalda: bombillos sobre la curva del SVG */
  var noche=$('.noche'), cont=$('.bombillos'), curva=$('.guirnalda path'), svg=$('.guirnalda');
  function colgar(){
    var w=svg.clientWidth, h=svg.clientHeight, largo=curva.getTotalLength();
    var n=Math.max(9,Math.round(w/62));
    cont.textContent='';
    for(var i=0;i<n;i++){
      var pt=curva.getPointAtLength(largo*(i+.5)/n), b=d.createElement('i');
      b.style.left=(pt.x/1200*w)+'px'; b.style.top=(pt.y/150*h)+'px';
      b.style.setProperty('--r',(i*55)+'ms'); cont.appendChild(b);
    }
  }
  colgar();
  var tempo; addEventListener('resize',function(){clearTimeout(tempo);tempo=setTimeout(colgar,150)});
  new IntersectionObserver(function(es,o){es.forEach(function(e){if(e.isIntersecting){noche.classList.add('encendida');o.disconnect()}})},{rootMargin:'0px 0px -30% 0px'}).observe(noche);

  /* Videos: se cargan al acercarse, corren solo cuando se ven */
  var videos=$$('.video-marco video');
  var ver=new IntersectionObserver(function(es){es.forEach(function(e){
    var v=e.target;
    if(e.isIntersecting){
      if(!v.src)v.src=v.dataset.src;
      if(!quieto&&!v.dataset.parado)v.play().catch(function(){});
    }else if(v.src)v.pause();
  })},{threshold:.35});
  videos.forEach(function(v){
    var b=v.parentNode.querySelector('.pausa');
    function estado(){var p=v.paused;b.classList.toggle('detenido',p);b.setAttribute('aria-label',p?'Reproducir video':'Pausar video')}
    v.addEventListener('play',estado); v.addEventListener('pause',estado);
    b.addEventListener('click',function(){
      if(v.paused){delete v.dataset.parado;if(!v.src)v.src=v.dataset.src;v.play()}else{v.dataset.parado='1';v.pause()}
    });
    ver.observe(v);
  });

  /* Celebraciones: la foto cambia con el tipo de evento */
  var filas=$$('.fila'), fotos=$$('.vitrina img');
  function activar(i){
    filas.forEach(function(f,k){f.classList.toggle('activa',k===i);$('button',f).setAttribute('aria-expanded',k===i)});
    fotos.forEach(function(f,k){f.classList.toggle('activa',k===i)});
  }
  filas.forEach(function(f,i){
    var b=$('button',f);
    b.addEventListener('click',function(){
      activar(i);
      if(matchMedia('(max-width:820px)').matches){
        setTimeout(function(){f.scrollIntoView({block:'start',behavior:quieto?'auto':'smooth'})},quieto?0:460);
      }
    });
    if(matchMedia('(hover:hover) and (min-width:821px)').matches)b.addEventListener('mouseenter',function(){activar(i)});
  });

  /* Galería en grande */
  var visor=$('.visor'), grande=$('.visor-interior>img'), cuenta=$('.cuenta'), items=$$('.mosaico button'), act=0;
  function mostrar(i){
    act=(i+items.length)%items.length;
    grande.src=items[act].dataset.grande; grande.alt=$('img',items[act]).alt;
    cuenta.textContent=(act+1)+' de '+items.length;
  }
  items.forEach(function(b,i){b.addEventListener('click',function(){mostrar(i);visor.showModal()})});
  $('.cerrar',visor).addEventListener('click',function(){visor.close()});
  $('.atras',visor).addEventListener('click',function(){mostrar(act-1)});
  $('.sigue',visor).addEventListener('click',function(){mostrar(act+1)});
  visor.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')mostrar(act-1);if(e.key==='ArrowRight')mostrar(act+1)});
  var x0=null;
  visor.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
  visor.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>50)mostrar(act+(dx<0?1:-1))});

  /* Consulta por WhatsApp con vista previa */
  var form=$('#consulta'), globo=$('#globo');
  var hoy=new Date(); $('#f-fecha').min=hoy.getFullYear()+'-'+('0'+(hoy.getMonth()+1)).slice(-2)+'-'+('0'+hoy.getDate()).slice(-2);
  function mensaje(){
    var f=new FormData(form), fecha=f.get('fecha'), per=f.get('personas'), nom=(f.get('nombre')||'').trim();
    var t=['Hola, vi la página de Villa Sueños y quiero consultar una fecha.','Celebración: '+f.get('tipo')];
    if(fecha){var p=fecha.split('-');t.push('Fecha: '+new Date(+p[0],p[1]-1,+p[2]).toLocaleDateString('es-CR',{day:'numeric',month:'long',year:'numeric'}))}
    else t.push('Fecha: por definir');
    if(per)t.push('Personas: '+per);
    if(nom)t.push('Nombre: '+nom);
    return t.join('\n');
  }
  form.addEventListener('input',function(){globo.textContent=mensaje()});
  form.addEventListener('submit',function(e){e.preventDefault();open(enlaceWa(mensaje()),'_blank','noopener')});

  /* Las fotos se abren suavemente al llegar a ellas */
  var rev=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visto');rev.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
  $$('.revelar').forEach(function(el){rev.observe(el)});
})();
