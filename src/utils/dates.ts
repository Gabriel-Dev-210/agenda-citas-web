import type { Branch } from "../types";

const pad = (n: number) => String(n).padStart(2, "0");

/** Date -> "YYYY-MM-DD" usando la hora LOCAL (evita desfases de UTC). */
export function toISODate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** "YYYY-MM-DD" -> Date al mediodía local. */
export function fromISODate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function isPastDate(value: string): boolean {
  return value < todayISO();
}

/** Días laborables del branch: 0 domingo ... 6 sábado. */
export function isOpenDay(branch: Branch, value: string): boolean {
  return branch.openDays.includes(fromISODate(value).getDay());
}

export function shiftMonth(year: number, month: number, delta: number) {
  const d = new Date(year, month + delta, 1, 12);
  return { year: d.getFullYear(), month: d.getMonth() };
}

export function monthLabel(year: number, month: number): string {
  const label = new Intl.DateTimeFormat("es-AR", { month: "long", year: "numeric" }).format(
    new Date(year, month, 1, 12),
  );
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export interface CalendarCell {
  iso: string;
  day: number;
  inMonth: boolean;
}

/** Grilla de calendario comenzando en lunes, con 5 o 6 semanas. */
export function getCalendarCells(year: number, month: number): CalendarCell[] {
  const first = new Date(year, month, 1, 12);
  const mondayOffset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const total = Math.ceil((mondayOffset + daysInMonth) / 7) * 7;
  const start = new Date(year, month, 1 - mondayOffset, 12);

  return Array.from({ length: total }, (_, index) => {
    const current = new Date(start);
    current.setDate(start.getDate() + index);
    return {
      iso: toISODate(current),
      day: current.getDate(),
      inMonth: current.getMonth() === month,
    };
  });
}

export const weekdayLabels = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export function formatDateLong(value: string): string {
  const label = new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(fromISODate(value));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function formatTimeNow(): string {
  const now = new Date();
  return `${pad(now.getHours())}:${pad(now.getMinutes())}`;
}
