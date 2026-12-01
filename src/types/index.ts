/** Modelo de dominio compartido por la UI y por los adaptadores de datos. */

export interface Branch {
  id: string;
  name: string;
  address: string;
  neighborhood: string;
  city: string;
  /** Días hábiles: 0 = domingo, 1 = lunes, ..., 6 = sábado. */
  openDays: number[];
  /** HH:mm */
  openTime: string;
  /** HH:mm */
  closeTime: string;
  /** Duración de cada bloque reservable, en minutos. */
  slotMinutes: number;
  /** Turnos simultáneos (cantidad de barberos atendiendo). */
  capacity: number;
  mapsUrl: string;
  availabilityLabel: string;
  /** Foto de la sucursal (URL). Opcional: si falta, SmartImage muestra el monograma E&N. */
  image?: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  /** Precio orientativo en ARS. */
  price: number;
}

export type AppointmentStatus = "pending" | "confirmed" | "cancelled";

export interface AppointmentInput {
  branchId: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm */
  time: string;
  customerName: string;
  phone: string;
  serviceId: string;
  notes: string;
  privacyAccepted: boolean;
}

export interface Appointment extends AppointmentInput {
  id: string;
  createdAt: string;
  status: AppointmentStatus;
}

/**
 * Resumen que se muestra al revisar la cita. No se persiste: vive solo en
 * memoria hasta que la persona decide enviarlo por WhatsApp.
 */
export type BookingSummary = Pick<
  AppointmentInput,
  "branchId" | "date" | "time" | "customerName" | "phone" | "serviceId" | "notes"
>;

/**
 * Contrato único de persistencia. La UI nunca sabe si detrás hay Supabase,
 * Firebase o localStorage: cualquiera de los tres adapters lo implementa.
 */
export interface AppointmentsRepository {
  getBranches(): Promise<Branch[]>;
  getServices(): Promise<Service[]>;
  /** Devuelve los horarios ya agotados para una sucursal y fecha. */
  getBookedSlots(branchId: string, date: string): Promise<string[]>;
  createAppointment(input: AppointmentInput): Promise<Appointment>;
}

export interface Slot {
  time: string;
  available: boolean;
  reason?: "booked" | "past";
}
