# Kevin Campos Vega · Diseño y desarrollo web

Portafolio y página de servicios de diseño web para negocios en Costa Rica.

Sitio en línea: **https://kevincamposcr.github.io**

## Contenido

| Carpeta / archivo | Qué es |
|---|---|
| `index.html` | Página principal: probador de páginas en un teléfono, formación, proyectos (tres clientes reales y una muestra), servicios (sin precios, se cotiza cada caso), ficha técnica, proceso, sobre mí, preguntas frecuentes y contacto |
| `assets/fonts/` | Fuente propia del portafolio (Funnel Sans, licencia OFL) |
| `assets/img/` | Foto de Kevin, capturas de cada proyecto (`-escritorio.webp`, `-celular.webp` y `-largo.webp` para la laptop) e imagen para compartir en redes (`og.jpg`) |
| Salón Los Cedros (cliente real) | Vive en su propio dominio, https://www.loscedroseventos.com/. En el portafolio solo están sus capturas: `assets/img/salon-los-cedros-*.webp` |
| Laboratorio Clínico Poás (cliente real) | Vive en su propio dominio, https://labclinicopoas.com/. En el portafolio solo están sus capturas: `assets/img/laboratorio-clinico-poas-*.webp` |
| `demos/bruma-cafe/` | Cafetería: carta con fotos, pedidos para recoger o delivery por WhatsApp, menú administrable con Google Sheets |
| `demos/barberia-norte/` | Barbería: precios, galería y reserva de citas con horas disponibles (ya no aparece en el portafolio) |
| `demos/veterinaria-patitas/` | Veterinaria: ficha de cita, emergencias, consejos y preguntas frecuentes (ya no aparece en el portafolio) |
| `demos/taller-hermanos-solis/` | Taller mecánico bilingüe (español / inglés): diagnóstico interactivo, orden de trabajo, seguimiento por placa y cotización (ya no aparece en el portafolio) |
| `demos/autos-del-valle/` | Agencia de carros usados: catálogo con filtros, consulta por WhatsApp por carro y calculadora de cuota (ya no aparece en el portafolio) |
| `demos/cafe-el-mirador/` | Tienda de café con pago con tarjeta (ya no aparece en el portafolio) |
| `demos/smiledent-grecia/` | Demo a medida para una clínica real (no aparece en el portafolio) |

> Los negocios de las demos son ficticios y se usan solo para mostrar el trabajo.
> Las fotos son de [Pexels](https://www.pexels.com) (licencia libre) y están guardadas dentro de cada demo, en su carpeta `img/`.
> Cada demo trae sus propias fuentes en `fonts/` (todas de Google Fonts, licencia OFL), así que no depende de servicios externos.

## Cómo editar

- **WhatsApp del portafolio:** en `index.html`, cambie `const WHATSAPP = "50670323812"`.
- **Proyectos del portafolio:** lista `PROYECTOS` en `index.html` (nombre, tipo, descripción, tres puntos y color de fondo). Para un cliente real con dominio propio agregue `url:"https://..."` y `real:true`: se marca como «Cliente real» y los botones abren su página. Las capturas van en `assets/img/<carpeta>-escritorio.webp` (1200 × 750) y `assets/img/<carpeta>-celular.webp` (540 × 1169).
- **Preguntas frecuentes:** lista `PREGUNTAS` en `index.html`.
- **WhatsApp de las demos:** en cada demo, `KEVIN_WA` (o `CONFIG.whatsapp` en Bruma Café).
- **Agregar un trabajo nuevo:** cree una carpeta dentro de `demos/` con su `index.html`, tome sus dos capturas y agréguelo a la lista `PROYECTOS`.

## Publicación

El sitio se publica gratis con **GitHub Pages** desde la rama `main`. Los cambios tardan uno o dos minutos en verse en línea (use Ctrl + F5 para recargar sin caché).
