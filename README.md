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

### GitHub Pages (automático)

Cada push a `main` ejecuta el workflow `.github/workflows/deploy.yml`, que instala dependencias, compila con `npm run build` y publica `dist/` en GitHub Pages.

- URL pública: https://gabriel-dev-210.github.io/agenda-citas-web/
- En el repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
- También se puede lanzar a mano desde la pestaña **Actions** (`workflow_dispatch`).

### Build local

```bash
npm run build      # genera la carpeta dist/
npm run preview    # sirve dist/ en local
```

### Cloudflare Pages (alternativa)

Puedes conectar el repositorio desde Cloudflare Pages con comando de build `npm run build` y directorio de salida `dist`, o desplegar a mano con `npx wrangler pages deploy dist`.

### Secrets de GitHub (opcionales)

Las variables `VITE_*` se pueden definir como **Secrets** del repo (Settings → Secrets and variables → Actions): `VITE_DB_PROVIDER`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_BRAND_NAME`, `VITE_WHATSAPP_NUMBER`.

**Sin secrets, la app funciona en modo mock** (los valores por defecto de la marca y el número de WhatsApp, sin guardar citas en ninguna base de datos). Un secret vacío equivale a no definirlo.

Nota: las variables `VITE_*` se incrustan en el build; cualquier valor que se ponga ahí es visible en el JavaScript publicado. No guardes claves privadas en ellas.

## Variables de entorno

Las variables de entorno van en un archivo `.env` local (o en el panel de Cloudflare Pages). Usa `.env.example` como plantilla:

```bash
cp .env.example .env
```

- **No subas `.env` a GitHub.** Ya está excluido en `.gitignore`.
- Las variables de marca (nombre, WhatsApp) se configuran con `VITE_BRAND_*` y `VITE_WHATSAPP_*`.
- Las variables de Supabase/Firebase son opcionales y no son necesarias para el flujo actual.
