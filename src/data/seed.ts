import type { Branch, Service } from "../types";

/**
 * Datos por defecto. En Supabase/Firebase se usan como referencia para cargar
 * las colecciones `branches` y `services`; en modo mock son la fuente real.
 */
export const seedBranches: Branch[] = [
  {
    id: "centro",
    name: "Sucursal Centro",
    address: "Av. Corrientes 1234",
    neighborhood: "San Nicolás",
    city: "CABA",
    openDays: [1, 2, 3, 4, 5, 6],
    openTime: "09:00",
    closeTime: "20:00",
    slotMinutes: 30,
    capacity: 2,
    image: "https://images.unsplash.com/photo-1792735207211-a96ca7e6ea77?auto=format&fit=crop&w=800&q=80&fm=jpg",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Av.+Corrientes+1234+CABA",
    availabilityLabel: "Turnos disponibles esta semana",
  },
  {
    id: "norte",
    name: "Sucursal Norte",
    address: "Av. Santa Fe 3456",
    neighborhood: "Belgrano",
    city: "CABA",
    openDays: [2, 3, 4, 5, 6],
    openTime: "10:00",
    closeTime: "21:00",
    slotMinutes: 45,
    capacity: 3,
    image: "https://images.unsplash.com/photo-1792523297859-6b92444b583c?auto=format&fit=crop&w=800&q=80&fm=jpg",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Av.+Santa+Fe+3456+CABA",
    availabilityLabel: "Buena disponibilidad",
  },
  {
    id: "oeste",
    name: "Sucursal Oeste",
    address: "Av. Rivadavia 7890",
    neighborhood: "Caballito",
    city: "CABA",
    openDays: [1, 2, 3, 4, 5, 6],
    openTime: "09:00",
    closeTime: "19:00",
    slotMinutes: 30,
    capacity: 2,
    image: "https://images.unsplash.com/photo-1781768526571-ef9c333279c7?auto=format&fit=crop&w=800&q=80&fm=jpg",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Av.+Rivadavia+7890+CABA",
    availabilityLabel: "Últimos turnos del día",
  },
];

export const seedServices: Service[] = [
  {
    id: "corte",
    name: "Corte clásico / Fade",
    description: "Corte a medida con tijera y máquina, lavado y terminación.",
    durationMinutes: 30,
    price: 8000,
  },
  {
    id: "barba",
    name: "Barba + toalla caliente",
    description: "Perfilado, toalla caliente, aceites y finishing.",
    durationMinutes: 30,
    price: 6000,
  },
  {
    id: "combo",
    name: "Corte + Barba completo",
    description: "La experiencia completa: corte, barba y toalla caliente.",
    durationMinutes: 60,
    price: 12000,
  },
  {
    id: "cejas",
    name: "Diseño de cejas",
    description: "Diseño y depilación con cuchilla, simetría facial.",
    durationMinutes: 20,
    price: 4500,
  },
  {
    id: "facial",
    name: "Limpieza facial / Capilar",
    description: "Rutina de limpieza e hidratación para rostro y cabello.",
    durationMinutes: 45,
    price: 9000,
  },
];
