/* TODO LO DEL NEGOCIO ESTÁ AQUÍ.
   Para mostrarle la demo a otra cancha, cambie estos datos y las cuatro fotos de la carpeta img. */
const NEGOCIO = {
  nombre: 'Canchas Medio Tiempo',      // nombre completo
  corto: 'Medio Tiempo',               // como sale arriba en la página
  lema: 'Canchas sintéticas',
  donde: '200 metros al este del parque central',
  telefono: '8000 0000',               // inventado
  abre: 8,                             // hora a la que abre, de 0 a 24
  cierra: 23,                          // hora a la que cierra (23 son las 11 p. m.)
  precioDia: 15000,                    // colones por hora. Ponga null para no mostrar precios
  precioNoche: 20000,
  nocheDesde: 17,                      // a partir de esta hora se cobra el precio de noche
  demo: true                           // en true, los botones de llamar y de mapa solo avisan que son de ejemplo
};
document.querySelectorAll('[data-neg]').forEach(e => { e.textContent = NEGOCIO[e.dataset.neg]; });
