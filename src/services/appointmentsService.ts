import { dbProvider } from "../config/site";
import type { AppointmentInput, AppointmentsRepository } from "../types";
import { MockAppointmentsRepository } from "./mockAdapter";

/**
 * Capa desacoplada de persistencia (OPCIONAL / uso futuro).
 * El flujo de reserva actual solo valida y envía por WhatsApp: `createAppointment`
 * no se llama desde la UI. Se conserva para poder activar la persistencia más
 * adelante cambiando VITE_DB_PROVIDER, sin tocar los componentes.
 */
let repositoryPromise: Promise<AppointmentsRepository> | null = null;

async function buildRepository(): Promise<AppointmentsRepository> {
  switch (dbProvider) {
    case "supabase":
      return (await import("./supabaseAdapter")).createSupabaseRepository();
    case "firebase":
      return (await import("./firebaseAdapter")).createFirebaseRepository();
    default:
      return new MockAppointmentsRepository();
  }
}

export function getAppointmentsRepository(): Promise<AppointmentsRepository> {
  if (!repositoryPromise) repositoryPromise = buildRepository();
  return repositoryPromise;
}

export const appointmentsService = {
  getBranches() {
    return getAppointmentsRepository().then((repo) => repo.getBranches());
  },
  getServices() {
    return getAppointmentsRepository().then((repo) => repo.getServices());
  },
  getBookedSlots(branchId: string, date: string) {
    return getAppointmentsRepository().then((repo) => repo.getBookedSlots(branchId, date));
  },
  createAppointment(input: AppointmentInput) {
    return getAppointmentsRepository().then((repo) => repo.createAppointment(input));
  },
};

/** Etiqueta informativa mostrada en el flujo de reserva. */
export const providerLabel =
  dbProvider === "supabase" ? "Supabase" : dbProvider === "firebase" ? "Firebase" : "Modo demo";
