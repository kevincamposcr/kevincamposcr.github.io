/* TODO LO DEL NEGOCIO ESTÁ AQUÍ.
   Para mostrarle la demo a otro salón, cambie estos datos. Los precios van en colones, sin puntos ni espacios. */
const NEGOCIO = {
  /* CONEXIÓN. Vacío: es una demostración y todo queda en este navegador.
     Con la dirección del servicio y el nombre del salón (https://…workers.dev/mi-salon): es el sistema de verdad. */
  conexion: 'https://agenda-salones.kd073243.workers.dev/veranera',
  muestra: true,      // en true, avisa arriba que es una demostración aunque esté conectada

  // EL PLANO. mostrar en false quita el dibujo y pone la foto. Terraza y jardín se quitan si el salón no tiene
  plano: { mostrar: true, terraza: true, jardin: true, foto: 'img/salon.webp' },

  nombre: 'Salón Veranera',                         // nombre completo
  corto: 'Veranera',                                // como sale arriba en la página
  donde: '300 metros al norte de la iglesia',       // inventado
  telefono: '8000 0000',                            // inventado
  whatsapp: '50670323812',                          // número que recibe las solicitudes. En la demo es el de Kodeva
  minimo: 20,                                       // invitados
  capacidad: 150,                                   // hasta 150 (el plano dibuja 15 mesas de 10)
  adelanto: 50000,                                  // con cuánto se aparta la fecha

  // alquiler del salón: de lunes a jueves, y de viernes a domingo
  salon: { semana: 180000, finde: 260000 },

  turnos: [
    { id: 'dia', n: 'De día', h: '11 a. m. a 4 p. m.' },
    { id: 'noche', n: 'De noche', h: '6 p. m. a 11 p. m.' }
  ],

  // tela y flor son los colores que toman las mesas en el plano
  tipos: [
    { id: 'boda', n: 'Boda', tela: '#ffffff', flor: '#7fa37f' },
    { id: 'quince', n: 'Quince años', tela: '#e9b7d3', flor: '#b0134e' },
    { id: 'cumple', n: 'Cumpleaños', tela: '#ffd15c', flor: '#e0417f' },
    { id: 'baby', n: 'Baby shower', tela: '#bfe0ea', flor: '#ffffff' },
    { id: 'empresa', n: 'Empresa', tela: '#33476b', flor: '#ffc941' }
  ],

  // porPersona se suma al alquiler
  paquetes: [
    { id: 'salon', n: 'Solo el salón', d: 'Salón, terraza, mesas, sillas y parqueo.', porPersona: 0 },
    { id: 'montaje', n: 'Con montaje', d: 'Además: manteles, centros de mesa y limpieza al final.', porPersona: 2500 },
    { id: 'comida', n: 'Con comida', d: 'Además: plato fuerte, postre, refresco, loza y saloneros.', porPersona: 9500 }
  ],

  extras: [
    { id: 'pista', n: 'Pista de baile con luces', precio: 65000 },
    { id: 'dj', n: 'DJ y sonido, 5 horas', precio: 95000 },
    { id: 'arco', n: 'Arco de flores', precio: 70000 },
    { id: 'dulces', n: 'Mesa de dulces', precio: 60000 },
    { id: 'barra', n: 'Barra con bartender', precio: 55000 },
    { id: 'inflable', n: 'Inflable en el jardín', precio: 40000 }
  ]
};
if (NEGOCIO.conexion) document.documentElement.classList.add('real', ...(NEGOCIO.muestra ? ['muestra'] : []));
document.querySelectorAll('[data-neg]').forEach(e => { e.textContent = NEGOCIO[e.dataset.neg]; });
