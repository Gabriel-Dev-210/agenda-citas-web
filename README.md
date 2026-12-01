# Agenda Citas Web

Sitio estático de una barbería para **agendar citas en línea**. Sin frameworks, sin build y sin base de datos: HTML + CSS + JavaScript puro. El cliente elige sucursal, servicio, fecha y hora, deja sus datos y el resumen de la cita se envía por WhatsApp.

**Sitio publicado:** https://gabriel-dev-210.github.io/agenda-citas-web/

## Stack

- HTML5 semántico + CSS (variables en `:root`) + JavaScript vanilla (ES5/ES2015+, sin dependencias)
- Hosting: GitHub Pages (se publica automáticamente en cada push a `main`)

## Estructura

```
index.html        → página única (una sola vista)
css/style.css     → estilos (tokens en :root)
js/data.js        → TODO el contenido editable (ver abajo)
js/app.js         → lógica de render y de reserva
favicon.svg       → ícono del sitio
```

## Editar el contenido (dueño del negocio)

Abrí `js/data.js` y buscá los bloques marcados con **`EDITA AQUÍ`**:

- **Marca y contacto**: nombre, tagline, número de WhatsApp (formato internacional sin `+`, espacios ni guiones) y mensaje inicial.
- **Imágenes**: hero y servicios (Unsplash o rutas locales).
- **Textos**: lead del hero, servicios, sucursales, reserva, banner y footer.
- **Sucursales**: nombre, dirección, ciudad, días cerrados (`disponibilidad.diasCerrados`: 0=domingo, 1=lunes… 6=sábado), duración del bloque, foto y enlace de Google Maps (`mapaUrl`).
- **Servicios**: nombre, descripción, duración y precio (en números simples: `8000`).

Los precios y horarios que cambies acá se reflejan solos en la carta y en los horarios disponibles del reservador. No hace falta tocar `index.html` ni `app.js`.

## Probar en local

Opción 1 — abrir directamente el archivo `index.html` en el navegador (doble clic).

Opción 2 — servidor estático (recomendado):

```bash
python -m http.server 8080   # o: npx serve
```

y abrir `http://localhost:8080`.

## Cómo funciona la reserva

1. **Sucursal** → 2. **Fecha** (calendario) → 3. **Horario** (franjas mañana/tarde/noche) → 4. **Datos** → 5. **Comprobante** y envío.
   Al confirmar se abre WhatsApp con el resumen listo (`wa.me`). Los horarios se calculan con los bloques y horarios de cada sucursal; el borrador queda guardado en `localStorage` (solo en el navegador del cliente, sin servidores).

## Publicar

Cada push a `main` se publica automáticamente en GitHub Pages (branch `main`, carpeta raíz). No hay build ni pasos intermedios.

- URL: https://gabriel-dev-210.github.io/agenda-citas-web/
- Repo: **Settings → Pages → Build and deployment → Deploy from a branch (main / root)**.

## Privacidad

Los datos del formulario viajan por WhatsApp y no se guardan en ningún servidor. Ver `#privacidad` en el footer del sitio.
