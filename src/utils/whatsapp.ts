import { brandName, whatsappDefaultMessage, whatsappNumber } from "../config/site";
import type { Appointment, Branch, Service } from "../types";
import { formatDateLong } from "./dates";
import { formatPrice } from "./format";

/** Normaliza cualquier número a dígitos para wa.me. */
export function normalizePhone(value: string): string {
  return value.replace(/\D/g, "");
}

/** Construye el deeplink con el mensaje codificado en la URL. */
export function buildWhatsAppUrl(message: string, number: string = whatsappNumber): string {
  const clean = normalizePhone(number);
  const text = message?.trim() || whatsappDefaultMessage;
  return `https://wa.me/${clean}?text=${encodeURIComponent(text)}`;
}

/** Enlace genérico usado en hero, footer y botón flotante. */
export function getDefaultWhatsAppUrl(): string {
  return buildWhatsAppUrl(whatsappDefaultMessage);
}

/** Mensaje prearmado con el resumen de la cita recién solicitada. */
export function buildAppointmentMessage(
  appointment: Pick<Appointment, "customerName" | "phone" | "date" | "time" | "notes">,
  branch: Branch | undefined,
  service: Service | undefined,
): string {
  const lines = [
    `Hola ${brandName}! 👋 Quiero confirmar mi cita:`,
    "",
    `👤 Nombre: ${appointment.customerName}`,
    `📱 Teléfono: ${appointment.phone}`,
    `💈 Servicio: ${service?.name ?? "A consultar"}`,
    `📍 Sucursal: ${branch ? `${branch.name} — ${branch.address}, ${branch.neighborhood}` : "A confirmar"}`,
    `📅 Fecha: ${formatDateLong(appointment.date)}`,
    `⏰ Hora: ${appointment.time}`,
  ];
  if (service) lines.push(`💰 Precio orientativo: ${formatPrice(service.price)}`);
  if (appointment.notes.trim()) lines.push(`📝 Nota: ${appointment.notes.trim()}`);
  lines.push("", "Quedo atento/a a la confirmación. Gracias!");
  return lines.join("\n");
}

/** Atajo para abrir WhatsApp con el resumen de una cita. */
export function getAppointmentWhatsAppUrl(
  appointment: Pick<Appointment, "customerName" | "phone" | "date" | "time" | "notes">,
  branch: Branch | undefined,
  service: Service | undefined,
): string {
  return buildWhatsAppUrl(buildAppointmentMessage(appointment, branch, service));
}
