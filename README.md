# Kodeva, agencia digital

Web de la agencia: portafolio de trabajos, servicios y contacto.

En línea: **https://kevincamposcr.github.io**

## Qué hay aquí

| Carpeta o archivo | Qué es |
|---|---|
| `index.html` | Página principal: portada con la K de la marca y las webs de los clientes, trabajos, servicios, cómo trabajamos, preguntas y contacto |
| `trabajos/` | Una página por trabajo: El Sendero, Laboratorio Clínico Poás, Los Cedros y Bruma Café (muestra). Sirven para mandar el enlace por WhatsApp |
| `assets/css/kodeva.css` | Colores, letras y diseño de todas las páginas |
| `assets/js/kodeva.js` | Movimiento, menú, calendario de ejemplo y mensajes de WhatsApp |
| `assets/img/` | Capturas de cada trabajo, imágenes para compartir (`og-*.jpg`) e íconos |
| `assets/video/` | Videos del salón Los Cedros |
| `404.html`, `robots.txt`, `sitemap.xml`, `llms.txt` | Página de error y archivos para buscadores |
| `demos/` | Muestras para negocios |

## Cambios frecuentes

- **Número de WhatsApp:** primera línea de `assets/js/kodeva.js` (`const WHATSAPP`). También aparece escrito como `7032 3812` en el contacto y al pie.
- **Mensaje de un botón:** en el HTML, el texto dentro de `data-wa="..."`.
- **Preguntas:** en `index.html`, cada una es un `<details>`. Si cambia una, cambie también su copia en el bloque `FAQPage` del inicio del archivo.
- **Webs de la portada:** capturas `assets/img/inicio-*.webp` (computadora, 1600 de ancho) e `inicio-*-m.webp` (celular, 720). El tiempo de cada una es `DURA` en `kodeva.js`.
- **Colores de un trabajo:** `.caso-sendero`, `.caso-lab`, `.caso-cedros` y `.caso-bruma` en `kodeva.css`.

## Agregar un trabajo nuevo

1. Copie una carpeta de `trabajos/` y cambie textos, enlaces e imágenes.
2. Capturas: computadora de 1600 x 1000 (`nombre-pc.webp`) y celular de 600 x 1231 (`nombre-cel-1.webp` a `-4.webp`).
3. Copie un bloque `<article class="caso ...">` en `index.html` y póngale los colores del cliente.
4. Agregue la dirección nueva en `sitemap.xml`.

Solo se muestran trabajos con permiso del cliente.

## Créditos

Letra Mona Sans (licencia OFL, en `assets/fonts/`). Íconos Phosphor (licencia MIT). Fotos de Bruma Café de Pexels.
