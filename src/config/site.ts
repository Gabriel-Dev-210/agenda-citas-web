/**
 * Configuración central del sitio.
 * Todo lo editable desde variables de entorno vive aquí: cambia el nombre,
 * el número de WhatsApp o el proveedor de datos sin tocar los componentes.
 */
const env = import.meta.env;

/** Nombre comercial mostrado en navbar, hero, footer y mensajes. */
export const brandName: string = env.VITE_BRAND_NAME?.trim() || "Estilo & Navaja";

/** Etiqueta superior del hero. */
export const brandTagline: string =
  env.VITE_BRAND_TAGLINE?.trim() || "Corte clásico · Barbería · Estilo";

/**
 * Número de WhatsApp en formato internacional, sin +, espacios ni guiones.
 * Se normaliza aquí para que ningún componente tenga que hacerlo.
 */
export const whatsappNumber: string = (env.VITE_WHATSAPP_NUMBER?.trim() || "18299890970").replace(
  /[^\d]/g,
  "",
);

/** Mensaje inicial cuando se abre el chat sin contexto de una cita. */
export const whatsappDefaultMessage: string =
  env.VITE_WHATSAPP_MESSAGE?.trim() ||
  `Hola! Quiero agendar una cita en ${brandName}.`;

/** Proveedor de persistencia activo. */
export type DbProvider = "mock" | "supabase" | "firebase";
const rawProvider = (env.VITE_DB_PROVIDER ?? "mock").toLowerCase();
export const dbProvider: DbProvider =
  rawProvider === "supabase" || rawProvider === "firebase" ? rawProvider : "mock";

/** Imágenes: remotas con fallback visual automático (ver SmartImage). */
export const images = {
  hero:
    "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1100&q=85",
  services:
    "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1000&q=85",
};

/** Enlaces públicos. */
export const links = {
  instagram: "https://www.instagram.com/",
};
