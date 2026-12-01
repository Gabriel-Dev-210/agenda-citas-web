import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Appointment, AppointmentInput, AppointmentsRepository, Branch, Service } from "../types";

interface BranchRow {
  id: string;
  name: string;
  address: string;
  neighborhood: string;
  city: string;
  open_days: number[];
  open_time: string;
  close_time: string;
  slot_minutes: number;
  capacity: number;
  maps_url: string;
  availability_label: string;
}

interface ServiceRow {
  id: string;
  name: string;
  description: string;
  duration_minutes: number;
  price: number;
}

interface AppointmentRow {
  id: string;
  branch_id: string;
  date: string;
  time: string;
  customer_name: string;
  phone: string;
  service_id: string;
  notes: string | null;
  privacy_accepted: boolean;
  status: Appointment["status"];
  created_at: string;
}

const shortTime = (value: string) => value.slice(0, 5);

function mapBranch(row: BranchRow): Branch {
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    neighborhood: row.neighborhood,
    city: row.city,
    openDays: row.open_days ?? [],
    openTime: shortTime(row.open_time),
    closeTime: shortTime(row.close_time),
    slotMinutes: row.slot_minutes ?? 30,
    capacity: row.capacity ?? 1,
    mapsUrl: row.maps_url ?? "",
    availabilityLabel: row.availability_label ?? "",
  };
}

function mapService(row: ServiceRow): Service {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    durationMinutes: row.duration_minutes,
    price: row.price,
  };
}

function mapAppointment(row: AppointmentRow): Appointment {
  return {
    id: row.id,
    branchId: row.branch_id,
    date: row.date,
    time: shortTime(row.time),
    customerName: row.customer_name,
    phone: row.phone,
    serviceId: row.service_id,
    notes: row.notes ?? "",
    privacyAccepted: row.privacy_accepted,
    status: row.status,
    createdAt: row.created_at,
  };
}

export function createSupabaseRepository(): AppointmentsRepository {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY");

  const client: SupabaseClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return {
    async getBranches() {
      const { data, error } = await client.from("branches").select("*").order("name");
      if (error) throw new Error(error.message);
      return (data as BranchRow[]).map(mapBranch);
    },

    async getServices() {
      const { data, error } = await client.from("services").select("*").order("name");
      if (error) throw new Error(error.message);
      return (data as ServiceRow[]).map(mapService);
    },

    async getBookedSlots(branchId: string, date: string) {
      const { data: branchRow, error: branchError } = await client
        .from("branches")
        .select("capacity")
        .eq("id", branchId)
        .single();
      if (branchError) throw new Error(branchError.message);

      const { data, error } = await client
        .from("appointments")
        .select("time")
        .eq("branch_id", branchId)
        .eq("date", date)
        .neq("status", "cancelled");
      if (error) throw new Error(error.message);

      const capacity = (branchRow as { capacity: number }).capacity ?? 1;
      const counts = new Map<string, number>();
      for (const row of data as { time: string }[]) {
        const time = shortTime(row.time);
        counts.set(time, (counts.get(time) ?? 0) + 1);
      }
      return [...counts.entries()].filter(([, count]) => count >= capacity).map(([time]) => time);
    },

    async createAppointment(input: AppointmentInput) {
      const payload = {
        branch_id: input.branchId,
        date: input.date,
        time: input.time,
        customer_name: input.customerName.trim(),
        phone: input.phone.trim(),
        service_id: input.serviceId,
        notes: input.notes.trim(),
        privacy_accepted: input.privacyAccepted,
        status: "pending",
      };
      const { data, error } = await client.from("appointments").insert(payload).select().single();
      if (error) throw new Error(error.message);
      return mapAppointment(data as AppointmentRow);
    },
  };
}
