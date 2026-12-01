import { ArrowLeft, ArrowRight, MessageCircle } from "lucide-react";
import type { BookingSummary, Branch, Service } from "../../types";
import { formatDateLong } from "../../utils/dates";
import { formatDuration, formatPrice } from "../../utils/format";
import { getAppointmentWhatsAppUrl } from "../../utils/whatsapp";

interface ConfirmationProps {
  appointment: BookingSummary;
  branch?: Branch;
  service?: Service;
  onEdit: () => void;
  onReset: () => void;
}

interface TicketRow {
  label: string;
  value: string;
  modifier?: string;
}

/** Revisión previa al envío por WhatsApp, con formato de ticket/recibo. No guarda ningún dato. */
export function Confirmation({ appointment, branch, service, onEdit, onReset }: ConfirmationProps) {
  const whatsappUrl = getAppointmentWhatsAppUrl(appointment, branch, service);

  const rows: TicketRow[] = [
    { label: "Sucursal", value: branch?.name ?? "-" },
    { label: "Servicio", value: service?.name ?? "-" },
    { label: "Fecha", value: formatDateLong(appointment.date) },
    { label: "Hora", value: appointment.time },
  ];
  if (service) rows.push({ label: "Duración", value: formatDuration(service.durationMinutes) });
  if (service) {
    rows.push({ label: "Precio orientativo", value: formatPrice(service.price), modifier: "ticket__row--total" });
  }
  rows.push({ label: "Nombre", value: appointment.customerName });
  rows.push({ label: "Teléfono", value: appointment.phone });
  if (appointment.notes) {
    rows.push({ label: "Nota", value: appointment.notes, modifier: "ticket__row--note" });
  }

  return (
    <div className="ticket">
      <div className="ticket__head">
        <span className="eyebrow"><span className="eyebrow__dot" /> REVISÉ TU CITA</span>
        <span className="ticket__brand">E&amp;N · Comprobante de reserva</span>
      </div>

      <h3 className="ticket__title">¿Todo correcto, {appointment.customerName.split(" ")[0]}?</h3>
      <p className="ticket__lead">
        Revisá los datos y enviá el resumen por WhatsApp. La barbería confirmará tu turno en el chat.
      </p>

      <div className="ticket__tear" aria-hidden="true" />

      <dl className="ticket__rows">
        {rows.map((row) => (
          <div key={row.label} className={`ticket__row ${row.modifier ?? ""}`.trim()}>
            <dt>{row.label}</dt>
            <span className="ticket__leader" aria-hidden="true" />
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>

      <div className="ticket__status">
        <span className="dot dot--amber" /> Listo para enviar por WhatsApp
      </div>

      <div className="ticket__actions">
        <a className="btn btn--dark btn--lg" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={18} /> Enviar por WhatsApp <ArrowRight size={16} />
        </a>
        <button className="btn btn--outline btn--lg" onClick={onEdit}>
          <ArrowLeft size={16} /> Editar datos
        </button>
      </div>

      <p className="ticket__fineprint">
        No guardamos tus datos en ninguna base. Se abre WhatsApp con el mensaje listo: solo tenés que enviarlo.
        ¿Querés empezar de nuevo? <button className="text-button" onClick={onReset}>Hacer otra reserva</button>
      </p>
    </div>
  );
}
