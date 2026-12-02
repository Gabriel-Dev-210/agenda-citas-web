# Agenda de Citas — Barbería "Navaja & Roble"

## 🎯 Objetivo de la web

Sitio estático de una barbería para **agendar citas directamente por WhatsApp**, sin backend ni base de datos: el cliente elige sucursal, servicio, día y hora, completa sus datos y el sitio genera un mensaje pre-redactado que se envía por WhatsApp al número del negocio.

- **Demo de la marca**: "Navaja & Roble", con 2 sucursales en Santo Domingo (Piantini y Gazcue), 6 servicios y precios en pesos dominicanos (DOP).
- **Sin dependencias**: HTML5 + CSS + JavaScript vanilla. Sin frameworks, sin build, sin `package.json`.

## 🌐 Versión en vivo

👉 **[https://gabriel-dev-210.github.io/agenda-citas-web/](https://gabriel-dev-210.github.io/agenda-citas-web/)**

## ✨ Características

- Agenda en 4 pasos: **sucursal → servicio y día → hora → datos**, con barra de progreso accesible.
- Calendario propio en vanilla JS: días cerrados y fechas pasadas deshabilitadas, franjas de 30 minutos.
- Ilustraciones semi-realistas en SVG (hero, sucursales y servicios) con la paleta del sitio.
- Diseño responsive (320–1920 px), optimizado para impresión y con fallback funcional sin JavaScript.
- SEO con datos estructurados JSON-LD (`BarberShop`): direcciones, horarios y catálogo de ofertas.
- Validación de formulario accesible (mensajes por campo, `aria-invalid`) y anti-doble-click en el envío.

## 🗂️ Estructura

```
├── index.html        # Estructura, SEO y fallback sin JS
├── css/styles.css    # Tokens de diseño (:root), BEM, responsive, print
├── js/app.js         # Lógica: constantes del negocio, calendario, wa.me
├── favicon.svg
└── assets/           # 9 ilustraciones SVG
```

## ✏️ Cómo editar el contenido del negocio

Todo el contenido se administra **solo desde las constantes de `js/app.js`** — nada está hardcodeado en el HTML:

| Constante | Qué controla |
|---|---|
| `SUCURSALES` | Sucursales: nombre, dirección, referencia, días, horario, mapa e imagen |
| `SERVICIOS` | Servicios: nombre, duración, precio y moneda |
| `HORARIOS` | Días abiertos, rango de atención e intervalo entre citas |
| `WHATSAPP` | Número de WhatsApp de destino (`numero`) y modo demo (`demo`) |

## 🚀 Ejecución local

```bash
py -m http.server 8080
# o simplemente abre index.html en el navegador
```
