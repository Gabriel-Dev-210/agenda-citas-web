import type { Branch, Slot } from "../types";
import { formatTimeNow, todayISO } from "./dates";

const toMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

const toTime = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

/**
 * Genera los bloques horarios de una sucursal para una fecha concreta.
 * Un bloque se marca como no disponible si ya está agotado o si ya pasó hoy.
 * Es la única fuente de verdad para la UI y se replica en la base de datos
 * (ver database/supabase-schema.sql y firebase-firestore-rules.rules).
 */
export function getDaySlots(branch: Branch, date: string, bookedSlots: string[]): Slot[] {
  const start = toMinutes(branch.openTime);
  const end = toMinutes(branch.closeTime);
  const step = Math.max(branch.slotMinutes, 15);
  const isToday = date === todayISO();
  const now = formatTimeNow();
  const booked = new Set(bookedSlots);

  const slots: Slot[] = [];
  for (let minutes = start; minutes + step <= end; minutes += step) {
    const time = toTime(minutes);
    const past = isToday && time <= now;
    slots.push({
      time,
      available: !past && !booked.has(time),
      reason: booked.has(time) ? "booked" : past ? "past" : undefined,
    });
  }
  return slots;
}

/** Agrupa los horarios en Mañana / Tarde / Noche para mostrarlos ordenados. */
export function groupSlots(slots: Slot[]) {
  const groups: { label: string; slots: Slot[] }[] = [
    { label: "Mañana", slots: [] },
    { label: "Tarde", slots: [] },
    { label: "Noche", slots: [] },
  ];
  for (const slot of slots) {
    const hour = Number(slot.time.slice(0, 2));
    if (hour < 12) groups[0].slots.push(slot);
    else if (hour < 18) groups[1].slots.push(slot);
    else groups[2].slots.push(slot);
  }
  return groups.filter((group) => group.slots.length > 0);
}
