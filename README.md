# Agenda Citas Web

Sitio web de una barbería/salón para **agendar citas en línea**. El cliente elige sucursal, servicio, fecha y hora, deja sus datos y el resumen de la cita se envía por WhatsApp.

## Stack

- [Vite](https://vitejs.dev/) + [React](https://react.dev/) + TypeScript
- Despliegue en [Cloudflare Pages](https://pages.cloudflare.com/) (configuración de Wrangler en `wrangler.toml`)

## Requisitos

- Node.js 18 o superior
- npm

## Ejecutar en local

```bash
npm install
npm run dev
```

## Build y despliegue

```bash
npm run build      # genera la carpeta dist/
npx wrangler pages deploy dist   # despliegue manual con Wrangler
```

En Cloudflare Pages también puedes conectar el repositorio de GitHub: comando de build `npm run build` y directorio de salida `dist`.

## Variables de entorno

Las variables de entorno van en un archivo `.env` local (o en el panel de Cloudflare Pages). Usa `.env.example` como plantilla:

```bash
cp .env.example .env
```

- **No subas `.env` a GitHub.** Ya está excluido en `.gitignore`.
- Las variables de marca (nombre, WhatsApp) se configuran con `VITE_BRAND_*` y `VITE_WHATSAPP_*`.
- Las variables de Supabase/Firebase son opcionales y no son necesarias para el flujo actual.
