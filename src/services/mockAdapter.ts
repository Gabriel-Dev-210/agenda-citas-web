import { seedBranches, seedServices } from "../data/seed";
import type { Appointment, AppointmentInput, AppointmentsRepository, Branch, Service } from "../types";

const STORAGE_KEY = "estiloynavaja:appointments:v1";
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function readAll(): Appointment[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as Appointment[]) : [];
  } catch {
    return [];
  }
}

function writeAll(items: Appointment[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Modo incógnito o almacenamiento lleno: la app sigue funcionando en memoria.
  }
}

/**
 * Fallback sin credenciales: persiste en localStorage del navegador.
 * Implementa exactamente el mismo contrato que Supabase y Firebase.
 */
export class MockAppointmentsRepository implements AppointmentsRepository {
  async getBranches(): Promise<Branch[]> {
    await delay(120);
    return seedBranches;
  }

  async getServices(): Promise<Service[]> {
    await delay(120);
    return seedServices;
  }

  async getBookedSlots(branchId: string, date: string): Promise<string[]> {
    await delay(180);
    const branch = seedBranches.find((item) => item.id === branchId);
    if (!branch) return [];

    const counts = new Map<string, number>();
    for (const appointment of readAll()) {
      if (appointment.branchId !== branchId || appointment.date !== date) continue;
      if (appointment.status === "cancelled") continue;
      counts.set(appointment.time, (counts.get(appointment.time) ?? 0) + 1);
    }

    return [...counts.entries()]
      .filter(([, count]) => count >= branch.capacity)
      .map(([time]) => time);
  }

  async createAppointment(input: AppointmentInput): Promise<Appointment> {
    await delay(450);
    const booked = await this.getBookedSlots(input.branchId, input.date);
    if (booked.includes(input.time)) {
      throw new Error("Ese horario acaba de ser reservado. Elegí otro, por favor.");
    }

    const appointment: Appointment = {
      ...input,
      id:
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `local-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: "pending",
    };
    writeAll([...readAll(), appointment]);
    return appointment;
  }
}
